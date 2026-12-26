import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 4518 } });
const browser = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "chrome" }));
const errors = [];
try {
  for (const [width, height] of [
    [320, 640],
    [360, 800],
    [390, 844],
    [412, 915],
    [768, 1024],
    [844, 390],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4500);
    const session = await p.context().newCDPSession(p);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      window.open = (url) => (window.draft = url);
    });
    async function visit(path) {
      await p.goto(server.resolvedUrls.local[0] + path);
      await p.waitForSelector("h1", { state: "attached" });
      await p.evaluate(() => document.fonts.ready);
    }
    async function centre(selector) {
      const target = p.locator(selector);
      await target.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await p.waitForTimeout(65);
    }
    async function point(el) {
      const r = await el.boundingBox();
      return [r.x + r.width / 2, r.y + r.height / 2];
    }
    async function drag([x, y], [a, b]) {
      const before = await p.evaluate(() => scrollY);
      const fire = (type, i) =>
        session.send("Input.dispatchTouchEvent", {
          type,
          touchPoints:
            type === "touchEnd"
              ? []
              : [{ x: x + ((a - x) * i) / 6, y: y + ((b - y) * i) / 6, id: 1 }],
        });
      await fire("touchStart", 0);
      for (let i = 1; i <= 6; i++) await fire("touchMove", i);
      await fire("touchEnd", 6);
      await p.waitForTimeout(48);
      const after = await p.evaluate(() => scrollY);
      assert(
        Math.abs(before - after) <= 1,
        "Moved during drag " + before + " -> " + after + " " + p.url(),
      );
    }
    await visit("join?medium=0");
    await p.locator(".hamburger").tap();
    await p.waitForSelector(".nav-dismiss");
    assert(await p.locator("main").evaluate((el) => el.inert));
    await p.locator(".nav-dismiss").tap();
    await p.waitForSelector(".mobile-nav", { state: "detached" });
    await p.waitForFunction(() =>
      document.activeElement?.classList.contains("hamburger"),
    );
    const name = "සෙහන්සා පෙරේරා";
    await p.locator("[name=student]").fill(name);
    const keyboardHeight = width > height ? 210 : Math.floor(height * 0.52);
    await p.setViewportSize({ width, height: keyboardHeight });
    await p.waitForTimeout(180);
    async function checkKeyboard(selector) {
      const r = await p.locator(selector).boundingBox(),
        s = await p.locator(".form-submit button").boundingBox();
      assert(
        r.y >= 0 &&
          r.y + r.height <= s.y + 1 &&
          s.y + s.height <= keyboardHeight + 1,
        "Keyboard " +
          width +
          " " +
          selector +
          " " +
          JSON.stringify({ r, s, keyboardHeight }),
      );
    }
    await checkKeyboard("[name=student]");
    await p.locator("[name=phone]").fill("076 000 0000");
    await p.waitForTimeout(180);
    await checkKeyboard("[name=phone]");
    await p.locator(".form-submit button").tap();
    await p.waitForFunction(() => !!window.draft);
    const url = new URL(await p.evaluate(() => window.draft));
    assert.equal(url.origin + url.pathname, "https://wa.me/94769274356");
    const decoded = url.searchParams.get("text");
    assert(
      decoded.includes("Student: " + name) &&
        decoded.includes("Medium: සිංහල මාධ්‍ය") &&
        !decoded.includes("�"),
    );
    assert(
      !(await p.evaluate(
        (n) =>
          JSON.stringify([
            localStorage,
            sessionStorage,
            location.href,
          ]).includes(n),
        name,
      )),
    );
    await p.setViewportSize({ width, height });
    await visit("letters/trace");
    await p.waitForSelector(".trace canvas");
    await centre(".trace canvas");
    const trace = await p.locator(".trace canvas").boundingBox();
    await drag(
      [trace.x + trace.width * 0.2, trace.y + trace.height * 0.2],
      [trace.x + trace.width * 0.78, trace.y + trace.height * 0.8],
    );
    assert(await p.locator(".trace progress").evaluate((e) => e.value > 0));
    for (const path of ["letters/build", "brain-lab/planets"]) {
      await visit(path);
      await p.waitForSelector(".slots");
      await centre(".round");
      const tiles = p.locator(".movable button");
      const choice = path.includes("build")
        ? "අ"
        : (await tiles.allTextContents()).sort((a, b) => +a - +b)[0];
      await drag(
        await point(tiles.filter({ hasText: choice }).first()),
        await point(p.locator(".slots b").first()),
      );
      assert.equal(await p.locator(".slots b").first().textContent(), choice);
      assert.equal(await p.locator(".movable button:disabled").count(), 1);
    }
    await visit("brain-lab/slide");
    await p.waitForSelector(".sliding");
    await p.locator(".slide-wrap .chip").tap();
    await centre(".sliding");
    const target = p.locator(".sliding .hint");
    const tile = await target.getAttribute("aria-label");
    const gap = await p.locator(".sliding button:disabled").evaluate((e) => {
      let b = e.getBoundingClientRect();
      return [b.x + b.width / 2, b.y + b.height / 2];
    });
    await drag(await point(target), gap);
    assert.deepEqual(
      await point(p.locator('[aria-label="' + tile + '"]')),
      gap,
    );
    await p.close();
    console.log(
      width,
      "keyboard, Sinhala draft, menu and four touch gestures passed",
    );
  }
  const p = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { value: 8 });
    Object.defineProperty(navigator, "deviceMemory", { value: 8 });
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k, ...args) {
      return k === "webgl2" ? null : original.call(this, k, ...args);
    };
  });
  await p.goto(server.resolvedUrls.local[0] + "for-poornima");
  await p.waitForSelector(".lilyscene.active img");
  await p.mouse.move(20, 20);
  await p.mouse.move(180, 330, { steps: 9 });
  assert.equal(await p.locator(".trail,.lilyscene.live").count(), 0);
  assert(
    await p.locator(".lilyscene img").evaluate((img) => img.naturalWidth > 0),
  );
  await p.close();
  assert.deepEqual(errors, []);
  console.log("Touch effects and WebGL fallback passed.");
} finally {
  await browser.close();
  await server.close();
}
