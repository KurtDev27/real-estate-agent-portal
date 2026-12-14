import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({
  permissions: ["clipboard-read", "clipboard-write"],
  viewport: { width: 1440, height: 900 },
});
const p = await ctx.newPage(),
  errors = [];
ctx.on("weberror", (e) => errors.push(e.error().message));
ctx.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") errors.push(m.text());
});
p.setDefaultTimeout(6500);
const base = process.env.DEMO_URL || "http://127.0.0.1:5174/";
const goto = async (path) => {
  await p.goto(base + "#" + path);
  await p.waitForTimeout(100);
};
const loc = (s) => p.locator(s);
const label = (x) => p.getByLabel(x, { exact: true });
const click = (text, scope = p) =>
  scope
    .getByText(text, { exact: true })
    .filter({ visible: true })
    .first()
    .click();
const see = async (text, scope = p) =>
  scope.getByText(text).first().waitFor({ state: "visible" });
const field = (k) => loc('dialog [name="' + k + '"]');
const row = (name) => loc(".item").filter({ hasText: name }).first();
const metric = async (name, n) =>
  assert.equal(
    await loc(".metrics button")
      .filter({ hasText: name })
      .locator("b")
      .innerText(),
    String(n),
  );
const db = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("estate-portfolio-v1")));
const reset = async () => {
  await goto("agent/Settings");
  await click("Reset demo data");
  await click("Confirm reset");
  await see("Overdue");
  for (const [g, n] of Object.entries({
    Overdue: 2,
    "Due today": 3,
    Upcoming: 3,
    "Missing next action": 2,
    "Pending viewings": 2,
    "New inquiries": 2,
  }))
    await metric(g, n);
  const d = await db();
  assert.deepEqual(
    [
      d.clients.length,
      d.leads.length,
      d.homes.length,
      d.developers.length,
      d.tasks.length,
      d.visits.length,
    ],
    [20, 10, 12, 3, 8, 5],
  );
};
const size = async (width) => {
  await p.setViewportSize({ width, height: 820 });
  await p.waitForTimeout(60);
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    p.url() + " " + width,
  );
};
const today = new Date(Date.now() + 28800000).toISOString().slice(0, 10),
  tomorrow = new Date(Date.now() + 115200000).toISOString().slice(0, 10);
