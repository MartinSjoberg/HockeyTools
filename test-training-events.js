"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { test } = require("node:test");
const { chromium } = require("playwright");
const { navigationLabels } = require("./assets/app.js");
const { matchesDates, matchesPosition } = require("./assets/training-events.js");
const { renderTrainingEvents, getTrainingEventSchema } = require("./training-events.js");

test("date filters match separate sessions or a continuous event range", () => {
  const sessions = ["2027-05-02", "2027-05-23"];
  assert.equal(matchesDates(sessions, "2027-05-02", "2027-05-23", "2027-05-03", "2027-05-22"), false);
  assert.equal(matchesDates(sessions, "2027-05-02", "2027-05-23", "2027-05-23", "2027-05-23"), true);
  assert.equal(matchesDates([], "2027-01-01", "2027-12-31", "2027-06-01", "2027-06-01"), true);
  assert.equal(matchesDates([], "2027-01-01", "2027-12-31", "2028-01-01", ""), false);
});

test("position filters do not assume eligibility for unspecified positions", () => {
  assert.equal(matchesPosition([], ""), true);
  assert.equal(matchesPosition([], "goalie"), false);
  assert.equal(matchesPosition(["skater", "goalie"], "goalie"), true);
  assert.equal(matchesPosition(["skater"], "goalie"), false);
});

test("featured events use their verified registration URL and position tags", () => {
  const event = {
    name: "Test Camp", organizer: "Test", city: "Munkedal", country: "se", type: "camp",
    birthYears: [2017], positions: ["skater", "goalie"], isFeatured: true,
    organizerUrl: "https://example.com/register", sessions: [["2027-07-01", "10:00", "12:00"]],
    labels: { sv: { description: "Ett träningspass. För unga spelare.", price: "500 kr", hours: "2 timmar" } },
    price: { amount: 500, currency: "SEK", valueAddedTaxIncluded: true }
  };
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const render = () => renderTrainingEvents("sv", escapeHtml, () => "(öppnas i en ny flik)", () => "/sv/advertising/", [event]);
  const html = render();
  assert.match(html, /class="training-featured">Utvald/);
  assert.match(html, /<span>Utespelare<\/span><span>Målvakt<\/span>/);
  assert.match(html, /href="https:\/\/example\.com\/register"[^>]*>Läs mer &amp; anmäl ↗<\/a>/);
  assert.ok(html.includes(new Intl.NumberFormat("sv", { style: "currency", currency: "SEK" }).format(500)));
  event.price.valueAddedTaxIncluded = false;
  assert.throws(render, /invalid structured price/i);
  delete event.price;
  event.labels.sv.price = "500 kr + moms";
  assert.match(render(), /Fråga arrangören/);
  assert.doesNotMatch(render(), /500 kr \+ moms/);
  event.organizerUrl = "javascript:alert(1)";
  assert.throws(render, /Invalid organiser URL/);
});

