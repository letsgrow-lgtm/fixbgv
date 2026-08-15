# Fix My BGV — Project Memory

This file is a full handoff/context transfer for Claude Code. Read this before making any changes — it explains what this project is, how it's built, what's already been decided (and why), and what's still open.

## What this is

**Fix My BGV** is a confidential advisory website for Indian salaried professionals dealing with employment-record problems: BGV (background verification) flags, PF/UAN mismatches, missing relieving letters, notice-period disputes, employment overlap, and similar exit-document issues.

The audience is anxious, often mid-panic, and wary of scams — every design and copy decision on this site is filtered through that: no fake urgency, no fabricated stats/social proof, no discount-popup tricks. Calm, specific, documentation-metaphor tone throughout ("case review," "case file," document/checkmark iconography).

Two services are sold:
- **Case Review — ₹1999**: understand what's actually going on, get a written next-step plan.
- **Resolution Support — ₹3999**: everything in Case Review, plus drafting (declaration letters, HR/grievance drafts) and an escalation strategy.

## Tech stack

Plain static site. **No framework, no build step, no backend.**

- HTML — 11 pages, no templating (each page is a full standalone file, shared header/footer/nav markup copy-pasted across all of them — if you edit the header/footer/nav, you must edit it in all 11 files)
- CSS — one file, `assets/css/style.css`
- JavaScript — one file, `assets/js/main.js`, vanilla (no jQuery/React/Vue), all functions registered in a single `DOMContentLoaded` listener at the top
- Fonts/icons — Google Fonts CDN (Fraunces, Inter, Caveat, Material Symbols Outlined), no self-hosting

### Running it locally

```powershell
powershell -File D:\FixMyBGV-Website\serve.ps1
```

This starts a minimal PowerShell `HttpListener` server on `http://localhost:5500`. **If you move the project folder, update the `$root` path at the top of `serve.ps1` first** — it's hardcoded to the current location, not relative.

## File structure

```
FixMyBGV-Website/
├── index.html              Homepage — hero, "who this is for", process, testimonial, CTA
├── services.html           Pricing (2 service cards)
├── which-service.html      Comparison table (desktop) + comparison card list (mobile <700px)
├── check-your-risk.html    5-question risk quiz → personalized result + WhatsApp handoff
├── know-your-rights.html   General guidance content + link to checklist.html
├── faq.html                Accordion FAQ with category filter chips
├── testimonials.html       Quote-first cards, niche filter, expandable case detail + CTA
├── book.html                Booking page: quick 2-field WhatsApp form + full multi-step intake wizard
├── thank-you.html          Post-submit page, builds the WhatsApp handoff link
├── disclaimer.html         Legal: scope, refund policy, confidentiality, who shouldn't book
├── checklist.html          Standalone printable "Before You Panic" checklist
├── serve.ps1               Local dev server (PowerShell HttpListener, port 5500)
└── assets/
    ├── css/style.css       Entire design system, ~1190 lines
    ├── js/main.js          Entire site behavior, ~1220 lines
    └── img/
        ├── logo-mark.svg        Icon-only logo mark (document + checkmark), brand colors
        ├── logo-header.png      Full header/footer logo lockup (raster)
        ├── stamp-verified.svg   Decorative "verified" stamp used on testimonials
        ├── mended-timeline.svg  (decorative asset)
        └── logo-full*.{png,jpeg}  UNUSED — dead files, safe to delete (see Known Issues)
```

## Design system

### Colors — pixel-sampled from the real client logo, not guessed

```css
--navy: #071E3A       /* headings, dark surfaces — sampled from logo, NOT #0B1B3D (an earlier wrong guess) */
--blue: #1149D3       /* primary brand blue — sampled from logo checkmark */
--blue-light / --blue-600 / --blue-50   /* all derived via color-mix(), never hardcoded */
--blue-gradient: linear-gradient(135deg, var(--blue-light), var(--blue))
--green: #1D9E75      /* severity: "likely clear" — semantic use ONLY, not decorative */
--amber: #EF9F27      /* severity: "needs clarification" — semantic use ONLY */
--red: #E24B4A        /* severity: "needs active resolution" — semantic use ONLY */
--bg: #FBF9FC  --surface: #fff  --surface-alt / --surface-warm: color-mix() tints of navy/blue
--text-muted: #565F6D  --text-faint: #8A8F9C
```

**Hard rule established this project: no colors outside this token system.** Every new component must derive its color from these tokens (via `var()` or `color-mix()`), never a new hardcoded hex. The one deliberate exception is the WhatsApp FAB, which uses WhatsApp's own brand green (`#25D366` → `#128C7E`) instead of site blue — because it needs to be instantly recognizable as WhatsApp, not because the "brand colors only" rule was relaxed generally.

