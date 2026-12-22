"use strict";

const page = {
  slug: "rink-ice-temperature-skate-sharpening",
  links: ["skate-guides", "skate-sharpening-guide"],
  languages: {
    en: {
      title: "Ice temperature and skate sharpening",
      description: "Learn what the ice-surface temperature can—and cannot—tell you about skate feel and hollow choice, with reliable references and a practical comparison method.",
      intro: "The temperature of the ice surface is our main concern here; rink air is a different measurement. Even colder ice does not automatically mean more glide—or dictate your hollow.",
      body: "Ice-surface temperature can influence friction between blade and ice, but resurfacing, traffic, speed, load and blade geometry matter too. Learn what a reading actually tells you and how to compare sessions without treating the rink thermostat as a sharpening chart."
    },
    sv: {
      title: "Isens temperatur och skridskoslipning",
      description: "Läs om vad isytans temperatur kan säga om känslan på isen och valet av skålradie – och vad den inte kan avgöra. Med pålitliga källor och en praktisk jämförelsemetod.",
      intro: "Här är det främst isytans temperatur som gäller; halluft är en annan mätning. Kallare is betyder inte automatiskt bättre glid – och bestämmer inte vilken skålradie du ska ha.",
      body: "Isytans temperatur kan påverka friktionen mellan skena och is, men även isvård, trafik, hastighet, belastning och skengeometri spelar in. Läs vad en mätning faktiskt säger och hur du jämför pass utan att göra halltermostaten till en slipningstabell."
    },
    no: {
      title: "Istemperatur og sliping av skøyter",
      description: "Les om hva temperaturen på isoverflaten kan si om skøytefølelse og valg av hulning – og hva den ikke kan avgjøre. Med pålitelige kilder og en praktisk sammenligningsmetode.",
      intro: "Her er det først og fremst temperaturen på isoverflaten som gjelder; halluft er en annen måling. Kaldere is betyr ikke automatisk bedre glid eller en bestemt hulning.",
      body: "Temperaturen på isoverflaten kan påvirke friksjonen mellom skøytejern og is, men ispreparering, trafikk, fart, belastning og geometri spiller også inn. Lær hva målingen faktisk forteller, og hvordan du sammenligner økter uten å gjøre halltermostaten til en slipeforskrift."
    },
    da: {
      title: "Isens temperatur og slibning af skøjter",
      description: "Læs, hvad temperaturen på isoverfladen kan fortælle om skøjtefølelse og valg af sliberadius – og hvad den ikke kan afgøre. Med pålidelige kilder og en praktisk sammenligningsmetode.",
      intro: "Her handler det først og fremmest om isoverfladens temperatur; halluft er en anden måling. Koldere is betyder ikke automatisk bedre glid eller en bestemt sliberadius.",
      body: "Temperaturen på isoverfladen kan påvirke friktionen mellem klinge og is, men isbehandling, trafik, fart, belastning og klingens geometri spiller også ind. Læs, hvad en måling faktisk fortæller, og hvordan du sammenligner træninger uden at gøre hallens termostat til en slibeplan."
    },
    fi: {
      title: "Jään lämpötila ja luistinten teroitus",
      description: "Lue, mitä jään pintalämpötila voi kertoa luistelutuntumasta ja teroitusuran valinnasta – ja mitä se ei ratkaise. Mukana luotettavia lähteitä ja käytännöllinen vertailutapa.",
      intro: "Tässä keskitytään ennen kaikkea jään pintalämpötilaan; halli-ilman lämpötila on eri mittaus. Kylmempi jää ei automaattisesti luista paremmin eikä määrää teroitusuraa.",
      body: "Jään pintalämpötila voi vaikuttaa terän ja jään väliseen kitkaan, mutta myös jään huolto, käyttömäärä, nopeus, kuormitus ja terän geometria vaikuttavat. Lue, mitä mittaus kertoo ja miten vertailet harjoituksia tekemättä hallin termostaatista teroitustaulukkoa."
    },
    de: {
      title: "Eistemperatur und Schlittschuhschliff",
      description: "Erfahre, was die Temperatur der Eisoberfläche über das Laufgefühl und die Wahl des Hohlschliffs aussagt – und was nicht. Mit verlässlichen Quellen und einer praktischen Vergleichsmethode.",
      intro: "Im Mittelpunkt steht hier die Temperatur der Eisoberfläche; die Hallenluft ist eine andere Messgröße. Kälteres Eis bedeutet nicht automatisch mehr Gleiten oder einen bestimmten Hohlschliff.",
      body: "Die Temperatur der Eisoberfläche kann die Reibung zwischen Kufe und Eis beeinflussen. Eisaufbereitung, Nutzung, Geschwindigkeit, Belastung und Kufengeometrie spielen ebenfalls eine Rolle. Erfahre, was ein Messwert aussagt und wie du Einheiten vergleichst, ohne das Thermostat zur Schleifberatung zu machen."
    },
    fr: {
      title: "Température de la glace et affûtage des patins",
      description: "Découvrez ce que la température de la surface de la glace indique sur les sensations et le choix du creux d’affûtage — et ce qu’elle ne permet pas de décider. Avec des sources fiables et une méthode pratique.",
      intro: "Cette page porte surtout sur la température de la surface de la glace ; celle de l’air de la patinoire est une autre mesure. Une glace plus froide ne garantit ni plus de glisse ni un creux précis.",
      body: "La température de surface peut influencer la friction entre la lame et la glace, mais le surfaçage, la fréquentation, la vitesse, la charge et la géométrie de la lame comptent aussi. Découvrez ce qu’indique réellement une mesure et comment comparer les séances sans transformer le thermostat en affûteur."
    },
    cs: {
      title: "Teplota ledu a broušení bruslí",
      description: "Zjistěte, co může teplota povrchu ledu napovědět o pocitu z jízdy a volbě žlábku – a co sama určit nemůže. S důvěryhodnými zdroji a praktickým postupem porovnání.",
      intro: "Zaměřujeme se hlavně na teplotu povrchu ledu; teplota vzduchu v hale je jiné měření. Chladnější led automaticky neznamená lepší skluz ani konkrétní žlábek.",
      body: "Teplota povrchu ledu může ovlivnit tření mezi nožem a ledem, roli však hraje také úprava a provoz ledu, rychlost, zatížení a geometrie nože. Zjistěte, co měření skutečně vypovídá a jak porovnat tréninky, aniž by se z termostatu stal brusič."
    }
  },
  sections: [
    {
      id: "which-temperature",
      heading: {
        en: "Measure the ice surface—not just the rink air",
        sv: "Mät isytan – inte bara halluften",
        no: "Mål isoverflaten – ikke bare halluften",
        da: "Mål isoverfladen – ikke kun halluften",
        fi: "Mittaa jään pintaa – älä vain halli-ilmaa",
        de: "Die Eisoberfläche messen – nicht nur die Hallenluft",
        fr: "Mesurer la surface de la glace, pas seulement l’air",
        cs: "Měřte povrch ledu, ne pouze vzduch v hale"
      },
      text: {
        en: "For skate feel, the most relevant number is the temperature at the ice surface—the layer your blade meets. A sensor inside or beneath the ice measures something else, and a rink-air reading is not a surface reading. Note the measurement point, method and time, especially whether the ice was measured before or after resurfacing.\n\nRink air still matters to ice-making: the IIHF Ice Rink Guide treats air and ice as distinct operating conditions, and air temperature and movement affect the heat load on the ice. But for this article, air temperature is supporting context, not the headline statistic. Ask rink staff what their display actually measures; a number without a location is wearing the wrong jersey.",
        sv: "För känslan under skridskon är den mest relevanta siffran temperaturen vid isytan – lagret som skenan möter. En givare inne i eller under isen mäter något annat, och halluftens temperatur är inte en ytavläsning. Anteckna mätpunkt, metod och tid, särskilt om isen mättes före eller efter spolning.\n\nHalluft spelar ändå roll för isproduktionen: IIHF:s guide behandlar luft och is som skilda driftförhållanden, och luftens temperatur och rörelse påverkar värmelasten på isen. Men här är halluften bakgrund, inte huvudperson. Fråga vad hallens display faktiskt mäter – en temperatursiffra utan platsangivelse har fått på sig fel tröja.",
        no: "For skøytefølelsen er den mest relevante verdien temperaturen ved isoverflaten – laget skøytejernet møter. En sensor inne i eller under isen måler noe annet, og temperaturen i hallufta er ikke en overflatemåling. Noter målepunkt, metode og tidspunkt, særlig om isen ble målt før eller etter preparering.\n\nHalluft betyr fortsatt noe for isproduksjonen: IIHFs guide behandler luft og is som ulike driftsforhold, og lufttemperatur og bevegelse påvirker varmebelastningen på isen. Men her er halluft bakgrunn, ikke hovedperson. Spør hva displayet faktisk måler; et temperaturtall uten målepunkt har på seg feil drakt.",
        da: "For skøjtefølelsen er den mest relevante værdi temperaturen ved isoverfladen – det lag, klingen møder. En føler inde i eller under isen måler noget andet, og halluftens temperatur er ikke en overflademåling. Notér målepunkt, metode og tidspunkt, især om isen blev målt før eller efter isbehandling.\n\nHalluft betyder stadig noget for isproduktionen: IIHF's guide behandler luft og is som forskellige driftsforhold, og luftens temperatur og bevægelse påvirker isens varmebelastning. Men her er halluften baggrund, ikke hovedperson. Spørg, hvad hallens display faktisk måler; et tal uden målepunkt har den forkerte trøje på.",
        fi: "Luistelutuntuman kannalta tärkein lukema on jään pinnan lämpötila – se kerros, jota terä koskettaa. Jään sisällä tai alla oleva anturi mittaa muuta, eikä halli-ilman lämpötila ole pintamittaus. Kirjaa mittauskohta, menetelmä ja aika, erityisesti se, mitattiinko jää ennen huoltoa vai sen jälkeen.\n\nHalli-ilmallakin on merkitystä jään tekemisessä: IIHF:n opas käsittelee ilmaa ja jäätä eri käyttöolosuhteina, ja ilman lämpötila sekä liike vaikuttavat jään lämpökuormaan. Tässä jutussa halli-ilma on kuitenkin taustatieto, ei pääasia. Kysy, mitä hallin näyttö oikeasti mittaa; lukema ilman mittauskohtaa pelaa väärässä ketjussa.",
        de: "Für das Laufgefühl ist die Temperatur an der Eisoberfläche am wichtigsten – an der Schicht, die die Kufe berührt. Ein Sensor im oder unter dem Eis misst etwas anderes; die Temperatur der Hallenluft ist keine Oberflächenmessung. Notiere Messpunkt, Methode und Zeitpunkt, besonders ob vor oder nach der Eisaufbereitung gemessen wurde.\n\nDie Hallenluft spielt für die Eisbereitung trotzdem eine Rolle: Der IIHF-Leitfaden behandelt Luft und Eis als unterschiedliche Betriebsbedingungen; Lufttemperatur und -bewegung beeinflussen die Wärmelast des Eises. Hier ist die Hallenluft aber Hintergrund, nicht Hauptdarsteller. Frage, was das Display tatsächlich misst – ein Wert ohne Messort trägt das falsche Trikot.",
        fr: "Pour les sensations sous la lame, la mesure la plus pertinente est celle de la surface de la glace, la couche que la lame touche. Un capteur dans ou sous la glace mesure autre chose ; la température de l’air n’est pas une mesure de surface. Notez le point, la méthode et l’heure de mesure, notamment si elle a eu lieu avant ou après le surfaçage.\n\nL’air de la patinoire compte tout de même pour la fabrication de la glace : le guide de l’IIHF distingue les conditions de l’air et de la glace, et la température ainsi que le mouvement de l’air influencent la charge thermique. Mais ici, l’air reste un élément de contexte. Demandez ce que mesure réellement l’afficheur ; un chiffre sans lieu de mesure porte le mauvais maillot.",
        cs: "Pro pocit při bruslení je nejdůležitější teplota povrchu ledu – vrstvy, které se nůž dotýká. Čidlo uvnitř ledu nebo pod ním měří něco jiného a teplota vzduchu v hale není měřením povrchu. Zaznamenejte místo, metodu a čas měření, zejména zda proběhlo před úpravou ledu, nebo po ní.\n\nVzduch v hale má při výrobě ledu také význam: příručka IIHF rozlišuje provozní podmínky vzduchu a ledu a teplota i proudění vzduchu ovlivňují tepelné zatížení ledu. Tady je však vzduch jen kontext, ne hlavní téma. Zeptejte se, co displej skutečně měří; údaj bez místa měření má na sobě cizí dres."
      }
    },
    {
      id: "temperature-and-feel",
      heading: {
        en: "What ice-surface temperature can—and cannot—tell you",
        sv: "Vad isytans temperatur kan – och inte kan – säga",
        no: "Hva isoverflatens temperatur kan – og ikke kan – fortelle",
        da: "Hvad isoverfladens temperatur kan – og ikke kan – fortælle",
        fi: "Mitä jään pintalämpötila kertoo – ja mitä ei",
        de: "Was die Temperatur der Eisoberfläche aussagt – und was nicht",
        fr: "Ce que la température de surface indique — et ce qu’elle n’indique pas",
        cs: "Co teplota povrchu ledu napoví – a co ne"
      },
      text: {
        en: "Peer-reviewed research examines ice temperature alongside skating speed, load and blade geometry; it does not provide a chart that turns a surface reading into a recommended hollow. The condition of the surface matters too: resurfacing, traffic and moisture can change what feels fast, soft or grippy.\n\nAt an indoor rink, Lever and colleagues (2022) observed that a blade does not simply glide on a uniform water film: it also crushes the ice, creating particles and uneven grooves. In their measurements, the surface behind the blade was often below 0 °C. The researchers found no confirmation of a water film across the entire contact area and instead proposed a hypothesis involving a mixture of ice particles and water. Such complex conditions mean that laboratory theories about temperature and water films cannot be translated directly into a sharpening chart.\n\nA colder surface reading is not a promise of more glide, and a warmer one is not an instruction to sharpen deeper. Temperature is useful context—not a verdict from the Zamboni court.",
        sv: "Sakkunniggranskad forskning studerar istemperatur tillsammans med åkhastighet, belastning och skengeometri, men ger ingen tabell som gör om en ytavläsning till rekommenderad skålradie. Ytans skick spelar också roll: spolning, trafik och fukt kan ändra vad som känns snabbt, mjukt eller greppigt.\n\nLever med flera (2022) observerade i en ishall att skenan inte bara glider på en jämn vattenfilm: isen krossas också och bildar partiklar i ojämna spår. I deras mätningar låg yttemperaturen bakom skenan ofta under 0 °C. Forskarna såg ingen bekräftelse på en vattenfilm över hela kontaktytan och föreslog i stället en hypotes om en blandning av ispartiklar och vatten. Sådana komplexa förhållanden gör att laboratorieteorier om temperatur och vattenfilm inte kan översättas direkt till en slipningstabell.\n\nEn kallare isyta lovar inte mer glid, och en varmare betyder inte att du ska slipa djupare. Temperaturen är användbar bakgrund – inte en dom från Zambonins högsta domstol.",
        no: "Fagfellevurdert forskning undersøker istemperatur sammen med fart, belastning og skøytejernets geometri, men gir ingen tabell som gjør en overflatemåling om til anbefalt hulning. Overflatens tilstand betyr også noe: preparering, trafikk og fukt kan endre hva som føles raskt, mykt eller grepende.\n\nLever med flere (2022) observerte i en ishall at skøytejernet ikke bare glir på en jevn vannfilm: Det knuser også isen og danner partikler i ujevne spor. I målingene deres lå overflatetemperaturen bak jernet ofte under 0 °C. Forskerne fant ingen bekreftelse på en vannfilm over hele kontaktflaten og foreslo i stedet en hypotese om en blanding av ispartikler og vann. Slike komplekse forhold gjør at laboratorieteorier om temperatur og vannfilm ikke kan oversettes direkte til en slipetabell.\n\nEn kaldere overflate lover ikke bedre glid, og en varmere betyr ikke at du bør slipe dypere. Temperaturen er nyttig bakgrunnsinformasjon – ikke en dom fra Zambonis høyesterett.",
        da: "Fagfællebedømt forskning undersøger istemperatur sammen med fart, belastning og klingens geometri, men giver ingen tabel, der omregner en overflademåling til anbefalet sliberadius. Overfladens tilstand betyder også noget: isbehandling, trafik og fugt kan ændre, hvad der føles hurtigt, blødt eller gribende.\n\nLever og kolleger (2022) observerede i en skøjtehal, at klingen ikke bare glider på en jævn vandfilm: Den knuser også isen og danner partikler i ujævne spor. I deres målinger lå overfladetemperaturen bag klingen ofte under 0 °C. Forskerne fandt ingen bekræftelse på en vandfilm over hele kontaktfladen og foreslog i stedet en hypotese om en blanding af ispartikler og vand. Så komplekse forhold betyder, at laboratorieteorier om temperatur og vandfilm ikke direkte kan omsættes til en slibetabel.\n\nEn koldere overflade lover ikke mere glid, og en varmere betyder ikke, at du skal slibe dybere. Temperaturen er nyttig baggrund – ikke en dom fra Zambonis højesteret.",
        fi: "Vertaisarvioidussa tutkimuksessa jään lämpötilaa tarkastellaan yhdessä luistelunopeuden, kuormituksen ja terän geometrian kanssa, mutta tutkimus ei tarjoa taulukkoa, joka muuntaisi pintamittauksen suositelluksi teroitusuraksi. Myös pinnan kunto vaikuttaa: huolto, käyttömäärä ja kosteus muuttavat sitä, tuntuuko jää nopealta, pehmeältä vai pitävältä.\n\nLeverin ja kumppaneiden (2022) jäähallissa tekemien havaintojen mukaan terä ei vain liu'u tasaisen vesikalvon päällä: se myös murskaa jäätä, jolloin epätasaisiin jälkiin syntyy jäähiukkasia. Heidän mittauksissaan terän taakse jäävän pinnan lämpötila oli usein alle 0 °C. Tutkijat eivät löytäneet vahvistusta koko kosketuspinnan kattavalle vesikalvolle, vaan esittivät hypoteesin jäähiukkasten ja veden seoksesta. Näin monimutkaisissa oloissa lämpötilaa ja vesikalvoa koskevia laboratorioteorioita ei voi suoraan muuntaa teroitustaulukoksi.\n\nKylmempi pintalukema ei lupaa parempaa liukua, eikä lämpimämpi tarkoita syvempää uraa. Lämpötila on hyödyllistä taustatietoa – ei Zambonin korkeimman oikeuden tuomio.",
        de: "Begutachtete Forschung untersucht die Eistemperatur zusammen mit Geschwindigkeit, Belastung und Kufengeometrie; sie liefert jedoch keine Tabelle, die aus einem Oberflächenwert einen empfohlenen Hohlschliff macht. Auch der Zustand der Fläche zählt: Aufbereitung, Nutzung und Feuchtigkeit beeinflussen, ob sich das Eis schnell, weich oder griffig anfühlt.\n\nLever und Kollegen (2022) beobachteten in einer Eishalle, dass die Kufe nicht einfach auf einem gleichmäßigen Wasserfilm gleitet: Sie zerkleinert auch Eis und erzeugt Partikel in unebenen Spuren. Bei ihren Messungen lag die Oberflächentemperatur hinter der Kufe häufig unter 0 °C. Die Forschenden fanden keine Bestätigung für einen Wasserfilm über die gesamte Kontaktfläche und stellten stattdessen eine Hypothese über eine Mischung aus Eispartikeln und Wasser auf. Unter solch komplexen Bedingungen lassen sich Labortheorien zu Temperatur und Wasserfilm nicht direkt in eine Schlifftabelle übersetzen.\n\nEin kälterer Oberflächenwert verspricht nicht mehr Gleiten, ein wärmerer verlangt keinen tieferen Schliff. Temperatur ist hilfreicher Kontext – kein Urteil des Zamboni-Gerichtshofs.",
        fr: "Des recherches évaluées par des pairs étudient la température de la glace avec la vitesse, la charge et la géométrie de la lame, mais ne proposent pas de tableau reliant une mesure de surface à un creux recommandé. L’état de la glace compte aussi : surfaçage, fréquentation et humidité modifient les sensations de vitesse, de douceur ou d’accroche.\n\nDans une patinoire, Lever et ses collègues (2022) ont observé que la lame ne glisse pas simplement sur un film d’eau uniforme : elle écrase aussi la glace et produit des particules dans des traces irrégulières. Lors de leurs mesures, la température de surface derrière la lame était souvent inférieure à 0 °C. Les chercheurs n’ont pas confirmé la présence d’un film d’eau sur toute la zone de contact et ont plutôt proposé l’hypothèse d’un mélange de particules de glace et d’eau. Dans ces conditions complexes, les théories de laboratoire sur la température et le film d’eau ne se traduisent pas directement en tableau d’affûtage.\n\nUne surface plus froide ne promet pas plus de glisse, et une surface plus chaude ne commande pas un creux plus profond. La température donne un contexte utile, pas un verdict du tribunal de la surfaceuse.",
        cs: "Recenzovaný výzkum zkoumá teplotu ledu spolu s rychlostí, zatížením a geometrií nože, nenabízí však tabulku, která by z povrchové teploty určovala doporučený žlábek. Záleží také na stavu povrchu: úprava, provoz a vlhkost mění pocit z rychlosti, měkkosti i přilnavosti.\n\nLever a kolegové (2022) na zimním stadionu pozorovali, že nůž brusle neklouže pouze po souvislém vodním filmu: led také drtí a v nerovných stopách vytváří částice. Při jejich měřeních byla teplota povrchu za nožem často nižší než 0 °C. Vědci nepotvrdili přítomnost vodního filmu po celé kontaktní ploše a místo toho navrhli hypotézu o směsi ledových částic a vody. Kvůli takto složitým podmínkám nelze laboratorní teorie o teplotě a vodním filmu přímo převést na tabulku broušení.\n\nChladnější povrch nezaručuje lepší skluz a teplejší neznamená, že se má brousit hlubší žlábek. Teplota je užitečný kontext, nikoli rozsudek rolbového soudu."
      }
    },
    {
      id: "conflicting-advice",
      heading: {
        en: "Cold ice, different answers: what the sources say",
        sv: "Kall is, olika besked: vad källorna säger",
        no: "Kald is, ulike svar: hva kildene sier",
        da: "Kold is, forskellige svar: hvad kilderne siger",
        fi: "Kylmä jää, ristiriitaiset neuvot: mitä lähteet sanovat",
        de: "Kaltes Eis, unterschiedliche Antworten: Was die Quellen sagen",
        fr: "Glace froide, avis opposés : ce que disent les sources",
        cs: "Studený led, různé odpovědi: co říkají zdroje"
      },
      text: {
        en: "BladeBuddy recommends a deeper hollow on cold, hard ice for grip and a shallower one on warm, soft ice to avoid excessive bite. Time Out Source for Sports recommends the opposite: a shallower hollow on hard, cold ice and a deeper one on soft ice. These are competing commercial guides, not proof that either rule works for everyone. Smaller radius means a deeper hollow; larger radius means a shallower hollow.\n\nLockwood and Frost (2009) describe how radius of hollow (ROH), profile, pitch and level edges work together, and also discuss the player's body weight. This supports looking at the whole setup rather than an isolated temperature rule. They also report Broadbent's older suggestion of a deeper hollow on cold, hard ice—but such a suggestion is not a proven rule.\n\nResearch gives us firmer pieces of the puzzle, but not a winning temperature-to-hollow chart. Federolf and Redmond measured higher friction with smaller hollow radii and tested 15 hockey players; performance differences varied by individual. A Scientific Reports review drawing on responses from 55 North American rink managers describes colder ice as stronger and more durable for hockey. Neither study establishes which hollow to use at a given ice temperature. Du, Ke and Hong examine how ice temperature and other factors interact in skating friction. ProSharp calls hollow choice individual, but its cited FAQ does not give a temperature rule. Links to all of these are below.",
        sv: "BladeBuddy rekommenderar djupare skål på kall, hård is för att få grepp, och grundare skål på varm, mjuk is för att undvika för mycket bett. Time Out Source for Sports rekommenderar tvärtom: grundare skål på kall, hård is och djupare på mjuk is. Det är motstridiga kommersiella guider, inte bevis för att någon av reglerna passar alla. Mindre radie ger djupare skål; större radie ger grundare skål.\n\nLockwood och Frost (2009) beskriver hur skålradie (ROH), profil, pitch och jämna kanter samverkar, och diskuterar även spelarens kroppsvikt. Det talar för att se till helheten snarare än en isolerad temperaturregel. De återger också Broadbents äldre förslag om djupare skål på kall, hård is – men ett sådant förslag är inte ett bevisat facit.\n\nForskningen ger fastare pusselbitar, men ingen avgörande temperaturtabell för slipning. Federolf och Redmond uppmätte högre friktion med mindre skålradie och testade 15 hockeyspelare; prestationsskillnaderna varierade mellan individer. En översikt i Scientific Reports, som bland annat bygger på svar från 55 nordamerikanska ishallsansvariga, beskriver kallare is som starkare och tåligare för hockey. Ingen av studierna fastställer vilken skålradie som passar vid en viss istemperatur. Du, Ke och Hong undersöker hur istemperatur och andra faktorer samverkar vid skridskofriktion. ProSharp beskriver valet som individuellt men ger ingen temperaturregel i den FAQ vi hänvisar till. Länkar till samtliga finns nedan.",
        no: "BladeBuddy anbefaler dypere hulning på kald, hard is for grep og grunnere hulning på varm, myk is for å unngå for mye bitt. Time Out Source for Sports anbefaler det motsatte: grunnere hulning på kald, hard is og dypere på myk is. Dette er motstridende kommersielle guider, ikke bevis for at noen av reglene passer alle. Mindre radius gir dypere hulning; større radius gir grunnere hulning.\n\nLockwood og Frost (2009) beskriver hvordan hulningsradius (ROH), profil, pitch og jevne kanter virker sammen, og diskuterer også spillerens kroppsvekt. Det taler for å se på helheten fremfor en isolert temperaturregel. De gjengir også Broadbents eldre forslag om dypere hulning på kald, hard is – men et slikt forslag er ikke en bevist fasit.\n\nForskningen gir sikrere brikker, men ingen avgjørende temperaturtabell for sliping. Federolf og Redmond målte høyere friksjon med mindre hulningsradius og testet 15 hockeyspillere; forskjellene i prestasjon var individuelle. En oversikt i Scientific Reports, som blant annet bygger på svar fra 55 nordamerikanske ishallansvarlige, beskriver kaldere is som sterkere og mer slitesterk for hockey. Ingen av studiene fastslår hvilken hulning som passer ved en bestemt istemperatur. Du, Ke og Hong undersøker hvordan istemperatur og andre faktorer virker sammen ved skøytefriksjon. ProSharp beskriver valget som individuelt, men oppgir ingen temperaturregel i FAQ-en vi viser til. Lenker til alle kildene finnes nedenfor.",
        da: "BladeBuddy anbefaler en dybere hulning på kold, hård is for at få greb og en fladere hulning på varm, blød is for at undgå for meget bid. Time Out Source for Sports anbefaler det modsatte: fladere hulning på kold, hård is og dybere på blød is. Det er modstridende kommercielle guides, ikke bevis for at nogen af reglerne passer til alle. Mindre radius giver dybere hulning; større radius giver fladere hulning.\n\nLockwood og Frost (2009) beskriver, hvordan sliberadius (ROH), profil, pitch og jævne skær virker sammen, og diskuterer også spillerens kropsvægt. Det taler for at se på helheden frem for en isoleret temperaturregel. De gengiver også Broadbents ældre forslag om en dybere hulning på kold, hård is – men sådan et forslag er ikke et bevist facit.\n\nForskningen giver sikrere brikker, men ingen afgørende temperaturtabel for slibning. Federolf og Redmond målte større friktion med mindre sliberadius og testede 15 hockeyspillere; præstationsforskellene varierede fra person til person. En oversigt i Scientific Reports, der blandt andet bygger på svar fra 55 nordamerikanske halansvarlige, beskriver koldere is som stærkere og mere holdbar til hockey. Ingen af studierne fastslår, hvilken sliberadius der passer ved en bestemt istemperatur. Du, Ke og Hong undersøger, hvordan istemperatur og andre faktorer spiller sammen i skøjtefriktion. ProSharp beskriver valget som individuelt, men giver ingen temperaturregel i den FAQ, vi henviser til. Links til alle kilderne findes nedenfor.",
        fi: "BladeBuddy suosittelee kylmälle, kovalle jäälle syvempää uraa pidon lisäämiseksi ja lämpimälle, pehmeälle jäälle matalampaa uraa liiallisen purevuuden välttämiseksi. Time Out Source for Sports suosittelee päinvastoin: kylmälle, kovalle jäälle matalampaa ja pehmeälle syvempää uraa. Nämä ovat keskenään ristiriitaisia kaupallisia ohjeita, eivät todiste siitä, että kumpikaan sääntö sopisi kaikille. Pienempi säde tekee urasta syvemmän, suurempi matalamman.\n\nLockwood ja Frost (2009) kuvaavat teroitusuran säteen (ROH), profiilin, kallistuksen eli pitchin ja tasakorkuisten särmien yhteisvaikutusta sekä käsittelevät pelaajan painoa. Tämä puoltaa kokonaisuuden tarkastelua yksittäisen lämpötilasäännön sijaan. He mainitsevat myös Broadbentin vanhemman ehdotuksen syvemmästä urasta kylmällä, kovalla jäällä – ehdotus ei kuitenkaan ole todistettu yleispätevä ohje.\n\nTutkimus antaa varmempia palasia, mutta ei ratkaisevaa lämpötilataulukkoa teroitukselle. Federolf ja Redmond mittasivat suurempaa kitkaa pienemmällä urasäteellä ja testasivat 15 jääkiekkoilijaa; suorituserot vaihtelivat yksilöllisesti. Scientific Reports -katsaus, joka perustuu muun muassa 55 pohjoisamerikkalaisen jäähallivastaavan vastauksiin, kuvaa kylmempää jäätä lujemmaksi ja kestävämmäksi jääkiekossa. Kumpikaan tutkimus ei määritä sopivaa uraa tietylle jään lämpötilalle. Du, Ke ja Hong tutkivat jään lämpötilan ja muiden tekijöiden yhteisvaikutusta luistelukitkaan. ProSharp kuvaa valintaa yksilölliseksi, mutta viitattu FAQ ei anna lämpötilasääntöä. Linkit kaikkiin lähteisiin ovat alla.",
        de: "BladeBuddy empfiehlt bei kaltem, hartem Eis einen tieferen Hohlschliff für mehr Halt und bei warmem, weichem Eis einen flacheren gegen übermäßiges Eingraben. Time Out Source for Sports empfiehlt das Gegenteil: flacher auf kaltem, hartem und tiefer auf weichem Eis. Das sind widersprüchliche kommerzielle Ratgeber, keine Beweise für eine allgemeingültige Regel. Ein kleinerer Radius ergibt einen tieferen, ein größerer einen flacheren Hohlschliff.\n\nLockwood und Frost (2009) beschreiben das Zusammenspiel von Hohlradius (ROH), Profil, Pitch und gleich hohen Kanten und behandeln auch das Körpergewicht der spielenden Person. Das spricht dafür, die gesamte Abstimmung statt einer isolierten Temperaturregel zu betrachten. Sie geben auch Broadbents älteren Vorschlag eines tieferen Hohlschliffs auf kaltem, hartem Eis wieder – ein solcher Vorschlag ist jedoch keine bewiesene allgemeingültige Regel.\n\nDie Forschung liefert belastbarere Puzzleteile, aber keine entscheidende Temperaturtabelle für den Schliff. Federolf und Redmond maßen höhere Reibung bei kleinerem Hohlradius und testeten 15 Eishockeyspieler; Leistungsunterschiede waren individuell. Ein Überblick in Scientific Reports, der unter anderem Antworten von 55 nordamerikanischen Eisbahnbetreibern auswertet, beschreibt kälteres Eis als stärker und widerstandsfähiger für Eishockey. Keine der Studien bestimmt den passenden Hohlschliff für eine bestimmte Eistemperatur. Du, Ke und Hong untersuchen das Zusammenspiel von Eistemperatur und anderen Faktoren bei der Reibung. ProSharp bezeichnet die Wahl als individuell, nennt in den zitierten FAQ aber keine Temperaturregel. Alle Links stehen unten.",
        fr: "BladeBuddy recommande un creux plus profond sur glace froide et dure pour l’accroche, et moins profond sur glace chaude et molle pour éviter un mordant excessif. Time Out Source for Sports recommande l’inverse : moins profond sur glace froide et dure, plus profond sur glace molle. Ce sont des guides commerciaux contradictoires, pas la preuve qu’une règle convienne à tous. Un petit rayon donne un creux plus profond ; un grand rayon, un creux moins profond.\n\nLockwood et Frost (2009) décrivent l’interaction entre le rayon du creux (ROH), le profil, l’inclinaison longitudinale ou pitch et des carres à la même hauteur ; ils abordent aussi le poids du joueur. Cela invite à considérer l’ensemble des réglages plutôt qu’une règle fondée sur la seule température. Ils rapportent également l’ancienne proposition de Broadbent d’utiliser un creux plus profond sur une glace froide et dure, mais cette proposition n’est pas une règle universelle démontrée.\n\nLa recherche apporte des éléments plus solides, mais pas de tableau décisif reliant température et affûtage. Federolf et Redmond ont mesuré davantage de friction avec un plus petit rayon de creux et testé 15 hockeyeurs ; les différences de performance variaient selon les personnes. Une synthèse dans Scientific Reports, fondée notamment sur les réponses de 55 responsables nord-américains de patinoires, décrit la glace plus froide comme plus résistante et durable pour le hockey. Aucune des deux études ne détermine le creux adapté à une température donnée. Du, Ke et Hong examinent l’interaction entre température de la glace et autres facteurs de friction. ProSharp décrit le choix comme individuel, mais sa FAQ citée ne donne aucune règle liée à la température. Tous les liens figurent ci-dessous.",
        cs: "BladeBuddy doporučuje na studený, tvrdý led hlubší žlábek pro lepší záběr a na teplý, měkký led mělčí, aby se hrany příliš nezakousávaly. Time Out Source for Sports doporučuje opak: na studený, tvrdý led mělčí žlábek a na měkký hlubší. Jde o protichůdné komerční rady, nikoli důkaz, že některé pravidlo platí pro každého. Menší poloměr vytváří hlubší žlábek; větší mělčí.\n\nLockwood a Frost (2009) popisují souhru poloměru žlábku (ROH), profilu, náklonu neboli pitche a hran ve stejné výšce; zabývají se také hmotností hráče. To podporuje pohled na celkové nastavení místo izolovaného pravidla podle teploty. Uvádějí také Broadbentův starší návrh hlubšího žlábku na studeném, tvrdém ledu – takový návrh však není prokázaným univerzálním pravidlem.\n\nVýzkum přináší pevnější dílky skládačky, ale ne rozhodující tabulku pro převod teploty na broušení. Federolf a Redmond naměřili vyšší tření při menším poloměru žlábku a testovali 15 hokejistů; rozdíly ve výkonu byly individuální. Přehled v Scientific Reports, který čerpá mimo jiné z odpovědí 55 severoamerických správců stadionů, popisuje chladnější led jako pevnější a odolnější pro hokej. Žádná z těchto studií neurčuje vhodný žlábek pro konkrétní teplotu ledu. Du, Ke a Hong zkoumají souhru teploty ledu a dalších faktorů při tření. ProSharp označuje volbu za individuální, ale v citovaných FAQ neuvádí teplotní pravidlo. Odkazy na všechny zdroje jsou níže."
      }
    },
    {
      id: "choosing-hollow",
      heading: {
        en: "So, should you change your hollow?",
        sv: "Ska du ändra skålradie då?",
        no: "Bør du endre hulningen?",
        da: "Skal du så ændre sliberadius?",
        fi: "Pitäisikö teroitusuraa siis muuttaa?",
        de: "Solltest du also den Hohlschliff ändern?",
        fr: "Faut-il alors modifier le creux ?",
        cs: "Měli byste tedy změnit žlábek?"
      },
      text: {
        en: "Not because of an ice-temperature reading alone. ProSharp describes hollow choice as individual and presents its own body-weight-based starting rule. That is manufacturer guidance—not evidence that one hollow fits everyone or that it should change whenever the ice does.\n\nIf the edges feel unreliable, first ask a qualified sharpener to check that they are level, centred and undamaged. If the edges are sound and the same issue persists over several sessions, discuss a small hollow change with the sharpener. A larger radius makes a shallower groove; a smaller radius makes a deeper one. Change one thing at a time, and judge the skating—not one thermometer reading.",
        sv: "Inte enbart på grund av en temperaturmätning av isen. ProSharp beskriver valet av skålradie som individuellt och visar en egen startregel baserad på kroppsvikt. Det är tillverkarvägledning – inte bevis för att en skålradie passar alla eller ska ändras varje gång isen ändras.\n\nOm skären känns opålitliga bör en kunnig slipare först kontrollera att de är jämnhöga, centrerade och oskadade. Om skären är i ordning och samma problem återkommer under flera pass kan du diskutera en liten ändring av skålradien. Större radie ger grundare skål; mindre radie ger djupare. Ändra en sak i taget och bedöm åkningen – inte en enda termometermätning.",
        no: "Ikke bare på grunn av en måling av istemperaturen. ProSharp beskriver valg av hulning som individuelt og viser sin egen startregel basert på kroppsvekt. Det er produsentråd – ikke bevis på at én hulning passer alle eller bør endres hver gang isen gjør det.\n\nHvis kantene føles upålitelige, bør en kvalifisert sliper først kontrollere at de er jevne, sentrerte og uten skader. Hvis kantene er i orden og det samme problemet vedvarer over flere økter, kan du diskutere en liten endring med sliperen. Større radius gir grunnere hulning; mindre radius gir dypere hulning. Endre én ting om gangen, og vurder skøytingen – ikke én enkelt måling.",
        da: "Ikke alene på grund af en måling af istemperaturen. ProSharp beskriver valg af sliberadius som individuelt og viser sin egen startregel baseret på kropsvægt. Det er producentvejledning – ikke bevis for, at én sliberadius passer til alle eller skal ændres, hver gang isen gør det.\n\nHvis kanterne føles usikre, bør en faguddannet sliber først kontrollere, at de er lige høje, centrerede og uden skader. Hvis kanterne er i orden, og samme problem fortsætter over flere træninger, kan du tale med sliberen om en lille ændring. Større radius giver en fladere hulning; mindre radius giver en dybere. Ændr én ting ad gangen, og bedøm skøjteløbet – ikke én enkelt måling.",
        fi: "Älä pelkän jään lämpötilamittauksen vuoksi. ProSharp kuvaa teroitusuran valintaa yksilölliseksi ja esittää oman painoon perustuvan lähtösääntönsä. Se on valmistajan ohje, ei näyttö siitä, että yksi ura sopisi kaikille tai että sitä pitäisi muuttaa aina jään muuttuessa.\n\nJos kantit tuntuvat epäluotettavilta, pyydä ensin ammattilaista tarkistamaan, että ne ovat tasakorkuiset, keskitetyt ja ehjät. Jos kantit ovat kunnossa mutta sama ongelma jatkuu useiden harjoitusten ajan, keskustele teroittajan kanssa pienestä muutoksesta. Suurempi säde tekee urasta matalamman, pienempi syvemmän. Muuta yhtä asiaa kerrallaan ja arvioi luistelua – älä yksittäistä mittausta.",
        de: "Nicht allein wegen eines Messwerts der Eistemperatur. ProSharp beschreibt die Wahl des Hohlschliffs als individuell und zeigt eine eigene, am Körpergewicht orientierte Ausgangsregel. Das ist Herstellerempfehlung – kein Beleg dafür, dass ein Schliff für alle passt oder sich mit jeder Eisänderung ändern sollte.\n\nWenn sich die Kanten unsicher anfühlen, sollte eine qualifizierte Schleiferei zuerst prüfen, ob sie gleich hoch, mittig und unbeschädigt sind. Sind die Kanten in Ordnung und bleibt dasselbe Problem über mehrere Einheiten bestehen, besprich eine kleine Änderung mit der Schleiferei. Ein größerer Radius ergibt eine flachere, ein kleinerer eine tiefere Hohlkehle. Ändere nur eine Sache und bewerte das Fahren – nicht einen einzelnen Messwert.",
        fr: "Pas uniquement à cause d’une mesure de la température de la glace. ProSharp présente le choix du creux comme individuel et propose sa propre règle de départ fondée sur le poids. C’est un conseil du fabricant, pas la preuve qu’un creux convient à tout le monde ni qu’il faut le modifier à chaque changement de glace.\n\nSi les carres semblent peu fiables, demandez d’abord à un affûteur qualifié de vérifier leur hauteur, leur centrage et leur état. Si tout est correct et que le même problème persiste sur plusieurs séances, discutez d’un petit changement. Un rayon plus grand donne un creux moins profond ; un rayon plus petit, un creux plus profond. Ne changez qu’un paramètre et évaluez votre patinage, pas une mesure isolée.",
        cs: "Nejen kvůli jednomu měření teploty ledu. ProSharp označuje volbu žlábku za individuální a uvádí vlastní výchozí pravidlo založené na hmotnosti. Jde o doporučení výrobce, nikoli důkaz, že jeden žlábek vyhovuje všem nebo že se má měnit pokaždé, když se změní led.\n\nPokud jsou hrany nespolehlivé, požádejte nejprve odborníka, aby ověřil jejich výšku, vystředění a stav. Jsou-li v pořádku, ale stejný problém přetrvává několik tréninků, proberte s brusičem malou změnu. Větší poloměr vytvoří mělčí žlábek, menší hlubší. Měňte vždy jen jednu věc a hodnoťte bruslení – ne jediné měření."
      }
    },
    {
      id: "compare-rinks",
      heading: {
        en: "How to compare ice-surface readings",
        sv: "Så jämför du mätningar av isytan",
        no: "Slik sammenligner du målinger av isoverflaten",
        da: "Sådan sammenligner du målinger af isoverfladen",
        fi: "Näin vertailet jään pintamittauksia",
        de: "So vergleichst du Messwerte der Eisoberfläche",
        fr: "Comparer les mesures de la surface de la glace",
        cs: "Jak porovnávat měření povrchu ledu"
      },
      text: {
        en: "For a useful comparison, keep the measurement method, spot on the ice and timing relative to resurfacing as consistent as possible. Use the same skate setup and repeat comparable stops, turns and straight-line glides over several sessions. “Felt weird” is a start; “inside edge washed on left turns shortly after resurfacing” is a clue.",
        sv: "För en meningsfull jämförelse: håll mätmetod, plats på isen och tid i förhållande till spolning så lika som möjligt. Använd samma skridskouppsättning och upprepa jämförbara stopp, svängar och rakåkning under flera pass. ”Kändes konstigt” är en början; ”innerskäret släppte i vänstersvängar strax efter spolning” är en ledtråd.",
        no: "For en nyttig sammenligning bør målemetode, sted på isen og tidspunkt i forhold til preparering være så like som mulig. Bruk samme skøyteoppsett, og gjenta sammenlignbare stopp, svinger og rett-fram-glid over flere økter. «Føltes rart» er en start; «innerskjæret slapp i venstresvinger kort etter preparering» er et spor.",
        da: "For en brugbar sammenligning bør målemetode, sted på isen og tidspunkt i forhold til isbehandling være så ens som muligt. Brug samme skøjteopsætning, og gentag sammenlignelige stop, sving og glid ligeud over flere træninger. “Føltes mærkeligt” er en start; “inderskæret slap i venstresving kort efter isbehandling” er et spor.",
        fi: "Vertailua varten pidä mittaustapa, kohta jäällä ja mittausajankohta suhteessa huoltoon mahdollisimman samoina. Käytä samaa luistinkokoonpanoa ja toista vastaavia pysähdyksiä, käännöksiä ja suoria liukuja usealla harjoituskerralla. ”Tuntui oudolta” on alku; ”sisäkantti petti vasemmalle kääntyessä pian jään huollon jälkeen” antaa jo vihjeen.",
        de: "Für einen sinnvollen Vergleich sollten Messmethode, Stelle auf dem Eis und Zeitpunkt im Verhältnis zur Aufbereitung möglichst gleich sein. Nutze dasselbe Schlittschuh-Setup und wiederhole vergleichbare Stopps, Kurven und Geradeausläufe über mehrere Einheiten. „Fühlte sich komisch an“ ist ein Anfang; „Innenkante rutschte kurz nach der Aufbereitung in Linkskurven“ ist ein Hinweis.",
        fr: "Pour comparer utilement, gardez la méthode, l’endroit sur la glace et le moment par rapport au surfaçage aussi constants que possible. Conservez le même réglage de patins et répétez des arrêts, virages et glisses comparables sur plusieurs séances. « Sensation bizarre » est un début ; « la carre intérieure a décroché à gauche peu après le surfaçage » donne une piste.",
        cs: "Pro smysluplné srovnání zachovejte stejnou metodu měření, místo na ledě a dobu od úpravy ledu. Používejte stejné nastavení bruslí a během více tréninků opakujte srovnatelné zastavení, zatáčky a jízdu rovně. „Divný pocit“ je začátek; „vnitřní hrana podklouzla při zatáčce doleva krátce po úpravě ledu“ už napoví."
      },
      table: {
        en: {
          headers: ["Record", "Useful detail"],
          rows: [
            ["Ice-surface temperature", "Measurement point, method, source and time; record air separately if available"],
            ["Ice condition", "Before/after resurfacing; time since flooding and how busy the sheet was"],
            ["Skate setup", "Hollow, steel, profile and sharpening date"],
            ["What you felt", "Stops, turns in each direction, glide and where it happened"]
          ]
        },
        sv: {
          headers: ["Anteckna", "Bra att få med"],
          rows: [
            ["Isytans temperatur", "Mätpunkt, metod, källa och tid; anteckna halluft separat om den finns"],
            ["Isförhållanden", "Före/efter spolning; tid sedan isvård och hur mycket isen använts"],
            ["Skridskouppsättning", "Skålradie, skena, profil och slipdatum"],
            ["Känsla", "Stopp, svängar åt båda håll, glid och var problemet uppstod"]
          ]
        },
        no: {
          headers: ["Noter", "Nyttige detaljer"],
          rows: [
            ["Temperatur på isoverflaten", "Målepunkt, metode, kilde og tidspunkt; noter halluft separat hvis tilgjengelig"],
            ["Isforhold", "Før/etter ispreparering; tid siden preparering og hvor mye isen var brukt"],
            ["Skøyteoppsett", "Hulning, jern, profil og slipedato"],
            ["Følelse", "Stopp, svinger begge veier, glid og hvor problemet oppsto"]
          ]
        },
        da: {
          headers: ["Notér", "Nyttige detaljer"],
          rows: [
            ["Isens overfladetemperatur", "Målepunkt, metode, kilde og tidspunkt; notér halluft separat, hvis den findes"],
            ["Isforhold", "Før/efter isbehandling; tid siden behandling og hvor meget isen var brugt"],
            ["Skøjteopsætning", "Sliberadius, klinge, profil og slibedato"],
            ["Følelse", "Stop, sving til begge sider, glid og hvor problemet opstod"]
          ]
        },
        fi: {
          headers: ["Kirjaa", "Hyödylliset lisätiedot"],
          rows: [
            ["Jään pintalämpötila", "Mittauskohta, menetelmä, lähde ja aika; kirjaa halli-ilma erikseen, jos saatavilla"],
            ["Jääolosuhteet", "Ennen/jälkeen huollon; huollosta kulunut aika ja jään käyttömäärä"],
            ["Luistinten kokoonpano", "Teroitusura, terä, profiili ja teroituspäivä"],
            ["Tuntuma", "Pysähdykset, käännökset molempiin suuntiin, liuku ja ongelman paikka"]
          ]
        },
        de: {
          headers: ["Notieren", "Nützliche Angaben"],
          rows: [
            ["Temperatur der Eisoberfläche", "Messpunkt, Methode, Quelle und Zeitpunkt; Hallenluft separat notieren"],
            ["Eisbedingungen", "Vor/nach der Aufbereitung; Zeit seit der Aufbereitung und Nutzung der Fläche"],
            ["Schlittschuh-Setup", "Hohlschliff, Kufe, Profil und Schleifdatum"],
            ["Gefühl", "Stopps, Kurven in beide Richtungen, Gleiten und Ort des Problems"]
          ]
        },
        fr: {
          headers: ["À noter", "Détails utiles"],
          rows: [
            ["Température de surface", "Point, méthode, source et heure ; noter l’air séparément si disponible"],
            ["Conditions de glace", "Avant/après surfaçage ; temps écoulé et fréquentation de la glace"],
            ["Configuration", "Creux, lame, profil et date d’affûtage"],
            ["Sensations", "Arrêts, virages dans les deux sens, glisse et lieu du problème"]
          ]
        },
        cs: {
          headers: ["Zaznamenejte", "Užitečné podrobnosti"],
          rows: [
            ["Teplota povrchu ledu", "Místo, metoda, zdroj a čas měření; vzduch v hale zapisujte zvlášť"],
            ["Stav ledu", "Před/po úpravě; čas od úpravy a míra využití plochy"],
            ["Nastavení bruslí", "Žlábek, nůž, profil a datum broušení"],
            ["Pocit při jízdě", "Zastavení, zatáčky na obě strany, skluz a místo problému"]
          ]
        }
      }
    },
    {
      id: "rink-data",
      heading: {
        en: "Are ice-surface readings published by rink?",
        sv: "Publiceras mätningar av isytan per hall?",
        no: "Publiseres målinger av isoverflaten for hver hall?",
        da: "Offentliggøres målinger af isoverfladen for hver hal?",
        fi: "Julkaistaanko hallikohtaisia jään pintamittauksia?",
        de: "Gibt es veröffentlichte Messwerte der Eisoberfläche pro Halle?",
        fr: "Les mesures de surface sont-elles publiées par patinoire ?",
        cs: "Zveřejňují stadiony měření povrchu ledu?"
      },
      text: {
        en: "A useful comparison needs consistent, dated readings of the ice surface—not air temperature or a refrigeration setting. We have not found a reliable public source that regularly publishes comparable surface readings across rinks, so this guide does not invent a ranking of “fast” and “slow” ice.\n\nIf a rink shares a reading, note the source, method, measurement point and time. Otherwise, ask what is being measured and keep your own session log. A little honest uncertainty beats a confident table comparing apples, oranges and one Zamboni.",
        sv: "En vettig jämförelse kräver återkommande, daterade mätningar av själva isytan – inte lufttemperatur eller kylaggregatets inställning. Vi har inte hittat någon tillförlitlig offentlig källa som regelbundet publicerar jämförbara ytavläsningar från olika hallar. Därför hittar vi inte på en ranking av ”snabb” och ”långsam” is.\n\nOm en hall delar en mätning, anteckna källa, metod, mätpunkt och tid. Fråga annars vad som faktiskt mäts och för en egen logg. Lite hederlig osäkerhet slår en tvärsäker tabell som jämför äpplen, apelsiner och en Zamboni.",
        no: "En nyttig sammenligning krever jevnlige, daterte målinger av selve isoverflaten – ikke lufttemperatur eller innstillingen på kjøleanlegget. Vi har ikke funnet en pålitelig offentlig kilde som regelmessig publiserer sammenlignbare overflatemålinger fra ulike ishaller. Derfor finner vi ikke på en rangering av «rask» og «treg» is.\n\nHvis en hall deler en måling, noter kilde, metode, målepunkt og tidspunkt. Spør ellers hva som faktisk måles, og før din egen logg. Litt ærlig usikkerhet er bedre enn en skråsikker tabell med epler, appelsiner og én ismaskin.",
        da: "En brugbar sammenligning kræver regelmæssige, daterede målinger af selve isoverfladen – ikke lufttemperatur eller køleanlæggets indstilling. Vi har ikke fundet en pålidelig offentlig kilde, der løbende offentliggør sammenlignelige overflademålinger fra forskellige haller. Derfor opfinder vi ikke en rangliste over “hurtig” og “langsom” is.\n\nHvis en hal deler en måling, så notér kilde, metode, målepunkt og tidspunkt. Spørg ellers, hvad der faktisk måles, og før din egen log. Lidt ærlig usikkerhed er bedre end en skråsikker tabel med æbler, appelsiner og én ismaskine.",
        fi: "Hyödyllinen vertailu vaatii säännöllisiä, päivättyjä mittauksia itse jään pinnasta – ei halli-ilman lämpötilaa tai jäähdytyslaitteen asetusta. Emme ole löytäneet luotettavaa julkista lähdettä, joka julkaisee säännöllisesti vertailukelpoisia pintamittauksia eri halleista. Siksi emme keksi rankingia nopeasta ja hitaasta jäästä.\n\nJos halli jakaa mittaustuloksen, kirjaa lähde, menetelmä, mittauskohta ja aika. Muussa tapauksessa kysy, mitä todella mitataan, ja pidä omaa harjoituspäiväkirjaa. Rehellinen epävarmuus on parempi kuin itsevarma taulukko omenoista, appelsiineista ja yhdestä jääkoneesta.",
        de: "Ein sinnvoller Vergleich braucht regelmäßige, datierte Messungen der Eisoberfläche – keine Lufttemperatur und keine Einstellung der Kälteanlage. Wir haben keine verlässliche öffentliche Quelle gefunden, die regelmäßig vergleichbare Oberflächenwerte verschiedener Hallen veröffentlicht. Deshalb erfinden wir keine Rangliste für „schnelles“ und „langsames“ Eis.\n\nWenn eine Halle einen Messwert veröffentlicht, notiere Quelle, Methode, Messpunkt und Zeitpunkt. Frage sonst nach, was tatsächlich gemessen wird, und führe ein eigenes Protokoll. Ehrliche Unsicherheit ist besser als eine selbstsichere Tabelle mit Äpfeln, Orangen und einer Eisbearbeitungsmaschine.",
        fr: "Une comparaison utile exige des mesures régulières et datées de la surface de la glace — pas de la température de l’air ni du réglage du système frigorifique. Nous n’avons pas trouvé de source publique fiable qui publie régulièrement des mesures de surface comparables entre patinoires. Nous n’inventons donc pas de classement entre glace « rapide » et « lente ».\n\nSi une patinoire partage une mesure, notez la source, la méthode, le point de mesure et l’heure. Sinon, demandez ce qui est réellement mesuré et tenez votre propre journal. Un peu d’incertitude honnête vaut mieux qu’un tableau péremptoire de pommes, d’oranges et d’une surfaceuse.",
        cs: "Užitečné srovnání vyžaduje pravidelná a datovaná měření samotného povrchu ledu – nikoli teplotu vzduchu nebo nastavení chlazení. Nenašli jsme spolehlivý veřejný zdroj, který by pravidelně zveřejňoval srovnatelná měření povrchu z různých stadionů. Nevymýšlíme proto žebříček „rychlého“ a „pomalého“ ledu.\n\nPokud stadion zveřejní měření, poznamenejte zdroj, metodu, místo a čas. Jinak se zeptejte, co se skutečně měří, a veďte si vlastní záznamy. Trocha poctivé nejistoty je lepší než sebejistá tabulka jablek, pomerančů a jedné rolby."
      }
    },
    {
      id: "common-questions",
      heading: {
        en: "Quick questions",
        sv: "Vanliga frågor",
        no: "Vanlige spørsmål",
        da: "Ofte stillede spørgsmål",
        fi: "Usein kysyttyä",
        de: "Häufige Fragen",
        fr: "Questions fréquentes",
        cs: "Časté dotazy"
      },
      text: {
        en: "The short version, for when the next shift is already on the ice.",
        sv: "Kortversionen, när nästa lag redan står och knackar med klubborna.",
        no: "Kortversjonen, når neste lag allerede står og banker med køllene.",
        da: "Kort fortalt, når næste hold allerede står og banker med stavene.",
        fi: "Lyhyt vastaus tilanteeseen, jossa seuraava vuoro odottaa jo jäällä.",
        de: "Die Kurzfassung, wenn die nächste Mannschaft schon mit den Schlägern wartet.",
        fr: "La version courte, quand l’équipe suivante attend déjà avec les crosses.",
        cs: "Stručně pro chvíli, kdy už další tým čeká s hokejkami."
      },
      faqs: {
        en: [
          ["Does colder ice always mean more glide?", "No. Temperature is one factor in a system that also includes surface condition, speed, load, blade geometry and technique. A reading alone cannot predict your grip or glide."],
          ["Should I use a different hollow at every rink?", "Not automatically. Start with a sound, familiar setup; change only if a repeatable issue remains and discuss a small adjustment with a qualified sharpener."],
          ["What should I record with an ice-temperature reading?", "Note the measurement point, method, source and time, plus when the ice was last resurfaced. If you also record rink air, keep it as a separate reading."]
        ],
        sv: [
          ["Ger kallare is alltid mer glid?", "Nej. Temperaturen är en faktor bland flera: ytans skick, hastighet, belastning, skengeometri och teknik spelar också in. En mätning kan inte ensam förutsäga grepp eller glid."],
          ["Bör jag ha olika skålradie i varje hall?", "Inte automatiskt. Börja med en välfungerande, välbekant uppsättning. Ändra först om ett återkommande problem kvarstår och diskutera en liten justering med en kunnig slipare."],
          ["Vad bör jag anteckna med en mätning av istemperaturen?", "Skriv upp mätpunkt, metod, källa och tid samt när isen senast spolades. Om du även noterar halluft, håll den uppgiften separat."]
        ],
        no: [
          ["Gir kaldere is alltid bedre glid?", "Nei. Temperaturen er én faktor sammen med overflatens tilstand, fart, belastning, skøytejernets geometri og teknikk. En måling kan ikke alene forutsi grep eller glid."],
          ["Bør jeg bruke ulik hulning i hver hall?", "Ikke automatisk. Start med et kjent oppsett som fungerer. Endre først hvis et tilbakevendende problem vedvarer, og diskuter en liten justering med en kvalifisert sliper."],
          ["Hva bør jeg notere sammen med en måling av istemperaturen?", "Skriv ned målepunkt, metode, kilde og tidspunkt, samt når isen sist ble preparert. Noter halluft separat hvis du også måler den."]
        ],
        da: [
          ["Giver koldere is altid mere glid?", "Nej. Temperaturen er én faktor sammen med overfladens tilstand, fart, belastning, klingens geometri og teknik. En måling kan ikke alene forudsige greb eller glid."],
          ["Bør jeg bruge forskellig sliberadius i hver hal?", "Ikke automatisk. Begynd med et velkendt setup, der fungerer. Ændr først, hvis et tilbagevendende problem fortsætter, og tal med en faguddannet sliber om en lille justering."],
          ["Hvad bør jeg notere sammen med en måling af istemperaturen?", "Notér målepunkt, metode, kilde og tidspunkt samt hvornår isen sidst blev behandlet. Notér halluft separat, hvis du også måler den."]
        ],
        fi: [
          ["Tarkoittaako kylmempi jää aina parempaa liukua?", "Ei. Lämpötila on yksi tekijä pinnan kunnon, nopeuden, kuormituksen, terän geometrian ja tekniikan lisäksi. Yksi mittaus ei yksin ennusta pitoa tai liukua."],
          ["Tarvitsenko eri teroitusuran joka halliin?", "En automaattisesti. Aloita tutulla, toimivalla kokoonpanolla. Muuta sitä vasta, jos toistuva ongelma jatkuu, ja keskustele pienestä säädöstä ammattilaisen kanssa."],
          ["Mitä jään lämpötilamittauksen yhteydessä kannattaa kirjata?", "Merkitse mittauskohta, menetelmä, lähde ja aika sekä se, milloin jää on viimeksi huollettu. Kirjaa halli-ilma erikseen, jos mittaat myös sen."]
        ],
        de: [
          ["Bedeutet kälteres Eis immer mehr Gleiten?", "Nein. Die Temperatur ist ein Faktor neben Oberflächenzustand, Geschwindigkeit, Belastung, Kufengeometrie und Technik. Ein Messwert allein sagt Griff oder Gleiten nicht voraus."],
          ["Brauche ich in jeder Halle einen anderen Hohlschliff?", "Nicht automatisch. Beginne mit einem vertrauten, funktionierenden Setup. Ändere erst etwas, wenn ein wiederkehrendes Problem bleibt, und besprich eine kleine Anpassung mit einer qualifizierten Schleiferei."],
          ["Was sollte ich zu einer Eistemperaturmessung notieren?", "Notiere Messpunkt, Methode, Quelle und Zeitpunkt sowie den Zeitpunkt der letzten Eisaufbereitung. Falls du auch die Hallenluft misst, notiere sie separat."]
        ],
        fr: [
          ["Une glace plus froide offre-t-elle toujours plus de glisse ?", "Non. La température n’est qu’un facteur parmi l’état de la surface, la vitesse, la charge, la géométrie de la lame et la technique. Une mesure seule ne prédit ni l’accroche ni la glisse."],
          ["Faut-il un creux différent dans chaque patinoire ?", "Pas automatiquement. Commencez avec un réglage connu et fonctionnel. Ne changez que si un problème récurrent persiste, après en avoir parlé avec un affûteur qualifié."],
          ["Que noter avec une mesure de la température de la glace ?", "Notez le point, la méthode, la source et l’heure de mesure, ainsi que le dernier surfaçage. Si vous mesurez aussi l’air, consignez-le séparément."]
        ],
        cs: [
          ["Znamená chladnější led vždy lepší skluz?", "Ne. Teplota je jedním z faktorů vedle stavu povrchu, rychlosti, zatížení, geometrie nože a techniky. Samotné měření nedokáže předpovědět grip ani skluz."],
          ["Mám mít v každé hale jiný žlábek?", "Ne automaticky. Začněte s osvědčeným nastavením. Měňte je až tehdy, když přetrvává opakovaný problém, a malou úpravu proberte s odborným brusičem."],
          ["Co zaznamenat spolu s měřením teploty ledu?", "Poznamenejte místo, metodu, zdroj a čas měření i dobu od poslední úpravy ledu. Pokud měříte také vzduch v hale, zapisujte jej zvlášť."]
        ]
      }
    },
    {
      id: "sources",
      heading: {
        en: "Sources and limits",
        sv: "Källor och begränsningar",
        no: "Kilder og begrensninger",
        da: "Kilder og begrænsninger",
        fi: "Lähteet ja rajaukset",
        de: "Quellen und Grenzen",
        fr: "Sources et limites",
        cs: "Zdroje a omezení"
      },
      text: {
        en: "The references below cover ice-rink operation, manufacturer guidance on hollow choice and peer-reviewed research on skating friction. None provides a validated formula that converts ice-surface temperature into a recommended skate hollow. No independent professional skate-sharpener review of this page is claimed. Reference links checked 21 December 2026; the two added research sources were checked 22 December 2026.",
        sv: "Källorna nedan gäller ishallsdrift, tillverkarvägledning om skålradie och sakkunniggranskad forskning om friktion vid skridskoåkning. Ingen ger en validerad formel som översätter isytans temperatur till rekommenderad skålradie. Sidan har inte granskats oberoende av en professionell skridskoslipare. Länkar kontrollerade 21 december 2026; de två tillagda forskningskällorna kontrollerades 22 december 2026.",
        no: "Kildene nedenfor handler om drift av ishaller, produsentråd om hulning og fagfellevurdert forskning på friksjon ved skøyting. Ingen gir en validert formel som omgjør isoverflatens temperatur til anbefalt hulning. Siden er ikke uavhengig vurdert av en profesjonell skøytesliper. Lenker kontrollert 21. desember 2026; de to tilføyde forskningskildene ble kontrollert 22. desember 2026.",
        da: "Kilderne nedenfor dækker drift af skøjtehaller, producentvejledning om sliberadius og fagfællebedømt forskning i friktion ved skøjteløb. Ingen giver en valideret formel, der omregner isoverfladens temperatur til en anbefalet sliberadius. Siden er ikke uafhængigt vurderet af en professionel skøjtesliber. Links kontrolleret 21. december 2026; de to tilføjede forskningskilder blev kontrolleret 22. december 2026.",
        fi: "Alla olevat lähteet käsittelevät jäähallien toimintaa, valmistajan teroitusuraohjeita ja vertaisarvioitua luistelukitkan tutkimusta. Mikään niistä ei tarjoa validoitua kaavaa, joka muuntaisi jään pintalämpötilan suositelluksi teroitusuraksi. Ammattimainen luistinten teroittaja ei ole tarkistanut tätä sivua riippumattomasti. Linkit tarkistettu 21. joulukuuta 2026; kaksi lisättyä tutkimuslähdettä tarkistettiin 22. joulukuuta 2026.",
        de: "Die folgenden Quellen behandeln den Betrieb von Eisbahnen, Herstellerhinweise zur Wahl des Hohlschliffs und begutachtete Forschung zur Reibung beim Eislaufen. Keine bietet eine validierte Formel, die die Temperatur der Eisoberfläche in einen empfohlenen Hohlschliff umrechnet. Eine unabhängige Prüfung dieser Seite durch eine professionelle Schleiferei wird nicht behauptet. Links geprüft am 21. Dezember 2026; die beiden ergänzten Forschungsquellen wurden am 22. Dezember 2026 geprüft.",
        fr: "Les sources ci-dessous portent sur l’exploitation des patinoires, les conseils du fabricant sur le creux et la recherche évaluée par des pairs sur la friction en patinage. Aucune ne fournit de formule validée reliant la température de surface de la glace à un creux recommandé. Cette page n’a pas été relue indépendamment par un affûteur professionnel. Liens vérifiés le 21 décembre 2026 ; les deux sources de recherche ajoutées ont été vérifiées le 22 décembre 2026.",
        cs: "Níže uvedené zdroje se věnují provozu zimních stadionů, doporučením výrobce k žlábku a recenzovanému výzkumu tření při bruslení. Žádný z nich neposkytuje ověřený vzorec pro převod teploty povrchu ledu na doporučený žlábek. Neprohlašujeme, že stránku nezávisle zkontroloval profesionální brusič bruslí. Odkazy ověřeny 21. prosince 2026; dva doplněné výzkumné zdroje byly ověřeny 22. prosince 2026."
      },
      sources: [
        {
          href: "https://doi.org/10.1017/jog.2021.97",
          labels: {
            en: "Lever and colleagues (2022): Skate friction, from rink experiments to a unified hypothesis (Journal of Glaciology)",
            sv: "Lever med flera (2022): Skridskofriktion från rinkförsök till en samlad hypotes (Journal of Glaciology)",
            no: "Lever med flere (2022): Skøytefriksjon fra ishallforsøk til en samlet hypotese (Journal of Glaciology)",
            da: "Lever og kolleger (2022): Skøjtefriktion fra haleksperimenter til en samlet hypotese (Journal of Glaciology)",
            fi: "Lever ja kumppanit (2022): Luistelukitka jäähallikokeista yhtenäiseen hypoteesiin (Journal of Glaciology)",
            de: "Lever und Kollegen (2022): Kufenreibung von Eisbahnversuchen zu einer einheitlichen Hypothese (Journal of Glaciology)",
            fr: "Lever et ses collègues (2022) : friction du patin, des essais en patinoire à une hypothèse unifiée (Journal of Glaciology)",
            cs: "Lever a kolegové (2022): Tření brusle od pokusů na stadionu ke sjednocené hypotéze (Journal of Glaciology)"
          }
        },
        {
          href: "https://doi.org/10.1520/JAI101850",
          labels: {
            en: "Lockwood and Frost (2009): When metal meets ice—performance or injury (Journal of ASTM International)",
            sv: "Lockwood och Frost (2009): När metall möter is – prestation eller skada (Journal of ASTM International)",
            no: "Lockwood og Frost (2009): Når metall møter is – prestasjon eller skade (Journal of ASTM International)",
            da: "Lockwood og Frost (2009): Når metal møder is – præstation eller skade (Journal of ASTM International)",
            fi: "Lockwood ja Frost (2009): Kun metalli kohtaa jään – suorituskyky vai loukkaantuminen (Journal of ASTM International)",
            de: "Lockwood und Frost (2009): Wenn Metall auf Eis trifft – Leistung oder Verletzung (Journal of ASTM International)",
            fr: "Lockwood et Frost (2009) : quand le métal rencontre la glace – performance ou blessure (Journal of ASTM International)",
            cs: "Lockwood a Frost (2009): Když se kov setká s ledem – výkon, nebo zranění (Journal of ASTM International)"
          }
        },
        {
          href: "https://www.bladebuddyapp.com/guides/hollow-and-ice-temperature",
          labels: {
            en: "BladeBuddy: Hollow and ice temperature (commercial guide)",
            sv: "BladeBuddy: Skålradie och istemperatur (kommersiell guide)",
            no: "BladeBuddy: Hulning og istemperatur (kommersiell guide)",
            da: "BladeBuddy: Sliberadius og istemperatur (kommerciel guide)",
            fi: "BladeBuddy: Teroitusura ja jään lämpötila (kaupallinen opas)",
            de: "BladeBuddy: Hohlschliff und Eistemperatur (kommerzieller Ratgeber)",
            fr: "BladeBuddy : creux et température de la glace (guide commercial)",
            cs: "BladeBuddy: Žlábek a teplota ledu (komerční průvodce)"
          }
        },
        {
          href: "https://www.timeoutsports.ca/blogs/news/skate-sharpening-hollow-guide-for-different-ice-conditions",
          labels: {
            en: "Time Out Source for Sports: Hollow guide for ice conditions (retailer)",
            sv: "Time Out Source for Sports: Skålradie för olika isförhållanden (återförsäljare)",
            no: "Time Out Source for Sports: Hulning for ulike isforhold (forhandler)",
            da: "Time Out Source for Sports: Sliberadius til forskellige isforhold (forhandler)",
            fi: "Time Out Source for Sports: Teroitusurat eri jääolosuhteisiin (jälleenmyyjä)",
            de: "Time Out Source for Sports: Hohlschliff für verschiedene Eisbedingungen (Händler)",
            fr: "Time Out Source for Sports : creux selon les conditions de glace (détaillant)",
            cs: "Time Out Source for Sports: Žlábek podle stavu ledu (prodejce)"
          }
        },
        {
          href: "https://www.nature.com/articles/s41598-025-97405-5",
          labels: {
            en: "Scientific Reports (2025): Arena ice quality and performance",
            sv: "Scientific Reports (2025): Iskvalitet i ishallar och prestation",
            no: "Scientific Reports (2025): Iskvalitet i ishaller og prestasjon",
            da: "Scientific Reports (2025): Iskvalitet i skøjtehaller og præstation",
            fi: "Scientific Reports (2025): Jäähallien jään laatu ja suorituskyky",
            de: "Scientific Reports (2025): Eisqualität in Hallen und Leistung",
            fr: "Scientific Reports (2025) : qualité de glace et performance",
            cs: "Scientific Reports (2025): Kvalita ledu na stadionech a výkon"
          }
        },
        {
          href: "https://eu-west.iihf.com/en/static/5890/iihf-ice-rink-guide",
          labels: {
            en: "IIHF: Ice Rink Guide",
            sv: "IIHF: Guide för ishallar",
            no: "IIHF: Guide for ishaller",
            da: "IIHF: Guide til skøjtehaller",
            fi: "IIHF: Jäähalliopas",
            de: "IIHF: Leitfaden für Eisbahnen",
            fr: "IIHF : guide des patinoires",
            cs: "IIHF: Příručka pro zimní stadiony"
          }
        },
        {
          href: "https://www.prosharp.com/guides",
          labels: {
            en: "ProSharp: Guides and sharpening FAQ",
            sv: "ProSharp: Guider och frågor om slipning",
            no: "ProSharp: Guider og spørsmål om sliping",
            da: "ProSharp: Guides og spørgsmål om slibning",
            fi: "ProSharp: Oppaat ja teroituksen usein kysytyt kysymykset",
            de: "ProSharp: Ratgeber und FAQ zum Schliff",
            fr: "ProSharp : guides et FAQ sur l’affûtage",
            cs: "ProSharp: Průvodce a časté dotazy k broušení"
          }
        },
        {
          href: "https://doi.org/10.1007/s40544-022-0711-9",
          labels: {
            en: "Du, Ke & Hong (2023): How ploughing and frictional melting regulate ice-skating friction",
            sv: "Du, Ke och Hong (2023): Hur plöjning och friktionssmältning påverkar friktionen vid skridskoåkning",
            no: "Du, Ke og Hong (2023): Hvordan pløying og friksjonssmelting påvirker friksjonen ved skøyting",
            da: "Du, Ke og Hong (2023): Hvordan pløjning og friktionssmeltning påvirker friktionen ved skøjteløb",
            fi: "Du, Ke ja Hong (2023): Jään muokkautumisen ja kitkasulamisen vaikutus luistelukitkaan",
            de: "Du, Ke und Hong (2023): Wie Pflügen und Reibungsschmelzen die Reibung beim Eislaufen beeinflussen",
            fr: "Du, Ke et Hong (2023) : effet du labourage et de la fusion par friction sur le patinage",
            cs: "Du, Ke a Hong (2023): Vliv plužení a třecího tání na tření při bruslení"
          }
        },
        {
          href: "https://doi.org/10.1007/s12283-010-0050-3",
          labels: {
            en: "Federolf & Redmond (2010): Does skate sharpening affect individual skating performance?",
            sv: "Federolf och Redmond (2010): Påverkar skridskoslipning individens åkprestation?",
            no: "Federolf og Redmond (2010): Påvirker skøytesliping den enkeltes prestasjon?",
            da: "Federolf og Redmond (2010): Påvirker skøjteslibning den enkelte skøjteløbers præstation?",
            fi: "Federolf ja Redmond (2010): Vaikuttaako luistinten teroitus yksilön luistelusuoritukseen?",
            de: "Federolf und Redmond (2010): Beeinflusst der Schliff die individuelle Leistung beim Eislaufen?",
            fr: "Federolf et Redmond (2010) : l’affûtage influence-t-il la performance individuelle ?",
            cs: "Federolf a Redmond (2010): Ovlivňuje broušení individuální výkon bruslaře?"
          }
        }
      ]
    }
  ]
};

module.exports = page;
