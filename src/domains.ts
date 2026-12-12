import { fmt, type State } from "./engine";
export function services(s: State) {
  const { h, power, phone, bank } = s;
  return [
    [
      "Elektriciteit",
      s.grid ? "Net hersteld" : power ? "Noodstroom" : "Net uit",
      "De meterkast levert alleen stroom aan aangesloten apparaten bij netspanning of geschikte noodvoeding. Controleer het vermogen en leg een zaklamp klaar.",
    ],
    [
      "Communicatie",
      phone ? s.mobile : "Telefoon leeg",
      "Bellen, 4G en 5G kunnen door drukte of beperkte noodvoeding wegvallen. Een volle accu garandeert geen bereik. Schrijf nummers op papier.",
    ],
    [
      "Water",
      s.tap,
      "Pompen kunnen stroom nodig hebben. Kraanwater kan beschikbaar blijven. Volg berichten van je drinkwaterbedrijf.",
    ],
    [
      "Sanitair",
      fmt(s.flush) + " l spoelvraag",
      "Druk en afvalwaterafvoer kunnen lokaal beperkt zijn. Reserveer apart water voor hygiëne en volg gemeentelijke instructies.",
    ],
    [
      "Vervoer",
      h.vehicle + "% tank of accu",
      "Laden, tanken, ov en verkeerslichten kunnen uitvallen. Plan hoe je hulp kunt bereiken zonder vervoer.",
    ],
    [
      "Voedsel",
      fmt(s.food) + " porties",
      "Koeling en bevoorrading van winkels kunnen haperen. Kies houdbaar eten dat geen verhitting nodig heeft.",
    ],
    [
      "Zorg",
      h.care ? "Noodplan nodig" : h.medicine + " dagen medicijnen",
      "Bespreek thuiszorg, bereikbaarheid en elektrische hulpmiddelen vooraf met je zorgverlener. Zoek bij acute nood direct hulp via 112.",
    ],
    [
      "Betalen",
      "€ " + fmt(h.cash) + " contant",
      "Pinnen en geldautomaten kunnen door stroom- of verbindingsverlies uitvallen. Contant geld helpt als winkels open zijn. Uitgaven zijn niet meegerekend.",
    ],
    [
      "Informatie",
      h.radio ? "Radio aanwezig" : "Geen noodradio",
      "NL-Alert kan je missen zonder werkend toestel of verbinding. Stem je batterijradio vooraf af en kijk bij je gemeente of veiligheidsregio.",
    ],
    [
      "Verwarming",
      fmt(s.room) + " °C binnen",
      h.heat +
        " werkt in dit model alleen met voeding. Let bij kou of hitte op kwetsbare huisgenoten. Bespreek waar je veilig terechtkunt.",
    ],
    [
      "Thuisinternet",
      power ? "Router gevoed" : "Router uit",
      "Wifi vereist een werkende router. Internet vereist daarnaast een werkende verbinding buitenshuis. Maak afspraken voor als beide uitvallen.",
    ],
    [
      "Telefoon",
      fmt(phone) + "% · " + fmt(bank) + " Wh reserve",
      "Gebruik bepaalt de accuduur. Laad vooraf een powerbank op.",
    ],
  ];
}