### Type

- `--font-head: 'Fraunces', serif` — all headings, italic for testimonial/quote treatment
- `--font-body: 'Inter', sans-serif` — everything else
- `--font-script: 'Caveat', cursive` — used sparingly for hand-written "marginalia" asides (`.margin-note`) and the popup's quiet dismiss link — this is a recognizable signature touch, don't overuse it or it loses meaning

### Key reusable component classes

- `.reveal` / `.is-visible` — scroll-triggered fade-in, driven by `initReveal()`. **Important gotcha**: the `IntersectionObserver` threshold is `0` (not a fraction) on purpose — a percentage threshold can never fire for an element taller than the viewport, which once caused an entire form card to stay invisible forever. Don't "fix" this back to a fraction.
- `.issue-card .ic` — organic blob-shaped icon badge (`border-radius: 40% 60% 55% 45% / 50% 45% 55% 50%`) — a deliberate anti-generic-circle-icon choice, reused in the popup pills too
- `.chip-row` / `.filter-chip` / `.chip-indicator` — sliding-pill filter chips, used twice with two *different* JS behaviors: `initFilterChips()` (scrolls to an anchor + flashes it — used on faq.html) vs `initTestimonialFilter()` (shows/hides cards — used on testimonials.html). Don't confuse the two patterns.
- `.site-popup*` — the single sitewide exit-intent/engagement popup (see below)
- `.compare-table-wrap` / `.compare-mobile-list` — desktop table vs. mobile card-list for the service comparison, swapped via a `max-width: 700px` media query. The mobile version exists because the table alone was unreadable on phones (checkmarks/prices got cut off with no visible way to scroll).
- `.testimonial-card` / `.testimonial-quote` / `.testimonial-case-detail` / `.testimonial-reveal-btn` — quote shown first, Problem/Found/Path-forward detail hidden behind a "See how we solved it" toggle (CSS `grid-template-rows: 0fr → 1fr` trick, no JS height measuring), with a booking CTA only reachable after expanding

### The popup (`initSitePopup()` in main.js, `.site-popup*` in CSS)

Currently a single-question diagnostic survey, shown once per session via three triggers (exit-intent, 70% scroll depth, 45s idle) — never on `book.html`, `thank-you.html`, or `check-your-risk.html`. Structure:
- Blue-gradient header band with the logo mark + wordmark + close button
- Amber "Quick diagnostic" badge (reuses `.hero-badge`, same class as the homepage hero pill)
- Headline: "How serious does your situation feel right now?"
- Three big pill buttons, colored `--blue-light` → `--blue` → `--navy` (light-to-dark = calm-to-urgent — deliberately NOT green/amber/red, per explicit client instruction to keep this brand-only)
- All three route to `book.html`, just with a different `?service=` query param (or none) — the point is everyone lands on the booking page where they can pick the quick WhatsApp form or the full wizard themselves, not that the popup itself decides for them
- Quiet Caveat-font "Just browsing for now" dismiss line

This has been iterated on 3 times based on client feedback — if asked to touch it again, re-read this section first so you don't regress a decision that was already made deliberately (e.g. don't reintroduce green/amber/red, don't shrink it back below ~460px, don't remove the header band).

## JS architecture

Everything lives in `assets/js/main.js`, one `DOMContentLoaded` listener calling ~30 `init*()` functions, most of which no-op immediately if their target element isn't present on the current page (so it's safe that this one file is `<script defer>`-loaded on every page). Notable ones:

- `SITE_CONFIG` (top of file) — `whatsappNumber` and `email`, read by every WhatsApp/mailto link site-wide. **Both are still placeholders — see Known Issues.**
- `buildWhatsAppLink(text)` — the single place all `wa.me` links are constructed, properly `encodeURIComponent`-escaped
- `initFormWizard()` / `goToWizardStep()` / `validateWizardStep()` — the multi-step booking form on book.html
- `initRiskQuiz()` — the 5-question quiz, writes its result to `sessionStorage` (`fixmybgv_quiz_summary`, `fixmybgv_quiz_service`, `fixmybgv_quiz_bucket`) which `initBookingForm()` reads back to prefill book.html
- `initThankYouPage()` — builds the personalized WhatsApp handoff message from `sessionStorage`

## Known issues / launch blockers (prioritized)

