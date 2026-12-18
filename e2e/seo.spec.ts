import { expect, test } from "@playwright/test";
import { observeCache } from "./offline";

test("public routes expose their own canonical metadata before JavaScript runs", async ({
  request,
  baseURL,
}) => {
  for (const [path, heading] of [
    ["/", "宛名PDF"],
    ["/csv", "CSV作成"],
    ["/guide", "使い方"],
    ["/terms", "利用規約"],
    ["/privacy", "プライバシーポリシー"],
  ]) {
    const response = await request.get(baseURL + path);
    const html = await response.text();
    expect(response.ok()).toBeTruthy();
    expect(html).toContain(
      '<link rel="canonical" href="https://atena.takumi-tokunaga.com' +
        path +
        '">',
    );
    expect(html).toContain("<h1>" + heading + "</h1>");
    expect(html).toContain('property="og:title"');
  }
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain(
    "Sitemap: https://atena.takumi-tokunaga.com/sitemap.xml",
  );
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain(
    "<loc>https://atena.takumi-tokunaga.com/csv</loc>",
  );
});

test("offline reload preserves the canonical URL for the guide", async ({
  page,
  context,
}) => {
  const waitForCache = await observeCache(page);
  await page.goto("/guide");
  await waitForCache();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://atena.takumi-tokunaga.com/guide",
  );
});
