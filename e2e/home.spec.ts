import { test, expect, type Locator } from "@playwright/test";

async function drop(target: Locator, name: string) {
  await target.evaluate((el, name) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(
      new File(
        ["郵便番号,都道府県,市区町村,姓,名\n0123456,見本県,見本町,見本,太郎"],
        name,
        {
          type: "text/csv",
        },
      ),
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

test("workflow illustrations adapt to the available width", async ({
  page,
}) => {
  await page.goto("/");
  const steps = page.getByRole("list", { name: "ご利用の流れ" });
  const images = steps.locator("img");
  await expect(images).toHaveCount(4);
  await images.evaluateAll((nodes) =>
    Promise.all(nodes.map((node) => (node as HTMLImageElement).decode())),
  );
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const boxes = await images.evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect()),
    );
    expect(new Set(boxes.map((b) => b.y)).size).toBe(width === 1280 ? 1 : 2);
    expect(
      boxes.every(
        (b) => b.width >= width * 0.18 && b.left >= 0 && b.right <= width,
      ),
    ).toBe(true);
  }
});
