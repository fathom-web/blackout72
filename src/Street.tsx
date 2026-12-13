import { useState } from "react";
import {
  PanelsTopLeft,
  Power,
  Sun,
  Moon,
  CloudRain,
  Cloud,
  Sunset,
} from "lucide-react";
import { fmt, type State } from "./engine";
import { Lightscape } from "./Lightscape";
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
function Gable({ i, x, on }: { i: number; x: number; on: boolean }) {
  const top = [171, 153, 167, 159][i % 4],
    wall = ["#925949", "#95644a", "#9a7660", "#754039"][i % 4];
  return (
    <g transform={"translate(" + x + " 0)"}>
      <path d={`M0 322V${top + 46}l42-46 42 46V322Z`} fill={wall} />
      <path d={`M0 322V${top + 46}l42-46 42 46V322Z`} fill="url(#brickwork)" />
      <path
        d={`M-2 ${top + 48}l44-48 44 48M61 ${top + 19}v-13h8v23`}
        stroke="#303442"
        strokeWidth="8"
        fill="none"
      />
      <path
        d={`M-2 ${top + 51}l44-48 44 48M1 322V${top + 48}M1 259H83`}
        stroke="#d3c7b2"
        strokeWidth="3"
        fill="none"
      />
      <use
        href="#pane"
        x="33"
        y={top + 24}
        fill={on && i % 3 === 0 ? "url(#gold)" : "url(#glass)"}
      />
      {[8, 33, 58].map((a, j) => (
        <use
          key={a}
          href="#pane"
          x={a}
          y="222"
          fill={on && (j + i) % 3 ? "url(#gold)" : "url(#glass)"}
        />
      ))}
      <rect
        x="7"
        y="273"
        width="21"
        height="49"
        fill="#263641"
        stroke="#cfbda3"
        strokeWidth="3"
      />
      <path d="M12 279h11v14H12z" fill={on ? "#ffc376" : "#527790"} />
      <circle cx="23" cy="301" r="1.5" fill="#eed096" />
      <g transform="translate(36 271) scale(2.2 1.5)">
        <use
          href="#pane"
          fill={on && i % 4 !== 1 ? "url(#gold)" : "url(#glass)"}
        />
      </g>
      <path d="M34 314h44" stroke="#ead8b8" strokeWidth="3" />
    </g>
  );
}
function Block({
  x,
  y,
  n,
  title,
  on,
}: {
  x: number;
  y: number;
  n: number;
  title: string;
  on: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="173" height={322 - y} fill="#b5ac99" />
      <rect width="173" height={322 - y} fill="url(#brickwork)" />
      <path d="M-5 0H178M15 -7h42" stroke="#354254" strokeWidth="9" />
      {seq(n).map((j) => (
        <g key={j} transform={`translate(0 ${j * 40 + 7})`}>
          {seq(6).map((i) => (
            <use
              key={i}
              href="#pane"
              x={i * 27 + 10}
              y={2}
              fill={on && (j * 3 + i) % 5 < 2 ? "url(#gold)" : "url(#glass)"}
            />
          ))}
          <path d="M0 34H173" stroke="#776a60" strokeWidth="5" />
          <path d="M0 21H173M0 27H173" stroke="#354254" strokeWidth="2" />
        </g>
      ))}
      <rect y={322 - y - 65} width="173" height="65" fill="#1e3e52" />
      <text
        x="86"
        y={322 - y - 48}
        textAnchor="middle"
        fill={on ? "#ffe5ac" : "#f9f4ed"}
        fontSize="13"
        fontWeight="700"
        letterSpacing="2"
      >
        {title}
      </text>
      {seq(5).map((i) => (
        <rect
          key={i}
          x={i * 33 + 5}
          y={322 - y - 41}
          width="30"
          height="39"
          fill={on ? "url(#gold)" : "url(#glass)"}
        />
      ))}
    </g>
  );
}
export function Street({
  s,
  before,
  start,
}: {
  s: State;
  before: boolean;
  start: () => void;
}) {
  const grid = (before && s.hour === 0) || s.grid;
  const { light, phase, sun, clock, h } = s;
  const bright = light >= 0.5,
    clear = h.weather === "Helder";
  const Weather =
    h.weather === "Regen"
      ? CloudRain
      : !clear
        ? Cloud
        : light < 0.3
          ? Moon
          : sun < 0.25
            ? Sunset
            : Sun;
  const [diagram, toggleDiagram] = useState(false);
  const [focus, set] = useState(0);
  function inside() {
    if (before) return "Licht en apparaten hebben netstroom.";
    if (s.grid)
      return "Het licht brandt weer. Controleer welke apparaten weer werken. De verbinding met internet kan nog ontbreken.";
    if (s.power)
      return (
        "De thuisaccu levert nu stroom aan de aangesloten apparaten. Er is nog " +
        fmt(s.battery) +
        " kWh beschikbaar in dit voorbeeld."
      );
    if (s.hour >= 72)
      return "Het huis zit nog zonder stroom. De eerste drie dagen zijn voorbij. Welke spullen kun je delen en wie kan jou helpen?";
    if (s.hour >= 48)
      return (
        "Je hebt nog " +
        fmt(s.food) +
        " houdbare porties. Wat kun je eten als de kookplaat niet werkt? Kijk samen wat er in de kast ligt."
      );
    if (s.hour >= 24)
      return (
        "De stroom is al een dag weg. Er is nog " +
        fmt(s.water) +
        " liter flessenwater. " +
        (s.tap === "Geen toevoer"
          ? "In dit voorbeeld komt er ook geen water uit de kraan."
          : "De kraan kan nog werken.")
      );
    if (s.hour <= 1)
      return "Het licht gaat uit. De koelkast en de wifi-router krijgen geen stroom meer.";
    if (clock >= 23 || clock < 6)
      return h.torch
        ? "Het is nacht. Je hebt een zaklamp opgegeven. Weet iedereen in huis waar die ligt?"
        : "Het is nacht. Hoe vind je zonder licht de weg naar het toilet? Leg vooraf een zaklamp op een vaste plek.";
    if (clock < 12)
      return "De ochtend begint zonder stroom. Wat kun je als ontbijt klaarmaken zonder waterkoker of elektrisch fornuis?";
    if (clock >= 18)
      return h.radio
        ? "De avond valt. Je hebt een radio. Wie luistert mee naar het nieuws uit de regio?"
        : "De avond valt. Waar hoor je nieuws als je niet meer kunt bellen? Spreek af bij wie je radio kunt luisteren.";
    return h.plan
      ? "Welke afspraken hebben jullie gemaakt om elkaar te vinden zonder telefoon?"
      : "De wifi is uit. Hoe bereik je huisgenoten die van huis zijn? Bespreek een plek en tijd om elkaar te ontmoeten.";
  }
  const views = [
    ["In huis", inside()],
    [
      "Op straat",
      s.grid
        ? "Er is weer stroom. Of de tram alweer rijdt, weten we nog niet."
        : grid
          ? "De tram kan rijden en de verkeerslichten werken."
          : "In deze wijk stopt de tram. De lantaarns en verkeerslichten zijn uit. Andere vervoersvormen kunnen blijven werken.",
    ],
    [
      "In de winkel",
      grid
        ? "De winkel heeft stroom."
        : "De kassa en koeling hebben stroom nodig. Hoe lang een winkel openblijft hangt ook af van personeel en voorraad.",
    ],
    [
      "Bij de zorgpost",
      grid
        ? "Het gebouw heeft netstroom."
        : s.clinic
          ? "Een deel van het gebouw krijgt in dit voorbeeld noodstroom. Dat zegt niets over de beschikbaarheid van zorg."
          : "De veronderstelde noodstroom is niet beschikbaar. De werkelijke zorgverlening is onbekend.",
    ],
  ];

  return (
    <section
      className={"street " + (grid ? "working" : "outage")}
      aria-label="Voorbeeldwijk"
    >
      <div className="stage">
        <div className="scenePhoto">
          <Lightscape lit={grid} light={light} sun={sun} weather={h.weather} />
          <small>Beeldreconstructie · fictieve wijk</small>
        </div>
        <div className="streetcopy">
          <div className="eyebrow">
            Simulatie · Dag {1 + Math.floor(s.hour / 24)}
          </div>
          <div className="skytime">
            <Weather size={19} />
            {String(clock).padStart(2, "0")}:00 · {h.weather} · {fmt(s.outside)}{" "}
            °C
          </div>
          <div aria-live="polite">
            <h2>{views[focus][0]}</h2>
            <p>{views[focus][1]}</p>
          </div>
          {before ? (
            <button className="primary" onClick={start}>
              <Power size={18} />
              Start de stroomuitval
            </button>
          ) : (
            <strong className="net">{grid ? "Net aan" : "Net uit"}</strong>
          )}
        </div>
      </div>
      <div className="places" role="group" aria-label="Ontdek de fictieve wijk">
        {views.map(([name], i) => (
          <button
            type="button"
            key={name}
            onClick={() => set(i)}
            aria-pressed={i === focus}
          >
            {name}
          </button>
        ))}
        <button
          className="diagram"
          aria-expanded={diagram}
          onClick={() => toggleDiagram(!diagram)}
        >
          <PanelsTopLeft size={17} />
          {diagram ? "Sluit schema" : "Wijkschema"}
        </button>
      </div>
      {diagram && (
        <div
          className="panorama"
          tabIndex={0}
          role="group"
          aria-label="Schuif voor de hele straat"
        >
          <svg
            viewBox="0 0 1200 460"
            role="img"
            aria-label={`Nederlandse woonwijk om ${clock} uur. ${views.map((v) => v[1]).join(" ")}`}
          >
            <defs>
              <linearGradient id="sky" x2="0" y2="1">
                <stop
                  stopColor={
                    bright ? (clear ? "#548cb8" : "#768ca1") : "#07172e"
                  }
                />
                <stop
                  offset="1"
                  stopColor={
                    light > 0.1 && light < 0.9
                      ? "#ffae79"
                      : bright
                        ? "#ffe8be"
                        : "#395a7f"
                  }
                />
              </linearGradient>
              <radialGradient id="halo">
                <stop stopColor="#ffba52" stopOpacity=".6" />
                <stop offset="1" stopColor="#ffbd5e" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="glass" x2="1" y2="1">
                <stop stopColor="#557690" />
                <stop offset=".45" stopColor="#273f54" />
                <stop offset="1" stopColor="#122638" />
              </linearGradient>
              <linearGradient id="gold" x2=".2" y2="1">
                <stop stopColor="#ffaf47" />
                <stop offset=".55" stopColor="#fff5bf" />
                <stop offset="1" stopColor="#f49745" />
              </linearGradient>
              <pattern
                id="brickwork"
                width="14"
                height="8"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M0 0H14M0 4H14M4 0V4M11 4V8"
                  stroke="#241623"
                  opacity=".32"
                />
              </pattern>
              <pattern
                id="drizzle"
                width="34"
                height="51"
                patternUnits="userSpaceOnUse"
              >
                <path d="M5 8l-4 11m27 14-4 12" stroke="white" opacity=".33" />
              </pattern>
              <g id="pane">
                <rect width="18" height="26" stroke="#d8cbb9" strokeWidth="2" />
                <path d="M9 0V26M0 9H18" stroke="#806656" strokeWidth="1.5" />
              </g>
              <g id="tree">
                <path
                  d="M0 0v-70m0 54-22-35m22 14 19-28"
                  stroke="#473c39"
                  strokeWidth="6"
                />
                {seq(8).map((i) => (
                  <circle
                    key={i}
                    r={22 + (i % 4)}
                    cx={23 * Math.cos(i * 3)}
                    cy={-74 + 22 * Math.sin(i * 3)}
                    fill={
                      h.sunHours === 8
                        ? "#4c5654"
                        : ["#244638", "#396049", "#497156"][i % 3]
                    }
                  />
                ))}
              </g>
              <g id="car">
                <path
                  d="M0 0v-13l18-4 15-14h32l14 14 14 6V0Z"
                  stroke="#22344b"
                  strokeWidth="2"
                />
                <path
                  d="M26-17l10-11h11v11zm25 0v-11h12l11 11z"
                  fill="#192d3e"
                />
                <circle cx="19" r="8" fill="#141f2f" />
                <circle cx="75" r="8" fill="#141f2f" />
                <path d="M85-10h8" stroke="#ffd277" strokeWidth="4" />
              </g>
              <g id="bike" stroke="#142639" strokeWidth="2.6" fill="none">
                <circle r="11" />
                <circle cx="32" r="11" />
                <path d="M0 0l11-17 5 17H0M16 0l12-15H12M32 0l-7-23h6M10-18H6" />
              </g>
            </defs>
            <rect width="1200" height="460" fill="url(#sky)" />
            <g opacity={1 - light}>
              {seq(82).map((i) => (
                <circle
                  key={i}
                  cx={(i * 271) % 1200}
                  cy={8 + ((i * i) % 173)}
                  r={i % 3 === 0 ? 1 : 0.6}
                  fill="white"
                />
              ))}
            </g>
            <circle
              className="orb"
              cx={bright ? 160 + 880 * phase : 882}
              cy={bright ? 184 - 140 * sun : 72}
              r={bright ? 29 : 19}
              fill="#fff3cf"
            />
            <g
              opacity={clear ? 0.15 : 0.52}
              fill={bright ? "#e1e9ed" : "#5f7591"}
            >
              {seq(9).map((i) => (
                <path
                  key={i}
                  transform={`translate(${((i * 333 + clock * 4) % 1430) - 180} ${34 + ((i * 47) % 126)})`}
                  d="M0 0q25-9 68-7q33-19 65-6q38-3 44 5l56 8Z"
                />
              ))}
            </g>
            <g fill="#234260" opacity=".55">
              {seq(29).map((i) => (
                <rect
                  key={i}
                  x={44 * i}
                  y={120 + ((i * i * 3) % 90)}
                  width="48"
                  height="196"
                />
              ))}
              <path d="M706 240V119h6V92h7l12-81 12 81h7v27h5v121Z" />
              <circle cx="730" cy="140" r="12" fill="#e1c590" />
            </g>
            <g
              id="town"
              style={{ filter: "brightness(" + (0.49 + light * 0.51) + ")" }}
            >
              <rect y="304" width="1200" height="156" fill="#6a7377" />
              <Block
                x={-20}
                y={86}
                n={4}
                title="ZORGPOST"
                on={grid || s.clinic}
              />
              {seq(5).map((i) => (
                <Gable
                  key={i}
                  x={159 + i * 84}
                  i={i}
                  on={grid || (i === 2 && s.power)}
                />
              ))}
              <path
                fill="#24466a"
                stroke="#87a0ae"
                d="M339 189h56l-24-26h-8Z"
              />
              <Block x={584} y={210} n={1} title="MARKT" on={grid} />
              <Block x={764} y={129} n={3} title="BIBLIOTHEEK" on={grid} />
              {seq(3).map((i) => (
                <Gable key={i} x={944 + i * 84} i={i + 1} on={grid} />
              ))}
              <path d="M0 342H1200" stroke="#ab6157" strokeWidth="17" />
              <path d="M0 356H1200" stroke="#d3c6b3" strokeWidth="4" />
              <rect width="1200" height="92" y="358" fill="#37475a" />
              <path
                d="M0 383H1200"
                stroke="#ebebda"
                strokeDasharray="35 30"
                opacity=".6"
                strokeWidth="2"
              />
              <path
                d="M0 407H1200M0 427H1200"
                stroke="#949eaa"
                strokeWidth="3"
              />
              {[157, 316, 570, 941, 1192].map((x) => (
                <use key={x} href="#tree" x={x} y="335" />
              ))}
              {[52, 386, 537, 916, 1129].map((x) => (
                <use key={x} href="#bike" x={x} y="333" />
              ))}
              <use href="#car" x="140" y="369" fill="#ae6840" />
              <use href="#car" x="603" y="369" fill="#7fa3b8" />
              <use href="#car" x="1067" y="369" fill="#c6c2b9" />
            </g>
            <g opacity={grid ? 1 - 0.6 * light : 0} className="powerfade">
              {[
                21, 85, 198, 231, 283, 359, 397, 466, 630, 678, 730, 813, 851,
                900, 995, 1056, 1143,
              ].map((x) => (
                <g key={x}>
                  <ellipse cx={x} cy="301" rx="40" ry="56" fill="url(#halo)" />
                </g>
              ))}
            </g>
            {!grid && s.clinic && (
              <g>
                <circle cx="76" cy="291" r="75" fill="url(#halo)" />
                <path
                  d="M62 288h29M76 274v28"
                  stroke="#fff1ce"
                  strokeWidth="6"
                />
              </g>
            )}
            {!grid && s.power && (
              <circle cx="372" cy="292" r="62" fill="url(#halo)" />
            )}
            <g stroke="#162636" strokeWidth="4">
              {[126, 268, 521, 755, 1006, 1160].map((x) => (
                <g key={x}>
                  <path d={`M${x} 349v-100q0-12 15-12h13`} fill="none" />
                  <rect x={x + 16} y="236" width="23" height="5" />
                  <g stroke="none" className="powerfade" opacity={grid ? 1 : 0}>
                    <circle cx={x + 27} cy="242" r="53" fill="url(#halo)" />
                    <path d={`M${x + 17} 241h22`} stroke="#fff1bd" />
                    <ellipse
                      cx={x + 28}
                      cy="345"
                      rx="61"
                      ry="15"
                      fill="url(#halo)"
                    />
                  </g>
                </g>
              ))}
            </g>
            <path
              d="M0 295Q210 313 460 293T920 295T1330 285"
              fill="none"
              stroke="#122435"
              strokeWidth="2"
            />
            <g
              className={grid ? "tram" : "tram paused"}
              style={{
                transform:
                  "translateX(" +
                  (grid ? 680 + Math.sin(clock) * 136 : 680) +
                  "px)",
              }}
            >
              <path
                d="M110 343l21-22-21-26h31"
                fill="none"
                stroke="#243143"
                strokeWidth="4"
              />
              <rect
                y="340"
                width="274"
                height="72"
                rx="14"
                fill={grid ? "#d7e3eb" : "#707e8c"}
              />
              <rect y="388" width="274" height="14" fill="#275283" />
              {seq(8).map((i) => (
                <rect
                  key={i}
                  x={6 + i * 33}
                  y="350"
                  width="29"
                  height={i % 3 === 1 ? 52 : 33}
                  rx="3"
                  fill={grid ? "url(#gold)" : "#122636"}
                />
              ))}
              <path
                d="M17 414h242"
                stroke="#152336"
                strokeWidth="9"
                strokeDasharray="32 24"
              />
            </g>
            <path d="M454 370v-77" stroke="#112132" strokeWidth="6" />
            <rect
              x="443"
              y="251"
              width="22"
              height="57"
              rx="5"
              fill="#101c29"
            />
            {[260, 278, 296].map((y, i) => (
              <circle
                key={y}
                cx="454"
                cy={y}
                r="6"
                fill={grid && i === 2 ? "#79f8ba" : "#324150"}
              />
            ))}
            <path d="M0 450H1200" stroke="#081524" strokeWidth="22" />
            {h.weather === "Regen" && (
              <rect width="1200" height="460" fill="url(#drizzle)" />
            )}
          </svg>
        </div>
      )}
    </section>
  );
}
