import { series, type Frame } from "./Backdrop";
const ink = "#142e34",
  ivory = "#fff2cf",
  jade = "#86d4bc",
  amber = "#ffb951";
export function PhoneAndBank({ s, phase }: Frame) {
  const bars = !s.network ? 0 : s.mobile === "Mogelijk overbelast" ? 2 : 4;
  return (
    <g transform="translate(21 -220)" opacity={s.h.noMobile ? 0.45 : 1}>
      <rect
        x="4"
        y="2"
        width="106"
        height="210"
        rx="17"
        fill="#192a36"
        stroke={ink}
        strokeWidth="4"
      />
      <rect
        width="105"
        height="210"
        rx="16"
        stroke="#90a29e"
        strokeWidth="2"
        fill={ink}
      />
      <path d="M-2 42v19m0 6v16M109 65v29" stroke={ink} strokeWidth="5" />
      <rect
        x="7"
        y="7"
        width="91"
        height="196"
        rx="11"
        fill={s.phone ? "#dceae0" : "#1c3038"}
      />
      {s.phone > 0 ? (
        <g fill={ink}>
          <rect x="39" y="9" width="28" height="7" rx="4" />
          {series(4).map((i) => (
            <rect
              key={i}
              x={14 + 5 * i}
              y={31 - 3 * i}
              width="3.6"
              height={4 + 3 * i}
              fill={bars > i ? ink : "#acbdb9"}
            />
          ))}
          {!s.network ? (
            <path d="M14 20L34 36" stroke={ink} strokeWidth="2" />
          ) : (
            <text x="35" y="35" fontSize="11" fontWeight="700">
              5G
            </text>
          )}
          {s.power && (
            <path
              d="M73 26Q81 19 90 26M76 30Q81 25 87 30M80 34H83"
              stroke={ink}
              strokeWidth="2.6"
              fill="none"
            />
          )}
          <rect x="39" y="53" width="27" height="6" rx="2" />
          <rect
            x="27"
            y="59"
            width="51"
            height="75"
            rx="8"
            fill="none"
            stroke={ink}
            strokeWidth="4"
          />
          <rect
            data-part="phone-fill"
            x="32"
            y={129 - s.phone * 0.65}
            width="41"
            height={s.phone * 0.65}
            fill={s.phone <= 20 ? "#ce5629" : "#378573"}
            rx="3"
          />
          {s.charging && (
            <path
              d="M55 71L39 99H51L48 119L68 90H55Z"
              fill="#fff5c3"
              stroke={ink}
              strokeWidth="2"
            />
          )}
          <text
            x="53"
            y="165"
            fontWeight="790"
            fontSize="26"
            textAnchor="middle"
          >
            {s.percent}%
          </text>
          <path
            d="M34 195H72"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <path d="M14 12H91L14 150Z" fill="#fff" opacity=".045" />
      )}
      <g transform="translate(124 12)" stroke={ink} strokeWidth="3">
        <rect width="51" height="51" fill="#d2dac7" rx="8" />
        <circle cx="25" cy="25" r="18" fill={s.power ? ivory : "#91a3a2"} />
        <path d="M18 22v7m14 -7v7" strokeWidth="5" />
        <path d="M21 7h8M21 43h8" stroke={s.power ? amber : ink} />
      </g>
      <g transform="translate(123 96)">
        <rect
          width="53"
          height="113"
          rx="8"
          fill="#b66834"
          stroke={ink}
          strokeWidth="3"
        />
        <rect
          width="46"
          height="112"
          rx="7"
          fill="#efa647"
          stroke={ink}
          strokeWidth="2.5"
        />
        <path d="M13 21h20" stroke={ink} strokeWidth="6" />
        <path d="M25 35L13 57H23L21 69L35 47H25Z" fill={ink} />
        <rect x="7" y="81" width="32" height="11" rx="2" fill={ink} />
        <rect
          x="9"
          y="83"
          width={28 * (s.h.bank ? s.bank / s.h.bank : 0)}
          height="7"
          rx="1"
          fill={ivory}
          data-part="bank-fill"
        />
      </g>
      {s.bankLinked && (
        <g fill="none">
          <path
            d="M52 210V217C52 238 194 234 194 201V92C194 66 146 66 146 96"
            stroke={ink}
            strokeWidth="6"
          />
          <path
            d="M52 210V217C52 238 194 234 194 201V92C194 66 146 66 146 96"
            stroke={amber}
            strokeWidth="2"
            strokeDasharray="6 14"
            strokeDashoffset={phase * 20}
          />
        </g>
      )}
    </g>
  );
}
export function Receiver({ s, phase }: Frame) {
  return (
    <g transform="translate(16 -10)" stroke={ink} strokeWidth="3">
      <g>
        <path d="M41 -91L2 -205" strokeWidth="5" />
        <path d="M39 -95L2 -205" stroke="#d7ddc7" strokeWidth="2" />
        <circle cx="2" cy="-205" r="4" fill="#e1c397" />
        <path
          d="M29 -97V-116Q29 -129 43 -129H124Q138 -129 138 -116V-97"
          fill="none"
          strokeWidth="8"
        />
        <rect x="4" y="-104" width="174" height="104" rx="12" fill="#8b452d" />
        <rect
          y="-104"
          width="170"
          height="104"
          rx="12"
          fill={s.h.radio ? "#dc6639" : "#aa9c83"}
        />
        <rect
          x="11"
          y="-93"
          width="147"
          height="81"
          rx="6"
          fill={s.h.radio ? "#ebcf94" : "#cec3a5"}
        />
        <rect
          x="19"
          y="-85"
          width="92"
          height="65"
          rx="5"
          fill="url(#grill)"
          stroke="none"
        />
        <rect
          x="114"
          y="-84"
          width="36"
          height="27"
          rx="4"
          fill={s.radioOn ? amber : "#415255"}
        />
        <path
          d="M119 -72H145"
          strokeWidth="8"
          strokeDasharray="1 3"
          stroke={s.radioOn ? ink : "#a0a298"}
        />
        {!s.h.radio && (
          <path
            d="M118 -80L146 -61M146 -80L118 -61"
            stroke={ivory}
            strokeWidth="3"
          />
        )}
        <path d="M131 -80V-62" stroke="#fff1cd" strokeWidth="2" />
        <circle cx="132" cy="-34" r="14" fill="#40525a" />
        <path d="M132 -34l7 -8" stroke="#faf2d1" />
        {s.radioOn &&
          series(3).map((i) => (
            <path
              key={i}
              transform={`translate(166 -123)scale(${1 + i * 0.36})`}
              d="M0 -12Q11 -5 5 6"
              fill="none"
              stroke={ivory}
              strokeWidth="2"
              opacity={0.75 + 0.25 * Math.sin(phase * 6.28 - i)}
            />
          ))}
      </g>
      <g transform="translate(61 12)">
        <path
          d="M8 -24L3 -103M121 -24L126 -91"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path d="M5 -32L12 -46H117L126 -32Z" fill="#c2c7af" />
        <rect y="-33" width="130" height="32" rx="7" fill="#faf0d2" />
        <rect x="12" y="-23" width="61" height="10" rx="4" fill={ink} />
        {series(5).map((i) => (
          <circle
            key={i}
            cx={20 + i * 11}
            cy="-18"
            r="2.8"
            stroke="none"
            fill={s.power && (i < 4 || s.fixedOnline) ? jade : "#4a6261"}
          />
        ))}
        <path
          d="M91 -16h25"
          strokeDasharray="3 4"
          strokeWidth="9"
          stroke="#6b8277"
        />
      </g>
    </g>
  );
}
export function Heating({ s, phase }: Frame) {
  const f = Math.max(0.02, Math.min(1, (s.room + 10) / 50));
  return (
    <g transform="translate(8 -6)" stroke={ink} strokeWidth="3">
      <path
        d="M30 8V-21M113 8V-21M16 -80H4V-70M131 -31H145V7"
        fill="none"
        strokeWidth="8"
      />
      <rect x="16" y="-104" width="118" height="91" rx="8" fill="#97886c" />
      {series(7).map((i) => (
        <g key={i} transform={`translate(${14 + i * 17} -111)`}>
          <rect
            width="16"
            height="106"
            rx="6"
            fill={s.heating ? "#e69557" : "#98aca7"}
          />
          <rect
            x="2"
            y="3"
            width="9"
            height="95"
            rx="4"
            fill={s.heating ? "#ffd99c" : "#e6e3ca"}
            stroke="none"
          />
        </g>
      ))}
      {s.heating &&
        series(3).map((i) => (
          <path
            key={i}
            transform={`translate(${32 + i * 40} ${-117 - ((phase * 13 + i * 5) % 13)})`}
            d="M0 0q8 -11 0 -19t0 -20"
            strokeLinecap="round"
            stroke="#ffe0a2"
            strokeWidth="5"
            fill="none"
          />
        ))}
      <rect x="148" y="-215" width="45" height="214" rx="22" fill="#faf2ce" />
      <path
        d="M172 -25V-191"
        stroke="#c7c7aa"
        strokeWidth="12"
        strokeLinecap="round"
      />
      {series(11).map((i) => (
        <path
          key={i}
          d={`M152 ${-40 - i * 15}h${i % 2 ? 7 : 11}`}
          strokeWidth="2"
        />
      ))}
      <path
        data-part="mercury"
        d={`M172 -25V${-32 - 158 * f}`}
        stroke={s.room < 16 ? "#33829b" : "#c75d32"}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle
        cx="172"
        cy="-25"
        r="12"
        fill={s.room < 16 ? "#33829b" : "#c75d32"}
        stroke="none"
      />
      <g transform="translate(9 -10)">
        {s.h.torch && !s.power && (
          <path
            d="M10 0L-76 -34V12L10 6Z"
            fill="#ffe591"
            opacity=".5"
            stroke="none"
          />
        )}
        <rect
          x="14"
          y="-11"
          width="87"
          height="21"
          rx="5"
          fill={s.h.torch ? amber : "#7d8981"}
        />
        <path
          d="M4 -18H20L36 -10V10L20 16H4Z"
          fill={s.h.torch ? amber : "#7d8981"}
        />
        <path
          d="M3 -15V14"
          stroke={s.h.torch && !s.power ? ivory : ink}
          strokeWidth="6"
        />
        <path d="M48 -13H62M82 -9V9M89 -9V9" />
        {s.h.cells &&
          [104, 120].map((x) => (
            <g key={x} transform={`translate(${x} -25)`}>
              <rect width="13" height="32" rx="3" fill="#475860" />
              <path d="M1 7H12" stroke={amber} strokeWidth="8" />
            </g>
          ))}
      </g>
    </g>
  );
}
export function Market({ s }: Frame) {
  const portion = Math.max(1, Math.ceil(s.h.food / 12));
  return (
    <g transform="translate(5 -4)" stroke={ink} strokeWidth="3">
      <rect x="5" y="-219" width="191" height="202" fill="#914c33" />
      <rect x="12" y="-209" width="173" height="185" fill="#664733" />
      <path
        d="M10 -205H183V-184H10ZM10 -148H183V-131H10ZM10 -86H183V-70H10Z"
        fill="#553b2f"
        stroke="none"
      />
      {[-222, -162, -102, -42].map((y) => (
        <g key={y}>
          <rect x="0" y={y} width="194" height="11" rx="2" fill="#db9956" />
          <path d={`M4 ${y + 3}H191`} stroke="#fdd69b" strokeWidth="2" />
        </g>
      ))}
      {series(12).map((i) => {
        const fraction = Math.min(1, Math.max(0, s.food / portion - i));
        const soup = i % 3 === 0,
          tin = i % 3 === 1;
        const color = ["#da5a31", "#839359", "#e9ac52", "#74aa9e"][
          Math.floor(i * 1.35) % 4
        ];
        return (
          <g
            key={i}
            data-portion={i}
            transform={`translate(${18 + (i % 4) * 42} ${-42 - Math.floor(i / 4) * 60})`}
            opacity={fraction}
            strokeWidth="2.3"
          >
            {soup ? (
              <>
                <rect width="33" height="40" y="-40" rx="7" fill="#d28746" />
                <rect
                  x="3"
                  y="-45"
                  width="27"
                  height="7"
                  rx="2"
                  fill="#c9d0ad"
                />
                <path d="M7 -34V-9" stroke="#fff3cd" strokeWidth="3" />
              </>
            ) : tin ? (
              <>
                <rect width="33" height="37" y="-37" rx="3" fill={color} />
                <rect y="-38" width="33" height="6" rx="2" fill="#e2dfb6" />
                <rect width="33" height="4" y="-5" fill="#c5c6a9" />
              </>
            ) : (
              <>
                <path d="M0 0V-39L4 -48H28L33 -40V0Z" fill={color} />
                <path d="M0 -39H33L28 -48H4Z" fill="#e9ddab" />
                <path d="M26 -39V0" stroke="#000" opacity=".22" />
              </>
            )}
            <rect
              x="3"
              y="-28"
              width="26"
              height="17"
              fill={ivory}
              stroke="none"
              rx="4"
            />
            <circle
              cx="16"
              cy="-20"
              r="6"
              stroke="none"
              fill={soup ? "#b9422c" : color}
            />
          </g>
        );
      })}
      <g transform="translate(3 5)">
        <path d="M0 -12L12 -38H126L139 -12V-1H0Z" fill="#435b60" />
        <ellipse
          cx="70"
          cy="-24"
          rx="36"
          ry="9"
          fill="#283f43"
          stroke={s.power && s.h.cook === "Elektrisch" ? amber : ink}
        />
        <path d="M0 -11H139" />
        <circle
          cx="117"
          cy="-6"
          r="2"
          stroke="none"
          fill={s.power ? jade : "#aaa"}
        />
      </g>
      <g transform="translate(131 4)rotate(6)">
        <rect x="0" y="-95" width="60" height="92" rx="8" fill="#335361" />
        <rect
          x="6"
          y="-87"
          width="48"
          height="32"
          rx="3"
          fill={
            s.payment === "Pinnen mogelijk"
              ? jade
              : s.payment === "Pinnen onzeker"
                ? amber
                : "#1c3037"
          }
        />
        <text
          x="30"
          y="-65"
          textAnchor="middle"
          fill={ink}
          stroke="none"
          fontWeight="700"
          fontSize="19"
        >
          {s.payment === "Pinnen mogelijk"
            ? "€"
            : s.payment === "Pinnen onzeker"
              ? "?"
              : ""}
        </text>
        {series(12).map((i) => (
          <rect
            key={i}
            x={8 + (i % 3) * 16}
            y={-49 + Math.floor(i / 3) * 11}
            width="12"
            height="7"
            rx="2"
            stroke="none"
            fill={i === 11 ? jade : i === 9 ? amber : "#a8bbba"}
          />
        ))}
      </g>
    </g>
  );
}
export function Cold({ s }: Frame) {
  return (
    <g transform="translate(29 -248)" stroke={ink} strokeWidth="3">
      <rect x="9" width="154" height="241" rx="17" fill="#416966" />
      <path d="M30 246H13v-9H30ZM130 246H147v-9H130Z" fill={ink} />
      {[s.freezer, s.fridge].map((t, i) => {
        const f = Math.max(0, Math.min(1, (t + 22) / 55));
        return (
          <g key={i} transform={`translate(0 ${i ? 84 : 0})`}>
            <rect width="153" height={i ? 157 : 82} rx="14" fill="#6ba6a2" />
            <rect
              x="3"
              y="3"
              width="143"
              height={i ? 146 : 70}
              rx="13"
              fill="#a5d0be"
              stroke="none"
            />
            <path
              d={i ? "M10 132V20Q10 10 18 10H122" : "M10 20Q10 10 18 10H122"}
              fill="none"
              stroke="#e2ecd1"
              strokeLinecap="round"
              strokeWidth="5"
            />
            <rect
              x="13"
              y={i ? 25 : 30}
              width="11"
              height={i ? 65 : 34}
              rx="4"
              fill="#f3e5b7"
            />
            <rect
              x="39"
              y="22"
              width="99"
              height="45"
              rx="5"
              fill={s.power ? ink : "#364952"}
            />
            <text
              x="85"
              y="51"
              fill={ivory}
              stroke="none"
              textAnchor="middle"
              fontSize="19"
              fontWeight="700"
            >
              {Math.round(t)}°
            </text>
            <rect
              x="117"
              y="29"
              width="10"
              height="31"
              rx="3"
              fill="#1b303a"
              stroke="none"
            />
            <rect
              x="117"
              y={60 - 31 * f}
              width="10"
              height={31 * f}
              fill={`hsl(${195 - f * 176} 67% 67%)`}
              stroke="none"
              data-part={i ? "fridge" : "freezer"}
            />
            {!i ? (
              <path
                d="M38 43H56M47 34V52M40 36L54 50M40 50L54 36"
                stroke="#d7eff3"
                strokeWidth="2"
              />
            ) : (
              <g transform="translate(55 98)rotate(-9)">
                <rect width="50" height="39" fill="#fff0b0" stroke="none" />
                <circle cx="22" cy="3" r="6" fill="#be542f" />
                <path
                  d="M8 16h31M8 22H30M8 28h20"
                  stroke="#796648"
                  strokeWidth="2"
                />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
