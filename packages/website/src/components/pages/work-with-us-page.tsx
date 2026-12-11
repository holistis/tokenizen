import type { ReactNode } from "react";
import { ArrowUpRight, Mail } from "lucide-react";

import { CinemaPage } from "@/components/home/cinema";
import { Block } from "@/components/pages/offer-pages";
import { useMeta } from "@/components/pages/legal-page";
import { CINEMA, CONTACT_EMAIL, type Locale } from "@/data/home-copy";
import { useLocale } from "@/i18n/context";
import { localePath } from "@/lib/locale-paths";
import { CHECKED_LIST_URL, PROFILE_URL, useCheckedBy } from "@/lib/evidence";

// The page that says what we do, what we are working on and how we stay honest, with a count of the engineers who checked our work that anyone can
// click through. It follows the house rules of the other offer pages: no price, no word that claims more than we can show, plain text, and
// only public links. The count is not written here: it is read from the file that also fills our GitHub profile (lib/evidence.ts).

type Example = { text: string; label: string; href: string };
type WorkItem = { name: string; text: string; href: string };
type Person = { name: string; role: string; line: string; alt: string; photo: string };

interface Copy {
  chip: string;
  title: string;
  lead: string;
  metaTitle: string;
  metaDescription: string;
  people: { label: string; lead: string; abdellah: Person; ahmed: Person; write: string; subject: string };
  what: { label: string; paragraphs: string[] };
  how: { label: string; lead: string; steps: string[]; after: string };
  proof: {
    label: string;
    always: string;
    numberLabel: string;
    ranOrFound: (n: number) => string;
    confirmedOrUse: (n: number) => string;
    source: string;
    unavailable: string;
    listLink: string;
    profileLink: string;
    examplesLead: string;
    examples: Example[];
  };
  work: { label: string; lead: string; items: WorkItem[] };
  hire: { label: string; intro: string; stepsLead: string; steps: { name: string; text: string }[]; closing: string; button: string; subject: string; talk: string };
}

