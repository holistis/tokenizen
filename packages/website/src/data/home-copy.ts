// The words of the homepage and of the offer overview, in English and Dutch. Every claim here comes from something that is public or that
// the king approved: the published notes, the offer page, the scoreboard, the public GitHub advisory, and our own records (labelled as such).
// Anything that has no source yet is left out instead of being rounded up. No long dashes, no markdown.

export type Locale = "en" | "nl";

export const ADVISORY_URL = "https://github.com/pymc-labs/pymc-marketing/security/advisories/GHSA-72xh-gfpr-v9hx";
export const GITHUB_URL = "https://github.com/holistis/tokenizen";
/** The merged pull request that the note "Check. Pay. Prove." links. A test checks that the note still links the same address. */
export const MERGED_PR_URL = "https://github.com/tigerless-labs/autoharness/pull/278";
export const MERGED_NOTE_PATH = "/notes/check-pay-prove";
export const CONTACT_EMAIL = "info@tokenizen.nl";

export interface Offer {
  id: "checks" | "signal-log" | "security" | "scan" | "tools" | "sanctions";
  status: string;
  name: string;
  line: string;
  gets: string;
  verify: string;
  not: string;
  price: string;
  cta: { label: string; href: string };
}

const OFFERS_EN: Offer[] = [
  {
    id: "tools",
    status: "open source",
    name: "Receipts for AI-agent trades",
    line: "A payment proves money moved. Our receipts record what was offered and what the buyer says arrived. Run the code yourself, so you do not have to believe us.",
    gets: "capacity-attest (the buyer signs what arrived, linked to the seller's signed receipt), agent-receipt-verify, x402-lint and muraqib-agent-watch, plus MCP servers.",
    verify: "The code is on GitHub and the packages are on npm.",
    not: "No score, no verdict, no token of our own.",
    price: "Free",
    cta: { label: "See the tools", href: "/tools" },
  },
  {
    id: "sanctions",
    status: "open source",
    name: "Al-Muqarin, a sanctions list check",
    line: "Compares a company name with public sanctions lists and returns a signed, dated answer. If a list did not arrive, it says so and never says safe.",
    gets: "A signed receipt with one of four outcomes: match, candidate, not measurable, or no match in the list.",
    verify: "Anyone can rerun the tests and the planted faults, and check the signed lists without us.",
    not: "Never a statement that a name is safe. Not legal advice and not a screening certificate.",
    price: "Free",
    cta: { label: "Read how it works", href: "/notes/a-signed-receipt-for-every-name" },
  },
  {
    id: "checks",
    status: "free",
    name: "Free checks",
    line: "See in a minute what your public repository or payment endpoint shows.",
    gets: "A check of eight security signals in a public GitHub repository, a check of an x402 payment endpoint, and a proof that you own an endpoint.",
    verify: "Each result says which public pages were asked for and whether that worked. The grids above come from rule set 2026-10-28.6; the check now runs a newer one that also reads other CI systems, so a new run can give other numbers.",
    not: "Not a conformity assessment and not legal advice. The signals are a selection, not one per legal requirement.",
    price: "Free",
    cta: { label: "Check a repository", href: "/cra-check" },
  },
  {
    id: "signal-log",
    status: "early access",
    name: "Signal log",
    line: "Every week the same eight signals for your repositories, written into a log with a timestamp outside our control.",
    gets: "A weekly run for 3 (Solo) or 25 (Team) public repositories. You get the log by email, a timestamp from OpenTimestamps and the command to check it.",
    verify: "The timestamp can be checked without us. It counts as confirmed once Bitcoin has included it, usually some hours later.",
    not: "Run by hand for now. Email warnings are not built yet and there is no public place for logs. Not a compliance check.",
    price: "9.95 or 29.95 euro per month, VAT included",
    cta: { label: "See the offer", href: "/signal-log" },
  },
  {
    id: "security",
    status: "on request",
    name: "Security research",
    line: "We read your pipelines and automation the way an attacker does, and tell you what we find.",
    gets: "A written report, delivered to you privately, with the evidence we have for each finding, a severity and what is still open.",
    verify: "Our published GitHub advisory, with our account credited as reporter, is an example you can open yourself.",
    not: "Not a penetration test of your production systems and not a certificate.",
    price: "After a conversation. No fixed offer yet.",
    cta: { label: "See our record", href: "/security" },
  },
  {
    id: "scan",
    status: "pay per scan",
    name: "Smart contract scan",
    line: "Our cyber security scan reads smart contract code and returns possible weak spots for you to check. It finds some of what a human audit finds, and we publish how much. People pay by card or iDEAL, AI agents pay over x402.",
    gets: "A report of AI-generated hypotheses about the Solidity code in a public GitHub repository, to be reviewed by hand. You pay per scan in USDC over x402.",
    verify: "The public scoreboard lists every run. Version 3.1 found 8 of 105 known findings in its first 15 hypotheses, on contests that were no longer secret, after two changes at once. In the sealed run the earlier versions found 1 and 4. The rule of the sealed run was written down in public before it; for 3.1 it is only in our own notes. On 2 November 2026 the scan you buy found 14 of 20 known High bugs on five audits, and six of our research runs together found 77.4 percent (24 of 31) on seven; the result folders hold every verdict and a script that recounts them.",
    not: "Not an audit and no guarantee that a contract is safe. What it finds and misses is on the public scoreboard.",
    price: "Deep scan by card or iDEAL: 0.02 euro per line of Solidity, minimum 2 euro, and a full refund if the scan fails, finds nothing or reads less than half of your code. For AI agents an older x402 route remains: quick scan 1 dollar, full scan 5 dollars, paid in USDC on Base. Payment address: the official sources.",
    cta: { label: "Open the scoreboard", href: "/scoreboard" },
  },
];

