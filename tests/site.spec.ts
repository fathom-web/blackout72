import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("configuratie, toetsenbord, rapport en offline herladen", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.getByText("Start de simulatie").click();
  await page.getByLabel("Flessenwater (liter)").fill("27");
  await page.getByText("Naar de tijdlijn").click();
  await page.getByRole("slider").press("End");
  await expect(page.getByRole("slider")).toHaveValue("72");
  await page.getByRole("button", { name: "Woning", exact: true }).click();
  await page.getByLabel("Koelkast", { exact: true }).click();
  await expect(page.getByText(/Geen meting/)).toBeVisible();
  await page.getByText("Mijn voorbereidingsrapport").click();
  await expect(
    page.getByRole("heading", { name: "Mijn voorbereidingsrapport" }),
  ).toBeVisible();
  await expect(page.getByText(/27 l en/)).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Mijn voorbereidingsrapport" }),
  ).toBeVisible();
  await expect(page.getByText(/27 l en/)).toBeVisible();
  await expect(page.getByText(/Offline ·/)).toBeVisible();
});
test("gemeentelijst en kaart zonder postcode", async ({ page }) => {
  await page.goto("/#omgeving");
  await page.getByLabel("Of kies je gemeente").selectOption("0363");
  await expect(page.getByText(/Veiligheidsregio Amsterdam/)).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  await page.getByLabel("Kaartlaag").selectOption("4");
  await expect(page.getByText(/Alleen gemeentegrenzen/)).toBeVisible();
});
for (const width of [360, 768, 1440])
  test("schermbreedte en toegankelijkheid " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 });
    for (const route of [
      "home",
      "instellen",
      "simulatie",
      "rapport",
      "omgeving",
      "kennisbank",
    ]) {
      await page.goto("/#" + route);
      await page.waitForTimeout(350);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        route,
      ).toBeLessThanOrEqual(width);
      if (width === 1440) {
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        expect
          .soft(
            violations.map((v) => [
              v.id,
              v.nodes.slice(0, 2).map((n) => n.target),
            ]),
            route,
          )
          .toEqual([]);
      }
    }
  });
test("officiële checklist op alle voorbereidingsroutes", async ({ page }) => {
  for (const hash of ["voorbereiding", "rapport", "kennisbank"]) {
    await page.goto("/#" + hash);
    const link = page.getByRole("link", { name: /Rijksoverheid/ });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute(
      "href",
      "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/veiligheidsregios-en-crisisbeheersing/wat-zit-er-in-een-noodpakket",
    );
  }
});
test("mobiele tijdlijn, uitval, gebeurtenis en object", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#simulatie");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await expect(page.getByText("Net uit", { exact: true })).toBeVisible({
    timeout: 8000,
  });
  await click("Volgende gebeurtenis");
  await expect(page.getByRole("slider")).toHaveValue("6");
  await expect(page.getByText(/02:00 · Helder/)).toBeVisible();
  await click("Vorige gebeurtenis");
  await expect(page.getByRole("slider")).toHaveValue("0");
  await click("Volledig scherm");
  await click("Afspelen");
  await page.waitForFunction(
    () =>
      Number(
        document.querySelector("input[type=range]")?.getAttribute("value"),
      ) > 0,
  );
  await click("Pauze");
  await click("Woning");
  await click("Telefoon bekijken");
  await expect(page.getByText("Vast internet", { exact: true })).toBeVisible();
  await click("Verkleinen");
  await click("Water");
  await expect(
    page.getByText(/Bekijk het officiële noodpakket/).first(),
  ).toBeVisible();
  await click("Voeding");
  await expect(page.getByText(/Illustratieve schatting/)).toBeVisible();
  await click("Vergelijken");
  await page.getByLabel("7 dagen").check();
  await page.getByRole("slider").press("End");
  await expect(page.getByRole("slider")).toHaveValue("168");
  await expect(
    page.getByText(/72 uur is een voorbereidingsperiode/),
  ).toBeVisible();
});
test("pilot blijft duidelijk herkenbaar en heeft bron", async ({ page }) => {
  await page.goto("/#omgeving");
  await page.getByLabel("Kaartlaag").selectOption("5");
  await page
    .getByRole("button", { name: "Kulturhus De Spil · Deventer", exact: true })
    .click();
  await expect(page.getByText(/Sportweg 1, 7434 RZ/)).toBeVisible();
  await expect(page.getByText(/Activering onbekend/).first()).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Gemeentelijke publicatie/ }).first(),
  ).toHaveAttribute("href", /deventer.nl/);
});
test("postcodefout en officiële link op de startpagina", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByText("Bekijk het officiële noodpakket van de Rijksoverheid"),
  ).toBeVisible();
  await page.goto("/#instellen");
  await page.route("https://api.pdok.nl/**", (r) => r.abort());
  await page.getByLabel("Postcode", { exact: true }).fill("1012 JS");
  await page.getByRole("button", { name: "Zoeken" }).click();
  await expect(page.getByText(/Geen resultaat of PDOK/)).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "1012",
  );
});
test("vergelijking gebruikt beide scenario’s en handmatige voorraad", async ({
  page,
}) => {
  await page.goto("/#simulatie");
  await page.getByRole("button", { name: "Vergelijken" }).click();
  await page.getByLabel("A · huidig").selectOption("Winterkou");
  await page.getByLabel("B · vergelijking").selectOption("Zomerhitte");
  await expect(page.locator(".compare")).toContainText("30 °C gemiddeld");
  await expect(page.locator(".compare")).toContainText("-3 °C gemiddeld");
  await page.getByRole("button", { name: "Pas voorraad B aan" }).click();
  await page.getByLabel("Water B (l)").fill("47");
  await expect(page.locator(".compare")).toContainText("47 l en");
  await page.getByText("Gegevenstabel", { exact: false }).click();
  await expect(page.getByRole("table")).toContainText("47");
});

test("lichtschakelaar, wijklocaties en uitklapbaar schema", async ({
  page,
}) => {
  await page.goto("/");
  const light = page.getByRole("switch", { name: "Stroom in de straat" });
  await light.click();
  await expect(light).not.toBeChecked();
  await page.getByRole("link", { name: "Simulatie", exact: true }).click();
  await page.getByRole("button", { name: "In de winkel" }).click();
  await expect(
    page.getByRole("heading", { name: "In de winkel" }),
  ).toBeVisible();
  await page.getByRole("slider").press("ArrowRight");
  await expect(page.getByText(/De kassa en koeling/)).toBeVisible();
  await page.getByRole("button", { name: "Wijkschema" }).click();
  await expect(
    page.getByRole("img", { name: /Nederlandse woonwijk/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sluit schema" }).click();
  await expect(
    page.getByRole("img", { name: /Nederlandse woonwijk/ }),
  ).toBeHidden();
});
