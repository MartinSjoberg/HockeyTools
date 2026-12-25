"use strict";

(() => {
  function matchesDates(dates, start, end, from, to) {
    if (!from && !to) return true;
    if (dates.length) return dates.some((date) => (!from || date >= from) && (!to || date <= to));
    return Boolean(start && end && (!from || end >= from) && (!to || start <= to));
  }

  function matchesPosition(positions, selected) {
    return !selected || positions.includes(selected);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { matchesDates, matchesPosition };
    return;
  }

  const calendar = document.querySelector("[data-training-calendar]");
  if (!calendar) return;

  const form = calendar.querySelector("[data-training-filters]");
  const status = calendar.querySelector("[data-training-status]");
  if (!form || !status) throw new Error("Training calendar filters or status are missing.");

  const controls = Object.fromEntries(["type", "country", "city", "from", "to", "birthYear", "position"].map((name) => {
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
    const position = controls.position.value;
    const invalidYear = birthYear !== "" && !/^\d{4}$/.test(birthYear);
    const invalidDates = Boolean(from && to && from > to);
    let visible = 0;
    const events = [...calendar.querySelectorAll("[data-training-event]")];

    for (const event of events) {
      const dates = event.dataset.dates ? event.dataset.dates.split(",") : [];
      const years = event.dataset.birthYears.split(",");
      const matches = !invalidYear && !invalidDates
        && (!type || event.dataset.type === type)
        && (!country || event.dataset.country === country)
        && (!city || normalize(event.dataset.city).includes(city))
        && (!birthYear || years.includes(birthYear))
        && matchesPosition(event.dataset.positions.split(",").filter(Boolean), position)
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

  calendar.querySelectorAll("[data-logo-fallback]").forEach((image) => {
    const useFallback = () => {
      image.closest(".training-card-logo-wrap")?.classList.add("training-card-logo-fallback");
      if (image.getAttribute("src") !== image.dataset.logoFallback) image.src = image.dataset.logoFallback;
    };
    image.addEventListener("error", useFallback);
    if (image.complete && !image.naturalWidth) useFallback();
  });

  const dialog = calendar.querySelector(".training-dialog");
  const submission = calendar.querySelector("[data-submission-form]");
  const closeButton = calendar.querySelector("[data-close-submission]");
  const submissionStatus = calendar.querySelector("[data-submission-status]");
  const draft = calendar.querySelector("[data-submission-draft]");
  const copyButton = calendar.querySelector("[data-copy-submission]");
  const copyStatus = calendar.querySelector("[data-copy-status]");
  if (!dialog || !submission || !closeButton || !submissionStatus || !draft || !copyButton || !copyStatus) throw new Error("Training submission dialog is incomplete.");
  const start = submission.elements.namedItem("start");
  const end = submission.elements.namedItem("end");
  if (!start || !end) throw new Error("Training submission dates are missing.");
  let submissionDetails = "";

  const openDialog = () => {
    dialog.setAttribute("aria-hidden", "false");
    dialog.showModal();
  };
  calendar.querySelectorAll("[data-open-submission]").forEach((button) => {
    button.addEventListener("click", openDialog);
    button.hidden = false;
  });
  const faqSubmitLink = calendar.querySelector("[data-faq-submit-link]");
  if (!faqSubmitLink) throw new Error("Training FAQ submission link is missing.");
  faqSubmitLink.href = "#open-submit-modal";
  faqSubmitLink.addEventListener("click", (event) => {
    event.preventDefault();
    openDialog();
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    if (!dialog.open) dialog.setAttribute("aria-hidden", "true");
  });
  const updateSubmission = () => {
    end.setCustomValidity(start.value && end.value && end.value < start.value ? submission.dataset.invalidDates : "");
    draft.hidden = true;
    draft.removeAttribute("href");
    submissionStatus.textContent = "";
    copyButton.hidden = true;
    copyStatus.textContent = "";
    submissionDetails = "";
  };
  const copyLegacy = (text) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    dialog.append(textarea);
    try {
      textarea.select();
      return document.execCommand("copy");
    } finally {
      textarea.remove();
    }
  };
  submission.addEventListener("input", updateSubmission);
  submission.addEventListener("change", updateSubmission);
  submission.addEventListener("submit", (event) => {
    event.preventDefault();
    updateSubmission();
    submission.querySelectorAll('input[type="text"], textarea').forEach((control) => { control.value = control.value.trim(); });
    if (!submission.reportValidity()) return;
    const lines = [...submission.querySelectorAll("input, select, textarea")].map((control) => {
      const value = control.tagName === "SELECT" ? control.selectedOptions[0].textContent : control.value.trim();
      return `${control.labels[0].textContent}: ${value}`;
    });
    submissionDetails = lines.join("\n");
    draft.href = `mailto:kontakt@hockeytools.org?subject=${encodeURIComponent(submission.dataset.subject)}&body=${encodeURIComponent(submissionDetails)}`;
    draft.hidden = false;
    copyButton.hidden = false;
    submissionStatus.textContent = submission.dataset.draftMessage;
  });
  copyButton.addEventListener("click", async () => {
    if (!submissionDetails) return;
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(submissionDetails);
        } catch {
          if (!copyLegacy(submissionDetails)) throw new Error("Clipboard copy failed.");
        }
      } else if (!copyLegacy(submissionDetails)) throw new Error("Clipboard copy failed.");
      copyStatus.textContent = copyButton.dataset.copied;
    } catch {
      copyStatus.textContent = copyButton.dataset.copyFailed;
    }
  });
  form.hidden = false;
  update();
})();
