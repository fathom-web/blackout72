# Bronverantwoording

Gecontroleerd op 12 december 2026. Zie src/sources.tsx voor URL, organisatie, titel, publicatiedatum indien bekend, controle, toepassingsgebied en relatie met het model. De oorspronkelijke publicatiedatum van een webpagina is niet de ingangsdatum van elk afzonderlijk advies.

- [Rijksoverheid, Wat zit er in een noodpakket?](https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/veiligheidsregios-en-crisisbeheersing/wat-zit-er-in-een-noodpakket) voor contant geld en uitrusting.
- [Denk vooruit](https://www.denkvooruit.nl/bereid-je-voor/stel-je-noodpakket-samen) voor water en uitrusting. De afzonderlijke pagina's over stroom, radio, veiligheidsregio's en noodsteunpunten zijn opgenomen in de kennisbank. src/regions.json bevat 24 bereikbare HTTPS-verwijzingen uit het regio-overzicht. De oude verwijzing voor Gelderland-Midden gaf HTTP 410.
- [Voedingscentrum](https://www.voedingscentrum.nl/nl/service/vraag-en-antwoord/veilig-eten/wat-moet-ik-doen-met-het-eten-in-de-koelkast-of-vriezer-bij-een-stroomstoring.aspx) voor temperatuurmeting en productadvies.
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
