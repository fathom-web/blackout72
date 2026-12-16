import { createRoot } from "react-dom/client";
import { lazy, Suspense, useEffect, useState } from "react";
import {
  ArrowRight,
  Menu,
  X,
  Users,
  Clock,
  Droplet,
  Utensils,
  NotebookPen,
} from "lucide-react";
import { Opening } from "./Opening";
import { Prepare, emptyBook, type Book, Summary } from "./Prepare";
import "@fontsource-variable/inter/index.css";
import "./styles.css";
import "./living.css";

import "./cinema.css";
import "./paper.css";
import "./public-information.css";
import { defaults, names, simulate, fmt, type Scenario } from "./engine";
import { Setup } from "./Setup";
import { Local } from "./Local";
const Film = lazy(() => import("./Film"));
const Guide = lazy(() => import("./Guide"));

const Simulation = lazy(() => import("./Simulation"));
const Report = lazy(() =>
  import("./Simulation").then((m) => ({ default: m.Report })),
);
import { Knowledge } from "./sources";
const routes = {
  home: "Home",
  simulatie: "Animatie · Drie dagen zonder stroom",
  "stap-voor-stap": "Drie dagen zonder stroom",
  tijdlijn: "Simulatie",
  "op-papier": "Mijn lijst voor drie dagen",
  omgeving: "Mijn omgeving",
  voorbereiding: "Jouw 72-uurscheck",
  pakket: "Mijn noodpakket",
  plan: "Mijn noodplan",
  samen: "Samen in de buurt",
  huis: "Jouw huis",
  herstel: "Als de stroom terugkomt",

  kennisbank: "Adviezen en bronnen",
  over: "Over dit project",
  instellen: "Mijn huishouden",
  rapport: "Mijn voorbereidingsrapport",
};
type Route = keyof typeof routes;
function route(hash: string) {
  if (/^simulatie\/[1-7]$/.test(hash)) return "stap-voor-stap";
  return Object.hasOwn(routes, hash) ? (hash as Route) : "home";
}
const links = [
  ["simulatie", "Ervaar"],
  ["huis", "Jouw huis"],
  ["voorbereiding", "Bereid je voor"],
  ["omgeving", "In je buurt"],
  ["over", "Over Blackout 72"],
  ["plan", "Mijn noodplan"],
] as const;
const preparePages = ["voorbereiding", "pakket", "plan", "samen"];
function initial<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem("b72:" + key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function App() {
  const [hash, show] = useState(() => location.hash.slice(1)),
    page = route(hash),
    [menu, toggle] = useState(false),
    [autoplay, setAutoplay] = useState(false);
  const [home, update] = useState(() => ({
      ...defaults,
      ...initial("home", defaults),
    })),
    [code, choose] = useState(() => initial("town", ""));
  const [scenario, change] = useState<Scenario>(() =>
      initial("scenario", names[0]),
    ),
    [hour, jump] = useState(() => initial("hour", 0));
  const [book, write] = useState<Book>(() => initial("book", emptyBook));
  const [confirmed, mark] = useState<string[]>(() => initial("fields", []));
  const [online, setOnline] = useState(navigator.onLine),
    [sync, setSync] = useState(""),
    [saved, save] = useState(true);
  useEffect(() => {
    try {
      for (const [k, v] of Object.entries({
        home,
        town: code,
        hour,
        scenario,
        book,
        fields: confirmed,
      }))
        localStorage.setItem("b72:" + k, JSON.stringify(v));
    } catch {
      save(false);
    }
  }, [home, code, scenario, hour, book, confirmed]);
  useEffect(() => {
    function navigate() {
      show(location.hash.slice(1));
      if (location.hash !== "#simulatie") setAutoplay(false);
      toggle(false);
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus({ preventScroll: true });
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
  function revise(next: typeof home) {
    if (next.baby && next.kids === 0) {
      if (home.baby) next.baby = false;
      else next.kids = 1;
    }
    mark((old) =>
      next === defaults
        ? []
        : Array.from(
            new Set([
              ...old,
              ...Object.keys(home).filter(
                (k) =>
                  home[k as keyof typeof home] !== next[k as keyof typeof home],
              ),
            ]),
          ),
    );
    update(next);
  }
  const setup = { code, choose, home, update: revise };
  const prep = { home, update: revise, book, write, confirmed, mark, code };
  const playing = page === "tijdlijn" || page === "huis";
  useEffect(() => {
    document.title =
      page === "home"
        ? "BLACKOUT 72 — Het licht gaat uit. En dan?"
        : routes[page] + " · BLACKOUT 72";
  }, [page]);
  const ready = home.kids + home.adults > 0;
  return (
    <>
      <a
        className="skip"
        href="#inhoud"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector("main")?.focus({ preventScroll: true });
        }}
      >
        Naar inhoud
      </a>
      <header>
        <div className="wrap">
          <a
            href="#home"
            className="brand"
            aria-label="Blackout 72 · Startpagina"
          >
            BLACK
            <span className="ring" />
            UT<span className="number">72</span>
          </a>
          <span className="public-label">Onafhankelijke voorlichting over stroomuitval</span>
          <nav id="hoofdmenu" aria-label="Hoofdmenu" className={menu ? "open" : ""}>
            {links.map(([k, label]) => (
              <a
                key={k}
                href={"#" + k}
                aria-current={
                  page === k || (k === "simulatie" && page === "tijdlijn")
                    ? "page"
                    : undefined
                }
                onClick={() => toggle(false)}
              >
                {k === "plan" && <NotebookPen size={18} />}
                {label}
              </a>
            ))}
          </nav>
          <button
            className="hamb"
            aria-label="Menu"
            aria-controls="hoofdmenu"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
            <span>Menu</span>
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
            <Opening start={() => setAutoplay(true)} />
          ) : page === "simulatie" ? (
            <Film home={ready ? home : defaults} autoplay={autoplay} />
          ) : page === "stap-voor-stap" || page === "op-papier" ? (
            <div className="wrap reading">
              <Guide
                paper={page === "op-papier"}
                step={Number(hash.split("/")[1] ?? 0)}
                people={
                  confirmed.some((k) => k === "adults" || k === "kids")
                    ? Math.max(1, home.adults + home.kids)
                    : 1
                }
              />
            </div>
          ) : (
            <div className={playing ? "wrap content living" : "wrap content"}>
              <div className="pageTitle">
                {!playing && <div className="eyebrow">Blackout 72</div>}
                <h1>{routes[page]}</h1>
              </div>
              {(preparePages.includes(page) || page === "herstel") && (
                <Prepare {...prep} page={page} />
              )}
              {page === "instellen" && (
                <div className="configure">
                  <div className="questions">
                    <Setup {...setup} confirmed={confirmed} />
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
                          href="#tijdlijn"
                          onClick={() => {
                            jump(0);
                            change(names[0]);
                          }}
                        >
                          Naar de tijdlijn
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
              {!ready && (playing || page === "rapport") && (
                <a href="#instellen">Voeg eerst een persoon toe.</a>
              )}
              {ready && playing && (
                <Simulation
                  key={page}
                  initialView={page === "huis" ? 1 : 0}
                  {...{ home, hour, jump, scenario, change }}
                />
              )}
              {ready && page === "rapport" && (
                <>
                  <Summary {...prep} />
                  <Report
                    s={simulate(home, scenario, hour)}
                    code={code}
                    scenario={scenario}
                  />
                </>
              )}
              {page === "kennisbank" && <Knowledge />}
              {page === "over" && (
                <>
                  <p>
                    BLACKOUT 72 is een onafhankelijk initiatief van NOVYX FORGE
                    over langdurige stroomuitval in Nederland. Het toont
                    mogelijke gevolgen en geen actuele storingen of officiële
                    waarschuwingen. Bij acute nood bel je direct 112.
                  </p>
                  <p>
                    De app bewaart je noodplan, checklist, huishouden, gemeente,
                    scenario en tijdstip in deze browser. Wis de sitegegevens op
                    een gedeeld apparaat. De postcode gaat alleen naar PDOK als
                    je op Zoeken drukt. Na de eerste volledige download kun je
                    de simulatie offline gebruiken. Externe bronnen vereisen
                    internet.
                  </p>
                  <p>
                    De beelden zijn met AI gemaakte reconstructies van een
                    fictieve buurt. De getoonde plekken zijn voorbeelden. Geen
                    overheidsdienst of veiligheidscertificaat.
                  </p>
                  <a href="#kennisbank">Methode en bronnen</a>
                  <h2>Je gegevens wissen</h2>
                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          "Alle eigen invoer, afspraken en lijsten op dit apparaat wissen?",
                        )
                      ) {
                        revise(defaults);
                        choose("");
                        change(names[0]);
                        jump(0);
                        write(emptyBook);
                        location.hash = "home";
                      }
                    }}
                  >
                    Wis mijn invoer op dit apparaat
                  </button>
                </>
              )}
            </div>
          )}
        </Suspense>
      </main>
      <footer>
        <div className="wrap">
          <small>
            Een onafhankelijk initiatief van <strong>NOVYX FORGE</strong> ·{" "}
            <a href="#kennisbank">Bronnen</a> · <a href="#over">Privacy</a> ·{" "}
            <a href="#rapport">Mijn rapport</a>
          </small>
          <small>
            {sync
              ? "Offline kopie bijgewerkt op " + sync
              : "Laad de site eerst online voor offline gebruik. Kopie nog niet bevestigd."}
          </small>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
