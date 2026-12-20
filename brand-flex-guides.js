"use strict";

const copy = {
  en: {
    title: "stick flex guide",
    intro: "Choose a starting flex, then check the length, flex and feel of the particular stick.",
    body: "Weight is only a starting point. Strength, height, shooting style and final stick length also matter.",
    calculate: "Calculate your starting flex",
    models: "Model differences and sources",
    check: "Before buying",
    tips: ["Check the printed flex, shaft dimensions, blade curve and available length on the exact model.", "Cutting generally makes a stick feel stiffer. The change varies by stick and amount cut; do not assume a fixed number of flex points per inch.", "Test shooting and puck control in your normal stance. Compare nearby flexes and change one variable at a time."],
    compare: "Compare other brand guides",
    faq: "Common questions",
    questions: ["Can two models with the same flex feel different?", "What happens when I cut a stick?"],
    answers: ["Yes. Kick point, construction and final length can change the feel. Compare the specific models rather than assuming a stiffness ranking.", "The shorter stick generally feels stiffer. The effect varies, so check the manufacturer's markings and test the stick before cutting."],
    source: "Manufacturer information"
  },
  sv: {
    title: "flexguide för hockeyklubbor",
    intro: "Hitta en startflex och kontrollera sedan längd, flex och känsla på den aktuella klubban.",
    body: "Vikten är bara en startpunkt. Även styrka, kroppslängd, skottstil och slutlig klubblängd spelar roll.",
    calculate: "Beräkna din startflex",
    models: "Modellskillnader och källor",
    check: "Kontrollera före köp",
    tips: ["Kontrollera tryckt flex, skaftmått, bladkurva och tillgänglig längd för den aktuella modellen.", "Kapning gör vanligtvis klubban styvare. Effekten varierar med klubba och kapning; räkna inte med ett fast antal flexenheter per tum.", "Prova skott och puckkontroll i din vanliga spelställning. Jämför närliggande flexvärden och ändra en sak i taget."],
    compare: "Jämför andra märkesguider",
    faq: "Vanliga frågor",
    questions: ["Kan två modeller med samma flex kännas olika?", "Vad händer när jag kapar en klubba?"],
    answers: ["Ja. Kickpunkt, konstruktion och slutlängd kan påverka känslan. Jämför de aktuella modellerna i stället för att anta en bestämd rangordning.", "En kortare klubba känns vanligtvis styvare. Effekten varierar, så kontrollera tillverkarens markeringar och prova klubban innan du kapar."],
    source: "Tillverkarens information"
  },
  no: {
    title: "flexguide for hockeykøller", intro: "Finn en startflex og sjekk lengde, flex og følelse på den aktuelle køllen.",
    body: "Vekten er bare et utgangspunkt. Styrke, høyde, skuddstil og endelig køllelengde spiller også inn.",
    calculate: "Beregn startflex",
    models: "Modellforskjeller og kilder", check: "Sjekk før kjøp",
    tips: ["Sjekk påtrykt flex, skaftmål, bladkurve og tilgjengelig lengde for modellen.", "Kapping gjør vanligvis køllen stivere. Effekten varierer med køllen og hvor mye som kappes; ikke regn med et fast antall flexpoeng per tomme.", "Prøv skudd og puckkontroll i vanlig spillestilling. Sammenlign nærliggende flexverdier og endre én ting om gangen."],
    compare: "Sammenlign andre merkeguider", faq: "Vanlige spørsmål",
    questions: ["Kan to modeller med samme flex føles ulike?", "Hva skjer når jeg kapper en kølle?"],
    answers: ["Ja. Bøyepunkt, konstruksjon og sluttlengde kan påvirke følelsen. Sammenlign de aktuelle modellene uten å anta en fast rangering.", "En kortere kølle føles vanligvis stivere. Effekten varierer, så sjekk produsentens merker og prøv køllen før kapping."], source: "Produsentens informasjon"
  },
  da: {
    title: "flexguide til hockeystave", intro: "Find en startflex, og kontrollér derefter længde, flex og følelse på den konkrete stav.",
    body: "Vægt er kun et udgangspunkt. Styrke, højde, skudstil og endelig stavlængde har også betydning.",
    calculate: "Beregn din startflex",
    models: "Modelforskelle og kilder", check: "Kontrollér før køb",
    tips: ["Kontrollér påtrykt flex, skaftmål, bladkurve og tilgængelig længde for modellen.", "Afkortning gør normalt staven stivere. Effekten varierer med staven og afkortningen; regn ikke med et fast antal flexpoint pr. tomme.", "Prøv skud og puckkontrol i din normale spillestilling. Sammenlign nærliggende flexværdier, og ændr én ting ad gangen."],
    compare: "Sammenlign andre mærkeguider", faq: "Ofte stillede spørgsmål",
    questions: ["Kan to modeller med samme flex føles forskellige?", "Hvad sker der, når jeg afkorter en stav?"],
    answers: ["Ja. Kickpunkt, konstruktion og slutlængde kan påvirke følelsen. Sammenlign de konkrete modeller uden at antage en fast rangorden.", "En kortere stav føles normalt stivere. Effekten varierer, så kontrollér producentens markeringer, og prøv staven før afkortning."], source: "Producentens oplysninger"
  },
  fi: {
    title: "jääkiekkomailan flexopas", intro: "Etsi lähtöflex ja tarkista sitten kyseisen mailan pituus, flex ja tuntuma.",
    body: "Paino on vain lähtökohta. Myös voima, pituus, laukaisutyyli ja mailan lopullinen pituus vaikuttavat.",
    calculate: "Laske lähtöflex",
    models: "Mallien erot ja lähteet", check: "Tarkista ennen ostoa",
    tips: ["Tarkista mallin merkitty flex, varren mitat, lavan käyryys ja saatavilla oleva pituus.", "Lyhentäminen tekee mailasta yleensä jäykemmän. Vaikutus riippuu mailasta ja lyhennyksestä; älä oleta kiinteää flexpisteiden muutosta tuumaa kohti.", "Kokeile laukauksia ja kiekonhallintaa tavallisessa peliasennossa. Vertaa läheisiä flexejä ja muuta yhtä asiaa kerrallaan."],
    compare: "Vertaa muiden merkkien oppaita", faq: "Usein kysyttyä",
    questions: ["Voivatko saman flexin mallit tuntua erilaisilta?", "Mitä tapahtuu, kun lyhennän mailaa?"],
    answers: ["Kyllä. Taipumiskohta, rakenne ja lopullinen pituus voivat vaikuttaa tuntumaan. Vertaa malleja olettamatta kiinteää jäykkyysjärjestystä.", "Lyhyempi maila tuntuu yleensä jäykemmältä. Vaikutus vaihtelee, joten tarkista valmistajan merkinnät ja kokeile mailaa ennen lyhentämistä."], source: "Valmistajan tiedot"
  },
  de: {
    title: "Flex-Ratgeber für Hockeyschläger", intro: "Finde einen Flex-Ausgangspunkt und prüfe Länge, Flex und Gefühl des konkreten Schlägers.",
    body: "Das Gewicht ist nur ein Ausgangspunkt. Auch Kraft, Körpergröße, Schussstil und endgültige Schlägerlänge zählen.",
    calculate: "Flex-Ausgangspunkt berechnen",
    models: "Modellunterschiede und Quellen", check: "Vor dem Kauf prüfen",
    tips: ["Prüfe Flexaufdruck, Schaftmaße, Blattkurve und verfügbare Länge des konkreten Modells.", "Kürzen lässt den Schläger meist steifer wirken. Die Änderung hängt vom Schläger und der Kürzung ab; rechne nicht mit festen Flexpunkten pro Zoll.", "Teste Schüsse und Puckkontrolle in deiner normalen Spielhaltung. Vergleiche benachbarte Flexwerte und ändere jeweils nur eine Sache."],
    compare: "Andere Markenratgeber vergleichen", faq: "Häufige Fragen",
    questions: ["Können sich zwei Modelle mit gleichem Flex unterschiedlich anfühlen?", "Was passiert beim Kürzen eines Schlägers?"],
    answers: ["Ja. Kickpunkt, Konstruktion und Endlänge können das Gefühl beeinflussen. Vergleiche konkrete Modelle, ohne eine feste Steifigkeitsrangfolge anzunehmen.", "Ein kürzerer Schläger fühlt sich meist steifer an. Der Effekt variiert; prüfe daher die Herstellermarkierungen und teste den Schläger vor dem Kürzen."], source: "Herstellerinformationen"
  },
  fr: {
    title: "Guide du flex des crosses de hockey", intro: "Trouvez un flex de départ, puis vérifiez la longueur, le flex et les sensations de la crosse choisie.",
    body: "Le poids n'est qu'un point de départ. La force, la taille, le style de tir et la longueur finale comptent aussi.",
    calculate: "Calculer votre flex de départ",
    models: "Différences entre modèles et sources", check: "À vérifier avant l'achat",
    tips: ["Vérifiez le flex inscrit, les dimensions du manche, la courbe de palette et la longueur disponible du modèle.", "Raccourcir une crosse la rend généralement plus rigide. L'effet varie selon la crosse et la coupe ; ne supposez pas un nombre fixe de points de flex par pouce.", "Essayez les tirs et le contrôle de rondelle dans votre position habituelle. Comparez des flex voisins et ne changez qu'un élément à la fois."],
    compare: "Comparer les guides des autres marques", faq: "Questions fréquentes",
    questions: ["Deux modèles de même flex peuvent-ils produire des sensations différentes ?", "Que se passe-t-il si je raccourcis une crosse ?"],
    answers: ["Oui. Le point de flexion, la construction et la longueur finale peuvent changer les sensations. Comparez les modèles précis sans supposer un classement fixe de rigidité.", "Une crosse plus courte paraît généralement plus rigide. L'effet varie : vérifiez les marques du fabricant et essayez la crosse avant de la couper."], source: "Informations du fabricant"
  },
  cs: {
    title: "Průvodce flexem hokejek", intro: "Najděte výchozí flex a ověřte délku, flex a pocit z konkrétní hokejky.",
    body: "Hmotnost je pouze výchozím bodem. Záleží také na síle, výšce, stylu střelby a konečné délce hokejky.",
    calculate: "Vypočítat výchozí flex",
    models: "Rozdíly modelů a zdroje", check: "Před nákupem zkontrolujte",
    tips: ["U konkrétního modelu ověřte uvedený flex, rozměry shaftu, zahnutí čepele a dostupnou délku.", "Zkrácení obvykle způsobí, že hokejka působí tvrdší. Účinek závisí na hokejce a délce zkrácení; nepočítejte s pevným počtem bodů flexu na palec.", "Vyzkoušejte střelbu a ovládání puku v běžném postoji. Porovnejte blízké flexy a měňte vždy jen jednu věc."],
    compare: "Porovnat průvodce dalšími značkami", faq: "Časté otázky",
    questions: ["Mohou dva modely se stejným flexem působit odlišně?", "Co se stane při zkrácení hokejky?"],
    answers: ["Ano. Bod ohybu, konstrukce a konečná délka mohou změnit pocit. Porovnejte konkrétní modely bez předpokladu pevného pořadí tvrdosti.", "Kratší hokejka obvykle působí tvrdší. Účinek se liší, proto ověřte značky výrobce a před zkrácením hokejku vyzkoušejte."], source: "Informace výrobce"
  }
};

