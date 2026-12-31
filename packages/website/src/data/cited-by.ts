// Projects that did something public with our work. Organisations and projects only, each with one public link where a reader can see it.
// These are not partners or customers, and the page says so. Add a row only after opening the link. Every link below was read on 31 December 2026.

export interface CitedRow {
  who: string;
  en: string;
  nl: string;
  href: string;
}

export interface CitedGroup {
  id: string;
  en: string;
  nl: string;
  rows: CitedRow[];
}

const GH = "https://github.com/";

export const CITED_BY: CitedGroup[] = [
  {
    id: "advisories",
    en: "Credited us in a security advisory",
    nl: "Noemden ons in een beveiligingsmelding",
    rows: [
      { who: "Kong", en: "CVE-2026-92440, rated High.", nl: "CVE-2026-92440, ernst High.", href: "https://www.cve.org/CVERecord?id=CVE-2026-92440" },
      { who: "nginx-ui", en: "High advisory: a second login step was missing.", nl: "High: een tweede inlogstap ontbrak.", href: GH + "0xJacky/nginx-ui/security/advisories/GHSA-qpxq-mr8m-wcf2" },
      { who: "PyMC-Marketing", en: "High advisory, and the fix merged with thanks.", nl: "High, en de oplossing overgenomen met dank.", href: GH + "pymc-labs/pymc-marketing/security/advisories/GHSA-72xh-gfpr-v9hx" },
      { who: "Pydantic AI", en: "Low advisory.", nl: "Melding met ernst Low.", href: GH + "pydantic/pydantic-ai/security/advisories/GHSA-gm2p-369w-rcgv" },
      { who: "Langroid", en: "Low advisory, fixed in 0.70.3.", nl: "Melding met ernst Low, opgelost in 0.70.3.", href: GH + "langroid/langroid/security/advisories/GHSA-599m-2rw9-c28w" },
    ],
  },
  {
    id: "merged",
    en: "Merged our work",
    nl: "Namen ons werk over",
    rows: [
      { who: "Puppeteer", en: "Five bug fixes, each with a test.", nl: "Vijf bugfixes, elk met een test.", href: GH + "puppeteer/puppeteer/pulls?q=is%3Apr+is%3Amerged+author%3Aholistis" },
      { who: "x402", en: "A fix for payment responses that lost settings.", nl: "Een fix voor betaalantwoorden die instellingen kwijtraakten.", href: GH + "x402-foundation/x402/pull/3826" },
      { who: "W3C", en: "Three small fixes to a post-quantum specification.", nl: "Drie kleine verbeteringen in een post-quantumspecificatie.", href: GH + "w3c/vc-di-quantum-resistant/pull/54" },
      { who: "Cloud Foundry", en: "A crash fix in the Terraform provider.", nl: "Een crashfix in de Terraform-provider.", href: GH + "cloudfoundry/terraform-provider-cloudfoundry/pull/592" },
      { who: "Windmill", en: "A fix for a filter that reset itself.", nl: "Een fix voor een filter dat zichzelf wiste.", href: GH + "windmill-labs/windmill/pull/9680" },
      { who: "Activepieces", en: "Moved triggers off a retired interface.", nl: "Koppelingen overgezet van een vervallen interface.", href: GH + "activepieces/activepieces/pull/13806" },
      { who: "Open Design", en: "A bug fix, tested by them before merging.", nl: "Een bugfix, door hen getest voor het overnemen.", href: GH + "nexu-io/open-design/pull/5078" },
      { who: "autoharness", en: "Six rules that keep secrets out of logs.", nl: "Zes regels die geheimen uit logs houden.", href: GH + "tigerless-labs/autoharness/pull/278" },
      { who: "Accensa", en: "A fix for a payment answered from an old result.", nl: "Een fix voor een betaling die een oud antwoord kreeg.", href: GH + "accensa/x402-facilitator-stellar/pull/654" },
    ],
  },
  {
    id: "changed",
    en: "Changed something after our report",
    nl: "Pasten iets aan na onze melding",
    rows: [
      { who: "Playwright", en: "Its advice for test pipelines.", nl: "Het advies voor testpijplijnen.", href: GH + "microsoft/playwright/pull/42563" },
      { who: "Better Auth", en: "Built the fix we proposed, with us as co-author.", nl: "Bouwde onze voorgestelde fix, met ons als medeauteur.", href: GH + "better-auth/utils/pull/39#issuecomment-6386081939" },
      { who: "Mastra", en: "Removed an unsafe build workflow.", nl: "Verwijderde een onveilige bouwstap.", href: GH + "mastra-ai/mastra/pull/23366" },
      { who: "MCP Inspector", en: "Confirmed a leak and fixed it.", nl: "Bevestigde een lek en loste het op.", href: GH + "modelcontextprotocol/inspector/pull/3015" },
      { who: "goose", en: "Pinned four build steps to fixed versions.", nl: "Zette vier bouwstappen vast op een versie.", href: GH + "aaif-goose/goose/pull/11989" },
      { who: "nono", en: "Closed a gap in local network rules.", nl: "Dichtte een gat in regels voor het lokale netwerk.", href: GH + "nolabs-ai/nono/pull/2415" },
      { who: "ClawRouter", en: "Spending limits no longer fail open.", nl: "Uitgavenlimieten staan niet meer open bij een fout.", href: GH + "BlockRunAI/ClawRouter/pull/608" },
    ],
  },
  {
    id: "uses",
    en: "Use our work",
    nl: "Gebruiken ons werk",
    rows: [
      { who: "Nirium", en: "Runs our 21 test cases in its build.", nl: "Draait onze 21 testgevallen in de eigen bouwstraat.", href: GH + "nirium-protocol/nirium/pull/398" },
      { who: "Zeus Insurance BOT", en: "Has one of our test cases in its test suite.", nl: "Heeft een van onze testgevallen in de eigen tests.", href: GH + "igor-vii/Zeus-Insurance-BOT/commit/7858b6c32c0530257e0917ba86da7ca34f522525" },
      { who: "BountyForge", en: "Built our method for checking findings into its skill.", nl: "Bouwde onze controlemethode voor bevindingen in.", href: GH + "BountyForge-xyz/Skills/commit/2a6034bb2f15b9a9fd031a5a5d954c7068c4d0ce" },
      { who: "Predge", en: "Based part of a draft on our specification.", nl: "Baseerde een deel van een voorstel op onze specificatie.", href: GH + "predgeAI/erc8004-outcome-validator/blob/b459018f46da9db68b7527f0a7c275c4e5580a63/grounded-feedback/README.md#metered-delivery-measured" },
      { who: "EmbryoSpace", en: "Made a Bitcoin SV version of our delivery claims.", nl: "Maakte een Bitcoin SV-versie van onze leveringsclaims.", href: GH + "EmbryoSpace/bsv-capacity-attest" },
    ],
  },
];
