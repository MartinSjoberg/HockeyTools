const fs = require("fs");
const path = require("path");
const { primaryNavigationSlugs, translateText, translations } = require("./assets/app.js");
const contentPages = require("./content-pages.js");
const { aboutPageSlugs } = require("./about-page-data.js");
const { decodeHtmlText, findEnglishTextLeaks } = require("./translation-validation.js");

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
  const configuredOrigin = new URL((process.env.SITE_ORIGIN || "https://hockeytools.org").trim());
  const origin = configuredOrigin.hostname === "workers.dev" || configuredOrigin.hostname.endsWith(".workers.dev")
    ? "https://hockeytools.org"
    : configuredOrigin.origin;
  const descriptions = new Map();
  const titles = new Map();
  const homeFlexTerms = {
    en: /stick flex/i, sv: /klubbflex/i, no: /kølleflex/i, da: /stavflex/i,
    fi: /mailan flex/i, de: /schläger-flex/i, fr: /flex/i, cs: /flex hokejky/i
  };
  const validateBuiltPage = (file) => {
    const html = fs.readFileSync(file, "utf8");
    const page = path.relative(buildRoot, file).replace(/\\/g, "/");
    const segments = page.split("/");
    const language = supportedLanguages.includes(segments[0]) && segments[0] !== "en" ? segments.shift() : "en";
    segments.pop();
    const localizedSlug = segments.join("/");
    const slug = localizedSlug === translations[language].sticksSlug ? "klubbor" : localizedSlug;
    const pageUrl = (code) => {
      const prefix = code === "en" ? "" : `/${code}`;
      const translatedSlug = slug === "klubbor" ? translations[code].sticksSlug : slug;
      return `${origin}${prefix}/${translatedSlug ? `${translatedSlug}/` : ""}`;
    };

    if (!/<title>[^<]+<\/title>/i.test(html)) errors.push(`site-output/${page}: missing title`);
    if (!/<meta name="description" content="[^"]+">/i.test(html)) errors.push(`site-output/${page}: missing meta description`);
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/i)?.[1];
    for (const [value, seen, label] of [[title, titles, "title"], [description, descriptions, "meta description"]]) {
      if (!value) continue;
      const normalized = decodeHtmlText(value).replace(/\s+/g, " ").trim().toLocaleLowerCase();
      if (seen.has(normalized)) errors.push(`site-output/${page}: duplicate ${label} with ${seen.get(normalized)}`);
      else seen.set(normalized, page);
    }
    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)">/gi)];
    if (canonicals.length !== 1 || canonicals[0][1] !== pageUrl(language)) {
      errors.push(`site-output/${page}: canonical must point to ${pageUrl(language)}`);
    }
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
    if (page.endsWith("about-site/index.html") && !/<section class="contact-section" id="advertising">/i.test(html)) {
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
    for (const code of [...supportedLanguages, "x-default"]) {
      const expectedUrl = pageUrl(code === "x-default" ? "en" : code);
      const matches = hreflangs.filter(([, hreflang]) => hreflang === code);
      if (matches.length !== 1 || matches[0][2] !== expectedUrl) {
        errors.push(`site-output/${page}: hreflang ${code} must point to ${expectedUrl}`);
      }
    }

    const schemaScripts = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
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
      const homeTitle = decodeHtmlText(html.match(/<title>([^<]+)<\/title>/i)?.[1] || "");
      const homeDescription = decodeHtmlText(html.match(/<meta name="description" content="([^"]+)">/i)?.[1] || "");
      if (!homeFlexTerms[language].test(homeTitle) || !homeFlexTerms[language].test(homeDescription)) {
        errors.push(`${language}: homepage title and description must include the localized stick flex term`);
      }
      const sharpeningCopy = {
        sv: { label: "Skålradie / skålslipning", question: "Vad är skillnaden mellan skridskoslipning och skridskoprofilering?", term: "skålslipning" },
        da: { label: "Sliberadius / hulslibning", question: "Hvad er forskellen på skøjteslibning og profilering?", term: "hulslibning" }
      }[language];
      if (sharpeningCopy) {
        const faq = getFaqStructure(html).find((item) => decodeHtmlText(item.question) === sharpeningCopy.question);
        const schema = JSON.parse(html.match(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i)?.[1] || "{}");
        const schemaFaq = schema["@graph"]?.find((item) => item["@type"] === "FAQPage")?.mainEntity
          ?.find((item) => item.name === sharpeningCopy.question);
        if (!html.includes(`<strong>${sharpeningCopy.label}</strong>`)
          || !faq?.answer.toLowerCase().includes(sharpeningCopy.term)
          || !schemaFaq?.acceptedAnswer?.text.toLowerCase().includes(sharpeningCopy.term)) {
          errors.push(`${language}: homepage table, FAQ and FAQ schema must use the localized sharpening term`);
        }
      }
      const banners = [...html.matchAll(/<section class="home-training-banner">/g)];
      if (banners.length !== 1) {
        errors.push(`${language}: unexpected training banner visibility`);
      }
      const banner = html.match(/<section class="home-training-banner">([\s\S]*?)<\/section>/i)?.[1] || "";
      const calculatorsStart = html.indexOf('id="calculators"');
      const calculatorsEnd = html.indexOf("</section>", calculatorsStart);
      const sponsorStart = html.indexOf('<section class="home-training-banner">');
      if (calculatorsStart < 0 || calculatorsEnd < 0 || sponsorStart < calculatorsEnd) {
        errors.push(`${language}: advertiser panel must follow the calculators`);
      }
      if (!/<a class="club-banner training-banner sponsor-ad swedehockey-banner" href="\/assets\/swedehockey-elite-2027\.png" target="_blank" rel="noopener noreferrer">/i.test(banner)) {
        errors.push(`${language}: SwedeHockey banner link differs from the shared component`);
      }
      if (banner.indexOf("eagles-banner") < 0 || banner.indexOf("swedehockey-banner") < banner.indexOf("eagles-banner")) {
        errors.push(`${language}: Gothenburg Eagles must appear before SwedeHockey`);
      }
      if (!/<a class="club-banner training-banner sponsor-ad eagles-banner" href="https:\/\/www\.gbgeagles\.com\/" target="_blank" rel="noopener noreferrer">/i.test(banner)
        || !/<img class="club-banner-mark eagles-banner-mark" src="\/assets\/gothenburg-eagles-logo\.png" alt="">/i.test(banner)) {
        errors.push(`${language}: Gothenburg Eagles banner or supplied logo is missing`);
      }
      const sponsorLabels = {
        en: ["Our Advertisers", "Players born 2013–2018 · Training, camps and tournaments", "Visit"],
        sv: ["Våra Annonsörer", "Spelare födda 2013–2018 · Träningar, camper och cuper", "Besök"],
        no: ["Våre annonsører", "Spillere født 2013–2018 · Treninger, camper og cuper", "Besøk"],
        da: ["Vores annoncører", "Spillere født 2013–2018 · Træning, camps og turneringer", "Besøg"],
        fi: ["Mainostajamme", "Vuosina 2013–2018 syntyneet pelaajat · Harjoituksia, leirejä ja turnauksia", "Tutustu"],
        de: ["Unsere Werbepartner", "Spieler der Jahrgänge 2013–2018 · Training, Camps und Turniere", "Besuchen"],
        fr: ["Nos annonceurs", "Joueurs nés de 2013 à 2018 · Entraînements, stages et tournois", "Découvrir"],
        cs: ["Naši inzerenti", "Hráči narození v letech 2013–2018 · Tréninky, kempy a turnaje", "Navštívit"]
      }[language];
      if (sponsorLabels.some((label) => !decodeHtmlText(banner).includes(label))) {
        errors.push(`${language}: advertiser panel or Gothenburg Eagles banner is not localized`);
      }
      const expectedBannerCopy = {
        de: ["Spieler Jahrgang 2017 · Munkedal, Schweden · Frühjahr 2027 · 21 Stunden auf dem Eis", "Hier klicken", "(öffnet sich in einem neuen Tab)"],
        cs: ["Hráči ročník 2017 · Munkedal, Švédsko · jaro 2027 · 21 hodin na ledě", "Klikněte zde", "(otevře se na nové kartě)"]
      }[language];
      if (expectedBannerCopy && expectedBannerCopy.some((copy) => !decodeHtmlText(banner).includes(copy))) {
        errors.push(`${language}: training banner copy does not match the requested translation`);
      }
      if (language === "fr") {
        const intro = html.match(/<p class="hero-copy">([\s\S]*?)<\/p>/i)?.[1] || "";
        const faq = getFaqStructure(html)[0];
        const schema = JSON.parse(html.match(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i)?.[1] || "{}");
        const schemaFaq = schema["@graph"]?.find((item) => item["@type"] === "FAQPage")?.mainEntity?.[0];
        if (!intro.includes("bâton") || !faq?.answer.includes("bâton") || !schemaFaq?.acceptedAnswer?.text.includes("bâton")) {
          errors.push("fr: homepage intro, first FAQ answer and FAQ schema must include bâton");
        }
      }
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
      const expected = [`${prefix}/#calculators`, `${prefix}/stick-guides/`, `${prefix}/skate-guides/`, `${prefix}/hockey-equipment/`, `${prefix}/for-players/`, `${prefix}/hockey-training-events/`, `${prefix}/about-site/`];
      if (paths.length !== expected.length || paths.some((value, index) => value !== expected[index])) {
        errors.push(`${language}: main navigation does not contain the expected localized routes`);
      }
    }
  }

  for (const language of supportedLanguages.filter((code) => code !== "en")) {
    const homePage = path.join(buildRoot, language, "index.html");
    if (!fs.existsSync(homePage)) continue;
    const html = fs.readFileSync(homePage, "utf8");
    const localizedHeading = translateText("Hockey Equipment Guides & Calculators – Stick Flex, Length & Skate Sharpening", language, "home");
    const heading = html.match(/<h1>([^<]*)<\/h1>/i)?.[1];
    if (heading === undefined || decodeHtmlText(heading) !== localizedHeading) {
      errors.push(`site-output/${language}/index.html: home heading is not statically localized`);
    }
    if (language === "de" && decodeHtmlText(heading || "") !== "Eishockey-Ausrüstung Ratgeber & Rechner – Schläger-Flex, Länge & Schlittschuhschliff") {
      errors.push("site-output/de/index.html: German home heading does not use the requested Ratgeber wording");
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

  const brandGuideSlugs = ["true-stick-flex-chart", "ccm-stick-flex-chart", "bauer-stick-flex-chart", "warrior-stick-flex-chart"];
  const brandGuideChecks = {
    en: ["not a complete range or flex recommendations", "our own estimates", "Cutting generally makes", "How do I know if my flex is too stiff?"],
    sv: ["inte ett fullständigt sortiment eller rekommenderade flexvärden", "våra egna uppskattningar", "Kapning gör vanligtvis", "Hur vet jag om flexen är för styv?"]
  };
  const brandGuideSources = {
    "bauer-stick-flex-chart": "https://www.bauer.com/pages/flex-guide-stick",
    "ccm-stick-flex-chart": "https://ccmhockey.com/en-fi/Hockeystick-Flex.html",
    "true-stick-flex-chart": "https://www.true-sports.com/en-us/hockey/hockey-more-information/uflex-junior-sticks.html",
    "warrior-stick-flex-chart": "https://www.warrior.com/en/guide/hockey-stick-buying-guide"
  };
  const brandModelExamples = {
    "bauer-stick-flex-chart": [
      ["MYBAUER VAPOR FLYLITE Senior", "65, 70, 77, 87"],
      ["MYBAUER VAPOR FLYLITE Intermediate", "55, 65"],
      ["MYBAUER VAPOR FLYLITE Junior", "30, 40, 50"]
    ],
    "ccm-stick-flex-chart": [
      ["CCM JetSpeed FT8 Senior", "70, 75, 85"],
      ["CCM JetSpeed FT8 Intermediate", "55, 65"],
      ["CCM JetSpeed FT8 Junior", "40, 50"]
    ],
    "true-stick-flex-chart": [["TRUE HZRDUS 5X5 Senior", "65, 75, 85, 95"]],
    "warrior-stick-flex-chart": [
      ["Warrior Covert QR7 Pro Senior", "65, 75, 85"],
      ["Warrior Covert QR7 Pro Intermediate", "55, 65"],
      ["Warrior Covert QR7 Pro Junior", "30, 40"]
    ]
  };
  for (const language of supportedLanguages) {
    const prefix = language === "en" ? "" : `/${language}`;
    const brandLinks = (html) => [...html.matchAll(/href="[^"]*\/(true|ccm|bauer|warrior)-stick-flex-chart\/"/g)]
      .map((match) => `${match[1]}-stick-flex-chart`);
    const navigationFile = path.join(buildRoot, language === "en" ? "" : language, "stick-guides", "index.html");
    if (fs.existsSync(navigationFile)) {
      const navigation = fs.readFileSync(navigationFile, "utf8").match(/<section id="flex">([\s\S]*?)<\/section>/)?.[1] || "";
      if (JSON.stringify(brandLinks(navigation)) !== JSON.stringify(brandGuideSlugs)) {
        errors.push(`${language}/stick-guides: brand guides are not in the expected order`);
      }
    }
    for (const slug of brandGuideSlugs) {
      const file = path.join(buildRoot, language === "en" ? "" : language, slug, "index.html");
      if (!fs.existsSync(file)) {
        errors.push(`${language}/${slug}: missing localized brand guide`);
        continue;
      }
      const html = fs.readFileSync(file, "utf8");
      const article = html.match(/<article\b[^>]*>[\s\S]*?<\/article>/)?.[0] || "";
      if (JSON.stringify(brandLinks(article)) !== JSON.stringify(brandGuideSlugs.filter((other) => other !== slug))) {
        errors.push(`${language}/${slug}: brand comparisons are not in the expected order`);
      }
      for (const [model, flexes] of brandModelExamples[slug]) {
        if (!article.includes(`>${model}</a></th><td>${flexes}</td>`)) errors.push(`${language}/${slug}: missing manufacturer model and flexes: ${model} (${flexes})`);
      }
      if (slug === "bauer-stick-flex-chart") {
        const lengths = {
          "MYBAUER VAPOR FLYLITE Senior": [[65, 60], [70, 60], [77, 62], [87, 62]],
          "MYBAUER VAPOR FLYLITE Intermediate": [[55, 58], [65, 58]],
          "MYBAUER VAPOR FLYLITE Junior": [[30, 50], [40, 52], [50, 54]]
        };
        const rows = [...article.matchAll(/<tr><th scope="row">[\s\S]*?<\/tr>/g)].map((match) => match[0]);
        for (const [model, values] of Object.entries(lengths)) {
          const row = rows.find((item) => item.includes(`>${model}</a>`)) || "";
          for (const [flex, inches] of values) {
            if (!row.includes(`${flex}: ${Math.round(inches * 2.54)} cm (${inches}&quot;)`)) {
              errors.push(`${language}/${slug}: missing manufacturer length for ${model}, flex ${flex}`);
            }
          }
        }
      }
      if (slug === "true-stick-flex-chart") {
        const chart = article.match(/<div class="table-wrap brand-flex-table-wrap" role="region" aria-labelledby="true-fitting-table"[\s\S]*?<\/div>/)?.[0] || "";
        for (const [height, weight, flex] of [[44, 30, 15], [46, 40, 20], [48, 60, 30], [50, 80, 40], [56, 110, 50]]) {
          if (!new RegExp(`\\(${height}&quot;\\)</td><td>[^<]*\\(${weight} lb\\)</td><td>${flex}</td></tr>`).test(chart)) {
            errors.push(`${language}/${slug}: missing TRUE UFLEX chart example ${height} inches, ${weight} lb, flex ${flex}`);
          }
        }
        if (!article.includes('href="https://www.true-sports.com/media/wysiwyg/Fitting_Guide_Desktop.png"')) {
          errors.push(`${language}/${slug}: missing original UFLEX chart`);
        }
      }
      if (slug === "warrior-stick-flex-chart") {
        for (const source of ["qr7-pro-30-jr", "qr7-pro-40-jr", "qr7-pro-55-int", "qr7-pro-65-int", "qr7-pro-65-sr", "qr7-pro-75-sr", "qr7-pro-85-sr", "novium-3-65-sr"]) {
          if (!html.includes(`https://www.warrior.com/en/product/${source}`)) errors.push(`${language}/${slug}: missing Warrior source ${source}`);
        }
        if (!html.includes("Novium 3")) errors.push(`${language}/${slug}: missing model comparison`);
      }
      if (getFaqStructure(html).length !== 3) errors.push(`${language}/${slug}: expected three FAQ answers`);
      for (const text of brandGuideChecks[language] || []) {
        if (!html.includes(text)) errors.push(`${language}/${slug}: missing guide explanation: ${text}`);
      }
      if (!article.includes(`href="${brandGuideSources[slug]}"`) || /5[–-]10 points per inch|5[–-]10 enheter per tum/.test(article)) {
        errors.push(`${language}/${slug}: missing manufacturer guide or contains the old fixed cutting claim`);
      }
      for (const target of ["flex-calculator", "best-stick-flex-by-weight", "hockey-stick-cutting-guide", "youth-hockey-stick-sizing-guide", ...brandGuideSlugs.filter((other) => other !== slug)]) {
        if (!html.includes(`href="${prefix}/${target}/"`)) errors.push(`${language}/${slug}: missing link to ${target}`);
      }
      if (!article.includes('id="brand-flex-guidance"') || !article.includes('aria-labelledby="brand-model-table" tabindex="0"') ||
          /18–41 kg|36–59 kg|54–77 kg|68–91 kg|91\+ kg|70 kg.{0,8}154 lb|25 kg.{0,8}55 lb/.test(article) ||
          article.includes('class="retailer-placeholder"')) {
        errors.push(`${language}/${slug}: missing manufacturer guidance or obsolete estimates remain`);
      }
      const script = html.match(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
      if (script) {
        try {
          const graph = JSON.parse(script[1])["@graph"];
          const faq = Array.isArray(graph) && graph.find((item) => item["@type"] === "FAQPage");
          const firstQuestion = getFaqStructure(html)[0]?.question.replace(/\s+([?!])/g, "$1");
          if (faq?.mainEntity?.[0]?.name !== firstQuestion) {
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
