/*
 * Room: click or tap an object on the first screen to go to its section.
 */
(function () {
  function goTo(sectionId) {
    var link = document.querySelector('.nav-link[data-section="' + sectionId + '"]');
    if (link) { link.click(); return; }
    var s = document.getElementById(sectionId);
    if (s) s.scrollIntoView({ behavior: 'smooth' });
  }

  function init() {
    document.querySelectorAll('.room-item').forEach(function (item) {
      item.addEventListener('click', function (e) {
        e.preventDefault();
        goTo(item.dataset.section);
      });
    });
  }

  /*
   * Slow orbit: the six objects travel round the title on an ellipse, one lap every LAP_MS.
   * The objects stay upright. The orbit pauses while the pointer is on an object (so it is
   * easy to click), while a finger is down, while the room is off screen or the tab is hidden,
   * and it never runs when the visitor asks for reduced motion.
   */
  var LAP_MS = 150000;
  function orbit() {
    var room = document.querySelector('.room');
    var items = room ? Array.prototype.slice.call(room.querySelectorAll('.room-item')) : [];
    if (!items.length) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var phone = window.matchMedia('(max-width: 900px)');
    // Ellipse sized from the room itself, so the objects always pass clear of the title.
    var box = { w: 0, h: 0 }, title = room.querySelector('.room-title');
    function measure() { box.w = room.clientWidth; box.h = room.clientHeight; }
    var angle = 0, last = 0, held = false, visible = true;
    function place() {
      var small = phone.matches, tw = title ? title.offsetWidth / 2 : 0;
      var cx = box.w / 2;
      var rx = Math.max(tw + (small ? 44 : 76), Math.min(box.w / 2 - (small ? 54 : 64), box.w * 0.4));
      // Vertical room for the orbit: below the fixed top buttons (phones) and above the
      // "click one to visit / scroll to read more" hints, measured on the page itself.
      var rr = room.getBoundingClientRect();
      var hints = room.querySelector('.room-hints');
      var topLimit = small ? 72 : 12;
      var bottomLimit = hints ? hints.getBoundingClientRect().top - rr.top - 12 : box.h - 12;
      var half = 0, below = 0;
      items.forEach(function (it) {
        var size = it.offsetWidth; half = Math.max(half, size / 2);
        below = Math.max(below, it.offsetHeight - size / 2);
      });
      var lo = topLimit + half, hi = bottomLimit - below;
      var cy = (lo + hi) / 2;
      var ry = Math.max(0, Math.min(box.h * (small ? 0.3 : 0.33), (hi - lo) / 2));
      if (title) title.style.top = cy.toFixed(1) + 'px'; // keep the title in the middle of the orbit
      // A slightly squared ellipse (power 0.7), so the objects also clear the title's corners.
      function sq(v) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), 0.7); }
      var step = Math.PI * 2 / items.length;
      items.forEach(function (item, i) {
        var a = angle + i * step; // clockwise from the top, in sidebar order
        item.style.left = (cx + rx * sq(Math.sin(a))).toFixed(1) + 'px';
        item.style.top = (cy - ry * sq(Math.cos(a))).toFixed(1) + 'px';
      });
    }
    measure(); place();
    window.addEventListener('resize', function () { measure(); place(); });
    function tick(t) {
      if (last && !held && visible && !reduce.matches && !document.hidden) {
        angle += Math.min(t - last, 100) / LAP_MS * Math.PI * 2;
        place();
      }
      last = t;
      requestAnimationFrame(tick);
    }
    items.forEach(function (item) {
      item.addEventListener('pointerenter', function () { held = true; });
      item.addEventListener('pointerleave', function () { held = false; });
    });
    room.addEventListener('touchstart', function () { held = true; }, { passive: true });
    room.addEventListener('touchend', function () { setTimeout(function () { held = false; }, 1200); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(room);
    }
    phone.addEventListener('change', place);
    requestAnimationFrame(tick);
  }

  function start() { init(); orbit(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
