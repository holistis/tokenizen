---
titel: Verifiëren breder dan koper/verkoper: AI-agentgedrag en MCP/connector-scope binnen Microsoft Azure
status: besloten
datum: 2026-12-08
bijgewerkt: 2026-12-08
---

## Waarom

Koning, 8 dec 2026: wij focussen te veel op één ding (x402: heeft de koper gekregen wat de verkoper beloofde). Verifiëren is als vak veel breder dan koper/verkoper. Concreet voorbeeld dat hij gaf: bedrijven bouwen AI-agents op Microsoft Azure met MCP en connectoren. Wie verifieert onafhankelijk of die agents daadwerkelijk doen waarvoor ze gebouwd zijn, binnen de bevoegdheden die ze kregen? Expliciete opdracht: dit niet vergeten, meenemen in onderzoek, extreem sluwe/scherpe benchmarking vanuit een helikopterview. Zie ook [[feedback-verificatie-breder-dan-koper-verkoper-2026-12-08]].

## Wat het oplevert

Helikopterview-onderzoek (8 dec) toetste vijf kandidaten aan onze bouwstenen:
1. Onafhankelijke audit-trail-attestatie (fit: sterk, exact policy-attestation-service). Concurrenten (Sigil, Traceseal, Attestix, TenPrint) zijn allemaal zelf-gehoste tools van de agent-eigenaar, niet onafhankelijk. Sterk bewijs: een onderzoek vond dat een hash-chain BINNEN de agent-harness 0 van 28 ingebouwde fouten ving, tegen 28 van 28 bij een log BUITEN de harness -- precies waar wij zouden staan. Niet Azure-specifiek, wel breed inzetbaar.
2. MCP/A2A-delegatieketens checken tegen de geschreven spec (zelfde methode als x402-conformance). Geen commerciële concurrent gevonden (alleen het academische AgentRFC-raamwerk). Hard bewijs van de pijn: een scan vond 0 van circa 2000 MCP-servers met authenticatie; de specs zelf regelen geen credential-revocatie of consent-gates bij delegatie. Vroeg genoeg, spec nog in beweging.
3. Approval-binding voorbij x402 (eigen idee, directe verbreding van attempt-identity.mjs: klopt een menselijke goedkeuring met wat een agent ECHT deed). Geen nieuwe bouw nodig, concurrentie niet gevonden. Snelste quick win.
4. Credential/connector "least privilege" (de concrete suggestie van de koning): GEEN gat, al voor miljarden opgekocht (Astrix door Cisco circa 400 miljoen dollar, Oasis door Cyera 1 miljard dollar sept 2026, plus Aembit/SGNL/Entro/Microsoft Entra/Okta). Afgeraden.
5. Data-residency-grenzen bij connectoren: te infra-zwaar (eigen gateway/proxy nodig), al bezet door Truto/Sokko/Praesidia. Afgeraden.

Eerlijk oordeel van het onderzoek: de locatie-intuitie (Azure/MCP-ecosysteem) klopt, de specifieke invulling (least privilege) komt te laat. Advies: kandidaat 2 als hoofdspoor, kandidaat 3 als quick win ernaast, kandidaat 1 als bredere (niet Azure-specifieke) tweede lijn.

Tweede onderzoeksronde (concurrentie/Azure, 8 dec) bevestigt en verscherpt kandidaat 2. Acht grote spelers (Credo AI, CalypsoAI/F5, Lakera, Prompt Security/SentinelOne, Robust Intelligence/Cisco AI Defense, HiddenLayer, Giskard, Arize) bouwen allemaal een preventie-gateway die de agent-bouwer ZELF installeert, geen van hen is een onafhankelijke derde partij die het aan een buitenstaander bewijst; 3 van de 8 al overgenomen in 2025-2026 (F5, SentinelOne, Cisco), dit laagje consolideert snel. F5 zelf: "MCP secures the connection, but not the consequence." Microsoft Azure AI Foundry/Copilot Studio heeft gratis, zelfgerapporteerde evaluators (Task Adherence, Tool Call Accuracy) en "Agent Controls" (preview), zonder garantie tegen omzeiling -- zelfde patroon als OpenSSF Scorecard: gratis fundament, geen onafhankelijke claim. Eén echte referentie gevonden: AIUC-1 ("SOC 2 voor agents", onafhankelijke auditors Schellman/Coalfire, controle D003 verbiedt tool-calls buiten scope), maar scoping blijft klant-gestuurd, niet extern reproduceerbaar. Urgentie bevestigd: CVE's met MCP/prompt-injectie van 13 (Q2 2025) naar 256 (Q3 2026); Invariant Labs noemde hun eigen bekende GitHub-leak-case expliciet GEEN serverbug maar een gedragsprobleem (de agent gebruikte correct-toegekende rechten buiten de bedoelde taak na een prompt-injectie) -- exact onze niche.

**Eindconclusie onderzoek:** smalste, nog open gat is geen nieuwe gateway (verzadigd, wordt opgekocht) maar een onafhankelijke, reproduceerbare TOETS (zoals onze pq-receipt-vectors-aanpak) die checkt of een agent binnen zijn gedeclareerde MCP/tool-scope bleef, en die AIUC-1's D003-controle scherper/extern-bewijsbaar maakt in plaats ervan te beconcurreren. Combineert kandidaat 2 (delegatieketens tegen MCP/A2A-spec) en kandidaat 3 (approval-binding verbreed) uit het helikopteronderzoek tot één zaak.

