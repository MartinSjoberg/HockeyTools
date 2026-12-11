#!/usr/bin/env node
"use strict"; 

const fs = require("node:fs");
const path = require("node:path");
const {
  formatHockeyMeasurementsAsText,
  staticOptionLabels,
  translateText,
  translations
} = require("./assets/app.js");

const root = __dirname;
const outputDirectory = path.join(root, "site-output");
const canonicalOrigin = "https://hockeytools.org";
const languages = ["en", "sv", "no", "da", "fi", "de", "fr"];
const ignoredDirectories = new Set([
  ".git",
  ".github",
  ".wrangler",
  "node_modules",
  "site-output"
]);
const staticFiles = ["404.html", "robots.txt", "sitemap.xml", "BingSiteAuth.xml"];
const binaryFiles = ["favicon.ico"];
const socialImage = "assets/hockey-tools-social.png";
const assets = [
  "assets/app.js",
  "assets/styles.css",
  "assets/Gabbe-approved-badge.jpg",
  socialImage,
  "assets/hockey-stick-flex-load-and-cutting.svg",
  "assets/hockey-stick-flex-load-and-cutting-sv.svg",
  "assets/hockey-stick-flex-load-and-cutting-no.svg",
  "assets/hockey-stick-flex-load-and-cutting-da.svg",
  "assets/hockey-stick-flex-load-and-cutting-fi.svg",
  "assets/hockey-stick-flex-load-and-cutting-de.svg",
  "assets/hockey-stick-flex-load-and-cutting-fr.svg"
];
const aboutNavigationLabels = Object.freeze({
  en: "About the site",
  sv: "Om sajten",
  no: "Om nettstedet",
  da: "Om siden",
  fi: "Tietoa sivustosta",
  de: "Über die Website",
  fr: "À propos du site"
});
const sticksNavigationLabels = Object.freeze({
  en: "Sticks",
  sv: "Klubbor",
  no: "Hockeykøller",
  da: "Hockeystave",
  fi: "Mailat",
  de: "Schläger",
  fr: "Crosses"
});
const breadcrumbLabels = Object.freeze({
  en: { aria: "Breadcrumb", home: "Home" },
  sv: { aria: "Brödsmulor", home: "Hem" },
  no: { aria: "Brødsmulesti", home: "Hjem" },
  da: { aria: "Brødkrummesti", home: "Hjem" },
  fi: { aria: "Murupolku", home: "Etusivu" },
  de: { aria: "Brotkrumennavigation", home: "Startseite" },
  fr: { aria: "Fil d’Ariane", home: "Accueil" }
});

function getSiteOrigin() {
  const rawOrigin = (process.env.SITE_ORIGIN || canonicalOrigin).trim();

  let url;
  try {
    url = new URL(rawOrigin);
  } catch {
    throw new Error("SITE_ORIGIN must be a valid HTTPS origin.");
  }

  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error("SITE_ORIGIN must be an HTTPS origin without a path, query, or fragment.");
  }

  if (url.hostname === "workers.dev" || url.hostname.endsWith(".workers.dev")) {
    console.warn(`SITE_ORIGIN points to a workers.dev host; using canonical origin ${canonicalOrigin}.`);
    return canonicalOrigin;
  }

  return url.origin;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function buildSitemap(pages, origin) {
  const entries = [];
  for (const page of pages) {
    for (const language of languages) {
      const alternates = languages.map((alternateLanguage) => {
        const hreflang = alternateLanguage === "no" ? "nb" : alternateLanguage;
        const alternateUrl = getPageUrl(origin, alternateLanguage, page.slug);
        return `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(alternateUrl)}"/>`;
      });
      alternates.push(
        `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(getPageUrl(origin, "en", page.slug))}"/>`
      );
      entries.push(
        `  <url><loc>${escapeXml(getPageUrl(origin, language, page.slug))}</loc>${alternates.join("")}</url>`
      );
    }
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    "</urlset>",
    ""
  ].join("\n");
}

function replaceRequired(content, pattern, replacement, description) {
  if (!pattern.test(content)) {
    throw new Error(`Could not update ${description}; the source HTML did not match the expected template.`);
  }
  return content.replace(pattern, replacement);
}

function getLocalizedSlug(slug, language) {
  return slug === "klubbor" ? translations[language].sticksSlug : slug;
}

