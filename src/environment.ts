import type { Home } from "./engine";
export function daylight(h: Home, hour: number) {
  const clock = (h.start + hour) % 24;
  const rise = 12 - h.sunHours / 2;
  const phase = (clock - rise) / h.sunHours;
  const sun = phase > 0 && phase < 1 ? Math.sin(phase * Math.PI) : 0;
  const light = Math.max(
    0,
    Math.min(1, Math.min(clock - rise, 24 - rise - clock) / 2 + 0.5),
  );
  const radiation =
    sun * ({ Helder: 1, Bewolkt: 0.45, Regen: 0.2 }[h.weather] ?? 1);
  const outside = h.outdoor + h.swing * Math.cos(((clock - 15) * Math.PI) / 12);
  const timeText = [Math.floor(clock), Math.floor(clock * 60) % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return { clock, timeText, rise, phase, sun, light, radiation, outside };
}
export function thermal(h: Home, hour: number, runtime: number) {
  const tau =
    ({ Matig: 24, Gemiddeld: 48, Goed: 96 }[h.insulation] || 48) *
    (h.house === "Appartement"
      ? 1.3
      : h.house === "Vrijstaand"
        ? 0.75
        : h.house === "Twee-onder-een-kap"
          ? 0.9
          : 1);
  const rooms = [h.inside, h.inside, h.inside];
  let fridge = h.cold,
    freezer = h.frozen;
  const leak = (1 + h.doors / 12) * (h.appliance === "Goed" ? 0.7 : 1);
  const toward = (a: number, b: number, dt: number, time: number) =>
    b + (a - b) * Math.exp(-dt / time);
  for (let t = 0; t < hour;) {
    const dt = Math.min(
      1,
      hour - t,
      runtime > t ? runtime - t : Infinity,
      h.restore > t ? h.restore - t : Infinity,
    );
    const fed = t < runtime || (!!h.restore && t >= h.restore);
    const { outside, radiation } = daylight(h, t + dt / 2);
    const target =
      outside +
      radiation * h.solarGain +
      Math.min(3, (h.adults + h.kids) * 0.3);
    const old = rooms[1];
    for (const [i, f] of [0.6, 1, 1.4].entries()) {
      const passive = toward(rooms[i], target, dt, tau * f);
      rooms[i] =
        fed && passive < h.inside ? toward(passive, h.inside, dt, 2) : passive;
    }
    const ambient = (old + rooms[1]) / 2;
    fridge = toward(fridge, fed ? h.cold : ambient, dt, fed ? 3 : 12 / leak);
    freezer = toward(
      freezer,
      fed ? h.frozen : ambient,
      dt,
      fed ? 6 : 30 / leak,
    );
    t += dt;
  }
  return {
    room: rooms[1],
    range: [Math.min(...rooms), Math.max(...rooms)],
    fridge,
    freezer,
  };
}
