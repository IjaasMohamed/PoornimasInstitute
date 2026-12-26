import { mediumFlow, challengeFlow } from "./medium.mjs";
import { preview } from "vite";
import { chromium } from "playwright";
import { strict as assert } from "node:assert";
import { readFileSync, mkdirSync } from "node:fs";
const policy = JSON.parse(readFileSync("vercel.json")).headers[0].headers.find(
  (h) => h.key === "Content-Security-Policy",
).value;
const server = await preview({
  preview: {
    port: 4491,
    host: "127.0.0.1",
    headers: { "Content-Security-Policy": policy },
  },
});
const origin = server.resolvedUrls.local[0].replace(/\/$/, "");
const opts = { args: ["--enable-unsafe-swiftshader"] };
const browser = await chromium
  .launch(opts)
  .catch(() => chromium.launch({ ...opts, channel: "chrome" }));
const errors = [];
let checks = 0,
  won = 0;
const letters = ["balloons", "trace", "match", "catch", "build"].map(
  (game) => "/letters/" + game,
);
const labs = ["pattern", "slide", "rocket", "planets", "odd"].map(
  (game) => "/brain-lab/" + game,
);
const pages = [
  "/",
  "/about",
  "/classes",
  "/journey",
  "/play",
  "/letters",
  "/brain-lab",
  "/join",
  "/faq",
  "/contact",
  "/parents",
  "/not-found",
  "/for-poornima",
  ...letters,
  ...labs,
  "/edexcel",
  "/brain-lab/science",
  "/brain-lab/maths",
];
mkdirSync("qa", { recursive: true });
const snap = async (p, name, fullPage = false) =>
  p.screenshot({ path: "qa/" + name + ".png", fullPage });
