import { test, expect } from "@playwright/test";

// Advance real browser requestAnimationFrame callbacks deterministically. These
// tests use only public keyboard controls and the rendered DOM state label.
async function openWithClock(page) {
  const start = new Date("2026-12-03T00:00:00Z");
  await page.clock.install({ time: start });
  await page.goto("./");
  await page.clock.pauseAt(new Date(start.getTime() + 2000));
  await expect(page.locator("#status")).toHaveText("TITLE");
  await page.locator("canvas").focus();
  await page.keyboard.press("Enter");
  await page.clock.runFor(500);
}

async function status(page) {
  return page.locator("#status").textContent();
}

test("production journey: keyboard contact death and Enter retry restore first street", async ({
  page,
}) => {
  await openWithClock(page);
  await page.keyboard.down("ArrowRight");
  await page.clock.runFor(1000);
  await page.keyboard.press("Space");
  await page.clock.runFor(1000);
  await page.keyboard.up("ArrowRight");
  // Wait in the first enemy patrol, without mutating game state or inventing
  // damage events. Repeated ordinary contact must reach the death screen.
  await page.clock.runFor(45000);
  await expect(page.locator("#status")).toHaveText("DEAD");
  await page.keyboard.press("Enter");
  await page.clock.runFor(500);
  await expect(page.locator("#status")).toHaveText("01 / AMBER ARCADE");
  // The distinctive skin pixels are back at the authored starting position.
  expect(
    await page.evaluate(() => {
      const data = document
        .querySelector("canvas")
        .getContext("2d")
        .getImageData(65, 410, 14, 12).data;
      let count = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i] === 242 && data[i + 1] === 198 && data[i + 2] === 157)
          count++;
      return count;
    }),
  ).toBeGreaterThan(20);
});

test("production journey: keyboard crosses three streets, wins and replays", async ({
  page,
}) => {
  test.setTimeout(60000);
  await openWithClock(page);
  const streets = ["01 / AMBER ARCADE", "02 / BLUE MARKET", "03 / LAST LIGHT"];
  for (let index = 0; index < streets.length; index++) {
    await expect(page.locator("#status")).toHaveText(streets[index]);
    await page.keyboard.down("ArrowRight");
    // Repeated distinct jump presses are a legal, deliberately simple player
    // route. Browser clocks accelerate wall time, never simulation rules.
    for (
      let tick = 0;
      tick < 200 && (await status(page)) === streets[index];
      tick++
    ) {
      await page.keyboard.press("Space");
      await page.keyboard.press("KeyX");
      await page.clock.runFor(100);
    }
    await page.keyboard.up("ArrowRight");
    await expect(page.locator("#status")).toHaveText(
      index === 2 ? "VICTORY" : "COMPLETE",
    );
    await page.keyboard.press("Enter");
    await page.clock.runFor(500);
  }
  await expect(page.locator("#status")).toHaveText(streets[0]);
});
