#!/usr/bin/env node
"use strict"; 

const fs = require("node:fs");
const path = require("node:path");
const contentPages = require("./content-pages.js");
const { renderBrandFlexGuide, reviewStatus: brandReviewStatus } = require("./brand-flex-guides.js");
const { aboutPageSlugs, aboutPageCopy } = require("./about-page-data.js");
const { renderTrainingEvents, getTrainingEventSchema } = require("./training-events.js");
const {
  formatHockeyMeasurementsAsText,
  navigationLabels,
  primaryNavigationPath,
  primaryNavigationSlugs,
  staticOptionLabels,
  translateText,
  translations
} = require("./assets/app.js");

const root = __dirname;
const outputDirectory = path.join(root, "site-output");
const canonicalOrigin = "https://hockeytools.org";
const languages = ["en", "sv", "no", "da", "fi", "de", "fr", "cs"];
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
  "assets/training-events.js",
  "assets/training-event-placeholder.svg",
  "assets/consent.js",
  "assets/styles.css",
  "assets/Gabbe-approved-badge.jpg",
  "assets/gabbe-portrait.jpg",
  "assets/gabbe-hockey-front-relaxed.png",
  "assets/gabbe-hockey-side.png",
  "assets/gabbe-hockey-back-view.png",
  "assets/gabbe-hockey-hands-raised.png",
  "assets/hockey-goalie-equipment-illustration.png",
  "assets/hockey-rules-judge-illustration.png",
  "assets/hockey-goalie-equipment-overview-v3-white.png",
  "assets/hockey-goalie-mask-v2-black-white.png",
  "assets/hockey-goalie-chest-arms-black-white.png",
  "assets/hockey-goalie-pants-black-white.png",
  "assets/hockey-goalie-leg-pads-black-white.png",
  "assets/hockey-goalie-blocker-black-white.png",
  "assets/hockey-goalie-catching-glove-v2-black-white.png",
  "assets/martin-portrait.jpg",
  "assets/stenungsunds-hockey-logo.png",
  "assets/hockey-shin-guard-white.png",
  "assets/hockey-pants-velcro-white.png",
  "assets/hockey-shoulder-pads-white.png",
  "assets/hockey-elbow-pads-white.png",
  "assets/hockey-helmet-black-cage-white.png",
  "assets/hockey-neck-guard-base-layer-white.png",
  "assets/hockey-mouthguard-black-white.png",
  "assets/hockey-gloves-black-white.png",
  "assets/hockey-base-layer-jockstrap-white.png",
  "assets/hockey-socks-striped-white.png",
  "assets/hockey-jersey-teal-white.png",
  "assets/stenungsund-team-2015.svg",
  "assets/swedehockey-elite-2027.png",
  "assets/gothenburg-eagles-logo.png",
  socialImage,
  "assets/hockey-stick-flex-load-and-cutting.svg",
  "assets/hockey-stick-flex-load-and-cutting-sv.svg",
  "assets/hockey-stick-flex-load-and-cutting-no.svg",
  "assets/hockey-stick-flex-load-and-cutting-da.svg",
  "assets/hockey-stick-flex-load-and-cutting-fi.svg",
  "assets/hockey-stick-flex-load-and-cutting-de.svg",
  "assets/hockey-stick-flex-load-and-cutting-fr.svg",
  "assets/hockey-stick-flex-load-and-cutting-cs.svg",
  "assets/hockey-stick-flex-weight-adjustment.svg",
  "assets/hockey-stick-flex-weight-adjustment-sv.svg",
  "assets/hockey-stick-flex-weight-adjustment-no.svg",
  "assets/hockey-stick-flex-weight-adjustment-da.svg",
  "assets/hockey-stick-flex-weight-adjustment-fi.svg",
  "assets/hockey-stick-flex-weight-adjustment-de.svg",
  "assets/hockey-stick-flex-weight-adjustment-fr.svg",
  "assets/hockey-stick-flex-weight-adjustment-cs.svg",
  "assets/skate-hollow-5-8-inch-vs-1-2-inch.svg",
  "assets/skate-hollow-5-8-inch-vs-1-2-inch-sv.svg",
  "assets/skate-hollow-5-8-inch-vs-1-2-inch-no.svg",
  "assets/skate-hollow-5-8-inch-vs-1-2-inch-da.svg",
  "assets/skate-hollow-5-8-inch-vs-1-2-inch-fi.svg",
  "assets/skate-hollow-5-8-inch-vs-1-2-inch-de.svg",
  "assets/skate-hollow-5-8-inch-vs-1-2-inch-fr.svg",
  "assets/skate-hollow-5-8-inch-vs-1-2-inch-cs.svg"
];
const aboutNavigationLabels = Object.freeze({
  en: "About the site",
  sv: "Om sajten",
  no: "Om nettstedet",
  da: "Om siden",
  fi: "Tietoa sivustosta",
  de: "Über die Website",
  fr: "À propos du site",
  cs: "O webu"
});
const breadcrumbLabels = Object.freeze({
  en: { aria: "Breadcrumb", home: "Home" },
  sv: { aria: "Brödsmulor", home: "Hem" },
  no: { aria: "Brødsmulesti", home: "Hjem" },
  da: { aria: "Brødkrummesti", home: "Hjem" },
  fi: { aria: "Murupolku", home: "Etusivu" },
  de: { aria: "Brotkrumennavigation", home: "Startseite" },
  fr: { aria: "Fil d’Ariane", home: "Accueil" },
  cs: { aria: "Drobečková navigace", home: "Domů" }
});
const iceTemperatureGuideLabels = Object.freeze({
  en: "Ice temperature and skate sharpening",
  sv: "Isens temperatur och skridskoslipning",
  no: "Istemperatur og sliping av skøyter",
  da: "Isens temperatur og slibning af skøjter",
  fi: "Jään lämpötila ja luistinten teroitus",
  de: "Eistemperatur und Schlittschuhschliff",
  fr: "Température de la glace et affûtage des patins",
  cs: "Teplota ledu a broušení bruslí"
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
        const alternateUrl = getPageUrl(origin, alternateLanguage, page.slug);
        return `<xhtml:link rel="alternate" hreflang="${alternateLanguage}" href="${escapeXml(alternateUrl)}"/>`;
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

function getPagePath(language, slug) {
  const languagePath = language === "en" ? "" : `/${language}`;
  const localizedSlug = getLocalizedSlug(slug, language);
  const pagePath = localizedSlug ? `/${localizedSlug}` : "";
  return `${languagePath}${pagePath}/`;
}

function getPageUrl(origin, language, slug) {
  return `${origin}${getPagePath(language, slug)}`;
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

  for (const content of contentPages) {
    if (pages.some((page) => page.slug === content.slug)) {
      throw new Error(`Duplicate page slug: ${content.slug}`);
    }
    pages.push({ slug: content.slug, key: content.slug, category: "content", content });
  }
  for (const slug of aboutPageSlugs) {
    if (pages.some((page) => page.slug === slug)) throw new Error(`Duplicate page slug: ${slug}`);
    pages.push({ slug, key: slug, category: "about", source: path.join(root, "about-site", "index.html") });
  }
  return pages;
}

function getNavigationSection(page) {
  return aboutPageSlugs.includes(page.slug) ? "about-site"
    : primaryNavigationSlugs.includes(page.slug) ? page.slug
    : primaryNavigationSlugs.find((slug) => contentPages.find((item) => item.slug === slug)?.links?.includes(page.slug));
}

function addPrimaryNavigation(html, page, language) {
  const activeSection = getNavigationSection(page);
  const links = primaryNavigationSlugs.map((slug, index) => {
    const current = page.slug === slug ? ' aria-current="page" class="active"'
      : activeSection === slug ? ' class="active"' : "";
    return `<a href="${primaryNavigationPath(language, slug)}"${current}>${escapeHtml(navigationLabels[language][index])}</a>`;
  }).join("");
  return replaceRequired(html, /<nav\b[^>]*>[\s\S]*?<\/nav>/i,
    `<nav aria-label="${escapeHtml(translateText("Main navigation", language, page.category))}">${links}</nav>`,
    `primary navigation in ${page.key}`);
}

function getBreadcrumbs(page, language, title) {
  if (!page.slug) return [];
  const crumbs = [{ name: breadcrumbLabels[language].home, slug: "" }];
  const sectionSlug = getNavigationSection(page);
  if (sectionSlug && sectionSlug !== page.slug) {
    const sectionIndex = primaryNavigationSlugs.indexOf(sectionSlug);
    crumbs.push({ name: navigationLabels[language][sectionIndex], slug: sectionSlug });
    const section = contentPages.find((item) => item.slug === sectionSlug);
    const linkIndex = section?.links?.indexOf(page.slug) ?? -1;
    let offset = 0;
    for (const group of section?.groups || []) {
      if (linkIndex >= offset && linkIndex < offset + group.count) {
        crumbs.push({ name: group.labels[language], slug: sectionSlug, fragment: group.id });
        break;
      }
      offset += group.count;
    }
  }
  crumbs.push({ name: title.split("|")[0].trim(), slug: page.slug });
  return crumbs;
}

function renderContentPage(page, language, seo) {
  const content = page.content.languages[language];
  if (!content || !content.title || !content.intro || !content.body) {
    throw new Error(`Missing complete content for ${page.key} (${language}).`);
  }

  if (page.content.trainingEvents) {
    const template = fs.readFileSync(path.join(root, "flex-calculator", "index.html"), "utf8");
    const article = renderTrainingEvents(language, escapeHtml, translateText, getPagePath);
    return template.replace(/data-page="flex"/, 'data-page="content"')
      .replace(/<main>[\s\S]*?<\/main>/i, `<main>${article}</main>`);
  }

  if (page.content.brandFlex) {
    const template = fs.readFileSync(path.join(root, "flex-calculator", "index.html"), "utf8");
    const article = renderBrandFlexGuide(page.content, language, getPagePath, escapeHtml);
    return template.replace(/data-page="flex"/, 'data-page="content"')
      .replace(/<main>[\s\S]*?<\/main>/i, `<main>${article}</main>`);
  }

  const renderLinks = (slugs) => slugs.map((slug) => {
    const linkedContent = contentPages.find((item) => item.slug === slug);
    const title = linkedContent
      ? linkedContent.languages[language]?.title
      : seo.languages[language].titles[slug];
    if (!title) throw new Error(`Missing link title for ${slug} (${language}).`);
    return `<li><a href="${getPagePath(language, slug)}">${escapeHtml(title.split("|")[0].trim())}</a></li>`;
  }).join("");
  let linkSections = "";
  let contents = "";
  const inheritedSections = page.content.sectionsFrom
    ? contentPages.find((item) => item.slug === page.content.sectionsFrom)?.sections
    : null;
  const availableSections = page.content.sections || inheritedSections;
  const sections = availableSections && page.content.sectionIds
    ? availableSections.filter((section) => page.content.sectionIds.includes(section.id))
    : availableSections;
  if (sections) {
    if (content.contentsTitle) {
      const ids = new Set();
      for (const section of sections) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(section.id || "") || ids.has(section.id) || !section.heading[language]) {
          throw new Error(`Missing or duplicate section id or heading for ${page.key} (${language}).`);
        }
        ids.add(section.id);
      }
      contents = `<nav class="equipment-toc" aria-labelledby="equipment-contents"><h2 id="equipment-contents">${escapeHtml(content.contentsTitle)}</h2><ul>${sections.map((section) => `<li><a href="#${section.id}">${escapeHtml(section.heading[language])}</a></li>`).join("")}</ul></nav>`;
    }
    const equipmentIllustrations = {
      "Shin guards": {
        file: "hockey-shin-guard-white.png",
        alt: {
          en: "Illustration of an ice hockey shin guard, showing the knee cup, shin shell and ankle protection.",
          sv: "Illustration av ett hockeybenskydd med knäkåpa, skenbensskål och fotledsskydd.",
          no: "Illustrasjon av en hockeyleggskinne med knebeskyttelse, leggbeskytter og ankelbeskyttelse.",
          da: "Illustration af en ishockeybenskinne med knæskål, skinnebensbeskyttelse og ankelbeskyttelse.",
          fi: "Kuvitus jääkiekon säärisuojasta, jossa näkyvät polvikuppi, säärisuoja ja nilkkasuoja.",
          de: "Illustration eines Eishockey-Schienbeinschoners mit Knieschale, Schienbeinschutz und Knöchelschutz.",
          fr: "Illustration d’une jambière de hockey avec coque de genou, protection du tibia et de la cheville.",
          cs: "Ilustrace hokejového chrániče holení s kolenním košíčkem, holenní skořepinou a ochranou kotníku."
        }
      },
      "Hockey pants": {
        file: "hockey-pants-velcro-white.png",
        alt: {
          en: "Illustration of black ice hockey pants with padded hips, thigh panels, a waist belt and front lacing.",
          sv: "Illustration av svarta hockeybyxor med vadderade höfter, lårpaneler, midjebälte och snörning framtill.",
          no: "Illustrasjon av svarte hockeybukser med polstrede hofter, lårpaneler, midjebelte og snøring foran.",
          da: "Illustration af sorte ishockeybukser med polstrede hofter, lårpaneler, taljebælte og snøring foran.",
          fi: "Kuvitus mustista jääkiekkohousuista, joissa on pehmustetut lonkat, reisipaneelit, vyötäröhihna ja etunyöritys.",
          de: "Illustration einer schwarzen Eishockeyhose mit gepolsterten Hüften, Oberschenkelpartien, Bundgurt und Schnürung vorn.",
          fr: "Illustration d’un pantalon de hockey noir avec hanches rembourrées, panneaux de cuisse, ceinture et laçage devant.",
          cs: "Ilustrace černých hokejových kalhot s polstrovanými boky, stehenními panely, pasem a předním šněrováním."
        }
      },
      "Shoulder and chest pads": {
        file: "hockey-shoulder-pads-white.png",
        alt: {
          en: "Illustration of hockey shoulder and chest protection showing padded shoulder caps, chest panels and arm protection.",
          sv: "Illustration av hockeyskydd med axelkåpor, bröstpaneler och armskydd.",
          no: "Illustrasjon av hockeybeskyttelse med skulderkopper, brystpaneler og armbeskyttere.",
          da: "Illustration af hockeybeskyttelse med skulderkapper, brystpaneler og armbeskyttere.",
          fi: "Kuvitus jääkiekkosuojista, joissa näkyvät olkakupit, rintapaneelit ja käsivarsisuojat.",
          de: "Illustration eines Eishockey-Schulterschutzes mit Schulterkappen, Brustpolstern und Armschutz.",
          fr: "Illustration d’une épaulière de hockey avec coques d’épaules, panneaux thoraciques et protections des bras.",
          cs: "Ilustrace hokejových ramenních chráničů s ramenními kryty, hrudními panely a ochranou paží."
        }
      },
      "Elbow pads": {
        file: "hockey-elbow-pads-white.png",
        alt: {
          en: "Illustration of a black hockey elbow pad with a padded elbow cap, contoured arm panels and an adjustable strap.",
          sv: "Illustration av ett svart armbågsskydd med vadderad armbågskåpa, formade armpaneler och justerbar rem.",
          no: "Illustrasjon av en svart hockeyalbuebeskytter med polstret albuekopp, formede armpaneler og justerbar stropp.",
          da: "Illustration af en sort hockeyalbuebeskytter med polstret albuestykke, formede armpaneler og justerbar rem.",
          fi: "Kuvitus mustasta jääkiekon kyynärsuojasta, jossa on pehmustettu kyynärkuppi, muotoillut käsivarsipaneelit ja säädettävä hihna.",
          de: "Illustration eines schwarzen Eishockey-Ellbogenschützers mit gepolsterter Ellbogenkappe, geformten Armpaneelen und verstellbarem Riemen.",
          fr: "Illustration d’une coudière de hockey noire avec coque rembourrée, panneaux moulés pour le bras et sangle réglable.",
          cs: "Ilustrace černého hokejového chrániče lokte s polstrovanou loketní miskou, tvarovanými panely na paži a nastavitelným popruhem."
        }
      },
      "Helmet and face protection": {
        file: "hockey-helmet-black-cage-white.png",
        alt: {
          en: "Illustration of a dark ice hockey helmet with a black wire face cage, chin cup and securing straps.",
          sv: "Illustration av en mörk hockeyhjälm med svart galler, hakskål och hakremmar.",
          no: "Illustrasjon av en mørk ishockeyhjelm med svart gitter, hakekopp og hakestropper.",
          da: "Illustration af en mørk ishockeyhjelm med sort gitter, hagekop og hagestropper.",
          fi: "Kuvitus tummasta jääkiekkokypärästä, jossa on musta kasvosäleikkö, leukakuppi ja kiinnityshihnat.",
          de: "Illustration eines dunklen Eishockeyhelms mit schwarzem Gesichtsgitter, Kinnschutz und Befestigungsriemen.",
          fr: "Illustration d’un casque de hockey sombre avec grille faciale noire, mentonnière et sangles de maintien.",
          cs: "Ilustrace tmavé hokejové helmy s černým obličejovým mřížkovým krytem, chráničem brady a upevňovacími pásky."
        }
      },
      "Neck guard": {
        file: "hockey-neck-guard-base-layer-white.png",
        alt: {
          en: "A black hockey neck guard beside a black base-layer shirt with an integrated neck guard.",
          sv: "Ett svart halsskydd för hockey bredvid en svart underställströja med inbyggt halsskydd.",
          no: "En svart halsbeskytter til hockey ved siden av en svart undertrøye med innebygd halsbeskyttelse.",
          da: "En sort halsbeskytter til ishockey ved siden af en sort undertrøje med indbygget halsbeskyttelse.",
          fi: "Musta jääkiekon kaulasuoja mustan, integroidulla kaulasuojalla varustetun aluspaidan vieressä.",
          de: "Ein schwarzer Eishockey-Halsschutz neben einem schwarzen Unterziehshirt mit integriertem Halsschutz.",
          fr: "Un protège-cou de hockey noir à côté d’un sous-maillot noir avec protège-cou intégré.",
          cs: "Černý hokejový chránič krku vedle černého spodního trika s integrovaným chráničem krku."
        }
      },
      "Mouthguard": {
        file: "hockey-mouthguard-black-white.png",
        alt: {
          en: "A black sports mouthguard.",
          sv: "Ett svart tandskydd för sport.",
          no: "En svart tannbeskytter til sport.",
          da: "En sort tandbeskytter til sport.",
          fi: "Musta urheiluhammassuoja.",
          de: "Ein schwarzer Sport-Mundschutz.",
          fr: "Un protège-dents de sport noir.",
          cs: "Černý sportovní chránič zubů."
        }
      },
      "Gloves": {
        file: "hockey-gloves-black-white.png",
        alt: {
          en: "Illustration of black ice hockey gloves with black-on-black stitching, padded fingers and dark palms.",
          sv: "Illustration av svarta hockeyhandskar med svarta sömmar, vadderade fingrar och mörka handflator.",
          no: "Illustrasjon av svarte hockeyhansker med svarte sømmer, polstrede fingre og mørke håndflater.",
          da: "Illustration af sorte ishockeyhandsker med sorte sømme, polstrede fingre og mørke håndflader.",
          fi: "Kuvitus mustista jääkiekkohanskoista, joissa on mustat saumat, pehmustetut sormet ja tummat kämmenet.",
          de: "Illustration schwarzer Eishockeyhandschuhe mit schwarzen Nähten, gepolsterten Fingern und dunklen Handflächen.",
          fr: "Illustration de gants de hockey noirs avec des coutures noires, des doigts rembourrés et des paumes sombres.",
          cs: "Ilustrace černých hokejových rukavic s černým prošíváním, polstrovanými prsty a tmavými dlaněmi."
        }
      },
      "Base layer and pelvic protection": {
        file: "hockey-base-layer-jockstrap-white.png",
        alt: {
          en: "Illustration of black hockey compression shorts with a built-in pelvic protector beside a separate black jockstrap.",
          sv: "Illustration av svarta hockeykompressionsshorts med inbyggt susp bredvid en separat svart suspensoar.",
          no: "Illustrasjon av svarte hockeykompresjonsshorts med innebygd susp ved siden av en separat svart susp.",
          da: "Illustration af sorte hockeykompressionsshorts med indbygget skridtbeskytter ved siden af en separat sort suspensor.",
          fi: "Kuvitus mustista jääkiekon kompressioshortsista, joissa on sisäänrakennettu alasuojatasku, erillisen mustan alasuojan vierellä.",
          de: "Illustration schwarzer Eishockey-Kompressionsshorts mit integriertem Tiefschutz neben einem separaten schwarzen Suspensorium.",
          fr: "Illustration d’un short de compression de hockey noir avec protection intégrée, à côté d’un suspensoir noir séparé.",
          cs: "Ilustrace černých hokejových kompresních šortek s integrovaným suspenzorem vedle samostatného černého suspenzoru."
        }
      },
      "Hockey socks": {
        file: "hockey-socks-striped-white.png",
        alt: {
          en: "Illustration of a pair of black hockey socks with broad white stripes, gray borders and top fastening tabs.",
          sv: "Illustration av ett par svarta hockeydamasker med breda vita ränder, grå kantband och fästflikar upptill.",
          no: "Illustrasjon av et par svarte hockeystrømper med brede hvite striper, grå kanter og festeløkker øverst.",
          da: "Illustration af et par sorte hockeystrømper med brede hvide striber, grå kanter og fastgørelsesstropper øverst.",
          fi: "Kuvitus mustista jääkiekkosukista, joissa on leveät valkoiset raidat, harmaat reunukset ja kiinnityslenkit ylhäällä.",
          de: "Illustration eines Paars schwarzer Eishockeystrümpfe mit breiten weißen Streifen, grauen Rändern und Befestigungslaschen oben.",
          fr: "Illustration d’une paire de chaussettes de hockey noires avec de larges bandes blanches, des bordures grises et des languettes de fixation en haut.",
          cs: "Ilustrace páru černých hokejových štulpen se širokými bílými pruhy, šedými okraji a upevňovacími poutky nahoře."
        }
      },
      "Jersey": {
        file: "hockey-jersey-teal-white.png",
        alt: {
          en: "Illustration of two teal hockey jerseys, front and back, with black-and-white stripes and number 41.",
          sv: "Illustration av två turkosa hockeytröjor, en framifrån och en bakifrån, med svarta och vita ränder och nummer 41.",
          no: "Illustrasjon av to turkise hockeydrakter, en forfra og en bakfra, med svarte og hvite striper og nummer 41.",
          da: "Illustration af to turkise ishockeytrøjer, en forfra og en bagfra, med sorte og hvide striber og nummer 41.",
          fi: "Kuvitus kahdesta turkoosista jääkiekkopaidasta, toinen edestä ja toinen takaa, mustavalkoisin raidoin ja numerolla 41.",
          de: "Illustration zweier türkisfarbener Eishockeytrikots, Vorder- und Rückansicht, mit schwarz-weißen Streifen und der Nummer 41.",
          fr: "Illustration de deux maillots de hockey turquoise, vus de face et de dos, avec des rayures noires et blanches et le numéro 41.",
          cs: "Ilustrace dvou tyrkysových hokejových dresů, zepředu a zezadu, s černobílými pruhy a číslem 41."
        }
      },
      "Goalkeeper equipment": {
        file: "hockey-goalie-equipment-overview-v3-white.png",
        alt: {
          en: "A selection of black ice hockey goalie equipment.",
          sv: "Ett urval av svart målvaktsutrustning för ishockey.",
          no: "Et utvalg svart målvaktsutstyr til ishockey.",
          da: "Et udvalg af sort målmandsudstyr til ishockey.",
          fi: "Valikoima mustia jääkiekkomaalivahdin varusteita.",
          de: "Eine Auswahl schwarzer Eishockey-Torwartausrüstung.",
          fr: "Une sélection d’équipement noir de gardien de hockey.",
          cs: "Výběr černé hokejové brankářské výstroje."
        }
      },
      "Goalkeeper mask": {
        file: "hockey-goalie-mask-v2-black-white.png",
        alt: {
          en: "A black ice hockey goalie mask with a face cage.",
          sv: "En svart målvaktsmask för ishockey med galler.",
          no: "En svart ishockeymålvaktsmaske med gitter.",
          da: "En sort ishockeymålmandsmaske med gitter.",
          fi: "Musta jääkiekkomaalivahdin maski ja ristikko.",
          de: "Eine schwarze Eishockey-Torwartmaske mit Gesichtsgitter.",
          fr: "Un masque noir de gardien de hockey avec grille.",
          cs: "Černá hokejová brankářská maska s mřížkou."
        }
      },
      "Goalkeeper chest and arm protector": {
        file: "hockey-goalie-chest-arms-black-white.png",
        alt: {
          en: "A black goalie chest and arm protector.",
          sv: "Ett svart kombinat med bröst- och armskydd.",
          no: "En svart målvaktsvest med bryst- og armbeskyttelse.",
          da: "En sort målmandsvest med bryst- og armbeskyttelse.",
          fi: "Musta maalivahdin rinta- ja käsisuoja.",
          de: "Ein schwarzer Torwart-Brust- und Armschutz.",
          fr: "Un plastron noir de gardien avec protections des bras.",
          cs: "Černá brankářská vesta s ochranou hrudi a paží."
        }
      },
      "Goalkeeper pants": {
        file: "hockey-goalie-pants-black-white.png",
        alt: {
          en: "Black padded ice hockey goalie pants.",
          sv: "Svarta vadderade målvaktsbyxor för ishockey.",
          no: "Svart polstret målvaktsbukse til ishockey.",
          da: "Sorte polstrede målmandsbukser til ishockey.",
          fi: "Mustat pehmustetut jääkiekkomaalivahdin housut.",
          de: "Eine schwarze gepolsterte Eishockey-Torwarthose.",
          fr: "Une culotte noire rembourrée de gardien de hockey.",
          cs: "Černé polstrované hokejové brankářské kalhoty."
        }
      },
      "Goalkeeper leg pads": {
        file: "hockey-goalie-leg-pads-black-white.png",
        alt: {
          en: "A pair of black ice hockey goalie leg pads.",
          sv: "Ett par svarta målvaktsbenskydd för ishockey.",
          no: "Et par svarte målvaktsleggskinn til ishockey.",
          da: "Et par sorte målmandsbenskinner til ishockey.",
          fi: "Pari mustia jääkiekkomaalivahdin patjoja.",
          de: "Ein Paar schwarze Eishockey-Torwartschienen.",
          fr: "Une paire de jambières noires de gardien de hockey.",
          cs: "Pár černých hokejových brankářských betonů."
        }
      },
      "Goalkeeper blocker": {
        file: "hockey-goalie-blocker-black-white.png",
        alt: {
          en: "A black goalie blocker with a rectangular blocking board.",
          sv: "En svart målvaktsstöt med rektangulär stötyta.",
          no: "En svart målvaktsblokker med rektangulær blokkflate.",
          da: "En sort målmandsblokhandske med rektangulær blokflade.",
          fi: "Musta maalivahdin kilpi ja sen suorakulmainen torjuntapinta.",
          de: "Ein schwarzer Torwart-Stockhandschuh mit rechteckiger Blockfläche.",
          fr: "Un bloqueur noir de gardien avec une surface rectangulaire.",
          cs: "Černá brankářská vyrážečka s obdélníkovou vyrážecí plochou."
        }
      },
      "Goalkeeper catching glove": {
        file: "hockey-goalie-catching-glove-v2-black-white.png",
        alt: {
          en: "A black goalie catching glove with a laced pocket.",
          sv: "En svart målvaktsplockhandske med snörad ficka.",
          no: "En svart målvaktsfangsthanske med snørt lomme.",
          da: "En sort målmandsgribehandske med snøret lomme.",
          fi: "Musta maalivahdin räpylä, jossa on nyöritetty tasku.",
          de: "Ein schwarzer Torwart-Fanghandschuh mit geschnürter Fangtasche.",
          fr: "Une mitaine noire de gardien avec une poche lacée.",
          cs: "Černá brankářská lapačka s vyplétanou kapsou."
        }
      }
    };
    const goalieIllustrationAlts = {
      en: "Drawing of an ice hockey goalie wearing protective equipment and holding a goalie stick.",
      sv: "Teckning av en ishockeymålvakt i skyddsutrustning med målvaktsklubba.",
      no: "Tegning av en ishockeymålvakt med beskyttelsesutstyr og målvaktskølle.",
      da: "Tegning af en ishockeymålmand med beskyttelsesudstyr og målmandsstav.",
      fi: "Piirros jääkiekkomaalivahdista suojavarusteissa maalivahdin maila kädessä.",
      de: "Zeichnung eines Eishockeytorwarts mit Schutzausrüstung und Torwartschläger.",
      fr: "Dessin d’un gardien de hockey en équipement de protection avec une crosse de gardien.",
      cs: "Kresba hokejového brankáře v ochranné výstroji s brankářskou holí."
    };
    const rulesIllustrationAlts = {
      en: "Drawing of a judge on hockey skates with a wig, rulebook and certificate.",
      sv: "Teckning av en domare på skridskor med peruk, regelbok och certifikat.",
      no: "Tegning av en dommer på skøyter med parykk, regelbok og sertifikat.",
      da: "Tegning af en dommer på skøjter med paryk, regelbog og certifikat.",
      fi: "Piirros peruukkipäisestä tuomarista luistimilla, sääntökirjan ja todistuksen kanssa.",
      de: "Zeichnung eines Richters auf Schlittschuhen mit Perücke, Regelbuch und Zertifikat.",
      fr: "Dessin d’un juge en patins avec perruque, règlement et certificat.",
      cs: "Kresba soudce na bruslích s parukou, pravidly a certifikátem."
    };
    linkSections += sections.map((section) => {
      const sources = [...(section.sources || []), ...(section.source ? [section.source] : [])];
      if (!section.heading[language] || !section.text[language] || sources.some((source) => !source.labels[language])) {
        throw new Error(`Missing section content for ${page.key} (${language}).`);
      }
      if ((section.sourcesHeading && !section.sourcesHeading[language]) || (section.sourcesIntro && !section.sourcesIntro[language])) {
        throw new Error(`Missing source introduction for ${page.key} (${language}).`);
      }
      const source = sources.length
        ? `${section.sourcesHeading ? `<h3>${escapeHtml(section.sourcesHeading[language])}</h3>` : ""}${section.sourcesIntro ? `<p class="source-intro">${escapeHtml(section.sourcesIntro[language])}</p>` : ""}<ul class="content-links">${sources.map((item) => `<li><a href="${escapeHtml(item.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.labels[language])}</a></li>`).join("")}</ul>`
        : "";
      const paragraphs = section.text[language]
        .split(/\n\s*\n/)
        .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
        .join("");
      const items = section.items?.[language];
      if (section.items && (!Array.isArray(items) || items.length === 0 || items.some((item) => !item))) {
        throw new Error(`Missing checklist items for ${page.key} (${language}).`);
      }
      const itemList = items
        ? `<ul class="check-list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
        : "";
      const tableData = section.table?.[language];
      if (section.table && (!tableData?.headers?.length || !tableData.rows?.length
        || tableData.rows.some((row) => row.length !== tableData.headers.length || row.some((cell) => !cell)))) {
        throw new Error(`Missing or invalid table content for ${page.key} (${language}).`);
      }
      const table = tableData
        ? `<div class="table-wrap"><table><thead><tr>${tableData.headers.map((cell) => `<th>${escapeHtml(cell)}</th>`).join("")}</tr></thead><tbody>${tableData.rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
        : "";
      const faqs = section.faqs?.[language];
      if (section.faqs && (!Array.isArray(faqs) || faqs.length === 0
        || faqs.some(([question, answer]) => !question || !answer))) {
        throw new Error(`Missing FAQ content for ${page.key} (${language}).`);
      }
      const faqList = faqs
        ? `<div class="faq">${faqs.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join("")}</div>`
        : "";
      const illustration = ["hockey-equipment", "player-equipment", "goalie-equipment"].includes(page.slug)
        ? equipmentIllustrations[section.heading.en]
        : null;
      const goalieFigure = page.slug === "goalie-equipment" && section.id === "base-layer-and-pelvic-protection"
        ? `<figure class="goalie-equipment-figure"><img src="../assets/hockey-goalie-equipment-illustration.png" alt="${escapeHtml(goalieIllustrationAlts[language])}" loading="lazy" decoding="async"></figure>`
        : "";
      const rulesFigure = page.slug === "hockey-equipment" && section.heading.en === "Certifications and local rules"
        ? `<figure class="rules-illustration"><img src="../assets/hockey-rules-judge-illustration.png" alt="${escapeHtml(rulesIllustrationAlts[language])}" loading="lazy" decoding="async"></figure>`
        : "";
      if (illustration) {
        if (!illustration.alt[language]) throw new Error(`Missing image description for ${section.heading.en} (${language}).`);
        return `${goalieFigure}${rulesFigure}<section class="equipment-illustrated-section"><h2${section.id ? ` id="${escapeHtml(section.id)}"` : ""}>${escapeHtml(section.heading[language])}</h2><div class="equipment-section-layout"><div class="equipment-section-copy">${paragraphs}${itemList}${table}${faqList}</div><figure class="equipment-section-figure"><img src="../assets/${illustration.file}" alt="${escapeHtml(illustration.alt[language])}" loading="lazy" decoding="async"></figure></div>${source}</section>`;
      }
      return `${rulesFigure}<section><h2${section.id ? ` id="${escapeHtml(section.id)}"` : ""}>${escapeHtml(section.heading[language])}</h2>${paragraphs}${itemList}${table}${faqList}${source}</section>`;
    }).join("");
  }
  if (page.content.roleCards) {
    const cards = page.content.roleCards.map((card) => {
      const title = card.languages[language]?.title;
      const intro = card.languages[language]?.intro;
      if (!title || !intro) throw new Error(`Missing role card content for ${card.slug} (${language}).`);
      return `<a class="equipment-role-card" href="${getPagePath(language, card.slug)}"><span class="equipment-role-icon" aria-hidden="true">${card.icon}</span><div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(intro)}</p><span class="equipment-role-link">${escapeHtml(card.languages[language].link)}</span></div></a>`;
    }).join("");
    contents = `<section class="equipment-role-grid" aria-label="${escapeHtml(content.roleCardsTitle || content.title)}">${cards}</section>${contents}`;
  } else if (page.content.groups) {
    let offset = 0;
    const groupIds = new Set();
    linkSections = page.content.groups.map((group) => {
      const links = page.content.links.slice(offset, offset + group.count);
      offset += group.count;
      if (!group.labels[language]) throw new Error(`Missing group label for ${page.key} (${language}).`);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(group.id || "") || groupIds.has(group.id)) {
        throw new Error(`Missing or duplicate group id for ${page.key}.`);
      }
      groupIds.add(group.id);
      return `<section id="${group.id}"><h2>${escapeHtml(group.labels[language])}</h2><ul class="content-links">${renderLinks(links)}</ul></section>`;
    }).join("");
    if (offset !== page.content.links.length) throw new Error(`Invalid link groups for ${page.key}.`);
  } else if (page.content.links?.length) {
    const labels = { en: "Explore further", sv: "Läs vidare", no: "Les videre", da: "Læs videre", fi: "Lue lisää", de: "Weiterlesen", fr: "Pour aller plus loin", cs: "Související průvodci a nástroje" };
    linkSections += `<section><h2>${labels[language]}</h2><ul class="content-links">${renderLinks(page.content.links)}</ul></section>`;
  }
  const template = fs.readFileSync(path.join(root, "flex-calculator", "index.html"), "utf8");
  const gabbeSequence = page.slug === "player-equipment"
    ? '<figure class="gabbe-hockey-sequence" data-gabbe-hockey-sequence><img src="../assets/gabbe-hockey-front-relaxed.png" alt="" aria-hidden="true" decoding="async"></figure>'
    : "";
  const article = `<article data-page-locale="${language}" lang="${language === "no" ? "nb" : language}"><header class="hero tool-hero"><div><h1>${escapeHtml(content.title)}</h1><p class="hero-copy">${escapeHtml(content.intro)}</p></div></header><div class="section intro-copy"><p>${escapeHtml(content.body)}</p>${contents}${gabbeSequence}${linkSections}</div></article>`;
  return template
    .replace(/data-page="flex"/, 'data-page="content"')
    .replace(/<main>[\s\S]*?<\/main>/i, `<main>${article}</main>`);
}

