/* content section on phones: card */
(function () {
    'use strict';
    var phone = window.matchMedia('(max-width: 700px)');
    var lastKey = null;

    function enhanceTitle(a) {
        if (a.dataset.cardDone) return;
        a.dataset.cardDone = '1';
        var small = a.querySelector('small');
        if (!small) return;

        var ext = document.createElement('span');
        ext.className = 'cal-card-ext';
        ext.setAttribute('aria-hidden', 'true');
        ext.textContent = '\u00a0\u2197';
        a.insertBefore(ext, small);

        var host = '';
        try { host = new URL(a.href).hostname; } catch (e) { host = ''; }
        if (!host) return;
        var img = document.createElement('img');
        img.className = 'cal-card-fav';
        img.alt = '';
        img.width = 16;
        img.height = 16;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        img.addEventListener('error', function () { img.remove(); });
        // Google answers an unknown site with a 16px grey globe (HTTP 404); treat that as a miss too.
        img.addEventListener('load', function () { if (img.naturalWidth <= 16) img.remove(); });
        img.src = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(host) + '&sz=64';
        small.insertBefore(img, small.firstChild);
    }

    function cardKey(card) {
        var date = card.querySelector('.cal-card-date');
        var links = card.querySelectorAll('.cal-card-title');
        var key = date ? date.textContent : '';
        for (var i = 0; i < links.length; i++) key += '|' + links[i].getAttribute('href');
        return key;
    }

    function fadeIn(body) {
        body.classList.remove('is-swapped');
        body.classList.add('is-swapping');
        void body.offsetWidth; // commit the start state before the transition
        body.classList.remove('is-swapping');
        body.classList.add('is-swapped');
        body.addEventListener('transitionend', function done(ev) {
            if (ev.target !== body) return;
            body.classList.remove('is-swapped');
            body.removeEventListener('transitionend', done);
        });
    }

    function update() {
        if (!phone.matches) return;
        var card = document.getElementById('cal-day-card');
        if (!card || card.hidden) return;
        var links = card.querySelectorAll('a.cal-card-title');
        for (var i = 0; i < links.length; i++) enhanceTitle(links[i]);

        var body = card.querySelector('.cal-card-body');
        if (!body) return;
        var key = cardKey(card);
        if (key === lastKey) return;
        var first = lastKey === null;
        lastKey = key;
        if (!first) fadeIn(body);
    }

    function start() {
        var view = document.getElementById('content-calendar-view');
        if (!view) return;
        new MutationObserver(update).observe(view, { childList: true, subtree: true });
        update();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
