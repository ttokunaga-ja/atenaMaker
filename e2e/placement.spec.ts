import { test, expect } from "@playwright/test";

test("only the two tools have a collapsed, centered placement below the content", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["/", "/csv", "/guide", "/terms", "/privacy"]) {
    await page.goto(path);
    await page.locator("main").waitFor();
    const slot = page.locator("[data-ad-placement]");
    if (path !== "/" && path !== "/csv") {
      await expect(slot).toHaveCount(0);
      continue;
    }
    await expect(slot).toHaveAttribute(
      "data-ad-placement",
      path === "/" ? "home" : "csv",
    );
    const configuredId =
      path === "/"
        ? process.env.VITE_ADSENSE_SLOT
        : process.env.VITE_ADSENSE_SLOT_CSV;
    if (configuredId && /^[0-9]{10}$/.test(configuredId)) {
      await expect(slot).toHaveAttribute("data-ad-slot", configuredId);
    }
    await expect(
      page.locator(
        'script[src*="googlesyndication"], script[src*="fundingchoicesmessages"]',
      ),
    ).toHaveCount(0);
    await expect(slot).toBeHidden();
    await slot.evaluate((el) => {
      const sample = document.createElement("div");
      sample.style.cssText = "width: 200px; height: 60px";
      el.append(sample);
    });
    const rect = await slot.locator("div").boundingBox();
    expect(rect!.x + rect!.width / 2).toBeCloseTo(160, 0);
    await page.emulateMedia({ media: "print" });
    await expect(slot).toBeHidden();
    await page.emulateMedia({ media: "screen" });
  }
});

test("the print example and privacy information are available on their own pages", async ({
  page,
}) => {
  await page.goto("/guide");
  await expect(
    page.getByRole("heading", { name: "長形3号で試し刷り" }),
  ).toBeVisible();
  await page.goto("/privacy");
  await expect(
    page.getByRole("link", { name: "運営サイトの広告・プライバシー方針" }),
  ).toHaveAttribute("href", "https://takumi-tokunaga.com/privacy/");
});
