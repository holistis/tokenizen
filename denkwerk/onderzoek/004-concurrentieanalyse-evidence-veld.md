---
titel: Concurrentieanalyse: het agent-evidence-veld (Correctover, Probityai, Trustless-ai/AgentAuditOffice)
status: lopend
datum: 2026-12-19
bijgewerkt: 2026-12-20
---

## Vraag

Hoe staan wij (holistis/tokenizen: x402-receipt-matrix, agent-receipt-verify,
pq-receipt-vectors, capacity-attest, x402-lint) ervoor tegenover de andere
partijen die nu onafhankelijk bewijs/attestatie voor AI-agent-acties bouwen,
en welke nog onbezette plek is het sterkst voor ons om te claimen? Vraag van
de koning, 19 dec 2026: "zorg dat wij een concurrentieanalyse hebben, niet
zomaar iets doen, benchmarking, matrix."

## Gecontroleerd

### De matrix

| | **Wijzelf** (holistis/tokenizen) | **Correctover** (DSHCorrectover, AMEP) | **Probityai** (agent-evidence-verify) | **Trustless-ai / AgentAuditOffice** |
|---|---|---|---|---|
| Kernfocus | Betalingsbewijs: x402-receipts, levering (capacity-attest), post-quantum handtekeningen | Mandaat/autorisatie: bleef de agent binnen zijn volmacht | Algemene claim-tegen-bewijs: 42 claimtypes (source coverage, operand lineage, done-receipts, spend-reservations) | ERC-8004 Validation Registry: wie keurt zijn eigen werk goed |
| Schaal | ~6 eigen repo's, gericht | ~30 repo's, zeer breed | 2 kernrepo's, 37-38 sterren, zeer diep gedocumenteerd | Nieuw (org sinds juni 2026), 1 publieke audit (18 dec) |
| Verdienmodel | tokenizen.nl: gratis checks + betaalde scans/signal-log, reeel, lopend | USD 8.000-15.000 "court-ready dossier", geen bekende betalende klant gevonden | Geen zichtbaar betaald aanbod; puur open-source + sjabloon-repo | Onbekend, lijkt onderzoek, geen verdienmodel gezien |
| Aanwezigheid in standaarden | AAIF PR #2 (betaalgeschillen, net ingediend), OWASP Agentic-Evidence PR #80 (open) | AAIF PR #1 al verwerkt in de assurance-tabel | Genoemd als kandidaat-gereedschap IN het AAIF-voorstel zelf (agent-evidence-vectors) | Geen AAIF/OWASP-aanwezigheid gezien |
| Publiceert eigen fouten? | Ja, "mistakes"-lijst op /track-record, afgedwongen door een script dat elk citaat live tegen GitHub controleert | Nee, "court-ready" zonder juridische onderbouwing (self-reported cijfers op eigen site) | Ja, met zoveel woorden: "passing it demonstrates these cases, not independent corroboration" | Onbekend, te vroeg om te zeggen |
| Onze kans tegenover hen | - | Hun overclaim is een blijvende zwakte; wij winnen op eerlijkheid, niet op volume | Zij zijn al zo eerlijk als wij; hier winnen we niet op integriteit maar op domein (zij doen geen betalingen) en op PQ | Zij zijn klein en vroeg; eerder een partner om samen mee te meten dan een concurrent |

### Wat dit concreet zegt

