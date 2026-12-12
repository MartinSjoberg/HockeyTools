"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.join(__dirname, "site-output");
const key = "hockeytools-analytics-consent";
const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const file = path.resolve(root, `.${pathname}`, pathname.endsWith("/") ? "index.html" : "");
  if (!file.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403).end();
    return;
  }
  fs.readFile(file, (error, content) => {
    if (error) {
      response.writeHead(404).end();
      return;
    }
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" }[path.extname(file)] || "application/octet-stream";
    response.writeHead(200, { "Content-Type": type }).end(content);
  });
});

(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch();
    const context = await browser.newContext();
    let tagRequests = 0;
    await context.route("https://www.clarity.ms/tag/**", async (route) => {
      tagRequests++;
      await route.fulfill({
        contentType: "text/javascript",
        body: `(() => {
          const queued = window.clarity.q || [];
          window.clarity = (...args) => {
            const calls = JSON.parse(sessionStorage.getItem("test-clarity-calls") || "[]");
            calls.push(args);
            sessionStorage.setItem("test-clarity-calls", JSON.stringify(calls));
          };
          queued.forEach((args) => window.clarity(...args));
        })();`
      });
    });
    const page = await context.newPage();
    const panel = page.locator(".consent-panel");
    const settings = page.locator(".consent-settings");

    await page.goto(`${origin}/`);
    assert.equal(await panel.isVisible(), true);
    assert.equal(tagRequests, 0, "no tag before a choice");
    await panel.getByRole("button", { name: "Reject analytics" }).click();
    await page.reload();
    assert.equal(await panel.isVisible(), false);
    assert.equal(tagRequests, 0, "rejection remains in effect after reload");
    await settings.click();
    await panel.getByRole("button", { name: "Accept analytics" }).click();
    await page.waitForFunction(() => sessionStorage.getItem("test-clarity-calls"));
    assert.equal(tagRequests, 1);
    assert.deepEqual(JSON.parse(await page.evaluate(() => sessionStorage.getItem("test-clarity-calls")))[0],
      ["consentv2", { ad_Storage: "denied", analytics_Storage: "granted" }]);
    await page.goto(`${origin}/flex-calculator/?embed=1`);
    assert.equal(await panel.count(), 0, "embedded calculator has no consent UI, even after consent");
    assert.equal(tagRequests, 1, "embedded calculator does not load Clarity, even after consent");
    await page.goto(`${origin}/sv/`);
    await page.waitForFunction(() => JSON.parse(sessionStorage.getItem("test-clarity-calls")).length >= 2);
    assert.equal(tagRequests, 2, "acceptance persists across localized pages");
    assert.equal(await panel.isVisible(), false);
    await settings.click();
    assert.match(await panel.innerText(), /Integritet och analys/);
    await Promise.all([
      page.waitForLoadState("load").catch(() => {}),
      panel.getByRole("button", { name: "Neka analys" }).click()
    ]);
    await page.waitForFunction((storageKey) => JSON.parse(localStorage.getItem(storageKey)).status === "denied", key);
    await page.waitForURL(`${origin}/sv/`);
    const calls = JSON.parse(await page.evaluate(() => sessionStorage.getItem("test-clarity-calls")));
    assert.deepEqual(calls.slice(-2), [
      ["consentv2", { ad_Storage: "denied", analytics_Storage: "denied" }],
      ["stop"]
    ], "withdrawal sends denied and stops tracking");
    await page.goto(`${origin}/404.html`);
    assert.equal(await panel.isVisible(), false);
    assert.equal(await settings.isVisible(), true, "404 includes consent settings");
    assert.equal(tagRequests, 2, "withdrawal prevents subsequent tag loads");

    await page.evaluate((storageKey) => localStorage.removeItem(storageKey), key);
    for (const language of ["en", "sv", "no", "da", "fi", "de", "fr", "cs"]) {
      const prefix = language === "en" ? "" : `/${language}`;
      await page.goto(`${origin}${prefix}/`);
      assert.equal(await panel.isVisible(), true, `${language}: consent shown`);
      const privacyLink = await panel.locator("a").getAttribute("href");
      assert.equal(privacyLink, `${prefix}/about-site/#privacy`);
      await page.goto(`${origin}${privacyLink}`);
      assert.equal(await page.locator("#privacy").count(), 1, `${language}: privacy information exists`);
    }
    await page.goto(`${origin}/flex-calculator/?embed=1`);
    assert.equal(await panel.count(), 0, "embedded calculator has no consent UI");
    assert.equal(tagRequests, 2, "embedded calculator does not load Clarity");
    await page.evaluate((storageKey) => localStorage.setItem(storageKey, JSON.stringify({
      status: "granted", time: Date.now() - 181 * 24 * 60 * 60 * 1000
    })), key);
    await page.goto(`${origin}/`);
    assert.equal(await panel.isVisible(), true, "expired consent requires a new choice");
    assert.equal(tagRequests, 2, "expired consent does not load Clarity");

    const blocked = await browser.newContext();
    const blockedPage = await blocked.newPage();
    await blockedPage.addInitScript(() => {
      Storage.prototype.setItem = () => { throw new Error("storage blocked"); };
    });
    await blockedPage.goto(`${origin}/`);
    await blockedPage.locator(".consent-panel").getByRole("button", { name: "Accept analytics" }).click();
    assert.match(await blockedPage.locator(".consent-error").innerText(), /could not be saved/);
    assert.equal(await blockedPage.locator('script[src*="clarity.ms"]').count(), 0);
    await blocked.close();
    await context.close();
    console.log("Consent behavior passed.");
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
