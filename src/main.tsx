import { createRoot } from "react-dom/client";
import { lazy, Suspense, useEffect, useState } from "react";
import {
  BookOpen,
  SquareActivity,
  PanelLeft,
  Info,
  ArrowRight,
  MapPin,
  ClipboardCheck,
  Menu,
  X,
  Power,
  Play,
  Users,
  Clock,
  Droplet,
  Utensils,
  ChevronRight,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "./styles.css";
import "./living.css";
import "@fontsource/anton/latin.css";
import { Lightscape } from "./Lightscape";
import "./cinema.css";
import { defaults, names, simulate, fmt, type Scenario } from "./engine";
import { Setup } from "./Setup";
import { Local } from "./Local";
const Simulation = lazy(() => import("./Simulation"));
const Report = lazy(() =>
  import("./Simulation").then((m) => ({ default: m.Report })),
);
import { Knowledge, Cite } from "./sources";
const routes = {
  home: "Home",
  simulatie: "Simulatie",
  omgeving: "Mijn omgeving",
  voorbereiding: "Voorbereiding",
  kennisbank: "Kennisbank",
  over: "Over dit project",
  instellen: "Mijn huishouden",
  rapport: "Mijn voorbereidingsrapport",
};
type Route = keyof typeof routes;
function route() {
  const hash = location.hash.slice(1);
  return Object.hasOwn(routes, hash) ? (hash as Route) : "home";
}
const icons = [
  PanelLeft,
  SquareActivity,
  MapPin,
  ClipboardCheck,
  BookOpen,
  Info,
];
const phases = [
  [0, "De stroom valt uit", "Wat werkt er nog in huis?"],
  [12, "Contact houden", "Hoe blijf je bereikbaar?"],
  [24, "Water en eten", "Hoe lang gaat je voorraad mee?"],
  [72, "Drie dagen verder", "Wat heeft je huishouden nodig?"],
] as const;
function Intro({ jump }: { jump: (n: number) => void }) {
  const [lit, light] = useState(true);
  const [starting, start] = useState(false);
  useEffect(() => {
    if (!starting) return;
    const timer = setTimeout(
      () => {
        location.hash = "instellen";
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1050,
    );
    return () => clearTimeout(timer);
  }, [starting]);
  return (
    <>
      <section className="hero">
        <Lightscape lit={lit} />
        <div className="wrap">
          <div className="intro">
            <div className="eyebrow">Interactieve simulatie</div>
            <h1>
              72 uur.
              <br />
              <span>Geen stroom.</span>
            </h1>
            <p>Wat betekent dat voor jou?</p>
            <div className="actions">
              <button
                className="primary start"
                disabled={starting}
                onClick={() => {
                  light(false);
                  jump(0);
                  start(true);
                }}
              >
                <Play fill="currentColor" size={18} />
                {starting ? "De stroom valt uit…" : "Start de simulatie"}
              </button>
              <a className="locate" href="#omgeving">
                <MapPin size={20} />
                Bekijk mijn omgeving
              </a>
            </div>
            <a className="prepare" href="#voorbereiding">
              <ClipboardCheck size={18} />
              Controleer mijn voorbereiding <ArrowRight size={16} />
            </a>
          </div>
          <button
            className="switch"
            role="switch"
            aria-checked={lit}
            aria-label="Stroom in de straat"
            onClick={() => light(!lit)}
          >
            <Power size={17} />
            Stroom {lit ? "aan" : "uit"}
            <i />
          </button>
        </div>
      </section>
      <section className="phases">
        <div className="wrap">
          <div className="phasebar">
            <h2>De eerste 72 uur</h2>
            <a href="#simulatie">
              Verken de tijdlijn <ArrowRight size={17} />
            </a>
          </div>
          <div className="four">
            {phases.map(([hour, title, text]) => (
              <a key={hour} href="#simulatie" onClick={() => jump(hour)}>
                <div className="still" />
                <b>{String(hour).padStart(2, "0")} uur</b>
                <strong>{title}</strong>
                <small>{text}</small>
                <ChevronRight size={20} />
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap explanation">
        <h2>Wat gebeurt er als Nederland 72 uur zonder stroom zit?</h2>
        <p>
          Bekijk hoe een stroomuitval kan doorwerken in je woning, je buurt en
          je dagelijkse keuzes. De 72 uur zijn een periode om je op voor te
          bereiden. Hoe lang een echte storing duurt en wanneer de stroom
          terugkomt, is onbekend.
        </p>
        <a href="#kennisbank">Bekijk de methode en bronnen →</a>
        <p>
          <Cite id="rijk" />
        </p>
      </section>
    </>
  );
}
function initial<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem("b72:" + key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function App() {
  const [page, show] = useState(route),
    [menu, toggle] = useState(false);
  const [home, update] = useState(() => ({
      ...defaults,
      ...initial("home", defaults),
    })),
    [code, choose] = useState(() => initial("town", ""));
  const [scenario, change] = useState<Scenario>(() =>
      initial("scenario", names[0]),
    ),
    [hour, jump] = useState(() => initial("hour", 0));
  const [online, setOnline] = useState(navigator.onLine),
    [sync, setSync] = useState(""),
    [saved, save] = useState(true);
  useEffect(() => {
    try {
      for (const [k, v] of Object.entries({ home, town: code, hour, scenario }))
        localStorage.setItem("b72:" + k, JSON.stringify(v));
    } catch {
      save(false);
    }
  }, [home, code, scenario, hour]);
  useEffect(() => {
    function navigate() {
      show(route());
      toggle(false);
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus();
    }
    function network() {
      setOnline(navigator.onLine);
    }
    window.addEventListener("hashchange", navigate);
    window.addEventListener("online", network);
    window.addEventListener("offline", network);
    if (import.meta.env.PROD && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("./sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => caches.match("./sync"))
        .then((r) => r?.text())
        .then((d) => d && setSync(d))
        .catch(() => setSync(""));
  }, []);
  const setup = { code, choose, home, update };
  const ready = home.kids + home.adults > 0;
  return (
    <>
      <a
        className="skip"
        href="#inhoud"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector("main")?.focus();
        }}
      >
        Naar inhoud
      </a>
      <header>
        <div className="wrap">
          <a href="#home" className="brand">
            <img src="./icon.svg" width="32" alt="" />
            BLACKOUT<span>72</span>
          </a>
          <nav className={menu ? "open" : ""}>
            {(Object.keys(routes) as Route[]).slice(0, 6).map((k, i) => {
              const Icon = icons[i];
              return (
                <a
                  key={k}
                  href={"#" + k}
                  aria-current={
                    page === k || (k === "simulatie" && page === "instellen")
                      ? "page"
                      : undefined
                  }
                  onClick={() => toggle(false)}
                >
                  <Icon size={20} />
                  {routes[k]}
                </a>
              );
            })}
          </nav>
          <button
            className="hamb"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {!online && (
        <div role="status">
          Offline · opgeslagen informatie kan verouderd zijn. Gebruik de
          gemeentelijst.
        </div>
      )}
      {!saved && (
        <div role="status">
          Opslag niet beschikbaar. Invoer blijft alleen tijdens dit bezoek
          bewaard.
        </div>
      )}
      <main id="inhoud" tabIndex={-1}>
        <Suspense fallback="Laden…">
          {page === "home" ? (
            <Intro jump={jump} />
          ) : (
            <div
              className={
                page === "simulatie" ? "wrap content living" : "wrap content"
              }
            >
              <div className="pageTitle">
                {page !== "simulatie" && (
                  <div className="eyebrow">
                    Blackout 72 · educatieve simulatie
                  </div>
                )}
                <h1>{routes[page]}</h1>
              </div>
              {(page === "instellen" || page === "voorbereiding") && (
                <div className="configure">
                  <div className="questions">
                    <Setup {...setup} />
                  </div>
                  <aside className="selection">
                    <img alt="" src="./woning.webp" width="430" />
                    <div className="totals">
                      <h2>Jouw instellingen</h2>
                      <div>
                        <Users />
                        Personen<strong>{home.adults + home.kids}</strong>
                      </div>
                      <div>
                        <Clock />
                        Starttijd
                        <strong>
                          {String(home.start).padStart(2, "0")}:00
                        </strong>
                      </div>
                      <div>
                        <Droplet />
                        Flessenwater<strong>{fmt(home.water)} l</strong>
                      </div>
                      <div>
                        <Utensils />
                        Maaltijdporties<strong>{home.food}</strong>
                      </div>
                      {ready ? (
                        <a
                          className="primary"
                          href={
                            page === "instellen" ? "#simulatie" : "#rapport"
                          }
                          onClick={() => {
                            jump(page === "instellen" ? 0 : 72);
                            change(names[0]);
                          }}
                        >
                          {page === "instellen"
                            ? "Naar de tijdlijn"
                            : "Bekijk mijn rapport"}
                          <ArrowRight />
                        </a>
                      ) : (
                        <p>Voer minimaal één persoon in.</p>
                      )}
                    </div>
                  </aside>
                </div>
              )}
              {page === "omgeving" && (
                <>
                  <Local {...setup} />
                  <a href="#instellen" className="primary">
                    Mijn huishouden <ArrowRight />
                  </a>
                </>
              )}
              {!ready && ["simulatie", "rapport"].includes(page) && (
                <a href="#instellen">Voeg eerst een persoon toe.</a>
              )}
              {ready && page === "simulatie" && (
                <Simulation {...{ home, hour, jump, scenario, change }} />
              )}
              {ready && page === "rapport" && (
                <Report
                  s={simulate(home, scenario, hour)}
                  code={code}
                  scenario={scenario}
                />
              )}
              {page === "kennisbank" && <Knowledge />}
              {page === "over" && (
                <>
                  <p>
                    BLACKOUT 72 is een onafhankelijk educatief project over
                    langdurige stroomuitval in Nederland. Het toont mogelijke
                    gevolgen en geen actuele storingen of officiële
                    waarschuwingen. Bij acute nood bel je direct 112.
                  </p>
                  <p>
                    De app bewaart je voorbeeldhuishouden, gemeente, scenario en
                    tijdstip in deze browser. Wis de sitegegevens op een gedeeld
                    apparaat. De postcode gaat alleen naar PDOK als je op Zoeken
                    drukt. Na de eerste volledige download kun je de simulatie
                    offline gebruiken. Externe bronnen vereisen internet.
                  </p>
                  <a href="#kennisbank">Methode en bronnen →</a>
                </>
              )}
            </div>
          )}
        </Suspense>
      </main>
      <footer>
        <div className="wrap">
          <small>
            BLACKOUT 72 · Onafhankelijke simulatie · Geen actuele noodinformatie
          </small>
          <small>
            {sync
              ? "Offline kopie bijgewerkt op " + sync
              : "Offline kopie niet bevestigd"}
          </small>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
