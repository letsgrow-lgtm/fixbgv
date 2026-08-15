/* ==========================================================================
   Fix My BGV — Shared site behavior
   ========================================================================== */

/* ---- Business contact config -------------------------------------------
   TODO: Replace these two placeholders with the real business WhatsApp
   number (with country code, digits only) and contact email before this
   site goes live. Every WhatsApp button/FAB and mailto link on the site
   reads from this single place.
   -------------------------------------------------------------------- */
const SITE_CONFIG = {
  whatsappNumber: "91XXXXXXXXXX", // TODO: replace with real WhatsApp number
  email: "contact@fixmybgv.in",   // TODO: replace with real business email
};

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initMobileNav();
  initAccordions();
  initReveal();
  initBackToTop();
  initWhatsAppFab();
  initActiveNav();
  initFilterChips();
  initWhatsAppLinks();
  initBookingForm();
  initFormWizard();
  initQuickLeadForm();
  initReadinessTracker();
  initThankYouPage();
  initRiskQuiz();
  initTestimonialCarousel();
  initHeroIntro();
  initMagneticButtons();
  initHeroParallax();
  initSitePopup();
  initTestimonialReveal();
  initTestimonialFilter();
});

/* ---------------- Hero mouse-parallax (index.html only) ----------------
   Uses the standalone CSS `translate` property rather than `transform`,
   so it composes with the existing idle-float @keyframes (which owns
   `transform`) instead of overriding it each frame. Fine-pointer only,
   rAF-throttled, no-ops instantly on every other page. */
function initHeroParallax() {
  if (prefersReducedMotion()) return;
  if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;

  const hero = document.querySelector(".hero");
  const visual = document.querySelector(".hero-visual");
  if (!hero || !visual) return;

  const mainCard = document.querySelector(".floating-card--main");
  const smallCard = document.querySelector(".floating-card--small");
  const motif = document.querySelector(".hero-motif");
  let raf = null;

  hero.addEventListener("mousemove", (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const rect = visual.getBoundingClientRect();
      const px = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const py = (e.clientY - rect.top - rect.height / 2) / rect.height;
      if (mainCard) mainCard.style.translate = `${px * 14}px ${py * 10}px`;
      if (smallCard) smallCard.style.translate = `${px * 8}px ${py * 6}px`;
      if (motif) motif.style.translate = `${px * -6}px ${py * -4}px`;
      raf = null;
    });
  });
  hero.addEventListener("mouseleave", () => {
    [mainCard, smallCard, motif].forEach((el) => { if (el) el.style.translate = ""; });
  });
}

/* ---------------- Lightweight CSS-3D tilt on cards ----------------
   Same safe pattern as the magnetic buttons: fine-pointer only, listener
   attached solely while hovering a given card, rAF-throttled, skipped
   entirely for touch devices and prefers-reduced-motion. This is plain
   CSS perspective/rotate — no WebGL, no added library, no continuous
   background work when nothing is being hovered. */
/* ---------------- Magnetic hover on primary CTAs ----------------
   Only enabled on fine-pointer devices (mouse/trackpad) — mousemove
   listener is attached solely while the pointer is over a given button
   and removed on leave, so idle cost is zero. Skipped entirely on touch
   and for prefers-reduced-motion. */
function initMagneticButtons() {
  if (prefersReducedMotion()) return;
  if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;

  document.querySelectorAll(".btn-primary").forEach((btn) => {
    let raf = null;
    const onMove = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        btn.style.transform = `translate(${relX * 0.12}px, ${relY * 0.22}px)`;
        raf = null;
      });
    };
    btn.addEventListener("pointerenter", () => btn.addEventListener("mousemove", onMove));
    btn.addEventListener("pointerleave", () => {
      btn.removeEventListener("mousemove", onMove);
      btn.style.transform = "";
    });
  });
}

/* ==========================================================================
   Hero entrance (index.html only) — plays once on load, never on scroll.
   Pure progressive enhancement: if GSAP fails to load (blocked/offline),
   these elements simply render in their normal visible CSS state.
   ========================================================================== */
function initHeroIntro() {
  if (!window.gsap) return;

  const badge = document.querySelector(".hero .hero-badge");
  const h1 = document.querySelector(".hero h1");
  if (!badge || !h1) return; // not on this page

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return; // leave elements in their natural visible state, no animation
  }

  const lede = document.querySelector(".hero .lede");
  const btnRow = document.querySelector(".hero .btn-row");
  const trust = document.querySelector(".hero .trust-strip");
  const visual = document.querySelector(".hero-visual");
  const progressFill = document.querySelector(".hero-visual .progress-fill");
  const targets = [badge, h1, lede, btnRow, trust].filter(Boolean);

  gsap.set(targets, { opacity: 0, y: 16 });
  if (visual) gsap.set(visual, { opacity: 0, y: 20 });
  if (progressFill) gsap.set(progressFill, { width: "0%" });

  const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.7 } });
  tl.to(targets, { opacity: 1, y: 0, stagger: 0.08 });
  if (visual) tl.to(visual, { opacity: 1, y: 0, duration: 0.8 }, "-=0.5");
  if (progressFill) tl.to(progressFill, { width: "60%", duration: 0.9, ease: "power2.out" }, "-=0.4");
}

