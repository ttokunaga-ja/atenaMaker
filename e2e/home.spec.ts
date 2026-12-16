import { test, expect, type Locator } from "@playwright/test";

async function drop(target: Locator, name: string) {
  await target.evaluate((el, name) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(
      new File(["郵便番号,住所1,氏名\n0123456,見本町,見本太郎"], name, {
        type: "text/csv",
      }),
    );
    for (const type of ["dragenter", "dragover", "drop"]) {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, "dataTransfer", { value: dataTransfer });
      el.dispatchEvent(event);
      if (type !== "dragenter" && !event.defaultPrevented)
        throw Error(type + " not handled");
    }
  }, name);
}
test("home separates the file chooser and the illustrated workflow", async ({
  page,
}) => {
  await page.goto("/");
  const main = page.getByRole("main");
  const steps = main.getByRole("list", { name: "ご利用の流れ" });
  await expect(steps.getByRole("listitem")).toHaveText([
    "入力",
    "印刷",
    "切る",
    "貼る",
  ]);
  await expect(main.getByRole("link")).toHaveCount(0);
  await expect(main).not.toContainText(
    /普通紙|専用の用紙|CSVから宛名ラベルを作成/,
  );
  let opened = 0;
  page.on("filechooser", () => opened++);
  await steps.click();
  const dialog = page.waitForEvent("filechooser");
  await main.getByRole("button", { name: /CSVを選択/ }).press("Enter");
  await dialog;
  expect(opened).toBe(1);
  await drop(steps, "addresses.CSV");
  await expect(page.locator("canvas")).toBeVisible();
  await drop(page.locator("canvas"), "replacement.csv");
  await expect(
    page.getByRole("button", { name: "replacement.csv" }),
  ).toBeVisible();
});
test("accepts files outside the drop zone and rejects non-CSV drops", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("h1").waitFor({ state: "attached" });
  await drop(page.locator("body"), "other.txt");
  await expect(page.getByRole("alert")).toContainText("CSV");
  await drop(page.getByRole("banner"), "address.csv");
  await expect(page.locator("canvas")).toBeVisible();
});