function addCzechContextualLinks(html, page) {
  const link = (slug, text) => `<a href="${escapeHtml(getPagePath("cs", slug))}">${escapeHtml(formatHockeyMeasurementsAsText(text, "cs", page.category))}</a>`;
  const links = {
    "5-8-vs-1-2-skate-sharpening": [
      ["Ani jeden není nejlepší pro každého.", `Při prvním výběru vám může pomoci také ${link("best-skate-hollow-for-beginners", "žlábek pro začátečníky")}.`]
    ],
    "advanced-hockey-players": [
      ["Zaznamenejte současný model, délku, flex, nože, profil a rádius žlábku.", `Podrobněji si můžete prostudovat ${link("skate-profiling", "profil bruslí")}.`]
    ],
    "best-skate-hollow-for-beginners": [
      ["Pro větší záběr zvolte ", `Podrobnější ${link("5-8-vs-1-2-skate-sharpening", "srovnání žlábků 5/8 a 1/2")} pomůže při vyzkoušení obou možností.`]
    ],
    "best-stick-flex-by-weight": [
      ["Věk, síla, jistota a konečná délka hokejky jsou stejně důležité", `Podívejte se také, ${link("hockey-stick-cutting-guide", "jak zkrácení ovlivní flex")}.`]
    ],
    "flex-calculator": [
      ["Flex označuje tvrdost hokejky", `Další srovnání nabízí ${link("best-stick-flex-by-weight", "flex hokejky podle hmotnosti")}.`],
      ["Při porovnávání dětských, juniorských a seniorských hokejek", `Rodičům může pomoci i ${link("youth-hockey-stick-sizing-guide", "výběr dětské hokejky")}.`]
    ],
    "hockey-beginners": [
      ["Nejdříve zkontrolujte, jak sedí brusle a jakou délku má hokejka.", `Orientačně můžete ověřit také ${link("stick-length-calculator", "délku hokejky")}.`]
    ],
    "hockey-parents": [
      ["Před zkrácením zkontrolujte hokejku v hráčském postoji", `Podrobnější rady nabízí ${link("youth-hockey-stick-sizing-guide", "výběr dětské hokejky")}.`]
    ],
    "how-long-should-my-hockey-stick-be": [
      ["Dětskou hokejku nevybírejte jen s ohledem na růst.", `Další informace najdete v průvodci ${link("youth-hockey-stick-sizing-guide", "velikostí dětské hokejky")}.`]
    ],
    "klubbor": [
      ["Na této stránce najdete pět nejnovějších hráčských hokejek", `Před výběrem modelu porovnejte také ${link("flex-calculator", "flex")} a ${link("stick-length-calculator", "délku hokejky")}.`]
    ],
    "skate-care": [
      ["Hrany ověřujte kontrolní měrkou", `Další informace o ${link("skate-sharpening-guide", "kontrole hran a broušení bruslí")} najdete v průvodci broušením.`]
    ],
    "skate-fit": [
      ["Při přetrvávající bolesti, znecitlivění nebo tlaku požádejte o pomoc odborníka", `Pokud vybíráte brusle pro dítě, přečtěte si také ${link("hockey-parents", "průvodce hokejovou výstrojí pro rodiče")}.`]
    ],
    "skate-profiling": [
      ["Přesné poloměry, přechodové zóny, držák a délku nože ověřte u specialisty.", `Před výměnou ověřte také kompatibilitu ${link("skate-steel", "nožů hokejových bruslí")}.`]
    ],
    "skate-sharpening-guide": [
      ["Někteří bruslaři u ", `Podrobnější ${link("5-8-vs-1-2-skate-sharpening", "srovnání žlábků 5/8 a 1/2")} rozebírá obě možnosti.`],
      ["Pokud brusle opakovaně podkluzují při zastavení nebo zatáčení", `Další rady nabízí průvodce ${link("best-skate-hollow-for-beginners", "žlábkem pro začátečníky")}.`]
    ],
    "skate-steel": [
      ["nový nůž může vyžadovat profilaci nebo nabroušení.", `Více o ${link("skate-profiling", "profilaci nožů")} najdete v samostatném průvodci.`]
    ],
    "stick-blade-patterns": [
      ["Lie označuje úhel mezi shaftem a čepelí", `Zkontrolujte také ${link("stick-length-calculator", "délku hokejky")} ve svém postoji.`]
    ],
    "stick-kick-point": [
      ["Pokud možno porovnávejte hokejky s podobným flexem a délkou", `K orientačnímu výběru může pomoci ${link("flex-calculator", "kalkulačka flexu hokejky")}.`]
    ],
    "stick-length-calculator": [
      ["Tato tabulka velikostí dětských hokejek", `Pro rodiče je připraven také průvodce ${link("youth-hockey-stick-sizing-guide", "velikostí dětské hokejky")}.`],
      ["Správná délka hokejky pomáhá bruslit", `Před úpravou si přečtěte, ${link("hockey-stick-cutting-guide", "jak zkrátit hokejku")}.`]
    ],
    "youth-hockey-stick-sizing-guide": [
      ["Dětská hokejka by měla v bruslích pohodlně sahat", `Více o měření najdete v průvodci ${link("how-long-should-my-hockey-stick-be", "délkou hokejky v bruslích")}.`]
    ]
  };
  for (const [context, addition] of links[page.key] || []) {
    let matches = 0;
    html = html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i, (main) => main.replace(/<p\b[^>]*>[\s\S]*?<\/p>/gi, (paragraph) => {
      if (!paragraph.includes(context)) return paragraph;
      matches += 1;
      return paragraph.replace(/<\/p>$/i, ` ${addition}</p>`);
    }));
    if (matches !== 1) throw new Error(`Expected one Czech link context for ${page.key}: ${context}; found ${matches}.`);
  }
  return html;
}

