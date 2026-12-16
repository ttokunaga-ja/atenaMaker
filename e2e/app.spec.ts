import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
test("CSV creation, offline lookup and printing", async ({ page, context }) => {
  const requests: string[] = [];
  context.on("request", (r) => {
    if (/^https?:/.test(r.url())) requests.push(r.method() + " " + r.url());
  });
  await page.goto("/csv");
  await page.getByLabel("氏名").fill("見本太郎");
  await page.getByLabel("郵便番号").fill("1000001");
  await expect(page.getByLabel("都道府県")).toHaveValue("東京都");
  await page.getByLabel("番地").fill("1-2-3");
  await page.getByText("一覧に追加").click();
  const download = page.waitForEvent("download");
  await page.getByText("CSVをダウンロード").click();
  const data = await readFile(await (await download).path());
  expect(data.toString()).toContain("東京都千代田区千代田1-2-3");
  expect(requests.join(" ")).not.toMatch(/Print-|pdf\.worker|\.ttf/);
  await expect(
    page.getByText("オフライン利用可", { exact: true }),
  ).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await page.getByLabel("郵便番号").fill("1000001");
  await expect(page.getByLabel("都道府県")).toHaveValue("東京都");
  await context.setOffline(false);
  page.on("dialog", (d) => d.accept());
  await page.goto("/");
  await expect(
    page.getByText("オフライン利用可", { exact: true }),
  ).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "sample.csv", mimeType: "text/csv", buffer: data });
  await expect(page.locator("canvas")).toBeVisible();
  await page.getByRole("tab", { name: "印刷プレビュー" }).click();
  await expect
    .poll(() =>
      page.locator("canvas").evaluate((c) => (c as HTMLCanvasElement).width),
    )
    .toBeGreaterThan(500);
  const pdf = page.waitForEvent("download");
  await page.getByText("PDFを保存").click();
  const doc = await PDFDocument.load(await readFile(await (await pdf).path()));
  expect(doc.getPageCount()).toBe(1);
  expect(
    requests.every(
      (s) =>
        s.startsWith("GET http://localhost:4173/") &&
        !s.includes("?") &&
        !s.includes("1000001") &&
        !s.includes("%E8%A6%8B"),
    ),
  ).toBe(true);
  expect(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
  ).toBe(0);
});
test("print has no address form or dictionary and requires explicit exclusion", async ({
  page,
  context,
}) => {
  const urls: string[] = [];
  context.on("request", (r) => urls.push(r.url()));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "test.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("氏名,郵便番号,住所1\n見本,123,町\n太郎,0123456,町"),
  });
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  await page.getByLabel(/2行目/).uncheck();
  await expect(page.locator("canvas")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  expect(urls.join(" ")).not.toMatch(/postal|Builder-/);
  await page.getByText("クリア", { exact: true }).click();
  await expect(page.locator("canvas")).toHaveCount(0);
});
test("builder handles multiple candidates, editing and duplicate management", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/csv");
  await page.getByLabel("氏名").fill("架空花子");
  await page.getByLabel("番地").fill("123");
  await page.getByLabel("建物名").fill("見本ビル");
  await page.getByLabel("郵便番号").fill("４５２０９６２");
  await page.getByLabel("住所候補").selectOption({ index: 1 });
  await expect(page.getByLabel("番地")).toHaveValue("123");
  await expect(page.getByLabel("建物名")).toHaveValue("見本ビル");
  await page.getByText("一覧に追加").click();
  await page.getByText("複製", { exact: true }).click();
  await expect(page.getByText("同じ宛名が一覧にあります。")).toBeVisible();
  await page.getByText("編集", { exact: true }).last().click();
  await page.getByLabel("氏名").fill("架空次郎");
  await page.getByText("変更を反映").click();
  await page.getByLabel("2件目を上へ").click();
  await expect(page.locator("ol li").first()).toContainText("架空次郎");
  await page.getByText("削除", { exact: true }).last().click();
  await expect(page.locator("ol li")).toHaveCount(1);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.getByText("全消去").click();
  const confirmation = page.getByRole("dialog");
  await confirmation.getByText("キャンセル").click();
  await expect(page.locator("ol li")).toHaveCount(1);
  await page.getByText("全消去").click();
  await confirmation.getByText("消去する").click();
  await expect(page.locator("ol li")).toHaveCount(0);
});

