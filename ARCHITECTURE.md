# Architectuur

Vite bouwt een statische React-app met TypeScript. Hashroutes werken zonder serverherleiding. main.tsx beheert de navigatie en de lokale toestand. De Nederlandstalige teksten staan in de weergaven, het bronregister en de scenario-uitleg. Voor vertaling moeten deze teksten en de zichtbare scenarionamen nog naar taalbestanden worden verplaatst. De rekenstappen hebben geen DOM of netwerk nodig.

- engine.ts past scenario-instellingen toe, sorteert gebeurtenissen op tijd en berekent de toestand voor een gekozen uur. React bewaart alleen de invoer. domains.ts beschrijft effecten en handelingsopties.
- Simulation.tsx gebruikt dezelfde uitkomst voor rapport, Recharts, tabel en vergelijking. House.tsx combineert een SVG-doorsnede met toetsenbordbedienbare knoppen en een conceptueel netwerk.
- Setup.tsx en Local.tsx scheiden de persoonlijke invoer van gebiedsgegevens. geo.ts gebruikt PDOK op verzoek. MapView.tsx laadt MapLibre dynamisch, met eigen GeoJSON-bestanden en zonder externe tegels. De gemeentelijst werkt zonder WebGL.
- offline.mjs maakt na de build een versiegebonden serviceworker. Installatie vereist een volledige lokale kopie. De worker behandelt alleen eigen GET-verzoeken en negeert Vary uitsluitend voor vooraf verpakte statische bestanden. Een nieuwe versie wacht tot oude tabbladen sluiten. De syncdatum betreft het lokale pakket, niet de geldigheid van externe informatie.
- De antwoorden en rapportinvoer staan onder b72-sleutels in localStorage. Het rapport wordt opnieuw berekend. Afgevinkte taken blijven alleen op de geopende pagina staan.
