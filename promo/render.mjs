import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const FPS = 30;
const DURATION = 16.2;
const OUT = process.env.FRAMES_DIR ?? "/tmp/mf-promo-frames";
const HTML = "file://" + path.resolve("promo-9x16.html");

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(HTML, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);

const total = Math.round(FPS * DURATION);
const t0 = Date.now();
for (let i = 0; i < total; i++) {
  const t = i / FPS;
  await page.evaluate((time) => window.seek(time), t);
  await page.screenshot({ path: path.join(OUT, `f_${String(i).padStart(4, "0")}.png`) });
  if (i % 60 === 0) console.log(`[render] ${i}/${total} frames  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
await browser.close();
console.log(`[render] done ${total} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s → ${OUT}`);
