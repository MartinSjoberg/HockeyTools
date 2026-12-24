"use strict";

(() => {
  function matchesDates(dates, start, end, from, to) {
    if (!from && !to) return true;
    if (dates.length) return dates.some((date) => (!from || date >= from) && (!to || date <= to));
    return Boolean(start && end && (!from || end >= from) && (!to || start <= to));
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { matchesDates };
    return;
  }

  const calendar = document.querySelector("[data-training-calendar]");
  if (!calendar) return;

  const form = calendar.querySelector("[data-training-filters]");
  const status = calendar.querySelector("[data-training-status]");
  const events = [...calendar.querySelectorAll("[data-training-event]")];
  if (!form || !status) throw new Error("Training calendar filters or status are missing.");

  const controls = Object.fromEntries(["type", "country", "city", "from", "to", "birthYear"].map((name) => {
    const control = form.elements.namedItem(name);
    if (!control) throw new Error(`Training calendar filter is missing: ${name}`);
    return [name, control];
  }));
  const normalize = (value) => value.trim().normalize("NFC").toLocaleLowerCase();

  function update() {
    const type = controls.type.value;
    const country = controls.country.value;
    const city = normalize(controls.city.value);
    const from = controls.from.value;
    const to = controls.to.value;
    const birthYear = controls.birthYear.value.trim();
    const invalidYear = birthYear !== "" && !/^\d{4}$/.test(birthYear);
    const invalidDates = Boolean(from && to && from > to);
    let visible = 0;

    for (const event of events) {
      const dates = event.dataset.dates ? event.dataset.dates.split(",") : [];
      const years = event.dataset.birthYears.split(",");
      const matches = !invalidYear && !invalidDates
        && (!type || event.dataset.type === type)
        && (!country || event.dataset.country === country)
        && (!city || normalize(event.dataset.city).includes(city))
        && (!birthYear || years.includes(birthYear))
        && matchesDates(dates, event.dataset.start, event.dataset.end, from, to);
      event.hidden = !matches;
      if (matches) visible += 1;
    }

    status.textContent = invalidYear ? calendar.dataset.invalidYear
      : invalidDates ? calendar.dataset.invalidDates
      : visible ? `${calendar.dataset.countLabel}: ${visible} / ${events.length}`
      : calendar.dataset.emptyMessage;
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("reset", () => window.setTimeout(update, 0));
  form.addEventListener("submit", (event) => event.preventDefault());
  form.hidden = false;
  update();
})();
