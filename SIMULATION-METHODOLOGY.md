# Rekenmethode

Een scenario verandert een deel van de invoer uit Setup. De exacte waarden staan in src/engine.ts. Bij gelijkblijvende invoer geeft elk uur dezelfde uitkomst, ook na terugspoelen. De simulator toont 0 tot 72 of 168 uur. Een hersteltijd van nul betekent geen herstel in het model. Nul voor netwerkdruk of waterdruk betekent geen verandering. Uitval van een voorziening is nooit een landelijke voorspelling.

| Onderdeel | Berekening en beperking |
|---|---|
| Drinkwater | Per dag 3 liter per persoon volgens Denk vooruit, plus eigen aanname per dier. Voorraad minus dagvraag × uur / 24 met ondergrens nul. Gebruik van voorraad is uitschakelbaar. Tekort bij aanvang voor 3 of 7 dagen, waarvan 7 dagen een extrapolatie is. |
| Sanitair | Apart 5 spoelingen × 6 liter per persoon per dag als voorbeeld. |
| Voeding | 3 houdbare porties per persoon per dag, gelijkmatig verbruikt. Een fractie is een rekeneenheid. Geen voedingskundig advies. |
| Geld | Rijksoverheid adviseert € 70 per volwassene en € 30 per kind voor 72 uur. Geen uitgavenmodel. |
| Noodstroom | Bruikbare kWh × 1000 / aangesloten watt. Geen zonneopbrengst aangenomen. Geen herladen. Verondersteld wordt dat de opgegeven last alle gemodelleerde apparaten omvat. |
| Telefoon | Eerst bruikbare powerbank in Wh, daarna 15 Wh × beginpercentage / 100. Verbruik 0,5 W zolang de woning geen voeding heeft. |
| Temperatuur | Buiten + (20 − buiten) × exp(−uren zonder voeding / τ). τ is 24, 48 of 96 uur, maal 0,75 voor vrijstaand of 1,3 voor appartement. Gevoeligheid bij ±40% op τ. Koelkast en vriezer volgen dezelfde curve richting de berekende kamertemperatuur vanaf 4 en −18 °C met 12 en 30 uur. |
| Herstel | Netspanning keert terug op de gekozen tijd. Afkoeling en ontlading stoppen dan. De vorige druk- en netwerkproblemen kunnen blijven bestaan. Voorraadverbruik loopt door. |

De curve is een illustratie zonder kalibratie, zon, ventilatie, deuropeningen of actieve klimaatregeling. Gebruik haar nooit voor voedselveiligheid, medische beslissingen of als voorspelling van de woningtemperatuur. Gebruik een echte thermometer en raadpleeg het Voedingscentrum. Het netwerk is kwalitatief. Verkeer, zorg, bereikbaarheid en logistiek hebben geen lokale capaciteitsberekeningen.

De regionale, landelijke, stedelijke en landelijke-gebiedsvarianten zijn voorbeeldinstellingen zonder statistische onderbouwing. Een postcode kiest geen variant. Bekijk het bronregister in de kennisbank voor het onderscheid tussen aanbevelingen en aannames.
