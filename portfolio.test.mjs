import { chromium } from "playwright";
import assert from "node:assert/strict";
const root = process.env.DEMO_URL || "http://127.0.0.1:5174/";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const errors = [];
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("console", (m) => {
    if (["warning", "error"].includes(m.type())) errors.push(m.text());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const loc = (s) => p.locator(s);
  const resize = async (width, height = 840) => {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(100);
  };
  const activeNav = async (id) => {
    await loc('header .desktop a[href="#' + id + '"][aria-current]').waitFor({
      timeout: 4000,
    });
  };
  const clickNav = async (id) => {
    await loc('header .desktop a[href="#' + id + '"]').click();
    await p.waitForTimeout(1100);
    await activeNav(id);
  };
  const checkWidth = async () =>
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + p.url() + " " + p.viewportSize().width,
    );
  await p.goto(root, { waitUntil: "networkidle" });
  await loc(".hero").waitFor({ timeout: 6000 });
  assert.equal(await loc(".card").count(), 3);
  await activeNav("home");
  await clickNav("about");
  assert.equal(Math.round((await loc("header").boundingBox()).y), 0);
  assert(
    (await loc("#about").boundingBox()).y >=
      (await loc("header").boundingBox()).height,
  );
  await clickNav("faqs");
  await clickNav("contact");
  await clickNav("home");
  await p.goBack();
  await p.waitForTimeout(1100);
  await activeNav("contact");
  await p.goForward();
  await p.waitForTimeout(1100);
  await activeNav("home");
  console.log("Sticky header, active links, anchors and back/forward passed");
  await loc(".card").first().hover();
  await p.waitForTimeout(600);
  assert.notEqual(
    await loc(".photo img")
      .first()
      .evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await loc(".photo img")
      .first()
      .evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
  await checkWidth();
  for (const width of [
    320, 360, 390, 700, 701, 768, 900, 940, 941, 1024, 1280, 1440, 1920,
  ]) {
    await resize(width);
    await checkWidth();
    const clipped = await p.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          ".finder select,header .desktop a, .menu-button, .utility .wrap",
        ),
      )
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .map((el) => el.outerHTML.slice(0, 100)),
    );
    assert.deepEqual(clipped, [], width + " " + JSON.stringify(clipped));
  }
  console.log("Hover, reduced motion and 13 home widths passed");
  await resize(360);
  const menu = loc("header .menu-button");
  await menu.focus();
  await p.keyboard.press("Enter");
  await loc("dialog.drawer[open]").waitFor();
  await p.keyboard.press("Escape");
  await loc("dialog.drawer[open]").waitFor({ state: "detached" });
  assert(await menu.evaluate((el) => document.activeElement === el));
  await menu.click();
  await loc('dialog.drawer a[href="#contact"]').click();
  await p.waitForTimeout(180);
  assert((await loc("#contact").boundingBox()).y < 250);
  await menu.click();
  await resize(1024);
  assert.equal(await loc("dialog[open]").count(), 0);
  await resize(360);
  await menu.click();
  await loc('dialog.drawer a[href="#agent/Today"]').click();
  await loc(".metrics").waitFor();
  await loc("aside .menu-button").click();
  await loc('dialog.drawer a[href="#agent/Settings"]').click();
  await loc("[name=company]").fill("Company With A Longer Display Name");
  await loc("[name=name]").fill("A Longer Agent Display Name");
  await loc("form .primary").click();
  await checkWidth();
  await loc("aside .menu-button").click();
  await loc('dialog.drawer nav a[href="#home"]').click();
  await loc(".hero").waitFor();
  await checkWidth();
  assert((await p.title()).includes("Company With A Longer Display Name"));
  for (const width of [360, 768, 941, 1101, 1366]) {
    await resize(width);
    await checkWidth();
  }
  console.log("Keyboard, mobile menu, long company and agent names passed");
  for (const hash of [
    "properties",
    "shortlist/01,02,07",
    "home/01",
    "agent/Today",
    "agent/Viewings",
    "agent/Properties",
    "agent/Settings",
  ]) {
    await p.goto(root + "#" + hash);
    await p.waitForTimeout(160);
    for (const w of [360, 768, 941, 1101, 1366]) {
      await resize(w);
      await checkWidth();
      assert(
        await p.evaluate(() =>
          Array.from(document.images)
            .filter((i) => i.offsetWidth > 0 && i.loading !== "lazy")
            .every((i) => i.complete && i.naturalWidth > 0),
        ),
        hash + " broken image",
      );
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "Seven routes at five widths, image loading and browser console passed",
  );
} finally {
  await browser.close();
}
