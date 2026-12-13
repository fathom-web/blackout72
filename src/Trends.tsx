import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { fmt, simulate, type Home, type Scenario } from "./engine";
const fields = {
  water: "Flessenwater (l)",
  food: "Porties",
  room: "Binnen (°C)",
  phone: "Telefoon (%)",
  battery: "Thuisaccu (kWh)",
  bank: "Powerbank (Wh)",
  fridge: "Koelkast (°C)",
  outside: "Buiten (°C)",
};
export default function Trends({
  home,
  scenario,
  second,
  other,
  hour,
  max,
}: {
  home: Home;
  scenario: Scenario;
  second: Scenario;
  other: Home;
  hour: number;
  max: number;
}) {
  const [field, set] = useState<keyof typeof fields>("water");
  const data = useMemo(
    () =>
      Array.from({ length: max / 3 + 1 }, (_, i) => {
        const a = simulate(home, scenario, i * 3),
          b = simulate(other, second, i * 3);
        return { uur: i * 3, A: +a[field].toFixed(1), B: +b[field].toFixed(1) };
      }),
    [home, scenario, second, other, max, field],
  );
  return (
    <>
      <label>
        Verloop vergelijken
        <select
          value={field}
          onChange={(e) => set(e.target.value as keyof typeof fields)}
        >
          {Object.entries(fields).map(([v, n]) => (
            <option key={v} value={v}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <p>
        <b className="blue">A · {scenario}</b> en{" "}
        <b>B · {second} (stippellijn)</b>
      </p>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data}>
          <CartesianGrid stroke="#c9c8bd" />
          <XAxis
            dataKey="uur"
            stroke="#585850"
            unit="u"
            type="number"
            domain={[0, max]}
          />
          <YAxis width={48} stroke="#585850" />
          <Tooltip contentStyle={{ background: "#ffffff" }} />
          <Line
            dataKey="A"
            stroke="#13566c"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="B"
            stroke="#a43e21"
            strokeDasharray="6 4"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
          />
          <ReferenceLine x={hour} stroke="#232421" />
        </LineChart>
      </ResponsiveContainer>
      <details>
        <summary>Gegevenstabel · {fields[field]}</summary>
        <table>
          <thead>
            <tr>
              <th>Uur</th>
              <th>A</th>
              <th>B</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.uur}>
                <td>{r.uur}</td>
                <td>{fmt(r.A)}</td>
                <td>{fmt(r.B)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
