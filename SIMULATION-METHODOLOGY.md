# Rekenmethode · versie 3

De wijk is een samengesteld voorbeeld. Niemand kan met de tijdlijn een plaatselijke storing voorspellen. De postcode kiest geen variant. Een gebruiker kan de aannames in Mijn huishouden aanpassen. De scenario's in src/engine.ts overschrijven een deel van de invoer. Kies Regionale uitval voor de eigen invoer zonder overschrijvingen.

## Tijd en gebeurtenissen

De schuifregelaar toont hele uren. Bij afspelen gebruiken we ook delen van een uur. De verstreken tijd in milliseconden maal snelheid gedeeld door 1250 geeft de voortgang in uren. Bij minder beweging tonen we hele uren. De motor berekent bij elke stap de gebeurtenissen opnieuw, sorteert ze en houdt alleen gebeurtenissen tot het gekozen uur. Een marker voor een gebeurtenis tussen hele uren springt naar het eerstvolgende hele uur. De weergave op uur nul toont in de wijk de straat vóór de uitval tot de bezoeker start of de tijd bedient. De avond (18 uur), nacht (23 uur) en ochtend (8 uur) zijn navigatiepunten. Ze verschuiven mee met het beginuur en veroorzaken geen uitval. Het herstelmoment is onbekend tenzij de gebruiker of het scenario een uur kiest. Uur 72 is een leermoment dat geen voorziening automatisch herstelt.

## Water en eten

- Het Nederlandse advies voor de voorraad is 3 liter per persoon per dag. De standaardverdeling is 2 liter drinken en 1 liter bereiden. Pas het kookaandeel binnen de 3 liter aan. Het is geen fysiologisch minimum. Dagvraag D = gekozen rekenverbruik per persoon × aantal mensen + eigen liters per dier × aantal dieren. Koken is begrensd door het rekenverbruik. De voorraadbasis A gebruikt altijd 3 liter per mens plus de eigen dierenschatting.
- Bij gebruik vanaf het begin is startuur S gelijk aan nul. Wie eerst de kraan gebruikt begint op het ingestelde uur van onderbreking. Zonder onderbreking blijft de voorraad intact. Minder druk alleen verandert S niet.
- Rest na t uur = max(0, begin − D × max(0, min(t, E) − S) / 24). E is het hersteluur als de kraan voorrang heeft, anders oneindig. Leeg op S + 24 × begin / D indien dit uiterlijk op E valt en de vraag positief is. Tekort voor n dagen = max(0, n × A − begin). Zeven dagen is een verkenning.
- Apart per persoon per dag standaard vijf spoelingen van zes liter, drie liter hygiëne en één liter overig. Dit zijn rekenvoorbeelden. Het model trekt ze niet van de flessen af en voorspelt geen werking van afvoer en afvalinzameling.
- De getekende stortbak spoelt bij normale aanvoer elke 24 / (5 × bewoners) uur. Leeglopen en vullen beslaan samen de middelste 40% van de getekende cyclus voor de zichtbaarheid. Dit is geen hydraulische meting. Bij verminderde druk blijft hervulling onzeker. Bij een onderbreking veronderstellen we één volle bak en één laatste spoeling na een interval. Bij hervatting veronderstellen we een volle bak. De tabel toont vraag, ook als het water ontbreekt.
- De kast toont maximaal twaalf verpakkingen. Eén verpakking staat voor de beginporties gedeeld door twaalf, naar boven afgerond met minimaal één. Ondoorzichtigheid geeft het resterende deel van een verpakking aan.
- Drie houdbare porties per persoon en twee porties per dier per dag, gelijkmatig verbruikt. Geen aankopen, bijvullen of voedingskundig oordeel. Gekoelde producten tellen niet mee bij de houdbare reserve.
- Het advies van de Rijksoverheid is € 70 per volwassene en € 30 per kind voor 72 uur. Geen uitgavenmodel.

## Licht, woning en koeling

D uur daglicht rond 12 uur. Zonsopkomst op 12 − D/2. Lichtsterkte verloopt tijdens twee uur schemering en het zonprofiel volgt overdag een halve sinus. De klok is het startuur plus verstreken uren modulo 24. Buiten = gemiddelde + amplitude × cos(2π × (klok − 15) / 24). Winter en zomer zijn fictieve vaste profielen. Geen locatie, datum, zomertijd, KNMI-reeks of weersverwachting.

Per stap van maximaal een uur, gesplitst op stroomovergangen, berekenen we met het weer halverwege de stap de nieuwe temperatuur. Deze is doel + (begin − doel) × exp(−stap/τ). Het doel is buiten plus zonprofiel × ingestelde zonnewinst × weerfactor (helder 1, bewolkt 0,45, regen 0,2) plus 0,3 °C per bewoner met maximaal 3 °C bewonersbijdrage. τ is 24, 48 of 96 uur, maal 0,75 voor vrijstaand, 0,9 voor twee-onder-een-kap, 1 voor rijtjeshuis of 1,3 voor appartement. Twee extra trajecten variëren τ met ±40%. Dit is geen statistisch interval. Een woning met voeding krijgt na de passieve stap bij een lagere temperatuur verwarming richting de begintemperatuur met τ van twee uur. Geen actieve woningkoeling.

