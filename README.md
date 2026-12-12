# BLACKOUT 72

**72 uur. Geen stroom. Wat betekent dat voor jou?**

Onafhankelijke Nederlandse oefenomgeving voor huishoudens. De tijdlijn beschrijft een gekozen scenario. Raadpleeg bij echte incidenten officiële informatie. Zie ook [Wat zit er in een noodpakket?](https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/veiligheidsregios-en-crisisbeheersing/wat-zit-er-in-een-noodpakket).

## [Open de wijk](https://fathom-web.github.io/blackout72/#simulatie)

Schakel op de startpagina het licht in de straat aan en uit. Kies het beginuur in Mijn huishouden. Tik in de wijk op een van de vier symbolen voor uitleg over woningen, verkeer, winkels of zorg. Het wijkschema toont een schematische weergave van de voorzieningen. Open de wijk en schakel tussen de woning, water, voeding, telefoon, verbanden en vergelijking. De tijdlijn blijft op hetzelfde uur. Met de pijlen spring je tussen gebeurtenissen. In de vergelijking kun je de reserve van huishouden B aanpassen. Kies 7 dagen om het venster te vergroten.

De beelden van dezelfde straat bij avond, nacht en dag en de vier hoofdstukillustraties zijn met beeldgeneratie gemaakt. De straat is fictief en geeft geen informatie over een echte locatie. De bediening en het tijdstip bepalen welke lagen zichtbaar zijn.

De lokale kaart bevat tien gemeentelijke verwijzingen en drie openbare oefenlocaties. Gebruik het menu Kaartlaag om de pilots te tonen. De knop onder de lokale informatie opent de afdrukweergave. Bevestig openstelling altijd via de lokale overheid.

## Starten

Gebruik Node 24 en npm. Voer in de projectmap het volgende uit.

```sh
npm ci
npm run dev
```

Open de getoonde lokale URL. Start de simulatie, kies eventueel een gemeente, controleer de voorbeeldwaarden en open de tijdlijn. De route Voorbereiding opent direct het rapport voor 72 uur na invoer. Kies bij afdrukken voor Opslaan als pdf als je browser dit ondersteunt.

## Verifiëren

```sh
npm run lint
npm run check
npm test
npm run build
npx playwright install --with-deps chromium
npm run e2e
```

Met de variabele CHROMIUM kun je een bestaande Chromium-binary kiezen. De browsertests gebruiken de productieversie. Start die zelf met `npx vite preview`. Open de site via HTTPS of localhost en wacht op de datum van de offline kopie in de voettekst. Herlaad daarna zonder netwerk. De kaartlagen worden meegeleverd. Alleen de PDOK-zoekdienst en externe links vereisen internet.

## Publiceren

1. Geef onder Settings → Actions → General toestemming voor de gebruikte GitHub Actions.
2. Kies Settings → Pages → Build and deployment → Source → GitHub Actions. Controleer onder Environments dat main naar github-pages mag publiceren.
3. Push naar main of kies Actions → BLACKOUT 72 → Run workflow → main. Controleer de stappen verify en publish. Bij publicatie heeft alleen publish de rechten pages:write en id-token:write.
4. De workflow controleert na deployment de gepubliceerde JavaScript-versie, de afbeeldingen, het manifest en de serviceworker. Controleer de URL uit de deploy-stap, ook na herladen op #rapport en offline. De standaard projectroute is https://fathom-web.github.io/blackout72/.

Het standaardpad is relatief. Stel indien nodig DEPLOY_BASE in bij de build en serveer dist op dat pad. Voor blackout72.novyxforge.com voeg je onder Pages het geverifieerde domein toe, stel je een CNAME voor blackout72 in naar fathom-web.github.io en activeer je HTTPS zodra het certificaat klaar is. De relatieve build kan blijven staan. Browseropslag verhuist niet mee tussen domeinen.

## Reikwijdte

Inclusief 17 scenario's, 22 woningobjecten, vergelijking, verbruiksanalyse, 342 gemeenten en 25 veiligheidsregio's uit 2025, CBS-context uit 2024 en een persoonlijk rapport. Drie historische oefenlocaties zijn apart gemarkeerd. Geen actuele noodmeldingen, bevestigde openstelling, automatische netbeheerder- of waterbedrijfstoewijzing of landelijk dekkende gemeentelijke crisislinks. De toegankelijkheid is gedeeltelijk automatisch getest. Een onafhankelijke WCAG-audit ontbreekt.

[Architectuur](ARCHITECTURE.md) · [Berekeningen](SIMULATION-METHODOLOGY.md) · [Bronnen](SOURCES.md) · [Databeheer](DATA-GOVERNANCE.md) · [Vervolg](ROADMAP.md) · [Bijdragen](CONTRIBUTING.md) · [Wijzigingen](CHANGELOG.md)
