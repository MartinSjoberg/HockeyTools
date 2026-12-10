const fs = require("fs");
const path = require("path");
const { translateText, translations } = require("./assets/app.js");

const root = __dirname;
const supportedLanguages = ["en", "sv", "no", "da", "fi", "de", "fr"];
const placeholderPattern = /\b(todo|tbd|lorem ipsum|translation needed|not translated)\b|{{[^}]+}}|\[[^\]]*(placeholder|översättning)[^\]]*\]/i;
const instagramBannerPattern = /<a\b(?=[^>]*\bhref="https:\/\/www\.instagram\.com\/msjoberg1\/")(?=[^>]*\bclass="[^"]*\bretailer-placeholder\b)(?=[^>]*\btarget="_blank")(?=[^>]*\brel="noopener noreferrer")[^>]*>([^<]+)<\/a>/i;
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

for (const file of sourcePages) {
  const html = fs.readFileSync(file, "utf8");
  const page = relativePage(file);

  if (/hockeymonkey\.com|rel=["'][^"']*\bsponsored\b/i.test(html)) {
    errors.push(`${page}: contains an affiliate link instead of the retailer placeholder`);
  }
  if (html.includes('class="retailer-placeholder"') && !instagramBannerPattern.test(html)) {
    errors.push(`${page}: retailer banner must link to the Instagram profile`);
  }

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
    if (!/<meta property="og:image" content="https:\/\/[^"]+\/assets\/hockey-tools-social\.png">/i.test(html)) errors.push(`site-output/${page}: missing absolute Open Graph image`);
    if (!/<meta name="twitter:card" content="summary_large_image">/i.test(html)) errors.push(`site-output/${page}: missing large-image Twitter card`);
    if (/hockeymonkey\.com|rel=["'][^"']*\bsponsored\b/i.test(html)) {
      errors.push(`site-output/${page}: contains an affiliate link instead of the retailer placeholder`);
    }
    const retailerPlaceholder = html.match(instagramBannerPattern);
    if (html.includes('class="retailer-placeholder"') && !retailerPlaceholder) {
      errors.push(`site-output/${page}: retailer banner must link to the Instagram profile`);
    }
    if (retailerPlaceholder) {
      const htmlLanguage = html.match(/<html\b[^>]*\blang="([a-z]{2})"/i)?.[1] || "en";
      const language = htmlLanguage === "nb" ? "no" : htmlLanguage;
      const pageCategory = html.match(/<body\b[^>]*\bdata-page="([^"]+)"/i)?.[1] || "home";
      const expectedCopy = translateText("Hockey shops: your store link could appear here.", language, pageCategory);
      if (retailerPlaceholder[1] !== expectedCopy) {
        errors.push(`site-output/${page}: retailer placeholder is not localized for "${htmlLanguage}"`);
      }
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
    if (!/data-profiling-link="true"/i.test(html) || !/data-about-link="true"/i.test(html) || !/data-instagram-link="true"/i.test(html)) {
      errors.push(`site-output/${page}: missing statically rendered footer links`);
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

  for (const language of supportedLanguages.filter((code) => code !== "en")) {
    const homePage = path.join(buildRoot, language, "index.html");
    if (!fs.existsSync(homePage)) continue;
    const html = fs.readFileSync(homePage, "utf8");
    const localizedHeading = translateText("Make informed choices about hockey equipment.", language, "home");
    if (!html.includes(`<h1>${localizedHeading}</h1>`)) {
      errors.push(`site-output/${language}/index.html: home heading is not statically localized`);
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
    const expectedUrlCount = sourcePages.length * supportedLanguages.length;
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

console.log(`Multilingual validation passed for ${sourcePages.length} source pages.`);