const brands = {
  TRUE: {
    slug: "true-stick-flex-chart",
    market: "ca",
    guide: {
      url: "https://www.true-sports.com/en-us/hockey/hockey-more-information/uflex-junior-sticks.html",
      description: {
        en: "TRUE's UFLEX fitting guide relates player height and weight to flex for the UFLEX youth range. It is not a chart for every TRUE stick; use it as guidance and check the specific model.",
        sv: "TRUE:s UFLEX-guide visar hur spelarens längd och vikt kan kopplas till flex för UFLEX-serien för unga spelare. Den gäller inte alla TRUE-klubbor; använd den som vägledning och kontrollera den aktuella modellen.",
        no: "TRUEs UFLEX-guide viser hvordan spillerens høyde og vekt kan knyttes til flex i UFLEX-serien for unge spillere. Den gjelder ikke alle TRUE-køller; bruk den som veiledning og sjekk modellen.",
        da: "TRUEs UFLEX-guide viser, hvordan spillerens højde og vægt kan knyttes til flex i UFLEX-serien til unge spillere. Den gælder ikke alle TRUE-stave; brug den som vejledning, og kontrollér modellen.",
        fi: "TRUEn UFLEX-opas yhdistää pelaajan pituuden ja painon nuorille suunnatun UFLEX-sarjan flexiin. Se ei koske kaikkia TRUEn mailoja; käytä sitä suuntaa antavasti ja tarkista kyseinen malli.",
        de: "TRUEs UFLEX-Ratgeber setzt Größe und Gewicht zum Flex der UFLEX-Reihe für junge Spieler in Beziehung. Er gilt nicht für alle TRUE-Schläger; nutze ihn zur Orientierung und prüfe das konkrete Modell.",
        fr: "Le guide UFLEX de TRUE relie la taille et le poids du joueur au flex de la gamme UFLEX pour les jeunes. Il ne concerne pas toutes les crosses TRUE : utilisez-le comme repère et vérifiez le modèle choisi.",
        cs: "Průvodce TRUE UFLEX spojuje výšku a hmotnost hráče s flexem řady UFLEX pro mladé hráče. Neplatí pro všechny hokejky TRUE; berte jej jako vodítko a ověřte konkrétní model."
      }
    },
    product: {
      name: "TRUE HZRDUS 5X5 Senior",
      url: "https://www.true-sports.com/en-ca/hockey/hzrdus-5x5-player-stick-sr.html",
      flex: [65, 75, 85, 95]
    },
    sources: [
      ["https://www.true-sports.com/en-ca/hockey/hzrdus-5x5-player-stick-sr.html", "TRUE HZRDUS 5X5"],
      ["https://www.true-sports.com/en-ca/true-catalyst-nitro-player-stick-youth-3.html", "TRUE Catalyst NITRO Senior"]
    ],
    models: {
      en: "TRUE describes the HZRDUS 5X5 as low-kick and the Catalyst NITRO senior stick as mid-kick. These descriptions concern those models, not every stick in either family.",
      sv: "TRUE beskriver HZRDUS 5X5 med låg kickpunkt och Catalyst NITRO senior med mellan-kickpunkt. Uppgifterna gäller dessa modeller, inte nödvändigtvis alla klubbor i serierna.",
      no: "TRUE beskriver HZRDUS 5X5 med lavt bøyepunkt og Catalyst NITRO senior med mellomhøyt. Opplysningene gjelder disse modellene, ikke nødvendigvis alle køller i seriene.",
      da: "TRUE beskriver HZRDUS 5X5 med lavt kickpunkt og Catalyst NITRO senior med mellem-kickpunkt. Oplysningerne gælder disse modeller, ikke nødvendigvis alle stave i serierne.",
      fi: "TRUE kuvaa HZRDUS 5X5:n matalan ja Catalyst NITRO seniorin keskikorkean taipumiskohdan malliksi. Tiedot koskevat näitä malleja, eivät välttämättä sarjojen kaikkia mailoja.",
      de: "TRUE beschreibt den HZRDUS 5X5 mit niedrigem und den Catalyst NITRO Senior mit mittlerem Kickpunkt. Dies gilt für diese Modelle, nicht unbedingt für alle Schläger der Reihen.",
      fr: "TRUE décrit la HZRDUS 5X5 avec un point de flexion bas et la Catalyst NITRO senior avec un point médian. Ces descriptions concernent ces modèles, pas nécessairement toute la gamme.",
      cs: "TRUE popisuje HZRDUS 5X5 s nízkým a Catalyst NITRO senior se středním bodem ohybu. Údaje platí pro tyto modely, nikoli nutně pro všechny hokejky daných řad."
    }
  },
  CCM: {
    slug: "ccm-stick-flex-chart",
    market: "us",
    guide: {
      url: "https://ccmhockey.com/en-fi/Hockeystick-Flex.html",
      description: {
        en: "CCM explains flex and fit in its guide. Its weight formula and numerical example conflict, so do not treat that formula as a verified recommendation; check the model and try the stick.",
        sv: "CCM förklarar flex och passform i sin guide. Viktformeln och räkneexemplet motsäger varandra, så använd inte formeln som en verifierad rekommendation; kontrollera modellen och prova klubban.",
        no: "CCM forklarer flex og tilpasning i guiden sin. Vektformelen og regneeksempelet motsier hverandre, så ikke bruk formelen som en bekreftet anbefaling; sjekk modellen og prøv køllen.",
        da: "CCM forklarer flex og pasform i sin guide. Vægtformlen og regneeksemplet modsiger hinanden, så brug ikke formlen som en bekræftet anbefaling; kontrollér modellen, og prøv staven.",
        fi: "CCM selittää oppaassaan flexiä ja sopivuutta. Painokaava ja laskuesimerkki ovat ristiriidassa, joten älä pidä kaavaa vahvistettuna suosituksena; tarkista malli ja kokeile mailaa.",
        de: "CCM erklärt Flex und Passform in seinem Ratgeber. Gewichtsformel und Rechenbeispiel widersprechen sich; behandle die Formel daher nicht als geprüfte Empfehlung, sondern prüfe das Modell und teste den Schläger.",
        fr: "CCM explique le flex et l'ajustement dans son guide. Sa formule fondée sur le poids contredit son exemple chiffré : ne la considérez pas comme une recommandation vérifiée ; vérifiez le modèle et essayez la crosse.",
        cs: "CCM ve svém průvodci vysvětluje flex a výběr hokejky. Vzorec podle hmotnosti odporuje číselnému příkladu, proto jej nepovažujte za ověřené doporučení; ověřte model a hokejku vyzkoušejte."
      }
    },
    product: {
      name: "CCM JetSpeed FT8 Senior",
      url: "https://us.ccmhockey.com/Sticks/Shop-All-Sticks/Jetspeed/191035995000.html",
      flex: [70, 75, 85]
    },
    otherProducts: [
      { name: "CCM JetSpeed FT8 Intermediate", url: "https://us.ccmhockey.com/Sticks/Shop-All-Sticks/Jetspeed/HSFT8-IN.html", flex: [55, 65] },
      { name: "CCM JetSpeed FT8 Junior", url: "https://us.ccmhockey.com/Sticks/Shop-All-Sticks/Jetspeed/HSFT8-JR.html", flex: [40, 50] }
    ],
    sources: [
      ["https://ccmhockey.com/en-dk/Hockeystick-Flex.html", "CCM Hockey Stick Flex"],
      ["https://us.ccmhockey.com/sticks.html", "CCM Sticks"]
    ],
    models: {
      en: "CCM describes Ribcor with a low kick point, JetSpeed with a hybrid kick point and Tacks with a mid kick point. Compare individual models rather than ranking their stiffness.",
      sv: "CCM beskriver Ribcor med låg kickpunkt, JetSpeed med hybridkickpunkt och Tacks med mellan-kickpunkt. Jämför enskilda modeller i stället för att rangordna styvheten.",
      no: "CCM beskriver Ribcor med lavt bøyepunkt, JetSpeed med hybridpunkt og Tacks med mellomhøyt bøyepunkt. Sammenlign enkeltmodeller uten å rangere stivheten.",
      da: "CCM beskriver Ribcor med lavt kickpunkt, JetSpeed med hybridpunkt og Tacks med mellem-kickpunkt. Sammenlign konkrete modeller uden at rangordne stivheden.",
      fi: "CCM kuvaa Ribcorin matalan, JetSpeedin hybridi- ja Tacksin keskikorkean taipumiskohdan malliksi. Vertaa yksittäisiä malleja asettamatta niitä jäykkyysjärjestykseen.",
      de: "CCM beschreibt Ribcor mit niedrigem, JetSpeed mit Hybrid- und Tacks mit mittlerem Kickpunkt. Vergleiche einzelne Modelle statt ihre Steifigkeit pauschal einzuordnen.",
      fr: "CCM décrit Ribcor avec un point de flexion bas, JetSpeed hybride et Tacks médian. Comparez les modèles précis plutôt que de classer leur rigidité.",
      cs: "CCM popisuje Ribcor s nízkým, JetSpeed s hybridním a Tacks se středním bodem ohybu. Porovnejte konkrétní modely místo obecného řazení podle tvrdosti."
    }
  },
  Bauer: {
    slug: "bauer-stick-flex-chart",
    market: "us",
    guide: {
      url: "https://www.bauer.com/pages/flex-guide-stick",
      description: {
        en: "Bauer's flex guide includes a calculator based on player height and weight. Bauer also notes that stick length depends on flex and that its recommendations are starting points, not rules.",
        sv: "Bauers flexguide innehåller en kalkylator som utgår från spelarens längd och vikt. Bauer påpekar också att klubblängden hänger ihop med flexen och att rekommendationerna är startpunkter, inte regler.",
        no: "Bauers flexguide har en kalkulator basert på spillerens høyde og vekt. Bauer påpeker også at køllelengden henger sammen med flexen, og at anbefalingene er utgangspunkter, ikke regler.",
        da: "Bauers flexguide indeholder en beregner baseret på spillerens højde og vægt. Bauer påpeger også, at stavlængden hænger sammen med flexen, og at anbefalingerne er udgangspunkter, ikke regler.",
        fi: "Bauerin flexoppaassa on pelaajan pituuteen ja painoon perustuva laskuri. Bauer huomauttaa myös, että mailan pituus liittyy flexiin ja että suositukset ovat lähtökohtia, eivät sääntöjä.",
        de: "Bauers Flex-Ratgeber enthält einen Rechner für Körpergröße und Gewicht. Bauer weist zudem darauf hin, dass die Schlägerlänge mit dem Flex zusammenhängt und Empfehlungen Ausgangspunkte, keine Regeln sind.",
        fr: "Le guide Bauer comprend un calculateur fondé sur la taille et le poids. Bauer précise aussi que la longueur dépend du flex et que ses recommandations sont des points de départ, pas des règles.",
        cs: "Průvodce Bauer obsahuje kalkulačku podle výšky a hmotnosti hráče. Bauer také uvádí, že délka hokejky souvisí s flexem a doporučení jsou výchozím bodem, nikoli pravidlem."
      }
    },
    product: {
      name: "MYBAUER VAPOR FLYLITE Senior",
      url: "https://www.bauer.com/products/mybauer-vapor-flylite-grip-stick-senior",
      flex: [65, 70, 77, 87],
      lengths: [60, 60, 62, 62]
    },
    otherProducts: [
      { name: "MYBAUER VAPOR FLYLITE Intermediate", url: "https://www.bauer.com/products/mybauer-vapor-flylite-stick-intermediate", flex: [55, 65], lengths: [58, 58] },
      { name: "MYBAUER VAPOR FLYLITE Junior", url: "https://www.bauer.com/products/mybauer-vapor-flylite-stick-junior", flex: [30, 40, 50], lengths: [50, 52, 54] }
    ],
    sources: [
      ["https://www.bauer.com/pages/flex-guide-stick", "Bauer Flex Guide"],
      ["https://www.bauer.com/blogs/learn/the-ultimate-hockey-stick-buying-guide", "Bauer Stick Buying Guide"]
    ],
    models: {
      en: "Bauer describes VAPOR as primarily low-kick and SUPREME as mid-kick. These are construction differences, not proof that one flex number is stiffer than another.",
      sv: "Bauer beskriver VAPOR som främst låg kickpunkt och SUPREME som mellan-kickpunkt. Det är skillnader i konstruktion, inte bevis för att samma flexvärde är styvare i den ena modellen.",
      no: "Bauer beskriver VAPOR som hovedsakelig lavt bøyepunkt og SUPREME som mellomhøyt. Dette er konstruksjonsforskjeller, ikke bevis for at samme flex er stivere i én modell.",
      da: "Bauer beskriver VAPOR som primært lavt kickpunkt og SUPREME som mellem-kickpunkt. Det er forskelle i konstruktion, ikke bevis for at samme flex er stivere i én model.",
      fi: "Bauer kuvaa VAPORin pääosin matalan ja SUPREMEn keskikorkean taipumiskohdan malliksi. Rakenne-erot eivät todista saman flexin olevan jäykempi toisessa mallissa.",
      de: "Bauer beschreibt VAPOR überwiegend mit niedrigem und SUPREME mit mittlerem Kickpunkt. Das sind Konstruktionsunterschiede und kein Beweis, dass derselbe Flexwert bei einem Modell steifer ist.",
      fr: "Bauer décrit VAPOR comme ayant principalement un point de flexion bas et SUPREME un point médian. Ces différences de construction ne prouvent pas qu'un même flex est plus rigide sur un modèle.",
      cs: "Bauer popisuje VAPOR převážně s nízkým a SUPREME se středním bodem ohybu. Jde o rozdíly konstrukce, nikoli důkaz, že stejný flex je u jednoho modelu tvrdší."
    }
  },
  Warrior: {
    slug: "warrior-stick-flex-chart",
    guide: {
      url: "https://www.warrior.com/en/guide/hockey-stick-buying-guide",
      description: {
        en: "Warrior's buying guide discusses flex, stick length and shaft fit. It recommends considering strength and shooting style as well as size; try the stick rather than choosing from a number alone.",
        sv: "Warriors köpguide tar upp flex, klubblängd och skaftets passform. Tillverkaren rekommenderar att även väga in styrka och skottstil; prova klubban i stället för att välja enbart efter en siffra.",
        no: "Warriors kjøpeguide tar opp flex, køllelengde og skaftets passform. Produsenten anbefaler også å vurdere styrke og skuddstil; prøv køllen i stedet for å velge bare etter et tall.",
        da: "Warriors købsguide handler om flex, stavlængde og skaftets pasform. Producenten anbefaler også at tage hensyn til styrke og skudstil; prøv staven i stedet for kun at vælge efter et tal.",
        fi: "Warriorin osto-opas käsittelee flexiä, mailan pituutta ja varren sopivuutta. Valmistaja kehottaa huomioimaan myös voiman ja laukaisutyylin; kokeile mailaa pelkän numeron sijaan.",
        de: "Warriors Kaufratgeber behandelt Flex, Schlägerlänge und Schaftpassform. Der Hersteller empfiehlt, auch Kraft und Schussstil zu berücksichtigen; teste den Schläger, statt nur nach einer Zahl zu wählen.",
        fr: "Le guide d'achat Warrior traite du flex, de la longueur et de la prise en main du manche. Le fabricant invite aussi à considérer la force et le style de tir : essayez la crosse plutôt que de choisir sur un chiffre seul.",
        cs: "Nákupní průvodce Warrior se věnuje flexu, délce hokejky a úchopu shaftu. Výrobce doporučuje zohlednit i sílu a styl střelby; hokejku vyzkoušejte místo výběru podle jediného čísla."
      }
    },
    product: {
      name: "Warrior Covert QR7 Pro Senior",
      url: "https://www.warrior.com/en/product/qr7-pro-75-sr",
      flex: [65, 75, 85]
    },
    otherProducts: [
      { name: "Warrior Covert QR7 Pro Intermediate", url: "https://www.warrior.com/en/product/qr7-pro-55-int", flex: [55, 65] },
      { name: "Warrior Covert QR7 Pro Junior", url: "https://www.warrior.com/en/product/qr7-pro-30-jr", flex: [30, 40] }
    ],
    sources: [
      ["https://www.warrior.com/en/product/qr7-pro-65-sr", "Warrior Covert QR7 Pro 65 SR"],
      ["https://www.warrior.com/en/product/qr7-pro-85-sr", "Warrior Covert QR7 Pro 85 SR"],
      ["https://www.warrior.com/en/product/qr7-pro-65-int", "Warrior Covert QR7 Pro 65 INT"],
      ["https://www.warrior.com/en/product/qr7-pro-40-jr", "Warrior Covert QR7 Pro 40 JR"],
      ["https://www.warrior.com/en/product/novium-3-65-sr", "Warrior Novium 3 65 SR"]
    ],
    models: {
      en: "Warrior describes the Covert QR7 Pro as a low-kick stick designed for a quick release; for the Novium 3, it describes a stiffer taper that lets the stick load higher up the shaft. Think of two different ways to load a shot, not a promise that either will shoot harder for you. Try both at a suitable length and let your own hands be the judge.",
      sv: "Warrior beskriver Covert QR7 Pro som en klubba med låg kickpunkt för ett snabbt avslut. För Novium 3 beskriver tillverkaren en styvare nedre del, vilket gör att klubban laddas högre upp på skaftet. Se det som två olika sätt att ladda skottet, inte som en garanti för hårdare skott. Prova båda i rätt längd och låt händerna avgöra.",
      no: "Warrior beskriver Covert QR7 Pro som en kølle med lavt bøyepunkt for rask avslutning. For Novium 3 beskriver produsenten en stivere nedre del, slik at køllen lades høyere opp på skaftet. Tenk på det som to ulike måter å lade skuddet på, ikke som en garanti for hardere skudd. Prøv begge i passende lengde og la hendene avgjøre.",
      da: "Warrior beskriver Covert QR7 Pro som en stav med lavt kickpunkt til en hurtig afslutning. For Novium 3 beskriver producenten en stivere nedre del, så staven lades højere oppe på skaftet. Se det som to måder at lade skuddet på, ikke som en garanti for hårdere skud. Prøv begge i passende længde, og lad hænderne afgøre det.",
      fi: "Warrior kuvaa Covert QR7 Pron matalan taipumiskohdan mailaksi nopeaan laukaisuun. Novium 3:ssa valmistaja kuvaa jäykempää alaosaa, jolloin maila latautuu ylempänä varressa. Ajattele näitä kahtena tapana ladata laukaus, älä takeena kovemmasta vedosta. Kokeile molempia sopivan pituisina ja anna käsien ratkaista.",
      de: "Warrior beschreibt den Covert QR7 Pro als Schläger mit niedrigem Kickpunkt für eine schnelle Schussabgabe. Beim Novium 3 beschreibt der Hersteller einen steiferen unteren Bereich, sodass sich der Schläger weiter oben im Schaft lädt. Das sind zwei Arten, einen Schuss zu laden – keine Garantie für härtere Schüsse. Probiere beide in passender Länge und lass deine Hände entscheiden.",
      fr: "Warrior décrit la Covert QR7 Pro comme une crosse à point de flexion bas conçue pour un tir rapide. Pour la Novium 3, le fabricant décrit une partie basse plus rigide qui charge la crosse plus haut sur le manche. Voyez-y deux façons de charger votre tir, pas une promesse de frapper plus fort. Essayez les deux à la bonne longueur et laissez vos mains décider.",
      cs: "Warrior popisuje Covert QR7 Pro jako hokejku s nízkým bodem ohybu pro rychlé vystřelení. U modelu Novium 3 výrobce popisuje tužší spodní část, takže se hokejka prohne výše na shaftu. Jsou to dva způsoby, jak při střele prohnout hokejku, nikoli záruka tvrdší střely. Vyzkoušejte obě ve vhodné délce a dejte na pocit v rukou."
    }
  }
};

