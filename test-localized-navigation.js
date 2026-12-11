const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");
const { translations } = require("./assets/app.js");
const contentPages = require("./content-pages.js");

const root = path.join(__dirname, "site-output");
const copy = {
  sv: ["Flexintervall", "Känns CCM-klubbor olika beroende på modell?", "Använder Bauer samma flex för alla modeller?"],
  no: ["Flexområde", "Føles CCM-køller ulike fra modell til modell?", "Bruker Bauer samme flex på alle modeller?"],
  da: ["Flexinterval", "Føles CCM-stave forskellige fra model til model?", "Bruger Bauer samme flex på alle modeller?"],
  fi: ["Flexalue", "Tuntuvatko CCM-mailat erilaisilta mallista riippuen?", "Käyttääkö Bauer samaa flexiä kaikissa malleissa?"],
  de: ["Flexbereich", "Fühlen sich CCM-Schläger je nach Modell anders an?", "Verwendet Bauer bei allen Modellen denselben Flex?"],
  fr: ["Plage de flex", "Les crosses CCM donnent-elles des sensations différentes selon le modèle ?", "Bauer utilise-t-il le même flex pour tous les modèles ?"]
};
const beginnerGuideCopy = {
  sv: ["Börja med en balanserad skålradie", "Greppnivå", "Börja med 5/8 tum (16 mm)", "Vilken skålradie ska en nybörjare använda?", "5/8 tum (16 mm) är den vanligaste startpunkten", "Kan skålradien bli för grund?"],
  no: ["Start med en balansert hulning", "Grepnivå", "Start med 5/8 tomme (16 mm)", "Hvilken hulning bør en nybegynner bruke?", "5/8 tomme (16 mm) er det vanligste startpunktet", "Kan hulningen bli for grunn?"],
  da: ["Begynd med en afbalanceret sliberadius", "Grebsniveau", "Begynd med 5/8 tomme (16 mm)", "Hvilken sliberadius bør en begynder bruge?", "5/8 tomme (16 mm) er det mest almindelige udgangspunkt", "Kan slibningen blive for flad?"],
  fi: ["Aloita tasapainoisesta teroitusurasta", "Pidon määrä", "Aloita arvosta 5/8 tuumaa (16 mm)", "Mitä teroitusuraa aloittelijan kannattaa käyttää?", "5/8 tuumaa (16 mm) on yleisin lähtökohta", "eteenpäin luistelua"],
  de: ["Beginne mit einem ausgewogenen Hohlschliff", "Gripniveau", "Beginne mit 5/8 Zoll (16 mm)", "Welchen Hohlschliff sollte ein Anfänger wählen?", "5/8 Zoll (16 mm) ist der häufigste Ausgangspunkt", "Kann der Hohlschliff zu flach sein?"],
  fr: ["Commencez par un creux équilibré", "Niveau d’accroche", "Commencez à 5/8 pouce (16 mm)", "Quel creux un débutant devrait-il utiliser ?", "5/8 pouce (16 mm) est le point de départ le plus courant", "Le creux peut-il être trop peu profond ?"]
};
const weightGuideCopy = {
  en: ["Use body weight as a starting point", "Starting flex", "Fine-tuning", "Does cutting my stick change the flex?", "Body weight"],
  sv: ["Utgå från kroppsvikten", "Startflex", "Finjustering", "Ändras flexen om jag kapar klubban?", "Kroppsvikt"],
  no: ["Ta utgangspunkt i kroppsvekten", "Startflex", "Finjustering", "Endres flexen hvis jeg kapper køllen?", "Kroppsvekt"],
  da: ["Tag udgangspunkt i kropsvægten", "Startflex", "Finjustering", "Ændrer flexen sig, hvis jeg afkorter staven?", "Kropsvægt"],
  fi: ["Aloita painosta", "Lähtöflex", "Hienosäätö", "Muuttuuko flex, jos katkaisen mailaa?", "Kehon paino"],
  de: ["Nimm das Körpergewicht als Ausgangspunkt", "Flex-Ausgangspunkt", "Feinabstimmung", "Verändert das Kürzen den Flex meines Schlägers?", "Körpergewicht"],
  fr: ["Partez du poids corporel", "Flex de départ", "Ajustement", "Couper ma crosse modifie-t-il son flex ?", "Poids corporel"]
};
const hollowComparisonCopy = {
  en: ["Hollow comparison", "Glide feel", "Which hollow stops faster?", "More glide, lower drag"],
  sv: ["Jämförelse av skålradier", "Glidkänsla", "Vilken skålradie ger snabbast stopp?", "Mer glid, mindre motstånd"],
  no: ["Sammenligning av hulninger", "Glidfølelse", "Hvilken hulning stopper raskest?", "Mer glid, mindre motstand"],
  da: ["Sammenligning af sliberadier", "Glidefølelse", "Hvilken sliberadius stopper hurtigst?", "Mere glid, mindre modstand"],
  fi: ["Teroitusurien vertailu", "Liukutuntuma", "Millä uralla pysähtyy nopeimmin?", "Enemmän luistoa, vähemmän vastusta"],
  de: ["Hohlschliffvergleich", "Gleitgefühl", "Mit welchem Hohlschliff stoppt man schneller?", "Mehr Gleiten, weniger Widerstand"],
  fr: ["Comparaison des creux", "Sensation de glisse", "Quel creux permet de s’arrêter plus vite ?", "Plus de glisse, moins de résistance"]
};
const beginnerHeadings = {
  sv: "Bästa skålradien för nybörjare", no: "Beste hulning for nybegynnere",
  da: "Bedste sliberadius for begyndere", fi: "Paras teroitusura aloittelijoille",
  de: "Der beste Hohlschliff für Anfänger", fr: "Quel creux d’affûtage choisir quand on débute ?"
};
const youthGuideCopy = {
  en: ["Parent and coach guide", "Height range", "How long should a youth stick be?"],
  sv: ["Guide för föräldrar och tränare", "Längdintervall", "Hur lång ska en ungdomsklubba vara?"],
  no: ["Guide for foreldre og trenere", "Høydeområde", "Hvor lang bør en ungdomskølle være?"],
  da: ["Guide til forældre og trænere", "Højdeinterval", "Hvor lang bør en ungdomsstav være?"],
  fi: ["Opas vanhemmille ja valmentajille", "Pituusalue", "Kuinka pitkä nuorten mailan tulisi olla?"],
  de: ["Ratgeber für Eltern und Trainer", "Größenbereich", "Wie lang sollte ein Jugendschläger sein?"],
  fr: ["Guide pour les parents et entraîneurs", "Plage de tailles", "Quelle longueur pour une crosse de jeune ?"]
};
const lengthGuideCopy = {
  en: ["Stick length guide", "Blade flat?", "How does cutting affect the stick?"],
  sv: ["Guide till klubblängd", "Plant blad?", "Hur påverkar kapning klubban?"],
  no: ["Guide til køllelengde", "Flatt blad?", "Hvordan påvirker kapping køllen?"],
  da: ["Guide til stavlængde", "Fladt blad?", "Hvordan påvirker afkortning staven?"],
  fi: ["Mailan pituusopas", "Lapa tasaisesti?", "Miten katkaiseminen vaikuttaa mailaan?"],
  de: ["Ratgeber zur Schlägerlänge", "Kelle flach?", "Wie wirkt sich Kürzen auf den Schläger aus?"],
  fr: ["Guide de longueur de crosse", "Palette à plat ?", "Comment la coupe affecte-t-elle la crosse ?"]
};
const cuttingGuideCopy = {
  en: ["Stick setup guide", "Reach loss", "Can I add an extension if I cut too much?"],
  sv: ["Guide till klubbanpassning", "Minskad räckvidd", "Kan jag sätta i en förlängning om jag kapar för mycket?"],
  no: ["Guide til kølletilpasning", "Tapt rekkevidde", "Kan jeg sette inn en forlenger hvis jeg kapper for mye?"],
  da: ["Guide til stavtilpasning", "Tabt rækkevidde", "Kan jeg sætte en forlænger i, hvis jeg afkorter for meget?"],
  fi: ["Mailan säätöopas", "Ulottuvuuden vähenemä", "Voinko lisätä jatkopalan, jos katkaisen liikaa?"],
  de: ["Ratgeber zur Schlägeranpassung", "Reichweitenverlust", "Kann ich eine Verlängerung einsetzen, wenn ich zu viel gekürzt habe?"],
  fr: ["Guide d’ajustement de crosse", "Perte de portée", "Puis-je ajouter une rallonge si j’ai trop coupé ?"]
};
const nordicCalculatorCopy = {
  no: ["Endelig køllelengde (valgfritt)", "Kjøp for dagens stilling:", "køllebladet mot et flatt underlag"],
  da: ["Endelig stavlængde (valgfrit)", "Køb til den nuværende stilling:", "stavbladet mod en plan overflade"],
  fi: ["Mailan lopullinen pituus (valinnainen)", "Osta nykyiseen asentoon:", "mailan lapa tasaisella alustalla"]
};
const profilingCopy = {
  sv: ["Officiella profilnamn i ProSharps artiklar", "ProSharp anger Quad 1", "Namn som Quad, Detroit och Superior"],
  no: ["Offisielle profilnavn i ProSharps artikler", "ProSharp oppgir Quad 1", "Navn som Quad, Detroit og Superior"],
  da: ["Officielle profilnavne i ProSharps artikler", "ProSharp angiver Quad 1", "Navne som Quad, Detroit og Superior"],
  fi: ["ProSharpin artikkeleissa esiintyvät viralliset profiilinimet", "ProSharp ilmoittaa Quad 1:n", "Quadin, Detroitin ja Superiorin kaltaiset nimet"],
  de: ["Offizielle Profilnamen in ProSharp-Artikeln", "ProSharp gibt Quad 1", "Namen wie Quad, Detroit und Superior"],
  fr: ["Noms de profils officiels dans les articles ProSharp", "ProSharp indique Quad 1", "Des noms comme Quad, Detroit et Superior"]
};
const breadcrumbs = {
  en: ["Home", "Sticks", "Skates", "For whom?", "Flex", "Length and cutting", "Choosing a stick", "Sharpening", "Profiling", "Fit and care"],
  sv: ["Hem", "Klubbor", "Skridskor", "För vem?", "Flex", "Längd och kapning", "Välja klubba", "Slipning", "Profilering", "Passform och skötsel"],
  no: ["Hjem", "Køller", "Skøyter", "For hvem?", "Flex", "Lengde og kapping", "Velge kølle", "Sliping", "Profilering", "Passform og vedlikehold"],
  da: ["Hjem", "Stave", "Skøjter", "For hvem?", "Flex", "Længde og afkortning", "Vælg stav", "Slibning", "Profilering", "Pasform og pleje"],
  fi: ["Etusivu", "Mailat", "Luistimet", "Kenelle?", "Flex", "Pituus ja lyhentäminen", "Mailan valinta", "Teroitus", "Profilointi", "Istuvuus ja huolto"],
  de: ["Startseite", "Schläger", "Schlittschuhe", "Für wen?", "Flex", "Länge und Kürzen", "Schläger auswählen", "Schliff", "Profilierung", "Passform und Pflege"],
  fr: ["Accueil", "Crosses", "Patins", "Pour qui ?", "Flex", "Longueur et coupe", "Choisir une crosse", "Affûtage", "Profilage", "Ajustement et entretien"]
};
const breadcrumbCases = [
  ["ccm-stick-flex-chart", "stick-guides", "flex", 1, 4],
  ["hockey-stick-cutting-guide", "stick-guides", "length-and-cutting", 1, 5],
  ["klubbor", "stick-guides", "choosing-a-stick", 1, 6],
  ["stick-blade-patterns", "stick-guides", "choosing-a-stick", 1, 6],
  ["best-skate-hollow-for-beginners", "skate-guides", "sharpening", 2, 7],
  ["skate-profiling", "skate-guides", "profiling", 2, 8],
  ["skate-fit", "skate-guides", "fit-and-care", 2, 9],
  ["hockey-parents", "for-players", null, 3, null],
  ["stick-guides", null, null, null, null],
  ["for-players", null, null, null, null],
  ["about-site", null, null, null, null]
];
const aboutLabels = {
  en: "About the site", sv: "Om sajten", no: "Om nettstedet", da: "Om siden",
  fi: "Tietoa sivustosta", de: "Über die Website", fr: "À propos du site"
};
const gabbeHeadings = {
  en: "About Gabbe", sv: "Om Gabbe", no: "Om Gabbe", da: "Om Gabbe",
  fi: "Gabbesta", de: "Über Gabbe", fr: "À propos de Gabbe"
};
const clubCopy = {
  en: "Gabbe plays for Stenungsunds Hockey", sv: "Gabbe spelar i Stenungsunds Hockey",
  no: "Gabbe spiller for Stenungsunds Hockey", da: "Gabbe spiller for Stenungsunds Hockey",
  fi: "Gabbe pelaa Stenungsunds Hockeyssa", de: "Gabbe spielt für Stenungsunds Hockey",
  fr: "Gabbe joue pour Stenungsunds Hockey"
};
const pageSlugs = [
  "",
  ...fs.readdirSync(__dirname, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !["site-output", "node_modules"].includes(entry.name)
      && fs.existsSync(path.join(__dirname, entry.name, "index.html")))
    .map((entry) => entry.name),
  ...contentPages.map((entry) => entry.slug)
];