test("event schema follows supplied event data without inventing availability or URLs", () => {
  const first = {
    name: "Test Camp", organizer: "Test", city: "Munkedal", country: "se", venue: "Test Arena",
    startDate: "2027-07-01", endDate: "2027-07-03", sessions: [],
    labels: { sv: { description: "Ett träningsläger." } },
    organizerUrl: "https://example.com/register",
    price: { amount: 500, currency: "SEK", valueAddedTaxIncluded: true }
  };
  const second = {
    name: "Second Camp", organizer: "Test", city: "Oslo", country: "no",
    sessions: [["2027-08-01", "10:00", "12:00"]], labels: { sv: { description: "Ett ispass." } }
  };
  const [withOffer, withoutOffer] = getTrainingEventSchema("sv", [first, second]);
  assert.equal(withOffer.startDate, "2027-07-01");
  assert.equal(withOffer.endDate, "2027-07-03");
  assert.equal(withOffer.location.name, "Test Arena");
  assert.deepEqual(withOffer.offers, {
    "@type": "Offer", price: 500, priceCurrency: "SEK",
    priceSpecification: { "@type": "UnitPriceSpecification", price: 500, priceCurrency: "SEK", valueAddedTaxIncluded: true },
    url: "https://example.com/register"
  });
  assert.equal(withoutOffer.location.name, "Oslo");
  assert.equal(withoutOffer.location.address.addressCountry, "NO");
  assert.equal(withoutOffer.startDate, "2027-08-01");
  assert.equal(withoutOffer.endDate, "2027-08-01");
  assert.equal(withoutOffer.offers, undefined);
  assert.equal(withoutOffer.eventStatus, undefined);
  assert.equal(withoutOffer.eventAttendanceMode, undefined);
  assert.throws(() => getTrainingEventSchema("sv", [{ ...first, startDate: "2027-02-30" }]), /invalid dates/i);
  assert.throws(() => getTrainingEventSchema("sv", [{ ...first, price: { amount: 500, currency: "SEK" } }]), /invalid structured price/i);
  assert.throws(() => getTrainingEventSchema("sv", [{ ...first, price: { amount: 500, currency: "SEK", valueAddedTaxIncluded: false } }]), /invalid structured price/i);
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
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin });
  const sessions = ["2027-04-04", "2027-04-24", "2027-04-25", "2027-05-02", "2027-05-23", "2027-05-29", "2027-06-12"];
  const highlightCopy = {
    en: ["Month after month", "all eight languages"],
    sv: ["Månad efter månad", "alla åtta språk"],
    no: ["måned etter måned", "alle åtte språk"],
    da: ["måned efter måned", "alle otte sprog"],
    fi: ["kuukaudesta toiseen", "kaikilla kahdeksalla kielellä"],
    de: ["Monat für Monat", "allen acht Sprachen"],
    fr: ["mois après mois", "huit langues"],
    cs: ["měsíc co měsíc", "ve všech osmi jazycích"]
  };
  const vatCopy = {
    en: ["Price including VAT", "Ask the organiser", "including VAT"],
    sv: ["Pris inklusive moms", "Fråga arrangören", "inklusive moms"],
    no: ["Pris inkludert mva.", "Spør arrangøren", "inkludert mva."],
    da: ["Pris inklusive moms", "Spørg arrangøren", "inklusive moms"],
    fi: ["Hinta sisältäen ALV:n", "Kysy järjestäjältä", "arvonlisäveron sisältäväksi"],
    de: ["Preis inklusive MwSt.", "Beim Veranstalter erfragen", "inklusive Mehrwertsteuer"],
    fr: ["Prix toutes taxes comprises", "Renseignez-vous auprès de l’organisateur", "toutes taxes comprises"],
    cs: ["Cena včetně DPH", "Zeptejte se pořadatele", "včetně DPH"]
  };

  for (const language of ["en", "sv", "no", "da", "fi", "de", "fr", "cs"]) {
    const prefix = language === "en" ? "" : `/${language}`;
    const route = `${prefix}/hockey-training-events/`;
    await page.goto(`${origin}${route}`);
    const intro = await page.locator("article > .hero .hero-copy").innerText();
    assert.equal(intro.split(/(?<=[.!?])\s+/).length, 2, `${language}: two-sentence localized introduction`);
    if (language === "sv") {
      assert.equal(await page.title(), "Hockeycamper, läger & extraträning 2027 – Hitta rätt hockeyskola | Hockey Tools");
      assert.equal(await page.locator('head meta[name="description"]').getAttribute("content"), "Letar du efter nästa hockeycamp, teknikpass eller målvaktsträning? Jämför datum, istimmar och priser på hockeyläger i Sverige – slipp leta i blindo.");
      assert.equal(await page.locator("h1").innerText(), "Hockeycamper, läger och träningar");
      assert.equal(intro, "Oavsett om målet är att slipa på ytterskären inför sommarcampen, hitta ett intensivt höstlovsläger eller ge målvakten extra skott på sig – här samlar vi hockeyträningar och utbildningsprogram på ett ställe. Filtrera på årskull, ort och position så slipper du lägga kvällen på att jaga runt i tio olika föräldragrupper.");
    }
    const event = page.locator("[data-training-event]:not([data-test-fixture])");
    assert.equal(await event.count(), 1, `${language}: one event`);
    assert.equal(await event.isVisible(), true, `${language}: event visible`);
    assert.equal(await page.locator("[data-training-cards] .training-event-card").count(), 1, `${language}: one card per event`);
    assert.equal(await event.locator(".training-event-name").innerText(), "SwedeHockey Elite");
    const priceFact = event.locator(".training-card-facts > div").nth(2);
    assert.equal(await priceFact.locator("dt").innerText(), vatCopy[language][0]);
    assert.equal(await priceFact.locator("dd").innerText(), vatCopy[language][1]);
    assert.equal(await page.locator('label[for="submission-price"]').innerText(), vatCopy[language][0]);
    assert.equal(await event.getAttribute("data-positions"), "skater,goalie");
    assert.equal(await event.locator(".training-card-logo").getAttribute("src"), "/assets/training-event-placeholder.svg");
    assert.ok((await event.locator(".training-card-logo-wrap.training-card-logo-fallback span").innerText()).length > 0, `${language}: fallback badge shows event type`);
    if (language === "sv") assert.equal(await page.locator(".training-banner [data-open-submission]").innerText(), "Lägg till ditt event →");
    assert.deepEqual((await event.getAttribute("data-dates")).split(","), sessions);
    assert.deepEqual(await event.locator("time").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("datetime"))), [sessions[0], sessions.at(-1)]);
    assert.equal(await event.locator('a[href^="mailto:"]').count(), 0, `${language}: no event interest email`);
    const advertiser = page.locator("[data-training-advertise]");
    assert.equal(await advertiser.locator("h2").isVisible(), true, `${language}: advertiser invitation visible`);
    const highlight = await advertiser.locator(".training-advertise-highlight").innerText();
    assert.equal(await advertiser.locator(".training-advertise-highlight").isVisible(), true, `${language}: monthly highlight visible`);
    for (const phrase of highlightCopy[language]) assert.ok(highlight.toLocaleLowerCase().includes(phrase.toLocaleLowerCase()), `${language}: social proof includes "${phrase}"`);
    assert.equal(await advertiser.evaluate((node) => Boolean(node.compareDocumentPosition(document.querySelector("[data-training-cards]")) & Node.DOCUMENT_POSITION_PRECEDING)), true, `${language}: advertiser invitation follows cards`);
    assert.equal(await page.locator("#open-submit-modal").isVisible(), true, `${language}: submission button visible`);
    assert.equal(await page.locator(".training-banner [data-open-submission]:visible").count(), 1, `${language}: one visible CTA in top banner`);
    assert.equal(await page.locator(".training-banner a:visible").count(), 0, `${language}: no duplicate link under the CTA`);
    assert.equal(await page.locator(".training-calendar > p:not(.training-results):not(.training-notice)").count(), 0, `${language}: no misplaced introduction above the banner`);
    assert.equal(await advertiser.locator("[data-open-submission]").count(), 1, `${language}: separate advertiser CTA`);
    if (language === "sv") {
      assert.equal(await advertiser.locator("[data-open-submission]").innerText(), "Publicera ditt event kostnadsfritt →");
      assert.match(await advertiser.locator(".training-advertise-highlight").innerText(), /Månad efter månad/);
    }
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
    const canonicals = await page.locator('head link[rel="canonical"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
    assert.deepEqual(canonicals, [`https://hockeytools.org${route}`], `${language}: canonical is self-referencing`);
    const alternates = await page.locator('head link[rel="alternate"]').evaluateAll((nodes) =>
      nodes.map((node) => [node.getAttribute("hreflang"), node.getAttribute("href")]));
    const expectedAlternates = ["en", "sv", "no", "da", "fi", "de", "fr", "cs"].map((code) =>
      [code, `https://hockeytools.org${code === "en" ? "" : `/${code}`}/hockey-training-events/`]);
    expectedAlternates.push(["x-default", "https://hockeytools.org/hockey-training-events/"]);
    assert.deepEqual(alternates.sort(), expectedAlternates.sort(), `${language}: all hreflang URLs point to the corresponding calendar page`);
    const dialog = page.locator("dialog.training-dialog");
    assert.equal(await dialog.isVisible(), false, `${language}: dialog is initially hidden`);
    assert.equal(await dialog.getAttribute("open"), null, `${language}: dialog has no open attribute by default`);
    assert.equal(await dialog.getAttribute("aria-hidden"), "true", `${language}: closed dialog is hidden from assistive technology`);
    assert.equal(await page.getByRole("dialog").count(), 0, `${language}: closed dialog is absent from the accessibility tree`);
    const faq = page.locator(".training-faq");
    const entries = faq.locator("details");
    assert.equal(await faq.locator("h2").isVisible(), true, `${language}: FAQ heading is visible`);
    assert.equal(await entries.count(), 5, `${language}: five FAQ entries`);
    const normalizeText = (text) => text.replace(/\s+/g, " ").replace(/\s+([,.;!?])/g, "$1").trim();
    const visibleFaq = await entries.evaluateAll((nodes) => nodes.map((node) => ({
      question: node.querySelector("summary").textContent,
      answer: node.querySelector("p").textContent
    })));
    assert.ok(visibleFaq[1].answer.includes(vatCopy[language][2]), `${language}: FAQ price estimates include VAT`);
    const graph = JSON.parse(await page.locator('head script[type="application/ld+json"]').textContent())["@graph"];
    const sportEvents = graph.filter((item) => item["@type"] === "SportsEvent");
    assert.equal(sportEvents.length, await page.locator("[data-training-event]").count(), `${language}: structured events match rendered cards`);
    const sportEvent = sportEvents[0];
    assert.equal(sportEvent.name, await event.locator(".training-event-name").innerText());
    assert.equal(sportEvent.description, await event.locator(".training-card-description").innerText());
    assert.equal(sportEvent.sport, "Ice Hockey");
    assert.equal(sportEvent.startDate, sessions[0]);
    assert.equal(sportEvent.endDate, sessions.at(-1));
    assert.deepEqual(sportEvent.location, {
      "@type": "Place", name: "Munkedal",
      address: { "@type": "PostalAddress", addressLocality: "Munkedal", addressCountry: "SE" }
    });
    assert.equal(sportEvent.organizer.name, "SwedeHockey Elite");
    assert.equal(sportEvent.eventStatus, "https://schema.org/EventScheduled");
    assert.equal(sportEvent.eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode");
    assert.equal(sportEvent.offers, undefined, `${language}: unconfirmed VAT-inclusive price is omitted`);
    const faqSchema = graph.find((item) => item["@type"] === "FAQPage");
    assert.ok(faqSchema, `${language}: FAQPage schema is present`);
    assert.deepEqual(faqSchema.mainEntity.map((item) => ({
      question: item.name, answer: item.acceptedAnswer.text
    })), visibleFaq.map((item) => ({
      question: normalizeText(item.question), answer: normalizeText(item.answer)
    })), `${language}: schema matches all visible FAQ questions and answers`);
    await entries.first().locator("summary").click();
    assert.equal(await entries.first().evaluate((node) => node.open), true, `${language}: FAQ expands`);
    assert.equal(await entries.first().locator("p").isVisible(), true, `${language}: expanded answer is visible`);
    await entries.first().locator("summary").click();
    assert.equal(await entries.first().evaluate((node) => node.open), false, `${language}: FAQ collapses`);
    await entries.last().locator("summary").click();
    assert.equal(await faq.locator("[data-faq-submit-link]").getAttribute("href"), "#open-submit-modal");
    await faq.locator("[data-faq-submit-link]").click();
    assert.equal(await dialog.evaluate((node) => node.open && node.matches(":modal")), true, `${language}: FAQ link opens submission dialog`);
    assert.equal(await dialog.getAttribute("aria-hidden"), "false", `${language}: opened dialog is exposed to assistive technology`);
    assert.equal(await page.getByRole("dialog").count(), 1, `${language}: opened dialog is in the accessibility tree`);
    await page.locator("[data-close-submission]").click();
    await page.waitForFunction(() => document.querySelector(".training-dialog").getAttribute("aria-hidden") === "true");
    if (language === "sv") {
      assert.equal(await faq.locator("h2").innerText(), "Vanliga frågor om hockeycamper och extra träning");
      assert.match(visibleFaq[1].answer, /500–1 500 kr/);
      assert.match(visibleFaq[1].answer, /3 000–6 500 kr/);
    }
    if (language === "en" || language === "sv") {
      await page.locator("#open-submit-modal").click();
      assert.equal(await dialog.evaluate((node) => node.open && node.matches(":modal")), true, `${language}: primary CTA opens the dialog`);
      assert.equal(await dialog.getAttribute("aria-hidden"), "false", `${language}: primary CTA exposes the dialog`);
      await dialog.locator("[data-close-submission]").click();
      assert.equal(await dialog.evaluate((node) => node.open), false, `${language}: dialog can be closed`);
      await page.waitForFunction(() => document.querySelector(".training-dialog").getAttribute("aria-hidden") === "true");
    }
    for (const width of [320, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, `${language}: layout fits ${width}px`);
      const brandHeight = await page.locator(".site-header .brand").evaluate((node) => node.getBoundingClientRect().height);
      assert.ok(brandHeight <= 42, `${language}: brand does not wrap at ${width}px`);
      if (language === "sv" && (width === 320 || width === 1280)) {
        const boxes = await page.locator(".training-benefits > div").evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
        assert.equal(boxes.length, 3);
        assert.equal(boxes[0].y === boxes[1].y, width === 1280, `${width}px: advertiser benefits use the intended layout`);
      }
    }
    if (language === "sv") {
      const route = `${prefix}/hockey-training-events/`;
      for (const width of [320, 720, 721, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        const calendarBannerWidth = await page.locator(".training-banner").evaluate((node) => node.getBoundingClientRect().width);
        await page.goto(`${origin}${prefix}/`);
        const homepageBannerWidth = await page.locator(".training-banner").evaluate((node) => node.getBoundingClientRect().width);
        assert.equal(calendarBannerWidth, homepageBannerWidth, `${width}px: calendar banner matches homepage banner width`);
        await page.goto(`${origin}${route}`);
      }
    }
    if (language === "sv") {
      const widths = await page.locator("[data-training-cards]").evaluate((node) => [node.getBoundingClientRect().width, node.firstElementChild.getBoundingClientRect().width]);
      assert.ok(widths[1] < widths[0] * 0.6, "a single card does not stretch across the desktop grid");
    }

    await noJsPage.goto(`${origin}${route}`);
    assert.equal(await noJsPage.locator("dialog.training-dialog").getAttribute("aria-hidden"), "true", `${language}: dialog remains hidden without JavaScript`);
    assert.equal(await noJsPage.locator("dialog.training-dialog").isVisible(), false, `${language}: dialog is closed without JavaScript`);
    assert.equal(await noJsPage.locator("[data-training-event]").isVisible(), true, `${language}: no-JS event`);
    assert.equal(
      await event.locator(".training-card-description").innerText(),
      await noJsPage.locator("[data-training-event] .training-card-description").innerText(),
      `${language}: event description is unchanged by measurement conversion`
    );
    assert.equal(
      await event.locator(".training-tags span:last-child").innerText(),
      await noJsPage.locator("[data-training-event] .training-tags span:last-child").innerText(),
      `${language}: birth year is unchanged by measurement conversion`
    );
    assert.equal(await noJsPage.locator("[data-training-filters]").isVisible(), false, `${language}: no-JS filters hidden`);
    assert.equal(await noJsPage.locator("#open-submit-modal").isVisible(), false, `${language}: no-JS submission button hidden`);
    assert.equal(await noJsPage.locator('.training-banner a[href="#training-advertise"]').isVisible(), true, `${language}: no-JS contact link`);
    await noJsPage.locator(".training-faq details").last().locator("summary").click();
    assert.equal(await noJsPage.locator(".training-faq [data-faq-submit-link]").getAttribute("href"), "#training-advertise", `${language}: FAQ retains a no-JS contact path`);
    assert.equal(await noJsPage.locator(".training-faq details").last().locator("p").isVisible(), true, `${language}: FAQ works without JavaScript`);
    assert.equal(await noJsPage.locator("[data-training-advertise] [data-protected-email]").innerText(), "kontakt@hockeytools.org");
    assert.equal(await noJsPage.locator("[data-training-advertise] [data-protected-email]").getAttribute("href"), `${prefix}/advertising/`);
    await page.goto(`${origin}${prefix}/`);
    assert.equal(await page.locator(`main a[href="${route}"]`).count(), 1, `${language}: homepage link`);
    await page.goto(`${origin}${prefix}/hockey-parents/`);
    assert.equal(await page.locator(`main a[href="${route}"]`).count(), 1, `${language}: parents link`);
  }

  await page.goto(`${origin}/sv/hockey-training-events/`);
  const event = page.locator("[data-training-event]:not([data-test-fixture])");
  const status = page.locator("[data-training-status]");
  const filters = page.locator("[data-training-filters]");
  const eventText = await event.innerText();
  for (const detail of ["Munkedal", "Sverige", "2017", "21 timmar på is", "Pris inklusive moms", "Fråga arrangören", "7 pass"]) {
    assert.ok(eventText.includes(detail), `event includes ${detail}`);
  }
  assert.deepEqual((await event.locator(".training-tags span").allTextContents()).slice(0, 2), ["Utespelare", "Målvakt"]);
  assert.equal(await event.locator(".training-card-actions a").innerText(), "Visa inbjudan ↗");
  await event.locator(".training-card-logo").evaluate((image) => { image.src = "/assets/missing-test-logo.png"; });
  await page.waitForFunction(() => document.querySelector(".training-card-logo").getAttribute("src") === "/assets/training-event-placeholder.svg");
  await page.setViewportSize({ width: 320, height: 900 });
  await filters.locator('[name="type"]').selectOption("training");
  assert.equal(await event.isVisible(), false);
  assert.match(await status.innerText(), /Inga aktiviteter/);
  await page.getByRole("button", { name: "Rensa filter" }).click();
  await filters.locator('[name="type"]').selectOption("program");
  await filters.locator('[name="country"]').selectOption("se");
  await filters.locator('[name="city"]').fill("MUNKE");
  await filters.locator('[name="birthYear"]').fill("2017");
  await filters.locator('[name="from"]').fill("2027-05-01");
  await filters.locator('[name="to"]').fill("2027-05-23");
  assert.equal(await event.isVisible(), true);
  await filters.locator('[name="from"]').fill("2027-05-03");
  await filters.locator('[name="to"]').fill("2027-05-22");
  assert.equal(await event.isVisible(), false, "date range without a session does not match");
  await filters.locator('[name="from"]').fill("2027-06-01");
  assert.match(await status.innerText(), /Slutdatum/);
  await filters.locator('[name="birthYear"]').fill("20");
  assert.match(await status.innerText(), /fyrsiffrigt/);
  await page.getByRole("button", { name: "Rensa filter" }).click();
  await filters.locator('[name="birthYear"]').fill("2016");
  assert.equal(await event.isVisible(), false);
  await page.getByRole("button", { name: "Rensa filter" }).click();
  await page.waitForFunction(() => !document.querySelector("[data-training-event]").hidden);

  await event.evaluate((node) => {
    const fixture = node.cloneNode(true);
    fixture.dataset.positions = "skater";
    fixture.dataset.birthYears = "2018";
    fixture.dataset.testFixture = "true";
    node.parentElement.append(fixture);
  });
  const fixture = page.locator('[data-test-fixture="true"]');
  await page.locator("#filter-position").selectOption("skater");
  assert.equal(await event.isVisible(), true, "SwedeHockey matches the skater filter");
  assert.equal(await fixture.isVisible(), true, "skater matches position filter");
  await filters.locator('[name="birthYear"]').fill("2017");
  assert.equal(await event.isVisible(), true);
  assert.equal(await fixture.isVisible(), false, "birth year combines with position");
  await filters.locator('[name="birthYear"]').fill("2018");
  assert.equal(await event.isVisible(), false);
  assert.equal(await fixture.isVisible(), true);
  await page.locator("#filter-position").selectOption("goalie");
  assert.equal(await fixture.isVisible(), false, "skater does not match goalie");
  await filters.locator('[name="birthYear"]').fill("2017");
  assert.equal(await event.isVisible(), true, "SwedeHockey matches the goalie filter");
  await page.getByRole("button", { name: "Rensa filter" }).click();
  await fixture.evaluate((node) => node.remove());

  const dialog = page.locator("dialog.training-dialog");
  await page.locator("#open-submit-modal").click();
  assert.equal(await dialog.evaluate((node) => node.open && node.matches(":modal")), true);
  assert.equal(await dialog.locator('[name="organizer"]').evaluate((node) => document.activeElement === node), true, "dialog focuses the first input");
  const draft = dialog.locator("[data-submission-draft]");
  const copyButton = dialog.locator("[data-copy-submission]");
  assert.equal(await copyButton.isVisible(), false, "copy action is hidden before form validation");
  await dialog.getByRole("button", { name: "Förbered e-post" }).click();
  assert.equal(await draft.isVisible(), false, "required fields block empty submission");
  await dialog.locator('[name="organizer"]').fill("Hockeyklubben");
  await dialog.locator('[name="event"]').fill("Sommarträning");
  await dialog.locator('[name="type"]').selectOption("camp");
  await dialog.locator('[name="start"]').fill("2027-07-01");
  await dialog.locator('[name="end"]').fill("2027-06-30");
  assert.equal(await dialog.locator('[name="end"]').evaluate((node) => node.validity.customError), true);
  await dialog.locator('[name="end"]').fill("2027-07-02");
  await dialog.locator('[name="city"]').fill("Munkedal");
  await dialog.locator('[name="birthYear"]').fill("2017");
  await dialog.locator('[name="position"]').selectOption("both");
  await dialog.locator('[name="price"]').fill("500 kr");
  await dialog.locator('[name="url"]').fill("ftp://example.com");
  assert.equal(await dialog.locator('[name="url"]').evaluate((node) => node.checkValidity()), false);
  await dialog.locator('[name="url"]').fill("https://example.com/anmalan");
  await dialog.locator('[name="email"]').fill("organizer@example.com");
  await dialog.locator('[name="pitch"]').fill("x".repeat(201));
  assert.equal((await dialog.locator('[name="pitch"]').inputValue()).length, 200);
  await dialog.locator('[name="organizer"]').fill("   ");
  await dialog.getByRole("button", { name: "Förbered e-post" }).click();
  assert.equal(await draft.isVisible(), false, "whitespace does not satisfy required fields");
  await dialog.locator('[name="organizer"]').fill("Hockeyklubben");
  await dialog.getByRole("button", { name: "Förbered e-post" }).click();
  assert.equal(await draft.isVisible(), true);
  assert.equal(await copyButton.isVisible(), true);
  await copyButton.click();
  await page.waitForFunction(() => document.querySelector("[data-copy-status]")?.textContent === "Kopierat!");
  assert.equal(await dialog.locator("[data-copy-status]").innerText(), "Kopierat!");
  const copiedDetails = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copiedDetails, /Sommarträning/);
  assert.match(copiedDetails, /Pris inklusive moms: 500 kr/);
  assert.match(copiedDetails, /https:\/\/example\.com\/anmalan/);
  const emailDraft = new URL(await draft.getAttribute("href"));
  assert.equal(emailDraft.pathname, "kontakt@hockeytools.org");
  assert.match(emailDraft.searchParams.get("body"), /Sommarträning/);
  assert.match(emailDraft.searchParams.get("body"), /https:\/\/example\.com\/anmalan/);
  await dialog.locator('[name="city"]').fill("Uddevalla");
  assert.equal(await draft.isVisible(), false, "editing invalidates the prepared draft");
  assert.equal(await copyButton.isVisible(), false, "editing hides the stale copy action");
  await dialog.getByRole("button", { name: "Stäng" }).click();
  assert.equal(await dialog.isVisible(), false);
  assert.equal(await page.locator("#open-submit-modal").evaluate((node) => document.activeElement === node), true, "closing returns focus to the trigger");
  await page.locator("[data-training-advertise] [data-open-submission]").click();
  assert.equal(await dialog.isVisible(), true);
  assert.equal(await dialog.getAttribute("aria-hidden"), "false");
  await page.keyboard.press("Escape");
  assert.equal(await dialog.isVisible(), false);
  await page.waitForFunction(() => document.querySelector(".training-dialog").getAttribute("aria-hidden") === "true");
  assert.equal(await page.getByRole("dialog").count(), 0, "Escape hides the dialog from the accessibility tree");

  await page.locator(".site-header [data-language]").selectOption("fi");
  await page.waitForURL(`${origin}/fi/hockey-training-events/`);
  assert.equal(await page.locator("[data-training-event]").isVisible(), true, "language switch keeps the calendar page");

  await page.evaluate(() => localStorage.setItem("hockeytools-language", "sv"));
  await page.goto(`${origin}/404.html`);
  assert.deepEqual(await page.locator(".site-header nav a").allTextContents(), navigationLabels.sv);
  assert.deepEqual(await page.locator(".site-footer [data-footer-nav] a").allTextContents(), navigationLabels.sv);
});
