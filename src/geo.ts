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
  const found = docs.find((d: { postcode: string }) =>
    d.postcode.startsWith(pc),
  );
  const place = places.find((t) => t.code === found?.gemeentecode);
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
