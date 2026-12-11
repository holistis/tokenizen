import type { ReactNode } from "react";

import { useCheckedBy } from "@/lib/evidence";

/** What the live count says in one language. The split is optional: the homepage shows the number and its label, the work page also shows the two groups. */
export type CheckedByCopy = {
  numberLabel: string;
  unavailable: string;
  ranOrFound?: (n: number) => string;
  confirmedOrUse?: (n: number) => string;
};

export function Bullet({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3 text-base leading-relaxed text-[color:var(--soft)]">
      <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-[color:var(--glow)]" />
      <span>{children}</span>
    </li>
  );
}

/**
 * The live count of engineers who checked our work, read in the visitor's browser from the file that also fills our GitHub profile (see
 * lib/evidence.ts). It carries data-capture-skip: the number changes when someone is added, so the saved page text leaves it out. While the
 * file loads it shows dots, and when the file cannot be read it shows no number at all, never an old one.
 */
export function CheckedByCount({ c, size = "large" }: { c: CheckedByCopy; size?: "large" | "medium" }) {
  const state = useCheckedBy();
  const numberSize = size === "large" ? "text-6xl md:text-8xl" : "text-5xl md:text-6xl";
  const loadingHeight = size === "large" ? "min-h-28" : "min-h-20";
  if (state.status === "loading") {
    return (
      <div data-capture-skip aria-busy="true" className={loadingHeight}>
        <p className={`font-display ${numberSize} leading-none text-[color:var(--soft)]`} aria-hidden="true">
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
        <span className={`font-display ${numberSize} leading-none text-[color:var(--glow)]`}>{count}</span>
        <span className="text-lg leading-snug text-white/90">{c.numberLabel}</span>
      </p>
      {c.ranOrFound && c.confirmedOrUse && ranOrFound !== null && confirmedOrUse !== null ? (
        <ul className="mt-5 space-y-2">
          <Bullet>{c.ranOrFound(ranOrFound)}</Bullet>
          <Bullet>{c.confirmedOrUse(confirmedOrUse)}</Bullet>
        </ul>
      ) : null}
    </div>
  );
}
