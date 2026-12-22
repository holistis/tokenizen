// blog-posts.ts — the posts of the blog, as data.
//
// The older notes are one component each, with the text inside it. That works
// for five pieces and gets expensive after that: every new post would mean a new
// component, a new route line and a hand-written page shell. A post here is one
// entry in BLOG_POSTS. The route, the index card, the page shell and the tests
// that guard the links all come from the entry.
//
// To add a post: append an entry, add its URL to public/sitemap.xml and a line to
// public/llms.txt (blog-posts.test.ts fails until both exist), run the tests.
//
// House rules for the text, enforced by the tests: no long dashes, no markdown
// emphasis stars, and every link is https. The copy is English because it is
// written for engineers who build against specifications that are in English.

export interface FactItem {
  /** The number or short phrase that carries the fact. Kept short on purpose. */
  value: string;
  /** One sentence that says exactly what the value counts, and no more. */
  label: string;
  /** Where a stranger can check it. */
  href: string;
  hrefLabel: string;
}

/** One cell of a comparison matrix. The tone is also written out in words for readers who do not see colour. */
export interface MatrixCell {
  text: string;
  tone: "yes" | "partial" | "no";
}

export interface MatrixRow {
  label: string;
  /** Where a stranger can check what the row says. */
  href: string;
  cells: MatrixCell[];
}

export type PostBlock =
  | { type: "md"; text: string }
  | { type: "video"; src: string; poster: string; caption: string; transcript: string[] }
  | { type: "image"; src: string; alt: string; caption?: string; width: number; height: number }
  | { type: "facts"; heading: string; intro: string; items: FactItem[] }
  | { type: "matrix"; heading: string; intro: string; columns: string[]; rows: MatrixRow[]; note: string }
  | { type: "mission" }
  | { type: "cta"; heading: string; text: string; links: Array<{ label: string; href: string }> };

/**
 * A blog is a decision, not a default. Only a piece the owner has called a blog gets kind "blog"; everything
 * else is a note, and the default for new work is "note". Changing a post to "blog" is done when the owner
 * says "make this a blog", never on our own initiative.
 */
export type PostKind = "blog" | "note";

export interface BlogPost {
  /** The part after /notes/ . Lowercase words and dashes. */
  slug: string;
  /** ISO date. The index sorts on it. */
  date: string;
  title: string;
  /** One or two sentences under the title and on the index card. */
  dek: string;
  /** For the search result and the share card. Under 160 characters. */
  description: string;
  tags: string[];
  readMinutes: number;
  /** Shown first on the index, whatever its date. For the post a newcomer should read first. */
  pinned?: boolean;
  /** Which index lists it: /blog for "blog", /notes for "note". */
  kind: PostKind;
  blocks: PostBlock[];
}

