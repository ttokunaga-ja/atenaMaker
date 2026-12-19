import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.use({ serviceWorkers: "block" });

test("manual entry without a street number registers in one click", async ({
  page,
}) => {
  await page.route("**/postal.json", (route) =>
    route.fulfill({ json: { date: "2026-01", addresses: {} } }),
  );
  await page.goto("/csv");
  await page.getByLabel("姓").fill("見本");
  await page.getByLabel("名", { exact: true }).fill("花子");
  await page
    .getByRole("combobox", { name: "郵便番号" })
    .pressSequentially("0000000");
  await expect(page.getByText(/該当する住所がありません/)).toBeVisible();
  await page.getByLabel("都道府県").fill("東京都");
  await page.getByLabel("市区町村").fill("千代田区");
  await page.getByLabel("町域").fill("千代田");
  await page.getByRole("button", { name: "一覧に追加" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("ol li")).toHaveCount(1);
  await expect(page.locator("ol li")).toContainText("〒000-0000");
  await expect(page.locator("ol li")).toContainText("東京都千代田区千代田");
});

test("reimports and edits each address input type without losing address or organization data", async ({
  page,
}) => {
  const header =
    "郵便番号,都道府県,市区町村,町域,番地,建物名・部屋番号,法人名,部署名,役職名,姓,名,敬称";
  const company =
    "100-0001,東京都,千代田区,千代田,1-2-3,見本ビル3F,見本商事,総務部,,,,御中";
  const contact =
    "100-0002,東京都,千代田区,皇居外苑,2-3-4,第二ビル,見本工業,営業部,部長,見本,花子,様";
  const anotherContact =
    "100-0003,東京都,千代田区,一ツ橋,3-4-5,送付ビル,見本企画,管理部,課長,差出,太郎,";
  const individual =
    "100-0004,東京都,千代田区,大手町,4-5-6,見本荘,,,,差出,花子,";
  await page.goto("/csv");
  await page.locator('input[type="file"]').setInputFiles({
    name: "saved.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      [header, company, contact, anotherContact, individual].join("\r\n"),
    ),
  });
  const rows = page.locator("ol li");
  await expect(rows).toHaveCount(4);
  const kind = page.getByRole("group", { name: "入力種別" });
  const apply = page.getByRole("button", { name: "変更を反映" });
  const address = page.getByLabel("町域");

  await rows.nth(0).getByRole("button", { name: "編集" }).click();
  await expect(
    kind.getByRole("button", { name: "法人", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("役職名")).toHaveCount(0);
  await expect(address).toHaveValue("千代田");
  await expect(page.getByLabel("番地")).toHaveValue("1-2-3");
  await page.getByLabel("建物名・部屋番号").fill("見本ビル4F");
  await apply.click();

  await rows.nth(1).getByRole("button", { name: "編集" }).click();
  await expect(
    kind.getByRole("button", { name: "法人担当者", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("役職名")).toHaveValue("部長");
  await apply.click();

  await rows.nth(2).getByRole("button", { name: "編集" }).click();
  await expect(
    kind.getByRole("button", { name: "法人担当者", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(address).toHaveValue("一ツ橋");
  await expect(page.getByLabel("番地")).toHaveValue("3-4-5");
  await expect(page.getByLabel("敬称（任意）")).toHaveValue("");
  await page.getByLabel("部署名").fill("発送部");
  await apply.click();

  await rows.nth(3).getByRole("button", { name: "編集" }).click();
  await expect(
    kind.getByRole("button", { name: "個人", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("姓")).toHaveValue("差出");
  await expect(page.getByLabel("名", { exact: true })).toHaveValue("花子");
  await apply.click();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "CSVを保存" }).click();
  expect(await readFile(await (await download).path(), "utf8")).toBe(
    "\ufeff" +
      [
        header,
        company.replace("3F", "4F"),
        contact,
        anotherContact.replace("管理部", "発送部"),
        individual,
      ]
        .join("\r\n")
        .replace(/^100-/gm, "100"),
  );
});

test("postal dictionary failure offers a retry that fills the address", async ({
  page,
}) => {
  await page.route("**/postal.json", (route) =>
    route.fulfill({
      json: {
        date: "2026-01",
        addresses: { "1000001": [["東京都", "千代田区", "千代田"]] },
      },
    }),
  );
  await page.route("**/postal.json", (route) => route.abort(), { times: 1 });
  await page.goto("/csv");
  await page.getByRole("button", { name: "通常入力に切り替え" }).click();
  await page.getByRole("combobox", { name: "郵便番号" }).fill("1000001");
  await expect(page.getByText(/住所検索に失敗しました/)).toBeVisible();
  await page.getByRole("button", { name: "住所検索" }).click();
  await expect(page.getByLabel("都道府県")).toHaveValue("東京都");
  await expect(page.getByLabel("市区町村")).toHaveValue("千代田区");
  await expect(page.getByLabel("町域")).toHaveValue("千代田");
});

test("normalizes pasted address fields and preserves Japanese text on save and edit", async ({
  page,
}) => {
  await page.route("**/postal.json", (r) =>
    r.fulfill({
      json: {
        date: "2026-01",
        addresses: { "0123456": [["北海道", "見本市", "第２町"]] },
      },
    }),
  );
  await page.goto("/csv");
  await page.getByRole("button", { name: "通常入力に切り替え" }).click();
  const zip = page.getByRole("combobox", { name: "郵便番号" });
  await zip.fill("〒 ０１２−３４５６　");
  await expect(zip).toHaveValue("0123456");
  await expect(page.getByLabel("町域")).toHaveValue("第2町");
  await expect(page.getByRole("main")).not.toContainText(
    /住所を入力しました|必要に応じて|表面・宛名のPDFで使用|日本郵便|フォームから追加するか/,
  );
  await expect(page.locator("form").getByRole("status")).toHaveCount(0);
  await page.getByLabel("町域").fill("修正町");
  await zip.press("8");
  await zip.press("a");
  await expect(zip).toHaveValue("0123456");
  await expect(page.getByLabel("町域")).toHaveValue("修正町");
  await page.getByLabel("町域").fill("第２町");
  await page.getByLabel("番地").fill("１－２ー３");
  await expect(page.getByLabel("番地")).toHaveValue("1-2-3");
  await page.getByLabel("建物名").fill("コーポＡ棟１０１号室");
  await expect(page.getByLabel("建物名")).toHaveValue("コーポA棟101号室");
  await page.getByLabel("姓").fill("山田");
  await page.getByLabel("名", { exact: true }).fill("Ａ");
  await page.getByText("一覧に追加").click();
  await page.getByRole("button", { name: "編集" }).click();
  await expect(zip).toHaveValue("0123456");
  const address = page.getByLabel("町域");
  await expect(page.getByLabel("都道府県")).toHaveValue("北海道");
  await expect(page.getByLabel("市区町村")).toHaveValue("見本市");
  await expect(address).toHaveValue("第2町");
  await expect(page.getByLabel("番地")).toHaveValue("1-2-3");
  await expect(page.getByLabel("建物名")).toHaveValue("コーポA棟101号室");
  await address.fill("第３町");
  await page.getByLabel("番地").fill("２‐３");
  await expect(address).toHaveValue("第3町");
  await page.getByText("変更を反映").click();
  const file = page.waitForEvent("download");
  await page.getByText("CSVを保存").click();
  expect(await readFile(await (await file).path(), "utf8")).toContain(
    "0123456,北海道,見本市,第3町,2-3,コーポA棟101号室,,,,山田,Ａ,",
  );
});

test("postal IME keydown and committed text insert only once", async ({
  page,
}) => {
  await page.goto("/csv");
  await page.getByRole("button", { name: "通常入力に切り替え" }).click();
  const zip = page.getByRole("combobox", { name: "郵便番号" });
  await expect(zip).toHaveAttribute("inputmode", "numeric");
  await expect(zip).toHaveAttribute("autocorrect", "off");
  await expect(zip).toHaveAttribute("autocomplete", "off");
  await expect(zip).toHaveAttribute("spellcheck", "false");
  const key = { code: "Digit0", key: "Process", cancelable: true };
  await zip.focus();
  await zip.dispatchEvent("keydown", key);
  await page.keyboard.insertText("０");
  await expect(zip).toHaveValue("0");
  await zip.dispatchEvent("keydown", {
    code: "Digit1",
    key: "１",
    cancelable: true,
  });
  await page.keyboard.insertText("１");
  await expect(zip).toHaveValue("01");
  const street = page.getByLabel("番地");
  await street.focus();
  await street.dispatchEvent("keydown", key);
  await expect(street).toHaveValue("");
});

test("postal input filters non-digits and protects existing digits at the limit", async ({
  page,
}) => {
  await page.goto("/csv");
  await page.getByRole("button", { name: "通常入力に切り替え" }).click();
  const zip = page.getByRole("combobox", { name: "郵便番号" });
  await zip.focus();
  await page.keyboard.insertText("〒０a１Ａあ２－３#４５６７");
  await expect(zip).toHaveValue("0123456");
  await zip.press("8");
  await expect(zip).toHaveValue("0123456");
  await zip.evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 2));
  await page.keyboard.insertText("9");
  await expect(zip).toHaveValue("0123456");
  await zip.evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 4));
  await page.keyboard.insertText("a９８７");
  await expect(zip).toHaveValue("0198456");
  await expect(zip).toHaveAttribute("type", "text");
});

test("postal IME updates do not duplicate digits", async ({ page }, info) => {
  test.skip(info.project.name !== "chrome", "Chrome IME protocol");
  await page.goto("/csv");
  await page.getByRole("button", { name: "通常入力に切り替え" }).click();
  const zip = page.getByRole("combobox", { name: "郵便番号" });
  await zip.focus();
  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchKeyEvent", {
    type: "rawKeyDown",
    key: "Process",
    code: "Digit0",
    windowsVirtualKeyCode: 229,
  });
  for (const text of ["０", "０１", "０１２", "０１２３４５６"]) {
    await session.send("Input.imeSetComposition", {
      text,
      selectionStart: text.length,
      selectionEnd: text.length,
    });
  }
  await session.send("Input.insertText", { text: "０１２３４５６" });
  await expect(zip).toHaveValue("0123456");
});

test("waits for composition and preserves the caret during postal edits", async ({
  page,
}) => {
  await page.goto("/csv");
  await page.getByRole("button", { name: "通常入力に切り替え" }).click();
  const zip = page.getByRole("combobox", { name: "郵便番号" });
  await zip.focus();
  await zip.dispatchEvent("compositionstart", { data: "" });
  await zip.evaluate((el: HTMLInputElement) => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )!.set!.call(el, "０１２−５");
    el.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        isComposing: true,
        inputType: "insertCompositionText",
        data: "０１２−５",
      }),
    );
  });
  await expect(zip).toHaveValue("０１２−５");
  await zip.dispatchEvent("compositionend", { data: "０１２−５" });
  await expect(zip).toHaveValue("0125");
  await zip.press("ArrowLeft");
  await page.keyboard.insertText("－３４");
  await expect(zip).toHaveValue("012345");
  expect(await zip.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(
    5,
  );
});

