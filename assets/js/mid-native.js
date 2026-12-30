/* ============================================================
   日本語レッスン — 中級：💬 ネイティブの日常表現（mid-native）
   ・levels/intermediate.html に新タブ「💬 ネイティブ表現」（?sub=native）
   ・data/mid-native.json（第1弾 12レッスン：日常会話4・職場3・トレンド3・文化コラム2）
   ・カテゴリチップ・キーワード検索（日韓）・🎲 ランダム・カード一覧 → 詳細
   ・「覚えた／授業済」はこの端末の localStorage（キー midnative:done:v1）に保存
   ・한국어 / 日本語 切替（site:langchange）に対応（自前の tr() で描画）
   level-pages.js / mid-discussions.js / weekly-readings.js は編集せず、
   #sub-seg のキャプチャ段でこのタブだけを自分で切り替えます。
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, rubyHtml = Site.rubyHtml;
  var el = UI.el;

  var TAB_ID = 'sub-native';
  var OWN_VIEW = 'mid-native-view';
  var DONE_KEY = 'midnative:done:v1';
  var OTHER_TAB_IDS = ['sub-grammar', 'sub-conversation', 'sub-readings', 'sub-discussion', 'sub-reading40'];
  var PANE_IDS = ['mid-grammar-view', 'mid-conv-view', 'adv-grammar-view', 'adv-conv-view',
    'adv-disc-view', 'disc-detail-view', 'readings-list-view', 'reading-detail-view',
    'mid-detail-view', 'conv-detail-view', 'grammar-detail-view', 'topic-detail-view',
    'mid-discussion-view', 'reading40-view'];

  var DATA = null;
  var shellBuilt = false;
  var state = { active: false, cat: 'all', query: '', detailId: null, randomId: null };

  /* ---- 言語 ---- */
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

  /* ---- 覚えた／授業済（localStorage: midnative:done:v1） ---- */
  function readDone() {
    try {
      var o = JSON.parse(localStorage.getItem(DONE_KEY) || '{}');
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) { return {}; }
  }
  function isDone(id) { return !!readDone()[id]; }
  function toggleDone(id) {
    var d = readDone();
    var next;
    if (d[id]) { delete d[id]; next = false; } else { d[id] = 1; next = true; }
    try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch (e) {}
    return next;
  }

  /* ---- データ参照 ---- */
  function items() { return (DATA && DATA.lessons) || []; }
  function categories() { return (DATA && DATA.categories) || []; }
  function catById(id) {
    return categories().filter(function (c) { return c.id === id; })[0] || null;
  }
  function itemById(id) {
    return items().filter(function (x) { return x.id === id; })[0] || null;
  }
  function catChip(it) {
    var c = catById(it.cat);
    if (!c) return it.category || '';
    return isKo() ? (c.chipKo || c.labelKo || c.label) : (c.chip || c.label);
  }
  function catLabel(it) {
    var c = catById(it.cat);
    if (!c) return it.category || '';
    return isKo() ? (c.labelKo || c.label) : c.label;
  }
  function tagLabel(it) { return isKo() ? (it.tagKo || it.tag || '') : (it.tag || ''); }
  function countByCat(cid) {
    return items().filter(function (it) { return cid === 'all' || it.cat === cid; }).length;
  }
  function hay(it) {
    var arr = [it.no, it.focusExpr, it.headline, it.headlineKo, it.meaningKo, it.literalKo,
      it.category, it.categoryKo, it.tag, it.tagKo, it.headlineKo];
    (it.dialogue || []).forEach(function (d) { arr.push(d.who, d.whoKo, d.jp, d.ko); });
    (it.explain || []).forEach(function (e) { arr.push(e.title, e.titleKo, e.ja, e.ko); });
    if (it.compare) arr.push(it.compare.textbookJa, it.compare.textbookKo, it.compare.nativeJa, it.compare.nativeKo);
    if (it.cultureNote) arr.push(it.cultureNote.title, it.cultureNote.titleKo, it.cultureNote.ja, it.cultureNote.ko);
    (it.vocab || []).forEach(function (v) { arr.push(v.word, v.reading, v.ko, v.note, v.noteKo); });
    (it.practice || []).forEach(function (p) { arr.push(p.ja, p.ko); });
    return plainRuby(arr.join(' ')).toLowerCase();
  }
  function filtered() {
    var q = state.query.trim().toLowerCase();
    return items().filter(function (it) {
      if (state.cat !== 'all' && it.cat !== state.cat) return false;
      if (q && hay(it).indexOf(q) === -1) return false;
      return true;
    });
  }

  /* ---- 一覧カード ---- */
  function cardHtml(it) {
    var done = isDone(it.id);
    return '<button type="button" class="mn-card" data-mn-id="' + esc(it.id) + '" aria-label="' +
        esc(tr('レッスン' + it.no + '：' + plainRuby(it.headline), '레슨 ' + it.no + ': ' + it.headlineKo)) + '">' +
      '<span class="mn-card-top">' +
        '<span class="mn-no">No.' + esc(it.no) + '</span>' +
        '<span class="tag mn-cat mn-cat-' + esc(it.cat) + '">' + esc(catChip(it)) + '</span>' +
        '<span class="mn-tag">' + esc(tagLabel(it)) + '</span>' +
        (done ? '<span class="tag done">' + esc(tr('覚えた', '외움')) + '</span>' : '') +
      '</span>' +
      '<span class="mn-focus">' + esc(it.focusExpr) + '</span>' +
      '<span class="mn-headline" lang="ja">' + rubyHtml(it.headline) + '</span>' +
      '<span class="mn-headline-ko" lang="ko">' + esc(it.headlineKo) + '</span>' +
      '<span class="mn-card-foot">' + esc(tr('会話' + (it.dialogue || []).length + '・語彙' + (it.vocab || []).length + '・ミニ練習' + (it.practice || []).length + ' → レッスンを見る',
        '회화 ' + (it.dialogue || []).length + '·어휘 ' + (it.vocab || []).length + '·미니 연습 ' + (it.practice || []).length + ' → 레슨 보기')) + '</span>' +
    '</button>';
  }

  /* ---- 詳細 ---- */
  var EXPLAIN_ICON = { nuance: '💡', form: '🔧', similar: '🔁' };

  function dialogueHtml(it) {
    var side = 'a', last = null, out = [];
    (it.dialogue || []).forEach(function (d) {
      if (d.who !== last) {
        if (last !== null) side = (side === 'a') ? 'b' : 'a';
        last = d.who;
      }
      out.push(
        '<div class="mn-msg mn-msg-' + side + '">' +
          '<div class="mn-who-row"><span class="mn-who" lang="ja">' + esc(d.who) + '</span>' +
            '<span class="mn-who-ko" lang="ko">' + esc(d.whoKo || '') + '</span></div>' +
          '<div class="mn-bubble">' +
            '<p class="mn-bubble-jp" lang="ja">' + rubyHtml(d.jp) + '</p>' +
            '<p class="mn-bubble-ko" lang="ko">' + esc(d.ko || '') + '</p>' +
          '</div>' +
        '</div>');
    });
    return out.join('');
  }

  function explainHtml(it) {
    return (it.explain || []).map(function (e) {
      var ico = EXPLAIN_ICON[e.kind] || '💡';
      return '<li class="mn-explain-item mn-explain-' + esc(e.kind || 'nuance') + '">' +
        '<div class="mn-explain-head">' +
          '<span class="mn-explain-ico" aria-hidden="true">' + ico + '</span>' +
          '<span class="mn-explain-t" lang="ja">' + rubyHtml(e.title) + '</span>' +
          '<span class="mn-explain-tko" lang="ko">' + esc(e.titleKo || '') + '</span>' +
        '</div>' +
        '<p class="mn-explain-ja" lang="ja">' + rubyHtml(e.ja) + '</p>' +
        '<p class="mn-explain-ko" lang="ko">' + esc(e.ko || '') + '</p>' +
      '</li>';
    }).join('');
  }

  function compareHtml(it) {
    var c = it.compare || {};
    return '<div class="mn-compare">' +
      '<div class="mn-compare-col mn-compare-textbook">' +
        '<div class="mn-compare-lbl">📖 ' + esc(tr('教科書表現', '교과서 표현')) + '</div>' +
        '<p class="mn-compare-ja" lang="ja">' + rubyHtml(c.textbookJa || '') + '</p>' +
        '<p class="mn-compare-ko" lang="ko">' + esc(c.textbookKo || '') + '</p>' +
      '</div>' +
      '<div class="mn-compare-arrow" aria-hidden="true">→</div>' +
      '<div class="mn-compare-col mn-compare-native">' +
        '<div class="mn-compare-lbl">🔥 ' + esc(tr('ネイティブ表現', '원어민 표현')) + '</div>' +
        '<p class="mn-compare-ja" lang="ja">' + rubyHtml(c.nativeJa || '') + '</p>' +
        '<p class="mn-compare-ko" lang="ko">' + esc(c.nativeKo || '') + '</p>' +
      '</div>' +
    '</div>';
  }

  function cultureHtml(it) {
    var c = it.cultureNote || {};
    return '<div class="mn-culture">' +
      '<div class="mn-culture-lbl">📚 ' + esc(tr('ミニコラム', '미니 칼럼')) + '</div>' +
      '<h4 class="mn-culture-title" lang="ja">' + rubyHtml(c.title || '') + '</h4>' +
      '<p class="mn-culture-title-ko" lang="ko">' + esc(c.titleKo || '') + '</p>' +
      '<p class="mn-culture-ja" lang="ja">' + rubyHtml(c.ja || '') + '</p>' +
      '<p class="mn-culture-ko" lang="ko">' + esc(c.ko || '') + '</p>' +
    '</div>';
  }

  function vocabHtml(it) {
    return '<div class="mn-vocab">' + (it.vocab || []).map(function (v) {
      return '<div class="mn-vocab-item">' +
        '<div class="mn-vocab-head">' +
          '<span class="mn-vocab-word" lang="ja">' + esc(v.word) + '</span>' +
          '<span class="mn-vocab-read" lang="ja">' + esc(v.reading || '') + '</span>' +
          '<span class="mn-vocab-ko" lang="ko">' + esc(v.ko || '') + '</span>' +
        '</div>' +
        '<div class="mn-vocab-note" lang="ja">' + rubyHtml(v.note || '') + '</div>' +
        '<div class="mn-vocab-noteko" lang="ko">' + esc(v.noteKo || '') + '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function practiceHtml(it) {
    return '<ol class="mn-practice">' + (it.practice || []).map(function (q) {
      return '<li><div class="mn-practice-ja" lang="ja">' + rubyHtml(q.ja || '') + '</div>' +
        '<div class="mn-practice-ko" lang="ko">' + esc(q.ko || '') + '</div></li>';
    }).join('') + '</ol>';
  }

  function doneBtnHtml(id, btnId, cls) {
    var done = isDone(id);
    return '<button' + (cls ? ' class="' + cls + '"' : '') + ' id="' + btnId + '" type="button" aria-pressed="' + (done ? 'true' : 'false') + '">' +
      esc(done ? tr('覚えた（解除する）', '외움(해제)') : tr('このレッスンを「覚えた」にする', '이 레슨을 「외움」으로 표시')) + '</button>';
  }

  function detailHtml(it) {
    var dlgN = (it.dialogue || []).length;
    var vocN = (it.vocab || []).length;
    var praN = (it.practice || []).length;
    return '<div class="reader-head mn-detail-head">' +
        '<button id="mn-back" class="btn" type="button">' + esc(tr('← 一覧へ戻る', '← 목록으로')) + '</button>' +
        '<button id="mn-detail-random" class="btn" type="button">' + esc(tr('🎲 別のレッスンを選ぶ', '🎲 다른 레슨 고르기')) + '</button>' +
        doneBtnHtml(it.id, 'mn-done-top', 'btn mn-done-btn ' + (isDone(it.id) ? 'done-on' : 'primary')) +
      '</div>' +
      (state.randomId === it.id
        ? '<p class="mn-pick-note" role="status">' + esc(tr('🎲 ランダムで選ばれたレッスンです', '🎲 랜덤으로 선택된 레슨입니다')) + '</p>'
        : '') +
      '<article class="card mn-article">' +
        '<div class="mn-detail-top">' +
          '<span class="mn-no mn-no-lg">No.' + esc(it.no) + '</span>' +
          '<span class="tag mn-cat mn-cat-' + esc(it.cat) + '">' + esc(catChip(it)) + '</span>' +
          '<span class="mn-tag">' + esc(tagLabel(it)) + '</span>' +
        '</div>' +
        '<h2 class="mn-detail-headline" lang="ja">' + rubyHtml(it.headline) + '</h2>' +
        '<p class="mn-detail-headline-ko" lang="ko">' + esc(it.headlineKo) + '</p>' +

        '<div class="mn-focusbox">' +
          '<div class="mn-focusbox-label">' + esc(tr('キー表現', '핵심 표현')) + '</div>' +
          '<div class="mn-focusbox-expr" lang="ja">' + esc(it.focusExpr) + '</div>' +
          '<div class="mn-focusbox-row mn-literal"><span class="mn-lbl">' + esc(tr('直訳', '직역')) + '</span>' +
            '<p lang="ko">' + esc(it.literalKo) + '</p></div>' +
          '<div class="mn-focusbox-row mn-real"><span class="mn-lbl">' + esc(tr('本当のニュアンス', '진짜 뉘앙스')) + '</span>' +
            '<p lang="ko">' + esc(it.meaningKo) + '</p></div>' +
        '</div>' +

        '<h3 class="mn-sec-h"><span class="mn-sec-ico" aria-hidden="true">💬</span>' + esc(tr('会話', '회화')) +
          '<span class="mn-sec-sub">' + esc(tr(dlgN + '行・日本語／韓国語', dlgN + '줄·일본어／한국어')) + '</span></h3>' +
        '<div class="mn-dialogue">' + dialogueHtml(it) + '</div>' +

        '<h3 class="mn-sec-h"><span class="mn-sec-ico" aria-hidden="true">💡</span>' + esc(tr('ニュアンス解説', '뉘앙스 해설')) +
          '<span class="mn-sec-sub">' + esc(tr((it.explain || []).length + 'ポイント', (it.explain || []).length + '포인트')) + '</span></h3>' +
        '<ol class="mn-explain">' + explainHtml(it) + '</ol>' +
        compareHtml(it) +
        cultureHtml(it) +

        '<h3 class="mn-sec-h"><span class="mn-sec-ico" aria-hidden="true">🔑</span>' + esc(tr('重要語彙', '중요 어휘')) +
          '<span class="mn-sec-sub">' + esc(tr(vocN + '語', vocN + '개')) + '</span></h3>' +
        vocabHtml(it) +

        '<h3 class="mn-sec-h"><span class="mn-sec-ico" aria-hidden="true">✏️</span>' + esc(tr('ミニ練習', '미니 연습')) +
          '<span class="mn-sec-sub">' + esc(tr(praN + '問', praN + '개')) + '</span></h3>' +
        practiceHtml(it) +

        '<p class="mn-note">' + esc(tr('※ 会話・例文・解説はすべてこのサイトのオリジナルです。「教科書表現 → ネイティブ表現」の対比と合わせて、授業や自学習でそのまま使えます。',
          '※ 회화·예문·해설은 모두 이 사이트의 오리지널입니다. 「교과서 표현 → 원어민 표현」 대비와 함께 수업이나 자습에 그대로 쓸 수 있습니다.')) + '</p>' +

        '<div class="mn-actions">' + doneBtnHtml(it.id, 'mn-done-btn', 'btn ' + (isDone(it.id) ? 'done-on' : 'primary')) + '</div>' +
      '</article>';
  }

  function bindDetail() {
    var back = el('mn-back');
    if (back) back.addEventListener('click', function () {
      state.detailId = null;
      state.randomId = null;
      renderView();
      scrollTop();
    });
    var rnd = el('mn-detail-random');
    if (rnd) rnd.addEventListener('click', pickRandom);
    ['mn-done-btn', 'mn-done-top'].forEach(function (bid) {
      var b = el(bid);
      if (!b) return;
      b.addEventListener('click', function () {
        if (!state.detailId) return;
        toggleDone(state.detailId);
        renderView();
      });
    });
  }

  /* ---- チップ・一覧 ---- */
  function renderChips() {
    var box = el('mn-cat-chips');
    if (!box || !DATA) return;
    var html = '<button type="button" class="chip' + (state.cat === 'all' ? ' active' : '') + '" data-cat="all" aria-pressed="' + (state.cat === 'all' ? 'true' : 'false') + '">' +
      esc(tr('すべて', '전체')) + (isKo() ? '(' : '（') + countByCat('all') + (isKo() ? ')' : '）') + '</button>';
    html += categories().map(function (c) {
      var on = state.cat === c.id;
      var lbl = isKo() ? (c.chipKo || c.labelKo || c.label) : (c.chip || c.label);
      return '<button type="button" class="chip' + (on ? ' active' : '') + '" data-cat="' + esc(c.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        esc(lbl) + (isKo() ? '(' : '（') + countByCat(c.id) + (isKo() ? ')' : '）') + '</button>';
    }).join('');
    box.innerHTML = html;
    box.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        state.cat = b.getAttribute('data-cat');
        state.detailId = null;
        state.randomId = null;
        renderChips();
        renderView();
      });
    });
  }

  function renderList() {
    var box = el('mn-list');
    if (!box || !DATA) return;
    var shown = filtered();
    var all = items();
    var doneN = all.filter(function (x) { return isDone(x.id); }).length;
    var countEl = el('mn-count');
    if (countEl) countEl.textContent = tr(
      shown.length + 'レッスンを表示中（全' + all.length + 'レッスン・' + categories().length + 'カテゴリ）',
      shown.length + '레슨 표시 중(전체 ' + all.length + '레슨·' + categories().length + '카테고리)');
    var doneEl = el('mn-done-count');
    if (doneEl) doneEl.textContent = tr('覚えた ' + doneN + ' / ' + all.length, '외움 ' + doneN + ' / ' + all.length);

    if (!shown.length) {
      box.innerHTML = '<div class="empty-note card mn-empty">' +
        esc(tr('条件に合うレッスンが見つかりませんでした。カテゴリを「すべて」に戻すか、別のキーワードで探してみてください。',
          '조건에 맞는 레슨을 찾지 못했습니다. 카테고리를 「전체」로 되돌리거나 다른 키워드로 찾아보세요.')) + '</div>';
      return;
    }
    box.innerHTML = shown.map(cardHtml).join('');
    box.querySelectorAll('.mn-card').forEach(function (b) {
      b.addEventListener('click', function () {
        state.detailId = b.getAttribute('data-mn-id');
        state.randomId = null;
        renderView();
        scrollTop();
      });
    });
  }

  function renderView() {
    var listWrap = el('mn-list-wrap');
    var detailBox = el('mn-detail');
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
    renderList();
  }

  /* ---- 🎲 ランダムで1つ選ぶ（いま絞り込んでいる中から） ---- */
  function pickRandom() {
    if (!DATA) return;
    var pool = filtered();
    if (!pool.length) {
      var note = el('mn-pick-note');
      if (note) note.textContent = tr('条件に合うレッスンがありません。絞り込みを変えてからもう一度押してください。',
        '조건에 맞는 레슨이 없습니다. 필터를 바꾼 뒤 다시 눌러 주세요.');
      return;
    }
    var cand = pool.length > 1 ? pool.filter(function (x) { return x.id !== state.detailId && x.id !== state.randomId; }) : pool;
    if (!cand.length) cand = pool;
    var pick = cand[Math.floor(Math.random() * cand.length)];
    state.detailId = pick.id;
    state.randomId = pick.id;
    renderView();
    scrollTop();
  }

  /* ---- シェル ---- */
  function tipsHtml() {
    var howto = (DATA && DATA.howto) || [];
    return '<ol>' + howto.map(function (h) { return '<li>' + rubyHtml(h) + '</li>'; }).join('') + '</ol>' +
      '<p class="mn-tip-ko" lang="ko">' + esc((DATA && DATA.howtoKo) || '') + '</p>';
  }

  function renderShell() {
    var own = el(OWN_VIEW);
    if (!own || !DATA) return;
    var title = isKo() ? (DATA.titleKo || DATA.title) : (DATA.title || '');
    var lead = isKo() ? (DATA.leadKo || '') : (DATA.lead || '');
    own.innerHTML =
      '<section class="card mn-intro" aria-labelledby="mn-heading">' +
        '<div class="mn-intro-line">' +
          '<span class="mn-intro-ico" aria-hidden="true">💬</span>' +
          '<div class="mn-intro-text">' +
            '<h2 class="mn-intro-title" id="mn-heading" lang="' + (isKo() ? 'ko' : 'ja') + '">' + esc(title) + '</h2>' +
            '<p class="mn-intro-lead" lang="' + (isKo() ? 'ko' : 'ja') + '">' + rubyHtml(lead) + '</p>' +
            '<p class="mn-intro-lead-ko" lang="ko">' + esc(DATA.leadKo || '') + '</p>' +
          '</div>' +
        '</div>' +
        '<details class="mn-tip"><summary>' + esc(tr('使い方のヒント（3つのステップ）', '사용 팁(3단계)')) + '</summary>' +
          '<div class="mn-tip-body">' + tipsHtml() + '</div>' +
        '</details>' +
      '</section>' +
      '<div id="mn-list-wrap">' +
        '<div class="controls mn-controls">' +
          '<input id="mn-search" class="search-input" type="search" value="' + esc(state.query) + '" placeholder="' +
            esc(tr('日本語・韓国語で探す（例：どころじゃない、念のため、タイパ、빠지다）', '일본어·한국어로 찾기(예: どころじゃない, 念のため, タイパ, 빠지다)')) + '" aria-label="' +
            esc(tr('ネイティブ表現のレッスンを検索', '원어민 표현 레슨 검색')) + '">' +
          '<div class="mn-filter-label" id="mn-cat-label">' + esc(tr('カテゴリで絞り込み（4カテゴリ）', '카테고리로 필터링(4카테고리)')) + '</div>' +
          '<div id="mn-cat-chips" class="chip-row mn-chips" role="group" aria-labelledby="mn-cat-label"></div>' +
          '<div class="mn-toolbar">' +
            '<button id="mn-random" type="button" class="btn mn-random-btn">' + esc(tr('🎲 ランダムで1つ選ぶ', '🎲 랜덤으로 1개 선택')) + '</button>' +
          '</div>' +
          '<p class="mn-pick-note" id="mn-pick-note" aria-live="polite"></p>' +
        '</div>' +
        '<div class="stats-line">' +
          '<span id="mn-count"></span>' +
          '<span id="mn-done-count"></span>' +
        '</div>' +
        '<div id="mn-list" class="mn-list"></div>' +
      '</div>' +
      '<div id="mn-detail" style="display:none;"></div>';

    var search = el('mn-search');
    if (search) {
      search.addEventListener('input', function (e) {
        state.query = e.target.value;
        state.detailId = null;
        state.randomId = null;
        renderView();
      });
    }
    var rnd = el('mn-random');
    if (rnd) rnd.addEventListener('click', pickRandom);

    shellBuilt = true;
    renderChips();
    renderView();
  }

  /* ---- タブ表示 ---- */
  function updateTabLabel() {
    var tab = el(TAB_ID);
    if (!tab) return;
    var n = items().length;
    tab.textContent = isKo()
      ? ('💬 원어민 표현(' + n + ')')
      : ('💬 ネイティブ表現（' + n + '）');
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
  function showNative(scroll) {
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
    if (!shellBuilt) renderShell(); else renderView();
    if (scroll) scrollTop();
  }
  function hideNative() {
    if (!state.active) return;
    state.active = false;
    state.detailId = null;
    state.randomId = null;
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
        .filter(function (kv) { return kv && kv.indexOf('sub=') !== 0 && kv.indexOf('q=') !== 0; });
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
        // ディスカッション表示中にこちらへ来た場合、ディスカッション側の内部状態を
        // 既存タブ（文法）経由で解除してから開く（既存タブの非表示が残らないように）
        var disc = el('mid-discussion-view');
        if (disc && disc.style.display !== 'none' && el('sub-grammar')) {
          el('sub-grammar').click();
        }
        if (state.active && state.detailId) {
          state.detailId = null;
          state.randomId = null;
          renderView();
          scrollTop();
        } else {
          showNative(true);
        }
        updateUrl('native');
        return;
      }
      if (state.active && id && id.indexOf('sub-') === 0) {
        hideNative();
        if (id !== 'sub-reading40') updateUrl(id.replace('sub-', ''));
      }
    }, true);
  }

  /* ---- 共通「← 前のページへ戻る」：詳細を開いていれば先に一覧へ閉じる ---- */
  document.addEventListener('site:back', function (e) {
    if (!state.active) return;
    if (state.detailId) {
      state.detailId = null;
      state.randomId = null;
      renderView();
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
      DATA = await Site.loadJSON('data/mid-native.json');
    } catch (e) {
      DATA = null;
    }
    if (DATA) updateTabLabel();

    // level-pages.js の初期化（renderPanel）が終わってから ?sub=native を反映する
    try { await Site.Data.portal(); } catch (e2) {}

    var params = new URLSearchParams(window.location.search);
    var q0 = params.get('q');
    if (q0) state.query = q0;
    var cat0 = params.get('cat');
    if (cat0 && categories().some(function (c) { return c.id === cat0; })) state.cat = cat0;

    if (DATA && params.get('sub') === 'native') {
      showNative(false);
    }
  }

  /* テスト用にも公開（ページ動作には影響しません） */
  window.MidNative = {
    count: function () { return items().length; },
    isDone: isDone,
    toggleDone: toggleDone,
    hide: hideNative
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }
})();
