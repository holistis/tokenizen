---
titel: tracekit policy bound plan
status: wacht-op-ja
datum: 2026-12-09
bijgewerkt: 2026-12-09
---

## Aan
(intern plan, geen externe ontvanger, uitvoeringsdraaiboek voor Tracekit PR #1416)

## Tekst

### Waar dit over gaat
Tracekit PR #1416 (Cygnux-Labs/Tracekit, ons eerste bijdrage, fix/policy-liveness-binding op
holistis/Tracekit) voegt een "policy binding"-controle toe: bewijst dat de policy die een
beslissing claimt te volgen, ook echt de policy was die op dat moment bij de signer stond.
Maintainer LoopGlitch26 testte onze head (8c551b86) adversarieel in een afgesloten container
en gaf 8 genummerde bevindingen (comment 7558904019, volledige tekst in de PR-geschiedenis).
Niet vanavond opgepakt, substantieel meerdaags werk, bevestigd na overleg met de koning op
9 dec 2026 laat op de avond. Dit bestand is het complete draaiboek voor de volgende keer.

### De 8 bevindingen, samengevat
1. "Unverifiable" verandert nu de exit-code (--strict geeft 3), breekt 11/11 demo's, 4 golden-
   bundles, 42 kit-vectoren die altijd schoon verifieerden. Moet informatief worden.
2. Opslagfout bij opstarten laat de signer nu vastlopen (was: netjes herstellen). Oorzaak:
   _load_policy_into_open_runs schrijft bij ELKE herstart een record in ELKE open run.
3. De kernwijziging zelf heeft geen test die aantoont dat ze iets doet.
4. ZWAARSTE: nieuwe velden (policy_hash/engine) in bestaande schema-velden (run.registered)
   gezet, dus elke bundle claimt nu verifier_min_version 1.9.0, dus 195 subtests falen op
   oudere verifiers (1.2 tot 1.8.1) die bundels nu "unverifiable" noemen die ze altijd konden
   lezen. Oplossing (maintainer): los ext-record policy.bound, geschreven bij de eerste
   decision na elke policy-wijziging, nooit bij opstarten.
5. Twee testwijzigingen (test_signer_startup.py, test_signer_service.py) teruggezet zodra
   2 en 4 goed zijn opgelost. NIET automatisch: bewust herstellen en herverifiëren dat ze de
   oorspronkelijke eigenschap weer echt testen (ChatGPT's terechte correctie op mijn eerste
   aanname).
6. 4 vectoren niet byte-voor-byte reproduceerbaar (Windows vs Linux ZIP-metadata). Moet op
   Linux met create_system = 3, verplicht de sandbox-VPS, niet deze Windows-machine.
7. Documentatie (verdicts.md, format-v2.md paragraaf 11, browser-pagina-tekst) niet meer
   accuraat.
8. Wil echte CLI-uitvoer zien, niet alleen een bewering.

Maintainer's eigen aanbod: "if any part is more than you want to take on, say so, and we'll
do that part on your branch."

### Geverifieerd tegen de echte code (9 dec 2026, niet alleen aangenomen)
- Het ext-systeem bestaat vanaf format 1.4.0, bevestigd in docs/concepts/evidence-format.md
  regel 166. Vorm: een record van type `ext` met `data: {name, ...}`.
- Bestaande ext-namen ter referentie: `amended`, `openshell.policy`, `box`,
  `approval.decision`, `intent.grant`/`intent.revoked`/`grant`.
- KRITIEK, zelf nageplozen in tracekit/cli.py regel 1213 en tracekit/verify/v2.py regel
  1078 tot 1084: een onbekende ext-naam geeft een `warn=True`-regel ("not interpreted"); de
  integriteitsstatus blijft VERIFIED, MAAR `if code == 0 and a.strict and rep.warnings: code
  = 3`, dus een OUDERE verifier die onze nieuwe `policy.bound`-naam niet kent, geeft onder
  `--strict` WEL exitcode 3, ook al verandert de verified-status niet. Dit is geen nieuw gat
  in het maintainer-voorstel, elke eerdere ext-toevoeging (bijvoorbeeld intent.grant in
  1.6.0) had dit zelfde effect op oudere verifiers, maar het moet WEL expliciet in de matrix
  staan, met en zonder --strict, per verifier-generatie (1.2 tot 1.3.x vóór het ext-systeem
  bestond, 1.4 tot 1.8.1 met ext maar zonder deze naam, 1.9 nieuw).