test("centers equal input choices and places CSV actions in the list", async ({
  page,
}) => {
  await page.goto("/csv");
  const group = page.getByRole("group", { name: "入力種別" });
  const list = page.locator("main section");
  await expect(group).toBeVisible();
  for (const width of [1280, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    const buttons = await group.getByRole("button").evaluateAll((nodes) =>
      nodes.map((el) => {
        const r = el.getBoundingClientRect();
        return [r.width, r.height];
      }),
    );
    expect(buttons).toHaveLength(3);
    for (const [w, h] of buttons) {
      expect(Math.abs(w - buttons[0][0])).toBeLessThan(1);
      expect(h).toBe(buttons[0][1]);
      expect(h).toBeGreaterThanOrEqual(44);
    }
    for (const heading of await page.locator("main h2").all())
      await expect(heading).toHaveCSS("text-align", "center");
    const position = await group.evaluate((el) => {
      const midpoint = (n: Element) => {
        const rect = n.getBoundingClientRect();
        return rect.left + rect.width / 2;
      };
      return midpoint(el) - midpoint(el.closest("form")!);
    });
    expect(Math.abs(position)).toBeLessThan(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await expect(list.getByText("CSVを開く")).toBeVisible();
  await expect(list.getByRole("button", { name: "CSVを保存" })).toBeDisabled();
  await list.locator("input[type=file]").setInputFiles({
    name: "bad.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("無効"),
  });
  await expect(list.getByRole("alert")).toBeVisible();
  await list.locator("input[type=file]").setInputFiles("public/sample.csv");
  await expect(list.getByRole("button", { name: "CSVを保存" })).toBeEnabled();
  await expect(list.getByRole("alert")).toHaveCount(0);
});

test("list entry and drag ordering preserve the edited address", async ({
  page,
}) => {
  await page.goto("/csv");
  await page.getByRole("button", { name: "住所を追加" }).click();
  await expect(page.getByRole("combobox", { name: "郵便番号" })).toBeFocused();
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  const items = page.locator("ol li");
  await items.last().getByLabel("編集").click();
  await page.getByLabel("姓").fill("変更");
  await page.getByLabel("名", { exact: true }).fill("花子");
  await page
    .locator("ol")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  const handles = page.getByRole("button", { name: /件目を並べ替え/ });
  await handles.first().dragTo(handles.last());
  await expect(items.last()).toContainText("山田 太郎");
  await expect(
    page.getByRole("heading", { name: "2件目を編集" }),
  ).toBeVisible();
  await page.getByText("変更を反映").click();
  await expect(items.nth(1)).toContainText("変更 花子");
  await handles.last().press("ArrowUp");
  await expect(items.nth(1)).toContainText("山田 太郎");
  const download = page.waitForEvent("download");
  await page.getByText("CSVを保存").click();
  const csv = await readFile(await (await download).path(), "utf8");
  expect(csv.split(/\r?\n/)[2]).toContain("山田,太郎");
});

test("postal suggestions narrow to five distinct codes and support keyboard and pointer selection", async ({
  page,
}) => {
  const addresses = Object.fromEntries(
    [
      "0123458",
      "0123457",
      "0123456",
      "0123455",
      "0123454",
      "0123453",
      "0123461",
      "1123456",
    ].map((zip) => [zip, [["北海道", "見本市", "町" + zip.slice(-2)]]]),
  );
  addresses["0123454"].push(["北海道", "見本市", "別町"]);
  await page.route("**/postal.json", (r) => r.fulfill({ json: { addresses } }));
  await page.goto("/csv");
  const zip = page.getByRole("combobox", { name: "郵便番号" });
  const items = page.getByRole("listbox").getByRole("option");
  await zip.press("0");
  await expect(items).toHaveCount(5);
  await expect(items.first()).toContainText("〒012-3453");
  await expect(items.first()).toContainText("北海道見本市町53");
  await zip.selectText();
  await zip.pressSequentially("012346");
  await expect(items).toHaveCount(1);
  await zip.press("Escape");
  await expect(items).toHaveCount(0);
  await zip.selectText();
  await zip.pressSequentially("012345");
  await expect(items).toHaveCount(5);
  await zip.press("ArrowDown");
  await zip.press("Enter");
  await expect(zip).toHaveValue("0123453");
  await expect(page.getByLabel("町域")).toHaveValue("町53");
  await expect(items).toHaveCount(0);
  await zip.selectText();
  await zip.pressSequentially("012345");
  await items.nth(1).click();
  await expect(zip).toHaveValue("0123454");
  await expect(page.getByLabel("住所候補")).toBeVisible();
  await zip.selectText();
  await zip.pressSequentially("999");
  await expect(items).toHaveCount(0);
});

test("readonly postal editor handles IME keys once, selection, paste and undo", async ({
  page,
}) => {
  await page.goto("/csv");
  const zip = page.getByRole("combobox", { name: "郵便番号" });
  await expect(zip).toHaveJSProperty("readOnly", true);
  await zip.focus();
  await zip.dispatchEvent("keydown", {
    key: "Process",
    code: "Digit0",
    cancelable: true,
  });
  await page.keyboard.insertText("０");
  await expect(zip).toHaveValue("0");
  await zip.dispatchEvent("keydown", {
    key: "Process",
    code: "Numpad1",
    cancelable: true,
  });
  await zip.pressSequentially("111119a");
  await expect(zip).toHaveValue("0111111");
  await zip.evaluate((el: HTMLInputElement) => el.setSelectionRange(1, 4));
  await zip.press("Backspace");
  await expect(zip).toHaveValue("0111");
  await zip.press("Delete");
  await expect(zip).toHaveValue("011");
  await zip.press("Control+z");
  await expect(zip).toHaveValue("0111");
  await zip.press("Meta+Shift+z");
  await expect(zip).toHaveValue("011");
  await zip.selectText();
  await zip.evaluate((el) => {
    const ev = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(ev, "clipboardData", {
      value: { getData: () => "〒０１２-３４５６" },
    });
    el.dispatchEvent(ev);
  });
  await expect(zip).toHaveValue("0123456");
  await zip.evaluate((el: HTMLInputElement) => el.setSelectionRange(1, 4));
  expect(
    await zip.evaluate((el) => {
      const ev = new Event("cut", { bubbles: true, cancelable: true });
      let copied = "";
      Object.defineProperty(ev, "clipboardData", {
        value: {
          setData: (_: string, value: string) => {
            copied = value;
          },
        },
      });
      el.dispatchEvent(ev);
      return copied;
    }),
  ).toBe("123");
  await expect(zip).toHaveValue("0456");
  await zip.press("Meta+z");
  await expect(zip).toHaveValue("0123456");
  await page.getByRole("button", { name: "通常入力に切り替え" }).click();
  await expect(zip).toBeEditable();
  await expect(zip).toHaveValue("0123456");
  await zip.fill("1111111");
  await page.getByRole("button", { name: "数字キー入力に切り替え" }).click();
  await zip.press("Meta+z");
  await expect(zip).toHaveValue("1111111");
});

test.describe("touch postal input", () => {
  test.use({ hasTouch: true });
  test("keeps the native numeric keyboard", async ({ page }) => {
    await page.goto("/csv");
    const zip = page.getByRole("combobox", { name: "郵便番号" });
    await expect(zip).toBeEditable();
    await expect(zip).toHaveAttribute("inputmode", "numeric");
    await zip.fill("０１２-３４５６");
    await expect(zip).toHaveValue("0123456");
  });
});

test("manual address changes take precedence over a pending postal lookup", async ({
  page,
}) => {
  const request = page.waitForRequest("**/postal.json");
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/postal.json", async (route) => {
    await gate;
    await route.fulfill({
      json: { addresses: { "1000001": [["東京都", "千代田区", "千代田"]] } },
    });
  });
  await page.goto("/csv");
  await page
    .getByRole("combobox", { name: "郵便番号" })
    .pressSequentially("1000001");
  await request;
  await expect(page.getByRole("status")).toContainText("検索中");
  await page.getByLabel("町域").fill("手入力町");
  const done = page.waitForResponse("**/postal.json");
  release();
  await (await done).finished();
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.getByLabel("町域")).toHaveValue("手入力町");
  await page.getByRole("button", { name: "住所検索" }).click();
  await expect(page.getByLabel("町域")).toHaveValue("千代田");
});

