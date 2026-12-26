// ============================================================
//  COOKIE / PRIVACY NOTICE
//  This site sets no tracking cookies. It uses only:
//   - sessionStorage, to remember the seasonal banner was dismissed
//   - third-party requests to Formspree (forms) and JSONbin.io (reviews)
//     (see privacy.html for what each one is for). Fonts are self-hosted.
//  This banner is a one-time notice, not a tracking opt-in/out —
//  there is nothing here to actually gate.
// ============================================================
(function () {
  const CONSENT_KEY = 'bf_cookie_notice_seen';
  if (localStorage.getItem(CONSENT_KEY)) return;

  document.addEventListener('DOMContentLoaded', function () {
    const bar = document.createElement('div');
    bar.className = 'cookie-notice';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Privacy notice');
    bar.innerHTML =
      '<p>This site uses minimal local browser storage for basic functionality, ' +
      'and uses third-party services for forms and reviews. No tracking cookies. ' +
      '<a href="/privacy.html">Learn more</a></p>' +
      '<button type="button" class="cookie-notice-btn">Got it</button>';
    document.body.appendChild(bar);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () { bar.classList.add('show'); });
    });

    bar.querySelector('.cookie-notice-btn').addEventListener('click', function () {
      localStorage.setItem(CONSENT_KEY, '1');
      bar.classList.remove('show');
      setTimeout(function () { bar.remove(); }, 400);
    });
  });
})();