const OFFERS_NL: Offer[] = [
  {
    id: "tools",
    status: "open source",
    name: "Bonnetjes voor AI-agenthandel",
    line: "Een betaling bewijst dat er geld ging. Onze bonnetjes leggen vast wat is aangeboden en wat de koper zegt te hebben ontvangen. Draai het zelf, dan hoef je ons niet te geloven.",
    gets: "capacity-attest (de koper ondertekent wat er aankwam, gekoppeld aan het ondertekende bonnetje van de verkoper), agent-receipt-verify, x402-lint en muraqib-agent-watch, plus MCP-servers.",
    verify: "De code staat op GitHub en de pakketten staan op npm.",
    not: "Geen score, geen oordeel, geen eigen token.",
    price: "Gratis",
    cta: { label: "Bekijk het gereedschap", href: "/tools" },
  },
  {
    id: "sanctions",
    status: "open source",
    name: "Al-Muqarin, een sanctielijst-check",
    line: "Vergelijkt een bedrijfsnaam met openbare sanctielijsten en geeft een ondertekend, gedateerd antwoord. Kwam een lijst niet binnen, dan zegt hij dat en zegt hij nooit veilig.",
    gets: "Een ondertekend bonnetje met een van vier uitkomsten: treffer, kandidaat, niet te meten, of geen treffer in de lijst.",
    verify: "Iedereen kan de tests en de geplante fouten opnieuw draaien, en de ondertekende lijsten zonder ons nalopen.",
    not: "Nooit een uitspraak dat een naam veilig is. Geen juridisch advies en geen screeningscertificaat.",
    price: "Gratis",
    cta: { label: "Lees hoe het werkt", href: "/notes/a-signed-receipt-for-every-name" },
  },
  {
    id: "checks",
    status: "gratis",
    name: "Gratis checks",
    line: "Zie in een minuut wat jouw openbare repository of betaalpunt laat zien.",
    gets: "Een check van acht beveiligingssignalen in een openbare GitHub-repository, een check van een x402-betaalpunt en een bewijs dat het punt van jou is.",
    verify: "Elke uitslag noemt welke openbare pagina's zijn opgevraagd en of dat lukte. De rasters hierboven komen uit regelversie 2026-10-28.6; de check draait nu op een nieuwere die ook andere CI-systemen leest, dus een nieuwe run kan andere getallen geven.",
    not: "Geen conformiteitsbeoordeling en geen juridisch advies. De signalen zijn een selectie, niet een per wettelijke eis.",
    price: "Gratis",
    cta: { label: "Check een repository", href: "/cra-check" },
  },
  {
    id: "signal-log",
    status: "vroege toegang",
    name: "Signal log",
    line: "Elke week dezelfde acht signalen van jouw repositories, vastgelegd in een logboek met een tijdstempel buiten onze controle.",
    gets: "Een wekelijkse run voor 3 (Solo) of 25 (Team) openbare repositories. Je krijgt het logboek per mail, een tijdstempel van OpenTimestamps en het commando om die te controleren.",
    verify: "De tijdstempel is te controleren zonder ons. Hij telt als bevestigd zodra Bitcoin hem heeft opgenomen, meestal enkele uren later.",
    not: "Voorlopig met de hand gedraaid. Waarschuwingsmails zijn nog niet gebouwd en er is geen openbare plek voor logboeken. Geen compliancecheck.",
    price: "9,95 of 29,95 euro per maand, inclusief btw",
    cta: { label: "Bekijk het aanbod", href: "/signal-log" },
  },
  {
    id: "security",
    status: "op aanvraag",
    name: "Beveiligingsonderzoek",
    line: "Wij lezen jouw pijplijnen en automatisering zoals een aanvaller dat doet, en vertellen wat we vinden.",
    gets: "Een schriftelijk rapport, privé aan jou geleverd, met het bewijs dat we per vondst hebben, een ernst en wat nog open staat.",
    verify: "Ons gepubliceerde GitHub-advisory, waarin ons account als melder staat, is een voorbeeld dat je zelf kunt openen.",
    not: "Geen penetratietest van je productiesystemen en geen certificaat.",
    price: "Na een gesprek. Nog geen vast aanbod.",
    cta: { label: "Bekijk ons dossier", href: "/security" },
  },
  {
    id: "scan",
    status: "per scan betalen",
    name: "Smart-contractscan",
    line: "Onze cyber security scan leest smart-contractcode en geeft mogelijke zwakke plekken terug om na te lopen. Hij vindt een deel van wat een menselijke audit vindt, en we publiceren hoeveel. Mensen betalen met kaart of iDEAL, AI-agents betalen via x402.",
    gets: "Een rapport met door AI bedachte hypotheses over de Solidity-code in een openbare GitHub-repository, om met de hand na te lopen. Je betaalt per scan in USDC via x402.",
    verify: "Het openbare scorebord noemt elke run. Versie 3.1 vond 8 van de 105 bekende bevindingen in zijn eerste 15 hypotheses, op wedstrijden die niet meer geheim waren, na twee wijzigingen tegelijk. In de verzegelde run vonden de eerdere versies er 1 en 4. De regel van de verzegelde run stond vooraf openbaar; voor 3.1 staat hij alleen in onze eigen notities. Op 2 november 2026 vond de scan die je koopt 14 van de 20 bekende High-bugs in vijf audits, en zes van onze onderzoeksruns samen vonden 77,4 procent (24 van 31) in zeven; de resultaatmappen bevatten elk oordeel en een script dat alles opnieuw telt.",
    not: "Geen audit en geen garantie dat een contract veilig is. Wat hij vindt en mist staat op het openbare scorebord.",
    price: "Diepe scan met kaart of iDEAL: 0,02 euro per regel Solidity, minimum 2 euro, en een volledige terugbetaling als de scan mislukt, niets vindt of minder dan de helft van je code leest. Voor AI-agents blijft een oudere x402-route: snelle scan 1 dollar, volledige scan 5 dollar, betaald in USDC op Base. Betaaladres: de officiële bronnen.",
    cta: { label: "Open het scorebord", href: "/scoreboard" },
  },
];

