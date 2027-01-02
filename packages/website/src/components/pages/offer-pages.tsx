import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Mail } from "lucide-react";

import { CinemaPage, Tilt } from "@/components/home/cinema";
import { Brothers } from "@/components/home/lower-sections";
import { Stage } from "@/components/home/stage";
import { ChainDemo } from "@/components/matrix/chain-demo";
import { MeasureGrids } from "@/components/matrix/measure-grid";
import { MissStrip } from "@/components/matrix/miss-strip";
import { useMeta } from "@/components/pages/legal-page";
import { REPO_CHECK_COPY, RepoPriceCheck } from "@/components/pages/repo-price-check";
import { SCAN_DOWN_SHORT, ScanDownNotice, useScanServiceDown } from "@/components/pages/scan-service";
import { VerifiedFinds } from "@/components/pages/verified-finds-block";
import { ADVISORY_URL, CINEMA, CONTACT_EMAIL, GITHUB_URL, HOME, type Locale } from "@/data/home-copy";
import { VERIFIED_FINDS_COPY } from "@/data/verified-finds";
import { Problem } from "@/components/sections/problem";
import { WhyNow } from "@/components/sections/why-now";
import { Product } from "@/components/sections/product";
import { SecondPillar } from "@/components/sections/second-pillar";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Boundaries } from "@/components/sections/boundaries";
import { OpenSource } from "@/components/sections/open-source";
import { Status } from "@/components/sections/status";
import { useLocale } from "@/i18n/context";
import { localePath } from "@/lib/locale-paths";

// The offer pages share one frame: a photograph with the promise on a pane of glass, then the same blocks as the cards on the homepage
// (what you get, how you check it, what it is not), then the way to start. Every page exists in English and in Dutch.

function useLang(): Locale {
  return useLocale().locale === "nl" ? "nl" : "en";
}

export function Block({ label, children, id }: { label: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className={`pane${id ? " scroll-mt-16" : ""}`}>
      <h2 className="mb-5 border-l-2 border-[color:var(--glow)] pl-3 font-display text-2xl leading-tight md:text-3xl">{label}</h2>
      <div className="space-y-4 text-base leading-relaxed text-[color:var(--soft)]">{children}</div>
    </section>
  );
}

function LinkOut({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wide text-[color:var(--glow)] underline-offset-2 hover:underline">
      {children}
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </a>
  );
}

