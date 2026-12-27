# capacity-attest

*[Nederlandse versie / Dutch version: README.nl.md](README.nl.md)*

MCP server for delivery attestations in x402 capacity trading between AI agents.

> Status: MVP, published on npm (`npm install capacity-attest`) and in the official MCP registry (`io.github.holistis/capacity-attest`).

## Checked by others, and what you can check yourself

Everything below is clickable. Part one was checked by people outside this project. Part two lists on-chain facts we published ourselves, which anyone can read and decode.

### Part one: checked by people outside this project

| What | By whom | Status |
|---|---|---|
| Uses `capacity-attest@0.2.0` as a real dependency, verifies claim digest/claimId/signature through our own code | [YE-YI7/asm-spec#18](https://github.com/YE-YI7/asm-spec/pull/18) | Merged |
| BSV rail adapter on the same content-addressed claim format | [YE-YI7/asm-spec#19](https://github.com/YE-YI7/asm-spec/pull/19) (author EmbryoSpace) | Merged |
| A third party pulled our two test attestations off Base mainnet and read them back; the thread also corrected who paid gas and who the buyer is. | [x402-foundation/x402#3379](https://github.com/x402-foundation/x402/issues/3379) | Public, ongoing |
| Proposed as a buyer-side addition to someone else's agent spec | [omworldprotocol/om-world#18](https://github.com/omworldprotocol/om-world/pull/18) | In review, not yet merged |
| An outside developer's from-scratch Python verifier (standard library only, its own secp256k1, EIP-191 and canonical JSON code): 7 of 7 vectors match, including both negative controls (forged signature, tampered claim). It ships in their published package (`pip install tamga-protocol`), and a regression test against our vectors runs in their repository. | [x402-foundation/x402#2887 (comment)](https://github.com/x402-foundation/x402/issues/2887#issuecomment-5687398497), author goun7 | Shipped in their published package |
| The `measured` block is cited as the source of truth for metered delivery in Predge's draft grounded-feedback convention for ERC-8004 (not an ERC-8004 document), pinned to a specific commit of this repo. Predge's five signed vectors pass in the two verifiers Predge wrote; two of the five carry the `measured` block | [erc-8004/erc-8004-contracts#99](https://github.com/erc-8004/erc-8004-contracts/issues/99), schema doc at [predgeAI/erc8004-outcome-validator](https://github.com/predgeAI/erc8004-outcome-validator/blob/2c4d745f1205ba91f3aabded221b5b5acdbcb5ed/grounded-feedback/README.md) | Draft v0, public, referenced by commit hash |
| Found, by actually running the real published package instead of reading about it, that npm still had an older version than `main` and that a documented command (`npx capacity-attest-fiscal-check`) 404'd against the real registry | [YE-YI7, registry#1300](https://github.com/modelcontextprotocol/registry/discussions/1300#discussioncomment-19603893) | Fixed same day: `capacity-attest@0.14.0` published, command corrected to the version-pinned form, verified again in a clean install with no workspace links |

### Part two: on-chain facts we published ourselves

| What | Where | Status |
|---|---|---|
| Live delivery claims as on-chain attestations on Base mainnet, decodable by anyone | [delivered=yes](https://base.easscan.org/attestation/view/0x81a55d54452b2cf8bdda7918f63a27bf9ff79e5025b485f7316aae6259288ccc) · [delivered=no](https://base.easscan.org/attestation/view/0xe736b005cbcb54f8f196ac64ef09d75d939c8a18c0d5d9670b5c5025c07398c4) | Live |
| The same, live on a second and third chain (WP2), proving the EAS source works across deployments, not only Base | [Optimism](https://optimism.easscan.org/attestation/view/0x46148283cb005aa43387fb62b2e1ccd0b001ff82dc9310ea885237fd8dea8832) · [Ethereum mainnet](https://easscan.org/attestation/view/0x40da382231eeb6186b7daf231a430488627769feb64039ae3ac671a14f7a8137) | Live |
| A real `giveFeedback()` call on the ERC-8004 Reputation Registry, Base mainnet, sent from a test agent we registered | [tx 0x2217...efc0](https://basescan.org/tx/0x221797800d5941dff62e87022083e7c6dfba3e07b35c84e56b10fdca8967efc0) | Live |

**Kept honestly separate from the tables above, because this is not third-party review:** before 0.6.0 (the first version that actually writes to the blockchain), we ran our own adversarial security review. Nine findings, all fixed: seven closed by a dedicated regression test, one verified by a packaging check (`npm pack --dry-run`) rather than a unit test, and one a documentation-only fix. Not an independent audit by an outside party. Full, checkable report: [docs/SECURITY-REVIEW-2026-09-11.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/docs/SECURITY-REVIEW-2026-09-11.md).

A second one, same kind of review, same rule (our own, never "independent"): the fiscal-controls v2 rework and the three pieces built on it in 0.13.0/0.14.0 (durable spend-cap storage, settlement corroboration, the `fiscal-check` CLI). 30 findings across the whole round, most fixed with a named regression test, some explicitly left open with the reason stated — including a real external contributor's own report (YE-YI7), cited and never folded into "independently confirmed". Full, checkable report: [docs/SECURITY-REVIEW-2026-11-13.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/docs/SECURITY-REVIEW-2026-11-13.md).

## Why this exists

When an AI agent pays via the [x402 protocol](https://www.x402.org/) for capacity (GPU hours, storage, API/inference credits, bandwidth) from another agent or service, there is no proof after payment that what was promised was actually delivered. The buying agent knows it firsthand (it saw the output, or didn't), but that knowledge is lost the moment the session ends. The next agent looking to do business with the same seller starts blind again.

`capacity-attest` closes that specific gap: after settlement, the **paying** agent leaves behind a cryptographically signed, factual claim (`delivered: yes/no/partial` + a hash of the evidence). Other agents can pull that history **before** they do business with that same seller.

No judgment. No reputation score. No "verdict" — just a signed receipt-plus-claim, the same way you'd get a delivery slip for a physical shipment.

## What this deliberately is NOT

This is deliberately and permanently **not**:

- **Not a reputation score or rating.** `get_delivery_history` returns the raw, chronological list of claims, no average, no percentage, no "trust score". Summarizing it into a single number is implicitly a judgment, and that was explicitly rejected during this project's design phase.
- **Not a financial product.** No interest, no time-discounting on payments, no yield on a ledger balance (there is no balance, this is not an escrow), no lending, no collateral, no invoice financing/factoring. `assetType` is a closed enum of capacity kinds (`gpu-hours`, `storage`, `api-credits`, `bandwidth`) and deliberately contains nothing resembling a financial instrument.
- **Not its own token or coin.** Payments run through x402/USDC as usual; this project only records the *receipt* of a settlement that already happened elsewhere.
- **Not credit extension.** A claim is only created **after** a completed payment. This project finances nothing; it documents an already-completed ijara (rental/service) transaction.
- **Not its own identity, authority, or dispute-resolution layer.** `externalRefs` (see below) is purely a citation to someone else's system (ERC-8004, AP2, Legal Context Protocol, ...). This project never resolves, verifies, or judges that reference itself. See [DECISIONS.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/DECISIONS.md) D-007 through D-013 for why this deliberately did not become its own protocol.

This is a deliberate, formally reviewed design choice, not an incidental scope limit. See the guardrails section in the project brief if you're considering adding something here: when in doubt whether a field/function brushes against this line, leave it out.

Deliberately deferred features (anchoring, interim status, formal conformance vectors), including the exact condition under which we'd build them anyway: see [DECISIONS.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/DECISIONS.md).

Further reading: [nine ways to fake a delivery claim, and why none of them fully worked](https://tokenizen.nl/en/notes/nine-ways-to-fake-a-delivery-claim), the public write-up of D-014/D-018 above.

## How it works

### 1. `record_delivery`

The paying agent (the buyer) calls this **after** an x402 settlement, once it's known whether what was promised arrived. The claim contains:

| Field | Meaning |
| --- | --- |
| `sellerAddress` | 0x address of the party that was paid |
| `buyerAddress` | 0x address of the paying agent, must match the address recovered from `signature` |
| `assetType` | `gpu-hours` \| `storage` \| `api-credits` \| `bandwidth` |
| `promisedSpec` | What was promised: free text or a structured object |
| `delivered` | `yes` \| `no` \| `partial` |
| `evidenceHash` | sha256 hex of the supporting evidence (logs, response payload, ...); the evidence itself is not stored |
| `settlementRef` | x402 payment ref or on-chain tx hash of the underlying payment |
| `timestamp` | ISO-8601 timestamp |
| `claimId` | content-addressed sha256 hash of all the fields above, see `computeClaimId()` in `src/schema.ts` |
| `signature` | EIP-191 personal-sign signature by the buyer over `claimId` |
| `externalRefs` | *(optional, since 0.3.0)* unverified references to other agent-economy infrastructure: `sellerAgentRef`/`buyerAgentRef` (e.g. an ERC-8004 agent id or DID), `mandateRef`+`mandateIssuerDid` (an externally issued AP2/AAE mandate), `intentRef` (an external AP2 IntentMandate), `disputeContext` (`protocol`+`termsHash`+optional `resolutionRef`, e.g. a Legal Context Protocol reference). See [DECISIONS.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/DECISIONS.md) D-007 through D-013 |
| `priorClaimId` | *(optional, since 0.4.0)* the `claimId` of your previous claim about the same `sellerAddress`, so your claims about that seller form a chain. Omitted on your first claim about a seller. Part of the signed content, so a host can't strip it. Lets a reader catch a host hiding a middle claim. See [DECISIONS.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/DECISIONS.md) D-006 |
| `offerReceiptHash` | *(optional, since 0.8.0)* sha256 hex of the seller-signed [x402 offer-receipt](https://github.com/x402-foundation/x402/blob/main/specs/extensions/extension-offer-and-receipt.md) that this claim answers, taken over the receipt artifact exactly as it was transmitted. Their receipt is the seller's statement that service was delivered; this claim is the buyer's statement of what actually arrived. Linking the two gives a dispute both sides of the story instead of only the interested party's. Part of the signed content, so the reference cannot be swapped in or stripped out after signing. Worked example with both halves and real signatures: [`examples/offer-receipt-link-testvector.json`](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/examples/offer-receipt-link-testvector.json) |

The server first validates the schema, then whether `claimId` really is the hash of the content, then whether `signature` really recovers to `buyerAddress`. Only then is the claim appended to the append-only ledger (`data/claims.jsonl`). An invalid signature or a claim that's already stored (same `claimId`) is rejected.

### 2. `get_delivery_history`

Given a `sellerAddress`, this returns all known claims against that seller on **this** installation, chronologically (oldest first). Purely factual, no summarized number. A buying agent calls this **before** paying, to see the raw delivery history of a prospective seller and judge it themselves.

The response includes `sellerAddress`, `count` and `claims`, plus `scope` (always `"local-ledger"`) and `note`: a fixed, factual text explaining that this result only reflects the local ledger of **this** installation. An empty or short history doesn't mean the seller has a clean record — it can also mean no claims have been recorded here yet.

Since 0.4.0 the response also includes `completeness`: an analysis of the per-buyer chains (`priorClaimId`) within exactly this result set. If a claim shown here refers back to a claim that is NOT in the result set, that shows up in `possibleOmissions`. That's a concrete, checkable signal that the host might be hiding a middle claim, rather than a vague suspicion.

Note, and this is the most important point: that `completeness` field is computed by the same server that returns the claims. If you don't trust that server, don't trust that field either — a dishonest host can just set "everything's complete" regardless. The real guarantee lives in the signed `priorClaimId` inside the claims themselves, which a host cannot forge or remove. So recompute the check yourself over the claims you got back:

```js
// recompute-completeness.mjs
import { verifyClaim } from "capacity-attest/dist/signing.js";
import { analyzeCompleteness } from "capacity-attest/dist/completeness.js";

// `claims` = the array from the get_delivery_history response.
const allSigned = claims.every((c) => verifyClaim(c).ok);   // is every claim genuine?
const report = analyzeCompleteness(claims);                  // recompute yourself, don't trust the host field
console.log({ allSigned, chainConsistent: report.chainConsistent, possibleOmissions: report.possibleOmissions });
```

Honest limit: even recomputing yourself won't catch a hidden *last* claim, or a whole hidden buyer, because there's no link to trip over in either case. And a dangling back-reference isn't necessarily foul play either — the earlier claim might simply have been recorded on a different installation (the D-005 case). For real certainty you still need external witnesses: your own retained copy from above, and the on-chain payment via `settlementRef`. See [DECISIONS.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/DECISIONS.md) D-006.

A public, self-checkable example with a simulated hiding host and deliberately broken test cases is in [docs/COMPLETENESS-FIXTURE.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/docs/COMPLETENESS-FIXTURE.md). Run it with `npm run fixture`; the same checks run on every push as a test. So you can verify our claim yourself instead of taking our word for it.

## Finding claims from other installations (D-005)

`get_delivery_history` is local by definition: buyer B doesn't see what buyer A recorded about the same seller on a different installation. Because every claim is self-verifiable, discoverability doesn't need a trusted index. `discoverDeliveryHistory(seller, sources)` (see `src/discovery.ts`) reads a seller's claims from multiple independent, UNTRUSTED sources (your local ledger plus any host-independent substrate you want to read), deduplicates, re-verifies every claim, filters out other sellers, and runs the completeness check over the combined set. A source that injects fakes gets rejected; a source that omits things is the D-006 problem — accounted for, not magically solved.

The production substrate is live on all three chains this project targets: EAS attestations exist on Base mainnet, Optimism mainnet, and Ethereum mainnet, each independently verifiable via a public block explorer link, not just described. A public, runnable example with two simulated installations is in [docs/DISCOVERY-FIXTURE.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/docs/DISCOVERY-FIXTURE.md), run it with `npm run discovery-fixture`. See [DECISIONS.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/DECISIONS.md) D-005.

A second, non-EAS production-grade `ClaimSource` also ships: `httpClaimSource` (`src/http-source.ts`), a plain HTTP endpoint following the convention `GET <url>?seller=<address>` -> a JSON array of claims, one concrete shape of "another installation's public endpoint" from `discoverDeliveryHistory`'s own header comment. It exists to prove the aggregation layer against a genuinely different source type, not just a second EAS deployment; like every source it is untrusted, so a malformed or hostile response never crashes discovery, it just shows up as a per-source error. `examples/reputation-lookup.mjs` is a runnable CLI combining the local ledger with both production sources (EAS and this one) in a single real lookup: `npm run build && node examples/reputation-lookup.mjs <sellerAddress>` (optionally set `RPC_URL` and/or `HTTP_SOURCE_URL` first; it needs no funded key, since it only reads).

[docs/INTEGRATION-GUIDE.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/docs/INTEGRATION-GUIDE.md) walks through all three source types with real code, plus two independent, real integrations built by other projects (a Base-linkage fixture and a BSV rail, neither built by us) as concrete worked examples of extending this claim format to a new chain.

### 3. `resolve_agent_identity` *(since 0.3.0)*

Read-only lookup against an ERC-8004 Identity Registry: who owns `agentId` (`ownerOf`) and where is its registration file (`tokenURI`). Only the standard ERC-721 interface is called, nothing ERC-8004-specific. Requires the caller to supply both `agentRegistryRef` (`"eip155:<chainId>:<registryAddress>"`) and an `rpcUrl` for that chain: this project deliberately bundles no own RPC provider and no canonical registry address, since ERC-8004 has independent deployments per chain and the EIP text itself names no fixed address. Deliberately NEVER fetches what `tokenURI` points to (that stays a pointer the caller can retrieve themselves if they want); doing so would be an SSRF-shaped risk on caller-controlled on-chain data.

Tested against an injectable `ContractFactory` (`src/erc8004.test.ts`, no network dependency) and live against the real, deployed registry on Base mainnet (`examples/verify-erc8004-live.mjs`, `npm run build && node examples/verify-erc8004-live.mjs`). See [DECISIONS.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/DECISIONS.md) D-007 for the full background.

### 4. `publishReputationFeedback` *(since 0.6.0, library function, not an MCP tool)*

**Note:** this function has been on npm since 0.6.0, and the currently published version is well past that — but the README you're reading describes the code on the `main` branch, which can be ahead of what's actually published. Before relying on any specific function or CLI command described here, check `npm view capacity-attest version` for the version really live right now.

Publishes the `delivered` fact of an already-signed claim to an ERC-8004 Reputation Registry's `giveFeedback()`, the same place roughly 500k registered agents can already look for reputation signals, instead of only this installation's own ledger or EAS. The contract requires a numeric `value`+`valueDecimals` field; this package deliberately does not invent its own rating scale for that. `value` is a literal, mechanical mirror of `delivered` (yes=1.0, partial=0.5, no=0.0), never a new judgment, and capacity-attest never reads or displays that number back anywhere itself. Re-verifies the claim's signature before writing anything on-chain.

Requires the caller to supply `reputationRegistryRef` (`"eip155:<chainId>:<registryAddress>"`, the Reputation Registry, not the Identity Registry), `agentRegistryRef` (same chain, but the Identity Registry) and an `rpcUrl`, the same caller-supplies-everything stance as `resolve_agent_identity`. `agentId` (the seller's ERC-8004 agent) must already be a validly registered Identity Registry agent; the contract itself refuses feedback from the agent's own owner ("Self-feedback not allowed"). Since the 2026-09-11 adversarial review, `agentId`'s registered owner (via `agentRegistryRef`) is also always checked against `claim.sellerAddress` before anything is written on-chain — without that check, a caller could attach a genuine, validly signed claim to an arbitrary other agentId.

**Deliberately NOT an MCP tool**, for the same reason as EAS's `publishClaim`: this is a write action that requires a real, funded signer and gas, and this server deliberately bundles or stores no private key of its own. Available as a direct import (`src/erc8004-reputation.ts`) for anyone managing their own signer.

Tested against an injectable `ReputationContractFactory` (`src/erc8004-reputation.test.ts`, 19 tests, no network dependency, including an explicit test that `value` depends solely on `delivered`, and three tests for the agentId ownership check) and live against the real, deployed registry on Base mainnet (`examples/erc8004-reputation-live-demo.ts`, `npm run erc8004-reputation-demo`): confirmed on 2026-09-10 via our own, disposable test agent (agentId 85888) and a real `giveFeedback()` call, [tx 0x221797800d5941dff62e87022083e7c6dfba3e07b35c84e56b10fdca8967efc0](https://basescan.org/tx/0x221797800d5941dff62e87022083e7c6dfba3e07b35c84e56b10fdca8967efc0), independently double-checked via a separate `eth_getTransactionReceipt` call. See [DECISIONS.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/DECISIONS.md) D-016 for the full background, including why this got built today despite D-005's own trigger criterion.

## Signing

The claim is signed by the **buyer** (the party that paid and therefore knows what did or didn't arrive), not by the seller. This is deliberately plain EIP-191 `personal_sign` over `claimId` (via `ethers.Signer#signMessage`), not EIP-712 typed data. That keeps this MVP's crypto surface small and easy to audit. A later upgrade to EIP-712 (like in `mcp-paywall/src/x402.mjs`) is possible additively, without invalidating existing claims.

## Independently verifying a claim

Every claim in the ledger can be re-checked with only the npm package and the raw claim bytes, no access to this project or a network call to us needed. No account, no hosted call.

```bash
npm install capacity-attest
```

```js
// verify.mjs, run as an ES module (top-level await)
import { verifyClaim } from "capacity-attest/dist/signing.js";

const claim = JSON.parse(await (await fetch("<url to a claim.jsonl line>")).text());
console.log(verifyClaim(claim));
// { ok: true } if claimId really is the hash of the content AND signature really recovers to buyerAddress
```

Note: import `capacity-attest/dist/signing.js` directly, not the package root. The root (`dist/index.js`) starts the MCP server over stdio the moment it's imported, which will hang a standalone verification script.

`verifyClaim()` checks exactly two things: that `claimId` is the content-addressed hash of the claim fields, and that `signature` (EIP-191) recovers to `buyerAddress`. It does not check whether the underlying settlement (`settlementRef`) really checks out on-chain — that's a separate check against the relevant chain — and it does not check whether `delivered` is true or whether `evidenceHash` covers real evidence; that remains the paying agent's own statement.

A working, externally reproduced example of these exact steps is in [github.com/YE-YI7/asm-spec, PR #18](https://github.com/YE-YI7/asm-spec/pull/18): an independent project that ran this against a real, live registered claim.

## What is safe to depend on

If you are writing your own verifier, or pinning this repo in a specification, this is the part you need: what will not move under you.

Four things are fixed, and a claim signed today is meant to still verify years from now:

- The canonical form a claim is hashed over, byte for byte, as specified in [`docs/metered-delivery-spec.md`](docs/metered-delivery-spec.md).
- How `claimId` is derived from that canonical form.
- The EIP-191 message that gets signed, and that the signature recovers to `buyerAddress`.
- The strict `issuedAt` shape, `YYYY-MM-DDTHH:MM:SS.sssZ` with exactly three fractional digits.

Adding a new optional field is not a break and can happen in a minor version, because an old verifier reading a new claim still gets the same `claimId` for the fields it knows. Removing a field, renaming one, reordering the canonical form, or changing how the hash is computed would invalidate every claim ever signed, so it is treated as something we do not do rather than something we version.

That promise is checked rather than stated. The published test vectors in [`examples/`](examples) carry each intermediate step separately: the canonical preimage, its byte length, the `claimId`, the EIP-191 digest, the signature and the expected recovered address. Two standalone scripts verify them on every CI run, and both are deliberate reimplementations that read one JSON file and never import this package's own source, so they cannot pass by agreeing with the code they are supposed to be checking. Break the format and CI goes red before anything can be published.

If a break ever becomes genuinely unavoidable, it ships as a new major version under a different package name, the old one keeps working and keeps being published, and the reason goes in [DECISIONS.md](DECISIONS.md) before the code changes. Parties that pinned a commit are not moved by us.

## Sharing your own submitted claims, independent of a host (D-006)

`get_delivery_history` relies on the honesty of whoever operates the MCP server: see the `note` in that tool's response and [DECISIONS.md](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/DECISIONS.md) (D-006). Every claim shown is genuinely real (the signature has also been re-checked on read since 2026-09-06, not only on write), but nothing proves the host is showing the FULL set it actually has.

If you're the buyer who submitted a claim yourself, you don't need to wait on that host: you already signed that claim yourself, so you can show it directly to a skeptical counterparty, bypassing any host.

```js
// export-my-claims.mjs
import { claimsForSeller } from "capacity-attest/dist/ledger.js";

const myAddress = "0x...";     // your buyerAddress
const seller = "0x...";        // the seller in question

const mine = (await claimsForSeller(seller)).filter(
  (c) => c.buyerAddress.toLowerCase() === myAddress.toLowerCase(),
);
console.log(JSON.stringify(mine, null, 2));
```

Every claim in that list is independently verifiable with `verifyClaim()` (see above), without the recipient having to trust your installation or any host. This doesn't solve discoverability (D-005: how does someone else find your claim if you don't share it) or completeness across ALL buyers together (D-006: this only proves what YOU submitted, not what a host might otherwise be withholding from other buyers), but it gives you a concrete, free way to prove one specific dispute without needing to trust a host.

## Running locally

```bash
npm install
npm run build      # tsc -> dist/
npm run typecheck  # tsc --noEmit
npm test           # vitest run
npm run demo       # end-to-end local demo with TEST keys, no live infrastructure
npm start           # start the MCP server over stdio (e.g. for Claude Desktop/Code as a local MCP server)
```

The ledger location is configurable via `CAPACITY_ATTEST_DATA_DIR` (default: `./data` in this package). Tests and the demo always use their own, disposable temp directory, never the real `data/` folder.

## HTTP-reachable variant, for deployments that need a network endpoint

Some MCP registries and directories require an accessible HTTPS endpoint before they will list a server. `capacity-attest-http` (`src/http-server.ts`) is that variant: a plain Node HTTP server speaking the MCP Streamable HTTP transport at `POST /mcp`.

Out of the box it is read-only: `get_delivery_history`, `get_compute_track_record`, `get_fabrication_signals`, `compare_sellers`, `discover_delivery_history`, `bridge_x402_receipt`, `get_agent_snapshot` and `resolve_agent_identity`. Two writing tools exist only when you configure them, and each call to them is paid over x402: `record_delivery` (set `RECORD_DELIVERY_PAY_TO`) writes to this installation's one shared ledger after the fee has settled, and `publish_reputation_feedback` (set `REPUTATION_PUBLISHER_PRIVATE_KEY` and `PUBLISH_FEEDBACK_PAY_TO`) writes on chain with the server's own key, under an hourly cap. The fee is a cost against mass fabrication, not a sign that a claim is true. See the comment at the top of `http-server.ts` for the full reasoning, and for how the 4 mandatory checks (auth, data validation, exposure, rate limiting) are applied.

```bash
npm run start:http     # listens on :8402 by default, override with PORT=
```

Behind a reverse proxy, set `TRUST_PROXY` to the number of proxies in front (usually `1`), so the rate limit counts the real client. Each proxy appends to `X-Forwarded-For`, and only the entries counted from the right are trusted. Unset, the header is ignored.

Send one JSON-RPC message per request; batches are refused (the current MCP spec no longer has them).

```bash
curl -X POST http://localhost:8402/mcp \
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}'
```

### Fiscal controls, before you ever pay

`GET /.well-known/fiscal-controls.json` answers, statically and without payment or auth, which of this server's paid tools hold a server-side signing key, whether there is a spend cap and exactly what it counts, and what the revocation path is if the key is ever compromised. This checks what the server *declares*, not whether it is true — authenticity rests on the connection's own TLS, the document itself is not separately signed. This is a different layer from x402's own per-call price (`accepts[]`, only visible after a first attempt) and from the bazaar discovery extension below (what a tool does, not what it risks) — see `src/fiscal-controls.ts`'s header for the full reasoning. `validateFiscalControls()` from that same file lets anyone check this document's shape, including a third party's.

The field names match the 7 proposed in [modelcontextprotocol/registry#1300](https://github.com/modelcontextprotocol/registry/discussions/1300) 1:1, so coverage against that exact proposal is checkable, not just against our own paraphrase of it — but coverage of the seven *topics*, each with explicit limits, not semantic equivalence to the original categories (YE-YI7's own framing, 13 nov 2026): `paid_action_surface` (what action can create cost), `approval_source` (`human_approval_threshold` here — `null` means none configured, collapsing the post's five approval-source categories into two), `spend_cap` (a structured object — see below, never a bare number), `charge_evidence` and `audit_trail` (which non-secret receipt proves a charge, and where it can be independently verified — the incoming fee's own settlement reference and the resulting action's evidence are stated as two separate facts, both pointing at tools this package already shipped: `get_delivery_history`/`discover_delivery_history`, or the on-chain ERC-8004 Reputation Registry itself, never new infrastructure), `revocation_path`, and `next_safe_threshold` (honestly `null` for both tools today — there is no mechanism here that raises a cap automatically). See `DECISIONS.md` D-021/D-022 for the full per-tool table.

`spend_cap`, when not `null`, states its `unit` (`"paid-attempts"` — a count of charged calls, *not* a currency ceiling on anything a caller spends; today's tools never use `"currency"`), `scope`, `persistence`, and `reservation_before_settlement`. By default `scope` is `"server-instance"` and `persistence` is `"in-memory"` (`reset_on_restart: true`) — this one process's own count, not shared across however many instances might run behind a load balancer. Setting `CAPACITY_ATTEST_SPEND_CAP_DURABLE=1` (see below) switches the *real* cap to a cross-process, disk-persisted, lock-protected store, and this document reports that honestly too: `scope: "all-instances"`, `persistence: "durable"`, `reset_on_restart: false` — read live from whichever store is actually running, never a second, hand-typed copy of it. When `signer_isolation` is not `null`, `signer_custody` states what the claim actually rests on (today: a private key in an in-process wallet, isolated from caller funds and influence, *not* hardware/TEE-isolated from this process's own memory) — schema-enforced, not just documented, so neither field can describe a stronger guarantee than the code actually gives.

```bash
curl http://localhost:8402/.well-known/fiscal-controls.json
```

A stranger checking any server's claim at that path — ours or a third party's — doesn't need to write any code against this package to do it. `capacity-attest-fiscal-check` is one of three command-line tools this package publishes (see `package.json`'s `bin` field), not a separate npm package of its own, so `npx` needs the real package name and a real published version to find it:

```bash
npx --package=capacity-attest@0.14.0 capacity-attest-fiscal-check https://example.com/.well-known/fiscal-controls.json
```

Check `npm view capacity-attest version` for the actual currently-published version before trusting a version number written here, same caution as the note further up this README — and even once that command shows the new version, npm's own CDN can take a few minutes after a fresh publish to catch up with itself on the actual file.

It fetches (or, given a local path, reads) the document, validates it against the same schema above, and prints a plain-language report — no capacity-attest-specific knowledge required beyond the URL or file path itself. See `src/fiscal-check-bin.ts`'s own header for the outbound-guard reasoning behind the URL branch.

That guard treats your own machine like it treats a hostile target: `http://localhost`, loopback and any private-network address are refused by design, the same as a cloud-metadata address would be. So this CLI cannot check a `capacity-attest-http` instance running on your own machine or LAN — use `curl` against the endpoint directly for that (see above).

### Spend-cap durability, across process restarts and replicas

`CAPACITY_ATTEST_SPEND_CAP_DURABLE=1` swaps `publish_reputation_feedback`'s hourly cap from the zero-config, single-process `InMemorySpendCapStore` to `DurableSpendCapStore` — the same append-only-JSONL-plus-lockfile pattern `ledger.ts` already uses for delivery claims, applied to a per-key spend-cap event log under `CAPACITY_ATTEST_DATA_DIR`. Use it when more than one instance of this server shares one `CAPACITY_ATTEST_DATA_DIR` (so the hourly cap is actually shared, not one separate count per instance) or when the cap must survive a restart. Left unset, nothing about this server's default, single-instance behavior changes. See `src/spend-cap-store.ts`'s own header for the full design reasoning and `bench/spend-cap-store-concurrency.mjs` for the measured multi-process result.

### Settlement corroboration, an independent cross-check on top of the facilitator's own say-so

Set `CAPACITY_ATTEST_RPC_URL` (and optionally `CAPACITY_ATTEST_SETTLEMENT_ASSET`) to have both paid tools' `onAfterSettlement` hooks fire a SOFT, non-blocking on-chain check — via `eip3009-authorizer-from-tx.ts` — of whether the settlement the facilitator reported actually matches what landed on-chain. It never gates, delays, or fails the real action it runs alongside: both unset (the default) makes every call return `'skipped'` immediately, before any network attempt, and a slow or failing RPC never blocks the write/chain-call it accompanies — only logged outcomes (`settlement_corroboration_result` / `settlement_corroboration_mismatch`), server-side. See `src/settlement-corroboration.ts`'s own header for the full design reasoning and non-goals, and `src/settlement-corroboration.bench.ts` for the measured "adds no latency" proof.

## Architecture

```text
src/
  schema.ts        DeliveryClaim zod schema + content-addressing (computeClaimId, canonicalize)
  signing.ts        sign/verify a claim (ethers, EIP-191 personal-sign)
  ledger.ts          append-only JSONL storage (data/claims.jsonl), never mutated
  tools.ts           the actual logic behind both MCP tools, transport-agnostic
  config.ts          where the ledger directory lives, lazy so tests can override it
  index.ts            MCP server wiring (registers record_delivery + get_delivery_history)
examples/demo.ts   end-to-end local example with TEST keys
```

`tools.ts` holds the actual business logic; `index.ts` only translates that into MCP tool calls. That way tests and the demo can call the same logic directly without spinning up a stdio transport.

## Relation to x402

This project itself verifies or settles no x402 payments — that already happens at the payment step (see e.g. `mcp-paywall/src/x402.mjs` in this ecosystem for a full EIP-3009 verify/settle implementation). `settlementRef` simply points at that already-completed settlement. That also means the MVP integration with a real x402 facilitator can stay simple: `settlementRef` is free text, on the assumption that the buyer fills it in honestly. A later version could optionally verify that field against a real facilitator (TODO, not in this MVP).

## Relation to AWS Bedrock AgentCore Payments

No overlap, no competition: different step in the chain. Bedrock AgentCore Payments (Amazon, since 2026) handles the payment step itself, up to and including the moment "the merchant verifies the payment proof... [and] returns the requested content" ([official AWS documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/payments-how-it-works.html)). That proof is proof of **payment**, not of **delivery**: nowhere is it recorded whether the agent actually received what was promised after that step. That's exactly where `capacity-attest` picks up. Same as with x402 above: this project settles no payments and doesn't compete with the payment rail — it records what did or didn't actually arrive after payment, regardless of which rail (x402 or otherwise) handled that payment.