function getPageUrl(origin, language, slug) {
  const languagePath = language === "en" ? "" : `/${language}`;
  const localizedSlug = getLocalizedSlug(slug, language);
  const pagePath = localizedSlug ? `/${localizedSlug}` : "";
  return `${origin}${languagePath}${pagePath}/`;
}

function discoverPages() {
  const pages = [{
    slug: "",
    source: path.join(root, "index.html"),
    category: "home",
    key: "index"
  }];

  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || ignoredDirectories.has(entry.name)) continue;

    const source = path.join(root, entry.name, "index.html");
    if (!fs.existsSync(source)) continue;

    const html = fs.readFileSync(source, "utf8");
    const category = html.match(/<body\b[^>]*\bdata-page="([^"]+)"/i)?.[1] || "home";
    pages.push({
      slug: entry.name,
      source,
      category,
      key: entry.name
    });
  }

  return pages;
}

function localizeLanguageBlocks(html, language, source) {
  const counts = {
    profile: { matched: 0, selected: 0 },
    page: { matched: 0, selected: 0 }
  };
  const localizedHtml = html.replace(
    /<(section|article)\b([^>]*\bdata-(profile|page)-locale="([a-z]{2})"[^>]*)>[\s\S]*?<\/\1>/gi,
    (block, _tagName, _attributes, blockType, blockLanguage) => {
      const localizedBlocks = counts[blockType];
      localizedBlocks.matched += 1;
      if (blockLanguage !== language) return "";
      localizedBlocks.selected += 1;
      return block.replace(/\s+hidden(?=[\s>])/i, "");
    }
  );

  if (counts.profile.matched > 0 && counts.profile.selected === 0) {
    throw new Error(`${path.relative(root, source)} must contain at least one localized profile section for ${language}.`);
  }
  if (counts.page.matched > 0 && counts.page.selected !== 1) {
    throw new Error(`${path.relative(root, source)} must contain one localized page article for ${language}; found ${counts.page.selected}.`);
  }
  return localizedHtml;
}

function decodeHtmlEntities(value) {
  const namedEntities = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: "\u00a0",
    quot: '"'
  };
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] !== "#") return namedEntities[entity.toLowerCase()] ?? match;
    const isHex = entity[1].toLowerCase() === "x";
    const codePoint = Number.parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
    return Number.isInteger(codePoint) && codePoint <= 0x10ffff
      ? String.fromCodePoint(codePoint)
      : match;
  });
}

function localizeTextNode(value, language, pageCategory) {
  const decoded = decodeHtmlEntities(value);
  const translated = translateText(decoded, language, pageCategory);
  return escapeHtml(formatHockeyMeasurementsAsText(translated, language, pageCategory));
}

