---
titel: SWOT en scenario's: onze positie in het agent-evidence-veld
status: lopend
datum: 2026-12-19
bijgewerkt: 2026-12-19
---

## Vraag

Koning, 19 dec 2026: maak een SWOT (sterk/zwak/kansen/bedreigingen) en scenario's
voor waar dit naartoe gaat, gebaseerd op [[004-concurrentieanalyse-evidence-veld]]
en de hele sessie. Aangevuld zodra het lopende achtergrondonderzoek naar
registraties/pijnpunten/betaalbereidheid terug is.

## Gecontroleerd

### Sterk (bewezen, van ons)

- Werkend betalingsbewijs-stack met echte, reproduceerbare resultaten: x402-receipt-matrix, agent-receipt-verify, capacity-attest (een live betaling op Base, publiek natrekbaar).
- Zichtbaar post-quantum-werk (pq-receipt-vectors), **gecorrigeerd op 19 dec**: dit is geen leeg veld in de hele MCP-wereld (zie Bedreigingen), wel nog onbezet binnen de drie AAIF/OWASP-vergelijkingsspelers specifiek.
- Eigen fouten publiceren (track-record "mistakes") is een cultuurkenmerk, geen kopieerbare feature.
- Al aanwezig in twee standaarden-trajecten (AAIF PR #2, OWASP PR #80), op een nog onbetwiste plek: betalingsgeschillen. AP2 v0.2 noemt "dispute resolution, retention, and retrieval requirements" zelf letterlijk **buiten scope** (bevestigd vanuit het protocol zelf, niet alleen onze eigen inschatting).
- Een werkend verdienmodel bestaat al bij tokenizen.nl (deep-scan, smart-contract-scan, signal-log), dit is geen idee meer maar lopende omzet. Onze eigen prijsordegrootte (gratis + losse betaalde checks) past bij wat vergelijkbare spelers vragen (zie Kansen, betaalbereidheid).
- Al 14 eigen entries in het officiele MCP-register (io.github.holistis): agent-receipt-verify, capacity-attest (6 versies), cra-check, bug-bounty-intelligence-mcp, yad-agent-mcp, 3ilm-mcp. Meer dan we zelf wisten voor dit onderzoek.

### Zwak (eerlijk, van ons)

- Twee man, kan onmogelijk qua aantal repo's concurreren met Correctover.
- Geen bekende betalende klant specifiek voor agent-receipt-verify/x402-receipt-matrix zelf; de omzet van tokenizen zit vooral in smart-contract-scan en CRA-check.
- Onze eerdere outreach (AAIF join-aanvraag 3 dec) werd genegeerd, geen bewezen ingang bij de grote spelers.
- **Bevestigd 19 dec: staan wel in het officiele MCP-register, maar niet vindbaar op de plekken waar agents echt zoeken.** PulseMCP geeft "No servers found" op "holistis". Glama (147.683 servers) en mcp.so (20.222+) tonen geen enkel resultaat voor holistis/tokenizen/capacity-attest. De aanname dat het officiele register vanzelf doorstroomt naar die catalogi klopt niet. Concreet gat, nog niet gedicht.
- Ons hele betaalmodel steunt op x402/crypto, terwijl de grootste speler tot nu toe (Anthropic Claude Duet) agent-betalingen juist via Stripe/kaart doet en crypto expliciet uitsluit.
- Geen spendlimiet- of goedkeuringsconcept in x402 of MCP zelf (bevestigd, geen van beide specificeert dit); onze eigen tools meten dus een laag die het onderliggende protocol nog niet eens definieert, wat een kans is maar ook betekent dat we op drijfzand bouwen tot het protocol zelf dit regelt.

### Kansen (extern, nu)

- De "Agentic Commerce"-rij bij AAIF staat nog op niemands naam, wij zijn er als enige met een bijdrage.
- PQ-migratie wordt rond 2028-2030 verplicht voor financiele instellingen (NIST-richting); wie nu al klaarstaat wint tijd, niet een gevecht.
- Twee nieuwe kleine spelers (Trustless-ai, AgentAuditOffice) doen ons soort kruiscontrole op ERC-8004; potentiele partners, geen vijanden.
- EU AI Act en de Cyber Resilience Act zoeken een checkbare bron; wij hebben al een werkende CRA-check live. **Met harde datums:** de CRA-meldplicht (24 uur na betrouwbaar bewijs van misbruik) is al bindend sinds 11 sept 2026; AI Act-transparantie sinds 2 aug 2026, de hoogrisico-verplichtingen (automatische logging, menselijk toezicht) vanaf 2 dec 2027, maar het bewijs moet dan al continu verzameld zijn, niet pas die week. Citaat uit een vakblog dat onze positionering woordelijk samenvat: "If the only log is the one the compromised component wrote about itself, you have a story, not evidence."
- Claude Duet bevestigt dat "een agent betaalt voor je" nu mainstream wordt; vergroot op termijn de hele markt voor transactiebewijs, ook buiten crypto, als we daarop inspelen.
- **Betaalbereidheid is al bewezen, niet hypothetisch**, met prijzen: AgentApproved ($0,01 USDC/attestatie via x402), EYMA ($99-1.499/jaar plus x402-microbetalingen), Prova ($0,25/credit, $99-1.999+/mnd), runtime-intent-verificatie ($8-150/agent/maand), AWS Greenlight (preview, ~$25 per miljoen autorisatieverzoeken), AgentProof ($149 eenmalig). Onze eigen prijzen zitten in dezelfde orde van grootte als de goedkoopste van deze spelers.
- Een echte, gevonden bug in een concurrerend protocol (AP2, Google): issue #308 meldt een racecondition waarbij het betaaltoken als "gebruikt" wordt geregistreerd voor de betaling echt bevestigd is, zonder herstel bij falen. Een bouwer citeert na 30 dagen draaien: "a drained agent wallet generates a dispute-shaped conversation with no dispute mechanism." Nog niet door ons geverifieerd of becommentarieerd; zie Niet gecontroleerd.
- Een lopende GitHub-discussie (ag2ai/ag2 #3835, 14 dec) vraagt expliciet om opt-in x402-betalingen voor MCP-tools: bevestigt groeiende, actuele vraag.

### Bedreigingen (extern, reeel)

- Correctover's volume en commerciele agressiviteit kan aandacht wegtrekken bij standaarden, ook al is hun onderbouwing zwakker.
- Probityai is technisch sterk EN al even eerlijk als wij; geen gemakkelijke concurrent om op integriteit te verslaan.
- Als de grote agent-betaalstromen blijvend om x402/crypto heen bouwen (kaart/Stripe), blijft ons fundament een niche in plaats van mainstream.
- Het MCP-ecosysteem zelf heeft een vertrouwensprobleem (5,5% giftige servers gevonden in een steekproef, 0% met beveiligingsdocumentatie, CSA Labs, mei 2026); dit kan de hele categorie "agent-evidence-tools" besmetten, ons incluis.
- Geen van beide werkgroepen heeft nog gereageerd op onze bijdragen; reeel risico op geinvesteerde tijd zonder zichtbaar resultaat.
- **Tegenstem op onze eigen eerdere aanname (gecorrigeerd 19 dec): "wij zijn de enigen met PQ" was te breed getrokken.** Op Glama alleen al staan minstens acht losse MCP-servers met expliciete PQ-attestatie (qlayer-mcp, mcp-server-insumer, CertPing, Agent Passport, VEYA MCP, Bitcoin Stratigraphy, Privi Quantum, Forge Quantum Agents). PQ is geen leeg veld in de bredere MCP-wereld, alleen nog onbezet binnen de drie AAIF/OWASP-spelers die we specifiek vergeleken. De voorsprong in [[004-concurrentieanalyse-evidence-veld]] moet dus smaller gelezen worden dan eerst geschreven.

### Scenario's, 1 tot 3 jaar

1. **Mainstream-scenario (meest waarschijnlijk).** Agent-betalingen groeien vooral via gereguleerde rails (kaart/Stripe); x402/crypto blijft een zij-spoor voor developer- en crypto-native agents. Wij blijven relevant in die niche, maar moeten op termijn ook niet-crypto-bewijs kunnen meten om het grote geld te volgen.
2. **Regelgevingsscenario.** EU AI Act/CRA-handhaving verstrengt in 2027-2028; bedrijven moeten checkbaar bewijs tonen. Wie dan al een werkend, herhaalbaar bewijssysteem heeft (track-record, CRA-check) heeft een directe ingang bij compliance-afdelingen, los van crypto.
3. **Standaarden-scenario.** AAIF/ERC-8004 Validation Registry stabiliseert in 2027; een kleine groep erkende "validators" ontstaat. Wie er nu al bij zat (wij, Correctover, Probityai, Trustless-ai) staat in het register; wie niet, moet later aankloppen.
4. **Post-quantum-scenario.** Rond 2028-2029 wordt PQ-migratie verplicht. Wie dan als enige al jarenlang publieke PQ-receipttests heeft, is het voor de hand liggende referentiepunt, zonder dat daar een gevecht voor nodig is.

## Niet gecontroleerd

- AP2-issue #308 (racecondition op betaaltoken): gevonden, nog niet door onszelf nagelezen/bevestigd. Mogelijk een concrete bijdrage zoals eerder bij pipecat/Cloudflare/Kong, maar nog niet onderzocht.
- De acht PQ-MCP-servers op Glama (qlayer-mcp e.a.): alleen namen bekend, niet onderzocht wie erachter zit of hoe serieus hun PQ-claim is.
- Geen aanwijzing gevonden dat een grote cloudplatform een vertrouwenslaag extern inkoopt, of dat een verzekeraar deze maand iets concreets aankondigde; expliciet "niets gevonden", geen aanname.
- **Afgerond 19 dec: wat elke catalogus precies vereist.** PulseMCP: aanmelden ligt stil ("not accepting new submissions"), zegt zelf dat ze straks automatisch oppikken uit het officiele register waar we al in staan; geen actie nodig, alleen wachten. Glama: gratis "Add Server", maar vereist inloggen/claimen via een flow die niet via een gewone paginalezing is te zien of in te vullen; nodig: YAD of de koning zelf, niet vanzelf te doen. mcp.so: geen gratis optie, alleen betaald ($69 eenmalig standaard, $99 met extra plaatsing); hier geen geld uitgegeven zonder ja.

## Bronnen

Zie [[004-concurrentieanalyse-evidence-veld]] voor de onderliggende bronnen per
speler. Claude Duet: dataconomy.com (11 dec 2026), biggo.com (financiele dekking
10-18 dec 2026). MCP-vertrouwensprobleem: CSA Labs-scan, mei 2026, 1.899 servers.
Registraties: registry.modelcontextprotocol.io (eigen API-check, 19 dec),
pulsemcp.com, glama.ai, mcp.so (alle drie nagekeken 19 dec). Pijnpunten:
google-agentic-commerce/AP2 issue #308, AP2 v0.2-specificatie (scope-sectie),
ag2ai/ag2 issue #3835 (14 dec). Regelgeving: CRA-meldplicht (bindend sinds 11
sept 2026), AI Act-transparantie (2 aug 2026) en hoogrisico-verplichtingen (2
dec 2027).
