const fs = require("fs");
const path = require("path");
const { primaryNavigationSlugs, translateText, translations } = require("./assets/app.js");
const contentPages = require("./content-pages.js");
const { aboutPageSlugs } = require("./about-page-data.js");
const { findEnglishTextLeaks } = require("./translation-validation.js");

const root = __dirname;
const supportedLanguages = ["en", "sv", "no", "da", "fi", "de", "fr", "cs"];
const placeholderPattern = /\b(todo|tbd|lorem ipsum|translation needed|not translated)\b|{{[^}]+}}|\[[^\]]*(placeholder|översättning)[^\]]*\]/i;
const retailerBannerPattern = /<a\b(?=[^>]*\bclass="[^"]*\bretailer-placeholder\b)[^>]*>([^<]+)<\/a>/gi;
const excludedDirectories = new Set(["node_modules", "site-output", ".git", ".wrangler"]);

const sourcePages = [];
const inspectDirectory = (directory) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!excludedDirectories.has(entry.name)) inspectDirectory(path.join(directory, entry.name));
      continue;
    }
    if (entry.isFile() && entry.name === "index.html") sourcePages.push(path.join(directory, entry.name));
  }
};

inspectDirectory(root);

const errors = [];
const relativePage = (file) => path.relative(root, file).replace(/\\/g, "/");
const validateRetailerBanners = (html, page) => {
  const banners = [...html.matchAll(retailerBannerPattern)];
  for (const banner of banners) {
    if (!/\bhref="\.\.\/about-site\/#advertising"/i.test(banner[0]) || /\btarget=/i.test(banner[0])) {
      errors.push(`${page}: retailer banner must link to the advertising section in the same tab`);
    }
  }
  return banners;
};

const getFaqStructure = (html) => [...html.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi)].map(([, details]) => ({
  question: details.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i)?.[1]?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() || "",
  answer: details.replace(/<summary\b[^>]*>[\s\S]*?<\/summary>/i, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
}));

for (const page of contentPages) {
  for (const language of supportedLanguages) {
    const content = page.languages[language];
    if (!content?.title || !content?.intro || !content?.body) {
      errors.push(`${page.slug}: missing complete content for "${language}"`);
    }
  }
}