function localizeStaticMarkup(html, language, pageCategory) {
  const preservedBlocks = [];
  const preserve = (match) => {
    const token = `\uE100${preservedBlocks.length}\uE101`;
    preservedBlocks.push([token, match]);
    return token;
  };
  const maskedHtml = html.replace(
    /<(section|article)\b[^>]*\bdata-(?:profile|page)-locale="[^"]+"[^>]*>[\s\S]*?<\/\1>|<pre\b(?=[^>]*\bdata-no-translate\b)[^>]*>[\s\S]*?<\/pre>|<a\b[^>]*\bclass="[^"]*\bbrand\b[^"]*"[^>]*>[\s\S]*?<\/a>|<select\b[^>]*\bdata-language\b[^>]*>[\s\S]*?<\/select>/gi,
    preserve
  );
  const tagPattern = /<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script\s*>|<style\b[\s\S]*?<\/style\s*>|<[^>]+>/gi;
  let localizedHtml = "";
  let cursor = 0;
  for (const match of maskedHtml.matchAll(tagPattern)) {
    localizedHtml += localizeTextNode(maskedHtml.slice(cursor, match.index), language, pageCategory);
    const tag = match[0];
    const isBrand = /\bclass=["'][^"']*\bbrand\b[^"']*["']/i.test(tag);
    localizedHtml += isBrand
      ? tag
      : tag.replace(/(\b(?:aria-label|title|placeholder)=)(["'])(.*?)\2/gi, (_attribute, prefix, quote, value) =>
        `${prefix}${quote}${escapeHtml(translateText(decodeHtmlEntities(value), language, pageCategory))}${quote}`
      );
    cursor = match.index + tag.length;
  }
  localizedHtml += localizeTextNode(maskedHtml.slice(cursor), language, pageCategory);
  for (const [token, block] of preservedBlocks) localizedHtml = localizedHtml.replace(token, block);
  return localizedHtml;
}

function setLocalizedOptions(html, language) {
  const optionSets = [
    ["flex-skill", staticOptionLabels.skill[language]],
    ["length-skates", staticOptionLabels.length.skates[language]],
    ["length-age", staticOptionLabels.length.age[language]],
    ["length-position", staticOptionLabels.length.position[language]],
    ["skate-level", staticOptionLabels.sharpening.level[language]],
    ["skate-ice", staticOptionLabels.sharpening.ice[language]],
    ["skate-preference", staticOptionLabels.sharpening.preference[language]]
  ];
  for (const [id, labels] of optionSets) {
    const selectPattern = new RegExp(`(<select\\b[^>]*\\bid=["']${id}["'][^>]*>)([\\s\\S]*?)(<\\/select>)`, "i");
    html = html.replace(selectPattern, (_match, openingTag, content, closingTag) => {
      let optionIndex = 0;
      const localizedOptions = content.replace(/(<option\b[^>]*>)[\s\S]*?(<\/option>)/gi, (option, start, end) => {
        const label = labels[optionIndex++];
        return label === undefined ? option : `${start}${escapeHtml(label)}${end}`;
      });
      return `${openingTag}${localizedOptions}${closingTag}`;
    });
  }
  return html;
}

function selectCurrentLanguage(html, language) {
  return html.replace(
    /(<select\b[^>]*\bdata-language\b[^>]*>)([\s\S]*?)(<\/select>)/i,
    (_match, openingTag, options, closingTag) => {
      const selectedOptions = options.replace(/<option\b([^>]*)>/gi, (_option, attributes) => {
        const cleanAttributes = attributes.replace(/\s+selected(?:=(["'])selected\1)?/i, "");
        const selected = new RegExp(`\\bvalue=["']${language}["']`, "i").test(cleanAttributes)
          ? " selected"
          : "";
        return `<option${cleanAttributes}${selected}>`;
      });
      return `${openingTag}${selectedOptions}${closingTag}`;
    }
  );
}

function addFooterLinks(html, language) {
  const labels = translations[language];
  const languagePath = language === "en" ? "" : `/${language}`;
  const icon = {
    profiling: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17h16M6 17c0-6 2-10 6-10s6 4 6 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    about: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v5m0-8h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.25" cy="6.75" r="1.25" fill="currentColor"/></svg>'
  };
  const instagramLabels = {
    en: "Follow Hockey Tools on Instagram",
    sv: "Följ Hockey Tools på Instagram",
    no: "Følg Hockey Tools på Instagram",
    da: "Følg Hockey Tools på Instagram",
    fi: "Seuraa Hockey Toolsia Instagramissa",
    de: "Hockey Tools auf Instagram folgen",
    fr: "Suivre Hockey Tools sur Instagram"
  };
  const additions = [
    `<a class="social-link" data-profiling-link="true" href="${languagePath}/skate-profiling/" aria-label="${escapeHtml(labels.profiling)}">${icon.profiling}<span>${escapeHtml(labels.profiling)}</span></a>`,
    `<a class="social-link" data-about-link="true" href="${languagePath}/about-site/" aria-label="${escapeHtml(labels.about)}">${icon.about}<span>${escapeHtml(labels.about)}</span></a>`,
    `<a class="social-link" data-instagram-link="true" href="https://www.instagram.com/msjoberg1/" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(instagramLabels[language])}">${icon.instagram}<span>Instagram</span></a>`
  ].join("");
  const sticksSlug = translations[language].sticksSlug;
  const sticksLink = `<a data-sticks-footer="true" href="${languagePath}/${sticksSlug}/">${escapeHtml(sticksNavigationLabels[language])}</a>`;

  return html.replace(/<footer\b[^>]*class="[^"]*\bsite-footer\b[^"]*"[^>]*>[\s\S]*?<\/footer>/i, (footer) => {
    const withSticksLink = footer.replace(/<\/div>\s*<div>(?=<a\b)/i, (match) => `${match}${sticksLink}`);
    return withSticksLink.replace(/<\/div>\s*<\/footer>$/i, `${additions}</div></footer>`);
  });
}

function addSticksNavigation(html, page, language) {
  const sticksSlug = translations[language].sticksSlug;
  const href = page.slug ? `../${sticksSlug}/` : `${sticksSlug}/`;
  const current = page.key === "klubbor" ? ' aria-current="page" class="active"' : "";
  const link = `<a data-sticks-nav="true" href="${href}"${current}>${escapeHtml(sticksNavigationLabels[language])}</a>`;
  return replaceRequired(
    html,
    /(<nav\b[^>]*>)/i,
    `$1${link}`,
    `sticks navigation in ${page.key}`
  );
}

function getVisibleFaqs(html) {
  const cleanText = (value) => decodeHtmlEntities(value.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;!?])/g, "$1")
    .trim();
  return [...html.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi)]
    .map(([, content]) => {
      const question = content.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i)?.[1];
      if (!question) return null;
      const answer = content.replace(/<summary\b[^>]*>[\s\S]*?<\/summary>/i, "");
      const cleanQuestion = cleanText(question);
      const cleanAnswer = cleanText(answer);
      return cleanQuestion && cleanAnswer ? { question: cleanQuestion, answer: cleanAnswer } : null;
    })
    .filter(Boolean);
}

function addEditorialNote(html, page, language) {
  const stickPages = new Set([
    "flex-calculator",
    "stick-length-calculator",
    "best-stick-flex-by-weight",
    "bauer-stick-flex-chart",
    "ccm-stick-flex-chart",
    "hockey-stick-cutting-guide",
    "how-long-should-my-hockey-stick-be",
    "youth-hockey-stick-sizing-guide"
  ]);
  const skatePages = new Set([
    "skate-sharpening-guide",
    "best-skate-hollow-for-beginners",
    "5-8-vs-1-2-skate-sharpening"
  ]);
  const review = (text) => escapeHtml(translateText(text, language, page.category));
  const legacyReview = `<p>${review("Information and sources last reviewed 15 October 2026. No independent review by a hockey equipment fitter or skate sharpener has been completed.")}</p>`;
  const legacySourceSections = [
    ...html.matchAll(/<section\b(?=[^>]*class="[^"]*\beditorial-note\b[^"]*")[^>]*>[\s\S]*?<\/section>/gi)
  ];
  let updatedExistingSources = false;

  for (const [section] of legacySourceSections) {
    if (!section.includes(legacyReview)) continue;

    const sourceScope = page.key === "skate-sharpening-guide"
      ? "The 2010 skating study tested 15 volunteers in one agility course. Its results describe that test, not a universal setting for every player."
      : stickPages.has(page.key)
      ? "This official USA Hockey article discusses equipment fit, stick flex and the effect of cutting. It does not prescribe this site's calculator ranges or manufacturer-specific chart values."
      : page.key === "skate-profiling"
        ? "These are primary ProSharp sources for the company's published templates and intended uses, not independent performance tests or proof of NHL-wide adoption."
        : "This industry article explains skate hollow, edge bite and glide in general terms. It does not establish a universally best hollow or replace an individual sharpening assessment.";
    const updatedReview = [
      `<p>${review(page.key === "skate-sharpening-guide" ? "Information and sources last reviewed 11 December 2026." : "Information and sources last reviewed 15 October 2026.")}</p>`,
      `<p>${review(page.key === "skate-sharpening-guide" ? "Reference links last checked 11 December 2026. No independent professional review has been completed." : "Reference links last checked 1 December 2026. No independent professional review has been completed.")}</p>`,
      `<p>${review(sourceScope)}</p>`
    ].join("");
    const updatedSection = section
      .replace(legacyReview, updatedReview)
      .replace(/class="([^"]*\beditorial-note\b[^"]*)"/i, 'class="$1 source-check-note"');

    html = html.replace(section, updatedSection);
    updatedExistingSources = true;
    break;
  }

  if (updatedExistingSources) return html;

  let note = "";

  if (stickPages.has(page.key)) {
    note = `<section class="section editorial-note source-check-note"><h2>${review("Sources and review status")}</h2><p>${review("Reference links last checked 1 December 2026. No independent professional review has been completed.")}</p><p>${review("This official USA Hockey article discusses equipment fit, stick flex and the effect of cutting. It does not prescribe this site's calculator ranges or manufacturer-specific chart values.")}</p><ul><li><a href="https://www.usahockey.com/news_article/show/971864" rel="noopener noreferrer" target="_blank">${review("USA Hockey: Tips for buying equipment as an adult")}</a></li></ul></section>`;
  } else if (skatePages.has(page.key)) {
    note = `<section class="section editorial-note source-check-note"><h2>${review("Sources and review status")}</h2><p>${review("Reference links last checked 1 December 2026. No independent professional review has been completed.")}</p><p>${review("This industry article explains skate hollow, edge bite and glide in general terms. It does not establish a universally best hollow or replace an individual sharpening assessment.")}</p><ul><li><a href="https://www.betterhockey.com/blogs/hockey-training/hockey-skate-sharpening-guide" rel="noopener noreferrer" target="_blank">Better Hockey: Hockey Skate Sharpening and Profiling Explained</a></li></ul></section>`;
  } else if (page.key === "skate-profiling") {
    note = `<section class="section editorial-note source-check-note"><h2>${review("Sources and review status")}</h2><p>${review("Reference links last checked 1 December 2026. No independent professional review has been completed.")}</p><p>${review("These are primary ProSharp sources for the company's published templates and intended uses, not independent performance tests or proof of NHL-wide adoption.")}</p></section>`;
  } else if (page.category === "about") {
    note = `<section class="section editorial-note editorial-responsibility"><h2>${review("Editorial responsibility")}</h2><p>${review("Martin Sjöberg researches and edits Hockey Tools. Gabriel contributes a young-player perspective. Neither is presented as an independent equipment expert, and no independent professional review is claimed where a reviewer is not named.")}</p></section>`;
  }

  if (!note) return html;
  return replaceRequired(html, /<\/main>/i, `${note}\n</main>`, `editorial note in ${page.key}`);
}

function addEditorialByline(html, page, language) {
  if (page.category === "about") return html;

  const copy = translateText(
    "Research and editing: Martin Sjöberg. Gabriel contributes a young-player perspective. No independent professional review is claimed unless a reviewer is named.",
    language,
    page.category
  );
  const aboutLabel = aboutNavigationLabels[language];
  const languagePath = language === "en" ? "" : `/${language}`;
  const byline = `<p class="page-editorial-byline">${escapeHtml(copy)} <a href="${languagePath}/about-site/">${escapeHtml(aboutLabel)}</a>.</p>`;

  return replaceRequired(html, /<\/main>/i, `${byline}\n</main>`, `editorial byline in ${page.key}`);
}

function addSupplementalFaq(html, page, language) {
  const faqSets = {
    "about-site": {
      title: "About HockeyTools FAQ",
      questions: [
        ["Who researches and edits HockeyTools?", "Martin Sjöberg researches and edits the site. Gabriel contributes a young player's perspective. HockeyTools does not present either as an independent equipment-fitting professional."],
        ["Are calculator results exact?", "No. They are starting estimates based on simplified inputs. Check equipment in a natural stance and verify changes through practice or on ice."],
        ["Does Gabbe Approved mean a product passed an independent test?", "No. It reflects Gabbe's personal approval from the perspective of a young hockey player. It is not an independent test or a guarantee that a product will fit everyone."],
        ["How does HockeyTools check technical claims?", "We prioritize manufacturer information, patents, technical documents and published research. We distinguish manufacturer claims, documented facts and interpretation, and identify uncertainty where evidence is limited."],
        ["Does advertising mean HockeyTools endorses an advertiser's products?", "No. An ad placement is not an endorsement. Manufacturer claims and editorial guidance should be read with their attribution and context." ]
      ]
    },
    klubbor: {
      title: "Hockey stick models FAQ",
      questions: [
        ["Are the model descriptions independent product tests?", "No. They summarize information published by manufacturers and link to product pages. Manufacturer performance claims are not presented as independent test results."],
        ["Is this a complete list of available hockey sticks?", "No. The page highlights selected models from each listed brand. Product ranges, names and availability can change during a season."],
        ["How are the model descriptions prepared?", "Descriptions are based on the linked manufacturer information. Where a claim comes from a manufacturer, it is identified as such; this page does not claim hands-on testing of every model."],
        ["What does the Gabbe Approved badge mean?", "It reflects Gabbe's personal opinion from the perspective of a young hockey player. It is not an independent product test or a guarantee that the stick will suit everyone."]
      ]
    }
  };
  const config = faqSets[page.key];
  if (!config) return html;

  const localize = (text) => escapeHtml(translateText(text, language, page.category));
  const questions = config.questions.map(([question, answer]) =>
    `<details><summary>${localize(question)}</summary><p>${localize(answer)}</p></details>`
  ).join("");
  const section = `<section class="faq section"><p class="eyebrow">${localize("Common questions")}</p><h2>${localize(config.title)}</h2>${questions}</section>`;
  return replaceRequired(html, /<\/main>/i, `${section}\n</main>`, `supplemental FAQ in ${page.key}`);
}

function buildLocalizedPage(page, language, origin, seo) {
  const languageData = seo.languages?.[language];
  const metaKey = page.category === "home" ? "home" : page.category;
  const title = languageData?.titles?.[page.key];
  const description = languageData?.pageDescriptions?.[page.key] || languageData?.[metaKey]?.description;

  if (!title) throw new Error(`Missing localized title for ${page.key} (${language}).`);
  if (!description) throw new Error(`Missing localized description for ${metaKey} (${language}).`);

  const url = getPageUrl(origin, language, page.slug);
  const localizedTitle = formatHockeyMeasurementsAsText(title, language, page.category);
  const localizedDescription = formatHockeyMeasurementsAsText(description, language, page.category);
  const safeTitle = escapeHtml(localizedTitle);
  const safeDescription = escapeHtml(localizedDescription);
  let html = fs.readFileSync(page.source, "utf8");

  html = localizeLanguageBlocks(html, language, page.source);
  html = localizeStaticMarkup(html, language, page.category);
  html = setLocalizedOptions(html, language);
  html = selectCurrentLanguage(html, language);
  html = addFooterLinks(html, language);
  html = addEditorialNote(html, page, language);
  html = addEditorialByline(html, page, language);
  html = addSupplementalFaq(html, page, language);
  html = addSticksNavigation(html, page, language);
  html = replaceRequired(
    html,
    /(<a\b[^>]*\bdata-about-nav\b[^>]*>)[\s\S]*?(<\/a>)/i,
    `$1${escapeHtml(aboutNavigationLabels[language])}$2`,
    `About navigation in ${page.key}`
  );
  const breadcrumbTitle = title.split("|")[0].trim();
  const breadcrumb = page.slug
    ? `<nav class="breadcrumbs" aria-label="${escapeHtml(breadcrumbLabels[language].aria)}"><ol><li><a href="${getPageUrl(origin, language, "")}">${escapeHtml(breadcrumbLabels[language].home)}</a></li><li aria-current="page">${escapeHtml(breadcrumbTitle)}</li></ol></nav>`
    : "";
  html = replaceRequired(
    html,
    /<\/header>/i,
    (match) => `${match}\n${breadcrumb}`,
    `Breadcrumb navigation in ${page.key}`
  );
  html = replaceRequired(
    html,
    /<html\b[^>]*\blang="[^"]*"[^>]*>/i,
    `<html lang="${languageData.htmlLang}" data-localized-routing="true">`,
    `html language in ${page.key}`
  );
  html = replaceRequired(html, /<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`, `title in ${page.key}`);
  html = replaceRequired(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDescription}">`,
    `description in ${page.key}`
  );
  html = replaceRequired(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${url}">`,
    `canonical URL in ${page.key}`
  );
  html = replaceRequired(html, /<body\b[^>]*>/i, (match) => {
    if (/\bdata-localized-seo=/.test(match)) return match;
    return match.replace(/>$/, ' data-localized-seo="true">');
  }, `body in ${page.key}`);

  const alternateLinks = languages.map((alternateLanguage) => {
    const hreflang = alternateLanguage === "no" ? "nb" : alternateLanguage;
    return `  <link rel="alternate" hreflang="${hreflang}" href="${getPageUrl(origin, alternateLanguage, page.slug)}">`;
  });
  alternateLinks.push(
    `  <link rel="alternate" hreflang="x-default" href="${getPageUrl(origin, "en", page.slug)}">`
  );

  const socialTags = [
    '  <meta property="og:type" content="website">',
    '  <meta property="og:site_name" content="Hockey Tools">',
    `  <meta property="og:title" content="${safeTitle}">`,
    `  <meta property="og:description" content="${safeDescription}">`,
    `  <meta property="og:url" content="${url}">`,
    `  <meta property="og:image" content="${origin}/${socialImage}">`,
    '  <meta property="og:image:width" content="1200">',
    '  <meta property="og:image:height" content="630">',
    `  <meta property="og:image:alt" content="${escapeHtml(languageData.socialImageAlt)}">`,
    `  <meta property="og:locale" content="${languageData.ogLocale}">`,
    '  <meta name="twitter:card" content="summary_large_image">',
    `  <meta name="twitter:image" content="${origin}/${socialImage}">`,
    `  <meta name="twitter:title" content="${safeTitle}">`,
    `  <meta name="twitter:description" content="${safeDescription}">`
  ];

  html = replaceRequired(
    html,
    /<\/head>/i,
    `${[...alternateLinks, ...socialTags].join("\n")}\n</head>`,
    `head in ${page.key}`
  );

  const organizationId = `${origin}/#organization`;
  const websiteId = `${origin}/#website`;
  const schemaGraph = [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: "Hockey Tools",
      url: `${origin}/`
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: "Hockey Tools",
      url: `${origin}/`,
      inLanguage: languages.map((code) => code === "no" ? "nb" : code),
      publisher: { "@id": organizationId }
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      name: title,
      description,
      inLanguage: languageData.htmlLang,
      url,
      isPartOf: { "@id": websiteId },
      publisher: { "@id": organizationId }
    }
  ];
  if (page.slug) {
    schemaGraph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: breadcrumbLabels[language].home,
          item: getPageUrl(origin, language, "")
        },
        {
          "@type": "ListItem",
          position: 2,
          name: breadcrumbTitle,
          item: url
        }
      ]
    });
  }
  const pageFaqs = getVisibleFaqs(html);
  if (pageFaqs.length) {
    schemaGraph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      url,
      inLanguage: languageData.htmlLang,
      mainEntity: pageFaqs.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: {
          "@type": "Answer",
          text: answer
        }
      }))
    });
  }
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": schemaGraph
  }).replaceAll("<", "\\u003c");

  html = html.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, "");
  html = replaceRequired(
    html,
    /<\/head>/i,
    `<script type="application/ld+json">${schema}</script>\n</head>`,
    `structured data in ${page.key}`
  );

  const localizedSlug = getLocalizedSlug(page.slug, language);
  const localizedRoot = language === "en"
    ? path.join(outputDirectory, localizedSlug)
    : path.join(outputDirectory, language, localizedSlug);
  fs.mkdirSync(localizedRoot, { recursive: true });
  fs.writeFileSync(path.join(localizedRoot, "index.html"), html, "utf8");
}

