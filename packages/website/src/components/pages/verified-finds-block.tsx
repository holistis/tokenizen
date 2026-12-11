import { FindingCoin, MoreFindingsCoin } from "@/components/ui/finding-coin";
import type { Locale } from "@/data/home-copy";
import { VERIFIED_FINDS, VERIFIED_FINDS_COPY } from "@/data/verified-finds";

/** The row never grows past this. Past it, the oldest findings fold into one "view all on GitHub" coin instead of a longer and longer row. */
const MAX_REGULAR_COINS = 10;

/** One coin per publicly published, credited security finding. See src/data/verified-finds.ts for how a new finding gets added. Lives on the security page. */
export function VerifiedFinds({ locale }: { locale: Locale }) {
  const c = VERIFIED_FINDS_COPY[locale];
  const featured = VERIFIED_FINDS.find((finding) => finding.featured);
  const rest = [...VERIFIED_FINDS.filter((finding) => !finding.featured)].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const overflow = rest.length > MAX_REGULAR_COINS;
  const shown = overflow ? rest.slice(0, MAX_REGULAR_COINS - 1) : rest;
  return (
    <>
      <p className="max-w-xl">{c.intro}</p>
      {featured ? (
        <div className="mt-4 flex justify-center">
          <FindingCoin finding={featured} linkLabel={c.linkLabel} flipHint={c.flipHint} featuredLabel={c.featuredLabel} />
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap justify-center gap-8">
        {shown.map((finding) => (
          <FindingCoin key={finding.id} finding={finding} linkLabel={c.linkLabel} flipHint={c.flipHint} />
        ))}
        {overflow ? <MoreFindingsCoin label={c.viewAllLabel} /> : null}
      </div>
    </>
  );
}
