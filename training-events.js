"use strict";

const swedeHockey = {
  name: "SwedeHockey Elite",
  organizer: "SwedeHockey Elite",
  city: "Munkedal",
  venue: null,
  country: "se",
  type: "program",
  birthYears: [2017],
  positions: ["skater", "goalie"],
  isFeatured: false,
  activityLanguages: [],
  coach: "Henrik Rehnberg",
  poster: "/assets/swedehockey-elite-2027.png",
  eventStatus: "EventScheduled",
  attendanceMode: "OfflineEventAttendanceMode",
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
    title: "Hockey training, camps and courses", seoTitle: "Hockey Training, Camps & Courses", seoDescription: "Find hockey training sessions, camps and longer development programmes. Check current details and registration with the organiser.", intro: "Find hockey training sessions, camps and longer development programmes in one place. Filter by birth year, town and position instead of chasing leads around the rink.", body: "Check current details and registration with the organiser.",
    filters: "Filter activities", type: "Type", allTypes: "All types", training: "Training session", camp: "Camp", program: "Development programme", country: "Country", allCountries: "All countries", sweden: "Sweden", city: "City or town", from: "From date", to: "To date", birthYear: "Player birth year", birthHint: "Enter a four-digit year.", reset: "Clear filters", count: "Activities", empty: "No activities match these filters.", invalidYear: "Enter a four-digit birth year.", invalidDates: "The end date must be on or after the start date.",
    organizer: "Organiser", location: "Location", venueUnknown: "Ice rink not specified", age: "Players born in", language: "Activity language", unknown: "Not specified; ask the organiser", dates: "Ice sessions", hours: "21 hours on ice", price: "Price including VAT", priceValue: "Ask the organiser", focus: "Focus", focusValue: "Game understanding and game-like situations", coach: "Head coach", contact: "Express interest by email", poster: "View the original invitation", posterAlt: "SwedeHockey Elite invitation for players born in 2017", notice: "Dates, availability and conditions may change. Confirm details with the organiser before registering."
  },
  sv: {
    title: "Hockeycamper, läger och träningar", seoTitle: "Hockeycamper, läger & extraträning 2027 – Hitta rätt hockeyskola", seoDescription: "Letar du efter nästa hockeycamp, teknikpass eller målvaktsträning? Jämför datum, istimmar och priser på hockeyläger i Sverige – slipp leta i blindo.", intro: "Oavsett om målet är att slipa på ytterskären inför sommarcampen, hitta ett intensivt höstlovsläger eller ge målvakten extra skott på sig – här samlar vi hockeyträningar och utbildningsprogram på ett ställe. Filtrera på årskull, ort och position så slipper du lägga kvällen på att jaga runt i tio olika föräldragrupper.", body: "Kontrollera aktuella uppgifter och anmälan med arrangören.",
    filters: "Filtrera aktiviteter", type: "Typ", allTypes: "Alla typer", training: "Träningspass", camp: "Läger", program: "Utbildningsprogram", country: "Land", allCountries: "Alla länder", sweden: "Sverige", city: "Ort", from: "Från datum", to: "Till datum", birthYear: "Spelarens födelseår", birthHint: "Ange ett fyrsiffrigt årtal.", reset: "Rensa filter", count: "Aktiviteter", empty: "Inga aktiviteter matchar filtren.", invalidYear: "Ange ett fyrsiffrigt födelseår.", invalidDates: "Slutdatum måste vara samma som eller senare än startdatum.",
    organizer: "Arrangör", location: "Plats", venueUnknown: "Ishall anges inte", age: "Spelare födda", language: "Aktivitetens språk", unknown: "Inte angivet – fråga arrangören", dates: "Ispass", hours: "21 timmar på is", price: "Pris inklusive moms", priceValue: "Fråga arrangören", focus: "Fokus", focusValue: "Spelförståelse och matchliknande situationer", coach: "Huvudtränare", contact: "Gör en intresseanmälan via e-post", poster: "Visa originalinbjudan", posterAlt: "Inbjudan till SwedeHockey Elite för spelare födda 2017", notice: "Datum, tillgänglighet och villkor kan ändras. Kontrollera uppgifterna med arrangören före anmälan."
  },
  no: {
    title: "Hockeytreninger, leirer og kurs", seoTitle: "Hockeytreninger, leirer og kurs", seoDescription: "Finn enkelttreninger, hockeyleirer og lengre utviklingsprogrammer. Sjekk oppdatert informasjon og påmelding hos arrangøren.", intro: "Finn enkelttreninger, hockeyleirer og lengre utviklingsprogrammer på ett sted. Filtrer på fødselsår, sted og posisjon, så slipper du å lete i hver eneste foreldregruppe.", body: "Sjekk oppdatert informasjon og påmelding hos arrangøren.",
    filters: "Filtrer aktiviteter", type: "Type", allTypes: "Alle typer", training: "Treningsøkt", camp: "Leir", program: "Utviklingsprogram", country: "Land", allCountries: "Alle land", sweden: "Sverige", city: "Sted", from: "Fra dato", to: "Til dato", birthYear: "Spillerens fødselsår", birthHint: "Oppgi et firesifret årstall.", reset: "Nullstill filtre", count: "Aktiviteter", empty: "Ingen aktiviteter samsvarer med filtrene.", invalidYear: "Oppgi et firesifret fødselsår.", invalidDates: "Sluttdatoen må være samme dag som eller etter startdatoen.",
    organizer: "Arrangør", location: "Sted", venueUnknown: "Ishall er ikke oppgitt", age: "Spillere født i", language: "Aktivitetens språk", unknown: "Ikke oppgitt – spør arrangøren", dates: "Isøkter", hours: "21 timer på is", price: "Pris inkludert mva.", priceValue: "Spør arrangøren", focus: "Fokus", focusValue: "Spillforståelse og kamplignende situasjoner", coach: "Hovedtrener", contact: "Meld interesse på e-post", poster: "Se den opprinnelige invitasjonen", posterAlt: "Invitasjon til SwedeHockey Elite for spillere født i 2017", notice: "Datoer, tilgjengelighet og vilkår kan endres. Bekreft opplysningene med arrangøren før påmelding."
  },
  da: {
    title: "Hockeytræninger, lejre og kurser", seoTitle: "Hockeytræninger, lejre og kurser", seoDescription: "Find enkelte hockeytræninger, lejre og længere udviklingsforløb. Tjek aktuelle oplysninger og tilmelding hos arrangøren.", intro: "Find enkelte hockeytræninger, lejre og længere udviklingsforløb på ét sted. Filtrér efter fødselsår, by og position, så du slipper for at lede i alle forældregrupperne.", body: "Tjek aktuelle oplysninger og tilmelding hos arrangøren.",
    filters: "Filtrér aktiviteter", type: "Type", allTypes: "Alle typer", training: "Træningspas", camp: "Lejr", program: "Udviklingsforløb", country: "Land", allCountries: "Alle lande", sweden: "Sverige", city: "By", from: "Fra dato", to: "Til dato", birthYear: "Spillerens fødselsår", birthHint: "Indtast et firecifret årstal.", reset: "Nulstil filtre", count: "Aktiviteter", empty: "Ingen aktiviteter matcher filtrene.", invalidYear: "Indtast et firecifret fødselsår.", invalidDates: "Slutdatoen skal være samme dag som eller efter startdatoen.",
    organizer: "Arrangør", location: "Sted", venueUnknown: "Ishal er ikke oplyst", age: "Spillere født i", language: "Aktivitetens sprog", unknown: "Ikke oplyst – spørg arrangøren", dates: "Ispas", hours: "21 timer på is", price: "Pris inklusive moms", priceValue: "Spørg arrangøren", focus: "Fokus", focusValue: "Spilforståelse og kamplignende situationer", coach: "Cheftræner", contact: "Tilkendegiv interesse via e-mail", poster: "Se den oprindelige invitation", posterAlt: "Invitation til SwedeHockey Elite for spillere født i 2017", notice: "Datoer, ledige pladser og vilkår kan ændre sig. Bekræft oplysningerne hos arrangøren før tilmelding."
  },
  fi: {
    title: "Jääkiekkoharjoitukset, leirit ja koulutukset", seoTitle: "Jääkiekkoharjoitukset, leirit ja koulutukset", seoDescription: "Löydä yksittäisiä jääkiekkoharjoituksia, leirejä ja pidempiä koulutusohjelmia. Tarkista ajantasaiset tiedot ja ilmoittautuminen järjestäjältä.", intro: "Löydä jääkiekkoharjoitukset, leirit ja pidemmät koulutusohjelmat samasta paikasta. Rajaa hakua syntymävuoden, paikkakunnan ja pelipaikan mukaan, niin aikaa jää muuhunkin kuin vanhempien viestiryhmien selaamiseen.", body: "Tarkista ajantasaiset tiedot ja ilmoittautuminen järjestäjältä.",
    filters: "Rajaa tapahtumia", type: "Tyyppi", allTypes: "Kaikki tyypit", training: "Harjoitus", camp: "Leiri", program: "Koulutusohjelma", country: "Maa", allCountries: "Kaikki maat", sweden: "Ruotsi", city: "Paikkakunta", from: "Alkaen", to: "Päättyen", birthYear: "Pelaajan syntymävuosi", birthHint: "Anna nelinumeroinen vuosiluku.", reset: "Tyhjennä rajaukset", count: "Tapahtumat", empty: "Rajauksilla ei löytynyt tapahtumia.", invalidYear: "Anna nelinumeroinen syntymävuosi.", invalidDates: "Päättymispäivä ei voi olla ennen alkamispäivää.",
    organizer: "Järjestäjä", location: "Paikka", venueUnknown: "Jäähallia ei ole ilmoitettu", age: "Syntymävuosi", language: "Tapahtuman kieli", unknown: "Ei ilmoitettu – kysy järjestäjältä", dates: "Jäävuorot", hours: "21 tuntia jäällä", price: "Hinta sisältäen ALV:n", priceValue: "Kysy järjestäjältä", focus: "Painopiste", focusValue: "Pelintuntemus ja pelinomaiset tilanteet", coach: "Päävalmentaja", contact: "Ilmoita kiinnostuksesi sähköpostitse", poster: "Katso alkuperäinen kutsu", posterAlt: "SwedeHockey Elite -kutsu vuonna 2017 syntyneille pelaajille", notice: "Päivämäärät, paikkatilanne ja ehdot voivat muuttua. Varmista tiedot järjestäjältä ennen ilmoittautumista."
  },
  de: {
    title: "Eishockeytraining, Camps und Kurse", seoTitle: "Eishockeytraining, Camps und Kurse", seoDescription: "Finde einzelne Trainingseinheiten, Hockeycamps und längere Ausbildungsprogramme. Prüfe aktuelle Angaben und Anmeldung beim Veranstalter.", intro: "Finde einzelne Eishockeytrainings, Camps und längere Ausbildungsprogramme an einem Ort. Filtere nach Jahrgang, Ort und Position, statt dich durch alle Elterngruppen zu suchen.", body: "Prüfe aktuelle Angaben und Anmeldung beim Veranstalter.",
    filters: "Angebote filtern", type: "Art", allTypes: "Alle Arten", training: "Trainingseinheit", camp: "Camp", program: "Ausbildungsprogramm", country: "Land", allCountries: "Alle Länder", sweden: "Schweden", city: "Ort", from: "Ab Datum", to: "Bis Datum", birthYear: "Geburtsjahr des Spielers", birthHint: "Vierstelliges Jahr eingeben.", reset: "Filter zurücksetzen", count: "Angebote", empty: "Keine Angebote entsprechen diesen Filtern.", invalidYear: "Ein vierstelliges Geburtsjahr eingeben.", invalidDates: "Das Enddatum darf nicht vor dem Startdatum liegen.",
    organizer: "Veranstalter", location: "Ort", venueUnknown: "Eishalle nicht angegeben", age: "Spieler des Jahrgangs", language: "Sprache der Veranstaltung", unknown: "Nicht angegeben – beim Veranstalter nachfragen", dates: "Eiseinheiten", hours: "21 Stunden auf dem Eis", price: "Preis inklusive MwSt.", priceValue: "Beim Veranstalter erfragen", focus: "Schwerpunkt", focusValue: "Spielverständnis und spielnahe Situationen", coach: "Cheftrainer", contact: "Interesse per E-Mail anmelden", poster: "Originaleinladung ansehen", posterAlt: "Einladung zu SwedeHockey Elite für Spieler des Jahrgangs 2017", notice: "Termine, Verfügbarkeit und Bedingungen können sich ändern. Angaben vor der Anmeldung beim Veranstalter bestätigen."
  },
  fr: {
    title: "Entraînements, stages et formations de hockey", seoTitle: "Entraînements, stages et formations de hockey", seoDescription: "Trouvez des séances de hockey, des stages et des programmes de formation plus longs. Vérifiez les informations et l’inscription auprès de l’organisateur.", intro: "Retrouvez au même endroit des entraînements de hockey, des stages et des programmes de formation plus longs. Filtrez par année de naissance, ville et poste pour éviter de fouiller tous les groupes de parents.", body: "Vérifiez les informations et l’inscription auprès de l’organisateur.",
    filters: "Filtrer les activités", type: "Type", allTypes: "Tous les types", training: "Séance d’entraînement", camp: "Stage", program: "Programme de formation", country: "Pays", allCountries: "Tous les pays", sweden: "Suède", city: "Ville", from: "À partir du", to: "Jusqu’au", birthYear: "Année de naissance du joueur", birthHint: "Saisissez une année à quatre chiffres.", reset: "Effacer les filtres", count: "Activités", empty: "Aucune activité ne correspond aux filtres.", invalidYear: "Saisissez une année de naissance à quatre chiffres.", invalidDates: "La date de fin doit être égale ou postérieure à la date de début.",
    organizer: "Organisateur", location: "Lieu", venueUnknown: "Patinoire non précisée", age: "Joueurs nés en", language: "Langue de l’activité", unknown: "Non précisée ; renseignez-vous auprès de l’organisateur", dates: "Séances sur glace", hours: "21 heures sur glace", price: "Prix toutes taxes comprises", priceValue: "Renseignez-vous auprès de l’organisateur", focus: "Thème", focusValue: "Compréhension du jeu et situations proches du match", coach: "Entraîneur principal", contact: "Manifester son intérêt par courriel", poster: "Voir l’invitation originale", posterAlt: "Invitation SwedeHockey Elite pour les joueurs nés en 2017", notice: "Les dates, disponibilités et conditions peuvent changer. Confirmez-les auprès de l’organisateur avant l’inscription."
  },
  cs: {
    title: "Hokejové tréninky, kempy a kurzy", seoTitle: "Hokejové tréninky, kempy a kurzy", seoDescription: "Najděte jednotlivé hokejové tréninky, kempy i delší vzdělávací programy. Aktuální informace a přihlášení si ověřte u pořadatele.", intro: "Najděte hokejové tréninky, kempy i delší vzdělávací programy na jednom místě. Filtrujte podle ročníku, města a postu a nemusíte prohledávat všechny rodičovské skupiny.", body: "Aktuální informace a přihlášení si ověřte u pořadatele.",
    filters: "Filtrovat aktivity", type: "Typ", allTypes: "Všechny typy", training: "Trénink", camp: "Kemp", program: "Vzdělávací program", country: "Země", allCountries: "Všechny země", sweden: "Švédsko", city: "Město", from: "Od data", to: "Do data", birthYear: "Rok narození hráče", birthHint: "Zadejte čtyřmístný letopočet.", reset: "Vymazat filtry", count: "Aktivity", empty: "Filtrům neodpovídají žádné aktivity.", invalidYear: "Zadejte čtyřmístný rok narození.", invalidDates: "Koncové datum nesmí být před začátkem.",
    organizer: "Pořadatel", location: "Místo", venueUnknown: "Zimní stadion není uveden", age: "Hráči narození v roce", language: "Jazyk aktivity", unknown: "Není uveden – zeptejte se pořadatele", dates: "Tréninky na ledě", hours: "21 hodin na ledě", price: "Cena včetně DPH", priceValue: "Zeptejte se pořadatele", focus: "Zaměření", focusValue: "Herní myšlení a situace podobné zápasu", coach: "Hlavní trenér", contact: "Projevit zájem e-mailem", poster: "Zobrazit původní pozvánku", posterAlt: "Pozvánka na SwedeHockey Elite pro hráče narozené v roce 2017", notice: "Termíny, dostupnost a podmínky se mohou změnit. Před přihlášením si údaje ověřte u pořadatele."
  }
};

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
  en: { title: "Reach hockey players and their families", highlight: "Month after month, Hockey Tools provides equipment and development guidance in all eight languages. Place your event alongside it.", body: "Do you organise training, camps or courses, or offer products and services for hockey? Introduce your offer to Hockey Tools visitors.", contact: "Email us about advertising at", details: "Tell us about your organisation, your audience and what you would like to promote.", more: "More about advertising", publish: "Publish your event for free" },
  sv: { title: "Nå hockeyspelare och deras familjer", highlight: "Månad efter månad finns Hockey Tools råd om utrustning och utveckling på alla åtta språk. Visa ditt event intill innehållet.", body: "Arrangerar du träningar, läger eller utbildningar, eller erbjuder du andra produkter och tjänster för hockey? Presentera ditt erbjudande för Hockey Tools besökare.", contact: "Kontakta oss om annonsering på", details: "Berätta om din verksamhet, din målgrupp och vad du vill lyfta fram.", more: "Läs mer om annonsering", publish: "Publicera ditt event kostnadsfritt" },
  no: { title: "Nå hockeyspillere og familiene deres", highlight: "Hockey Tools tilbyr råd om utstyr og utvikling på alle åtte språk, måned etter måned. Presenter aktiviteten din sammen med innholdet.", body: "Arrangerer du treninger, leirer eller kurs, eller tilbyr du andre produkter og tjenester for hockey? Presenter tilbudet ditt for Hockey Tools sine besøkende.", contact: "Kontakt oss om annonsering på", details: "Fortell om virksomheten din, målgruppen og hva du ønsker å fremheve.", more: "Les mer om annonsering", publish: "Publiser aktiviteten gratis" },
  da: { title: "Nå hockeyspillere og deres familier", highlight: "Hockey Tools tilbyder råd om udstyr og udvikling på alle otte sprog, måned efter måned. Vis din aktivitet sammen med indholdet.", body: "Arrangerer du træninger, lejre eller kurser, eller tilbyder du andre produkter og tjenester til hockey? Præsenter dit tilbud for Hockey Tools' besøgende.", contact: "Kontakt os om annoncering på", details: "Fortæl om din virksomhed, din målgruppe og det, du gerne vil fremhæve.", more: "Læs mere om annoncering", publish: "Udgiv din aktivitet gratis" },
  fi: { title: "Tavoita jääkiekkoilijoita ja heidän perheitään", highlight: "Hockey Tools tarjoaa varuste- ja kehittymisoppaita kaikilla kahdeksalla kielellä kuukaudesta toiseen. Tuo tapahtumasi esiin niiden rinnalla.", body: "Järjestätkö harjoituksia, leirejä tai koulutuksia tai tarjoatko muita jääkiekkoon liittyviä tuotteita ja palveluita? Esittele tarjontasi Hockey Toolsin kävijöille.", contact: "Kysy mainonnasta sähköpostitse:", details: "Kerro toiminnastasi, kohderyhmästäsi ja siitä, mitä haluat tuoda esiin.", more: "Lue lisää mainonnasta", publish: "Julkaise tapahtumasi maksutta" },
  de: { title: "Erreiche Eishockeyspieler und ihre Familien", highlight: "Hockey Tools bietet Tipps zu Ausrüstung und Entwicklung in allen acht Sprachen – Monat für Monat. Präsentiere deine Veranstaltung im passenden Umfeld.", body: "Organisierst du Training, Camps oder Kurse oder bietest du andere Produkte und Dienstleistungen rund um Eishockey an? Stelle dein Angebot den Besuchern von Hockey Tools vor.", contact: "Kontaktiere uns zum Thema Werbung unter", details: "Erzähle uns von deinem Angebot, deiner Zielgruppe und dem, was du vorstellen möchtest.", more: "Mehr über Werbung", publish: "Veranstaltung kostenlos veröffentlichen" },
  fr: { title: "Touchez les joueurs de hockey et leurs familles", highlight: "Hockey Tools propose des conseils sur l’équipement et le développement dans ses huit langues, mois après mois. Présentez votre activité dans ce contexte.", body: "Vous organisez des entraînements, des stages ou des formations, ou proposez d’autres produits et services liés au hockey ? Présentez votre offre aux visiteurs de Hockey Tools.", contact: "Pour la publicité, contactez-nous à", details: "Parlez-nous de votre activité, de votre public et de ce que vous souhaitez mettre en avant.", more: "En savoir plus sur la publicité", publish: "Publier votre activité gratuitement" },
  cs: { title: "Oslovte hokejisty a jejich rodiny", highlight: "Hockey Tools nabízí rady ohledně výstroje a rozvoje ve všech osmi jazycích, měsíc co měsíc. Představte svou akci v tomto kontextu.", body: "Pořádáte tréninky, kempy či kurzy nebo nabízíte jiné hokejové produkty a služby? Představte svou nabídku návštěvníkům Hockey Tools.", contact: "Ohledně inzerce nám napište na", details: "Popište svou činnost, cílovou skupinu a to, co chcete představit.", more: "Více o inzerci", publish: "Zveřejnit akci zdarma" }
};