const cuttingLabels = {
  en: "How cutting affects flex",
  sv: "Så påverkar kapning flexen",
  no: "Slik påvirker kapping flexen",
  da: "Sådan påvirker afkortning flexen",
  fi: "Näin lyhentäminen vaikuttaa flexiin",
  de: "So beeinflusst Kürzen den Flex",
  fr: "Comment la coupe affecte le flex",
  cs: "Jak zkrácení ovlivní flex"
};
const weightLabels = {
  en: "Flex guide by weight",
  sv: "Flexguide efter vikt",
  no: "Flexguide etter vekt",
  da: "Flexguide efter vægt",
  fi: "Flexopas painon mukaan",
  de: "Flexratgeber nach Gewicht",
  fr: "Guide du flex selon le poids",
  cs: "Průvodce flexem podle hmotnosti"
};
const officialCopy = {
  en: { heading: "Manufacturer's guidance", open: "Open the manufacturer's guide", examples: "Examples from one model", note: "These examples are not a complete range or flex recommendations. Check the linked model and size.", estimate: "Hockey Tools' calculator and weight guide are our own estimates, not manufacturer recommendations.", young: "For young players", youngAdvice: "Choose a shaft size and length that fit now, and try a flex the player can load without forcing the shot. Weight alone cannot determine the right stick." },
  sv: { heading: "Tillverkarens vägledning", open: "Öppna tillverkarens guide", examples: "Exempel från en modell", note: "Exemplen är inte ett fullständigt sortiment eller rekommenderade flexvärden. Kontrollera den länkade modellen och storleken.", estimate: "Hockey Tools kalkylator och viktguide är våra egna uppskattningar, inte tillverkarens rekommendationer.", young: "För unga spelare", youngAdvice: "Välj en skaftstorlek och längd som passar nu och prova en flex som spelaren kan böja utan att forcera skottet. Vikten ensam avgör inte vilken klubba som passar." },
  no: { heading: "Produsentens veiledning", open: "Åpne produsentens guide", examples: "Eksempler fra én modell", note: "Eksemplene er ikke et fullstendig sortiment eller anbefalte flexverdier. Sjekk den lenkede modellen og størrelsen.", estimate: "Hockey Tools' kalkulator og vektguide er våre egne anslag, ikke produsentens anbefalinger.", young: "For unge spillere", youngAdvice: "Velg en skaftstørrelse og lengde som passer nå, og prøv en flex spilleren kan bøye uten å tvinge frem skuddet. Vekten alene avgjør ikke hvilken kølle som passer." },
  da: { heading: "Producentens vejledning", open: "Åbn producentens guide", examples: "Eksempler fra én model", note: "Eksemplerne er ikke et komplet sortiment eller anbefalede flexværdier. Kontrollér den linkede model og størrelse.", estimate: "Hockey Tools' beregner og vægtguide er vores egne skøn, ikke producentens anbefalinger.", young: "For unge spillere", youngAdvice: "Vælg en skaftstørrelse og længde, som passer nu, og prøv en flex, spilleren kan bøje uden at forcere skuddet. Vægten alene afgør ikke, hvilken stav der passer." },
  fi: { heading: "Valmistajan ohjeet", open: "Avaa valmistajan opas", examples: "Esimerkkejä yhdestä mallista", note: "Esimerkit eivät ole täydellinen valikoima eivätkä flexsuosituksia. Tarkista linkitetty malli ja koko.", estimate: "Hockey Toolsin laskuri ja paino-opas ovat omia arvioitamme, eivät valmistajan suosituksia.", young: "Nuorille pelaajille", youngAdvice: "Valitse nyt sopiva varren koko ja pituus ja kokeile flexiä, jonka pelaaja pystyy taivuttamaan laukausta pakottamatta. Paino ei yksin ratkaise sopivaa mailaa." },
  de: { heading: "Hinweise des Herstellers", open: "Herstellerratgeber öffnen", examples: "Beispiele aus einem Modell", note: "Die Beispiele zeigen weder das vollständige Sortiment noch Flexempfehlungen. Prüfe das verlinkte Modell und die Größe.", estimate: "Der Rechner und der Gewichtsratgeber von Hockey Tools sind eigene Schätzungen, keine Herstellerempfehlungen.", young: "Für junge Spieler", youngAdvice: "Wähle eine jetzt passende Schaftgröße und Länge und teste einen Flex, den der Spieler ohne erzwungenen Schuss biegen kann. Das Gewicht allein bestimmt nicht den passenden Schläger." },
  fr: { heading: "Conseils du fabricant", open: "Ouvrir le guide du fabricant", examples: "Exemples pour un modèle", note: "Ces exemples ne représentent ni toute la gamme ni des recommandations de flex. Vérifiez le modèle et la taille indiqués dans les liens.", estimate: "Le calculateur et le guide selon le poids de Hockey Tools sont nos propres estimations, pas des recommandations du fabricant.", young: "Pour les jeunes joueurs", youngAdvice: "Choisissez une taille de manche et une longueur adaptées maintenant, puis essayez un flex que le joueur peut charger sans forcer son tir. Le poids seul ne détermine pas la crosse adaptée." },
  cs: { heading: "Pokyny výrobce", open: "Otevřít průvodce výrobce", examples: "Příklady jednoho modelu", note: "Příklady nepředstavují úplnou nabídku ani doporučené flexy. Ověřte model a velikost na odkazovaných stránkách.", estimate: "Kalkulačka a průvodce podle hmotnosti Hockey Tools jsou naše vlastní odhady, nikoli doporučení výrobce.", young: "Pro mladé hráče", youngAdvice: "Vyberte velikost shaftu a délku vhodnou nyní a vyzkoušejte flex, který hráč ohne bez nuceného pohybu při střelbě. Samotná hmotnost vhodnou hokejku neurčí." }
};
const marketCopy = {
  en: { us: "Product source market: USA.", ca: "Product source market: Canada." },
  sv: { us: "Produktkällans marknad: USA.", ca: "Produktkällans marknad: Kanada." },
  no: { us: "Produktkildens marked: USA.", ca: "Produktkildens marked: Canada." },
  da: { us: "Produktkildens marked: USA.", ca: "Produktkildens marked: Canada." },
  fi: { us: "Tuotelähteen markkina-alue: Yhdysvallat.", ca: "Tuotelähteen markkina-alue: Kanada." },
  de: { us: "Markt der Produktquelle: USA.", ca: "Markt der Produktquelle: Kanada." },
  fr: { us: "Marché de la source produit : États-Unis.", ca: "Marché de la source produit : Canada." },
  cs: { us: "Trh zdroje produktu: USA.", ca: "Trh zdroje produktu: Kanada." }
};
const tableCopy = {
  en: { model: "Model and size", flex: "Flex options", scroll: "Scroll sideways to see the whole table.", fitting: "TRUE UFLEX: examples from the fitting chart", fittingIntro: "These selected height and weight combinations come from TRUE's UFLEX chart with flex 15. Metric conversions are rounded. The chart applies to UFLEX, not every TRUE stick; follow the source for the full guidance.", height: "Player height", weight: "Player weight", chart: "View TRUE's UFLEX chart" },
  sv: { model: "Modell och storlek", flex: "Flexalternativ", scroll: "Scrolla i sidled för att se hela tabellen.", fitting: "TRUE UFLEX: exempel ur storleksdiagrammet", fittingIntro: "Dessa utvalda kombinationer av längd och vikt kommer från TRUE:s UFLEX-diagram med flex 15. Metriska omräkningar är avrundade. Diagrammet gäller UFLEX, inte alla TRUE-klubbor; se källan för hela vägledningen.", height: "Spelarens längd", weight: "Spelarens vikt", chart: "Se TRUE:s UFLEX-diagram" },
  no: { model: "Modell og størrelse", flex: "Flexalternativer", scroll: "Rull sidelengs for å se hele tabellen.", fitting: "TRUE UFLEX: eksempler fra størrelsesdiagrammet", fittingIntro: "Disse utvalgte kombinasjonene av høyde og vekt kommer fra TRUEs UFLEX-diagram med flex 15. Metriske omregninger er avrundet. Diagrammet gjelder UFLEX, ikke alle TRUE-køller; se kilden for hele veiledningen.", height: "Spillerens høyde", weight: "Spillerens vekt", chart: "Se TRUEs UFLEX-diagram" },
  da: { model: "Model og størrelse", flex: "Flexmuligheder", scroll: "Rul til siden for at se hele tabellen.", fitting: "TRUE UFLEX: eksempler fra størrelsesdiagrammet", fittingIntro: "Disse udvalgte kombinationer af højde og vægt kommer fra TRUEs UFLEX-diagram med flex 15. Metriske omregninger er afrundet. Diagrammet gælder UFLEX, ikke alle TRUE-stave; se kilden for hele vejledningen.", height: "Spillerens højde", weight: "Spillerens vægt", chart: "Se TRUEs UFLEX-diagram" },
  fi: { model: "Malli ja koko", flex: "Flexvaihtoehdot", scroll: "Näet koko taulukon vierittämällä sivusuunnassa.", fitting: "TRUE UFLEX: esimerkkejä koko-oppaasta", fittingIntro: "Nämä valitut pituuden ja painon yhdistelmät ovat TRUEn UFLEX-kaaviosta, jossa on flex 15. Metriset muunnokset on pyöristetty. Kaavio koskee UFLEXia, ei kaikkia TRUEn mailoja; katso koko ohje lähteestä.", height: "Pelaajan pituus", weight: "Pelaajan paino", chart: "Katso TRUEn UFLEX-kaavio" },
  de: { model: "Modell und Größe", flex: "Flexoptionen", scroll: "Seitlich scrollen, um die ganze Tabelle zu sehen.", fitting: "TRUE UFLEX: Beispiele aus der Größentabelle", fittingIntro: "Diese ausgewählten Kombinationen aus Größe und Gewicht stammen aus TRUEs UFLEX-Diagramm mit Flex 15. Metrische Umrechnungen sind gerundet. Das Diagramm gilt für UFLEX, nicht für alle TRUE-Schläger; die vollständige Orientierung steht in der Quelle.", height: "Körpergröße", weight: "Körpergewicht", chart: "TRUEs UFLEX-Diagramm ansehen" },
  fr: { model: "Modèle et taille", flex: "Flex proposés", scroll: "Faites défiler horizontalement pour voir tout le tableau.", fitting: "TRUE UFLEX : exemples du guide des tailles", fittingIntro: "Ces combinaisons choisies de taille et de poids proviennent du diagramme UFLEX de TRUE comprenant le flex 15. Les conversions métriques sont arrondies. Le diagramme concerne UFLEX, pas toutes les crosses TRUE ; consultez la source pour le guide complet.", height: "Taille du joueur", weight: "Poids du joueur", chart: "Voir le diagramme UFLEX de TRUE" },
  cs: { model: "Model a velikost", flex: "Varianty flexu", scroll: "Celou tabulku zobrazíte posunutím do strany.", fitting: "TRUE UFLEX: příklady z průvodce velikostmi", fittingIntro: "Tyto vybrané kombinace výšky a hmotnosti pocházejí z diagramu TRUE UFLEX s flexem 15. Metrické převody jsou zaokrouhlené. Diagram platí pro UFLEX, nikoli všechny hokejky TRUE; úplné pokyny najdete ve zdroji.", height: "Výška hráče", weight: "Hmotnost hráče", chart: "Zobrazit diagram TRUE UFLEX" }
};
const trueFittingPoints = [[44, 30, 15], [46, 40, 20], [48, 60, 30], [50, 80, 40], [56, 110, 50]];
const lengthCopy = {
  en: ["Stick length by flex", "Lengths are listed for this model by Bauer; metric conversions are rounded."],
  sv: ["Klubblängd per flex", "Längderna gäller denna modell enligt Bauer; metriska omräkningar är avrundade."],
  no: ["Køllelengde per flex", "Lengdene gjelder denne modellen ifølge Bauer; metriske omregninger er avrundet."],
  da: ["Stavlængde pr. flex", "Længderne gælder denne model ifølge Bauer; metriske omregninger er afrundet."],
  fi: ["Mailan pituus flexin mukaan", "Bauerin ilmoittamat pituudet koskevat tätä mallia; metriset muunnokset on pyöristetty."],
  de: ["Schlägerlänge je Flex", "Die Längen gelten laut Bauer für dieses Modell; metrische Umrechnungen sind gerundet."],
  fr: ["Longueur selon le flex", "Ces longueurs concernent ce modèle selon Bauer ; les conversions métriques sont arrondies."],
  cs: ["Délka hokejky podle flexu", "Délky podle Baueru platí pro tento model; metrické převody jsou zaokrouhlené."]
};