test("a delayed CSV import cannot reset a street number typed after opening it", async ({
  page,
}) => {
  await page.goto("/csv");
  await page.evaluate(() => {
    const original = File.prototype.arrayBuffer;
    File.prototype.arrayBuffer = async function () {
      const gate = new Promise<void>((resolve) =>
        window.addEventListener("finish-read", () => resolve(), { once: true }),
      );
      const bytes = await original.call(this);
      await gate;
      return bytes;
    };
  });
  await page.locator("input[type=file]").setInputFiles("public/sample.csv");
  await page.getByLabel("番地").fill("12-3");
  await page.evaluate(() => window.dispatchEvent(new Event("finish-read")));
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  await expect(page.getByLabel("番地")).toHaveValue("12-3");
  await expect(page.locator("ol li")).toHaveCount(0);
});

test("both tools reject a combined name column without dropping the contact", async ({
  page,
}) => {
  for (const route of ["/", "/csv"]) {
    await page.goto(route);
    await page.locator("input[type=file]").setInputFiles({
      name: "old.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(
        "郵便番号,都道府県,市区町村,法人名,氏名\n0123456,東京都,港区,見本会社,見本太郎",
      ),
    });
    await expect(page.getByText(/未対応の列/).first()).toBeVisible();
    await expect(page.locator(route === "/" ? "canvas" : "ol li")).toHaveCount(
      0,
    );
  }
});

test("CSV addresses are normalized even when saved without editing", async ({
  page,
}) => {
  await page.goto("/csv");
  await page.locator('input[type="file"]').setInputFiles({
    name: "address.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "郵便番号,都道府県,市区町村,町域,番地,建物名・部屋番号,姓\n０１２－３４５６,見本県,見本市,見本町,１－２,コーポＡ００７号室,山田",
    ),
  });
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "CSVを保存" }).click();
  expect(await readFile(await (await download).path(), "utf8")).toContain(
    "0123456,見本県,見本市,見本町,1-2,コーポA007号室,",
  );
});
