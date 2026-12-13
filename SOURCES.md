# Bronverantwoording

Gecontroleerd op 13 december 2026. Zie src/sources.tsx voor URL, organisatie, titel, publicatiedatum indien bekend, controle, toepassingsgebied en relatie met het model. De oorspronkelijke publicatiedatum van een webpagina is niet de ingangsdatum van elk afzonderlijk advies.

- [Rijksoverheid, Wat zit er in een noodpakket?](https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/veiligheidsregios-en-crisisbeheersing/wat-zit-er-in-een-noodpakket) voor contant geld en uitrusting.
- [Denk vooruit](https://www.denkvooruit.nl/bereid-je-voor/stel-je-noodpakket-samen) voor water en uitrusting. De afzonderlijke pagina's over stroom, radio, veiligheidsregio's en noodsteunpunten zijn opgenomen in de kennisbank. Van 25 regio’s hebben 23 een bruikbare directe verwijzing. Voor Gelderland-Midden (HTTP 410) en Gooi en Vechtstreek (HTTP 202 zonder leesbare pagina) gebruikt de site het landelijke overzicht.
- [Voedingscentrum](https://www.voedingscentrum.nl/nl/service/vraag-en-antwoord/veilig-eten/wat-moet-ik-doen-met-mijn-eten-in-de-koelkast-of-vriezer-bij-een-stroomstoring.aspx) voor temperatuurmeting en productadvies.
- PDOK Locatieserver v3.1 voor de BAG-gemeentecode. Bij vier cijfers is een overeenkomst een suggestie.
- © CBS via PDOK, [gebiedsindelingen](https://api.pdok.nl/cbs/gebiedsindelingen/ogc/v1/collections) en [PC4](https://api.pdok.nl/cbs/postcode4/ogc/v1/collections), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selectie, koppeling en afronding door BLACKOUT 72. De 4.042 PC4-records met bruikbare cijfers beschrijven postcodegebieden in 2024. De tellingen zijn niet op adresniveau.

## Gegevens opnieuw verwerken

Gebruik python scripts/postcode.py met curl voor de PC4-selectie. Voor de grenzen is de volgende opdracht geschikt zolang de collecties geen extra paginering vereisen. Controleer altijd de next-links en aantallen voor publicatie.

```sh
base=https://api.pdok.nl/cbs/gebiedsindelingen/ogc/v1/collections
for layer in gemeente_gegeneraliseerd gemeente_labelpoint provincie_gegeneraliseerd veiligheidsregio_gegeneraliseerd; do
  suffix=""
  case "$layer" in gemeente*) suffix=.2025 ;; esac
  curl -fLs "$base/$layer/items?f=json&limit=1000&jaarcode=2025" > "/tmp/$layer$suffix"
done
node scripts/geo.mjs
```

De koppeling gebruikt één CBS-labelpunt per gemeentecode binnen de polygonen uit 2025. De kaart rondt coördinaten af op vijf decimalen. De koppeling is indicatief, met name bij grenswijzigingen.

## Aanvullingen in fase 2 · 12 december 2026

[Drinkwater](https://www.denkvooruit.nl/risicos/risicos-in-nederland/drinkwater), [Uitval telecommunicatie](https://www.denkvooruit.nl/risicos/risicos-in-nederland/uitval-telecommunicatie) en [Elektronisch betalen](https://www.denkvooruit.nl/risicos/risicos-in-nederland/elektronisch-betalen) van Denk vooruit geven landelijke context. De waterverdeling volgt de uitleg over nooddrinkwater. Alle warmteconstanten, weersprofielen, deurfactoren, telefoonspecificaties, continuïteitsduren en verbruiken zonder expliciet advies zijn scenarioaannames.

De tabel in src/points.ts bevat primaire links voor tien gemeenten en drie oefenlocaties. Bewaar bij een wijziging ook het verificatiemoment en controleer de adressen opnieuw.

- [Gemeente Hilversum, 15 april 2026](https://hilversum.nl/nieuwsoverzicht/hoe-bereiden-we-ons-beste-voor-op-noodsituatie) noemt de oefening bij [Wijkcentrum De Geus](https://www.degeus-hilversum.nl/). Het adres Geuzenweg 84 is gecontroleerd bij de locatie en in de BAG via PDOK.
- [Gemeente Deventer, 27 oktober 2026](https://www.deventer.nl/nieuws/deventer-bereidt-zich-voor-op-langdurige-stroomuitval-pilots-met-noodsteunpunten-in-bathmen-en-lettele) noemt twee oefeningen. Adres en coördinaten van [Cultuurhuus Braakhekke](https://www.bathmen.nl/zien-doen/28466-cultuurhuus-braakhekke-1/) komen uit de openbare locatievermelding. Sportweg 1 in Lettele is gecontroleerd bij [Kulturhus De Spil](https://lettele.nl/contact/) en in de BAG via PDOK. Deze controles zeggen niets over openstelling, actuele dienstverlening of de ingang van een gebouw.
- [Evides, 3 oktober 2018](https://www.evides.nl/over-evides/nieuws-en-media/nieuws/2018/samenwerking-gemeente-rotterdam-stedin-en-evides-succesvol) noemt samenwerking in Rotterdam met Stedin. Dit dient als lokale context. Er is geen adreskoppeling met een leverancier of netbeheerder.

## Nieuwe controle op 13 december 2026

- [Denk vooruit](https://www.denkvooruit.nl/) vormt de basis voor [noodpakket](https://www.denkvooruit.nl/bereid-je-voor/stel-je-noodpakket-samen), [noodplan](https://www.denkvooruit.nl/bereid-je-voor/noodplan) en [buurtgesprek](https://www.denkvooruit.nl/bereid-je-voor/praat-erover). De controlelijst is een eigen selectie. Het wateradvies van drie liter is ook getoetst aan [Vitens](https://www.vitens.nl/over-water/drinkwater-in-uw-noodpakket).
- [DNB](https://www.dnb.nl/betalen/contant-geld-in-jouw-noodpakket/) en Denk vooruit bevestigen de richtbedragen voor contant geld. De [FM-tabel](https://www.denkvooruit.nl/bereid-je-voor/zo-krijg-je-een-waarschuwing/radio) is per provincie overgenomen in src/geo.ts. Plaatsnamen en frequenties zijn opties om vooraf te testen. Er is geen berekening van ontvangst.
- De oude link voor voedselveiligheid gaf een 404. De nieuwe Voedingscentrum-pagina en die over ongekoelde voorraad zijn gecontroleerd. De bronverwijzingen bij warmte, zorg, installatie en herstel gaan onder meer naar Brandweer Nederland, Rode Kruis en Denk vooruit. Voorbeelden over afzonderlijke apparaten en de duur van noodvoeding zijn niet gevalideerd bij een specifieke leverancier.
- De tien gemeentesites en de publicaties over de drie historische oefeningen zijn opnieuw geraadpleegd. De onderliggende CBS-jaargangen en eerdere adreskoppelingen zijn behouden. Geen bewijs voor enige huidige openstelling. De regionale links, tien lokale ingangen en datum van de controles staan in src/Local.tsx, src/regions.json en src/points.ts.