function Contact({ subject, label }: { subject: string; label: string }) {
  return (
    <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`} className="btn-glow">
      <Mail className="size-4" aria-hidden="true" />
      {label}
    </a>
  );
}

/** The page frame of an offer: the meta tags, the photograph and glass, and the blocks below. */
function OfferFrame({
  image,
  chip,
  title,
  lead,
  metaTitle,
  metaDescription,
  children,
}: {
  image: string;
  chip: string;
  title: string;
  lead: string;
  metaTitle: string;
  metaDescription: string;
  children: ReactNode;
}) {
  useMeta(metaTitle, metaDescription);
  return (
    <CinemaPage image={image} chip={chip} title={title} lead={lead}>
      <>{children}</>
    </CinemaPage>
  );
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Free checks

const CHECKS = {
  en: {
    chip: "free",
    title: "Free checks",
    lead: "Three checks you can run in a minute. Each one says what it looked at, and each one says what it cannot tell you.",
    metaTitle: "Free checks | tokenizen",
    metaDescription: "Free checks of a public GitHub repository, an x402 payment endpoint and the ownership of an endpoint.",
    three: "The three checks",
    open: "Open the check",
    tools: [
      {
        href: "/cra-check",
        name: "Eight security signals in a GitHub repository",
        text: "Name a public repository and see which of eight selected signals, related to topics in the EU Cyber Resilience Act, are visible in it: a security policy that names a contact, an SBOM, proof of where releases come from, a lockfile, automatic updates, a security scan, recent maintenance and a licence. It reads public pages only and stores no report.",
      },
      {
        href: "/x402-check",
        name: "Free x402 endpoint check",
        text: "Paste the URL of an x402 route you run and see, from one anonymous request that never pays, whether the payment request passes the official buyer schema and how far up the receipt ladder it gets. No result is stored.",
      },
      {
        href: "/check",
        name: "Prove you own an endpoint",
        text: "A free, live check that an endpoint is yours, without an account.",
      },
    ],
    measured: "What we measured",
    measuredText:
      "109 public repositories, eight signals each, measured on 28 October 2026. The grids come from rule set 2026-10-28.6; the check now runs a newer one that also reads other CI systems, so a new run can give other numbers.",
    log: "How a log you can verify works",
    not: "What they are not",
    notText:
      "The repository check is not a conformity assessment and not legal advice: eight signals are a selection and not one per legal requirement. A signal that is not visible may exist elsewhere.",
    weekly: "Want it every week",
    weeklyText: "The Signal log runs the repository check weekly and writes each result into a log with a timestamp you can check without us.",
    weeklyLink: "See the Signal log",
  },
  nl: {
    chip: "gratis",
    title: "Gratis checks",
    lead: "Drie checks die je in een minuut draait. Elke check zegt waar hij naar keek, en wat hij je niet kan vertellen.",
    metaTitle: "Gratis checks | tokenizen",
    metaDescription: "Gratis checks van een openbare GitHub-repository, een x402-betaalpunt en het eigenaarschap van een endpoint.",
    three: "De drie checks",
    open: "Open de check",
    tools: [
      {
        href: "/cra-check",
        name: "Acht beveiligingssignalen in een GitHub-repository",
        text: "Noem een openbare repository en zie welke van acht gekozen signalen, gerelateerd aan onderwerpen uit de Europese Cyber Resilience Act, erin zichtbaar zijn: een beveiligingsbeleid dat een contact noemt, een SBOM, bewijs waar releases vandaan komen, een lockfile, automatische updates, een beveiligingsscan, recent onderhoud en een licentie. De check leest alleen openbare pagina's en bewaart geen rapport.",
      },
      {
        href: "/x402-check",
        name: "Gratis x402-endpointcheck",
        text: "Plak de URL van een x402-route die je zelf draait en zie, na één anoniem verzoek dat nooit betaalt, of het betaalverzoek door het officiële koperschema komt en hoe hoog het op de receipt-ladder komt. Er wordt geen resultaat bewaard.",
      },
      {
        href: "/check",
        name: "Bewijs dat een endpoint van jou is",
        text: "Een gratis, live check dat een endpoint van jou is, zonder account.",
      },
    ],
    measured: "Wat we maten",
    measuredText:
      "109 openbare repositories, acht signalen per repository, gemeten op 28 oktober 2026. De rasters komen uit regelversie 2026-10-28.6; de check draait nu op een nieuwere die ook andere CI-systemen leest, dus een nieuwe run kan andere getallen geven.",
    log: "Zo werkt een logboek dat je kunt controleren",
    not: "Wat ze niet zijn",
    notText:
      "De repositorycheck is geen conformiteitsbeoordeling en geen juridisch advies: acht signalen zijn een selectie en niet een per wettelijke eis. Een signaal dat niet zichtbaar is, kan elders wel bestaan.",
    weekly: "Elke week",
    weeklyText: "Het Signal log draait de repositorycheck elke week en schrijft elke uitslag in een logboek met een tijdstempel die je zonder ons kunt controleren.",
    weeklyLink: "Bekijk het Signal log",
  },
};

export function ChecksPage() {
  const loc = useLang();
  const c = CHECKS[loc];
  const to = (rest: string) => localePath(loc, rest);
  return (
    <OfferFrame image="lens" chip={c.chip} title={c.title} lead={c.lead} metaTitle={c.metaTitle} metaDescription={c.metaDescription}>
      <Stage moving name="checks" alt={loc === "nl" ? "Een stapel bestanden met acht signalen eromheen, niet allemaal groen" : "A stack of files with eight signals around it, not all green"} />
      <Block label={c.three}>
        <ul className="space-y-6">
          {c.tools.map((t) => (
            <li key={t.href}>
              <h3 className="font-display text-2xl text-white">{t.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[color:var(--soft)]">{t.text}</p>
              <p className="mt-3">
                <LinkOut href={to(t.href)}>{c.open}</LinkOut>
              </p>
            </li>
          ))}
        </ul>
      </Block>
      <Block label={c.measured}>
        <p>{c.measuredText}</p>
        <div className="panel rounded-xl p-4 md:p-6">
          <MeasureGrids locale={loc} />
        </div>
      </Block>
      <Block label={c.log}>
        <p>{HOME[loc].proof.body}</p>
        <ChainDemo locale={loc} />
        <p>
          {HOME[loc].proof.sealed} <LinkOut href={to("/scoreboard")}>{HOME[loc].proof.scoreboard}</LinkOut>
        </p>
      </Block>
      <Block label={c.not}>
        <p>{c.notText}</p>
      </Block>
      <Block label={c.weekly}>
        <p>{c.weeklyText}</p>
        <p>
          <LinkOut href={to("/signal-log")}>{c.weeklyLink}</LinkOut>
        </p>
      </Block>
    </OfferFrame>
  );
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Security research

const SECURITY = {
  en: {
    chip: "on request",
    title: "Security research. What we can show, and what we cannot yet.",
    lead: "We find the leaks. Some of what we found we may show, some we may not, and some will follow when the fix is out.",
    metaTitle: "Security research | tokenizen",
    metaDescription: "Security research by two brothers in Eindhoven: a published High advisory, our own record including what was rejected, and how we will show the rest.",
    doLabel: "What we do",
    doText:
      "We read the pipelines and automation of software projects the way an attacker does: the files that run when someone opens an issue or a pull request, and the credentials those runs can reach. When we find a hole we report it privately to the maintainers, and we tell you what we found if you ask us to look at yours.",
    publicLabel: "The public example",
    publicText:
      "A published GitHub security advisory with severity High: prompt injection in an issue automation workflow could expose workflow credentials. Our account is credited as the reporter. The severity is the one in the published advisory, set by the project, and it has no CVE. It opens without a login.",
    advisory: "Open the advisory",
    recordLabel: "The whole record",
    recordText:
      "From our own records: we filed 81 reports so far. The receiver confirmed 5, from two known technology companies and three open-source projects, one of them the advisory above. For 2 more the receiver acknowledged the report or fixed it without answering us. The rest were rejected, were duplicates of earlier reports, were withdrawn by us because our analysis was wrong, have had no answer, or are still waiting. The names stay private.",
    recordNote: "These are our own records. They are not an outside audit of us.",
    sealedLabel: "Sealed dossiers (planned)",
    sealedText:
      "Reports under embargo cannot be shown. For the reports we may list, we plan to put each one on a public list with its date and a fingerprint, without its content. Some platforms forbid saying anything about a report, even that it exists, so a report only goes on the list where the rules of the receiver allow it. When the fix is out we publish the dossier, and anyone can recompute the fingerprint and see that we had it on that date. It is the same idea as our Signal log. The tool is built and open source; the list is not live yet.",
    notLabel: "Where it stops",
    notText: "Not a penetration test of your production systems and not a certificate. You get a written report, privately, with the evidence we have for each finding and what is still open.",
    startLabel: "Start",
    subject: "Security research",
    write: "Write to us",
  },
  nl: {
    chip: "op aanvraag",
    title: "Beveiligingsonderzoek. Wat we kunnen laten zien, en wat nog niet.",
    lead: "Wij vinden de lekken. Een deel van wat we vonden mogen we laten zien, een deel niet, en een deel volgt zodra de reparatie er is.",
    metaTitle: "Beveiligingsonderzoek | tokenizen",
    metaDescription: "Beveiligingsonderzoek door twee broers in Eindhoven: een gepubliceerd advisory met ernst High, ons eigen dossier inclusief wat is afgewezen, en hoe we de rest gaan laten zien.",
    doLabel: "Wat we doen",
    doText:
      "Wij lezen de pijplijnen en automatisering van softwareprojecten zoals een aanvaller dat doet: de bestanden die draaien als iemand een issue of pull request opent, en de inloggegevens die die runs kunnen bereiken. Vinden we een gat, dan melden we dat privé aan de beheerders, en als je ons vraagt naar het jouwe te kijken, vertellen we je wat we vinden.",
    publicLabel: "Het openbare voorbeeld",
    publicText:
      "Een gepubliceerd GitHub-beveiligingsadvisory met ernst High: promptinjectie in een workflow die issues afhandelt kon inloggegevens van de workflow blootleggen. Ons account staat als melder vermeld. De ernst is die uit het gepubliceerde advisory, bepaald door het project, en er is geen CVE. Het opent zonder login.",
    advisory: "Open het advisory",
    recordLabel: "Het hele dossier",
    recordText:
      "Uit onze eigen administratie: we deden tot nu toe 81 meldingen. De ontvanger bevestigde er 5, van twee bekende technologiebedrijven en drie open-sourceprojecten, waaronder het advisory hierboven. Bij 2 andere erkende de ontvanger de melding of repareerde hij het zonder ons te antwoorden. De rest werd afgewezen, bleek een duplicaat van eerdere meldingen, is door ons ingetrokken omdat onze analyse niet klopte, kreeg geen antwoord of wacht nog. De namen blijven privé.",
    recordNote: "Dit is onze eigen administratie. Het is geen audit van ons door een buitenstaander.",
    sealedLabel: "Verzegelde dossiers (gepland)",
    sealedText:
      "Meldingen onder embargo kunnen we niet tonen. Voor de meldingen die we mogen vermelden willen we elk ervan op een openbare lijst zetten met zijn datum en een vingerafdruk, zonder de inhoud. Sommige platforms verbieden dat je iets over een melding zegt, zelfs dat ze bestaat, dus een melding komt alleen op de lijst waar de regels van de ontvanger dat toestaan. Zodra de reparatie er is publiceren we het dossier, en iedereen kan de vingerafdruk narekenen en zien dat we het op die datum al hadden. Het is hetzelfde idee als ons Signal log. Het gereedschap is gebouwd en open source; de lijst is nog niet live.",
    notLabel: "Waar het ophoudt",
    notText: "Geen penetratietest van je productiesystemen en geen certificaat. Je krijgt privé een schriftelijk rapport, met het bewijs dat we per vondst hebben en wat nog open staat.",
    startLabel: "Start",
    subject: "Beveiligingsonderzoek",
    write: "Schrijf ons",
  },
};

export function SecurityPage() {
  const loc = useLang();
  const c = SECURITY[loc];
  return (
    <OfferFrame image="kluisdeur" chip={c.chip} title={c.title} lead={c.lead} metaTitle={c.metaTitle} metaDescription={c.metaDescription}>
      <Block label={c.doLabel}>
        <p>{c.doText}</p>
      </Block>
      <Block label={c.publicLabel}>
        <p>{c.publicText}</p>
        <p>
          <LinkOut href={ADVISORY_URL}>{c.advisory}</LinkOut>
        </p>
      </Block>
      <Block id="bevestigd" label={VERIFIED_FINDS_COPY[loc].heading}>
        <VerifiedFinds locale={loc} />
      </Block>
      <Block label={c.recordLabel}>
        <p>{c.recordText}</p>
        <p className="text-sm text-white/70">{c.recordNote}</p>
      </Block>
      <Block label={c.sealedLabel}>
        <p>{c.sealedText}</p>
      </Block>
      <Block label={c.notLabel}>
        <p>{c.notText}</p>
      </Block>
      <Block label={c.startLabel}>
        <Contact subject={c.subject} label={c.write} />
      </Block>
    </OfferFrame>
  );
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Smart contract scan

const SCAN = {
  en: {
    chip: "pay per scan",
    title: "Smart contract scan",
    lead: "Scan a smart contract repository and pay by card or iDEAL: 0.02 euro per line of Solidity, minimum 2 euro, and you see the price for your repository before you pay. You get the weak spots the scan found, ready to check by hand. It finds some of what a human audit finds, and we publish how much.",
    // While the scan service does not answer, nothing on the page invites an order.
    leadDown:
      "A scan of a smart contract repository for weak spots to check by hand. Ordering the deep scan is paused for now. It finds some of what a human audit finds, and we publish how much.",
    agentTextDown:
      "The deep scan over x402 is paused. The older quick scan (1 dollar) and full scan (5 dollars), paid in USDC on Base, are still sold: they are the weaker route and found 8 of 105 known findings on harder contests, see the scoreboard. Before you pay, a free check tells you how much of your code the scan will read: https://x402.tokenizen.nl/api/bug-intel/precheck?repo=owner/name",
    metaTitle: "Smart contract scan | tokenizen",
    metaDescription: "A smart contract scan you pay for by card or iDEAL, with a public scoreboard that includes what it missed.",
    deepLabel: "Start a scan",
    deepText: "You get a full refund if the scan fails, finds nothing or reads less than half of your code. Check the price of your repository first.",
    deepLink: "Go to the deep scan",
    getLabel: "What you get",
    getText: "A report of AI-generated hypotheses about the Solidity code in a public GitHub repository, to be reviewed by hand. It is not an audit and gives no guarantee that a contract is safe.",
    agentLabel: "For AI agents",
    agentText: "AI agents can buy the deep scan over x402, paid in USDC on Base, in three classes by lines of Solidity in scope: up to 1,000 lines 25 USDC, up to 3,000 lines 70 USDC, up to 6,000 lines 140 USDC. The repository is checked before anything is settled, and the payment is returned if the scan fails, finds nothing or reads less than half of the code. The older quick scan (1 dollar) and full scan (5 dollars) are still sold: they are the weaker route and found 8 of 105 known findings on harder contests, see the scoreboard. Before you pay, a free check tells you how much of your code the scan will read: https://x402.tokenizen.nl/api/bug-intel/precheck?repo=owner/name",
    sources: "Price and payment address: the official sources",
    checkLabel: "How you check it",
    checkText:
      "Every run on our fixed sets goes on the public scoreboard within 7 days, the misses included, under a public rule with an OpenTimestamps stamp. Where a row links to a pre-registration, the rule was written down in public before the run; for version 3.1 the rule is only in our own notes, so that row is less verifiable. Every report we deliver is also put on a public list: the fingerprint of the report, the outcome, the coverage and the time, without the repository or the buyer. The head of that list is stamped with OpenTimestamps, which is outside our control and counts as confirmed some hours after it is made. The list is at https://api.tokenizen.nl/api/scan-receipts and you check your own report with one file, verify-scan-receipts.mjs on this site. This shows that a report existed on that date and was not changed afterwards. It does not show which version of the code was scanned, and it does not show that the code is safe. Our own test runs are not on the list.",
    bestLabel: "How well it works",
    bestBig: "77 percent of 31 known findings",
    bestStrip: "24 of 31 known findings found, 7 missed",
    bestText: "Six of our research runs together found 24 of the 31 known High findings in 7 audits of the public EVMbench set, graded by a copy of the benchmark's own judge. One run alone finds 71 percent. An earlier, simpler single-run version of the scan sold here found 8 of 20 known findings (40 percent) on 5 of those audits, and 8 of 15 where its runs finished. The setup you buy now reads in parts with a second round. On 2 November 2026 it found 14 of 20 (70 percent) on those 5 audits, one run each, with our own cost limit of 1.50 dollars per audit; the leader's report finds 15 of 20 on the same five. That is five development audits and one run each, so read it as an indication and not as a quality figure. Every verdict is in an open folder, and one command counts them again.",
    bestLink: "The results, judgements and hashes",
    board: "Open the scoreboard",
    ruler: "The ruler: why a percentage needs its judge",
    rulerText: "In under two minutes: the leading scanner says 86 percent by its own count. We rebuilt its judge, counted the same reports with two open judges and got different numbers, and we show our own first miss. A percentage without its judge says nothing.",
    rulerSub: "English, with English subtitles.",
    openText:
      "The programs that check our payment receipts and the list of delivered reports are open source, under the MIT and Apache-2.0 licences, so you can read them, run them and fork them. The scan's own prompts and model settings are not published.",
  },
  nl: {
    chip: "per scan betalen",
    title: "Smart-contractscan",
    lead: "Scan een smart-contractrepository en betaal met kaart of iDEAL: 0,02 euro per regel Solidity, minimum 2 euro, en je ziet de prijs voor jouw repository voordat je betaalt. Je krijgt de zwakke plekken die de scan vond, klaar om met de hand na te lopen. Hij vindt een deel van wat een menselijke audit vindt, en we publiceren hoeveel.",
    leadDown:
      "Een scan van een smart-contractrepository op zwakke plekken die je met de hand naloopt. De diepe scan bestellen kan nu even niet. Hij vindt een deel van wat een menselijke audit vindt, en we publiceren hoeveel.",
    agentTextDown:
      "De diepe scan via x402 ligt stil. De oudere snelle scan (1 dollar) en volledige scan (5 dollar), betaald in USDC op Base, worden nog verkocht: dat is de zwakkere route, die 8 van de 105 bekende bevindingen vond op moeilijkere wedstrijden, zie het scorebord. Voor je betaalt vertelt een gratis check hoeveel van je code de scan leest: https://x402.tokenizen.nl/api/bug-intel/precheck?repo=eigenaar/naam",
    metaTitle: "Smart-contractscan | tokenizen",
    metaDescription: "Een smart-contractscan die je betaalt met kaart of iDEAL, met een openbaar scorebord dat ook laat zien wat hij miste.",
    deepLabel: "Start een scan",
    deepText: "Je krijgt je geld volledig terug als de scan mislukt, niets vindt of minder dan de helft van je code leest. Kijk eerst wat jouw repository kost.",
    deepLink: "Naar de diepe scan",
    getLabel: "Wat je krijgt",
    getText: "Een rapport met door AI bedachte hypotheses over de Solidity-code in een openbare GitHub-repository, om met de hand na te lopen. Het is geen audit en geeft geen garantie dat een contract veilig is.",
    agentLabel: "Voor AI-agents",
    agentText: "AI-agents kunnen de diepe scan kopen via x402, betaald in USDC op Base, in drie klassen naar het aantal regels Solidity in scope: tot 1.000 regels 25 USDC, tot 3.000 regels 70 USDC, tot 6.000 regels 140 USDC. De repository wordt gecontroleerd voordat er iets wordt afgerekend, en de betaling gaat terug als de scan mislukt, niets vindt of minder dan de helft van de code leest. De oudere snelle scan (1 dollar) en volledige scan (5 dollar) worden nog verkocht: dat is de zwakkere route, die 8 van de 105 bekende bevindingen vond op moeilijkere wedstrijden, zie het scorebord. Voor je betaalt vertelt een gratis check hoeveel van je code de scan leest: https://x402.tokenizen.nl/api/bug-intel/precheck?repo=eigenaar/naam",
    sources: "Prijs en betaaladres: de officiële bronnen",
    checkLabel: "Zo ga je het na",
    checkText:
      "Elke run op onze vaste sets komt binnen 7 dagen op het openbare scorebord, de missers inbegrepen, onder een openbare regel met een OpenTimestamps-stempel. Waar een rij naar een preregistratie verwijst, stond de regel vooraf openbaar opgeschreven; voor versie 3.1 staat de regel alleen in onze eigen notities, dus die rij is minder goed na te gaan. Elk rapport dat we afleveren komt ook op een openbare lijst: de vingerafdruk van het rapport, de uitkomst, de dekking en het tijdstip, zonder de repository of de koper. De kop van die lijst krijgt een stempel van OpenTimestamps, buiten onze controle, dat enkele uren na het zetten als bevestigd telt. De lijst staat op https://api.tokenizen.nl/api/scan-receipts en je controleert je eigen rapport met één bestand, verify-scan-receipts.mjs op deze site. Dat laat zien dat een rapport op die datum bestond en daarna niet is aangepast. Het laat niet zien welke versie van de code is gescand, en ook niet dat de code veilig is. Onze eigen proefruns staan niet op de lijst.",
    bestLabel: "Hoe goed het werkt",
    bestBig: "77 procent van 31 bekende bevindingen",
    bestStrip: "24 van de 31 bekende bevindingen gevonden, 7 gemist",
    bestText: "Zes van onze onderzoeksruns samen vonden 24 van de 31 bekende High-bevindingen in 7 audits van de openbare EVMbench-set, beoordeeld door een kopie van de eigen rechter van de benchmark. Eén run alleen vindt 71 procent. Een eerdere, eenvoudigere versie met één run van de scan die hier wordt verkocht vond 8 van de 20 bekende bevindingen (40 procent) in 5 van die audits, en 8 van de 15 waar zijn runs afliepen. De opzet die je nu koopt leest in delen met een tweede ronde. Op 2 november 2026 vond hij 14 van de 20 (70 procent) in die 5 audits, elk één run, met onze eigen kostengrens van 1,50 dollar per audit; het rapport van de leider vindt er 15 van de 20 op dezelfde vijf. Dat zijn vijf ontwikkelaudits en één run per audit, dus lees het als een aanwijzing en niet als een kwaliteitscijfer. Elk oordeel staat in een open map, en één commando telt ze opnieuw na.",
    bestLink: "De resultaten, oordelen en hashes",
    board: "Open het scorebord",
    ruler: "De liniaal: waarom een percentage zijn rechter nodig heeft",
    rulerText: "In bijna twee minuten: de marktleider zegt 86 procent volgens zijn eigen telling. Wij bouwden zijn rechter na, telden dezelfde rapporten met twee open rechters en kregen andere getallen, en we laten onze eigen eerste misser zien. Een percentage zonder zijn rechter zegt niets.",
    rulerSub: "Engels gesproken, met Engelse ondertitels.",
    openText:
      "De programma's waarmee je onze betaalbewijzen en de lijst met afgeleverde rapporten nakijkt zijn open source, onder de licenties MIT en Apache-2.0, dus je kunt ze lezen, draaien en forken. De prompts en modelinstellingen van de scan zelf zijn niet openbaar.",
  },
};

export function ScanPage() {
  const loc = useLang();
  const c = SCAN[loc];
  const to = (rest: string) => localePath(loc, rest);
  const down = useScanServiceDown();
  return (
    <OfferFrame image="prisma" chip={c.chip} title={c.title} lead={down ? c.leadDown : c.lead} metaTitle={c.metaTitle} metaDescription={c.metaDescription}>
      <Stage moving name="scan" alt={loc === "nl" ? "Een scanlijn over regels code, met twee plekken om na te kijken" : "A scan line over lines of code, with two places to check by hand"} />
      {down && <ScanDownNotice locale={loc === "nl" ? "nl" : "en"} />}
      {down ? null : (
        <>
          <Block label={c.deepLabel}>
            <p>{c.deepText}</p>
            <p>
              <a href={to("/deep-scan")} className="btn-glow">{c.deepLink}</a>
            </p>
          </Block>
          <Block label={REPO_CHECK_COPY[loc].label}>
            <RepoPriceCheck locale={loc} />
          </Block>
        </>
      )}
      <Block label={c.getLabel}>
        <p>{c.getText}</p>
      </Block>
      <Block label={c.bestLabel}>
        <p className="font-display text-3xl font-semibold tracking-tight text-primary md:text-5xl">{c.bestBig}</p>
        <MissStrip found={24} known={31} label={c.bestStrip} />
        <p>{c.bestText}</p>
        <p>
          <LinkOut href="https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-our-scan-under-the-benchmark-judge/README.md">{c.bestLink}</LinkOut>
        </p>
        <p>
          <LinkOut href={to("/scoreboard")}>{c.board}</LinkOut>
        </p>
      </Block>
      <Block label={c.ruler}>
        <figure>
          <video controls preload="none" playsInline poster="/media/tokenizen-gegroeid-poster.jpg" className="aspect-video w-full rounded-lg border border-border bg-black">
            <source src="/media/tokenizen-gegroeid.mp4" type="video/mp4" />
            <track kind="captions" srcLang="en" label="English" src="/media/tokenizen-gegroeid.en.vtt" />
            <p>
              <a href="/media/tokenizen-gegroeid.mp4">{c.ruler}</a>
            </p>
          </video>
          <figcaption className="mt-3">
            <p>{c.rulerText}</p>
            <p className="text-sm text-muted-foreground">{c.rulerSub}</p>
          </figcaption>
        </figure>
      </Block>
      <Block label={c.agentLabel}>
        <p>{down ? c.agentTextDown : c.agentText}</p>
        <p>
          <LinkOut href={to("/notes/official-sources")}>{c.sources}</LinkOut>
        </p>
      </Block>
      <Block label={c.checkLabel}>
        <p>{c.checkText}</p>
        <p>{c.openText}</p>
        <p className="flex flex-wrap gap-x-5 gap-y-2">
          <LinkOut href="https://github.com/holistis/tokenizen/blob/main/packages/website/public/verify-scan-receipts.mjs">verify-scan-receipts.mjs</LinkOut>
          <LinkOut href="https://github.com/holistis/agent-receipt-verify">agent-receipt-verify</LinkOut>
        </p>
      </Block>
    </OfferFrame>
  );
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Open-source tools

// ---------------------------------------------------------------------------------------------------------------------------------
// For AI agents. Everything here was read from the running services and the official MCP registry on 1 November 2026 (tools/list on both
// endpoints, one real tools/call, registry.modelcontextprotocol.io); nothing is promised that was not read there.

export const AGENT_CALL = `curl -s -X POST https://api.tokenizen.nl/mcp \\
  -H 'content-type: application/json' \\
  -H 'accept: application/json, text/event-stream' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"check_github_repo","arguments":{"repo":"holistis/tokenizen"}}}'`;

