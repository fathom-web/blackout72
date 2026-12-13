import { test, expect } from "vitest";
import { supplies, emptyBook } from "./preparation";
import { defaults } from "./engine";
import { landmarks } from "./Story";
test("controlelijst toont tekorten en controledata ook bij afgevinkte voorraad", () => {
  const rows = supplies(
    defaults,
    {
      ...emptyBook,
      items: { food: { state: "Geregeld" }, wash: { date: "2000-01-01" } },
    },
    [],
  );
  expect(rows.find((r) => r.id === "food")?.status).toBe("Nog regelen");
  expect(rows.find((r) => r.id === "wash")?.status).toBe(
    "Extra aandacht nodig",
  );
  expect(rows.some((r) => r.id === "pets")).toBe(false);
});
test("de volgende ochtend past bij de begintijd", () => {
  for (const h of [8, 20, 23])
    expect(
      (h + landmarks(h).find((e) => e.title === "De volgende ochtend")!.at) %
        24,
    ).toBe(8);
});
import { places, station, frequencies } from "./geo";
import { sources } from "./sources";
test("elke gemeente heeft een omroep en de landelijke frequentielijst bij de bronnen", () => {
  for (const { province } of places) {
    expect(station[province]).toBeTruthy();
    expect(frequencies[province]).toMatch(/\d{2,3},\d/);
  }
  expect(sources.radio.url).toMatch(
    /^https:\/\/www\.denkvooruit\.nl\/.+\/radio$/,
  );
  expect(sources.cash.url).toContain("www.dnb.nl/");
  for (const source of Object.values(sources)) {
    expect(source.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new URL(source.url).protocol).toBe("https:");
  }
});
