"use strict";

const swedeHockey = {
  name: "SwedeHockey Elite",
  organizer: "SwedeHockey Elite",
  city: "Munkedal",
  venue: null,
  country: "se",
  type: "program",
  birthYears: [2017],
  activityLanguages: [],
  coach: "Henrik Rehnberg",
  poster: "/assets/swedehockey-elite-2027.png",
  sessions: [
    ["2027-04-04", "10:00", "13:00"],
    ["2027-04-24", "13:00", "16:00"],
    ["2027-04-25", "13:00", "16:00"],
    ["2027-05-02", "13:00", "16:00"],
    ["2027-05-23", "13:00", "16:00"],
    ["2027-05-29", "10:00", "13:00"],
    ["2027-06-12", "13:00", "16:00"]
  ]
};

const copy = {
  en: {
    title: "Hockey training, camps and courses", seoTitle: "Hockey Training, Camps & Courses", intro: "Find hockey training sessions, camps and longer development programmes.", body: "Check current details and registration with the organiser.",
    filters: "Filter activities", type: "Type", allTypes: "All types", training: "Training session", camp: "Camp", program: "Development programme", country: "Country", allCountries: "All countries", sweden: "Sweden", city: "City or town", from: "From date", to: "To date", birthYear: "Player birth year", birthHint: "Enter a four-digit year.", reset: "Clear filters", count: "Activities", empty: "No activities match these filters.", invalidYear: "Enter a four-digit birth year.", invalidDates: "The end date must be on or after the start date.",
    organizer: "Organiser", location: "Location", venueUnknown: "Ice rink not specified", age: "Players born in", language: "Activity language", unknown: "Not specified; ask the organiser", dates: "Ice sessions", hours: "21 hours on ice", price: "Price", priceValue: "SEK 3,800 + VAT", focus: "Focus", focusValue: "Game understanding and game-like situations", coach: "Head coach", contact: "Express interest by email", poster: "View the original invitation", posterAlt: "SwedeHockey Elite invitation for players born in 2017", notice: "Dates, availability and conditions may change. Confirm details with the organiser before registering."
  },
  sv: {
    title: "Hockeyträningar, läger och utbildningar", seoTitle: "Hockeyträningar, läger och utbildningar", intro: "Hitta enstaka hockeyträningar, läger och längre utbildningsprogram.", body: "Kontrollera aktuella uppgifter och anmälan med arrangören.",
    filters: "Filtrera aktiviteter", type: "Typ", allTypes: "Alla typer", training: "Träningspass", camp: "Läger", program: "Utbildningsprogram", country: "Land", allCountries: "Alla länder", sweden: "Sverige", city: "Ort", from: "Från datum", to: "Till datum", birthYear: "Spelarens födelseår", birthHint: "Ange ett fyrsiffrigt årtal.", reset: "Rensa filter", count: "Aktiviteter", empty: "Inga aktiviteter matchar filtren.", invalidYear: "Ange ett fyrsiffrigt födelseår.", invalidDates: "Slutdatum måste vara samma som eller senare än startdatum.",
    organizer: "Arrangör", location: "Plats", venueUnknown: "Ishall anges inte", age: "Spelare födda", language: "Aktivitetens språk", unknown: "Inte angivet – fråga arrangören", dates: "Ispass", hours: "21 timmar på is", price: "Pris", priceValue: "3 800 kr + moms", focus: "Fokus", focusValue: "Spelförståelse och matchliknande situationer", coach: "Huvudtränare", contact: "Gör en intresseanmälan via e-post", poster: "Visa originalinbjudan", posterAlt: "Inbjudan till SwedeHockey Elite för spelare födda 2017", notice: "Datum, tillgänglighet och villkor kan ändras. Kontrollera uppgifterna med arrangören före anmälan."
  },
  no: {
    title: "Hockeytreninger, leirer og kurs", seoTitle: "Hockeytreninger, leirer og kurs", intro: "Finn enkelttreninger, hockeyleirer og lengre utviklingsprogrammer.", body: "Sjekk oppdatert informasjon og påmelding hos arrangøren.",
    filters: "Filtrer aktiviteter", type: "Type", allTypes: "Alle typer", training: "Treningsøkt", camp: "Leir", program: "Utviklingsprogram", country: "Land", allCountries: "Alle land", sweden: "Sverige", city: "Sted", from: "Fra dato", to: "Til dato", birthYear: "Spillerens fødselsår", birthHint: "Oppgi et firesifret årstall.", reset: "Nullstill filtre", count: "Aktiviteter", empty: "Ingen aktiviteter samsvarer med filtrene.", invalidYear: "Oppgi et firesifret fødselsår.", invalidDates: "Sluttdatoen må være samme dag som eller etter startdatoen.",
    organizer: "Arrangør", location: "Sted", venueUnknown: "Ishall er ikke oppgitt", age: "Spillere født i", language: "Aktivitetens språk", unknown: "Ikke oppgitt – spør arrangøren", dates: "Isøkter", hours: "21 timer på is", price: "Pris", priceValue: "3 800 SEK + mva.", focus: "Fokus", focusValue: "Spillforståelse og kamplignende situasjoner", coach: "Hovedtrener", contact: "Meld interesse på e-post", poster: "Se den opprinnelige invitasjonen", posterAlt: "Invitasjon til SwedeHockey Elite for spillere født i 2017", notice: "Datoer, tilgjengelighet og vilkår kan endres. Bekreft opplysningene med arrangøren før påmelding."
  },
  da: {
    title: "Hockeytræninger, lejre og kurser", seoTitle: "Hockeytræninger, lejre og kurser", intro: "Find enkelte hockeytræninger, lejre og længere udviklingsforløb.", body: "Tjek aktuelle oplysninger og tilmelding hos arrangøren.",
    filters: "Filtrér aktiviteter", type: "Type", allTypes: "Alle typer", training: "Træningspas", camp: "Lejr", program: "Udviklingsforløb", country: "Land", allCountries: "Alle lande", sweden: "Sverige", city: "By", from: "Fra dato", to: "Til dato", birthYear: "Spillerens fødselsår", birthHint: "Indtast et firecifret årstal.", reset: "Nulstil filtre", count: "Aktiviteter", empty: "Ingen aktiviteter matcher filtrene.", invalidYear: "Indtast et firecifret fødselsår.", invalidDates: "Slutdatoen skal være samme dag som eller efter startdatoen.",
    organizer: "Arrangør", location: "Sted", venueUnknown: "Ishal er ikke oplyst", age: "Spillere født i", language: "Aktivitetens sprog", unknown: "Ikke oplyst – spørg arrangøren", dates: "Ispas", hours: "21 timer på is", price: "Pris", priceValue: "3.800 SEK + moms", focus: "Fokus", focusValue: "Spilforståelse og kamplignende situationer", coach: "Cheftræner", contact: "Tilkendegiv interesse via e-mail", poster: "Se den oprindelige invitation", posterAlt: "Invitation til SwedeHockey Elite for spillere født i 2017", notice: "Datoer, ledige pladser og vilkår kan ændre sig. Bekræft oplysningerne hos arrangøren før tilmelding."
  },
  fi: {
    title: "Jääkiekkoharjoitukset, leirit ja koulutukset", seoTitle: "Jääkiekkoharjoitukset, leirit ja koulutukset", intro: "Löydä yksittäisiä jääkiekkoharjoituksia, leirejä ja pidempiä koulutusohjelmia.", body: "Tarkista ajantasaiset tiedot ja ilmoittautuminen järjestäjältä.",
    filters: "Rajaa tapahtumia", type: "Tyyppi", allTypes: "Kaikki tyypit", training: "Harjoitus", camp: "Leiri", program: "Koulutusohjelma", country: "Maa", allCountries: "Kaikki maat", sweden: "Ruotsi", city: "Paikkakunta", from: "Alkaen", to: "Päättyen", birthYear: "Pelaajan syntymävuosi", birthHint: "Anna nelinumeroinen vuosiluku.", reset: "Tyhjennä rajaukset", count: "Tapahtumat", empty: "Rajauksilla ei löytynyt tapahtumia.", invalidYear: "Anna nelinumeroinen syntymävuosi.", invalidDates: "Päättymispäivä ei voi olla ennen alkamispäivää.",
    organizer: "Järjestäjä", location: "Paikka", venueUnknown: "Jäähallia ei ole ilmoitettu", age: "Syntymävuosi", language: "Tapahtuman kieli", unknown: "Ei ilmoitettu – kysy järjestäjältä", dates: "Jäävuorot", hours: "21 tuntia jäällä", price: "Hinta", priceValue: "3 800 SEK + alv", focus: "Painopiste", focusValue: "Pelintuntemus ja pelinomaiset tilanteet", coach: "Päävalmentaja", contact: "Ilmoita kiinnostuksesi sähköpostitse", poster: "Katso alkuperäinen kutsu", posterAlt: "SwedeHockey Elite -kutsu vuonna 2017 syntyneille pelaajille", notice: "Päivämäärät, paikkatilanne ja ehdot voivat muuttua. Varmista tiedot järjestäjältä ennen ilmoittautumista."
  },
  de: {
    title: "Eishockeytraining, Camps und Kurse", seoTitle: "Eishockeytraining, Camps und Kurse", intro: "Finde einzelne Trainingseinheiten, Hockeycamps und längere Ausbildungsprogramme.", body: "Prüfe aktuelle Angaben und Anmeldung beim Veranstalter.",
    filters: "Angebote filtern", type: "Art", allTypes: "Alle Arten", training: "Trainingseinheit", camp: "Camp", program: "Ausbildungsprogramm", country: "Land", allCountries: "Alle Länder", sweden: "Schweden", city: "Ort", from: "Ab Datum", to: "Bis Datum", birthYear: "Geburtsjahr des Spielers", birthHint: "Vierstelliges Jahr eingeben.", reset: "Filter zurücksetzen", count: "Angebote", empty: "Keine Angebote entsprechen diesen Filtern.", invalidYear: "Ein vierstelliges Geburtsjahr eingeben.", invalidDates: "Das Enddatum darf nicht vor dem Startdatum liegen.",
    organizer: "Veranstalter", location: "Ort", venueUnknown: "Eishalle nicht angegeben", age: "Spieler des Jahrgangs", language: "Sprache der Veranstaltung", unknown: "Nicht angegeben – beim Veranstalter nachfragen", dates: "Eiseinheiten", hours: "21 Stunden auf dem Eis", price: "Preis", priceValue: "3.800 SEK + MwSt.", focus: "Schwerpunkt", focusValue: "Spielverständnis und spielnahe Situationen", coach: "Cheftrainer", contact: "Interesse per E-Mail anmelden", poster: "Originaleinladung ansehen", posterAlt: "Einladung zu SwedeHockey Elite für Spieler des Jahrgangs 2017", notice: "Termine, Verfügbarkeit und Bedingungen können sich ändern. Angaben vor der Anmeldung beim Veranstalter bestätigen."
  },
  fr: {
    title: "Entraînements, stages et formations de hockey", seoTitle: "Entraînements, stages et formations de hockey", intro: "Trouvez des séances de hockey, des stages et des programmes de formation plus longs.", body: "Vérifiez les informations et l’inscription auprès de l’organisateur.",
    filters: "Filtrer les activités", type: "Type", allTypes: "Tous les types", training: "Séance d’entraînement", camp: "Stage", program: "Programme de formation", country: "Pays", allCountries: "Tous les pays", sweden: "Suède", city: "Ville", from: "À partir du", to: "Jusqu’au", birthYear: "Année de naissance du joueur", birthHint: "Saisissez une année à quatre chiffres.", reset: "Effacer les filtres", count: "Activités", empty: "Aucune activité ne correspond aux filtres.", invalidYear: "Saisissez une année de naissance à quatre chiffres.", invalidDates: "La date de fin doit être égale ou postérieure à la date de début.",
    organizer: "Organisateur", location: "Lieu", venueUnknown: "Patinoire non précisée", age: "Joueurs nés en", language: "Langue de l’activité", unknown: "Non précisée ; renseignez-vous auprès de l’organisateur", dates: "Séances sur glace", hours: "21 heures sur glace", price: "Prix", priceValue: "3 800 SEK + TVA", focus: "Thème", focusValue: "Compréhension du jeu et situations proches du match", coach: "Entraîneur principal", contact: "Manifester son intérêt par courriel", poster: "Voir l’invitation originale", posterAlt: "Invitation SwedeHockey Elite pour les joueurs nés en 2017", notice: "Les dates, disponibilités et conditions peuvent changer. Confirmez-les auprès de l’organisateur avant l’inscription."
  },
  cs: {
    title: "Hokejové tréninky, kempy a kurzy", seoTitle: "Hokejové tréninky, kempy a kurzy", intro: "Najděte jednotlivé hokejové tréninky, kempy i delší vzdělávací programy.", body: "Aktuální informace a přihlášení si ověřte u pořadatele.",
    filters: "Filtrovat aktivity", type: "Typ", allTypes: "Všechny typy", training: "Trénink", camp: "Kemp", program: "Vzdělávací program", country: "Země", allCountries: "Všechny země", sweden: "Švédsko", city: "Město", from: "Od data", to: "Do data", birthYear: "Rok narození hráče", birthHint: "Zadejte čtyřmístný letopočet.", reset: "Vymazat filtry", count: "Aktivity", empty: "Filtrům neodpovídají žádné aktivity.", invalidYear: "Zadejte čtyřmístný rok narození.", invalidDates: "Koncové datum nesmí být před začátkem.",
    organizer: "Pořadatel", location: "Místo", venueUnknown: "Zimní stadion není uveden", age: "Hráči narození v roce", language: "Jazyk aktivity", unknown: "Není uveden – zeptejte se pořadatele", dates: "Tréninky na ledě", hours: "21 hodin na ledě", price: "Cena", priceValue: "3 800 SEK + DPH", focus: "Zaměření", focusValue: "Herní myšlení a situace podobné zápasu", coach: "Hlavní trenér", contact: "Projevit zájem e-mailem", poster: "Zobrazit původní pozvánku", posterAlt: "Pozvánka na SwedeHockey Elite pro hráče narozené v roce 2017", notice: "Termíny, dostupnost a podmínky se mohou změnit. Před přihlášením si údaje ověřte u pořadatele."
  }
};

