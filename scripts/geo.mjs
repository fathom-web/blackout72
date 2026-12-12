// Download the four CBS collections as documented in SOURCES.md.
import { readFileSync, writeFileSync } from "node:fs";
const read = (name) =>
  JSON.parse(readFileSync("/tmp/" + name)).features.filter(
    (f) => f.properties.jaarcode === 2025,
  );
function contains([x, y], ring) {
  let inside = false;
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [c, d] = ring[i];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a)
      inside = !inside;
  }
  return inside;
}
const area = (p, list) =>
  list.find((f) =>
    f.geometry.coordinates.some(
      (poly) =>
        contains(p, poly[0]) && !poly.slice(1).some((r) => contains(p, r)),
    ),
  )?.properties.statnaam;
const gm = read("gemeente_gegeneraliseerd.2025"),
  pv = read("provincie_gegeneraliseerd"),
  vr = read("veiligheidsregio_gegeneraliseerd");
const labels = read("gemeente_labelpoint.2025");
const towns = gm.map(({ properties: { statnaam: name, statcode } }) => {
  const [x, y] = labels
    .find((l) => l.properties.statcode === statcode)
    .geometry.coordinates.map((n) => +n.toFixed(5));
  return {
    name,
    code: statcode.slice(2),
    x,
    y,
    province: area([x, y], pv),
    region: area([x, y], vr),
  };
});
if (towns.length !== 342 || towns.some((t) => !t.region || !t.province))
  throw Error(JSON.stringify(towns.filter((t) => !t.region || !t.province)));
writeFileSync("src/towns.json", JSON.stringify(towns));
for (const [name, features] of Object.entries({ gm, pv, vr })) {
  for (const f of features) f.properties = { name: f.properties.statnaam };
  writeFileSync(
    "public/" + name + ".json",
    JSON.stringify({ type: "FeatureCollection", features }, (_, v) =>
      typeof v === "number" ? +v.toFixed(5) : v,
    ),
  );
}
