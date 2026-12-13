import { daylight, thermal } from "./environment";
export const defaults = {
  adults: 2,
  kids: 0,
  baby: false,
  floor: 0,
  lift: false,
  noMobile: false,
  coldMeds: false,
  plan: false,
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
  start: 20,
  sunHours: 12,
  swing: 4,
  weather: "Helder",
  inside: 20,
  solarGain: 4,
  doors: 3,
  appliance: "Standaard",
  cold: 4,
  frozen: -18,
  petFood: 6,
  hygiene: 3,
  otherWater: 1,
  cookWater: 1,
  flushLitres: 6,
  tapStop: 0,
  tower: 0,
  fixed: true,
  clinic: 12,
  phoneWatts: 0.5,
  buildingPump: false,
};
export type Home = typeof defaults;
export const scenarios = {
  "Regionale uitval": {},
  "Landelijke uitval": { congestion: 1, pressure: 24, tower: 18, fixed: false },
  Winterkou: { outdoor: -3, sunHours: 8, weather: "Bewolkt" },
  Zomerhitte: { outdoor: 30, sunHours: 16 },
  "Stedelijke omgeving": { congestion: 2 },
  "Landelijk gebied": { congestion: 12 },
  Appartement: { house: "Appartement", pressure: 1 },
  "Vrijstaande woning": { house: "Vrijstaand" },
  "Voorbereid huishouden": {
    radio: true,
    torch: true,
    cells: true,
    bank: 80,
    plan: true,
  },
  "Zonder noodvoorraad": {
    water: 0,
    food: 0,
    petFood: 0,
    cash: 0,
    bank: 0,
    radio: false,
    plan: false,
    backup: 0,
    torch: false,
    cells: false,
  },
  "Gedeeltelijk herstel": { restore: 36, congestion: 0 },
  "Langdurige uitval": { restore: 0, pressure: 72 },
  "Kraan blijft werken": { draw: false, tapStop: 0, pressure: 0 },
  "Geen kraanwater": { draw: false, tapStop: 12 },
  "Mobiel blijft werken": { tower: 0, congestion: 0 },
  "Oudere woning": { insulation: "Matig" },
  "Moderne woning": { insulation: "Goed" },
};
export type Scenario = keyof typeof scenarios;
export const names = Object.keys(scenarios) as Scenario[];
export function configure(base: Home, scenario: Scenario) {
  const h = { ...defaults, ...base, ...scenarios[scenario] };
  if (scenario === "Voorbereid huishouden") {
    h.water = (3 * (h.adults + h.kids) + h.pets * h.petWater) * 3;
    h.food = (h.adults + h.kids) * 9;
    h.petFood = h.pets * 6;
    h.cash = h.adults * 70 + h.kids * 30;
  }
  if (h.noMobile) h.phone = 0;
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
  const drawStart = h.draw ? 0 : h.tapStop || Infinity;
  const depletion = daily ? drawStart + (h.water * 24) / daily : Infinity;
  const petDaily = h.pets * h.petWater;
  const demands = {
    drink: people * (3 - h.cookWater),
    cook: people * h.cookWater,
    pet: petDaily,
    hygiene: people * h.hygiene,
    flush: people * 5 * h.flushLitres,
    other: people * h.otherWater,
  };
  const env = daylight(h, hour);
  const climate = thermal(h, hour, runtime);
  const fullFood = h.pets ? (h.petFood * 12) / h.pets : Infinity;

  const events = [
    {
      at: h.tapStop || Infinity,
      key: "tap",
      text: "In deze variant stopt de toevoer van kraanwater. De voorraad wordt nu aangesproken.",
    },
    {
      at: h.tower || Infinity,
      key: "signal",
      text: "Mobiel bereik valt in dit voorbeeld weg. Plaatselijke continuïteit blijft onbekend.",
    },
    {
      at: h.clinic,
      key: "clinic",
      text: "De aangenomen noodvoeding van het voorbeeldgebouw is uitgeput. Zorg kan anders georganiseerd zijn.",
    },
    {
      at: fullFood,
      key: "pet",
      text: "Het dierenvoer is op bij twee porties per dier per dag.",
    },
    {
      at: 72,
      key: "period",
      text: "De voorbereidingsperiode van 72 uur is voorbij. De storing kan langer duren. Verken ook dag vier tot zeven.",
    },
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
      at: runtime + h.bank / h.phoneWatts,
      key: "bank",
      text: "Geen powerbankreserve. Je resterende gebruiksduur hangt af van de telefoonaccu en het verbruik.",
    },
    {
      at: runtime + (h.bank + h.phone * 0.15) / h.phoneWatts,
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
        !(h.noMobile && ["bank", "phone"].includes(e.key)) &&
        (!(h.restore && e.at >= h.restore) ||
          ![
            "dark",
            "busy",
            "low",
            "bank",
            "phone",
            "signal",
            "clinic",
          ].includes(e.key)),
    )
    .sort((a, b) => a.at - b.at);
  const has = (key: string) => events.some((e) => e.key === key);
  const grid = has("grid"),
    power = grid || !has("dark");
  const elapsed = left(Math.min(hour, h.restore || Infinity) - runtime);
  const used = h.noMobile ? 0 : elapsed * h.phoneWatts;
  const bank = left(h.bank - used);
  const phone = left(h.phone - (left(used - h.bank) * 100) / 15);
  const water = left(h.water - (left(hour - drawStart) * daily) / 24),
    food = left(h.food - (people * hour) / 8);
  const need: Record<number, number> = {
    3: left(daily * 3 - h.water),
    7: left(daily * 7 - h.water),
  };
  return {
    h,
    hour,
    people,
    peopleWater: people * 9,
    peopleShort: left(people * 9 - h.water),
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
    ...env,
    ...climate,
    demands,
    drawStart,
    petRemaining: left(h.petFood - (h.pets * hour) / 12),
    fixedOnline: power && h.fixed,
    clinic: grid || hour < h.clinic,
    network: !has("signal"),
    sanitation:
      has("tap") || (!power && h.buildingPump)
        ? "Spoelen onzeker"
        : "Afvoer lokaal onbekend",
    battery: left(
      h.backup - (Math.min(hour, h.restore || Infinity) * h.load) / 1000,
    ),
    flush: (demands.flush * hour) / 24,
    mobile: has("signal")
      ? "Geen mobiel bereik"
      : has("busy")
        ? "Mogelijk overbelast"
        : "Bereik mogelijk",
    tap: has("tap")
      ? "Geen toevoer"
      : has("low") || (h.buildingPump && !power)
        ? "Lagere druk mogelijk"
        : "Druk mogelijk normaal",
  };
}
export type State = ReturnType<typeof simulate>;
