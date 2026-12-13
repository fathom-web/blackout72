import { useState } from "react";
import { Cite } from "./sources";
import { fmt, type State } from "./engine";

export function landmarks(start: number) {
  const first = (clock: number) => (24 + clock - start) % 24;
  return [
    [0, "Het licht gaat uit"],
    [1, "Het eerste uur"],
    [start >= 18 && start < 23 ? 0 : first(18), "De eerste avond"],
    [start < 6 || start >= 23 ? 0 : first(23), "De eerste nacht"],
    [first(8) || 24, "De volgende ochtend"],
    [24, "Eén dag verder"],
    [48, "Na twee dagen"],
    [72, "Na drie dagen"],
  ]
    .map(([at, title]) => ({ at: Number(at), title: String(title) }))
    .sort((a, b) => a.at - b.at);
}

export function Warmth({ s }: { s: State }) {
  return (
    <div className="safety">
      <h3>Warmte en veiligheid</h3>
      <p>
        {s.h.heat} ·{" "}
        {s.power
          ? "Voeding mogelijk."
          : "Zonder stroom kan de verwarming stoppen."}{" "}
        In huis schatten we {fmt(s.range[0])} tot {fmt(s.range[1])} °C. Dit is
        een rekenvoorbeeld.
      </p>
      {s.outside >= 23 || s.room > 25 ? (
        <p>
          Zoek een koelere plek en kijk hoe het gaat met jonge kinderen en
          ouderen. <Cite id="heat" />
        </p>
      ) : (
        <p>
          Trek warme lagen aan en gebruik dekens. Houd de ventilatie vrij.{" "}
          <Cite id="redcross" />
        </p>
      )}
      <p>
        <strong>
          Gebruik binnen nooit een barbecue of een generator op brandstof.
        </strong>{" "}
        Er is gevaar voor brand en koolmonoxide. Verander zelf niets aan je
        elektrische installatie. <Cite id="carbon" /> · <Cite id="reserve" />
      </p>
    </div>
  );
}

export function Neighbourhood({ s }: { s: State }) {
  const [index, pick] = useState(0);
  const places = [
    [
      "Supermarkt en betalen",
      "Ook een winkel met voorraad kan moeite hebben met koeling of pinnen. Contant geld helpt als de kassa en winkel open zijn.",
      "payment",
    ],
    [
      "Verkeer en tankstation",
      "Verkeerslichten, een tram en de pomp bij een tankstation gebruiken stroom. Spreek alvast af hoe je elkaar zonder vervoer bereikt.",
      "traffic",
    ],
    [
      "School",
      "Als je niet kunt bellen, is vooraf afspreken wie de kinderen ophaalt extra belangrijk. Vraag op school wat de afspraken zijn.",
      "plan",
    ],
    [
      "Apotheek en zorg",
      "Een zorgpost kan noodstroom hebben. Of je apotheek open is blijft onbekend. Bespreek gekoelde medicijnen met de apotheker en elektrische hulpmiddelen met de leverancier.",
      "help",
    ],
    [
      "Water en afval",
      s.tap +
        ". De afvoer kan per gebouw verschillen. Of afval wordt opgehaald is onbekend. Volg de berichten van de gemeente.",
      "drink",
    ],
    [
      "Buurtcentrum",
      "Is er een vertrouwde plek waar je samen naar de radio kunt luisteren? Een buurtcentrum is alleen een noodsteunpunt als de overheid dit bevestigt.",
      "aid",
    ],
    [
      "Telefoon en nieuws",
      s.mobile +
        ". Gebruik je regionale omroep en de gemeente als bron. Controleer een bericht voor je het deelt. Bel 112 alleen bij acuut gevaar.",
      "radio",
    ],
  ] as const;
  return (
    <section>
      <h2>Verder in de buurt</h2>
      <label>
        Kies een plek of voorziening
        <select value={index} onChange={(e) => pick(+e.target.value)}>
          {places.map(([name], i) => (
            <option value={i} key={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite">
        <p>{places[index][1]}</p>
        <Cite id={places[index][2]} />
      </div>
      <p>
        <a href="#omgeving">Bekijk je eigen gemeente en omroep</a>
      </p>
    </section>
  );
}
