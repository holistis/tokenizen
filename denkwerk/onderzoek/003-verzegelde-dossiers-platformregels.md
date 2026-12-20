---
titel: Mag een openbare lijst met datum en vingerafdruk per melding? Wat zeggen de platformregels
status: klaar
datum: 2026-12-11
bijgewerkt: 2026-12-11
---

## Vraag

De site belooft ("planned, not live yet") dat elke beveiligingsmelding die we doen een datum en een vingerafdruk op een openbare lijst krijgt, zonder inhoud, en dat we het dossier publiceren zodra de reparatie er is. Mag dat, voor elke melding, of beperken de regels van de platforms waarop we melden het?

## Gecontroleerd

Alleen de openbare tekst van de regels, gelezen op 11 december 2026.

- HackerOne (disclosure guidelines): de regels gaan over de INHOUD van een melding (blijft eerst niet openbaar; bij "mutual agreement" alleen met goedkeuring van het bedrijf; bij "disabled" nooit). Over het BESTAAN, de datum, een hash of de programmanaam van een melding staat niets. Privéprogramma's vallen onder "strikte geheimhouding als standaard", en het eigen beleid van een programma kan de richtlijnen overrulen. Uitkomst: onduidelijk, per programma na te kijken.
- Intigriti (Community Code of Conduct en Researcher Terms): om een melding aan iemand anders dan Intigriti en het bedrijf bekend te maken is schriftelijke toestemming van allebei nodig, en tot die er is mag je "geen enkele informatie over je melding" delen. Die formulering dekt ook het bestaan en de datum. Programma's herhalen dat (Intel en NVIDIA: geen bespreking of publicatie zonder schriftelijke toestemming). Uitkomst: voor een Intigriti-melding is een openbare lijst met datum en vingerafdruk NIET toegestaan zonder schriftelijke toestemming van beide partijen.

Gevolg voor het ontwerp: de belofte "elke melding" klopt niet. De lijst kan alleen gelden voor meldingen die we buiten zo'n platform doen (rechtstreeks aan de maker, via een privé-GitHub-melding) of waarvoor het bedrijf en het platform vooraf schriftelijk akkoord gaven. Per melding een vlag "mag op de lijst", standaard nee.

Twee technische punten die los van de regels gelden: (1) een kale hash van een korte tekst is te raden, dus elke melding krijgt een eigen geheim zout dat pas bij het openen van het dossier wordt vrijgegeven; (2) een tijdstempel bewijst alleen dat iets op dat moment bestond, dus de 81 meldingen van voor de lijst blijven zonder bewijsbare datum van ons.

## Niet gecontroleerd

- Hoeveel van de 81 meldingen buiten een platform zijn gedaan (de administratie staat in het onderzoeksproject wazir-al-ghanima; niet doorzocht, de zoekopdracht was te traag).
- Het eigen beleid van de afzonderlijke programma's waarop we meldden (alleen de algemene platformtekst is gelezen).
- Bugcrowd, YesWeHack, Immunefi en GitHub Security Advisories: niet gelezen.
- Of een bedrijf bezwaar heeft tegen het bestaan van een datum zonder inhoud, ook buiten een platform (rechtstreekse melding): een vriendelijke vraag in de melding zelf lost dat op en kost niets.
- Juridisch advies: niet ingewonnen; dit is een lezing van de openbare tekst, geen oordeel.

## Bronnen

- https://www.hackerone.com/disclosure-guidelines
- https://kb.intigriti.com/en/articles/5247238-community-code-of-conduct
- https://kb.intigriti.com/en/articles/5466165-researcher-terms-conditions
- Geheugen: feedback-intigriti-hackbot-waarschuwing-2026-11-30 (het platform ziet agent-acties als de koning zelf).
