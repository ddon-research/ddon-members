/* Fallback notice for war_mission (js/data.js and js/index.js not captured on Wayback) */
(function () {
  function init() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        img.addEventListener('error', function () {
          img.style.display = 'none';
          if (img.parentNode && img.parentNode.tagName === 'H1' && !img.parentNode.getAttribute('data-alt-added')) {
            img.parentNode.setAttribute('data-alt-added', '1');
            var span = document.createElement('span');
            span.textContent = img.getAttribute('alt') || 'ウォーミッション ランキング';
            img.parentNode.appendChild(span);
          }
        });
        if (img.complete && img.naturalWidth === 0) {
          img.dispatchEvent(new Event('error'));
        }
      })(imgs[i]);
    }
    var main = document.getElementById('main');
    if (main && !main.textContent.trim()) {
      main.innerHTML = '<div class="contentsBox" style="margin-top:16px;"><h2>ウォーミッション ランキング（未アーカイブ）</h2><p>本ページのランキング表および開催回切り替えメニュー（<code>js/data.js</code>・<code>js/index.js</code>）はサービス稼働当時の動的データから生成されており、Wayback Machine には収録されていません。</p><p><a href="/ddon-members/info/special">スペシャルページ一覧へ戻る</a></p></div>';
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