export const COPY: Record<Locale, Copy> = {
  en: {
    chip: "work with us",
    title: "Trust you can measure.",
    lead: "We are two brothers in Eindhoven. We build open tools that check whether AI agents, payments and software really did what they claim, and we hand our own work to other engineers before we ask anyone to rely on it.",
    metaTitle: "Work with us | tokenizen",
    metaDescription:
      "Two brothers in Eindhoven who build open tools that check AI agents, payments and software, and let other engineers check them first. See who checked our work.",
    people: {
      label: "Who is behind us",
      lead: "We are two brothers, and it is easy to say who does what. Abdellah started this company and does most of the work himself. Ahmed is his right hand and keeps the company running.",
      abdellah: {
        name: "Abdellah Ouadoudi",
        role: "Founder and director",
        line: "Builds the tools, runs the checks and takes every conversation himself. When you work with us, you work with Abdellah.",
        alt: "Portrait of Abdellah Ouadoudi",
        photo: "/media/site/people/abdellah-ouadoudi.webp",
      },
      ahmed: {
        name: "Ahmed Ouadoudi",
        role: "Co-director, management",
        line: "Abdellah's right hand. He looks after the management and the running of the company, so the work keeps moving.",
        alt: "Portrait of Ahmed Ouadoudi",
        photo: "/media/site/people/ahmed-ouadoudi.webp",
      },
      write: "Write to Abdellah",
      subject: "Work with Abdellah",
    },
    what: {
      label: "What we do",
      paragraphs: [
        "We build rulers for trust. A signed receipt that shows what an AI agent really got for its money. Test suites that anyone can run against a specification. Checks that find leaked keys and unsafe settings in the code behind it, before someone else does.",
        "Everything is open. You can run it yourself, on your own machine, with no account and no key. If one of our rulers is wrong, you can see it, and so can we. That is the whole point.",
      ],
    },
    how: {
      label: "How we keep ourselves honest",
      lead: "Every claim we make goes through the same three steps.",
      steps: [
        "We write down what we claim and how we measured it, with the date.",
        "We publish the code and the raw output, so you can run it again yourself.",
        "We ask other engineers to try to break it, and we list what they found, including the times they caught us in a mistake.",
      ],
      after:
        "A claim that changes keeps its history. A check that fails stays on the page. Being open about our own misses is how a ruler becomes worth using.",
    },
    proof: {
      label: "Proof you can click",
      always: "Other engineers have checked our work, and you can open every one of them.",
      numberLabel: "other engineers have checked, rerun or accepted our work.",
      ranOrFound: (n) => `${n} recomputed it, ran it again or found a bug in it.`,
      confirmedOrUse: (n) => `${n} confirmed a problem we reported, merged a fix of ours or use our work in their own.`,
      source:
        "This number is not typed into the page. The page reads it, live, from the same file that fills our GitHub profile, so the two always show the same count.",
      unavailable: "The live count could not be loaded just now. The number and every name are on our GitHub profile.",
      listLink: "See every name, what each one did and where to check it",
      profileLink: "Our GitHub profile",
      examplesLead: "A few you can open right now:",
      examples: [
        {
          text: "Kong published CVE-2026-92440, rated High, and credited Abdellah as the finder.",
          label: "CVE record",
          href: "https://www.cve.org/CVERecord?id=CVE-2026-92440",
        },
        {
          text: "Puppeteer merged five of our bug-fix pull requests, each with a test.",
          label: "Pull request 15790",
          href: "https://github.com/puppeteer/puppeteer/pull/15790",
        },
        {
          text: "Playwright changed its advice on CI timeouts after our issue.",
          label: "Issue 42533",
          href: "https://github.com/microsoft/playwright/issues/42533",
        },
      ],
    },
    work: {
      label: "What we are working on",
      lead: "All of it is public, so you can look at it today.",
      items: [
        {
          name: "tokenizen",
          text: "Signed delivery receipts for AI agents: proof of what was delivered, live on Base mainnet.",
          href: "https://github.com/holistis/tokenizen",
        },
        {
          name: "agent-receipt-verify",
          text: "One command that checks whether a paid endpoint follows the x402 spec. No account, no key.",
          href: "https://github.com/holistis/agent-receipt-verify",
        },
        {
          name: "Test vectors for the x402 spec",
          text: "Open test cases for one part of the x402 payment spec, rerun by other builders with their own code.",
          href: "https://github.com/holistis/agent-receipt-verify/tree/main/vectors/attempt-identity",
        },
        {
          name: "Checks for AWS Marketplace x402",
          text: "A test implementation of Amazon's Agentic Commerce x402 rules, run against AWS's shared fixtures, with 27 extra negative test vectors.",
          href: "https://github.com/holistis/agentic-commerce-quote-check",
        },
        {
          name: "muraqib",
          text: "Nightly website tests that tell you when they stop watching, and open their own fix pull requests.",
          href: "https://github.com/holistis/muraqib",
        },
        {
          name: "Yad",
          text: "A free browser agent that lives on your own computer and works in your own Chrome.",
          href: "https://github.com/holistis/al-yad",
        },
        {
          name: "Longevity AI",
          text: "A Dutch health platform that is live today: 28 questions in, a personal six month plan out.",
          href: "https://longevityai.nl",
        },
      ],
    },
    hire: {
      label: "Work with us",
      intro:
        "If you build AI agents that pay or get paid, or you look after a specification or a pipeline that other people depend on, we would like to hear from you.",
      stepsLead: "A good first step is one of these:",
      steps: [
        {
          name: "Receipt check.",
          text: "We replay your signed receipts and payment records with our open-source checkers and tell you which claims a stranger can check and which are only your word.",
        },
        {
          name: "Failure review.",
          text: "We walk through what happens when a payment response is lost, repeated or disputed, and list what your records can and cannot show.",
        },
        {
          name: "Repository check.",
          text: "We run our eight security signals over your public repositories and explain what each result does and does not say about the EU Cyber Resilience Act.",
        },
        {
          name: "Implementation check.",
          text: "We read a published specification, write a second implementation from the text alone, and publish exactly where the two agree and where they do not.",
        },
        {
          name: "Seller check for AWS Marketplace Agentic Commerce.",
          text: "Before you submit your listing, we check your x402 endpoint against the AWS requirements (signing and claims of the signed offer, replay protection, DPoP, unpaid requests, expiry) and give you a report with the date and the SDK versions used.",
        },
        {
          name: "Security review.",
          text: "We read your GitHub Actions workflows and your AI agent tooling for leaked secrets and for checks that fail open.",
        },
      ],
      closing: "Tell Abdellah where you stand. He replies himself within two working days with a scoped proposal. We show our work.",
      button: "Write to Abdellah",
      subject: "Work with Abdellah",
      talk: "Or start with a conversation",
    },
  },
  nl: {
    chip: "werk met ons",
    title: "Vertrouwen dat je kunt meten.",
    lead: "Wij zijn twee broers in Eindhoven. We bouwen open gereedschap dat nagaat of AI-agents, betalingen en software echt deden wat ze beweren, en we leggen ons eigen werk eerst bij andere engineers neer voordat we iemand vragen erop te vertrouwen.",
    metaTitle: "Werk met ons | tokenizen",
    metaDescription:
      "Twee broers uit Eindhoven die open gereedschap bouwen om AI-agents, betalingen en software na te gaan, en ons werk eerst door andere engineers laten nakijken. Zie wie ons werk nakeek.",
    people: {
      label: "Wie er achter ons zit",
      lead: "Wij zijn twee broers, en het is makkelijk te zeggen wie wat doet. Abdellah heeft dit bedrijf opgericht en doet het meeste werk zelf. Ahmed is zijn rechterhand en zorgt dat het bedrijf draait.",
      abdellah: {
        name: "Abdellah Ouadoudi",
        role: "Oprichter en directeur",
        line: "Bouwt het gereedschap, draait de controles en voert zelf elk gesprek. Wie met ons werkt, werkt met Abdellah.",
        alt: "Portret van Abdellah Ouadoudi",
        photo: "/media/site/people/abdellah-ouadoudi.webp",
      },
      ahmed: {
        name: "Ahmed Ouadoudi",
        role: "Co-directeur, management",
        line: "De rechterhand van Abdellah. Hij zorgt voor het management en de gang van zaken in het bedrijf, zodat het werk doorloopt.",
        alt: "Portret van Ahmed Ouadoudi",
        photo: "/media/site/people/ahmed-ouadoudi.webp",
      },
      write: "Schrijf Abdellah",
      subject: "Werken met Abdellah",
    },
    what: {
      label: "Wat wij doen",
      paragraphs: [
        "Wij bouwen linialen voor vertrouwen. Een getekend bonnetje dat laat zien wat een AI-agent echt kreeg voor zijn geld. Testsets die iedereen kan draaien tegen een specificatie. Controles die gelekte sleutels en onveilige instellingen vinden in de code erachter, voordat een ander ze vindt.",
        "Alles is open. Je draait het zelf, op je eigen computer, zonder account en zonder sleutel. Klopt een van onze linialen niet, dan zie jij dat, en wij ook. Daar draait het om.",
      ],
    },
    how: {
      label: "Zo houden we onszelf eerlijk",
      lead: "Elke bewering van ons gaat door dezelfde drie stappen.",
      steps: [
        "We schrijven op wat we beweren en hoe we het maten, met de datum erbij.",
        "We publiceren de code en de ruwe uitvoer, zodat je het zelf opnieuw kunt draaien.",
        "We vragen andere engineers om het stuk te proberen te maken, en we zetten op een rij wat ze vonden, ook de keren dat ze ons op een fout betrapten.",
      ],
      after:
        "Een bewering die verandert, houdt haar geschiedenis. Een controle die faalt, blijft op de pagina staan. Zo open zijn over onze eigen missers is hoe een liniaal de moeite waard wordt.",
    },
    proof: {
      label: "Bewijs waar je op kunt klikken",
      always: "Andere engineers hebben ons werk nagekeken, en je kunt ze stuk voor stuk openen.",
      numberLabel: "andere engineers hebben ons werk nagekeken, opnieuw gedraaid of geaccepteerd.",
      ranOrFound: (n) => `${n} rekenden het na, draaiden het opnieuw of vonden er een fout in.`,
      confirmedOrUse: (n) => `${n} bevestigden een probleem dat wij meldden, voegden een fix van ons samen of gebruiken ons werk in hun eigen werk.`,
      source:
        "Dit getal is niet in de pagina getypt. De pagina leest het live uit hetzelfde bestand dat ons GitHub-profiel vult, dus allebei tonen ze altijd hetzelfde aantal.",
      unavailable: "Het actuele aantal kon nu niet geladen worden. Het aantal en elke naam staan op ons GitHub-profiel.",
      listLink: "Bekijk elke naam, wat elk deed en waar je het kunt nagaan",
      profileLink: "Ons GitHub-profiel",
      examplesLead: "Een paar die je nu kunt openen:",
      examples: [
        {
          text: "Kong publiceerde CVE-2026-92440, ernst High, en noemde Abdellah als vinder.",
          label: "CVE-gegevens",
          href: "https://www.cve.org/CVERecord?id=CVE-2026-92440",
        },
        {
          text: "Puppeteer voegde vijf van onze bugfix-pull requests samen, elk met een test.",
          label: "Pull request 15790",
          href: "https://github.com/puppeteer/puppeteer/pull/15790",
        },
        {
          text: "Playwright paste zijn advies over CI-timeouts aan na ons issue.",
          label: "Issue 42533",
          href: "https://github.com/microsoft/playwright/issues/42533",
        },
      ],
    },
    work: {
      label: "Waar we mee bezig zijn",
      lead: "Alles is openbaar, dus je kunt het vandaag al bekijken.",
      items: [
        {
          name: "tokenizen",
          text: "Getekende leverbonnetjes voor AI-agents: bewijs van wat er geleverd is, live op Base mainnet.",
          href: "https://github.com/holistis/tokenizen",
        },
        {
          name: "agent-receipt-verify",
          text: "Een commando dat nagaat of een betaald eindpunt de x402-spec volgt. Geen account, geen sleutel.",
          href: "https://github.com/holistis/agent-receipt-verify",
        },
        {
          name: "Testvectoren voor de x402-spec",
          text: "Open testgevallen voor een deel van de x402-betaalspec, opnieuw gedraaid door andere bouwers met hun eigen code.",
          href: "https://github.com/holistis/agent-receipt-verify/tree/main/vectors/attempt-identity",
        },
        {
          name: "Controles voor AWS Marketplace x402",
          text: "Een testimplementatie van Amazons Agentic Commerce-x402-regels, gedraaid tegen de gedeelde voorbeelden van AWS, met 27 extra negatieve testgevallen.",
          href: "https://github.com/holistis/agentic-commerce-quote-check",
        },
        {
          name: "muraqib",
          text: "Nachtelijke websitetests die je laten weten wanneer ze stoppen met kijken, en zelf reparatie-pull requests openen.",
          href: "https://github.com/holistis/muraqib",
        },
        {
          name: "Yad",
          text: "Een gratis browseragent die op je eigen computer leeft en werkt in je eigen Chrome.",
          href: "https://github.com/holistis/al-yad",
        },
        {
          name: "Longevity AI",
          text: "Een Nederlands gezondheidsplatform dat vandaag live is: 28 vragen erin, een persoonlijk plan voor zes maanden eruit.",
          href: "https://longevityai.nl",
        },
      ],
    },
    hire: {
      label: "Werk met ons",
      intro:
        "Bouw je AI-agents die betalen of betaald worden, of beheer je een specificatie of een pijplijn waar anderen van afhangen? Dan horen we graag van je.",
      stepsLead: "Een goede eerste stap is een van deze:",
      steps: [
        {
          name: "Bonnetjescontrole.",
          text: "We spelen je getekende bonnetjes en betalingsgegevens opnieuw af met ons open-sourcegereedschap en vertellen welke beweringen een vreemde kan nagaan en welke alleen jouw woord zijn.",
        },
        {
          name: "Storingsonderzoek.",
          text: "We lopen na wat er gebeurt als een betalingsantwoord zoekraakt, dubbel komt of wordt betwist, en zetten op een rij wat je gegevens wel en niet kunnen laten zien.",
        },
        {
          name: "Repositorycontrole.",
          text: "We draaien onze acht beveiligingssignalen over je openbare repositories en leggen uit wat elk resultaat wel en niet zegt over de Europese Cyber Resilience Act.",
        },
        {
          name: "Implementatiecontrole.",
          text: "We lezen een gepubliceerde specificatie, schrijven alleen op basis van de tekst een tweede implementatie en publiceren precies waar die twee overeenkomen en waar niet.",
        },
        {
          name: "Verkopercontrole voor AWS Marketplace Agentic Commerce.",
          text: "Voordat je je aanbod indient, controleren we je x402-eindpunt op de AWS-eisen (ondertekening en claims van de offerte, herhaalbescherming, DPoP, onbetaalde verzoeken, verloop) en geven je een rapport met de datum en de gebruikte SDK-versies.",
        },
        {
          name: "Beveiligingscontrole.",
          text: "We lezen je GitHub Actions-workflows en je AI-agentgereedschap op gelekte geheimen en op controles die openstaan als ze falen.",
        },
      ],
      closing: "Vertel Abdellah waar je staat. Binnen twee werkdagen krijg je van hem zelf een afgebakend voorstel. We laten ons werk zien.",
      button: "Schrijf Abdellah",
      subject: "Werken met Abdellah",
      talk: "Of begin met een gesprek",
    },
  },
};

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wide text-[color:var(--glow)] underline-offset-2 hover:underline"
    >
      {children}
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </a>
  );
}

