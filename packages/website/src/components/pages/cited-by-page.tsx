import { ArrowUpRight } from "lucide-react";

import { CinemaPage } from "@/components/home/cinema";
import { useMeta } from "@/components/pages/legal-page";
import { CheckedByCount } from "@/components/proof/checked-by-count";
import { CITED_BY } from "@/data/cited-by";
import type { Locale } from "@/data/home-copy";
import { useLocale } from "@/i18n/context";
import { CHECKED_LIST_URL } from "@/lib/evidence";

// Who has done something public with our work. The word "partner" is not used on purpose: none of these projects agreed to anything with us.

const COPY = {
  en: {
    chip: "evidence",
    title: "Who has credited our work",
    lead: "Each of these projects did something public with our work. They are not our partners or customers. Open a link and see for yourself.",
    metaTitle: "Who has credited our work | tokenizen",
    metaDescription: "Projects that credited, merged, fixed or use our work, each with a public link where you can check it.",
    numberLabel: "engineers and teams in total have checked, rerun or accepted our work.",
    unavailable: "The live count could not be loaded just now.",
    all: "See every name, with proof",
  },
  nl: {
    chip: "bewijs",
    title: "Wie ons werk noemt",
    lead: "Elk van deze projecten deed openbaar iets met ons werk. Het zijn geen partners of klanten. Open een link en kijk zelf.",
    metaTitle: "Wie ons werk noemt | tokenizen",
    metaDescription: "Projecten die ons werk noemden, overnamen, oplosten of gebruiken, elk met een openbare link om het na te gaan.",
    numberLabel: "engineers en teams in totaal hebben ons werk nagekeken, opnieuw gedraaid of geaccepteerd.",
    unavailable: "Het actuele aantal kon nu niet geladen worden.",
    all: "Elke naam, met bewijs",
  },
};

export function CitedByPage() {
  const loc: Locale = useLocale().locale === "nl" ? "nl" : "en";
  const c = COPY[loc];
  useMeta(c.metaTitle, c.metaDescription);
  return (
    <CinemaPage image="lens" chip={c.chip} title={c.title} lead={c.lead}>
      {CITED_BY.map((group) => (
        <section key={group.id} className="mt-12 first:mt-0">
          <h2 className="font-display text-2xl leading-snug text-white">{group[loc]}</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.rows.map((row) => (
              <li key={row.who}>
                <a
                  href={row.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="block h-full rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-[color:var(--glow)]"
                >
                  <span className="flex items-center justify-between gap-2 text-lg text-white">
                    {row.who}
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-[color:var(--glow)]" />
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-[color:var(--soft)]">{row[loc]}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className="mt-14">
        <CheckedByCount c={c} size="medium" />
        <p className="mt-4">
          <a href={CHECKED_LIST_URL} target="_blank" rel="noreferrer noopener" className="text-sm text-[color:var(--glow)] underline underline-offset-4">
            {c.all}
          </a>
        </p>
      </div>
    </CinemaPage>
  );
}
