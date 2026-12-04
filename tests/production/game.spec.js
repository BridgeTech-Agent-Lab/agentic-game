import { test, expect } from "@playwright/test";

async function courierY(page) {
  return page.evaluate(() => {
    const pixels = document
      .querySelector("canvas")
      .getContext("2d")
      .getImageData(0, 0, 960, 540).data;
    for (let y = 100; y < 448; y++) {
      for (let x = 30; x < 130; x++) {
        const i = (y * 960 + x) * 4;
        if (pixels[i] === 242 && pixels[i + 1] === 198 && pixels[i + 2] === 157)
          return y;
      }
    }
    return null;
  });
}

test("built assets load, keyboard works, pause discards input, focus loss pauses", async ({
  page,
}, testInfo) => {
  const errors = [],
    failed = [],
    external = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("requestfailed", (r) => failed.push(r.url()));
  page.on("response", (r) => {
    if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
  });
  page.on("request", (r) => {
    if (new URL(r.url()).origin !== "http://127.0.0.1:4175")
      external.push(r.url());
  });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("TITLE");
  expect(
    await page.locator('script[type="module"]').getAttribute("src"),
  ).toMatch(/^\/agentic-game\/assets\/.+\.js$/);
  expect(
    await page.locator('link[rel="stylesheet"]').getAttribute("href"),
  ).toMatch(/^\/agentic-game\/assets\/.+\.css$/);
  await page.keyboard.press("Enter");
  await expect(page.locator("#status")).toHaveText("01 / AMBER ARCADE");
  await page.waitForTimeout(400);
  const resting = await courierY(page);
  expect(resting).not.toBeNull();
  await page.keyboard.press("KeyP");
  await expect(page.locator("#status")).toHaveText("PAUSED");
  await page.keyboard.press("Space");
  await page.keyboard.press("KeyX");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(120);
  expect(await courierY(page)).toBe(resting);
  await page.keyboard.press("Space");
  await page.waitForTimeout(120);
  expect(await courierY(page)).toBeLessThan(resting - 20);
  await page.locator("summary").focus();
  await expect(page.locator("#status")).toHaveText("PAUSED");
  await page.locator("canvas").focus();
  await page.keyboard.press("Escape");
  await expect(page.locator("#status")).toHaveText("01 / AMBER ARCADE");
  await page.keyboard.press("KeyR");
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(200);
  await page.keyboard.up("ArrowRight");
  await page.keyboard.press("KeyP");
  await page.screenshot({
    path: testInfo.outputPath("production-gameplay.png"),
    fullPage: true,
  });
  expect(errors).toEqual([]);
  expect(failed).toEqual([]);
  expect(external).toEqual([]);
});

test("layout keeps page within viewport and keyboard focus can leave canvas", async ({
  page,
}) => {
  for (const width of [1280, 1024, 768, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("./");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.locator("canvas").focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("summary")).toBeFocused();
  }
});