function addHomeNavigation(html, language) {
  const slugs = ["stick-guides", "skate-guides", "hockey-equipment", "for-players", "hockey-training-events"];
  const cards = slugs.map((slug) => {
    const content = contentPages.find((page) => page.slug === slug).languages[language];
    return `<a class="tool-card" href="${getPagePath(language, slug)}"><h3>${escapeHtml(content.title)}</h3><p>${escapeHtml(content.intro)}</p></a>`;
  }).join("");
  return replaceRequired(html, /(<section\b[^>]*class="[^"]*\bhome-training-banner\b[^"]*"[^>]*>[\s\S]*?<\/section>)/i,
    `$1<section class="section"><div class="tool-grid">${cards}</div></section>`,
    "home navigation cards");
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
      return block.replace(/^<[^>]+>/, (tag) => tag.replace(/\s+hidden(?=[\s>])/i, ""));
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

function splitAboutPage(html, page, language) {
  const articleMatch = html.match(/<article\b[^>]*\bdata-page-locale="[^"]+"[^>]*>[\s\S]*?<\/article>/i);
  if (!articleMatch) throw new Error(`Missing localized about article for ${language}.`);
  const article = articleMatch[0];
  const sections = [...article.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/gi)].map((match) => match[0]);
  if (sections.length !== 14 || !sections[1].includes('id="about-gabriel"')
    || !sections[2].includes('id="om-martin"') || !sections[9].includes('id="privacy"')
    || !sections[5].includes(`<h2>${aboutPageCopy[language][0][0]}</h2>`)
    || !sections[12].includes('class="contact-section"')) {
    throw new Error(`Unexpected about page sections for ${language}.`);
  }
  const cards = aboutPageSlugs.map((slug, index) => {
    if (slug === page.slug) return "";
    const [title, intro] = aboutPageCopy[language][index];
    return `<a class="about-topic-card" href="${getPagePath(language, slug)}"><span class="about-topic-number">0${index + 1}</span><h2>${escapeHtml(title)}</h2><p>${escapeHtml(intro)}</p><span class="about-topic-arrow" aria-hidden="true">→</span></a>`;
  }).join("");
  if (page.slug === "about-site") {
    const summary = (index, id, className = "") => {
      const [title, intro] = aboutPageCopy[language][index];
      return `<section${className ? ` class="${className}"` : ""} id="${id}"><h2>${escapeHtml(title)}</h2><p>${escapeHtml(intro)} <a href="${getPagePath(language, aboutPageSlugs[index])}">${escapeHtml(title)} →</a></p></section>`;
    };
    let index = 0;
    const updated = article.replace(/<section\b[^>]*>[\s\S]*?<\/section>/gi, (section) => {
      const current = index++;
      if (current === 0) return `${section}<nav class="about-topic-grid" aria-label="${escapeHtml(aboutNavigationLabels[language])}">${cards}</nav>`;
      if ([5, 6, 7, 10].includes(current)) return "";
      if (current === 9) return summary(1, "privacy");
      if (current === 12) return summary(2, "advertising", "contact-section");
      return section;
    });
    return html.replace(article, updated);
  }
  const pageIndex = aboutPageSlugs.indexOf(page.slug);
  const [title, intro] = aboutPageCopy[language][pageIndex];
  const indices = [[5, 6, 7], [9, 10], [12]][pageIndex];
  const localizedArticle = `<article data-page-locale="${language}" lang="${language === "no" ? "nb" : language}"><header class="hero tool-hero"><div><p class="eyebrow">Hockey Tools</p><h1>${escapeHtml(title)}</h1><p class="hero-copy">${escapeHtml(intro)}</p></div><div class="hero-number" aria-hidden="true">HT</div></header><div class="section intro-copy about-detail">${indices.map((index) => sections[index]).join("")}<nav class="about-topic-grid" aria-label="${escapeHtml(aboutNavigationLabels[language])}">${cards}</nav></div></article>`;
  return html.replace(article, localizedArticle);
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

function localizeText(value, language, pageCategory, overrides) {
  const decoded = decodeHtmlEntities(value);
  const key = decoded.trim();
  return key && overrides && Object.hasOwn(overrides, key)
    ? decoded.replace(key, overrides[key])
    : translateText(decoded, language, pageCategory);
}

function localizeTextNode(value, language, pageCategory, overrides) {
  return escapeHtml(formatHockeyMeasurementsAsText(localizeText(value, language, pageCategory, overrides), language, pageCategory));
}

function localizeStaticMarkup(html, language, pageCategory, overrides) {
  const preservedBlocks = [];
  const preserve = (match) => {
    const token = `\uE100${preservedBlocks.length}\uE101`;
    const formatted = /\bdata-profile-locale=/i.test(match)
      ? match.replace(/(<[^>]+>)|([^<]+)/g, (_part, tag, text) =>
        tag || escapeHtml(formatHockeyMeasurementsAsText(decodeHtmlEntities(text), language, pageCategory)))
      : match;
    preservedBlocks.push([token, formatted]);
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
    localizedHtml += localizeTextNode(maskedHtml.slice(cursor, match.index), language, pageCategory, overrides);
    const tag = match[0];
    const isBrand = /\bclass=["'][^"']*\bbrand\b[^"']*["']/i.test(tag);
    localizedHtml += isBrand
      ? tag
      : tag.replace(/(\b(?:aria-label|title|placeholder)=)(["'])(.*?)\2/gi, (_attribute, prefix, quote, value) =>
        `${prefix}${quote}${escapeHtml(localizeText(value, language, pageCategory, overrides))}${quote}`
      );
    cursor = match.index + tag.length;
  }
  localizedHtml += localizeTextNode(maskedHtml.slice(cursor), language, pageCategory, overrides);
  for (const [token, block] of preservedBlocks) localizedHtml = localizedHtml.replace(token, block);
  return localizedHtml;
}

function getProfileTranslations(html, language) {
  const match = html.match(/const profileText = (\{[\s\S]*?\n      \});\s*\n\s*const applyProfileText/);
  if (!match) throw new Error("Could not read the skate profiling translation table.");
  const json = match[1].replace(/^(\s*)(en|sv|no|da|fi|de|fr|cs):\s*\{/gm, '$1"$2": {');
  const translations = JSON.parse(json);
  if (!translations[language]) throw new Error(`Missing skate profiling translations for ${language}.`);
  return translations[language];
}

function setLocalizedOptions(html, language) {
  const optionSets = [
    ["flex-skill", staticOptionLabels.skill[language]],
    ["length-skates", staticOptionLabels.length.skates[language]],
    ["length-age", staticOptionLabels.length.age[language]],
    ["length-position", staticOptionLabels.length.position[language]],
    ["skate-level", staticOptionLabels.sharpening.level[language]],
    ["ice-condition", staticOptionLabels.sharpening.ice[language]],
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
  const instagramLabels = {
    en: "Follow Hockey Tools on Instagram",
    sv: "Följ Hockey Tools på Instagram",
    no: "Følg Hockey Tools på Instagram",
    da: "Følg Hockey Tools på Instagram",
    fi: "Seuraa Hockey Toolsia Instagramissa",
    de: "Hockey Tools auf Instagram folgen",
    fr: "Suivre Hockey Tools sur Instagram",
    cs: "Sledujte Hockey Tools na Instagramu"
  };
  const links = primaryNavigationSlugs.map((slug, index) =>
    `<a href="${primaryNavigationPath(language, slug)}">${escapeHtml(navigationLabels[language][index])}</a>`
  ).join("");
  const nav = `<nav class="footer-navigation" data-footer-nav data-no-translate aria-label="${escapeHtml(translateText("Main navigation", language, "home"))}">${links}</nav>`;
  const instagram = `<a class="social-link" data-instagram-link="true" href="https://www.instagram.com/msjoberg1/" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(instagramLabels[language])}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.25" cy="6.75" r="1.25" fill="currentColor"/></svg><span>Instagram</span></a>`;
  return replaceRequired(html, /(<footer\b[^>]*class="[^"]*\bsite-footer\b[^"]*"[^>]*>\s*<div>[\s\S]*?<\/div>\s*<div>)[\s\S]*?(<\/div>\s*<\/footer>)/i,
    `$1${nav}${instagram}$2`, "footer navigation");
}

function addConsentScript(html) {
  return replaceRequired(html, /<\/body>/i,
    '<script src="/assets/consent.js?v=2" defer></script>\n</body>', "consent script");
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
    "true-stick-flex-chart",
    "warrior-stick-flex-chart",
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
      `<p>${review(sourceScope)}</p>`,
      ...(stickPages.has(page.key) ? [`<p>${review("Calculator recommendations and house ranges are Hockey Tools rules of thumb. Linked manufacturer guidance or research provides context; it does not validate our formulas or every chart value.")}</p>`] : [])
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
    const checkedSources = page.content?.brandFlex
      ? escapeHtml(brandReviewStatus[language])
      : review("Reference links last checked 1 December 2026. No independent professional review has been completed.");
    note = `<section class="section editorial-note source-check-note"><h2>${review("Sources and review status")}</h2><p>${checkedSources}</p><p>${review("This official USA Hockey article discusses equipment fit, stick flex and the effect of cutting. It does not prescribe this site's calculator ranges or manufacturer-specific chart values.")}</p><p>${review("Calculator recommendations and house ranges are Hockey Tools rules of thumb. Linked manufacturer guidance or research provides context; it does not validate our formulas or every chart value.")}</p><ul><li><a href="https://www.usahockey.com/news_article/show/971864" rel="noopener noreferrer" target="_blank">${review("USA Hockey: Tips for buying equipment as an adult")}</a></li></ul></section>`;
  } else if (skatePages.has(page.key)) {
    note = `<section class="section editorial-note source-check-note"><h2>${review("Sources and review status")}</h2><p>${review("Reference links last checked 1 December 2026. No independent professional review has been completed.")}</p><p>${review("This industry article explains skate hollow, edge bite and glide in general terms. It does not establish a universally best hollow or replace an individual sharpening assessment.")}</p><ul><li><a href="https://www.betterhockey.com/blogs/hockey-training/hockey-skate-sharpening-guide" rel="noopener noreferrer" target="_blank">${review("Better Hockey: Hockey Skate Sharpening and Profiling Explained")}</a></li></ul></section>`;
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
  const authorName = "Martin Sjöberg";
  const parts = copy.split(authorName);
  if (parts.length !== 2) throw new Error(`Expected one author name in editorial byline (${language}).`);
  const authorLink = `<a href="${languagePath}/about-site/#om-martin">${escapeHtml(authorName)}</a>`;
  const byline = `<p class="page-editorial-byline">${escapeHtml(parts[0])}${authorLink}${escapeHtml(parts[1])} <a href="${languagePath}/about-site/">${escapeHtml(aboutLabel)}</a>.</p>`;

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
  const content = page.content?.languages[language];
  const aboutPageIndex = aboutPageSlugs.indexOf(page.slug);
  const aboutCopy = aboutPageIndex < 0 ? null : aboutPageCopy[language][aboutPageIndex];
  const title = aboutCopy ? `${aboutCopy[0]} | Hockey Tools` : content ? `${content.seoTitle || content.title} | Hockey Tools` : languageData?.titles?.[page.key];
  const description = aboutCopy ? aboutCopy[1] : content ? content.description || content.intro : languageData?.pageDescriptions?.[page.key] || languageData?.[metaKey]?.description;

  if (!title) throw new Error(`Missing localized title for ${page.key} (${language}).`);
  if (!description) throw new Error(`Missing localized description for ${metaKey} (${language}).`);

  const url = getPageUrl(origin, language, page.slug);
  const localizedTitle = formatHockeyMeasurementsAsText(title, language, page.category);
  const localizedDescription = formatHockeyMeasurementsAsText(description, language, page.category);
  const safeTitle = escapeHtml(localizedTitle);
  const safeDescription = escapeHtml(localizedDescription);
  let html = page.content
    ? renderContentPage(page, language, seo)
    : fs.readFileSync(page.source, "utf8");

  const profileTranslations = page.key === "skate-profiling" ? getProfileTranslations(html, language) : null;
  html = localizeLanguageBlocks(html, language, page.source || page.key);
  if (page.key === "about-site" || aboutCopy) html = splitAboutPage(html, page, language);
  html = html.replace(/<section\b(?=[^>]*\bdata-czech-content\b)[^>]*>[\s\S]*?<\/section>/gi,
    (section) => language === "cs" ? section.replace(/\s+hidden(?=[\s>])/i, "") : "");
  if (page.key === "about-site") {
    html = replaceRequired(html, /<section class="contact-section"(?: id="advertising")?>/i,
      '<section class="contact-section" id="advertising">', `advertising section in ${language}`);
  }
  html = localizeStaticMarkup(html, language, page.category, profileTranslations);
  if (page.key === "skate-sharpening-guide") {
    const temperatureGuideLink = `<p class="related-guide-link"><a class="text-link" href="${getPagePath(language, "rink-ice-temperature-skate-sharpening")}">${escapeHtml(iceTemperatureGuideLabels[language])}</a></p>`;
    html = replaceRequired(
      html,
      /(<section\b(?=[^>]*class="[^"]*\bintro-copy\b)[^>]*>[\s\S]*?)(<\/section>)/i,
      `$1${temperatureGuideLink}$2`,
      `temperature guide link in ${language}`
    );
  }
  if (language === "cs") html = addCzechContextualLinks(html, page);
  if (!page.slug) {
    html = replaceRequired(html, /<p class="source-note">(?=(?:(?!<\/p>)[\s\S])*?<a href="https:\/\/www\.latimes\.com\/archives\/la-xpm-2003-may-19-fi-sticks19-story\.html")/i,
      '<p class="source-note" data-no-translate>', "historical source note");
  }
  if (["best-skate-hollow-for-beginners", "best-stick-flex-by-weight", "5-8-vs-1-2-skate-sharpening", "youth-hockey-stick-sizing-guide", "how-long-should-my-hockey-stick-be", "hockey-stick-cutting-guide"].includes(page.key)) {
    // The full guide is localized at build time; avoid re-translating it in the browser.
    html = replaceRequired(html, /<main>/i, "<main data-no-translate>", `localized guide in ${page.key}`);
  }
  if (page.key === "5-8-vs-1-2-skate-sharpening") {
    html = replaceRequired(html, /<img\b(?=[^>]*\bdata-hollow-concept-image\b)[^>]*>/i, (tag) => {
      const suffix = language === "en" ? "" : `-${language}`;
      return tag.replace("skate-hollow-5-8-inch-vs-1-2-inch.svg", `skate-hollow-5-8-inch-vs-1-2-inch${suffix}.svg?v=2`)
        .replace(/(\balt=")([^"]*)(")/i, (_match, start, value, end) =>
          `${start}${escapeHtml(translateText(decodeHtmlEntities(value), language, page.category))}${end}`);
    }, `hollow diagram in ${page.key}`);
  }
  if (page.key === "flex-calculator") {
    html = replaceRequired(html, /<img\b(?=[^>]*\bdata-flex-concept-image\b)[^>]*>/i, (tag) => {
      const suffix = language === "en" ? "" : `-${language}`;
      return tag.replace("hockey-stick-flex-load-and-cutting.svg", `hockey-stick-flex-load-and-cutting${suffix}.svg`)
        .replace(/(\balt=")([^"]*)(")/i, (_match, start, value, end) =>
          `${start}${escapeHtml(translateText(decodeHtmlEntities(value), language, page.category))}${end}`);
    }, `flex diagram in ${page.key}`);
  }
  if (page.key === "best-stick-flex-by-weight") {
    html = replaceRequired(html, /<img\b(?=[^>]*\bdata-weight-concept-image\b)[^>]*>/i, (tag) => {
      const suffix = language === "en" ? "" : `-${language}`;
      return tag.replace("hockey-stick-flex-weight-adjustment.svg", `hockey-stick-flex-weight-adjustment${suffix}.svg`)
        .replace(/(\balt=")([^"]*)(")/i, (_match, start, value, end) =>
          `${start}${escapeHtml(translateText(decodeHtmlEntities(value), language, page.category))}${end}`);
    }, `weight diagram in ${page.key}`);
  }
  html = replaceRequired(html, /assets\/styles\.css(?:\?v=\d+)?/i,
    "assets/styles.css?v=50", `stylesheet in ${page.key}`);
  html = replaceRequired(html, /assets\/app\.js(?:\?v=\d+)?/i,
    "assets/app.js?v=59", `script in ${page.key}`);
  html = setLocalizedOptions(html, language);
  html = selectCurrentLanguage(html, language);
  html = addFooterLinks(html, language);
  html = addEditorialNote(html, page, language);
  html = addEditorialByline(html, page, language);
  html = addSupplementalFaq(html, page, language);
  if (!page.slug) html = addHomeNavigation(html, language);
  html = addPrimaryNavigation(html, page, language);
  const crumbs = getBreadcrumbs(page, language, content?.seoTitle ? content.title : title);
  const breadcrumb = crumbs.length
    ? `<nav class="breadcrumbs" data-no-translate aria-label="${escapeHtml(breadcrumbLabels[language].aria)}"><ol>${crumbs.map((crumb, index) => {
      const name = escapeHtml(crumb.name);
      if (index === crumbs.length - 1) return `<li aria-current="page">${name}</li>`;
      const href = `${getPagePath(language, crumb.slug)}${crumb.fragment ? `#${crumb.fragment}` : ""}`;
      return `<li><a href="${escapeHtml(href)}">${name}</a></li>`;
    }).join("")}</ol></nav>`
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
    return `  <link rel="alternate" hreflang="${alternateLanguage}" href="${getPageUrl(origin, alternateLanguage, page.slug)}">`;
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
    `  <meta property="og:image" content="${origin}/${socialImage}?v=2">`,
    '  <meta property="og:image:width" content="1200">',
    '  <meta property="og:image:height" content="630">',
    `  <meta property="og:image:alt" content="${escapeHtml(languageData.socialImageAlt)}">`,
    `  <meta property="og:locale" content="${languageData.ogLocale}">`,
    '  <meta name="twitter:card" content="summary_large_image">',
    `  <meta name="twitter:image" content="${origin}/${socialImage}?v=2">`,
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
      name: language === "cs" ? localizedTitle : title,
      description: language === "cs" ? localizedDescription : description,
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
      itemListElement: crumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: `${getPageUrl(origin, language, crumb.slug)}${crumb.fragment ? `#${crumb.fragment}` : ""}`
      }))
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
  if (page.content?.trainingEvents) {
    schemaGraph.push(...getTrainingEventSchema(language));
  }
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": schemaGraph
  }).replaceAll("<", "\\u003c");

  html = html.replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, "");
  html = replaceRequired(
    html,
    /<\/head>/i,
    `<script type="application/ld+json"${page.content?.trainingEvents ? " data-no-measurement-format" : ""}>${schema}</script>\n</head>`,
    `structured data in ${page.key}`
  );
  html = addConsentScript(html);
  if (page.content?.trainingEvents) {
    html = replaceRequired(html, /<\/body>/i, '<script src="/assets/training-events.js?v=5" defer></script>\n</body>', "training calendar script");
  }

  const localizedSlug = getLocalizedSlug(page.slug, language);
  const localizedRoot = language === "en"
    ? path.join(outputDirectory, localizedSlug)
    : path.join(outputDirectory, language, localizedSlug);
  fs.mkdirSync(localizedRoot, { recursive: true });
  fs.writeFileSync(path.join(localizedRoot, "index.html"), html.replace(/^[ \t]+(?=\r?$)/gm, ""), "utf8");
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
    if (file === "404.html") {
      content = addConsentScript(addFooterLinks(content, "en"))
        .replace("assets/styles.css?v=22", "assets/styles.css?v=32");
    }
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
