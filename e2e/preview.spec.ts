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
        "郵便番号,都道府県,市区町村,姓,名",
        ...["一郎", "二郎", "三郎", "四郎", "五郎", "六郎", "七郎"].map(
          (name, i) => `012345${i},見本県,見本市${i}番地,見本,${name}`,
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
      "郵便番号,都道府県,市区町村,姓,名\n0123456,見本県,見本市1,山田,太郎\n0123457,見本県,見本市2,佐藤,花子\n0123458,見本県,見本市3,鈴木,一郎",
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
      "郵便番号,都道府県,市区町村,町域,番地,姓,名\n0123456,東京都,千代田区,丸の内一丁目,2番3号,山田,太郎",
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
      "郵便番号,都道府県,市区町村,姓,名\n0123456,見本県,見本町1-2,見本,太郎\n０１２－３４５６,見本県,見本町１－２,見本,太郎",
    ),
  });
  await page.getByText("詳細設定").click();
  await page.getByRole("button", { name: "横書き" }).click();
  const save = page.getByRole("link", { name: "PDFを保存" });
  await expect(save).toBeVisible();
  await expect(page.getByText("1 / 2 枚目")).toBeVisible();
  await page.getByRole("button", { name: "次のラベル" }).click();
  await expect(page.getByText("2 / 2 枚目")).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
});

test("A4 fits three long 3 fronts and restores the upright label in the envelope", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  const label = page
    .getByLabel("封筒プレビュー", { exact: true })
    .and(page.locator("canvas"));
  const bounds = async () =>
    label.evaluate((el) => {
      const c = el as HTMLCanvasElement;
      const pixels = c
        .getContext("2d")!
        .getImageData(0, 0, c.width, c.height).data;
      let left = c.width,
        top = c.height,
        right = 0,
        bottom = 0;
      for (let y = 8; y < c.height - 8; y++)
        for (let x = 8; x < c.width - 8; x++) {
          const i = 4 * (y * c.width + x);
          if (pixels[i + 3] > 128 && pixels[i] < 128) {
            left = Math.min(left, x);
            top = Math.min(top, y);
            right = Math.max(right, x);
            bottom = Math.max(bottom, y);
          }
        }
      return [left, top, right, bottom];
    });
  await expect(label).toBeVisible();
  const rotated = await bounds();
  expect(rotated[2] - rotated[0]).toBeGreaterThan(80);
  expect(rotated[3] - rotated[1]).toBeGreaterThan(200);
  await page.getByRole("tab", { name: "用紙配置" }).click();
  await expect(page.getByText(/1枚あたり最大 3 面/)).toBeVisible();
  await expect(page.getByText(/縦 0 本・横 2 本/)).toBeVisible();
  await page.getByLabel("用紙サイズ").selectOption("A3");
  await expect(page.getByText(/1枚あたり最大 6 面/)).toBeVisible();
  await page.getByRole("tab", { name: "封筒プレビュー" }).click();
  await expect(label).toBeVisible();
  const upright = await bounds();
  upright.forEach((value, i) =>
    expect(Math.abs(value - rotated[i])).toBeLessThan(5),
  );
});
