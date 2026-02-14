"use strict";

/* ==========
   Helpers
========== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

/* ==========
   Glow Mode Toggle
========== */
const glowToggle = $("#glowToggle");
if (glowToggle) {
  glowToggle.addEventListener("click", () => {
    const isOn = document.body.classList.toggle("glow");
    glowToggle.setAttribute("aria-pressed", String(isOn));
    showToast(isOn ? "Glow mode on ✨" : "Glow mode off");
  });
}

/* ==========
   Scroll spy (active nav link)
========== */
const navLinks = $$(".nav-link");
const sections = $$("[data-section]");

const linkById = new Map(
  navLinks
    .map(a => {
      const href = a.getAttribute("href") || "";
      if (!href.startsWith("#")) return null;
      return [href.slice(1), a];
    })
    .filter(Boolean)
);

const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute("id");
      if (!id) return;

      navLinks.forEach(a => a.classList.remove("active"));
      const active = linkById.get(id);
      if (active) active.classList.add("active");
    });
  },
  { root: null, threshold: 0.55 }
);

sections.forEach(sec => spy.observe(sec));

/* ==========
   Reveal-on-scroll
========== */
const revealEls = $$(".reveal");
const revealObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        revealObs.unobserve(e.target);
      }
    });
  },
  { threshold: 0.18 }
);

revealEls.forEach(el => revealObs.observe(el));

/* ==========
   Expandable details (no inline onclick)
========== */
$$("[data-details]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.getAttribute("data-details");
    const panel = $(`#details-${key}`);
    if (!panel) return;

    const isOpen = !panel.hidden;
    panel.hidden = isOpen;
    btn.setAttribute("aria-expanded", String(!isOpen));
    btn.textContent = isOpen ? "Show key details" : "Hide key details";
  });
});

/* ==========
   Ticket picker jump
========== */
$$("[data-jump]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetSel = btn.getAttribute("data-jump");
    const target = targetSel ? $(targetSel) : null;
    if (!target) return;

    target.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("Jumped to your best match ↓");
  });
});

/* ==========
   Back to top button
========== */
const toTop = $("#toTop");
if (toTop) {
  window.addEventListener("scroll", () => {
    const show = window.scrollY > 700;
    toTop.hidden = !show;
  });

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ==========
   Form validation + smooth confirmation
========== */
const form = $("#questionForm");
if (form) {
  const fields = ["name", "email", "topic", "message"];

  function setError(id, msg) {
    const hint = $(`[data-error-for="${id}"]`);
    const input = $(`#${id}`);
    if (hint) hint.textContent = msg || "";
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function validate() {
    let ok = true;

    const name = ($("#name")?.value || "").trim();
    const email = ($("#email")?.value || "").trim();
    const topic = ($("#topic")?.value || "").trim();
    const message = ($("#message")?.value || "").trim();

    fields.forEach(f => setError(f, ""));

    if (name.length < 2) {
      setError("name", "Please enter your name (at least 2 characters).");
      ok = false;
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      setError("email", "Please enter a valid email address.");
      ok = false;
    }

    if (!topic) {
      setError("topic", "Please choose a topic.");
      ok = false;
    }

    if (message.length < 10) {
      setError("message", "Add a bit more detail (at least 10 characters).");
      ok = false;
    }

    return ok;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!validate()) {
      showToast("Check the form fields highlighted below.");
      return;
    }

    // No backend: simulate a successful send
    const topic = ($("#topic")?.value || "your plan").trim();
    form.reset();
    fields.forEach(f => setError(f, ""));
    showToast(`Sent! We'll follow up about: ${topic}.`);
  });
}
