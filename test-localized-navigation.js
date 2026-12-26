const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");
const { formatHockeyMeasurementsAsText, navigationLabels, staticOptionLabels, translateText, translations } = require("./assets/app.js");
const contentPages = require("./content-pages.js");
const { aboutPageSlugs, aboutPageCopy } = require("./about-page-data.js");
const { findEnglishTextLeaks } = require("./translation-validation.js");

const root = path.join(__dirname, "site-output");
const brandGuideSources = {
  "true-stick-flex-chart": "https://www.true-sports.com/en-us/hockey/hockey-more-information/uflex-junior-sticks.html",
  "ccm-stick-flex-chart": "https://ccmhockey.com/en-fi/Hockeystick-Flex.html",
  "bauer-stick-flex-chart": "https://www.bauer.com/pages/flex-guide-stick",
  "warrior-stick-flex-chart": "https://www.warrior.com/en/guide/hockey-stick-buying-guide"
};
const trainingBannerCopy = {
  en: ["Players born in 2017", "Click here"],
  sv: ["Spelare födda 2017", "Klicka här"],
  no: ["Spillere født i 2017", "Klikk her"],
  da: ["Spillere født i 2017", "Klik her"],
  fi: ["Vuonna 2017 syntyneille pelaajille", "Klikkaa tästä"],
  de: ["Spieler Jahrgang 2017 · Munkedal, Schweden · Frühjahr 2027 · 21 Stunden auf dem Eis", "Hier klicken"],
  fr: ["Joueurs nés en 2017", "Cliquez ici"],
  cs: ["Hráči ročník 2017 · Munkedal, Švédsko · jaro 2027 · 21 hodin na ledě", "Klikněte zde"]
};
const advertiserCopy = {
  en: ["Our Advertisers", "Players born 2013–2018 · Training, camps and tournaments", "Visit"],
  sv: ["Våra Annonsörer", "Spelare födda 2013–2018 · Träningar, camper och cuper", "Besök"],
  no: ["Våre annonsører", "Spillere født 2013–2018 · Treninger, camper og cuper", "Besøk"],
  da: ["Vores annoncører", "Spillere født 2013–2018 · Træning, camps og turneringer", "Besøg"],
  fi: ["Mainostajamme", "Vuosina 2013–2018 syntyneet pelaajat · Harjoituksia, leirejä ja turnauksia", "Tutustu"],
  de: ["Unsere Werbepartner", "Spieler der Jahrgänge 2013–2018 · Training, Camps und Turniere", "Besuchen"],
  fr: ["Nos annonceurs", "Joueurs nés de 2013 à 2018 · Entraînements, stages et tournois", "Découvrir"],
  cs: ["Naši inzerenti", "Hráči narození v letech 2013–2018 · Tréninky, kempy a turnaje", "Navštívit"]
};
const gabbeReviewCopy = {
  en: "Glitch is my favourite",
  sv: "Jag tycker bäst om Glitch, för jag får bra puckkontroll och kan få iväg snabba skott.",
  no: "Jeg liker Glitch best",
  da: "Jeg kan bedst lide Glitch",
  fi: "Pidän Glitchistä eniten",
  de: "Der Glitch gefällt mir am besten",
  fr: "Je préfère la Glitch",
  cs: "Nejraději mám Glitch"
};
const gabbeReviewFacts = {
  en: ["Gabbe owns", "left-handed"], sv: ["Gabbe äger", "vänster"],
  no: ["Gabbe eier", "venstre"], da: ["Gabbe ejer", "venstre"],
  fi: ["Gabbe omistaa", "vasen"], de: ["Gabbe besitzt", "links"],
  fr: ["Gabbe possède", "gaucher"], cs: ["Gabbe vlastní", "levé držení"]
};
const gabbeReviewComments = {
  en: "Dad Martin's comment", sv: "Pappa Martins kommentar", no: "Pappa Martins kommentar",
  da: "Far Martins kommentar", fi: "Isä Martinin kommentti", de: "Papa Martins Kommentar",
  fr: "Le commentaire de papa Martin", cs: "Komentář táty Martina"
};
const beginnerGuideCopy = {
  sv: ["Börja med en balanserad skålradie", "Greppnivå", "Börja med 15,9 mm (5/8 tum)", "Vilken skålradie ska en nybörjare använda?", "15,9 mm (5/8 tum) är den vanligaste startpunkten", "Kan skålradien bli för grund?"],
  no: ["Start med en balansert hulning", "Grepnivå", "Start med 15,9 mm (5/8 tomme)", "Hvilken hulning bør en nybegynner bruke?", "15,9 mm (5/8 tomme) er det vanligste startpunktet", "Kan hulningen bli for grunn?"],
  da: ["Begynd med en afbalanceret sliberadius", "Grebsniveau", "Begynd med 15,9 mm (5/8 tomme)", "Hvilken sliberadius bør en begynder bruge?", "15,9 mm (5/8 tomme) er det mest almindelige udgangspunkt", "Kan slibningen blive for flad?"],
  fi: ["Aloita tasapainoisesta teroitusurasta", "Pidon määrä", "Aloita arvosta 15,9 mm (5/8 tuumaa)", "Mitä teroitusuraa aloittelijan kannattaa käyttää?", "15,9 mm (5/8 tuumaa) on yleisin lähtökohta", "eteenpäin luistelua"],
  de: ["Beginne mit einem ausgewogenen Hohlschliff", "Gripniveau", "Beginne mit 15,9 mm (5/8 Zoll)", "Welchen Hohlschliff sollte ein Anfänger wählen?", "15,9 mm (5/8 Zoll) ist der häufigste Ausgangspunkt", "Kann der Hohlschliff zu flach sein?"],
  fr: ["Commencez par un creux équilibré", "Niveau d’accroche", "Commencez à 15,9 mm (5/8 pouce)", "Quel creux un débutant devrait-il utiliser ?", "15,9 mm (5/8 pouce) est le point de départ le plus courant", "Le creux peut-il être trop peu profond ?"]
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
  en: ["Home", "Sticks", "Skates", "Equipment", "For whom?", "Flex", "Length and cutting", "Choosing a stick", "Sharpening", "Profiling", "Fit and care"],
  sv: ["Hem", "Klubbor", "Skridskor", "Hockeyutrustning", "För vem?", "Flex", "Längd och kapning", "Välja klubba", "Slipning", "Profilering", "Passform och skötsel"],
  no: ["Hjem", "Køller", "Skøyter", "Hockeyutstyr", "For hvem?", "Flex", "Lengde og kapping", "Velge kølle", "Sliping", "Profilering", "Passform og vedlikehold"],
  da: ["Hjem", "Stave", "Skøjter", "Hockeyudstyr", "For hvem?", "Flex", "Længde og afkortning", "Vælg stav", "Slibning", "Profilering", "Pasform og pleje"],
  fi: ["Etusivu", "Mailat", "Luistimet", "Jääkiekkovarusteet", "Kenelle?", "Flex", "Pituus ja lyhentäminen", "Mailan valinta", "Teroitus", "Profilointi", "Istuvuus ja huolto"],
  de: ["Startseite", "Schläger", "Schlittschuhe", "Hockeyausrüstung", "Für wen?", "Flex", "Länge und Kürzen", "Schläger auswählen", "Schliff", "Profilierung", "Passform und Pflege"],
  fr: ["Accueil", "Crosses", "Patins", "Équipement de hockey", "Pour qui ?", "Flex", "Longueur et coupe", "Choisir une crosse", "Affûtage", "Profilage", "Ajustement et entretien"]
};
const breadcrumbCases = [
  ["ccm-stick-flex-chart", "stick-guides", "flex", 1, 5],
  ["warrior-stick-flex-chart", "stick-guides", "flex", 1, 5],
  ["hockey-stick-cutting-guide", "stick-guides", "length-and-cutting", 1, 6],
  ["klubbor", "stick-guides", "choosing-a-stick", 1, 7],
  ["stick-blade-patterns", "stick-guides", "choosing-a-stick", 1, 7],
  ["rink-ice-temperature-skate-sharpening", "skate-guides", "sharpening", 2, 8],
  ["best-skate-hollow-for-beginners", "skate-guides", "sharpening", 2, 8],
  ["skate-profiling", "skate-guides", "profiling", 2, 9],
  ["skate-fit", "skate-guides", "fit-and-care", 2, 10],
  ["hockey-parents", "for-players", null, 4, null],
  ["stick-guides", null, null, null, null],
  ["for-players", null, null, null, null],
  ["about-site", null, null, null, null]
];
const aboutLabels = {
  en: "About the site", sv: "Om sajten", no: "Om nettstedet", da: "Om siden",
  fi: "Tietoa sivustosta", de: "Über die Website", fr: "À propos du site"
};
const calculatorLabels = {
  en: "Calculators", sv: "Kalkylatorer", no: "Kalkulatorer", da: "Beregnere",
  fi: "Laskurit", de: "Rechner", fr: "Calculateurs", cs: "Kalkulačky"
};
const lengthHeroLabels = {
  en: "Find the right stick length", sv: "Hitta rätt klubblängd", no: "Finn riktig køllelengde",
  da: "Find den rette stavlængde", fi: "Löydä sopiva mailan pituus",
  de: "Die richtige Schlägerlänge finden", fr: "Trouver la bonne longueur de crosse",
  cs: "Najděte správnou délku hokejky"
};
const menuRoutes = (prefix) => [
  `${prefix}/#calculators`, `${prefix}/stick-guides/`, `${prefix}/skate-guides/`,
  `${prefix}/hockey-equipment/`, `${prefix}/for-players/`, `${prefix}/hockey-training-events/`, `${prefix}/about-site/`
];
const gabbeHeadings = {
  en: "About Gabbe", sv: "Om Gabbe", no: "Om Gabbe", da: "Om Gabbe",
  fi: "Gabbesta", de: "Über Gabbe", fr: "À propos de Gabbe"
};
const portraitDescriptions = {
  sv: ["Porträtt av Martin Sjöberg, redaktör för Hockey Tools", "Gabbe i hockeyutrustning"],
  en: ["Portrait of Martin Sjöberg, editor of Hockey Tools", "Gabbe in hockey gear"],
  cs: ["Portrét Martina Sjöberga, redaktora webu Hockey Tools", "Gabbe v hokejové výstroji"],
  no: ["Portrett av Martin Sjöberg, redaktør for Hockey Tools", "Gabbe i hockeyutstyr"],
  da: ["Portræt af Martin Sjöberg, redaktør for Hockey Tools", "Gabbe i hockeyudstyr"],
  fi: ["Hockey Toolsin toimittajan Martin Sjöbergin muotokuva", "Gabbe jääkiekkovarusteissa"],
  de: ["Porträt von Martin Sjöberg, Redakteur von Hockey Tools", "Gabbe in Eishockeyausrüstung"],
  fr: ["Portrait de Martin Sjöberg, rédacteur de Hockey Tools", "Gabbe en équipement de hockey"]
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
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" }[path.extname(file)] || "application/octet-stream";
    response.writeHead(200, { "Content-Type": type }).end(content);
  });
});

async function assertFooterLayout(footer, label) {
  const issues = await footer.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const controls = [...element.querySelectorAll(".footer-navigation a, [data-instagram-link], .consent-settings")];
    const boxes = controls.map((control) => ({ text: control.textContent.trim(), ...control.getBoundingClientRect().toJSON() }));
    const problems = [];
    if (element.scrollWidth > element.clientWidth) problems.push("footer overflows");
    for (const [index, box] of boxes.entries()) {
      if (box.left < bounds.left || box.right > bounds.right || box.top < bounds.top || box.bottom > bounds.bottom) {
        problems.push(`outside footer: ${box.text}`);
      }
      for (const other of boxes.slice(0, index)) {
        if (box.left < other.right && other.left < box.right && box.top < other.bottom && other.top < box.bottom) {
          problems.push(`overlap: ${other.text} / ${box.text}`);
        }
      }
    }
    return problems;
  });
  assert.deepEqual(issues, [], label);
}