1. **`SITE_CONFIG.whatsappNumber` is still `"91XXXXXXXXXX"`** (main.js, top of file) — every WhatsApp button/FAB/popup pill on the site is non-functional until this is the real business number. This is the single biggest blocker.
2. **`SITE_CONFIG.email` is still `"contact@fixmybgv.in"`** placeholder — confirm/replace.
3. **No server-side lead capture.** Every form is 100% client-side — `book.html`'s intake form has no `action=`, it just redirects to `thank-you.html` and relies on the visitor manually sending a WhatsApp message. If they close the tab, the lead is gone with zero record anywhere. Needs a backend fallback (Formspree, a Sheets webhook, anything) before this is safe to rely on commercially.
4. **No analytics installed anywhere** (no GA4/Clarity/Hotjar/Plausible — verified, not just unconfigured). Recommend Microsoft Clarity (free, privacy-reasonable) at minimum, to see where people drop off in the quiz/wizard.
5. **No founder/human identity anywhere on the site.** Flagged repeatedly across multiple audits as the single highest-leverage trust gap — no name, photo, or credential shown anywhere, for a service asking people to hand over sensitive employment/PF documents. Research on comparable sites (legal/advisory) shows visitors look headline → practitioner photo → CTA, in that order.
6. **Dead files to clean up**: `assets/img/logo-full.png` (492K), `logo-full-transparent.png` (504K), `logo-full.jpeg` (124K) are all unreferenced anywhere — safe to delete. Also a stray temp file `assets/img/stamp-verified.svg.tmp.15592.4637215f7367`.
7. **No git repository.** `git init` this before doing further work — there's currently no version history and no undo if an edit goes wrong (this project already survived one full local-drive loss this year and had to be manually recovered).
8. **3 hotlinked external images** in index.html's severity-card section (`images.pexels.com/...`, not self-hosted) — duotone-filtered via CSS so they don't read as generic stock, but the site's visual integrity depends on Pexels's URLs never changing. Worth downloading and self-hosting.
9. Google Fonts has no self-hosted fallback — if the CDN is ever slow/blocked, the site silently degrades to system fonts (not broken, just loses its typographic identity).

## Conventions to keep following

- **Copy voice**: plain, specific, no hype. Never fabricate client counts, review numbers, or urgency ("only 2 slots left" etc.) — this was explicitly rejected earlier as actively harmful for this anxious, scam-wary audience.
- **Testimonials are anonymized by design** (no names/photos) — this is a stated trust promise on testimonials.html, don't undermine it by adding client photos/video later without re-checking that page's copy.
- **Severity colors (green/amber/red) are semantic, not decorative** — they mean "likely clear / needs clarification / needs active resolution" everywhere they appear (quiz results, testimonial badges). Don't reuse them for unrelated UI unless the client explicitly asks (they did once, for the popup, then explicitly asked to remove them again — see popup section above).
- **Verify claims by reading the actual file/computed style, not from memory** — this codebase has been rebuilt from a lost-drive recovery once already; don't assume a CSS variable name or class exists without grepping for it first (e.g. `--font-hand` was a wrong guess at one point — the real variable is `--font-script`).
- When testing in a Browser-pane-style tool, screenshots taken immediately after a DOM change are sometimes stale — prefer `getComputedStyle`/DOM assertions over a single screenshot, and if using CSS animations, call `.getAnimations().forEach(a => a.finish())` before reading final state.

## Latest updates (most recent first)

- WhatsApp FAB recolored to WhatsApp's real brand green (was using site blue)
- Mobile touch-target pass: hamburger menu button and back-to-top button bumped to 44×44px minimum; footer links given proper padding (were relying on margin only, ~23px tap height)
- Small hover/tap micro-animations added: back-to-top lift-on-hover, footer links slide right on hover, hamburger compresses on tap
- Popup rebuilt 3 times based on feedback: generic icon-circle modal → branded document-fold + organic icons → single-question diagnostic survey with severity-colored pills → recolored to brand-only blue/navy tones, routing simplified so every answer lands on `book.html` (with different `?service=` params) instead of three different destinations
- `logo-mark.svg` color-corrected (was still using the old pre-correction navy/blue hex values baked into the SVG file itself, inconsistent with the CSS token fix)
- `--navy` token corrected from `#0B1B3D` to `#071E3A` after pixel-sampling the actual logo file — the old value was a plausible-but-wrong guess from an earlier session
- testimonials.html restructured: real-feeling client quotes shown first, Problem/Found/Path-forward detail hidden behind a reveal button, booking CTA appears only after reveal, niche filter chips added
- which-service.html: added a dedicated mobile card-list layout for the comparison section (the table alone was unusable on phones — no visible way to discover horizontal scroll)

## Suggested next steps, roughly in priority order

1. Get the real WhatsApp number and email into `SITE_CONFIG` — nothing else matters until this works
2. `git init` + first commit
3. Add a founder identity section (name/photo/short note) somewhere prominent — homepage and/or book.html
4. Wire up a backend fallback for the intake form + add Microsoft Clarity
5. Delete the dead `logo-full*` files and the stray `.svg.tmp` file
6. Self-host the 3 Pexels images used on index.html