const trainingFaq = {
  en: {
    title: "Frequently asked questions about hockey camps and extra training",
    questions: [
      ["When is a good time to start attending hockey camps?", "Start when the player is curious and enjoys being on the ice, not because of pressure to specialise. A day camp around U10–U12 can be a good starting point for fun and skating fundamentals, but there is no required age. For an overnight camp, wait until the child feels ready to be away from home."],
      ["How much does a hockey camp or training block cost in Sweden?", "As a rough budget including VAT, allow around SEK 500–1,500 for some short skills sessions or weekend clinics and SEK 3,000–6,500 for a multi-day holiday camp. Prices can be lower or higher; compare ice time, off-ice training, meals and any accommodation or travel before booking."],
      ["What should I pack for a hockey camp?", "Along with the usual hockey equipment, pack spare skate laces, stick tape and a sharpening stone or spare steel if you have them. Bring dry base layers for multiple ice sessions, a water bottle, and trainers and training clothes for off-ice work. Label the gear so it finds its way home from the dressing room."],
      ["How do I choose between skating, game understanding and goalie camps?", "Ask the player what they enjoy and what would help them develop right now. Look for goalie-specific coaching when appropriate, and compare the number of ice hours with the price, the group size and the coaches' attention to each player."],
      ["How can organisers list a camp or training session on Hockey Tools?", "Listing an event is free. Prepare the event details and send the email draft to Hockey Tools; the calendar presents activities to hockey players and parents. ", "Suggest an event"]
    ]
  },
  sv: {
    title: "Vanliga frågor om hockeycamper och extra träning",
    questions: [
      ["När är det läge att börja åka på hockeycamp?", "Utgå från spelarens nyfikenhet och glädje på isen, inte pressen att bli elitspelare tidigt. Ett dagläger runt U10–U12 kan vara en bra början med fokus på skridskoåkning och lek, men det finns ingen ålder som passar alla. Vänta med övernattning tills barnet själv känner sig tryggt med att vara borta hemifrån."],
      ["Vad kostar en hockeycamp eller ett träningsblock i Sverige?", "Som grov budget inklusive moms kan du räkna med omkring 500–1 500 kr för vissa kortare teknikpass eller helgkliniker och 3 000–6 500 kr för ett flerdagars sommar- eller lovläger. Det finns både billigare och dyrare alternativ. Jämför antal istimmar, fysträning, måltider och eventuellt boende och resor innan du bokar."],
      ["Vad ska man packa med sig till ett hockeyläger?", "Förutom den vanliga utrustningen är extra skridskosnören och klubbtejp bra att ha i trunken. Ta med bryne eller extra skenor om du har, torra underställ för flera ispass, vattenflaska samt gympaskor och träningskläder till fyspassen. Märk gärna prylarna så att de hittar hem från omklädningsrummet."],
      ["Hur väljer man rätt camp – skridskoteknik, spelförståelse eller målvakt?", "Prata med spelaren om vad som är roligt och vad hen behöver utveckla just nu. För en målvakt är det värt att kontrollera att målvaktsträning ingår. Jämför också antalet istimmar med priset, gruppstorleken och hur mycket uppmärksamhet varje spelare får av tränarna."],
      ["Hur lägger jag som arrangör upp vårt läger eller träningspass på Hockey Tools?", "Det är kostnadsfritt att föreslå ett event. Fyll i uppgifterna och skicka det förberedda e-postutkastet till Hockey Tools; kalendern presenterar aktiviteter för hockeyspelare och föräldrar. ", "Föreslå ett event"]
    ]
  },
  no: {
    title: "Vanlige spørsmål om hockeyleirer og ekstra trening",
    questions: [
      ["Når passer det å begynne på hockeyleir?", "La spillerens nysgjerrighet og glede på isen styre, ikke press om å bli elitespiller tidlig. En dagleir rundt U10–U12 kan være en fin start med lek og grunnleggende skøyteferdigheter, men det finnes ingen fasit. Vent med overnatting til barnet føler seg trygt på å være borte hjemmefra."],
      ["Hva koster en hockeyleir eller treningsperiode i Sverige?", "Som et grovt budsjett inkludert mva. kan du regne med rundt 500–1 500 svenske kroner for enkelte korte teknikkøkter eller helgesamlinger og 3 000–6 500 kroner for en leir over flere dager. Det finnes både billigere og dyrere alternativer. Sammenlign istid, trening utenfor isen, måltider og eventuell overnatting og reise før du bestiller."],
      ["Hva bør man pakke til en hockeyleir?", "I tillegg til vanlig utstyr er ekstra skøytesnorer og kølleteip nyttig å ha i bagen. Ta med bryne eller ekstra skinner om du har, tørt undertøy til flere isøkter, vannflaske og joggesko og treningstøy til øktene utenfor isen. Merk gjerne utstyret, så det blir med hjem fra garderoben."],
      ["Hvordan velger man mellom skøyteteknikk, spilleforståelse og målvaktstrening?", "Snakk med spilleren om hva som er morsomt og hva som trengs akkurat nå. For en målvakt bør du sjekke at egen målvaktstrening er inkludert. Sammenlign også antall timer på is med prisen, gruppestørrelsen og hvor mye oppfølging hver spiller får."],
      ["Hvordan legger jeg som arrangør inn en leir eller trening på Hockey Tools?", "Det er gratis å foreslå en aktivitet. Fyll inn opplysningene og send det ferdige e-postutkastet til Hockey Tools; kalenderen presenterer aktiviteter for hockeyspillere og foreldre. ", "Foreslå en aktivitet"]
    ]
  },
  da: {
    title: "Ofte stillede spørgsmål om hockeylejre og ekstra træning",
    questions: [
      ["Hvornår er det passende at begynde på hockeylejr?", "Lad spillerens nysgerrighed og glæde på isen styre frem for et tidligt elitepres. En daglejr omkring U10–U12 kan være en god start med leg og grundlæggende skøjteteknik, men der er ingen alder, der passer alle. Vent med overnatning, til barnet føler sig trygt ved at være væk hjemmefra."],
      ["Hvad koster en hockeylejr eller et træningsforløb i Sverige?", "Som et groft budget inklusive moms kan du regne med omkring 500–1.500 svenske kroner for nogle korte teknikpas eller weekendforløb og 3.000–6.500 kroner for en lejr over flere dage. Der findes både billigere og dyrere tilbud. Sammenlign istid, træning uden for isen, måltider og eventuel overnatning og transport, før du booker."],
      ["Hvad skal man pakke til en hockeylejr?", "Ud over det normale udstyr er ekstra skøjtebånd og stavtape gode at have i tasken. Tag et bryne eller ekstra skøjtestål med, hvis du har det, tørt undertøj til flere ispas, en drikkedunk samt kondisko og træningstøj til træning uden for isen. Sæt gerne navn på udstyret, så det kommer med hjem fra omklædningsrummet."],
      ["Hvordan vælger man mellem skøjteteknik, spilforståelse og målmandstræning?", "Tal med spilleren om, hvad der er sjovt, og hvad der er brug for at udvikle lige nu. For en målmand er det værd at undersøge, om der er målmandstræning. Sammenlign også antal timer på isen med prisen, gruppens størrelse og trænernes tid til den enkelte spiller."],
      ["Hvordan tilføjer jeg som arrangør en lejr eller træning på Hockey Tools?", "Det er gratis at foreslå en aktivitet. Udfyld oplysningerne og send det klargjorte e-mailudkast til Hockey Tools; kalenderen præsenterer aktiviteter for hockeyspillere og forældre. ", "Foreslå en aktivitet"]
    ]
  },
  fi: {
    title: "Usein kysyttyä jääkiekkoleireistä ja lisäharjoittelusta",
    questions: [
      ["Milloin jääkiekkoleirille kannattaa lähteä ensimmäistä kertaa?", "Lähtökohtana ovat pelaajan oma kiinnostus ja ilo jäällä, eivät varhaiset huippu-urheilupaineet. Päiväleiri U10–U12-iässä voi olla hyvä alku luistelun perusteiden ja leikin parissa, mutta kaikille sopivaa ikää ei ole. Yöleiriä kannattaa odottaa, kunnes lapsi viihtyy poissa kotoa."],
      ["Mitä jääkiekkoleiri tai harjoitusjakso maksaa Ruotsissa?", "Karkeaksi, arvonlisäveron sisältäväksi budjetiksi voi varata joihinkin lyhyisiin tekniikkaharjoituksiin tai viikonloppujaksoihin noin 500–1 500 Ruotsin kruunua ja usean päivän lomaleiriin noin 3 000–6 500 kruunua. Tarjolla on myös halvempia ja kalliimpia vaihtoehtoja. Vertaa jääaikaa, oheisharjoittelua, aterioita sekä mahdollista majoitusta ja matkoja ennen varausta."],
      ["Mitä jääkiekkoleirille kannattaa pakata?", "Tavallisten varusteiden lisäksi kassiin kannattaa laittaa varaluistinnauhat ja mailateippiä. Ota mukaan hiomakivi tai varaterät, jos sellaiset löytyvät, kuivia aluskerrastoja useita jäävuoroja varten, juomapullo sekä lenkkarit ja harjoitusvaatteet oheisharjoitteluun. Nimikoi varusteet, jotta ne löytyvät pukukopista kotiin."],
      ["Miten valita luistelutekniikkaan, pelin ymmärtämiseen tai maalivahtipeliin keskittyvä leiri?", "Kysy pelaajalta, mistä hän nauttii ja mitä hänen kannattaa kehittää juuri nyt. Maalivahdin kohdalla kannattaa tarkistaa, kuuluuko ohjelmaan maalivahtivalmennusta. Vertaa myös jäätuntien määrää hintaan, ryhmäkokoon ja siihen, kuinka paljon valmentajat ehtivät huomioida pelaajia."],
      ["Miten järjestäjä lisää leirin tai harjoituksen Hockey Toolsiin?", "Tapahtuman ehdottaminen on maksutonta. Täytä tiedot ja lähetä valmis sähköpostiluonnos Hockey Toolsille; kalenteri esittelee tapahtumia pelaajille ja vanhemmille. ", "Ehdota tapahtumaa"]
    ]
  },
  de: {
    title: "Häufige Fragen zu Eishockeycamps und zusätzlichem Training",
    questions: [
      ["Wann ist ein guter Zeitpunkt für das erste Eishockeycamp?", "Entscheidend sind Neugier und Freude auf dem Eis, nicht früher Leistungsdruck. Ein Tagescamp etwa im U10–U12-Alter kann mit spielerischem Training und Schlittschuh-Grundlagen ein guter Einstieg sein; ein festes Einstiegsalter gibt es nicht. Mit Übernachtungen sollte man warten, bis sich das Kind außerhalb des Elternhauses wohlfühlt."],
      ["Was kostet ein Eishockeycamp oder Trainingsblock in Schweden?", "Als grobes Budget inklusive Mehrwertsteuer könnt ihr für einzelne kurze Technikeinheiten oder Wochenendkurse etwa 500–1.500 schwedische Kronen und für mehrtägige Feriencamps etwa 3.000–6.500 Kronen einplanen. Es gibt günstigere und teurere Angebote. Vergleicht Eiszeit, Athletiktraining, Mahlzeiten sowie mögliche Kosten für Unterkunft und Anreise vor der Buchung."],
      ["Was gehört ins Gepäck für ein Eishockeycamp?", "Neben der üblichen Ausrüstung sind Ersatzschnürsenkel für die Schlittschuhe und Schlägertape praktisch. Falls vorhanden, kommen ein Abziehstein oder Ersatzkufen dazu, außerdem trockene Funktionsunterwäsche für mehrere Eiseinheiten, eine Trinkflasche sowie Sportschuhe und Trainingskleidung für das Athletiktraining. Beschriftete Sachen finden leichter aus der Kabine nach Hause."],
      ["Wie wähle ich zwischen Lauftechnik, Spielverständnis und Torwarttraining?", "Sprecht mit dem Spieler oder der Spielerin darüber, was Spaß macht und gerade weiterhilft. Für Torhüter lohnt sich die Frage, ob spezielles Torwarttraining dabei ist. Vergleicht zudem Eisstunden und Preis, Gruppengröße und die Zeit, die Trainer für einzelne Teilnehmende haben."],
      ["Wie trage ich als Veranstalter ein Camp oder Training bei Hockey Tools ein?", "Ein Veranstaltungsvorschlag ist kostenlos. Fülle die Angaben aus und sende den vorbereiteten E-Mail-Entwurf an Hockey Tools; der Kalender stellt Aktivitäten für Eishockeyspieler und Eltern vor. ", "Veranstaltung vorschlagen"]
    ]
  },
  fr: {
    title: "Questions fréquentes sur les stages de hockey et les entraînements supplémentaires",
    questions: [
      ["Quand commencer les stages de hockey ?", "L’envie du jeune et le plaisir sur la glace comptent plus que la pression de performer tôt. Un stage de jour vers U10–U12 peut être un bon début pour jouer et apprendre les bases du patinage, sans que ce soit un âge obligatoire. Pour un séjour avec nuitées, attendez que l’enfant se sente prêt à dormir loin de la maison."],
      ["Combien coûte un stage ou un bloc d’entraînement de hockey en Suède ?", "Pour un budget approximatif toutes taxes comprises, prévoyez autour de 500 à 1 500 couronnes suédoises pour certaines séances techniques courtes ou stages de fin de semaine, et de 3 000 à 6 500 couronnes pour un stage de vacances de plusieurs jours. Il existe des offres moins chères ou plus chères. Comparez les heures sur glace, la préparation hors glace, les repas, l’hébergement éventuel et le transport avant de réserver."],
      ["Que faut-il apporter à un stage de hockey ?", "En plus de l’équipement habituel, glissez des lacets de patins de rechange et du ruban pour la crosse ou le bâton dans le sac. Si vous en avez, prenez une pierre d’affûtage ou des lames de rechange, des sous-vêtements techniques secs pour plusieurs séances, une gourde, ainsi que des chaussures et vêtements de sport pour le hors-glace. Étiquetez les affaires pour les retrouver au vestiaire."],
      ["Comment choisir entre patinage, compréhension du jeu et entraînement de gardien ?", "Parlez avec le jeune de ce qui lui plaît et de ce qu’il souhaite développer maintenant. Pour un gardien, vérifiez qu’un entraînement spécifique est prévu. Comparez aussi les heures sur glace au prix, la taille du groupe et le temps que les entraîneurs peuvent consacrer à chaque participant."],
      ["Comment proposer un stage ou un entraînement sur Hockey Tools en tant qu’organisateur ?", "Proposer une activité est gratuit. Remplissez les informations et envoyez le brouillon de courriel préparé à Hockey Tools ; le calendrier présente les activités aux joueurs et aux parents. ", "Proposer une activité"]
    ]
  },
  cs: {
    title: "Časté dotazy k hokejovým kempům a tréninkům navíc",
    questions: [
      ["Kdy je vhodné začít jezdit na hokejové kempy?", "Důležitá je hráčova zvědavost a radost z ledu, ne tlak na brzký vrcholový výkon. Denní kemp přibližně v kategoriích U10–U12 může být dobrým začátkem pro hru a základy bruslení, ale neexistuje věk vhodný pro všechny. S přespáním počkejte, až se dítě bude cítit dobře mimo domov."],
      ["Kolik stojí hokejový kemp nebo tréninkový blok ve Švédsku?", "Pro hrubou představu o rozpočtu včetně DPH počítejte u některých krátkých technických tréninků nebo víkendových akcí s částkou kolem 500–1 500 švédských korun a u vícedenního prázdninového kempu s 3 000–6 500 korunami. Existují i levnější a dražší nabídky. Před rezervací porovnejte čas na ledě, suchou přípravu, stravu a případné ubytování a dopravu."],
      ["Co zabalit na hokejový kemp?", "K běžné výstroji přibalte náhradní tkaničky do bruslí a pásku na hokejku. Pokud je máte, vezměte také brousek nebo náhradní nože, suché funkční prádlo na více tréninků, láhev na pití a tenisky i sportovní oblečení na suchou přípravu. Věci se vyplatí podepsat, aby se ze šatny vrátily domů."],
      ["Jak vybrat kemp zaměřený na bruslení, herní myšlení nebo brankáře?", "Promluvte si s hráčem o tom, co ho baví a co právě potřebuje rozvíjet. U brankářů si ověřte, zda program zahrnuje specializovaný trénink. Porovnejte také počet hodin na ledě s cenou, velikostí skupiny a časem, který trenéři věnují jednotlivcům."],
      ["Jak jako pořadatel přidám kemp nebo trénink na Hockey Tools?", "Navrhnout akci je zdarma. Vyplňte údaje a odešlete připravený koncept e-mailu na Hockey Tools; kalendář představuje akce hokejistům a rodičům. ", "Navrhnout akci"]
    ]
  }
};

