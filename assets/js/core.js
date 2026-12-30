/* ============================================================
   日本語レッスン — 共通コア
   ・データ読み込み (data/*.json)
   ・共通ナビ・文字サイズ切替・フッターの描画
   ・学習進捗 (localStorage) の読み書き
   ============================================================ */
(function () {
  'use strict';

  var ROOT = (typeof window.SITE_ROOT === 'string') ? window.SITE_ROOT : './';
  var CONFIG = window.SITE_CONFIG || { siteName: '日本語レッスン' };

  /* ---- ナビゲーション（5項目） ---- */
  var NAV = [
    { key: 'home',    label: 'トップ',       icon: '🏠', href: 'index.html' },
    { key: 'levels',  label: 'レベル別',     icon: '📶', href: 'levels/index.html' },
    { key: 'scenes',  label: 'シーン別',     icon: '🗾', href: 'scenes/index.html' },
    { key: 'tools',   label: '辞書・ツール', icon: '🧰', href: 'tools/index.html' },
    { key: 'jlpt',    label: 'JLPT',         icon: '🎯', href: 'jlpt/index.html' }
  ];

  /* ---- データ読み込み ---- */
  function loadJSON(path) {
    return fetch(ROOT + path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('読み込みに失敗しました: ' + path + ' (' + r.status + ')');
      return r.json();
    });
  }
  var cache = {};
  function cached(name, path) {
    if (!cache[name]) cache[name] = loadJSON(path);
    return cache[name];
  }
  var Data = {
    portal:  function () { return cached('portal',  'data/portal-data.json'); },
    gojuon:  function () { return cached('gojuon',  'data/gojuon.json'); },
    joshi:   function () { return cached('joshi',   'data/joshi.json'); },
    numbers: function () { return cached('numbers', 'data/numbers.json'); },
    position: function () { return cached('position', 'data/position.json'); },
    compound: function () { return cached('compound', 'data/compound.json'); },
    travel:  function () { return cached('travel',  'data/travel.json'); },
    adjectives: function () { return cached('adjectives', 'data/adjectives.json'); }
  };

  /* ---- 文字列ユーティリティ ---- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* ふりがな："{漢字|かんじ}" 形式を <ruby>漢字<rt>かんじ</rt></ruby> に変換 */
  function rubyHtml(s) {
    if (s == null) return '';
    var src = String(s);
    var out = '', last = 0, m;
    var re = /\{([^{}|]+)\|([^{}|]+)\}/g;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      out += '<ruby>' + esc(m[1]) + '<rt>' + esc(m[2]) + '</rt></ruby>';
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }
  function catClass(cat) {
    if (cat === 'ことば・教育') return 'cat-kotoba';
    if (cat === '文化・紀行') return 'cat-bunka';
    if (cat === '科学・環境') return 'cat-kagaku';
    if (cat === '社会・ビジネス') return 'cat-shakai';
    return 'cat';
  }
  function newsCatClass(cat) {
    if (cat === 'ヘルス・暮らし') return 'cat-health';
    if (cat === '学び・キャリア') return 'cat-career';
    if (cat === 'AI・科学') return 'cat-ai';
    if (cat === '文化・トレンド') return 'cat-culture';
    return 'cat';
  }
  function fmtNewsDate(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
    return m ? m[1] + '年' + Number(m[2]) + '月' + Number(m[3]) + '日' : String(d || '');
  }

  /* ---- 学習進捗（この端末のブラウザ内に保存。サーバーには送信しません） ---- */
  function flag(key) { return localStorage.getItem(key) === '1'; }
  function setFlag(key, on) { if (on) localStorage.setItem(key, '1'); else localStorage.removeItem(key); }
  function toggleFlag(key) { var next = !flag(key); setFlag(key, next); return next; }

  var Progress = {
    isDone:        function (id) { return flag('done:' + id); },
    toggleDone:    function (id) { return toggleFlag('done:' + id); },
    isMastered:    function (id) { return flag('vocab:' + id); },
    toggleMastered:function (id) { return toggleFlag('vocab:' + id); },
    isConvDone:    function (id) { return flag('convdone:' + id); },
    toggleConvDone:function (id) { return toggleFlag('convdone:' + id); },
    isBegDone:     function (id) { return flag('begdone:' + id); },
    toggleBegDone: function (id) { return toggleFlag('begdone:' + id); },
    isMidDone:     function (id) { return flag('midone:' + id); },
    toggleMidDone: function (id) { return toggleFlag('midone:' + id); }
  };

  /* ---- 文字サイズ切替（標準／大／特大） ---- */
  var FONT_SIZES = [
    { value: 'md', label: '標準' },
    { value: 'lg', label: '大' },
    { value: 'xl', label: '特大' }
  ];
  function getFontSize() {
    var v = localStorage.getItem('ui:appFontSize');
    return (v === 'lg' || v === 'xl') ? v : 'md';
  }
  function applyFontSize(v) {
    document.documentElement.setAttribute('data-fontsize', v);
    try { localStorage.setItem('ui:appFontSize', v); } catch (e) {}
  }

  /* ---- 前のページへ戻る（トップ以外の全サブページ共通） ----
     ・同じサイト内から来た（referrer が同一オリジン・別URL・履歴あり）なら history.back()
     ・直接リンク・外部サイトから来たときは親ハブ（同じ階層の index.html／ハブなら ../index.html）へ
     ・ページ内の詳細画面を開いているときは、各コンテンツJSが site:back イベントで
       先に一覧へ閉じる（preventDefault）＝詳細があれば一覧へ、なければ前のページへ */
  function isIndexPage() {
    try {
      var name = (window.location.pathname || '').split('/').pop() || '';
      return name === '' || name === 'index.html' || name === 'index.htm';
    } catch (e) { return false; }
  }
  function parentHubHref() {
    if (isIndexPage()) return ROOT + 'index.html'; // 例：levels/index.html → ../index.html（トップ）
    return 'index.html';                            // 例：levels/beginner.html → levels/index.html
  }
  function cameFromSameSite() {
    var ref = '';
    try { ref = document.referrer || ''; } catch (e) { return false; }
    if (!ref) return false;
    try {
      var r = new URL(ref, window.location.href);
      if (r.origin !== window.location.origin) return false;
      if (r.pathname === window.location.pathname && r.search === window.location.search) return false;
      return !!(window.history && window.history.length > 1);
    } catch (e) { return false; }
  }
  function requestBack() {
    var handled = false;
    try {
      var ev = new CustomEvent('site:back', { cancelable: true, bubbles: true });
      handled = !document.dispatchEvent(ev); // preventDefault されたら true
    } catch (e) { handled = false; }
    if (handled) return; // ページ内の詳細を閉じて一覧へ戻った
    if (cameFromSameSite()) {
      try { window.history.back(); return; } catch (e) {}
    }
    window.location.href = parentHubHref();
  }
  function renderBackBar(navHost) {
    var page = document.body.getAttribute('data-page') || 'home';
    if (page === 'home') return; // トップページには置かない
    if (!navHost || document.getElementById('site-back-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'site-back-bar';
    bar.className = 'back-bar';
    bar.innerHTML = '<button type="button" id="site-back-btn" class="back-btn">← 前のページへ戻る</button>';
    navHost.insertAdjacentElement('afterend', bar);
    var btn = document.getElementById('site-back-btn');
    if (btn) btn.addEventListener('click', requestBack);
  }

  /* ---- ヘッダー・ナビ・フッターの描画 ---- */
  function renderChrome() {
    var page = document.body.getAttribute('data-page') || 'home';
    var section = page; // data-page は ナビのキーと同じ名前を使う
    var navHost = document.getElementById('site-header');
    if (navHost) {
      var links = NAV.map(function (n) {
        var active = n.key === section;
        return '<a class="site-nav-link' + (active ? ' active' : '') + '" href="' + ROOT + n.href + '"' +
          (active ? ' aria-current="page"' : '') + '><span aria-hidden="true">' + n.icon + '</span>' + esc(n.label) + '</a>';
      }).join('');
      var current = getFontSize();
      var fsBtns = FONT_SIZES.map(function (f) {
        return '<button type="button" class="font-size-btn' + (f.value === current ? ' active' : '') + '" data-font-size="' + f.value + '" aria-pressed="' + (f.value === current) + '">' + f.label + '</button>';
      }).join('');
      /* ---- 言語切替（한국어 | 日本語）：ヘッダー右上段 ---- */
      var I18n = window.SiteI18n;
      var curLang = (I18n && I18n.current) ? I18n.current() : 'ja';
      var langSwitch =
        '<div class="lang-switch" data-no-i18n role="group" aria-label="' + (curLang === 'ko' ? '언어 전환' : '言語切替') + '">' +
          '<button type="button" class="lang-btn' + (curLang === 'ko' ? ' active' : '') + '" data-lang="ko" lang="ko" aria-pressed="' + (curLang === 'ko' ? 'true' : 'false') + '">한국어</button>' +
          '<span class="lang-sep" aria-hidden="true"></span>' +
          '<button type="button" class="lang-btn' + (curLang === 'ja' ? ' active' : '') + '" data-lang="ja" lang="ja" aria-pressed="' + (curLang === 'ja' ? 'true' : 'false') + '">日本語</button>' +
        '</div>';
      navHost.innerHTML =
        '<div class="site-topbar">' +
          '<a class="site-brand" href="' + ROOT + 'index.html">' +
            '<span class="site-mark" aria-hidden="true">日</span>' +
            '<span class="site-brand-text"><span class="site-name">' + esc(CONFIG.siteName) + '</span>' +
            '<span class="site-sub">韓国語話者のための日本語教材</span></span>' +
          '</a>' +
          langSwitch +
          '<div class="font-switch" role="group" aria-label="文字サイズ">' +
            '<span class="font-switch-label">文字</span>' + fsBtns +
          '</div>' +
        '</div>' +
        '<nav class="site-nav" aria-label="メインメニュー">' + links + '</nav>';
      navHost.querySelectorAll('[data-font-size]').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.getAttribute('data-font-size');
          applyFontSize(v);
          navHost.querySelectorAll('[data-font-size]').forEach(function (x) {
            var on = x.getAttribute('data-font-size') === v;
            x.classList.toggle('active', on);
            x.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
      });
      navHost.querySelectorAll('.lang-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.getAttribute('data-lang');
          if (window.SiteI18n && window.SiteI18n.setLang) window.SiteI18n.setLang(v);
        });
      });
    }
    renderBackBar(navHost);
    var footHost = document.getElementById('site-footer');
    if (footHost) {
      footHost.innerHTML =
        '<strong>' + esc(CONFIG.siteName) + '</strong><br>' +
        '<span>学習の進み具合（授業済・覚えた）は、この端末のブラウザに保存されます。サーバーには送信されません。</span><br>' +
        '<span>コラム・ニュース記事は、著作権に配慮し、本文の転載ではなく要約・語彙・質問と元記事リンクで紹介しています。</span>';
    }
  }

  /* ---- 画面右下のフローティング復帰ボタン（← 戻る／↑ 上へ） ----
     ・トップ以外の全ページに「← 戻る」を常時表示
     ・少しスクロールしたとき（240px超）に「↑ 上へ」をふわっと表示
     ・「← 戻る」は上部の「← 前のページへ戻る」と同じ requestBack を使う
       （ページ内詳細を開いていれば先に一覧へ閉じる／同サイトから来たなら history.back()／
         直リンク時は安全な親ハブへ） ---- */
  function renderFloatNav() {
    if (document.getElementById('site-float-nav')) return;
    var page = document.body.getAttribute('data-page') || 'home';
    var nav = document.createElement('div');
    nav.id = 'site-float-nav';
    nav.className = 'site-float-nav';
    nav.setAttribute('role', 'group');
    nav.setAttribute('aria-label', 'ページ移動');
    var html = '';
    if (page !== 'home') {
      html += '<button type="button" id="site-float-back" class="site-float-btn site-float-back" aria-label="前のページへ戻る">← 戻る</button>';
    }
    html += '<button type="button" id="site-float-top" class="site-float-btn site-float-top" aria-label="ページの上部へ戻る">↑ 上へ</button>';
    nav.innerHTML = html;
    document.body.appendChild(nav);
    var backBtn = document.getElementById('site-float-back');
    if (backBtn) backBtn.addEventListener('click', requestBack);
    var topBtn = document.getElementById('site-float-top');
    if (topBtn) {
      var ticking = false;
      var updateTop = function () {
        ticking = false;
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        topBtn.classList.toggle('show', y > 240);
      };
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        if (window.requestAnimationFrame) window.requestAnimationFrame(updateTop);
        else setTimeout(updateTop, 60);
      }, { passive: true });
      updateTop();
      topBtn.addEventListener('click', function () {
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); }
        catch (e) { window.scrollTo(0, 0); }
      });
    }
  }

  function init() {
    applyFontSize(getFontSize());
    renderChrome();
    renderFloatNav();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.Site = {
    ROOT: ROOT,
    CONFIG: CONFIG,
    NAV: NAV,
    Data: Data,
    loadJSON: loadJSON,
    esc: esc,
    rubyHtml: rubyHtml,
    catClass: catClass,
    newsCatClass: newsCatClass,
    fmtNewsDate: fmtNewsDate,
    Progress: Progress,
    applyFontSize: applyFontSize,
    requestBack: requestBack,
    parentHubHref: parentHubHref,
    I18n: window.SiteI18n || null
  };
})();
