import { fmt, names, simulate, type Home } from "./engine";
export const statuses = [
  "Onbekend",
  "Nog regelen",
  "Geregeld",
  "Niet van toepassing",
  "Extra aandacht nodig",
] as const;
export type Status = (typeof statuses)[number];
export type Item = { state?: Status; date?: string; note?: string };
export type Book = {
  items: Record<string, Item>;
  answers: Record<string, string>;
  extras: string[];
};
export const emptyBook: Book = { items: {}, answers: {}, extras: [] };
export const basics = {
  torch: "Zaklamp",
  cells: "Reservebatterijen",
  radio: "Radio zonder netstroom",
  plan: "Afspraken bij uitval",
};
export const prompts = [
  ["meet", "Waar ontmoeten we elkaar?", "Kies ook een tweede plek."],
  [
    "phone",
    "Wat doen we als bellen niet lukt?",
    "Spreek een tijd en een vaste plek af.",
  ],
  [
    "away",
    "Wat als we niet thuis zijn?",
    "Bedenk hoe je thuiskomt zonder openbaar vervoer.",
  ],
  [
    "kids",
    "Wie haalt de kinderen op?",
    "Bespreek dit ook met de school of opvang.",
  ],
  ["store", "Waar liggen de spullen?", "Denk aan de zaklamp en de voorraad."],
  [
    "care",
    "Hoe regelen we medicijnen en hulpmiddelen?",
    "Maak vooraf afspraken met de apotheek of leverancier. Noteer geen diagnose.",
  ],
  [
    "media",
    "Hoe krijgen we nieuws?",
    "Schrijf je regionale omroep en frequentie op.",
  ],
  ["pets", "Wie zorgt er voor de dieren?", "Denk aan eten, water en vervoer."],
  [
    "lift",
    "Wat doen we als de lift stilstaat?",
    "Overleg vooraf met de beheerder en iemand die je kan helpen.",
  ],
  [
    "neighbour",
    "Wie kunnen we helpen?",
    "Vraag eerst wat iemand zelf prettig vindt.",
  ],
  ["helper", "Wie kan ons helpen?", "Spreek af wanneer iemand langskomt."],
  [
    "share",
    "Wie deelt nieuws of spullen?",
    "Wie heeft een radio en waar luisteren we samen?",
  ],
  [
    "visit",
    "Hoe kijken we naar elkaar om?",
    "Spreek af wanneer je aanbelt en wat je doet als niemand opendoet.",
  ],
] as const;
export const dayStamp = () => new Date().toLocaleDateString("sv-SE");
export function supplies(h: Home, book: Book, confirmed: string[]) {
  const s = simulate(h, names[0], 0);
  const rows: [string, string, boolean?][] = [
    ["water", "Water voor mensen en dieren"],
    ["food", "Houdbaar eten"],
    ["cold", "Eten dat je zonder koken kunt eten"],
    ["opener", "Blikopener als dat nodig is"],
    ["torch", basics.torch],
    ["cells", basics.cells],
    ["radio", basics.radio],
    ["bank", "Opgeladen powerbank"],
    ["cash", "Contant geld in kleine biljetten en munten"],
    ["medical", "Medicijnen en hulpmiddelen"],
    ["first", "EHBO-doos met uitleg"],
    ["wash", "Hygiëneproducten, zeep en wc-papier"],
    ["warm", "Dekens of warme kleding"],
    ["whistle", "Fluitje"],
    ["tools", "Gereedschap"],
    ["paper", "Papieren telefoonnummers en kopieën van documenten"],
    ["keys", "Reservesleutels"],
    ["bag", "Draagbare waterdichte tas"],
    ["baby", "Babyvoeding en verzorging", h.baby],
    ["child", "Eten en spullen voor kinderen", h.kids > 0],
    ["pets", "Voer en spullen voor huisdieren", h.pets > 0],
    ...book.extras.map((label, i): [string, string] => ["extra" + i, label]),
  ];
  return rows
    .filter(([, , show]) => show !== false)
    .map(([id, label]) => {
      const item = book.items[id] ?? {};
      const key = id as keyof Home;
      const gap = (
        {
          water: s.need[3],
          food: Math.max(0, 9 * s.people - h.food),
          cash: Math.max(0, s.cashAdvice - h.cash),
          pets: Math.max(0, h.pets * 6 - h.petFood),
        } as Record<string, number>
      )[id];
      const amount = gap
        ? (
            {
              water: fmt(gap) + " liter extra",
              food: gap + " porties extra (voorbeeld)",
              cash: "nog € " + fmt(gap) + " tot het richtbedrag",
              pets: gap + " porties extra (voorbeeld)",
            } as Record<string, string>
          )[id]
        : "";
      const expired = !!item.date && item.date < dayStamp();
      const linked = id in basics;
      let status: Status = item.state ?? "Onbekend";
      if (linked)
        status = h[key]
          ? "Geregeld"
          : confirmed.includes(id) || item.state === "Nog regelen"
            ? "Nog regelen"
            : "Onbekend";
      if (id === "bank" && h.noMobile) status = "Niet van toepassing";
      if (gap) status = "Nog regelen";
      if (expired && status !== "Niet van toepassing")
        status = "Extra aandacht nodig";
      return { id, label, item, status, amount, linked, expired };
    });
}
