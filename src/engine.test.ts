import { expect, test, vi } from "vitest";
import { defaults, names, simulate } from "./engine";
import { lookup, missing, places, valid } from "./geo";
const run = (hour: number, extra = {}) =>
  simulate({ ...defaults, ...extra }, names[0], hour);
test("water and pet allowance, separate sanitation", () => {
  expect(run(24, { pets: 2 }).water).toBe(5);
  expect(run(24).flush).toBe(60);
  expect(run(72).water).toBe(0);
  expect(run(72).need[3]).toBe(6);
  expect(run(72).need[7]).toBe(30);
  expect(run(72, { draw: false }).water).toBe(12);
});
test("continuous portion equivalents", () => {
  expect(run(12).food).toBe(9);
  expect(run(72).food).toBe(0);
});
test("battery, transfer and recovery boundaries", () => {
  expect(run(4, { backup: 1 }).power).toBe(true);
  expect(run(5, { backup: 1 }).power).toBe(false);
  expect(run(10, { backup: 1, restore: 10 }).grid).toBe(true);
  expect(run(20, { plugNow: true }).bank).toBe(10);
  expect(run(55).phone).toBe(50);
  expect(run(168).phone).toBe(0);
});
test("no universal pressure drop or congestion", () => {
  expect(run(24).tap).not.toBe(run(24, { pressure: 12 }).tap);
  expect(run(6).mobile).not.toBe(run(6, { congestion: 0 }).mobile);
});
test("scenario replay", () => {
  for (const scenario of names) {
    const a = simulate(defaults, scenario, 36);
    simulate(defaults, scenario, 168);
    expect(simulate(defaults, scenario, 36)).toEqual(a);
  }
});
test("postcode validation", () => {
  for (const pc of ["1012", "1012 ab", "1012JS"]) expect(valid(pc)).toBe(true);
  for (const pc of ["0", "0123", "10121", "1144F", "2255 XY?"])
    expect(valid(pc)).toBe(false);
});
test("offline directory and missing locations", async () => {
  expect(places).toHaveLength(342);
  expect(places.find((t) => t.code === "0363")?.region).toBe(
    "Amsterdam-Amstelland",
  );
  expect(missing).toContain("Geen geverifieerde");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
  await expect(lookup("1012")).rejects.toThrow();
  vi.unstubAllGlobals();
});
test("Rijksoverheid cash recommendation is distinct from stock", () => {
  const s = run(72, { adults: 1, kids: 2, cash: 0 });
  expect(s.cashAdvice).toBe(130);
  expect(s.h.cash).toBe(0);
});
test("tap interruption consumes only from the selected hour", () => {
  const h = { draw: false, tapStop: 12 };
  expect(run(12, h).water).toBe(12);
  expect(run(24, h).water).toBe(9);
  expect(run(24, h).depletion).toBe(60);
  expect(run(24, { ...h, otherWater: 48, hygiene: 8 }).water).toBe(9);
  expect(run(48, { ...h, tapStop: 0, pressure: 1 }).water).toBe(12);
});
test("environment, weather, thermal bounds and recovery", () => {
  expect(run(0, { start: 23 }).light).toBeLessThan(run(0, { start: 8 }).light);
  expect(run(4, { start: 23 }).clock).toBe(3);
  expect(run(12, { start: 0, weather: "Regen" }).radiation).toBeLessThan(
    run(12, { start: 0 }).radiation,
  );
  expect(run(12, { outdoor: 0, insulation: "Goed" }).room).toBeGreaterThan(
    run(12, { outdoor: 0, insulation: "Matig" }).room,
  );
  expect(run(8, { doors: 12 }).fridge).toBeGreaterThan(
    run(8, { doors: 0 }).fridge,
  );
  expect(run(10, { backup: 2 }).fridge).toBe(4);
  expect(run(12, { restore: 8 }).freezer).toBeLessThan(
    run(8, { restore: 8 }).freezer,
  );
  for (const scenario of names)
    for (const t of [0, 1, 24, 72, 168]) {
      const a = simulate(defaults, scenario, t);
      expect(a.range[0]).toBeLessThanOrEqual(a.room);
      expect(a.range[1]).toBeGreaterThanOrEqual(a.room);
      expect(a.events.every((e) => e.at <= t)).toBe(true);
    }
});
test("network and phone have separate continuity", () => {
  expect(run(1).fixedOnline).toBe(false);
  expect(run(1).network).toBe(true);
  expect(run(4, { tower: 4 }).network).toBe(false);
  expect(run(4, { tower: 4, restore: 3 }).network).toBe(true);
  expect(run(35, { phoneWatts: 1 }).phone).toBe(0);
  expect(run(72, { bank: 120 }).phone).toBe(100);
  expect(run(12, { pets: 2, petFood: 5 }).petRemaining).toBe(3);
});
test("four and six character lookups use only the public postcode fields", async () => {
  const fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      response: { docs: [{ postcode: "1012JS", gemeentecode: "0363" }] },
    }),
  });
  vi.stubGlobal("fetch", fetch);
  try {
    for (const code of ["1012", "1012 JS"])
      expect(await lookup(code)).toBe("0363");
    expect(fetch.mock.calls[0][0]).toContain("q=1012*");
    expect(fetch.mock.calls[1][0]).toContain("q=1012JS&");
  } finally {
    vi.unstubAllGlobals();
  }
});

test("vijf personen, water voor het dier komt er apart bij", () => {
  const s = run(0, { kids: 3, pets: 1, petWater: 1, water: 24 });
  expect([s.peopleWater, s.peopleShort, s.need[3], s.cashAdvice]).toEqual([
    45, 21, 24, 230,
  ]);
});
test("zonder smartphone geen verbruik of waarschuwing voor een lege telefoon", () => {
  const s = run(72, { noMobile: true, bank: 20 });
  expect(s.bank).toBe(20);
  expect(s.events.map((e) => e.key)).not.toContain("phone");
});
test("stroom terug betekent niet dat vaste verbinding terug is", () => {
  expect(run(42, { restore: 36, fixed: false }).fixedOnline).toBe(false);
});
test("toont geen willekeurige gemeente bij een gedeeld postcodegebied", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        response: {
          docs: [
            { postcode: "1234AB", gemeentecode: "0363" },
            { postcode: "1234CD", gemeentecode: "0344" },
          ],
        },
      }),
    }),
  );
  try {
    await expect(lookup("1234")).rejects.toThrow("Meerdere gemeenten");
  } finally {
    vi.unstubAllGlobals();
  }
});