function PersonCard({ person, children }: { person: Person; children?: ReactNode }) {
  return (
    <li className="flex flex-col items-center text-center sm:items-start sm:text-left">
      <img
        src={person.photo}
        alt={person.alt}
        width={480}
        height={480}
        loading="lazy"
        decoding="async"
        className="size-40 rounded-full object-cover ring-1 ring-white/20 md:size-48"
      />
      <h3 className="mt-5 font-display text-2xl leading-tight text-white">{person.name}</h3>
      <p className="mt-1 font-mono text-xs uppercase tracking-wide text-[color:var(--glow)]">{person.role}</p>
      <p className="mt-3 text-base leading-relaxed text-[color:var(--soft)]">{person.line}</p>
      {children}
    </li>
  );
}

function Bullet({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3 text-base leading-relaxed text-[color:var(--soft)]">
      <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-[color:var(--glow)]" />
      <span>{children}</span>
    </li>
  );
}

/** The live count and what it is made of. It carries data-capture-skip: the number changes when someone is added, so the saved page text leaves it out. */
function Count({ c }: { c: Copy["proof"] }) {
  const state = useCheckedBy();
  if (state.status === "loading") {
    return (
      <div data-capture-skip aria-busy="true" className="min-h-28">
        <p className="font-display text-6xl leading-none text-[color:var(--soft)] md:text-8xl" aria-hidden="true">
          ...
        </p>
      </div>
    );
  }
  if (state.status === "unavailable") {
    return (
      <div data-capture-skip>
        <p className="text-sm leading-relaxed text-[color:var(--soft)]">{c.unavailable}</p>
      </div>
    );
  }
  const { count, ranOrFound, confirmedOrUse } = state.data;
  return (
    <div data-capture-skip>
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1" aria-live="polite">
        <span className="font-display text-6xl leading-none text-[color:var(--glow)] md:text-8xl">{count}</span>
        <span className="text-lg leading-snug text-white/90">{c.numberLabel}</span>
      </p>
      {ranOrFound !== null && confirmedOrUse !== null ? (
        <ul className="mt-5 space-y-2">
          <Bullet>{c.ranOrFound(ranOrFound)}</Bullet>
          <Bullet>{c.confirmedOrUse(confirmedOrUse)}</Bullet>
        </ul>
      ) : null}
    </div>
  );
}

