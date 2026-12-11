import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "peraturan-info",
    compatibilityDate: "2026-07-25",
    compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    entrypoint: "@astrojs/cloudflare/entrypoints/server",
    workersDev: false,
    previewUrls: false,
    cache: {
      enabled: true,
    },
    observability: {
      enabled: true,
    },
    assets: {
      notFoundHandling: "404-page",
    },
    env: {
      DATABASE: bindings.d1({
        name: "data-peraturan",
        id: "c665fed0-21e8-45f9-b3e0-35dbff130803",
      }),
      ASSETS: bindings.assets(),
      ADMIN_API_KEY: bindings.secret(),
      TYPESENSE_API_KEY: bindings.secret(),
      CF_ANALYTICS_API_TOKEN: bindings.secret(),
      CF_ANALYTICS_ZONE_ID: bindings.secret(),
      TYPESENSE_URL: bindings.text("https://search.kirno.id"),
      MOUTHFUL_URL: bindings.text("https://mouthful.kirno.id"),
    },
  },
});
