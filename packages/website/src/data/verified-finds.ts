import type { Locale } from "./home-copy";

/**
 * Tiers for a Verified Find. Bronze: a merged pull request, no security angle. Silver: a published security advisory, no CVE assigned.
 * Gold: a CVE assigned, or the project is widely known. Platinum: credited by a top-tier security research firm (for example Trail of Bits).
 * The tier is kept for the record and shows up in the facts on the back; it no longer changes the coin's front color, so the wall reads as
 * one equal set of confirmed findings rather than a ranking. At most one finding should be `featured`, shown larger above the row.
 */
export type FindingTier = "bronze" | "silver" | "gold" | "platinum";

export interface VerifiedFinding {
  id: string;
  tier: FindingTier;
  /** Shown larger, above the row, instead of inside the equal grid. At most one finding should set this. */
  featured?: boolean;
  /** Short name on the coin face. */
  project: string;
  /** ISO date (merge/publish date). Drives the "most recent" featured pick and the max-10 cutoff in the row, newest first. */
  date: string;
  /** Hard facts shown on the back, in order, short enough to fit the round coin. Keep these verified and dated; never list a finding that
   * is not yet publicly confirmed, and no counts that go stale (stars). */
  facts: Record<Locale, string[]>;
  href: string;
}

export const VERIFIED_FINDS: VerifiedFinding[] = [
  {
    id: "pydantic-ai-2026-11-25",
    tier: "silver",
    featured: true,
    project: "pydantic-ai",
    date: "2026-11-25",
    facts: { en: ["GHSA-gm2p-369w-rcgv", "Severity Low, CVSS 2.7", "No CVE assigned", "Published 25 November 2026"], nl: ["GHSA-gm2p-369w-rcgv", "Ernst laag, CVSS 2,7", "Geen CVE toegekend", "Gepubliceerd 25 november 2026"] },
    href: "https://github.com/pydantic/pydantic-ai/security/advisories/GHSA-gm2p-369w-rcgv",
  },
  {
    id: "puppeteer-2026-11-13",
    tier: "gold",
    project: "Puppeteer",
    date: "2026-11-25",
    facts: { en: ["5 bugs fixed: cookies, selectors, abort signals, profile folder", "5 pull requests merged", "Latest 25 November 2026"], nl: ["5 fouten hersteld: cookies, selectors, stopsignalen, profielmap", "5 pull requests samengevoegd", "Laatste 25 november 2026"] },
    href: "https://github.com/puppeteer/puppeteer/pulls?q=is%3Apr+author%3Aholistis+is%3Amerged",
  },
  {
    id: "playwright-2026",
    tier: "gold",
    project: "Playwright",
    date: "2026-09-04",
    facts: { en: ["Gap in the CI guide, issue 42533", "Fixed the next day, pull request 42563", "A Microsoft project"], nl: ["Gat in de CI-uitleg, issue 42533", "Volgende dag hersteld, pull request 42563", "Een project van Microsoft"] },
    href: "https://github.com/microsoft/playwright/pull/42563",
  },
  {
    id: "autoharness-2026-10-28",
    tier: "silver",
    project: "autoharness",
    date: "2026-10-28",
    facts: { en: ["Keys not hidden, issue 277", "Our fix merged, pull request 278", "28 October 2026"], nl: ["Sleutels niet verborgen, issue 277", "Onze fix samengevoegd, pull request 278", "28 oktober 2026"] },
    href: "https://github.com/tigerless-labs/autoharness/pull/278",
  },
  {
    id: "mcp-inspector-2026-11-18",
    tier: "silver",
    project: "MCP Inspector",
    date: "2026-11-18",
    facts: { en: ["Control characters hit the terminal, issue 2984", "Fixed by the maintainer, pull request 3015", "4 days after the report"], nl: ["Stuurtekens in de terminal, issue 2984", "Hersteld door de beheerder, pull request 3015", "4 dagen na de melding"] },
    href: "https://github.com/modelcontextprotocol/inspector/issues/2984",
  },
  {
    id: "nirium-2026",
    tier: "silver",
    project: "Nirium",
    date: "2026-11-19",
    facts: { en: ["Unsigned receipt counted as verified", "Our 21 tests run in their CI", "Pull requests 396, 398, 399"], nl: ["Ongetekende bon telde als gecontroleerd", "Onze 21 tests draaien in hun CI", "Pull requests 396, 398, 399"] },
    href: "https://github.com/nirium-protocol/nirium/pull/396",
  },
  {
    id: "x402-core-2026",
    tier: "silver",
    project: "x402 protocol",
    date: "2026-10-22",
    facts: { en: ["A 402 reply overwrote a route's extensions", "Fixed in the core library", "Pull request 3826"], nl: ["Een 402-antwoord overschreef extensies", "Hersteld in de kern", "Pull request 3826"] },
    href: "https://github.com/x402-foundation/x402/pull/3826",
  },
  {
    id: "nginx-ui-2026-10-22",
    tier: "silver",
    project: "nginx-ui",
    date: "2026-10-22",
    facts: { en: ["GHSA-qpxq-mr8m-wcf2", "Severity High, fixed in 2.9.0", "Published 22 October 2026"], nl: ["GHSA-qpxq-mr8m-wcf2", "Ernst hoog, hersteld in 2.9.0", "Gepubliceerd 22 oktober 2026"] },
    href: "https://github.com/0xJacky/nginx-ui/security/advisories/GHSA-qpxq-mr8m-wcf2",
  },
  {
    id: "pymc-marketing-2026-09-10",
    tier: "silver",
    project: "pymc-marketing",
    date: "2026-09-10",
    facts: { en: ["GHSA-72xh-gfpr-v9hx", "Severity High", "Published 10 September 2026"], nl: ["GHSA-72xh-gfpr-v9hx", "Ernst hoog", "Gepubliceerd 10 september 2026"] },
    href: "https://github.com/pymc-labs/pymc-marketing/security/advisories/GHSA-72xh-gfpr-v9hx",
  },
  {
    id: "langroid-2026-11-21",
    tier: "silver",
    project: "langroid",
    date: "2026-11-21",
    facts: { en: ["GHSA-599m-2rw9-c28w", "Severity Low, fixed in 0.70.3", "Published 21 November 2026"], nl: ["GHSA-599m-2rw9-c28w", "Ernst laag, hersteld in 0.70.3", "Gepubliceerd 21 november 2026"] },
    href: "https://github.com/langroid/langroid/security/advisories/GHSA-599m-2rw9-c28w",
  },
  {
    id: "shell-mcp-2026-09-18",
    tier: "silver",
    project: "shell-mcp",
    date: "2026-09-18",
    facts: { en: ["find -exec and -delete passed the allowlist", "Fixed, pull request 1", "18 September 2026"], nl: ["find -exec en -delete glipten door de toelatingslijst", "Hersteld, pull request 1", "18 september 2026"] },
    href: "https://github.com/devrelopers/shell-mcp/pull/1",
  },
];

