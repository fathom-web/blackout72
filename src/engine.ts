import { phoneEnergy } from "./energy";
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
  plugNow: false,
  radioHours: 36,
  tapBack: 0,
  signalBack: 0,
  drip: 0,
  pinBackup: false,
  useWater: 3,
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
    radioHours: 72,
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
  "Kraan blijft werken": { draw: false, tapStop: 0, pressure: 0, drip: 0 },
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
export function simulate(
  base: Home,
  scenario: Scenario,
  hour: number,
  before = false,
) {
  if (before) hour = 0;
  const h = configure(base, scenario);
  const people = h.adults + h.kids,
    daily = h.useWater * people + h.petWater * h.pets;
  const runtime = (h.backup * 1000) / h.load;
  const drawStart = h.draw ? 0 : h.tapStop || Infinity;
  const disruption = h.tapStop || h.drip || h.pressure || Infinity;
  const tapBack = h.tapBack > disruption ? h.tapBack : Infinity;
  const stopDraw = h.draw ? Infinity : tapBack;
  const possibleEmpty = daily ? drawStart + (h.water * 24) / daily : Infinity;
  const depletion = possibleEmpty <= stopDraw ? possibleEmpty : Infinity;
  const foodEnd = people ? (h.food * 8) / people : Infinity;
  const target = 3 * people + h.pets * h.petWater;
  const grid = before || (!!h.restore && hour >= h.restore);
  const power = grid || hour < runtime;

  const mobileLoss =
    h.tower && (!h.restore || h.tower < h.restore) ? h.tower : Infinity;
  const mobileChange =
    mobileLoss < Infinity
      ? mobileLoss
      : h.congestion && (!h.restore || h.congestion < h.restore)
        ? h.congestion
        : Infinity;
  const signalBack = h.signalBack > mobileChange ? h.signalBack : Infinity;
  const mobileRecovered = hour >= signalBack;
  const network = hour < mobileLoss || mobileRecovered;
  const mobile = !network
    ? "Geen mobiel bereik"
    : mobileRecovered
      ? "Bereik hersteld"
      : h.congestion &&
          hour >= h.congestion &&
          (!h.restore || h.congestion < h.restore)
        ? "Mogelijk overbelast"
        : "Bereik mogelijk";
  const energy = phoneEnergy(h, hour, runtime, grid, before);
  const radioOn = h.radio && hour < h.radioHours;
  const radio = !h.radio
    ? "Geen radio"
    : !h.radioHours
      ? "Geen batterijen"
      : radioOn
        ? "Ontvangst mogelijk"
        : "Batterijen leeg";
  const payment =
    grid || h.pinBackup
      ? network && mobile !== "Mogelijk overbelast"
        ? "Pinnen mogelijk"
        : !network
          ? "Pin offline"
          : "Pinnen onzeker"
      : "Pin uit";
  const stop = h.tapStop || Infinity;
  const interrupted = hour >= stop && hour < tapBack;
  const trickle = !!h.drip && hour >= h.drip && hour < tapBack;
  const reduced =
    !!h.pressure &&
    hour >= h.pressure &&
    (!h.restore || h.pressure < h.restore) &&
    hour < tapBack;
  const flow = interrupted
    ? 0
    : trickle
      ? 1
      : reduced || (h.buildingPump && !power)
        ? 2
        : 3;
  const tap = [
    "Geen toevoer",
    "Druppels",
    "Lagere druk mogelijk",
    hour >= tapBack ? "Toevoer hersteld" : "Druk mogelijk normaal",
  ][flow];
  // A full cistern at interruption. Its next example flush uses the remaining water.
  const interval = people && h.flushLitres ? 24 / (5 * people) : Infinity;
  const lastFlush = stop + interval;
  const remainingFlush = interrupted && hour < lastFlush && h.flushLitres > 0;
  // An illustrative flush/refill cycle only when supply is normal.
  const fraction =
    ((hour - (hour >= tapBack ? tapBack : 0)) % interval) / interval;
  const fill = flow === 3 ? Math.min(1, Math.abs(fraction - 0.5) * 5) : 1;
  const reservoir = interrupted
    ? remainingFlush
      ? h.flushLitres
      : 0
    : h.flushLitres * fill;
  const sanitation = !h.flushLitres
    ? "Geen spoelvolume ingesteld"
    : interrupted
      ? remainingFlush
        ? "Nog één spoeling mogelijk"
        : "Geen hervulling"
      : flow < 3
        ? "Hervulling onzeker"
        : "Hervulling mogelijk";
  const firstNight =
    h.start >= 12 + h.sunHours / 2 || h.start < 12 - h.sunHours / 2
      ? 0
      : Math.ceil(12 + h.sunHours / 2) - h.start;
  const lowWater =
    daily && h.water > 0 ? drawStart + (0.8 * h.water * 24) / daily : Infinity;

  const petDaily = h.pets * h.petWater;
  const demands = {
    drink: people * (h.useWater - Math.min(h.useWater, h.cookWater)),
    cook: people * Math.min(h.useWater, h.cookWater),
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
      at: firstNight || Infinity,
      key: "night",
      text: "De eerste avond gaat over in de nacht. Weet iedereen de zaklamp te vinden?",
    },
    {
      at: 24,
      key: "day2",
      text: "Eén dag voorbij. Bekijk hoeveel eten je zonder stroom kunt klaarmaken.",
    },
    {
      at: 48,
      key: "day3",
      text: "De derde dag begint. Welke buren kunnen hulp gebruiken?",
    },
    {
      at: energy.startBank,
      key: "plug",
      text: "In dit voorbeeld sluit je de powerbank aan. Die levert nu energie aan de telefoon.",
    },
    {
      at: energy.lowPhone,
      key: "lowPhone",
      text: "De telefoon heeft nog hooguit 20% lading. Leg de contactafspraken op papier klaar.",
    },
    {
      at: lowWater <= stopDraw ? lowWater : Infinity,
      key: "lowWater",
      text: "Vier vijfde van je flessenwater is gebruikt. Controleer of er water uit de kraan komt.",
    },
    {
      at: h.drip && h.drip < Math.min(stop, tapBack) ? h.drip : Infinity,
      key: "drip",
      text: "Er komen in dit voorbeeld nog druppels uit de kraan. Hervulling van de stortbak is onzeker.",
    },
    {
      at: lastFlush < tapBack ? lastFlush : Infinity,
      key: "cistern",
      text: "Het spoelreservoir is nu leeg. Zonder aanvoer vult het niet vanzelf bij.",
    },
    {
      at: tapBack,
      key: "tapBack",
      text: "De toevoer is in dit voorbeeld hervat. Volg de aanwijzingen van het drinkwaterbedrijf.",
    },
    {
      at: signalBack,
      key: "signalBack",
      text: "In dit voorbeeld is er weer mobiel bereik. Controleer ook de telefoonaccu.",
    },
    {
      at: h.radio && h.radioHours ? h.radioHours : Infinity,
      key: "radio",
      text: "De ingevoerde luistertijd is op. Spreek af wie nieuws kan delen.",
    },
    {
      at: h.tapStop || Infinity,
      key: "tap",
      text: "In deze variant stopt de toevoer van kraanwater. De stortbak vult niet meer vanzelf bij.",
    },
    {
      at: mobileLoss,
      key: "signal",
      text: "Mobiel bereik valt in dit voorbeeld weg. Plaatselijke continuïteit blijft onbekend.",
    },
    {
      at: h.clinic || Infinity,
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
      at: runtime || Infinity,
      key: "dark",
      text: "Geen noodstroom meer voor aangesloten apparaten. De duur hangt af van acculading en belasting.",
    },
    {
      at: h.congestion && h.congestion < mobileLoss ? h.congestion : Infinity,
      key: "busy",
      text: "Mobiel verkeer onder druk door extra gebruik in dit scenario. Lokale dekking en noodvoeding verschillen.",
    },
    {
      at:
        h.pressure && h.pressure < Math.min(stop, tapBack, h.drip || Infinity)
          ? h.pressure
          : Infinity,
      key: "low",
      text: "Minder druk door veronderstelde pompuitval. De watervoorziening kan ook intact blijven.",
    },
    {
      at: energy.endBank,
      key: "bank",
      text: "Geen powerbankreserve. Je resterende gebruiksduur hangt af van de telefoonaccu en het verbruik.",
    },
    {
      at: energy.emptyPhone,
      key: "phone",
      text: "Telefoon leeg bij constant verbruik. Stand-bygebruik kan dit moment verschuiven.",
    },
    {
      at: depletion,
      key: "empty",
      text: "Flessenwater op bij gelijkmatig gebruik. Kraanwater kan nog beschikbaar zijn.",
    },
    {
      at: foodEnd,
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
        !before &&
        e.at <= hour &&
        !(h.noMobile && ["bank", "phone"].includes(e.key)) &&
        (!(h.restore && e.at >= h.restore) ||
          !["dark", "busy", "low", "night", "signal", "clinic"].includes(
            e.key,
          )),
    )
    .sort((a, b) => a.at - b.at);
  const water = left(
      h.water - (left(Math.min(hour, stopDraw) - drawStart) * daily) / 24,
    ),
    food = left(h.food - (people * hour) / 8);
  const need: Record<number, number> = {
    3: left(target * 3 - h.water),
    7: left(target * 7 - h.water),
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
    ...energy,
    before,
    target,
    foodEnd,
    radio,
    radioOn,
    payment,
    flow,
    tap,
    network,
    mobile,
    remainingFlush,
    reservoir,
    sanitation,
    stopDraw,
    ...env,
    ...climate,
    heating: power && climate.room <= h.inside && env.outside < h.inside,
    demands,
    drawStart,
    petRemaining: left(h.petFood - (h.pets * hour) / 12),
    fixedOnline: before || (power && h.fixed),
    clinic: grid || hour < h.clinic,
    battery: left(
      h.backup - (Math.min(hour, h.restore || Infinity) * h.load) / 1000,
    ),
    flush: (demands.flush * hour) / 24,
  };
}
export type State = ReturnType<typeof simulate>;