export const AGENTS = {
  en: {
    chip: "for agents",
    title: "Tools an AI agent can call",
    lead: "Two MCP endpoints you can call today and two packages you can install. What each one does, what it costs, and what it cannot tell you.",
    metaTitle: "For AI agents | tokenizen",
    metaDescription:
      "MCP tools from tokenizen: a free read-only check of eight security signals in a public GitHub repository, a paid ownership check over x402, and open-source packages in the official MCP registry.",
    freeLabel: "Free, no sign-in",
    freeText1:
      "The check of eight security signals, as one read-only tool. Endpoint: https://api.tokenizen.nl/mcp, streamable HTTP, POST only. The tool is check_github_repo. It takes a public GitHub repository as owner/name or as a github.com address. Registry name: io.github.holistis/cra-check.",
    freeText2:
      "It reports which of eight selected signals are visible in the repository and what would make a missing one visible. A signal it could not read completely is marked not measured, never as a gap. A few checks per ten minutes per IP address. One call, no session needed (POSIX shell):",
    freeText3:
      "An indication from public data, not a compliance check, not a certificate and not legal advice. Private repositories and hosts other than GitHub cannot be checked.",
    paidLabel: "Paid per call over x402",
    paidText:
      "The ownership check as a paid MCP tool. Endpoint: https://x402-mcp.tokenizen.nl/mcp. The tool is verify_ownership: it checks that an operator controls an endpoint, through a DNS TXT record or a well-known file. It costs 0.001 dollar per call, paid through x402 on Base mainnet. One real mainnet payment, made as a test, went through it end to end on 21 October 2026. Pay only if your operator has allowed x402 spending.",
    scanLabel: "Smart contract scan",
    scanText:
      "The smart contract scan is sold over x402 on the scan page, next to its public scoreboard and what it missed. By default the official x402 client refuses payments above 1 dollar, so the quick scan costs exactly 1 dollar; the full scan costs 5 dollars and needs a client that allows it. The scan also has its own entry in the official MCP registry: io.github.holistis/bug-bounty-intelligence-mcp.",
    scanLink: "The scan and its scoreboard",
    installLabel: "Install in your own agent",
    installIntro: "Both are in the official MCP registry (registry.modelcontextprotocol.io, read on 1 November 2026) and open source.",
    installs: [
      {
        name: "io.github.holistis/capacity-attest",
        text: "Signed delivery claims for x402 capacity trades: GPU-hours, storage, API credits, bandwidth. Two tools, record_delivery and get_delivery_history, over stdio (npx capacity-attest). The HTTP variant also serves GET /.well-known/fiscal-controls.json: before you pay, see whether a tool holds an isolated signer, how many paid calls it allows per hour (a count, not a currency ceiling), and whether that cap is checked before or after settlement.",
        href: "https://www.npmjs.com/package/capacity-attest",
      },
      {
        name: "io.github.holistis/agent-receipt-verify",
        text: "Checks x402 endpoint conformance before an agent pays, and links the receipt to its settlement.",
        href: "https://www.npmjs.com/package/agent-receipt-verify",
      },
    ],
    npm: "On npm",
    notLabel: "What these tools are not",
    notText:
      "No score, no verdict, no ranking and no token of our own. A result is evidence about the one thing it names. It never says that an agent, a seller or a repository is safe.",
    findLabel: "Where an agent finds this",
    findText: "In llms.txt, in sitemap.xml and in the official MCP registry. There is no other discovery file yet.",
  },
  nl: {
    chip: "voor agents",
    title: "Gereedschap dat een AI-agent kan aanroepen",
    lead: "Twee MCP-eindpunten die je vandaag kunt aanroepen en twee pakketten die je kunt installeren. Wat elk doet, wat het kost en wat het niet kan zeggen.",
    metaTitle: "Voor AI-agents | tokenizen",
    metaDescription:
      "MCP-gereedschap van tokenizen: een gratis, alleen-lezen controle van acht beveiligingssignalen in een openbare GitHub-repository, een betaalde eigenaarscheck via x402 en open-sourcepakketten in het officiële MCP-register.",
    freeLabel: "Gratis, zonder inloggen",
    freeText1:
      "De controle van acht beveiligingssignalen als een alleen-lezen hulpmiddel. Eindpunt: https://api.tokenizen.nl/mcp, streamable HTTP, alleen POST. Het hulpmiddel heet check_github_repo. Je geeft een openbare GitHub-repository als eigenaar/naam of als github.com-adres. Registernaam: io.github.holistis/cra-check.",
    freeText2:
      "Het meldt welke van acht gekozen signalen in de repository zichtbaar zijn en wat een ontbrekend signaal zichtbaar zou maken. Een signaal dat niet helemaal te lezen was, staat als niet gemeten, nooit als gat. Een paar controles per tien minuten per IP-adres. Eén aanroep, geen sessie nodig (POSIX-shell):",
    freeText3:
      "Een aanwijzing uit openbare gegevens, geen nalevingscontrole, geen certificaat en geen juridisch advies. Privé-repositories en andere hosts dan GitHub kunnen niet worden gecontroleerd.",
    paidLabel: "Betaald per aanroep via x402",
    paidText:
      "De eigenaarscheck als betaald MCP-hulpmiddel. Eindpunt: https://x402-mcp.tokenizen.nl/mcp. Het hulpmiddel heet verify_ownership: het controleert dat een beheerder een eindpunt in handen heeft, via een DNS-TXT-record of een well-known-bestand. Het kost 0,001 dollar per aanroep, betaald via x402 op Base mainnet. Op 21 oktober 2026 liep één echte betaling op mainnet, gedaan als test, er van begin tot eind doorheen. Betaal alleen als je beheerder x402-uitgaven heeft toegestaan.",
    scanLabel: "Smart-contractscan",
    scanText:
      "De scan van smart contracts wordt via x402 verkocht op de scanpagina, naast het openbare scorebord en wat hij gemist heeft. De officiële x402-client weigert standaard betalingen boven 1 dollar, dus de snelle scan kost precies 1 dollar; de volledige scan kost 5 dollar en heeft een client nodig die dat toestaat. De scan heeft ook een eigen vermelding in het officiële MCP-register: io.github.holistis/bug-bounty-intelligence-mcp.",
    scanLink: "De scan en zijn scorebord",
    installLabel: "Installeer in je eigen agent",
    installIntro: "Beide staan in het officiële MCP-register (registry.modelcontextprotocol.io, gelezen op 1 november 2026) en zijn open source.",
    installs: [
      {
        name: "io.github.holistis/capacity-attest",
        text: "Ondertekende leveringsclaims voor x402-handel in capaciteit: GPU-uren, opslag, API-tegoed, bandbreedte. Twee hulpmiddelen, record_delivery en get_delivery_history, via stdio (npx capacity-attest). De HTTP-variant biedt ook GET /.well-known/fiscal-controls.json: voor je betaalt, zie je of een hulpmiddel een afgeschermde sleutel heeft, hoeveel betaalde aanroepen per uur zijn toegestaan (een aantal, geen geldplafond), en of dat plafond voor of na de afschrijving gecontroleerd wordt.",
        href: "https://www.npmjs.com/package/capacity-attest",
      },
      {
        name: "io.github.holistis/agent-receipt-verify",
        text: "Controleert of een x402-eindpunt klopt voordat een agent betaalt, en koppelt de kwitantie aan de betaling.",
        href: "https://www.npmjs.com/package/agent-receipt-verify",
      },
    ],
    npm: "Op npm",
    notLabel: "Wat deze hulpmiddelen niet zijn",
    notText:
      "Geen score, geen oordeel, geen ranglijst en geen eigen token. Een uitkomst is bewijs over het ene ding dat ze noemt. Ze zegt nooit dat een agent, een verkoper of een repository veilig is.",
    findLabel: "Waar een agent dit vindt",
    findText: "In llms.txt, in sitemap.xml en in het officiële MCP-register. Een ander vindbestand is er nog niet.",
  },
};

