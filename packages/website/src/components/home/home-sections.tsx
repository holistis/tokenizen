import { Stage } from "@/components/home/stage";
import { SCAN_DOWN_SHORT, useScanServiceDown } from "@/components/pages/scan-service";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";

import { CinemaHero, Scene, Tilt, useReveal } from "@/components/home/cinema";
import { FindingCoins } from "@/components/pages/verified-finds-block";
import { CheckedByCount } from "@/components/proof/checked-by-count";
import { ProofBy, ProofCheckLink, ProofFigure, ProofWhen } from "@/components/proof/proof-parts";
import { CINEMA, CONTACT_EMAIL, HOME, OFFERS, type Locale, type Offer } from "@/data/home-copy";
import { highlightRows, PROOF_COPY, PROOF_ROWS } from "@/data/proof-matrix";
import { VERIFIED_FINDS_COPY } from "@/data/verified-finds";
import { CHECKED_LIST_URL } from "@/lib/evidence";
import { localePath } from "@/lib/locale-paths";

// The homepage answers four questions in this order: what do they do, what can I do right now, can I trust them, how do I reach them. The trust
// part has two blocks: who checked our work and the numbers we publish, then the coins of the findings others confirmed.
// Everything else lives one click away: the whole table of numbers on the proof page, security research on its own page, who we are on the about page.

const eyebrow = "mb-4 font-mono text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--glow)]";
const title = "font-display text-4xl leading-[1.05] sm:text-5xl";

/** The page that explains an offer, in the reader's language. The sanctions check has no page of its own, so it points to its note. */
const OFFER_PAGE: Partial<Record<Offer["id"], string>> = {
  checks: "/checks",
  "signal-log": "/signal-log",
  security: "/security",
  scan: "/scan",
  tools: "/tools",
};

export function offerHref(offer: Offer, locale: Locale): string {
  const path = OFFER_PAGE[offer.id] ?? offer.cta.href;
  return path.startsWith("/") ? localePath(locale, path) : path;
}

export function Hero({ locale }: { locale: Locale }) {
  const c = HOME[locale].hero;
  const reveal = useReveal<HTMLDivElement>();
  return (
    <CinemaHero image="keten">
      <div ref={reveal} className="reveal hero-copy">
        <p className={eyebrow}>{c.eyebrow}</p>
        {/* One heading in one style. Each sentence is a plain span: the stylesheet (.hero-title) sets them in lines as wide as the page allows, next to each other on a wide screen, so they stay above the photograph. */}
        <h1 className="hero-title font-display">
          <span>{c.h1a}</span> <span>{c.h1b}</span>
        </h1>
        <div className="glass mt-6 max-w-xl">
          <p className="text-base leading-relaxed text-white md:text-lg">{c.body}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href={localePath(locale, "/cra-check")} className="btn-glow">
              {c.ctaPrimary}
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a href="#praat" className="btn-ghost">
              {c.ctaSecondary}
            </a>
          </div>
        </div>
      </div>
      <Stage moving name="bord" alt={locale === "nl" ? "Een bord met vier kolommen: gemaakt, nagekeken, getekend, bevestigd. Een kaart wordt afgekeurd, hersteld en komt er dan door." : "A board with four columns: made, checked, signed, verified. One card is rejected, fixed and then gets through."} />
    </CinemaHero>
  );
}