const events = [{
  ...swedeHockey,
  labels: Object.fromEntries(Object.entries(copy).map(([language, text]) => [
    language, { hours: text.hours, price: text.priceValue, focus: text.focusValue, posterAlt: text.posterAlt }
  ]))
}];

const tableLabels = {
  en: { event: "Activity", dates: "Dates", age: "Birth year", sessions: "sessions" },
  sv: { event: "Aktivitet", dates: "Datum", age: "Födelseår", sessions: "pass" },
  no: { event: "Aktivitet", dates: "Datoer", age: "Fødselsår", sessions: "økter" },
  da: { event: "Aktivitet", dates: "Datoer", age: "Fødselsår", sessions: "træningspas" },
  fi: { event: "Tapahtuma", dates: "Päivämäärät", age: "Syntymävuosi", sessions: "harjoitusta" },
  de: { event: "Angebot", dates: "Termine", age: "Jahrgang", sessions: "Einheiten" },
  fr: { event: "Activité", dates: "Dates", age: "Année de naissance", sessions: "séances" },
  cs: { event: "Aktivita", dates: "Termíny", age: "Rok narození", sessions: "termínů", sessionsFew: "termíny" }
};

const advertiserCopy = {
  en: { title: "Reach hockey players and their families", body: "Do you organise training, camps or courses, or offer products and services for hockey? Introduce your offer to Hockey Tools visitors.", contact: "Email us about advertising at", details: "Tell us about your organisation, your audience and what you would like to promote.", more: "More about advertising" },
  sv: { title: "Nå hockeyspelare och deras familjer", body: "Arrangerar du träningar, läger eller utbildningar, eller erbjuder du andra produkter och tjänster för hockey? Presentera ditt erbjudande för Hockey Tools besökare.", contact: "Kontakta oss om annonsering på", details: "Berätta om din verksamhet, din målgrupp och vad du vill lyfta fram.", more: "Läs mer om annonsering" },
  no: { title: "Nå hockeyspillere og familiene deres", body: "Arrangerer du treninger, leirer eller kurs, eller tilbyr du andre produkter og tjenester for hockey? Presenter tilbudet ditt for Hockey Tools sine besøkende.", contact: "Kontakt oss om annonsering på", details: "Fortell om virksomheten din, målgruppen og hva du ønsker å fremheve.", more: "Les mer om annonsering" },
  da: { title: "Nå hockeyspillere og deres familier", body: "Arrangerer du træninger, lejre eller kurser, eller tilbyder du andre produkter og tjenester til hockey? Præsenter dit tilbud for Hockey Tools' besøgende.", contact: "Kontakt os om annoncering på", details: "Fortæl om din virksomhed, din målgruppe og det, du gerne vil fremhæve.", more: "Læs mere om annoncering" },
  fi: { title: "Tavoita jääkiekkoilijoita ja heidän perheitään", body: "Järjestätkö harjoituksia, leirejä tai koulutuksia tai tarjoatko muita jääkiekkoon liittyviä tuotteita ja palveluita? Esittele tarjontasi Hockey Toolsin kävijöille.", contact: "Kysy mainonnasta sähköpostitse:", details: "Kerro toiminnastasi, kohderyhmästäsi ja siitä, mitä haluat tuoda esiin.", more: "Lue lisää mainonnasta" },
  de: { title: "Erreiche Eishockeyspieler und ihre Familien", body: "Organisierst du Training, Camps oder Kurse oder bietest du andere Produkte und Dienstleistungen rund um Eishockey an? Stelle dein Angebot den Besuchern von Hockey Tools vor.", contact: "Kontaktiere uns zum Thema Werbung unter", details: "Erzähle uns von deinem Angebot, deiner Zielgruppe und dem, was du vorstellen möchtest.", more: "Mehr über Werbung" },
  fr: { title: "Touchez les joueurs de hockey et leurs familles", body: "Vous organisez des entraînements, des stages ou des formations, ou proposez d’autres produits et services liés au hockey ? Présentez votre offre aux visiteurs de Hockey Tools.", contact: "Pour la publicité, contactez-nous à", details: "Parlez-nous de votre activité, de votre public et de ce que vous souhaitez mettre en avant.", more: "En savoir plus sur la publicité" },
  cs: { title: "Oslovte hokejisty a jejich rodiny", body: "Pořádáte tréninky, kempy či kurzy nebo nabízíte jiné hokejové produkty a služby? Představte svou nabídku návštěvníkům Hockey Tools.", contact: "Ohledně inzerce nám napište na", details: "Popište svou činnost, cílovou skupinu a to, co chcete představit.", more: "Více o inzerci" }
};

