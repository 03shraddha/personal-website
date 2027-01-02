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
    // Split the text into one span per letter, so the title can be typed out.
    var n = 0;
    var walker = document.createTreeWalker(ink, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      Array.from(node.textContent).forEach(function (ch) {
        var span = document.createElement('span');
        span.className = 'hand-ch';
        span.textContent = ch;
        span.style.setProperty('--i', n++);
        frag.appendChild(span);
      });
      node.parentNode.replaceChild(frag, node);
    });
    title.setAttribute('aria-label', ink.textContent);
    // Short titles type a little slower per letter, long ones a little faster.
    title.style.setProperty('--step', Math.round(Math.min(90, Math.max(38, 900 / Math.max(n, 1)))) + 'ms');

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
    // Type the title when most of it is on screen. Clear it once it is fully off screen,
    // so it types again when the reader scrolls back, up or down.
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.intersectionRatio >= 0.6) write(byTitle.get(e.target));
        else if (!e.isIntersecting) e.target.classList.remove('is-written');
      });
    }, { rootMargin: '0px 0px -15% 0px', threshold: [0, 0.6] });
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

