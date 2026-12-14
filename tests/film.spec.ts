import { test, expect, type Page } from "@playwright/test";

function monitor(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  return errors;
}

test("één klok voor illustratie, tekst, pauze, tempo en opnieuw beginnen", async ({
  page,
}) => {
  const errors = monitor(page);
  await page.goto("/#tijdlijn");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const film = page.locator(".spread");
  const slider = page.getByRole("slider");
  const light = page.locator('[data-part="light"]');
  await expect(light).toHaveAttribute("opacity", "0.19");
  const initial = await film.innerHTML();
  await button("Start stroomuitval").click();
  await expect(button("Pauze")).toBeVisible();
  await expect(light).toHaveAttribute("opacity", "0");
  await expect
    .poll(async () => Number(await slider.inputValue()))
    .toBeGreaterThanOrEqual(1);
  await button("Pauze").click();
  const paused = await film.innerHTML();
  await page.waitForTimeout(330);
  expect(await film.innerHTML()).toEqual(paused);
  const t = Number(await slider.inputValue());
  await button("Volgend uur").click();
  await expect(slider).toHaveValue(String(t + 1));
  await button("Vorig uur").click();
  await expect(slider).toHaveValue(String(t));
  await page.getByLabel("Afspeelsnelheid").selectOption("0.5");
  await button("Hervatten").click();
  await page.waitForTimeout(750);
  await expect(slider).toHaveValue(String(t));
  await page.getByLabel("Afspeelsnelheid").selectOption("8");
  await expect
    .poll(async () => Number(await slider.inputValue()))
    .toBeGreaterThan(t + 6);
  await expect(button("Opnieuw afspelen")).toBeVisible({ timeout: 20000 });
  await expect(slider).toHaveValue("72");
  await expect(page.locator(".outcome")).toContainText(
    "Hoe kun jij je voorbereiden?",
  );
  await expect(film).toContainText("Accu leeg");
  await expect(film.locator('[data-part="phone-fill"]')).toHaveCount(0);
  await expect(film.locator('[data-part="bank-fill"]')).toHaveAttribute(
    "width",
    "0",
  );
  await expect(film.locator('[data-part="jug-fill"]')).toHaveAttribute(
    "height",
    "0",
  );
  await expect(film.locator('[data-portion][opacity="0"]')).toHaveCount(12);
  await button("Opnieuw").click();
  await expect(button("Start stroomuitval")).toBeVisible();
  expect(await film.innerHTML()).toEqual(initial);
  expect(errors).toEqual([]);
});

test("terugspoelen herstelt de hele tekening en de gekozen externe omstandigheden", async ({
  page,
}) => {
  const errors = monitor(page);
  await page.goto("/#tijdlijn");
  const scenario = page.locator(".masthead select");
  await scenario.selectOption("Geen kraanwater");
  const seek = page.getByLabel("Ga naar een moment");
  const film = page.locator(".spread");
  const part = (name: string) => film.locator('[data-part="' + name + '"]');
  await seek.selectOption("12");
  await expect(part("stream")).toHaveCount(0);
  await expect(part("cistern")).toHaveAttribute("height", "40");
  await expect(part("jug-fill")).toHaveAttribute("height", "126");
  await expect(film).toContainText("Daglicht");
  const day = await film.innerHTML();
  const read = () =>
    Promise.all(
      ["freezer", "fridge", "jug-fill", "mercury"].map((key) =>
        part(key).getAttribute(key === "mercury" ? "d" : "height"),
      ),
    );
  const values = await read();
  await seek.selectOption("24");
  await expect(part("cistern")).toHaveAttribute("height", "0");
  await expect(film).toContainText("Laadt · 20 Wh");
  await expect(film).toContainText("Nacht");
  const after = await read();
  values.forEach((value, i) => expect(after[i]).not.toBe(value));
  await seek.selectOption("12");
  expect(await film.innerHTML()).toEqual(day);
  await scenario.selectOption("Landelijke uitval");
  await expect(part("wave")).toHaveCount(1);
  await seek.selectOption("24");
  await expect(part("wave")).toHaveCount(0);
  await expect(part("stream")).toHaveAttribute("width", "6");
  await expect(film).toContainText("Geen bereik");
  await expect(film).toContainText("20%");
  await scenario.selectOption("Mobiel blijft werken");
  await expect(part("wave")).toHaveCount(3);
  await expect(film).toContainText("Bereik");
  expect(errors).toEqual([]);
});

