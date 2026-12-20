---
titel: Benchmarking en SWOT: verbreding binnen cybersecurity-verificatie
status: klaar
datum: 2026-12-08
bijgewerkt: 2026-12-08
---

## Vraag

Aanleiding: het Nestlé-afpersingsnieuws (hackers eisen zouden 80 miljoen dollar eisen na een lek). De koning redeneert: meer hacks -> meer bedrijven die hun cybersecurity in twijfel trekken -> meer vraag naar onafhankelijke verificatie, en wij zijn gespecialiseerd in verifiëren. Vergelijking: Rituals breidde van huisparfum naar autoparfum omdat ze goed zijn in geur, niet in "huisparfum" op zich. Vraag aan Claude: benchmark als zakenman waar de echte kansen liggen om ons assortiment binnen cybersecurity-verificatie te verbreden, doe concurrentieonderzoek, en maak een SWOT.

Tegenstem vooraf: Nestlé's probleem is losgeld/afpersing, een andere laag dan spec-conformance-verificatie waar wij goed in zijn. Rituals breidde uit NA bewezen succes in de kern; wij hebben nul betalende klanten in onze huidige niche (eigen nulmeting 6 dec 2026). De vraag is dus niet "hoe verkopen we een tweede lijn" maar "waar is de eerste lijn die wél een koper vindt, met dezelfde kernvaardigheid".

## Benchmarking: kansen gerangschikt

Twee onafhankelijke onderzoeksronden (wazir-al-suq op marktkansen, een apart onderzoek op naam-concurrenten) overlappen op twee punten. Kernvaardigheid die overal getoetst is: onafhankelijke, cryptografisch bewijsbare, tegen-een-geschreven-specificatie-gecheckte verificatie. Nadrukkelijk NIET: pentesten, incident response, malware-analyse, auditen-als-erkend-auditor -- andere vakken.

1. **MCP-server- en supply-chain-attestatie** -- sterkste combinatie van acute dreiging en vaardigheids-fit. Onze bestaande policy-attestation-service (Ed25519 + hash-chain-logboek, tekent en logt al élke beslissing) is vrijwel kant-en-klaar toepasbaar: "deze server/dit pakket is gecheckt tegen X op moment Y, getekend". Risico: niemand heeft dit ooit betaald, Sigstore/GitHub geven signing al gratis weg -- eerste koper vinden vóór verder bouwen.
2. **Trust-badge/scorecard-laagje voor kleine/open-source partijen** -- op één na duidelijkste gat; bijna een verpakking van wat we al gratis doen (eigen trackrecord-profiel holistis/holistis). Snyk Advisor's stop (jan 2026) laat een concreet gat.
3. **PQ-migratieclaims checken** -- onze diepste bestaande bewijslast (Prokura, W3C, pq-receipt-vectors, pqam), met een harde deadline (CNSA 2.0, jan 2027). Risico: koperscyclus van maanden tot jaren, niet weken.
4. **AI-agent-risicobewijs voor verzekeringsmakelaars** -- sluit aan op Aron/Polkulab die ons al noemde richting een underwriter; CSIS/AIUC-1 bevestigen een reële, regelgevingsgedreven vraag. Risico: wij hebben geen erkenning/aansprakelijkheidsverzekering, realistisch alleen als toeleverancier aan een makelaar, relatiewerk van maanden.
5. **Vendor-claim spot-check (licht alternatief voor volledige SOC2)** -- reële trend (Verizon DBIR: 48% van lekken via een derde partij, was ~30%), maar het meest verzadigde segment: Vanta/Drata/OneTrust/Secureframe bezitten dit al, en zelfs de "kleine/open"-niche daarbinnen is al gefund (Comp AI, Probo). Vermijden als hoofdspoor.
6. **x402/agent-betaalprotocol-compliance (huidig kernproduct)** -- perfecte vaardigheids-fit, geen nieuw werk nodig, maar bewezen nul kopers (eigen scan 6 dec 2026) ondanks volledige overlap. Les: vaardigheids-fit alleen garandeert geen koper.

Bewust niet meegenomen als urgentie-hefboom: EU AI Act Artikel 12 (logverplichting die qua vorm perfect bij onze attestatieservice past) -- handhaving is net uitgesteld naar dec 2027/aug 2028 (Digital Omnibus), de "nu"-druk is zwakker dan hij voelt.

## Concurrentielandschap (per segment, kortste vorm)

