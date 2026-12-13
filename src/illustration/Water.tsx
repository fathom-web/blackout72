import { series, type Frame } from "./Backdrop";
const ink = "#192f39";
export function WaterScene({ s, phase }: Frame) {
  const f = s.h.water ? s.water / s.h.water : 0;
  const high = s.flow > 1,
    drop = s.flow === 1;
  const tank = s.h.flushLitres ? (40 * s.reservoir) / s.h.flushLitres : 0;
  const top = 149 - 126 * f;
  return (
    <g
      transform="translate(7 -214)"
      stroke={ink}
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <defs>
        <clipPath id="jug">
          <path
            d="M5 195V99L26 70H92Q101 70 101 81V195Q101 205 92 205H12Q5 205 5 195M43 85V103H89V85Z"
            clipRule="evenodd"
          />
        </clipPath>
      </defs>
      <g transform="translate(98 48)">
        <path d="M15 68Q22 110 43 114L33 156H98L89 110V70Z" fill="#d0d5be" />
        <path d="M13 68Q25 124 86 103V67Z" fill="#f3f0d7" />
        <rect x="11" y="61" width="82" height="10" rx="4" fill="#9abbb5" />
        <rect x="53" width="47" height="67" rx="6" fill="#f9f2d5" />
        <rect
          x="60"
          y="9"
          width="33"
          height="45"
          fill="#c1d3cb"
          strokeWidth="2"
        />
        <rect
          x="61"
          y={53 - tank}
          width="31"
          height={tank}
          fill="#4394ad"
          stroke="none"
          data-part="cistern"
        />
        <path d="M50 0H103V7H50Z" fill="#f9eed1" />
        <path d="M77 10V36H88" fill="none" strokeWidth="2" />
        <circle cx="87" cy="36" r="4" fill="white" strokeWidth="1.5" />
      </g>
      <path d="M53 67V37A33 33 0 0 1 119 37V47" fill="none" strokeWidth="19" />
      <path
        d="M53 67V37A33 33 0 0 1 119 37V47"
        fill="none"
        strokeWidth="13"
        stroke="#90b4b6"
      />
      <path
        d="M50 67V37A36 36 0 0 1 122 37"
        fill="none"
        strokeWidth="4"
        stroke="#eaf3d9"
      />
      <path d="M43 52H63V71H43Z M109 39H129V51H109Z" fill="#adc4b7" />
      <path d="M62 50H70L83 31" fill="none" strokeWidth="6" />
      <g stroke="none">
        {high && (
          <>
            <rect
              data-part="stream"
              x={s.flow === 3 ? 112 : 116}
              y="52"
              width={s.flow === 3 ? 14 : 6}
              height="87"
              fill="#5bbdda"
            />
            <path
              d="M119 52V139"
              stroke="#d4f7f9"
              strokeWidth="3"
              strokeDasharray="9 13"
              strokeDashoffset={-phase * 22}
            />
          </>
        )}
        {drop && (
          <path
            transform={`translate(119 ${60 + phase * 66})`}
            d="M0 -9Q12 7 0 7Q-12 7 0 -9"
            fill="#79dafa"
          />
        )}
      </g>
      <g clipPath="url(#jug)" stroke="none">
        <rect x="2" y="69" width="102" height="137" fill="#cce4dd" />
        <rect
          data-part="jug-fill"
          x="2"
          y={top + 56}
          width="104"
          height={126 * f}
          fill="#4496b4"
        />
        <rect x="8" y="79" width="8" height="120" fill="#fff" opacity=".4" />
        <path
          d={`M0 ${top + 56}q28 -5 54 0t54 0`}
          fill="none"
          stroke="#97e2e8"
          strokeWidth={f ? 4 : 0}
        />
      </g>
      <path
        d="M5 195V99L26 70H92Q101 70 101 81V195Q101 205 92 205H12Q5 205 5 195ZM43 85V103H89V85Z"
        fill="none"
      />
      <path d="M18 65L33 77L20 93L6 81Z" fill="#225675" />
      <path
        d="M29 135L77 182M29 182L77 135"
        strokeWidth="7"
        strokeLinecap="round"
        stroke="#25576c"
        opacity=".25"
      />
      {series(2).map((i) => (
        <g key={i} transform={`translate(${83 + i * 32} ${i ? 115 : 107})`}>
          <path
            d="M8 5H24V16L31 27V99Q31 102 26 102H5Q1 102 1 99V27L8 16Z"
            fill="#d5efea"
          />
          <rect
            width="25"
            x="3.5"
            y={99 - 71 * f}
            height={71 * f}
            fill="#4b9fc5"
            stroke="none"
          />
          <path d="M2 42H30V71H2Z" fill="#f6e1bb" />
          <path
            d="M16 48Q28 64 16 65Q4 64 16 48"
            stroke="none"
            fill="#2677a0"
          />
          <path d="M8 29V93" stroke="white" opacity=".45" />
          <rect x="6" width="20" height="10" rx="2" fill="#2770a0" />
        </g>
      ))}
    </g>
  );
}