/** What we do, in three groups. Each offer is one line with its price and a link to its page, so nothing is more than one click away. */
export function WhatWeDo({ locale }: { locale: Locale }) {
  const c = CINEMA[locale].whatWeDo;
  const reveal = useReveal<HTMLDivElement>();
  const offers = new Map(OFFERS[locale].map((offer) => [offer.id, offer]));
  const scanDown = useScanServiceDown();
  return (
    <section id="aanbod" aria-label={c.heading} className="scroll-mt-16 py-16 md:py-24">
      <div className="container">
        <div ref={reveal} className="reveal">
          <p className={eyebrow}>{c.eyebrow}</p>
          <h2 className={title}>{c.heading}</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[color:var(--soft)]">{c.intro}</p>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {c.groups.map((group) => (
            <Tilt key={group.id} as="article" className="tile">
              <h3 id={`aanbod-${group.id}`} className="font-display text-3xl leading-tight">
                {group.title}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[color:var(--soft)]">{group.line}</p>
              <ul className="mt-6 divide-y divide-white/10 border-t border-white/10">
                {group.items.map((id) => {
                  const offer = offers.get(id);
                  if (!offer) throw new Error(`home-copy: the group ${group.id} names the offer ${id}, which does not exist`);
                  return (
                    <li key={id}>
                      <a href={offerHref(offer, locale)} className="flex min-h-11 items-center justify-between gap-4 py-3 hover:text-[color:var(--glow)]">
                        <span>
                          <span className="block text-base text-white">{CINEMA[locale].tileName[id] ?? offer.name}</span>
                          <span className="block font-mono text-xs text-white/70">{id === "scan" && scanDown ? SCAN_DOWN_SHORT[locale] : CINEMA[locale].tilePrice[id]}</span>
                        </span>
                        <ArrowUpRight className="size-4 shrink-0 text-[color:var(--glow)]" aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </Tilt>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Three of the numbers, as cards: the same figure, date and check link as the row on the proof page, and the link to the rest. */
export function ProofTeaser({ locale }: { locale: Locale }) {
  const t = PROOF_COPY[locale].teaser;
  const reveal = useReveal<HTMLDivElement>();
  const now = new Date();
  return (
    <section id="bewijs" aria-label={t.heading} className="scroll-mt-16 py-16 md:py-24">
      <div className="container">
        <div ref={reveal} className="reveal">
          <p className={eyebrow}>{t.eyebrow}</p>
          <h2 className={title}>{t.heading}</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[color:var(--soft)]">{t.intro}</p>
        </div>
        <div className="mt-10">
          <CheckedByCount c={t.checked} size="medium" />
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[color:var(--soft)]">
            <a href={CHECKED_LIST_URL} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2 hover:text-white">
              {t.checked.source}
            </a>
          </p>
          <p className="mt-3">
            <a href={localePath(locale, "/cited-by")} className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wide text-[color:var(--glow)] underline-offset-2 hover:underline">
              {t.checked.listLink}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </p>
        </div>
        <div className="proof-cards mt-12">
          {highlightRows().map((row) => (
            <article key={row.id} className="proof-card">
              <p className="proof-number">
                <ProofFigure text={row.value[locale]} />
              </p>
              <p className="proof-says">{t.short[row.id] ?? row.claim[locale]}</p>
              <p className="proof-by">
                <ProofBy row={row} locale={locale} />
              </p>
              <p className="proof-when">
                <ProofWhen row={row} locale={locale} now={now} />
              </p>
              <p className="proof-check">
                <ProofCheckLink row={row} locale={locale} />
              </p>
            </article>
          ))}
        </div>
        <p className="mt-8">
          <a href={localePath(locale, "/proof")} className="btn-ghost">
            {t.all(PROOF_ROWS.length)}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </p>
      </div>
    </section>
  );
}

/** The coins of the findings that others confirmed in public: the ten newest, and one last coin to the full list. Click a coin to turn it. */
export function VerifiedFindsScene({ locale }: { locale: Locale }) {
  const c = VERIFIED_FINDS_COPY[locale];
  return (
    <Scene id="bevestigd" image="kluisdeur" side="left" label={c.heading} wide>
      <p className={eyebrow}>{c.eyebrow}</p>
      <h2 className={title}>{c.heading}</h2>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-[color:var(--soft)]">
        {c.intro} <span className="hidden sm:inline">{c.flipLine}</span>
      </p>
      <div className="mt-4">
        <FindingCoins locale={locale} phoneLimit={4} />
      </div>
    </Scene>
  );
}

/** The two people behind the company, with their photographs: a visitor who wonders whether this is serious wants to see who is talking. */
const PEOPLE = [
  { key: "abdellah", photo: "/media/site/people/abdellah-ouadoudi.webp" },
  { key: "ahmed", photo: "/media/site/people/ahmed-ouadoudi.webp" },
] as const;

export function TalkScene({ locale }: { locale: Locale }) {
  const c = CINEMA[locale].talk;
  const b = HOME[locale].brothers;
  return (
    <>
      <Scene id="praat" image="gesprek" side="left" label={c.heading}>
        <p className={eyebrow}>{locale === "nl" ? "Gesprek" : "Conversation"}</p>
        <h2 className={title}>{c.heading}</h2>
        <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-5">
          {PEOPLE.map(({ key, photo }) => {
            const person = b[key];
            return (
              <li key={key} className="flex items-center gap-4">
                <img
                  src={photo}
                  alt={`${locale === "nl" ? "Portret van" : "Portrait of"} ${person.name}`}
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="size-16 rounded-full object-cover ring-1 ring-white/20 md:size-20"
                />
                <div>
                  <p className="font-display text-xl leading-tight text-white">{person.name}</p>
                  <p className="mt-1 font-mono text-xs uppercase tracking-wide text-[color:var(--glow)]">{person.role}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-base leading-relaxed text-[color:var(--soft)]">{c.body}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(c.subject)}`} className="btn-glow">
            <Mail className="size-4" aria-hidden="true" />
            {c.button}
          </a>
          <a href={localePath(locale, "/about")} className="btn-ghost">
            {c.secondary}
          </a>
        </div>
      </Scene>
      <p className="px-5 pb-8 pt-4 text-center font-mono text-xs text-white/60">{CINEMA[locale].note}</p>
    </>
  );
}
