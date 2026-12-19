(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  if (typeof document !== "undefined") {
    document.querySelectorAll("[data-advertising-form]").forEach((form) => {
      const { user, domain, tld, subject } = form.dataset;
      if (!user || !domain || !tld || !subject) {
        throw new Error("Missing advertising contact configuration.");
      }
      const address = `${user}@${domain}.${tld}`;
      const contact = document.createElement("p");
      const emailLink = document.createElement("a");
      emailLink.href = `mailto:${address}?subject=${encodeURIComponent(subject)}`;
      emailLink.textContent = address;
      const gmailLink = document.createElement("a");
      gmailLink.textContent = "Gmail";
      gmailLink.target = "_blank";
      gmailLink.rel = "noopener noreferrer";
      const updateGmailLink = () => {
        const fields = new FormData(form);
        const body = ["company", "name", "email", "message"]
          .map((key) => fields.get(key)).filter(Boolean).join("\n\n");
        gmailLink.href = `https://mail.google.com/mail/?${new URLSearchParams({
          view: "cm", fs: "1", to: address, su: subject, body
        })}`;
      };
      updateGmailLink();
      form.addEventListener("input", updateGmailLink);
      contact.append(emailLink, " | ", gmailLink);
      form.after(contact);
      const status = document.createElement("p");
      status.className = "advertising-form-status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      form.appendChild(status);
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const { user, domain, tld, subject, success, error, loading } = form.dataset;

        const button = form.querySelector("button[type='submit']");
        status.textContent = "";
        status.className = "advertising-form-status";

        const payload = new FormData(form);
        payload.set("_subject", subject || "VIA HOCKEYTOOLS");
        payload.set("_template", "table");
        payload.set("_captcha", "false");
        if (button) {
          if (!form.dataset.buttonText) form.dataset.buttonText = button.textContent;
          button.disabled = true;
          button.textContent = loading || "Sending...";
        }

        try {
          const response = await fetch(`https://formsubmit.co/ajax/${user}@${domain}.${tld}`, {
            method: "POST",
            body: payload,
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(15000)
          });
          if (!response.ok) throw new Error(`Form submission failed: ${response.status}`);
          const result = await response.json();
          if (result?.success !== true && result?.success !== "true") {
            throw new Error("FormSubmit did not accept the message.");
          }
          status.textContent = success;
          status.className = "advertising-form-status success";
        } catch (submissionError) {
          console.error("Advertising form submission failed:", submissionError);
          status.textContent = error || "The message could not be sent. Please try again.";
          status.className = "advertising-form-status error";
        } finally {
          if (button) {
            button.disabled = false;
            button.textContent = form.dataset.buttonText || button.textContent;
          }
        }
      });
    });
  }

  const roundToFive = (value) => Math.max(5, Math.round(value / 5) * 5);
  const measurementMarker = "\uE000";
  const hockeyConversions = Object.freeze({ millimetersPerInch: 25.4, centimetersPerInch: 2.54, metersPerFoot: 0.3048, poundsPerKilogram: 2.20462 });
  const hollowMillimeters = Object.freeze({
    "1/8": 3.2, "3/8": 9.5, "7/16": 11.1, "1/2": 12.7, "9/16": 14.3,
    "5/8": 15.9, "11/16": 17.5, "3/4": 19.1, "7/8": 22.2, "1": 25.4
  });
  const metricSuffix = String.raw`(?:\s*\(\s*[\d.,\s–−-]+\s*(?:mm|cm|m)\s*\))?`;
  const inchNumber = String.raw`(?:\d+\/\d+|\d+(?:[.,]\d+)?)`;
  const inchUnit = String.raw`(?:"|″|inch(?:es)?|in\.?|tum(?:s)?|tomme(?:r)?|tuumaa?|zoll|pouces?|palec|palce|palců)`;

  const measurementValue = (value) => {
    const [numerator, denominator] = value.replace(",", ".").split("/");
    return denominator ? Number(numerator) / Number(denominator) : Number(numerator);
  };
  const metricNumber = (value, digits, code, fixed = false) => {
    const factor = 10 ** digits;
    const rounded = Math.round((value + Number.EPSILON * Math.max(1, Math.abs(value))) * factor) / factor;
    return new Intl.NumberFormat(code, {
      minimumFractionDigits: fixed ? digits : 0,
      maximumFractionDigits: digits,
      useGrouping: false
    }).format(rounded);
  };
  const formatHollowMetric = (value, code) => {
    const metric = hollowMillimeters[value] ?? measurementValue(value) * hockeyConversions.millimetersPerInch;
    return `${metricNumber(metric, 1, code)} mm`;
  };
  const formatInchRangeMetric = (imperial, code) => {
    const values = imperial.match(new RegExp(inchNumber, "g")) || [];
    const millimeters = values.every((value) => measurementValue(value) <= 1);
    const converted = imperial.replace(new RegExp(inchNumber, "g"), (value) => {
      const inches = measurementValue(value);
      return millimeters
        ? metricNumber(inches * hockeyConversions.millimetersPerInch, 1, code)
        : metricNumber(inches * hockeyConversions.centimetersPerInch, 1, code);
    }).replace(new RegExp(String.raw`\s*${inchUnit}$`, "i"), "").trim();
    return `${converted} ${millimeters ? "mm" : "cm"}`;
  };
  const formatFootMetric = (imperial, code) => {
    let converted = imperial.replace(/\d+(?:[.,]\d+)?/g, (value) =>
      metricNumber(measurementValue(value) * hockeyConversions.metersPerFoot, 2, code, true))
      .replace(/\s*(?:ft|feet|foot|stop(?:a|y)?)$/i, "").replace(/(?<=\d)-(?=\d)/g, "–").trim();
    if (metricNumber(1.1, 1, code).includes(",")) converted = converted.replace(/,\s+/g, "; ");
    return `${converted} m`;
  };
  const replaceMeasurements = (text, pattern, getMetric) => text.replace(pattern, (match, ...args) => {
    const groups = args[args.length - 1];
    return `${getMetric(groups.imperial)}${measurementMarker}${groups.imperial}${measurementMarker}`;
  });
  const weightValues = String.raw`\d+(?:[.,]\d+)?(?:\s*(?:[–−/-]|and|or|och|eller|og|tai|und|oder|et|ou|a|nebo)\s*\d+(?:[.,]\d+)?)*\+?`;
  const weightPattern = new RegExp(
    String.raw`(?<![\p{L}\p{N}.,])(?<first>${weightValues})\s*(?<firstUnit>kg|lbs?|pounds?)\b(?<suffix>:[a-z]+)?(?:\s*\(\s*(?<second>${weightValues})\s*(?<secondUnit>kg|lbs?|pounds?)\s*\))?`,
    "giu"
  );
  const formatWeightMeasurements = (text, code) => text.replace(weightPattern, (match, ...args) => {
    const { first, firstUnit, suffix = "", second, secondUnit } = args[args.length - 1];
    const firstIsMetric = firstUnit.toLowerCase() === "kg";
    if (second && (secondUnit.toLowerCase() === "kg") === firstIsMetric) return match;
    const convert = (values, factor) => {
      const digits = /[–−-]|\+/.test(values) ? 0 : 2;
      return values.replace(/\d+(?:[.,]\d+)?/g, (value) => metricNumber(measurementValue(value) * factor, digits, code));
    };
    const kg = firstIsMetric ? first : second || convert(first, 1 / hockeyConversions.poundsPerKilogram);
    const lb = firstIsMetric ? second || convert(first, hockeyConversions.poundsPerKilogram) : first;
    return `${kg} kg${suffix}${measurementMarker}${lb} lb${measurementMarker}`;
  });
  const formatHockeyMeasurements = (text, code, page) => {
    const suffix = String.raw`(?<existing>${metricSuffix})`;
    const metricFirst = new RegExp(
      String.raw`(?<metric>(?<![\w/])[+−±-]?\d+(?:[.,]\d+)?(?:\s*[–−-]\s*\d+(?:[.,]\d+)?)?\s*(?:mm|cm|m))\s*\(\s*(?<imperial>(?=[^()]*\d)(?=[^()]*(?:${inchUnit}(?![\p{L}])|(?:ft|feet|foot|stop(?:a|y)?)\b|['′’]))[^()]+?)\s*\)`,
      "gi"
    );
    const footSeries = new RegExp(
      String.raw`(?<imperial>(?<![\w\d])\d+(?:[.,]\d+)?(?:\s*(?:[-–/,]|and|or|och|eller|og|tai|und|oder|et|ou|a|nebo|à|bis)\s*\d+(?:[.,]\d+)?)+\s*(?:ft|feet|foot|stop(?:a|y)?)\b)(?!\uE000)${suffix}`,
      "gi"
    );
    const footInch = new RegExp(
      String.raw`(?<imperial>(?<![\w\d])\d+\s*['′’]\s*\d+(?:[.,]\d+)?\s*(?:"|″))${suffix}`,
      "gi"
    );
    const feet = new RegExp(
      String.raw`(?<imperial>(?<![\w\d])\d+(?:[.,]\d+)?\s*(?:(?:feet|foot|ft|stop(?:a|y)?)\b|[′’']))(?!\uE000)(?!\s*\d+\s*(?:"|″))${suffix}`,
      "gi"
    );
    const inchRange = new RegExp(
      String.raw`(?<imperial>(?<![\w/"″])[+−±-]?${inchNumber}(?:\s*[–−-]\s*${inchNumber})+\s*${inchUnit})(?!\uE000)(?![A-Za-z])${suffix}`,
      "gi"
    );
    const inchList = new RegExp(
      String.raw`(?<imperial>(?<![\w/"″])[+−±-]?${inchNumber}(?:\s*(?:,|and|or|och|eller|og|tai|und|oder|et|ou|a|nebo)\s*${inchNumber})+\s*${inchUnit})(?!\uE000)(?![A-Za-z])${suffix}`,
      "gi"
    );
    const inches = new RegExp(
      String.raw`(?<imperial>(?<![\w/"″])[+−±-]?${inchNumber}\s*${inchUnit})(?!\uE000)(?![A-Za-z])${suffix}`,
      "gi"
    );

    let formatted = formatWeightMeasurements(text, code);
    const applyUnmarked = (transform) => {
      formatted = formatted.split(measurementMarker).map((part, index) => index % 2 ? part : transform(part)).join(measurementMarker);
    };
    applyUnmarked((part) => part.replace(metricFirst, (_match, ...args) => {
      const { metric, imperial } = args[args.length - 1];
      return `${metric}${measurementMarker}${imperial.trim()}${measurementMarker}`;
    }));
    applyUnmarked((part) => replaceMeasurements(part, footSeries, (value) => formatFootMetric(value, code)));
    applyUnmarked((part) => replaceMeasurements(part, footInch, (value) => {
      const [, feetValue, inchesValue] = value.match(/(\d+)\s*['′’]\s*(\d+(?:[.,]\d+)?)/) || [];
      return `${metricNumber((Number(feetValue) * 12 + Number(inchesValue.replace(",", "."))) * hockeyConversions.centimetersPerInch, 1, code, true)} cm`;
    }));
    applyUnmarked((part) => replaceMeasurements(part, feet, (value) => formatFootMetric(value, code)));
    applyUnmarked((part) => replaceMeasurements(part, inchRange, (value) => formatInchRangeMetric(value, code)));
    applyUnmarked((part) => replaceMeasurements(part, inchList, (value) => formatInchRangeMetric(value, code)));
    applyUnmarked((part) => replaceMeasurements(part, inches, (value) => {
      const measurement = value.match(new RegExp(inchNumber))[0];
      const sign = value.match(/^[+−±-]/)?.[0] || "";
      return sign + (measurement.includes("/") || measurementValue(measurement) <= 1
        ? formatHollowMetric(measurement, code)
        : `${metricNumber(measurementValue(measurement) * hockeyConversions.centimetersPerInch, 1, code)} cm`);
    }));

    if (page === "sharpening") {
      const unmarkedRange = new RegExp(
        String.raw`(?<imperial>(?<![\w/])(?:1\/8|3\/8|7\/16|1\/2|9\/16|5\/8|11\/16|3\/4|7\/8)\s*[–−-]\s*(?:1\/8|3\/8|7\/16|1\/2|9\/16|5\/8|11\/16|3\/4|7\/8))(?![\d/])(?!\s*(?:${inchUnit}))${suffix}`,
        "gi"
      );
      const unmarkedHollows = new RegExp(
        String.raw`(?<imperial>(?<![\w/"″])[+−±-]?(?:1\/8|3\/8|7\/16|1\/2|9\/16|5\/8|11\/16|3\/4|7\/8)(?![\d/]))(?!\uE000)(?!\s*[–−-]\s*\d+\/\d+)(?!\s*(?:${inchUnit}))(?!\s*["″])${suffix}`,
        "gi"
      );
      applyUnmarked((part) => replaceMeasurements(part, unmarkedRange, (value) => formatInchRangeMetric(value, code))
        .replace(new RegExp(`${measurementMarker}([^${measurementMarker}]+)${measurementMarker}`, "g"), `${measurementMarker}$1"${measurementMarker}`));
      applyUnmarked((part) => replaceMeasurements(part, unmarkedHollows, (value) =>
        `${value.match(/^[+−±-]/)?.[0] || ""}${formatHollowMetric(value.match(new RegExp(inchNumber))[0], code)}`)
        .replace(new RegExp(`${measurementMarker}([^${measurementMarker}]+)${measurementMarker}`, "g"), `${measurementMarker}$1"${measurementMarker}`));
    }

    return formatted;
  };
  const formatHockeyMeasurementsAsText = (text, code, page) =>
    formatHockeyMeasurements(text, code, page).replace(
      new RegExp(`${measurementMarker}([^${measurementMarker}]+)${measurementMarker}`, "g"),
      " ($1)"
    );
  const clearFormattedMeasurements = (root) => {
    root.querySelectorAll("[data-hockey-measurement-output]").forEach((wrapper) => {
      const text = document.createTextNode(wrapper.__htMeasurementSource);
      if (wrapper.__htOriginal) text.__htOriginal = wrapper.__htOriginal;
      wrapper.replaceWith(text);
    });
  };
  const formatMeasurementsInElement = (root, code, page) => {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (
        node.textContent.trim() &&
        !node.parentElement.closest("script, style, select, [data-hockey-measurement-output], [data-no-measurement-format], [data-no-translate]")
      ) nodes.push(node);
    }
    nodes.forEach((node) => {
      const source = node.textContent;
      const formatted = formatHockeyMeasurements(source, code, page);
      if (!formatted.includes(measurementMarker)) return;
      const wrapper = document.createElement("span");
      wrapper.dataset.hockeyMeasurementOutput = "";
      wrapper.__htMeasurementSource = source;
      wrapper.__htOriginal = node.__htOriginal;
      const parts = formatted.split(measurementMarker);
      parts.forEach((part, index) => {
        if (index % 2 === 0) {
          if (part) wrapper.append(document.createTextNode(part));
        } else {
          const equivalent = document.createElement("span");
          equivalent.className = "metric-equivalent";
          equivalent.textContent = ` (${part})`;
          wrapper.append(equivalent);
        }
      });
      node.replaceWith(wrapper);
    });
  };
  const formatMeasurementMetadata = (code, page) => {
    document.title = formatHockeyMeasurementsAsText(document.title, code, page);
    document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]')
      .forEach((meta) => {
        meta.content = formatHockeyMeasurementsAsText(meta.content, code, page);
      });
    document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
      if (!script.__htOriginalJsonLd) script.__htOriginalJsonLd = script.textContent;
      const localizeMeasurements = (value) => {
        if (typeof value === "string") return formatHockeyMeasurementsAsText(value, code, page);
        if (Array.isArray(value)) return value.map(localizeMeasurements);
        if (value && typeof value === "object") {
          return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, localizeMeasurements(child)]));
        }
        return value;
      };
      script.textContent = JSON.stringify(localizeMeasurements(JSON.parse(script.__htOriginalJsonLd)));
    });
  };

  const translations = {
    cs: { language: "Jazyk", flex: "Flex hokejky", length: "Délka hokejky", skates: "Broušení bruslí", profiling: "Profilování bruslí", sticks: "Hokejky", sticksSlug: "hokejky", about: "O webu", recommended: "Vaše doporučení" },
    en: { language: "Language", flex: "Stick Flex", length: "Stick Length", skates: "Skate Sharpening", profiling: "Skate Profiling", sticks: "Sticks", sticksSlug: "sticks", about: "About the site", recommended: "Your recommendation" },
    sv: { language: "Språk", flex: "Klubbflex", length: "Klubblängd", skates: "Skridskoslipning", profiling: "Skridskoprofilering", sticks: "Klubbor", sticksSlug: "klubbor", about: "Om sajten", recommended: "Din rekommendation" },
    fr: { language: "Langue", flex: "Flex de crosse", length: "Longueur de crosse", skates: "Affûtage des patins", profiling: "Profilage des patins", sticks: "Crosses", sticksSlug: "crosses-de-hockey", about: "À propos du site", recommended: "Votre recommandation" },
    de: { language: "Sprache", flex: "Schläger-Flex", length: "Schlägerlänge", skates: "Schlittschuhschliff", profiling: "Schlittschuhprofilierung", sticks: "Schläger", sticksSlug: "schlaeger", about: "Über die Website", recommended: "Ihre Empfehlung" },
    no: { language: "Språk", flex: "Kølleflex", length: "Køllelengde", skates: "Skøytesliping", profiling: "Skøyteprofilering", sticks: "Hockeykøller", sticksSlug: "hockeykoller", about: "Om nettstedet", recommended: "Din anbefaling" },
    da: { language: "Sprog", flex: "Stavflex", length: "Stavlængde", skates: "Skøjteslibning", profiling: "Skøjteprofilering", sticks: "Hockeystave", sticksSlug: "hockeystave", about: "Om siden", recommended: "Din anbefaling" },
    fi: { language: "Kieli", flex: "Mailan flex", length: "Mailan pituus", skates: "Luistinten teroitus", profiling: "Luistimen profilointi", sticks: "Mailat", sticksSlug: "jaakiekkomailat", about: "Tietoa sivustosta", recommended: "Suosituksesi" }
  };
  const navigationLabels = {
    cs: ["Kalkulačky", "Hokejky", "Brusle", "Výstroj", "Pro koho?", "O webu"],
    en: ["Calculators", "Sticks", "Skates", "Equipment", "For whom?", "About the site"],
    sv: ["Kalkylatorer", "Klubbor", "Skridskor", "Hockeyutrustning", "För vem?", "Om sajten"],
    no: ["Kalkulatorer", "Køller", "Skøyter", "Hockeyutstyr", "For hvem?", "Om nettstedet"],
    da: ["Beregnere", "Stave", "Skøjter", "Hockeyudstyr", "For hvem?", "Om siden"],
    fi: ["Laskurit", "Mailat", "Luistimet", "Jääkiekkovarusteet", "Kenelle?", "Tietoa sivustosta"],
    de: ["Rechner", "Schläger", "Schlittschuhe", "Hockeyausrüstung", "Für wen?", "Über die Website"],
    fr: ["Calculateurs", "Crosses", "Patins", "Équipement de hockey", "Pour qui ?", "À propos du site"]
  };
  const primaryNavigationSlugs = ["calculators", "stick-guides", "skate-guides", "hockey-equipment", "for-players", "about-site"];
  const primaryNavigationPath = (language, slug) => {
    const prefix = language === "en" ? "" : `/${language}`;
    return slug === "calculators" ? `${prefix}/#calculators` : `${prefix}/${slug}/`;
  };
  const sharpeningBandLabels = {
    cs: "Navržené testovací rozmezí (±1/8 palce; nejde o interval spolehlivosti):",
    en: "Suggested test band (±1/8 in; not a confidence interval):",
    sv: "Föreslaget testintervall (±1/8 tum; inte ett konfidensintervall):",
    no: "Foreslått testområde (±1/8 tomme; ikke et konfidensintervall):",
    da: "Foreslået testinterval (±1/8 tomme; ikke et konfidensinterval):",
    fi: "Ehdotettu testialue (±1/8 tuumaa; ei luottamusväli):",
    de: "Vorgeschlagener Testbereich (±1/8 Zoll; kein Konfidenzintervall):",
    fr: "Plage d’essai suggérée (±1/8 pouce ; pas un intervalle de confiance) :"
  };

  const common = {
    sv: {
      "Hockey Tools": "Hockeyverktyg", "Language": "Språk", "Main navigation": "Huvudnavigation",
      "Stick Flex": "Klubbflex", "Stick Length": "Klubblängd", "Skate Sharpening": "Skridskoslipning", "Skate Profiling": "Skridskoprofilering",
      "English": "Engelska", "Svenska": "Svenska", "Français": "Franska", "Deutsch": "Tyska",
      "Independent educational tools for hockey players worldwide.": "Oberoende utbildningsverktyg för hockeyspelare över hela världen.",
      "Player weight": "Spelarens vikt", "Player height": "Spelarens längd", "Height": "Längd",
      "Age group": "Åldersgrupp", "Skill level": "Färdighetsnivå", "Playing style": "Spelstil",
      "Playing position": "Position", "Skates on or off?": "Skridskor på eller av?",
      "Ice conditions": "Isförhållanden", "Preference": "Preferens", "Beginner": "Nybörjare",
      "Adult recreational": "Motionsspelare", "Competitive": "Tävlingsspelare", "Elite": "Elitspelare",
      "Youth player": "Ungdomsspelare", "Youth (under 12)": "Ungdom (under 12)", "Junior (12–17)": "Junior (12–17)",
      "Senior (18+)": "Senior (18+)", "Forward": "Forward", "Defense": "Back", "Goalie / out player": "Målvakt / utespelare",
      "Quick release and snapshots": "Snabbt skott och direktskott", "Power shooter": "Kraftfull skytt",
      "Puck control and passing": "Puckkontroll och passningar", "Balanced all-around": "Balanserad spelstil",
      "Skates on": "Med skridskor", "Shoes / skates off": "Utan skor eller skridskor", "kg": "kg", "lb": "lb", "cm": "cm"
      ,"Final stick length (optional)": "Slutlig klubblängd (valfritt)"
      ,"Add the expected length after cutting to account for the change in effective stiffness.": "Lägg till den förväntade längden efter kapning för att ta hänsyn till ändringen i upplevd styvhet."
      ,"Check flex for this length →": "Kontrollera flexen för den här längden →"
    },
    fr: {
      "Hockey Tools": "Outils de hockey", "Language": "Langue", "Main navigation": "Navigation principale",
      "Stick Flex": "Flex de crosse", "Stick Length": "Longueur de crosse", "Skate Sharpening": "Affûtage des patins", "Skate Profiling": "Profilage des patins",
      "English": "Anglais", "Svenska": "Suédois", "Français": "Français", "Deutsch": "Allemand",
      "Independent educational tools for hockey players worldwide.": "Des outils éducatifs indépendants pour les hockeyeurs du monde entier.",
      "Player weight": "Poids du joueur", "Player height": "Taille du joueur", "Height": "Taille",
      "Age group": "Catégorie d’âge", "Skill level": "Niveau", "Playing style": "Style de jeu",
      "Playing position": "Position", "Skates on or off?": "Patins chaussés ou non ?",
      "Ice conditions": "Conditions de glace", "Preference": "Préférence", "Beginner": "Débutant",
      "Adult recreational": "Joueur adulte de loisir", "Competitive": "Joueur compétitif", "Elite": "Joueur de niveau élite",
      "Youth player": "Jeune joueur", "Youth (under 12)": "Jeunes (moins de 12 ans)", "Junior (12–17)": "Junior (12–17 ans)",
      "Senior (18+)": "Senior (18 ans et plus)", "Forward": "Attaquant", "Defense": "Défenseur", "Goalie / out player": "Gardien / joueur de champ",
      "Quick release and snapshots": "Tir rapide et instantané", "Power shooter": "Tireur puissant",
      "Puck control and passing": "Contrôle et passes", "Balanced all-around": "Style équilibré",
      "Skates on": "Avec les patins", "Shoes / skates off": "Sans chaussures ni patins", "kg": "kg", "lb": "lb", "cm": "cm"
      ,"Final stick length (optional)": "Longueur finale de la crosse (facultatif)"
      ,"Add the expected length after cutting to account for the change in effective stiffness.": "Ajoutez la longueur prévue après coupe pour tenir compte du changement de rigidité ressentie."
      ,"Check flex for this length →": "Vérifier le flex pour cette longueur →"
    },
    de: {
      "Hockey Tools": "Hockey-Werkzeuge", "Language": "Sprache", "Main navigation": "Hauptnavigation",
      "Stick Flex": "Schläger-Flex", "Stick Length": "Schlägerlänge", "Skate Sharpening": "Schlittschuhschliff", "Skate Profiling": "Schlittschuhprofilierung",
      "English": "Englisch", "Svenska": "Schwedisch", "Français": "Französisch", "Deutsch": "Deutsch",
      "Independent educational tools for hockey players worldwide.": "Unabhängige Ratgeber und Rechner für Hockeyspieler weltweit.",
      "Player weight": "Spielergewicht", "Player height": "Spielergröße", "Height": "Größe",
      "Age group": "Altersgruppe", "Skill level": "Spielniveau", "Playing style": "Spielstil",
      "Playing position": "Position", "Skates on or off?": "Schlittschuhe an oder aus?",
      "Ice conditions": "Eisbedingungen", "Preference": "Präferenz", "Beginner": "Anfänger",
      "Adult recreational": "Freizeitspieler", "Competitive": "Wettkampfspieler", "Elite": "Elite-Spieler",
      "Youth player": "Jugendspieler", "Youth (under 12)": "Jugend (unter 12)", "Junior (12–17)": "Junior (12–17)",
      "Senior (18+)": "Senior (18+)", "Forward": "Stürmer", "Defense": "Verteidiger", "Goalie / out player": "Torwart / Feldspieler",
      "Quick release and snapshots": "Schneller Release und Handgelenkschüsse", "Power shooter": "Kraftschütze",
      "Puck control and passing": "Puckkontrolle und Pässe", "Balanced all-around": "Ausgewogener Spielstil",
      "Skates on": "Mit Schlittschuhen", "Shoes / skates off": "Ohne Schuhe oder Schlittschuhe", "kg": "kg", "lb": "lb", "cm": "cm"
      ,"Final stick length (optional)": "Endgültige Schlägerlänge (optional)"
      ,"Add the expected length after cutting to account for the change in effective stiffness.": "Gib die erwartete Länge nach dem Kürzen ein, um die Änderung der gefühlten Steifigkeit zu berücksichtigen."
      ,"Check flex for this length →": "Flex für diese Länge prüfen →"
    },
    no: {
      "Hockey Tools": "Hockeyverktøy", "Language": "Språk", "Main navigation": "Hovednavigasjon",
      "Stick Flex": "Kølleflex", "Stick Length": "Køllelengde", "Skate Sharpening": "Skøytesliping", "Skate Profiling": "Skøyteprofilering",
      "English": "Engelsk", "Svenska": "Svensk", "Français": "Fransk", "Deutsch": "Tysk", "Norsk": "Norsk", "Dansk": "Dansk", "Suomi": "Finsk",
      "Independent educational tools for hockey players worldwide.": "Uavhengige læringsverktøy for hockeyspillere over hele verden.",
      "Player weight": "Spillerens vekt", "Player height": "Spillerens høyde", "Height": "Høyde",
      "Age group": "Aldersgruppe", "Skill level": "Ferdighetsnivå", "Playing style": "Spillestil",
      "Playing position": "Posisjon", "Skates on or off?": "Med eller uten skøyter?",
      "Ice conditions": "Isforhold", "Preference": "Preferanse", "Beginner": "Nybegynner",
      "Adult recreational": "Voksen mosjonist", "Competitive": "Konkurransespiller", "Elite": "Elitespiller",
      "Youth player": "Ungdomsspiller", "Youth (under 12)": "Ungdom (under 12)", "Junior (12–17)": "Junior (12–17)",
      "Senior (18+)": "Senior (18+)", "Forward": "Løper", "Defense": "Back", "Goalie / out player": "Målvakt / utespiller",
      "Quick release and snapshots": "Rask release og direkteskudd", "Power shooter": "Kraftskytter",
      "Puck control and passing": "Puckkontroll og pasninger", "Balanced all-around": "Balansert spillestil",
      "Skates on": "Med skøyter", "Shoes / skates off": "Uten sko eller skøyter", "kg": "kg", "lb": "lb", "cm": "cm"
    },
    da: {
      "Hockey Tools": "Hockeyværktøjer", "Language": "Sprog", "Main navigation": "Hovednavigation",
      "Stick Flex": "Stavflex", "Stick Length": "Stavlængde", "Skate Sharpening": "Skøjteslibning", "Skate Profiling": "Skøjteprofilering",
      "English": "Engelsk", "Svenska": "Svensk", "Français": "Fransk", "Deutsch": "Tysk", "Norsk": "Norsk", "Dansk": "Dansk", "Suomi": "Finsk",
      "Independent educational tools for hockey players worldwide.": "Uafhængige læringsværktøjer til hockeyspillere over hele verden.",
      "Player weight": "Spillerens vægt", "Player height": "Spillerens højde", "Height": "Højde",
      "Age group": "Aldersgruppe", "Skill level": "Færdighedsniveau", "Playing style": "Spillestil",
      "Playing position": "Position", "Skates on or off?": "Skøjter på eller af?",
      "Ice conditions": "Isforhold", "Preference": "Præference", "Beginner": "Begynder",
      "Adult recreational": "Voksen motionist", "Competitive": "Konkurrencespiller", "Elite": "Elitespiller",
      "Youth player": "Ungdomsspiller", "Youth (under 12)": "Ungdom (under 12)", "Junior (12–17)": "Junior (12–17)",
      "Senior (18+)": "Senior (18+)", "Forward": "Angriber", "Defense": "Forsvarer", "Goalie / out player": "Målmand / markspiller",
      "Quick release and snapshots": "Hurtigt release og håndledsskud", "Power shooter": "Kraftfuld skytte",
      "Puck control and passing": "Puckkontrol og afleveringer", "Balanced all-around": "Balanceret spillestil",
      "Skates on": "Med skøjter", "Shoes / skates off": "Uden sko eller skøjter", "kg": "kg", "lb": "lb", "cm": "cm"
    },
    fi: {
      "Hockey Tools": "Jääkiekon työkalut", "Language": "Kieli", "Main navigation": "Päänavigointi",
      "Stick Flex": "Mailan flex", "Stick Length": "Mailan pituus", "Skate Sharpening": "Luistinten teroitus", "Skate Profiling": "Luistimen profilointi",
      "English": "Englanti", "Svenska": "Ruotsi", "Français": "Ranska", "Deutsch": "Saksa", "Norsk": "Norja", "Dansk": "Tanska", "Suomi": "Suomi",
      "Independent educational tools for hockey players worldwide.": "Riippumattomia työkaluja jääkiekkoilijoille kaikkialla maailmassa.",
      "Player weight": "Pelaajan paino", "Player height": "Pelaajan pituus", "Height": "Pituus",
      "Age group": "Ikäryhmä", "Skill level": "Taitotaso", "Playing style": "Pelityyli",
      "Playing position": "Pelipaikka", "Skates on or off?": "Luistimet jalassa vai ilman?",
      "Ice conditions": "Jääolosuhteet", "Preference": "Toive", "Beginner": "Aloittelija",
      "Adult recreational": "Aikuinen harrastaja", "Competitive": "Kilpapelaaja", "Elite": "Huippupelaaja",
      "Youth player": "Nuori pelaaja", "Youth (under 12)": "Nuoret (alle 12)", "Junior (12–17)": "Juniorit (12–17)",
      "Senior (18+)": "Seniorit (18+)", "Forward": "Hyökkääjä", "Defense": "Puolustaja", "Goalie / out player": "Maalivahti / kenttäpelaaja",
      "Quick release and snapshots": "Nopea laukaisu ja suorat laukaukset", "Power shooter": "Voimakas laukoja",
      "Puck control and passing": "Kiekonhallinta ja syötöt", "Balanced all-around": "Tasapainoinen pelityyli",
      "Skates on": "Luistimet jalassa", "Shoes / skates off": "Ilman kenkiä tai luistimia", "kg": "kg", "lb": "lb", "cm": "cm"
    }
  };

  const pages = {
    home: {
      "Simple tools for better hockey gear decisions": ["Enkla verktyg för bättre hockeyutrustning", "Des outils simples pour mieux choisir son équipement", "Einfache Werkzeuge für bessere Ausrüstungsentscheidungen"],
      "Choose hockey gear with confidence.": ["Välj hockeyutrustning med trygghet.", "Choisissez votre équipement en toute confiance.", "Wähle deine Hockeyausrüstung mit Sicherheit."],
      "Free, practical calculators and guides for players, parents and coaches. Get a useful starting point in under a minute.": ["Gratis, praktiska kalkylatorer och guider för spelare, föräldrar och tränare. Få en bra utgångspunkt på mindre än en minut.", "Des calculateurs et guides pratiques gratuits pour joueurs, parents et entraîneurs. Obtenez un bon point de départ en moins d’une minute.", "Kostenlose, praktische Rechner und Ratgeber für Spieler, Eltern und Trainer. Erhalte in weniger als einer Minute einen guten Ausgangspunkt."],
      "Start with stick flex": ["Börja med klubbflex", "Commencer par le flex", "Mit Schläger-Flex beginnen"],
      "Three free tools": ["Tre kostnadsfria verktyg", "Trois outils gratuits", "Drei kostenlose Werkzeuge"],
      "Build a better setup": ["Bygg en bättre utrustning", "Améliorez votre équipement", "Baue eine bessere Ausrüstung"],
      "Made for every bench": ["För alla spelare", "Conçu pour tous les joueurs", "Für alle Spieler"],
      "Useful advice, not gear jargon.": ["Användbara råd, utan utrustningsjargong.", "Des conseils utiles, sans jargon.", "Nützliche Ratschläge statt Ausrüstungsjargon."],
      "Every result is a starting point. Comfort, confidence and ice time matter more than a perfect number. Test small changes and ask a qualified skate sharpener or coach when in doubt.": ["Alla resultat är en utgångspunkt. Komfort, trygghet och tid på isen är viktigare än ett perfekt tal. Testa små förändringar och fråga en kvalificerad skridskoslipare eller tränare om du är osäker.", "Chaque résultat est un point de départ. Le confort, la confiance et le temps passé sur la glace comptent plus qu’un chiffre parfait. Testez de petits changements et demandez conseil à un affûteur de patins qualifié ou à un entraîneur en cas de doute.", "Jedes Ergebnis ist ein Ausgangspunkt. Komfort, Selbstvertrauen und Zeit auf dem Eis sind wichtiger als eine perfekte Zahl. Teste kleine Änderungen und frage im Zweifel einen qualifizierten Schlittschuhschleifer oder Trainer."],
      "Youth players": ["Ungdomsspelare", "Jeunes joueurs", "Jugendspieler"], "Adult recreational players": ["Vuxna motionsspelare", "Joueurs adultes de loisir", "Erwachsene Freizeitspieler"],
      "Competitive players": ["Tävlingsspelare", "Joueurs compétitifs", "Wettkampfspieler"], "Parents": ["Föräldrar", "Parents", "Eltern"], "Hockey coaches": ["Hockeytränare", "Entraîneurs de hockey", "Hockeytrainer"],
      "Find a practical starting flex based on weight, position and playing style.": ["Hitta en praktisk startflex utifrån vikt, position och spelstil.", "Trouvez un flex de départ pratique selon le poids, la position et le style de jeu.", "Finde einen sinnvollen Start-Flex anhand von Gewicht, Position und Spielstil."],
      "Learn where your stick should reach in skates and in shoes.": ["Lär dig var klubban bör nå med skridskor och skor.", "Découvrez jusqu’où doit arriver votre crosse avec ou sans patins.", "Erfahre, wie hoch dein Schläger mit und ohne Schlittschuhe reichen sollte."],
      "Choose a starting hollow for grip, glide, weight and ice conditions.": ["Välj en startskålradie utifrån grepp, glid, vikt och isförhållanden.", "Choisissez un rayon de départ selon l’accroche, la glisse, le poids et la glace.", "Wähle einen Hohlschliff als Ausgangspunkt für Grip, Gleiten, Gewicht und Eisbedingungen."]
      ,"Understand the basics": ["Förstå grunderna", "Comprendre les bases", "Die Grundlagen verstehen"]
      ,"What each equipment adjustment changes": ["Vad varje utrustningsjustering påverkar", "Ce que change chaque réglage de l’équipement", "Was die einzelnen Ausrüstungseinstellungen verändern"]
      ,"These settings affect different parts of your equipment. Knowing which one you are changing makes advice easier to compare.": ["Inställningarna påverkar olika delar av utrustningen. När du vet vilken del du ändrar blir råd lättare att jämföra.", "Ces réglages concernent différentes parties de l’équipement. Savoir lequel vous modifiez permet de mieux comparer les conseils.", "Diese Einstellungen wirken sich auf unterschiedliche Ausrüstungsteile aus. Wenn du weißt, was du änderst, kannst du Empfehlungen besser vergleichen."]
      ,"Setting": ["Inställning", "Réglage", "Einstellung"]
      ,"What it changes": ["Vad den påverkar", "Ce qui change", "Was sich ändert"]
      ,"What it does not tell you": ["Vad den inte säger", "Ce qu’elle ne dit pas", "Was sie nicht aussagt"]
      ,"Start here": ["Börja här", "Commencer ici", "Hier starten"]
      ,"Stick flex": ["Klubbflex", "Flex de la crosse", "Schläger-Flex"]
      ,"How the shaft bends under load. The rating is a starting reference, but it does not capture every model’s bending and torsional behavior.": ["Hur skaftet böjs under belastning. Flexvärdet är en utgångspunkt, men fångar inte alla modellers böj- och vridbeteende.", "La flexion du manche sous charge. La valeur est un repère, mais ne décrit pas le comportement en flexion et en torsion de chaque modèle.", "Wie stark sich der Schaft unter Belastung biegt. Der Flexwert ist ein Anhaltspunkt, erfasst aber nicht das Biege- und Torsionsverhalten jedes Modells."]
      ,"It does not guarantee shot speed. Stick length and construction matter too.": ["Den garanterar inte skotthastighet. Klubbans längd och konstruktion spelar också roll.", "Elle ne garantit pas la vitesse de tir. La longueur et la construction de la crosse comptent aussi.", "Er garantiert keine Schussgeschwindigkeit. Schlägerlänge und Bauweise spielen ebenfalls eine Rolle."]
      ,"Flex calculator": ["Flexkalkylator", "Calculateur de flex", "Flex-Rechner"]
      ,"Stick length": ["Klubblängd", "Longueur de la crosse", "Schlägerlänge"]
      ,"Reach, leverage and where the blade meets the ice in your skating stance.": ["Räckvidd, hävstång och var bladet möter isen i din skridskoställning.", "La portée, le levier et le point de contact de la palette avec la glace en posture de patinage.", "Reichweite, Hebelwirkung und wo das Schlägerblatt in deiner Laufhaltung das Eis berührt."]
      ,"There is no single correct height for every position or player; cutting the shaft also changes its feel.": ["Det finns ingen rätt höjd för alla spelare och positioner. Kapning påverkar också känslan.", "Il n’existe pas de hauteur idéale pour tous les joueurs et postes ; raccourcir le manche change aussi les sensations.", "Es gibt keine ideale Höhe für alle Positionen und Spieler. Das Kürzen des Schafts verändert außerdem das Gefühl."]
      ,"Length calculator": ["Längdkalkylator", "Calculateur de longueur", "Längenrechner"]
      ,"Hollow / sharpening": ["Skålradie / slipning", "Creux / affûtage", "Hohlschliff / Schleifen"]
      ,"The groove across the blade that forms the two edges. A smaller hollow radius makes a deeper groove; ice, technique and load also affect grip.": ["Spåret tvärs över skenan som bildar två skär. En mindre skålradie ger ett djupare spår; is, teknik och belastning påverkar också greppet.", "La rainure transversale qui forme les deux carres. Un rayon de creux plus petit crée une rainure plus profonde ; la glace, la technique et la charge influencent aussi l’accroche.", "Die Querrille, die zwei Kanten bildet. Ein kleinerer Hohlschliff-Radius erzeugt eine tiefere Rille; Eis, Technik und Belastung beeinflussen den Grip ebenfalls."]
      ,"It does not change the blade’s lengthwise rocker or profile.": ["Den ändrar inte skenans längsgående rocker eller profil.", "Il ne modifie pas le rocker ni le profil longitudinal de la lame.", "Er verändert weder den längs verlaufenden Rocker noch das Profil der Kufe."]
      ,"A 2014 bench study found different bending and torsional responses in two sticks with similar published flex ratings; it did not test shooting performance.": ["En laboratoriestudie från 2014 fann skillnader i böj- och vridrespons mellan två klubbor med liknande angiven flex. Den mätte inte skottprestation.", "Une étude sur banc de 2014 a relevé des réponses différentes en flexion et en torsion entre deux crosses aux flex annoncés similaires ; elle n’a pas testé les performances de tir.", "Eine Prüfstandstudie von 2014 fand unterschiedliche Biege- und Torsionsreaktionen bei zwei Schlägern mit ähnlicher Flex-Angabe; die Schussleistung wurde nicht getestet."]
      ,"Behrmann et al., stick bending and torsion study": ["Behrmann m.fl.: studie av klubbors böjning och vridning", "Behrmann et al. : étude sur la flexion et la torsion des crosses", "Behrmann et al.: Studie zu Biegung und Torsion von Schlägern"]
      ,"Sharpening guide": ["Slipguide", "Guide d’affûtage", "Schliff-Ratgeber"]
      ,"Profile / rocker": ["Profil / rocker", "Profil / rocker", "Profil / Rocker"]
      ,"The blade’s lengthwise curve from toe to heel, which changes how its contact region moves as you skate.": ["Skenans längsgående kurva från tå till häl, som påverkar hur kontaktområdet flyttar sig när du åker.", "La courbe longitudinale de la pointe au talon, qui modifie le déplacement de la zone de contact pendant le patinage.", "Die Längskurve der Kufe von der Spitze bis zur Ferse. Sie beeinflusst, wie sich die Kontaktzone beim Laufen verschiebt."]
      ,"It does not sharpen the edges or specify the hollow. A profile name alone may not give its exact geometry.": ["Den slipar inte skären och anger inte skålradien. Ett profilnamn beskriver inte alltid den exakta geometrin.", "Il n’affûte pas les carres et ne définit pas le creux. Le nom seul ne donne pas toujours la géométrie exacte.", "Er schärft die Kanten nicht und legt den Hohlschliff nicht fest. Ein Profilname allein beschreibt nicht zwingend die genaue Geometrie."]
      ,"Profiling guide": ["Profileringsguide", "Guide de profilage", "Profilierungsratgeber"]
      ,"For a useful comparison, write down the actual model and setup, change one setting at a time, and judge comfort and control as well as any timed drill.": ["Anteckna modell och inställningar, ändra en sak i taget och bedöm komfort och kontroll tillsammans med eventuella tider.", "Notez le modèle et les réglages exacts, ne changez qu’un paramètre à la fois et évaluez le confort et le contrôle, ainsi que les temps éventuels.", "Notiere Modell und genaue Einstellungen, ändere jeweils nur eine Sache und bewerte Komfort und Kontrolle ebenso wie mögliche Zeiten."]
      ,"A short equipment history": ["En kort utrustningshistoria", "Un bref historique de l’équipement", "Ein kurzer Blick auf die Ausrüstungsgeschichte"]
      ,"How hockey sticks changed": ["Så har hockeyklubban förändrats", "L’évolution des crosses de hockey", "Wie sich Hockeyschläger verändert haben"]
      ,"One documented example of equipment evolution: materials and construction changed what manufacturers could tune, while player technique and preference remained central.": ["Ett dokumenterat exempel på utrustningens utveckling: material och konstruktion gav tillverkarna nya möjligheter att finjustera klubban, medan teknik och spelarpreferenser fortsatt varit centrala.", "Un exemple documenté de l’évolution de l’équipement : les matériaux et la construction ont élargi les possibilités de réglage, sans remplacer le rôle central de la technique et des préférences du joueur.", "Ein dokumentiertes Beispiel für die Ausrüstungsentwicklung: Neue Materialien und Bauweisen erweiterten die Abstimmungsmöglichkeiten, während Technik und Vorlieben der Spieler zentral blieben."]
      ,"Period": ["Period", "Période", "Zeitraum"]
      ,"Documented development": ["Dokumenterad utveckling", "Évolution documentée", "Belegte Entwicklung"]
      ,"Why it matters": ["Varför det spelar roll", "Pourquoi c’est important", "Warum das wichtig ist"]
      ,"Traditional era": ["Träklubbornas era", "Ère des crosses en bois", "Ära der Holzschläger"]
      ,"Wooden sticks, including laminated constructions, were the familiar baseline before newer shaft materials became prominent.": ["Träklubbor, även laminerade modeller, var den välbekanta utgångspunkten innan nya skaftmaterial blev vanliga.", "Les crosses en bois, y compris les modèles laminés, étaient la référence avant l’arrivée de nouveaux matériaux pour les manches.", "Holzschläger, auch laminierte Modelle, waren die vertraute Grundlage, bevor neue Schaftmaterialien an Bedeutung gewannen."]
      ,"Players developed preferences around the weight, feel and durability of the equipment they knew.": ["Spelare formade sina preferenser utifrån vikten, känslan och hållbarheten hos utrustningen de kände till.", "Les joueurs ont développé leurs préférences selon le poids, les sensations et la durabilité de l’équipement qu’ils connaissaient.", "Spieler entwickelten Vorlieben für Gewicht, Gefühl und Haltbarkeit der ihnen vertrauten Ausrüstung."]
      ,"Early 1980s": ["Tidigt 1980-tal", "Début des années 1980", "Frühe 1980er-Jahre"]
      ,"Easton introduced a two-piece design with a hollow aluminum shaft and replaceable wooden blade.": ["Easton lanserade en tvådelad konstruktion med ihåligt aluminiumskaft och utbytbart träblad.", "Easton a lancé une conception en deux parties, avec un manche creux en aluminium et une palette en bois remplaçable.", "Easton führte eine zweiteilige Konstruktion mit hohlem Aluminiumschaft und austauschbarem Holzblatt ein."]
      ,"A shaft and blade that could be replaced separately changed the construction and repair trade-offs.": ["Ett skaft och blad som kunde bytas var för sig förändrade avvägningen mellan konstruktion och reparation.", "La possibilité de remplacer séparément le manche et la palette a modifié les compromis de conception et de réparation.", "Einzeln austauschbarer Schaft und Schlägerblatt veränderten die Kompromisse bei Bauweise und Reparatur."]
      ,"Around 2000": ["Runt år 2000", "Vers 2000", "Um das Jahr 2000"]
      ,"Easton launched Synergy, its one-piece carbon/Kevlar composite model, with a different weight and flex design.": ["Easton lanserade Synergy, sin kompositmodell i ett stycke av kolfiber och Kevlar, med en annan vikt- och flexkonstruktion.", "Easton a lancé Synergy, son modèle monobloc en composite carbone/Kevlar, avec une conception différente du poids et du flex.", "Easton brachte Synergy auf den Markt, sein einteiliges Carbon/Kevlar-Verbundmodell mit einer anderen Gewichts- und Flexauslegung."]
      ,"Composite construction gave designers new ways to tune shaft response. A technology milestone does not mean every player benefits from the same flex or kick point.": ["Kompositkonstruktionen gav nya sätt att utforma skaftets respons. Ett tekniskt genombrott innebär inte att samma flex eller kickpunkt passar alla.", "La construction composite a offert de nouvelles possibilités pour régler la réponse du manche. Cette avancée ne signifie pas que le même flex ou point de flexion convient à tous.", "Verbundbauweisen eröffneten neue Möglichkeiten, das Schaftverhalten abzustimmen. Ein technischer Meilenstein heißt nicht, dass derselbe Flex oder Kickpoint jedem Spieler hilft."]
      ,"Historical context:": ["Historisk bakgrund:", "Contexte historique :", "Historischer Kontext:"]
      ,"Los Angeles Times, 2003 report on stick development": ["Los Angeles Times, 2003: artikel om klubbans utveckling", "Los Angeles Times, 2003 : article sur l’évolution des crosses", "Los Angeles Times, 2003: Bericht zur Schlägerentwicklung"]
      ,"It describes Easton’s early aluminum-shaft model and Synergy launch; this is a brief timeline, not a complete history of every maker or invention.": ["Artikeln beskriver Eastons tidiga aluminiumskaft och lanseringen av Synergy. Tidslinjen är kortfattad och täcker inte alla tillverkare eller uppfinningar.", "L’article décrit le premier manche en aluminium d’Easton et le lancement de Synergy. Cette chronologie est succincte et ne couvre pas tous les fabricants ni toutes les inventions.", "Der Artikel beschreibt Eastons frühes Aluminiumschaft-Modell und die Einführung von Synergy. Diese kurze Zeitleiste ist keine vollständige Geschichte aller Hersteller oder Erfindungen."]
      ,"For players who want to fine-tune": ["För dig som vill finjustera", "Pour ceux qui veulent affiner leur réglage", "Für Spieler, die gezielt abstimmen möchten"]
      ,"Compare equipment changes without guessing": ["Jämför utrustningsändringar metodiskt", "Comparer les changements d’équipement sans deviner", "Ausrüstungsänderungen systematisch vergleichen"]
      ,"On-ice hockey testing commonly uses skating tasks such as acceleration, sprinting and changes of direction. A home or team comparison can borrow that principle, but it is not a controlled research trial.": ["Tester på is använder ofta moment som acceleration, sprint och riktningsförändringar. En jämförelse hemma eller i laget kan använda samma princip, men är inte ett kontrollerat forskningsförsök.", "Les tests de hockey sur glace utilisent souvent des exercices d’accélération, de sprint et de changement de direction. Une comparaison personnelle ou en équipe peut s’en inspirer, sans être un essai contrôlé.", "Eistests im Hockey nutzen häufig Aufgaben wie Antritt, Sprint und Richtungswechsel. Ein persönlicher oder teaminterner Vergleich kann sich daran orientieren, ist aber keine kontrollierte Studie."]
      ,"Set a baseline:": ["Fastställ utgångsläget:", "Établissez un point de départ :", "Ausgangslage festhalten:"]
      ,"record the exact stick model, flex, cut length and curve, or the skate steel, hollow and profile. Note when each was last changed.": ["anteckna exakt klubbmodell, flex, kapad längd och bladkurva, eller skridskostål, skålradie och profil. Skriv när varje del senast ändrades.", "notez le modèle exact, le flex, la longueur après coupe et la courbe, ou l’acier, le creux et le profil des patins. Indiquez la date du dernier changement.", "notiere Schlägermodell, Flex, gekürzte Länge und Blattkurve beziehungsweise Kufeneisen, Hohlschliff und Profil. Halte fest, wann zuletzt etwas geändert wurde."]
      ,"Change one thing:": ["Ändra en sak:", "Ne changez qu’un élément :", "Nur eine Sache ändern:"]
      ,"avoid changing flex, length and curve together, or hollow and profile together. Otherwise it is hard to tell what caused a different feel.": ["ändra inte flex, längd och bladkurva samtidigt, eller skålradie och profil tillsammans. Då blir det svårt att veta vad som påverkade känslan.", "ne modifiez pas simultanément le flex, la longueur et la courbe, ni le creux et le profil. Sinon, il est difficile de savoir ce qui a changé les sensations.", "ändere Flex, Länge und Blattkurve nicht gleichzeitig und auch nicht Hohlschliff und Profil zusammen. Sonst lässt sich schwer erkennen, was das Gefühl verändert hat."]
      ,"Repeat comparable tasks:": ["Upprepa jämförbara moment:", "Répétez des exercices comparables :", "Vergleichbare Aufgaben wiederholen:"]
      ,"use the same warm-up and repeat a short acceleration, a straight sprint, turns in both directions and stops. Keep the rink and effort as similar as practical.": ["använd samma uppvärmning och upprepa en kort acceleration, en rak sprint, svängar åt båda håll och stopp. Håll rink och ansträngning så lika som möjligt.", "reprenez le même échauffement, puis répétez une courte accélération, un sprint en ligne droite, des virages dans les deux sens et des arrêts. Gardez une glace et un effort aussi similaires que possible.", "nutze dasselbe Aufwärmen und wiederhole einen kurzen Antritt, einen geraden Sprint, Kurven in beide Richtungen und Stopps. Halte Eisfläche und Einsatz möglichst vergleichbar."]
      ,"Track more than time:": ["Följ mer än tiden:", "Évaluez plus que le temps :", "Mehr als die Zeit erfassen:"]
      ,"note control, confidence, comfort and consistency. A faster single run can come from effort or conditions, not only equipment.": ["anteckna kontroll, trygghet, komfort och jämnhet. En snabbare enstaka åkning kan bero på ansträngning eller förhållanden, inte bara utrustningen.", "notez le contrôle, l’assurance, le confort et la régularité. Un meilleur temps isolé peut venir de l’effort ou des conditions, pas uniquement de l’équipement.", "notiere Kontrolle, Sicherheit, Komfort und Konstanz. Ein einzelner schnellerer Lauf kann an Einsatz oder Bedingungen liegen, nicht nur an der Ausrüstung."]
      ,"For advanced players, measurements are most useful when the test, equipment and conditions are documented. A 2023 review of hockey testing describes on-ice tests for acceleration, speed and agility, while also emphasizing that protocols need to fit the athlete and purpose.": ["För avancerade spelare är mätningar mest användbara när test, utrustning och förhållanden dokumenteras. En forskningsöversikt från 2023 beskriver istester för acceleration, fart och rörlighet och betonar att testupplägget bör passa spelaren och syftet.", "Pour les joueurs avancés, les mesures sont plus utiles si le test, l’équipement et les conditions sont consignés. Une revue de 2023 décrit des tests sur glace d’accélération, de vitesse et d’agilité, et souligne que le protocole doit convenir à l’athlète et à l’objectif.", "Für fortgeschrittene Spieler sind Messungen besonders nützlich, wenn Test, Ausrüstung und Bedingungen dokumentiert sind. Eine Übersicht von 2023 beschreibt Eistests zu Antritt, Geschwindigkeit und Agilität und betont, dass das Verfahren zum Sportler und Ziel passen muss."]
      ,"Read the systematic review": ["Läs den systematiska översikten", "Lire la revue systématique", "Systematischen Überblick lesen"]
      ,"Should I follow a calculator result exactly?": ["Ska jag följa kalkylatorns resultat exakt?", "Faut-il suivre exactement le résultat du calculateur ?", "Sollte ich dem Rechnerergebnis genau folgen?"]
      ,"No. Treat it as a starting estimate. Brand specifications, stick construction, final cut length, skating technique, fit and personal comfort can change what works. When possible, compare a nearby option before replacing equipment.": ["Nej. Se det som en första uppskattning. Märkets specifikationer, klubbans konstruktion och slutliga längd, skridskoteknik, passform och komfort påverkar vad som fungerar. Jämför om möjligt ett närliggande alternativ innan du byter utrustning.", "Non. Considérez-le comme une première estimation. Les spécifications de la marque, la construction et la longueur finale de la crosse, la technique, l’ajustement et le confort personnel influencent le résultat. Comparez si possible une option voisine avant de remplacer l’équipement.", "Nein. Sieh es als erste Orientierung. Herstellerangaben, Schlägerbauweise und Endlänge, Lauftechnik, Passform und persönlicher Komfort beeinflussen, was funktioniert. Vergleiche wenn möglich eine ähnliche Alternative, bevor du Ausrüstung ersetzt."]
      ,"Does a higher-priced or NHL-used setup mean it is better for me?": ["Passar dyrare utrustning eller en NHL-spelares val bättre för mig?", "Un équipement plus cher ou utilisé en NHL me conviendra-t-il mieux ?", "Ist teurere oder von NHL-Spielern genutzte Ausrüstung besser für mich?"]
      ,"No. Professional players may use customized equipment matched to their body, technique and preferences. Price and pro use do not establish that a setup will improve another player’s performance. Choose based on fit, needs and a careful trial.": ["Nej. Proffsspelare kan ha utrustning som anpassats efter kropp, teknik och preferenser. Pris och NHL-användning visar inte att utrustningen förbättrar en annan spelares prestation. Välj utifrån passform och behov och prova noggrant.", "Non. Les professionnels peuvent utiliser un équipement adapté à leur morphologie, leur technique et leurs préférences. Le prix ou l’usage en NHL ne prouvent pas qu’il améliorera les performances d’un autre joueur. Choisissez selon l’ajustement, les besoins et un essai attentif.", "Nein. Profis nutzen möglicherweise individuell auf Körper, Technik und Vorlieben abgestimmte Ausrüstung. Preis oder NHL-Einsatz beweisen nicht, dass sie die Leistung anderer Spieler verbessert. Entscheide nach Passform, Bedarf und sorgfältigem Test."]
      ,"Can a more flexible stick make my shot faster?": ["Kan en mjukare klubba göra skottet snabbare?", "Une crosse plus souple peut-elle accélérer mon tir ?", "Macht ein flexiblerer Schläger meinen Schuss schneller?"]
      ,"Not by itself, and there is no single flex that is best for every player. In a 2026 crossover study, 30 male competitive junior players tested three same-model sticks: their habitual flex and options 15 flex units softer or stiffer. The group’s shooting results were best with its habitual, body-mass-congruent flex, but the study used specific standardized tasks and a selected population. It does not set a flex for every player or predict game performance.": ["Inte i sig, och det finns ingen flex som är bäst för alla. I en crossoverstudie från 2026 testade 30 manliga tävlingsspelare i juniorålder tre klubbor av samma modell: sin vanliga flex samt alternativ 15 flexenheter mjukare eller styvare. Gruppens skottresultat var bäst med den invanda flex som låg i linje med kroppsvikten. Studien använde specifika standardiserade moment och en utvald grupp; den fastställer inte rätt flex för alla eller förutsäger matchprestation.", "Pas à elle seule, et aucun flex n’est idéal pour tous. Dans une étude croisée de 2026, 30 jeunes joueurs masculins de compétition ont testé trois crosses du même modèle : leur flex habituel, puis des options de 15 unités plus souples ou plus rigides. Les résultats du groupe étaient meilleurs avec le flex habituel, cohérent avec leur poids, mais l’étude reposait sur des exercices standardisés précis et une population sélectionnée. Elle ne définit pas le flex de chaque joueur et ne prédit pas la performance en match.", "Nicht allein, und es gibt keinen Flex, der für alle Spieler am besten ist. In einer Crossover-Studie von 2026 testeten 30 männliche Junioren-Wettkampfspieler drei Schläger desselben Modells: ihren gewohnten Flex sowie Varianten mit 15 Flex-Einheiten weniger oder mehr. Die Gruppenergebnisse waren mit dem gewohnten, zum Körpergewicht passenden Flex am besten. Die Studie nutzte bestimmte standardisierte Aufgaben und eine ausgewählte Gruppe; sie legt keinen Flex für alle Spieler fest und sagt keine Spielleistung voraus."]
      ,"Read the 2026 study": ["Läs studien från 2026", "Lire l’étude de 2026", "Studie von 2026 lesen"]
      ,". A shaft’s response also interacts with strength, timing, technique, final stick length and construction.": [". Skaftets respons samspelar också med styrka, tajming, teknik, klubbans slutliga längd och konstruktion.", ". La réponse du manche dépend aussi de la force, du timing, de la technique, de la longueur finale et de la construction.", ". Das Schaftverhalten hängt außerdem von Kraft, Timing, Technik, endgültiger Schlägerlänge und Bauweise ab."]
      ,"Start with the flex guide": ["Börja med flexguiden", "Commencer par le guide du flex", "Mit dem Flex-Ratgeber beginnen"]
      ,"How do I know whether an equipment change helped?": ["Hur vet jag om en utrustningsändring hjälpte?", "Comment savoir si un changement d’équipement a été utile ?", "Woher weiß ich, ob eine Ausrüstungsänderung geholfen hat?"]
      ,"Record the old and new setup, change one variable at a time, and repeat comparable skating or shooting tasks over more than one session. Compare feel and consistency alongside times; one result is not proof that the equipment caused the difference.": ["Anteckna den gamla och nya uppsättningen, ändra en sak i taget och upprepa jämförbara åk- eller skottmoment under flera pass. Jämför känsla och jämnhet med tiderna; ett enstaka resultat visar inte att utrustningen orsakade skillnaden.", "Notez l’ancien et le nouveau réglage, ne changez qu’une variable à la fois et répétez des exercices comparables sur plusieurs séances. Comparez les sensations et la régularité aux temps ; un seul résultat ne prouve pas que l’équipement a causé la différence.", "Notiere die alte und neue Einstellung, ändere jeweils nur eine Variable und wiederhole vergleichbare Lauf- oder Schussübungen über mehrere Einheiten. Vergleiche Gefühl und Konstanz neben den Zeiten; ein einzelnes Ergebnis beweist nicht, dass die Ausrüstung den Unterschied verursacht hat."]
      ,"Hockey Stick Flex Calculator": ["Kalkylator för hockeyklubbans flex", "Calculateur de flex de crosse de hockey", "Hockeyschläger-Flex-Rechner"]
      ,"Hockey Stick Length Calculator": ["Kalkylator för hockeyklubbans längd", "Calculateur de longueur de crosse de hockey", "Hockeyschläger-Längenrechner"]
      ,"Skate Sharpening Guide": ["Guide för skridskoslipning", "Guide d’affûtage des patins", "Leitfaden zum Schlittschuhschliff"]
      ,"Calculate flex →": ["Beräkna flex →", "Calculer le flex →", "Flex berechnen →"]
      ,"Find stick length →": ["Hitta klubblängd →", "Trouver la longueur de crosse →", "Schlägerlänge finden →"]
      ,"Choose a hollow →": ["Välj skålradie →", "Choisir un rayon →", "Hohlschliff wählen →"]
      ,"Hockey Tools": ["Hockeyverktyg", "Outils de hockey", "Hockey-Werkzeuge"]
      ,"Simple tools for better hockey gear decisions": ["Enkla verktyg för bättre hockeyutrustning", "Des outils simples pour mieux choisir son équipement", "Einfache Werkzeuge für bessere Ausrüstungsentscheidungen"]
      ,"Practical hockey equipment guides": ["Praktiska guider om hockeyutrustning", "Guides pratiques sur l’équipement de hockey", "Praktische Ratgeber zur Hockeyausrüstung"]
      ,"Make informed choices about hockey equipment.": ["Gör välgrundade val av hockeyutrustning.", "Faites des choix éclairés en matière d’équipement de hockey.", "Triff fundierte Entscheidungen zur Hockeyausrüstung."]
      ,"Free calculators and practical guides help players, parents and coaches find a starting point for stick flex, stick length, skate sharpening and skate profiling.": ["Gratis kalkylatorer och praktiska guider hjälper spelare, föräldrar och tränare att hitta en utgångspunkt för klubbflex, klubblängd, skridskoslipning och skridskoprofilering.", "Des calculateurs gratuits et des guides pratiques aident les joueurs, les parents et les entraîneurs à trouver un point de départ pour le flex, la longueur de crosse, l’affûtage et le profilage des patins.", "Kostenlose Rechner und praktische Ratgeber helfen Spielern, Eltern und Trainern, einen Ausgangspunkt für Schläger-Flex, Schlägerlänge, Schlittschuhschliff und Profilierung zu finden."]
      ,"Calculate stick flex": ["Beräkna klubbflex", "Calculer le flex", "Flex berechnen"]
      ,"Explore skate profiling": ["Utforska skridskoprofilering", "Découvrir le profilage des patins", "Schlittschuhprofilierung entdecken"]
      ,"Free hockey tools and guides": ["Kostnadsfria hockeyverktyg och guider", "Outils et guides de hockey gratuits", "Kostenlose Hockey-Tools und Ratgeber"]
      ,"Choose a practical starting point": ["Hitta en bra utgångspunkt", "Trouvez un point de départ pratique", "Finde einen praktischen Ausgangspunkt"]
      ,"Hockey Skate Profiling Guide": ["Guide till skridskoprofilering", "Guide du profilage des patins de hockey", "Ratgeber zur Hockey-Schlittschuhprofilierung"]
      ,"Understand blade profiles, rocker, pitch and how to discuss a change with your skate technician.": ["Lär dig om skenprofiler, rocker, pitch och vad du kan ta upp med din skridskoslipare.", "Comprenez les profils de lame, le rocker, le pitch et les points à discuter avec votre spécialiste des patins.", "Lerne Kufenprofile, Rocker und Pitch kennen und erfahre, was du mit deinem Schlittschuhfachgeschäft besprechen kannst."]
      ,"Made for players, parents and coaches": ["För spelare, föräldrar och tränare", "Pour les joueurs, les parents et les entraîneurs", "Für Spieler, Eltern und Trainer"]
      ,"Clear guidance. No one-size-fits-all answers.": ["Tydliga råd – utan universallösningar.", "Des conseils clairs, sans solution universelle.", "Klare Orientierung statt Lösungen von der Stange."]
      ,"Every calculator gives a starting point, not a personal fitting. Compare small changes, consider comfort and technique, and ask a qualified coach or skate sharpener when unsure.": ["Varje kalkylator ger en utgångspunkt, inte en personlig utprovning. Jämför små förändringar, tänk på komfort och teknik och fråga en kvalificerad tränare eller skridskoslipare om du är osäker.", "Chaque calculateur fournit un point de départ, pas un ajustement personnalisé. Comparez de petits changements, tenez compte du confort et de la technique, et demandez conseil à un entraîneur ou à un affûteur qualifié en cas de doute.", "Jeder Rechner liefert einen Ausgangspunkt, keine individuelle Anpassung. Vergleiche kleine Änderungen, berücksichtige Komfort und Technik und frage bei Unsicherheit einen qualifizierten Trainer oder Schlittschuhschleifer."]
      ,"Read how we research recommendations and handle uncertainty.": ["Läs hur vi tar fram rekommendationer och hanterar osäkerhet.", "Découvrez comment nous préparons nos recommandations et traitons les incertitudes.", "Erfahre, wie wir Empfehlungen erarbeiten und mit Unsicherheiten umgehen."]
      ,"Guides for better-informed choices": ["Guider för välgrundade val", "Des guides pour choisir en connaissance de cause", "Ratgeber für fundierte Entscheidungen"]
      ,"Go deeper on hockey equipment": ["Lär dig mer om hockeyutrustning", "Approfondir ses connaissances sur l’équipement de hockey", "Mehr über Hockeyausrüstung erfahren"]
      ,"Youth hockey stick sizing": ["Storleksguide för ungdomsklubbor", "Guide des tailles de crosses pour jeunes", "Größenratgeber für Jugend-Hockeyschläger"]
      ,"Compare stick length and flex considerations for young players.": ["Jämför klubblängd och flex för unga spelare.", "Comparez les repères de longueur et de flex pour les jeunes joueurs.", "Vergleiche Empfehlungen zu Schlägerlänge und Flex für junge Spieler."]
      ,"Read the youth sizing guide →": ["Läs storleksguiden för ungdomsklubbor →", "Lire le guide des tailles pour jeunes →", "Zum Größenratgeber für Jugendspieler →"]
      ,"Hockey stick flex by weight": ["Hockeyklubbans flex efter vikt", "Flex de crosse selon le poids", "Hockeyschläger-Flex nach Gewicht"]
      ,"Use broad weight ranges as a starting reference, not a fixed rule.": ["Använd viktintervall som en grov utgångspunkt, inte som en fast regel.", "Utilisez ces fourchettes de poids comme repère, et non comme règle absolue.", "Nutze die Gewichtsbereiche als grobe Orientierung, nicht als feste Regel."]
      ,"View the flex chart →": ["Se flexdiagrammet →", "Voir le tableau des flex →", "Flex-Tabelle ansehen →"]
      ,"5/8 vs 1/2 skate sharpening": ["5/8 eller 1/2 vid skridskoslipning", "Affûtage 5/8 ou 1/2", "Schliff 5/8 oder 1/2"]
      ,"Understand how hollow radius affects the balance between grip and glide.": ["Förstå hur skålradien påverkar balansen mellan grepp och glid.", "Comprenez comment le creux d’affûtage influe sur l’équilibre entre accroche et glisse.", "Verstehe, wie der Hohlschliff das Verhältnis von Grip und Gleiten beeinflusst."]
      ,"Compare hollow sizes →": ["Jämför skålradier →", "Comparer les creux →", "Hohlschliffe vergleichen →"]
      ,"Explore skate profiling →": ["Utforska skridskoprofilering →", "Découvrir le profilage des patins →", "Schlittschuhprofilierung entdecken →"]
      ,"Common questions": ["Vanliga frågor", "Questions fréquentes", "Häufige Fragen"]
      ,"or": ["eller", "ou", "oder"]
      ,"Hockey equipment FAQs": ["Vanliga frågor om hockeyutrustning", "Questions fréquentes sur l’équipement de hockey", "Häufige Fragen zur Hockeyausrüstung"]
      ,"How do I choose hockey stick flex?": ["Hur väljer jag flex på hockeyklubban?", "Comment choisir le flex d’une crosse de hockey ?", "Wie wähle ich den Flex meines Hockeyschlägers?"]
      ,"Use weight as one starting reference, then consider strength, age, shooting style and final stick length. Test a nearby softer or stiffer flex when possible.": ["Vikt kan ge en första riktlinje, men ta även hänsyn till styrka, ålder, skottstil och klubbans slutliga längd. Testa om möjligt en närliggande mjukare eller styvare flex.", "Le poids est un premier repère parmi d’autres : tenez aussi compte de la force, de l’âge, du style de tir et de la longueur finale de la crosse. Si possible, essayez un flex légèrement plus souple ou plus rigide.", "Das Gewicht ist nur ein erster Anhaltspunkt. Berücksichtige auch Kraft, Alter, Schussstil und die endgültige Schlägerlänge. Teste nach Möglichkeit einen etwas weicheren oder steiferen Flex."]
      ,"Use the flex calculator.": ["Beräkna flex med kalkylatorn.", "Utiliser le calculateur de flex.", "Flex mit dem Rechner ermitteln."]
      ,"How long should a hockey stick be?": ["Hur lång ska en hockeyklubba vara?", "Quelle longueur doit avoir une crosse de hockey ?", "Wie lang sollte ein Hockeyschläger sein?"]
      ,"There is no single correct length for every player. Check the stick in your skating stance and consider blade contact, position and comfort before cutting.": ["Det finns ingen längd som passar alla. Kontrollera klubban i din vanliga skridskoställning och ta hänsyn till bladets kontakt med isen, position och komfort innan du kapar den.", "Il n’existe pas de longueur idéale pour tout le monde. Vérifiez la crosse dans votre posture de patinage et tenez compte du contact de la lame avec la glace, du poste et du confort avant de la couper.", "Es gibt keine Länge, die für alle passt. Prüfe den Schläger in deiner üblichen Laufhaltung und berücksichtige Blattkontakt, Position und Komfort, bevor du ihn kürzt."]
      ,"Estimate a starting length.": ["Beräkna en ungefärlig längd.", "Estimer une longueur de départ.", "Eine passende Ausgangslänge ermitteln."]
      ,"What is the difference between skate sharpening and profiling?": ["Vad är skillnaden mellan skridskoslipning och skridskoprofilering?", "Quelle est la différence entre l’affûtage et le profilage des patins ?", "Was ist der Unterschied zwischen Schlittschuhschliff und Profilierung?"]
      ,"Sharpening creates the hollow between the blade’s edges; profiling shapes the blade’s lengthwise rocker and contact area. They affect different parts of how a skate feels.": ["Slipningen formar skålradien mellan skenans kanter. Profileringen formar skenans längsgående rocker och kontaktyta. De påverkar olika delar av skridskons känsla.", "L’affûtage crée le creux entre les carres ; le profilage façonne le rocker et la zone de contact sur la longueur de la lame. Ces opérations influencent différemment les sensations sur la glace.", "Beim Schleifen entsteht der Hohlschliff zwischen den Kufenkanten. Die Profilierung verändert den längs verlaufenden Rocker und die Kontaktfläche. Beides beeinflusst das Laufgefühl auf unterschiedliche Weise."]
      ,"Read the profiling guide": ["Läs guiden om skridskoprofilering", "Lire le guide du profilage", "Profilierungsratgeber lesen"]
      ,"the sharpening guide": ["guiden om skridskoslipning", "le guide de l’affûtage", "den Ratgeber zum Schlittschuhschliff"]
      ,"About Hockey Tools": ["Om Hockey Tools", "À propos de Hockey Tools", "Über Hockey Tools"]
      ,"Practical information, sources and clear limitations": ["Praktisk kunskap, källor och tydliga begränsningar", "Des informations pratiques, des sources et des limites clairement expliquées", "Praktische Informationen, Quellen und klare Grenzen"]
      ,"Hockey Tools is an independent educational resource edited by Martin Sjöberg, with Gabriel’s perspective from learning and playing hockey. Learn how we assess sources, explain uncertainty and keep recommendations in context.": ["Hockey Tools är en oberoende kunskapsresurs, redigerad av Martin Sjöberg med Gabriels perspektiv från hockeyns vardag. Läs hur vi granskar källor, beskriver osäkerhet och sätter rekommendationer i sitt sammanhang.", "Hockey Tools est une ressource éducative indépendante dirigée par Martin Sjöberg, avec le regard de Gabriel sur l’apprentissage et la pratique du hockey. Découvrez comment nous évaluons les sources, expliquons les incertitudes et remettons les recommandations en contexte.", "Hockey Tools ist eine unabhängige Wissensplattform, redaktionell betreut von Martin Sjöberg und ergänzt durch Gabriels Perspektive aus dem Hockeyalltag. Erfahre, wie wir Quellen bewerten, Unsicherheiten erklären und Empfehlungen einordnen."]
      ,"Our approach and authors →": ["Vår metod och våra skribenter →", "Notre méthode et nos auteurs →", "Unsere Arbeitsweise und Autoren →"]
    },
    flex: {
      "Free hockey equipment calculator": ["Gratis kalkylator för hockeyutrustning", "Calculateur gratuit d’équipement de hockey", "Kostenloser Hockey-Ausrüstungsrechner"],
      "Hockey Stick Flex Calculator": ["Kalkylator för hockeyklubbans flex", "Calculateur de flex de crosse de hockey", "Hockeyschläger-Flex-Rechner"],
      "Wondering what flex hockey stick you should use? Enter your details to get a recommended flex, practical range and an explanation you can use when shopping.": ["Undrar du vilken flex på hockeyklubban du ska välja? Fyll i dina uppgifter för att få en rekommenderad flex, ett praktiskt intervall och en förklaring som hjälper dig när du handlar.", "Vous vous demandez quel flex choisir ? Saisissez vos informations pour obtenir un flex recommandé, une fourchette pratique et une explication utile lors de vos achats.", "Du möchtest wissen, welchen Schläger-Flex du verwenden solltest? Gib deine Daten ein und erhalte einen empfohlenen Flex, einen praktischen Bereich und eine verständliche Erklärung für den Einkauf."],
      "Find your starting point": ["Hitta din utgångspunkt", "Trouvez votre point de départ", "Finde deinen Ausgangspunkt"],
      "What flex hockey stick should I use?": ["Vilken flex på hockeyklubban ska jag använda?", "Quel flex de crosse de hockey dois-je choisir ?", "Welchen Hockeyschläger-Flex sollte ich verwenden?"],
      "Stick flex describes how much a shaft bends under load. The right flex helps you load shots without sacrificing accuracy, puck control or comfort. This hockey stick flex calculator combines the traditional weight-based rule with height, age group, skill level and playing style.": ["Klubbflex beskriver hur mycket skaftet böjs under belastning. Rätt flex hjälper dig att ladda skotten utan att offra precision, puckkontroll eller komfort. Den här kalkylatorn kombinerar den traditionella viktregeln med längd, åldersgrupp, nivå och spelstil.", "Le flex décrit la flexion du manche sous la charge. Le bon flex aide à charger vos tirs sans sacrifier la précision, le contrôle du palet ni le confort. Ce calculateur combine la règle basée sur le poids avec la taille, l’âge, le niveau et le style de jeu.", "Der Schläger-Flex beschreibt, wie stark sich der Schaft unter Belastung biegt. Der richtige Flex unterstützt deine Schüsse, ohne Genauigkeit, Puckkontrolle oder Komfort zu beeinträchtigen. Dieser Rechner kombiniert die Gewichtsregel mit Größe, Altersgruppe, Niveau und Spielstil."],
      "Results are a starting recommendation, not a strict rule. Try a nearby flex when possible, especially if you cut the stick shorter or are between age categories.": ["Resultatet är en utgångspunkt, inte en fast regel. Testa gärna en närliggande flex, särskilt om du kapar klubban eller ligger mellan två ålderskategorier.", "Le résultat est un point de départ, pas une règle stricte. Testez si possible un flex voisin, surtout si vous raccourcissez la crosse ou êtes entre deux catégories d’âge.", "Das Ergebnis ist eine Orientierung, keine feste Regel. Teste nach Möglichkeit einen benachbarten Flex, besonders wenn du den Schläger kürzt oder zwischen Altersklassen liegst."],
      "Personalized recommendation": ["Personlig rekommendation", "Recommandation personnalisée", "Persönliche Empfehlung"],
      "Calculate your stick flex": ["Beräkna klubbans flex", "Calculez le flex de votre crosse", "Berechne deinen Schläger-Flex"],
      "Calculate recommended flex": ["Beräkna rekommenderad flex", "Calculer le flex recommandé", "Empfohlenen Flex berechnen"],
      "Your recommendation": ["Din rekommendation", "Votre recommandation", "Deine Empfehlung"],
      "Flex range:": ["Flexintervall:", "Fourchette de flex :", "Flex-Bereich:"],
      "Enter your details to see your personalized explanation.": ["Fyll i dina uppgifter för att se din personliga förklaring.", "Saisissez vos informations pour voir votre explication personnalisée.", "Gib deine Daten ein, um deine persönliche Erklärung zu sehen."],
      "Test the recommended flex and one step above or below. Cutting a stick shorter makes it feel stiffer.": ["Testa den rekommenderade flexen och ett steg över eller under. En kortare klubba känns styvare.", "Testez le flex recommandé et un cran au-dessus ou au-dessous. Raccourcir une crosse la rend plus rigide.", "Teste den empfohlenen Flex sowie einen Schritt darüber oder darunter. Ein gekürzter Schläger fühlt sich steifer an."],
      "Quick reference": ["Snabbreferens", "Référence rapide", "Schnellübersicht"],
      "Common hockey stick flex recommendations": ["Vanliga rekommendationer för hockeyklubbans flex", "Recommandations courantes de flex de crosse", "Übliche Empfehlungen für Hockeyschläger-Flex"],
      "Use these broad ranges as a youth hockey stick flex chart and senior hockey stick flex chart. Player strength and final stick height can move the best choice.": ["Använd dessa breda intervall som flexdiagram för ungdoms- och seniorklubbor. Spelarens styrka och klubbans slutliga längd kan påverka det bästa valet.", "Utilisez ces fourchettes comme repères pour les jeunes et les seniors. La force du joueur et la longueur finale de la crosse peuvent modifier le meilleur choix.", "Nutze diese Bereiche als Orientierung für Jugend- und Seniorenschläger. Kraft des Spielers und endgültige Schlägerlänge können die beste Wahl verändern."],
      "Player group": ["Spelargrupp", "Catégorie de joueur", "Spielergruppe"],
      "Typical weight": ["Typisk vikt", "Poids habituel", "Typisches Gewicht"],
      "Common flex": ["Vanlig flex", "Flex courant", "Üblicher Flex"],
      "Best starting point": ["Bästa utgångspunkt", "Meilleur point de départ", "Bester Ausgangspunkt"],
      "Easy to load": ["Lätt att belasta", "Facile à charger", "Leicht zu laden"],
      "Balanced control": ["Balanserad kontroll", "Contrôle équilibré", "Ausgewogene Kontrolle"],
      "Comfort and release": ["Komfort och skott", "Confort et déclenchement", "Komfort und Release"],
      "Load and stability": ["Belastning och stabilitet", "Charge et stabilité", "Belastung und Stabilität"],
      "Strength and power": ["Styrka och kraft", "Force et puissance", "Kraft und Power"],
      "Understand your result": ["Förstå ditt resultat", "Comprenez votre résultat", "Verstehe dein Ergebnis"],
      "How to choose the best hockey stick flex": ["Så väljer du bästa flex på hockeyklubban", "Comment choisir le meilleur flex de crosse", "So findest du den besten Hockeyschläger-Flex"],
      "A lower flex is easier to bend and can help younger, lighter or quick-release players load the shaft. A higher flex can feel more stable and powerful when a strong player can consistently bend it.": ["En lägre flex är lättare att böja och kan hjälpa yngre, lättare spelare eller spelare med snabba skott att belasta skaftet. En högre flex kan kännas stabilare och kraftfullare när en stark spelare kan böja den konsekvent.", "Un flex plus souple est plus facile à plier et peut aider les jeunes joueurs, les joueurs légers ou ceux qui privilégient un tir rapide. Un flex plus rigide peut sembler plus stable et puissant pour un joueur capable de le charger régulièrement.", "Ein niedrigerer Flex lässt sich leichter biegen und kann jüngeren, leichteren Spielern oder Spielern mit schnellem Release helfen. Ein höherer Flex kann sich stabiler und kraftvoller anfühlen, wenn ein kräftiger Spieler ihn zuverlässig laden kann."],
      "Three flex adjustments that matter": ["Tre viktiga flexjusteringar", "Trois ajustements importants du flex", "Drei wichtige Flex-Anpassungen"],
      "Stick height:": ["Klubblängd:", "Longueur de crosse :", "Schlägerlänge:"],
      "cutting the shaft shorter increases the effective stiffness.": ["ett kortare skaft ökar den upplevda styvheten.", "raccourcir le manche augmente la rigidité ressentie.", "ein kürzerer Schaft erhöht die gefühlte Steifigkeit."],
      "Skill level:": ["Färdighetsnivå:", "Niveau :", "Spielniveau:"],
      "beginners often benefit from a forgiving flex, while experienced shooters may prefer more stability.": ["spelare på standardnivå har ofta nytta av en mer förlåtande flex, medan vana skyttar kan föredra mer stabilitet.", "les joueurs de niveau standard profitent souvent d’un flex tolérant, tandis que les tireurs expérimentés peuvent préférer plus de stabilité.", "Spieler auf Standardniveau profitieren oft von einem gutmütigen Flex, während erfahrene Schützen mehr Stabilität bevorzugen können."],
      "Playing style:": ["Spelstil:", "Style de jeu :", "Spielstil:"],
      "quick-release players usually test softer; power shooters may test stiffer.": ["spelare med snabba skott testar vanligtvis mjukare flex, medan kraftfulla skyttar kan testa styvare flex.", "les joueurs au tir rapide testent généralement un flex plus souple ; les tireurs puissants peuvent essayer un flex plus rigide.", "Spieler mit schnellem Release testen meist weichere Flexe; Kraftschützen können steifere Flexe testen."],
      "Check your stick length →": ["Kontrollera klubbans längd →", "Vérifiez la longueur de votre crosse →", "Prüfe deine Schlägerlänge →"],
      "Read the skate sharpening guide →": ["Läs guiden för skridskoslipning →", "Lire le guide d’affûtage des patins →", "Lies den Leitfaden zum Schlittschuhschliff →"],
      "Shop smarter": ["Handla smartare", "Achetez plus intelligemment", "Clever einkaufen"],
      "Compare sticks by flex": ["Jämför klubbor efter flex", "Comparez les crosses par flex", "Vergleiche Schläger nach Flex"],
      "Use your result as a filter when comparing youth, junior and senior sticks from hockey retailers.": ["Använd resultatet som filter när du jämför ungdoms-, junior- och seniorklubbor hos hockeybutiker.", "Utilisez votre résultat comme filtre pour comparer les crosses jeunes, juniors et seniors chez les revendeurs.", "Nutze dein Ergebnis als Filter beim Vergleich von Jugend-, Junior- und Seniorenschlägern im Handel."],
      "Browse hockey sticks →": ["Se hockeyklubbor →", "Voir les crosses de hockey →", "Hockeyschläger ansehen →"],
      "Affiliate link: we may earn a commission at no extra cost to you.": ["Annonslänk: vi kan få provision utan extra kostnad för dig.", "Lien affilié : nous pouvons recevoir une commission sans frais supplémentaires pour vous.", "Affiliate-Link: Wir können ohne zusätzliche Kosten für dich eine Provision erhalten."],
      "Common questions": ["Vanliga frågor", "Questions fréquentes", "Häufige Fragen"],
      "Hockey stick flex FAQ": ["Vanliga frågor om hockeyklubbans flex", "FAQ sur le flex des crosses de hockey", "FAQ zum Hockeyschläger-Flex"],
      "What flex hockey stick should I use?": ["Vilken flex på hockeyklubban ska jag använda?", "Quel flex de crosse dois-je choisir ?", "Welchen Hockeyschläger-Flex sollte ich verwenden?"],
      "What is the best hockey stick flex?": ["Vilken är den bästa flexen på en hockeyklubba?", "Quel est le meilleur flex de crosse ?", "Welcher Hockeyschläger-Flex ist am besten?"],
      "What flex should a youth hockey player use?": ["Vilken flex ska en ungdomsspelare använda?", "Quel flex choisir pour un jeune joueur ?", "Welchen Flex sollte ein Jugendspieler verwenden?"],
      "Does stick height change flex?": ["Påverkar klubbans längd flexen?", "La longueur de la crosse modifie-t-elle le flex ?", "Verändert die Schlägerlänge den Flex?"],
      "Can I use this as a senior hockey stick flex chart?": ["Kan jag använda detta som ett flexdiagram för seniorklubbor?", "Puis-je utiliser ce calculateur comme tableau de flex senior ?", "Kann ich dies als Flex-Tabelle für Seniorenschläger verwenden?"]
      ,"Youth": ["Ungdomsspelare", "Jeune joueur", "Jugendspieler"]
      ,"Junior": ["Juniorspelare", "Joueur junior", "Juniorenspieler"]
      ,"Senior": ["Senior", "Senior", "Senior"]
      ,"Senior recreational": ["Motionsspelare", "Joueur loisir", "Freizeitspieler"]
      ,"Senior competitive": ["Tävlingsspelare", "Joueur compétitif", "Wettkampfspieler"]
      ,"Senior / elite": ["Elitspelare", "Joueur élite", "Elite-Spieler"]
      ,"Does cutting a stick change flex?": ["Förändras flexen om jag kapar klubban?", "Couper la crosse modifie-t-il le flex ?", "Verändert das Kürzen des Schlägers den Flex?"]
      ,"How do I use a senior hockey stick flex chart?": ["Hur använder jag ett flexdiagram för seniorklubbor?", "Comment utiliser un tableau de flex senior ?", "Wie verwende ich eine Flex-Tabelle für Seniorenschläger?"]
      ,"Start near half your body weight in pounds, then adjust for age, height, skill and style. Test a small range rather than treating one number as exact.": ["Använd vikt och klubblängd som grova referenser och justera sedan efter ålder, längd, styrka, nivå och spelstil. Testa ett mindre intervall i stället för att se ett tal som exakt.", "Utilisez le poids et la longueur finale comme références approximatives, puis ajustez selon l’âge, la taille, la force, le niveau et le style. Testez une petite plage plutôt que de considérer un seul chiffre comme exact.", "Nutze Gewicht und endgültige Schlägerlänge als grobe Orientierung und passe Alter, Größe, Kraft, Niveau und Spielstil an. Teste einen kleinen Bereich statt eine Zahl als exakt zu betrachten."]
      ,"The best flex is the one you can load comfortably while maintaining accuracy and puck control. Softer is not always better, and stiffer is not automatically more powerful.": ["Den bästa flexen är den du kan belasta bekvämt med bibehållen precision och puckkontroll. Mjukare är inte alltid bättre, och styvare är inte automatiskt kraftfullare.", "Le meilleur flex est celui que vous pouvez charger confortablement tout en gardant précision et contrôle du palet. Plus souple n’est pas toujours mieux, et plus rigide n’est pas automatiquement plus puissant.", "Der beste Flex ist der, den du bequem laden kannst und dabei Genauigkeit und Puckkontrolle behältst. Weicher ist nicht immer besser, und steifer ist nicht automatisch kraftvoller."]
      ,"Youth players generally need a softer flex they can bend without forcing the shot. Weight, height and confidence should guide the final choice.": ["Ungdomsspelare behöver vanligtvis en mjukare flex som de kan böja utan att forcera skottet. Vikt, längd och trygghet bör styra det slutliga valet.", "Les jeunes joueurs ont généralement besoin d’un flex plus souple qu’ils peuvent plier sans forcer le tir. Le poids, la taille et l’assurance doivent guider le choix final.", "Jugendspieler brauchen meist einen weicheren Flex, den sie ohne erzwungenen Schuss biegen können. Gewicht, Größe und Sicherheit sollten die endgültige Wahl bestimmen."]
      ,"Yes. Cutting the shaft shorter makes it feel stiffer, so choose and test the final stick length before making a large cut.": ["Ja. När skaftet kapas kortare känns det styvare, så välj och testa den slutliga klubblängden innan du kapar mycket.", "Oui. Raccourcir le manche le rend plus rigide ; choisissez et testez donc la longueur finale avant une coupe importante.", "Ja. Ein kürzer geschnittener Schaft fühlt sich steifer an. Wähle und teste daher die endgültige Länge vor einem großen Schnitt."]
      ,"Match your approximate weight to a range, then adjust for shooting style, strength and stick length. Our calculator combines those factors for a more personalized starting point.": ["Matcha din ungefärliga vikt mot ett intervall och justera sedan efter skottstil, styrka och klubblängd. Vår kalkylator kombinerar faktorerna för en mer personlig startpunkt.", "Comparez votre poids approximatif à une plage, puis ajustez selon le style de tir, la force et la longueur de la crosse. Notre calculateur combine ces facteurs pour un point de départ plus personnalisé.", "Ordne dein ungefähres Gewicht einem Bereich zu und passe dann Schussstil, Kraft und Schlägerlänge an. Unser Rechner verbindet diese Faktoren zu einem persönlicheren Ausgangspunkt."]
      },
      length: {
        "Free hockey equipment calculator": ["Gratis kalkylator för hockeyutrustning", "Calculateur gratuit d’équipement de hockey", "Kostenloser Hockey-Ausrüstungsrechner"],
        "Hockey Stick Length Calculator": ["Kalkylator för hockeyklubbans längd", "Calculateur de longueur de crosse de hockey", "Hockeyschläger-Längenrechner"],
        "Find the correct hockey stick length for your height, skates, age group and playing position.": ["Hitta rätt längd på hockeyklubban utifrån din längd, skridskor, åldersgrupp och position.", "Trouvez la bonne longueur de crosse selon votre taille, vos patins, votre catégorie d’âge et votre position.", "Finde die richtige Hockeyschlägerlänge anhand deiner Größe, Schlittschuhe, Altersgruppe und Position."],
        "Choose the right size": ["Välj rätt storlek", "Choisissez la bonne taille", "Wähle die richtige Größe"],
        "How long should my hockey stick be?": ["Hur lång ska min hockeyklubba vara?", "Quelle doit être la longueur de ma crosse ?", "Wie lang sollte mein Hockeyschläger sein?"],
        "The right stick length helps you skate, handle the puck and shoot with a balanced stance. A common starting point is around the chin with skates on, but height, age, position and personal preference all matter.": ["Rätt klubblängd hjälper dig att åka skridskor, hantera pucken och skjuta med en balanserad hållning. En vanlig utgångspunkt är ungefär vid hakan med skridskor på, men längd, ålder, position och personlig preferens spelar också roll.", "La bonne longueur vous aide à patiner, contrôler le palet et tirer avec une posture équilibrée. Un bon point de départ se situe près du menton avec les patins, mais la taille, l’âge, la position et les préférences comptent aussi.", "Die richtige Schlägerlänge unterstützt Eislaufen, Puckkontrolle und Schüsse in einer ausgewogenen Haltung. Mit Schlittschuhen ist Kinnhöhe ein guter Ausgangspunkt, aber Größe, Alter, Position und Vorlieben zählen ebenfalls."],
        "Use this calculator before you shop, then confirm the actual stick in your skating stance. A stick that is too long can be hard to control; one that is too short may reduce reach and leverage.": ["Använd kalkylatorn innan du handlar och kontrollera sedan klubban i din skridskohållning. En för lång klubba kan vara svår att kontrollera, medan en för kort kan minska räckvidd och hävstång.", "Utilisez ce calculateur avant vos achats, puis vérifiez la crosse dans votre posture de patinage. Une crosse trop longue est difficile à contrôler ; une crosse trop courte réduit la portée et le levier.", "Nutze den Rechner vor dem Kauf und prüfe den Schläger anschließend in deiner Haltung. Ein zu langer Schläger kann schwer zu kontrollieren sein; ein zu kurzer verringert Reichweite und Hebelwirkung."],
        "Personalized recommendation": ["Personlig rekommendation", "Recommandation personnalisée", "Persönliche Empfehlung"],
        "Calculate your stick length": ["Beräkna klubbans längd", "Calculez la longueur de votre crosse", "Berechne deine Schlägerlänge"],
        "Player height": ["Spelarens längd", "Taille du joueur", "Spielergröße"],
        "Enter height in centimetres.": ["Ange längden i centimeter.", "Saisissez la taille en centimètres.", "Gib die Größe in Zentimetern ein."],
        "Skates on or off?": ["Skridskor på eller av?", "Patins chaussés ou non ?", "Schlittschuhe an oder aus?"],
        "Skates on": ["Med skridskor", "Avec les patins", "Mit Schlittschuhen"],
        "Shoes / skates off": ["Utan skor eller skridskor", "Sans chaussures ni patins", "Ohne Schuhe oder Schlittschuhe"],
        "Playing position": ["Spelposition", "Position de jeu", "Spielposition"],
        "Calculate stick length": ["Beräkna klubblängd", "Calculer la longueur de la crosse", "Schlägerlänge berechnen"],
        "Recommended stick length": ["Rekommenderad klubblängd", "Longueur de crosse recommandée", "Empfohlene Schlägerlänge"],
        "Acceptable range:": ["Godkänt intervall:", "Fourchette acceptable :", "Akzeptabler Bereich:"],
        "Enter your details to see your personalized explanation.": ["Fyll i dina uppgifter för att se din personliga förklaring.", "Saisissez vos informations pour voir votre explication personnalisée.", "Gib deine Daten ein, um deine persönliche Erklärung zu sehen."],
        "With skates on, many players prefer the top near the chin. Always check blade contact and stance before cutting.": ["Med skridskor på föredrar många att skaftet når nära hakan. Kontrollera alltid att klubbans blad har kontakt med isen och att du står naturligt innan du kapar.", "Avec les patins, beaucoup de joueurs préfèrent que le manche arrive près du menton. Vérifiez toujours le contact de la palette de la crosse avec la glace et votre posture avant de couper.", "Mit Schlittschuhen reicht der Schläger bei vielen Spielern bis nahe ans Kinn. Prüfe vor dem Kürzen immer, ob das Schlägerblatt auf dem Eis aufliegt und die Haltung stimmt."],
        "Quick reference": ["Snabbreferens", "Référence rapide", "Schnellübersicht"],
        "Hockey stick sizing chart": ["Storlekstabell för hockeyklubbor", "Tableau des tailles de crosses de hockey", "Hockeyschläger-Größentabelle"],
        "This youth hockey stick size chart and adult reference provide broad starting points. Always prioritize the player’s actual height and comfortable stance.": ["Den här storlekstabellen för ungdomsklubbor och vuxenreferensen ger breda utgångspunkter. Utgå alltid från spelarens faktiska längd och bekväma hållning.", "Ce tableau pour jeunes et cette référence adulte donnent des points de départ généraux. Privilégiez toujours la taille réelle et la posture confortable du joueur.", "Diese Tabelle für Jugendspieler und die Erwachsenenreferenz bieten allgemeine Ausgangspunkte. Entscheidend sind immer die tatsächliche Größe und eine bequeme Haltung."],
        "Category": ["Kategori", "Catégorie", "Kategorie"],
        "Typical height": ["Typisk längd", "Taille habituelle", "Typische Größe"],
        "Stick class": ["Klubbklass", "Catégorie de crosse", "Schlägerklasse"],
        "Approx. length": ["Ungefärlig längd", "Longueur approximative", "Ungefähre Länge"],
        "Defense preference": ["Backpreferens", "Préférence défense", "Verteidiger-Präferenz"],
        "Any category": ["Alla kategorier", "Toutes catégories", "Jede Kategorie"],
        "Same class": ["Samma klass", "Même catégorie", "Gleiche Klasse"],
        "Add about 1–2 in": ["Lägg till cirka 2–5 cm", "Ajouter environ 2–5 cm", "Etwa 2–5 cm hinzufügen"],
        "Buying guide": ["Köpguide", "Guide d’achat", "Kaufberatung"],
        "How to choose the correct hockey stick length": ["Så väljer du rätt längd på hockeyklubban", "Comment choisir la bonne longueur de crosse", "So findest du die richtige Hockeyschlägerlänge"],
        "Stand in your skates with the blade on the ice and your hands in a natural hockey stance. For many forwards, the shaft reaches around the chin. A player who wants more reach, poke-check range or leverage may prefer closer to the nose.": ["Stå i skridskorna med klubbans blad på isen och händerna i en naturlig hockeyhållning. För många forwards når skaftet ungefär till hakan. Den som vill ha mer räckvidd, räckvidd vid petningar eller hävstång kan föredra närmare näsan.", "Tenez-vous sur vos patins, palette de la crosse sur la glace et mains en posture naturelle. Pour beaucoup d’attaquants, le manche arrive près du menton. Les joueurs qui veulent plus de portée ou de levier peuvent préférer le nez.", "Stelle dich mit dem Schlägerblatt auf dem Eis und den Händen in natürlicher Hockeyhaltung hin. Für viele Stürmer reicht der Schaft bis etwa zum Kinn. Wer mehr Reichweite oder Hebelwirkung möchte, kann eine Länge bis zur Nase bevorzugen."],
        "Hockey stick length buying tips": ["Tips när du köper hockeyklubba", "Conseils pour acheter une crosse", "Tipps zum Kauf eines Hockeyschlägers"],
        "Buy for today’s stance:": ["Köp för dagens hållning:", "Achetez pour la posture actuelle :", "Kaufe für die heutige Haltung:"],
        "do not choose an excessively long stick just to grow into it.": ["välj inte en överdrivet lång klubba bara för att växa i den.", "ne choisissez pas une crosse excessivement longue pour la croissance.", "wähle keinen übermäßig langen Schläger nur zum Hineinwachsen."],
        "Calculate your stick flex →": ["Beräkna klubbans flex →", "Calculer le flex de votre crosse →", "Schläger-Flex berechnen →"],
        "Find your stick length →": ["Hitta klubblängd →", "Trouver la longueur de crosse →", "Schlägerlänge finden →"],
        "Remember flex:": ["Kom ihåg flexen:", "N’oubliez pas le flex :", "Denke an den Flex:"],
        "cutting a stick shorter makes it feel stiffer, which can affect shooting.": ["en kortare klubba känns styvare, vilket kan påverka skotten.", "raccourcir une crosse la rend plus rigide et peut modifier les tirs.", "ein gekürzter Schläger fühlt sich steifer an und kann das Schießen beeinflussen."],
        "Check the blade:": ["Kontrollera bladet:", "Vérifiez la lame :", "Prüfe das Blatt:"],
        "the blade should sit flat while skating and handling the puck.": ["bladet ska ligga plant när du åker och hanterar pucken.", "la lame doit rester à plat en patinant et en contrôlant le palet.", "das Blatt sollte beim Eislaufen und bei der Puckkontrolle flach aufliegen."],
        "Position is a preference:": ["Positionen är en preferens:", "La position est une préférence :", "Die Position ist eine Vorliebe:"],
        "defense players often add length, while forwards may favor control.": ["backar lägger ofta till längd, medan forwards kan föredra kontroll.", "les défenseurs ajoutent souvent de la longueur, tandis que les attaquants privilégient le contrôle.", "Verteidiger wählen oft mehr Länge, während Stürmer Kontrolle bevorzugen."],
        "Calculate your stick flex →": ["Beräkna klubbans flex →", "Calculer le flex de votre crosse →", "Schläger-Flex berechnen →"],
        "Read the skate sharpening guide →": ["Läs guiden för skridskoslipning →", "Lire le guide d’affûtage des patins →", "Leitfaden zum Schlittschuhschliff lesen →"],
        "Find sticks by size": ["Hitta klubbor efter storlek", "Trouvez des crosses par taille", "Finde Schläger nach Größe"],
        "Compare youth, junior, intermediate and senior sticks after checking your target length and flex.": ["Jämför ungdoms-, junior-, intermediate- och seniorklubbor när du har kontrollerat önskad längd och flex.", "Comparez les crosses jeunes, juniors, intermédiaires et seniors après avoir vérifié votre longueur et votre flex.", "Vergleiche Jugend-, Junior-, Intermediate- und Seniorenschläger nach Prüfung von Länge und Flex."],
        "Browse hockey sticks →": ["Se hockeyklubbor →", "Voir les crosses de hockey →", "Hockeyschläger ansehen →"],
        "Hockey stick length FAQ": ["Vanliga frågor om hockeyklubbans längd", "FAQ sur la longueur des crosses", "FAQ zur Hockeyschlägerlänge"],
        "Do defense players need a longer stick?": ["Behöver backar en längre klubba?", "Les défenseurs ont-ils besoin d’une crosse plus longue ?", "Brauchen Verteidiger einen längeren Schläger?"],
        "What size hockey stick does a youth player need?": ["Vilken storlek på hockeyklubba behöver en ungdomsspelare?", "Quelle taille de crosse faut-il à un jeune joueur ?", "Welche Schlägergröße braucht ein Jugendspieler?"],
        "Can I cut a hockey stick shorter?": ["Kan jag kapa en hockeyklubba?", "Puis-je raccourcir une crosse de hockey ?", "Kann ich einen Hockeyschläger kürzen?"],
        "Should a hockey stick reach my chin or nose?": ["Ska hockeyklubban nå hakan eller näsan?", "La crosse doit-elle arriver au menton ou au nez ?", "Sollte der Schläger bis zum Kinn oder zur Nase reichen?"],
        "For many players, the stick reaches around the chin while wearing skates. Forwards may choose slightly shorter for control, while defense players often prefer extra reach.": ["För många spelare når klubban ungefär till hakan med skridskor på. Forwards kan välja något kortare för bättre kontroll, medan backar ofta föredrar extra räckvidd.", "Pour beaucoup de joueurs, la crosse arrive près du menton avec les patins. Les attaquants peuvent choisir légèrement plus court pour le contrôle, tandis que les défenseurs préfèrent souvent plus de portée.", "Für viele Spieler reicht der Schläger mit Schlittschuhen etwa bis zum Kinn. Stürmer wählen für mehr Kontrolle oft eine kürzere Länge, während Verteidiger zusätzliche Reichweite bevorzugen."],
        "With skates on, the top commonly lands between the chin and nose. Chin height favors handling; closer to the nose provides more reach and leverage.": ["Med skridskor på hamnar toppen vanligtvis mellan hakan och näsan. Hakhöjd gynnar puckkontroll, medan näshöjd ger mer räckvidd och hävstång.", "Avec les patins, le haut arrive généralement entre le menton et le nez. Le menton favorise le contrôle ; le nez offre davantage de portée et de levier.", "Mit Schlittschuhen liegt das Schaftende meist zwischen Kinn und Nase. Kinnhöhe unterstützt die Kontrolle, Nasenhöhe bietet mehr Reichweite und Hebelwirkung."],
        "Many defense players prefer one or two extra inches for poke checks and reach, but the player must still be able to control the puck comfortably.": ["Många backar föredrar 2–5 cm extra för petningar och räckvidd, men spelaren måste fortfarande kunna kontrollera pucken bekvämt.", "Beaucoup de défenseurs préfèrent 2 à 5 cm supplémentaires pour les poke-checks et la portée, mais le joueur doit toujours contrôler le palet confortablement.", "Viele Verteidiger bevorzugen 2–5 cm mehr für Poke-Checks und Reichweite, aber der Spieler muss den Puck weiterhin sicher kontrollieren können."],
        "Use height, age group and actual stance together. Avoid choosing an excessively long stick for growth because it can hurt control and change flex.": ["Använd längd, åldersgrupp och faktisk hållning tillsammans. Undvik en överdrivet lång klubba för att växa i den, eftersom det kan försämra kontrollen och ändra flexen.", "Tenez compte de la taille, de l’âge et de la posture réelle. Évitez une crosse trop longue pour la croissance, car elle peut réduire le contrôle et modifier le flex.", "Berücksichtige Größe, Altersgruppe und tatsächliche Haltung. Vermeide einen überlangen Schläger zum Hineinwachsen, da er die Kontrolle verschlechtern und den Flex verändern kann."],
        "Yes, but cutting makes it feel stiffer. Measure and test the desired length before making a permanent cut.": ["Ja, men en kapad klubba känns styvare. Mät och testa önskad längd innan du gör en permanent kapning.", "Oui, mais elle deviendra plus rigide. Mesurez et testez la longueur souhaitée avant une coupe définitive.", "Ja, aber ein gekürzter Schläger fühlt sich steifer an. Miss und teste die gewünschte Länge vor dem endgültigen Kürzen."]
      },
      sharpening: {
        "Free hockey equipment guide": ["Gratis guide till hockeyutrustning", "Guide gratuit d’équipement de hockey", "Kostenloser Hockey-Ausrüstungsratgeber"],
        "Hockey Skate Sharpening Guide": ["Guide för skridskoslipning", "Guide d’affûtage des patins", "Leitfaden zum Schlittschuhschliff"],
        "Find a standard starting hollow for grip and glide, then learn what to try next when your edges do not feel right.": ["Hitta en standardiserad startskålradie för grepp och glid, och lär dig vad du kan prova när kanterna inte känns rätt.", "Trouvez un rayon de départ standard pour l’accroche et la glisse, puis découvrez quoi essayer si vos carres ne conviennent pas.", "Finde einen standardmäßigen Hohlschliff für Grip und Gleiten und erfahre, was du als Nächstes testen kannst, wenn sich die Kanten nicht richtig anfühlen."],
        "Choose your hollow": ["Välj skålradie", "Choisissez votre rayon", "Wähle deinen Hohlschliff"],
        "What hollow should I use?": ["Vilken skålradie ska jag använda?", "Quel rayon dois-je choisir ?", "Welchen Hohlschliff sollte ich wählen?"],
        "Personalized recommendation": ["Personlig rekommendation", "Recommandation personnalisée", "Persönliche Empfehlung"],
        "Find your starting hollow": ["Hitta din startskålradie", "Trouvez votre rayon de départ", "Finde deinen Ausgangs-Hohlschliff"],
        "Player weight": ["Spelarens vikt", "Poids du joueur", "Spielergewicht"],
        "Skill level": ["Färdighetsnivå", "Niveau", "Spielniveau"],
        "Ice conditions": ["Isförhållanden", "Conditions de glace", "Eisbedingungen"],
        "Preference": ["Preferens", "Préférence", "Vorliebe"],
        "Balanced grip and glide": ["Balanserat grepp och glid", "Accroche et glisse équilibrées", "Ausgewogener Grip und Gleitfähigkeit"],
        "More grip and bite": ["Mer grepp och bett", "Plus d’accroche", "Mehr Grip und Biss"],
        "More glide and speed": ["Mer glid och fart", "Plus de glisse et de vitesse", "Mehr Gleiten und Geschwindigkeit"],
        "Find my hollow": ["Hitta min skålradie", "Trouver mon rayon", "Meinen Hohlschliff finden"],
        "Recommended hollow radius": ["Rekommenderad skålradie", "Rayon recommandé", "Empfohlener Hohlschliff"],
        "Alternative options:": ["Alternativa val:", "Options alternatives :", "Alternativen:"],
        "Quick reference": ["Snabbreferens", "Référence rapide", "Schnellübersicht"],
        "Skate sharpening chart": ["Tabell för skridskoslipning", "Tableau d’affûtage des patins", "Schlittschuhschliff-Tabelle"],
        "Compare your options": ["Jämför dina alternativ", "Comparez vos options", "Vergleiche deine Optionen"],
        "Radius comparison: grip vs glide": ["Jämförelse: grepp kontra glid", "Comparaison : accroche et glisse", "Vergleich: Grip und Gleiten"],
        "Beginner guide": ["Nybörjarguide", "Guide du débutant", "Anfängerleitfaden"],
        "How to adjust your sharpening": ["Så justerar du slipningen", "Comment ajuster votre affûtage", "So passt du deinen Schliff an"],
        "5/8 vs 1/2 skate sharpening": ["5/8\" (16 mm) kontra 1/2\" (13 mm) skridskoslipning", "Affûtage 5/8\" (16 mm) contre 1/2\" (13 mm)", "5/8\" (16 mm) gegenüber 1/2\" (13 mm) Schlittschuhschliff"],
        "Protect your edges": ["Skydda dina kanter", "Protégez vos carres", "Schütze deine Kanten"],
        "Shop skate care essentials": ["Köp tillbehör för skridskovård", "Achetez les essentiels d’entretien", "Wichtige Schlittschuhpflege kaufen"],
        "Common questions": ["Vanliga frågor", "Questions fréquentes", "Häufige Fragen"],
        "Hockey skate sharpening FAQ": ["Vanliga frågor om skridskoslipning", "FAQ sur l’affûtage des patins", "FAQ zum Schlittschuhschliff"]
        ,"Hollow": ["Skålradie", "Rayon", "Hohlschliff"], "Feel": ["Känsla", "Sensation", "Gefühl"], "Good for": ["Passar för", "Idéal pour", "Geeignet für"], "Trade-off": ["Kompromiss", "Compromis", "Kompromiss"]
        ,"Radius": ["Radie", "Rayon", "Radius"], "Edge bite": ["Kantbett", "Accroche des carres", "Kantenbiss"], "Glide": ["Glid", "Glisse", "Gleiten"], "Beginner note": ["Standardtips", "Conseil standard", "Standardhinweis"]
      },
      sharpening: {
        "Free hockey equipment guide": ["Gratis guide till hockeyutrustning", "Guide gratuit d’équipement de hockey", "Kostenloser Hockey-Ausrüstungsratgeber"],
        "Hockey Skate Sharpening Guide": ["Guide för skridskoslipning", "Guide d’affûtage des patins", "Leitfaden zum Schlittschuhschliff"],
        "Find a standard starting hollow for grip and glide, then learn what to try next when your edges do not feel right.": ["Hitta en standardiserad startskålradie för grepp och glid, och lär dig vad du kan prova när kanterna inte känns rätt.", "Trouvez un rayon de départ standard pour l’accroche et la glisse, puis découvrez quoi essayer si vos carres ne conviennent pas.", "Finde einen standardmäßigen Hohlschliff für Grip und Gleiten und erfahre, was du als Nächstes testen kannst, wenn sich die Kanten nicht richtig anfühlen."],
        "Choose your hollow": ["Välj skålradie", "Choisissez votre rayon", "Wähle deinen Hohlschliff"],
        "What hollow should I use?": ["Vilken skålradie ska jag använda?", "Quel rayon dois-je choisir ?", "Welchen Hohlschliff sollte ich wählen?"],
        "The hollow is the curved groove cut between the two edges of a skate blade. A smaller number, such as 1/2 inch, cuts a deeper groove and usually gives more grip. A larger number, such as 3/4 inch, gives a shallower groove and usually more glide.": ["Skålradien är det böjda spåret mellan skridskoskenans två kanter. Ett mindre tal, som 1/2 tum (13 mm), ger ett djupare spår och vanligtvis mer grepp. Ett större tal, som 3/4 tum (19 mm), ger ett grundare spår och vanligtvis mer glid.", "Le rayon est la rainure courbe entre les deux carres de la lame. Un petit rayon, comme 1/2 pouce (13 mm), crée une rainure plus profonde et généralement plus d’accroche. Un grand rayon, comme 3/4 pouce (19 mm), crée une rainure moins profonde et généralement plus de glisse.", "Der Hohlschliff ist die gebogene Rille zwischen den beiden Kanten einer Kufe. Eine kleinere Zahl wie 1/2 Zoll (13 mm) erzeugt eine tiefere Rille und meist mehr Grip. Eine größere Zahl wie 3/4 Zoll (19 mm) erzeugt eine flachere Rille und meist mehr Gleiten."],
        "There is no single best hockey skate hollow. This calculator gives you a sensible starting point using weight, skill, ice and preference. Your sharpener, skating technique and actual feel should make the final decision.": ["Det finns ingen bästa skålradie för alla. Kalkylatorn ger en rimlig startpunkt utifrån vikt, nivå, is och preferens. Sliparen, din teknik och hur skridskorna faktiskt känns bör avgöra slutvalet.", "Il n’existe pas un rayon idéal pour tout le monde. Ce calculateur fournit un point de départ selon le poids, le niveau, la glace et vos préférences. Votre affûteur, votre technique et vos sensations doivent guider le choix final.", "Es gibt keinen besten Hohlschliff für alle. Dieser Rechner liefert anhand von Gewicht, Niveau, Eis und Vorliebe einen sinnvollen Ausgangspunkt. Schliff, Technik und dein tatsächliches Gefühl sollten die endgültige Entscheidung bestimmen."],
        "Personalized recommendation": ["Personlig rekommendation", "Recommandation personnalisée", "Persönliche Empfehlung"],
        "Find your starting hollow": ["Hitta din startskålradie", "Trouvez votre rayon de départ", "Finde deinen Ausgangs-Hohlschliff"],
        "Player weight": ["Spelarens vikt", "Poids du joueur", "Spielergewicht"],
        "Weight unit": ["Viktenhet", "Unité de poids", "Gewichtseinheit"],
        "Skill level": ["Färdighetsnivå", "Niveau", "Spielniveau"],
        "Youth player": ["Ungdomsspelare", "Jeune joueur", "Jugendspieler"],
        "Ice conditions": ["Isförhållanden", "Conditions de glace", "Eisbedingungen"],
        "Hard / fast ice": ["Hård / snabb is", "Glace dure / rapide", "Hartes / schnelles Eis"],
        "Soft / slow ice": ["Mjuk / långsam is", "Glace souple / lente", "Weiches / langsames Eis"],
        "Mixed ice": ["Blandad is", "Glace mixte", "Gemischtes Eis"],
        "Preference": ["Preferens", "Préférence", "Vorliebe"],
        "Balanced grip and glide": ["Balanserat grepp och glid", "Accroche et glisse équilibrées", "Ausgewogener Grip und Gleitfähigkeit"],
        "More grip and bite": ["Mer grepp och bett", "Plus d’accroche", "Mehr Grip und Biss"],
        "More glide and speed": ["Mer glid och fart", "Plus de glisse et de vitesse", "Mehr Gleiten und Geschwindigkeit"],
        "Find my hollow": ["Hitta min skålradie", "Trouver mon rayon", "Meinen Hohlschliff finden"],
        "Recommended hollow radius": ["Rekommenderad skålradie", "Rayon recommandé", "Empfohlener Hohlschliff"],
        "Enter your details to see your personalized explanation.": ["Fyll i dina uppgifter för att se din personliga förklaring.", "Saisissez vos informations pour voir votre explication personnalisée.", "Gib deine Daten ein, um deine persönliche Erklärung zu sehen."],
        "Alternative options:": ["Alternativa val:", "Options alternatives :", "Alternativen:"],
        "Change one variable at a time and tell your sharpener exactly what you felt on the ice.": ["Ändra en variabel i taget och berätta exakt för sliparen hur det kändes på isen.", "Ne changez qu’une variable à la fois et décrivez précisément vos sensations sur la glace à l’affûteur.", "Ändere jeweils nur eine Variable und beschreibe dem Schleifer genau, wie es sich auf dem Eis angefühlt hat."],
        "Quick reference": ["Snabbreferens", "Référence rapide", "Schnellübersicht"],
        "Skate sharpening chart": ["Tabell för skridskoslipning", "Tableau d’affûtage des patins", "Schlittschuhschliff-Tabelle"],
        "These are general starting points. Weight, technique and ice temperature can change how each radius feels.": ["Det här är allmänna startpunkter. Vikt, teknik och istemperatur kan påverka hur varje skålradie känns.", "Ces indications sont générales. Le poids, la technique et la température de la glace peuvent modifier les sensations de chaque rayon.", "Dies sind allgemeine Ausgangspunkte. Gewicht, Technik und Eistemperatur können das Gefühl jedes Hohlschliffs verändern."],
        "Hollow": ["Skålradie", "Rayon", "Hohlschliff"],
        "Feel": ["Känsla", "Sensation", "Gefühl"],
        "Good for": ["Passar för", "Idéal pour", "Geeignet für"],
        "Trade-off": ["Kompromiss", "Compromis", "Kompromiss"],
        "Compare your options": ["Jämför dina alternativ", "Comparez vos options", "Vergleiche deine Optionen"],
        "Radius comparison: grip vs glide": ["Jämförelse: grepp kontra glid", "Comparaison : accroche et glisse", "Vergleich: Grip und Gleiten"],
        "Radius": ["Radie", "Rayon", "Radius"],
        "Edge bite": ["Kantbett", "Accroche des carres", "Kantenbiss"],
        "Glide": ["Glid", "Glisse", "Gleiten"],
        "Beginner note": ["Standardtips", "Conseil standard", "Standardhinweis"],
        "Beginner guide": ["Nybörjarguide", "Guide du débutant", "Anfängerleitfaden"],
        "How to adjust your sharpening": ["Så justerar du slipningen", "Comment ajuster votre affûtage", "So passt du deinen Schliff an"],
        "Calculate your stick flex →": ["Beräkna klubbans flex →", "Calculer le flex de votre crosse →", "Schläger-Flex berechnen →"],
        "Find your stick length →": ["Hitta klubblängd →", "Trouver la longueur de crosse →", "Schlägerlänge finden →"],
        "5/8 vs 1/2 skate sharpening": ["5/8\" (16 mm) kontra 1/2\" (13 mm) skridskoslipning", "Affûtage 5/8\" (16 mm) contre 1/2\" (13 mm)", "5/8\" (16 mm) gegenüber 1/2\" (13 mm) Schlittschuhschliff"],
        "Protect your edges": ["Skydda dina kanter", "Protégez vos carres", "Schütze deine Kanten"],
        "Shop skate care essentials": ["Köp tillbehör för skridskovård", "Achetez les essentiels d’entretien", "Wichtige Schlittschuhpflege kaufen"],
        "Common questions": ["Vanliga frågor", "Questions fréquentes", "Häufige Fragen"],
        "Hockey skate sharpening FAQ": ["Vanliga frågor om skridskoslipning", "FAQ sur l’affûtage des patins", "FAQ zum Schlittschuhschliff"]
        ,"What hollow should I use for hockey skates?": ["Vilken skålradie ska jag använda för hockeyskridskor?", "Quel rayon choisir pour les patins de hockey ?", "Welchen Hohlschliff sollte ich für Hockeyschlittschuhe wählen?"]
        ,"What is the best hockey skate hollow?": ["Vilken är den bästa skålradien för hockeyskridskor?", "Quel est le meilleur rayon pour les patins de hockey ?", "Welcher Hohlschliff ist für Hockeyschlittschuhe am besten?"]
      ,"What is the difference between 5/8 and 1/2 skate sharpening?": ["Vad är skillnaden mellan 5/8 och 1/2 skridskoslipning?", "Quelle est la différence entre un affûtage 5/8 et 1/2 ?", "Was ist der Unterschied zwischen einem Hohlschliff von 5/8 und 1/2 Zoll?"]
        ,"How do I choose between 3/4 and 7/8?": ["Hur väljer jag mellan 3/4\" (19 mm) och 7/8\" (22 mm)?", "Comment choisir entre 3/4\" (19 mm) et 7/8\" (22 mm) ?", "Wie wähle ich zwischen 3/4\" (19 mm) und 7/8\" (22 mm)?"]
        ,"How often should hockey skates be sharpened?": ["Hur ofta ska hockeyskridskor slipas?", "À quelle fréquence faut-il affûter les patins ?", "Wie oft sollten Hockeyschlittschuhe geschliffen werden?"]
        ,"If your skates slip during stops or turns, try a smaller hollow for more bite. If your legs feel tired, your skates feel stuck to the ice or you want easier speed, try a larger hollow for more glide.": ["Om skridskorna släpper i stopp eller svängar, prova en mindre skålradie för mer bett. Om benen blir trötta, skridskorna känns fast mot isen eller du vill ha lättare fart, prova en större skålradie för mer glid.", "Si vos patins dérapent dans les arrêts ou les virages, essayez un rayon plus petit pour plus d’accroche. Si vos jambes fatiguent ou si vous voulez plus de vitesse, essayez un rayon plus grand pour plus de glisse.", "Wenn die Schlittschuhe bei Stopps oder Kurven rutschen, teste einen kleineren Hohlschliff für mehr Biss. Bei müden Beinen oder wenn du leichter gleiten möchtest, teste einen größeren Hohlschliff."]
        ,"The difference is simple: 1/2 inch is deeper and more aggressive, while 5/8 inch is shallower and more forgiving. Start at 5/8 unless you know you need extra grip, then test 1/2 if you are sliding out on hard ice.": ["Skillnaden är enkel: 1/2 tum (13 mm) är djupare och mer aggressiv, medan 5/8 tum (16 mm) är grundare och mer förlåtande. Börja med 5/8 om du inte vet att du behöver extra grepp och testa sedan 1/2 om du glider i hårda isförhållanden.", "La différence est simple : 1/2 pouce (13 mm) est plus profond et agressif, tandis que 5/8 pouce (16 mm) est moins profond et plus tolérant. Commencez par 5/8, puis testez 1/2 si vous glissez sur glace dure.", "Der Unterschied ist einfach: 1/2 Zoll (13 mm) ist tiefer und aggressiver, 5/8 Zoll (16 mm) flacher und gutmütiger. Beginne mit 5/8 und teste 1/2 nur, wenn du auf hartem Eis wegrutschst."]
        ,"Use guards, a towel and a skate care kit to help keep freshly sharpened edges clean and dry.": ["Använd skydd, en handduk och ett skridskovårdskit för att hålla nyslipade kanter rena och torra.", "Utilisez des protège-lames, une serviette et un kit d’entretien pour garder les carres fraîchement affûtées propres et sèches.", "Verwende Schoner, ein Handtuch und ein Pflege-Set, damit frisch geschliffene Kanten sauber und trocken bleiben."]
        ,"Browse skate accessories →": ["Se skridskotillbehör →", "Voir les accessoires de patins →", "Schlittschuhzubehör ansehen →"]
        ,"For many players, the stick reaches around the chin while wearing skates. Forwards may choose slightly shorter for control, while defense players often prefer extra reach.": ["För många spelare når klubban ungefär till hakan med skridskor på. Forwards kan välja något kortare för bättre kontroll, medan backar ofta föredrar extra räckvidd.", "Pour beaucoup de joueurs, la crosse arrive près du menton avec les patins. Les attaquants peuvent choisir légèrement plus court pour le contrôle, tandis que les défenseurs préfèrent souvent plus de portée.", "Für viele Spieler reicht der Schläger mit Schlittschuhen etwa bis zum Kinn. Stürmer wählen für mehr Kontrolle oft eine kürzere Länge, während Verteidiger zusätzliche Reichweite bevorzugen."]
      },

    profiling: {
      "Pro shop sharpening": ["Proffshopens slipning", "Affûtage en pro shop", "Pro-Shop-Schliff"],
      "Skate Profiling": ["Skridskoprofilering", "Profilage des patins", "Schlittschuhprofilierung"],
      "The profile is the curve between the two cutting edges. It changes bite, glide, turn feel and how stable the skates feel on different ice conditions.": ["Profilen är kurvan mellan de två skärande kanterna. Den påverkar grepp, glid, känsla i svängar och hur stabila skridskorna känns på olika isförhållanden.", "Le profil est la courbe entre les deux arêtes de coupe. Il change l’accroche, la glisse, la sensation en virage et la stabilité des patins selon les conditions de glace.", "Das Profil ist die Kurve zwischen den beiden Schneidkanten. Es beeinflusst Biss, Gleiten, Kurvengefühl und wie stabil die Schlittschuhe auf verschiedenen Eisbedingungen wirken."],
      "Choose the profile that matches your game.": ["Välj den profil som passar ditt spel.", "Choisissez le profil qui correspond à votre jeu.", "Wähle das Profil, das zu deinem Spiel passt."],
      "A deeper hollow gives more grip and a stronger bite in the ice. A shallower profile gives more glide and a faster feel. Most pro shops start from your weight, skill level, ice surface and whether you want more control or more speed.": ["En djupare profil ger mer grepp och ett starkare bett i isen. En grundare profil ger mer glid och en snabbare känsla. De flesta proffshoppar utgår från vikt, nivå, isförhållanden och om du vill ha mer kontroll eller mer fart.", "Un profil plus profond offre plus d’accroche et un meilleur mordant dans la glace. Un profil plus léger donne plus de glisse et une sensation plus rapide. La plupart des pro shops partent de votre poids, votre niveau, la surface de glace et du fait que vous vouliez plus de contrôle ou plus de vitesse.", "Ein tieferes Profil sorgt für mehr Grip und mehr Biss im Eis. Ein flacheres Profil liefert mehr Gleiten und ein schnelleres Gefühl. Die meisten Profi-Shops starten mit deinem Gewicht, deinem Niveau, der Eislage und der Frage, ob du mehr Kontrolle oder mehr Tempo willst."],
      "Good skating is often a balance: enough bite for turns and stops, without making the skates feel sticky or heavy. That is why the best profile is rarely one-size-fits-all.": ["Bra skridskoåkning handlar ofta om balans: tillräckligt grepp för svängar och stopp utan att skridskorna känns klibbiga eller tunga. Därför är den bästa profilen sällan en storleksmodell för alla.", "Un bon patinage repose souvent sur un équilibre : assez d’accroche pour tourner et s’arrêter, sans que les patins accrochent trop ni deviennent lourds. C’est pourquoi le profil idéal varie selon le joueur.", "Gutes Schlittschuhlaufen beruht oft auf Balance: genug Kantengriff für Kurven und Stopps, ohne dass sich die Kufen zu bissig oder schwerfällig anfühlen. Deshalb passt ein Profil selten für alle gleich."],
      "Use the sharpening guide →": ["Använd slipguiden →", "Utilisez le guide d’affûtage →", "Nutze den Schliff-Leitfaden →"],
      "Check your flex →": ["Kontrollera din flex →", "Vérifiez votre flex →", "Prüfe deinen Flex →"],
      "Most common pro shop profiles": ["Vanliga proffshopprofiler", "Profils de lame les plus courants chez les pro shops", "Die häufigsten Profi-Shop-Profile"],
      "Deep bite": ["Djupare grepp", "Accroche profonde", "Tiefer Biss"],
      "1/2 inch profile": ["1/2 tum profil", "Profil 1/2 po", "Profil 1/2 Zoll"],
      "More bite, more control and a stronger feel in tight turns. Best for players who want more grip on hard ice or a more aggressive first step.": ["Mer grepp, mer kontroll och starkare känsla i snäva svängar. Bäst för spelare som vill ha mer grepp på hård is eller ett mer aggressivt första steg.", "Plus d’accroche, plus de contrôle et une sensation plus nette dans les virages serrés. Idéal pour les joueurs qui veulent plus de mordant sur glace dure ou un premier pas plus agressif.", "Mehr Biss, mehr Kontrolle und ein stärkeres Gefühl in engen Kurven. Ideal für Spieler, die auf hartem Eis mehr Grip oder einen aggressiveren ersten Schritt wollen."],
      "Great for heavier players or hard-ice conditions": ["Bra för tyngre spelare eller hård is", "Idéal pour les joueurs lourds ou les glaces dures", "Gut für schwerere Spieler oder hartes Eis"],
      "Feels more locked in during stops and pivots": ["Känns mer låst under stopp och pivoter", "Se sent plus fermement bloqué lors des arrêts et pivots", "Fühlt sich bei Stops und Pivots stabiler an"],
      "Can feel slower and heavier in longer glide": ["Kan kännas långsammare och tyngre vid längre glid", "Peut sembler plus lent et plus lourd lors d’une longue glisse", "Kann bei längerem Gleiten langsamer und schwerer wirken"],
      "Balanced": ["Balanserad", "Équilibré", "Ausgewogen"],
      "5/8 inch profile": ["5/8 tum profil", "Profil 5/8 po", "Profil 5/8 Zoll"],
      "Often the best all-round starting point for recreational and competitive players. It keeps the blade stable without being too grabby.": ["Ofta den bästa allroundstarten för motions- och tävlingsspelare. Den håller skenan stabil utan att kännas för taggig.", "Souvent le meilleur point de départ pour les joueurs loisirs et compétitifs. Il garde la lame stable sans être trop mordant.", "Oft der beste Allround-Ausgangspunkt für Freizeit- und Leistungsspieler. Er sorgt für eine stabile Kufe, ohne zu bissig zu sein."],
      "Good for everyday skating and mixed ice": ["Bra för vardagsåkning och blandad is", "Idéal pour le patinage quotidien et la glace mixte", "Gut für den Alltag und gemischtes Eis"],
      "Offers a smooth blend of grip and glide": ["Ger en jämn blandning av grepp och glid", "Offre un mélange fluide d’accroche et de glisse", "Bietet eine sanfte Mischung aus Grip und Gleiten"],
      "One of the most common pro shop recommendations": ["Ett av de vanligaste rekommendationerna i proffshoppar", "Une des recommandations les plus courantes en pro shop", "Eine der häufigsten Empfehlungen in Profi-Shops"],
      "Speed": ["Fart", "Vitesse", "Tempo"],
      "3/4 inch profile": ["3/4 tum profil", "Profil 3/4 po", "Profil 3/4 Zoll"],
      "Shallower groove, less drag and more glide. This profile is popular when a skater wants a faster, lighter feel and good top-end speed.": ["Grundare profil, mindre motstånd och mer glid. Den här profilen är populär när spelaren vill ha snabbare, lättare känsla och bra toppfart.", "Rainure plus peu profonde, moins de traînée et plus de glisse. Ce profil est populaire quand le patineur veut une sensation plus rapide et plus légère avec un bon rythme en fin de poussée.", "Flachere Rille, weniger Widerstand und mehr Gleiten. Dieses Profil ist beliebt, wenn ein Skater ein schnelleres, leichteres Gefühl und gutes Top-Tempo will."],
      "Great for smooth ice and quicker transitions": ["Bra för jämn is och snabbare övergångar", "Idéal pour la glace lisse et les transitions rapides", "Gut für glattes Eis und schnelle Übergänge"],
      "Good for players who prioritize glide": ["Bra för spelare som prioriterar glid", "Idéal pour les joueurs qui privilégient la glisse", "Gut für Spieler, die mehr Gleiten wollen"],
      "Less bite in tight pivots and sudden stops": ["Mindre grepp i snabba pivoter och hårda stopp", "Moins d’accroche en pivots serrés et arrêts soudains", "Weniger Biss bei engen Pivots und abrupten Stops"],
      "Maximum glide": ["Maximal glid", "Glisse maximale", "Maximales Gleiten"],
      "7/8 inch profile": ["7/8 tum profil", "Profil 7/8 po", "Profil 7/8 Zoll"],
      "Very shallow and very fast. This profile suits players who want easy speed and less drag, but it asks for solid edge control and confident turns.": ["Mycket grund och mycket snabb. Den här profilen passar spelare som vill ha lätt fart och mindre motstånd, men den kräver god kantkontroll och säkra svängar.", "Très peu profond et très rapide. Ce profil convient aux joueurs qui recherchent de la vitesse sans traînée, mais il demande un bon contrôle des arêtes et des virages sûrs.", "Sehr flach und sehr schnell. Dieses Profil eignet sich für Spieler, die leichtes Tempo und wenig Widerstand wollen, aber gute Kantenkontrolle und sichere Kurven brauchen."],
      "Best for speed-focused skaters": ["Bäst för fartinriktade spelare", "Idéal pour les patineurs orientés vitesse", "Ideal für geschwindigkeitsorientierte Skater"],
      "Very low drag and easy acceleration": ["Mycket lågt motstånd och lätt acceleration", "Très faible traînée et accélération facile", "Sehr geringer Widerstand und leichte Beschleunigung"],
      "Requires good edge feel and technique": ["Kräver god kantkänsla och teknik", "Nécessite un bon ressenti des arêtes et de la technique", "Benötigt gutes Kantengefühl und Technik"],
      "What pro shops often recommend": ["Det proffshoppar ofta rekommenderar", "Ce que les pro shops recommandent souvent", "Was Profi-Shops oft empfehlen"],
      "How to choose between the common profiles": ["Hur du väljer mellan de vanligaste profilerna", "Comment choisir entre les profils courants", "Wie du zwischen den häufigsten Profilen wählst"],
      "Beginner": ["Nybörjare", "Débutant", "Anfänger"],
      "Control": ["Kontroll", "Contrôle", "Kontrolle"],
      "All-round": ["Allround", "Tout terrain", "Allround"],
      "Hard ice → more bite": ["Hård is → mer grepp", "Glace dure → plus d’accroche", "Hartes Eis → mehr Biss"],
      "Soft ice → more glide": ["Mjuk is → mer glid", "Glace douce → plus de glisse", "Weiches Eis → mehr Gleiten"],
      "Heavier skater → often deeper": ["Tyngre spelare → ofta djupare", "Patineur plus lourd → souvent plus profond", "Schwererer Skater → oft tiefer"],
      "Faster skater → often shallower": ["Snabbare spelare → ofta grundare", "Patineur plus rapide → souvent plus léger", "Schnellerer Skater → oft flacher"],
      "The pro shop way": ["Proffshopens sätt", "La méthode du pro shop", "Der Profi-Shop-Weg"],
      "Make the profile work with the player.": ["Se till att profilen passar spelaren.", "Faites en sorte que le profil convienne au patineur.", "Passe das Profil an den Spieler an."],
      "Pro shops rarely choose a profile by brand or marketing alone. They look at blade condition, ice type, player weight and whether the skater wants more grip for stops and turns or more glide for speed and clean edges.": ["Proffshoppar väljer sällan profil enbart efter märke eller marknadsföring. De tittar på skenans skick, istyp, spelarens vikt och om skridskoåkaren vill ha mer grepp i stopp och svängar eller mer glid för fart och rena kanter.", "Les pro shops choisissent rarement un profil uniquement selon la marque ou le marketing. Ils regardent l’état de la lame, le type de glace, le poids du patineur et s’il veut plus d’accroche pour les arrêts et virages ou plus de glisse pour la vitesse et les arêtes nettes.", "Profi-Shops wählen ein Profil selten nur nach Marke oder Marketing. Sie prüfen den Zustand der Kufe, den Eistyp, das Gewicht des Skaters und ob mehr Grip für Stops und Kurven oder mehr Gleiten für Tempo und saubere Kanten gewünscht wird."],
      "Ice conditions:": ["Isförhållanden:", "Conditions de glace :", "Eisbedingungen:"],
      "hard and fast ice usually favors a deeper profile; softer ice often rewards a shallower one.": ["hård och snabb is gynnar oftast en djupare profil; mjuk is gynnar ofta en grundare profil.", "la glace dure et rapide favorise généralement un profil plus profond ; une glace plus douce récompense souvent un profil plus peu profond.", "hartes und schnelles Eis begünstigt meist ein tieferes Profil; weicheres Eis belohnt oft ein flacheres."],
      "Skating style:": ["Skridskoåkning:", "Style de patinage :", "Skating-Stil:"],
      "quick, agile players often like a little more bite; smooth and fast skaters may prefer a shallower, faster profile.": ["snabba och rörliga spelare gillar ofta lite mer grepp; jämna och snabba spelare föredrar ofta en grundare och snabbare profil.", "les joueurs rapides et agiles apprécient souvent un peu plus d’accroche ; les patineurs fluides et rapides peuvent préférer un profil plus léger et plus rapide.", "schnelle und agile Spieler mögen oft etwas mehr Biss; smooth und schnelle Skater bevorzugen oft ein flacheres, schnelleres Profil."],
      "Blade condition:": ["Skenans skick:", "État de la lame :", "Zustand der Kufe:"],
      "a worn or uneven blade should be profiled and checked before changing the hollow dramatically.": ["en sliten eller ojämn skena bör profileras och kontrolleras innan du ändrar skålradien mycket.", "une lame usée ou irrégulière doit être profilée et vérifiée avant de modifier le profil de manière importante.", "Eine abgenutzte oder unebene Kufe sollte vor einer größeren Änderung profiliert und geprüft werden."],
      "Next step": ["Nästa steg", "Étape suivante", "Nächster Schritt"],
      "Use the correct profile": ["Använd rätt profil", "Utilisez le bon profil", "Nutze das richtige Profil"],
      "Start with a standard profile, then test one step deeper or shallower for feel. Small changes often matter more than chasing the “perfect” number.": ["Börja med en standardprofil och testa sedan ett steg djupare eller grundare för känsla. Små ändringar betyder ofta mer än att jaga ett “perfekt” tal.", "Commencez par un profil standard, puis testez un cran plus profond ou plus léger selon le ressenti. De petits changements comptent souvent plus que de chercher le « nombre parfait ».", "Starte mit einem Standardprofil und teste dann ein Stück tiefer oder flacher nach Gefühl. Kleine Änderungen zählen oft mehr als das Jagen nach der „perfekten“ Zahl."],
      "Read the full sharpening guide →": ["Läs hela slipguiden →", "Lire le guide d’affûtage complet →", "Lies den kompletten Schliff-Leitfaden →"]
    }
  };

  // The Nordic copy is kept separate so the existing language arrays remain
  // byte-for-byte compatible with the original English, Swedish, French and
  // German translations.
  const nordicPages = {
    no: {
      home: {
        "Simple tools for better hockey gear decisions": "Enkle verktøy for bedre hockeyutstyr",
        "Choose hockey gear with confidence.": "Velg hockeyutstyr med trygghet.",
        "Free, practical calculators and guides for players, parents and coaches. Get a useful starting point in under a minute.": "Gratis, praktiske kalkulatorer og guider for spillere, foreldre og trenere. Få et nyttig utgangspunkt på under ett minutt.",
        "Practical hockey equipment guides": "Praktiske guider om hockeyutstyr",
        "Make informed choices about hockey equipment.": "Ta mer veloverveide valg av hockeyutstyr.",
        "Free calculators and practical guides help players, parents and coaches find a starting point for stick flex, stick length, skate sharpening and skate profiling.": "Gratis kalkulatorer og praktiske guider hjelper spillere, foreldre og trenere med å finne et utgangspunkt for køllens flex og lengde, skøytesliping og skøyteprofilering.",
        "Calculate stick flex": "Beregn flexen på køllen", "Explore skate profiling": "Utforsk skøyteprofilering",
        "Free hockey tools and guides": "Gratis hockeyverktøy og guider", "Choose a practical starting point": "Finn et godt utgangspunkt",
        "Hockey Skate Profiling Guide": "Guide til skøyteprofilering",
        "Understand blade profiles, rocker, pitch and how to discuss a change with your skate technician.": "Lær om skøyteprofiler, rocker, pitch og hva du kan ta opp med skøytesliperen din.",
        "Made for players, parents and coaches": "For spillere, foreldre og trenere",
        "Clear guidance. No one-size-fits-all answers.": "Tydelige råd – ingen løsninger som passer alle.",
        "Every calculator gives a starting point, not a personal fitting. Compare small changes, consider comfort and technique, and ask a qualified coach or skate sharpener when unsure.": "Hver kalkulator gir et utgangspunkt, ikke en personlig tilpasning. Sammenlign små endringer, tenk på komfort og teknikk, og spør en kvalifisert trener eller skøytesliper hvis du er usikker.",
        "Read how we research recommendations and handle uncertainty.": "Les hvordan vi utarbeider anbefalinger og håndterer usikkerhet.",
        "Guides for better-informed choices": "Guider som hjelper deg med å ta gode valg", "Go deeper on hockey equipment": "Lær mer om hockeyutstyr",
        "Youth hockey stick sizing": "Størrelsesguide for ungdomskøller",
        "Compare stick length and flex considerations for young players.": "Sammenlign råd om køllelengde og flex for unge spillere.",
        "Read the youth sizing guide →": "Les størrelsesguiden for ungdomskøller →",
        "Hockey stick flex by weight": "Flex på hockeykøller etter vekt",
        "Use broad weight ranges as a starting reference, not a fixed rule.": "Bruk brede vektintervaller som utgangspunkt, ikke som en fast regel.",
        "View the flex chart →": "Se flexoversikten →",
        "5/8 vs 1/2 skate sharpening": "5/8 eller 1/2 ved skøytesliping",
        "Understand how hollow radius affects the balance between grip and glide.": "Forstå hvordan sliperadiusen påvirker balansen mellom grep og glid.",
        "Compare hollow sizes →": "Sammenlign sliperadier →", "Explore skate profiling →": "Utforsk skøyteprofilering →",
        "Common questions": "Vanlige spørsmål", "Hockey equipment FAQs": "Vanlige spørsmål om hockeyutstyr",
        "How do I choose hockey stick flex?": "Hvordan velger jeg flex på hockeykøllen?",
        "Use weight as one starting reference, then consider strength, age, shooting style and final stick length. Test a nearby softer or stiffer flex when possible.": "Vekt er ett mulig utgangspunkt. Ta også hensyn til styrke, alder, skuddstil og endelig køllelengde. Prøv om mulig en litt mykere eller stivere flex.",
        "Use the flex calculator.": "Beregn flex med kalkulatoren.",
        "How long should a hockey stick be?": "Hvor lang bør en hockeykølle være?",
        "There is no single correct length for every player. Check the stick in your skating stance and consider blade contact, position and comfort before cutting.": "Det finnes ingen lengde som passer alle. Sjekk køllen i vanlig skøytestilling, og vurder bladkontakt, posisjon og komfort før du kapper den.",
        "Estimate a starting length.": "Beregn en omtrentlig lengde.",
        "What is the difference between skate sharpening and profiling?": "Hva er forskjellen på skøytesliping og profilering?",
        "Sharpening creates the hollow between the blade’s edges; profiling shapes the blade’s lengthwise rocker and contact area. They affect different parts of how a skate feels.": "Sliping lager buen mellom skøytejernets kanter. Profilering former jernets rocker og kontaktflate langs lengden. De påvirker ulike sider av hvordan skøytene føles.",
        "Read the profiling guide": "Les guiden om skøyteprofilering", "the sharpening guide": "guiden om skøytesliping",
        "About Hockey Tools": "Om Hockey Tools", "Practical information, sources and clear limitations": "Praktisk informasjon, kilder og tydelige begrensninger",
        "Hockey Tools is an independent educational resource edited by Martin Sjöberg, with Gabriel’s perspective from learning and playing hockey. Learn how we assess sources, explain uncertainty and keep recommendations in context.": "Hockey Tools er en uavhengig kunnskapsressurs redigert av Martin Sjöberg, med Gabriels perspektiv fra hockeyhverdagen. Les hvordan vi vurderer kilder, forklarer usikkerhet og setter anbefalingene i sammenheng.",
        "Our approach and authors →": "Vår metode og våre skribenter →",
        "Start with stick flex": "Start med flex på hockeykøllen",
        "Three free tools": "Tre gratis verktøy", "Build a better setup": "Bygg et bedre oppsett",
        "Made for every bench": "For alle spillere", "Useful advice, not gear jargon.": "Nyttige råd, uten utstyrsjargon.",
        "Every result is a starting point. Comfort, confidence and ice time matter more than a perfect number. Test small changes and ask a qualified skate sharpener or coach when in doubt.": "Hvert resultat er et utgangspunkt. Komfort, trygghet og tid på isen er viktigere enn et perfekt tall. Test små endringer, og spør en kvalifisert skøytesliper eller trener hvis du er usikker.",
        "Youth players": "Ungdomsspillere", "Adult recreational players": "Voksne mosjonsspillere",
        "Competitive players": "Konkurransespillere", "Parents": "Foreldre", "Hockey coaches": "Hockeytrenere",
        "Find a practical starting flex based on weight, position and playing style.": "Finn et godt utgangspunkt for flex på hockeykøllen ut fra vekt, posisjon og spillestil.",
        "Learn where your stick should reach in skates and in shoes.": "Se hvor høyt køllen bør nå, både med skøyter på og med vanlige sko.",
        "Choose a starting hollow for grip, glide, weight and ice conditions.": "Velg en sliperadius som utgangspunkt, med tanke på grep, glid, spillerens vekt og isforhold.",
        "Hockey Stick Flex Calculator": "Flexkalkulator for hockeykøller",
        "Hockey Stick Length Calculator": "Kalkulator for hockeykøllelengde",
        "Skate Sharpening Guide": "Guide til skøytesliping", "Calculate flex →": "Beregn flex →",
        "Find stick length →": "Finn køllelengde →", "Choose a hollow →": "Velg slipeprofil →",
        "A 2014 bench study found different bending and torsional responses in two sticks with similar published flex ratings; it did not test shooting performance.": "En laboratoriestudie fra 2014 fant ulike bøye- og vridningsresponser i to køller med omtrent samme oppgitte flex. Den testet ikke skuddprestasjon.",
        "Behrmann et al., stick bending and torsion study": "Behrmann mfl., studie av køllers bøying og vridning",
        "Not by itself, and there is no single flex that is best for every player. In a 2026 crossover study, 30 male competitive junior players tested three same-model sticks: their habitual flex and options 15 flex units softer or stiffer. The group’s shooting results were best with its habitual, body-mass-congruent flex, but the study used specific standardized tasks and a selected population. It does not set a flex for every player or predict game performance.": "Ikke alene, og det finnes ingen flex som er best for alle. I en crossoverstudie fra 2026 testet 30 mannlige juniorer på konkurransenivå tre køller av samme modell: sin vanlige flex og alternativer 15 flexenheter mykere eller stivere. Gruppens skuddresultater var best med den vanlige flexen som samsvarte med kroppsvekten. Studien brukte bestemte standardiserte øvelser og et utvalgt utvalg; den fastsetter ikke flex for alle spillere eller forutsier kampresultater.",
        "Read the 2026 study": "Les studien fra 2026", ". A shaft’s response also interacts with strength, timing, technique, final stick length and construction.": ". Skaftets respons påvirkes også av styrke, timing, teknikk, køllens endelige lengde og konstruksjon.",
        "Understand the basics": "Forstå det grunnleggende", "What each equipment adjustment changes": "Hva de ulike utstyrsjusteringene påvirker",
        "These settings affect different parts of your equipment. Knowing which one you are changing makes advice easier to compare.": "Innstillingene påvirker ulike deler av utstyret. Når du vet hva du endrer, blir råd enklere å sammenligne.",
        "Setting": "Innstilling", "What it changes": "Hva den endrer", "What it does not tell you": "Hva den ikke forteller", "Start here": "Start her",
        "Stick flex": "Kølleflex", "How the shaft bends under load. The rating is a starting reference, but it does not capture every model’s bending and torsional behavior.": "Hvor mye skaftet bøyer seg under belastning. Flexverdien er et utgangspunkt, men beskriver ikke bøye- og vridningsresponsen til alle modeller.",
        "It does not guarantee shot speed. Stick length and construction matter too.": "Den garanterer ikke skuddfart. Køllens lengde og konstruksjon har også betydning.", "Flex calculator": "Flexkalkulator",
        "Stick length": "Køllelengde", "Reach, leverage and where the blade meets the ice in your skating stance.": "Rekkevidde, kraftoverføring og hvor bladet møter isen i skøytestillingen din.",
        "There is no single correct height for every position or player; cutting the shaft also changes its feel.": "Det finnes ingen riktig lengde for alle spillere og posisjoner. Kapping endrer også følelsen.", "Length calculator": "Lengdekalkulator",
        "Hollow / sharpening": "Hulsliping / sliping", "The groove across the blade that forms the two edges. A smaller hollow radius makes a deeper groove; ice, technique and load also affect grip.": "Sporet på tvers av jernet som danner de to kantene. En mindre hulradius gir et dypere spor; is, teknikk og belastning påvirker også grepet.",
        "It does not change the blade’s lengthwise rocker or profile.": "Den endrer ikke jernets rocker eller profil langs lengden.", "Sharpening guide": "Guide til skøytesliping",
        "Profile / rocker": "Profil / rocker", "The blade’s lengthwise curve from toe to heel, which changes how its contact region moves as you skate.": "Jernets langsgående kurve fra tå til hæl, som påvirker hvordan kontaktområdet flytter seg når du skøyter.",
        "It does not sharpen the edges or specify the hollow. A profile name alone may not give its exact geometry.": "Den sliper ikke kantene og angir ikke hulslipingen. Profilnavnet alene sier ikke alltid nøyaktig hvilken geometri som brukes.", "Profiling guide": "Guide til skøyteprofilering",
        "For a useful comparison, write down the actual model and setup, change one setting at a time, and judge comfort and control as well as any timed drill.": "Noter modell og oppsett, endre én innstilling om gangen, og vurder komfort og kontroll sammen med eventuelle tider.",
        "A short equipment history": "Et kort utstyrshistorisk tilbakeblikk", "How hockey sticks changed": "Slik har hockeykøllen utviklet seg",
        "One documented example of equipment evolution: materials and construction changed what manufacturers could tune, while player technique and preference remained central.": "Et dokumentert eksempel på utstyrsutvikling: Materialer og konstruksjon ga produsentene nye justeringsmuligheter, mens teknikk og spillerpreferanser fortsatt var viktige.",
        "Period": "Periode", "Documented development": "Dokumentert utvikling", "Why it matters": "Hvorfor det er relevant",
        "Traditional era": "Treets tidsalder", "Wooden sticks, including laminated constructions, were the familiar baseline before newer shaft materials became prominent.": "Trekøller, også laminerte modeller, var den vanlige standarden før nyere skaftmaterialer fikk betydning.",
        "Players developed preferences around the weight, feel and durability of the equipment they knew.": "Spillere utviklet preferanser for vekten, følelsen og holdbarheten til utstyret de kjente.", "Early 1980s": "Tidlig på 1980-tallet",
        "Easton introduced a two-piece design with a hollow aluminum shaft and replaceable wooden blade.": "Easton lanserte en todelt modell med hul aluminiumsstang og utskiftbart treblad.",
        "A shaft and blade that could be replaced separately changed the construction and repair trade-offs.": "Et skaft og blad som kunne byttes hver for seg, endret avveiningene mellom konstruksjon og reparasjon.", "Around 2000": "Rundt år 2000",
        "Easton launched Synergy, its one-piece carbon/Kevlar composite model, with a different weight and flex design.": "Easton lanserte Synergy, sin ettstykkesmodell i karbon/Kevlar-kompositt, med en annen vekt- og flexutforming.",
        "Composite construction gave designers new ways to tune shaft response. A technology milestone does not mean every player benefits from the same flex or kick point.": "Komposittkonstruksjonen ga designerne nye måter å justere skaftresponsen på. Et teknologisk fremskritt betyr ikke at alle spillere bør ha samme flex eller kickpunkt.",
        "Historical context:": "Historisk bakgrunn:", "Los Angeles Times, 2003 report on stick development": "Los Angeles Times, 2003: artikkel om kølleutvikling",
        "It describes Easton’s early aluminum-shaft model and Synergy launch; this is a brief timeline, not a complete history of every maker or invention.": "Artikkelen beskriver Eastons tidlige aluminiumsmodell og lanseringen av Synergy. Dette er en kort tidslinje, ikke en fullstendig historikk over alle produsenter og oppfinnelser.",
        "For players who want to fine-tune": "For spillere som vil finjustere", "Compare equipment changes without guessing": "Sammenlign utstyrsjusteringer systematisk",
        "On-ice hockey testing commonly uses skating tasks such as acceleration, sprinting and changes of direction. A home or team comparison can borrow that principle, but it is not a controlled research trial.": "Isøkter i hockeytester bruker ofte oppgaver som akselerasjon, sprint og retningsendringer. En sammenligning hjemme eller i laget kan bruke samme prinsipp, men er ikke en kontrollert forskningsstudie.",
        "Set a baseline:": "Noter utgangspunktet:", "record the exact stick model, flex, cut length and curve, or the skate steel, hollow and profile. Note when each was last changed.": "noter nøyaktig køllemodell, flex, kappelengde og bladkurve, eller skøytejern, hulsliping og profil. Skriv når hver del sist ble endret.",
        "Change one thing:": "Endre én ting:", "avoid changing flex, length and curve together, or hollow and profile together. Otherwise it is hard to tell what caused a different feel.": "ikke endre flex, lengde og bladkurve samtidig, eller hulsliping og profil samtidig. Ellers er det vanskelig å vite hva som påvirket følelsen.",
        "Repeat comparable tasks:": "Gjenta sammenlignbare øvelser:", "use the same warm-up and repeat a short acceleration, a straight sprint, turns in both directions and stops. Keep the rink and effort as similar as practical.": "bruk samme oppvarming og gjenta en kort akselerasjon, en rett sprint, svinger begge veier og stopp. Hold bane og innsats så like som mulig.",
        "Track more than time:": "Vurder mer enn tiden:", "note control, confidence, comfort and consistency. A faster single run can come from effort or conditions, not only equipment.": "noter kontroll, trygghet, komfort og jevnhet. En raskere enkeltøkt kan skyldes innsats eller forhold, ikke bare utstyret.",
        "For advanced players, measurements are most useful when the test, equipment and conditions are documented. A 2023 review of hockey testing describes on-ice tests for acceleration, speed and agility, while also emphasizing that protocols need to fit the athlete and purpose.": "For viderekomne spillere er målinger mest nyttige når test, utstyr og forhold dokumenteres. En oversikt fra 2023 beskriver istester av akselerasjon, fart og smidighet, og understreker at testopplegget må passe spilleren og formålet.",
        "Read the systematic review": "Les den systematiske oversikten",
        "Should I follow a calculator result exactly?": "Bør jeg følge kalkulatorresultatet nøyaktig?",
        "No. Treat it as a starting estimate. Brand specifications, stick construction, final cut length, skating technique, fit and personal comfort can change what works. When possible, compare a nearby option before replacing equipment.": "Nei. Se på det som et utgangspunkt. Merke, køllens konstruksjon og endelige lengde, skøyteteknikk, passform og komfort påvirker hva som fungerer. Sammenlign om mulig et nærliggende alternativ før du bytter utstyr.",
        "Does a higher-priced or NHL-used setup mean it is better for me?": "Er dyrere utstyr eller NHL-utstyr bedre for meg?",
        "No. Professional players may use customized equipment matched to their body, technique and preferences. Price and pro use do not establish that a setup will improve another player’s performance. Choose based on fit, needs and a careful trial.": "Nei. Proffspillere kan bruke tilpasset utstyr som passer kroppen, teknikken og preferansene deres. Pris og bruk i NHL viser ikke at oppsettet forbedrer prestasjonen til andre. Velg ut fra passform og behov, og prøv utstyret grundig.",
        "Can a more flexible stick make my shot faster?": "Kan en mykere kølle gjøre skuddet raskere?",
        "Not by itself. A shaft bends under load and its response interacts with the player’s strength, timing, technique, stick length and construction. A flex that is easier for one player to load may feel unstable or difficult to control for another.": "Ikke alene. Skaftet bøyes under belastning, og responsen påvirkes av styrke, timing, teknikk, køllelengde og konstruksjon. En flex som er enkel for én spiller å lade, kan føles ustabil eller vanskelig å kontrollere for en annen.",
        "Start with the flex guide": "Start med flexguiden",
        "How do I know whether an equipment change helped?": "Hvordan vet jeg om en utstyrsjustering hjalp?",
        "Record the old and new setup, change one variable at a time, and repeat comparable skating or shooting tasks over more than one session. Compare feel and consistency alongside times; one result is not proof that the equipment caused the difference.": "Noter det gamle og nye oppsettet, endre én variabel om gangen, og gjenta sammenlignbare skøyte- eller skuddøvelser i flere økter. Sammenlign følelse og jevnhet med tidene; ett resultat beviser ikke at utstyret forårsaket forskjellen."
      },
      flex: {
        "Free hockey equipment calculator": "Gratis kalkulator for hockeyutstyr",
        "Hockey Stick Flex Calculator": "Flexkalkulator for hockeykøller",
        "Wondering what flex hockey stick you should use? Enter your details to get a recommended flex, practical range and an explanation you can use when shopping.": "Lurer du på hvilken flex du bør bruke? Skriv inn opplysningene dine for å få anbefalt flex, et praktisk intervall og en forklaring du kan bruke når du handler.",
        "Find your starting point": "Finn utgangspunktet ditt", "What flex hockey stick should I use?": "Hvilken flex bør jeg bruke?",
        "Stick flex describes how much a shaft bends under load. The right flex helps you load shots without sacrificing accuracy, puck control or comfort. This hockey stick flex calculator combines the traditional weight-based rule with height, age group, skill level and playing style.": "Kølleflex beskriver hvor mye skaftet bøyer seg under belastning. Riktig flex gjør det lettere å lade skudd uten å ofre presisjon, puckkontroll eller komfort. Kalkulatoren kombinerer den tradisjonelle vektregelen med høyde, aldersgruppe, ferdighetsnivå og spillestil.",
        "Results are a starting recommendation, not a strict rule. Try a nearby flex when possible, especially if you cut the stick shorter or are between age categories.": "Resultatet er en anbefaling, ikke en fast regel. Prøv gjerne en nærliggende flex, særlig hvis du kapper køllen eller er mellom aldersgrupper.",
        "Personalized recommendation": "Personlig anbefaling", "Calculate your stick flex": "Beregn kølleflexen din",
        "Calculate recommended flex": "Beregn anbefalt flex", "Your recommendation": "Din anbefaling", "Flex range:": "Flexintervall:",
        "Enter your details to see your personalized explanation.": "Skriv inn opplysningene dine for å se din personlige forklaring.",
        "Test the recommended flex and one step above or below. Cutting a stick shorter makes it feel stiffer.": "Test anbefalt flex og ett trinn over eller under. En kortere kølle føles stivere.",
        "Quick reference": "Hurtigreferanse", "Common hockey stick flex recommendations": "Vanlige anbefalinger for hockeykølleflex",
        "Use these broad ranges as a youth hockey stick flex chart and senior hockey stick flex chart. Player strength and final stick height can move the best choice.": "Bruk disse brede intervallene som oversikt for ungdoms- og seniorkøller. Spillerens styrke og køllens endelige lengde kan påvirke valget.",
        "Player group": "Spillergruppe", "Typical weight": "Typisk vekt", "Common flex": "Vanlig flex", "Best starting point": "Beste utgangspunkt",
        "Easy to load": "Lett å belaste", "Balanced control": "Balansert kontroll", "Comfort and release": "Komfort og skudd", "Load and stability": "Belastning og stabilitet", "Strength and power": "Styrke og kraft",
        "Understand your result": "Forstå resultatet", "How to choose the best hockey stick flex": "Slik velger du riktig hockeykølleflex",
        "Three flex adjustments that matter": "Tre viktige flexjusteringer", "Stick height:": "Køllelengde:", "Skill level:": "Ferdighetsnivå:", "Playing style:": "Spillestil:",
        "Check your stick length →": "Sjekk køllelengden →", "Read the skate sharpening guide →": "Les guiden til skøytesliping →",
        "Shop smarter": "Handle smartere", "Compare sticks by flex": "Sammenlign køller etter flex", "Browse hockey sticks →": "Se hockeykøller →", "Common questions": "Vanlige spørsmål", "Hockey stick flex FAQ": "Vanlige spørsmål om hockeykølleflex",
        "What is the best hockey stick flex?": "Hva er den beste hockeykølleflexen?", "What flex should a youth hockey player use?": "Hvilken flex bør en ungdomsspiller bruke?", "Does stick height change flex?": "Påvirker køllelengden flexen?", "Can I use this as a senior hockey stick flex chart?": "Kan jeg bruke dette som flexoversikt for seniorkøller?"
      },
      length: {
        "Free hockey equipment calculator": "Gratis kalkulator for hockeyutstyr", "Hockey Stick Length Calculator": "Kalkulator for hockeykøllelengde",
        "Find the correct hockey stick length for your height, skates, age group and playing position.": "Finn riktig hockeykøllelengde ut fra høyde, skøyter, aldersgruppe og posisjon.",
        "Choose the right size": "Velg riktig størrelse", "How long should my hockey stick be?": "Hvor lang bør hockeykøllen være?",
        "Personalized recommendation": "Personlig anbefaling", "Calculate your stick length": "Beregn køllelengden din", "Player height": "Spillerens høyde",
        "Enter height in centimetres.": "Skriv inn høyden i centimeter.", "Calculate stick length": "Beregn køllelengde", "Recommended stick length": "Anbefalt køllelengde", "Acceptable range:": "Akseptabelt intervall:",
        "With skates on, many players prefer the top near the chin. Always check blade contact and stance before cutting.": "Med skøyter på foretrekker mange at toppen når nær haken. Sjekk at køllebladet har kontakt med isen og at du står naturlig før du kapper.",
        "Hockey stick sizing chart": "Størrelsestabell for hockeykøller", "Category": "Kategori", "Typical height": "Typisk høyde", "Stick class": "Kølleklasse", "Approx. length": "Omtrentlig lengde",
        "Defense preference": "Backpreferanse", "Any category": "Alle kategorier", "Same class": "Samme klasse", "Add about 1–2 in": "Legg til omtrent 2–5 cm", "Buying guide": "Kjøpsguide",
        "How to choose the correct hockey stick length": "Slik velger du riktig hockeykøllelengde", "Hockey stick length buying tips": "Kjøpstips for hockeykøller",
        "Check the blade:": "Sjekk bladet:", "Position is a preference:": "Posisjon er en preferanse:", "Calculate your stick flex →": "Beregn kølleflex →", "Find sticks by size": "Finn køller etter størrelse",
        "Hockey stick length FAQ": "Vanlige spørsmål om hockeykøllelengde", "Should a hockey stick reach my chin or nose?": "Bør hockeykøllen nå haken eller nesen?",
        "Do defense players need a longer stick?": "Trenger backer en lengre kølle?", "What size hockey stick does a youth player need?": "Hvilken størrelse hockeykølle trenger en ungdomsspiller?", "Can I cut a hockey stick shorter?": "Kan jeg kappe en hockeykølle kortere?"
      },
      sharpening: {
        "Free hockey equipment guide": "Gratis guide til hockeyutstyr", "Hockey Skate Sharpening Guide": "Guide til skøytesliping",
        "Find a standard starting hollow for grip and glide, then learn what to try next when your edges do not feel right.": "Finn en standard slipeprofil for grep og glid, og lær hva du kan prøve når kantene ikke føles riktige.",
        "Choose your hollow": "Velg slipeprofil", "What hollow should I use?": "Hvilken slipeprofil bør jeg bruke?",
        "The hollow is the curved groove cut between the two edges of a skate blade. A smaller number, such as 1/2 inch, cuts a deeper groove and usually gives more grip. A larger number, such as 3/4 inch, gives a shallower groove and usually more glide.": "Slipeprofilen er den buede rillen mellom skøytejernets to kanter. Et lavere tall, som 1/2 tomme, lager en dypere rille og gir vanligvis mer grep. Et høyere tall, som 3/4 tomme, lager en grunnere rille og gir vanligvis mer glid.",
        "There is no single best hockey skate hollow. This calculator gives you a sensible starting point using weight, skill, ice and preference. Your sharpener, skating technique and actual feel should make the final decision.": "Det finnes ikke en eneste beste slipeprofil for hockeyskøyter. Denne kalkulatoren gir deg et fornuftig utgangspunkt basert på vekt, ferdighet, is og preferanse. Din skøytesliper, teknikk og faktisk følelse bør avgjøre det endelige valget.",
        "Find your starting hollow": "Finn din startslipeprofil", "Find my hollow": "Finn min slipeprofil", "Recommended hollow radius": "Anbefalt sliperadius", "Alternative options:": "Alternative valg:",
        "Skate sharpening chart": "Tabell for skøytesliping", "These are general starting points. Weight, technique and ice temperature can change how each radius feels.": "Dette er generelle utgangspunkter. Vekt, teknikk og istemperatur kan endre hvordan hver radius føles.",
        "Hollow": "Slipeprofil", "Feel": "Følelse", "Good for": "Passer for", "Trade-off": "Ulempe", "Compare your options": "Sammenlign alternativene dine",
        "Radius comparison: grip vs glide": "Radii sammenlignet: grep mot glid", "Radius": "Radius", "Edge bite": "Kantgrep", "Glide": "Glid", "Beginner note": "Nybegynnertips",
        "Beginner guide": "Nybegynnerguide", "How to adjust your sharpening": "Slik justerer du slipingen", "If your skates slip during stops or turns, try a smaller hollow for more bite. If your legs feel tired, your skates feel stuck to the ice or you want easier speed, try a larger hollow for more glide.": "Hvis skøytene glir i stopp eller svinger, prøv en mindre slipeprofil for mer bitt. Hvis beina blir trøtte, skøytene føles fast på isen, eller du vil ha enklere fart, prøv en større slipeprofil for mer glid.",
        "5/8 vs 1/2 skate sharpening": "5/8 vs 1/2 skøytesliping", "The difference is simple: 1/2 inch is deeper and more aggressive, while 5/8 inch is shallower and more forgiving. Start at 5/8 unless you know you need extra grip, then test 1/2 if you are sliding out on hard ice.": "Forskjellen er enkel: 1/2 tomme er dypere og mer aggressiv, mens 5/8 tomme er grunnere og mer tilgivende. Start på 5/8 med mindre du vet at du trenger ekstra grep, og prøv deretter 1/2 hvis du glir ut på hard is.",
        "Calculate your stick flex →": "Beregn kølleflexen din →", "Find your stick length →": "Finn køllelengden din →",
        "Protect your edges": "Beskytt kantene", "Shop skate care essentials": "Kjøp utstyr til skøytepleie", "Browse skate accessories →": "Se skøyteutstyr →", "Hockey skate sharpening FAQ": "Vanlige spørsmål om skøytesliping",
        "What hollow should I use for hockey skates?": "Hvilken slipeprofil bør jeg bruke på hockeyskøyter?", "What is the best hockey skate hollow?": "Hva er den beste slipeprofilen for hockeyskøyter?",
        "What is the difference between 5/8 and 1/2 skate sharpening?": "Hva er forskjellen på 5/8 og 1/2 skøytesliping?", "How do I choose between 3/4 and 7/8?": "Hvordan velger jeg mellom 3/4 og 7/8?", "How often should hockey skates be sharpened?": "Hvor ofte bør hockeyskøyter slipes?"
      }
    },
    da: {
      home: {
        "Simple tools for better hockey gear decisions": "Enkle værktøjer til bedre beslutninger om hockeyudstyr",
        "Choose hockey gear with confidence.": "Vælg hockeyudstyr på et oplyst grundlag.",
        "Free, practical calculators and guides for players, parents and coaches. Get a useful starting point in under a minute.": "Gratis beregnere og praktiske vejledninger hjælper spillere, forældre og trænere med at finde et godt udgangspunkt på under et minut.",
        "Practical hockey equipment guides": "Praktiske vejledninger om hockeyudstyr",
        "Make informed choices about hockey equipment.": "Træf velovervejede valg af hockeyudstyr.",
        "Free calculators and practical guides help players, parents and coaches find a starting point for stick flex, stick length, skate sharpening and skate profiling.": "Gratis beregnere og praktiske vejledninger hjælper spillere, forældre og trænere med at finde et godt udgangspunkt for stavens flex og længde samt slibning og profilering af skøjter.",
        "Calculate stick flex": "Beregn stavflex", "Explore skate profiling": "Se guiden til skøjteprofilering",
        "Free hockey tools and guides": "Gratis hockeyværktøjer og vejledninger", "Choose a practical starting point": "Find et godt udgangspunkt",
        "Find a practical starting flex based on weight, position and playing style.": "Find et godt udgangspunkt for stavens flex ud fra vægt, position og spillestil.",
        "Learn where your stick should reach in skates and in shoes.": "Se, hvor staven bør nå, når du har skøjter eller sko på.",
        "Choose a starting hollow for grip, glide, weight and ice conditions.": "Find en passende sliberadius med hensyn til greb, glid, spillerens vægt og isforhold.",
        "Hockey Skate Profiling Guide": "Guide til skøjteprofilering",
        "Understand blade profiles, rocker, pitch and how to discuss a change with your skate technician.": "Lær om skøjteprofiler, rocker og pitch, og få hjælp til at tale med din skøjtesliber om ændringer.",
        "Made for players, parents and coaches": "Til spillere, forældre og trænere",
        "Clear guidance. No one-size-fits-all answers.": "Klare råd uden løsninger, der skal passe til alle.",
        "Every calculator gives a starting point, not a personal fitting. Compare small changes, consider comfort and technique, and ask a qualified coach or skate sharpener when unsure.": "Beregnerne giver et udgangspunkt, men erstatter ikke individuel vejledning. Prøv små ændringer, tag hensyn til komfort og teknik, og spørg en kvalificeret træner eller en fagperson med erfaring i skøjteslibning, hvis du er i tvivl.",
        "Read how we research recommendations and handle uncertainty.": "Læs, hvordan vi undersøger anbefalingerne og beskriver usikkerheden.",
        "Guides for better-informed choices": "Vejledninger til velovervejede valg", "Go deeper on hockey equipment": "Læs mere om hockeyudstyr",
        "Youth hockey stick sizing": "Størrelsesguide til ungdomsstave",
        "Compare stick length and flex considerations for young players.": "Sammenlign anbefalinger om stavlængde og flex til unge spillere.",
        "Read the youth sizing guide →": "Læs størrelsesguiden til ungdomsstave →",
        "Hockey stick flex by weight": "Hockeystavens flex efter vægt",
        "Use broad weight ranges as a starting reference, not a fixed rule.": "Brug brede vægtintervaller som udgangspunkt, ikke som en fast regel.",
        "View the flex chart →": "Se flexoversigten →",
        "5/8 vs 1/2 skate sharpening": "5/8 eller 1/2 ved skøjteslibning",
        "Understand how hollow radius affects the balance between grip and glide.": "Forstå, hvordan sliberadius påvirker balancen mellem greb og glid.",
        "Compare hollow sizes →": "Sammenlign sliberadier →", "Explore skate profiling →": "Se guiden til skøjteprofilering →",
        "Common questions": "Ofte stillede spørgsmål", "Hockey equipment FAQs": "Ofte stillede spørgsmål om hockeyudstyr",
        "How do I choose hockey stick flex?": "Hvordan vælger jeg flex på en hockeystav?",
        "Use weight as one starting reference, then consider strength, age, shooting style and final stick length. Test a nearby softer or stiffer flex when possible.": "Brug vægten som ét udgangspunkt, og tag også højde for styrke, alder, skudstil og stavens endelige længde. Prøv om muligt en lidt blødere eller stivere flex.",
        "Use the flex calculator.": "Prøv flexberegneren.",
        "How long should a hockey stick be?": "Hvor lang skal en hockeystav være?",
        "There is no single correct length for every player. Check the stick in your skating stance and consider blade contact, position and comfort before cutting.": "Der findes ikke én længde, der passer til alle. Kontrollér staven i din normale skøjtestilling, og tag højde for klingens kontakt med isen, position og komfort, før du afkorter den.",
        "Estimate a starting length.": "Beregn en vejledende stavlængde.",
        "What is the difference between skate sharpening and profiling?": "Hvad er forskellen på skøjteslibning og profilering?",
        "Sharpening creates the hollow between the blade’s edges; profiling shapes the blade’s lengthwise rocker and contact area. They affect different parts of how a skate feels.": "Slibning skaber den konkave rille mellem skøjtens to skær. Profilering former skøjtejernets kurve på langs og kontaktfladen mod isen. De to ændringer påvirker skøjten forskelligt.",
        "Read the profiling guide": "Læs guiden om skøjteprofilering", "the sharpening guide": "guiden om skøjteslibning",
        "About Hockey Tools": "Om Hockey Tools", "Practical information, sources and clear limitations": "Praktisk viden, kilder og tydelige begrænsninger",
        "Hockey Tools is an independent educational resource edited by Martin Sjöberg, with Gabriel’s perspective from learning and playing hockey. Learn how we assess sources, explain uncertainty and keep recommendations in context.": "Hockey Tools er en uafhængig vidensressource, som redigeres af Martin Sjöberg. Gabriel bidrager med perspektiver fra sin egen læring og erfaring med hockey. Læs, hvordan vi vurderer kilder, forklarer usikkerhed og sætter anbefalingerne i den rette sammenhæng.",
        "Our approach and authors →": "Vores metode og skribenter →",
        "Start with stick flex": "Start med stavflex", "Three free tools": "Tre gratis værktøjer", "Build a better setup": "Skab et bedre setup",
        "Made for every bench": "Til alle spillere", "Useful advice, not gear jargon.": "Nyttige råd uden udstyrsjargon.",
        "Every result is a starting point. Comfort, confidence and ice time matter more than a perfect number. Test small changes and ask a qualified skate sharpener or coach when in doubt.": "Hvert resultat er et udgangspunkt. Komfort, selvtillid og tid på isen betyder mere end et perfekt tal. Afprøv små ændringer, og spørg en kvalificeret skøjtesliber eller træner, hvis du er i tvivl.",
        "Youth players": "Ungdomsspillere", "Adult recreational players": "Voksne motionsspillere", "Competitive players": "Konkurrencespillere",
        "Parents": "Forældre", "Hockey coaches": "Hockeytrænere", "Calculate flex →": "Beregn flex →", "Find stick length →": "Find stavlængde →", "Choose a hollow →": "Vælg sliberadius →",
        "Hockey Stick Flex Calculator": "Beregner til hockeystavens flex", "Hockey Stick Length Calculator": "Beregner til hockeystavens længde", "Skate Sharpening Guide": "Guide til skøjteslibning",
        "A 2014 bench study found different bending and torsional responses in two sticks with similar published flex ratings; it did not test shooting performance.": "En laboratorieundersøgelse fra 2014 fandt forskellige bøje- og vridningsreaktioner i to stave med lignende oplyst flex. Den målte ikke skudpræstation.",
        "Behrmann et al., stick bending and torsion study": "Behrmann m.fl., undersøgelse af stavens bøjning og vridning",
        "Not by itself, and there is no single flex that is best for every player. In a 2026 crossover study, 30 male competitive junior players tested three same-model sticks: their habitual flex and options 15 flex units softer or stiffer. The group’s shooting results were best with its habitual, body-mass-congruent flex, but the study used specific standardized tasks and a selected population. It does not set a flex for every player or predict game performance.": "Ikke i sig selv, og der findes ikke én flex, der er bedst for alle. I en crossoverundersøgelse fra 2026 testede 30 mandlige juniorer på konkurrenceniveau tre stave af samme model: deres sædvanlige flex samt muligheder 15 flexenheder blødere eller stivere. Gruppens skudresultater var bedst med den sædvanlige flex, der svarede til kropsvægten. Undersøgelsen brugte bestemte standardiserede øvelser og en udvalgt gruppe; den fastlægger ikke flex for alle spillere eller forudsiger kamppræstation.",
        "Read the 2026 study": "Læs undersøgelsen fra 2026", ". A shaft’s response also interacts with strength, timing, technique, final stick length and construction.": ". Skaftets respons afhænger også af styrke, timing, teknik, stavens endelige længde og konstruktion.",
        "Understand the basics": "Forstå det grundlæggende", "What each equipment adjustment changes": "Hvad de enkelte udstyrsjusteringer påvirker",
        "These settings affect different parts of your equipment. Knowing which one you are changing makes advice easier to compare.": "Indstillingerne påvirker forskellige dele af udstyret. Når du ved, hvad du ændrer, er råd nemmere at sammenligne.",
        "Setting": "Indstilling", "What it changes": "Hvad den ændrer", "What it does not tell you": "Hvad den ikke fortæller", "Start here": "Start her",
        "Stick flex": "Stavflex", "How the shaft bends under load. The rating is a starting reference, but it does not capture every model’s bending and torsional behavior.": "Hvor meget skaftet bøjer under belastning. Flexværdien er et udgangspunkt, men beskriver ikke alle modellers bøje- og vridningsreaktion.",
        "It does not guarantee shot speed. Stick length and construction matter too.": "Den garanterer ikke skudhastighed. Stavens længde og konstruktion spiller også ind.", "Flex calculator": "Flexberegner",
        "Stick length": "Stavlængde", "Reach, leverage and where the blade meets the ice in your skating stance.": "Rækkevidde, kraftoverførsel og hvor bladet møder isen i din skøjtestilling.",
        "There is no single correct height for every position or player; cutting the shaft also changes its feel.": "Der findes ikke én rigtig længde til alle positioner og spillere. Afkortning ændrer også følelsen.", "Length calculator": "Længdeberegner",
        "Hollow / sharpening": "Sliberadius / slibning", "The groove across the blade that forms the two edges. A smaller hollow radius makes a deeper groove; ice, technique and load also affect grip.": "Rillen på tværs af klingen, som danner de to skær. En mindre radius giver en dybere rille; is, teknik og belastning påvirker også grebet.",
        "It does not change the blade’s lengthwise rocker or profile.": "Den ændrer ikke klingens rocker eller profil på langs.", "Sharpening guide": "Guide til skøjteslibning",
        "Profile / rocker": "Profil / rocker", "The blade’s lengthwise curve from toe to heel, which changes how its contact region moves as you skate.": "Klingens langsgående kurve fra tå til hæl, som påvirker, hvordan kontaktområdet flytter sig, når du skøjter.",
        "It does not sharpen the edges or specify the hollow. A profile name alone may not give its exact geometry.": "Den sliber ikke skærene og angiver ikke sliberadius. Profilnavnet alene fortæller ikke altid den præcise geometri.", "Profiling guide": "Guide til skøjteprofilering",
        "For a useful comparison, write down the actual model and setup, change one setting at a time, and judge comfort and control as well as any timed drill.": "Notér model og opsætning, ændr én indstilling ad gangen, og vurder komfort og kontrol sammen med eventuelle tider.",
        "A short equipment history": "Et kort udstyrshistorisk tilbageblik", "How hockey sticks changed": "Sådan har hockeystaven udviklet sig",
        "One documented example of equipment evolution: materials and construction changed what manufacturers could tune, while player technique and preference remained central.": "Et dokumenteret eksempel på udstyrets udvikling: Materialer og konstruktion gav producenterne nye muligheder, mens spillernes teknik og præferencer stadig var afgørende.",
        "Period": "Periode", "Documented development": "Dokumenteret udvikling", "Why it matters": "Hvorfor det er relevant",
        "Traditional era": "Træstavens tidsalder", "Wooden sticks, including laminated constructions, were the familiar baseline before newer shaft materials became prominent.": "Træstave, herunder laminerede modeller, var den velkendte standard, før nyere skaftmaterialer blev udbredt.",
        "Players developed preferences around the weight, feel and durability of the equipment they knew.": "Spillere udviklede præferencer ud fra vægten, følelsen og holdbarheden af det udstyr, de kendte.", "Early 1980s": "Begyndelsen af 1980’erne",
        "Easton introduced a two-piece design with a hollow aluminum shaft and replaceable wooden blade.": "Easton lancerede en todelt konstruktion med et hult aluminiumskaft og en udskiftelig træblad.",
        "A shaft and blade that could be replaced separately changed the construction and repair trade-offs.": "Et skaft og blad, der kunne udskiftes hver for sig, ændrede afvejningen mellem konstruktion og reparation.", "Around 2000": "Omkring år 2000",
        "Easton launched Synergy, its one-piece carbon/Kevlar composite model, with a different weight and flex design.": "Easton lancerede Synergy, sin étstyksmodel i kulfiber/Kevlar-komposit, med en ny vægt- og flexkonstruktion.",
        "Composite construction gave designers new ways to tune shaft response. A technology milestone does not mean every player benefits from the same flex or kick point.": "Kompositkonstruktionen gav designerne nye måder at tilpasse skaftets respons på. Et teknologisk fremskridt betyder ikke, at alle spillere har gavn af samme flex eller kickpoint.",
        "Historical context:": "Historisk baggrund:", "Los Angeles Times, 2003 report on stick development": "Los Angeles Times, 2003: artikel om stavens udvikling",
        "It describes Easton’s early aluminum-shaft model and Synergy launch; this is a brief timeline, not a complete history of every maker or invention.": "Artiklen beskriver Eastons tidlige aluminiumskaft og lanceringen af Synergy. Dette er en kort tidslinje, ikke en fuldstændig historie om alle producenter og opfindelser.",
        "For players who want to fine-tune": "Til spillere, der vil finjustere", "Compare equipment changes without guessing": "Sammenlign udstyrsændringer systematisk",
        "On-ice hockey testing commonly uses skating tasks such as acceleration, sprinting and changes of direction. A home or team comparison can borrow that principle, but it is not a controlled research trial.": "Hockeytest på is bruger ofte øvelser som acceleration, sprint og retningsskift. En personlig eller holdbaseret sammenligning kan bruge samme princip, men er ikke et kontrolleret forskningsforsøg.",
        "Set a baseline:": "Notér udgangspunktet:", "record the exact stick model, flex, cut length and curve, or the skate steel, hollow and profile. Note when each was last changed.": "notér præcis stavmodel, flex, afkortet længde og kurve eller skøjtestål, sliberadius og profil. Skriv, hvornår hver del sidst blev ændret.",
        "Change one thing:": "Ændr én ting:", "avoid changing flex, length and curve together, or hollow and profile together. Otherwise it is hard to tell what caused a different feel.": "ændr ikke flex, længde og kurve på samme tid eller sliberadius og profil sammen. Ellers er det svært at vide, hvad der ændrede følelsen.",
        "Repeat comparable tasks:": "Gentag sammenlignelige øvelser:", "use the same warm-up and repeat a short acceleration, a straight sprint, turns in both directions and stops. Keep the rink and effort as similar as practical.": "brug samme opvarmning, og gentag en kort acceleration, en lige sprint, sving i begge retninger og stop. Hold bane og indsats så ens som muligt.",
        "Track more than time:": "Vurdér mere end tiden:", "note control, confidence, comfort and consistency. A faster single run can come from effort or conditions, not only equipment.": "notér kontrol, tryghed, komfort og stabilitet. En hurtigere enkeltpræstation kan skyldes indsats eller forhold, ikke kun udstyret.",
        "For advanced players, measurements are most useful when the test, equipment and conditions are documented. A 2023 review of hockey testing describes on-ice tests for acceleration, speed and agility, while also emphasizing that protocols need to fit the athlete and purpose.": "For øvede spillere er målinger mest nyttige, når test, udstyr og forhold er dokumenteret. En oversigt fra 2023 beskriver istest af acceleration, fart og smidighed og understreger, at testmetoden skal passe til spilleren og formålet.",
        "Read the systematic review": "Læs den systematiske oversigt",
        "Should I follow a calculator result exactly?": "Skal jeg følge beregnerens resultat præcist?",
        "No. Treat it as a starting estimate. Brand specifications, stick construction, final cut length, skating technique, fit and personal comfort can change what works. When possible, compare a nearby option before replacing equipment.": "Nej. Se det som et udgangspunkt. Mærke, stavens konstruktion og endelige længde, skøjteteknik, pasform og komfort påvirker, hvad der fungerer. Sammenlign om muligt en nærliggende mulighed, før du skifter udstyr.",
        "Does a higher-priced or NHL-used setup mean it is better for me?": "Er dyrere udstyr eller NHL-udstyr bedre for mig?",
        "No. Professional players may use customized equipment matched to their body, technique and preferences. Price and pro use do not establish that a setup will improve another player’s performance. Choose based on fit, needs and a careful trial.": "Nej. Professionelle spillere kan bruge udstyr, der er tilpasset deres krop, teknik og præferencer. Pris og brug i NHL viser ikke, at det forbedrer en anden spillers præstation. Vælg efter pasform og behov, og prøv udstyret grundigt.",
        "Can a more flexible stick make my shot faster?": "Kan en mere fleksibel stav gøre mit skud hurtigere?",
        "Not by itself. A shaft bends under load and its response interacts with the player’s strength, timing, technique, stick length and construction. A flex that is easier for one player to load may feel unstable or difficult to control for another.": "Ikke i sig selv. Skaftet bøjer under belastning, og responsen afhænger også af spillerens styrke, timing, teknik, stavlængde og konstruktion. En flex, der er let at belaste for én spiller, kan føles ustabil eller svær at styre for en anden.",
        "Start with the flex guide": "Start med flexguiden",
        "How do I know whether an equipment change helped?": "Hvordan ved jeg, om en udstyrsændring hjalp?",
        "Record the old and new setup, change one variable at a time, and repeat comparable skating or shooting tasks over more than one session. Compare feel and consistency alongside times; one result is not proof that the equipment caused the difference.": "Notér det gamle og nye setup, ændr én variabel ad gangen, og gentag sammenlignelige skøjte- eller skudøvelser over flere træninger. Sammenlign følelsen og stabiliteten med tiderne; ét resultat beviser ikke, at udstyret skabte forskellen."
      },
      flex: {
        "Free hockey equipment calculator": "Gratis beregner til hockeyudstyr", "Hockey Stick Flex Calculator": "Beregner til hockeystavens flex",
        "Wondering what flex hockey stick you should use? Enter your details to get a recommended flex, practical range and an explanation you can use when shopping.": "Er du i tvivl om hvilken flex du skal bruge? Indtast dine oplysninger for at få en anbefalet flex, et praktisk interval og en forklaring til indkøb.",
        "Find your starting point": "Find dit udgangspunkt", "What flex hockey stick should I use?": "Hvilken flex skal jeg bruge?", "Personalized recommendation": "Personlig anbefaling",
        "Calculate your stick flex": "Beregn din stavflex", "Calculate recommended flex": "Beregn anbefalet flex", "Your recommendation": "Din anbefaling", "Flex range:": "Flexinterval:",
        "Enter your details to see your personalized explanation.": "Indtast dine oplysninger for at se din personlige forklaring.", "Quick reference": "Hurtig reference",
        "Common hockey stick flex recommendations": "Almindelige anbefalinger til hockeystavens flex", "Player group": "Spillergruppe", "Typical weight": "Typisk vægt",
        "Common flex": "Almindelig flex", "Best starting point": "Bedste udgangspunkt", "Easy to load": "Let at belaste", "Balanced control": "Balanceret kontrol",
        "Understand your result": "Forstå dit resultat", "How to choose the best hockey stick flex": "Sådan vælger du den rigtige hockeystavflex",
        "Three flex adjustments that matter": "Tre vigtige flexjusteringer", "Stick height:": "Stavlængde:", "Skill level:": "Færdighedsniveau:", "Playing style:": "Spillestil:",
        "Shop smarter": "Handl smartere", "Compare sticks by flex": "Sammenlign stave efter flex", "Browse hockey sticks →": "Se hockey stave →", "Common questions": "Ofte stillede spørgsmål", "Hockey stick flex FAQ": "FAQ om hockeystavens flex",
        "What is the best hockey stick flex?": "Hvad er den bedste hockeystavflex?", "What flex should a youth hockey player use?": "Hvilken flex skal en ungdomsspiller bruge?", "Does stick height change flex?": "Ændrer stavlængden flex?", "Can I use this as a senior hockey stick flex chart?": "Kan jeg bruge dette som flexoversigt for seniorstave?"
      },
      length: {
        "Free hockey equipment calculator": "Gratis beregner til hockeyudstyr", "Hockey Stick Length Calculator": "Beregner til hockeystavens længde",
        "Find the correct hockey stick length for your height, skates, age group and playing position.": "Find den rigtige hockeystavlængde ud fra højde, skøjter, aldersgruppe og position.",
        "Choose the right size": "Vælg den rigtige størrelse", "How long should my hockey stick be?": "Hvor lang skal min hockeystav være?",
        "Personalized recommendation": "Personlig anbefaling", "Calculate your stick length": "Beregn din stavlængde", "Player height": "Spillerens højde",
        "Enter height in centimetres.": "Indtast højden i centimeter.", "Calculate stick length": "Beregn stavlængde", "Recommended stick length": "Anbefalet stavlængde", "Acceptable range:": "Acceptabelt interval:",
        "Hockey stick sizing chart": "Størrelsestabel for hockeystave", "Category": "Kategori", "Typical height": "Typisk højde", "Stick class": "Stavklasse", "Approx. length": "Omtrentlig længde",
        "Buying guide": "Købsvejledning", "How to choose the correct hockey stick length": "Sådan vælger du den rigtige hockeystavlængde", "Hockey stick length FAQ": "FAQ om hockeystavlængde",
        "Should a hockey stick reach my chin or nose?": "Skal hockeystaven nå min hage eller næse?", "Do defense players need a longer stick?": "Har forsvarsspillere brug for en længere stav?", "Can I cut a hockey stick shorter?": "Kan jeg afkorte en hockeystav?"
      },
      sharpening: {
        "Free hockey equipment guide": "Gratis guide til hockeyudstyr", "Hockey Skate Sharpening Guide": "Guide til skøjteslibning",
        "Find a standard starting hollow for grip and glide, then learn what to try next when your edges do not feel right.": "Find en standard sliberadius til greb og glid, og lær hvad du kan prøve, når kanterne ikke føles rigtige.",
        "Choose your hollow": "Vælg sliberadius", "What hollow should I use?": "Hvilken sliberadius skal jeg bruge?",
        "The hollow is the curved groove cut between the two edges of a skate blade. A smaller number, such as 1/2 inch, cuts a deeper groove and usually gives more grip. A larger number, such as 3/4 inch, gives a shallower groove and usually more glide.": "Sliberadiusen er den buede rille mellem skøjteklingens to kanter. Et lavere tal, som 1/2 tomme, skaber en dybere rille og giver normalt mere greb. Et højere tal, som 3/4 tomme, skaber en lavere rille og giver normalt mere glid.",
        "There is no single best hockey skate hollow. This calculator gives you a sensible starting point using weight, skill, ice and preference. Your sharpener, skating technique and actual feel should make the final decision.": "Der er ikke en enkelt bedste sliberadius til hockeyskøjter. Denne beregner giver dig et fornuftigt udgangspunkt baseret på vægt, færdighed, is og præference. Din skøjteforhandler, teknik og faktiske følelse skal afgøre det endelige valg.",
        "Find your starting hollow": "Find din startsradius", "Find my hollow": "Find min sliberadius", "Recommended hollow radius": "Anbefalet sliberadius", "Alternative options:": "Alternative muligheder:",
        "Skate sharpening chart": "Tabel over skøjteslibning", "Hollow": "Sliberadius", "Feel": "Følelse", "Good for": "God til", "Trade-off": "Ulempe",
        "Compare your options": "Sammenlign dine muligheder", "Radius comparison: grip vs glide": "Sammenligning: greb mod glid", "Beginner guide": "Begynderguide",
        "How to adjust your sharpening": "Sådan justerer du slibningen", "If your skates slip during stops or turns, try a smaller hollow for more bite. If your legs feel tired, your skates feel stuck to the ice or you want easier speed, try a larger hollow for more glide.": "Hvis dine skøjter glider i stop eller sving, prøv en mindre sliberadius for mere greb. Hvis dine ben bliver trætte, føles skøjterne fast på isen, eller du vil have lettere fart, prøv en større sliberadius for mere glid.",
        "5/8 vs 1/2 skate sharpening": "5/8 vs 1/2 skøjteslibning", "The difference is simple: 1/2 inch is deeper and more aggressive, while 5/8 inch is shallower and more forgiving. Start at 5/8 unless you know you need extra grip, then test 1/2 if you are sliding out on hard ice.": "Forskellen er enkel: 1/2 tomme er dybere og mere aggressiv, mens 5/8 tomme er grundere og mere tilgivende. Start på 5/8, medmindre du ved, at du har brug for ekstra greb, og prøv derefter 1/2, hvis du glider ud på hård is.",
        "Calculate your stick flex →": "Beregn din stavflex →", "Find your stick length →": "Find din stavlængde →", "Protect your edges": "Beskyt kanterne", "Shop skate care essentials": "Køb udstyr til skøjtepleje",
        "Browse skate accessories →": "Se skøjteudstyr →", "Common questions": "Ofte stillede spørgsmål", "Hockey skate sharpening FAQ": "FAQ om skøjteslibning",
        "What hollow should I use for hockey skates?": "Hvilken sliberadius skal jeg bruge til hockeyskøjter?", "What is the best hockey skate hollow?": "Hvad er den bedste sliberadius til hockeyskøjter?",
        "What is the difference between 5/8 and 1/2 skate sharpening?": "Hvad er forskellen på 5/8 og 1/2 skøjteslibning?", "How do I choose between 3/4 and 7/8?": "Hvordan vælger jeg mellem 3/4 og 7/8?", "How often should hockey skates be sharpened?": "Hvor ofte skal hockeyskøjter slibes?"
      }
    },
    fi: {
      home: {
        "Simple tools for better hockey gear decisions": "Helppokäyttöiset työkalut parempiin kiekkovarustevalintoihin", "Choose hockey gear with confidence.": "Valitse kiekkovarusteet luottavaisin mielin.",
        "Free, practical calculators and guides for players, parents and coaches. Get a useful starting point in under a minute.": "Ilmaiset, käytännölliset laskurit ja oppaat pelaajille, vanhemmille ja valmentajille. Löydä hyvä lähtökohta alle minuutissa.",
        "Practical hockey equipment guides": "Käytännön oppaita jääkiekkovarusteista",
        "Make informed choices about hockey equipment.": "Tee harkittuja valintoja jääkiekkovarusteista.",
        "Free calculators and practical guides help players, parents and coaches find a starting point for stick flex, stick length, skate sharpening and skate profiling.": "Ilmaiset laskurit ja käytännönläheiset oppaat auttavat pelaajia, vanhempia ja valmentajia löytämään sopivan lähtökohdan mailan flexille ja pituudelle sekä luistinten teroitukselle ja profiloinnille.",
        "Calculate stick flex": "Laske mailan flex", "Explore skate profiling": "Tutustu luistinten profilointiin",
        "Free hockey tools and guides": "Ilmaiset jääkiekkotyökalut ja oppaat", "Choose a practical starting point": "Löydä käytännöllinen lähtökohta",
        "Find a practical starting flex based on weight, position and playing style.": "Määritä sopiva flexin lähtöarvo pelaajan painon, pelipaikan ja pelityylin perusteella.",
        "Learn where your stick should reach in skates and in shoes.": "Katso, mille korkeudelle mailan pitäisi ulottua luistimet jalassa tai kengissä.",
        "Choose a starting hollow for grip, glide, weight and ice conditions.": "Valitse alustava teroitusuran säde pidon, luiston, painon ja jääolosuhteiden perusteella.",
        "Hockey Skate Profiling Guide": "Jääkiekkoluistinten profilointiopas",
        "Understand blade profiles, rocker, pitch and how to discuss a change with your skate technician.": "Tutustu teräprofiileihin, rockeriin ja pitch-kulmaan sekä siihen, miten voit keskustella muutoksista luistinhuoltajan kanssa.",
        "Made for players, parents and coaches": "Pelaajille, vanhemmille ja valmentajille",
        "Clear guidance. No one-size-fits-all answers.": "Selkeää opastusta ilman kaikille sopivia yleisratkaisuja.",
        "Every calculator gives a starting point, not a personal fitting. Compare small changes, consider comfort and technique, and ask a qualified coach or skate sharpener when unsure.": "Laskurin tulos on suuntaa antava eikä korvaa henkilökohtaista sovitusta. Kokeile pieniä muutoksia, huomioi mukavuus ja tekniikka sekä kysy tarvittaessa neuvoa pätevältä valmentajalta tai teroittajalta.",
        "Read how we research recommendations and handle uncertainty.": "Lue, miten laadimme suositukset ja kerromme niihin liittyvästä epävarmuudesta.",
        "Guides for better-informed choices": "Oppaita harkittuihin valintoihin", "Go deeper on hockey equipment": "Tutustu jääkiekkovarusteisiin syvemmin",
        "Youth hockey stick sizing": "Nuorten jääkiekkomailojen koko-opas",
        "Compare stick length and flex considerations for young players.": "Vertaa nuorten pelaajien mailan pituutta ja flexiä koskevia suosituksia.",
        "Read the youth sizing guide →": "Lue nuorten koko-opas →",
        "Hockey stick flex by weight": "Jääkiekkomailan flex painon mukaan",
        "Use broad weight ranges as a starting reference, not a fixed rule.": "Käytä painovälejä suuntaa-antavana lähtökohtana, älä ehdottomana sääntönä.",
        "View the flex chart →": "Katso flex-taulukko →",
        "5/8 vs 1/2 skate sharpening": "Luistinten teroitus: 5/8 vai 1/2",
        "Understand how hollow radius affects the balance between grip and glide.": "Opi, miten teroitusuran säde vaikuttaa pidon ja luiston tasapainoon.",
        "Compare hollow sizes →": "Vertaa teroitusuria →", "Explore skate profiling →": "Tutustu luistinten profilointiin →",
        "Common questions": "Usein kysyttyä", "Hockey equipment FAQs": "Usein kysyttyä jääkiekkovarusteista",
        "How do I choose hockey stick flex?": "Miten valitsen jääkiekkomailan flexin?",
        "Use weight as one starting reference, then consider strength, age, shooting style and final stick length. Test a nearby softer or stiffer flex when possible.": "Käytä painoa yhtenä lähtökohtana ja huomioi myös voima, ikä, laukaisutyyli sekä mailan lopullinen pituus. Kokeile mahdollisuuksien mukaan hieman pehmeämpää tai jäykempää flexiä.",
        "Use the flex calculator.": "Kokeile flex-laskuria.",
        "How long should a hockey stick be?": "Kuinka pitkä jääkiekkomailan tulisi olla?",
        "There is no single correct length for every player. Check the stick in your skating stance and consider blade contact, position and comfort before cutting.": "Kaikille sopivaa yhtä pituutta ei ole. Tarkista maila tavallisessa luisteluasennossasi ja huomioi lavan kosketus jäähän, pelipaikka ja mukavuus ennen lyhentämistä.",
        "Estimate a starting length.": "Arvioi sopiva mailan lähtöpituus.",
        "What is the difference between skate sharpening and profiling?": "Mitä eroa on luistinten teroituksella ja profiloinnilla?",
        "Sharpening creates the hollow between the blade’s edges; profiling shapes the blade’s lengthwise rocker and contact area. They affect different parts of how a skate feels.": "Teroitus muodostaa terän poikkisuuntaisen uran ja sen reunat. Profilointi muuttaa terän pituussuuntaista kaarta eli rockeria sekä terän kosketusaluetta jäähän. Nämä vaikuttavat luistimen tuntumaan eri tavoin.",
        "Read the profiling guide": "Lue profilointiopas", "the sharpening guide": "teroitusopas",
        "About Hockey Tools": "Tietoa Hockey Toolsista", "Practical information, sources and clear limitations": "Käytännön tietoa, lähteitä ja selkeät rajoitukset",
        "Hockey Tools is an independent educational resource edited by Martin Sjöberg, with Gabriel’s perspective from learning and playing hockey. Learn how we assess sources, explain uncertainty and keep recommendations in context.": "Hockey Tools on riippumaton tietosivusto, jota Martin Sjöberg toimittaa. Gabriel tuo sisältöön näkökulmaa jääkiekon oppimiseen ja pelaamiseen. Lue, miten arvioimme lähteitä, kerromme suosituksiin liittyvästä epävarmuudesta ja asetamme ne oikeaan asiayhteyteen.",
        "Our approach and authors →": "Menetelmämme ja kirjoittajamme →",
        "Start with stick flex": "Aloita mailan flexistä", "Three free tools": "Kolme ilmaista työkalua", "Build a better setup": "Rakenna parempi varustus",
        "Made for every bench": "Kaikille pelaajille", "Useful advice, not gear jargon.": "Hyödyllisiä neuvoja ilman varustejargonia.",
        "Every result is a starting point. Comfort, confidence and ice time matter more than a perfect number. Test small changes and ask a qualified skate sharpener or coach when in doubt.": "Jokainen tulos on lähtökohta. Mukavuus, itseluottamus ja jäällä vietetty aika ovat tärkeämpiä kuin täydellinen luku. Kokeile pieniä muutoksia ja kysy tarvittaessa neuvoa pätevältä luistinten teroittajalta tai valmentajalta.",
        "Youth players": "Nuoret pelaajat", "Adult recreational players": "Aikuisharrastajat", "Competitive players": "Kilpapelaajat", "Parents": "Vanhemmat", "Hockey coaches": "Jääkiekkovalmentajat",
        "Calculate flex →": "Laske flex →", "Find stick length →": "Etsi mailan pituus →", "Choose a hollow →": "Valitse teroitusura →",
        "Hockey Stick Flex Calculator": "Jääkiekkomailan flexlaskuri", "Hockey Stick Length Calculator": "Jääkiekkomailan pituuslaskuri", "Skate Sharpening Guide": "Luistinten teroitusopas",
        "A 2014 bench study found different bending and torsional responses in two sticks with similar published flex ratings; it did not test shooting performance.": "Vuoden 2014 laboratoriotutkimuksessa kahden samankaltaisella ilmoitetulla flexillä varustetun mailan taivutus- ja vääntövasteet erosivat. Tutkimuksessa ei testattu laukaisusuoritusta.",
        "Behrmann et al., stick bending and torsion study": "Behrmann ym., mailan taivutus- ja vääntötutkimus",
        "Not by itself, and there is no single flex that is best for every player. In a 2026 crossover study, 30 male competitive junior players tested three same-model sticks: their habitual flex and options 15 flex units softer or stiffer. The group’s shooting results were best with its habitual, body-mass-congruent flex, but the study used specific standardized tasks and a selected population. It does not set a flex for every player or predict game performance.": "Ei yksinään, eikä kaikille pelaajille ole yhtä parasta flexiä. Vuoden 2026 vaihtovuoroisessa tutkimuksessa 30 miesjunioripelaajaa testasi kolmea saman mallin mailaa: tuttua flexiä sekä 15 flex-yksikköä pehmeämpää ja jäykempää vaihtoehtoa. Ryhmän laukaisutulokset olivat parhaat tutulla, kehonpainoon suhteutetulla flexillä. Tutkimuksessa käytettiin tiettyjä vakioituja tehtäviä ja valikoitua osallistujaryhmää; se ei määritä flexiä kaikille eikä ennusta pelisuoritusta.",
        "Read the 2026 study": "Lue vuoden 2026 tutkimus", ". A shaft’s response also interacts with strength, timing, technique, final stick length and construction.": ". Varren toimintaan vaikuttavat lisäksi voima, ajoitus, tekniikka, mailan lopullinen pituus ja rakenne.",
        "Understand the basics": "Ymmärrä perusteet", "What each equipment adjustment changes": "Mihin kukin varusteen säätö vaikuttaa",
        "These settings affect different parts of your equipment. Knowing which one you are changing makes advice easier to compare.": "Säädöt vaikuttavat varusteiden eri osiin. Kun tiedät, mitä muutat, neuvoja on helpompi vertailla.",
        "Setting": "Säätö", "What it changes": "Mitä se muuttaa", "What it does not tell you": "Mitä se ei kerro", "Start here": "Aloita tästä",
        "Stick flex": "Mailan flex", "How the shaft bends under load. The rating is a starting reference, but it does not capture every model’s bending and torsional behavior.": "Kuinka paljon varsi taipuu kuormituksessa. Flex-arvo on lähtökohta, mutta se ei kuvaa kaikkien mallien taivutus- ja vääntökäyttäytymistä.",
        "It does not guarantee shot speed. Stick length and construction matter too.": "Se ei takaa laukauksen nopeutta. Myös mailan pituus ja rakenne vaikuttavat.", "Flex calculator": "Flexlaskuri",
        "Stick length": "Mailan pituus", "Reach, leverage and where the blade meets the ice in your skating stance.": "Ulottuvuus, vipuvaikutus ja kohta, jossa lapa koskettaa jäätä luisteluasennossa.",
        "There is no single correct height for every position or player; cutting the shaft also changes its feel.": "Kaikille pelaajille ja pelipaikoille ei ole yhtä oikeaa pituutta. Varren lyhentäminen muuttaa myös tuntumaa.", "Length calculator": "Pituuslaskuri",
        "Hollow / sharpening": "Teroitusura / teroitus", "The groove across the blade that forms the two edges. A smaller hollow radius makes a deeper groove; ice, technique and load also affect grip.": "Lavan poikittainen ura muodostaa kaksi särmää. Pienempi uran säde tekee urasta syvemmän; jää, tekniikka ja kuormitus vaikuttavat myös pitoon.",
        "It does not change the blade’s lengthwise rocker or profile.": "Se ei muuta terän pituussuuntaista rockeria tai profiilia.", "Sharpening guide": "Teroitusopas",
        "Profile / rocker": "Profiili / rocker", "The blade’s lengthwise curve from toe to heel, which changes how its contact region moves as you skate.": "Terän pituussuuntainen kaari kärjestä kantaan. Se vaikuttaa siihen, miten kosketusalue liikkuu luistellessa.",
        "It does not sharpen the edges or specify the hollow. A profile name alone may not give its exact geometry.": "Se ei teroita särmiä eikä määritä teroitusuraa. Profiilin nimi ei aina kerro tarkkaa geometriaa.", "Profiling guide": "Profilointiopas",
        "For a useful comparison, write down the actual model and setup, change one setting at a time, and judge comfort and control as well as any timed drill.": "Kirjaa mallin ja asetusten tarkat tiedot, muuta vain yhtä asetusta kerrallaan ja arvioi mukavuutta ja hallintaa myös ajanoton lisäksi.",
        "A short equipment history": "Lyhyt katsaus varusteiden historiaan", "How hockey sticks changed": "Jääkiekkomailojen kehitys",
        "One documented example of equipment evolution: materials and construction changed what manufacturers could tune, while player technique and preference remained central.": "Yksi dokumentoitu esimerkki varusteiden kehityksestä: materiaalit ja rakenne laajensivat valmistajien säätömahdollisuuksia, mutta pelaajan tekniikka ja mieltymykset säilyivät keskeisinä.",
        "Period": "Ajanjakso", "Documented development": "Dokumentoitu kehitys", "Why it matters": "Miksi se on tärkeää",
        "Traditional era": "Perinteisten mailojen aikakausi", "Wooden sticks, including laminated constructions, were the familiar baseline before newer shaft materials became prominent.": "Puiset mailat, myös laminoidut rakenteet, olivat tuttu lähtökohta ennen uusien varsien materiaalien yleistymistä.",
        "Players developed preferences around the weight, feel and durability of the equipment they knew.": "Pelaajat tottuivat varusteiden painoon, tuntumaan ja kestävyyteen ja muodostivat niiden pohjalta omat mieltymyksensä.", "Early 1980s": "1980-luvun alku",
        "Easton introduced a two-piece design with a hollow aluminum shaft and replaceable wooden blade.": "Easton toi markkinoille kaksiosaisen mailan, jossa oli ontto alumiinivarsi ja vaihdettava puulapa.",
        "A shaft and blade that could be replaced separately changed the construction and repair trade-offs.": "Erikseen vaihdettava varsi ja lapa muuttivat rakenteeseen ja korjaamiseen liittyviä kompromisseja.", "Around 2000": "Noin vuonna 2000",
        "Easton launched Synergy, its one-piece carbon/Kevlar composite model, with a different weight and flex design.": "Easton julkaisi Synergyn, yksiosaisen hiilikuitu/Kevlar-komposiittimailansa, jossa oli uudenlainen paino- ja flex-rakenne.",
        "Composite construction gave designers new ways to tune shaft response. A technology milestone does not mean every player benefits from the same flex or kick point.": "Komposiittirakenne antoi suunnittelijoille uusia tapoja säätää varren toimintaa. Tekninen merkkipaalu ei tarkoita, että sama flex tai potkupiste sopisi kaikille.",
        "Historical context:": "Historiallinen tausta:", "Los Angeles Times, 2003 report on stick development": "Los Angeles Times, 2003: artikkeli mailojen kehityksestä",
        "It describes Easton’s early aluminum-shaft model and Synergy launch; this is a brief timeline, not a complete history of every maker or invention.": "Artikkeli kuvaa Eastonin varhaista alumiinivartista mailaa ja Synergyn julkaisua. Tämä on lyhyt aikajana, ei kaikkien valmistajien ja keksintöjen täydellinen historia.",
        "For players who want to fine-tune": "Varusteita hienosäätäville pelaajille", "Compare equipment changes without guessing": "Vertaa varustemuutoksia järjestelmällisesti",
        "On-ice hockey testing commonly uses skating tasks such as acceleration, sprinting and changes of direction. A home or team comparison can borrow that principle, but it is not a controlled research trial.": "Jääkiekkotesteissä käytetään usein kiihdytyksiä, sprinttejä ja suunnanmuutoksia. Pelaaja tai joukkue voi hyödyntää samaa periaatetta vertailussa, mutta se ei ole kontrolloitu tutkimuskoe.",
        "Set a baseline:": "Kirjaa lähtötilanne:", "record the exact stick model, flex, cut length and curve, or the skate steel, hollow and profile. Note when each was last changed.": "kirjaa mailan tarkka malli, flex, lyhennetty pituus ja lavan käyristys tai luistimen teräs, teroitusura ja profiili. Merkitse, milloin kutakin muutettiin viimeksi.",
        "Change one thing:": "Muuta yhtä asiaa:", "avoid changing flex, length and curve together, or hollow and profile together. Otherwise it is hard to tell what caused a different feel.": "älä muuta flexiä, pituutta ja lavan käyristystä samalla kertaa äläkä teroitusuraa ja profiilia yhdessä. Muuten on vaikea tietää, mikä muutti tuntumaa.",
        "Repeat comparable tasks:": "Toista vertailukelpoiset harjoitteet:", "use the same warm-up and repeat a short acceleration, a straight sprint, turns in both directions and stops. Keep the rink and effort as similar as practical.": "käytä samaa lämmittelyä ja toista lyhyt kiihdytys, suora sprintti, käännökset molempiin suuntiin ja pysäytykset. Pidä jää ja yritys mahdollisimman samanlaisina.",
        "Track more than time:": "Arvioi muutakin kuin aikaa:", "note control, confidence, comfort and consistency. A faster single run can come from effort or conditions, not only equipment.": "kirjaa hallinta, varmuus, mukavuus ja tasaisuus. Yksittäinen nopeampi suoritus voi johtua yrityksestä tai olosuhteista, ei vain varusteista.",
        "For advanced players, measurements are most useful when the test, equipment and conditions are documented. A 2023 review of hockey testing describes on-ice tests for acceleration, speed and agility, while also emphasizing that protocols need to fit the athlete and purpose.": "Edistyneille pelaajille mittauksista on eniten hyötyä, kun testi, varusteet ja olosuhteet kirjataan. Vuoden 2023 katsaus kuvaa jäällä tehtäviä kiihdytys-, nopeus- ja ketteryystestejä ja korostaa, että testin tulee sopia urheilijalle ja tavoitteeseen.",
        "Read the systematic review": "Lue systemaattinen katsaus",
        "Should I follow a calculator result exactly?": "Pitääkö laskurin tulosta noudattaa täsmälleen?",
        "No. Treat it as a starting estimate. Brand specifications, stick construction, final cut length, skating technique, fit and personal comfort can change what works. When possible, compare a nearby option before replacing equipment.": "Ei. Pidä sitä lähtöarviona. Tuotemerkin tiedot, mailan rakenne ja lopullinen pituus, luistelutekniikka, istuvuus ja henkilökohtainen mukavuus vaikuttavat sopivaan valintaan. Vertaa mahdollisuuksien mukaan lähellä olevaa vaihtoehtoa ennen varusteiden vaihtamista.",
        "Does a higher-priced or NHL-used setup mean it is better for me?": "Sopiiko kalliimpi tai NHL-pelaajan käyttämä varuste minulle paremmin?",
        "No. Professional players may use customized equipment matched to their body, technique and preferences. Price and pro use do not establish that a setup will improve another player’s performance. Choose based on fit, needs and a careful trial.": "Ei. Ammattilaisilla voi olla kehon, tekniikan ja mieltymysten mukaan räätälöidyt varusteet. Hinta tai NHL-käyttö ei osoita, että varuste parantaisi toisen pelaajan suoritusta. Valitse istuvuuden ja tarpeiden mukaan ja kokeile huolellisesti.",
        "Can a more flexible stick make my shot faster?": "Voiko joustavampi maila nopeuttaa laukaustani?",
        "Not by itself. A shaft bends under load and its response interacts with the player’s strength, timing, technique, stick length and construction. A flex that is easier for one player to load may feel unstable or difficult to control for another.": "Ei yksinään. Varsi taipuu kuormituksessa, ja sen toimintaan vaikuttavat pelaajan voima, ajoitus, tekniikka, mailan pituus ja rakenne. Yhdelle helposti kuormitettava flex voi tuntua toisesta epävakaalta tai vaikealta hallita.",
        "Start with the flex guide": "Aloita flex-oppaasta",
        "How do I know whether an equipment change helped?": "Mistä tiedän, auttoiko varustemuutos?",
        "Record the old and new setup, change one variable at a time, and repeat comparable skating or shooting tasks over more than one session. Compare feel and consistency alongside times; one result is not proof that the equipment caused the difference.": "Kirjaa vanhat ja uudet asetukset, muuta yhtä asiaa kerrallaan ja toista vertailukelpoisia luistelu- tai laukaisuharjoitteita useamman kerran. Vertaa tuntumaa ja tasaisuutta aikoihin; yksi tulos ei todista, että ero johtui varusteista."
      },
      flex: {
        "Free hockey equipment calculator": "Ilmainen jääkiekkovarusteiden laskuri", "Hockey Stick Flex Calculator": "Jääkiekkomailan flexlaskuri",
        "Wondering what flex hockey stick you should use? Enter your details to get a recommended flex, practical range and an explanation you can use when shopping.": "Mietitkö, mikä flex sopii sinulle? Syötä tietosi saadaksesi suositellun flexin, sopivan vaihteluvälin ja selityksen ostoksia varten.",
        "Find your starting point": "Löydä lähtökohtasi", "What flex hockey stick should I use?": "Mitä mailan flexiä minun pitäisi käyttää?", "Personalized recommendation": "Henkilökohtainen suositus",
        "Stick flex describes how much a shaft bends under load. The right flex helps you load shots without sacrificing accuracy, puck control or comfort. This hockey stick flex calculator combines the traditional weight-based rule with height, age group, skill level and playing style.": "Mailan flex kertoo, kuinka paljon varsi taipuu kuormituksen alla. Oikea flex auttaa lataamaan laukauksia menettämättä tarkkuutta, kiekonhallintaa tai mukavuutta. Tämä jääkiekkomailan flexlaskuri yhdistää perinteisen painoon perustuvan säännön pituuteen, ikäryhmään, taitotasoon ja pelityyliin.",
        "Results are a starting recommendation, not a strict rule. Try a nearby flex when possible, especially if you cut the stick shorter or are between age categories.": "Tulos on suositus lähtökohdan muodostamiseksi, ei ehdoton sääntö. Kokeile mahdollisuuksien mukaan lähellä olevaa flexiä, erityisesti jos lyhennät mailaa tai olet kahden ikäryhmän välissä.",
        "Calculate your stick flex": "Laske mailasi flex", "Calculate recommended flex": "Laske suositeltu flex", "Your recommendation": "Suosituksesi", "Flex range:": "Flexalue:",
        "Enter your details to see your personalized explanation.": "Syötä tietosi nähdäksesi henkilökohtaisen selityksen.", "Quick reference": "Pikaviite",
        "Test the recommended flex and one step above or below. Cutting a stick shorter makes it feel stiffer.": "Testaa suositeltua flexiä sekä yhtä astetta pehmeämpää ja jäykempää vaihtoehtoa. Lyhyempi maila tuntuu jäykemmältä.",
        "Common hockey stick flex recommendations": "Yleiset jääkiekkomailan flex-suositukset", "Player group": "Pelaajaryhmä", "Typical weight": "Tyypillinen paino",
        "Common flex": "Yleinen flex", "Best starting point": "Paras lähtökohta", "Easy to load": "Helppo ladata", "Balanced control": "Tasapainoinen hallinta",
        "Use these broad ranges as a youth hockey stick flex chart and senior hockey stick flex chart. Player strength and final stick length can move the best choice.": "Käytä näitä laajoja vaihteluvälejä nuorten ja aikuisten mailojen yleisinä lähtökohtina. Pelaajan voimataso ja mailan lopullinen pituus voivat muuttaa parasta valintaa.",
        "Understand your result": "Ymmärrä tuloksesi", "How to choose the best hockey stick flex": "Näin valitset sopivan mailan flexin",
        "Three flex adjustments that matter": "Kolme tärkeää flex-säätöä", "Stick height:": "Mailan pituus:", "Skill level:": "Taitotaso:", "Playing style:": "Pelityyli:",
        "A lower flex is easier to bend and can help younger, lighter or quick-release players load the shaft. A higher flex can feel more stable and powerful when a strong player can consistently bend it.": "Matala flex on helpompi taivuttaa, ja se voi auttaa nuoria, kevyitä tai nopean laukaisun pelaajia lataamaan varren. Korkeampi flex voi tuntua vakaammalta ja voimakkaammalta, kun vahva pelaaja pystyy kuormittamaan sen johdonmukaisesti.",
        "Cutting the shaft shorter increases the effective stiffness.": "Varren lyhentäminen lisää koettua jäykkyyttä.",
        "Beginners often benefit from forgiving flex, while experienced shooters may prefer more stability.": "Aloittelijat hyötyvät usein anteeksiantavammasta flexistä, kun taas kokeneet laukojat saattavat suosia enemmän vakautta.",
        "Quick-release players usually test softer; power shooters may test stiffer.": "Nopeat laukojat kokeilevat usein pehmeämpää flexiä, kun taas voimalla laukovat pelaajat voivat valita jäykemmän.",
        "Shop smarter": "Osta viisaammin", "Compare sticks by flex": "Vertaile mailoja flexin mukaan", "Browse hockey sticks →": "Selaa jääkiekkomailoja →", "Common questions": "Usein kysyttyä", "Hockey stick flex FAQ": "Jääkiekkomailan flex – usein kysyttyä",
        "What is the best hockey stick flex?": "Mikä on paras jääkiekkomailan flex?", "What flex should a youth hockey player use?": "Mitä flexiä nuoren pelaajan tulisi käyttää?", "Does stick height change flex?": "Muuttuuko flex mailan pituuden myötä?", "Can I use this as a senior hockey stick flex chart?": "Voinko käyttää tätä seniorimailojen flex-taulukkona?"
      },
      length: {
        "Free hockey equipment calculator": "Ilmainen jääkiekkovarusteiden laskuri", "Hockey Stick Length Calculator": "Jääkiekkomailan pituuslaskuri",
        "Find the correct hockey stick length for your height, skates, age group and playing position.": "Löydä oikea mailan pituus pituutesi, luistinten, ikäryhmän ja pelipaikan perusteella.",
        "Choose the right size": "Valitse oikea koko", "How long should my hockey stick be?": "Kuinka pitkä jääkiekkomailan tulisi olla?",
        "Personalized recommendation": "Henkilökohtainen suositus", "Calculate your stick length": "Laske mailan pituus", "Player height": "Pelaajan pituus",
        "Enter height in centimetres.": "Syötä pituus senttimetreinä.", "Calculate stick length": "Laske mailan pituus", "Recommended stick length": "Suositeltu mailan pituus", "Acceptable range:": "Sopiva vaihteluväli:",
        "Hockey stick sizing chart": "Jääkiekkomailojen kokotaulukko", "Category": "Luokka", "Typical height": "Tyypillinen pituus", "Stick class": "Mailaluokka", "Approx. length": "Arvioitu pituus",
        "Buying guide": "Osto-opas", "How to choose the correct hockey stick length": "Näin valitset oikean mailan pituuden", "Hockey stick length FAQ": "Mailan pituus – usein kysyttyä",
        "Should a hockey stick reach my chin or nose?": "Pitäisikö mailan ulottua leukaan vai nenään?", "Do defense players need a longer stick?": "Tarvitsevatko puolustajat pidemmän mailan?", "Can I cut a hockey stick shorter?": "Voinko lyhentää jääkiekkomailaa?"
      },
      sharpening: {
        "Free hockey equipment guide": "Ilmainen jääkiekkovarusteiden opas", "Hockey Skate Sharpening Guide": "Luistinten teroitusopas",
        "Find a standard starting hollow for grip and glide, then learn what to try next when your edges do not feel right.": "Löydä tavallinen lähtöura pidolle ja liu'ulle ja opi, mitä kokeilla, kun terät eivät tunnu oikeilta.",
        "Choose your hollow": "Valitse teroitusura", "What hollow should I use?": "Mitä teroitusuraa minun pitäisi käyttää?",
        "The hollow is the curved groove cut between the two edges of a skate blade. A smaller number, such as 1/2 inch, cuts a deeper groove and usually gives more grip. A larger number, such as 3/4 inch, gives a shallower groove and usually more glide.": "Teroitusura on luistimen terän kahden reunan välinen kaareva ura. Pienempi luku, kuten 1/2 tuumaa, tekee syvemmän uran ja yleensä enemmän pitoa. Suurempi luku, kuten 3/4 tuumaa, tekee matalamman uran ja yleensä enemmän luistoa.",
        "There is no single best hockey skate hollow. This calculator gives you a sensible starting point using weight, skill, ice and preference. Your sharpener, skating technique and actual feel should make the final decision.": "Ei ole yhtä ainoaa parasta luistinten teroitusuraa. Tämä laskuri antaa sinulle järkevän lähtökohdan painon, taitojen, jään ja mieltymyksen perusteella. Teroittaja, luistelutekniikka ja todellinen tuntuma tekevät lopullisen päätöksen.",
        "Find your starting hollow": "Löydä lähtöurasi", "Find my hollow": "Etsi teroitusurani", "Recommended hollow radius": "Suositeltu teroitussäde", "Alternative options:": "Vaihtoehdot:",
        "Skate sharpening chart": "Luistinten teroitustaulukko", "Hollow": "Teroitusura", "Feel": "Tuntuma", "Good for": "Sopii", "Trade-off": "Kompromissi",
        "Compare your options": "Vertaile vaihtoehtoja", "Radius comparison: grip vs glide": "Säteiden vertailu: pito ja luisto", "Beginner guide": "Aloittelijan opas",
        "How to adjust your sharpening": "Näin säädät teroitusta", "If your skates slip during stops or turns, try a smaller hollow for more bite. If your legs feel tired, your skates feel stuck to the ice or you want easier speed, try a larger hollow for more glide.": "Jos luistimet luistavat pysähdyksissä tai käännöksissä, kokeile pienempää teroitusuraa enemmän pitoa varten. Jos jalat väsyvät, luistimet tuntuvat tarttuvan jäähän tai haluat helpompaa nopeutta, kokeile suurempaa teroitusuraa enemmän luistoa varten.",
        "5/8 vs 1/2 skate sharpening": "5/8 vs 1/2 luistinten teroitus", "The difference is simple: 1/2 inch is deeper and more aggressive, while 5/8 inch is shallower and more forgiving. Start at 5/8 unless you know you need extra grip, then test 1/2 if you are sliding out on hard ice.": "Ero on yksinkertainen: 1/2 tuumaa on syvempi ja aggressiivisempi, kun taas 5/8 tuumaa on matalampi ja anteeksiantavampi. Aloita 5/8:sta, ellei tiedä tarvitsevasi lisää pitoa; testaa sitten 1/2:tä, jos liukuu kovalla jäällä.",
        "Calculate your stick flex →": "Laske mailan flex →", "Find your stick length →": "Etsi mailan pituus →", "Protect your edges": "Suojaa terät", "Shop skate care essentials": "Hanki luistinten hoitotarvikkeet",
        "Browse skate accessories →": "Selaa luistintarvikkeita →", "Common questions": "Usein kysyttyä", "Hockey skate sharpening FAQ": "Luistinten teroitus – usein kysyttyä",
        "What hollow should I use for hockey skates?": "Mitä teroitusuraa käytän jääkiekkoluistimissa?", "What is the best hockey skate hollow?": "Mikä on paras luistinten teroitusura?",
        "What is the difference between 5/8 and 1/2 skate sharpening?": "Mitä eroa on 5/8- ja 1/2-teroituksella?", "How do I choose between 3/4 and 7/8?": "Miten valitsen 3/4:n ja 7/8:n välillä?", "How often should hockey skates be sharpened?": "Kuinka usein jääkiekkoluistimet tulisi teroittaa?"
      },
      profiling: {
        "Pro shop sharpening": "Proshopin teroitus",
        "Skate Profiling": "Skridskoprofilering",
        "The profile is the curve between the two cutting edges. It changes bite, glide, turn feel and how stable the skates feel on different ice conditions.": "Profilen är kurvan mellan de två skärande kanterna. Den påverkar grepp, glid, känsla i svängar och hur stabila skridskorna känns på olika isförhållanden.",
        "Choose the profile that matches your game.": "Välj den profil som passar ditt spel.",
        "A deeper hollow gives more grip and a stronger bite in the ice. A shallower profile gives more glide and a faster feel. Most pro shops start from your weight, skill level, ice surface and whether you want more control or more speed.": "En djupare profil ger mer grepp och starkare bett i isen. En grundare profil ger mer glid och snabbare känsla. De flesta proffshoppar utgår från vikt, nivå, isförhållanden och om du vill ha mer kontroll eller mer fart.",
        "Good skating is often a balance: enough bite for turns and stops, without making the skates feel sticky or heavy. That is why the best profile is rarely one-size-fits-all.": "Bra skridskoåkning handlar ofta om balans: tillräckligt grepp för svängar och stopp utan att skridskorna känns klibbiga eller tunga. Därför är den bästa profilen sällan en storleksmodell för alla.",
        "Use the sharpening guide →": "Använd slipguiden →",
        "Check your flex →": "Kontrollera din flex →",
        "Most common pro shop profiles": "Vanligaste proffshopprofilerna",
        "Deep bite": "Djupare grepp",
        "1/2 inch profile": "1/2 tum profil",
        "More bite, more control and a stronger feel in tight turns. Best for players who want more grip on hard ice or a more aggressive first step.": "Mer grepp, mer kontroll och starkare känsla i snäva svängar. Bäst för spelare som vill ha mer grepp på hård is eller ett mer aggressivt första steg.",
        "Great for heavier players or hard-ice conditions": "Bra för tyngre spelare eller hård is",
        "Feels more locked in during stops and pivots": "Känns mer låst under stopp och pivoter",
        "Can feel slower and heavier in longer glide": "Kan kännas långsammare och tyngre i längre glid",
        "Balanced": "Balanserad",
        "5/8 inch profile": "5/8 tum profil",
        "Often the best all-round starting point for recreational and competitive players. It keeps the blade stable without being too grabby.": "Ofta den bästa allroundstarten för motions- och tävlingsspelare. Den håller skenan stabil utan att kännas för taggig.",
        "Good for everyday skating and mixed ice": "Bra för vardagsåkning och blandad is",
        "Offers a smooth blend of grip and glide": "Ger en jämn blandning av grepp och glid",
        "One of the most common pro shop recommendations": "Ett av de vanligaste rekommendationerna i proffshoppar",
        "Speed": "Fart",
        "3/4 inch profile": "3/4 tum profil",
        "Shallower groove, less drag and more glide. This profile is popular when a skater wants a faster, lighter feel and good top-end speed.": "Grundare profil, mindre motstånd och mer glid. Den här profilen är populär när spelaren vill ha snabbare, lättare känsla och bra toppfart.",
        "Great for smooth ice and quicker transitions": "Bra för jämn is och snabbare övergångar",
        "Good for players who prioritize glide": "Bra för spelare som prioriterar glid",
        "Less bite in tight pivots and sudden stops": "Mindre grepp i snabba pivoter och hårda stopp",
        "Maximum glide": "Maximal glid",
        "7/8 inch profile": "7/8 tum profil",
        "Very shallow and very fast. This profile suits players who want easy speed and less drag, but it asks for solid edge control and confident turns.": "Mycket grund och mycket snabb. Den här profilen passar spelare som vill ha lätt fart och mindre motstånd, men den kräver god kantkontroll och säkra svängar.",
        "Best for speed-focused skaters": "Bäst för fart inriktade spelare",
        "Very low drag and easy acceleration": "Mycket lågt motstånd och lätt acceleration",
        "Requires good edge feel and technique": "Kräver god kantkänsla och teknik",
        "What pro shops often recommend": "Det proffshoppar ofta rekommenderar",
        "How to choose between the common profiles": "Hur du väljer mellan de vanligaste profilerna",
        "Beginner": "Nybörjare",
        "Control": "Kontroll",
        "All-round": "Allround",
        "Speed": "Fart",
        "Hard ice → more bite": "Hård is → mer grepp",
        "Soft ice → more glide": "Mjuk is → mer glid",
        "Heavier skater → often deeper": "Tyngre spelare → ofta djupare",
        "Faster skater → often shallower": "Snabbare spelare → ofta grundare",
        "The pro shop way": "Proffshopens sätt",
        "Make the profile work with the player.": "Se till att profilen passar spelaren.",
        "Pro shops rarely choose a profile by brand or marketing alone. They look at blade condition, ice type, player weight and whether the skater wants more grip for stops and turns or more glide for speed and clean edges.": "Proffshoppar väljer sällan profil enbart efter märke eller marknadsföring. De tittar på skenans skick, istyp, spelarens vikt och om skridskoåkaren vill ha mer grepp i stopp och svängar eller mer glid för fart och rena kanter.",
        "Ice conditions:": "Isförhållanden:",
        "hard and fast ice usually favors a deeper profile; softer ice often rewards a shallower one.": "hård och snabb is gynnar oftast en djupare profil; mjuk is gynnar ofta en grundare profil.",
        "Skating style:": "Skridskoåkning:",
        "quick, agile players often like a little more bite; smooth and fast skaters may prefer a shallower, faster profile.": "snabba och rörliga spelare gillar ofta lite mer grepp; jämna och snabba spelare föredrar ofta en grundare och snabbare profil.",
        "Blade condition:": "Bladets skick:",
        "a worn or uneven blade should be profiled and checked before changing the hollow dramatically.": "en sliten eller ojämn skena bör profileras och kontrolleras innan du ändrar skålradien mycket.",
        "Next step": "Nästa steg",
        "Use the correct profile": "Använd rätt profil",
        "Start with a standard profile, then test one step deeper or shallower for feel. Small changes often matter more than chasing the “perfect” number.": "Börja med en standardprofil och testa sedan ett steg djupare eller grundare för känsla. Små ändringar betyder ofta mer än att jaga ett “perfekt” tal.",
        "Read the full sharpening guide →": "Läs hela slipguiden →"
      }
    }
  };

  const pageKey = (pageOverride) => pageOverride || document.body.dataset.page || (location.pathname === "/" || /^\/(?:en|sv|no|da|fi|de|fr|cs)\/?$/.test(location.pathname) ? "home" : location.pathname.replace(/^\/(?:en|sv|no|da|fi|de|fr|cs)\//, "").replace(/^\/|\/$/g, ""));
  const nordicWords = {
    no: {
      Hockey: "hockey", stick: "kølle", sticks: "køller", skate: "skøyte", skates: "skøyter", sharpening: "sliping",
      calculator: "kalkulator", guide: "guide", free: "gratis", equipment: "utstyr", player: "spiller", players: "spillere",
      weight: "vekt", height: "høyde", age: "alder", position: "posisjon", style: "stil", playing: "spill",
      recommended: "anbefalt", range: "intervall", result: "resultat", common: "vanlig", best: "beste", starting: "start",
      point: "punkt", length: "lengde", correct: "riktig", choice: "valg", questions: "spørsmål", question: "spørsmål",
      What: "Hva", How: "Hvordan", Use: "Bruk", Find: "Finn", Calculate: "Beregn", Choose: "Velg", Learn: "Lær",
      more: "mer", less: "mindre", and: "og", or: "eller", with: "med", without: "uten", your: "din", you: "du",
      the: "den", a: "en", in: "i", on: "på", off: "av", to: "til", of: "av", is: "er", are: "er", should: "bør",
      Beginner: "Nybegynner", Competitive: "Konkurranse", Elite: "Elite", Forward: "Løper", Defense: "Back", Senior: "Senior", Junior: "Junior", Youth: "Ungdom"
    },
    da: {
      Hockey: "hockey", stick: "stav", sticks: "stave", skate: "skøjte", skates: "skøjter", sharpening: "slibning",
      calculator: "beregner", guide: "guide", free: "gratis", equipment: "udstyr", player: "spiller", players: "spillere",
      weight: "vægt", height: "højde", age: "alder", position: "position", style: "stil", playing: "spil",
      recommended: "anbefalet", range: "interval", result: "resultat", common: "almindelig", best: "bedste", starting: "start",
      point: "punkt", length: "længde", correct: "rigtig", choice: "valg", questions: "spørgsmål", question: "spørgsmål",
      What: "Hvad", How: "Hvordan", Use: "Brug", Find: "Find", Calculate: "Beregn", Choose: "Vælg", Learn: "Lær",
      more: "mere", less: "mindre", and: "og", or: "eller", with: "med", without: "uden", your: "din", you: "du",
      the: "den", a: "en", in: "i", on: "på", off: "af", to: "til", of: "af", is: "er", are: "er", should: "skal",
      Beginner: "Begynder", Competitive: "Konkurrence", Elite: "Elite", Forward: "Angriber", Defense: "Forsvarer", Senior: "Senior", Junior: "Junior", Youth: "Ungdom"
    },
    fi: {
      Hockey: "jääkiekko", stick: "maila", sticks: "mailat", skate: "luistin", skates: "luistimet", sharpening: "teroitus",
      calculator: "laskuri", guide: "opas", free: "ilmainen", equipment: "varusteet", player: "pelaaja", players: "pelaajat",
      weight: "paino", height: "pituus", age: "ikä", position: "pelipaikka", style: "tyyli", playing: "peli",
      recommended: "suositeltu", range: "vaihteluväli", result: "tulos", common: "yleinen", best: "paras", starting: "lähtö",
      point: "kohta", length: "pituus", correct: "oikea", choice: "valinta", questions: "kysymykset", question: "kysymys",
      What: "Mikä", How: "Miten", Use: "Käytä", Find: "Etsi", Calculate: "Laske", Choose: "Valitse", Learn: "Opi",
      more: "enemmän", less: "vähemmän", and: "ja", or: "tai", with: "kanssa", without: "ilman", your: "sinun", you: "sinä",
      the: "", a: "", in: "", on: "päällä", off: "pois", to: "", of: "", is: "on", are: "ovat", should: "pitäisi",
      Beginner: "Aloittelija", Competitive: "Kilpa", Elite: "Huippu", Forward: "Hyökkääjä", Defense: "Puolustaja", Senior: "Seniori", Junior: "Juniori", Youth: "Nuori"
    }
  };
  const translateNordicFallback = (text, code) => {
    let result = text;
    Object.keys(nordicWords[code] || {}).sort((a, b) => b.length - a.length).forEach((word) => {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      result = result.replace(new RegExp(`\\b${escaped}\\b`, "gi"), nordicWords[code][word]);
    });
    return result;
  };
  const shortGuideTranslations = {
    "Players born in 2017 · Munkedal, Sweden · spring 2027 · 21 hours on ice": ["Spelare födda 2017 · Munkedal · våren 2027 · 21 timmar på is", "Spillere født i 2017 · Munkedal, Sverige · våren 2027 · 21 timer på is", "Spillere født i 2017 · Munkedal, Sverige · foråret 2027 · 21 timer på is", "Vuonna 2017 syntyneille pelaajille · Munkedal, Ruotsi · kevät 2027 · 21 tuntia jäällä", "Für Jahrgang 2017 · Munkedal, Schweden · Frühjahr 2027 · 21 Stunden auf dem Eis", "Joueurs nés en 2017 · Munkedal, Suède · printemps 2027 · 21 heures sur glace"],
    "Click here": ["Klicka här", "Klikk her", "Klik her", "Klikkaa tästä", "Hier klicken", "Cliquez ici"],
    "(opens in a new tab)": ["(öppnas i en ny flik)", "(åpnes i en ny fane)", "(åbner i en ny fane)", "(avautuu uuteen välilehteen)", "(öffnet sich in einem neuen Tab)", "(s’ouvre dans un nouvel onglet)"],
    "Height in centimetres": ["Längd i centimeter", "Høyde i centimeter", "Højde i centimeter", "Pituus senttimetreinä", "Körpergröße in Zentimetern", "Taille en centimètres"],
    "Final stick length in centimetres": ["Slutlig klubblängd i centimeter", "Endelig køllelengde i centimeter", "Endelig stavlængde i centimeter", "Mailan lopullinen pituus senttimetreinä", "Endgültige Schlägerlänge in Zentimetern", "Longueur finale de crosse en centimètres"],
    "Weight unit": ["Viktenhet", "Vektenhet", "Vægtenhed", "Painoyksikkö", "Gewichtseinheit", "Unité de poids"],
    "Hockey stick flex diagram comparing shaft bending under load with the effect of cutting a stick shorter": ["Diagram som visar böjning av hockeyklubban under belastning och hur en kortare klubba känns styvare", "Diagram som viser bøying av hockeykøllen under belastning og hvordan en kortere kølle føles stivere", "Diagram der viser bøjning af hockeystavens skaft under belastning og hvordan en kortere stav føles stivere", "Kaavio, joka näyttää jääkiekkomailan taivutuksen kuormituksen alla ja miten lyhyempi maila tuntuu jäykemmältä", "Diagramm zur Biegung eines Hockeyschläger-Schafts unter Belastung und zum Effekt eines kürzeren Schlägers", "Diagramme de flexion du manche de crosse de hockey sous charge et effet d’une crosse plus courte"],
    "Hockey Stick Flex and Shaft Cutting Diagram": ["Diagram för hockeyklubbans flex och kapning", "Diagram for hockeykøllens flex og kapping", "Diagram for hockeystavens flex og afkortning", "Jääkiekkomailan flexin ja katkaisun kaavio", "Diagramm zu Hockeyschläger-Flex und Kürzen", "Diagramme du flex et de la coupe de crosse de hockey"],
    "Suggested test band (±1/8 in; not a confidence interval):": ["Föreslaget testintervall (±1/8 tum; inte ett konfidensintervall):", "Foreslått testområde (±1/8 tomme; ikke et konfidensintervall):", "Foreslået testinterval (±1/8 tomme; ikke et konfidensinterval):", "Ehdotettu testialue (±1/8 tuumaa; ei luottamusväli):", "Vorgeschlagener Testbereich (±1/8 Zoll; kein Konfidenzintervall):", "Plage d’essai suggérée (±1/8 pouce ; pas un intervalle de confiance) :"],
    "Better Hockey: Hockey Skate Sharpening and Profiling Explained": ["Better Hockey: Förklaring av skridskoslipning och profilering", "Better Hockey: Forklaring av skøytesliping og profilering", "Better Hockey: Forklaring af skøjteslibning og profilering", "Better Hockey: Luistinten teroitus ja profilointi selitettynä", "Better Hockey: Schlittschuhschliff und Profilierung erklärt", "Better Hockey : explication de l’affûtage et du profilage des patins"],
    "BAUER: Custom hockey equipment overview": ["BAUER: Översikt över anpassad hockeyutrustning", "BAUER: Oversikt over tilpasset hockeyutstyr", "BAUER: Oversigt over tilpasset hockeyudstyr", "BAUER: Yleiskatsaus yksilöllisiin jääkiekkovarusteisiin", "BAUER: Übersicht individuell angepasster Hockeyausrüstung", "BAUER : aperçu de l’équipement de hockey personnalisé"],
    "Tighter and longer skate blade rocker side view": ["Sidovy av mer och mindre välvda skridskoprofiler", "Sidevisning av mer og mindre buede skøyteprofiler", "Sidevisning af mere og mindre buede skøjteprofiler", "Sivukuva kaarevammasta ja loivemmasta luistinprofiilista", "Seitenansicht stärker und flacher gewölbter Kufenprofile", "Vue de côté de profils de lame plus ou moins courbés"],
    "Names such as Quad, Detroit and Superior are commercial labels for specific templates or systems. They do not by themselves tell you the exact geometry. Ask what radii or cut will be applied to your blade; the profile shapes the blade from toe to heel, while the hollow is a separate groove across the blade.": ["Namn som Quad, Detroit och Superior är kommersiella beteckningar för särskilda mallar eller system. Namnet anger inte i sig den exakta geometrin. Fråga vilka radier eller vilket snitt som används på din skena; profilen formar skenan från tå till häl, medan skålradien är ett separat spår tvärs över skenan.", "Navn som Quad, Detroit og Superior er kommersielle betegnelser på bestemte maler eller systemer. Navnet angir ikke i seg selv den nøyaktige geometrien. Spør hvilke radier eller hvilket kutt som brukes på skøytejernet; profilen former jernet fra tå til hæl, mens hulningen er et separat spor på tvers.", "Navne som Quad, Detroit og Superior er kommercielle betegnelser for bestemte skabeloner eller systemer. Navnet angiver ikke i sig selv den præcise geometri. Spørg, hvilke radier eller hvilket snit der bruges på klingen; profilen former klingen fra tå til hæl, mens sliberadius er en separat rille på tværs.", "Quadin, Detroitin ja Superiorin kaltaiset nimet ovat tiettyjen mallien tai järjestelmien kaupallisia nimityksiä. Ne eivät yksin kerro tarkkaa geometriaa. Kysy, mitä säteitä tai leikkausta terääsi käytetään; profiili muotoilee terän kärjestä kantaan, kun taas teroitusura on erillinen poikittainen ura.", "Namen wie Quad, Detroit und Superior sind Handelsbezeichnungen für bestimmte Vorlagen oder Systeme. Sie geben allein nicht die genaue Geometrie an. Frage, welche Radien oder welcher Schnitt auf deine Kufe angewendet werden; das Profil formt die Kufe von der Spitze bis zur Ferse, der Hohlschliff ist eine separate Querrille.", "Des noms comme Quad, Detroit et Superior désignent commercialement des gabarits ou systèmes précis. Ils ne révèlent pas à eux seuls la géométrie exacte. Demandez quels rayons ou quelle coupe seront appliqués à votre lame : le profil façonne la lame de la pointe au talon, tandis que le creux est une rainure transversale distincte."],
    "System or profile": ["System eller profil", "System eller profil", "System eller profil", "Järjestelmä tai profiili", "System oder Profil", "Système ou profil"],
    "Main character": ["Huvudegenskap", "Hovedegenskap", "Hovedegenskab", "Pääominaisuus", "Hauptmerkmal", "Caractéristique principale"],
    "Common use": ["Vanlig användning", "Vanlig bruk", "Typisk brug", "Yleinen käyttö", "Typische Anwendung", "Utilisation courante"],
    "Important check": ["Viktigt att kontrollera", "Viktig å kontrollere", "Vigtigt at kontrollere", "Tärkeää tarkistaa", "Wichtig zu prüfen", "Point important à vérifier"],
    "Custom fitting system": ["Individuellt anpassningssystem", "Individuelt tilpasningssystem", "Individuelt tilpasningssystem", "Yksilöllinen sovitusjärjestelmä", "Individuelles Anpassungssystem", "Système d’ajustement personnalisé"],
    "Position, skating style and balance": ["Position, åkstil och balans", "Posisjon, skøytestil og balanse", "Position, skøjtestil og balance", "Pelipaikka, luistelutyyli ja tasapaino", "Position, Laufstil und Balance", "Poste, style de patinage et équilibre"],
    "Confirm exact radius/code at the shop": ["Kontrollera exakt radie eller kod i butiken", "Kontroller nøyaktig radius eller kode i butikken", "Kontrollér præcis radius eller kode i butikken", "Varmista tarkka säde tai koodi liikkeessä", "Genauen Radius oder Code im Fachgeschäft prüfen", "Vérifier le rayon ou le code exact en magasin"],
    "Traditional radius": ["Traditionell radie", "Tradisjonell radius", "Traditionel radius", "Perinteinen säde", "Traditioneller Radius", "Rayon traditionnel"],
    "Simple constant curve": ["Enkel konstant kurva", "Enkel konstant kurve", "Enkel konstant kurve", "Yksinkertainen vakiosäteinen kaari", "Einfache konstante Kurve", "Courbe simple et constante"],
    "Baseline comparison": ["Jämförelsegrund", "Sammenligningsgrunnlag", "Sammenligningsgrundlag", "Vertailun lähtökohta", "Vergleichsbasis", "Référence de comparaison"],
    "Smaller radius = more rocker; larger = more stability": ["Mindre radie = mer välvning; större = mer stabilitet", "Mindre radius = mer bue; større = mer stabilitet", "Mindre radius = mere bue; større = mere stabilitet", "Pienempi säde = enemmän kaarevuutta; suurempi = enemmän vakautta", "Kleinerer Radius = mehr Wölbung; größerer = mehr Stabilität", "Rayon plus petit = plus de courbure ; plus grand = plus de stabilité"],
    "Blade angle and balance": ["Skenans vinkel och balans", "Skøytejernets vinkel og balanse", "Klingens vinkel og balance", "Terän kulma ja tasapaino", "Kufenwinkel und Balance", "Angle de la lame et équilibre"],
    "Goalie stance and movement": ["Målvaktens ställning och rörelse", "Målvaktens stilling og bevegelse", "Målmandens stilling og bevægelse", "Maalivahdin asento ja liike", "Torwarthaltung und Bewegung", "Posture et mouvement du gardien"],
    "Requires precise measurement and fitting": ["Kräver noggrann mätning och anpassning", "Krever nøyaktig måling og tilpasning", "Kræver præcis måling og tilpasning", "Vaatii tarkkaa mittausta ja sovitusta", "Erfordert genaue Messung und Anpassung", "Exige une mesure et un ajustement précis"],
    "Rocker at multiple blade areas": ["Välvning på flera delar av skenan", "Bue på flere deler av skøytejernet", "Bue på flere dele af klingen", "Kaarevuutta terän useissa kohdissa", "Wölbung in mehreren Kufenbereichen", "Courbure à plusieurs endroits de la lame"],
    "Specialized goalie movement": ["Specialiserade målvaktsrörelser", "Spesialiserte målvaktsbevegelser", "Specialiserede målmandsbevægelser", "Maalivahdin erikoisliikkeet", "Spezielle Torwartbewegungen", "Mouvements spécialisés du gardien"],
    "May reduce flat contact and straight-line stability": ["Kan minska plan kontakt och stabilitet rakt fram", "Kan redusere flat kontakt og stabilitet rett frem", "Kan reducere flad kontakt og stabilitet lige frem", "Voi vähentää tasaista kosketusta ja vakautta suoraan luisteltaessa", "Kann flachen Kontakt und Geradeausstabilität verringern", "Peut réduire le contact plat et la stabilité en ligne droite"],
    "Stick setup guide": ["Guide till klubbanpassning", "Guide til kølletilpasning", "Guide til stavtilpasning", "Mailan säätöopas", "Ratgeber zur Schlägeranpassung", "Guide d’ajustement de crosse"],
    "Hockey Stick Cutting Guide": ["Guide till kapning av hockeyklubban", "Guide til kapping av hockeykøller", "Guide til afkortning af hockeystave", "Jääkiekkomailan katkaisuopas", "Ratgeber zum Kürzen des Hockeyschlägers", "Guide de coupe des crosses de hockey"],
    "Measure carefully: shortening a stick changes both its reach and how stiff it feels.": ["Mät noggrant: kapning ändrar både klubbans räckvidd och hur styv den känns.", "Mål nøye: kapping endrer både køllens rekkevidde og hvor stiv den føles.", "Mål omhyggeligt: afkortning ændrer både stavens rækkevidde og hvor stiv den føles.", "Mittaa huolellisesti: lyhentäminen muuttaa sekä mailan ulottuvuutta että jäykkyyden tuntua.", "Miss sorgfältig: Das Kürzen verändert sowohl die Reichweite als auch die gefühlte Steifigkeit.", "Mesurez soigneusement : raccourcir la crosse modifie sa portée et sa rigidité ressentie."],
    "Put on skates, take a natural stance and mark the desired height. Make small changes because every cut increases effective flex. If unsure, test the stick uncut first or ask a coach or shop technician.": ["Ta på skridskor, stå naturligt och markera önskad höjd. Gör små ändringar eftersom varje kapning ökar den upplevda flexen. Om du är osäker, testa den okapade klubban först eller fråga en tränare eller butikstekniker.", "Ta på skøyter, stå naturlig og merk ønsket høyde. Gjør små endringer fordi hvert kutt øker opplevd flex. Er du usikker, test køllen ukappet først eller spør en trener eller butikktekniker.", "Tag skøjter på, stå naturligt, og markér den ønskede højde. Lav små ændringer, da hvert snit øger den oplevede flex. Er du usikker, så prøv først staven uafkortet eller spørg en træner eller butikstekniker.", "Pue luistimet, asetu luonnolliseen asentoon ja merkitse haluttu korkeus. Tee pieniä muutoksia, sillä jokainen katkaisu lisää tuntuvaa flexiä. Jos olet epävarma, kokeile ensin katkaisematonta mailaa tai kysy valmentajalta tai liikkeen asiantuntijalta.", "Ziehe Schlittschuhe an, nimm eine natürliche Haltung ein und markiere die gewünschte Höhe. Ändere nur wenig, denn jeder Schnitt erhöht den gefühlten Flex. Teste im Zweifel zuerst den ungekürzten Schläger oder frage einen Trainer oder Fachhändler.", "Enfilez vos patins, adoptez une posture naturelle et marquez la hauteur souhaitée. Procédez par petites étapes : chaque coupe augmente le flex ressenti. En cas de doute, essayez d’abord la crosse non coupée ou consultez un entraîneur ou un technicien."],
    "Find your target length →": ["Hitta din mållängd →", "Finn ønsket lengde →", "Find din mållængde →", "Etsi tavoitepituutesi →", "Ziellänge finden →", "Trouver votre longueur cible →"],
    "Each inch removed has a measurable effect on feel and performance.": ["Varje bortkapad tum påverkar känsla och prestanda märkbart.", "Hver tomme som kappes, påvirker følelse og ytelse målbart.", "Hver tomme, der fjernes, påvirker følelse og ydeevne målbart.", "Jokainen poistettu tuuma vaikuttaa mitattavasti tuntumaan ja suorituskykyyn.", "Jeder entfernte Zoll wirkt sich messbar auf Gefühl und Leistung aus.", "Chaque pouce retiré a un effet mesurable sur les sensations et la performance."],
    "Cut amount": ["Kapad längd", "Kappet lengde", "Afkortet længde", "Katkaistu määrä", "Gekürzte Länge", "Longueur coupée"],
    "Reach loss": ["Minskad räckvidd", "Tapt rekkevidde", "Tabt rækkevidde", "Ulottuvuuden vähenemä", "Reichweitenverlust", "Perte de portée"],
    "Flex change": ["Flexförändring", "Flexendring", "Ændring i flex", "Flexin muutos", "Flexänderung", "Variation du flex"],
    "Weight change": ["Viktförändring", "Vektendring", "Vægtændring", "Painon muutos", "Gewichtsänderung", "Variation du poids"],
    "1 inch (2.5 cm)": ["1 tum (2,5 cm)", "1 tomme (2,5 cm)", "1 tomme (2,5 cm)", "1 tuuma (2,5 cm)", "1 Zoll (2,5 cm)", "1 pouce (2,5 cm)"],
    "2 inches (5 cm)": ["2 tum (5 cm)", "2 tommer (5 cm)", "2 tommer (5 cm)", "2 tuumaa (5 cm)", "2 Zoll (5 cm)", "2 pouces (5 cm)"],
    "3 inches (7.5 cm)": ["3 tum (7,5 cm)", "3 tommer (7,5 cm)", "3 tommer (7,5 cm)", "3 tuumaa (7,5 cm)", "3 Zoll (7,5 cm)", "3 pouces (7,5 cm)"],
    "~1 inch shorter": ["~1 tum kortare", "~1 tomme kortere", "~1 tomme kortere", "~1 tuuma lyhyempi", "~1 Zoll kürzer", "~1 pouce plus courte"],
    "~2 inches shorter": ["~2 tum kortare", "~2 tommer kortere", "~2 tommer kortere", "~2 tuumaa lyhyempi", "~2 Zoll kürzer", "~2 pouces plus courte"],
    "~3 inches shorter": ["~3 tum kortare", "~3 tommer kortere", "~3 tommer kortere", "~3 tuumaa lyhyempi", "~3 Zoll kürzer", "~3 pouces plus courte"],
    "+5–10 flex points": ["+5–10 flexenheter", "+5–10 flexpoeng", "+5–10 flexpoint", "+5–10 flexpistettä", "+5–10 Flexpunkte", "+5 à 10 points de flex"],
    "+10–20 flex points": ["+10–20 flexenheter", "+10–20 flexpoeng", "+10–20 flexpoint", "+10–20 flexpistettä", "+10–20 Flexpunkte", "+10 à 20 points de flex"],
    "+15–30 flex points": ["+15–30 flexenheter", "+15–30 flexpoeng", "+15–30 flexpoint", "+15–30 flexpistettä", "+15–30 Flexpunkte", "+15 à 30 points de flex"],
    "~1–1.5 oz lighter": ["~1–1,5 oz lättare", "~1–1,5 oz lettere", "~1–1,5 oz lettere", "~1–1,5 oz kevyempi", "~1–1,5 oz leichter", "~1 à 1,5 oz plus légère"],
    "~2–3 oz lighter": ["~2–3 oz lättare", "~2–3 oz lettere", "~2–3 oz lettere", "~2–3 oz kevyempi", "~2–3 oz leichter", "~2 à 3 oz plus légère"],
    "~3–4 oz lighter": ["~3–4 oz lättare", "~3–4 oz lettere", "~3–4 oz lettere", "~3–4 oz kevyempi", "~3–4 oz leichter", "~3 à 4 oz plus légère"],
    "Before you cut": ["Innan du kapar", "Før du kapper", "Før du afkorter", "Ennen katkaisua", "Vor dem Kürzen", "Avant de couper"],
    "Cutting a hockey stick is permanent. Follow these steps to avoid mistakes:": ["Kapning av en hockeyklubba är permanent. Följ stegen för att undvika misstag:", "Kapping av en hockeykølle er permanent. Følg stegene for å unngå feil:", "Afkortning af en hockeystav er permanent. Følg trinnene for at undgå fejl:", "Jääkiekkomailan katkaisu on pysyvää. Vältä virheitä noudattamalla näitä vaiheita:", "Das Kürzen eines Hockeyschlägers ist endgültig. Befolge diese Schritte, um Fehler zu vermeiden:", "Couper une crosse est irréversible. Suivez ces étapes pour éviter les erreurs :"],
    "Mark in skates:": ["Markera med skridskor:", "Merk med skøyter:", "Markér med skøjter:", "Merkitse luistimet jalassa:", "Mit Schlittschuhen markieren:", "Marquez avec les patins :"],
    "put on skates and take a natural stance to find the right length.": ["ta på skridskor och stå naturligt för att hitta rätt längd.", "ta på skøyter og stå naturlig for å finne riktig lengde.", "tag skøjter på, og stå naturligt for at finde den rette længde.", "pue luistimet ja asetu luonnolliseen asentoon oikean pituuden löytämiseksi.", "ziehe Schlittschuhe an und nimm eine natürliche Haltung ein, um die richtige Länge zu finden.", "enfilez vos patins et adoptez une posture naturelle pour trouver la bonne longueur."],
    "Mark the line:": ["Markera linjen:", "Merk linjen:", "Markér linjen:", "Merkitse viiva:", "Schnittlinie markieren:", "Marquez la ligne :"],
    "use a marker or masking tape to mark the cut before cutting.": ["markera snittet med penna eller maskeringstejp före kapning.", "bruk tusj eller maskeringstape til å merke kuttet før kapping.", "brug en tusch eller malertape til at markere snittet før afkortning.", "merkitse katkaisukohta tussilla tai maalarinteipillä ennen katkaisua.", "markiere den Schnitt vor dem Kürzen mit Stift oder Klebeband.", "marquez la coupe au feutre ou avec du ruban de masquage avant de couper."],
    "Measure twice:": ["Mät två gånger:", "Mål to ganger:", "Mål to gange:", "Mittaa kahdesti:", "Zweimal messen:", "Mesurez deux fois :"],
    "double-check the mark against your target length.": ["kontrollera markeringen mot din mållängd en extra gång.", "dobbeltsjekk merket mot ønsket lengde.", "dobbelttjek mærket mod din mållængde.", "tarkista merkintä vielä kerran tavoitepituutta vasten.", "prüfe die Markierung nochmals anhand der Ziellänge.", "vérifiez à nouveau la marque par rapport à la longueur cible."],
    "Use the right tool:": ["Använd rätt verktyg:", "Bruk riktig verktøy:", "Brug det rette værktøj:", "Käytä oikeaa työkalua:", "Richtiges Werkzeug nutzen:", "Utilisez le bon outil :"],
    "a fine-tooth hacksaw or dedicated stick cutters works best.": ["en fintandad bågfil eller särskild klubbkap fungerar bäst.", "en fintannet baufil eller en egen køllekutter fungerer best.", "en fintandet nedstryger eller en særlig stavskærer fungerer bedst.", "hienohampainen rautasaha tai mailan katkaisuun tarkoitettu työkalu toimii parhaiten.", "eine feinzahnige Bügelsäge oder ein spezieller Schlägerschneider funktioniert am besten.", "une scie à métaux à dents fines ou un coupe-crosse adapté fonctionne le mieux."],
    "Cut straight:": ["Kapa rakt:", "Kapp rett:", "Skær lige:", "Katkaise suoraan:", "Gerade schneiden:", "Coupez droit :"],
    "keep the blade perpendicular to the shaft for a clean cut.": ["håll sågbladet vinkelrätt mot skaftet för ett rent snitt.", "hold sagbladet vinkelrett mot skaftet for et rent kutt.", "hold savklingen vinkelret på skaftet for et rent snit.", "pidä sahanterä kohtisuorassa vartta vasten siistin leikkauksen saamiseksi.", "halte das Sägeblatt für einen sauberen Schnitt senkrecht zum Schaft.", "gardez la lame perpendiculaire au manche pour une coupe nette."],
    "Sand smooth:": ["Slipa jämnt:", "Puss jevnt:", "Slib jævnt:", "Hio tasaiseksi:", "Glatt schleifen:", "Poncez :"],
    "lightly sand the cut edge to remove burrs.": ["slipa snittytan lätt för att ta bort grader.", "puss kuttekanten lett for å fjerne grader.", "slib snitkanten let for at fjerne grater.", "hio katkaisupinta kevyesti purseiden poistamiseksi.", "schleife die Schnittkante leicht, um Grate zu entfernen.", "poncez légèrement le bord coupé pour enlever les bavures."],
    "Cutting too much is the most common error. If unsure, test the uncut stick first. Remember: the stick will feel stiffer and shorter after cutting.": ["Att kapa för mycket är det vanligaste felet. Testa den okapade klubban först om du är osäker. Kom ihåg att klubban känns styvare och kortare efter kapning.", "Å kappe for mye er den vanligste feilen. Test den ukappede køllen først hvis du er usikker. Husk at køllen føles stivere og kortere etter kapping.", "At afkorte for meget er den mest almindelige fejl. Prøv den uafkortede stav først, hvis du er usikker. Husk, at staven føles stivere og kortere efter afkortning.", "Liiallinen katkaiseminen on yleisin virhe. Jos olet epävarma, kokeile ensin katkaisematonta mailaa. Muista, että maila tuntuu jäykemmältä ja lyhyemmältä katkaisun jälkeen.", "Zu viel abzuschneiden ist der häufigste Fehler. Teste im Zweifel zuerst den ungekürzten Schläger. Nach dem Kürzen fühlt er sich steifer und kürzer an.", "Couper trop est l’erreur la plus courante. En cas de doute, essayez d’abord la crosse non coupée. Elle semblera plus rigide et plus courte après la coupe."],
    "Check your flex calculator →": ["Kontrollera med flexkalkylatorn →", "Sjekk flexkalkulatoren →", "Tjek flexberegneren →", "Tarkista flexlaskurilla →", "Flexrechner verwenden →", "Consulter le calculateur de flex →"],
    "How long should my stick be? →": ["Hur lång ska klubban vara? →", "Hvor lang bør køllen være? →", "Hvor lang bør staven være? →", "Kuinka pitkä mailan tulisi olla? →", "Wie lang sollte mein Schläger sein? →", "Quelle longueur pour ma crosse ? →"],
    "Cut with confidence": ["Kapa med säkerhet", "Kapp med trygghet", "Afkort med sikkerhed", "Katkaise varmuudella", "Sicher kürzen", "Coupez en toute confiance"],
    "Measure before you order so you know exactly what length to expect.": ["Mät före beställning så att du vet vilken längd du kan förvänta dig.", "Mål før du bestiller, så du vet hvilken lengde du kan forvente.", "Mål før bestilling, så du ved, hvilken længde du kan forvente.", "Mittaa ennen tilaamista, jotta tiedät odotettavan pituuden.", "Miss vor der Bestellung, damit du weißt, welche Länge dich erwartet.", "Mesurez avant de commander afin de connaître la longueur attendue."],
    "How much does cutting change flex?": ["Hur mycket ändras flexen vid kapning?", "Hvor mye endres flexen ved kapping?", "Hvor meget ændres flexen ved afkortning?", "Kuinka paljon katkaisu muuttaa flexiä?", "Wie stark verändert das Kürzen den Flex?", "Dans quelle mesure la coupe modifie-t-elle le flex ?"],
    "Each inch cut increases the effective flex by roughly 5–10 points. A 2-inch cut on an 85-flex stick can feel like a 95–105 flex.": ["Varje kapad tum ökar den upplevda flexen med ungefär 5–10 enheter. Två kapade tum på en 85-flexklubba kan kännas som flex 95–105.", "Hver kappede tomme øker opplevd flex med omtrent 5–10 poeng. To kappede tommer på en 85-flexkølle kan føles som flex 95–105.", "Hver afkortet tomme øger den oplevede flex med cirka 5–10 point. To afkortede tommer på en 85-flexstav kan føles som flex 95–105.", "Jokainen katkaistu tuuma lisää tuntuvaa flexiä noin 5–10 pistettä. Kahden tuuman katkaisu 85-flexin mailasta voi tuntua flexiltä 95–105.", "Jeder gekürzte Zoll erhöht den gefühlten Flex um etwa 5–10 Punkte. Zwei Zoll weniger an einem 85-Flex-Schläger können sich wie Flex 95–105 anfühlen.", "Chaque pouce coupé augmente le flex ressenti d’environ 5 à 10 points. Couper deux pouces d’une crosse de flex 85 peut donner une sensation de flex 95 à 105."],
    "Can I add an extension if I cut too much?": ["Kan jag sätta i en förlängning om jag kapar för mycket?", "Kan jeg sette inn en forlenger hvis jeg kapper for mye?", "Kan jeg sætte en forlænger i, hvis jeg afkorter for meget?", "Voinko lisätä jatkopalan, jos katkaisen liikaa?", "Kann ich eine Verlängerung einsetzen, wenn ich zu viel gekürzt habe?", "Puis-je ajouter une rallonge si j’ai trop coupé ?"],
    "Yes, extensions extend the stick and reduce effective stiffness, but they alter balance. It is better to replace the stick if the cut is excessive.": ["Ja, en förlängning gör klubban längre och minskar den upplevda styvheten, men ändrar balansen. Om klubban kapats alltför mycket är det bättre att byta ut den.", "Ja, en forlenger gjør køllen lengre og reduserer opplevd stivhet, men endrer balansen. Er den kappet altfor mye, er det bedre å bytte kølle.", "Ja, en forlænger gør staven længere og reducerer den oplevede stivhed, men ændrer balancen. Er den afkortet for meget, er det bedre at udskifte staven.", "Kyllä. Jatkopala pidentää mailaa ja vähentää tuntuvaa jäykkyyttä, mutta muuttaa tasapainoa. Jos mailaa on katkaistu liikaa, se on parempi vaihtaa.", "Ja, eine Verlängerung macht den Schläger länger und reduziert die gefühlte Steifigkeit, verändert aber die Balance. Wurde zu viel gekürzt, ist ein Ersatz besser.", "Oui, une rallonge allonge la crosse et réduit la rigidité ressentie, mais modifie l’équilibre. Si la coupe est excessive, mieux vaut remplacer la crosse."],
    "What tool should I use?": ["Vilket verktyg ska jag använda?", "Hvilket verktøy bør jeg bruke?", "Hvilket værktøj bør jeg bruge?", "Mitä työkalua pitäisi käyttää?", "Welches Werkzeug sollte ich verwenden?", "Quel outil utiliser ?"],
    "A fine-tooth hacksaw or dedicated hockey stick cutter gives the cleanest cut. Always cut slowly to avoid splintering composite.": ["En fintandad bågfil eller särskild klubbkap ger renast snitt. Kapa alltid långsamt för att undvika att kompositen splittras.", "En fintannet baufil eller en egen køllekutter gir renest kutt. Kapp alltid langsomt for å unngå flising av kompositten.", "En fintandet nedstryger eller en særlig stavskærer giver det reneste snit. Skær altid langsomt for at undgå, at kompositten flosser.", "Hienohampainen rautasaha tai mailan katkaisutyökalu tekee siisteimmän jäljen. Katkaise aina hitaasti, jotta komposiitti ei rispaannu.", "Eine feinzahnige Bügelsäge oder ein spezieller Schlägerschneider ergibt den saubersten Schnitt. Schneide langsam, damit das Komposit nicht splittert.", "Une scie à métaux à dents fines ou un coupe-crosse adapté donne la coupe la plus nette. Coupez lentement pour éviter d’éclater le composite."],
    "Stick length guide": ["Guide till klubblängd", "Guide til køllelengde", "Guide til stavlængde", "Mailan pituusopas", "Ratgeber zur Schlägerlänge", "Guide de longueur de crosse"],
    "How Long Should My Hockey Stick Be?": ["Hur lång ska min hockeyklubba vara?", "Hvor lang bør hockeykøllen min være?", "Hvor lang bør min hockeystav være?", "Kuinka pitkä jääkiekkomailani pitäisi olla?", "Wie lang sollte mein Hockeyschläger sein?", "Quelle longueur pour ma crosse de hockey ?"],
    "Measure in a natural stance and choose a length that keeps the blade flat and your hands relaxed.": ["Mät i en naturlig ställning och välj en längd som håller bladet plant och händerna avslappnade.", "Mål i en naturlig stilling og velg en lengde som holder bladet flatt og hendene avslappet.", "Mål i en naturlig stilling, og vælg en længde, som holder bladet fladt og hænderne afslappede.", "Mittaa luonnollisessa asennossa ja valitse pituus, jolla lapa pysyy tasaisesti ja kädet rentoina.", "Miss in natürlicher Haltung und wähle eine Länge, bei der die Kelle flach und die Hände entspannt bleiben.", "Mesurez dans une posture naturelle et choisissez une longueur qui garde la palette à plat et les mains détendues."],
    "With skates on, many forwards start around chin height. A stick closer to the nose adds reach and leverage, which some defense players prefer. Use your stance and puck control as the final test.": ["Med skridskor på börjar många forwards runt hakans höjd. En klubba närmare näsan ger större räckvidd och hävstång, vilket vissa backar föredrar. Låt din ställning och puckkontroll avgöra.", "Med skøyter på starter mange løpere rundt hakehøyde. En kølle nærmere nesen gir mer rekkevidde og kraftarm, noe enkelte backer foretrekker. La stillingen og puckkontrollen avgjøre.", "Med skøjter på starter mange angribere omkring hagehøjde. En stav tættere på næsen giver mere rækkevidde og løftestang, som nogle backer foretrækker. Lad stilling og puckkontrol afgøre valget.", "Luistimet jalassa monet hyökkääjät aloittavat leuan korkeudelta. Lähemmäs nenää ulottuva maila lisää ulottuvuutta ja vipuvartta, jota jotkut puolustajat suosivat. Ratkaise valinta peliasennon ja kiekonhallinnan perusteella.", "Mit Schlittschuhen beginnen viele Stürmer etwa auf Kinnhöhe. Ein Schläger näher an der Nase bietet mehr Reichweite und Hebelwirkung, was manche Verteidiger bevorzugen. Haltung und Puckkontrolle entscheiden zuletzt.", "Avec les patins, beaucoup d’attaquants commencent à hauteur du menton. Une crosse plus proche du nez offre davantage de portée et de levier, ce que certains défenseurs préfèrent. La posture et le contrôle du palet restent décisifs."],
    "Calculate the correct stick length →": ["Beräkna rätt klubblängd →", "Beregn riktig køllelengde →", "Beregn den rette stavlængde →", "Laske sopiva mailan pituus →", "Passende Schlägerlänge berechnen →", "Calculer la bonne longueur de crosse →"],
    "Guidelines for choosing stick length based on playing position and stance.": ["Riktlinjer för klubblängd utifrån position och spelställning.", "Retningslinjer for køllelengde etter posisjon og spillestilling.", "Retningslinjer for stavlængde efter position og spillestilling.", "Ohjeita mailan pituuteen pelipaikan ja peliasennon mukaan.", "Richtwerte zur Schlägerlänge nach Position und Haltung.", "Repères de longueur selon le poste et la posture."],
    "Position": ["Position", "Posisjon", "Position", "Pelipaikka", "Position", "Poste"],
    "Stick top (in skates)": ["Klubbans topp (med skridskor)", "Kølletopp (med skøyter)", "Stavtop (med skøjter)", "Mailan yläpää (luistimet jalassa)", "Schlägerende (mit Schlittschuhen)", "Haut de la crosse (avec patins)"],
    "Blade flat?": ["Plant blad?", "Flatt blad?", "Fladt blad?", "Lapa tasaisesti?", "Kelle flach?", "Palette à plat ?"],
    "Why": ["Varför", "Hvorfor", "Hvorfor", "Miksi", "Warum", "Pourquoi"],
    "Forward": ["Forward", "Løper", "Angriber", "Hyökkääjä", "Stürmer", "Attaquant"],
    "Defense": ["Back", "Back", "Back", "Puolustaja", "Verteidiger", "Défenseur"],
    "Shop smarter": ["Handla smartare", "Handle smartere", "Handl smartere", "Osta viisaammin", "Clever einkaufen", "Achetez plus intelligemment"],
    "Chin to lower face": ["Hakan till nedre ansiktet", "Haken til nedre del av ansiktet", "Hagen til nedre del af ansigtet", "Leuasta kasvojen alaosaan", "Kinn bis unteres Gesicht", "Du menton au bas du visage"],
    "Yes": ["Ja", "Ja", "Ja", "Kyllä", "Ja", "Oui"],
    "Better puck control and handling": ["Bättre puckkontroll och klubbhantering", "Bedre puckkontroll og køllehåndtering", "Bedre puckontrol og stavhåndtering", "Parempi kiekon ja mailan hallinta", "Bessere Puckkontrolle und Schlägerführung", "Meilleur contrôle du palet et maniement"],
    "Chin to nose": ["Haka till näsa", "Hake til nese", "Hage til næse", "Leuasta nenään", "Kinn bis Nase", "Du menton au nez"],
    "More reach for poke checks and passing": ["Längre räckvidd vid brytningar och passningar", "Mer rekkevidde til kølletaklinger og pasninger", "Mere rækkevidde til stavtaklinger og afleveringer", "Lisää ulottuvuutta mailapuolustukseen ja syöttöihin", "Mehr Reichweite für Poke-Checks und Pässe", "Plus de portée pour les mises en échec au bâton et les passes"],
    "Goalie": ["Målvakt", "Målvakt", "Målmand", "Maalivahti", "Torwart", "Gardien"],
    "Bust/sternum or shorter": ["Bröstbenet eller kortare", "Brystbeinet eller kortere", "Brystbenet eller kortere", "Rintalastaan tai lyhyempi", "Brustbein oder kürzer", "Sternum ou plus court"],
    "N/A": ["Ej aktuellt", "Ikke aktuelt", "Ikke relevant", "Ei sovellu", "Nicht zutreffend", "Sans objet"],
    "Short stick for blocking shots": ["Kort klubba för att stoppa skott", "Kort kølle for å blokkere skudd", "Kort stav til at blokere skud", "Lyhyt maila laukausten torjuntaan", "Kurzer Schläger zum Blocken von Schüssen", "Crosse courte pour bloquer les tirs"],
    "Do not measure standing straight. Put on skates, bend your knees slightly, hold the stick in your natural hockey stance, and let the top land where it feels natural. For forwards, the shaft should reach roughly chin height. A player who wants more reach may prefer closer to the nose.": ["Mät inte stående rak. Ta på skridskor, böj knäna lätt och håll klubban i din naturliga spelställning. Låt toppen hamna där det känns naturligt. För forwards bör skaftet nå ungefär till hakan. Den som vill ha mer räckvidd kan föredra närmare näsan.", "Ikke mål stående rett. Ta på skøyter, bøy knærne litt og hold køllen i din naturlige spillestilling. La toppen ende der det føles naturlig. For løpere bør skaftet nå omtrent til haken. Den som vil ha mer rekkevidde kan foretrekke nærmere nesen.", "Mål ikke stående helt oprejst. Tag skøjter på, bøj knæene lidt, og hold staven i din naturlige spillestilling. Lad toppen ende, hvor det føles naturligt. For angribere bør skaftet nå cirka til hagen. Ønskes mere rækkevidde, kan tættere på næsen foretrækkes.", "Älä mittaa suorassa seisten. Pue luistimet, koukista polvia hieman ja pidä mailaa luonnollisessa peliasennossa. Anna yläpään asettua luontevalle korkeudelle. Hyökkääjillä varren tulisi yltää suunnilleen leukaan. Lisää ulottuvuutta haluava voi suosia lähemmäs nenää ulottuvaa mailaa.", "Miss nicht aufrecht stehend. Ziehe Schlittschuhe an, beuge die Knie leicht und halte den Schläger in deiner natürlichen Spielhaltung. Lass das Ende dort liegen, wo es sich natürlich anfühlt. Bei Stürmern sollte der Schaft etwa bis zum Kinn reichen. Wer mehr Reichweite möchte, bevorzugt eventuell Nasenhöhe.", "Ne mesurez pas en vous tenant droit. Enfilez vos patins, pliez légèrement les genoux et tenez la crosse dans votre posture naturelle. Laissez le haut arriver à une hauteur confortable. Pour les attaquants, le manche devrait atteindre environ le menton. Pour plus de portée, une hauteur proche du nez peut convenir."],
    "Youth sticks should not be chosen just to last through a growth spurt. A stick that is too long hurts handling, balance and flex. Let the player use a stick they can control today.": ["Välj inte ungdomsklubban enbart för att den ska räcka under en tillväxtperiod. En för lång klubba försämrar hantering, balans och flex. Låt spelaren använda en klubba som går att kontrollera idag.", "Ikke velg ungdomskølle bare for at den skal vare gjennom en vekstperiode. En for lang kølle svekker håndtering, balanse og flex. La spilleren bruke en kølle som kan kontrolleres i dag.", "Vælg ikke en ungdomsstav kun for at den skal holde gennem en vækstperiode. En for lang stav forringer håndtering, balance og flex. Lad spilleren bruge en stav, der kan kontrolleres i dag.", "Älä valitse nuorten mailaa pelkästään kasvupyrähdystä varten. Liian pitkä maila heikentää käsittelyä, tasapainoa ja flexiä. Anna pelaajan käyttää mailaa, jota hän pystyy hallitsemaan nyt.", "Wähle einen Jugendschläger nicht nur, damit er einen Wachstumsschub übersteht. Ein zu langer Schläger beeinträchtigt Handhabung, Gleichgewicht und Flex. Lass den Spieler einen heute kontrollierbaren Schläger nutzen.", "Ne choisissez pas une crosse pour jeune uniquement pour qu’elle dure pendant une poussée de croissance. Une crosse trop longue nuit au maniement, à l’équilibre et au flex. Le joueur doit pouvoir la maîtriser aujourd’hui."],
    "Measuring without skates:": ["Mäta utan skridskor:", "Måle uten skøyter:", "Måling uden skøjter:", "Mittaaminen ilman luistimia:", "Ohne Schlittschuhe messen:", "Mesurer sans patins :"],
    "the stick will be too long once skates are on.": ["klubban blir för lång med skridskorna på.", "køllen blir for lang med skøytene på.", "staven bliver for lang med skøjterne på.", "maila on liian pitkä luistimet jalassa.", "mit Schlittschuhen wird der Schläger zu lang sein.", "la crosse sera trop longue une fois les patins enfilés."],
    "Measuring standing straight:": ["Mäta stående rak:", "Måle stående rett:", "Måling stående oprejst:", "Mittaaminen suorassa seisten:", "Aufrecht stehend messen:", "Mesurer debout bien droit :"],
    "you will end up with a stick that is too long in a skating stance.": ["då blir klubban för lång i åkställning.", "da blir køllen for lang i skøytestilling.", "så bliver staven for lang i skøjtestilling.", "mailasta tulee liian pitkä luisteluasennossa.", "dann ist der Schläger in Laufhaltung zu lang.", "la crosse sera trop longue en position de patinage."],
    "Ignoring the blade:": ["Ignorera bladet:", "Ignorere bladet:", "Ignorere bladet:", "Lavan unohtaminen:", "Die Kelle ignorieren:", "Ignorer la palette :"],
    "the blade should sit flat on the ice when you are in your stance.": ["bladet bör ligga plant på isen i din spelställning.", "bladet bør ligge flatt på isen i spillestillingen.", "bladet bør ligge fladt på isen i din spillestilling.", "lavan tulisi olla tasaisesti jäällä peliasennossa.", "die Kelle sollte in deiner Haltung flach auf dem Eis liegen.", "la palette devrait être à plat sur la glace dans votre posture."],
    "Use the length calculator →": ["Använd längdkalkylatorn →", "Bruk lengdekalkulatoren →", "Brug længdeberegneren →", "Käytä pituuslaskuria →", "Längenrechner nutzen →", "Utiliser le calculateur de longueur →"],
    "Find sticks by length": ["Hitta klubbor efter längd", "Finn køller etter lengde", "Find stave efter længde", "Etsi mailoja pituuden mukaan", "Schläger nach Länge finden", "Trouver des crosses par longueur"],
    "Use your target length to filter sticks before comparing flex and model line.": ["Filtrera klubbor efter din önskade längd innan du jämför flex och modellserie.", "Filtrer køller etter ønsket lengde før du sammenligner flex og modellserie.", "Filtrér stave efter din ønskede længde, før du sammenligner flex og modelserie.", "Suodata mailat tavoitepituuden mukaan ennen flexin ja mallisarjan vertailua.", "Filtere Schläger nach deiner Ziellänge, bevor du Flex und Modellreihe vergleichst.", "Filtrez les crosses selon la longueur recherchée avant de comparer le flex et la gamme."],
    "Should my stick reach my chin or nose?": ["Ska klubban nå hakan eller näsan?", "Bør køllen nå haken eller nesen?", "Bør staven nå hagen eller næsen?", "Pitäisikö mailan yltää leukaan vai nenään?", "Sollte mein Schläger bis zum Kinn oder zur Nase reichen?", "Ma crosse doit-elle atteindre le menton ou le nez ?"],
    "With skates on, the top commonly lands between the chin and nose. Chin height favors handling; closer to the nose provides more reach and leverage.": ["Med skridskor på hamnar toppen ofta mellan hakan och näsan. Hakhöjd gynnar hantering; närmare näsan ger större räckvidd och hävstång.", "Med skøyter på ender toppen vanligvis mellom hake og nese. Hakehøyde favoriserer håndtering; nærmere nesen gir mer rekkevidde og kraftarm.", "Med skøjter på ender toppen typisk mellem hage og næse. Hagehøjde fremmer håndtering; tættere på næsen giver mere rækkevidde og løftestang.", "Luistimet jalassa yläpää yltää tavallisesti leuan ja nenän välille. Leuan korkeus helpottaa käsittelyä; lähempänä nenää saadaan lisää ulottuvuutta ja vipuvartta.", "Mit Schlittschuhen liegt das Ende meist zwischen Kinn und Nase. Kinnhöhe begünstigt die Handhabung; näher an der Nase entstehen mehr Reichweite und Hebelwirkung.", "Avec les patins, le haut arrive généralement entre le menton et le nez. La hauteur du menton favorise le maniement ; près du nez, la portée et le levier augmentent."],
    "Many defense players prefer one or two extra inches for poke checks and reach, but the player must still be able to control the puck comfortably.": ["Många backar föredrar en eller två extra tum för brytningar och räckvidd, men spelaren måste fortfarande kunna kontrollera pucken bekvämt.", "Mange backer foretrekker én eller to ekstra tommer for kølletaklinger og rekkevidde, men spilleren må fortsatt kunne kontrollere pucken komfortabelt.", "Mange backer foretrækker en eller to ekstra tommer til stavtaklinger og rækkevidde, men spilleren skal stadig kunne kontrollere pucken behageligt.", "Monet puolustajat suosivat yhtä tai kahta lisätuumaa mailapuolustukseen ja ulottuvuuteen, mutta pelaajan pitää silti pystyä hallitsemaan kiekkoa mukavasti.", "Viele Verteidiger bevorzugen ein oder zwei Zoll mehr für Poke-Checks und Reichweite, müssen den Puck aber weiterhin bequem kontrollieren können.", "Beaucoup de défenseurs préfèrent un ou deux pouces de plus pour la portée et les mises en échec au bâton, mais doivent toujours contrôler le palet confortablement."],
    "How does cutting affect the stick?": ["Hur påverkar kapning klubban?", "Hvordan påvirker kapping køllen?", "Hvordan påvirker afkortning staven?", "Miten katkaiseminen vaikuttaa mailaan?", "Wie wirkt sich Kürzen auf den Schläger aus?", "Comment la coupe affecte-t-elle la crosse ?"],
    "Cutting shorter makes the stick stiffer and lighter. Finalize your desired length before committing to a flex.": ["Kapning gör klubban styvare och lättare. Bestäm din önskade längd innan du väljer flex.", "Kapping gjør køllen stivere og lettere. Bestem ønsket lengde før du velger flex.", "Afkortning gør staven stivere og lettere. Fastlæg den ønskede længde, før du vælger flex.", "Lyhentäminen tekee mailasta jäykemmän ja kevyemmän. Päätä haluttu pituus ennen flexin valintaa.", "Kürzen macht den Schläger steifer und leichter. Lege die gewünschte Länge fest, bevor du den Flex wählst.", "Couper la crosse la rend plus rigide et plus légère. Déterminez la longueur souhaitée avant de choisir le flex."],
    "Parent and coach guide": ["Guide för föräldrar och tränare", "Guide for foreldre og trenere", "Guide til forældre og trænere", "Opas vanhemmille ja valmentajille", "Ratgeber für Eltern und Trainer", "Guide pour les parents et entraîneurs"],
    "Youth Hockey Stick Sizing Guide": ["Storleksguide för ungdomsklubbor", "Størrelsesguide for hockeykøller til unge", "Størrelsesguide til hockeystave til unge", "Nuorten jääkiekkomailan koko-opas", "Größenratgeber für Jugend-Hockeyschläger", "Guide des tailles de crosses de hockey pour les jeunes"],
    "Choose a youth stick that a player can control today instead of buying far too long for growth.": ["Välj en ungdomsklubba som spelaren kan kontrollera redan idag i stället för en alldeles för lång att växa i.", "Velg en kølle den unge spilleren kan kontrollere i dag, fremfor en altfor lang kølle å vokse i.", "Vælg en stav, som den unge spiller kan kontrollere i dag, frem for en alt for lang stav at vokse i.", "Valitse nuorelle maila, jota hän pystyy hallitsemaan nyt, sen sijaan että ostaisit aivan liian pitkän kasvuvaraksi.", "Wähle einen Jugendschläger, den der Spieler heute kontrollieren kann, statt einen viel zu langen zum Hineinwachsen.", "Choisissez une crosse que le jeune peut maîtriser aujourd’hui plutôt qu’une crosse beaucoup trop longue pour sa croissance."],
    "A youth stick should reach a comfortable chin-to-nose range in skates and have a flex the player can load without forcing the shot. Excessive cutting makes the shaft stiffer and harder to use.": ["En ungdomsklubba bör nå bekvämt mellan hakan och näsan med skridskor på och ha en flex som spelaren kan böja utan att forcera skottet. För mycket kapning gör skaftet styvare och svårare att använda.", "En ungdomskølle bør nå komfortabelt mellom hake og nese med skøyter på og ha en flex spilleren kan bøye uten å tvinge frem skuddet. For mye kapping gjør skaftet stivere og vanskeligere å bruke.", "En ungdomsstav bør nå behageligt mellem hage og næse med skøjter på og have en flex, som spilleren kan bøje uden at forcere skuddet. For meget afkortning gør skaftet stivere og sværere at bruge.", "Nuorten mailan tulisi ylettyä luistimet jalassa mukavasti leuan ja nenän välille, ja sen flexin tulisi taipua ilman laukauksen pakottamista. Liiallinen lyhentäminen jäykistää vartta ja vaikeuttaa sen käyttöä.", "Ein Jugendschläger sollte mit Schlittschuhen bequem zwischen Kinn und Nase reichen und einen Flex haben, den der Spieler ohne erzwungenen Schuss laden kann. Zu starkes Kürzen macht den Schaft steifer und schwieriger zu nutzen.", "Avec les patins, une crosse pour jeune devrait arriver confortablement entre le menton et le nez et avoir un flex que le joueur peut charger sans forcer son tir. Trop la couper rigidifie le manche et complique son utilisation."],
    "Calculate youth stick length →": ["Beräkna klubblängd för unga →", "Beregn køllelengde for unge →", "Beregn stavlængde til unge →", "Laske nuoren mailan pituus →", "Schlägerlänge für junge Spieler berechnen →", "Calculer la longueur de crosse pour jeunes →"],
    "Calculate youth flex →": ["Beräkna flex för unga →", "Beregn flex for unge →", "Beregn flex til unge →", "Laske nuoren mailan flex →", "Flex für junge Spieler berechnen →", "Calculer le flex pour jeunes →"],
    "Starting points by player height. Always prioritize the player's actual comfort over these ranges.": ["Startpunkter utifrån spelarens längd. Prioritera alltid spelarens faktiska komfort framför intervallen.", "Utgangspunkter basert på spillerens høyde. Prioriter alltid spillerens faktiske komfort fremfor intervallene.", "Udgangspunkter efter spillerens højde. Prioritér altid spillerens faktiske komfort frem for intervallerne.", "Lähtökohtia pelaajan pituuden mukaan. Aseta pelaajan todellinen mukavuus aina näiden vaihteluvälien edelle.", "Ausgangspunkte nach Körpergröße. Der tatsächliche Komfort des Spielers geht immer vor diesen Bereichen.", "Points de départ selon la taille du joueur. Privilégiez toujours son confort réel à ces plages."],
    "Height range": ["Längdintervall", "Høydeområde", "Højdeinterval", "Pituusalue", "Größenbereich", "Plage de tailles"],
    "Stick class": ["Klubbklass", "Kølleklasse", "Stavklasse", "Mailaluokka", "Schlägerklasse", "Catégorie de crosse"],
    "Typical length": ["Typisk längd", "Typisk lengde", "Typisk længde", "Tyypillinen pituus", "Typische Länge", "Longueur habituelle"],
    "Typical flex": ["Typisk flex", "Typisk flex", "Typisk flex", "Tyypillinen flex", "Typischer Flex", "Flex habituel"],
    "36–46 in": ["36–46 in", "36–46 in", "36–46 in", "36–46 in", "36–46 in", "36–46 in"],
    "44–52 in": ["44–52 in", "44–52 in", "44–52 in", "44–52 in", "44–52 in", "44–52 in"],
    "52–60 in": ["52–60 in", "52–60 in", "52–60 in", "52–60 in", "52–60 in", "52–60 in"],
    "58–63 in": ["58–63 in", "58–63 in", "58–63 in", "58–63 in", "58–63 in", "58–63 in"],
    "Parent guide": ["Föräldraguiden", "Foreldreguide", "Forældreguide", "Opas vanhemmille", "Elternratgeber", "Guide pour les parents"],
    "The biggest mistake parents make is buying a stick that is too long so it will \"last.\" A stick that is too long is hard to handle and can hurt development. Youth players almost always need a softer flex than weight rules suggest.": ["Det vanligaste misstaget är att köpa en för lång klubba för att den ska ”räcka längre”. En för lång klubba är svår att hantera och kan hindra utvecklingen. Unga spelare behöver nästan alltid mjukare flex än viktreglerna antyder.", "Den vanligste feilen er å kjøpe en for lang kølle for at den skal «vare lenger». En for lang kølle er vanskelig å håndtere og kan hemme utviklingen. Unge spillere trenger nesten alltid mykere flex enn vektreglene tilsier.", "Den største fejl er at købe en for lang stav, så den kan »holde længere«. En for lang stav er svær at håndtere og kan hæmme udviklingen. Unge spillere har næsten altid brug for blødere flex, end vægtreglerne antyder.", "Yleisin virhe on ostaa liian pitkä maila, jotta se ”kestäisi kasvua”. Liian pitkää mailaa on vaikea käsitellä ja se voi haitata kehitystä. Nuoret tarvitsevat lähes aina pehmeämmän flexin kuin painosäännöt antavat ymmärtää.", "Der häufigste Fehler ist ein zu langer Schläger, der länger „halten“ soll. Er ist schwer zu kontrollieren und kann die Entwicklung beeinträchtigen. Junge Spieler benötigen fast immer weicheren Flex, als Gewichtsregeln nahelegen.", "La plus grande erreur est d’acheter une crosse trop longue pour qu’elle « dure ». Elle est difficile à manier et peut freiner la progression. Les jeunes ont presque toujours besoin d’un flex plus souple que ne le suggèrent les règles fondées sur le poids."],
    "Stick to the chin:": ["Klubban till hakan:", "Køllen til haken:", "Staven til hagen:", "Maila leukaan:", "Schläger bis zum Kinn:", "Crosse jusqu’au menton :"],
    "with skates on, the top should reach chin to nose height.": ["med skridskor på bör toppen nå mellan hakan och näsan.", "med skøyter på bør toppen nå mellom hake og nese.", "med skøjter på bør toppen nå mellem hage og næse.", "luistimet jalassa yläpään tulisi ulottua leuan ja nenän välille.", "mit Schlittschuhen sollte das obere Ende zwischen Kinn und Nase reichen.", "avec les patins, le haut devrait arriver entre le menton et le nez."],
    "Lighter flex:": ["Mjukare flex:", "Mykere flex:", "Blødere flex:", "Pehmeämpi flex:", "Weicherer Flex:", "Flex plus souple :"],
    "youth players need a flex they can load without forcing the shot.": ["unga spelare behöver en flex de kan böja utan att forcera skottet.", "unge spillere trenger en flex de kan bøye uten å tvinge frem skuddet.", "unge spillere har brug for en flex, de kan bøje uden at forcere skuddet.", "nuoret tarvitsevat flexin, jonka he saavat taipumaan pakottamatta laukausta.", "junge Spieler benötigen einen Flex, den sie ohne erzwungenen Schuss laden können.", "les jeunes ont besoin d’un flex qu’ils peuvent charger sans forcer leur tir."],
    "Control today:": ["Kontroll redan idag:", "Kontroll i dag:", "Kontrol i dag:", "Hallinta nyt:", "Heute kontrollierbar:", "Contrôle dès aujourd’hui :"],
    "the player should be able to bend and handle the stick comfortably.": ["spelaren ska kunna böja och hantera klubban bekvämt.", "spilleren bør kunne bøye og håndtere køllen komfortabelt.", "spilleren bør kunne bøje og håndtere staven behageligt.", "pelaajan pitäisi pystyä taivuttamaan ja käsittelemään mailaa mukavasti.", "der Spieler sollte den Schläger bequem biegen und führen können.", "le joueur doit pouvoir plier et manier la crosse confortablement."],
    "If the stick is only slightly too long, a small cut is fine. But cutting more than an inch changes the flex noticeably. Let the player test the uncut stick first whenever possible.": ["Om klubban bara är lite för lång går det bra att kapa lite. Men mer än en tum förändrar flexen märkbart. Låt spelaren testa den okapade klubban först när det är möjligt.", "Hvis køllen bare er litt for lang, er et lite kutt greit. Men mer enn én tomme endrer flexen merkbart. La spilleren teste den ukappede køllen først når det er mulig.", "Hvis staven kun er lidt for lang, er en lille afkortning fin. Men mere end én tomme ændrer flexen mærkbart. Lad spilleren teste den uafkortede stav først, når det er muligt.", "Jos maila on vain hieman liian pitkä, pieni lyhennys sopii. Yli tuuman lyhennys muuttaa flexiä kuitenkin selvästi. Anna pelaajan kokeilla katkaisematonta mailaa ensin aina kun mahdollista.", "Ist der Schläger nur leicht zu lang, ist ein kleiner Schnitt in Ordnung. Mehr als ein Zoll verändert den Flex jedoch spürbar. Lass den Spieler möglichst zuerst den ungekürzten Schläger testen.", "Si la crosse est à peine trop longue, une petite coupe convient. Mais couper plus d’un pouce modifie sensiblement le flex. Faites d’abord essayer la crosse non coupée lorsque possible."],
    "Cutting guide →": ["Kapningsguide →", "Kappeguide →", "Guide til afkortning →", "Katkaisuopas →", "Ratgeber zum Kürzen →", "Guide de coupe →"],
    "Youth stick comparison": ["Jämför ungdomsklubbor", "Sammenlign ungdomskøller", "Sammenlign ungdomsstave", "Vertaile nuorten mailoja", "Jugendschläger vergleichen", "Comparer les crosses pour jeunes"],
    "Check length and flex before shopping for a youth stick.": ["Kontrollera längd och flex innan du köper en ungdomsklubba.", "Kontroller lengde og flex før du kjøper en ungdomskølle.", "Kontrollér længde og flex, før du køber en ungdomsstav.", "Tarkista pituus ja flex ennen nuorten mailan ostamista.", "Prüfe Länge und Flex, bevor du einen Jugendschläger kaufst.", "Vérifiez la longueur et le flex avant d’acheter une crosse pour jeune."],
    "How long should a youth stick be?": ["Hur lång ska en ungdomsklubba vara?", "Hvor lang bør en ungdomskølle være?", "Hvor lang bør en ungdomsstav være?", "Kuinka pitkä nuorten mailan tulisi olla?", "Wie lang sollte ein Jugendschläger sein?", "Quelle longueur pour une crosse de jeune ?"],
    "With skates on, the top should reach between the chin and nose. Forwards tend toward chin height; defensemen may prefer nose height.": ["Med skridskor på bör toppen nå mellan hakan och näsan. Forwards väljer ofta höjd vid hakan; backar kan föredra höjd vid näsan.", "Med skøyter på bør toppen nå mellom hake og nese. Løpere velger gjerne hakehøyde; backer kan foretrekke nesehøyde.", "Med skøjter på bør toppen nå mellem hage og næse. Angribere vælger ofte hagehøjde; backer kan foretrække næsehøjde.", "Luistimet jalassa yläpään tulisi ulottua leuan ja nenän välille. Hyökkääjät suosivat usein leuan korkeutta, puolustajat voivat suosia nenän korkeutta.", "Mit Schlittschuhen sollte das obere Ende zwischen Kinn und Nase reichen. Stürmer bevorzugen eher Kinnhöhe; Verteidiger möglicherweise Nasenhöhe.", "Avec les patins, le haut devrait arriver entre le menton et le nez. Les attaquants privilégient souvent le menton ; les défenseurs peuvent préférer le nez."],
    "What flex should a youth player use?": ["Vilken flex bör en ung spelare använda?", "Hvilken flex bør en ung spiller bruke?", "Hvilken flex bør en ung spiller bruge?", "Mitä flexiä nuoren pelaajan tulisi käyttää?", "Welchen Flex sollte ein junger Spieler nutzen?", "Quel flex un jeune joueur devrait-il utiliser ?"],
    "Youth players should use a flex they can load without forcing the shot. Lighter players often need a flex well below their weight divided by 2.": ["Unga spelare bör använda en flex de kan böja utan att forcera skottet. Lättare spelare behöver ofta en flex långt under halva sin vikt.", "Unge spillere bør bruke en flex de kan bøye uten å tvinge frem skuddet. Lettere spillere trenger ofte en flex godt under halvparten av vekten.", "Unge spillere bør bruge en flex, de kan bøje uden at forcere skuddet. Lettere spillere har ofte brug for en flex et godt stykke under halvdelen af deres vægt.", "Nuorten tulisi käyttää flexiä, jonka he saavat taipumaan pakottamatta laukausta. Kevyemmät pelaajat tarvitsevat usein flexin, joka on selvästi alle puolet heidän painostaan.", "Junge Spieler sollten einen Flex nutzen, den sie ohne erzwungenen Schuss laden können. Leichtere Spieler benötigen oft einen Flex deutlich unter ihrem halben Gewicht.", "Les jeunes devraient utiliser un flex qu’ils peuvent charger sans forcer leur tir. Les joueurs plus légers ont souvent besoin d’un flex bien inférieur à la moitié de leur poids."],
    "Should I buy a stick to grow into?": ["Ska jag köpa en klubba att växa i?", "Bør jeg kjøpe en kølle å vokse i?", "Bør jeg købe en stav at vokse i?", "Kannattaako maila ostaa kasvuvaralla?", "Sollte ich einen Schläger zum Hineinwachsen kaufen?", "Faut-il acheter une crosse pour accompagner la croissance ?"],
    "No. A stick that is too long hurts handling, balance and flex. Let the player use a stick they can control today.": ["Nej. En för lång klubba försämrar hantering, balans och flex. Låt spelaren använda en klubba som går att kontrollera redan idag.", "Nei. En for lang kølle svekker håndtering, balanse og flex. La spilleren bruke en kølle som kan kontrolleres i dag.", "Nej. En for lang stav forringer håndtering, balance og flex. Lad spilleren bruge en stav, der kan kontrolleres i dag.", "Ei. Liian pitkä maila heikentää käsittelyä, tasapainoa ja flexiä. Anna pelaajan käyttää mailaa, jota hän pystyy hallitsemaan nyt.", "Nein. Ein zu langer Schläger beeinträchtigt Handhabung, Gleichgewicht und Flex. Lass den Spieler einen Schläger nutzen, den er heute kontrollieren kann.", "Non. Une crosse trop longue nuit au maniement, à l’équilibre et au flex. Laissez le joueur utiliser une crosse qu’il peut maîtriser aujourd’hui."],
    "Best Skate Hollow for Beginners": ["Bästa skålradien för nybörjare", "Beste hulning for nybegynnere", "Bedste sliberadius for begyndere", "Paras teroitusura aloittelijoille", "Der beste Hohlschliff für Anfänger", "Quel creux d’affûtage choisir quand on débute ?"],
    ". It describes Easton’s early aluminum-shaft model and Synergy launch; this is a brief timeline, not a complete history of every maker or invention.": [". Artikeln beskriver Eastons tidiga aluminiumskaft och lanseringen av Synergy. Tidslinjen täcker inte alla tillverkare eller uppfinningar.", ". Artikkelen beskriver Eastons tidlige aluminiumsmodell og lanseringen av Synergy. Tidslinjen dekker ikke alle produsenter eller oppfinnelser.", ". Artiklen beskriver Eastons tidlige aluminiumskaft og lanceringen af Synergy. Tidslinjen dækker ikke alle producenter eller opfindelser.", ". Artikkeli kuvaa Eastonin varhaista alumiinivartta ja Synergyn julkaisua. Aikajana ei kata kaikkia valmistajia tai keksintöjä.", ". Der Artikel beschreibt Eastons frühes Aluminiumschaft-Modell und die Einführung von Synergy. Die Zeitleiste umfasst nicht alle Hersteller oder Erfindungen.", ". L’article décrit le premier manche en aluminium d’Easton et le lancement de Synergy. Cette chronologie ne couvre pas tous les fabricants ni toutes les inventions."],
    "5/8 inch versus 1/2 inch skate sharpening hollow cross-section comparison": ["Tvärsnitt som jämför skålradierna 5/8 tum och 1/2 tum", "Sammenligning av 5/8 tomme og 1/2 tomme i tverrsnitt av skøytesliping", "Sammenligning af 5/8 tomme og 1/2 tomme i tværsnit af skøjteslibning", "5/8 tuuman ja 1/2 tuuman luistinteräuran poikkileikkausvertailu", "Querschnittsvergleich des Schlittschuhhohlschliffs mit 5/8 Zoll und 1/2 Zoll", "Comparaison en coupe des creux d’affûtage 5/8 pouce et 1/2 pouce"],
    "5/8 Inch vs 1/2 Inch Skate Sharpening Hollow": ["Jämförelse av skålradierna 5/8 tum och 1/2 tum", "Sammenligning av slipeprofilene 5/8 tomme og 1/2 tomme", "Sammenligning af skålradierne 5/8 tomme og 1/2 tomme", "Luistinteräurien 5/8 tuuma ja 1/2 tuuma vertailu", "Vergleich der Schlittschuh-Hohlschliffe 5/8 Zoll und 1/2 Zoll", "Comparaison des creux d’affûtage 5/8 pouce et 1/2 pouce"],
    "Hollow comparison": ["Jämförelse av skålradier", "Sammenligning av hulninger", "Sammenligning af sliberadier", "Teroitusurien vertailu", "Hohlschliffvergleich", "Comparaison des creux"],
    "Understand the difference between a balanced hollow and a grip-first hollow.": ["Förstå skillnaden mellan en balanserad skålradie och en med mer grepp.", "Forstå forskjellen mellom en balansert hulning og en med mer grep.", "Forstå forskellen mellem en afbalanceret sliberadius og en med mere greb.", "Tutustu tasapainoisen ja pitoa painottavan teroitusuran eroon.", "Verstehe den Unterschied zwischen einem ausgewogenen und einem griffigeren Hohlschliff.", "Comprenez la différence entre un creux équilibré et un creux privilégiant l’accroche."],
    "1/2 inch (13 mm) is deeper and usually gives more bite for stops and turns. 5/8 inch (16 mm) is shallower and often feels smoother with more glide. Neither is universally best.": ["1/2 tum (13 mm) är djupare och ger vanligtvis mer bett vid stopp och svängar. 5/8 tum (16 mm) är grundare och känns ofta mjukare med mer glid. Ingen av dem är bäst för alla.", "1/2 tomme (13 mm) er dypere og gir vanligvis mer grep i stopp og svinger. 5/8 tomme (16 mm) er grunnere og føles ofte jevnere med mer glid. Ingen av dem er best for alle.", "1/2 tomme (13 mm) er dybere og giver normalt mere greb ved stop og sving. 5/8 tomme (16 mm) er fladere og føles ofte mere jævn med bedre glid. Ingen af dem er bedst for alle.", "1/2 tuuman (13 mm) ura on syvempi ja antaa yleensä enemmän pitoa pysähdyksissä ja käännöksissä. 5/8 tuuman (16 mm) ura on matalampi ja tuntuu usein tasaisemmalta ja liukkaammalta. Kumpikaan ei ole paras kaikille.", "1/2 Zoll (13 mm) ist tiefer und bietet beim Stoppen und in Kurven meist mehr Biss. 5/8 Zoll (16 mm) ist flacher und fühlt sich oft geschmeidiger und gleitfreudiger an. Keine Einstellung ist für alle die beste.", "Le creux de 1/2 pouce (13 mm) est plus profond et offre généralement plus d’accroche dans les arrêts et les virages. Le 5/8 pouce (16 mm), moins profond, procure souvent une glisse plus fluide. Aucun ne convient mieux à tous."],
    "A direct comparison of how the two most common hollows feel on the ice.": ["En direkt jämförelse av hur de två vanligaste skålradierna känns på isen.", "En direkte sammenligning av hvordan de to vanligste hulningene føles på isen.", "En direkte sammenligning af, hvordan de to mest almindelige sliberadier føles på isen.", "Suora vertailu siitä, miltä kaksi yleisintä uraa tuntuvat jäällä.", "Ein direkter Vergleich des Laufgefühls der beiden häufigsten Hohlschliffe.", "Une comparaison directe des sensations sur glace des deux creux les plus courants."],
    "Feature": ["Egenskap", "Egenskap", "Egenskab", "Ominaisuus", "Eigenschaft", "Caractéristique"],
    "Glide feel": ["Glidkänsla", "Glidfølelse", "Glidefølelse", "Liukutuntuma", "Gleitgefühl", "Sensation de glisse"],
    "Smooth": ["Mjukt", "Jevn", "Jævn", "Tasainen", "Geschmeidig", "Fluide"],
    "Moderate": ["Måttligt", "Moderat", "Moderat", "Kohtalainen", "Mäßig", "Modérée"],
    "Stops and turns": ["Stopp och svängar", "Stopp og svinger", "Stop og sving", "Pysähdykset ja käännökset", "Stopps und Kurven", "Arrêts et virages"],
    "Stable for most": ["Stabilt för de flesta", "Stabilt for de fleste", "Stabilt for de fleste", "Vakaa useimmille", "Für die meisten stabil", "Stable pour la plupart"],
    "Strong": ["Kraftigt", "Sterkt", "Kraftigt", "Voimakas", "Stark", "Forte"],
    "Leg fatigue": ["Trötthet i benen", "Slitne bein", "Træthed i benene", "Jalkojen väsyminen", "Ermüdung der Beine", "Fatigue des jambes"],
    "Lower": ["Lägre", "Lavere", "Lavere", "Vähäisempi", "Geringer", "Moindre"],
    "Higher": ["Högre", "Høyere", "Højere", "Suurempi", "Höher", "Plus élevée"],
    "Best for": ["Passar bäst för", "Passer best for", "Passer bedst til", "Sopii parhaiten", "Geeignet für", "Convient surtout à"],
    "Recreational, forwards, long shifts": ["Motionsspelare, forwards, långa byten", "Mosjonister, løpere, lange bytter", "Motionister, angribere, lange skift", "Harrastajat, hyökkääjät, pitkät vaihdot", "Freizeitspieler, Stürmer, lange Wechsel", "Loisir, attaquants, longues présences"],
    "Defense, hard ice, quick cuts": ["Backar, hård is, snabba riktningsförändringar", "Backer, hard is, raske retningsendringer", "Backer, hård is, hurtige retningsskift", "Puolustajat, kova jää, nopeat suunnanmuutokset", "Verteidiger, hartes Eis, schnelle Richtungswechsel", "Défenseurs, glace dure, changements de direction rapides"],
    "Switched when…": ["Byt när…", "Bytt når…", "Skift når…", "Vaihda, kun…", "Wechseln, wenn …", "Changer si…"],
    "Need more bite": ["Du behöver mer bett", "Du trenger mer grep", "Du har brug for mere greb", "Tarvitset enemmän pitoa", "Mehr Biss benötigt wird", "Vous avez besoin de plus d’accroche"],
    "Legs feel tired or sticky": ["Benen blir trötta eller skridskorna känns tröga", "Beina blir slitne eller skøytene føles trege", "Benene bliver trætte, eller skøjterne føles træge", "Jalat väsyvät tai luistimet eivät luista kunnolla", "Die Beine ermüden oder die Kufen greifen zu stark", "Les jambes fatiguent ou les patins accrochent trop"],
    "In depth": ["Fördjupning", "Fordypning", "I dybden", "Tarkemmin", "Im Detail", "En détail"],
    "5/8 inch sits right in the sweet spot for most players. It gives enough bite to stop and turn confidently, while providing enough glide that legs don't tire quickly. It is a good default choice for forwards and recreational players.": ["5/8 tum ligger mitt i ett bra område för de flesta spelare. Den ger tillräckligt med bett för säkra stopp och svängar och samtidigt tillräckligt med glid för att benen inte ska tröttna snabbt. Den är ett bra grundval för forwards och motionsspelare.", "5/8 tomme ligger i et godt område for de fleste spillere. Den gir nok grep til trygge stopp og svinger, samtidig som glidet hindrer at beina blir raskt slitne. Den er et godt utgangspunkt for løpere og mosjonister.", "5/8 tomme ligger i et godt område for de fleste spillere. Den giver nok greb til sikre stop og sving og samtidig nok glid til, at benene ikke hurtigt bliver trætte. Den er et godt udgangspunkt for angribere og motionister.", "5/8 tuumaa osuu useimmille pelaajille sopivalle alueelle. Se tarjoaa riittävästi pitoa varmoihin pysähdyksiin ja käännöksiin sekä riittävästi luistoa, jotta jalat eivät väsy nopeasti. Se on hyvä perusvalinta hyökkääjille ja harrastajille.", "5/8 Zoll liegt für die meisten Spieler in einem günstigen Bereich. Der Schliff bietet genug Biss für sichere Stopps und Kurven sowie genug Gleiten, damit die Beine nicht schnell ermüden. Er ist ein guter Ausgangspunkt für Stürmer und Freizeitspieler.", "Le 5/8 pouce se situe dans une plage adaptée à la plupart des joueurs. Il offre assez d’accroche pour arrêter et tourner avec assurance, tout en permettant de glisser sans fatiguer rapidement les jambes. C’est un bon choix de départ pour les attaquants et les joueurs de loisir."],
    "1/2 inch digs deeper into the ice, giving a more aggressive bite. This is popular with defensemen who need strong edges for pivoting and with players who skate on hard, fast ice where 5/8 can feel slippery.": ["1/2 tum skär djupare i isen och ger ett mer aggressivt bett. Det är populärt bland backar som behöver starkt kantgrepp vid vändningar och spelare på hård, snabb is där 5/8 kan kännas halt.", "1/2 tomme griper dypere i isen og gir mer aggressivt grep. Dette er populært blant backer som trenger sterke kanter ved vendinger og spillere på hard, rask is der 5/8 kan føles glatt.", "1/2 tomme griber dybere i isen og giver et mere aggressivt greb. Det er populært blandt backer, som har brug for stærke kanter ved vendinger, og spillere på hård, hurtig is, hvor 5/8 kan føles glat.", "1/2 tuuman ura pureutuu syvemmälle jäähän ja antaa voimakkaamman pidon. Se on suosittu puolustajien keskuudessa, jotka tarvitsevat vahvaa reunapitoa käännöksissä, sekä kovalla ja nopealla jäällä pelaavien keskuudessa, jos 5/8 tuntuu liukkaalta.", "1/2 Zoll greift tiefer ins Eis und bietet aggressiveren Biss. Das ist bei Verteidigern beliebt, die für Drehungen starke Kanten benötigen, und bei Spielern auf hartem, schnellem Eis, wo 5/8 rutschig wirken kann.", "Le 1/2 pouce mord plus profondément dans la glace et offre une accroche plus agressive. Il plaît aux défenseurs qui ont besoin de carres solides pour pivoter et aux joueurs sur glace dure et rapide, où le 5/8 peut sembler glissant."],
    "Move from 5/8 to 1/2 if you are sliding out during stops and turns. Move from 1/2 to 5/8 if your legs feel tired or the skates feel too aggressive. Only change one variable at a time and always tell your sharpener the direction you want.": ["Byt från 5/8 till 1/2 om skridskorna släpper vid stopp och svängar. Byt från 1/2 till 5/8 om benen blir trötta eller skridskorna känns för aggressiva. Ändra bara en sak i taget och berätta alltid för sliparen vilken förändring du vill ha.", "Bytt fra 5/8 til 1/2 hvis skøytene glipper i stopp og svinger. Bytt fra 1/2 til 5/8 hvis beina blir slitne eller skøytene føles for aggressive. Endre bare én ting om gangen og fortell alltid sliperen hvilken endring du ønsker.", "Skift fra 5/8 til 1/2, hvis skøjterne skrider ved stop og sving. Skift fra 1/2 til 5/8, hvis benene bliver trætte, eller skøjterne føles for aggressive. Ændr kun én ting ad gangen, og fortæl altid sliberen, hvilken ændring du ønsker.", "Vaihda 5/8:sta 1/2:een, jos luistimet lipsuvat pysähdyksissä ja käännöksissä. Vaihda 1/2:sta 5/8:aan, jos jalat väsyvät tai luistimet tuntuvat liian purevilta. Muuta vain yhtä asiaa kerrallaan ja kerro teroittajalle, mihin suuntaan haluat muutoksen.", "Wechsle von 5/8 auf 1/2, wenn du beim Stoppen und in Kurven wegrutschst. Wechsle von 1/2 auf 5/8, wenn die Beine ermüden oder sich die Kufen zu aggressiv anfühlen. Ändere nur eine Sache auf einmal und sage dem Schleifer, welche Änderung du möchtest.", "Passez de 5/8 à 1/2 si vos patins dérapent dans les arrêts et les virages. Passez de 1/2 à 5/8 si vos jambes fatiguent ou si les patins accrochent trop. Ne changez qu’une chose à la fois et indiquez toujours à l’affûteur le changement souhaité."],
    "See the full sharpening guide →": ["Se hela slipguiden →", "Se hele slipeguiden →", "Se hele slibeguiden →", "Katso koko teroitusopas →", "Den vollständigen Schliff-Ratgeber ansehen →", "Voir le guide complet d’affûtage →"],
    "Skate care": ["Skridskovård", "Skøytevedlikehold", "Skøjtepleje", "Luistinten hoito", "Schlittschuhpflege", "Entretien des patins"],
    "Check your hollow": ["Kontrollera din skålradie", "Kontroller hulningen", "Kontrollér din sliberadius", "Tarkista teroitusura", "Hohlschliff prüfen", "Vérifiez votre creux"],
    "Keep a honing stone and edge guards between sharpenings to maintain edge quality.": ["Använd en brynsten och skenskydd mellan slipningarna för att bevara skärens kvalitet.", "Bruk brynestein og skøytebeskyttere mellom slipinger for å bevare kantene.", "Brug en slibesten og klingebeskyttere mellem slibningerne for at bevare kanterne.", "Käytä hiomakiveä ja teräsuojia teroitusten välillä reunojen kunnon säilyttämiseksi.", "Nutze zwischen den Schliffen einen Abziehstein und Kufenschoner, um die Kanten zu erhalten.", "Utilisez une pierre à ébavurer et des protège-lames entre les affûtages pour préserver les carres."],
    "Which hollow stops faster?": ["Vilken skålradie ger snabbast stopp?", "Hvilken hulning stopper raskest?", "Hvilken sliberadius stopper hurtigst?", "Millä uralla pysähtyy nopeimmin?", "Mit welchem Hohlschliff stoppt man schneller?", "Quel creux permet de s’arrêter plus vite ?"],
    "1/2 inch gives more bite, so it tends to stop faster and hold an edge better in hard turns. 5/8 inch provides more glide and a smoother feel.": ["1/2 tum ger mer bett och tenderar därför att ge snabbare stopp och bättre kantgrepp i skarpa svängar. 5/8 tum ger mer glid och en mjukare känsla.", "1/2 tomme gir mer grep og har derfor en tendens til å stoppe raskere og holde kanten bedre i skarpe svinger. 5/8 tomme gir mer glid og en jevnere følelse.", "1/2 tomme giver mere greb og har derfor tendens til at stoppe hurtigere og holde kanten bedre i skarpe sving. 5/8 tomme giver mere glid og en mere jævn følelse.", "1/2 tuumaa antaa enemmän pitoa ja voi siksi pysähtyä nopeammin ja pitää reunan paremmin jyrkissä käännöksissä. 5/8 tuumaa antaa enemmän luistoa ja tasaisemman tuntuman.", "1/2 Zoll bietet mehr Biss und ermöglicht daher tendenziell schnellere Stopps und besseren Kantenhalt in engen Kurven. 5/8 Zoll bietet mehr Gleiten und ein geschmeidigeres Gefühl.", "Le 1/2 pouce offre plus d’accroche et tend donc à permettre des arrêts plus rapides et une meilleure tenue des carres dans les virages serrés. Le 5/8 offre plus de glisse et une sensation plus douce."],
    "Is 5/8 or 1/2 better for beginners?": ["Är 5/8 eller 1/2 bäst för nybörjare?", "Er 5/8 eller 1/2 best for nybegynnere?", "Er 5/8 eller 1/2 bedst for begyndere?", "Onko 5/8 vai 1/2 parempi aloittelijoille?", "Ist 5/8 oder 1/2 für Anfänger besser?", "Le 5/8 ou le 1/2 convient-il mieux aux débutants ?"],
    "Can I alternate between 5/8 and 1/2?": ["Kan jag växla mellan 5/8 och 1/2?", "Kan jeg veksle mellom 5/8 og 1/2?", "Kan jeg skifte mellem 5/8 og 1/2?", "Voinko vaihdella 5/8:n ja 1/2:n välillä?", "Kann ich zwischen 5/8 und 1/2 wechseln?", "Puis-je alterner entre 5/8 et 1/2 ?"],
    "Yes. Many players alternate based on ice conditions and position. Tell your sharpener exactly what you last used so the change is intentional.": ["Ja. Många spelare växlar beroende på isförhållanden och position. Berätta exakt för sliparen vad du använde senast så att förändringen blir avsiktlig.", "Ja. Mange spillere veksler etter isforhold og posisjon. Fortell sliperen nøyaktig hva du brukte sist, slik at endringen blir bevisst.", "Ja. Mange spillere skifter efter isforhold og position. Fortæl sliberen præcis, hvad du brugte sidst, så ændringen bliver bevidst.", "Kyllä. Monet pelaajat vaihtelevat uraa jääolosuhteiden ja pelipaikan mukaan. Kerro teroittajalle tarkasti, mitä käytit viimeksi, jotta muutos on tarkoituksellinen.", "Ja. Viele Spieler wechseln je nach Eisbedingungen und Position. Sage dem Schleifer genau, was du zuletzt verwendet hast, damit die Änderung bewusst erfolgt.", "Oui. Beaucoup de joueurs alternent selon l’état de la glace et leur poste. Indiquez précisément à l’affûteur votre dernier réglage pour que le changement soit volontaire."],
    "Hockey stick guide": ["Guide till hockeyklubbor", "Guide til hockeykøller", "Guide til hockeystave", "Jääkiekkomailaopas", "Eishockeyschläger-Ratgeber", "Guide des crosses de hockey"],
    "Best Hockey Stick Flex by Weight": ["Hockeyklubbans flex efter spelarens vikt", "Beste kølleflex etter vekt", "Bedste stavflex efter vægt", "Sopiva mailan flex painon mukaan", "Hockeyschläger-Flex nach Körpergewicht", "Flex de crosse selon le poids du joueur"],
    "Senior recreational": ["Motionsspelare", "Senior mosjon", "Senior motion", "Seniori harraste", "Freizeitspieler", "Joueur loisir"],
    "Senior competitive": ["Tävlingsspelare", "Senior konkurranse", "Senior konkurrence", "Seniori kilpa", "Wettkampfspieler", "Joueur compétitif"],
    "Senior / elite": ["Elitspelare", "Senior / elite", "Senior / elite", "Seniori / huippu", "Elite-Spieler", "Joueur élite"],
    "Use body weight as a starting point, then adjust for height, skill and shooting style.": ["Utgå från kroppsvikten och justera sedan efter längd, skicklighet och skottstil.", "Ta utgangspunkt i kroppsvekten, og juster deretter for høyde, ferdigheter og skuddstil.", "Tag udgangspunkt i kropsvægten, og justér efter højde, niveau og skudstil.", "Aloita painosta ja huomioi sitten pituus, taitotaso ja laukaisutyyli.", "Nimm das Körpergewicht als Ausgangspunkt und berücksichtige dann Größe, Können und Schussstil.", "Partez du poids corporel, puis ajustez selon la taille, le niveau et le style de tir."],
    "Player weight can provide a rough starting reference, but it should not be used as a fixed flex rule. Younger players often need a softer flex, while a strong power shooter may prefer a stiffer shaft. Age, strength, confidence and final stick length matter as much as raw weight.": ["Spelarens vikt ger en ungefärlig startpunkt men bör inte användas som en fast flexregel. Yngre spelare behöver ofta mjukare flex, medan en stark kraftskytt kan föredra ett styvare skaft. Ålder, styrka, trygghet och slutlig klubblängd spelar lika stor roll som vikten.", "Spillerens vekt gir et omtrentlig utgangspunkt, men bør ikke brukes som en fast flexregel. Yngre spillere trenger ofte mykere flex, mens en sterk kraftskytter kan foretrekke et stivere skaft. Alder, styrke, trygghet og endelig køllelengde er like viktige som vekten.", "Spillerens vægt giver et omtrentligt udgangspunkt, men bør ikke bruges som en fast flexregel. Yngre spillere har ofte brug for blødere flex, mens en stærk kraftskytte kan foretrække et stivere skaft. Alder, styrke, sikkerhed og endelig stavlængde er lige så vigtige som vægten.", "Pelaajan paino antaa karkean lähtökohdan, mutta sitä ei pidä käyttää kiinteänä flexsääntönä. Nuoret tarvitsevat usein pehmeämmän flexin, kun taas voimakas laukoja voi suosia jäykempää vartta. Ikä, voima, varmuus ja mailan lopullinen pituus ovat yhtä tärkeitä kuin paino.", "Das Spielergewicht bietet einen groben Ausgangspunkt, ist aber keine feste Flexregel. Jüngere Spieler benötigen oft einen weicheren Flex, während kräftige Schützen einen steiferen Schaft bevorzugen können. Alter, Kraft, Sicherheit und endgültige Schlägerlänge sind ebenso wichtig wie das Gewicht.", "Le poids du joueur donne un repère approximatif, mais ne constitue pas une règle fixe. Les jeunes joueurs ont souvent besoin d’un flex plus souple, tandis qu’un tireur puissant peut préférer un manche plus rigide. L’âge, la force, l’assurance et la longueur finale comptent autant que le poids."],
    "Use the hockey stick flex calculator →": ["Använd flexkalkylatorn för hockeyklubbor →", "Bruk flexkalkulatoren for hockeykøller →", "Brug flexberegneren til hockeystave →", "Käytä jääkiekkomailan flexlaskuria →", "Flexrechner für Eishockeyschläger nutzen →", "Utiliser le calculateur de flex de crosse →"],
    "Use these ranges as a broad starting point. The player's strength, stance and final stick length can shift the best choice.": ["Använd intervallen som en ungefärlig startpunkt. Spelarens styrka, ställning och slutliga klubblängd kan påverka vilket val som passar bäst.", "Bruk områdene som et omtrentlig utgangspunkt. Spillerens styrke, stilling og endelige køllelengde kan påvirke hva som passer best.", "Brug intervallerne som et omtrentligt udgangspunkt. Spillerens styrke, stilling og endelige stavlængde kan påvirke det bedste valg.", "Käytä alueita suuntaa antavana lähtökohtana. Pelaajan voima, peliasento ja mailan lopullinen pituus voivat vaikuttaa parhaaseen valintaan.", "Nutze die Bereiche als groben Ausgangspunkt. Kraft, Haltung und endgültige Schlägerlänge können die beste Wahl beeinflussen.", "Utilisez ces plages comme point de départ indicatif. La force, la posture et la longueur finale de la crosse peuvent modifier le meilleur choix."],
    "Starting flex": ["Startflex", "Startflex", "Startflex", "Lähtöflex", "Flex-Ausgangspunkt", "Flex de départ"],
    "Common range": ["Vanligt intervall", "Vanlig område", "Typisk interval", "Tavallinen alue", "Üblicher Bereich", "Plage courante"],
    "Fine-tuning": ["Finjustering", "Finjustering", "Finjustering", "Hienosäätö", "Feinabstimmung", "Ajustement"],
    "quick-release players prefer a softer flex; power shooters may prefer stiffer.": ["spelare med snabb skottutlösning föredrar mjukare flex; kraftskyttar kan föredra styvare.", "spillere med rask skuddavvikling foretrekker mykere flex; kraftskyttere kan foretrekke stivere.", "spillere med hurtig skudafvikling foretrækker blødere flex; kraftskytter kan foretrække stivere.", "nopeasti laukaisevat suosivat pehmeämpää flexiä; voimalla laukovat voivat suosia jäykempää.", "Spieler mit schneller Schussauslösung bevorzugen weicheren Flex; Kraftschützen möglicherweise steiferen.", "les joueurs au déclenchement rapide préfèrent un flex plus souple ; les tireurs puissants peuvent le préférer plus rigide."],
    "cutting shorter makes it feel stiffer by ~5–10 per inch.": ["kapning gör att klubban känns cirka 5–10 flexenheter styvare per tum.", "kapping gjør at køllen føles omtrent 5–10 flexpoeng stivere per tomme.", "afkortning får staven til at føles cirka 5–10 flexpoint stivere pr. tomme.", "lyhentäminen tekee mailasta noin 5–10 flexpistettä jäykemmän jokaista tuumaa kohti.", "Kürzen lässt den Schläger pro Zoll etwa 5–10 Flexpunkte steifer wirken.", "chaque pouce coupé augmente le flex ressenti d’environ 5 à 10 points."],
    "younger players almost always need a softer flex than weight alone suggests.": ["yngre spelare behöver nästan alltid mjukare flex än vikten ensam antyder.", "yngre spillere trenger nesten alltid mykere flex enn vekten alene antyder.", "yngre spillere har næsten altid brug for blødere flex end vægten alene antyder.", "nuoret tarvitsevat lähes aina pehmeämmän flexin kuin pelkkä paino antaisi olettaa.", "jüngere Spieler benötigen fast immer weicheren Flex, als das Gewicht allein nahelegt.", "les jeunes joueurs ont presque toujours besoin d’un flex plus souple que ne le suggère leur poids seul."],
    "Read the youth sizing guide →": ["Läs storleksguiden för unga →", "Les størrelsesguiden for unge →", "Læs størrelsesguiden til unge →", "Lue nuorten koko-opas →", "Größenratgeber für junge Spieler lesen →", "Lire le guide des tailles pour jeunes →"],
    "Read the skate sharpening guide →": ["Läs guiden för skridskoslipning →", "Les guiden til skøytesliping →", "Læs guiden til skøjteslibning →", "Lue luistinten teroitusopas →", "Lies den Leitfaden zum Schlittschuhschliff →", "Lire le guide d’affûtage des patins →"],
    "Use your estimate to filter youth, junior and senior sticks.": ["Använd din uppskattning för att filtrera klubbor i storlekarna youth, junior och senior.", "Bruk anslaget til å filtrere køller i størrelsene youth, junior og senior.", "Brug dit estimat til at filtrere stave i størrelserne youth, junior og senior.", "Suodata youth-, junior- ja senior-mailoja arviosi perusteella.", "Filtere Youth-, Junior- und Senior-Schläger anhand deiner Schätzung.", "Utilisez votre estimation pour filtrer les crosses youth, junior et senior."],
    "Does cutting my stick change the flex?": ["Ändras flexen om jag kapar klubban?", "Endres flexen hvis jeg kapper køllen?", "Ændrer flexen sig, hvis jeg afkorter staven?", "Muuttuuko flex, jos katkaisen mailaa?", "Verändert das Kürzen den Flex meines Schlägers?", "Couper ma crosse modifie-t-il son flex ?"],
    "Yes. Every inch you cut makes the stick feel noticeably stiffer. Finalize your length before choosing a flex.": ["Ja. Varje tum du kapar gör att klubban känns märkbart styvare. Bestäm längden innan du väljer flex.", "Ja. Hver tomme du kapper, gjør at køllen føles merkbart stivere. Bestem lengden før du velger flex.", "Ja. Hver tomme, du afkorter, får staven til at føles mærkbart stivere. Fastlæg længden, før du vælger flex.", "Kyllä. Jokainen katkaistu tuuma saa mailan tuntumaan selvästi jäykemmältä. Päätä pituus ennen flexin valintaa.", "Ja. Jeder gekürzte Zoll lässt den Schläger merklich steifer wirken. Lege die Länge fest, bevor du den Flex wählst.", "Oui. Chaque pouce coupé rend la crosse sensiblement plus rigide. Déterminez la longueur avant de choisir le flex."],
    "Hockey stick flex adjustment diagram based on weight strength playing style and final stick length": ["Diagram som visar hur vikt, styrka, spelstil och slutlig klubblängd påverkar klubbflexen", "Diagram som viser hvordan vekt, styrke, spillestil og endelig køllelengde påvirker kølleflexen", "Diagram der viser hvordan vægt, styrke, spillestil og endelig stavlængde påvirker stavflex", "Kaavio mailan flexin säätämisestä painon, voiman, pelityylin ja lopullisen pituuden perusteella", "Diagramm zur Anpassung des Schläger-Flex anhand von Gewicht, Kraft, Spielstil und endgültiger Länge", "Diagramme d’ajustement du flex selon le poids, la force, le style de jeu et la longueur finale"],
    "Hockey Stick Flex by Weight Adjustment Factors": ["Faktorer som justerar klubbflexen utifrån vikt", "Faktorer som justerer kølleflexen ut fra vekt", "Faktorer der justerer stavflex ud fra vægt", "Painoon perustuvan mailaflexin säätötekijät", "Faktoren zur Anpassung des Schläger-Flex anhand des Gewichts", "Facteurs d’ajustement du flex de crosse selon le poids"],
    "Quick reference": ["Snabbreferens", "Hurtigreferanse", "Hurtig reference", "Pikaopas", "Schnellübersicht", "Référence rapide"],
    "Skate sharpening guide": ["Guide till skridskoslipning", "Guide til skøytesliping", "Guide til skøjteslibning", "Luistinten teroitusopas", "Ratgeber zum Schlittschuhschliff", "Guide d’affûtage des patins"],
    "Start with a balanced hollow, then adjust one step at a time as your skating improves.": ["Börja med en balanserad skålradie och justera sedan ett steg i taget när din åkning utvecklas.", "Start med en balansert hulning, og juster deretter ett trinn om gangen etter hvert som du utvikler deg på skøyter.", "Begynd med en afbalanceret sliberadius, og justér ét trin ad gangen, efterhånden som dit skøjteløb udvikler sig.", "Aloita tasapainoisesta teroitusurasta ja säädä sitä yksi askel kerrallaan luistelutaitosi kehittyessä.", "Beginne mit einem ausgewogenen Hohlschliff und passe ihn mit zunehmendem Können jeweils um eine Stufe an.", "Commencez par un creux équilibré, puis ajustez-le progressivement à mesure que votre patinage s’améliore."],
    "A 5/8 inch (16 mm) hollow balances grip and glide for many new and recreational players. Choose 1/2 inch for more bite or 3/4 inch for easier glide, and tell your sharpener what you felt on the ice.": ["En skålradie på 5/8 tum (16 mm) ger många nybörjare och motionsspelare en balans mellan grepp och glid. Välj 1/2 tum för mer bett eller 3/4 tum för lättare glid, och berätta för sliparen hur det kändes på isen.", "En hulning på 5/8 tomme (16 mm) gir mange nybegynnere og mosjonister en balanse mellom grep og glid. Velg 1/2 tomme for mer bitt eller 3/4 tomme for lettere glid, og fortell sliperen hva du opplevde på isen.", "En sliberadius på 5/8 tomme (16 mm) giver mange nye spillere og motionsspillere en balance mellem greb og glid. Vælg 1/2 tomme for mere bid eller 3/4 tomme for lettere glid, og fortæl sliberen, hvordan det føltes på isen.", "5/8 tuuman (16 mm) teroitusura tasapainottaa pitoa ja luistoa monille aloittelijoille ja harrastajille. Valitse 1/2 tuumaa, jos haluat enemmän pitoa, tai 3/4 tuumaa helpompaan luistoon, ja kerro teroittajalle tuntemuksistasi jäällä.", "Ein Hohlschliff von 5/8 Zoll (16 mm) bietet vielen Anfängern und Freizeitspielern ein Gleichgewicht aus Grip und Gleiten. Wähle 1/2 Zoll für mehr Biss oder 3/4 Zoll für leichteres Gleiten und schildere dem Schleifer dein Gefühl auf dem Eis.", "Un creux de 5/8 pouce (16 mm) équilibre l’accroche et la glisse pour beaucoup de débutants et de joueurs de loisir. Choisissez 1/2 pouce pour plus d’accroche ou 3/4 pouce pour glisser plus facilement, et décrivez vos sensations sur la glace à l’affûteur."],
    "Find your starting hollow →": ["Hitta din startskålradie →", "Finn din starthulning →", "Find din startsliberadius →", "Etsi lähtöurasi →", "Ausgangs-Hohlschliff finden →", "Trouver votre creux de départ →"],
    "A guide to how each common hollow feels when you are still developing confidence and edge control.": ["En guide till hur vanliga skålradier kan kännas när du fortfarande utvecklar trygghet och kantkontroll.", "En guide til hvordan vanlige hulninger kan føles mens du fortsatt utvikler trygghet og kantkontroll.", "En guide til, hvordan almindelige sliberadier kan føles, mens du stadig udvikler sikkerhed og kantkontrol.", "Opas tavallisten teroitusurien tuntumaan, kun kehität vielä varmuutta ja terien hallintaa.", "Ein Überblick, wie sich gängige Hohlschliffe anfühlen, während du noch Sicherheit und Kantenkontrolle entwickelst.", "Un aperçu des sensations offertes par les creux courants lorsque vous développez encore votre assurance et le contrôle des carres."],
    "Grip level": ["Greppnivå", "Grepnivå", "Grebsniveau", "Pidon määrä", "Gripniveau", "Niveau d’accroche"],
    "Glide level": ["Glidnivå", "Glidnivå", "Glidniveau", "Luiston määrä", "Gleitniveau", "Niveau de glisse"],
    "Best for beginners?": ["Passar nybörjare?", "Passer for nybegynnere?", "Egnet til begyndere?", "Sopiiko aloittelijalle?", "Für Anfänger geeignet?", "Adapté aux débutants ?"],
    "Maximum": ["Maximalt", "Maksimalt", "Maksimalt", "Suurin", "Maximal", "Maximum"],
    "High": ["Högt", "Høyt", "Højt", "Suuri", "Hoch", "Élevé"],
    "Medium": ["Medel", "Middels", "Middel", "Keskitaso", "Mittel", "Moyen"],
    "Medium-low": ["Medel–lågt", "Middels–lavt", "Middel–lavt", "Keskitasoa pienempi", "Mittel–niedrig", "Moyen à faible"],
    "Low": ["Lågt", "Lavt", "Lavt", "Pieni", "Niedrig", "Faible"],
    "Too aggressive; avoid unless you know you need strong bite": ["För aggressiv; undvik den om du inte vet att du behöver kraftigt bett", "For aggressiv; unngå den med mindre du vet at du trenger kraftig bitt", "For aggressiv; undgå den, medmindre du ved, at du har brug for kraftigt bid", "Liian aggressiivinen; vältä, ellet tiedä tarvitsevasi voimakasta pitoa", "Zu aggressiv; nur wählen, wenn du sicher starken Biss brauchst", "Trop agressif ; à éviter sauf si vous savez avoir besoin d’une forte accroche"],
    "Good if you struggle with slipping on stops": ["Bra om du har svårt med att skridskorna släpper vid stopp", "Bra hvis du sliter med at skøytene glipper ved stopp", "God hvis skøjterne skrider ved opbremsninger", "Hyvä, jos luistimet lipsuvat pysähdyksissä", "Gut, wenn du beim Stoppen häufig wegrutschst", "Utile si vous dérapez lors des arrêts"],
    "Best starting point for most new players": ["Bästa startpunkten för de flesta nya spelare", "Beste startpunkt for de fleste nye spillere", "Bedste udgangspunkt for de fleste nye spillere", "Paras lähtökohta useimmille uusille pelaajille", "Bester Ausgangspunkt für die meisten neuen Spieler", "Meilleur point de départ pour la plupart des nouveaux joueurs"],
    "Better for confident skaters who want easier speed": ["Bättre för säkra åkare som vill få upp farten lättare", "Bedre for trygge løpere som vil oppnå fart lettere", "Bedre for sikre løbere, der vil opnå fart lettere", "Sopii paremmin varmoille luistelijoille, jotka haluavat saavuttaa vauhdin helpommin", "Besser für sichere Läufer, die leichter Tempo aufbauen möchten", "Mieux adapté aux patineurs sûrs d’eux qui veulent prendre de la vitesse plus facilement"],
    "Not for beginners; needs confident edge control": ["Inte för nybörjare; kräver säker kantkontroll", "Ikke for nybegynnere; krever sikker kantkontroll", "Ikke for begyndere; kræver sikker kantkontrol", "Ei aloittelijoille; vaatii varmaa terien hallintaa", "Nicht für Anfänger; erfordert sichere Kantenkontrolle", "Pas pour les débutants ; nécessite un bon contrôle des carres"],
    "If your skates slip during stops or turns, try a smaller hollow for more bite. If your legs feel tired, your skates feel stuck to the ice or you want easier speed, try a larger hollow for more glide. Change one variable at a time and always tell your sharpener what you felt.": ["Om skridskorna släpper i stopp eller svängar kan du prova en mindre skålradie för mer bett. Om benen känns trötta, skridskorna känns fast i isen eller du vill få upp farten lättare kan du prova en större skålradie för mer glid. Ändra en sak i taget och berätta alltid för sliparen hur det kändes.", "Hvis skøytene glipper i stopp eller svinger, prøv en mindre hulning for mer bitt. Hvis beina blir slitne, skøytene føles fast i isen eller du vil oppnå fart lettere, prøv en større hulning for mer glid. Endre én ting om gangen og fortell alltid sliperen hva du opplevde.", "Hvis skøjterne skrider ved stop eller i sving, kan du prøve en mindre sliberadius for mere bid. Hvis benene føles trætte, skøjterne sidder fast i isen, eller du ønsker lettere fart, kan du prøve en større radius for mere glid. Ændr én ting ad gangen, og fortæl altid sliberen, hvordan det føltes.", "Jos luistimet lipsuvat pysähdyksissä tai käännöksissä, kokeile pienempää uraa lisäpitoa varten. Jos jalat väsyvät, luistimet tuntuvat tarttuvan jäähän tai haluat saavuttaa vauhdin helpommin, kokeile suurempaa uraa paremman luiston saamiseksi. Muuta yhtä asiaa kerrallaan ja kerro aina teroittajalle tuntemuksistasi.", "Rutschen deine Schlittschuhe beim Stoppen oder in Kurven weg, probiere für mehr Biss einen kleineren Hohlschliff. Werden deine Beine müde, fühlen sich die Kufen am Eis festgeklebt an oder möchtest du leichter Tempo aufbauen, teste für mehr Gleiten einen größeren Radius. Ändere jeweils nur eine Sache und schildere dem Schleifer dein Gefühl.", "Si vos patins dérapent dans les arrêts ou les virages, essayez un rayon plus petit pour plus d’accroche. Si vos jambes fatiguent, si les patins semblent collés à la glace ou si vous voulez prendre de la vitesse plus facilement, essayez un rayon plus grand pour plus de glisse. Ne changez qu’une chose à la fois et décrivez toujours vos sensations à l’affûteur."],
    "Start at 5/8 inch": ["Börja med 5/8 tum", "Start med 5/8 tomme", "Begynd med 5/8 tomme", "Aloita arvosta 5/8 tuumaa", "Beginne mit 5/8 Zoll", "Commencez à 5/8 pouce"],
    "unless you know you need extra grip.": ["om du inte vet att du behöver extra grepp.", "med mindre du vet at du trenger ekstra grep.", "medmindre du ved, at du har brug for ekstra greb.", "ellet tiedä tarvitsevasi lisäpitoa.", "sofern du nicht weißt, dass du mehr Grip brauchst.", "sauf si vous savez avoir besoin de plus d’accroche."],
    "Skate for 10–15 minutes": ["Åk i 10–15 minuter", "Gå på skøyter i 10–15 minutter", "Løb på skøjter i 10–15 minutter", "Luistele 10–15 minuuttia", "Laufe 10–15 Minuten", "Patinez pendant 10 à 15 minutes"],
    "and notice stops, turns and forward stride.": ["och känn efter vid stopp, svängar och skär framåt.", "og kjenn etter ved stopp, svinger og fraspark fremover.", "og mærk efter ved stop, sving og fremadgående skøjtetag.", "ja tarkkaile pysähdyksiä, käännöksiä ja eteenpäin luistelua.", "und achte auf Stopps, Kurven und Vorwärtsschritte.", "et observez les arrêts, les virages et la poussée vers l’avant."],
    "If you slip:": ["Om du slinter:", "Hvis du glipper:", "Hvis du skrider:", "Jos luistimet lipsuvat:", "Wenn du wegrutschst:", "Si vous dérapez :"],
    "move to 1/2 inch for more bite.": ["prova 1/2 tum för mer bett.", "prøv 1/2 tomme for mer bitt.", "prøv 1/2 tomme for mere bid.", "kokeile 1/2 tuumaa lisäpitoa varten.", "wechsle für mehr Biss zu 1/2 Zoll.", "passez à 1/2 pouce pour plus d’accroche."],
    "If it feels sticky:": ["Om det känns trögt:", "Hvis det føles tregt:", "Hvis det føles trægt:", "Jos luisto tuntuu tahmealta:", "Wenn das Eis sich zäh anfühlt:", "Si la glace semble lente :"],
    "try 3/4 inch for more glide.": ["prova 3/4 tum för mer glid.", "prøv 3/4 tomme for mer glid.", "prøv 3/4 tomme for mere glid.", "kokeile 3/4 tuumaa paremman luiston saamiseksi.", "probiere 3/4 Zoll für mehr Gleiten.", "essayez 3/4 pouce pour plus de glisse."],
    "Wait for 3+ sessions": ["Vänta minst tre pass", "Vent minst tre økter", "Vent mindst tre træninger", "Odota vähintään kolme harjoituskertaa", "Warte mindestens drei Einheiten", "Attendez au moins trois séances"],
    "before making another change.": ["innan du ändrar igen.", "før du gjør en ny endring.", "før du ændrer noget igen.", "ennen seuraavaa muutosta.", "bevor du erneut etwas änderst.", "avant de faire un autre changement."],
    "Compare every common hollow →": ["Jämför vanliga skålradier →", "Sammenlign vanlige hulninger →", "Sammenlign almindelige sliberadier →", "Vertaa tavallisia teroitusuria →", "Gängige Hohlschliffe vergleichen →", "Comparer les creux courants →"],
    "What hollow should a beginner use?": ["Vilken skålradie ska en nybörjare använda?", "Hvilken hulning bør en nybegynner bruke?", "Hvilken sliberadius bør en begynder bruge?", "Mitä teroitusuraa aloittelijan kannattaa käyttää?", "Welchen Hohlschliff sollte ein Anfänger wählen?", "Quel creux un débutant devrait-il utiliser ?"],
    "5/8 inch (16 mm) is the most common starting point for beginners because it balances grip and glide. If you struggle with slipping on stops, try 1/2 inch. If the ice feels sticky and tiring, try 3/4 inch.": ["5/8 tum (16 mm) är den vanligaste startpunkten för nybörjare eftersom den balanserar grepp och glid. Om skridskorna släpper vid stopp kan du prova 1/2 tum. Om isen känns trög och åkningen tröttande kan du prova 3/4 tum.", "5/8 tomme (16 mm) er det vanligste startpunktet for nybegynnere fordi det balanserer grep og glid. Hvis skøytene glipper ved stopp, prøv 1/2 tomme. Hvis isen føles treg og slitsom, prøv 3/4 tomme.", "5/8 tomme (16 mm) er det mest almindelige udgangspunkt for begyndere, fordi det balancerer greb og glid. Hvis skøjterne skrider ved stop, kan du prøve 1/2 tomme. Hvis isen føles træg og trættende, kan du prøve 3/4 tomme.", "5/8 tuumaa (16 mm) on yleisin lähtökohta aloittelijoille, koska se tasapainottaa pitoa ja luistoa. Jos luistimet lipsuvat pysähdyksissä, kokeile 1/2 tuumaa. Jos jää tuntuu tahmealta ja luistelu raskaalta, kokeile 3/4 tuumaa.", "5/8 Zoll (16 mm) ist der häufigste Ausgangspunkt für Anfänger, weil er Grip und Gleiten ausbalanciert. Rutschst du beim Stoppen weg, probiere 1/2 Zoll. Wenn sich das Eis zäh anfühlt und das Laufen viel Kraft kostet, teste 3/4 Zoll.", "5/8 pouce (16 mm) est le point de départ le plus courant pour les débutants car il équilibre accroche et glisse. Si vous dérapez aux arrêts, essayez 1/2 pouce. Si la glace paraît lente et que le patinage devient fatigant, essayez 3/4 pouce."],
    "Is 1/2 or 5/8 better for beginners?": ["Är 1/2 eller 5/8 bäst för nybörjare?", "Er 1/2 eller 5/8 best for nybegynnere?", "Er 1/2 eller 5/8 bedst for begyndere?", "Onko 1/2 vai 5/8 parempi aloittelijoille?", "Ist 1/2 oder 5/8 für Anfänger besser?", "Le 1/2 ou le 5/8 est-il préférable pour les débutants ?"],
    "5/8 inch is generally better for beginners because it is more forgiving. The extra glide and lower leg fatigue make it easier to focus on technique rather than fighting aggressive edges.": ["5/8 tum är i allmänhet bättre för nybörjare eftersom den är mer förlåtande. Det extra glidet och den mindre belastningen på benen gör det lättare att fokusera på tekniken i stället för att kämpa med aggressiva kanter.", "5/8 tomme er vanligvis bedre for nybegynnere fordi den er mer tilgivende. Mer glid og mindre slitne bein gjør det lettere å fokusere på teknikk fremfor å kjempe med aggressive kanter.", "5/8 tomme er generelt bedre for begyndere, fordi den er mere tilgivende. Det ekstra glid og mindre trætte ben gør det lettere at fokusere på teknikken frem for at kæmpe med aggressive kanter.", "5/8 tuumaa on yleensä parempi aloittelijoille, koska se on armollisempi. Lisäluisto ja jalkojen vähäisempi väsyminen helpottavat tekniikkaan keskittymistä aggressiivisten terien kanssa kamppailun sijaan.", "5/8 Zoll ist für Anfänger im Allgemeinen besser, weil der Schliff mehr verzeiht. Das zusätzliche Gleiten und die geringere Beinermüdung erleichtern es, sich auf die Technik statt auf aggressive Kanten zu konzentrieren.", "Le 5/8 pouce convient généralement mieux aux débutants car il est plus tolérant. La glisse supplémentaire et la moindre fatigue des jambes permettent de se concentrer sur la technique plutôt que de lutter contre des carres agressives."],
    "Can I go too shallow?": ["Kan skålradien bli för grund?", "Kan hulningen bli for grunn?", "Kan slibningen blive for flad?", "Voiko ura olla liian matala?", "Kann der Hohlschliff zu flach sein?", "Le creux peut-il être trop peu profond ?"],
    "Yes. A very shallow hollow like 7/8 inch can make it hard to dig in for stops and sharp turns. Only try 3/4 or 7/8 once you are comfortable with edge control at 5/8.": ["Ja. En mycket grund skål, som 7/8 tum, kan göra det svårt att få grepp vid stopp och snäva svängar. Prova 3/4 eller 7/8 först när du känner dig trygg med kantkontrollen på 5/8.", "Ja. En svært grunn hulning som 7/8 tomme kan gjøre det vanskelig å få feste ved stopp og skarpe svinger. Prøv først 3/4 eller 7/8 når du er trygg på kantkontrollen med 5/8.", "Ja. En meget flad slibning som 7/8 tomme kan gøre det svært at få greb ved stop og skarpe sving. Prøv først 3/4 eller 7/8, når du er tryg ved kantkontrollen med 5/8.", "Kyllä. Hyvin matala ura, kuten 7/8 tuumaa, voi vaikeuttaa pidon saamista pysähdyksissä ja tiukoissa käännöksissä. Kokeile 3/4- tai 7/8-uraa vasta, kun terien hallinta tuntuu varmalta 5/8-uralla.", "Ja. Ein sehr flacher Hohlschliff wie 7/8 Zoll kann es erschweren, bei Stopps und engen Kurven Halt zu finden. Teste 3/4 oder 7/8 erst, wenn du deine Kanten mit 5/8 sicher kontrollierst.", "Oui. Un creux très peu profond comme 7/8 pouce peut rendre l’accroche difficile lors des arrêts et des virages serrés. N’essayez le 3/4 ou le 7/8 qu’une fois à l’aise avec le contrôle des carres en 5/8."],
    "Weight chart": ["Vikttabell", "Vekttabell", "Vægttabel", "Painotaulukko", "Gewichtstabelle", "Tableau des poids"],
    "Bauer chart": ["Bauer-tabell", "Bauer-tabell", "Bauer-tabel", "Bauer-taulukko", "Bauer-Tabelle", "Tableau Bauer"],
    "CCM chart": ["CCM-tabell", "CCM-tabell", "CCM-tabel", "CCM-taulukko", "CCM-Tabelle", "Tableau CCM"],
    "Brand sizing guide": ["Märkesguide", "Merkeguide", "Mærkeguide", "Merkkiopas", "Markenratgeber", "Guide des marques"],
    "A simple guide to choosing a CCM stick category and flex that fits the player.": ["En enkel guide till att välja CCM-klubbans kategori och flex efter spelaren.", "En enkel guide til valg av CCM-køllekategori og flex som passer spilleren.", "En enkel guide til valg af CCM-stavkategori og flex, der passer til spilleren.", "Yksinkertainen opas pelaajalle sopivan CCM-mailaluokan ja flexin valintaan.", "Ein einfacher Ratgeber zur passenden CCM-Schlägerkategorie und zum Flex.", "Un guide simple pour choisir une catégorie et un flex de crosse CCM adaptés au joueur."],
    "CCM model families feel different even at the same flex. Start from weight and age group, then test the nearest options for release, accuracy and control.": ["CCM:s modellfamiljer kan kännas olika trots samma flex. Utgå från vikt och åldersgrupp och testa närliggande alternativ för skottutlösning, precision och kontroll.", "CCMs modellfamilier kan føles ulike selv med samme flex. Start med vekt og aldersgruppe og prøv nærliggende alternativer for skudd, presisjon og kontroll.", "CCM's modelfamilier kan føles forskellige ved samme flex. Tag udgangspunkt i vægt og aldersgruppe, og prøv nærliggende muligheder for skudafvikling, præcision og kontrol.", "CCM:n malliperheet voivat tuntua erilaisilta samalla flexillä. Aloita painosta ja ikäryhmästä ja kokeile läheisiä vaihtoehtoja laukaisun, tarkkuuden ja hallinnan arvioimiseksi.", "CCM-Modellreihen können sich trotz gleichem Flex unterschiedlich anfühlen. Orientiere dich zunächst an Gewicht und Altersgruppe und teste ähnliche Optionen hinsichtlich Schussauslösung, Genauigkeit und Kontrolle.", "Les gammes CCM peuvent produire des sensations différentes à flex égal. Partez du poids et de la catégorie d’âge, puis essayez les options proches pour évaluer le déclenchement, la précision et le contrôle."],
    "Calculate your CCM starting flex →": ["Beräkna din startflex för CCM →", "Beregn startflex for CCM →", "Beregn din startflex til CCM →", "Laske CCM-mailan lähtöflex →", "CCM-Flex-Ausgangspunkt berechnen →", "Calculer votre flex de départ CCM →"],
    "Compare this with our": ["Jämför med vår", "Sammenlign med vår", "Sammenlign med vores", "Vertaa tähän:", "Vergleiche dies mit unserem", "Comparez avec notre"],
    "Bauer stick flex chart": ["Bauer flexguide", "Bauer flexguide", "Bauer flexguide", "Bauerin flexopas", "Bauer-Flexratgeber", "guide des flex Bauer"],
    "CCM stick flex chart": ["CCM flexguide", "CCM flexguide", "CCM flexguide", "CCM:n flexopas", "CCM-Flexratgeber", "guide des flex CCM"],
    "Verify the printed flex on the exact stick you plan to use.": ["Kontrollera den tryckta flexen på den specifika klubban du tänker använda.", "Kontroller flexverdien på den aktuelle køllen du vil bruke.", "Kontrollér den påtrykte flex på den præcise stav, du vil bruge.", "Tarkista flex-merkintä juuri siitä mailasta, jota aiot käyttää.", "Prüfe den aufgedruckten Flex auf dem konkreten Schläger.", "Vérifiez le flex inscrit sur la crosse exacte que vous comptez utiliser."],
    "CCM category": ["CCM-kategori", "CCM-kategori", "CCM-kategori", "CCM-luokka", "CCM-Kategorie", "Catégorie CCM"],
    "Bauer category": ["Bauer-kategori", "Bauer-kategori", "Bauer-kategori", "Bauer-luokka", "Bauer-Kategorie", "Catégorie Bauer"],
    "Flex range": ["Flexintervall", "Flexområde", "Flexinterval", "Flexalue", "Flexbereich", "Plage de flex"],
    "Notes": ["Kommentar", "Merknader", "Bemærkninger", "Huomautukset", "Hinweise", "Remarques"],
    "Soft enough for developing strength": ["Mjuk nog för spelare som utvecklar sin styrka", "Myk nok for spillere som utvikler styrke", "Blød nok til spillere, der udvikler deres styrke", "Riittävän joustava voimiaan kehittävälle pelaajalle", "Weich genug für Spieler, die noch Kraft entwickeln", "Assez souple pour les joueurs qui développent leur force"],
    "Balanced for growing players": ["Balanserad för växande spelare", "Balansert for spillere i vekst", "Balanceret til spillere i vækst", "Tasapainoinen kasvavalle pelaajalle", "Ausgewogen für wachsende Spieler", "Équilibré pour les joueurs en croissance"],
    "Smaller adults and strong youth": ["Mindre vuxna och starka ungdomar", "Mindre voksne og sterke ungdommer", "Mindre voksne og stærke unge", "Pienikokoiset aikuiset ja vahvat nuoret", "Kleinere Erwachsene und kräftige Jugendliche", "Adultes de petit gabarit et jeunes joueurs forts"],
    "Recreational and competitive adults": ["Vuxna motions- och tävlingsspelare", "Voksne mosjons- og konkurransespillere", "Voksne motions- og konkurrencespillere", "Aikuiset harraste- ja kilpapelaajat", "Erwachsene Freizeit- und Wettkampfspieler", "Adultes joueurs de loisir ou de compétition"],
    "Extra-stiff": ["Extra styv", "Ekstra stiv", "Ekstra stiv", "Erittäin jäykkä", "Extra steif", "Très rigide"],
    "Power shooters and heavier skaters": ["Kraftfulla skyttar och tyngre spelare", "Kraftskyttere og tyngre spillere", "Kraftskytter og tungere spillere", "Voimakkaasti laukovat ja painavammat pelaajat", "Kräftige Schützen und schwerere Spieler", "Tireurs puissants et joueurs plus lourds"],
    "Buying tips": ["Köptips", "Kjøpstips", "Købstips", "Ostovinkit", "Kauftipps", "Conseils d’achat"],
    "A Tacks feels stiffer than a Ribcor; a Jetspeed sits in between. Weight and length are the most reliable guides, but feel matters too.": ["En Tacks kan kännas styvare än en Ribcor, medan Jetspeed ligger däremellan. Vikt och längd är viktiga riktlinjer, men känslan spelar också roll.", "En Tacks kan føles stivere enn en Ribcor, mens Jetspeed ligger imellom. Vekt og lengde er viktige veiledninger, men følelsen teller også.", "En Tacks kan føles stivere end en Ribcor, mens Jetspeed ligger imellem. Vægt og længde er vigtige retningslinjer, men følelsen tæller også.", "Tacks voi tuntua Ribcoria jäykemmältä ja Jetspeed sijoittua niiden väliin. Paino ja pituus ovat tärkeitä lähtökohtia, mutta myös tuntuma ratkaisee.", "Ein Tacks kann sich steifer anfühlen als ein Ribcor, während ein Jetspeed dazwischenliegt. Gewicht und Länge sind wichtige Anhaltspunkte, doch auch das Gefühl zählt.", "Une Tacks peut sembler plus rigide qu’une Ribcor, tandis qu’une Jetspeed se situe entre les deux. Le poids et la longueur sont des repères importants, mais les sensations comptent aussi."],
    "Printed flex:": ["Tryckt flex:", "Påtrykt flex:", "Påtrykt flex:", "Merkitty flex:", "Aufgedruckter Flex:", "Flex inscrit :"],
    "trust the number on the shaft, not the model name.": ["utgå från värdet på skaftet, inte modellnamnet.", "bruk tallet på skaftet, ikke modellnavnet.", "brug tallet på skaftet, ikke modelnavnet.", "luota varren arvoon, älä mallin nimeen.", "orientiere dich an der Zahl auf dem Schaft, nicht am Modellnamen.", "fiez-vous au chiffre sur le manche, pas au nom du modèle."],
    "Stick length:": ["Klubblängd:", "Køllelengde:", "Stavlængde:", "Mailan pituus:", "Schlägerlänge:", "Longueur de crosse :"],
    "each inch cut raises effective flex by ~5–10 points.": ["varje kapad tum ökar den upplevda flexen med cirka 5–10 enheter.", "hver tomme som kappes, øker opplevd flex med omtrent 5–10 poeng.", "hver afkortet tomme øger den oplevede flex med cirka 5–10 point.", "jokainen katkaistu tuuma nostaa tuntuvan flexin arviota noin 5–10 pistettä.", "jeder gekürzte Zoll erhöht den gefühlten Flex um etwa 5–10 Punkte.", "chaque pouce coupé augmente le flex ressenti d’environ 5 à 10 points."],
    "Shooting style:": ["Skottstil:", "Skuddstil:", "Skudstil:", "Laukaisutyylisi:", "Schussstil:", "Style de tir :"],
    "quick-release players want softer flex than power shooters.": ["spelare med snabb skottutlösning föredrar ofta mjukare flex än kraftskyttar.", "spillere med rask skuddavvikling foretrekker ofte mykere flex enn kraftskyttere.", "spillere med hurtig skudafvikling foretrækker ofte blødere flex end kraftskytter.", "nopeasti laukaisevat suosivat usein pehmeämpää flexiä kuin voimalla laukovat.", "Spieler mit schneller Schussauslösung bevorzugen oft weicheren Flex als Kraftschützen.", "les joueurs au déclenchement rapide préfèrent souvent un flex plus souple que les tireurs puissants."],
    "Age and strength:": ["Ålder och styrka:", "Alder og styrke:", "Alder og styrke:", "Ikä ja voima:", "Alter und Kraft:", "Âge et force :"],
    "younger players should err on the softer side.": ["yngre spelare kan börja med ett mjukare alternativ.", "yngre spillere kan starte med et mykere alternativ.", "yngre spillere kan begynde med en blødere mulighed.", "nuoret pelaajat voivat aloittaa pehmeämmällä vaihtoehdolla.", "jüngere Spieler können mit einer weicheren Option beginnen.", "les jeunes joueurs peuvent commencer par une option plus souple."],
    "Test the feel:": ["Testa känslan:", "Test følelsen:", "Test følelsen:", "Kokeile tuntumaa:", "Gefühl testen:", "Tester les sensations :"],
    "hold it in your stance before cutting.": ["håll klubban i din spelställning före kapning.", "hold køllen i spillestilling før du kapper.", "hold staven i din spillestilling før afkortning.", "pidä mailaa peliasennossa ennen katkaisua.", "halte den Schläger vor dem Kürzen in deiner Spielhaltung.", "tenez la crosse dans votre posture de jeu avant de la couper."],
    "View weight-based chart →": ["Se flexguiden efter vikt →", "Se flexguiden etter vekt →", "Se flexguiden efter vægt →", "Katso painoon perustuva flexopas →", "Flexratgeber nach Gewicht ansehen →", "Voir le guide des flex selon le poids →"],
    "Compare with Bauer →": ["Jämför med Bauer →", "Sammenlign med Bauer →", "Sammenlign med Bauer →", "Vertaa Baueriin →", "Mit Bauer vergleichen →", "Comparer avec Bauer →"],
    "Compare with CCM →": ["Jämför med CCM →", "Sammenlign med CCM →", "Sammenlign med CCM →", "Vertaa CCM:ään →", "Mit CCM vergleichen →", "Comparer avec CCM →"],
    "Find CCM sticks by flex": ["Hitta CCM-klubbor efter flex", "Finn CCM-køller etter flex", "Find CCM-stave efter flex", "Etsi CCM-mailoja flexin mukaan", "CCM-Schläger nach Flex finden", "Trouver des crosses CCM par flex"],
    "Use your target flex to filter CCM sticks at hockey retailers.": ["Använd din önskade flex för att jämföra CCM-klubbor hos hockeybutiker.", "Bruk ønsket flex til å sammenligne CCM-køller hos hockeybutikker.", "Brug din ønskede flex til at sammenligne CCM-stave hos hockeybutikker.", "Vertaa CCM-mailoja jääkiekkokaupoissa haluamasi flexin perusteella.", "Vergleiche CCM-Schläger im Fachhandel anhand deines gewünschten Flex.", "Comparez les crosses CCM chez les détaillants selon le flex recherché."],
    "Do CCM sticks feel different by model?": ["Känns CCM-klubbor olika beroende på modell?", "Føles CCM-køller ulike fra modell til modell?", "Føles CCM-stave forskellige fra model til model?", "Tuntuvatko CCM-mailat erilaisilta mallista riippuen?", "Fühlen sich CCM-Schläger je nach Modell anders an?", "Les crosses CCM donnent-elles des sensations différentes selon le modèle ?"],
    "Yes. Tacks sticks tend to feel stiffer than Ribcor sticks at the same flex. Jetspeed sits between them. Always check reviews for the specific model.": ["Ja. Tacks kan kännas styvare än Ribcor vid samma flex, medan Jetspeed kan ligga däremellan. Läs omdömen om den specifika modellen.", "Ja. Tacks kan føles stivere enn Ribcor ved samme flex, mens Jetspeed kan ligge imellom. Les omtaler av den aktuelle modellen.", "Ja. Tacks kan føles stivere end Ribcor ved samme flex, mens Jetspeed kan ligge imellem. Læs anmeldelser af den konkrete model.", "Kyllä. Tacks voi tuntua Ribcoria jäykemmältä samalla flexillä ja Jetspeed sijoittua niiden väliin. Tutustu kyseisen mallin arvioihin.", "Ja. Tacks kann sich bei gleichem Flex steifer anfühlen als Ribcor; Jetspeed kann dazwischenliegen. Lies Bewertungen zum jeweiligen Modell.", "Oui. Une Tacks peut sembler plus rigide qu’une Ribcor à flex égal, la Jetspeed pouvant se situer entre les deux. Consultez les avis sur le modèle précis."],
    "How do I choose between CCM and Bauer?": ["Hur väljer jag mellan CCM och Bauer?", "Hvordan velger jeg mellom CCM og Bauer?", "Hvordan vælger jeg mellem CCM og Bauer?", "Miten valitsen CCM:n ja Bauerin välillä?", "Wie wähle ich zwischen CCM und Bauer?", "Comment choisir entre CCM et Bauer ?"],
    "Both follow similar flex ranges. Choose based on feel, price and available patterns. Use our calculator first, then test the nearest flex in both brands.": ["Båda använder liknande flexintervall. Välj efter känsla, pris och tillgängliga bladmönster. Använd först kalkylatorn och testa sedan närliggande flex hos båda märkena.", "Begge bruker lignende flexområder. Velg etter følelse, pris og tilgjengelige bladmønstre. Bruk først kalkulatoren og prøv deretter nærliggende flex hos begge merkene.", "Begge bruger lignende flexintervaller. Vælg efter følelse, pris og tilgængelige bladkurver. Brug først beregneren, og prøv derefter nærliggende flex hos begge mærker.", "Molemmilla on samankaltaisia flexalueita. Valitse tuntuman, hinnan ja saatavien lapakuvioiden perusteella. Käytä ensin laskuria ja kokeile sitten läheisiä flexejä molemmilta merkeiltä.", "Beide nutzen ähnliche Flexbereiche. Wähle nach Gefühl, Preis und verfügbaren Blattkurven. Nutze zuerst den Rechner und teste anschließend ähnliche Flexwerte beider Marken.", "Les deux marques utilisent des plages de flex similaires. Choisissez selon les sensations, le prix et les courbes disponibles. Utilisez d’abord le calculateur, puis essayez des flex proches des deux marques."],
    "Compare youth, junior, intermediate and senior starting flex categories before shopping for a Bauer stick.": ["Jämför startflex för youth, junior, intermediate och senior innan du väljer en Bauer-klubba.", "Sammenlign startflex for youth, junior, intermediate og senior før du velger en Bauer-kølle.", "Sammenlign startflex for youth, junior, intermediate og senior, før du vælger en Bauer-stav.", "Vertaa youth-, junior-, intermediate- ja senior-luokkien lähtöflexejä ennen Bauer-mailan valintaa.", "Vergleiche Flex-Ausgangsbereiche für Youth, Junior, Intermediate und Senior vor dem Kauf eines Bauer-Schlägers.", "Comparez les flex de départ youth, junior, intermediate et senior avant de choisir une crosse Bauer."],
    "Bauer flex labels vary by model, so always use the printed flex on the specific stick. Weight, height and the final cut length matter more than the brand name alone.": ["Bauers flexvärden varierar mellan modeller, så kontrollera alltid värdet på den aktuella klubban. Vikt, kroppslängd och slutlig klubblängd är viktigare än märkesnamnet ensamt.", "Bauers flexverdier varierer mellom modeller, så kontroller alltid tallet på den aktuelle køllen. Vekt, høyde og sluttlengde betyr mer enn merkenavnet alene.", "Bauers flexværdier varierer mellem modeller, så kontrollér altid tallet på den konkrete stav. Vægt, højde og endelig stavlængde betyder mere end mærkenavnet alene.", "Bauerin flexarvot vaihtelevat malleittain, joten tarkista aina kyseisen mailan merkintä. Paino, pituus ja lopullinen mailan pituus ovat tärkeämpiä kuin pelkkä merkki.", "Bauers Flexwerte unterscheiden sich je nach Modell. Prüfe daher stets den Aufdruck auf dem konkreten Schläger. Gewicht, Körpergröße und endgültige Länge sind wichtiger als der Markenname allein.", "Les valeurs Bauer varient selon le modèle : vérifiez toujours l’inscription sur la crosse choisie. Le poids, la taille et la longueur finale comptent davantage que la marque seule."],
    "Calculate your starting flex →": ["Beräkna din startflex →", "Beregn din startflex →", "Beregn din startflex →", "Laske lähtöflex →", "Flex-Ausgangspunkt berechnen →", "Calculer votre flex de départ →"],
    "For a second brand reference, see the": ["Som jämförelse med ett annat märke, se vår", "For sammenligning med et annet merke, se vår", "Til sammenligning med et andet mærke, se vores", "Vertaa toiseen merkkiin:", "Zum Vergleich mit einer weiteren Marke siehe den", "Pour comparer avec une autre marque, consultez le"],
    "These ranges help you start. Verify the printed flex on the exact stick you plan to use.": ["Intervallen är startpunkter. Kontrollera den tryckta flexen på den specifika klubban du tänker använda.", "Områdene er startpunkter. Kontroller flexverdien på den aktuelle køllen du vil bruke.", "Intervallerne er udgangspunkter. Kontrollér den påtrykte flex på den præcise stav, du vil bruge.", "Alueet ovat lähtökohtia. Tarkista flex-merkintä juuri siitä mailasta, jota aiot käyttää.", "Die Bereiche sind Ausgangspunkte. Prüfe den Flexaufdruck auf dem konkreten Schläger.", "Ces plages sont des points de départ. Vérifiez le flex inscrit sur la crosse exacte que vous comptez utiliser."],
    "Easy to load; built for younger players": ["Lätt att belasta; för yngre spelare", "Lett å belaste; for yngre spillere", "Let at belaste; til yngre spillere", "Helppo taivuttaa; nuoremmille pelaajille", "Leicht zu laden; für jüngere Spieler", "Facile à charger ; pour les jeunes joueurs"],
    "Balanced control; growing players": ["Balanserad kontroll; för växande spelare", "Balansert kontroll; for spillere i vekst", "Balanceret kontrol; til spillere i vækst", "Tasapainoinen hallinta; kasvaville pelaajille", "Ausgewogene Kontrolle; für wachsende Spieler", "Contrôle équilibré ; pour les joueurs en croissance"],
    "Transition zone for smaller adults": ["Övergångskategori för mindre vuxna", "Overgangskategori for mindre voksne", "Overgangskategori for mindre voksne", "Siirtymäluokka pienikokoisille aikuisille", "Übergangsbereich für kleinere Erwachsene", "Catégorie intermédiaire pour les adultes de petit gabarit"],
    "Most adult recreational and competitive players": ["De flesta vuxna motions- och tävlingsspelare", "De fleste voksne mosjons- og konkurransespillere", "De fleste voksne motions- og konkurrencespillere", "Useimmat aikuiset harraste- ja kilpapelaajat", "Die meisten erwachsenen Freizeit- und Wettkampfspieler", "La plupart des adultes joueurs de loisir et de compétition"],
    "Stronger players who can load a stiff shaft": ["Starkare spelare som kan belasta ett styvt skaft", "Sterkere spillere som kan belaste et stivt skaft", "Stærkere spillere, der kan belaste et stift skaft", "Vahvemmat pelaajat, jotka pystyvät taivuttamaan jäykkää vartta", "Kräftigere Spieler, die einen steifen Schaft laden können", "Joueurs plus forts capables de charger un manche rigide"],
    "Bauer model families feel different even at the same flex. A Vapor loads more easily than a Nexus; a Supreme feels stiffer. Weight and length are the most reliable guides.": ["Bauers modellfamiljer kan kännas olika trots samma flex. En Vapor kan vara lättare att ladda än en Nexus, medan Supreme kan kännas styvare. Vikt och längd är viktiga riktlinjer.", "Bauers modellfamilier kan føles ulike selv med samme flex. En Vapor kan være lettere å belaste enn en Nexus, mens Supreme kan føles stivere. Vekt og lengde er viktige veiledninger.", "Bauers modelfamilier kan føles forskellige ved samme flex. En Vapor kan være lettere at belaste end en Nexus, mens Supreme kan føles stivere. Vægt og længde er vigtige retningslinjer.", "Bauerin malliperheet voivat tuntua erilaisilta samalla flexillä. Vapor voi latautua Nexusta helpommin, kun taas Supreme voi tuntua jäykemmältä. Paino ja pituus ovat tärkeitä lähtökohtia.", "Bauers Modellreihen können sich trotz gleichem Flex unterscheiden. Ein Vapor lässt sich möglicherweise leichter laden als ein Nexus, während sich ein Supreme steifer anfühlen kann. Gewicht und Länge sind wichtige Anhaltspunkte.", "Les gammes Bauer peuvent différer à flex égal. Une Vapor peut se charger plus facilement qu’une Nexus, tandis qu’une Supreme peut sembler plus rigide. Le poids et la longueur restent des repères importants."],
    "quick-release shooters want softer flex than power shooters.": ["skyttar med snabb skottutlösning föredrar ofta mjukare flex än kraftskyttar.", "skyttere med rask skuddavvikling foretrekker ofte mykere flex enn kraftskyttere.", "skytter med hurtig skudafvikling foretrækker ofte blødere flex end kraftskytter.", "nopeasti laukaisevat suosivat usein pehmeämpää flexiä kuin voimalla laukovat.", "Spieler mit schneller Schussauslösung bevorzugen oft weicheren Flex als Kraftschützen.", "les tireurs au déclenchement rapide préfèrent souvent un flex plus souple que les tireurs puissants."],
    "hold the stick in your stance before cutting.": ["håll klubban i din spelställning före kapning.", "hold køllen i spillestilling før du kapper.", "hold staven i din spillestilling før afkortning.", "pidä mailaa peliasennossa ennen katkaisua.", "halte den Schläger vor dem Kürzen in deiner Spielhaltung.", "tenez la crosse dans votre posture de jeu avant de la couper."],
    "Find Bauer sticks by flex": ["Hitta Bauer-klubbor efter flex", "Finn Bauer-køller etter flex", "Find Bauer-stave efter flex", "Etsi Bauer-mailoja flexin mukaan", "Bauer-Schläger nach Flex finden", "Trouver des crosses Bauer par flex"],
    "Use your target flex to filter Bauer sticks at hockey retailers.": ["Använd din önskade flex för att jämföra Bauer-klubbor hos hockeybutiker.", "Bruk ønsket flex til å sammenligne Bauer-køller hos hockeybutikker.", "Brug din ønskede flex til at sammenligne Bauer-stave hos hockeybutikker.", "Vertaa Bauer-mailoja jääkiekkokaupoissa haluamasi flexin perusteella.", "Vergleiche Bauer-Schläger im Fachhandel anhand deines gewünschten Flex.", "Comparez les crosses Bauer chez les détaillants selon le flex recherché."],
    "Does Bauer use the same flex across all models?": ["Använder Bauer samma flex för alla modeller?", "Bruker Bauer samme flex på alle modeller?", "Bruger Bauer samme flex på alle modeller?", "Käyttääkö Bauer samaa flexiä kaikissa malleissa?", "Verwendet Bauer bei allen Modellen denselben Flex?", "Bauer utilise-t-il le même flex pour tous les modèles ?"],
    "No. The same flex label can feel different between Vapor, Supreme, Nexus and Tacking models. Always check reviews for the specific model.": ["Nej. Samma flexvärde kan kännas olika mellan modellerna Vapor, Supreme, Nexus och Tacking. Läs omdömen om den specifika modellen.", "Nei. Samme flexverdi kan føles ulik på modellene Vapor, Supreme, Nexus og Tacking. Les omtaler av den aktuelle modellen.", "Nej. Samme flexværdi kan føles forskelligt mellem modellerne Vapor, Supreme, Nexus og Tacking. Læs anmeldelser af den konkrete model.", "Ei. Sama flexmerkintä voi tuntua erilaiselta Vapor-, Supreme-, Nexus- ja Tacking-malleissa. Tutustu kyseisen mallin arvioihin.", "Nein. Derselbe Flexwert kann sich bei den Modellen Vapor, Supreme, Nexus und Tacking anders anfühlen. Lies Bewertungen zum konkreten Modell.", "Non. Une même valeur de flex peut produire des sensations différentes entre les modèles Vapor, Supreme, Nexus et Tacking. Consultez les avis sur le modèle précis."],
    "How do I know if my flex is too stiff?": ["Hur vet jag om flexen är för styv?", "Hvordan vet jeg om flexen er for stiv?", "Hvordan ved jeg, om flexen er for stiv?", "Mistä tiedän, onko flex liian jäykkä?", "Woran erkenne ich, dass mein Flex zu steif ist?", "Comment savoir si mon flex est trop rigide ?"],
    "If you cannot load the stick for snapshots without excessive effort, try a softer flex. A well-loaded stick should bend easily under your hands.": ["Om du inte kan ladda klubban vid snabba skott utan stor ansträngning kan du prova en mjukare flex. Klubban ska gå att böja bekvämt under händerna.", "Hvis du ikke klarer å belaste køllen ved raske skudd uten stor anstrengelse, prøv en mykere flex. Køllen bør kunne bøyes komfortabelt under hendene.", "Hvis du ikke kan belaste staven ved hurtige skud uden stor anstrengelse, så prøv en blødere flex. Staven bør kunne bøjes behageligt under hænderne.", "Jos et saa mailaa taipumaan nopeissa laukauksissa ilman suurta ponnistelua, kokeile pehmeämpää flexiä. Mailan pitäisi taipua käsien alla mukavasti.", "Wenn du den Schläger bei schnellen Schüssen nur mit großer Anstrengung laden kannst, probiere einen weicheren Flex. Der Schaft sollte sich unter deinen Händen angenehm biegen lassen.", "Si vous ne pouvez pas charger la crosse pour un tir rapide sans effort excessif, essayez un flex plus souple. Le manche doit pouvoir se courber confortablement sous vos mains."]
  };
  const czechGuideTranslations = {
    "Players born in 2017 · Munkedal, Sweden · spring 2027 · 21 hours on ice": "Pro hráče narozené v roce 2017 · Munkedal, Švédsko · jaro 2027 · 21 hodin na ledě",
    "Click here": "Klikněte zde",
    "(opens in a new tab)": "(otevře se na nové kartě)",
    "Four-step process for stick flex, stick length, skate sharpening and skate profiling": "Čtyři kroky: flex a délka hokejky, broušení a profilování bruslí",
    "Stick length check with skates on and the blade flat on the ice": "Kontrola délky hokejky v bruslích s čepelí položenou na ledě",
    "Three stick length checkpoints for control, stance and reach": "Tři hlediska při kontrole délky hokejky: ovládání, postoj a dosah",
    "Cross-section comparison of a deeper and a shallower skate blade hollow": "Porovnání příčného řezu hlubšího a mělčího žlábku na noži brusle",
    "Scale comparing skate hollow radii from more grip to more glide": "Stupnice poloměrů žlábku od většího záběru po lepší skluz",
    "Skater turning to illustrate a controlled edge test": "Bruslař v zatáčce znázorňuje kontrolovanou zkoušku hran",
    "Weight unit": "Jednotka hmotnosti",
    "Height in centimetres": "Výška v centimetrech",
    "Final stick length in centimetres": "Konečná délka hokejky v centimetrech",
    "Hockey stick flex diagram comparing shaft bending under load with the effect of cutting a stick shorter": "Diagram porovnává ohyb hokejky při zatížení a vliv zkrácení na její tuhost",
    "Hockey Stick Flex and Shaft Cutting Diagram": "Flex hokejky a vliv zkrácení",
    "5/8 inch versus 1/2 inch skate sharpening hollow cross-section comparison": "Porovnání příčného řezu žlábků o poloměru 5/8 a 1/2 palce",
    "5/8 Inch vs 1/2 Inch Skate Sharpening Hollow": "Porovnání žlábků 5/8 a 1/2 palce",
    "Hockey stick flex adjustment diagram based on weight strength playing style and final stick length": "Diagram úpravy flexu podle hmotnosti, síly, herního stylu a konečné délky hokejky",
    "Hockey Stick Flex by Weight Adjustment Factors": "Faktory pro úpravu flexu podle hmotnosti",
    "Youth (under 12)": "Děti (do 12 let)",
    "Junior (12–17)": "Junioři (12–17 let)",
    "Senior (18+)": "Senioři (18 a více let)",
    "Quick release and snapshots": "Rychlé uvolnění střely a střela zápěstím",
    "Power shooter": "Silová střela",
    "Puck control and passing": "Kontrola puku a přihrávky",
    "Balanced all-around": "Vyvážený herní styl",
    "That page is gone": "Tato stránka už tu není",
    "Page not found": "Stránka nebyla nalezena",
    "That page is missing or has moved. It might have been renamed, or you might have followed a broken link.": "Stránka chybí nebo byla přesunuta. Možná změnila název nebo jste použili neplatný odkaz.",
    "Try returning to the homepage or one of the tools above. Hockey Tools offers free calculators and guides for stick flex, stick length, skate sharpening and skate profiling.": "Vraťte se na úvodní stránku nebo použijte některý z nástrojů v nabídce. Hockey Tools nabízí bezplatné kalkulačky a průvodce výběrem hokejky, broušením a profilováním bruslí.",
    "Go to Hockey Tools home →": "Vraťte se na úvodní stránku →",
    "Side view of tighter and longer skate blade rockers": "Boční pohled na kratší a delší zakřivení nože brusle",
    "Blade showing toe, middle and heel profile zones": "Nůž se zónami profilu na špičce, uprostřed a na patě",
    "Comparison of blade pitch and resulting fore or heel weight balance": "Porovnání náklonu nože a výsledného rozložení váhy směrem ke špičce nebo patě",
    "Comparison of longitudinal profile, crosswise hollow and blade pitch": "Porovnání podélného profilu, příčného žlábku a náklonu nože",
    "Embed code copied to clipboard.": "Kód pro vložení byl zkopírován do schránky.",
    "Copy failed. Select and copy the code manually.": "Kopírování se nezdařilo. Vyberte a zkopírujte kód ručně.",
    "Pro shop sharpening": "Odborné broušení bruslí",
    "Skate Profiling": "Profilace bruslí: profily hokejových nožů",
    "A skate profile is the blade’s curve from toe to heel. It affects how much blade contacts the ice and how the skate feels underfoot. It is different from the hollow ground across the blade.": "Profil brusle je zakřivení nože od špičky k patě. Ovlivňuje, jak velká část nože je v kontaktu s ledem a jak brusle působí pod nohama. Liší se od žlábku broušeného napříč nožem.",
    "What matters": "Co je důležité",
    "Choose the profile that matches your game.": "Vyberte profil odpovídající vašemu stylu hry.",
    "A more rounded profile can feel quicker to turn, while a flatter profile can provide more blade contact and a steadier feel. The experience varies by skater, blade and setup. A profile name identifies a design or template, not a universal geometry.": "Zaoblenější profil může působit obratněji při zatáčení, zatímco plošší profil může zajistit větší kontakt nože s ledem a stabilnější pocit. Zkušenost se liší podle bruslaře, nože a nastavení. Název profilu označuje návrh nebo šablonu, nikoli univerzální geometrii.",
    "Hollow sharpening is a separate choice: it shapes a groove across the blade and mainly changes bite and glide. Use the": "Broušení žlábku je samostatná volba: vytváří drážku napříč nožem a mění především záběr a skluz. Použijte",
    "hollow guide": "průvodce žlábky",
    "for that adjustment.": "pro tuto úpravu.",
    "Use the sharpening guide →": "Prohlédněte si průvodce broušením →",
    "Check your flex →": "Zjistěte svůj flex →",
    "Three profile concepts": "Tři důležité pojmy profilování",
    "Tighter and longer skate blade rocker side view": "Boční pohled na kratší a delší zakřivení nože brusle",
    "Rocker / side view": "Zakřivení / boční pohled",
    "Rocker is the side curve": "Rocker je podélné zakřivení",
    "A shorter, tighter rocker engages more quickly. A longer rocker leaves more blade in contact with the ice.": "Kratší a výraznější zakřivení rychleji mění kontakt s ledem. Delší zakřivení ponechává větší část nože v kontaktu s ledem.",
    "Toe": "Špička",
    "Middle": "Střed",
    "Heel": "Pata",
    "Profiles have zones": "Profily mají zóny",
    "Single, double, triple and quad profiles divide or describe the blade curve in different ways. The exact cut matters more than the name.": "Jednoduché, dvojité, trojité a čtyřité profily rozdělují nebo popisují křivku nože různými způsoby. Přesný výbrus je důležitější než název.",
    "Pitch changes balance": "Náklon mění rovnováhu",
    "Pitch is a separate adjustment": "Náklon je samostatná úprava",
    "Pitch changes the blade angle in the holder. It can move balance and edge engagement without changing the profile name.": "Náklon mění úhel nože v držáku. Může posunout rovnováhu a záběr hran, aniž by se změnil název profilu.",
    "Profiling: toe to heel": "Profilování: od špičky k patě",
    "Hollow: across the blade": "Žlábek: napříč nožem",
    "Pitch adjusts the angle": "Náklon upravuje úhel",
    "Profiling is not sharpening": "Profilování není broušení žlábku",
    "Profiling shapes the blade from toe to heel. Hollow sharpening creates a groove across the blade. Pitch is the angle of the whole blade.": "Profilování tvaruje nůž od špičky k patě. Broušení žlábku vytváří drážku napříč nožem. Náklon je úhel celého nože.",
    "ProSharp profile names and types": "Názvy a typy profilů ProSharp",
    "Official profile names in ProSharp articles": "Oficiální názvy profilů v článcích ProSharp",
    "ProSharp’s linked profiling articles from 2015 distinguish profile types from named templates. “Single,” “double,” “triple” and “quad” describe radius combinations; they are not all standalone template names. The articles are historical, so confirm current availability and the exact template with your sharpener.": "Odkazované články ProSharp o profilování z roku 2015 rozlišují typy profilů a pojmenované šablony. „Single“, „double“, „triple“ a „quad“ popisují kombinace poloměrů; ne vždy jde o samostatné názvy šablon. Články jsou historické, proto si aktuální dostupnost a přesnou šablonu ověřte u brusiče.",
    "Four-radius templates": "Šablony se čtyřmi poloměry",
    "Quad 1 and Quad 2": "Quad 1 a Quad 2",
    "ProSharp lists Quad 1 as 6-9-12-15 ft and Quad 2 as 7-10-13-16 ft. The article says Quad 2 adds stability and speed.": "ProSharp uvádí Quad 1 s poloměry 6-9-12-15 stop a Quad 2 s poloměry 7-10-13-16 stop. Podle článku Quad 2 přidává stabilitu a rychlost.",
    "Three-radius templates": "Šablony se třemi poloměry",
    "Zuperior S, M, L and V": "Zuperior S, M, L a V",
    "ProSharp lists four Zuperior variants: S (6-12-26 ft), M (6-13-26 ft), L (6-14-26 ft) and V (6-17-26 ft). The article associates them with different holder sizes and skater groups.": "ProSharp uvádí čtyři varianty Zuperior: S (6-12-26 ft), M (6-13-26 ft), L (6-14-26 ft) a V (6-17-26 ft). Článek je spojuje s různými velikostmi držáků a skupinami bruslařů.",
    "The source describes S for lighter skaters, M for medium-weight skaters, L for heavier skaters and V for goalies or heavier recreational skaters.": "Zdroj popisuje S pro lehčí bruslaře, M pro bruslaře střední hmotnosti, L pro těžší bruslaře a V pro brankáře nebo těžší rekreační bruslaře.",
    "Two-radius (double) examples": "Příklady se dvěma poloměry (double)",
    "Detroit, Toronto, Combo and Win": "Detroit, Toronto, Combo a Win",
    "ProSharp’s double-profile article names Detroit 1 and 2, Toronto 1, 2 and 3, Win 1 and 2, Combo 9-10 ft and Combo 10-13 ft. “Double radius” is the profile category, not one named template.": "Článek ProSharp o dvojitých profilech uvádí Detroit 1 a 2, Toronto 1, 2 a 3, Win 1 a 2, Combo 9-10 ft a Combo 10-13 ft. „Double radius“ je kategorie profilu, nikoli jedna pojmenovaná šablona.",
    "Single-radius sizes": "Velikosti s jedním poloměrem",
    "7, 8, 9, 10, 11, 12, 13, 14, 15, 17 and 19 ft": "7, 8, 9, 10, 11, 12, 13, 14, 15, 17 a 19 ft",
    "ProSharp’s single-profile article lists these radii. They describe single-radius geometry, not separate branded model names.": "Článek ProSharp o jednoduchých profilech uvádí tyto poloměry. Popisují geometrii s jedním poloměrem, nikoli samostatné názvy značkových modelů.",
    "Goalie template": "Brankářská šablona",
    "ProSharp’s 2014 template announcement lists Goalie Sam for goalies. Since this is an older source, verify current availability with the shop.": "Oznámení šablon ProSharp z roku 2014 uvádí Goalie Sam pro brankáře. Protože jde o starší zdroj, ověřte aktuální dostupnost v prodejně.",
    "Official ProSharp source articles (2014–2015):": "Oficiální zdrojové články ProSharp (2014–2015):",
    "Quad radius profiles (2015)": "Profily se čtyřmi poloměry (2015)",
    "Triple profiles (2015)": "Trojité profily (2015)",
    "Double profiles (2015)": "Dvojité profily (2015)",
    "Single profiles (2015)": "Jednoduché profily (2015)",
    "Template set announcement (2014)": "Oznámení sady šablon (2014)",
    "Other established systems": "Další zavedené systémy",
    "Profiles found outside ProSharp": "Profily mimo nabídku ProSharp",
    "Manufacturers and pro shops also use their own fit labels and geometry. These options describe broader, documented profile concepts rather than claiming that every shop uses identical measurements.": "Výrobci a odborné prodejny používají také vlastní označení a geometrie. Tyto možnosti popisují širší doložené koncepty profilů a netvrdí, že každá prodejna používá stejné rozměry.",
    "BAUER system": "Systém BAUER",
    "A BAUER fitting system that adapts blade profile, position and balance to the skater. CAG profile options are supplied as manufacturer-specific codes and may change as new blade models and fitting methods are introduced.": "Systém BAUER pro přizpůsobení profilu, polohy a vyvážení nože bruslaři. Varianty profilů CAG jsou označeny kódy výrobce a mohou se měnit s novými modely nožů a metodami nastavení.",
    "Uses skating style and player position as part of the fitting process.": "Při nastavení zohledňuje styl bruslení a hráčský post.",
    "Ask for the exact radius or cut chart behind the CAG code.": "Požádejte o přesný poloměr nebo tabulku výbrusů odpovídající kódu CAG.",
    "Do not assume a CAG number from another shop is mechanically identical.": "Nepředpokládejte, že stejné číslo CAG z jiné prodejny znamená mechanicky shodné nastavení.",
    "Blade geometry": "Geometrie nože",
    "Traditional Radius Profile": "Tradiční profil s jedním poloměrem",
    "A constant-radius curve along the length of the blade. It is one of the clearest baseline profiles and is often described by a radius such as 9’, 10’, 11’ or a larger value.": "Křivka s konstantním poloměrem po délce nože. Jde o jeden z nejjednodušších výchozích profilů, často popisovaný poloměrem například 9’, 10’, 11’ nebo větším.",
    "A tighter radius generally creates a more rockered, responsive feel.": "Menší poloměr obvykle vytváří výraznější zakřivení a pohotovější pocit.",
    "A larger radius leaves more blade in contact and can feel more stable.": "Větší poloměr ponechává větší část nože v kontaktu s ledem a může působit stabilněji.",
    "Useful for comparing any named profile against a simple curve.": "Užitečný pro srovnání libovolného pojmenovaného profilu s jednoduchou křivkou.",
    "Goalie-specific": "Pro brankáře",
    "Pitch Profile": "Profil s náklonem",
    "A goalie-oriented blade setup that changes the pitch or angle of the blade relative to the ice. It can shift weight distribution, edge engagement and ease of post-to-post movement.": "Brankářské nastavení nože, které mění jeho náklon nebo úhel vůči ledu. Může změnit rozložení váhy, záběr hran a snadnost pohybu od tyče k tyči.",
    "Used to match stance, butterfly depth and preferred movement.": "Používá se k přizpůsobení postoji, hloubce rozkleku a preferovanému pohybu.",
    "Small pitch changes can alter balance immediately.": "Malé změny náklonu mohou okamžitě změnit rovnováhu.",
    "Requires an experienced goalie fitter or skate technician.": "Vyžaduje zkušeného specialistu na brankářskou výstroj nebo technika bruslí.",
    "Goalie + specialty": "Brankářské a speciální použití",
    "Double-Rocker Profile": "Profil Double-Rocker",
    "A curve with pronounced relief at more than one end of the blade. It is primarily used for specialized movement patterns, especially goalie situations that require short push-offs or frequent lateral movement.": "Křivka s výrazným odlehčením na více než jednom konci nože. Používá se především pro specifické pohyby, zejména brankářské situace vyžadující krátké odrazy nebo častý boční pohyb.",
    "Reduces the flat contact area compared with a basic hockey profile.": "Oproti základnímu hokejovému profilu zmenšuje plochou kontaktní oblast.",
    "May improve quick pivots but reduce straight-line stability.": "Může zlepšit rychlé obraty, ale snížit stabilitu při přímé jízdě.",
    "Not a standard recommendation for every player or position.": "Není standardním doporučením pro každého hráče ani post.",
    "System or profile": "Systém nebo profil",
    "Main character": "Hlavní charakteristika",
    "Common use": "Běžné použití",
    "Important check": "Důležitá kontrola",
    "Custom fitting system": "Systém individuálního nastavení",
    "Position, skating style and balance": "Post, styl bruslení a rovnováha",
    "Confirm exact radius/code at the shop": "Ověřte přesný poloměr nebo kód v prodejně",
    "Traditional radius": "Tradiční poloměr",
    "Simple constant curve": "Jednoduchá konstantní křivka",
    "Baseline comparison": "Výchozí srovnání",
    "Smaller radius = more rocker; larger = more stability": "Menší poloměr = větší zakřivení; větší = větší stabilita",
    "Pitch": "Náklon",
    "Blade angle and balance": "Úhel nože a rovnováha",
    "Goalie stance and movement": "Brankářský postoj a pohyb",
    "Requires precise measurement and fitting": "Vyžaduje přesné měření a nastavení",
    "Rocker at multiple blade areas": "Zakřivení ve více oblastech nože",
    "Specialized goalie movement": "Specifický brankářský pohyb",
    "May reduce flat contact and straight-line stability": "Může snížit plochý kontakt a stabilitu při přímé jízdě",
    "Names such as Quad, Detroit and Superior are commercial labels for specific templates or systems. They do not by themselves tell you the exact geometry. Ask what radii or cut will be applied to your blade; the profile shapes the blade from toe to heel, while the hollow is a separate groove across the blade.": "Názvy jako Quad, Detroit a Superior jsou obchodní označení konkrétních šablon nebo systémů. Samy o sobě neurčují přesnou geometrii. Zeptejte se, jaké poloměry nebo jaký výbrus budou použity; profil tvaruje nůž od špičky k patě, zatímco žlábek je samostatná příčná drážka.",
    "Tell the sharpener what you feel on the ice and ask them to check your current profile before recommending a change.": "Řekněte brusiči, co na ledě cítíte, a požádejte ho o kontrolu současného profilu před doporučením změny.",
    "Ask what the proposed geometry is expected to change for your balance and skating, rather than choosing by the profile name alone.": "Zeptejte se, co má navržená geometrie změnit na vaší rovnováze a bruslení, místo výběru pouze podle názvu profilu.",
    "Keep the hollow the same while testing a profile change. Record your setup and change one variable at a time.": "Při testování změny profilu ponechte stejný žlábek. Zaznamenejte nastavení a měňte vždy jen jednu proměnnou.",
    "Use the": "Použijte",
    "to adjust bite or glide separately.": "pro samostatnou úpravu záběru nebo skluzu.",
    "BAUER: Custom hockey equipment overview": "BAUER: Přehled individuálně upravené hokejové výstroje",
    "Better Hockey: Skate sharpening guide": "Better Hockey: Průvodce broušením bruslí",
    "Hockey Skate Sharpening Guide": "Průvodce broušením hokejových bruslí",
    "A short history": "Stručná historie",
    "From grindstone to measured machine sharpening": "Od brusného kamene ke strojnímu broušení s měřením",
    "The exact inventor and date of hollow grinding for skates are not firmly established in the sources available here. A documented 1852 skating text already advises grinding a blade so its underside has a slight concavity, an early written example rather than proof of when the practice began.": "Dostupné zdroje spolehlivě neurčují vynálezce ani přesné datum zavedení žlábku na bruslích. Doložený text o bruslení z roku 1852 již doporučuje brousit spodní stranu nože do mírného vydutí; jde o raný písemný příklad, nikoli důkaz počátku této praxe.",
    "As powered grinding wheels and blade-holding fixtures became available, shops could reproduce a chosen hollow more consistently than hand grinding alone. Modern machines add alignment checks and repeatable wheel shapes; newer flat-bottom systems offer alternative cross-sections. The core job remains the same: restore sound edges while preserving the blade’s intended geometry.": "S příchodem poháněných brusných kotoučů a držáků nožů mohly dílny zvolený žlábek opakovat přesněji než při samotném ručním broušení. Moderní stroje přidávají kontrolu vyrovnání a opakovatelné tvary kotoučů; novější systémy s plochým dnem nabízejí alternativní průřezy. Základní úkol zůstává stejný: obnovit kvalitní hrany při zachování zamýšlené geometrie nože.",
    "A 1978 U.S. patent for skate-sharpening apparatus describes hollow radii used on hockey skates. It documents machine-era sharpening practice; it does not identify who first introduced the hollow.": "Americký patent na zařízení pro broušení bruslí z roku 1978 popisuje poloměry žlábků používané u hokejových bruslí. Dokládá praxi v éře strojního broušení; neurčuje, kdo žlábek zavedl jako první.",
    "What research can tell us": "Co nám říká výzkum",
    "Grip, glide and the limits of the evidence": "Záběr, skluz a omezení důkazů",
    "A deeper hollow creates more pronounced edges and tends to increase blade–ice friction in controlled measurements. That can feel like more bite, but friction is only one part of skating: technique, blade angle, loading, ice surface and the skater’s adaptation also matter. The physics of skate–ice friction is still an active research topic; a simple “pressure melts the ice” explanation is incomplete.": "Hlubší žlábek vytváří výraznější hrany a při kontrolovaných měřeních zpravidla zvyšuje tření mezi nožem a ledem. Může to působit jako větší záběr, tření je však jen jednou součástí bruslení: záleží také na technice, úhlu nože, zatížení, povrchu ledu a přizpůsobení bruslaře. Fyzika tření mezi bruslí a ledem je stále předmětem výzkumu; jednoduché vysvětlení „tlak rozpouští led“ je neúplné.",
    "In a 2010 study, 15 volunteers completed an agility course on three hollow radii. The smallest tested radius (3.18 mm) slowed group performance by about 1.7%; between 9.53 and 22.23 mm, group run times did not differ significantly, and individual responses varied. This was a small study using one test, so it cannot identify a best hollow for every player or predict game performance.": "Ve studii z roku 2010 absolvovalo 15 dobrovolníků dráhu obratnosti se třemi poloměry žlábku. Nejmenší testovaný poloměr (3,18 mm) zpomalil skupinový výkon asi o 1,7 %; mezi 9,53 a 22,23 mm se skupinové časy významně nelišily a individuální reakce byly různé. Šlo o malou studii s jediným testem, proto nemůže určit nejlepší žlábek pro každého hráče ani předpovědět výkon v zápase.",
    "Practical takeaway: use common hollow charts as starting points, not prescriptions. A controlled personal comparison is more informative than copying a pro, a teammate or a single formula.": "Praktický závěr: běžné tabulky žlábků používejte jako výchozí bod, nikoli jako předpis. Kontrolované osobní srovnání poskytne více informací než kopírování profesionála, spoluhráče nebo jediného vzorce.",
    "For advanced players and coaches": "Pro pokročilé hráče a trenéry",
    "How to evaluate a sharpening change": "Jak vyhodnotit změnu broušení",
    "Record the baseline:": "Zaznamenejte výchozí stav:",
    "write down the requested ROH or grind, steel and profile, sharpening date, rink and the problem you want to address.": "zapište požadované ROH nebo typ broušení, nůž a profil, datum broušení, stadion a problém, který chcete řešit.",
    "Ask for quality checks:": "Požádejte o kontrolu kvality:",
    "confirm the hollow is centered, both edges are level, and the burr has been removed. An edge checker is safer and more informative than running a bare finger along a blade.": "ověřte, že je žlábek vystředěný, obě hrany jsou stejně vysoké a otřep byl odstraněn. Měrka hran je bezpečnější a poskytne více informací než přejetí holým prstem po noži.",
    "keep the profile, steel and other setup choices the same while comparing hollows. Test controlled stops, both inside and outside edges, turns in each direction and straight-line glide.": "při porovnávání žlábků ponechte stejný profil, nůž a ostatní nastavení. Vyzkoušejte kontrolovaná zastavení, vnitřní i vnější hrany, zatáčky na obě strany a přímý skluz.",
    "Repeat before deciding:": "Před rozhodnutím test zopakujte:",
    "compare more than one session and note ice conditions. A single practice or one unusual sheet of ice can mislead.": "porovnejte více tréninků a poznamenejte si stav ledu. Jediný trénink nebo neobvyklá ledová plocha mohou zkreslit závěr.",
    "Teams may use athlete-specific setups, but there is no public universal NHL or SHL hollow standard. Copying a professional setting without matching the skater, blade and ice is not evidence-based fitting.": "Týmy mohou používat nastavení přizpůsobená jednotlivým sportovcům, neexistuje však veřejný univerzální standard žlábku NHL nebo SHL. Kopírování profesionálního nastavení bez zohlednění bruslaře, nože a ledu není výběrem založeným na důkazech.",
    "Inspection and care": "Kontrola a údržba",
    "When to sharpen—and how to check safely": "Kdy brousit a jak bezpečně kontrolovat",
    "There is no reliable schedule that fits every skater. Sharpen when edges are damaged or performance has changed, and base the interval on ice time, steel, surface conditions and preference rather than a fixed number of hours.": "Neexistuje spolehlivý rozvrh vhodný pro každého bruslaře. Bruste při poškození hran nebo změně výkonu a interval určujte podle času na ledě, nože, povrchu a preferencí, nikoli pevného počtu hodin.",
    "Look for visible nicks, flattened or rolled edges, and rust after drying.": "Po osušení zkontrolujte viditelné záseky, zploštělé nebo ohnuté hrany a rez.",
    "If turns or stops suddenly feel inconsistent, ask a sharpener to check edge level and the hollow before changing to a different radius.": "Pokud jsou zatáčky nebo zastavení náhle nejisté, požádejte před změnou poloměru brusiče o kontrolu výšky hran a žlábku.",
    "Use a purpose-made edge checker or ask the shop to inspect the steel. Do not slide a bare finger along an edge; freshly sharpened steel can cut.": "Použijte měrku určenou ke kontrole hran nebo požádejte prodejnu o kontrolu nože. Nepřejíždějte holým prstem po hraně; čerstvě nabroušený nůž může pořezat.",
    "Dry the blade after skating and use rigid guards only off the ice. Soft soakers are for storage, not walking.": "Po bruslení nůž osušte a tvrdé chrániče používejte pouze mimo led. Měkké návleky slouží ke skladování, nikoli k chůzi.",
    "Every sharpening removes a small amount of steel. Avoid unnecessary full grinds; ask the sharpener whether a light touch-up can restore the edges and whether the steel still has enough height for future sharpening.": "Každé broušení odstraní malé množství oceli. Vyhněte se zbytečnému úplnému přebroušení; zeptejte se brusiče, zda lze hrany obnovit lehkým přebroušením a zda má nůž dostatečnou výšku pro další broušení.",
    "Beginner guide": "Průvodce pro začátečníky",
    "How to adjust your sharpening": "Jak upravit broušení",
    "If skates repeatedly slip in stops or turns, first ask the shop to check edge condition and level and consider your technique. If those are sound, try one nearby, smaller hollow for more bite. If the edges feel grabby or glide feels laborious, test one nearby, larger hollow. These are clues, not diagnoses.": "Pokud brusle opakovaně podkluzují při zastavení nebo zatáčení, nejprve požádejte prodejnu o kontrolu stavu a výšky hran a zvažte svou techniku. Pokud jsou v pořádku, zkuste pro větší záběr žlábek s nejbližším menším poloměrem. Pokud se hrany nepříjemně zakusují nebo je skluz namáhavý, vyzkoušejte žlábek s nejbližším větším poloměrem. Jde o vodítka, nikoli diagnózy.",
    "1/2 inch (12.7 mm) is a smaller radius and forms a deeper groove than 5/8 inch (15.9 mm). Some skaters perceive more bite and drag at 1/2; 5/8 may feel easier to glide on. Compare them on the same steel and profile, and keep the result that works for your skating.": "Poloměr 1/2 palce (12,7 mm) je menší a vytváří hlubší žlábek než 5/8 palce (15,9 mm). Někteří bruslaři u 1/2 vnímají větší záběr a odpor; při 5/8 může být skluz snazší. Porovnejte je na stejném noži a profilu a ponechte nastavení, které vyhovuje vašemu bruslení.",
    "Find your stick length →": "Zjistěte délku hokejky →",
    "Protect your edges": "Chraňte své hrany",
    "Shop skate care essentials": "Základní pomůcky pro péči o brusle",
    "Use guards, a towel and a skate care kit to help keep freshly sharpened edges clean and dry.": "Používejte chrániče, ručník a sadu pro péči o brusle, aby čerstvě nabroušené hrany zůstaly čisté a suché.",
    "Martin Sjöberg researches and edits this guide. Hockey Tools does not claim that it has been independently reviewed by a professional skate sharpener.": "Rešerše a redakci tohoto průvodce zajišťuje Martin Sjöberg. Hockey Tools netvrdí, že průvodce nezávisle zkontroloval profesionální brusič bruslí.",
    "Federolf & Redmond (2010): Does skate sharpening affect individual skating performance?": "Federolf a Redmond (2010): Ovlivňuje broušení bruslí individuální bruslařský výkon?",
    "Lever et al. (2021): Revisiting mechanics of ice–skate friction": "Lever a kol. (2021): Nový pohled na mechaniku tření mezi ledem a bruslí",
    "BAUER PROSHARP: Radius of hollow and sharpening FAQ": "BAUER PROSHARP: Časté dotazy k poloměru žlábku a broušení",
    "Blackstone Sports: FBV system description (manufacturer source)": "Blackstone Sports: Popis systému FBV (zdroj výrobce)",
    "U.S. patent 4,078,337 (1978): Apparatus for sharpening ice skate blades": "Americký patent 4 078 337 (1978): Zařízení pro broušení nožů bruslí",
    "Historical note: published skate-sharpening advice from 1852": "Historická poznámka: publikovaná rada pro broušení bruslí z roku 1852",
    "Hockey skate sharpening FAQ": "Časté dotazy k broušení hokejových bruslí",
    "What hollow should I use for hockey skates?": "Jaký žlábek mám zvolit pro hokejové brusle?",
    "There is no default that suits every blade and skater. If you have no preference to start from, 5/8 inch (15.9 mm) is one practical comparison point, not a proven best setting. Ask the shop what you currently use and change by one nearby option.": "Neexistuje výchozí nastavení vhodné pro každý nůž a každého bruslaře. Pokud nemáte žádnou výchozí preferenci, 5/8 palce (15,9 mm) je jeden praktický srovnávací bod, nikoli prokázaně nejlepší nastavení. Zeptejte se v prodejně, co nyní používáte, a změňte nastavení o jeden blízký stupeň.",
    "What is the best hockey skate hollow?": "Jaký je nejlepší žlábek hokejových bruslí?",
    "There is no universal best hollow. Weight, blade width, technique, ice, preferred edge feel and the rest of the blade geometry all affect the result. Use a chart or calculator only to choose a starting point.": "Univerzálně nejlepší žlábek neexistuje. Výsledek ovlivňují hmotnost, šířka nože, technika, led, preferovaný pocit z hran i ostatní geometrie nože. Tabulku nebo kalkulačku použijte pouze pro výběr výchozího bodu.",
    "What is the difference between 5/8 and 1/2 skate sharpening?": "Jaký je rozdíl mezi broušením bruslí 5/8 a 1/2?",
    "1/2 inch (12.7 mm) is a smaller radius and cuts a deeper groove than 5/8 inch (15.9 mm). It often feels like more bite and drag; 5/8 often feels like less bite and easier glide. Individual results vary.": "Poloměr 1/2 palce (12,7 mm) je menší a vytváří hlubší žlábek než 5/8 palce (15,9 mm). Bruslaři při něm často vnímají větší záběr a odpor; při 5/8 často vnímají menší záběr a snazší skluz. Individuální výsledky se liší.",
    "How do I choose between 3/4 and 7/8?": "Jak vybrat mezi 3/4 a 7/8?",
    "Both are shallower hollows than 1/2 or 5/8. 7/8 inch (22.2 mm) is shallower than 3/4 inch (19.1 mm) and may feel like less bite. Test a small change with the same steel and profile.": "Oba žlábky jsou mělčí než 1/2 nebo 5/8. Žlábek 7/8 palce (22,2 mm) je mělčí než 3/4 palce (19,1 mm) a může působit menším záběrem. Malou změnu otestujte na stejném noži a profilu.",
    "How often should hockey skates be sharpened?": "Jak často brousit hokejové brusle?",
    "There is no reliable fixed number of hours. Consider edge damage, how often and where you skate, and whether control has changed. Ask the sharpener to inspect the edges rather than sharpening by the calendar alone.": "Neexistuje spolehlivý pevný počet hodin. Zvažte poškození hran, četnost a místo bruslení i případnou změnu kontroly. Požádejte brusiče o kontrolu hran místo broušení pouze podle kalendáře.",
    "Is hollow radius the same as hollow depth?": "Je poloměr žlábku totéž co jeho hloubka?",
    "No. The ROH number is the radius of the circle that shapes the crosswise groove. A smaller radius makes a deeper groove, but actual depth also depends on blade width.": "Ne. Číslo ROH je poloměr kružnice, která tvaruje příčný žlábek. Menší poloměr vytváří hlubší žlábek, skutečná hloubka však závisí také na šířce nože.",
    "Is skate profiling the same as sharpening?": "Je profilování bruslí totéž co broušení?",
    "No. Sharpening sets the crosswise hollow and edges. Profiling shapes the blade’s rocker along its length. They are separate adjustments; see the": "Ne. Broušení vytváří příčný žlábek a hrany. Profilování tvaruje podélné zakřivení nože. Jde o samostatné úpravy; přečtěte si",
    "profiling guide": "průvodce profilováním",
    "How can I tell if my edges are uneven?": "Jak poznám nestejně vysoké hrany?",
    "Ask a qualified sharpener to check edge height with an edge checker. Do not run a bare finger along the blade. A centered hollow and two level edges are quality checks separate from choosing a hollow radius.": "Požádejte kvalifikovaného brusiče o kontrolu výšky hran měrkou. Nepřejíždějte holým prstem po noži. Vystředěný žlábek a stejně vysoké hrany jsou kontroly kvality oddělené od volby poloměru žlábku.",
    "Is Flat Bottom V better than a traditional hollow?": "Je Flat Bottom V lepší než tradiční žlábek?",
    "FBV® is one branded alternative geometry. Its manufacturer describes the design and intended feel, but independent evidence does not establish that it is faster or better for every skater. Confirm the exact system and setting with the shop.": "FBV® je jedna ze značkových alternativních geometrií. Výrobce popisuje její konstrukci a zamýšlený pocit, nezávislé důkazy však neprokazují, že je rychlejší nebo lepší pro každého bruslaře. Přesný systém a nastavení ověřte v prodejně.",
    "Free hockey equipment guide": "Bezplatný průvodce hokejovou výstrojí",
    "Find a standard starting hollow for grip and glide, then learn what to try next when your edges do not feel right.": "Najděte běžný výchozí žlábek pro záběr a skluz a zjistěte, co vyzkoušet, když vám hrany nevyhovují.",
    "Choose your hollow": "Vyberte žlábek",
    "What hollow should I use?": "Jaký žlábek mám zvolit?",
    "The hollow is the curved groove cut between the two edges of a skate blade. A smaller number, such as 1/2 inch, cuts a deeper groove and usually gives more grip. A larger number, such as 3/4 inch, gives a shallower groove and usually more glide.": "Žlábek, někdy označovaný jako dutina nože brusle, je zakřivená drážka vybroušená mezi dvěma hranami. Menší číslo, například 1/2 palce, znamená hlubší žlábek a obvykle větší záběr. Větší číslo, například 3/4 palce, znamená mělčí žlábek a obvykle lepší skluz. Poloměr můžete s brusičem probrat v milimetrech; palcové označení pomáhá při porovnání uvedených hodnot.",
    "There is no single best hockey skate hollow. This calculator applies disclosed heuristics to weight, selected skill level, ice and preference to produce a comparison point. It is not a measured fitting or a proven optimum. Use the result as one starting option, then consider your technique, edge checks and on-ice feel.": "Neexistuje jediný nejlepší žlábek hokejových bruslí. Tato kalkulačka používá zveřejněná orientační pravidla pro hmotnost, zvolenou úroveň dovedností, led a preference, aby nabídla srovnávací bod. Nejde o nastavení podle měření ani prokázané optimum. Výsledek použijte jako jednu z výchozích možností a zohledněte svou techniku, kontrolu hran a pocit na ledě.",
    "See the difference": "Podívejte se na rozdíl",
    "Three important concepts": "Tři důležité pojmy",
    "Cross-section of deep and shallow skate blade hollows": "Příčný řez hlubokým a mělkým žlábkem nože brusle",
    "Deep hollow": "Hluboký žlábek",
    "Hollow = the groove": "Žlábek = drážka",
    "The two edges are separated by a curved groove. A smaller radius cuts deeper and usually creates more edge bite.": "Obě hrany odděluje zakřivená drážka. Menší poloměr vytváří hlubší žlábek a obvykle větší záběr hran.",
    "More grip": "Větší záběr",
    "More glide": "Lepší skluz",
    "Move one step at a time": "Postupujte po jednom kroku",
    "1/2 inch usually gives more bite than 5/8 inch. 3/4 and 7/8 inch move the balance toward glide and less drag.": "Žlábek 1/2 palce obvykle poskytuje větší záběr než 5/8 palce. Hodnoty 3/4 a 7/8 palce posouvají rovnováhu směrem ke skluzu a menšímu odporu.",
    "Test stops and turns": "Vyzkoušejte zastavení a zatáčky",
    "Trust controlled feel": "Sledujte pocit při kontrolované jízdě",
    "Test the same stops and turns for several sessions. Keep the rest of the setup unchanged and record what improved or worsened.": "Po několik tréninků zkoušejte stejná zastavení a zatáčky. Ostatní nastavení ponechte beze změny a zaznamenejte, co se zlepšilo nebo zhoršilo.",
    "Calculator estimate": "Odhad kalkulačky",
    "Find your starting hollow": "Zjistěte výchozí žlábek",
    "Ice conditions": "Stav ledu",
    "Preference": "Preference",
    "Find my hollow": "Zjistit výchozí žlábek",
    "Estimated starting hollow": "Odhadovaný výchozí žlábek",
    "Suggested test band (±1/8 in; not a confidence interval):": "Navržené testovací rozmezí (±1/8 palce; nejde o interval spolehlivosti):",
    "Change one variable at a time and tell your sharpener exactly what you felt on the ice.": "Měňte vždy jen jednu proměnnou a řekněte brusiči přesně, co jste na ledě cítili.",
    "Skate sharpening chart": "Tabulka broušení bruslí",
    "These are comparison points, not prescriptions. The same radius can feel different with another blade width, technique, sharpening quality or ice surface.": "Jde o srovnávací body, nikoli pevná doporučení. Stejný poloměr může působit odlišně při jiné šířce nože, technice, kvalitě broušení nebo povrchu ledu.",
    "Hollow (ROH)": "Žlábek (ROH)",
    "Typical comparison": "Typické srovnání",
    "May suit when": "Může vyhovovat, když",
    "Trade-off to assess": "Co je třeba zvážit",
    "Testing note": "Poznámka k testování",
    "Deeper groove": "Hlubší žlábek",
    "You want a strong bite feel": "Chcete výrazný pocit záběru",
    "More drag; may feel grabby": "Větší odpor; brusle se mohou nepříjemně zakusovat",
    "A substantial change from common starting options": "Výrazná změna oproti běžným výchozím možnostem",
    "More bite than larger ROH": "Větší záběr než větší ROH",
    "You prefer a grip-first feel": "Upřednostňujete záběr",
    "Less glide than a shallower hollow for many skaters": "Pro mnoho bruslařů horší skluz než u mělčího žlábku",
    "Compare with 5/8 on the same steel and profile": "Porovnejte s 5/8 na stejném noži a profilu",
    "Middle-of-range option": "Možnost uprostřed rozmezí",
    "You need a practical comparison point": "Potřebujete praktický srovnávací bod",
    "Not a guaranteed balance for every player": "Nezaručuje vyváženost pro každého hráče",
    "Record how it feels before changing": "Před změnou zaznamenejte své pocity",
    "Shallower groove": "Mělčí žlábek",
    "You prefer a glide-first feel": "Upřednostňujete skluz",
    "May feel like less bite than a smaller ROH": "Může působit méně záběrně než menší ROH",
    "Change gradually and test edge control": "Měňte nastavení postupně a ověřujte kontrolu hran",
    "Shallower still": "Ještě mělčí",
    "You want to test a flatter feel": "Chcete vyzkoušet plošší pocit",
    "May feel less secure in some turns": "V některých zatáčkách může působit méně jistě",
    "Preference and steel geometry matter": "Záleží na preferencích a geometrii nože",
    "This is a starting suggestion for the hollow ground across the blade. It is not a recommendation for the blade profile along its length. A smaller hollow radius makes a deeper groove and usually more bite; a larger radius makes a shallower groove and usually more glide.": "Jde o výchozí návrh žlábku broušeného napříč nožem, nikoli doporučení jeho podélného profilu. Menší poloměr vytváří hlubší žlábek a obvykle větší záběr; větší poloměr vytváří mělčí žlábek a obvykle lepší skluz.",
    "Tell your sharpener the hollow you use now and what you notice: slipping on turns, heavy glide, or comfortable balance.": "Řekněte brusiči, jaký žlábek nyní používáte a čeho si všímáte: podkluzování v zatáčkách, těžkého skluzu nebo příjemné rovnováhy.",
    "Change only one step at a time, keep a note of the result, and ask a qualified skate sharpener if you are unsure.": "Měňte nastavení vždy jen o jeden krok, výsledek si zapište a v případě nejistoty se poraďte s kvalifikovaným brusičem.",
    "Use the chart below as a comparison, not a guarantee. Your weight, technique, blade and ice can change how the same hollow feels.": "Následující tabulku použijte ke srovnání, nikoli jako záruku. Pocit ze stejného žlábku mohou změnit vaše hmotnost, technika, nůž a led.",
    "The geometry": "Geometrie",
    "What a skate sharpening changes": "Co broušení brusle mění",
    "A conventional radius-of-hollow (ROH) sharpening grinds a shallow concave groove across the bottom of the steel. The groove leaves two ridges, called the inside and outside edges. Those edges provide the angled contact the skater uses to push, turn and stop.": "Běžné broušení s daným poloměrem žlábku (ROH) vytváří napříč spodní stranou nože mělkou vydutou drážku. Na jejích stranách zůstávají dvě hrany, vnitřní a vnější. Ty umožňují šikmý kontakt s ledem, který bruslař využívá k odrazu, zatáčení a zastavení.",
    "Hollow depth": "Hloubka žlábku",
    "ROH is the radius of the circle used to shape the groove, not the groove’s depth. A smaller radius makes a deeper hollow; a larger radius makes a shallower one. The depth also depends on blade width.": "ROH je poloměr kružnice použité k vytvoření žlábku, nikoli jeho hloubka. Menší poloměr vytváří hlubší žlábek, větší mělčí. Hloubka závisí také na šířce nože.",
    "Level and centered edges": "Stejně vysoké hrany a vystředěný žlábek",
    "A good sharpening aims to leave both edges at the same height and the hollow centered across the steel. Hollow radius and edge level are separate checks: the right radius can still feel wrong if the edges are uneven or the groove is off-center.": "Cílem kvalitního broušení je ponechat obě hrany ve stejné výšce a žlábek vystředěný napříč nožem. Poloměr žlábku a výška hran jsou samostatné kontroly: i správný poloměr může působit špatně, pokud jsou hrany nestejné nebo žlábek mimo střed.",
    "Sharpening versus profiling": "Broušení a profilování",
    "Hollow is the crosswise shape under the blade. Profiling is the blade’s lengthwise rocker from toe to heel. Sharpening does not choose a player’s profile, and profiling does not set the hollow. See the": "Žlábek je příčný tvar pod nožem. Profilování upravuje podélné zakřivení nože od špičky k patě. Broušení neurčuje profil hráče a profilování neurčuje žlábek. Podívejte se na",
    "skate profiling guide": "průvodce profilováním bruslí",
    "Why “1/2 inch” is not a half-inch-deep groove": "Proč „1/2 palce“ neznamená půl palce hluboký žlábek",
    "It names a circle radius: 1/2 inch equals 12.7 mm. For an ideal circular hollow, the depth can be estimated from the blade’s width": "Označuje poloměr kružnice: 1/2 palce odpovídá 12,7 mm. U ideálního kruhového žlábku lze hloubku odhadnout ze šířky nože",
    "and hollow radius": "a poloměru žlábku",
    "This geometry explains why the same labeled ROH can form a slightly different edge angle on blades of different widths. Real sharpening also depends on machine setup, blade alignment and finishing.": "Tato geometrie vysvětluje, proč stejné označení ROH může na různě širokých nožích vytvořit mírně odlišný úhel hrany. Skutečné broušení závisí také na nastavení stroje, vyrovnání nože a dokončení.",
    "Compare the methods": "Porovnejte metody",
    "Traditional hollow, flat-bottom shapes and profiling": "Tradiční žlábek, ploché tvary a profilování",
    "These terms describe different things. Ask the shop what geometry its machine will put on your specific steel; brand names and numeric settings are not always interchangeable.": "Tyto pojmy popisují různé věci. Zeptejte se v prodejně, jakou geometrii stroj vytvoří na vašem konkrétním noži; názvy značek a číselná nastavení nejsou vždy zaměnitelná.",
    "Adjustment": "Úprava",
    "What is shaped": "Co se tvaruje",
    "What it can change": "Co může změnit",
    "What to keep in mind": "Na co pamatovat",
    "Traditional ROH": "Tradiční ROH",
    "Concave groove across the blade": "Vydutý žlábek napříč nožem",
    "Edge geometry and the player’s balance of bite and glide": "Geometrii hran a rovnováhu mezi záběrem a skluzem",
    "Smaller radius means a deeper groove; it does not guarantee better turning or speed.": "Menší poloměr znamená hlubší žlábek; nezaručuje lepší zatáčení ani rychlost.",
    "Flat-bottom / V-style grind": "Ploché broušení / broušení typu V",
    "A flatter central land with defined edges; exact shapes vary by system": "Plošší střední plocha s vymezenými hranami; přesné tvary se liší podle systému",
    "A different combination of glide feel and edge engagement": "Jinou kombinaci pocitu ze skluzu a záběru hran",
    "FBV® is a Blackstone trademarked system. Performance language on manufacturer pages is a product claim, not independent proof that it is faster or better for every skater.": "FBV® je ochrannou známkou označený systém společnosti Blackstone. Údaje o výkonu na stránkách výrobce jsou tvrzením o výrobku, nikoli nezávislým důkazem, že je rychlejší nebo lepší pro každého bruslaře.",
    "Blade profiling": "Profilování nože",
    "The lengthwise rocker from toe to heel": "Podélné zakřivení od špičky k patě",
    "Where the blade contacts the ice and how it feels during acceleration, turns and glide": "Místo kontaktu nože s ledem a pocit při zrychlení, zatáčení a skluzu",
    "This is a separate operation. It can be changed without choosing a new hollow.": "Jde o samostatný úkon. Lze jej změnit bez volby nového žlábku.",
    "A different grind may feel unfamiliar even when it is technically even. Change one setup variable at a time and allow repeated sessions before judging it.": "Jiné broušení může působit nezvykle, i když je technicky rovnoměrné. Měňte vždy jednu proměnnou nastavení a před hodnocením absolvujte několik tréninků.",
    "Find the correct hockey stick length for your height, skates, age group and playing position.": "Najděte vhodnou délku hokejky podle výšky, bruslí, věkové kategorie a herního postu.",
    "Choose the right size": "Vyberte správnou velikost",
    "How long should my hockey stick be?": "Jak dlouhá má být moje hokejka?",
    "The right stick length helps you skate, handle the puck and shoot with a balanced stance. A common starting point is around the chin with skates on, but height, age, position and personal preference all matter.": "Správná délka hokejky pomáhá bruslit, ovládat puk a střílet ve vyváženém postoji. Běžným výchozím bodem je délka přibližně po bradu v bruslích, záleží však také na výšce, věku, postu a osobních preferencích.",
    "Use this calculator before you shop, then confirm the actual stick in your skating stance. A stick that is too long can be hard to control; one that is too short may reduce reach and leverage.": "Kalkulačku použijte před nákupem a konkrétní hokejku potom ověřte v bruslařském postoji. Příliš dlouhá hokejka se může špatně ovládat; příliš krátká může zmenšit dosah a páku.",
    "See the fit": "Podívejte se na správné nastavení",
    "Check the stick in a natural stance": "Zkontrolujte hokejku v přirozeném postoji",
    "Hockey stick length with skates on": "Délka hokejky v bruslích",
    "Nose": "Nos",
    "Chin": "Brada",
    "Flat blade contact": "Plochý kontakt čepele s ledem",
    "Skates on: check chin and blade": "V bruslích: zkontrolujte bradu a čepel",
    "With skates on, many players start near the chin or slightly toward the nose. The blade should sit naturally on the ice.": "V bruslích mnoho hráčů začíná s délkou přibližně po bradu nebo o něco blíže k nosu. Čepel by měla přirozeně doléhat na led.",
    "Blade": "Čepel",
    "Flat and stable": "Plochá a stabilní",
    "Stance": "Postoj",
    "Hands feel natural": "Přirozená poloha rukou",
    "Top": "Konec hole",
    "Control or reach": "Kontrola nebo dosah",
    "Three checks before cutting": "Tři kontroly před zkrácením",
    "Confirm blade contact, skating posture and puck control before a permanent cut. The preferred top position can differ by position and preference.": "Před nevratným zkrácením ověřte kontakt čepele s ledem, bruslařský postoj a kontrolu puku. Upřednostňovaná výška konce hole se může lišit podle postu a osobních preferencí.",
    "Calculate your stick length": "Vypočítejte si délku hokejky",
    "Player height": "Výška hráče",
    "Enter height in centimetres.": "Zadejte výšku v centimetrech.",
    "Skates on or off?": "S bruslemi, nebo bez?",
    "Playing position": "Herní post",
    "Calculate stick length": "Vypočítat délku hokejky",
    "Recommended stick length": "Doporučená délka hokejky",
    "Acceptable range:": "Přijatelné rozmezí:",
    "Check flex for this length →": "Ověřte flex pro tuto délku →",
    "With skates on, many players prefer the top near the chin. Always check blade contact and stance before cutting.": "V bruslích mnoho hráčů upřednostňuje konec hole přibližně u brady. Před zkrácením vždy zkontrolujte kontakt čepele s ledem a postoj.",
    "Buying guide": "Průvodce nákupem",
    "How to choose the correct hockey stick length": "Jak vybrat správnou délku hokejky",
    "Stand in your skates with the blade on the ice and your hands in a natural hockey stance. For many forwards, the shaft reaches around the chin. A player who wants more reach, poke-check range or leverage may prefer closer to the nose.": "Postavte se v bruslích s čepelí na ledě a rukama v přirozeném hokejovém postoji. Mnohým útočníkům sahá hůl přibližně po bradu. Hráč, který chce větší dosah, dosah při vypichování puku nebo páku, může preferovat délku blíže k nosu.",
    "Hockey stick length buying tips": "Tipy pro nákup hokejky správné délky",
    "Buy for today’s stance:": "Vybírejte pro současný postoj:",
    "do not choose an excessively long stick just to grow into it.": "nevybírejte příliš dlouhou hokejku jen proto, aby do ní hráč dorostl.",
    "Remember flex:": "Pamatujte na flex:",
    "cutting a stick shorter makes it feel stiffer, which can affect shooting.": "zkrácená hokejka působí tužší, což může ovlivnit střelbu.",
    "Check the blade:": "Zkontrolujte čepel:",
    "the blade should sit flat while skating and handling the puck.": "při bruslení a práci s pukem by měla čepel doléhat na led.",
    "Position is a preference:": "Post je vodítko, ne pravidlo:",
    "defense players often add length, while forwards may favor control.": "obránci často volí delší hokejku, zatímco útočníci mohou upřednostňovat kontrolu.",
    "Calculate your stick flex →": "Vypočítejte flex hokejky →",
    "Find sticks by size": "Najděte hokejky podle velikosti",
    "Compare youth, junior, intermediate and senior sticks after checking your target length and flex.": "Po ověření požadované délky a flexu porovnejte dětské, juniorské, intermediate a seniorské hokejky.",
    "Use this measurement to narrow your options, then check the actual stick in your normal skating stance. Body proportions and preference are not captured by height alone.": "Pomocí tohoto rozměru zužte výběr a konkrétní hokejku pak zkontrolujte v běžném bruslařském postoji. Samotná výška nevystihuje tělesné proporce ani osobní preference.",
    "Stand in skates with the blade on a flat surface. Check that the blade sits naturally and that you can handle the puck without changing your posture.": "Postavte se v bruslích s čepelí na rovné ploše. Zkontrolujte, zda čepel přirozeně doléhá a zda můžete ovládat puk bez změny postoje.",
    "Treat the result as a fitting aid, not a required measurement. If you are buying for a child, recheck fit as they grow rather than choosing an overly long stick to grow into.": "Výsledek berte jako pomůcku při výběru, nikoli povinný rozměr. Při nákupu pro dítě průběžně kontrolujte velikost podle růstu místo výběru příliš dlouhé hokejky do zásoby.",
    "Before cutting, check the finished length and consider the change in flex. Ask a qualified shop to help if you are unsure.": "Před zkrácením zkontrolujte konečnou délku a zvažte změnu flexu. Pokud si nejste jisti, požádejte o pomoc odbornou prodejnu.",
    "Hockey stick sizing chart": "Tabulka velikostí hokejek",
    "This youth hockey stick size chart and adult reference provide broad starting points. Always prioritize the player’s actual height and comfortable stance.": "Tato tabulka velikostí dětských hokejek a orientační přehled pro dospělé nabízejí široké výchozí hodnoty. Vždy upřednostněte skutečnou výšku hráče a pohodlný postoj.",
    "Category": "Kategorie",
    "Typical height": "Typická výška",
    "Stick class": "Velikostní řada hokejky",
    "Approx. length": "Přibližná délka",
    "Intermediate": "Intermediate",
    "Senior": "Senior",
    "Defense preference": "Preference obránce",
    "Any category": "Libovolná kategorie",
    "Same class": "Stejná řada",
    "Add about 1–2 in": "Přidejte přibližně 1–2 palce",
    "Hockey stick length FAQ": "Časté dotazy k délce hokejky",
    "For many players, the stick reaches around the chin while wearing skates. Forwards may choose slightly shorter for control, while defense players often prefer extra reach.": "Mnoha hráčům sahá hokejka v bruslích přibližně po bradu. Útočníci mohou pro lepší kontrolu volit o něco kratší, obránci často preferují větší dosah.",
    "Should a hockey stick reach my chin or nose?": "Má mi hokejka sahat po bradu, nebo po nos?",
    "With skates on, the top commonly lands between the chin and nose. Chin height favors handling; closer to the nose provides more reach and leverage.": "V bruslích konec hole běžně sahá mezi bradu a nos. Výška po bradu usnadňuje ovládání; blíže k nosu poskytuje větší dosah a páku.",
    "Do defense players need a longer stick?": "Potřebují obránci delší hokejku?",
    "Many defense players prefer one or two extra inches for poke checks and reach, but the player must still be able to control the puck comfortably.": "Mnoho obránců dává přednost délce navíc o jeden až dva palce kvůli vypichování a dosahu, hráč však stále musí být schopen pohodlně ovládat puk.",
    "What size hockey stick does a youth player need?": "Jakou velikost hokejky potřebuje mladý hráč?",
    "Use height, age group and actual stance together. Avoid choosing an excessively long stick for growth because it can hurt control and change flex.": "Zohledněte současně výšku, věkovou kategorii a skutečný postoj. Nevybírejte příliš dlouhou hokejku do zásoby, protože může zhoršit kontrolu a změnit flex.",
    "Can I cut a hockey stick shorter?": "Mohu hokejku zkrátit?",
    "Yes, but cutting makes it feel stiffer. Measure and test the desired length before making a permanent cut.": "Ano, zkrácením však bude působit tužší. Před nevratným zkrácením požadovanou délku změřte a vyzkoušejte.",
    "Free hockey equipment calculator": "Bezplatná kalkulačka hokejové výstroje",
    "Wondering what flex hockey stick you should use? Enter your details to get a recommended flex, practical range and an explanation you can use when shopping.": "Přemýšlíte, jaký flex hokejky zvolit? Zadejte své údaje a získáte doporučený flex, praktické rozmezí a vysvětlení, které můžete využít při nákupu.",
    "Find your starting point": "Začněte s výběrem flexu",
    "What flex hockey stick should I use?": "Jaký flex hokejky bych měl zvolit?",
    "Stick flex describes how much a shaft bends under load. The right flex helps you load shots without sacrificing accuracy, puck control or comfort. This hockey stick flex calculator combines the traditional weight-based rule with height, age group, skill level and playing style.": "Flex označuje tvrdost hokejky a popisuje, jak moc se hůl při zatížení prohne. Pro tělo hokejky se používá také označení shaft. Správný flex vám pomůže hokejku při střelbě prohnout bez ztráty přesnosti, kontroly puku nebo pohodlí. Kalkulačka kombinuje tradiční pravidlo podle hmotnosti s výškou, věkovou kategorií, úrovní dovedností a herním stylem.",
    "Results are a starting recommendation, not a strict rule. Try a nearby flex when possible, especially if you cut the stick shorter or are between age categories.": "Výsledek je výchozí doporučení, nikoli pevné pravidlo. Pokud můžete, vyzkoušejte i blízký flex, zejména pokud hokejku zkracujete nebo jste mezi věkovými kategoriemi.",
    "See how flex works": "Podívejte se, jak flex funguje",
    "Load, bend and final stick length": "Zatížení, prohnutí a konečná délka hokejky",
    "Shaft load, flex and final length work together. A shorter stick usually feels stiffer even when the printed flex stays the same.": "Zatížení hole, flex a konečná délka spolu souvisejí. Kratší hokejka obvykle působí tužší, i když uvedený flex zůstává stejný.",
    "Personalized recommendation": "Individuální doporučení",
    "Calculate your stick flex": "Vypočítejte si flex hokejky",
    "Player weight": "Hmotnost hráče",
    "Height": "Výška",
    "Final stick length (optional)": "Konečná délka hokejky (nepovinné)",
    "Add the expected length after cutting to account for the change in effective stiffness.": "Zadejte očekávanou délku po zkrácení, aby se zohlednila změna vnímané tuhosti hokejky.",
    "Age group": "Věková kategorie",
    "Skill level": "Úroveň dovedností",
    "Playing style": "Herní styl",
    "Calculate recommended flex": "Vypočítat výchozí flex",
    "Your recommendation": "Vaše doporučení",
    "Flex range:": "Rozmezí flexu:",
    "Enter your details to see your personalized explanation.": "Zadejte své údaje pro zobrazení individuálního vysvětlení.",
    "Test the recommended flex and one step above or below. Cutting a stick shorter makes it feel stiffer.": "Vyzkoušejte doporučený flex i o stupeň vyšší nebo nižší. Zkrácená hokejka působí tužší.",
    "What to do next": "Co dál",
    "How to interpret the recommendation": "Jak doporučení interpretovat",
    "Treat this number as a starting point, not a rule. Stick flex labels and feel can vary between models, and the calculator cannot assess your shooting technique or comfort.": "Toto číslo berte jako výchozí bod, nikoli pravidlo. Označení flexu a výsledný pocit se mohou mezi modely lišit a kalkulačka nedokáže posoudit vaši techniku střelby ani pohodlí.",
    "Check the flex and length information for the exact stick model you are considering.": "Ověřte údaje o flexu a délce konkrétního modelu hokejky, který zvažujete.",
    "If possible, compare the recommendation with one nearby softer and one stiffer option, and choose the one you can load comfortably.": "Pokud můžete, porovnejte doporučení s blízkou měkčí a tužší variantou a vyberte tu, kterou dokážete pohodlně prohnout.",
    "Decide on your final stick length before cutting. Shortening a shaft makes it feel stiffer; ask a shop if you are unsure.": "Před zkrácením se rozhodněte pro konečnou délku hokejky. Zkrácená hůl působí tužší; pokud si nejste jisti, poraďte se v prodejně.",
    "Common hockey stick flex recommendations": "Běžná doporučení flexu hokejky",
    "Use these broad ranges as a youth hockey stick flex chart and senior hockey stick flex chart. Player strength and final stick height can move the best choice.": "Tato široká rozmezí použijte jako orientační tabulku flexu mládežnických a seniorských hokejek. Nejvhodnější volbu může ovlivnit síla hráče a konečná délka hokejky.",
    "Common flex": "Běžný flex",
    "Best starting point": "Nejlepší výchozí bod",
    "Easy to load": "Snadné prohnutí",
    "Balanced control": "Vyvážená kontrola",
    "Comfort and release": "Pohodlí a uvolnění střely",
    "Load and stability": "Prohnutí a stabilita",
    "Strength and power": "Síla a razance",
    "Understand your result": "Porozumějte svému výsledku",
    "How to choose the best hockey stick flex": "Jak vybrat nejlepší flex hokejky",
    "A lower flex is easier to bend and can help younger, lighter or quick-release players load the shaft. A higher flex can feel more stable and powerful when a strong player can consistently bend it.": "Hokejka s nižším flexem se snadněji prohýbá a může mladším, lehčím nebo rychle střílejícím hráčům pomoci hokejku při střele zatížit. Hokejka s vyšším flexem může působit stabilněji a razantněji, pokud ji silný hráč dokáže opakovaně prohnout.",
    "Three flex adjustments that matter": "Tři důležité faktory ovlivňující flex",
    "Stick height:": "Délka hokejky:",
    "cutting the shaft shorter increases the effective stiffness.": "zkrácení hokejky zvyšuje její vnímanou tuhost.",
    "beginners often benefit from a forgiving flex, while experienced shooters may prefer more stability.": "začátečníkům často vyhovuje poddajnější flex, zatímco zkušení střelci mohou dát přednost větší stabilitě.",
    "Playing style:": "Herní styl:",
    "quick-release players usually test softer; power shooters may test stiffer.": "hráči střílející rychle obvykle zkoušejí měkčí flex; siloví střelci mohou zkusit tužší.",
    "Check your stick length →": "Ověřte délku hokejky →",
    "Use your result as a filter when comparing youth, junior and senior sticks from hockey retailers.": "Při porovnávání dětských, juniorských a seniorských hokejek u prodejců použijte svůj výsledek jako filtr.",
    "Fact-check and sources": "Ověření informací a zdroje",
    "Hockey stick flex FAQ": "Časté dotazy k flexu hokejky",
    "Use weight and final stick length as rough references, then adjust for age, height, strength, skill and playing style. Test a small range rather than treating one number as exact.": "Hmotnost a konečnou délku hokejky použijte jako hrubé vodítko a přihlédněte k věku, výšce, síle, dovednostem a hernímu stylu. Vyzkoušejte malé rozmezí místo toho, abyste jedno číslo považovali za přesné.",
    "What is the best hockey stick flex?": "Jaký je nejlepší flex hokejky?",
    "The best flex is the one you can load comfortably while maintaining accuracy and puck control. Softer is not always better, and stiffer is not automatically more powerful.": "Nejlepší flex je takový, při kterém dokážete hokejku pohodlně prohnout a zároveň zachovat přesnost a kontrolu puku. Měkčí není vždy lepší a tužší neznamená automaticky razantnější.",
    "What flex should a youth hockey player use?": "Jaký flex by měl používat mladý hokejista?",
    "Youth players generally need a softer flex they can bend without forcing the shot. Weight, height and confidence should guide the final choice.": "Mladí hráči obvykle potřebují hokejku s měkčím flexem, kterou dokážou prohnout bez násilného pohybu při střelbě. Konečný výběr by měl zohlednit hmotnost, výšku a jistotu hráče.",
    "Does cutting a stick change flex?": "Změní zkrácení hokejky flex?",
    "Yes. Cutting the shaft shorter makes it feel stiffer, so choose and test the final stick length before making a large cut.": "Ano. Zkrácená hůl působí tužší, proto před výrazným zkrácením vyberte a vyzkoušejte konečnou délku.",
    "How do I use a senior hockey stick flex chart?": "Jak používat tabulku flexu seniorských hokejek?",
    "Match your approximate weight to a range, then adjust for shooting style, strength and stick length. Our calculator combines those factors for a more personalized starting point.": "Najděte rozmezí odpovídající přibližné hmotnosti a poté zohledněte styl střelby, sílu a délku hokejky. Naše kalkulačka tyto faktory kombinuje pro osobnější výchozí doporučení.",
    "Share Hockey Tools": "Sdílejte Hockey Tools",
    "Embed the flex calculator": "Vložte kalkulačku flexu",
    "Add the interactive Hockey Tools flex calculator to your club or shop website. The embed includes a clickable logo and a link to hockeytools.org.": "Přidejte interaktivní kalkulačku flexu Hockey Tools na web svého klubu nebo prodejny. Vložený prvek obsahuje klikací logo a odkaz na hockeytools.org.",
    "Copy and paste this code into your website:": "Zkopírujte a vložte tento kód na svůj web:",
    "Copy embed code": "Zkopírovat kód pro vložení",
    "Practical hockey equipment guides": "Praktičtí průvodci hokejovou výstrojí",
    "Make informed choices about hockey equipment.": "Vybírejte hokejovou výstroj s přehledem.",
    "Free calculators and practical guides help players, parents and coaches find a starting point for stick flex, stick length, skate sharpening and skate profiling.": "Bezplatné kalkulačky a praktičtí průvodci pomáhají hráčům, rodičům a trenérům najít výchozí nastavení flexu a délky hokejky, broušení a profilování bruslí.",
    "Calculate stick flex": "Vypočítat flex hokejky",
    "Explore skate profiling": "Poznejte profilaci bruslí",
    "A better setup": "Nastavte si výstroj",
    "Build your hockey setup in four steps": "Nastavte si hokejovou výstroj ve čtyřech krocích",
    "Choose stick flex": "Vyberte flex hokejky",
    "Balance load, control and shooting style.": "Zvažte prohnutí, kontrolu a styl střelby.",
    "Find stick length": "Najděte délku hokejky",
    "Check reach and blade contact in your stance.": "Zkontrolujte dosah a kontakt čepele s ledem ve svém postoji.",
    "Select skate sharpening": "Zvolte broušení bruslí",
    "Choose a starting hollow for grip and glide.": "Vyberte výchozí žlábek pro záběr a skluz.",
    "Understand skate profiling": "Poznejte profilaci bruslí",
    "Review rocker, pitch and blade contact.": "Seznamte se se zakřivením, náklonem a kontaktem nože s ledem.",
    "Free hockey tools and guides": "Bezplatné hokejové nástroje a průvodci",
    "Choose a practical starting point": "Začněte s výběrem výstroje",
    "Hockey Stick Flex Calculator": "Kalkulačka flexu hokejky",
    "Find a practical starting flex based on weight, position and playing style.": "Najděte praktický výchozí flex podle hmotnosti, věku a herního stylu.",
    "Calculate flex →": "Vypočítejte flex →",
    "Hockey Stick Length Calculator": "Kalkulačka délky hokejky",
    "Learn where your stick should reach in skates and in shoes.": "Zjistěte, kam by měla hokejka sahat v bruslích a v botách.",
    "Find stick length →": "Zjistěte délku hokejky →",
    "Skate Sharpening Guide": "Průvodce broušením bruslí",
    "Choose a starting hollow for grip, glide, weight and ice conditions.": "Vyberte výchozí žlábek podle záběru, skluzu, hmotnosti a stavu ledu.",
    "Choose a hollow →": "Vyberte žlábek →",
    "Hockey Skate Profiling Guide": "Průvodce profilováním hokejových bruslí",
    "Understand blade profiles, rocker, pitch and how to discuss a change with your skate technician.": "Porozumějte profilům nožů, jejich zakřivení a náklonu a zjistěte, jak změnu probrat s brusičem.",
    "Explore skate profiling →": "Poznejte profilaci bruslí →",
    "Understand the basics": "Poznejte základy",
    "What each equipment adjustment changes": "Co jednotlivé úpravy výstroje mění",
    "These settings affect different parts of your equipment. Knowing which one you are changing makes advice easier to compare.": "Tato nastavení ovlivňují různé části výstroje. Když víte, které měníte, snáze porovnáte jednotlivá doporučení.",
    "Setting": "Nastavení",
    "What it changes": "Co mění",
    "What it does not tell you": "Co vám neřekne",
    "Start here": "Začněte zde",
    "Stick flex": "Flex hokejky",
    "How the shaft bends under load. The rating is a starting reference, but it does not capture every model’s bending and torsional behavior.": "Jak se hůl při zatížení prohýbá. Udávaný flex je výchozí orientační údaj, ale nevystihuje veškeré chování jednotlivých modelů při ohybu a kroucení.",
    "It does not guarantee shot speed. Stick length and construction matter too.": "Nezaručuje rychlost střely. Záleží také na délce a konstrukci hokejky.",
    "Flex calculator": "Kalkulačka flexu",
    "Stick length": "Délka hokejky",
    "Reach, leverage and where the blade meets the ice in your skating stance.": "Dosah, páku a místo, kde se čepel v bruslařském postoji dotýká ledu.",
    "There is no single correct height for every position or player; cutting the shaft also changes its feel.": "Neexistuje jediná správná délka pro všechny posty a hráče; zkrácení hokejky navíc mění její vnímanou tuhost.",
    "Length calculator": "Kalkulačka délky",
    "Hollow / sharpening": "Žlábek / broušení",
    "The groove across the blade that forms the two edges. A smaller hollow radius makes a deeper groove; ice, technique and load also affect grip.": "Příčný žlábek na noži, který vytváří dvě hrany. Menší poloměr žlábku znamená hlubší žlábek; záběr ovlivňují také led, technika a zatížení.",
    "It does not change the blade’s lengthwise rocker or profile.": "Nemění podélné zakřivení ani profil nože.",
    "Sharpening guide": "Průvodce broušením",
    "Profile / rocker": "Profil / zakřivení",
    "The blade’s lengthwise curve from toe to heel, which changes how its contact region moves as you skate.": "Podélná křivka nože od špičky k patě, která mění, jak se při bruslení posouvá jeho kontaktní oblast.",
    "It does not sharpen the edges or specify the hollow. A profile name alone may not give its exact geometry.": "Neostří hrany ani neurčuje žlábek. Samotný název profilu nemusí vystihovat jeho přesnou geometrii.",
    "Profiling guide": "Průvodce profilováním",
    "A 2014 bench study found different bending and torsional responses in two sticks with similar published flex ratings; it did not test shooting performance.": "Laboratorní studie z roku 2014 zjistila rozdílné chování při ohybu a kroucení u dvou hokejek s podobným udávaným flexem; výkon při střelbě netestovala.",
    "Behrmann et al., stick bending and torsion study": "Behrmann a kol., studie ohybu a kroucení hokejek",
    "For a useful comparison, write down the actual model and setup, change one setting at a time, and judge comfort and control as well as any timed drill.": "Pro užitečné srovnání si zapište přesný model a nastavení, měňte vždy jen jednu věc a kromě měřených cvičení hodnoťte i pohodlí a kontrolu.",
    "Made for players, parents and coaches": "Pro hráče, rodiče a trenéry",
    "Clear guidance. No one-size-fits-all answers.": "Srozumitelné rady. Žádné univerzální odpovědi.",
    "Youth players": "Mladí hráči",
    "Adult recreational players": "Dospělí rekreační hráči",
    "Competitive players": "Soutěžní hráči",
    "Parents": "Rodiče",
    "Hockey coaches": "Hokejoví trenéři",
    "Every calculator gives a starting point, not a personal fitting. Compare small changes, consider comfort and technique, and ask a qualified coach or skate sharpener when unsure.": "Každá kalkulačka nabízí výchozí bod, nikoli individuální výběr výstroje. Porovnávejte malé změny, zohledněte pohodlí a techniku a v případě nejistoty se poraďte s kvalifikovaným trenérem nebo brusičem.",
    "Read how we research recommendations and handle uncertainty.": "Zjistěte, jak tvoříme doporučení a posuzujeme nejistotu.",
    "Guides for better-informed choices": "Průvodci pro informovanější výběr",
    "Go deeper on hockey equipment": "Prozkoumejte hokejovou výstroj podrobněji",
    "Youth hockey stick sizing": "Velikost hokejky pro mladé hráče",
    "Compare stick length and flex considerations for young players.": "Porovnejte, co je důležité při výběru délky a flexu hokejky pro mladé hráče.",
    "Hockey stick flex by weight": "Flex hokejky podle hmotnosti",
    "Use broad weight ranges as a starting reference, not a fixed rule.": "Široká hmotnostní rozmezí používejte jako výchozí orientaci, nikoli jako pevné pravidlo.",
    "View the flex chart →": "Prohlédněte si tabulku flexu →",
    "5/8 vs 1/2 skate sharpening": "Broušení bruslí 5/8 vs. 1/2",
    "Understand how hollow radius affects the balance between grip and glide.": "Zjistěte, jak poloměr žlábku ovlivňuje rovnováhu mezi záběrem a skluzem.",
    "Compare hollow sizes →": "Porovnat poloměry žlábku →",
    "A short equipment history": "Stručná historie výstroje",
    "How hockey sticks changed": "Jak se hokejky vyvíjely",
    "One documented example of equipment evolution: materials and construction changed what manufacturers could tune, while player technique and preference remained central.": "Jeden doložený příklad vývoje výstroje: materiály a konstrukce změnily možnosti výrobců, zatímco technika a preference hráče zůstaly zásadní.",
    "Period": "Období",
    "Documented development": "Doložený vývoj",
    "Why it matters": "Proč na tom záleží",
    "Traditional era": "Tradiční éra",
    "Wooden sticks, including laminated constructions, were the familiar baseline before newer shaft materials became prominent.": "Dřevěné hokejky včetně vrstvených konstrukcí byly běžným standardem před nástupem novějších materiálů hole.",
    "Players developed preferences around the weight, feel and durability of the equipment they knew.": "Hráči si vytvářeli preference podle hmotnosti, pocitu a odolnosti výstroje, kterou znali.",
    "Early 1980s": "Začátek 80. let",
    "Easton introduced a two-piece design with a hollow aluminum shaft and replaceable wooden blade.": "Easton představil dvoudílnou konstrukci s dutou hliníkovou holí a vyměnitelnou dřevěnou čepelí.",
    "A shaft and blade that could be replaced separately changed the construction and repair trade-offs.": "Možnost samostatné výměny hole a čepele změnila možnosti konstrukce a oprav.",
    "Around 2000": "Kolem roku 2000",
    "Easton launched Synergy, its one-piece carbon/Kevlar composite model, with a different weight and flex design.": "Easton uvedl Synergy, jednodílný kompozitový model z karbonu a kevlaru s odlišnou hmotností a flexem.",
    "Composite construction gave designers new ways to tune shaft response. A technology milestone does not mean every player benefits from the same flex or kick point.": "Kompozitová konstrukce dala konstruktérům nové možnosti ladění odezvy hole. Technologický milník neznamená, že každému hráči vyhovuje stejný flex nebo bod ohybu.",
    "Historical context:": "Historické souvislosti:",
    "Los Angeles Times, 2003 report on stick development": "Los Angeles Times, zpráva o vývoji hokejek z roku 2003",
    ". It describes Easton’s early aluminum-shaft model and Synergy launch; this is a brief timeline, not a complete history of every maker or invention.": ". Popisuje raný model Easton s hliníkovou holí a uvedení Synergy; jde o stručný přehled, nikoli úplnou historii všech výrobců a vynálezů.",
    "For players who want to fine-tune": "Pro hráče, kteří chtějí doladit výstroj",
    "Compare equipment changes without guessing": "Porovnávejte změny výstroje bez hádání",
    "On-ice hockey testing commonly uses skating tasks such as acceleration, sprinting and changes of direction. A home or team comparison can borrow that principle, but it is not a controlled research trial.": "Při hokejovém testování na ledě se běžně používají bruslařské úkoly, například zrychlení, sprint a změny směru. Domácí nebo týmové porovnání se tím může inspirovat, nejde však o kontrolovanou výzkumnou studii.",
    "Set a baseline:": "Zaznamenejte výchozí stav:",
    "record the exact stick model, flex, cut length and curve, or the skate steel, hollow and profile. Note when each was last changed.": "zapište přesný model hokejky, flex, délku po zkrácení a zahnutí čepele nebo nůž brusle, žlábek a profil. Poznamenejte si, kdy se jednotlivé položky naposledy změnily.",
    "Change one thing:": "Změňte jednu věc:",
    "avoid changing flex, length and curve together, or hollow and profile together. Otherwise it is hard to tell what caused a different feel.": "neměňte současně flex, délku a zahnutí ani žlábek a profil. Jinak je těžké poznat, co způsobilo odlišný pocit.",
    "Repeat comparable tasks:": "Opakujte srovnatelné úkoly:",
    "use the same warm-up and repeat a short acceleration, a straight sprint, turns in both directions and stops. Keep the rink and effort as similar as practical.": "použijte stejnou rozcvičku a opakujte krátké zrychlení, přímý sprint, zatáčky na obě strany a zastavení. Snažte se zachovat co nejpodobnější ledovou plochu a úsilí.",
    "Track more than time:": "Sledujte více než čas:",
    "note control, confidence, comfort and consistency. A faster single run can come from effort or conditions, not only equipment.": "zaznamenejte kontrolu, jistotu, pohodlí a vyrovnanost. Jediný rychlejší pokus může být důsledkem úsilí nebo podmínek, nejen výstroje.",
    "For advanced players, measurements are most useful when the test, equipment and conditions are documented. A 2023 review of hockey testing describes on-ice tests for acceleration, speed and agility, while also emphasizing that protocols need to fit the athlete and purpose.": "Pro pokročilé hráče jsou měření nejužitečnější, když jsou zaznamenány test, výstroj i podmínky. Přehled hokejového testování z roku 2023 popisuje testy zrychlení, rychlosti a obratnosti na ledě a zároveň zdůrazňuje, že postupy musí odpovídat sportovci a účelu.",
    "Read the systematic review": "Přečtěte si přehled výzkumu",
    "Hockey equipment FAQs": "Časté dotazy k hokejové výstroji",
    "How do I choose hockey stick flex?": "Jak vybrat flex hokejky?",
    "Use weight as one starting reference, then consider strength, age, shooting style and final stick length. Test a nearby softer or stiffer flex when possible.": "Hmotnost použijte jako jeden z výchozích údajů a zvažte také sílu, věk, styl střelby a konečnou délku hokejky. Pokud můžete, vyzkoušejte i blízký měkčí nebo tužší flex.",
    "Use the flex calculator.": "Vyzkoušejte kalkulačku flexu.",
    "How long should a hockey stick be?": "Jak dlouhá má být hokejka?",
    "There is no single correct length for every player. Check the stick in your skating stance and consider blade contact, position and comfort before cutting.": "Neexistuje jediná správná délka pro každého hráče. Před zkrácením zkontrolujte hokejku v bruslařském postoji a zvažte kontakt čepele s ledem, post a pohodlí.",
    "Estimate a starting length.": "Zjistěte výchozí délku.",
    "What is the difference between skate sharpening and profiling?": "Jaký je rozdíl mezi broušením a profilováním bruslí?",
    "Sharpening creates the hollow between the blade’s edges; profiling shapes the blade’s lengthwise rocker and contact area. They affect different parts of how a skate feels.": "Broušení vytváří žlábek mezi hranami nože; profilování tvaruje jeho podélné zakřivení a kontaktní plochu. Každé ovlivňuje jinou stránku pocitu z bruslení.",
    "Read the profiling guide": "Přečtěte si průvodce profilováním",
    "or": "nebo",
    "the sharpening guide": "průvodce broušením",
    "Should I follow a calculator result exactly?": "Mám se přesně řídit výsledkem kalkulačky?",
    "No. Treat it as a starting estimate. Brand specifications, stick construction, final cut length, skating technique, fit and personal comfort can change what works. When possible, compare a nearby option before replacing equipment.": "Ne. Berte jej jako výchozí odhad. Vhodnou volbu mohou změnit parametry značky, konstrukce a konečná délka hokejky, technika bruslení, padnutí výstroje i osobní pohodlí. Pokud můžete, před výměnou výstroje porovnejte blízkou alternativu.",
    "Does a higher-priced or NHL-used setup mean it is better for me?": "Znamená vyšší cena nebo používání v NHL, že je nastavení lepší i pro mě?",
    "No. Professional players may use customized equipment matched to their body, technique and preferences. Price and pro use do not establish that a setup will improve another player’s performance. Choose based on fit, needs and a careful trial.": "Ne. Profesionální hráči mohou používat výstroj upravenou podle své postavy, techniky a preferencí. Cena ani profesionální použití nedokazují, že nastavení zlepší výkon jiného hráče. Vybírejte podle padnutí, potřeb a pečlivého vyzkoušení.",
    "Can a more flexible stick make my shot faster?": "Může pružnější hokejka zrychlit mou střelu?",
    "Not by itself, and there is no single flex that is best for every player. In a 2026 crossover study, 30 male competitive junior players tested three same-model sticks: their habitual flex and options 15 flex units softer or stiffer. The group’s shooting results were best with its habitual, body-mass-congruent flex, but the study used specific standardized tasks and a selected population. It does not set a flex for every player or predict game performance.": "Sama o sobě ne a neexistuje jediný flex nejlepší pro každého hráče. Ve zkřížené studii z roku 2026 testovalo 30 soutěžních juniorských hráčů tři hokejky stejného modelu: svůj obvyklý flex a varianty o 15 jednotek měkčí a tužší. Skupina dosáhla nejlepších střeleckých výsledků s obvyklým flexem odpovídajícím tělesné hmotnosti, studie však použila konkrétní standardizované úkoly a vybranou skupinu. Neurčuje flex pro každého hráče ani nepředpovídá výkon v zápase.",
    "Read the 2026 study": "Přečtěte si studii z roku 2026",
    ". A shaft’s response also interacts with strength, timing, technique, final stick length and construction.": ". Odezva hole souvisí také se silou, načasováním, technikou, konečnou délkou a konstrukcí hokejky.",
    "How do I know whether an equipment change helped?": "Jak poznám, zda změna výstroje pomohla?",
    "Record the old and new setup, change one variable at a time, and repeat comparable skating or shooting tasks over more than one session. Compare feel and consistency alongside times; one result is not proof that the equipment caused the difference.": "Zaznamenejte staré i nové nastavení, měňte vždy jednu proměnnou a opakujte srovnatelné bruslařské nebo střelecké úkoly během více tréninků. Vedle časů porovnávejte i pocit a vyrovnanost; jeden výsledek nedokazuje, že rozdíl způsobila výstroj.",
    "About Hockey Tools": "O Hockey Tools",
    "Practical information, sources and clear limitations": "Praktické informace, zdroje a jasně uvedená omezení",
    "Hockey Tools is an independent educational resource edited by Martin Sjöberg, with Gabriel’s perspective from learning and playing hockey. Learn how we assess sources, explain uncertainty and keep recommendations in context.": "Hockey Tools je nezávislý vzdělávací zdroj redigovaný Martinem Sjöbergem, doplněný Gabrielovým pohledem na učení a hraní hokeje. Zjistěte, jak hodnotíme zdroje, vysvětlujeme nejistotu a zasazujeme doporučení do souvislostí.",
    "Our approach and authors →": "Poznejte náš přístup a autory →",
    "Quick reference": "Rychlý přehled",
    "Common questions": "Časté dotazy",
    "Shop smarter": "Vybírejte s rozmyslem",
    "Your ad could appear here.": "Zjistěte více o inzerci.",
    "In depth": "Podrobněji",
    "Youth": "Dětská",
    "Junior": "Juniorská",
    "Typical weight": "Obvyklá hmotnost",
    "Flex range": "Rozsah flexu",
    "Notes": "Poznámky",
    "Buying tips": "Rady před nákupem",
    "Extra-stiff": "Velmi tuhá",
    "Printed flex:": "Uvedený flex:",
    "trust the number on the shaft, not the model name.": "řiďte se číslem na shaftu, nikoli názvem modelu.",
    "Stick length:": "Délka hokejky:",
    "Shooting style:": "Styl střelby:",
    "Age and strength:": "Věk a síla:",
    "younger players should err on the softer side.": "mladší hráči by měli spíše volit měkčí hokejku.",
    "Test the feel:": "Vyzkoušejte pocit:",
    "View weight-based chart →": "Prohlédněte si tabulku podle hmotnosti →",
    "Brand sizing guide": "Průvodce výběrem značky",
    "Bauer Stick Flex Chart": "Tabulka flexu hokejek Bauer",
    "Compare youth, junior, intermediate and senior starting flex categories before shopping for a Bauer stick.": "Před nákupem hokejky Bauer porovnejte výchozí kategorie flexu dětských, juniorských, intermediate a seniorských modelů.",
    "Match the category to the player": "Přizpůsobte kategorii hráči",
    "Bauer flex labels vary by model, so always use the printed flex on the specific stick. Weight, height and the final cut length matter more than the brand name alone.": "Označení flexu Bauer se liší podle modelu, proto vždy ověřte hodnotu uvedenou na konkrétní hokejce. Hmotnost, výška a konečná délka po zkrácení jsou důležitější než samotná značka.",
    "Calculate your starting flex →": "Vypočítejte výchozí flex →",
    "For a second brand reference, see the": "Pro srovnání s další značkou si prohlédněte",
    "CCM stick flex chart": "tabulku flexu hokejek CCM",
    "Bauer stick flex categories": "Kategorie flexu hokejek Bauer",
    "These ranges help you start. Verify the printed flex on the exact stick you plan to use.": "Tyto rozsahy slouží jako výchozí bod. Ověřte flex uvedený na konkrétní hokejce, kterou chcete používat.",
    "Bauer category": "Kategorie Bauer",
    "Easy to load; built for younger players": "Snadno se prohne; pro mladší hráče",
    "Balanced control; growing players": "Vyvážená kontrola; pro rostoucí hráče",
    "Transition zone for smaller adults": "Přechodná kategorie pro menší dospělé",
    "Most adult recreational and competitive players": "Většina dospělých rekreačních a soutěžních hráčů",
    "Stronger players who can load a stiff shaft": "Silnější hráči, kteří dokážou zatížit tuhý shaft",
    "Choosing your Bauer stick": "Výběr hokejky Bauer",
    "Bauer model families feel different even at the same flex. A Vapor loads more easily than a Nexus; a Supreme feels stiffer. Weight and length are the most reliable guides.": "Modelové řady Bauer mohou působit odlišně i při stejném flexu. Vapor se snáze prohne než Nexus; Supreme působí tužší. Hmotnost a délka jsou nejspolehlivějšími vodítky.",
    "Five things to check before you buy": "Pět věcí, které zkontrolovat před nákupem",
    "each inch cut raises effective flex by ~5–10 points.": "každý zkrácený palec zvýší vnímaný flex přibližně o 5–10 bodů.",
    "quick-release shooters want softer flex than power shooters.": "hráči s rychlou střelou obvykle volí měkčí flex než siloví střelci.",
    "hold the stick in your stance before cutting.": "před zkrácením držte hokejku ve svém herním postoji.",
    "Compare with CCM →": "Porovnejte s CCM →",
    "Find Bauer sticks by flex": "Vyhledejte hokejky Bauer podle flexu",
    "Use your target flex to filter Bauer sticks at hockey retailers.": "Při hledání hokejky Bauer u prodejců použijte požadovaný flex jako filtr.",
    "Bauer flex FAQ": "Časté dotazy k flexu Bauer",
    "Does Bauer use the same flex across all models?": "Používá Bauer u všech modelů stejný flex?",
    "No. The same flex label can feel different between Vapor, Supreme, Nexus and Tacking models. Always check reviews for the specific model.": "Ne. Stejné označení flexu může u modelů Vapor, Supreme, Nexus a Tacking působit odlišně. Vždy si přečtěte hodnocení konkrétního modelu.",
    "How do I know if my flex is too stiff?": "Jak poznám, že je flex příliš tuhý?",
    "If you cannot load the stick for snapshots without excessive effort, try a softer flex. A well-loaded stick should bend easily under your hands.": "Pokud při rychlé střele nedokážete hokejku prohnout bez nadměrného úsilí, vyzkoušejte měkčí flex. Při správném zatížení by se měla pod rukama pohodlně ohýbat.",
    "CCM Stick Flex Chart": "Tabulka flexu hokejek CCM",
    "A simple guide to choosing a CCM stick category and flex that fits the player.": "Jednoduchý průvodce výběrem kategorie a flexu hokejky CCM podle hráče.",
    "Use flex as a range": "Flex berte jako rozsah",
    "CCM model families feel different even at the same flex. Start from weight and age group, then test the nearest options for release, accuracy and control.": "Modelové řady CCM mohou působit odlišně i při stejném flexu. Začněte podle hmotnosti a věkové skupiny a poté vyzkoušejte blízké možnosti z hlediska rychlosti střely, přesnosti a kontroly.",
    "Calculate your CCM starting flex →": "Vypočítejte výchozí flex pro CCM →",
    "Compare this with our": "Porovnejte také naši",
    "Bauer stick flex chart": "tabulku flexu hokejek Bauer",
    "CCM stick categories and flex": "Kategorie a flex hokejek CCM",
    "Verify the printed flex on the exact stick you plan to use.": "Ověřte flex uvedený na konkrétní hokejce, kterou chcete používat.",
    "CCM category": "Kategorie CCM",
    "Soft enough for developing strength": "Dostatečně měkká pro hráče, kteří získávají sílu",
    "Balanced for growing players": "Vyvážená pro rostoucí hráče",
    "Smaller adults and strong youth": "Menší dospělí a silnější mladí hráči",
    "Recreational and competitive adults": "Dospělí rekreační a soutěžní hráči",
    "Power shooters and heavier skaters": "Siloví střelci a těžší hráči",
    "CCM model differences": "Rozdíly mezi modely CCM",
    "A Tacks feels stiffer than a Ribcor; a Jetspeed sits in between. Weight and length are the most reliable guides, but feel matters too.": "Tacks může působit tužší než Ribcor; Jetspeed je mezi nimi. Hmotnost a délka jsou nejspolehlivějšími vodítky, ale důležitý je i vlastní pocit.",
    "quick-release players want softer flex than power shooters.": "hráči s rychlou střelou obvykle volí měkčí flex než siloví střelci.",
    "hold it in your stance before cutting.": "před zkrácením ji držte ve svém herním postoji.",
    "Compare with Bauer →": "Porovnejte s Bauer →",
    "Find CCM sticks by flex": "Vyhledejte hokejky CCM podle flexu",
    "Use your target flex to filter CCM sticks at hockey retailers.": "Při hledání hokejky CCM u prodejců použijte požadovaný flex jako filtr.",
    "CCM flex FAQ": "Časté dotazy k flexu CCM",
    "Do CCM sticks feel different by model?": "Liší se pocit z hokejek CCM podle modelu?",
    "Yes. Tacks sticks tend to feel stiffer than Ribcor sticks at the same flex. Jetspeed sits between them. Always check reviews for the specific model.": "Ano. Hokejky Tacks obvykle působí při stejném flexu tužší než Ribcor. Jetspeed je mezi nimi. Vždy si přečtěte hodnocení konkrétního modelu.",
    "How do I choose between CCM and Bauer?": "Jak vybrat mezi CCM a Bauer?",
    "Both follow similar flex ranges. Choose based on feel, price and available patterns. Use our calculator first, then test the nearest flex in both brands.": "Obě značky používají podobné rozsahy flexu. Vybírejte podle pocitu, ceny a dostupných zahnutí. Nejprve použijte kalkulačku a potom vyzkoušejte blízký flex obou značek.",
    "Hockey stick guide": "Průvodce hokejkami",
    "Best Hockey Stick Flex by Weight": "Flex hokejky podle hmotnosti",
    "Use body weight as a starting point, then adjust for height, skill and shooting style.": "Jako výchozí bod použijte tělesnou hmotnost a zohledněte také výšku, úroveň a styl střelby.",
    "A practical weight-to-flex starting point": "Praktický výchozí flex podle hmotnosti",
    "Player weight can provide a rough starting reference, but it should not be used as a fixed flex rule. Younger players often need a softer flex, while a strong power shooter may prefer a stiffer shaft. Age, strength, confidence and final stick length matter as much as raw weight.": "Hmotnost hráče může poskytnout orientační výchozí hodnotu, neměla by však být pevným pravidlem pro výběr flexu. Mladší hráči často potřebují měkčí flex, zatímco silový střelec může upřednostnit tužší shaft. Věk, síla, jistota a konečná délka hokejky jsou stejně důležité jako samotná hmotnost.",
    "Use the hockey stick flex calculator →": "Vyzkoušejte kalkulačku flexu →",
    "See the factors": "Přehled faktorů",
    "Weight is one part of the final flex": "Hmotnost je jedním z faktorů výběru flexu",
    "Body weight gives a starting reference. Strength, playing style and final stick length adjust the flex you should test on ice.": "Tělesná hmotnost poskytuje výchozí údaj. Síla, herní styl a konečná délka hokejky ovlivňují flex, který je vhodné vyzkoušet na ledě.",
    "Weight-to-flex chart": "Tabulka flexu podle hmotnosti",
    "Use these ranges as a broad starting point. The player's strength, stance and final stick length can shift the best choice.": "Tyto rozsahy berte jako orientační výchozí bod. Nejvhodnější volbu může změnit síla hráče, postoj a konečná délka hokejky.",
    "Player group": "Skupina hráčů",
    "Starting flex": "Výchozí flex",
    "Common range": "Obvyklý rozsah",
    "Junior (12–17)": "Junior (12–17 let)",
    "Senior recreational": "Dospělý rekreační hráč",
    "Senior competitive": "Dospělý soutěžní hráč",
    "Senior / elite": "Dospělý / elitní hráč",
    "Fine-tuning": "Jemné doladění",
    "How to adjust your flex": "Jak upravit výběr flexu",
    "quick-release players prefer a softer flex; power shooters may prefer stiffer.": "hráči s rychlou střelou obvykle volí měkčí flex; siloví střelci mohou dát přednost tužšímu.",
    "cutting shorter makes it feel stiffer by ~5–10 per inch.": "zkrácení může zvýšit vnímanou tuhost přibližně o 5–10 bodů na palec.",
    "Skill level:": "Herní úroveň:",
    "younger players almost always need a softer flex than weight alone suggests.": "mladší hráči téměř vždy potřebují měkčí flex, než naznačuje samotná hmotnost.",
    "Read the youth sizing guide →": "Přečtěte si průvodce dětskými hokejkami →",
    "Read the skate sharpening guide →": "Přečtěte si průvodce broušením →",
    "Compare sticks by flex": "Porovnejte hokejky podle flexu",
    "Use your estimate to filter youth, junior and senior sticks.": "Použijte odhad k filtrování dětských, juniorských a seniorských hokejek.",
    "Best stick flex FAQ": "Časté dotazy k výběru flexu",
    "Is body weight a good starting point for choosing flex?": "Je tělesná hmotnost dobrým výchozím bodem pro výběr flexu?",
    "Body weight can provide a rough starting reference, but it is not a complete rule. Youth players, quick-release shooters and players with a shorter stick often need softer flex than weight alone suggests.": "Tělesná hmotnost může být orientačním výchozím bodem, ale není úplným pravidlem. Mladí hráči, hráči s rychlou střelou a hráči s kratší hokejkou často potřebují měkčí flex, než naznačuje samotná hmotnost.",
    "Does cutting my stick change the flex?": "Změní zkrácení hokejky její flex?",
    "Yes. Every inch you cut makes the stick feel noticeably stiffer. Finalize your length before choosing a flex.": "Ano. Každý zkrácený palec způsobí, že hokejka bude působit znatelně tužší. Před výběrem flexu si určete konečnou délku.",
    "Skate sharpening guide": "Průvodce broušením bruslí",
    "Best Skate Hollow for Beginners": "Jaký žlábek bruslí zvolit pro začátečníky?",
    "Start with a balanced hollow, then adjust one step at a time as your skating improves.": "Začněte s vyváženým žlábkem a s rozvojem bruslení upravujte nastavení vždy o jeden krok.",
    "Why 5/8 is a useful starting point": "Proč může být 5/8 dobrým výchozím bodem",
    "A 5/8 inch (16 mm) hollow balances grip and glide for many new and recreational players. Choose 1/2 inch for more bite or 3/4 inch for easier glide, and tell your sharpener what you felt on the ice.": "Žlábek 5/8 palce (16 mm) nabízí mnoha začínajícím a rekreačním hráčům vyvážený záběr a skluz. Pro větší záběr zvolte 1/2 palce, pro snazší skluz 3/4 palce a brusiči popište své pocity na ledě.",
    "Find your starting hollow →": "Zjistěte výchozí žlábek →",
    "Beginner hollow comparison": "Srovnání žlábků pro začátečníky",
    "A guide to how each common hollow feels when you are still developing confidence and edge control.": "Přehled pocitů z běžných žlábků při získávání jistoty a ovládání hran.",
    "Hollow": "Rádius žlábku",
    "Grip level": "Míra záběru",
    "Glide level": "Míra skluzu",
    "Best for beginners?": "Vhodnost pro začátečníky",
    "Maximum": "Maximální",
    "Low": "Nízká",
    "High": "Vysoká",
    "Medium-low": "Střední až nízká",
    "Medium": "Střední",
    "Too aggressive; avoid unless you know you need strong bite": "Velmi agresivní; vyhněte se mu, pokud nevíte, že potřebujete silný záběr",
    "Good if you struggle with slipping on stops": "Vhodný, pokud vám při brzdění podkluzují hrany",
    "Best starting point for most new players": "Výchozí bod pro většinu nových hráčů",
    "Better for confident skaters who want easier speed": "Vhodnější pro jisté bruslaře, kteří chtějí snazší skluz",
    "Not for beginners; needs confident edge control": "Nevhodný pro začátečníky; vyžaduje jisté ovládání hran",
    "If your skates slip during stops or turns, try a smaller hollow for more bite. If your legs feel tired, your skates feel stuck to the ice or you want easier speed, try a larger hollow for more glide. Change one variable at a time and always tell your sharpener what you felt.": "Pokud vám brusle při brzdění nebo zatáčení podkluzují, zkuste menší rádius pro větší záběr. Pokud jsou nohy unavené, brusle jako by přilnuly k ledu nebo chcete snazší skluz, vyzkoušejte větší rádius. Měňte vždy jen jednu proměnnou a brusiči popište své pocity.",
    "Step-by-step: choosing your first hollow": "Jak postupovat při výběru prvního žlábku",
    "Start at 5/8 inch": "Začněte na 5/8 palce",
    "unless you know you need extra grip.": "pokud nevíte, že potřebujete větší záběr.",
    "Skate for 10–15 minutes": "Bruslete 10–15 minut",
    "and notice stops, turns and forward stride.": "a sledujte brzdění, zatáčení a jízdu vpřed.",
    "If you slip:": "Pokud podkluzujete:",
    "move to 1/2 inch for more bite.": "vyzkoušejte 1/2 palce pro větší záběr.",
    "If it feels sticky:": "Pokud brusle příliš zabírají:",
    "try 3/4 inch for more glide.": "vyzkoušejte 3/4 palce pro lepší skluz.",
    "Wait for 3+ sessions": "Počkejte alespoň tři tréninky",
    "before making another change.": "než provedete další změnu.",
    "Compare every common hollow →": "Porovnejte běžné žlábky →",
    "Beginner hollow FAQ": "Časté dotazy k žlábkům pro začátečníky",
    "What hollow should a beginner use?": "Jaký žlábek má používat začátečník?",
    "5/8 inch (16 mm) is the most common starting point for beginners because it balances grip and glide. If you struggle with slipping on stops, try 1/2 inch. If the ice feels sticky and tiring, try 3/4 inch.": "Žlábek 5/8 palce (16 mm) je běžným výchozím bodem pro začátečníky, protože vyvažuje záběr a skluz. Pokud při brzdění podkluzujete, vyzkoušejte 1/2 palce. Pokud brusle příliš zabírají a unavují vás, vyzkoušejte 3/4 palce.",
    "Is 1/2 or 5/8 better for beginners?": "Je pro začátečníky lepší 1/2 nebo 5/8 palce?",
    "5/8 inch is generally better for beginners because it is more forgiving. The extra glide and lower leg fatigue make it easier to focus on technique rather than fighting aggressive edges.": "Žlábek 5/8 palce bývá pro začátečníky vhodnější, protože je méně agresivní. Lepší skluz a menší únava nohou mohou usnadnit soustředění na techniku.",
    "Can I go too shallow?": "Může být žlábek příliš mělký?",
    "Yes. A very shallow hollow like 7/8 inch can make it hard to dig in for stops and sharp turns. Only try 3/4 or 7/8 once you are comfortable with edge control at 5/8.": "Ano. Velmi mělký žlábek, například 7/8 palce, může ztížit záběr hran při brzdění a ostrém zatáčení. Žlábky 3/4 nebo 7/8 vyzkoušejte až tehdy, když bezpečně ovládáte hrany při 5/8.",
    "Hollow comparison": "Srovnání žlábků",
    "5/8 vs 1/2 Skate Sharpening": "Broušení bruslí: 5/8 vs. 1/2 palce",
    "Understand the difference between a balanced hollow and a grip-first hollow.": "Poznejte rozdíl mezi vyváženým žlábkem a žlábkem zaměřeným na záběr.",
    "Which one has more grip?": "Který poskytuje větší záběr?",
    "1/2 inch (13 mm) is deeper and usually gives more bite for stops and turns. 5/8 inch (16 mm) is shallower and often feels smoother with more glide. Neither is universally best.": "Žlábek 1/2 palce (13 mm) je hlubší a při brzdění a zatáčení obvykle poskytuje větší záběr. Žlábek 5/8 palce (16 mm) je mělčí a často nabízí plynulejší skluz. Ani jeden není nejlepší pro každého.",
    "5/8 inch and 1/2 inch side by side": "5/8 a 1/2 palce vedle sebe",
    "1/2 inch cuts a deeper groove for more edge bite. 5/8 inch leaves a shallower groove for smoother glide.": "Žlábek 1/2 palce je hlubší a poskytuje hranám větší záběr. Žlábek 5/8 palce je mělčí a umožňuje plynulejší skluz.",
    "5/8 vs 1/2 side-by-side": "Přímé srovnání 5/8 a 1/2 palce",
    "A direct comparison of how the two most common hollows feel on the ice.": "Přímé srovnání pocitu ze dvou běžných žlábků na ledě.",
    "Feature": "Vlastnost",
    "Edge bite": "Záběr hran",
    "Glide feel": "Pocit ze skluzu",
    "Smooth": "Plynulý",
    "Moderate": "Střední",
    "Stops and turns": "Brzdění a zatáčení",
    "Stable for most": "Pro většinu hráčů stabilní",
    "Strong": "Výrazný",
    "Leg fatigue": "Únava nohou",
    "Lower": "Nižší",
    "Higher": "Vyšší",
    "Best for": "Vhodné pro",
    "Recreational, forwards, long shifts": "Rekreační hráče, útočníky a delší střídání",
    "Defense, hard ice, quick cuts": "Obránce, tvrdý led a rychlé změny směru",
    "Switched when…": "Změňte, když…",
    "Need more bite": "Potřebujete větší záběr",
    "Legs feel tired or sticky": "Nohy jsou unavené nebo brusle příliš zabírají",
    "5/8 inch: the balanced option": "5/8 palce: vyvážená volba",
    "5/8 inch sits right in the sweet spot for most players. It gives enough bite to stop and turn confidently, while providing enough glide that legs don't tire quickly. It is a good default choice for forwards and recreational players.": "Žlábek 5/8 palce může mnoha hráčům vyhovovat. Nabízí dostatečný záběr pro jisté brzdění a zatáčení i skluz, který pomáhá omezit únavu nohou. Je možným výchozím bodem pro útočníky a rekreační hráče.",
    "1/2 inch: the grip-first option": "1/2 palce: volba pro větší záběr",
    "1/2 inch digs deeper into the ice, giving a more aggressive bite. This is popular with defensemen who need strong edges for pivoting and with players who skate on hard, fast ice where 5/8 can feel slippery.": "Žlábek 1/2 palce poskytuje výraznější záběr hran. Oblíbený je u obránců, kteří potřebují jisté hrany při obrátkách, a u hráčů na tvrdém rychlém ledě, kde může 5/8 působit klouzavě.",
    "When to switch between them": "Kdy mezi nimi přejít",
    "Move from 5/8 to 1/2 if you are sliding out during stops and turns. Move from 1/2 to 5/8 if your legs feel tired or the skates feel too aggressive. Only change one variable at a time and always tell your sharpener the direction you want.": "Pokud při brzdění a zatáčení podkluzujete, přejděte z 5/8 na 1/2 palce. Pokud jsou nohy unavené nebo brusle zabírají příliš agresivně, přejděte z 1/2 na 5/8. Měňte vždy jen jednu proměnnou a brusiči řekněte, jakou změnu požadujete.",
    "See the full sharpening guide →": "Přečtěte si průvodce broušením →",
    "Skate care": "Péče o brusle",
    "Check your hollow": "Zkontrolujte žlábek",
    "Keep a honing stone and edge guards between sharpenings to maintain edge quality.": "Mezi broušeními používejte obtahovací kámen a chrániče hran k udržení jejich kvality.",
    "5/8 vs 1/2 FAQ": "Časté dotazy k 5/8 a 1/2 palce",
    "Which hollow stops faster?": "Který žlábek umožňuje rychleji zastavit?",
    "1/2 inch gives more bite, so it tends to stop faster and hold an edge better in hard turns. 5/8 inch provides more glide and a smoother feel.": "Žlábek 1/2 palce poskytuje větší záběr, a může tak pomoci rychleji zastavit a lépe držet hranu v ostré zatáčce. Žlábek 5/8 nabízí větší skluz a plynulejší pocit.",
    "Is 5/8 or 1/2 better for beginners?": "Je pro začátečníky lepší 5/8 nebo 1/2 palce?",
    "Can I alternate between 5/8 and 1/2?": "Mohu střídat 5/8 a 1/2 palce?",
    "Yes. Many players alternate based on ice conditions and position. Tell your sharpener exactly what you last used so the change is intentional.": "Ano. Mnoho hráčů střídá nastavení podle podmínek ledu a pozice. Řekněte brusiči, co jste používali naposledy, aby byla změna záměrná.",
    "Stick setup guide": "Průvodce úpravou hokejky",
    "Hockey Stick Cutting Guide": "Průvodce zkracováním hokejky",
    "Measure carefully: shortening a stick changes both its reach and how stiff it feels.": "Měřte pečlivě: zkrácení změní dosah hokejky i pocit její tuhosti.",
    "Cut once, measure twice": "Dvakrát měřte, jednou řežte",
    "Put on skates, take a natural stance and mark the desired height. Make small changes because every cut increases effective flex. If unsure, test the stick uncut first or ask a coach or shop technician.": "Obujte si brusle, zaujměte přirozený postoj a označte požadovanou výšku. Zkracujte postupně, protože každý řez zvýší vnímanou tuhost. Pokud si nejste jisti, nejprve vyzkoušejte nezkrácenou hokejku nebo požádejte o radu trenéra či odborníka v prodejně.",
    "Find your target length →": "Zjistěte délku hokejky →",
    "How cutting changes your stick": "Jak zkrácení změní hokejku",
    "Each inch removed has a measurable effect on feel and performance.": "Každý odebraný palec má měřitelný vliv na pocit a výkon.",
    "Cut amount": "Zkrácení",
    "Reach loss": "Ztráta dosahu",
    "Flex change": "Změna flexu",
    "Weight change": "Změna hmotnosti",
    "1 inch (2.5 cm)": "1 palec (2,5 cm)",
    "2 inches (5 cm)": "2 palce (5 cm)",
    "3 inches (7.5 cm)": "3 palce (7,5 cm)",
    "~1 inch shorter": "přibližně o 1 palec kratší",
    "~2 inches shorter": "přibližně o 2 palce kratší",
    "~3 inches shorter": "přibližně o 3 palce kratší",
    "+5–10 flex points": "+5–10 bodů flexu",
    "+10–20 flex points": "+10–20 bodů flexu",
    "+15–30 flex points": "+15–30 bodů flexu",
    "~1–1.5 oz lighter": "přibližně o 1–1,5 unce lehčí",
    "~2–3 oz lighter": "přibližně o 2–3 unce lehčí",
    "~3–4 oz lighter": "přibližně o 3–4 unce lehčí",
    "Before you cut": "Než začnete zkracovat",
    "Safe cutting steps": "Bezpečný postup zkracování",
    "Cutting a hockey stick is permanent. Follow these steps to avoid mistakes:": "Zkrácení hokejky je nevratné. Abyste předešli chybám, postupujte takto:",
    "Step-by-step cutting guide": "Postup zkracování krok za krokem",
    "Mark in skates:": "Označte délku v bruslích:",
    "put on skates and take a natural stance to find the right length.": "obujte si brusle a zaujměte přirozený postoj, abyste našli správnou délku.",
    "Mark the line:": "Označte čáru:",
    "use a marker or masking tape to mark the cut before cutting.": "před řezáním označte místo řezu fixem nebo maskovací páskou.",
    "Measure twice:": "Dvakrát měřte:",
    "double-check the mark against your target length.": "znovu ověřte značku podle požadované délky.",
    "Use the right tool:": "Použijte správný nástroj:",
    "a fine-tooth hacksaw or dedicated stick cutters works best.": "nejlépe poslouží pilka s jemnými zuby nebo speciální řezačka hokejek.",
    "Cut straight:": "Řežte rovně:",
    "keep the blade perpendicular to the shaft for a clean cut.": "čepel nástroje držte kolmo k shaftu, aby byl řez čistý.",
    "Sand smooth:": "Zabruste hranu:",
    "lightly sand the cut edge to remove burrs.": "řeznou hranu lehce zabruste a odstraňte otřepy.",
    "Common mistakes": "Časté chyby",
    "Cutting too much is the most common error. If unsure, test the uncut stick first. Remember: the stick will feel stiffer and shorter after cutting.": "Nejčastější chybou je přílišné zkrácení. Pokud si nejste jisti, nejprve vyzkoušejte nezkrácenou hokejku. Pamatujte, že po zkrácení bude působit tužší a kratší.",
    "Check your flex calculator →": "Vyzkoušejte kalkulačku flexu →",
    "How long should my stick be? →": "Zjistěte, jak dlouhou hokejku zvolit →",
    "Cut with confidence": "Zkracujte s jistotou",
    "Measure before you order so you know exactly what length to expect.": "Před objednáním měřte, abyste věděli, jakou délku potřebujete.",
    "Stick cutting FAQ": "Časté dotazy ke zkracování hokejky",
    "How much does cutting change flex?": "Jak moc zkrácení změní flex?",
    "Each inch cut increases the effective flex by roughly 5–10 points. A 2-inch cut on an 85-flex stick can feel like a 95–105 flex.": "Každý zkrácený palec zvýší vnímaný flex přibližně o 5–10 bodů. Hokejka s flexem 85 zkrácená o 2 palce může působit jako flex 95–105.",
    "Can I add an extension if I cut too much?": "Mohu použít nástavec, pokud hokejku příliš zkrátím?",
    "Yes, extensions extend the stick and reduce effective stiffness, but they alter balance. It is better to replace the stick if the cut is excessive.": "Ano. Nástavec hokejku prodlouží a sníží její vnímanou tuhost, ale změní vyvážení. Při nadměrném zkrácení může být lepší hokejku vyměnit.",
    "What tool should I use?": "Jaký nástroj mám použít?",
    "A fine-tooth hacksaw or dedicated hockey stick cutter gives the cleanest cut. Always cut slowly to avoid splintering composite.": "Nejčistší řez vytvoří pilka s jemnými zuby nebo speciální řezačka hokejek. Řežte pomalu, aby se kompozit netřepil.",
    "Stick length guide": "Průvodce délkou hokejky",
    "How Long Should My Hockey Stick Be?": "Jak dlouhá má být hokejka?",
    "Measure in a natural stance and choose a length that keeps the blade flat and your hands relaxed.": "Měřte v přirozeném postoji a zvolte délku, při které čepel leží na ledě a ruce jsou uvolněné.",
    "Chin or nose?": "K bradě, nebo k nosu?",
    "With skates on, many forwards start around chin height. A stick closer to the nose adds reach and leverage, which some defense players prefer. Use your stance and puck control as the final test.": "Mnoho útočníků začíná s hokejkou přibližně do výšky brady v bruslích. Hokejka blíže k nosu poskytuje větší dosah a páku, což někteří obránci upřednostňují. Konečnou volbu ověřte ve svém postoji a při práci s pukem.",
    "Calculate the correct stick length →": "Vypočítejte délku hokejky →",
    "Stick length by position": "Délka hokejky podle pozice",
    "Guidelines for choosing stick length based on playing position and stance.": "Pokyny k výběru délky hokejky podle herní pozice a postoje.",
    "Position": "Pozice",
    "Stick top (in skates)": "Horní konec hokejky (v bruslích)",
    "Blade flat?": "Čepel na ledě?",
    "Why": "Důvod",
    "Forward": "Útočník",
    "Chin to lower face": "Od brady ke spodní části obličeje",
    "Yes": "Ano",
    "Better puck control and handling": "Lepší kontrola a vedení puku",
    "Defense": "Obránce",
    "Chin to nose": "Od brady k nosu",
    "More reach for poke checks and passing": "Větší dosah při vypichování puku a přihrávkách",
    "Goalie": "Brankář",
    "Bust/sternum or shorter": "K hrudníku nebo kratší",
    "N/A": "Nelze použít",
    "Short stick for blocking shots": "Kratší hokejka pro blokování střel",
    "Measuring in the right stance": "Měření ve správném postoji",
    "Do not measure standing straight. Put on skates, bend your knees slightly, hold the stick in your natural hockey stance, and let the top land where it feels natural. For forwards, the shaft should reach roughly chin height. A player who wants more reach may prefer closer to the nose.": "Neměřte ve vzpřímeném postoji. Obujte si brusle, mírně pokrčte kolena a držte hokejku v přirozeném herním postoji. U útočníků sahá shaft obvykle přibližně k bradě. Hráč, který chce větší dosah, může upřednostnit délku blíže k nosu.",
    "Young players grow too": "Mladí hráči také rostou",
    "Youth sticks should not be chosen just to last through a growth spurt. A stick that is too long hurts handling, balance and flex. Let the player use a stick they can control today.": "Dětskou hokejku nevybírejte jen s ohledem na růst. Příliš dlouhá hokejka zhoršuje ovládání, rovnováhu a flex. Hráč by měl používat hokejku, kterou dokáže ovládat nyní.",
    "Common mistakes to avoid": "Časté chyby, kterým se vyhnout",
    "Measuring without skates:": "Měření bez bruslí:",
    "the stick will be too long once skates are on.": "po obutí bruslí bude hokejka příliš dlouhá.",
    "Measuring standing straight:": "Měření ve vzpřímeném postoji:",
    "you will end up with a stick that is too long in a skating stance.": "v bruslařském postoji bude hokejka příliš dlouhá.",
    "Ignoring the blade:": "Přehlížení čepele:",
    "the blade should sit flat on the ice when you are in your stance.": "v herním postoji by čepel měla ležet na ledě.",
    "Use the length calculator →": "Vyzkoušejte kalkulačku délky →",
    "Cutting guide →": "Přečtěte si průvodce zkracováním →",
    "Find sticks by length": "Vyhledejte hokejky podle délky",
    "Use your target length to filter sticks before comparing flex and model line.": "Před porovnáním flexu a modelových řad filtrujte hokejky podle požadované délky.",
    "Stick length FAQ": "Časté dotazy k délce hokejky",
    "Should my stick reach my chin or nose?": "Má hokejka sahat k bradě, nebo k nosu?",
    "How does cutting affect the stick?": "Jak zkrácení ovlivní hokejku?",
    "Cutting shorter makes the stick stiffer and lighter. Finalize your desired length before committing to a flex.": "Zkrácením bude hokejka lehčí a bude působit tužší. Před konečným výběrem flexu určete požadovanou délku.",
    "Parent and coach guide": "Průvodce pro rodiče a trenéry",
    "Youth Hockey Stick Sizing Guide": "Jak vybrat velikost dětské hokejky",
    "Choose a youth stick that a player can control today instead of buying far too long for growth.": "Vyberte dětskou hokejku, kterou hráč dokáže ovládat už nyní, místo příliš dlouhé hokejky, do které má teprve dorůst.",
    "Length and flex work together": "Délka a flex spolu souvisejí",
    "A youth stick should reach a comfortable chin-to-nose range in skates and have a flex the player can load without forcing the shot. Excessive cutting makes the shaft stiffer and harder to use.": "Dětská hokejka by měla v bruslích pohodlně sahat mezi bradu a nos a mít takový flex, aby ji hráč při střele dokázal prohnout bez nadměrného úsilí. Přílišné zkrácení způsobí, že shaft bude tužší a hůře použitelný.",
    "Calculate youth stick length →": "Vypočítejte délku dětské hokejky →",
    "Calculate youth flex →": "Vypočítejte flex dětské hokejky →",
    "Youth sizing by height": "Výběr dětské hokejky podle výšky",
    "Starting points by player height. Always prioritize the player's actual comfort over these ranges.": "Výchozí hodnoty podle výšky hráče. Skutečné pohodlí hráče má vždy přednost před tabulkou.",
    "Height range": "Rozsah výšky",
    "Typical length": "Obvyklá délka",
    "Typical flex": "Obvyklý flex",
    "Parent guide": "Průvodce pro rodiče",
    "How to size youth sticks": "Jak vybrat velikost dětské hokejky",
    "The biggest mistake parents make is buying a stick that is too long so it will \"last.\" A stick that is too long is hard to handle and can hurt development. Youth players almost always need a softer flex than weight rules suggest.": "Největší chybou rodičů je nákup příliš dlouhé hokejky, aby déle vydržela. Příliš dlouhá hokejka se obtížně ovládá a může bránit rozvoji. Mladí hráči téměř vždy potřebují měkčí flex, než naznačují pravidla podle hmotnosti.",
    "Three sizing rules for youth players": "Tři pravidla pro výběr dětské hokejky",
    "Stick to the chin:": "Hokejka k bradě:",
    "with skates on, the top should reach chin to nose height.": "v bruslích by horní konec měl sahat mezi bradu a nos.",
    "Lighter flex:": "Měkčí flex:",
    "youth players need a flex they can load without forcing the shot.": "mladí hráči potřebují hokejku s takovým flexem, aby ji při střele dokázali prohnout bez nadměrného úsilí.",
    "Control today:": "Kontrola už dnes:",
    "the player should be able to bend and handle the stick comfortably.": "hráč by měl dokázat hokejku pohodlně prohnout a ovládat.",
    "When to cut": "Kdy zkracovat",
    "If the stick is only slightly too long, a small cut is fine. But cutting more than an inch changes the flex noticeably. Let the player test the uncut stick first whenever possible.": "Pokud je hokejka jen mírně dlouhá, lze ji o malý kus zkrátit. Zkrácení o více než palec však znatelně změní vnímaný flex. Pokud možno nechte hráče nejprve vyzkoušet nezkrácenou hokejku.",
    "Youth stick comparison": "Srovnání dětských hokejek",
    "Check length and flex before shopping for a youth stick.": "Před nákupem dětské hokejky ověřte délku a flex.",
    "Youth stick FAQ": "Časté dotazy k dětským hokejkám",
    "How long should a youth stick be?": "Jak dlouhá má být dětská hokejka?",
    "With skates on, the top should reach between the chin and nose. Forwards tend toward chin height; defensemen may prefer nose height.": "V bruslích by horní konec měl sahat mezi bradu a nos. Útočníci často volí výšku brady, obránci mohou upřednostnit výšku nosu.",
    "What flex should a youth player use?": "Jaký flex má používat mladý hráč?",
    "Youth players should use a flex they can load without forcing the shot. Lighter players often need a flex well below their weight divided by 2.": "Mladí hráči by měli používat hokejku s takovým flexem, aby ji při střele dokázali prohnout bez nadměrného úsilí. Lehčí hráči často potřebují flex výrazně nižší, než naznačuje polovina jejich hmotnosti v librách.",
    "Should I buy a stick to grow into?": "Mám koupit hokejku, do které dítě doroste?",
    "No. A stick that is too long hurts handling, balance and flex. Let the player use a stick they can control today.": "Ne. Příliš dlouhá hokejka zhoršuje ovládání, rovnováhu a flex. Hráč by měl používat hokejku, kterou dokáže ovládat nyní.",
    "Main navigation": "Hlavní navigace",
    "Independent educational tools for hockey players worldwide.": "Nezávislé vzdělávací nástroje pro hokejisty po celém světě.",
    "Research and editing: Martin Sjöberg. Gabriel contributes a young-player perspective. No independent professional review is claimed unless a reviewer is named.": "Rešerše a redakce: Martin Sjöberg. Gabriel přispívá pohledem mladého hráče. Nezávislou odbornou revizi neuvádíme, pokud není jmenován recenzent.",
    "Editorial responsibility": "Redakční odpovědnost",
    "Martin Sjöberg researches and edits Hockey Tools. Gabriel contributes a young-player perspective. Neither is presented as an independent equipment expert, and no independent professional review is claimed where a reviewer is not named.": "Martin Sjöberg provádí rešerše a rediguje Hockey Tools. Gabriel přispívá pohledem mladého hráče. Ani jeden není představován jako nezávislý odborník na výstroj a nezávislou odbornou revizi neuvádíme, pokud není jmenován recenzent.",
    "Sources and review status": "Zdroje a stav ověření",
    "Information and sources last reviewed 15 October 2026. No independent review by a hockey equipment fitter or skate sharpener has been completed.": "Informace a zdroje byly naposledy zkontrolovány 15. října 2026. Neproběhla nezávislá revize odborníkem na výběr hokejové výstroje ani brusičem.",
    "Information and sources last reviewed 15 October 2026.": "Informace a zdroje byly naposledy zkontrolovány 15. října 2026.",
    "Information and sources last reviewed 11 December 2026.": "Informace a zdroje byly naposledy zkontrolovány 11. prosince 2026.",
    "Reference links last checked 1 December 2026. No independent professional review has been completed.": "Odkazy na zdroje byly naposledy zkontrolovány 1. prosince 2026. Neproběhla nezávislá odborná revize.",
    "Reference links last checked 11 December 2026. No independent professional review has been completed.": "Odkazy na zdroje byly naposledy zkontrolovány 11. prosince 2026. Neproběhla nezávislá odborná revize.",
    "This official USA Hockey article discusses equipment fit, stick flex and the effect of cutting. It does not prescribe this site's calculator ranges or manufacturer-specific chart values.": "Tento oficiální článek USA Hockey pojednává o výběru výstroje, flexu hokejky a vlivu zkrácení. Nestanovuje rozsahy kalkulaček tohoto webu ani hodnoty tabulek jednotlivých výrobců.",
    "USA Hockey: Tips for buying equipment as an adult": "USA Hockey: Rady pro nákup výstroje pro dospělé",
    "This industry article explains skate hollow, edge bite and glide in general terms. It does not establish a universally best hollow or replace an individual sharpening assessment.": "Tento oborový článek obecně vysvětluje žlábek brusle, záběr hran a skluz. Nestanovuje univerzálně nejlepší žlábek a nenahrazuje individuální posouzení broušení.",
    "Better Hockey: Hockey Skate Sharpening and Profiling Explained": "Better Hockey: Vysvětlení broušení a profilování hokejových bruslí",
    "The 2010 skating study tested 15 volunteers in one agility course. Its results describe that test, not a universal setting for every player.": "Studie bruslení z roku 2010 testovala 15 dobrovolníků na jedné dráze obratnosti. Výsledky popisují tento test, nikoli univerzální nastavení pro každého hráče.",
    "These are primary ProSharp sources for the company's published templates and intended uses, not independent performance tests or proof of NHL-wide adoption.": "Jde o primární zdroje ProSharp k publikovaným šablonám a jejich zamýšlenému použití, nikoli o nezávislé výkonnostní testy nebo důkaz celoplošného používání v NHL.",
    "About HockeyTools FAQ": "Časté dotazy o HockeyTools",
    "Who researches and edits HockeyTools?": "Kdo připravuje rešerše a rediguje HockeyTools?",
    "Martin Sjöberg researches and edits the site. Gabriel contributes a young player's perspective. HockeyTools does not present either as an independent equipment-fitting professional.": "Martin Sjöberg připravuje rešerše a rediguje web. Gabriel přispívá pohledem mladého hráče. HockeyTools nepředstavuje ani jednoho jako nezávislého odborníka na výběr výstroje.",
    "Are calculator results exact?": "Jsou výsledky kalkulaček přesné?",
    "No. They are starting estimates based on simplified inputs. Check equipment in a natural stance and verify changes through practice or on ice.": "Ne. Jde o výchozí odhady založené na zjednodušených údajích. Výstroj zkontrolujte v přirozeném postoji a změny ověřte při tréninku nebo na ledě.",
    "Does Gabbe Approved mean a product passed an independent test?": "Znamená Gabbe Approved, že výrobek prošel nezávislým testem?",
    "No. It reflects Gabbe's personal approval from the perspective of a young hockey player. It is not an independent test or a guarantee that a product will fit everyone.": "Ne. Označení vyjadřuje Gabbeho osobní schválení z pohledu mladého hokejisty. Nejde o nezávislý test ani záruku, že výrobek bude vyhovovat každému.",
    "How does HockeyTools check technical claims?": "Jak HockeyTools ověřuje technická tvrzení?",
    "We prioritize manufacturer information, patents, technical documents and published research. We distinguish manufacturer claims, documented facts and interpretation, and identify uncertainty where evidence is limited.": "Upřednostňujeme informace výrobců, patenty, technické dokumenty a publikovaný výzkum. Rozlišujeme tvrzení výrobců, doložená fakta a interpretace a upozorňujeme na nejistotu při omezených důkazech.",
    "Does advertising mean HockeyTools endorses an advertiser's products?": "Znamená reklama, že HockeyTools doporučuje výrobky inzerenta?",
    "No. An ad placement is not an endorsement. Manufacturer claims and editorial guidance should be read with their attribution and context.": "Ne. Umístění reklamy není doporučením. Tvrzení výrobců a redakční rady je třeba číst s ohledem na jejich zdroj a kontext.",
    "Hockey stick models FAQ": "Časté dotazy k modelům hokejek",
    "Are the model descriptions independent product tests?": "Jsou popisy modelů nezávislými testy výrobků?",
    "No. They summarize information published by manufacturers and link to product pages. Manufacturer performance claims are not presented as independent test results.": "Ne. Shrnutí vycházejí z informací zveřejněných výrobci a odkazují na stránky výrobků. Tvrzení výrobců o výkonu nejsou prezentována jako výsledky nezávislých testů.",
    "Is this a complete list of available hockey sticks?": "Jde o úplný seznam dostupných hokejek?",
    "No. The page highlights selected models from each listed brand. Product ranges, names and availability can change during a season.": "Ne. Stránka představuje vybrané modely jednotlivých značek. Nabídka, názvy a dostupnost se mohou během sezony měnit.",
    "How are the model descriptions prepared?": "Jak vznikají popisy modelů?",
    "Descriptions are based on the linked manufacturer information. Where a claim comes from a manufacturer, it is identified as such; this page does not claim hands-on testing of every model.": "Popisy vycházejí z odkazovaných informací výrobců. Tvrzení výrobce jsou takto označena; stránka netvrdí, že byl každý model prakticky vyzkoušen.",
    "What does the Gabbe Approved badge mean?": "Co znamená označení Gabbe Approved?",
    "It reflects Gabbe's personal opinion from the perspective of a young hockey player. It is not an independent product test or a guarantee that the stick will suit everyone.": "Vyjadřuje Gabbeho osobní názor z pohledu mladého hokejisty. Nejde o nezávislý test výrobku ani záruku, že hokejka bude vyhovovat každému."
  };
  const shortGuideLanguageIndexes = { sv: 0, no: 1, da: 2, fi: 3, de: 4, fr: 5 };
  const translateText = (text, code, pageOverride) => {
    if (code === "en" || !text.trim()) return text;
    const key = text.trim();
    const activePageKey = pageKey(pageOverride);
    let translated = null;
    const addedCopy = {
      "This calculation is a Hockey Tools rule of thumb. The linked sources provide context; they do not validate the formula, its weights or its adjustments.": {
        cs: "Tento výpočet je orientační pravidlo Hockey Tools. Odkazované zdroje poskytují kontext, ale nepotvrzují vzorec, jeho váhy ani úpravy.",
        sv: "Den här beräkningen är en tumregel från Hockey Tools. De länkade källorna ger sammanhang men bekräftar inte formeln, dess vikter eller justeringar.",
        no: "Denne beregningen er en tommelfingerregel fra Hockey Tools. De lenkede kildene gir kontekst, men bekrefter ikke formelen, vektingen eller justeringene.",
        da: "Denne beregning er en tommelfingerregel fra Hockey Tools. De linkede kilder giver kontekst, men bekræfter ikke formlen, dens vægtning eller justeringer.",
        fi: "Tämä laskelma on Hockey Toolsin nyrkkisääntö. Linkitetyt lähteet antavat taustatietoa, mutta ne eivät vahvista kaavaa, painotuksia tai korjauksia.",
        de: "Diese Berechnung ist eine Faustregel von Hockey Tools. Die verlinkten Quellen liefern Kontext, bestätigen aber weder die Formel noch ihre Gewichtungen oder Anpassungen.",
        fr: "Ce calcul est une règle empirique de Hockey Tools. Les sources liées apportent du contexte, mais ne valident ni la formule ni ses coefficients ou ajustements."
      },
      "Calculator recommendations and house ranges are Hockey Tools rules of thumb. Linked manufacturer guidance or research provides context; it does not validate our formulas or every chart value.": {
        cs: "Doporučení kalkulaček a naše rozsahy jsou orientační pravidla Hockey Tools. Pokyny výrobců a výzkum poskytují kontext, ale nepotvrzují naše vzorce ani každou hodnotu v tabulkách.",
        sv: "Kalkylatorernas rekommendationer och våra intervall är tumregler från Hockey Tools. Tillverkarnas vägledning och forskning ger sammanhang men bekräftar inte våra formler eller varje tabellvärde.",
        no: "Kalkulatorenes anbefalinger og våre intervaller er tommelfingerregler fra Hockey Tools. Produsentveiledning og forskning gir kontekst, men bekrefter ikke formlene våre eller alle tabellverdier.",
        da: "Kalkulatorernes anbefalinger og vores intervaller er tommelfingerregler fra Hockey Tools. Producentvejledning og forskning giver kontekst, men bekræfter ikke vores formler eller alle tabelværdier.",
        fi: "Laskureiden suositukset ja sivuston vaihteluvälit ovat Hockey Toolsin nyrkkisääntöjä. Valmistajien ohjeet ja tutkimus antavat taustatietoa, mutta eivät vahvista kaavojamme tai kaikkia taulukkoarvoja.",
        de: "Empfehlungen der Rechner und unsere Richtwerte sind Faustregeln von Hockey Tools. Herstellerangaben und Forschung liefern Kontext, bestätigen aber weder unsere Formeln noch jeden Tabellenwert.",
        fr: "Les recommandations des calculateurs et nos plages sont des règles empiriques de Hockey Tools. Les conseils des fabricants et les études apportent du contexte, mais ne valident ni nos formules ni chaque valeur des tableaux."
      },
      "Find the right stick length": { cs: "Najděte správnou délku hokejky", sv: "Hitta rätt klubblängd", no: "Finn riktig køllelengde", da: "Find den rette stavlængde", fi: "Löydä sopiva mailan pituus", de: "Die richtige Schlägerlänge finden", fr: "Trouver la bonne longueur de crosse" },
      "Final stick length (optional)": { no: "Endelig køllelengde (valgfritt)", da: "Endelig stavlængde (valgfrit)", fi: "Mailan lopullinen pituus (valinnainen)" },
      "quick-release players usually test softer; power shooters may test stiffer.": { no: "spillere med rask skuddavvikling tester vanligvis mykere flex; kraftskyttere kan teste stivere.", da: "spillere med hurtig skudafvikling tester normalt blødere flex; kraftskytter kan teste stivere.", fi: "nopeasti laukaisevat kokeilevat yleensä pehmeämpää flexiä; voimalla laukovat voivat kokeilla jäykempää." },
      "Youth players generally need a softer flex they can bend without forcing the shot. Weight, height and confidence should guide the final choice.": { no: "Unge spillere trenger vanligvis en mykere flex de kan bøye uten å tvinge frem skuddet. Vekt, høyde og trygghet bør styre det endelige valget.", da: "Unge spillere har normalt brug for en blødere flex, de kan bøje uden at forcere skuddet. Vægt, højde og sikkerhed bør styre det endelige valg.", fi: "Nuoret tarvitsevat yleensä pehmeämmän flexin, jonka he saavat taipumaan pakottamatta laukausta. Painon, pituuden ja varmuuden tulisi ohjata lopullista valintaa." },
      "How do I use a senior hockey stick flex chart?": { no: "Hvordan bruker jeg en flextabell for seniorkøller?", da: "Hvordan bruger jeg en flextabel til seniorstave?", fi: "Miten käytän seniorimailan flex-taulukkoa?" },
      "Check your stick length →": { no: "Sjekk køllelengden →", da: "Tjek stavlængden →", fi: "Tarkista mailan pituus →" },
      "The right stick length helps you skate, handle the puck and shoot with a balanced stance. A common starting point is around the chin with skates on, but height, age, position and personal preference all matter.": { no: "Riktig køllelengde hjelper deg å gå på skøyter, føre pucken og skyte i en balansert stilling. Et vanlig utgangspunkt er rundt haken med skøyter på, men høyde, alder, posisjon og personlige preferanser spiller også inn.", da: "Den rette stavlængde hjælper dig med at skøjte, føre pucken og skyde i en balanceret stilling. Et almindeligt udgangspunkt er omkring hagen med skøjter på, men højde, alder, position og personlige præferencer spiller også ind.", fi: "Sopiva mailan pituus auttaa luistelemaan, käsittelemään kiekkoa ja laukomaan tasapainoisessa asennossa. Tavallinen lähtökohta on suunnilleen leuan korkeus luistimet jalassa, mutta myös pituus, ikä, pelipaikka ja mieltymykset vaikuttavat." },
      "Enter your details to see your personalized explanation.": { no: "Skriv inn opplysningene dine for å se din personlige forklaring.", da: "Indtast dine oplysninger for at se din personlige forklaring.", fi: "Syötä tietosi nähdäksesi henkilökohtaisen selityksen." },
      "Buy for today’s stance:": { no: "Kjøp for dagens stilling:", da: "Køb til den nuværende stilling:", fi: "Osta nykyiseen asentoon:" },
      "do not choose an excessively long stick just to grow into it.": { no: "ikke velg en altfor lang kølle bare for å vokse i den.", da: "vælg ikke en alt for lang stav kun for at vokse i den.", fi: "älä valitse liian pitkää mailaa pelkästään kasvuvaraksi." },
      "Remember flex:": { no: "Husk flexen:", da: "Husk flexen:", fi: "Muista flex:" },
      "Position is a preference:": { no: "Posisjon er en preferanse:", da: "Position er en præference:", fi: "Pelipaikka on mieltymys:" },
      "Compare youth, junior, intermediate and senior sticks after checking your target length and flex.": { no: "Sammenlign youth-, junior-, intermediate- og seniorkøller etter at du har kontrollert ønsket lengde og flex.", da: "Sammenlign youth-, junior-, intermediate- og seniorstave, når du har kontrolleret ønsket længde og flex.", fi: "Vertaile youth-, junior-, intermediate- ja senior-mailoja tarkistettuasi tavoitepituuden ja flexin." },
      "Use height, age group and actual stance together. Avoid choosing an excessively long stick for growth because it can hurt control and change flex.": { no: "Vurder høyde, aldersgruppe og faktisk stilling sammen. Unngå en altfor lang kølle å vokse i, siden det kan svekke kontrollen og endre flexen.", da: "Vurdér højde, aldersgruppe og faktisk stilling sammen. Undgå en alt for lang stav at vokse i, da det kan forringe kontrollen og ændre flexen.", fi: "Huomioi pituus, ikäryhmä ja todellinen peliasento yhdessä. Vältä liian pitkää mailaa kasvuvaraksi, sillä se voi heikentää hallintaa ja muuttaa flexiä." },
      "Stick flex describes how much a shaft bends under load. The right flex helps you load shots without sacrificing accuracy, puck control or comfort. This hockey stick flex calculator combines the traditional weight-based rule with height, age group, skill level and playing style.": {
        no: "Kølleflex beskriver hvor mye skaftet bøyer seg under belastning. Riktig flex hjelper deg å belaste skuddet uten å ofre presisjon, puckkontroll eller komfort. Kalkulatoren kombinerer den tradisjonelle vektregelen med høyde, aldersgruppe, ferdighetsnivå og spillestil.",
        da: "Stavens flex beskriver, hvor meget skaftet bøjer under belastning. Den rette flex hjælper dig med at belaste skuddet uden at gå på kompromis med præcision, puckontrol eller komfort. Beregneren kombinerer den traditionelle vægtregel med højde, aldersgruppe, niveau og spillestil.",
        fi: "Mailan flex kuvaa, kuinka paljon varsi taipuu kuormitettaessa. Sopiva flex auttaa lataamaan laukauksen tinkimättä tarkkuudesta, kiekonhallinnasta tai mukavuudesta. Laskuri yhdistää perinteisen painosäännön pituuteen, ikäryhmään, taitotasoon ja pelityyliin."
      },
      "Results are a starting recommendation, not a strict rule. Try a nearby flex when possible, especially if you cut the stick shorter or are between age categories.": {
        no: "Resultatet er en anbefalt start, ikke en fast regel. Prøv om mulig en nærliggende flex, særlig hvis du kapper køllen eller er mellom aldersgrupper.",
        da: "Resultatet er en anbefalet start, ikke en fast regel. Prøv om muligt en nærliggende flex, især hvis du afkorter staven eller er mellem aldersgrupper.",
        fi: "Tulos on lähtösuositus, ei ehdoton sääntö. Kokeile mahdollisuuksien mukaan läheistä flexiä etenkin, jos lyhennät mailaa tai olet ikäryhmien välissä."
      },
      "Add the expected length after cutting to account for the change in effective stiffness.": {
        no: "Oppgi forventet lengde etter kapping for å ta hensyn til endringen i opplevd stivhet.",
        da: "Angiv den forventede længde efter afkortning for at tage højde for ændringen i oplevet stivhed.",
        fi: "Anna odotettu pituus katkaisun jälkeen, jotta jäykkyyden muutos voidaan huomioida."
      },
      "Test the recommended flex and one step above or below. Cutting a stick shorter makes it feel stiffer.": {
        no: "Test anbefalt flex og ett trinn over eller under. En kortere kølle føles stivere.",
        da: "Test den anbefalede flex og ét trin over eller under. En kortere stav føles stivere.",
        fi: "Kokeile suositeltua flexiä ja yhtä askelta jäykempää tai pehmeämpää. Lyhyempi maila tuntuu jäykemmältä."
      },
      "Use these broad ranges as a youth hockey stick flex chart and senior hockey stick flex chart. Player strength and final stick height can move the best choice.": {
        no: "Bruk de brede intervallene som en flexoversikt for ungdoms- og seniorkøller. Spillerens styrke og endelige køllelengde kan påvirke det beste valget.",
        da: "Brug de brede intervaller som flexoversigt for ungdoms- og seniorstave. Spillerens styrke og endelige stavlængde kan påvirke det bedste valg.",
        fi: "Käytä näitä laajoja alueita nuorten ja seniorien flex-taulukkona. Pelaajan voima ja mailan lopullinen pituus voivat vaikuttaa parhaaseen valintaan."
      },
      "Strength and power": { no: "Styrke og kraft", da: "Styrke og kraft", fi: "Voima ja teho" },
      "A lower flex is easier to bend and can help younger, lighter or quick-release players load the shaft. A higher flex can feel more stable and powerful when a strong player can consistently bend it.": {
        no: "Lavere flex er lettere å bøye og kan hjelpe yngre, lettere spillere eller spillere med raske skudd å belaste skaftet. Høyere flex kan føles mer stabil og kraftfull når en sterk spiller kan bøye skaftet jevnlig.",
        da: "Lavere flex er lettere at bøje og kan hjælpe yngre, lettere spillere eller spillere med hurtige skud med at belaste skaftet. Højere flex kan føles mere stabil og kraftfuld, når en stærk spiller kan bøje skaftet konsekvent.",
        fi: "Pehmeämpi flex on helpompi taivuttaa ja voi auttaa nuoria, kevyitä tai nopeasti laukaisevia pelaajia kuormittamaan vartta. Jäykempi flex voi tuntua vakaammalta ja voimakkaammalta, kun vahva pelaaja pystyy taivuttamaan sitä johdonmukaisesti."
      },
      "cutting the shaft shorter increases the effective stiffness.": { no: "kapping gjør skaftet merkbart stivere.", da: "afkortning gør skaftet mærkbart stivere.", fi: "varren lyhentäminen lisää tuntuvaa jäykkyyttä." },
      "beginners often benefit from a forgiving flex, while experienced shooters may prefer more stability.": { no: "nybegynnere har ofte nytte av en tilgivende flex, mens erfarne skyttere kan foretrekke mer stabilitet.", da: "begyndere har ofte fordel af en tilgivende flex, mens erfarne skytter kan foretrække mere stabilitet.", fi: "aloittelijat hyötyvät usein anteeksiantavasta flexistä, kun taas kokeneet laukojat voivat suosia vakautta." },
      "Use your result as a filter when comparing youth, junior and senior sticks from hockey retailers.": { no: "Bruk resultatet som filter når du sammenligner ungdoms-, junior- og seniorkøller hos hockeyforhandlere.", da: "Brug resultatet som filter, når du sammenligner ungdoms-, junior- og seniorstave hos hockeyforhandlere.", fi: "Käytä tulosta suodattimena vertaillessasi youth-, junior- ja senior-mailoja jääkiekkokaupoissa." },
      "The best flex is the one you can load comfortably while maintaining accuracy and puck control. Softer is not always better, and stiffer is not automatically more powerful.": { no: "Den beste flexen er den du kan belaste komfortabelt og samtidig beholde presisjon og puckkontroll. Mykere er ikke alltid bedre, og stivere gir ikke automatisk mer kraft.", da: "Den bedste flex er den, du kan belaste behageligt og samtidig bevare præcision og puckontrol. Blødere er ikke altid bedre, og stivere giver ikke automatisk mere kraft.", fi: "Paras flex on sellainen, jonka pystyt kuormittamaan mukavasti säilyttäen tarkkuuden ja kiekonhallinnan. Pehmeämpi ei ole aina parempi, eikä jäykempi automaattisesti tuota enemmän voimaa." },
      "Does cutting a stick change flex?": { no: "Endrer kapping av køllen flexen?", da: "Ændrer afkortning af staven flexen?", fi: "Muuttuuko flex mailaa katkaistaessa?" },
      "Yes. Cutting the shaft shorter makes it feel stiffer, so choose and test the final stick length before making a large cut.": { no: "Ja. Et kortere skaft føles stivere, så velg og test den endelige lengden før du kapper mye.", da: "Ja. Et kortere skaft føles stivere, så vælg og test den endelige længde, før du afkorter meget.", fi: "Kyllä. Lyhyempi varsi tuntuu jäykemmältä, joten valitse ja testaa lopullinen pituus ennen suurta katkaisua." },
      "Match your approximate weight to a range, then adjust for shooting style, strength and stick length. Our calculator combines those factors for a more personalized starting point.": { no: "Finn et område ut fra omtrentlig vekt, og juster deretter for skuddstil, styrke og køllelengde. Kalkulatoren kombinerer faktorene til et mer personlig utgangspunkt.", da: "Find et interval ud fra din omtrentlige vægt, og justér efter skudstil, styrke og stavlængde. Beregneren kombinerer faktorerne til et mere personligt udgangspunkt.", fi: "Etsi painoasi vastaava alue ja huomioi sitten laukaisutyyli, voima ja mailan pituus. Laskuri yhdistää nämä tekijät yksilöllisemmäksi lähtökohdaksi." },
      "Use this calculator before you shop, then confirm the actual stick in your skating stance. A stick that is too long can be hard to control; one that is too short may reduce reach and leverage.": { no: "Bruk kalkulatoren før du handler, og kontroller deretter køllen i skøytestillingen din. En for lang kølle kan være vanskelig å kontrollere; en for kort kan redusere rekkevidde og kraftarm.", da: "Brug beregneren før køb, og kontrollér derefter staven i din skøjtestilling. En for lang stav kan være svær at kontrollere; en for kort kan reducere rækkevidde og løftestang.", fi: "Käytä laskuria ennen ostamista ja tarkista sitten maila luisteluasennossasi. Liian pitkää mailaa voi olla vaikea hallita, kun taas liian lyhyt voi vähentää ulottuvuutta ja vipuvartta." },
      "Check flex for this length →": { no: "Sjekk flex for denne lengden →", da: "Tjek flex for denne længde →", fi: "Tarkista tämän pituuden flex →" },
      "With skates on, many players prefer the top near the chin. Always check blade contact and stance before cutting.": { no: "Med skøyter på foretrekker mange at toppen er nær haken. Kontroller alltid bladkontakt og stilling før du kapper.", da: "Med skøjter på foretrækker mange toppen nær hagen. Kontrollér altid bladkontakt og stilling før afkortning.", fi: "Luistimet jalassa monet suosivat yläpäätä lähellä leukaa. Tarkista aina lavan kosketus ja peliasento ennen katkaisua." },
      "Stand in your skates with the blade on the ice and your hands in a natural hockey stance. For many forwards, the shaft reaches around the chin. A player who wants more reach, poke-check range or leverage may prefer closer to the nose.": { no: "Stå med skøyter på, bladet på isen og hendene i naturlig spillestilling. For mange løpere når skaftet omtrent til haken. En spiller som ønsker mer rekkevidde, lengre kølletaklinger eller kraftarm, kan foretrekke nærmere nesen.", da: "Stå med skøjter på, bladet på isen og hænderne i en naturlig spillestilling. For mange angribere når skaftet omtrent til hagen. En spiller, der ønsker mere rækkevidde, stavtaklingsrækkevidde eller løftestang, kan foretrække tættere på næsen.", fi: "Seiso luistimet jalassa, lapa jäällä ja kädet luonnollisessa peliasennossa. Monilla hyökkääjillä varsi yltää suunnilleen leukaan. Lisää ulottuvuutta, mailapuolustuksen kantamaa tai vipuvartta haluava voi suosia nenän korkeutta." },
      "cutting a stick shorter makes it feel stiffer, which can affect shooting.": { no: "en kortere kølle føles stivere, noe som kan påvirke skuddet.", da: "en kortere stav føles stivere, hvilket kan påvirke skuddet.", fi: "lyhennetty maila tuntuu jäykemmältä, mikä voi vaikuttaa laukaukseen." },
      "Check the blade:": { no: "Kontroller bladet:", da: "Kontrollér bladet:", fi: "Tarkista lapa:" },
      "the blade should sit flat while skating and handling the puck.": { no: "bladet bør ligge flatt når du går på skøyter og fører pucken.", da: "bladet bør ligge fladt, når du skøjter og fører pucken.", fi: "lavan tulisi olla tasaisesti jäällä luisteltaessa ja kiekkoa käsiteltäessä." },
      "defense players often add length, while forwards may favor control.": { no: "backer velger ofte mer lengde, mens løpere kan prioritere kontroll.", da: "backer vælger ofte mere længde, mens angribere kan prioritere kontrol.", fi: "puolustajat valitsevat usein lisää pituutta, kun taas hyökkääjät voivat suosia hallintaa." },
      "This youth hockey stick size chart and adult reference provide broad starting points. Always prioritize the player’s actual height and comfortable stance.": { no: "Størrelsestabellen for ungdomskøller og voksenreferansen gir brede utgangspunkter. Prioriter alltid spillerens faktiske høyde og en komfortabel stilling.", da: "Størrelsestabellen til unge og voksenreferencen giver brede udgangspunkter. Prioritér altid spillerens faktiske højde og en behagelig stilling.", fi: "Nuorten mailakokotaulukko ja aikuisten vertailu antavat yleisiä lähtökohtia. Aseta aina pelaajan todellinen pituus ja mukava peliasento etusijalle." },
      "For many players, the stick reaches around the chin while wearing skates. Forwards may choose slightly shorter for control, while defense players often prefer extra reach.": { no: "For mange spillere når køllen omtrent til haken med skøyter på. Løpere kan velge litt kortere for kontroll, mens backer ofte foretrekker større rekkevidde.", da: "For mange spillere når staven omtrent til hagen med skøjter på. Angribere kan vælge lidt kortere for kontrol, mens backer ofte foretrækker længere rækkevidde.", fi: "Monilla pelaajilla maila yltää luistimet jalassa suunnilleen leukaan. Hyökkääjät voivat valita hieman lyhyemmän hallinnan vuoksi, kun taas puolustajat suosivat usein lisäulottuvuutta." },
      "Yes, but cutting makes it feel stiffer. Measure and test the desired length before making a permanent cut.": { no: "Ja, men kapping gjør at den føles stivere. Mål og test ønsket lengde før du gjør et permanent kutt.", da: "Ja, men afkortning får den til at føles stivere. Mål og test den ønskede længde, før du laver et permanent snit.", fi: "Kyllä, mutta katkaisu saa sen tuntumaan jäykemmältä. Mittaa ja testaa haluttu pituus ennen pysyvää katkaisua." },
      "Change one variable at a time and tell your sharpener exactly what you felt on the ice.": { no: "Endre én ting om gangen og fortell sliperen nøyaktig hvordan det føltes på isen.", da: "Ændr én ting ad gangen, og fortæl sliberen præcis, hvordan det føltes på isen.", fi: "Muuta yhtä asiaa kerrallaan ja kerro teroittajalle tarkasti, miltä jäällä tuntui." },
      "Common questions": { sv: "Vanliga frågor", no: "Vanlige spørsmål", da: "Ofte stillede spørgsmål", fi: "Usein kysytyt kysymykset", fr: "Questions fréquentes", de: "Häufige Fragen" },
      "About HockeyTools FAQ": { sv: "Vanliga frågor om HockeyTools", no: "Vanlige spørsmål om HockeyTools", da: "FAQ om HockeyTools", fi: "Usein kysyttyä HockeyToolsista", fr: "FAQ sur HockeyTools", de: "Häufige Fragen zu HockeyTools" },
      "Hockey stick models FAQ": { sv: "Vanliga frågor om hockeyklubbsmodeller", no: "Vanlige spørsmål om hockeykøllemodeller", da: "FAQ om hockeystavmodeller", fi: "Usein kysyttyä jääkiekkomailamalleista", fr: "FAQ sur les modèles de crosses de hockey", de: "FAQ zu Hockeyschlägermodellen" },
      "Who researches and edits HockeyTools?": { sv: "Vem gör research och redigerar HockeyTools?", no: "Hvem står for research og redigering av HockeyTools?", da: "Hvem researcher og redigerer HockeyTools?", fi: "Kuka tutkii ja toimittaa HockeyToolsin sisältöä?", fr: "Qui effectue les recherches et rédige le contenu de HockeyTools ?", de: "Wer recherchiert und redigiert HockeyTools?" },
      "Martin Sjöberg researches and edits the site. Gabriel contributes a young player's perspective. HockeyTools does not present either as an independent equipment-fitting professional.": {
        sv: "Martin Sjöberg gör research och redigerar sajten. Gabriel bidrar med en ung spelares perspektiv. HockeyTools framställer inte någon av dem som en oberoende professionell utprovare av hockeyutrustning.",
        no: "Martin Sjöberg står for research og redigering av nettstedet. Gabriel bidrar med perspektivet til en ung spiller. HockeyTools fremstiller ingen av dem som en uavhengig fagperson innen tilpasning av hockeyutstyr.",
        da: "Martin Sjöberg researcher og redigerer siden. Gabriel bidrager med en ung spillers perspektiv. HockeyTools fremstiller ingen af dem som en uafhængig fagperson i tilpasning af hockeyudstyr.",
        fi: "Martin Sjöberg tutkii ja toimittaa sivuston sisältöä. Gabriel tuo mukaan nuoren pelaajan näkökulman. HockeyTools ei esitä kumpaakaan riippumattomana jääkiekkovarusteiden sovitusammattilaisena.",
        fr: "Martin Sjöberg effectue les recherches et rédige le contenu du site. Gabriel apporte le point de vue d’un jeune joueur. HockeyTools ne présente ni l’un ni l’autre comme un professionnel indépendant de l’ajustement des équipements.",
        de: "Martin Sjöberg recherchiert und redigiert die Website. Gabriel bringt die Perspektive eines jungen Spielers ein. HockeyTools stellt keinen von beiden als unabhängigen Fachmann für die Anpassung von Hockeyausrüstung dar."
      },
      "Are calculator results exact?": { sv: "Är kalkylatorernas resultat exakta?", no: "Er resultatene fra kalkulatorene nøyaktige?", da: "Er beregnernes resultater præcise?", fi: "Ovatko laskureiden tulokset tarkkoja?", fr: "Les résultats des calculateurs sont-ils exacts ?", de: "Sind die Ergebnisse der Rechner exakt?" },
      "No. They are starting estimates based on simplified inputs. Check equipment in a natural stance and verify changes through practice or on ice.": {
        sv: "Nej. De är uppskattningar att utgå från och bygger på förenklade indata. Kontrollera utrustningen i en naturlig ställning och utvärdera ändringar under träning eller på isen.",
        no: "Nei. De er startestimater basert på forenklede inndata. Kontroller utstyret i en naturlig stilling, og vurder endringer på trening eller på isen.",
        da: "Nej. De er startestimater baseret på forenklede oplysninger. Kontrollér udstyret i en naturlig stilling, og afprøv ændringer til træning eller på isen.",
        fi: "Eivät. Ne ovat yksinkertaistettuihin lähtötietoihin perustuvia arvioita. Tarkista varusteiden sopivuus luonnollisessa peliasennossa ja kokeile muutoksia harjoituksissa tai jäällä.",
        fr: "Non. Ce sont des estimations de départ fondées sur des données simplifiées. Vérifiez l’équipement dans une posture naturelle et évaluez les changements à l’entraînement ou sur la glace.",
        de: "Nein. Sie sind Ausgangsschätzungen auf Basis vereinfachter Eingaben. Prüfe die Ausrüstung in einer natürlichen Haltung und bewerte Änderungen im Training oder auf dem Eis."
      },
      "Does Gabbe Approved mean a product passed an independent test?": { sv: "Betyder Gabbe Approved att produkten har klarat ett oberoende test?", no: "Betyr Gabbe Approved at produktet har bestått en uavhengig test?", da: "Betyder Gabbe Approved, at produktet har bestået en uafhængig test?", fi: "Tarkoittaako Gabbe Approved, että tuote on läpäissyt riippumattoman testin?", fr: "Le badge Gabbe Approved signifie-t-il que le produit a passé un test indépendant ?", de: "Bedeutet Gabbe Approved, dass das Produkt einen unabhängigen Test bestanden hat?" },
      "No. It reflects Gabbe's personal approval from the perspective of a young hockey player. It is not an independent test or a guarantee that a product will fit everyone.": {
        sv: "Nej. Märket uttrycker Gabbes personliga bedömning utifrån hans perspektiv som ung hockeyspelare. Det är inte ett oberoende test eller en garanti för att produkten passar alla.",
        no: "Nei. Merket uttrykker Gabbes personlige vurdering fra perspektivet til en ung hockeyspiller. Det er ikke en uavhengig test eller en garanti for at produktet passer for alle.",
        da: "Nej. Mærket viser Gabbes personlige vurdering fra en ung ishockeyspillers perspektiv. Det er ikke en uafhængig test eller en garanti for, at produktet passer til alle.",
        fi: "Ei. Merkki kertoo Gaben henkilökohtaisesta arviosta nuoren jääkiekkoilijan näkökulmasta. Se ei ole riippumaton testi eikä takuu siitä, että tuote sopii kaikille.",
        fr: "Non. Le badge exprime l’avis personnel de Gabbe du point de vue d’un jeune joueur de hockey. Il ne s’agit pas d’un test indépendant ni d’une garantie que le produit conviendra à tout le monde.",
        de: "Nein. Das Abzeichen gibt Gabbes persönliche Einschätzung aus der Sicht eines jungen Hockeyspielers wieder. Es ist weder ein unabhängiger Test noch eine Garantie, dass das Produkt für alle passt."
      },
      "How does HockeyTools check technical claims?": { sv: "Hur kontrollerar HockeyTools tekniska påståenden?", no: "Hvordan kontrollerer HockeyTools tekniske påstander?", da: "Hvordan kontrollerer HockeyTools tekniske påstande?", fi: "Miten HockeyTools tarkistaa tekniset väitteet?", fr: "Comment HockeyTools vérifie-t-il les affirmations techniques ?", de: "Wie überprüft HockeyTools technische Aussagen?" },
      "We prioritize manufacturer information, patents, technical documents and published research. We distinguish manufacturer claims, documented facts and interpretation, and identify uncertainty where evidence is limited.": {
        sv: "Vi prioriterar tillverkarinformation, patent, tekniska dokument och publicerad forskning. Vi skiljer mellan tillverkarnas påståenden, dokumenterade fakta och tolkningar och markerar osäkerhet när underlaget är begränsat.",
        no: "Vi prioriterer produsentinformasjon, patenter, tekniske dokumenter og publisert forskning. Vi skiller mellom produsentpåstander, dokumenterte fakta og tolkninger, og markerer usikkerhet når grunnlaget er begrenset.",
        da: "Vi prioriterer producentoplysninger, patenter, tekniske dokumenter og publiceret forskning. Vi skelner mellem producentpåstande, dokumenterede fakta og fortolkninger og gør opmærksom på usikkerhed, når grundlaget er begrænset.",
        fi: "Suosimme valmistajien tietoja, patentteja, teknisiä asiakirjoja ja julkaistua tutkimusta. Erittelemme valmistajien väitteet, dokumentoidut faktat ja tulkinnat sekä kerromme, jos näyttö on rajallista.",
        fr: "Nous privilégions les informations des fabricants, les brevets, les documents techniques et les recherches publiées. Nous distinguons les affirmations des fabricants, les faits documentés et les interprétations, et signalons les incertitudes lorsque les données sont limitées.",
        de: "Wir bevorzugen Herstellerinformationen, Patente, technische Dokumente und veröffentlichte Forschung. Wir unterscheiden zwischen Herstellerangaben, dokumentierten Fakten und Interpretationen und benennen Unsicherheiten bei begrenzter Beweislage."
      },
      "Does advertising mean HockeyTools endorses an advertiser's products?": { sv: "Betyder en annons att HockeyTools rekommenderar annonsörens produkter?", no: "Betyr en annonse at HockeyTools anbefaler annonsørens produkter?", da: "Betyder en annonce, at HockeyTools anbefaler annoncørens produkter?", fi: "Tarkoittaako mainos, että HockeyTools suosittelee mainostajan tuotteita?", fr: "Une publicité signifie-t-elle que HockeyTools recommande les produits de l’annonceur ?", de: "Bedeutet eine Anzeige, dass HockeyTools die Produkte des Werbenden empfiehlt?" },
      "No. An ad placement is not an endorsement. Manufacturer claims and editorial guidance should be read with their attribution and context.": {
        sv: "Nej. En annonsplats är inte en rekommendation. Tillverkarpåståenden och redaktionella råd ska läsas med hänsyn till källan och sammanhanget.",
        no: "Nei. En annonseplassering er ikke en anbefaling. Produsentpåstander og redaksjonelle råd må leses med kildeangivelse og sammenheng.",
        da: "Nej. En annonceplacering er ikke en anbefaling. Producentpåstande og redaktionelle råd skal læses med kildeangivelse og sammenhæng.",
        fi: "Ei. Mainospaikka ei ole suositus. Valmistajien väitteet ja toimitukselliset ohjeet tulee lukea lähde ja asiayhteys huomioiden.",
        fr: "Non. La présence d’une annonce ne constitue pas une recommandation. Les affirmations des fabricants et les conseils éditoriaux doivent être lus avec leur attribution et leur contexte.",
        de: "Nein. Eine Anzeigenplatzierung ist keine Empfehlung. Herstellerangaben und redaktionelle Hinweise sollten mit Quellenangabe und Kontext gelesen werden."
      },
      "Are the model descriptions independent product tests?": { sv: "Är modellbeskrivningarna oberoende produkttester?", no: "Er modellbeskrivelsene uavhengige produkttester?", da: "Er modelbeskrivelserne uafhængige produkttests?", fi: "Ovatko mallikuvaukset riippumattomia tuotetestejä?", fr: "Les descriptions des modèles sont-elles des tests indépendants ?", de: "Sind die Modellbeschreibungen unabhängige Produkttests?" },
      "No. They summarize information published by manufacturers and link to product pages. Manufacturer performance claims are not presented as independent test results.": {
        sv: "Nej. De sammanfattar information som tillverkarna har publicerat och länkar till produktsidor. Tillverkarnas prestandapåståenden presenteras inte som oberoende testresultat.",
        no: "Nei. De oppsummerer informasjon publisert av produsentene og lenker til produktsider. Produsentenes påstander om ytelse presenteres ikke som resultater fra uavhengige tester.",
        da: "Nej. De sammenfatter oplysninger fra producenterne og linker til produktsider. Producenternes præstationspåstande præsenteres ikke som uafhængige testresultater.",
        fi: "Eivät. Ne kokoavat valmistajien julkaisemaa tietoa ja linkittävät tuotesivuille. Valmistajien suorituskykyväitteitä ei esitetä riippumattomien testien tuloksina.",
        fr: "Non. Elles résument les informations publiées par les fabricants et renvoient à leurs pages produit. Les affirmations de performance des fabricants ne sont pas présentées comme des résultats de tests indépendants.",
        de: "Nein. Sie fassen von Herstellern veröffentlichte Informationen zusammen und verlinken auf Produktseiten. Leistungsangaben der Hersteller werden nicht als Ergebnisse unabhängiger Tests dargestellt."
      },
      "Is this a complete list of available hockey sticks?": { sv: "Är det här en komplett lista över tillgängliga hockeyklubbor?", no: "Er dette en komplett liste over tilgjengelige hockeykøller?", da: "Er dette en komplet liste over tilgængelige hockeystave?", fi: "Onko tämä kattava luettelo saatavilla olevista jääkiekkomailoista?", fr: "Cette liste couvre-t-elle toutes les crosses de hockey disponibles ?", de: "Ist dies eine vollständige Liste aller verfügbaren Hockeyschläger?" },
      "No. The page highlights selected models from each listed brand. Product ranges, names and availability can change during a season.": {
        sv: "Nej. Sidan visar ett urval av modeller från varje märke som listas. Sortiment, modellnamn och tillgänglighet kan förändras under säsongen.",
        no: "Nei. Siden viser et utvalg modeller fra hvert merke. Sortiment, modellnavn og tilgjengelighet kan endres i løpet av sesongen.",
        da: "Nej. Siden viser et udvalg af modeller fra hvert mærke. Sortiment, modelnavne og tilgængelighed kan ændre sig i løbet af sæsonen.",
        fi: "Ei. Sivulla esitellään valikoituja malleja kustakin mukana olevasta tuotemerkistä. Valikoima, mallinimet ja saatavuus voivat muuttua kauden aikana.",
        fr: "Non. La page présente une sélection de modèles pour chaque marque citée. Les gammes, les noms et la disponibilité peuvent évoluer au cours de la saison.",
        de: "Nein. Die Seite stellt ausgewählte Modelle der aufgeführten Marken vor. Sortiment, Modellnamen und Verfügbarkeit können sich während der Saison ändern."
      },
      "How are the model descriptions prepared?": { sv: "Hur tar ni fram modellbeskrivningarna?", no: "Hvordan utarbeides modellbeskrivelsene?", da: "Hvordan udarbejdes modelbeskrivelserne?", fi: "Miten mallikuvaukset laaditaan?", fr: "Comment les descriptions des modèles sont-elles préparées ?", de: "Wie werden die Modellbeschreibungen erstellt?" },
      "Descriptions are based on the linked manufacturer information. Where a claim comes from a manufacturer, it is identified as such; this page does not claim hands-on testing of every model.": {
        sv: "Beskrivningarna bygger på den länkade informationen från tillverkarna. Tillverkarnas påståenden anges som sådana; sidan gör inte anspråk på att varje modell har testats praktiskt.",
        no: "Beskrivelsene bygger på den lenkede produsentinformasjonen. Påstander fra produsentene oppgis som dette; siden hevder ikke at alle modellene er praktisk testet.",
        da: "Beskrivelserne bygger på de linkede producentoplysninger. Producentpåstande angives som sådanne; siden hævder ikke, at alle modeller er blevet afprøvet i praksis.",
        fi: "Kuvaukset perustuvat linkitettyihin valmistajatietoihin. Valmistajan väitteet merkitään sellaisiksi; sivu ei väitä, että jokaista mallia olisi testattu käytännössä.",
        fr: "Les descriptions reposent sur les informations des fabricants auxquelles elles renvoient. Les affirmations des fabricants sont signalées comme telles ; la page ne prétend pas avoir testé chaque modèle sur le terrain.",
        de: "Die Beschreibungen beruhen auf den verlinkten Herstellerinformationen. Herstellerangaben werden als solche gekennzeichnet; die Seite behauptet nicht, jedes Modell selbst getestet zu haben."
      },
      "What does the Gabbe Approved badge mean?": { sv: "Vad betyder Gabbe Approved-märket?", no: "Hva betyr Gabbe Approved-merket?", da: "Hvad betyder Gabbe Approved-mærket?", fi: "Mitä Gabbe Approved -merkki tarkoittaa?", fr: "Que signifie le badge Gabbe Approved ?", de: "Was bedeutet das Gabbe-Approved-Abzeichen?" },
      "It reflects Gabbe's personal opinion from the perspective of a young hockey player. It is not an independent product test or a guarantee that the stick will suit everyone.": {
        sv: "Det uttrycker Gabbes personliga uppfattning utifrån perspektivet som ung hockeyspelare. Det är inte ett oberoende produkttest eller en garanti för att klubban passar alla.",
        no: "Det uttrykker Gabbes personlige mening fra perspektivet til en ung hockeyspiller. Det er ikke en uavhengig produkttest eller en garanti for at køllen passer for alle.",
        da: "Det udtrykker Gabbes personlige mening fra en ung ishockeyspillers perspektiv. Det er ikke en uafhængig produkttest eller en garanti for, at staven passer til alle.",
        fi: "Merkki kertoo Gaben henkilökohtaisesta mielipiteestä nuoren jääkiekkoilijan näkökulmasta. Se ei ole riippumaton tuotetesti eikä takuu siitä, että maila sopii kaikille.",
        fr: "Il exprime l’avis personnel de Gabbe du point de vue d’un jeune joueur de hockey. Ce n’est ni un test indépendant ni une garantie que la crosse conviendra à tout le monde.",
        de: "Es gibt Gabbes persönliche Meinung aus der Sicht eines jungen Hockeyspielers wieder. Es ist weder ein unabhängiger Produkttest noch eine Garantie, dass der Schläger für alle geeignet ist."
      },
      "Research and editing: Martin Sjöberg. Gabriel contributes a young-player perspective. No independent professional review is claimed unless a reviewer is named.": {
        sv: "Research och redigering: Martin Sjöberg. Gabriel bidrar med en ung spelares perspektiv. Vi uppger inte att en sakkunnig har granskat innehållet oberoende om ingen granskare anges.",
        no: "Research og redigering: Martin Sjöberg. Gabriel bidrar med perspektivet til en ung spiller. Vi hevder ikke at en fagperson har vurdert innholdet uavhengig hvis ingen fagperson er navngitt.",
        da: "Research og redigering: Martin Sjöberg. Gabriel bidrager med en ung spillers perspektiv. Vi hævder ikke, at indholdet er uafhængigt fagligt vurderet, medmindre en fagperson er navngivet.",
        fi: "Tutkimus ja toimitus: Martin Sjöberg. Gabriel tuo mukaan nuoren pelaajan näkökulman. Emme väitä asiantuntijan tarkistaneen sisältöä riippumattomasti, ellei tarkistajaa ole nimetty.",
        fr: "Recherche et rédaction : Martin Sjöberg. Gabriel apporte le point de vue d’un jeune joueur. Nous ne prétendons pas qu’un spécialiste a effectué une vérification indépendante si aucun relecteur n’est nommé.",
        de: "Recherche und Redaktion: Martin Sjöberg. Gabriel bringt die Perspektive eines jungen Spielers ein. Eine unabhängige fachliche Prüfung wird nur dann behauptet, wenn eine prüfende Person genannt ist."
      },
      "5/8 vs 1/2 Skate Sharpening": {
        sv: "Skridskoslipning: 5/8 eller 1/2 tum?", no: "Skøytesliping: 5/8 eller 1/2 tomme?", da: "Skøjteslibning: 5/8 eller 1/2 tomme?", fi: "Luistinten teroitus: 5/8 vai 1/2 tuumaa?", fr: "Affûtage des patins : 5/8 ou 1/2 pouce ?", de: "Schlittschuhschliff: 5/8 oder 1/2 Zoll?"
      },
      "Which one has more grip?": {
        sv: "Vilken ger bäst grepp?", no: "Hvilken gir best grep?", da: "Hvilken giver mest kantgreb?", fi: "Kumpi antaa enemmän pitoa?", fr: "Quel rayon offre le plus d’accroche ?", de: "Welcher Hohlschliff bietet mehr Grip?"
      },
      "5/8 vs 1/2 side-by-side": {
        sv: "5/8 jämfört med 1/2 tum", no: "5/8 sammenlignet med 1/2 tomme", da: "5/8 sammenlignet med 1/2 tomme", fi: "5/8 ja 1/2 tuuman vertailu", fr: "Comparaison entre 5/8 et 1/2 pouce", de: "5/8 und 1/2 Zoll im Vergleich"
      },
      "5/8 inch: the balanced option": {
        sv: "5/8 tum: ett balanserat alternativ", no: "5/8 tomme: et balansert alternativ", da: "5/8 tomme: et afbalanceret valg", fi: "5/8 tuumaa: tasapainoinen vaihtoehto", fr: "5/8 pouce : une option équilibrée", de: "5/8 Zoll: die ausgewogene Option"
      },
      "1/2 inch: the grip-first option": {
        sv: "1/2 tum: alternativet med mer grepp", no: "1/2 tomme: alternativet med mer grep", da: "1/2 tomme: løsningen med mere kantgreb", fi: "1/2 tuumaa: pitävämpi vaihtoehto", fr: "1/2 pouce : priorité à l’accroche", de: "1/2 Zoll: die grifforientierte Option"
      },
      "When to switch between them": {
        sv: "När du kan byta mellan dem", no: "Når du kan bytte mellom dem", da: "Hvornår du kan skifte mellem dem", fi: "Milloin vaihtaa niiden välillä", fr: "Quand passer de l’un à l’autre", de: "Wann ein Wechsel sinnvoll sein kann"
      },
      "5/8 vs 1/2 FAQ": {
        sv: "Vanliga frågor om 5/8 och 1/2 tum", no: "Vanlige spørsmål om 5/8 og 1/2 tomme", da: "FAQ om 5/8 og 1/2 tomme", fi: "Usein kysyttyä 5/8 ja 1/2 tuumasta", fr: "FAQ : 5/8 ou 1/2 pouce", de: "FAQ zu 5/8 und 1/2 Zoll"
      },
      "Match the category to the player": {
        sv: "Matcha flexklassen med spelaren", no: "Tilpass flexklassen til spilleren", da: "Tilpas flexklassen til spilleren", fi: "Valitse pelaajalle sopiva flexluokka", fr: "Choisir la catégorie adaptée au joueur", de: "Die Flex-Kategorie auf den Spieler abstimmen"
      },
      "Bauer stick flex categories": {
        sv: "Bauers flexklasser för hockeyklubbor", no: "Bauers flexklasser for hockeykøller", da: "Bauers flexklasser for hockeystave", fi: "Bauerin mailojen flexluokat", fr: "Catégories de flex des crosses Bauer", de: "Bauers Flex-Kategorien für Hockeyschläger"
      },
      "Choosing your Bauer stick": {
        sv: "Så väljer du Bauer-klubba", no: "Slik velger du Bauer-kølle", da: "Sådan vælger du en Bauer-stav", fi: "Näin valitset Bauer-mailan", fr: "Choisir une crosse Bauer", de: "Den passenden Bauer-Schläger wählen"
      },
      "Five things to check before you buy": {
        sv: "Fem saker att kontrollera före köp", no: "Fem ting du bør sjekke før kjøp", da: "Fem ting, du bør kontrollere før køb", fi: "Viisi asiaa, jotka kannattaa tarkistaa ennen ostoa", fr: "Cinq points à vérifier avant l’achat", de: "Fünf Punkte vor dem Kauf"
      },
      "Bauer flex FAQ": {
        sv: "Vanliga frågor om Bauer-klubbors flex", no: "Vanlige spørsmål om flex på Bauer-køller", da: "FAQ om flex på Bauer-stave", fi: "Usein kysyttyä Bauer-mailojen flexistä", fr: "FAQ sur le flex des crosses Bauer", de: "FAQ zum Flex von Bauer-Schlägern"
      },
      "Why 5/8 is a useful starting point": {
        sv: "Därför kan 5/8 tum vara en användbar startpunkt", no: "Derfor kan 5/8 tomme være et nyttig utgangspunkt", da: "Derfor kan 5/8 tomme være et nyttigt udgangspunkt", fi: "Miksi 5/8 tuumaa voi olla hyödyllinen lähtökohta", fr: "Pourquoi 5/8 pouce peut être un bon point de départ", de: "Warum 5/8 Zoll ein sinnvoller Ausgangspunkt sein kann"
      },
      "Beginner hollow comparison": {
        sv: "Jämförelse av skålradier för nybörjare", no: "Sammenligning av sliperadier for nybegynnere", da: "Sammenligning af sliberadier for begyndere", fi: "Aloittelijoille sopivien urasäteiden vertailu", fr: "Comparaison des rayons d’affûtage pour débutants", de: "Hohlschliff-Vergleich für Anfänger"
      },
      "Step-by-step: choosing your first hollow": {
        sv: "Steg för steg: välj din första skålradie", no: "Trinn for trinn: velg din første sliperadius", da: "Trin for trin: vælg din første sliberadius", fi: "Vaihe vaiheelta: valitse ensimmäinen urasäde", fr: "Étape par étape : choisir son premier rayon d’affûtage", de: "Schritt für Schritt: den ersten Hohlschliff wählen"
      },
      "Beginner hollow FAQ": {
        sv: "Vanliga frågor om skålradie för nybörjare", no: "Vanlige spørsmål om sliperadius for nybegynnere", da: "FAQ om sliberadius for begyndere", fi: "Usein kysyttyä aloittelijan urasäteestä", fr: "FAQ sur le rayon d’affûtage pour débutants", de: "FAQ zum Hohlschliff für Anfänger"
      },
      "A practical weight-to-flex starting point": {
        sv: "Praktisk utgångspunkt för flex utifrån vikt", no: "Praktisk utgangsverdi for flex etter vekt", da: "Praktisk flexudgangspunkt efter vægt", fi: "Käytännön painoon perustuva flex-lähtökohta", fr: "Un point de départ pratique selon le poids", de: "Praktischer Flex-Ausgangspunkt nach Gewicht"
      },
      "Weight-to-flex chart": {
        sv: "Tabell över vikt och flex", no: "Tabell over vekt og flex", da: "Oversigt over vægt og flex", fi: "Painon ja flexin taulukko", fr: "Tableau poids et flex", de: "Tabelle: Körpergewicht und Flex"
      },
      "How to adjust your flex": {
        sv: "Så justerar du flexvalet", no: "Slik justerer du flexvalget", da: "Sådan justerer du flexvalget", fi: "Näin tarkennat flexvalintaa", fr: "Ajuster le choix du flex", de: "Den Flex passend abstimmen"
      },
      "Best stick flex FAQ": {
        sv: "Vanliga frågor om klubbflex efter vikt", no: "Vanlige spørsmål om kølleflex etter vekt", da: "FAQ om stavflex efter vægt", fi: "Usein kysyttyä mailan flexistä painon mukaan", fr: "FAQ sur le flex selon le poids", de: "FAQ zum Schläger-Flex nach Gewicht"
      },
      "Use flex as a range": {
        sv: "Se flex som ett intervall", no: "Bruk flex som et intervall", da: "Se flex som et interval", fi: "Käsittele flexiä vaihteluvälinä", fr: "Considérer le flex comme une plage", de: "Flex als Bereich betrachten"
      },
      "CCM stick categories and flex": {
        sv: "CCM:s klubbstorlekar och flex", no: "CCMs køllekategorier og flex", da: "CCM-stavkategorier og flex", fi: "CCM-mailaluokat ja flex", fr: "Catégories de crosses CCM et flex", de: "CCM-Schlägerkategorien und Flex"
      },
      "CCM model differences": {
        sv: "Skillnader mellan CCM-modeller", no: "Forskjeller mellom CCM-modeller", da: "Forskelle mellem CCM-modeller", fi: "CCM-mallien erot", fr: "Différences entre les modèles CCM", de: "Unterschiede zwischen CCM-Modellen"
      },
      "CCM flex FAQ": {
        sv: "Vanliga frågor om CCM-klubbors flex", no: "Vanlige spørsmål om flex på CCM-køller", da: "FAQ om flex på CCM-stave", fi: "Usein kysyttyä CCM-mailojen flexistä", fr: "FAQ sur le flex des crosses CCM", de: "FAQ zum Flex von CCM-Schlägern"
      },
      "Cut once, measure twice": {
        sv: "Mät två gånger, kapa en gång", no: "Mål to ganger, kapp én gang", da: "Mål to gange, og skær én gang", fi: "Mittaa kahdesti, katkaise kerran", fr: "Mesurez deux fois, coupez une fois", de: "Zweimal messen, einmal kürzen"
      },
      "How cutting changes your stick": {
        sv: "Så påverkar kapning klubban", no: "Slik påvirker kapping køllen", da: "Sådan påvirker afkortning staven", fi: "Näin lyhentäminen vaikuttaa mailaan", fr: "Comment la coupe modifie la crosse", de: "Wie das Kürzen den Schläger verändert"
      },
      "Safe cutting steps": {
        sv: "Så kapar du klubban säkert", no: "Slik kapper du køllen trygt", da: "Sådan afkorter du staven sikkert", fi: "Mailan turvallinen katkaisu", fr: "Étapes pour couper la crosse en toute sécurité", de: "Den Schläger sicher kürzen"
      },
      "Step-by-step cutting guide": {
        sv: "Steg för steg: kapa hockeyklubban", no: "Trinnvis guide til å kappe hockeykøllen", da: "Trin for trin: afkort hockeystaven", fi: "Vaiheittainen ohje mailan lyhentämiseen", fr: "Guide étape par étape pour couper une crosse", de: "Schritt für Schritt: Hockeyschläger kürzen"
      },
      "Common mistakes": {
        sv: "Vanliga misstag", no: "Vanlige feil", da: "Almindelige fejl", fi: "Yleiset virheet", fr: "Erreurs fréquentes", de: "Häufige Fehler"
      },
      "Stick cutting FAQ": {
        sv: "Vanliga frågor om att kapa klubban", no: "Vanlige spørsmål om å kappe køllen", da: "FAQ om at afkorte staven", fi: "Usein kysyttyä mailan katkaisemisesta", fr: "FAQ sur la coupe des crosses", de: "FAQ zum Kürzen des Schlägers"
      },
      "Chin or nose?": {
        sv: "Hakan eller näsan?", no: "Hake eller nese?", da: "Hage eller næse?", fi: "Leuka vai nenä?", fr: "Au menton ou au nez ?", de: "Kinn oder Nase?"
      },
      "Stick length by position": {
        sv: "Klubblängd efter position", no: "Køllelengde etter posisjon", da: "Stavlængde efter position", fi: "Mailan pituus pelipaikan mukaan", fr: "Longueur de crosse selon le poste", de: "Schlägerlänge nach Position"
      },
      "Measuring in the right stance": {
        sv: "Mät i rätt ställning", no: "Mål i riktig stilling", da: "Mål i den rette stilling", fi: "Mittaa oikeassa peliasennossa", fr: "Mesurer dans la bonne posture", de: "In der richtigen Haltung messen"
      },
      "Young players grow too": {
        sv: "Unga spelare växer också", no: "Unge spillere vokser også", da: "Unge spillere vokser også", fi: "Nuoret pelaajatkin kasvavat", fr: "Les jeunes joueurs grandissent aussi", de: "Auch junge Spieler wachsen"
      },
      "Common mistakes to avoid": {
        sv: "Vanliga misstag att undvika", no: "Vanlige feil du bør unngå", da: "Almindelige fejl, du bør undgå", fi: "Yleisiä vältettäviä virheitä", fr: "Erreurs fréquentes à éviter", de: "Häufige Fehler vermeiden"
      },
      "Stick length FAQ": {
        sv: "Vanliga frågor om klubblängd", no: "Vanlige spørsmål om køllelengde", da: "FAQ om stavlængde", fi: "Usein kysyttyä mailan pituudesta", fr: "FAQ sur la longueur de crosse", de: "FAQ zur Schlägerlänge"
      },
      "Length and flex work together": {
        sv: "Klubblängd och flex påverkar varandra", no: "Køllelengde og flex virker sammen", da: "Stavlængde og flex påvirker hinanden", fi: "Mailan pituus ja flex vaikuttavat yhdessä", fr: "La longueur et le flex fonctionnent ensemble", de: "Länge und Flex wirken zusammen"
      },
      "Youth sizing by height": {
        sv: "Storleksguide för unga efter längd", no: "Størrelsesguide for unge etter høyde", da: "Størrelsesguide til unge efter højde", fi: "Nuorten kokotaulukko pituuden mukaan", fr: "Tailles jeunesse selon la taille du joueur", de: "Jugendgrößen nach Körpergröße"
      },
      "How to size youth sticks": {
        sv: "Så väljer du storlek på ungdomsklubbor", no: "Slik finner du riktig køllestørrelse for unge", da: "Sådan finder du den rette stavstørrelse til unge", fi: "Nuorten mailan koon valinta", fr: "Choisir la taille d’une crosse pour jeune joueur", de: "Die passende Schlägergröße für junge Spieler finden"
      },
      "Three sizing rules for youth players": {
        sv: "Tre storleksråd för unga spelare", no: "Tre størrelsesråd for unge spillere", da: "Tre størrelsesråd til unge spillere", fi: "Kolme kokovinkkiä nuorille pelaajille", fr: "Trois règles de taille pour les jeunes joueurs", de: "Drei Größenregeln für junge Spieler"
      },
      "When to cut": {
        sv: "När du bör kapa klubban", no: "Når du bør kappe køllen", da: "Hvornår du bør afkorte staven", fi: "Milloin mailaa kannattaa lyhentää", fr: "Quand couper la crosse", de: "Wann der Schläger gekürzt werden sollte"
      },
      "Youth stick FAQ": {
        sv: "Vanliga frågor om ungdomsklubbor", no: "Vanlige spørsmål om køller for unge spillere", da: "FAQ om stave til unge spillere", fi: "Usein kysyttyä nuorten mailoista", fr: "FAQ sur les crosses pour jeunes", de: "FAQ zu Jugend-Hockeyschlägern"
      },
      "Bauer Stick Flex Chart": {
        sv: "Bauer flexguide för hockeyklubbor",
        fr: "Tableau du flex des crosses Bauer",
        de: "Bauer-Flex-Tabelle für Hockeyschläger"
      },
      "Best Skate Hollow for Beginners": {
        sv: "Bästa skålradien för nybörjare",
        fr: "Quel creux d’affûtage choisir quand on débute ?",
        de: "Der beste Hohlschliff für Anfänger"
      },
      "Best Hockey Stick Flex by Weight": {
        sv: "Hockeyklubbans flex efter spelarens vikt",
        fr: "Flex de crosse selon le poids du joueur",
        de: "Hockeyschläger-Flex nach Körpergewicht"
      },
      "CCM Stick Flex Chart": {
        sv: "CCM:s flexguide för hockeyklubbor",
        fr: "Tableau des flex de crosses CCM",
        de: "CCM-Flex-Tabelle für Hockeyschläger"
      },
      "Hockey Stick Cutting Guide": {
        sv: "Guide: så kapar du hockeyklubban",
        fr: "Guide pour raccourcir une crosse de hockey",
        de: "Ratgeber zum Kürzen eines Hockeyschlägers"
      },
      "How Long Should My Hockey Stick Be?": {
        sv: "Hur lång ska hockeyklubban vara?",
        fr: "Quelle longueur choisir pour une crosse de hockey ?",
        de: "Wie lang sollte ein Hockeyschläger sein?"
      },
      "Youth Hockey Stick Sizing Guide": {
        sv: "Storleksguide för ungdomsklubbor",
        fr: "Guide des tailles de crosses de hockey pour les jeunes",
        de: "Größenratgeber für Jugend-Hockeyschläger"
      },
      "A better setup": {
        sv: "En bättre utrustning",
        no: "Et bedre oppsett",
        da: "Det rette hockeyudstyr",
        fi: "Parempi varustus",
        fr: "Une meilleure configuration",
        de: "Eine bessere Ausrüstung"
      },
      "Build your hockey setup in four steps": {
        sv: "Bygg din hockeyutrustning i fyra steg",
        no: "Bygg hockeyutstyret ditt i fire steg",
        da: "Sammensæt dit hockeyudstyr i fire trin",
        fi: "Kokoa itsellesi sopiva jääkiekkovarustus neljässä vaiheessa",
        fr: "Construisez votre équipement de hockey en quatre étapes",
        de: "Stelle deine Hockeyausrüstung in vier Schritten zusammen"
      },
      "Four-step process for stick flex, stick length, skate sharpening and skate profiling": {
        sv: "Fyra steg för klubbflex, klubblängd, skridskoslipning och skridskoprofilering",
        no: "Fire steg for kølleflex, køllelengde, skøytesliping og skøyteprofilering",
        da: "Fire trin for stavflex, stavlængde, skøjteslibning og skøjteprofilering",
        fi: "Nelivaiheinen prosessi mailan flexille, pituudelle, luistinten teroitukselle ja profiloinnille",
        fr: "Processus en quatre étapes pour le flex, la longueur de crosse, l’affûtage et le profilage des patins",
        de: "Vier Schritte für Schläger-Flex, Schlägerlänge, Schlittschuhschliff und Profilierung"
      },
      "Choose stick flex": { sv: "Välj klubbflex", no: "Velg flex på hockeykøllen", da: "Vælg stavflex", fi: "Valitse mailan flex", fr: "Choisir le flex de crosse", de: "Schläger-Flex wählen" },
      "Balance load, control and shooting style.": { sv: "Balansera laddning, kontroll och skottstil.", no: "Balanser belastning, kontroll og skuddstil.", da: "Balancer belastning, kontrol og skudstil.", fi: "Tasapainota kuormitus, hallinta ja laukaisutyyli.", fr: "Équilibrez chargement, contrôle et style de tir.", de: "Lasteigenschaft, Kontrolle und Schussstil ausbalancieren." },
      "Find stick length": { sv: "Välj klubblängd", no: "Finn køllelengde", da: "Find stavlængde", fi: "Valitse mailan pituus", fr: "Trouver la longueur de crosse", de: "Schlägerlänge finden" },
      "Check reach and blade contact in your stance.": { sv: "Kontrollera räckvidd och bladkontakt i din hållning.", no: "Kontroller rekkevidde og jernkontakt i skøytestillingen.", da: "Kontrollér rækkevidde og klingekontakt i din holdning.", fi: "Tarkista ulottuvuus ja terän kosketus omassa asennossa.", fr: "Vérifiez la portée et le contact de la lame dans votre posture.", de: "Reichweite und Kufenkontakt in deiner Haltung prüfen." },
      "Select skate sharpening": { sv: "Välj skridskoslipning", no: "Velg skøytesliping", da: "Vælg skøjteslibning", fi: "Valitse luistinten teroitus", fr: "Choisir l’affûtage des patins", de: "Schlittschuhschliff wählen" },
      "Choose a starting hollow for grip and glide.": { sv: "Välj en startskålradie för grepp och glid.", no: "Velg en sliperadius som utgangspunkt, med tanke på grep og glid.", da: "Vælg en startprofil for greb og glid.", fi: "Valitse lähtöura pidolle ja luistolle.", fr: "Choisissez un rayon de départ pour l’accroche et la glisse.", de: "Wähle einen Ausgangs-Hohlschliff für Grip und Gleiten." },
      "Understand skate profiling": { sv: "Förstå skridskoprofilering", no: "Forstå skøyteprofilering", da: "Forstå skøjteprofilering", fi: "Ymmärrä luistinprofilointi", fr: "Comprendre le profilage des patins", de: "Schlittschuhprofilierung verstehen" },
      "Review rocker, pitch and blade contact.": { sv: "Granska rocker, pitch och bladkontakt.", no: "Gå gjennom rocker, pitch og jernkontakt.", da: "Gennemgå rocker, pitch og klingekontakt.", fi: "Tarkista rocker, pitch ja terän kosketus.", fr: "Passez en revue le rocker, le pitch et le contact de lame.", de: "Rocker, Pitch und Kufenkontakt prüfen." },
      "See the fit": { sv: "Se passformen", no: "Se passformen", da: "Se pasformen", fi: "Katso istuvuus", fr: "Voir l’ajustement", de: "Die Passform sehen" },
      "Check the stick in a natural stance": { sv: "Kontrollera klubban i en naturlig hållning", no: "Kontroller køllen i en naturlig stilling", da: "Kontrollér staven i en naturlig holdning", fi: "Tarkista maila luonnollisessa asennossa", fr: "Vérifiez la crosse dans une posture naturelle", de: "Prüfe den Schläger in natürlicher Haltung" },
      "Stick length check with skates on and the blade flat on the ice": { sv: "Kontroll av klubblängd med skridskorna på och bladet platt mot isen", no: "Kontroll av køllelengde med skøyter på og bladet flatt mot isen", da: "Kontrol af stavlængde med skøjter på og bladet plant mod isen", fi: "Mailan pituuden tarkistus luistimet jalassa ja terä tasaisesti jäätä vasten", fr: "Contrôle de la longueur avec les patins aux pieds et la lame à plat sur la glace", de: "Schlägerlängenprüfung mit Schlittschuhen und flach aufliegender Kufe" },
      "Nose": { sv: "Näsa", no: "Nese", da: "Næse", fi: "Nenään", fr: "Nez", de: "Nase" },
      "Chin": { sv: "Haka", no: "Hake", da: "Hage", fi: "Leukaan", fr: "Menton", de: "Kinn" },
      "Flat blade contact": { sv: "Platt bladkontakt", no: "Flat jernkontakt", da: "Plan klingekontakt", fi: "Terän tasainen kosketus", fr: "Contact de lame à plat", de: "Flache Kufenauflage" },
      "Skates on: check chin and blade": { sv: "Skridskor på: kontrollera haka och blad", no: "Med skøyter på: kontroller hake og jern", da: "Med skøjter på: kontrollér hage og klinge", fi: "Luistimet päällä: tarkista leuka ja terä", fr: "Avec les patins : vérifiez menton et lame", de: "Mit Schlittschuhen: Kinn und Kufe prüfen" },
      "With skates on, many players start near the chin or slightly toward the nose. The blade should sit naturally on the ice.": { sv: "Med skridskor på börjar många spelare vid hakan eller något närmare näsan. Bladet ska ligga naturligt mot isen.", no: "Med skøyter på starter mange spillere ved haken eller litt mot nesen. Jernet bør ligge naturlig på isen.", da: "Med skøjter på starter mange spillere ved hagen eller lidt mod næsen. Klingen bør hvile naturligt på isen.", fi: "Luistimet jalassa monet pelaajat aloittavat leuan tasolta tai hieman nenän suunnasta. Terän tulee olla luonnollisesti jäässä.", fr: "Avec les patins, beaucoup de joueurs commencent près du menton ou légèrement vers le nez. La lame doit reposer naturellement sur la glace.", de: "Mit Schlittschuhen beginnen viele Spieler am Kinn oder etwas näher zur Nase. Die Kufe sollte natürlich auf dem Eis liegen." },
      "Three stick length checkpoints for control, stance and reach": { sv: "Tre kontrollpunkter för klubbens längd: kontroll, hållning och räckvidd", no: "Tre kontrollpunkter for køllelengde: kontroll, stilling og rekkevidde", da: "Tre kontrolpunkter for stavlængde: kontrol, holdning og rækkevidde", fi: "Kolme mailan pituuden tarkistuspistettä: hallinta, asento ja ulottuvuus", fr: "Trois points de contrôle pour la longueur : contrôle, posture et portée", de: "Drei Prüfpunkte für die Schlägerlänge: Kontrolle, Haltung und Reichweite" },
      "Blade": { sv: "Blad", no: "Jern", da: "Klinge", fi: "Terä", fr: "Lame", de: "Kufe" },
      "Flat and stable": { sv: "Plant och stabilt", no: "Flatt og stabilt", da: "Plant og stabilt", fi: "Tasainen ja vakaa", fr: "Plate et stable", de: "Flach und stabil" },
      "Stance": { sv: "Hållning", no: "Stilling", da: "Holdning", fi: "Asento", fr: "Posture", de: "Haltung" },
      "Hands feel natural": { sv: "Händerna känns naturliga", no: "Hendene føles naturlige", da: "Hænderne føles naturlige", fi: "Kädet tuntuvat luonnollisilta", fr: "Les mains sont naturelles", de: "Hände fühlen sich natürlich an" },
      "Top": { sv: "Topp", no: "Topp", da: "Top", fi: "Yläpää", fr: "Sommet", de: "Oberseite" },
      "Control or reach": { sv: "Kontroll eller räckvidd", no: "Kontroll eller rekkevidde", da: "Kontrol eller rækkevidde", fi: "Hallinta tai ulottuvuus", fr: "Contrôle ou portée", de: "Kontrolle oder Reichweite" },
      "Three checks before cutting": { sv: "Tre kontroller före kapning", no: "Tre kontroller før kapp", da: "Tre kontroller før kapning", fi: "Kolme tarkistusta ennen katkaisua", fr: "Trois vérifications avant de couper", de: "Drei Prüfungen vor dem Kürzen" },
      "Confirm blade contact, skating posture and puck control before a permanent cut. The preferred top position can differ by position and preference.": {       sv: "Kontrollera bladkontakt, skridskohållning och puckkontroll innan permanent kapning. Önskad toppnivå kan skilja sig åt efter position och preferens.", no: "Bekreft jernkontakt, skøytestilling og puckkontroll før en permanent kapping. Ønsket toppnivå kan variere etter posisjon og preferanse.", da: "Bekræft klingekontakt, skøjteholdning og puckkontrol før en permanent kapning. Den foretrukne topposition kan variere efter position og præference.", fi: "Varmista terän kosketus, luisteluasento ja kiekonhallinta ennen pysyvää katkaisua. Haluttu yläpään korkeus voi vaihdella pelipaikan ja mieltymyksen mukaan.", fr: "Confirmez le contact de lame, la posture de patinage et le contrôle de la rondelle avant une coupe définitive. La position souhaitée varie selon le poste et les préférences.", de: "Prüfe Kufenkontakt, Skating-Haltung und Puckkontrolle vor dem endgültigen Kürzen. Die bevorzugte Oberseite variiert je nach Position und Vorliebe." },
      "See how flex works": {
        sv: "Se hur flexen fungerar", no: "Se hvordan flex fungerer", da: "Se hvordan flex fungerer",
        fi: "Näe miten flex toimii", fr: "Voir comment fonctionne le flex", de: "So funktioniert der Flex"
      },
      "Load, bend and final stick length": {
        sv: "Belastning, böjning och slutlig klubblängd", no: "Belastning, bøying og endelig køllelengde", da: "Belastning, bøjning og endelig stavlængde",
        fi: "Kuormitus, taivutus ja lopullinen mailan pituus", fr: "Charge, flexion et longueur finale de crosse", de: "Belastung, Biegung und endgültige Schlägerlänge"
      },
      "Shaft load, flex and final length work together. A shorter stick usually feels stiffer even when the printed flex stays the same.": {
        sv: "Skaftets belastning, flex och slutliga längd samverkar. En kortare klubba känns vanligtvis styvare även när tryckt flex är densamma.",
        no: "Skaftbelastning, flex og endelig lengde virker sammen. En kortere kølle føles vanligvis stivere selv når angitt flex er uendret.",
        da: "Skaftbelastning, flex og endelig længde virker sammen. En kortere stav føles normalt stivere, selv når den trykte flex er den samme.",
        fi: "Varren kuormitus, flex ja lopullinen pituus vaikuttavat yhdessä. Lyhyempi maila tuntuu yleensä jäykemmältä, vaikka painettu flex-arvo pysyy samana.",
        fr: "Charge du shaft, flex et longueur finale agissent ensemble. Une crosse plus courte paraît généralement plus rigide même si le flex indiqué reste le même.",
        de: "Schaftbelastung, Flex und endgültige Länge wirken zusammen. Ein kürzerer Schläger fühlt sich meist steifer an, auch wenn der angegebene Flex unverändert bleibt."
      },
      "See the difference": {
        sv: "Se skillnaden", no: "Se forskjellen", da: "Se forskellen",
        fi: "Näe ero", fr: "Voir la différence", de: "Den Unterschied sehen"
      },
      "5/8 inch and 1/2 inch side by side": {
        sv: "5/8 tum och 1/2 tum sida vid sida", no: "5/8 tomme og 1/2 tomme side ved side", da: "5/8 tomme og 1/2 tomme side om side",
        fi: "5/8 tuumaa ja 1/2 tuumaa rinnakkain", fr: "5/8 pouce et 1/2 pouce côte à côte", de: "5/8 Zoll und 1/2 Zoll nebeneinander"
      },
      "1/2 inch cuts a deeper groove for more edge bite. 5/8 inch leaves a shallower groove for smoother glide.": {
        sv: "1/2 tum ger ett djupare spår för mer kantbett. 5/8 tum ger ett grundare spår för jämnare glid.",
        no: "1/2 tomme lager et dypere spor for mer kantgrep. 5/8 tomme gir et grunnere spor for jevnere glid.",
        da: "1/2 tomme skærer en dybere rille for mere kantgreb. 5/8 tomme efterlader en grundere rille for mere jævnt glid.",
        fi: "1/2 tuumaa leikkaa syvemmän uran lisääntyneelle teräpitoisuudelle. 5/8 tuumaa jättää matalamman uran sujuvampaa luistoa varten.",
        fr: "1/2 pouce crée une rainure plus profonde pour plus d’accroche. 5/8 pouce laisse une rainure moins profonde pour une glisse plus douce.",
        de: "1/2 Zoll schneidet eine tiefere Rille für mehr Kantenbiss. 5/8 Zoll lässt eine flachere Rille für gleichmäßigeres Gleiten."
      },
      "See the factors": {
        sv: "Se faktorerna", no: "Se faktorene", da: "Se faktorerne",
        fi: "Näe tekijät", fr: "Voir les facteurs", de: "Die Faktoren ansehen"
      },
      "Weight is one part of the final flex": {
        sv: "Vikt är bara en del av slutlig flex", no: "Vekt er bare en del av den endelige flexen", da: "Vægt er kun en del af den endelige flex",
        fi: "Paino on vain osa lopullista flexiä", fr: "Le poids est seulement une partie du flex final", de: "Gewicht ist nur ein Teil des endgültigen Flex"
      },
      "Body weight gives a starting reference. Strength, playing style and final stick length adjust the flex you should test on ice.": {
        sv: "Kroppsvikt ger en utgångspunkt. Styrka, spelstil och slutlig klubblängd påverkar vilken flex du bör testa på is.",
        no: "Kroppsvekt gir et utgangspunkt. Styrke, spillestil og endelig køllelengde justerer hvilken flex du bør teste på is.",
        da: "Kropsvægt giver et udgangspunkt. Styrke, spillestil og endelig stavlængde justerer den flex, du bør teste på is.",
        fi: "Kehonpaino antaa lähtöviitteen. Voima, pelityyli ja lopullinen mailan pituus säätävät flexiä, jota kannattaa testata jäällä.",
        fr: "Le poids du corps donne un point de départ. La force, le style de jeu et la longueur finale ajustent le flex à tester sur glace.",
        de: "Das Körpergewicht gibt eine Ausgangsbasis. Kraft, Spielstil und endgültige Schlägerlänge beeinflussen den Flex, den du auf dem Eis testen solltest."
      },
      "Three profile concepts": {
        sv: "Tre profilbegrepp",
        no: "Tre profilbegreper",
        da: "Tre profilbegreber",
        fi: "Kolme profiilikäsitettä",
        fr: "Trois concepts de profil",
        de: "Drei Profilkonzepte"
      },
      "Side view of tighter and longer skate blade rockers": {
        sv: "Sidovy av kortare och längre rocker på skridskoskenan",
        no: "Sidevisning av kortere og lengre rocker på skøytejernet",
        da: "Sidevisning af kortere og længere rocker på skøjtebladet",
        fi: "Luistinterän lyhyemmän ja pitemmän rockerin sivukuva",
        fr: "Vue latérale de rockers de lame plus serrés ou plus longs",
        de: "Seitenansicht von engeren und längeren Rockern der Schlittschuhkufe"
      },
      "Rocker / side view": {
        sv: "Rocker / sidovy",
        no: "Rocker / sidevisning",
        da: "Rocker / sidevisning",
        fi: "Rocker / sivukuva",
        fr: "Rocker / vue latérale",
        de: "Rocker / Seitenansicht"
      },
      "Rocker is the side curve": {
        sv: "Rocker är sidokurvan",
        no: "Rocker er sidekurven",
        da: "Rocker er sidekurven",
        fi: "Rocker on sivukaari",
        fr: "Le rocker est la courbe latérale",
        de: "Der Rocker ist die Seitenkurve"
      },
      "A shorter, tighter rocker engages more quickly. A longer rocker leaves more blade in contact with the ice.": {
        sv: "En kortare, mer välvd rocker engagerar kanterna snabbare. En längre rocker ger mer skenkontakt mot isen.",
        no: "En kortere, mer buet rocker engasjerer kantene raskere. En lengre rocker gir mer jernkontakt med isen.",
        da: "En kortere, mere buet rocker engagerer kanterne hurtigere. En længere rocker giver mere klingekontakt med isen.",
        fi: "Lyhyempi, kaarevampi rocker tarttuu isoon nopeammin. Pidempi rocker pitää enemmän terää kosketuksissa jäähän.",
        fr: "Un rocker plus court et plus serré engage les carres plus rapidement. Un rocker plus long laisse davantage de lame en contact avec la glace.",
        de: "Ein kürzerer, engerer Rocker greift schneller an. Ein längerer Rocker lässt mehr Kufe mit dem Eis in Kontakt."
      },
      "Blade showing toe, middle and heel profile zones": {
        sv: "Skena som visar profilzonerna för tå, mitt och häl",
        no: "Skøytejern som viser profilsoner for tå, midt og hæl",
        da: "Klinge som viser profilzonerne for tå, midte og hæl",
        fi: "Terä, jossa näkyvät kärjen, keskiosan ja kantapään profiilivyöhykkeet",
        fr: "Lame montrant les zones de profil pointe, milieu et talon",
        de: "Kufe mit Profilzonen für Spitze, Mitte und Absatz"
      },
      "Toe": { sv: "Tå", no: "Tå", da: "Tå", fi: "Kärki", fr: "Pointe", de: "Spitze" },
      "Middle": { sv: "Mitt", no: "Midt", da: "Midte", fi: "Keskiosa", fr: "Milieu", de: "Mitte" },
      "Heel": { sv: "Häl", no: "Hæl", da: "Hæl", fi: "Takapää", fr: "Talon", de: "Absatz" },
      "Profiles have zones": {
        sv: "Profiler har zoner",
        no: "Profiler har soner",
        da: "Profiler har zoner",
        fi: "Profiileissa on vyöhykkeitä",
        fr: "Les profils ont des zones",
        de: "Profile haben Zonen"
      },
      "Single, double, triple and quad profiles divide or describe the blade curve in different ways. The exact cut matters more than the name.": {
        sv: "Single-, double-, triple- och quad-profiler beskriver skenans kurva på olika sätt. Det exakta snittet är viktigare än namnet.",
        no: "Single-, double-, triple- og quad-profiler beskriver skøytejernets kurve på ulike måter. Det nøyaktige snittet betyr mer enn navnet.",
        da: "Single-, double-, triple- og quadprofiler beskriver klingens kurve på forskellige måder. Det præcise snit er vigtigere end navnet.",
        fi: "Yksi-, kaksi-, kolme- ja nelisädeiset profiilit kuvaavat terän kaarta eri tavoin. Tarkka leikkaus on tärkeämpi kuin nimi.",
        fr: "Les profils simple, double, triple et quad décrivent la courbe de la lame différemment. La coupe exacte compte plus que le nom.",
        de: "Einfach-, Doppel-, Dreifach- und Vierfachprofile beschreiben die Kufenkrümmung unterschiedlich. Der genaue Schnitt zählt mehr als der Name."
      },
      "Comparison of blade pitch and resulting fore or heel weight balance": {
        sv: "Jämförelse av skenans pitch och balansen mellan tå och häl",
        no: "Sammenligning av skøytejernets pitch og balansen mellom tå og hæl",
        da: "Sammenligning af klingens pitch og balancen mellem tå og hæl",
        fi: "Vertailee terän pitchiä ja painopisteen siirtymistä kärjen ja takapään välillä",
        fr: "Comparaison du pitch de lame et de l’équilibre avant/arrière",
        de: "Vergleich des Kufenpitchs und der Gewichtsverteilung zwischen Spitze und Absatz"
      },
      "Pitch changes balance": {
        sv: "Pitch ändrar balansen",
        no: "Pitch endrer balansen",
        da: "Pitch ændrer balancen",
        fi: "Pitch muuttaa tasapainoa",
        fr: "Le pitch change l’équilibre",
        de: "Pitch verändert die Balance"
      },
      "Pitch is a separate adjustment": {
        sv: "Pitch är en separat inställning",
        no: "Pitch er en egen justering",
        da: "Pitch er en separat justering",
        fi: "Pitch on erillinen säätö",
        fr: "Le pitch est un réglage distinct",
        de: "Pitch ist eine separate Einstellung"
      },
      "Pitch changes the blade angle in the holder. It can move balance and edge engagement without changing the profile name.": {
        sv: "Pitch ändrar skenans lutning i hållaren. Det kan flytta balansen och kantengagemanget utan att profilnamnet ändras.",
        no: "Pitch endrer skøytejernets vinkel i holderen. Det kan flytte balansen og kantkontakt uten at profilnavnet endres.",
        da: "Pitch ændrer klingen vinkel i holderen. Det kan flytte balancen og kantindgrebet uden at profilnavnet ændres.",
        fi: "Pitch muuttaa terän kulmaa pidikkeessä. Se voi siirtää tasapainoa ja terien käyttämistä muuttamatta profiilin nimeä.",
        fr: "Le pitch change l’inclinaison de la lame dans le porte-lame. Il peut déplacer l’équilibre et l’engagement des carres sans changer le nom du profil.",
        de: "Pitch verändert den Kufenwinkel im Holder. Er kann Balance und Kantenkontakt verschieben, ohne den Profilnamen zu ändern."
      },
      "Comparison of longitudinal profile, crosswise hollow and blade pitch": {
        sv: "Jämförelse av längsgående profil, tvärgående skålradie och skenans pitch",
        no: "Sammenligning av langsgående profil, tverrgående slipeprofil og skøytejernets pitch",
        da: "Sammenligning af langsgående profil, tværgående skålradie og klingens pitch",
        fi: "Pituussuuntaisen profiilin, poikittaisen uran ja terän pitchin vertailu",
        fr: "Comparaison du profil longitudinal, du creux transversal et du pitch de lame",
        de: "Vergleich von Längsprofil, Querhohlschliff und Kufenpitch"
      },
      "Profiling: toe to heel": {
        sv: "Profilering: tå till häl",
        no: "Profilering: tå til hæl",
        da: "Profilering: tå til hæl",
        fi: "Profilointi: kärjestä takapäähän",
        fr: "Profilage : pointe à talon",
        de: "Profilierung: Spitze bis Absatz"
      },
      "Hollow: across the blade": {
        sv: "Skålradie: tvärs över skenan",
        no: "Slipeprofil: på tvers over jernet",
        da: "Skålradie: på tværs af klingen",
        fi: "Ura: terän poikki",
        fr: "Creux : sur la largeur de la lame",
        de: "Hohlschliff: quer zur Kufe"
      },
      "Pitch adjusts the angle": {
        sv: "Pitch ändrar vinkeln",
        no: "Pitch justerer vinkelen",
        da: "Pitch ændrer vinklen",
        fi: "Pitch säätää kulmaa",
        fr: "Le pitch ajuste l’angle",
        de: "Pitch stellt den Winkel ein"
      },
      "Profiling is not sharpening": {
        sv: "Profilering är inte slipning",
        no: "Profilering er ikke sliping",
        da: "Profilering er ikke slibning",
        fi: "Profilointi ei ole teroitus",
        fr: "Le profilage n’est pas l’affûtage",
        de: "Profilierung ist nicht Schliff"
      },
      "Profiling shapes the blade from toe to heel. Hollow sharpening creates a groove across the blade. Pitch is the angle of the whole blade.": {
        sv: "Profilering formar skenan från tå till häl. Slipning skapar ett spår tvärs över skenan. Pitch är hela skenans lutning.",
        no: "Profilering former jernet fra tå til hæl. Sliping lager et spor på tvers over jernet. Pitch er hele jernets vinkel.",
        da: "Profilering former klingen fra tå til hæl. Slibning laver en rille på tværs af klingen. Pitch er hele klingens vinkel.",
        fi: "Profilointi muuttaa terän muotoa kärjestä takapäähän. Teroitus luo uran terän poikki. Pitch on koko terän kulma.",
        fr: "Le profilage façonne la lame de la pointe au talon. L’affûtage crée une rainure sur la largeur de la lame. Le pitch est l’angle de toute la lame.",
        de: "Profilierung formt die Kufe von der Spitze zum Absatz. Der Schliff erzeugt eine Rille quer über die Kufe. Pitch ist der Winkel der gesamten Kufe."
      },
      "Share Hockey Tools": {
        sv: "Dela Hockey Tools",
        no: "Del Hockey Tools",
        da: "Del Hockey Tools",
        fi: "Jaa Hockey Tools",
        fr: "Partager Hockey Tools",
        de: "Hockey Tools teilen"
      },
      "Embed the flex calculator": {
        sv: "Bädda in flexkalkylatorn",
        no: "Bygg inn flexkalkulatoren",
        da: "Integrér flexberegneren",
        fi: "Upota flexlaskuri",
        fr: "Intégrer le calculateur de flex",
        de: "Flex-Rechner einbetten"
      },
      "Add the interactive Hockey Tools flex calculator to your club or shop website. The embed includes a clickable logo and a link to hockeytools.org.": {
        sv: "Lägg till Hockey Tools interaktiva flexkalkylator på din klubbs eller butiks webbplats. Inbäddningen innehåller en klickbar logotyp och en länk till hockeytools.org.",
        no: "Legg den interaktive flexkalkulatoren fra Hockey Tools på klubbens eller butikkens nettsted. Innbetingen inneholder en klikkbar logo og en lenke til hockeytools.org.",
        da: "Tilføj Hockey Tools' interaktive flexberegner på din klubs eller butiks hjemmeside. Integrationen indeholder et klikbart logo og et link til hockeytools.org.",
        fi: "Lisää Hockey Toolsin interaktiivinen flexlaskuri seurasi tai kauppasi verkkosivuille. Upote sisältää klikattavan logon ja linkin osoitteeseen hockeytools.org.",
        fr: "Ajoutez le calculateur de flex interactif de Hockey Tools au site de votre club ou magasin. L’intégration comprend un logo cliquable et un lien vers hockeytools.org.",
        de: "Binden Sie den interaktiven Flex-Rechner von Hockey Tools auf der Website Ihres Vereins oder Geschäfts ein. Das Widget enthält ein anklickbares Logo und einen Link zu hockeytools.org."
      },
      "Copy and paste this code into your website:": {
        sv: "Kopiera koden och klistra in den på din webbplats:",
        no: "Kopier koden og lim den inn på nettstedet ditt:",
        da: "Kopiér koden, og indsæt den på dit websted:",
        fi: "Kopioi koodi ja liitä se verkkosivustollesi:",
        fr: "Copiez ce code et collez-le sur votre site web :",
        de: "Kopieren Sie diesen Code und fügen Sie ihn auf Ihrer Website ein:"
      },
      "Copy embed code": {
        sv: "Kopiera inbäddningskod",
        no: "Kopier innbyggingskode",
        da: "Kopiér indlejringskode",
        fi: "Kopioi upotuskoodi",
        fr: "Copier le code d’intégration",
        de: "Einbettungscode kopieren"
      },
      "Embed code copied to clipboard.": {
        sv: "Inbäddningskoden har kopierats.",
        no: "Innbyggingskoden er kopiert.",
        da: "Indlejringskoden er kopieret.",
        fi: "Upotuskoodi kopioitiin leikepöydälle.",
        fr: "Le code d’intégration a été copié.",
        de: "Der Einbettungscode wurde kopiert."
      },
      "Copy failed. Select and copy the code manually.": {
        sv: "Kopieringen misslyckades. Markera och kopiera koden manuellt.",
        no: "Kopieringen mislyktes. Marker og kopier koden manuelt.",
        da: "Kopieringen mislykkedes. Markér og kopiér koden manuelt.",
        fi: "Kopiointi epäonnistui. Valitse ja kopioi koodi manuaalisesti.",
        fr: "La copie a échoué. Sélectionnez et copiez le code manuellement.",
        de: "Das Kopieren ist fehlgeschlagen. Markieren und kopieren Sie den Code manuell."
      },
      "Your ad could appear here.": {
        sv: "Här kan du ha din annons.",
        no: "Her kan du ha annonsen din.",
        da: "Her kan du have din annonce.",
        fi: "Mainoksesi voi olla tässä.",
        fr: "Votre annonce peut apparaître ici.",
        de: "Hier kann Ihre Anzeige erscheinen."
      },
      "Use weight and final stick length as rough references, then adjust for age, height, strength, skill and playing style. Test a small range rather than treating one number as exact.": {
        sv: "Använd vikt och slutlig klubblängd som grova referenser och justera sedan efter ålder, längd, styrka, nivå och spelstil. Testa ett mindre intervall i stället för att se ett tal som exakt.",
        no: "Bruk vekt og endelig køllelengde som grove referanser, og juster deretter for alder, høyde, styrke, nivå og spillestil. Test et mindre område i stedet for å behandle ett tall som nøyaktig.",
        da: "Brug vægt og endelig stavlængde som grove referencer, og justér derefter for alder, højde, styrke, niveau og spillestil. Test et mindre interval i stedet for at betragte ét tal som præcist.",
        fi: "Käytä painoa ja lopullista mailan pituutta karkeina lähtökohtina ja säädä sen jälkeen iän, pituuden, voiman, taidon ja pelityylin mukaan. Testaa pieni vaihteluväli sen sijaan, että pitäisit yhtä lukua tarkkana.",
        fr: "Utilisez le poids et la longueur finale de la crosse comme références approximatives, puis ajustez selon l’âge, la taille, la force, le niveau et le style de jeu. Testez une petite plage plutôt que de considérer un seul chiffre comme exact.",
        de: "Nutze Gewicht und endgültige Schlägerlänge als grobe Orientierung und passe dann Alter, Größe, Kraft, Niveau und Spielstil an. Teste einen kleinen Bereich statt eine Zahl als exakt zu betrachten."
      },
      "Is body weight a good starting point for choosing flex?": {
        sv: "Är kroppsvikten en bra utgångspunkt för att välja flex?",
        no: "Er kroppsvekt et godt utgangspunkt for å velge flex?",
        da: "Er kropsvægt et godt udgangspunkt for at vælge flex?",
        fi: "Onko paino hyvä lähtökohta flexin valinnassa?",
        fr: "Le poids corporel est-il un bon point de départ pour choisir le flex ?",
        de: "Ist das Körpergewicht ein guter Ausgangspunkt für die Flex-Wahl?"
      },
      "Body weight can provide a rough starting reference, but it is not a complete rule. Youth players, quick-release shooters and players with a shorter stick often need softer flex than weight alone suggests.": {
        sv: "Kroppsvikt kan ge en grov utgångspunkt, men är inte en komplett regel. Ungdomsspelare, spelare med snabba skott och spelare med kortare klubba behöver ofta mjukare flex än vikten ensam antyder.",
        no: "Kroppsvekt kan gi et grovt utgangspunkt, men er ikke en komplett regel. Ungdomsspillere, spillere med raske skudd og spillere med kortere kølle trenger ofte mykere flex enn vekten alene tilsier.",
        da: "Kropsvægt kan give et groft udgangspunkt, men er ikke en komplet regel. Ungdomsspillere, spillere med hurtige skud og spillere med en kortere stav har ofte brug for en blødere flex, end vægten alene tyder på.",
        fi: "Paino voi antaa karkean lähtökohdan, mutta se ei ole täydellinen sääntö. Nuoret pelaajat, pelaajat, joilla on nopea laukaisu, ja lyhyemmän mailan käyttäjät tarvitsevat usein pehmeämmän flexin kuin pelkkä paino antaisi ymmärtää.",
        fr: "Le poids peut fournir une référence approximative, mais ce n’est pas une règle complète. Les jeunes joueurs, les tireurs à déclenchement rapide et les joueurs utilisant une crosse plus courte ont souvent besoin d’un flex plus souple que ne l’indique le poids seul.",
        de: "Das Körpergewicht kann eine grobe Orientierung geben, ist aber keine vollständige Regel. Jugendliche Spieler, Spieler mit schnellem Release und Spieler mit kürzerem Schläger brauchen oft einen weicheren Flex als das Gewicht allein vermuten lässt."
      },
      "How to interpret the recommendation": {
        sv: "Så tolkar du rekommendationen", fr: "Comment interpréter la recommandation", de: "So interpretierst du die Empfehlung", no: "Slik tolker du anbefalingen", da: "Sådan fortolker du anbefalingen", fi: "Näin tulkitset suositusta"
      },
      "Treat this number as a starting point, not a rule. Stick flex labels and feel can vary between models, and the calculator cannot assess your shooting technique or comfort.": {
        sv: "Se talet som en utgångspunkt, inte en regel. Flexmärkning och känsla kan skilja sig mellan modeller, och kalkylatorn kan inte bedöma din skotteknik eller komfort.",
        fr: "Considérez ce chiffre comme un point de départ, pas comme une règle. Le flex indiqué et la sensation varient selon les modèles, et le calculateur ne peut pas évaluer votre technique de tir ni votre confort.",
        de: "Betrachte den Wert als Ausgangspunkt, nicht als Regel. Flexangaben und Spielgefühl unterscheiden sich je nach Modell; der Rechner kann weder Schusstechnik noch Komfort beurteilen.",
        no: "Se på tallet som et utgangspunkt, ikke en regel. Flexmerking og følelse varierer mellom modeller, og kalkulatoren kan ikke vurdere skuddteknikk eller komfort.",
        da: "Betragt tallet som et udgangspunkt, ikke en regel. Flexmærkning og følelse varierer mellem modeller, og beregneren kan ikke vurdere skudteknik eller komfort.",
        fi: "Pidä lukua lähtökohtana, älä sääntönä. Flex-merkinnät ja tuntuma vaihtelevat malleittain, eikä laskuri voi arvioida laukaisutekniikkaasi tai mukavuuttasi."
      },
      "Check the flex and length information for the exact stick model you are considering.": {
        sv: "Kontrollera flex- och längduppgifterna för den exakta klubba du funderar på.",
        fr: "Vérifiez les indications de flex et de longueur du modèle exact que vous envisagez.",
        de: "Prüfe die Flex- und Längenangaben genau des Schlägermodells, das du kaufen möchtest.",
        no: "Sjekk flex- og lengdeinformasjonen for den nøyaktige køllemodellen du vurderer.",
        da: "Kontrollér flex- og længdeoplysningerne for den præcise stavmodel, du overvejer.",
        fi: "Tarkista harkitsemasi mailamallin tarkat flex- ja pituustiedot."
      },
      "If possible, compare the recommendation with one nearby softer and one stiffer option, and choose the one you can load comfortably.": {
        sv: "Jämför om möjligt rekommendationen med ett närliggande mjukare och styvare alternativ. Välj det du kan belasta bekvämt.",
        fr: "Si possible, comparez la recommandation à une option légèrement plus souple et une autre plus rigide. Choisissez celle que vous pouvez charger confortablement.",
        de: "Vergleiche die Empfehlung nach Möglichkeit mit einer etwas weicheren und einer etwas steiferen Option. Wähle den Schläger, den du bequem laden kannst.",
        no: "Sammenlign anbefalingen med et litt mykere og et litt stivere alternativ hvis mulig. Velg køllen du kan belaste komfortabelt.",
        da: "Sammenlign om muligt anbefalingen med en lidt blødere og en lidt stivere mulighed. Vælg den stav, du kan belaste komfortabelt.",
        fi: "Vertaa suositusta mahdollisuuksien mukaan hieman pehmeämpään ja jäykempään vaihtoehtoon. Valitse maila, jota pystyt kuormittamaan mukavasti."
      },
      "See the difference": {
        sv: "Se skillnaden",
        no: "Se forskjellen",
        da: "Se forskellen",
        fi: "Näe ero",
        fr: "Voir la différence",
        de: "Den Unterschied sehen"
      },
      "Three important concepts": {
        sv: "Tre viktiga begrepp",
        no: "Tre viktige begreper",
        da: "Tre vigtige begreber",
        fi: "Kolme tärkeää käsitettä",
        fr: "Trois concepts importants",
        de: "Drei wichtige Konzepte"
      },
      "Cross-section comparison of a deeper and a shallower skate blade hollow": {
        sv: "Tvärsnittsbild som jämför en djupare och en grundare skålradie",
        no: "Tverrsnitt som sammenligner en dypere og en grunnere slipespor",
        da: "Tværsnitsbillede der sammenligner en dybere og en grundere slibeprofil",
        fi: "Poikkileikkaus vertaa syvempää ja matalampaa luistintersää",
        fr: "Coupe comparant un rayon profond et un rayon peu profond",
        de: "Querschnittsvergleich eines tieferen und eines flacheren Hohlschliffs"
      },
      "Deep hollow": {
        sv: "Djup skålradie",
        no: "Dyp slipeprofil",
        da: "Dybt slid",
        fi: "Syvä ura",
        fr: "Rayon profond",
        de: "Tiefer Hohlschliff"
      },
      "Hollow = the groove": {
        sv: "Skålradie = spåret",
        no: "Slipeprofil = sporet",
        da: "Skålradie = rillen",
        fi: "Ura = kuja",
        fr: "Rayon = la rainure",
        de: "Hohlschliff = die Rille"
      },
      "The two edges are separated by a curved groove. A smaller radius cuts deeper and usually creates more edge bite.": {
        sv: "De två kanterna skiljs åt av ett böjt spår. En mindre radie ger ett djupare spår och vanligtvis mer kantbett.",
        no: "De to kantene skilles av et buet spor. En mindre radius gir et dypere spor og vanligvis mer kantgrep.",
        da: "De to kanter adskilles af en buet rille. En mindre radius skærer dybere og giver normalt mere kantgreb.",
        fi: "Kaksi terää erottaa kaareva ura. Pienempi säde leikkaa syvemmän uran ja yleensä lisää terien pitoa.",
        fr: "Les deux carres sont séparées par une rainure courbe. Un rayon plus petit crée une rainure plus profonde et généralement plus d’accroche.",
        de: "Die beiden Kanten werden durch eine gebogene Rille getrennt. Ein kleinerer Radius schneidet tiefer und erzeugt meist mehr Kantenbiss."
      },
      "Scale comparing skate hollow radii from more grip to more glide": {
        sv: "Skala som jämför skålradier från mer grepp till mer glid",
        no: "Skala som sammenligner slipeprofiler fra mer grep til mer glid",
        da: "Skala der sammenligner skålradier fra mere greb til mere glid",
        fi: "Mittakaava, joka vertaa teräuria enemmän pidosta enemmän luistoisuuteen",
        fr: "Échelle comparant les rayons de patin du plus d’accroche au plus de glisse",
        de: "Skala zum Vergleich von Hohlschliffen von mehr Grip bis mehr Gleiten"
      },
      "More grip": {
        sv: "Mer grepp",
        no: "Mer grep",
        da: "Mere greb",
        fi: "Enemmän pitoa",
        fr: "Plus d’accroche",
        de: "Mehr Grip"
      },
      "More glide": {
        sv: "Mer glid",
        no: "Mer glid",
        da: "Mere glid",
        fi: "Enemmän luistoa",
        fr: "Plus de glisse",
        de: "Mehr Gleiten"
      },
      "Move one step at a time": {
        sv: "Byt ett steg i taget",
        no: "Endre ett trinn om gangen",
        da: "Skift ét trin ad gangen",
        fi: "Muuta vain yksi askel kerrallaan",
        fr: "Changez d’un cran à la fois",
        de: "Ändere jeweils nur einen Schritt"
      },
      "1/2 inch usually gives more bite than 5/8 inch. 3/4 and 7/8 inch move the balance toward glide and less drag.": {
        sv: "1/2 tum ger vanligtvis mer bett än 5/8 tum. 19 mm och 22 mm flyttar balansen mot mer glid och mindre motstånd.",
        no: "1/2 tomme gir vanligvis mer grep enn 5/8 tomme. 3/4 og 7/8 tomme flytter balansen mot mer glid og mindre motstand.",
        da: "1/2 tomme giver normalt mere greb end 5/8 tomme. 3/4 og 7/8 tomme flytter balancen mod mere glid og mindre modstand.",
        fi: "1/2 tuuma antaa yleensä enemmän pitoa kuin 5/8 tuuma. 3/4 ja 7/8 tuumaa siirtävät tasapainoa kohti luistoa ja pienempää vastusta.",
        fr: "1/2 pouce offre généralement plus d’accroche que 5/8 pouce. 3/4 et 7/8 pouce privilégient davantage la glisse et moins de traînée.",
        de: "1/2 Zoll gibt normalerweise mehr Biss als 5/8 Zoll. 3/4 und 7/8 Zoll verschieben die Balance zu mehr Gleiten und weniger Widerstand."
      },
      "Skater turning to illustrate a controlled edge test": {
        sv: "Skridskoåkare i sväng som illustrerar ett kontrollerat kanttest",
        no: "Skøyteløper i sving som illustrerer en kontrollert kanttest",
        da: "Skøjteløber i sving, der illustrerer en kontrolleret kanttest",
        fi: "Luistelija käännöksessä havainnollistamassa hallittua terätestiä",
        fr: "Patineur en virage illustrant un test de carre contrôlé",
        de: "Eisläufer beim Kurvenfahren zur Illustration eines kontrollierten Kantentests"
      },
      "Test stops and turns": {
        sv: "Testa stopp och svängar",
        no: "Test stopp og svinger",
        da: "Test stop og sving",
        fi: "Testaa pysähdyksiä ja käännöksiä",
        fr: "Testez les arrêts et les virages",
        de: "Teste Stopps und Kurven"
      },
      "Trust controlled feel": {
        sv: "Lita på kontrollerad känsla",
        no: "Stol på kontrollert følelse",
        da: "Stol på den kontrollerede fornemmelse",
        fi: "Luota hallittuun tuntumaan",
        fr: "Fiez-vous aux sensations contrôlées",
        de: "Vertraue auf das kontrollierte Gefühl"
      },
      "Test the same stops and turns for several sessions. Keep the rest of the setup unchanged and record what improved or worsened.": {
        sv: "Testa samma stopp och svängar under flera tillfällen. Behåll övrig utrustning oförändrad och anteckna vad som förbättrades eller försämrades.",
        no: "Test de samme stoppene og svingene over flere økter. Hold resten av utstyret uendret, og noter hva som ble bedre eller dårligere.",
        da: "Test de samme stop og sving over flere ture. Lad resten af udstyret være uændret, og notér hvad der blev bedre eller værre.",
        fi: "Testaa samat pysähdykset ja käännökset useilla kerroilla. Pidä muu varustelu muuttumattomana ja kirjaa muistiin, mikä parani tai heikkeni.",
        fr: "Testez les mêmes arrêts et virages pendant plusieurs séances. Gardez le reste du matériel inchangé et notez ce qui s’est amélioré ou dégradé.",
        de: "Teste dieselben Stopps und Kurven über mehrere Einheiten. Halte den Rest der Ausrüstung unverändert und notiere, was besser oder schlechter wurde."
      },
      "Decide on your final stick length before cutting. Shortening a shaft makes it feel stiffer; ask a shop if you are unsure.": {
        sv: "Bestäm klubbans slutliga längd innan du kapar den. Ett kortare skaft känns styvare; fråga en butik om du är osäker.",
        fr: "Déterminez la longueur finale avant de couper la crosse. Un manche raccourci paraît plus rigide ; demandez conseil à un magasin en cas de doute.",
        de: "Lege die endgültige Schlägerlänge vor dem Kürzen fest. Ein kürzerer Schaft fühlt sich steifer an; frage im Zweifel im Fachgeschäft nach.",
        no: "Bestem køllens endelige lengde før du kapper den. Et kortere skaft føles stivere; spør en fagbutikk hvis du er usikker.",
        da: "Fastlæg stavens endelige længde, før du kapper den. Et kortere skaft føles stivere; spørg en fagbutik, hvis du er i tvivl.",
        fi: "Päätä mailan lopullinen pituus ennen katkaisua. Lyhyempi varsi tuntuu jäykemmältä; kysy tarvittaessa neuvoa liikkeestä."
      },
      "Use this measurement to narrow your options, then check the actual stick in your normal skating stance. Body proportions and preference are not captured by height alone.": {
        sv: "Använd måttet för att begränsa alternativen och kontrollera sedan klubban i din vanliga skridskohållning. Kroppsproportioner och preferenser fångas inte av längden ensam.",
        fr: "Utilisez cette mesure pour réduire vos options, puis vérifiez la crosse dans votre posture habituelle. La taille seule ne tient pas compte des proportions ni des préférences.",
        de: "Nutze den Messwert, um die Auswahl einzugrenzen, und prüfe den Schläger anschließend in deiner normalen Haltung. Körperproportionen und Vorlieben werden durch die Körpergröße allein nicht erfasst.",
        no: "Bruk målet til å snevre inn alternativene, og prøv deretter køllen i vanlig skøytestilling. Kroppsproporsjoner og preferanser fanges ikke opp av høyden alene.",
        da: "Brug målet til at indsnævre valgmulighederne, og kontrollér derefter staven i din normale skøjtestilling. Kropsproportioner og præferencer kan ikke vurderes ud fra højden alene.",
        fi: "Rajaa vaihtoehtoja mitan avulla ja tarkista maila sitten tavallisessa luisteluasennossasi. Pelkkä pituus ei huomioi mittasuhteita tai mieltymyksiä."
      },
      "Stand in skates with the blade on a flat surface. Check that the blade sits naturally and that you can handle the puck without changing your posture.": {
        sv: "Stå med skridskor på och klubbans blad mot ett plant underlag. Kontrollera att bladet ligger naturligt och att du kan hantera pucken utan att ändra hållning.",
        fr: "Enfilez vos patins et posez la palette de la crosse sur une surface plane. Vérifiez qu’elle repose naturellement et que vous pouvez manier le palet sans modifier votre posture.",
        de: "Stelle dich mit Schlittschuhen hin und lege die Schlägerkelle auf eine ebene Fläche. Prüfe, ob sie natürlich aufliegt und du den Puck kontrollieren kannst, ohne deine Haltung zu verändern.",
        no: "Stå med skøyter på og køllebladet mot et flatt underlag. Kontroller at bladet ligger naturlig og at du kan føre pucken uten å endre stilling.",
        da: "Stå med skøjter på og stavbladet mod en plan overflade. Kontrollér, at bladet ligger naturligt, og at du kan føre pucken uden at ændre stilling.",
        fi: "Seiso luistimet jalassa mailan lapa tasaisella alustalla. Tarkista, että lapa on luonnollisesti alustaa vasten ja että pystyt käsittelemään kiekkoa asentoa muuttamatta."
      },
      "Treat the result as a fitting aid, not a required measurement. If you are buying for a child, recheck fit as they grow rather than choosing an overly long stick to grow into.": {
        sv: "Se resultatet som ett hjälpmedel vid utprovning, inte ett kravmått. Kontrollera passformen igen när ett barn växer i stället för att köpa en överdrivet lång klubba att växa i.",
        fr: "Considérez le résultat comme une aide à l’ajustement, pas comme une mesure obligatoire. Pour un enfant, vérifiez régulièrement la taille au lieu de choisir une crosse trop longue pour anticiper sa croissance.",
        de: "Nutze das Ergebnis als Anpassungshilfe, nicht als Pflichtmaß. Prüfe bei Kindern die Passform während des Wachstums erneut, statt einen überlangen Schläger auf Vorrat zu kaufen.",
        no: "Bruk resultatet som hjelp ved tilpasning, ikke som et kravmål. Kontroller passformen på nytt når barn vokser, i stedet for å velge en altfor lang kølle å vokse inn i.",
        da: "Brug resultatet som hjælp til tilpasning, ikke som et kravmål. Kontrollér pasformen igen, efterhånden som børn vokser, i stedet for at vælge en alt for lang stav at vokse ind i.",
        fi: "Käytä tulosta sovituksen apuna, älä ehdottomana mittana. Tarkista lapsen mailan sopivuus kasvun myötä sen sijaan, että ostaisit liian pitkän mailan kasvunvaraksi."
      },
      "This is a starting suggestion for the hollow ground across the blade. It is not a recommendation for the blade profile along its length. A smaller hollow radius makes a deeper groove and usually more bite; a larger radius makes a shallower groove and usually more glide.": {
        sv: "Detta är ett startförslag för skålradien som slipas tvärs över skenan. Det är inte en rekommendation för skenans längsgående profil. En mindre skålradie ger ett djupare spår och vanligtvis mer grepp; en större radie ger ett grundare spår och vanligtvis mer glid.",
        fr: "Il s’agit d’une suggestion de départ pour le creux meulé en travers de la lame, et non pour le profil longitudinal. Un rayon de creux plus petit donne une rainure plus profonde et généralement plus d’accroche ; un rayon plus grand donne une rainure moins profonde et généralement plus de glisse.",
        de: "Dies ist ein Ausgangsvorschlag für den Hohlschliff quer zur Kufe, nicht für das Längsprofil der Kufe. Ein kleinerer Hohlschliff-Radius erzeugt eine tiefere Rille und meist mehr Grip; ein größerer Radius erzeugt eine flachere Rille und meist mehr Gleiten.",
        no: "Dette er et startforslag for slipeprofilen som slipes på tvers av skøytejernet, ikke for skøyteprofilen langs skøytejernet. En mindre slipeprofilradius gir et dypere spor og vanligvis mer grep; en større radius gir et grunnere spor og vanligvis mer glid.",
        da: "Dette er et startforslag til sliberadiusen, der slibes på tværs af klingen, ikke til skøjtens profil langs klingen. En mindre sliberadius giver en dybere rille og typisk mere greb; en større radius giver en fladere rille og typisk mere glid.",
        fi: "Tämä on lähtöehdotus terän poikki hiottavalle teroitusuralle, ei terän pituussuuntaiselle profiilille. Pienempi uran säde tekee urasta syvemmän ja lisää yleensä pitoa; suurempi säde tekee urasta matalamman ja lisää yleensä luistoa."
      },
      "5/8 inch is a friendly starting point for many players. Move to 1/2 inch for more grip or 3/4 inch for more glide after testing how your edges feel.": {
        sv: "5/8\" är en bra utgångspunkt för många spelare. Prova 1/2\" för mer grepp eller 3/4\" för mer glid, och känn efter hur skridskorna beter sig på isen.",
        fr: "Le 5/8\" est un bon point de départ pour beaucoup de joueurs. Essayez le 1/2\" pour plus d’accroche ou le 3/4\" pour plus de glisse, après avoir évalué la tenue des carres sur la glace.",
        de: "5/8\" ist für viele Spieler ein guter Ausgangspunkt. Probiere 1/2\" für mehr Grip oder 3/4\" für mehr Gleiten, nachdem du das Kantengefühl getestet hast.",
        no: "5/8\" er et godt utgangspunkt for mange spillere. Prøv 1/2\" for mer grep eller 3/4\" for mer glid, og kjenn etter hvordan grepet føles på isen.",
        da: "5/8\" er et godt udgangspunkt for mange spillere. Prøv 1/2\" for mere greb eller 3/4\" for mere glid, og mærk efter, hvordan kantgrebet føles på isen.",
        fi: "5/8\" on monelle pelaajalle hyvä lähtökohta. Kokeile 1/2\"-uraa, jos haluat lisää pitoa, tai 3/4\"-uraa, jos haluat enemmän luistoa. Tunnustele ensin, miltä pito tuntuu jäällä."
      },
      "There is no universal best hollow. The right choice depends on weight, skill, ice conditions and whether you prefer bite or glide.": {
        sv: "Det finns ingen skålradie som passar bäst för alla. Rätt val beror på vikt, nivå, isförhållanden och om du föredrar mer grepp eller glid.",
        fr: "Il n’existe pas de creux idéal pour tout le monde. Le bon choix dépend du poids, du niveau, de l’état de la glace et de votre préférence entre accroche et glisse.",
        de: "Den einen besten Hohlschliff für alle gibt es nicht. Die richtige Wahl hängt von Gewicht, Können, Eisbedingungen und der Vorliebe für Grip oder Gleiten ab.",
        no: "Det finnes ingen slipeprofil som passer best for alle. Riktig valg avhenger av vekt, ferdighetsnivå, isforhold og om du foretrekker grep eller glid.",
        da: "Der findes ikke én sliberadius, der er bedst for alle. Det rigtige valg afhænger af vægt, niveau, isforhold og om du foretrækker greb eller glid.",
        fi: "Yhtä kaikille parasta teroitusuraa ei ole. Sopiva valinta riippuu painosta, taitotasosta, jääolosuhteista sekä siitä, painotatko pitoa vai luistoa."
      },
      "1/2 inch is deeper and usually gives more edge grip. 5/8 inch is shallower and usually balances grip with smoother glide.": {
        sv: "1/2\" är djupare och ger vanligtvis bättre kantgrepp. 5/8\" är grundare och ger oftast en jämnare balans mellan grepp och glid.",
        fr: "Le 1/2\" est plus profond et offre généralement davantage d’accroche. Le 5/8\" est moins profond et équilibre souvent mieux l’accroche et la glisse.",
        de: "1/2\" ist tiefer und bietet meist mehr Kantengriff. 5/8\" ist flacher und verbindet Grip häufig mit einem ruhigeren Gleiten.",
        no: "1/2\" er dypere og gir vanligvis bedre kantgrep. 5/8\" er grunnere og gir som regel en jevnere balanse mellom grep og glid.",
        da: "1/2\" er dybere og giver normalt bedre kantgreb. 5/8\" er fladere og giver som regel en bedre balance mellem greb og glid.",
        fi: "1/2\"-ura on syvempi ja tarjoaa yleensä enemmän pitoa. 5/8\"-ura on matalampi ja tasapainottaa tavallisesti pitoa ja tasaista luistoa paremmin."
      },
      "Both favor glide and less drag. 7/8 inch is the more glide-first option, while 3/4 inch keeps a little more bite.": {
        sv: "Båda ger bra glid och mindre motstånd. 7/8\" är det mer glidorienterade alternativet, medan 3/4\" behåller lite mer grepp.",
        fr: "Les deux favorisent la glisse et réduisent la résistance. Le 7/8\" privilégie davantage la glisse, tandis que le 3/4\" conserve un peu plus d’accroche.",
        de: "Beide begünstigen das Gleiten und verringern den Widerstand. 7/8\" ist stärker auf Gleiten ausgelegt, während 3/4\" etwas mehr Grip bietet.",
        no: "Begge gir godt glid og mindre motstand. 7/8\" prioriterer glid enda mer, mens 3/4\" beholder litt mer grep.",
        da: "Begge giver godt glid og mindre modstand. 7/8\" prioriterer glid endnu mere, mens 3/4\" bevarer lidt mere greb.",
        fi: "Molemmat painottavat luistoa ja vähentävät vastusta. 7/8\"-ura painottaa luistoa enemmän, kun taas 3/4\"-ura säilyttää hieman enemmän pitoa."
      },
      "Many players sharpen every 10–20 hours on the ice, or sooner after damaged edges or dirty ice.": {
        sv: "Många spelare slipar skridskorna efter ungefär 10–20 timmars istid, eller tidigare om kanterna skadas eller isen är smutsig.",
        fr: "Beaucoup de joueurs font affûter leurs patins toutes les 10 à 20 heures passées sur la glace, ou plus tôt si les carres sont endommagées ou si la glace est sale.",
        de: "Viele Spieler lassen ihre Schlittschuhe alle 10–20 Stunden auf dem Eis schleifen – bei beschädigten Kanten oder schmutzigem Eis auch früher.",
        no: "Mange spillere sliper skøytene etter 10–20 timer på isen, eller tidligere hvis kantene er skadet eller isen er skitten.",
        da: "Mange spillere får slebet skøjterne efter 10–20 timer på isen eller tidligere, hvis kanterne er beskadigede, eller isen er snavset.",
        fi: "Monet pelaajat teroittavat luistimensa noin 10–20 jäällä vietetyn tunnin välein tai aiemmin, jos terät vaurioituvat tai jää on likaista."
      },
      "Tell your sharpener the hollow you use now and what you notice: slipping on turns, heavy glide, or comfortable balance.": {
        sv: "Berätta för sliparen vilken skålradie du använder nu och vad du märker: att skridskorna släpper i svängar, att glidet känns tungt eller att balansen känns bra.",
        fr: "Indiquez à l’affûteur le creux utilisé actuellement et vos sensations : dérapage en virage, glisse lourde ou équilibre confortable.",
        de: "Nenne dem Schleifservice deinen aktuellen Hohlschliff und deine Beobachtung: Rutschen in Kurven, schweres Gleiten oder ein angenehmes Gleichgewicht.",
        no: "Fortell sliperen hvilken slipeprofil du bruker nå, og hva du merker: glipp i svinger, tung glid eller god balanse.",
        da: "Fortæl sliberen, hvilken sliberadius du bruger nu, og hvad du mærker: skred i sving, tungt glid eller god balance.",
        fi: "Kerro teroittajalle nykyinen uran säde ja havaintosi: lipsuminen käännöksissä, raskas luisto tai sopiva tasapaino."
      },
      "Change only one step at a time, keep a note of the result, and ask a qualified skate sharpener if you are unsure.": {
        sv: "Ändra bara ett steg åt gången, anteckna resultatet och fråga en kunnig skridskoslipare om du är osäker.",
        fr: "Ne changez que d’un cran à la fois, notez le résultat et demandez conseil à un affûteur qualifié en cas de doute.",
        de: "Ändere jeweils nur eine Stufe, notiere das Ergebnis und frage bei Unsicherheit einen qualifizierten Schlittschuhschleifer.",
        no: "Endre bare ett trinn om gangen, noter resultatet, og spør en kvalifisert skøytesliper hvis du er usikker.",
        da: "Ændr kun ét trin ad gangen, notér resultatet, og spørg en kvalificeret skøjtesliber, hvis du er i tvivl.",
        fi: "Muuta vain yhtä askelta kerrallaan, kirjaa tulos ja kysy tarvittaessa neuvoa ammattitaitoiselta teroittajalta."
      },
      "What to do next": {
        sv: "Nästa steg", fr: "Que faire ensuite", de: "Nächste Schritte", no: "Neste steg", da: "Næste skridt", fi: "Seuraavat vaiheet"
      },
      "Before cutting, check the finished length and consider the change in flex. Ask a qualified shop to help if you are unsure.": {
        sv: "Kontrollera den färdiga längden och tänk på hur flexen påverkas innan du kapar. Be en kunnig butik om hjälp om du är osäker.",
        fr: "Avant de couper, vérifiez la longueur finale et tenez compte de l’effet sur le flex. Demandez conseil à un magasin spécialisé en cas de doute.",
        de: "Prüfe vor dem Kürzen die endgültige Länge und berücksichtige die Änderung des Flex. Bitte im Fachgeschäft um Hilfe, wenn du unsicher bist.",
        no: "Kontroller den endelige lengden og tenk på hvordan flexen påvirkes før du kapper. Spør en fagbutikk om hjelp hvis du er usikker.",
        da: "Kontrollér den færdige længde, og tænk på ændringen i flex, før du kapper. Få hjælp i en fagbutik, hvis du er i tvivl.",
        fi: "Tarkista lopullinen pituus ja huomioi flexin muuttuminen ennen katkaisua. Pyydä apua asiantuntevasta liikkeestä, jos olet epävarma."
      },
      "Use the chart below as a comparison, not a guarantee. Your weight, technique, blade and ice can change how the same hollow feels.": {
        sv: "Använd tabellen som jämförelse, inte som garanti. Vikt, teknik, skena och is kan påverka hur samma skålradie känns.",
        fr: "Utilisez le tableau comme comparaison, pas comme garantie. Votre poids, votre technique, la lame et la glace influent sur les sensations.",
        de: "Nutze die Tabelle zum Vergleich, nicht als Garantie. Gewicht, Technik, Kufe und Eis beeinflussen, wie sich derselbe Hohlschliff anfühlt.",
        no: "Bruk tabellen til sammenligning, ikke som en garanti. Vekt, teknikk, skøytejern og is påvirker hvordan samme slipeprofil føles.",
        da: "Brug tabellen som sammenligning, ikke som garanti. Vægt, teknik, klinge og is påvirker, hvordan den samme sliberadius føles.",
        fi: "Käytä taulukkoa vertailuun, älä takuuna. Paino, tekniikka, terä ja jää vaikuttavat siihen, miltä sama teroitusura tuntuu."
      },
      "Beginner note": {
        sv: "Tips för nybörjare", fr: "Conseil pour débutants", de: "Hinweis für Anfänger", no: "Nybegynnertips", da: "Begyndertip", fi: "Vinkki aloittelijalle"
      },
      "A skate profile describes the blade curve from toe to heel and affects the blade’s contact with the ice and balance feel. It is different from the hollow ground across the blade, which mainly changes bite and glide.": {
        sv: "En skridskoprofil beskriver skenans kurva från tå till häl och påverkar kontakten med isen och balanskänslan. Den skiljer sig från skålradien som slipas tvärs över skenan och främst påverkar grepp och glid.",
        fr: "Le profil d’une lame décrit sa courbe de la pointe au talon et influe sur le contact avec la glace et la sensation d’équilibre. Il diffère du creux meulé en travers de la lame, qui agit surtout sur l’accroche et la glisse.",
        de: "Das Kufenprofil beschreibt die Kurve von der Spitze bis zur Ferse und beeinflusst Eiskontakt und Balancegefühl. Es unterscheidet sich vom quer geschliffenen Hohlschliff, der vor allem Grip und Gleiten beeinflusst.",
        no: "En skøyteprofil beskriver skøytejernets kurve fra tå til hæl og påvirker kontakten med isen og balansefølelsen. Den er forskjellig fra slipeprofilen på tvers av skøytejernet, som hovedsakelig påvirker grep og glid.",
        da: "En skøjteprofil beskriver klingens kurve fra tå til hæl og påvirker kontakten med isen og balancefornemmelsen. Den er forskellig fra sliberadiusen på tværs af klingen, som især påvirker greb og glid.",
        fi: "Luistimen profiili kuvaa terän kaarta kärjestä kantaan ja vaikuttaa jääkosketukseen sekä tasapainon tunteeseen. Se on eri asia kuin terän poikki hiottu teroitusura, joka vaikuttaa etenkin pitoon ja luistoon."
      },
      "Use profile names as a starting point for a conversation, not as directly comparable specifications. Names and geometry can differ between brands and sharpening systems.": {
        sv: "Använd profilnamn som utgångspunkt för ett samtal, inte som direkt jämförbara specifikationer. Namn och geometri kan skilja sig mellan märken och slipningssystem.",
        fr: "Utilisez les noms de profils pour amorcer la discussion, pas comme des spécifications directement comparables. Les noms et la géométrie varient selon les marques et les systèmes d’affûtage.",
        de: "Nutze Profilnamen als Gesprächseinstieg, nicht als direkt vergleichbare Spezifikationen. Namen und Geometrie können je nach Marke und Schleifsystem variieren.",
        no: "Bruk profilnavn som utgangspunkt for en samtale, ikke som direkte sammenlignbare spesifikasjoner. Navn og geometri kan variere mellom merker og slipesystemer.",
        da: "Brug profilnavne som udgangspunkt for en samtale, ikke som direkte sammenlignelige specifikationer. Navne og geometri kan variere mellem mærker og slibesystemer.",
        fi: "Käytä profiilinimiä keskustelun lähtökohtana, älä suoraan vertailukelpoisina määrityksinä. Nimet ja geometria voivat vaihdella tuotemerkkien ja hiontajärjestelmien mukaan."
      },
      "Ask a qualified skate sharpener to check your current profile and explain what a proposed change is expected to do for your balance and skating.": {
        sv: "Be en kunnig skridskoslipare kontrollera din nuvarande profil och förklara hur en föreslagen ändring förväntas påverka balans och skridskoåkning.",
        fr: "Demandez à un affûteur qualifié de vérifier votre profil actuel et d’expliquer l’effet attendu d’un changement sur votre équilibre et votre patinage.",
        de: "Bitte einen qualifizierten Schlittschuhschleifer, dein aktuelles Profil zu prüfen und die erwarteten Auswirkungen einer Änderung auf Balance und Laufgefühl zu erklären.",
        no: "Be en kvalifisert skøytesliper kontrollere den nåværende profilen og forklare hvordan en foreslått endring forventes å påvirke balansen og skøytingen.",
        da: "Bed en kvalificeret skøjtesliber kontrollere din nuværende profil og forklare, hvordan en foreslået ændring forventes at påvirke balance og skøjteløb.",
        fi: "Pyydä ammattitaitoista teroittajaa tarkistamaan nykyinen profiilisi ja selittämään, miten ehdotettu muutos vaikuttaisi tasapainoon ja luisteluun."
      },
      "Fact-check and sources": {
        sv: "Faktagranskning och källor", fr: "Vérification des faits et sources", de: "Faktenprüfung und Quellen", no: "Faktasjekk og kilder", da: "Faktatjek og kilder", fi: "Tietojen tarkistus ja lähteet"
      },
      "A skate profile is the blade’s curve from toe to heel. It affects how much blade contacts the ice and how the skate feels underfoot. It is different from the hollow ground across the blade.": {
        sv: "En skridskoprofil är skenans kurva från tå till häl. Den påverkar hur mycket av skenan som har kontakt med isen och hur skridskon känns under foten. Den skiljer sig från skålradien som slipas tvärs över skenan.",
        fr: "Le profil d’une lame est sa courbe de la pointe au talon. Il détermine la partie de la lame en contact avec la glace et les sensations sous le pied. Il diffère du creux meulé en travers de la lame.",
        de: "Ein Kufenprofil ist die Kurve der Kufe von der Spitze bis zur Ferse. Es beeinflusst, wie viel Kufe das Eis berührt und wie sich der Schlittschuh unter dem Fuß anfühlt. Es unterscheidet sich vom quer geschliffenen Hohlschliff.",
        no: "En skøyteprofil er skøytejernets kurve fra tå til hæl. Den påvirker hvor mye av skøytejernet som berører isen, og hvordan skøyten føles under foten. Den er forskjellig fra slipeprofilen på tvers av skøytejernet.",
        da: "En skøjteprofil er klingens kurve fra tå til hæl. Den påvirker, hvor meget af klingen der rører isen, og hvordan skøjten føles under foden. Den er forskellig fra sliberadiusen på tværs af klingen.",
        fi: "Luistimen profiili on terän kaari kärjestä kantaan. Se vaikuttaa siihen, kuinka suuri osa terästä koskettaa jäätä ja miltä luistin tuntuu jalan alla. Se eroaa terän poikki hiotusta teroitusurasta."
      },
      "Hollow sharpening is a separate choice: it shapes a groove across the blade and mainly changes bite and glide. Use the": {
        sv: "Skålradien är ett separat val: den formar ett spår tvärs över skenan och påverkar främst grepp och glid. Använd ",
        fr: "Le creux d’affûtage est un réglage distinct : il forme une rainure en travers de la lame et modifie surtout l’accroche et la glisse. Consultez le ",
        de: "Der Hohlschliff ist eine separate Einstellung: Er formt eine Rille quer zur Kufe und beeinflusst vor allem Grip und Gleiten. Nutze dafür den ",
        no: "Slipeprofilen er et eget valg: Den lager et spor på tvers av skøytejernet og påvirker hovedsakelig grep og glid. Bruk ",
        da: "Sliberadiusen er et separat valg: Den former en rille på tværs af klingen og påvirker især greb og glid. Brug ",
        fi: "Teroitusura on erillinen valinta: se muodostaa terän poikki uran ja vaikuttaa pääasiassa pitoon ja luistoon. Käytä "
      },
      "for that adjustment.": {
        sv: "för den justeringen.", fr: "pour ce réglage.", de: "für diese Einstellung.", no: "for den justeringen.", da: "til den justering.", fi: "tämän säädön tekemiseen."
      },
      "Use the": {
        sv: "Använd ", fr: "Consultez le ", de: "Nutze den ", no: "Bruk ", da: "Brug ", fi: "Käytä "
      },
      "Names such as Quad, Detroit and Superior are commercial labels, not universal measurements. Ask what specific geometry will be applied to your blade; a profile affects the blade’s curve from toe to heel, while the hollow is a separate groove across the blade.": {
        sv: "Namn som Quad, Detroit och Superior är kommersiella beteckningar för vissa mallar eller system. Namnet visar inte själva geometrin. Fråga vilka radier eller vilket snitt som ska användas på din skena. Profilen formas från tå till häl, medan skålradien är ett separat spår tvärs över skenan.",
        fr: "Des noms comme Quad, Detroit et Superior désignent commercialement certains gabarits ou systèmes. Ils n’indiquent pas à eux seuls la géométrie exacte. Demandez quels rayons ou quel usinage seront appliqués à votre lame : le profil façonne la lame de la pointe au talon, tandis que le creux est une rainure distincte en travers.",
        de: "Namen wie Quad, Detroit und Superior sind kommerzielle Bezeichnungen für bestimmte Schablonen oder Systeme. Sie sagen nicht selbst, wie die genaue Geometrie aussieht. Frage nach den Radien oder dem Schnitt für deine Kufe: Das Profil formt die Kufe von der Spitze bis zur Ferse, der Hohlschliff ist eine separate Rille quer dazu.",
        no: "Navn som Quad, Detroit og Superior er kommersielle betegnelser for bestemte maler eller systemer. Navnet viser ikke den nøyaktige geometrien. Spør hvilke radier eller hvilket snitt som skal brukes på skøytejernet ditt. Profilen former skøytejernet fra tå til hæl, mens slipeprofilen er et eget spor på tvers.",
        da: "Navne som Quad, Detroit og Superior er kommercielle betegnelser for bestemte skabeloner eller systemer. Navnet viser ikke den nøjagtige geometri. Spørg, hvilke radier eller hvilket snit der skal bruges på din klinge. Profilen former klingens kurve fra tå til hæl, mens sliberadiusen er en separat rille på tværs.",
        fi: "Quadin, Detroitin ja Superiorin kaltaiset nimet ovat kaupallisia nimityksiä tietylle mallille tai järjestelmälle. Nimi ei yksin kerro tarkkaa geometriaa. Kysy, mitä säteitä tai hiontaa terääsi tehdään. Profiili muotoilee terän kärjestä kantaan, kun taas teroitusura on erillinen ura terän poikki."
      },
      "Tell the sharpener what you feel on the ice and ask them to check your current profile before recommending a change.": {
        sv: "Berätta för skridskosliparen hur skridskorna känns på isen och be hen kontrollera din nuvarande profil innan en ändring föreslås.",
        fr: "Décrivez vos sensations sur la glace et demandez à l’affûteur de vérifier votre profil actuel avant de proposer un changement.",
        de: "Beschreibe dem Schleifer dein Gefühl auf dem Eis und bitte darum, das aktuelle Profil vor einer Änderung zu prüfen.",
        no: "Fortell sliperen hvordan skøytene føles på isen, og be om at den nåværende profilen kontrolleres før en endring foreslås.",
        da: "Fortæl sliberen, hvordan skøjterne føles på isen, og bed om at få den nuværende profil kontrolleret, før der foreslås en ændring.",
        fi: "Kerro teroittajalle, miltä luistimet tuntuvat jäällä, ja pyydä tarkistamaan nykyinen profiili ennen muutosehdotusta."
      },
      "Ask what the proposed geometry is expected to change for your balance and skating, rather than choosing by the profile name alone.": {
        sv: "Fråga hur den föreslagna geometrin förväntas påverka balansen och skridskoåkningen i stället för att välja enbart utifrån profilnamnet.",
        fr: "Demandez quel effet la géométrie proposée devrait avoir sur votre équilibre et votre patinage, plutôt que de choisir uniquement selon le nom du profil.",
        de: "Frage, wie sich die vorgeschlagene Geometrie voraussichtlich auf Balance und Laufgefühl auswirkt, statt allein nach dem Profilnamen zu wählen.",
        no: "Spør hvordan den foreslåtte geometrien forventes å påvirke balansen og skøytingen, i stedet for å velge ut fra profilnavnet alene.",
        da: "Spørg, hvordan den foreslåede geometri forventes at påvirke din balance og skøjteløb, i stedet for kun at vælge ud fra profilnavnet.",
        fi: "Kysy, miten ehdotetun geometrian odotetaan vaikuttavan tasapainoon ja luisteluun sen sijaan, että valitsisit pelkän profiilinimen perusteella."
      },
      "Keep the hollow the same while testing a profile change. Record your setup and change one variable at a time.": {
        sv: "Behåll samma skålradie när du testar en profiländring. Anteckna din utrustning och ändra en sak i taget.",
        fr: "Gardez le même creux lors du test d’un changement de profil. Notez votre réglage et ne changez qu’un paramètre à la fois.",
        de: "Lass den Hohlschliff beim Test einer Profiländerung unverändert. Notiere dein Setup und ändere immer nur eine Variable auf einmal.",
        no: "Behold samme slipeprofil når du tester en profilendring. Noter oppsettet, og endre én variabel om gangen.",
        da: "Behold samme sliberadius, når du tester en profilændring. Notér dit setup, og ændr kun én variabel ad gangen.",
        fi: "Pidä teroitusura samana, kun testaat profiilimuutosta. Kirjaa asetukset muistiin ja muuta vain yhtä tekijää kerrallaan."
      },
      "to adjust bite or glide separately.": {
        sv: "för att justera grepp eller glid separat.", fr: "pour régler séparément l’accroche ou la glisse.", de: "um Grip oder Gleiten getrennt anzupassen.", no: "for å justere grep eller glid separat.", da: "for at justere greb eller glid separat.", fi: "säätääksesi pitoa tai luistoa erikseen."
      },
      "A more rounded profile can feel quicker to turn, while a flatter profile can provide more blade contact and a steadier feel. The experience varies by skater, blade and setup. A profile name identifies a design or template, not a universal geometry.": {
        sv: "En rundare profil kan kännas snabbare i svängar, medan en flackare profil kan ge större kontaktyta mot isen och en stabilare känsla. Upplevelsen varierar med spelare, skena och utrustning. Ett profilnamn betecknar en konstruktion eller mall, inte en universell geometri.",
        fr: "Un profil plus arrondi peut sembler plus vif en virage, tandis qu’un profil plus plat peut offrir davantage de contact et de stabilité. Les sensations varient selon le patineur, la lame et le montage. Un nom de profil désigne une conception ou un gabarit, pas une géométrie universelle.",
        de: "Ein stärker gerundetes Profil kann sich in Kurven wendiger anfühlen, ein flacheres mehr Kufenaufstand und ein stabileres Gefühl bieten. Das Empfinden hängt von Läufer, Kufe und kompletter Ausrüstung ab. Ein Profilname bezeichnet eine Konstruktion oder Schablone, keine universelle Geometrie.",
        no: "En rundere profil kan føles raskere i svinger, mens en flatere profil kan gi større kontaktflate mot isen og en stødigere følelse. Opplevelsen varierer med løper, skøytejern og oppsett. Et profilnavn beskriver en konstruksjon eller mal, ikke en universell geometri.",
        da: "En mere afrundet profil kan føles hurtigere i sving, mens en fladere profil kan give mere klingekontakt og en mere stabil fornemmelse. Fornemmelsen varierer med løberen, klingen og udstyret. Et profilnavn betegner en konstruktion eller skabelon, ikke en universel geometri.",
        fi: "Pyöreämpi profiili voi tuntua ketterämmältä käännöksissä, kun taas tasaisempi profiili voi tarjota enemmän teräkontaktia ja vakaamman tuntuman. Kokemus vaihtelee luistelijan, terän ja kokonaissäädön mukaan. Profiilinimi tarkoittaa suunnittelua tai mallia, ei yleispätevää geometriaa."
      },
      "Hollow sharpening is a separate choice: it shapes a groove across the blade and mainly changes bite and glide. Use the hollow guide for that adjustment.": {
        sv: "Skålradien är ett separat val: den formar ett spår tvärs över skenan och påverkar främst grepp och glid. Använd guiden om skålradie för den justeringen.",
        fr: "Le creux d’affûtage est un réglage distinct : il forme une rainure en travers de la lame et modifie surtout l’accroche et la glisse. Consultez le guide du creux pour ce réglage.",
        de: "Der Hohlschliff ist eine separate Einstellung: Er formt eine Rille quer zur Kufe und beeinflusst vor allem Grip und Gleiten. Nutze dafür den Ratgeber zum Hohlschliff.",
        no: "Slipeprofilen er et eget valg: Den lager et spor på tvers av skøytejernet og påvirker hovedsakelig grep og glid. Bruk guiden om slipeprofil for denne justeringen.",
        da: "Sliberadiusen er et separat valg: Den former en rille på tværs af klingen og påvirker især greb og glid. Brug guiden om sliberadius til denne justering.",
        fi: "Teroitusura on erillinen valinta: se muodostaa terän poikki uran ja vaikuttaa pääasiassa pitoon ja luistoon. Käytä teroitusuraopasta tämän säädön tekemiseen."
      },
      "hollow guide": {
        sv: "guiden om skålradie", fr: "guide du creux", de: "Ratgeber zum Hohlschliff", no: "guiden om slipeprofil", da: "guiden om sliberadius", fi: "teroitusuraopasta"
      },
      "These commercial profile names are examples, not standardized measurements. The illustrations are conceptual and not to scale; ask the shop what geometry will be applied to your specific blade.": {
        sv: "Dessa kommersiella profilnamn är exempel på beteckningar, inte standardiserade mått. Illustrationerna är schematiska och inte skalenliga; fråga verkstaden vilken exakt geometri, vilka radier eller vilket snitt som kommer att användas på just din skena.",
        fr: "Ces noms commerciaux de profils sont des exemples de dénominations, pas des mesures normalisées. Les illustrations sont schématiques et non à l’échelle ; demandez à l’atelier quelle géométrie exacte, quels rayons ou quel usinage seront appliqués à votre lame.",
        de: "Diese kommerziellen Profilnamen sind Beispiele für Bezeichnungen, keine standardisierten Maße. Die Abbildungen sind schematisch und nicht maßstabsgetreu; frage den Fachbetrieb nach der exakten Geometrie, den Radien oder dem Schnitt für deine Kufe.",
        no: "Disse kommersielle profilnavnene er eksempler på betegnelser, ikke standardiserte mål. Illustrasjonene er skjematiske og ikke i målestokk; spør verkstedet om nøyaktig geometri, hvilke radier eller hvilket snitt som brukes på ditt skøytejern.",
        da: "Disse kommercielle profilnavne er eksempler på betegnelser, ikke standardiserede mål. Illustrationerne er skematiske og ikke målestokstro; spørg værkstedet om den præcise geometri, hvilke radier eller hvilket snit der bruges på din klinge.",
        fi: "Nämä kaupalliset profiilinimet ovat nimitysten esimerkkejä, eivät standardoituja mittoja. Kuvat ovat kaaviomaisia eivätkä mittakaavassa; kysy huollosta tarkka geometria, säteet tai hionta, joka tehdään juuri omaan terääsi."
      },
      "Information and sources last reviewed 15 October 2026. No independent review by a hockey equipment fitter or skate sharpener has been completed.": {
        sv: "Information och källor senast granskade 15 oktober 2026. Ingen oberoende granskning av en hockeyutprovare eller skridskoslipare har genomförts.",
        fr: "Informations et sources examinées pour la dernière fois le 15 octobre 2026. Aucune vérification indépendante par un spécialiste de l’équipement de hockey ou un affûteur de patins n’a été effectuée.",
        de: "Informationen und Quellen zuletzt am 15. Oktober 2026 geprüft. Eine unabhängige Prüfung durch eine Fachkraft für Hockeyausrüstung oder Schlittschuhschliff hat nicht stattgefunden.",
        no: "Informasjon og kilder sist gjennomgått 15. oktober 2026. Ingen uavhengig vurdering av en hockeyutstyrstilpasser eller skøytesliper er utført.",
        da: "Information og kilder senest gennemgået 15. oktober 2026. Der er ikke foretaget en uafhængig vurdering af en hockeyudstyrstilpasser eller skøjtesliber.",
        fi: "Tiedot ja lähteet tarkistettu viimeksi 15. lokakuuta 2026. Jääkiekon varusteasiantuntija tai luistinten teroittaja ei ole tehnyt riippumatonta arviota."
      },
      "USA Hockey: Tips for buying equipment as an adult": {
        sv: "USA Hockey: Råd om att köpa hockeyutrustning som vuxen", fr: "USA Hockey : conseils pour acheter son équipement à l’âge adulte", de: "USA Hockey: Tipps zum Kauf von Ausrüstung für Erwachsene", no: "USA Hockey: Tips om kjøp av hockeyutstyr for voksne", da: "USA Hockey: Tips til køb af hockeyudstyr for voksne", fi: "USA Hockey: Vinkkejä aikuisten varusteiden hankintaan"
      },
      "Better Hockey: Skate sharpening guide": {
        sv: "Better Hockey: Guide till skridskoslipning", fr: "Better Hockey : guide d’affûtage des patins", de: "Better Hockey: Leitfaden zum Schlittschuhschliff", no: "Better Hockey: Guide til skøytesliping", da: "Better Hockey: Guide til skøjteslibning", fi: "Better Hockey: Luistinten teroitusopas"
      },
      "Sources and review status": {
        sv: "Källor och granskningsstatus", fr: "Sources et statut de vérification", de: "Quellen und Prüfstatus", no: "Kilder og kontrollstatus", da: "Kilder og kontrolstatus", fi: "Lähteet ja tarkistustila"
      },
      "Information and sources last reviewed 15 October 2026.": {
        sv: "Information och källor senast granskade 15 oktober 2026.",
        fr: "Informations et sources examinées pour la dernière fois le 15 octobre 2026.",
        de: "Informationen und Quellen zuletzt am 15. Oktober 2026 geprüft.",
        no: "Informasjon og kilder sist gjennomgått 15. oktober 2026.",
        da: "Oplysninger og kilder senest gennemgået 15. oktober 2026.",
        fi: "Tiedot ja lähteet tarkistettu viimeksi 15. lokakuuta 2026."
      },
      "Reference links last checked 1 December 2026. No independent professional review has been completed.": {
        sv: "Källänkar senast kontrollerade 1 december 2026. Ingen oberoende professionell granskning har genomförts.",
        fr: "Liens de référence vérifiés le 1 décembre 2026. Aucune vérification professionnelle indépendante n’a été effectuée.",
        de: "Quellenlinks zuletzt am 1. Dezember 2026 geprüft. Eine unabhängige fachliche Prüfung hat nicht stattgefunden.",
        no: "Kildelenker sist kontrollert 1. desember 2026. Ingen uavhengig faglig gjennomgang er utført.",
        da: "Kildelinks senest kontrolleret 1. december 2026. Der er ikke foretaget en uafhængig faglig gennemgang.",
        fi: "Lähdelinkit tarkistettu viimeksi 1. joulukuuta 2026. Riippumatonta ammattilaisen tekemää tarkistusta ei ole tehty."
      },
      "This official USA Hockey article discusses equipment fit, stick flex and the effect of cutting. It does not prescribe this site's calculator ranges or manufacturer-specific chart values.": {
        sv: "Den här officiella artikeln från USA Hockey tar upp passform, klubbflex och hur kapning påverkar känslan. Den anger inte webbplatsens kalkylatorintervall eller tillverkarspecifika tabellvärden.",
        fr: "Cet article officiel de USA Hockey aborde l’ajustement de l’équipement, le flex de la crosse et l’effet de la coupe. Il ne prescrit ni les plages du calculateur du site ni les valeurs des tableaux propres aux fabricants.",
        de: "Dieser offizielle Artikel von USA Hockey behandelt die Passform der Ausrüstung, den Schläger-Flex und die Auswirkungen des Kürzens. Er gibt weder die Rechnerbereiche dieser Website noch herstellerspezifische Tabellenwerte vor.",
        no: "Denne offisielle artikkelen fra USA Hockey omtaler utstyrstilpasning, kølleflex og hvordan kapping påvirker følelsen. Den fastsetter ikke intervallene i nettstedets kalkulator eller produsentspesifikke tabellverdier.",
        da: "Denne officielle artikel fra USA Hockey behandler udstyrstilpasning, stavflex og virkningen af at afkorte staven. Den fastlægger ikke dette websteds beregnerintervaller eller producenternes specifikke tabelværdier.",
        fi: "Tässä USA Hockeyn virallisessa artikkelissa käsitellään varusteiden istuvuutta, mailan flexiä ja katkaisemisen vaikutusta. Se ei määritä tämän sivuston laskurin vaihteluvälejä tai valmistajakohtaisten taulukoiden arvoja."
      },
      "This industry article explains skate hollow, edge bite and glide in general terms. It does not establish a universally best hollow or replace an individual sharpening assessment.": {
        sv: "Den här branschartikeln förklarar skålradie, kantgrepp och glid på en övergripande nivå. Den fastställer inte en universellt bästa skålradie och ersätter inte en individuell bedömning av slipningen.",
        fr: "Cet article professionnel explique de façon générale le creux d’affûtage, l’accroche et la glisse. Il ne définit pas un creux idéal universel et ne remplace pas une évaluation individuelle de l’affûtage.",
        de: "Dieser Branchenartikel erläutert Hohlschliff, Kantengriff und Gleiten allgemein. Er legt keinen universell besten Hohlschliff fest und ersetzt keine individuelle Beurteilung des Schliffs.",
        no: "Denne bransjeartikkelen forklarer slipeprofil, kantgrep og glid på et generelt nivå. Den fastslår ikke én universelt best slipeprofil og erstatter ikke en individuell vurdering av slipingen.",
        da: "Denne brancheartikel forklarer sliberadius, kantgreb og glid på et overordnet niveau. Den fastslår ikke én universelt bedste sliberadius og erstatter ikke en individuel vurdering af slibningen.",
        fi: "Tässä alan artikkelissa selitetään yleisellä tasolla teroitusuran vaikutusta terän pitoon ja luistoon. Se ei määritä kaikille parasta uraa eikä korvaa yksilöllistä teroituksen arviointia."
      },
      "These are primary ProSharp sources for the company's published templates and intended uses, not independent performance tests or proof of NHL-wide adoption.": {
        sv: "Det här är ProSharps primärkällor för företagets publicerade mallar och avsedda användning – inte oberoende prestandatester eller belägg för användning i hela NHL.",
        fr: "Il s’agit de sources primaires de ProSharp sur ses gabarits publiés et leurs usages prévus, et non de tests de performance indépendants ni d’une preuve d’adoption dans toute la LNH.",
        de: "Dies sind Primärquellen von ProSharp zu den veröffentlichten Schablonen und ihrem vorgesehenen Einsatz, keine unabhängigen Leistungstests und kein Beleg für eine NHL-weite Nutzung.",
        no: "Dette er ProSharps primærkilder om selskapets publiserte maler og tiltenkte bruk, ikke uavhengige ytelsestester eller bevis på bruk i hele NHL.",
        da: "Dette er ProSharps primærkilder til virksomhedens offentliggjorte skabeloner og tilsigtede brug – ikke uafhængige præstationstests eller dokumentation for brug i hele NHL.",
        fi: "Nämä ovat ProSharpin ensisijaisia lähteitä sen julkaisemista malleista ja niiden käyttötarkoituksista, eivät riippumattomia suorituskykytestejä tai näyttöä koko NHL:n laajuisesta käytöstä."
      },
      "The geometry": { sv: "Geometrin", fr: "La géométrie", de: "Die Geometrie", no: "Geometrien", da: "Geometrien", fi: "Geometria" },
      "What a skate sharpening changes": { sv: "Vad en skridskoslipning förändrar", fr: "Ce que change l’affûtage", de: "Was ein Schlittschuhschliff verändert", no: "Hva en skøytesliping endrer", da: "Hvad en skøjteslibning ændrer", fi: "Mitä luistinten teroitus muuttaa" },
      "Calculator estimate": { sv: "Kalkylatorns uppskattning", fr: "Estimation du calculateur", de: "Rechner-Schätzung", no: "Kalkulatorens anslag", da: "Beregnerens estimat", fi: "Laskurin arvio" },
      "Estimated starting hollow": { sv: "Uppskattad startskålradie", fr: "Creux de départ estimé", de: "Geschätzter Ausgangs-Hohlschliff", no: "Anslått starthulrom", da: "Anslået startsliberadius", fi: "Arvioitu lähtöura" },
      "There is no single best hockey skate hollow. This calculator applies disclosed heuristics to weight, selected skill level, ice and preference to produce a comparison point. It is not a measured fitting or a proven optimum. Use the result as one starting option, then consider your technique, edge checks and on-ice feel.": {
        sv: "Det finns ingen skålradie som är bäst för alla. Kalkylatorn använder redovisade tumregler utifrån vikt, vald nivå, is och preferens för att ge en jämförelsepunkt. Det är ingen uppmätt individuell utprovning eller bevisat optimal inställning. Se resultatet som ett av flera startalternativ och ta sedan hänsyn till teknik, kantkontroll och känslan på isen.",
        fr: "Il n’existe pas de creux idéal pour tous. Le calculateur applique des règles heuristiques annoncées selon le poids, le niveau choisi, la glace et les préférences pour fournir un point de comparaison. Il ne s’agit ni d’un réglage mesuré individuellement ni d’un optimum prouvé. Utilisez le résultat comme une option de départ parmi d’autres, puis tenez compte de la technique, du contrôle des carres et des sensations sur la glace.",
        de: "Es gibt keinen Hohlschliff, der für alle am besten ist. Der Rechner verwendet offengelegte Faustregeln zu Gewicht, gewähltem Niveau, Eis und Vorlieben, um einen Vergleichswert zu ermitteln. Das ist weder eine gemessene individuelle Anpassung noch ein nachgewiesenes Optimum. Nutze das Ergebnis als eine von mehreren Ausgangsoptionen und berücksichtige dann Technik, Kantenprüfung und Laufgefühl.",
        no: "Det finnes ingen uthuling som passer best for alle. Kalkulatoren bruker oppgitte tommelfingerregler for vekt, valgt nivå, is og preferanse for å gi et sammenligningspunkt. Det er ikke en målt individuell tilpasning eller et dokumentert optimum. Bruk resultatet som ett mulig utgangspunkt, og vurder deretter teknikk, kantkontroll og følelsen på isen.",
        da: "Der findes ingen sliberadius, der er bedst for alle. Beregneren bruger oplyste tommelfingerregler for vægt, valgt niveau, is og præference til at give et sammenligningspunkt. Det er hverken en målt individuel tilpasning eller et dokumenteret optimum. Brug resultatet som ét muligt udgangspunkt, og vurder derefter teknik, kantkontrol og følelsen på isen.",
        fi: "Kaikille parasta teroitusuraa ei ole. Laskuri soveltaa ilmoitettuja nyrkkisääntöjä painon, valitun taitotason, jään ja mieltymysten perusteella vertailukohdan antamiseksi. Kyse ei ole mitatusta yksilöllisestä sovituksesta tai todistetusti parhaasta asetuksesta. Käytä tulosta yhtenä lähtövaihtoehtona ja huomioi tekniikka, reunojen tarkistus sekä tuntuma jäällä."
      },
      "A conventional radius-of-hollow (ROH) sharpening grinds a shallow concave groove across the bottom of the steel. The groove leaves two ridges, called the inside and outside edges. Those edges provide the angled contact the skater uses to push, turn and stop.": {
        sv: "En traditionell slipning med skålradie (ROH) formar ett grunt, konkavt spår tvärs över skenans undersida. Spåret lämnar två åsar som kallas inner- och ytterkant. Kanterna ger den vinklade kontaktyta som åkaren använder för att skjuta ifrån, svänga och stanna.",
        fr: "Un affûtage traditionnel selon un rayon de creux (ROH) meule une rainure concave peu profonde sous la lame. Cette rainure laisse deux arêtes, intérieure et extérieure. Elles fournissent l’appui incliné utilisé pour pousser, tourner et s’arrêter.",
        de: "Beim traditionellen Schliff mit einem Radius of Hollow (ROH) wird eine flache, konkave Rille quer in die Unterseite des Laufstahls geschliffen. Dadurch entstehen eine Innen- und eine Außenkante. Über diese schrägen Kontaktflächen kann man sich abstoßen, Kurven fahren und bremsen.",
        no: "Ved tradisjonell sliping med radius på uthulingen (ROH) slipes et grunt, konkavt spor på tvers av undersiden av stålet. Sporet danner en innvendig og en utvendig kant. Disse skrå kontaktflatene brukes når løperen skyver fra, svinger og stopper.",
        da: "Ved traditionel slibning med radius of hollow (ROH) slibes en lav, konkav rille på tværs af stålets underside. Rillen efterlader en inderkant og en yderkant. De skrå kontaktflader bruges til afsæt, sving og stop.",
        fi: "Perinteisessä teroituksessa terän alapintaan hiotaan poikittainen, matala kovera ura (radius of hollow, ROH). Ura muodostaa sisä- ja ulkoreunan. Luistelija käyttää näitä vinoja kosketuspintoja ponnistamiseen, kääntymiseen ja pysähtymiseen."
      },
      "Hollow depth": { sv: "Spårets djup", fr: "Profondeur du creux", de: "Tiefe der Rille", no: "Dybden på sporet", da: "Rillens dybde", fi: "Urasyvyys" },
      "ROH is the radius of the circle used to shape the groove, not the groove’s depth. A smaller radius makes a deeper hollow; a larger radius makes a shallower one. The depth also depends on blade width.": {
        sv: "ROH är radien på cirkeln som formar spåret, inte spårets djup. En mindre radie ger ett djupare spår och en större radie ett grundare. Djupet påverkas också av skenans bredd.",
        fr: "Le ROH est le rayon du cercle qui forme la rainure, et non sa profondeur. Un rayon plus petit crée un creux plus profond ; un rayon plus grand, un creux moins profond. La profondeur dépend aussi de la largeur de la lame.",
        de: "ROH bezeichnet den Radius des Kreises, mit dem die Rille geformt wird, nicht ihre Tiefe. Ein kleinerer Radius ergibt einen tieferen, ein größerer einen flacheren Hohlschliff. Auch die Kufenbreite beeinflusst die Tiefe.",
        no: "ROH er radiusen på sirkelen som former sporet, ikke sporets dybde. En mindre radius gir et dypere spor, mens en større radius gir et grunnere. Dybden påvirkes også av skøytejernets bredde.",
        da: "ROH er radius på den cirkel, der former rillen, ikke rillens dybde. En mindre radius giver en dybere rille, mens en større radius giver en fladere. Klingens bredde påvirker også dybden.",
        fi: "ROH tarkoittaa uraa muotoilevan ympyrän sädettä, ei uran syvyyttä. Pienempi säde tekee urasta syvemmän ja suurempi matalamman. Myös terän leveys vaikuttaa syvyyteen."
      },
      "Level and centered edges": { sv: "Jämna och centrerade kanter", fr: "Arêtes de même hauteur et creux centré", de: "Gleich hohe Kanten und mittiger Hohlschliff", no: "Jevne og sentrerte kanter", da: "Jævne og centrerede kanter", fi: "Tasakorkuiset reunat ja keskitetty ura" },
      "A good sharpening aims to leave both edges at the same height and the hollow centered across the steel. Hollow radius and edge level are separate checks: the right radius can still feel wrong if the edges are uneven or the groove is off-center.": {
        sv: "En bra slipning ska ge kanter med samma höjd och ett spår centrerat över skenan. Skålradie och kantnivå är separata kontroller: rätt radie kan ändå kännas fel om kanterna är ojämna eller spåret ligger snett.",
        fr: "Un bon affûtage vise des arêtes à la même hauteur et un creux centré sur la lame. Le rayon et le niveau des arêtes sont deux contrôles distincts : le bon rayon peut sembler incorrect si les arêtes sont inégales ou le creux décentré.",
        de: "Bei einem guten Schliff sollen beide Kanten gleich hoch und die Rille mittig auf dem Stahl sein. Radius und Kantenhöhe sind getrennte Prüfpunkte: Auch der passende Radius kann sich falsch anfühlen, wenn die Kanten ungleich oder die Rille außermittig ist.",
        no: "En god sliping skal gi kanter med samme høyde og et spor som er sentrert på stålet. Radius og kantnivå må kontrolleres hver for seg: Riktig radius kan likevel føles feil hvis kantene er ujevne eller sporet ligger skjevt.",
        da: "En god slibning skal give kanter i samme højde og en rille centreret på stålet. Radius og kantniveau er separate kontroller: Den rigtige radius kan stadig føles forkert, hvis kanterne er ujævne eller rillen ligger skævt.",
        fi: "Hyvässä teroituksessa reunojen tulisi olla samalla korkeudella ja uran keskellä terää. Säde ja reunojen tasaisuus ovat eri tarkistuksia: oikeakin säde voi tuntua väärältä, jos reunat ovat erikorkuiset tai ura on sivussa."
      },
      "Sharpening versus profiling": { sv: "Slipning och profilering är olika saker", fr: "Affûtage et profilage : deux opérations distinctes", de: "Schliff und Profilierung sind verschieden", no: "Sliping og profilering er to ulike ting", da: "Slibning og profilering er forskellige ting", fi: "Teroitus ja profilointi ovat eri asioita" },
      "Hollow is the crosswise shape under the blade. Profiling is the blade’s lengthwise rocker from toe to heel. Sharpening does not choose a player’s profile, and profiling does not set the hollow. See the": {
        sv: "Skålradien beskriver formen tvärs över skenan. Profilering formar skenans längsgående rocker från tå till häl. Slipning väljer inte spelarens profil och profilering bestämmer inte skålradien. Läs",
        fr: "Le creux décrit la forme en travers de la lame. Le profilage détermine sa courbe longitudinale, de la pointe au talon. L’affûtage ne choisit pas le profil et le profilage ne règle pas le creux. Consultez le",
        de: "Der Hohlschliff beschreibt die Form quer unter der Kufe. Die Profilierung bestimmt den Längsrocker von der Spitze bis zur Ferse. Der Schliff legt das Profil nicht fest und umgekehrt. Lies den",
        no: "Uthulingen beskriver formen på tvers under skøytejernet. Profilering former skøytejernets lengdekurve fra tå til hæl. Sliping velger ikke spillerens profil, og profilering bestemmer ikke uthulingen. Se",
        da: "Sliberadiusen beskriver formen på tværs under klingen. Profilering former klingens længdekurve fra tå til hæl. Slibning vælger ikke spillerens profil, og profilering indstiller ikke sliberadiusen. Se",
        fi: "Teroitusura kuvaa terän poikittaista muotoa. Profilointi muotoilee terän pituussuuntaista kaarta kärjestä kantaan. Teroitus ei valitse profiilia eikä profilointi määritä teroitusuraa. Katso"
      },
      "skate profiling guide": { sv: "guiden om skridskoprofilering", fr: "guide de profilage des patins", de: "Ratgeber zur Schlittschuhprofilierung", no: "guiden om skøyteprofilering", da: "guiden om skøjteprofilering", fi: "luistinten profilointiopasta" },
      "Why “1/2 inch” is not a half-inch-deep groove": { sv: "Därför är ”1/2 tum” inte ett halvtum djupt spår", fr: "Pourquoi « 1/2 pouce » ne signifie pas une rainure profonde d’un demi-pouce", de: "Warum „1/2 Zoll“ keine Rille von einem halben Zoll Tiefe bedeutet", no: "Hvorfor «1/2 tomme» ikke betyr et spor som er en halv tomme dypt", da: "Hvorfor “1/2 tomme” ikke betyder en rille, der er en halv tomme dyb", fi: "Miksi ”1/2 tuumaa” ei tarkoita puolen tuuman syvyistä uraa" },
      "It names a circle radius: 1/2 inch equals 12.7 mm. For an ideal circular hollow, the depth can be estimated from the blade’s width": {
        sv: "Det anger en cirkelradie: 1/2 tum motsvarar 12,7 mm. För ett idealiskt cirkelspår kan djupet uppskattas med skenans bredd",
        fr: "Cette valeur désigne un rayon de cercle : 1/2 pouce correspond à 12,7 mm. Pour un creux circulaire idéal, on peut estimer sa profondeur à partir de la largeur de la lame",
        de: "Die Angabe bezeichnet einen Kreisradius: 1/2 Zoll entspricht 12,7 mm. Bei einer ideal kreisförmigen Rille lässt sich die Tiefe aus der Kufenbreite",
        no: "Tallet angir en sirkelradius: 1/2 tomme tilsvarer 12,7 mm. For et ideelt sirkelformet spor kan dybden anslås ut fra bredden på skøytejernet",
        da: "Tallet angiver en cirkelradius: 1/2 tomme svarer til 12,7 mm. For en ideel cirkelrund rille kan dybden beregnes ud fra klingens bredde",
        fi: "Luku ilmaisee ympyrän säteen: 1/2 tuumaa on 12,7 mm. Ihanteellisen ympyränmuotoisen uran syvyyttä voidaan arvioida terän leveydestä"
      },
      "This geometry explains why the same labeled ROH can form a slightly different edge angle on blades of different widths. Real sharpening also depends on machine setup, blade alignment and finishing.": {
        sv: "Geometrin förklarar varför samma angivna ROH kan ge en något annorlunda kantvinkel på skenor med olika bredd. Den faktiska slipningen påverkas också av maskininställning, skenans inriktning och efterbehandling.",
        fr: "Cette géométrie explique pourquoi un même ROH indiqué peut produire un angle d’arête légèrement différent sur des lames de largeurs différentes. Le résultat réel dépend aussi du réglage de la machine, de l’alignement et de la finition.",
        de: "Diese Geometrie erklärt, warum derselbe angegebene ROH bei unterschiedlich breiten Kufen einen etwas anderen Kantenwinkel ergeben kann. Das tatsächliche Ergebnis hängt auch von Maschineneinstellung, Ausrichtung und Finish ab.",
        no: "Geometrien forklarer hvorfor samme oppgitte ROH kan gi litt ulik kantvinkel på skøytejern med forskjellig bredde. Den faktiske slipingen påvirkes også av maskininnstilling, innretting og etterbehandling.",
        da: "Geometrien forklarer, hvorfor samme angivne ROH kan give en lidt anden kantvinkel på klinger med forskellig bredde. Det faktiske resultat afhænger også af maskinindstilling, klingens placering og efterbehandling.",
        fi: "Geometria selittää, miksi sama ilmoitettu ROH voi muodostaa hieman erilaisen reunakulman erilevyisiin teriin. Todelliseen teroitukseen vaikuttavat myös koneen säädöt, terän kohdistus ja viimeistely."
      },
      "Compare the methods": { sv: "Jämför metoderna", fr: "Comparer les méthodes", de: "Die Verfahren im Vergleich", no: "Sammenlign metodene", da: "Sammenlign metoderne", fi: "Vertaa menetelmiä" },
      "Traditional hollow, flat-bottom shapes and profiling": { sv: "Traditionell skålradie, flat-bottom-former och profilering", fr: "Creux traditionnel, formes à fond plat et profilage", de: "Traditioneller Hohlschliff, Flat-Bottom-Formen und Profilierung", no: "Tradisjonell uthuling, flat-bottom-former og profilering", da: "Traditionel sliberadius, flat-bottom-former og profilering", fi: "Perinteinen teroitusura, tasapohjaiset muodot ja profilointi" },
      "These terms describe different things. Ask the shop what geometry its machine will put on your specific steel; brand names and numeric settings are not always interchangeable.": {
        sv: "Begreppen beskriver olika saker. Fråga verkstaden vilken geometri maskinen kommer att slipa på just din skena; varumärken och sifferinställningar är inte alltid utbytbara.",
        fr: "Ces termes désignent des choses différentes. Demandez à l’atelier quelle géométrie sa machine appliquera à votre lame ; les marques et réglages chiffrés ne sont pas toujours interchangeables.",
        de: "Diese Begriffe bezeichnen unterschiedliche Dinge. Frage den Fachbetrieb, welche Geometrie die Maschine auf deinen Stahl schleift; Markennamen und Zahlenwerte sind nicht immer austauschbar.",
        no: "Begrepene beskriver ulike ting. Spør verkstedet hvilken geometri maskinen sliper på akkurat ditt stål; merkenavn og tallinnstillinger kan ikke alltid sammenlignes direkte.",
        da: "Begreberne beskriver forskellige ting. Spørg værkstedet, hvilken geometri maskinen sliber på netop dit stål; mærkenavne og talindstillinger kan ikke altid sammenlignes direkte.",
        fi: "Termit kuvaavat eri asioita. Kysy huollosta, millaisen geometrian kone hioo juuri sinun terääsi; tuotemerkit ja numeroasetukset eivät aina vastaa toisiaan."
      },
      "Adjustment": { sv: "Justering", fr: "Réglage", de: "Anpassung", no: "Justering", da: "Justering", fi: "Säätö" },
      "What is shaped": { sv: "Formad del", fr: "Élément façonné", de: "Geformter Bereich", no: "Hva som formes", da: "Hvad der formes", fi: "Muotoiltava kohta" },
      "What it can change": { sv: "Vad det kan påverka", fr: "Effets possibles", de: "Mögliche Auswirkungen", no: "Hva det kan endre", da: "Hvad det kan ændre", fi: "Mihin se voi vaikuttaa" },
      "What to keep in mind": { sv: "Att tänka på", fr: "À retenir", de: "Wichtig zu wissen", no: "Husk", da: "Vær opmærksom på", fi: "Huomioitavaa" },
      "Traditional ROH": { sv: "Traditionell ROH", fr: "ROH traditionnel", de: "Traditioneller ROH", no: "Tradisjonell ROH", da: "Traditionel ROH", fi: "Perinteinen ROH" },
      "Concave groove across the blade": { sv: "Konkavt spår tvärs över skenan", fr: "Rainure concave en travers de la lame", de: "Konkave Rille quer über die Kufe", no: "Konkavt spor på tvers av skøytejernet", da: "Konkav rille på tværs af klingen", fi: "Kovera ura terän poikki" },
      "Edge geometry and the player’s balance of bite and glide": { sv: "Kantgeometrin och spelarens balans mellan grepp och glid", fr: "La géométrie des arêtes et l’équilibre entre accroche et glisse", de: "Kantengeometrie und das Verhältnis von Biss zu Gleiten", no: "Kantgeometrien og spillerens balanse mellom grep og glid", da: "Kantgeometrien og spillerens balance mellem greb og glid", fi: "Reunageometria sekä pidon ja luiston tasapaino" },
      "Smaller radius means a deeper groove; it does not guarantee better turning or speed.": { sv: "Mindre radie ger ett djupare spår, men garanterar inte bättre svängar eller högre fart.", fr: "Un rayon plus petit crée une rainure plus profonde, sans garantir de meilleurs virages ou une vitesse accrue.", de: "Ein kleinerer Radius ergibt eine tiefere Rille, garantiert aber weder bessere Kurven noch mehr Tempo.", no: "Mindre radius gir et dypere spor, men garanterer ikke bedre svinger eller høyere fart.", da: "Mindre radius giver en dybere rille, men garanterer ikke bedre sving eller højere fart.", fi: "Pienempi säde tekee urasta syvemmän, mutta ei takaa parempia käännöksiä tai suurempaa nopeutta." },
      "Flat-bottom / V-style grind": { sv: "Flat-bottom- eller V-slipning", fr: "Affûtage à fond plat ou en V", de: "Flat-Bottom- oder V-Schliff", no: "Flat-bottom- eller V-sliping", da: "Flat-bottom- eller V-slibning", fi: "Tasapohjainen eli V-muotoinen teroitus" },
      "A flatter central land with defined edges; exact shapes vary by system": { sv: "En planare mittdel med tydliga kanter; den exakta formen varierar mellan systemen", fr: "Une zone centrale plus plate avec des arêtes définies ; la forme exacte varie selon le système", de: "Eine flachere Mitte mit ausgeprägten Kanten; die genaue Form hängt vom System ab", no: "En flatere midtdel med tydelige kanter; nøyaktig form varierer mellom systemer", da: "Et fladere midterstykke med tydelige kanter; den præcise form varierer mellem systemer", fi: "Tasaisempi keskiosa ja selkeät reunat; tarkka muoto vaihtelee järjestelmittäin" },
      "A different combination of glide feel and edge engagement": { sv: "En annan kombination av glidkänsla och kantgrepp", fr: "Une autre combinaison de sensation de glisse et d’accroche", de: "Eine andere Kombination aus Gleitgefühl und Kantengriff", no: "En annen kombinasjon av glidefølelse og kantgrep", da: "En anden kombination af glidefølelse og kantgreb", fi: "Erilainen yhdistelmä luiston tuntua ja reunapitoa" },
      "FBV® is a Blackstone trademarked system. Performance language on manufacturer pages is a product claim, not independent proof that it is faster or better for every skater.": { sv: "FBV® är ett varumärkesskyddat system från Blackstone. Tillverkarens prestandapåståenden är produktpåståenden, inte oberoende bevis för att systemet är snabbare eller bättre för alla åkare.", fr: "FBV® est un système de marque déposée de Blackstone. Les affirmations de performance du fabricant sont des arguments commerciaux, pas une preuve indépendante qu’il est plus rapide ou meilleur pour tous.", de: "FBV® ist ein markenrechtlich geschütztes System von Blackstone. Leistungsversprechen des Herstellers sind Produktaussagen und kein unabhängiger Beleg dafür, dass es für alle schneller oder besser ist.", no: "FBV® er et varemerkebeskyttet system fra Blackstone. Produsentens ytelsespåstander er produktpåstander, ikke uavhengig bevis på at det er raskere eller bedre for alle løpere.", da: "FBV® er et varemærkebeskyttet system fra Blackstone. Producentens præstationspåstande er produktudsagn, ikke uafhængigt bevis på, at det er hurtigere eller bedre for alle løbere.", fi: "FBV® on Blackstonen tavaramerkkisuojattu järjestelmä. Valmistajan suorituskykyväitteet ovat tuotemarkkinointia, eivät riippumatonta näyttöä siitä, että järjestelmä olisi nopeampi tai parempi kaikille luistelijoille." },
      "This is a separate operation. It can be changed without choosing a new hollow.": { sv: "Det här är en separat åtgärd. Profilen kan ändras utan att skålradien byts.", fr: "Il s’agit d’une opération distincte. Le profil peut être modifié sans changer le creux.", de: "Dies ist ein separater Vorgang. Das Profil lässt sich ändern, ohne den Hohlschliff zu wechseln.", no: "Dette er en separat operasjon. Profilen kan endres uten å velge en ny uthuling.", da: "Dette er en separat proces. Profilen kan ændres uden at vælge en ny sliberadius.", fi: "Kyse on erillisestä toimenpiteestä. Profiilia voi muuttaa vaihtamatta teroitusuraa." },
      "A different grind may feel unfamiliar even when it is technically even. Change one setup variable at a time and allow repeated sessions before judging it.": {
        sv: "En annan slipning kan kännas ovan även om den är tekniskt jämn. Ändra en sak i taget och prova vid flera tillfällen innan du bedömer resultatet.",
        fr: "Un autre affûtage peut sembler inhabituel même s’il est régulier. Ne changez qu’un paramètre à la fois et faites plusieurs séances avant de juger.",
        de: "Ein anderer Schliff kann ungewohnt wirken, auch wenn er technisch gleichmäßig ist. Ändere jeweils nur eine Einstellung und beurteile sie erst nach mehreren Einheiten.",
        no: "En annen sliping kan føles uvant selv om den er jevn. Endre én innstilling om gangen og prøv flere økter før du vurderer resultatet.",
        da: "En anden slibning kan føles uvant, selvom den er jævn. Ændr én indstilling ad gangen, og prøv flere træninger, før du vurderer resultatet.",
        fi: "Toisenlainen teroitus voi tuntua vieraalta, vaikka se olisi teknisesti tasainen. Muuta vain yhtä asetusta kerrallaan ja kokeile useilla luistelukerroilla ennen arviota."
      },
      "A short history": { sv: "En kort historik", fr: "Bref historique", de: "Ein kurzer geschichtlicher Überblick", no: "Kort historikk", da: "Kort historik", fi: "Lyhyt historia" },
      "From grindstone to measured machine sharpening": { sv: "Från slipsten till maskinslipning med måttkontroll", fr: "De la meule aux machines de précision", de: "Vom Schleifstein zum präzisen Maschinenschliff", no: "Fra slipestein til målt maskinsliping", da: "Fra slibesten til målt maskinslibning", fi: "Hiomakivestä mitattuun koneteroitukseen" },
      "The exact inventor and date of hollow grinding for skates are not firmly established in the sources available here. A documented 1852 skating text already advises grinding a blade so its underside has a slight concavity, an early written example rather than proof of when the practice began.": {
        sv: "De källor som finns här fastställer inte vem som uppfann skålradieslipning för skridskor eller när. En skridskotext från 1852 rekommenderar redan att slipa skenans undersida lätt konkav. Det är ett tidigt skriftligt belägg, inte bevis för när metoden började användas.",
        fr: "Les sources disponibles ici n’établissent ni l’inventeur ni la date d’apparition de l’affûtage creux des patins. Un texte sur le patinage publié en 1852 conseille déjà de meuler légèrement le dessous de la lame en creux. C’est un exemple écrit ancien, pas la preuve de l’origine de la pratique.",
        de: "Die hier verfügbaren Quellen belegen weder, wer den Hohlschliff für Schlittschuhe erfand, noch wann. Ein Text über das Schlittschuhlaufen aus dem Jahr 1852 empfiehlt bereits, die Kufenunterseite leicht konkav zu schleifen. Das ist ein früher schriftlicher Beleg, aber kein Nachweis für den Beginn der Praxis.",
        no: "Kildene her fastslår ikke hvem som fant opp uthuling av skøyter eller når. En skøytetekst fra 1852 anbefaler allerede å slipe undersiden av skøytejernet svakt konkav. Det er et tidlig skriftlig eksempel, ikke bevis på når metoden begynte.",
        da: "Kilderne her fastslår ikke, hvem der opfandt hulslibning af skøjter, eller hvornår. En tekst om skøjteløb fra 1852 anbefaler allerede at slibe klingens underside let konkav. Det er et tidligt skriftligt eksempel, ikke et bevis på, hvornår praksissen begyndte.",
        fi: "Käytettävissä olevat lähteet eivät vahvista, kuka keksi luistinten koveran teroituksen tai milloin. Vuodelta 1852 peräisin oleva luisteluteksti neuvoo jo hiomaan terän alapinnan hieman koveraksi. Se on varhainen kirjallinen esimerkki, ei todiste menetelmän alkuperästä."
      },
      "As powered grinding wheels and blade-holding fixtures became available, shops could reproduce a chosen hollow more consistently than hand grinding alone. Modern machines add alignment checks and repeatable wheel shapes; newer flat-bottom systems offer alternative cross-sections. The core job remains the same: restore sound edges while preserving the blade’s intended geometry.": {
        sv: "När motordrivna slipskivor och fixturer för skenor blev tillgängliga kunde verkstäder återskapa en vald skålradie jämnare än med enbart handslipning. Moderna maskiner underlättar kontroll av inriktning och upprepbara hjulformer; nyare flat-bottom-system erbjuder andra tvärsnitt. Grunduppgiften är densamma: återställa fungerande kanter och bevara skenans avsedda geometri.",
        fr: "Avec l’apparition des meules motorisées et des dispositifs de maintien des lames, les ateliers ont pu reproduire un creux choisi plus régulièrement qu’à la main. Les machines modernes facilitent l’alignement et la répétabilité ; les systèmes à fond plat proposent d’autres sections. L’objectif reste de rétablir des arêtes correctes en préservant la géométrie prévue de la lame.",
        de: "Mit motorisierten Schleifscheiben und Halterungen ließen sich gewählte Hohlschliffe gleichmäßiger reproduzieren als allein von Hand. Moderne Maschinen erleichtern die Ausrichtung und wiederholbare Schleifformen; neuere Flat-Bottom-Systeme bieten andere Querschnitte. Die Aufgabe bleibt: funktionsfähige Kanten wiederherstellen und die vorgesehene Kufengeometrie erhalten.",
        no: "Da motordrevne slipeskiver og holdere for skøytejern kom i bruk, kunne verksteder gjenskape en valgt uthuling jevnere enn med håndsliping alene. Moderne maskiner gjør innretting og gjentakbare hjulformer enklere; nyere flat-bottom-systemer tilbyr andre tverrsnitt. Hovedoppgaven er fortsatt å gjenopprette gode kanter og bevare stålets tiltenkte geometri.",
        da: "Da motordrevne slibeskiver og klingeholdere blev tilgængelige, kunne værksteder gentage en valgt sliberadius mere ensartet end ved håndslibning alene. Moderne maskiner letter kontrollen af centrering og gentagelige hjulformer; nyere flat-bottom-systemer giver andre tværsnit. Opgaven er stadig at genskabe gode kanter og bevare klingens tilsigtede geometri.",
        fi: "Kun moottorikäyttöiset hiomalaikat ja teränpitimet yleistyivät, halutun uran pystyi toistamaan tasaisemmin kuin pelkällä käsinhionnalla. Nykyaikaiset koneet helpottavat kohdistusta ja saman hiontamuodon toistamista; uudemmat tasapohjaiset järjestelmät tarjoavat erilaisia poikkileikkauksia. Perustehtävä on yhä reunojen kunnostaminen ja terän tarkoitetun geometrian säilyttäminen."
      },
      "What research can tell us": { sv: "Vad forskningen kan säga", fr: "Ce que la recherche peut nous apprendre", de: "Was die Forschung aussagt", no: "Hva forskningen kan fortelle", da: "Hvad forskningen kan fortælle", fi: "Mitä tutkimus voi kertoa" },
      "Grip, glide and the limits of the evidence": { sv: "Grepp, glid och forskningens begränsningar", fr: "Accroche, glisse et limites des données", de: "Grip, Gleiten und Grenzen der Belege", no: "Grep, glid og grensene for kunnskapsgrunnlaget", da: "Greb, glid og evidensens begrænsninger", fi: "Pito, luisto ja näytön rajat" },
      "A deeper hollow creates more pronounced edges and tends to increase blade–ice friction in controlled measurements. That can feel like more bite, but friction is only one part of skating: technique, blade angle, loading, ice surface and the skater’s adaptation also matter. The physics of skate–ice friction is still an active research topic; a simple “pressure melts the ice” explanation is incomplete.": {
        sv: "Ett djupare spår ger tydligare kanter och tenderar att öka friktionen mellan skena och is i kontrollerade mätningar. Det kan kännas som mer bett, men friktion är bara en del av skridskoåkning: teknik, skenvinkel, belastning, isyta och åkarens anpassning spelar också in. Fysiken bakom friktionen mellan skridsko och is undersöks fortfarande; den förenklade förklaringen att tryck smälter isen är ofullständig.",
        fr: "Un creux plus profond forme des arêtes plus marquées et tend à augmenter le frottement lame-glace dans des mesures contrôlées. La sensation peut être plus mordante, mais le frottement n’est qu’un facteur : technique, angle de la lame, charge, surface de la glace et adaptation du patineur comptent aussi. La physique de ce frottement reste étudiée ; l’explication simplifiée par la fusion sous pression est incomplète.",
        de: "Ein tieferer Hohlschliff erzeugt ausgeprägtere Kanten und erhöht bei kontrollierten Messungen tendenziell die Reibung zwischen Kufe und Eis. Das kann sich bissiger anfühlen, doch Reibung ist nur ein Teil des Laufens: Technik, Kufenwinkel, Belastung, Eisfläche und Anpassung des Läufers spielen ebenfalls eine Rolle. Die Physik der Reibung zwischen Kufe und Eis wird weiter erforscht; die einfache Erklärung, Druck lasse Eis schmelzen, ist unvollständig.",
        no: "En dypere uthuling gir tydeligere kanter og har en tendens til å øke friksjonen mellom skøytejern og is i kontrollerte målinger. Det kan kjennes som mer grep, men friksjon er bare én del av skøyteløping: teknikk, vinkel på skøytejernet, belastning, isflate og tilpasning spiller også inn. Fysikken bak friksjonen mellom skøyte og is forskes det fortsatt på; den enkle forklaringen om at trykk smelter isen er ufullstendig.",
        da: "En dybere rille giver tydeligere kanter og øger typisk friktionen mellem klinge og is ved kontrollerede målinger. Det kan føles som mere bid, men friktion er kun én del af skøjteløb: teknik, klingevinkel, belastning, isoverflade og tilvænning spiller også ind. Fysikken bag friktionen undersøges stadig; den enkle forklaring om, at tryk smelter isen, er ufuldstændig.",
        fi: "Syvempi ura muodostaa terävämmät reunat ja yleensä lisää terän ja jään välistä kitkaa kontrolloiduissa mittauksissa. Tuntuma voi olla pitävämpi, mutta kitka on vain yksi luisteluun vaikuttava tekijä: myös tekniikka, terän kulma, kuormitus, jääpinta ja luistelijan sopeutuminen vaikuttavat. Luistimen ja jään välisen kitkan fysiikkaa tutkitaan yhä; yksinkertainen selitys paineen sulattamasta jäästä on puutteellinen."
      },
      "In a 2010 study, 15 volunteers completed an agility course on three hollow radii. The smallest tested radius (3.18 mm) slowed group performance by about 1.7%; between 9.53 and 22.23 mm, group run times did not differ significantly, and individual responses varied. This was a small study using one test, so it cannot identify a best hollow for every player or predict game performance.": {
        sv: "I en studie från 2010 genomförde 15 försökspersoner en agilitybana med tre skålradier. Den minsta testade radien (3,18 mm) försämrade gruppens resultat med cirka 1,7 procent. Mellan 9,53 och 22,23 mm skilde sig gruppens tider inte signifikant, och individernas resultat varierade. Studien var liten och använde ett test; den kan därför inte fastställa en optimal skålradie för alla eller förutsäga matchprestation.",
        fr: "Dans une étude de 2010, 15 volontaires ont réalisé un parcours d’agilité avec trois rayons de creux. Le plus petit rayon testé (3,18 mm) a ralenti le groupe d’environ 1,7 %. Entre 9,53 et 22,23 mm, les temps du groupe ne différaient pas de manière significative et les réponses individuelles variaient. Cette petite étude portant sur un seul test ne permet pas de désigner le meilleur creux pour tous ni de prédire les performances en match.",
        de: "In einer Studie von 2010 absolvierten 15 Freiwillige einen Agility-Parcours mit drei Hohlschliffen. Der kleinste getestete Radius (3,18 mm) verlangsamte die Gruppe um etwa 1,7 Prozent. Zwischen 9,53 und 22,23 mm unterschieden sich die Gruppenzeiten nicht signifikant; die individuellen Reaktionen variierten. Die kleine Studie nutzte nur einen Test und kann weder den besten Hohlschliff für alle bestimmen noch die Spielleistung vorhersagen.",
        no: "I en studie fra 2010 gjennomførte 15 frivillige en agilityløype med tre uthulingsradier. Den minste testede radiusen (3,18 mm) gjorde gruppens prestasjon omtrent 1,7 prosent langsommere. Mellom 9,53 og 22,23 mm var det ingen signifikant forskjell i gruppens tider, og individuelle resultater varierte. Studien var liten og brukte én test; den kan derfor ikke fastslå en best radius for alle eller forutsi kampresultater.",
        da: "I et studie fra 2010 gennemførte 15 frivillige en agilitybane med tre sliberadier. Den mindste testede radius (3,18 mm) gjorde gruppens præstation cirka 1,7 procent langsommere. Mellem 9,53 og 22,23 mm var gruppens tider ikke signifikant forskellige, og de individuelle reaktioner varierede. Det var et lille studie med én test, så det kan hverken fastslå den bedste radius for alle eller forudsige præstation i kamp.",
        fi: "Vuoden 2010 tutkimuksessa 15 vapaaehtoista suoritti ketteryysradan kolmella eri teroitussäteellä. Pienin testattu säde (3,18 mm) hidasti ryhmän suoritusta noin 1,7 %. Sädealueella 9,53–22,23 mm ryhmän ajoissa ei ollut merkitsevää eroa, ja yksilölliset tulokset vaihtelivat. Tutkimus oli pieni ja sisälsi vain yhden testin, joten se ei määritä kaikille parasta uraa eikä ennusta pelisuoritusta."
      },
      "Practical takeaway: use common hollow charts as starting points, not prescriptions. A controlled personal comparison is more informative than copying a pro, a teammate or a single formula.": {
        sv: "Praktisk slutsats: använd vanliga tabeller som startpunkter, inte som ordinationer. En kontrollerad jämförelse av dina egna inställningar säger mer än att kopiera ett proffs, en lagkamrat eller en enda formel.",
        fr: "En pratique : utilisez les tableaux courants comme points de départ, pas comme prescriptions. Une comparaison personnelle menée de façon contrôlée est plus utile que de copier un professionnel, un coéquipier ou une formule unique.",
        de: "Für die Praxis: Nutze gängige Tabellen als Ausgangspunkt, nicht als Vorschrift. Ein kontrollierter persönlicher Vergleich ist aussagekräftiger, als einen Profi, Mitspieler oder eine einzelne Formel zu kopieren.",
        no: "Praktisk råd: Bruk vanlige tabeller som utgangspunkt, ikke som fasit. En kontrollert sammenligning av egne oppsett gir mer informasjon enn å kopiere en proff, lagkamerat eller én formel.",
        da: "Praktisk konklusion: Brug almindelige tabeller som udgangspunkt, ikke som forskrift. En kontrolleret personlig sammenligning er mere informativ end at kopiere en professionel, holdkammerat eller enkelt formel.",
        fi: "Käytännön johtopäätös: käytä yleisiä taulukoita lähtökohtina, älä määräyksinä. Hallittu henkilökohtainen vertailu kertoo enemmän kuin ammattilaisen, joukkuetoverin tai yhden kaavan kopioiminen."
      },
      "For advanced players and coaches": { sv: "För avancerade spelare och tränare", fr: "Pour les joueurs avancés et les entraîneurs", de: "Für fortgeschrittene Spieler und Trainer", no: "For viderekomne spillere og trenere", da: "For øvede spillere og trænere", fi: "Edistyneille pelaajille ja valmentajille" },
      "How to evaluate a sharpening change": { sv: "Så utvärderar du en ändrad slipning", fr: "Comment évaluer un changement d’affûtage", de: "So bewertest du eine Schliffänderung", no: "Slik vurderer du en endring i slipingen", da: "Sådan vurderer du en ændring i slibningen", fi: "Näin arvioit teroituksen muutosta" },
      "Record the baseline:": { sv: "Dokumentera utgångsläget:", fr: "Notez le réglage de départ :", de: "Ausgangslage festhalten:", no: "Noter utgangspunktet:", da: "Notér udgangspunktet:", fi: "Kirjaa lähtötilanne:" },
      "write down the requested ROH or grind, steel and profile, sharpening date, rink and the problem you want to address.": { sv: "anteckna angiven ROH eller slipform, skena och profil, datum, rink och vilket problem du vill undersöka.", fr: "notez le ROH ou le type d’affûtage demandé, la lame et son profil, la date, la patinoire et le problème à résoudre.", de: "notiere den gewünschten ROH oder Schliff, Stahl und Profil, Datum, Eisbahn und das Problem, das du untersuchen willst.", no: "skriv ned ønsket ROH eller slipetype, stål og profil, dato, rink og problemet du vil undersøke.", da: "skriv den ønskede ROH eller slibning, stål og profil, dato, skøjtehal og problemet, du vil undersøge, ned.", fi: "kirjaa pyydetty ROH tai teroitusmuoto, terä ja profiili, päivämäärä, jäähalli ja ongelma, jota haluat selvittää." },
      "Ask for quality checks:": { sv: "Be om kvalitetskontroll:", fr: "Demandez un contrôle qualité :", de: "Qualitätskontrolle erfragen:", no: "Be om kvalitetskontroll:", da: "Bed om kvalitetskontrol:", fi: "Pyydä laadun tarkistusta:" },
      "confirm the hollow is centered, both edges are level, and the burr has been removed. An edge checker is safer and more informative than running a bare finger along a blade.": { sv: "be dem kontrollera att spåret är centrerat, kanterna jämnhöga och graden borttagen. En kantmätare är säkrare och mer informativ än att dra ett oskyddat finger längs skenan.", fr: "faites vérifier que le creux est centré, que les deux arêtes sont de même hauteur et que le morfil a été retiré. Un outil de contrôle est plus sûr et plus utile que de passer un doigt nu le long de la lame.", de: "lass prüfen, ob der Hohlschliff mittig, beide Kanten gleich hoch und der Grat entfernt ist. Ein Kantenprüfer ist sicherer und aussagekräftiger, als mit einem bloßen Finger über die Kufe zu fahren.", no: "be om kontroll av at sporet er sentrert, kantene like høye og graden fjernet. En kantmåler er tryggere og mer informativ enn å føre en bar finger langs stålet.", da: "bed om at få kontrolleret, at rillen er centreret, kanterne lige høje, og graten fjernet. En kantmåler er sikrere og mere informativ end at føre en bar finger langs klingen.", fi: "pyydä tarkistamaan, että ura on keskellä, reunat samalla korkeudella ja purse poistettu. Reunamittari on turvallisempi ja informatiivisempi kuin paljaan sormen vetäminen terää pitkin." },
      "Change one thing:": { sv: "Ändra en sak:", fr: "Ne changez qu’un élément :", de: "Nur eine Sache ändern:", no: "Endre én ting:", da: "Ændr én ting:", fi: "Muuta yhtä asiaa:" },
      "keep the profile, steel and other setup choices the same while comparing hollows. Test controlled stops, both inside and outside edges, turns in each direction and straight-line glide.": { sv: "behåll profil, skenor och andra inställningar när du jämför skålradier. Prova kontrollerade stopp, inner- och ytterkant, svängar åt båda håll och glid rakt fram.", fr: "gardez le profil, la lame et les autres réglages identiques lors de la comparaison. Testez des arrêts contrôlés, les carres intérieures et extérieures, des virages dans les deux sens et la glisse en ligne droite.", de: "Behalte beim Vergleich Hohlschliff, Stahl, Profil und andere Einstellungen bei. Teste kontrollierte Stopps, Innen- und Außenkanten, Kurven in beide Richtungen und gerades Gleiten.", no: "hold profil, stål og andre innstillinger uendret når du sammenligner uthulinger. Test kontrollerte stopp, både innvendig og utvendig kant, svinger begge veier og glid rett fram.", da: "behold profil, stål og andre indstillinger uændrede, når du sammenligner sliberadier. Test kontrollerede stop, både inder- og yderkant, sving i begge retninger og glid ligeud.", fi: "pidä profiili, terät ja muut asetukset samoina uria vertaillessasi. Testaa hallittuja pysähdyksiä, sisä- ja ulkoreunaa, käännöksiä molempiin suuntiin ja suoraan liukumista." },
      "Repeat before deciding:": { sv: "Upprepa innan du bestämmer dig:", fr: "Répétez avant de décider :", de: "Vor der Entscheidung wiederholen:", no: "Gjenta før du bestemmer deg:", da: "Gentag, før du beslutter dig:", fi: "Toista ennen päätöstä:" },
      "compare more than one session and note ice conditions. A single practice or one unusual sheet of ice can mislead.": { sv: "jämför mer än ett pass och anteckna isförhållandena. Ett enstaka träningspass eller ovanlig is kan ge en missvisande bild.", fr: "comparez plusieurs séances et notez l’état de la glace. Un seul entraînement ou une glace inhabituelle peut induire en erreur.", de: "vergleiche mehrere Einheiten und notiere die Eisbedingungen. Ein einzelnes Training oder ungewöhnliches Eis kann täuschen.", no: "sammenlign flere økter og noter isforholdene. Én trening eller uvanlig is kan gi et misvisende inntrykk.", da: "sammenlign flere træninger, og notér isforholdene. En enkelt træning eller usædvanlig is kan give et misvisende indtryk.", fi: "vertaa useampaa harjoituskertaa ja kirjaa jääolosuhteet. Yksi harjoitus tai poikkeuksellinen jää voi johtaa harhaan." },
      "Teams may use athlete-specific setups, but there is no public universal NHL or SHL hollow standard. Copying a professional setting without matching the skater, blade and ice is not evidence-based fitting.": { sv: "Lag kan använda individuellt anpassade inställningar, men det finns ingen offentligt känd universell NHL- eller SHL-standard för skålradie. Att kopiera ett proffs inställning utan att matcha åkare, skena och is är inte evidensbaserad utprovning.", fr: "Les équipes peuvent avoir des réglages propres aux joueurs, mais aucune norme universelle publique de ROH en NHL ou en SHL n’est établie. Copier le réglage d’un professionnel sans tenir compte du patineur, de la lame et de la glace n’est pas une adaptation fondée sur des preuves.", de: "Teams können individuelle Einstellungen verwenden, doch ein öffentlich bekannter, universeller NHL- oder SHL-Standard für den Hohlschliff ist nicht belegt. Eine Profi-Einstellung ohne Abgleich von Läufer, Kufe und Eis zu kopieren, ist keine evidenzbasierte Anpassung.", no: "Lag kan bruke individuelle oppsett, men det finnes ingen offentlig universell NHL- eller SHL-standard for uthuling. Å kopiere en proffs innstilling uten å ta hensyn til løperen, skøytejernet og isen er ikke evidensbasert tilpasning.", da: "Hold kan bruge individuelle indstillinger, men der findes ingen offentlig universel NHL- eller SHL-standard for sliberadius. At kopiere en professionels indstilling uden at matche løber, klinge og is er ikke evidensbaseret tilpasning.", fi: "Joukkueilla voi olla pelaajakohtaisia asetuksia, mutta yleisesti tunnettua NHL:n tai SHL:n universaalia teroitusurastandardia ei ole. Ammattilaisen asetuksen kopioiminen huomioimatta luistelijaa, terää ja jäätä ei ole näyttöön perustuvaa sovittamista." },
      "Inspection and care": { sv: "Kontroll och skötsel", fr: "Inspection et entretien", de: "Kontrolle und Pflege", no: "Kontroll og vedlikehold", da: "Kontrol og pleje", fi: "Tarkistus ja huolto" },
      "When to sharpen—and how to check safely": { sv: "När ska du slipa – och hur kontrollerar du säkert?", fr: "Quand affûter et comment vérifier sans risque ?", de: "Wann schleifen und wie sicher prüfen?", no: "Når bør du slipe – og hvordan kontrollere trygt?", da: "Hvornår skal du slibe, og hvordan kontrollerer du sikkert?", fi: "Milloin teroittaa ja miten tarkistaa turvallisesti?" },
      "There is no reliable schedule that fits every skater. Sharpen when edges are damaged or performance has changed, and base the interval on ice time, steel, surface conditions and preference rather than a fixed number of hours.": { sv: "Det finns inget tillförlitligt schema som passar alla. Slipa när kanterna är skadade eller åkningen förändrats. Anpassa intervallet efter istid, skenor, isförhållanden och preferens i stället för ett fast antal timmar.", fr: "Il n’existe pas de calendrier fiable adapté à tous. Faites affûter les lames lorsque les arêtes sont endommagées ou que les sensations changent ; tenez compte du temps de glace, de l’acier, de la surface et de vos préférences plutôt que d’un nombre d’heures fixe.", de: "Es gibt keinen verlässlichen Zeitplan für alle. Lass schleifen, wenn Kanten beschädigt sind oder sich das Laufgefühl verändert hat. Orientiere dich an Eiszeit, Stahl, Eisbedingungen und Vorlieben statt an einer festen Stundenzahl.", no: "Det finnes ingen fast plan som passer alle. Slip når kantene er skadet eller skøytefølelsen har endret seg. Tilpass intervallet etter istid, stål, isforhold og preferanse i stedet for et bestemt antall timer.", da: "Der findes ingen fast plan, der passer alle. Slib, når kanterne er beskadigede, eller følelsen har ændret sig. Tilpas intervallet efter istid, stål, isforhold og præference i stedet for et bestemt antal timer.", fi: "Kaikille sopivaa luotettavaa aikataulua ei ole. Teroita, kun reunat vaurioituvat tai luistelutuntuma muuttuu. Määritä väli jääajan, terän, jääolosuhteiden ja mieltymysten mukaan, älä kiinteän tuntimäärän perusteella." },
      "Look for visible nicks, flattened or rolled edges, and rust after drying.": { sv: "Leta efter synliga hack, tillplattade eller rundade kanter och rost efter torkning.", fr: "Repérez les entailles, les arêtes aplaties ou arrondies et la rouille après séchage.", de: "Achte nach dem Trocknen auf sichtbare Kerben, abgeflachte oder umgelegte Kanten und Rost.", no: "Se etter synlige hakk, flate eller avrundede kanter og rust etter tørking.", da: "Se efter synlige hakker, flade eller afrundede kanter og rust efter tørring.", fi: "Tarkista kuivauksen jälkeen näkyvät lovet, litistyneet tai pyöristyneet reunat ja ruoste." },
      "If turns or stops suddenly feel inconsistent, ask a sharpener to check edge level and the hollow before changing to a different radius.": { sv: "Om svängar eller stopp plötsligt känns ojämna, be sliparen kontrollera kantnivå och spår innan du byter radie.", fr: "Si les virages ou les arrêts deviennent soudainement irréguliers, demandez à l’affûteur de vérifier le niveau des arêtes et le creux avant de changer de rayon.", de: "Fühlen sich Kurven oder Stopps plötzlich ungleichmäßig an, lass Kantenhöhe und Hohlschliff prüfen, bevor du den Radius wechselst.", no: "Hvis svinger eller stopp plutselig føles ujevne, be sliperen kontrollere kantnivå og uthuling før du bytter radius.", da: "Hvis sving eller stop pludselig føles ujævne, så bed sliberen kontrollere kantniveau og sliberadius, før du ændrer radius.", fi: "Jos käännökset tai pysähdykset tuntuvat äkisti epätasaisilta, pyydä tarkistamaan reunojen tasaisuus ja ura ennen säteen vaihtamista." },
      "Use a purpose-made edge checker or ask the shop to inspect the steel. Do not slide a bare finger along an edge; freshly sharpened steel can cut.": { sv: "Använd en särskild kantmätare eller be verkstaden kontrollera skenan. Dra inte ett oskyddat finger längs kanten; nyslipat stål kan skära.", fr: "Utilisez un outil de contrôle des arêtes ou demandez à l’atelier d’inspecter la lame. Ne faites pas glisser un doigt nu le long d’une arête : l’acier fraîchement affûté peut couper.", de: "Verwende einen Kantenprüfer oder bitte den Fachbetrieb um eine Kontrolle. Fahre nicht mit einem bloßen Finger an der Kante entlang; frisch geschliffener Stahl kann schneiden.", no: "Bruk en egen kantmåler eller be verkstedet kontrollere stålet. Ikke før en bar finger langs kanten; nyslipt stål kan skjære.", da: "Brug en kantmåler, eller bed værkstedet kontrollere stålet. Før ikke en bar finger langs kanten; nyslebet stål kan skære.", fi: "Käytä reunamittaria tai pyydä huoltoa tarkistamaan terä. Älä vedä paljasta sormea reunaa pitkin; juuri teroitettu teräs voi viiltää." },
      "Dry the blade after skating and use rigid guards only off the ice. Soft soakers are for storage, not walking.": { sv: "Torka skenan efter åkning och använd hårda skydd endast utanför isen. Mjuka skydd används vid förvaring, inte när du går.", fr: "Séchez la lame après le patinage et n’utilisez des protège-lames rigides qu’en dehors de la glace. Les protège-lames souples servent au rangement, pas à la marche.", de: "Trockne die Kufe nach dem Eislaufen und trage harte Schoner nur außerhalb des Eises. Weiche Überzüge dienen der Aufbewahrung, nicht zum Gehen.", no: "Tørk skøytejernet etter økten, og bruk harde skøytebeskyttere bare utenfor isen. Myke trekk er til oppbevaring, ikke til å gå med.", da: "Tør klingen efter skøjteløb, og brug hårde skøjtebeskyttere kun uden for isen. Bløde overtræk er til opbevaring, ikke til at gå i.", fi: "Kuivaa terä luistelun jälkeen ja käytä kovia teräsuojia vain jään ulkopuolella. Pehmeät suojat ovat säilytystä, eivät kävelyä varten." },
      "Every sharpening removes a small amount of steel. Avoid unnecessary full grinds; ask the sharpener whether a light touch-up can restore the edges and whether the steel still has enough height for future sharpening.": { sv: "Varje slipning tar bort lite stål. Undvik onödiga omslipningar; fråga sliparen om en lätt uppfräschning räcker och om skenan har tillräcklig höjd kvar för framtida slipning.", fr: "Chaque affûtage enlève un peu d’acier. Évitez les réaffûtages complets inutiles ; demandez si une retouche légère suffit et s’il reste assez de hauteur de lame pour les prochains affûtages.", de: "Bei jedem Schleifen wird etwas Stahl abgetragen. Vermeide unnötige Komplettschliffe; frage, ob ein leichtes Nachschärfen genügt und noch genug Stahlhöhe für künftige Schliffe vorhanden ist.", no: "Hver sliping fjerner litt stål. Unngå unødvendig fullsliping; spør om en lett oppfriskning er nok, og om stålet fortsatt har høyde nok til framtidige slipinger.", da: "Hver slibning fjerner lidt stål. Undgå unødvendige fulde slibninger; spørg, om en let opfriskning er nok, og om der stadig er stålhøjde nok til fremtidige slibninger.", fi: "Jokainen teroitus poistaa hieman terästä. Vältä tarpeettomia kokonaishiontoja; kysy, riittääkö kevyt teroitus ja onko terää jäljellä tulevia teroituksia varten." },
      "Is hollow radius the same as hollow depth?": { sv: "Är skålradie samma sak som spårdjup?", fr: "Le rayon de creux est-il la profondeur de la rainure ?", de: "Ist der Hohlschliff-Radius dasselbe wie die Rillentiefe?", no: "Er uthulingsradius det samme som spordybde?", da: "Er sliberadius det samme som rilledybde?", fi: "Tarkoittaako teroitussäde samaa kuin urasyvyys?" },
      "No. The ROH number is the radius of the circle that shapes the crosswise groove. A smaller radius makes a deeper groove, but actual depth also depends on blade width.": { sv: "Nej. ROH-talet anger radien på cirkeln som formar spåret tvärs över skenan. En mindre radie ger ett djupare spår, men det faktiska djupet beror också på skenans bredd.", fr: "Non. La valeur ROH indique le rayon du cercle qui forme la rainure en travers de la lame. Un rayon plus petit crée une rainure plus profonde, mais la profondeur réelle dépend aussi de la largeur de la lame.", de: "Nein. Der ROH-Wert bezeichnet den Radius des Kreises, der die Querrille formt. Ein kleinerer Radius ergibt eine tiefere Rille, doch die tatsächliche Tiefe hängt auch von der Kufenbreite ab.", no: "Nei. ROH-tallet angir radiusen på sirkelen som former sporet på tvers av skøytejernet. Mindre radius gir dypere spor, men den faktiske dybden avhenger også av bredden på stålet.", da: "Nej. ROH-tallet angiver radius på den cirkel, der former rillen på tværs af klingen. En mindre radius giver en dybere rille, men den faktiske dybde afhænger også af klingens bredde.", fi: "Ei. ROH-luku ilmaisee poikittaisen uran muotoilevan ympyrän säteen. Pienempi säde tekee urasta syvemmän, mutta todelliseen syvyyteen vaikuttaa myös terän leveys." },
      "Is skate profiling the same as sharpening?": { sv: "Är skridskoprofilering samma sak som slipning?", fr: "Le profilage des patins est-il la même chose que l’affûtage ?", de: "Ist Schlittschuhprofilierung dasselbe wie Schleifen?", no: "Er skøyteprofilering det samme som sliping?", da: "Er skøjteprofilering det samme som slibning?", fi: "Onko luistinten profilointi sama asia kuin teroitus?" },
      "No. Sharpening sets the crosswise hollow and edges. Profiling shapes the blade’s rocker along its length. They are separate adjustments; see the ": { sv: "Nej. Slipning formar spåret och kanterna tvärs över skenan. Profilering formar skenans rocker längs hela längden. Det är separata inställningar; läs ", fr: "Non. L’affûtage forme le creux et les arêtes en travers de la lame. Le profilage façonne son rocker sur la longueur. Ce sont deux réglages distincts ; consultez le ", de: "Nein. Beim Schleifen werden die Querrille und Kanten geformt. Die Profilierung formt den Rocker längs der Kufe. Es sind getrennte Einstellungen; lies den ", no: "Nei. Sliping former uthulingen og kantene på tvers av skøytejernet. Profilering former skøytejernets rocker langs lengden. Dette er separate justeringer; se ", da: "Nej. Slibning former rillen og kanterne på tværs af klingen. Profilering former klingens rocker på langs. Det er separate indstillinger; se ", fi: "Ei. Teroitus muotoilee poikittaisen uran ja reunat. Profilointi muotoilee terän pituussuuntaista rocker-kaarta. Ne ovat eri säätöjä; katso " },
      "No. Sharpening sets the crosswise hollow and edges. Profiling shapes the blade’s rocker along its length. They are separate adjustments; see the": { sv: "Nej. Slipning formar spåret och kanterna tvärs över skenan. Profilering formar skenans rocker längs hela längden. Det är separata inställningar; läs", fr: "Non. L’affûtage forme le creux et les arêtes en travers de la lame. Le profilage façonne son rocker sur la longueur. Ce sont deux réglages distincts ; consultez le", de: "Nein. Beim Schleifen werden die Querrille und Kanten geformt. Die Profilierung formt den Rocker längs der Kufe. Es sind getrennte Einstellungen; lies den", no: "Nei. Sliping former uthulingen og kantene på tvers av skøytejernet. Profilering former skøytejernets rocker langs lengden. Dette er separate justeringer; se", da: "Nej. Slibning former rillen og kanterne på tværs af klingen. Profilering former klingens rocker på langs. Det er separate indstillinger; se", fi: "Ei. Teroitus muotoilee poikittaisen uran ja reunat. Profilointi muotoilee terän pituussuuntaista rocker-kaarta. Ne ovat eri säätöjä; katso" },
      "profiling guide": { sv: "profileringguiden", fr: "guide de profilage", de: "Profilierungsratgeber", no: "profileringguiden", da: "profileringguiden", fi: "profilointiopas" },
      "How can I tell if my edges are uneven?": { sv: "Hur märker jag om kanterna är ojämna?", fr: "Comment savoir si mes arêtes sont inégales ?", de: "Woran erkenne ich ungleiche Kanten?", no: "Hvordan ser jeg om kantene er ujevne?", da: "Hvordan kan jeg se, om kanterne er ujævne?", fi: "Mistä huomaan, ovatko reunat erikorkuiset?" },
      "Ask a qualified sharpener to check edge height with an edge checker. Do not run a bare finger along the blade. A centered hollow and two level edges are quality checks separate from choosing a hollow radius.": { sv: "Be en kunnig slipare kontrollera kanthöjden med en kantmätare. Dra inte ett oskyddat finger längs skenan. Centrerat spår och jämnhöga kanter är kvalitetskontroller som är skilda från valet av skålradie.", fr: "Demandez à un affûteur qualifié de contrôler la hauteur des arêtes avec un outil adapté. Ne passez pas un doigt nu le long de la lame. Le centrage du creux et le niveau des arêtes sont des contrôles distincts du choix du rayon.", de: "Bitte eine qualifizierte Fachkraft, die Kantenhöhe mit einem Prüfgerät zu kontrollieren. Fahre nicht mit bloßem Finger an der Kufe entlang. Mittiger Hohlschliff und gleich hohe Kanten sind Qualitätsprüfungen, die unabhängig von der Wahl des Radius sind.", no: "Be en kvalifisert sliper kontrollere kanthøyden med en kantmåler. Ikke før en bar finger langs skøytejernet. Sentrert spor og jevne kanter er kvalitetskontroller som kommer i tillegg til valg av uthulingsradius.", da: "Bed en kvalificeret sliber kontrollere kanthøjden med en kantmåler. Før ikke en bar finger langs klingen. Centreret rille og lige høje kanter er kvalitetskontroller, der er separate fra valget af sliberadius.", fi: "Pyydä pätevää teroittajaa tarkistamaan reunojen korkeus reunamittarilla. Älä vedä paljasta sormea terää pitkin. Keskitetty ura ja tasakorkuiset reunat ovat laadun tarkistuksia, jotka ovat eri asia kuin teroitussäteen valinta." },
      "Is Flat Bottom V better than a traditional hollow?": { sv: "Är Flat Bottom V bättre än en traditionell skålradie?", fr: "Le Flat Bottom V est-il meilleur qu’un creux traditionnel ?", de: "Ist Flat Bottom V besser als ein traditioneller Hohlschliff?", no: "Er Flat Bottom V bedre enn tradisjonell uthuling?", da: "Er Flat Bottom V bedre end en traditionel sliberadius?", fi: "Onko Flat Bottom V perinteistä uraa parempi?" },
      "FBV® is one branded alternative geometry. Its manufacturer describes the design and intended feel, but independent evidence does not establish that it is faster or better for every skater. Confirm the exact system and setting with the shop.": { sv: "FBV® är en alternativ geometri med eget varumärke. Tillverkaren beskriver utformningen och avsedd känsla, men oberoende belägg visar inte att den är snabbare eller bättre för alla åkare. Kontrollera exakt system och inställning med verkstaden.", fr: "FBV® est une géométrie alternative de marque. Le fabricant en décrit la conception et les sensations recherchées, mais aucune preuve indépendante n’établit qu’elle est plus rapide ou meilleure pour tous. Vérifiez le système et le réglage exacts auprès de l’atelier.", de: "FBV® ist eine alternative Geometrie mit geschützter Marke. Der Hersteller beschreibt Aufbau und gewünschtes Gefühl; unabhängige Belege dafür, dass sie für alle schneller oder besser ist, fehlen. Kläre System und Einstellung genau mit dem Fachbetrieb.", no: "FBV® er en alternativ geometri med eget varemerke. Produsenten beskriver utformingen og ønsket følelse, men uavhengig dokumentasjon viser ikke at den er raskere eller bedre for alle løpere. Avklar nøyaktig system og innstilling med verkstedet.", da: "FBV® er en alternativ geometri med et beskyttet varemærke. Producenten beskriver udformningen og den tilsigtede følelse, men uafhængig dokumentation viser ikke, at den er hurtigere eller bedre for alle løbere. Afklar det præcise system og indstilling med værkstedet.", fi: "FBV® on tavaramerkillä suojattu vaihtoehtoinen geometria. Valmistaja kuvaa sen rakennetta ja tavoiteltua tuntumaa, mutta riippumaton näyttö ei osoita sen olevan nopeampi tai parempi kaikille. Varmista tarkka järjestelmä ja asetus huollosta." },
      "Blade profiling": { sv: "Skenprofilering", fr: "Profilage de la lame", de: "Kufenprofilierung", no: "Profilering av skøytejernet", da: "Klingeprofilering", fi: "Terän profilointi" },
      "The lengthwise rocker from toe to heel": { sv: "Den längsgående rockern från tå till häl", fr: "Le rocker longitudinal, de la pointe au talon", de: "Der Längsrocker von der Spitze bis zur Ferse", no: "Lengdekurven fra tå til hæl", da: "Den langsgående rocker fra tå til hæl", fi: "Pituussuuntainen kaari kärjestä kantaan" },
      "Where the blade contacts the ice and how it feels during acceleration, turns and glide": { sv: "Var skenan möter isen och hur den känns vid acceleration, svängar och glid", fr: "La zone de contact avec la glace et les sensations en accélération, en virage et en glisse", de: "Wo die Kufe das Eis berührt und wie sie sich beim Beschleunigen, in Kurven und beim Gleiten anfühlt", no: "Hvor skøytejernet treffer isen, og hvordan det kjennes ved akselerasjon, svinger og glid", da: "Hvor klingen møder isen, og hvordan den føles ved acceleration, sving og glid", fi: "Terän kosketuskohta jäähän ja tuntuma kiihdytyksessä, käännöksissä ja liu'ussa" },
      "The 2010 skating study tested 15 volunteers in one agility course. Its results describe that test, not a universal setting for every player.": { sv: "Skridskostudien från 2010 testade 15 försökspersoner på en agilitybana. Resultaten gäller det testet, inte en universell inställning för alla spelare.", fr: "L’étude de patinage de 2010 a testé 15 volontaires sur un parcours d’agilité. Ses résultats décrivent ce test et ne définissent pas un réglage universel.", de: "Die Laufstudie von 2010 testete 15 Freiwillige in einem Agility-Parcours. Ihre Ergebnisse gelten für diesen Test, nicht als universelle Einstellung für alle Spieler.", no: "Skøytetesten fra 2010 omfattet 15 frivillige på én agilityløype. Resultatene beskriver denne testen, ikke en universell innstilling for alle spillere.", da: "Skøjteløbsstudiet fra 2010 testede 15 frivillige på én agilitybane. Resultaterne gælder denne test, ikke en universel indstilling for alle spillere.", fi: "Vuoden 2010 luistelututkimuksessa 15 vapaaehtoista suoritti yhden ketteryystestin. Tulokset kuvaavat tätä testiä, eivät kaikille sopivaa yleisasetusta." },
      "Information and sources last reviewed 11 December 2026.": { sv: "Information och källor senast granskade 11 december 2026.", fr: "Informations et sources examinées pour la dernière fois le 11 décembre 2026.", de: "Informationen und Quellen zuletzt am 11. Dezember 2026 geprüft.", no: "Informasjon og kilder sist gjennomgått 11. desember 2026.", da: "Oplysninger og kilder senest gennemgået 11. december 2026.", fi: "Tiedot ja lähteet tarkistettu viimeksi 11. joulukuuta 2026." },
      "Reference links last checked 11 December 2026. No independent professional review has been completed.": { sv: "Källänkar senast kontrollerade 11 december 2026. Ingen oberoende yrkesmässig granskning har genomförts.", fr: "Liens de référence vérifiés le 11 décembre 2026. Aucune vérification professionnelle indépendante n’a été effectuée.", de: "Quellenlinks zuletzt am 11. Dezember 2026 geprüft. Eine unabhängige fachliche Prüfung hat nicht stattgefunden.", no: "Kildelenker sist kontrollert 11. desember 2026. Ingen uavhengig faglig gjennomgang er utført.", da: "Kildelinks senest kontrolleret 11. december 2026. Der er ikke foretaget en uafhængig faglig gennemgang.", fi: "Lähdelinkit tarkistettu viimeksi 11. joulukuuta 2026. Riippumatonta ammattilaisen tekemää tarkistusta ei ole tehty." },
      "Federolf & Redmond (2010): Does skate sharpening affect individual skating performance?": { sv: "Federolf och Redmond (2010): Påverkar skridskoslipning individuell skridskoprestation?", fr: "Federolf et Redmond (2010) : L’affûtage influence-t-il la performance individuelle en patinage ?", de: "Federolf und Redmond (2010): Beeinflusst der Schlittschuhschliff die individuelle Laufleistung?", no: "Federolf og Redmond (2010): Påvirker skøytesliping individuell skøyteprestasjon?", da: "Federolf og Redmond (2010): Påvirker skøjteslibning den individuelle præstation?", fi: "Federolf ja Redmond (2010): Vaikuttaako luistinten teroitus yksilölliseen luistelusuoritukseen?" },
      "Lever et al. (2021): Revisiting mechanics of ice–skate friction": { sv: "Lever med flera (2021): En ny granskning av friktionen mellan is och skridsko", fr: "Lever et al. (2021) : Réexamen des mécanismes de frottement entre glace et patin", de: "Lever et al. (2021): Die Mechanik der Reibung zwischen Eis und Schlittschuh neu betrachtet", no: "Lever mfl. (2021): Ny gjennomgang av friksjonen mellom is og skøyte", da: "Lever m.fl. (2021): Ny gennemgang af friktionen mellem is og skøjte", fi: "Lever ym. (2021): Luistimen ja jään välisen kitkan mekanismien uusi tarkastelu" },
      "BAUER PROSHARP: Radius of hollow and sharpening FAQ": { sv: "BAUER PROSHARP: Skålradie och frågor om slipning", fr: "BAUER PROSHARP : Rayon du creux et FAQ sur l’affûtage", de: "BAUER PROSHARP: Hohlschliff-Radius und Schleif-FAQ", no: "BAUER PROSHARP: Uthulingsradius og spørsmål om sliping", da: "BAUER PROSHARP: Sliberadius og spørgsmål om slibning", fi: "BAUER PROSHARP: Teroitussäde ja teroituksen usein kysytyt kysymykset" },
      "Blackstone Sports: FBV system description (manufacturer source)": { sv: "Blackstone Sports: Beskrivning av FBV-systemet (tillverkarkälla)", fr: "Blackstone Sports : description du système FBV (source du fabricant)", de: "Blackstone Sports: Beschreibung des FBV-Systems (Herstellerquelle)", no: "Blackstone Sports: Beskrivelse av FBV-systemet (produsentkilde)", da: "Blackstone Sports: Beskrivelse af FBV-systemet (producentkilde)", fi: "Blackstone Sports: FBV-järjestelmän kuvaus (valmistajan lähde)" },
      "Historical note: published skate-sharpening advice from 1852": { sv: "Historisk notering: publicerade råd om skridskoslipning från 1852", fr: "Note historique : conseils d’affûtage des patins publiés en 1852", de: "Historischer Hinweis: veröffentlichte Schleifempfehlung aus dem Jahr 1852", no: "Historisk merknad: publiserte råd om skøytesliping fra 1852", da: "Historisk note: offentliggjort råd om skøjteslibning fra 1852", fi: "Historiallinen huomio: julkaistuja teroitusohjeita vuodelta 1852" },
      "A 1978 U.S. patent for skate-sharpening apparatus describes hollow radii used on hockey skates. It documents machine-era sharpening practice; it does not identify who first introduced the hollow.": { sv: "Ett amerikanskt patent från 1978 på en skridskoslipningsapparat beskriver skålradier som användes på hockeyskridskor. Det dokumenterar maskinslipningens historia, men inte vem som först införde skålradien.", fr: "Un brevet américain de 1978 sur un appareil d’affûtage décrit des rayons de creux utilisés sur les patins de hockey. Il documente les pratiques à l’époque des machines, sans identifier l’inventeur initial du creux.", de: "Ein US-Patent von 1978 für eine Schlittschuhschleifvorrichtung beschreibt Hohlschliff-Radien für Hockeyschlittschuhe. Es dokumentiert die maschinelle Schleifpraxis dieser Zeit, nennt aber nicht den ursprünglichen Erfinder des Hohlschliffs.", no: "Et amerikansk patent fra 1978 på slipeutstyr for skøyter beskriver uthulingsradier brukt på hockeyskøyter. Det dokumenterer maskinell slipepraksis fra perioden, men ikke hvem som først innførte uthulingen.", da: "Et amerikansk patent fra 1978 på udstyr til skøjteslibning beskriver sliberadier brugt på ishockeyskøjter. Det dokumenterer maskinel slibningspraksis fra perioden, men ikke hvem der først indførte hulslibningen.", fi: "Vuoden 1978 yhdysvaltalainen luistinten teroituslaitteen patentti kuvaa jääkiekkoluistimissa käytettyjä urasäteitä. Se dokumentoi koneellisen teroituksen käytäntöjä tuolta ajalta, mutta ei nimeä uran alkuperäistä keksijää." },
      "U.S. patent 4,078,337 (1978): Apparatus for sharpening ice skate blades": { sv: "USA-patent 4 078 337 (1978): Apparatur för slipning av skridskoskenor", fr: "Brevet américain 4 078 337 (1978) : Appareil pour affûter les lames de patins", de: "US-Patent 4.078.337 (1978): Vorrichtung zum Schleifen von Schlittschuhkufen", no: "US-patent 4 078 337 (1978): Apparat for sliping av skøytejern", da: "US-patent 4 078 337 (1978): Apparat til slibning af skøjteklinger", fi: "Yhdysvaltalainen patentti 4 078 337 (1978): Luistinterien teroituslaite" },
      "Martin Sjöberg researches and edits this guide. Hockey Tools does not claim that it has been independently reviewed by a professional skate sharpener.": { sv: "Martin Sjöberg ansvarar för research och redigering av den här guiden. Hockey Tools påstår inte att en professionell skridskoslipare har granskat den oberoende.", fr: "Martin Sjöberg effectue les recherches et la rédaction de ce guide. Hockey Tools ne prétend pas qu’il a été relu de manière indépendante par un affûteur professionnel.", de: "Martin Sjöberg recherchiert und redigiert diesen Ratgeber. Hockey Tools behauptet nicht, dass er unabhängig von einem professionellen Schlittschuhschleifer geprüft wurde.", no: "Martin Sjöberg står for research og redigering av denne guiden. Hockey Tools hevder ikke at den er uavhengig gjennomgått av en profesjonell skøytesliper.", da: "Martin Sjöberg undersøger og redigerer denne guide. Hockey Tools hævder ikke, at den er uafhængigt gennemgået af en professionel skøjtesliber.", fi: "Martin Sjöberg tutkii ja toimittaa tämän oppaan. Hockey Tools ei väitä, että ammattimainen luistinten teroittaja olisi tarkistanut sen riippumattomasti." },
      "and hollow radius": { sv: "och skålradien", fr: "et le rayon du creux", de: "und dem Hohlschliff-Radius", no: "og uthulingsradiusen", da: "og sliberadiusen", fi: "ja teroitussäde" },
      "Hollow (ROH)": { sv: "Skålradie (ROH)", fr: "Rayon du creux (ROH)", de: "Hohlschliff-Radius (ROH)", no: "Uthuling (ROH)", da: "Sliberadius (ROH)", fi: "Teroitussäde (ROH)" },
      "Typical comparison": { sv: "Typisk jämförelse", fr: "Comparaison générale", de: "Typischer Vergleich", no: "Typisk sammenligning", da: "Typisk sammenligning", fi: "Tyypillinen vertailu" },
      "May suit when": { sv: "Kan passa om", fr: "Peut convenir si", de: "Kann passen, wenn", no: "Kan passe når", da: "Kan passe, når", fi: "Voi sopia, kun" },
      "Trade-off to assess": { sv: "Avvägning att bedöma", fr: "Compromis à évaluer", de: "Zu beurteilender Kompromiss", no: "Avveining å vurdere", da: "Afvejning at vurdere", fi: "Arvioitava kompromissi" },
      "Testing note": { sv: "Testtips", fr: "Conseil de test", de: "Testhinweis", no: "Testtips", da: "Testnote", fi: "Testausvinkki" },
      "These are comparison points, not prescriptions. The same radius can feel different with another blade width, technique, sharpening quality or ice surface.": { sv: "Det här är jämförelsepunkter, inte ordinationer. Samma radie kan kännas olika med en annan skenbredd, teknik, slipkvalitet eller isyta.", fr: "Ce sont des points de comparaison, pas des prescriptions. Un même rayon peut donner des sensations différentes selon la largeur de lame, la technique, la qualité de l’affûtage ou la surface de glace.", de: "Dies sind Vergleichswerte, keine Vorgaben. Derselbe Radius kann sich je nach Kufenbreite, Technik, Schliffqualität oder Eisfläche anders anfühlen.", no: "Dette er sammenligningspunkter, ikke en fasit. Samme radius kan føles forskjellig med annen stålbredde, teknikk, slipekvalitet eller isflate.", da: "Dette er sammenligningspunkter, ikke forskrifter. Samme radius kan føles forskelligt med en anden klingebredde, teknik, slibekvalitet eller isflade.", fi: "Nämä ovat vertailukohtia, eivät määräyksiä. Sama säde voi tuntua erilaiselta terän leveyden, tekniikan, teroituksen laadun tai jääpinnan mukaan." },
      "Deeper groove": { sv: "Djupare spår", fr: "Creux plus profond", de: "Tiefere Rille", no: "Dypere spor", da: "Dybere rille", fi: "Syvempi ura" },
      "More drag; may feel grabby": { sv: "Mer motstånd; kan kännas huggigt", fr: "Plus de résistance ; peut sembler accrocheur", de: "Mehr Widerstand; kann bissig wirken", no: "Mer motstand; kan føles for gripevillig", da: "Mere modstand; kan føles for gribende", fi: "Enemmän vastusta; voi tuntua tarttuvalta" },
      "A substantial change from common starting options": { sv: "En tydlig förändring från vanliga startalternativ", fr: "Un changement important par rapport aux points de départ courants", de: "Eine deutliche Änderung gegenüber gängigen Ausgangswerten", no: "En betydelig endring fra vanlige utgangspunkter", da: "En tydelig ændring fra almindelige udgangspunkter", fi: "Huomattava muutos tavallisiin lähtökohtiin verrattuna" },
      "You want a strong bite feel": { sv: "Du vill ha en tydlig bettkänsla", fr: "Vous recherchez une forte accroche", de: "Du möchtest ein deutliches Kantengefühl", no: "Du ønsker en tydelig kantfølelse", da: "Du ønsker en tydelig kantfølelse", fi: "Haluat selkeän pitävän tuntuman" },
      "More bite than larger ROH": { sv: "Mer bett än med större ROH", fr: "Plus d’accroche qu’avec un ROH supérieur", de: "Mehr Biss als bei größerem ROH", no: "Mer grep enn med større ROH", da: "Mere greb end ved større ROH", fi: "Enemmän pitoa kuin suuremmalla ROH:lla" },
      "You prefer a grip-first feel": { sv: "Du föredrar mer grepp", fr: "Vous privilégiez l’accroche", de: "Du bevorzugst mehr Kantengriff", no: "Du foretrekker mest mulig grep", da: "Du foretrækker mest muligt greb", fi: "Pidät pitoa tärkeimpänä" },
      "Less glide than a shallower hollow for many skaters": { sv: "Många åkare får mindre glid än med ett grundare spår", fr: "Pour beaucoup, la glisse est moindre qu’avec un creux moins profond", de: "Für viele weniger Gleiten als mit flacherem Hohlschliff", no: "Mange får mindre glid enn med en grunnere uthuling", da: "Mange oplever mindre glid end med en fladere rille", fi: "Monille vähemmän luistoa kuin matalammalla uralla" },
      "Compare with 5/8 on the same steel and profile": { sv: "Jämför med 5/8 på samma skena och profil", fr: "Comparez avec 5/8 sur la même lame et le même profil", de: "Vergleiche mit 5/8 auf demselben Stahl und Profil", no: "Sammenlign med 5/8 på samme stål og profil", da: "Sammenlign med 5/8 på samme stål og profil", fi: "Vertaa 5/8-uraan samoilla terillä ja samalla profiililla" },
      "Middle-of-range option": { sv: "Alternativ mitt i intervallet", fr: "Option intermédiaire", de: "Mittlere Option", no: "Alternativ midt i området", da: "Mulighed midt i intervallet", fi: "Keskivaiheen vaihtoehto" },
      "You need a practical comparison point": { sv: "Du behöver en praktisk jämförelsepunkt", fr: "Vous avez besoin d’un point de comparaison pratique", de: "Du brauchst einen praktischen Vergleichswert", no: "Du trenger et praktisk sammenligningspunkt", da: "Du har brug for et praktisk sammenligningspunkt", fi: "Tarvitset käytännöllisen vertailukohdan" },
      "Not a guaranteed balance for every player": { sv: "Garanterar inte balans för alla spelare", fr: "Ne garantit pas un équilibre adapté à tous", de: "Garantiert nicht für jeden Spieler eine ausgewogene Abstimmung", no: "Garanterer ikke balanse for alle spillere", da: "Garanterer ikke balance for alle spillere", fi: "Ei takaa kaikille sopivaa tasapainoa" },
      "Record how it feels before changing": { sv: "Anteckna känslan innan du ändrar", fr: "Notez vos sensations avant de changer", de: "Notiere das Gefühl, bevor du etwas änderst", no: "Noter hvordan det føles før du endrer", da: "Notér følelsen, før du ændrer noget", fi: "Kirjaa tuntuma ennen muutosta" },
      "Shallower groove": { sv: "Grundare spår", fr: "Creux moins profond", de: "Flachere Rille", no: "Grunnere spor", da: "Fladere rille", fi: "Matalampi ura" },
      "You prefer a glide-first feel": { sv: "Du föredrar mer glid", fr: "Vous privilégiez la glisse", de: "Du bevorzugst mehr Gleiten", no: "Du foretrekker mest mulig glid", da: "Du foretrækker mest muligt glid", fi: "Pidät luistoa tärkeimpänä" },
      "May feel like less bite than a smaller ROH": { sv: "Kan kännas mindre greppig än med mindre ROH", fr: "Peut sembler moins accrocheur qu’avec un ROH inférieur", de: "Kann weniger Biss bieten als ein kleinerer ROH", no: "Kan kjennes mindre gripevillig enn med mindre ROH", da: "Kan føles mindre gribende end en mindre ROH", fi: "Voi tuntua vähemmän pitävältä kuin pienemmällä ROH:lla" },
      "Change gradually and test edge control": { sv: "Ändra gradvis och testa kantkontrollen", fr: "Changez progressivement et testez le contrôle des carres", de: "Ändere schrittweise und prüfe die Kantenkontrolle", no: "Endre gradvis og test kantkontrollen", da: "Ændr gradvist, og test kantkontrollen", fi: "Muuta vähitellen ja testaa reunojen hallintaa" },
      "You want to test a flatter feel": { sv: "Du vill prova en flackare känsla", fr: "Vous souhaitez tester une sensation plus plate", de: "Du möchtest ein flacheres Laufgefühl testen", no: "Du vil teste en flatere følelse", da: "Du vil teste en fladere følelse", fi: "Haluat kokeilla tasaisempaa tuntumaa" },
      "May feel less secure in some turns": { sv: "Kan kännas mindre stabilt i vissa svängar", fr: "Peut sembler moins sûr dans certains virages", de: "Kann sich in manchen Kurven weniger sicher anfühlen", no: "Kan kjennes mindre sikkert i enkelte svinger", da: "Kan føles mindre sikkert i nogle sving", fi: "Voi tuntua epävarmemmalta joissakin käännöksissä" },
      "Preference and steel geometry matter": { sv: "Preferens och skengeometri spelar roll", fr: "Les préférences et la géométrie de la lame comptent", de: "Vorlieben und Stahlgeometrie spielen eine Rolle", no: "Preferanse og stålets geometri har betydning", da: "Præference og klingens geometri har betydning", fi: "Mieltymykset ja terän geometria vaikuttavat" },
      "If skates repeatedly slip in stops or turns, first ask the shop to check edge condition and level and consider your technique. If those are sound, try one nearby, smaller hollow for more bite. If the edges feel grabby or glide feels laborious, test one nearby, larger hollow. These are clues, not diagnoses.": { sv: "Om skridskorna upprepade gånger släpper i stopp eller svängar, be först verkstaden kontrollera kanterna och deras nivå och fundera på tekniken. Om allt verkar bra kan du prova en närliggande mindre skålradie för mer bett. Om kanterna känns huggiga eller glidet trögt kan du prova en närliggande större radie. Det här är ledtrådar, inte diagnoser.", fr: "Si les patins dérapent souvent dans les arrêts ou les virages, demandez d’abord à l’atelier de vérifier l’état et le niveau des arêtes, puis examinez votre technique. Si tout est correct, essayez un rayon voisin légèrement plus petit pour plus d’accroche. Si les arêtes accrochent trop ou que la glisse semble laborieuse, testez un rayon voisin plus grand. Ce sont des indices, pas des diagnostics.", de: "Rutschen die Schlittschuhe bei Stopps oder Kurven wiederholt, bitte zuerst den Fachbetrieb, Zustand und Höhe der Kanten zu prüfen, und berücksichtige deine Technik. Ist beides in Ordnung, teste für mehr Biss einen benachbarten kleineren Hohlschliff. Fühlen sich die Kanten zu bissig oder das Gleiten mühsam an, teste einen benachbarten größeren Radius. Das sind Hinweise, keine Diagnosen.", no: "Hvis skøytene gjentatte ganger glipper i stopp eller svinger, be først verkstedet kontrollere kantene og høyden deres, og vurder teknikken din. Hvis alt er i orden, kan du prøve en nærliggende mindre uthuling for mer grep. Hvis kantene føles for aggressive eller glidet tregt, test en nærliggende større radius. Dette er holdepunkter, ikke diagnoser.", da: "Hvis skøjterne gentagne gange skrider i stop eller sving, så bed først værkstedet kontrollere kanternes tilstand og højde, og overvej din teknik. Hvis det er i orden, kan du prøve en nærliggende mindre sliberadius for mere greb. Hvis kanterne føles for gribende, eller glidet føles tungt, så test en nærliggende større radius. Det er tegn, ikke diagnoser.", fi: "Jos luistimet lipsuvat toistuvasti pysähdyksissä tai käännöksissä, pyydä ensin huoltoa tarkistamaan reunojen kunto ja korkeus sekä arvioi tekniikkaasi. Jos ne ovat kunnossa, kokeile lähellä olevaa pienempää uraa lisäpitoa varten. Jos reunat tuntuvat tarttuvilta tai liuku raskaalta, kokeile lähellä olevaa suurempaa sädettä. Nämä ovat vihjeitä, eivät diagnooseja." },
      "1/2 inch (12.7 mm) is a smaller radius and forms a deeper groove than 5/8 inch (15.9 mm). Some skaters perceive more bite and drag at 1/2; 5/8 may feel easier to glide on. Compare them on the same steel and profile, and keep the result that works for your skating.": { sv: "1/2 tum (12,7 mm) är en mindre radie och ger ett djupare spår än 5/8 tum (15,9 mm). Vissa åkare upplever mer bett och motstånd med 1/2; 5/8 kan kännas lättare att glida på. Jämför på samma skenor och profil och välj det som fungerar för din åkning.", fr: "1/2 pouce (12,7 mm) est un rayon plus petit et forme un creux plus profond que 5/8 pouce (15,9 mm). Certains patineurs ressentent plus d’accroche et de résistance en 1/2 ; le 5/8 peut faciliter la glisse. Comparez sur la même lame et le même profil, puis gardez le réglage qui vous convient.", de: "1/2 Zoll (12,7 mm) ist ein kleinerer Radius und erzeugt eine tiefere Rille als 5/8 Zoll (15,9 mm). Manche Läufer empfinden bei 1/2 mehr Biss und Widerstand; mit 5/8 kann das Gleiten leichter wirken. Vergleiche auf demselben Stahl und Profil und behalte die Einstellung, die für dich funktioniert.", no: "1/2 tomme (12,7 mm) er en mindre radius og lager et dypere spor enn 5/8 tomme (15,9 mm). Noen løpere opplever mer grep og motstand med 1/2; 5/8 kan føles lettere å gli på. Sammenlign på samme stål og profil, og behold det som fungerer for deg.", da: "1/2 tomme (12,7 mm) er en mindre radius og danner en dybere rille end 5/8 tomme (15,9 mm). Nogle løbere oplever mere greb og modstand ved 1/2; 5/8 kan føles lettere at glide på. Sammenlign på samme stål og profil, og behold det, der fungerer for dig.", fi: "1/2 tuumaa (12,7 mm) on pienempi säde ja muodostaa syvemmän uran kuin 5/8 tuumaa (15,9 mm). Jotkut luistelijat kokevat 1/2-uralla enemmän pitoa ja vastusta; 5/8 voi tuntua helpommalta liukua. Vertaa samoilla terillä ja samalla profiililla ja valitse itsellesi toimiva." },
      "There is no default that suits every blade and skater. If you have no preference to start from, 5/8 inch (15.9 mm) is one practical comparison point, not a proven best setting. Ask the shop what you currently use and change by one nearby option.": { sv: "Det finns ingen standard som passar alla skenor och åkare. Om du saknar en tidigare preferens är 5/8 tum (15,9 mm) en praktisk jämförelsepunkt, inte en bevisat bästa inställning. Fråga verkstaden vad du har nu och ändra till ett närliggande alternativ.", fr: "Il n’existe pas de réglage par défaut adapté à toutes les lames et à tous les patineurs. Sans préférence connue, 5/8 pouce (15,9 mm) peut servir de point de comparaison pratique, pas de réglage optimal prouvé. Demandez à l’atelier votre réglage actuel et ne changez que d’une option voisine.", de: "Es gibt keine Standardeinstellung für alle Kufen und Läufer. Wenn du noch keine Vorliebe hast, ist 5/8 Zoll (15,9 mm) ein praktischer Vergleichswert, aber keine nachweislich beste Einstellung. Frage nach deinem aktuellen Wert und ändere nur zu einer benachbarten Option.", no: "Det finnes ingen standard som passer alle skøytejern og løpere. Hvis du ikke har en kjent preferanse, er 5/8 tomme (15,9 mm) et praktisk sammenligningspunkt, ikke en dokumentert beste innstilling. Spør verkstedet hva du bruker nå, og endre til et nærliggende alternativ.", da: "Der findes ingen standard, der passer til alle klinger og løbere. Hvis du ikke kender din præference, er 5/8 tomme (15,9 mm) et praktisk sammenligningspunkt, ikke en dokumenteret bedste indstilling. Spørg værkstedet, hvad du bruger nu, og skift kun til en nærliggende mulighed.", fi: "Kaikille terille ja luistelijoille sopivaa oletusta ei ole. Jos et vielä tiedä mieltymystäsi, 5/8 tuumaa (15,9 mm) on käytännöllinen vertailukohta, ei todistetusti paras asetus. Kysy huollosta nykyinen asetuksesi ja muuta vain lähellä olevaan vaihtoehtoon." },
      "There is no universal best hollow. Weight, blade width, technique, ice, preferred edge feel and the rest of the blade geometry all affect the result. Use a chart or calculator only to choose a starting point.": { sv: "Det finns ingen skålradie som är bäst för alla. Vikt, skenbredd, teknik, is, önskad kantkänsla och skenans övriga geometri påverkar resultatet. Använd en tabell eller kalkylator endast för att hitta en startpunkt.", fr: "Aucun creux n’est idéal pour tout le monde. Le poids, la largeur de la lame, la technique, la glace, les sensations recherchées et le reste de la géométrie influencent le résultat. Utilisez un tableau ou calculateur uniquement pour choisir un point de départ.", de: "Es gibt keinen Hohlschliff, der für alle am besten ist. Gewicht, Kufenbreite, Technik, Eis, gewünschtes Kantengefühl und übrige Kufengeometrie beeinflussen das Ergebnis. Nutze Tabellen oder Rechner nur als Ausgangspunkt.", no: "Ingen uthuling passer best for alle. Vekt, stålbredde, teknikk, is, ønsket kantfølelse og resten av geometrien påvirker resultatet. Bruk tabeller eller kalkulator bare for å finne et utgangspunkt.", da: "Ingen sliberadius er bedst for alle. Vægt, klingebredde, teknik, is, ønsket kantfølelse og klingens øvrige geometri påvirker resultatet. Brug kun tabeller og beregnere som udgangspunkt.", fi: "Mikään ura ei ole paras kaikille. Paino, terän leveys, tekniikka, jää, toivottu reunatuntuma ja muu terägeometria vaikuttavat tulokseen. Käytä taulukkoa tai laskuria vain lähtökohdan valintaan." },
      "1/2 inch (12.7 mm) is a smaller radius and cuts a deeper groove than 5/8 inch (15.9 mm). It often feels like more bite and drag; 5/8 often feels like less bite and easier glide. Individual results vary.": { sv: "1/2 tum (12,7 mm) är en mindre radie och ger ett djupare spår än 5/8 tum (15,9 mm). Det känns ofta som mer bett och motstånd; 5/8 kan kännas mindre greppig och lättare att glida på. Resultatet varierar mellan personer.", fr: "1/2 pouce (12,7 mm) est un rayon plus petit et crée un creux plus profond que 5/8 pouce (15,9 mm). Il donne souvent plus d’accroche et de résistance ; le 5/8 peut sembler moins accrocheur et plus fluide. Les sensations varient.", de: "1/2 Zoll (12,7 mm) ist ein kleinerer Radius und erzeugt eine tiefere Rille als 5/8 Zoll (15,9 mm). Er fühlt sich oft bissiger und widerstandsvoller an; 5/8 kann weniger bissig sein und leichter gleiten. Die Wirkung ist individuell.", no: "1/2 tomme (12,7 mm) er en mindre radius og lager et dypere spor enn 5/8 tomme (15,9 mm). Den kjennes ofte mer gripevillig og tregere; 5/8 kan føles mindre aggressiv og lettere å gli på. Resultatet varierer.", da: "1/2 tomme (12,7 mm) er en mindre radius og giver en dybere rille end 5/8 tomme (15,9 mm). Den føles ofte mere gribende og tungere; 5/8 kan føles mindre gribende og lettere at glide på. Resultatet varierer fra person til person.", fi: "1/2 tuumaa (12,7 mm) on pienempi säde ja tekee syvemmän uran kuin 5/8 tuumaa (15,9 mm). Se tuntuu usein pitävämmältä ja raskaammalta; 5/8 voi tuntua vähemmän pitävältä ja liukkaammalta. Yksilölliset erot vaihtelevat." },
      "Both are shallower hollows than 1/2 or 5/8. 7/8 inch (22.2 mm) is shallower than 3/4 inch (19.1 mm) and may feel like less bite. Test a small change with the same steel and profile.": { sv: "Båda är grundare än 1/2 eller 5/8. 7/8 tum (22,2 mm) är grundare än 3/4 tum (19,1 mm) och kan kännas mindre greppig. Prova en liten förändring med samma skenor och profil.", fr: "Les deux rayons sont plus grands et moins profonds que 1/2 ou 5/8. 7/8 pouce (22,2 mm) est moins profond que 3/4 pouce (19,1 mm) et peut offrir moins d’accroche. Testez un petit changement avec la même lame et le même profil.", de: "Beide sind flacher als 1/2 oder 5/8. 7/8 Zoll (22,2 mm) ist flacher als 3/4 Zoll (19,1 mm) und kann weniger Biss bieten. Teste eine kleine Änderung mit demselben Stahl und Profil.", no: "Begge er grunnere enn 1/2 eller 5/8. 7/8 tomme (22,2 mm) er grunnere enn 3/4 tomme (19,1 mm) og kan føles mindre gripevillig. Test en liten endring med samme stål og profil.", da: "Begge er fladere end 1/2 eller 5/8. 7/8 tomme (22,2 mm) er fladere end 3/4 tomme (19,1 mm) og kan føles mindre gribende. Test en lille ændring med samme stål og profil.", fi: "Molemmat ovat matalampia kuin 1/2- tai 5/8-ura. 7/8 tuumaa (22,2 mm) on matalampi kuin 3/4 tuumaa (19,1 mm) ja voi tuntua vähemmän pitävältä. Testaa pieni muutos samoilla terillä ja samalla profiililla." },
      "There is no reliable fixed number of hours. Consider edge damage, how often and where you skate, and whether control has changed. Ask the sharpener to inspect the edges rather than sharpening by the calendar alone.": { sv: "Det finns inget tillförlitligt fast timantal. Ta hänsyn till skador på kanterna, hur ofta och var du åker och om kontrollen har förändrats. Be sliparen kontrollera kanterna i stället för att slipa enbart efter kalendern.", fr: "Il n’existe pas de nombre d’heures fixe fiable. Tenez compte des dégâts sur les arêtes, de la fréquence et du lieu de patinage, ainsi que d’un éventuel changement de contrôle. Demandez une inspection plutôt que d’affûter selon le calendrier seul.", de: "Es gibt keine verlässliche feste Stundenzahl. Berücksichtige Kantenschäden, wie oft und wo du läufst und ob sich die Kontrolle verändert hat. Lass die Kanten prüfen, statt allein nach Kalender zu schleifen.", no: "Det finnes ikke et fast timetall som passer alle. Se på kantskader, hvor ofte og hvor du går på skøyter, og om kontrollen har endret seg. Be sliperen inspisere kantene i stedet for å følge kalenderen alene.", da: "Der findes ikke et pålideligt fast timetal. Se på kantskader, hvor ofte og hvor du skøjter, og om kontrollen har ændret sig. Bed sliberen inspicere kanterne i stedet for kun at følge kalenderen.", fi: "Luotettavaa kiinteää tuntimäärää ei ole. Huomioi reunojen vauriot, kuinka usein ja missä luistelet sekä onko hallinta muuttunut. Pyydä teroittajaa tarkistamaan reunat sen sijaan, että teroitat vain kalenterin mukaan." },
      "Editorial responsibility": {
        sv: "Redaktionellt ansvar", fr: "Responsabilité éditoriale", de: "Redaktionelle Verantwortung", no: "Redaksjonelt ansvar", da: "Redaktionelt ansvar", fi: "Toimituksellinen vastuu"
      },
      "Martin Sjöberg researches and edits Hockey Tools. Gabriel contributes a young-player perspective. Neither is presented as an independent equipment expert, and no independent professional review is claimed where a reviewer is not named.": {
        sv: "Martin Sjöberg ansvarar för research och redigering på Hockey Tools. Gabriel bidrar med ett ungt spelar-perspektiv. Ingen av dem presenteras som oberoende utrustningsexpert, och vi påstår inte att en artikel har granskats professionellt om ingen granskare anges.",
        fr: "Martin Sjöberg effectue les recherches et dirige la rédaction de Hockey Tools. Gabriel apporte le point de vue d’un jeune joueur. Aucun des deux n’est présenté comme expert indépendant en équipement et aucune vérification professionnelle n’est revendiquée sans nom de relecteur.",
        de: "Martin Sjöberg recherchiert und redigiert Hockey Tools. Gabriel bringt die Perspektive eines jungen Spielers ein. Keiner von beiden wird als unabhängiger Ausrüstungsexperte dargestellt; eine fachliche Prüfung wird nur dann behauptet, wenn eine prüfende Person genannt ist.",
        no: "Martin Sjöberg står for research og redigering av Hockey Tools. Gabriel bidrar med et ungt spillerperspektiv. Ingen av dem fremstilles som uavhengig utstyrsekspert, og vi hevder ikke at en artikkel er faglig vurdert uten at en fagperson er navngitt.",
        da: "Martin Sjöberg står for research og redigering af Hockey Tools. Gabriel bidrager med et ungt spillerperspektiv. Ingen af dem fremstilles som uafhængig udstyrsekspert, og vi hævder ikke, at en artikel er fagligt vurderet, medmindre en fagperson er navngivet.",
        fi: "Martin Sjöberg vastaa Hockey Toolsin taustatyöstä ja toimituksesta. Gabriel tuo mukaan nuoren pelaajan näkökulman. Kumpaakaan ei esitetä riippumattomana varusteasiantuntijana, emmekä väitä artikkelin saaneen ammattilaisen tarkistusta, ellei tarkistajaa nimetä."
      }
    };
    if (addedCopy[key]) translated = addedCopy[key][code] || null;
    if (shortGuideTranslations[key] && shortGuideLanguageIndexes[code] !== undefined) {
      translated = shortGuideTranslations[key][shortGuideLanguageIndexes[code]];
    }
    
    // Try pages object for Swedish, French, German
    if (code === "sv" || code === "fr" || code === "de") {
      const pageTranslation = pages[activePageKey] && pages[activePageKey][key];
      if (pageTranslation) {
        translated = pageTranslation[{ sv: 0, fr: 1, de: 2 }[code]];
      }
    }
    
    // Try common translations
    if (!translated) {
      translated = common[code] && common[code][key];
    }
    if (!translated && code === "cs") translated = czechGuideTranslations[key];
    
    // Try nordicPages for Nordic languages
    if (!translated && (code === "no" || code === "da" || code === "fi")) {
      const nordicTranslation = nordicPages[code] && nordicPages[code][activePageKey] && nordicPages[code][activePageKey][key];
      if (nordicTranslation) {
        translated = nordicTranslation;
      }
    }
    
    // Fallback for Nordic languages
    if (!translated && (code === "no" || code === "da" || code === "fi")) {
      return translateNordicFallback(text, code);
    }
    
    return translated ? text.replace(key, translated) : text;
  };

  const staticOptionLabels = {
    skill: {
      cs: ["Začátečník – učí se základy", "Rekreační hráč – hraje převážně pro zábavu", "Soutěžní hráč – hraje organizovanou ligu", "Elitní hráč – soutěží na nejvyšší úrovni"],
      sv: ["Nybörjare – lär dig grunderna", "Motionär – spelar mest för nöjes skull", "Tävlingsspelare – organiserat seriespel", "Elit – tävlar på högsta nivå"],
      fr: ["Débutant – apprend les bases", "Loisir – joue surtout pour le plaisir", "Compétition – joue en ligue organisée", "Élite – compétition de haut niveau"],
      de: ["Anfänger – lernt die Grundlagen", "Freizeit – spielt überwiegend zum Spaß", "Wettkampf – spielt in einer organisierten Liga", "Elite – Leistungssport auf hohem Niveau"],
      en: ["Beginner – learning the basics", "Recreational – mostly casual play", "Competitive – organized league play", "Elite – high-performance competition"],
      no: ["Nybegynner – lærer grunnleggende ferdigheter", "Mosjonist – spiller mest for moro skyld", "Konkurranse – spiller i organisert liga", "Elite – konkurrerer på høyt nivå"],
      da: ["Begynder – lærer det grundlæggende", "Motionist – spiller mest for hyggens skyld", "Konkurrence – spiller i organiseret liga", "Elite – konkurrence på højt niveau"],
      fi: ["Aloittelija – opettelee perusteita", "Harrastepelaaja – pelaa enimmäkseen huvikseen", "Kilpapelaaja – pelaa järjestetyssä sarjassa", "Huipputaso – kilpailee korkealla tasolla"]
    },
    length: {
      skates: {
        cs: ["V bruslích", "Bez bot a bruslí"],
        en: ["Skates on", "Shoes / skates off"],
        sv: ["Med skridskor", "Utan skor eller skridskor"],
        fr: ["Avec les patins", "Sans chaussures ni patins"],
        de: ["Mit Schlittschuhen", "Ohne Schuhe oder Schlittschuhe"],
        no: ["Med skøyter", "Uten sko eller skøyter"],
        da: ["Med skøjter", "Uden sko eller skøjter"],
        fi: ["Luistimet jalassa", "Ilman kenkiä tai luistimia"]
      },
      age: {
        cs: ["Děti (do 12 let)", "Junioři (12–17 let)", "Senioři (18 a více let)"],
        en: ["Youth (under 12)", "Junior (12–17)", "Senior (18+)"],
        sv: ["Ungdom (under 12)", "Junior (12–17)", "Senior (18+)"],
        fr: ["Jeunes (moins de 12 ans)", "Junior (12–17 ans)", "Senior (18 ans et plus)"],
        de: ["Jugend (unter 12)", "Junior (12–17)", "Senior (18+)"],
        no: ["Ungdom (under 12)", "Junior (12–17)", "Senior (18+)"],
        da: ["Ungdom (under 12)", "Junior (12–17)", "Senior (18+)"],
        fi: ["Nuoret (alle 12)", "Juniorit (12–17)", "Seniorit (18+)"]
      },
      position: {
        cs: ["Útočník", "Obránce", "Brankář / hráč v poli"],
        en: ["Forward", "Defense", "Goalie / out player"],
        sv: ["Forward", "Back", "Målvakt / utespelare"],
        fr: ["Attaquant", "Défenseur", "Gardien / joueur de champ"],
        de: ["Stürmer", "Verteidiger", "Torwart / Feldspieler"],
        no: ["Løper", "Back", "Målvakt / utespiller"],
        da: ["Angriber", "Forsvarer", "Målmand / markspiller"],
        fi: ["Hyökkääjä", "Puolustaja", "Maalivahti / kenttäpelaaja"]
      }
    },
    sharpening: {
      level: {
        cs: ["Začátečník – učí se základy bruslení", "Rekreační hráč – hraje hokej pro zábavu", "Soutěžní hráč – hraje organizovanou ligu", "Mladý hráč – věková skupina bez ohledu na zkušenosti"],
        en: ["Beginner – learning basic skating", "Recreational – casual hockey", "Competitive – organized league play", "Youth player – age group, any experience"],
        sv: ["Nybörjare – lär dig grunderna på skridskor", "Motionär – spelar mest för nöjes skull", "Tävlingsspelare – organiserat seriespel", "Ungdomsspelare – åldersgrupp, oavsett nivå"],
        fr: ["Débutant – apprend les bases du patinage", "Loisir – joue au hockey pour le plaisir", "Compétition – joue en ligue organisée", "Jeune joueur – catégorie d’âge, tous niveaux"],
        de: ["Anfänger – lernt die Grundlagen des Laufens", "Freizeit – spielt Hockey zum Spaß", "Wettkampf – spielt in einer organisierten Liga", "Jugendspieler – Altersgruppe, unabhängig vom Niveau"],
        no: ["Nybegynner – lærer grunnleggende skøyteferdigheter", "Mosjonist – spiller hockey mest for moro skyld", "Konkurranse – spiller i organisert liga", "Ungdomsspiller – aldersgruppe, uansett erfaring"],
        da: ["Begynder – lærer grundlæggende skøjteløb", "Motionist – spiller mest hockey for hyggens skyld", "Konkurrence – spiller i organiseret liga", "Ungdomsspiller – aldersgruppe, uanset erfaring"],
        fi: ["Aloittelija – opettelee luistelun perusteita", "Harrastepelaaja – pelaa jääkiekkoa enimmäkseen huvikseen", "Kilpapelaaja – pelaa järjestetyssä sarjassa", "Nuori pelaaja – ikäryhmä, kokemuksesta riippumatta"]
      },
      ice: {
        cs: ["Tvrdý / rychlý led", "Měkký / pomalý led", "Proměnlivý led"],
        en: ["Hard / fast ice", "Soft / slow ice", "Mixed ice"],
        sv: ["Hård / snabb is", "Mjuk / långsam is", "Blandad is"],
        fr: ["Glace dure / rapide", "Glace souple / lente", "Glace mixte"],
        de: ["Hartes / schnelles Eis", "Weiches / langsames Eis", "Gemischtes Eis"],
        no: ["Hard / rask is", "Myk / langsom is", "Blandet is"],
        da: ["Hård / hurtig is", "Blød / langsom is", "Blandet is"],
        fi: ["Kova / nopea jää", "Pehmeä / hidas jää", "Sekajää"]
      },
      preference: {
        cs: ["Vyvážený záběr a skluz", "Větší záběr", "Lepší skluz a vyšší rychlost"],
        en: ["Balanced grip and glide", "More grip and bite", "More glide and speed"],
        sv: ["Balanserat grepp och glid", "Mer grepp och bett", "Mer glid och fart"],
        fr: ["Accroche et glisse équilibrées", "Plus d’accroche", "Plus de glisse et de vitesse"],
        de: ["Ausgewogener Grip und Gleitfähigkeit", "Mehr Grip und Biss", "Mehr Gleiten und Geschwindigkeit"],
        no: ["Balansert grep og glid", "Mer grep og bitt", "Mer glid og fart"],
        da: ["Balanceret greb og glid", "Mere greb og bid", "Mere glid og fart"],
        fi: ["Tasapainoinen pito ja luisto", "Enemmän pitoa", "Enemmän luistoa ja nopeutta"]
      }
    }
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      formatHockeyMeasurementsAsText,
      navigationLabels,
      primaryNavigationPath,
      primaryNavigationSlugs,
      staticOptionLabels,
      translateText,
      translations
    };
    return;
  }

  const gabbeSequence = document.querySelector("[data-gabbe-hockey-sequence]");
  if (gabbeSequence) {
    const image = gabbeSequence.querySelector("img");
    const poses = ["front", "side", "back"];
    const poseFiles = {
      front: "front-relaxed",
      side: "side",
      back: "back-view",
      celebration: "hands-raised"
    };
    let activePose = 0;
    let celebrating = false;

    const showPose = () => {
      const pose = celebrating ? "celebration" : poses[activePose];
      image.src = `../assets/gabbe-hockey-${poseFiles[pose]}.png`;
      image.dataset.pose = pose;
    };
    const advancePose = () => {
      window.setTimeout(() => {
        activePose = (activePose + 1) % poses.length;
        showPose();
        advancePose();
      }, activePose === 0 ? 5000 : 1000);
    };

    for (const pose of ["side", "back", "celebration"]) {
      const preload = new Image();
      preload.fetchPriority = "low";
      preload.src = `../assets/gabbe-hockey-${poseFiles[pose]}.png`;
    }

    showPose();
    gabbeSequence.addEventListener("pointerenter", () => {
      celebrating = true;
      showPose();
    });
    gabbeSequence.addEventListener("pointerleave", () => {
      celebrating = false;
      showPose();
    });
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) advancePose();
  }

  const localizedRouteMatch = location.pathname.match(/^\/(sv|no|da|fi|de|fr|cs)(?:\/|$)/);
  const localizedRoute = document.body.dataset.page !== "404" && (Boolean(localizedRouteMatch) || document.documentElement.dataset.localizedRouting === "true");
  if (document.body.dataset.page === "flex" && new URLSearchParams(location.search).get("embed") === "1") {
    document.body.classList.add("embed-mode");
  }
  const language = localizedRouteMatch
    ? localizedRouteMatch[1]
    : localizedRoute
      ? "en"
      : localStorage.getItem("hockeytools-language") || document.documentElement.dataset.sourceLanguage || "en";
  if (localizedRouteMatch && localizedRoute) localStorage.setItem("hockeytools-language", language);
  const applyLanguage = (code) => {
    code = translations[code] ? code : "en";
    clearFormattedMeasurements(document.body);
    document.querySelectorAll("[data-swedish-content]").forEach((element) => {
      element.hidden = code !== "sv";
    });
    document.querySelectorAll("[data-czech-content]").forEach((element) => {
      element.hidden = code !== "cs";
    });
    document.querySelectorAll("[data-page-locale]").forEach((element) => {
      element.hidden = element.dataset.pageLocale !== code;
    });
    if (!localizedRoute) {
      const advertising = document.querySelector(`[data-page-locale="${code}"] .advertising-section`);
      if (advertising) {
        document.getElementById("advertising")?.removeAttribute("id");
        advertising.id = "advertising";
      }
    }
    const t = translations[code];
    if (!localizedRoute) {
      document.querySelectorAll("body *").forEach((element) => {
        element.childNodes.forEach((node) => {
          if (node.nodeType === 3 && node.textContent.trim() && !/^(SCRIPT|STYLE)$/i.test(element.tagName) && !element.closest("select[data-language]") && !element.closest(".brand") && !element.closest("[data-page-locale]") && !element.closest("[data-no-translate]")) {
            if (!node.__htOriginal) node.__htOriginal = node.textContent;
            node.textContent = translateText(node.__htOriginal, code);
          }
        });
      });
      document.querySelectorAll("[aria-label], [title], input[placeholder]").forEach((element) => {
        if (element.closest(".brand, [data-no-translate]")) return;
        ["aria-label", "title", "placeholder"].forEach((attribute) => {
          if (element.hasAttribute(attribute)) {
            element.__htAttrs = element.__htAttrs || {};
            if (!element.__htAttrs[attribute]) element.__htAttrs[attribute] = element.getAttribute(attribute);
            element.setAttribute(attribute, translateText(element.__htAttrs[attribute], code));
          }
        });
      });
    }
    document.querySelectorAll("option:not([data-language-option])").forEach((option) => {
      if (!option.__htOriginal) option.__htOriginal = option.textContent;
      option.textContent = translateText(option.__htOriginal, code);
    });
    const skillLabels = {
      cs: staticOptionLabels.skill.cs,
      sv: ["Nybörjare – lär dig grunderna", "Motionär – spelar mest för nöjes skull", "Tävlingsspelare – organiserat seriespel", "Elit – tävlar på högsta nivå"],
      fr: ["Débutant – apprend les bases", "Loisir – joue surtout pour le plaisir", "Compétition – joue en ligue organisée", "Élite – compétition de haut niveau"],
      de: ["Anfänger – lernt die Grundlagen", "Freizeit – spielt überwiegend zum Spaß", "Wettkampf – spielt in einer organisierten Liga", "Elite – Leistungssport auf hohem Niveau"],
      en: ["Beginner – learning the basics", "Recreational – mostly casual play", "Competitive – organized league play", "Elite – high-performance competition"],
      no: ["Nybegynner – lærer grunnleggende ferdigheter", "Mosjonist – spiller mest for moro skyld", "Konkurranse – spiller i organisert liga", "Elite – konkurrerer på høyt nivå"],
      da: ["Begynder – lærer det grundlæggende", "Motionist – spiller mest for hyggens skyld", "Konkurrence – spiller i organiseret liga", "Elite – konkurrence på højt niveau"],
      fi: ["Aloittelija – opettelee perusteita", "Harrastepelaaja – pelaa enimmäkseen huvikseen", "Kilpapelaaja – pelaa järjestetyssä sarjassa", "Huipputaso – kilpailee korkealla tasolla"]
    };
    const skillSelect = $("flex-skill");
    if (skillSelect) skillSelect.querySelectorAll("option").forEach((option, index) => {
      option.textContent = skillLabels[code][index];
    });
    const lengthOptionLabels = {
      skates: {
        cs: staticOptionLabels.length.skates.cs,
        en: ["Skates on", "Shoes / skates off"],
        sv: ["Med skridskor", "Utan skor eller skridskor"],
        fr: ["Avec les patins", "Sans chaussures ni patins"],
        de: ["Mit Schlittschuhen", "Ohne Schuhe oder Schlittschuhe"],
        no: ["Med skøyter", "Uten sko eller skøyter"],
        da: ["Med skøjter", "Uden sko eller skøjter"],
        fi: ["Luistimet jalassa", "Ilman kenkiä tai luistimia"]
      },
      age: {
        cs: staticOptionLabels.length.age.cs,
        en: ["Youth (under 12)", "Junior (12–17)", "Senior (18+)"],
        sv: ["Ungdom (under 12)", "Junior (12–17)", "Senior (18+)"],
        fr: ["Jeunes (moins de 12 ans)", "Junior (12–17 ans)", "Senior (18 ans et plus)"],
        de: ["Jugend (unter 12)", "Junior (12–17)", "Senior (18+)"],
        no: ["Ungdom (under 12)", "Junior (12–17)", "Senior (18+)"],
        da: ["Ungdom (under 12)", "Junior (12–17)", "Senior (18+)"],
        fi: ["Nuoret (alle 12)", "Juniorit (12–17)", "Seniorit (18+)"]
      },
      position: {
        cs: staticOptionLabels.length.position.cs,
        en: ["Forward", "Defense", "Goalie / out player"],
        sv: ["Forward", "Back", "Målvakt / utespelare"],
        fr: ["Attaquant", "Défenseur", "Gardien / joueur de champ"],
        de: ["Stürmer", "Verteidiger", "Torwart / Feldspieler"],
        no: ["Løper", "Back", "Målvakt / utespiller"],
        da: ["Angriber", "Forsvarer", "Målmand / markspiller"],
        fi: ["Hyökkääjä", "Puolustaja", "Maalivahti / kenttäpelaaja"]
      }
    };
    ["skates", "age", "position"].forEach((type) => {
      const select = $(`length-${type}`);
      if (select) select.querySelectorAll("option").forEach((option, index) => {
        option.textContent = lengthOptionLabels[type][code][index];
      });
    });
    const skateOptionLabels = {
      level: {
        cs: staticOptionLabels.sharpening.level.cs,
        en: ["Beginner – learning basic skating", "Recreational – casual hockey", "Competitive – organized league play", "Youth player – age group, any experience"],
        sv: ["Nybörjare – lär dig grunderna på skridskor", "Motionär – spelar mest för nöjes skull", "Tävlingsspelare – organiserat seriespel", "Ungdomsspelare – åldersgrupp, oavsett nivå"],
        fr: ["Débutant – apprend les bases du patinage", "Loisir – joue au hockey pour le plaisir", "Compétition – joue en ligue organisée", "Jeune joueur – catégorie d’âge, tous niveaux"],
        de: ["Anfänger – lernt die Grundlagen des Laufens", "Freizeit – spielt Hockey zum Spaß", "Wettkampf – spielt in einer organisierten Liga", "Jugendspieler – Altersgruppe, unabhängig vom Niveau"],
        no: ["Nybegynner – lærer grunnleggende skøyteferdigheter", "Mosjonist – spiller hockey mest for moro skyld", "Konkurranse – spiller i organisert liga", "Ungdomsspiller – aldersgruppe, uansett erfaring"],
        da: ["Begynder – lærer grundlæggende skøjteløb", "Motionist – spiller mest hockey for hyggens skyld", "Konkurrence – spiller i organiseret liga", "Ungdomsspiller – aldersgruppe, uanset erfaring"],
        fi: ["Aloittelija – opettelee luistelun perusteita", "Harrastepelaaja – pelaa jääkiekkoa enimmäkseen huvikseen", "Kilpapelaaja – pelaa järjestetyssä sarjassa", "Nuori pelaaja – ikäryhmä, kokemuksesta riippumatta"]
      },
      ice: {
        cs: staticOptionLabels.sharpening.ice.cs,
        en: ["Hard / fast ice", "Soft / slow ice", "Mixed ice"],
        sv: ["Hård / snabb is", "Mjuk / långsam is", "Blandad is"],
        fr: ["Glace dure / rapide", "Glace souple / lente", "Glace mixte"],
        de: ["Hartes / schnelles Eis", "Weiches / langsames Eis", "Gemischtes Eis"],
        no: ["Hard / rask is", "Myk / langsom is", "Blandet is"],
        da: ["Hård / hurtig is", "Blød / langsom is", "Blandet is"],
        fi: ["Kova / nopea jää", "Pehmeä / hidas jää", "Sekajää"]
      },
      preference: {
        cs: staticOptionLabels.sharpening.preference.cs,
        en: ["Balanced grip and glide", "More grip and bite", "More glide and speed"],
        sv: ["Balanserat grepp och glid", "Mer grepp och bett", "Mer glid och fart"],
        fr: ["Accroche et glisse équilibrées", "Plus d’accroche", "Plus de glisse et de vitesse"],
        de: ["Ausgewogener Grip und Gleitfähigkeit", "Mehr Grip und Biss", "Mehr Gleiten und Geschwindigkeit"],
        no: ["Balansert grep og glid", "Mer grep og bitt", "Mer glid og fart"],
        da: ["Balanceret greb og glid", "Mere greb og bid", "Mere glid og fart"],
        fi: ["Tasapainoinen pito ja luisto", "Enemmän pitoa", "Enemmän luistoa ja nopeutta"]
      }
    };
    ["level", "ice", "preference"].forEach((type) => {
      const select = $(type === "ice" ? "ice-condition" : `skate-${type}`);
      if (select) select.querySelectorAll("option").forEach((option, index) => {
        option.textContent = skateOptionLabels[type][code][index];
      });
    });
    const sharpeningRows = {
      cs: [["Hlubší žlábek", "Chcete výrazný záběr hran", "Větší odpor; hrany mohou působit příliš ostře", "Výrazná změna oproti běžným výchozím hodnotám"], ["Větší záběr než u většího poloměru", "Upřednostňujete záběr", "Pro mnoho bruslařů horší skluz než s mělčím žlábkem", "Porovnejte s 5/8 na stejném noži a profilu"], ["Hodnota uprostřed rozmezí", "Potřebujete praktický srovnávací bod", "Nezaručuje vyvážený pocit každému hráči", "Před změnou si zaznamenejte své dojmy"], ["Mělčí žlábek", "Upřednostňujete skluz", "Může mít menší záběr než menší poloměr", "Měňte nastavení postupně a otestujte ovládání hran"], ["Ještě mělčí", "Chcete vyzkoušet plošší žlábek", "V některých zatáčkách může působit méně jistě", "Záleží na preferencích a geometrii nože"]],
      en: [["Deeper groove", "You want a strong bite feel", "More drag; may feel grabby", "A substantial change from common starting options"], ["More bite than larger ROH", "You prefer a grip-first feel", "Less glide than a shallower hollow for many skaters", "Compare with 5/8 on the same steel and profile"], ["Middle-of-range option", "You need a practical comparison point", "Not a guaranteed balance for every player", "Record how it feels before changing"], ["Shallower groove", "You prefer a glide-first feel", "May feel like less bite than a smaller ROH", "Change gradually and test edge control"], ["Shallower still", "You want to test a flatter feel", "May feel less secure in some turns", "Preference and steel geometry matter"]],
      sv: [["Djupare spår", "Du vill ha en tydlig bettkänsla", "Mer motstånd; kan kännas huggigt", "En tydlig förändring från vanliga startalternativ"], ["Mer bett än med större ROH", "Du föredrar mer grepp", "Många åkare får mindre glid än med ett grundare spår", "Jämför med 5/8 på samma skena och profil"], ["Alternativ mitt i intervallet", "Du behöver en praktisk jämförelsepunkt", "Garanterar inte balans för alla spelare", "Anteckna känslan innan du ändrar"], ["Grundare spår", "Du föredrar mer glid", "Kan kännas mindre greppig än med mindre ROH", "Ändra gradvis och testa kantkontrollen"], ["Ännu grundare", "Du vill prova en flackare känsla", "Kan kännas mindre stabilt i vissa svängar", "Preferens och skengeometri spelar roll"]],
      fr: [["Creux plus profond", "Vous recherchez une forte accroche", "Plus de résistance ; peut sembler accrocheur", "Un changement important par rapport aux points de départ courants"], ["Plus d’accroche qu’avec un ROH supérieur", "Vous privilégiez l’accroche", "Pour beaucoup, la glisse est moindre qu’avec un creux moins profond", "Comparez avec 5/8 sur la même lame et le même profil"], ["Option intermédiaire", "Vous avez besoin d’un point de comparaison pratique", "Ne garantit pas un équilibre adapté à tous", "Notez vos sensations avant de changer"], ["Creux moins profond", "Vous privilégiez la glisse", "Peut sembler moins accrocheur qu’avec un ROH inférieur", "Changez progressivement et testez le contrôle des carres"], ["Encore moins profond", "Vous souhaitez tester une sensation plus plate", "Peut sembler moins sûr dans certains virages", "Les préférences et la géométrie de la lame comptent"]],
      de: [["Tiefere Rille", "Du möchtest ein deutliches Kantengefühl", "Mehr Widerstand; kann bissig wirken", "Eine deutliche Änderung gegenüber gängigen Ausgangswerten"], ["Mehr Biss als bei größerem ROH", "Du bevorzugst mehr Kantengriff", "Für viele weniger Gleiten als mit flacherem Hohlschliff", "Vergleiche mit 5/8 auf demselben Stahl und Profil"], ["Mittlere Option", "Du brauchst einen praktischen Vergleichswert", "Garantiert nicht für jeden Spieler eine ausgewogene Abstimmung", "Notiere das Gefühl, bevor du etwas änderst"], ["Flachere Rille", "Du bevorzugst mehr Gleiten", "Kann weniger Biss bieten als ein kleinerer ROH", "Ändere schrittweise und prüfe die Kantenkontrolle"], ["Noch flacher", "Du möchtest ein flacheres Laufgefühl testen", "Kann sich in manchen Kurven weniger sicher anfühlen", "Vorlieben und Stahlgeometrie spielen eine Rolle"]],
      no: [["Dypere spor", "Du ønsker en tydelig kantfølelse", "Mer motstand; kan føles for gripevillig", "En betydelig endring fra vanlige utgangspunkter"], ["Mer grep enn med større ROH", "Du foretrekker mest mulig grep", "Mange får mindre glid enn med en grunnere uthuling", "Sammenlign med 5/8 på samme stål og profil"], ["Alternativ midt i området", "Du trenger et praktisk sammenligningspunkt", "Garanterer ikke balanse for alle spillere", "Noter hvordan det føles før du endrer"], ["Grunnere spor", "Du foretrekker mest mulig glid", "Kan kjennes mindre gripevillig enn med mindre ROH", "Endre gradvis og test kantkontrollen"], ["Enda grunnere", "Du vil teste en flatere følelse", "Kan kjennes mindre sikkert i enkelte svinger", "Preferanse og stålets geometri har betydning"]],
      da: [["Dybere rille", "Du ønsker en tydelig kantfølelse", "Mere modstand; kan føles for gribende", "En tydelig ændring fra almindelige udgangspunkter"], ["Mere greb end ved større ROH", "Du foretrækker mest muligt greb", "Mange oplever mindre glid end med en fladere rille", "Sammenlign med 5/8 på samme stål og profil"], ["Mulighed midt i intervallet", "Du har brug for et praktisk sammenligningspunkt", "Garanterer ikke balance for alle spillere", "Notér følelsen, før du ændrer noget"], ["Fladere rille", "Du foretrækker mest muligt glid", "Kan føles mindre gribende end en mindre ROH", "Ændr gradvist, og test kantkontrollen"], ["Endnu fladere", "Du vil teste en fladere følelse", "Kan føles mindre sikkert i nogle sving", "Præference og klingens geometri har betydning"]],
      fi: [["Syvempi ura", "Haluat selkeän pitävän tuntuman", "Enemmän vastusta; voi tuntua tarttuvalta", "Huomattava muutos tavallisiin lähtökohtiin verrattuna"], ["Enemmän pitoa kuin suuremmalla ROH:lla", "Pidät pitoa tärkeimpänä", "Monille vähemmän luistoa kuin matalammalla uralla", "Vertaa 5/8-uraan samoilla terillä ja samalla profiililla"], ["Keskivaiheen vaihtoehto", "Tarvitset käytännöllisen vertailukohdan", "Ei takaa kaikille sopivaa tasapainoa", "Kirjaa tuntuma ennen muutosta"], ["Matalampi ura", "Pidät luistoa tärkeimpänä", "Voi tuntua vähemmän pitävältä kuin pienemmällä ROH:lla", "Muuta vähitellen ja testaa reunojen hallintaa"], ["Vielä matalampi", "Haluat kokeilla tasaisempaa tuntumaa", "Voi tuntua epävarmemmalta joissakin käännöksissä", "Mieltymykset ja terän geometria vaikuttavat"]]
    };
    const sharpeningChart = $("sharpening-chart");
    if (sharpeningChart) sharpeningChart.querySelectorAll("tbody tr").forEach((row, index) => row.querySelectorAll("td").forEach((cell, cellIndex) => {
      if (cellIndex > 0) cell.textContent = sharpeningRows[code][index][cellIndex - 1];
    }));
    const comparisonRows = {
      cs: [["Velmi vysoký", "Nižší", "Zvolte, jen pokud potřebujete silný záběr"], ["Vysoký", "Střední až nižší", "Běžná volba se zaměřením na záběr"], ["Střední", "Střední", "Jednoduchý výchozí bod pro mnoho hráčů"], ["Střední až nižší", "Vysoký", "Možnost pro vyzkoušení lepšího skluzu"], ["Nízký", "Velmi vysoký", "Zkoušejte při jistém ovládání hran"]],
      en: [["Very high", "Lower", "Use only if you know you need strong bite"], ["High", "Medium-low", "A common grip-first choice"], ["Medium", "Medium", "Easy starting point for many players"], ["Medium-low", "High", "Good glide-first test option"], ["Low", "Very high", "Best tested with confident edges"]],
      sv: [["Mycket hög", "Lägre", "Använd bara om du vet att du behöver starkt bett"], ["Hög", "Medel-lågt", "Ett vanligt grepp-först-val"], ["Medel", "Medel", "En enkel startpunkt för många spelare"], ["Medel-lågt", "Högt", "Bra alternativ för att testa mer glid"], ["Lågt", "Mycket högt", "Testa helst med säkra kanter"]],
      fr: [["Très élevée", "Faible", "À utiliser seulement si vous avez besoin de beaucoup d’accroche"], ["Élevée", "Moyenne-faible", "Un choix courant privilégiant l’accroche"], ["Moyenne", "Moyenne", "Un point de départ simple pour beaucoup de joueurs"], ["Moyenne-faible", "Élevée", "Bon choix pour tester davantage de glisse"], ["Faible", "Très élevée", "À tester avec un bon contrôle des carres"]],
      de: [["Sehr hoch", "Geringer", "Nur wählen, wenn du starken Biss brauchst"], ["Hoch", "Mittel-niedrig", "Eine häufige Grip-orientierte Wahl"], ["Mittel", "Mittel", "Ein einfacher Ausgangspunkt für viele Spieler"], ["Mittel-niedrig", "Hoch", "Gute Option für einen Gleit-Test"], ["Niedrig", "Sehr hoch", "Am besten mit sicherer Kantenkontrolle testen"]],
      no: [["Svært høy", "Lavere", "Bruk bare hvis du vet at du trenger sterkt bitt"], ["Høy", "Middels-lav", "Et vanlig grep-først-valg"], ["Middels", "Middels", "Et enkelt utgangspunkt for mange spillere"], ["Middels-lav", "Høy", "Godt alternativ for å teste mer glid"], ["Lav", "Svært høy", "Testes best med sikre kanter"]],
      da: [["Meget høj", "Lavere", "Brug kun hvis du ved, at du har brug for stærkt bid"], ["Høj", "Mellem-lav", "Et almindeligt greb-først-valg"], ["Mellem", "Mellem", "Et enkelt udgangspunkt for mange spillere"], ["Mellem-lav", "Høj", "God mulighed for at teste mere glid"], ["Lav", "Meget høj", "Testes bedst med sikre kanter"]],
      fi: [["Erittäin korkea", "Pienempi", "Käytä vain, jos tarvitset vahvaa pitoa"], ["Korkea", "Keskitasoa pienempi", "Tavallinen pitoon painottuva valinta"], ["Keskitaso", "Keskitaso", "Helppo lähtökohta monille pelaajille"], ["Keskitasoa pienempi", "Korkea", "Hyvä vaihtoehto luiston testaamiseen"], ["Matala", "Erittäin korkea", "Testaa varmalla terien hallinnalla"]]
    };
    const comparison = $("radius-comparison");
    if (comparison) comparison.querySelectorAll("tbody tr").forEach((row, index) => row.querySelectorAll("td").forEach((cell, cellIndex) => {
      if (cellIndex > 0) cell.textContent = comparisonRows[code][index][cellIndex - 1];
    }));
    const lengthChart = $("length-chart");
    if (lengthChart) {
      const chart = {
        cs: [["Děti", "3'0\"–4'4\"", "Dětská", "36–50 in"], ["Junioři", "4'0\"–5'2\"", "Juniorská", "46–57 in"], ["Intermediate", "5'0\"–5'6\"", "Intermediate", "55–60 in"], ["Senioři", "5'4\"+", "Seniorská", "58–63 in"], ["Preference obránce", "Libovolná kategorie", "Stejná kategorie", "Přidejte přibližně 1–2 palce"]],
        en: [["Youth", "3'0\"–4'4\"", "Youth", "36–50 in"], ["Junior", "4'0\"–5'2\"", "Junior", "46–57 in"], ["Intermediate", "5'0\"–5'6\"", "Intermediate", "55–60 in"], ["Senior", "5'4\"+", "Senior", "58–63 in"], ["Defense preference", "Any category", "Same class", "Add about 1–2 in"]],
        sv: [["Ungdom", "3'0\"–4'4\"", "Ungdom", "36–50 in"], ["Junior", "4'0\"–5'2\"", "Junior", "46–57 in"], ["Intermediate", "5'0\"–5'6\"", "Intermediate", "55–60 in"], ["Senior", "5'4\"+", "Senior", "58–63 in"], ["Backpreferens", "Alla kategorier", "Samma klass", "Lägg till cirka 1–2 tum"]],
        fr: [["Jeunes", "3'0\"–4'4\"", "Jeunes", "36–50 in"], ["Junior", "4'0\"–5'2\"", "Junior", "46–57 in"], ["Intermédiaire", "5'0\"–5'6\"", "Intermédiaire", "55–60 in"], ["Senior", "5'4\"+", "Senior", "58–63 in"], ["Préférence défense", "Toutes catégories", "Même catégorie", "Ajouter environ 1–2 pouces"]],
        de: [["Jugend", "3'0\"–4'4\"", "Jugend", "36–50 in"], ["Junior", "4'0\"–5'2\"", "Junior", "46–57 in"], ["Intermediate", "5'0\"–5'6\"", "Intermediate", "55–60 in"], ["Senior", "5'4\"+", "Senior", "58–63 in"], ["Verteidiger-Präferenz", "Jede Kategorie", "Gleiche Kategorie", "Etwa 1–2 Zoll hinzufügen"]],
        no: [["Ungdom", "3'0\"–4'4\"", "Ungdom", "36–50 in"], ["Junior", "4'0\"–5'2\"", "Junior", "46–57 in"], ["Intermediate", "5'0\"–5'6\"", "Intermediate", "55–60 in"], ["Senior", "5'4\"+", "Senior", "58–63 in"], ["Backpreferanse", "Alle kategorier", "Samme klasse", "Legg til ca. 1–2 tommer"]],
        da: [["Ungdom", "3'0\"–4'4\"", "Ungdom", "36–50 in"], ["Junior", "4'0\"–5'2\"", "Junior", "46–57 in"], ["Intermediate", "5'0\"–5'6\"", "Intermediate", "55–60 in"], ["Senior", "5'4\"+", "Senior", "58–63 in"], ["Forsvarspræference", "Alle kategorier", "Samme klasse", "Tilføj ca. 1–2 tommer"]],
        fi: [["Nuoret", "3'0\"–4'4\"", "Nuoret", "36–50 in"], ["Juniorit", "4'0\"–5'2\"", "Juniorit", "46–57 in"], ["Välisarja", "5'0\"–5'6\"", "Välisarja", "55–60 in"], ["Seniorit", "5'4\"+", "Seniorit", "58–63 in"], ["Puolustajan valinta", "Kaikki luokat", "Sama luokka", "Lisää noin 1–2 tuumaa"]]
      };
      lengthChart.querySelectorAll("tbody tr").forEach((row, rowIndex) => {
        row.querySelectorAll("td").forEach((cell, cellIndex) => {
          cell.textContent = chart[code][rowIndex][cellIndex];
        });
      });
    }
    document.documentElement.lang = code === "no" ? "nb" : code;
    document.querySelectorAll("[data-language]").forEach((select) => { select.value = code; });
    const pageTitles = {
      home: {
        cs: "Průvodci a nástroje pro hokejovou výstroj | Hokejky a brusle",
        en: "Hockey Equipment Guides & Tools | Stick & Skate Setup",
        sv: "Hockeyguider och verktyg | Klubba och skridskor",
        fr: "Guides et outils de hockey | Crosse et patins",
        de: "Hockey-Ratgeber & Tools | Schläger und Schlittschuhe",
        no: "Hockeyguider og verktøy | Kølle og skøyter",
        da: "Hockeyguides og værktøjer | Stav og skøjter",
        fi: "Jääkiekon varusteoppaat ja työkalut | Maila ja luistimet"
      },
      flex: {
        cs: "Kalkulačka flexu hokejky | Jaký flex zvolit?",
        en: "Hockey Stick Flex Calculator | What Flex Should I Use?",
        sv: "Kalkylator för hockeyklubbans flex | Vilken flex ska jag välja?",
        fr: "Calculateur de flex de crosse | Quel flex choisir ?",
        de: "Hockeyschläger-Flex-Rechner | Welchen Flex sollte ich wählen?",
        no: "Kalkulator for hockeykølleflex | Hvilken flex bør jeg bruke?",
        da: "Beregner til hockeystavens flex | Hvilken flex skal jeg bruge?",
        fi: "Jääkiekkomailan flexlaskuri | Mitä flexiä käytän?"
      },
      length: {
        cs: "Kalkulačka délky hokejky | Najděte správnou délku",
        en: "Hockey Stick Length Calculator | Find the Correct Stick Length",
        sv: "Kalkylator för hockeyklubbans längd | Hitta rätt klubblängd",
        fr: "Calculateur de longueur de crosse | Trouvez la bonne longueur",
        de: "Hockeyschläger-Längenrechner | Die richtige Länge finden",
        no: "Kalkulator for hockeykøllelengde | Finn riktig lengde",
        da: "Beregner til hockeystavens længde | Find den rigtige længde",
        fi: "Jääkiekkomailan pituuslaskuri | Löydä oikea pituus"
      },
      sharpening: {
        cs: "Průvodce broušením bruslí | Žlábek, hrany a péče",
        en: "Hockey Skate Sharpening Guide | Hollow, Edges & Care",
        sv: "Guide för skridskoslipning | Skålradie, kanter och skötsel",
        fr: "Guide d’affûtage des patins | Creux, carres et entretien",
        de: "Ratgeber zum Schlittschuhschliff | Hohlschliff, Kanten und Pflege",
        no: "Guide til skøytesliping | Uthuling, kanter og vedlikehold",
        da: "Guide til skøjteslibning | Sliberadius, kanter og pleje",
        fi: "Luistinten teroitusopas | Ura, reunat ja huolto"
      },
      profiling: {
        cs: "Průvodce profilováním bruslí | Profily a geometrie",
        en: "Hockey Skate Profiling Guide | Profiles, Rocker & Evidence",
        sv: "Guide till skridskoprofilering | Rocker, profiler och fakta",
        fr: "Guide du profilage des patins | Rocker, profils et données",
        de: "Leitfaden zur Schlittschuhprofilierung | Rocker und Profile",
        no: "Guide til skøyteprofilering | Rocker, profiler og kunnskap",
        da: "Guide til skøjteprofilering | Rocker, profiler og viden",
        fi: "Luistinten profilointiopas | Rocker, profiilit ja näyttö"
      },
      about: {
        cs: "O webu | Hockey Tools",
        en: "About the Site | Hockey Tools",
        sv: "Om sajten | Hockey Tools",
        fr: "À propos du site | Hockey Tools",
        de: "Über die Website | Hockey Tools",
        no: "Om nettstedet | Hockey Tools",
        da: "Om siden | Hockey Tools",
        fi: "Tietoa sivustosta | Hockey Tools"
      }
    };
    const pageDescriptions = {
      home: {
        cs: "Porovnejte flex a délku hokejek, broušení a profily bruslí. Použijte praktické kalkulačky, průvodce se zdroji a opakovatelný postup pro testování změn.",
        en: "Compare hockey stick flex and length, skate sharpening and profiles. Use practical calculators, evidence-aware guides and a repeatable method to test changes.",
        sv: "Jämför hockeyklubbans flex och längd, skridskoslipning och profiler. Använd kalkylatorer, källmedvetna guider och en metod för att testa ändringar.",
        fr: "Comparez le flex et la longueur des crosses, l’affûtage et les profils de patins. Utilisez nos calculateurs, guides sourcés et méthode de test.",
        de: "Vergleichen Sie Schläger-Flex und -Länge, Schlittschuhschliff und Profile. Nutzen Sie Rechner, quellenbasierte Ratgeber und eine Methode zum Testen.",
        no: "Sammenlign kølleflex og -lengde, skøytesliping og profiler. Bruk kalkulatorer, kildebevisste guider og en metode for å teste endringer.",
        da: "Sammenlign stavflex og -længde, skøjteslibning og profiler. Brug beregnere, kildebevidste guides og en metode til at teste ændringer.",
        fi: "Vertaa mailan flexiä ja pituutta, luistinten teroitusta ja profiileja. Käytä laskureita, lähteistettyjä oppaita ja testausmenetelmää."
      },
      flex: {
        cs: "Odhadněte výchozí flex hokejky podle hmotnosti, výšky, věku a herního stylu. Před výběrem porovnejte blízké možnosti.",
        en: "Use our hockey stick flex calculator to find your recommended flex and range. Compare youth and senior hockey stick flex charts for your weight, height, age and style.",
        sv: "Använd vår kalkylator för hockeyklubbans flex för att hitta rekommenderad flex och intervall utifrån vikt, längd, ålder och spelstil.",
        fr: "Utilisez notre calculateur de flex de crosse pour trouver le flex et la fourchette recommandés selon votre poids, votre taille, votre âge et votre style.",
        de: "Nutze unseren Hockeyschläger-Flex-Rechner für eine Empfehlung und einen passenden Bereich anhand von Gewicht, Größe, Alter und Spielstil.",
        no: "Bruk kalkulatoren for hockeykølleflex for å finne anbefalt flex og intervall ut fra vekt, høyde, alder og spillestil.",
        da: "Brug beregneren til hockeystavens flex for at finde anbefalet flex og interval ud fra vægt, højde, alder og spillestil.",
        fi: "Käytä jääkiekkomailan flexlaskuria löytääksesi suositellun flexin ja vaihteluvälin painosi, pituutesi, ikäsi ja pelityylisi perusteella."
      },
      length: {
        cs: "Odhadněte délku hokejky podle výšky hráče, bruslí, věku a pozice a potom ji zkontrolujte v přirozeném bruslařském postoji.",
        en: "Use our hockey stick length calculator to find the correct stick length for your height, skates, age group and position. Includes a hockey stick sizing chart and buying guide.",
        sv: "Använd vår kalkylator för hockeyklubbans längd för att hitta rätt klubblängd utifrån längd, skridskor, åldersgrupp och position. Innehåller storlekstabell och köpguide.",
        fr: "Utilisez notre calculateur de longueur de crosse pour trouver la bonne longueur selon votre taille, vos patins, votre âge et votre position. Avec tableau des tailles et guide d’achat.",
        de: "Nutze unseren Hockeyschläger-Längenrechner für die richtige Länge anhand von Größe, Schlittschuhen, Alter und Position. Mit Größentabelle und Kaufberatung.",
        no: "Bruk kalkulatoren for hockeykøllelengde for å finne riktig lengde ut fra høyde, skøyter, aldersgruppe og posisjon. Inneholder størrelsestabell og kjøpsguide.",
        da: "Brug beregneren til hockeystavens længde for at finde den rigtige længde ud fra højde, skøjter, aldersgruppe og position. Indeholder størrelsestabel og købsvejledning.",
        fi: "Käytä mailan pituuslaskuria löytääksesi oikean pituuden pituutesi, luistinten, ikäryhmäsi ja pelipaikkasi perusteella. Mukana kokotaulukko ja osto-opas."
      },
      sharpening: {
        cs: "Porovnejte poloměry žlábku z hlediska záběru a skluzu a použijte kalkulačku k nalezení výchozí hodnoty.",
        en: "Use this hockey skate sharpening guide to find the best hollow for your weight, skill, ice and grip or glide preference.",
        sv: "Använd den här guiden för skridskoslipning för att hitta rätt skålradie utifrån vikt, nivå, is och preferens för grepp eller glid.",
        fr: "Utilisez ce guide d’affûtage des patins pour trouver le meilleur rayon selon votre poids, votre niveau, la glace et votre préférence d’accroche ou de glisse.",
        de: "Nutze diesen Leitfaden zum Schlittschuhschliff, um den passenden Hohlschliff anhand von Gewicht, Niveau, Eis und Grip- oder Gleitvorliebe zu finden.",
        no: "Bruk denne guiden til skøytesliping for å finne riktig slipeprofil ut fra vekt, nivå, is og preferanse for grep eller glid.",
        da: "Brug denne guide til skøjteslibning for at finde den bedste sliberadius ud fra vægt, niveau, is og ønske om greb eller glid.",
        fi: "Käytä tätä luistinten teroitusopasta löytääksesi sopivan teroitusuran painosi, taitosi, jään ja pito- tai luistotoiveesi perusteella."
      },
      profiling: {
        cs: "Porovnejte profily bruslí a seznamte se s jejich geometrií, výzkumem a postupem při testování změny.",
        en: "Compare single, Quad, Zuperior, Detroit and Ellipse skate profiles. Learn the history, geometry, research limits and how to test a profile change.",
        sv: "Jämför enkelradie, Quad, Zuperior, Detroit och Ellipse. Läs om historik, geometri, forskningsläget och hur du testar en profiländring.",
        fr: "Comparez les profils simple rayon, Quad, Zuperior, Detroit et Ellipse. Histoire, géométrie, limites des études et méthode de test.",
        de: "Vergleichen Sie Einzelradius, Quad, Zuperior, Detroit und Ellipse. Geschichte, Geometrie, Forschungsstand und Profiländerungen testen.",
        no: "Sammenlign enkeltradius, Quad, Zuperior, Detroit og Ellipse. Les om historie, geometri, forskning og testing av profilendringer.",
        da: "Sammenlign enkelt-radius, Quad, Zuperior, Detroit og Ellipse. Læs om historie, geometri, forskning og test af profilændringer.",
        fi: "Vertaa yksisäde-, Quad-, Zuperior-, Detroit- ja Ellipse-profiileja. Historia, geometria, tutkimusnäyttö ja muutoksen testaaminen."
      },
      about: {
        cs: "Seznamte se s Gabbem a Martinem, kteří stojí za Hockey Tools, a s jejich přístupem k hokejové výstroji.",
        en: "Meet Gabriel and Martin behind Hockey Tools and learn about our fact-based approach to hockey sticks, hockey skates, skate profiling, sharpening and player development.",
        sv: "Lär känna Gabriel och Martin bakom Hockey Tools och upptäck hur vi arbetar faktabaserat med hockeyklubbor, flex, hockeyskridskor, skridskoprofilering och slipning.",
        fr: "Découvrez Gabriel et Martin derrière Hockey Tools et notre approche factuelle des crosses, des patins, du profilage, de l’affûtage et du développement des joueurs.",
        de: "Lerne Gabriel und Martin hinter Hockey Tools kennen und erfahre mehr über unseren faktenbasierten Ansatz zu Hockeyschlägern, Schlittschuhen, Profilierung, Schliff und Spielerentwicklung.",
        no: "Bli kjent med Gabriel og Martin bak Hockey Tools, og les om vår faktabaserte tilnærming til hockeykøller, skøyter, profilering, sliping og spillerutvikling.",
        da: "Mød Gabriel og Martin bag Hockey Tools, og læs om vores faktabaserede tilgang til hockeystave, skøjter, profilering, slibning og spillerudvikling.",
        fi: "Tutustu Hockey Toolsin Gabrielin ja Martinin taustaan sekä tietopohjaiseen lähestymistapaan jääkiekkomailoihin, luistimiin, profilointiin, teroitukseen ja pelaajan kehittymiseen."
      }
    };
    const currentPage = document.body.dataset.page;
    if (currentPage === "404") {
      const homeLink = document.querySelector("[data-home-link]");
      if (homeLink) homeLink.href = code === "en" ? "/" : `/${code}/`;
      const brandLink = document.querySelector(".site-header .brand");
      if (brandLink) brandLink.href = code === "en" ? "/" : `/${code}/`;
    }
    if (!localizedRoute && pageTitles[currentPage]) document.title = pageTitles[currentPage][code];
    const description = document.querySelector('meta[name="description"]');
    if (!localizedRoute && description && pageDescriptions[currentPage]) description.content = pageDescriptions[currentPage][code];
    document.querySelectorAll(".site-header nav a").forEach((link, index) => {
      if (currentPage === "404" && index < primaryNavigationSlugs.length) {
        link.href = primaryNavigationPath(code, primaryNavigationSlugs[index]);
        link.textContent = navigationLabels[code][index];
        return;
      }
      const href = link.getAttribute("href") || "";
      if (href.includes("flex")) link.textContent = t.flex;
      if (href.includes("length")) link.textContent = t.length;
      if (href.includes("sharpening")) link.textContent = t.skates;
      if (href.includes("profiling")) link.textContent = t.profiling;
      if (link.hasAttribute("data-sticks-nav")) link.textContent = t.sticks;
      if (link.hasAttribute("data-calculators-nav")) link.textContent = navigationLabels[code][primaryNavigationSlugs.indexOf("calculators")];
      if (href.includes("about-site")) link.textContent = t.about;
    });
    document.querySelectorAll(".site-footer").forEach((footer) => {
      const footerLinks = footer.querySelector("div:last-child");
      if (!footerLinks) return;
      let footerNav = footerLinks.querySelector("[data-footer-nav]");
      if (!footerNav) {
        footerLinks.replaceChildren();
        footerNav = document.createElement("nav");
        footerNav.className = "footer-navigation";
        footerNav.setAttribute("data-footer-nav", "");
        footerNav.setAttribute("data-no-translate", "");
        primaryNavigationSlugs.forEach(() => footerNav.appendChild(document.createElement("a")));
        footerLinks.appendChild(footerNav);
      }
      const menuLinks = footerNav.querySelectorAll("a");
      if (menuLinks.length !== primaryNavigationSlugs.length) throw new Error("Footer navigation has an invalid number of links.");
      footerNav.setAttribute("aria-label", translateText("Main navigation", code));
      menuLinks.forEach((link, index) => {
        link.href = primaryNavigationPath(code, primaryNavigationSlugs[index]);
        link.textContent = navigationLabels[code][index];
      });
      const instagramLabel = {
        cs: "Sledujte Hockey Tools na Instagramu",
        en: "Follow Hockey Tools on Instagram",
        sv: "Följ Hockey Tools på Instagram",
        no: "Følg Hockey Tools på Instagram",
        da: "Følg Hockey Tools på Instagram",
        fi: "Seuraa Hockey Toolsia Instagramissa",
        de: "Hockey Tools auf Instagram folgen",
        fr: "Suivre Hockey Tools sur Instagram"
      }[code];
      let instagramLink = footerLinks.querySelector("[data-instagram-link]");
      if (!instagramLink) {
        instagramLink = document.createElement("a");
        instagramLink.className = "social-link";
        instagramLink.dataset.instagramLink = "true";
        instagramLink.href = "https://www.instagram.com/msjoberg1/";
        instagramLink.target = "_blank";
        instagramLink.rel = "noopener noreferrer";
        instagramLink.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.25" cy="6.75" r="1.25" fill="currentColor"/></svg><span>Instagram</span>';
        footerLinks.appendChild(instagramLink);
      }
      instagramLink.setAttribute("aria-label", instagramLabel);
    });
    const label = document.querySelector(".language-picker span");
    if (label) label.textContent = t.language;
    const resultLabel = document.querySelector(".result-label");
    if (resultLabel) {
      const resultLabels = {
        flex: { en: "Your recommendation", sv: "Din rekommendation", fr: "Votre recommandation", de: "Deine Empfehlung", no: "Din anbefaling", da: "Din anbefaling", fi: "Suosituksesi", cs: "Vaše doporučení" },
        length: { en: "Recommended stick length", sv: "Rekommenderad klubblängd", fr: "Longueur de crosse recommandée", de: "Empfohlene Schlägerlänge", no: "Anbefalt køllelengde", da: "Anbefalet stavlængde", fi: "Suositeltu mailan pituus", cs: "Doporučená délka hokejky" },
        sharpening: { en: "Recommended hollow radius", sv: "Rekommenderad skålradie", fr: "Rayon recommandé", de: "Empfohlener Hohlschliff", no: "Anbefalt sliperadius", da: "Anbefalet sliberadius", fi: "Suositeltu teroitussäde", cs: "Doporučený poloměr žlábku" }
      };
      resultLabel.textContent = resultLabels[currentPage]?.[code] || t.recommended;
    }
    const heading = document.querySelector(".tool-hero h1");
    if (heading && !localizedRoute) {
      const headings = {
        flex: ["Hockey Stick Flex Calculator", "Kalkylator för klubflex", "Calculateur de flex de crosse", "Schläger-Flex-Rechner", "Kalkulator for hockeykølleflex", "Beregner til hockeystavens flex", "Jääkiekkomailan flexlaskuri"],
        length: ["Hockey Stick Length Calculator", "Kalkylator för klubblängd", "Calculateur de longueur de crosse", "Schlägerlängen-Rechner", "Kalkulator for hockeykøllelengde", "Beregner til hockeystavens længde", "Jääkiekkomailan pituuslaskuri"],
        sharpening: ["Hockey Skate Sharpening Guide", "Guide för skridskoslipning", "Guide d’affûtage des patins", "Leitfaden zum Schlittschuhschliff", "Guide til skøytesliping", "Guide til skøjteslibning", "Luistinten teroitusopas"],
        profiling: ["Skate Profiling", "Skridskoprofilering", "Profilage des patins", "Schlittschuhprofilierung", "Skøyteprofilering", "Skøjteprofilering", "Luistimen profilointi"]
      };
      const czechHeadings = { flex: "Kalkulačka flexu hokejky", length: "Kalkulačka délky hokejky", sharpening: "Průvodce broušením bruslí", profiling: "Profilování bruslí" };
      if (code === "cs" && czechHeadings[currentPage]) heading.textContent = czechHeadings[currentPage];
      else if (headings[currentPage]) heading.textContent = headings[currentPage][{ en: 0, sv: 1, fr: 2, de: 3, no: 4, da: 5, fi: 6 }[code]];
    }
    if (heading && localizedRoute) {
      const localizedHeading = document.querySelector('meta[name="ht:heading"]');
      if (localizedHeading) heading.textContent = localizedHeading.content.split(" | ")[0];
    }
    if (currentPage === "sharpening") {
      const bandLabel = $("hollow-range-label");
      if (bandLabel) bandLabel.textContent = sharpeningBandLabels[code] || sharpeningBandLabels.en;
    }
    formatMeasurementsInElement(document.body, code, currentPage);
    formatMeasurementMetadata(code, currentPage);
  };

  document.querySelectorAll("[data-language]").forEach((select) => select.addEventListener("change", () => {
    if (document.body.dataset.page === "sticks") {
      const languagePath = select.value === "en" ? "" : `/${select.value}`;
      const targetPath = `${languagePath}/${translations[select.value].sticksSlug}/`;
      location.assign(`${targetPath}${location.search}${location.hash}`);
      return;
    }
    if (localizedRoute) {
      const targetPath = localizedRouteMatch
        ? select.value === "en"
          ? location.pathname.replace(/^\/(?:sv|no|da|fi|de|fr|cs)(?=\/|$)/, "")
          : location.pathname.replace(/^\/(?:sv|no|da|fi|de|fr|cs)(?=\/|$)/, `/${select.value}`)
        : select.value === "en" ? location.pathname : `/${select.value}${location.pathname}`;
      location.assign(`${targetPath}${location.search}${location.hash}`);
      return;
    }
    localStorage.setItem("hockeytools-language", select.value);
    applyLanguage(select.value);
  }));
  applyLanguage(language);
  if (!localizedRoute && location.hash === "#advertising") {
    document.getElementById("advertising")?.scrollIntoView();
  }

  const activeLanguage = () => document.querySelector("[data-language]")?.value || localStorage.getItem("hockeytools-language") || "en";
  const flexConceptAltText = {
    cs: "Diagram porovnává ohyb hokejky při zatížení a vliv zkrácení na její tuhost",
    en: "Hockey stick flex diagram comparing shaft bending under load with the effect of cutting a stick shorter",
    sv: "Diagram som visar böjning av hockeyklubban under belastning och hur en kortare klubba känns styvare",
    no: "Diagram som viser bøying av hockeykøllen under belastning og hvordan en kortere kølle føles stivere",
    da: "Diagram der viser bøjning af hockeystavens skaft under belastning og hvordan en kortere stav føles stivere",
    fi: "Kaavio, joka näyttää jääkiekkomailan taivutuksen kuormituksen alla ja miten lyhyempi maila tuntuu jäykemmältä",
    de: "Diagramm zur Biegung eines Hockeyschläger-Schafts unter Belastung und zum Effekt eines kürzeren Schlägers",
    fr: "Diagramme de flexion du manche de crosse de hockey sous charge et effet d’une crosse plus courte"
  };
  const flexConceptTitleText = {
    cs: "Flex hokejky a vliv zkrácení",
    en: "Hockey Stick Flex and Shaft Cutting Diagram",
    sv: "Diagram för hockeyklubbans flex och kapning",
    no: "Diagram for hockeykøllens flex og kapping",
    da: "Diagram for hockeystavens flex og afkortning",
    fi: "Jääkiekkomailan flexin ja katkaisun kaavio",
    de: "Diagramm zu Hockeyschläger-Flex und Kürzen",
    fr: "Diagramme du flex et de la coupe de crosse de hockey"
  };
  const flexConceptImage = document.querySelector("[data-flex-concept-image]");
  const updateFlexConceptImage = () => {
    if (!flexConceptImage) return;
    const code = activeLanguage();
    const suffix = code === "en" ? "" : `-${code}`;
    flexConceptImage.src = `../assets/hockey-stick-flex-load-and-cutting${suffix}.svg`;
    flexConceptImage.alt = flexConceptAltText[code] || flexConceptAltText.en;
    flexConceptImage.title = flexConceptTitleText[code] || flexConceptTitleText.en;
  };
  updateFlexConceptImage();
  document.querySelectorAll("[data-language]").forEach((select) => {
    select.addEventListener("change", () => setTimeout(updateFlexConceptImage, 0));
  });
  const hollowConceptImage = document.querySelector("[data-hollow-concept-image]");
  const hollowAltText = {
    cs: "Porovnání příčného řezu žlábků o poloměru 5/8 a 1/2 palce",
    en: "5/8 inch versus 1/2 inch skate sharpening hollow cross-section comparison",
    sv: "Jämförelse av 5/8 tum och 1/2 tum i tvärsnitt av skridskoslipning",
    no: "Sammenligning av 5/8 tomme og 1/2 tomme i tverrsnitt av skøytesliping",
    da: "Sammenligning af 5/8 tomme og 1/2 tomme i tværsnit af skøjteslibning",
    fi: "5/8 tuuman ja 1/2 tuuman luistinteräuran poikkileikkausvertailu",
    de: "Querschnittsvergleich des Schlittschuhhohlschliffs mit 5/8 Zoll und 1/2 Zoll",
    fr: "Comparaison en coupe des creux d’affûtage 5/8 pouce et 1/2 pouce"
  };
  const hollowTitleText = {
    cs: "Porovnání žlábků 5/8 a 1/2 palce",
    en: "5/8 Inch vs 1/2 Inch Skate Sharpening Hollow",
    sv: "Jämförelse av skålradierna 5/8 tum och 1/2 tum",
    no: "Sammenligning av slipeprofilene 5/8 tomme og 1/2 tomme",
    da: "Sammenligning af skålradierne 5/8 tomme og 1/2 tomme",
    fi: "Luistinteräurien 5/8 tuuma ja 1/2 tuuma vertailu",
    de: "Vergleich der Schlittschuh-Hohlschliffe 5/8 Zoll und 1/2 Zoll",
    fr: "Comparaison des creux d’affûtage 5/8 pouce et 1/2 pouce"
  };
  const weightConceptImage = document.querySelector("[data-weight-concept-image]");
  const weightAltText = {
    cs: "Diagram úpravy flexu podle hmotnosti, síly, herního stylu a konečné délky hokejky",
    en: "Hockey stick flex adjustment diagram based on weight strength playing style and final stick length",
    sv: "Diagram som visar hur vikt, styrka, spelstil och slutlig klubblängd påverkar klubbflexen",
    no: "Diagram som viser hvordan vekt, styrke, spillestil og endelig køllelengde påvirker kølleflexen",
    da: "Diagram der viser hvordan vægt, styrke, spillestil og endelig stavlængde påvirker stavflex",
    fi: "Kaavio mailan flexin säätämisestä painon, voiman, pelityylin ja lopullisen pituuden perusteella",
    de: "Diagramm zur Anpassung des Schläger-Flex anhand von Gewicht, Kraft, Spielstil und endgültiger Länge",
    fr: "Diagramme d’ajustement du flex selon le poids, la force, le style de jeu et la longueur finale"
  };
  const weightTitleText = {
    cs: "Faktory pro úpravu flexu podle hmotnosti",
    en: "Hockey Stick Flex by Weight Adjustment Factors",
    sv: "Faktorer som justerar klubbflexen utifrån vikt",
    no: "Faktorer som justerer kølleflexen ut fra vekt",
    da: "Faktorer der justerer stavflex ud fra vægt",
    fi: "Painoon perustuvan mailaflexin säätötekijät",
    de: "Faktoren zur Anpassung des Schläger-Flex anhand des Gewichts",
    fr: "Facteurs d’ajustement du flex de crosse selon le poids"
  };
  const updateConceptMetadata = () => {
    const code = activeLanguage();
    if (hollowConceptImage) {
      const suffix = code === "en" ? "" : `-${code}`;
      hollowConceptImage.src = `../assets/skate-hollow-5-8-inch-vs-1-2-inch${suffix}.svg?v=2`;
      hollowConceptImage.alt = hollowAltText[code] || hollowAltText.en;
      hollowConceptImage.title = hollowTitleText[code] || hollowTitleText.en;
    }
    if (weightConceptImage) {
      const suffix = code === "en" ? "" : `-${code}`;
      weightConceptImage.src = `../assets/hockey-stick-flex-weight-adjustment${suffix}.svg`;
      weightConceptImage.alt = weightAltText[code] || weightAltText.en;
      weightConceptImage.title = weightTitleText[code] || weightTitleText.en;
    }
  };
  updateConceptMetadata();
  document.querySelectorAll("[data-language]").forEach((select) => {
    select.addEventListener("change", () => setTimeout(updateConceptMetadata, 0));
  });
  const embedCodeElement = $("flex-embed-code");
  if (embedCodeElement) {
    const updateEmbedCode = () => {
      const code = activeLanguage();
      const localePath = code === "en" ? "" : `${code}/`;
      const embedUrl = `https://hockeytools.org/${localePath}flex-calculator/?embed=1`;
      const title = (document.querySelector("h1")?.textContent.trim() || "Hockey Tools flex calculator")
        .replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      embedCodeElement.textContent = [
        "<style>",
        ".hockeytools-flex-embed{display:block;width:100%;height:760px;border:0;border-radius:16px}",
        "@media(max-width:720px){.hockeytools-flex-embed{height:1100px}}",
        "</style>",
        `<iframe class="hockeytools-flex-embed" src="${embedUrl}" title="${title}" loading="lazy"></iframe>`
      ].join("\n");
    };

    updateEmbedCode();
    document.querySelector("[data-language]")?.addEventListener("change", () => {
      if (!localizedRoute) updateEmbedCode();
    });

    const copyButton = $("copy-flex-embed-code");
    const copyStatus = $("flex-embed-copy-status");
    copyButton?.addEventListener("click", async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
        await navigator.clipboard.writeText(embedCodeElement.textContent || "");
        if (copyStatus) copyStatus.textContent = translateText("Embed code copied to clipboard.", activeLanguage(), "flex");
      } catch {
        if (copyStatus) copyStatus.textContent = translateText("Copy failed. Select and copy the code manually.", activeLanguage(), "flex");
      }
    });
  }

  const resultMessage = (messages) => messages[activeLanguage()] || messages.en;
  const calculationCopy = {
    cs: {
      title: "Jak se doporučení počítá", inputs: "Použité údaje", steps: "Výpočet krok za krokem", formula: "Použitý model",
      uncertainty: "Nejistota", sensitivity: "Citlivost", rounding: "Zaokrouhlování používá JavaScript Math.round; přesné poloviny se zaokrouhlují směrem ke kladnému nekonečnu.", limits: "Co model nezohledňuje", alternative: "Alternativní model",
      confidence: "Spolehlivost: nízká", notProvided: "nezadáno",
      noLengthAdjustment: "Konečná délka nebyla zadána; referenční délka je 152 cm",
      input: { weight: "Hmotnost", height: "Výška", length: "Konečná délka hokejky", age: "Věková kategorie", skill: "Úroveň dovedností", style: "Herní styl", footwear: "Brusle", position: "Post", ice: "Led", preference: "Preference" },
      flex: {
        formula: "Základ = tělesná hmotnost v librách ÷ 2. Herní styl: rychlá střela −5, silová střela +5, kontrola puku −2,5; věk: děti −10, junioři −5; dovednosti: začátečník −5, soutěžní hráč +2,5, elita +5; výška: pod 62 palců −5, nad 74 palců +5. Úprava podle konečné délky = zaokrouhlit(((152 cm − délka) ÷ 2,54) × 3). Součet zaokrouhlit na nejbližší násobek 5; minimum je 5. Ostatní volby přidávají 0.",
        row: { base: "Pravidlo podle hmotnosti (lb ÷ 2)", style: "Úprava podle herního stylu", age: "Úprava podle věkové kategorie", skill: "Úprava podle dovedností", height: "Úprava podle výšky", length: "Úprava podle délky hokejky", subtotal: "Upravený součet před zaokrouhlením", final: "Zaokrouhlení na nejbližších 5; minimum 5", baseline: "Výchozí hodnota pouze podle hmotnosti, zaokrouhlená na 5" },
        uncertainty: "Pravidlo poloviny tělesné hmotnosti v librách i jednotlivé úpravy jsou pevná orientační pravidla, nikoli standardizovaný test flexu nebo údaje konkrétního výrobce. Rozmezí ±5 je praktické testovací rozmezí, nikoli statistický interval spolehlivosti.",
        sensitivity: "Každá libra přidává 0,5 k nezaokrouhlenému základu; změna konečné délky hokejky o 1 cm změní její korekci přibližně o −1,18 před zaokrouhlením na celé číslo. Překročení 62 nebo 74 palců změní korekci výšky o 5 bodů; konečný výsledek se mění v krocích po 5.",
        limits: "Model nezohledňuje značku ani model hokejky, konstrukci hole, bod ohybu, skutečné zkrácení nebo prodloužení, polohu rukou, sílu, techniku střelby ani test flexu výrobce. Tyto faktory mohou změnit vnímanou tuhost hokejky.",
        alternative: "Použijte pouze tělesnou hmotnost v librách ÷ 2 a zaokrouhlete na nejbližší násobek 5. Věk, výška, dovednosti, herní styl a délka po zkrácení se nezohlední, výchozí hodnota se proto může lišit."
      },
      length: {
        formula: "Výška v palcích = výška v cm ÷ 2,54. Odečtěte 8 palců pro děti, 9 palců pro juniory nebo 10 palců pro seniory; bez bruslí odečtěte 1,5 palce; pro obránce přičtěte 2 palce nebo pro brankáře / hráče v poli odečtěte 1 palec. Zaokrouhlete na nejbližší palec, minimálně 30 palců. Převeďte na cm; zobrazené rozmezí je ±2 palce.",
        row: { conversion: "Převod výšky (cm ÷ 2,54)", age: "Odpočet podle věkové kategorie", footwear: "Úprava bez bruslí", position: "Úprava podle postu", subtotal: "Délka před zaokrouhlením", final: "Zaokrouhlení na nejbližší palec; minimum 30 palců", centimeters: "Převod doporučení na cm", band: "Zobrazené testovací rozmezí ±2 palce" },
        uncertainty: "Věkové odpočty, úpravy podle obutí a postu, zaokrouhlení na palce a rozmezí ±2 palce jsou pevná orientační pravidla výběru, nikoli ověřený univerzální standard. Rozmezí není statistický interval spolehlivosti.",
        sensitivity: "Každý 1 cm výšky přidává přibližně 0,394 palce před zaokrouhlením. Zobrazená délka se změní až při překročení hranice zaokrouhlení; volba věku, obutí a postu způsobuje pevné skokové změny.",
        limits: "Model nezohledňuje proporce trupu, paží a nohou, úhel čepele (lie), postoj, model hokejky, osobní preference, růst ani specifickou konstrukci brankářské hokejky. Úprava pro brankáře / hráče v poli není modelem pro výběr velikosti brankářské hokejky.",
        alternative: "Obujte brusle, postavte se přirozeně s čepelí na ledě a porovnejte konec hole s výškou mezi bradou a nosem. Jde o vizuální kontrolu, nikoli přesný rozměr."
      },
      sharpening: {
        formula: "Začněte na 5/8 palce. Hmotnost: pod 120 lb +1/8 palce; nad 210 lb −1/8 palce. Preference: záběr −1/8 palce, skluz +1/8 palce. Led: tvrdý +1/8 palce, měkký −1/8 palce. Dovednosti: začátečník / mladý hráč +1/8 palce, soutěžní hráč −1/8 palce. Součet omezte na 3/8–7/8 palce.",
        row: { base: "Výchozí žlábek", weight: "Úprava podle hmotnosti", skill: "Úprava podle dovedností", ice: "Úprava podle ledu", preference: "Úprava podle preference", subtotal: "Hodnota před omezením", final: "Omezení na 3/8–7/8 palce", band: "Navržené testovací rozmezí sousedních hodnot (±1/8 palce)" },
        uncertainty: "Výchozí hodnota 5/8 palce, hmotnostní hranice 120/210 lb a úpravy o ±1/8 palce jsou pevná orientační pravidla, nikoli změřené optimum. Pravidlo hmotnosti vede pod 120 lb k mělčímu a nad 210 lb k hlubšímu žlábku; brusič může doporučit něco jiného. Testovací rozmezí není statistické.",
        sensitivity: "Každá aktivní úprava změní surovou hodnotu o jeden krok 1/8 palce. Pravidlo hmotnosti se na hranicích 120/210 lb skokově mění; omezení udržuje doporučení mezi 3/8 a 7/8 palce.",
        limits: "Model nezohledňuje šířku, výšku ani materiál nože, stav hran, brusku ani brusiče, přesnou tvrdost nebo teplotu ledu, techniku bruslení ani váš předchozí žlábek. Hmotnostní hranice navíc způsobují náhlé změny kolem 120 a 210 lb.",
        alternative: "Začněte na 5/8 palce bez úprav podle hmotnosti, dovedností a ledu a poté měňte vždy o jeden krok 1/8 palce podle skutečného záběru a skluzu. Kvalifikovaný brusič může doporučit jiný výchozí žlábek."
      }
    },
    en: {
      title: "Calculation breakdown", inputs: "Inputs used", steps: "Step-by-step calculation", formula: "Model used",
      uncertainty: "Uncertainty", sensitivity: "Sensitivity", rounding: "Rounding uses JavaScript Math.round; exact half-values round toward positive infinity.", limits: "Not included", alternative: "Alternative model",
      confidence: "Confidence: Low", notProvided: "not entered",
      noLengthAdjustment: "No final length entered; 152 cm is the reference",
      input: { weight: "Weight", height: "Height", length: "Final stick length", age: "Age group", skill: "Skill level", style: "Playing style", footwear: "Skates", position: "Position", ice: "Ice", preference: "Preference" },
      flex: {
        formula: "Base = body weight in lb ÷ 2. Style: quick release −5, power +5, control −2.5; age: youth −10, junior −5; skill: beginner −5, competitive +2.5, elite +5; height: below 62 in −5, above 74 in +5. Final length adjustment = round(((152 cm − length) ÷ 2.54) × 3). Round total to the nearest 5; minimum 5. Unlisted categories add 0.",
        row: { base: "Weight rule (lb ÷ 2)", style: "Style adjustment", age: "Age-group adjustment", skill: "Skill adjustment", height: "Height adjustment", length: "Length adjustment", subtotal: "Adjusted total before rounding", final: "Round to nearest 5; minimum 5", baseline: "Weight-only baseline, rounded to 5" },
        uncertainty: "The half-body-weight rule and each modifier are hard-coded heuristics, not a standardized flex test or manufacturer-specific data. The ±5 range is a practical test band, not a statistical confidence interval.",
        sensitivity: "Each 1 lb adds 0.5 to the unrounded base; 1 cm of final stick length changes its modifier by about −1.18 before integer rounding. Crossing 62 or 74 in changes the height modifier by 5 points; the final result moves in 5-point steps.",
        limits: "The model does not include stick brand/model, shaft construction, kick point, actual cut or extension, hand position, strength, shooting technique, or the manufacturer's flex test. These can change perceived stiffness.",
        alternative: "Use only body weight in pounds ÷ 2, rounded to the nearest 5. This ignores age, height, skill, style and cut length, so it may produce a different starting value."
      },
      length: {
        formula: "Height in inches = height in cm ÷ 2.54. Subtract 8 in for youth, 9 in for junior or 10 in for senior; subtract 1.5 in without skates; add 2 in for defense or subtract 1 in for goalie/out player. Round to the nearest inch, with a 30 in minimum. Convert to cm; the displayed band is ±2 in.",
        row: { conversion: "Height conversion (cm ÷ 2.54)", age: "Age-group offset", footwear: "Skates-off adjustment", position: "Position adjustment", subtotal: "Length before rounding", final: "Round to nearest inch; minimum 30 in", centimeters: "Convert recommendation to cm", band: "Displayed ±2 in test band" },
        uncertainty: "Age offsets, footwear/position adjustments, inch rounding and the ±2 in band are fixed fitting heuristics, not a validated universal standard. The band is not a statistical confidence interval.",
        sensitivity: "Each 1 cm of height adds about 0.394 in before inch rounding. The displayed length changes only when a rounding boundary is crossed; age, footwear and position choices create fixed step changes.",
        limits: "The model does not include torso, arm or leg proportions, blade lie, stance, stick model, personal preference, growth, or goalie-specific stick design. The goalie/out-player offset is not a goalie-stick sizing model.",
        alternative: "Wear skates, stand naturally with the blade flat, and compare the shaft top with chin-to-nose height. This visual check has no single exact measurement."
      },
      sharpening: {
        formula: "Start at 5/8 in. Weight: below 120 lb +1/8 in; above 210 lb −1/8 in. Preference: grip −1/8 in, glide +1/8 in. Ice: hard +1/8 in, soft −1/8 in. Skill: beginner/youth +1/8 in, competitive −1/8 in. Clamp the sum to 3/8–7/8 in.",
        row: { base: "Starting hollow", weight: "Weight adjustment", skill: "Skill adjustment", ice: "Ice adjustment", preference: "Preference adjustment", subtotal: "Value before clamp", final: "Clamp to 3/8–7/8 in", band: "Suggested adjacent test band (±1/8 in)" },
        uncertainty: "The 5/8 in baseline, 120/210 lb cutoffs and ±1/8 in adjustments are hard-coded heuristics, not a measured optimum. The weight rule makes the hollow shallower below 120 lb and deeper above 210 lb; this may differ from a sharpener's advice. The test band is not statistical.",
        sensitivity: "Each active adjustment changes the raw value by one 1/8 in step. The weight rule changes abruptly at its 120/210 lb cutoffs; clamping prevents recommendations outside 3/8–7/8 in.",
        limits: "The model does not include blade width/height and steel, edge condition, sharpening machine or technician, exact ice hardness/temperature, skating technique, or your previous hollow. The weight cutoffs also cause abrupt changes around 120 and 210 lb.",
        alternative: "Start at 5/8 in without weight, skill or ice corrections, then change one 1/8 in step based on actual grip and glide. A qualified sharpener may recommend another starting hollow."
      }
    },
    sv: {
      title: "Så räknas rekommendationen ut", inputs: "Indata", steps: "Beräkningssteg", formula: "Modell som används",
      uncertainty: "Osäkerhet", sensitivity: "Känslighet", rounding: "Avrundningen följer JavaScript Math.round; exakta halvvärden avrundas mot +∞.", limits: "Faktorer som inte ingår", alternative: "Alternativ modell",
      confidence: "Tillförlitlighet: låg", notProvided: "inte angiven",
      noLengthAdjustment: "Ingen slutlig längd angiven; 152 cm används som referens",
      input: { weight: "Vikt", height: "Längd", length: "Klubbans slutliga längd", age: "Åldersgrupp", skill: "Färdighetsnivå", style: "Spelstil", footwear: "Skridskor", position: "Position", ice: "Is", preference: "Preferens" },
      flex: {
        formula: "Grundvärde = kroppsvikt i lb ÷ 2. Spelstil: snabb release −5, kraftskytt +5, puckkontroll −2,5; ålder: ungdom −10, junior −5; färdighet: nybörjare −5, tävling +2,5, elit +5; längd: under 62 tum −5, över 74 tum +5. Justering för slutlängd = avrunda(((152 cm − längd) ÷ 2,54) × 3). Avrunda summan till närmaste 5; minst 5. Övriga val ger 0.",
        row: { base: "Viktregel (lb ÷ 2)", style: "Justering för spelstil", age: "Justering för åldersgrupp", skill: "Justering för färdighetsnivå", height: "Längdjustering", length: "Justering för klubblängd", subtotal: "Justerad summa före avrundning", final: "Avrunda till närmaste 5; minst 5", baseline: "Enbart vikten, avrundad till 5" },
        uncertainty: "Regeln om halva kroppsvikten i pund och varje tillägg/avdrag är fasta tumregler, inte ett standardiserat flexprov eller tillverkarspecifika data. Intervallet ±5 är ett praktiskt testintervall, inte ett statistiskt konfidensintervall.",
        sensitivity: "Varje extra lb ökar grundvärdet före avrundning med 0,5; 1 cm ändrad slutlängd ändrar längdjusteringen med cirka −1,18 före heltalsavrundning. Vid 62 eller 74 tum ändras längdjusteringen med 5 poäng; slutresultatet ändras i steg om 5.",
        limits: "Modellen tar inte hänsyn till klubbmärke eller modell, skaftkonstruktion, kickpoint, faktisk kapning eller förlängning, handplacering, styrka, skotteknik eller tillverkarens flexprov. Sådant kan ändra den upplevda styvheten.",
        alternative: "Använd enbart kroppsvikt i pund ÷ 2 och avrunda till närmaste 5. Ålder, längd, färdighet, spelstil och kapning bortses då från, så startvärdet kan bli ett annat."
      },
      length: {
        formula: "Längd i tum = längd i cm ÷ 2,54. Dra av 8 tum för ungdom, 9 tum för junior eller 10 tum för senior; dra av 1,5 tum utan skridskor; lägg till 2 tum för back eller dra av 1 tum för målvakt/utespelare. Avrunda till närmaste tum, minst 30 tum. Omvandla till cm; visat intervall är ±2 tum.",
        row: { conversion: "Längdomräkning (cm ÷ 2,54)", age: "Åldersgruppens avdrag", footwear: "Justering utan skridskor", position: "Positionsjustering", subtotal: "Längd före avrundning", final: "Avrunda till närmaste tum; minst 30 tum", centimeters: "Omräkning av rekommendationen till cm", band: "Visat testintervall: ±2 tum" },
        uncertainty: "Åldersavdrag, justeringar för skor/position, avrundning till tum och intervallet ±2 tum är fasta utprovningsregler, inte en allmängiltig standard. Intervallet är inte statistiskt.",
        sensitivity: "Varje cm längd ändrar det oavrundade resultatet med cirka 0,394 tum. Det visade måttet ändras först när en avrundningsgräns passeras; ålder, skridskor och position ger fasta steg.",
        limits: "Modellen tar inte hänsyn till proportioner mellan bål, armar och ben, bladets lie, kroppsställning, klubbmodell, personlig preferens, tillväxt eller särskilda målvaktsklubbor. Målvakts-/utespelarvalet är ingen storleksmodell för målvaktsklubbor.",
        alternative: "Ta på skridskorna, stå naturligt med klubbans blad plant mot isen och jämför skaftets topp med höjden mellan haka och näsa. Det är en visuell kontroll, inte ett exakt mått."
      },
      sharpening: {
        formula: "Starta på 5/8 tum. Vikt: under 120 lb +1/8 tum; över 210 lb −1/8 tum. Preferens: mer grepp −1/8 tum, mer glid +1/8 tum. Is: hård +1/8 tum, mjuk −1/8 tum. Färdighet: nybörjare/ungdom +1/8 tum, tävling −1/8 tum. Begränsa summan till 3/8–7/8 tum.",
        row: { base: "Startvärde för skålradie", weight: "Viktjustering", skill: "Färdighetsjustering", ice: "Isjustering", preference: "Preferensjustering", subtotal: "Värde före begränsning", final: "Begränsa till 3/8–7/8 tum", band: "Föreslaget testintervall: intilliggande steg (±1/8 tum)" },
        uncertainty: "Startvärdet 5/8 tum, viktgränserna 120/210 lb och justeringar på ±1/8 tum är fasta tumregler, inte ett uppmätt optimum. Viktregeln ger grundare skålradie under 120 lb och djupare över 210 lb; en slipare kan rekommendera annorlunda. Testintervallet är inte statistiskt.",
        sensitivity: "Varje aktiv justering ändrar råvärdet ett steg på 1/8 tum. Viktregeln ger ett plötsligt steg vid gränserna 120/210 lb; begränsningen håller rekommendationen inom 3/8–7/8 tum.",
        limits: "Modellen tar inte hänsyn till skenans bredd, höjd eller stål, eggarnas skick, slipmaskin eller tekniker, isens exakta hårdhet/temperatur, åkteknik eller din tidigare skålradie. Viktgränserna ger dessutom plötsliga steg vid 120 och 210 lb.",
        alternative: "Börja vid 5/8 tum utan vikt-, färdighets- eller isjustering och ändra sedan ett steg på 1/8 tum utifrån grepp och glid på isen. En kunnig slipare kan rekommendera ett annat startvärde."
      }
    },
    no: {
      title: "Slik beregnes anbefalingen", inputs: "Inndata", steps: "Beregning trinn for trinn", formula: "Modell som brukes",
      uncertainty: "Usikkerhet", sensitivity: "Følsomhet", rounding: "Avrundingen følger JavaScript Math.round; nøyaktige halvverdier rundes mot +∞.", limits: "Faktorer som ikke inngår", alternative: "Alternativ modell",
      confidence: "Pålitelighet: lav", notProvided: "ikke oppgitt",
      noLengthAdjustment: "Ingen endelig lengde oppgitt; 152 cm brukes som referanse",
      input: { weight: "Vekt", height: "Høyde", length: "Endelig køllelengde", age: "Aldersgruppe", skill: "Ferdighetsnivå", style: "Spillestil", footwear: "Skøyter", position: "Posisjon", ice: "Is", preference: "Preferanse" },
      flex: {
        formula: "Grunnverdi = kroppsvekt i lb ÷ 2. Spillestil: rask release −5, kraftskudd +5, puckkontroll −2,5; alder: ungdom −10, junior −5; ferdighet: nybegynner −5, konkurranse +2,5, elite +5; høyde: under 62 tommer −5, over 74 tommer +5. Justering for sluttlengde = avrund(((152 cm − lengde) ÷ 2,54) × 3). Avrund summen til nærmeste 5; minst 5. Andre valg gir 0.",
        row: { base: "Vektregel (lb ÷ 2)", style: "Justering for spillestil", age: "Justering for aldersgruppe", skill: "Justering for ferdighetsnivå", height: "Høydejustering", length: "Justering for køllelengde", subtotal: "Justert sum før avrunding", final: "Avrund til nærmeste 5; minst 5", baseline: "Kun vekt, avrundet til 5" },
        uncertainty: "Regelen om halv kroppsvekt i pund og hvert tillegg/fratrekk er faste tommelfingerregler, ikke en standardisert flextest eller produsentspesifikke data. Intervallet ±5 er et praktisk testområde, ikke et statistisk konfidensintervall.",
        sensitivity: "Hvert ekstra lb øker grunnverdien før avrunding med 0,5; 1 cm endret sluttlengde endrer lengdejusteringen med omtrent −1,18 før heltallsavrunding. Ved 62 eller 74 tommer endres høydejusteringen med 5 poeng; sluttverdien endres i trinn på 5.",
        limits: "Modellen tar ikke hensyn til køllemerke/-modell, skaftkonstruksjon, kickpoint, faktisk kapping/forlengelse, håndplassering, styrke, skuddteknikk eller produsentens flextest. Dette kan endre opplevd stivhet.",
        alternative: "Bruk bare kroppsvekt i pund ÷ 2, avrundet til nærmeste 5. Alder, høyde, ferdighet, spillestil og kapping ignoreres, så startverdien kan bli annerledes."
      },
      length: {
        formula: "Høyde i tommer = høyde i cm ÷ 2,54. Trekk fra 8 tommer for ungdom, 9 tommer for junior eller 10 tommer for senior; trekk fra 1,5 tommer uten skøyter; legg til 2 tommer for back eller trekk fra 1 tomme for målvakt/utespiller. Avrund til nærmeste tomme, minst 30 tommer. Konverter til cm; vist intervall er ±2 tommer.",
        row: { conversion: "Høydeomregning (cm ÷ 2,54)", age: "Fratrekk for aldersgruppe", footwear: "Justering uten skøyter", position: "Posisjonsjustering", subtotal: "Lengde før avrunding", final: "Avrund til nærmeste tomme; minst 30 tommer", centimeters: "Anbefalingen omregnet til cm", band: "Vist testområde: ±2 tommer" },
        uncertainty: "Aldersfratrekk, justeringer for fottøy/posisjon, avrunding til tommer og intervallet ±2 tommer er faste tilpasningsregler, ikke en validert universell standard. Intervallet er ikke statistisk.",
        sensitivity: "Hver cm høyde endrer den uavrundede lengden med omtrent 0,394 tommer. Den viste lengden endres først når en avrundingsgrense passeres; alder, skøyter og posisjon gir faste sprang.",
        limits: "Modellen tar ikke hensyn til kroppsproporsjoner, bladets lie, stilling, køllemodell, personlige preferanser, vekst eller målvaktsspesifikke køller. Valget målvakt/utespiller er ikke en størrelsesmodell for målvaktskøller.",
        alternative: "Ta på skøytene, stå naturlig med køllebladet flatt mot isen, og sammenlign skafttoppen med høyden fra hake til nese. Dette er en visuell kontroll, ikke et eksakt mål."
      },
      sharpening: {
        formula: "Start på 5/8 tomme. Vekt: under 120 lb +1/8 tomme; over 210 lb −1/8 tomme. Preferanse: grep −1/8 tomme, glid +1/8 tomme. Is: hard +1/8 tomme, myk −1/8 tomme. Ferdighet: nybegynner/ungdom +1/8 tomme, konkurranse −1/8 tomme. Begrens summen til 3/8–7/8 tomme.",
        row: { base: "Startverdi for slipeprofil", weight: "Vektjustering", skill: "Ferdighetsjustering", ice: "Isjustering", preference: "Preferansejustering", subtotal: "Verdi før begrensning", final: "Begrens til 3/8–7/8 tomme", band: "Foreslått testområde: nabotrinn (±1/8 tomme)" },
        uncertainty: "Startverdien 5/8 tomme, vektgrensene 120/210 lb og justeringer på ±1/8 tomme er faste tommelfingerregler, ikke et målt optimum. Vektregelen gir grunnere profil under 120 lb og dypere over 210 lb; en skøytesliper kan anbefale noe annet. Testområdet er ikke statistisk.",
        sensitivity: "Hver aktiv justering endrer råverdien med ett trinn på 1/8 tomme. Vektregelen gir et brått sprang ved grensene 120/210 lb; begrensningen holder anbefalingen innenfor 3/8–7/8 tomme.",
        limits: "Modellen tar ikke hensyn til skøytejernets bredde, høyde og stål, eggtilstand, slipemaskin eller tekniker, nøyaktig ishårdhet/-temperatur, skøyteteknikk eller din forrige slipeprofil. Vektgrensene gir også brå sprang ved 120 og 210 lb.",
        alternative: "Start på 5/8 tomme uten justering for vekt, ferdighet eller is, og endre deretter ett trinn på 1/8 tomme ut fra grep og glid på isen. En fagkyndig skøytesliper kan anbefale en annen startverdi."
      }
    },
    da: {
      title: "Sådan beregnes anbefalingen", inputs: "Input", steps: "Beregning trin for trin", formula: "Anvendt model",
      uncertainty: "Usikkerhed", sensitivity: "Følsomhed", rounding: "Afrundingen følger JavaScript Math.round; præcise halvdele afrundes mod +∞.", limits: "Faktorer, der ikke indgår", alternative: "Alternativ model",
      confidence: "Pålidelighed: lav", notProvided: "ikke angivet",
      noLengthAdjustment: "Ingen endelig længde angivet; 152 cm bruges som reference",
      input: { weight: "Vægt", height: "Højde", length: "Stavens endelige længde", age: "Aldersgruppe", skill: "Færdighedsniveau", style: "Spillestil", footwear: "Skøjter", position: "Position", ice: "Is", preference: "Præference" },
      flex: {
        formula: "Grundværdi = kropsvægt i lb ÷ 2. Spillestil: hurtigt release −5, kraftskytte +5, puckkontrol −2,5; alder: ungdom −10, junior −5; færdighed: begynder −5, konkurrence +2,5, elite +5; højde: under 62 tommer −5, over 74 tommer +5. Justering for slutlængde = afrund(((152 cm − længde) ÷ 2,54) × 3). Afrund summen til nærmeste 5; mindst 5. Øvrige valg giver 0.",
        row: { base: "Vægtregel (lb ÷ 2)", style: "Justering for spillestil", age: "Justering for aldersgruppe", skill: "Justering for færdighedsniveau", height: "Højdejustering", length: "Justering for stavlængde", subtotal: "Justeret sum før afrunding", final: "Afrund til nærmeste 5; mindst 5", baseline: "Kun vægt, afrundet til 5" },
        uncertainty: "Reglen om halvdelen af kropsvægten i pund og hvert tillæg/fradrag er faste tommelfingerregler, ikke en standardiseret flextest eller producentdata. Intervallet ±5 er et praktisk testinterval, ikke et statistisk konfidensinterval.",
        sensitivity: "Hvert ekstra lb øger grundværdien før afrunding med 0,5; 1 cm ændret slutlængde ændrer længdejusteringen med cirka −1,18 før heltalsafrunding. Ved 62 eller 74 tommer ændres højdejusteringen med 5 point; slutresultatet ændres i trin på 5.",
        limits: "Modellen tager ikke højde for stavmærke/-model, skaftkonstruktion, kickpoint, faktisk afkortning/forlængelse, håndplacering, styrke, skudteknik eller producentens flextest. Det kan ændre den oplevede stivhed.",
        alternative: "Brug kun kropsvægt i pund ÷ 2, afrundet til nærmeste 5. Alder, højde, færdighed, spillestil og afkortning ignoreres, så startværdien kan blive anderledes."
      },
      length: {
        formula: "Højde i tommer = højde i cm ÷ 2,54. Træk 8 tommer fra for ungdom, 9 tommer for junior eller 10 tommer for senior; træk 1,5 tomme fra uden skøjter; læg 2 tommer til for forsvarer eller træk 1 tomme fra for målmand/markspiller. Afrund til nærmeste tomme, mindst 30 tommer. Omregn til cm; vist interval er ±2 tommer.",
        row: { conversion: "Højdeomregning (cm ÷ 2,54)", age: "Fradrag for aldersgruppe", footwear: "Justering uden skøjter", position: "Positionsjustering", subtotal: "Længde før afrunding", final: "Afrund til nærmeste tomme; mindst 30 tommer", centimeters: "Anbefalingen omregnet til cm", band: "Vist testinterval: ±2 tommer" },
        uncertainty: "Aldersfradrag, justeringer for fodtøj/position, afrunding til tommer og intervallet ±2 tommer er faste tilpasningsregler, ikke en valideret universel standard. Intervallet er ikke statistisk.",
        sensitivity: "Hver cm højde ændrer den uafrundede længde med cirka 0,394 tomme. Den viste længde ændres først, når en afrundingsgrænse krydses; alder, skøjter og position giver faste spring.",
        limits: "Modellen tager ikke højde for kropsproportioner, bladets lie, stilling, stavmodel, personlige præferencer, vækst eller målmandsspecifikke stave. Valget målmand/markspiller er ikke en størrelsesmodel for målmandsstave.",
        alternative: "Tag skøjter på, stå naturligt med køllebladet fladt mod isen, og sammenlign skaftets top med højden fra hage til næse. Det er en visuel kontrol, ikke et præcist mål."
      },
      sharpening: {
        formula: "Start ved 5/8 tomme. Vægt: under 120 lb +1/8 tomme; over 210 lb −1/8 tomme. Præference: greb −1/8 tomme, glid +1/8 tomme. Is: hård +1/8 tomme, blød −1/8 tomme. Færdighed: begynder/ungdom +1/8 tomme, konkurrence −1/8 tomme. Begræns summen til 3/8–7/8 tomme.",
        row: { base: "Startværdi for sliberadius", weight: "Vægtjustering", skill: "Færdighedsjustering", ice: "Isjustering", preference: "Præferencejustering", subtotal: "Værdi før begrænsning", final: "Begræns til 3/8–7/8 tomme", band: "Foreslået testinterval: nabotrin (±1/8 tomme)" },
        uncertainty: "Startværdien 5/8 tomme, vægtgrænserne 120/210 lb og justeringer på ±1/8 tomme er faste tommelfingerregler, ikke et målt optimum. Vægtreglen giver en fladere sliberadius under 120 lb og dybere over 210 lb; en skøjtesliber kan anbefale noget andet. Testintervallet er ikke statistisk.",
        sensitivity: "Hver aktiv justering ændrer råværdien med ét trin på 1/8 tomme. Vægtreglen giver et brat spring ved grænserne 120/210 lb; begrænsningen holder anbefalingen mellem 3/8 og 7/8 tomme.",
        limits: "Modellen tager ikke højde for klingens bredde, højde og stål, æggenes tilstand, slibemaskine eller tekniker, præcis ishårdhed/-temperatur, skøjteteknik eller din tidligere sliberadius. Vægtgrænserne giver desuden spring ved 120 og 210 lb.",
        alternative: "Start ved 5/8 tomme uden justering for vægt, færdighed eller is, og skift derefter ét trin på 1/8 tomme ud fra greb og glid på isen. En erfaren skøjtesliber kan anbefale en anden startværdi."
      }
    },
    fi: {
      title: "Näin suositus lasketaan", inputs: "Käytetyt lähtötiedot", steps: "Laskenta vaiheittain", formula: "Käytetty malli",
      uncertainty: "Epävarmuus", sensitivity: "Herkkyys", rounding: "Pyöristys noudattaa JavaScriptin Math.round-funktiota; tarkat puolikkaat pyöristyvät kohti +∞.", limits: "Ei huomioida", alternative: "Vaihtoehtoinen malli",
      confidence: "Luottamustaso: matala", notProvided: "ei annettu",
      noLengthAdjustment: "Lopullista pituutta ei annettu; vertailupituutena käytetään 152 cm",
      input: { weight: "Paino", height: "Pituus", length: "Mailan lopullinen pituus", age: "Ikäryhmä", skill: "Taitotaso", style: "Pelityyli", footwear: "Luistimet", position: "Pelipaikka", ice: "Jää", preference: "Mieltymys" },
      flex: {
        formula: "Perusarvo = paino paunoina ÷ 2. Pelityyli: nopea laukaisu −5, voimakas laukaus +5, kiekonhallinta −2,5; ikä: nuoret −10, juniorit −5; taitotaso: aloittelija −5, kilpapelaaja +2,5, huipputaso +5; pituus: alle 62 tuumaa −5, yli 74 tuumaa +5. Lopullisen pituuden säätö = pyöristä(((152 cm − pituus) ÷ 2,54) × 3). Pyöristä summa lähimpään 5:een; vähintään 5. Muut valinnat lisäävät 0.",
        row: { base: "Painosääntö (lb ÷ 2)", style: "Pelityylin säätö", age: "Ikäryhmän säätö", skill: "Taitotason säätö", height: "Pituuden säätö", length: "Mailan pituuden säätö", subtotal: "Säädetty summa ennen pyöristystä", final: "Pyöristys lähimpään 5:een; vähintään 5", baseline: "Vain painoon perustuva arvo, pyöristetty 5:een" },
        uncertainty: "Puolen painon sääntö paunoina ja kaikki lisäykset/vähennykset ovat kiinteitä nyrkkisääntöjä, eivät standardoitu flex-testi tai valmistajakohtaista tietoa. ±5-väli on käytännön testialue, ei tilastollinen luottamusväli.",
        sensitivity: "Jokainen lisäpauna kasvattaa pyöristämätöntä perusarvoa 0,5:llä; 1 cm:n muutos lopullisessa pituudessa muuttaa pituussäätöä noin −1,18 ennen kokonaisluvuksi pyöristystä. 62 tai 74 tuuman rajalla pituussäätö muuttuu 5 pistettä; lopputulos pyöristyy 5 pisteen askelin.",
        limits: "Malli ei huomioi mailan merkkiä/mallia, varren rakennetta, kickpointia, todellista lyhennystä/jatkopalaa, käsien paikkaa, voimaa, laukaisutekniikkaa eikä valmistajan flex-testiä. Ne voivat muuttaa koettua jäykkyyttä.",
        alternative: "Käytä vain painoa paunoina ÷ 2 ja pyöristä lähimpään 5:een. Ikä, pituus, taitotaso, pelityyli ja lyhennys jätetään huomiotta, joten lähtöarvo voi poiketa."
      },
      length: {
        formula: "Pituus tuumina = pituus senttimetreinä ÷ 2,54. Vähennä nuorilla 8 tuumaa, junioreilla 9 tuumaa tai senioreilla 10 tuumaa; vähennä ilman luistimia 1,5 tuumaa; lisää puolustajille 2 tuumaa tai vähennä maalivahdeilta/kenttäpelaajilta 1 tuuma. Pyöristä lähimpään tuumaan, vähintään 30 tuumaa. Muunna senttimetreiksi; näytetty väli on ±2 tuumaa.",
        row: { conversion: "Pituuden muunnos (cm ÷ 2,54)", age: "Ikäryhmän vähennys", footwear: "Luistimeton säätö", position: "Pelipaikan säätö", subtotal: "Pituus ennen pyöristystä", final: "Pyöristys lähimpään tuumaan; vähintään 30 tuumaa", centimeters: "Suosituksen muunnos senttimetreiksi", band: "Näytetty ±2 tuuman testiväli" },
        uncertainty: "Ikävähennykset, jalkine-/pelipaikkasäädöt, tuumapyöristys ja ±2 tuuman väli ovat kiinteitä sovitusnyrkkisääntöjä, eivät validoitu yleisstandardi. Väli ei ole tilastollinen luottamusväli.",
        sensitivity: "Jokainen senttimetri muuttaa pyöristämätöntä pituutta noin 0,394 tuumaa. Näytetty pituus muuttuu vasta pyöristysrajan ylittyessä; ikä, luistimet ja pelipaikka aiheuttavat kiinteitä hyppyjä.",
        limits: "Malli ei huomioi vartalon, käsien tai jalkojen mittasuhteita, lavan lie-kulmaa, asentoa, mailamallia, omia mieltymyksiä, kasvua tai maalivahdin mailan rakennetta. Maalivahti/kenttäpelaaja-valinta ei mitoita maalivahdin mailaa.",
        alternative: "Laita luistimet jalkaan, seiso luonnollisesti lapa tasaisesti jäässä ja vertaa varren päätä leuan ja nenän korkeuteen. Tämä on silmämääräinen tarkistus, ei tarkka mitta."
      },
      sharpening: {
        formula: "Lähtöarvo 5/8 tuumaa. Paino: alle 120 lb +1/8 tuumaa; yli 210 lb −1/8 tuumaa. Mieltymys: pito −1/8 tuumaa, luisto +1/8 tuumaa. Jää: kova +1/8 tuumaa, pehmeä −1/8 tuumaa. Taitotaso: aloittelija/nuori +1/8 tuumaa, kilpataso −1/8 tuumaa. Rajaa summa välille 3/8–7/8 tuumaa.",
        row: { base: "Teroitusuran lähtöarvo", weight: "Painon säätö", skill: "Taitotason säätö", ice: "Jään säätö", preference: "Mieltymyksen säätö", subtotal: "Arvo ennen rajausta", final: "Rajaus välille 3/8–7/8 tuumaa", band: "Ehdotettu vierekkäisten arvojen testiväli (±1/8 tuumaa)" },
        uncertainty: "5/8 tuuman lähtöarvo, 120/210 lb:n painorajat ja ±1/8 tuuman säädöt ovat kiinteitä nyrkkisääntöjä, eivät mitattu optimaalinen arvo. Painosääntö tekee urasta matalamman alle 120 lb:n ja syvemmän yli 210 lb:n kohdalla; teroittaja voi suositella muuta. Testiväli ei ole tilastollinen.",
        sensitivity: "Jokainen aktiivinen säätö muuttaa raakaarvoa yhden 1/8 tuuman askeleen. Painosääntö muuttuu äkillisesti 120/210 lb:n rajoilla; rajaus pitää suosituksen välillä 3/8–7/8 tuumaa.",
        limits: "Malli ei huomioi terän leveyttä/korkeutta tai teräsmateriaalia, särmien kuntoa, teroituskonetta tai tekijää, jään tarkkaa kovuutta/lämpötilaa, luistelutekniikkaa eikä aiempaa teroitusuraa. Painorajat aiheuttavat myös äkilliset muutokset 120 ja 210 lb:n kohdalla.",
        alternative: "Aloita 5/8 tuumasta ilman paino-, taitotaso- tai jääkorjauksia ja muuta sitten yksi 1/8 tuuman askel luistossa tuntuvan pidon ja liu'un perusteella. Ammattitaitoinen teroittaja voi suositella muuta lähtöarvoa."
      }
    },
    de: {
      title: "Berechnung der Empfehlung", inputs: "Verwendete Eingaben", steps: "Berechnung Schritt für Schritt", formula: "Verwendetes Modell",
      uncertainty: "Unsicherheit", sensitivity: "Empfindlichkeit", rounding: "Es gilt JavaScript Math.round; genaue Halbwerte werden gegen +∞ gerundet.", limits: "Nicht berücksichtigt", alternative: "Alternatives Modell",
      confidence: "Vertrauensniveau: niedrig", notProvided: "nicht angegeben",
      noLengthAdjustment: "Keine endgültige Länge angegeben; 152 cm dienen als Referenz",
      input: { weight: "Gewicht", height: "Größe", length: "Endgültige Schlägerlänge", age: "Altersgruppe", skill: "Spielniveau", style: "Spielstil", footwear: "Schlittschuhe", position: "Position", ice: "Eis", preference: "Präferenz" },
      flex: {
        formula: "Ausgangswert = Körpergewicht in lb ÷ 2. Spielstil: schneller Release −5, Kraftschütze +5, Puckkontrolle −2,5; Alter: Jugend −10, Junior −5; Spielniveau: Anfänger −5, Wettkampf +2,5, Elite +5; Größe: unter 62 Zoll −5, über 74 Zoll +5. Längenanpassung = runden(((152 cm − Länge) ÷ 2,54) × 3). Summe auf 5 runden; mindestens 5. Andere Auswahlwerte ergeben 0.",
        row: { base: "Gewichtsregel (lb ÷ 2)", style: "Anpassung für Spielstil", age: "Anpassung für Altersgruppe", skill: "Anpassung für Spielniveau", height: "Größenanpassung", length: "Anpassung für Schlägerlänge", subtotal: "Angepasste Summe vor Rundung", final: "Auf 5 runden; mindestens 5", baseline: "Nur Gewicht, auf 5 gerundet" },
        uncertainty: "Die Regel halbes Körpergewicht in Pfund und alle Zu-/Abschläge sind feste Faustregeln, kein standardisierter Flex-Test und keine herstellerspezifischen Daten. Der Bereich ±5 ist ein praktischer Testbereich, kein statistisches Konfidenzintervall.",
        sensitivity: "Jedes zusätzliche lb erhöht den ungerundeten Grundwert um 0,5; 1 cm Längenänderung verändert den Längenzuschlag vor der Ganzzahlrundung um etwa −1,18. An den Grenzen 62 bzw. 74 Zoll ändert sich der Höhenzuschlag um 5 Punkte; das Endergebnis steigt in 5er-Schritten.",
        limits: "Nicht berücksichtigt werden Marke/Modell, Schaftaufbau, Kickpoint, tatsächliches Kürzen oder Verlängern, Handposition, Kraft, Schusstechnik oder der Flex-Test des Herstellers. Diese Faktoren können die gefühlte Steifigkeit verändern.",
        alternative: "Nur Körpergewicht in Pfund ÷ 2 verwenden und auf 5 runden. Alter, Größe, Spielniveau, Spielstil und Kürzung bleiben unberücksichtigt; der Ausgangswert kann daher abweichen."
      },
      length: {
        formula: "Größe in Zoll = Körpergröße in cm ÷ 2,54. Für Jugend 8 Zoll, Junior 9 Zoll oder Senior 10 Zoll abziehen; ohne Schlittschuhe 1,5 Zoll abziehen; für Verteidiger 2 Zoll addieren oder für Torwart/Feldspieler 1 Zoll abziehen. Auf den nächsten Zoll runden, mindestens 30 Zoll. In cm umrechnen; der angezeigte Bereich ist ±2 Zoll.",
        row: { conversion: "Größenumrechnung (cm ÷ 2,54)", age: "Abzug für Altersgruppe", footwear: "Anpassung ohne Schlittschuhe", position: "Positionsanpassung", subtotal: "Länge vor Rundung", final: "Auf den nächsten Zoll runden; mindestens 30 Zoll", centimeters: "Empfehlung in cm umrechnen", band: "Angezeigter Testbereich: ±2 Zoll" },
        uncertainty: "Altersabzüge, Anpassungen für Schuhe/Position, Zollrundung und der Bereich ±2 Zoll sind feste Anpassungsregeln, kein validierter allgemeiner Standard. Der Bereich ist nicht statistisch.",
        sensitivity: "Jeder Zentimeter Körpergröße verändert die ungerundete Länge um etwa 0,394 Zoll. Der angezeigte Wert ändert sich erst beim Überschreiten einer Rundungsgrenze; Alter, Schuhe und Position verursachen feste Sprünge.",
        limits: "Nicht berücksichtigt werden Körperproportionen, Kufenwinkel, Haltung, Schlägermodell, persönliche Vorlieben, Wachstum oder spezielle Torwartschläger. Die Auswahl Torwart/Feldspieler ist kein Größenmodell für Torwartschläger.",
        alternative: "Schlittschuhe anziehen, natürlich mit flach aufliegender Kufe stehen und die Schaftspitze mit der Höhe zwischen Kinn und Nase vergleichen. Das ist eine Sichtprüfung, kein exaktes Maß."
      },
      sharpening: {
        formula: "Ausgangswert 5/8 Zoll. Gewicht: unter 120 lb +1/8 Zoll; über 210 lb −1/8 Zoll. Präferenz: mehr Grip −1/8 Zoll, mehr Gleiten +1/8 Zoll. Eis: hart +1/8 Zoll, weich −1/8 Zoll. Spielniveau: Anfänger/Jugend +1/8 Zoll, Wettkampf −1/8 Zoll. Summe auf 3/8–7/8 Zoll begrenzen.",
        row: { base: "Ausgangswert für Hohlschliff", weight: "Gewichtsanpassung", skill: "Anpassung für Spielniveau", ice: "Eisanpassung", preference: "Präferenzanpassung", subtotal: "Wert vor Begrenzung", final: "Auf 3/8–7/8 Zoll begrenzen", band: "Vorgeschlagener Testbereich benachbarter Stufen (±1/8 Zoll)" },
        uncertainty: "Der Ausgangswert 5/8 Zoll, die Gewichtsgrenzen 120/210 lb und Anpassungen um ±1/8 Zoll sind feste Faustregeln, kein gemessenes Optimum. Die Gewichtsregel ergibt unter 120 lb einen flacheren und über 210 lb einen tieferen Hohlschliff; ein Schleifservice kann anders beraten. Der Testbereich ist nicht statistisch.",
        sensitivity: "Jede aktive Anpassung ändert den Rohwert um eine Stufe von 1/8 Zoll. Die Gewichtsregel springt an den Grenzen 120/210 lb; die Begrenzung hält die Empfehlung zwischen 3/8 und 7/8 Zoll.",
        limits: "Nicht berücksichtigt werden Kufenbreite/-höhe und Stahl, Zustand der Kanten, Schleifmaschine oder Fachkraft, genaue Eishärte/-temperatur, Lauftechnik oder der bisherige Hohlschliff. An den Gewichtsgrenzen 120 und 210 lb entstehen außerdem abrupte Sprünge.",
        alternative: "Mit 5/8 Zoll ohne Gewichts-, Spielniveau- oder Eisanpassung starten und dann anhand von Grip und Gleiten jeweils um 1/8 Zoll ändern. Eine qualifizierte Fachkraft kann einen anderen Ausgangswert empfehlen."
      }
    },
    fr: {
      title: "Détail du calcul", inputs: "Données utilisées", steps: "Calcul étape par étape", formula: "Modèle utilisé",
      uncertainty: "Incertitude", sensitivity: "Sensibilité", rounding: "L’arrondi suit JavaScript Math.round ; les demi-valeurs exactes sont arrondies vers +∞.", limits: "Facteurs non pris en compte", alternative: "Modèle alternatif",
      confidence: "Niveau de confiance : faible", notProvided: "non renseignée",
      noLengthAdjustment: "Longueur finale non renseignée ; référence utilisée : 152 cm",
      input: { weight: "Poids", height: "Taille", length: "Longueur finale de la crosse", age: "Catégorie d’âge", skill: "Niveau", style: "Style de jeu", footwear: "Patins", position: "Position", ice: "Glace", preference: "Préférence" },
      flex: {
        formula: "Base = poids en lb ÷ 2. Style : tir rapide −5, tireur puissant +5, contrôle du palet −2,5 ; âge : jeune −10, junior −5 ; niveau : débutant −5, compétition +2,5, élite +5 ; taille : sous 62 pouces −5, au-dessus de 74 pouces +5. Correction de longueur = arrondir(((152 cm − longueur) ÷ 2,54) × 3). Arrondir le total au multiple de 5 le plus proche ; minimum 5. Les autres choix ajoutent 0.",
        row: { base: "Règle de poids (lb ÷ 2)", style: "Ajustement du style de jeu", age: "Ajustement de l’âge", skill: "Ajustement du niveau", height: "Ajustement de la taille", length: "Ajustement de la longueur", subtotal: "Total ajusté avant arrondi", final: "Arrondi au multiple de 5 le plus proche ; minimum 5", baseline: "Poids seul, arrondi à 5" },
        uncertainty: "La règle de la moitié du poids en livres et chaque ajustement sont des heuristiques fixes, pas un test de flex standardisé ni des données propres aux fabricants. La plage ±5 est une plage pratique d’essai, pas un intervalle de confiance statistique.",
        sensitivity: "Chaque lb supplémentaire augmente la base non arrondie de 0,5 ; 1 cm de longueur finale modifie la correction d’environ −1,18 avant l’arrondi à l’entier. Aux seuils de 62 et 74 pouces, la correction de taille change de 5 points ; le résultat final progresse par pas de 5.",
        limits: "Le modèle ne prend pas en compte la marque/le modèle, la construction du manche, le point de flexion, la coupe ou rallonge réelle, la position des mains, la force, la technique de tir ni le test de flex du fabricant. Ces facteurs modifient la rigidité ressentie.",
        alternative: "Utiliser uniquement le poids en livres ÷ 2, arrondi au multiple de 5 le plus proche. L’âge, la taille, le niveau, le style et la coupe sont ignorés ; le résultat peut donc différer."
      },
      length: {
        formula: "Taille en pouces = taille en cm ÷ 2,54. Soustraire 8 pouces pour les jeunes, 9 pouces pour les juniors ou 10 pouces pour les seniors ; soustraire 1,5 pouce sans patins ; ajouter 2 pouces pour un défenseur ou soustraire 1 pouce pour un gardien/joueur de champ. Arrondir au pouce le plus proche, minimum 30 pouces. Convertir en cm ; la plage affichée est de ±2 pouces.",
        row: { conversion: "Conversion de la taille (cm ÷ 2,54)", age: "Correction liée à l’âge", footwear: "Correction sans patins", position: "Correction de position", subtotal: "Longueur avant arrondi", final: "Arrondi au pouce le plus proche ; minimum 30 pouces", centimeters: "Conversion de la recommandation en cm", band: "Plage d’essai affichée : ±2 pouces" },
        uncertainty: "Les corrections d’âge, de chaussures/position, l’arrondi au pouce et la plage ±2 pouces sont des heuristiques fixes, pas une norme universelle validée. La plage n’est pas statistique.",
        sensitivity: "Chaque cm de taille modifie la longueur non arrondie d’environ 0,394 pouce. La valeur affichée ne change qu’au franchissement d’un seuil d’arrondi ; l’âge, les patins et la position créent des sauts fixes.",
        limits: "Le modèle ne prend pas en compte les proportions du corps, l’angle de la lame, la posture, le modèle de crosse, les préférences, la croissance ni la conception des crosses de gardien. Le choix gardien/joueur de champ ne constitue pas un modèle de taille pour les crosses de gardien.",
        alternative: "Chaussez vos patins, tenez-vous naturellement avec la lame à plat et comparez le haut du manche à la hauteur entre le menton et le nez. C’est un contrôle visuel, pas une mesure exacte."
      },
      sharpening: {
        formula: "Départ à 5/8 pouce. Poids : sous 120 lb +1/8 pouce ; au-dessus de 210 lb −1/8 pouce. Préférence : accroche −1/8 pouce, glisse +1/8 pouce. Glace : dure +1/8 pouce, molle −1/8 pouce. Niveau : débutant/jeune +1/8 pouce, compétition −1/8 pouce. Limiter le total entre 3/8 et 7/8 pouce.",
        row: { base: "Creux de départ", weight: "Correction du poids", skill: "Correction du niveau", ice: "Correction de la glace", preference: "Correction de la préférence", subtotal: "Valeur avant limitation", final: "Limiter entre 3/8 et 7/8 pouce", band: "Plage d’essai des valeurs voisines (±1/8 pouce)" },
        uncertainty: "Le creux de départ de 5/8 pouce, les seuils de 120/210 lb et les corrections de ±1/8 pouce sont des heuristiques fixes, pas un optimum mesuré. La règle de poids donne un creux moins profond sous 120 lb et plus profond au-dessus de 210 lb ; un affûteur peut conseiller autrement. La plage d’essai n’est pas statistique.",
        sensitivity: "Chaque correction active modifie la valeur brute d’un cran de 1/8 pouce. La règle de poids provoque un saut aux seuils de 120/210 lb ; la limitation maintient la recommandation entre 3/8 et 7/8 pouce.",
        limits: "Le modèle ne tient pas compte de la largeur/hauteur et de l’acier de la lame, de l’état des carres, de la machine ou de l’affûteur, de la dureté/température exacte de la glace, de la technique ni du creux précédent. Les seuils de poids créent aussi des sauts à 120 et 210 lb.",
        alternative: "Commencer à 5/8 pouce sans correction de poids, de niveau ou de glace, puis ajuster d’un cran de 1/8 pouce selon l’accroche et la glisse ressenties. Un affûteur qualifié peut conseiller un autre point de départ."
      }
    }
  };
  const calculationOptions = {
    cs: { youth: "Děti", junior: "Junioři", senior: "Senioři", beginner: "Začátečník", recreational: "Rekreační hráč", competitive: "Soutěžní hráč", elite: "Elita", quick: "Rychlá střela", power: "Silová střela", control: "Kontrola puku a přihrávky", balanced: "Vyvážený styl", on: "V bruslích", off: "Bez bruslí", forward: "Útočník", defense: "Obránce", goalie: "Brankář / hráč v poli", hard: "Tvrdý / rychlý led", soft: "Měkký / pomalý led", mixed: "Proměnlivý led", grip: "Větší záběr", glide: "Lepší skluz a vyšší rychlost" },
    en: { youth: "Youth", junior: "Junior", senior: "Senior", beginner: "Beginner", recreational: "Recreational", competitive: "Competitive", elite: "Elite", quick: "Quick release", power: "Power shooting", control: "Puck control and passing", balanced: "Balanced", on: "Skates on", off: "Skates off", forward: "Forward", defense: "Defense", goalie: "Goalie / out player", hard: "Hard / fast ice", soft: "Soft / slow ice", mixed: "Mixed ice", grip: "More grip and bite", glide: "More glide and speed" },
    sv: { youth: "Ungdom", junior: "Junior", senior: "Senior", beginner: "Nybörjare", recreational: "Motionär", competitive: "Tävlingsspelare", elite: "Elit", quick: "Snabb release", power: "Kraftfullt skott", control: "Puckkontroll och passningar", balanced: "Balanserad", on: "Med skridskor", off: "Utan skridskor", forward: "Forward", defense: "Back", goalie: "Målvakt/utespelare", hard: "Hård/snabb is", soft: "Mjuk/långsam is", mixed: "Blandad is", grip: "Mer grepp", glide: "Mer glid" },
    no: { youth: "Ungdom", junior: "Junior", senior: "Senior", beginner: "Nybegynner", recreational: "Mosjonist", competitive: "Konkurransespiller", elite: "Elite", quick: "Rask release", power: "Kraftskudd", control: "Puckkontroll og pasninger", balanced: "Balansert", on: "Med skøyter", off: "Uten skøyter", forward: "Løper", defense: "Back", goalie: "Målvakt/utespiller", hard: "Hard/rask is", soft: "Myk/langsom is", mixed: "Blandet is", grip: "Mer grep", glide: "Mer glid" },
    da: { youth: "Ungdom", junior: "Junior", senior: "Senior", beginner: "Begynder", recreational: "Motionsspiller", competitive: "Konkurrencespiller", elite: "Elite", quick: "Hurtigt release", power: "Kraftskud", control: "Puckkontrol og afleveringer", balanced: "Balanceret", on: "Med skøjter", off: "Uden skøjter", forward: "Angriber", defense: "Forsvarer", goalie: "Målmand/markspiller", hard: "Hård/hurtig is", soft: "Blød/langsom is", mixed: "Blandet is", grip: "Mere greb", glide: "Mere glid" },
    fi: { youth: "Nuori", junior: "Juniori", senior: "Aikuinen", beginner: "Aloittelija", recreational: "Harrastepelaaja", competitive: "Kilpapelaaja", elite: "Huipputaso", quick: "Nopea laukaisu", power: "Voimakas laukaus", control: "Kiekonhallinta ja syötöt", balanced: "Tasapainoinen", on: "Luistimet jalassa", off: "Ilman luistimia", forward: "Hyökkääjä", defense: "Puolustaja", goalie: "Maalivahti/kenttäpelaaja", hard: "Kova/nopea jää", soft: "Pehmeä/hidas jää", mixed: "Sekalainen jää", grip: "Enemmän pitoa", glide: "Enemmän luistoa" },
    de: { youth: "Jugend", junior: "Junior", senior: "Senior", beginner: "Anfänger", recreational: "Freizeit", competitive: "Wettkampf", elite: "Elite", quick: "Schneller Release", power: "Kraftschuss", control: "Puckkontrolle und Pässe", balanced: "Ausgewogen", on: "Mit Schlittschuhen", off: "Ohne Schlittschuhe", forward: "Stürmer", defense: "Verteidiger", goalie: "Torwart/Feldspieler", hard: "Hartes/schnelles Eis", soft: "Weiches/langsames Eis", mixed: "Gemischtes Eis", grip: "Mehr Grip", glide: "Mehr Gleiten" },
    fr: { youth: "Jeune", junior: "Junior", senior: "Senior", beginner: "Débutant", recreational: "Loisir", competitive: "Compétition", elite: "Élite", quick: "Tir rapide", power: "Tir puissant", control: "Contrôle et passes", balanced: "Équilibré", on: "Avec patins", off: "Sans patins", forward: "Attaquant", defense: "Défenseur", goalie: "Gardien/joueur de champ", hard: "Glace dure/rapide", soft: "Glace souple/lente", mixed: "Glace variable", grip: "Plus d’accroche", glide: "Plus de glisse" }
  };
  const currentLanguage = () => document.querySelector("[data-language]")?.value || activeLanguage();
  const calculationOption = (id, code = currentLanguage()) => {
    const select = $(id);
    if (code === "cs" && (id === "skate-preference" || id === "skate-level")) {
      const options = id === "skate-level" ? staticOptionLabels.sharpening.level.cs : staticOptionLabels.sharpening.preference.cs;
      return options[select.selectedIndex];
    }
    return calculationOptions[code]?.[select.value] || select.selectedOptions[0].textContent;
  };
  const calculationUnits = {
    cs: { flex: "flex", flexPoints: "bodů flexu", inch: "palce" },
    en: { flex: "flex", flexPoints: "flex points", inch: "in" },
    sv: { flex: "flex", flexPoints: "flexenheter", inch: "tum" },
    no: { flex: "flex", flexPoints: "flexpoeng", inch: "tommer" },
    da: { flex: "flex", flexPoints: "flexpoint", inch: "tommer" },
    fi: { flex: "flex", flexPoints: "flexpistettä", inch: "tuumaa" },
    de: { flex: "Flex", flexPoints: "Flex-Punkte", inch: "Zoll" },
    fr: { flex: "flex", flexPoints: "points de flex", inch: "pouce" }
  };
  const calculationInchForms = {
    en: ["in", "in"], sv: ["tum", "tum"], no: ["tomme", "tommer"],
    da: ["tomme", "tommer"], fi: ["tuuma", "tuumaa"], de: ["Zoll", "Zoll"],
    fr: ["pouce", "pouces"]
  };
  const calculationUnit = (unit, value, code) => {
    if (unit === "flexPoints" && code === "cs") {
      const plural = new Intl.PluralRules("cs").select(Math.abs(value));
      return `${plural === "one" ? "bod" : plural === "few" ? "body" : plural === "many" ? "bodu" : "bodů"} flexu`;
    }
    if (unit !== "inch") return calculationUnits[code]?.[unit] || calculationUnits.en[unit];
    if (code === "cs") {
      const plural = new Intl.PluralRules("cs").select(Math.abs(value));
      return plural === "one" ? "palec" : plural === "other" ? "palců" : "palce";
    }
    return calculationInchForms[code]?.[Math.abs(value) === 1 ? 0 : 1] || "in";
  };
  const calculationNumber = (value, code = currentLanguage()) => new Intl.NumberFormat(code, { maximumFractionDigits: 6 }).format(value);
  const calculationWeight = (kilograms, pounds, code = currentLanguage()) =>
    `${metricNumber(kilograms, 2, code)} kg (${metricNumber(pounds, 2, code)} lb)`;
  const calculationArgumentSeparator = (code) => calculationNumber(1.1, code).includes(",") ? "; " : ", ";
  const signedValue = (value, unit, code = currentLanguage()) => {
    const localizedUnit = calculationUnit(unit, value, code);
    return value === 0 ? `0 ${localizedUnit}` : `${value > 0 ? "+" : "−"}${calculationNumber(Math.abs(value), code)} ${localizedUnit}`;
  };
  const signedTerm = (value, unit, code) => `${value < 0 ? "−" : "+"}${calculationNumber(Math.abs(value), code)} ${calculationUnit(unit, value, code)}`;
  const signedCentimeterTerm = (inches, code) =>
    `${inches < 0 ? "−" : "+"}${metricNumber(Math.abs(inches) * hockeyConversions.centimetersPerInch, 2, code)} cm`;
  const renderCalculationReport = (kind, report) => {
    const code = currentLanguage();
    const languageCopy = calculationCopy[code] || calculationCopy.en;
    const copy = languageCopy[kind];
    const root = $(`${kind}-calculation-breakdown`);
    if (!root || !copy) return;
    root.replaceChildren();
    const appendText = (tag, text, className) => {
      const element = document.createElement(tag);
      element.textContent = text;
      if (className) element.className = className;
      root.append(element);
      return element;
    };
    appendText("h3", languageCopy.title);
    appendText("p", `${languageCopy.inputs}: ${report.inputs.map(({ key, getValue }) => `${languageCopy.input[key]}: ${getValue()}`).join("; ")}`);
    appendText("p", languageCopy.steps);
    const roundingNote = kind === "sharpening" ? "" : ` ${languageCopy.rounding}`;
    appendText("p", `${languageCopy.formula}: ${copy.formula}${roundingNote}`, "calculation-note");
    const list = document.createElement("ol");
    report.steps.forEach(({ key, value }) => {
      const item = document.createElement("li");
      const noMeasurementFormat = (kind === "length" && ["subtotal", "final", "centimeters"].includes(key)) ||
        (kind === "flex" && key === "base") || (kind === "sharpening" && key === "final");
      const label = noMeasurementFormat ? formatHockeyMeasurementsAsText(copy.row[key], code, document.body.dataset.page) : copy.row[key];
      item.textContent = `${label}: ${typeof value === "function" ? value(code) : value}`;
      if (noMeasurementFormat) item.dataset.noMeasurementFormat = "";
      list.append(item);
    });
    root.append(list);
    appendText("p", `${languageCopy.uncertainty}: ${copy.uncertainty}`, "calculation-note");
    appendText("p", translateText("This calculation is a Hockey Tools rule of thumb. The linked sources provide context; they do not validate the formula, its weights or its adjustments.", code, document.body.dataset.page), "calculation-note");
    appendText("p", `${languageCopy.sensitivity}: ${copy.sensitivity}`, "calculation-note");
    appendText("p", `${languageCopy.limits}: ${copy.limits}`, "calculation-note");
    appendText("p", `${languageCopy.alternative}: ${copy.alternative}`, "calculation-note");
    appendText("p", languageCopy.confidence, "calculation-note");
    formatMeasurementsInElement(root, code, document.body.dataset.page);
    root.hidden = false;
  };
  let lastCalculationReport = null;
  const renderLastCalculationReport = () => {
    if (lastCalculationReport) renderCalculationReport(lastCalculationReport.kind, lastCalculationReport.report);
  };
  document.querySelectorAll("[data-language]").forEach((select) => select.addEventListener("change", () => {
    setTimeout(renderLastCalculationReport, 0);
  }));
  if (document.body.dataset.page === "flex" && $("flex-form")) {
    const flexLengthParam = new URLSearchParams(window.location.search).get("length");
    if (flexLengthParam && $("flex-length-cm")) {
      const parsedLength = Number(flexLengthParam);
      if (parsedLength >= 90 && parsedLength <= 230) $("flex-length-cm").value = parsedLength;
    }
    const flexAgeParam = new URLSearchParams(window.location.search).get("age");
    if (flexAgeParam && ["youth", "junior", "senior"].includes(flexAgeParam)) $("flex-age").value = flexAgeParam;
    $("flex-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const enteredWeight = Number($("flex-weight").value);
      const weightUnit = $("flex-unit").value;
      const weightKg = weightUnit === "kg" ? enteredWeight : enteredWeight / hockeyConversions.poundsPerKilogram;
      const weight = weightUnit === "kg" ? enteredWeight * hockeyConversions.poundsPerKilogram : enteredWeight;
      const baseFlex = weight / 2;
      const height = Number($("flex-height-cm").value) / hockeyConversions.centimetersPerInch;
      const finalLengthCm = Number($("flex-length-cm").value);
      const style = $("flex-style").value;
      const age = $("flex-age").value;
      const skill = $("flex-skill").value;
      const styleAdjustment = style === "quick" ? -5 : style === "power" ? 5 : style === "control" ? -2.5 : 0;
      const ageAdjustment = age === "youth" ? -10 : age === "junior" ? -5 : 0;
      const skillAdjustment = skill === "beginner" ? -5 : skill === "competitive" ? 2.5 : skill === "elite" ? 5 : 0;
      const heightAdjustment = height < 62 ? -5 : height > 74 ? 5 : 0;
      let lengthAdjustment = 0;
      if (finalLengthCm >= 90 && finalLengthCm <= 230) {
        const lengthDifferenceInches = (152 - finalLengthCm) / hockeyConversions.centimetersPerInch;
        lengthAdjustment = Math.round(lengthDifferenceInches * 3);
      }
      const adjustedFlex = baseFlex + styleAdjustment + ageAdjustment + skillAdjustment + heightAdjustment + lengthAdjustment;
      const flex = roundToFive(adjustedFlex);
      const flexReport = {
        inputs: [
          { key: "weight", getValue: () => calculationWeight(weightKg, weight) },
          { key: "height", getValue: () => `${calculationNumber(Number($("flex-height-cm").value))} cm (${calculationNumber(height)} ${calculationUnit("inch", height, currentLanguage())})` },
          { key: "age", getValue: () => calculationOption("flex-age") },
          { key: "skill", getValue: () => calculationOption("flex-skill") },
          { key: "style", getValue: () => calculationOption("flex-style") },
          { key: "length", getValue: () => finalLengthCm >= 90 && finalLengthCm <= 230 ? `${calculationNumber(finalLengthCm)} cm` : calculationCopy[currentLanguage()].notProvided }
        ],
        steps: [
          { key: "base", value: (code) => `${metricNumber(weightKg, 2, code)} kg (${calculationNumber(weight, code)} lb ÷ 2 = ${calculationNumber(baseFlex, code)} flex)` },
          { key: "style", value: (code) => signedValue(styleAdjustment, "flexPoints", code) },
          { key: "age", value: (code) => signedValue(ageAdjustment, "flexPoints", code) },
          { key: "skill", value: (code) => signedValue(skillAdjustment, "flexPoints", code) },
          { key: "height", value: (code) => `${calculationNumber(Number($("flex-height-cm").value), code)} cm (${calculationNumber(height, code)} ${calculationUnit("inch", height, code)}); ${signedValue(heightAdjustment, "flexPoints", code)}` },
          { key: "length", value: (code) => finalLengthCm >= 90 && finalLengthCm <= 230 ? `round((152 − ${calculationNumber(finalLengthCm, code)}) ÷ ${calculationNumber(2.54, code)} × 3) = ${signedValue(lengthAdjustment, "flexPoints", code)}` : `${signedValue(0, "flexPoints", code)} (${calculationCopy[code].noLengthAdjustment})` },
          { key: "subtotal", value: (code) => `${calculationNumber(baseFlex, code)} ${signedTerm(styleAdjustment, "flex", code)} ${signedTerm(ageAdjustment, "flex", code)} ${signedTerm(skillAdjustment, "flex", code)} ${signedTerm(heightAdjustment, "flex", code)} ${signedTerm(lengthAdjustment, "flex", code)} = ${calculationNumber(adjustedFlex, code)}` },
          { key: "final", value: (code) => `max(5${calculationArgumentSeparator(code)}round(${calculationNumber(adjustedFlex, code)} ÷ 5) × 5) = ${calculationNumber(flex, code)}; ${calculationNumber(Math.max(5, flex - 5), code)}–${calculationNumber(flex + 5, code)}` },
          { key: "baseline", value: (code) => `${calculationNumber(baseFlex, code)} → ${calculationNumber(roundToFive(baseFlex), code)}` }
        ]
      };
      lastCalculationReport = { kind: "flex", report: flexReport };
      renderCalculationReport("flex", flexReport);
      $("flex-number").textContent = flex;
      $("flex-range").textContent = `${Math.max(5, flex - 5)}–${flex + 5}`;
      if ($("flex-length-message")) {
        $("flex-length-message").textContent = finalLengthCm >= 90 && finalLengthCm <= 230 ? resultMessage({
          cs: lengthAdjustment > 0 ? `Při konečné délce ${finalLengthCm} cm bude kratší hůl pravděpodobně působit tužší; odhad zahrnuje korekci přibližně ${lengthAdjustment} ${calculationUnit("flexPoints", lengthAdjustment, "cs")} za zkrácení.` : lengthAdjustment < 0 ? `Při délce ${finalLengthCm} cm je hůl delší než referenčních 152 cm, a proto je odhad upraven přibližně o ${Math.abs(lengthAdjustment)} ${calculationUnit("flexPoints", lengthAdjustment, "cs")} směrem k měkčí hokejce.` : `Délka ${finalLengthCm} cm se blíží referenčním 152 cm použitým pro výchozí odhad.`,
          en: lengthAdjustment > 0 ? `Your ${finalLengthCm} cm final length means a shorter shaft is likely to feel stiffer; the estimate includes roughly ${lengthAdjustment} flex points for cutting.` : lengthAdjustment < 0 ? `At ${finalLengthCm} cm, the final shaft is longer than the 152 cm reference, so the estimate is adjusted about ${Math.abs(lengthAdjustment)} flex points softer.` : `At ${finalLengthCm} cm, this length is close to the 152 cm reference used for the starting estimate.`,
          sv: lengthAdjustment > 0 ? `Din slutliga längd på ${finalLengthCm} cm gör att ett kortare skaft sannolikt känns styvare. Uppskattningen innehåller ungefär ${lengthAdjustment} flexenheter för kapningen.` : lengthAdjustment < 0 ? `Med ${finalLengthCm} cm är skaftet längre än referensmåttet 152 cm, så uppskattningen justeras ungefär ${Math.abs(lengthAdjustment)} flexenheter mjukare.` : `Med ${finalLengthCm} cm ligger längden nära referensmåttet 152 cm för startuppskattningen.`,
          fr: lengthAdjustment > 0 ? `Avec une longueur finale de ${finalLengthCm} cm, un manche plus court semblera probablement plus rigide. L’estimation comprend environ ${lengthAdjustment} points de flex pour la coupe.` : lengthAdjustment < 0 ? `À ${finalLengthCm} cm, la crosse est plus longue que la référence de 152 cm ; l’estimation est donc ajustée d’environ ${Math.abs(lengthAdjustment)} points de flex vers le plus souple.` : `À ${finalLengthCm} cm, cette longueur est proche de la référence de 152 cm utilisée pour l’estimation.`,
          de: lengthAdjustment > 0 ? `Bei einer endgültigen Länge von ${finalLengthCm} cm fühlt sich ein kürzerer Schaft wahrscheinlich steifer an. Die Schätzung enthält für das Kürzen etwa ${lengthAdjustment} Flex-Punkte.` : lengthAdjustment < 0 ? `Bei ${finalLengthCm} cm ist der Schaft länger als die Referenz von 152 cm; die Schätzung wird daher um etwa ${Math.abs(lengthAdjustment)} Flex-Punkte weicher angepasst.` : `Bei ${finalLengthCm} cm liegt die Länge nahe der Referenz von 152 cm für die Anfangsschätzung.`,
          no: lengthAdjustment > 0 ? `Med en sluttlengde på ${finalLengthCm} cm vil en kortere skaft sannsynligvis føles stivere. Overslaget inkluderer omtrent ${lengthAdjustment} flexpunkter for kappingen.` : lengthAdjustment < 0 ? `Med ${finalLengthCm} cm er skaftet lengre enn referansen på 152 cm, så overslaget justeres omtrent ${Math.abs(lengthAdjustment)} flexpunkter mykere.` : `Med ${finalLengthCm} cm ligger lengden nær referansen på 152 cm.`,
          da: lengthAdjustment > 0 ? `Med en sluttlængde på ${finalLengthCm} cm vil en kortere skaft sandsynligvis føles stivere. Skønnet indeholder cirka ${lengthAdjustment} flexpoint for afkortningen.` : lengthAdjustment < 0 ? `Med ${finalLengthCm} cm er skaftet længere end reference på 152 cm, så skønnet justeres cirka ${Math.abs(lengthAdjustment)} flexpoint blødere.` : `Med ${finalLengthCm} cm ligger længden tæt på reference på 152 cm.`,
          fi: lengthAdjustment > 0 ? `Kun lopullinen pituus on ${finalLengthCm} cm, lyhyempi varsi tuntuu todennäköisesti jäykemmältä. Arvio sisältää noin ${lengthAdjustment} flexpistettä lyhentämisen vuoksi.` : lengthAdjustment < 0 ? `Kun pituus on ${finalLengthCm} cm, varsi on pidempi kuin 152 cm:n vertailupituus, joten arvioa muutetaan noin ${Math.abs(lengthAdjustment)} flexpistettä pehmeämmäksi.` : `Pituus ${finalLengthCm} cm on lähellä lähtöarvion 152 cm:n vertailupituutta.`
        }) : "";
      }
      const messages = age === "youth" ? {
        cs: "Hokejka s flexem v tomto měkčím rozmezí by se měla rozvíjejícímu se hráči snadněji prohýbat. Upřednostněte pohodlí a čistý kontakt s pukem.",
        en: "This softer range should be easier to load for a developing player. Prioritize comfort and clean contact.",
        sv: "Det här mjukare intervallet bör vara lättare att belasta för en spelare under utveckling. Prioritera komfort och rena träffar.",
        fr: "Cette plage plus souple devrait être plus facile à charger pour un joueur en développement. Privilégiez le confort et un contact propre.",
        de: "Dieser weichere Bereich lässt sich für Spieler in der Entwicklung leichter laden. Bevorzuge Komfort und sauberen Kontakt.",
        no: "Dette mykere intervallet bør være lettere å belaste for en spiller i utvikling. Prioriter komfort og gode treff.",
        da: "Dette blødere interval bør være lettere at belaste for en spiller i udvikling. Prioritér komfort og rene træf.",
        fi: "Tämä pehmeämpi alue on helpompi ladata kehittyvälle pelaajalle. Panosta mukavuuteen ja puhtaisiin osumiin."
      } : skill === "beginner" ? {
        cs: "Hokejka s tímto poddajnějším výchozím flexem by vám měla pomoci naučit se ji prohýbat bez násilného pohybu při střelbě.",
        en: "This forgiving starting point should help you learn to load the shaft without forcing your shot.",
        sv: "Den här förlåtande startpunkten hjälper dig att lära dig belasta skaftet utan att forcera skottet.",
        fr: "Ce point de départ tolérant aide à charger le manche sans forcer le tir.",
        de: "Dieser gutmütige Ausgangspunkt hilft dir, den Schaft zu laden, ohne den Schuss zu erzwingen.",
        no: "Dette tilgivende utgangspunktet hjelper deg å lære å belaste skaftet uten å tvinge skuddet.",
        da: "Dette tilgivende udgangspunkt hjælper dig med at belaste skaftet uden at forcere skuddet.",
        fi: "Tämä anteeksiantava lähtökohta auttaa lataamaan vartta ilman väkisin tehtyä laukausta."
      } : {
        cs: "Tento vyvážený výchozí flex má podpořit uvolnění střely, její přesnost a cit pro puk.",
        en: "This balanced starting point is designed to support release, accuracy and puck feel.",
        sv: "Den här balanserade startpunkten är utformad för skott, precision och puckkänsla.",
        fr: "Ce point de départ équilibré favorise le déclenchement, la précision et le contrôle du palet.",
        de: "Dieser ausgewogene Ausgangspunkt unterstützt Release, Genauigkeit und Puckgefühl.",
        no: "Dette balanserte utgangspunktet støtter release, presisjon og puckfølelse.",
        da: "Dette balancerede udgangspunkt understøtter release, præcision og puckfornemmelse.",
        fi: "Tämä tasapainoinen lähtökohta tukee laukaisua, tarkkuutta ja kiekon tuntumaa."
      };
      $("flex-message").textContent = resultMessage(messages);
    });
  }

  if (document.body.dataset.page === "length" && $("length-form")) {
    $("length-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const height = Number($("height-cm").value) / hockeyConversions.centimetersPerInch;
      const category = $("length-age").value;
      const position = $("length-position").value;
      const skates = $("length-skates").value;
      const ageOffset = category === "youth" ? 8 : category === "junior" ? 9 : 10;
      const footwearAdjustment = skates === "off" ? -1.5 : 0;
      const positionAdjustment = position === "defense" ? 2 : position === "goalie" ? -1 : 0;
      const lengthBeforeRounding = height - ageOffset + footwearAdjustment + positionAdjustment;
      const recommended = Math.max(30, Math.round(lengthBeforeRounding));
      const recommendedCm = Math.round(recommended * hockeyConversions.centimetersPerInch);
      const rangeMinCm = Math.round((recommended - 2) * hockeyConversions.centimetersPerInch);
      const rangeMaxCm = Math.round((recommended + 2) * hockeyConversions.centimetersPerInch);
      const lengthReport = {
        inputs: [
          { key: "height", getValue: () => `${calculationNumber(Number($("height-cm").value))} cm (${calculationNumber(height)} ${calculationUnit("inch", height, currentLanguage())})` },
          { key: "footwear", getValue: () => calculationOption("length-skates") },
          { key: "age", getValue: () => calculationOption("length-age") },
          { key: "position", getValue: () => calculationOption("length-position") }
        ],
        steps: [
          { key: "conversion", value: (code) => `${calculationNumber(Number($("height-cm").value), code)} cm (${calculationNumber(height, code)} ${calculationUnit("inch", height, code)})` },
          { key: "age", value: (code) => `−${ageOffset} ${calculationUnit("inch", ageOffset, code)} (${calculationOption("length-age", code)})` },
          { key: "footwear", value: (code) => signedValue(footwearAdjustment, "inch", code) },
          { key: "position", value: (code) => signedValue(positionAdjustment, "inch", code) },
          { key: "subtotal", value: (code) => `${calculationNumber(Number($("height-cm").value), code)} cm ${signedCentimeterTerm(-ageOffset, code)} ${signedCentimeterTerm(footwearAdjustment, code)} ${signedCentimeterTerm(positionAdjustment, code)} = ${metricNumber(lengthBeforeRounding * hockeyConversions.centimetersPerInch, 2, code)} cm (${calculationNumber(height, code)} ${signedTerm(-ageOffset, "inch", code)} ${signedTerm(footwearAdjustment, "inch", code)} ${signedTerm(positionAdjustment, "inch", code)} = ${calculationNumber(lengthBeforeRounding, code)} ${calculationUnit("inch", lengthBeforeRounding, code)})` },
          { key: "final", value: (code) => `${metricNumber(recommended * hockeyConversions.centimetersPerInch, 2, code)} cm (max(30${calculationArgumentSeparator(code)}round(${calculationNumber(lengthBeforeRounding, code)})) = ${calculationNumber(recommended, code)} ${calculationUnit("inch", recommended, code)})` },
          { key: "centimeters", value: (code) => `${calculationNumber(recommendedCm, code)} cm (${calculationNumber(recommended, code)} ${calculationUnit("inch", recommended, code)} = ${metricNumber(recommended * hockeyConversions.centimetersPerInch, 2, code)} cm)` },
          { key: "band", value: (code) => `${calculationNumber(rangeMinCm, code)}–${calculationNumber(rangeMaxCm, code)} cm` }
        ]
      };
      lastCalculationReport = { kind: "length", report: lengthReport };
      renderCalculationReport("length", lengthReport);
      $("length-number").textContent = recommendedCm;
      $("length-number").parentElement.lastChild.textContent = " cm";
      $("length-range").textContent = `${rangeMinCm}–${rangeMaxCm} cm`;
      if ($("length-flex-link")) {
        $("length-flex-link").href = `../flex-calculator/?length=${Math.round(recommended * hockeyConversions.centimetersPerInch)}&age=${encodeURIComponent(category)}`;
      }
      if ($("length-flex-note")) {
        $("length-flex-note").textContent = resultMessage({
          cs: "Konečná délka ovlivňuje flex: zkrácená hůl působí tužší, proto při výběru flexu použijte tento rozměr.",
          en: "Your final length affects flex: shortening a shaft makes it feel stiffer, so use this measurement when choosing a flex.",
          sv: "Din slutliga längd påverkar flexen: ett kortare skaft känns styvare, så använd måttet när du väljer flex.",
          fr: "Votre longueur finale influence le flex : raccourcir le manche le rend plus rigide, utilisez donc cette mesure pour choisir le flex.",
          de: "Deine endgültige Länge beeinflusst den Flex: Ein kürzerer Schaft fühlt sich steifer an, berücksichtige dieses Maß daher bei der Flexwahl.",
          no: "Sluttlengden påvirker flexen: en kortere skaft føles stivere, så bruk dette målet når du velger flex.",
          da: "Din sluttlængde påvirker flexen: en kortere skaft føles stivere, så brug målet, når du vælger flex.",
          fi: "Lopullinen pituus vaikuttaa flexiin: lyhyempi varsi tuntuu jäykemmältä, joten käytä mittaa flexiä valittaessa."
        });
      }
      $("length-message").textContent = resultMessage({
        cs: position === "defense" ? "Tento o něco delší výchozí rozměr poskytuje větší dosah při vypichování puku a přihrávkách při zachování pohodlného postoje." : "Tento rozměr je určen pro přirozený bruslařský postoj. Před zkrácením ověřte, že čepel doléhá na led.",
        en: position === "defense" ? "This slightly longer starting point adds reach for poke checks and passing while keeping a comfortable stance." : "This is measured for a natural skating stance. Confirm the blade sits flat before cutting.",
        sv: position === "defense" ? "Den här något längre startpunkten ger bättre räckvidd för petningar och passningar med en bekväm hållning." : "Det här måttet är anpassat för en naturlig skridskohållning. Kontrollera att klubbans blad ligger plant mot isen före kapning.",
        fr: position === "defense" ? "Ce point de départ légèrement plus long offre plus de portée pour les poke-checks et les passes, tout en gardant une posture confortable." : "Cette mesure correspond à une posture naturelle sur les patins. Vérifiez que la lame repose à plat avant de couper.",
        de: position === "defense" ? "Dieser etwas längere Ausgangspunkt bietet mehr Reichweite für Poke-Checks und Pässe bei bequemer Haltung." : "Dieses Maß ist für eine natürliche Haltung auf dem Eis gedacht. Prüfe vor dem Kürzen, ob die Kufe flach aufliegt.",
        no: position === "defense" ? "Dette litt lengre utgangspunktet gir bedre rekkevidde for poke-checker og pasninger med en komfortabel stilling." : "Dette målet er beregnet for en naturlig skøytestilling. Sjekk at køllebladet ligger flatt mot isen før du kapper.",
        da: position === "defense" ? "Dette lidt længere udgangspunkt giver ekstra rækkevidde til poke-checks og afleveringer i en behagelig stilling." : "Målet er beregnet til en naturlig skøjteløbsstilling. Kontrollér, at køllebladet ligger fladt mod isen før afkortning.",
        fi: position === "defense" ? "Tämä hieman pidempi lähtökohta antaa lisää ulottuvuutta riistoihin ja syöttöihin mukavassa asennossa." : "Mitta on tarkoitettu luonnolliseen luisteluasentoon. Tarkista, että lapa osuu tasaisesti jäähän ennen lyhentämistä."
      });
    });
  }

  if (document.body.dataset.page === "sharpening" && $("sharpening-form")) {
    $("sharpening-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const enteredWeight = Number($("skate-weight").value);
      const weightUnit = $("skate-unit").value;
      const weightKg = weightUnit === "kg" ? enteredWeight : enteredWeight / hockeyConversions.poundsPerKilogram;
      const weight = weightUnit === "kg" ? enteredWeight * hockeyConversions.poundsPerKilogram : enteredWeight;
      const level = $("skate-level").value;
      const ice = $("ice-condition").value;
      const preference = $("skate-preference").value;
      const weightAdjustment = weight < 120 ? 0.125 : weight > 210 ? -0.125 : 0;
      const skillAdjustment = ["beginner", "youth"].includes(level) ? 0.125 : level === "competitive" ? -0.125 : 0;
      const iceAdjustment = ice === "hard" ? 0.125 : ice === "soft" ? -0.125 : 0;
      const preferenceAdjustment = preference === "grip" ? -0.125 : preference === "glide" ? 0.125 : 0;
      const hollowBeforeClamp = 0.625 + weightAdjustment + skillAdjustment + iceAdjustment + preferenceAdjustment;
      const hollow = Math.min(0.875, Math.max(0.375, hollowBeforeClamp));
      const bandMinimum = Math.max(0.375, hollow - 0.125);
      const bandMaximum = Math.min(0.875, hollow + 0.125);
      const labels = { 0.375: '3/8"', 0.5: '1/2"', 0.625: '5/8"', 0.75: '3/4"', 0.875: '7/8"' };
      const sharpeningReport = {
        inputs: [
          { key: "weight", getValue: () => calculationWeight(weightKg, weight) },
          { key: "skill", getValue: () => calculationOption("skate-level") },
          { key: "ice", getValue: () => calculationOption("ice-condition") },
          { key: "preference", getValue: () => calculationOption("skate-preference") }
        ],
        steps: [
          { key: "base", value: (code) => `5/8 ${calculationUnit("inch", 0.625, code)} = ${calculationNumber(0.625, code)} ${calculationUnit("inch", 0.625, code)}` },
          { key: "weight", value: (code) => `${calculationWeight(weightKg, weight, code)}: ${signedValue(weightAdjustment, "inch", code)}` },
          { key: "skill", value: (code) => signedValue(skillAdjustment, "inch", code) },
          { key: "ice", value: (code) => signedValue(iceAdjustment, "inch", code) },
          { key: "preference", value: (code) => signedValue(preferenceAdjustment, "inch", code) },
          { key: "subtotal", value: (code) => `${calculationNumber(0.625, code)} ${calculationUnit("inch", 0.625, code)} ${signedTerm(weightAdjustment, "inch", code)} ${signedTerm(skillAdjustment, "inch", code)} ${signedTerm(iceAdjustment, "inch", code)} ${signedTerm(preferenceAdjustment, "inch", code)} = ${calculationNumber(hollowBeforeClamp, code)} ${calculationUnit("inch", hollowBeforeClamp, code)}` },
          { key: "final", value: (code) => `${formatHollowMetric(String(hollow), code)} (min(${calculationNumber(0.875, code)}${calculationArgumentSeparator(code)}max(${calculationNumber(0.375, code)}${calculationArgumentSeparator(code)}${calculationNumber(hollowBeforeClamp, code)})) = ${calculationNumber(hollow, code)} ${calculationUnit("inch", hollow, code)})` },
          { key: "band", value: () => `${labels[bandMinimum]}–${labels[bandMaximum]}` }
        ]
      };
      lastCalculationReport = { kind: "sharpening", report: sharpeningReport };
      renderCalculationReport("sharpening", sharpeningReport);
      $("hollow-number").textContent = labels[hollow];
      $("hollow-message").textContent = resultMessage({
        cs: hollow <= 0.5 ? "Menší poloměr a hlubší žlábek často působí větším záběrem, ale mohou zvýšit odpor. Porovnejte jej s blízkou mělčí variantou." : hollow >= 0.75 ? "Větší poloměr a mělčí žlábek mohou usnadnit skluz, ale hrany mohou působit méně jistě. Před rozhodnutím je vyzkoušejte." : "Tuto hodnotu berte jako výchozí srovnávací bod, nikoli naměřené optimum. Při dalším kroku se řiďte kontrolou hran a pocitem na ledě.",
        en: hollow <= 0.5 ? "A smaller, deeper radius often feels like more bite, but may add drag. Compare it with a nearby shallower option." : hollow >= 0.75 ? "A larger, shallower radius may feel easier to glide on but can feel less secure on the edges. Test before deciding." : "Treat this value as a comparison starting point, not a measured optimum. Let edge checks and on-ice feel guide your next step.",
        sv: hollow <= 0.5 ? "En mindre och djupare skålradie känns ofta mer greppig men kan öka motståndet. Jämför med ett närliggande grundare alternativ." : hollow >= 0.75 ? "En större och grundare skålradie kan kännas lättare att glida på men mindre säker på kanterna. Prova innan du bestämmer dig." : "Se värdet som en jämförelsepunkt, inte ett uppmätt optimum. Låt kantkontroll och känslan på isen styra nästa steg.",
        fr: hollow <= 0.5 ? "Un rayon plus petit et plus profond donne souvent une sensation d’accroche accrue, mais peut ajouter de la résistance. Comparez avec un rayon voisin moins profond." : hollow >= 0.75 ? "Un rayon plus grand et moins profond peut faciliter la glisse, mais sembler moins sûr sur les carres. Testez avant de décider." : "Considérez cette valeur comme un point de comparaison, pas comme un optimum mesuré. Les contrôles des carres et vos sensations sur la glace guideront la suite.",
        de: hollow <= 0.5 ? "Ein kleinerer, tieferer Radius fühlt sich oft bissiger an, kann aber mehr Widerstand erzeugen. Vergleiche ihn mit einer benachbarten flacheren Option." : hollow >= 0.75 ? "Ein größerer, flacherer Radius kann das Gleiten erleichtern, sich auf den Kanten aber weniger sicher anfühlen. Teste ihn vor einer Entscheidung." : "Betrachte diesen Wert als Vergleichs-Ausgangspunkt, nicht als gemessenes Optimum. Kantenprüfung und Laufgefühl sollten den nächsten Schritt bestimmen.",
        no: hollow <= 0.5 ? "En mindre og dypere radius føles ofte mer gripevillig, men kan gi mer motstand. Sammenlign med et nærliggende grunnere alternativ." : hollow >= 0.75 ? "En større og grunnere radius kan gjøre det lettere å gli, men føles mindre sikker på kantene. Test før du bestemmer deg." : "Se på verdien som et sammenligningspunkt, ikke et målt optimum. La kantkontroll og følelsen på isen styre neste steg.",
        da: hollow <= 0.5 ? "En mindre og dybere radius føles ofte mere gribende, men kan give mere modstand. Sammenlign med en nærliggende fladere mulighed." : hollow >= 0.75 ? "En større og fladere radius kan gøre det lettere at glide, men føles mindre sikker på kanterne. Test, før du beslutter dig." : "Betragt værdien som et sammenligningspunkt, ikke et målt optimum. Lad kantkontrol og følelsen på isen styre næste skridt.",
        fi: hollow <= 0.5 ? "Pienempi ja syvempi säde tuntuu usein pitävämmältä, mutta voi lisätä vastusta. Vertaa sitä lähellä olevaan matalampaan uraan." : hollow >= 0.75 ? "Suurempi ja matalampi säde voi helpottaa liukumista, mutta tuntua reunoilla epävarmemmalta. Kokeile ennen päätöstä." : "Pidä arvoa vertailukohtana, älä mitattuna optimina. Reunojen tarkistus ja jäällä saatu tuntuma ohjaavat seuraavaa askelta."
      });
      formatMeasurementsInElement($("hollow-number"), currentLanguage(), "sharpening");
      formatMeasurementsInElement($("hollow-message"), currentLanguage(), "sharpening");
      $("hollow-range").textContent = `${labels[bandMinimum]}–${labels[bandMaximum]}`;
      formatMeasurementsInElement($("hollow-range"), currentLanguage(), "sharpening");
    });
  }
})();
