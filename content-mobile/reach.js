/* content section on phones: reach */
(function () {
    'use strict';

    var PHONE = '(max-width: 700px)';
    var MAX_STEPS = 36;
    var MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july',
        'august', 'september', 'october', 'november', 'december'];

    var latest = null;   // month text shown right after the first data load
    var busy = false;
    var pill = null;

    function isPhone() { return window.matchMedia(PHONE).matches; }

    function monthEl() { return document.querySelector('#content-calendar-view .calendar-month'); }

    function monthText() {
        var el = monthEl();
        return el ? el.textContent.trim() : '';
    }

    // "January 2027" -> 2027 * 12 + 0
    function monthIndex(text) {
        var parts = String(text).trim().toLowerCase().split(/\s+/);
        var m = MONTHS.indexOf(parts[0]);
        var y = parseInt(parts[1], 10);
        if (m < 0 || isNaN(y)) return null;
        return y * 12 + m;
    }

    function ensurePill() {
        var header = document.querySelector('#content-calendar-view .calendar-header');
        if (!header) return null;
        if (pill && header.contains(pill)) return pill;
        pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'reach-latest';
        pill.textContent = 'latest';
        pill.setAttribute('aria-label', 'Go to latest month');
        pill.setAttribute('aria-hidden', 'true');
        pill.tabIndex = -1;
        pill.addEventListener('click', goLatest);
        header.appendChild(pill);
        return pill;
    }

    function update() {
        var view = document.getElementById('content-calendar-view');
        if (!view) return;
        if (latest === null && view.querySelector('.calendar-grid button.cal-day, .calendar-grid .cal-event')) {
            latest = monthText() || null;
        }
        var p = ensurePill();
        if (!p) return;
        var m = monthEl();
        if (m && isPhone()) p.style.left = (m.offsetLeft + m.offsetWidth + 6) + 'px';
        var show = isPhone() && latest !== null && !busy && monthText() !== latest;
        p.classList.toggle('is-shown', show);
        p.setAttribute('aria-hidden', show ? 'false' : 'true');
        p.tabIndex = show ? 0 : -1;
    }

    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

    async function goLatest() {
        if (busy || !isPhone() || latest === null) return;
        var target = monthIndex(latest);
        if (target === null) return;
        busy = true;
        update();
        try {
            for (var i = 0; i < MAX_STEPS; i++) {
                var before = monthText();
                var cur = monthIndex(before);
                if (cur === null || cur === target) break;
                var btn = document.querySelector('#content-calendar-view .calendar-nav.' + (cur < target ? 'next' : 'prev'));
                if (!btn || btn.disabled) break;
                btn.click();
                if (monthText() === before) {
                    // Give an async month change one short chance to land.
                    await wait(80);
                    if (monthText() === before) break;
                }
            }
        } finally {
            busy = false;
            update();
        }
    }

    function init() {
        var view = document.getElementById('content-calendar-view');
        if (!view) return;
        var queued = false;
        new MutationObserver(function () {
            if (queued) return;
            queued = true;
            setTimeout(function () { queued = false; update(); }, 0);
        }).observe(view, { childList: true, subtree: true, characterData: true });
        var mq = window.matchMedia(PHONE);
        if (mq.addEventListener) mq.addEventListener('change', update);
        window.addEventListener('resize', update);
        update();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
