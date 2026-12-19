import { observeCache } from "./offline";
import { test, expect } from "@playwright/test";

test("registered addresses and drafts survive internal navigation without a download", async ({
  page,
}) => {
  const downloads: string[] = [];
  page.on("download", (d) => downloads.push(d.suggestedFilename()));
  await page.goto("/csv");
  await page.getByLabel("姓").fill("見本");
  await page
    .getByRole("combobox", { name: "郵便番号" })
    .pressSequentially("1000001");
  await expect(page.getByLabel("都道府県")).toHaveValue("東京都");
  await page.getByText("一覧に追加").click();
  await page.getByLabel("姓").fill("未登録");
  const go = page.getByRole("button", { name: "宛名PDFを作成" });
  await expect(go).toBeVisible();
  await go.click();
  await expect(page.getByRole("link", { name: "PDFを保存" })).toBeVisible();
  await expect(page.getByText("出力対象を選ぶ（1 / 1件）")).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await page.goBack();
  await expect(page.getByLabel("姓")).toHaveValue("未登録");
  await page.goForward();
  await page.getByRole("link", { name: "使い方" }).click();
  await page
    .getByRole("navigation", { name: "メイン" })
    .getByText("CSV作成")
    .click();
  await expect(page.getByLabel("姓")).toHaveValue("未登録");
  expect(downloads).toEqual([]);
  await page
    .getByRole("navigation", { name: "メイン" })
    .getByText("宛名PDF")
    .click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("クリア", { exact: true }).click();
  await expect(page.getByText("CSVを選択")).toBeVisible();
  await page
    .getByRole("navigation", { name: "メイン" })
    .getByText("CSV作成")
    .click();
  await expect(page.getByLabel("姓")).toHaveValue("");
  await expect(page.locator("ol li")).toHaveCount(0);
});

test("PDF selections and settings follow edited rows", async ({ page }) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  await page.getByLabel("封筒の規格").selectOption("角形2号");
  await page.getByText("詳細設定").click();
  await page.getByRole("button", { name: "横書き" }).click();
  await page.getByText(/出力対象を選ぶ/).click();
  await page.getByRole("checkbox", { name: /山田/ }).uncheck();
  await page.getByRole("button", { name: "住所録を編集" }).click();
  await expect(page.locator("ol li")).toHaveCount(3);
  await page
    .locator("ol li")
    .first()
    .getByRole("button", { name: "編集" })
    .click();
  await expect(page.getByLabel("都道府県")).toHaveValue("見本県");
  await expect(page.getByLabel("市区町村")).toHaveValue("見本市");
  await expect(page.getByLabel("町域")).toHaveValue("一丁目");
  await expect(page.getByLabel("番地")).toHaveValue("2番3号");
  await expect(page.getByLabel("建物名")).toHaveValue("見本ビル101");
  await page.getByLabel("番地").fill("４番５号");
  await page.getByLabel("姓").fill("編集済");
  await page.getByText("変更を反映").click();
  await page.getByRole("button", { name: "宛名PDFを作成" }).click();
  await expect(page.getByLabel("封筒の規格")).toHaveValue("角形2号");
  await page.getByText("詳細設定").click();
  await expect(page.getByRole("button", { name: "横書き" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByText(/出力対象を選ぶ/).click();
  const edited = page.getByRole("checkbox", { name: /編集済/ });
  await expect(edited).toBeVisible();
  await expect(edited).not.toBeChecked();
  await expect(page.getByRole("link", { name: "PDFを保存" })).toBeVisible();
  await page.getByRole("button", { name: "住所録を編集" }).click();
  await page
    .locator("ol li")
    .first()
    .getByRole("button", { name: "編集" })
    .click();
  await expect(page.getByLabel("番地")).toHaveValue("4番5号");
  await expect(page.getByLabel("町域")).toHaveValue("一丁目");
  await expect(page.getByLabel("建物名")).toHaveValue("見本ビル101");
});

test("failed replacement keeps the list, a new tab and a reload start empty", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/csv");
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  await page.getByRole("button", { name: "宛名PDFを作成" }).click();
  await expect(page.getByRole("link", { name: "PDFを保存" })).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({
    name: "bad.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "郵便番号,住所1,住所2,姓\n0123456,北海道見本市,ビル,山田",
    ),
  });
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByText(/出力対象を選ぶ（3 \/ 3件）/)).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  expect(
    await page.evaluate(() => [
      history.state,
      localStorage.length,
      sessionStorage.length,
    ]),
  ).toEqual([null, 0, 0]);
  const other = await context.newPage();
  await other.goto("/csv");
  await expect(
    other.getByRole("button", { name: "宛名PDFを作成" }),
  ).toBeDisabled();
  await other.close();
  await page.reload();
  await expect(page.getByText("CSVを選択")).toBeVisible();
});

test("invalid CSV rows can be repaired without saving or losing the selected side", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("input[type=file]").setInputFiles({
    name: "repair.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "郵便番号,都道府県,市区町村,姓\n0123456,見本県,見本町,",
    ),
  });
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByRole("button", { name: "裏面・差出人" }).click();
  await page.getByRole("button", { name: "住所録を編集" }).click();
  await page.locator("ol li").getByRole("button", { name: "編集" }).click();
  await page.getByLabel("姓").fill("見本");
  await page.getByRole("button", { name: "変更を反映" }).click();
  await page.getByRole("button", { name: "宛名PDFを作成" }).click();
  await expect(
    page.getByRole("button", { name: "裏面・差出人" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "PDFを保存" })).toBeVisible();
  page.once("dialog", (d) => d.dismiss());
  await page.getByText("クリア", { exact: true }).click();
  await expect(page.getByRole("link", { name: "PDFを保存" })).toBeVisible();
});

test("cached tools exchange addresses offline and warn before leaving with unsaved edits", async ({
  page,
  context,
}) => {
  const ready = await observeCache(page);
  await page.goto("/");
  await ready();
  await page.evaluate(() => delete document.documentElement.dataset.cacheReady);
  await page
    .getByRole("navigation", { name: "メイン" })
    .getByText("CSV作成")
    .click();
  await ready();
  await context.setOffline(true);
  await page.reload();
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  await page
    .locator("ol li")
    .first()
    .getByRole("button", { name: "編集" })
    .click();
  await page.getByLabel("姓").fill("変更後");
  await page.getByRole("button", { name: "変更を反映" }).click();
  await page.getByRole("button", { name: "宛名PDFを作成" }).click();
  await expect(page.getByRole("link", { name: "PDFを保存" })).toBeVisible();
  await page.getByText(/出力対象を選ぶ/).click();
  await expect(page.getByRole("checkbox", { name: /変更後/ })).toBeVisible();
  expect(
    await page.evaluate(() =>
      window.dispatchEvent(new Event("beforeunload", { cancelable: true })),
    ),
  ).toBe(false);
  await page.getByRole("button", { name: "住所録を編集" }).click();
  await expect(page.locator("ol li").first()).toContainText("変更後");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://atena.takumi-tokunaga.com/csv",
  );
});
