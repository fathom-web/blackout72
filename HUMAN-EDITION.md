# The Human Edition · 13 december 2026

## Nulmeting

De bestaande site op c3bed26 en de lokale productiebuild deelden de ingang index-CSYMbtIV.js. De 12 bestaande unit-tests en 11 Chromium-tests slaagden vóór wijziging. De app had al een doorzoekbare gemeente-index, een kaart, drie historische pilots, een serviceworker, een wijk, 22 woningobjecten, 17 scenario’s, deterministische uurstappen en een rapport. De tijdelijke takenlijst bood geen blijvend persoonlijk plan. De aandacht ging naar functies en bediening. De bezoeker moest via het instelscherm naar het verhaal.

## Veranderingen

| Onderdeel | Uitvoering en vindplaats |
| --- | --- |
| Eerste indruk | In Opening.tsx, main.tsx, paper.css en public staat de bewoner voor het raam. Een schakelaar laat het verschil zien. Een tweede ingang gaat direct naar de check. De tekst staat los van de foto en blijft leesbaar bij vergroting. |
| Ervaren | Street.tsx, Story.tsx en Simulation.tsx verbinden tijd, licht, voorraad, radio en hulpvragen. De wijk toont eerst de normale situatie. Het technische schema blijft optioneel. House.tsx behoudt de 22 objectknoppen en heeft een tekstkeuze en extra uitleg over onder meer liften en medische hulpmiddelen. |
| Persoonlijk voorbereiden | Setup.tsx, Prepare.tsx en preparation.ts delen een profiel. Voorbeeldgetallen kunnen worden gewijzigd of bevestigd. Het plan heeft negen huishoudvragen en vier buurtvragen. Onbekend, ontbrekend en niet van toepassing zijn afzonderlijke uitkomsten. De check en de simulatiebijlage hebben verschillende, benoemde uitgangspunten. |
| Rekenregels | In engine.ts, domains.ts en Resources.tsx staan de aparte menselijke waterbehoefte, dierenschatting, telefoonloze huishoudens, contante richtlijn en vaste verbinding na netherstel. De temperaturen zijn illustratief. Zie SIMULATION-METHODOLOGY.md. |
| Regio en bronnen | geo.ts, Local.tsx, MapView.tsx, points.ts en sources.tsx geven opties voor FM, een waarschuwing bij meerdere gevonden gemeentecodes, directe bronnen en historische status. De postcode wordt niet bewaard. Zie SOURCES.md. |
| Afdruk en offline | paper.css verzorgt A4. offline.mjs verpakt lokale gegevens en hulpmiddelen. De kopiedatum geeft de lokale download aan. De persoonlijke invoer blijft in de browser. |
| Publicatie | index.html, public/app.webmanifest en de pictogrammen ondersteunen delen en installatie. vite.config.ts ondersteunt SITE_URL en DEPLOY_BASE. scripts/check-pages.mjs controleert het geleverde script en de nieuwe beelden. |

## Controle vóór publicatie

- ESLint, TypeScript en productiebuild geslaagd. Vite waarschuwt over de apart geladen MapLibre-bundel van circa 1,1 MB vóór compressie.
- 19 Vitest-tests in engine.test.ts en preparation.test.ts geslaagd. Onder meer scenarioherhaling, warmte, koeling, bereik, water, tekorten, jaartallen van controles, omroepen en een dubbelzinnig postcodegebied.
- 15 Playwright-tests in tests/site.spec.ts geslaagd op Chromium. Schermbreedtes van 360, 768 en 1440 pixels gecontroleerd op horizontale overloop. Axe-regels op 360 en 1440 pixels. Ook bediening via het toetsenbord, smartphoneweergaven op 375 en 390 pixels, leeg plan, extra zorg, lift, geen smartphone, wissen, uitval van PDOK en offline herladen met opgeslagen boodschappen, ontmoeting, buurtgesprek en gemeentekeuze.
- De mobiele gezinsroute gaat van een uitval naar de koelkast, check, eigen product, plan, buurt en rapport. Bij vijf mensen en 24 liter resteert een tekort van 21 liter. Een zelf gekozen liter per dag voor één dier maakt dit 24 liter totaal. De bedragen zijn richtbedragen, porties zijn voorbeelden.
- Visuele controle via Chromium en controle van de A4-uitvoer voor dit profiel. Het rapport nam zes pagina’s in, het plan en het noodpakket ieder twee. Invoer en browserinstellingen beïnvloeden het aantal pagina’s.

## Grenzen en vervolg

De beelden zijn illustratieve AI-reconstructies. De daglichtlagen benaderen een straat. De getekende doorsnede en het wijkschema zijn vereenvoudigingen. Er is geen gevalideerde digitale kopie van een specifieke woning, geen automatische lokale beoordeling van voorzieningen en geen live crisisbeeld. Vier cijfers geven hooguit een suggestie op basis van maximaal 100 PDOK-resultaten. De CBS-context is uit 2024 en 2025. De tien gemeentelijke links vormen een eerste selectie. Geen enkele operationele openstelling is geverifieerd.

Laat als volgende stap huishoudens met beperkte digitale ervaring, mensen die hulp nodig hebben en gebruikers van schermlezers het hele traject op eigen toestellen doorlopen. Laat ook de veiligheidsinhoud en rekenvoorbeelden onafhankelijk beoordelen. De geautomatiseerde tests en fictieve gebruikssituaties vervangen die beoordelingen niet. Breid gemeentelijke informatie uitsluitend met herleidbare bronnen uit.

De status van de publicatie is per commit terug te vinden bij [GitHub Actions](https://github.com/fathom-web/blackout72/actions). De productiecontrole hoort bij de workflow BLACKOUT 72. De hosting- en DNS-instellingen zijn ongewijzigd.