try {
  await reset();
  await click("Properties");
  for (const n of ["Amara Residences", "Casa Verde", "Sinag Homes"])
    await label("Select " + n).check();
  await click("Copy link");
  await see("Copied");
  const link = await p.evaluate(() => navigator.clipboard.readText());
  assert.equal(link, base + "#shortlist/01,02,07");
  const other = await ctx.newPage();
  await other.goto(link);
  await p.bringToFront();
  await click("Open shortlist");
  for (const dev of (await db()).developers) await see(dev);
  assert(!/example.com|internal note/.test(await loc("body").innerText()));
  await click("Casa Verde");
  await click("Back to shortlist");
  await see("Your shortlist");
  await click("Properties");
  await label("Maximum price").selectOption("3000000");
  await see("6 homes found");
  assert.deepEqual(
    await loc(".card").evaluateAll((els) => els.map((e) => e.hash.slice(-2))),
    ["01", "02", "05", "07", "08", "10"],
  );
  await label("Bedrooms").selectOption("4");
  await see("No homes match");
  await click("Clear filters");
  await see("8 homes found");
  await label("Search properties").fill("Developer A");
  await see("3 homes found");
  await click("Amara Residences");
  await click("Back to properties");
  await see("3 homes found");
  await click("Amara Residences");
  await loc(".thumbs button").nth(1).click();
  await see("Illustrative");
  await click("Ask the agent");
  await click("Submit inquiry");
  assert(await field("name").evaluate((e) => !e.validity.valid));
  await click("Fill sample details");
  await field("email").fill("wrong@site.test");
  await click("Submit inquiry");
  await see("Use a valid sample");
  await click("Fill sample details");
  await p.getByText("Submit inquiry").dblclick();
  await see("Demo inquiry saved");
  await see("IN-1011");
  await label("Close dialog").click();
  await click("Open agent demo");
  await see("IN-1011");
  const message = "Available pa po ba ito? Ano ang financing options?";
  await see(message, row("IN-1011"));
  await see("Amara Residences", row("IN-1011"));
  assert.deepEqual(
    [(await db()).clients.length, (await db()).leads.length],
    [21, 11],
  );
  console.log("Shortlist, catalog, details, inquiry passed");
  await click("Open", row("IN-1011"));
  await click("Add follow-up");
  await field("purpose").fill("Availability check");
  await click("Save", loc("dialog:not(.drawer)"));
  await click("Today");
  await see("Upcoming");
  await metric("Upcoming", 4);
  await p.reload();
  await see("Availability check");
  await click("Reschedule", row("Availability check"));
  await field("date").fill(today);
  await click("Save");
  await metric("Upcoming", 3);
  await metric("Due today", 4);
  await click("Mark complete", row("Availability check"));
  await field("result").fill("Checked by phone");
  await click("Save");
  await metric("Due today", 3);
  await metric("Missing next action", 3);
  await click("Open", row("IN-1011"));
  await see("Checked by phone");
  await see("Moved from");
  await goto("home/01");
  await click("Request a viewing");
  await click("Fill sample details");
  await field("time").fill(tomorrow + "T10:00");
  await click("Submit request");
  await see("IN-1011");
  assert.deepEqual(
    [(await db()).clients.length, (await db()).leads.length],
    [21, 11],
  );
  await goto("agent/Viewings");
  await click("Confirm", row("Buyer Demo"));
  await see("Schedule conflict");
  await field("time").fill(tomorrow + "T11:00");
  await click("Offer new time");
  await click("Confirm", row("Buyer Demo"));
  await label("Agenda date").fill(tomorrow);
  await see("Confirmed", row("Buyer Demo"));
  await see("11:00 AM", loc("section").first());
  await click("Properties");
  await click("Edit", row("Amara"));
  await field("status").selectOption("Reserved");
  await click("Save");
  await other.bringToFront();
  await other.getByText("Reserved").first().waitFor({ timeout: 3000 });
  await p.bringToFront();
  await goto("shortlist/01,02,07");
  await see("Reserved");
  await click("Amara Residences");
  await see("Ask about alternatives");
  assert.equal(await p.getByText("Request a viewing").count(), 0);
  await goto("agent/Viewings");
  await see("Review required", row("Buyer Demo"));
  await row("Buyer Demo").locator("a").click();
  await see("Viewing moved from");
  await click("Properties");
  await click("Archive", row("Casa Verde"));
  await click("Archived");
  await click("Restore", row("Casa Verde"));
  await click("Current listings");
  await see("Casa Verde");
  console.log("Follow-ups, viewing conflict, status, tabs, archive passed");
  await reset();
  for (const width of [360, 768, 1440]) {
    for (const path of [
      "home",
      "properties",
      "shortlist/01,02,07",
      "home/01",
      "agent/Today",
      "agent/Inquiries",
      "agent/Clients",
      "agent/Follow-ups",
      "agent/Viewings",
      "agent/Properties",
      "agent/Developers",
      "agent/Settings",
    ]) {
      await goto(path);
      await size(width);
    }
  }
  await size(360);
  await label("Agent menu").click();
  await click("Buyer view");
  await label("Menu").click();
  await click("Properties");
  await click("Filters");
  await loc("dialog:not(.drawer)")
    .getByLabel("Maximum price")
    .selectOption("3000000");
  await click("Show results");
  await see("6 homes found");
  await click("Amara Residences");
  await click("Ask the agent");
  await p.keyboard.press("Escape");
  await loc("dialog:not(.drawer)").waitFor({ state: "hidden" });
  await goto("home");
  await p.getByText("Search homes").focus();
  await p.keyboard.press("Enter");
  await see("6 homes found");
  console.log("Responsive, keyboard, navigation passed");
  await size(1440);
  await reset();
  await goto("agent/Inquiries");
  async function messenger(id, property, email) {
    await click("Add Messenger lead");
    await click("Fill sample details");
    await field("property").selectOption(property);
    await field("email").fill(email);
    await click("Save lead");
    await see(id);
  }
  const saveDialog = () => click("Save", loc("dialog:not(.drawer)"));
  await messenger("IN-1011", "01", "buyer.demo@example.com");
  await loc("[name=stage]").selectOption("Handed off for reservation");
  await click("Save");
  await see("Handed off for reservation · Last contact");
  await click("Add follow-up");
  await field("purpose").fill("Call back");
  await saveDialog();
  await click("Close inquiry");
  await field("result").fill("No longer looking");
  await saveDialog();
  await see("Cancelled Call back");
  assert.equal((await db()).tasks.filter((t) => !t.result).length, 8);
  await click("Clients");
  await see("21 clients");
  await label("Search").fill("buyer.demo");
  await see("1 client");
  await messenger("IN-1012", "02", "BUYER.DEMO@EXAMPLE.COM");
  assert.equal((await db()).clients.length, 21);
  await goto("contact");
  await click("Fill sample details");
  await loc("[name=email]").fill("other@example.com");
  await click("Submit inquiry");
  await see("General inquiry");
  await goto("agent/lead/IN-1013");
  await see("Review possible match");
  assert.equal((await db()).clients.length, 22);
  await goto("agent/Inquiries");
  await label("Filter").selectOption("Closed");
  await see("1 inquiry");
  await label("Search").fill("xyz-no-match");
  await see("0 inquiries");
  await goto("agent/Developers");
  await click("Add developer");
  await field("name").fill("Demo Builder");
  await saveDialog();
  await click("Rename", row("Demo Builder"));
  await field("name").fill("Sample Builder");
  await saveDialog();
  await click("Properties");
  await click("Add property");
  for (const [k, val] of Object.entries({
    name: "Demo home",
    source: "Sample team",
    price: "-1",
    lot: "60",
    floor: "150",
    beds: "2",
    baths: "1",
    parking: "1",
    amenities: "Park",
    finance: "Sample cash terms",
  }))
    await field(k).fill(val);
  await field("dev").selectOption("Sample Builder");
  await label("Cover photo").selectOption("8");
  await saveDialog();
  assert(await field("price").evaluate((el) => !el.validity.valid));
  await field("price").fill("2000000");
  await saveDialog();
  await see("Floor area exceeds");
  await field("floor").fill("70");
  await saveDialog();
  await see("Demo home");
  await click("Edit", row("Demo home"));
  await field("status").selectOption("Available");
  await saveDialog();
  assert(await field("verify").evaluate((el) => !el.validity.valid));
  await field("verify").check();
  await saveDialog();
  await see("Available", row("Demo home"));
  await click("Edit", row("Demo home"));
  await see("Sample confirmed");
  await label("Close dialog").click();
  await goto("home/13");
  await see("Sample Builder");
  await click("Copy link");
  await see("Link copied");
  await goto("agent/Settings");
  await loc("[name=company]").fill("Example Realty");
  await loc("[name=name]").fill("Test Agent");
  await click("Save");
  await goto("home");
  await see("Test Agent");
  await see("Example Realty");
  await goto("agent/Viewings");
  for (const [action, name, result] of [
    ["Cancel", "Paolo", "Changed plans"],
    ["Complete", "Mia", "Visit done"],
  ]) {
    await click(action, row(name));
    await field("result").fill(result);
    await saveDialog();
    await see(result);
  }
  await goto("agent/Properties");
  await click("Archive", row("Amara"));
  await goto("shortlist/01,02,unknown");
  assert.equal(await loc(".card").count(), 1);
  await see("no longer listed");
  await goto("properties");
  await label("Sort by price").selectOption("Low to high");
  await see("Casa Verde", loc(".card").first());
  await label("Property type").selectOption("Townhouse");
  assert((await loc(".card").count()) > 0);
  await goto("home");
  await label("Location").selectOption("Gapan City");
  assert.equal(await label("Property type").inputValue(), "Townhouse");
  await click("Search homes");
  await see("No homes match");
  await click("Home");
  await label("Property type").selectOption("");
  await click("Search homes");
  await see("1 home found");
  await goto("agent/Properties");
  await label("Select Casa Verde").check();
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await click("Copy link");
  await see("Select and copy manually");
  assert.equal(await label("Share link").inputValue(), base + "#shortlist/02");
  await reset();
  console.log(
    "Lead management, inventory, settings, viewing outcomes, link fallback passed",
  );
  await goto("home");
  await click("About the agent");
  await see("Your Agent Name");
  await click("FAQs");
  await click("May financing ba?");
  await see("Depende sa property");
  await click("Contact");
  await see("Contact the agent");
  await goto("properties");
  await label("Maximum price").selectOption("3000000");
  await loc(".card").last().scrollIntoViewIfNeeded();
  const scroll = await p.evaluate(() => scrollY);
  assert(scroll > 0);
  await loc(".card").last().click();
  await see("Back to properties");
  await p.reload();
  await click("Back to properties");
  await see("6 homes found");
  await p.waitForTimeout(150);
  assert(Math.abs(scroll - (await p.evaluate(() => scrollY))) < 5);
  for (const id of ["04", "06", "09"]) {
    await goto("home/" + id);
    await see("Ask about alternatives");
    assert.equal(await p.getByText("Request a viewing").count(), 0);
  }
  await goto("agent/Today");
  await loc(".metrics button").filter({ hasText: "Overdue" }).click();
  assert.equal(await loc(".item").count(), 2);
  await click("Show all");
  await goto("agent/Viewings");
  if (today.slice(0, 7) === tomorrow.slice(0, 7)) {
    await loc(".calendar button")
      .nth(Number(tomorrow.slice(-2)) - 1)
      .click();
    assert.equal(await label("Agenda date").inputValue(), tomorrow);
  }
  await label("Viewing status").selectOption("Pending");
  assert.equal(await loc(".item").count(), 2);
  await reset();
  console.log(
    "Anchors, scroll restoration, booking restrictions, Today and calendar passed",
  );
  assert.deepEqual(errors, []);
} finally {
  console.log("Console and page errors", errors.slice(0, 4));
  await browser.close();
}