**Besluit (8 dec):** bouwen. Gelogd als `agent-scope-delegatie-conformance-vectoren-gratis-2026-12-08` in wazir-al-ghanima/knowledge/product-ideeen-log.json, concurrentie-poort groen. Positionering: complement aan AIUC-1 (hun D003 scherper/bewijsbaar maken), niet concurrent. Gratis, net als de rest van vandaag se werk. Bouw start zodra de twee lopende code-reparaties (Cloudflare, nono) door de reviewketen zijn.

**9 dec, concrete versmalling via een echte casus (Ronald Maduna/Inntris).** Ronald vroeg of onze vectoren de koppeling dekken tussen een BESLISSING en de werkelijk UITGEVOERDE actie -- dit IS kandidaat 3 (approval-binding), nu scherp gemaakt. Vier onderzoeksrondes voor we iets bouwden: (1) AP2-Whisper-attack-paper/A-VIP (arXiv 2609.11757, Ariel University/JCT, met TLA+-bewijzen) lost het grootste deel al op voor Google's AP2 via structurele binding aan al-ondertekende velden, onderscheidt een herkenbaar BEVEL van een onherkenbare valse BEWERING (Selection Whisper, structureel niet te blokkeren, alleen zichtbaar te maken); nooit getest op x402; de echte Google-melding staat na 90 dagen nog zonder besluit over een fix. (2) AlgoVoi's draft-hopley-x402-retention-chain (solo IETF-inzending, geen adoptie) en (3) TrailRecord/Mycelium Trails (x402-foundation/x402 issue 2332, nooit een maintainer-reactie op 246 berichten, omringd door een cluster elkaar-citerende nieuwe accounts) hebben allebei dezelfde zwakte: alleen zelf-berekende hashes, geen verplichte handtekening van een derde partij. (4) Hardware-attestatie (TEE/SGX/Nitro) bewijst alleen welk programma draaide, niet of het beleid juist is toegepast; letterlijke conclusie van dat onderzoek: "open ontwerpruimte, geen bestaand patroon" voor het combineren van getuigen-kettingen met dit probleem.

**Gebouwd en dubbel geverifieerd (9 dec, nog niet gecommit/gepusht):** `D:\Code\agent-receipt-verify\src\decision-execution-binding.mjs` + `test\decision-execution-binding.mjs` (21 eigen tests, 52/52 hele repo-suite groen). Twee adversariële rondes: ronde 1 vond 2 echte bugs (ontbrekende actor_id werd als "onafhankelijk" gelezen; dubbele beslissing_id werd stilzwijgend genegeerd) + 2 documentatiegaten, allemaal gerepareerd met eigen regressietests erbij; ronde 2 (vers, eigen aanvalsscripts, geen hergebruik van ronde 1) vond niets nieuws, eindoordeel "zou mergen". Nog NIET naar Ronald gestuurd (koning-regel: eerst echt werkend bewijs, dan pas het gesprek, niet eerder).

**Eigen voorstel (origineel, voor de bouw):** een decision-execution-binding-module in agent-receipt-verify die (a) bij de beslissing een canonieke vingerafdruk vastlegt (hergebruik attempt-identity.mjs se canonicalisatie-discipline), (b) bij de uitvoering een ONAFHANKELIJKE derde partij (nooit de uitvoerder zelf) een eigen vingerafdruk laat herberekenen en laat weigeren bij een verschil (hergebruik countersignature-recompute-or-refuse), (c) beide vastlegt in een ketting met echte, werkende getuigen (hergebruik policy-version-binding.mjs se CT/Rekor-patroon) zodat een buitenstaander kan narekenen dat niets achteraf is aangepast. Expliciete grens, eerlijk benoemd: lost het "agent redeneert correct op een gelogen feit"-probleem (Selection Whisper) niet op, dat blijft mensenwerk (bevestigingsvraag), geen wiskunde. Koning-eis (9 dec): volledig gecontroleerd door onze eigen ketenpoorten (muraqib + mutatieproeven + een aanvalstest op de Vault/Branded/Selection-aanvalsfamilies uit het A-VIP-paper, nu tegen ons eigen ontwerp) voor het iemand anders (Ronald) te zien krijgt.

## Wat het kost

Twee onderzoeksrondes (lopend), geen bouwwerk gestart. Die kosten bijna niets, net als het benchmarking-onderzoek van vandaag eerder op de dag (zie onderzoek 001 in dit project).

## Tegenstem

"Wij verifiëren of AI-agents doen wat ze moeten doen" is als claim te vaag om te verkopen; moet landen op een smalle, scherpe, verdedigbare snede, niet een brede belofte. Het aangrenzende AI-agent-governance/identiteit-landschap trok vandaag al zware (deels onbevestigde) VC-bedragen op in ons eerdere onderzoek (Neo, NewCore, Oak, Keycard, Hush Security) -- "niemand zit hier" is dus niet vanzelfsprekend waar, dat moet het onderzoek eerlijk uitwijzen.

## Reden afgewezen

Niet afgewezen, onderzoek loopt.
