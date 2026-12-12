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
