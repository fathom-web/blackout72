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
  expect(run(20).bank).toBe(10);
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
