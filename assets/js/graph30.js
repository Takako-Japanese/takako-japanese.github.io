/* ============================================================
   日本語レッスン — 📊 上級グラフ説明・口頭練習30選（graph30）
   ・scenes/graph30.html 専用ページ
   ・data/graph30.json（rounds[] の回次構造、各回 6分野×5テーマ＝30テーマ）
   ・年・月タグ（year / month）つき。回次タブ（年次）と分野チップで絞り込み
   ・詳細：グラフ画像＋出典＋質問3〜4問＋語彙リスト（読み・やさしい意味・韓国語）
   ・「授業済」は既存の localStorage（done:<id>）に保存
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var esc = Site.esc;
  var Progress = Site.Progress;
  var ROOT = Site.ROOT;

  var DATA = null;
  var state = { roundId: null, cat: 'all', query: '', detailId: null };

  function isKo() {
    return !!(window.SiteI18n && window.SiteI18n.current && window.SiteI18n.current() === 'ko');
  }
  function tr(ja, ko) { return isKo() ? ko : ja; }
  function scrollTop() {
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function round() {
    var rs = (DATA && DATA.rounds) || [];
    for (var i = 0; i < rs.length; i++) if (rs[i].id === state.roundId) return rs[i];
    return rs[rs.length - 1] || null;
  }
  function items() { var r = round(); return (r && r.items) || []; }
  function itemById(id) {
    return items().filter(function (it) { return it.id === id; })[0] || null;
  }
  function catLabel(it) { return isKo() ? (it.catKo || it.cat) : it.cat; }
  function hay(it) {
    var arr = [it.title, it.field, it.charttype, it.chartTitle, it.source, it.cat, it.year, it.month, 'No.' + it.no];
    (it.questions || []).forEach(function (q) { arr.push(q.text); });
    (it.vocab || []).forEach(function (v) { arr.push(v.jp, v.reading, v.meaning, v.ko); });
    (it.labels || []).forEach(function (l) { arr.push(l); });
    return arr.join(' ').toLowerCase();
  }
  function filtered() {
    var q = state.query.trim().toLowerCase();
    return items().filter(function (it) {
      if (state.cat !== 'all' && it.catId !== state.cat) return false;
      if (q && hay(it).indexOf(q) === -1) return false;
      return true;
    });
  }

  /* ---- 回次タブ ---- */
  function renderRoundTabs() {
    var host = document.getElementById('g30-round-seg');
    if (!host) return;
    var rs = (DATA && DATA.rounds) || [];
    host.innerHTML = rs.map(function (r) {
      var on = r.id === state.roundId;
      var lab = tr(r.labelJa, r.labelKo) + ' ・ ' + r.month;
      return '<button type="button" role="tab" data-g30-round="' + esc(r.id) + '" aria-selected="' + on + '"' +
        (on ? ' class="active"' : '') + '>' + esc(lab) + '</button>';
    }).join('');
    host.querySelectorAll('[data-g30-round]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.roundId = b.getAttribute('data-g30-round');
        state.cat = 'all';
        state.detailId = null;
        renderRoundTabs();
        renderChips();
        renderList();
        showList();
      });
    });
  }

  /* ---- 分野チップ ---- */
  function renderChips() {
    var host = document.getElementById('g30-cat-chips');
    if (!host) return;
    var r = round();
    var cats = (r && r.categories) || [];
    var html = '<button type="button" class="chip' + (state.cat === 'all' ? ' active' : '') + '" data-g30-cat="all">' +
      esc(tr('すべて', '전체')) + '（' + items().length + '）</button>';
    cats.forEach(function (c) {
      var n = items().filter(function (it) { return it.catId === c.id; }).length;
      html += '<button type="button" class="chip' + (state.cat === c.id ? ' active' : '') + '" data-g30-cat="' + esc(c.id) + '">' +
        esc(tr(c.ja, c.ko)) + '（' + n + '）</button>';
    });
    host.innerHTML = html;
    host.querySelectorAll('[data-g30-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.cat = b.getAttribute('data-g30-cat');
        renderChips();
        renderList();
      });
    });
  }

  /* ---- 一覧カード ---- */
  function cardHtml(it) {
    var done = Progress.isDone(it.id);
    return '<button type="button" class="g30-card" data-g30-id="' + esc(it.id) + '">' +
      '<span class="g30-card-top">' +
        '<span class="g30-no">No.' + esc(it.no) + '</span>' +
        '<span class="tag cat-shakai">' + esc(catLabel(it)) + '</span>' +
        '<span class="g30-month">' + esc(it.month) + '</span>' +
        '<span class="g30-year">' + esc(it.year) + '</span>' +
        (done ? '<span class="tag done">' + esc(tr('授業済', '수업 완료')) + '</span>' : '') +
      '</span>' +
      '<span class="g30-card-title" lang="ja">' + esc(it.title) + '</span>' +
      '<span class="g30-card-meta">' + esc(it.field) + ' ／ ' + esc(it.charttype) + '</span>' +
      '<span class="g30-card-more">' + esc(tr('グラフ・質問・語彙を見る →', '그래프·질문·어휘 보기 →')) + '</span>' +
    '</button>';
  }

  function renderList() {
    var host = document.getElementById('g30-list');
    if (!host) return;
    var list = filtered();
    var r = round();
    host.innerHTML = list.map(cardHtml).join('');
    host.querySelectorAll('[data-g30-id]').forEach(function (b) {
      b.addEventListener('click', function () {
        var it = itemById(b.getAttribute('data-g30-id'));
        if (!it) return;
        state.detailId = it.id;
        renderDetail(it);
        showDetail();
        scrollTop();
      });
    });
    var cnt = document.getElementById('g30-count');
    if (cnt) {
      cnt.textContent = tr(
        '全' + items().length + 'テーマ中 ' + list.length + 'テーマを表示' + (r ? '（' + r.labelJa + '）' : ''),
        '전체 ' + items().length + '테마 중 ' + list.length + '테마 표시' + (r ? ' (' + r.labelKo + ')' : '')
      );
    }
  }

  /* ---- 詳細 ---- */
  function detailHtml(it) {
    var done = Progress.isDone(it.id);
    var qHtml = (it.questions || []).map(function (q, i) {
      return '<li class="g30-q"><span class="g30-q-label">' + esc(q.label || ('Q' + (i + 1))) + '</span>' +
        '<span class="g30-q-text" lang="ja">' + esc(q.text) + '</span></li>';
    }).join('');
    var vHtml = (it.vocab || []).map(function (v) {
      return '<tr>' +
        '<td class="g30-v-jp" lang="ja">' + esc(v.jp) + '</td>' +
        '<td class="g30-v-read" lang="ja">' + esc(v.reading) + '</td>' +
        '<td class="g30-v-mean" lang="ja">' + esc(v.meaning) + '</td>' +
        '<td class="g30-v-ko" lang="ko">' + esc(v.ko) + '</td>' +
      '</tr>';
    }).join('');
    var alt = it.chartTitle || it.title;
    return '<div class="reader-head g30-detail-head">' +
        '<button id="g30-back" class="btn" type="button">' + esc(tr('← 一覧へ戻る', '← 목록으로')) + '</button>' +
        '<button id="g30-done" class="btn ' + (done ? 'done-on' : 'primary') + '" type="button" aria-pressed="' + (done ? 'true' : 'false') + '">' +
          esc(done ? tr('授業済（解除する）', '수업 완료(해제)') : tr('このグラフを「授業済」にする', '이 그래프를 「수업 완료」로 표시')) +
        '</button>' +
      '</div>' +
      '<article class="card g30-article">' +
        '<div class="g30-head-tags">' +
          '<span class="g30-no">No.' + esc(it.no) + '</span>' +
          '<span class="tag cat-shakai">' + esc(catLabel(it)) + '</span>' +
          '<span class="g30-month">' + esc(it.month) + '</span>' +
          '<span class="g30-year">' + esc(it.year) + '</span>' +
        '</div>' +
        '<h2 class="g30-title" lang="ja">' + esc(it.title) + '</h2>' +
        '<p class="g30-meta">' + esc(it.field) + ' ／ ' + esc(it.charttype) + '</p>' +
        '<figure class="g30-figure">' +
          '<img class="g30-img" src="' + esc(ROOT + it.img) + '" alt="' + esc(alt) + '" loading="lazy">' +
          '<figcaption class="g30-caption">' + esc(tr('出典：', '출처: ')) + esc(it.source) + '</figcaption>' +
        '</figure>' +
        '<p class="g30-srclink"><a href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(tr('元資料を開く（外部サイト） ↗', '원자료 열기(외부 사이트) ↗')) + '</a></p>' +
        '<h3 class="g30-h3">' + esc(tr('質問', '질문')) + '</h3>' +
        '<ol class="g30-questions">' + qHtml + '</ol>' +
        '<h3 class="g30-h3">' + esc(tr('重要語彙', '중요 어휘')) + ' <small>（' + (it.vocab || []).length + esc(tr('語', '개')) + '）</small></h3>' +
        '<div class="g30-vocab-wrap"><table class="g30-vocab">' +
          '<thead><tr><th>' + esc(tr('語彙', '어휘')) + '</th><th>' + esc(tr('読み', '읽기')) + '</th><th>' + esc(tr('意味', '뜻')) + '</th><th>' + esc(tr('韓国語', '한국어')) + '</th></tr></thead>' +
          '<tbody>' + vHtml + '</tbody>' +
        '</table></div>' +
      '</article>';
  }

  function renderDetail(it) {
    var host = document.getElementById('g30-detail-view');
    if (!host) return;
    host.innerHTML = detailHtml(it);
    var back = document.getElementById('g30-back');
    if (back) back.addEventListener('click', function () { state.detailId = null; showList(); renderList(); scrollTop(); });
    var done = document.getElementById('g30-done');
    if (done) done.addEventListener('click', function () {
      Progress.toggleDone(it.id);
      renderDetail(it);
      renderList();
    });
  }

  function showDetail() {
    var lv = document.getElementById('g30-list-view');
    var dv = document.getElementById('g30-detail-view');
    var f = document.getElementById('g30-filters');
    if (lv) lv.style.display = 'none';
    if (f) f.style.display = 'none';
    if (dv) dv.style.display = '';
  }
  function showList() {
    var lv = document.getElementById('g30-list-view');
    var dv = document.getElementById('g30-detail-view');
    var f = document.getElementById('g30-filters');
    if (dv) dv.style.display = 'none';
    if (lv) lv.style.display = '';
    if (f) f.style.display = '';
  }

  function renderLead() {
    var host = document.getElementById('g30-lead');
    if (!host || !DATA) return;
    var s = DATA.series || {};
    host.textContent = tr(s.leadJa || '', s.leadKo || '');
    var fmt = document.getElementById('g30-format');
    if (fmt) fmt.textContent = tr(s.formatJa || '', s.formatKo || '');
  }

  function init() {
    var root = document.getElementById('g30-root');
    if (!root) return;
    root.innerHTML = '<div class="card g30-loading">' + esc(tr('読み込み中…', '불러오는 중…')) + '</div>';
    Site.loadJSON('data/graph30.json').then(function (d) {
      DATA = d;
      var rs = d.rounds || [];
      state.roundId = rs.length ? rs[rs.length - 1].id : null;
      try {
        var u = new URL(window.location.href);
        var qr = u.searchParams.get('round');
        if (qr && rs.some(function (r) { return r.id === qr; })) state.roundId = qr;
      } catch (e) {}
      root.innerHTML =
        '<div class="sub-seg level-seg" id="g30-round-seg" role="tablist" aria-label="回・年次"></div>' +
        '<div id="g30-filters">' +
          '<div class="controls">' +
            '<input id="g30-search" class="search-input" type="search" placeholder="' + esc(tr('テーマ・分野・語彙で探す（例：半導体、지역）', '테마·분야·어휘 검색(예: 반도체, 半導体)')) + '" aria-label="' + esc(tr('テーマを検索', '테마 검색')) + '">' +
            '<div class="g30-filter-label">' + esc(tr('分野で絞り込み', '분야별 보기')) + '</div>' +
            '<div id="g30-cat-chips" class="chip-row" role="group"></div>' +
          '</div>' +
          '<div class="stats-line"><span id="g30-count"></span><span id="g30-format"></span></div>' +
        '</div>' +
        '<div id="g30-list-view"><div id="g30-list" class="g30-list"></div></div>' +
        '<div id="g30-detail-view" style="display:none;"></div>';
      renderLead();
      renderRoundTabs();
      renderChips();
      renderList();
      var s = document.getElementById('g30-search');
      if (s) s.addEventListener('input', function () { state.query = s.value || ''; renderList(); });
      try {
        var u2 = new URL(window.location.href);
        var iid = u2.searchParams.get('item');
        if (iid) {
          var it = itemById(iid);
          if (it) { state.detailId = it.id; renderDetail(it); showDetail(); }
        }
      } catch (e) {}
    }).catch(function () {
      root.innerHTML = '<div class="card g30-loading">' + esc(tr('読み込みに失敗しました。', '불러오지 못했습니다.')) + '</div>';
    });
  }

  document.addEventListener('site:back', function (e) {
    if (!DATA) return;
    if (state.detailId) {
      state.detailId = null;
      showList();
      renderList();
      if (e.preventDefault) e.preventDefault();
      scrollTop();
    }
  });

  document.addEventListener('site:langchange', function () {
    if (!DATA) return;
    renderLead();
    renderRoundTabs();
    renderChips();
    renderList();
    if (state.detailId) {
      var it = itemById(state.detailId);
      if (it) renderDetail(it);
    }
    var s = document.getElementById('g30-search');
    if (s) s.placeholder = tr('テーマ・分野・語彙で探す（例：半導体、지역）', '테마·분야·어휘 검색(예: 반도체, 半導体)');
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