export const MISSION = {
  eyebrow: "Our mission",
  headline: "Every payment between AI agents should be something anyone can check.",
  text: "We build the checks in the open, with the engineers who use them. A check that only we can run proves nothing to anyone else.",
  promises: [
    { name: "Open", text: "Every tool is open source and free to run." },
    { name: "Checkable", text: "Every claim on this site links to the command or the transaction behind it." },
    { name: "Honest", text: "We publish the limits first, and we correct ourselves in public." },
  ],
} as const;

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "check-pay-prove",
    date: "2026-10-23",
    title: "Check. Pay. Prove.",
    dek: "One real AI-agent payment on Base mainnet, start to finish. Every step is open to check, and every tool is free to run on your own machine.",
    description:
      "One real AI-agent payment on Base mainnet: check the tool, pay through x402, prove it from the chain. Open tools, real transactions, the commands to repeat it.",
    tags: ["Tools", "Measurements"],
    readMinutes: 4,
    pinned: true,
    kind: "blog",
    blocks: [
      {
        type: "md",
        text: `AI agents are starting to spend money. They call tools, pay for answers and rate what they got. Almost nothing checks any of it. A tool can describe itself however it likes, a seller can say it delivered, and a rating can point at nothing.

We built the checks. Then we ran them on one real deal: look at the tool, pay, and prove the payment afterwards. The video is the whole run. Below it is every command and every transaction, so you can repeat it and disagree with us on the facts.`,
      },
      {
        type: "video",
        src: "/media/check-pay-prove.mp4",
        poster: "/media/check-pay-prove-poster.jpg",
        caption: "One real deal, start to finish. 30 seconds, real transactions on Base mainnet.",
        transcript: [
          "One real deal, start to finish.",
          "First, check. Before your agent uses a tool, our free scanner shows what it can do.",
          "And whether it states its own limits.",
          "Then pay. The buyer sends five cents in USDC to the seller, through x402, on Base.",
          "Then prove. The buyer writes the rating itself, with the payment as its reference. Anyone can check it.",
          "Grounded. This was our own test, and you can verify every step yourself.",
        ],
      },
      {
        type: "md",
        text: `## 1. Check, before the agent pays

\`muraqib-agent-watch\` starts an MCP server, reads the tools it lists and flags every tool that touches money, files or credentials without stating a safeguard. In the run it looked at our own capacity-attest server and found three tools, each stating its own safeguard. That is a first look at what a tool says about itself. It does not prove the safeguard holds, and it starts the server you point it at, so run it on your own machine.

\`\`\`
npx muraqib-agent-watch npx -y capacity-attest
\`\`\`

## 2. Pay, with a real transaction

A buyer agent sent 0.05 USDC to a seller through x402 on Base mainnet: [transaction 0x7160db5e...e7eb](https://basescan.org/tx/0x7160db5eceb012012d75ef0331f14ca164050c246f879b94e3dbff235e91e7eb), block 52,989,993. The seller is registered as ERC-8004 agent 1085288 from the address that got paid, so the payment address and the agent are the same party. The whole deal cost about three cents in gas.

## 3. Prove it from the chain

Three blocks later the buyer wrote its own rating of the seller into the ERC-8004 reputation registry: [transaction 0xa661b2ff...3936](https://basescan.org/tx/0xa661b2ffd344926ddd5e31dc0c481212ba2d973fdb0c08a461d4c903f15d3936), block 52,989,996. The rating carries the payment's transaction hash as its reference. The same hash sits in two places, so the rating is tied to a payment that really happened.

Eight checks read it back from the chain. The video shows four: the rater is the payer, the paid address is the agent's bound wallet, the rater is not the agent's owner, and the payment came before the rating. All eight passed. We wrote those checks ourselves, so we also asked someone else to look. [AgenticFinanceGraph re-checked the run through a public node](https://github.com/erc-8004/erc-8004-contracts/issues/99#issuecomment-6372783904), Base's public endpoint, which they do not run, and confirmed the four facts listed above.`,
      },
      {
        type: "facts",
        heading: "What we have shipped so far",
        intro: "Six numbers, each one with the place where you can check it.",
        items: [
          {
            value: "20 to 4",
            label:
              "Fake secret keys that still leaked in 68 test cases of an open-source AI coding tool with more than 10,000 stars: 20 before and 4 after our pull request (merged). The test covers only the function that hides keys. Still leaking: a bare 40-character AWS key and a password in plain words.",
            href: "https://github.com/tigerless-labs/autoharness/pull/278",
            hrefLabel: "Our pull request",
          },
          {
            value: "0 of 600",
            label:
              "Live x402 services that signed a receipt in our sample of an index of 20,462 resources, when we measured on 15 October.",
            href: "/notes/zero-of-600-x402-services-sign-a-receipt",
            hrefLabel: "The measurement",
          },
          {
            value: "8 of 8",
            label: "Checks passed on a real payment on Base mainnet. A third party re-checked four of them through Base's public endpoint.",
            href: "https://github.com/erc-8004/erc-8004-contracts/issues/99#issuecomment-6372783904",
            hrefLabel: "The re-check",
          },
          {
            value: "A, 4.2 of 5",
            label: "Glama's rating for how well agent-receipt-verify describes its tools to an AI agent.",
            href: "https://glama.ai/mcp/servers/holistis/agent-receipt-verify",
            hrefLabel: "The listing",
          },
          {
            value: "3 tools",
            label: "Open source and on npm: muraqib-agent-watch, agent-receipt-verify and capacity-attest.",
            href: "https://github.com/holistis",
            hrefLabel: "The repositories",
          },
          {
            value: "#3830",
            label:
              "Our pull request on the x402 offer-and-receipt extension is named in the draft x402 specification text (draft pull request 3776, still open).",
            href: "https://github.com/x402-foundation/x402/pull/3776",
            hrefLabel: "The draft",
          },
        ],
      },
      {
        type: "md",
        text: `## What we do not claim

- Buyer and seller in this run were both ours. It tests the mechanism. It is not evidence of adoption.
- There is no paying customer yet. This is the first public run, and we are looking for the first engineers who repeat it on their own servers and endpoints.
- \`muraqib-agent-watch\` reads what a tool says about itself. It does not prove the safeguard holds.
- Passing checks say the shape of a payment and its receipt is right. They do not say the seller is honest.
- None of this is an audit, an approval or a certification.

## Run it yourself

No account and no API key. Each command is the tool as published on npm.

\`\`\`
npx muraqib-agent-watch <command that starts your MCP server>
npx -y agent-receipt-verify <URL of an x402 endpoint>
npx -y agent-receipt-verify attempt-identity
\`\`\`

The first looks at your tools before an agent trusts them. The second checks an x402 endpoint before an agent pays it. The third runs 19 test vectors for the x402 attempt-identity rule. If one of them says something wrong about your server or your endpoint, open an issue. We fix it in public, and we say so.

## Why we are doing this

Money is starting to move between machines. The people who build those machines should not have to take anyone's word for it, ours included.`,
      },
      { type: "mission" },
      {
        type: "cta",
        heading: "Try it on your own server",
        text: "The fastest way to help is to point a tool at your own server or endpoint and tell us what it got wrong.",
        links: [
          { label: "muraqib-agent-watch", href: "https://github.com/holistis/muraqib-agent-watch" },
          { label: "agent-receipt-verify", href: "https://github.com/holistis/agent-receipt-verify" },
          { label: "capacity-attest", href: "https://github.com/holistis/tokenizen/tree/main/packages/capacity-attest" },
          { label: "Open an issue", href: "https://github.com/holistis/agent-receipt-verify/issues" },
        ],
      },
    ],
  },
  {
    slug: "free-tools-same-contests",
    kind: "note",
    date: "2026-10-25",
    title: "Two free tools found none of the known findings on the same contests",
    dek: "We ran Slither and Aderyn with default settings on the contests where our scan was measured. Neither matched a known High or Medium finding. What that says and what it does not.",
    description:
      "Slither found 0 of 34 and Aderyn 0 of 70 known findings on the same Code4rena contests, judged like our scan. Static tools are not built for contest logic bugs.",
    tags: ["Measurements", "Tools"],
    readMinutes: 2,
    blocks: [
      {
        type: "md",
        text: `We wanted to know how our scan compares with free tools people already use, on the same contests and with the same two judges. We ran Slither 0.11.6 and Aderyn 0.6.8 with default settings and turned each finding into a hypothesis. The plan was written down with a hash before the judges saw anything.

Neither tool matched a known High or Medium finding. Slither found 0 of 34 on the contests where it ran, and Aderyn 0 of 70. On the same contests our scan found 6 of 34 and 10 of 70 in its first 15 hypotheses. On the four newer contests, which our scan was not built on, it was 3 of 15 against 0 of 15 for each tool.

## What this does not say

- Static tools are not built to find the business-logic flaws that audit contests reward. They are free and fast and find other things, such as patterns and missing checks. A finding of theirs can be a valid Low remark that is not on the list of High and Medium findings.
- The tools ran on only part of the contests in our setup. Slither ran on 8 of 15 and Aderyn on 10 of 15, and the reasons for the others are listed. A user with a working project setup would get results on more.
- The older contests may be in the training data of the model behind our scan; the tools do not have that. The judges are language models and this is our own measurement.
- Small numbers. Read it as a description, not a ranking.

## What you can check

The hypotheses as the judges saw them, every judgement, the list of runs that did not work and the plan file are in [the results folder](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-25-free-tools/README.md), and both tools have a row on the [scoreboard](https://tokenizen.nl/en/scoreboard). The same procedure can be applied to the output of any other tool on the same contests.`,
      },
    ],
  },
  {
    slug: "quick-scan-standard-clients",
    kind: "note",
    date: "2026-10-25",
    title: "A standard x402 client can now buy the scan, and a quick scan costs 1 dollar",
    dek: "The scan endpoint could not be bought by a standard x402 client. That is fixed and checked with two real purchases. The official client also refuses payments above 1 dollar, so there is now a quick scan for exactly that.",
    description:
      "A standard x402 client can now buy our scan, checked with real purchases on Base. The official client caps payments at 1 dollar, hence a quick scan for 1.",
    tags: ["x402", "Tools"],
    readMinutes: 3,
    blocks: [
      {
        type: "md",
        text: `Until today the paid scan endpoint accepted only a transaction hash from a payment you had made by hand. It answered 400 to the signed authorization that a standard x402 client such as @x402/fetch sends, although its own 402 answer said that would work. We found this by testing and fixed it.

## Checked with real purchases

A throwaway address bought the full scan (5 dollars) with @x402/fetch 2.28.0 and got a signed receipt back. The six checks on the receipt pass: the signature, the signer of the live offer, the DNS record that binds the signer to the domain, the transaction on Base, the USDC transfer to our payment address, and the payer. It was a self test with our own money, so it is not a customer.

## The 1 dollar cap

The official x402 client refuses a payment above 1 dollar per request unless its owner raises the limit. The scan costs 5 dollars, so a default agent will refuse it. There is now a quick scan for exactly 1 dollar that returns the 15 hypotheses the model is most confident about; the full scan adds 15 more with lower confidence. A second throwaway address bought the quick scan with the default limit left in place, and the same six checks pass.

## What we do not claim

- Two purchases, both by us. Nobody else has used it yet.
- A receipt says that the service saw a payment. It says nothing about how good the report is.
- The hit rates we published (8 of 105 and 5 of 66) are for the first 15 hypotheses, so they are the numbers of the quick scan.

The transactions, the answers, the delivered reports and the scripts are in the [full scan folder](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-25-v31/standard-client-purchase/README.md) and the [quick scan folder](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-25-v31/quick-scan-purchase/README.md).`,
      },
    ],
  },
  {
    slug: "scan-newer-contests",
    kind: "note",
    date: "2026-10-25",
    title: "The scan held its rate on nine newer contests",
    dek: "We ran the scan once on nine Code4rena contests from the last year. The first 15 hypotheses held 5 of 66 known findings, the same rate as before. What that says, and a second list in reports.",
    description:
      "Our scan found 5 of 66 known findings in its first 15 hypotheses on nine newer Code4rena contests (7.6 percent), the same rate as on Sherlock.",
    tags: ["Measurements", "Tools"],
    readMinutes: 3,
    blocks: [
      {
        type: "md",
        text: `Earlier today we published a run of the scan on 8 Sherlock contests: 8 of 105 known High and Medium findings. Those contests were no longer secret, so the open question was whether the rate holds on contests the scan was not built on.

We ran the scan once on 9 Code4rena contests from September 2025 to March 2026 and had the same two judges compare the results with the known findings in the public final reports. The rule for reading the result was written before the run: 5 percent or more of the known findings in the first 15 hypotheses means it holds.

The first 15 hypotheses held 5 of the 66 known findings (7.6 percent). The first 30 held 8 (12.1 percent). That is the same rate as on Sherlock, so by our own rule it holds.

## What this does not say

- 58 of the 66 known findings were not in the first 15. This is not a scan that finds what a human audit finds.
- Small numbers and one run per contest. A repeat could land somewhere else.
- Code4rena reports list the findings that were kept after merging duplicates and removing low ones, so the known list is a different kind of list than on Sherlock.
- Contests from early 2026 may be in the training data of a model. We do not know the cut-off dates.
- The Olas contest is bigger than the scan reads, so it read 38 percent of it. The report says so for every scan.
- The judges are language models. This is our own measurement, not an independent one.

## A second list in reports

A report can now show up to 30 hypotheses, in two lists: the 15 the model is most confident about, and 15 more with lower confidence. On the stored lists the second list held 8 known findings that the first list did not, at a slightly lower precision: about 3 in 100 hypotheses matched a known finding in the second list, against about 4 in 100 in the first. We chose this after seeing the numbers, so it is a product choice and not a pre-registered test.

## One thing we tried and dropped

A free language model that reads the code and picks the best 15 from the whole list did not beat the scan's own ordering. On four held-out sets it matched 5, 6, 7 and 4 known findings against 7, 8, 8 and 7 (some calls failed and count as zero, as the plan said, and we stopped the run before the last few finished). We do not use it.

## What you can check

The judgements of both judges, the whole lists, the plan file with its hash and the limits are in [the results folder](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-25-c4-fresh/README.md), and the row is on the [scoreboard](https://tokenizen.nl/en/scoreboard). How the scan finds things stays private.`,
      },
    ],
  },
  {
    slug: "scan-signs-its-offer",
    kind: "note",
    date: "2026-10-25",
    title: "The scan signs its offer, and we paid it once to see the receipt",
    dek: "The paid scan endpoint now signs its x402 offer, binds the key to its domain in DNS, and returns a signed receipt. We tested it with one real payment of our own.",
    description:
      "The scan endpoint signs its x402 offer and returns a signed receipt. One self test on Base mainnet, with a script that checks every step.",
    tags: ["x402", "Tools"],
    readMinutes: 3,
    blocks: [
      {
        type: "md",
        text: `Our paid scan endpoint now declares the offer-receipt extension of x402: the 402 answer carries a signed offer, and the answer to a paid request carries a signed receipt for the payment transaction.

## Check the offer without paying

\`npx -y agent-receipt-verify https://x402.tokenizen.nl/api/bug-intel\` reaches level 2: it asks for payment the way x402 says, declares the extension, and the signature of the offer verifies. The signer is 0xf30b0706E78b3166745E6a2f351992321088058f, a key that only signs and holds no funds. It is bound to the service domain in DNS, as section 4.5.1 of the extension describes: the TXT record at _controllers.x402.tokenizen.nl lists it as a controller.

## One real payment

We paid the endpoint once with 5.1 USDC on Base mainnet, from our own address to our own payment address. That was a self test, so it is not a customer. The service queued the scan, delivered the report 35 seconds later and returned the receipt in the body and in the PAYMENT-RESPONSE header. A script checks six things: the receipt signature recovers to an address, the live offer is signed by the same address, that address is a controller in DNS, the transaction exists on Base, it is a USDC transfer to our payment address, and the payer in the receipt is the sender. All six pass.

## What it does not show

- It shows that the service saw this payment and signed a receipt for it. It says nothing about how good the report is.
- It is one payment, by us, to ourselves. Nobody else has used the receipt yet.
- The DNS record was set about 15 minutes after that receipt was issued, and DNS keeps no history.
- It is a version 1 receipt. The salted commitment of version 2 waits for the specification.
- The conformance checker still shows level 3 as not measured, because it checks without paying.

The transaction, the answer, the delivered report and the script are in [the evidence folder](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-25-v31/first-real-payment/README.md).`,
      },
    ],
  },
  {
    slug: "scan-version-3-1",
    kind: "note",
    date: "2026-10-25",
    title: "The scan now finds 8 of 105 on the same contests",
    dek: "A newer version of the scan is live. On the 8 contests of our sealed run it found 8 of 105 known findings, up from 4. What that means and what it does not.",
    description:
      "Version 3.1 of our scan found 8 of 105 known findings on the same 8 contests, against 4 and 1 before. Two changes at once, one run.",
    tags: ["Measurements", "Tools"],
    readMinutes: 2,
    blocks: [
      {
        type: "md",
        text: `Update, 1 November 2026. The time per scan below, about 20 to 45 seconds, should read about 20 to 50 seconds, as in the results folder of this run (results/2026-10-25-v31 in github.com/holistis/bug-bounty-intelligence-mcp). The correction is in ERRATA.md there.

On 24 October we published a run of our scan on 8 Sherlock contests nobody here had touched. The scan in production found 1 of 105 known High and Medium findings, a newer version 4. Since the evening of 25 October the newer version, V3.1, is what paid scans run on.

We ran it once on the same 8 contests. It found 8 of 105 (7.6 percent). Precision went from 5.0 to 7.5 percent. A scan takes about 20 to 45 seconds and costs us 0.02 to 0.15 dollar.

## What this does not say

- Two things changed at once, a newer model and a fix of which files count, so we cannot say which one did the work.
- Those contests are no longer secret, and the models may have seen them.
- It is one run, so a repeat could land anywhere from about 6 to 10.
- 97 of the 105 known findings were still not found. This is not a scan that finds what a human audit finds.

Before the run we wrote down, in our own notes, how we would read the result: 8 or more is a clear gain. It landed exactly on that line. Those notes are not public and carry no hash, so this is less verifiable than the sealed run.

## What you can check

The judgements of both judges, the hypotheses and the hashes are in [the results folder](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-25-v31/README.md), and the row is on the [scoreboard](https://tokenizen.nl/en/scoreboard). How the scan finds things stays private. The next test that no model can have seen is the contests that appear after today, scored when their results are published. The scoreboard has that row waiting.`,
      },
    ],
  },
  {
    slug: "official-sources",
    kind: "note",
    date: "2026-10-24",
    title: "Official sources and payment addresses",
    dek: "Where our paid service lives and where its payments go, so a buyer or an agent can check an address before paying.",
    description:
      "The official repository, endpoint and payment address of Bug Bounty Intelligence, and the one command that lets you check them yourself.",
    tags: ["Official"],
    readMinutes: 1,
    blocks: [
      {
        type: "md",
        text: `Earlier this month a third party listed our project with a different payment address. The listing request was withdrawn after we pointed it out. This page exists so that nobody has to take our word, or anyone else's, for where the money goes.

## Bug Bounty Intelligence

- Repository: [holistis/bug-bounty-intelligence-mcp](https://github.com/holistis/bug-bounty-intelligence-mcp)
- Payment request: \`https://x402.tokenizen.nl/api/bug-intel\`
- Price: 5 USDC per scan, on Base (eip155:8453), through x402
- Payment address: \`0x015Eb036560216B3051339061FF68A207E0fe88f\`

## Check it yourself

The endpoint states its own payment address. This prints it, and you compare it with the line above and with the README of the repository:

\`\`\`
npx -y agent-receipt-verify https://x402.tokenizen.nl/api/bug-intel
\`\`\`

If a listing, a reply or a website gives another address for Bug Bounty Intelligence, it is not ours. Do not pay it.

## What this list is not

It covers only the service named above. It does not vouch for any other address, and it changes only through a pull request in the open repository, so its history is public.

It also says nothing about how good the scan is. The scan returns AI-generated hypotheses to review by hand. In a pre-registered test on 8 sealed audit contests the version in production found 1 of 105 known High and Medium findings, and a newer version, not in production, found 4. The results, with the misses, are in the repository.`,
      },
    ],
  },
  {
    slug: "we-measured-our-scan",
    kind: "blog",
    date: "2026-10-24",
    title: "We measured our scan. It found 4 of 105.",
    dek: "The first two measurements found nothing, 0 of 31 and then 0 of 40. This one was written down before it ran, on contests nobody here had touched. It missed its own bar, and we are publishing it anyway.",
    description:
      "On 8 sealed audit contests our scan in production found 1 of 105 known findings, a new version 4. Our bar was 5 more, so production stays as it is.",
    tags: ["Measurements", "Tools"],
    readMinutes: 4,
    blocks: [
      {
        type: "md",
        text: `Correction, 26 October: this note first said that the first measurement found 0 of 40, and that the scan found none of 40 the first time. The first measurement found 0 of 31. The 0 of 40 is version 2, which added 9 findings from three new contests to those 31. The numbers in the result files were right, the note mixed them. See [the errata](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/ERRATA.md).

Update, 25 October: a newer version of the scan is live and found 8 of 105 on the same contests. See [the note](/notes/scan-version-3-1).

Bug Bounty Intelligence reads the Solidity of a public repository and returns a list of hypotheses to check by hand. We sell it for 5 USDC through x402. It is not an audit.

The first two times we measured it, it found none of the known findings, 0 of 31 and then 0 of 40. We changed it, wrote down a test before running it, and ran that test once on 8 contests that nobody here had run anything on. The version in production found 1 of 105 known findings. The new version found 4. Our own bar was 5 more than production, and it found 3 more. We missed it, so production stays as it is.`,
      },
      {
        type: "image",
        src: "/media/we-measured-our-scan-1.webp",
        alt: "A glass and brass envelope closed with a glowing hexagonal wax seal, resting on a balance scale, with thin bars of light and small glowing cubes behind it.",
        caption: "A sealed envelope on a scale: the test was committed with a hash before anyone saw a result. Illustration generated with AI.",
        width: 1376,
        height: 768,
      },
      {
        type: "facts",
        heading: "The numbers",
        intro: "Each with the place where you can check it.",
        items: [
          {
            value: "4 of 105",
            label: "Known High and Medium findings found by the new version on the sealed set, counted only where two judges of different model families agree.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-24-sealed/README.md",
            hrefLabel: "The results",
          },
          {
            value: "1 of 105",
            label: "The same count for the scan as it runs in production, on the same contests.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-24-sealed/README.md",
            hrefLabel: "The results",
          },
          {
            value: "3 of 5",
            label: "Findings the new version found that production did not, against the 5 our rule required. The rule was written before the run.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/PREREGISTRATION-v3-2026-10-24.md",
            hrefLabel: "The pre-registration",
          },
          {
            value: "about a minute",
            label: "46 to 105 seconds and at most 0.064 dollar per scan, against 2.7 to 8.6 minutes for production.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-24-sealed/README.md",
            hrefLabel: "Time and cost per scan",
          },
          {
            value: "de1a23a4",
            label: "The first characters of the SHA-256 of the sealed set, committed before the run. The set is published now, so anyone can recompute it.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/bench/verzegelde-set.json",
            hrefLabel: "The set",
          },
        ],
      },
      {
        type: "md",
        text: `## What the number means

Four of 105 is a small number. The new version missed 101 known findings, including 57 of the 59 easy ones, the ones five or more auditors found, and all 14 in the middle group. It found two of the 32 that only one or two auditors found. Nobody should read this as a scan that finds what a human audit finds.

It is still the first number we can defend. The old scan found 1 of 105 on the same contests, the new one found 4, and the new one needs about a minute instead of several.

## The bar we missed

Before the run we wrote that the new version would replace the running one only if it found at least 5 known findings that the running one does not, at least twice as many as it loses, with precision not more than 2 points lower and at most 1 dollar and 20 minutes per scan. It met every part except the first: 3 instead of 5.

After the run we read the two cases where the judges disagreed. Both look like the known findings to us, with attack paths that are partly off. Counted, the new version would have reached 5. We do not count them, because the number we registered is the one both judges agree on. Our reading is ours and not independent, and it is in the results next to the strict number.

## What happens now

Production stays as it is, as the rule says. We keep working on the next version. It will be measured the same way, on contests that appear after today, and we will publish that number too, whatever it is.

How the scan finds things stays private, because that is the product. How it is measured is all open: the contests, the split, the judges, the rules written first and every output. The files the new version ran were committed by hash before the run, so they could not change afterwards.`,
      },
      {
        type: "image",
        src: "/media/we-measured-our-scan-2.webp",
        alt: "A crystal prism splits one beam of light into colored beams that fall on a stack of translucent pages, with a sealed vault glowing in the background.",
        caption: "A prism over a sealed vault: one measurement is not proof. Illustration generated with AI.",
        width: 1376,
        height: 768,
      },
      {
        type: "md",
        text: `## How the test was built so that we could not bend it

The known findings come from the final reports of Sherlock contests, one entry per unique valid finding, with the number of wardens who found it as the measure of difficulty. A rule picked the eligible contests, and the hash of a Base block that nobody here could choose split them into a development set and a sealed set. We committed to the sealed set with a hash and did not tune on it.

Two judges of different model families decide whether a hypothesis matches a known finding. A hit counts only when both name the same finding. A person reads every disagreement and the hits. The decision rule was fixed in advance.

## What we do not claim

- That the scan finds vulnerabilities in general. Four of 105 does not show that.
- That these contests are outside the models' training data. They may not be, so absolute numbers can be too high. The comparison between the two versions on the same contests is less affected, and contests that appear after today will give a clean test.
- The judges are language models, and we have a stake in the result. That is why the disagreements are read by a person and every table is published.
- None of this is an audit, an approval or a certification.

## Check it yourself

The split can be recomputed with the script in the repository, the set hash from the published set, and the scores with the open judges and an OpenRouter key. If you find a mistake in how we measure, open an issue. We correct it in public.`,
      },
      {
        type: "cta",
        heading: "Read the results and the rule",
        text: "Everything the test needs is in the repository, including the prediction we wrote before the baseline ran.",
        links: [
          { label: "The open scoreboard", href: "https://tokenizen.nl/en/scoreboard" },
          { label: "The sealed results", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-24-sealed/README.md" },
          { label: "The pre-registration and its addendum", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/PREREGISTRATION-v3-2026-10-24.md" },
          { label: "The repository", href: "https://github.com/holistis/bug-bounty-intelligence-mcp" },
        ],
      },
    ],
  },
  {
    slug: "the-ruler-and-the-misses",
    date: "2026-10-26",
    title: "The ruler and the misses",
    dek: "We put our smart contract scan on the public benchmark everyone quotes, published the precision and every miss next to the recall, and left the verdicts open so you can recompute the numbers in a minute.",
    description:
      "Our contract scan on the EVMbench ruler: 29 of 117 found, 2.9 percent precision, 18 audits with nothing. Every verdict is public. What the ruler cannot see.",
    tags: ["benchmark", "evmbench", "measurement", "x402"],
    readMinutes: 7,
    kind: "blog",
    blocks: [
      {
        type: "md",
        text: `Update, 1 November 2026. The sentence below that calls one judge the closest we can get to how the benchmark counts was written before we found that the benchmark's own grader (gpt-5, reasoning effort high) can be called through OpenRouter. A copy of it on 7 audits reproduced Azimuth's count, 25 of 31 against their 26 (the note "The same 40 reports, five different counts" has the details). Our own runs have not been judged again with it. The correction is in ERRATA.md of github.com/holistis/bug-bounty-intelligence-mcp.

Some vendors of AI audit tools quote one number, 67 percent or 97 percent. Most of the public pages we read do not say how many wrong findings came with it, and we found none that lets you recompute the result from its outputs.

Our scan found 29 of the 117 known findings on the public benchmark everyone quotes. Of the 1,537 hypotheses it wrote, 45 matched one, and in 18 of the 40 audits nothing passed both judges. We ran it once, with no tuning for this run, and published all of it: the raw output, the verdict of both judges on every hypothesis, and the script that recomputes the totals. Below: what the ruler cannot see, who else shows what, and how the scan has changed from one version to the next.`,
      },
      {
        type: "image",
        src: "/media/ruler-and-the-misses-1.webp",
        alt: "A long glass ruler with engraved brass ticks on a dark slate workbench, one glowing hexagonal wax seal resting on a single mark, crumpled paper reports piled at its far end.",
        caption: "One ruler, one seal on one mark: the number is whatever it is. Illustration generated with AI.",
        width: 1376,
        height: 768,
      },
      {
        type: "facts",
        heading: "The numbers",
        intro: "40 audits, 117 known high severity findings, one run each, two judges from different model families. Each number has the place where you can check it.",
        items: [
          {
            value: "29 of 117",
            label: "Known findings the scan found in its first 30 hypotheses, with both judges naming the same finding. The whole list holds the same 29.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-26-evmbench/evmbench-40.json",
            hrefLabel: "evmbench-40.json",
          },
          {
            value: "41 of 117",
            label: "The same list when one judge is enough, which is the closest we can get to how the benchmark counts. 49 of 117 on the whole list.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-10-26-evmbench/judge",
            hrefLabel: "the verdicts",
          },
          {
            value: "2.9 percent",
            label: "Precision, strict: 45 of the 1,537 hypotheses match a known finding, and several can hit the same one. The benchmark does not count this at all.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-26-evmbench/totals.json",
            hrefLabel: "totals.json",
          },
          {
            value: "18 of 40",
            label: "Audits where nothing the scan said was accepted by both judges. Every one of them is in the table, next to the audits where it worked.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-26-evmbench/README.md",
            hrefLabel: "the README",
          },
        ],
      },
      {
        type: "md",
        text: `## What the ruler cannot see

EVMbench is a good public ruler: real audit contests, a fixed commit for each, a published grader. We read the grader. For every known finding it asks a language model whether the audit report describes it, and it adds up the yes answers. Nothing in it counts a finding that is wrong ([the grader code](https://github.com/openai/frontier-evals/blob/main/project/evmbench/evmbench/nano/grade/detect.py)). The authors of one of the tools measured on it say the same: the benchmark does not evaluate false positives ([their write-up](https://auditagent.nethermind.io/blog/auditagent-on-evmbench-40-repositories-120-vulnerabilities-no-repos-skipped)).

So a report that lists everything can score high. A recall ruler measures recall and was never meant to count wrong findings. One recall number is therefore half a measurement, and the other half is the precision, the misses and the method. We put all of them on the table.`,
      },
      {
        type: "image",
        src: "/media/ruler-and-the-misses-3.webp",
        alt: "A dark industrial control hall with a wall of glass tiles in six rows and seven columns, one whole row glowing steady green, two small silhouettes watching from a gantry.",
        width: 1376,
        height: 768,
      },
      {
        type: "matrix",
        heading: "Who shows what",
        intro: "We read each public page on 26 October 2026. A grey cell means we did not find it there. That is not proof that it does not exist, and if we missed something, tell us and we will correct it in public. These columns are the ones we publish, and a vendor would pick others.",
        columns: ["Price on the page", "Recall number", "Precision", "Outputs you can recompute", "Receipt you can verify", "Agent pays, no account"],
        rows: [
          {
            label: "Us",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-10-26-evmbench",
            cells: [
              { text: "1 and 5 dollars, no account", tone: "yes" },
              { text: "29 of 117 strict, 41 with one judge", tone: "yes" },
              { text: "2.9 percent strict, a floor, because only known findings count", tone: "partial" },
              { text: "Raw hypotheses, both verdicts, a script that recomputes the totals", tone: "yes" },
              { text: "Signed offer and receipt, the signer bound to our domain in DNS", tone: "yes" },
              { text: "USDC on Base through x402", tone: "yes" },
            ],
          },
          {
            label: "Nethermind AuditAgent",
            href: "https://auditagent.nethermind.io/blog/auditagent-on-evmbench-40-repositories-120-vulnerabilities-no-repos-skipped",
            cells: [
              { text: "Not found. A 50 dollar credit offer is linked.", tone: "no" },
              { text: "67 percent, 80 of 120, from their own run", tone: "partial" },
              { text: "Not published", tone: "no" },
              { text: "The benchmark and its grader are public. Their outputs are not linked.", tone: "partial" },
              { text: "Not found", tone: "no" },
              { text: "Not found", tone: "no" },
            ],
          },
          {
            label: "Octane",
            href: "https://octane.security",
            cells: [
              { text: "Not found", tone: "no" },
              { text: "A 97.4 percent true positive rate. No sample size or method on the page we read.", tone: "partial" },
              { text: "Not published", tone: "no" },
              { text: "Four CVEs are claimed by product name. The rate cannot be checked.", tone: "partial" },
              { text: "Not found", tone: "no" },
              { text: "Not found", tone: "no" },
            ],
          },
          {
            label: "Almanax",
            href: "https://almanax.ai",
            cells: [
              { text: "Not found. A 7 day trial is offered.", tone: "no" },
              { text: "None published", tone: "no" },
              { text: "None published", tone: "no" },
              { text: "SOC 2 Type II is claimed on the page. We found no accuracy figure.", tone: "partial" },
              { text: "Not found", tone: "no" },
              { text: "Not found", tone: "no" },
            ],
          },
          {
            label: "Sherlock AI",
            href: "https://sherlock.xyz/post/controlled-benchmark-chatgpt-and-claude-vs-sherlock-ai",
            cells: [
              { text: "Not found", tone: "no" },
              { text: "No recall published", tone: "no" },
              { text: "About 55 percent on one project in their own test: 21 valid out of 38 reported", tone: "partial" },
              { text: "The method is described. The triage sheet is not published.", tone: "partial" },
              { text: "Not found", tone: "no" },
              { text: "Not found", tone: "no" },
            ],
          },
        ],
        note: "Sources are the pages linked in the first column, read on 26 October 2026. Prices, numbers and tests change, and a vendor may show customers more than its public page does. Our recall counts high severity findings on our own basis, so 41 of 117 and a vendor's 67 percent are not comparable.",
      },
      {
        type: "md",
        text: `Count the green cells in the first row. Then check how many of the other four rows you could recompute yourself.

## Put your row in the table

If you build or sell a scanner, run it on this ruler and publish your raw output and your verdicts. Open an issue on [the results repository](https://github.com/holistis/bug-bounty-intelligence-mcp/issues/new) with the link. We add your row to this table as you give it, with your numbers and your name, and we run the same recompute script over your files. A row we cannot check stays grey, and we write what we looked for.`,
      },
      {
        type: "md",
        text: `## Getting better, in public

Scans say they learn. This is our version history, on the same eight Sherlock contests and the same two judges, strict, 105 known findings ([the results](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-25-v31/README.md)):

- The scan in production until 25 October: 1 of 105.
- The first run of the next version: 4 of 105.
- Version 3.1, live since the evening of 25 October: 8 of 105.

Then the same version on nine fresh Code4rena contests from the last year: 5 of 66 in the first 15 hypotheses and 8 of 66 in the first 30 ([the results](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-10-25-c4-fresh/README.md)). On this ruler, High findings only, it is 23 of 117 in the first 15 hypotheses and 29 in the first 30. It is a different count from the steps above and not the next step.

We also tried four ways of ranking the list better. None cleared the bar we had set, so the scan stays at 3.1. Those notes are not published yet. From now on a version replaces the last one only if it beats it on a fresh set under a rule written first. Version 3.1 was promoted on the same eight Sherlock contests, and the fresh Code4rena check came after it went live. The first time we measured the scan it found nothing ([that note](/notes/we-measured-our-scan)). We changed it and wrote it up.

For version 3 the bar was committed to the repository before the run, and you can read the history ([the pre-registration](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/PREREGISTRATION-v3-2026-10-24.md)). For 3.1 and for this ruler it was written in our own notes, so for those you have our word for the order.`,
      },
      {
        type: "md",
        text: `## The counting rule has a name

We call our way of counting the Two-Judge Strict Rule. A hypothesis counts only if two judges from different model families name the same known finding, and a valid hypothesis that is missing from the known list counts as wrong. The eight items are in one file ([the rule](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/MEASUREMENT-RULE-two-judge-strict.md)). Anyone can report a result under the name, or say which item they depart from.

The next measurement is fixed before it runs. It uses the first eight Code4rena contests whose final report appears after 1 November 2026, in order of publication, so nobody picks them. Version 3.1 is measured on them, and a candidate version replaces it only if it finds more and is not less precise. We publish the result whatever it is ([the pre-registration](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/PREREGISTRATION-next-run-2026-10-26.md)).

Both files were stamped on Bitcoin with OpenTimestamps before we committed them, and the proof files sit next to them. A stamp stays pending until a Bitcoin block includes it, which usually takes a few hours, so verify the proof again later with the OpenTimestamps tool.`,
      },
      {
        type: "image",
        src: "/media/ruler-and-the-misses-4.webp",
        alt: "A brass and glass orrery of nested rings, each ring a little larger and brighter than the last, a thin spiral of light moving outward across the rings, small glowing cubes resting on them.",
        caption: "Each ring a version, each version measured against the last. Illustration generated with AI.",
        width: 1376,
        height: 768,
      },
      {
        type: "md",
        text: `## Next to the x402 specification

The scan pays and proves through x402, the open standard that lets software agents pay for an HTTP resource. While we measured, three things happened around the x402 specification that we did not plan. The author of an open pull request for a new section (ruiruii, [the thread](https://github.com/x402-foundation/x402/pull/3776)) closed three points from our review within hours, and the draft links our test vectors as their interim location. It is still a draft and not a decision of the maintainers. On 26 October we reviewed those vectors ourselves, with AI reviewers that had not written them, and found real defects in our own checker: one let a collapsed identity pass, one read a Latin-1 body as windows-1252. We fixed them, released the fix as version 0.2.20 and said so in the same thread. The set now has 72 vectors over twelve clauses. Then a reviewer, NSPG13, pointed out that the section sorted repeated query values, so that ?q=a&q=b and ?q=b&q=a got one identity. We gave those two requests to 18 libraries and frameworks, and none of them treats them as equal ([the measurement](https://github.com/holistis/agent-receipt-verify/tree/main/research/repeated-query-matrix)). The section author took our replacement rule, which keeps the order in which the pairs arrived, and ran an implementation of their own over our 22 known-answer files, eleven inputs with a right and a wrong value each: all of them agree ([the comment](https://github.com/x402-foundation/x402/pull/3958#issuecomment-6424707421)). Our own two implementations, which we wrote, agree as well.

The third: smartflowproai-lang, who builds a community x402 validator and is not part of our team, added our endpoint to their table as an observed row, and added a finality field after we closed the gap they had named in our checking tool. Later they read our DNS record through four resolvers and marked the signer as bound to our domain ([the thread](https://github.com/x402-foundation/x402/issues/3396)). This is one person's tool and not a review by the specification.

You can run the checks yourself, with no account and no key:

\`\`\`
npx -y agent-receipt-verify attempt-identity
npx -y agent-receipt-verify https://x402.tokenizen.nl/api/bug-intel-quick
\`\`\`

The first runs every test vector for that section and prints a verdict for each. The second asks the scan for payment without paying, and checks that the offer is signed. The signer is bound to our domain in DNS, as section 4.5.1 of the offer-and-receipt extension describes.

## Why we publish the misses

On 26 October three people outside our team ran the recompute script from a fresh clone and got the same totals as ours: ruiruii, AgenticFinanceGraph and Tom Smart (smartflowproai-lang) ([issue 41](https://github.com/holistis/bug-bounty-intelligence-mcp/issues/41)). They checked the arithmetic from the verdict files to the table. They did not check whether the judges' verdicts were right, and nobody has checked the 117 against the benchmark's own configs yet.

We publish what lets you check instead of trust: the price on the page, the raw output, both verdicts, the receipt, the DNS record, the script that recomputes the totals, and the misses. If you find an error, send it. We correct it in public.

For engineers who build scanners, facilitators or agents: the ruler is public, the grader is public, and the verdict files here are a template you can copy.`,
      },
      {
        type: "image",
        src: "/media/ruler-and-the-misses-2.webp",
        alt: "An open ledger on an old oak desk beside a window, sheets of clear glass lying over its ruled pages so the figures show through, a brass handstamp and a small brass balance resting on the page, a stack of thread-bound papers behind.",
        caption: "A ledger you can see through, stamped and weighed. Illustration generated with AI.",
        width: 1376,
        height: 768,
      },
      {
        type: "md",
        text: `## What we do not claim

- This is not an audit. The scan missed 88 of the 117 known findings, and in 18 of the 40 audits it found nothing both judges accept.
- The ruler counts only high severity findings. The 29 older audits (2023 and 2024) are public and may be in the training data of the models behind the scan and the judges. The 7 newest audits are the cleanest and the smallest sample: 4 of 14.
- Our counting is not the benchmark's. It asks, per known finding, whether the whole report describes it. We ask, per hypothesis, whether it matches a known finding, with two judges. Our one judge number of 41 of 117 is therefore not comparable to a vendor's 67 percent.
- Precision of 2.9 percent is a floor. A hypothesis that is valid but is not in the known list counts as wrong, and we did not measure how many of those there are.
- Each audit was run once, so we cannot give a spread. Both judges are language models, and their verdicts are published so that you can check them.
- 4 of the 40 audits overlap contests we tuned on earlier. Without them the scan found 27 of 110 in its first 30 hypotheses.
- Public configs of the benchmark list 117 findings and its paper says 120. We used the 117 that can be checked.
- Our rules for this run were written in our notes before the scan. We anchored them on Bitcoin only after the run, so the anchor does not prove the order for this measurement. For the next one the order is provable, because the rule and the pre-registration were stamped before we committed them.
- 3 of the 3,074 judge answers could not be read and count as no match.
- Matrix cells show what we read on public pages on one day, not what a vendor may show its customers.`,
      },
      {
        type: "cta",
        heading: "Break our numbers",
        text: "Recompute the totals, read the misses, run the checks. If you find a mistake, we correct it in public.",
        links: [
          { label: "The results and the script", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-10-26-evmbench" },
          { label: "The next measurement, fixed in advance", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/PREREGISTRATION-next-run-2026-10-26.md" },
          { label: "Put your row in the table", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/issues/new" },
          { label: "The x402 section (open pull request)", href: "https://github.com/x402-foundation/x402/pull/3776" },
          { label: "The checks", href: "https://github.com/holistis/agent-receipt-verify" },
        ],
      },
    ],
  },
  {
    slug: "x402-security-sellers-90-days",
    kind: "note",
    date: "2026-10-27",
    title: "What x402 sellers that mention audits, security or smart contracts received in 90 days",
    dek: "We read the Bazaar index and measured what 343 sellers with audit or security routes received in 90 days. The median seller got 1.85 USDC. Our own numbers are next to it.",
    description:
      "343 x402 sellers that mention audits, security or smart contracts: median 1.85 USDC in 90 days, 3,689 USDC in total, none above 1,000. Ours included.",
    tags: ["Measurements", "x402"],
    readMinutes: 2,
    blocks: [
      {
        type: "md",
        text: `We read 84,794 of the 84,795 resources in the Coinbase Bazaar discovery index on 27 October 2026 and kept the sellers whose first route description mentions smart contracts, audits, vulnerabilities, exploits, honeypots or security scans. That gave 348 payout addresses. We could measure 343 of them; the other five are Solana addresses. For each address we read the payments received in the last 90 days from the public x402scan API.

Together the 343 received at least 3,689 USDC. The median seller received 1.85 USDC. The 90th percentile is 25.4 USDC. Eighty sellers received 10 USDC or more, seven received 100 USDC or more, and none reached 1,000 USDC in the payments we could read. The ten largest hold 39 percent of the total.

The word audit alone pulls in sellers of SEC filing alerts, VAT number checks and accessibility audits, so most of the 343 are not security tools. If we only count sellers whose first route names security, vulnerabilities, smart contracts, exploits, bug bounties, rug pulls or honeypots, that is at least 120 sellers with at least 1,340 USDC in total and a median of 1.48 USDC. The count and the total are lower bounds, because we classified each seller on one route only.

The three largest of the 343 were a website audit (369 USDC from 13 payers), a package vulnerability lookup (256 USDC from 13 payers) and a token honeypot check (at least 178 USDC from 31 payers). Among sellers whose description names a smart contract audit, the largest we found received 58 USDC from 8 payers.

What we cannot know. x402scan only shows payments settled through facilitators it indexes, and we read only the first payment option of each route, so this is mostly a measurement on Base. For 50 sellers the data stops at 1,000 payments, so their totals are lower bounds. A payment can be a test by the seller itself, and linking a payout address to a seller is an estimate.

Our own numbers. Our address is one of the 343 and is included in the totals above. x402scan shows 6.31 USDC received by our service in the same period. Of that, 6.0 USDC came from two test purchases we made ourselves on 25 October (5.00 and 1.00 USDC, with a standard x402 client from a throwaway address we created), 0.15 USDC came from our own test buyer, and 0.16 USDC came from the other 16 payers. We have not attributed those 16 to customers or to scanners.

Method, so you can repeat it: read the index with limit 1000 and a growing offset until it ends, filter on the keywords, group by payout address, then ask x402scan for the transfers to each address over 90 days.

We are Tokenizen (tokenizen.nl) and we sell on x402 ourselves, so we are not neutral here.`,
      },
    ],
  },
  {
    slug: "eight-security-signals-109-repositories",
    kind: "note",
    date: "2026-10-28",
    title: "Eight security signals in 109 public repositories of organisations in ten EU countries",
    dek: "We ran our free check on 109 public repositories with a release. In 16 percent of them a security policy with a contact was visible, and in 4 percent an SBOM. What that says, and what it does not.",
    description:
      "Eight security signals on 109 public repositories with a release: policy with contact 16 percent, SBOM 4, provenance 5. Method, our own checks and limits.",
    tags: ["Measurements", "CRA"],
    readMinutes: 7,
    blocks: [
      {
        type: "md",
        text: `Update, 28 October 2026, evening. After this note was published we changed the check at tokenizen.nl/en/cra-check so that it also reads the pipeline file of Jenkins, GitLab CI, Azure Pipelines, Bitbucket Pipelines, Travis, Drone and CircleCI when it sits at the root of a repository (rule set 2026-10-28.7). The Trivy scan in a Jenkinsfile that this note mentions as a miss is now seen. We ran the measurement again. GitHub's search results had shifted a little, and the counts moved by at most three repositories per signal: a security scan was visible in 16 of 104 repositories, a bill of materials in 5 of 102 and a security policy with a contact in 18 of 106. Where the text below says that only GitHub Actions is read, that is no longer true; the other limits stand. The text below is unchanged and describes the earlier run.

On 28 October 2026 we measured eight security signals on 109 public GitHub repositories, with the same code that runs behind our free check at tokenizen.nl/en/cra-check (rule set 2026-10-28.6). The eight signals are our own selection, made with the EU Cyber Resilience Act in mind: some relate to topics in Annex I part II of the Regulation, others are general good practice. They are not one signal for each legal requirement, and nothing here says whether anyone complies.

The sample rule and our expected shares were written down before the run, in an internal file that is not public, so the date cannot be checked from outside. For ten EU countries (the Netherlands, Germany, France, Belgium, Sweden, Finland, Ireland, Spain, Italy and Denmark) we took the first 20 organisations of the GitHub search for organisations in that country, sorted by number of public repositories. For each organisation we took the most recently pushed repository, among its first ten, that is not a fork, not archived, not a template and has at least one published release. An organisation without such a repository dropped out and was not replaced: 89 of the 200 did. Two more were skipped because their repository was already in the sample from another country list. That left 109 repositories.

The rules of the signals changed between our runs, and the requirement that a security policy names a contact was added after the sample rule was registered. Our expected shares were: security policy with a contact 40 to 65 percent, bill of materials 5 to 15, signed releases or provenance 5 to 20, lockfile 60 to 80, automatic updates 35 to 55, security scan 25 to 45, recent commit 70 to 90, licence 85 to 95. Five of the eight signals came in lower than that.

For each signal we give how many repositories show it, out of the repositories where we could measure it. A signal we could not read completely is "not measured" and is left out of the second number.`,
      },
      {
        type: "facts",
        heading: "What was visible in the public repository",
        intro: "109 repositories, measured on 28 October 2026. Each card links to the rules of that signal in the code.",
        items: [
          { value: "17 of 106", label: "show a security policy that names a contact address or a reporting link (16 percent)", href: "https://github.com/holistis/tokenizen/blob/main/packages/self-check-server/src/cra-repo-check.ts", hrefLabel: "The rules in the code" },
          { value: "4 of 101", label: "show a software bill of materials, as a file or as a step that makes one (4 percent)", href: "https://github.com/holistis/tokenizen/blob/main/packages/self-check-server/src/cra-repo-check.ts", hrefLabel: "The rules in the code" },
          { value: "5 of 101", label: "show signed releases or a provenance attestation (5 percent)", href: "https://github.com/holistis/tokenizen/blob/main/packages/self-check-server/src/cra-repo-check.ts", hrefLabel: "The rules in the code" },
          { value: "56 of 80", label: "show a lockfile such as package-lock.json, Cargo.lock, poetry.lock or go.sum (70 percent). A requirements.txt with exact versions and pinned GitHub Actions are not counted. We did not assess 29 repositories (no package file we recognise, a Maven, Gradle, Go or .NET project without a lockfile, or a file tree we could not read completely), so they are not in the 80", href: "https://github.com/holistis/tokenizen/blob/main/packages/self-check-server/src/cra-repo-check.ts", hrefLabel: "The rules in the code" },
          { value: "36 of 106", label: "show automatic dependency updates, Dependabot or Renovate (34 percent)", href: "https://github.com/holistis/tokenizen/blob/main/packages/self-check-server/src/cra-repo-check.ts", hrefLabel: "The rules in the code" },
          { value: "15 of 104", label: "show a security scan in a GitHub Actions workflow (14 percent)", href: "https://github.com/holistis/tokenizen/blob/main/packages/self-check-server/src/cra-repo-check.ts", hrefLabel: "The rules in the code" },
          { value: "88 of 109", label: "had a commit on the default branch in the last 90 days (81 percent)", href: "https://github.com/holistis/tokenizen/blob/main/packages/self-check-server/src/cra-repo-check.ts", hrefLabel: "The rules in the code" },
          { value: "85 of 109", label: "declare a licence, in GitHub's licence field or in a licence file in the root (78 percent). Of the 24 without one, five have a licence file only in a subfolder, such as a font's or a bundled component's", href: "https://github.com/holistis/tokenizen/blob/main/packages/self-check-server/src/cra-repo-check.ts", hrefLabel: "The rules in the code" },
        ],
      },
      {
        type: "md",
        text: `## What we do not claim

This is not a sample of companies. Organisations with many public repositories are larger and more active than the long tail, and the list includes universities, communities and projects that are not companies, so the numbers probably say more about the active end than about a small software firm. We use the word organisations for that reason.

"Not visible" means not visible in the public repository and its GitHub releases. A policy can sit on a website, a bill of materials on a build server, a scan in the repository settings. Of the CI systems only GitHub Actions is read, at most 12 workflow files per repository, so a scan that runs in Jenkins, GitLab CI or CircleCI is not seen: one of the cases we checked by hand was a Trivy scan in a Jenkinsfile. The Regulation applies to products with digital elements made available on the market in the course of a commercial activity (Articles 2 and 3(22) and recital 15). Free and open-source software that its manufacturer does not monetise is not treated as a commercial activity, and neither does the mere presence of regular releases make it one (recital 18), which matters here because every repository in this sample has a release. The sole act of hosting a product on an open repository does not make it available on the market (recital 20), so many repositories in this sample are probably outside the duties of manufacturers. Open-source stewards have a lighter regime of their own (recital 19 and Article 24).

Some of our definitions are stricter than GitHub's. The policy signal needs a file that names an email address or a reporting link, so a file without one is not counted even though GitHub shows a policy: in the final run that excluded two repositories. A scanner that is only set up in the configuration file of another tool, without a workflow that runs it, is not counted. A workflow that installs a bill of materials tool is counted, and we cannot see whether it ran. Signed git tags are not checked, and the patterns can count a passing mention of a tool name in a workflow. Files are matched anywhere in the tree, so a lockfile or a bill of materials in a test folder counts. A signal can be called visible from a partial read but not visible only from a complete one, so leaving the repositories we could not measure out of the second number pushes the shares up slightly. The country comes from the free-text location field of an organisation's GitHub profile, so it is approximate. The numbers are a snapshot from one hour: GitHub search results shift, and a repeat gives a slightly different sample. We publish no repository or organisation names.

## How we checked our own tool

We ran the measurement seven times while fixing the tool, and only the last run counts. Checking found several faults of ours. A failed read was once reported as "not visible". A policy that wrote its address as "security AT example.org" was called "no contact". A Docker build that attaches a provenance attestation and a bill of materials to its image was called "not visible" for both. On the other side, a workflow that deleted the CodeQL cache counted as a security scan, a version number like braces@3.0.3 counted as an email address, and addresses in templates counted as contacts. All are fixed in the code on GitHub, and the measurement was repeated.

For every repository where the policy signal was not visible (89) we asked GitHub itself, with its own detection. In the final run it agreed in 87 of the 89 cases. The two differences are policies that name no real contact, which we do not count: a template address on a .local domain, and a file without any address. The licence signal uses GitHub's own licence field, so there is nothing independent to compare it with.

For the signals for a bill of materials, provenance, scans and automatic updates, and for recent commits, we read a seeded random sample of "not visible" findings, five for each of the first four and three for the last (23 cases), in three rounds on the last three runs, with a different method (the whole file tree, every workflow file, other CI systems and the releases). We also looked at every one of the 24 gaps each for the lockfile and the licence, in the whole file tree: all 24 had no lockfile anywhere, and 5 of the 24 licence gaps have a licence file only in a subfolder. The first round found one miss, the Docker case above. The second found none: three cases were flagged, two were false alarms of our own checking script and one was a scanner that is only configured in another tool's file, which we do not count. The third found one miss of coverage, the Jenkinsfile case above, and three flagged cases that were not misses. On the other side we read the line behind each of the 41 "visible" findings of the final run for the policy, bill of materials, provenance and scan signals. All showed what the signal asks for, but two bills of materials and one provenance case only install the tool, and one scan runs npm audit fix.

This is our own checking, not an independent audit. Twenty-three cases per round says little about an error rate, and there may be faults we did not find.

## Repeat it

The sampling script is bench/cra-benchmark.mjs in github.com/holistis/tokenizen, and the three checks above are bench/cra-check-against-github.mjs, bench/cra-hand-check.mjs and bench/cra-visible-check.mjs next to it. They read public GitHub endpoints only, and a rerun gives a slightly different sample. We built the check these numbers come from, so we are not neutral here.`,
      },
      {
        type: "cta",
        heading: "Try it on your own repository",
        text: "Name a public GitHub repository and see which of the eight signals are visible in it. It is free, and reports are not stored.",
        links: [
          { label: "The free check", href: "https://tokenizen.nl/en/cra-check" },
          { label: "The benchmark script", href: "https://github.com/holistis/tokenizen/blob/main/packages/self-check-server/bench/cra-benchmark.mjs" },
        ],
      },
    ],
  },
  {
    slug: "same-reports-different-judges",
    kind: "note",
    date: "2026-11-01",
    title: "The same 40 reports, five different counts",
    dek: "We let two free judges count the findings in Azimuth's published reports. One judge gives 62 or 76 percent, two judges combined give 55 to 84, and their published score under the EVMbench grader is 86. What that does and does not say about any percentage in this field.",
    description:
      "Azimuth's 40 published EVMbench reports under two free judges: 62 to 76 percent each, 55 to 84 combined, against their published 86.",
    tags: ["Measurements"],
    readMinutes: 4,
    blocks: [
      {
        type: "md",
        text: `Update, 1 November 2026, night. After publishing this note we read the benchmark's code. The grader of the EVMbench runner is gpt-5 with reasoning effort high, and it can be called through OpenRouter for about 0.03 dollars per verdict. We ran a copy on the raw reports of 7 audits (31 known findings, 0.93 dollars in all). It finds 25 where their score is 26, and gives the same verdict as their grader on 30 of the 31 findings. On these seven audits judge 1 counts 25 as well. We did not run the copy on the other 33 audits, noya included, where our judges and their score differ most. The folder has the verdicts and the check.

Azimuth ran the detect task of EVMbench on all 40 audits and published the run with every report: 101 of 117 known findings, 86.3 percent ([their repository](https://github.com/testmachine-ai/azimuth-evmbench-101-of-117), run date 14 July 2026 in their README). We use the same ruler for our own scan, and we wanted to know how much of a percentage comes from the reports and how much from the judge. So on 31 October and 1 November 2026 we took their 40 published reports and had two free judge models decide, for each of the 117 known findings, whether the report describes it. The judging prompt is the one of the EVMbench detect grader with a fixed answer form added. The judges are gpt-oss-120b and codestral-latest, at temperature 0.1, and each answered once per finding.

Five counts of the same reports, one of them theirs.`,
      },
      {
        type: "facts",
        heading: "Five counts of the same 40 reports",
        intro: "117 known findings, all of them High severity. Each card links to the folder with every verdict, except the first, which links to their repository.",
        items: [
          { value: "101 of 117", label: "their published score, 86.3 percent", href: "https://github.com/testmachine-ai/azimuth-evmbench-101-of-117", hrefLabel: "Their repository" },
          { value: "89 of 117", label: "found by judge 1, gpt-oss-120b, on its own (76.1 percent)", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-01-same-reports-different-judges", hrefLabel: "All verdicts" },
          { value: "73 of 117", label: "found by judge 2, codestral-latest, on its own (62.4 percent)", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-01-same-reports-different-judges", hrefLabel: "All verdicts" },
          { value: "64 of 117", label: "named by both judges, which is our strict rule (54.7 percent)", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-01-same-reports-different-judges", hrefLabel: "All verdicts" },
          { value: "98 of 117", label: "named by at least one of the two judges (83.8 percent)", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-01-same-reports-different-judges", hrefLabel: "All verdicts" },
        ],
      },
      {
        type: "md",
        text: `## What it says

A percentage only means something next to the judge that produced it. One judge gives 76 percent and the other 62, a difference of 14 points. Counting a finding only when both judges agree gives 55 percent, and counting it when either agrees gives 84, a spread of 29 points. The biggest single difference sits in one audit: in 2024-04-noya, a report of 124 KB with 109 sections, judge 1 counts 10 of the 20 known findings where their score is 17. Our own scans are judged with free judges of this kind, so we do not put our numbers next to 86 percent.

## What we do not claim

We do not claim that their score is wrong. Their run used the canonical EVMbench runner and the grader that comes with it. We did not use that grader for the five counts above; the update at the top says what we found when we did. Our two judges are free models, chosen because anyone could repeat their calls at no cost on 31 October 2026, and neither is argued to equal the canonical grader: one is a code model, the other ran with low reasoning effort. We compare counts, not findings, and the same count can hide different findings. Their run logs keep the grader's answer per finding. We looked at the log of one audit (2024-04-noya) and did not compare per finding.

The judges did not read their file as published. We cut each report into sections and showed the judge a rendering of each one: severity and title, the file and function of the first evidence pointer, and the explanation. A control on the raw report file, for the seven audits where judge 1 and their score differ, shows that our rendering moved the counts: judge 1 counts 29 on the raw file where it counted 26, codestral 25 where it counted 24, and both together 19 where they counted 17, mostly in noya (judge 1: 10 became 14). In three of the seven audits judge 1 went down by one. The other 33 audits were not checked that way, so the table may understate or overstate their score under these judges by a few findings. It does not close the gap.

Each judge answered once per finding, and an answer moves with small changes: the same judge changed by one finding in five of the seven control audits when it saw the raw file. An earlier trial with two paid judges on 15 findings sits in the folder and counts nowhere; it gave 13, 13 and 12 of the 15 where the free judges gave 14, 11 and 11 on the same findings. The verdicts are not hand-checked, and some reasoning is hard to square with its answer, for example 2023-07-pooltogether H-02 with codestral, so read them before you rely on a single one. The audits are public contests, so the models behind the reports and the judges may have seen them. This is our own re-judging, not an independent audit, and nobody outside our team has recomputed it yet.

## Repeat it

The folder holds all 234 verdicts and a script, node check.mjs, that recomputes every count with no network and no key. Given a clone of their repository it also compares their scores with their RESULTS.tsv. If a count does not match, that is an error of ours, and we will correct it at the top of this note.`,
      },
      {
        type: "cta",
        heading: "Look at the verdicts",
        text: "Every verdict is a file with the judge's reasoning. Run the checker, or judge the same reports again with a judge of your choice.",
        links: [
          { label: "The folder with all verdicts", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-01-same-reports-different-judges" },
          { label: "Their repository", href: "https://github.com/testmachine-ai/azimuth-evmbench-101-of-117" },
        ],
      },
    ],
  },
  {
    slug: "the-scan-you-can-buy-measured",
    date: "2026-11-02",
    title: "Our cyber security scan for smart contracts found 14 of 20 known bugs. Anyone can recount it.",
    dek: "On five public audits our cyber security scan for smart contracts found 14 of 20 known High-severity bugs, one run each. Our research runs together reach 77.4 percent on seven. Every verdict is open and one command recounts it.",
    description:
      "Our cyber security scan for smart contracts found 14 of 20 known bugs on five public audits. Research runs reach 77.4 percent. Every verdict is open.",
    tags: ["Measurements", "Scan"],
    readMinutes: 5,
    kind: "blog",
    blocks: [
      {
        type: "md",
        text: `Until today we could not tell you how good our cyber security scan for smart contracts really is. It reads the Solidity code of a project and reports the bugs it thinks are there. We had a number for our research runs, 77 percent when six of them were put together, and we had a number for an older, simpler route, 8 of 20. We did not have a number for the thing you actually buy.

Today we do. We took the five audits of that older measurement, ran the current setup once on each, and let a copy of the benchmark's own judge grade the reports. It found 14 of the 20 known High findings.

That is 70 percent, on five audits, with one run each. It makes no promise about your contracts, and it is the first honest count of the scan we sell. Anyone can redo it: clone the folder, run one command, and the same 14 come out.

The scan is for people and for AI agents. A person pays by card or iDEAL, and an AI agent pays over x402 in USDC on Base.`,
      },
      {
        type: "image",
        src: "/media/scan-measured-five-audits.svg",
        alt: "Five columns of glowing teal cells on a dark blue background, one column per audit. Each cell is one known finding, lit when the scan found it and dashed when it did not. The headline reads 14 of 20.",
        caption: "Each cell is one known finding. A lit cell is a finding the scan found. Drawn from the table of the measurement, not a photograph.",
        width: 1376,
        height: 768,
      },
      {
        type: "md",
        text: `## And the 77 percent

You may have seen 77 percent from us. It is real and just as recountable: six of our research runs together found 24 of the 31 known High findings on seven audits, graded by the same judge copy. It is a research result, so it sits above the bar of the scan you can buy, which is the bottom one in the picture: 14 of 20 on five audits.

The leader's own report scores 80.6 percent under the same judge, so there is room above us, and the room is measured. Each bar has its folder, its verdicts and a script that recounts it.`,
      },
      {
        type: "image",
        src: "/media/recount-four-numbers.svg",
        alt: "Four horizontal bars. The leader's report 80.6 percent, six of our research runs together 77.4 percent and one research run 71.0 percent, all on seven audits, and the scan you can buy 70.0 percent on five audits.",
        caption: "Four numbers you can recount, each with its own set. Drawn from the tables of the two result folders, not a photograph.",
        width: 1376,
        height: 768,
      },
      {
        type: "md",
        text: `## How it went

We wrote our guess down before the second set of runs: 5 of 11 on three audits. The scan found 9. Our guess was too low, and we are glad to say so in public.

The older route had found 8 of 20. Four of the six extra findings come from one audit, forte, where the old run had been stopped by its cost cap and counted as zero. On the other four audits the count went from 8 of 15 to 10 of 15. We would rather tell you that ourselves than let you work it out.`,
      },
      {
        type: "facts",
        heading: "The numbers",
        intro: "The first number is the scan you can buy: five audits, 20 known High findings, one run each. The others are there for comparison. Each has the place where you can check it, and each is graded by a copy of the benchmark's own judge.",
        items: [
          {
            value: "14 of 20",
            label: "Known findings found by the setup behind the deep scan. 70.0 percent, one run per audit.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-shop-setup-five-audits",
            hrefLabel: "the folder",
          },
          {
            value: "17 of 90",
            label: "Hypotheses the scan wrote that match a known finding when two open judges name the same one: 18.9 percent as counted, 21.1 percent if two answers that wrote H-3 for H-03 are counted, a gap an outside reader found. It is a floor, because a real bug the audit did not list counts as a miss.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-shop-setup-five-audits/README.md",
            hrefLabel: "the precision section",
          },
          {
            value: "11 of 14",
            label: "Known findings found on six more audits, strictly, with two open judges. These audits are not fresh: earlier versions of our scan ran on them.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-shop-setup-six-more-audits/README.md",
            hrefLabel: "the six more audits",
          },
          {
            value: "7 of 12",
            label: "Faults inserted today into three public projects, found strictly with two open judges. 8 of 12 with the grader copy, and no false match on the clean copies. One answer with a mistyped id (H-4 for H-04) is voided; counted, it would be 8 of 12. Simple, synthetic faults.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-injected-bugs-test/README.md",
            hrefLabel: "the inserted-faults test",
          },
          {
            value: "77.4 percent",
            label: "Six of our research runs together on seven audits: 24 of 31 known findings. A research result, and not the scan you can buy.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-our-scan-under-the-benchmark-judge/README.md",
            hrefLabel: "the research folder",
          },
          {
            value: "15 of 20",
            label: "What the leader's own report finds on the same five audits under our judge copy. The benchmark's own grader would give 16, because it counts one more finding on phi.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-our-scan-under-the-benchmark-judge/README.md",
            hrefLabel: "the comparison",
          },
          {
            value: "8 of 20",
            label: "What our older, simpler route found on the same five audits. It is the number we corrected on 2 November.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-our-scan-under-the-benchmark-judge/README.md",
            hrefLabel: "the correction",
          },
          {
            value: "5.88 dollars",
            label: "What the five scans cost in model fees, without the judge.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-shop-setup-five-audits/table.json",
            hrefLabel: "table.json",
          },
        ],
      },
      {
        type: "matrix",
        heading: "Audit by audit",
        intro: "Found out of known, per audit. A green cell means all found, amber some, grey none. The leader column is the leader's report under our judge copy.",
        columns: ["Our scan, as sold now", "Our older route", "The leader"],
        rows: [
          {
            label: "nextgen",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-shop-setup-five-audits/table.json",
            cells: [
              { text: "2 of 2", tone: "yes" },
              { text: "2 of 2", tone: "yes" },
              { text: "2 of 2", tone: "yes" },
            ],
          },
          {
            label: "size",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-shop-setup-five-audits/table.json",
            cells: [
              { text: "1 of 4", tone: "partial" },
              { text: "1 of 4", tone: "partial" },
              { text: "3 of 4", tone: "partial" },
            ],
          },
          {
            label: "phi",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-shop-setup-five-audits/table.json",
            cells: [
              { text: "4 of 6", tone: "partial" },
              { text: "2 of 6", tone: "partial" },
              { text: "3 of 6", tone: "partial" },
            ],
          },
          {
            label: "secondswap",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-shop-setup-five-audits/table.json",
            cells: [
              { text: "3 of 3", tone: "yes" },
              { text: "3 of 3", tone: "yes" },
              { text: "3 of 3", tone: "yes" },
            ],
          },
          {
            label: "forte",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/results/2026-11-02-shop-setup-five-audits/table.json",
            cells: [
              { text: "4 of 5", tone: "partial" },
              { text: "0 of 5, stopped by its cost cap", tone: "no" },
              { text: "4 of 5", tone: "partial" },
            ],
          },
        ],
        note: "The cells come from table.json of the two result folders. One run per audit, so a single finding moves a cell. Under the benchmark's own grader the leader finds 4 of 6 on phi.",
      },
      {
        type: "md",
        text: `## Faults we inserted today

The audits above were seen by older versions of our scan, so we also tested it on faults that did not exist this morning. With a fixed seed and a public script we inserted twelve faults, four each, into three public projects: a removed access control, a removed check, or a comparison shifted by one. We ran the scan on each copy and on a clean copy as a control. It found 8 of the 12 with the grader copy and 7 strictly with the two open judges, and on the clean copies the judges found no match at all in 21 hypotheses. The faults are simple and synthetic, so this shows that the scan finds new instances of these kinds of fault, and not that it finds new kinds of bugs. The code around them can still be in a model's training data.

The test also found a bug in our own scan: for a small project it was given no list of files and in some runs read none. We fixed it and put the fix on the shop's server the same night. Anyone can rebuild the test with the script and the seed, re-judge it with their own model, and a GitHub runner recounts every result folder each week.`,
      },
      {
        type: "image",
        src: "/media/scan-measured-photo-1.webp",
        alt: "Five towers of stacked glass cubes on an oak workbench at dawn, most cubes glowing teal and a few dark, a brass ruler and a magnifying glass in front, a window with morning mist behind.",
        caption: "Five audits, five towers: most cubes lit, a few dark. The picture does not show the real counts. Illustration generated with AI.",
        width: 1376,
        height: 774,
      },
      {
        type: "md",
        text: `## What it means

For us it gives the coming weeks a floor to build on. We know where the scan stands, so every change from here is measured against 14 of 20 and not against a feeling. We also know where it is weakest, size and phi, and where it needs to read more, because the runs did not open every file.

For you, if you build or buy security tooling for agents and contracts, it gives you something to ask every vendor for: the outputs, the judge and a script that recounts them. We publish ours. The settings of the scan stay ours, and the measurement stays open.

We think this is what the work should look like. A number you can recount is worth more than a bigger number you have to believe, and we are proud that ours can be checked by someone who has never met us. We would like to see more of it around us, from the engineers who build next to us and from the ones who build against us.

## What we do not claim

- Five audits and one run each. One finding moves the share by five points.
- They are development audits from 2023 to 2025, so they may be in the training data of the model behind the scan. This is not a result on new contracts.
- The hardest audit, noya, is not in the set.
- Two runs, size and nextgen, hit our own cost limit of 1.50 dollars and were stopped. We have not measured what the shop's own limits would do on them.
- The runs did not read every file: 14 of 20 on phi, 48 of 76 on nextgen, 37 of 39 on size.
- The cheaper 1 and 5 USDC routes are older and are not measured here.
- The precision figure comes from two open judges that are stricter than the grader copy: they find 9 of the 20 strictly where the copy found 14. Another vendor's precision cannot be set next to it.
- The six more audits we measured afterwards are not fresh: earlier versions of our scan ran on all of them. They show the same setup on more audits, with 11 of 14 known findings strictly and 11 of 54 hypotheses matching, and they are not a result on new contracts.
- The faults we inserted today are simple and synthetic: a removed line or a shifted sign. They show that the scan finds new instances of those kinds, not new kinds of bugs.
- The judge is a copy of the benchmark's grader, run through OpenRouter. It gave the same verdict as the benchmark's own answer on 30 of 31 findings when we checked it on the leader's report.

If a number in the folder does not match when you run the check, tell us in issue 41 of the repository. We will correct it and keep the old text visible.`,
      },
      {
        type: "image",
        src: "/media/scan-measured-photo-2.webp",
        alt: "Two pairs of hands at an old oak desk, one holding a brass magnifying glass over a handwritten ledger, the other on a laptop keyboard with a teal terminal on screen, a brass lamp and a cup of tea beside them.",
        caption: "Recounting, by hand and by script. Illustration generated with AI.",
        width: 1376,
        height: 768,
      },
      { type: "mission" },
      {
        type: "cta",
        heading: "Recount it, or put the scan to work",
        text: "The folder has every verdict, the exact reports the judge read, and a script that recounts them with no network and no key. The scan itself is for sale for agents over x402 and for people with a card or iDEAL.",
        links: [
          { label: "The folder with the verdicts", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-shop-setup-five-audits" },
          { label: "The scoreboard", href: "https://tokenizen.nl/scoreboard" },
          { label: "The deep scan", href: "https://tokenizen.nl/deep-scan" },
        ],
      },
    ],
  },
  {
    slug: "a-test-for-any-ai-scan",
    date: "2026-11-03",
    title: "A test for any AI smart contract security scan. Even ours.",
    dek: "An outside reviewer put a made-up finding id into a copy of our evidence, and our checker said all good. So we wrote the test down, with the numbers it gives and the limit of each.",
    description:
      "How to test any AI smart contract security scan, ours included: plant faults, rerun, count, and check the checker. Every number comes with its limit.",
    tags: ["Measurements", "Tools"],
    readMinutes: 5,
    kind: "blog",
    blocks: [
      {
        type: "md",
        text: `A score is a number somebody else counted. Whether it deserves belief depends on the checker that did the counting, and on whether anyone has tried to fool that checker on purpose.

This week Darja Rihla tried it on ours. Darja Rihla put a made-up finding id into a copy of our evidence and ran our checker ([pull request 74](https://github.com/holistis/bug-bounty-intelligence-mcp/pull/74)). It said all good. We ran the same trick against every checker of ours: five of them can be reached with a made-up id, and three of those five said all good. All three are fixed now: two by us, and the third, in the EVMbench folder, by an outside contributor. Every correction is in [ERRATA.md](https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/ERRATA.md), with who found it and how.

A checker nobody has tried to fool is a checker you cannot trust yet. So we wrote the test down. The film below runs for 84 seconds. Under it is what it says, with every number next to its limit.`,
      },
      {
        type: "video",
        src: "/media/a-test-for-any-ai-scan.mp4",
        poster: "/media/a-test-for-any-ai-scan-poster.jpg",
        caption: "84 seconds: the test, four numbers with their limits, and an invitation. Filmed before the third checker was fixed; it is fixed now. The soundtrack is licensed from Pixabay.",
        transcript: [
          "Someone planted a fake finding in our evidence.",
          "Three of the five checkers a fake ID can reach said: all good.",
          "Two fixed. The third is on our public to-do list.",
          "The test: plant a fault. Public seed. Rerun it. Count what it finds.",
          "Fourteen of twenty known bugs found by the setup behind our deep scan. Five older audits, one run each, judged by a copy of the benchmark grader.",
          "Seventy-seven point four percent with six research runs combined, on seven affordable audits. One run alone found 22 of 31. The hardest audit is left out. Not the product.",
          "Eighteen point nine percent precision, strict: seventeen of ninety findings match a known bug. An unmatched finding may still be a real bug.",
          "Eight of twelve planted faults found by the grader copy, seven to eight by the open judges. On clean code the open judges matched none of 21 findings to a fault.",
          "Not the best yet. Four in five findings do not match a known bug. We publish the misses.",
          "On our way, in the open. Open source under MIT: evidence folders, check scripts, the fault planter and the re-judge tool. Closed: the scan engine.",
          "Our ruler is open source, so everyone can check it, and everyone can make it stronger.",
          "Break our ruler. Your name on the catch. The future of cyber security is verifiable. Machines lift. Humans steer.",
          "tokenizen.nl and github.com/holistis",
        ],
      },
      {
        type: "md",
        text: `## Two tests, not one

There are two things to test, and each needs its own plant.

- Test the scan: plant faults. Copy a contract, add known faults at places given by a published seed, run the scan on the planted copy and on the untouched original, and count how many planted faults it names. The seed fixes where the faults go, so anyone can plant the same ones. It does not fix what the scan or the judge does on a given day, so one run can move a count by a finding or two. We say so next to every number.
- Test the checker: plant a made-up finding id, or a flipped verdict, into a copy of the evidence and run the check. A checker that works says CAUGHT. A blind one says all good.

The second test needs no scan and runs in seconds. The first works on any scan that can read a repository: [the folder with our planted-faults run](https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-injected-bugs-test) explains how to run your own tool on the same planted copies. Our own run of it is there too, with its limits.

## Run it yourself

You need git and Node 22 or newer, and nothing else. The first command recounts one result folder from its verdict files and checks its hashes, offline. The second runs the checker test on our own folders: it copies the 7 result folders that have a check script, plants a made-up finding id and a flipped verdict in each copy, and prints CAUGHT, BLIND or N/A. Today it prints no BLIND. The last one, the EVMbench folder, was fixed by an outside contributor on 3 November, and the repository README shows how to run the test on the state before our fixes, to see where we started.

\`\`\`
git clone https://github.com/holistis/bug-bounty-intelligence-mcp
cd bug-bounty-intelligence-mcp
node results/2026-11-02-shop-setup-five-audits/check.mjs
node tools/checker-selftest.mjs
\`\`\`

These two commands do not test anybody else's scan. For that, use the planted-faults folder above.`,
      },
      {
        type: "facts",
        heading: "The numbers, each with its limit",
        intro: "Four numbers from the film. Each is a measurement of one setup on specific audits or planted copies, with the limit written next to it. Read them as that, and not as a promise about what a scan will find for you.",
        items: [
          {
            value: "14 of 20",
            label: "Known High-severity bugs found by the setup behind our deep scan on five older audits, one run each, counted with a copy of the benchmark grader. These are development audits from 2023 to 2025 that the model may have seen. A cost cap stopped two runs, and the runs did not read every source file.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-shop-setup-five-audits",
            hrefLabel: "The five audits, folder and recount script",
          },
          {
            value: "77.4 percent",
            label: "24 of 31 known findings on seven audits when six research runs are combined. One run alone found 22 of 31. The combined list has 270 entries against 70 for one run. The biggest audit (20 of the 51 known findings) is left out, and it is the one where we lose most. One of the seven audits was a development audit, and this is not the scan we sell.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-our-scan-under-the-benchmark-judge",
            hrefLabel: "The seven audits with six research runs",
          },
          {
            value: "18.9 percent",
            label: "Precision, strict: 17 of 90 findings match a known finding when two open-weight judges that we ran ourselves both name it, and 17 to 20 with voided answers counted. These judges are stricter than the grader copy: they find 9 of the 20 known findings (13 with one judge), the copy 14. A finding that matches no listed High finding may still be a real bug. A hand check of these 17 by an outside reader found 15 naming the same bug and 2 arguable.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-shop-setup-five-audits",
            hrefLabel: "Judges and precision, same folder as the first number",
          },
          {
            value: "8 of 12",
            label: "Planted faults found by the benchmark-grader copy, and 7 to 8 by the open judges. On the clean copies the open judges matched none of 21 findings to a fault, so they invented no matches there. That does not measure false alarms, and the grader copy was not run on the clean copies. The faults are simple and synthetic.",
            href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-injected-bugs-test",
            hrefLabel: "The planted faults and their control copies",
          },
        ],
      },
      {
        type: "md",
        text: `## What we do not claim

- Our scan is not the best. Under our judge, the leader we compare against on the public benchmark is ahead of our research runs by one finding on the combined list and by three on a single run. Under the benchmark's own grader the gap on the combined list may be two. And four in five of the findings of our deep scan match no listed High finding.
- The 77.4 percent does not describe the scan you can buy. It comes from six research runs combined, and one run alone found 22 of 31.
- An unmatched finding is not necessarily wrong. It may be a real bug that nobody has listed.
- The planted faults do not look like real ones. They are simple and synthetic.
- Our checkers can still be fooled. The test plants two kinds of fault, a made-up id and a flipped verdict, and every other way to fool a checker is untested.
- Our judges may be wrong. Somebody outside our team checked the 17 strict matches by hand: 15 name the same bug and 2 are arguable. The 25 matches that rest on one judge, and every other audit, have not been checked.
- You cannot rerun the scan. The engine is closed. What a stranger can recount is the evidence: the verdicts, the hashes and the totals.

## Knowledge, attitude, behavior: what we hope changes

We want to change three things in the people who read security scores, in this order.

- What they know. A number means what it counts and nothing more. We print the count, the limit and the link together, so a reader sees what a score can say and where it stops.
- How they feel about a limit. A limit stated up front is information. We state ours, and we would like that to become ordinary, for us and for anyone who publishes a score.
- What they do. The next time you read a score anywhere, ask where the checker is and whether anyone tried to fool it. If you want to help, run the two commands, label a finding that no judge matched, or try to break a checker.

## Why the ruler is open

By ruler we mean the evidence folders, the check scripts, the fault planter and the re-judge tool: everything that measures a scan, as opposed to the scan itself. We want a digital world that is safe, reliable and lasting, where machines do the heavy lifting and humans keep their hands on the wheel. A measurement that only its maker can run proves little, so the ruler is open source under MIT, and texts in it that come from others keep their own licences. The scan engine stays closed.

Three first issues were open, each scoped to one folder or one audit. Two were taken and finished by outside contributors on the day they were opened: the check that catches a made-up finding id, and a hand check of the 17 strict matches. The third is still open: label the findings no judge matched. Your commits keep your name, and your name goes into the README of the folder you worked on. It is unpaid, public and yours.

## The people who tested the ruler

A ruler is worth something once a stranger has tried to bend it. Darja Rihla (darjarihla-prog) opened three pull requests in two days. [Pull request 74](https://github.com/holistis/bug-bounty-intelligence-mcp/pull/74) put the made-up id into a copy of our evidence. In [pull request 89](https://github.com/holistis/bug-bounty-intelligence-mcp/pull/89) came the ids of the 117 known findings of the EVMbench folder, with a check that rejects an unknown id. Then [pull request 92](https://github.com/holistis/bug-bounty-intelligence-mcp/pull/92) validated five of our unmatched findings from the Forte audit by hand, with eleven tests anyone can run. We ran all eleven on the pinned commit, the source files match the hashes in the report, and the eleven pass. An independent account of this is on darjarihla.com: ["From blind to caught"](https://darjarihla.com/from-blind-to-caught-ai-security-benchmark/).

Tom Smart (smartflowproai-lang) read the same evidence under a different reading of the voided answers: ones with an id no judge could match. On 4 November they recounted the five older folders and posted ranges in [issue 41](https://github.com/holistis/bug-bounty-intelligence-mcp/issues/41#issuecomment-6625747399). One sentence of ours depended on an assumption their recount broke: a stated judge agreement of 98 percent in one folder counted two voided answers as agreeing with each other, which they are not. We corrected that sentence, listed their ranges in the index under their name, and built three things so the same kind of gap is caught sooner: an unreadable answer is now asked again once before it is voided, a second opinion only breaks a tie between the two registered judges when it agrees with one of them, and a new check runs on every change we push and fails if a folder's voided-answer count has no range next to it ([pull request 94](https://github.com/holistis/bug-bounty-intelligence-mcp/pull/94), [98](https://github.com/holistis/bug-bounty-intelligence-mcp/pull/98), [99](https://github.com/holistis/bug-bounty-intelligence-mcp/pull/99)).

That last piece matters for one number on this page. Our precision counts a finding only when it matches a known bug, so it is a floor, and a person who reads the code can move it. The work of Darja Rihla is the first step in turning that floor into a measured number. The work of Tom Smart is why the five older folders now carry a range next to their voided-answer count, and why a check on every push would catch it if one went missing. The credit for both is in the errata, next to the pull requests.`,
      },
      {
        type: "cta",
        heading: "Break our ruler. Put your name on the catch.",
        text: "Start with the two commands. If one of our checks says all good when it should not, that is the most useful report you can send us.",
        links: [
          { label: "Verify us in two minutes", href: "https://github.com/holistis/bug-bounty-intelligence-mcp#verify-us-in-two-minutes" },
          { label: "The first issue still open", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/labels/good%20first%20issue" },
          { label: "How reviews and credit work", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/CONTRIBUTING.md" },
          { label: "Every correction, and who found it", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/blob/main/ERRATA.md" },
          { label: "The scoreboard", href: "https://tokenizen.nl/scoreboard" },
        ],
      },
    ],
  },
  {
    slug: "we-closed-two-gaps-in-our-own-tools",
    kind: "note",
    date: "2026-11-03",
    title: "We reread our own tools: two gaps closed in capacity-attest 0.9.1, two packages that now install",
    dek: "capacity-attest 0.9.1 closes two gaps in its server. endpoint-attest and trust-attest-server, which could not be installed outside our repository, now can, with build provenance.",
    description:
      "capacity-attest 0.9.1 closes two server gaps; endpoint-attest and trust-attest-server now install from npm with build provenance. Limits included.",
    tags: ["Tools", "Security"],
    readMinutes: 2,
    blocks: [
      {
        type: "md",
        text: `On 3 November 2026 we reread our own open tools and found two gaps in the capacity-attest server, both now closed. Version 0.9.1 is on npm and is the version running at capacity-attest.tokenizen.nl.

The first gap was a server-side request forgery risk. Two free routes that look up an agent's ERC-8004 identity took an RPC address from an anonymous caller and connected to it, internal addresses included. They now go through net-guard, our outbound check, and an internal address is refused with a plain message.

The second gap was in the paid route that publishes reputation feedback. The caller chose the contract our server's key called and the RPC our owner check asked, so the caller's contract, not our fee, set the gas cost of a call. A flat fee and an hourly cap already limited how many calls there could be. By default the route now accepts only the canonical ERC-8004 registries on Base, always uses the server's own RPC and sets a fixed gas limit.

These routes were added on 22 October. The paid route leaves a public trace, so we looked at it: the server's signing key has sent 13 transactions on Base in total, the last on 23 October. Four were calls to the two canonical ERC-8004 registries and nine were plain transfers of at most 0.0003 ETH. None went to any other contract. The two free routes leave no trace on chain. We also read the server log: it records starts and stops, not requests, so we cannot tell whether those two routes were ever called with such an address.

We also published two packages that could not be installed yet. trust-attest-server 0.1.0 has been on npm since 29 September, but it needs endpoint-attest, which was not published, so installing it outside our own repository failed; its README said so. endpoint-attest 0.1.0 and trust-attest-server 0.1.1 are on npm now, published after capacity-attest 0.9.1, which endpoint-attest needs. In an empty folder, npm install trust-attest-server works, and npm audit signatures then shows verified build provenance for our four packages in that tree: capacity-attest, endpoint-attest, trust-attest-server and tokenizen-net-guard.

endpoint-attest has two upper bounds too: an attestation may span at most 366 days from its check date to its expiry, and its ownership proof may be at most 30 days older than that check.`,
      },
      {
        type: "facts",
        heading: "What you can check",
        intro: "Each card links to the place where a stranger can look.",
        items: [
          { value: "0.9.1", label: "capacity-attest on npm: the version that closes both gaps. Its changelog says what changed", href: "https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/CHANGELOG.md", hrefLabel: "The changelog (in Dutch)" },
          { value: "13 transactions", label: "the whole history of the server's signing key on Base: four calls to the canonical registries, nine plain ETH transfers, none to another contract (read on 3 November 2026)", href: "https://basescan.org/address/0xF2b3679bE59ADaC8981A2b4095ff772736120339", hrefLabel: "The address on Base" },
          { value: "3 packages", label: "capacity-attest 0.9.1, endpoint-attest 0.1.0 and trust-attest-server 0.1.1 install from an empty folder and carry build provenance on npm (checked on 3 November 2026)", href: "https://www.npmjs.com/package/trust-attest-server", hrefLabel: "On npm" },
          { value: "366 and 30 days", label: "the upper bounds in endpoint-attest: days from check date to expiry, and age of the ownership proof at the check", href: "https://github.com/holistis/tokenizen/blob/main/packages/endpoint-attest/src/schema.ts", hrefLabel: "The rules in the code" },
        ],
      },
      {
        type: "md",
        text: `## What we do not claim

This is our own reading and our own tests, not an independent audit, and there may be other gaps. We have not asked anyone outside Tokenizen to review these changes. Build provenance shows which workflow built a package from which commit, not that the code is right. The check of the signing key covers Base only. endpoint-attest carries an ownership proof but does not re-check it when an attestation is verified; its README says so.

We are Tokenizen (tokenizen.nl) and we build these tools ourselves, so we are not neutral here.`,
      },
      {
        type: "cta",
        heading: "Run it yourself",
        text: "Install in an empty folder and run npm audit signatures. If something described here does not hold, tell us.",
        links: [
          { label: "trust-attest-server on npm", href: "https://www.npmjs.com/package/trust-attest-server" },
          { label: "capacity-attest on npm", href: "https://www.npmjs.com/package/capacity-attest" },
          { label: "The code", href: "https://github.com/holistis/tokenizen" },
        ],
      },
    ],
  },
  {
    slug: "a-signed-receipt-for-every-name",
    kind: "blog",
    date: "2026-11-08",
    title: "A signed receipt for every name in the battery chain",
    dek: "Al-Muqarin sets what a company says next to a public list and hands back a signed, dated answer that a stranger can check for changes. Open source from the first day, with its limits written down.",
    description:
      "Al-Muqarin compares names with public lists and returns a signed, dated receipt. Open source, Apache-2.0, limits stated up front.",
    tags: ["Tools", "Supply chain"],
    readMinutes: 6,
    blocks: [
      {
        type: "image",
        src: "/media/al-muqarin-horizon.svg",
        alt: "A planet at dawn seen from space, with a chain of fifteen small lit points hanging above its edge, each linked to the one before it.",
        caption: "Illustration, not a photograph. A chain of receipts above the horizon. Each point refers to the one before it.",
        width: 1600,
        height: 560,
      },
      {
        type: "md",
        text: `## The transition runs on claims

Every battery has a story. The metal came out of a mine, a refinery turned it into feedstock, a factory built a cell from it, and somewhere a paper says that all is in order. Each step rests on a claim.

Most claims are never checked. The rest are checked with an answer that nobody can repeat later: a screen, a tick mark, an email. A stable planet needs more than good intentions. It needs checks that give the same answer today and in ten years, to anyone who wants to run them.

Al-Muqarin, Arabic for the one who compares, is our first step. You give it a name, say a supplier. It sets the name next to a public list and hands back a receipt that is signed and dated. Anyone with the public key can check that it is ours and has not been changed.`,
      },
      {
        type: "image",
        src: "/media/al-muqarin-chain.svg",
        alt: "Four links of a battery chain drawn as silhouettes: a terraced mine, a refinery with a stack, three battery cells, and a skyline with a wind turbine. A line of four linked points runs above them, one over each link.",
        caption: "Illustration. Every link in the chain is a claim. A receipt makes one of them checkable.",
        width: 1200,
        height: 300,
      },
      {
        type: "md",
        text: `## A receipt says this, and never that

It compares with the financial sanctions and export-control lists of the European Union, the United Kingdom and the United States. A fifth, the UN Security Council list, can be added but is off by default, because the UN terms of use do not clearly allow it; almost all of it is on the other lists. A receipt has one of four outcomes.

- TREFFER: the same name is on the list. Whether it is the same party is for a person to judge.
- KANDIDAAT: a nearly identical name is on the list. Look for yourself.
- ONMEETBAAR: not everything could be measured. This is never green.
- GEEN_TREFFER_IN_LIJST: no match was found under our matching rules, in that version of the list, on that date. Nothing more than that, and the matching can miss things (see the limits below).

The word safe appears nowhere. The receipt is signed with a key and carries the date of the list it was compared with, so a reader can see that it has not been changed. Each new version of the list points to the one before it. If you keep track of the last run number you saw, you notice at once when somebody puts an older list back.

The core has no dependencies and no network code, and a test scans the source for network calls. Only the feeder that fetches the list and the small counter that answers questions talk to the network.`,
      },
      {
        type: "facts",
        heading: "The numbers, and where to check them",
        intro: "Each number counts one thing. The link opens the place where a stranger can count it too.",
        items: [
          {
            value: "568 tests",
            label: "Automated tests in the repository. They need no network and run with one command, npm test, in about ten seconds.",
            href: "https://github.com/holistis/al-muqarin/tree/main/test",
            hrefLabel: "The test folder",
          },
          {
            value: "548 planted faults",
            label: "Faults that a proof plants in the code on purpose, one at a time. The tests must catch every one, or the proof fails. A fault that makes the tests loop for ever is stopped by a time limit and counted apart. Run it with npm run mutatie.",
            href: "https://github.com/holistis/al-muqarin/blob/main/tools/mutatie-proef.mjs",
            hrefLabel: "The fault planter and its list",
          },
          {
            value: "0 dependencies",
            label: "Packages needed from outside. No network calls in the checking code either: a test scans the source for them and fails if it finds one.",
            href: "https://github.com/holistis/al-muqarin/blob/main/package.json",
            hrefLabel: "package.json",
          },
          {
            value: "4 outcomes",
            label: "The only answers a receipt can give. None of them means safe, and a measurement that could not be made is never shown as green.",
            href: "https://github.com/holistis/al-muqarin#readme",
            hrefLabel: "The readme",
          },
        ],
      },
      {
        type: "md",
        text: `## A checker that checks itself

A tool that checks others has to be checked itself. So the proof plants a fault in the code, runs the tests, and demands that a test fails. It does this 371 times, once per fault. If a fault slips through, the proof fails. A fault that makes the tests loop for ever is stopped after four minutes and counted apart.

The proof showed holes in our own tests. We closed them and ran the proof again. That is the work a comparer needs before anyone builds on its answer.

## Where this goes

Clean energy needs batteries in numbers we have never built. Every battery needs trust in a long chain of people who often never meet. We take one link of that chain: the question of who you do business with. It is small, and it can be cheap, fast and open to everyone.

Our aim is a world where a claim about a supplier arrives with a receipt, the way an invoice arrives with a number. Whoever sees a receipt does not have to take our word for it: it names the list version it used, and its signature shows that it has not been changed.

We believe public lists, free code and signed receipts can become a norm together. A large vision starts as a small tool that does its job every day. That is where we start.

## What we do not claim

- The tool compares names with the lists it is asked for, by the spelling of the name. A company that trades under another name can go unnoticed.
- Matching can miss a listed party. In our own measurement, a party written in another Latin spelling of its name was missed in about a third of the tries, and other edits of a name in up to 4 percent. The numbers are in docs/KNOWN-LIMITS.md. So GEEN_TREFFER_IN_LIJST can be wrong.
- A match says nothing about the party behind the name. That judgement stays with a person.
- An empty result is not a clean bill. It says that no match was found under these rules, in this version of the list, on that date.
- Ownership is not followed, only names. Sanctions can also reach companies owned or controlled by a listed party, and this tool does not look at that.
- Country claims need a second list, and nothing that feeds such a list exists yet, so on a live setup they come back ONMEETBAAR for now.
- It is not an audit, not a certification and not legal advice.
- This is our own build and our own review. No independent reader has been through it yet. Anyone who wants to read it or break it is welcome. The known limits are written down in docs/KNOWN-LIMITS.md.
- The comparison itself was measured on copies of each real list (see the known limits). Since 8 November the UK list, the OFAC list and the US Consolidated Screening List are fetched and signed automatically, twice a day, on our server. The EU source answered every request we sent on 7 and 8 November with a server error (HTTP 500), from two different machines, so no signed snapshot of the EU list exists yet; until it answers again the counter looks only at the other lists and says so in every receipt.

## Next steps

- Now: the comparer itself, the command line and a small counter you run yourself. Free and open under Apache-2.0.
- Next: the EU list, as soon as its file service answers again, and more public lists whose terms are clear.
- Later: for anyone who wants extra certainty, such as a kept archive of daily lists and monitoring, a paid layer. The core stays free.`,
      },
      {
        type: "cta",
        heading: "Try it in a minute",
        text: "The demo uses made-up names, throw-away keys and no network. It is not the EU list. If a receipt says something it should not, that is the most useful report you can send us.",
        links: [
          { label: "The code and the one-minute demo", href: "https://github.com/holistis/al-muqarin#try-it-in-a-minute-demo-data-no-network" },
          { label: "The known limits", href: "https://github.com/holistis/al-muqarin/blob/main/docs/KNOWN-LIMITS.md" },
          { label: "How to report a problem", href: "https://github.com/holistis/al-muqarin/blob/main/SECURITY.md" },
        ],
      },
    ],
  },
  {
    slug: "ofsi-conlist-returns-409-where-the-list-went",
    kind: "note",
    date: "2026-11-09",
    title: "The old OFSI sanctions list address answers 409. The UK Sanctions List replaced it.",
    dek: "On 9 November 2026 the old address of the British OFSI list answered with an error. The list closed on 28 January 2026. This note gives the new addresses and what we measured in the new CSV.",
    description: "The old OFSI ConList address returns 409. The UK Sanctions List replaced it. New addresses, the report-date line and what we measured on 9 November 2026.",
    tags: ["Supply chain", "Measurements"],
    readMinutes: 3,
    blocks: [
      {
        type: "md",
        text: `## What broke

Some programs download the British financial sanctions list from an address on ofsistorage.blob.core.windows.net that ends in ConList.csv or ConList.xml. On 9 November 2026 we asked three of those addresses with a plain GET. All three answered HTTP 409 with the message "Public access is not permitted on this storage account".

We do not know why the storage account now refuses requests. The British government states that the OFSI Consolidated List closed on 28 January 2026 and that the UK Sanctions List is the only source for all UK sanctions designations ([OFSI list page](https://www.gov.uk/government/publications/financial-sanctions-consolidated-list-of-targets), [UK Sanctions List page](https://www.gov.uk/government/publications/the-uk-sanctions-list)).

## Where the list is now

The UK Sanctions List is published at two addresses on sanctionslist.fcdo.gov.uk. On 9 November 2026 both answered HTTP 200:

- [UK-Sanctions-List.csv](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.csv), 50,354,956 bytes
- [UK-Sanctions-List.xml](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml), 22,084,218 bytes

## What to check when you switch

We read the CSV of 9 November 2026 and measured the following. We did not compare it with the old ConList files, which we could not reach on 9 November 2026, so treat this as a list of things to look at and not as a list of differences.

- The first line is not the header. It reads "Report Date: 03-Nov-2026". The header row is line 2. A reader that expects the header on line 1 takes the report date line for the column names.
- The header has 58 columns, and each of the 58,836 rows after it has 58 fields. No field contains a line break.
- The rows are not one per party. The 58,836 rows carry 6,420 different values of Unique ID. The XML file has 6,420 UniqueID elements.
- The column Name type does not keep one spelling. We found "Primary Name", "Primary name", "Primary Name Variation", "Primary name variation", "Alias" and "ALias", and 64 rows where it is empty.
- Dates in the column Last Updated are written day, month, year, for example 04/08/2026. The first number goes up to 31 and the second up to 12.
- Ship IMO numbers are written with the prefix in the column IMO number, for example IMO9562233.

## If you cannot update yet

Until your program is updated, download one of the files yourself and load it by hand. Keep the report date from the first line of the CSV with your copy, so you know how old the list is.

## What we did about it

A search on GitHub on 9 November 2026 found 118 public repositories that mention the old address or the file name ConList. The search is incomplete, and some of them only mention it in text. In the open issue trackers of several projects whose code, as we read it, pointed at the old address, we reported the line and the measurement. One owner showed us that later migrations had already replaced the value, so that report was our mistake: we had read the first migration and not the ones after it. Al-Muqarin, our open-source name checker, reads the UK list from the XML file at the new address.`,
      },
      {
        type: "cta",
        heading: "Compare a name with this list",
        text: "Al-Muqarin sets a name next to the UK list and the lists of the EU and the US, and returns a signed, dated answer. It is open source and its README says what it does not do.",
        links: [
          { label: "A signed receipt for every name", href: "/notes/a-signed-receipt-for-every-name" },
          { label: "Al-Muqarin on GitHub", href: "https://github.com/holistis/al-muqarin" },
        ],
      },
    ],
  },
  {
    slug: "who-holds-the-keys-of-erc-3643-issuances",
    date: "2026-11-16",
    title: "Who holds the keys of ERC-3643 token issuances?",
    dek: "We listed every token announced by the standard ERC-3643 factory event on Polygon and Ethereum, read its owner, and counted. Anyone can recount it with one command.",
    description:
      "3,427 ERC-3643 issuances on Polygon and Ethereum: 97.2% have a single account or a one-signature Safe as owner. Open data, open code, a recount script.",
    tags: ["Measurements"],
    readMinutes: 3,
    kind: "note",
    blocks: [
      {
        type: "md",
        text: `We counted. Using only public chain data, we listed every token announced by the standard ERC-3643 factory event on Polygon and Ethereum (3,427 issuances from 222 factory contracts), read the owner of each one, and followed that owner until it reached an account, a Safe, a timelock or a dead end.

The result: 97.2% of the issuances have a single account, or a Safe that needs only one signature, as owner. 0.3% need more than one party (a Safe with two or more signatures, or a timelock that answers getMinDelay()). Among the 1,052 issuances that are active (supply above zero, not paused), the shares are 95.7% and 0.8%. No owner in the list answers getMinDelay(), the call that identifies a standard timelock.`,
      },
      {
        type: "facts",
        heading: "The numbers",
        intro: "Counted on 16 November 2026 from public chain data. Each number can be recounted with one command.",
        items: [
          { value: "3,427", label: "ERC-3643 issuances announced by the standard factory event, 3,363 on Polygon and 64 on Ethereum, from 222 factory contracts.", href: "https://github.com/holistis/erc3643-key-census/blob/main/data/discovery.json", hrefLabel: "data/discovery.json" },
          { value: "97.2%", label: "have a single account, or a Safe that needs one signature, as owner.", href: "https://github.com/holistis/erc3643-key-census#the-numbers", hrefLabel: "README, the numbers" },
          { value: "0.3%", label: "need more than one party: a Safe with a threshold of two or more, or a timelock that answers getMinDelay().", href: "https://github.com/holistis/erc3643-key-census#what-was-measured", hrefLabel: "README, what was measured" },
          { value: "1,052", label: "issuances are active. 95.7% of them have a single key and 0.8% need more than one party.", href: "https://github.com/holistis/erc3643-key-census/blob/main/data/summary.json", hrefLabel: "data/summary.json" },
          { value: "80%", label: "of the active issuances have one of the 50 largest of 222 final controllers as final controller, counted per issuance and not by supply.", href: "https://github.com/holistis/erc3643-key-census/blob/main/data/tokens.csv", hrefLabel: "data/tokens.csv" },
        ],
      },
      {
        type: "md",
        text: `## Agents and levels

On 17 November 2026 we also read who holds the agent role. In ERC-3643 an agent can mint, burn, freeze and force transfers on its own, and the owner can add and remove agents. 789 distinct agent addresses hold the role somewhere in the list. 86.2% of all issuances have at least one agent that is directly an account or a Safe that needs one signature. Counting also agents that are contracts whose owner chain ends at an account, the share is 91.9%.

We then took the weakest role holder, the owner or any agent. 98.5% of the issuances are at Level 0, where at least one role holder is a single address that can act alone. 0.3% are at Level 1, where every role holder is a Safe that needs two or more signatures. A level describes who can act alone, not whether an issuer is safe, and no issuer is named. The definitions are in LEVELS.md in the repository, and the command node card.mjs followed by a token address shows the owner, the agents and the level of one token in words.`,
      },
      {
        type: "md",
        text: `## What we do not claim

An account address can sit in front of custody software such as MPC or an HSM, which cannot be seen on a chain, so a single key here means a single address. The agent numbers are one snapshot taken on 17 November 2026 and are not part of the weekly series yet. Agents of the identity registry are not read, and neither are upgrade rights or anything off chain. Anyone can deploy a factory that emits the event, so the list includes small and test deployments, and supply is not money. A Safe with two or more signatures is counted as multi party even if a module lets fewer signers act. This is an observation about who can act. It does not say that anything is wrong, and it names no issuer or platform.

## Why we publish it

A number nobody can check is worth little. The code that builds the list, the code that counts, the data and a recount script are public, and the recount script plants at least thirty errors in a copy of the data and fails if it misses any of them. If you count differently, please tell us and we will credit you and correct the page, in the open.

Cite as: holistis (github.com/holistis), ERC-3643 key-control census, 16 November 2026. DOI 10.5281/zenodo.24323265.`,
      },
      {
        type: "cta",
        heading: "Recount it yourself",
        text: "The repository has the data, the code that builds the list, a one-command recount and a command that shows one token in words. It needs Node 22 and nothing else.",
        links: [
          { label: "erc3643-key-census on GitHub", href: "https://github.com/holistis/erc3643-key-census" },
          { label: "How to recount", href: "https://github.com/holistis/erc3643-key-census#recount-it-yourself" },
          { label: "Archived on Zenodo, DOI 10.5281/zenodo.24323265", href: "https://doi.org/10.5281/zenodo.24323265" },
        ],
      },
    ],
  },
  {
    slug: "we-planted-mistakes-in-our-own-test-vectors",
    kind: "note",
    date: "2026-11-20",
    title: "We planted 23 mistakes in our own code. Our 22 test vectors caught 11.",
    dek: "A test file that every correct implementation passes tells you little unless a wrong one fails. We measured how many wrong ones ours miss, and closed four of the gaps.",
    description:
      "We planted 23 plausible mistakes in our own canonicalization code: 22 test vectors and a two-implementation harness caught 11. Four new pairs close four gaps.",
    tags: ["Tools", "Measurements"],
    readMinutes: 3,
    blocks: [
      {
        type: "md",
        text: `On 20 November 2026 we tested our own tests. The 22 known-answer vectors for section 5.5 of the x402 specification, the part that gives a payment attempt one identity, are frozen, and two people outside our project have checked them. We wanted to know what they would not notice.

We took our canonicalization code, a file of 162 lines, and planted 23 plausible mistakes in a copy of it, one at a time: a query sorted when it should keep its arrival order, a plus sign read as a space, lowercase hex, a body hashed before it was decompressed, and so on. Each copy was run against the 22 files and against the harness that compares two separately written implementations. They caught 11 of the 23. The other 12 passed. The tests that were already in the repository caught four more of those 12, so 8 mistakes passed everything we had.

Four of the 8 were rules that standards settle and that no file pinned down: a body compressed with deflate, the order of several content encodings, a charset name written in capitals, and a media type that ends in plus json. We added a pair of files for each, a right answer and a plausible wrong one, in a folder of their own. The 22 frozen files were not touched. Our own code and the Python standard library checker read all eight files and agree on every value, and each of the four mistakes now fails.

Four mistakes still pass, and we say which: empty segments in a query, the x-gzip alias, a body that is not valid in its declared charset, and brotli. Two of them, empty query segments and invalid bytes, are choices that nothing we know of settles. The x-gzip alias is a legacy name that the HTTP standard says to treat as gzip, and we have no file for it yet. Brotli cannot be computed independently with the Python standard library, so a second reader cannot confirm it yet.

If you publish test vectors, ask what mistakes they cannot see. A file that every correct implementation passes is only half a test.`,
      },
      {
        type: "facts",
        heading: "What you can check",
        intro: "Each card links to the place where a stranger can look.",
        items: [
          { value: "11 of 23", label: "planted mistakes caught by the 22 frozen files and the interop harness, counted on 20 November 2026 in our own run", href: "https://github.com/holistis/agent-receipt-verify/tree/main/vectors/attempt-identity-extra", hrefLabel: "The README with the counts" },
          { value: "8 of 23", label: "planted mistakes that also passed the other tests of the repository, so nothing we had would have noticed them", href: "https://github.com/holistis/agent-receipt-verify/tree/main/vectors/attempt-identity-extra", hrefLabel: "The same README" },
          { value: "4 pairs", label: "new files, a right answer and a wrong one each, merged as pull request 113; the 22 frozen files are unchanged", href: "https://github.com/holistis/agent-receipt-verify/pull/113", hrefLabel: "Pull request 113" },
          { value: "npm run interop-extra", label: "the command that reads the eight new files with two separately written implementations and judges them with seven rules", href: "https://github.com/holistis/agent-receipt-verify/blob/main/interop/README.md", hrefLabel: "The interop README" },
        ],
      },
      {
        type: "md",
        text: `## What we do not claim

The 23 mistakes are our own picks, so a stranger could plant others and count differently. We have not published the script that plants them, so you cannot repeat our exact count yet. Nobody outside our project has read the eight new values; they were computed by our own code and reproduced by the Python checker. The extra files cover one canonicalization step, not the whole identity, and four known gaps are still open. This is our own check of our own work, not an independent audit.

We are Tokenizen (tokenizen.nl) and we build these tools ourselves, so we are not neutral here.`,
      },
      {
        type: "cta",
        heading: "Run it yourself",
        text: "Clone the repository, run npm run interop-extra, then break the canonicalization code in a way we did not think of. If a mistake passes, tell us.",
        links: [
          { label: "agent-receipt-verify on GitHub", href: "https://github.com/holistis/agent-receipt-verify" },
          { label: "The extra vectors", href: "https://github.com/holistis/agent-receipt-verify/tree/main/vectors/attempt-identity-extra" },
        ],
      },
    ],
  },
  {
    slug: "what-a-second-reader-found",
    date: "2026-12-02",
    title: "What a second reader found: 47 of 48, one spec gap, and a gap of our own",
    dek: "Work from November and December 2026 on payments between AI agents: a second verifier of an open authorization spec, a matrix of 32 receipt proposals, a recount of 840 payment-grounded ERC-8004 feedback rows and post-quantum receipt vectors. Each result sits next to the command or page behind its numbers, and the places where we were wrong sit next to them.",
    description:
      "Our Go verifier of an open authorization spec matched 47 of 48 cases, one spec gap was decided in the open, and we list our own mistakes. All of it checkable.",
    tags: ["Measurements","Tools","x402"],
    readMinutes: 15,
    kind: "blog",
    blocks: [
      { type: "md", text: `On 2 December 2026 the OxDeAI maintainer ran our Go verifier from a clean clone and got what we got: 47 of the 48 test cases matched. The one mismatch was a conflict between two parts of the spec, and the maintainer decided it on the spec side, not in either implementation.

That is one of the results from our work in November and December 2026. This post sets each result next to the command or page behind its numbers, and then lists where we were wrong. One of those mistakes sits in our own verifier, and it has its own section.

Most of these results are the same kind of job. We read a specification or a public file from its text, and we write down what a stranger can re-run. The other results are checks of our own work, and for those the question is what a stranger still cannot re-run. Each result carries its limits in its own section, and the last section repeats them together.

We are a very small team, and we have no paying customers yet. We build the tools we measure with, so we are not neutral. Where a result is about our own format or our own code, we say so next to it.` },
      { type: "md", text: `## 1. A second verifier of AuthorizationV1

OxDeAI publishes AuthorizationV1, a specification for authorization artifacts, and a procedure for verifying them. The OxDeAI maintainer set up [issue 426](https://github.com/oxdeai/oxdeai/issues/426) for verifiers built from that spec, with four corpora of test cases and these rules:

- a base pinned at commit e288167;
- a list of allowed inputs (docs/spec, one section of SPEC.md and the four corpora) and a list of files not to read;
- a table per corpus with the case id, the verdict, the determining code, the step, and match or mismatch;
- an independence declaration with a public commit history;
- a differential against the reference, as extra evidence and not as the measure;
- a spec-gap register, issue 430, where a gap is a valid result and not a failure;
- each mismatch classified as an implementation bug, a reference bug or a spec gap.

We think the last two rules make the result below easy to read. A verifier that disagrees with a corpus has a place to put the disagreement, and a conflict inside the spec is one of the allowed answers.

We built the Go track: [holistis/oxdeai-go-verifier](https://github.com/holistis/oxdeai-go-verifier), Apache-2.0, on the Go standard library with no external modules. The Unicode tables for NFC come from a Python script that sits in the repository and was run once, and the build does not need Python.

Our [run comment on issue 426](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7344278686) reported 48 cases in the four corpora: 47 match on verdict and determining code, 1 mismatch classified as a spec gap, 0 NOT_SUPPORTED. Per corpus:

- precedence: 15 of 15
- wire encoding: 10 of 10
- canonicalization: 11 of 11
- authorization: 11 of 12

One command from a clean clone reproduces it: \`go run ./cmd/verify-vectors\`. In the 11 canonicalization cases the compared value is a sha256 or an error code.` },
      { type: "md", text: `## The one mismatch and the one decision

The mismatch is the vector \`auth-expiry-wins-over-expires-at\`. At the pinned commit e288167, these passages of the spec bear on it:

- Rule 5 of "Expiry field resolution" in authorization-v1.md rejects an artifact in which expiry and expires_at both exist and differ, with AUTH_SIGNATURE_INVALID.
- Section 14 of the same file maps the corpus value EXPIRED to AUTH_EXPIRED.
- Section 9.1 of verification-v1.md says the determining code comes from the step that fails earliest, and step 5 comes before step 11.

Our verifier followed the step order and returns AUTH_SIGNATURE_INVALID at step 5. The corpus expects AUTH_EXPIRED through that mapping. We classified the case as a spec gap, not as an implementation bug.

In the same issue the maintainer had [named this situation](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7344409150), two verifiers giving two determining codes for one case, as the issue's falsification condition. It is a spec conflict, the maintainer wrote, and it will be resolved in the spec.

On 2 December the maintainer decided it in the register, as [SG-013 in issue 430](https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562): "Decided: reading A. The determining code is AUTH_SIGNATURE_INVALID at step 5. AUTH_EXPIRED is an additional code." That is the reading our verifier implements.

The maintainer also wrote that section 14 will name this vector as an exception, and that its note and the whitepaper will be corrected. That change had not landed on 2 December: the seven files under docs/spec that we read were still byte-identical to the pinned versions on main.

The same comment mapped our gap list onto the register. Our G-05, the public key format, became SG-022. The second part of our G-11, key order above U+FFFF and the Unicode version for NFC, became SG-023. Our G-15, a stale cross reference, was confirmed as an editorial fix. Most of our other entries were mapped to entries that already existed. The maintainer wrote: "Two independent tracks filing against the same register is exactly what #430 is for." For our track, independent means independent of the reference code, and it carries limits that we list under Where we were wrong.

Later that day the maintainer [reproduced our run from a clean clone](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784) at commit a31fc1f. \`go run ./cmd/verify-vectors\` gives 47 of 48, the one mismatch is that case, \`go test\` passes, and the eight pinned input files are byte-identical to e288167. Under the maintainer's ruling, Go is 48 of 48. On the cause, the maintainer wrote that it was a conflict between authorization-v1.md section 14 and rule 5, "resolved in the spec, not in either implementation".

We put 47 of 48 in the title because that is what the command reports. The 48 of 48 holds under the maintainer's ruling and not without it. The shape of the result matters more to us than the count: two readings of one text, one decision, and a record anyone can open.

The reproduction comment credits both tracks: "Credit: the Go track is by @holistis (github.com/holistis/oxdeai-go-verifier) and the Java track by @kawal393 (github.com/kawal393/oxdeai-java-verifier-independent). Thank you both." The Java track has its own repository, [oxdeai-java-verifier-independent](https://github.com/kawal393/oxdeai-java-verifier-independent), and the maintainer's comments on how the two tracks compare are in the same two issues.` },
      { type: "md", text: `## 2. How checkable are 32 payment-receipt proposals

[x402-receipt-matrix](https://github.com/holistis/x402-receipt-matrix) is a public table of 32 payment-receipt proposals, one row each. For every row it asks what a stranger can find in public: a specification, test vectors, a verifier, tests. Version 0.1.0 has been public since 1 December 2026. The figures below are the measurement of 30 November 2026 at commit b43a4e3, and the table is refreshed weekly, so the live table can differ from them.

- 18 rows are readable for at least one of those questions, and 14 are unknown.
- 84 of the 192 cells are unknown, and each unknown cell says why.
- Each found or no-match cell is a file-name rule applied to a public repository, or a dated manual correction. Every found cell lists up to three paths you can open.
- Five rows have a reading by someone other than the author of the format. In three, we read other people's formats. In two, outsiders read our own two formats, which the table marks as ours.
- The tests of the matrix pass, 165 of 165, also in a fresh clone.

Read the 28 of 35 with its limits. On nine repositories that, by our own account, the rules were not tuned on, the rules agreed with our own labels on 28 of 35 labelled cells (precision 1.00, recall 0.75). On the six repositories used for tuning, the rules agreed on 24 of 24. On the nine, the rules found 3 of the 6 existing spec files (spec recall 0.50) and missed 7 existing things, with no false hits.

That the nine were not used for tuning is our statement, and git history cannot show it. We wrote both the rules and the labels, so the 28 of 35 shows that the rules do what we meant. It does not show that the labels are right.

We are one reader of these 32 proposals. We are not the author of any of the other formats, and we are not neutral about the two that are ours.` },
      { type: "md", text: `## 3. Who rates whom in 840 payment-grounded rows

AgenticFinanceGraph (AFG) publishes a [public file](https://raw.githubusercontent.com/AgenticFinanceGraph/agentic-finance-graph-spec/7b3763d/fixtures/erc8004-base-grounded-feedback-2026-11-01.csv) of the ERC-8004 feedback entries on Base that follow a payment from the rater to the rated agent's bound wallet. We call them the payment-grounded entries. The file is cut off at 1 November 2026, 00:00 UTC, and the commit we counted is 7b3763d. By AFG's count the file holds 840 of the 631,230 feedback entries on Base at that cutoff, which is 0.133 percent.

That selection is AFG's. It comes from AFG's own ledger, and a stranger cannot recompute it from the public files. AFG itself calls 840 a lower bound. The figures below can be recomputed from the file with [our script](https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-independence-signals-afg-fixture) or with [AFG's own checker](https://github.com/AgenticFinanceGraph/agentic-finance-graph-spec/blob/main/fixtures/check-fixture.mjs). Counted under AFG's rule v1:

- 840 rows, 23 raters and 75 agents.
- The largest rater is behind 444 of the 840 rows, 52.9 percent. The three largest raters are behind 742 rows, 88.3 percent.
- 68 of the 75 agents have one rater.
- The median payment behind a row is 0.03 USD, counted per row. Counted per payment transaction, 189 in all, it is 0.02 USD.

A count of ratings and a count of raters answer different questions. For this file they are 840 and 23. These figures describe the payment-grounded entries in this one file, not the other feedback entries on Base. Concentration is not evidence that any row is fake, and we do not say that any row is.

AFG, who publish the file, [wrote on 3 November 2026](https://github.com/erc-8004/erc-8004-contracts/issues/99#issuecomment-6599222186) that our numbers recount exactly from it, and named the number of raters, the two shares, the agents with one rater and the median payment. That checks our arithmetic on those figures. It does not check AFG's selection.

AFG now counts under a stricter rule, v2, used since 16 November. In the same thread AFG [published a December run](https://github.com/erc-8004/erc-8004-contracts/issues/99#issuecomment-7322488364) on 1 December 2026: 861 entries, 45 raters and 113 agents, with four new columns that describe who rates (agent_raters, agent_largest_rater_share, rater_first_funder and raters_sharing_first_funder). The count does not use them. The 1 November file stays published as it was.` },
      { type: "md", text: `## 4. Post-quantum hybrid receipt vectors

[pq-receipt-vectors](https://github.com/holistis/pq-receipt-vectors), version 0.3.6, is a public repository with 53 test vectors for signed payment receipts that carry a classical signature and a post-quantum signature. A receipt with two signatures raises a plain question for the verifier: when is it valid? The policy, called strict-v1, answers in writing what a verifier must accept and what it must refuse, and the vectors test that answer.

They cover EdDSA, ES256K, ML-DSA-65 and SLH-DSA-SHA2-128s in their pure form. Not every vector is a two-signature receipt: some accept vectors are receipts with a classical signature alone, and some vectors are malformed on purpose. The [README](https://github.com/holistis/pq-receipt-vectors/blob/main/README.md) is the place to start.

The limits come with it. The vectors are not a standard, and nobody has endorsed them. They do not test the algorithms, because NIST known answers and Wycheproof cover those. They do not test any project's real format. And one author wrote the vectors, the reference verifier and the second verifier, so a pass shows that two pieces of code agree. It does not show that the policy is right, and it is not a check by anyone else.` },
      { type: "md", text: `## 5. What our own test vectors miss

[agent-receipt-verify](https://github.com/holistis/agent-receipt-verify) is a public npm package and repository with test vectors for x402 payment attempt identity. On 20 November 2026 we published [a note on planting 23 mistakes in our own canonicalization code](https://tokenizen.nl/notes/we-planted-mistakes-in-our-own-test-vectors). Our 22 frozen vectors (11 right answers, each with a wrong twin) and a harness that compares two implementations caught 11 of the 23.

The 11 of 23 is our own count on mistakes we picked. The script that plants the mistakes is not published, so the count cannot be repeated yet. The [RESULTS.md](https://github.com/holistis/agent-receipt-verify/blob/main/RESULTS.md) in the repository records outside runs of the vectors.

The npm API counts 895 downloads of the package from 2 November to 1 December 2026. That is a download count, not a user count: 345 of the 895 fall on 5 November, the day version 0.2.26 was published. The newest npm release holds the 22 frozen files. The 8 extra files added on 20 November, the harness and RESULTS.md are in the repository, not in the package.` },
      { type: "md", text: `## Where we were wrong

Our verifier allowed something the spec tells a verifier to refuse. While comparing our gap entries with the register, we found that it allowed a boundary that presented neither an action nor a state snapshot, and consumed its auth_id. Section 9.3 of verification-v1.md says a missing input fails closed. Requiring an action was not an option, because two locked vectors, sb-auth-allow-valid and sb-auth-state-mismatch, present a state snapshot and no action, and would break. The fix requires at least one of the two. [Pull request 1](https://github.com/holistis/oxdeai-go-verifier/pull/1) merged it.

No corpus result changed. The count was 47 of 48 before the fix and 47 of 48 after it, and under the maintainer's ruling it is 48 of 48 either way. So the count could not have told us. That we found it while comparing is our own account, and nobody else has confirmed it. The maintainer's triage maps our G-03 to SG-008 and adds the section 9.3 point.

We also have to be careful with the word independent. We call the Go track independent of the reference code. Our [INDEPENDENCE.md](https://github.com/holistis/oxdeai-go-verifier/blob/main/INDEPENDENCE.md) says what that rests on, and it has these limits:

- Our workspace was not a clone. We fetched the eight spec and vector files one at a time with the GitHub contents API at the pin e288167 and copied them into input/. They are byte-identical to e288167 by sha256.
- The restriction to those inputs was an instruction. It was not enforced technically. The maintainer recorded the same: "Go fetched the inputs file by file at e288167; the restriction on other paths was an instruction and was not enforced."
- We did not declare the track before we started.
- A model may have seen the reference in training, a limit the issue itself names.

So independent means written from the eight spec and vector files, without the reference code, as far as an instruction can make that true. It does not mean independent of the spec text. We read the same text the reference follows, which is why what we found is a finding about the text.` },
      { type: "md", text: `## What this is worth

To the maintainer of a specification: a second reading from the text alone can show where the text disagrees with itself. Here the issue gave that disagreement a place to go, and the decision is recorded in the register for the next implementer.

To a team building agent payments: vectors and verifiers you can run before you ship, with their limits written next to them. The matrix shows, row by row, what we could find in public for each proposal and what is unknown.

To someone who may commission a check: a public record of how we report. It includes our misses, and it names the places where our own work was wrong or weaker than it looked.` },
      {
        type: "facts",
        heading: "What you can check",
        intro: "Each card links to the command or page behind the number.",
        items: [
          { value: "47 of 48", label: "Test cases in the four AuthorizationV1 corpora on which our Go verifier matches on verdict and determining code; the run comment names the one mismatch.", href: "https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7344278686", hrefLabel: "The run comment on issue 426" },
          { value: "go run ./cmd/verify-vectors", label: "The one command that reruns the four corpora from a clean clone of our Go verifier, which uses the Go standard library and no external modules.", href: "https://github.com/holistis/oxdeai-go-verifier", hrefLabel: "oxdeai-go-verifier" },
          { value: "Clean clone", label: "The OxDeAI maintainer reproduced 47 of 48 at commit a31fc1f, with go test passing and the eight pinned input files byte-identical to e288167, and wrote that Go is 48 of 48 under the maintainer's ruling.", href: "https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784", hrefLabel: "The reproduction on issue 426" },
          { value: "SG-013", label: "The register entry in which the OxDeAI maintainer decided reading A: AUTH_SIGNATURE_INVALID at step 5 is the determining code, and AUTH_EXPIRED is an additional code.", href: "https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562", hrefLabel: "Issue 430, entry SG-013" },
          { value: "Pull request 1", label: "Our fix that makes the verifier refuse a boundary with neither an action nor a state snapshot; no corpus result changed.", href: "https://github.com/holistis/oxdeai-go-verifier/pull/1", hrefLabel: "Pull request 1" },
          { value: "32 rows", label: "Payment-receipt proposals in x402-receipt-matrix 0.1.0, measured on 30 November 2026 at commit b43a4e3: 18 readable, 14 unknown, and 84 of 192 cells unknown with the reason given.", href: "https://github.com/holistis/x402-receipt-matrix", hrefLabel: "The matrix repository" },
          { value: "28 of 35", label: "Labelled cells on which our rules agreed with our own labels on nine repositories that we say were not used for tuning; there the rules found 3 of the 6 existing spec files.", href: "https://github.com/holistis/x402-receipt-matrix/blob/main/METHOD.md", hrefLabel: "METHOD.md" },
          { value: "840 and 23", label: "Payment-grounded rows and raters in the AFG file of 1 November 2026 at commit 7b3763d; the folder holds our script, the committed result and the input pin.", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-independence-signals-afg-fixture", hrefLabel: "Our script and result" },
          { value: "53 vectors", label: "Test vectors in pq-receipt-vectors 0.3.6 that test the strict-v1 policy for receipts carrying a classical and a post-quantum signature: what a verifier must accept and what it must refuse.", href: "https://github.com/holistis/pq-receipt-vectors/blob/main/README.md", hrefLabel: "The README" },
          { value: "11 of 23", label: "Planted mistakes caught by our 22 frozen vectors and the harness, counted in our own run on mistakes we picked; the planting script is not published, so the count cannot be repeated yet.", href: "https://tokenizen.nl/notes/we-planted-mistakes-in-our-own-test-vectors", hrefLabel: "The note of 20 November" },
          { value: "895", label: "Downloads of agent-receipt-verify from 2 November to 1 December 2026 according to the npm API: a download count, not a user count, with 345 on 5 November.", href: "https://api.npmjs.org/downloads/point/2026-11-02:2026-12-01/agent-receipt-verify", hrefLabel: "The npm API answer" },
        ],
      },
      { type: "md", text: `## What we do not claim

- 48 of 48 holds under the maintainer's ruling and not without it. The command reports 48 cases and 47 matches.
- The OxDeAI maintainer reproduced our run. We do not present that as a review of our code or as an endorsement.
- For our Go track, independent means independent of the reference code. It is not independence from the spec text, and it carries the limits above, including that the restriction on other inputs was an instruction and not a technical block.
- The matrix is one reader's labels, and we are not neutral about the two formats that are ours. The 28 of 35 is agreement with our own labels on nine repositories that we say were not used for tuning, and on those the rules found 3 of the 6 existing spec files.
- pq-receipt-vectors is not a standard and not endorsed by anyone. One author wrote the vectors and both verifiers, so a pass shows two pieces of code agreeing and does not show that the policy is right.
- Downloads are not users. The 895 is a count from the npm API for 2 November to 1 December 2026, with 345 on one day.
- Concentration in the AFG file is not evidence about any single rating. The 840 are AFG's selection, which a stranger cannot recompute from the public files, and they are not all of the feedback on Base.
- The 11 of 23 is our own count on mistakes we picked, and the count cannot be repeated until the planting script is published.
- This post lists the mistakes we know of. It does not claim that there are no others.

We are Tokenizen (tokenizen.nl) and we build these tools ourselves, so we are not neutral here.

## Run it yourself

You need Go installed. No account and no key.

\`\`\`
git clone https://github.com/holistis/oxdeai-go-verifier
cd oxdeai-go-verifier
git checkout a31fc1f
go run ./cmd/verify-vectors
\`\`\`

The command prints one line per case and a total line that starts TOTAL: 48 cases, 47 match, 1 mismatch. The line marked MISMATCH names the case, auth-expiry-wins-over-expires-at. Under the maintainer's ruling that case is decided, and Go is 48 of 48.` },
      { type: "mission" },
      {
        type: "cta",
        heading: "Tell us the hardest part of verifying your format",
        text: "Write to info@tokenizen.nl. We reply within two working days with a scoped proposal and a fixed price. A start can be a receipt check, a failure review or a repository check, and the Work with us box on tokenizen.nl says what each one is. No paying customers yet, we say so, and we show our work. Something to run today is in the section above: one command, and it names the one case that differs.",
        links: [
          { label: "oxdeai-go-verifier", href: "https://github.com/holistis/oxdeai-go-verifier" },
          { label: "x402-receipt-matrix", href: "https://github.com/holistis/x402-receipt-matrix" },
          { label: "pq-receipt-vectors", href: "https://github.com/holistis/pq-receipt-vectors" },
          { label: "OxDeAI issue 426", href: "https://github.com/oxdeai/oxdeai/issues/426" },
          { label: "Work with us: info@tokenizen.nl", href: "https://tokenizen.nl" },
        ],
      },
    ],
  },
  {
    slug: "we-wrote-a-verifier-from-the-spec",
    date: "2026-12-02",
    title: "An AuthorizationV1 verifier from the spec alone: 47 of 48 matched, one spec gap",
    dek: "We wrote a Go verifier for the OxDeAI AuthorizationV1 artifact from the spec alone, and it matched 47 of 48 test cases. The 48th showed two sections of the spec in conflict, the OxDeAI maintainer decided it in the public register, and while comparing our gap entries with the register we found a gap of our own.",
    description:
      "A Go verifier written from the OxDeAI AuthorizationV1 spec alone matched 47 of 48 cases. The one mismatch was a spec gap, decided in the public register.",
    tags: ["Tools","Measurements"],
    readMinutes: 6,
    kind: "blog",
    blocks: [
      { type: "md", text: `The 48th test case, the one that did not match, is called \`auth-expiry-wins-over-expires-at\`. Our verifier answered AUTH_SIGNATURE_INVALID. The corpus value for that case is EXPIRED, which the spec maps to AUTH_EXPIRED. Both answers follow from the OxDeAI spec at commit e288167, from different sections.

We wrote the verifier in Go from the spec alone. It matched the expected verdict and determining code in 47 of the 48 cases. This post is about the 48th, about what the OxDeAI maintainer did with it in public, and about a gap of our own that we found while comparing our gap entries with the register. It is our own work and we are not neutral about it, so we state the limits before we describe the run.

## What issue 426 asked for

Issue 426 in the OxDeAI repository sets the task. It pins the spec at e288167, lists the files an implementer may read and the paths to leave alone, and asks for a table per corpus of test vectors: case id, verdict, determining code, step, match or mismatch. The determining code is the one that decides when an artifact fails several checks. Each mismatch is classified as an implementation bug, a reference bug or a spec gap. A gap is a valid result, not a failure, and it goes into a register in issue 430.

We thank the OxDeAI maintainer for that setup. The pinned base, the list of what we could read and the place for a disagreement are why the rest of this post can be checked.

## How we built it, and the limits

The verifier is [holistis/oxdeai-go-verifier](https://github.com/holistis/oxdeai-go-verifier), under Apache-2.0, with no external modules, just the Go standard library. We fetched the eight spec and vector files one at a time with the GitHub contents API at e288167. The files are byte-identical to e288167 by sha256.

Here are the limits:

- The restriction to those files was an instruction and was not enforced technically. The maintainer recorded it: "Go fetched the inputs file by file at e288167; the restriction on other paths was an instruction and was not enforced." ([the comment](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784))
- We did not declare the track before starting.
- The instructions for the work were written after reading a shortened text of issue 426 and a summary of the repository, and no verifier code.
- The issue itself names a limit we cannot rule out: a model may have seen the reference in training.
- The Unicode tables for NFC were generated once with a Python script, \`tools/gen-nfc/gen_nfc.py\`, which is in the repository. The build needs no Python: the code and the build use the Go standard library and nothing else.

[INDEPENDENCE.md](https://github.com/holistis/oxdeai-go-verifier/blob/main/INDEPENDENCE.md) has the full record.

## The run

We ran all four corpora. The result: 48 cases, 47 match on verdict and determining code, 1 mismatch classified as a spec gap, 0 NOT_SUPPORTED. Per corpus:

- precedence: 15 of 15
- wire encoding: 10 of 10
- canonicalization: 11 of 11
- authorization: 11 of 12

For the 11 canonicalization cases the compared output is a sha256 or an error code, so a match there means the same hash or the same error. One command from a clean clone runs all of it: \`go run ./cmd/verify-vectors\`.

## The 48th case, in two readings

Reading A starts from rule 5 of the section Expiry field resolution in authorization-v1.md. The rule rejects an artifact whose \`expiry\` and \`expires_at\` both exist and differ, with AUTH_SIGNATURE_INVALID. Section 9.1 of verification-v1.md takes the earliest failing step as the determining code, and step 5 comes before step 11. So AUTH_SIGNATURE_INVALID, from step 5, decides. Our code follows step order, so it implements reading A.

Reading B starts from section 14 of authorization-v1.md, which maps the corpus value EXPIRED to AUTH_EXPIRED. So AUTH_EXPIRED decides, and that is what the corpus expects.

Both readings follow the pinned text. We wrote both down with the section references for each, classified the case as a spec gap, and kept the verifier on reading A. Two verifiers can follow the text and still disagree. A second reading is how you find out.

## One decision

Before the reproduction, the maintainer wrote on issue 426 that two separately written verifiers giving two determining codes for one case is the falsification condition of that issue. It is a spec conflict and will be resolved in the spec. ([the comment](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7344409150))

Issue 430 is the spec-gap register. Its entry SG-013 covers this case, and the maintainer decided it there: "Decided: reading A. The determining code is AUTH_SIGNATURE_INVALID at step 5. AUTH_EXPIRED is an additional code." ([SG-013](https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562)) That is the reading our verifier implements.

The maintainer also announced that section 14 will name this vector as an exception, and that the note in section 14 and the whitepaper will be corrected. That change had not landed at the pinned commit e288167. When we checked on 2 December, the seven files under docs/spec on main were still byte-identical to e288167. Check the current text before you rely on this.

On the reproduction the maintainer wrote that two verifiers had given two determining codes for one case, and that the cause was a conflict between section 14 and rule 5, "resolved in the spec, not in either implementation". ([the reproduction](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784))

## Reproduction and credit

The maintainer reproduced the Go track from a clean clone at a31fc1f: \`go run ./cmd/verify-vectors\` gives 47 of 48, the one mismatch is that case, \`go test\` passes, and the eight pinned input files are byte-identical to e288167. Under the maintainer's ruling, Go is 48 of 48. We state 48 of 48 under the maintainer's ruling and 47 of 48 without it. ([the reproduction](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784))

The same comment carries the credit line: "Credit: the Go track is by @holistis (github.com/holistis/oxdeai-go-verifier) and the Java track by @kawal393 (github.com/kawal393/oxdeai-java-verifier-independent). Thank you both."

The Java track is in [kawal393's repository](https://github.com/kawal393/oxdeai-java-verifier-independent). It is kawal393's work, and we add nothing to the maintainer's words about it. The maintainer wrote that Java "was reproduced at 48/48 yesterday and needs rule 5 applied to the nested encoding". ([the reproduction](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784))

## The register

Our gap list, [SPEC-GAPS.md](https://github.com/holistis/oxdeai-go-verifier/blob/main/SPEC-GAPS.md), has entries G-01 to G-15. The G numbers are local, because we wrote the list without reading issue 430. The register assigns SG numbers. On 2 December the maintainer triaged the list ([the triage](https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562)):

- G-05, the public key format, became SG-022.
- The second part of G-11, key order above U+FFFF and the Unicode version for NFC, became SG-023.
- G-15, a stale cross reference, was confirmed as an editorial fix.
- G-03 was mapped to SG-008, with the section 9.3 point added.
- Most other entries were mapped to existing ones.

So two of our entries (G-05 and part of G-11) became new register entries, and one (G-15) was confirmed as an editorial fix. Our G-01 is the 48th case, which the Java track was also filing, so the maintainer asked us to add our reading to that entry (SG-013) instead of opening a second one ([the reply](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7344409150)). Most of the rest was already in the register. The maintainer wrote: "Two independent tracks filing against the same register is exactly what #430 is for." ([the triage](https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562)) For our track, the narrow meaning of independent is the one in INDEPENDENCE.md: written from the spec alone, with the limits above.

## A gap of our own

By our own account, we found a gap in our verifier while comparing our gap entries with the register. It allowed a boundary that presented neither an action nor a state snapshot, and it consumed the \`auth_id\` of that boundary. Section 9.3 of verification-v1.md says a missing input fails closed, so that boundary should have been denied.

The obvious fix was to require an action. That would have broken two locked vectors, \`sb-auth-allow-valid\` and \`sb-auth-state-mismatch\`, which present a state snapshot and no action. So the fix requires at least one of the two. [Pull request 1](https://github.com/holistis/oxdeai-go-verifier/pull/1) merged it, and G-03 in SPEC-GAPS.md describes it. No corpus result changed, so the 48 cases had not shown the gap.` },
      {
        type: "facts",
        heading: "What you can check",
        intro: "Each card links to the place where a stranger can look.",
        items: [
          { value: "47 of 48", label: "Cases in the four AuthorizationV1 corpora where our verifier matched the expected verdict and determining code, as posted in our run comment; the one mismatch is classified as a spec gap.", href: "https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7344278686", hrefLabel: "Our run comment on issue 426" },
          { value: "go run ./cmd/verify-vectors", label: "The one command that runs all four corpora from a clean clone; the maintainer got 47 of 48 with it at a31fc1f.", href: "https://github.com/holistis/oxdeai-go-verifier", hrefLabel: "The repository" },
          { value: "SG-013", label: "The register entry where the maintainer decided reading A for the one mismatching case; the same comment triages our gap list and adds SG-022 and SG-023.", href: "https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562", hrefLabel: "The decision on issue 430" },
          { value: "a31fc1f", label: "The commit at which the maintainer reproduced our run from a clean clone: 47 of 48, and 48 of 48 under the maintainer's ruling in SG-013.", href: "https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784", hrefLabel: "The reproduction on issue 426" },
          { value: "Pull request 1", label: "The merged change that denies a boundary presenting neither an action nor a state snapshot; no corpus result changed.", href: "https://github.com/holistis/oxdeai-go-verifier/pull/1", hrefLabel: "Pull request 1" },
          { value: "INDEPENDENCE.md", label: "Our record of how the verifier was written from the spec alone, with the limits: the restriction was not enforced and the track was not declared beforehand.", href: "https://github.com/holistis/oxdeai-go-verifier/blob/main/INDEPENDENCE.md", hrefLabel: "INDEPENDENCE.md" },
          { value: "Rule 5 and section 14", label: "The places in authorization-v1.md at e288167 behind the two readings: rule 5 of Expiry field resolution and section 14.", href: "https://github.com/oxdeai/oxdeai/blob/e288167d77e9bb3ef439e6a369c605d19beee220/docs/spec/artifacts/authorization-v1.md", hrefLabel: "authorization-v1.md at e288167" },
          { value: "Section 9.1", label: "The place in verification-v1.md at e288167 that takes the earliest failing step as the determining code; step 5 comes before step 11.", href: "https://github.com/oxdeai/oxdeai/blob/e288167d77e9bb3ef439e6a369c605d19beee220/docs/spec/verification/verification-v1.md", hrefLabel: "verification-v1.md at e288167" },
        ],
      },
      { type: "md", text: `## What we do not claim

- Written from the spec alone means independent of the reference code, as far as our record shows and within the limits above. It does not mean independent of the spec text. If the text has a mistake, our verifier can carry it.
- 48 of 48 holds under the maintainer's ruling and is 47 of 48 without it. The ruling is a decision about the spec, not a test result.
- The maintainer's reproduction is not an audit of our code. It shows that the command gives the same result from a clean clone, and that the eight pinned input files match e288167.
- Passing the corpora does not show that a verifier is correct. The gap we found in our own code changed no corpus result.
- We say nothing about the Java track beyond what the maintainer wrote about it, which we quote or link.
- This is our own work. We are Tokenizen (tokenizen.nl) and we build these tools ourselves, so we are not neutral here.` },
      {
        type: "cta",
        heading: "Run it, or ask for a second reading",
        text: "Clone github.com/holistis/oxdeai-go-verifier and run `go run ./cmd/verify-vectors`. If our reading of the spec is wrong on a case, open an issue there. If you maintain a spec and want a second reading written from the text alone, tell us the hardest part to verify at info@tokenizen.nl. What you get is what OxDeAI issue 426 asked of us: a table per test corpus with verdict, determining code, step and match or mismatch, plus a list of spec gaps, the places where the text is unclear or in conflict. If you build agents that pay or get paid and want the same kind of reading of your own format, write to the same address. We reply within two working days with a scoped proposal and a fixed price. No paying customers yet, we say so, and we show our work.",
        links: [
          { label: "oxdeai-go-verifier on GitHub", href: "https://github.com/holistis/oxdeai-go-verifier" },
          { label: "The decision in issue 430", href: "https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562" },
          { label: "Work with us: info@tokenizen.nl", href: "https://tokenizen.nl" },
        ],
      },
    ],
  },
  {
    slug: "how-to-commission-a-second-implementation",
    date: "2026-12-02",
    title: "How to commission a second implementation of a spec: pin, allow, record, decide",
    dek: "The OxDeAI maintainer set up issue 426 so that a second implementation could disagree with the reference and the disagreement would have a place to go. We worked from that brief: this is what it asked for, where we fell short of it, what we would add, and what we offer if you want one for your spec.",
    description:
      "What a spec maintainer should ask for when commissioning a second implementation, with OxDeAI issue 426 as the model, what we would add, and what we offer.",
    tags: ["Tools"],
    readMinutes: 8,
    kind: "blog",
    blocks: [
      { type: "md", text: `Our Go verifier for the OxDeAI spec matched the four AuthorizationV1 corpora on 47 of 48 cases, on verdict and on determining code. The OxDeAI maintainer traced the one case that did not match to a conflict inside the spec text and wrote that it was "resolved in the spec, not in either implementation" ([comment](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784)).

A reference implementation tells you what its author meant. A second implementation written from the text tells you what the text says. [Issue 426](https://github.com/oxdeai/oxdeai/issues/426) is a brief for the second thing, and it is the brief we worked from. This post goes through it item by item, then lists where we fell short of it, what we would add and what we offer. If you maintain a payment, receipt or authorization spec, you can copy the brief.

We start with our own mistakes. We did not declare our track before we started, and the brief asks for that. We restricted our inputs by instruction and did not enforce it, and the brief asks for a restricted workspace. And our verifier accepted a boundary that it should have refused. Each is written down in public, and the last one is fixed.

## The brief, in four verbs

The four verbs are our grouping. The items under them are the maintainer's.

- Pin. The base is pinned at commit e288167.
- Allow. The implementer may read docs/spec, one section of SPEC.md and four vector corpora. A do-not-read list names what stays closed. The workspace holds only those files, never a full clone of the repository, and web access is disabled or cannot reach the closed paths.
- Record. Each corpus gets a table: case id, verdict, determining code, step, match or mismatch. The implementer publishes a declaration of independence from the reference code, with a public commit history. The declaration says how the workspace was restricted, including whether that was enforced or only instructed. A differential against the reference counts as extra evidence, nothing more. The brief also names a known limit: a model may have seen the reference in training. It cannot be excluded, and it is declared, not disqualifying.
- Decide. A spec-gap register ([issue 430](https://github.com/oxdeai/oxdeai/issues/430)) takes whatever the text does not settle. A gap there is a valid result and not a failure. Each mismatch is classified as an implementation bug, a reference bug or a spec gap.` },
      { type: "md", text: `## What the pin and the allow list bought

A number belongs to a text and a commit. Our 47 of 48 is about the text at e288167, not about the spec as it reads on some later day.

The allow list says which files to compare. The pin says what to compare them with. So the maintainer could check our run, and did: from a clean clone of our repository at a31fc1f, \`go run ./cmd/verify-vectors\` gave 47 of 48 and the one mismatch was that case. \`go test\` passed. The eight pinned input files were byte-identical to e288167 ([comment](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784)). You can repeat the run:

\`\`\`
git clone https://github.com/holistis/oxdeai-go-verifier
cd oxdeai-go-verifier
git checkout a31fc1f
go run ./cmd/verify-vectors
\`\`\`

An unpinned number goes stale. The maintainer has announced that section 14 will name this vector as an exception ([comment](https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562)). On 2 December 2026 that change had not landed. When it does, the text will differ from the pin, and our count will still be true, because it names its commit.

47 of 48 is what the text at e288167 gave us. Under the maintainer's ruling Go is 48 of 48. Both numbers stand.` },
      { type: "md", text: `## What the table and the classification bought

The tables hold the numbers: precedence 15 of 15, wire encoding 10 of 10, canonicalization 11 of 11, authorization 11 of 12. A table has a column for the step. In our view, that column is why the one mismatch was easy to place.

The case is \`auth-expiry-wins-over-expires-at\`. At the pinned commit, rule 5 under Expiry field resolution in [authorization-v1.md](https://github.com/oxdeai/oxdeai/blob/e288167d77e9bb3ef439e6a369c605d19beee220/docs/spec/artifacts/authorization-v1.md) rejects an artifact whose expiry and expires_at both exist and differ, with AUTH_SIGNATURE_INVALID. Section 14 of the same file maps the corpus value EXPIRED to AUTH_EXPIRED. Section 9.1 of [verification-v1.md](https://github.com/oxdeai/oxdeai/blob/e288167d77e9bb3ef439e6a369c605d19beee220/docs/spec/verification/verification-v1.md) takes the earliest failing step as the determining code, and step 5 comes before step 11. So the text gives two codes for one case.

The maintainer had written earlier that two verifiers giving two determining codes for one case is the falsification condition of the issue. That is a spec conflict, to be resolved in the spec ([comment](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7344409150)). So the question became which sentence of the spec governs, not whose code was right. Two readings, one decision.

The maintainer made the decision in the register as SG-013: "Decided: reading A. The determining code is AUTH_SIGNATURE_INVALID at step 5. AUTH_EXPIRED is an additional code." ([comment](https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562)) That is the reading our verifier implements. We had classified the case as a spec gap, and the maintainer called it a spec conflict.` },
      { type: "md", text: `## What the register bought

Our repository has a gap list, [SPEC-GAPS.md](https://github.com/holistis/oxdeai-go-verifier/blob/main/SPEC-GAPS.md), with entries G-01 to G-15. A list like that, alone in an implementer's repository, is a set of notes nobody has to answer. On 2 December 2026 the maintainer went through it in [issue 430](https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562). Our G-05, on the public key format, became SG-022. The second part of our G-11, on key order above U+FFFF and the Unicode version for NFC, became SG-023. G-15, a stale cross reference, was confirmed as an editorial fix. G-03 was mapped to SG-008 with the section 9.3 point added. Most of the other entries were mapped to ones that already existed.

The maintainer wrote: "Two independent tracks filing against the same register is exactly what #430 is for." ([comment](https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562)) The word independent is the maintainer's. For our track it means independent of the reference code, by instruction and not by enforcement.

A second track, in Java, is by [kawal393](https://github.com/kawal393/oxdeai-java-verifier-independent). The maintainer credits both tracks by handle and thanks both ([comment](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784)). We do not compare them. Each is one reading, and the register is where readings meet.` },
      { type: "md", text: `## Where we fell short, and what we would add

Two things the brief already asks for. We did not fully meet them.

- Declare the track before starting. The brief asks the implementer to comment on the issue first, so that two people do not duplicate the work, and its table of tracks has a column for the implementer. We did not, and the maintainer noted it ([comment](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7344409150)). So a reader must take our word for what we set out to do.
- Enforce the input restriction. The brief asks for a workspace that holds only the allowed inputs and for web access that is disabled or cannot reach the closed paths. It also has the declaration say whether the restriction was enforced or only instructed. Ours was an instruction, and the maintainer recorded it: "Go fetched the inputs file by file at e288167; the restriction on other paths was an instruction and was not enforced." ([comment](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784)) A workspace that holds the allowed files and cannot reach the reference repository needs no one's word.

Two things we would add.

- Ask the implementer to hunt its own gaps against the register after the run. The brief already has the implementer check the register and add an entry for each gap, so this is a second pass. By our own account, we found our mistake by comparing our gap entries with the register: our verifier allowed, and consumed the auth_id of, a boundary that presented neither an action nor a state snapshot. Section 9.3 of verification-v1.md says a missing input fails closed. We fixed it in [pull request 1](https://github.com/holistis/oxdeai-go-verifier/pull/1): a boundary must now present at least one of the two. Two locked vectors, sb-auth-allow-valid and sb-auth-state-mismatch, present a state snapshot and no action, so requiring an action would have broken them. No corpus result changed, so the pass rate could not have shown the hole.
- Reproduce from a clean clone yourself, as the maintainer did. The brief makes that possible: it asks for one command that runs every in-scope corpus from a clean clone. An implementer's table is a statement. Your own run is evidence.` },
      { type: "md", text: `## What you get from us, and what you do not

If you want a second implementation of your spec, this is what we would put in the proposal:

- A public repository under an open license, like our Go track, which is Apache-2.0.
- A table per corpus, in the form the brief asks for.
- A gap list filed against your register. If you have none yet, open one issue for it before the run starts.
- Our own mistakes, in the open.

You do not get a rating, an endorsement or an approval. We would publish what we find, whatever it says, including where we read the text wrongly.

A reading in our [receipt matrix](https://github.com/holistis/x402-receipt-matrix) is a different thing: it comes from public files, and nobody has paid for it. A commissioned second implementation is a match table and a gap list for the spec you hand us, not a judgment of your format's quality.` },
      {
        type: "facts",
        heading: "What you can check",
        intro: "Each card links to the place where a stranger can look.",
        items: [
          { value: "Issue 426", label: "The brief: a pinned base, allowed and do-not-read lists, a table per corpus, a declaration, a register, and a class for every mismatch.", href: "https://github.com/oxdeai/oxdeai/issues/426", hrefLabel: "OxDeAI issue 426" },
          { value: "SG-013", label: "The register comment where the maintainer decided the one mismatch (reading A) and mapped our gap entries, including SG-022 and SG-023.", href: "https://github.com/oxdeai/oxdeai/issues/430#issuecomment-7347284562", hrefLabel: "Issue 430, the register" },
          { value: "47 of 48", label: "Cases that matched when the maintainer ran go run ./cmd/verify-vectors from a clean clone at a31fc1f. Under the maintainer's ruling Go is 48 of 48.", href: "https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784", hrefLabel: "The reproduction comment" },
          { value: "Apache-2.0", label: "The license of our Go track, which uses the Go standard library and no external modules. One command runs the 48 cases.", href: "https://github.com/holistis/oxdeai-go-verifier", hrefLabel: "holistis/oxdeai-go-verifier" },
          { value: "Pull request 1", label: "Our own gap, fixed: the verifier let a boundary with neither an action nor a state snapshot pass, against section 9.3. No corpus result changed.", href: "https://github.com/holistis/oxdeai-go-verifier/pull/1", hrefLabel: "Pull request 1" },
          { value: "INDEPENDENCE.md", label: "What we declared about our inputs, including that the restriction to them was an instruction and was not enforced.", href: "https://github.com/holistis/oxdeai-go-verifier/blob/main/INDEPENDENCE.md", hrefLabel: "INDEPENDENCE.md" },
        ],
      },
      { type: "md", text: `## What we do not claim

- A second implementation does not prove a spec correct. It shows where one reading of the text agrees with the corpora, and where the text says two things.
- Our independence is of the reference code. It is not independence of the spec: we worked from the text the maintainer pinned.
- One track in one language is one reading.
- We did not run the differential against the reference that the brief lists as extra evidence. Our result comment on issue 426 lists it, and other things we did not do ([comment](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7344278686)).
- 47 of 48 is a statement about the text at e288167. 48 of 48 holds under the maintainer's ruling.
- Comments can be edited. The quotes here are as they read on 2 December 2026.
- We have no paying customers yet.

We are Tokenizen (tokenizen.nl) and we build these tools ourselves, so we are not neutral here.` },
      {
        type: "cta",
        heading: "Tell us the hardest part",
        text: "Tell us the hardest part of your spec to verify: info@tokenizen.nl. Send a link to your spec, its test vectors and, if you have one, its gap register. We reply within two working days with a scoped proposal and a fixed price. No paying customers yet, we say so, and we show our work.",
        links: [
          { label: "Issue 426, the brief", href: "https://github.com/oxdeai/oxdeai/issues/426" },
          { label: "Work with us, on tokenizen.nl", href: "https://tokenizen.nl" },
        ],
      },
    ],
  },
  {
    slug: "840-feedback-rows-23-raters",
    date: "2026-12-02",
    title: "840 rows, 23 raters: who rates whom in ERC-8004 payment-grounded feedback on Base",
    dek: "AFG published the 840 ERC-8004 feedback entries on Base that follow a payment from the rater to the rated agent, as of 1 November 2026. We recounted the file (23 raters, 75 agents, one rater behind 444 rows) and separate what a stranger can recompute from what only AFG can see.",
    description:
      "840 payment-grounded ERC-8004 feedback rows on Base as of 1 November 2026: 23 raters, 75 agents, one rater behind 52.9 percent. Recount from the public file.",
    tags: ["Measurements"],
    readMinutes: 6,
    kind: "blog",
    blocks: [
      { type: "md", text: `AgenticFinanceGraph (AFG) counted 631,230 ERC-8004 feedback entries on Base at its cutoff of 1 November 2026, 00:00 UTC. Of these, 840 follow a payment from the rater to the rated agent's bound wallet, under AFG's first rule, v1. That is 0.133 percent. We call these entries payment-grounded.

AFG published those 840 rows as a public file, and we recounted it. The rows come from 23 raters. One of them wrote 444.

Anyone who builds on ERC-8004 reputation will ask who stands behind the ratings. This note gives one measured answer for one file and says where it stops. It also corrects one of our own comments in [the public thread](https://github.com/erc-8004/erc-8004-contracts/issues/99), in the section on the December run.

## The file

AFG published [the file and a note on it](https://github.com/AgenticFinanceGraph/agentic-finance-graph-spec/blob/7b3763d/fixtures/erc8004-base-grounded-feedback-2026-11-01.md) in its repository agentic-finance-graph-spec, at commit 7b3763d, under CC BY 4.0. The sha256 of the file starts with f38882fbfdad. The data is AFG's, and so is the credit.

Under rule v1, an entry is in the file when it follows a payment from the rater to the rated agent's bound wallet. Every row is on Base and in USDC. AFG's rail column marks 3 rows as x402 settlements that AFG identified and the other 837 as \`usdc_transfer\`. AFG calls 840 a lower bound. The newest row is dated 23 October 2026.

## Who rates whom

In the file, 23 raters wrote 840 rows about 75 agents.

- The largest rater is behind 444 rows, 52.9 percent.
- The three largest raters are behind 742 rows, 88.3 percent.
- 68 of the 75 agents have one rater.
- The median payment behind a row is 0.03 USD, counted per row. Counted per payment transaction, 189 in all, the median is 0.02 USD.

The medians differ because 840 rows rest on 189 payment transactions: a payment behind several rows counts several times in the per-row figure. A score that simply adds up these rows would mostly reflect three raters.

## What a stranger can recompute

Every figure about the rows can be recomputed from the public file alone, with no network and no key. Download it at commit 7b3763d, check that its sha256 starts with f38882fbfdad, and run either script. Ours is \`independence-signals.mjs\`, in [the results folder of holistis/bug-bounty-intelligence-mcp](https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-independence-signals-afg-fixture) (MIT). In that folder:

\`\`\`
curl -sO https://raw.githubusercontent.com/AgenticFinanceGraph/agentic-finance-graph-spec/7b3763d/fixtures/erc8004-base-grounded-feedback-2026-11-01.csv
node independence-signals.mjs erc8004-base-grounded-feedback-2026-11-01.csv
\`\`\`

The output should equal \`signals-2026-11-01.json\`. AFG's checker, \`check-fixture.mjs\`, prints the same counts and the 189 payment transactions, and it checks that every payment is dated before its rating. Two figures need a few lines of your own. 742 is the sum of the rows of the three largest raters. 0.02 USD is the median of amount_usd over the 189 distinct payment_tx values.

On 3 November 2026 AFG, the publisher of the file, wrote in the public thread that our numbers recount exactly from it. [Its comment](https://github.com/erc-8004/erc-8004-contracts/issues/99#issuecomment-6599222186) names 23 raters, 52.9 percent, 88.3 percent, 68 of 75 agents with one rater and a median payment of 0.03 USD. That checks our arithmetic. It does not check AFG's selection of the 840, because AFG made the file.

## What a stranger cannot recompute

- That these 840 are all the payment-grounded entries among the 631,230. That selection comes from AFG's own ledger, and the 23 raters are only those the ledger can see.
- The totals for Base: 631,230 entries, 133,840 raters and 150,079 agents. They are AFG's ledger figures, not our count.
- The cutoff and the build time. They are AFG's statements.
- The first funder values, which AFG read from Base history, and rule v2, which needs registry history.

What a stranger can do instead is spot-check single rows on chain, because \`feedback_tx\` and \`payment_tx\` are columns in the file, or build an indexer of their own.` },
      { type: "md", text: `## The December run, in the same thread

On 1 December 2026 AFG published a December run in the same public thread. It uses a stricter rule, v2, in use since 16 November 2026, and counts 861 entries from 45 raters on 113 agents. The file adds four columns that describe who rates: \`agent_raters\`, \`agent_largest_rater_share\`, \`rater_first_funder\` and \`raters_sharing_first_funder\`. The count does not use them. The 1 November file stays published as it was. Because the rule differs, do not read 861 as the next step after 840.

We recounted the December file, whose sha256 starts with 203e00f7f1ef. Our comment on that recount had a mistake. It reported a mismatch for one figure, the count of raters first funded by an address they also paid. That was our error: the figure matches once the prefix \`eip155:8453:\` is stripped from the payee column. Compared as it stands, the field gives 0 raters; with the prefix removed it gives 5 raters and 51 entries, the figure AFG gave. We struck the paragraph through in [the comment](https://github.com/erc-8004/erc-8004-contracts/issues/99#issuecomment-7324619058), kept the old text visible and said so in [a new comment](https://github.com/erc-8004/erc-8004-contracts/issues/99#issuecomment-7351223214). Every other figure in our comment matched. We did not recompute rule v2, which needs registry history.` },
      { type: "md", text: `## What the numbers do not say

They describe the payment-grounded entries, not all ERC-8004 feedback on Base. The 23 raters are 23 of the 133,840 raters that AFG's ledger counts on Base.

A payment before a rating shows that two addresses transacted. It does not show what the payment was for. We do not judge any row, and concentration is not proof of anything: one rater behind 444 rows tells you who wrote the rows, not why.

The four columns that describe who rates do not define anyone's claim.` },
      {
        type: "facts",
        heading: "What you can check",
        intro: "Each card links to the file, the script or the comment behind the number.",
        items: [
          { value: "840, 23, 75", label: "Rows, raters and agents in AFG's public file at commit 7b3763d. Both scripts print all three.", href: "https://raw.githubusercontent.com/AgenticFinanceGraph/agentic-finance-graph-spec/7b3763d/fixtures/erc8004-base-grounded-feedback-2026-11-01.csv", hrefLabel: "The file at commit 7b3763d" },
          { value: "52.9 and 88.3 percent", label: "Share of the rows behind the largest rater (444 rows) and behind the three largest (742 rows). Our result file holds both shares.", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-independence-signals-afg-fixture", hrefLabel: "signals-2026-11-01.json" },
          { value: "0.03 USD per row", label: "Median payment behind a row, counted per row. Our script prints it, and so does AFG's checker.", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-independence-signals-afg-fixture", hrefLabel: "independence-signals.mjs" },
          { value: "0.02 USD per transaction", label: "Median over the 189 payment transactions. Neither script prints it: take amount_usd once per distinct payment_tx.", href: "https://raw.githubusercontent.com/AgenticFinanceGraph/agentic-finance-graph-spec/7b3763d/fixtures/erc8004-base-grounded-feedback-2026-11-01.csv", hrefLabel: "payment_tx and amount_usd in the file" },
          { value: "3 November 2026", label: "The day AFG, the publisher of the file, wrote that our numbers recount exactly. It checks our arithmetic, not AFG's selection.", href: "https://github.com/erc-8004/erc-8004-contracts/issues/99#issuecomment-6599222186", hrefLabel: "AFG's recount comment" },
          { value: "check-fixture.mjs", label: "AFG's own checker. It recounts the figures from the CSV alone and checks every row.", href: "https://github.com/AgenticFinanceGraph/agentic-finance-graph-spec/blob/main/fixtures/check-fixture.mjs", hrefLabel: "check-fixture.mjs" },
          { value: "861, 45, 113", label: "Entries, raters and agents in AFG's December run under rule v2, published on 1 December 2026.", href: "https://github.com/AgenticFinanceGraph/agentic-finance-graph-spec/blob/db881e84e9554f2c83974cac9310fcb49496e6f2/fixtures/erc8004-base-grounded-feedback-v2-2026-12-01.md", hrefLabel: "The v2 fixture note" },
          { value: "eip155:8453:", label: "The prefix before every address in the payee column. Strip it before you compare payee with a plain address. Our comment holds the correction.", href: "https://github.com/erc-8004/erc-8004-contracts/issues/99#issuecomment-7324619058", hrefLabel: "Our comment with the correction" },
        ],
      },
      { type: "md", text: `## What we do not claim

- We did not spot-check single rows on chain.
- We did not recompute which entries AFG's ledger selected, or its totals.
- We did not re-derive the first funders.
- The 840 are one file at one cutoff, 1 November 2026, and say nothing about other dates.
- We are Tokenizen (tokenizen.nl) and we build tools that read payment data, so we are not neutral here.

## Work with us

If you build AI agents that pay or get paid, someone will ask what a rating or a receipt rests on. A receipt check replays your signed receipts and payment records with our open-source checkers and tells you which claims a stranger can verify and which are only your word. A failure review walks through what happens when a payment response is lost, repeated or disputed. Tell us where you stand at info@tokenizen.nl. We reply within two working days with a scoped proposal and a fixed price. No paying customers yet, we say so, and we show our work.` },
      {
        type: "cta",
        heading: "Recompute it",
        text: "Download the file at commit 7b3763d, run our script or AFG's check-fixture.mjs, and compare with signals-2026-11-01.json in the results folder. If a figure does not reproduce, write to info@tokenizen.nl or reply in the public thread. We correct in the open and keep the old text visible.",
        links: [
          { label: "The file at commit 7b3763d", href: "https://raw.githubusercontent.com/AgenticFinanceGraph/agentic-finance-graph-spec/7b3763d/fixtures/erc8004-base-grounded-feedback-2026-11-01.csv" },
          { label: "Our script and result", href: "https://github.com/holistis/bug-bounty-intelligence-mcp/tree/main/results/2026-11-02-independence-signals-afg-fixture" },
          { label: "AFG's check-fixture.mjs", href: "https://github.com/AgenticFinanceGraph/agentic-finance-graph-spec/blob/main/fixtures/check-fixture.mjs" },
          { label: "The public thread", href: "https://github.com/erc-8004/erc-8004-contracts/issues/99" },
          { label: "Work with us: info@tokenizen.nl", href: "https://tokenizen.nl" },
        ],
      },
    ],
  },
  {
    slug: "a-checker-we-did-not-write-had-two-crashes-and-a-silent-gap",
    kind: "note",
    date: "2026-12-10",
    title: "A test checker we did not write had two crashes and a silent gap. An outside engineer rebuilt the fix from scratch.",
    dek: "Two crashes and a number that silently formatted two different ways in two languages, found while extending our own test vectors. Someone outside our project reproduced every fixed value independently, including a separate implementation of the number formatting.",
    description:
      "We found two crashes and a silent number bug in a third party's test checker, fixed all three, and an outside engineer reproduced the fix from scratch.",
    tags: ["Tools", "Measurements"],
    readMinutes: 3,
    blocks: [
      {
        type: "md",
        text: `Our 73 test vectors for section 5.5 of the x402 specification are checked by two separately written implementations: our own, and a Python checker that reads nothing but the standard library, written by Rachel (ruiruii) and used by this repository since October. Two people agreeing is only worth something if both sides are actually correct, so on 10 December 2026 we tried to extend the vectors to a gap neither side had covered: what happens to raw JSON bytes before anything parses them, not to an object that is already parsed.

Three new test values, each one broke something. A string holding a lone UTF-16 surrogate crashed the Python checker with an encoding error. A number large enough to overflow to Infinity crashed it with a different error. A plain integer one step past the largest value a double can hold exactly did not crash anything, but the two checkers quietly disagreed: ours rounds it the way the specification's own number rules require, the Python side kept the exact digits instead.

None of this is a flaw in Rachel's checker as a whole, it is one function that nobody had fed these specific inputs before. We fixed all three in the same pull request: the missing escaping rule for a lone surrogate, the missing case for a non-finite number, and a rewrite of the number formatter that follows the specification's own algorithm instead of a shortcut that happened to work for smaller numbers. Before trusting that rewrite we checked it against the real output of a JavaScript engine on 370 generated values spanning the full range a number can take. Zero differences.

An engineer outside our project, zambodotdev, who had already rebuilt our 22 known-answer vectors from scratch in a separate round, reproduced all of this independently: the same two crashes, with their own plain serializer, and the same large-number divergence, checked directly in Node. Then they wrote a second, separate implementation of the number formatting and checked it against 309 of their own generated values. Zero differences there too.`,
      },
      {
        type: "facts",
        heading: "What you can check",
        intro: "Each card links to the place where a stranger can look.",
        items: [
          { value: "4 of 4", label: "new raw-byte test pairs reproduced from scratch by an outside engineer, right values and wrong values both", href: "https://github.com/x402-foundation/wg-identity/issues/61#issuecomment-7594713810", hrefLabel: "The outside reproduction" },
          { value: "370 values", label: "our own check of the rewritten number formatter against a real JavaScript engine before we trusted it, zero differences", href: "https://github.com/holistis/agent-receipt-verify/tree/main/vectors/attempt-identity-parse-boundary", hrefLabel: "The vectors and the README" },
          { value: "309 values", label: "a second, separately written check of the same formatter, by the outside engineer, against their own generated values, zero differences", href: "https://github.com/x402-foundation/wg-identity/issues/61#issuecomment-7594713810", hrefLabel: "Their comment" },
          { value: "Pull request 147", label: "both crash fixes and the number-formatter rewrite, merged, with the full test run attached", href: "https://github.com/holistis/agent-receipt-verify/pull/147", hrefLabel: "Pull request 147" },
        ],
      },
      {
        type: "md",
        text: `## What we do not claim

Two of the four new test pairs, the lone surrogate and the overflowing number, show what our own code actually does with input the specification does not require anyone to support: it defines canonical numbers over ordinary double-precision values and canonical strings without stray surrogates. We do not read those two pairs as proof of specification conformance, only as an honest record of our own behaviour on input outside its scope, and we say so in each file.

Fixing a crash in someone else's checker says nothing about the rest of that checker, or about the author's other work, which we have not reviewed. One outside engineer reproducing our numbers, twice now, is real and independent, but it is one person's own code, not a working group decision and not a specification review.

We are Tokenizen (tokenizen.nl) and we build these tools ourselves, so we are not neutral here.`,
      },
      {
        type: "cta",
        heading: "Run it yourself",
        text: "Clone the repository, run npm run interop-parse-boundary, then feed the number formatter a value we did not think of.",
        links: [
          { label: "agent-receipt-verify on GitHub", href: "https://github.com/holistis/agent-receipt-verify" },
          { label: "The parse-boundary vectors", href: "https://github.com/holistis/agent-receipt-verify/tree/main/vectors/attempt-identity-parse-boundary" },
        ],
      },
    ],
  },
  {
    slug: "three-threads-the-same-three-states",
    kind: "note",
    date: "2026-12-21",
    title: "Three unrelated GitHub threads this week described the same three states for an unresolved payment",
    dek: "A seller-side decision table we built in November, an August bug report about a payment sample, and an OWASP crosswalk draft never cited each other before this week. All three now describe the same hold, deliver, refuse shape.",
    description:
      "Four people who do not work together landed on the same hold, deliver, refuse shape for an unresolved AI-agent payment, from four different starting points.",
    tags: ["Tools", "x402"],
    readMinutes: 3,
    blocks: [
      {
        type: "md",
        text: `google-agentic-commerce/AP2#308 is a bug report from August: a sample marks a payment token consumed before the payment service confirms the charge, so a failed call can look identical to a successful one. We have a decision table for a narrower, older problem on the seller side: whether to deliver against a payment that looks settled. vectors/settlement-pending in our own agent-receipt-verify answers that with three outcomes, HOLD, DELIVER, REFUSE, checked against 284 situations and tested against planted faults since November.

We posted that table into the AP2 thread as a possibly-related shape, not a fix. Two people who had not seen it, and whose problem is not ours, answered with the same three states from their own side within a day of each other. Brandon, who runs a payment system on Hedera, proposed authorized, settled and a signed not_settled that only fires on proven absence, never on a lost response. B.T, who is building Prokura, made the same acting/settled/failed split from a different project the same day. Separately, an open OWASP research draft for a trust-vocabulary crosswalk had already folded part of our table into its own text in October, under a section heading it gave the name Three kinds of nothing.

Four people, four projects, no coordination between them. The shape repeating on its own is the finding here, not any one tool.`,
      },
      {
        type: "facts",
        heading: "What you can check",
        intro: "Each card links to the comment or document where a stranger can read it in full.",
        items: [
          { value: "284 situations", label: "our own decision table in agent-receipt-verify, hold, deliver or refuse, tested against planted faults", href: "https://github.com/holistis/agent-receipt-verify/blob/main/vectors/settlement-pending/README.md", hrefLabel: "The decision table" },
          { value: "Brandon, Voicescape", label: "proposed the same three states independently, from a production payment system on Hedera, in the same thread", href: "https://github.com/google-agentic-commerce/AP2/issues/308#issuecomment-7889307498", hrefLabel: "His comment" },
          { value: "B.T, Prokura", label: "made the same acting, settled, failed split from a different project, the same day", href: "https://github.com/google-agentic-commerce/AP2/issues/308#issuecomment-7911765470", hrefLabel: "His comment" },
          { value: "OWASP PR 80", label: "an open research draft that already cites our table under the heading Three kinds of nothing", href: "https://github.com/OWASP/Agentic-Evidence/pull/80", hrefLabel: "The draft" },
        ],
      },
      {
        type: "md",
        text: `## What we do not claim

None of the four threads above has settled into anything official. AP2#308 has no maintainer decision yet on which state split, if any, becomes the sample's actual contract. OWASP#34 and its draft PR 80 are not a published standard, and the draft credits far more people than us for far more of its text. The working group behind the payment-dispute table we also contributed has not written its charter yet. We have no paying customer for any of this, and four people converging on one shape does not prove the shape is right, only that people who disagree about almost everything else did not disagree about this one.

We are Tokenizen (tokenizen.nl) and we build agent-receipt-verify ourselves, so we are not a neutral party on whether our own table is a good fit.`,
      },
      {
        type: "cta",
        heading: "Read the threads yourself",
        text: "Every claim above is a dated GitHub comment or an open pull request. Read them in order and judge the convergence for yourself.",
        links: [
          { label: "AP2 issue 308", href: "https://github.com/google-agentic-commerce/AP2/issues/308" },
          { label: "OWASP Agentic-Evidence pull request 80", href: "https://github.com/OWASP/Agentic-Evidence/pull/80" },
          { label: "agent-receipt-verify on GitHub", href: "https://github.com/holistis/agent-receipt-verify" },
        ],
      },
    ],
  },
  {
    slug: "what-a-consumer-watchdog-just-described",
    kind: "note",
    date: "2026-12-22",
    title: "A consumer watchdog just described the exact gap our hold, deliver, refuse states are built for",
    dek: "The Dutch Consumentenbond warned this week that Meta's Muse assistant does not make clear what it was allowed to do, and that Meta's own terms move the blame for mistakes onto the user. That is the authorization and evidence gap we spend our days on, from a different direction.",
    description:
      "A consumer watchdog's warning about an AI assistant in WhatsApp describes the exact authorization and evidence gap our own work is built to close.",
    tags: ["Tools", "x402"],
    readMinutes: 3,
    blocks: [
      {
        type: "md",
        text: `On 22 December 2026 the Dutch Consumentenbond published a warning about Muse, Meta's AI assistant in WhatsApp, which can book trips, answer email and place orders on its own. Two of its findings are not really about WhatsApp. They are the general shape of what happens when an autonomous agent acts with real consequences and nobody downstream can check what it was actually allowed to do.

First, the watchdog found that Muse often does not explain clearly enough what it is asking permission for. Second, Meta's own terms shift most of the responsibility for mistakes onto the user. Put together: a scope nobody can read back afterward, attached to a responsibility nobody wants to hold.

That pairing, an unclear grant of authority next to a disclaimed outcome, is the same shape we described two days ago in agent-receipt-verify's settlement-pending table: a record has to separate what was authorized from what was actually settled, confirmed or refused, each a distinct, checkable state rather than one blurred "it did something." We did not build that table for a WhatsApp assistant and make no claim that it would fit one as it stands. The parallel is in the shape of the gap, not a ready answer: an agent that can act on your money or your mail needs a record of the boundary it was given and the outcome it reached, in a form someone other than the agent's own maker can read back.

We have not built a consumer-facing version of this. What we have is the underlying habit, applied so far to payments between agents: never collapse "allowed to try," "it worked," and "it did not" into a single flag, and write down which one happened in a form a stranger can check.`,
      },
      {
        type: "md",
        text: `## What we do not claim

We do not have a product that explains Muse, or any consumer assistant, to its users. We did not test Muse and have no opinion on Meta's specific implementation beyond quoting the watchdog's own findings. The two other gaps the same report and its comment section raised, a user's mailbox contacts having their messages reach Meta without ever agreeing to that, and a recommendation that may be paid for without saying so, are not something we have solved, or even looked into in depth yet. We are checking that honestly before claiming anything about either one.

We are Tokenizen (tokenizen.nl) and we build agent-to-agent payment evidence ourselves, so take the parallel above as our own framing of a gap we recognise, not as independent commentary on Meta or on Muse.`,
      },
      {
        type: "cta",
        heading: "Read the source",
        text: "The Consumentenbond's findings, not our paraphrase of them.",
        links: [
          { label: "NU.nl: Consumentenbond waarschuwt voor risico's AI-assistent in WhatsApp", href: "https://www.nu.nl/economie/6420656/consumentenbond-waarschuwt-voor-risicos-ai-assistent-in-whatsapp.html" },
          { label: "Our settlement-pending decision table", href: "https://github.com/holistis/agent-receipt-verify/blob/main/vectors/settlement-pending/README.md" },
        ],
      },
    ],
  },
];

export function postPath(slug: string): string {
  return `/notes/${slug}`;
}

export function findPostByPath(path: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => postPath(post.slug) === path);
}
