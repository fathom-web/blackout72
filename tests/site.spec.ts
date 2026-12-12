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
