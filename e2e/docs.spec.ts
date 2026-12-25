import { observeCache } from "./offline";
import { expect, test } from "@playwright/test";

test("shared navigation links to the guide, terms and privacy", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "メイン" })
    .getByRole("link", { name: "使い方" })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "使い方" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "このページの目次" })
      .getByRole("link", { name: "用紙配置を確認する" }),
  ).toBeVisible();
  const docs = page.getByRole("navigation", { name: "文書" });
  await docs.getByRole("link", { name: "利用規約" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "利用規約" }),
  ).toBeVisible();
  await docs.getByRole("link", { name: "プライバシーポリシー" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "プライバシーポリシー" }),
  ).toBeVisible();
});

test("terms and privacy remain available after the document cache is ready", async ({
  context,
  page,
}) => {
  const waitForCache = await observeCache(page);
  await page.goto("/terms");
  await waitForCache();
  await expect(page.getByText("オフライン利用可")).toHaveCount(0);
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { level: 1, name: "利用規約" }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "文書" })
    .getByRole("link", { name: "プライバシーポリシー" })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "プライバシーポリシー" }),
  ).toBeVisible();
});

test("the terms link to bundled notices even offline", async ({
  page,
  context,
}) => {
  const ready = await observeCache(page);
  await page.goto("/terms");
  await ready();
  await context.setOffline(true);
  for (const [name, expected] of [
    ["ライブラリ", "papaparse"],
    ["Noto Sans JP", "SIL OPEN FONT LICENSE"],
    ["Noto Serif JP", "SIL OPEN FONT LICENSE"],
  ]) {
    const href = await page
      .getByRole("link", { name, exact: true })
      .getAttribute("href");
    const text = await page.evaluate(
      async (url) => (await fetch(url!)).text(),
      href,
    );
    expect(text.toLowerCase()).toContain(expected.toLowerCase());
  }
});

test("command-line printing is explained per OS in accordions that fit narrow screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/guide");
  for (const [name, list, print] of [
    ["Mac（ターミナル）", "lpstat -e", "PageSize=Custom.120x235mm"],
    ["Windows（PowerShell）", "Get-Printer", "paper=120mm x 235mm"],
  ]) {
    const button = page.getByRole("button", { name });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByText(list)).toBeHidden();
    await button.click();
    await expect(page.getByText(list)).toBeVisible();
    await expect(page.getByText(print)).toBeVisible();
  }
  await expect(page.getByText("Downloads/atena.pdf")).toBeVisible();
  await expect(page.getByText("Downloads\\atena.pdf")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
