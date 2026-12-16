/* Fallback script for season2_3 (pc.js not captured on Wayback) */
(function () {
  function ytIdFromHref(href) {
    var m = /(?:youtube\.com\/watch\?[^#]*?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/i.exec(href || '');
    return m ? m[1] : null;
  }
  function makeYoutubeBox(vid, title) {
    var box = document.createElement('div');
    box.className = 'youtubeBox';
    var ifr = document.createElement('iframe');
    ifr.src = 'https://www.youtube-nocookie.com/embed/' + vid + '?rel=0';
    ifr.title = title || ('YouTube video ' + vid);
    ifr.setAttribute('frameborder', '0');
    ifr.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
    ifr.setAttribute('allowfullscreen', '');
    ifr.setAttribute('loading', 'lazy');
    box.appendChild(ifr);
    return box;
  }
  function init() {
    if (typeof setPCimage === 'function') { try { setPCimage(); } catch (e) {} }

    // 1. Replace a.youtube thumbnail links inside content boxes (e.g. #customSkill) with inline embeds
    var contentLinks = document.querySelectorAll('#customSkill a.youtube, .contentsBox a.youtube');
    for (var i = 0; i < contentLinks.length; i++) {
      var a = contentLinks[i];
      var vid = ytIdFromHref(a.getAttribute('href'));
      if (!vid || !a.parentNode) continue;
      a.parentNode.replaceChild(makeYoutubeBox(vid, a.textContent.trim()), a);
    }

    // 2. Build #sec_movie right after #mv article from the hero a.youtube promo links
    var heroLinks = document.querySelectorAll('#mv a.youtube');
    if (heroLinks.length && !document.getElementById('sec_movie')) {
      var mvEl = document.getElementById('mv');
      var anchorHost = mvEl && mvEl.parentNode ? mvEl.parentNode : null;
      if (anchorHost && anchorHost.parentNode) {
        var sec = document.createElement('section');
        var wrap = document.createElement('div');
        wrap.id = 'sec_movie';
        var h2 = document.createElement('h2');
        h2.className = 'title serif';
        h2.textContent = 'プロモーションムービー / 開発運営レポート';
        wrap.appendChild(h2);
        var grid = document.createElement('div');
        grid.className = 's23-movie-grid';
        for (var k = 0; k < heroLinks.length; k++) {
          var hl = heroLinks[k];
          var hvid = ytIdFromHref(hl.getAttribute('href'));
          if (!hvid) continue;
          var card = document.createElement('div');
          card.className = 's23-movie-card';
          var h3 = document.createElement('h3');
          h3.textContent = hl.textContent.trim() || ('Movie ' + (k + 1));
          card.appendChild(h3);
          card.appendChild(makeYoutubeBox(hvid, h3.textContent));
          grid.appendChild(card);
        }
        wrap.appendChild(grid);
        sec.appendChild(wrap);
        anchorHost.parentNode.insertBefore(sec, anchorHost.nextSibling);
      }
    }

    // 3. Hide broken unarchived <img> tags cleanly (non-invasive fallback)
    var imgs = document.querySelectorAll('#season2_3 img');
    for (var m = 0; m < imgs.length; m++) {
      (function (img) {
        var src = img.getAttribute('src') || img.getAttribute('data-original') || img.getAttribute('data-pc');
        if (!src || src.indexOf('dummy.png') !== -1) { img.style.display = 'none'; return; }
        img.addEventListener('error', function () { img.style.display = 'none'; });
        if (img.complete && img.naturalWidth === 0) { img.style.display = 'none'; }
      })(imgs[m]);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
