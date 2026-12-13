import { useState } from "react";
import { cascade } from "./domains";
import type { State } from "./engine";
import { Cite } from "./sources";
const xy = [
  [10, 48],
  [38, 16],
  [38, 81],
  [68, 90],
  [38, 52],
  [68, 69],
  [38, 34],
  [68, 46],
  [68, 8],
  [91, 60],
  [91, 26],
];
export function Network({ s }: { s: State }) {
  const [id, set] = useState(0),
    { nodes, paths } = cascade(s);
  return (
    <>
      <h2>Wat hangt met elkaar samen?</h2>
      <p>
        Kies een voorziening. Een stippellijn geeft een mogelijke invloed in dit
        scenario aan. Of de volgende dienst ook uitvalt, blijft onzeker.
      </p>
      <label>
        Kies een voorziening voor uitleg
        <select value={id} onChange={(e) => set(+e.target.value)}>
          {nodes.map(([name], i) => (
            <option value={i} key={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div
        className="linksMap"
        tabIndex={0}
        role="group"
        aria-label="Schuif voor alle verbindingen"
      >
        <div className="graph">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {paths.map(([a, b, active]) => (
              <line
                key={a + "-" + b}
                x1={xy[a][0]}
                y1={xy[a][1]}
                x2={xy[b][0]}
                y2={xy[b][1]}
                className={active ? "active" : ""}
                strokeDashoffset={active ? -s.hour * 4 : 0}
                opacity={a === id || b === id ? 1 : 0.32}
              />
            ))}
          </svg>
          {nodes.map(([title], i) => (
            <button
              key={title}
              aria-pressed={i === id}
              style={{ left: xy[i][0] + "%", top: xy[i][1] + "%" }}
              onClick={() => set(i)}
            >
              {title}
            </button>
          ))}
        </div>
      </div>
      <h3>
        {nodes[id][0]} · {nodes[id][1]}
      </h3>
      <p>{nodes[id][2]}</p>
      {paths
        .filter(([a, b]) => id === a || id === b)
        .map(([a, b, active, reason, backup]) => (
          <p key={a + "-" + b}>
            <b>
              {nodes[a][0]} → {nodes[b][0]}
            </b>{" "}
            · {a === 0 ? "Direct" : "Indirect via " + nodes[a][0].toLowerCase()}{" "}
            · {active ? "kan doorwerken" : "geen extra verstoring aangenomen"}
            <br />
            {reason} {backup}
          </p>
        ))}
      <Cite id="power" /> · <Cite id="telecom" /> · <Cite id="payment" />
    </>
  );
}
