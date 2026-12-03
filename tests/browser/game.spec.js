import { test, expect } from "@playwright/test";
test("title, input, pause, retry, and canvas render without errors", async ({
  page,
}, testInfo) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:4173");
  await expect(page).toHaveTitle(/Lantern Mile/);
  await expect(page.locator("#status")).toHaveText("TITLE");
  await page.keyboard.press("Enter");
  await expect(page.locator("#status")).toHaveText("01 / AMBER ARCADE");
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(650);
  await page.keyboard.press("Space");
  await page.waitForTimeout(200);
  await page.keyboard.up("ArrowRight");
  await page.keyboard.press("KeyP");
  await expect(page.locator("#status")).toHaveText("PAUSED");
  await page.keyboard.press("Escape");
  await expect(page.locator("#status")).toHaveText("01 / AMBER ARCADE");
  await page.keyboard.press("KeyR");
  await expect(page.locator("#status")).toHaveText("01 / AMBER ARCADE");
  await page.screenshot({
    path: testInfo.outputPath("gameplay.png"),
    fullPage: true,
  });
  expect(errors).toEqual([]);
});
test("production model supports a complete three-street run and replay snapshots", async ({
  page,
}) => {
  await page.goto("http://localhost:4173");
  const result = await page.evaluate(async () => {
    const { createLevel, step } = await import("/src/model.js");
    let entry = { hp: 100, vapes: 0 },
      out = [];
    for (let i = 0; i < 3; i++) {
      let w = createLevel(i, entry);
      let result = "playing";
      for (let f = 0; f < 120 * 35 && result === "playing"; f++) {
        let p = w.player;
        const ahead =
          w.platforms.some((b) => b.x > p.x && b.x - p.x < 100) ||
          w.enemies.some((e) => e.hp > 0 && e.x > p.x && e.x - p.x < 125);
        result = step(
          w,
          { right: true, jump: p.grounded && ahead, attack: true },
          1 / 120,
          i,
        );
      }
      out.push({ state: result, hp: w.player.hp, x: w.player.x });
      entry = { hp: w.player.hp, vapes: w.player.vapes };
    }
    return out;
  });
  expect(result.map((x) => x.state)).toEqual([
    "complete",
    "complete",
    "victory",
  ]);
});
