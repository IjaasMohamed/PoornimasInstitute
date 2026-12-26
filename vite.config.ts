import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readdirSync } from "node:fs";
const origin = (
  process.env.VITE_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "")
).replace(/\/$/, "");
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "institute-assets",
      transformIndexHtml(html, ctx) {
        // The app shares one small stylesheet. Put it in the initial response
        // to remove a blocking request on cold mobile visits.
        if (ctx.bundle) {
          const bundle = ctx.bundle;
          html = html.replace(
            /<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/g,
            (tag, key) => {
              const css = bundle[key];
              return css?.type === "asset" && typeof css.source === "string"
                ? "<style>" + css.source + "</style>"
                : tag;
            },
          );
        }
        return html.replaceAll(
          "__SITE__",
          origin ? new URL(origin).origin : "",
        );
      },
    },
  ],
  define: {
    __AUDIO__: JSON.stringify(
      readdirSync("public/audio").filter((f) =>
        /^\d\d\.(mp3|wav|m4a|ogg)$/i.test(f),
      ),
    ),
  },
  build: {
    target: "es2022",
    rolldownOptions: {
      output: {
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: "three-core", test: /three\.core\.js$/ },
            { name: "three-webgl", test: /three\.module\.js$/ },
            {
              name: "three-post",
              test: /node_modules[\\/]postprocessing[\\/]/,
            },
          ],
        },
      },
    },
  },
});
