# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Static website + order management dashboard for **Be Flourished Florist** (beflourishedflorals.com), hosted on GitHub Pages (branch: `main`, repo: `machocoyote/Bri_website`). No build step — vanilla HTML/CSS/JS only. No npm, no bundler.

**Never use stock images anywhere on this site** — owner's explicit standing rule. Every photo must be a real photo of the business's own work (the `IMG_*.jpg` files in the repo root) or something the owner supplies. If a new image is needed and no existing real photo fits, ask the owner for one or offer to generate custom (clearly non-photographic) artwork rather than reaching for a stock photo host.

**Use agents to work efficiently** — owner's standing instruction for multi-step/parallelizable work on this project (e.g. a security audit, independent research questions). The one exception: tight, cohesive visual/CSS work that needs a live screenshot-iterate-adjust loop (like the holiday theme's look and feel) is faster done directly, since a delegated agent can't share that feedback loop.

## Deployment

Push to `main` on `machocoyote/Bri_website` → GitHub Pages auto-deploys to beflourishedflorals.com.  
Development branch: `claude/floral-business-website-6fArg`.  
Never push directly to main without user approval. When the owner says "make it live" / "push it live", that means: open a PR from the dev branch into `main` and merge it (triggers the Pages deploy), then restart the dev branch from the new `main` (squash merges mean the dev branch's old commits never show as merged by `git log`, so reset it to `main` rather than trying to fast-forward).

```bash
git push -u origin claude/floral-business-website-6fArg
```

**Creating/merging the PR**: the GitHub MCP server is retired for this org and `gh` porcelain (`gh pr ...`) / GraphQL are blocked in this environment — use `gh api` REST directly, e.g. `gh api repos/machocoyote/Bri_website/pulls -f title=... -f head=... -f base=main -f body=...` and `gh api repos/machocoyote/Bri_website/pulls/<n>/merge -X PUT -f merge_method=squash`.

**Verifying a live deploy**: `beflourishedflorals.com` isn't on the Default environment's network allowlist. A personal environment named `Bri_website` (scope: personal, saved for this repo) already has it allowlisted — switch to it (or create it if missing) rather than trying raw `curl`/`WebFetch` against the Default environment, which will be refused.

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
| `fonts.css` | Self-hosted `@font-face` declarations (Playfair Display, Cormorant Garamond, Lato — latin + latin-ext subsets only). Linked by every HTML entry point in place of the old Google Fonts CDN `<link>`. |
| `fonts/` | The actual `.woff2` files `fonts.css` points to. Regenerate by re-fetching `https://fonts.googleapis.com/css2?family=...&display=swap` (spoof a modern Chrome User-Agent to get woff2) and downloading the `latin`/`latin-ext` subset URLs only — no other subset is needed for an English-language site. |
| `CNAME` | `beflourishedflorals.com` |

## Key external services

- **Formspree** — contact form (`ID: xeevnpgd`), feedback form (`ID: FEEDBACK_FORM_ID` placeholder in feedback.html — owner must replace)
- **JSONbin.io** — free public bin stores approved reviews JSON array. Dashboard writes via `X-Master-Key` header (PUT). Homepage reads publicly (GET, no key). Bin ID placeholder `YOUR_JSONBIN_BIN_ID` in script.js must be replaced after setup.

Fonts are **self-hosted** (see `fonts.css`/`fonts/` above) — the site makes no requests to Google Fonts or any other font CDN, so visitor IPs are never sent to Google just to render text. Formspree and JSONbin.io remain the only third parties, and only because the contact/review features genuinely depend on them (both documented in `privacy.html`). Don't reintroduce a Google Fonts `<link>`/`preconnect` without discussing it with the owner first.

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
- **Within-December sub-phases** (so copy never goes stale after Christmas while decor stays up all month): `holiday-effects.js` computes a phase from `new Date().getDate()` — `christmas` (Dec 1–25, no extra class), `mix` (Dec 26–28, adds `holiday-mix` to `<html>`), `nye` (Dec 29–31, adds `holiday-nye`) — every year automatically, nothing to hand-edit. Content uses `.christmas-only(-block)` / `.mix-only(-block)` / `.nye-only(-block)`, same CSS-only-toggle pattern as holiday/evergreen above. **An element must carry only one of these three classes** (never combine with `.holiday-only-block` or with each other) — the toggle rules resolve by CSS specificity, and combining them produces a rule conflict (see the comment above the rules in `holiday-theme.css`). Override with `?phase=christmas|mix|nye` (combine with `?theme=holiday` to force both). This same pattern is the template to reuse if another full seasonal theme (not just a banner — see below) is ever added for a different holiday.
- **Dynamic deadline copy**: `.holiday-deadline-text` spans are filled in by `holiday-effects.js` from the same Christmas cutoff math used by `HOLIDAYS` in `script.js` (Dec 25 minus `cutoffDays`) — never hand-type a date in holiday copy. Only computed/shown in the `christmas` phase.
- **The seasonal banner** (`HOLIDAYS` in `script.js`, below) already has zero hardcoded dates for any holiday — every name/tagline/CTA/countdown/deadline is computed fresh from `getDate(year)` each page load, so it never needs yearly upkeep. The December sub-phases above are the only place a holiday's copy was ever hand-tied to a specific date; if a similar full visual theme (not just a banner entry) is ever built for another holiday, give it the same self-computing phase treatment rather than hardcoding dates.
- **Snow**: generated into `.snowfall` by JS, skipped entirely if `prefers-reduced-motion: reduce`.
- **String lights**: static `.holiday-bulb` spans inside a `.holiday-lights-strip` container (hero + footer + feedback header), pure CSS animation, no JS needed to render.
- **Restore point**: the pre-holiday site is tagged at commit `fc4295b5af280f2658381d8333a97dc18911b5ef` (before this redesign). To force the plain site back on permanently (rather than waiting for the automatic Jan 1 switch), remove the `holiday-theme.css` `<link>` and `holiday-effects.js` `<script>` tags from each HTML file, or `git checkout fc4295b5af280f2658381d8333a97dc18911b5ef -- index.html styles.css script.js feedback.html feedback.css feedback.js`.
- **Dynamic effects** (layered on top of the above, same real photos, no structural changes): hero photo does a slow continuous Ken Burns zoom via `.hero::before` (color-tint gradients live on `.hero-overlay` instead, so they stay on top of the zooming photo); the hero tagline has an animated gold/cream shimmer (`background-clip: text`); twinkling `.holiday-sparkle` dust is generated into `.hero-petals` alongside the falling snow; `.btn-primary`/`.btn-outline` get a diagonal shine sweep on hover; `.gallery-item` gets a gold glow ring on hover; `.nav-logo` has a slow glow pulse; a confetti burst (`window.bfHolidayConfetti(container)`, defined in `holiday-effects.js`) fires from `script.js` when a holiday-season order is submitted successfully. All of it is disabled under `prefers-reduced-motion: reduce`.

## Security

- **CSP**: every HTML entry point (`index.html`, `feedback.html`, `dashboard.html`, `privacy.html`) sets a `Content-Security-Policy` meta tag (GitHub Pages can't set real HTTP headers). `style-src`/`font-src` no longer allowlist `fonts.googleapis.com`/`fonts.gstatic.com` — fonts are self-hosted (see `fonts.css` above), so both are `'self'`-only now. Keep the external-host allowlist (`formspree.io`, `api.jsonbin.io`) in sync if a new third party is added. `img-src` is deliberately `'self' data: https:` (any HTTPS host), not narrowed to `'self'` — the dashboard's review "Photo URL" field is meant to hold an arbitrary external link the owner pastes in, so don't tighten this without checking that feature first.
- **XSS — text AND attribute context**: any user-entered text (order fields, reviews, inquiries) rendered via `innerHTML` MUST go through the `escHtml()` helper (defined in both `script.js` and `dashboard.js`). This includes values placed inside an HTML *attribute* in a template literal (e.g. `data-id="${o.id}"`), not just text nodes — escHtml handles both since it escapes `"` and `'` too. For a value interpolated into a **class** attribute specifically (e.g. a status turned into a CSS class name), use `safeClassToken()` (dashboard.js) instead of escHtml — it reduces the value to `[a-z0-9-]` rather than HTML-entity-escaping it, which is the correct sanitization for a class token. Never interpolate raw user/localStorage/imported-JSON strings into a template literal destined for `innerHTML`, in any position.
- **CSV export (dashboard.js `exportBtn` handler)**: guards against formula injection — any field value starting with `=`, `+`, `-`, or `@` gets a leading `'` prepended before quote-escaping, so Excel/Sheets won't execute it as a formula when the exported file is opened. Keep this guard if the export logic is ever touched.
- **`JSON.parse()` on localStorage data**: use the `safeJsonParse(raw, fallback)` helper in `dashboard.js` (try/catch with a fallback), not a bare `JSON.parse(localStorage.getItem(...) || '[]')` — corrupted storage should degrade gracefully, not crash the whole dashboard on load.
- **Dashboard auth**: password is SHA-256 hashed (`bf_pw_hash` in `localStorage`, via `hashPassword()`/Web Crypto), not plaintext. 5 failed attempts triggers a 60s lockout (`bf_login_attempts` / `bf_login_lockout_until`). This is still client-side-only auth — it raises the bar above a casual look in devtools, it is not server-side security.
- **Cookie notice**: `cookie-consent.js` shows a one-time acknowledgement banner (no actual tracking exists to gate — see `privacy.html` for what's really stored).
- Don't add inline `<script>`/`onclick=` handlers — the CSP `script-src` is `'self'` only (no `'unsafe-inline'`), so inline scripts are silently blocked. Any early-running logic (like the holiday date check) must live in its own `.js` file loaded as a blocking `<script src>` in `<head>`. This isn't just a style rule: a real bug this way — `onclick="event.stopPropagation()"` on inquiry contact links was silently dead code, since CSP blocked it — so a dead inline handler can hide in plain sight; always wire interactivity through `addEventListener` in the `.js` file.

### Security audit checklist (re-run this on any future round of changes)

When asked for a thorough security audit of this codebase, check every function for all of the following — this is the standard this project uses, not just a one-off list:

1. **XSS via `innerHTML`/`outerHTML`/`insertAdjacentHTML`** — every interpolated value escaped with `escHtml()`, in both text and attribute positions (don't assume attribute values are "already safe" just because text content nearby is escaped).
2. **Class-attribute injection** — any value turned into a CSS class name goes through `safeClassToken()`, not `escHtml()` or an ad-hoc `.replace(/\s+/g,'-')` (which doesn't neutralize quotes).
3. **CSV/formula injection** on any spreadsheet export — fields starting with `=`/`+`/`-`/`@` need the leading-`'` guard.
4. **`JSON.parse()` safety** — every call on localStorage/imported/fetched data wrapped in try/catch (or `safeJsonParse()`) with a sane fallback, not left to throw.
5. **Dead/inert inline event handlers** (`onclick=`, `onerror=`, etc.) that CSP silently blocks — these are functional bugs hiding as apparent code, not security holes, but they indicate something wasn't wired through `addEventListener` as it should be.
6. **URL/redirect handling** — anything built from `location.search`/`location.hash`/form input used as an href, src, or passed to `fetch()` without validation; confirm `?theme=`/`?ref=`/`?service=`-style params are only ever compared with `===` or set via `.value`, never interpolated into HTML or a selector.
7. **`eval`/`new Function`/string-argument `setTimeout`/`setInterval`** — should be zero occurrences anywhere in the codebase.
8. **Hardcoded secrets** — API keys/tokens never hardcoded or logged to console (the JSONbin Master Key should only ever be sent as the `X-Master-Key` header to `api.jsonbin.io`).
9. **CSP allowlist drift** — each page's `connect-src`/`form-action`/`script-src` allowlist should match exactly what that page actually calls, no more, no less (except `img-src`, see above).
10. **`target="_blank"` links** — every one needs `rel="noopener noreferrer"` (not just `noopener`).
11. **Form limits** — `maxlength` on text inputs/textareas, file-size checks on uploads; check hidden fields populated from URL params too (they can still pad a form submission even if they never reach the DOM unescaped).

**What NOT to flag** (known, accepted tradeoffs for a static GitHub Pages site with no backend): missing CSRF protection (no server session to attack), the dashboard's auth being client-side-only (documented limitation, not a bug), `img-src` allowing arbitrary HTTPS hosts (needed for the review photo-URL feature).

**Last full audit**: 2026-12-12, run as three parallel forked agents (script.js / dashboard.js / everything else). Findings and fixes are in the git history (`claude/floral-business-website-6fArg` branch around that date) — see commits "Fix dashboard.js findings from the function-by-function audit" and "Minor hardening from the latest security audit" for exactly what was found and changed.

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
