"use strict";

const brandFlexPages = require("./brand-flex-guides.js").pages;

// Each page has the same links in every language; existing page slugs remain unchanged.
module.exports = [
  require("./goalie-skates-page.js"),
  require("./rink-ice-temperature-page.js"),
  require("./training-events.js").page,
  ...brandFlexPages,
  {
    slug: "stick-guides",
    links: ["flex-calculator", "best-stick-flex-by-weight", ...brandFlexPages.map((page) => page.slug), "stick-length-calculator", "how-long-should-my-hockey-stick-be", "hockey-stick-cutting-guide", "youth-hockey-stick-sizing-guide", "klubbor", "stick-blade-patterns", "stick-kick-point", "stick-grip"],
    groups: [
      { id: "flex", count: 6, labels: { en: "Flex", cs: "Flex hokejky", sv: "Flex", no: "Flex", da: "Flex", fi: "Flex", de: "Flex", fr: "Flex" } },
      { id: "length-and-cutting", count: 3, labels: { en: "Length and cutting", cs: "Délka a zkracování hokejky", sv: "Längd och kapning", no: "Lengde og kapping", da: "Længde og afkortning", fi: "Pituus ja lyhentäminen", de: "Länge und Kürzen", fr: "Longueur et coupe" } },
      { id: "choosing-a-stick", count: 5, labels: { en: "Choosing a stick", cs: "Výběr hokejky", sv: "Välja klubba", no: "Velge kølle", da: "Vælg stav", fi: "Mailan valinta", de: "Schläger auswählen", fr: "Choisir une crosse" } }
    ],
    languages: {
      en: { title: "Hockey stick guides", intro: "Choose a stick by exploring flex, length, blade patterns and construction.", body: "Let the calculators set the baseline, then step onto the ice or at least pick up a real stick to test the fit and feel. Spec sheets, brand charts and model comparisons can narrow the field, but they cannot tell you how a stick comes alive in your hands. Treat the numbers as a starting point and the real-world test as the final say. Because when the puck is in your zone, the best stick is not the one with the prettiest chart — it is the one that feels right on your shot and in every puck battle." },
      cs: { title: "Výběr hokejky: flex, délka a konstrukce", description: "Průvodci výběrem hokejky: porovnejte flex, délku a velikost hokejky, zahnutí čepele, bod ohybu i konkrétní modely.", intro: "Při výběru hokejky se zaměřte na flex, délku, zahnutí čepele a konstrukci.", body: "Nechte kalkulačky nastavit základní rozmezí a potom se vydejte na led – nebo si alespoň vezměte do ruky skutečnou hokejku – a otestujte její padnutí i pocit. Specifikace, přehledy značek a srovnání modelů pomohou výběr zúžit, ale nemohou říct, jak hokejka ožije ve vašich rukou. Čísla berte jako výchozí bod a skutečný test jako konečné rozhodnutí. Když je puk ve vaší obranné třetině, nejlepší hokejka není ta s nejhezčí tabulkou, ale ta, která se vám dobře ovládá při střelbě i v souboji o puk." },
      sv: { title: "Guider till hockeyklubbor", intro: "Välj klubba genom att utforska flex, längd, bladmönster och konstruktion.", body: "Låt kalkylatorerna ge dig ett bra utgångsläge, ta sedan ut klubban på is eller åtminstone håll i en riktig klubba för att testa passform och känsla. Tekniska specifikationer, märkesguider och modelljämförelser kan hjälpa dig att begränsa urvalet, men de kan inte visa hur klubban kommer till liv i dina händer. Se siffrorna som en startpunkt och utprovningen som det slutgiltiga avgörandet. När pucken ligger i din zon är inte den bästa klubban den som ser bäst ut i ett diagram – det är klubban som känns rätt både på skottet och i varje pucktävling." },
      no: { title: "Guider til hockeykøller", intro: "Velg kølle ved å utforske flex, lengde, bladmønster og konstruksjon.", body: "La kalkulatorene gi deg et utgangspunkt, gå deretter ut på isen eller ta i det minste en ekte kølle i hånden for å teste passform og følelse. Spesifikasjoner, merkeoversikter og modell sammenligninger kan avgrense valget, men de kan ikke vise hvordan køllen kommer til liv i hendene dine. Se tallene som et utgangspunkt og den praktiske testen som det endelige utslaget. Når pucken er i din sone, er ikke den beste køllen den som ser best ut i en tabell – det er køllen som føles riktig på skuddet og i hver puckduell." },
      da: { title: "Guides til hockeystave", intro: "Vælg stav ved at undersøge flex, længde, bladkurve og konstruktion.", body: "Lad beregnerne sætte det første udgangspunkt, og gå derefter på isen – eller tag i det mindste en rigtig stav i hånden – for at teste pasform og følelse. Specifikationer, mærkeguider og modell sammenligninger kan indsnævre valget, men de kan ikke vise, hvordan staven kommer til live i dine hænder. Se tallene som udgangspunkt og den praktiske prøvetest som det afgørende svar. Når pucken er i din zone, er den bedste stav ikke nødvendigvis den, der ser bedst ud i et diagram – det er staven, der føles rigtigt på skuddet og i hvert duel om pucken." },
      fi: { title: "Jääkiekkomailaoppaat", intro: "Tutustu mailan flexiin, pituuteen, lapakuvioihin ja rakenteeseen ennen valintaa.", body: "Anna laskureiden asettaa lähtötasosi, astu sen jälkeen jäälle – tai ainakin ota oikea maila käteen – testataksesi istuvuuden ja tuntuman. Tekniset tiedot, merkkitaulukot ja mallien vertailut kaventavat valinnan aluetta, mutta ne eivät kerro, kuinka maila herää kädessäsi. Pitele lukuja lähtökohtana ja varsinaista testikäyttöä lopullisena arviona. Kun kiekko on sinun päässäsi, paras maila ei ole se, joka näyttää kauneimmalta taulukossa – vaan se, joka tuntuu oikealta laukauksessa ja jokaisessa kiekkoerässä." },
      de: { title: "Ratgeber für Hockeyschläger", intro: "Entdecke Flex, Länge, Blattkurven und Konstruktion, bevor du einen Schläger wählst.", body: "Lass die Rechner deine Ausgangsbasis festlegen und geh danach aufs Eis – oder nimm zumindest einen echten Schläger in die Hand –, um Passform und Gefühl zu testen. Technische Daten, Markenübersichten und Modellvergleiche können die Auswahl eingrenzen, aber sie können nicht zeigen, wie der Schläger in deinen Händen lebt. Betrachte die Zahlen als Ausgangspunkt und den Praxistest als letztliches Urteil. Wenn der Puck in deiner Zone liegt, ist nicht der Schläger mit der schönsten Tabelle der beste – sondern der, der sich bei deinem Schuss und in jedem Puck-Duell richtig anfühlt." },
      fr: { title: "Guides des crosses de hockey", intro: "Explorez le flex, la longueur, les courbes de palette et la construction avant de choisir.", body: "Laissez les calculateurs établir une base, puis allez sur la glace – ou au moins prenez une vraie crosse en main – pour tester l’ajustement et les sensations. Les spécifications, les tableaux des marques et les comparaisons de modèles permettent de réduire les choix, mais ils ne peuvent pas dire comment une crosse prend vie entre vos mains. Considérez les chiffres comme point de départ et l’essai réel comme décision finale. Quand la rondelle est dans votre zone, la meilleure crosse n’est pas celle dont la fiche a le plus beau classement : c’est celle qui se sent juste sur votre tir et dans chaque duel pour la rondelle." }
    }
  },
  {
    slug: "skate-guides",
    links: ["skate-sharpening-guide", "best-skate-hollow-for-beginners", "5-8-vs-1-2-skate-sharpening", "rink-ice-temperature-skate-sharpening", "skate-profiling", "skate-fit", "skate-steel", "skate-care", "goalie-skates"],
    groups: [
      { id: "sharpening", count: 4, labels: { en: "Sharpening", cs: "Broušení bruslí", sv: "Slipning", no: "Sliping", da: "Slibning", fi: "Teroitus", de: "Schliff", fr: "Affûtage" } },
      { id: "profiling", count: 1, labels: { en: "Profiling", cs: "Profilace bruslí", sv: "Profilering", no: "Profilering", da: "Profilering", fi: "Profilointi", de: "Profilierung", fr: "Profilage" } },
      { id: "fit-and-care", count: 3, labels: { en: "Fit and care", cs: "Výběr a péče", sv: "Passform och skötsel", no: "Passform og vedlikehold", da: "Pasform og pleje", fi: "Istuvuus ja huolto", de: "Passform und Pflege", fr: "Ajustement et entretien" } },
      { id: "goalies", count: 1, labels: { en: "For goalies", cs: "Pro brankáře", sv: "För målvakter", no: "For målvakter", da: "For målmænd", fi: "Maalivahdeille", de: "Für Torhüter", fr: "Pour les gardiens" } }
    ],
    languages: {
      en: { title: "Hockey skate guides", intro: "Explore skate fit, sharpening, profiling, steel and care.", body: "Fit is the foundation of skate performance. If the skate is uncomfortable or unstable, changing the hollow or profile will not solve the underlying problem. Sharpening controls the cross-sectional hollow of the blade, while profiling determines how the steel curves from heel to toe. Each adjustment affects skating mechanics differently, so it is best to make only one change at a time. An on-ice test with a qualified fitter or sharpener can help you judge whether the adjustment actually improved the fit and feel." },
      cs: { title: "Hokejové brusle: broušení, profilace a péče", description: "Projděte si výběr hokejových bruslí, broušení a žlábky, profilaci nožů i péči o brusle.", intro: "Zjistěte více o výběru bruslí, broušení, profilaci nožů a péči o brusle.", body: "Správné padnutí je základem výkonu bruslí. Pokud jsou brusle nepohodlné nebo nestabilní, změna žlábku nebo profilace původní problém nevyřeší. Broušení upravuje příčný žlábek nože, zatímco profilace určuje, jak se ocel ohýbá od paty k špičce. Každé nastavení ovlivňuje bruslení jinak, proto měňte vždy jen jednu věc najednou. Test na ledě s kvalifikovaným specialistou pomůže posoudit, zda úprava skutečně zlepšila padnutí a pocit." },
      sv: { title: "Guider till hockeyskridskor", intro: "Lär dig om passform, slipning, profilering, skenor och skötsel.", body: "Passform är grunden för skridskans prestanda. Om skridskon är obekväm eller instabil löser inte en ändrad skålradie eller profilering det underliggande problemet. Slipning styr skärens tvärgående skålradie, medan profilering avgör hur stålet böjer sig från häl till tå. Varje justering påverkar skridskoåkningen på olika sätt, så ändra endast en sak i taget. Ett test på is tillsammans med en kunnig utprovare eller slipare kan hjälpa dig bedöma om justeringen faktiskt förbättrade passform och känsla." },
      no: { title: "Guider til hockeyskøyter", intro: "Les om passform, sliping, profilering, skøytejern og vedlikehold.", body: "Passformen er grunnlaget for skøytenes ytelse. Hvis skøyten er ubehagelig eller ustabil, løser ikke en endret hulning eller profilering det underliggende problemet. Sliping styrer den tverrgående hulningen i jernet, mens profilering avgjør hvordan stålet krummer seg fra hæl til tå. Hver justering påvirker skøyteteknikken forskjellig, så det er best å endre én ting om gangen. En is-test sammen med en kvalifisert tilpasser eller sliper kan hjelpe deg å vurdere om justeringen faktisk forbedret passform og følelse." },
      da: { title: "Guides til hockeyskøjter", intro: "Læs om pasform, slibning, profilering, klinger og pleje.", body: "Pasformen er grundlaget for skøjtens præstation. Hvis skøjten er ubekvem eller ustabil, løser en ændret hulning eller profilering ikke det underliggende problem. Slibning styrer klingens tværgående hulning, mens profilering bestemmer, hvordan stålet buer fra hæl til tå. Hver justering påvirker skøjteløbet forskelligt, så det er bedst kun at ændre én ting ad gangen. En test på is sammen med en kvalificeret tilpasser eller sliber kan hjælpe dig med at vurdere, om justeringen faktisk forbedrede pasform og følelse." },
      fi: { title: "Jääkiekkoluistinoppaat", intro: "Tutustu luistimen istuvuuteen, teroitukseen, profilointiin, teriin ja huoltoon.", body: "Istuvuus on luistimen suorituskyvyn perusta. Jos luistin on epämukava tai epävakaa, uran tai profiloinnin muuttaminen ei korjaa taustalla olevaa ongelmaa. Teroitus säätää terän poikittaisen uran, kun taas profilointi määrää, miten teräs kaareutuu kantapäästä kärkeen. Jokainen säätö vaikuttaa luistelutekniikkaan eri tavoin, joten yhtä asiaa kannattaa muuttaa kerrallaan. Ammattilaisen kanssa tehty jäätesti voi auttaa arvioimaan, paransiko säätö todellisuudessa istuvuutta ja tuntumaa." },
      de: { title: "Ratgeber für Eishockeyschlittschuhe", intro: "Informiere dich über Passform, Schliff, Profilierung, Kufen und Pflege.", body: "Die Passform ist die Grundlage für die Leistung des Schlittschuhs. Wenn der Schuh unbequem oder instabil ist, lösen ein anderer Hohlschliff oder ein anderes Profil das zugrunde liegende Problem nicht. Der Schliff bestimmt den quer zur Kufe verlaufenden Hohlschliff, während die Profilierung die Längsform des Stahls von Ferse zu Spitze festlegt. Jede Einstellung beeinflusst das Schlittschuhlaufen anders, daher sollte jeweils nur eine Sache geändert werden. Ein Test auf dem Eis mit einer qualifizierten Fachperson oder einer Schleiferei kann helfen zu beurteilen, ob die Anpassung Passform und Gefühl tatsächlich verbessert hat." },
      fr: { title: "Guides des patins de hockey", intro: "Découvrez l’ajustement, l’affûtage, le profilage, les lames et leur entretien.", body: "L’ajustement est le fondement de la performance du patin. Si le patin est inconfortable ou instable, modifier le creux ou le profil ne résoudra pas le problème sous-jacent. L’affûtage règle le creux transversal de la lame, tandis que le profilage détermine la courbure longitudinale de l’acier du talon à la pointe. Chaque ajustement influence différemment la technique de patinage ; il vaut donc mieux ne changer qu’un seul élément à la fois. Un test sur glace avec un professionnel qualifié peut aider à déterminer si l’ajustement a réellement amélioré l’ajustement et les sensations." }
    }
  },
  {
    slug: "for-players",
    links: ["hockey-beginners", "hockey-parents", "advanced-hockey-players", "about-site"],
    languages: {
      en: { title: "Find your starting point", intro: "Choose a path for beginners, hockey parents or experienced players.", body: "Here we gather independent guides and tools for beginners, experienced players, and everyone in between. Start where you feel at home, follow the path you need, and switch levels without calling a timeout. Sometimes improvement means learning puck control; sometimes it means knowing which end of the stick goes forward." },
      cs: { title: "Najděte svůj začátek", intro: "Vyberte si cestu pro začátečníky, rodiče hokejistů nebo zkušené hráče.", body: "Na jednom místě najdete nezávislé průvodce a nástroje pro začátečníky, zkušené hráče i všechny, kteří jsou mezi nimi. Začněte tam, kde se vám bude nejlépe orientovat, pokračujte cestou, kterou potřebujete, a úroveň měňte bez toho, abyste museli brát timeout. Někdy je pokrok o ovládnutí puku, jindy o tom, kterým koncem hokejky má člověk mířit dopředu." },
      sv: { title: "Hitta din startpunkt", intro: "Välj en väg för nybörjare, hockeyföräldrar eller erfarna spelare.", body: "Här samlar vi oberoende guider och verktyg för nybörjare, erfarna spelare och alla däremellan. Börja där du känner dig hemma, fortsätt dit du vill och växla nivå utan att behöva be om timeout. Ibland handlar utveckling om att lära sig stickhandling – ibland om att veta vilken ände som ska vara längst fram." },
      no: { title: "Finn ditt utgangspunkt", intro: "Velg en vei for nybegynnere, hockeyforeldre eller erfarne spillere.", body: "Her samler vi uavhengige guider og verktøy for nybegynnere, erfarne spillere og alle mellom disse. Start der du føler deg hjemme, følg veien du trenger og bytt nivå uten å måtte ta timeout. Noen ganger handler forbedring om å lære puckkontroll – andre ganger om å vite hvilken ende av køllen som skal peke fremover." },
      da: { title: "Find dit udgangspunkt", intro: "Vælg en vej for begyndere, hockeyforældre eller erfarne spillere.", body: "Her samler vi uafhængige guider og værktøjer til begyndere, erfarne spillere og alle derimellem. Begynd dér, hvor du føler dig hjemme, følg den vej, du har brug for, og skift niveau uden at tage timeout. Nogle gange handler udvikling om at lære puckkontrol – andre gange om at vide, hvilken ende af staven der skal vende fremad." },
      fi: { title: "Löydä oma lähtökohtasi", intro: "Valitse polku aloittelijoille, jääkiekkovanhemmille tai kokeneille pelaajille.", body: "Täältä löydät riippumattomia oppaita ja työkaluja aloittelijoille, kokeneille pelaajille ja kaikille näiden välissä. Aloita kohdasta, jossa tunnet olosi kotoisaksi, jatka tarvitsemaasi polkua ja vaihda tasoa ilman aikalisää. Joskus kehitys tarkoittaa kiekonkäsittelyn oppimista – joskus vain sen tietämistä, kumpi mailan pää on eteenpäin." },
      de: { title: "Finde deinen Einstieg", intro: "Wähle einen Weg für Anfänger, Hockeyeltern oder erfahrene Spieler.", body: "Hier findest du unabhängige Ratgeber und Werkzeuge für Anfänger, erfahrene Spieler und alle dazwischen. Beginne dort, wo du dich wohlfühlst, folge deinem eigenen Weg und wechsle zwischen den Ebenen, ohne eine Auszeit zu brauchen. Manchmal bedeutet Fortschritt, den Puck besser zu führen – manchmal einfach zu wissen, welches Ende des Schlägers nach vorne zeigt." },
      fr: { title: "Trouvez votre point de départ", intro: "Choisissez un parcours pour les débutants, les parents ou les joueurs expérimentés.", body: "Vous trouverez ici des guides et des outils indépendants pour les débutants, les joueurs expérimentés et tous ceux qui se trouvent entre les deux. Commencez là où vous êtes à l’aise, suivez le parcours dont vous avez besoin et changez de niveau sans demander un temps mort. Parfois, progresser consiste à apprendre la maîtrise de la rondelle ; parfois, il suffit de savoir quel bout de la crosse doit être tourné vers l’avant." }
    }
  },
  {
    slug: "hockey-beginners",
    links: ["stick-length-calculator", "flex-calculator", "skate-fit", "best-skate-hollow-for-beginners", "skate-sharpening-guide"],
    languages: {
      en: { title: "Hockey equipment for beginners", intro: "Start with comfortable equipment and learn the basic adjustments without chasing a perfect setup.", body: "Check skate fit and stick length first. Use flex and hollow suggestions as starting points, not rules. Ask a coach or qualified shop for help, and make changes gradually after trying the equipment." },
      cs: { title: "Hokejová výstroj pro začátečníky", description: "Začínáte s hokejem? Zjistěte, jak zkontrolovat brusle, délku a flex hokejky i první žlábek při broušení.", intro: "Začněte s pohodlnou výstrojí a seznamte se se základními úpravami, aniž byste hledali dokonalé nastavení.", body: "Nejdříve zkontrolujte, jak sedí brusle a jakou délku má hokejka. Doporučený flex a rádius žlábku berte jako výchozí bod, nikoli pevné pravidlo. Požádejte o pomoc trenéra nebo odbornou prodejnu a po vyzkoušení výstroje provádějte změny postupně." },
      sv: { title: "Hockeyutrustning för nybörjare", intro: "Börja med bekväm utrustning och lär dig grunderna utan att jaga en perfekt uppsättning.", body: "Kontrollera först skridskornas passform och klubbans längd. Se förslag på flex och skålradie som startpunkter, inte regler. Be en tränare eller kunnig butik om hjälp och ändra stegvis efter att du provat utrustningen." },
      no: { title: "Hockeyutstyr for nybegynnere", intro: "Start med komfortabelt utstyr og lær grunninnstillingene uten å jakte et perfekt oppsett.", body: "Kontroller først skøytepassform og køllelengde. Bruk forslag til flex og hulning som utgangspunkt, ikke regler. Be en trener eller fagbutikk om hjelp og gjør gradvise endringer etter utprøving." },
      da: { title: "Hockeyudstyr til begyndere", intro: "Begynd med behageligt udstyr, og lær grundindstillingerne uden at jagte et perfekt setup.", body: "Kontrollér først skøjternes pasform og stavens længde. Brug forslag til flex og sliberadius som udgangspunkt, ikke regler. Bed en træner eller fagbutik om hjælp, og ændr gradvist efter afprøvning." },
      fi: { title: "Jääkiekkovarusteet aloittelijalle", intro: "Aloita mukavista varusteista ja opettele perusasiat tavoittelematta täydellistä kokoonpanoa.", body: "Tarkista ensin luistinten istuvuus ja mailan pituus. Flex- ja teroitusehdotukset ovat lähtökohtia, eivät sääntöjä. Pyydä valmentajalta tai asiantuntevasta liikkeestä apua ja tee muutokset vähitellen kokeilun jälkeen." },
      de: { title: "Hockeyausrüstung für Anfänger", intro: "Beginne mit bequemer Ausrüstung und lerne die Grundlagen, ohne nach dem perfekten Setup zu suchen.", body: "Prüfe zuerst Schlittschuhpassform und Schlägerlänge. Flex- und Schliffvorschläge sind Ausgangspunkte, keine Regeln. Bitte Trainer oder Fachgeschäft um Hilfe und ändere nach dem Ausprobieren schrittweise." },
      fr: { title: "Équipement de hockey pour débutants", intro: "Commencez avec un équipement confortable et découvrez les réglages sans chercher une configuration parfaite.", body: "Vérifiez d’abord l’ajustement des patins et la longueur de la crosse. Les suggestions de flex et de creux sont des points de départ, pas des règles. Demandez conseil à un entraîneur ou à un magasin spécialisé et changez progressivement après essai." }
    }
  },
  {
    slug: "hockey-parents",
    links: ["youth-hockey-stick-sizing-guide", "stick-length-calculator", "flex-calculator", "skate-fit", "skate-care", "hockey-training-events"],
    languages: {
      en: { title: "Hockey equipment for parents", intro: "Help a young player find comfortable equipment that fits now, not only after a growth spurt.", body: "Check the stick in the player's stance before cutting and recheck fit as the child grows. Avoid buying a much longer stick to grow into: cutting changes its feel. A skate fitter can help assess space, support and comfort." },
      cs: { title: "Dětská hokejová výstroj: průvodce pro rodiče", description: "Pomozte mladému hráči vybrat pohodlnou hokejovou výstroj: délku a flex hokejky, dobře padnoucí brusle a péči o ně.", intro: "Pomozte mladému hráči vybrat pohodlnou výstroj, která mu dobře sedí už nyní, nejen až o něco povyroste.", body: "Před zkrácením zkontrolujte hokejku v hráčském postoji a s růstem dítěte délku znovu ověřujte. V mládežnickém hokeji, například v přípravce, se můžete poradit také s trenérem. Nekupujte výrazně delší hokejku s tím, že do ní dítě doroste: zkrácení změní to, jak hokejka při hře působí. Odborník na výběr bruslí pomůže posoudit prostor, oporu a pohodlí." },
      sv: { title: "Hockeyutrustning för föräldrar", intro: "Hjälp en ung spelare att hitta bekväm utrustning som passar nu, inte bara efter en växtspurt.", body: "Kontrollera klubban i spelarens ställning före kapning och prova passformen igen när barnet växer. Undvik en mycket för lång klubba att växa i: kapning ändrar känslan. En skridskoutprovare kan hjälpa till med utrymme, stöd och komfort." },
      no: { title: "Hockeyutstyr for foreldre", intro: "Hjelp en ung spiller å finne komfortabelt utstyr som passer nå, ikke bare etter en vekstspurt.", body: "Sjekk køllen i spillerens stilling før kapping, og kontroller passformen igjen etter hvert som barnet vokser. Unngå en altfor lang kølle å vokse i: kapping endrer følelsen. En skøytetilpasser kan vurdere plass, støtte og komfort." },
      da: { title: "Hockeyudstyr til forældre", intro: "Hjælp en ung spiller med at finde behageligt udstyr, der passer nu og ikke kun efter en vækstspurt.", body: "Kontrollér staven i spillerens stilling før afkortning, og tjek pasformen igen, når barnet vokser. Undgå en alt for lang stav at vokse i: afkortning ændrer følelsen. En skøjtetilpasser kan vurdere plads, støtte og komfort." },
      fi: { title: "Jääkiekkovarusteet vanhemmille", intro: "Auta nuorta pelaajaa löytämään mukavat varusteet, jotka sopivat nyt eivätkä vasta kasvupyrähdyksen jälkeen.", body: "Tarkista maila pelaajan asennossa ennen katkaisua ja arvioi sopivuus uudelleen lapsen kasvaessa. Vältä huomattavan pitkää kasvunvaramailaa: lyhentäminen muuttaa tuntumaa. Luistinsovittaja auttaa arvioimaan tilaa, tukea ja mukavuutta." },
      de: { title: "Hockeyausrüstung für Eltern", intro: "Hilf jungen Spielern, bequeme Ausrüstung zu finden, die jetzt passt und nicht erst nach dem Wachstumsschub.", body: "Prüfe den Schläger vor dem Kürzen in der Spielhaltung und kontrolliere die Passform beim Wachsen erneut. Vermeide einen viel zu langen Schläger zum Hineinwachsen: Kürzen verändert das Gefühl. Eine Fachperson kann Platz, Halt und Komfort der Schlittschuhe prüfen." },
      fr: { title: "Équipement de hockey pour les parents", intro: "Aidez un jeune joueur à trouver un équipement confortable qui lui va maintenant, pas seulement après sa croissance.", body: "Vérifiez la crosse dans la position du joueur avant de la couper et contrôlez régulièrement l’ajustement pendant la croissance. Évitez une crosse beaucoup trop longue : la coupe change ses sensations. Un spécialiste peut vérifier l’espace, le maintien et le confort des patins." }
    }
  },
  {
    slug: "advanced-hockey-players",
    links: ["flex-calculator", "stick-kick-point", "skate-profiling", "skate-sharpening-guide", "about-site"],
    languages: {
      en: { title: "Equipment for experienced players", intro: "Compare equipment changes with a repeatable process rather than chasing a single ideal specification.", body: "Record the current model, length, flex, steel, profile and hollow. Change one variable, repeat comparable drills over several sessions and note comfort, control and consistency alongside times. Manufacturer claims and individual preferences are not universal proof." },
      cs: { title: "Hokejová výstroj pro zkušené hráče", description: "Pro zkušené hráče: porovnávejte změny hokejky, broušení a profilu bruslí při opakovaných cvičeních a zaznamenejte výsledky.", intro: "Změny výstroje porovnávejte pomocí postupu, který můžete opakovat, místo hledání jediné ideální hodnoty.", body: "Zaznamenejte současný model, délku, flex, nože, profil a rádius žlábku. Změňte jednu proměnnou, během několika tréninků opakujte srovnatelná cvičení a vedle časů si poznamenejte i pohodlí, kontrolu a stálost výkonu. Tvrzení výrobců ani osobní preference nejsou univerzálním důkazem." },
      sv: { title: "Utrustning för erfarna spelare", intro: "Jämför utrustningsändringar med en upprepbar metod i stället för att jaga ett enda idealvärde.", body: "Anteckna aktuell modell, längd, flex, skena, profil och skålradie. Ändra en faktor, upprepa jämförbara övningar under flera pass och notera komfort, kontroll och jämnhet tillsammans med tider. Tillverkarpåståenden och personliga preferenser är inte universella bevis." },
      no: { title: "Utstyr for erfarne spillere", intro: "Sammenlign utstyrsendringer med en gjentakbar metode fremfor å jakte én ideell spesifikasjon.", body: "Noter modell, lengde, flex, skøytejern, profil og hulning. Endre én variabel, gjenta sammenlignbare øvelser over flere økter og noter komfort, kontroll og stabilitet sammen med tider. Produsentpåstander og personlige preferanser er ikke universelle bevis." },
      da: { title: "Udstyr til erfarne spillere", intro: "Sammenlign udstyrsændringer med en gentagelig metode frem for at jagte én ideel specifikation.", body: "Notér model, længde, flex, klinge, profil og sliberadius. Ændr én variabel, gentag sammenlignelige øvelser over flere træninger, og notér komfort, kontrol og stabilitet sammen med tider. Producentpåstande og personlige præferencer er ikke universelle beviser." },
      fi: { title: "Varusteet kokeneelle pelaajalle", intro: "Vertaa varustemuutoksia toistettavalla menetelmällä yhden ihanteellisen arvon etsimisen sijaan.", body: "Kirjaa nykyinen malli, pituus, flex, terä, profiili ja teroitusura. Muuta yhtä tekijää, toista vertailukelpoisia harjoitteita usealla kerralla ja kirjaa aikojen lisäksi mukavuus, hallinta ja tasaisuus. Valmistajan väitteet ja henkilökohtaiset mieltymykset eivät ole yleispätevää näyttöä." },
      de: { title: "Ausrüstung für erfahrene Spieler", intro: "Vergleiche Änderungen mit einer wiederholbaren Methode, statt einen einzigen Idealwert zu suchen.", body: "Notiere Modell, Länge, Flex, Kufe, Profil und Hohlschliff. Ändere eine Variable, wiederhole vergleichbare Übungen über mehrere Einheiten und notiere neben Zeiten auch Komfort, Kontrolle und Konstanz. Herstellerangaben und persönliche Vorlieben sind kein allgemeingültiger Beweis." },
      fr: { title: "Équipement pour joueurs expérimentés", intro: "Comparez les changements avec une méthode reproductible plutôt que de chercher une caractéristique idéale.", body: "Notez modèle, longueur, flex, lame, profil et creux. Changez une variable, répétez des exercices comparables sur plusieurs séances et notez confort, contrôle et régularité en plus des temps. Les affirmations des fabricants et les préférences individuelles ne sont pas des preuves universelles." }
    }
  },
  {
    slug: "stick-blade-patterns",
    links: ["stick-guides", "klubbor", "stick-length-calculator"],
    languages: {
      en: { title: "Hockey stick blade patterns", intro: "Blade curve, face angle, toe shape and lie affect how a stick meets the ice and handles the puck.", body: "A more open face can make lifting the puck feel easier, while curve and toe shape change the contact surface. Lie describes the shaft-to-blade angle and interacts with stance and length. Pattern names vary by manufacturer: compare the actual shape and try it before changing several things at once." },
      cs: { title: "Zahnutí čepele hokejky", intro: "Zahnutí, otevření a tvar špičky čepele i úhel lie ovlivňují kontakt hokejky s ledem a práci s pukem.", body: "Otevřenější čepel může usnadnit zvednutí puku, zatímco zahnutí a tvar špičky mění kontaktní plochu. Lie označuje úhel mezi shaftem a čepelí a souvisí s postojem i délkou hokejky. Označení zahnutí se mezi výrobci liší: porovnejte skutečný tvar a vyzkoušejte ho, než změníte několik věcí najednou." },
      sv: { title: "Hockeyklubbans blad och bladmönster", intro: "Bladets kurva, öppenhet, tåform och lie påverkar hur klubban möter isen och hanterar pucken.", body: "Ett öppnare blad kan göra det lättare att lyfta pucken, medan kurva och tåform ändrar kontaktytan. Lie beskriver vinkeln mellan skaft och blad och samverkar med ställning och längd. Mönsternamn varierar mellan tillverkare: jämför den faktiska formen och testa innan du ändrar flera saker samtidigt." },
      no: { title: "Bladmønster på hockeykøller", intro: "Bladets kurve, åpenhet, tåform og lie påvirker hvordan køllen møter isen og håndterer pucken.", body: "Et åpnere blad kan gjøre det lettere å løfte pucken, mens kurve og tåform endrer kontaktflaten. Lie beskriver vinkelen mellom skaft og blad og virker sammen med stilling og lengde. Mønsternavn varierer mellom produsenter: sammenlign faktisk form og prøv før du endrer flere ting samtidig." },
      da: { title: "Bladkurver på hockeystave", intro: "Bladets kurve, åbenhed, tåform og lie påvirker kontakten med isen og pucken.", body: "Et mere åbent blad kan gøre det lettere at løfte pucken, mens kurve og tåform ændrer kontaktfladen. Lie beskriver vinklen mellem skaft og blad og spiller sammen med stilling og længde. Mønsternavne varierer mellem producenter: sammenlign den faktiske form, og prøv den før flere ændringer på én gang." },
      fi: { title: "Jääkiekkomailan lapakuviot", intro: "Lavan käyryys, avoimuus, kärjen muoto ja lie vaikuttavat jääkosketukseen ja kiekon käsittelyyn.", body: "Avoimempi lapa voi helpottaa kiekon nostamista, kun taas käyryys ja kärjen muoto muuttavat kosketuspintaa. Lie kuvaa varren ja lavan välistä kulmaa ja liittyy peliasentoon ja pituuteen. Kuvioiden nimet vaihtelevat valmistajittain: vertaa todellista muotoa ja kokeile ennen usean asian muuttamista." },
      de: { title: "Blattkurven beim Hockeyschläger", intro: "Kurve, Öffnung, Zehenform und Lie beeinflussen Eiskontakt und Puckführung.", body: "Ein offeneres Blatt kann das Anheben des Pucks erleichtern; Kurve und Zehenform verändern die Kontaktfläche. Der Lie beschreibt den Winkel zwischen Schaft und Blatt und hängt mit Haltung und Länge zusammen. Bezeichnungen unterscheiden sich zwischen Herstellern: Vergleiche die Form und probiere sie aus, bevor du mehrere Dinge zugleich änderst." },
      fr: { title: "Courbes de palette de crosse", intro: "La courbe, l’ouverture, la forme de la pointe et le lie influencent le contact avec la glace et le palet.", body: "Une palette plus ouverte peut faciliter le lever du palet ; la courbe et la pointe modifient la surface de contact. Le lie décrit l’angle entre le manche et la palette et dépend aussi de la posture et de la longueur. Les noms varient selon les fabricants : comparez la forme réelle et essayez-la avant plusieurs changements simultanés." }
    }
  },
  {
    slug: "stick-kick-point",
    links: ["stick-guides", "flex-calculator", "klubbor"],
    languages: {
      en: { title: "Hockey stick kick point", intro: "Kick point describes the region a manufacturer associates with how a shaft bends during a shot.", body: "Low, mid and hybrid labels describe different construction approaches, but there is no universal test behind every label. Shooting technique, loading and stick length also matter. Compare sticks with similar flex and length when possible; a kick-point label alone cannot guarantee a faster shot." },
      cs: { title: "Bod ohybu hokejky", description: "Co znamená bod ohybu hokejky? Porovnejte nízký, střední a hybridní bod a zohledněte flex, délku a techniku střelby.", intro: "Bod ohybu označuje oblast, kterou výrobce spojuje s ohybem shaftu při střele.", body: "Označení nízký, střední a hybridní bod ohybu popisují různé konstrukční přístupy, ale nezakládají se vždy na jednotné zkoušce. Důležitá je také technika střelby, zatížení a délka hokejky. Pokud možno porovnávejte hokejky s podobným flexem a délkou; samotné označení bodu ohybu rychlejší střelu nezaručuje." },
      sv: { title: "Hockeyklubbans kick point", intro: "Kick point beskriver det område som en tillverkare kopplar till hur skaftet böjs under ett skott.", body: "Låg, mellan och hybrid beskriver olika konstruktionsidéer, men alla märkningar bygger inte på ett gemensamt test. Skotteknik, belastning och klubblängd spelar också roll. Jämför om möjligt klubbor med liknande flex och längd; kick point ensam garanterar inte ett snabbare skott." },
      no: { title: "Hockeykøllens kick point", intro: "Kick point beskriver området en produsent knytter til hvordan skaftet bøyes under et skudd.", body: "Lav, middels og hybrid beskriver ulike konstruksjoner, men merkene bygger ikke nødvendigvis på en felles test. Skuddteknikk, belastning og køllelengde betyr også noe. Sammenlign om mulig køller med lik flex og lengde; kick point alene garanterer ikke et raskere skudd." },
      da: { title: "Hockeystavens kick point", intro: "Kick point beskriver det område, en producent forbinder med skaftets bøjning under et skud.", body: "Lav, mellem og hybrid beskriver forskellige konstruktioner, men betegnelserne bygger ikke nødvendigvis på en fælles test. Skudteknik, belastning og stavlængde har også betydning. Sammenlign om muligt stave med lignende flex og længde; kick point alene garanterer ikke et hurtigere skud." },
      fi: { title: "Jääkiekkomailan kick point", intro: "Kick point tarkoittaa aluetta, jonka valmistaja yhdistää varren taipumiseen laukauksessa.", body: "Matala, keski ja hybridi kuvaavat eri rakenteita, mutta nimityksille ei välttämättä ole yhteistä testiä. Myös laukaisutekniikka, kuormitus ja mailan pituus vaikuttavat. Vertaa mahdollisuuksien mukaan saman flexin ja pituuden mailoja; kick point ei yksin takaa nopeampaa laukausta." },
      de: { title: "Kickpoint beim Hockeyschläger", intro: "Der Kickpoint bezeichnet den Bereich, den ein Hersteller mit der Schaftbiegung beim Schuss verbindet.", body: "Niedrig, mittel und hybrid beschreiben unterschiedliche Bauweisen, beruhen aber nicht unbedingt auf einem einheitlichen Test. Schusstechnik, Belastung und Länge spielen ebenfalls eine Rolle. Vergleiche möglichst Schläger mit ähnlichem Flex und gleicher Länge; der Kickpoint allein garantiert keinen schnelleren Schuss." },
      fr: { title: "Point de flexion d’une crosse", intro: "Le kick point désigne la zone qu’un fabricant associe à la flexion du manche pendant un tir.", body: "Bas, milieu et hybride décrivent différentes constructions, sans test universel commun à toutes les étiquettes. La technique, la charge et la longueur comptent aussi. Comparez si possible des crosses de flex et de longueur proches : le kick point seul ne garantit pas un tir plus rapide." }
    }
  },
  {
    slug: "stick-grip",
    links: ["stick-guides", "klubbor", "stick-length-calculator"],
    languages: {
      en: { title: "Hockey stick grip and tape", intro: "Shaft finish and tape affect how the stick feels in your gloves and hands.", body: "A textured grip may resist slipping; a smoother shaft can let the lower hand move more freely. Tape thickness and the top knob are personal choices. Try small changes with gloves on, avoid covering manufacturer markings you need, and replace worn tape when it affects control." },
      cs: { title: "Grip a omotávka hokejky", description: "Zjistěte, jak grip, páska a horní zakončení hokejky ovlivňují držení v rukavicích a kdy vyměnit opotřebenou omotávku.", intro: "Povrch shaftu a páska ovlivňují, jak se hokejka drží v rukavicích.", body: "Strukturovaný grip může omezit prokluzování; po hladším shaftu se zase spodní ruka může pohybovat volněji. Tloušťka omotávky a tvar horního zakončení jsou věcí osobních preferencí. Drobné změny zkoušejte v rukavicích, nezakrývejte potřebné údaje výrobce a opotřebenou pásku vyměňte, pokud zhoršuje kontrolu." },
      sv: { title: "Grepp och tejp på hockeyklubban", intro: "Skaftets yta och tejp påverkar hur klubban känns i handskarna.", body: "En greppyta kan motverka att handen glider medan ett slätare skaft kan låta underhanden röra sig friare. Tejpens tjocklek och knoppens form är personliga val. Prova små ändringar med handskar, undvik att täcka märkningar du behöver och byt sliten tejp när den påverkar kontrollen." },
      no: { title: "Grep og tape på hockeykøllen", intro: "Skaftets overflate og tape påvirker hvordan køllen føles i hanskene.", body: "En gripeflate kan hindre at hånden sklir, mens et glattere skaft kan la nederste hånd bevege seg friere. Tapetykkelse og toppknott er personlige valg. Prøv små endringer med hansker, unngå å dekke merking du trenger, og bytt slitt tape når den påvirker kontrollen." },
      da: { title: "Greb og tape på hockeystaven", intro: "Skaftets overflade og tape påvirker, hvordan staven føles i handskerne.", body: "En gribende overflade kan modvirke, at hånden glider, mens et glattere skaft kan lade den nederste hånd bevæge sig friere. Tapetykkelse og knop er personlige valg. Prøv små ændringer med handsker, undgå at dække vigtige mærkninger, og udskift slidt tape, når den påvirker kontrollen." },
      fi: { title: "Jääkiekkomailan grippi ja teippaus", intro: "Varren pinta ja teippi vaikuttavat mailan tuntumaan hanskoissa.", body: "Karhea grip-pinta voi vähentää käden liukumista, kun taas sileämpi varsi voi helpottaa alakäden liikettä. Teipin paksuus ja päädyn nuppi ovat henkilökohtaisia valintoja. Kokeile pieniä muutoksia hanskat kädessä, älä peitä tarvittavia merkintöjä ja vaihda kulunut teippi, kun se haittaa hallintaa." },
      de: { title: "Grip und Tape am Hockeyschläger", intro: "Schaftoberfläche und Tape beeinflussen das Gefühl des Schlägers in den Handschuhen.", body: "Eine griffige Oberfläche kann Verrutschen verhindern; ein glatter Schaft lässt die untere Hand möglicherweise leichter gleiten. Tapedicke und Knauf sind persönliche Entscheidungen. Probiere kleine Änderungen mit Handschuhen, verdecke keine benötigten Markierungen und erneuere abgenutztes Tape, wenn es die Kontrolle beeinträchtigt." },
      fr: { title: "Grip et ruban de crosse", intro: "La finition du manche et le ruban influencent les sensations de la crosse dans les gants.", body: "Une surface adhérente peut limiter le glissement, tandis qu’un manche lisse peut faciliter le mouvement de la main inférieure. L’épaisseur du ruban et le pommeau relèvent des préférences. Essayez de petits changements avec les gants, gardez les marquages utiles visibles et remplacez le ruban usé s’il gêne le contrôle." }
    }
  },
  {
    slug: "skate-fit",
    links: ["skate-guides", "skate-sharpening-guide", "hockey-parents"],
    languages: {
      en: { title: "Hockey skate fit", intro: "A comfortable, supportive skate fit is a starting point for control and confidence.", body: "Try skates with the socks you skate in, lace them properly and check heel hold, toe space and pressure while standing and bending your knees. Fit differs by model and foot shape; shoe size alone is not enough. Persistent pain, numbness or pressure warrants help from a qualified fitter." },
      cs: { title: "Jak mají sedět hokejové brusle", description: "Zjistěte, jak mají sedět hokejové brusle: zkontrolujte patu, prostor pro prsty a tlak vestoje i při pokrčení kolen.", intro: "Pohodlné brusle s dobrou oporou jsou základem kontroly a jistoty při bruslení.", body: "Brusle zkoušejte v ponožkách, ve kterých bruslíte, řádně je zašněrujte a ve stoje i při pokrčení kolen zkontrolujte držení paty, prostor pro prsty a tlak. Různé modely sedí různým tvarům chodidla; samotná velikost bot nestačí. Při přetrvávající bolesti, znecitlivění nebo tlaku požádejte o pomoc odborníka na výběr bruslí." },
      sv: { title: "Hockeyskridskors passform", intro: "En bekväm skridsko med bra stöd är en utgångspunkt för kontroll och trygghet.", body: "Prova med strumporna du åker i, snöra ordentligt och kontrollera hälgrepp, tåutrymme och tryck både stående och med böjda knän. Passformen varierar med modell och fotform; skostorlek räcker inte ensam. Be en kunnig utprovare om hjälp vid ihållande smärta, domningar eller tryck." },
      no: { title: "Passform på hockeyskøyter", intro: "En komfortabel skøyte med god støtte er et utgangspunkt for kontroll og trygghet.", body: "Prøv med sokkene du går på skøyter med, snør godt og sjekk hælgrep, tåplass og trykk stående og med bøyde knær. Passform varierer med modell og fotform; skostørrelse alene er ikke nok. Be en kvalifisert tilpasser om hjelp ved vedvarende smerte, nummenhet eller trykk." },
      da: { title: "Hockeyskøjters pasform", intro: "En behagelig skøjte med god støtte er et udgangspunkt for kontrol og tryghed.", body: "Prøv med de sokker, du står på skøjter i, snør ordentligt, og kontrollér hælgreb, tåplads og tryk både stående og med bøjede knæ. Pasformen varierer med model og fodform; skostørrelse alene er ikke nok. Bed en kvalificeret tilpasser om hjælp ved vedvarende smerter, følelsesløshed eller tryk." },
      fi: { title: "Jääkiekkoluistimen istuvuus", intro: "Mukava ja tukeva luistin on lähtökohta hallinnalle ja varmuudelle.", body: "Sovita luistimia käyttämiesi sukkien kanssa, sido ne kunnolla ja tarkista kantapään pito, varvastila ja paine sekä seisten että polvet koukussa. Istuvuus vaihtelee mallin ja jalan muodon mukaan; kengännumero ei yksin riitä. Pyydä sovittajalta apua jatkuvaan kipuun, puutumiseen tai paineeseen." },
      de: { title: "Passform von Eishockeyschlittschuhen", intro: "Ein bequemer, stützender Schlittschuh ist ein Ausgangspunkt für Kontrolle und Sicherheit.", body: "Probiere Schlittschuhe mit den Socken, die du beim Eislaufen trägst, schnüre sie richtig und prüfe Fersenhalt, Zehenraum und Druck im Stehen und mit gebeugten Knien. Die Passform hängt von Modell und Fußform ab; die Schuhgröße allein reicht nicht. Bei anhaltenden Schmerzen, Taubheit oder Druck hilft eine qualifizierte Anpassung." },
      fr: { title: "Ajustement des patins de hockey", intro: "Un patin confortable et offrant du maintien constitue un point de départ pour le contrôle et la confiance.", body: "Essayez les patins avec les chaussettes que vous portez pour patiner, lacez-les correctement et vérifiez le maintien du talon, l’espace pour les orteils et les points de pression debout puis genoux fléchis. La pointure seule ne suffit pas : les modèles et les pieds diffèrent. En cas de douleur, d’engourdissement ou de pression persistante, consultez un spécialiste de l’ajustement." }
    }
  },
  {
    slug: "skate-steel",
    links: ["skate-guides", "skate-profiling", "skate-sharpening-guide", "skate-care"],
    languages: {
      en: { title: "Hockey skate steel and runners", intro: "The runner is the steel blade fitted to the skate holder; fit and compatibility depend on the holder and size.", body: "Replacement systems differ, so check the exact holder and runner specifications before buying. Steel height, wear, profile and sharpening affect the setup; a new runner may need profiling or sharpening. Ask a shop to inspect damaged steel and confirm the intended profile and hollow." },
      cs: { title: "Nože hokejových bruslí", description: "Zjistěte, jak vybrat kompatibilní nože hokejových bruslí a jak jejich výška, profil, broušení a opotřebení ovlivňují použití.", intro: "Nůž je ocelová část upevněná v držáku brusle; jeho usazení a kompatibilita závisí na držáku a velikosti.", body: "Systémy výměny se liší, proto před nákupem ověřte přesné parametry držáku a nože. Nastavení ovlivňuje výška a opotřebení nože, jeho profil i nabroušení; nový nůž může vyžadovat profilaci nebo nabroušení. Poškozený nůž nechte zkontrolovat v odborné prodejně a potvrďte požadovaný profil a rádius žlábku." },
      sv: { title: "Skenor till hockeyskridskor", intro: "Skenan är stålet som sitter i skridskons hållare; passform och kompatibilitet beror på hållare och storlek.", body: "Bytesystem skiljer sig åt, så kontrollera exakt hållare och skenspecifikation före köp. Skenhöjd, slitage, profil och slipning påverkar uppsättningen; en ny skena kan behöva profileras eller slipas. Låt en verkstad kontrollera skadat stål och bekräfta önskad profil och skålradie." },
      no: { title: "Skøytejern til hockeyskøyter", intro: "Skøytejernet er stålet i holderen; passform og kompatibilitet avhenger av holder og størrelse.", body: "Byttesystemene varierer, så sjekk nøyaktig holder og spesifikasjon før kjøp. Jernhøyde, slitasje, profil og sliping påvirker oppsettet; et nytt jern kan trenge profilering eller sliping. Be et verksted inspisere skadet stål og bekrefte ønsket profil og hulning." },
      da: { title: "Klinger til hockeyskøjter", intro: "Klingen er stålet i skøjtens holder; pasform og kompatibilitet afhænger af holder og størrelse.", body: "Udskiftningssystemer varierer, så kontrollér den præcise holder og klingespecifikation før køb. Klingehøjde, slid, profil og slibning påvirker opsætningen; en ny klinge kan kræve profilering eller slibning. Bed et værksted kontrollere beskadiget stål og bekræfte ønsket profil og sliberadius." },
      fi: { title: "Jääkiekkoluistinten terät", intro: "Terä on luistimen pidikkeeseen kiinnitetty teräsosa; yhteensopivuus riippuu pidikkeestä ja koosta.", body: "Vaihtojärjestelmät eroavat toisistaan, joten tarkista tarkka pidike ja terän tiedot ennen ostoa. Terän korkeus, kuluminen, profiili ja teroitus vaikuttavat kokonaisuuteen; uusi terä voi tarvita profiloinnin tai teroituksen. Pyydä huoltoa tarkistamaan vaurioitunut terä ja varmistamaan haluttu profiili ja ura." },
      de: { title: "Kufen für Hockeyschlittschuhe", intro: "Die Kufe ist der Stahl im Halter des Schlittschuhs; die Kompatibilität hängt von Halter und Größe ab.", body: "Wechselsysteme unterscheiden sich. Prüfe daher vor dem Kauf den genauen Halter und die Kufenspezifikation. Kufenhöhe, Verschleiß, Profil und Schliff beeinflussen das Setup; eine neue Kufe benötigt möglicherweise Profilierung oder Schliff. Lass beschädigten Stahl prüfen und bestätige Profil und Hohlschliff mit der Werkstatt." },
      fr: { title: "Lames de patins de hockey", intro: "La lame en acier se fixe dans le porte-lame ; sa compatibilité dépend du support et de sa taille.", body: "Les systèmes de remplacement diffèrent : vérifiez le support et les caractéristiques exactes avant l’achat. Hauteur, usure, profil et affûtage influencent l’ensemble ; une lame neuve peut nécessiter un profilage ou un affûtage. Faites contrôler une lame endommagée et confirmez le profil et le creux souhaités avec l’atelier." }
    }
  },
  require("./skate-care-page.js"),
  {
    slug: "player-equipment",
    sectionsFrom: "hockey-equipment",
    sectionIds: [
      "base-layer-and-pelvic-protection",
      "shin-guards",
      "hockey-socks",
      "hockey-pants",
      "shoulder-and-chest-pads",
      "elbow-pads",
      "jersey",
      "helmet-and-face-protection",
      "neck-guard",
      "gloves",
      "mouthguard"
    ],
    links: ["hockey-beginners", "hockey-parents", "stick-guides", "skate-guides"],
    languages: {
      en: { title: "Player equipment", seoTitle: "Hockey Player Equipment for Skaters", description: "Guide to hockey equipment for skaters: base layers, pelvic protection, shin guards, pants, shoulder and elbow pads, gloves and helmet.", contentsTitle: "Equipment sections", intro: "Choose and fit protective equipment for the complete skating role, from the base layer to helmet and face protection.", body: "Test the full set in a skating stance and make sure every piece stays in place while you bend, reach, turn and stop. Sticks and skates have their own detailed guides." },
      sv: { title: "Utespelares utrustning", seoTitle: "Hockeyutrustning för utespelare", description: "Guide till skydd för utespelare: underställ, suspensoar, benskydd, byxor, axel- och armbågsskydd, handskar och hjälm.", contentsTitle: "Utrustningsavsnitt", intro: "Välj och prova skydd för hela skridskoåkningen, från underställ till hjälm och ansiktsskydd.", body: "Prova hela utrustningen i en skridskställning och kontrollera att allt ligger kvar när du böjer dig, sträcker dig, vrider dig och stannar. Klubbor och skridskor har egna guider." },
      no: { title: "Utespillerens utstyr", seoTitle: "Hockeyutstyr for utespillere", description: "Guide til utstyr for utespillere: undertøy, susp, leggskinn, bukser, skulder- og albuebeskyttelse, hansker og hjelm.", contentsTitle: "Utstyrsseksjoner", intro: "Velg og tilpass beskyttelse for hele spillet, fra undertøy til hjelm og ansiktsbeskyttelse.", body: "Prøv hele settet i skøytestilling og sjekk at alt sitter når du bøyer, rekker, snur og stopper. Køller og skøyter har egne detaljerte guider." },
      da: { title: "Markspillerens udstyr", seoTitle: "Hockeyudstyr til markspillere", description: "Guide til markspillernes udstyr: undertøj, skridtbeskytter, benskinner, bukser, skulder- og albuebeskyttere, handsker og hjelm.", contentsTitle: "Udstyrsafsnit", intro: "Vælg og afprøv beskyttelse til hele skøjtepositionen, fra undertøj til hjelm og ansigtsbeskyttelse.", body: "Prøv hele sættet i skøjtestilling, og kontrollér at hver del bliver på plads, når du bøjer dig, når frem, drejer og stopper. Stave og skøjter har separate guider." },
      fi: { title: "Kenttäpelaajan varusteet", seoTitle: "Jääkiekkovarusteet kenttäpelaajille", description: "Opas kenttäpelaajan varusteisiin: alusasu, alasuojat, säärisuojat, housut, olka- ja kyynärsuojat, hanskat ja kypärä.", contentsTitle: "Varusteosiot", intro: "Valitse ja sovita kenttäpelaajan suojat kokonaisuudeksi alusasusta kypärään ja kasvosuojaan.", body: "Kokeile koko varusteryhmää luisteluasennossa ja varmista, että jokainen suoja pysyy paikallaan kumartuessa, ojentuessa, kääntyessä ja pysähtyessä. Mailoille ja luistimille on omat oppaat." },
      de: { title: "Ausrüstung für Feldspieler", seoTitle: "Hockeyausrüstung für Feldspieler", description: "Ratgeber für Feldspielerausrüstung: Unterwäsche, Tiefschutz, Schienbeinschoner, Hose, Schulter- und Ellbogenschutz, Handschuhe und Helm.", contentsTitle: "Ausrüstungsbereiche", intro: "Wähle und prüfe die Schutzausrüstung als zusammenhängendes System — von Unterwäsche bis Helm und Gesichtsschutz.", body: "Teste das gesamte Set in der Schlittschuhhaltung und prüfe, ob jeder Teil beim Beugen, Greifen, Drehen und Stoppen an Ort und Stelle bleibt. Schläger und Schlittschuhe werden separat behandelt." },
      fr: { title: "Équipement du joueur de champ", seoTitle: "Équipement de hockey pour joueurs de champ", description: "Guide des protections des joueurs de champ : sous-vêtement, coquille, jambières, culotte, épaulières, coudières, gants et casque.", contentsTitle: "Rubriques équipement", intro: "Choisissez et ajustez les protections comme un ensemble complet, du sous-vêtement au casque et à la protection faciale.", body: "Essayez l’ensemble en position de patinage et vérifiez que chaque pièce reste en place lorsque vous vous penchez, vous étendez, tournez et stoppez. Crosses et patins ont leurs propres guides." },
      cs: { title: "Výstroj hráče v poli", seoTitle: "Hokejová výstroj pro hráče v poli", description: "Průvodce výstrojí hráče v poli: spodní vrstva, suspenzor, holeně, kalhoty, ramenní a loketní chrániče, rukavice a helma.", contentsTitle: "Části výstroje", intro: "Vyberte a vyzkoušejte kompletní soustavu chráničů od spodní vrstvy až po helmu a ochranu obličeje.", body: "Vyzkoušejte výstroj společně v bruslařském postoji a ověřte, že vše drží při předklonu, natažení, zatočení i zastavení. Hokejce a brusle mají samostatné průvodce." }
    }
  },
  {
    slug: "goalie-equipment",
    sectionsFrom: "hockey-equipment",
    sectionIds: [
      "base-layer-and-pelvic-protection",
      "goalkeeper-equipment",
      "goalkeeper-mask",
      "goalkeeper-chest-and-arm-protector",
      "goalkeeper-pants",
      "goalkeeper-leg-pads",
      "goalkeeper-blocker",
      "goalkeeper-catching-glove"
    ],
    links: ["hockey-beginners", "hockey-parents", "advanced-hockey-players", "skate-guides", "goalie-skates"],
    languages: {
      en: { title: "Goalie equipment", seoTitle: "Hockey Goalie Equipment and Fit", description: "Guide to hockey goalie equipment: mask, chest and arm protector, pants, leg pads, blocker and catching glove.", contentsTitle: "Goalie equipment", intro: "Fit a goalie's specialist protection around stance, butterfly movement, stick position and recovery.", body: "Goalie gear should move as one system while protecting gaps. Try it through butterfly, shuffle, edge and paddle movements, then check straps and coverage with a coach or qualified fitter." },
      sv: { title: "Målvaktsutrustning", seoTitle: "Hockeymålvaktsutrustning och passform", description: "Guide till målvaktsutrustning: mask, bröst- och armskydd, byxor, benskydd, blocker och catcher.", contentsTitle: "Målvaktsutrustning", intro: "Prova målvaktens specialutrustning i ställning, butterfly, shuffle, kanter och återgång.", body: "Utrustningen ska röra sig som ett system utan att lämna oskyddade glipor. Testa skenor, knäböj, sidförflyttning och uppresning och låt en tränare eller kunnig montör kontrollera remmar och täckning." },
      no: { title: "Målvaktens utstyr", seoTitle: "Hockeymålvaktutstyr og passform", description: "Guide til målvaktutstyr: maske, bryst- og armbeskyttelse, bukse, leggskinn, blocker og fle hand.", contentsTitle: "Målvaktutstyr", intro: "Tilpass målvaktens spesialbeskyttelse til stående, butterfly, shuffle, kantbevegelser og retur.", body: "Utstyret skal bevege seg som ett system uten ubeskyttede hull. Test butterfly, sidebevegelser og oppreisning, og få en trener eller kvalifisert tilpasser til å kontrollere stropp og dekning." },
      da: { title: "Målmandens udstyr", seoTitle: "Hockeymålmandens udstyr og pasform", description: "Guide til målmandsudstyr: maske, bryst- og armbeskyttelse, bukser, benskinner, blocker og handske.", contentsTitle: "Målmandens udstyr", intro: "Tilpas målmandens specialudstyr til stance, butterfly, shuffle, kantbevægelser og returskridt.", body: "Udstyret skal bevæge sig som ét system uden ubeskyttede huller. Afprøv butterfly, sidetrin og oprejning, og lad en træner eller kvalificeret tilpasser kontrollere remme og dækning." },
      fi: { title: "Maalivahdin varusteet", seoTitle: "Jääkiekkomaalivahdin varusteet ja istuvuus", description: "Opas maalivahdin varusteisiin: maski, rinta- ja käsisuojat, housut, säärisuojat, blocker ja räpylä.", contentsTitle: "Maalivahdin varusteet", intro: "Sovita maalivahdin erikoissuojaus perusasentoon, butterfly-liikkeisiin, siirtoihin ja paluureaktioihin.", body: "Varusteiden tulee toimia yhtenä kokonaisuutena ilman suojaamattomia aukkoja. Kokeile butterfly-, liuku- ja reunaliikkeitä sekä ylösnousua; trener tai sovittaja voi tarkistaa hihnat ja peittävyyden." },
      de: { title: "Ausrüstung für Torhüter", seoTitle: "Eishockey-Torhüterausrüstung und Passform", description: "Ratgeber für Torhüterausrüstung: Maske, Brust- und Armschutz, Hose, Beinschienen, Blocker und Fanghand.", contentsTitle: "Torhüterausrüstung", intro: "Passe die Torwartausrüstung auf Grundstellung, Butterfly, Slides, Kantenbewegung und Aufrichtung an.", body: "Die Ausrüstung muss sich als System bewegen und keine ungeschützten Lücken öffnen. Teste Butterfly, Seitwärtsbewegungen und Aufrichten und lasse Riemen sowie Abdeckung von Trainer oder Fachperson prüfen." },
      fr: { title: "Équipement du gardien", seoTitle: "Équipement et ajustement du gardien de hockey", description: "Guide de l’équipement du gardien : masque, plastron, pantalon, jambières, blocker et gant attrapeur.", contentsTitle: "Équipement du gardien", intro: "Ajustez les protections du gardien à sa position, au butterfly, aux déplacements latéraux, aux patins et aux remontées.", body: "L’équipement doit fonctionner comme un ensemble sans laisser de zone découverte. Testez butterfly, déplacements, arrêts et redressements, puis faites vérifier sangles et couverture." },
      cs: { title: "Výstroj brankáře", seoTitle: "Hokejová výstroj brankáře a správné padnutí", description: "Průvodce výstrojí brankáře: maska, chrániče hrudi a paží, kalhoty, betony, blocker a lapačka.", contentsTitle: "Brankářská výstroj", intro: "Přizpůsobte výstroj brankáře základnímu postoji, butterfly pohybu, posunům, hranám bruslí i vstávání.", body: "Výstroj má fungovat jako jeden systém bez nechráněných mezer. Vyzkoušejte butterfly, posuny, zastavení i vstávání a požádejte trenéra nebo odborného montéra, aby ověřil pásky a krytí těla." }
    }
  },
  {
    slug: "hockey-equipment",
    links: ["player-equipment", "goalie-equipment"],
    sectionIds: ["certifications-and-local-rules", "disclaimer"],
    roleCards: [
      {
        slug: "player-equipment",
        icon: "P",
        languages: {
          en: { title: "Player equipment", intro: "Protective gear for skaters: base layers, shin guards, pants, shoulder protection, gloves and helmet.", link: "Explore player equipment" },
          sv: { title: "Utespelares utrustning", intro: "Skydd för utespelare: underställ, benskydd, byxor, axelskydd, handskar och hjälm.", link: "Utforska utespelares utrustning" },
          no: { title: "Utespillerens utstyr", intro: "Beskyttelse for utespillere: undertøy, leggskinn, bukser, skulderbeskyttelse, hansker og hjelm.", link: "Utforsk utespillerutstyr" },
          da: { title: "Markspillerens udstyr", intro: "Beskyttelse til markspillere: undertøj, benskinner, bukser, skulderbeskyttelse, handsker og hjelm.", link: "Udforsk markspillerudstyr" },
          fi: { title: "Kenttäpelaajan varusteet", intro: "Kenttäpelaajan suojaus: alusasu, säärisuojat, housut, olkasuoja, hanskat ja kypärä.", link: "Tutustu kenttäpelaajan varusteisiin" },
          de: { title: "Ausrüstung für Feldspieler", intro: "Schutz für Feldspieler: Unterwäsche, Schienbeinschoner, Hose, Schulterschutz, Handschuhe und Helm.", link: "Ausrüstung für Feldspieler ansehen" },
          fr: { title: "Équipement du joueur de champ", intro: "Protections pour les joueurs de champ : sous-vêtement, jambières, culotte, épaulières, gants et casque.", link: "Voir l’équipement du joueur" },
          cs: { title: "Výstroj hráče v poli", intro: "Chrániče pro hráče v poli: spodní vrstva, holeně, kalhoty, ramena, rukavice a helma.", link: "Prohlédnout výstroj hráče" }
        }
      },
      {
        slug: "goalie-equipment",
        icon: "G",
        languages: {
          en: { title: "Goalie equipment", intro: "Specialist gear for goalkeepers: mask, chest and arm protector, pants, leg pads, blocker and catching glove.", link: "Explore goalie equipment" },
          sv: { title: "Målvaktsutrustning", intro: "Specialutrustning för målvakter: mask, bryst- och armbeskydd, byxor, benskydd, blocker och catcher.", link: "Utforska målvaktsutrustning" },
          no: { title: "Målvaktens utstyr", intro: "Spesialutstyr for målvakter: maske, bryst- og armbeskyttelse, bukse, leggskinn, blocker og fle hand.", link: "Utforsk målvaktutstyr" },
          da: { title: "Målmandens udstyr", intro: "Specialudstyr til målmænd: maske, bryst- og armbeskyttelse, bukser, benskinner, blocker og handske.", link: "Udforsk målmandens udstyr" },
          fi: { title: "Maalivahdin varusteet", intro: "Maalivahdin erikoisvarusteet: maski, rinta- ja käsisuojat, housut, säärisuojat, blocker ja räpylä.", link: "Tutustu maalivahdin varusteisiin" },
          de: { title: "Ausrüstung für Torhüter", intro: "Spezialausrüstung für Torhüter: Maske, Brust- und Armschutz, Hose, Beinschienen, Blocker und Fanghand.", link: "Ausrüstung für Torhüter ansehen" },
          fr: { title: "Équipement du gardien", intro: "Matériel spécialisé du gardien : masque, plastron, pantalon, jambières, blocker et gant attrapeur.", link: "Voir l’équipement du gardien" },
          cs: { title: "Výstroj brankáře", intro: "Speciální výstroj brankáře: maska, chrániče hrudi a paží, kalhoty, betony, blocker a lapačka.", link: "Prohlédnout výstroj brankáře" }
        }
      }
    ],
    sections: [
      {
        "id": "base-layer-and-pelvic-protection",
        "heading": {
          "en": "Base layer and pelvic protection",
          "sv": "Underställ och suspensoar",
          "no": "Undertøy og susp",
          "da": "Undertøj og skridtbeskytter",
          "fi": "Alusasu ja alasuojat",
          "de": "Unterwäsche und Tiefschutz",
          "fr": "Sous-vêtement et coquille",
          "cs": "Spodní vrstva a suspenzor"
        },
        "text": {
          "en": "Think of the base layer as the first part of the fit, not just something to keep warm. Choose breathable, close-fitting clothing that does not bunch under pads; long underwear, compression shorts or a hockey girdle can all work.\n\nWear a hockey pelvic protector every time you play: a jockstrap with a cup, a jill-style protector, or compression shorts with a built-in cup. Some girdles have a pocket for one. Make sure it stays in place and covers the right area when you skate, bend and sit. Hockey Canada lists pelvic protection as required; rules vary elsewhere. CEN/TS 15256:2005 includes test requirements for some player protectors, but it is not a universal league certification. Check the rules for your age group and competition with your federation.",
          "sv": "Se understället som en del av passformen, inte bara som ett extra värmelager. Välj plagg som andas och sitter nära kroppen utan att korva sig under skydden. Långkalsonger, kompressionsshorts eller hockeygördel kan fungera bra.\n\nAnvänd alltid susp (suspensoar) med skyddskopp. Det finns separata suspensoarer, jill-modeller och kompressionsshorts med inbyggd susp och kopp. Vissa hockeygördlar har en ficka för koppen. Skyddet ska ligga kvar och täcka rätt även när du åker, böjer dig och sätter dig. Hockey Canada listar suspensoar som obligatoriskt; reglerna varierar mellan andra förbund och tävlingar. CEN/TS 15256:2005 innehåller provningskrav för vissa utespelarskydd, men är ingen certifiering som alla ligor kräver. Kontrollera reglerna för spelarens ålder och tävling.",
          "no": "Bruk alltid en hockeytilpasset susp når du spiller. Det kan være en susp med beskyttelseskopp eller en suspensoar som passer kroppen din. Målvakter kan velge en modell med ekstra dekning. Beskyttelsen kan brukes separat eller være integrert i kompresjonsshorts; noen hockeygirdler har lomme til beskyttelseskoppen. Du kan for eksempel bruke langt undertøy sammen med en separat susp, eller velge shorts med innebygd beskyttelse under hockeybuksen. Beskyttelsen skal sitte godt, dekke riktig område og verken klemme eller hindre skøytebevegelsene. Prøv den sammen med hockeybuksen og resten av utstyret.\n\nReglene varierer mellom ligaer og aldersklasser. Hockey Canada fører jock, jill eller kopp opp som påkrevd utstyr. USA Hockey nevner beskyttelseskopp i utstyrsrådene sine, men opplyser at kravene varierer mellom klassene. I Europa inneholder den tekniske spesifikasjonen CEN/TS 15256:2005 testkrav for flere typer spillerbeskyttelse, også underlivsbeskyttelse, men den er ikke et krav i alle ligaer. Det finnes ingen felles sertifisering for disse produktene som gjelder overalt. Spilleren og foreldrene har selv ansvar for å sjekke gjeldende regler i landet, hos forbundet, ligaen og organisasjonen.",
          "da": "Brug altid en skridtbeskytter, der er beregnet til ishockey. Det kan være en suspensor med beskyttelseskop eller en skridtbeskytter, der passer til spillerens krop. Målmænd kan vælge en model med ekstra dækning. Beskyttelsen kan bruges separat eller være indbygget i kompressionsshorts; nogle hockeygirdler har en lomme til beskyttelseskoppen. Du kan for eksempel bruge lange underbukser sammen med en separat suspensor eller vælge shorts med indbygget beskyttelse under hockeybukserne. Beskyttelsen skal blive siddende, dække det rigtige område og hverken klemme eller hæmme skøjteløbet. Prøv den sammen med hockeybukserne og resten af udstyret.\n\nReglerne varierer mellem ligaer og aldersklasser. Hockey Canada angiver jock, jill eller beskyttelseskop som påkrævet udstyr. USA Hockey nævner beskyttelseskop i sine udstyrsråd, men gør opmærksom på, at kravene varierer mellem klasser. I Europa indeholder den tekniske specifikation CEN/TS 15256:2005 testkrav til flere typer spillerbeskyttelse, herunder skridtbeskyttelse, men den er ikke et krav i alle ligaer. Der findes ingen fælles certificering for disse produkter, som gælder overalt. Spilleren og forældrene har selv ansvar for at kontrollere de gældende regler i landet, hos forbundet, ligaen og organisationen.",
          "fi": "Käytä pelatessasi aina jääkiekkoon tarkoitettua alasuojaa. Se voi olla suspensorium ja suojakuppi tai keholle muotoiltu lantionsuoja. Maalivahti voi valita laajemmin suojaavan mallin. Suoja voi olla erillinen tai sisäänrakennettu kompressioshortseihin; joissakin jääkiekkogirdleissä on tasku suojakupille. Voit esimerkiksi pukea pitkän alusasun ja erillisen suspensoriumin tai käyttää kompressioshortseja, joissa suoja on valmiina, jääkiekkohousujen alla. Suojan tulee pysyä paikallaan, peittää oikea alue ja tuntua napakalta puristamatta tai rajoittamatta luistelua. Sovita se yhdessä jääkiekkohousujen ja muiden varusteiden kanssa.\n\nSäännöt vaihtelevat sarjoittain ja ikäluokittain. Hockey Canada listaa jock-, jill- tai kuppisuojan pakolliseksi varusteeksi. USA Hockey mainitsee suojakupin varusteohjeissaan ja muistuttaa, että vaatimukset vaihtelevat luokittain. Euroopassa tekninen eritelmä CEN/TS 15256:2005 sisältää useiden pelaajansuojien, myös alasuojien, testivaatimuksia, mutta kaikki sarjat eivät edellytä sitä. Näille tuotteille ei ole yhtä kaikkialla pätevää sertifiointia. Pelaaja ja vanhemmat vastaavat itse voimassa olevien sääntöjen tarkistamisesta omassa maassaan, liitossaan, sarjassaan ja organisaatiossaan.",
          "de": "Trage beim Hockey immer einen passenden Tiefschutz. Das kann ein Suspensorium mit Schutzbecher oder ein anatomisch geformter Beckenschutz sein. Torhüter können ein Modell mit zusätzlicher Abdeckung wählen. Der Schutz lässt sich separat tragen oder ist in Kompressionsshorts integriert; manche Hockey-Girdles haben eine Tasche für den Becher. Du kannst zum Beispiel lange Unterwäsche mit einem separaten Suspensorium kombinieren oder Kompressionsshorts mit integriertem Schutz unter der Hockeyhose tragen. Der Schutz sollte sicher sitzen, den richtigen Bereich abdecken und weder drücken noch die Bewegung auf dem Eis einschränken. Probiere ihn mit Hockeyhose und weiterer Ausrüstung an.\n\nDie Regeln unterscheiden sich je nach Liga und Altersklasse. Hockey Canada führt Jock, Jill oder Schutzbecher als vorgeschriebene Ausrüstung auf. USA Hockey nennt einen Schutzbecher in seinen Ausrüstungshinweisen und weist darauf hin, dass die Anforderungen je nach Klasse variieren. In Europa enthält die technische Spezifikation CEN/TS 15256:2005 Prüfanforderungen für verschiedene Schutzteile von Feldspielern, darunter Tiefschutz; sie wird jedoch nicht von jeder Liga vorgeschrieben. Eine einheitliche Zertifizierung, die überall gilt, gibt es für diese Produkte nicht. Spieler und Eltern müssen die aktuellen Regeln im jeweiligen Land sowie beim Verband, in der Liga und Organisation selbst prüfen.",
          "fr": "Portez toujours une coquille adaptée au hockey. Il peut s’agir d’un suspensoir avec coquille ou d’une protection conçue pour votre morphologie. Les gardiens peuvent choisir un modèle offrant une couverture supplémentaire. La protection peut se porter séparément ou être intégrée à un short de compression ; certains girdles de hockey ont une poche pour la coquille. Vous pouvez, par exemple, porter un sous-vêtement long avec un suspensoir séparé ou choisir un short de compression avec protection intégrée sous le pantalon de hockey. La protection doit rester en place, couvrir la zone voulue et être bien ajustée sans comprimer ni gêner le patinage. Essayez-la avec le pantalon et le reste de l’équipement.\n\nLes règles varient selon les ligues et les catégories d’âge. Hockey Canada cite le jock, le jill ou la coquille parmi les équipements obligatoires. USA Hockey mentionne la coquille dans ses conseils d’équipement et précise que les exigences varient selon les catégories. En Europe, la spécification technique CEN/TS 15256:2005 définit des exigences d’essai pour plusieurs protections des joueurs de champ, dont les coquille, mais toutes les ligues ne l’imposent pas. Il n’existe pas de certification unique valable partout pour ces produits. Le joueur et ses parents doivent vérifier eux-mêmes les règles en vigueur dans leur pays, auprès de leur fédération, de leur ligue et de leur organisation.",
          "cs": "Při hokeji vždy používejte vhodný suspenzor. Může jít o suspenzor s ochranným košíčkem nebo o pánevní chránič přizpůsobený tělu hráče. Brankáři mohou zvolit model s větším krytím. Chránič lze nosit samostatně nebo jej mít zabudovaný v kompresních kraťasech; některé hokejové girdly mají kapsu na košíček. Příkladem je dlouhé spodní prádlo se samostatným suspenzorem nebo kompresní kraťasy s integrovanou ochranou pod hokejovými kalhotami. Chránič má pevně držet, krýt správné místo a nesmí tlačit ani omezovat bruslení. Vyzkoušejte jej spolu s hokejovými kalhotami a ostatní výstrojí.\n\nPravidla se liší podle ligy a věkové kategorie. Hockey Canada uvádí jock, jill nebo ochranný košíček jako povinnou výstroj. USA Hockey zmiňuje ochranný košíček ve svých doporučeních k výstroji a upozorňuje, že požadavky se liší podle kategorie. V Evropě obsahuje technická specifikace CEN/TS 15256:2005 zkušební požadavky pro několik druhů ochrany hráčů v poli včetně chráničů rozkroku, ale nevyžadují ji všechny ligy. Pro tyto výrobky neexistuje jednotná certifikace platná všude. Hráč a rodiče sami odpovídají za ověření platných pravidel ve své zemi, u svého svazu, ligy a organizace."
        }
      },
      {
        "id": "shin-guards",
        "heading": {
          "en": "Shin guards",
          "sv": "Benskydd",
          "no": "Leggskinn",
          "da": "Benskinner",
          "fi": "Säärisuojat",
          "de": "Schienbeinschoner",
          "fr": "Jambières",
          "cs": "Holenní chrániče"
        },
        "text": {
          "en": "The kneecap belongs in the center of the guard’s cup. The lower edge should meet the skate tongue without pinching the ankle, and the guard should stay under the hockey sock. Try it on in your skates and bend deeply: gaps are easier to spot before puck drop.\n\nCEN/TS 15256:2005 includes test requirements for player leg protectors, but does not create one certification required by every league. Check straps, cracks and loose padding regularly; replace a guard that no longer stays put or has damaged hard-shell protection.",
          "sv": "Knäskålen ska hamna mitt i benskyddets knäkåpa. Nederkanten ska möta skridskons plös utan att klämma fotleden, och skyddet ska rymmas under damasken. Prova med skridskorna på och gå ner i djup knäböj – glipor syns bättre före nedsläpp.\n\nCEN/TS 15256:2005 innehåller provningskrav för utespelares benskydd, men innebär inte att alla ligor kräver en viss certifiering. Kontrollera remmar, sprickor och lös vaddering regelbundet. Byt skydd om det inte längre sitter stadigt eller hårdskalet är skadat.",
          "no": "Kneet skal ligge i koppen; beskyttelsen skal møte skøytetungen uten å hindre ankelen. CEN/TS 15256:2005 omfatter testkrav for leggskinn, men er ingen sertifisering alle ligaer krever.\n\nSe etter sprekker og løse stropper; beskyttelsen skal dekke kneet og sitte inni strømpen.",
          "da": "Knæet skal sidde i skålen; beskyttelsen skal møde skøjtens pløs uden at hæmme anklen.\n\nCEN/TS 15256:2005 indeholder testkrav til benskinner, men er ikke en certificering, alle ligaer kræver. Kontrollér revner og stropper; skinnen skal dække knæet og blive under strømpen.",
          "fi": "Polven tulee asettua kuppiin; suojan tulee ulottua luistimen kielekkeeseen estämättä nilkan liikettä.\n\nCEN/TS 15256:2005 sisältää säärisuojien testivaatimuksia, mutta se ei ole kaikkien sarjojen vaatima sertifiointi. Tarkista halkeamat ja hihnat; suojan tulee peittää polvi ja pysyä sukan alla.",
          "de": "Das Knie soll in der Schale sitzen; der Schoner soll an die Schlittschuhzunge reichen, ohne den Knöchel zu blockieren.\n\nCEN/TS 15256:2005 enthält Prüfanforderungen für Schienbeinschoner, ist aber keine von allen Ligen verlangte Zertifizierung. Prüfe Schale und Riemen; der Schoner soll das Knie bedecken und unter dem Stutzen sitzen.",
          "fr": "Le genou doit être dans la coque ; la jambière rejoint la languette sans bloquer la cheville. CEN/TS 15256:2005 prévoit des essais pour les jambières, sans certification exigée par toutes les ligues.\n\nVérifiez fissures et sangles ; la protection doit couvrir le genou et rester sous la chaussette.",
          "cs": "Koleno má sedět v misce; chránič dosahuje k jazyku brusle a neomezuje kotník.\n\nCEN/TS 15256:2005 obsahuje zkušební požadavky na holenní chrániče, ale certifikaci nevyžadují všechny ligy. Zkontrolujte praskliny a pásky; chránič má krýt koleno a držet pod štulpnou."
        }
      },
      {
        "id": "hockey-socks",
        "heading": {
          "en": "Hockey socks",
          "sv": "Damasker",
          "no": "Hockeysokker",
          "da": "Hockeystrømper",
          "fi": "Jääkiekkosukat",
          "de": "Stutzen",
          "fr": "Bas de hockey",
          "cs": "Hokejové štulpny"
        },
        "text": {
          "en": "Hockey socks cover the shin guards and help keep them in place. They should stay up without bunching inside the skate; use the intended tabs or tape, but do not wrap tape so tightly that it restricts circulation.\n\nOrdinary socks do not have one universal hockey certification. The IIHF strongly recommends cut-resistant socks, sleeves or undergarments. If a product claims cut resistance, check which garment area and test standard the claim covers—marketing shorthand can be slippery.",
          "sv": "Damaskerna dras utanpå benskydden och täcker dem. De ska sitta uppe utan att korva sig i skridskon. Använd damaskhållare eller tejp, men tejpa inte så hårt att blodcirkulationen påverkas.\n\nVanliga damasker har ingen gemensam certifiering. IIHF rekommenderar starkt skärskyddande strumpor, ärmar eller underställ. Om en produkt uppges vara skärskyddande, kontrollera vilken del av plagget och vilken provningsstandard märkningen gäller – en snygg etikett säger inte alltid hela historien.",
          "no": "De dekker leggskinnene og skal sitte oppe uten å krølle seg i skøyten. Vanlige hockeystrømper har ingen felles sertifisering.\n\nIIHF anbefaler sterkt skjærebestandige strømper, ermer eller undertøy; sjekk hvilket produkt og hvilken test en merking gjelder.",
          "da": "De dækker benskinnerne og skal blive oppe uden at folde i skøjten. Almindelige hockeystrømper har ingen fælles certificering.\n\nIIHF anbefaler skærehæmmende strømper, ærmer eller undertøj; kontrollér hvilket produkt og hvilken test en mærkning dækker.",
          "fi": "Ne peittävät säärisuojat ja pysyvät ylhäällä rypistymättä luistimen sisällä. Tavallisille jääkiekkosukille ei ole yhteistä sertifiointia.\n\nIIHF suosittelee viiltosuojattuja sukkia, hihoja tai alusvaatteita; tarkista, mitä tuotetta ja testiä merkintä koskee.",
          "de": "Sie bedecken die Schienbeinschoner und sollten halten, ohne sich im Schlittschuh zu falten. Für normale Hockeystrümpfe gibt es keine einheitliche Zertifizierung.\n\nDie IIHF empfiehlt schnitthemmende Strümpfe, Ärmel oder Unterwäsche; prüfe, welches Produkt und welche Prüfung das Zeichen abdeckt.",
          "fr": "Elles couvrent les jambières et doivent tenir sans faire de plis dans le patin. Il n’existe pas de certification unique pour les chaussettes ordinaires.\n\nL’IIHF recommande les chaussettes, manches ou sous-vêtements anti-coupure ; vérifiez le produit et l’essai associés au marquage.",
          "cs": "Zakrývají holenní chrániče a mají držet bez krčení v brusli. Běžné hokejové štulpny nemají jednotnou certifikaci.\n\nIIHF doporučuje ponožky, návleky či spodní prádlo odolné proti proříznutí; ověřte, jaký výrobek a zkoušku značka označuje."
        }
      },
      {
        "id": "hockey-pants",
        "heading": {
          "en": "Hockey pants",
          "sv": "Hockeybyxor",
          "no": "Hockeybukse",
          "da": "Hockeybukser",
          "fi": "Jääkiekkohousut",
          "de": "Hockeyhose",
          "fr": "Culotte de hockey",
          "cs": "Hokejové kalhoty"
        },
        "text": {
          "en": "Hockey pants protect the hips, tailbone and thighs. The waistband should stay put when the player bends, and the pants should overlap the top of the shin guards without leaving a gap. Try the full set together; gear is a team sport, even in the equipment bag.\n\nCEN/TS 15256:2005 includes test requirements for non-goalkeeper body protectors, but it is not a universal certification rule. Check that closures and padding are intact, and do not add padding or alter the pants for a league with equipment limits.",
          "sv": "Hockeybyxorna skyddar höfter, svanskota och lår. Midjan ska sitta kvar när spelaren böjer sig, och byxorna ska överlappa benskydden utan att lämna en glipa. Prova hela utrustningen tillsammans – även skydden behöver spela i samma kedja.\n\nCEN/TS 15256:2005 innehåller provningskrav för utespelares kroppsskydd, men är ingen certifiering som alla ligor kräver. Kontrollera att knäppning och vaddering är hela. Lägg inte till skydd eller ändra byxorna utan att kontrollera tävlingsreglerna.",
          "no": "Sjekk at de dekker hofter og lår og overlapper leggskinnene når spilleren bøyer seg.\n\nCEN/TS 15256:2005 inneholder testkrav for kroppsbeskyttelse for utespillere, blant annet hockeybukser, men er ingen sertifisering alle ligaer krever.",
          "da": "Kontrollér, at de dækker hofter og lår og overlapper benskinnerne, når spilleren bøjer sig. Hockeybukser indgår i testkrav til kropsbeskyttelse, bl.a.\n\nCEN/TS 15256:2005, men der gælder ikke én fælles certificeringsregel. De skal dække hofter og lår og overlappe benskinnerne, når spilleren bøjer sig.",
          "fi": "Varmista, että housut suojaavat lantiota ja reisiä ja menevät säärisuojien päälle kumartuessa.\n\nCEN/TS 15256:2005 sisältää kenttäpelaajien vartalosuojien, kuten housujen, testivaatimuksia, mutta kyse ei ole kaikkialla vaadittavasta sertifioinnista.",
          "de": "Sie sollen Hüften und Oberschenkel abdecken und beim Beugen die Schienbeinschoner überlappen.\n\nCEN/TS 15256:2005 enthält Prüfanforderungen für Körperschutz von Feldspielern, etwa Hockeyhosen, ist aber keine überall vorgeschriebene Zertifizierung.",
          "fr": "Ils doivent couvrir les hanches et les cuisses et recouvrir les jambières quand le joueur se penche.\n\nCEN/TS 15256:2005 prévoit des essais pour les protections corporelles des joueurs de champ, notamment les pantalons, sans certification unique exigée partout.",
          "cs": "Mají chránit boky a stehna a při předklonu překrývat holenní chrániče.\n\nCEN/TS 15256:2005 obsahuje zkušební požadavky na chrániče těla hráčů v poli včetně kalhot, nejde však o certifikaci vyžadovanou všude."
        }
      },
      {
        "id": "shoulder-and-chest-pads",
        "heading": {
          "en": "Shoulder and chest pads",
          "sv": "Axelskydd",
          "no": "Skulderbeskyttere",
          "da": "Skulder- og brystbeskyttere",
          "fi": "Olka- ja rintasuojat",
          "de": "Schulter- und Brustschutz",
          "fr": "Épaulières et plastron",
          "cs": "Ramenní a hrudní chrániče"
        },
        "text": {
          "en": "Shoulder caps should sit over the shoulders, with the chest and ribs covered when the player reaches, turns and crouches. Raise both arms and take a few skating strides: protection that slides up or restricts breathing needs a better fit.\n\nCEN/TS 15256:2005 includes test requirements for non-goalkeeper body protectors; whether a label is accepted depends on the competition. Check seams and straps too, especially after a hard season or a growth spurt.",
          "sv": "Axelkåporna ska ligga över axlarna, och bröst och revben ska vara täckta när spelaren sträcker sig, vrider sig och går ner i låg position. Lyft båda armarna och ta några skridskoskär: glider skyddet upp eller hindrar andningen behöver passformen ses över.\n\nCEN/TS 15256:2005 innehåller provningskrav för utespelares kroppsskydd; om en märkning godtas beror på tävlingen. Kontrollera även sömmar och remmar, särskilt efter en lång säsong eller när spelaren vuxit ur utrustningen.",
          "no": "Skulderkoppene skal ligge over skuldrene; beskyttelsen skal ikke gli opp eller hemme bevegelsen.\n\nCEN/TS 15256:2005 har testkrav for kroppsbeskyttelse til utespillere, men godkjent merking avhenger av konkurransen. Sjekk dekningen av skuldre, brystbein og ribbein, og at pust og armbevegelser ikke hindres.",
          "da": "Skulderkapperne skal ligge over skuldrene; beskytteren må ikke glide op eller hæmme bevægelsen. CEN/TS 15256:2005 indeholder testkrav til markspilleres kropsbeskyttelse, men godkendt mærkning afhænger af turneringen.\n\nKontrollér dækningen af skuldre, brystben og ribben, og at vejrtrækning og armbevægelser ikke hæmmes.",
          "fi": "Olkakuppien tulee asettua hartioille; suojan ei pidä nousta tai rajoittaa liikkumista. CEN/TS 15256:2005 sisältää kenttäpelaajien vartalosuojien testivaatimuksia, mutta hyväksytty merkintä riippuu kilpailusta.\n\nTarkista olkapäiden, rintalastan ja kylkien suojaus sekä se, etteivät hengitys tai käsien liike rajoitu.",
          "de": "Die Schulterkappen sollen auf den Schultern sitzen; der Schutz darf nicht hochrutschen oder die Bewegung einschränken.\n\nCEN/TS 15256:2005 enthält Prüfanforderungen für Körperschutz von Feldspielern; akzeptierte Kennzeichnungen hängen vom Wettbewerb ab. Prüfe die Abdeckung von Schultern, Brustbein und Rippen und achte darauf, dass Atmung und Armbewegung frei bleiben.",
          "fr": "Les coques doivent couvrir les épaules ; la protection ne doit pas remonter ni gêner les mouvements. CEN/TS 15256:2005 prévoit des essais pour les protections corporelles des joueurs de champ, mais le marquage accepté dépend de la compétition.\n\nVérifiez la couverture des épaules, du sternum et des côtes, sans gêner la respiration ni les mouvements des bras.",
          "cs": "Ramenní misky mají sedět na ramenou; chránič nesmí vyjíždět ani omezovat pohyb.\n\nCEN/TS 15256:2005 obsahuje zkušební požadavky na chrániče hráčů v poli; uznávané označení závisí na soutěži. Ověřte krytí ramen, hrudní kosti a žeber a volné dýchání i pohyb paží."
        }
      },
      {
        "id": "elbow-pads",
        "heading": {
          "en": "Elbow pads",
          "sv": "Armbågsskydd",
          "no": "Albuebeskyttere",
          "da": "Albuebeskyttere",
          "fi": "Kyynärsuojat",
          "de": "Ellbogenschützer",
          "fr": "Coudières",
          "cs": "Loketní chrániče"
        },
        "text": {
          "en": "Try elbow pads on with the gloves. They should cover the point of the elbow and stay centered when the arm bends; the glove cuff should meet the pad without exposing the wrist.\n\nCEN/TS 15256:2005 covers player protectors but is not a universal league certification. IIHF rules require a soft outer covering at least 1.5 cm thick. Check the current rulebook for your competition, and replace padding that has split or gone hard.",
          "sv": "Prova armbågsskydden tillsammans med handskarna. Skyddet ska täcka armbågsspetsen och ligga kvar när armen böjs. Handskens mudd ska möta skyddet utan att lämna handleden bar.\n\nCEN/TS 15256:2005 omfattar utespelares skydd men är ingen certifiering som alla ligor kräver. IIHF-reglerna kräver ett mjukt ytterlager på minst 1,5 cm. Kontrollera regelboken för den egna tävlingen och byt vaddering som spruckit eller blivit hård.",
          "no": "Prøv dem med hanskene på; de skal dekke albuen og bli sittende når armen bøyes.\n\nCEN/TS 15256:2005 omfatter beskyttelse for utespillere, men er ingen sertifisering alle ligaer krever. IIHF krever et mykt ytterlag på minst 1,5 cm.",
          "da": "Prøv dem med handskerne på; de skal dække albuen og blive siddende, når armen bøjes.\n\nCEN/TS 15256:2005 omfatter beskyttelse til markspillere, men er ingen certificering, alle ligaer kræver. IIHF kræver et blødt yderlag på mindst 1,5 cm.",
          "fi": "Sovita hanskat kädessä; kyynärpään tulee peittyä ja suojan pysyä koukistaessa.\n\nCEN/TS 15256:2005 sisältää kenttäpelaajien suojia koskevia vaatimuksia, mutta kaikki sarjat eivät edellytä sitä. IIHF vaatii vähintään 1,5 cm:n pehmeän ulkopinnan;",
          "de": "Mit Handschuhen anprobieren; der Ellbogen soll bedeckt bleiben, wenn der Arm gebeugt wird.\n\nCEN/TS 15256:2005 enthält Anforderungen für Protektoren von Feldspielern, ist aber keine überall vorgeschriebene Zertifizierung. Die IIHF verlangt eine weiche Außenabdeckung von mindestens 1,5 cm.",
          "fr": "Essayez-les avec les gants ; le coude doit rester couvert lorsque le bras se plie.\n\nCEN/TS 15256:2005 prévoit des essais pour les protections des joueurs de champ, sans être une certification exigée partout. L’IIHF impose une couche extérieure souple d’au moins 1,5 cm.",
          "cs": "Zkoušejte je s rukavicemi; loket má zůstat zakrytý i při ohnutí paže.\n\nCEN/TS 15256:2005 obsahuje požadavky na chrániče hráčů v poli, ale nejde o certifikaci vyžadovanou všemi ligami. IIHF vyžaduje měkkou vnější vrstvu alespoň 1,5 cm."
        }
      },
      {
        "id": "jersey",
        "heading": {
          "en": "Jersey",
          "sv": "Matchtröja",
          "no": "Spillerdrakt",
          "da": "Spilletrøje",
          "fi": "Pelipaita",
          "de": "Trikot",
          "fr": "Maillot",
          "cs": "Dres"
        },
        "text": {
          "en": "The jersey goes over the pads, but it should not act like a loose sail. Check that it does not pull shoulder or elbow protection out of place, catch on the gloves, or restrict arm movement.\n\nA jersey is not protective equipment and has no hockey safety certification. Competition rules may set fit or attachment requirements, so avoid alterations that shift or interfere with the pads.",
          "sv": "Matchtröjan ska bäras utanpå skydden, men den ska inte fladdra som ett segel. Kontrollera att den inte drar axel- eller armbågsskydd ur läge, fastnar i handskarna eller begränsar armrörelserna.\n\nTröjan är inget skydd och har ingen hockeycertifiering för säkerhet. Tävlingar kan ha regler om passform och fästen. Ändra den inte på ett sätt som flyttar eller stör skydden.",
          "no": "Drakten brukes utenpå beskytterne. Sjekk at den ikke trekker dem ut av stilling eller hindrer armene. Drakten er ikke beskyttelsesutstyr og har ingen hockeysertifisering for sikkerhet.\n\nRegler kan stille krav til passform og feste; ikke endre den slik at beskyttelsen forskyves eller hindres.",
          "da": "Trøjen bæres uden på beskytterne. Kontrollér, at den ikke trækker dem ud af position eller hæmmer armene.\n\nTrøjen er ikke beskyttelsesudstyr og har ingen sikkerhedscertificering til hockey. Regler kan fastsætte pasform og fastgørelse; ændr den ikke, så beskytterne flyttes eller generes.",
          "fi": "Paita puetaan suojien päälle. Varmista, ettei se siirrä suojia tai rajoita käsien liikettä. Pelipaita ei ole suojavaruste eikä sillä ole jääkiekon turvallisuussertifiointia.\n\nSäännöt voivat määrittää istuvuuden ja kiinnityksen; älä muokkaa paitaa niin, että suojat siirtyvät tai häiriintyvät.",
          "de": "Das Trikot wird über den Protektoren getragen. Es darf sie nicht verschieben oder die Arme einschränken. Ein Trikot ist keine Schutzausrüstung und hat keine hockeyspezifische Sicherheitszertifizierung.\n\nRegeln können Sitz und Befestigung bestimmen; ändere es nicht so, dass Protektoren verrutschen oder beeinträchtigt werden.",
          "fr": "Le maillot se porte par-dessus les protections. Il ne doit pas les déplacer ni gêner les bras. Le maillot n’est pas un équipement de protection et n’a pas de certification de sécurité propre au hockey.\n\nLes règles peuvent encadrer coupe et attaches ; ne le modifiez pas au point de déplacer les protections ou d’en gêner l’usage.",
          "cs": "Dres se nosí přes chrániče. Neměl by je posouvat ani omezovat pohyb paží. Dres není ochranná výstroj a nemá hokejovou bezpečnostní certifikaci.\n\nPravidla mohou určovat střih a uchycení; neupravujte jej tak, aby se chrániče posouvaly nebo překážely."
        }
      },
      {
        "id": "helmet-and-face-protection",
        "heading": {
          "en": "Helmet and face protection",
          "sv": "Hjälm och galler eller visir",
          "no": "Hjelm og gitter eller visir",
          "da": "Hjelm og gitter eller visir",
          "fi": "Kypärä ja ristikko tai visiiri",
          "de": "Helm und Gitter oder Visier",
          "fr": "Casque et grille ou visière",
          "cs": "Helma a mřížka nebo plexi"
        },
        "text": {
          "en": "The helmet, cage or visor and chin strap work as a system: check that the exact models are compatible and accepted for the player’s age group and competition. A certified sticker is useful only when it is current and the helmet still fits. Fasten the chin strap as instructed.\n\nUSA Hockey requires HECC-certified helmets in non-Adult classifications, and the HECC label has an expiry date. Hockey Canada requires a CSA-certified helmet (CAN/CSA Z262.1); the year on that label is the manufacture year. In Europe, CE marking does not by itself mean a hockey federation approves the helmet for play. Inspect after impacts and follow the maker’s replacement advice. No helmet prevents every concussion or injury.",
          "sv": "Hjälm, galler eller visir och hakrem fungerar som ett system: kontrollera att modellerna passar ihop och godtas för spelarens åldersklass och tävling. En certifieringsetikett hjälper bara om märkningen fortfarande gäller och hjälmen fortfarande passar. Spänn hakremmen enligt tillverkarens instruktioner.\n\nUSA Hockey kräver HECC-certifierad hjälm i klasser utom vuxenklassen; HECC-märkningen har ett slutdatum. Hockey Canada kräver CSA-certifierad hjälm (CAN/CSA Z262.1); årtalet på märkningen anger tillverkningsår. I Europa betyder CE-märkning inte i sig att ett hockeyförbund godkänner hjälmen för spel. Kontrollera hjälmen efter slag och följ tillverkarens råd om byte. Ingen hjälm kan förhindra alla hjärnskakningar eller skador.",
          "no": "Velg en hockeyhjelm som passer, og kontroller at den nøyaktige modellen og ansiktsbeskyttelsen godtas sammen av forbundet, ligaen og aldersgruppen din. I USA krever kamper godkjent av USA Hockey en HECC-sertifisert hjelm i alle aldersklasser unntatt voksenklassen; HECC-merket har en utløpsdato. I Canada krever Hockey Canada en CSA-sertifisert hjelm (CAN/CSA Z262.1); årstallet på CSA-merket er produksjonsåret, ikke en utløpsdato.\n\nI Europa gjelder CE-merking relevante produktregler og betyr ikke i seg selv at et ishockeyforbund eller en liga godkjenner hjelmen for spill. Foreldre og spillere er selv ansvarlige for å kontrollere gjeldende krav hos nasjonalt eller lokalt forbund, liga og organisasjon før bruk. Fest hakestroppen og følg produsentens råd om vedlikehold og utskifting. Sertifisering og passform hindrer ikke alle skader.",
          "da": "Vælg en hockeyhjelm, der passer, og kontrollér, at den præcise model og ansigtsbeskyttelse accepteres sammen af forbund, liga og aldersgruppe. I USA kræver kampe godkendt af USA Hockey en HECC-certificeret hjelm i alle aldersklasser undtagen voksenklassen; HECC-mærket har en udløbsdato. I Canada kræver Hockey Canada en CSA-certificeret hjelm (CAN/CSA Z262.1); årstallet på CSA-mærket er produktionsåret, ikke en udløbsdato.\n\nI Europa vedrører CE-mærkningen de relevante produktregler og betyder ikke i sig selv, at et ishockeyforbund eller en liga godkender hjelmen til spil. Forældre og spillere er selv ansvarlige for at kontrollere de gældende krav hos deres nationale eller lokale forbund, liga og organisation før brug. Spænd hageremmen, og følg producentens anvisninger om vedligeholdelse og udskiftning. Certificering og pasform forhindrer ikke alle skader.",
          "fi": "Valitse hyvin istuva jääkiekkokypärä ja varmista, että lajiliittosi, sarjasi ja ikäryhmäsi hyväksyvät juuri kyseisen mallin ja kasvosuojan yhdessä. Yhdysvalloissa USA Hockeyn alaisissa otteluissa vaaditaan HECC-sertifioitu kypärä kaikissa muissa kuin aikuisten ikäluokissa; HECC-merkinnässä on viimeinen voimassaolopäivä. Kanadassa Hockey Canada edellyttää CSA-sertifioitua kypärää (CAN/CSA Z262.1); CSA-merkinnän vuosiluku kertoo valmistusvuoden, ei viimeistä käyttöpäivää.\n\nEuroopassa CE-merkintä liittyy sovellettaviin tuotesääntöihin eikä yksin tarkoita, että jääkiekkoliitto tai sarja hyväksyy kypärän pelikäyttöön. Vanhemmat ja pelaajat vastaavat itse voimassa olevien vaatimusten tarkistamisesta kansalliselta tai paikalliselta liitolta, sarjalta ja organisaatiolta ennen käyttöä. Kiinnitä leukahihna ja noudata valmistajan hoito- ja vaihto-ohjeita. Sertifiointi ja hyvä istuvuus eivät estä kaikkia vammoja.",
          "de": "Wähle einen passenden Hockeyhelm und prüfe, ob genau dieses Modell und der Gesichtsschutz zusammen bei deinem Verband, in deiner Liga und Altersgruppe zugelassen sind. In den USA ist bei von USA Hockey sanktionierten Spielen in allen Altersklassen außer der Erwachsenenklasse ein HECC-zertifizierter Helm vorgeschrieben; das HECC-Zeichen hat ein Ablaufdatum. In Kanada verlangt Hockey Canada einen CSA-zertifizierten Helm (CAN/CSA Z262.1); die Jahreszahl auf dem CSA-Zeichen bezeichnet das Herstellungsjahr, kein Ablaufdatum.\n\nIn Europa bezieht sich die CE-Kennzeichnung auf die geltenden Produktvorschriften und bedeutet für sich genommen nicht, dass ein Eishockeyverband oder eine Liga den Helm zum Spielen zulässt. Eltern und Spieler sind selbst dafür verantwortlich, vor der Nutzung die aktuellen Anforderungen beim nationalen oder örtlichen Verband, der Liga und Organisation zu prüfen. Schließe den Kinnriemen und beachte die Pflege- und Austauschhinweise des Herstellers. Zertifizierung und Passform verhindern nicht alle Verletzungen.",
          "fr": "Choisissez un casque bien ajusté et vérifiez que le modèle exact et la protection faciale sont acceptés ensemble par votre fédération, votre ligue et la catégorie d’âge du joueur. Aux États-Unis, les matchs sanctionnés par USA Hockey exigent un casque certifié HECC dans toutes les catégories sauf adultes ; l’étiquette HECC comporte une date d’expiration. Au Canada, Hockey Canada exige un casque certifié CSA (CAN/CSA Z262.1) ; l’année inscrite sur l’étiquette CSA est l’année de fabrication, pas une date d’expiration.\n\nEn Europe, le marquage CE concerne les règles applicables aux produits et ne signifie pas à lui seul qu’une fédération ou une ligue de hockey autorise le casque en jeu. Les parents et les joueurs sont eux-mêmes responsables de vérifier les exigences en vigueur auprès de leur fédération nationale ou locale, de leur ligue et de l’organisation avant toute utilisation. Attachez la jugulaire et suivez les consignes d’entretien et de remplacement du fabricant. La certification et l’ajustement ne préviennent pas toutes les blessures.",
          "cs": "Vyberte dobře padnoucí hokejovou helmu a ověřte, že váš svaz, liga a věková kategorie přijímají přesný model i ochranu obličeje společně. V USA se při zápasech pod záštitou USA Hockey vyžaduje helma s certifikací HECC ve všech kategoriích kromě dospělých; označení HECC obsahuje datum platnosti. V Kanadě Hockey Canada vyžaduje helmu s certifikací CSA (CAN/CSA Z262.1); rok na označení CSA je rokem výroby, nikoli datem konce platnosti.\n\nV Evropě označení CE souvisí s příslušnými pravidly pro výrobky a samo o sobě neznamená, že hokejový svaz či liga helmu schvaluje pro hru. Rodiče a hráči sami odpovídají za ověření aktuálních požadavků u příslušného národního či místního svazu, ligy a organizace před použitím. Zapněte pásek a řiďte se pokyny výrobce k údržbě a výměně. Certifikace ani správné usazení nezabrání všem zraněním."
        }
      },
      {
        "id": "neck-guard",
        "heading": {
          "en": "Neck guard",
          "sv": "Halsskydd",
          "no": "Halsbeskytter",
          "da": "Halsbeskytter",
          "fi": "Kaulasuoja",
          "de": "Halsschutz",
          "fr": "Protège-cou",
          "cs": "Chránič krku"
        },
        "text": {
          "en": "A neck guard should sit flat and cover the vulnerable front and sides of the neck without restricting breathing or movement. Wear it as designed and check that it has not stretched, torn or been cut.\n\nHECC, BNQ 9415-370 and ISO 10256-5 are relevant certification or performance references, but accepted marks vary by competition. Note that ISO 10256-5:2026 tests resistance to laceration; it does not assess protection from puck or stick impact. Check your federation’s current rules and the label’s scope.",
          "sv": "Halsskyddet ska ligga slätt och täcka halsens utsatta fram- och sidor utan att hindra andning eller rörelse. Använd det som det är konstruerat och kontrollera att det inte töjts, rivits eller klippts.\n\nHECC, BNQ 9415-370 och ISO 10256-5 är relevanta certifieringar eller provningsstandarder, men vilken märkning som godtas beror på tävlingen. ISO 10256-5:2026 provar skärskydd mot skärskador – inte skydd mot puck- eller klubbskaftsträffar. Kontrollera de aktuella förbundsreglerna och vad märkningen faktiskt omfattar.",
          "no": "Halsskjermer er obligatoriske i alle IIHF-konkurranser. I USA krever USA Hockey en HECC-sertifisert skjærebeskyttelse for halsen i alle aldersklasser unntatt voksenklassen; en BNQ-sertifisert beskyttelse godtas til og med sesongen 2026–27. I Canada krever Hockey Canada en BNQ-sertifisert halsbeskyttelse i ungdoms- og kvinnehockey.\n\nVanlige sertifiseringer og standarder er HECC, BNQ 9415-370 og ISO 10256-5, men hvilken merking som godtas, avhenger av konkurransen. Dette er forbundsregler, ikke én regel som gjelder alle spillere i et land. Foreldre og spillere er selv ansvarlige for å kontrollere gjeldende krav hos nasjonalt eller lokalt forbund, liga og organisasjon før deltakelse. Bruk beskyttelsen som tiltenkt, og ikke klipp eller endre den. Ingen beskytter fjerner all risiko.",
          "da": "Halsskjold er obligatoriske i alle IIHF-konkurrencer. I USA kræver USA Hockey en HECC-certificeret skærehalsbeskytter i alle aldersklasser undtagen voksenklassen; en BNQ-certificeret beskytter accepteres til og med sæsonen 2026–27. I Canada kræver Hockey Canada en BNQ-certificeret halsbeskytter i ungdoms- og kvindehockey. Almindelige certificeringer og standarder omfatter HECC, BNQ 9415-370 og ISO 10256-5, men den accepterede mærkning afhænger af turneringen.\n\nDet er forbundsregler, ikke én fælles regel for alle spillere i et land. Forældre og spillere er selv ansvarlige for at kontrollere de gældende krav hos deres nationale eller lokale forbund, liga og organisation før deltagelse. Brug beskytteren som tiltænkt, og klip eller ændr den ikke. Ingen beskytter fjerner alle risici.",
          "fi": "Kaulasuojat ovat pakollisia kaikissa IIHF:n kilpailuissa. Yhdysvalloissa USA Hockey edellyttää HECC-sertifioitua viiltosuojaa kaikissa muissa kuin aikuisten ikäluokissa; BNQ-sertifioitu suoja hyväksytään kauden 2026–27 loppuun asti. Kanadassa Hockey Canada edellyttää BNQ-sertifioitua kaulasuojaa juniori- ja naiskiekossa. Yleisiä sertifiointeja ja standardeja ovat HECC, BNQ 9415-370 ja ISO 10256-5, mutta hyväksytty merkintä riippuu kilpailusta.\n\nNämä ovat lajiliittojen sääntöjä, eivät kaikkia maan pelaajia koskeva yhteinen sääntö. Vanhemmat ja pelaajat vastaavat itse voimassa olevien vaatimusten tarkistamisesta kansalliselta tai paikalliselta liitolta, sarjalta ja organisaatiolta ennen osallistumista. Käytä suojaa ohjeiden mukaan äläkä leikkaa tai muokkaa sitä. Mikään suoja ei poista kaikkia riskejä.",
          "de": "Halsschutz ist bei allen IIHF-Wettbewerben vorgeschrieben. In den USA verlangt USA Hockey einen HECC-zertifizierten Schnittschutz für den Hals in allen Altersklassen außer der Erwachsenenklasse; ein BNQ-zertifizierter Schutz wird bis einschließlich der Saison 2026/27 akzeptiert. In Kanada verlangt Hockey Canada einen BNQ-zertifizierten Halsschutz im Jugend- und Frauenhockey.\n\nGängige Zertifizierungen und Normen sind HECC, BNQ 9415-370 und ISO 10256-5; welche Kennzeichnung akzeptiert wird, hängt jedoch vom Wettbewerb ab. Dies sind Verbandsregeln und keine einheitliche Regel für alle Spieler eines Landes. Eltern und Spieler sind selbst dafür verantwortlich, vor der Teilnahme die aktuellen Anforderungen beim nationalen oder örtlichen Verband, der Liga und Organisation zu prüfen. Trage den Schutz bestimmungsgemäß und schneide oder verändere ihn nicht. Kein Schutz beseitigt alle Risiken.",
          "fr": "Le protège-cou est obligatoire dans toutes les compétitions de l’IIHF. Aux États-Unis, USA Hockey exige une protection anti-coupure du cou certifiée HECC dans toutes les catégories sauf adultes ; une protection certifiée BNQ est acceptée jusqu’à la fin de la saison 2026-2027. Au Canada, Hockey Canada exige une protection du cou certifiée BNQ en hockey mineur et féminin. Les certifications et normes courantes comprennent HECC, BNQ 9415-370 et ISO 10256-5, mais le marquage accepté dépend de la compétition.\n\nIl s’agit de règles des fédérations, et non d’une règle unique pour tous les joueurs d’un pays. Les parents et les joueurs sont eux-mêmes responsables de vérifier les exigences en vigueur auprès de leur fédération nationale ou locale, de leur ligue et de l’organisation avant de participer. Portez la protection comme prévu et ne la coupez ni ne la modifiez. Aucune protection n’élimine tous les risques.",
          "cs": "Chránič krku je povinný ve všech soutěžích IIHF. V USA vyžaduje USA Hockey chránič proti pořezání krku s certifikací HECC ve všech kategoriích kromě dospělých; chránič s certifikací BNQ se uznává do konce sezony 2026–27. V Kanadě vyžaduje Hockey Canada chránič krku s certifikací BNQ v mládežnickém a ženském hokeji. Mezi běžné certifikace a normy patří HECC, BNQ 9415-370 a ISO 10256-5, ale přijímané označení závisí na soutěži.\n\nJde o pravidla svazů, nikoli o jednotné pravidlo pro všechny hráče v dané zemi. Rodiče a hráči sami odpovídají za ověření aktuálních požadavků u příslušného národního či místního svazu, ligy a organizace před účastí. Používejte chránič podle pokynů a nestříhejte ani neupravujte jej. Žádný chránič neodstraní všechna rizika."
        }
      },
      {
        "id": "gloves",
        "heading": {
          "en": "Gloves",
          "sv": "Handskar",
          "no": "Hansker",
          "da": "Handsker",
          "fi": "Hanskat",
          "de": "Handschuhe",
          "fr": "Gants",
          "cs": "Rukavice"
        },
        "text": {
          "en": "Gloves should protect the fingers, hands and wrists while letting the player grip the stick and feel the puck. Try them with elbow pads; the cuffs should overlap without leaving a gap or blocking wrist movement.\n\nCEN/TS 15256:2005 includes test requirements for player hand protectors, but there is no universal label required everywhere. IIHF rules prohibit gloves with the palm cut away. Check palms, seams and padding: when the palm wears through, the glove’s game is over.",
          "sv": "Handskarna ska skydda fingrar, händer och handleder men ändå låta spelaren greppa klubban och känna pucken. Prova med armbågsskydden; muddarna ska överlappa utan glipa och utan att låsa handleden.\n\nCEN/TS 15256:2005 innehåller provningskrav för utespelares handskydd, men ingen märkning krävs överallt. IIHF-reglerna förbjuder handskar där handflatan skurits bort. Kontrollera handflata, sömmar och vaddering – när handflatan går igenom har handsken gjort sitt.",
          "no": "Prøv hanskene med albuebeskytterne. De skal beskytte hender og håndledd og samtidig gi godt grep og fingerbevegelse. Tekniske spesifikasjoner som CEN/TS 15256:2005 har tester for håndbeskyttelse, men ingen merking kreves overalt.\n\nHåndflaten skal være hel; bytt skadet polstring og sørg for at mansjetten dekker albuebeskytteren uten å blottlegge håndleddet.",
          "da": "Prøv handskerne med albuebeskytterne. De skal beskytte hænder og håndled og samtidig give godt greb og fingerbevægelse. Tekniske specifikationer som CEN/TS 15256:2005 omfatter test af håndbeskyttelse, men ingen mærkning kræves overalt.\n\nHåndfladen skal være hel; udskift beskadiget polstring, og lad manchetten dække albuebeskytteren uden at blotte håndleddet.",
          "fi": "Sovita hanskat kyynärsuojien kanssa. Niiden tulee suojata käsiä ja ranteita, mutta sallia ote ja sormien liike. CEN/TS 15256:2005:n kaltaiset eritelmät sisältävät käsisuojien testejä, mutta mitään merkintää ei vaadita kaikkialla.\n\nKämmenosan tulee olla ehjä; vaihda rikkinäinen pehmuste ja varmista, että hanskan varsi peittää kyynärsuojan jättämättä rannetta paljaaksi.",
          "de": "Probiere Handschuhe mit Ellbogenschützern an. Sie sollen Hände und Handgelenke schützen und zugleich Griff und Fingerbewegung ermöglichen. Technische Spezifikationen wie CEN/TS 15256:2005 enthalten Prüfungen für Handschutz, aber kein Zeichen ist überall vorgeschrieben.\n\nDie Handfläche muss intakt sein; beschädigte Polster ersetzen und darauf achten, dass die Stulpe den Ellbogenschützer überlappt, ohne das Handgelenk freizulassen.",
          "fr": "Essayez les gants avec les coudières. Ils doivent protéger mains et poignets tout en permettant une bonne prise et le mouvement des doigts.\n\nDes spécifications comme CEN/TS 15256:2005 prévoient des essais pour les protections des mains, sans marquage exigé partout. Gardez la paume intacte, remplacez le rembourrage abîmé et vérifiez que le gant recouvre la coudière sans laisser le poignet exposé.",
          "cs": "Rukavice zkoušejte s loketními chrániči. Mají chránit ruce a zápěstí a umožnit pevný úchop i pohyb prstů. Technické specifikace jako CEN/TS 15256:2005 zahrnují zkoušky ochrany rukou, ale označení není vyžadováno všude.\n\nDlaň má zůstat celá; poškozené polstrování vyměňte a manžeta má překrývat loketní chránič bez odkrytého zápěstí."
        }
      },
      {
        "id": "mouthguard",
        "heading": {
          "en": "Mouthguard",
          "sv": "Tandskydd",
          "no": "Tannbeskytter",
          "da": "Tandbeskytter",
          "fi": "Hammassuoja",
          "de": "Mundschutz",
          "fr": "Protège-dents",
          "cs": "Chránič zubů"
        },
        "text": {
          "en": "A mouthguard should stay in place without constant biting and allow comfortable breathing and speech. Follow the fitting instructions; a guard that is loose, cracked or chewed flat belongs in the replacement pile.\n\nThere is no single ice-hockey certification required everywhere. Some competitions make mouthguards mandatory for particular age groups or visor categories. Check local rules and ask a dentist about fit concerns, especially for braces or a changing set of teeth.",
          "sv": "Ett tandskydd ska sitta kvar utan att spelaren måste bita fast det hela tiden och ska tillåta bekväm andning och tal. Följ instruktionerna för utprovning. Ett löst, sprucket eller söndertuggat skydd hör hemma i byteshögen.\n\nDet finns ingen gemensam ishockeycertifiering som krävs överallt. Vissa tävlingar kräver tandskydd för särskilda åldersklasser eller spelare med visir. Kontrollera lokala regler och fråga tandvården om passformen, särskilt vid tandställning eller växlande tänder.",
          "no": "Sjekk om tannbeskytter kreves for spillerens aldersgruppe og konkurranse. Følg produsentens anvisninger for tilpasning og vedlikehold. Tannbeskyttere har ingen felles hockeysertifisering.\n\nKrav varierer med alder og konkurranse; Hockey Canada kan for eksempel kreve tannbeskytter i klasser der halvt visir er tillatt. Sjekk ligareglene og bytt en skadet beskytter som sitter dårlig.",
          "da": "Kontrollér, om tandbeskytter kræves for spillerens aldersgruppe og turnering. Følg producentens anvisninger om tilpasning og pleje. Tandbeskyttere har ingen fælles hockeycertificering.\n\nKrav varierer efter alder og turnering; Hockey Canada kan f.eks. kræve tandbeskytter i klasser, hvor halvt visir er tilladt. Kontrollér ligareglerne, og udskift en beskadiget eller dårligt siddende beskytter.",
          "fi": "Tarkista pelaajan ikäryhmän ja kilpailun säännöistä, vaaditaanko hammassuojaa. Noudata valmistajan sovitus- ja huolto-ohjeita. Hammassuojille ei ole yhteistä jääkiekkosertifiointia.\n\nVaatimukset riippuvat iästä ja kilpailusta; Hockey Canada voi esimerkiksi edellyttää hammassuojaa sarjoissa, joissa puolivisiiri on sallittu. Tarkista sarjan säännöt ja vaihda vaurioitunut tai huonosti istuva suoja.",
          "de": "Prüfe, ob ein Mundschutz in der Altersgruppe und im Wettbewerb vorgeschrieben ist. Befolge die Anpassungs- und Pflegehinweise des Herstellers. Für Mundschützer gibt es keine einheitliche Eishockey-Zertifizierung.\n\nDie Regeln hängen von Alter und Wettbewerb ab; Hockey Canada kann sie etwa in Klassen verlangen, in denen ein Halbvisier erlaubt ist. Prüfe die Ligaregeln und ersetze beschädigte oder schlecht sitzende Schützer.",
          "fr": "Vérifiez si le protège-dents est obligatoire dans la catégorie d’âge et la compétition du joueur. Suivez les instructions du fabricant. Il n’existe pas de certification unique du protège-dents en hockey.\n\nLes règles varient selon l’âge et la compétition ; Hockey Canada peut l’exiger dans les catégories où la demi-visière est autorisée. Vérifiez le règlement de votre ligue et remplacez un protège-dents abîmé ou mal ajusté.",
          "cs": "Ověřte, zda je chránič zubů povinný v dané věkové kategorii a soutěži. Dodržujte pokyny výrobce k úpravě a údržbě. Pro chrániče zubů neexistuje jednotná hokejová certifikace.\n\nPožadavky se liší podle věku a soutěže; Hockey Canada je může vyžadovat například v kategoriích, kde je povoleno poloviční hledí. Ověřte pravidla ligy a poškozený či špatně padnoucí chránič vyměňte."
        }
      },
      {
        "id": "goalkeeper-equipment",
        "heading": {
          "en": "Goalkeeper equipment",
          "sv": "Målvaktsutrustning",
          "no": "Målvaktsutstyr",
          "da": "Målmandsudstyr",
          "fi": "Maalivahdin varusteet",
          "de": "Torwartausrüstung",
          "fr": "Équipement du gardien",
          "cs": "Brankářská výstroj"
        },
        "text": {
          "en": "Goalies use a different set of protective equipment from skaters. The mask, chest-and-arm protector, pants, leg pads, blocker and catching glove are designed for the goalie’s position and follow different fit and competition rules. Some items, such as a neck guard or pelvic protection, are shared categories but may need a goalie-specific model. Do not assume a skater version is interchangeable; check fit and local rules for the goalie’s age group.",
          "sv": "Målvakter använder en annan typ av skyddsutrustning än utespelare. Mask, bröst- och armskydd, målvaktsbyxor, benskydd, målvaktsstöt och plockhandske är utformade för målvaktsrollen och omfattas av särskilda krav på passform och tävlingsregler. Vissa skydd, som halsskydd och suspensoar, finns för båda rollerna men kan behöva vara särskilt utformade för målvakter. Utgå inte från att en utespelarmodell passar – kontrollera passform och regler för målvaktens åldersklass.",
          "no": "Målvakter bruker et annet sett med beskyttelsesutstyr enn utespillere. Maske, bryst- og armbeskytter, målvaktsbukse, leggbeskyttere, blokkering og fangsthanske er laget for målvaktsrollen og følger egne krav til passform og konkurranseregler. Noe utstyr, som hals- og susp, finnes for begge roller, men kan måtte være en egen målvaktsmodell. Ikke anta at en spillerutgave kan brukes om hverandre; sjekk passform og regler for målvaktens aldersklasse.",
          "da": "Målmænd bruger et andet sæt beskyttelsesudstyr end markspillere. Maske, bryst- og armbeskytter, målmandsbukser, benskinner, blokhandske og gribehandske er udviklet til målmandsrollen og følger særlige krav til pasform og turneringsregler. Noget udstyr, som hals- og skridtbeskyttelse, findes til begge roller, men kan kræve en særlig målmandsmodel. Gå ikke ud fra, at en spillerudgave kan bruges i stedet; kontrollér pasform og regler for målmandens aldersklasse.",
          "fi": "Maalivahdeilla on erilainen suojavarustesetti kuin kenttäpelaajilla. Maski, rinta- ja käsisuoja, maalivahdin housut, patjat, kilpi ja räpylä on suunniteltu maalivahdin rooliin, ja niihin sovelletaan omia istuvuus- ja kilpailusääntöjä. Osa varusteista, kuten kaula- ja alasuojat, on yhteisiä tuoteryhmiä, mutta maalivahti voi tarvita niistä oman mallin. Älä oleta pelaajamallin sopivan; tarkista istuvuus ja oman ikäluokan säännöt.",
          "de": "Torhüter tragen eine andere Schutzausrüstung als Feldspieler. Maske, Brust- und Armschutz, Torwarthose, Beinschoner, Stockhand und Fanghand sind für die Torwartposition entwickelt und unterliegen eigenen Passform- und Wettbewerbsregeln. Manche Ausrüstung, etwa Hals- und Tiefschutz, gibt es für beide Positionen, doch Torhüter benötigen möglicherweise eine eigene Ausführung. Gehe nicht davon aus, dass ein Spielermodell austauschbar ist; prüfe Passform und Regeln der Altersklasse.",
          "fr": "Les gardiens utilisent un équipement de protection différent de celui des joueurs de champ. Masque, plastron et protections des bras, pantalon, jambières, bloqueur et mitaine sont conçus pour le poste et soumis à des règles spécifiques d’ajustement et de compétition. Certaines protections, comme le protège-cou ou la coquille, existent pour les deux postes, mais un modèle adapté au gardien peut être nécessaire. Ne supposez pas qu’un modèle joueur convient aussi au gardien ; vérifiez l’ajustement et le règlement de sa catégorie d’âge.",
          "cs": "Brankáři používají jiný typ ochranné výstroje než hráči v poli. Maska, chránič hrudi a paží, kalhoty, betony, vyrážečka a lapačka jsou navrženy pro brankářskou pozici a podléhají zvláštním požadavkům na velikost a soutěžním pravidlům. Některé chrániče, například krku a rozkroku, se používají u obou rolí, ale brankář může potřebovat speciální model. Nepředpokládejte, že lze zaměnit výstroj pro hráče a brankáře; ověřte velikost a pravidla věkové kategorie."
        }
      },
      {
        "id": "goalkeeper-mask",
        "heading": {
          "en": "Goalkeeper mask",
          "sv": "Målvaktsmask",
          "no": "Målvaktsmaske",
          "da": "Målmandsmaske",
          "fi": "Maalivahdin maski",
          "de": "Torwartmaske",
          "fr": "Masque de gardien",
          "cs": "Maska brankáře"
        },
        "text": {
          "en": "A goalie mask must be designed for ice hockey and sized for the goaltender. The shell, cage, screws, straps and padding need to work together; check for cracks, loose hardware and corrosion before play. Never drill, bend or modify a damaged mask.\n\nASTM F1587 is used in HECC certification, and ISO 10256-4:2024 sets performance requirements and tests for goalie head and face protectors. Hockey Canada requires CSA-certified goalie head/face protection; USA Hockey requires HECC certification in youth play. Confirm that the exact mask and cage combination is accepted, and replace it as the maker directs.",
          "sv": "Målvaktsmasken ska vara avsedd för ishockey och rätt storlek för målvakten. Skal, galler, skruvar, remmar och vaddering måste fungera tillsammans. Kontrollera sprickor, lösa fästen och rost före spel. Borra, böj eller modifiera aldrig en skadad mask.\n\nASTM F1587 används inom HECC-certifiering, och ISO 10256-4:2024 anger provningskrav för målvakters huvud- och ansiktsskydd. Hockey Canada kräver CSA-certifierat huvud- och ansiktsskydd för målvakter; USA Hockey kräver HECC-certifiering i ungdomsspel. Kontrollera att exakt mask och galler godtas tillsammans och byt enligt tillverkarens råd.",
          "no": "Masken skal være laget for hockey og målvakten. Sjekk passform, gitter, stropper og skall jevnlig; følg produsentens råd om utskifting. For målvaktsmasker finnes ASTM F1587 for HECC-sertifisering og ISO 10256-4:2024 som internasjonal standard.\n\nHockey Canada krever CSA-sertifisert hode- og ansiktsbeskyttelse; USA Hockey krever HECC-sertifisering i ungdomshockey. Sjekk maske og gitter sammen. Ikke endre masken eller bruk den hvis den er skadet.\n\nKontroller skall, gitter, skruer og stropper før spill. Ikke bor, bøy eller reparer en skadet maske selv.",
          "da": "Masken skal være beregnet til hockey og målmanden. Kontrollér pasform, gitter, stropper og skal jævnligt; følg producentens råd om udskiftning. Til målmandsmasker findes ASTM F1587 for HECC-certificering og ISO 10256-4:2024 som international standard.\n\nHockey Canada kræver CSA-certificeret hoved- og ansigtsbeskyttelse; USA Hockey kræver HECC-certificering i ungdomshockey. Kontrollér maske og gitter sammen. Masken må ikke ændres eller bruges, hvis den er beskadiget.\n\nKontrollér skal, gitter, skruer og remme før spil. Bor, bøj eller reparér ikke selv en beskadiget maske.",
          "fi": "Maskin tulee olla jääkiekkoon ja maalivahdille tarkoitettu. Tarkista istuvuus, ristikko, hihnat ja kuori säännöllisesti; noudata valmistajan vaihto-ohjeita.\n\nMaalivahdin maskeille on HECC-sertifioinnissa ASTM F1587 ja kansainvälisenä standardina ISO 10256-4:2024. Hockey Canada edellyttää CSA-sertifioitua pää- ja kasvosuojaa; USA Hockey vaatii nuorten peleissä HECC-sertifioinnin. Tarkista maski ja ristikko yhdessä. Älä muokkaa vaurioitunutta maskia tai käytä sitä.\n\nTarkista kuori, ristikko, ruuvit ja hihnat ennen peliä. Älä poraa, taivuta tai korjaa vaurioitunutta maskia itse.",
          "de": "Die Maske muss für Hockey und den Torhüter bestimmt sein. Prüfe Sitz, Gitter, Riemen und Schale regelmäßig und beachte die Austauschhinweise des Herstellers. Für Torwartmasken gelten ASTM F1587 für die HECC-Zertifizierung und ISO 10256-4:2024 als internationale Norm.\n\nHockey Canada verlangt CSA-zertifizierten Kopf- und Gesichtsschutz; USA Hockey fordert bei Jugendspielen HECC-Zertifizierung. Prüfe Maske und Gitter gemeinsam. Nicht verändern und beschädigt nicht weiterverwenden.\n\nSchale, Gitter, Schrauben und Riemen vor dem Spiel prüfen. Eine beschädigte Maske nicht selbst bohren, biegen oder reparieren.",
          "fr": "Le masque doit être conçu pour le hockey et le gardien. Vérifiez régulièrement l’ajustement, la grille, les sangles et la coque ; suivez les consignes de remplacement du fabricant. Les masques de gardien relèvent notamment d’ASTM F1587 pour la certification HECC et d’ISO 10256-4:2024 comme norme internationale.\n\nHockey Canada exige une protection tête-visage CSA ; USA Hockey exige HECC en hockey jeunesse. Vérifiez le masque et la grille ensemble. Ne modifiez jamais un masque et n’utilisez pas un modèle endommagé.\n\nAvant le jeu, vérifiez la coque, la grille, les vis et les sangles. Ne percez, ne pliez et ne réparez pas vous-même un masque endommagé.",
          "cs": "Maska musí být určena pro hokej a brankáře. Pravidelně kontrolujte usazení, mřížku, pásky a skořepinu; řiďte se pokyny výrobce k výměně.\n\nPro brankářské masky platí ASTM F1587 pro certifikaci HECC a mezinárodní norma ISO 10256-4:2024. Hockey Canada vyžaduje ochranu hlavy a obličeje s certifikací CSA; USA Hockey vyžaduje HECC v mládežnickém hokeji. Kontrolujte masku a mřížku dohromady. Masku neupravujte ani nepoužívejte po poškození.\n\nPřed hrou zkontrolujte skořepinu, mřížku, šrouby a pásky. Poškozenou masku sami nevrtejte, neohýbejte ani neopravujte."
        }
      },
      {
        "id": "goalkeeper-chest-and-arm-protector",
        "heading": {
          "en": "Goalkeeper chest and arm protector",
          "sv": "Kombinat",
          "no": "Målvaktsvest",
          "da": "Målmandsvest",
          "fi": "Maalivahdin rintapanssari",
          "de": "Torwart-Brust- und Armschutz",
          "fr": "Plastron du gardien",
          "cs": "Brankářská vesta"
        },
        "text": {
          "en": "The chest-and-arm protector should cover the torso, shoulders and arms while allowing a full butterfly, a reach overhead and a comfortable stance. Try it with the goalie pants and jersey; watch that the shoulder caps stay in place when crouching.\n\nISO 10256-1:2024 sets general requirements for hockey protectors, not a universal certification for goalie chest pads. IIHF rules require a proportional, size-specific fit and limit certain shapes and added padding. Avoid home-made add-ons; fit and competition compliance matter more than looking extra bulky.",
          "sv": "Bröst- och armskyddet ska täcka bål, axlar och armar men ändå tillåta butterfly, höga räddningar och en bekväm grundposition. Prova tillsammans med målvaktsbyxor och tröja. Kontrollera att axelkåporna ligger kvar när målvakten går ner i låg position.\n\nISO 10256-1:2024 anger allmänna krav för hockeyskydd, men är ingen universell certifiering av målvaktens bröstskydd. IIHF-reglerna kräver proportionerlig passform efter målvaktens kropp och begränsar vissa former och extra vaddering. Undvik hemmabyggda tillägg – rätt passform och tävlingsregler slår extra bulk.",
          "no": "Sjekk at beskyttelsen dekker overkropp og armer og lar målvakten løfte og strekke armene komfortabelt. ISO 10256-1:2024 angir generelle testkrav for hockeybeskyttelse, men er ingen målvaktssertifisering alle ligaer krever.\n\nIIHF krever proporsjonal passform og at skulderkoppene ikke glir over skuldrene i lav stilling. Sjekk dekning og armbevegelse.\n\nTest full bevegelse i lav stilling og med armene over hodet. Skulderkoppene skal ikke skyves over skuldrene.",
          "da": "Kontrollér, at beskytteren dækker overkrop og arme og lader målmanden løfte og strække armene frit. ISO 10256-1:2024 fastsætter generelle testkrav til hockeybeskyttelse, men er ingen målmandscertificering, alle ligaer kræver.\n\nIIHF kræver proportional pasform og at skulderkapperne ikke glider over skuldrene i lav position. Kontrollér dækning og bevægelighed.\n\nAfprøv fuld bevægelighed i lav position og med armene over hovedet. Skulderkapperne må ikke skubbes over skuldrene.",
          "fi": "Varmista, että suoja peittää vartalon ja kädet ja sallii käsien nostamisen ja ojentamisen. ISO 10256-1:2024 sisältää jääkiekkosuojien yleisiä testivaatimuksia, mutta se ei ole kaikkien sarjojen vaatima maalivahdin suojan sertifiointi.\n\nIIHF edellyttää sopivaa kokoa ja ettei olkasuoja nouse olkapään yli kyykistyessä. Tarkista peittävyys ja käsien liikkuvuus.\n\nKokeile liikeradat torjunta-asennossa ja kädet ylhäällä. Olkasuojat eivät saa nousta olkapäiden yläpuolelle.",
          "de": "Der Schutz soll Rumpf und Arme abdecken und bequemes Heben und Strecken der Arme ermöglichen. ISO 10256-1:2024 enthält allgemeine Prüfanforderungen für Hockeyschützer, ist aber keine von allen Ligen verlangte Torwart-Zertifizierung.\n\nDie IIHF verlangt eine proportionale Passform; Schulterkappen dürfen in der Hocke nicht über die Schulter rutschen. Prüfe Abdeckung und Beweglichkeit.\n\nBewegungen in tiefer Haltung und mit erhobenen Armen testen. Schulterkappen dürfen nicht über die Schultern rutschen.",
          "fr": "La protection doit couvrir le torse et les bras tout en permettant de les lever et de les étendre confortablement. ISO 10256-1:2024 définit des essais généraux pour les protections de hockey, mais ne constitue pas une certification de plastron exigée partout.\n\nL’IIHF impose un ajustement proportionné ; les épaulières ne doivent pas remonter au-dessus des épaules en position accroupie. Vérifiez couverture et mobilité.\n\nTestez les mouvements en position basse et les bras levés. Les épaulières ne doivent pas remonter au-dessus des épaules.",
          "cs": "Chránič má krýt trup a paže a umožnit pohodlné zvedání a natažení rukou. ISO 10256-1:2024 stanovuje obecné zkoušky hokejových chráničů, není však certifikací brankářského chrániče vyžadovanou všemi ligami.\n\nIIHF požaduje přiměřenou velikost; ramenní chrániče nesmí při dřepu vyjíždět přes ramena. Ověřte krytí a pohyblivost.\n\nVyzkoušejte pohyb v nízkém postoji i se zvednutými pažemi. Ramenní chrániče nesmí vyjíždět nad ramena."
        }
      },
      {
        "id": "goalkeeper-pants",
        "heading": {
          "en": "Goalkeeper pants",
          "sv": "Målvaktsbyxor",
          "no": "Målvaktsbukse",
          "da": "Målmandsbukser",
          "fi": "Maalivahdin housut",
          "de": "Torwarthose",
          "fr": "Culotte de gardien",
          "cs": "Brankářské kalhoty"
        },
        "text": {
          "en": "Goalie pants have different padding and cut from player pants. Check waist, hip, tailbone and thigh coverage while the goalie moves through a butterfly and gets back up. They should work with the chest protector and leg pads, not trap them or leave gaps.\n\nThere is no single certification required across leagues. IIHF rules require size-specific, proportional pants and restrict added or altered padding. Check your competition’s rules before modifying anything, and replace damaged closures or compressed padding.",
          "sv": "Målvaktsbyxor har annan skärning och vaddering än utespelarbyxor. Kontrollera skyddet över midja, höfter, svanskota och lår när målvakten går ner i butterfly och reser sig igen. Byxorna ska fungera med bröstskydd och benskydd utan att klämma eller lämna glipor.\n\nDet finns ingen certifiering som krävs i alla ligor. IIHF-reglerna kräver proportionerlig storlek och begränsar extra eller ändrad vaddering. Kontrollera tävlingsreglerna innan något ändras och byt trasiga fästen eller hoptryckt vaddering.",
          "no": "Målvaktsbukser har annen polstring og passform enn spillerbukser. Sjekk dekningen ved midje, hofter og lår sammen med resten av målvaktsutstyret. Målvaktsbukser har ingen sertifisering som kreves i alle ligaer.\n\nIIHF krever riktig størrelse og begrenser ekstra eller endret polstring. Buksen skal dekke hofter og lår uten å hindre leggskinn eller målvaktsstilling.\n\nKontroller beskyttelsen når målvakten går ned i butterfly og reiser seg. Ikke legg til eller endre polstring uten godkjenning.",
          "da": "Målmandsbukser har anden polstring og pasform end spillerbukser. Kontrollér dækningen ved talje, hofter og lår med resten af målmandsudstyret. Målmandsbukser har ingen certificering, der kræves i alle ligaer.\n\nIIHF kræver korrekt størrelse og begrænser ekstra eller ændret polstring. Bukserne skal dække hofter og lår uden at genere benskinner eller målmandsstilling.\n\nKontrollér dækningen, når målmanden går ned i butterfly og rejser sig. Tilføj eller ændr ikke polstring uden godkendelse.",
          "fi": "Maalivahdin housujen pehmusteet ja leikkaus eroavat pelaajan housuista. Tarkista vyötärön, lantion ja reisien suojaus muun varustuksen kanssa. Maalivahdin housuille ei ole kaikissa sarjoissa vaadittavaa sertifiointia.\n\nIIHF edellyttää oikeaa kokoa ja rajoittaa lisättyä tai muutettua pehmustusta. Housujen tulee peittää lantio ja reidet haittaamatta patjoja tai torjunta-asentoa.\n\nTarkista peittävyys butterfly-asennossa ja ylös noustessa. Älä lisää tai muuta pehmusteita ilman hyväksyntää.",
          "de": "Torwarthosen sind anders gepolstert und geschnitten als Spielerhosen. Prüfe die Abdeckung von Taille, Hüften und Oberschenkeln mit der übrigen Ausrüstung. Für Torwarthosen gibt es keine ligaübergreifend vorgeschriebene Zertifizierung.\n\nDie IIHF verlangt eine passende Größe und begrenzt zusätzliche oder veränderte Polster. Die Hose soll Hüften und Oberschenkel schützen, ohne Beinschoner oder Haltung zu behindern.\n\nAbdeckung beim Butterfly und beim Aufstehen prüfen. Polster nicht ohne Genehmigung ergänzen oder verändern.",
          "fr": "Le pantalon du gardien a une coupe et un rembourrage différents. Vérifiez la couverture de la taille, des hanches et des cuisses avec le reste de l’équipement. Aucune certification des pantalons de gardien n’est exigée dans toutes les ligues.\n\nL’IIHF impose une taille adaptée et limite les rembourrages ajoutés ou modifiés. Le pantalon doit couvrir hanches et cuisses sans gêner les jambières ni la position du gardien.\n\nVérifiez la couverture en butterfly puis en se relevant. N’ajoutez ni ne modifiez de rembourrage sans autorisation.",
          "cs": "Kalhoty brankáře mají jiné vycpávky i střih než kalhoty hráče. Ověřte krytí pasu, boků a stehen s ostatní výstrojí. Pro brankářské kalhoty neexistuje certifikace vyžadovaná všemi ligami.\n\nIIHF vyžaduje správnou velikost a omezuje přidané či upravené polstrování. Kalhoty mají krýt boky a stehna a nepřekážet betonům ani postoji brankáře.\n\nOvěřte krytí při butterfly i při vstávání. Bez schválení polstrování nepřidávejte ani neupravujte."
        }
      },
      {
        "id": "goalkeeper-leg-pads",
        "heading": {
          "en": "Goalkeeper leg pads",
          "sv": "Målvaktsbenskydd",
          "no": "Målvaktens leggskinn",
          "da": "Målmandsbenskinner",
          "fi": "Maalivahdin patjat",
          "de": "Torwartschienen",
          "fr": "Jambières de gardien",
          "cs": "Betony"
        },
        "text": {
          "en": "Choose pads for the goalie’s height, leg shape and competition. They should stay aligned through a butterfly and recovery, with straps secure but not so tight that they restrict movement. Try them with the goalie pants and skates; the whole setup should move as one.\n\nGoalie pads are regulated mainly by competition measurements, not one universal certification. IIHF rules set a 28 cm maximum width when worn and restrict changes or add-ons. Other leagues may differ, so check the current rulebook before altering a pad.",
          "sv": "Välj benskydd efter målvaktens längd, benform och tävling. De ska ligga rätt genom butterfly och återgång, med remmarna fästa men inte så hårt att rörelsen hindras. Prova med målvaktsbyxor och skridskor – hela paketet ska röra sig tillsammans.\n\nMålvaktsbenskydd regleras främst med tävlingsspecifika mått, inte en gemensam certifiering. IIHF-reglerna anger högst 28 cm bredd när skyddet bärs och begränsar ändringar och tillägg. Andra ligor kan ha andra gränser; kontrollera aktuell regelbok innan skyddet byggs om.",
          "no": "Velg størrelse etter målvakt og konkurranse. Beskytterne skal sitte på plass under bevegelse og la målvakten gå ned i posisjon og reise seg.\n\nMålvaktsleggskinn reguleres av konkurransemål, ikke én felles sertifisering. IIHF setter maksbredden til 28 cm når skinnen bæres. Sjekk ligaens grenser, fest stroppene godt og ikke bygg om beskyttelsen.\n\nSjekk at stroppene holder beskytterne på plass uten å begrense bevegelsen. IIHF-reglene begrenser bredden til 28 cm.",
          "da": "Vælg størrelse efter målmand og turnering. Benskinnerne skal blive på plads under bevægelse og tillade målmanden at gå ned i position og rejse sig.\n\nMålmandsbenskinner reguleres med turneringsmål, ikke én fælles certificering. IIHF sætter maksimalbredden til 28 cm, når skinnen bæres. Kontrollér ligaens grænser, fastgør stropperne, og byg ikke om beskytteren.\n\nKontrollér, at remmene holder skinnerne på plads uden at begrænse bevægelsen. IIHF-reglerne begrænser bredden til 28 cm.",
          "fi": "Valitse koko maalivahdin ja kilpailun mukaan. Patjojen tulee pysyä paikoillaan ja sallia torjunta-asento sekä siitä palautuminen.\n\nMaalivahdin patjoja koskevat kilpailukohtaiset mitat, ei yhteinen sertifiointi. IIHF:n enimmäisleveys on 28 cm käytössä. Tarkista oman sarjasi rajat, kiinnitä hihnat hyvin äläkä lisää tai muuta osia.\n\nVarmista, että hihnat pitävät patjat paikallaan rajoittamatta liikettä. IIHF rajoittaa leveyden 28 senttimetriin.",
          "de": "Wähle die Größe passend zum Torhüter und Wettbewerb. Die Schoner sollen bei Bewegung sitzen bleiben und das Absenken und Aufrichten ermöglichen.\n\nTorwartschienen unterliegen Wettbewerbsmaßen, keiner allgemeinen Zertifizierung. Die IIHF begrenzt die Breite am getragenen Schoner auf 28 cm. Prüfe die Ligavorgaben, sichere die Riemen und verändere keine Teile.\n\nDie Riemen sollen die Beinschoner sichern, ohne die Bewegung einzuschränken. Die IIHF begrenzt die Breite auf 28 cm.",
          "fr": "Choisissez une taille adaptée au gardien et à la compétition. Les jambières doivent rester en place et permettre de s’accroupir puis de se relever.\n\nLes jambières de gardien sont régies par les dimensions de chaque compétition, pas par une certification unique. L’IIHF limite leur largeur à 28 cm une fois portées. Vérifiez votre règlement, fixez bien les sangles et ne les modifiez pas.\n\nLes sangles doivent maintenir les jambières sans limiter les mouvements. L’IIHF limite leur largeur à 28 cm.",
          "cs": "Zvolte velikost podle brankáře a soutěže. Betony mají držet na místě a umožnit přejít do zákroku i se z něj zvednout. Brankářské betony se řídí soutěžními rozměry, nikoli jednotnou certifikací.\n\nIIHF stanovuje maximální šířku 28 cm při nasazení. Ověřte limity ligy, upevněte pásky a součásti nepřidávejte ani neupravujte.\n\nPásky mají betony držet, ale nesmí omezovat pohyb. IIHF omezuje šířku na 28 cm."
        }
      },
      {
        "id": "goalkeeper-blocker",
        "heading": {
          "en": "Goalkeeper blocker",
          "sv": "Målvaktsstöt",
          "no": "Målvaktens blokk",
          "da": "Målmandens blokhandske",
          "fi": "Maalivahdin kilpi",
          "de": "Stockhand des Torwarts",
          "fr": "Bouclier du gardien",
          "cs": "Vyrážečka brankáře"
        },
        "text": {
          "en": "The blocker should protect the hand and wrist while letting the goalie hold and control the stick. Check that the hand cannot slide inside and that the thumb and wrist are covered through the full range of motion.\n\nThere is no universal blocker certification; competitions set construction and size limits. IIHF rules specify dimensions and require protective flaps to be secured. Keep fasteners and padding in good repair, and do not add material to gain extra coverage.",
          "sv": "Målvaktsstöten ska skydda hand och handled men låta målvakten hålla och styra klubban. Kontrollera att handen inte glider inuti och att tumme och handled är täckta genom hela rörelsen.\n\nDet finns ingen gemensam certifiering för målvaktsstötar; tävlingarna anger konstruktion och mått. IIHF-reglerna har måttgränser och kräver att skyddsklaffar sitter fast. Håll fästen och vaddering hela och lägg inte till material för att få extra täckning.",
          "no": "Sjekk at hånden sitter trygt og er beskyttet, og at målvakten kan holde og styre målvaktens kølle. Blokken har konkurransespesifikke krav til konstruksjon og mål, men ingen felles sertifisering.\n\nIIHF krever at klaffen over tommel og håndledd er festet og begrenser polstringen. Sjekk feste og passform så hånden ikke glir.\n\nHånden skal ikke gli inne i blokken, og tommel og håndledd må være dekket. Ikke legg til ekstra polstring.",
          "da": "Kontrollér, at hånden sidder sikkert og er beskyttet, og at målmanden kan holde og styre målmandsstaven. Blokkerhandsken har turneringsspecifikke krav til konstruktion og mål, men ingen fælles certificering.\n\nIIHF kræver fastgjort tommel-/håndledsflap og begrænser polstringen. Kontrollér fastgørelse og pasform, så hånden ikke glider.\n\nHånden må ikke glide inde i blokhandsken, og tommel og håndled skal være dækket. Tilføj ikke ekstra polstring.",
          "fi": "Varmista, että käsi on suojattu ja pysyy tukevasti ja että mailan hallinta onnistuu. Kilpeä koskevat kilpailukohtaiset rakenne- ja mittavaatimukset, ei yhteinen sertifiointi.\n\nIIHF edellyttää peukalo-/rannekläpän kiinnitystä ja rajoittaa pehmusteen kokoa. Tarkista kiinnitys ja istuvuus, jotta käsi ei liu’u.\n\nKäden ei pidä liukua kilvessä, ja peukalon sekä ranteen on oltava suojassa. Älä lisää pehmusteita.",
          "de": "Prüfe, ob die Hand sicher geschützt ist und der Torhüter den Torwartschläger halten und führen kann. Für den Stockhand gelten wettbewerbsspezifische Bau- und Maßregeln, aber keine allgemeine Zertifizierung.\n\nDie IIHF verlangt eine befestigte Daumen-/Handgelenkklappe und begrenzt die Polstermaße. Prüfe Halt und Sitz, damit die Hand nicht verrutscht.\n\nDie Hand darf im Stockhand nicht verrutschen; Daumen und Handgelenk müssen geschützt sein. Keine zusätzliche Polsterung anbringen.",
          "fr": "Vérifiez que la main est protégée et bien maintenue, et que le gardien peut tenir et manier sa crosse. Le bouclier est soumis aux règles de construction et de dimensions de chaque compétition, sans certification universelle.\n\nL’IIHF exige le rabat pouce-poignet fixé et limite le rembourrage. Vérifiez les attaches et l’ajustement pour éviter que la main ne glisse.\n\nLa main ne doit pas glisser dans le bouclier ; pouce et poignet doivent rester couverts. N’ajoutez pas de rembourrage.",
          "cs": "Ověřte, že ruka je chráněná a pevně usazená a brankář může držet a ovládat hokejku. Vyrážečka podléhá soutěžním pravidlům pro konstrukci a rozměry, nemá však jednotnou certifikaci.\n\nIIHF vyžaduje upevněnou klapku palce a zápěstí a omezuje polstrování. Zkontrolujte uchycení a usazení, aby ruka neklouzala.\n\nRuka se ve vyrážečce nesmí posouvat; palec a zápěstí musí být zakryté. Polstrování nepřidávejte."
        }
      },
      {
        "id": "goalkeeper-catching-glove",
        "heading": {
          "en": "Goalkeeper catching glove",
          "sv": "Målvaktens plockhandske",
          "no": "Keeperhanske",
          "da": "Målmandens gribehandske",
          "fi": "Maalivahdin räpylä",
          "de": "Fanghand des Torwarts",
          "fr": "Mitaine du gardien",
          "cs": "Lapačka brankáře"
        },
        "text": {
          "en": "The catching glove should fit the fingers and wrist securely, close smoothly and open without a struggle. Test the closure repeatedly with the glove on; a sticky pocket is frustrating in practice and less useful in a game.\n\nThere is no universal certification, but leagues set size and pocket limits. IIHF rules cap the glove perimeter and pocket measurements. Check your competition’s limits, inspect laces and seams, and do not alter the pocket beyond the rules.",
          "sv": "Plockhandsken ska sitta säkert runt fingrar och handled, stängas smidigt och gå att öppna utan kamp. Prova stängningen flera gånger med handsken på; en trög ficka är frustrerande på träning och mindre hjälpsam i match.\n\nDet finns ingen gemensam certifiering, men ligor har gränser för mått och ficka. IIHF-reglerna begränsar handskens omkrets och fickmått. Kontrollera tävlingens gränser, se över snörning och sömmar och ändra inte fickan utanför reglerna.",
          "no": "Sjekk at fingre og håndledd sitter trygt og at lukkingen fungerer. Målvakten skal kunne åpne og lukke hansken komfortabelt.\n\nPlukkhansken har konkurransespesifikke målgrenser, ikke én felles sertifisering. IIHF begrenser omkrets og lommestørrelse. Sjekk at hansken lukker godt, og at fingre og håndledd sitter trygt.\n\nPrøv åpning og lukking flere ganger og sjekk snøring og sømmer. Konkurranser kan ha grenser for størrelse og lomme.",
          "da": "Kontrollér, at fingre og håndled sidder sikkert, og at lukningen virker. Målmanden skal kunne åbne og lukke handsken bekvemt.\n\nGribehandsken har turneringsspecifikke målgrænser, ikke én fælles certificering. IIHF begrænser omkreds og lomme. Kontrollér, at den lukker ordentligt, og at fingre og håndled sidder sikkert.\n\nPrøv at åbne og lukke handsken flere gange, og kontrollér snøring og sømme. Turneringer kan have målgrænser for handske og lomme.",
          "fi": "Tarkista sormien ja ranteen istuvuus sekä kiinnityksen toiminta. Räpylän tulee avautua ja sulkeutua mukavasti. Kiinniottoräpylää koskevat kilpailukohtaiset mittarajat, ei yhteinen sertifiointi.\n\nIIHF rajoittaa ympärysmittaa ja taskua. Varmista, että räpylä sulkeutuu luotettavasti ja sormet sekä ranne istuvat tukevasti.\n\nKokeile avata ja sulkea räpylä useasti ja tarkista nauhat sekä saumat. Sarjoilla voi olla mittarajoja.",
          "de": "Prüfe Sitz an Fingern und Handgelenk sowie den Verschluss. Der Torhüter sollte den Fanghandschuh bequem öffnen und schließen können.\n\nFür den Fanghandschuh gelten wettbewerbsspezifische Maßgrenzen statt einer allgemeinen Zertifizierung. Die IIHF begrenzt Umfang und Fangtasche. Prüfe, ob er zuverlässig schließt und Finger sowie Handgelenk sicher sitzen.\n\nHandschuh mehrfach öffnen und schließen und Schnürung und Nähte prüfen. Wettbewerbe können Maße für Umfang und Fangtasche festlegen.",
          "fr": "Vérifiez l’ajustement des doigts et du poignet ainsi que la fermeture. Le gardien doit pouvoir ouvrir et fermer la mitaine confortablement.\n\nLa mitaine est soumise aux limites de dimensions de chaque compétition, sans certification universelle. L’IIHF limite le périmètre et la poche. Vérifiez qu’elle se ferme correctement et que doigts et poignet sont bien maintenus.\n\nOuvrez et fermez la mitaine plusieurs fois et vérifiez lacets et coutures. Les compétitions peuvent imposer des dimensions maximales.",
          "cs": "Zkontrolujte usazení prstů a zápěstí i zapínání. Brankář má být schopen lapačku pohodlně otevřít a zavřít.\n\nLapačku omezují soutěžní rozměry, nikoli jednotná certifikace. IIHF stanovuje limity obvodu a kapsy. Ověřte, že se spolehlivě zavírá a prsty i zápěstí bezpečně sedí.\n\nLapačku několikrát otevřete a zavřete a zkontrolujte šněrování i švy. Soutěže mohou omezovat rozměry a kapsu."
        }
      },
      {
        "id": "certifications-and-local-rules",
        "heading": {
          "en": "Certifications and local rules",
          "sv": "Certifieringar och lokala regler",
          "no": "Sertifiseringer og lokale regler",
          "da": "Certificeringer og lokale regler",
          "fi": "Sertifioinnit ja paikalliset säännöt",
          "de": "Zertifizierungen und örtliche Regeln",
          "fr": "Certifications et règles locales",
          "cs": "Certifikace a místní pravidla"
        },
        "text": {
          "en": "A standard describes how equipment is tested; a certification or approval shows that a particular product has passed a defined program. Neither guarantees that every league accepts it. HECC and ASTM marks are common in the United States; CSA standards are used in Canada; ISO and European standards may inform products elsewhere. The exact product, age group, competition and current label all matter.\n\nFor body protectors, CEN/TS 15256:2005 includes test requirements, while ISO 10256-1:2024 sets general requirements and test methods. Neither is automatically a league approval. Parents and players must check current rules with their federation, league and organization before buying or playing. A quick check now beats an awkward equipment inspection later.",
          "sv": "En standard beskriver hur utrustning provas. En certifiering eller ett godkännande visar att en viss produkt har klarat ett definierat program. Ingetdera garanterar att alla ligor godtar produkten. HECC- och ASTM-märkningar är vanliga i USA, CSA-standarder används i Kanada och ISO- och europeiska standarder kan ligga till grund för produkter på andra håll. Exakt produkt, åldersklass, tävling och aktuell märkning spelar roll.\n\nFör kroppsskydd innehåller CEN/TS 15256:2005 provningskrav, medan ISO 10256-1:2024 anger allmänna krav och provningsmetoder. Ingen av dem innebär automatiskt att en liga godkänner produkten. Spelare och föräldrar ansvarar för att före köp och spel kontrollera aktuella regler hos förbund, liga och organisation. En snabb kontroll nu är trevligare än en överraskning vid utrustningskontrollen.",
          "no": "Sertifisering gjelder bestemte produkter, og hvilken merking som godtas, avhenger av reglene. HECC sertifiserer ansiktsbeskyttelse for spillere etter ASTM F513 og hodebeskyttelse for målvakter etter ASTM F1587. I kamper godkjent av USA Hockey i USA kreves HECC-sertifisert ansiktsbeskyttelse i alle aldersklasser unntatt voksenklassen; en ungdomsmålvakts hjelm/maske må også være HECC-sertifisert. I Canada krever Hockey Canada CSA-sertifisert hjelm og kompatibel CSA-sertifisert ansiktsbeskyttelse, også sertifisert hode- og ansiktsbeskyttelse for målvakter. CSA-standardene omfatter Z262.1 for hockeyhjelmer og målvakters hode-/ansiktsbeskyttelse, og Z262.2 for ansiktsbeskyttelse. Påkrevd type avhenger av alder og posisjon.\n\nFor skulder-/brystbeskyttelse, albuebeskyttere, leggskinn, bukser, hansker og annen kroppsbeskyttelse angir regelbøkene vanligvis krav til passform, dekning, konstruksjon eller mål i stedet for én felles sertifisering. Dette er forbundsregler, ikke én regel for alle spillere i et land. Foreldre og spillere er selv ansvarlige for å kontrollere gjeldende krav hos nasjonalt eller lokalt forbund, liga og organisasjon før kjøp eller bruk. For utespilleres kroppsbeskyttelse angir CEN/TS 15256:2005 testkrav, og ISO 10256-1:2024 gir generelle krav til hockeybeskyttelse. En standard eller testmetode er ikke i seg selv en liga-godkjenning eller sertifiseringsmerking som kreves overalt.\n\nEn teststandard er ikke automatisk en godkjenning for spill. Sjekk alltid gjeldende regler for alder, liga og konkurranse.",
          "da": "Certificering gælder bestemte produkter, og hvilken mærkning der accepteres, afhænger af reglerne. HECC certificerer ansigtsbeskyttelse til spillere efter ASTM F513 og hovedbeskyttelse til målmænd efter ASTM F1587. I kampe godkendt af USA Hockey i USA kræves HECC-certificeret ansigtsbeskyttelse i alle aldersklasser undtagen voksenklassen; en ungdomsmålmands hjelm/maske skal også være HECC-certificeret. I Canada kræver Hockey Canada CSA-certificeret hjelm og kompatibel CSA-certificeret ansigtsbeskyttelse, også certificeret hoved- og ansigtsbeskyttelse til målmænd. CSA-standarderne omfatter Z262.1 for hockeyhjelme og målmænds hoved-/ansigtsbeskyttelse samt Z262.2 for ansigtsbeskyttelse. Den krævede type afhænger af alder og position.\n\nFor skulder-/brystbeskyttere, albuebeskyttere, benskinner, bukser, handsker og anden kropsbeskyttelse fastsætter regelsættene normalt krav til pasform, dækning, konstruktion eller mål frem for én fælles certificering. Det er forbundsregler, ikke én fælles regel for alle spillere i et land. Forældre og spillere er selv ansvarlige for at kontrollere de gældende krav hos deres nationale eller lokale forbund, liga og organisation før køb eller brug. For markspilleres kropsbeskyttelse fastsætter CEN/TS 15256:2005 testkrav, og ISO 10256-1:2024 indeholder generelle krav til hockeybeskyttelse. En standard eller testmetode er ikke i sig selv en liga-godkendelse eller certificeringsmærkning, der kræves overalt.\n\nEn teststandard er ikke automatisk en godkendelse til spil. Kontrollér altid de gældende regler for alder, liga og turnering.",
          "fi": "Sertifiointi koskee tiettyjä tuotteita, ja hyväksytty merkintä riippuu säännöistä. HECC sertifioi pelaajien kasvosuojia standardin ASTM F513 ja maalivahtien päänsuojia standardin ASTM F1587 mukaan. Yhdysvalloissa USA Hockeyn alaisissa otteluissa vaaditaan HECC-sertifioitu kasvosuoja kaikissa muissa kuin aikuisten ikäluokissa; myös nuoren maalivahdin kypärä/maski on sertifioitava HECC:n mukaan. Kanadassa Hockey Canada edellyttää CSA-sertifioitua kypärää ja siihen sopivaa CSA-sertifioitua kasvosuojaa, myös maalivahdin sertifioitua pää- ja kasvosuojaa. CSA-standardeihin kuuluvat Z262.1 jääkiekkokypärille ja maalivahdin pää-/kasvosuojille sekä Z262.2 kasvosuojille. Vaadittu tyyppi riippuu iästä ja pelipaikasta.\n\nOlka-/rintasuojiin, kyynärsuojuksiin, säärisuojiin, housuihin, hanskoihin ja muihin vartalosuojiin sääntökirjat asettavat yleensä istuvuutta, peittävyyttä, rakennetta tai mittoja koskevia vaatimuksia yhden yleisen sertifioinnin sijaan. Nämä ovat lajiliittojen sääntöjä, eivät kaikkia maan pelaajia koskeva yhteinen sääntö. Vanhemmat ja pelaajat vastaavat itse voimassa olevien vaatimusten tarkistamisesta kansalliselta tai paikalliselta liitolta, sarjalta ja organisaatiolta ennen ostoa tai käyttöä. Kenttäpelaajien vartalosuojille CEN/TS 15256:2005 määrittää testivaatimuksia, ja ISO 10256-1:2024 sisältää jääkiekkosuojien yleisiä vaatimuksia. Standardi tai testimenetelmä ei itsessään tarkoita sarjan hyväksyntää tai kaikkialla vaadittavaa sertifiointimerkintää.\n\nTestistandardi ei automaattisesti tarkoita pelihyväksyntää. Tarkista aina oman ikäluokan, sarjan ja kilpailun säännöt.",
          "de": "Zertifizierungen gelten für bestimmte Produkte; welche Kennzeichnung akzeptiert wird, hängt von den Regeln ab. HECC zertifiziert Gesichtsschutz für Spieler nach ASTM F513 und Kopfschutz für Torhüter nach ASTM F1587. Bei von USA Hockey sanktionierten Spielen in den USA ist HECC-zertifizierter Gesichtsschutz in allen Altersklassen außer der Erwachsenenklasse vorgeschrieben; auch der Helm/die Maske eines Jugendtorhüters muss HECC-zertifiziert sein. In Kanada verlangt Hockey Canada CSA-zertifizierte Helme und dazu passenden CSA-zertifizierten Gesichtsschutz, einschließlich zertifiziertem Kopf- und Gesichtsschutz für Torhüter. Zu den CSA-Normen gehören Z262.1 für Hockeyhelme und Kopf-/Gesichtsschutz für Torhüter sowie Z262.2 für Gesichtsschutz. Der vorgeschriebene Typ hängt von Alter und Position ab.\n\nFür Schulter-/Brustschutz, Ellbogenschützer, Schienbeinschoner, Hosen, Handschuhe und sonstige Polster legen Regelwerke in der Regel Anforderungen an Passform, Abdeckung, Bauweise oder Maße fest, aber keine allgemeine Zertifizierung. Dies sind Verbandsregeln und keine einheitliche Regel für alle Spieler eines Landes. Eltern und Spieler sind selbst dafür verantwortlich, vor dem Kauf oder der Nutzung die aktuellen Anforderungen beim nationalen oder örtlichen Verband, der Liga und Organisation zu prüfen. Für Körperschutz von Feldspielern legt CEN/TS 15256:2005 Prüfanforderungen fest; ISO 10256-1:2024 enthält allgemeine Anforderungen an Eishockey-Protektoren. Eine Norm oder Prüfmethode ist nicht automatisch eine Liga-Zulassung oder ein überall vorgeschriebenes Zertifizierungszeichen.\n\nEine Prüfnorm ist keine automatische Spielzulassung. Prüfe stets die aktuellen Regeln für Alter, Liga und Wettbewerb.",
          "fr": "La certification concerne des produits précis et le marquage accepté dépend du règlement. HECC certifie les protections faciales des joueurs selon ASTM F513 et les protections de tête des gardiens selon ASTM F1587. Aux États-Unis, les matchs sanctionnés par USA Hockey exigent une protection faciale certifiée HECC dans toutes les catégories sauf adultes ; le casque/masque d’un gardien jeune doit également être certifié HECC. Au Canada, Hockey Canada exige un casque certifié CSA et une protection faciale CSA compatible, y compris une protection de tête et de visage certifiée pour les gardiens. Les normes CSA comprennent Z262.1 pour les casques de hockey et les protections de tête/visage des gardiens, et Z262.2 pour les protections faciales. Le type requis dépend de l’âge et du poste.\n\nPour les épaulières/plastrons, coudières, jambières, pantalons, gants et autres rembourrages, les règlements fixent généralement des exigences d’ajustement, de couverture, de construction ou de dimensions plutôt qu’une certification unique. Ce sont des règles de fédérations, pas une règle commune à tous les joueurs d’un pays. Les parents et les joueurs sont eux-mêmes responsables de vérifier les exigences en vigueur auprès de leur fédération nationale ou locale, de leur ligue et de l’organisation avant l’achat ou l’utilisation. Pour les protections corporelles des joueurs de champ, CEN/TS 15256:2005 définit des exigences d’essai et ISO 10256-1:2024 des exigences générales pour les protections de hockey. Une norme ou méthode d’essai ne vaut pas homologation par une ligue ni certification exigée partout.\n\nUne norme d’essai n’équivaut pas à une autorisation de jouer. Vérifiez toujours les règles actuelles de l’âge, de la ligue et de la compétition.",
          "cs": "Certifikace se vztahuje na konkrétní výrobky a přijímané označení závisí na pravidlech. HECC certifikuje ochranu obličeje hráčů podle ASTM F513 a ochranu hlavy brankářů podle ASTM F1587. V USA se při zápasech pod záštitou USA Hockey vyžaduje ochrana obličeje s certifikací HECC ve všech kategoriích kromě dospělých; také helma/maska mladého brankáře musí mít certifikaci HECC. V Kanadě Hockey Canada vyžaduje helmy s certifikací CSA a kompatibilní ochranu obličeje CSA, včetně certifikované ochrany hlavy a obličeje brankářů. Mezi normy CSA patří Z262.1 pro hokejové helmy a ochranu hlavy/obličeje brankářů a Z262.2 pro ochranu obličeje. Požadovaný typ závisí na věku a pozici.\n\nU chráničů ramen/hrudníku, loktů, holení, kalhot, rukavic a dalšího polstrování stanovují pravidla obvykle požadavky na padnutí, krytí, konstrukci nebo rozměry, nikoli jednotnou certifikaci. Jde o pravidla svazů, nikoli o jednotné pravidlo pro všechny hráče v dané zemi. Rodiče a hráči sami odpovídají za ověření aktuálních požadavků u příslušného národního či místního svazu, ligy a organizace před nákupem nebo použitím. Pro chrániče těla hráčů v poli stanovuje CEN/TS 15256:2005 zkušební požadavky a ISO 10256-1:2024 obecné požadavky na hokejové chrániče. Norma či zkušební metoda sama o sobě neznamená schválení ligou ani certifikační označení vyžadované všude.\n\nZkušební norma není automatické schválení pro hru. Vždy ověřte aktuální pravidla věkové kategorie, ligy a soutěže."
        },
        "sourcesHeading": {
          "en": "Official sources and further reading",
          "sv": "Officiella källor och vidare läsning",
          "no": "Offisielle kilder og videre lesning",
          "da": "Officielle kilder og videre læsning",
          "fi": "Viralliset lähteet ja lisätietoa",
          "de": "Offizielle Quellen und weitere Informationen",
          "fr": "Sources officielles et ressources complémentaires",
          "cs": "Oficiální zdroje a další informace"
        },
        "sourcesIntro": {
          "en": "The sources below include rulebooks from the IIHF and national federations, equipment guidance from Hockey Canada, and information on standards and certification from ISO, CEN/CENELEC and HECC. Check the rules that apply to your country, federation, league, competition and age group.",
          "sv": "Källorna nedan omfattar regelböcker från IIHF och nationella förbund, utrustningsråd från Hockey Canada samt information om standarder och certifiering från ISO, CEN/CENELEC och HECC. Kontrollera de regler som gäller i ditt land, förbund, din liga, tävling och åldersklass.",
          "no": "Kildene nedenfor omfatter regelbøker fra IIHF og nasjonale forbund, utstyrsråd fra Hockey Canada samt informasjon om standarder og sertifisering fra ISO, CEN/CENELEC og HECC. Sjekk reglene som gjelder i ditt land, forbund, din liga, konkurranse og aldersklasse.",
          "da": "Kilderne nedenfor omfatter regelbøger fra IIHF og nationale forbund, udstyrsråd fra Hockey Canada samt information om standarder og certificering fra ISO, CEN/CENELEC og HECC. Kontrollér reglerne for dit land, forbund, din liga, turnering og aldersklasse.",
          "fi": "Alla oleviin lähteisiin kuuluvat IIHF:n ja kansallisten liittojen sääntökirjat, Hockey Canadan varusteohjeet sekä ISO:n, CEN/CENELECin ja HECC:n tiedot standardeista ja sertifioinnista. Tarkista oman maasi, liittosi, sarjasi, kilpailusi ja ikäluokkasi säännöt.",
          "de": "Die folgenden Quellen umfassen Regelbücher der IIHF und nationaler Verbände, Ausrüstungshinweise von Hockey Canada sowie Informationen zu Normen und Zertifizierung von ISO, CEN/CENELEC und HECC. Prüfe die Regeln für dein Land, deinen Verband, deine Liga, deinen Wettbewerb und deine Altersklasse.",
          "fr": "Les sources ci-dessous comprennent les règlements de l’IIHF et des fédérations nationales, les conseils d’équipement de Hockey Canada et les informations de l’ISO, du CEN/CENELEC et du HECC sur les normes et la certification. Vérifiez les règles de votre pays, fédération, ligue, compétition et catégorie d’âge.",
          "cs": "Níže najdete pravidla IIHF a národních svazů, doporučení Hockey Canada k výstroji a informace ISO, CEN/CENELEC a HECC o normách a certifikaci. Ověřte si pravidla své země, svazu, ligy, soutěže a věkové kategorie."
        },
        "sources": [
          {
            "href": "https://swehockey.se/spelare/spelare-aktiva/utrustning/",
            "labels": {
              "en": "Swedish Ice Hockey Association — Equipment rules (Swedish)",
              "sv": "Svenska Ishockeyförbundet – utrustningsregler",
              "no": "Sveriges Ishockeyforbund – utstyrsregler (svensk)",
              "da": "Sveriges Ishockeyforbund – udstyrsregler (svensk)",
              "fi": "Ruotsin jääkiekkoliitto – varustesäännöt (ruotsiksi)",
              "de": "Schwedischer Eishockeyverband – Ausrüstungsregeln (Schwedisch)",
              "fr": "Fédération suédoise de hockey – règles sur l’équipement (suédois)",
              "cs": "Švédský hokejový svaz – pravidla pro výstroj (švédsky)"
            }
          },
          {
            "href": "https://www.hockey.no/isbjornmodellen/klubb/klubbdrift/lover-regler-og-bestemmelser/spilleregler/",
            "labels": {
              "en": "Norwegian Ice Hockey Association — Rules (Norwegian)",
              "sv": "Norges Ishockeyforbund – regler (norska)",
              "no": "Norges Ishockeyforbund – spilleregler",
              "da": "Norges Ishockeyforbund – spilleregler",
              "fi": "Norjan jääkiekkoliitto – säännöt (norjaksi)",
              "de": "Norwegischer Eishockeyverband – Spielregeln (Norwegisch)",
              "fr": "Fédération norvégienne de hockey – règles (norvégien)",
              "cs": "Norský hokejový svaz – pravidla (norsky)"
            }
          },
          {
            "href": "https://www.finhockey.fi/tuomarille/saannot-ja-tulkinnat/saantokirja",
            "labels": {
              "en": "Finnish Ice Hockey Association — Rulebook 2026–27 (Finnish)",
              "sv": "Suomen Jääkiekkoliitto – sääntökirja 2026–27 (finska)",
              "no": "Finlands Ishockeyforbund – regelbok 2026–27 (finsk)",
              "da": "Finlands Ishockeyforbund – regelbog 2026–27 (finsk)",
              "fi": "Suomen Jääkiekkoliitto – sääntökirja 2026–27",
              "de": "Finnischer Eishockeyverband – Regelbuch 2026–27 (Finnisch)",
              "fr": "Fédération finlandaise de hockey – règlement 2026–27 (finnois)",
              "cs": "Finský hokejový svaz – pravidla 2026–27 (finsky)"
            }
          },
          {
            "href": "https://www.deb-online.de/download/416/offizielles-regelbuch-der-iihf/48288/iihf-rulebook-2026_2027.pdf",
            "labels": {
              "en": "German Ice Hockey Federation — 2026–27 rule updates (German)",
              "sv": "Deutscher Eishockey-Bund – regeländringar 2026–27 (tyska)",
              "no": "Deutscher Eishockey-Bund – regelendringer 2026–27 (tysk)",
              "da": "Deutscher Eishockey-Bund – regelændringer 2026–27 (tysk)",
              "fi": "Saksan jääkiekkoliitto – sääntömuutokset 2026–27 (saksaksi)",
              "de": "Deutscher Eishockey-Bund – Regeländerungen 2026–27",
              "fr": "Fédération allemande de hockey – mises à jour des règles 2026–27 (allemand)",
              "cs": "Německý hokejový svaz – změny pravidel 2026–27 (německy)"
            }
          },
          {
            "href": "https://www.hockeyfrance.com/wp-content/uploads/2026/05/06-Reglement-AS-2026.27_VF.pdf#page=19",
            "labels": {
              "en": "French Ice Hockey Federation — 2026–27 regulations (French)",
              "sv": "Franska ishockeyförbundet – tävlingsregler 2026–27 (franska)",
              "no": "Det franske ishockeyforbundet – konkurranseregler 2026–27 (fransk)",
              "da": "Det franske ishockeyforbund – turneringsregler 2026–27 (fransk)",
              "fi": "Ranskan jääkiekkoliitto – kilpailusäännöt 2026–27 (ranskaksi)",
              "de": "Französischer Eishockeyverband – Wettbewerbsregeln 2026–27 (Französisch)",
              "fr": "Fédération française de hockey sur glace – règlement des activités sportives 2026–27",
              "cs": "Francouzský hokejový svaz – soutěžní řád 2026–27 (francouzsky)"
            }
          },
          {
            "href": "https://ceskyhokej.cz/data/document/20260909/105552_0f15_Pravidla-2026-27.pdf",
            "labels": {
              "en": "Czech Ice Hockey Association — 2026–27 rulebook (Czech)",
              "sv": "Český hokej – pravidla 2026–27 (tjeckiska)",
              "no": "Český hokej – regler 2026–27 (tsjekkisk)",
              "da": "Český hokej – regler 2026–27 (tjekkisk)",
              "fi": "Tšekin jääkiekkoliitto – sääntökirja 2026–27 (tšekiksi)",
              "de": "Tschechischer Eishockeyverband – Regelbuch 2026–27 (Tschechisch)",
              "fr": "Fédération tchèque de hockey – règlement 2026–27 (tchèque)",
              "cs": "Český hokej – pravidla 2026–27"
            }
          },
          {
            "href": "https://content-delivery-api.iihf.com/media/urwiu40k/iihf-official-rule-book-2026-27.pdf",
            "labels": {
              "en": "IIHF Official Rulebook 2026–27 (English)",
              "sv": "IIHF:s officiella regelbok 2026–27 (engelska)",
              "no": "IIHFs offisielle regelbok 2026–27 (engelsk)",
              "da": "IIHF’s officielle regelbog 2026–27 (engelsk)",
              "fi": "IIHF:n virallinen sääntökirja 2026–27 (englanniksi)",
              "de": "Offizielles IIHF-Regelbuch 2026–27 (Englisch)",
              "fr": "Règlement officiel de l’IIHF 2026–27 (anglais)",
              "cs": "Oficiální pravidla IIHF 2026–27 (anglicky)"
            }
          },
          {
            "href": "https://www.usahockey.com/rulesandresources",
            "labels": {
              "en": "USA Hockey — current rules and rulebooks",
              "sv": "USA Hockey – aktuella regler och regelböcker",
              "no": "USA Hockey – gjeldende regler og regelbøker",
              "da": "USA Hockey – gældende regler og regelbøger",
              "fi": "USA Hockey – voimassa olevat säännöt ja sääntökirjat",
              "de": "USA Hockey – aktuelle Regeln und Regelbücher",
              "fr": "USA Hockey – règles et règlements en vigueur",
              "cs": "USA Hockey – aktuální pravidla a pravidlové příručky"
            }
          },
          {
            "href": "https://video.hockeycanada.ca/en-ca/hockey-programs/officiating/downloads",
            "labels": {
              "en": "Hockey Canada — current rules and rulebooks",
              "sv": "Hockey Canada – aktuella regler och regelböcker",
              "no": "Hockey Canada – gjeldende regler og regelbøker",
              "da": "Hockey Canada – gældende regler og regelbøger",
              "fi": "Hockey Canada – voimassa olevat säännöt ja sääntökirjat",
              "de": "Hockey Canada – aktuelle Regeln und Regelbücher",
              "fr": "Hockey Canada – règles et règlements en vigueur",
              "cs": "Hockey Canada – aktuální pravidla a pravidlové příručky"
            }
          },
          {
            "href": "https://hecc.org/for-consumers/certification-program-for-neck-laceration-protectors/",
            "labels": {
              "en": "HECC — neck laceration protector certification",
              "sv": "HECC – certifiering av skärskydd för halsen",
              "no": "HECC – sertifisering av skjærebeskyttelse for halsen",
              "da": "HECC – certificering af skærehalsbeskyttere",
              "fi": "HECC – kaulan viiltosuojien sertifiointi",
              "de": "HECC – Zertifizierung von Schnittschutz für den Hals",
              "fr": "HECC – certification des protections anti-coupure du cou",
              "cs": "HECC – certifikace chráničů proti pořezání krku"
            }
          },
          {
            "href": "https://www.hockeycanada.ca/en-ca/hockey-programs/players/essentials/equipment-fitting",
            "labels": {
              "en": "Hockey Canada — equipment fitting guide",
              "sv": "Hockey Canada – guide för utprovning av utrustning",
              "no": "Hockey Canada – veiledning for tilpasning av utstyr",
              "da": "Hockey Canada – vejledning i tilpasning af udstyr",
              "fi": "Hockey Canada – varusteiden sovitusopas",
              "de": "Hockey Canada – Leitfaden zur Ausrüstungsanpassung",
              "fr": "Hockey Canada – guide d’ajustement de l’équipement",
              "cs": "Hockey Canada – průvodce správným padnutím výstroje"
            }
          },
          {
            "href": "https://www.hockeycanada.ca/en-ca/hockey-programs/parents/faq",
            "labels": {
              "en": "Hockey Canada — required player equipment",
              "sv": "Hockey Canada – obligatorisk spelarutrustning",
              "no": "Hockey Canada – obligatorisk spillerutstyr",
              "da": "Hockey Canada – påkrævet spillerudstyr",
              "fi": "Hockey Canada – pelaajilta vaadittavat varusteet",
              "de": "Hockey Canada – vorgeschriebene Spielerausrüstung",
              "fr": "Hockey Canada – équipement obligatoire des joueurs",
              "cs": "Hockey Canada – povinná výstroj hráčů"
            }
          },
          {
            "href": "https://www.iso.org/standard/81482.html",
            "labels": {
              "en": "ISO 10256-1:2024 — general requirements for ice-hockey protectors",
              "sv": "ISO 10256-1:2024 – allmänna krav för hockeyskydd",
              "no": "ISO 10256-1:2024 – generelle krav til hockeybeskyttelse",
              "da": "ISO 10256-1:2024 – generelle krav til hockeybeskyttelse",
              "fi": "ISO 10256-1:2024 – jääkiekkosuojien yleiset vaatimukset",
              "de": "ISO 10256-1:2024 – allgemeine Anforderungen an Eishockey-Protektoren",
              "fr": "ISO 10256-1:2024 – exigences générales pour les protections de hockey",
              "cs": "ISO 10256-1:2024 – obecné požadavky na hokejové chrániče"
            }
          },
          {
            "href": "https://www.cencenelec.eu/news-events/news/2026/brief-news/2026-02-17/",
            "labels": {
              "en": "CEN/CENELEC — standards for ice-hockey equipment",
              "sv": "CEN/CENELEC – standarder för ishockeyutrustning",
              "no": "CEN/CENELEC – standarder for ishockeyutstyr",
              "da": "CEN/CENELEC – standarder for ishockeyudstyr",
              "fi": "CEN/CENELEC – jääkiekkovarusteiden standardit",
              "de": "CEN/CENELEC – Normen für Eishockeyausrüstung",
              "fr": "CEN/CENELEC – normes pour l’équipement de hockey sur glace",
              "cs": "CEN/CENELEC – normy pro hokejovou výstroj"
            }
          },
          {
            "href": "https://hecc.org/product-certification/certified-equipment/",
            "labels": {
              "en": "HECC — certified equipment list",
              "sv": "HECC – lista över certifierad utrustning",
              "no": "HECC – liste over sertifisert utstyr",
              "da": "HECC – liste over certificeret udstyr",
              "fi": "HECC – luettelo sertifioiduista varusteista",
              "de": "HECC – Liste zertifizierter Ausrüstung",
              "fr": "HECC – liste des équipements certifiés",
              "cs": "HECC – seznam certifikované výstroje"
            }
          },
          {
            "href": "https://www.cdc.gov/heads-up/safety/",
            "labels": {
              "en": "CDC HEADS UP — helmet fit and concussion safety",
              "sv": "CDC HEADS UP – hjälmpassform och säkerhet vid hjärnskakning",
              "no": "CDC HEADS UP – hjelmtilpasning og sikkerhet ved hjernerystelse",
              "da": "CDC HEADS UP – hjelmtilpasning og sikkerhed ved hjernerystelse",
              "fi": "CDC HEADS UP – kypärän istuvuus ja aivotärähdysturvallisuus",
              "de": "CDC HEADS UP – Helmpassform und Sicherheit bei Gehirnerschütterungen",
              "fr": "CDC HEADS UP – ajustement du casque et prévention des commotions",
              "cs": "CDC HEADS UP – správné nasazení helmy a bezpečnost při otřesu mozku"
            }
          }
        ]
      },
      {
        "id": "disclaimer",
        "heading": {
          "en": "Disclaimer",
          "sv": "Ansvarsfriskrivning",
          "no": "Ansvarsfraskrivelse",
          "da": "Ansvarsfraskrivelse",
          "fi": "Vastuuvapauslauseke",
          "de": "Haftungshinweis",
          "fr": "Avis de non-responsabilité",
          "cs": "Vyloučení odpovědnosti"
        },
        "text": {
          "en": "Hockey Tools provides general educational information, not medical or fitting advice. We do not certify or inspect equipment and cannot determine which rules apply to you.\n\nPlayers and parents are responsible for checking local requirements and for selecting, fitting, using and maintaining equipment. Follow the maker’s instructions and seek qualified help when fit or damage is uncertain. To the extent permitted by law, Hockey Tools accepts no responsibility for equipment choices, rule compliance or injuries connected with using this information or equipment.",
          "sv": "Hockey Tools ger allmän information för utbildningssyfte, inte medicinska råd eller personlig utprovning. Vi certifierar eller kontrollerar inte utrustning och kan inte avgöra vilka regler som gäller för dig.\n\nSpelare och föräldrar ansvarar för att kontrollera lokala krav samt välja, prova ut, använda och underhålla utrustningen. Följ tillverkarens instruktioner och ta hjälp av kunnig personal om passform eller skador är osäkra. I den utsträckning lagen tillåter tar Hockey Tools inget ansvar för utrustningsval, regelefterlevnad eller skador med koppling till användningen av informationen eller utrustningen.",
          "no": "Hockey Tools gir kun generell opplæringsinformasjon. Vi sertifiserer, kontrollerer eller tilpasser ikke utstyr, gir ikke medisinske råd og avgjør ikke hvilke regler som gjelder for deg.\n\nDu er ansvarlig for å kontrollere gjeldende lokale krav og for å velge, tilpasse, bruke og vedlikeholde utstyret. Så langt loven tillater det, påtar Hockey Tools seg ikke ansvar for utstyrsvalg, regeloverholdelse eller skader knyttet til bruk av informasjonen eller utstyret.\n\nSpillere og foreldre må selv sjekke lokale krav og sørge for riktig valg, tilpasning og vedlikehold av utstyret.",
          "da": "Hockey Tools leverer kun generel oplysning. Vi certificerer, kontrollerer eller tilpasser ikke udstyr, giver ikke medicinsk rådgivning og afgør ikke, hvilke regler der gælder for dig.\n\nDu er ansvarlig for at kontrollere de gældende lokale krav og for valg, pasform, brug og vedligeholdelse af dit udstyr. I det omfang loven tillader det, påtager Hockey Tools sig intet ansvar for udstyrsvalg, overholdelse af regler eller skader forbundet med brugen af oplysningerne eller udstyret.\n\nSpillere og forældre skal selv kontrollere lokale krav og sørge for korrekt valg, pasform og vedligeholdelse af udstyret.",
          "fi": "Hockey Tools tarjoaa vain yleistä opetuksellista tietoa. Emme sertifioi, tarkasta tai sovita varusteita, anna lääketieteellisiä neuvoja tai määritä sinuun sovellettavia sääntöjä.\n\nVastaat itse voimassa olevien paikallisten vaatimusten tarkistamisesta sekä varusteiden valinnasta, sovituksesta, käytöstä ja huollosta. Lain sallimissa rajoissa Hockey Tools ei vastaa varustevalinnoista, sääntöjen noudattamisesta tai tietojen tai varusteiden käyttöön liittyvistä vammoista.\n\nPelaajat ja vanhemmat vastaavat itse paikallisten vaatimusten tarkistamisesta sekä varusteiden valinnasta, sovituksesta ja huollosta.",
          "de": "Hockey Tools bietet ausschließlich allgemeine Bildungsinformationen. Wir zertifizieren, prüfen oder passen keine Ausrüstung an, geben keine medizinische Beratung und bestimmen nicht, welche Regeln für dich gelten. Du bist dafür verantwortlich, die aktuellen örtlichen Anforderungen zu prüfen und deine Ausrüstung auszuwählen, anzupassen, zu verwenden und zu pflegen.\n\nSoweit gesetzlich zulässig, übernimmt Hockey Tools keine Verantwortung für Ausrüstungsentscheidungen, die Einhaltung von Regeln oder Verletzungen im Zusammenhang mit der Nutzung dieser Informationen oder Ausrüstung.\n\nSpieler und Eltern müssen örtliche Vorgaben selbst prüfen und Ausrüstung passend auswählen, anpassen und pflegen.",
          "fr": "Hockey Tools fournit uniquement des informations générales à visée éducative. Nous ne certifions, n’inspectons ni n’ajustons l’équipement, ne donnons pas de conseils médicaux et ne déterminons pas les règles qui vous sont applicables.\n\nIl vous appartient de vérifier les exigences locales en vigueur et de choisir, ajuster, utiliser et entretenir votre équipement. Dans la mesure permise par la loi, Hockey Tools décline toute responsabilité concernant les choix d’équipement, le respect des règles ou les blessures liées à l’utilisation de ces informations ou de cet équipement.\n\nJoueurs et parents doivent vérifier les exigences locales et choisir, ajuster et entretenir eux-mêmes l’équipement.",
          "cs": "Hockey Tools poskytuje pouze obecné vzdělávací informace. Výstroj necertifikujeme, nekontrolujeme ani neupravujeme, neposkytujeme lékařské poradenství a neurčujeme, která pravidla se na vás vztahují.\n\nOdpovídáte za ověření aktuálních místních požadavků i za výběr, přizpůsobení, používání a údržbu vybavení. V rozsahu povoleném zákonem Hockey Tools nenese odpovědnost za výběr vybavení, dodržení pravidel ani zranění související s používáním těchto informací či vybavení.\n\nHráči a rodiče sami odpovídají za ověření místních požadavků, výběr, nastavení i údržbu výstroje."
        }
      }
    ],
    languages: {
      en: { title: "Hockey equipment", seoTitle: "Hockey Equipment for Players and Goalies", description: "Explore hockey protective gear and clothing for players and goalies, with practical guidance on fit, coverage, certifications and rules.", contentsTitle: "On this page", intro: "Explore protective equipment and clothing for hockey players and goalies, from base layers and helmets to goalie pads and gloves.", body: "Good protection should move with you, not slow you down or leave a gap that looks like an open door. Start with fit, coverage, certifications and the rules that apply to your league, then try the full setup together in a skating, bending and reaching stance. The goal is simple: keep every piece in place when the game gets busy, without turning your equipment into a penalty. Sticks and skates have their own guides." },
      sv: { title: "Hockeyutrustning", seoTitle: "Hockeyutrustning för utespelare och målvakter", description: "Guide till hockeyskydd och kläder för utespelare och målvakter. Läs om passform, täckning, certifieringar och regler.", contentsTitle: "På den här sidan", intro: "Här hittar du skydd och kläder för både utespelare och målvakter, från underställ och hjälm till målvaktens benskydd och handskar.", body: "Bra skydd ska följa med i rörelsen – inte bromsa dig eller lämna ett glapp som ser ut som en öppen dörr. Börja med passform, täckning, certifieringar och de tävlingsregler som gäller för din nivå, och prova sedan hela utrustningen tillsammans i åk-, böj- och sträckställning. Målet är enkelt: allt ska sitta kvar när spelet går fort utan att utrustningen blir ett nytt regelbrott. Klubbor och skridskor har sina separata guider." },
      no: { title: "Hockeyutstyr", seoTitle: "Hockeyutstyr for utespillere og målvakter", description: "Guide til hockeybeskyttelse og klær for utespillere og målvakter. Les om passform, dekning, sertifisering og regler.", contentsTitle: "På denne siden", intro: "Her finner du beskyttelse og klær for både utespillere og målvakter, fra undertøy og hjelm til målvaktens leggskinn og hansker.", body: "God beskyttelse skal følge bevegelsene dine – ikke bremse deg eller etterlate et gap som ser ut som en åpen dør. Start med passform, dekning, sertifiseringer og reglene som gjelder på ditt nivå, og prøv deretter hele utstyret sammen i en skøyte-, bøye- og strækkestilling. Målet er enkelt: alt skal holde seg på plass når tempoet øker, uten at utstyret i seg selv fører til regelbrudd. Køller og skøyter har egne guider." },
      da: { title: "Hockeyudstyr", seoTitle: "Hockeyudstyr til markspillere og målmænd", description: "Guide til hockeybeskyttelse og beklædning for markspillere og målmænd. Læs om pasform, dækning, certificering og regler.", contentsTitle: "På denne side", intro: "Her finder du beskyttelse og beklædning til både markspillere og målmænd, fra undertøj og hjelm til målmandens benskinner og handsker.", body: "God beskyttelse skal følge dine bevægelser – ikke bremse dig eller efterlade et hul, der ligner en åben dør. Start med pasform, dækning, certificeringer og de regler, der gælder på dit niveau, og prøv derefter hele udstyret sammen i en skøjte-, bøj- og strækstilling. Målet er enkelt: alt skal blive på plads, når tempoet stiger, uden at udstyret i sig selv bliver en regelovertrædelse. Stave og skøjter har separate guider." },
      fi: { title: "Jääkiekkovarusteet", seoTitle: "Jääkiekkovarusteet pelaajalle ja maalivahdille", description: "Opas kenttäpelaajan ja maalivahdin jääkiekkosuojiin ja -vaatteisiin. Tutustu istuvuuteen, peittävyyteen, sertifiointeihin ja sääntöihin.", contentsTitle: "Tällä sivulla", intro: "Tutustu kenttäpelaajan ja maalivahdin suojiin ja vaatteisiin alusasusta ja kypärästä maalivahdin patjoihin, kilpeen ja räpylään.", body: "Hyvän suojauksen pitää liikkua kanssasi – ei hidastaa sinua tai jättää aukkoa, joka näyttää avoimelta ovelta. Aloita istuvuudesta, peittävyydestä, sertifioinneista ja tasosi kilpailusäännöistä, ja kokeile sen jälkeen koko varusteryhmää luistelu-, taivutus- ja ojentautumisasennossa. Tavoite on yksinkertainen: jokainen osa pysyy paikallaan pelin kiihtyessä, eikä varusteesta tule uutta rangaistusta. Mailoille ja luistimille on omat oppaansa." },
      de: { title: "Hockeyausrüstung", seoTitle: "Eishockeyausrüstung für Feldspieler und Torhüter", description: "Schutzausrüstung und Kleidung für Feldspieler und Torhüter: Hinweise zu Passform, Abdeckung, Zertifizierungen und Regeln.", contentsTitle: "Auf dieser Seite", intro: "Entdecke Schutz und Kleidung für Feldspieler und Torhüter – von Unterwäsche und Helm bis zu Torwartschienen und Handschuhen.", body: "Guter Schutz bewegt sich mit dir – er bremst dich nicht aus und hinterlässt keine Lücke, die wie eine offene Tür wirkt. Beginne mit Passform, Abdeckung, Zertifizierungen und den Regeln für deine Spielklasse und probiere danach die komplette Ausrüstung in Skating-, Biege- und Greifposition. Das Ziel ist einfach: Alles bleibt auch bei hohem Tempo an Ort und Stelle, ohne dass die Ausrüstung selbst zu einem Regelverstoß wird. Für Schläger und Schlittschuhe gibt es eigene Ratgeber." },
      fr: { title: "Équipement de hockey", seoTitle: "Équipement de hockey : joueurs et gardiens", description: "Protections et vêtements des joueurs et gardiens de hockey : conseils d’ajustement, couverture, certifications et règles.", contentsTitle: "Sur cette page", intro: "Découvrez les protections et vêtements des joueurs de champ et des gardiens, du sous-vêtement et du casque aux jambières et gants du gardien.", body: "Une bonne protection doit suivre vos mouvements, pas vous ralentir ni laisser un espace qui ressemble à une porte ouverte. Commencez par l’ajustement, la couverture, les certifications et les règles propres à votre niveau, puis essayez l’ensemble de l’équipement en position de patinage, de flexion et d’étirement. Le but est simple : chaque pièce doit rester en place lorsque le rythme augmente, sans que l’équipement lui-même devienne une nouvelle infraction. Les crosses et les patins sont traités dans des guides séparés." },
      cs: { title: "Hokejová výstroj", seoTitle: "Hokejová výstroj pro hráče a brankáře", description: "Průvodce hokejovou výstrojí a oblečením pro hráče i brankáře: jak má výstroj sedět a krýt tělo, certifikace a pravidla.", contentsTitle: "Na této stránce", intro: "Prohlédněte si chrániče a oblečení hráčů v poli i brankářů, od spodní vrstvy a helmy po brankářské betony a rukavice.", body: "Dobrá ochrana má jít s vámi – nemá vás brzdit ani ponechávat mezery, které působí jako otevřené dveře. Začněte správným padnutím, krytím, certifikacemi a pravidly platnými pro vaši soutěž a poté vyzkoušejte celou výstroj v bruslařském, ohnutém i vzpaženém postoji. Cíl je jednoduchý: vše musí zůstat na místě i při rychlé hře, aniž by sama výstroj představovala nové porušení pravidel. Hokejkám a bruslím se věnují samostatní průvodci." }
    }
  }
];
