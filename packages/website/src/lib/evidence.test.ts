// The count on the website comes from the same file as the numbers on our GitHub profile. These tests hold the reader of that file to the rule
// that a number is shown only when it makes sense, and that anything else shows no number at all.
import { describe, expect, it } from "vitest";

import { parseCheckedBy } from "@/lib/evidence";

const good = {
  checkedBy: { count: 74, byKind: { recomputed: 13, "found-bug": 12, reproduced: 9, confirmed: 24, merged: 10, uses: 6 } },
};

describe("parseCheckedBy", () => {
  it("reads the count and the two groups the profile uses", () => {
    expect(parseCheckedBy(good)).toEqual({ count: 74, ranOrFound: 34, confirmedOrUse: 40 });
  });

  it("follows the file: one more person in the file is one more on the page", () => {
    const next = { checkedBy: { count: 75, byKind: { ...good.checkedBy.byKind, uses: 7 } } };
    expect(parseCheckedBy(next)).toEqual({ count: 75, ranOrFound: 34, confirmedOrUse: 41 });
  });

  it("keeps the count but drops the split when the breakdown does not add up", () => {
    const halfway = { checkedBy: { count: 75, byKind: good.checkedBy.byKind } };
    expect(parseCheckedBy(halfway)).toEqual({ count: 75, ranOrFound: null, confirmedOrUse: null });
    const missing = { checkedBy: { count: 74, byKind: { recomputed: 13 } } };
    expect(parseCheckedBy(missing)).toEqual({ count: 74, ranOrFound: null, confirmedOrUse: null });
    expect(parseCheckedBy({ checkedBy: { count: 74 } })).toEqual({ count: 74, ranOrFound: null, confirmedOrUse: null });
  });

  it("shows no number for anything that is not a plain count", () => {
    const bad: unknown[] = [
      null,
      undefined,
      "74",
      74,
      [],
      {},
      { checkedBy: null },
      { checkedBy: [] },
      { checkedBy: {} },
      { checkedBy: { count: "74" } },
      { checkedBy: { count: 74.5 } },
      { checkedBy: { count: -1 } },
      { checkedBy: { count: Number.NaN } },
      { checkedBy: { count: Number.POSITIVE_INFINITY } },
      { checkedBy: { count: 1e9 } },
      { checkedBy: { count: "<img src=x onerror=alert(1)>" } },
      { checkedBy: { count: { valueOf: () => 74 } } },
    ];
    for (const value of bad) expect(parseCheckedBy(value), JSON.stringify(value)).toBeNull();
  });

  it("does not take a breakdown with a bad number, a negative number or a text", () => {
    for (const odd of [-1, 1.5, "13", null, Number.NaN]) {
      const broken = { checkedBy: { count: 74, byKind: { ...good.checkedBy.byKind, recomputed: odd } } };
      expect(parseCheckedBy(broken)).toEqual({ count: 74, ranOrFound: null, confirmedOrUse: null });
    }
  });

  it("is not fooled by a key named after an object prototype", () => {
    const parsed = JSON.parse('{"checkedBy":{"count":3,"__proto__":{"count":99},"byKind":{"__proto__":{"recomputed":1}}}}');
    expect(parseCheckedBy(parsed)).toEqual({ count: 3, ranOrFound: null, confirmedOrUse: null });
  });
});
