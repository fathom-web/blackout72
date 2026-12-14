import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("configuratie, toetsenbord, rapport en offline herladen", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.getByText("Bekijk het stap voor stap").click();
  await page.getByText("Bekijk de bewegende tijdlijn").click();
  await page
    .getByRole("link", { name: "Pas je huishouden en begintijd aan" })
    .click();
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
      "voorbereiding",
      "pakket",
      "plan",
      "samen",
      "herstel",
      "huis",
      "simulatie",
      "simulatie/3",
      "op-papier",
      "tijdlijn",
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
      if (width !== 768) {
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
  await page.goto("/#tijdlijn");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Start stroomuitval");
  await expect(page.getByText("Net uit", { exact: true })).toBeVisible({
    timeout: 8000,
  });
  await click("Volgende gebeurtenis");
  await expect(page.getByRole("slider")).toHaveValue("6");
  await expect(page.locator(".filmTime").getByText(/02:00/)).toBeVisible();
  await click("Vorige gebeurtenis");
  await expect(page.getByRole("slider")).toHaveValue("0");
  await click("Volledig scherm");
  await click("Hervatten");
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
  await page.goto("/#tijdlijn");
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
  await page.getByRole("link", { name: "Ervaar", exact: true }).click();
  await page.getByText("Bekijk de bewegende tijdlijn").click();
  await page.getByRole("button", { name: "Wijk", exact: true }).click();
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

test("gezin · vijf personen, dier, plan en boodschappen ook offline op telefoon", async ({
  page,
  context,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByText("Bekijk het stap voor stap").click();
  await page.getByText("Bekijk de bewegende tijdlijn").click();
  await page.getByRole("button", { name: "Start stroomuitval" }).click();
  await page.getByLabel("Ga naar een moment").selectOption("24");
  await expect(page.getByRole("slider")).toHaveValue("24");
  await page.getByRole("button", { name: "Woning", exact: true }).click();
  await page.getByLabel("Koelkast", { exact: true }).click();
  await page.getByText("Doe de 72-uurscheck").click();
  await page.getByLabel("Kinderen (ook baby’s)").fill("3");
  await page.getByLabel("Huisdieren", { exact: true }).fill("1");
  await page.getByLabel("Flessenwater (liter)").fill("24");
  await page.getByLabel("Liter per dier per dag").fill("1");
  await expect(page.locator(".results")).toContainText("45 liter water");
  await expect(page.locator(".results")).toContainText(
    "Nog 21 liter voor mensen",
  );
  await expect(page.locator(".results")).toContainText(
    "nog 24 liter aanvullen",
  );
  await expect(page.locator(".results")).toContainText("€ 230");
  await page.getByText("Naar mijn noodpakket").click();
  await page.getByLabel("Eigen product").fill("Extra bril");
  await page.getByRole("button", { name: "Toevoegen" }).click();
  await expect(page.locator(".shopping")).toContainText("Extra bril");
  await page.getByText("Maak een noodplan", { exact: true }).click();
  await page.getByLabel(/Waar ontmoeten/).fill("Bij de rode brug");
  await page.getByText("Bespreek het met je buren").click();
  await page.getByLabel(/Wie deelt nieuws/).fill("Samen radio luisteren");
  await page.getByRole("link", { name: "Bekijk mijn rapport" }).click();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("main")).toContainText("Bij de rode brug");
  await expect(page.locator("main")).toContainText("Samen radio luisteren");
  await expect(page.locator(".shopping")).toContainText("Extra bril");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header")).toBeHidden();
  await expect(page.getByText("Bij de rode brug")).toBeVisible();
  await page.pdf({
    path: info.outputPath("gezin.pdf"),
    format: "A4",
    preferCSSPageSize: true,
  });
  await page.emulateMedia({ media: "screen" });
  await page.goto("/#plan");
  await expect(page.getByLabel(/Waar ontmoeten/)).toHaveValue(
    "Bij de rode brug",
  );
  await page.goto("/?bron=deel#omgeving");
  await page.getByLabel("Of kies je gemeente").selectOption("0363");
  await expect(page.getByText(/Amsterdam 88,9/)).toBeVisible();
  await expect(page.getByText(/Veiligheidsregio Amsterdam/)).toBeVisible();
});
test("alleenwonende oudere · lift en afspraken zonder smartphone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/#voorbereiding");
  await page.getByLabel("Volwassenen").fill("1");
  await page.getByLabel("Verdieping").fill("5");
  await page.getByLabel("Lift nodig").check();
  await page.getByLabel("Geen smartphone").check();
  await page.getByLabel("Medicijnen die koel").check();
  await expect(page.locator(".safety")).toContainText("verdieping 5");
  await expect(page.locator(".safety")).toContainText("apotheek");
  await expect(page.locator(".results")).toContainText("9 liter water");
  await page.goto("/#huis");
  await page
    .getByLabel("Bekijk een voorwerp")
    .selectOption({ label: "Telefoon" });
  await expect(
    page.getByRole("heading", { name: "Zonder smartphone" }),
  ).toBeVisible();
  await page.getByText("Schrijf je contactafspraken op").click();
  await expect(page.getByLabel(/Wat doen we als bellen/)).toBeVisible();
});
test("appartement en afdrukken van een leeg noodplan zonder formulier", async ({
  page,
}) => {
  await page.goto("/#tijdlijn");
  await page.locator(".simtop select").selectOption("Appartement");
  await page.getByRole("button", { name: "Water", exact: true }).click();
  await page.getByRole("slider").press("ArrowRight");
  await expect(page.getByText(/Kraan · Lagere druk mogelijk/)).toBeVisible();
  await page.goto("/#plan");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("textarea").first()).toBeHidden();
  await expect(page.getByText("Nog in te vullen").first()).toBeVisible();
});
test("eigen getallen, baby, datums, boodschappen en gegevens wissen", async ({
  page,
}) => {
  await page.goto("/#voorbereiding");
  await page.getByLabel("Baby in huis").check();
  await expect(page.getByLabel("Kinderen (ook baby’s)")).toHaveValue("1");
  await page.getByRole("button", { name: "Deze getallen kloppen" }).click();
  await expect(page.locator(".shortFields")).not.toContainText("Voorbeeld");
  await page.getByText("Naar mijn noodpakket").click();
  await page.getByLabel("Status van Zaklamp").selectOption("Nog regelen");
  await expect(
    page.locator(".shopping li").filter({ hasText: "Zaklamp" }),
  ).toHaveCount(1);
  const first = page.locator(".kitRow").filter({ hasText: "EHBO-doos" });
  await first.getByRole("checkbox").check();
  await first.locator("summary").click();
  await first.getByLabel("Houdbaar tot").fill("2000-01-01");
  await page.reload();
  await expect(first).toContainText("datum verstreken");
  await page.goto("/#over");
  page.once("dialog", (d) => d.accept());
  await page.getByText("Wis mijn invoer op dit apparaat").click();
  await expect(page.locator(".opening")).toBeVisible();
  await page.goto("/#voorbereiding");
  await expect(page.getByLabel("Kinderen (ook baby’s)")).toHaveValue("0");
  await page.goto("/#pakket");
  await expect(first).not.toContainText("datum verstreken");
});