async function tab(width, motion = false) {
  const p = await browser.newPage({
    viewport: { width, height: width === 360 ? 800 : 880 },
    reducedMotion: motion ? "no-preference" : "reduce",
    hasTouch: width === 360,
  });
  p.setDefaultTimeout(6500);
  await p.addInitScript((enabled) => {
    if (document.startViewTransition) {
      const original = document.startViewTransition.bind(document);
      document.startViewTransition = (...args) => {
        window.sawTransition = true;
        return original(...args);
      };
    }
    window.open = (u) => {
      window.draft = u;
      return null;
    };
    Object.defineProperty(navigator, "hardwareConcurrency", {
      configurable: true,
      value: enabled ? 8 : 4,
    });
    Object.defineProperty(navigator, "deviceMemory", {
      configurable: true,
      value: enabled ? 8 : 4,
    });
  }, motion);
  await p.route("**/*", (route) => {
    const url = route.request().url();
    if (
      url.startsWith(origin + "/") ||
      url.startsWith("data:") ||
      url.startsWith("blob:")
    )
      return route.continue();
    errors.push("Unexpected external request " + url);
    return route.abort();
  });
  p.on("pageerror", (e) => errors.push(p.url() + " " + e.stack));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url() + " " + r.status());
  });
  p.on("console", (m) => {
    if (m.type() === "error")
      errors.push(p.url() + " " + m.text().slice(0, 500));
    if (m.type() === "warning") console.warn(m.text().slice(0, 180));
  });
  return p;
}
async function visit(p, slug) {
  await p.goto(origin + slug);
  await p.waitForSelector("h1", { state: "attached" });
  await p.evaluate(() => document.fonts.ready);
}
async function fits(p, slug) {
  const overflow = await p.evaluate(() => ({
    width: innerWidth,
    scroll: document.documentElement.scrollWidth,
    culprits: [...document.querySelectorAll("body *")]
      .filter((n) => n.getBoundingClientRect().right > innerWidth + 2)
      .map((n) => [n.tagName, n.className])
      .slice(0, 4),
  }));
  assert(
    overflow.scroll <= overflow.width + 1,
    slug + JSON.stringify(overflow),
  );
}
async function inspect(p, slug) {
  await visit(p, slug);
  await fits(p, slug);
  assert.equal(await p.locator("h1").count(), 1);
  assert.equal(await p.locator('a[href="/for-poornima"]').count(), 0);
  assert.equal(
    await p.locator("img").evaluateAll(async (imgs) => {
      for (const image of imgs)
        if (image.loading === "lazy") image.loading = "eager";
      await Promise.all(imgs.map((i) => i.decode()));
      return imgs.some((i) => !i.naturalWidth);
    }),
    false,
  );
  if (/^\/(letters|play|brain-lab)/.test(slug)) {
    assert.equal(
      await p
        .locator("a")
        .evaluateAll((links) =>
          links.some(
            (a) => a.origin !== location.origin || a.pathname === "/join",
          ),
        ),
      false,
    );
    assert.equal(
      (await p.locator("body").innerText()).includes("WhatsApp"),
      false,
    );
  }
  if (slug === "/") assert.equal(await p.locator(".intro").count(), 0);
  if (slug === "/for-poornima")
    assert.match(
      await p.locator("blockquote").textContent(),
      /You help so many others shine. This little universe was made for you. — Ijaas/,
    );
  if (slug === "/not-found")
    assert.equal(await p.locator("h1").innerText(), "404");
  if (slug === "/letters")
    assert.equal(await p.locator(".dictionary button").count(), 24);
  if (slug === "/faq") {
    for (const s of await p.locator("summary").all()) await s.click();
    const english =
      (await p.locator("main .medium-toggle").getAttribute("data-english")) ===
      "true";
    assert.equal(await p.locator("details[open]").count(), english ? 9 : 7);
    await fits(p, slug);
  }
  if (slug === "/contact") {
    assert.equal(await p.locator('a[href="tel:+94769274356"]').count(), 1);
    assert.equal(
      await p.locator('a[href="https://wa.me/94769274356"]').count(),
      2,
    );
    assert.equal(
      new URL(
        await p.locator('a[href*="maps/search"]').getAttribute("href"),
      ).searchParams.get("query"),
      "Siyathra Angunakolapelessa",
    );
  }
  checks++;
}
async function flow(p) {
  await visit(p, "/");
  await p.locator(".hamburger").tap();
  await p.locator('nav a[href="/journey"]').tap();
  await p.locator(".path button").last().tap();
  await p.locator(".grade-card .secondary").tap();
  await p.locator(".subject-choice").last().tap();
  await p.locator("fieldset").first().locator("button").last().tap();
  await p.locator("fieldset").last().locator("button").last().tap();
  await p.locator(".summary .primary").tap();
  await p.waitForSelector("form");
  assert.equal(await p.locator("header").count(), 1);
  assert.equal(await p.locator("main").count(), 1);
  assert.deepEqual(
    await p.locator("select").evaluateAll((nodes) => nodes.map((n) => n.value)),
    [
      "11",
      "English Medium (Edexcel syllabus)",
      "Mathematics",
      "Individual",
      "",
    ],
  );
  await p.fill("[name=student]", "Sample & Co");
  await p.fill("[name=phone]", "123");
  await p.locator("form button").tap();
  await p.waitForSelector("[role=alert]");
  assert(!(await p.evaluate(() => window.draft)));
  await p.fill("[name=phone]", "071 000 0000");
  await p.locator("form button").tap();
  const draft = new URL(await p.evaluate(() => window.draft));
  assert.equal(draft.origin + draft.pathname, "https://wa.me/94769274356");
  for (const field of [
    "Sample & Co",
    "071 000 0000",
    "11",
    "English Medium (Edexcel syllabus)",
    "Mathematics",
    "Individual",
  ])
    assert(draft.searchParams.get("text").includes(field));
  const values = await p.evaluate(() =>
    JSON.stringify([localStorage, sessionStorage, location.href]),
  );
  assert(!/Sample|071|Co\b/.test(values));
  console.log(
    "Mobile menu, grade selection, class options, validation, private WhatsApp draft passed.",
  );
}
async function winCheck(p) {
  await p.waitForSelector(".feedback.win");
  await fits(p, p.url());
  won++;
  await p.waitForFunction(
    (n) => Number(localStorage.getItem("pi.petals")) === n,
    won,
  );
  if (won === 8)
    assert.match(await p.locator(".score").innerText(), /Full Bloom/);
}
async function option(p, text) {
  for (const btn of await p.locator(".options button:enabled").all()) {
    if ((await btn.textContent()) === text) {
      await btn.tap();
      return;
    }
  }
  throw Error("Missing option " + text);
}
async function play(p) {
  await visit(p, "/parents");
  await p.locator("article button").tap();
  for (const [i, slug] of letters.entries()) {
    await visit(p, slug);
    if (i === 0 || i === 3) {
      await p
        .locator(".choices button")
        .filter({ hasNotText: "අ" })
        .first()
        .tap();
      await p.waitForSelector(".feedback.try");
      await p.locator(".choices button").filter({ hasText: "අ" }).tap();
    } else if (i === 1) {
      const canvas = p.locator(".trace canvas");
      await p.waitForFunction(() =>
        document
          .querySelector(".trace canvas")
          .getContext("2d")
          .getImageData(0, 0, 360, 360)
          .data.some((v) => v > 0),
      );
      const pt = await canvas.evaluate((el) => {
        const data = el.getContext("2d").getImageData(0, 0, 360, 360).data;
        const offset = Math.floor(
          data.findIndex((v, k) => k % 4 === 3 && v > 220) / 4,
        );
        const r = el.getBoundingClientRect();
        return [
          r.x + (((offset % 360) + 0.5) * r.width) / 360,
          r.y + ((Math.floor(offset / 360) + 3) * r.height) / 360,
        ];
      });
      await p.touchscreen.tap(...pt);
      assert(await p.locator("progress").evaluate((el) => el.value > 0));
      await canvas.focus();
      for (let j = 0; j < 120 && !(await p.locator(".win").count()); j++)
        await p.keyboard.press("Space");
    } else if (i === 2) {
      await p.locator(".pair-cues button").first().tap();
      assert.equal(await p.locator(".memory .turned").count(), 2);
      await p.waitForFunction(() => !document.querySelector(".turned"));
      const cards = p.locator(".memory button");
      const seen = new Map();
      for (let j = 0; j < 6; j += 2) {
        await cards.nth(j).tap();
        await cards.nth(j + 1).tap();
        for (const idx of [j, j + 1]) {
          const label = await cards.nth(idx).getAttribute("aria-label");
          const code = label[0];
          seen.set(code, [...(seen.get(code) || []), idx]);
        }
        await p.waitForFunction(
          () => !document.querySelector(".turned:enabled"),
        );
      }
      for (const pair of seen.values()) {
        assert.equal(pair.length, 2);
        if (await cards.nth(pair[0]).isEnabled()) {
          await cards.nth(pair[0]).tap();
          await cards.nth(pair[1]).tap();
        }
      }
    } else {
      for (const tile of ["අ", "ලි", "යා"]) await option(p, tile);
    }
    await winCheck(p);
    await p.locator(".board .primary").tap();
    assert.equal(await p.locator(".counter").textContent(), "2 / 24");
    if (i === 0) {
      await p.locator(".listen").tap();
      assert.equal(
        await p.locator(".gamebar button").getAttribute("aria-pressed"),
        "true",
      );
      await p.locator(".gamebar button").tap();
    }
    console.log(slug, "passed");
  }
  for (const [game, slug] of labs.entries()) {
    await visit(p, slug);
    for (let level = 0; level < 3; level++) {
      await p.locator(".levels button").nth(level).tap();
      if (game === 1) {
        let moves = 0;
        while (!(await p.locator(".win").count()) && moves++ < 30) {
          await p.locator(".slide-wrap .chip").tap();
          await p.locator(".sliding .hint").tap();
        }
      } else if (game === 3) {
        const answers = (
          await p.locator(".options button").allTextContents()
        ).sort((a, b) => Number(a) - Number(b));
        for (const x of answers) await option(p, x);
      } else
        await option(
          p,
          [["🌙", "9", "17"], [], ["2", "4", "1"], [], ["🌙", "5", "7"]][game][
            level
          ],
        );
      await winCheck(p);
    }
    console.log(slug, "all levels passed");
  }
  await visit(p, "/letters/trace");
  assert.equal(await p.locator(".counter").textContent(), "2 / 24");
  await visit(p, "/play");
  assert.match(await p.locator(".score").innerText(), /Full Bloom × 2/);
  await visit(p, "/parents");
  await p.locator("article button").tap();
  await visit(p, "/play");
  assert.equal(await p.evaluate(() => localStorage.getItem("pi.petals")), "0");
  assert.equal(await p.evaluate(() => localStorage.getItem("pi.rounds")), "{}");
}
async function fallback() {
  const p = await tab(390, true);
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { value: 2 });
    Object.defineProperty(window, "speechSynthesis", { value: undefined });
    Object.defineProperty(document, "startViewTransition", {
      value: undefined,
    });
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Disabled", "SecurityError");
      },
    });
  });
  const gfx = [];
  p.on("request", (r) => {
    if (/Flower-|three-core-|three-webgl-/.test(r.url())) gfx.push(r.url());
  });
  await visit(p, "/");
  await p.keyboard.press("Escape");
  await p.locator(".story").evaluate((el) => el.scrollIntoView());
  await p.waitForSelector(".lilyscene.active>img");
  await p.locator(".hero .actions .secondary").click();
  await p.locator(".worlds a").first().click();
  await p.locator(".gamegrid a").first().click();
  await p.locator(".listen").click();
  const balloon = p.locator(".choices button").filter({ hasText: "අ" });
  await balloon
    .scrollIntoViewIfNeeded({ timeout: 1800 })
    .catch(() =>
      balloon.evaluate((el) => el.scrollIntoView({ block: "center" })),
    );
  const box = await balloon.boundingBox();
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await p.waitForSelector(".feedback.win");
  assert.equal(gfx.length, 0);
  await p.close();
  console.log(
    "Low-power mode, blocked storage, visual-only cue and transition fallback passed.",
  );
}
async function motion() {
  const p = await tab(1440, true);
  await visit(p, "/");
  await p.locator(".intro button").click();
  await p.waitForSelector(".intro", { state: "detached" });
  await p.waitForTimeout(1100);
  await snap(p, "hero");
  await p
    .locator(".story")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await p.waitForSelector(".lilyscene.live canvas", { timeout: 15000 });
  await p.waitForTimeout(1700);
  await snap(p, "scroll");
  await p.evaluate(() => scrollTo(0, 0));
  await p.locator('nav a[href="/classes"]').click();
  await p.waitForSelector(".picker");
  assert(
    await p.evaluate(
      () => !document.startViewTransition || window.sawTransition,
    ),
  );
  assert.equal(await p.locator("header").count(), 1);
  assert.equal(await p.locator("main").count(), 1);
  await p.locator(".calm").click();
  await p.waitForSelector("html.calmMode");
  await visit(p, "/");
  assert.equal(await p.locator(".intro").count(), 0);
  await p.locator(".calm").click();
  await visit(p, "/for-poornima");
  await p.waitForSelector(".lilyscene.live canvas", { timeout: 15000 });
  await p.waitForTimeout(3000);
  await snap(p, "stars");
  await p.locator(".gift button").click();
  await p.waitForSelector(".lilyscene.live canvas", { timeout: 15000 });
  await p.close();
  console.log("Intro, navigation, Calm mode, WebGL, gift and replay passed.");
}
try {
  for (const width of [360, 1440]) {
    const p = await tab(width);
    for (const page of pages) await inspect(p, page);
    console.log(width, "px", pages.length, "routes passed");
    if (width === 360) {
      await flow(p);
      await play(p);
    }
    await mediumFlow(p, visit, fits);
    await challengeFlow(p, visit, fits);
    await p.close();
  }
  await fallback();
  await motion();
  assert.deepEqual(errors, []);
  console.log(checks, "route checks,", won, "game wins and no browser errors.");
} finally {
  await browser.close();
  await server.close();
  if (errors.length) console.error(errors.slice(0, 5));
}
