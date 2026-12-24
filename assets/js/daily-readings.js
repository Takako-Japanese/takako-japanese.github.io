/* ============================================================
   日本語レッスン — 📖 毎朝の読み物アーカイブ（data/daily-readings.json）
   レベル別ハブ（levels/index.html）に表示
   ・年次タブ（すべて / YYYY年・データから自動生成）
   ・レベル切替（すべて / 中級 / 上級）
   ・月タグ（YYYY-MM）・配信日（YYYY-MM-DD）
   ・要約（日韓）・重要語彙8語（読み・意味・韓国語訳）・質問3問（日韓）・元記事リンク
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, Progress = Site.Progress;

  function el(id) { return document.getElementById(id); }

  var RAW = null, DR = [], DR_YEARS = [], DR_LEVELS = [];
  var DR_LEVEL_ORDER = ['中級', '上級'];
  var state = { drYear: 'all', drLevel: 'すべて', drQuery: '', activeId: null };

  function drLevelList() {
    var ls = [];
    DR_LEVEL_ORDER.forEach(function (lv) {
      if (DR.some(function (r) { return r.level === lv; })) ls.push(lv);
    });
    DR.forEach(function (r) { if (ls.indexOf(r.level) === -1) ls.push(r.level); });
    return ls;
  }
  function drYearList() {
    var ys = [];
    DR.forEach(function (r) { if (ys.indexOf(r.year) === -1) ys.push(r.year); });
    ys.sort();
    return ys.reverse(); // 新しい年を左に
  }
  function drMatchQuery(r, q) {
    if (!q) return true;
    var hay = [r.title, r.author, r.source, r.genre, r.level, r.summaryJa || '', r.summaryKo || '', r.date, r.month]
      .concat(r.questions || []).concat(r.questionsKo || [])
      .concat((r.vocab || []).map(function (v) { return v.word + ' ' + v.reading + ' ' + v.meaning + ' ' + v.ko; }))
      .join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
  }
  function drFiltered(opts) {
    opts = opts || {};
    var q = state.drQuery.trim().toLowerCase();
    return DR.filter(function (r) {
      if (!drMatchQuery(r, q)) return false;
      if (!opts.ignoreYear && state.drYear !== 'all' && r.year !== state.drYear) return false;
      if (!opts.ignoreLevel && state.drLevel !== 'すべて' && r.level !== state.drLevel) return false;
      return true;
    });
  }
  function drLevelClass(lv) { return lv === '上級' ? 'dr-lv-adv' : 'dr-lv-mid'; }

  /* ---- 年次タブ（自動生成） ---- */
  function renderYears() {
    var box = el('dr-year-row');
    if (!box) return;
    var years = DR_YEARS;
    if (state.drYear !== 'all' && years.indexOf(state.drYear) === -1) state.drYear = 'all';
    var inOther = drFiltered({ ignoreYear: true });
    var items = [{ key: 'all', label: 'すべて', n: inOther.length }].concat(years.map(function (y) {
      var n = inOther.filter(function (r) { return r.year === y; }).length;
      return { key: y, label: y + '年', n: n };
    }));
    box.innerHTML = '';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      var on = state.drYear === it.key;
      b.className = 'dn-year-tab' + (on ? ' active' : '');
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.appendChild(document.createTextNode(it.label));
      var n = document.createElement('span');
      n.className = 'dn-year-n';
      n.textContent = String(it.n);
      b.appendChild(n);
      b.addEventListener('click', function () {
        if (state.drYear === it.key) return;
        state.drYear = it.key;
        render();
      });
      box.appendChild(b);
    });
  }

  /* ---- レベル切替（すべて / 中級 / 上級） ---- */
  function renderLevels() {
    var box = el('dr-level-chips');
    if (!box) return;
    var inOther = drFiltered({ ignoreLevel: true });
    var items = ['すべて'].concat(DR_LEVELS);
    box.innerHTML = '';
    items.forEach(function (lv) {
      var n = (lv === 'すべて') ? inOther.length : inOther.filter(function (r) { return r.level === lv; }).length;
      if (n === 0 && lv !== 'すべて' && lv !== state.drLevel) return;
      var b = document.createElement('button');
      b.type = 'button';
      var on = state.drLevel === lv;
      b.className = 'chip dn-gchip' + (on ? ' active' : '');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var t = document.createElement('span');
      t.className = 'dn-gchip-label';
      t.textContent = lv;
      b.appendChild(t);
      var c = document.createElement('span');
      c.className = 'dn-gchip-n';
      c.textContent = String(n);
      b.appendChild(c);
      b.addEventListener('click', function () {
        if (state.drLevel === lv) return;
        state.drLevel = lv;
        render();
      });
      box.appendChild(b);
    });
  }

  /* ---- 一覧カード ---- */
  function drCardEl(r) {
    var card = document.createElement('article');
    card.className = 'card dn-card dr-card';
    card.setAttribute('data-level', r.level);
    card.innerHTML =
      '<div class="tag-row dn-tags">' +
        '<span class="tag dr-lv ' + drLevelClass(r.level) + '">' + esc(r.level) + '</span>' +
        '<span class="tag dr-genre">' + esc(r.genre) + '</span>' +
        '<span class="dn-date-badge" title="配信日">' + esc(r.date) + '</span>' +
        '<span class="dn-month-badge" title="月タグ">' + esc(r.month) + '</span>' +
      '</div>' +
      '<h3 class="reading-title dn-title" lang="ja">' + esc(r.title) + '</h3>' +
      '<p class="dn-meta">著者：' + esc(r.author) + ' ／ 出典：' + esc(r.source) + ' ／ 公開日：' + esc(r.publishedAt) + ' ／ ' + r.chars.toLocaleString() + '字</p>' +
      (r.summaryJa ? '<p class="dn-sum-ja" lang="ja">' + esc(r.summaryJa) + '</p>' : '') +
      (r.summaryKo ? '<p class="dn-sum-ko" lang="ko">' + esc(r.summaryKo) + '</p>' : '') +
      '<div class="dr-foot">' +
        '<button type="button" class="dn-link dr-open">詳細・語彙・質問を見る</button>' +
        '<a class="dn-link" href="' + esc(r.url) + '" target="_blank" rel="noopener">元の記事を読む</a>' +
      '</div>';
    card.querySelector('.dr-open').addEventListener('click', function () {
      state.activeId = r.id;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      render();
    });
    return card;
  }

  /* ---- 詳細（要約・語彙・質問） ---- */
  function drDetailHtml(r) {
    var done = Progress.isDone(r.id);
    return '\n      <div class="reader-head">\n' +
      '        <button id="dr-back-to-list" class="btn" type="button">← 一覧へ</button>\n' +
      '      </div>\n' +
      '      <article class="card">\n' +
      '        <div class="tag-row" style="margin-bottom:10px;">\n' +
      '          <span class="tag dr-lv ' + drLevelClass(r.level) + '">' + esc(r.levelFull) + '</span>\n' +
      '          <span class="tag dr-genre">' + esc(r.genre) + '</span>\n' +
      '          <span class="dn-date-badge" title="配信日">' + esc(r.date) + '</span>\n' +
      '          <span class="dn-month-badge" title="月タグ">' + esc(r.month) + '</span>\n' +
      '          <span class="tag">' + r.chars.toLocaleString() + '字</span>\n' +
      '        </div>\n' +
      '        <h2 class="dr-detail-title" lang="ja">' + esc(r.title) + '</h2>\n' +
      '        <p class="dn-meta">著者：' + esc(r.author) + ' ／ 出典：' + esc(r.source) + ' ／ 公開日：' + esc(r.publishedAt) + ' ／ ' + r.chars.toLocaleString() + '字</p>\n' +
      '        <a class="news-url" href="' + esc(r.url) + '" target="_blank" rel="noopener">元記事URL：' + esc(r.url) + ' ↗</a>\n' +
      '        <h3 class="section-h">要約</h3>\n' +
      '        <p class="dr-summary-ja" lang="ja">' + esc(r.summaryJa) + '</p>\n' +
      (r.summaryKo ? '        <h3 class="section-h">要約（韓国語）</h3>\n' +
      '        <p class="dr-summary-ko" lang="ko">' + esc(r.summaryKo) + '</p>\n' : '') +
      '        <p class="news-caution">※著作権に配慮し、記事本文の丸写し・転載はしていません。ここでは自分の言葉でまとめた要点・要約と語彙のみを紹介しています。全文は元の記事でご確認ください。</p>\n' +
      '        <h3 class="section-h">重要語彙（' + (r.vocab || []).length + '語・読みと韓国語訳つき）</h3>\n' +
      '        <div class="vocab-grid" id="dr-detail-vocab"></div>\n' +
      '        <h3 class="section-h">会話・ディスカッション質問（' + (r.questions || []).length + '問）</h3>\n' +
      '        <ol class="q-list">' + (r.questions || []).map(function (q, i) {
        return '<li>' + esc(q) +
          (r.questionsKo && r.questionsKo[i] ? '<div class="news-ko-q" lang="ko">' + esc(r.questionsKo[i]) + '</div>' : '') +
          '</li>';
      }).join('') + '</ol>\n' +
      '        <div class="action-bar">\n' +
      '          <button id="dr-done-btn" class="btn ' + (done ? 'done-on' : 'primary') + '" type="button">' + (done ? '授業済（解除する）' : 'この読み物を「授業済」にする') + '</button>\n' +
      '          <a class="btn" href="' + esc(r.url) + '" target="_blank" rel="noopener">元の記事を読む</a>\n' +
      '        </div>\n' +
      '      </article>\n    ';
  }

  /* ---- メイン描画 ---- */
  function render() {
    var listView = el('dr-list-view');
    var detailView = el('dr-detail-view');
    if (!listView || !detailView) return;

    if (state.activeId) {
      var r = DR.find(function (x) { return x.id === state.activeId; });
      if (r) {
        listView.style.display = 'none';
        detailView.style.display = 'block';
        detailView.innerHTML = drDetailHtml(r);
        UI.bindReadingDetail(detailView, {
          backId: 'dr-back-to-list',
          doneId: 'dr-done-btn',
          vocabId: 'dr-detail-vocab',
          vocab: r.vocab || [],
          onBack: function () {
            state.activeId = null;
            window.scrollTo({ top: 0, behavior: 'smooth' });
            render();
          },
          onToggleDone: function () {
            Progress.toggleDone(r.id);
            render();
          }
        });
        return;
      }
      state.activeId = null;
    }

    listView.style.display = 'block';
    detailView.style.display = 'none';
    detailView.innerHTML = '';

    renderYears();
    renderLevels();

    var filtered = drFiltered();
    el('dr-count').textContent = '全' + DR.length + '本中 ' + filtered.length + '本を表示';
    var latest = DR.length ? DR[0].date : '';
    el('dr-latest').textContent = latest
      ? '最新配信日 ' + latest + '（月タグ ' + latest.slice(0, 7) + '）'
      : '';

    var box = el('dr-list');
    if (!filtered.length) {
      box.innerHTML = '<div class="empty-note card">条件に合う毎朝の読み物が見つかりませんでした。年とレベルを「すべて」に戻すか、別のキーワードで探してみてください。</div>';
      return;
    }
    var dates = [], groups = {};
    filtered.forEach(function (x) {
      if (!groups[x.date]) { groups[x.date] = []; dates.push(x.date); }
      groups[x.date].push(x);
    });
    dates.sort().reverse();
    box.innerHTML = '';
    dates.forEach(function (d) {
      var sec = document.createElement('section');
      sec.className = 'dn-day-group dr-day-group';
      var head = document.createElement('h3');
      head.className = 'dn-day-head';
      head.innerHTML =
        '<span class="dn-day-label">配信日</span>' +
        '<span class="dn-day-date">' + esc(d) + '</span>' +
        '<span class="tag dn-month-tag" title="月タグ">' + esc(d.slice(0, 7)) + '</span>' +
        '<span class="dn-day-n">' + groups[d].length + '本</span>';
      sec.appendChild(head);
      var grid = document.createElement('div');
      grid.className = 'reading-list dn-cards';
      groups[d].forEach(function (x) { grid.appendChild(drCardEl(x)); });
      sec.appendChild(grid);
      box.appendChild(sec);
    });
  }

  /* ---- データ ---- */
  function normalize(raw) {
    var list = (raw && raw.readings) ? raw.readings : [];
    return list.map(function (r, i) {
      var date = String(r.date || '');
      return {
        id: String(r.id || ('dr-' + (date || 'x') + '-' + (i + 1))),
        date: date,
        year: String(r.year || (date ? date.slice(0, 4) : '')),
        month: String(r.month || (date ? date.slice(0, 7) : '')),
        level: String(r.level || ''),
        levelFull: String(r.levelFull || r.level || ''),
        genre: String(r.genre || ''),
        title: String(r.title || ''),
        author: String(r.author || ''),
        source: String(r.source || ''),
        publishedAt: String(r.publishedAt || ''),
        chars: Number(r.chars) || 0,
        url: String(r.url || ''),
        summaryJa: String(r.summaryJa || ''),
        summaryKo: String(r.summaryKo || ''),
        vocab: (r.vocab || []).map(function (v, vi) {
          return {
            id: String(v.id || ('dr-v-' + (r.id || i) + '-' + vi)),
            word: String(v.word || ''),
            reading: String(v.reading || ''),
            meaning: String(v.meaning || ''),
            ko: String(v.ko || '')
          };
        }),
        questions: r.questions || [],
        questionsKo: r.questionsKo || []
      };
    }).sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      if (a.level !== b.level) return a.level === '中級' ? -1 : 1;
      return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
    });
  }

  async function init() {
    if (!el('dr-list')) return; // このページにアーカイブが無ければ何もしない
    try { RAW = await Site.loadJSON('data/daily-readings.json'); } catch (e) { RAW = null; }
    DR = normalize(RAW);
    DR_YEARS = drYearList();
    DR_LEVELS = drLevelList();

    UI.on('dr-search', 'input', function (e) { state.drQuery = e.target.value; render(); });
    render();
  }

  function showError(err) {
    var box = el('dr-list');
    if (!box) return;
    box.innerHTML = '<div class="empty-note card">読み物アーカイブのデータを読み込めませんでした。ページを再読み込みしてください。（' + esc(err && err.message ? err.message : err) + '）</div>';
  }

  /* 共通の「← 前のページへ戻る」：詳細を開いていれば、先に一覧へ閉じる */
  document.addEventListener('site:back', function (e) {
    var box = el('dr-detail-view');
    if (state.activeId && box && box.style.display !== 'none') {
      e.preventDefault();
      state.activeId = null;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      render();
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init().catch(showError); });
  else init().catch(showError);
})();
