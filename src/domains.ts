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
      h.noMobile ? "Geen smartphone" : phone ? s.mobile : "Telefoon leeg",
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
      h.noMobile
        ? "Geen toestel"
        : fmt(phone) + "% · " + fmt(bank) + " Wh reserve",
      h.noMobile
        ? "Leg een papieren lijst met contactafspraken klaar."
        : "Gebruik bepaalt de accuduur. Laad vooraf een powerbank op.",
    ],
  ];
}

// Qualitative dependency paths, never tied to a real installation.
export function cascade(s: State) {
  const supply = s.water === 0 || s.food === 0,
    limited = !s.network || s.mobile.includes("overbelast"),
    road = !s.grid;
  const water = s.tap !== "Druk mogelijk normaal";
  const nodes = [
    ...services(s).slice(0, 9),
    [
      "Voorraad",
      supply ? "Voorraad aandacht nodig" : "Reserve aanwezig",
      "Vul voorraden vooraf aan.",
    ],
    [
      "Noodhulp",
      "Lokale inzet onbekend",
      "Bij acute nood direct 112. Volg officiële informatie van je gemeente.",
    ],
  ];
  const paths: [number, number, boolean, string, string][] = [
    [
      0,
      1,
      !s.power || limited,
      "Router en netwerkapparatuur vragen voeding.",
      "Een geladen telefoon kan mobiel bereik benutten.",
    ],
    [
      0,
      2,
      water,
      "Elektrische drukverhoging kan stoppen.",
      "De gewone druk kan voldoende blijven.",
    ],
    [
      0,
      4,
      road,
      "Trams en verkeerslichten vragen elektriciteit.",
      "Ander vervoer kan mogelijk blijven.",
    ],
    [
      0,
      5,
      !s.power,
      "Koeling kan stoppen.",
      "Houdbare producten vragen geen koeling.",
    ],
    [
      0,
      6,
      !s.clinic || (s.h.care && !s.power),
      "Apparatuur en verlichting hebben voeding nodig.",
      "Noodstroom kan sommige functies overnemen.",
    ],
    [
      1,
      7,
      limited || !s.fixedOnline,
      "Betalen kan een dataverbinding vragen.",
      "Contant geld helpt als de winkel open is.",
    ],
    [
      1,
      8,
      limited || !s.fixedOnline,
      "Digitale berichten kunnen wegvallen.",
      "Een regionale radio kan blijven uitzenden.",
    ],
    [
      2,
      3,
      water,
      "Een stortbak heeft water nodig.",
      "Afzonderlijk spoelwater kan helpen als de afvoer werkt.",
    ],
    [
      4,
      5,
      road,
      "Aanvoer van boodschappen kan vertragen.",
      "Lokale voorraden kunnen vertraging opvangen.",
    ],
    [
      5,
      9,
      supply || road,
      "Winkels kunnen minder leveren.",
      "De eigen voorraad geeft tijd.",
    ],
    [
      7,
      9,
      (!s.fixedOnline || limited) && !s.h.cash,
      "Betalen kan aanvullen bemoeilijken.",
      "Verschillende betaalmiddelen geven meer opties.",
    ],
    [
      6,
      10,
      !s.clinic,
      "Zorg kan elders nodig zijn.",
      "Zorgorganisaties kunnen andere voorzieningen inzetten.",
    ],
    [
      1,
      10,
      !s.network || !s.phone,
      "Telefonisch contact kan lastig zijn.",
      "Maak vooraf contactafspraken in de buurt.",
    ],
    [
      2,
      9,
      water,
      "Minder kraanwater kan de voorraad sneller aanspreken.",
      "Opgeslagen flessen blijven beschikbaar.",
    ],
  ];
  return { nodes, paths };
}