/* ==========================================================================
   Testimonial carousel (index.html)
   ========================================================================== */
const TESTIMONIALS_DATA = [
  { quote: "I finally understood what the real issue was — the biggest value was clarity and direction.", attrib: "Software Professional, Bengaluru" },
  { quote: "Someone finally listened to the full timeline instead of giving generic advice.", attrib: "IT Employee, Hyderabad" },
  { quote: "I felt more in control after the call — it moved me from panic to a structured plan.", attrib: "Candidate with Offer in Hand" },
  { quote: "It wasn't just advice — it was a proper case review, backed by the actual facts.", attrib: "Senior Analyst, Pune" },
  { quote: "The drafting and strategy support helped me actually move the matter forward.", attrib: "Technology Professional, Noida" },
  { quote: "The call reduced a lot of unnecessary panic and made the situation feel manageable again.", attrib: "Product Support Professional" },
];

function initTestimonialCarousel() {
  const root = document.getElementById("testi-carousel");
  const wrap = document.getElementById("testi-content-wrap");
  const dotsWrap = document.getElementById("testi-dots");
  const prevBtn = document.getElementById("testi-prev");
  const nextBtn = document.getElementById("testi-next");
  if (!root || !wrap || !dotsWrap) return;

  const total = TESTIMONIALS_DATA.length;
  let index = 0;
  let autoTimer = null;

  function paint() {
    const big = TESTIMONIALS_DATA[index];
    const small1 = TESTIMONIALS_DATA[(index + 1) % total];
    const small2 = TESTIMONIALS_DATA[(index + 2) % total];

    document.getElementById("testi-big-quote").textContent = big.quote;
    document.getElementById("testi-big-attrib").textContent = "— " + big.attrib;
    document.getElementById("testi-small-1-quote").textContent = `"${small1.quote}"`;
    document.getElementById("testi-small-1-attrib").textContent = "— " + small1.attrib;
    document.getElementById("testi-small-2-quote").textContent = `"${small2.quote}"`;
    document.getElementById("testi-small-2-attrib").textContent = "— " + small2.attrib;

    dotsWrap.querySelectorAll(".testi-dot").forEach((d, i) => d.classList.toggle("active", i === index));
  }

  function goTo(newIndex, dir) {
    index = (newIndex + total) % total;
    wrap.classList.add(dir === "next" ? "is-leaving-left" : "is-leaving-right");
    setTimeout(() => {
      paint();
      wrap.classList.remove("is-leaving-left", "is-leaving-right");
    }, 220);
    resetAutoplay();
  }

  TESTIMONIALS_DATA.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "testi-dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", `Go to testimonial ${i + 1}`);
    dot.addEventListener("click", () => goTo(i, i > index ? "next" : "prev"));
    dotsWrap.appendChild(dot);
  });

  prevBtn.addEventListener("click", () => goTo(index - 1, "prev"));
  nextBtn.addEventListener("click", () => goTo(index + 1, "next"));

  function resetAutoplay() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(index + 1, "next"), 6500);
  }
  root.addEventListener("mouseenter", () => clearInterval(autoTimer));
  root.addEventListener("mouseleave", resetAutoplay);

  paint();
  resetAutoplay();
}

/* ---------------- Header shadow on scroll ---------------- */
function initHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;
  const HIDE_THRESHOLD = 80; // don't hide until scrolled this far down

  function update() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 8);

    if (y > HIDE_THRESHOLD && y > lastY) {
      header.classList.add("is-hidden"); // scrolling down — hide
    } else if (y < lastY || y <= HIDE_THRESHOLD) {
      header.classList.remove("is-hidden"); // scrolling up or near top — show
    }
    lastY = y;
    ticking = false;
  }

  update();
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
}

/* ---------------- Mobile nav ---------------- */
function initMobileNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".mobile-nav");
  if (!toggle || !nav) return;
  const closeNav = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.querySelector(".material-symbols-outlined").textContent = "menu";
    document.body.style.overflow = "";
  };
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".material-symbols-outlined").textContent = open ? "close" : "menu";
    document.body.style.overflow = open ? "hidden" : "";
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));
}

/* ---------------- Accordions (FAQ, pricing details, compare toggle) ---------------- */
function initAccordions() {
  document.querySelectorAll(".accordion-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = btn.nextElementSibling;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const group = btn.closest("[data-accordion-group]");

      if (group && !expanded) {
        group.querySelectorAll(".accordion-trigger").forEach((otherBtn) => {
          if (otherBtn !== btn) {
            otherBtn.setAttribute("aria-expanded", "false");
            otherBtn.nextElementSibling.style.maxHeight = null;
          }
        });
      }

      btn.setAttribute("aria-expanded", String(!expanded));
      panel.style.maxHeight = !expanded ? panel.scrollHeight + "px" : null;
    });
  });
}

/* ---------------- Scroll reveal ---------------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    /* threshold: 0 (not a fraction) — a percentage-based threshold can never
       be satisfied by an element taller than the viewport itself, which would
       leave it permanently invisible. rootMargin alone controls how far into
       view something needs to be before it reveals, and that works at any size. */
    { threshold: 0, rootMargin: "0px 0px -40px 0px" }
  );
  items.forEach((el) => io.observe(el));
}

