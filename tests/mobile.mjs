import { preview } from "vite";
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import sharp from "sharp";
const out = "qa/audit/after";
const server = await preview({ preview: { host: "127.0.0.1", port: 4516 } });
const b = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "chrome" }));
const pages = [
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
  ...["balloons", "trace", "match", "catch", "build"].map(
    (g) => "letters/" + g,
  ),
  ...["pattern", "slide", "rocket", "planets", "odd", "science", "maths"].map(
    (g) => "brain-lab/" + g,
  ),
  "edexcel",
  "edexcel?stage=1&grade=5",
  "classes?medium=1&grade=5&subject=1",
  "join?medium=1&grade=5&subject=2",
  "brain-lab/science?stage=1&topic=physics",
  "menu",
  "open-faq",
];
const metrics = () => {
  const w = document.documentElement.clientWidth,
    h = document.documentElement.scrollHeight;
  let clips = [],
    small = [],
    text = [],
    wide = [],
    targets = [],
    overlaps = [];
  const id = (e) =>
    e.tagName.toLowerCase() +
    "." +
    (e.className?.baseVal ?? e.className).toString().slice(0, 40) +
    ":" +
    (e.innerText || e.ariaLabel || e.name || "").slice(0, 28);
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (
      !el.checkVisibility() ||
      !r.width ||
      !r.height ||
      el.closest(
        "svg,.skip,[hidden],[inert],.gift h1,.subjectIcon,.orbit-ring",
      ) ||
      getComputedStyle(el).visibility === "hidden"
    )
      continue;
    if (r.left < -1 || r.right > w + 1) wide.push(id(el));
    // Measure real text against its container rather than ornamental rings or shadows.
    for (const node of el.childNodes) {
      if (
        node.nodeType !== 3 ||
        !node.textContent.trim() ||
        el.matches("option,script,style")
      )
        continue;
      const range = new Range();
      range.selectNodeContents(node);
      const box = el
        .closest(
          "button,a,summary,.summary,.grade-card,.board,.facts,.joinform,.course,.dictionary,.top,.wrap",
        )
        ?.getBoundingClientRect();
      for (const rect of range.getClientRects()) {
        if (!rect.width) continue;
        if (
          rect.left < -2 ||
          rect.right > w + 2 ||
          (box && (rect.left < box.left - 2 || rect.right > box.right + 2))
        )
          clips.push([id(el), node.textContent.slice(0, 20)]);
      }
    }
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (
      fs < 16 &&
      el.matches(
        "p,input,select,textarea,legend,label,figcaption,.joinform small,.facts small,.dictionary button",
      )
    )
      text.push([id(el), fs]);
    if (
      el.matches("button,a,input,select,summary,canvas[tabindex],[role=button]")
    ) {
      if (r.width < 47.95 || r.height < 47.95)
        small.push([id(el), Math.round(r.width), Math.round(r.height)]);
      for (const [tag, t] of targets)
        if (
          Math.min(r.right, t.right) - Math.max(r.left, t.left) > 2 &&
          Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top) > 2
        )
          overlaps.push([id(el), tag]);
      targets.push([id(el), r]);
    }
  }
  return {
    w,
    h,
    overflow: document.documentElement.scrollWidth - w,
    small,
    text,
    wide,
    clips,
    overlaps,
  };
};
let data = [],
  errors = [];
const dims = [
  [320, 640],
  [360, 800],
  [390, 844],
  [412, 915],
  [768, 1024],
  [844, 390],
  [1440, 900],
];
async function run([width, height]) {
  const dir = out + "/" + width;
  mkdirSync(dir, { recursive: true });
  const p = await b.newPage({
    viewport: { width, height },
    hasTouch: width < 1000,
    isMobile: width < 1000,
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  p.on("pageerror", (e) => errors.push([p.url(), e.message]));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push([p.url(), m.text()]);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.url(), r.status()]);
  });
  p.setDefaultTimeout(8000);
  for (const slug of pages) {
    const key = slug.replaceAll("/", "_").replace(/\?.+/, "-extra") || "home";
    await p.goto(
      server.resolvedUrls.local[0] +
        (slug === "menu" ? "" : slug === "open-faq" ? "faq" : slug),
    );
    await p.waitForSelector("h1", { state: "attached" });
    if (slug.includes("brain-lab/science") || slug.includes("brain-lab/maths"))
      await p.waitForSelector(".task-options");
    if (slug === "menu" && width < 1000) await p.locator(".hamburger").click();
    if (slug === "open-faq")
      await p
        .locator("details")
        .evaluateAll((list) => list.forEach((d) => (d.open = true)));
    await p.evaluate(async () => {
      await document.fonts.ready;
      for (const img of document.querySelectorAll("img[loading=lazy]"))
        img.loading = "eager";
      await Promise.all(
        [...document.images].map((i) => i.decode().catch(() => {})),
      );
    });
    await p.waitForTimeout(100);
    const row = await p.evaluate(metrics);
    data.push({ ...row, slug, width, key });
    const png = await p.screenshot({
      fullPage: slug !== "menu",
      animations: "disabled",
    });
    await sharp(png)
      .webp({ quality: 85 })
      .toFile(dir + "/" + key + ".webp");
  }
  await p.close();
  console.log(width, pages.length);
}
try {
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (dims.length) await run(dims.shift());
    }),
  );
  writeFileSync(
    out + "/report.json",
    JSON.stringify({ data, errors }, null, 1),
  );
  const problems = data.filter(
    (r) =>
      r.overflow ||
      r.small.length ||
      r.wide.length ||
      r.clips.length ||
      r.text.length ||
      r.overlaps.length,
  );
  console.log(
    "Captures",
    data.length,
    "errors",
    errors,
    "layout problems",
    problems.length,
  );
  if (problems.length) console.log(problems.slice(0, 3));
  assert.equal(data.length, 224);
  assert.deepEqual(errors, []);
  assert.equal(problems.length, 0);
} finally {
  await b.close();
  await server.close();
}