const additionalCopy = {
  en: {
    listed: "Manufacturer-listed flex options",
    caveat: "Listed on 20 December 2026. Options can change or vary by market, hand and blade curve; this is not a stock check.",
    youngLink: "Youth stick sizing guide",
    question: "How do I know if my flex is too stiff?",
    answer: "If you struggle to bend the stick in your normal shooting motion, try a nearby softer flex at the same final length. Compare control and feel before deciding.",
    review: "Reference links last checked 20 December 2026. No independent professional review has been completed."
  },
  sv: {
    listed: "Flexalternativ enligt tillverkaren",
    caveat: "Angivna vid kontroll den 20 december 2026. Alternativen kan ändras och variera med marknad, fattning och bladkurva; detta är ingen lagerkontroll.",
    youngLink: "Storleksguide för unga spelare",
    question: "Hur vet jag om flexen är för styv?",
    answer: "Om du har svårt att böja klubban i din vanliga skottrörelse kan du prova en närliggande mjukare flex med samma slutlängd. Jämför kontroll och känsla innan du bestämmer dig.",
    review: "Källänkar senast kontrollerade 20 december 2026. Ingen oberoende professionell granskning har genomförts."
  },
  no: {
    listed: "Flexalternativer oppgitt av produsenten",
    caveat: "Oppgitt ved kontroll 20. desember 2026. Alternativene kan endres og variere med marked, fatning og bladkurve; dette er ikke en lagerkontroll.",
    youngLink: "Størrelsesguide for unge spillere",
    question: "Hvordan vet jeg om flexen er for stiv?",
    answer: "Hvis du har problemer med å bøye køllen i din vanlige skuddbevegelse, kan du prøve en litt mykere flex med samme sluttlengde. Sammenlign kontroll og følelse før du bestemmer deg.",
    review: "Kildelenker sist kontrollert 20. desember 2026. Ingen uavhengig faglig gjennomgang er gjennomført."
  },
  da: {
    listed: "Flexmuligheder angivet af producenten",
    caveat: "Angivet ved kontrol den 20. december 2026. Mulighederne kan ændre sig og variere med marked, fatning og bladkurve; dette er ikke en lagerkontrol.",
    youngLink: "Størrelsesguide til unge spillere",
    question: "Hvordan ved jeg, om flexen er for stiv?",
    answer: "Hvis du har svært ved at bøje staven i din normale skudbevægelse, kan du prøve en lidt blødere flex med samme slutlængde. Sammenlign kontrol og følelse, før du beslutter dig.",
    review: "Kildelinks senest kontrolleret 20. december 2026. Der er ikke foretaget en uafhængig faglig gennemgang."
  },
  fi: {
    listed: "Valmistajan ilmoittamat flexvaihtoehdot",
    caveat: "Tiedot tarkistettiin 20. joulukuuta 2026. Vaihtoehdot voivat muuttua ja vaihdella markkina-alueen, kätisyyden ja lavan käyryyden mukaan; kyse ei ole varastosaldosta.",
    youngLink: "Nuorten mailan koko-opas",
    question: "Mistä tiedän, onko flex liian jäykkä?",
    answer: "Jos mailan taivuttaminen tavallisessa laukaisuliikkeessä on vaikeaa, kokeile hieman pehmeämpää flexiä samalla lopullisella pituudella. Vertaa hallintaa ja tuntumaa ennen päätöstä.",
    review: "Lähdelinkit tarkistettiin viimeksi 20. joulukuuta 2026. Riippumatonta ammattilaisarviointia ei ole tehty."
  },
  de: {
    listed: "Vom Hersteller angegebene Flexoptionen",
    caveat: "Stand der Prüfung: 20. Dezember 2026. Die Optionen können sich ändern und je nach Markt, Schusshand und Blattkurve unterscheiden; dies ist keine Bestandsprüfung.",
    youngLink: "Größenratgeber für junge Spieler",
    question: "Woran erkenne ich, dass mein Flex zu steif ist?",
    answer: "Fällt es dir schwer, den Schläger in deiner üblichen Schussbewegung zu biegen, probiere einen etwas weicheren Flex bei gleicher Endlänge. Vergleiche Kontrolle und Gefühl, bevor du dich entscheidest.",
    review: "Quellenlinks zuletzt am 20. Dezember 2026 geprüft. Eine unabhängige fachliche Prüfung hat nicht stattgefunden."
  },
  fr: {
    listed: "Flex indiqués par le fabricant",
    caveat: "Relevés le 20 décembre 2026. Les options peuvent changer et varier selon le marché, la latéralité et la courbe de palette ; ce n'est pas une vérification des stocks.",
    youngLink: "Guide des tailles pour jeunes joueurs",
    question: "Comment savoir si mon flex est trop rigide ?",
    answer: "Si vous avez du mal à fléchir la crosse dans votre mouvement de tir habituel, essayez un flex un peu plus souple à longueur finale égale. Comparez le contrôle et les sensations avant de choisir.",
    review: "Liens sources vérifiés pour la dernière fois le 20 décembre 2026. Aucun examen professionnel indépendant n'a été effectué."
  },
  cs: {
    listed: "Varianty flexu uvedené výrobcem",
    caveat: "Údaje ověřeny 20. prosince 2026. Varianty se mohou měnit a lišit podle trhu, držení a zahnutí čepele; nejde o kontrolu skladové dostupnosti.",
    youngLink: "Průvodce výběrem velikosti pro mladé hráče",
    question: "Jak poznám, že je flex příliš tvrdý?",
    answer: "Pokud máte problém hokejku ohnout při běžném pohybu při střelbě, vyzkoušejte o něco měkčí flex při stejné konečné délce. Před rozhodnutím porovnejte ovládání a pocit.",
    review: "Odkazy na zdroje byly naposledy zkontrolovány 20. prosince 2026. Neproběhla nezávislá odborná revize."
  }
};

