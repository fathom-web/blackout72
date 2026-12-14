import { Scene } from "./illustration/Scene";
import { usePlayback } from "./usePlayback";
import { Caption, Outcome } from "./Caption";
import { SummaryLine } from "./SummaryLine";
import "./film.css";
import { lazy, Suspense, useState, useMemo, useEffect } from "react";
import {
  Building2,
  Zap,
  ZapOff,
  SlidersHorizontal,
  SkipBack,
  SkipForward,
  PanelsTopLeft,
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
  configure,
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
        ["Telefoon", s.h.noMobile ? "Geen toestel" : s.percent + "%"],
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
  PanelsTopLeft,
  HouseIcon,
  Droplet,
  Utensils,
  Smartphone,
  Workflow,
  ChartNoAxesCombined,
  Building2,
];
const sections = [
  "Overzicht",
  "Woning",
  "Water",
  "Voeding",
  "Telefoon",
  "Verbanden",
  "Vergelijken",
  "Wijk",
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
  const [extended, extend] = useState(hour > 72),
    [view, show] = useState(initialView),
    [wide, expand] = useState(false);
  const [topic, focus] = useState<number | null>(null);
  const max = extended || scenario === "Langdurige uitval" ? 168 : 72;
  const clock = usePlayback(hour, max, jump);
  const { playing, pause, position, reduced, rate, speed } = clock;
  const seek = (v: number) => {
    clock.seek(v);
    preview(false);
    focus(null);
  };
  const start = () => {
    preview(false);
    focus(null);
    clock.start();
  };
  useEffect(() => {
    const siblings = document.querySelectorAll<HTMLElement>(
      "header,footer,.skip",
    );
    siblings.forEach((el) => (el.inert = wide));
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
    };
    document.addEventListener("keydown", close);
    return () => {
      siblings.forEach((el) => (el.inert = false));
      document.removeEventListener("keydown", close);
    };
  }, [wide]);
  const [paired, pair] = useState(false);
  const pairedHomes = view === 6 && paired;
  const base = useMemo(
    () => (pairedHomes ? configure(home, scenario) : home),
    [home, scenario, pairedHomes],
  );
  const firstScenario = pairedHomes ? "Zonder noodvoorraad" : scenario;
  const s = useMemo(
    () => simulate(base, firstScenario, position, before),
    [base, firstScenario, position, before],
  );
  const schedule = useMemo(
    () => simulate(base, firstScenario, max).events,
    [base, firstScenario, max],
  );
  const points = Array.from(
    new Set([0, ...schedule.map((e) => Math.ceil(e.at)), max]),
  );
  const comparisonTime = view === 6 ? position : 0;
  const other = useMemo(
    () => simulate(otherHome, second, comparisonTime),
    [otherHome, second, comparisonTime],
  );
  function setScenario(v: Scenario) {
    pause();
    focus(null);
    pair(false);
    change(v);
    if (hour > 72) extend(true);
  }
  const move = (i: number) => {
    pause();
    focus(null);
    show(i);
    if (paired) {
      pair(false);
      adjust(home);
      edit(false);
    }
    if (i !== 0 && i !== 7) preview(false);
  };
  const action = before
    ? "Start stroomuitval"
    : playing
      ? "Pauze"
      : hour === max
        ? "Opnieuw afspelen"
        : "Hervatten";
  const day = Math.min(Math.floor(hour / 24) + 1, max / 24);
  const nav = (
    <div className="viewbar explore" role="group" aria-label="Kijk verder">
      {sections.map((name, i) => {
        const Icon = tabs[i];
        return (
          <button key={i} aria-pressed={i === view} onClick={() => move(i)}>
            <Icon size={17} />
            {name}
          </button>
        );
      })}
    </div>
  );
  return (
    <div className={"experience " + (wide ? "wide" : "")}>
      {!wide && (
        <a href="#stap-voor-stap" className="backToGuide">
          Lees het stap voor stap
        </a>
      )}
      <div className="simtop masthead">
        <div className="storyTitle">
          <div className="eyebrow">
            Simulatie<span>geen voorspelling</span>
          </div>
          <h2>{max} uur zonder stroom</h2>
        </div>
        <ScenarioSelect
          label="Scenario"
          value={scenario}
          change={setScenario}
        />
        <a
          href="#instellen"
          aria-label="Pas je huishouden en begintijd aan"
          title="Pas je huishouden en begintijd aan"
        >
          <SlidersHorizontal size={19} />
          <span>Instellingen</span>
        </a>
        <button
          aria-label={wide ? "Verkleinen" : "Volledig scherm"}
          onClick={() => expand(!wide)}
        >
          {wide ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
        </button>
      </div>
      {view !== 0 && nav}
      {view === 0 && (
        <Scene
          s={s}
          topic={topic}
          reduced={reduced}
          focus={(i) => {
            pause();
            focus(i === topic ? null : i);
          }}
        />
      )}
      {view === 7 && <Street s={s} before={before} start={start} />}
      <div className="reel">
        <div className="playline">
          <button
            className="playFilm"
            aria-label={action}
            onClick={playing ? pause : start}
          >
            {playing ? (
              <Pause size={17} fill="currentColor" />
            ) : (
              <Play size={17} fill="currentColor" />
            )}
            <span>
              {before ? (
                <>
                  Start<span className="long"> stroomuitval</span>
                </>
              ) : hour === max ? (
                "Opnieuw"
              ) : (
                action
              )}
            </span>
          </button>
          <div className="filmTime">
            <strong>
              Uur {hour} <small>/ {max}</small>
            </strong>
            <span>
              Dag {day} · {s.timeText}
            </span>
          </div>
          <button
            aria-label="Vorig uur"
            title="Vorig uur"
            disabled={hour === 0}
            onClick={() => seek(hour - 1)}
          >
            <ChevronLeft />
          </button>
          <div className="ruler">
            <div className="rail">
              <i style={{ width: (position / max) * 100 + "%" }} />
              {points
                .filter((t) => t !== 0 && t !== max)
                .map((t) => (
                  <b key={t} style={{ left: (t / max) * 100 + "%" }} />
                ))}
            </div>
            <input
              type="range"
              min="0"
              max={max}
              value={hour}
              aria-label="Uren sinds begin"
              aria-valuetext={hour + " uur, dag " + day}
              onPointerDown={pause}
              onChange={(e) => seek(+e.target.value)}
            />
            <div className="scale" aria-hidden="true">
              {Array.from({ length: max === 72 ? 7 : 8 }, (_, i) => (
                <span key={i}>{i * (max === 72 ? 12 : 24)} u</span>
              ))}
            </div>
          </div>
          <button
            aria-label="Volgend uur"
            title="Volgend uur"
            disabled={hour >= max}
            onClick={() => seek(hour + 1)}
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
          <button
            aria-label="Opnieuw"
            title="Terug naar de situatie voor de uitval"
            onClick={() => {
              seek(0);
              show(0);
              preview(true);
            }}
          >
            <RotateCcw size={19} />
          </button>
        </div>
      </div>
      {view === 0 && (
        <div className="inbrief">
          <div className="feed">
            {s.grid ? <Zap size={19} /> : <ZapOff size={19} />}
            <b>{before ? "Net aan" : s.grid ? "Net terug" : "Net uit"}</b>
          </div>
          <Caption s={s} topic={topic} />
        </div>
      )}
      {view === 0 && nav}
      <div className="chapters filmOptions">
        <button
          aria-label="Vorige gebeurtenis"
          title="Vorige gebeurtenis"
          disabled={!hour}
          onClick={() => seek(points.filter((t) => t < hour).at(-1) ?? 0)}
        >
          <SkipBack size={16} />
        </button>
        <select
          aria-label="Ga naar gebeurtenis"
          value=""
          onChange={(e) => seek(+e.target.value)}
        >
          <option value="" disabled>
            Gebeurtenissen
          </option>
          {schedule.map((e) => (
            <option key={e.key} value={Math.ceil(e.at)}>
              Uur {fmt(e.at)} · {e.text}
            </option>
          ))}
        </select>
        <button
          aria-label="Volgende gebeurtenis"
          title="Volgende gebeurtenis"
          disabled={hour === max}
          onClick={() => seek(points.find((t) => t > hour) ?? max)}
        >
          <SkipForward size={16} />
        </button>
        <label>
          Ga naar een moment
          <select value="" onChange={(e) => seek(+e.target.value)}>
            <option value="" disabled>
              Kies een moment
            </option>
            {landmarks(home.start).map(({ at, title }) => (
              <option key={title} value={at}>
                {title} · uur {at}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={max === 168}
            disabled={scenario === "Langdurige uitval"}
            onChange={(e) => {
              extend(e.target.checked);
              if (position > 72) seek(72);
            }}
          />
          7 dagen
        </label>
      </div>
      {view === 0 && <SummaryLine s={s} />}
      {!before && (
        <>
          {hour >= 72 && (
            <>
              <Outcome s={s} />
              {max === 72 && (
                <button onClick={() => extend(true)}>Verken zeven dagen</button>
              )}
            </>
          )}
          {(hour >= 72 || s.grid) && (
            <p>
              <a href="#herstel">Wat doe je als de stroom terugkomt?</a>
            </p>
          )}
          {view !== 0 && (
            <div className="currenttime">
              <small>
                Simulatie · {s.timeText} · {fmt(s.outside)} °C buiten ·{" "}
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
                  pause();
                  pair(true);
                  adjust(configure(home, scenario));
                  edit(false);
                  compare("Voorbereid huishouden");
                }}
              >
                Vergelijk alleen de voorbereiding
              </button>
              {pairedHomes && (
                <p>
                  Voorbeeld A start zonder noodvoorraad. B heeft extra spullen
                  en afspraken. Beide volgen hetzelfde scenario · {scenario}.
                </p>
              )}
              <div className="compare">
                <section>
                  <ScenarioSelect
                    label="A · huidig"
                    value={firstScenario}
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
                      pair(false);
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
                  {...{
                    home: base,
                    scenario: firstScenario,
                    second,
                    other: otherHome,
                    hour: position,
                    max,
                  }}
                />
              </Suspense>
            </>
          ) : (
            view !== 0 && <Metrics s={s} />
          )}
          <div className="explain">
            <div>
              <h3>
                Uur {hour} · {s.timeText}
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
                {s.radioOn
                  ? "Ontvangst via radio is mogelijk."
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
  const { h, people, target } = s;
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
      <h2>Na {fmt(s.hour)} uur</h2>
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
              <td>{fmt(target * n)} l</td>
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
