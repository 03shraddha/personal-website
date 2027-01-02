/* content section on phones: swipe */
/* Swipe left on the calendar for the next month, right for the previous month. */
(function () {
    'use strict';

    var PHONE = '(max-width: 700px)';
    var DIST = 50;          // px: a swipe this long changes the month
    var RATIO = 1.5;        // |dx| must be this many times |dy|
    var FLICK_V = 0.45;     // px/ms: a fast flick changes the month when shorter
    var FLICK_MIN = 24;     // px: a flick must still move this far
    var LOCK = 10;          // px: movement before we decide the direction
    var MAX_PULL = 40;      // px: the most the grid follows the finger
    var ENTER = 24;         // px: start offset of the slide-in
    var SETTLE_MS = 200;

    function isPhone() { return window.matchMedia(PHONE).matches; }
    function reduced() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

    function init() {
        var view = document.getElementById('content-calendar-view');
        if (!view) return;

        var g = null;               // the current gesture
        var swallowUntil = 0;       // time until which clicks in the view are blocked
        var settleTimer = 0;

        function grid() { return document.getElementById('calendar-grid'); }

        function inSwipeArea(el) {
            return !!(el && el.closest && el.closest('#calendar-grid, #cal-day-card'));
        }

        // The grid follows the finger, with damping, up to MAX_PULL px.
        function pull(dx) {
            var s = dx < 0 ? -1 : 1;
            return s * MAX_PULL * (1 - Math.exp(-Math.abs(dx) / 140));
        }

        function clearStyles(el) {
            el.classList.remove('swipe-drag', 'swipe-settle');
            el.style.transform = '';
            el.style.opacity = '';
        }

        // Animate the grid from its current inline state to rest.
        function settle(el) {
            clearTimeout(settleTimer);
            if (reduced()) { clearStyles(el); return; }
            el.classList.remove('swipe-drag');
            void el.offsetWidth;
            el.classList.add('swipe-settle');
            el.style.transform = 'translateX(0)';
            el.style.opacity = '1';
            settleTimer = setTimeout(function () { clearStyles(el); }, SETTLE_MS + 40);
        }

        function slideIn(fromRight) {
            var el = grid();
            if (!el) return;
            clearTimeout(settleTimer);
            if (reduced()) { clearStyles(el); return; }
            el.classList.remove('swipe-settle');
            el.classList.add('swipe-drag');
            el.style.transform = 'translateX(' + (fromRight ? ENTER : -ENTER) + 'px)';
            el.style.opacity = '0';
            settle(el);
        }

        function onDown(e) {
            if (!isPhone() || e.pointerType === 'mouse' || !e.isPrimary) return;
            if (!inSwipeArea(e.target)) return;
            g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp,
                  px: e.clientX, pt: e.timeStamp, v: 0, dir: null, dx: 0, dy: 0 };
            window.addEventListener('pointermove', onMove, { passive: true });
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onCancel);
        }

        function stopListening() {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onCancel);
        }

        function onMove(e) {
            if (!g || e.pointerId !== g.id) return;
            g.dx = e.clientX - g.x;
            g.dy = e.clientY - g.y;
            var dt = e.timeStamp - g.pt;
            if (dt > 0) g.v = 0.7 * ((e.clientX - g.px) / dt) + 0.3 * g.v;
            g.px = e.clientX; g.pt = e.timeStamp;

            if (!g.dir) {
                var ax = Math.abs(g.dx), ay = Math.abs(g.dy);
                if (ax < LOCK && ay < LOCK) return;
                g.dir = ax > ay ? 'x' : 'y';
                if (g.dir === 'y') { g = null; stopListening(); return; }
            }
            var el = grid();
            if (!el || reduced()) return;
            clearTimeout(settleTimer);
            el.classList.remove('swipe-settle');
            el.classList.add('swipe-drag');
            el.style.transform = 'translateX(' + pull(g.dx).toFixed(1) + 'px)';
        }

        function onUp(e) {
            if (!g || e.pointerId !== g.id) return;
            var s = g; g = null;
            stopListening();
            if (s.dir !== 'x') return;

            // The finger moved sideways, so the lift must not count as a tap on a date.
            swallowUntil = Date.now() + 400;

            var ax = Math.abs(s.dx), ay = Math.abs(s.dy);
            var far = ax > DIST && ax > RATIO * ay;
            var flick = Math.abs(s.v) > FLICK_V && ax > FLICK_MIN && ax > RATIO * ay &&
                        (s.v < 0) === (s.dx < 0);
            var el = grid();
            if (!far && !flick) { if (el) settle(el); return; }

            var goNext = s.dx < 0;
            var btn = view.querySelector(goNext ? '.calendar-nav.next' : '.calendar-nav.prev');
            if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') {
                if (el) settle(el);
                return;
            }
            var before = view.querySelector('.calendar-month');
            before = before ? before.textContent : '';
            btn.click();
            var after = view.querySelector('.calendar-month');
            if (after && after.textContent !== before) slideIn(goNext);
            else if (el) settle(el);
        }

        function onCancel(e) {
            if (!g || e.pointerId !== g.id) return;
            g = null;
            stopListening();
            var el = grid();
            if (el) settle(el);
        }

        // Block the click that some browsers fire after a sideways drag.
        view.addEventListener('click', function (e) {
            if (Date.now() < swallowUntil && inSwipeArea(e.target)) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                swallowUntil = 0;
            }
        }, true);

        view.addEventListener('pointerdown', onDown, { passive: true });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