### Bijgewerkte volgorde (ChatGPT's Fase 0 overgenomen, eigen --strict-nuance toegevoegd)
0. Contract vastleggen VÓÓR implementatie: verwacht gedrag voor oude bundels, nieuwe bundels
   en oude verifiers, MET en ZONDER --strict, als tabel. Momentopname-garantie: policy en
   engine voor policy.bound moeten uit DEZELFDE evaluatie komen als de decision zelf (niet
   apart opnieuw opgevraagd, anders een race tussen evaluatie en opslag).
1. Architectuur: run.registered/policy.loaded-mechanisme terugdraaien; `policy.bound` in de
   run-keten schrijven bij de eerste relevante decision en bij elke gewijzigde binding, nooit
   bij opstarten of sweep. Vier contracten expliciet vastleggen: beslissing-koppeling,
   volgorde (bound vóór decision), atomiciteit (één write of geen), compatibiliteit.
2. Verifiergedrag: unverifiable wordt informatief (pass-status zoals tiers/isolation,
   zichtbaar onder --detail, exitcode ongewijzigd); beide verifiers (Python+TypeScript)
   gelijk trekken; oude testwijzigingen bewust teruggezet en herverifieerd.
3. Eigen end-to-end-test (bewijst: eerste decision krijgt binding; tweede decision onder
   dezelfde policy geen overbodige nieuwe binding; policy- of engine-wisseling geeft nieuwe
   binding; atomisch; Python/TypeScript-pariteit; een gemanipuleerde policy_hash of engine
   geeft een aparte policy-binding-fout, moet ECHT falen als de check wordt uitgeschakeld).
4. Documentatie bijwerken (vóór de vector-regeneratie, want de generator neemt decided_by-
   verwijzingen naar de documentatie over).
5. Vectoren opnieuw op Linux-sandbox (create_system = 3), 4 nieuwe vectoren inhoudelijk
   herontworpen rond het NIEUWE ontwerp (niet alleen opnieuw gegenereerd): policy-binding-
   live-initial, policy-binding-live-transition, policy-binding-mismatch,
   policy-binding-unverifiable.
6. Bewijs verzamelen: echte CLI-uitvoer, volledige testsuite, de compatibiliteitsmatrix.

### Compatibiliteitsmatrix, scenario's om te draaien (niet alleen de 3 oorspronkelijke)
Oude bundel zonder policy.bound. Eerste decision onder A. Tweede decision onder dezelfde A.
Policy A naar B tijdens open run. Alleen engine wisselt. Decision noemt B terwijl laatste
binding A is. Oude decisions zonder binding plus latere upgrade. Binding ná de decision (mag
niet alsnog geldig maken). Policy A naar B naar A zonder decision onder B. Bestaande
onbekende ext-records (mogen niet per ongeluk als policy.bound gelezen worden). Onvolledige
of misvormde binding. Losse mutaties: alleen policy_hash wisselen, alleen engine wisselen,
policy.bound weglaten, policy.bound verplaatsen naar ná de decision, ongeldige `source`.
Per combinatie vergelijken: verifier_min_version, verifier_version, integrity-verdict,
exitcode zonder --strict, exitcode MET --strict, warnings/"not interpreted", het eigen
policy-binding-resultaat.

### Scope-verdeling (overgenomen van ChatGPT, redelijk)
Zelf doen: punt 1, 2, 3, 4 (architectuur), 5, 7, 8. Dit is de kern van onze bijdrage.
Aan de maintainer overlaten (hun eigen aanbod): punt 6, de Linux-vectorregeneratie. Gedeelde
testinfrastructuur, geen inhoudelijk onderdeel van de beveiligingsbijdrage, en zij hebben de
afwijking al exact gereproduceerd.
Niet doen: alle 8 punten zelf oplossen "om zelfstandigheid te bewijzen". Geen strategisch
voordeel, vertraagt alleen.

### Algemene les voor de volgende externe PR (ChatGPT's "quality gate", overgenomen)
Compatibiliteit TESTEN vóór implementatie, niet pas erna. Positief én negatief bewijs (een
test moet ook FALEN als de controle wordt uitgeschakeld, dit was letterlijk bevinding 3).
Python/TypeScript-pariteit. Levenscyclus en foutpaden (herstart, opslagfout, veel open runs).
Achterwaarts én voorwaarts compatibel. Reproduceerbare artefacten op het doelplatform.
Bewijs, geen beweringen (echte CLI-uitvoer, hashes, versies).

### Open, los van dit plan
Zambo's aanbod (raw-text-known-answer-vectoren voor het parse-grens-gat) staat los van dit
Tracekit-spoor, zie STAND.md "Volgende stap".
