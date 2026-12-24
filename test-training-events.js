"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { test } = require("node:test");
const { chromium } = require("playwright");
const { navigationLabels } = require("./assets/app.js");
const { matchesDates } = require("./assets/training-events.js");

test("date filters match separate sessions or a continuous event range", () => {
  const sessions = ["2027-05-02", "2027-05-23"];
  assert.equal(matchesDates(sessions, "2027-05-02", "2027-05-23", "2027-05-03", "2027-05-22"), false);
  assert.equal(matchesDates(sessions, "2027-05-02", "2027-05-23", "2027-05-23", "2027-05-23"), true);
  assert.equal(matchesDates([], "2027-01-01", "2027-12-31", "2027-06-01", "2027-06-01"), true);
  assert.equal(matchesDates([], "2027-01-01", "2027-12-31", "2028-01-01", ""), false);
});

test("localized training calendar renders and filters the announced sessions", { timeout: 120000 }, async (t) => {
  const server = spawn(process.execPath, ["preview-site.js"], {
    cwd: __dirname,
    env: { ...process.env, PORT: "0" },
    stdio: ["ignore", "pipe", "pipe"]
  });
  t.after(() => server.kill());
  const output = await Promise.race([
    once(server.stdout, "data").then(([data]) => data.toString()),
    once(server, "exit").then(([code]) => { throw new Error(`Preview exited with code ${code}`); })
  ]);
  const match = output.match(/http:\/\/127\.0\.0\.1:\d+/);
  assert.ok(match, `Missing preview URL: ${output}`);
  const origin = match[0];
  const browser = await chromium.launch(process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {});
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
  const noJsPage = await browser.newPage({ javaScriptEnabled: false });
  const sessions = ["2027-04-04", "2027-04-24", "2027-04-25", "2027-05-02", "2027-05-23", "2027-05-29", "2027-06-12"];

  for (const language of ["en", "sv", "no", "da", "fi", "de", "fr", "cs"]) {
    const prefix = language === "en" ? "" : `/${language}`;
    const route = `${prefix}/hockey-training-events/`;
    await page.goto(`${origin}${route}`);
    const event = page.locator("[data-training-event]");
    assert.equal(await event.count(), 1, `${language}: one event`);
    assert.equal(await event.isVisible(), true, `${language}: event visible`);
    assert.equal(await page.locator("table.training-table tbody tr").count(), 1, `${language}: one table row per event`);
    assert.equal(await event.locator(".training-event-name").innerText(), "SwedeHockey Elite");
    assert.deepEqual((await event.getAttribute("data-dates")).split(","), sessions);
    assert.deepEqual(await event.locator("time").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("datetime"))), [sessions[0], sessions.at(-1)]);
    assert.equal(await event.locator('a[href^="mailto:"]').count(), 0, `${language}: no event interest email`);
    const advertiser = page.locator("[data-training-advertise]");
    assert.equal(await advertiser.locator("h2").isVisible(), true, `${language}: advertiser invitation visible`);
    assert.equal(await advertiser.evaluate((node) => Boolean(node.compareDocumentPosition(document.querySelector("[data-training-filters]")) & Node.DOCUMENT_POSITION_FOLLOWING)), true, `${language}: advertiser invitation precedes filters`);
    assert.equal(await advertiser.locator('a[data-protected-email]').getAttribute("href"), "mailto:kontakt@hockeytools.org");
    assert.equal(await advertiser.locator('a[data-protected-email]').innerText(), "kontakt@hockeytools.org");
    assert.equal(await advertiser.locator(`a[href="${prefix}/advertising/"]`).count(), 1, `${language}: localized advertising page`);
    const poster = event.locator('a[href="/assets/swedehockey-elite-2027.png"]');
    assert.equal(await poster.getAttribute("target"), "_blank");
    assert.equal(await poster.getAttribute("rel"), "noopener noreferrer");
    assert.equal(await page.locator('[data-training-filters]').isVisible(), true);
    assert.equal(await page.locator(`.site-header a[href="${route}"]`).getAttribute("aria-current"), "page");
    const headerLinks = await page.locator(".site-header nav a").evaluateAll((nodes) => nodes.map((node) => new URL(node.href).pathname + new URL(node.href).hash));
    const footerLinks = await page.locator(".site-footer [data-footer-nav] a").evaluateAll((nodes) => nodes.map((node) => new URL(node.href).pathname + new URL(node.href).hash));
    assert.deepEqual(headerLinks, footerLinks, `${language}: header and footer routes match`);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), `https://hockeytools.org${route}`);
    assert.equal(await page.locator('link[rel="alternate"]').count(), 9);
    for (const width of [320, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, `${language}: layout fits ${width}px`);
      const brandHeight = await page.locator(".site-header .brand").evaluate((node) => node.getBoundingClientRect().height);
      assert.ok(brandHeight <= 42, `${language}: brand does not wrap at ${width}px`);
    }

    await page.goto(`${origin}${prefix}/`);
    assert.equal(await page.locator(`main a[href="${route}"]`).count(), 1, `${language}: homepage link`);
    await page.goto(`${origin}${prefix}/hockey-parents/`);
    assert.equal(await page.locator(`main a[href="${route}"]`).count(), 1, `${language}: parents link`);
    await noJsPage.goto(`${origin}${route}`);
    assert.equal(await noJsPage.locator("[data-training-event]").isVisible(), true, `${language}: no-JS event`);
    assert.equal(await noJsPage.locator("[data-training-filters]").isVisible(), false, `${language}: no-JS filters hidden`);
    assert.equal(await noJsPage.locator("[data-training-advertise] [data-protected-email]").innerText(), "kontakt@hockeytools.org");
    assert.equal(await noJsPage.locator("[data-training-advertise] [data-protected-email]").getAttribute("href"), `${prefix}/advertising/`);
  }

  await page.goto(`${origin}/sv/hockey-training-events/`);
  const event = page.locator("[data-training-event]");
  const status = page.locator("[data-training-status]");
  const eventText = await event.innerText();
  for (const detail of ["Munkedal", "Sverige", "2017", "21 timmar på is", "3 800 kr + moms", "7 pass"]) {
    assert.ok(eventText.includes(detail), `event includes ${detail}`);
  }
  await page.setViewportSize({ width: 320, height: 900 });
  await page.locator('[name="type"]').selectOption("training");
  assert.equal(await event.isVisible(), false);
  assert.match(await status.innerText(), /Inga aktiviteter/);
  await page.getByRole("button", { name: "Rensa filter" }).click();
  await page.locator('[name="type"]').selectOption("program");
  await page.locator('[name="country"]').selectOption("se");
  await page.locator('[name="city"]').fill("MUNKE");
  await page.locator('[name="birthYear"]').fill("2017");
  await page.locator('[name="from"]').fill("2027-05-01");
  await page.locator('[name="to"]').fill("2027-05-23");
  assert.equal(await event.isVisible(), true);
  await page.locator('[name="from"]').fill("2027-05-03");
  await page.locator('[name="to"]').fill("2027-05-22");
  assert.equal(await event.isVisible(), false, "date range without a session does not match");
  await page.locator('[name="from"]').fill("2027-06-01");
  assert.match(await status.innerText(), /Slutdatum/);
  await page.locator('[name="birthYear"]').fill("20");
  assert.match(await status.innerText(), /fyrsiffrigt/);
  await page.getByRole("button", { name: "Rensa filter" }).click();
  await page.locator('[name="birthYear"]').fill("2016");
  assert.equal(await event.isVisible(), false);
  await page.getByRole("button", { name: "Rensa filter" }).click();
  await page.waitForFunction(() => !document.querySelector("[data-training-event]").hidden);

  await page.locator(".site-header [data-language]").selectOption("fi");
  await page.waitForURL(`${origin}/fi/hockey-training-events/`);
  assert.equal(await page.locator("[data-training-event]").isVisible(), true, "language switch keeps the calendar page");

  await page.evaluate(() => localStorage.setItem("hockeytools-language", "sv"));
  await page.goto(`${origin}/404.html`);
  assert.deepEqual(await page.locator(".site-header nav a").allTextContents(), navigationLabels.sv);
  assert.deepEqual(await page.locator(".site-footer [data-footer-nav] a").allTextContents(), navigationLabels.sv);
});