1. **Niemand van de drie doet specifiek betalingsgeschillen (x402/AP2).** Correctover doet autorisatie, Probityai doet algemene claims (en met 42 claimtypes een breder vakgebied dan wij), Trustless-ai doet ERC-8004-validatie. Dat is de plek die wij al hebben geclaimd (AAIF PR #2) en die nog niemand betwist.
2. **Niemand van de drie werkt zichtbaar aan post-quantum.** Dit blijft onze enige voorsprong die niet van eerlijkheid of volume afhangt, maar van timing: klaar zijn voordat het verplicht wordt (NIST-richtlijnen wijzen naar 2028-2030 voor financiele systemen).
3. **Correctover is de enige met een echt overclaim-risico** ("court-ready dossier" zonder bron). Probityai is zelf al net zo streng als wij (zie citaat hierboven); tegen hen winnen we niet op eerlijkheid, want die hebben ze al. De denkfout om te vermijden: aannemen dat "eerlijker zijn dan de concurrent" overal werkt. Bij Probityai werkt dat argument niet, bij Correctover wel.
4. **Probityai's eigen repo is serieus werk** (37-38 sterren, uitgebreide documentatie, Apache-2.0, sinds juli/september 2026), geen haastklus. Een technische kruiscontrole (hun eigen `check_vectors.py` op de `source-coverage`-vectoren onafhankelijk draaien, zoals eerder bij Correctover, Zambo en hil-attest) is gestart maar nog niet afgerond: zie "Niet gecontroleerd".

### Aanbevolen volgorde (al besproken met de koning, hier vastgelegd)

1. **Afgerond 20 dec.** Probityai's `source-coverage`-vectoren echt afgemaakt, in de wegwerp-sandbox (niet op de hoofdmachine, zoals de huisregel voorschrijft). Hun eigen checker (`uv run --extra test python vectors-source-coverage/check_vectors.py --verifier 'agent-evidence-verify'`, hun eigen README-commando, niet geraden) meldt 6 van 6 uitgevoerd, exit 0. Zelf elk van de 6 apart gedraaid en tegen hun eigen `MANIFEST.json` gelegd: alle 6 verwachte antwoorden (supported, contradicted x2, not_established x3) komen woordelijk overeen. Het klopt gewoon. Dat is een eerlijk, geldig resultaat: Probityai is technisch degelijk, geen overclaim gevonden. Reden dat het eerder vastliep op de hoofdmachine: wij gebruikten een gewone `pip install` zonder hun `uv`-extra's, vandaar "no decision, exit 2". Conclusie voor onze positionering: tegen Probityai winnen we niet op "zij liegen, wij niet" (dat werkt wel tegen Correctover), wel op domein (zij doen geen betalingen) en op dat wij actief onafhankelijke kruiscontroles zoeken terwijl zij zelf zeggen "dit is geen onafhankelijke bevestiging".
2. Een voorstel-issue bij AAIF over de vorm van de nog niet bestaande "project listing"-bijdrage, VOOR het handvest klaar is (venster van ongeveer 6 weken na 16 dec). Nog niet verstuurd, concept eerst.
3. Dieper op betalingsgeschillen blijven bouwen (PR #2 is het begin, niet het einde) in plaats van AMEP of agent-evidence-verify na te bouwen.
4. PQ-gereedheid zichtbaar houden en uitbreiden, dit is de enige voorsprong die van niemand anders afhangt.

## Niet gecontroleerd

- Of Correctover daadwerkelijk betalende klanten heeft; alleen de prijslijst is gezien, geen bewijs van een transactie.
- Of Trustless-ai/AgentAuditOffice commercieel zijn of zuiver onderzoek; te vroeg, 1 publicatie.
- x402-rs#99 (ERC-8021-attributie, al 7+ dagen onbeantwoord): genoemd in de scan, nog niet verder uitgezocht of dit iets voor ons is.

## Bronnen

- https://github.com/aaif/working-group-proposals/issues/6 (origineel AAIF-voorstel, noemt agent-evidence-vectors als kandidaat-gereedschap)
- https://github.com/aaif/wg-attestation-and-evidence/pull/1 (Correctover/AMEP) en /pull/2 (onze betaalgeschillen-bijdrage)
- https://github.com/probityai/probity (37-38 sterren, licentie Apache-2.0, aangemaakt sept 2026) en packages/agent-evidence-verify/README.md ("not independent corroboration"-citaat)
- https://pypi.org/project/agent-evidence-verify/0.14.0/ (project_urls wijzen naar probityai/probity)
- dshcorrectover.github.io/correctover-recovery-admission/services.html (prijzen, "court-ready dossier"-claim zonder bron)
- github.com/Trustless-ai/verifiable-execution-claim-authorization issue #18 (15 dec 2026)
