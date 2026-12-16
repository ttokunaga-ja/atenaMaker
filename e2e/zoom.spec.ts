import { test, expect } from "@playwright/test";

test("header remains readable and usable down to a 320px viewport", async ({
  page,
}) => {
  for (const path of ["/", "/csv", "/guide", "/terms", "/privacy"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeAttached();
    await expect(
      page.getByText("オフライン利用可", { exact: true }),
    ).toBeVisible();
    for (const width of [1280, 1024, 853, 640, 600, 599, 427, 320]) {
      await page.setViewportSize({ width, height: Math.round(width * 0.7) });
      const header = page.getByRole("banner");
      const links = header.getByRole("link");
      await expect(links).toHaveCount(4);
      const result = await links.evaluateAll((nodes) =>
        nodes.map((el) => {
          const b = el.getBoundingClientRect();
          return {
            width: b.width,
            height: b.height,
            font: parseFloat(getComputedStyle(el).fontSize),
            inside:
              b.left >= 0 &&
              b.right <= innerWidth &&
              b.bottom <= innerHeight &&
              el.scrollWidth <= el.clientWidth &&
              el.contains(
                document.elementFromPoint(
                  b.x + b.width / 2,
                  b.y + b.height / 2,
                ),
              ),
          };
        }),
      );
      for (const r of result) {
        expect(r.inside, path + width + JSON.stringify(r)).toBe(true);
        expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(44);
        expect(r.font).toBeGreaterThanOrEqual(width >= 600 ? 16 : 14);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBeLessThanOrEqual(width);
      if (width === 320) await expect(header).toHaveCSS("position", "static");
    }
    await expect(page.locator("footer")).toHaveCount(0);
  }
});
test("preview zoom scales only the canvas and stops at 50% and 200%", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  const canvas = page.locator("canvas");
  const inc = page.getByLabel("プレビューを拡大"),
    dec = page.getByLabel("プレビューを縮小");
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    for (const name of ["封筒プレビュー", "用紙配置"]) {
      await page.getByRole("tab", { name }).click();
      await expect(canvas).toBeVisible();
      const measure = () =>
        canvas.evaluate((el) => el.getBoundingClientRect().width);
      const base = await measure();
      let previous = 100;
      for (const level of [
        125, 150, 175, 200, 175, 150, 125, 100, 75, 50, 75, 100,
      ]) {
        await (level > previous ? inc : dec).click();
        previous = level;
        expect(Math.abs((await measure()) - (base * level) / 100)).toBeLessThan(
          1,
        );
        if (level === 200) await expect(inc).toBeDisabled();
        if (level === 50) await expect(dec).toBeDisabled();
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
    }
  }
});