function copyStaticFiles(origin, pages) {
  for (const asset of assets) {
    const destination = path.join(outputDirectory, asset);
    const source = path.join(root, asset);
    if (!fs.existsSync(source)) {
      throw new Error(`Static asset is missing: ${asset}`);
    }
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(source, destination);
  }

  for (const file of binaryFiles) {
    fs.copyFileSync(path.join(root, file), path.join(outputDirectory, file));
  }
  for (const file of staticFiles) {
    if (file === "sitemap.xml") {
      const sitemap = buildSitemap(pages, origin);
      fs.writeFileSync(path.join(outputDirectory, file), sitemap, "utf8");
      fs.writeFileSync(path.join(root, file), sitemap, "utf8");
      continue;
    }
    let content = fs.readFileSync(path.join(root, file), "utf8");
    content = content
      .replaceAll("{{SITE_ORIGIN}}", origin)
      .replaceAll("https://hockeytools.org", origin);
    fs.writeFileSync(path.join(outputDirectory, file), content, "utf8");
  }

  for (const language of languages) {
    if (language === "en") continue;
    const languageAssets = path.join(outputDirectory, language, "assets");
    fs.mkdirSync(languageAssets, { recursive: true });
    for (const asset of assets) {
      fs.copyFileSync(path.join(root, asset), path.join(languageAssets, path.basename(asset)));
    }
  }
}

function build() {
  const origin = getSiteOrigin();
  const seo = JSON.parse(fs.readFileSync(path.join(root, "assets", "localized-seo.json"), "utf8"));
  const pages = discoverPages();

  if (!pages.length) throw new Error("No source pages were found.");

  fs.rmSync(outputDirectory, { recursive: true, force: true });
  fs.mkdirSync(outputDirectory, { recursive: true });
  copyStaticFiles(origin, pages);

  for (const language of languages) {
    if (!seo.languages?.[language]) throw new Error(`Missing SEO configuration for ${language}.`);
    for (const page of pages) buildLocalizedPage(page, language, origin, seo);
  }

  console.log(`Built ${pages.length} pages for ${languages.length} languages in ${path.relative(root, outputDirectory)}.`);
}

try {
  build();
} catch (error) {
  console.error(`Site build failed: ${error.message}`);
  process.exitCode = 1;
}
