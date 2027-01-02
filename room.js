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

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