export function AgentsPage() {
  const loc = useLang();
  const c = AGENTS[loc];
  return (
    <OfferFrame image="gereedschap" chip={c.chip} title={c.title} lead={c.lead} metaTitle={c.metaTitle} metaDescription={c.metaDescription}>
      <Block label={c.freeLabel}>
        <p>{c.freeText1}</p>
        <p>{c.freeText2}</p>
        <pre className="overflow-x-auto rounded border border-white/10 bg-black/30 p-4 font-mono text-xs leading-relaxed text-white">{AGENT_CALL}</pre>
        <p>{c.freeText3}</p>
      </Block>
      <Block label={c.paidLabel}>
        <p>{c.paidText}</p>
      </Block>
      <Block label={c.scanLabel}>
        <p>{c.scanText}</p>
        <p>
          <a href={localePath(loc, "/scan")} className="font-mono text-xs uppercase tracking-wide text-[color:var(--glow)] underline-offset-2 hover:underline">
            {c.scanLink}
          </a>
        </p>
      </Block>
      <Block label={c.installLabel}>
        <p>{c.installIntro}</p>
        <ul className="space-y-4">
          {c.installs.map((tool) => (
            <li key={tool.name}>
              <h3 className="font-mono text-sm text-white">{tool.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[color:var(--soft)]">{tool.text}</p>
              <p className="mt-2">
                <LinkOut href={tool.href}>{c.npm}</LinkOut>
              </p>
            </li>
          ))}
        </ul>
      </Block>
      <Block label={c.notLabel}>
        <p>{c.notText}</p>
      </Block>
      <Block label={c.findLabel}>
        <p>{c.findText}</p>
      </Block>
    </OfferFrame>
  );
}

// The tools page is an overview: every tool we offer, in groups, one plain line each and one way in. The long explanation of why the receipts
// exist (problem, why now, the two pillars, how it works, limits, status) is still on this page, but folded away under the overview.
const MUQARIN_GITHUB = "https://github.com/holistis/al-muqarin";

interface ToolCard {
  name: string;
  text: string;
  href: string;
  /** Leaves the site: opens in a new tab and keeps its own address. */
  external?: boolean;
  cta: string;
  tag: string;
  price?: string;
  /** A second way in, for a tool that has both an explanation and its code. */
  secondary?: { href: string; label: string };
}

interface ToolGroup {
  label: string;
  intro: string;
  cards: ToolCard[];
}

const TOOLS = {
  en: {
    chip: "tools",
    title: "Tools",
    lead: "Everything we offer to check something, on one page. Pick one.",
    metaTitle: "Tools | tokenizen",
    metaDescription:
      "All tokenizen tools in one place: free checks, open-source tools for payments between agents and for sanctions lists, a weekly log and a smart contract scan.",
    code: "All the code on GitHub",
    agentsLabel: "For AI agents",
    agentsLink: "The tools an AI agent can call",
    notText: "No score, no verdict and no token of our own.",
    moreLabel: "Why the receipts exist and how they work",
    moreHint: "Open for the background: the problem, why now, how it works, where it stops and where we stand.",
    groups: [
      {
        label: "Free checks, in your browser",
        intro: "No account. Each one says what it looked at.",
        cards: [
          {
            name: "Check a GitHub repository",
            text: "Name a public repository and see which of eight security signals are visible in it.",
            href: "/cra-check",
            cta: "Open the check",
            tag: "free",
          },
          {
            name: "Check an x402 payment endpoint",
            text: "One anonymous request that never pays. You see whether the payment request is correct.",
            href: "/x402-check",
            cta: "Open the check",
            tag: "free",
          },
          {
            name: "Prove an endpoint is yours",
            text: "A live check that you control an endpoint. No account.",
            href: "/check",
            cta: "Open the check",
            tag: "free",
          },
        ],
      },
      {
        label: "Open-source tools, for developers",
        intro: "Run them yourself, so you do not have to believe us.",
        cards: [
          {
            name: "capacity-attest",
            text: "After a payment, the buyer signs what arrived. A record, not a score.",
            href: "https://www.npmjs.com/package/capacity-attest",
            external: true,
            cta: "On npm",
            tag: "open source",
          },
          {
            name: "agent-receipt-verify",
            text: "Checks whether a payment endpoint follows the rules before an agent pays.",
            href: "https://www.npmjs.com/package/agent-receipt-verify",
            external: true,
            cta: "On npm",
            tag: "open source",
          },
          {
            name: "x402-lint",
            text: "Checks a seller's own 402 response against the real schema.",
            href: "https://www.npmjs.com/package/@alghanima/x402-lint",
            external: true,
            cta: "On npm",
            tag: "open source",
          },
          {
            name: "muraqib-agent-watch",
            text: "Shows what the tools of an MCP server can do, and which ones state no safeguard.",
            href: "https://www.npmjs.com/package/muraqib-agent-watch",
            external: true,
            cta: "On npm",
            tag: "open source",
          },
          {
            name: "Al-Muqarin",
            text: "Compares a name with sanctions lists and gives a signed answer. If a list did not arrive, it says so and never says safe.",
            href: "/notes/a-signed-receipt-for-every-name",
            cta: "Read how it works",
            tag: "open source",
            secondary: { href: MUQARIN_GITHUB, label: "The code on GitHub" },
          },
        ],
      },
      {
        label: "Paid",
        intro: "Two tools that cost money. Both say what they are not.",
        cards: [
          {
            name: "Signal log",
            text: "Every week the same eight signals for your repositories, in a log with a timestamp outside our control.",
            href: "/signal-log",
            cta: "See the offer",
            tag: "early access",
            price: "9.95 or 29.95 euro per month, VAT included",
          },
          {
            name: "Smart contract scan",
            text: "Reads smart contract code and returns possible weak spots to check by hand. We publish what it misses.",
            href: "/scan",
            cta: "See the scan",
            tag: "pay per scan",
            price: "From 2 euro per scan",
          },
        ],
      },
    ] satisfies ToolGroup[],
  },
  nl: {
    chip: "gereedschap",
    title: "Gereedschap",
    lead: "Alles wat wij aanbieden om iets na te gaan, op één plek. Kies er een.",
    metaTitle: "Gereedschap | tokenizen",
    metaDescription:
      "Al het gereedschap van tokenizen op één plek: gratis checks, open-sourcegereedschap voor betalingen tussen agenten en voor sanctielijsten, een wekelijks logboek en een smart-contractscan.",
    code: "Alle code op GitHub",
    agentsLabel: "Voor AI-agenten",
    agentsLink: "Het gereedschap dat een AI-agent kan aanroepen",
    notText: "Geen score, geen oordeel en geen eigen token.",
    moreLabel: "Waarom de bonnetjes bestaan en hoe ze werken",
    moreHint: "Open voor de achtergrond: het probleem, waarom nu, hoe het werkt, waar het ophoudt en hoe ver we zijn.",
    groups: [
      {
        label: "Gratis checks, in je browser",
        intro: "Geen account. Elke check zegt wat hij heeft bekeken.",
        cards: [
          {
            name: "Check een GitHub-repository",
            text: "Noem een openbare repository en zie welke van acht beveiligingssignalen erin zichtbaar zijn.",
            href: "/cra-check",
            cta: "Open de check",
            tag: "gratis",
          },
          {
            name: "Check een x402-betaalpunt",
            text: "Eén anonieme aanvraag die nooit betaalt. Je ziet of het betaalverzoek klopt.",
            href: "/x402-check",
            cta: "Open de check",
            tag: "gratis",
          },
          {
            name: "Bewijs dat een endpoint van jou is",
            text: "Een live check dat jij een endpoint beheert. Geen account.",
            href: "/check",
            cta: "Open de check",
            tag: "gratis",
          },
        ],
      },
      {
        label: "Open-sourcegereedschap, voor ontwikkelaars",
        intro: "Draai het zelf, dan hoef je ons niet te geloven.",
        cards: [
          {
            name: "capacity-attest",
            text: "Na een betaling tekent de koper wat er is aangekomen. Een vastlegging, geen score.",
            href: "https://www.npmjs.com/package/capacity-attest",
            external: true,
            cta: "Op npm",
            tag: "open source",
          },
          {
            name: "agent-receipt-verify",
            text: "Controleert of een betaalpunt de regels volgt voordat een agent betaalt.",
            href: "https://www.npmjs.com/package/agent-receipt-verify",
            external: true,
            cta: "Op npm",
            tag: "open source",
          },
          {
            name: "x402-lint",
            text: "Controleert het eigen 402-antwoord van een verkoper tegen het echte schema.",
            href: "https://www.npmjs.com/package/@alghanima/x402-lint",
            external: true,
            cta: "Op npm",
            tag: "open source",
          },
          {
            name: "muraqib-agent-watch",
            text: "Laat zien wat de tools van een MCP-server kunnen, en welke geen beveiliging noemen.",
            href: "https://www.npmjs.com/package/muraqib-agent-watch",
            external: true,
            cta: "Op npm",
            tag: "open source",
          },
          {
            name: "Al-Muqarin",
            text: "Vergelijkt een naam met sanctielijsten en geeft een ondertekend antwoord. Kwam een lijst niet binnen, dan zegt hij dat en zegt hij nooit veilig.",
            href: "/notes/a-signed-receipt-for-every-name",
            cta: "Lees hoe het werkt",
            tag: "open source",
            secondary: { href: MUQARIN_GITHUB, label: "De code op GitHub" },
          },
        ],
      },
      {
        label: "Betaald",
        intro: "Twee dingen die geld kosten. Beide zeggen wat ze niet zijn.",
        cards: [
          {
            name: "Signal log",
            text: "Elke week dezelfde acht signalen van jouw repositories, in een logboek met een tijdstempel buiten onze controle.",
            href: "/signal-log",
            cta: "Bekijk het aanbod",
            tag: "vroege toegang",
            price: "9,95 of 29,95 euro per maand, inclusief btw",
          },
          {
            name: "Smart-contractscan",
            text: "Leest smart-contractcode en geeft mogelijke zwakke plekken om met de hand na te lopen. We publiceren wat hij mist.",
            href: "/scan",
            cta: "Bekijk de scan",
            tag: "per scan betalen",
            price: "Vanaf 2 euro per scan",
          },
        ],
      },
    ] satisfies ToolGroup[],
  },
};

function ToolTile({ card, loc }: { card: ToolCard; loc: Locale }) {
  const scanDown = useScanServiceDown();
  const href = card.external ? card.href : localePath(loc, card.href);
  return (
    <Tilt className="tile h-full">
      <p className="inline-flex w-fit rounded-full border border-white/20 px-3 py-0.5 font-mono text-xs uppercase tracking-wide text-[color:var(--glow)]">
        {card.tag}
      </p>
      <h3 className="mt-4 font-display text-2xl leading-tight">
        <a
          href={href}
          {...(card.external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
          className="after:absolute after:inset-0 after:content-['']"
        >
          {card.name}
        </a>
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-[color:var(--soft)]">{card.text}</p>
      {card.price ? <p className="mt-4 font-mono text-xs text-white/90">{card.href === "/scan" && scanDown ? SCAN_DOWN_SHORT[loc] : card.price}</p> : null}
      <p className="mt-4 inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wide text-[color:var(--glow)]">
        {card.cta}
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </p>
      {card.secondary ? (
        <a
          href={card.secondary.href}
          target="_blank"
          rel="noreferrer noopener"
          className="relative z-10 mt-3 inline-flex min-h-11 w-fit items-center font-mono text-xs uppercase tracking-wide text-[color:var(--soft)] underline-offset-2 hover:text-[color:var(--glow)] hover:underline"
        >
          {card.secondary.label}
        </a>
      ) : null}
    </Tilt>
  );
}

export function ToolsPage() {
  const loc = useLang();
  const c = TOOLS[loc];
  // An old link to one of the folded sections (tokenizen.nl/tools#hoe-het-werkt) opens the fold and scrolls to that section.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const id = window.location.hash.replace(/^#/, "");
    const target = id ? document.getElementById(id) : null;
    if (target?.closest("details")) {
      setOpen(true);
      window.requestAnimationFrame(() => target.scrollIntoView());
    }
  }, []);
  return (
    <>
      <OfferFrame image="gereedschap" chip={c.chip} title={c.title} lead={c.lead} metaTitle={c.metaTitle} metaDescription={c.metaDescription}>
      <Stage moving name="bon" alt={loc === "nl" ? "Een betaling gaat van koper naar verkoper en een ondertekende bon komt terug" : "A payment goes from buyer to seller and a signed receipt comes back"} />
        {c.groups.map((group) => (
          <Block key={group.label} label={group.label}>
            <p>{group.intro}</p>
            <ul className={group.cards.length === 2 ? "grid gap-5 sm:grid-cols-2" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}>
              {group.cards.map((card) => (
                <li key={card.name}>
                  <ToolTile card={card} loc={loc} />
                </li>
              ))}
            </ul>
          </Block>
        ))}
        <Block label={c.agentsLabel}>
          <p>
            <a href={localePath(loc, "/agents")} className="font-mono text-xs uppercase tracking-wide text-[color:var(--glow)] underline-offset-2 hover:underline">
              {c.agentsLink}
            </a>
          </p>
          <p>{c.notText}</p>
          <p>
            <LinkOut href={GITHUB_URL}>{c.code}</LinkOut>
          </p>
        </Block>
      </OfferFrame>
      <div className="cinema">
        <div className="container pb-16">
          <details className="pane" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
            <summary className="cursor-pointer font-display text-2xl leading-tight md:text-3xl">{c.moreLabel}</summary>
            <p className="mt-3 text-sm text-[color:var(--soft)]">{c.moreHint}</p>
            <Problem />
            <WhyNow />
            <Product />
            <SecondPillar />
            <HowItWorks />
            <Boundaries />
            <OpenSource />
            <Status />
          </details>
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------------------------------------
// A conversation

const TALK = {
  en: {
    chip: "a conversation",
    title: "Talk to us",
    lead: "Start with a conversation about where you stand.",
    metaTitle: "Talk to us | tokenizen",
    metaDescription: "A conversation about security, the EU Cyber Resilience Act or payments between agents, with us at AO Services in Eindhoven.",
    getLabel: "What you get",
    getText: "A conversation about security, the EU Cyber Resilience Act or payments between agents, with the people who build and measure our tools.",
    checkLabel: "How you check it",
    checkText: "Ask for our measurements. We show how each one was made and what it leaves out.",
    notLabel: "Where it stops",
    notText: "No legal advice, no certificate and no promise of a result.",
    priceLabel: "A private check before you launch",
    priceText:
      "A signed, dated reading of your agent payment protocol or receipt format: we read the specification and your records, run our own mutation-tested vectors against them, and hand you a report with our name and the date on it. One retest within sixty days is included.",
    priceAmount: "Indicative price: EUR 1,500 to 3,500, three to five working days. The final price follows a short conversation about scope.",
    recognitionLabel: "What this is worth right now",
    recognitionText:
      "In December 2026, the author of AMEP, an agent mandate verification protocol now drafted at the IETF, thanked us in public for a column we added to a shared conformance check, written from the published specification alone. Two other engineers in the same discussion confirmed a gap we had found in how AP2 payment receipts report their settled amount. agent-receipt-verify is described in a research draft of OWASP Agentic Evidence, an OWASP project in incubation.",
    recognitionLinks: {
      amep: "The AMEP author's comment",
      issue: "The gap we reported to AP2",
      owasp: "The OWASP research draft",
    },
    startLabel: "Start",
    subject: "A conversation with us",
    write: "Write to us",
  },
  nl: {
    chip: "een gesprek",
    title: "Praat met ons",
    lead: "Begin met een gesprek over waar jij staat.",
    metaTitle: "Praat met ons | tokenizen",
    metaDescription: "Een gesprek over beveiliging, de Europese Cyber Resilience Act of betalingen tussen agenten, met ons van AO Services in Eindhoven.",
    getLabel: "Wat je krijgt",
    getText: "Een gesprek over beveiliging, de Europese Cyber Resilience Act of betalingen tussen agenten, met de mensen die onze gereedschappen bouwen en meten.",
    checkLabel: "Zo ga je het na",
    checkText: "Vraag naar onze metingen. We laten zien hoe elke meting is gemaakt en wat ze buiten beschouwing laat.",
    notLabel: "Waar het ophoudt",
    notText: "Geen juridisch advies, geen certificaat en geen belofte van een uitkomst.",
    priceLabel: "Een privécontrole voor je lanceert",
    priceText:
      "Een ondertekende, gedateerde lezing van jouw agent-betaalprotocol of ontvangstformaat: we lezen de specificatie en jouw gegevens, draaien onze eigen mutatiegeteste vectoren erop los, en geven je een rapport met onze naam en de datum erop. Eén hertest binnen zestig dagen zit erbij.",
    priceAmount: "Richtprijs: 1.500 tot 3.500 euro, drie tot vijf werkdagen. Het definitieve bedrag volgt uit een kort gesprek over de omvang.",
    recognitionLabel: "Wat dit nu waard is",
    recognitionText:
      "In december 2026 bedankte de auteur van AMEP, een protocol voor het verifiëren van agent-mandaten dat nu als concept bij de IETF ligt, ons publiekelijk voor een kolom die we toevoegden aan een gezamenlijke conformiteitscontrole, geschreven vanuit de gepubliceerde specificatie alleen. Twee andere engineers in dezelfde discussie bevestigden een gat dat wij vonden in hoe AP2-betaalbewijzen hun afgerekende bedrag vermelden. agent-receipt-verify staat beschreven in een onderzoeksconcept van OWASP Agentic Evidence, een OWASP-project in de opstartfase.",
    recognitionLinks: {
      amep: "De reactie van de AMEP-auteur",
      issue: "Het gat dat wij meldden bij AP2",
      owasp: "Het OWASP-onderzoeksconcept",
    },
    startLabel: "Start",
    subject: "Een gesprek met ons",
    write: "Schrijf ons",
  },
};

export function ConsultancyPage() {
  const loc = useLang();
  const c = TALK[loc];
  return (
    <OfferFrame image="overleg" chip={c.chip} title={c.title} lead={c.lead} metaTitle={c.metaTitle} metaDescription={c.metaDescription}>
      <Block label={c.getLabel}>
        <p>{c.getText}</p>
      </Block>
      <Block label={c.checkLabel}>
        <p>{c.checkText}</p>
      </Block>
      <Block label={c.notLabel}>
        <p>{c.notText}</p>
      </Block>
      <Block label={c.priceLabel}>
        <p>{c.priceText}</p>
        <p>{c.priceAmount}</p>
      </Block>
      <Block label={c.recognitionLabel}>
        <p>{c.recognitionText}</p>
        <p className="flex flex-wrap gap-x-5 gap-y-2">
          <LinkOut href="https://github.com/google-agentic-commerce/AP2/issues/402#issuecomment-8005209276">{c.recognitionLinks.amep}</LinkOut>
          <LinkOut href="https://github.com/google-agentic-commerce/AP2/issues/424">{c.recognitionLinks.issue}</LinkOut>
          <LinkOut href="https://github.com/OWASP/Agentic-Evidence/blob/main/docs/research/trust-vocabulary-crosswalk.md">{c.recognitionLinks.owasp}</LinkOut>
        </p>
      </Block>
      <Block label={c.startLabel}>
        <Contact subject={c.subject} label={c.write} />
      </Block>
    </OfferFrame>
  );
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Who we are

const ABOUT = {
  en: {
    chip: "about us",
    metaTitle: "Two brothers, one company | tokenizen",
    metaDescription: "Abdellah and Ahmed Ouadoudi run AO Services in Eindhoven: security research, free checks, a log with a timestamp outside our control.",
    terms: "Terms",
    privacy: "Privacy",
  },
  nl: {
    chip: "over ons",
    metaTitle: "Twee broers, één bedrijf | tokenizen",
    metaDescription: "Abdellah en Ahmed Ouadoudi runnen AO Services in Eindhoven: beveiligingsonderzoek, gratis checks, een logboek met een tijdstempel buiten onze controle.",
    terms: "Voorwaarden",
    privacy: "Privacy",
  },
};

export function AboutPage() {
  const loc = useLang();
  const c = ABOUT[loc];
  const b = HOME[loc].brothers;
  useMeta(c.metaTitle, c.metaDescription);
  return (
    <CinemaPage image="werkbank" chip={c.chip} title={b.heading} lead={b.body}>
      <Brothers locale={loc} intro={false} />
      <Block id="missie" label={CINEMA[loc].mission.label}>
        <div className="grid gap-8 sm:grid-cols-2">
          {[CINEMA[loc].mission.mission, CINEMA[loc].mission.vision].map((m) => (
            <div key={m.label}>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/70">{m.label}</p>
              <h3 className="mt-3 font-display text-2xl leading-tight sm:text-3xl">{m.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-[color:var(--soft)]">{m.text}</p>
            </div>
          ))}
        </div>
      </Block>
      <section className="mt-12 border-t border-white/10 pt-8">
        <div className="max-w-3xl space-y-3 text-sm leading-relaxed text-[color:var(--soft)]">
          <p>
            {loc === "nl" ? "AO Services, Eindhoven, Nederland." : "AO Services, Eindhoven, the Netherlands."} KvK 86816632. {loc === "nl" ? "BTW" : "VAT"} NL004319767B61.{" "}
            <a className="underline underline-offset-2" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </p>
          <p>
            {c.terms}:{" "}
            <a className="underline underline-offset-2" href={localePath(loc, "/terms")}>
              tokenizen.nl/terms
            </a>
            . {c.privacy}:{" "}
            <a className="underline underline-offset-2" href={localePath(loc, "/privacy")}>
              tokenizen.nl/privacy
            </a>
            .
          </p>
        </div>
      </section>
    </CinemaPage>
  );
}
