export const defaults = {
  adults: 2,
  kids: 0,
  pets: 0,
  animal: "Hond",
  petWater: 0.5,
  house: "Rijtjeshuis",
  insulation: "Gemiddeld",
  heat: "Cv-ketel",
  cook: "Elektrisch",
  solar: false,
  backup: 0,
  load: 200,
  phone: 100,
  bank: 20,
  torch: false,
  cells: false,
  radio: false,
  water: 12,
  food: 12,
  cash: 50,
  medicine: 3,
  vehicle: 50,
  care: false,
  outdoor: 10,
  restore: 0,
  congestion: 6,
  pressure: 0,
  draw: true,
};
export type Home = typeof defaults;
export const scenarios = {
  "Regionale uitval": {},
  "Landelijke uitval": { congestion: 1, pressure: 24 },
  Winterkou: { outdoor: -3 },
  Zomerhitte: { outdoor: 34 },
  "Stedelijke omgeving": { congestion: 2 },
  "Landelijk gebied": { congestion: 12 },
  Appartement: { house: "Appartement", pressure: 1 },
  "Vrijstaande woning": { house: "Vrijstaand" },
  "Voorbereid huishouden": { radio: true, torch: true, cells: true, bank: 80 },
  "Zonder noodvoorraad": {
    water: 0,
    food: 0,
    cash: 0,
    bank: 0,
    radio: false,
    backup: 0,
    torch: false,
    cells: false,
  },
  "Gedeeltelijk herstel": { restore: 36, congestion: 0 },
  "Langdurige uitval": { restore: 0, pressure: 72 },
};
export type Scenario = keyof typeof scenarios;
export const names = Object.keys(scenarios) as Scenario[];
export function configure(base: Home, scenario: Scenario) {
  const h = { ...base, ...scenarios[scenario] };
  if (scenario === "Voorbereid huishouden") {
    h.water = (3 * (h.adults + h.kids) + h.pets * h.petWater) * 3;
    h.food = (h.adults + h.kids) * 9;
  }
  return h;
}
export const fmt = (n: number) =>
  n.toLocaleString("nl-NL", { maximumFractionDigits: 1 });
const left = (n: number) => Math.max(0, n);
export function simulate(base: Home, scenario: Scenario, hour: number) {
  const h = configure(base, scenario);
  const people = h.adults + h.kids,
    daily = 3 * people + h.petWater * h.pets;
  const runtime = (h.backup * 1000) / h.load;
  const depletion = h.draw && daily ? (h.water * 24) / daily : Infinity;
  const events = [
    {
      at: 0,
      key: "out",
      text: "Netspanning valt weg. De oorzaak en werkelijke duur zijn onbekend.",
    },
    {
      at: runtime,
      key: "dark",
      text: "Geen noodstroom meer voor aangesloten apparaten. De duur hangt af van acculading en belasting.",
    },
    {
      at: h.congestion || Infinity,
      key: "busy",
      text: "Mobiel verkeer onder druk door extra gebruik in dit scenario. Lokale dekking en noodvoeding verschillen.",
    },
    {
      at: h.pressure || Infinity,
      key: "low",
      text: "Minder druk door veronderstelde pompuitval. De watervoorziening kan ook intact blijven.",
    },
    {
      at: runtime + 2 * h.bank,
      key: "bank",
      text: "Geen powerbankreserve. Je resterende gebruiksduur hangt af van de telefoonaccu en het verbruik.",
    },
    {
      at: runtime + 2 * (h.bank + h.phone * 0.15),
      key: "phone",
      text: "Telefoon leeg bij constant verbruik. Stand-bygebruik kan dit moment verschuiven.",
    },
    {
      at: depletion,
      key: "empty",
      text: "Flessenwater op bij gelijkmatig gebruik. Kraanwater kan nog beschikbaar zijn.",
    },
    {
      at: people ? (h.food * 8) / people : Infinity,
      key: "hungry",
      text: "Voorraad porties op bij drie per dag per persoon. Werkelijke eetpatronen verschillen.",
    },
    {
      at: h.restore || Infinity,
      key: "grid",
      text: "Netspanning terug volgens de gekozen aanname. Andere diensten kunnen later herstellen.",
    },
  ]
    .filter(
      (e) =>
        e.at <= hour &&
        (!(h.restore && e.at >= h.restore) ||
          !["dark", "busy", "low", "bank", "phone"].includes(e.key)),
    )
    .sort((a, b) => a.at - b.at);
  const has = (key: string) => events.some((e) => e.key === key);
  const grid = has("grid"),
    power = grid || !has("dark");
  const elapsed = left(Math.min(hour, h.restore || Infinity) - runtime);
  const used = elapsed * 0.5;
  const bank = left(h.bank - used);
  const phone = left(h.phone - (left(used - h.bank) * 100) / 15);
  const tau =
    ({ Matig: 24, Gemiddeld: 48, Goed: 96 }[h.insulation] || 48) *
    (h.house === "Appartement" ? 1.3 : h.house === "Vrijstaand" ? 0.75 : 1);
  const temp = (start: number, end: number, t: number) =>
    end + (start - end) * Math.exp(-elapsed / t);
  const inside = (factor: number) => temp(20, h.outdoor, tau * factor);
  const room = inside(1),
    range = [inside(0.6), inside(1.4)].sort((a, b) => a - b);
  const water = left(h.water - (h.draw ? (daily * hour) / 24 : 0)),
    food = left(h.food - (people * hour) / 8);
  const need: Record<number, number> = {
    3: left(daily * 3 - h.water),
    7: left(daily * 7 - h.water),
  };
  return {
    h,
    hour,
    people,
    cashAdvice: h.adults * 70 + h.kids * 30,
    events,
    grid,
    power,
    runtime,
    daily,
    depletion,
    need,
    water,
    food,
    bank,
    phone,
    room,
    range,
    battery: left(
      h.backup - (Math.min(hour, h.restore || Infinity) * h.load) / 1000,
    ),
    fridge: temp(4, room, 12),
    freezer: temp(-18, room, 30),
    flush: (people * 5 * 6 * hour) / 24,
    mobile: has("busy") ? "Mogelijk overbelast" : "Bereik mogelijk",
    tap: has("low") ? "Lagere druk mogelijk" : "Druk mogelijk normaal",
  };
}
export type State = ReturnType<typeof simulate>;