(async () => {
  const swedishOnly = "Rekommendationer för spelare som vill utveckla sin teknik på isen.";
  const englishCopy = "This English sentence should be translated for every supported language.";
  const englishHtml = `<section data-swedish-content hidden><div><p>${swedishOnly}</p></div></section><section data-czech-content hidden><p>${swedishOnly}</p></section><p hidden>${englishCopy}</p>`;
  assert.deepEqual(findEnglishTextLeaks(englishHtml, `<p>${swedishOnly}</p>`), [], "language-specific blocks are not English reference text");
  assert.deepEqual(findEnglishTextLeaks(englishHtml, `<section data-swedish-content><p>${englishCopy}</p></section>`), [englishCopy], "English leaks in localized blocks remain detectable");
  assert.deepEqual(findEnglishTextLeaks(englishHtml, `<p hidden>${englishCopy}</p>`), [englishCopy], "initially hidden interactive text remains checked");
  const czechQuestion = "Does cutting my stick change the flex?";
  const czechAnswer = "Yes. Every inch you cut makes the stick feel noticeably stiffer. Finalize your length before choosing a flex.";
  assert.equal(translateText(czechQuestion, "cs", "flex"), "Změní zkrácení hokejky její flex?");
  assert.equal(translateText(czechAnswer, "cs", "flex"), "Ano. Každý zkrácený palec způsobí, že hokejka bude působit znatelně tužší. Před výběrem flexu si určete konečnou délku.");
  assert.equal(translateText(`  ${czechQuestion}  `, "cs", "flex"), "  Změní zkrácení hokejky její flex?  ");
  assert.equal(translateText("Hockey Equipment Guides & Calculators – Stick Flex, Length & Skate Sharpening", "cs", "home"), "Průvodci a kalkulačky pro hokejovou výstroj – Flex, délka hokejky a broušení bruslí");
  assert.equal(translateText("Hockey Equipment Guides & Calculators – Stick Flex, Length & Skate Sharpening", "de", "home"), "Eishockey-Ausrüstung Ratgeber & Rechner – Schläger-Flex, Länge & Schlittschuhschliff");
  assert.equal(translateText("How long should my hockey stick be?", "cs", "length"), "Jak dlouhá má být moje hokejka?");
  assert.equal(translateText("What hollow should I use?", "cs", "sharpening"), "Jaký žlábek mám zvolit?");
  assert.equal(translateText("Pitch is a separate adjustment", "cs", "profiling"), "Náklon je samostatná úprava");
  assert.equal(staticOptionLabels.sharpening.ice.cs.length, staticOptionLabels.sharpening.ice.en.length);
  assert.equal(formatHockeyMeasurementsAsText("1/2 palce", "cs", "sharpening"), "12,7 mm (1/2 palce)");
  assert.equal(formatHockeyMeasurementsAsText("1–2 palce", "cs", "length"), "2,5–5,1 cm (1–2 palce)");
  assert.equal(formatHockeyMeasurementsAsText("6-9 stop", "cs", "profiling"), "1,83–2,74 m (6-9 stop)");
  assert.equal(formatHockeyMeasurementsAsText("1/2 tum (13 mm)", "sv", "sharpening"), "12,7 mm (1/2 tum)");
  assert.equal(formatHockeyMeasurementsAsText("12,7 mm (1/2 tum)", "sv", "sharpening"), "12,7 mm (1/2 tum)");
  assert.equal(formatHockeyMeasurementsAsText("−1,5 palce", "cs", "length"), "−3,8 cm (−1,5 palce)");
  assert.equal(formatHockeyMeasurementsAsText("±1/8 in", "sv", "sharpening"), "±3,2 mm (±1/8 in)");
  assert.equal(formatHockeyMeasurementsAsText("5/8–7/8", "sv", "sharpening"), "15,9–22,2 mm (5/8–7/8\")");
  assert.equal(formatHockeyMeasurementsAsText("6–9–12 / 7–10–13 ft", "sv", "profiling"), "1,83–2,74–3,66 / 2,13–3,05–3,96 m (6–9–12 / 7–10–13 ft)");
  assert.equal(formatHockeyMeasurementsAsText("7, 8 och 9 ft", "sv", "profiling"), "2,13; 2,44 och 2,74 m (7, 8 och 9 ft)");
  const profileSeries = formatHockeyMeasurementsAsText("6–9–12 / 7–10–13 ft", "sv", "profiling");
  assert.equal(formatHockeyMeasurementsAsText(profileSeries, "sv", "profiling"), profileSeries);
  assert.equal(formatHockeyMeasurementsAsText("120–170 lb", "sv", "flex"), "54–77 kg (120–170 lb)");
  assert.equal(formatHockeyMeasurementsAsText("200+ lb", "sv", "flex"), "91+ kg (200+ lb)");
  assert.equal(formatHockeyMeasurementsAsText("40–90 lb (18–41 kg)", "sv", "flex"), "18–41 kg (40–90 lb)");
  assert.equal(formatHockeyMeasurementsAsText("18–41 kg (40–90 lb)", "sv", "flex"), "18–41 kg (40–90 lb)");
  assert.equal(formatHockeyMeasurementsAsText("under 120 lb och över 210 lb", "sv", "sharpening"), "under 54,43 kg (120 lb) och över 95,25 kg (210 lb)");
  assert.equal(formatHockeyMeasurementsAsText("120/210 lb:n", "fi", "sharpening"), "54,43/95,25 kg:n (120/210 lb)");
  assert.equal(formatHockeyMeasurementsAsText("75 kg", "en", "flex"), "75 kg (165.35 lb)");
  assert.equal(formatHockeyMeasurementsAsText("Begyndelsen af 1980'erne", "da", "home"), "Begyndelsen af 1980'erne");
  for (let i = 0; i < 2; i++) {
    assert.equal(formatHockeyMeasurementsAsText("Hockey without measurements", "sv", "sharpening"), "Hockey without measurements");
    assert.equal(formatHockeyMeasurementsAsText("1/2 in", "en", "length"), "12.7 mm (1/2 in)");
    assert.equal(formatHockeyMeasurementsAsText("1/2 in", "sv", "length"), "12,7 mm (1/2 in)");
    assert.equal(translateText("Main navigation", "cs", "home"), "Hlavní navigace");
    assert.equal(translateText("Main navigation", "sv", "home"), "Huvudnavigation");
  }
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch(process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {});
    const page = await browser.newPage();
    const noJsPage = await browser.newPage({ javaScriptEnabled: false });
    await page.goto(`${origin}/hockey-equipment/`);
    for (const filename of [
      "hockey-neck-guard-base-layer-white.png",
      "hockey-mouthguard-black-white.png",
      "hockey-jersey-teal-white.png",
      "hockey-goalie-equipment-overview-v3-white.png",
      "hockey-goalie-mask-v2-black-white.png",
      "hockey-goalie-chest-arms-black-white.png",
      "hockey-goalie-pants-black-white.png",
      "hockey-goalie-leg-pads-black-white.png",
      "hockey-goalie-blocker-black-white.png",
      "hockey-goalie-catching-glove-v2-black-white.png",
      "hockey-goalie-equipment-illustration.png",
      "hockey-rules-judge-illustration.png",
      "gabbe-hockey-front-relaxed.png",
      "gabbe-hockey-side.png",
      "gabbe-hockey-back-view.png",
      "gabbe-hockey-hands-raised.png"
    ]) {
      const problem = await page.evaluate(async (name) => {
        const image = new Image();
        image.src = `/assets/${name}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        context.drawImage(image, 0, 0);
        const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
        const isWhite = (x, y) => {
          const offset = (y * width + x) * 4;
          return data[offset] === 255 && data[offset + 1] === 255
            && data[offset + 2] === 255 && data[offset + 3] === 255;
        };
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            if ((x < 20 || y < 20 || x >= width - 20 || y >= height - 20) && !isWhite(x, y)) {
              return `non-white outer background at ${x},${y}`;
            }
          }
        }
        if (name === "hockey-goalie-equipment-overview-v3-white.png") {
          for (const y of [23, 476, 523, 976]) {
            for (const x of [23, 476, 523, 976, 1023, 1476]) {
              if (!isWhite(x, y)) return `non-white overview panel at ${x},${y}`;
            }
          }
        }
        return null;
      }, filename);
      assert.equal(problem, null, `${filename}: white image background`);
    }
    // Advertising contact details are visible mailto links, not a third-party form.
    for (const language of Object.keys(lengthHeroLabels)) {
      const prefix = language === "en" ? "" : `/${language}`;
      await page.goto(`${origin}${prefix}/advertising/`);
      await page.addStyleTag({ content: ".advertising-section { display: none !important; }" });
      assert.equal(await page.locator("[data-advertising-form]").count(), 0,
        `${language}: advertising form is removed`);
      assert.equal(await page.locator('a[href^="mailto:"]').count(), 1,
        `${language}: contact email mailto link is present`);
    }
    for (const language of Object.keys(lengthHeroLabels)) {
      const prefix = language === "en" ? "" : `/${language}`;
      for (const testPage of [page, noJsPage]) {
        await testPage.goto(`${origin}${prefix}/about-site/`);
        assert.equal(await testPage.locator(".about-topic-card").count(), 3, `${language}: About topic cards`);
        for (const [index, slug] of aboutPageSlugs.entries()) {
          assert.equal(await testPage.locator(`.about-topic-card[href="${prefix}/${slug}/"]`).count(), 1,
            `${language}: link to ${slug}`);
        }
        for (const [anchor, slug] of [["privacy", "privacy"], ["advertising", "advertising"]]) {
          await testPage.goto(`${origin}${prefix}/about-site/#${anchor}`);
          await testPage.addStyleTag({ content: ".advertising-section { display: none !important; }" });
          assert.ok(await testPage.locator(`#${anchor}`).isVisible(), `${language}: legacy ${anchor} anchor`);
          assert.equal(await testPage.locator(`#${anchor} a`).first().getAttribute("href"), `${prefix}/${slug}/`);
        }
        for (const [index, slug] of aboutPageSlugs.entries()) {
          const response = await testPage.goto(`${origin}${prefix}/${slug}/`);
          assert.equal(response.status(), 200, `${language}: ${slug} response`);
          assert.equal(await testPage.locator("main h1").innerText(), aboutPageCopy[language][index][0]);
          assert.equal(await testPage.locator(".about-detail > section").count(), [3, 2, 1][index]);
          assert.equal(await testPage.locator(`.breadcrumbs a[href="${prefix}/about-site/"]`).count(), 1);
          if (slug === "privacy") {
            assert.match(await testPage.locator(".about-detail > section").first().innerText(), /Clarity/);
            assert.match(await testPage.locator(".about-detail > section").first().innerText(), /180/);
          }
          if (language === "en" && testPage === page) {
            await testPage.locator("[data-language]").selectOption("sv");
            await testPage.waitForURL(`**/sv/${slug}/`);
            assert.equal(await testPage.locator("main h1").innerText(), aboutPageCopy.sv[index][0]);
          }
          await testPage.setViewportSize({ width: 320, height: 900 });
          assert.ok(await testPage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
            `${language}: ${slug} fits mobile viewport`);
          await testPage.setViewportSize({ width: 1280, height: 720 });
        }
      }
    }
    for (const language of Object.keys(lengthHeroLabels)) {
      const prefix = language === "en" ? "" : `/${language}`;
      for (const testPage of [page, noJsPage]) {
        await testPage.goto(`${origin}${prefix}/hockey-equipment/`);
        const equipmentSections = contentPages.find((item) => item.slug === "hockey-equipment").sections
          .filter((section) => ["Certifications and local rules", "Disclaimer"].includes(section.heading.en));
        const equipmentHeadings = await testPage.locator("main article section h2").allTextContents();
        for (const section of equipmentSections) {
          assert.ok(equipmentHeadings.includes(section.heading[language]), `${language}: equipment section ${section.heading[language]}`);
        }
        const roleCards = testPage.locator(".equipment-role-card");
        assert.equal(await roleCards.count(), 2, `${language}: equipment role cards`);
        assert.equal(await roleCards.nth(0).getAttribute("href"), `${prefix}/player-equipment/`, `${language}: player equipment card`);
        assert.equal(await roleCards.nth(1).getAttribute("href"), `${prefix}/goalie-equipment/`, `${language}: goalie equipment card`);
        const desktopFooter = testPage.locator(".site-footer");
        assert.ok(await desktopFooter.evaluate((footer) => footer.getBoundingClientRect().height <= 70),
          `${language}: desktop footer remains compact`);
        await assertFooterLayout(desktopFooter, `${language}: desktop footer layout`);
        for (const [heading, filename] of []) {
          const section = equipmentSections.find((item) => item.heading.en === heading);
          const image = testPage.locator("main article section").filter({
            has: testPage.getByRole("heading", { name: section.heading[language], exact: true })
          }).locator(".equipment-section-figure img");
          assert.equal(await image.count(), 1, `${language}: ${heading} illustration`);
          assert.ok((await image.getAttribute("src")).endsWith(filename), `${language}: ${heading} image`);
          if (["Neck guard", "Mouthguard"].includes(heading) || heading.startsWith("Goalkeeper ")) {
            assert.ok(await image.getAttribute("alt"), `${language}: ${heading} image description`);
            await image.scrollIntoViewIfNeeded();
            await image.evaluate((img) => img.decode());
            assert.ok(await image.evaluate((img) => img.complete && img.naturalWidth > 0), `${language}: ${heading} image loads`);
            const layout = await image.evaluate((img) => {
              const figure = img.closest("figure").getBoundingClientRect();
              const copy = img.closest(".equipment-section-layout").querySelector(".equipment-section-copy").getBoundingClientRect();
              return { figureLeft: figure.left, copyRight: copy.right };
            });
            assert.ok(layout.figureLeft >= layout.copyRight, `${language}: ${heading} image beside text on desktop`);
          }
          const backgrounds = await image.evaluate((img) => ({
            frame: getComputedStyle(img.parentElement).backgroundColor,
            image: getComputedStyle(img).backgroundColor
          }));
          assert.deepEqual(backgrounds, {
            frame: "rgb(255, 255, 255)",
            image: "rgb(255, 255, 255)"
          }, `${language}: single-color white ${heading} background`);
        }
        await testPage.goto(`${origin}${prefix}/player-equipment/`);
        const gabbeImage = testPage.locator("[data-gabbe-hockey-sequence] img");
        assert.equal(await gabbeImage.count(), 1, `${language}: Gabbe equipment image`);
        assert.ok((await gabbeImage.getAttribute("src")).endsWith("gabbe-hockey-front-relaxed.png"), `${language}: front pose is the fallback`);
        if (language === "en" && testPage === page) {
          const waitForPose = (pose, timeout) => testPage.waitForFunction(
            (expected) => document.querySelector("[data-gabbe-hockey-sequence] img")?.dataset.pose === expected,
            pose,
            { timeout }
          );
          await testPage.locator("[data-gabbe-hockey-sequence]").hover();
          assert.equal(await gabbeImage.getAttribute("data-pose"), "celebration", "hover shows the raised-hands pose");
          await testPage.mouse.move(0, 0);
          assert.equal(await gabbeImage.getAttribute("data-pose"), "front", "leaving restores the current pose");
          await waitForPose("side", 6500);
          await waitForPose("back", 1500);
          await waitForPose("front", 1500);
        }
        await testPage.goto(`${origin}${prefix}/goalie-equipment/`);
        const goalieFigure = testPage.locator(".goalie-equipment-figure");
        assert.equal(await goalieFigure.count(), 1, `${language}: goalie illustration`);
        assert.equal(await goalieFigure.evaluate((figure) =>
          figure.nextElementSibling?.querySelector("h2")?.id),
        "base-layer-and-pelvic-protection", `${language}: goalie illustration precedes the base layer`);
        const goalieImage = goalieFigure.locator("img");
        assert.ok((await goalieImage.getAttribute("src")).endsWith("hockey-goalie-equipment-illustration.png"), `${language}: goalie image`);
        assert.ok(await goalieImage.getAttribute("alt"), `${language}: goalie image description`);
        await goalieImage.scrollIntoViewIfNeeded();
        await goalieImage.evaluate((img) => img.decode());
        assert.ok(await goalieImage.evaluate((img) => img.complete && img.naturalWidth > 0), `${language}: goalie image loads`);
        assert.equal(await testPage.locator(`main a[href="${prefix}/goalie-skates/"]`).count(), 1, `${language}: goalie equipment links to skate guide`);
        await testPage.goto(`${origin}${prefix}/skate-guides/`);
        assert.equal(await testPage.locator(`#goalies a[href="${prefix}/goalie-skates/"]`).count(), 1, `${language}: skate guides link to goalie guide`);
        assert.equal(await testPage.locator(`main a[href="${prefix}/rink-ice-temperature-skate-sharpening/"]`).count(), 1,
          `${language}: skate guides retain the ice temperature guide in the sharpening list`);
        await testPage.goto(`${origin}${prefix}/goalie-skates/`);
        const goalieSkates = contentPages.find((item) => item.slug === "goalie-skates");
        assert.equal(await testPage.locator("main h1").textContent(), goalieSkates.languages[language].title);
        for (const section of goalieSkates.sections) {
          assert.equal(await testPage.locator(`main h2#${section.id}`).count(), 1, `${language}: goalie guide ${section.id}`);
          assert.equal(await testPage.locator(`.equipment-toc a[href="#${section.id}"]`).count(), 1, `${language}: goalie guide contents ${section.id}`);
        }
        const hollowText = await testPage.locator("#hollow").locator("..").innerText();
        for (const value of ["9[.,]5", "12[.,]7", "15[.,]9", "19[.,]1"]) {
          assert.equal((hollowText.match(new RegExp(`${value}\\s*mm`, "g")) || []).length, 1, `${language}: goalie guide metric value ${value} appears once`);
        }
        assert.equal(await testPage.locator("#sources + p + ul a").count(), 4, `${language}: goalie guide sources`);
        assert.equal(await testPage.locator(`main a[href="${prefix}/goalie-equipment/"]`).count(), 1, `${language}: goalie guide links back to equipment`);
        await testPage.setViewportSize({ width: 320, height: 900 });
        assert.ok(await testPage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
          `${language}: goalie skate guide fits mobile viewport`);
        await testPage.setViewportSize({ width: 1280, height: 720 });
        await testPage.goto(`${origin}${prefix}/skate-care/`);
        const skateCare = contentPages.find((item) => item.slug === "skate-care");
        assert.equal(await testPage.locator("main h1").textContent(), skateCare.languages[language].title);
        for (const section of skateCare.sections) {
          assert.equal(await testPage.locator(`main h2#${section.id}`).count(), 1, `${language}: skate care section ${section.id}`);
        }
        assert.equal(await testPage.locator("#quick-routine ~ ul.check-list li").count(), 5, `${language}: post-skate checklist`);
        assert.equal(await testPage.locator("#inspection + p + .table-wrap tbody tr").count(), 4, `${language}: inspection table`);
        assert.equal(await testPage.locator("#faq + p + .faq details").count(), 3, `${language}: skate care FAQs`);
        assert.equal(await testPage.locator("#sources + p + ul.content-links a").count(), 4, `${language}: skate care sources`);
        assert.ok(await testPage.locator(`main a[href="${prefix}/skate-sharpening-guide/"]`).count() >= 1, `${language}: skate care links to sharpening guide`);
        await testPage.setViewportSize({ width: 320, height: 900 });
        assert.ok(await testPage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
          `${language}: skate care guide fits mobile viewport`);
        await testPage.setViewportSize({ width: 1280, height: 720 });
        await testPage.goto(`${origin}${prefix}/rink-ice-temperature-skate-sharpening/`);
        const iceTemperaturePage = contentPages.find((item) => item.slug === "rink-ice-temperature-skate-sharpening");
        assert.equal(await testPage.locator("main h1").textContent(), iceTemperaturePage.languages[language].title);
        for (const section of iceTemperaturePage.sections) {
          assert.equal(await testPage.locator(`main h2#${section.id}`).count(), 1, `${language}: ice temperature section ${section.id}`);
        }
        assert.equal(await testPage.locator("#compare-rinks + p + .table-wrap tbody tr").count(), 4,
          `${language}: rink comparison log`);
        assert.equal(await testPage.locator("#common-questions + p + .faq details").count(), 3,
          `${language}: ice temperature FAQs`);
        assert.equal(await testPage.locator("#sources + p + ul.content-links a").count(), 9,
          `${language}: ice temperature sources`);
        assert.match(await testPage.locator("#temperature-and-feel + p + p").innerText(), /Lever[\s\S]*\(2022\)[\s\S]*0 °C/, `${language}: Lever findings`);
        assert.match(await testPage.locator("#conflicting-advice + p + p").innerText(), /Lockwood[\s\S]*Frost \(2009\)[\s\S]*Broadbent/, `${language}: Lockwood and Frost findings`);
        assert.equal(await testPage.locator('#sources ~ ul.content-links a[href="https://doi.org/10.1017/jog.2021.97"]').count(), 1, `${language}: Lever source`);
        assert.equal(await testPage.locator('#sources ~ ul.content-links a[href="https://doi.org/10.1520/JAI101850"]').count(), 1, `${language}: Lockwood and Frost source`);
        assert.ok(await testPage.locator(`main a[href="${prefix}/skate-sharpening-guide/"]`).count() >= 1,
          `${language}: ice temperature page links to sharpening guide`);
        await testPage.setViewportSize({ width: 320, height: 900 });
        assert.ok(await testPage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
          `${language}: ice temperature guide fits mobile viewport`);
        await testPage.setViewportSize({ width: 1280, height: 720 });
        await testPage.goto(`${origin}${prefix}/hockey-equipment/`);
        const rulesFigure = testPage.locator(".rules-illustration");
        assert.equal(await rulesFigure.count(), 1, `${language}: rules illustration`);
        const rulesImage = rulesFigure.locator("img");
        assert.ok((await rulesImage.getAttribute("src")).endsWith("hockey-rules-judge-illustration.png"), `${language}: rules image`);
        assert.ok(await rulesImage.getAttribute("alt"), `${language}: rules image description`);
        await rulesImage.scrollIntoViewIfNeeded();
        await rulesImage.evaluate((img) => img.decode());
        for (const section of [...equipmentSections.slice(0, 4), ...equipmentSections.slice(-3)]) {
          const rendered = testPage.locator("main article section").filter({
            has: testPage.getByRole("heading", { name: section.heading[language], exact: true })
          });
          assert.equal((await rendered.locator("p:not(.source-intro)").allInnerTexts()).join("\n\n"), section.text[language], `${language}: localized equipment text`);
          if (section.sourcesIntro) {
            assert.equal(await rendered.locator(".source-intro").innerText(), section.sourcesIntro[language], `${language}: localized source introduction`);
            assert.equal(await rendered.locator("h3").innerText(), section.sourcesHeading[language], `${language}: localized source heading`);
          }
          if (section.source) {
            const source = rendered.locator("a");
            assert.equal(await source.getAttribute("href"), section.source.href, `${language}: equipment source URL`);
            assert.equal(await source.innerText(), section.source.labels[language], `${language}: localized equipment source`);
            const style = await source.evaluate((link) => {
              const computed = getComputedStyle(link);
              return { color: computed.color, decoration: computed.textDecorationLine };
            });
            assert.deepEqual(style, { color: "rgb(23, 105, 209)", decoration: "underline" }, `${language}: visible text link`);
          }
        }
        if (language === "sv") {
          await testPage.goto(`${origin}/sv/player-equipment/`);
          const swedishEquipment = contentPages.find((item) => item.slug === "hockey-equipment");
          for (const section of swedishEquipment.sections.filter(({ heading }) =>
            ["Hjälm och ansiktsskydd", "Halsskydd"].includes(heading.sv)
          )) {
            const rendered = testPage.locator("main article section").filter({
              has: testPage.getByRole("heading", { name: section.heading.sv, exact: true })
            });
            assert.equal((await rendered.locator("p").allInnerTexts()).join("\n\n"), section.text.sv);
          }
        }
        if (language === "sv") {
          await testPage.goto(`${origin}/sv/hockey-equipment/`);
        }
        const helmetSource = testPage.locator('main a[href^="https://www.cdc.gov/heads-up/"]');
        assert.equal(await helmetSource.count(), 1, `${language}: helmet source`);
        assert.equal(await helmetSource.getAttribute("rel"), "noopener noreferrer");
        await testPage.setViewportSize({ width: 320, height: 900 });
        assert.ok(await testPage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
          `${language}: equipment fits mobile viewport`);
        await assertFooterLayout(desktopFooter, `${language}: mobile footer layout`);
        assert.ok(await rulesFigure.evaluate((figure) => figure.getBoundingClientRect().width <= document.documentElement.clientWidth),
          `${language}: rules illustration fits mobile viewport`);
        for (const heading of []) {
          const section = testPage.locator("main article section").filter({
            has: testPage.getByRole("heading", {
              name: equipmentSections.find((item) => item.heading.en === heading).heading[language],
              exact: true
            })
          });
          const mobileLayout = await section.locator(".equipment-section-layout").evaluate((layout) => ({
            copyBottom: layout.querySelector(".equipment-section-copy").getBoundingClientRect().bottom,
            figureTop: layout.querySelector("figure").getBoundingClientRect().top
          }));
          assert.ok(mobileLayout.figureTop >= mobileLayout.copyBottom, `${language}: ${heading} image below text on mobile`);
        }
        await testPage.setViewportSize({ width: 1280, height: 720 });
        await testPage.goto(`${origin}${prefix}/skate-profiling/`);
        const decimal = language === "en" ? "." : ",";
        const profileSeriesText = [1.83, 2.74, 3.66, 4.57].map((value) => value.toFixed(2).replace(".", decimal)).join("–");
        assert.ok((await testPage.locator(`.profile-directory[data-profile-locale="${language}"]`).innerText())
          .includes(`${profileSeriesText} m (6–9–12–15 ft)`), `${language}: metric profile series`);
        await testPage.goto(`${origin}${prefix}/5-8-vs-1-2-skate-sharpening/`);
        const hollowTitle = await testPage.title();
        assert.ok(hollowTitle.includes(`15${decimal}9 mm (5/8"`) && hollowTitle.includes(`12${decimal}7 mm (1/2"`),
          `${language}: metric-first hollow metadata`);
        await testPage.goto(`${origin}${prefix}/skate-profiling/`);
        const calculatorNav = testPage.locator(".site-header nav a").getByText(calculatorLabels[language], { exact: true });
        assert.equal(await calculatorNav.evaluate((node) => getComputedStyle(node, "::before").animationName),
          "calculator-highlight", `${language}: highlighted calculator navigation`);
        await calculatorNav.click();
        assert.equal(new URL(testPage.url()).pathname + new URL(testPage.url()).hash, `${prefix}/#calculators`);
        const section = testPage.locator("#calculators");
        assert.ok(await section.isVisible(), `${language}: calculator section visible`);
        const sectionPaths = await section.locator("a").evaluateAll((nodes) => nodes.map((node) => new URL(node.href).pathname));
        for (const slug of ["flex-calculator", "stick-length-calculator", "skate-profiling"]) {
          assert.ok(sectionPaths.includes(`${prefix}/${slug}/`), `${language}: ${slug} link`);
        }
        const heroLink = testPage.locator(".hero-home .button-secondary");
        assert.equal((await heroLink.innerText()).trim(), `${lengthHeroLabels[language]} →`, `${language}: length CTA`);
        assert.equal(await heroLink.evaluate((node) => new URL(node.href).pathname), `${prefix}/stick-length-calculator/`, `${language}: length CTA destination`);
        const sponsorHeading = testPage.locator(".sponsor-panel-heading");
        assert.equal((await sponsorHeading.innerText()).trim(), advertiserCopy[language][0], `${language}: advertiser heading`);
        const banners = testPage.locator(".home-training-banner .sponsor-ad");
        assert.equal(await banners.count(), 2, `${language}: two sponsor banners`);
        const eaglesBanner = banners.nth(0);
        const banner = banners.nth(1);
        assert.ok(await banner.isVisible(), `${language}: training banner visible`);
        assert.ok(await banner.locator(".club-banner-copy").innerText().then((text) => text.includes(trainingBannerCopy[language][0])), `${language}: localized training details`);
        assert.ok(await banner.locator(".training-banner-cta").innerText().then((text) => text.includes(trainingBannerCopy[language][1])), `${language}: localized banner CTA`);
        assert.equal(await banner.getAttribute("href"), "/assets/swedehockey-elite-2027.png");
        assert.equal(await banner.getAttribute("target"), "_blank");
        assert.equal(await banner.getAttribute("rel"), "noopener noreferrer");
        const newTabNotice = (await banner.locator(".club-banner-new-tab").textContent()).trim();
        assert.ok(newTabNotice, `${language}: new-tab notice`);
        if (language === "de") assert.equal(newTabNotice, "(öffnet sich in einem neuen Tab)");
        if (language === "cs") assert.equal(newTabNotice, "(otevře se na nové kartě)");
        assert.ok(await banner.evaluate((node) => node.closest("section").previousElementSibling.id === "calculators"),
          `${language}: advertiser panel follows the calculators`);
        assert.ok(await eaglesBanner.isVisible(), `${language}: Eagles banner visible`);
        assert.equal(await eaglesBanner.getAttribute("href"), "https://www.gbgeagles.com/", `${language}: official Eagles website`);
        assert.equal(await eaglesBanner.getAttribute("target"), "_blank");
        assert.equal(await eaglesBanner.getAttribute("rel"), "noopener noreferrer");
        assert.ok((await eaglesBanner.locator(".club-banner-copy").innerText()).includes("Gothenburg Eagles"), `${language}: Eagles identity`);
        assert.ok((await eaglesBanner.locator(".club-banner-copy").innerText()).includes(advertiserCopy[language][1]), `${language}: translated Eagles details`);
        assert.ok((await eaglesBanner.locator(".training-banner-cta").innerText()).includes(advertiserCopy[language][2]), `${language}: translated Eagles CTA`);
        const eaglesLogo = eaglesBanner.locator(".club-banner-mark");
        assert.equal(await eaglesLogo.getAttribute("src"), "/assets/gothenburg-eagles-logo.png");
        await eaglesLogo.evaluate((image) => image.decode());
        const panelBorder = await testPage.locator(".sponsor-panel").evaluate((node) => getComputedStyle(node).borderTopWidth);
        assert.equal(panelBorder, "1px", `${language}: advertiser frame`);
        assert.equal(await testPage.locator(".sponsor-list").evaluate((node) => getComputedStyle(node).rowGap), "8px",
          `${language}: compact gap between advertisers`);
        assert.equal(await sponsorHeading.evaluate((node) => getComputedStyle(node).marginBottom), "8px",
          `${language}: compact heading spacing`);
        for (const width of [320, 390, 1280]) {
          await testPage.setViewportSize({ width, height: 900 });
          if (width <= 600) {
            const mobileHeader = await testPage.locator(".site-header").evaluate((header) => {
              const brand = header.querySelector(".brand").getBoundingClientRect();
              const language = header.querySelector(".language-picker").getBoundingClientRect();
              const navigation = header.querySelector("nav").getBoundingClientRect();
              return {
                display: getComputedStyle(header).display,
                brandLanguageTopDifference: Math.abs(brand.top - language.top),
                navigationBelowBrand: navigation.top >= brand.bottom
              };
            });
            assert.equal(mobileHeader.display, "grid", `${language} ${width}px: compact mobile header`);
            assert.ok(mobileHeader.brandLanguageTopDifference <= 1,
              `${language} ${width}px: brand and language picker share a row`);
            assert.ok(mobileHeader.navigationBelowBrand,
              `${language} ${width}px: navigation follows the brand row`);
            assert.ok(Number.parseFloat(await testPage.locator(".hero-home h1").evaluate((node) =>
              getComputedStyle(node).fontSize)) <= 40, `${language} ${width}px: hero title scales for mobile`);
          }
          const sectionPadding = await testPage.locator('body[data-page="home"] main > section:not(.hero-home)')
            .evaluateAll((nodes) => nodes.map((node) => {
              const style = getComputedStyle(node);
              return [style.paddingTop, style.paddingBottom];
            }));
          const expectedSectionPadding = width <= 720 ? "24px" : "28px";
          assert.ok(sectionPadding.length > 0
            && sectionPadding.every(([top, bottom]) => top === expectedSectionPadding && bottom === expectedSectionPadding),
          `${language} ${width}px: homepage sections share consistent vertical spacing`);
          assert.equal(await testPage.locator(".home-training-banner").evaluate((node) => getComputedStyle(node).marginTop),
            "0px", `${language} ${width}px: sponsor section has no extra top margin`);
          const heroBottom = await testPage.locator(".hero-home").evaluate((node) => node.getBoundingClientRect().bottom);
          const equipmentFlowTop = await testPage.locator(".equipment-flow-section").evaluate((node) => node.getBoundingClientRect().top);
          assert.equal(equipmentFlowTop - heroBottom, width <= 720 ? 16 : 20,
            `${language} ${width}px: equipment panel is separated from hero`);
          const swedeBox = await banner.boundingBox();
          const eaglesBox = await eaglesBanner.boundingBox();
          assert.ok(Math.abs(swedeBox.width - eaglesBox.width) < 1, `${language} ${width}px: advertiser banners have equal width`);
          if (width > 600) {
            assert.ok(Math.abs(swedeBox.height - eaglesBox.height) < 1, `${language} ${width}px: desktop advertiser banners have equal height`);
          } else {
            for (const [label, ad] of [["SwedeHockey", banner], ["Gothenburg Eagles", eaglesBanner]]) {
              assert.equal(await ad.evaluate((node) => getComputedStyle(node).overflow), "visible",
                `${language} ${width}px: ${label} mobile content is not clipped`);
              assert.ok(await ad.evaluate((node) => node.scrollHeight <= node.clientHeight),
                `${language} ${width}px: ${label} mobile card expands to its content`);
              const ctaBox = await ad.locator(".training-banner-cta").boundingBox();
              const adBox = await ad.boundingBox();
              assert.ok(ctaBox.y >= adBox.y && ctaBox.y + ctaBox.height <= adBox.y + adBox.height,
                `${language} ${width}px: ${label} mobile CTA is visible`);
            }
          }
          for (const [label, ad, box] of [["SwedeHockey", banner, swedeBox], ["Gothenburg Eagles", eaglesBanner, eaglesBox]]) {
            assert.ok(box.x >= 0 && box.x + box.width <= width, `${language} ${width}px: ${label} banner fits viewport`);
            assert.ok(await ad.evaluate((node) => node.scrollWidth <= node.clientWidth), `${language} ${width}px: ${label} banner content fits`);
          }
        }
        await testPage.setViewportSize({ width: 1280, height: 720 });
        for (const [slug, weights] of Object.entries({
          "best-stick-flex-by-weight": ["18–41 kg (40–90 lb)", "36–59 kg (80–130 lb)", "59–86 kg (130–190 lb)", "77–104 kg (170–230 lb)", "90+ kg (200+ lb)"],
          "flex-calculator": ["18–41 kg (40–90 lb)", "36–59 kg (80–130 lb)", "59–86 kg (130–190 lb)", "77–104 kg (170–230 lb)", "91+ kg (200+ lb)"]
        })) {
          await testPage.goto(`${origin}${prefix}/${slug}/`);
          const actual = await testPage.locator(".table-section tbody tr td:nth-child(2)").allTextContents();
          assert.deepEqual(actual.map((text) => text.trim()), weights, `${language}/${slug}: metric-first weights`);
        }
      }
      const svgName = `skate-hollow-5-8-inch-vs-1-2-inch${language === "en" ? "" : `-${language}`}.svg`;
      const svgResponse = await page.request.get(`${origin}/assets/${svgName}?v=2`);
      assert.equal(svgResponse.status(), 200, `${language}: hollow diagram`);
      const svgIssues = await page.evaluate((source) => {
        const svg = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
        svg.setAttribute("style", "position:absolute;visibility:hidden;width:960px;height:520px");
        document.body.append(svg);
        const boxes = [...svg.querySelectorAll("text")].map((text) => {
          const box = text.getBBox();
          return { text: text.textContent, x: box.x, y: box.y, right: box.x + box.width, bottom: box.y + box.height };
        });
        svg.remove();
        return boxes.flatMap((box, index) => {
          const issues = [];
          if (box.x < 0 || box.y < 0 || box.right > 960 || box.bottom > 520) issues.push(`outside: ${box.text}`);
          for (const other of boxes.slice(0, index)) {
            if (box.x < other.right && other.x < box.right && box.y < other.bottom && other.y < box.bottom) {
              issues.push(`overlap: ${other.text} / ${box.text}`);
            }
          }
          return issues;
        });
      }, await svgResponse.text());
      assert.deepEqual(svgIssues, [], `${language}: hollow diagram labels fit`);
    }
    await page.goto(`${origin}/sv/flex-calculator/`);
    await page.locator("#flex-weight").fill("75");
    await page.locator("#flex-form button[type=submit]").click();
    assert.match(await page.locator("#flex-calculation-breakdown").innerText(), /75 kg \(165,35 lb\)/);
    assert.match(await page.locator("#flex-calculation-breakdown ol li").first().innerText(), /75 kg \(165,3465 lb ÷ 2 = 82,67325 flex\)/);
    await page.locator("#flex-unit").selectOption("lb");
    await page.locator("#flex-weight").fill("150");
    await page.locator("#flex-form button[type=submit]").click();
    assert.match(await page.locator("#flex-calculation-breakdown").innerText(), /68,04 kg \(150 lb\)/);
    assert.match(await page.locator("#flex-calculation-breakdown ol li").first().innerText(), /68,04 kg \(150 lb ÷ 2 = 75 flex\)/);
    await page.goto(`${origin}/sv/skate-sharpening-guide/`);
    await page.locator("#skate-unit").selectOption("lb");
    await page.locator("#skate-weight").fill("150");
    await page.locator("#sharpening-form button[type=submit]").click();
    assert.match(await page.locator("#sharpening-calculation-breakdown").innerText(), /68,04 kg \(150 lb\)/);
    assert.match(await page.locator("#sharpening-calculation-breakdown").innerText(), /under 54,43 kg \(120 lb\).*över 95,25 kg \(210 lb\)/);
    const imageResponse = await page.request.get(`${origin}/assets/swedehockey-elite-2027.png`);
    assert.equal(imageResponse.status(), 200, "original invitation is available");
    assert.deepEqual(await imageResponse.body(), fs.readFileSync(path.join(__dirname, "assets", "swedehockey-elite-2027.png")), "served invitation is unchanged");
    await page.goto(`${origin}/sv/`);
    const [invitation] = await Promise.all([
      page.waitForEvent("popup"),
      page.locator(".training-banner").click()
    ]);
    await invitation.waitForLoadState();
    assert.equal(new URL(invitation.url()).pathname, "/assets/swedehockey-elite-2027.png", "banner opens the original invitation");
    await invitation.locator("img").waitFor();
    assert.deepEqual(await invitation.locator("img").evaluate((image) => [image.naturalWidth, image.naturalHeight]), [744, 1053], "full original image is displayed");
    await invitation.close();
    await page.mouse.move(0, 0);
    await page.goto(`${origin}/sv/`);
    const animatedLink = page.locator('.site-header nav a[href$="#calculators"]');
    const frames = await animatedLink.evaluate((node) => {
      const animations = node.getAnimations({ subtree: true });
      animations.forEach((animation) => animation.pause());
      return [0, 3000, 3500, 4000, 5000, 5500, 6000].map((time) => {
        animations.forEach((animation) => { animation.currentTime = time; });
        return {
          color: getComputedStyle(node).color,
          opacity: Number(getComputedStyle(node, "::after").opacity)
        };
      });
    });
    assert.deepEqual(frames.map((frame) => Math.round(frame.opacity * 10) / 10),
      [0, 0, 0.5, 1, 1, 0.5, 0], "calculator highlight follows the six-second loop");
    assert.equal(frames[0].color, frames[1].color, "original color holds for three seconds");
    assert.notEqual(frames[0].color, frames[3].color, "highlight changes the text color");
    assert.equal(frames[3].color, frames[4].color, "highlighted color holds for one second");
    assert.equal(frames[0].color, frames[6].color, "original color returns at the loop boundary");
    await animatedLink.hover();
    assert.equal(await animatedLink.evaluate((node) => getComputedStyle(node, "::after").animationName), "calculator-highlight",
      "calculator highlight continues while hovered");
    await page.mouse.move(0, 0);
    await page.keyboard.press("Tab");
    await animatedLink.focus();
    assert.equal(await animatedLink.evaluate((node) => node.matches(":focus-visible")), true);
    assert.equal(await animatedLink.evaluate((node) => getComputedStyle(node, "::after").animationName), "calculator-highlight",
      "calculator highlight continues with keyboard focus");
    const footer = page.locator(".site-footer");
    const footerHeight = await footer.evaluate((node) => node.getBoundingClientRect().height);
    assert.ok(footerHeight <= 70, `desktop footer is compact: ${footerHeight}px`);
    const footerTopGap = await footer.locator("div:first-child strong").evaluate((node) =>
      node.getBoundingClientRect().top - node.closest(".site-footer").getBoundingClientRect().top);
    assert.ok(footerTopGap <= 10, `space below the footer separator is compact: ${footerTopGap}px`);
    const bylineHeight = await page.locator(".page-editorial-byline").evaluate((node) => node.getBoundingClientRect().height);
    assert.ok(bylineHeight <= 40, `desktop editorial byline is compact: ${bylineHeight}px`);
    assert.equal(await footer.locator("[data-instagram-link]").evaluate((node) => getComputedStyle(node).borderStyle), "none",
      "Instagram footer link has no border");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${origin}/sv/`);
    const reducedMotionLink = page.locator('.site-header nav a[href$="#calculators"]');
    assert.equal(await reducedMotionLink.evaluate((node) => getComputedStyle(node, "::before").animationName), "none",
      "calculator navigation respects reduced motion");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const [language, firstSentence] of Object.entries(gabbeReviewCopy)) {
      const prefix = language === "en" ? "" : `/${language}`;
      const route = `${prefix}/${translations[language].sticksSlug}/`;
      for (const testPage of [page, noJsPage]) {
        await testPage.goto(`${origin}${route}`);
        const review = testPage.locator(".gabbe-review");
        assert.equal(await review.count(), 1, `${language}: one review`);
        assert.equal(await review.isVisible(), true, `${language}: review visible`);
        assert.ok((await review.locator("blockquote p").first().innerText()).includes(firstSentence),
          `${language}: localized review`);
        assert.equal(await review.locator("blockquote p").count(), 3, `${language}: complete review`);
        assert.equal(await review.locator(".gabbe-review-byline strong").innerText(), "Gabbe Sjöberg");
        assert.equal(await review.locator("time").getAttribute("datetime"), "2026-12-12");
        const facts = review.locator(".gabbe-review-facts");
        assert.equal(await facts.locator("h3").innerText(), gabbeReviewFacts[language][0]);
        assert.deepEqual(await facts.locator("li").allTextContents(), [
          `1 × TRUE Project X GLITCHFlex 40 · ${gabbeReviewFacts[language][1]} · P92`,
          `1 × TRUE HZRDUS SMOKEFlex 30 · ${gabbeReviewFacts[language][1]} · P92`,
          `1 × TRUE Catalyst NITROFlex 40 · ${gabbeReviewFacts[language][1]} · P92`,
          `1 × TRUE Project X STORMFlex 30 · ${gabbeReviewFacts[language][1]} · P92`,
          `1 × TRUE Project X STORMFlex 50 · ${gabbeReviewFacts[language][1]} · P92`
        ], `${language}: owned stick specifications`);
        const comment = review.locator(".gabbe-review-comment");
        assert.equal(await comment.locator("h3").innerText(), gabbeReviewComments[language]);
        assert.equal(await comment.locator("p").count(), 3);
        assert.match(await comment.locator("p").first().innerText(), /Nitro.*Storm/);
        assert.equal(await comment.locator("a").count(), 1);
        assert.equal(await comment.locator("a").evaluate((node) => new URL(node.href).pathname),
          `${prefix}/flex-calculator/`, `${language}: comment calculator link`);
        const badge = review.locator(".gabbe-review-mark");
        const productBadge = testPage.locator(".gabbe-owned .gabbe-approved-link").first();
        assert.equal(await badge.getAttribute("aria-label"), await productBadge.getAttribute("aria-label"), `${language}: badge label`);
        assert.equal(await badge.locator(".gabbe-approved-link-label").innerText(),
          await productBadge.locator(".gabbe-approved-link-label").innerText(), `${language}: badge caption`);
        assert.equal(await badge.evaluate((node) => new URL(node.href).pathname + new URL(node.href).hash),
          `${prefix}/about-site/#about-gabriel`, `${language}: badge link`);
        await badge.scrollIntoViewIfNeeded();
        await testPage.waitForFunction(() => {
          const image = document.querySelector(".gabbe-review .gabbe-approved-stamp");
          return image && image.complete && image.naturalWidth > 0;
        });
        assert.equal(await badge.locator("img").getAttribute("src"),
          await productBadge.locator("img").getAttribute("src"), `${language}: existing badge image`);
        assert.equal(await review.locator("h2").innerText(), "Gabbe Approved");
      }
    }
    await page.goto(`${origin}/sv/${translations.sv.sticksSlug}/`);
    assert.deepEqual(await page.locator(".gabbe-review blockquote p").allTextContents(), [
      "Jag tycker bäst om Glitch, för jag får bra puckkontroll och kan få iväg snabba skott.",
      "Min andra favorit är Smoke, och det är av samma anledning. Jag gillar den för att jag får bra puckkontroll och snabba skott med den också.",
      "Jag tror att det är för att båda är low kick-klubbor och att de passar mig och mitt sätt att spela."
    ]);
    assert.deepEqual(await page.locator(".gabbe-review-comment p").allTextContents(), [
      "Jag upplever att Nitro och Storm har lite mer avancerade flexprofiler, och Gabbe har inte riktigt blivit kompis med dem än.",
      "Klubban med flex 50 var ett felköp från tiden innan jag hade fått kläm på vad flex innebär – och långt innan jag skapade flexkalkylatorn. Gör inte samma misstag – använd flexkalkylatorn!",
      "Jag tror att det också handlar om att vi fortfarande lär oss hur de olika klubborna fungerar och vad som passar Gabbes sätt att spela."
    ]);
    assert.equal(await page.locator(".gabbe-review-comment a").innerText(), "flexkalkylatorn");
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 812 });
      const layout = await page.locator(".gabbe-review-card").evaluate((node) => {
        const rect = node.getBoundingClientRect();
        return { left: rect.left, right: rect.right, scrollWidth: node.scrollWidth, clientWidth: node.clientWidth };
      });
      assert.ok(layout.left >= 0 && layout.right <= width && layout.scrollWidth <= layout.clientWidth,
        `${width}px: review fits the viewport`);
      const badgeStyles = await page.locator(".gabbe-approved-link").evaluateAll((links) => links.map((link) => {
        const image = link.querySelector("img").getBoundingClientRect();
        const label = getComputedStyle(link.querySelector(".gabbe-approved-link-label"));
        return {
          width: image.width, height: image.height, color: label.color,
          fontSize: label.fontSize, fontWeight: label.fontWeight, lineHeight: label.lineHeight,
          textDecoration: label.textDecorationLine, textAlign: label.textAlign
        };
      }));
      assert.ok(badgeStyles.length > 1, `${width}px: multiple badges`);
      assert.ok(badgeStyles.every((style) => JSON.stringify(style) === JSON.stringify(badgeStyles[0])),
        `${width}px: badges and captions look the same`);
      assert.equal(badgeStyles[0].width, 96, `${width}px: badge width`);
      assert.equal(badgeStyles[0].height, 96, `${width}px: badge height`);
    }
    await page.goto(`${origin}/sv/about-site/`);
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 812 });
      const size = await page.locator(".gabbe-about-badge").evaluate((image) => {
        const rect = image.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      });
      assert.deepEqual(size, { width: 96, height: 96 }, `${width}px: about-page badge size`);
    }
    for (const language of ["sv", "de", "fr", "cs"]) {
      for (const width of [320, 375, 721, 768]) {
        await page.setViewportSize({ width, height: 812 });
        await page.goto(`${origin}/${language}/`);
        assert.ok(await page.locator(".site-header").evaluate((header) => header.scrollWidth <= header.clientWidth),
          `${language}: navigation fits at ${width}px`);
        assert.ok(await page.locator('.site-header nav a[href$="#calculators"]').evaluate((link) =>
          link.getBoundingClientRect().left >= 19), `${language}: highlight stays inside the viewport at ${width}px`);
      }
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    for (const language of Object.keys(lengthHeroLabels)) {
      const prefix = language === "en" ? "" : `/${language}`;
      await page.goto(`${origin}${prefix}/skate-sharpening-guide/`);
      assert.equal(
        await page.locator("main .related-guide-link a").getAttribute("href"),
        `${prefix}/rink-ice-temperature-skate-sharpening/`,
        `${language}: sharpening guide links to the ice temperature page`
      );
    }
    const assertAuthorLink = async (testPage, language) => {
      const prefix = language === "en" ? "" : `/${language}`;
      const author = testPage.locator(".page-editorial-byline a").filter({ hasText: "Martin Sjöberg" });
      assert.equal(await author.count(), 1, `${language}: author link`);
      assert.equal(await author.getAttribute("href"), `${prefix}/about-site/#om-martin`, `${language}: author destination`);
    };
    const assertAuthorDestination = async (testPage, language) => {
      const prefix = language === "en" ? "" : `/${language}`;
      await testPage.goto(`${origin}${prefix}/flex-calculator/`);
      await assertAuthorLink(testPage, language);
      await testPage.locator(".page-editorial-byline a").filter({ hasText: "Martin Sjöberg" }).click();
      assert.equal(new URL(testPage.url()).pathname + new URL(testPage.url()).hash, `${prefix}/about-site/#om-martin`);
      assert.ok(await testPage.locator("#om-martin").isVisible(), `${language}: author heading visible`);
      assert.equal(await testPage.locator("[data-language]").inputValue(), language, `${language}: author page language`);
    };
    const assertMartinPortrait = async (testPage, language) => {
      const portrait = testPage.locator(".martin-portrait");
      const gabbe = testPage.locator(".gabbe-portrait");
      assert.equal(await portrait.count(), 1, `${language}: Martin portrait`);
      assert.equal(await portrait.getAttribute("alt"), portraitDescriptions[language][0], `${language}: Martin portrait description`);
      assert.equal(await gabbe.getAttribute("alt"), portraitDescriptions[language][1], `${language}: Gabbe portrait description`);
      assert.equal(await portrait.getAttribute("src"), "../assets/martin-portrait.jpg", `${language}: Martin portrait source`);
      await portrait.evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
      await testPage.waitForFunction(() => document.querySelector(".martin-portrait").naturalWidth > 0);
      const martinBox = await portrait.boundingBox();
      const gabbeBox = await gabbe.boundingBox();
      const headingBox = await testPage.locator(".martin-profile h2").boundingBox();
      assert.ok(martinBox.x > headingBox.x, `${language}: Martin portrait beside heading`);
      assert.ok(Math.abs(martinBox.width - gabbeBox.width) < 1 && Math.abs(martinBox.height - gabbeBox.height) < 1,
        `${language}: portraits have matching dimensions`);
      assert.equal(await portrait.evaluate((element) => getComputedStyle(element).borderRadius),
        await gabbe.evaluate((element) => getComputedStyle(element).borderRadius), `${language}: matching portrait corners`);
    };
    const assertClubBanners = async (testPage, language) => {
      const banners = testPage.locator(".club-banner");
      assert.equal(await banners.count(), 2, `${language}: two club banners`);
      const club = banners.nth(0);
      const team = banners.nth(1);
      assert.equal(await club.getAttribute("href"), "http://www.stenungsundshockey.se/", `${language}: club banner destination`);
      assert.equal(await team.getAttribute("href"), "https://www.stenungsundshockey.se/start/?ID=474352", `${language}: team banner destination`);
      for (const banner of [club, team]) {
        assert.equal(await banner.getAttribute("target"), "_blank", `${language}: new tab`);
        assert.equal(await banner.getAttribute("rel"), "noopener noreferrer", `${language}: safe external link`);
        assert.ok((await banner.locator(".club-banner-new-tab").textContent()).trim(), `${language}: new-tab notice`);
      }
      assert.equal(await team.locator("strong").textContent(), "Stenungsund Hockey Team 2015");
      const logos = team.locator(".club-banner-logos img");
      assert.deepEqual(await logos.evaluateAll((images) => images.map((image) => [image.getAttribute("src"), image.getAttribute("alt")])),
        [["../assets/stenungsunds-hockey-logo.png", ""], ["../assets/stenungsund-team-2015.svg", ""]], `${language}: team logos`);
      await team.evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
      await testPage.waitForFunction(() => [...document.querySelectorAll(".club-banner img")].every((image) => image.complete && image.naturalWidth > 0));
      for (const width of [320, 375, 600, 1280]) {
        await testPage.setViewportSize({ width, height: 900 });
        const clubBox = await club.boundingBox();
        const teamBox = await team.boundingBox();
        const firstLogo = await logos.nth(0).boundingBox();
        const secondLogo = await logos.nth(1).boundingBox();
        assert.ok(Math.abs(clubBox.width - teamBox.width) < 1 && Math.abs(clubBox.height - teamBox.height) < 1,
          `${language} ${width}px: matching banner dimensions`);
        assert.ok(firstLogo.x + firstLogo.width <= secondLogo.x && Math.abs(firstLogo.y - secondLogo.y) < 1,
          `${language} ${width}px: side-by-side logos`);
        assert.ok(teamBox.x + teamBox.width <= width, `${language} ${width}px: banner fits viewport`);
        assert.ok(await team.locator(".club-banner-copy").evaluate((element) => element.scrollWidth <= element.clientWidth),
          `${language} ${width}px: team copy fits`);
        assert.equal(await club.locator("strong").evaluate((element) => getComputedStyle(element).fontSize),
          await team.locator("strong").evaluate((element) => getComputedStyle(element).fontSize), `${language}: matching typography`);
      }
      await testPage.setViewportSize({ width: 1280, height: 720 });
    };
    const profileSource = fs.readFileSync(path.join(__dirname, "skate-profiling", "index.html"), "utf8");
    await noJsPage.setContent(profileSource);
    const profileStructure = await noJsPage.evaluate(() => {
      const describe = (selector) => {
        const section = document.querySelector(selector);
        return {
          headings: [...section.querySelectorAll("h2, h3")].map((heading) => [heading.tagName, heading.id]),
          links: [...section.querySelectorAll("a")].map((link) => link.getAttribute("href")),
          tables: [...section.querySelectorAll("table")].map((table) => table.rows.length),
          lists: [...section.querySelectorAll("ol, ul")].map((list) => list.children.length),
          details: section.querySelectorAll("details").length
        };
      };
      return {
        en: describe('.profiling-reference[data-profile-locale="en"]'),
        cs: describe('.profiling-reference[data-profile-locale="cs"]'),
        swedishExtra: describe(".elite-guide[data-swedish-content]"),
        czechExtra: describe('.elite-guide[data-profile-locale="cs"]'),
        directoryEn: [...document.querySelectorAll('.profile-directory[data-profile-locale="en"] tbody strong')].map((item) => item.textContent),
        directoryCs: [...document.querySelectorAll('.profile-directory[data-profile-locale="cs"] tbody strong')].map((item) => item.textContent)
      };
    });
    assert.deepEqual(profileStructure.cs, profileStructure.en, "Czech profile guide retains sections, links, tables and FAQs");
    assert.deepEqual(profileStructure.czechExtra, profileStructure.swedishExtra, "Czech profile guide retains the Swedish extra section");
    assert.deepEqual(profileStructure.directoryCs, profileStructure.directoryEn, "Czech profile directory retains all profiles");
    for (const source of [
      "Side view of tighter and longer skate blade rockers",
      "Blade showing toe, middle and heel profile zones",
      "Comparison of blade pitch and resulting fore or heel weight balance",
      "Comparison of longitudinal profile, crosswise hollow and blade pitch"
    ]) assert.notEqual(translateText(source, "cs", "profiling"), source, `Czech profile diagram label: ${source}`);
    const czechErrors = [];
    page.on("pageerror", (error) => czechErrors.push(error.message));
    const prepareCzechCalculator = async (slug) => {
      await page.goto(`${origin}/cs/${slug}/`);
      assert.equal(await page.locator("[data-language]").inputValue(), "cs");
    };
    const assertCzechBreakdown = async (kind) => {
      const report = await page.locator(`#${kind}-calculation-breakdown`).innerText();
      assert.match(report, /Jak se doporučení počítá/);
      assert.match(report, /Použité údaje/);
      assert.match(report, /Nejistota/);
      assert.match(report, /Spolehlivost: nízká/);
      assert.doesNotMatch(report, /\b(?:undefined|NaN)\b/);
      return report;
    };
    const assertSameCalculation = async (kind, resultIds) => {
      const readResults = async (language) => {
        await page.evaluate((code) => { document.querySelector("[data-language]").value = code; }, language);
        await page.locator(`#${kind}-form button[type=submit]`).click();
        return (await Promise.all(resultIds.map((id) => page.locator(`#${id}`).innerText())))
          .map((result) => result.replace(/(\d),(\d)/g, "$1.$2"));
      };
      assert.deepEqual(await readResults("cs"), await readResults("en"), `${kind}: Czech calculation matches English`);
    };
    await prepareCzechCalculator("flex-calculator");
    await page.locator("#flex-age").selectOption("youth");
    await page.locator("#flex-form button[type=submit]").click();
    assert.match(await page.locator("#flex-message").innerText(), /Hokejka s flexem v tomto měkčím rozmezí.*hráči snadněji prohýbat/);
    let czechReport = await assertCzechBreakdown("flex");
    assert.match(czechReport, /Konečná délka hokejky: nezadáno/);
    assert.match(czechReport, /referenční délka je 152 cm/);
    await page.locator("#flex-age").selectOption("senior");
    await page.locator("#flex-skill").selectOption("beginner");
    await page.locator("#flex-length-cm").fill("149");
    await page.locator("#flex-form button[type=submit]").click();
    assert.match(await page.locator("#flex-message").innerText(), /naučit se ji prohýbat/);
    assert.match(await page.locator("#flex-length-message").innerText(), /4 body flexu/);
    czechReport = await assertCzechBreakdown("flex");
    assert.match(czechReport, /2,54/);
    assert.match(czechReport, /Úprava podle délky hokejky:.*\+4 body flexu/);
    await page.locator("#flex-length-cm").fill("151");
    await page.locator("#flex-form button[type=submit]").click();
    assert.match(await page.locator("#flex-length-message").innerText(), /1 bod flexu/);
    await page.locator("#flex-skill").selectOption("recreational");
    await page.locator("#flex-length-cm").fill("155");
    await page.locator("#flex-form button[type=submit]").click();
    assert.match(await page.locator("#flex-message").innerText(), /vyvážený výchozí flex/);
    assert.match(await page.locator("#flex-length-message").innerText(), /směrem k měkčí hokejce/);
    await page.locator("#flex-length-cm").fill("152");
    await page.locator("#flex-form button[type=submit]").click();
    assert.match(await page.locator("#flex-length-message").innerText(), /blíží referenčním/);
    await assertSameCalculation("flex", ["flex-number", "flex-range"]);

    await prepareCzechCalculator("stick-length-calculator");
    await page.locator("#length-skates").selectOption("off");
    await page.locator("#length-position").selectOption("defense");
    await page.locator("#length-form button[type=submit]").click();
    assert.match(await page.locator("#length-message").innerText(), /vypichování puku/);
    assert.match(await page.locator("#length-flex-note").innerText(), /Konečná délka ovlivňuje flex/);
    czechReport = await assertCzechBreakdown("length");
    assert.match(czechReport, /Post: Obránce/);
    assert.match(czechReport, /Úprava bez bruslí: −3,8 cm \(−1,5 palce\)/);
    assert.match(czechReport, /Úprava podle postu: \+5,1 cm \(\+2 palce\)/);
    assert.doesNotMatch(czechReport, /178–25,4 cm/);
    await assertSameCalculation("length", ["length-number", "length-range"]);
    await page.evaluate(() => { document.querySelector("[data-language]").value = "cs"; });
    await page.locator("#length-position").selectOption("goalie");
    await page.locator("#length-form button[type=submit]").click();
    assert.match(await page.locator("#length-message").innerText(), /přirozený bruslařský postoj/);
    assert.match(await page.locator("#length-calculation-breakdown").innerText(), /Úprava podle postu: −25,4 mm \(−1 palec\)/);

    await prepareCzechCalculator("skate-sharpening-guide");
    await page.locator("#skate-weight").fill("90");
    await page.locator("#skate-level").selectOption("competitive");
    await page.locator("#ice-condition").selectOption("soft");
    await page.locator("#skate-preference").selectOption("grip");
    await page.locator("#sharpening-form button[type=submit]").click();
    assert.match(await page.locator("#hollow-number").innerText(), /3\/8/);
    assert.match(await page.locator("#hollow-message").innerText(), /hlubší žlábek/);
    czechReport = await assertCzechBreakdown("sharpening");
    assert.match(czechReport, /Led: Měkký \/ pomalý led/);
    assert.match(czechReport, /Omezení na 9,5–22,2 mm \(3\/8–7\/8 palce\)/);
    assert.match(czechReport, /min\(0,875; max\(0,375;/);
    await page.locator("#skate-level").selectOption("recreational");
    await page.locator("#ice-condition").selectOption("mixed");
    await page.locator("#skate-preference").selectOption("balanced");
    await page.locator("#sharpening-form button[type=submit]").click();
    assert.match(await page.locator("#hollow-number").innerText(), /5\/8/);
    assert.match(await page.locator("#hollow-message").innerText(), /výchozí srovnávací bod/);
    assert.match(await page.locator("#sharpening-calculation-breakdown").innerText(), /Preference: Vyvážený záběr a skluz/);
    await assertSameCalculation("sharpening", ["hollow-number", "hollow-range"]);
    await page.evaluate(() => { document.querySelector("[data-language]").value = "cs"; });
    await page.locator("#skate-weight").fill("40");
    await page.locator("#skate-level").selectOption("beginner");
    await page.locator("#ice-condition").selectOption("hard");
    await page.locator("#skate-preference").selectOption("glide");
    await page.locator("#sharpening-form button[type=submit]").click();
    assert.match(await page.locator("#hollow-number").innerText(), /7\/8/);
    assert.match(await page.locator("#hollow-message").innerText(), /mělčí žlábek/);
    for (const slug of pageSlugs) {
      const localizedSlug = slug === "klubbor" ? translations.cs.sticksSlug : slug;
      const route = `/cs/${localizedSlug}${localizedSlug ? "/" : ""}`;
      for (const testPage of [page, noJsPage]) {
        const response = await testPage.goto(`${origin}${route}`);
        assert.equal(response.status(), 200, `Czech ${route}: response`);
        assert.equal(await testPage.locator("html").getAttribute("lang"), "cs", `Czech ${route}: html language`);
        assert.equal(await testPage.locator("[data-language]").inputValue(), "cs", `Czech ${route}: selected language`);
        assert.deepEqual(await testPage.locator(".site-header nav a").allTextContents(),
          navigationLabels.cs, `Czech ${route}: navigation`);
        assert.deepEqual(await testPage.locator(".site-footer [data-footer-nav] a").evaluateAll((nodes) =>
          nodes.map((node) => new URL(node.href).pathname + new URL(node.href).hash)),
        menuRoutes("/cs"), `Czech ${route}: footer routes`);
        assert.equal(await testPage.locator('link[rel="alternate"][hreflang="cs"]').count(), 1, `Czech ${route}: hreflang`);
        assert.equal(await testPage.locator('link[rel="canonical"]').getAttribute("href"),
          `https://hockeytools.org${route}`, `Czech ${route}: canonical`);
        const schema = JSON.parse(await testPage.locator('script[type="application/ld+json"]').textContent());
        const webPage = schema["@graph"].find((item) => item["@type"] === "WebPage");
        const title = await testPage.title();
        const description = await testPage.locator('meta[name="description"]').getAttribute("content");
        assert.equal(webPage.inLanguage, "cs", `Czech ${route}: structured data`);
        assert.equal(webPage.name, title, `Czech ${route}: structured title`);
        assert.equal(webPage.description, description, `Czech ${route}: structured description`);
        assert.equal(await testPage.locator('meta[property="og:title"]').getAttribute("content"), title, `Czech ${route}: Open Graph title`);
        assert.equal(await testPage.locator('meta[property="og:description"]').getAttribute("content"), description, `Czech ${route}: Open Graph description`);
        assert.equal(await testPage.locator("main h1:visible").count(), 1, `Czech ${route}: visible H1`);
        const internalLinks = await testPage.locator("main a[href]").evaluateAll((nodes) =>
          nodes.filter((node) => node.origin === location.origin && node.pathname.startsWith("/cs/")).map((node) => node.pathname));
        for (const target of internalLinks) {
          assert.ok(fs.existsSync(path.join(root, target, "index.html")), `Czech ${route}: missing link target ${target}`);
        }
        const ctaLabels = await testPage.locator("main a.button:visible, main a.retailer-placeholder:visible, main button:visible, main .text-link:visible").allTextContents();
        for (const label of ctaLabels) {
          const words = label.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu) || [];
          assert.ok(words.length > 0 && words.length <= 8, `Czech ${route}: CTA exceeds eight words: ${label}`);
        }
        if (slug !== "about-site") await assertAuthorLink(testPage, "cs");
        if (slug === "about-site") {
          await assertMartinPortrait(testPage, "cs");
          await assertClubBanners(testPage, "cs");
        }
      }
    }
    for (const testPage of [page, noJsPage]) {
      await assertAuthorDestination(testPage, "cs");
      await testPage.goto(`${origin}/cs/`);
      assert.match(await testPage.locator("main").innerText(), /podle hmotnosti, věku a herního stylu/);
      assert.equal((await testPage.locator("main .text-link").last().innerText()).trim(), "Porovnat poloměry žlábku →");
      assert.match(await testPage.locator("main a.button").last().innerText(), /Poznejte náš přístup a autory/);
      await testPage.goto(`${origin}/cs/hockey-parents/`);
      assert.equal(await testPage.locator("main h1").innerText(), "Dětská hokejová výstroj: průvodce pro rodiče");
      assert.match(await testPage.locator("main").innerText(), /V mládežnickém hokeji, například v přípravce/);
      assert.equal(await testPage.locator('main p a[href="/cs/youth-hockey-stick-sizing-guide/"]').count(), 1);
      assert.match(await testPage.locator("main h2").last().innerText(), /Související průvodci a nástroje/);
      await testPage.goto(`${origin}/cs/flex-calculator/`);
      assert.ok(await testPage.locator("[data-czech-content]").isVisible(), "Czech flex guide is visible without JavaScript");
      assert.match(await testPage.locator("#flex-form button[type=submit]").innerText(), /Vypočítat výchozí flex/);
      assert.equal(await testPage.locator("#flex-unit").getAttribute("aria-label"), "Jednotka hmotnosti");
      assert.match(await testPage.locator("[data-flex-concept-image]").getAttribute("alt"), /hokejky/);
      assert.deepEqual(await testPage.locator("#flex-style option").allTextContents(),
        ["Rychlé uvolnění střely a střela zápěstím", "Silová střela", "Kontrola puku a přihrávky", "Vyvážený herní styl"]);
      assert.match(await testPage.locator("main").textContent(), /při kterém dokážete hokejku pohodlně prohnout/);
      await testPage.goto(`${origin}/cs/skate-sharpening-guide/`);
      assert.ok(await testPage.locator("[data-czech-content]").isVisible(), "Czech sharpening guide is visible without JavaScript");
      assert.match(await testPage.locator("#sharpening-form button[type=submit]").innerText(), /Zjistit výchozí žlábek/);
      assert.match(await testPage.locator("main").textContent(), /žlábek s nejbližším menším poloměrem/);
      assert.match(await testPage.locator("main").innerText(), /Poloměr můžete s brusičem probrat v milimetrech/);
      assert.equal(await testPage.locator('main p a[href="/cs/5-8-vs-1-2-skate-sharpening/"]').count(), 1);
      assert.deepEqual(await testPage.locator("#ice-condition option").allTextContents(),
        staticOptionLabels.sharpening.ice.cs, "Czech ice options");
      await testPage.goto(`${origin}/cs/skate-profiling/`);
      assert.equal(await testPage.locator("main h1").innerText(), "Profilace bruslí: profily hokejových nožů");
      assert.ok(await testPage.locator('.profiling-reference[data-profile-locale="cs"]').isVisible(), "Czech profiling reference is visible");
      assert.ok(await testPage.locator('.elite-guide[data-profile-locale="cs"]').isVisible(), "Czech profiling extra is visible");
    }
    await page.goto(`${origin}/cs/ccm-stick-flex-chart/`);
    await page.locator("[data-language]").selectOption("sv");
    await page.waitForURL(`${origin}/sv/ccm-stick-flex-chart/`);
    await page.locator("[data-language]").selectOption("cs");
    await page.waitForURL(`${origin}/cs/ccm-stick-flex-chart/`);
    await page.goto(`${origin}/404.html`);
    assert.equal(await page.locator("html").getAttribute("lang"), "cs", "404 remembers Czech");
    assert.equal(await page.locator("main h1").textContent(), "Stránka nebyla nalezena");
    assert.equal(await page.locator("[data-home-link]").getAttribute("href"), "/cs/");
    assert.deepEqual(await page.locator(".site-header nav a").allTextContents(), navigationLabels.cs);
    await page.setViewportSize({ width: 375, height: 812 });
    for (const slug of ["", "flex-calculator/", "skate-profiling/", "about-site/"]) {
      await page.goto(`${origin}/cs/${slug}`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
        `Czech ${slug || "home"}: fits mobile viewport`);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    assert.deepEqual(czechErrors, []);
    for (const language of ["en", "sv", "no", "da", "fi", "de", "fr"]) {
      const prefix = language === "en" ? "" : `/${language}`;
      const labels = breadcrumbs[language];
      const menuLabels = navigationLabels[language];
      const menuPaths = menuRoutes(prefix);
      let bannerCount = 0;
      for (const slug of pageSlugs) {
        const localizedSlug = slug === "klubbor" ? translations[language].sticksSlug : slug;
        await page.goto(`${origin}${prefix}/${localizedSlug}${localizedSlug ? "/" : ""}`);
        if (slug !== "about-site") await assertAuthorLink(page, language);
        const banners = page.locator("a.retailer-placeholder");
        bannerCount += await banners.count();
        for (const banner of await banners.all()) {
          assert.equal(await banner.getAttribute("target"), null, `${language}/${slug}: banner stays in the same tab`);
          assert.equal(await banner.evaluate((element) => new URL(element.href).pathname + new URL(element.href).hash),
            `${prefix}/about-site/#advertising`, `${language}/${slug}: banner destination`);
        }
        const footerLinks = page.locator(".site-footer [data-footer-nav] a");
        assert.deepEqual(await footerLinks.allTextContents(), menuLabels, `${language}/${slug}: footer labels`);
        assert.deepEqual(await footerLinks.evaluateAll((nodes) => nodes.map((node) => new URL(node.href).pathname + new URL(node.href).hash)), menuPaths, `${language}/${slug}: footer links`);
        assert.deepEqual(await page.locator(".site-header nav a").allTextContents(), menuLabels, `${language}/${slug}: header labels`);
        assert.equal(await page.locator(".site-footer a").count(), menuLabels.length + 1, `${language}/${slug}: footer contains only the menu and Instagram`);
        assert.equal(await page.locator('.site-footer [data-instagram-link]').getAttribute("href"), "https://www.instagram.com/msjoberg1/");
      }
      assert.ok(bannerCount > 0, `${language}: advertising banners found`);
      for (const testPage of [page, noJsPage]) {
        await assertAuthorDestination(testPage, language);
        await testPage.goto(`${origin}${prefix}/flex-calculator/`);
        await testPage.locator("a.retailer-placeholder").click();
        assert.equal(new URL(testPage.url()).pathname + new URL(testPage.url()).hash, `${prefix}/about-site/#advertising`);
        assert.equal(await testPage.locator("#advertising").count(), 1, `${language}: advertising anchor`);
        assert.ok(await testPage.locator("#advertising h2").isVisible(), `${language}: advertising section is visible`);
        assert.equal(await testPage.locator("[data-language]").inputValue(), language, `${language}: language preserved`);
        await assertMartinPortrait(testPage, language);
        await assertClubBanners(testPage, language);
      }
      const gabbeHeading = page.locator("#about-gabriel");
      const portrait = page.locator(".gabbe-portrait");
      assert.equal(await gabbeHeading.textContent(), gabbeHeadings[language], `${language}: Gabbe heading`);
      assert.ok(await portrait.getAttribute("alt"), `${language}: portrait description`);
      await portrait.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector(".gabbe-portrait").naturalWidth > 0);
      assert.ok((await portrait.boundingBox()).x > (await gabbeHeading.boundingBox()).x, `${language}: portrait beside heading`);
      assert.equal(await page.locator(".gabbe-team").count(), 0, `${language}: no duplicate club sentence`);
      const clubBanner = page.locator(".club-banner").first();
      const clubLogo = clubBanner.locator("img.club-banner-mark");
      assert.equal(await clubBanner.locator("strong").textContent(), clubCopy[language], `${language}: club banner text`);
      assert.equal(await clubLogo.getAttribute("alt"), "", `${language}: decorative club logo`);
      assert.equal(await clubLogo.getAttribute("src"), "../assets/stenungsunds-hockey-logo.png", `${language}: club logo source`);
      await clubLogo.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector(".club-banner-mark").naturalWidth > 0);
      assert.equal(await clubBanner.getAttribute("href"), "http://www.stenungsundshockey.se/", `${language}: club destination`);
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
      assert.ok(hollowSrc.endsWith(`skate-hollow-5-8-inch-vs-1-2-inch${language === "en" ? "" : `-${language}`}.svg?v=2`), `${language}: hollow diagram source`);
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
      for (const slug of ["ccm-stick-flex-chart", "bauer-stick-flex-chart", "true-stick-flex-chart", "warrior-stick-flex-chart", "skate-profiling", "about-site", "stick-guides"]) {
        await page.goto(`${origin}${prefix}/${slug}/`);
        assert.equal(await page.locator("[data-language]").inputValue(), language);
      }
      assert.equal(await page.locator(`#flex a[href="${prefix}/warrior-stick-flex-chart/"]`).count(), 1, `${language}: Warrior flex navigation`);
      if (language === "en") continue;
      await page.goto(`${origin}${prefix}/ccm-stick-flex-chart/`);
      assert.equal(await page.locator("main #brand-flex-guidance").count(), 1, `${language}: CCM manufacturer guidance`);
      assert.equal(await page.locator("main .faq details").count(), 3, `${language}: CCM FAQ`);
      await page.locator('main a[href*="true-stick-flex-chart"]').first().click();
      assert.equal(new URL(page.url()).pathname, `${prefix}/true-stick-flex-chart/`);
      assert.equal(await page.locator("[data-language]").inputValue(), language);
      assert.equal(await page.locator("main .faq details").count(), 3, `${language}: TRUE FAQ`);
      await page.locator('main a[href*="bauer-stick-flex-chart"]').first().click();
      assert.equal(new URL(page.url()).pathname, `${prefix}/bauer-stick-flex-chart/`);
      await page.locator('.site-footer [data-footer-nav] a[href$="/skate-guides/"]').click();
      assert.equal(new URL(page.url()).pathname, `${prefix}/skate-guides/`);
      await page.locator('main a[href*="skate-profiling"]').click();
      assert.equal(new URL(page.url()).pathname, `${prefix}/skate-profiling/`);
      assert.equal(await page.locator("[data-language]").inputValue(), language);
    }
    await page.setViewportSize({ width: 320, height: 800 });
    await noJsPage.setViewportSize({ width: 320, height: 800 });
    for (const language of Object.keys(lengthHeroLabels)) {
      const prefix = language === "en" ? "" : `/${language}`;
      for (const [slug, source] of Object.entries(brandGuideSources)) {
        await noJsPage.goto(`${origin}${prefix}/${slug}/`);
        assert.equal(await noJsPage.locator(".brand-flex-hero a").getAttribute("href"), source, `${language}/${slug}: manufacturer guide`);
        assert.equal(await noJsPage.locator("#brand-flex-guidance").count(), 1, `${language}/${slug}: manufacturer guidance without JavaScript`);
        assert.equal(await noJsPage.locator('[aria-labelledby="brand-model-table"] table').count(), 1, `${language}/${slug}: manufacturer model table`);
        assert.equal(await noJsPage.locator('[aria-labelledby="true-fitting-table"] tbody tr').count(), slug === "true-stick-flex-chart" ? 5 : 0,
          `${language}/${slug}: TRUE UFLEX source examples`);
        assert.ok(await noJsPage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
          `${language}/${slug}: fits mobile viewport without JavaScript`);
      }
    }
    for (const [slug, model, flexes] of [
      ["bauer-stick-flex-chart", "MYBAUER VAPOR FLYLITE Senior", "65, 70, 77, 87"],
      ["ccm-stick-flex-chart", "CCM JetSpeed FT8 Senior", "70, 75, 85"],
      ["true-stick-flex-chart", "TRUE HZRDUS 5X5 Senior", "65, 75, 85, 95"],
      ["warrior-stick-flex-chart", "Warrior Covert QR7 Pro Senior", "65, 75, 85"]
    ]) {
      await page.goto(`${origin}/sv/${slug}/`);
      const guide = await page.locator("main article").innerText();
      for (const expected of [model, flexes, "För unga spelare", "Hur vet jag om flexen är för styv?"]) {
        assert.ok(guide.includes(expected), `${slug}: ${expected}`);
      }
      const staticGuide = await (await page.request.get(`${origin}/sv/${slug}/`)).text();
      assert.ok(staticGuide.includes(model) && staticGuide.includes(flexes), `${slug}: model example without JavaScript`);
      const faqSchema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
        ["@graph"].find((item) => item["@type"] === "FAQPage");
      assert.equal(faqSchema.mainEntity[2].name, "Hur vet jag om flexen är för styv?", `${slug}: FAQ schema`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
        `${slug}: fits mobile viewport`);
      const table = page.locator('[aria-labelledby="brand-model-table"]');
      assert.ok(await table.evaluate((element) => element.scrollWidth > element.clientWidth), `${slug}: table scrolls on mobile`);
      assert.ok(await page.locator(".brand-flex-scroll-hint").first().isVisible(), `${slug}: mobile scroll hint`);
      await table.focus();
      assert.ok(await table.evaluate((element) => document.activeElement === element), `${slug}: table is keyboard focusable`);
      const source = page.locator(".brand-flex-hero a");
      assert.ok((await source.getAttribute("href")).startsWith("https://"), `${slug}: manufacturer guide link`);
      await source.focus();
      assert.ok(await source.evaluate((element) => document.activeElement === element), `${slug}: source link is keyboard focusable`);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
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
    const mobileMartinHeading = await page.locator(".martin-profile h2").boundingBox();
    const mobileMartinPortrait = await page.locator(".martin-portrait").boundingBox();
    assert.ok(mobileMartinPortrait.y >= mobileMartinHeading.y + mobileMartinHeading.height, "Martin portrait follows heading on mobile");
    assert.ok(mobileMartinPortrait.x + mobileMartinPortrait.width <= 375, "Martin portrait fits on mobile");
    assert.ok(Math.abs(mobileMartinPortrait.width - mobilePortrait.width) < 1 && Math.abs(mobileMartinPortrait.height - mobilePortrait.height) < 1,
      "mobile portraits have matching dimensions");
    const mobileBanner = await page.locator(".club-banner").first().boundingBox();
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
      navigationLabels.fi, "404 footer uses the selected language");
    assert.deepEqual(await page.locator(".site-header nav a").allTextContents(),
      navigationLabels.fi, "404 header matches the footer");
    assert.deepEqual(await page.locator(".site-footer [data-footer-nav] a").evaluateAll((nodes) => nodes.map((node) => new URL(node.href).pathname + new URL(node.href).hash)),
      menuRoutes("/fi"), "404 footer keeps the selected language");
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
