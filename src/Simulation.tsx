import { lazy, Suspense, useState, useMemo, useEffect } from "react";
import {
  Building2,
  House as HouseIcon,
  Droplet,
  Utensils,
  Smartphone,
  Workflow,
  ChartNoAxesCombined,
  Thermometer,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { landmarks, Neighbourhood, Warmth } from "./Story";
import { Street } from "./Street";
import { Water, Food } from "./Resources";
import { Events } from "./Events";
import { Network } from "./Network";
import { House, Phone } from "./House";
const Trends = lazy(() => import("./Trends"));
import {
  fmt,
  names,
  simulate,
  type State,
  type Home,
  type Scenario,
} from "./engine";
import { services } from "./domains";

import { LocalInfo } from "./Local";
import { Cite } from "./sources";
const metricIcons = [Droplet, Utensils, Smartphone, Thermometer];
function Metrics({ s }: { s: State }) {
  return (
    <div className="metrics">
      {[
        ["Water", fmt(s.water) + " l"],
        ["Porties", fmt(s.food)],
        ["Telefoon", s.h.noMobile ? "Geen toestel" : fmt(s.phone) + "%"],
        ["Binnen", fmt(s.room) + " °C"],
      ].map(([name, value], i) => {
        const Icon = metricIcons[i];
        return (
          <div key={name}>
            <Icon size={22} />
            <small>{name}</small>
            <strong key={value}>{value}</strong>
          </div>
        );
      })}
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
      {h.radio ? "Radio aanwezig" : "Geen radio"} ·{" "}
      {h.torch ? "Zaklamp" : "Geen zaklamp"} ·{" "}
      {h.plan ? "Afspraken gemaakt" : "Geen afspraken"} · {h.house} ·{" "}
      {h.outdoor} °C gemiddeld buiten ·{" "}
      {h.congestion
        ? "netwerkdruk vanaf uur " + h.congestion
        : "geen extra netwerkdruk"}{" "}
      ·{" "}
      {h.pressure
        ? "lagere waterdruk vanaf uur " + h.pressure
        : "geen drukverlies"}{" "}
      · {h.restore ? "netherstel na " + h.restore + " uur" : "geen netherstel"}{" "}
      · {fmt(h.water)} l en {h.food} porties bij aanvang.{" "}
      {h.tapStop > 0 &&
        "Kraan stopt in dit voorbeeld na " + h.tapStop + " uur. "}{" "}
      {h.tower > 0 && "Mobiel valt mogelijk weg na " + h.tower + " uur. "}
    </p>
  );
}
type Props = {
  initialView: number;
  home: Home;
  scenario: Scenario;
  hour: number;
  change: (name: Scenario) => void;
  jump: (hour: number) => void;
};
const tabs = [
  Building2,
  HouseIcon,
  Droplet,
  Utensils,
  Smartphone,
  Workflow,
  ChartNoAxesCombined,
];
const sections = [
  "Wijk",
  "Woning",
  "Water",
  "Voeding",
  "Telefoon",
  "Verbanden",
  "Vergelijken",
];
export default function Simulation({
  initialView,
  home,
  scenario,
  hour,
  change,
  jump,
}: Props) {
  const [before, preview] = useState(initialView === 0 && hour === 0);
  const [second, compare] = useState<Scenario>("Voorbereid huishouden");
  const [editing, edit] = useState(false),
    [otherHome, adjust] = useState(home);
  const [playing, play] = useState(false),
    [speed, rate] = useState(1),
    [extended, extend] = useState(hour > 72),
    [view, show] = useState(initialView),
    [wide, expand] = useState(false);
  const max = extended || scenario === "Langdurige uitval" ? 168 : 72;
  const seek = (v: number) => {
    play(false);
    preview(false);
    jump(v);
  };
  useEffect(() => {
    if (!playing) return;
    if (hour >= max) {
      play(false);
      return;
    }
    const pauseOnHide = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener("visibilitychange", pauseOnHide);
    const timer = setTimeout(() => jump(hour + 1), 1000 / speed);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", pauseOnHide);
    };
  }, [hour, playing, speed, max, jump]);
  useEffect(() => {
    const siblings = document.querySelectorAll<HTMLElement>(
      "header,footer,.skip",
    );
    siblings.forEach((el) => (el.inert = wide));
    return () => siblings.forEach((el) => (el.inert = false));
  }, [wide]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  const s = simulate(home, scenario, hour);
  const schedule = useMemo(
    () => simulate(home, scenario, max).events,
    [home, scenario, max],
  );
  const points = Array.from(
    new Set([0, ...schedule.map((e) => Math.ceil(e.at)), max]),
  );
  const other = simulate(otherHome, second, hour);
  function setScenario(v: Scenario) {
    play(false);
    change(v);
    if (hour > 72) extend(true);
  }
  const move = (i: number) => {
    preview(false);
    show(i);
    if (i !== 0) play(false);
  };
  return (
    <div className={"experience " + (wide ? "wide" : "")}>
      <div className="simtop">
        <div className="viewbar">
          {sections.map((name, i) => {
            const Icon = tabs[i];
            return (
              <button key={i} aria-pressed={i === view} onClick={() => move(i)}>
                <Icon size={18} />
                {name}
              </button>
            );
          })}
        </div>
        <ScenarioSelect
          label="Scenario"
          value={scenario}
          change={setScenario}
        />
        <button
          aria-label={wide ? "Verkleinen" : "Volledig scherm"}
          onClick={() => expand(!wide)}
        >
          {wide ? <Minimize2 /> : <Maximize2 />}
        </button>
      </div>
      {view === 0 && (
        <Street before={before} start={() => preview(false)} s={s} />
      )}
      <div className="timeline">
        <div className="transport">
          <strong>
            Uur {hour} <small>/ {max}</small>
          </strong>
          <button
            aria-label="Opnieuw"
            onClick={() => {
              seek(0);
              show(0);
              preview(true);
            }}
          >
            <RotateCcw />
          </button>
          <button
            aria-label="Vorige gebeurtenis"
            disabled={!hour}
            onClick={() => seek(points.filter((t) => t < hour).at(-1) ?? 0)}
          >
            <ChevronLeft />
          </button>
          <button
            className="go"
            aria-label={playing ? "Pauze" : "Afspelen"}
            onClick={() => {
              preview(false);
              if (hour >= max) jump(0);
              play(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            aria-label="Volgende gebeurtenis"
            disabled={hour === max}
            onClick={() => seek(points.find((t) => t > hour) ?? max)}
          >
            <ChevronRight />
          </button>
          <select
            aria-label="Afspeelsnelheid"
            value={speed}
            onChange={(e) => rate(+e.target.value)}
          >
            {[0.5, 1, 2, 4, 8].map((n) => (
              <option key={n} value={n}>
                {fmt(n)}×
              </option>
            ))}
          </select>
          <select
            className="moments"
            value=""
            aria-label="Ga naar gebeurtenis"
            onChange={(e) => seek(+e.target.value)}
          >
            <option disabled value="">
              Gebeurtenissen
            </option>
            {schedule.map((e) => (
              <option key={e.key} value={Math.ceil(e.at)}>
                Uur {fmt(e.at)} · {e.text}
              </option>
            ))}
          </select>
          <label>
            <input
              type="checkbox"
              checked={max === 168}
              disabled={scenario === "Langdurige uitval"}
              onChange={(e) => {
                extend(e.target.checked);
                if (hour > 72) seek(72);
              }}
            />
            7 dagen
          </label>
        </div>
        <div className="track">
          <div className="ticks" aria-hidden="true">
            {Array.from({ length: max === 72 ? 7 : 8 }, (_, i) => (
              <small key={i}>{i * (max === 72 ? 12 : 24)} u</small>
            ))}
          </div>
          {points.map((t) => (
            <i style={{ left: (t / max) * 100 + "%" }} key={t} />
          ))}
          <input
            style={{
              background:
                "linear-gradient(90deg, var(--amber) " +
                (hour / max) * 100 +
                "%, #425265 0%) center / 100% 4px no-repeat",
            }}
            type="range"
            min="0"
            max={max}
            value={hour}
            aria-label="Uren sinds begin"
            onChange={(e) => seek(+e.target.value)}
          />
        </div>
      </div>
      <div className="chapters">
        <label>
          Ga naar een moment
          <select value="" onChange={(e) => seek(Number(e.target.value))}>
            <option value="" disabled>
              Kies een moment
            </option>
            {landmarks(s.h.start).map(({ at, title }) => (
              <option key={title} value={at}>
                {title} · uur {at}
              </option>
            ))}
          </select>
        </label>
        <a href="#instellen">Pas je huishouden en begintijd aan</a>
      </div>
      {!before && (
        <>
          {(hour >= 72 || s.grid) && (
            <p>
              <a href="#herstel">Wat doe je als de stroom terugkomt?</a>
            </p>
          )}
          {hour >= 72 && (
            <p role="status">
              <b>72 uur is een voorbereidingsperiode.</b> De storing kan langer
              duren.{" "}
              {max === 72 && (
                <button onClick={() => extend(true)}>Verken zeven dagen</button>
              )}
            </p>
          )}
          {view !== 0 && (
            <div className="currenttime">
              <small>
                Simulatie · {String(s.clock).padStart(2, "0")}:00 ·{" "}
                {fmt(s.outside)} °C buiten ·{" "}
                {s.grid
                  ? "Net aan"
                  : s.power
                    ? "Thuisaccu"
                    : "Geen stroom in huis"}
              </small>
            </div>
          )}
          {view === 1 && <House s={s} />}
          {view === 2 && <Water s={s} />}
          {view === 3 && <Food s={s} />}
          {view === 4 && <Phone s={s} />}
          {view === 5 && <Network s={s} />}
          {view === 6 ? (
            <>
              <h2>Twee huishoudens, dezelfde storing</h2>
              <button
                onClick={() => {
                  setScenario("Zonder noodvoorraad");
                  adjust(home);
                  edit(false);
                  compare("Voorbereid huishouden");
                }}
              >
                Vergelijk alleen de voorbereiding
              </button>
              <div className="compare">
                <section>
                  <ScenarioSelect
                    label="A · huidig"
                    value={scenario}
                    change={setScenario}
                  />
                  <Metrics s={s} />
                  <Assumptions s={s} />
                </section>
                <section>
                  <ScenarioSelect
                    label="B · vergelijking"
                    value={second}
                    change={(v) => {
                      edit(false);
                      adjust(home);
                      compare(v);
                    }}
                  />
                  <Metrics s={other} />
                  <Assumptions s={other} />
                </section>
              </div>
              <button
                onClick={() => {
                  adjust(other.h);
                  compare(names[0]);
                  edit(true);
                }}
              >
                Pas voorraad B aan
              </button>
              {editing && (
                <div className="fields">
                  {(["water", "bank", "backup"] as const).map((k, i) => (
                    <label key={k}>
                      {
                        [
                          "Water B (l)",
                          "Powerbank B (Wh)",
                          "Thuisaccu B (kWh)",
                        ][i]
                      }
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={otherHome[k]}
                        onChange={(e) =>
                          adjust({
                            ...otherHome,
                            [k]: Math.max(0, +e.target.value),
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
              )}
              <p>
                Dezelfde tijdlijn stuurt beide huishoudens. Kies 7 dagen om
                voorbij de eerste 72 uur te kijken.
              </p>
              <Suspense fallback="Grafiek laden…">
                <Trends
                  {...{ home, scenario, second, other: otherHome, hour, max }}
                />
              </Suspense>
            </>
          ) : (
            <Metrics s={s} />
          )}
          <div className="explain">
            <div>
              <h3>
                Uur {hour} · {String(s.clock).padStart(2, "0")}:00
              </h3>
              <p>
                {s.grid
                  ? "Netstroom hersteld."
                  : s.power
                    ? "De accu levert stroom."
                    : "De woning heeft geen stroom."}{" "}
                {s.tap}.{" "}
                {s.h.noMobile
                  ? "Geen smartphone"
                  : s.phone
                    ? s.mobile
                    : "Telefoon leeg"}
                .{" "}
                {s.h.radio
                  ? "Een radio op batterijen is aanwezig."
                  : "Spreek af hoe je zonder internet contact houdt."}
              </p>
              <details>
                <summary>Weer en aannames</summary>
                <Assumptions s={s} />
                <p>
                  Van {fmt(s.rise)} tot {fmt(24 - s.rise)} uur daglicht. Buiten
                  nu {fmt(s.outside)} °C. Gevoeligheidsbereik binnen{" "}
                  {fmt(s.range[0])} tot {fmt(s.range[1])} °C. De buitenlucht en
                  zon beïnvloeden de woning sterker bij matige isolatie. Verken
                  de temperatuurcurve onder Vergelijken.
                </p>
                <a href="#kennisbank">Berekeningen en beperkingen</a>
              </details>
              <details>
                <summary>Momenten op de tijdlijn</summary>
                {schedule.map((e) => (
                  <button
                    className="moment"
                    key={e.key}
                    onClick={() => seek(Math.ceil(e.at))}
                  >
                    Uur {fmt(e.at)} · {e.text}
                  </button>
                ))}
              </details>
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
              <p>
                Bij acuut gevaar bel je 112. Gebruik dit nummer niet om alleen
                een stroomstoring te melden. <Cite id="power" />
              </p>
            </div>
            <Events s={s} jump={seek} />
          </div>
          <div className="explain">
            <Neighbourhood s={s} />
            <Warmth s={s} />
          </div>
        </>
      )}
      <a className="primary" href="#voorbereiding">
        Doe de 72-uurscheck
      </a>
      <a className="reportLink" href="#rapport">
        Mijn voorbereidingsrapport
      </a>
    </div>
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
  return (
    <>
      <p>
        Simulatie · {scenario} · {h.adults} volwassenen en {h.kids} kinderen ·{" "}
        {h.pets} huisdieren. <a href="#instellen">Gegevens wijzigen</a>
      </p>
      <Assumptions s={s} />
      <h3>Mijn uitgangspunten</h3>
      <p>
        {h.insulation} geïsoleerd · {h.heat} · koken op {h.cook.toLowerCase()} ·{" "}
        {h.solar
          ? "zonnepanelen zonder aangenomen noodfunctie"
          : "geen zonnepanelen"}{" "}
        · {h.backup} kWh noodstroom bij {h.load} W. Start om {h.start}.00 uur
        met {h.inside} °C binnen en {h.sunHours} uur daglicht. Weer ·{" "}
        {h.weather}.
      </p>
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
      <h3>Bereikbaar blijven</h3>
      <p>
        {h.noMobile ? (
          "Geen smartphone."
        ) : (
          <>
            Telefoon bij aanvang {h.phone}%, powerbank {h.bank} Wh waarvan{" "}
            {fmt(s.bank)} Wh over. {s.mobile}.
          </>
        )}{" "}
        {h.radio ? "Stel de radio af." : "Regel een radio op batterijen."}{" "}
        Bespreek waar je elkaar ontmoet zonder bereik.
      </p>
      <p>
        Temperatuurraming · {fmt(s.range[0])} tot {fmt(s.range[1])} °C binnen.{" "}
        {s.tap}. Spoelvraag apart · {fmt(s.flush)} liter. Deze uitkomsten zijn
        gevoelig voor verbruik en weersomstandigheden.
      </p>
      {h.pets > 0 && (
        <p>
          {h.animal} · {h.pets} dier(en) · {fmt(s.demands.pet)} liter per dag en{" "}
          {h.petFood} porties op voorraad. Aanvullen voor drie dagen ·{" "}
          {Math.max(0, 6 * h.pets - h.petFood)} porties in dit voorbeeld.
        </p>
      )}
      <p>
        De berekening is een oefening. Werkelijke behoefte en herstel zijn
        onbekend. Zeven dagen is een verkenning. Volg bij een echte storing de
        autoriteiten.
      </p>
      <Warmth s={s} />
      <h2>Informatie in de buurt</h2>
      <LocalInfo code={code} />
      <p>
        <Cite id="radio" /> · <Cite id="power" /> ·{" "}
        <a href="#kennisbank">Methode en bronnen</a>
      </p>
    </>
  );
}
