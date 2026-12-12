# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Static website + order management dashboard for **Be Flourished Florist** (beflourishedflorals.com), hosted on GitHub Pages (branch: `main`, repo: `machocoyote/Bri_website`). No build step — vanilla HTML/CSS/JS only. No npm, no bundler.

**Never use stock images anywhere on this site** — owner's explicit standing rule. Every photo must be a real photo of the business's own work (the `IMG_*.jpg` files in the repo root) or something the owner supplies. If a new image is needed and no existing real photo fits, ask the owner for one or offer to generate custom (clearly non-photographic) artwork rather than reaching for a stock photo host.

## Deployment

Push to `main` on `machocoyote/Bri_website` → GitHub Pages auto-deploys to beflourishedflorals.com.  
Development branch: `claude/floral-business-website-6fArg`.  
Never push directly to main without user approval.

```bash
git push -u origin claude/floral-business-website-6fArg
```

## File structure

| File | Purpose |
|---|---|
| `index.html` | Public website — single-page with sections: hero, marquee, about, services, gallery, reviews (hidden until JSONbin populated), contact, footer |
| `styles.css` | All public site CSS. CSS variables in `:root`. Reviews section appended at bottom. |
| `script.js` | Public site JS: nav scroll, mobile menu, scroll reveal (IntersectionObserver), seasonal banner, contact form (Formspree), reviews fetch (JSONbin) |
| `dashboard.html` | Password-protected order management SPA. Views: overview, orders, calendar, reviews, settings |
| `dashboard.css` | Dashboard-only CSS. Brand CSS variables redefined at top. |
| `dashboard.js` | Dashboard logic: auth, orders CRUD (localStorage), calendar, reviews management (localStorage + JSONbin sync), email draft modals |
| `feedback.html` | Standalone customer feedback page — linked from thank-you emails |
| `feedback.css` | Self-contained CSS for feedback page (does NOT import styles.css; redefines `:root` vars) |
| `feedback.js` | Feedback form logic: URL param extraction, star rating hints, anonymous toggle, Formspree AJAX submit |
| `holiday-theme.css` | December-only visual theme (colors, snow, string lights, festive copy toggles). Inert outside the active window — see Holiday season below. |
| `holiday-effects.js` | Activates/deactivates `holiday-season`, renders falling snow, computes the Christmas order deadline shown in holiday copy |
| `cookie-consent.js` | One-time privacy notice banner (no tracking cookies exist to actually gate — see privacy.html) |
| `privacy.html` | Standalone privacy policy page, linked from both public footers |
| `CNAME` | `beflourishedflorals.com` |

## Key external services

- **Formspree** — contact form (`ID: xeevnpgd`), feedback form (`ID: FEEDBACK_FORM_ID` placeholder in feedback.html — owner must replace)
- **JSONbin.io** — free public bin stores approved reviews JSON array. Dashboard writes via `X-Master-Key` header (PUT). Homepage reads publicly (GET, no key). Bin ID placeholder `YOUR_JSONBIN_BIN_ID` in script.js must be replaced after setup.

## Brand / design system

CSS variables (both `styles.css` and `dashboard.css` use these):
```
--bg: #0f0808  --bg2: #1a0f0f  --bg3: #221414
--gold: #c9956a  --gold-lt: #e0b48a  --gold-dk: #9e6a42
--cream: #f5ede4  --cream-dk: #d4c5b8
--border: rgba(201,149,106,0.25)
```
Fonts: Playfair Display (headings), Cormorant Garamond (body/italic), Lato (UI/labels).

## Holiday season (auto-switching theme)

Every **December**, `holiday-effects.js` adds a `holiday-season` class to `<html>` on `index.html` and `feedback.html`, and removes it automatically come **January 1** — no manual steps, no file swap. `holiday-theme.css` is inert (does nothing) outside that window, so the two themes live in the same codebase at all times.

