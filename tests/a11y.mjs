import { chromium } from "playwright";
import { preview } from "vite";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const axe = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const server = await preview({ preview: { host: "127.0.0.1", port: 4489 } });
const browser = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "chrome" }));
let count = 0;
try {
  const p = await browser.newPage({
    viewport: { width: 360, height: 820 },
    reducedMotion: "reduce",
  });
  const slugs = [
    "",
    "about",
    "classes",
    "journey",
    "play",
    "letters",
    "brain-lab",
    "join",
    "faq",
    "contact",
    "parents",
    "not-found",
    "for-poornima",
    "letters/balloons",
    "letters/trace",
    "letters/match",
    "letters/build",
    "letters/catch",
    "brain-lab/pattern",
    "brain-lab/slide",
    "brain-lab/planets",
    "brain-lab/odd",
    "brain-lab/rocket",
    "edexcel",
    "brain-lab/science",
    "brain-lab/maths",
    "brain-lab/science?topic=physics",
    "edexcel?stage=1",
    "classes?medium=1",
    "journey",
    "faq",
    "join?medium=1",
    "join?medium=1&grade=4&subject=2",
    "classes?medium=1&grade=5&subject=1",
    "brain-lab/science?stage=1",
    "brain-lab/maths?stage=1",
  ];
  for (const width of [360, 1440]) {
    await p.setViewportSize({ width, height: 840 });
    for (const slug of slugs) {
      await p.goto(server.resolvedUrls.local[0] + slug);
      await p.waitForSelector("h1", { state: "attached" });
      if (/brain-lab\/(science|maths)/.test(slug))
        await p.waitForSelector(".task-options");
      await p.evaluate(() => document.fonts.ready);
      await p.addScriptTag({ content: axe });
      const result = await p.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
            },
          })
        ).violations.map((v) => [
          v.id,
          v.nodes.length,
          v.nodes[0].target,
          v.nodes[0].failureSummary,
        ]),
      );
      if (result.length) {
        count++;
        console.log(slug, result);
      }
    }
  }
  assert.equal(count, 0);
  console.log(
    "No automated WCAG 2.1 A/AA violations reported by axe on",
    2 * slugs.length,
    "initial page states.",
  );
} finally {
  await browser.close();
  await server.close();
}
