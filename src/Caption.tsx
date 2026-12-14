import { fmt, type State } from "./engine";
import { Cite, type sources } from "./sources";
type Message = [string, string, keyof typeof sources];

function commentary(s: State): Message {
  const { hour: t } = s;
  if (s.before)
    return [
      "Het licht brandt.",
      "Start de uitval of tik op een voorwerp voor uitleg. Bij 1× duurt één dag 30 seconden.",
      "power",
    ];
  if (t < 1 && !s.grid)
    return s.power
      ? [
          "Het net valt uit.",
          "De thuisaccu voedt de aangesloten apparaten zolang er energie is.",
          "power",
        ]
      : [
          "Het licht gaat uit.",
          "De wifi en de koelkast vallen uit. Er kan nog water uit de kraan komen.",
          "power",
        ];
  if (t >= 72 && t < 73)
    return [
      "Drie dagen voorbij.",
      s.grid
        ? "Er is weer netstroom. Controleer ook de koeling en het bereik."
        : "De stroom kan langer wegblijven. Bekijk hieronder wat je nog hebt.",
      "kit",
    ];
  const recent = s.events.filter((e) => t - e.at < 3).reverse();
  for (const { key, text } of recent) {
    switch (key) {
      case "grid":
        return [
          "Het licht is terug.",
          "Niet alles werkt meteen weer. Controleer je apparaten en volg officiële berichten.",
          "power",
        ];
      case "signal":
        if (s.network) continue;
        return [
          "Geen mobiel bereik.",
          s.phone
            ? "De telefoon heeft nog stroom. Spreek ook zonder telefoon een plek en tijd af."
            : "Het netwerk is weg en je telefoon is leeg. Hoe hoor je nieuws?",
          "telecom",
        ];
      case "plug":
        if (!s.bankLinked) continue;
        return [
          "Je powerbank helpt.",
          s.charging
            ? "De powerbank levert stroom voor gebruik én laadt je telefoon op."
            : "De powerbank neemt het verbruik over. Daardoor blijft de telefoon vol.",
          "kit",
        ];
      case "phone":
        if (s.phone) continue;
        return [
          "De telefoon is leeg.",
          s.network
            ? "Er kan nog bereik zijn. Een radio op batterijen kan je op de hoogte houden."
            : "Hoe krijg je nieuws? Luister samen naar de regionale radio.",
          "radio",
        ];
      case "empty":
        return [
          "De flessen zijn leeg.",
          s.flow
            ? "De kraan kan nog werken. Controleer de informatie van je waterbedrijf."
            : "In dit voorbeeld is er ook geen kraanwater. Volg de officiële informatie.",
          "drink",
        ];
      case "tap":
        if (s.flow) continue;
        return [
          "De kraan valt stil.",
          s.remainingFlush
            ? "De stortbak kan nog één keer spoelen als de afvoer werkt."
            : "De stortbak vult niet meer vanzelf bij.",
          "drink",
        ];
      case "low":
        if (s.flow !== 2) continue;
        return [
          "Minder waterdruk.",
          "De kraan kan nog water geven. De druk hangt ook af van de pompen in het gebouw.",
          "drink",
        ];
      case "busy":
        if (s.mobile !== "Mogelijk overbelast") continue;
        return [
          "Minder goed bereikbaar.",
          "Veel mensen gebruiken tegelijk mobiel internet. Bellen en berichten kunnen vertragen.",
          "telecom",
        ];
      case "dark":
      case "out":
        if (s.grid) continue;
        return s.power
          ? [
              "Het net valt uit.",
              "De thuisaccu voedt de aangesloten apparaten zolang er energie is.",
              "power",
            ]
          : [
              "Het licht gaat uit.",
              "De wifi en de koelkast vallen uit. Er kan nog water uit de kraan komen.",
              "power",
            ];
      case "bank":
        if (s.power || !s.phone) continue;
        return [
          "Powerbank leeg.",
          "De telefoon gebruikt nu zijn eigen accu. Schrijf belangrijke nummers op papier.",
          "kit",
        ];
      case "hungry":
        return [
          "De voorraad is op.",
          "Bij drie porties per persoon per dag is het houdbare eten nu op. Wat kun je samen regelen?",
          "reserve",
        ];
      case "cistern":
      case "drip":
      case "tapBack":
      case "lowWater":
        return ["Water in huis.", text, "drink"];
      case "radio":
      case "signalBack":
      case "lowPhone":
        return ["Contact houden.", text, "radio"];
      case "clinic":
        return [
          "Zorg in de buurt.",
          "De zorgpost heeft in dit voorbeeld geen noodstroom meer. Bespreek vooraf met je zorgverlener wat jij nodig hebt.",
          "help",
        ];
      case "night":
      case "day2":
      case "day3":
      case "pet":
        return ["Samen voorbereid.", text, "talk"];
    }
  }
  if (s.grid)
    return [
      "Na de storing.",
      "Controleer je gekoelde producten met een echte thermometer. Volg het advies per product.",
      "food",
    ];
  if (s.power)
    return [
      "Op noodstroom.",
      "De thuisaccu voedt de aangesloten apparaten. De duur hangt af van je verbruik.",
      "power",
    ];
  if (t % 12 < 4)
    return [
      "In huis.",
      s.light < 0.5
        ? "Waar ligt de zaklamp? Zorg dat iedereen hem in het donker kan vinden."
        : "Ook een cv-ketel op gas kan stroom nodig hebben voor de pomp en de bediening.",
      "power",
    ];
  if (t % 12 < 8)
    return [
      "Koelkast en vriezer.",
      "De temperaturen zijn schattingen. Houd de deuren dicht en meet zelf voordat je eten beoordeelt.",
      "food",
    ];
  return [
    "Bereid je samen voor.",
    s.radioOn
      ? "Test je radio en zoek vooraf de frequentie van je regionale omroep op."
      : "Wie in de buurt heeft een radio? Spreek af waar je samen naar nieuws luistert.",
    "talk",
  ];
}

