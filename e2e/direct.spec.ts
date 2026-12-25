import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";

async function pages(page: Page) {
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "PDFを保存" }).click();
  const pdf = await PDFDocument.load(
    await readFile(await (await download).path()),
  );
  return pdf
    .getPages()
    .map((p) =>
      [p.getWidth(), p.getHeight()].map((v) => Math.round((v * 25.4) / 72)),
    );
}

test("direct printing outputs one envelope-sized page per address", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  const canvas = page.locator('canvas[aria-label="封筒プレビュー"]');
  // Bounding box of the printed text in canvas pixels.
  const ink = () =>
    canvas.evaluate((c) => {
      const { width, height } = c as HTMLCanvasElement;
      const { data } = (c as HTMLCanvasElement)
        .getContext("2d")!
        .getImageData(0, 0, width, height);
      const xs: number[] = [],
        ys: number[] = [];
      for (let i = 0; i < data.length; i += 4)
        if (data[i + 3] && data[i] < 128) {
          xs.push((i / 4) % width);
          ys.push(Math.floor(i / 4 / width));
        }
      return [xs, ys].flatMap((v) => [
        v.reduce((a, b) => Math.min(a, b)),
        v.reduce((a, b) => Math.max(a, b)),
      ]);
    });
  await page.getByLabel("用紙サイズ").selectOption("direct");
  await expect(page.getByRole("tab", { name: "用紙配置" })).toHaveCount(0);
  await expect(canvas).toBeVisible();
  expect(await pages(page)).toEqual(Array(3).fill([120, 235]));

  await expect(page.getByLabel("郵便番号枠つきの封筒")).toBeChecked();
  await expect(page.locator("[data-postcode-box]")).toHaveCount(7);
  await expect(canvas).toBeVisible();
  const before = await ink();

  await page.getByRole("button", { name: "詳細設定" }).click();
  await expect(page.getByLabel("切り取り線")).toHaveCount(0);
  await page.getByLabel("180度回転").check();
  await expect(canvas).toBeVisible();
  // The preview stays upright whether or not the saved page is rotated.
  const near = (values: number[]) => values.map((v) => expect.closeTo(v, -0.8));
  expect(await ink()).toEqual(near(before));
  await page.getByLabel("左右の補正").selectOption("5");
  await expect(canvas).toBeVisible();
  const shift = (5 * 72 * 1.6) / 25.4;
  const [left, right, top, bottom] = before;
  expect(await ink()).toEqual(near([left + shift, right + shift, top, bottom]));

  await page.getByLabel("封筒の規格").selectOption("洋形4号");
  await expect(canvas).toBeVisible();
  expect(await pages(page)).toEqual(Array(3).fill([105, 235]));
  await page.getByLabel("郵便番号枠つきの封筒").uncheck();
  await expect(canvas).toBeVisible();
  expect(await pages(page)).toEqual(Array(3).fill([235, 105]));

  await page.getByLabel("用紙サイズ").selectOption("A4");
  await expect(page.getByLabel("郵便番号枠つきの封筒")).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "用紙配置" })).toBeVisible();
});

test("only printer adjustments are remembered after a reload", async ({
  page,
}) => {
  await page.goto("/");
  const open = async () => {
    await page.locator("input[type=file]").setInputFiles("public/sample.csv");
    await page.getByLabel("用紙サイズ").selectOption("direct");
    await page.getByRole("button", { name: "詳細設定" }).click();
  };
  await open();
  await page.getByLabel("180度回転").check();
  await page.getByLabel("上下の補正").selectOption("-1.5");
  await page.reload();
  await expect(page.getByText("CSVを選択")).toBeVisible();
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({
    printer: '{"rotate":true,"offsetX":0,"offsetY":-1.5}',
  });
  await open();
  await expect(page.getByLabel("180度回転")).toBeChecked();
  await expect(page.getByLabel("上下の補正")).toHaveValue("-1.5");
  await page.getByLabel("180度回転").uncheck();
  await page.getByLabel("上下の補正").selectOption("0");
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});