test("offline afspelen, toetsenbord en minder beweging op een kleine telefoon", async ({
  page,
  context,
}) => {
  const errors = monitor(page);
  await page.setViewportSize({ width: 320, height: 698 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#tijdlijn");
  await page.getByRole("slider").waitFor();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  const play = page.locator(".playFilm");
  await expect(play).toBeInViewport();
  await play.press("Enter");
  await expect(page.getByRole("slider")).toHaveValue("1");
  await play.press("Space");
  await expect(page.locator(".filmTime")).toContainText(/:00/);
  await page.getByRole("slider").press("Home");
  await page.getByRole("slider").press("ArrowRight");
  await expect(page.locator(".readouts")).toHaveCount(2);
  await page.locator(".readouts button").first().press("Enter");
  await expect(page.locator(".narration")).toContainText(
    "Powerbank 20 van 20 Wh",
  );
  await expect(page.locator(".readouts strong").first()).toHaveText("96%");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  expect(errors).toEqual([]);
});
test("beide voorbeeldhuishoudens behouden gekozen winterweer en tijd", async ({
  page,
}) => {
  await page.goto("/#tijdlijn");
  await page.locator(".masthead select").selectOption("Winterkou");
  await page.getByRole("button", { name: "Vergelijken", exact: true }).click();
  await page
    .getByRole("button", { name: "Vergelijk alleen de voorbereiding" })
    .click();
  await page.getByLabel("Ga naar een moment").selectOption("24");
  const homes = page.locator(".compare section");
  for (const home of await homes.all())
    await expect(home).toContainText("-3 °C gemiddeld");
  await expect(homes.first().locator(".metrics")).toContainText("0 l");
  await expect(homes.last().locator(".metrics")).toContainText("12 l");
  await page.getByRole("button", { name: "Overzicht", exact: true }).click();
  await expect(page.locator(".masthead select")).toHaveValue("Winterkou");
  await expect(page.locator(".readouts")).toContainText("6 liter");
});

test("startpagina speelt na één klik de volledige animatie af", async ({
  page,
  context,
}) => {
  const errors = monitor(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: "Start de animatie" }).click();
  await expect(page).toHaveURL(/#simulatie$/);
  const film = page.locator(".shortFilm");
  const light = film.locator('[data-part="light"]');
  await expect(film.locator(".readouts strong")).toHaveCount(6);
  await expect(light).toHaveAttribute("opacity", "0");
  const phone = film.locator(".readouts strong").first();
  await expect(phone).not.toHaveText("100%");
  await page.getByRole("button", { name: "Pauze" }).click();
  const paused = await film.locator(".spread").innerHTML();
  await page.waitForTimeout(300);
  expect(await film.locator(".spread").innerHTML()).toEqual(paused);
  await page.getByRole("button", { name: "Ga verder" }).click();
  await expect.poll(() => film.locator(".spread").innerHTML()).not.toBe(paused);
  await page.getByText("Lijst om af te drukken").click();
  await page.getByRole("link", { name: "Bekijk de animatie" }).click();
  await expect(light).toHaveAttribute("opacity", "0.19");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Start de animatie" }).press("Enter");
  await expect(light).toHaveAttribute("opacity", "0");
  await expect(phone).not.toHaveText("100%");
  await page.getByText("Lees het stap voor stap").click();
  await page.getByText("Begin het verhaal").click();
  await page.getByRole("link", { name: "Bekijk de animatie" }).click();
  await expect(film).toBeVisible();
  expect(errors).toEqual([]);
});