/* ---------------- Back to top ---------------- */
function initBackToTop() {
  const btn = document.querySelector(".back-to-top");
  if (!btn) return;
  window.addEventListener(
    "scroll",
    () => btn.classList.toggle("is-visible", window.scrollY > 600),
    { passive: true }
  );
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ---------------- WhatsApp FAB visibility ----------------
   Hidden at the very top of the page so it never sits on top of the hero's
   own CTA buttons/pills, and hidden again whenever another primary tap target
   (quiz Back/Next, form submit, pricing CTA) is on screen, since the FAB sits
   fixed at bottom-right and would otherwise cover them. */
function initWhatsAppFab() {
  const fab = document.querySelector(".whatsapp-fab");
  if (!fab) return;

  let pastThreshold = window.scrollY > 350;
  let obscured = false;
  const update = () => fab.classList.toggle("is-visible", pastThreshold && !obscured);

  window.addEventListener(
    "scroll",
    () => {
      pastThreshold = window.scrollY > 350;
      update();
    },
    { passive: true }
  );

  const dangerEls = document.querySelectorAll(
    ".hero-cta-wrap, .quiz-nav, #intake-form button[type='submit'], .price-card .btn-block"
  );
  if (dangerEls.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(() => {
      obscured = [...dangerEls].some((el) => {
        const r = el.getBoundingClientRect();
        return r.bottom > 0 && r.top < window.innerHeight;
      });
      update();
    });
    dangerEls.forEach((el) => io.observe(el));
  }

  update();
}

/* ---------------- Site popup (exit-intent / engagement) ----------------
   One popup, three possible triggers — exit-intent (desktop), a scroll-depth
   threshold, and a time-on-page threshold (both work on mobile, where
   exit-intent can't). Shows once per browser session, offers a next step
   instead of a discount, and never appears on the booking form or the
   thank-you page where it would just be an interruption. */
function initSitePopup() {
  const path = location.pathname.split("/").pop() || "index.html";
  if (path === "book.html" || path === "thank-you.html" || path === "check-your-risk.html") return;
  if (sessionStorage.getItem("fixmybgv_popup_shown")) return;

  const overlay = document.createElement("div");
  overlay.className = "site-popup-overlay";
  overlay.innerHTML = `
    <div class="site-popup" role="dialog" aria-modal="true" aria-labelledby="site-popup-title">
      <div class="site-popup-header">
        <span class="site-popup-fold" aria-hidden="true"></span>
        <span class="site-popup-header-mark"><img src="assets/img/logo-mark.svg" alt="" /></span>
        <span class="site-popup-header-word">Fix My BGV</span>
        <button type="button" class="site-popup-close" aria-label="Close">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div class="site-popup-body">
        <div class="hero-badge" style="margin-bottom:18px;"><span class="material-symbols-outlined" style="font-size:18px">bolt</span>Quick diagnostic — 20 seconds</div>
        <h3 id="site-popup-title">How serious does your situation feel right now?</h3>
        <div class="site-popup-survey">
          <button type="button" class="site-popup-pill is-calm" data-popup-action="explore">
            <span class="material-symbols-outlined">search</span>
            <span>Just want to understand what's going on</span>
          </button>
          <button type="button" class="site-popup-pill is-warn" data-popup-action="review">
            <span class="material-symbols-outlined">flag</span>
            <span>I think there's a real issue, not sure how bad</span>
          </button>
          <button type="button" class="site-popup-pill is-urgent" data-popup-action="urgent">
            <span class="material-symbols-outlined">priority_high</span>
            <span>It's urgent — I need help now</span>
          </button>
        </div>
        <button type="button" class="site-popup-dismiss" data-popup-action="dismiss">Just browsing for now</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const dismissForSession = () => sessionStorage.setItem("fixmybgv_popup_shown", "1");

  const show = () => {
    if (sessionStorage.getItem("fixmybgv_popup_shown")) return;
    overlay.classList.add("is-visible");
    dismissForSession();
    cleanupTriggers();
  };
  const hide = () => overlay.classList.remove("is-visible");

  overlay.querySelector(".site-popup-close").addEventListener("click", hide);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) hide(); });
  overlay.querySelectorAll("[data-popup-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-popup-action");
      hide();
      if (action === "explore") {
        window.location.href = "book.html";
      } else if (action === "review") {
        window.location.href = "book.html?service=review";
      } else if (action === "urgent") {
        window.location.href = "book.html?service=strategy";
      }
    });
  });

  /* Trigger 1: exit-intent (desktop) — mouse leaves toward the browser chrome */
  const onMouseLeave = (e) => { if (e.clientY <= 0) show(); };
  document.addEventListener("mouseleave", onMouseLeave);

  /* Trigger 2: scroll depth past 80% of the page */
  const onScroll = () => {
    const scrolled = window.scrollY + window.innerHeight;
    const total = document.documentElement.scrollHeight;
    if (total > 0 && scrolled / total > 0.8) show();
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Trigger 3: time on page, for visitors who neither scroll far nor exit */
  const idleTimer = setTimeout(show, 45000);

  function cleanupTriggers() {
    document.removeEventListener("mouseleave", onMouseLeave);
    window.removeEventListener("scroll", onScroll);
    clearTimeout(idleTimer);
  }
}

/* ---------------- Active nav link ---------------- */
function initActiveNav() {
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav-link]").forEach((a) => {
    const target = a.getAttribute("data-nav-link");
    if (target === path) {
      a.setAttribute("aria-current", "page");
      a.classList.add("active");
    }
  });
}

/* ---------------- Filter chips (FAQ topics / services categories) ---------------- */
function initFilterChips() {
  document.querySelectorAll("[data-chip-group]").forEach((group) => {
    const indicator = document.createElement("span");
    indicator.className = "chip-indicator";
    indicator.setAttribute("aria-hidden", "true");
    group.style.position = "relative";
    group.insertBefore(indicator, group.firstChild);

    const moveIndicatorTo = (chip) => {
      if (!chip) return;
      indicator.style.width = chip.offsetWidth + "px";
      indicator.style.transform = `translateX(${chip.offsetLeft}px)`;
      indicator.classList.add("is-ready");
    };

    const activeChip = group.querySelector(".filter-chip.active") || group.querySelector(".filter-chip");
    // offsetWidth is 0 until layout settles on some browsers right after insert — defer one frame
    requestAnimationFrame(() => moveIndicatorTo(activeChip));

    group.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => moveIndicatorTo(chip));
    });
  });

  document.querySelectorAll("[data-chip-target]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const targetId = chip.getAttribute("data-chip-target");
      const group = chip.closest("[data-chip-group]");
      if (group) {
        group.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
      }
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        el.classList.add("card-flash");
        setTimeout(() => el.classList.remove("card-flash"), 900);
      }
    });
  });
}

/* ---------------- Testimonial case-detail reveal ----------------
   The quote is the headline; the Problem/Found/Path-forward breakdown stays
   collapsed until asked for, so the page reads like reviews first, case
   studies second. grid-template-rows 0fr->1fr gives a smooth height
   animation without measuring scrollHeight in JS. */
function initTestimonialReveal() {
  document.querySelectorAll(".testimonial-reveal-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".testimonial-card");
      if (!card) return;
      const expanded = card.classList.toggle("is-expanded");
      btn.setAttribute("aria-expanded", String(expanded));
      const label = btn.querySelector(".btn-label");
      if (label) label.textContent = expanded ? "Hide case details" : "See how we solved it";
    });
  });
}

/* ---------------- Testimonial niche filter ----------------
   Independent of initFilterChips (that one scrolls to an anchor; this one
   shows/hides cards by data-category so a visitor can see cases closest
   to their own situation). */
function initTestimonialFilter() {
  const group = document.querySelector("[data-testimonial-filter-group]");
  if (!group) return;
  const chips = [...group.querySelectorAll(".filter-chip")];
  const cards = [...document.querySelectorAll(".testimonial-card[data-category]")];
  if (!chips.length || !cards.length) return;

  const indicator = document.createElement("span");
  indicator.className = "chip-indicator";
  indicator.setAttribute("aria-hidden", "true");
  group.style.position = "relative";
  group.insertBefore(indicator, group.firstChild);
  const moveIndicatorTo = (chip) => {
    indicator.style.width = chip.offsetWidth + "px";
    indicator.style.transform = `translateX(${chip.offsetLeft}px)`;
    indicator.classList.add("is-ready");
  };

  const applyFilter = (category) => {
    cards.forEach((card) => {
      const match = category === "all" || card.getAttribute("data-category") === category;
      card.classList.toggle("is-filtered-out", !match);
    });
  };

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      moveIndicatorTo(chip);
      applyFilter(chip.getAttribute("data-filter") || "all");
    });
  });

  const initial = group.querySelector(".filter-chip.active") || chips[0];
  requestAnimationFrame(() => moveIndicatorTo(initial));
  applyFilter(initial.getAttribute("data-filter") || "all");
}

/* ---------------- WhatsApp links ---------------- */
function buildWhatsAppLink(text) {
  const base = `https://wa.me/${SITE_CONFIG.whatsappNumber}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

function initWhatsAppLinks() {
  const defaultMsg = "Hi, I'd like to ask about Fix My BGV services.";
  document.querySelectorAll("[data-whatsapp]").forEach((el) => {
    const custom = el.getAttribute("data-whatsapp");
    const msg = custom && custom.length > 1 ? custom : defaultMsg;
    el.setAttribute("href", buildWhatsAppLink(msg));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });
  document.querySelectorAll("[data-mailto]").forEach((el) => {
    el.setAttribute("href", `mailto:${SITE_CONFIG.email}`);
  });
  document.querySelectorAll("[data-email-text]").forEach((el) => {
    el.textContent = SITE_CONFIG.email;
  });
}

/* ==========================================================================
   Booking / Intake form (book.html)
   ========================================================================== */
function initBookingForm() {
  const form = document.getElementById("intake-form");
  if (!form) return;

  /* Pre-select service from ?service= query param (set by Book buttons) */
  const params = new URLSearchParams(location.search);
  const preselect = params.get("service");
  if (preselect) {
    const input = form.querySelector(`input[name="service"][value="${preselect}"]`);
    if (input) input.checked = true;
  }

  /* Prefill from the risk-check quiz, if the visitor arrived from it */
  if (params.get("from") === "quiz") {
    try {
      const quizSummary = sessionStorage.getItem("fixmybgv_quiz_summary");
      const summaryField = form.querySelector('textarea[name="summary"]');
      if (quizSummary && summaryField && !summaryField.value) {
        summaryField.value = quizSummary + "\n\n(Add any extra detail below.)";
      }
      const bucket = sessionStorage.getItem("fixmybgv_quiz_bucket");
      if (bucket) {
        showToast(`Brought over your risk-check result: ${bucket}`);
      }
    } catch (err) {
      /* ignore */
    }
  }

  /* Dynamic employer rows */
  const employerWrap = document.getElementById("employer-list");
  const addEmployerBtn = document.getElementById("add-employer");
  let employerCount = 0;

  function addEmployerRow() {
    employerCount += 1;
    const idx = employerCount;
    const block = document.createElement("div");
    block.className = "employer-block";
    block.innerHTML = `
      <div class="employer-title">Employer ${idx}</div>
      ${idx > 1 ? '<button type="button" class="employer-remove" aria-label="Remove this employer"><span class="material-symbols-outlined">close</span></button>' : ""}
      <div class="form-grid">
        <div class="field">
          <label>Company name</label>
          <input type="text" name="employer_name_${idx}" placeholder="e.g. Acme Technologies Pvt Ltd" />
        </div>
        <div class="field">
          <label>Joining date</label>
          <input type="date" name="employer_join_${idx}" />
        </div>
        <div class="field">
          <label>Actual last working date / exit date</label>
          <input type="date" name="employer_exit_${idx}" />
        </div>
        <div class="field">
          <label>Date of resignation email</label>
          <input type="date" name="employer_resign_${idx}" />
        </div>
        <div class="field">
          <label>Notice period served?</label>
          <select name="employer_notice_${idx}">
            <option value="">Select one</option>
            <option>Fully served</option>
            <option>Partially served</option>
            <option>Not served</option>
          </select>
        </div>
        <div class="field">
          <label>Salary received during the disputed period?</label>
          <select name="employer_salary_${idx}">
            <option value="">Select one</option>
            <option>Yes</option>
            <option>No</option>
            <option>Partially</option>
            <option>Not applicable</option>
          </select>
        </div>
        <div class="field">
          <label>Relieving / experience letter issued?</label>
          <select name="employer_relieving_${idx}">
            <option value="">Select one</option>
            <option>Yes</option>
            <option>No</option>
            <option>Not sure</option>
          </select>
        </div>
        <div class="field">
          <label>PF contribution made during that period?</label>
          <select name="employer_pf_${idx}">
            <option value="">Select one</option>
            <option>Yes</option>
            <option>No</option>
            <option>Not sure</option>
          </select>
        </div>
        <div class="field">
          <label>Has any BGV query referred to this employer?</label>
          <select name="employer_bgvquery_${idx}">
            <option value="">Select one</option>
            <option>Yes</option>
            <option>No</option>
            <option>Not yet, but expecting it</option>
          </select>
        </div>
      </div>`;
    employerWrap.appendChild(block);
    animateIn(block);
    const removeBtn = block.querySelector(".employer-remove");
    if (removeBtn) removeBtn.addEventListener("click", () => block.remove());
  }

  if (employerWrap) {
    addEmployerRow();
    addEmployerBtn.addEventListener("click", addEmployerRow);
  }

  /* Conditional urgency-deadline field */
  const urgentRadios = form.querySelectorAll('input[name="urgent"]');
  const deadlineWrap = document.getElementById("deadline-field");
  if (urgentRadios.length && deadlineWrap) {
    const syncDeadline = () => {
      const isYes = form.querySelector('input[name="urgent"]:checked')?.value === "Yes";
      if (isYes) {
        deadlineWrap.style.display = "flex";
        animateIn(deadlineWrap);
      } else if (deadlineWrap.style.display !== "none") {
        animateOut(deadlineWrap, () => { deadlineWrap.style.display = "none"; });
      }
    };
    urgentRadios.forEach((r) => r.addEventListener("change", syncDeadline));
    syncDeadline();
  }

  /* Validation + submit */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstError = null;

    /* Text / select / textarea required fields */
    form.querySelectorAll("[data-required]").forEach((field) => {
      const wrap = field.closest(".field");
      const valid = field.value && field.value.trim() !== "";
      if (wrap) wrap.classList.toggle("has-error", !valid);
      if (!valid && !firstError) firstError = field;
    });

    /* Required radio groups, e.g. data-required-group="service" on the wrapper */
    form.querySelectorAll("[data-required-group]").forEach((wrap) => {
      const groupName = wrap.getAttribute("data-required-group");
      const inputs = form.querySelectorAll(`input[name="${groupName}"]`);
      const valid = Array.from(inputs).some((i) => i.checked);
      wrap.classList.toggle("has-error", !valid);
      if (!valid && !firstError) firstError = inputs[0];
    });

    /* Declaration checkboxes — every box must be checked */
    const declarationBoxes = form.querySelectorAll('input[name="declaration"]');
    if (declarationBoxes.length) {
      const declOk = Array.from(declarationBoxes).every((cb) => cb.checked);
      const declWrap = document.getElementById("declaration-wrap");
      if (declWrap) declWrap.classList.toggle("has-error", !declOk);
      if (!declOk && !firstError) firstError = declarationBoxes[0];
    }

    if (firstError) {
      const step = firstError.closest(".form-step");
      if (step) goToWizardStep(form, Number(step.getAttribute("data-step")));
      firstError.closest(".field, .form-section, [data-required-group]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast("Please complete the highlighted fields before submitting.");
      return;
    }

    const summary = buildIntakeSummary(form);
    try {
      sessionStorage.setItem("fixmybgv_intake_summary", summary.whatsappText);
      sessionStorage.setItem("fixmybgv_name", summary.name);
    } catch (err) {
      /* sessionStorage unavailable — thank-you page falls back to default text */
    }
    window.location.href = "thank-you.html";
  });
}

/* ---------------- Intake form: step-by-step wizard ----------------
   Same fields as before, just shown a few at a time behind Next/Back and a
   progress bar — long forms convert better when the remaining length is
   hidden than when it's all visible at once. Only steps that actually have
   required fields (service, basic info, urgency) block advancing; the
   optional steps just move forward with whatever's filled in. */
function goToWizardStep(form, index) {
  const steps = Array.from(form.querySelectorAll(".form-step"));
  if (!steps.length) return;
  const clamped = Math.max(0, Math.min(index, steps.length - 1));
  steps.forEach((s) => s.classList.toggle("is-active", Number(s.getAttribute("data-step")) === clamped));

  const backBtn = document.getElementById("wizard-back");
  const nextBtn = document.getElementById("wizard-next");
  const submitBtn = document.getElementById("wizard-submit");
  const fill = document.getElementById("wizard-progress");
  const label = document.getElementById("wizard-progress-label");
  const stepNames = ["Service", "Basic info", "Your situation", "Timeline & documents", "Stage & urgency", "Declaration"];

  if (backBtn) backBtn.disabled = clamped === 0;
  const isLast = clamped === steps.length - 1;
  if (nextBtn) nextBtn.style.display = isLast ? "none" : "";
  if (submitBtn) submitBtn.style.display = isLast ? "flex" : "none";
  if (fill) fill.style.width = `${((clamped + 1) / steps.length) * 100}%`;
  if (label) label.textContent = `Step ${clamped + 1} of ${steps.length} — ${stepNames[clamped] || ""}`;

  form.dataset.wizardStep = String(clamped);
}

function validateWizardStep(form, index) {
  const step = form.querySelector(`.form-step[data-step="${index}"]`);
  if (!step) return true;
  let ok = true;
  let firstError = null;

  step.querySelectorAll("[data-required]").forEach((field) => {
    const wrap = field.closest(".field");
    const valid = field.value && field.value.trim() !== "";
    if (wrap) wrap.classList.toggle("has-error", !valid);
    if (!valid) { ok = false; if (!firstError) firstError = field; }
  });

  step.querySelectorAll("[data-required-group]").forEach((wrap) => {
    const groupName = wrap.getAttribute("data-required-group");
    const inputs = form.querySelectorAll(`input[name="${groupName}"]`);
    const valid = Array.from(inputs).some((i) => i.checked);
    wrap.classList.toggle("has-error", !valid);
    if (!valid) { ok = false; if (!firstError) firstError = inputs[0]; }
  });

  if (!ok) {
    firstError?.closest(".field, [data-required-group]")?.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast("Please fill in the highlighted field to continue.");
  }
  return ok;
}

function initFormWizard() {
  const form = document.getElementById("intake-form");
  if (!form || !form.querySelector(".form-step")) return;

  const backBtn = document.getElementById("wizard-back");
  const nextBtn = document.getElementById("wizard-next");
  const totalSteps = form.querySelectorAll(".form-step").length;

  goToWizardStep(form, 0);

  nextBtn?.addEventListener("click", () => {
    const current = Number(form.dataset.wizardStep || 0);
    if (!validateWizardStep(form, current)) return;
    goToWizardStep(form, current + 1);
    form.closest(".card")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  backBtn?.addEventListener("click", () => {
    const current = Number(form.dataset.wizardStep || 0);
    goToWizardStep(form, current - 1);
    form.closest(".card")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* Land directly on the declaration step if arriving with everything already
     decided (e.g. a repeat visitor), otherwise always start at step 0. */
  void totalSteps;
}

/* ---------------- Quick lead-capture form (book.html) ----------------
   A 2-field alternative to the full intake form, for visitors who want a
   callback before committing to anything longer. Routes straight to
   WhatsApp with a pre-filled message, same pattern as the rest of the site. */
function initQuickLeadForm() {
  const form = document.getElementById("quick-lead-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameField = form.querySelector('[name="quick_name"]');
    const phoneField = form.querySelector('[name="quick_phone"]');
    let ok = true;
    [nameField, phoneField].forEach((field) => {
      const wrap = field.closest(".field");
      const valid = field.value && field.value.trim() !== "";
      if (wrap) wrap.classList.toggle("has-error", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      showToast("Please add your name and number so we can call you back.");
      return;
    }
    const msg = `Hi, I'd like a callback about Fix My BGV services.\nName: ${nameField.value.trim()}\nNumber: ${phoneField.value.trim()}`;
    window.open(buildWhatsAppLink(msg), "_blank", "noopener");
  });
}

/* ---------------- Document-readiness tracker (book.html) ----------------
   Turns the "documents available" checklist from a plain form field into a
   small progress indicator — same data, framed as "how ready am I" instead
   of "here's another list of checkboxes." */
function initReadinessTracker() {
  const docsBoxes = document.querySelectorAll('input[name="docs"]');
  const ring = document.getElementById("readiness-ring");
  const pctLabel = document.getElementById("readiness-pct");
  const textLabel = document.getElementById("readiness-label");
  if (!docsBoxes.length || !ring) return;

  const circumference = 2 * Math.PI * 18; // matches the r="18" circle
  const total = docsBoxes.length;

  const update = () => {
    const checked = Array.from(docsBoxes).filter((cb) => cb.checked).length;
    const pct = Math.round((checked / total) * 100);
    ring.style.strokeDashoffset = String(circumference - (pct / 100) * circumference);
    if (pctLabel) pctLabel.textContent = `${pct}%`;
    if (textLabel) {
      textLabel.textContent =
        checked === 0 ? "Not started yet" :
        pct === 100 ? "Fully ready — nice." :
        `You're ${pct}% ready for your review`;
    }
  };

  ring.style.strokeDasharray = String(circumference);
  docsBoxes.forEach((cb) => cb.addEventListener("change", update));
  update();
}

function buildIntakeSummary(form) {
  const data = new FormData(form);
  const name = data.get("full_name") || "";
  const service = data.get("service") || "Not sure — please guide me";
  const serviceLabel =
    service === "review"
      ? "BGV / Employment Record Case Review (₹1999)"
      : service === "strategy"
      ? "Resolution Strategy & Drafting Support (₹3999)"
      : "Not sure — please guide me";
  const city = data.get("city") || "";
  const status = data.get("job_status") || "";
  const urgency = data.get("urgent") || "No";
  const deadline = data.get("deadline") || "";
  const stage = data.get("stage") || "";
  const issues = data.getAll("issue");

  const lines = [
    "Hi, I'd like to book a consultation with Fix My BGV.",
    "",
    `Name: ${name || "(not provided)"}`,
    `Service required: ${serviceLabel}`,
    city ? `City/State: ${city}` : null,
    status ? `Current job status: ${status}` : null,
    issues.length ? `Nature of issue: ${issues.join(", ")}` : null,
    stage ? `Current stage: ${stage}` : null,
    `Live/urgent BGV situation: ${urgency}${urgency === "Yes" && deadline ? " (" + deadline + ")" : ""}`,
    "",
    "I've submitted the intake form on the website — sharing this note to confirm and start scheduling.",
  ].filter(Boolean);

  return { name, whatsappText: lines.join("\n") };
}

function initThankYouPage() {
  const link = document.getElementById("whatsapp-continue");
  if (!link) return;
  let text = "";
  try {
    text = sessionStorage.getItem("fixmybgv_intake_summary") || "";
    const name = sessionStorage.getItem("fixmybgv_name");
    const nameEl = document.getElementById("thankyou-name");
    if (nameEl && name) nameEl.textContent = `Thanks, ${name.split(" ")[0]} — `;
  } catch (err) {
    /* ignore */
  }
  link.setAttribute("href", buildWhatsAppLink(text || "Hi, I'd like to book a consultation with Fix My BGV."));
  link.setAttribute("target", "_blank");
  link.setAttribute("rel", "noopener");
}

/* ==========================================================================
   Risk-check quiz (check-your-risk.html)
   ========================================================================== */
function initRiskQuiz() {
  const card = document.getElementById("quiz-card");
  if (!card) return;

  const steps = Array.from(card.querySelectorAll(".quiz-step"));
  const total = steps.length;
  const progressFill = document.getElementById("quiz-progress");
  const backBtn = document.getElementById("quiz-back");
  const nextBtn = document.getElementById("quiz-next");
  const nav = document.getElementById("quiz-nav");
  const result = document.getElementById("quiz-result");
  let current = 0;

  function updateProgress() {
    const pct = ((current) / total) * 100;
    progressFill.style.width = pct + "%";
  }

  function showStep(i) {
    steps.forEach((s, idx) => s.classList.toggle("is-active", idx === i));
    backBtn.disabled = i === 0;
    nextBtn.innerHTML = i === total - 1
      ? 'See my result <span class="material-symbols-outlined" style="font-size:18px;">task_alt</span>'
      : 'Next <span class="material-symbols-outlined" style="font-size:18px;">arrow_forward</span>';
    updateProgress();
  }

  backBtn.addEventListener("click", () => {
    if (current > 0) {
      current -= 1;
      showStep(current);
    }
  });

  nextBtn.addEventListener("click", () => {
    const checked = steps[current].querySelector("input:checked");
    if (!checked) {
      showToast("Please select an option to continue.");
      return;
    }
    if (current < total - 1) {
      current += 1;
      showStep(current);
    } else {
      finishQuiz();
    }
  });

  function finishQuiz() {
    let sum = 0;
    const answerLabels = [];
    const concerns = [];
    steps.forEach((step) => {
      const checked = step.querySelector("input:checked");
      if (checked) {
        const value = parseInt(checked.value, 10);
        sum += value;
        const label = checked.closest(".quiz-option").querySelector(".opt-label").textContent.trim();
        answerLabels.push(`${step.querySelector(".quiz-question").textContent.trim()} → ${label}`);
        /* Only the answers that actually signalled some risk (value > 0) are
           worth echoing back — "no overlap that I know of" isn't a concern
           worth repeating to the visitor as if it were one. */
        if (value > 0) concerns.push(label);
      }
    });

    const maxScore = total * 2;
    const pct = Math.min(100, Math.round((sum / maxScore) * 100));

    let bucket, badgeClass, title, desc, service, recTitle, recDesc;
    if (sum <= 3) {
      bucket = "Likely Clear";
      badgeClass = "badge-green";
      title = "Your case looks largely clear";
      desc = "Based on your answers, there's no strong signal of a real compliance problem. This looks more like something a short, confirmatory review can settle — so you can stop worrying and move forward with confidence.";
      service = "review";
      recTitle = "BGV / Employment Record Case Review — ₹1999";
      recDesc = "A focused review to confirm there's nothing to fix, and to arm you with the right way to explain anything that comes up.";
    } else if (sum <= 7) {
      bucket = "Needs Clarification";
      badgeClass = "badge-amber";
      title = "Your case needs clarification, not panic";
      desc = "This is the most common category. Something in your records — an overlap, a mismatch, a missing document — needs to be understood and explained properly, but it doesn't automatically mean a serious problem.";
      service = "review";
      recTitle = "BGV / Employment Record Case Review — ₹1999";
      recDesc = "Start with a Case Review to pin down exactly what's going on, how serious it is, and what to do next.";
    } else {
      bucket = "Needs Active Resolution";
      badgeClass = "badge-red";
      title = "Your case needs active, structured resolution";
      desc = "Your answers point to a genuine documentation or employer-side problem that's unlikely to resolve itself. The sooner you have a clear strategy and the right communication in place, the better.";
      service = "strategy";
      recTitle = "Resolution Strategy & Drafting Support — ₹3999";
      recDesc = "You'll get a resolution roadmap, drafting support for declarations/communications, and a follow-up call to help you actually move it forward.";
    }

    document.getElementById("result-badge").textContent = bucket;
    document.getElementById("result-badge").className = "badge " + badgeClass;
    document.getElementById("result-title").textContent = title;
    document.getElementById("result-desc").textContent = desc;
    document.getElementById("result-marker").style.left = pct + "%";
    document.getElementById("result-rec-title").textContent = recTitle;
    document.getElementById("result-rec-desc").textContent = recDesc;
    document.getElementById("result-cta").setAttribute("href", `book.html?service=${service}&from=quiz`);

    /* Echo the visitor's own specific answers back to them instead of only
       showing generic bucket text — same underlying data, framed as "we
       looked at your case" rather than "here's which of 3 groups you're in." */
    const personalizedWrap = document.getElementById("result-personalized");
    const personalizedList = document.getElementById("result-personalized-list");
    if (personalizedWrap && personalizedList) {
      if (concerns.length) {
        personalizedList.innerHTML = concerns
          .map((c) => `<li style="display:flex;gap:8px;"><span class="material-symbols-outlined" style="font-size:16px;color:var(--blue);margin-top:1px;">chevron_right</span>${c}</li>`)
          .join("");
        personalizedWrap.style.display = "block";
      } else {
        personalizedWrap.style.display = "none";
      }
    }

    const whatsappSendBtn = document.getElementById("result-whatsapp-send");
    if (whatsappSendBtn) {
      whatsappSendBtn.onclick = () => {
        const lines = [
          `Hi, I just took the Fix My BGV risk check. My result: ${bucket}.`,
          concerns.length ? `Flagged: ${concerns.join("; ")}.` : "",
          `Suggested next step: ${recTitle}.`,
        ].filter(Boolean);
        window.open(buildWhatsAppLink(lines.join("\n")), "_blank", "noopener");
      };
    }

    nav.style.display = "none";
    result.classList.add("is-active");

    try {
      sessionStorage.setItem("fixmybgv_quiz_bucket", bucket);
      sessionStorage.setItem("fixmybgv_quiz_service", service);
      sessionStorage.setItem(
        "fixmybgv_quiz_summary",
        `Risk check result: ${bucket}\n\n${answerLabels.join("\n")}`
      );
    } catch (err) {
      /* sessionStorage unavailable — booking form simply won't prefill */
    }
  }

  const retakeBtn = document.getElementById("quiz-retake");
  if (retakeBtn) {
    retakeBtn.addEventListener("click", () => {
      steps.forEach((step) => {
        step.querySelectorAll("input").forEach((i) => (i.checked = false));
      });
      current = 0;
      showStep(0);
      nav.style.display = "flex";
      result.classList.remove("is-active");
      card.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  showStep(0);
}

/* ---------------- Lightweight entrance/exit helpers (native Web Animations API,
   zero bytes added — built into every modern browser) ---------------- */
function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function animateIn(el) {
  if (!el || !el.animate || prefersReducedMotion()) return;
  el.animate(
    [
      { opacity: 0, transform: "translateY(-8px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" }
  );
}
function animateOut(el, onDone) {
  if (!el || !el.animate || prefersReducedMotion()) {
    if (onDone) onDone();
    return;
  }
  const anim = el.animate(
    [
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0, transform: "translateY(-6px)" },
    ],
    { duration: 180, easing: "ease-in" }
  );
  anim.onfinish = () => { if (onDone) onDone(); };
}

/* ---------------- Toast ---------------- */
let toastTimer = null;
function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3200);
}
