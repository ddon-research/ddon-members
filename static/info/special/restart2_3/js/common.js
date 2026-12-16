/* Archive fallback script for restart2_3 (js/common.js not captured on Wayback) */
(function () {
  function init() {
    var navItems = document.querySelectorAll('#nav ul li');
    var page1 = document.getElementById('page1');
    var page2 = document.getElementById('page2');
    function showPage(n) {
      for (var i = 0; i < navItems.length; i++) navItems[i].classList.remove('active');
      if (n === 2) {
        if (navItems[1]) navItems[1].classList.add('active');
        if (page1) page1.style.display = 'none';
        if (page2) page2.style.display = 'block';
      } else {
        if (navItems[0]) navItems[0].classList.add('active');
        if (page2) page2.style.display = 'none';
        if (page1) page1.style.display = 'block';
      }
    }
    showPage(location.search.indexOf('page=2') !== -1 ? 2 : 1);
    var b1 = document.querySelector('#nav .page1Btn');
    var b2 = document.querySelector('#nav .page2Btn');
    if (b1) b1.addEventListener('click', function (e) { e.preventDefault(); showPage(1); });
    if (b2) b2.addEventListener('click', function (e) { e.preventDefault(); showPage(2); });

    function replaceBrokenImg(img) {
      if (!img || img.getAttribute('data-fallback-done')) return;
      img.setAttribute('data-fallback-done', '1');
      var alt = (img.getAttribute('alt') || img.getAttribute('src') || 'Image not archived').trim();
      var card = document.createElement('div');
      card.className = 'missing-restart-card';
      card.textContent = alt;
      if (img.parentNode && img.parentNode.tagName === 'H1' && img.parentNode.parentNode) {
        img.parentNode.parentNode.replaceChild(card, img.parentNode);
      } else if (img.parentNode) {
        img.parentNode.replaceChild(card, img);
      }
      var box = card.closest ? card.closest('.box') : null;
      if (box) box.classList.add('has-missing-img');
    }
    var imgs = document.querySelectorAll('#wrapper img');
    for (var j = 0; j < imgs.length; j++) {
      (function (img) {
        img.addEventListener('error', function () { replaceBrokenImg(img); });
        if (img.complete && img.naturalWidth === 0) { replaceBrokenImg(img); }
      })(imgs[j]);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
