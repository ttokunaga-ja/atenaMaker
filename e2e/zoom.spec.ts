import { test, expect } from "@playwright/test";

test("header remains readable and usable down to a 320px viewport", async ({
  page,
}) => {
  for (const path of ["/", "/csv", "/guide", "/terms", "/privacy"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeAttached();
    await expect(page.locator("#offline")).toHaveCount(0);
    for (const width of [
      2560, 1600, 1440, 1280, 1024, 853, 640, 600, 599, 427, 320,
    ]) {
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
        expect(r.font).toBeGreaterThanOrEqual(16);
      }
      for (const item of result.slice(1)) {
        expect(item.font).toBeCloseTo(Math.min(20, Math.max(16, width / 80)));
        expect(item.height).toBeCloseTo(
          Math.min(56, Math.max(48, width * 0.035)),
          0,
        );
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
test("fit, dimension-dependent zoom limits and internal scrolling", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  const canvas = page.locator("canvas"),
    inc = page.getByLabel("プレビューを拡大"),
    dec = page.getByLabel("プレビューを縮小");
  const width = () =>
    canvas.evaluate((c) => c.parentElement!.getBoundingClientRect().width);
  for (const [w, h] of [
    [1280, 813],
    [320, 640],
    [1920, 1350],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    for (const name of ["封筒プレビュー", "用紙配置"]) {
      await page.getByRole("tab", { name }).click();
      await expect(canvas).toBeVisible();
      const envelope = name === "封筒プレビュー";
      const base = await width();
      const bounds = await canvas.evaluate((c) => {
        const outer = c.parentElement!.getBoundingClientRect();
        const label = c.getBoundingClientRect();
        return [
          label.width / outer.width,
          label.height / outer.height,
          (label.left - outer.left) / outer.width,
          (label.top - outer.top) / outer.height,
        ];
      });
      const expected = envelope
        ? [99 / 120, 210 / 235, 10.5 / 120, 12.5 / 235]
        : [1, 1, 0, 0];
      bounds.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 3));
      if (w === 1280) {
        expect(base).toBeGreaterThan(envelope ? 240 : 355);
        const bottom = await canvas.evaluate(
          (el) => el.parentElement!.getBoundingClientRect().bottom + scrollY,
        );
        expect(bottom).toBeLessThanOrEqual(h);
      }
      const minimum = Math.min(
        100,
        Math.max(50, Math.ceil(((envelope ? 240 : 320) / base) * 4) * 25),
      );
      for (let z = 100; z > minimum; z -= 25) await dec.click();
      await expect(dec).toBeDisabled();
      expect(await width()).toBeCloseTo((base * minimum) / 100, 0);
      for (let z = minimum + 25; z <= 300; z += 25) {
        await inc.click();
        expect(await width()).toBeCloseTo((base * z) / 100, 0);
      }
      await expect(inc).toBeDisabled();
      const area = page.getByLabel("プレビュー表示領域");
      expect(
        await area.evaluate((el) => el.scrollHeight > el.clientHeight),
      ).toBe(true);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(w);
      await page.getByRole("button", { name: "全体表示" }).click();
      expect(await width()).toBeCloseTo(base, 0);
      expect(await area.evaluate((el) => el.scrollLeft + el.scrollTop)).toBe(0);
    }
  }
});
