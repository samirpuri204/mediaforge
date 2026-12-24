import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const SHOTS = process.env.SHOT_DIR ?? "/tmp/mf-ui-shots";
const SAMPLE = process.env.SAMPLE_URL ?? "https://www.youtube.com/watch?v=aqz-KE-bpKQ";
fs.mkdirSync(SHOTS, { recursive: true });

const log = (...args) => console.log("[ui]", ...args);

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  acceptDownloads: true,
  colorScheme: "light",
});
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (err) => consoleErrors.push(`pageerror: ${err.message}`));

// 1. Hero
await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(SHOTS, "01-hero-light.png") });

// 2. Client-side validation error
await page.getByRole("textbox", { name: "Media URL" }).fill("https://example.com/not-supported");
await page.getByRole("button", { name: /Analyze link/i }).click();
await page.waitForTimeout(400);
const inlineError = await page.locator("#url-error").innerText().catch(() => "");
log("inline error:", inlineError.replace(/\s+/g, " "));
await page.screenshot({ path: path.join(SHOTS, "02-validation-error.png") });

// 3. Real analysis
await page.getByRole("textbox", { name: "Media URL" }).fill(SAMPLE);
await page.getByRole("button", { name: /Analyze link/i }).click();
await page.getByText("Choose a format").waitFor({ timeout: 90_000 });
await page.waitForTimeout(700);
await page.screenshot({ path: path.join(SHOTS, "03-analysis-light.png") });

// 4. Switch to Convert tab and pick MP3 192
await page.getByRole("tab", { name: /Convert/i }).click();
await page.getByText("MP3 · 192 kbps").click();
await page.getByRole("checkbox").click();
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(SHOTS, "04-selected.png") });

// 5. Start the job
await page.getByRole("button", { name: /Convert to MP3/i }).click();
await page.getByRole("progressbar").waitFor({ timeout: 20_000 });
await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(SHOTS, "05-progress.png") });
const progressText = await page.locator('[aria-label="Job progress"]').innerText().catch(() => "");
log("progress panel:", progressText.replace(/\s+/g, " ").slice(0, 220));

// 6. Wait for completion
await page.getByText("Your file is ready").waitFor({ timeout: 240_000 }).catch(async () => {
  const panel = await page.locator('[aria-label="Job progress"]').innerText().catch(() => "no panel");
  throw new Error(`Job did not complete. Panel: ${panel.replace(/\s+/g, " ").slice(0, 300)}`);
});
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(SHOTS, "06-completed-light.png") });

// 7. Press Save file and capture the actual download
const [download] = await Promise.all([
  page.waitForEvent("download", { timeout: 30_000 }),
  page.getByRole("link", { name: /Save file/i }).click(),
]);
const savedPath = path.join(SHOTS, download.suggestedFilename());
await download.saveAs(savedPath);
const stat = fs.statSync(savedPath);
log("downloaded:", download.suggestedFilename(), stat.size, "bytes");

// 8. Dark mode on the same state
await page.emulateMedia({ colorScheme: "dark" });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(SHOTS, "07-completed-dark.png") });
await page.emulateMedia({ colorScheme: "light" });

// 9. Mobile viewport
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  colorScheme: "light",
  userAgent:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
});
const mpage = await mobile.newPage();
await mpage.goto(BASE, { waitUntil: "networkidle" });
await mpage.waitForTimeout(400);
await mpage.screenshot({ path: path.join(SHOTS, "08-mobile-hero.png") });
await mpage.getByRole("textbox", { name: "Media URL" }).fill("https://archive.org/download/testmp3testfile/mpthreetest.mp3");
await mpage.getByRole("button", { name: /Analyze link/i }).click();
await mpage.getByText("Choose a format").waitFor({ timeout: 60_000 });
await mpage.waitForTimeout(600);
await mpage.screenshot({ path: path.join(SHOTS, "09-mobile-analysis.png"), fullPage: false });

// horizontal overflow check on mobile
const overflow = await mpage.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth }));
log("mobile overflow:", JSON.stringify(overflow));

log("console errors:", consoleErrors.length ? consoleErrors.slice(0, 8) : "none");
await browser.close();