export const OFFERS: Record<Locale, Offer[]> = { en: OFFERS_EN, nl: OFFERS_NL };

export interface HomeCopy {
  hero: {
    eyebrow: string;
    h1a: string;
    h1b: string;
    body: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  proof: { heading: string; body: string; sealed: string; scoreboard: string };
  brothers: {
    heading: string;
    body: string;
    abdellah: { name: string; role: string; line: string };
    ahmed: { name: string; role: string; line: string };
    contact: string;
  };
  unknowns: { heading: string; intro: string; scan: string; pinned: string; warnings: string; scoreboard: string };
}

export const HOME: Record<Locale, HomeCopy> = {
  en: {
    hero: {
      eyebrow: "tokenizen.nl · Eindhoven",
      h1a: "We find security holes in software.",
      h1b: "We show our work, and our misses.",
      body: "Two brothers in Eindhoven. We check public code for weak spots, scan smart contracts and build open-source receipts for payments between AI agents. Every number below comes with a way to check it yourself.",
      ctaPrimary: "Check your repository, free",
      ctaSecondary: "Talk to us",
    },
    proof: {
      heading: "Down to one line.",
      body: "This is how a log works that you can verify without trusting us. Every line holds the hash of the line before it, so changing, removing or reordering an old line shows to anyone who kept an earlier head of the log. Our Signal log works this way, and the timestamp of its head comes from OpenTimestamps, which is outside our control.",
      sealed: "Our smart contract scan was tested on a sealed set of audit contests. The set was committed by its hash before the run, so anyone can recompute that hash. The new version did not meet the bar we set beforehand.",
      scoreboard: "See the scoreboard",
    },
    brothers: {
      heading: "Two brothers, one company.",
      body: "We are AO Services in Eindhoven. Abdellah founded the company and does most of the work himself: the building, the measuring and the conversations. Ahmed is his right hand and looks after the management.",
      abdellah: { name: "Abdellah Ouadoudi", role: "Founder and director", line: "Builds the tools, runs the checks and takes every conversation himself." },
      ahmed: { name: "Ahmed Ouadoudi", role: "Co-director, management", line: "Looks after the management and the running of the company." },
      contact: "Write to us",
    },
    unknowns: {
      heading: "What we do not know, and where we missed.",
      intro: "The numbers that do not flatter us sit on the same page as the ones that do.",
      scan: "Our smart contract scan found 8 of 105 known findings in its first 15 hypotheses, on contests that were no longer secret, after two changes at once. It missed 97. In the sealed run the earlier versions found 1 and 4.",
      pinned: "In 29 of the 109 repositories we could not tell whether a lockfile is present, so they count neither way.",
      warnings: "The email warnings of the Signal log are not built yet.",
      scoreboard: "Scoreboard with every run",
    },
  },
  nl: {
    hero: {
      eyebrow: "tokenizen.nl · Eindhoven",
      h1a: "Wij vinden beveiligingslekken in software.",
      h1b: "We laten ons werk zien, ook onze missers.",
      body: "Twee broers in Eindhoven. We controleren openbare code op zwakke plekken, scannen smart contracts en bouwen open-source bonnetjes voor betalingen tussen AI-agents. Bij elk getal hieronder staat hoe je het zelf nagaat.",
      ctaPrimary: "Check jouw repository, gratis",
      ctaSecondary: "Praat met ons",
    },
    proof: {
      heading: "Tot op één regel.",
      body: "Zo werkt een logboek dat je kunt controleren zonder ons te vertrouwen. Elke regel bevat de hash van de regel ervoor, dus een oude regel veranderen, weghalen of verplaatsen valt op voor wie een eerdere kop van het logboek heeft bewaard. Ons Signal log werkt zo, en de tijdstempel van de kop komt van OpenTimestamps, dat buiten onze controle staat.",
      sealed: "Onze smart-contractscan is getest op een verzegelde set auditwedstrijden. De set is vooraf met zijn hash vastgelegd, dus iedereen kan die hash zelf narekenen. De nieuwe versie haalde de lat niet die we vooraf zetten.",
      scoreboard: "Bekijk het scorebord",
    },
    brothers: {
      heading: "Twee broers, één bedrijf.",
      body: "Wij zijn AO Services in Eindhoven. Abdellah richtte het bedrijf op en doet het meeste werk zelf: het bouwen, het meten en de gesprekken. Ahmed is zijn rechterhand en zorgt voor het management.",
      abdellah: { name: "Abdellah Ouadoudi", role: "Oprichter en directeur", line: "Bouwt het gereedschap, draait de controles en voert zelf elk gesprek." },
      ahmed: { name: "Ahmed Ouadoudi", role: "Co-directeur, management", line: "Zorgt voor het management en de gang van zaken in het bedrijf." },
      contact: "Schrijf ons",
    },
    unknowns: {
      heading: "Wat we niet weten, en waar we misten.",
      intro: "De cijfers die ons niet flatteren staan op dezelfde pagina als de cijfers die dat wel doen.",
      scan: "Onze smart-contractscan vond 8 van de 105 bekende bevindingen in zijn eerste 15 hypotheses, op wedstrijden die niet meer geheim waren, na twee wijzigingen tegelijk. Hij miste er 97. In de verzegelde run vonden de eerdere versies er 1 en 4.",
      pinned: "Bij 29 van de 109 repositories konden we niet zien of er een lockfile is, dus die tellen naar geen van beide kanten mee.",
      warnings: "De waarschuwingsmails van het Signal log zijn nog niet gebouwd.",
      scoreboard: "Scorebord met elke run",
    },
  },
};

export interface Pillar {
  id: "betrouwbaarheid" | "techniek" | "uniek";
  label: string;
  title: string;
  points: string[];
  /** An optional link under the points, to the page where the numbers come from. */
  source?: { label: string; href: string };
}

export interface WhatWeDoGroup {
  id: "check" | "find" | "prove";
  title: string;
  line: string;
  /** The offers of the group, each shown as a link with its price. Every offer is in exactly one group (a test checks it). */
  items: Offer["id"][];
}

export interface CinemaCopy {
  /** The three things we do: the first thing a visitor wants to know. */
  whatWeDo: { eyebrow: string; heading: string; intro: string; groups: WhatWeDoGroup[] };
  tilePrice: Record<Offer["id"], string>;
  /** An offer may carry a shorter name here than on its own page. */
  tileName: Partial<Record<Offer["id"], string>>;
  pillars: Pillar[];
  mission: { label: string; mission: { label: string; title: string; text: string }; vision: { label: string; title: string; text: string } };
  talk: { heading: string; body: string; button: string; secondary: string; subject: string };
  /** Pages other people wrote about our work, linked to the original: what they say, who wrote it, where it is. Shown on the proof page. */
  others: {
    lead: string;
    items: { text: string; source: string; href: string }[];
    open: string;
    note: string;
  };
  /** Our own pull request that others merged, with what the test covers and what still leaks (the words of the note). Shown on the proof page. */
  merged: { label: string; text: string; caveat: string; pr: string; note: string };
  note: string;
}

// The pillars say what the visitor can check. Every point repeats something that is on a page of ours with its source; nothing new is claimed here.
export const CINEMA: Record<Locale, CinemaCopy> = {
  en: {
    whatWeDo: {
      eyebrow: "tokenizen",
      heading: "What we do.",
      intro: "Three things. Each one links to a page that says what you get, how you check it and what it is not.",
      groups: [
        {
          id: "check",
          title: "Check your own code",
          line: "See in a minute what your public GitHub repository or payment endpoint shows. We read public pages only.",
          items: ["checks"],
        },
        {
          id: "find",
          title: "Find weak spots",
          line: "We read pipelines and smart contracts the way an attacker does, and tell you what we find. What we miss is public.",
          items: ["security", "scan"],
        },
        {
          id: "prove",
          title: "Receipts and logs",
          line: "Open-source tools that record and date what happened, so anyone can check it later without trusting us.",
          items: ["tools", "signal-log", "sanctions"],
        },
      ],
    },
    tilePrice: {
      checks: "Free",
      "signal-log": "9.95 or 29.95 euro per month, VAT included",
      security: "No fixed offer yet",
      scan: "From 2 euro per scan",
      tools: "Free",
      sanctions: "Free",
    },
    tileName: { scan: "Cyber security scan for smart contracts" },
    pillars: [
      {
        id: "betrouwbaarheid",
        label: "Reliability",
        title: "Our numbers say where to check them.",
        points: [
          "Each result lists the public pages that were asked for, and whether that worked.",
          "Eight security signals, measured over 109 public repositories on 28 October 2026. The method is in a published note.",
          "Example: we counted who holds the keys of 3,427 ERC-3643 token issuances. Anyone can recount it with one command.",
          "A Signal log is a log in which every line holds the hash of the line before it. Its timestamp comes from OpenTimestamps, outside our control, and shows that the log existed by that date.",
          "Our misses sit on the same page as our hits. Our scan missed 97 of 105 known findings in its run on eight audit contests.",
        ],
        source: { label: "Read the note", href: "/notes/who-holds-the-keys-of-erc-3643-issuances" },
      },
    ],
    mission: {
      label: "Mission and vision",
      mission: {
        label: "Mission",
        title: "Make security claims that anyone can check.",
        text: "We build checks, publish how they were made and publish where they fail.",
      },
      vision: {
        label: "Vision",
        title: "A web where every claim arrives with the way to check it.",
        text: "Software, agents and payments that prove what they say, so that trust is something you measure.",
      },
    },
    talk: {
      heading: "Talk to us.",
      body: "Start with a conversation about where you stand. Ask for our measurements and we show how each one was made.",
      button: "Write to us",
      secondary: "Who we are",
      subject: "A conversation",
    },
    others: {
      lead: "What others wrote about our work",
      items: [
        { text: "Nirium merged our 21 outside test vectors into its own test folder (pull request 398).", source: "Nirium", href: "https://github.com/nirium-protocol/nirium/pull/398" },
        { text: "The changelog of x402-decision-record thanks us for an independent verifier that passed all 70 cases.", source: "x402-decision-record", href: "https://github.com/jrosgren/x402-decision-record/blob/main/CHANGELOG.md" },
        {
          text: "NSPG13 recomputed our known-answer vector on x402 pull request 4215 with Python. The receipt ID and the salt matched.",
          source: "x402 pull request 4215",
          href: "https://github.com/x402-foundation/x402/pull/4215#issuecomment-7046859777",
        },
      ],
      open: "Open the original",
      note: "Facts from their own pages, not recommendations. Each link opens without a login. We checked all three on 21 November 2026.",
    },
    merged: {
      label: "Merged into someone else's project",
      text: "Our pull request to an open-source AI coding tool with more than 10,000 stars was merged. In its test, the leaks of fake secret keys went from 20 of 68 cases to 4.",
      caveat: "The test covers only the function that hides keys. Still leaking: a bare 40-character AWS key and a password in plain words.",
      pr: "Open the pull request",
      note: "Read the note",
    },
    note: "The photographs on this page are illustrations made with AI.",
  },
  nl: {
    whatWeDo: {
      eyebrow: "tokenizen",
      heading: "Wat wij doen.",
      intro: "Drie dingen. Elk verwijst naar een pagina die zegt wat je krijgt, hoe je het nagaat en wat het niet is.",
      groups: [
        {
          id: "check",
          title: "Check je eigen code",
          line: "Zie in een minuut wat jouw openbare GitHub-repository of betaalpunt laat zien. We lezen alleen openbare pagina's.",
          items: ["checks"],
        },
        {
          id: "find",
          title: "Zwakke plekken vinden",
          line: "We lezen pijplijnen en smart contracts zoals een aanvaller dat doet, en vertellen wat we vinden. Wat we missen is openbaar.",
          items: ["security", "scan"],
        },
        {
          id: "prove",
          title: "Bonnetjes en logboeken",
          line: "Open-source gereedschap dat vastlegt en dateert wat er gebeurde, zodat iedereen het later kan nagaan zonder ons te vertrouwen.",
          items: ["tools", "signal-log", "sanctions"],
        },
      ],
    },
    tilePrice: {
      checks: "Gratis",
      "signal-log": "9,95 of 29,95 euro per maand, inclusief btw",
      security: "Nog geen vast aanbod",
      scan: "Vanaf 2 euro per scan",
      tools: "Gratis",
      sanctions: "Gratis",
    },
    tileName: { scan: "Cyber security scan voor smart contracts" },
    pillars: [
      {
        id: "betrouwbaarheid",
        label: "Betrouwbaarheid",
        title: "Bij onze getallen staat waar je ze nagaat.",
        points: [
          "Elke uitslag noemt de openbare pagina's die zijn opgevraagd, en of dat lukte.",
          "Acht beveiligingssignalen, gemeten bij 109 openbare repositories op 28 oktober 2026. De methode staat in een gepubliceerde notitie.",
          "Voorbeeld: we telden wie de sleutels houdt van 3.427 ERC-3643-uitgiften. Iedereen kan het met één commando natellen.",
          "Een Signal log is een logboek waarin elke regel de hash van de regel ervoor bevat. De tijdstempel komt van OpenTimestamps, buiten onze controle, en laat zien dat het logboek op die datum al bestond.",
          "Onze missers staan op dezelfde pagina als onze successen. Onze scan miste 97 van de 105 bekende bevindingen in de run op acht auditwedstrijden.",
        ],
        source: { label: "Lees de notitie (Engels)", href: "/nl/notes/who-holds-the-keys-of-erc-3643-issuances" },
      },
    ],
    mission: {
      label: "Missie en visie",
      mission: {
        label: "Missie",
        title: "Beveiligingsclaims zo maken dat iedereen ze kan nagaan.",
        text: "Wij bouwen checks, publiceren hoe ze zijn gemaakt en publiceren waar ze falen.",
      },
      vision: {
        label: "Visie",
        title: "Een web waarin elke bewering komt met de manier om haar na te gaan.",
        text: "Software, agenten en betalingen die bewijzen wat ze zeggen, zodat vertrouwen iets is wat je meet.",
      },
    },
    talk: {
      heading: "Praat met ons.",
      body: "Begin met een gesprek over waar jij staat. Vraag naar onze metingen en we laten zien hoe elke meting is gemaakt.",
      button: "Schrijf ons",
      secondary: "Wie wij zijn",
      subject: "Een gesprek",
    },
    others: {
      lead: "Wat anderen over ons werk schreven",
      items: [
        { text: "Nirium nam onze 21 testgevallen van buitenaf op in de eigen testmap (pull request 398).", source: "Nirium", href: "https://github.com/nirium-protocol/nirium/pull/398" },
        { text: "De changelog van x402-decision-record bedankt ons voor een onafhankelijke verifier die alle 70 gevallen haalde.", source: "x402-decision-record", href: "https://github.com/jrosgren/x402-decision-record/blob/main/CHANGELOG.md" },
        {
          text: "NSPG13 rekende ons known-answer-vector op x402 pull request 4215 zelfstandig na met Python. Receipt ID en salt kwamen overeen.",
          source: "x402 pull request 4215",
          href: "https://github.com/x402-foundation/x402/pull/4215#issuecomment-7046859777",
        },
      ],
      open: "Open het origineel",
      note: "Feiten uit hun eigen pagina's, geen aanbevelingen. Elke link opent zonder inlog. We hebben alle drie gecontroleerd op 21 november 2026.",
    },
    merged: {
      label: "Opgenomen in andermans project",
      text: "Ons pull request voor een open-source AI-codeertool met meer dan 10.000 sterren is samengevoegd. In zijn test gingen de lekken van nepsleutels van 20 van de 68 gevallen naar 4.",
      caveat: "De test dekt alleen de functie die sleutels verbergt. Wat nog lekt: een kale AWS-sleutel van 40 tekens en een wachtwoord in gewone woorden.",
      pr: "Open het pull request",
      note: "Lees de notitie (Engels)",
    },
    note: "De foto's op deze pagina zijn illustraties, met AI gemaakt.",
  },
};
