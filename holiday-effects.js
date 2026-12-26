// ============================================================
//  HOLIDAY SEASON — auto-activating theme switch
//
//  Active automatically every December (auto-reverts Jan 1, no manual
//  steps). For testing, append ?theme=holiday or ?theme=evergreen to
//  any page URL to force either mode regardless of the date.
//
//  Within December, copy moves through three phases so it never goes
//  stale after Christmas while the lights/snow/decor stay up all month:
//    - "christmas" (Dec 1–25): the original holiday copy/deadline.
//    - "mix"       (Dec 26–28): a blended, lights-still-up / New Year's-
//                   approaching tone — adds html.holiday-mix.
//    - "nye"       (Dec 29–31): full New Year's Eve copy — adds
//                   html.holiday-nye.
//  Override with ?phase=christmas|mix|nye for testing (only meaningful
//  while the holiday theme itself is active). See CLAUDE.md.
//
//  To restore the plain (non-holiday) site permanently: delete the
//  holiday-theme.css <link> and this <script> tag from each HTML file,
//  or check out the `evergreen-pre-holiday-2026` snapshot — see
//  CLAUDE.md for the exact restore commands.
// ============================================================
(function () {
  const params = new URLSearchParams(location.search);
  const override = params.get('theme');
  const phaseOverride = params.get('phase');

  function isHolidaySeason() {
    return new Date().getMonth() === 11; // December only
  }

  function computePhase(dayOfMonth) {
    if (dayOfMonth <= 25) return 'christmas';
    if (dayOfMonth <= 28) return 'mix';
    return 'nye';
  }

  const active = override === 'holiday'   ? true
               : override === 'evergreen' ? false
               : isHolidaySeason();

  const phase = ['christmas', 'mix', 'nye'].includes(phaseOverride)
    ? phaseOverride
    : computePhase(new Date().getDate());

  if (active) {
    document.documentElement.classList.add('holiday-season');
    if (phase === 'mix') document.documentElement.classList.add('holiday-mix');
    if (phase === 'nye') document.documentElement.classList.add('holiday-nye');
  }
  window.__bfHolidayActive = active;
  window.__bfHolidayPhase = active ? phase : null;
})();

// ── Confetti burst, called by script.js when a holiday-season order is
//    submitted successfully. Self-guards on both the active flag and
//    reduced-motion, so callers don't need to check either. ──
window.bfHolidayConfetti = function (container) {
  if (!window.__bfHolidayActive || !container) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const burst = document.createElement('div');
  burst.className = 'holiday-confetti-burst';
  burst.setAttribute('aria-hidden', 'true');

  const colorsByPhase = {
    christmas: ['#c9a05a', '#a3303c', '#1f4d3a', '#e8c888'],
    mix:       ['#c9a05a', '#e8505c', '#f0d9a8', '#cfd9e8'],
    nye:       ['#e8c75a', '#d8d8e0', '#f3e0b8', '#eaf4f7'],
  };
  const colors = colorsByPhase[window.__bfHolidayPhase] || colorsByPhase.christmas;
  for (let i = 0; i < 24; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 40 + Math.random() * 70;
    const bit = document.createElement('span');
    bit.className = 'holiday-confetti-bit';
    bit.style.background = colors[i % colors.length];
    bit.style.setProperty('--dx', (Math.cos(angle) * dist).toFixed(0) + 'px');
    bit.style.setProperty('--dy', (Math.sin(angle) * dist - 15).toFixed(0) + 'px');
    bit.style.animationDelay = (Math.random() * 0.15).toFixed(2) + 's';
    burst.appendChild(bit);
  }

  if (!container.style.position) container.style.position = 'relative';
  container.appendChild(burst);
  setTimeout(function () { burst.remove(); }, 1800);
};

document.addEventListener('DOMContentLoaded', function () {
  if (!window.__bfHolidayActive) return;

  // ── Compute this year's Christmas order deadline dynamically ──
  // Mirrors the Christmas entry's cutoffDays (3) in script.js's HOLIDAYS
  // array, so the hero/footer copy never needs a hand-updated date.
  // Only meaningful in the "christmas" phase — the copy that shows it is
  // hidden in "mix"/"nye", so skip the computation there too.
  if (window.__bfHolidayPhase === 'christmas') {
    const CHRISTMAS_CUTOFF_DAYS = 3;
    const today = new Date();
    const christmas = new Date(today.getFullYear(), 11, 25);
    const deadline = new Date(christmas);
    deadline.setDate(christmas.getDate() - CHRISTMAS_CUTOFF_DAYS);
    const deadlineText = deadline.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    document.querySelectorAll('.holiday-deadline-text').forEach(function (el) {
      el.textContent = deadlineText;
    });
  }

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

  // ── Twinkling sparkle dust over the hero — distinct from the falling
  //    snow above: these stay put and fade in/out, for a fairy-dust feel ──
  const petals = document.querySelector('.hero-petals');
  if (petals) {
    const sparkleCount = window.innerWidth < 600 ? 10 : 18;
    for (let i = 0; i < sparkleCount; i++) {
      const sparkle = document.createElement('span');
      sparkle.className = 'holiday-sparkle';
      sparkle.style.left = (Math.random() * 100).toFixed(1) + '%';
      sparkle.style.top = (Math.random() * 100).toFixed(1) + '%';
      sparkle.style.animationDuration = (2.2 + Math.random() * 1.4).toFixed(1) + 's';
      sparkle.style.animationDelay = (Math.random() * -2.6).toFixed(1) + 's';
      petals.appendChild(sparkle);
    }
  }
});
