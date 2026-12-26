import { chromium } from "playwright";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 4411 } });
const browser = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "chrome" }));
try {
  const p = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  await p.goto(server.resolvedUrls.local[0]);
  await p
    .locator(".teacher")
    .first()
    .evaluate((img) => img.decode());
  await p.addStyleTag({
    content: `
.mast .tools,.mast nav,.hero .actions,.facts,.stars{display:none}
.mast{position:absolute;left:6%;top:54px;border:0;background:transparent}
.mast .wrap{width:auto;height:auto}
.brand img{width:72px}.brand{font-size:32px}.brand small{font-size:16px}
.hero-grid{height:630px}.hero{padding:0}
.hero h1{font-size:82px;margin:24px 0 30px}
.notice{font-size:19px}
.hero .hero-copy{padding:105px 0 0}.doorways{width:470px}.door{min-height:64px;padding:9px 13px;font-size:14px}.door svg{display:none}
.portrait{height:93%;width:46%}
.lake-lily{bottom:5%;left:42%}
.grades{font-size:19px}.syllabus{font-size:18px}
.autograph b{font-size:40px}.autograph span{font-size:15px}
`,
  });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ type: "jpeg", quality: 93, path: "public/share.jpg" });
} finally {
  await browser.close();
  await server.close();
}
