/* Phone reading comfort: adds the top paper band and hides the bottom bar while reading down. */
(function () {
  var phone = window.matchMedia('(max-width: 768px)');
  function init() {
    var band = document.createElement('div');
    band.className = 'phone-topbar';
    band.setAttribute('aria-hidden', 'true');
    document.body.appendChild(band);

    var lastY = window.scrollY, ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY, dy = y - lastY;
      if (!phone.matches || y < 200) { document.body.classList.remove('bar-hidden'); lastY = y; return; }
      if (Math.abs(dy) < 8) return;
      document.body.classList.toggle('bar-hidden', dy > 0);
      lastY = y;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
