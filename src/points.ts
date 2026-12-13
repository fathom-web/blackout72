export const municipal: Record<string, string> = {
  Amsterdam: "https://www.amsterdam.nl/voorbereiden-op-een-noodsituatie",
  Haarlem: "https://haarlem.nl/noodsituatie",
  Rotterdam: "https://www.rotterdam.nl/voorbereiding-noodsituatie-gemeente",
  Eindhoven:
    "https://www.eindhoven.nl/stad-en-wonen/veiligheid/voorbereiden-op-noodsituatie",
  Hilversum: "https://hilversum.nl/veiligheid/ramp-noodsituatie",
  Delft: "https://www.delft.nl/voorbereiden-op-een-noodsituatie",
  Zandvoort: "https://zandvoort.nl/noodsituatie",
  Breda: "https://www.breda.nl/voorbereiden-op-een-noodsituatie",
  Deventer:
    "https://www.deventer.nl/veiligheid-en-handhaving/wat-doe-je-bij-een-ramp-of-noodsituatie",
  Ede: "https://www.ede.nl/in-de-gemeente-ede/veiligheid/wat-kunt-u-doen-bij-een-noodsituatie/noodsteunpunten",
};
export type Point = {
  town: string;
  name: string;
  address: string;
  coords: [number, number];
  source: string;
  addressSource: string;
  purpose: string;
  published: string;
  verified: string;
  type: "Pilot" | "Aangewezen" | "Tijdelijk";
  activation: "Onbekend" | "Bevestigd";
};
const deventer = {
  town: "Deventer",
  published: "2026-10-27",
  verified: "2026-12-13",
  type: "Pilot",
  activation: "Onbekend",
  purpose:
    "Voor de oefeningen van 10 en 12 november 2026 noemde de gemeente informatie en ondersteuning bij langdurige uitval. Geen actuele diensten bevestigd.",
  source:
    "https://www.deventer.nl/nieuws/deventer-bereidt-zich-voor-op-langdurige-stroomuitval-pilots-met-noodsteunpunten-in-bathmen-en-lettele",
} as const;
export const points: Point[] = [
  {
    ...deventer,
    name: "Kulturhus De Spil",
    address: "Sportweg 1, 7434 RZ Lettele",
    coords: [6.27372348, 52.28048689],
    addressSource: "https://lettele.nl/contact/",
  },
  {
    ...deventer,
    name: "Cultuurhuus Braakhekke",
    address: "Schoolstraat 6A, 7437 AE Bathmen",
    coords: [6.2866641, 52.2496278],
    addressSource:
      "https://www.bathmen.nl/zien-doen/28466-cultuurhuus-braakhekke-1/",
  },
  {
    town: "Hilversum",
    published: "2026-04-15",
    verified: "2026-12-13",
    type: "Pilot",
    activation: "Onbekend",
    name: "Wijkcentrum De Geus",
    address: "Geuzenweg 84, 1221 BV Hilversum",
    coords: [5.18389862, 52.22933872],
    purpose:
      "Oefenlocatie voor 7 en 8 mei 2026. De gemeente beschrijft informatie geven en noodmeldingen doorgeven als beoogde functies. Geen actuele diensten bevestigd.",
    source:
      "https://hilversum.nl/nieuwsoverzicht/hoe-bereiden-we-ons-beste-voor-op-noodsituatie",
    addressSource: "https://www.degeus-hilversum.nl/",
  },
];
export const nearby = (town?: string) => points.filter((p) => p.town === town);
