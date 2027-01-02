import { useState } from "react";

import { FindingCoin, MoreFindingsCoin } from "@/components/ui/finding-coin";
import type { Locale } from "@/data/home-copy";
import { VERIFIED_FINDS, VERIFIED_FINDS_COPY, type VerifiedFinding } from "@/data/verified-finds";

/** The row shows the ten newest findings and never grows past that. Whatever is older, and whatever comes next, sits behind the last coin: the full list on GitHub. */
export const MAX_REGULAR_COINS = 10;

/**
 * The coins themselves: the most recent finding larger on top, then the ten newest in a row, then one coin that leads to the full list.
 * On a phone or tablet the stylesheet shows each coin as a card with its facts in sight. With `phoneLimit` only that many of the row are
 * shown there until the visitor asks for the rest.
 */
export function FindingCoins({ locale, phoneLimit }: { locale: Locale; phoneLimit?: number }) {
  const c = VERIFIED_FINDS_COPY[locale];
  const [showAll, setShowAll] = useState(false);
  const featured = VERIFIED_FINDS.find((finding) => finding.featured);
  const rest = [...VERIFIED_FINDS.filter((finding) => !finding.featured)].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const row = rest.slice(0, MAX_REGULAR_COINS);
  const folded = phoneLimit === undefined ? 0 : Math.max(0, row.length - phoneLimit);
  const linkLabel = (finding: VerifiedFinding) => (finding.href.includes("/security/advisories/") ? c.advisoryLabel : c.linkLabel);
  return (
    <>
      {featured ? (
        <div className="coin-wall mt-4 flex justify-center">
          <FindingCoin finding={featured} locale={locale} linkLabel={linkLabel(featured)} flipHint={c.flipHint} featuredLabel={c.featuredLabel} />
        </div>
      ) : null}
      <div className="coin-wall mt-4 flex flex-wrap justify-center gap-8" data-folded={showAll ? undefined : "true"}>
        {row.map((finding, i) => (
          <FindingCoin
            key={finding.id}
            finding={finding}
            locale={locale}
            linkLabel={linkLabel(finding)}
            flipHint={c.flipHint}
            extra={phoneLimit !== undefined && i >= phoneLimit}
          />
        ))}
        <MoreFindingsCoin label={c.viewAllLabel} />
      </div>
      {folded > 0 ? (
        <div className="coin-more mt-3 justify-center">
          <button type="button" className="btn-ghost" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
            {showAll ? c.lessLabel : c.moreLabel.replace("{n}", String(folded))}
          </button>
        </div>
      ) : null}
    </>
  );
}

/** One coin per publicly published, credited finding. See src/data/verified-finds.ts for how a new finding gets added. Used on the security page; the homepage has its own scene around the same coins. */
export function VerifiedFinds({ locale }: { locale: Locale }) {
  const c = VERIFIED_FINDS_COPY[locale];
  return (
    <>
      <p className="max-w-xl">
        {c.intro} <span className="coin-flip-line">{c.flipLine}</span>
      </p>
      <FindingCoins locale={locale} />
    </>
  );
}
