# Rekenmethode · versie 3

De wijk is een samengesteld voorbeeld. Niemand kan met de tijdlijn een plaatselijke storing voorspellen. De postcode kiest geen variant. Een gebruiker kan de aannames in Mijn huishouden aanpassen. De scenario's in src/engine.ts overschrijven een deel van de invoer. Kies Regionale uitval voor de eigen invoer zonder overschrijvingen.

## Tijd en gebeurtenissen

De schuifregelaar toont hele uren. De motor berekent bij elke stap de gebeurtenissen opnieuw, sorteert ze en houdt alleen gebeurtenissen tot het gekozen uur. Een marker voor een gebeurtenis tussen hele uren springt naar het eerstvolgende hele uur. De weergave op uur nul toont in de wijk de straat vóór de uitval tot de bezoeker start of de tijd bedient. De avond (18 uur), nacht (23 uur) en ochtend (8 uur) zijn navigatiepunten. Ze verschuiven mee met het beginuur en veroorzaken geen uitval. Het herstelmoment is onbekend tenzij de gebruiker of het scenario een uur kiest. Uur 72 is een leermoment dat geen voorziening automatisch herstelt.

## Water en eten

- Het Nederlandse advies voor de voorraad is 3 liter per persoon per dag. De standaardverdeling is 2 liter drinken en 1 liter bereiden. Pas het kookaandeel binnen de 3 liter aan. Het is geen fysiologisch minimum. De dagelijkse vraag D telt hier de eigen liters per dier bij op.
- Bij gebruik vanaf het begin is startuur S gelijk aan nul. Wie eerst de kraan gebruikt begint op het ingestelde uur van onderbreking. Zonder onderbreking blijft de voorraad intact. Minder druk alleen verandert S niet.
- Rest na t uur = max(0, begin − D × max(0, t − S) / 24). Leeg op S + 24 × begin / D. Bij nulvraag geen leegmoment. Tekort voor n dagen = max(0, n × D − begin). Zeven dagen is een verkenning.
- Apart per persoon per dag standaard vijf spoelingen van zes liter, drie liter hygiëne en één liter overig. Dit zijn rekenvoorbeelden. Het model trekt ze niet van de flessen af en voorspelt geen werking van afvoer en afvalinzameling.
- Drie houdbare porties per persoon en twee porties per dier per dag, gelijkmatig verbruikt. Geen aankopen, bijvullen of voedingskundig oordeel. Gekoelde producten tellen niet mee bij de houdbare reserve.
- Het advies van de Rijksoverheid is € 70 per volwassene en € 30 per kind voor 72 uur. Geen uitgavenmodel.

## Licht, woning en koeling

D uur daglicht rond 12 uur. Zonsopkomst op 12 − D/2. Lichtsterkte verloopt tijdens twee uur schemering en het zonprofiel volgt overdag een halve sinus. De klok is het startuur plus verstreken uren modulo 24. Buiten = gemiddelde + amplitude × cos(2π × (klok − 15) / 24). Winter en zomer zijn fictieve vaste profielen. Geen locatie, datum, zomertijd, KNMI-reeks of weersverwachting.

Per stap van maximaal een uur, gesplitst op stroomovergangen, berekenen we met het weer halverwege de stap de nieuwe temperatuur. Deze is doel + (begin − doel) × exp(−stap/τ). Het doel is buiten plus zonprofiel × ingestelde zonnewinst × weerfactor (helder 1, bewolkt 0,45, regen 0,2) plus 0,3 °C per bewoner met maximaal 3 °C bewonersbijdrage. τ is 24, 48 of 96 uur, maal 0,75 voor vrijstaand, 0,9 voor twee-onder-een-kap, 1 voor rijtjeshuis of 1,3 voor appartement. Twee extra trajecten variëren τ met ±40%. Dit is geen statistisch interval. Een woning met voeding krijgt na de passieve stap bij een lagere temperatuur verwarming richting de begintemperatuur met τ van twee uur. Geen actieve woningkoeling.

De koelkast en vriezer volgen zonder voeding de gemiddelde kamertemperatuur van de stap met τ van 12 of 30 uur gedeeld door (1 + openingen per dag / 12). Bij goede apparaatisolatie vermenigvuldigen we de verliesfactor met 0,7. Met voeding keren ze terug naar de gekozen starttemperatuur met τ van 3 of 6 uur. De parameters zijn illustratief en niet gevalideerd. Geen afzonderlijke thermische massa, ventilatie of voedselkern. Gebruik een echte thermometer en raadpleeg het Voedingscentrum.

## Energie, communicatie en voorzieningen

De bruikbare noodcapaciteit in kWh × 1000 gedeeld door het constante aangesloten vermogen in watt geeft de looptijd. Het model veronderstelt dat de last alle gemodelleerde huisfuncties dekt. Geen zonneopbrengst, omzettingsverlies of herladen. De telefoon gebruikt eerst de powerbank en daarna de eigen 15 Wh × beginpercentage / 100, standaard 0,5 W zolang de woning geen voeding heeft. De laadindicatie geeft een mogelijkheid aan.

Netwerkdruk, mobiel bereik, gebouwpomp, toevoer en het fictieve zorggebouw hebben aparte scenario-instellingen. Nul betekent geen geplande verandering, behalve bij de zorgpost waar nul geen reserve betekent. Bij herstel vervallen nog niet begonnen netwerkeffecten en werkt de vaste verbinding alleen bij voeding én een werkend extern netwerk. Zonder smartphone verbruikt het model geen telefoonenergie en meldt het geen lege telefoon. Een eerdere mobiele of wateronderbreking kan blijven bestaan. Kraanonderbreking is een zelfstandige aanname.

De verbindingen in src/domains.ts markeren een mogelijke invloed bij een toestand, zonder automatische faalkans of operationele gegevens. De stand van de tank, het geld en de medicijnvoorraad zijn inventarisgegevens. De uitleg over afhankelijkheden en apparatuur berust op educatieve voorbeelden. Er worden geen medische of bereikbaarheidsvoorspellingen gedaan.

## Persoonlijke check

De persoonlijke check gebruikt de ingevoerde beginvoorraad. De aanbeveling voor mensen is 9 × (volwassenen + kinderen) liter. Een baby telt één keer als kind. Trek de voorraad eerst hiervan af en bereken apart het verschil met inbegrip van 3 × dieren × ingevoerde liters per dier per dag. Voor twee volwassenen en drie kinderen met 24 liter is het verschil 45 − 24 = 21 liter. Bij één dier met een zelf gekozen 1 liter per dag is het gezamenlijke tekort 24 liter. De contante richtlijn bedraagt dan 2 × € 70 + 3 × € 30 = € 230. Het is geen verplicht bedrag.

Bij een berekend tekort blijft een product op de boodschappenlijst tot de hoeveelheid is aangepast. Een datum vóór de lokale kalenderdag vraagt controle. De datum zegt niets over de feitelijke bruikbaarheid van een product. Niet beoordeelde zaken blijven apart zichtbaar. Het model beoordeelt geen zorgbehoeften. De vergelijking gebruikt dezelfde woning en omgevingsaannames bij de twee voorraadvarianten. Andere scenariokeuzes kunnen ook de omgeving veranderen.
