import { FindingCoin, MoreFindingsCoin } from "@/components/ui/finding-coin";
import type { Locale } from "@/data/home-copy";
import { VERIFIED_FINDS, VERIFIED_FINDS_COPY } from "@/data/verified-finds";

/** The row shows the ten newest findings and never grows past that. Whatever is older, and whatever comes next, sits behind the last coin: the full list on GitHub. */
export const MAX_REGULAR_COINS = 10;

/** The coins themselves: the most recent finding larger on top, then the ten newest in a row, then one coin that leads to the full list. */
export function FindingCoins({ locale }: { locale: Locale }) {
  const c = VERIFIED_FINDS_COPY[locale];
  const featured = VERIFIED_FINDS.find((finding) => finding.featured);
  const rest = [...VERIFIED_FINDS.filter((finding) => !finding.featured)].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return (
    <>
      {featured ? (
        <div className="mt-4 flex justify-center">
          <FindingCoin finding={featured} linkLabel={c.linkLabel} flipHint={c.flipHint} featuredLabel={c.featuredLabel} />
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap justify-center gap-8">
        {rest.slice(0, MAX_REGULAR_COINS).map((finding) => (
          <FindingCoin key={finding.id} finding={finding} linkLabel={c.linkLabel} flipHint={c.flipHint} />
        ))}
        <MoreFindingsCoin label={c.viewAllLabel} />
      </div>
    </>
  );
}

/** One coin per publicly published, credited security finding. See src/data/verified-finds.ts for how a new finding gets added. Used on the security page; the homepage has its own scene around the same coins. */
export function VerifiedFinds({ locale }: { locale: Locale }) {
  const c = VERIFIED_FINDS_COPY[locale];
  return (
    <>
      <p className="max-w-xl">{c.intro}</p>
      <FindingCoins locale={locale} />
    </>
  );
}
