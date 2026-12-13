import { expect, test } from "vitest";
import { simulate, defaults, names, type Home } from "./engine";
const run = (hour: number, h: Partial<Home> = {}) =>
  simulate({ ...defaults, ...h }, names[0], hour);
test("Voor de uitval zijn net en router aan, bij uitval volgt het profiel", () => {
  const pre = simulate(defaults, names[0], 0, true);
  expect([pre.grid, pre.power, pre.fixedOnline, pre.events.length]).toEqual([
    true,
    true,
    true,
    0,
  ]);
  expect(run(0).power).toBe(false);
  expect(run(0, { backup: 1 }).fixedOnline).toBe(true);
});
test("telefoon gebruikt eigen energie tot 20% en laadt dan via de powerbank", () => {
  expect(run(1).percent).toBe(96);
  expect(run(24).percent).toBe(20);
  expect(run(25).charging).toBe(true);
  expect(run(25).bank).toBe(17.5);
  expect(run(30).phone).toBe(100);
  expect(run(40).bankLinked).toBe(false);
  expect(run(41).phone).toBeLessThan(100);
  expect(run(70).phone).toBe(0);
  expect(run(70).network).toBe(true);
  expect(run(24, { tower: 6 }).network).toBe(false);
  expect(run(24, { tower: 6, signalBack: 22 }).network).toBe(true);
  expect(run(20, { plugNow: true }).supply).toBe("Powerbank");
});
test("geen dubbeltelling bij kleine powerbank, noodvoeding en netherstel", () => {
  for (const bank of [0, 1.3, 8, 20, 80])
    for (const plugNow of [false, true])
      for (const phone of [0, 10, 80, 100])
        for (let t = 0; t <= 75; t += 0.5) {
          const s = run(t, { bank, plugNow, phone, backup: 1 });
          expect(s.phone * 0.15 + s.bank).toBeCloseTo(
            Math.max(0, phone * 0.15 + bank - Math.max(0, t - 5) * 0.5),
            6,
          );
        }
  expect(run(10, { bank: 0 }).phone).toBeCloseTo(66.67);
  expect(run(30, { bank: 0 }).phone).toBe(0);
  expect(run(32, { bank: 0, restore: 31 }).charging).toBe(true);
});
test("druk, druppels, voorraad en de laatste spoeling volgen de toevoer", () => {
  const h = { pressure: 2, drip: 5, tapStop: 10, tapBack: 18, draw: false };
  expect([1, 3, 7, 10, 18].map((t) => run(t, h).flow)).toEqual([3, 2, 1, 0, 3]);
  expect(run(10, h).reservoir).toBe(6);
  expect(run(12.4, h).reservoir).toBe(0);
  expect(run(18, h).reservoir).toBe(6);
  expect(run(10, h).water).toBe(12);
  expect(run(72, h).water).toBe(10);
  expect(run(72, h).depletion).toBe(Infinity);
  expect(run(0, { buildingPump: true }).flow).toBe(2);
  expect(run(0, { buildingPump: true, backup: 1 }).flow).toBe(3);
});
test("advies blijft onafhankelijk van het gekozen voorbeeldverbruik", () => {
  const s = run(24, { useWater: 4 });
  expect([s.peopleWater, s.need[3], s.water, s.daily]).toEqual([18, 6, 4, 8]);
  expect(run(72, { water: 0, food: 0 }).food).toBe(0);
  expect(run(24, { radio: true, radioHours: 24 }).radioOn).toBe(false);
});
test("de daglichtcyclus herhaalt zich drie keer, de voorraden niet", () => {
  for (const t of [0, 7, 12, 16, 20, 24])
    expect(run(t).light).toBe(run(t + 48).light);
  expect(run(72).water).toBe(0);
});
test("herstel van lagere druk en tijdelijke netwerkdruk zonder onderbreking", () => {
  const h = { pressure: 2, tapBack: 12, congestion: 1, signalBack: 10 };
  expect(run(5, h).flow).toBe(2);
  expect(run(12, h).flow).toBe(3);
  expect(run(10, h).mobile).toBe("Bereik hersteld");
  expect(run(12, { noMobile: true, restore: 6 }).charging).toBe(false);
  expect(run(1.2).reservoir).toBeCloseTo(0);
  expect(run(2.4).reservoir).toBe(6);
});
