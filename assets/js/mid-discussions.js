/* ============================================================
   日本語レッスン — 中級：オリジナル ディスカッション
   ・🗣️ ディスカッション タブ（?sub=discussion）
   ・6カテゴリ × 10テーマ ＝ 60テーマ（N3〜N2・すべてふりがな＋韓国語訳）
   ・年次チップ（データから動的生成）／タイプ／カテゴリ絞り込み・検索・ランダム
   ・会話がもっと続く！言い換えガイド（6パターン・折りたたみ）
   level-pages.js は編集せず、#sub-seg のキャプチャ段でディスカッションの
   タブだけを自分で切り替えます（既存タブ・localStorage キーはそのまま）。
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, rubyHtml = Site.rubyHtml, Progress = Site.Progress;
  var el = UI.el;

  var TAB_ID = 'sub-discussion';
  var OWN_VIEW = 'mid-discussion-view';
  var OTHER_TAB_IDS = ['sub-grammar', 'sub-conversation', 'sub-readings'];
  // level-pages.js が管理するパネル（ディスカッション表示中は隠す）
  var PANE_IDS = ['mid-grammar-view', 'mid-conv-view', 'adv-grammar-view', 'adv-conv-view',
    'readings-list-view', 'reading-detail-view', 'mid-detail-view', 'conv-detail-view',
    'grammar-detail-view', 'topic-detail-view'];

  var DATA = null;
  var state = {
    active: false,
    year: 'all',
    type: 'all',
    cat: 'all',
    query: '',
    open: {},
    pickId: null
  };

  function plainRuby(s) {
    return String(s == null ? '' : s).replace(/\{([^{}|]+)\|[^{}|]+\}/g, '$1');
  }
  function categories() { return (DATA && DATA.categories) || []; }
  function types() { return (DATA && DATA.types) || []; }
  function allItems() {
    var out = [];
    categories().forEach(function (c) {
      (c.items || []).forEach(function (it) { out.push({ cat: c, item: it }); });
    });
    return out;
  }
  function typeLabel(t) {
    var hit = types().filter(function (x) { return x.id === t; })[0];
    return hit ? hit.label : t;
  }
  /* 年次タブ：データに年が増えたら自動で増える動的生成 */
  function years() {
    var ys = [];
    allItems().forEach(function (x) {
      if (ys.indexOf(x.item.year) === -1) ys.push(x.item.year);
    });
    ys.sort();
    return ys.reverse(); // 新しい年を左に
  }
  function itemHay(it, cat) {
    return [
      plainRuby(it.title), it.titleKo || '',
      (it.questions || []).map(function (q) { return plainRuby(q.jp) + ' ' + (q.ko || ''); }).join(' '),
      (it.keywords || []).map(function (k) { return plainRuby(k.jp) + ' ' + (k.ko || ''); }).join(' '),
      cat.name || '', cat.nameKo || '', typeLabel(it.type) || '',
      (it.year || '') + '年', (it.year || '') + '/' + ((it.month || '').split('-')[1] || '')
    ].join(' ').toLowerCase();
  }
  function filtered() {
    var q = state.query.trim().toLowerCase();
    return categories().map(function (cat) {
      var items = (cat.items || []).filter(function (it) {
        if (state.cat !== 'all' && cat.id !== state.cat) return false;
        if (state.year !== 'all' && it.year !== state.year) return false;
        if (state.type !== 'all' && it.type !== state.type) return false;
        if (q && itemHay(it, cat).indexOf(q) === -1) return false;
        return true;
      });
      return { cat: cat, items: items };
    }).filter(function (g) { return g.items.length; });
  }
  function flatFiltered() {
    var out = [];
    filtered().forEach(function (g) {
      g.items.forEach(function (it) { out.push({ cat: g.cat, item: it }); });
    });
    return out;
  }

  /* ---- 冒頭の説明カード ---- */
  function renderIntro() {
    if (!DATA) return;
    var lead = el('mdisc-lead');
    if (lead) lead.innerHTML = rubyHtml(DATA.lead || '');
    var leadKo = el('mdisc-lead-ko');
    if (leadKo) leadKo.textContent = DATA.leadKo || '';
    var tip = el('mdisc-tip-body');
    if (tip) {
      tip.innerHTML = '<ol>' +
        (DATA.howto || []).map(function (h) { return '<li>' + rubyHtml(h) + '</li>'; }).join('') +
        '</ol>' +
        '<p class="mdisc-tip-ko" lang="ko">' + esc(DATA.howtoKo || '') + '</p>';
    }
  }

  /* ---- 年・タイプ・カテゴリのチップ ---- */
  function renderChips() {
    if (!DATA) return;
    var ys = years();
    if (state.year !== 'all' && ys.indexOf(state.year) === -1) state.year = 'all';
    var yearLabels = ['すべて'].concat(ys.map(function (y) { return y + '年'; }));
    UI.renderChips('mdisc-year-chips', yearLabels, state.year === 'all' ? 'すべて' : state.year + '年', function (label) {
      state.year = (label === 'すべて') ? 'all' : label.replace('年', '');
      clearPick();
      renderChips();
      renderList();
    });

    var ts = types();
    var typeLabels = ['すべて'].concat(ts.map(function (t) { return t.label; }));
    UI.renderChips('mdisc-type-chips', typeLabels, state.type === 'all' ? 'すべて' : typeLabel(state.type), function (label) {
      if (label === 'すべて') {
        state.type = 'all';
      } else {
        var hit = ts.filter(function (t) { return t.label === label; })[0];
        state.type = hit ? hit.id : 'all';
      }
      clearPick();
      renderChips();
      renderList();
    });

    var cats = categories();
    var catLabels = ['すべて'].concat(cats.map(function (c) { return c.chip || c.name; }));
    var catActive = 'すべて';
    if (state.cat !== 'all') {
      var cur = cats.filter(function (c) { return c.id === state.cat; })[0];
      if (cur) catActive = cur.chip || cur.name;
    }
    UI.renderChips('mdisc-cat-chips', catLabels, catActive, function (label) {
      if (label === 'すべて') {
        state.cat = 'all';
      } else {
        var hit = cats.filter(function (c) { return (c.chip || c.name) === label; })[0];
        state.cat = hit ? hit.id : 'all';
      }
      clearPick();
      renderChips();
      renderList();
    });
  }

  /* ---- 💡 会話がもっと続く！言い換えガイド ---- */
  function renderRephrase() {
    var box = el('mdisc-rephrase');
    if (!box) return;
    var rp = DATA && DATA.rephrase;
    if (!rp) { box.innerHTML = ''; return; }
    var items = rp.items || [];
    box.innerHTML =
      '<details class="card mdisc-rephrase" id="mdisc-rp-fold">' +
        '<summary class="mdisc-rp-sum">' +
          '<span class="mdisc-rp-sum-ico" aria-hidden="true">💡</span>' +
          '<span class="mdisc-rp-sum-text">' +
            '<span class="mdisc-rp-sum-title">' + esc(rp.title) + '（' + items.length + 'パターン）</span>' +
            '<span class="mdisc-rp-sum-sub">' + rubyHtml(rp.sub || '') + '</span>' +
          '</span>' +
          '<span class="mdisc-rp-sum-caret" aria-hidden="true">▶</span>' +
        '</summary>' +
        '<div class="mdisc-rp-body">' +
          '<p class="mdisc-rp-lead">' + rubyHtml(rp.lead || '') + '</p>' +
          '<p class="mdisc-rp-lead-ko" lang="ko">' + esc(rp.leadKo || '') + '</p>' +
          items.map(function (it) {
            return '<div class="mdisc-rp" data-mdisc-rp="' + esc(it.id) + '">' +
              '<div class="mdisc-rp-top">' +
                '<span class="mdisc-rp-lbl">そのまま</span>' +
                '<span class="mdisc-rp-short-jp">「' + rubyHtml(it.short) + '」</span>' +
                '<span class="mdisc-rp-short-ko" lang="ko">' + esc(it.shortKo || '') + '</span>' +
              '</div>' +
              '<div class="mdisc-rp-arrow" aria-hidden="true">↓ 言い換えると</div>' +
              '<div class="mdisc-rp-instead">' +
                '<span class="mdisc-rp-lbl">言い換え</span>' +
                '<div class="mdisc-rp-instead-jp">' + rubyHtml(it.instead) + '</div>' +
                '<div class="mdisc-rp-instead-ko" lang="ko">' + esc(it.insteadKo || '') + '</div>' +
                '<div class="mdisc-rp-ex">' +
                  '<span class="mdisc-rp-ex-lbl">例文</span>' +
                  '<div class="mdisc-rp-ex-jp">' + rubyHtml(it.example) + '</div>' +
                  '<div class="mdisc-rp-ex-ko" lang="ko">' + esc(it.exampleKo || '') + '</div>' +
                '</div>' +
                '<div class="mdisc-rp-tip"><span class="mdisc-rp-tip-lbl">ポイント：</span>' + rubyHtml(it.tip) +
                  '<div class="mdisc-rp-tip-ko" lang="ko">' + esc(it.tipKo || '') + '</div>' +
                '</div>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</details>';
  }

  /* ---- テーマカード ---- */
  function cardHtml(it) {
    var done = Progress.isDone(it.id);
    var typeCls = it.type === 'vs' ? 'mdisc-type-vs' : 'mdisc-type-talk';
    var ym = (it.month || '').split('-')[1];
    var qs = it.questions || [];
    var kws = it.keywords || [];
    return '<details class="mdisc-card' + (state.pickId === it.id ? ' is-picked' : '') + '"' +
        ' data-mdisc-id="' + esc(it.id) + '"' + (state.open[it.id] ? ' open' : '') + '>' +
      '<summary class="mdisc-sum">' +
        '<span class="mdisc-top">' +
          '<span class="tag mdisc-type ' + typeCls + '">' + esc(typeLabel(it.type)) + '</span>' +
          '<span class="tag mdisc-year-tag">' + esc(it.year) + (ym ? '/' + esc(ym) : '') + '</span>' +
          (done ? '<span class="tag done">授業済</span>' : '') +
          '<span class="mdisc-caret" aria-hidden="true">▶</span>' +
        '</span>' +
        '<span class="mdisc-title">' + rubyHtml(it.title) + '</span>' +
        '<span class="mdisc-title-ko" lang="ko">' + esc(it.titleKo || '') + '</span>' +
      '</summary>' +
      '<div class="mdisc-body">' +
        '<div class="mdisc-body-lbl">💬 問いかけ（' + qs.length + '問）</div>' +
        '<ol class="mdisc-qs">' +
        qs.map(function (q, i) {
          return '<li class="mdisc-q">' +
            '<span class="mdisc-q-num">Q' + (i + 1) + '</span>' +
            '<div class="mdisc-q-jp">' + rubyHtml(q.jp) + '</div>' +
            '<div class="mdisc-q-ko" lang="ko">' + esc(q.ko || '') + '</div>' +
          '</li>';
        }).join('') +
        '</ol>' +
        '<div class="mdisc-body-lbl">🔑 使えるキーワード・フレーズ（' + kws.length + '）</div>' +
        '<div class="mdisc-kws">' +
        kws.map(function (k) {
          return '<span class="mdisc-kw">' +
            '<span class="mdisc-kw-jp">' + rubyHtml(k.jp) + '</span>' +
            '<span class="mdisc-kw-ko" lang="ko">' + esc(k.ko || '') + '</span>' +
          '</span>';
        }).join('') +
        '</div>' +
        '<div class="mdisc-actions">' +
          '<button type="button" class="btn ' + (done ? 'done-on' : 'primary') + '" data-mdisc-done="' + esc(it.id) + '">' +
            (done ? '授業済（解除する）' : 'このテーマを「授業済」にする') +
          '</button>' +
        '</div>' +
      '</div>' +
    '</details>';
  }

  function renderList() {
    if (!DATA) return;
    var groups = filtered();
    var all = allItems();
    var shown = 0;
    groups.forEach(function (g) { shown += g.items.length; });
    var countEl = el('mdisc-count');
    if (countEl) countEl.textContent = shown + 'テーマを表示中（全' + all.length + 'テーマ・' + categories().length + 'カテゴリ）';
    var doneEl = el('mdisc-done-count');
    if (doneEl) doneEl.textContent = '授業済 ' + all.filter(function (x) { return Progress.isDone(x.item.id); }).length + ' / ' + all.length;

    var box = el('mdisc-list');
    if (!box) return;
    if (!groups.length) {
      box.innerHTML = '<div class="empty-note card">条件に合うテーマが見つかりませんでした。年・タイプ・カテゴリを「すべて」に戻すか、別のキーワードで探してみてください。</div>';
      return;
    }
    box.innerHTML = groups.map(function (g) {
      var c = g.cat;
      var total = (c.items || []).length;
      var countTxt = g.items.length + (g.items.length !== total ? ' / ' + total : '') + 'テーマ';
      return '<section class="mdisc-cat-section" data-mdisc-cat="' + esc(c.id) + '">' +
        '<div class="mdisc-cat-head">' +
          '<h2 class="mdisc-cat-title"><span class="mdisc-cat-ico" aria-hidden="true">' + esc(c.icon || '') + '</span>' + esc(c.name) +
            '<span class="mdisc-cat-count">' + esc(countTxt) + '</span></h2>' +
          '<p class="mdisc-cat-sum">' + rubyHtml(c.summary || '') + '</p>' +
          '<p class="mdisc-cat-sum-ko" lang="ko">' + esc(c.summaryKo || '') + '</p>' +
        '</div>' +
        '<div class="mdisc-grid">' + g.items.map(cardHtml).join('') + '</div>' +
      '</section>';
    }).join('');

    // 開閉状態を覚えておく（絞り込みや授業済トグルで再描画しても開いたまま）
    box.querySelectorAll('details.mdisc-card').forEach(function (det) {
      det.addEventListener('toggle', function () {
        state.open[det.getAttribute('data-mdisc-id')] = !!det.open;
      });
    });
    // 授業済（独立キー done:mdisc_*）
    box.querySelectorAll('[data-mdisc-done]').forEach(function (b) {
      b.addEventListener('click', function () {
        Progress.toggleDone(b.getAttribute('data-mdisc-done'));
        renderList();
      });
    });
  }

  function clearPick() {
    state.pickId = null;
    var note = el('mdisc-pick-note');
    if (note) note.textContent = '';
  }

  /* ---- 🎲 ランダムで1つ選ぶ（いま絞り込んでいる中から） ---- */
  function pickRandom() {
    if (!DATA) return;
    var note = el('mdisc-pick-note');
    var pool = flatFiltered();
    if (!pool.length) {
      if (note) note.textContent = '条件に合うテーマがありません。絞り込みを変えてからもう一度押してください。';
      return;
    }
    var cand = pool.length > 1 ? pool.filter(function (x) { return x.item.id !== state.pickId; }) : pool;
    if (!cand.length) cand = pool;
    var pick = cand[Math.floor(Math.random() * cand.length)];
    state.pickId = pick.item.id;
    state.open[pick.item.id] = true;
    renderList();
    if (note) note.textContent = '🎲 選ばれたテーマ：' + plainRuby(pick.item.title) + '（' + pick.cat.name + '）';
    var box = el('mdisc-list');
    var node = box ? box.querySelector('[data-mdisc-id="' + pick.item.id + '"]') : null;
    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /* ---- タブ表示（level-pages.js のパネルを隠して自分を出す） ---- */
  function setTabLabel() {
    var tab = el(TAB_ID);
    if (tab && DATA) tab.textContent = '🗣️ ディスカッション（' + allItems().length + '）';
  }

  /* スマホ幅ではタブバーが横スクロールになるため、選んだタブが見える位置に寄せる */
  function ensureTabVisible() {
    var tab = el(TAB_ID), seg = el('sub-seg');
    if (!tab || !seg) return;
    if (seg.scrollWidth <= seg.clientWidth + 1) return;
    if (typeof tab.getBoundingClientRect !== 'function' || typeof seg.getBoundingClientRect !== 'function') return;
    var tr = tab.getBoundingClientRect(), sr = seg.getBoundingClientRect();
    if (tr.left < sr.left + 4 || tr.right > sr.right - 4) {
      seg.scrollLeft += (tr.left - sr.left) - 8;
    }
  }

  function showDiscussion(scroll) {
    state.active = true;
    PANE_IDS.forEach(function (id) {
      var n = el(id);
      if (n) n.style.display = 'none';
    });
    setTabLabel();
    var tab = el(TAB_ID);
    if (tab) {
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
    }
    OTHER_TAB_IDS.forEach(function (id) {
      var b = el(id);
      if (!b) return;
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    var own = el(OWN_VIEW);
    if (own) own.style.display = 'block';
    ensureTabVisible();
    if (DATA) {
      renderChips();
      renderList();
    } else {
      var box = el('mdisc-list');
      if (box) box.innerHTML = '<div class="empty-note card">ディスカッションのデータを読み込んでいます…</div>';
    }
    if (scroll && typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function hideDiscussion() {
    if (!state.active) return;
    state.active = false;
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
        // level-pages.js には渡さない（中級では sub-discussion を持たないため）
        if (e.stopPropagation) e.stopPropagation();
        if (e.preventDefault) e.preventDefault();
        var was = state.active;
        showDiscussion(!was);
        updateUrl('discussion');
        return;
      }
      if (state.active && OTHER_TAB_IDS.indexOf(id) !== -1) {
        // 既存タブへはそのまま流す（level-pages.js が表示を切り替える）
        hideDiscussion();
        updateUrl(id.replace('sub-', ''));
      }
    }, true);
  }

  async function init() {
    bindTabs();
    UI.on('mdisc-search', 'input', function (e) {
      state.query = e.target.value;
      clearPick();
      renderList();
    });
    UI.on('mdisc-random', 'click', pickRandom);

    try {
      DATA = await Site.loadJSON('data/mid-discussions.json');
    } catch (e) {
      DATA = null;
    }

    if (DATA) {
      renderIntro();
      renderRephrase();
      renderChips();
      renderList();
    }

    // level-pages.js の初期化（renderPanel）が終わってから、タブ名と ?sub=discussion を反映する
    try { await Site.Data.portal(); } catch (e2) {}
    setTabLabel();

    var params = new URLSearchParams(window.location.search);
    var sub = params.get('sub');
    var q0 = params.get('q');
    var search = el('mdisc-search');
    if (q0 && search && !search.value) {
      state.query = q0;
      search.value = q0;
    }
    var cat0 = params.get('cat');
    if (cat0 && categories().some(function (c) { return c.id === cat0; })) state.cat = cat0;
    var type0 = params.get('type');
    if (type0 === 'vs' || type0 === 'talk') state.type = type0;
    var year0 = params.get('year');
    if (year0 && years().indexOf(year0) !== -1) state.year = year0;

    if (DATA && sub === 'discussion') {
      showDiscussion(false);
    } else if (DATA && (q0 || cat0 || type0 || year0)) {
      renderChips();
      renderList();
    }
  }

  function showError(err) {
    var host = document.querySelector('.app');
    if (!host) return;
    var div = document.createElement('div');
    div.className = 'empty-note card';
    div.style.marginTop = '12px';
    div.textContent = 'ディスカッションのデータを読み込めませんでした。ページを再読み込みしてください。（' + (err && err.message ? err.message : err) + '）';
    host.appendChild(div);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init().catch(showError); });
  } else {
    init().catch(showError);
  }
})();
