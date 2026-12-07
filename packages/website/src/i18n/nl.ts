import type { Dictionary } from "./types";

export const nl: Dictionary = {
  htmlLang: "nl",
  meta: {
    title: "tokenizen | Bewijs van wat AI-agents echt afleverden",
    description:
      "Getekende bonnetjes voor betalingen tussen AI-agents: bewijs van wat geleverd is, en bewijs van wat een inspectie vond. Gebouwd door twee broers uit Eindhoven. Nog geen betalende klanten, dat zeggen we er gewoon bij.",
    ogLocale: "nl_NL",
    ogTitle: "tokenizen | Bewijs van wat AI-agents echt afleverden",
    ogDescription:
      "Getekende bonnetjes voor betalingen tussen AI-agents: bewijs van wat geleverd is, en bewijs van wat een inspectie vond. Gebouwd door twee broers uit Eindhoven. Nog geen betalende klanten, dat zeggen we er gewoon bij.",
    twitterTitle: "tokenizen | Bewijs van wat AI-agents echt afleverden",
    twitterDescription:
      "Getekende bonnetjes voor betalingen tussen AI-agents: bewijs van wat geleverd is en wat een inspectie vond. Twee broers in Eindhoven.",
  },
  header: {
    navLabel: "Hoofdnavigatie",
    mobileNavLabel: "Mobiele navigatie",
    links: [
      { href: "/signal-log", label: "Signal log" },
      { href: "/scan", label: "Contractscan" },
      { href: "/security", label: "Beveiliging" },
      { href: "/tools", label: "Gereedschap" },
      { href: "/notes", label: "Notities" },
      { href: "/blog", label: "Blog" },
      { href: "/about", label: "Over ons" },
    ],
    checksLabel: "Gratis checks",
    checks: [
      { href: "/cra-check", label: "GitHub-repository controleren (CRA)" },
      { href: "/x402-check", label: "x402-endpoint controleren" },
      { href: "/check", label: "Eigenaarschap van je endpoint" },
    ],
    github: "GitHub",
    openMenu: "Open menu",
    closeMenu: "Sluit menu",
  },
  languageSwitch: {
    groupLabel: "Kies taal",
    nl: "NL",
    en: "EN",
  },
  themeToggle: {
    groupLabel: "Kies thema",
    light: "Licht",
    system: "Systeem",
    dark: "Donker",
  },
  hero: {
    eyebrow: "Open source infrastructuur voor de AI-agent-economie",
    h1Line1: "AI-agenten doen straks zaken met elkaar.",
    h1Line2: "Niemand kan nakijken wat er echt gebeurde.",
    body: "Een AI-agent koopt iets bij een andere agent en betaalt binnen een seconde. Of er ook echt geleverd is wat beloofd was, legt niemand vast. Wij maken daar ondertekende bonnetjes van. Twee soorten: een bonnetje van wat er geleverd werd, en een bonnetje van wat een controle van zo'n agent werkelijk aantrof. Allebei na te lezen door de volgende die zaken wil doen.",
    clarifier: "De koper tekent de claim, want alleen hij weet wat er echt aankwam. Wat ontstaat is desondanks het trackrecord van de verkoper: het bewijs dat een goede verkoper aan de volgende koper kan tonen.",
    trustLine: "Geen token · geen lening · geen yield",
    ctaPrimary: "Bekijk de code op GitHub",
    ctaSecondary: "Hoe het werkt",
    installLabel: "of direct proberen:",
  },
  problem: {
    eyebrow: "Het probleem",
    h2: "Betalen gaat al vanzelf. Nakijken wat je kreeg, niet.",
    body: "Een agent betaalt in een seconde voor rekenkracht, opslag of toegang tot een dienst. Kreeg hij minder dan beloofd, dan verdwijnt dat zodra de sessie stopt. Er blijft niets over dat iemand later kan bekijken. Geen klacht, geen bewijs, geen geheugen.",
    cards: [
      {
        title: "De koper weet het",
        body: "Hij zag de output, of zag hem niet. Maar die kennis gaat verloren zodra de sessie eindigt.",
      },
      {
        title: "De volgende koper niet",
        body: "Die begint blind bij dezelfde verkoper, zonder geschiedenis om op te checken vóór hij zelf betaalt.",
      },
      {
        title: "Meestal geen vastlegging van de claim",
        body: "Zonder ondertekend spoor is er niets dat een belofte aan een geclaimde levering koppelt, laat staan iets dat een volgende koper kan controleren.",
      },
    ],
  },
  whyNow: {
    eyebrow: "Waarom nu",
    h2: "Drie ontwikkelingen vallen dit jaar samen.",
    body: "In onze eigen negen scans van augustus 2026 was het patroon hetzelfde: de koperskant van de agent-economie krijgt alle aandacht. De verkoperskant en het object zelf (het bewijs) blijft onderbelicht, precies op het moment dat regelgeving en betaalrails er wél om vragen.",
    reasons: [
      {
        date: "20 juli 2026",
        title: "EU Digital Product Passport-register live",
        body: "De Europese Commissie opende het DPP-register; verplichte paspoorten volgen gefaseerd per productcategorie (batterijen vanaf feb. 2027). Dat laat zien dat een machineleesbaar productpaspoort zonder financiële functie een echte EU-norm wordt, niet dat het nu al overal verplicht is.",
      },
      {
        date: "regelgeving",
        title: "EU AI Act, Artikel 14",
        body: "Hoog-risico AI-systemen moeten aantoonbaar door mensen te overzien zijn. Dat vraagt om een controleerbaar spoor van wat een autonome agent deed, precies het soort auditeerbaarheid waar Tokenizen op inspeelt, zonder dat wij zelf een Artikel 14-nalevingsclaim doen.",
      },
      {
        date: "doorlopend",
        title: "x402 en Google AP2 laten één vraag open",
        body: "Coinbase en Google bouwden de betaal- en autorisatie-rails. “Wat koop ik precies, en mag de verkoper dit leveren?” blijft onbeantwoord.",
      },
    ],
  },
  product: {
    eyebrow: "Pijler 1: bewijs van levering",
    h2: "Een bonnetje van wat er geleverd is. Geen cijfer, geen oordeel.",
    body: "Zodra een agent betaald heeft, legt hij vast of hij kreeg wat beloofd was: ja, nee, of gedeeltelijk. Dat bonnetje wordt ondertekend, dus een latere wijziging valt op. Wie later met diezelfde verkoper zaken wil doen, kan die geschiedenis opvragen voordat hij betaalt.",
    codeLabelRecordCall: "MCP tool-call → record_delivery",
    codeLabelHistoryCall: "MCP tool-call → get_delivery_history",
    codeLabelResult: "antwoord",
    note: "Dit is een fictief voorbeeld: de adressen, hashes en handtekening hierboven zijn verzonnen om het schema te tonen, niet afgeleid van een echte claim. Voor een echte, live claim zie het bewijs-blok in de Status-sectie hieronder. Het volledige schema staat in `packages/capacity-attest/src/schema.ts`.",
    cards: [
      {
        title: "record_delivery",
        body: "De betalende agent roept dit aan ná een x402-afwikkeling. De server valideert eerst het schema, dan of `claimId` echt de hash van de inhoud is, en dan of `signature` terugrekent naar `buyerAddress`. Pas dan komt de claim op de append-only ledger.",
      },
      {
        title: "get_delivery_history",
        body: "Bij een `sellerAddress`: alle bekende, handtekening-geverifieerde claims tegen die verkoper, chronologisch. Puur feitelijk: geen gemiddelde, geen percentage, geen vertrouwensscore.",
      },
    ],
  },
  secondPillar: {
    eyebrow: "Pijler 2",
    h2: "Bewijs van controle, niet van veiligheid.",
    body: "Een bedrijf dat een vreemde AI-agent binnenlaat heeft alleen de folder van de maker. Pijler 2 maakt daar een bonnetje van dat iedereen kan nakijken: de eigenaar bewijst eerst dat de endpoint van hem is, geeft toestemming, en wij leggen vast wat wij werkelijk aantroffen. Ondertekend, met een datum, en door iedereen na te lezen.",
    cards: [
      {
        title: "De eigenaar bewijst dat het van hem is",
        body: "Hij zet een code in zijn DNS of als bestand op zijn eigen server. Daarmee toont hij aan dat hij de endpoint beheert, zoals een briefje in je brievenbus aantoont dat het jouw huis is.",
      },
      {
        title: "Hij geeft toestemming",
        body: "Zonder uitdrukkelijke toestemming raken wij een endpoint niet aan, en wij zetten nooit iemand op een lijst die er niet om gevraagd heeft.",
      },
      {
        title: "Wij schrijven op wat we zagen",
        body: "Geen cijfer en geen oordeel. Wat wij niet konden vaststellen heet onvaststelbaar, en dat staat er dan ook gewoon.",
      },
    ],
    honestNote: "Wij zetten nooit het stempel veilig. Een test kan laten zien dat er iets mis is, maar nooit bewijzen dat er niets mis is.",
    ctaLabel: "Probeer het gratis",
    ctaNote: "Gratis en zonder account. De betaalde stempel staat bewust nog uit.",
  },
  howItWorks: {
    eyebrow: "Hoe het werkt",
    h2: "Vier stappen, geen tussenpersoon.",
    body: "Tokenizen verifieert zelf geen betalingen en wikkelt ze ook niet af, dat gebeurt al bij x402. Het grootboek registreert alleen de bon van een afwikkeling die al heeft plaatsgevonden.",
    steps: [
      {
        title: "Agent betaalt via x402",
        body: "Een AI-agent koopt capaciteit (GPU-uren, opslag, API-credits, bandbreedte) bij een andere agent of dienst.",
      },
      {
        title: "Koper tekent een claim",
        body: "Na afwikkeling legt de betalende agent vast of het beloofde is aangekomen: ja / nee / gedeeltelijk, plus een hash van het bewijs.",
      },
      {
        title: "Claim naar de ledger",
        body: "record_delivery valideert schema, claimId en handtekening, en schrijft de claim append-only weg. Niet te wijzigen achteraf.",
      },
      {
        title: "Volgende koper checkt eerst",
        body: "Vóór hij zelf betaalt roept een agent get_delivery_history aan en ziet de ruwe leveringsgeschiedenis van die verkoper.",
      },
    ],
  },
  boundaries: {
    eyebrow: "Ontwerpgrenzen",
    h2: "Bewust géén token, géén rente, géén lening.",
    body: "Het is een bewuste, harde ontwerpgrens, en een strategische: het houdt Tokenizen buiten de zwaarst gereguleerde en meest gehypte hoek van crypto. De grens is expliciet ingebakken in het schema en de documentatie, niet weggemoffeld.",
    columns: [
      {
        label: "Wel: bouwen we",
        items: [
          "Verificatie van levering (delivered: yes/no/partial + evidence hash)",
          "Append-only audit-trail, content-addressed, dus een latere wijziging valt op",
          "MCP-tools om vóór betaling de geschiedenis van een verkoper te checken",
          "Echte capaciteitshandel: GPU-uren, opslag, API-credits, bandbreedte",
        ],
      },
      {
        label: "Met vangrail",
        items: [
          "Settlement is spot-only (direct afgewikkeld, nooit op krediet of termijn)",
          "Credits zijn inwisselbare vouchers voor capaciteit, geen verhandelbaar instrument",
          "Bewijsmateriaal wordt als hash opgeslagen, niet als data zelf",
        ],
      },
      {
        label: "Nooit: vast uitgesloten",
        items: [
          "Geen eigen token of munt",
          "Geen leningen",
          "Geen rente op betalingen",
          "Geen factoring / invoice-financing",
          "Geen yield-producten",
        ],
      },
    ],
  },
  openSource: {
    eyebrow: "Open source & voor developers",
    h2: "De code is er. En nu ook op npm.",
    body: "`capacity-attest` is een MCP-server, geschreven in TypeScript, met een testsuite. Het pakket staat live op npm en is geregistreerd in het officiële MCP-register als `io.github.holistis/capacity-attest`. Een agent kan de server direct aanroepen zonder eerst de repository te klonen.",
    badges: {
      mit: "MIT-licentie",
      typescript: "TypeScript",
      mcp: "Model Context Protocol",
      status: "live op npm",
    },
    npmLabel: "npmjs.com/package/capacity-attest",
    installIntro: "Voor lokale ontwikkeling: kloon de repository, installeer, bouw, en draai de meegeleverde end-to-end demo, die een wegwerp-testwallet gebruikt en raakt geen live infrastructuur aan.",
    localDevLabel: "lokale ontwikkeling",
    repoButton: "Repository op GitHub",
    terminalLabel: "installeren",
    localTerminalLabel: "terminal",
    commentBuild: "tsc -> dist/",
    commentTest: "vitest run",
    commentDemo: "end-to-end lokale demo, TEST-sleutels, geen live infra",
    copyLabel: "Kopieer",
    copiedLabel: "Gekopieerd",
  },
  metingen: {
    eyebrow: "Wat we gemeten hebben",
    h2: "Onze eigen controle bleek fout. We hebben het uitgezocht, gerepareerd en hier opgeschreven.",
    body:
      "Een computerprogramma dat zelf iets koopt, wil vooraf weten of de verkoper netjes om geld vraagt. " +
      "Daar maakten wij een gratis controleprogramma voor. In oktober lieten we het los op zestig echte " +
      "verkopers, en toen bleek dat het bij de meesten onterecht zei dat zij het fout deden. De fout zat " +
      "bij ons: ons programma klopte op de verkeerde deur. Dat is nu gerepareerd. Het staat hier omdat een " +
      "cijfer zonder methode niets waard is, en omdat wie zijn eigen fout verzwijgt zijn cijfers later ook " +
      "niet meer waard is.",
    rows: [
      {
        date: "18 oktober 2026",
        title: "Van vierenzestig procent fout naar nul",
        body:
          "We namen zestig verkopers uit de openbare lijst van Coinbase en vroegen elk van hen een keer om " +
          "een prijs. Negenenvijftig vragen echt geld. Van die negenenvijftig gaven wij er achtendertig " +
          "onterecht een onvoldoende. Na de reparatie: geen een. De methode en de ruwe uitkomst staan in de " +
          "code, dus je kunt het zelf overdoen.",
      },
      {
        date: "oktober 2026",
        title: "Vier bouwers gebruiken onze manier van tellen",
        body:
          "In de openbare gesprekken over deze afspraken namen vier mensen onze indeling over. De " +
          "belangrijkste is het verschil tussen \"dit is fout\" en \"dit kon ik niet nakijken\". Dat klinkt " +
          "klein en is het niet: wie die twee op een hoop gooit, geeft een eerlijke verkoper de schuld van " +
          "een storing bij de controleur.",
      },
      {
        date: "stand van nu",
        title: "Nog geen betalende klant",
        body:
          "Nul. Er is buiten dit project nog niemand die hiervoor betaalt. Dat schrijven we liever zelf op " +
          "dan dat iemand het ontdekt.",
      },
      {
        date: "laatste veertien dagen",
        title: "Honderd mensen keken, niemand installeerde",
        body:
          "Honderdtwee mensen haalden de code binnen om te kijken. Het aantal installaties staat op nul. " +
          "Dat betekent dat we gevonden worden en niet overtuigen, en dat is een ander probleem dan " +
          "onbekend zijn.",
      },
    ],
    footer:
      "Elke regel hierboven heeft een datum en een manier van meten. Verandert een cijfer, dan verandert de " +
      "regel en blijft de datum zichtbaar. Zo kun je zien of iets nog waar is in plaats van het te moeten " +
      "aannemen. De code en de ruwe uitkomsten staan op github.com/holistis/agent-receipt-verify, dus je " +
      "kunt elke regel hierboven zelf narekenen.",
  },
  status: {
    eyebrow: "Status",
    h2: "Geen betalende klanten. Wel drie externe partijen die op het formaat bouwen, en werk dat anderen zelf hebben nagerekend.",
    body: "Tokenizen is open source en in actieve ontwikkeling. Er zijn geen betalende klanten en geen samenwerkingen. Wat er wel is: drie partijen buiten dit project bouwen inmiddels op het claimformaat. Een van hen heeft onze verifier van de grond af opnieuw gebouwd in een andere taal en levert hem mee in zijn eigen pakket. Een ander noemt het measured-blok de bron van waarheid voor gemeten levering in zijn eigen conceptspecificatie, vastgepind op een commit van deze repo. Het volgende dat telt is de ondertekende testvectoren in een officiële conformance-set krijgen, zodat iedereen die later meedoet er langs moet.",
    checkpoints: [
      {
        title: "npm-publicatie",
        body: "capacity-attest staat live op npm en in het MCP-register.",
        achieved: true,
      },
      {
        title: "Eerste extern gebruik",
        body: "Iemand buiten dit project die van capacity-attest afhangt zonder dat wij het voordoen. Drie partijen doen dat nu: Predge, in een concept-conventie voor grounded feedback bij ERC-8004 (geen ERC-8004-document) die deze repo op commit-niveau vastpint; een externe ontwikkelaar die de verifier in Python herbouwde en meelevert in een gepubliceerd pakket; en een losse auteur die een BSV-rail-adapter op hetzelfde claimformaat bouwde.",
        achieved: true,
      },
      {
        title: "Onafhankelijke verificatie door andermans code",
        body: "Een externe ontwikkelaar heeft de verifier van de grond af opnieuw gebouwd in Python, alleen met de standaardbibliotheek, met eigen code voor secp256k1, EIP-191 en canonieke JSON. Zeven van zeven vectoren komen overeen, inclusief beide negatieve controles. De verifier zit in hun gepubliceerde pakket, en een regressietest tegen onze vectoren draait in hun repository.",
        achieved: true,
      },
      {
        title: "Een externe agent die zelf record_delivery aanroept",
        body: "Anderen verifiëren onze claims en hangen van het formaat af, maar we hebben nog geen bewijs van een agent van een andere partij die in productie een leveringsclaim via de MCP-tool wegschrijft. Tot we dat zien, blijft dit open.",
        achieved: false,
      },
      {
        title: "Het formaat in een officiële conformance-set",
        body: "Het measured-blok zit al in de eigen concept-conformance-set van Predge: vijf ondertekende vectoren, waarvan twee het measured-blok dragen, en twee verifiers die Predge zelf schreef. Op 14 oktober schreef een bijdrager die sectie 5.5 van de x402-spec voorstelt (open PR 3776) dat die vijf vectoren ongewijzigd in een gedeelde conformance-set kunnen, naast een set van 728 items van een andere bijdrager, bijna allemaal gewone USDC-overschrijvingen, en drie vectoren die een derde aanbood te publiceren. Dat is een aanbod van een bijdrager, geen gepubliceerd besluit, dus dit blijft open tot de vectoren in een set staan.",
        achieved: false,
      },
    ],
    proof: {
      title: "Door anderen gecontroleerd, en on-chain feiten die iedereen kan lezen",
      body: "Door anderen gecontroleerd: op 1 september 2026 berekende een externe ontwikkelaar het claimId van een van onze echte testbetalingen van 0,001 USDC op Base mainnet opnieuw (onze eigen test van onze eigen dienst) en haalde de koper uit de handtekening, met de kanttekening dat dit geen levering bewijst. Een andere externe ontwikkelaar herbouwde onze verifier van de grond af in Python, en die komt overeen met onze zeven testvectoren. On-chain feiten die we zelf publiceerden, door iedereen te lezen: leveringsclaims op Base, Optimism en Ethereum mainnet, en één giveFeedback-aanroep van een testagent die wij registreerden naar het ERC-8004 Reputation Registry op Base mainnet.",
      txLabel: "Bekijk de transactie",
      verificationLabel: "Bekijk de verificatie",
    },
    limitation: {
      title: "Bekende grens: het grootboek is nog lokaal",
      body: "`npm install capacity-attest` start standaard een lokaal grootboek per installatie (in te stellen via `CAPACITY_ATTEST_DATA_DIR`). Twee onafhankelijke installaties zien elkaars claims nog niet automatisch via die standaardinstelling; dat blijft de volgende bouwstap. Wat er intussen wél is, en live geverifieerd op Base mainnet: claims publiceren en terugvinden via de Ethereum Attestation Service, én een echte `giveFeedback()`-koppeling met de ERC-8004 Reputation Registry, zodat het leveringsfeit ook zichtbaar wordt in het ERC-8004 Reputation Registry. Beide zijn geteste, opt-in bouwstenen: klaar om te gebruiken, nog niet automatisch actief tussen installaties.",
    },
  },
  footer: {
    tagline: "Beveiligingsonderzoek, gratis checks en een logboek met een tijdstempel buiten onze controle. Twee broers in Eindhoven.",
    maintainedBy: "Onderhouden door",
    githubLabel: "github.com/holistis/tokenizen",
    signalLogLabel: "Signal log",
    termsLabel: "Voorwaarden",
    trackRecordLabel: "Track record",
    privacyLabel: "Privacy",
    badgeAlt: "OpenSSF Best Practices badge: passing",
    badgeNote: "Een checklist die we zelf invulden, geen beoordeling door anderen. Twee criteria staan op niet gehaald.",
    copyright: "© 2026 tokenizen. Open source, MIT-licentie.",
    legend: [
      { dot: "bg-rule-green", label: "wel: bouwen we" },
      { dot: "bg-rule-yellow", label: "met guardrail" },
      { dot: "bg-rule-red", label: "nooit, vast uitgesloten" },
    ],
  },
  trustRadar: {
    metaTitle: "Trust Radar | tokenizen",
    metaDescription: "Een gratis, openbare lijst van MCP-servers waarvan de eigenaar zelf om een controle vroeg en aantoonde dat hij de endpoint beheert. Geen beveiligingsaudit, en nooit een vermelding waar de eigenaar niet om gevraagd heeft.",
    eyebrow: "Gratis en openbaar",
    h1: "Trust Radar",
    intro: "Een openbare lijst van MCP-servers waarvan de eigenaar zelf om een controle vroeg, aantoonde dat hij de endpoint beheert, en toestemming gaf om het ondertekende resultaat hier te tonen.",
    disclaimer: "Dit is geen algemene beveiligingsaudit, en wij zetten hier nooit iemand neer die er niet om gevraagd heeft. Elke regel hieronder is een zelf aangevraagde controle met bewezen eigendom: de eigenaar toonde eerst aan dat hij het domein beheert, via een DNS TXT-record of een bestand op zijn eigen server, voordat het ondertekende resultaat werd gepubliceerd. “Controles doorstaan” betekent dat de ondertekende controles zijn uitgevoerd en dat er geen enkele faalde. Het is geen garantie dat de server veilig is.",
    checkedLabel: "Gecontroleerd",
    mailSubject: "Trust Radar: controle aanvragen",
    empty: {
      title: "Nog geen bevestigde endpoints.",
      body: "Hier staat niets totdat een eigenaar zelf om een controle vraagt, aantoont dat hij de endpoint beheert, en het ondertekende resultaat laat publiceren. Wij zetten nooit een endpoint op deze lijst zonder dat de eigenaar erom vroeg.",
      cta: "Wees de eerste, vraag een gratis stempel aan",
    },
    badges: {
      checksPassed: "Controles doorstaan",
      openUnclear: "Open, onduidelijk",
      selfDeclaredUnsafe: "Zelf onveilig genoemd",
    },
  },
  noscript: {
    h1: "Tokenizen: bewijs van levering voor de AI-agent-economie",
    body: "Tokenizen bouwt open-source infrastructuur voor de verkoperskant van de AI-agent-economie: een verifieerbaar bewijs dat een verkoper een recht echt heeft, en dat wat geleverd is overeenkomt met wat beloofd was.",
    h2: "Capacity Attest",
    productBody: "Wanneer een AI-agent via het x402-protocol betaalt voor capaciteit (GPU-uren, opslag, API-credits, bandbreedte) bij een andere agent, laat de betalende agent na afwikkeling een cryptografisch ondertekende claim achter of het geleverde overeenkwam met wat beloofd was. Andere agents kunnen die geschiedenis opvragen vóórdat ze zaken doen met een verkoper.",
    link: "Bekijk de code op GitHub",
  },
};
