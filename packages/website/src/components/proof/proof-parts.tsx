import { ArrowUpRight, Clock, Flag, Link2, Ruler, UserCheck } from "lucide-react";

import { formatMeasured, PROOF_COPY, proofAge, type CheckedBy, type ProofLocale, type ProofRow } from "@/data/proof-matrix";
import { localePath } from "@/lib/locale-paths";

// The pieces of one proof row, used twice: as the cells of the table on the proof page and as the cards of the three numbers on the homepage.
// They are written once so a number, its date and its "due for a new measurement" flag can never read differently in the two places.

const CHECKED_BY_ICON: Record<CheckedBy, typeof Ruler> = { own: Ruler, outside: UserCheck, chain: Link2, limit: Flag };

/** The number itself: the digits large, the words in it (audits, of, van, payment) small. */
export function ProofFigure({ text }: { text: string }) {
  return (
    <span className="proof-figure">
      {text.split(/(\d+)/).map((part, i) =>
        part && !/^\d+$/.test(part) ? (
          <span key={i} className="proof-unit">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </span>
  );
}

/** Who looked at the number, and the small flags that say what kind of test it was. */
export function ProofBy({ row, locale }: { row: ProofRow; locale: ProofLocale }) {
  const c = PROOF_COPY[locale];
  const Icon = CHECKED_BY_ICON[row.checkedBy];
  return (
    <>
      <span className="proof-chip" data-by={row.checkedBy}>
        <Icon aria-hidden="true" />
        {c.chips[row.checkedBy]}
      </span>
      {row.caveats.map((caveat) => (
        <span key={caveat} className="proof-flag">
          {c.chips[caveat]}
        </span>
      ))}
    </>
  );
}

/**
 * The date of the measurement, how many days ago that was, and the line that says the number is due for a new measurement. The days and the line carry
 * data-capture-skip because they change every day, so the saved page text (share-bodies.json) keeps only the date.
 */
export function ProofWhen({ row, locale, now }: { row: ProofRow; locale: ProofLocale; now: Date }) {
  const c = PROOF_COPY[locale];
  const age = proofAge(row, now);
  return (
    <>
      <time dateTime={row.measuredAt}>
        <span className="proof-measured-word">{c.measured} </span>
        <span className="proof-date">{formatMeasured(row.measuredAt, locale)}</span>
      </time>
      <span className="proof-ago" data-capture-skip>
        ({c.ago(age.days)})
      </span>
      {age.stale ? (
        <span className="proof-stale" data-capture-skip>
          <Clock aria-hidden="true" />
          {c.stale(row.staleAfterDays)}
        </span>
      ) : null}
    </>
  );
}

/** The link that lets a reader run the number again. */
export function ProofCheckLink({ row, locale }: { row: ProofRow; locale: ProofLocale }) {
  const c = PROOF_COPY[locale];
  return (
    <a href={row.checkUrl.startsWith("/") ? localePath(locale, row.checkUrl) : row.checkUrl} className="proof-link">
      {c.check.slice(0, c.check.lastIndexOf(" ") + 1)}
      <span className="whitespace-nowrap">
        {c.check.slice(c.check.lastIndexOf(" ") + 1)}
        <ArrowUpRight aria-hidden="true" />
      </span>
    </a>
  );
}
