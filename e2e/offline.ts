import type { Page } from "@playwright/test";

export async function observeCache(page: Page) {
  await page.addInitScript(() => {
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data === "ready")
        document.documentElement.dataset.cacheReady = "true";
    });
  });
  return () =>
    page
      .locator("html[data-cache-ready=true]")
      .waitFor({ state: "attached", timeout: 14000 });
}
