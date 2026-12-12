import { useEffect, useRef, useState } from "react";
import { Map, NavigationControl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { places, missing } from "./geo";
import type { LocationProps } from "./Local";
const layers = [
  "Gemeenten",
  "Provincies",
  "Veiligheidsregio’s",
  "Regionale informatie",
  "Officiële noodsteunpunten",
  "Pilotsteunpunten",
  "Publieke hulplocaties",
];
export default function MapView({ code, choose }: LocationProps) {
  const container = useRef<HTMLDivElement>(null);
  const [layer, set] = useState(0),
    [error, fail] = useState(false),
    [selected, select] = useState("");
  const town = places.find((t) => t.code === code);
  const key = ["gm", "pv", "vr", "vr"][layer] || "gm";
  const highlight =
    selected ||
    (town &&
      (
        { gm: town.name, pv: town.province, vr: town.region } as Record<
          string,
          string
        >
      )[key]) ||
    "";
  useEffect(() => {
    let map: Map;
    try {
      map = new Map({
        container: container.current!,
        style: {
          version: 8,
          sources: {
            areas: {
              type: "geojson",
              data: new URL(key + ".json", document.baseURI).href,
            },
          },
          layers: [
            {
              id: "sea",
              type: "background",
              paint: { "background-color": "#091828" },
            },
            {
              id: "area",
              type: "fill",
              source: "areas",
              paint: {
                "fill-color": [
                  "case",
                  ["==", ["get", "name"], highlight],
                  "#fdb748",
                  "#285477",
                ],
                "fill-outline-color": "#8ebbdc",
              },
            },
          ],
        },
        bounds: town
          ? [
              [town.x - 0.63, town.y - 0.38],
              [town.x + 0.63, town.y + 0.38],
            ]
          : [
              [3.2, 50.7],
              [7.3, 53.65],
            ],
        fitBoundsOptions: { padding: 18 },
        attributionControl: false,
      });
      map.addControl(new NavigationControl({ showCompass: false }));
      map.on("error", () => fail(true));
      map.on("click", "area", (e) => {
        const name = e.features?.[0].properties?.name;
        if (key === "gm")
          choose(places.find((t) => t.name === name)?.code || "");
        else select(name);
      });
    } catch {
      fail(true);
    }
    return () => map?.remove();
  }, [town, highlight, key, choose]);
  return (
    <>
      <label>
        Kaartlaag
        <select
          value={layer}
          onChange={(e) => {
            set(+e.target.value);
            select("");
          }}
        >
          {layers.map((l, i) => (
            <option value={i} key={l}>
              {l}
            </option>
          ))}
        </select>
      </label>
      {layer > 3 && <p>{missing} Alleen gemeentegrenzen zichtbaar.</p>}
      <div className="map" ref={container} />
      {error && <p>Kaart niet beschikbaar. Gebruik de gemeentelijst.</p>}
      <small>
        © CBS via PDOK 2025 · vereenvoudigd ·{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/deed.nl">
          CC BY 4.0
        </a>
      </small>
      {highlight && <p role="status">Geselecteerd — {highlight}</p>}
      {layer === 3 && (
        <p>
          {places
            .filter((t) => t.region === highlight)
            .map((t) => t.name)
            .join(" · ")}
        </p>
      )}
    </>
  );
}
