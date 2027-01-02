import { useEffect, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, Github } from "lucide-react";

import { Tilt } from "@/components/home/cinema";
import type { Locale } from "@/data/home-copy";
import type { VerifiedFinding } from "@/data/verified-finds";

/** Where the stylesheet (index.css, .coin-wall) shows the coins as cards with everything in sight. Keep the two the same. */
export const CARD_LAYOUT = "(max-width: 767px), (pointer: coarse)";

/** False in the static page and on a desktop; true once the browser shows the cards, which have nothing to turn. */
function useCardLayout(): boolean {
  const [cards, setCards] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(CARD_LAYOUT);
    const update = () => setCards(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  return cards;
}

/**
 * One Verified Find coin: tilts toward the pointer (reuses Tilt from cinema.tsx, the same mechanic as the homepage offer tiles), and flips on
 * click or Enter/Space to show the facts on the back. Every coin in the row shares the same front styling, regardless of tier, so the wall
 * reads as one equal set of confirmed findings rather than a ranking; `finding.tier` only ever shows up in the facts on the back. A coin
 * marked `featured` renders larger with its own finish, and `featuredLabel` names why it stands apart (e.g. "Most recent") rather than
 * implying the rest are worth less.
 */
export function FindingCoin({
  finding,
  locale,
  linkLabel,
  flipHint,
  featuredLabel,
  extra,
}: {
  finding: VerifiedFinding;
  locale: Locale;
  linkLabel: string;
  flipHint: string;
  featuredLabel?: string;
  /** Folded away on a phone until the visitor asks for more. */
  extra?: boolean;
}) {
  const [flipped, setFlipped] = useState(false);
  const cards = useCardLayout();

  function toggle() {
    setFlipped((v) => !v);
  }
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    // Enter on the proof link inside the coin opens the link; it does not turn the coin.
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  }

  return (
    <Tilt className="coin-tilt" data-featured={finding.featured ? "true" : undefined} data-extra={extra ? "true" : undefined}>
      <div
        className="coin"
        data-tier={finding.tier}
        data-featured={finding.featured ? "true" : undefined}
        data-flipped={!cards && flipped}
        {...(cards
          ? {}
          : { role: "button", tabIndex: 0, "aria-pressed": flipped, "aria-label": `${finding.project}. ${flipHint}`, onClick: toggle, onKeyDown })}
      >
        <div className="coin-inner">
          <div className="coin-face coin-face--front">
            <span aria-hidden="true" className="coin-shine" />
            {finding.featured && featuredLabel ? <span className="coin-featured-label">{featuredLabel}</span> : null}
            <span className="coin-project-name font-display">{finding.project}</span>
          </div>
          <div className="coin-face coin-face--back">
            {finding.facts[locale].map((fact) => (
              <span key={fact}>{fact}</span>
            ))}
            <a
              href={finding.href}
              target="_blank"
              rel="noreferrer noopener"
              onClick={(e) => e.stopPropagation()}
              className="mt-1 inline-flex items-center gap-1"
            >
              {linkLabel}
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </Tilt>
  );
}

/**
 * The row never grows past 10 regular coins (see VerifiedFinds): once there are more
 * confirmed findings than that, the oldest ones fold into this one coin instead of a longer
 * and longer row. Same gold material and shape as a regular coin, no flip, links straight to
 * the full, growing list on the profile.
 */
export function MoreFindingsCoin({ label }: { label: string }) {
  return (
    <Tilt className="coin-tilt">
      <a href="https://github.com/holistis" target="_blank" rel="noreferrer noopener" className="coin" aria-label={label}>
        <div className="coin-face coin-face--front">
          <span aria-hidden="true" className="coin-shine" />
          <Github className="size-6" aria-hidden="true" />
          <span className="coin-project-name font-display">{label}</span>
        </div>
      </a>
    </Tilt>
  );
}