const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const isSource = pathname.startsWith("/__source/");
  const base = isSource ? __dirname : root;
  const relativePath = isSource ? pathname.slice("/__source".length) : pathname;
  const file = path.resolve(base, `.${relativePath}`, pathname.endsWith("/") ? "index.html" : "");
  if (!file.startsWith(`${base}${path.sep}`)) {
    response.writeHead(403).end();
    return;
  }
  fs.readFile(file, (error, content) => {
    if (error) {
      response.writeHead(404).end();
      return;
    }
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" }[path.extname(file)] || "application/octet-stream";
    response.writeHead(200, { "Content-Type": type }).end(content);
  });
});

(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage();
    const noJsPage = await browser.newPage({ javaScriptEnabled: false });
    for (const language of ["en", ...Object.keys(copy)]) {
      const prefix = language === "en" ? "" : `/${language}`;
      const labels = breadcrumbs[language];
      const menuLabels = [...labels.slice(1, 4), aboutLabels[language]];
      const menuPaths = ["stick-guides", "skate-guides", "for-players", "about-site"].map((slug) => `${prefix}/${slug}/`);
      let bannerCount = 0;
      for (const slug of pageSlugs) {
        const localizedSlug = slug === "klubbor" ? translations[language].sticksSlug : slug;
        await page.goto(`${origin}${prefix}/${localizedSlug}${localizedSlug ? "/" : ""}`);
        const banners = page.locator("a.retailer-placeholder");
        bannerCount += await banners.count();
        for (const banner of await banners.all()) {
          assert.equal(await banner.getAttribute("target"), null, `${language}/${slug}: banner stays in the same tab`);
          assert.equal(await banner.evaluate((element) => new URL(element.href).pathname + new URL(element.href).hash),
            `${prefix}/about-site/#advertising`, `${language}/${slug}: banner destination`);
        }
        const footerLinks = page.locator(".site-footer [data-footer-nav] a");
        assert.deepEqual(await footerLinks.allTextContents(), menuLabels, `${language}/${slug}: footer labels`);
        assert.deepEqual(await footerLinks.evaluateAll((nodes) => nodes.map((node) => new URL(node.href).pathname)), menuPaths, `${language}/${slug}: footer links`);
        assert.deepEqual(await page.locator(".site-header nav a").allTextContents(), menuLabels, `${language}/${slug}: header labels`);
        assert.equal(await page.locator(".site-footer a").count(), 5, `${language}/${slug}: footer contains only the menu and Instagram`);
        assert.equal(await page.locator('.site-footer [data-instagram-link]').getAttribute("href"), "https://www.instagram.com/msjoberg1/");
      }
      assert.ok(bannerCount > 0, `${language}: advertising banners found`);
      for (const testPage of [page, noJsPage]) {
        await testPage.goto(`${origin}${prefix}/flex-calculator/`);
        await testPage.locator("a.retailer-placeholder").click();
        assert.equal(new URL(testPage.url()).pathname + new URL(testPage.url()).hash, `${prefix}/about-site/#advertising`);
        assert.equal(await testPage.locator("#advertising").count(), 1, `${language}: advertising anchor`);
        assert.ok(await testPage.locator("#advertising h2").isVisible(), `${language}: advertising section is visible`);
        assert.equal(await testPage.locator("[data-language]").inputValue(), language, `${language}: language preserved`);
      }
      const gabbeHeading = page.locator("#about-gabriel");
      const portrait = page.locator(".gabbe-portrait");
      assert.equal(await gabbeHeading.textContent(), gabbeHeadings[language], `${language}: Gabbe heading`);
      assert.ok(await portrait.getAttribute("alt"), `${language}: portrait description`);
      await portrait.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector(".gabbe-portrait").naturalWidth > 0);
      assert.ok((await portrait.boundingBox()).x > (await gabbeHeading.boundingBox()).x, `${language}: portrait beside heading`);
      const clubLink = page.locator(".gabbe-team a");
      const clubBanner = page.locator(".club-banner");
      const clubLogo = clubBanner.locator("img.club-banner-mark");
      assert.equal(await clubLink.textContent(), `${clubCopy[language]}.`, `${language}: club sentence`);
      assert.equal(await clubBanner.locator("strong").textContent(), clubCopy[language], `${language}: club banner text`);
      assert.equal(await clubLogo.getAttribute("alt"), "", `${language}: decorative club logo`);
      assert.equal(await clubLogo.getAttribute("src"), "../assets/stenungsunds-hockey-logo.png", `${language}: club logo source`);
      await clubLogo.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector(".club-banner-mark").naturalWidth > 0);
      for (const link of [clubLink, clubBanner]) {
        assert.equal(await link.getAttribute("href"), "http://www.stenungsundshockey.se/", `${language}: club destination`);
      }
      assert.ok((await clubBanner.boundingBox()).y > (await clubLink.boundingBox()).y, `${language}: banner follows the profile text`);
      for (const [slug, parent, group, parentIndex, groupIndex] of breadcrumbCases) {
        const localizedSlug = slug === "klubbor" ? translations[language].sticksSlug : slug;
        await page.goto(`${origin}${prefix}/${localizedSlug}/`);
        const title = (await page.title()).split("|")[0].trim();
        const names = [labels[0], ...(parent ? [labels[parentIndex]] : []), ...(group ? [labels[groupIndex]] : []), title];
        const paths = [`${prefix}/`, ...(parent ? [`${prefix}/${parent}/`] : []), ...(group ? [`${prefix}/${parent}/#${group}`] : []), `${prefix}/${localizedSlug}/`];
        const items = await page.locator(".breadcrumbs li").evaluateAll((nodes) => nodes.map((node) => ({
          name: node.textContent.trim(),
          href: node.querySelector("a")?.href || null,
          current: node.getAttribute("aria-current")
        })));
        assert.deepEqual(items.map((item) => item.name), names, `${language}/${slug}: breadcrumb labels`);
        assert.equal(items.at(-1).current, "page", `${language}/${slug}: current breadcrumb`);
        for (let index = 0; index < items.length - 1; index++) {
          const link = new URL(items[index].href);
          assert.equal(`${link.pathname}${link.hash}`, paths[index], `${language}/${slug}: breadcrumb link`);
        }
        const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
        const entries = schema["@graph"].find((item) => item["@type"] === "BreadcrumbList").itemListElement;
        assert.deepEqual(entries.map((entry) => entry.name), names, `${language}/${slug}: schema labels`);
        assert.deepEqual(entries.map((entry) => {
          const url = new URL(entry.item);
          return `${url.pathname}${url.hash}`;
        }), paths, `${language}/${slug}: schema links`);
        assert.deepEqual(entries.map((entry) => entry.position), names.map((_, index) => index + 1));
      }
      if (language !== "en") {
        await page.goto(`${origin}${prefix}/best-skate-hollow-for-beginners/`);
        assert.equal((await page.locator("main h1").textContent()).trim(), beginnerHeadings[language], `${language}: beginner heading`);
        const content = await page.locator("main").textContent();
        for (const expected of beginnerGuideCopy[language]) {
          assert.ok(content.includes(expected), `${language}: missing beginner guide text "${expected}"`);
        }
        for (const english of ["Grip level", "Glide level", "What hollow should a beginner use?", "Wait for 3+ sessions"]) {
          assert.ok(!content.includes(english), `${language}: untranslated beginner guide text "${english}"`);
        }
        assert.equal(await page.locator("main table tbody tr").count(), 5, `${language}: hollow comparison rows`);
        const details = await page.locator("main .faq details").evaluateAll((nodes) => nodes.map((node) => ({
          question: node.querySelector("summary").textContent,
          answer: node.querySelector("p").textContent
        })));
        const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
        const questions = schema["@graph"].find((item) => item["@type"] === "FAQPage").mainEntity;
        const normalize = (text) => text.replace(/\s+/g, " ").replace(/\s+([,.;!?])/g, "$1").trim();
        assert.equal(questions.length, 3, `${language}: beginner FAQ count`);
        assert.deepEqual(questions.map((item) => [normalize(item.name), normalize(item.acceptedAnswer.text)]),
          details.map((item) => [normalize(item.question), normalize(item.answer)]), `${language}: beginner FAQ schema`);
      }
      await page.goto(`${origin}${prefix}/5-8-vs-1-2-skate-sharpening/`);
      const hollowContent = await page.locator("main").textContent();
      for (const expected of hollowComparisonCopy[language].slice(0, 3)) {
        assert.ok(hollowContent.includes(expected), `${language}: missing hollow comparison text "${expected}"`);
      }
      const hollowImage = page.locator("[data-hollow-concept-image]");
      const hollowSrc = await hollowImage.getAttribute("src");
      assert.ok(hollowSrc.endsWith(`skate-hollow-5-8-inch-vs-1-2-inch${language === "en" ? "" : `-${language}`}.svg`), `${language}: hollow diagram source`);
      await hollowImage.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector("[data-hollow-concept-image]").naturalWidth > 0);
      const hollowSvg = await page.request.get(new URL(hollowSrc, page.url()).href);
      assert.equal(hollowSvg.status(), 200);
      assert.ok((await hollowSvg.text()).includes(hollowComparisonCopy[language][3]), `${language}: hollow diagram text`);
      const hollowStatic = await page.request.get(`${origin}${prefix}/5-8-vs-1-2-skate-sharpening/`);
      assert.ok((await hollowStatic.text()).includes(hollowSrc), `${language}: hollow diagram without JavaScript`);
      await page.goto(`${origin}${prefix}/youth-hockey-stick-sizing-guide/`);
      const youthContent = await page.locator("main").textContent();
      for (const expected of youthGuideCopy[language]) {
        assert.ok(youthContent.includes(expected), `${language}: missing youth guide text "${expected}"`);
      }
      assert.equal(await page.locator("main table tbody tr").count(), 4, `${language}: youth sizing rows`);
      const youthLength = await page.locator("main table tbody tr").first().locator("td").nth(2).textContent();
      assert.ok(youthLength.includes("cm"), `${language}: youth size includes converted measurement`);
      const youthDetails = await page.locator("main .faq details").evaluateAll((nodes) => nodes.map((node) => [
        node.querySelector("summary").textContent.trim(), node.querySelector("p").textContent.trim()
      ]));
      const youthSchema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      const youthQuestions = youthSchema["@graph"].find((item) => item["@type"] === "FAQPage").mainEntity;
      const normalizeYouth = (text) => text.replace(/\s+/g, " ").replace(/\s+([,.;!?])/g, "$1").trim();
      assert.deepEqual(youthQuestions.map((item) => [normalizeYouth(item.name), normalizeYouth(item.acceptedAnswer.text)]),
        youthDetails.map((entry) => entry.map(normalizeYouth)), `${language}: youth FAQ schema`);
      await page.goto(`${origin}${prefix}/how-long-should-my-hockey-stick-be/`);
      const lengthContent = await page.locator("main").textContent();
      for (const expected of lengthGuideCopy[language]) {
        assert.ok(lengthContent.includes(expected), `${language}: missing length guide text "${expected}"`);
      }
      assert.equal(await page.locator("main table tbody tr").count(), 3, `${language}: length comparison rows`);
      const lengthDetails = await page.locator("main .faq details").evaluateAll((nodes) => nodes.map((node) => [
        node.querySelector("summary").textContent.trim(), node.querySelector("p").textContent.trim()
      ]));
      const lengthSchema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      const lengthQuestions = lengthSchema["@graph"].find((item) => item["@type"] === "FAQPage").mainEntity;
      assert.deepEqual(lengthQuestions.map((item) => [normalizeYouth(item.name), normalizeYouth(item.acceptedAnswer.text)]),
        lengthDetails.map((entry) => entry.map(normalizeYouth)), `${language}: length FAQ schema`);
      await page.goto(`${origin}${prefix}/hockey-stick-cutting-guide/`);
      const cuttingContent = await page.locator("main").textContent();
      for (const expected of cuttingGuideCopy[language]) {
        assert.ok(cuttingContent.includes(expected), `${language}: missing cutting guide text "${expected}"`);
      }
      assert.equal(await page.locator("main table tbody tr").count(), 3, `${language}: cutting comparison rows`);
      const cutDetails = await page.locator("main .faq details").evaluateAll((nodes) => nodes.map((node) => [
        node.querySelector("summary").textContent.trim(), node.querySelector("p").textContent.trim()
      ]));
      const cutSchema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      const cutQuestions = cutSchema["@graph"].find((item) => item["@type"] === "FAQPage").mainEntity;
      assert.deepEqual(cutQuestions.map((item) => [normalizeYouth(item.name), normalizeYouth(item.acceptedAnswer.text)]),
        cutDetails.map((entry) => entry.map(normalizeYouth)), `${language}: cutting FAQ schema`);
      const flexStaticResponse = await page.request.get(`${origin}${prefix}/flex-calculator/`);
      const flexStatic = await page.evaluate((html) => {
        const document = new DOMParser().parseFromString(html, "text/html");
        const image = document.querySelector("[data-flex-concept-image]");
        return {
          src: image.getAttribute("src"),
          alt: image.getAttribute("alt"),
          title: image.getAttribute("title"),
          height: document.querySelector("#flex-height-cm").getAttribute("aria-label"),
          length: document.querySelector("#flex-length-cm").getAttribute("aria-label"),
          weight: document.querySelector("#flex-unit").getAttribute("aria-label")
        };
      }, await flexStaticResponse.text());
      assert.ok(flexStatic.src.endsWith(`hockey-stick-flex-load-and-cutting${language === "en" ? "" : `-${language}`}.svg`), `${language}: static flex diagram`);
      if (language !== "en") {
        assert.notEqual(flexStatic.alt, "Hockey stick flex diagram comparing shaft bending under load with the effect of cutting a stick shorter", `${language}: flex diagram alt`);
        assert.notEqual(flexStatic.title, "Hockey Stick Flex and Shaft Cutting Diagram", `${language}: flex diagram title`);
        assert.notEqual(flexStatic.height, "Height in centimetres", `${language}: height label`);
        assert.notEqual(flexStatic.length, "Final stick length in centimetres", `${language}: length label`);
        assert.notEqual(flexStatic.weight, "Weight unit", `${language}: weight label`);
      }
      if (nordicCalculatorCopy[language]) {
        await page.goto(`${origin}${prefix}/flex-calculator/`);
        assert.ok((await page.locator("main").textContent()).includes(nordicCalculatorCopy[language][0]), `${language}: flex calculator copy`);
        await page.locator("#flex-weight").fill("90");
        await page.locator("#flex-form button[type=submit]").click();
        assert.notEqual(await page.locator("#flex-number").textContent(), "75", `${language}: flex calculator result`);
        assert.ok(await page.locator("#flex-calculation-breakdown").isVisible(), `${language}: flex calculation details`);
        await page.goto(`${origin}${prefix}/stick-length-calculator/`);
        const calculatorCopy = await page.locator("main").textContent();
        for (const expected of nordicCalculatorCopy[language].slice(1)) {
          assert.ok(calculatorCopy.includes(expected), `${language}: length calculator copy "${expected}"`);
        }
        await page.locator("#height-cm").fill("190");
        await page.locator("#length-form button[type=submit]").click();
        assert.notEqual(await page.locator("#length-number").textContent(), "152", `${language}: length calculator result`);
        assert.ok(await page.locator("#length-calculation-breakdown").isVisible(), `${language}: length calculation details`);
      }
      if (profilingCopy[language]) {
        await page.goto(`${origin}${prefix}/skate-profiling/`);
        const profilingContent = await page.locator("main").textContent();
        for (const expected of profilingCopy[language]) {
          assert.ok(profilingContent.includes(expected), `${language}: profiling copy "${expected}"`);
        }
        assert.ok(!profilingContent.includes("ProSharp lists Quad 1"), `${language}: untranslated profiling details`);
        const profilingStatic = await page.request.get(`${origin}${prefix}/skate-profiling/`);
        assert.ok((await profilingStatic.text()).includes(profilingCopy[language][0]), `${language}: profiling copy without JavaScript`);
      }
      await page.goto(`${origin}${prefix}/`);
      if (language !== "en") {
        assert.ok(!(await page.locator("main").textContent()).includes("It describes Easton"), `${language}: untranslated historical note`);
      }
      await page.goto(`${origin}${prefix}/best-stick-flex-by-weight/`);
      const weightContent = await page.locator("main").textContent();
      for (const expected of weightGuideCopy[language].slice(0, 4)) {
        assert.ok(weightContent.includes(expected), `${language}: missing weight guide text "${expected}"`);
      }
      if (language !== "en") {
        for (const english of ["Starting flex", "Common range", "Fine-tuning", "quick-release players", "Does cutting my stick change the flex?", "recreational", " by ", "Read the", "Read den", "Read  "]) {
          assert.ok(!weightContent.includes(english), `${language}: untranslated weight guide text "${english}"`);
        }
      }
      assert.equal(await page.locator("main table tbody tr").count(), 5, `${language}: weight comparison rows`);
      const weightDetails = await page.locator("main .faq details").evaluateAll((nodes) => nodes.map((node) => [
        node.querySelector("summary").textContent.trim(), node.querySelector("p").textContent.trim()
      ]));
      const weightSchema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      const weightQuestions = weightSchema["@graph"].find((item) => item["@type"] === "FAQPage").mainEntity;
      const normalizeWeight = (text) => text.replace(/\s+/g, " ").replace(/\s+([,.;!?])/g, "$1").trim();
      assert.deepEqual(weightQuestions.map((item) => [normalizeWeight(item.name), normalizeWeight(item.acceptedAnswer.text)]),
        weightDetails.map((entry) => entry.map(normalizeWeight)), `${language}: weight FAQ schema`);
      const image = page.locator("[data-weight-concept-image]");
      const imageSrc = await image.getAttribute("src");
      assert.ok(imageSrc.endsWith(`hockey-stick-flex-weight-adjustment${language === "en" ? "" : `-${language}`}.svg`), `${language}: diagram source`);
      await image.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector("[data-weight-concept-image]").naturalWidth > 0);
      const svgResponse = await page.request.get(new URL(imageSrc, page.url()).href);
      assert.equal(svgResponse.status(), 200, `${language}: diagram response`);
      assert.ok((await svgResponse.text()).includes(weightGuideCopy[language][4]), `${language}: diagram text`);
      const staticPage = await page.request.get(`${origin}${prefix}/best-stick-flex-by-weight/`);
      assert.ok((await staticPage.text()).includes(imageSrc), `${language}: diagram source without JavaScript`);
      for (const slug of ["ccm-stick-flex-chart", "bauer-stick-flex-chart", "skate-profiling", "about-site", "stick-guides"]) {
        await page.goto(`${origin}${prefix}/${slug}/`);
        assert.equal(await page.locator("[data-language]").inputValue(), language);
      }
      if (language === "en") continue;
      const [tableHeading, ccmQuestion, bauerQuestion] = copy[language];
      await page.goto(`${origin}${prefix}/ccm-stick-flex-chart/`);
      assert.ok((await page.locator("main table").textContent()).includes(tableHeading), `${language}: CCM table`);
      assert.ok((await page.locator("main").textContent()).includes(ccmQuestion), `${language}: CCM FAQ`);
      await page.locator('main a[href*="bauer-stick-flex-chart"]').first().click();
      assert.equal(new URL(page.url()).pathname, `${prefix}/bauer-stick-flex-chart/`);
      assert.equal(await page.locator("[data-language]").inputValue(), language);
      assert.ok((await page.locator("main").textContent()).includes(bauerQuestion), `${language}: Bauer FAQ`);
      await page.locator('.site-footer [data-footer-nav] a[href$="/skate-guides/"]').click();
      assert.equal(new URL(page.url()).pathname, `${prefix}/skate-guides/`);
      await page.locator('main a[href*="skate-profiling"]').click();
      assert.equal(new URL(page.url()).pathname, `${prefix}/skate-profiling/`);
      assert.equal(await page.locator("[data-language]").inputValue(), language);
    }
    await page.goto(`${origin}/sv/ccm-stick-flex-chart/`);
    await page.locator("[data-language]").selectOption("fi");
    await page.waitForURL(`${origin}/fi/ccm-stick-flex-chart/`);
    assert.equal(await page.locator("[data-language]").inputValue(), "fi");
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${origin}/sv/about-site/`);
    const mobileHeading = await page.locator("#about-gabriel").boundingBox();
    const mobilePortrait = await page.locator(".gabbe-portrait").boundingBox();
    assert.ok(mobilePortrait.y >= mobileHeading.y + mobileHeading.height, "portrait follows heading on mobile");
    assert.ok(mobilePortrait.x + mobilePortrait.width <= 375, "portrait fits on mobile");
    const mobileBanner = await page.locator(".club-banner").boundingBox();
    assert.ok(mobileBanner.x + mobileBanner.width <= 375, "club banner fits on mobile");
    await page.goto(`${origin}/fi/ccm-stick-flex-chart/`);
    const breadcrumbFits = await page.locator(".breadcrumbs").evaluate((element) => element.scrollWidth <= element.clientWidth);
    assert.ok(breadcrumbFits, "breadcrumbs fit on mobile");
    const footerFits = await page.locator(".site-footer").evaluate((element) => element.scrollWidth <= element.clientWidth);
    assert.ok(footerFits, "footer fits on mobile");
    await page.locator('.breadcrumbs a[href$="#flex"]').click();
    assert.equal(new URL(page.url()).hash, "#flex");
    assert.ok(await page.locator("#flex h2").isVisible(), "breadcrumb group anchor exists");
    await page.goto(`${origin}/sv/`);
    assert.equal(await page.locator(".breadcrumbs").count(), 0, "home has no breadcrumbs");
    await page.evaluate(() => localStorage.setItem("hockeytools-language", "fi"));
    await page.goto(`${origin}/404.html`);
    assert.deepEqual(await page.locator(".site-footer [data-footer-nav] a").allTextContents(),
      [...breadcrumbs.fi.slice(1, 4), aboutLabels.fi], "404 footer uses the selected language");
    assert.deepEqual(await page.locator(".site-header nav a").allTextContents(),
      [...breadcrumbs.fi.slice(1, 4), aboutLabels.fi], "404 header matches the footer");
    assert.deepEqual(await page.locator(".site-footer [data-footer-nav] a").evaluateAll((nodes) => nodes.map((node) => new URL(node.href).pathname)),
      ["stick-guides", "skate-guides", "for-players", "about-site"].map((slug) => `/fi/${slug}/`), "404 footer keeps the selected language");
    await page.goto(`${origin}/__source/flex-calculator/`);
    await page.locator("[data-language]").selectOption("fr");
    await page.locator("a.retailer-placeholder").click();
    assert.equal(new URL(page.url()).hash, "#advertising");
    assert.equal(await page.locator("#advertising").count(), 1, "source preview has one advertising anchor");
    assert.ok(await page.locator('[data-page-locale="fr"] #advertising h2').isVisible(), "source preview opens the selected language's advertising section");
    console.log("Localized navigation, breadcrumbs and brand guide browser checks passed.");
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
