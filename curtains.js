/* Curtain intro. On the first visit of a session, two sheer ivory linen
   curtains cover 80% of the site, with a small gap in the middle.
   - A click or tap anywhere (or a scroll, or a key) slides both curtains back
     off the sides of the screen, and then they are gone.
   - If nobody touches them, they open on their own after AUTO_OPEN_MS.
   Add ?curtains=1 to the URL to see them again. */
(function () {
    const params = new URLSearchParams(location.search);
    if (params.get('curtains') !== '1' && sessionStorage.getItem('curtains-opened')) return;

    const AUTO_OPEN_MS = 7000;   // open on their own after this long
    const OPEN_MS = 1400;        // how long the curtains take to glide away

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    root.classList.add('curtains-closed');

    const el = document.createElement('div');
    el.className = 'curtains';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Curtains. Tap to open them and see the site.');
    el.innerHTML =
        '<div class="curtains__panel curtains__panel--left"><div class="curtains__fabric"><div class="curtains__glints"></div></div></div>' +
        '<div class="curtains__panel curtains__panel--right"><div class="curtains__fabric"><div class="curtains__glints"></div></div></div>' +
        '<button type="button" class="curtains__hint">tap to open</button>';

    let done = false;

    function open() {
        if (done) return;
        done = true;
        clearTimeout(autoTimer);
        sessionStorage.setItem('curtains-opened', '1');
        root.classList.remove('curtains-closed');      // the page can scroll again
        el.classList.add('is-open');                   // slide away; clicks reach the site
        setTimeout(() => el.remove(), reduce ? 300 : OPEN_MS + 50);
    }

    // Open on their own if nobody touches them
    const autoTimer = setTimeout(open, AUTO_OPEN_MS);

    // Any click, tap, scroll or key opens them. The click that opens them must
    // not also reach the page underneath (a link or a new sticker), so the
    // next click is swallowed.
    el.addEventListener('pointerdown', () => {
        if (done) return;
        const swallow = (e) => { e.stopPropagation(); e.preventDefault(); };
        window.addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 600);
        open();
    });
    el.addEventListener('wheel', open, { passive: true });
    document.addEventListener('keydown', e => {
        if (!done && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
            e.preventDefault();
            open();
        }
    });
    // Keep clicks on the curtains from reaching the page (no stickers here)
    el.addEventListener('click', e => e.stopPropagation());

    // Mount right away (the script runs in <head>), so the site never flashes
    // before the curtains are drawn
    root.appendChild(el);
    const hint = el.querySelector('.curtains__hint');
    const focusHint = () => hint.focus({ preventScroll: true });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', focusHint);
    else focusHint();
})();