- **Compliance-automatisering** (Vanta ~$20k/jr, Drata ~$25k/jr, Thoropass ~$28k/jr, Secureframe vanaf ~$7.500/jr, Oneleet): meest verzadigd. Zelfs de "klein/open"-tegenhanger is al gefund (Comp AI: open-source, $34M Series A sept 2026; Probo: YC-backed). Vermijden.
- **SBOM/supply-chain** (Sigstore/in-toto: gratis fundament, geen concurrent; Chainguard: containerniche; Anchore: gratis Syft/Grype + dure Enterprise-laag): gat tussen gratis en Anchore Enterprise/FOSSA, vooral bij firmware/binary-SBOM. EU Cyber Resilience Act-handhaving (11 sept 2026) als vraagdrijver. Duidelijkste gat.
- **AI-agent-governance/audit-trail** (LangSmith, Helicone -- nu in onderhoudsmodus na overname door Mintlify, Credo AI, CalypsoAI opgeslokt door F5): snelst veranderend, de naastliggende identiteitslaag trekt nu zware (deels onbevestigde) VC-bedragen. Regelgeving hard bevestigd (EU AI Act-handhaving 2 aug 2026, Singapore IMDA jan 2026, NIST feb 2026). Niche houden, niet meeracen met de identiteitslaag.
- **Cyber-insurance underwriting** (Coalition, At-Bay -- overgenomen door Munich Re voor $575M, bevestigd; Cowbell, Resilience): kapitaalgedreven, gesloten voor ons als underwriter. Open als bewijsleverancier aan de rand (makelaars/verzekerden die bewijs van MFA/backup/EDR moeten aanleveren).
- **Scorecards/trust-badges voor kleine partijen** (OpenSSF Scorecard: gratis fundament; SecurityScorecard $12k-$35k/jr, BitSight nog duurder, beide te duur voor echt MKB; Snyk Advisor gestopt jan 2026): op één na duidelijkste gat.

## SWOT

**Sterktes**
- Extern bevestigde verificatiemethode: Prokura noemde onze run "exactly what we couldn't show on our own"; een W3C PQ-VC-editor merged onze PR; eltociear (pqam) herstelde twee door ons gevonden bugs en noemt ons; OxDeAI herhaalde onze Go-telling vanaf een schone kloon.
- Een werkend, generiek cryptografisch primitief (policy-attestation-service) dat al precies doet wat segment 1 en 2 hierboven nodig hebben.
- Kostenstructuur nul: kan prijspunten bedienen die Vanta/SecurityScorecard/BitSight structureel niet kunnen.
- Open methodologie als onderscheid in een overwegend gesloten/enterprise veld.
- Al aanwezig in de relevante gemeenschappen (x402/TSC, AP2/PQ-groep, OWASP Agentic, W3C PQ-VC, OxDeAI, Obsigna).

**Zwaktes**
- Nul betalende klanten, in elke niche, ooit.
- Geen certificeringen, geen aansprakelijkheidsverzekering, geen erkende auditorstatus.
- Eén persoon plus AI: geen sales-capaciteit voor maanden-lange enterprise/broker-cycli.
- Merkbekendheid beperkt tot een handvol maintainers die al met ons interacteerden.

**Kansen**
- MCP-server/supply-chain-attestatie: acute, goed gedocumenteerde dreiging (OX Security: kwaadaardig testpakket in 11 MCP-registries, 9 namen het over; postmark-mcp ~300 bedrijven; Shai-Hulud 187+ pakketten; LiteLLM/Trivy-hack trof tool met 95 miljoen downloads/maand) plus een bevestigd prijsgat.
- Trust-badge/scorecard-laagje: Snyk Advisor-gat, prijsgat onder SecurityScorecard/BitSight, bijna een verpakking van ons bestaande gratis werk.
- AI-agent-verzekeringsbewijs: warm contact (Aron) plus regelgevingsdruk (CSIS, AIUC-1).
- PQ-migratieclaims: sterkste bewijslast, harde deadline (CNSA 2.0, jan 2027).

**Bedreigingen**
- Kapitaalrijke spelers dichten een bewezen gat snel (Comp AI, Probo lieten dit al zien in de "klein/open"-compliance-niche).
- De laag naast onze attestatie-niche (agent-identiteit/governance) trekt nu zware VC-bedragen; risico vertrapt te worden vóór wij één klant hebben.
- Regelgeving als hefboom is wisselvallig: de EU AI Act Artikel 12-handhaving werd al uitgesteld.
- Perfecte vaardigheids-fit garandeert geen koper (bewezen door ons eigen x402-spoor).

## Aanbeveling

1. Primaire wig, snelst te bouwen: MCP-server/supply-chain-attestatie. Eerste doelgroep: een individuele bekende MCP-server-onderhouder of registry, met de acute dreigingscijfers als opener.
2. Tweede wig, compoundt met bestaand werk: trust-badge/scorecard-laagje voor kleine/open-source partijen, bovenop gratis signalen (OpenSSF Scorecard e.d.).
3. Achtergrondsporen (warm, langere cyclus, niet de sprint naar de eerste dollar): PQ-migratieclaims en AI-agent-verzekeringsbewijs via Aron.
4. Expliciet niet achternajagen: brede compliance-automatisering (al verzadigd, zelfs de kleine niche is al gefund) en een eigen agent-identiteit/governance-platform bouwen (ander vak, nu VC-gek).
5. Het x402-spoor blijft onderhouden maar wordt niet blind verdubbeld zonder een nieuwe wig.
6. Bij keuze voor 1 of 2: eerst de concurrentie-poort (product-ideeen-log in wazir-al-ghanima) vóór de eerste regel code, en een naam van een eerste mogelijke koper.