const calendarUi = {
  en: {
    banner: "Organising hockey training or a camp? Help players find your event.", open: "Add your event", position: "Position", allPositions: "All positions", skater: "Skater", goalie: "Goalie", both: "Skaters and goalies", unknownPosition: "Positions not specified", featured: "Featured", readMore: "View invitation", register: "Learn more & register",
    description: "Seven ice sessions for players born in 2017 in Munkedal in spring 2027. The focus is game understanding and game-like situations.",
    benefits: [["Relevant audience", "Introduce your offer to hockey players and parents."], ["International visibility", "The calendar is available in eight languages."], ["Contextual visibility", "Discuss visibility alongside relevant stick and skate guides."]],
    modal: "Suggest an event", eventName: "Event title", pitch: "Short description", url: "Registration URL", email: "Contact email", submit: "Prepare email", close: "Close", help: "Your email app will open with a draft for you to review and send. Nothing is submitted automatically.", draft: "Your draft is ready. Open your email app, review it and send it.", draftLink: "Open email draft", copyDetails: "Copy event details", copied: "Copied!", copyFailed: "Could not copy. Select and copy the details from the prepared email draft."
  },
  sv: {
    banner: "Arrangerar du hockeycamp? Få fler anmälningar – lägg till ditt event här →", open: "Lägg till ditt event", position: "Position", allPositions: "Alla positioner", skater: "Utespelare", goalie: "Målvakt", both: "Utespelare och målvakter", unknownPosition: "Positioner inte angivna", featured: "Utvald", readMore: "Visa inbjudan", register: "Läs mer & anmäl",
    description: "Sju ispass för spelare födda 2017 i Munkedal under våren 2027. Fokus ligger på spelförståelse och matchliknande situationer.",
    benefits: [["Riktad målgrupp", "Presentera ditt erbjudande för hockeyspelare och föräldrar."], ["Internationell räckvidd", "Kalendern finns på åtta språk."], ["Kontextuell synlighet", "Diskutera synlighet i samband med relevanta klubb- och skridskoguider."]],
    modal: "Föreslå ett event", eventName: "Eventets namn", pitch: "Kort beskrivning", url: "Anmälningslänk", email: "Kontaktens e-postadress", submit: "Förbered e-post", close: "Stäng", help: "Du får ett e-postutkast att granska och skicka i ditt eget e-postprogram. Ingenting skickas automatiskt.", draft: "Ditt utkast är klart. Öppna e-postprogrammet, granska och skicka det.", draftLink: "Öppna e-postutkast", copyDetails: "Kopiera uppgifter", copied: "Kopierat!", copyFailed: "Kunde inte kopiera. Markera och kopiera uppgifterna från det förberedda e-postutkastet."
  },
  no: {
    banner: "Arrangerer du hockeytrening eller leir? Hjelp spillere med å finne tilbudet.", open: "Legg til aktiviteten", position: "Posisjon", allPositions: "Alle posisjoner", skater: "Utespiller", goalie: "Målvakt", both: "Utespillere og målvakter", unknownPosition: "Posisjoner ikke oppgitt", featured: "Utvalgt", readMore: "Se invitasjonen", register: "Les mer og meld deg på",
    description: "Sju isøkter for spillere født i 2017 i Munkedal våren 2027. Fokus er spillforståelse og kamplignende situasjoner.",
    benefits: [["Relevant målgruppe", "Presenter tilbudet for hockeyspillere og foreldre."], ["Internasjonal synlighet", "Kalenderen finnes på åtte språk."], ["Kontekstuell synlighet", "Diskuter synlighet ved relevante kølle- og skøyteguider."]],
    modal: "Foreslå en aktivitet", eventName: "Aktivitetens navn", pitch: "Kort beskrivelse", url: "Påmeldingslenke", email: "Kontaktens e-postadresse", submit: "Klargjør e-post", close: "Lukk", help: "Du får et e-postutkast som du kan kontrollere og sende. Ingenting sendes automatisk.", draft: "Utkastet er klart. Åpne e-postprogrammet, kontroller og send det.", draftLink: "Åpne e-postutkast", copyDetails: "Kopier opplysninger", copied: "Kopiert!", copyFailed: "Kunne ikke kopiere. Marker og kopier opplysningene fra e-postutkastet."
  },
  da: {
    banner: "Arrangerer du hockeytræning eller lejr? Hjælp spillere med at finde dit tilbud.", open: "Tilføj din aktivitet", position: "Position", allPositions: "Alle positioner", skater: "Markspiller", goalie: "Målmand", both: "Markspillere og målmænd", unknownPosition: "Positioner ikke oplyst", featured: "Udvalgt", readMore: "Se invitationen", register: "Læs mere og tilmeld dig",
    description: "Syv ispas for spillere født i 2017 i Munkedal i foråret 2027. Fokus er på spilforståelse og kamplignende situationer.",
    benefits: [["Relevant målgruppe", "Præsenter dit tilbud for hockeyspillere og forældre."], ["International synlighed", "Kalenderen findes på otte sprog."], ["Kontekstuel synlighed", "Tal med os om synlighed ved relevante stav- og skøjteguides."]],
    modal: "Foreslå en aktivitet", eventName: "Aktivitetens navn", pitch: "Kort beskrivelse", url: "Tilmeldingslink", email: "Kontaktens e-mailadresse", submit: "Forbered e-mail", close: "Luk", help: "Du får en e-mailkladde, som du kan kontrollere og sende. Intet sendes automatisk.", draft: "Din kladde er klar. Åbn e-mailprogrammet, kontrollér og send den.", draftLink: "Åbn e-mailkladde", copyDetails: "Kopiér oplysninger", copied: "Kopieret!", copyFailed: "Kunne ikke kopiere. Markér og kopiér oplysningerne fra e-mailkladden."
  },
  fi: {
    banner: "Järjestätkö jääkiekkoharjoituksia tai leirin? Auta pelaajia löytämään tapahtumasi.", open: "Lisää tapahtumasi", position: "Pelipaikka", allPositions: "Kaikki pelipaikat", skater: "Kenttäpelaaja", goalie: "Maalivahti", both: "Kenttäpelaajat ja maalivahdit", unknownPosition: "Pelipaikkoja ei ole ilmoitettu", featured: "Nosto", readMore: "Katso kutsu", register: "Lue lisää ja ilmoittaudu",
    description: "Seitsemän jäävuoroa vuonna 2017 syntyneille pelaajille Munkedalissa keväällä 2027. Painopisteenä ovat pelintuntemus ja pelinomaiset tilanteet.",
    benefits: [["Sopiva kohderyhmä", "Esittele tarjontasi jääkiekkoilijoille ja vanhemmille."], ["Kansainvälinen näkyvyys", "Kalenteri on saatavilla kahdeksalla kielellä."], ["Aiheeseen sopiva näkyvyys", "Kysy näkyvyydestä maila- ja luisteluoppaiden yhteydessä."]],
    modal: "Ehdota tapahtumaa", eventName: "Tapahtuman nimi", pitch: "Lyhyt kuvaus", url: "Ilmoittautumislinkki", email: "Yhteyshenkilön sähköposti", submit: "Valmistele sähköposti", close: "Sulje", help: "Saat sähköpostiluonnoksen tarkistettavaksi ja lähetettäväksi. Mitään ei lähetetä automaattisesti.", draft: "Luonnos on valmis. Avaa sähköpostiohjelma, tarkista ja lähetä se.", draftLink: "Avaa sähköpostiluonnos", copyDetails: "Kopioi tiedot", copied: "Kopioitu!", copyFailed: "Kopiointi epäonnistui. Valitse ja kopioi tiedot valmiista sähköpostiluonnoksesta."
  },
  de: {
    banner: "Du organisierst Eishockeytraining oder ein Camp? Hilf Spielern, dein Angebot zu finden.", open: "Angebot hinzufügen", position: "Position", allPositions: "Alle Positionen", skater: "Feldspieler", goalie: "Torwart", both: "Feldspieler und Torhüter", unknownPosition: "Positionen nicht angegeben", featured: "Ausgewählt", readMore: "Einladung ansehen", register: "Mehr erfahren & anmelden",
    description: "Sieben Eiseinheiten für Spieler des Jahrgangs 2017 in Munkedal im Frühjahr 2027. Im Mittelpunkt stehen Spielverständnis und spielnahe Situationen.",
    benefits: [["Passende Zielgruppe", "Stelle dein Angebot Eishockeyspielern und Eltern vor."], ["Internationale Sichtbarkeit", "Der Kalender ist in acht Sprachen verfügbar."], ["Kontextuelle Sichtbarkeit", "Besprich Sichtbarkeit bei passenden Schläger- und Schlittschuhratgebern."]],
    modal: "Angebot vorschlagen", eventName: "Name der Veranstaltung", pitch: "Kurzbeschreibung", url: "Anmeldelink", email: "Kontakt-E-Mail", submit: "E-Mail vorbereiten", close: "Schließen", help: "Du erhältst einen E-Mail-Entwurf zum Prüfen und Senden. Es wird nichts automatisch gesendet.", draft: "Dein Entwurf ist bereit. Öffne dein E-Mail-Programm, prüfe und sende ihn.", draftLink: "E-Mail-Entwurf öffnen", copyDetails: "Angaben kopieren", copied: "Kopiert!", copyFailed: "Kopieren nicht möglich. Markiere und kopiere die Angaben aus dem vorbereiteten E-Mail-Entwurf."
  },
  fr: {
    banner: "Vous organisez un entraînement ou un stage de hockey ? Aidez les joueurs à le trouver.", open: "Ajouter votre activité", position: "Poste", allPositions: "Tous les postes", skater: "Joueur de champ", goalie: "Gardien", both: "Joueurs de champ et gardiens", unknownPosition: "Postes non précisés", featured: "À la une", readMore: "Voir l’invitation", register: "En savoir plus et s’inscrire",
    description: "Sept séances sur glace pour les joueurs nés en 2017 à Munkedal au printemps 2027. Elles portent sur la compréhension du jeu et les situations proches du match.",
    benefits: [["Public pertinent", "Présentez votre offre aux joueurs de hockey et à leurs parents."], ["Visibilité internationale", "Le calendrier est disponible en huit langues."], ["Visibilité contextuelle", "Discutez d’une présence près des guides de crosses et de patins."]],
    modal: "Proposer une activité", eventName: "Nom de l’activité", pitch: "Courte description", url: "Lien d’inscription", email: "Courriel de contact", submit: "Préparer le courriel", close: "Fermer", help: "Un brouillon sera préparé pour vérification et envoi depuis votre messagerie. Rien n’est envoyé automatiquement.", draft: "Votre brouillon est prêt. Ouvrez votre messagerie, vérifiez-le et envoyez-le.", draftLink: "Ouvrir le brouillon", copyDetails: "Copier les informations", copied: "Copié !", copyFailed: "Copie impossible. Sélectionnez et copiez les informations du brouillon de courriel."
  },
  cs: {
    banner: "Pořádáte hokejový trénink nebo kemp? Pomozte hráčům najít vaši akci.", open: "Přidat akci", position: "Post", allPositions: "Všechny posty", skater: "Hráč v poli", goalie: "Brankář", both: "Hráči v poli a brankáři", unknownPosition: "Posty nejsou uvedeny", featured: "Vybráno", readMore: "Zobrazit pozvánku", register: "Více informací a přihlášení",
    description: "Sedm tréninků na ledě pro hráče narozené v roce 2017 v Munkedalu na jaře 2027. Zaměřují se na herní myšlení a situace podobné zápasu.",
    benefits: [["Vhodná cílová skupina", "Představte nabídku hokejistům a rodičům."], ["Mezinárodní viditelnost", "Kalendář je dostupný v osmi jazycích."], ["Kontextová viditelnost", "Domluvte se na zviditelnění u průvodců hokejkami a bruslemi."]],
    modal: "Navrhnout akci", eventName: "Název akce", pitch: "Krátký popis", url: "Odkaz na přihlášení", email: "Kontaktní e-mail", submit: "Připravit e-mail", close: "Zavřít", help: "Připravíme koncept e-mailu, který si zkontrolujete a odešlete. Nic se neodesílá automaticky.", draft: "Koncept je připraven. Otevřete e-mailový program, zkontrolujte jej a odešlete.", draftLink: "Otevřít koncept e-mailu", copyDetails: "Kopírovat údaje", copied: "Zkopírováno!", copyFailed: "Kopírování se nezdařilo. Označte a zkopírujte údaje z připraveného e-mailu."
  }
};

