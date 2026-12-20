---
titel: Reactie op review PR 4209 (x402)
status: verstuurd
ja-datum: 2026-12-15
verstuurd-op: 2026-12-15
datum: 2026-12-15
bijgewerkt: 2026-12-15
---

## Aan
rrrrayyyy, reviewer van x402-foundation/x402 pull request 4209 (helper computeRequestFingerprint). Geplaatst als gewone reactie onder de PR (het poort-script kan geen antwoord in een inline reviewdraad plaatsen): https://github.com/x402-foundation/x402/pull/4209#issuecomment-7750647465 (15 dec 2026, teruggelezen gelijk, grootboeknummer x402-4209-review-antwoord).

## Tekst

Koning zei "oke is goed" en later "doe de reactie en dan klaar" (15 dec). Twee losse concepten zijn een reactie geworden; na twee leesrondes van ChatGPT is de tekst aangescherpt (12 bevindingen, besluiten per punt in D:/Code/_tmp-claude/pr4209-reactie/besluiten.md; review 2e31ed02c057). De tweede lezer draaide met Nadenken aan (log: nadenken na klik: true).

Vooraf gedaan op onze PR-branch (holistis/x402): commit 587827ff (onware zin uit de kopcommentaar geschrapt, docs-alinea toegevoegd), commit 3079ba76 (test die vastlegt dat een verschil alleen in de payload de vingerafdruk niet verandert, 23 tests geslaagd), en een zin in de PR-beschrijving gecorrigeerd (zelfde onjuiste bewering).

Open: de maintainers moeten nog reviewen (reviewDecision blijft REVIEW_REQUIRED); toegewezen is phdargen, onze duw van 12 november is onbeantwoord. Een vervolg-PR voor de spec-zin in specs/extensions/payment_identifier.md alleen als een maintainer erom vraagt.

Geplaatste tekst:

Thanks @rrrrayyyy, both findings hold.

1. The second sentence of the header comment was wrong. A hash of the full payload does change when amount, payTo or asset change, since they sit in accepted, and for EVM exact the signed authorization contains to and value while the EIP-712 domain is the token contract's. I dropped the sentence and corrected the same claim in the PR description. The sentence that remains in the comment still stands: a byte-level hash of the full payload only recognizes a retry with identical bytes, and can treat a re-signed retry as a different request, because the signature differs while the paid terms do not.

2. The code you pointed to confirms the second point. In the default sync escrow flow the server decodes the PaymentPayload once and uses it for both settle calls, and the capture only changes the scheme-specific payload field. So the capture call carries the same id and the same accepted terms as the authorize call, this helper gives both the same fingerprint, and isRequestBindingConflict returns false between them. I added a docs note saying that a cache keyed only by the id must not answer the capture call with the authorize response, and a test that pins the shared fingerprint. For this PR I kept the helper unchanged. That is a scope decision, not a claim that the concern is small: nothing in the TypeScript SDK caches settles by id today, as you note, but other implementations can, and Request Binding allows it.

My reading of section 7.4 of #4667 matches yours: the extension id identifies one request and its retries, and paymentId identifies one payment across authorization, capture and void. On that reading the capture gets its own id and is linked to the authorize through paymentId (cards) or paymentInfoHash (EVM). A sentence to that effect in specs/extensions/payment_identifier.md would make it explicit, and I can open a small follow-up PR for it if a maintainer wants it.