function localizedTitle(brand, language) {
  const title = copy[language].title;
  if (language === "fr" || language === "cs") return `${title} ${brand}`;
  if (language === "fi" || language === "de") return `${brand}-${title}`;
  return `${brand} ${title}`;
}

const pages = Object.entries(brands).map(([brand, config]) => ({
  slug: config.slug,
  brandFlex: brand,
  links: ["flex-calculator", "best-stick-flex-by-weight", "hockey-stick-cutting-guide", "youth-hockey-stick-sizing-guide", ...Object.values(brands).filter((other) => other !== config).map((other) => other.slug)],
  languages: Object.fromEntries(Object.entries(copy).map(([language, text]) => [
    language, { title: localizedTitle(brand, language), description: `${localizedTitle(brand, language)}. ${text.intro}`, intro: text.intro, body: text.body }
  ]))
}));

function renderBrandFlexGuide(page, language, getPagePath, escapeHtml) {
  const text = copy[language];
  const extra = additionalCopy[language];
  const official = officialCopy[language];
  const table = tableCopy[language];
  const brand = brands[page.brandFlex];
  if (!text || !extra || !official || !table || !brand?.models[language] || !brand.guide.description[language]) throw new Error(`Missing brand guide content for ${page.slug} (${language}).`);
  const e = escapeHtml;
  const path = (slug) => getPagePath(language, slug);
  const productModels = [brand.product, ...(brand.otherProducts || [])];
  const hasLengths = productModels.some((product) => product.lengths);
  const products = productModels.map((product) => {
    if (hasLengths && (!product.lengths || product.lengths.length !== product.flex.length)) throw new Error(`Missing stick lengths for ${product.name}.`);
    const lengths = hasLengths ? `<td>${product.lengths.map((length, index) => `${product.flex[index]}: ${Math.round(length * 2.54)} cm (${length}&quot;)`).join("<br>")}</td>` : "";
    return `<tr><th scope="row"><a href="${e(product.url)}" target="_blank" rel="noopener noreferrer">${e(product.name)}</a></th><td>${product.flex.join(", ")}</td>${lengths}</tr>`;
  }).join("");
  const fittingRows = trueFittingPoints.map(([height, weight, flex]) =>
    `<tr><td>${Math.round(height * 2.54)} cm (${height}&quot;)</td><td>${Math.round(weight * 0.45359237)} kg (${weight} lb)</td><td>${flex}</td></tr>`
  ).join("");
  const trueFitting = page.brandFlex === "TRUE" ? `
    <section class="section intro-copy"><h2 id="true-fitting-table">${e(table.fitting)}</h2><p>${e(table.fittingIntro)}</p><p><a href="https://www.true-sports.com/media/wysiwyg/Fitting_Guide_Desktop.png" target="_blank" rel="noopener noreferrer">${e(table.chart)} →</a></p><p class="brand-flex-scroll-hint">${e(table.scroll)}</p><div class="table-wrap brand-flex-table-wrap" role="region" aria-labelledby="true-fitting-table" tabindex="0"><table><thead><tr><th scope="col">${e(table.height)}</th><th scope="col">${e(table.weight)}</th><th scope="col">Flex</th></tr></thead><tbody>${fittingRows}</tbody></table></div></section>` : "";
  const sources = brand.sources.map(([url, label]) => `<li><a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(text.source)}: ${e(label)}</a></li>`).join("");
  const comparisons = Object.entries(brands).filter(([name]) => name !== page.brandFlex)
    .map(([name, config]) => `<li><a href="${path(config.slug)}">${e(localizedTitle(name, language))}</a></li>`).join("");
  const questions = [...text.questions, extra.question].map((question, index) =>
    `<details><summary>${e(question)}</summary><p>${e(index < text.answers.length ? text.answers[index] : extra.answer)}</p></details>`
  ).join("");
  return `<article data-page-locale="${language}" lang="${language === "no" ? "nb" : language}">
    <header class="hero tool-hero brand-flex-hero"><div><h1>${e(page.languages[language].title)}</h1><p class="hero-copy">${e(text.intro)}</p><a class="button" href="${e(brand.guide.url)}" target="_blank" rel="noopener noreferrer">${e(official.open)} →</a></div></header>
    <section class="section table-section" aria-labelledby="brand-flex-guidance"><h2 id="brand-flex-guidance">${e(official.heading)}</h2><p>${e(brand.guide.description[language])}</p></section>
    <section class="section intro-copy"><h2 id="brand-model-table">${e(official.examples)}</h2><p>${e(official.note)}</p><p><strong>${e(extra.listed)}:</strong></p><p class="brand-flex-scroll-hint">${e(table.scroll)}</p><div class="table-wrap brand-flex-table-wrap" role="region" aria-labelledby="brand-model-table" tabindex="0"><table><thead><tr><th scope="col">${e(table.model)}</th><th scope="col">${e(table.flex)}</th>${hasLengths ? `<th scope="col">${e(lengthCopy[language][0])}</th>` : ""}</tr></thead><tbody>${products}</tbody></table></div>${hasLengths ? `<p>${e(lengthCopy[language][1])}</p>` : ""}${brand.market ? `<p>${e(marketCopy[language][brand.market])}</p>` : ""}<p>${e(extra.caveat)}</p></section>${trueFitting}
    <section class="section intro-copy"><p>${e(text.body)}</p><p>${e(official.estimate)}</p><p><a class="button button-secondary" href="${path("flex-calculator")}">${e(text.calculate)} →</a> <a class="button button-secondary" href="${path("best-stick-flex-by-weight")}">${e(weightLabels[language])} →</a></p><h2>${e(official.young)}</h2><p>${e(official.youngAdvice)}</p><a href="${path("youth-hockey-stick-sizing-guide")}">${e(extra.youngLink)} →</a></section>
    <section class="section intro-copy"><h2>${e(text.models)}</h2><p>${e(brand.models[language])}</p><ul>${sources}</ul><h2>${e(text.check)}</h2><ul class="check-list">${text.tips.map((tip) => `<li>${e(tip)}</li>`).join("")}</ul><p><a href="${path("hockey-stick-cutting-guide")}">${e(cuttingLabels[language])} →</a></p><h2>${e(text.compare)}</h2><ul>${comparisons}</ul></section>
    <section class="faq section"><h2>${e(text.faq)}</h2>${questions}</section>
  </article>`;
}

module.exports = { pages, renderBrandFlexGuide, reviewStatus: Object.fromEntries(Object.entries(additionalCopy).map(([language, text]) => [language, text.review])) };