const events = [{
  ...swedeHockey,
  labels: Object.fromEntries(Object.entries(copy).map(([language, text]) => [
    language, { hours: text.hours, description: calendarUi[language].description, posterAlt: text.posterAlt }
  ]))
}];

const page = {
  slug: "hockey-training-events",
  trainingEvents: true,
  links: [],
  languages: Object.fromEntries(Object.entries(copy).map(([language, text]) => [
    language, { title: text.title, seoTitle: text.seoTitle, description: text.seoDescription, intro: text.intro, body: text.body }
  ]))
};

function getEventDates(item) {
  const startDate = item.startDate || item.sessions[0]?.[0];
  const endDate = item.endDate || item.sessions.at(-1)?.[0];
  const validDate = (date) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(`${date}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  };
  if (!validDate(startDate) || !validDate(endDate) || startDate > endDate) {
    throw new Error(`Missing or invalid dates for ${item.name}.`);
  }
  return { startDate, endDate };
}

function getVerifiedPrice(item) {
  if (!item.price) return null;
  const { amount, currency, valueAddedTaxIncluded } = item.price;
  if (!Number.isFinite(amount) || amount < 0 || !/^[A-Z]{3}$/.test(currency) || valueAddedTaxIncluded !== true) {
    throw new Error(`Invalid structured price for ${item.name}.`);
  }
  return item.price;
}

function getTrainingEventSchema(language, eventList = events) {
  if (!copy[language]) throw new Error(`Missing training calendar translation for ${language}.`);
  return eventList.map((item) => {
    const description = item.labels[language]?.description;
    if (!description || !item.name || !item.organizer || !item.city || !/^[a-z]{2}$/i.test(item.country)) {
      throw new Error(`Missing structured event details for ${item.name} (${language}).`);
    }
    if (item.organizerUrl && !["http:", "https:"].includes(new URL(item.organizerUrl).protocol)) {
      throw new Error(`Invalid organiser URL for ${item.name}.`);
    }
    const result = {
      "@type": "SportsEvent",
      sport: "Ice Hockey",
      name: item.name,
      description,
      ...getEventDates(item),
      location: {
        "@type": "Place",
        name: item.venue || item.city,
        address: { "@type": "PostalAddress", addressLocality: item.city, addressCountry: item.country.toUpperCase() }
      },
      organizer: { "@type": "Organization", name: item.organizer }
    };
    if (item.eventStatus) {
      if (!["EventScheduled", "EventCancelled", "EventPostponed", "EventRescheduled", "EventMovedOnline"].includes(item.eventStatus)) {
        throw new Error(`Invalid event status for ${item.name}.`);
      }
      result.eventStatus = `https://schema.org/${item.eventStatus}`;
    }
    if (item.attendanceMode) {
      if (!["OfflineEventAttendanceMode", "OnlineEventAttendanceMode", "MixedEventAttendanceMode"].includes(item.attendanceMode)) {
        throw new Error(`Invalid attendance mode for ${item.name}.`);
      }
      result.eventAttendanceMode = `https://schema.org/${item.attendanceMode}`;
    }
    const price = getVerifiedPrice(item);
    if (price) {
      const { amount, currency, valueAddedTaxIncluded } = price;
      result.offers = {
        "@type": "Offer",
        price: amount,
        priceCurrency: currency,
        priceSpecification: { "@type": "UnitPriceSpecification", price: amount, priceCurrency: currency, valueAddedTaxIncluded },
        ...(item.organizerUrl ? { url: item.organizerUrl } : {})
      };
    }
    return result;
  });
}

