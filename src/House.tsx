import { useState } from "react";
import {
  BatteryCharging,
  Car,
  GlassWater,
  Radio,
  Refrigerator,
  Router,
  Smartphone,
  Snowflake,
  SolarPanel,
  Thermometer,
  Toilet,
  Utensils,
  Zap,
} from "lucide-react";
import { fmt, type State } from "./engine";
import { services } from "./domains";
import { Cite } from "./sources";
const objects = [
  ["Meterkast", 13, 76, 0, Zap],
  ["Koelkast", 27, 66, 5, Refrigerator],
  ["Vriezer", 27, 84, 5, Snowflake],
  ["Kraan", 42, 68, 2, GlassWater],
  ["Toilet", 23, 42, 3, Toilet],
  ["Thermostaat", 43, 40, 9, Thermometer],
  ["Telefoon", 60, 47, 11, Smartphone],
  ["Router", 74, 36, 10, Router],
  ["Voorraadkast", 56, 73, 5, Utensils],
  ["Radio", 73, 69, 8, Radio],
  ["Thuisaccu", 11, 46, 0, BatteryCharging],
  ["Zonnepanelen", 60, 16, 0, SolarPanel],
  ["Voertuig", 89, 83, 4, Car],
] as const;
export function House({ s }: { s: State }) {
  const [id, pick] = useState(0);
  const [title, , , index] = objects[id];
  const [, condition, why] = services(s)[index];
  const status = [
    condition,
    fmt(s.fridge) + " °C",
    fmt(s.freezer) + " °C",
    s.tap + " · " + fmt(s.water) + " l op voorraad",
    condition,
    condition,
    condition,
    condition,
    condition,
    condition,
    fmt(s.battery) + " kWh over",
    s.h.solar ? "Aanwezig · opbrengst niet aangenomen" : "Niet aanwezig",
    condition,
  ][id];
  return (
    <div className="split">
      <div className="house">
        <svg viewBox="0 0 600 400" aria-hidden="true">
          <defs>
            <pattern
              id="brick"
              width="24"
              height="12"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 0H24M0 6H24M6 0V6M18 6V12"
                stroke="#7996af"
                opacity=".25"
              />
            </pattern>
            <pattern
              id="panel"
              width="24"
              height="14"
              patternUnits="userSpaceOnUse"
            >
              <rect width="24" height="14" fill="#204372" stroke="#91b8d5" />
            </pattern>
            <linearGradient id="room" x2="0" y2="1">
              <stop stopColor={s.power ? "#83633f" : "#152941"} />
              <stop offset="1" stopColor={s.power ? "#423b36" : "#29445a"} />
            </linearGradient>
          </defs>
          <path fill="#213751" d="M32 374V111L241 7l215 104v263Z" />
          <path fill="url(#brick)" d="M32 374V111L241 7l215 104v263Z" />
          <path
            stroke="#819bb1"
            strokeWidth="8"
            fill="none"
            d="M24 116 241 6l226 110M184 30V12h-24v34"
          />
          <path
            fill="url(#panel)"
            stroke="#82a7c7"
            opacity={s.h.solar ? 1 : 0.4}
            d="M253 23h21l149 74H306Z"
          />
          <g stroke="#86a4be" strokeWidth="4" fill="url(#room)">
            <path d="M47 116H443V227H47Z M47 234H443V369H47Z" />
            <path d="M201 116V228m184-112v112M113 234v135M286 234v135" />
          </g>
          <g fill="#102037" stroke="#7894ac" strokeWidth="3">
            {[103, 252, 319].map((x) => (
              <path key={x} d={`M${x} 131h43v63h-43z m21 0v63m-21-32h43`} />
            ))}
          </g>
          <path
            d="M226 235V258l-15 13h30l-15-13M341 117v15l-14 14h28l-14-14"
            fill={s.power ? "#ffcd7b" : "#9daebe"}
            stroke="#a4b7c8"
          />
          <g fill="#466682" stroke="#acc1ce" strokeWidth="2">
            <rect x="131" y="249" width="60" height="115" rx="5" />
            <path d="M131 310h60M144 276v21m0 22v18M198 307h82v57h-82zm41 0v57M300 250h66v114h-66zm0 38h66m-66 37h66M385 315h58v49h-58M58 156h38v65H58Z M61 268h37v91H61Z M268 215v-28h95v28Z" />
            <path d="M462 359v-35l19-9 24-27h49l24 28 12 7v36Z" />
            <path fill="#0b1c2d" d="M494 315l15-19h17v19zm39 0v-19h17l17 19Z" />
            <circle cx="488" cy="359" r="13" />
            <circle cx="565" cy="359" r="13" />
          </g>
          <path d="M5 375h590" stroke="#94aabb" strokeWidth="5" />
        </svg>
        {objects.map(([name, x, y, , Icon], i) => (
          <button
            key={name}
            title={name}
            aria-label={name}
            aria-pressed={i === id}
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => pick(i)}
          >
            <Icon size={18} />
          </button>
        ))}
      </div>
      <article aria-live="polite">
        <small>Woning · schatting</small>
        <h3>{title}</h3>
        <b>{status}</b>
        <p>{why}</p>
        {[1, 2].includes(id) ? (
          <>
            <p>
              Geen meting. Bepaal voedselveiligheid nooit met dit model. Meet de
              temperatuur en volg het productadvies.
            </p>
            <Cite id="food" />
          </>
        ) : (
          <>
            <p>
              De werkelijke situatie hangt af van gebruik, apparatuur en lokale
              voorzieningen.
            </p>
            <Cite
              id={
                index === 8
                  ? "radio"
                  : index === 5 || index === 11
                    ? "kit"
                    : "power"
              }
            />
          </>
        )}
      </article>
    </div>
  );
}
const edges = [
  [0, 1],
  [0, 2],
  [0, 4],
  [0, 5],
  [0, 6],
  [0, 7],
  [1, 8],
  [1, 7],
  [1, 6],
  [2, 3],
  [2, 6],
  [4, 5],
  [4, 6],
];
export function Network({ s }: { s: State }) {
  const [id, pick] = useState(0);
  const nodes = services(s).slice(0, 9);
  const xy = (i: number) =>
    i === 0
      ? [50, 50]
      : [
          50 + 36 * Math.sin((i * Math.PI) / 4),
          50 - 39 * Math.cos((i * Math.PI) / 4),
        ];
  return (
    <div className="split">
      <div className="graph">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {edges.map(([a, b]) => (
            <line
              key={a + "-" + b}
              x1={xy(a)[0]}
              y1={xy(a)[1]}
              x2={xy(b)[0]}
              y2={xy(b)[1]}
              className={!s.grid && (id === a || id === b) ? "active" : ""}
            />
          ))}
        </svg>
        {nodes.map(([title], i) => (
          <button
            key={title}
            aria-pressed={i === id}
            style={{ left: xy(i)[0] + "%", top: xy(i)[1] + "%" }}
            onClick={() => pick(i)}
          >
            {title}
          </button>
        ))}
      </div>
      <article>
        <h3>{nodes[id][0]}</h3>
        <b>{nodes[id][1]}</b>
        <p>{nodes[id][2]}</p>
        <small>
          Raakvlakken ·{" "}
          {edges
            .filter((e) => e.includes(id))
            .map(([a, b]) => nodes[id === a ? b : a][0])
            .join(", ")}
        </small>
        <p>Een verbinding betekent mogelijke invloed. Uitval is niet zeker.</p>
      </article>
    </div>
  );
}