- **Detection**: `new Date().getMonth() === 11`. Override for testing with `?theme=holiday` or `?theme=evergreen` on any URL.
- **Content toggles**: `.holiday-only` / `.evergreen-only` (inline elements) and `.holiday-only-block` / `.evergreen-only-block` (block elements like `<p>`) — CSS-only visibility swap, both variants always exist in the DOM. These use `!important` deliberately to win over component-level `display` rules (e.g. `.marquee-track span`).
- **Dynamic deadline copy**: `.holiday-deadline-text` spans are filled in by `holiday-effects.js` from the same Christmas cutoff math used by `HOLIDAYS` in `script.js` (Dec 25 minus `cutoffDays`) — never hand-type a date in holiday copy.
- **Snow**: generated into `.snowfall` by JS, skipped entirely if `prefers-reduced-motion: reduce`.
- **String lights**: static `.holiday-bulb` spans inside a `.holiday-lights-strip` container (hero + footer + feedback header), pure CSS animation, no JS needed to render.
- **Restore point**: the pre-holiday site is tagged at commit `fc4295b5af280f2658381d8333a97dc18911b5ef` (before this redesign). To force the plain site back on permanently (rather than waiting for the automatic Jan 1 switch), remove the `holiday-theme.css` `<link>` and `holiday-effects.js` `<script>` tags from each HTML file, or `git checkout fc4295b5af280f2658381d8333a97dc18911b5ef -- index.html styles.css script.js feedback.html feedback.css feedback.js`.

## Security

- **CSP**: every HTML entry point (`index.html`, `feedback.html`, `dashboard.html`, `privacy.html`) sets a `Content-Security-Policy` meta tag (GitHub Pages can't set real HTTP headers). Keep the external-host allowlist (`fonts.googleapis.com`, `fonts.gstatic.com`, `formspree.io`, `api.jsonbin.io`) in sync if a new third party is added.
- **XSS**: any user-entered text (order fields, reviews, inquiries) rendered via `innerHTML` MUST go through the `escHtml()` helper (defined in both `script.js` and `dashboard.js`). Never interpolate raw user/localStorage strings into a template literal destined for `innerHTML`.
- **Dashboard auth**: password is SHA-256 hashed (`bf_pw_hash` in `localStorage`, via `hashPassword()`/Web Crypto), not plaintext. 5 failed attempts triggers a 60s lockout (`bf_login_attempts` / `bf_login_lockout_until`). This is still client-side-only auth — it raises the bar above a casual look in devtools, it is not server-side security.
- **Cookie notice**: `cookie-consent.js` shows a one-time acknowledgement banner (no actual tracking exists to gate — see `privacy.html` for what's really stored).
- Don't add inline `<script>`/`onclick=` handlers — the CSP `script-src` is `'self'` only (no `'unsafe-inline'`), so inline scripts are silently blocked. Any early-running logic (like the holiday date check) must live in its own `.js` file loaded as a blocking `<script src>` in `<head>`.

## Dashboard architecture

- **Auth**: password hash in `localStorage` (key: `bf_pw_hash`, SHA-256), session in `sessionStorage` (`bf_auth`). See Security above.
- **Orders**: stored in `localStorage` (`bf_orders`), array of order objects.
- **Reviews**: stored in `localStorage` (`bf_reviews`), synced to JSONbin on approval changes.
- **JSONbin keys**: `bf_jsonbin_key` and `bf_jsonbin_bin` in `localStorage`.
- Order statuses: `New → Confirmed → In Progress → Ready → Delivered | Cancelled`.
- Customer-facing transitions (trigger email modal): `Confirmed`, `Ready`, `Delivered`.
- `Delivered` also shows thank-you email section with feedback link.

## Seasonal banner

`HOLIDAYS` array in `script.js` — each entry has `name, tagline, cta, windowDays, getDate(year)`, optional `pinned: true`. Mother's Day is pinned. Banner shows when today is within `windowDays` of the holiday. Dismissed via `sessionStorage`.

## Common tasks

**Add a new holiday to the banner**: append an entry to the `HOLIDAYS` array in `script.js` following the existing pattern.

**Replace Formspree feedback form ID**: in `feedback.html`, change `action="https://formspree.io/f/FEEDBACK_FORM_ID"`.

**Set JSONbin Bin ID for live reviews**: in `script.js`, replace `'YOUR_JSONBIN_BIN_ID'` with the actual bin ID. Also set the Master Key + Bin ID in dashboard Settings UI.

**Change dashboard password**: use the Settings tab in the dashboard UI (hashes it automatically). Don't set `bf_pw`/`bf_pw_hash` directly in the console — there's no console-friendly way to produce the SHA-256 hash by hand.

**Turn off the holiday theme early / force it back on**: append `?theme=evergreen` or `?theme=holiday` to any URL to override the date check for testing. To disable it in production before Jan 1, see "Restore point" above.