function renderTrainingEvents(language, escapeHtml, translateText, getPagePath, eventList = events) {
  const t = copy[language];
  if (!t) throw new Error(`Missing training calendar translation for ${language}.`);
  const e = escapeHtml;
  const dateFormatter = new Intl.DateTimeFormat(language === "no" ? "nb" : language, { dateStyle: "medium", timeZone: "UTC" });
  const countryNames = new Intl.DisplayNames([language === "no" ? "nb" : language], { type: "region" });
  const country = (code) => code === "se" ? t.sweden : countryNames.of(code.toUpperCase());
  const countries = [...new Set(eventList.map((item) => item.country))];
  const headings = tableLabels[language];
  const ui = calendarUi[language];
  const ad = advertiserCopy[language];
  const faq = trainingFaq[language];
  if (!faq || faq.questions.length !== 5 || faq.questions.some(([question, answer]) => !question || !answer)) {
    throw new Error(`Missing training calendar FAQ for ${language}.`);
  }
  const placeholder = "/assets/training-event-placeholder.svg";
  const cards = eventList.map((item) => {
    const labels = item.labels[language];
    if (!labels?.description || !t[item.type]) throw new Error(`Missing calendar event translation for ${item.name} (${language}).`);
    const { startDate, endDate } = getEventDates(item);
    if (item.organizerUrl && !["http:", "https:"].includes(new URL(item.organizerUrl).protocol)) throw new Error(`Invalid organiser URL for ${item.name}.`);
    const target = item.organizerUrl || item.poster;
    if (!target) throw new Error(`Missing organiser URL or invitation for ${item.name}.`);
    const action = item.organizerUrl ? ui.register : ui.readMore;
    const actionLabel = `${action}: ${item.name} ${translateText("(opens in a new tab)", language, "home")}`;
    const formatDate = (date) => `<time datetime="${e(date)}">${e(dateFormatter.format(new Date(`${date}T12:00:00Z`)))}</time>`;
    const dateRange = startDate === endDate ? formatDate(startDate) : `${formatDate(startDate)} – ${formatDate(endDate)}`;
    const sessionsLabel = headings.sessionsFew && new Intl.PluralRules(language).select(item.sessions.length) === "few" ? headings.sessionsFew : headings.sessions;
    const sessionCount = item.sessions.length > 1 ? `<span class="training-date-note">${item.sessions.length} ${e(sessionsLabel)}</span>` : "";
    const positions = item.positions || [];
    if (positions.some((position) => !["skater", "goalie"].includes(position))) throw new Error(`Invalid position for ${item.name}.`);
    const positionTags = positions.length ? positions.map((position) => ui[position]) : [ui.unknownPosition];
    const price = getVerifiedPrice(item);
    const priceLabel = price
      ? new Intl.NumberFormat(language === "no" ? "nb" : language, { style: "currency", currency: price.currency }).format(price.amount)
      : t.priceValue;
    return `<article class="training-event-card" data-training-event data-type="${e(item.type)}" data-country="${e(item.country)}" data-city="${e(item.city)}" data-birth-years="${item.birthYears.join(",")}" data-positions="${e(positions.join(","))}" data-dates="${item.sessions.map(([date]) => date).join(",")}" data-start="${e(startDate)}" data-end="${e(endDate)}">
        <div class="training-card-header"><div class="training-card-logo-wrap${item.logo ? "" : " training-card-logo-fallback"}"><img class="training-card-logo" src="${e(item.logo || placeholder)}" data-logo-fallback="${e(placeholder)}" alt="" width="64" height="64"><span>${e(t[item.type])}</span></div><div><p class="training-event-type">${e(item.organizer)} · ${e(t[item.type])}</p><h2 class="training-event-name">${e(item.name)}</h2></div>${item.isFeatured ? `<span class="training-featured">${e(ui.featured)}</span>` : ""}</div>
        <p class="training-card-description">${e(labels.description)}</p>
        <div class="training-tags">${positionTags.map((tag) => `<span>${e(tag)}</span>`).join("")}<span>${e(headings.age)}: ${item.birthYears.join(", ")}</span></div>
        <dl class="training-card-facts"><div><dt>${e(headings.dates)}</dt><dd>${dateRange}${sessionCount}</dd></div><div><dt>${e(t.location)}</dt><dd>${e(item.city)}, ${e(country(item.country))}</dd></div><div><dt>${e(t.price)}</dt><dd>${e(priceLabel)}</dd></div><div><dt>${e(t.dates)}</dt><dd>${e(labels.hours)}</dd></div></dl>
        <div class="training-card-actions"><a class="button" href="${e(target)}" target="_blank" rel="noopener noreferrer" aria-label="${e(actionLabel)}">${e(action)} ↗</a></div>
      </article>`;
  }).join("");
  const field = (name, label, attributes) => `<div class="field"><label for="submission-${name}">${e(label)}</label><input id="submission-${name}" name="${name}" ${attributes}></div>`;
  const openButton = (id = "", label = ui.open) => `<button ${id ? `id="${id}" ` : ""}class="button" type="button" data-open-submission hidden>${e(label)} →</button>`;
  return `<article data-page-locale="${language}" data-no-measurement-format lang="${language === "no" ? "nb" : language}">
    <header class="hero tool-hero"><div><h1>${e(t.title)}</h1><p class="hero-copy">${e(t.intro)}</p></div></header>
    <section class="section training-calendar" data-training-calendar data-count-label="${e(t.count)}" data-empty-message="${e(t.empty)}" data-invalid-year="${e(t.invalidYear)}" data-invalid-dates="${e(t.invalidDates)}">
      <div class="banner-width"><aside class="training-banner"><p>${e(ui.banner)}</p>${openButton("open-submit-modal")}<noscript><a class="text-link" href="#training-advertise">${e(ui.open)} →</a></noscript></aside></div>
      <form class="training-filters" data-training-filters hidden>
        <h2>${e(t.filters)}</h2>
        <div class="training-filter-grid">
          <div class="field"><label for="training-type">${e(t.type)}</label><select id="training-type" name="type"><option value="">${e(t.allTypes)}</option><option value="training">${e(t.training)}</option><option value="camp">${e(t.camp)}</option><option value="program">${e(t.program)}</option></select></div>
          <div class="field"><label for="training-country">${e(t.country)}</label><select id="training-country" name="country"><option value="">${e(t.allCountries)}</option>${countries.map((code) => `<option value="${e(code)}">${e(country(code))}</option>`).join("")}</select></div>
          <div class="field"><label for="training-city">${e(t.city)}</label><input id="training-city" name="city" type="search"></div>
          <div class="field"><label for="training-from">${e(t.from)}</label><input id="training-from" name="from" type="date"></div>
          <div class="field"><label for="training-to">${e(t.to)}</label><input id="training-to" name="to" type="date"></div>
          <div class="field"><label for="training-birth-year">${e(t.birthYear)}</label><input id="training-birth-year" name="birthYear" type="text" inputmode="numeric" maxlength="4" aria-describedby="training-birth-hint"><span class="field-help" id="training-birth-hint">${e(t.birthHint)}</span></div>
          <div class="field"><label for="filter-position">${e(ui.position)}</label><select id="filter-position" name="position"><option value="">${e(ui.allPositions)}</option><option value="skater">${e(ui.skater)}</option><option value="goalie">${e(ui.goalie)}</option></select></div>
        </div>
        <button type="reset" class="button button-secondary">${e(t.reset)}</button>
      </form>
      <p class="training-results" data-training-status role="status" aria-live="polite"></p>
      <div class="training-cards" data-training-cards>${cards}</div>
      <p class="training-notice">${e(t.notice)}</p>
      <aside class="training-advertise" id="training-advertise" data-training-advertise>
        <h2>${e(ad.title)}</h2><p class="training-advertise-highlight">${e(ad.highlight)}</p><p>${e(ad.body)}</p>
        <div class="training-benefits">${ui.benefits.map(([title, text]) => `<div><h3>${e(title)}</h3><p>${e(text)}</p></div>`).join("")}</div>
        <p>${e(ad.contact)} <a data-protected-email data-email-user="kontakt" data-email-domain="hockeytools" data-email-tld="org" href="${e(getPagePath(language, "advertising"))}">kontakt&#64;hockeytools.org</a>. ${e(ad.details)}</p>
        ${openButton("", ad.publish)} <a class="text-link training-advertise-more" href="${e(getPagePath(language, "advertising"))}">${e(ad.more)} →</a>
      </aside>
      <dialog class="training-dialog" aria-hidden="true" aria-labelledby="submission-title" aria-describedby="submission-help">
        <div class="training-dialog-header"><h2 id="submission-title">${e(ui.modal)}</h2><button class="training-dialog-close" type="button" data-close-submission aria-label="${e(ui.close)}">×</button></div>
        <p id="submission-help">${e(ui.help)}</p>
        <form data-submission-form data-invalid-dates="${e(t.invalidDates)}" data-draft-message="${e(ui.draft)}" data-subject="${e(ui.modal)}">
          <div class="training-submission-grid">
            ${field("organizer", t.organizer, 'type="text" maxlength="120" required autofocus')}
            ${field("event", ui.eventName, 'type="text" maxlength="120" required')}
            <div class="field"><label for="submission-type">${e(t.type)}</label><select id="submission-type" name="type" required><option value="">—</option><option value="training">${e(t.training)}</option><option value="camp">${e(t.camp)}</option><option value="program">${e(t.program)}</option></select></div>
            ${field("start", t.from, 'type="date" required')}
            ${field("end", t.to, 'type="date" required')}
            ${field("city", t.city, 'type="text" maxlength="120" required')}
            ${field("birthYear", t.birthYear, 'type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required')}
            <div class="field"><label for="submission-position">${e(ui.position)}</label><select id="submission-position" name="position" required><option value="">—</option><option value="skater">${e(ui.skater)}</option><option value="goalie">${e(ui.goalie)}</option><option value="both">${e(ui.both)}</option></select></div>
            ${field("price", t.price, 'type="text" maxlength="120" required')}
            ${field("url", ui.url, 'type="url" pattern="https?://.+" maxlength="500" required')}
            ${field("email", ui.email, 'type="email" maxlength="254" required')}
            <div class="field training-submission-wide"><label for="submission-pitch">${e(ui.pitch)} (max 200)</label><textarea id="submission-pitch" name="pitch" maxlength="200" rows="3" required></textarea></div>
          </div>
          <button class="button" type="submit">${e(ui.submit)}</button>
          <p role="status" data-submission-status></p><a class="text-link" data-submission-draft hidden>${e(ui.draftLink)} →</a>
          <button class="button button-secondary" type="button" data-copy-submission data-copied="${e(ui.copied)}" data-copy-failed="${e(ui.copyFailed)}" hidden>${e(ui.copyDetails)}</button>
          <p role="status" aria-live="polite" data-copy-status></p>
        </form>
      </dialog>
      <section class="faq training-faq" aria-labelledby="training-faq-title">
        <h2 id="training-faq-title">${e(faq.title)}</h2>
        ${faq.questions.map(([question, answer, link]) => `<details><summary>${e(question)}</summary><p>${e(answer)}${link ? ` <a href="#training-advertise" data-faq-submit-link>${e(link)}</a>.` : ""}</p></details>`).join("")}
      </section>
    </section>
  </article>`;
}

module.exports = { page, renderTrainingEvents, getTrainingEventSchema };
