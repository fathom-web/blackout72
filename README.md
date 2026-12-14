# BLACKOUT 72 — De levende infographic

**72 uur. Geen stroom. Wel voorbereid.**

[Ervaar de eerste 72 uur](https://fathom-web.github.io/blackout72/) · [Doe de check](https://fathom-web.github.io/blackout72/#voorbereiding) · [Maak een plan](https://fathom-web.github.io/blackout72/#plan) · [Bekijk het officiële noodpakket van de Rijksoverheid](https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/veiligheidsregios-en-crisisbeheersing/wat-zit-er-in-een-noodpakket)

Een onafhankelijk Nederlands voorlichtingsproject van NOVYX FORGE. De fictieve wijk is een oefening. Volg bij een echte storing de informatie van je gemeente, veiligheidsregio en hulpdiensten. De methode en de beperkingen staan bij [Adviezen en bronnen](https://fathom-web.github.io/blackout72/#kennisbank).

## In vijf minuten

1. Kies op de startpagina **Start de animatie**. Je ziet het licht uitgaan en kunt met dezelfde knop pauzeren en verder kijken. Via [Ervaar](https://fathom-web.github.io/blackout72/#simulatie) kun je de animatie ook zelf starten. Lees je liever in je eigen tempo? Kies **[Lees het stap voor stap](https://fathom-web.github.io/blackout72/#stap-voor-stap)** en volg het voorbeeld van Ria in zeven korte stappen. Er is geen tijdslimiet. Met **Terug** en **Volgende** bepaal je zelf het tempo. Op de [lijst voor op papier](https://fathom-web.github.io/blackout72/#op-papier) kun je met min en plus het aantal mensen aanpassen. Er is plaats om met de hand afspraken op te schrijven.
2. **Bereid je voor** toont de 72-uurscheck. Pas het voorbeeld aan. Kijk wat er voor mensen nodig is en wat er apart voor dieren bijkomt. Via **Mijn noodpakket** maak je een boodschappenlijst met eigen aanvullingen, houdbaarheidsdata en opmerkingen.
3. Kies **In je buurt** voor de gemeente, veiligheidsregio en radiofrequenties. Met enkel de gemeentelijst blijft je keuze lokaal. Een zoekopdracht met postcode gaat naar PDOK. De drie kaartpunten tonen alleen historische oefeningen.
4. Maak een noodplan, bespreek het met buren en druk je [rapport](https://fathom-web.github.io/blackout72/#rapport) af op A4. Je kunt ook het lege plan afdrukken en samen op papier invullen. Kies voor pdf in de afdrukdialoog als je browser dit ondersteunt.

Na de eerste volledige download staat de datum van de offline kopie onderaan. Afspraken, voorraden en de gemeentekeuze staan in deze browser. Gebruik **Over Blackout 72 → Wis mijn invoer op dit apparaat** op een gedeeld toestel. De straatbeelden zijn illustratieve reconstructies van een fictieve buurt. De bewegende voorwerpen zijn eigen SVG-tekeningen.

## De bewegende tijdlijn

Kies [Uitgebreide tijdlijn](https://fathom-web.github.io/blackout72/#tijdlijn) voor de uitgebreide simulatie. Kies **Start stroomuitval**. Op een klein scherm heet de knop **Start**. Drie dagen duren 90 seconden bij 1×. Tik op een tekening om te pauzeren en de uitleg te lezen. Kies een uur, een gebeurtenis of een snelheid van 0,5× tot 8×. Onderzoek ook de wijk, je woning en je voorraden. In Vergelijken kun je twee huishoudens dezelfde storing laten ervaren.


- Standaard gebruik je direct flessenwater. Kies **Kraan blijft werken** om de voorraad te bewaren of **Geen kraanwater** om pas bij de voorbeeldonderbreking flessen aan te spreken. Met **Instellingen → Scenarioaannames** bepaal je in de regionale simulatie zelf de momenten van verminderde druk, druppelen, uitval en herstel. Zulke tijden zeggen niets over je postcode.
- De telefoon gebruikt eerst de eigen accu. Bij 20% springt de powerbank bij, tenzij je direct aansluiten kiest. Huisvoeding kan het verbruik overnemen. Klik op de telefoon voor de energiebron en de resterende Wh.
- Bij **Alle waarden en uitleg in tekst** staan de cijfers, de aannames en de bronnen. Bij minder beweging verstrijkt de tijd in stappen van één uur. De klok pauzeert als je het tabblad verlaat. De browser onthoudt het laatst bereikte hele uur.
- Het overzicht na 72 uur leidt naar check, noodpakket, plan en lokale informatie. Je kunt door naar dag zeven. De werkelijke duur van een storing blijft onbekend.

## Starten

Gebruik Node 24 en npm. Voer in de projectmap het volgende uit.

```sh
npm ci
npm run dev
```

Open de getoonde lokale URL. Voor de serviceworker heb je een productiebuild nodig.

## Verifiëren

```sh
npm run lint
npm run check
npm test
npm run build
npx playwright install --with-deps chromium
npm run e2e
```

Met de variabele CHROMIUM kun je een bestaande Chromium-binary kiezen. De browsertests gebruiken de productieversie. Playwright start zelf de preview. Gebruik voor handmatige controle `npx vite preview`. Open de site via HTTPS of localhost en wacht op de datum van de offline kopie in de voettekst. Herlaad daarna zonder netwerk. De kaartlagen worden meegeleverd. Alleen de PDOK-zoekdienst en externe links vereisen internet.

## Publiceren

De bestaande site publiceert via de workflow BLACKOUT 72. De repository heeft daarnaast een legacy-branchbuild die de bronmap kan publiceren. Controleer bij elke push of de juiste Vite-build als laatste gepubliceerd is. Hosting en DNS zijn bij deze uitgave ongewijzigd. Voor een nieuw ingerichte publicatie gelden de volgende stappen.

1. Geef onder Settings → Actions → General toestemming voor de gebruikte GitHub Actions.
2. Kies Settings → Pages → Build and deployment → Source → GitHub Actions. Controleer onder Environments dat main naar github-pages mag publiceren.
3. Push naar main of kies Actions → BLACKOUT 72 → Run workflow → main. Controleer de stappen verify en publish. Bij publicatie heeft alleen publish de rechten pages:write en id-token:write.
4. De workflow controleert na deployment de gepubliceerde JavaScript-versie, de afbeeldingen, het manifest en de serviceworker. Controleer de URL uit de deploy-stap, ook na herladen op #rapport en offline. De standaard projectroute is https://fathom-web.github.io/blackout72/.

Het standaardpad is relatief. SITE_URL bepaalt de absolute URL voor de deelafbeelding, bijvoorbeeld `SITE_URL=https://blackout72.novyxforge.com/ npm run build`. Stel indien nodig DEPLOY_BASE in bij de build en serveer dist op dat pad. Voor blackout72.novyxforge.com voeg je onder Pages het geverifieerde domein toe, stel je een CNAME voor blackout72 in naar fathom-web.github.io en activeer je HTTPS zodra het certificaat klaar is. De relatieve build kan blijven staan. Browseropslag verhuist niet mee tussen domeinen.

## Reikwijdte

Inclusief 17 scenario's, 22 woningobjecten, vergelijking, verbruiksanalyse, 342 gemeenten en 25 veiligheidsregio's uit 2025, CBS-context uit 2024 en een persoonlijk rapport. Drie historische oefenlocaties zijn apart gemarkeerd. Geen actuele noodmeldingen, bevestigde openstelling, automatische netbeheerder- of waterbedrijfstoewijzing of landelijk dekkende gemeentelijke crisislinks. De toegankelijkheid is gedeeltelijk automatisch getest. Een onafhankelijke WCAG-audit ontbreekt.

[Architectuur](ARCHITECTURE.md) · [Berekeningen](SIMULATION-METHODOLOGY.md) · [Bronnen](SOURCES.md) · [Databeheer](DATA-GOVERNANCE.md) · [Vervolg](ROADMAP.md) · [Bijdragen](CONTRIBUTING.md) · [Wijzigingen](CHANGELOG.md)

[Audit, ontwerpkeuzes en acceptatiecontrole](HUMAN-EDITION.md)