test("paper and direction changes update preview and downloaded pages", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  await expect(page.getByLabel("用紙サイズ")).toHaveValue("A4");
  await expect(page.getByRole("button", { name: "縦書き" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "横書き" }).click();
  for (const [paper, w, h, pages] of [
    ["A4", 210, 297, 1],
    ["A3", 297, 420, 1],
    ["A5", 148, 210, 2],
    ["B5", 182, 257, 2],
  ] as const) {
    await page.getByLabel("用紙サイズ").selectOption(paper);
    await expect(page.getByText(paper + "用紙 " + pages + "枚")).toBeVisible();
    await page.getByRole("tab", { name: "印刷プレビュー" }).click();
    await expect
      .poll(() =>
        page
          .locator("canvas")
          .evaluateAll((c) =>
            c.length ? (c[0] as HTMLCanvasElement).width : 0,
          ),
      )
      .toBeCloseTo(((w * 72) / 25.4) * 1.6, -1);
    const download = page.waitForEvent("download");
    await page.getByText("PDFを保存").click();
    const file = await download;
    const doc = await PDFDocument.load(await readFile(await file.path()));
    expect(doc.getPageCount()).toBe(pages);
    expect((doc.getPage(0).getWidth() * 25.4) / 72).toBeCloseTo(w);
    expect((doc.getPage(0).getHeight() * 25.4) / 72).toBeCloseTo(h);
    if (testInfo.project.name === "chrome")
      await file.saveAs(testInfo.outputPath(paper + ".pdf"));
  }
  await page.getByRole("button", { name: "縦書き" }).click();
  await expect(page.locator("canvas")).toBeVisible();
});

test("shared site palette follows OS, including mobile navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(250, 250, 248)",
    { timeout: 3000 },
  );
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(0, 0, 0)",
  );
  for (const title of ["CSV作成", "使い方", "プライバシー", "宛名印刷"]) {
    await page
      .getByRole("navigation")
      .getByRole("link", { name: title })
      .click();
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(0, 0, 0)",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
  }
});

test("separate envelope sides, sheet preview, sender copies and unavailable paper", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "mixed.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "種別,氏名,郵便番号,住所1\n宛名,見本太郎,1000001,見本市1-2-3\n宛名,見本花子,1000002,見本市1-2-4\n差出人,差出太郎,0123456,見本市一丁目2番3号",
    ),
  });
  const preview = page.locator('canvas[aria-label="封筒プレビュー"]');
  await expect(preview).toBeVisible();
  await expect(page.getByText(/ラベル 90 × 140 mm/)).toBeVisible();
  await page.getByRole("button", { name: "次のラベル" }).click();
  await expect(page.getByText("2 / 2 枚目")).toBeVisible();
  await page.getByRole("button", { name: "裏面・差出人" }).click();
  await expect(page.getByText(/ラベル 45 × 90 mm/)).toBeVisible();
  await expect(page.getByText("1 / 1 枚目")).toBeVisible();
  await page.getByLabel(/選択中の有効な宛名/).check();
  await expect(page.getByText("1 / 2 枚目")).toBeVisible();
  await page.getByLabel("封筒の規格").selectOption("洋形長3号");
  await expect(page.getByRole("button", { name: "横書き" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(preview).toBeVisible();
  await page.getByRole("button", { name: "表面・宛名" }).click();
  await page.getByLabel("封筒の規格").selectOption("角形2号");
  await page.getByLabel("用紙サイズ").selectOption("A5");
  await expect(page.getByRole("alert")).toContainText("収まりません");
  await expect(page.getByText("PDFを保存")).toHaveCount(0);
  await page.getByLabel("用紙サイズ").selectOption("A4");
  await expect(preview).toBeVisible();
  await page.getByRole("tab", { name: "印刷プレビュー" }).click();
  await expect(page.getByText("1 / 2 ページ")).toBeVisible();
  await page.getByRole("button", { name: "次へ", exact: true }).click();
  await page.getByRole("tab", { name: "封筒プレビュー" }).click();
  await expect(page.getByText("2 / 2 枚目")).toBeVisible();
  await expect(preview).toBeVisible();
});