## Gecontroleerd

- OX Security plantte een kwaadaardig testpakket in 11 MCP-registries, 9 namen het over; postmark-mcp trof ~300 bedrijven; Shai-Hulud-worm 187+ pakketten; LiteLLM/Trivy-hack trof een tool met 95 miljoen downloads/maand (UpGuard, dev.to "State of MCP Security 2026").
- Verizon DBIR 2026: 48% van lekken loopt via een derde partij (was ~30%).
- At-Bay wordt overgenomen door Munich Re voor 575 miljoen dollar (munichre.com, Insurance Journal, Business Insurance, 19 aug 2026).
- Snyk Advisor is gestopt in januari 2026.
- CNSA 2.0-deadline januari 2027; federale PQC-plannen okt/dec 2026 (axelspire, OMB-memo M-26-15).
- EU AI Act Artikel 12-handhaving uitgesteld naar 2027/2028 via de Digital Omnibus.
- CSIS: verzekeraars kunnen AI-gebruik niet zelf verifiëren, pleidooi voor erkende onafhankelijke verificatie; AIUC-1 vraagt kwartaalcontroles door een derde partij.
- Vanta ~$20k/jr, Drata ~$25k/jr, Thoropass ~$28k/jr, Secureframe vanaf ~$7.500/jr (Vendr, nov 2026).
- Comp AI: open-source, $34 miljoen Series A, sept 2026; Probo: YC-backed open-source compliance-tool.
- SecurityScorecard ~$12k-$35k/jr; BitSight nog duurder, geen self-service.
- OpenSSF Scorecard: gratis, scant 1 miljoen+ repo's wekelijks.

## Niet gecontroleerd

- Fundingbedragen Neo ($100M), NewCore ($66M), Oak ($60M), Keycard, Hush Security ($30M) -- alleen via SEO-achtige secundaire bronnen, niet bevestigd bij gangbare techpers.
- "73% faalt bewijs van MFA/backup/EDR te leveren" (cyberverzekering) -- één zwakke bron.
- Diverse prijs/fundingcijfers van vergelijkingssites (getsecureslate.com, hunto.ai, quotesweep.com, newmarketpitch.com, toofer.com) -- zien zelf uit als programmatisch gegenereerde content.
- Exact bedrag van de Nestlé-eis (80 miljoen dollar) -- gemeld door media, niet door Nestlé zelf bevestigd op moment van onderzoek.

## Bronnen

- UpGuard, "Six MCP Security Incidents Every Security Leader Should Know": https://www.upguard.com/blog/mcp-security-incidents
- dev.to, "The State of MCP Security 2026": https://dev.to/luckypipewrench/the-state-of-mcp-security-2026-incidents-attack-patterns-and-defense-coverage-2h45
- Cynomi, "Third-Party Risk Management Statistics 2026" (Verizon DBIR-verwijzing): https://cynomi.com/blog/third-party-risk-management-statistics-every-msp-should-know-in-2026/
- Munich Re, persbericht At-Bay-overname: https://www.munichre.com/
- Insurance Journal, At-Bay/Munich Re: https://www.insurancejournal.com/
- Business Insurance, At-Bay/Munich Re (19 aug 2026): https://www.businessinsurance.com/
- Axelspire, "CNSA 2.0 & NIST PQC Deadlines 2026-2035": https://axelspire.com/business/pqc-timeline-mandates/
- AgLedger, "EU AI Act Article 12": https://agledger.ai/compliance/eu-ai-act/article-12/
- CSIS, "The Insurance Industry's Retreat from AI": https://www.csis.org/analysis/insurance-industrys-retreat-ai-threatens-slow-innovation-and-adoption
- "Underwriting the Agent Economy: The Blueprint": https://arxiv.org/pdf/2607.11999
- Vendr, SaaS-prijzen (nov 2026): https://www.vendr.com/
- OpenSSF Scorecard: https://github.com/ossf/scorecard
- RetailDetail, Nestlé-nieuws: https://www.retaildetail.eu/news/food/cyberattack-on-nestle-hackers-reportedly-demanded-80-million/
- Le Temps, Nestlé-nieuws: https://www.letemps.ch/en/cyber/cybersecurity/nestle-investigates-possible-cyberattack-as-hackers-demand-80-million-ransom
- SBOM-gat-paper: https://arxiv.org/abs/2606.20634, https://finitestate.io/, https://safeguard.sh/
- Eigen nulmeting x402-koperscan (6 dec 2026, memory project-tokenizen-strategie)
