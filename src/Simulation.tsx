import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Pause, Play, RotateCcw, Printer } from "lucide-react";
import {
  fmt,
  names,
  simulate,
  type State,
  type Home,
  type Scenario,
} from "./engine";
import { services } from "./domains";
import { House, Network } from "./House";
import { LocalInfo } from "./Local";
import { Cite } from "./sources";
function Metrics({ s }: { s: State }) {
  return (
    <div className="metrics">
      {[
        ["Water", fmt(s.water) + " l"],
        ["Porties", fmt(s.food)],
        ["Telefoon", fmt(s.phone) + "%"],
        ["Binnen", fmt(s.room) + " °C"],
      ].map(([name, value]) => (
        <div key={name}>
          <small>{name}</small>
          <strong key={value}>{value}</strong>
        </div>
      ))}
    </div>
  );
}
function ScenarioSelect({
  value,
  change,
  label,
}: {
  value: Scenario;
  change: (v: Scenario) => void;
  label: string;
}) {
  return (
    <label>
      {label}
      <select
        value={value}
        onChange={(e) => change(e.target.value as Scenario)}
      >
        {names.map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
    </label>
  );
}
function Assumptions({ s }: { s: State }) {
  const { h } = s;
  return (
    <p>
      {h.house} · {h.outdoor} °C buiten ·{" "}
      {h.congestion
        ? "netwerkdruk vanaf uur " + h.congestion
        : "geen extra netwerkdruk"}{" "}
      ·{" "}
      {h.pressure
        ? "lagere waterdruk vanaf uur " + h.pressure
        : "geen drukverlies"}{" "}
      · {h.restore ? "netherstel na " + h.restore + " uur" : "geen netherstel"}{" "}
      · {fmt(h.water)} l en {h.food} porties bij aanvang.
    </p>
  );
}
type Props = {
  home: Home;
  scenario: Scenario;
  hour: number;
  change: (name: Scenario) => void;
  jump: (hour: number) => void;
};
export default function Simulation({
  home,
  scenario,
  hour,
  change,
  jump,
}: Props) {
  const [second, compare] = useState<Scenario>("Voorbereid huishouden");
  const [playing, play] = useState(false),
    [speed, rate] = useState(1),
    [extended, extend] = useState(hour > 72);
  const max = extended || scenario === "Langdurige uitval" ? 168 : 72;
  useEffect(() => {
    if (!playing) return;
    if (hour >= max) {
      play(false);
      return;
    }
    const timer = setTimeout(() => jump(hour + 1), 1000 / speed);
    return () => clearTimeout(timer);
  }, [hour, playing, speed, max, jump]);
  const s = simulate(home, scenario, hour),
    other = simulate(home, second, hour);
  const data = Array.from({ length: max / 6 + 1 }, (_, i) => {
    const a = simulate(home, scenario, i * 6);
    return {
      uur: a.hour,
      Water: +a.water.toFixed(1),
      Porties: +a.food.toFixed(1),
    };
  });
  return (
    <>
      <div className="row">
        <ScenarioSelect
          value={scenario}
          change={(v) => {
            change(v);
            if (hour > 72) extend(true);
          }}
          label="Scenario"
        />
        <label>
          <input
            type="checkbox"
            checked={max === 168}
            disabled={scenario === "Langdurige uitval"}
            onChange={(e) => {
              extend(e.target.checked);
              if (hour > 72) jump(72);
            }}
          />
          Tot 168 uur
        </label>
        <a href="#instellen">Huishouden aanpassen</a>
      </div>
      <Assumptions s={s} />
      <div className="console">
        <section className="control">
          <div className="row">
            <h2>
              Uur {hour} <small>/ {max}</small>
            </h2>
            <button
              className="primary"
              onClick={() => {
                if (hour >= max) jump(0);
                play(!playing);
              }}
            >
              {playing ? <Pause /> : <Play />}
              {playing ? "Pauze" : "Afspelen"}
            </button>
            <button
              aria-label="Opnieuw"
              onClick={() => {
                jump(0);
                play(false);
              }}
            >
              <RotateCcw />
            </button>
            <select
              aria-label="Afspeelsnelheid"
              value={speed}
              onChange={(e) => rate(+e.target.value)}
            >
              {[1, 2, 4, 8].map((n) => (
                <option key={n} value={n}>
                  {n} uur/s
                </option>
              ))}
            </select>
          </div>
          <input
            aria-label="Uren zonder netstroom in het scenario"
            type="range"
            min="0"
            max={max}
            value={hour}
            onChange={(e) => {
              play(false);
              jump(+e.target.value);
            }}
          />
          <Metrics s={s} />
        </section>
        <section className="visual">
          <h2>In huis</h2>
          <House s={s} />
        </section>
        <section className="brief">
          <h2>Situatie op uur {hour} · simulatie</h2>
          <article>
            <ol>
              {s.events.map((e) => (
                <li key={e.key}>
                  <b>Uur {fmt(e.at)}</b> — {e.text}
                </li>
              ))}
            </ol>
            <p>
              {s.power
                ? "Aangesloten apparaten krijgen stroom."
                : "De router is uit."}{" "}
              {s.h.radio
                ? "Een radio op batterijen biedt een alternatief."
                : "Spreek vooraf af hoe je informatie krijgt zonder internet."}{" "}
              Telefoon over — {fmt(s.phone)}%. {s.mobile}. {s.tap}.
            </p>
            <Cite id="power" /> · <Cite id="kit" />
          </article>
        </section>
      </div>
      <h2>Voorraad per zes uur</h2>
      <p>
        <b className="blue">Water (liter)</b> en <b>maaltijdporties</b> bij
        gelijkmatig gebruik. {fmt(s.daily)} liter per dag inclusief dieren.{" "}
        {s.depletion === Infinity
          ? "Geen afname van de watervoorraad."
          : "Voorraad op na circa " + fmt(s.depletion) + " uur."}
      </p>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data}>
          <CartesianGrid stroke="#25394e" />
          <XAxis dataKey="uur" stroke="#b3c3d4" unit="u" />
          <YAxis width={48} stroke="#b3c3d4" />
          <Tooltip contentStyle={{ background: "#101e30" }} />
          <Line
            dataKey="Water"
            stroke="#75c5ff"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="Porties"
            stroke="#ffb940"
            strokeDasharray="6 4"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
      <details>
        <summary>Gegevenstabel</summary>
        <table>
          <thead>
            <tr>
              <th>Uur</th>
              <th>Water (l)</th>
              <th>Porties</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.uur}>
                <td>{r.uur}</td>
                <td>{fmt(r.Water)}</td>
                <td>{fmt(r.Porties)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <p>
        Geschatte binnentemperatuur bij andere warmteverliezen —{" "}
        {fmt(s.range[0])} tot {fmt(s.range[1])} °C. Noodstroom voor circa{" "}
        {fmt(s.runtime)} uur. <a href="#kennisbank">Bekijk de rekenregels</a>
      </p>
      <h2>Wat hangt met elkaar samen?</h2>
      <Network s={s} />
      <details>
        <summary>Alle voorzieningen</summary>
        {services(s).map(([name, value, note]) => (
          <p key={name}>
            <b>
              {name} · {value}
            </b>
            <br />
            {note}
          </p>
        ))}
      </details>
      <h2>Vergelijk op uur {hour}</h2>
      <div className="compare">
        <article>
          <ScenarioSelect
            label="Huidig scenario"
            value={scenario}
            change={(v) => {
              change(v);
              if (hour > 72) extend(true);
            }}
          />
          <Metrics s={s} />
          <Assumptions s={s} />
        </article>
        <article>
          <ScenarioSelect
            label="Vergelijk met"
            value={second}
            change={compare}
          />
          <Metrics s={other} />
          <Assumptions s={other} />
        </article>
      </div>
      <a className="primary" href="#rapport">
        Mijn voorbereidingsrapport
      </a>
    </>
  );
}
export function Report({
  s,
  code,
  scenario,
}: {
  s: State;
  code: string;
  scenario: Scenario;
}) {
  const { h, people, daily } = s;
  const checklist = [
    s.need[3]
      ? "Vul " + fmt(s.need[3]) + " liter water aan."
      : "Controleer de houdbaarheid van je water.",
    h.food < 9 * people
      ? "Vul " + (9 * people - h.food) + " houdbare porties aan."
      : "Controleer houdbaarheid en bereiding.",
    h.radio
      ? "Stel de regionale omroep in."
      : "Leg een radio op batterijen klaar.",
    h.torch && h.cells
      ? "Test je zaklamp."
      : "Leg een zaklamp en reservebatterijen klaar.",
    "Laad je telefoon en powerbanks op. Schrijf contactgegevens op.",
    "Controleer je medicijnen voor " +
      h.medicine +
      " dag(en) met je apotheek en maak afspraken over hulp.",
    h.care
      ? "Regel met je zorgverlener een toegankelijk noodplan en vervangende voeding voor hulpmiddelen."
      : "Bespreek met buren wie hulp kan gebruiken.",
    h.cash < s.cashAdvice
      ? "Bouw je contante reserve rustig op. Het verschil met het advies is € " +
        fmt(s.cashAdvice - h.cash) +
        "."
      : "Controleer of je verschillende biljetten en munten hebt.",
    "Controleer dekens en hygiëneartikelen.",
    ...(h.pets ? ["Leg dierenvoer en water klaar voor je huisdieren."] : []),
  ];
  return (
    <>
      <p>
        Simulatie · {scenario} · {h.adults} volwassenen en {h.kids} kinderen ·{" "}
        {h.pets} huisdieren. <a href="#instellen">Gegevens wijzigen</a>
      </p>
      <Assumptions s={s} />
      <h2>Na {s.hour} uur</h2>
      <Metrics s={s} />
      <h2>Wat heb je bij de start nodig?</h2>
      <p>
        Voorraadadvies voor mensen — 3 liter per persoon per dag, dus{" "}
        {people * 9} liter voor 72 uur. Extra aanname voor dieren —{" "}
        {fmt(h.petWater * h.pets)} liter per dag. Geen minimum voor je
        gezondheid. <Cite id="kit" />
      </p>
      <table>
        <thead>
          <tr>
            <th>Periode</th>
            <th>Met dieren</th>
            <th>Aanvullen</th>
          </tr>
        </thead>
        <tbody>
          {[3, 7].map((n) => (
            <tr key={n}>
              <td>
                {n} dagen{n === 7 ? " (raming)" : ""}
              </td>
              <td>{fmt(daily * n)} l</td>
              <td>{fmt(s.need[n])} l</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Rekenvoorbeeld voor eten — {people * 9} porties voor drie dagen. Koken ·{" "}
        {h.cook}. Reken zonder stroom niet op elektrische kookplaten of
        ontsteking. Kies ook eten dat je koud kunt eten. Beoordeel gekoeld eten
        met een echte thermometer. <Cite id="food" />
      </p>
      <p>
        {h.heat} · zonder voeding geen verwarming in dit voorbeeld. Plan een
        warme of koele verblijfplaats. Bruikbare thuisaccu voor {fmt(s.runtime)}{" "}
        uur. Contant beschikbaar — € {fmt(h.cash)}.
      </p>
      <h2>Persoonlijke controlelijst</h2>
      <p>
        De Rijksoverheid adviseert voor 72 uur € 70 per volwassene en € 30 per
        kind aan contant geld. Voor jouw huishouden is dat{" "}
        <strong>€ {fmt(s.cashAdvice)}</strong>. Dit is een richtbedrag. Bouw je
        voorraad rustig op.
      </p>
      <p>
        <Cite id="rijk" />
      </p>
      {checklist.map((t) => (
        <label className="task" key={t}>
          <input type="checkbox" />
          {t}
        </label>
      ))}
      <h2>Informatie in de buurt</h2>
      <LocalInfo code={code} />
      <p>
        <Cite id="radio" /> · <Cite id="power" /> ·{" "}
        <a href="#kennisbank">Methode en bronnen</a>
      </p>
      <button className="primary" onClick={() => window.print()}>
        <Printer />
        Afdrukken of opslaan als pdf
      </button>
    </>
  );
}
