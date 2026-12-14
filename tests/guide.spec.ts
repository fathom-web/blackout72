import { test, expect } from "@playwright/test";

test("stap voor stap zonder instellingen, tijdsdruk of internet", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: "Lees het stap voor stap" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Drie dagen zonder stroom",
  );
  await expect(page.locator("main :is(input, select)")).toHaveCount(0);
  await expect(page.locator('[data-part="light"]')).toHaveAttribute(
    "opacity",
    "0.19",
  );
  await page.getByRole("link", { name: "Begin het verhaal" }).press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Het licht gaat uit",
  );
  await expect(page.locator('[data-part="light"]')).toHaveAttribute(
    "opacity",
    "0",
  );
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  const next = page.getByRole("link", { name: "Volgende", exact: true });
  await next.click();
  await page.getByRole("link", { name: "Terug", exact: true }).click();
  await expect(page.locator(".walkStep")).toContainText("Stap 1 van 7");
  await page.goBack();
  await expect(page.locator(".walkStep")).toContainText("Stap 2 van 7");
  for (let i = 2; i <= 7; i++) {
    await expect(page.locator(".walkStep")).toContainText(
      "Stap " + i + " van 7",
    );
    await expect(page.locator("h1")).toBeFocused();
    await expect(page.locator(".walkActions .primary")).toBeInViewport({
      ratio: 1,
    });
    if (i === 3)
      await expect(page.locator(".walkTip")).toContainText(
        "9 liter per persoon",
      );
    if (i === 6)
      await expect(page.locator(".walkTip")).toContainText("leverancier");
    if (i < 7) await next.click();
  }
  await page.getByRole("link", { name: "Mijn lijst", exact: true }).click();
  await expect(page.locator(".paperList")).toContainText("9 liter water");
  await page.getByRole("button", { name: "Eén persoon meer" }).click();
  await expect(page.locator(".paperList")).toContainText("18 liter water");
  await page.evaluate(() => {
    window.print = () => (document.title = "Afdrukken");
  });
  await page.getByRole("button", { name: "Druk de lijst af" }).click();
  await expect(page).toHaveTitle("Afdrukken");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".writeHere")).toHaveCount(4);
  await expect(page.locator(".paperList")).toBeVisible();
  await expect(page.locator(".paperCount")).toBeHidden();
  await expect(page.locator("header")).toBeHidden();
});
test("leesbaar bij kleine breedte en grotere tekst", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/#stap-voor-stap");
  await page.locator(".walkTitle").waitFor();
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  for (const hash of [
    "stap-voor-stap",
    "simulatie/1",
    "simulatie/2",
    "simulatie/3",
    "simulatie/4",
    "simulatie/5",
    "simulatie/6",
    "simulatie/7",
    "op-papier",
  ]) {
    await page.goto("/#" + hash);
    await page.waitForTimeout(100);
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth),
        hash,
      )
      .toBeLessThanOrEqual(320);
  }
});
