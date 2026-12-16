/* Fallback script for season3_0 / season3_1 / season3_2 (pc.js not captured on Wayback) */
(function () {
  var dead = ["0sAJilvGbks","1E9eALUW_rE","8IymUPC2wlE","9PZ7mkVIlwY","OS1yRKALiOE","YposLXQ-Fcc","vyKadmsT_a0"];
  function ytIdFromHref(href) {
    var m = /(?:youtube\.com\/watch\?[^#]*?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/i.exec(href || '');
    return m ? m[1] : null;
  }
  function makeYoutubeNode(vid, title) {
    var wrap = document.createElement('div');
    if (dead.indexOf(vid) >= 0) {
      wrap.style.cssText = 'padding:12px;margin:10px auto;max-width:640px;background:#1a1815;border:1px solid #4a4130;text-align:center;';
      var a = document.createElement('a');
      a.href = 'https://web.archive.org/web/*/https://www.youtube.com/watch?v=' + vid;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.color = '#f0dfaa';
      a.textContent = (title ? title + ' — ' : '') + 'Wayback Machineで見る (' + vid + ')';
      wrap.appendChild(a);
      return wrap;
    }
    wrap.className = 'youtubeBox';
    var ifr = document.createElement('iframe');
    ifr.src = 'https://www.youtube-nocookie.com/embed/' + vid + '?rel=0';
    ifr.title = title || ('YouTube video ' + vid);
    ifr.setAttribute('frameborder', '0');
    ifr.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
    ifr.setAttribute('allowfullscreen', '');
    ifr.setAttribute('loading', 'lazy');
    wrap.appendChild(ifr);
    return wrap;
  }
  function init() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        var lazySrc = img.getAttribute('data-pc') || img.getAttribute('data-src') || img.getAttribute('data-original');
        var curSrc = img.getAttribute('src') || '';
        if (lazySrc && (!curSrc || /(?:dummy.png|blank.gif)$/i.test(curSrc))) img.setAttribute('src', lazySrc);
        var finalSrc = img.getAttribute('src') || '';
        if (!finalSrc || /(?:dummy.png|blank.gif)$/i.test(finalSrc)) img.style.display = 'none';
        img.addEventListener('error', function () { img.style.display = 'none'; });
        if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) img.style.display = 'none';
      })(imgs[i]);
    }

    var ytLinks = document.querySelectorAll('a.youtube');
    for (var j = 0; j < ytLinks.length; j++) {
      var a = ytLinks[j];
      var vid = ytIdFromHref(a.getAttribute('href'));
      if (!vid || !a.parentNode) continue;
      a.parentNode.replaceChild(makeYoutubeNode(vid, a.textContent.trim()), a);
    }

    var ytDataEls = document.querySelectorAll('[data-youtubeid]');
    for (var k = 0; k < ytDataEls.length; k++) {
      var el = ytDataEls[k];
      var yid = el.getAttribute('data-youtubeid');
      if (yid) el.appendChild(makeYoutubeNode(yid, el.textContent.trim().slice(0, 60)));
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
