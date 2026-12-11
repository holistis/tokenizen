import { ArrowUpRight } from "lucide-react";

import { CinemaPage, useReveal } from "@/components/home/cinema";
import { Block } from "@/components/pages/offer-pages";
import { useMeta } from "@/components/pages/legal-page";
import { ProofBy, ProofCheckLink, ProofFigure, ProofWhen } from "@/components/proof/proof-parts";
import { CINEMA, HOME, MERGED_NOTE_PATH, MERGED_PR_URL, type Locale } from "@/data/home-copy";
import { PROOF_COPY, PROOF_ROWS } from "@/data/proof-matrix";
import { useLocale } from "@/i18n/context";
import { localePath } from "@/lib/locale-paths";

// The proof page: every number we publish with its source, its date and the way to run it again, where we missed, and what others wrote about our work.
// The homepage shows three of these numbers and links here for the rest. Nothing is dropped from the homepage that is not on this page or on the
// pages for security and for who we are.

const COPY = {
  en: {
    chip: "evidence",
    title: "Our numbers, and how to check them",
    lead: "Every number here has a source, a date and a way to run it again. Where we missed, that is here too.",
    metaTitle: "Our numbers | tokenizen",
    metaDescription: "Every number we publish with its source, its date and the way to run it again, the misses included, and what others wrote about our work.",
  },
  nl: {
    chip: "bewijs",
    title: "Onze getallen, en hoe je ze nagaat",
    lead: "Bij elk getal hier staat een bron, een datum en een manier om het opnieuw te doen. Waar we misten staat hier ook.",
    metaTitle: "Onze getallen | tokenizen",
    metaDescription: "Elk getal dat we publiceren met zijn bron, zijn datum en de manier om het opnieuw te doen, de missers inbegrepen, en wat anderen over ons werk schreven.",
  },
} as const;

const h2 = "font-display text-3xl leading-tight md:text-4xl";
const link = "inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wide text-[color:var(--glow)] underline-offset-2 hover:underline";

/**
 * The numbers we show, one row each: the number, what it says, who checked it, when it was measured and where to run it again. A table from 960 px
 * up, one card per row below that. How old a row is is worked out here from its date.
 */
export function ProofMatrix({ locale }: { locale: Locale }) {
  const c = PROOF_COPY[locale];
  const reveal = useReveal<HTMLDivElement>();
  const now = new Date();
  return (
    <section id="bewijs" aria-labelledby="bewijs-titel" className="pane-wide scroll-mt-16">
      <div ref={reveal} className="reveal">
        <h2 id="bewijs-titel" className={h2}>
          {c.heading}
        </h2>
        <p id="bewijs-uitleg" className="mt-4 max-w-2xl text-base leading-relaxed text-[color:var(--soft)]">
          {c.subtitle}
        </p>
        <div className="proof-panel mt-10">
          <table className="proof-table" role="table" aria-describedby="bewijs-uitleg">
            <caption data-capture-skip>{c.heading}</caption>
            <thead className="proof-head" role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">{c.columns.number}</th>
                <th role="columnheader" scope="col">{c.columns.says}</th>
                <th role="columnheader" scope="col">{c.columns.checkedBy}</th>
                <th role="columnheader" scope="col">{c.columns.measured}</th>
                <th role="columnheader" scope="col">{c.columns.check}</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {PROOF_ROWS.map((row) => (
                <tr key={row.id} className="proof-row" role="row">
                  <th role="rowheader" scope="row" className="proof-number">
                    <ProofFigure text={row.value[locale]} />
                  </th>
                  <td role="cell" className="proof-says">
                    {row.claim[locale]}
                  </td>
                  <td role="cell" className="proof-by">
                    <ProofBy row={row} locale={locale} />
                  </td>
                  <td role="cell" className="proof-when">
                    <ProofWhen row={row} locale={locale} now={now} />
                  </td>
                  <td role="cell" className="proof-check">
                    <ProofCheckLink row={row} locale={locale} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/** Where we missed and what we do not know. The numbers that do not flatter us sit on the same page as the ones that do. */
export function Unknowns({ locale }: { locale: Locale }) {
  const c = HOME[locale].unknowns;
  const reveal = useReveal<HTMLDivElement>();
  return (
    <section id="onbekend" aria-label={c.heading} className="scroll-mt-16">
      <div ref={reveal} className="reveal">
        <h2 className={`${h2} max-w-3xl`}>{c.heading}</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[color:var(--soft)]">{c.intro}</p>
        <ul className="mt-8 grid gap-4 lg:grid-cols-3">
          {[c.scan, c.pinned, c.warnings].map((text) => (
            <li key={text} className="glass-flat p-6 text-sm leading-relaxed text-[color:var(--soft)]">
              {text}
            </li>
          ))}
        </ul>
        <p className="mt-6">
          <a href={localePath(locale, "/scoreboard")} className={link}>
            {c.scoreboard}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </p>
      </div>
    </section>
  );
}

/** Pages other people wrote about our work, each linked to the original. Facts from their own pages, not recommendations. */
function Others({ locale }: { locale: Locale }) {
  const c = CINEMA[locale].others;
  return (
    <Block label={c.lead}>
      <ul className="max-w-3xl space-y-3">
        {c.items.map((o) => (
          <li key={o.href} className="flex gap-3 text-base leading-relaxed text-[color:var(--soft)]">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-[color:var(--glow)]" />
            <span>
              {o.text}{" "}
              <a href={o.href} aria-label={`${c.open}: ${o.source}`} className="text-[color:var(--glow)] underline underline-offset-2 hover:no-underline">
                {c.open}
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="max-w-3xl text-sm leading-relaxed text-[color:var(--soft)]">{c.note}</p>
    </Block>
  );
}

/** Our own pull request that the maintainers merged: what the test shows, what it does not cover, and where to read the original. */
function Merged({ locale }: { locale: Locale }) {
  const c = CINEMA[locale].merged;
  return (
    <Block label={c.label}>
      <p className="max-w-3xl">{c.text}</p>
      <p className="max-w-3xl text-sm">{c.caveat}</p>
      <p className="flex flex-wrap gap-x-6 gap-y-2">
        <a href={MERGED_PR_URL} className={link}>
          {c.pr}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
        <a href={localePath(locale, MERGED_NOTE_PATH)} className={link}>
          {c.note}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </p>
    </Block>
  );
}

/** How a number comes to be checkable: the points that used to sit in the reliability scene of the homepage. */
function How({ locale }: { locale: Locale }) {
  return (
    <>
      {CINEMA[locale].pillars.map((pillar) => (
        <Block key={pillar.id} label={pillar.title}>
          <ul className="space-y-4">
            {pillar.points.map((p) => (
              <li key={p} className="flex gap-3 text-base leading-relaxed text-[color:var(--soft)]">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-[color:var(--glow)]" />
                {p}
              </li>
            ))}
          </ul>
          {pillar.source ? (
            <p>
              <a href={pillar.source.href} className={link}>
                {pillar.source.label}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </p>
          ) : null}
        </Block>
      ))}
    </>
  );
}

export function ProofPage() {
  const loc: Locale = useLocale().locale === "nl" ? "nl" : "en";
  const c = COPY[loc];
  useMeta(c.metaTitle, c.metaDescription);
  return (
    <CinemaPage image="lens" chip={c.chip} title={c.title} lead={c.lead}>
      <ProofMatrix locale={loc} />
      <Unknowns locale={loc} />
      <Others locale={loc} />
      <Merged locale={loc} />
      <How locale={loc} />
    </CinemaPage>
  );
}