export const VERIFIED_FINDS_COPY: Record<
  Locale,
  { eyebrow: string; heading: string; intro: string; flipLine: string; linkLabel: string; advisoryLabel: string; flipHint: string; featuredLabel: string; viewAllLabel: string; moreLabel: string; lessLabel: string }
> = {
  en: {
    eyebrow: "Verified Finds",
    heading: "Confirmed, not just claimed.",
    intro: "These are things we found that the project confirmed or fixed. Some are security holes, others ordinary bugs.",
    flipLine: "Click a coin to see the record behind it.",
    linkLabel: "See the evidence",
    advisoryLabel: "Open the security advisory",
    flipHint: "Click to flip",
    featuredLabel: "Most recent",
    viewAllLabel: "View all on GitHub",
    moreLabel: "Show {n} more",
    lessLabel: "Show fewer",
  },
  nl: {
    eyebrow: "Bevestigde vondsten",
    heading: "Bevestigd, niet alleen beweerd.",
    intro: "Dit zijn dingen die wij vonden en die het project heeft bevestigd of gerepareerd. Sommige zijn beveiligingslekken, andere gewone fouten.",
    flipLine: "Klik op een munt voor het bewijs erachter.",
    linkLabel: "Bekijk het bewijs",
    advisoryLabel: "Open het beveiligingsadvies",
    flipHint: "Klik om om te draaien",
    featuredLabel: "Meest recent",
    viewAllLabel: "Bekijk alles op GitHub",
    moreLabel: "Toon er nog {n}",
    lessLabel: "Toon minder",
  },
};

