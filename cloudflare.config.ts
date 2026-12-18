import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "atena-maker",
    compatibilityDate: "2026-12-17",
    workersDev: false,
    previewUrls: false,
    domains: ["atena.takumi-tokunaga.com"],
    assets: {
      notFoundHandling: "404-page",
      htmlHandling: "drop-trailing-slash",
    },
  },
});
