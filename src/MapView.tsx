import { useEffect, useRef, useState } from "react";
import { points } from "./points";
import { Map, Marker, NavigationControl } from "maplibre-gl";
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
  const mapRef = useRef<Map | null>(null);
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
              paint: { "background-color": "#dfe7df" },
            },
            {
              id: "area",
              type: "fill",
              source: "areas",
              paint: {
                "fill-color": [
                  "case",
                  ["==", ["get", "name"], highlight],
                  "#a43e21",
                  "#768168",
                ],
                "fill-outline-color": "#f5f2ea",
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
        locale: {
          "NavigationControl.ZoomIn": "Inzoomen",
          "NavigationControl.ZoomOut": "Uitzoomen",
          "Map.Title": "Kaart van Nederland",
        },
        attributionControl: false,
      });
      mapRef.current = map;
      map.addControl(new NavigationControl({ showCompass: false }));
      map.on("error", () => fail(true));
      map.on("click", "area", (e) => {
        select("");
        const name = e.features?.[0].properties?.name;
        if (key === "gm")
          choose(places.find((t) => t.name === name)?.code || "");
        else select(name);
      });
    } catch {
      fail(true);
    }
    return () => {
      map?.remove();
      mapRef.current = null;
    };
  }, [key, choose]);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const refresh = () => {
      map.setPaintProperty("area", "fill-color", [
        "case",
        ["==", ["get", "name"], highlight],
        "#a43e21",
        "#768168",
      ]);
      if (town && !selected)
        map.jumpTo({ center: [town.x, town.y], zoom: layer === 5 ? 9 : 7 });
      else if (!town)
        map.fitBounds(
          [
            [3.2, 50.7],
            [7.3, 53.65],
          ],
          { padding: 18, duration: 0 },
        );
    };
    if (map.isStyleLoaded()) refresh();
    else map.once("load", refresh);
    const markers =
      layer === 5
        ? points.map((p) => {
            const button = document.createElement("button");
            button.textContent = "P";
            button.className = "pilot";
            button.title = p.name + " · oefenlocatie";
            button.setAttribute("aria-label", button.title);
            button.onclick = (e) => {
              e.stopPropagation();
              choose(places.find((t) => t.name === p.town)?.code || "");
              map.flyTo({ center: p.coords, zoom: 12 });
            };
            return new Marker({ element: button })
              .setLngLat(p.coords)
              .addTo(map);
          })
        : [];
    return () => {
      map.off("load", refresh);
      markers.forEach((m) => m.remove());
    };
  }, [key, layer, highlight, town, selected, choose]);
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
      {layer === 5 && (
        <>
          <p>
            De P markeert een historische oefenlocatie. Geen bevestigde
            openstelling. Kies een locatie voor de gemeentelijke bron en het
            adres.
          </p>
          <div className="row">
            {points.map((p) => (
              <button
                key={p.name}
                onClick={() => {
                  choose(places.find((t) => t.name === p.town)?.code || "");
                  mapRef.current?.flyTo({ center: p.coords, zoom: 12 });
                }}
              >
                {p.name} · {p.town}
              </button>
            ))}
          </div>
        </>
      )}
      {layer > 3 && layer !== 5 && (
        <p>{missing} Alleen gemeentegrenzen zichtbaar.</p>
      )}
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
