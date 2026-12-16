import { test, expect } from "@playwright/test";

test("the envelope shows exactly the corresponding sheet pixels across columns, rows and page breaks", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "five.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      [
        "郵便番号,住所1,氏名",
        ...["一郎", "二郎", "三郎", "四郎", "五郎"].map(
          (name, i) => `012345${i},見本市${i}番地,見本 ${name}`,
        ),
      ].join("\n"),
    ),
  });
  await page.getByLabel("書体").selectOption("serif");
  await page.getByLabel("切り取り線").uncheck();
  const label = page.locator('canvas[aria-label="封筒プレビュー"]');
  const paper = page.locator('canvas[aria-label="印刷プレビュー"]');
  const images = new Set<string>();
  // A4 portrait, long 3 front, centered 2 x 2 grid, in mm.
  const positions = [
    [15, 8.5],
    [105, 8.5],
    [15, 148.5],
    [105, 148.5],
    [15, 8.5],
  ];
  for (const [i, [x, y]] of positions.entries()) {
    if (i) await page.getByRole("button", { name: "次のラベル" }).click();
    await expect(label).toBeVisible();
    await expect(page.getByText(`${i + 1} / 5 枚目`)).toBeVisible();
    const actual = await label.evaluate((c) =>
      (c as HTMLCanvasElement).toDataURL(),
    );
    images.add(actual);
    await page.getByRole("tab", { name: "印刷プレビュー" }).click();
    await expect(paper).toBeVisible();
    const expected = await paper.evaluate(
      (c, [x, y]) => {
        const sheet = c as HTMLCanvasElement;
        const scale = (72 / 25.4) * 1.6;
        const crop = document.createElement("canvas");
        crop.width = Math.ceil(90 * scale);
        crop.height = Math.ceil(140 * scale);
        crop
          .getContext("2d")!
          .drawImage(
            sheet,
            x * scale,
            y * scale,
            90 * scale,
            140 * scale,
            0,
            0,
            crop.width,
            crop.height,
          );
        return crop.toDataURL();
      },
      [x, y],
    );
    expect(actual === expected, `label ${i + 1} should match the crop`).toBe(
      true,
    );
    await page.getByRole("tab", { name: "封筒プレビュー" }).click();
  }
  expect(images.size).toBe(5);
});

test("sender copies follow the selected recipients, including the one-copy boundary", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  await page.getByText(/印刷対象を選ぶ/).click();
  await page.getByLabel(/2行目/).uncheck();
  await page.getByRole("button", { name: "裏面・差出人" }).click();
  const repeat = page.getByLabel(/選択中の有効な宛名/);
  await repeat.check();
  await expect(page.getByLabel("部数")).toBeDisabled();
  await expect(page.getByText("1 / 1 枚目")).toBeVisible();
  await repeat.uncheck();
  await page.getByLabel("部数").fill("13");
  await expect(page.getByText("1 / 13 枚目")).toBeVisible();
  await page.getByRole("tab", { name: "印刷プレビュー" }).click();
  await expect(page.getByText("1 / 2 ページ")).toBeVisible();
  await page.getByRole("button", { name: "表面・宛名" }).click();
  await expect(page.getByText("1 / 1 枚目")).toBeVisible();
  await expect(page.getByLabel("部数")).toHaveValue("1");
});

test("a protected address too tall for a short sender label blocks export and recovers in horizontal mode", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "sender.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "種別,郵便番号,住所1,氏名\n差出人,0123456,東京都千代田区丸の内一丁目2番3号,山田 太郎",
    ),
  });
  await page.getByLabel("封筒の規格").selectOption("洋形2号");
  const save = page.getByRole("link", { name: "PDFを保存" });
  await expect(save).toBeVisible();
  await page.getByRole("button", { name: "縦書き" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "CSVの2行目がラベルに収まりません",
  );
  await expect(save).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "印刷する", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "横書き" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(save).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
});