De koelkast en vriezer volgen zonder voeding de gemiddelde kamertemperatuur van de stap met τ van 12 of 30 uur gedeeld door (1 + openingen per dag / 12). Bij goede apparaatisolatie vermenigvuldigen we de verliesfactor met 0,7. Met voeding keren ze terug naar de gekozen starttemperatuur met τ van 3 of 6 uur. De parameters zijn illustratief en niet gevalideerd. Geen afzonderlijke thermische massa, ventilatie of voedselkern. Gebruik een echte thermometer en raadpleeg het Voedingscentrum.

## Energie, communicatie en voorzieningen

De bruikbare noodcapaciteit in kWh × 1000 gedeeld door het constante aangesloten vermogen in watt geeft de looptijd. Het model veronderstelt dat de last alle gemodelleerde huisfuncties dekt. Geen zonneopbrengst, omzettingsverlies of herladen. Het telefoonverbruik zit sinds het begin in de aangenomen totale belasting zolang de thuisaccu voedt.

De telefoon begint met 15 Wh × beginpercentage / 100. Zonder huisvoeding verbruikt hij standaard 0,5 W. Bij 20% (3 Wh) of direct indien gekozen neemt de powerbank dit verbruik over. Bij een onvolledige lading levert hij daarnaast maximaal 2 W om de telefoon tot 15 Wh te laden. Een lege bank levert niets meer. Per tijdsinterval geldt zonder huisvoeding dat de som van beide bruikbare energievoorraden afneemt met het verbruik maal het aantal uren, begrensd op nul. Na netherstel voedt het net de telefoon en laadt deze met 2 W. Het toestel toont hele procenten naar beneden afgerond, minimaal 1% zolang het energie heeft. De rekenwaarden zijn instelbare voorbeelden of modelkeuzes. Het zijn geen apparaatspecificaties.

Bij het standaardprofiel gaat de telefoon in 24 uur van 100% naar 20%. De powerbank van 20 Wh levert zes uur 2,5 W, daarna tien uur 0,5 W. Hij is leeg op uur 40. Uur 70 is in dit voorbeeld het einde van de eigen accu. Bij direct aansluiten hield dezelfde powerbank een volle accu de eerste 40 uur op 100%.

De radio heeft een eigen ingevoerde luistertijd vanaf het begin van de storing. Nul betekent geen bruikbare batterijen. De zaklamp geeft alleen beschikbaarheid aan. Het voorbeeld van de betaalautomaat vereist netspanning of afzonderlijke winkelvoeding en een mobiele verbinding. Er is geen model voor batterijveroudering of contante uitgaven.

Netwerkdruk, mobiel bereik, gebouwpomp, toevoer en het fictieve zorggebouw hebben aparte scenario-instellingen. Nul betekent geen geplande verandering, behalve bij de zorgpost waar nul geen reserve betekent. Bij herstel vervallen nog niet begonnen netwerkeffecten en werkt de vaste verbinding alleen bij voeding én een werkend extern netwerk. Zonder smartphone verbruikt het model geen telefoonenergie en meldt het geen lege telefoon. Een eerdere mobiele of wateronderbreking kan blijven bestaan. Kraanonderbreking is een zelfstandige aanname. Een expliciet hersteluur moet later liggen dan de onderbreking of, zonder onderbreking, de beperking. Een uitgevallen gebouwpomp kan drukverlies blijven geven.

De verbindingen in src/domains.ts markeren een mogelijke invloed bij een toestand, zonder automatische faalkans of operationele gegevens. De stand van de tank, het geld en de medicijnvoorraad zijn inventarisgegevens. De uitleg over afhankelijkheden en apparatuur berust op educatieve voorbeelden. Er worden geen medische of bereikbaarheidsvoorspellingen gedaan.

## Persoonlijke check

De persoonlijke check gebruikt de ingevoerde beginvoorraad. De aanbeveling voor mensen is 9 × (volwassenen + kinderen) liter. Een baby telt één keer als kind. Trek de voorraad eerst hiervan af en bereken apart het verschil met inbegrip van 3 × dieren × ingevoerde liters per dier per dag. Voor twee volwassenen en drie kinderen met 24 liter is het verschil 45 − 24 = 21 liter. Bij één dier met een zelf gekozen 1 liter per dag is het gezamenlijke tekort 24 liter. De contante richtlijn bedraagt dan 2 × € 70 + 3 × € 30 = € 230. Het is geen verplicht bedrag.

Bij een berekend tekort blijft een product op de boodschappenlijst tot de hoeveelheid is aangepast. Een datum vóór de lokale kalenderdag vraagt controle. De datum zegt niets over de feitelijke bruikbaarheid van een product. Niet beoordeelde zaken blijven apart zichtbaar. Het model beoordeelt geen zorgbehoeften. De vergelijking gebruikt dezelfde woning en omgevingsaannames bij de twee voorraadvarianten. Andere scenariokeuzes kunnen ook de omgeving veranderen.
