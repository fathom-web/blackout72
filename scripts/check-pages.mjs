// Assert that the production entry points resolve under the published subpath.
import { setTimeout as wait } from "node:timers/promises";
import { readFileSync } from "node:fs";
const root = new URL(process.argv[2]);
const expected =
  process.env.ENTRY ||
  readFileSync("dist/index.html", "utf8").match(/src="([^"]+\.js)"/)[1];
for (let attempt = 1; attempt <= 10; attempt++) {
  try {
    const get = async (path) => {
      const response = await fetch(new URL(path, root), {
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      });
      if (!response.ok) throw Error(path + " " + response.status);
      return response;
    };
    const index = await (await get("?build=" + process.env.GITHUB_SHA)).text();
    if (!index.includes(expected))
      throw Error("Pages serveert nog een eerdere versie");
    const js = await get(expected);
    if (!js.headers.get("content-type")?.includes("javascript"))
      throw Error("JavaScript ontbreekt");
    await Promise.all(
      [
        "woning.webp",
        "raam.webp",
        "donker.webp",
        "delen.jpg",
        "avond.webp",
        "nacht.webp",
        "dag.webp",
        "foto-0.webp",
        "foto-1.webp",
        "foto-2.webp",
        "sw.js",
        "app.webmanifest",
      ].map(get),
    );
    console.log("Pages gecontroleerd", root.href, expected);
    break;
  } catch (error) {
    if (attempt === 10) throw error;
    console.warn(error.message);
    await wait(6000);
  }
}
