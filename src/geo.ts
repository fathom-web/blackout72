import towns from "./towns.json";
export const places = towns.sort((a, b) => a.name.localeCompare(b.name, "nl"));
export const valid = (code: string) =>
  /^[1-9]\d{3}( ?[a-z]{2})?$/i.test(code.trim());
export const missing =
  "Geen geverifieerde locaties opgenomen. Dat betekent niet dat er geen hulp is. Controleer bij je gemeente en veiligheidsregio waar en wanneer je terechtkunt.";
export async function lookup(code: string) {
  if (!valid(code))
    throw Error("Gebruik vier cijfers met eventueel twee letters.");
  const pc = code.toUpperCase().replace(/\s/g, "");
  const res = await fetch(
    "https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=" +
      pc +
      (pc.length === 4 ? "*" : "") +
      "&fq=type:postcode&rows=100&fl=gemeentecode,postcode",
    {
      signal: AbortSignal.timeout(7000),
      cache: "no-store",
      referrerPolicy: "no-referrer",
    },
  );
  if (!res.ok) throw Error("PDOK niet bereikbaar");
  const { docs } = (await res.json()).response;
  const matches = docs.filter((d: { postcode: string }) =>
    d.postcode.startsWith(pc),
  );
  const codes = new Set(
    matches.map((d: { gemeentecode: string }) => d.gemeentecode),
  );
  if (codes.size > 1) throw Error("Meerdere gemeenten");
  const place = places.find((t) => codes.has(t.code));
  if (!place) throw Error("Geen overeenkomst");
  return place.code;
}
export const station: Record<string, string> = {
  "Noord-Holland": "NH Radio",
  Groningen: "Radio Noord",
  Fryslân: "Omrop Fryslân",
  Drenthe: "Radio Drenthe",
  Overijssel: "Radio Oost",
  Flevoland: "Omroep Flevoland",
  Gelderland: "Radio Gelderland",
  Utrecht: "Radio M Utrecht",
  "Zuid-Holland": "Radio West of Radio Rijnmond",
  Zeeland: "Omroep Zeeland",
  "Noord-Brabant": "Omroep Brabant",
  Limburg: "L1 Radio",
};

// Landelijk FM-overzicht van Denk vooruit, 13 december 2026.
// Bewust alle opties per provincie, zonder een ontvangstgebied te raden.
export const frequencies: Record<string, string> = {
  "Noord-Holland":
    "Amsterdam 88,9 · Alkmaar en Hilversum 88,7 · Wieringermeer 93,9",
  Groningen: "Groningen 97,5",
  Fryslân: "Jirnsum 92,2 · Smilde 92,5",
  Drenthe: "Smilde 90,8 · Emmen 99,3",
  Overijssel:
    "Hengelo 89,4 · Markelo 95,6 · Deventer 97,9 · Zwollekerspel 99,4",
  Flevoland: "Lelystad 89,8",
  Gelderland:
    "Arnhem 88,9 · Ugchelen 103,5 · Ruurlo 90,4 · Megen 89,1 · Zaltbommel 99,6",
  Utrecht: "Lopik 93,1 · Rhenen 97,9",
  "Zuid-Holland":
    "Radio West in Den Haag 89,3 en Leiden 88,0 · Radio Rijnmond in Rotterdam 93,4",
  Zeeland: "Goes 87,9 · Vlissingen 98,4",
  "Noord-Brabant":
    "West-Brabant 91,0 · Midden-Brabant 91,9 · Noordoost-Brabant 95,8 · Zuidoost-Brabant 87,6",
  Limburg: "Roermond 100,3 · Emmaberg 95,3",
};
