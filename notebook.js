/*
 * Notebook look: each section title is "written" by hand when it scrolls into view,
 * in a handwriting font.
 */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function wrapInk(el) {
    var ink = document.createElement('span');
    ink.className = 'hand-ink';
    while (el.firstChild) ink.appendChild(el.firstChild);
    el.appendChild(ink);
    return ink;
  }

  function buildTitle(title, index) {
    if (title.classList.contains('hand-title')) return;
    title.classList.add('hand-title');
    var ink = wrapInk(title);
    var chars = (ink.textContent || '').length;
    title.style.setProperty('--write-ms', Math.min(1100, Math.max(500, chars * 48)) + 'ms');

  }

  function init() {
    var titles = Array.prototype.slice.call(document.querySelectorAll('.section > .section-title, .section .section-title'));
    var seen = new Set();
    titles = titles.filter(function (t) { if (seen.has(t)) return false; seen.add(t); return true; });

    var items = titles.map(function (title, i) {
      buildTitle(title, i);
      return { title: title };
    });

    function write(item) {
      item.title.classList.add('is-written');
    }

    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(write);
      return;
    }

    var byTitle = new Map(items.map(function (it) { return [it.title, it]; }));
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        write(byTitle.get(e.target));
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -15% 0px', threshold: 0.6 });
    items.forEach(function (it) { io.observe(it.title); });
  }

  // Wait for the handwriting font, so the title does not change font while it is written.
  function start() {
    var ready = document.fonts && document.fonts.load
      ? Promise.race([
          document.fonts.load("500 40px 'Shantell Sans'"),
          new Promise(function (res) { setTimeout(res, 1500); })
        ])
      : Promise.resolve();
    ready.then(init);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
