import { test, expect } from "@playwright/test";

test("the envelope shows exactly the corresponding sheet pixels across columns, rows and page breaks", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "seven.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      [
        "郵便番号,住所1,氏名",
        ...["一郎", "二郎", "三郎", "四郎", "五郎", "六郎", "七郎"].map(
          (name, i) => `012345${i},見本市${i}番地,見本 ${name}`,
        ),
      ].join("\n"),
    ),
  });
  await page.getByText("詳細設定", { exact: true }).click();
  await page.getByLabel("封筒の規格").selectOption("長形4号");
  await page.getByLabel("用紙サイズ").selectOption("A3");
  await page.getByLabel("書体").selectOption("serif");
  await page.getByLabel("切り取り線").uncheck();
  const label = page.locator('canvas[aria-label="封筒プレビュー"]');
  const paper = page.locator('canvas[aria-label="用紙配置"]');
  const images = new Set<string>();
  // A3 portrait, long 4 front, corners first in a 3 x 2 grid, in mm.
  const positions = [
    [0, 0],
    [297 - 257 / 3, 0],
    [0, 238],
    [297 - 257 / 3, 238],
    [257 / 3, 0],
    [257 / 3, 238],
    [0, 0],
  ];
  for (const [i, [x, y]] of positions.entries()) {
    if (i) await page.getByRole("button", { name: "次のラベル" }).click();
    await expect(label).toBeVisible();
    await expect(page.getByText(`${i + 1} / 7 枚目`)).toBeVisible();
    const actual = await label.evaluate((c) =>
      (c as HTMLCanvasElement).toDataURL(),
    );
    images.add(actual);
    await page.getByRole("tab", { name: "用紙配置" }).click();
    await expect(paper).toBeVisible();
    const expected = await paper.evaluate(
      (c, [x, y]) => {
        const sheet = c as HTMLCanvasElement;
        const scale = (72 / 25.4) * 1.6;
        const crop = document.createElement("canvas");
        crop.width = Math.ceil((257 / 3) * scale);
        crop.height = Math.ceil(182 * scale);
        crop
          .getContext("2d")!
          .drawImage(
            sheet,
            x * scale,
            y * scale,
            (257 / 3) * scale,
            182 * scale,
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
  expect(images.size).toBe(7);
});

test("the same selected addresses can be used on both sides", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "shared.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "郵便番号,住所1,氏名\n0123456,見本市1,山田 太郎\n0123457,見本市2,佐藤 花子\n0123458,見本市3,鈴木 一郎",
    ),
  });
  await page.getByText("寸法と文字サイズ").click();
  await expect(page.getByText("ラベル 99 × 210 mm（表面中央）")).toBeVisible();
  await page.getByText(/出力対象を選ぶ/).click();
  await page.getByLabel(/2行目/).uncheck();
  await page.getByRole("button", { name: "次のラベル" }).click();
  await page.getByRole("button", { name: "裏面・差出人" }).click();
  await expect(page.getByText("2 / 2 枚目")).toBeVisible();
  await expect(page.getByLabel(/2行目/)).not.toBeChecked();
  await page.getByText("寸法と文字サイズ").click();
  await expect(page.getByText(/左から 8 mm、下から 10 mm/)).toBeVisible();
  await expect(page.getByLabel("部数")).toHaveCount(0);
  await page.getByRole("button", { name: "表面・宛名" }).click();
  await expect(page.getByText("2 / 2 枚目")).toBeVisible();
});

test("a protected address too tall for a short sender label blocks export and recovers in horizontal mode", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "sender.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "郵便番号,住所1,氏名\n0123456,東京都千代田区丸の内一丁目2番3号,山田 太郎",
    ),
  });
  await page.getByLabel("封筒の規格").selectOption("洋形2号");
  await page.getByRole("button", { name: "裏面・差出人" }).click();
  await page.getByText("詳細設定", { exact: true }).click();
  const save = page.getByRole("link", { name: "PDFを保存" });
  await expect(page.getByRole("button", { name: "縦書き" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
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
  await page.getByLabel("封筒の規格").selectOption("長形3号");
  await expect(page.getByRole("button", { name: "横書き" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("mixed postal formats are accepted together for PDF export", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "zip.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "郵便番号,住所1,氏名\n0123456,見本町1-2,見本太郎\n０１２－３４５６,見本町1-2,見本太郎",
    ),
  });
  const save = page.getByRole("link", { name: "PDFを保存" });
  await expect(save).toBeVisible();
  await expect(page.getByText("1 / 2 枚目")).toBeVisible();
  await page.getByRole("button", { name: "次のラベル" }).click();
  await expect(page.getByText("2 / 2 枚目")).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
});