export function Caption({ s, topic }: { s: State; topic: number | null }) {
  const { h } = s;
  const topics: Message[] = [
    [
      "Telefoon en powerbank.",
      h.noMobile
        ? "Geen smartphone opgegeven. Maak afspraken op papier."
        : s.supply +
          " · " +
          fmt(h.phoneWatts) +
          " W verbruik. Powerbank " +
          fmt(s.bank) +
          " van " +
          fmt(h.bank) +
          " Wh. " +
          (s.bankLinked
            ? s.charging
              ? "Je accu laadt op."
              : "Je powerbank houdt de telefoon vol."
            : s.power
              ? "Huisvoeding neemt het verbruik over."
              : s.bank
                ? "Bij 20% sluit je de powerbank aan."
                : "Geen laadreserve."),
      "telecom",
    ],
    [
      "Nieuws en contact.",
      s.mobile +
        ". " +
        s.radio +
        ". " +
        (s.radioOn
          ? "Stem af op de regionale omroep."
          : "Spreek af wie het nieuws deelt."),
      "radio",
    ],
    [
      "Water.",
      fmt(s.water) +
        " van " +
        fmt(h.water) +
        " liter. " +
        fmt(s.daily) +
        " l per dag. " +
        s.tap +
        ". Stortbak " +
        fmt(s.reservoir) +
        " l. " +
        s.sanitation +
        ".",
      "drink",
    ],
    [
      "Koeling.",
      s.power
        ? "De koeling krijgt stroom. De waarden zijn schattingen."
        : "Houd deuren dicht. Meet de echte temperatuur en volg het advies per product.",
      "food",
    ],
    [
      "Eten en betalen.",
      fmt(s.food) +
        " van " +
        h.food +
        " porties. " +
        s.payment +
        ". Je hebt € " +
        fmt(h.cash) +
        ". Kies ook eten dat je koud kunt eten.",
      "payment",
    ],
    [
      "Warmte.",
      h.heat +
        " · " +
        (s.power ? "voeding beschikbaar" : "zonder voeding") +
        ". Binnen circa " +
        Math.round(s.range[0]) +
        " tot " +
        Math.round(s.range[1]) +
        " °C. Gebruik nooit een barbecue binnen.",
      "carbon",
    ],
  ];
  const [title, note, source] = topic === null ? commentary(s) : topics[topic];
  return (
    <div className="narration">
      <p aria-live="polite" aria-atomic="true">
        <strong>{title}</strong> {note}
      </p>
      <Cite id={source} />
    </div>
  );
}

export function Outcome({ s }: { s: State }) {
  return (
    <section className="outcome">
      <h2>Hoe kun jij je voorbereiden?</h2>
      <p>
        <b>72 uur is een voorbereidingsperiode.</b> De storing kan langer duren.
        In dit voorbeeld is{" "}
        {s.grid ? "de netstroom terug" : "er nog geen netstroom"}.
      </p>
      <dl>
        {[
          ["Water", fmt(s.water) + " liter over · " + s.tap],
          ["Houdbaar eten", fmt(s.food) + " porties over"],
          [
            "Telefoon",
            s.h.noMobile
              ? "Geen toestel"
              : s.percent + "% · " + fmt(s.bank) + " Wh in de powerbank",
          ],
          ["Contact", s.mobile + " · " + s.radio],
          ["Thuisaccu", fmt(s.battery) + " kWh over"],
          [
            "In huis",
            "Naar schatting " +
              Math.round(s.range[0]) +
              " tot " +
              Math.round(s.range[1]) +
              " °C",
          ],
          ["Sanitair", s.sanitation + ". Afvoer lokaal onbekend."],
        ].map(([label, note]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{note}</dd>
          </div>
        ))}
      </dl>
      <p>
        {s.need[3] > 0
          ? "Voor drie dagen miste je bij de start " +
            fmt(s.need[3]) +
            " liter volgens het voorraadadvies en je dierenschatting. "
          : "Controleer elk halfjaar je voorraden. "}
        {s.food === 0 ? "Kijk wat je zonder koken kunt eten. " : ""}
        {s.h.care ? "Maak afspraken met je zorgverlener. " : ""}Spreek af wie
        informatie deelt als bellen niet lukt.
      </p>
      <div className="afterlinks">
        <a href="#voorbereiding">Persoonlijke 72-uurscheck</a>
        <a href="#pakket">Noodpakket</a>
        <a href="#plan">Noodplan maken</a>
        <a href="#omgeving">In je buurt</a>
        <Cite id="rijk" />
      </div>
    </section>
  );
}
