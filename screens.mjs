import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
const base = process.env.DEMO_URL || "http://127.0.0.1:5174/";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.on("pageerror", console.error);
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await mkdir("previews", { recursive: true });
  await page.goto(base, { waitUntil: "networkidle" });
  for (const [name, path, width, height] of [
    ["home", "home", 1440, 1024],
    ["mobile", "home", 360, 850],
    ["tablet", "home", 768, 940],
    ["today", "agent/Today", 1440, 980],
    ["detail", "home/01", 1440, 1000],
    ["listings", "properties", 1440, 940],
    ["list-mobile", "properties", 360, 800],
    ["agent", "agent/Properties", 1440, 980],
    ["tasks", "agent/Today", 360, 840],
    ["profile", "about", 1440, 920],
    ["contact", "contact", 1440, 850],
    ["detail-mobile", "home/01", 360, 825],
    ["settings", "agent/Settings", 360, 860],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(base + "#" + path);
    await page.waitForTimeout(350);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() =>
      Promise.all(
        [...document.images]
          .filter(
            (i) => i.offsetWidth && i.getBoundingClientRect().top < innerHeight,
          )
          .map((i) => i.decode()),
      ),
    );
    await sharp(await page.screenshot())
      .resize(Math.min(width, 1080))
      .jpeg({ quality: 90 })
      .toFile("previews/" + name + ".jpg");
  }
} finally {
  await browser.close();
}
