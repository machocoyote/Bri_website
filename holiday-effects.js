// ============================================================
//  HOLIDAY SEASON — auto-activating theme switch
//
//  Active automatically every December (auto-reverts Jan 1, no manual
//  steps). For testing, append ?theme=holiday or ?theme=evergreen to
//  any page URL to force either mode regardless of the date.
//
//  To restore the plain (non-holiday) site permanently: delete the
//  holiday-theme.css <link> and this <script> tag from each HTML file,
//  or check out the `evergreen-pre-holiday-2026` snapshot — see
//  CLAUDE.md for the exact restore commands.
// ============================================================
(function () {
  const params = new URLSearchParams(location.search);
  const override = params.get('theme');

  function isHolidaySeason() {
    return new Date().getMonth() === 11; // December only
  }

  const active = override === 'holiday'   ? true
               : override === 'evergreen' ? false
               : isHolidaySeason();

  if (active) document.documentElement.classList.add('holiday-season');
  window.__bfHolidayActive = active;
})();

document.addEventListener('DOMContentLoaded', function () {
  if (!window.__bfHolidayActive) return;

  // ── Compute this year's Christmas order deadline dynamically ──
  // Mirrors the Christmas entry's cutoffDays (3) in script.js's HOLIDAYS
  // array, so the hero/footer copy never needs a hand-updated date.
  const CHRISTMAS_CUTOFF_DAYS = 3;
  const today = new Date();
  let christmas = new Date(today.getFullYear(), 11, 25);
  if (christmas < today) christmas = new Date(today.getFullYear() + 1, 11, 25);
  const deadline = new Date(christmas);
  deadline.setDate(christmas.getDate() - CHRISTMAS_CUTOFF_DAYS);
  const deadlineText = deadline.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  document.querySelectorAll('.holiday-deadline-text').forEach(function (el) {
    el.textContent = deadlineText;
  });

  // ── Falling snow — skipped entirely if the viewer prefers reduced motion ──
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const snowfall = document.createElement('div');
  snowfall.className = 'snowfall';
  snowfall.setAttribute('aria-hidden', 'true');

  const flakeChars = ['❄', '❅', '❆']; // ❄ ❅ ❆
  const sizes = ['sf-sm', 'sf-md', 'sf-lg'];
  const count = window.innerWidth < 600 ? 18 : 34;

  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span');
    flake.className = 'snowflake ' + sizes[i % sizes.length];
    flake.textContent = flakeChars[i % flakeChars.length];
    flake.style.left = (Math.random() * 100).toFixed(1) + '%';
    const fallDuration  = (10 + Math.random() * 12).toFixed(1);
    const driftDuration = (3 + Math.random() * 3).toFixed(1);
    flake.style.animationDuration = fallDuration + 's, ' + driftDuration + 's';
    flake.style.animationDelay = (Math.random() * -fallDuration).toFixed(1) + 's, ' + (Math.random() * -driftDuration).toFixed(1) + 's';
    snowfall.appendChild(flake);
  }

  document.body.appendChild(snowfall);
});
