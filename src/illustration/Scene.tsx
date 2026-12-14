import { fmt, type State } from "../engine";
import { Scenery, Patterns, type Frame } from "./Backdrop";
import { PhoneAndBank, Receiver, Market, Cold, Heating } from "./Devices";
import { WaterScene } from "./Water";
import { useMedia } from "../usePlayback";

const groups = [PhoneAndBank, Receiver, WaterScene, Cold, Market, Heating];

function Face({ s }: { s: State }) {
  const ink = s.light > 0.4 ? "#192d37" : "#fff7dd";
  return (
    <g transform="translate(49 47)" fill={ink}>
      <circle r="26" fill="#faf2d8" stroke="#1c3439" strokeWidth="3" />
      <path
        d="M0 -23V-19M0 23V19M-23 0H-19M23 0H19"
        stroke="#32424b"
        strokeWidth="2"
      />
      <g stroke="#25383f" strokeLinecap="round">
        <path
          d="M0 0V-12"
          transform={`rotate(${s.clock * 30})`}
          strokeWidth="4"
        />
        <path
          d="M0 0V-19"
          transform={`rotate(${s.clock * 360})`}
          strokeWidth="2.5"
        />
      </g>
      <circle r="3" fill="#a43e21" />
      <text
        x="39"
        y="0"
        fontSize="30"
        fontWeight="680"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {s.timeText}
      </text>
      <text x="40" y="22" fontWeight="550" fontSize="16">
        {s.light === 1 ? "Daglicht" : s.light === 0 ? "Nacht" : "Schemer"} ·{" "}
        {Math.round(s.outside)} °C
      </text>
    </g>
  );
}

function Strip({
  frame,
  from,
  count,
  move,
  simple,
  topic,
}: {
  simple?: boolean;
  topic: number | null;
  frame: Frame;
  from: number;
  count: number;
  move: (i: number) => void;
}) {
  const { s, brightness } = frame,
    { h } = s;
  const width = count * 220,
    y = from ? 265 : 320;
  const labels = simple
    ? [
        ["Telefoon", h.noMobile ? "Geen toestel" : s.percent + "%"],
        [
          "Netwerk",
          !s.network
            ? "Geen bereik"
            : s.mobile === "Mogelijk overbelast"
              ? "Drukte"
              : "Bereik",
        ],
        ["Water", fmt(s.water) + " liter"],
        ["Koelkast", Math.round(s.fridge) + " °C"],
        ["Eten", fmt(s.food) + (s.food === 1 ? " portie" : " porties")],
        ["In huis", Math.round(s.room) + " °C"],
      ]
    : [
        [
          "Telefoon",
          h.noMobile ? "Geen toestel" : s.percent + "%",
          h.noMobile
            ? "Niet in gebruik"
            : s.bankLinked
              ? (s.charging ? "Laadt" : "Vol") + " · " + fmt(s.bank) + " Wh"
              : s.supply,
        ],
        [
          "Verbinding",
          s.network
            ? s.mobile === "Mogelijk overbelast"
              ? "Druk op 5G"
              : s.mobile === "Bereik hersteld"
                ? "Weer bereik"
                : "Bereik"
            : "Geen bereik",
          (s.power
            ? s.fixedOnline
              ? "Wifi aan"
              : "Alleen wifi"
            : "Wifi uit") + (s.radioOn ? " · Radio" : ""),
        ],
        [
          "Flessenwater",
          fmt(s.water) + " liter",
          s.flow === 3
            ? "Kraan loopt"
            : s.flow === 2
              ? "Minder druk"
              : s.flow
                ? "Druppels"
                : "Kraan droog",
        ],
        [
          "Koeling",
          Math.round(s.fridge) + " °C",
          "Vriezer " + Math.round(s.freezer) + " °C",
        ],
        [
          "Voorraad",
          fmt(s.food) + (s.food === 1 ? " portie" : " porties"),
          s.payment,
        ],
        [
          "In huis",
          Math.round(s.room) + " °C",
          s.heating ? "Warmte aan" : "Warmte uit",
        ],
      ];
  return (
    <div className="still-life">
      <svg viewBox={`0 0 ${width} ${y + 28}`} aria-hidden="true">
        {from ? (
          <>
            <rect
              width={width}
              height={y}
              fill={s.power ? "#e0c596" : "#617575"}
            />
            <rect width={width} height={y} fill="url(#tiles)" opacity=".55" />
          </>
        ) : (
          <>
            <Patterns />
            <Scenery {...frame} width={width} />
            <Face s={s} />
          </>
        )}
        <path d={`M0 ${y - 40}H${width}V${y + 28}H0Z`} fill="#d5aa74" />
        <rect
          y={y - 40}
          width={width}
          height="65"
          fill="url(#hatch)"
          opacity=".2"
        />
        <rect y={y + 14} width={width} height="14" fill="#a66946" />
        <rect y={y + 14} width={width} height="4" fill="#f3ce96" />
        {groups.slice(from, from + count).map((ObjectArt, i) => (
          <g key={i} transform={`translate(${i * 220} ${y})`}>
            <ellipse
              cx="113"
              cy="-6"
              rx="103"
              ry="15"
              fill="#432718"
              opacity=".34"
            />
            <ObjectArt {...frame} />
          </g>
        ))}
        <rect
          width={width}
          height={y + 28}
          fill="#16293c"
          opacity={0.15 * (1 - brightness) * (1 - s.light)}
        />
      </svg>
      <div className="readouts">
        {labels.slice(from, from + count).map(([name, value, detail], i) => (
          <button
            key={name}
            style={{ "--group": i } as React.CSSProperties}
            aria-pressed={topic === i + from}
            onClick={() => move(from + i)}
          >
            <span>{name}</span>
            <strong>{value}</strong>
            {detail && <span>{detail}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Scene({
  s,
  reduced,
  simple,
  focus,
  topic,
}: {
  simple?: boolean;
  topic: number | null;
  s: State;
  reduced: boolean;
  focus: (i: number) => void;
}) {
  const compact = useMedia("(max-width: 930px)");
  const brightness = s.power
    ? 1
    : reduced
      ? 0
      : Math.max(0, 1 - (s.hour - s.runtime) * 3);
  const frame = { s, brightness, phase: reduced ? 0.5 : (s.hour * 1.35) % 1 };
  return (
    <div className="spread" aria-label="De situatie thuis" role="group">
      <Strip
        frame={frame}
        simple={simple}
        from={0}
        count={compact ? 3 : 6}
        move={focus}
        topic={topic}
      />
      {compact && (
        <Strip
          frame={frame}
          simple={simple}
          from={3}
          count={3}
          move={focus}
          topic={topic}
        />
      )}
    </div>
  );
}
