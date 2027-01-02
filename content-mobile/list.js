/* content section on phones: list */
/* Adds a "website" meta line to each list row. Survives re-renders. */
(function () {
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    function shortDate(iso) {
        var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
        if (!m) return '';
        return MONTHS[parseInt(m[2], 10) - 1] + ' ' + parseInt(m[3], 10);
    }

    function annotate(list) {
        var items = list.querySelectorAll('.content-clean-item');
        for (var i = 0; i < items.length; i++) {
            var li = items[i];
            var group = li.closest('.content-date-group');
            // The date is already in the group heading, so show the website instead.
            var src = li.querySelector('.content-clean-source');
            var host = src ? src.textContent.replace(/^\s*·\s*/, '').trim() : '';
            if (!host) {
                var a = li.querySelector('a[href]');
                try { host = a ? new URL(a.href).hostname.replace(/^www\./, '') : ''; } catch (e) { host = ''; }
            }
            var meta = host;
            if (meta) {
                if (li.getAttribute('data-lst-meta') !== meta) li.setAttribute('data-lst-meta', meta);
            } else if (li.hasAttribute('data-lst-meta')) {
                li.removeAttribute('data-lst-meta');
            }
        }
    }

    function init() {
        var list = document.getElementById('consume-list');
        if (!list) return;
        annotate(list);
        // renderListView() replaces innerHTML; re-annotate on every render.
        new MutationObserver(function () { annotate(list); })
            .observe(list, { childList: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
