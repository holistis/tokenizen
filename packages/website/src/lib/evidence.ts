// How many other engineers have checked our work is written in one place: data/evidence.json in github.com/holistis/holistis, the file that
// also fills the numbers on our GitHub profile. This module reads that file in the visitor's browser, so the website and the profile show the
// same count and neither one is typed in by hand. It trusts nothing in the file: a number is shown only when it passes the checks below, and
// when the file cannot be read or does not make sense the page shows no number at all, never an old one.
import { useEffect, useState } from "react";

export const EVIDENCE_URL = "https://raw.githubusercontent.com/holistis/holistis/main/data/evidence.json";
export const PROFILE_URL = "https://github.com/holistis";
export const CHECKED_LIST_URL = "https://github.com/holistis/holistis/blob/main/checked-by-others.md";

const MAX_COUNT = 100000;
const MAX_FILE_CHARS = 2000000;
const TIMEOUT_MS = 8000;

// The six things the profile counts a person for. The first three are people who recomputed, reran or found a bug in our work; the last three
// are people who confirmed a problem we reported, merged a fix of ours or use our work. The profile groups them the same way.
const RAN_OR_FOUND = ["recomputed", "found-bug", "reproduced"] as const;
const CONFIRMED_OR_USE = ["confirmed", "merged", "uses"] as const;

export type CheckedBy = {
  count: number;
  /** People who recomputed, reran or found a bug in our work. Null when the file's breakdown does not add up to the count. */
  ranOrFound: number | null;
  /** People who confirmed a problem we reported, merged a fix of ours or use our work. Null when the breakdown does not add up. */
  confirmedOrUse: number | null;
};

const isCount = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= MAX_COUNT;
const isPlainObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The count from a parsed evidence file, or null when the file is not what we expect. Pure: no network. */
export function parseCheckedBy(json: unknown): CheckedBy | null {
  if (!isPlainObject(json)) return null;
  const checkedBy = json.checkedBy;
  if (!isPlainObject(checkedBy) || !isCount(checkedBy.count)) return null;
  const count = checkedBy.count;
  let ranOrFound: number | null = null;
  let confirmedOrUse: number | null = null;
  const kinds = checkedBy.byKind;
  if (isPlainObject(kinds)) {
    const all = [...RAN_OR_FOUND, ...CONFIRMED_OR_USE];
    if (all.every((name) => isCount(kinds[name]))) {
      const sum = (names: readonly string[]) => names.reduce((total, name) => total + (kinds[name] as number), 0);
      // A breakdown that does not add up to the count is a file caught halfway through an update. Show the count, not the split.
      if (sum(all) === count) {
        ranOrFound = sum(RAN_OR_FOUND);
        confirmedOrUse = sum(CONFIRMED_OR_USE);
      }
    }
  }
  return { count, ranOrFound, confirmedOrUse };
}

export type CheckedByState = { status: "loading" } | { status: "ready"; data: CheckedBy } | { status: "unavailable" };

/** Reads the live count once when the page opens. Public file, no cookies, no referrer, a short timeout. */
export function useCheckedBy(url: string = EVIDENCE_URL): CheckedByState {
  const [state, setState] = useState<CheckedByState>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    fetch(url, { signal: controller.signal, credentials: "omit", referrerPolicy: "no-referrer" })
      .then((response) => {
        if (!response.ok) throw new Error(`status ${response.status}`);
        return response.text();
      })
      .then((text) => {
        if (text.length > MAX_FILE_CHARS) throw new Error("file too large");
        const data = parseCheckedBy(JSON.parse(text));
        if (alive) setState(data ? { status: "ready", data } : { status: "unavailable" });
      })
      .catch(() => {
        if (alive) setState({ status: "unavailable" });
      })
      .finally(() => clearTimeout(timer));
    return () => {
      alive = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [url]);
  return state;
}