export function WorkWithUsPage() {
  const locale: Locale = useLocale().locale === "nl" ? "nl" : "en";
  const c = COPY[locale];
  useMeta(c.metaTitle, c.metaDescription);
  return (
    <CinemaPage image="prisma" chip={c.chip} title={c.title} lead={c.lead}>
      <>
        <Block label={c.people.label}>
          <p>{c.people.lead}</p>
          <ul className="mt-2 grid gap-10 sm:grid-cols-2">
            <PersonCard person={c.people.abdellah}>
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(c.people.subject)}`} className="btn-glow mt-5">
                <Mail className="size-4" aria-hidden="true" />
                {c.people.write}
              </a>
            </PersonCard>
            <PersonCard person={c.people.ahmed} />
          </ul>
        </Block>

        <Block label={c.what.label}>
          {c.what.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Block>

        <Block label={c.how.label}>
          <p>{c.how.lead}</p>
          <ol className="space-y-3">
            {c.how.steps.map((s, i) => (
              <li key={s} className="flex gap-4 text-base leading-relaxed text-[color:var(--soft)]">
                <span aria-hidden="true" className="font-display text-3xl leading-none text-[color:var(--glow)]">
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <p>{c.how.after}</p>
        </Block>

        <Block label={c.proof.label}>
          <p>{c.proof.always}</p>
          <Count c={c.proof} />
          <p className="text-sm leading-relaxed text-[color:var(--soft)]">{c.proof.source}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <ExternalLink href={CHECKED_LIST_URL}>{c.proof.listLink}</ExternalLink>
            <ExternalLink href={PROFILE_URL}>{c.proof.profileLink}</ExternalLink>
          </div>
          <p className="pt-2 text-white/90">{c.proof.examplesLead}</p>
          <ul className="space-y-3">
            {c.proof.examples.map((e) => (
              <Bullet key={e.href}>
                {e.text} <ExternalLink href={e.href}>{e.label}</ExternalLink>
              </Bullet>
            ))}
          </ul>
        </Block>

        <Block label={c.work.label}>
          <p>{c.work.lead}</p>
          <ul className="space-y-3">
            {c.work.items.map((w) => (
              <Bullet key={w.href}>
                <span className="text-white">{w.name}.</span> {w.text} <ExternalLink href={w.href}>{w.href.replace(/^https:\/\/(www\.)?/, "")}</ExternalLink>
              </Bullet>
            ))}
          </ul>
        </Block>

        <Block label={c.hire.label}>
          <p>{c.hire.intro}</p>
          <p className="text-white/90">{c.hire.stepsLead}</p>
          <ul className="space-y-3">
            {c.hire.steps.map((s) => (
              <Bullet key={s.name}>
                <span className="text-white">{s.name}</span> {s.text}
              </Bullet>
            ))}
          </ul>
          <p>{c.hire.closing}</p>
          <div className="flex flex-wrap items-center gap-4">
            <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(c.hire.subject)}`} className="btn-glow">
              <Mail className="size-4" aria-hidden="true" />
              {c.hire.button}
            </a>
            <a href={localePath(locale, "/consultancy")} className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-wide text-[color:var(--glow)] underline-offset-2 hover:underline">
              {c.hire.talk}
            </a>
          </div>
        </Block>

        <p className="mt-8 text-xs leading-relaxed text-[color:var(--soft)]">{CINEMA[locale].note}</p>
      </>
    </CinemaPage>
  );
}
