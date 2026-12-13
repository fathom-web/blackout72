import { memo } from "react";
import type { State } from "../engine";
const ink = "#172e39";
export const series = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Patterns() {
  return (
    <defs>
      <pattern
        id="screenprint"
        patternUnits="userSpaceOnUse"
        width="4"
        height="4"
      >
        <circle cx="1" cy="1" r=".76" fill={ink} />
      </pattern>
      <pattern id="hatch" patternUnits="userSpaceOnUse" width="5" height="5">
        <path d="M0 5L5 0" stroke={ink} strokeWidth=".8" />
      </pattern>
      <pattern id="grill" width="6" height="6" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.7" fill="#192d31" />
      </pattern>
      <pattern id="tiles" width="48" height="44" patternUnits="userSpaceOnUse">
        <path d="M0 44V0H48" stroke="#887d63" strokeWidth="2" fill="none" />
      </pattern>
    </defs>
  );
}
function Tree({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y})scale(${k})`}>
      <path d="M-6 114L-2 36H2L5 114Z" fill="#293d3b" />
      <path
        d="M-4 60C-49 61 -57 39 -45 15Q-40 -1 -26 -4C-19 -34 18 -34 24 -14Q58 -13 52 17C78 46 37 65 15 57Z"
        fill="#384f48"
      />
      <path
        d="M-51 26Q-49 -1 -26 -4C-19 -34 18 -34 24 -14Q58 -13 52 17Q49 1 32 10Q25 32 6 27Q-7 51 -28 28Z"
        fill="#667958"
      />
      <path
        d="M-38 10Q-28 -11 -11 1Q4 -18 13 3Q36 -11 38 6"
        fill="none"
        stroke="#93a16a"
        strokeWidth="3"
        strokeDasharray="3 4"
      />
      <path
        d="M0 91L-2 19M0 58L27 27M-2 52L-24 34"
        stroke="#293d3b"
        fill="none"
        strokeWidth="4"
      />
    </g>
  );
}
const StreetLine = memo(function StreetLine({
  width,
  lit,
}: {
  width: number;
  lit: boolean;
}) {
  return (
    <>
      {series(40).map((i) => (
        <path
          key={i}
          transform={`translate(${i * 38} ${149 + ((i * 31) % 43)})`}
          d="M0 112V12H6V0H30V12H40V112"
          fill="#565d66"
        />
      ))}
      {series(Math.ceil(width / 85) + 1).map((i) => {
        const y = 188 + ((i * 13) % 31);
        return (
          <g key={i} transform={`translate(${i * 86 - 30} ${y})`}>
            <path
              d="M0 148V0H85V148"
              fill={["#9f654f", "#c48b69", "#b67553", "#c7a17c"][i % 4]}
            />
            <path d="M-4 0L7 -32H78L89 0H-4Z" fill="#324150" />
            <path
              d="M10 -23H77M4 -13H82M0 -3H84"
              stroke="#6b6b6c"
              strokeWidth="1.5"
            />
            <path d="M14 -27V-43H24V-27M36 -8V-26H59V-8" fill="#475060" />
            <path
              d="M38 -21H57V-10H38Z"
              fill={lit && i % 3 ? "#ffe09b" : "#7d9395"}
            />
            <path d="M-2 0H87M0 42H86" stroke="#ebcc9d" strokeWidth="4" />
            {series(6).map((j) => (
              <g
                key={j}
                transform={`translate(${8 + 25 * (j % 3)} ${10 + 38 * Math.floor(j / 3)})`}
              >
                <rect
                  width="17"
                  height="24"
                  fill={lit && (i + j) % 3 !== 0 ? "#ffdb8d" : "#344452"}
                />
                <path d="M0 7H17M9 0V24" stroke="#575457" strokeWidth="1.6" />
              </g>
            ))}
          </g>
        );
      })}
      <Tree x={0} y={128} k={1.6} />
      <Tree x={413} y={191} k={0.92} />
      <Tree x={width - 8} y={124} k={1.8} />
      {width > 900 && (
        <>
          <Tree x={893} y={173} />
          <Tree x={1120} y={204} k={0.78} />
        </>
      )}
    </>
  );
});
export type Frame = { s: State; phase: number; brightness: number };
export function Scenery({
  s,
  phase,
  brightness,
  width,
}: { width: number } & Frame) {
  const day = s.light,
    night = 1 - day;
  const cx = width > 800 ? width - 152 : width - 62;
  return (
    <>
      <rect width={width} height="355" fill="#263e59" />
      <g opacity={night} fill="#f3e7c9">
        {series(39).map((i) => (
          <circle
            key={i}
            cx={(i * 137) % width}
            cy={12 + ((i * 59) % 117)}
            r={i % 3 === 0 ? 1.8 : 1}
          />
        ))}
      </g>
      <path
        d={`M${cx} 29a30 30 0 1 0 33 42a32 32 0 0 1-33-42Z`}
        fill="#fff2c7"
        transform={`translate(0 ${day * 100 + 10 * Math.cos((s.clock * Math.PI) / 12)})`}
        opacity={night}
      />
      <rect
        width={width}
        height="245"
        fill="#e99d73"
        opacity={Math.max(0, 1 - Math.abs(day - 0.5) * 2)}
      />
      <g opacity={day}>
        <rect
          width={width}
          height="245"
          fill={s.h.weather === "Helder" ? "#a6ced2" : "#a1b3b9"}
        />
        <path
          d={`M0 115Q${width / 2} 138 ${width} 87V244H0Z`}
          fill="#f9d5a5"
          opacity=".66"
        />
        <circle
          cx={50 + width * 0.88 * Math.min(1, Math.max(0, s.phase))}
          cy={158 - 96 * s.sun}
          r="37"
          fill="#ffedac"
        />
      </g>
      <g fill="#f8e4c0" opacity={0.13 + 0.54 * day}>
        {series(4).map((i) => (
          <path
            key={i}
            transform={`translate(${140 + 320 * i} ${92 + ((i * 31) % 49)})`}
            d="M-58 0q1-8 22-10q19-39 51-10q23-7 33 11q44 1 50 9Z"
          />
        ))}
      </g>
      <StreetLine width={width} lit={s.grid} />
      <path
        d={`M0 96L${width} 130V330H0Z`}
        fill="#1a3448"
        opacity={0.28 * night}
      />
      <rect width={width} height="320" fill="url(#screenprint)" opacity=".15" />
      <g
        transform="translate(324 15)"
        stroke={ink}
        fill="none"
        strokeWidth="4"
        strokeLinejoin="round"
      >
        <path d="M-25 210L0 40L25 210M-9 109L16 146L-20 174L17 190M9 109L-16 146L20 174L-17 190M0 20V105M-15 58H15M-14 80H14" />
        <path d="M-14 48V67M14 48V67" stroke="#ead8b9" strokeWidth="7" />
        <circle cy={30} r="6" fill={s.network ? "#ffe4a0" : "#748189"} />
        {s.network &&
          series(s.mobile === "Mogelijk overbelast" ? 1 : 3).map((i) => (
            <path
              data-part="wave"
              key={i}
              transform={`translate(0 30) scale(${0.75 + i * 0.48})`}
              d="M-16 -14Q-31 0 -16 14 M16 -14Q31 0 16 14"
              stroke={day > 0.5 ? ink : "#ffecbd"}
              strokeLinecap="round"
              strokeWidth={4 - i * 0.6}
              opacity={0.67 + 0.33 * Math.sin(phase * Math.PI * 2 - i * 1.6)}
            />
          ))}
      </g>
      <g transform={`translate(${width > 800 ? 574 : 485} 0)`}>
        <path d="M0 0V37" stroke={ink} strokeWidth="5" />
        <path
          data-part="light"
          d="M-53 77L-161 320H147L53 77Z"
          fill="#ffe5a0"
          opacity={s.power ? 0.19 : 0}
        />
        <circle cy="75" r="18" fill={s.power ? "#fff1c5" : "#a9b5b3"} />
        <path
          d="M-55 76Q-52 39 -12 37V27H12V37Q52 39 55 76Z"
          fill="#c14f2d"
          stroke={ink}
          strokeWidth="3"
        />
        <path d="M-45 71Q-38 48 -13 45Q-25 54 -25 71" fill="#f49056" />
        <path
          d="M-54 76H54"
          stroke={s.power ? "#ffda80" : "#5f483b"}
          strokeWidth="6"
        />
      </g>
      <rect
        width={width}
        height="296"
        fill="#142d47"
        opacity={(1 - brightness) * 0.18}
      />
    </>
  );
}
