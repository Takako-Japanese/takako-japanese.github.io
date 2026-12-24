/* ============================================================
   日本語レッスン — ドラマ・映画ページ
   ・🗣️ すぐ使える日常セリフ（6カテゴリ・54表現・初級/中級/上級）
   ・🎬 作品別の会話教材（全10教材）
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, rubyHtml = Site.rubyHtml, Progress = Site.Progress;
  var el = UI.el;

  var DRAMA = [];
  var DAILY = null;
  var state = {
    dramaSub: 'daily',
    dramaLevel: 'すべて',
    dramaOpen: {},
    dailyLevel: 'all',
    dailyCat: 'all',
    dailyQuery: ''
  };

  /* ============================================================
     作品別の会話教材（既存）
     ============================================================ */
  function renderDrama() {
    UI.renderChips('drama-level-chips', ['すべて', '初級', '中級', '上級'], state.dramaLevel, function (l) {
      state.dramaLevel = l;
      renderDrama();
    });
    var all = DRAMA;
    var list = all.filter(function (d) { return state.dramaLevel === 'すべて' || d.level === state.dramaLevel; });
    el('drama-count').textContent = '全' + all.length + '教材中 ' + list.length + '教材を表示（タップで開く）';
    var box = el('drama-list');
    box.innerHTML = list.map(function (d) {
      var done = Progress.isConvDone(d.id);
      return '\n      <details class="card drama-fold" id="drama-card-' + esc(d.id) + '" data-drama-id="' + esc(d.id) + '"' + (state.dramaOpen && state.dramaOpen[d.id] ? ' open' : '') + '>\n' +
        '        <summary class="drama-summary">\n' +
        '          <span class="tag-row">\n' +
        '            <span class="tag kind-conv">会話教材</span>\n' +
        '            <span class="tag ' + (d.level === '初級' ? 'cat-kotoba' : d.level === '中級' ? 'cat-bunka' : 'cat-shakai') + '">' + esc(d.level) + '</span>\n' +
        '            <span class="tag">' + esc(d.genre) + '</span>\n' +
        (done ? '            <span class="tag done">授業済</span>\n' : '') +
        '            <span class="fold-caret" aria-hidden="true">▶</span>\n' +
        '          </span>\n' +
        '          <span class="reading-title beg-title">' + esc(d.title) + '</span>\n' +
        '          <span class="beg-sub">モチーフ：' + esc(d.work) + (d.year ? '（' + esc(d.year) + '）' : '') + '</span>\n' +
        '        </summary>\n' +
        '        <div class="fold-body drama-body-pad">\n' +
        '          ' + UI.dramaBodyHtml(d, { omitHead: true }) + '\n' +
        '          <div class="action-bar">\n' +
        '            <button type="button" class="btn ' + (done ? 'done-on' : '') + '" data-drama-done="' + esc(d.id) + '">' + (done ? '授業済（解除する）' : 'この会話教材を「授業済」にする') + '</button>\n' +
        '          </div>\n' +
        '        </div>\n' +
        '      </details>';
    }).join('');
    if (box.querySelectorAll) {
      box.querySelectorAll('details.drama-fold').forEach(function (det) {
        det.addEventListener('toggle', function () {
          if (!state.dramaOpen) state.dramaOpen = {};
          state.dramaOpen[det.dataset.dramaId] = det.open;
        });
      });
      box.querySelectorAll('[data-drama-done]').forEach(function (b) {
        b.addEventListener('click', function () {
          Progress.toggleConvDone(b.dataset.dramaDone);
          renderDrama();
        });
      });
    }
  }

  /* ============================================================
     🗣️ すぐ使える日常セリフ（daily）
     ============================================================ */
  function plainRuby(s) {
    return String(s == null ? '' : s).replace(/\{([^{}|]+)\|[^{}|]+\}/g, '$1');
  }
  function readRuby(s) {
    return String(s == null ? '' : s).replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$2');
  }
  function dailyCats() { return (DAILY && DAILY.categories) || []; }
  function dailyLevels() { return (DAILY && DAILY.levels) || []; }
  function dailyAllItems() {
    var out = [];
    dailyCats().forEach(function (c) {
      (c.items || []).forEach(function (it) { out.push({ cat: c, item: it }); });
    });
    return out;
  }
  function levelInfo(id) {
    var hit = dailyLevels().filter(function (l) { return l.id === id; })[0];
    return hit || { id: id, label: id, icon: '', chip: id };
  }
  function dailyLevelActiveChip() {
    if (state.dailyLevel === 'all') return 'すべて';
    return levelInfo(state.dailyLevel).chip;
  }
  function dailyCatActiveChip() {
    if (state.dailyCat === 'all') return 'すべて';
    var hit = dailyCats().filter(function (c) { return c.id === state.dailyCat; })[0];
    return hit ? hit.chip : 'すべて';
  }
  function dailyHay(c, it) {
    var lv = levelInfo(it.level);
    return [
      plainRuby(it.jp || ''), readRuby(it.jp || ''), it.ko || '',
      plainRuby(it.polite || ''), readRuby(it.polite || ''), it.politeKo || '',
      plainRuby(it.casualAlt || ''), readRuby(it.casualAlt || ''), it.casualAltKo || '',
      plainRuby(it.note || ''), readRuby(it.note || ''), it.noteKo || '',
      plainRuby(it.scene || ''), readRuby(it.scene || ''), it.sceneKo || '',
      c.name || '', c.tag || '', lv.label || ''
    ].join(' ').toLowerCase();
  }
  function dailyMatchItem(c, it, q) {
    if (!q) return true;
    return dailyHay(c, it).indexOf(q) !== -1;
  }
  function dailyPairHtml(it) {
    var politeMain = !!it.casualAlt;
    var casualJp = politeMain ? it.casualAlt : it.jp;
    var casualKo = politeMain ? (it.casualAltKo || it.ko) : it.ko;
    var politeJp = it.polite || it.jp;
    var politeKo = it.politeKo || it.ko;
    return '          <div class="drd-pair">\n' +
      '            <div class="drd-pair-box drd-pair-c">\n' +
      '              <span class="drd-pair-lbl">タメ口（友達・家族）</span>\n' +
      '              <span class="drd-pair-jp">' + rubyHtml(casualJp) + '</span>\n' +
      '              <span class="drd-pair-ko">' + esc(casualKo) + '</span>\n' +
      '            </div>\n' +
      '            <span class="drd-pair-arrow" aria-hidden="true">↔</span>\n' +
      '            <div class="drd-pair-box drd-pair-p">\n' +
      '              <span class="drd-pair-lbl">丁寧語（です・ます）</span>\n' +
      '              <span class="drd-pair-jp">' + rubyHtml(politeJp) + '</span>\n' +
      '              <span class="drd-pair-ko">' + esc(politeKo) + '</span>\n' +
      '            </div>\n' +
      '          </div>\n';
  }
  function dailyCardHtml(it) {
    var lv = levelInfo(it.level);
    var lvLabel = (lv.icon ? lv.icon + ' ' : '') + lv.label;
    var toneCls = it.tone === 'both' ? 'drd-tone-both' : 'drd-tone-casual';
    var toneLabel = it.tone === 'both' ? 'どちらでもOK' : 'タメ口のみ（友達・家族）';
    return '        <article class="drd-card drd-lv-' + esc(it.level) + '" data-drd-id="' + esc(it.id) + '" data-drd-level="' + esc(it.level) + '">\n' +
      '          <div class="drd-top">\n' +
      '            <span class="tag drd-lv-tag">' + esc(lvLabel) + '</span>\n' +
      '            <span class="tag drd-tone ' + toneCls + '">' + esc(toneLabel) + '</span>\n' +
      '          </div>\n' +
      '          <div class="drd-jp">' + rubyHtml(it.jp) + '</div>\n' +
      '          <div class="drd-ko">' + esc(it.ko) + '</div>\n' +
      dailyPairHtml(it) +
      '          <div class="drd-note">\n' +
      '            <span class="drd-note-lbl">💡 ニュアンス</span>\n' +
      '            <div class="drd-note-jp">' + rubyHtml(it.note) + '</div>\n' +
      '            <div class="drd-note-ko">' + esc(it.noteKo) + '</div>\n' +
      '          </div>\n' +
      '          <div class="drd-scene">\n' +
      '            <span class="drd-scene-tag">🎬 ドラマの1コマ</span>\n' +
      '            <div class="drd-scene-jp">' + rubyHtml(it.scene) + '</div>\n' +
      '            <div class="drd-scene-ko">' + esc(it.sceneKo) + '</div>\n' +
      '          </div>\n' +
      '        </article>\n';
  }
  function renderDaily() {
    var levels = dailyLevels();
    var cats = dailyCats();
    var levelChips = ['すべて'].concat(levels.map(function (l) { return l.chip; }));
    UI.renderChips('drama-daily-level-chips', levelChips, dailyLevelActiveChip(), function (chip) {
      if (chip === 'すべて') {
        state.dailyLevel = 'all';
      } else {
        var hit = levels.filter(function (l) { return l.chip === chip; })[0];
        state.dailyLevel = hit ? hit.id : 'all';
      }
      renderDaily();
    });
    var catChips = ['すべて'].concat(cats.map(function (c) { return c.chip; }));
    UI.renderChips('drama-daily-cat-chips', catChips, dailyCatActiveChip(), function (chip) {
      if (chip === 'すべて') {
        state.dailyCat = 'all';
      } else {
        var hit = cats.filter(function (c) { return c.chip === chip; })[0];
        state.dailyCat = hit ? hit.id : 'all';
      }
      renderDaily();
    });

    var q = state.dailyQuery.trim().toLowerCase();
    var allItems = dailyAllItems();
    var total = allItems.length;
    var visCats = [];
    var shown = 0;
    cats.forEach(function (c) {
      if (state.dailyCat !== 'all' && c.id !== state.dailyCat) return;
      var items = (c.items || []).filter(function (it) {
        if (state.dailyLevel !== 'all' && it.level !== state.dailyLevel) return false;
        return dailyMatchItem(c, it, q);
      });
      if (!items.length) return;
      visCats.push({ cat: c, items: items });
      shown += items.length;
    });

    el('drama-daily-count').textContent = shown + '表現を表示中（全' + total + '表現・' + cats.length + 'カテゴリ）';
    var lvCounts = { beginner: 0, intermediate: 0, advanced: 0 };
    allItems.forEach(function (x) { if (lvCounts[x.item.level] != null) lvCounts[x.item.level]++; });
    var lvParts = levels.map(function (l) { return l.chip + ' ' + (lvCounts[l.id] || 0); });
    el('drama-daily-level-count').textContent = lvParts.join('・');

    var box = el('drama-daily-list');
    if (!box) return;
    if (!DAILY || !cats.length) {
      box.innerHTML = '<div class="empty-note card">日常セリフのデータを読み込めませんでした。ページを再読み込みしてください。</div>';
      return;
    }
    if (!visCats.length) {
      box.innerHTML = '<div class="empty-note card">該当するセリフがありません。検索語やレベル・カテゴリのチップを変えてみてください。</div>';
      return;
    }
    box.innerHTML = visCats.map(function (v) {
      var c = v.cat;
      var countTxt = v.items.length + (v.items.length !== (c.items || []).length ? ' / ' + (c.items || []).length : '') + '表現';
      return '\n      <section class="drd-cat-section" data-drd-cat="' + esc(c.id) + '">\n' +
        '        <div class="drd-cat-head">\n' +
        '          <h2 class="drd-cat-title"><span class="drd-cat-ico" aria-hidden="true">' + esc(c.icon) + '</span>' + esc(c.name) + '<span class="drd-cat-count">' + esc(countTxt) + '</span></h2>\n' +
        '          <p class="drd-cat-sum">' + rubyHtml(c.summary) + '</p>\n' +
        '          <p class="drd-cat-sum-ko">' + esc(c.summaryKo) + '</p>\n' +
        '        </div>\n' +
        '        <div class="drd-grid">\n' +
        v.items.map(dailyCardHtml).join('') +
        '        </div>\n' +
        '      </section>';
    }).join('');
  }

  /* ============================================================
     タブ切替（daily / works）
     ============================================================ */
  function renderDramaPage() {
    var sub = state.dramaSub;
    ['daily', 'works'].forEach(function (s) {
      var b = el('drama-sub-' + s);
      if (!b) return;
      var on = s === sub;
      b.classList.toggle('active', on);
      if (b.setAttribute) b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var dv = el('drama-daily-view');
    var wv = el('drama-works-view');
    if (dv) dv.style.display = sub === 'daily' ? 'block' : 'none';
    if (wv) wv.style.display = sub === 'works' ? 'block' : 'none';
    if (sub === 'daily') renderDaily();
    else renderDrama();
  }
  function setDramaSub(sub) {
    state.dramaSub = (sub === 'works') ? 'works' : 'daily';
    if (window.scrollTo) window.scrollTo({ top: 0, behavior: 'smooth' });
    renderDramaPage();
  }
  function parseLevelParam(v) {
    if (v === 'beginner' || v === '初級') return 'beginner';
    if (v === 'intermediate' || v === '中級') return 'intermediate';
    if (v === 'advanced' || v === '上級') return 'advanced';
    return '';
  }

  async function init() {
    var DATA = await Site.Data.portal();
    DRAMA = DATA.drama || [];
    try { DAILY = await Site.loadJSON('data/drama-daily.json'); } catch (e) { DAILY = null; }

    el('drama-sub-daily').textContent = '🗣️ すぐ使える日常セリフ（' + (DAILY ? dailyAllItems().length : 54) + '）';
    el('drama-sub-works').textContent = '🎬 作品別の会話教材（' + DRAMA.length + '）';

    var params = new URLSearchParams(window.location.search);
    var sub = params.get('sub');
    state.dramaSub = (sub === 'works') ? 'works' : 'daily';
    var lv0 = parseLevelParam(params.get('level'));
    if (lv0) state.dailyLevel = lv0;
    var cat0 = params.get('cat');
    if (cat0 && dailyCats().some(function (c) { return c.id === cat0; })) state.dailyCat = cat0;
    var q0 = params.get('q');
    if (q0) {
      state.dailyQuery = q0;
      var s0 = el('drama-daily-search');
      if (s0) s0.value = q0;
    }

    UI.on('drama-sub-daily', 'click', function () { setDramaSub('daily'); });
    UI.on('drama-sub-works', 'click', function () { setDramaSub('works'); });
    UI.on('drama-daily-search', 'input', function (e) { state.dailyQuery = e.target.value; renderDaily(); });

    renderDramaPage();
  }

  function showError(err) {
    var host = document.querySelector('.app');
    if (!host) return;
    var div = document.createElement('div');
    div.className = 'empty-note card';
    div.style.marginTop = '12px';
    div.textContent = 'データの読み込みに失敗しました。ページを再読み込みしてください。（' + (err && err.message ? err.message : err) + '）';
    host.appendChild(div);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init().catch(showError); });
  else init().catch(showError);
})();