const page = {
  slug: "hockey-training-events",
  trainingEvents: true,
  links: [],
  languages: Object.fromEntries(Object.entries(copy).map(([language, text]) => [
    language, { title: text.title, seoTitle: text.seoTitle, description: `${text.intro} ${text.body}`, intro: text.intro, body: text.body }
  ]))
};

function renderTrainingEvents(language, escapeHtml, translateText, getPagePath) {
  const t = copy[language];
  if (!t) throw new Error(`Missing training calendar translation for ${language}.`);
  const e = escapeHtml;
  const dateFormatter = new Intl.DateTimeFormat(language === "no" ? "nb" : language, { dateStyle: "medium", timeZone: "UTC" });
  const countryNames = new Intl.DisplayNames([language === "no" ? "nb" : language], { type: "region" });
  const country = (code) => code === "se" ? t.sweden : countryNames.of(code.toUpperCase());
  const countries = [...new Set(events.map((item) => item.country))];
  const headings = tableLabels[language];
  const rows = events.map((item) => {
    const labels = item.labels[language];
    if (!labels || !t[item.type]) throw new Error(`Missing calendar event translation for ${item.name} (${language}).`);
    const startDate = item.startDate || item.sessions[0]?.[0];
    const endDate = item.endDate || item.sessions.at(-1)?.[0];
    if (!startDate || !endDate || startDate > endDate) throw new Error(`Missing or invalid dates for ${item.name}.`);
    const posterLabel = `${t.poster}: ${labels.posterAlt} ${translateText("(opens in a new tab)", language, "home")}`;
    const formatDate = (date) => `<time datetime="${e(date)}">${e(dateFormatter.format(new Date(`${date}T12:00:00Z`)))}</time>`;
    const dateRange = startDate === endDate ? formatDate(startDate) : `${formatDate(startDate)} – ${formatDate(endDate)}`;
    const sessionsLabel = headings.sessionsFew && new Intl.PluralRules(language).select(item.sessions.length) === "few" ? headings.sessionsFew : headings.sessions;
    const sessionCount = item.sessions.length > 1 ? `<span class="training-date-note">${item.sessions.length} ${e(sessionsLabel)}</span>` : "";
    return `<tr role="row" data-training-event data-type="${e(item.type)}" data-country="${e(item.country)}" data-city="${e(item.city)}" data-birth-years="${item.birthYears.join(",")}" data-dates="${item.sessions.map(([date]) => date).join(",")}" data-start="${e(startDate)}" data-end="${e(endDate)}">
        <td role="cell" data-label="${e(headings.event)}"><strong class="training-event-name">${e(item.name)}</strong><span class="training-event-type">${e(t[item.type])} · ${e(labels.hours)}</span><div class="training-event-actions"><a href="${e(item.poster)}" target="_blank" rel="noopener noreferrer" aria-label="${e(posterLabel)}">${e(t.poster)} ↗</a></div></td>
        <td role="cell" data-label="${e(headings.dates)}">${dateRange}${sessionCount}</td>
        <td role="cell" data-label="${e(t.location)}">${e(item.city)}, ${e(country(item.country))}</td>
        <td role="cell" data-label="${e(headings.age)}">${item.birthYears.join(", ")}</td>
        <td role="cell" data-label="${e(t.price)}">${e(labels.price)}</td>
      </tr>`;
  }).join("");
  return `<article data-page-locale="${language}" lang="${language === "no" ? "nb" : language}">
    <header class="hero tool-hero"><div><h1>${e(t.title)}</h1><p class="hero-copy">${e(t.intro)}</p></div></header>
    <section class="section training-calendar" data-training-calendar data-count-label="${e(t.count)}" data-empty-message="${e(t.empty)}" data-invalid-year="${e(t.invalidYear)}" data-invalid-dates="${e(t.invalidDates)}">
      <p>${e(t.body)}</p>
      <aside class="training-advertise" data-training-advertise>
        <h2>${e(advertiserCopy[language].title)}</h2>
        <p>${e(advertiserCopy[language].body)}</p>
        <p>${e(advertiserCopy[language].contact)} <a data-protected-email data-email-user="kontakt" data-email-domain="hockeytools" data-email-tld="org" href="${e(getPagePath(language, "advertising"))}">kontakt&#64;hockeytools.org</a>. ${e(advertiserCopy[language].details)}</p>
        <a class="text-link" href="${e(getPagePath(language, "advertising"))}">${e(advertiserCopy[language].more)} →</a>
      </aside>
      <form class="training-filters" data-training-filters hidden>
        <h2>${e(t.filters)}</h2>
        <div class="training-filter-grid">
          <div class="field"><label for="training-type">${e(t.type)}</label><select id="training-type" name="type"><option value="">${e(t.allTypes)}</option><option value="training">${e(t.training)}</option><option value="camp">${e(t.camp)}</option><option value="program">${e(t.program)}</option></select></div>
          <div class="field"><label for="training-country">${e(t.country)}</label><select id="training-country" name="country"><option value="">${e(t.allCountries)}</option>${countries.map((code) => `<option value="${e(code)}">${e(country(code))}</option>`).join("")}</select></div>
          <div class="field"><label for="training-city">${e(t.city)}</label><input id="training-city" name="city" type="search"></div>
          <div class="field"><label for="training-from">${e(t.from)}</label><input id="training-from" name="from" type="date"></div>
          <div class="field"><label for="training-to">${e(t.to)}</label><input id="training-to" name="to" type="date"></div>
          <div class="field"><label for="training-birth-year">${e(t.birthYear)}</label><input id="training-birth-year" name="birthYear" type="text" inputmode="numeric" maxlength="4" aria-describedby="training-birth-hint"><span class="field-help" id="training-birth-hint">${e(t.birthHint)}</span></div>
        </div>
        <button type="reset" class="button button-secondary">${e(t.reset)}</button>
      </form>
      <p class="training-results" data-training-status role="status" aria-live="polite"></p>
      <table class="training-table" role="table">
        <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">${e(headings.event)}</th><th scope="col" role="columnheader">${e(headings.dates)}</th><th scope="col" role="columnheader">${e(t.location)}</th><th scope="col" role="columnheader">${e(headings.age)}</th><th scope="col" role="columnheader">${e(t.price)}</th></tr></thead>
        <tbody role="rowgroup">${rows}</tbody>
      </table>
      <p class="training-notice">${e(t.notice)}</p>
    </section>
  </article>`;
}

module.exports = { page, renderTrainingEvents };
