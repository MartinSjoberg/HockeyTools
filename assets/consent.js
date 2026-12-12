(() => {
  "use strict";

  if (document.body.dataset.page === "flex" && new URLSearchParams(location.search).get("embed") === "1") return;

  const messages = {
    en: {
      title: "Analytics privacy",
      description: "With your permission, Microsoft Clarity uses cookies, heatmaps and session recordings to help us understand site use. Recordings may include your interactions and calculator results. You can change your choice at any time.",
      privacy: "Privacy information", accept: "Accept analytics", reject: "Reject analytics", settings: "Analytics settings",
      error: "Your choice could not be saved. Check your browser storage settings; if necessary, clear this site's stored data."
    },
    sv: {
      title: "Integritet och analys",
      description: "Med ditt samtycke använder Microsoft Clarity kakor, värmekartor och sessionsinspelningar för att hjälpa oss förstå hur sajten används. Inspelningar kan innehålla dina interaktioner och kalkylatorresultat. Du kan ändra ditt val när som helst.",
      privacy: "Integritetsinformation", accept: "Acceptera analys", reject: "Neka analys", settings: "Analysinställningar",
      error: "Ditt val kunde inte sparas. Kontrollera webbläsarens lagringsinställningar och rensa vid behov webbplatsens lagrade data."
    },
    no: {
      title: "Personvern og analyse",
      description: "Med ditt samtykke bruker Microsoft Clarity informasjonskapsler, varmekart og øktopptak for å hjelpe oss å forstå bruken av nettstedet. Opptak kan inneholde handlingene dine og kalkulatorresultater. Du kan endre valget når som helst.",
      privacy: "Personverninformasjon", accept: "Godta analyse", reject: "Avvis analyse", settings: "Analyseinnstillinger",
      error: "Valget kunne ikke lagres. Kontroller nettleserens lagringsinnstillinger og slett om nødvendig nettstedets lagrede data."
    },
    da: {
      title: "Privatliv og analyse",
      description: "Med dit samtykke bruger Microsoft Clarity cookies, varmekort og sessionsoptagelser til at hjælpe os med at forstå brugen af siden. Optagelser kan indeholde dine handlinger og beregnerresultater. Du kan altid ændre dit valg.",
      privacy: "Privatlivsinformation", accept: "Acceptér analyse", reject: "Afvis analyse", settings: "Analyseindstillinger",
      error: "Dit valg kunne ikke gemmes. Kontrollér browserens lagerindstillinger, og slet om nødvendigt sidens gemte data."
    },
    fi: {
      title: "Tietosuoja ja analytiikka",
      description: "Suostumuksellasi Microsoft Clarity käyttää evästeitä, lämpökarttoja ja istuntotallenteita sivuston käytön ymmärtämiseen. Tallenteet voivat sisältää toimintasi ja laskurien tuloksia. Voit muuttaa valintaasi milloin tahansa.",
      privacy: "Tietosuojatiedot", accept: "Hyväksy analytiikka", reject: "Hylkää analytiikka", settings: "Analytiikka-asetukset",
      error: "Valintaasi ei voitu tallentaa. Tarkista selaimen tallennusasetukset ja poista tarvittaessa sivuston tallennetut tiedot."
    },
    de: {
      title: "Datenschutz und Analyse",
      description: "Mit Ihrer Einwilligung verwendet Microsoft Clarity Cookies, Heatmaps und Sitzungsaufzeichnungen, damit wir die Nutzung der Website verstehen. Aufzeichnungen können Ihre Interaktionen und Rechnerergebnisse enthalten. Sie können Ihre Wahl jederzeit ändern.",
      privacy: "Datenschutzinformationen", accept: "Analyse akzeptieren", reject: "Analyse ablehnen", settings: "Analyse-Einstellungen",
      error: "Ihre Auswahl konnte nicht gespeichert werden. Prüfen Sie die Speichereinstellungen Ihres Browsers und löschen Sie gegebenenfalls die gespeicherten Websitedaten."
    },
    fr: {
      title: "Confidentialité et analyse",
      description: "Avec votre accord, Microsoft Clarity utilise des cookies, des cartes de chaleur et des enregistrements de session pour nous aider à comprendre l'utilisation du site. Les enregistrements peuvent inclure vos interactions et les résultats des calculateurs. Vous pouvez modifier votre choix à tout moment.",
      privacy: "Informations de confidentialité", accept: "Accepter l'analyse", reject: "Refuser l'analyse", settings: "Paramètres d'analyse",
      error: "Votre choix n'a pas pu être enregistré. Vérifiez les paramètres de stockage du navigateur et, si nécessaire, effacez les données enregistrées du site."
    },
    cs: {
      title: "Soukromí a analytika",
      description: "S vaším souhlasem používá Microsoft Clarity soubory cookie, teplotní mapy a záznamy relací, aby nám pomohl porozumět používání webu. Záznamy mohou obsahovat vaše interakce a výsledky kalkulaček. Svou volbu můžete kdykoli změnit.",
      privacy: "Informace o soukromí", accept: "Přijmout analytiku", reject: "Odmítnout analytiku", settings: "Nastavení analytiky",
      error: "Vaši volbu se nepodařilo uložit. Zkontrolujte nastavení úložiště prohlížeče a případně smažte uložená data tohoto webu."
    }
  };
  const htmlLanguage = document.documentElement.lang.split("-")[0];
  const language = htmlLanguage === "nb" ? "no" : htmlLanguage;
  const text = messages[language] || messages.en;
  const key = "hockeytools-analytics-consent";
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  let clarityStarted = false;
  let expiryTimer;

  const panel = document.createElement("section");
  panel.className = "consent-panel";
  panel.dataset.noTranslate = "";
  panel.setAttribute("aria-labelledby", "consent-title");
  panel.hidden = true;
  const title = document.createElement("h2");
  title.id = "consent-title";
  title.textContent = text.title;
  const description = document.createElement("p");
  description.textContent = text.description;
  const privacy = document.createElement("a");
  privacy.href = `${language === "en" || !messages[language] ? "" : `/${language}`}/about-site/#privacy`;
  privacy.textContent = text.privacy;
  const actions = document.createElement("div");
  actions.className = "consent-actions";
  const accept = document.createElement("button");
  accept.type = "button";
  accept.textContent = text.accept;
  const reject = document.createElement("button");
  reject.type = "button";
  reject.textContent = text.reject;
  const error = document.createElement("p");
  error.className = "consent-error";
  error.setAttribute("role", "alert");
  actions.append(accept, reject);
  panel.append(title, description, privacy, actions, error);
  document.body.append(panel);

  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "consent-settings";
  settings.dataset.noTranslate = "";
  settings.textContent = text.settings;
  document.querySelector(".site-footer > div:last-child").append(settings);
  settings.addEventListener("click", () => {
    panel.hidden = false;
    accept.focus();
  });

  function readChoice() {
    let value;
    try {
      value = localStorage.getItem(key);
    } catch (exception) {
      console.error("Could not read analytics consent:", exception);
      error.textContent = text.error;
      return null;
    }
    if (!value) return null;
    try {
      const choice = JSON.parse(value);
      if ((choice.status === "granted" || choice.status === "denied") &&
          Number.isFinite(choice.time) && choice.time <= Date.now() && Date.now() - choice.time < lifetime) return choice;
    } catch (exception) {
      console.error("Invalid analytics consent:", exception);
    }
    return null;
  }

  function startClarity() {
    if (clarityStarted) return;
    clarityStarted = true;
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.clarity.ms/tag/zr5l5fhf59";
    script.addEventListener("error", () => console.error("Could not load Microsoft Clarity."));
    document.head.append(script);
  }

  function stopClarity() {
    if (!clarityStarted) return;
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
    window.clarity("stop");
  }

  function scheduleExpiry(choice) {
    clearTimeout(expiryTimer);
    const remaining = choice.time + lifetime - Date.now();
    expiryTimer = setTimeout(() => {
      if (Date.now() >= choice.time + lifetime) {
        stopClarity();
        location.reload();
      } else {
        scheduleExpiry(choice);
      }
    }, Math.min(Math.max(remaining, 0), 24 * 60 * 60 * 1000));
  }

  function choose(status) {
    const choice = { status, time: Date.now() };
    try {
      localStorage.setItem(key, JSON.stringify(choice));
    } catch (exception) {
      console.error("Could not save analytics consent:", exception);
      if (status === "denied") {
        stopClarity();
        try {
          localStorage.removeItem(key);
        } catch (removeException) {
          console.error("Could not remove analytics consent:", removeException);
        }
      }
      error.textContent = text.error;
      return;
    }
    error.textContent = "";
    panel.hidden = true;
    if (status === "granted") {
      startClarity();
      scheduleExpiry(choice);
    } else if (clarityStarted) {
      stopClarity();
      location.reload();
    }
  }

  accept.addEventListener("click", () => choose("granted"));
  reject.addEventListener("click", () => choose("denied"));
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      stopClarity();
      location.reload();
    }
  });

  const choice = readChoice();
  if (!choice) {
    panel.hidden = false;
  } else if (choice.status === "granted") {
    startClarity();
    scheduleExpiry(choice);
  }
})();