for (const file of sourcePages) {
  const html = fs.readFileSync(file, "utf8");
  const page = relativePage(file);

  if (/hockeymonkey\.com|rel=["'][^"']*\bsponsored\b/i.test(html)) {
    errors.push(`${page}: contains an affiliate link instead of the retailer placeholder`);
  }
  validateRetailerBanners(html, page);

  const sourceLanguage = html.match(/<html\b[^>]*\blang="([a-z]{2})"/i)?.[1];
  const declaredSourceLanguage = html.match(/<html\b[^>]*\bdata-source-language="([a-z]{2})"/i)?.[1] || "en";
  if (sourceLanguage !== declaredSourceLanguage) {
    errors.push(`${page}: html lang must match its declared source language "${declaredSourceLanguage}"`);
  }
  if (!/name="description"/i.test(html) || !/<title>[^<]+<\/title>/i.test(html)) {
    errors.push(`${page}: missing title or meta description`);
  }
  if (!/data-language/i.test(html)) {
    errors.push(`${page}: missing language selector`);
  }

  for (const language of supportedLanguages) {
    if (!html.includes(`value="${language}"`)) {
      errors.push(`${page}: language selector missing "${language}"`);
    }
  }

  const visibleText = html.replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ");
  if (placeholderPattern.test(visibleText)) {
    errors.push(`${page}: contains a placeholder or unfinished translation marker`);
  }
}

const seoFile = path.join(root, "assets", "localized-seo.json");
if (!fs.existsSync(seoFile)) {
  errors.push("assets/localized-seo.json: missing localized SEO source");
} else {
  let seo;
  try {
    seo = JSON.parse(fs.readFileSync(seoFile, "utf8"));
  } catch (error) {
    errors.push(`assets/localized-seo.json: invalid JSON (${error.message})`);
  }

  if (seo) {
    for (const language of supportedLanguages) {
      if (!seo.languages || !seo.languages[language]) {
        errors.push(`assets/localized-seo.json: missing language "${language}"`);
        continue;
      }
      if (!seo.languages[language].htmlLang || !seo.languages[language].ogLocale) {
        errors.push(`assets/localized-seo.json: incomplete locale metadata for "${language}"`);
      }
      if (!seo.languages[language].socialImageAlt) {
        errors.push(`assets/localized-seo.json: missing social image alt text for "${language}"`);
      }
      if (!seo.languages[language].titles || Object.keys(seo.languages[language].titles).length === 0) {
        errors.push(`assets/localized-seo.json: missing titles for "${language}"`);
      }
      const homeFaq = seo.languages[language].home?.faq;
      if (!Array.isArray(homeFaq) || homeFaq.length !== 3 || homeFaq.some((item) => !item.question || !item.answer)) {
        errors.push(`assets/localized-seo.json: home FAQ must contain three complete entries for "${language}"`);
      }
    }
  }
}

const buildRoot = path.join(root, "site-output");
if (fs.existsSync(buildRoot)) {
  const validateBuiltPage = (file) => {
    const html = fs.readFileSync(file, "utf8");
    const page = path.relative(buildRoot, file).replace(/\\/g, "/");

    if (!/<title>[^<]+<\/title>/i.test(html)) errors.push(`site-output/${page}: missing title`);
    if (!/<meta name="description" content="[^"]+">/i.test(html)) errors.push(`site-output/${page}: missing meta description`);
    if (!/<link rel="canonical" href="https:\/\/[^"]+\/[^"]*">/i.test(html)) errors.push(`site-output/${page}: missing HTTPS canonical`);
    if (!/<meta property="og:locale" content="[a-z]{2}_[A-Z]{2}">/i.test(html)) errors.push(`site-output/${page}: missing og:locale`);
    if (!/<meta property="og:image" content="https:\/\/[^"]+\/assets\/hockey-tools-social\.png\?v=2">/i.test(html)) errors.push(`site-output/${page}: missing absolute Open Graph image`);
    if (!/<meta name="twitter:card" content="summary_large_image">/i.test(html)) errors.push(`site-output/${page}: missing large-image Twitter card`);
    if (/hockeymonkey\.com|rel=["'][^"']*\bsponsored\b/i.test(html)) {
      errors.push(`site-output/${page}: contains an affiliate link instead of the retailer placeholder`);
    }
    const retailerPlaceholders = validateRetailerBanners(html, `site-output/${page}`);
    for (const retailerPlaceholder of retailerPlaceholders) {
      const htmlLanguage = html.match(/<html\b[^>]*\blang="([a-z]{2})"/i)?.[1] || "en";
      const language = htmlLanguage === "nb" ? "no" : htmlLanguage;
      const pageCategory = html.match(/<body\b[^>]*\bdata-page="([^"]+)"/i)?.[1] || "home";
      const expectedCopy = translateText("Your ad could appear here.", language, pageCategory);
      if (retailerPlaceholder[1] !== expectedCopy) {
        errors.push(`site-output/${page}: retailer placeholder is not localized for "${htmlLanguage}"`);
      }
    }
    if (page.endsWith("about-site/index.html") && !/<section class="advertising-section" id="advertising">/i.test(html)) {
      errors.push(`site-output/${page}: missing advertising section anchor`);
    }
    if (page.endsWith("flex-calculator/index.html")) {
      if (!/<pre class="embed-code" data-no-translate><code id="flex-embed-code"><\/code><\/pre>/.test(html)) {
        errors.push(`site-output/${page}: missing the copyable embed-code field`);
      }
      const attributionLinks = [...html.matchAll(/<a\b(?=[^>]*\bhref="https:\/\/hockeytools\.org\/")(?=[^>]*\btarget="_blank")(?=[^>]*\brel="noopener noreferrer")[^>]*>/gi)];
      if (attributionLinks.length < 2 || !html.includes('class="embed-attribution"')) {
        errors.push(`site-output/${page}: missing the linked Hockey Tools logo and site link`);
      }
    }
    const headerNav = html.match(/<header\b[^>]*class="[^"]*\bsite-header\b[^"]*"[^>]*>[\s\S]*?<nav\b[^>]*>([\s\S]*?)<\/nav>/i)?.[1] || "";
    const footer = html.match(/<footer\b[^>]*class="[^"]*\bsite-footer\b[^"]*"[^>]*>[\s\S]*?<\/footer>/i)?.[0] || "";
    const footerNav = footer.match(/<nav\b[^>]*\bdata-footer-nav\b[^>]*>([\s\S]*?)<\/nav>/i)?.[1] || "";
    const navLinks = (nav) => [...nav.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([^<]+)<\/a>/gi)].map(([, href, text]) => [href, text]);
    const headerLinks = navLinks(headerNav);
    const footerLinks = navLinks(footerNav);
    if (headerLinks.length !== primaryNavigationSlugs.length || JSON.stringify(footerLinks) !== JSON.stringify(headerLinks)) {
      errors.push(`site-output/${page}: footer navigation does not match the main navigation`);
    }
    if (!/data-instagram-link="true"/i.test(footer)) {
      errors.push(`site-output/${page}: footer is missing the Instagram link`);
    }
    const sourceNoteCount = [...html.matchAll(/<section\b(?=[^>]*class="[^"]*\bsource-check-note\b)/gi)].length;
    if (sourceNoteCount > 1) errors.push(`site-output/${page}: has duplicate source review notes`);
    if (!/class="breadcrumbs"/i.test(html) && page !== "index.html" && !/^[a-z]{2}\/index\.html$/.test(page)) {
      errors.push(`site-output/${page}: missing visible breadcrumb navigation`);
    }

    const hreflangs = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
    if (hreflangs.length !== supportedLanguages.length + 1) {
      errors.push(`site-output/${page}: expected ${supportedLanguages.length + 1} hreflang entries, found ${hreflangs.length}`);
    }

    const schemaScripts = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    if (schemaScripts.length !== 1) {
      errors.push(`site-output/${page}: expected one JSON-LD script, found ${schemaScripts.length}`);
      return;
    }

    try {
      const schema = JSON.parse(schemaScripts[0][1]);
      const graph = Array.isArray(schema["@graph"]) ? schema["@graph"] : [];
      const types = graph.flatMap((item) => Array.isArray(item["@type"]) ? item["@type"] : [item["@type"]]);
      const faqSchema = graph.find((item) => item["@type"] === "FAQPage");
      const visibleFaqCount = [...html.matchAll(/<details\b[^>]*>[\s\S]*?<\/details>/gi)].length;
      for (const requiredType of ["Organization", "WebSite", "WebPage"]) {
        if (!types.includes(requiredType)) {
          errors.push(`site-output/${page}: JSON-LD is missing ${requiredType}`);
        }
      }
      if (visibleFaqCount && !faqSchema) {
        errors.push(`site-output/${page}: visible FAQ content is missing FAQPage schema`);
      } else if (!visibleFaqCount && faqSchema) {
        errors.push(`site-output/${page}: FAQPage schema has no visible FAQ content`);
      } else if (faqSchema && (!Array.isArray(faqSchema.mainEntity) || faqSchema.mainEntity.length !== visibleFaqCount)) {
        errors.push(`site-output/${page}: FAQPage schema does not match the visible FAQ count`);
      }
      if (page !== "index.html" && !/^[a-z]{2}\/index\.html$/.test(page) && !types.includes("BreadcrumbList")) {
        errors.push(`site-output/${page}: JSON-LD is missing BreadcrumbList`);
      }
    } catch (error) {
      errors.push(`site-output/${page}: invalid JSON-LD (${error.message})`);
    }
  };

  const inspectBuiltDirectory = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) inspectBuiltDirectory(file);
      if (entry.isFile() && entry.name === "index.html") validateBuiltPage(file);
    }
  };

  inspectBuiltDirectory(buildRoot);

  for (const language of supportedLanguages) {
    const languageRoot = language === "en" ? buildRoot : path.join(buildRoot, language);
    for (const page of contentPages) {
      const file = path.join(languageRoot, page.slug, "index.html");
      if (!fs.existsSync(file)) {
        errors.push(`${page.slug}: missing built page for "${language}"`);
        continue;
      }
      const html = fs.readFileSync(file, "utf8");
      if (!html.includes(`data-page-locale="${language}"`)) {
        errors.push(`${page.slug}: missing selected "${language}" article`);
      }
      const article = html.match(/<article\b[^>]*data-page-locale="[^"]+"[^>]*>[\s\S]*?<\/article>/i)?.[0] || "";
      const articlePaths = [...article.matchAll(/\bhref="([^"]+)"/g)].map(([, href]) => {
        try {
          return new URL(href, "https://hockeytools.org").pathname;
        } catch {
          return "";
        }
      });
      for (const target of page.links) {
        const slug = target === "klubbor" ? translations[language].sticksSlug : target;
        const languagePath = language === "en" ? "" : `/${language}`;
        if (!articlePaths.includes(`${languagePath}/${slug}/`)) {
          errors.push(`${page.slug}: missing localized link to ${slug} (${language})`);
        }
        if (!fs.existsSync(path.join(languageRoot, slug, "index.html"))) {
          errors.push(`${page.slug}: link target ${slug} is missing (${language})`);
        }
      }
    }
    const home = path.join(languageRoot, "index.html");
    if (fs.existsSync(home)) {
      const html = fs.readFileSync(home, "utf8");
      const nav = html.match(/<header\b[^>]*class="[^"]*\bsite-header\b[^"]*"[^>]*>[\s\S]*?<nav\b[^>]*>([\s\S]*?)<\/nav>/i)?.[1] || "";
      const paths = [...nav.matchAll(/\bhref="([^"]+)"/g)].map(([, href]) => {
        try {
          const url = new URL(href, "https://hockeytools.org");
          return url.pathname + url.hash;
        } catch {
          return "";
        }
      });
      const prefix = language === "en" ? "" : `/${language}`;
      const expected = [`${prefix}/#calculators`, `${prefix}/stick-guides/`, `${prefix}/skate-guides/`, `${prefix}/hockey-equipment/`, `${prefix}/for-players/`, `${prefix}/about-site/`];
      if (paths.length !== expected.length || paths.some((value, index) => value !== expected[index])) {
        errors.push(`${language}: main navigation does not contain the expected localized routes`);
      }
    }
  }

  for (const language of supportedLanguages.filter((code) => code !== "en")) {
    const homePage = path.join(buildRoot, language, "index.html");
    if (!fs.existsSync(homePage)) continue;
    const html = fs.readFileSync(homePage, "utf8");
    const localizedHeading = translateText("Make informed choices about hockey equipment.", language, "home");
    if (!html.includes(`<h1>${localizedHeading}</h1>`)) {
      errors.push(`site-output/${language}/index.html: home heading is not statically localized`);
    }
  }

  const pageIdentities = [
    ...sourcePages.map((file) => ({
      slug: path.relative(root, path.dirname(file)).replace(/\\/g, "/") === "."
        ? ""
        : path.relative(root, path.dirname(file)).replace(/\\/g, "/"),
      label: relativePage(file)
    })),
    ...contentPages.map((page) => ({ slug: page.slug, label: page.slug })),
    ...aboutPageSlugs.map((slug) => ({ slug, label: slug }))
  ];
  for (const page of pageIdentities) {
    const englishSlug = page.slug;
    const englishFile = path.join(buildRoot, englishSlug, "index.html");
    if (!fs.existsSync(englishFile)) continue;
    const englishHtml = fs.readFileSync(englishFile, "utf8");
    const englishFaq = getFaqStructure(englishHtml);

    for (const [index, item] of englishFaq.entries()) {
      if (!item.question || !item.answer) {
        errors.push(`${page.label}: English FAQ item ${index + 1} is missing a question or answer`);
      }
    }

    for (const language of supportedLanguages.filter((code) => code !== "en")) {
      const localizedSlug = page.slug === "klubbor" ? translations[language].sticksSlug : page.slug;
      const localizedFile = path.join(buildRoot, language, localizedSlug, "index.html");
      if (!fs.existsSync(localizedFile)) continue;
      const localizedHtml = fs.readFileSync(localizedFile, "utf8");
      const localizedFaq = getFaqStructure(localizedHtml);
      if (localizedFaq.length !== englishFaq.length) {
        errors.push(`${language}/${page.label}: FAQ count differs from English (${localizedFaq.length} vs ${englishFaq.length})`);
      }
      for (const [index, item] of localizedFaq.entries()) {
        if (!item.question || !item.answer) {
          errors.push(`${language}/${page.label}: FAQ item ${index + 1} is missing a question or answer`);
        }
      }

      const leaks = findEnglishTextLeaks(englishHtml, localizedHtml);
      for (const leak of leaks.slice(0, 3)) {
        errors.push(`${language}/${page.label}: possible untranslated English text: "${leak.slice(0, 120)}${leak.length > 120 ? "…" : ""}"`);
      }
      if (leaks.length > 3) {
        errors.push(`${language}/${page.label}: ${leaks.length - 3} additional possible untranslated English text nodes`);
      }
    }
  }

  const brandGuideCopy = {
    sv: ["En enkel guide till att välja CCM-klubbans kategori och flex efter spelaren.", "Flexintervall", "Tryckt flex:", "Känns CCM-klubbor olika beroende på modell?", "Ja. Tacks kan kännas styvare", "Använder Bauer samma flex för alla modeller?"],
    no: ["En enkel guide til valg av CCM-køllekategori og flex som passer spilleren.", "Flexområde", "Påtrykt flex:", "Føles CCM-køller ulike fra modell til modell?", "Ja. Tacks kan føles stivere", "Bruker Bauer samme flex på alle modeller?"],
    da: ["En enkel guide til valg af CCM-stavkategori og flex, der passer til spilleren.", "Flexinterval", "Påtrykt flex:", "Føles CCM-stave forskellige fra model til model?", "Ja. Tacks kan føles stivere", "Bruger Bauer samme flex på alle modeller?"],
    fi: ["Yksinkertainen opas pelaajalle sopivan CCM-mailaluokan ja flexin valintaan.", "Flexalue", "Merkitty flex:", "Tuntuvatko CCM-mailat erilaisilta mallista riippuen?", "Kyllä. Tacks voi tuntua", "Käyttääkö Bauer samaa flexiä kaikissa malleissa?"],
    de: ["Ein einfacher Ratgeber zur passenden CCM-Schlägerkategorie und zum Flex.", "Flexbereich", "Aufgedruckter Flex:", "Fühlen sich CCM-Schläger je nach Modell anders an?", "Ja. Tacks kann sich", "Verwendet Bauer bei allen Modellen denselben Flex?"],
    fr: ["Un guide simple pour choisir une catégorie et un flex de crosse CCM adaptés au joueur.", "Plage de flex", "Flex inscrit :", "Les crosses CCM donnent-elles des sensations différentes selon le modèle ?", "Oui. Une Tacks peut sembler", "Bauer utilise-t-il le même flex pour tous les modèles ?"]
  };
  for (const [language, [intro, tableHeading, inlineLabel, ccmQuestion, answerStart, bauerQuestion]] of Object.entries(brandGuideCopy)) {
    for (const [slug, question, target] of [
      ["ccm-stick-flex-chart", ccmQuestion, "bauer-stick-flex-chart"],
      ["bauer-stick-flex-chart", bauerQuestion, "ccm-stick-flex-chart"]
    ]) {
      const file = path.join(buildRoot, language, slug, "index.html");
      if (!fs.existsSync(file)) {
        errors.push(`${language}/${slug}: missing localized brand guide`);
        continue;
      }
      const html = fs.readFileSync(file, "utf8");
      for (const expected of [`<th>${tableHeading}</th>`, `<b>${inlineLabel}</b>`, `<summary>${question}</summary>`, `href="../${target}/"`]) {
        if (!html.includes(expected)) errors.push(`${language}/${slug}: missing localized content or link: ${expected}`);
      }
      if (slug === "ccm-stick-flex-chart" && !html.includes(intro)) {
        errors.push(`${language}/${slug}: missing localized introduction`);
      }
      const script = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
      if (script) {
        try {
          const graph = JSON.parse(script[1])["@graph"];
          const faq = Array.isArray(graph) && graph.find((item) => item["@type"] === "FAQPage");
          const firstQuestion = faq?.mainEntity?.[0];
          if (firstQuestion?.name !== question.replace(/\s+([?!])/g, "$1") || (slug === "ccm-stick-flex-chart" && !firstQuestion?.acceptedAnswer?.text?.startsWith(answerStart))) {
            errors.push(`${language}/${slug}: localized FAQ schema does not match the guide`);
          }
        } catch (error) {
          errors.push(`${language}/${slug}: invalid FAQ schema (${error.message})`);
        }
      }
    }
  }

  if (!fs.existsSync(path.join(buildRoot, "assets", "hockey-tools-social.png"))) {
    errors.push("site-output/assets/hockey-tools-social.png: missing Open Graph image asset");
  }

  const sitemapFile = path.join(buildRoot, "sitemap.xml");
  if (!fs.existsSync(sitemapFile)) {
    errors.push("site-output/sitemap.xml: missing generated sitemap");
  } else {
    const sitemap = fs.readFileSync(sitemapFile, "utf8");
    if (sitemap.includes(".workers.dev")) {
      errors.push("site-output/sitemap.xml: must not use a workers.dev hostname");
    }
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const sitemapEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1]);
    const expectedUrlCount = (sourcePages.length + contentPages.length + aboutPageSlugs.length) * supportedLanguages.length;
    if (urls.length !== expectedUrlCount) {
      errors.push(`site-output/sitemap.xml: expected ${expectedUrlCount} localized URLs, found ${urls.length}`);
    }
    if (sitemapEntries.length !== expectedUrlCount) {
      errors.push(`site-output/sitemap.xml: expected ${expectedUrlCount} URL entries, found ${sitemapEntries.length}`);
    }
    sitemapEntries.forEach((entry, index) => {
      const alternates = [...entry.matchAll(/<xhtml:link\b/g)];
      if (alternates.length !== supportedLanguages.length + 1) {
        errors.push(`site-output/sitemap.xml: URL entry ${index + 1} has ${alternates.length} language alternates`);
      }
    });
    for (const file of sourcePages) {
      const slug = path.relative(root, path.dirname(file)).replace(/\\/g, "/");
      for (const language of supportedLanguages) {
        const sourceSlug = slug && slug !== "." ? slug : "";
        const localizedSlug = sourceSlug === "klubbor" ? translations[language].sticksSlug : sourceSlug;
        const pagePath = localizedSlug ? `/${localizedSlug}` : "";
        const languagePath = language === "en" ? "" : `/${language}`;
        const expectedPath = `${languagePath}${pagePath}/`;
        if (!urls.some((url) => url.endsWith(expectedPath))) {
          errors.push(`site-output/sitemap.xml: missing ${language} URL for ${slug || "home"}`);
        }
      }
    }
    if (!sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"')) {
      errors.push("site-output/sitemap.xml: missing xhtml namespace for language alternates");
    }
  }
}

if (errors.length) {
  console.error("Multilingual validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Multilingual validation passed for ${sourcePages.length} source pages and ${contentPages.length} content pages.`);
