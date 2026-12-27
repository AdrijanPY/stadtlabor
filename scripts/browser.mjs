import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (err) => {
    errors.push(err.message);
    console.error(err);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const act = (key) =>
    page
      .locator('[data-do="' + key + '"]:visible')
      .first()
      .click();
  const nav = (key) => page.locator('nav [data-do="' + key + '"]').click();
  const snap = async (name) => {
    if (process.env.SNAPSHOTS)
      await page.screenshot({
        path: process.env.SNAPSHOTS + "/" + name + ".png",
      });
  };
  await page.goto(process.env.URL || "http://localhost:3000");
  await page.locator("#world canvas[data-engine]").waitFor();
  await act("toggle");
  await page.waitForTimeout(600);
  await snap("stadtlabor-desktop");
  assert.equal(await page.innerText("#h-sick"), "0");
  await nav("society");
  await act("demography");
  assert.match(await page.innerText("aside"), /Letzte Todesfälle/);
  await snap("sterblichkeit");
  await page.locator("[data-param=fatalViolence]").fill("10");
  await nav("society");
  await act("security");
  assert.match(await page.innerText("aside"), /Polizeibericht/);
  await page.locator("[data-param=patrols]").fill("19");
  await snap("polizei");
  await nav("society");
  await act("community");
  assert.match(await page.innerText("aside"), /Weltanschauungen/);
  await snap("gemeinden");
  await nav("society");
  await act("randomFamily");
  assert.match(await page.innerText("aside"), /Rücklagen/);
  await act("close");
  await nav("economy");
  await page.locator("[data-param=rent]").fill("160");
  assert.equal(await page.inputValue("[data-number=rent]"), "160");
  await nav("sandbox");
  await act("viruses");
  await act("newVirus");
  await page.fill("#virusName", "Nebel 7");
  await act("preset:mild");
  await page.locator("[data-param=incubation]").fill("3");
  assert.match(await page.innerText("#timeline"), /Tag 1–3/);
  await snap("virus-editor");
  await act("tab:1");
  await act("symptom:fever:2");
  await act("tab:2");
  await page.locator("[data-param=mortality]").fill("0.15");
  await page.locator("[data-param=protection]").fill("95");
  await act("tab:3");
  await page.locator("[data-param=wave]").fill("20");
  await page.locator("[data-param=wageLoss]").fill("75");

  await act("applyVirus");
  assert.match(await page.innerText("aside"), /Nebel 7/);
  assert.equal(await page.locator('[data-do="outbreak"]').count(), 0);
  await act("activate:1");
  assert.equal(await page.innerText("#h-sick"), "0");
  await act("outbreak");
  assert.equal(await page.innerText("#h-sick"), "20");
  await act("close");
  await page.waitForTimeout(500);
  await snap("personenkarte");
  const pt = await page.evaluate(() => {
    const c = document.getElementById("residentMap"),
      d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    for (let y = 290; y < 630; y++)
      for (let x = 380; x < 1100; x++) {
        const k = (y * c.width + x) * 4;
        if (d[k] > 220 && d[k + 1] < 65 && d[k + 3] > 235) return [x, y];
      }
  });
  assert(pt);
  await page.mouse.click(...pt);
  assert.match(await page.innerText("aside"), /Kontakte gestern/);
  await act("close");
  await act("clearLayer");
  await nav("health");
  await act("trace");
  assert.match(await page.innerText("aside"), /Start · #/);
  await act("close");
  await nav("health");
  await act("viruses");
  console.log("Kontaktkarte OK");
  await act("disable");
  await act("edit:1");
  await act("tab:1");
  assert.equal(
    await page.getAttribute('[data-do="symptom:fever:2"]', "aria-pressed"),
    "true",
  );
  await act("tab:2");
  assert.equal(await page.inputValue("[data-number=mortality]"), "0.15");
  await act("close");
  await act("save");
  const preset = page.waitForEvent("download");
  await act("rulesExport");
  await page.locator("#preset").setInputFiles(await (await preset).path());
  await page.getByText("Regelsatz und Virusprofile übernommen").waitFor();
  await act("store");
  await act("load");
  await act("load");
  assert.match(await page.innerText("#toast"), /geladen/);
  await nav("sandbox");
  await act("viruses");
  assert.match(await page.innerText("aside"), /Nebel 7/);
  await act("sandbox");
  await act("start");
  await page.locator("[data-param=initial]").fill("1000");
  await page.locator("[data-param=warmup]").fill("1");
  await act("restart");
  await act("restart");
  assert(Number((await page.innerText("#h-pop")).replaceAll(".", "")) < 6000);
  await nav("stats");
  await page.selectOption("#metric", "income");
  const download = page.waitForEvent("download");
  await act("csv");
  assert.equal((await download).suggestedFilename(), "stadtlabor.csv");
  await act("close");
  await act("layers");
  await act("layer:income");
  assert.match(await page.innerText("#layerName"), /Einkommen/);
  await act("layer:normal");
  await act("close");
  await page.mouse.click(620, 535);
  assert.match(await page.innerText("aside"), /Block umbauen/);
  await act("build:school");
  await act("build:school");
  assert.equal(await page.innerText("aside h2"), "Schule");
  await act("close");
  console.log("Desktop OK");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.locator("#world canvas[data-engine]").waitFor();
  await page.locator("[data-do=toggle]").tap();
  await snap("stadtlabor-mobile");
  await page.locator("nav [data-do=health]").tap();
  assert.match(await page.innerText("aside"), /Klinikbudget/);
  await snap("stadtlabor-health");
  await act("viruses");
  await act("newVirus");
  await snap("virus-mobile");
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [844, 390],
    [768, 1024],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(250);
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll("header,nav,aside,.scroll")]
        .filter(
          (x) =>
            x.scrollWidth > x.clientWidth + 1 ||
            x.getBoundingClientRect().right > innerWidth + 1 ||
            x.getBoundingClientRect().bottom > innerHeight + 1,
        )
        .map((x) => x.tagName),
    );
    assert.deepEqual(bad, [], JSON.stringify({ width, height, bad }));
  }
  console.log("Mobile OK");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
