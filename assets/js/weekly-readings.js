/* ============================================================
   日本語レッスン — 中級：📚 40分読み物（weekly-readings）
   ・levels/intermediate.html に新タブ「📚 40分読み物」（?sub=reading40）
   ・data/weekly-readings.json（ことばコラム3本＋ストーリー2本／毎週金曜追加）
   ・年次タブ（すべて／YYYY年・データから自動生成）・カテゴリ絞り込み
   ・月タグ（YYYY-MM）・配信日タグ（YYYY-MM-DD）・検索
   ・詳細：要約（日韓）・重要語彙8語・文法解説3〜4項目・質問3問・元記事リンク
   ・著作権に配慮し本文は転載しない
   level-pages.js / mid-discussions.js は編集せず、#sub-seg のキャプチャ段で
   このタブだけを自分で切り替えます（既存タブ・localStorage キーはそのまま）。
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, rubyHtml = Site.rubyHtml, Progress = Site.Progress;
  var el = UI.el;

  var TAB_ID = 'sub-reading40';
  var OWN_VIEW = 'reading40-view';
  var OTHER_TAB_IDS = ['sub-grammar', 'sub-conversation', 'sub-readings', 'sub-discussion'];
  var PANE_IDS = ['mid-grammar-view', 'mid-conv-view', 'adv-grammar-view', 'adv-conv-view',
    'adv-disc-view', 'disc-detail-view', 'readings-list-view', 'reading-detail-view',
    'mid-detail-view', 'conv-detail-view', 'grammar-detail-view', 'topic-detail-view',
    'mid-discussion-view'];

  var DATA = null;
  var shellBuilt = false;
  var state = { active: false, year: 'all', cat: 'all', query: '', detailId: null };

  function isKo() {
    return !!(window.SiteI18n && window.SiteI18n.current && window.SiteI18n.current() === 'ko');
  }
  function tr(ja, ko) { return isKo() ? ko : ja; }
  function plainRuby(s) {
    return String(s == null ? '' : s).replace(/\{([^{}|]+)\|[^{}|]+\}/g, '$1');
  }
  function scrollTop() {
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function fmtChars(n) {
    var s = String(n == null ? '' : n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s + tr('字', '자');
  }

  /* ---- データ参照 ---- */
  function items() { return (DATA && DATA.items) || []; }
  function categories() { return (DATA && DATA.categories) || []; }
  function catById(id) {
    return categories().filter(function (c) { return c.id === id; })[0] || null;
  }
  function catIdOf(it) {
    var hit = categories().filter(function (c) { return c.label === it.category; })[0];
    return hit ? hit.id : 'kotoba';
  }
  function catLabel(it) {
    var c = catById(catIdOf(it));
    if (!c) return it.category || '';
    return isKo() ? (c.labelKo || c.label) : c.label;
  }
  function catChip(it) {
    var c = catById(catIdOf(it));
    if (!c) return it.category || '';
    return isKo() ? (c.chipKo || c.labelKo || c.chip || c.label) : (c.chip || c.label);
  }
  function years() {
    var ys = [];
    items().forEach(function (it) { if (ys.indexOf(it.year) === -1) ys.push(it.year); });
    ys.sort();
    return ys.reverse();
  }
  function countByYear(y) {
    return items().filter(function (it) { return y === 'all' || it.year === y; }).length;
  }
  function countByCat(cid) {
    return items().filter(function (it) { return cid === 'all' || catIdOf(it) === cid; }).length;
  }
  function hay(it) {
    var arr = [it.title, it.titleKo, it.author, it.source, it.summaryJa, it.summaryKo,
      it.category, it.year, it.month, it.date, catLabel(it)];
    (it.vocabulary || []).forEach(function (v) {
      arr.push(v.word, v.reading, v.meaning, v.meaningKo);
    });
    (it.grammar || []).forEach(function (g) {
      arr.push(g.point, g.connection, g.connectionKo, g.meaning, g.meaningKo, g.example, g.exampleKo);
    });
    (it.questions || []).forEach(function (q) { arr.push(q.jp, q.ko); });
    return arr.join(' ').toLowerCase();
  }
  function filtered() {
    var q = state.query.trim().toLowerCase();
    return items().filter(function (it) {
      if (state.year !== 'all' && it.year !== state.year) return false;
      if (state.cat !== 'all' && catIdOf(it) !== state.cat) return false;
      if (q && hay(it).indexOf(q) === -1) return false;
      return true;
    }).slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.id < b.id ? -1 : 1;
    });
  }
  function itemById(id) {
    return items().filter(function (it) { return it.id === id; })[0] || null;
  }

  /* ---- 一覧カード ---- */
  function cardHtml(it) {
    var done = Progress.isDone(it.id);
    var sum = plainRuby(it.summaryJa || '');
    if (sum.length > 82) sum = sum.slice(0, 82) + '…';
    var cid = catIdOf(it);
    return '<button type="button" class="wr-card" data-wr-id="' + esc(it.id) + '"' +
        ' aria-current="' + (state.detailId === it.id ? 'true' : 'false') + '">' +
      '<span class="wr-tags">' +
        '<span class="tag wr-cat wr-cat-' + esc(cid) + '">' + esc(catChip(it)) + '</span>' +
        '<span class="wr-month-tag">' + esc(it.month || '') + '</span>' +
        '<span class="wr-date-tag">' + esc(it.date || '') + '</span>' +
        (done ? '<span class="tag done">' + esc(tr('授業済', '수업 완료')) + '</span>' : '') +
      '</span>' +
      '<span class="wr-card-title" lang="ja">' + esc(plainRuby(it.title)) + '</span>' +
      '<span class="wr-card-title-ko" lang="ko">' + esc(it.titleKo || '') + '</span>' +
      '<span class="wr-card-meta">' + esc(it.author || '') + '／' + esc(it.source || '') + '</span>' +
      '<span class="wr-card-sum" lang="ja">' + esc(sum) + '</span>' +
      '<span class="wr-card-more">' + esc(tr('要約・語彙・文法を見る →', '요약·어휘·문법 보기 →')) + '</span>' +
    '</button>';
  }

  /* ---- 詳細 ---- */
  function detailHtml(it) {
    var done = Progress.isDone(it.id);
    var cid = catIdOf(it);
    return '<div class="reader-head wr-detail-head">' +
        '<button id="wr-back" class="btn" type="button">' + esc(tr('← 一覧へ戻る', '← 목록으로')) + '</button>' +
        '<button id="wr-done" class="btn wr-done-btn ' + (done ? 'done-on' : 'primary') + '" type="button" aria-pressed="' + (done ? 'true' : 'false') + '">' +
          esc(done ? tr('授業済（解除する）', '수업 완료(해제)') : tr('この読み物を「授業済」にする', '이 읽기 자료를 「수업 완료」로 표시')) +
        '</button>' +
      '</div>' +
      '<article class="card wr-article">' +
        '<div class="wr-tags">' +
          '<span class="tag wr-cat wr-cat-' + esc(cid) + '">' + esc(catChip(it)) + '</span>' +
          '<span class="wr-month-tag">' + esc(it.month || '') + '</span>' +
          '<span class="wr-date-tag">' + esc(it.date || '') + '</span>' +
          '<span class="wr-charcount">' + esc(fmtChars(it.charCount)) + '</span>' +
        '</div>' +
        '<h2 class="wr-detail-title" lang="ja">' + esc(plainRuby(it.title)) + '</h2>' +
        '<p class="wr-detail-title-ko" lang="ko">' + esc(it.titleKo || '') + '</p>' +
        '<dl class="wr-meta-grid">' +
          '<div class="wr-meta-row"><dt>' + esc(tr('著者', '저자')) + '</dt><dd>' + esc(it.author || '') + '</dd></div>' +
          '<div class="wr-meta-row"><dt>' + esc(tr('出典', '출처')) + '</dt><dd>' + esc(it.source || '') + '</dd></div>' +
          '<div class="wr-meta-row"><dt>' + esc(tr('公開日', '공개일')) + '</dt><dd>' + esc(it.publishedAt || '') + '</dd></div>' +
          '<div class="wr-meta-row"><dt>' + esc(tr('文字数', '글자 수')) + '</dt><dd>' + esc(fmtChars(it.charCount)) + '</dd></div>' +
        '</dl>' +
        '<div class="wr-source-row">' +
          '<a class="wr-source-link" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' +
            '🔗 ' + esc(tr('元記事を読む（別タブ）', '원문 읽기(새 탭)')) + '</a>' +
        '</div>' +

        '<h3 class="wr-section-h"><span class="wr-section-ico" aria-hidden="true">📝</span>' +
          esc(tr('要約', '요약')) + '<span class="wr-section-sub">' + esc(tr('日本語・韓国語', '일본어·한국어')) + '</span></h3>' +
        '<div class="wr-summary">' +
          '<p class="wr-sum-ja" lang="ja">' + esc(plainRuby(it.summaryJa || '')) + '</p>' +
          '<p class="wr-sum-ko" lang="ko">' + esc(it.summaryKo || '') + '</p>' +
        '</div>' +

        '<h3 class="wr-section-h"><span class="wr-section-ico" aria-hidden="true">🔑</span>' +
          esc(tr('① 重要語彙', '① 중요 어휘')) + '<span class="wr-section-sub">' + esc(tr((it.vocabulary || []).length + '語', (it.vocabulary || []).length + '개')) + '</span></h3>' +
        '<ul class="wr-vocab-list">' +
          (it.vocabulary || []).map(function (v) {
            return '<li class="wr-vocab-item">' +
              '<div class="wr-vocab-head">' +
                '<span class="wr-vocab-word" lang="ja">' + esc(plainRuby(v.word)) + '</span>' +
                '<span class="wr-vocab-read" lang="ja">' + esc(v.reading || '') + '</span>' +
                '<span class="wr-vocab-ko" lang="ko">' + esc(v.meaningKo || '') + '</span>' +
              '</div>' +
              '<div class="wr-vocab-mean" lang="ja">' + esc(v.meaning || '') + '</div>' +
            '</li>';
          }).join('') +
        '</ul>' +

        '<h3 class="wr-section-h"><span class="wr-section-ico" aria-hidden="true">📘</span>' +
          esc(tr('② 簡単な文法解説', '② 간단한 문법 해설')) + '<span class="wr-section-sub">' + esc(tr((it.grammar || []).length + '項目', (it.grammar || []).length + '개')) + '</span></h3>' +
        '<ol class="wr-grammar-list">' +
          (it.grammar || []).map(function (g) {
            return '<li class="wr-grammar-item">' +
              '<div class="wr-grammar-point" lang="ja">' + esc(plainRuby(g.point)) + '</div>' +
              '<div class="wr-grammar-row"><span class="wr-label">' + esc(tr('接続', '접속')) + '</span>' +
                '<span class="wr-grammar-text" lang="ja">' + esc(g.connection || '') + '</span></div>' +
              '<div class="wr-grammar-row"><span class="wr-label">' + esc(tr('意味', '의미')) + '</span>' +
                '<span class="wr-grammar-text" lang="ja">' + esc(g.meaning || '') + '</span></div>' +
              '<p class="wr-grammar-ko" lang="ko">' + esc(g.meaningKo || '') + '</p>' +
              '<div class="wr-grammar-row wr-grammar-sub"><span class="wr-label">' + esc(tr('例文', '예문')) + '</span>' +
                '<span class="wr-grammar-text wr-grammar-ex" lang="ja">' + esc(plainRuby(g.example || '')) + '</span></div>' +
              '<p class="wr-grammar-ko" lang="ko">' + esc(g.exampleKo || '') + '</p>' +
            '</li>';
          }).join('') +
        '</ol>' +

        '<h3 class="wr-section-h"><span class="wr-section-ico" aria-hidden="true">💬</span>' +
          esc(tr('③ 会話・ディスカッション質問', '③ 회화·디스커션 질문')) + '<span class="wr-section-sub">' + esc(tr((it.questions || []).length + '問', (it.questions || []).length + '개')) + '</span></h3>' +
        '<ol class="wr-q-list">' +
          (it.questions || []).map(function (q, i) {
            return '<li class="wr-q-item">' +
              '<span class="wr-q-num">Q' + (i + 1) + '</span>' +
              '<div class="wr-q-jp" lang="ja">' + esc(plainRuby(q.jp)) + '</div>' +
              '<div class="wr-q-ko" lang="ko">' + esc(q.ko || '') + '</div>' +
            '</li>';
          }).join('') +
        '</ol>' +

        '<p class="wr-note" lang="' + (isKo() ? 'ko' : 'ja') + '">' +
          esc(tr(
            '※著作権に配慮し、本文は転載していません。要約・語彙・文法・質問と元記事リンクで紹介しています。',
            '※저작권을 배려하여 본문은 전재하지 않았습니다. 요약·어휘·문법·질문과 원문 링크로 소개합니다.')) +
        '</p>' +
      '</article>';
  }

  function bindDetail() {
    var back = el('wr-back');
    if (back) back.addEventListener('click', function () {
      state.detailId = null;
      renderList();
      scrollTop();
    });
    var done = el('wr-done');
    if (done) done.addEventListener('click', function () {
      if (!state.detailId) return;
      Progress.toggleDone(state.detailId);
      renderList();
    });
  }

  /* ---- 年次タブ・カテゴリチップ ---- */
  function renderChips() {
    if (!DATA) return;
    var ys = years();
    if (state.year !== 'all' && ys.indexOf(state.year) === -1) state.year = 'all';
    var yrBox = el('wr-year-row');
    if (yrBox) {
      var html = '<button type="button" class="wr-year-tab' + (state.year === 'all' ? ' active' : '') + '" data-yr="all" aria-pressed="' + (state.year === 'all' ? 'true' : 'false') + '">' +
        esc(tr('すべて', '전체')) + '<span class="wr-year-n">' + countByYear('all') + '</span></button>';
      html += ys.map(function (y) {
        var on = state.year === y;
        return '<button type="button" class="wr-year-tab' + (on ? ' active' : '') + '" data-yr="' + esc(y) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          esc(isKo() ? y + '년' : y + '年') + '<span class="wr-year-n">' + countByYear(y) + '</span></button>';
      }).join('');
      yrBox.innerHTML = html;
      yrBox.querySelectorAll('.wr-year-tab').forEach(function (b) {
        b.addEventListener('click', function () {
          state.year = b.getAttribute('data-yr');
          state.detailId = null;
          renderChips();
          renderList();
        });
      });
    }
    var catBox = el('wr-cat-chips');
    if (catBox) {
      var cHtml = '<button type="button" class="chip' + (state.cat === 'all' ? ' active' : '') + '" data-cat="all" aria-pressed="' + (state.cat === 'all' ? 'true' : 'false') + '">' +
        esc(tr('すべて', '전체')) + '（' + countByCat('all') + '）</button>';
      cHtml += categories().map(function (c) {
        var on = state.cat === c.id;
        var lbl = isKo() ? (c.labelKo || c.label) : c.label;
        return '<button type="button" class="chip' + (on ? ' active' : '') + '" data-cat="' + esc(c.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          esc(lbl) + '（' + countByCat(c.id) + '）</button>';
      }).join('');
      catBox.innerHTML = cHtml;
      catBox.querySelectorAll('.chip').forEach(function (b) {
        b.addEventListener('click', function () {
          state.cat = b.getAttribute('data-cat');
          state.detailId = null;
          renderChips();
          renderList();
        });
      });
    }
  }

  /* ---- 一覧・詳細の描画 ---- */
  function renderList() {
    if (!DATA) return;
    var listWrap = el('wr-list-wrap');
    var detailBox = el('wr-detail');
    if (!listWrap || !detailBox) return;

    if (state.detailId) {
      var it = itemById(state.detailId);
      if (it) {
        listWrap.style.display = 'none';
        detailBox.style.display = 'block';
        detailBox.innerHTML = detailHtml(it);
        bindDetail();
        return;
      }
      state.detailId = null;
    }

    detailBox.style.display = 'none';
    detailBox.innerHTML = '';
    listWrap.style.display = 'block';

    var shown = filtered();
    var all = items();
    var countEl = el('wr-count');
    if (countEl) countEl.textContent = tr(
      shown.length + '本を表示中（全' + all.length + '本）',
      shown.length + '편 표시 중(전체 ' + all.length + '편)');
    var doneEl = el('wr-done-count');
    if (doneEl) doneEl.textContent = tr(
      '授業済 ' + all.filter(function (x) { return Progress.isDone(x.id); }).length + ' / ' + all.length,
      '수업 완료 ' + all.filter(function (x) { return Progress.isDone(x.id); }).length + ' / ' + all.length);

    var box = el('wr-list');
    if (!box) return;
    if (!shown.length) {
      box.innerHTML = '<div class="empty-note card wr-empty">' +
        esc(tr('条件に合う読み物が見つかりませんでした。年・カテゴリを「すべて」に戻すか、別のキーワードで探してみてください。',
               '조건에 맞는 읽기 자료를 찾지 못했습니다. 연도·카테고리를 「전체」로 되돌리거나 다른 키워드로 찾아보세요.')) + '</div>';
      return;
    }
    box.innerHTML = shown.map(cardHtml).join('');
    box.querySelectorAll('.wr-card').forEach(function (b) {
      b.addEventListener('click', function () {
        state.detailId = b.getAttribute('data-wr-id');
        renderList();
        scrollTop();
      });
    });
  }

  /* ---- シェルの構築 ---- */
  function renderShell() {
    var own = el(OWN_VIEW);
    if (!own || !DATA) return;
    var title = isKo() ? (DATA.titleKo || DATA.title) : (DATA.title || '');
    var lead = isKo() ? (DATA.leadKo || '') : (DATA.lead || '');
    own.innerHTML =
      '<section class="card wr-intro">' +
        '<div class="wr-intro-line">' +
          '<span class="wr-intro-ico" aria-hidden="true">📚</span>' +
          '<div class="wr-intro-text">' +
            '<h2 class="wr-intro-title" lang="' + (isKo() ? 'ko' : 'ja') + '">' + esc(title) + '</h2>' +
            '<p class="wr-intro-lead" lang="' + (isKo() ? 'ko' : 'ja') + '">' + esc(lead) + '</p>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div id="wr-list-wrap">' +
        '<div class="controls wr-controls">' +
          '<input id="wr-search" class="search-input" type="search" value="' + esc(state.query) + '" placeholder="' +
            esc(tr('タイトル・著者・キーワードで探す（日本語・韓国語）', '제목·저자·키워드로 찾기(일본어·한국어)')) + '" aria-label="' +
            esc(tr('40分読み物を検索', '40분 읽기 검색')) + '">' +
          '<div class="wr-filter-label" id="wr-year-label">' +
            esc(tr('年で絞り込み（データに新しい年が増えるとタブが自動で増えます）', '연도로 필터링(데이터에 새 연도가 생기면 탭이 자동으로 늘어납니다)')) + '</div>' +
          '<div id="wr-year-row" class="wr-year-row" role="group" aria-labelledby="wr-year-label"></div>' +
          '<div class="wr-filter-label">' + esc(tr('カテゴリで絞り込み', '카테고리로 필터링')) + '</div>' +
          '<div id="wr-cat-chips" class="chip-row wr-chips" role="group"></div>' +
        '</div>' +
        '<div class="stats-line">' +
          '<span id="wr-count"></span>' +
          '<span id="wr-done-count"></span>' +
        '</div>' +
        '<div id="wr-list" class="wr-list"></div>' +
      '</div>' +
      '<div id="wr-detail" style="display:none;"></div>';

    var search = el('wr-search');
    if (search) {
      search.addEventListener('input', function (e) {
        state.query = e.target.value;
        renderList();
      });
    }
    shellBuilt = true;
    renderChips();
    renderList();
  }

  /* ---- タブ表示 ---- */
  function updateTabLabel() {
    var tab = el(TAB_ID);
    if (!tab) return;
    tab.textContent = isKo()
      ? ('📚 40분 읽기(' + items().length + ')')
      : ('📚 40分読み物（' + items().length + '）');
  }
  function ensureTabVisible() {
    var tab = el(TAB_ID), seg = el('sub-seg');
    if (!tab || !seg) return;
    if (seg.scrollWidth <= seg.clientWidth + 1) return;
    if (typeof tab.getBoundingClientRect !== 'function' || typeof seg.getBoundingClientRect !== 'function') return;
    var trc = tab.getBoundingClientRect(), sr = seg.getBoundingClientRect();
    if (trc.left < sr.left + 4 || trc.right > sr.right - 4) {
      seg.scrollLeft += (trc.left - sr.left) - 8;
    }
  }
  function showReading40(scroll) {
    if (!DATA) return;
    state.active = true;
    PANE_IDS.forEach(function (id) {
      var n = el(id);
      if (n) n.style.display = 'none';
    });
    OTHER_TAB_IDS.forEach(function (id) {
      var b = el(id);
      if (!b) return;
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    var tab = el(TAB_ID);
    if (tab) {
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
    }
    var own = el(OWN_VIEW);
    if (own) own.style.display = 'block';
    ensureTabVisible();
    if (!shellBuilt) renderShell(); else renderList();
    if (scroll) scrollTop();
  }
  function hideReading40() {
    if (!state.active) return;
    state.active = false;
    state.detailId = null;
    var own = el(OWN_VIEW);
    if (own) own.style.display = 'none';
    var tab = el(TAB_ID);
    if (tab) {
      tab.classList.remove('active');
      tab.setAttribute('aria-selected', 'false');
    }
  }
  function updateUrl(sub) {
    try {
      if (!window.history || typeof window.history.replaceState !== 'function') return;
      var parts = (window.location.search || '').replace(/^\?/, '').split('&')
        .filter(function (kv) { return kv && kv.indexOf('sub=') !== 0; });
      if (sub) parts.push('sub=' + encodeURIComponent(sub));
      var q = parts.length ? '?' + parts.join('&') : '';
      window.history.replaceState(null, '', window.location.pathname + q + (window.location.hash || ''));
    } catch (e) {}
  }

  /* ---- タブのクリック（キャプチャ段で先に受け取る） ---- */
  function bindTabs() {
    var seg = el('sub-seg');
    if (!seg) return;
    seg.addEventListener('click', function (e) {
      var t = e.target;
      var btn = (t && typeof t.closest === 'function') ? t.closest('button') : null;
      if (!btn) return;
      var id = btn.id;
      if (id === TAB_ID) {
        if (e.stopPropagation) e.stopPropagation();
        if (e.preventDefault) e.preventDefault();
        if (state.active && state.detailId) {
          state.detailId = null;
          renderList();
          scrollTop();
        } else {
          showReading40(true);
        }
        updateUrl('reading40');
        return;
      }
      if (state.active && id && id.indexOf('sub-') === 0) {
        var sub = id.replace('sub-', '');
        hideReading40();
        updateUrl(sub);
      }
    }, true);
  }

  /* ---- 共通「← 前のページへ戻る」：詳細を開いていれば先に一覧へ閉じる ---- */
  document.addEventListener('site:back', function (e) {
    if (!state.active) return;
    if (state.detailId) {
      state.detailId = null;
      renderList();
      if (e.preventDefault) e.preventDefault();
      scrollTop();
    }
  });

  /* ---- 言語切替（한국어｜日本語）に合わせて再描画 ---- */
  document.addEventListener('site:langchange', function () {
    if (!DATA) return;
    updateTabLabel();
    if (shellBuilt) renderShell();
  });

  async function init() {
    bindTabs();
    var tab = el(TAB_ID);
    if (tab) tab.setAttribute('data-no-i18n', '');

    try {
      DATA = await Site.loadJSON('data/weekly-readings.json');
    } catch (e) {
      DATA = null;
    }
    if (DATA) updateTabLabel();

    // level-pages.js の初期化（renderPanel）が終わってから ?sub=reading40 を反映する
    try { await Site.Data.portal(); } catch (e2) {}

    var params = new URLSearchParams(window.location.search);
    if (DATA && params.get('sub') === 'reading40') {
      showReading40(false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }
})();
