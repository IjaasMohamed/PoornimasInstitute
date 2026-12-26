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
      transformIndexHtml(html) {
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
