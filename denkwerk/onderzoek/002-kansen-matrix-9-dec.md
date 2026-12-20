---
titel: Kansenmatrix: wat na decision-execution-binding
status: klaar
datum: 2026-12-09
bijgewerkt: 2026-12-09
---

## Vraag

De koning, na het mergen van decision-execution-binding.mjs (PR #144) en het posten/corrigeren
van het Tracekit-ontwerp: "wat is de volgende stap volgens jou en waarom, maak matrix analyse
voor jezelf die ik niet hoef te zien zodat we verder gaan als businessmannen die kansen spotten
en een overzicht hebben." Interne analyse, niet voor extern gebruik. Doel: alle open sporen op
één schaal zetten (geld-nabijheid, validatie-waarde, moeite, bij wie de bal ligt, urgentie,
risico) om de volgende stap te kiezen zoals een businessman dat zou doen: niet het leukste
spoor, het spoor met de beste verhouding tussen wat het kost en wat het oplevert.

Tegenstem vooraf: het risico van deze oefening is overal tegelijk een beetje doen. Acht sporen
lopen nu, en de verleiding is ze allemaal "een beetje" te bedienen. Dat verliest altijd van één
scherpe keuze.

## De matrix

| Spoor | Geld-nabij | Validatie-waarde | Moeite | Bal bij | Urgentie | Risico |
| --- | --- | --- | --- | --- | --- | --- |
| AIUC koude outreach | Dichtbij (reeel, Lloyd's-gedekt, net relevante controle toegevoegd) | Middel | Laag (een mail) | Ons | Middel | Laag |
| x402 Foundation wg-identity | Ver, maar opent deuren bij grote leden | Hoog, eigen onderzoek wijst dit zelf aan als beste kans op onafhankelijke erkenning | Middel (precedent bestaat al) | Ons, nog niet gestart | Geen deadline, wel hoge opportuniteitskost | Laag |
| Tracekit PR | Geen | Hoog (774 sterren, publieke merge) | Middel-hoog zodra gestart | Hen (maintainer) | Laag nu, hoog zodra zij antwoorden | Laag |
| Mehdi/Septagos | Geen | Middel (peer, geen instituut) | Laag | Deels ons (bijgewerkte case-tabel toegezegd) | Middel | Laag |
| Ronald/BPI | Ver (lobby, geen koper) | Laag-middel | Al verstuurd | Hen | Laag | Laag |
| AVIP-auteurs | Geen | Hoog als ze reageren | Al verstuurd | Hen | Laag, academisch tempo | Laag |
| SYNSEMA/ACK/Filecoin check | Geen direct | Indirect hoog (voorkomt naief overkomen) | Laag | Ons | Hoog als voorwaarde vooraf | Middel als overgeslagen |
| Trust-badge / MCP-attestatie | Toekomstig | Middel | Hoog (bouwwerk) | Ons, niet urgent | Laag | Laag |

## Wat dit oplevert

Twee sporen zijn nu al actionable, laag risico, en niet van iemand anders afhankelijk: AIUC en
de x402 wg-identity-opening. Het eigen strategie-onderzoek van 9 dec wees wg-identity al aan als
de beste kans op onafhankelijke bevestiging (Septagos zette daar al precedent, issues #41 en
#58), maar dat spoor is nog nooit geopend. Dat was de blinde vlek in het eerdere, vluchtigere
antwoord aan de koning, waar alleen AIUC genoemd werd.

Alles met hoge validatie-waarde dat al loopt (Tracekit, AVIP-auteurs) ligt nu bij de ander.
Daar niets aan te versnellen, alleen klaarstaan om snel en goed te reageren, zoals vandaag al
twee keer gebeurde met Tracekit (ontwerp posten, eigen fout vinden, transparant corrigeren).

De SYNSEMA/ACK-check is geen bestemming maar een voorwaarde: kort lezen voordat je AIUC of
wg-identity benadert, zodat dat gesprek scherp is in plaats van een herhaling van wat zij al
laten zien.

## Aanbeveling

1. Eerst kort SYNSEMA/agent-payments en Agent Commerce Kit's dispute-evidence-extensie lezen
   (laag, geen build, voorkomt een naieve pitch).
2. Daarna gelijktijdig, geen van beide wacht op de ander: (a) AIUC koud benaderen met
   decision-execution-binding als bewijsstuk, geen introductie nodig; (b) de x402
   wg-identity-werkgroep openen via dezelfde werkwijze die bij Tracekit werkte (issue/ontwerp
   eerst, PR later), met Septagos' precedent als ingang.
3. Reactief, niet initiatiefnemend: Tracekit (bal bij LoopGlitch26), Mehdi (case-tabel), Ronald
   en de AVIP-auteurs, zodra zij bewegen, snel en goed antwoorden.
4. Niet nu: trust-badge/MCP-attestatie actief bouwen, dat zijn producten voor later, decision-
   execution-binding is er een bouwblok voor maar geen van beide heeft een koper die wacht.

## Gecontroleerd

- BPI (Bank Policy Institute): voorzitter Charlie Scharf (Wells Fargo-CEO), memo "Principles for
  AI Agents Accessing Customers' Bank Accounts" (bpi.com, 8 dec 2026), geen verificatie-taal,
  geen leverancier genoemd. Lobby-orgaan, geen koper.
- Zes banken (NatWest, ASB Bank, Bank of America, Capital One, Commonwealth Bank of Australia,
  ING) publiceerden 22 sep 2026 "Building Trust in Agentic Commerce", nodigt technology
  providers uit voor een vervolgstandaard, geen datum.
- AIUC (Artificial Intelligence Underwriting Company): AIUC-1-certificering gedekt door Lloyd's
  of London, ElevenLabs eerste polis (50 miljoen dollar), laatste kwartaalupdate voegde "human
  approval of sensitive tool actions" toe als kerncontrole.
- Aron/Polkulab: reeel (repo jrosgren/x402-decision-record, product "Payvetted", pre-launch),
  maar doet zelf dezelfde koude outreach naar andere repo's onder de naam "Vera" -- geen bewezen
  verzekeraar-ingang, geen introductie waard. Bevestigt shura-besluit van 2 dec.
- Concurrentie op precies dit probleem: SYNSEMA/agent-payments (Apache-2.0 + patent-grant, 3
  onafhankelijke verifiers), Agent Commerce Kit issue #217 (dispute-evidence-extensie), een
  Filecoin-devgrant-aanvraag voor agent-audit-trail-opslag.
- x402 Foundation: 40 leden waaronder Coinbase, Google, Stripe, Visa, Adyen, AWS, Amex, Circle,
  Cloudflare, Mastercard; wg-identity heeft transparency logging/append-only receipt ledgers al
  letterlijk in scope. Septagos zette daar al precedent (issues #41 en #58).
- arXiv 2609.11757 (Louck/Dvir/Stulman): Appendix D heet letterlijk "TLA+ machine-checked DDFC
  proof", geverifieerd met de TLC model checker. Dvir: hoofd Cyber Security Program, Ariel
  University, 30+ papers. Stulman: oprichter cyber@JCT.
- Cygnux-Labs/Tracekit: 774 sterren, 131 forks, 9 repo's, eigen paper (arXiv 2609.35659, een
  auteur, geen universiteit) -- community-geloofwaardigheid, geen academische.
- Tracekit-broncode (eigen kloon, geverifieerd): `signer/service.py`'s `_decide` schrijft
  `policy_hash` EN `engine` in elke `policy.decision`; de regex-fallback heeft een echte timeout
  (`engine.REGEX_TIMEOUT_S`) die een ander besluit (deny, nondeterministic) kan opleveren.
- Onze eigen Tracekit-bijdrage staat nog als open voorstel (issue #1367), geen gemergede PR.

## Niet gecontroleerd

- Of Mehdi Mesbah echt de persoon achter het Septagos/GitHub-account is -- geen publieke link
  gevonden, kan via een privekanaal lopen.
- Of "Cygnux Labs" een geregistreerd bedrijf is -- niet gevonden bij Pitchbook/Crunchbase/Tracxn.
- Exacte inhoud van SYNSEMA/agent-payments en Agent Commerce Kit issue #217 -- alleen van
  naam/samenvatting bekend via het eerdere onderzoek, nog niet zelf gelezen (dat is stap 1 van
  de aanbeveling hierboven).
- Of AIUC of de x402 wg-identity-werkgroep daadwerkelijk reageren op een koude benadering.

## Bronnen

- BPI, "Principles for AI Agents Accessing Customers' Bank Accounts": https://bpi.com/
- AIUC: https://aiuc.com/
- arXiv 2609.11757, "Signing the Transaction but Not the Decision": https://arxiv.org/abs/2609.11757
- arXiv 2609.35659, Tracekit-paper: https://arxiv.org/abs/2609.35659
- Cygnux-Labs/Tracekit, issue #1367: https://github.com/Cygnux-Labs/Tracekit/issues/1367
- jrosgren/x402-decision-record (Aron/Polkulab)
- Eigen workflow-onderzoek 9 dec 2026 (vier parallelle onderzoekslijnen: geldspoor,
  validatiespoor, githubspoor, verdienmodel), volledige output in deze sessie se transcript
