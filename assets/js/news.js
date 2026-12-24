/* ============================================================
   日本語レッスン — ニュース記事ページ
   ・📰 毎朝のニュース（data/daily-news.json・7ジャンル×3本を毎日追記）
     年次タブ・ジャンルチップ・配信日/月タグ・日韓要約・元記事リンク
   ・📖 授業用ピック記事（portal-data.json の news01〜）
     本文転載なし：要点・要約・語彙・質問・元記事リンク
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, Progress = Site.Progress;
  var el = UI.el;

  var DATA = null, NEWS = [], NEWS_GENRES = [];
  var DAILY = null, DN = [], DN_GENRES = [], DN_YEARS = [];
  var DN_GENRE_ORDER = ['AI', 'ヘルス', 'ダイエット', 'ビジネス', '科学', '教育', '面白ニュース'];
  var state = {
    newsSub: 'daily',
    newsGenre: 'すべて', newsQuery: '', activeNewsId: null,
    dnYear: 'all', dnGenre: 'すべて', dnQuery: ''
  };

  /* ============================================================
     📰 毎朝のニュース（data/daily-news.json）
     ============================================================ */
  function dnGenreClass(g) {
    if (g === 'AI') return 'dn-g-ai';
    if (g === 'ヘルス') return 'dn-g-health';
    if (g === 'ダイエット') return 'dn-g-diet';
    if (g === 'ビジネス') return 'dn-g-biz';
    if (g === '科学') return 'dn-g-science';
    if (g === '教育') return 'dn-g-edu';
    if (g === '面白ニュース') return 'dn-g-fun';
    return 'dn-g-other';
  }
  function dnYearList() {
    var ys = [];
    DN.forEach(function (a) { if (ys.indexOf(a.year) === -1) ys.push(a.year); });
    ys.sort();
    return ys.reverse(); // 新しい年を左に
  }
  function dnGenreList() {
    var gs = [];
    DN_GENRE_ORDER.forEach(function (g) {
      if (DN.some(function (a) { return a.genre === g; })) gs.push(g);
    });
    DN.forEach(function (a) { if (gs.indexOf(a.genre) === -1) gs.push(a.genre); });
    return gs;
  }
  function dnMatchQuery(a, q) {
    if (!q) return true;
    var hay = [a.title, a.source, a.genre, a.summaryJa || '', a.summaryKo || '', a.date, a.publishedAt || '', a.month]
      .join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
  }
  function dnFiltered(opts) {
    opts = opts || {};
    var q = state.dnQuery.trim().toLowerCase();
    return DN.filter(function (a) {
      if (!dnMatchQuery(a, q)) return false;
      if (!opts.ignoreYear && state.dnYear !== 'all' && a.year !== state.dnYear) return false;
      if (!opts.ignoreGenre && state.dnGenre !== 'すべて' && a.genre !== state.dnGenre) return false;
      return true;
    });
  }
  function renderDailyYears() {
    var box = el('dn-year-row');
    if (!box) return;
    var years = dnYearList();
    if (state.dnYear !== 'all' && years.indexOf(state.dnYear) === -1) state.dnYear = 'all';
    var inOther = dnFiltered({ ignoreYear: true });
    var items = [{ key: 'all', label: 'すべて', n: inOther.length }].concat(years.map(function (y) {
      var n = inOther.filter(function (a) { return a.year === y; }).length;
      return { key: y, label: y + '年', n: n };
    }));
    box.innerHTML = '';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      var on = state.dnYear === it.key;
      b.className = 'dn-year-tab' + (on ? ' active' : '');
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.appendChild(document.createTextNode(it.label));
      var n = document.createElement('span');
      n.className = 'dn-year-n';
      n.textContent = String(it.n);
      b.appendChild(n);
      b.addEventListener('click', function () {
        if (state.dnYear === it.key) return;
        state.dnYear = it.key;
        renderDaily();
      });
      box.appendChild(b);
    });
  }
  function renderDailyGenres() {
    var box = el('dn-genre-chips');
    if (!box) return;
    var inOther = dnFiltered({ ignoreGenre: true });
    var items = ['すべて'].concat(DN_GENRES);
    box.innerHTML = '';
    items.forEach(function (g) {
      var n = (g === 'すべて') ? inOther.length : inOther.filter(function (a) { return a.genre === g; }).length;
      if (n === 0 && g !== 'すべて' && g !== state.dnGenre) return;
      var b = document.createElement('button');
      b.type = 'button';
      var on = state.dnGenre === g;
      b.className = 'chip dn-gchip' + (on ? ' active' : '');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var t = document.createElement('span');
      t.className = 'dn-gchip-label';
      t.textContent = g;
      b.appendChild(t);
      var c = document.createElement('span');
      c.className = 'dn-gchip-n';
      c.textContent = String(n);
      b.appendChild(c);
      b.addEventListener('click', function () {
        state.dnGenre = g;
        renderDaily();
      });
      box.appendChild(b);
    });
  }
  function dailyCardEl(a) {
    var card = document.createElement('article');
    card.className = 'card dn-card';
    card.setAttribute('data-genre', a.genre);
    card.innerHTML =
      '<div class="tag-row dn-tags">' +
        '<span class="tag dn-genre ' + dnGenreClass(a.genre) + '">' + esc(a.genre) + '</span>' +
        '<span class="dn-date-badge" title="配信日">' + esc(a.date) + '</span>' +
        '<span class="dn-month-badge" title="月タグ">' + esc(a.month) + '</span>' +
      '</div>' +
      '<h3 class="reading-title dn-title" lang="ja">' + esc(a.title) + '</h3>' +
      '<p class="dn-meta">出典：' + esc(a.source) + ' ／ 公開日：' + esc(a.publishedAt || '不明') + '</p>' +
      (a.summaryJa ? '<p class="dn-sum-ja" lang="ja">' + esc(a.summaryJa) + '</p>' : '') +
      (a.summaryKo ? '<p class="dn-sum-ko" lang="ko">' + esc(a.summaryKo) + '</p>' : '') +
      '<div class="dn-foot"><a class="dn-link" href="' + esc(a.url) + '" target="_blank" rel="noopener">元の記事を読む</a></div>';
    return card;
  }
  function renderDaily() {
    if (!el('dn-list')) return;
    renderDailyYears();
    renderDailyGenres();

    var filtered = dnFiltered();
    el('dn-count').textContent = '全' + DN.length + '本中 ' + filtered.length + '本を表示';
    var latest = DN.length ? DN[0].date : '';
    el('dn-latest').textContent = latest
      ? '最新配信日 ' + latest + '（月タグ ' + latest.slice(0, 7) + '）'
      : '';

    var box = el('dn-list');
    if (!filtered.length) {
      box.innerHTML = '<div class="empty-note card">条件に合う毎朝のニュースが見つかりませんでした。年とジャンルを「すべて」に戻すか、別のキーワードで探してみてください。</div>';
      return;
    }
    var dates = [], groups = {};
    filtered.forEach(function (a) {
      if (!groups[a.date]) { groups[a.date] = []; dates.push(a.date); }
      groups[a.date].push(a);
    });
    dates.sort().reverse();
    box.innerHTML = '';
    dates.forEach(function (d) {
      var sec = document.createElement('section');
      sec.className = 'dn-day-group';
      var head = document.createElement('h2');
      head.className = 'dn-day-head';
      head.innerHTML =
        '<span class="dn-day-label">配信日</span>' +
        '<span class="dn-day-date">' + esc(d) + '</span>' +
        '<span class="tag dn-month-tag" title="月タグ">' + esc(d.slice(0, 7)) + '</span>' +
        '<span class="dn-day-n">' + groups[d].length + '本</span>';
      sec.appendChild(head);
      var grid = document.createElement('div');
      grid.className = 'reading-list dn-cards';
      groups[d].forEach(function (a) { grid.appendChild(dailyCardEl(a)); });
      sec.appendChild(grid);
      box.appendChild(sec);
    });
  }

  /* ============================================================
     📖 授業用ピック記事（既存）
     ============================================================ */
  function renderNews() {
    var listView = el('news-list-view');
    var detailView = el('news-detail-view');
    if (state.activeNewsId) {
      listView.style.display = 'none';
      detailView.style.display = 'block';
      renderNewsDetail(state.activeNewsId);
      return;
    }
    listView.style.display = 'block';
    detailView.style.display = 'none';

    UI.renderChips('news-genre-chips', NEWS_GENRES, state.newsGenre, function (g) { state.newsGenre = g; renderNews(); });

    var all = NEWS;
    var q = state.newsQuery.trim().toLowerCase();
    var filtered = all.filter(function (n) {
      if (state.newsGenre !== 'すべて' && n.category !== state.newsGenre) return false;
      if (q) {
        var hay = [n.title, n.titleKo || '', n.author, n.media, n.category, n.summary, n.summaryKo || '']
          .concat(n.points || []).concat(n.questionsKo || [])
          .concat((n.vocab || []).map(function (v) { return v.word + ' ' + v.reading + ' ' + v.ko + ' ' + v.meaning; }))
          .join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var doneTotal = all.filter(function (n) { return Progress.isDone(n.id); }).length;
    el('news-count').textContent = '全' + all.length + '本中 ' + filtered.length + '本を表示';
    el('news-done-count').textContent = '授業済 ' + doneTotal + ' / ' + all.length;

    var grid = el('news-list');
    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-note card">条件に合うニュース記事が見つかりませんでした。</div>';
      return;
    }
    grid.innerHTML = '';
    filtered.forEach(function (n) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card reading-row';
      btn.innerHTML =
        '<div class="tag-row">' +
          '<span class="tag ' + Site.newsCatClass(n.category) + '">' + esc(n.category) + '</span>' +
          '<span class="tag">' + esc(n.level) + '</span>' +
          '<span class="tag news-media">' + esc(n.media) + '</span>' +
          (Progress.isDone(n.id) ? '<span class="tag done">授業済</span>' : '') +
        '</div>' +
        '<div class="reading-title">' + esc(n.title) + '</div>' +
        (n.titleKo ? '<div class="news-ko-title" lang="ko">' + esc(n.titleKo) + '</div>' : '') +
        '<div class="reading-meta">著者：' + esc(n.author) + ' ／ 公開日：' + esc(Site.fmtNewsDate(n.date)) + ' ／ 重要語彙' + (n.vocab || []).length + '語・質問' + (n.questions || []).length + '問</div>';
      btn.addEventListener('click', function () {
        state.activeNewsId = n.id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderNews();
      });
      grid.appendChild(btn);
    });
  }

  function renderNewsDetail(id) {
    var n = NEWS.find(function (x) { return x.id === id; });
    if (!n) return;
    var done = Progress.isDone(n.id);
    var box = el('news-detail-view');
    box.innerHTML =
      UI.readingHeadHtml('news-back-to-list', '← 一覧へ') +
      '      <article class="card">\n' +
      '        <div class="tag-row" style="margin-bottom:10px;">\n' +
      '          <span class="tag ' + Site.newsCatClass(n.category) + '">' + esc(n.category) + '</span>\n' +
      '          <span class="tag">' + esc(n.level) + '</span>\n' +
      '          <span class="tag news-media">' + esc(n.media) + '</span>\n' +
      (done ? '          <span class="tag done">授業済</span>\n' : '') +
      '        </div>\n' +
      '        <h2 style="margin:0 0 8px;font-size:20px;line-height:1.45;">' + esc(n.title) + '</h2>\n' +
      (n.titleKo ? '        <p class="news-ko-title" lang="ko">' + esc(n.titleKo) + '</p>\n' : '') +
      '        <p class="news-meta">著者：' + esc(n.author) + ' ／ 媒体：' + esc(n.media) + ' ／ 公開日：' + esc(Site.fmtNewsDate(n.date)) + '</p>\n' +
      '        <a class="news-url" href="' + esc(n.url) + '" target="_blank" rel="noopener">元記事URL：' + esc(n.url) + ' ↗</a>\n' +
      '        <div id="news-reader-body" class="reader-body size-' + UI.state.fontSize + '">\n' +
      '          <h3 class="section-h" style="margin-top:0;">この記事の要点</h3>\n' +
      '          <ol class="news-points">' + (n.points || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>\n' +
      '          <h3 class="section-h">要約</h3>\n' +
      '          <p>' + esc(n.summary) + '</p>\n' +
      (n.summaryKo ? '          <h3 class="section-h">要約（韓国語）</h3>\n' +
      '          <p class="news-ko" lang="ko">' + esc(n.summaryKo) + '</p>\n' : '') +
      '        </div>\n' +
      '        <p class="news-caution">※著作権に配慮し、記事本文の丸写し・転載はしていません。ここでは自分の言葉でまとめた要点・要約と語彙のみを紹介しています。全文は元の記事でご確認ください。</p>\n' +
      '        <h3 class="section-h">重要語彙（' + (n.vocab || []).length + '語・読みと韓国語訳つき）</h3>\n' +
      '        <div class="vocab-grid" id="news-detail-vocab"></div>\n' +
      '        <h3 class="section-h">授業ディスカッション質問（' + (n.questions || []).length + '問）</h3>\n' +
      '        <ol class="q-list">' + (n.questions || []).map(function (q, i) {
        return '<li>' + esc(q) +
          (n.questionsKo && n.questionsKo[i] ? '<div class="news-ko-q" lang="ko">' + esc(n.questionsKo[i]) + '</div>' : '') +
          '</li>';
      }).join('') + '</ol>\n' +
      '        <div class="action-bar">\n' +
      '          <button id="news-done-btn" class="btn ' + (done ? 'done-on' : 'primary') + '" type="button">' + (done ? '授業済（解除する）' : 'この記事を「授業済」にする') + '</button>\n' +
      '          <a class="btn" href="' + esc(n.url) + '" target="_blank" rel="noopener">元の記事を読む</a>\n' +
      '        </div>\n' +
      '      </article>\n    ';
    UI.bindReadingDetail(box, {
      backId: 'news-back-to-list',
      doneId: 'news-done-btn',
      vocabId: 'news-detail-vocab',
      vocab: n.vocab || [],
      onBack: function () {
        state.activeNewsId = null;
        renderNews();
      },
      onToggleDone: function () {
        Progress.toggleDone(n.id);
        renderNewsDetail(n.id);
      }
    });
  }

  /* ============================================================
     サブタブ切替（daily / picks）
     ============================================================ */
  function renderNewsPage() {
    var sub = state.newsSub;
    ['daily', 'picks'].forEach(function (s) {
      var b = el('news-sub-' + s);
      if (!b) return;
      var on = s === sub;
      b.classList.toggle('active', on);
      if (b.setAttribute) b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var dv = el('news-daily-view');
    var pv = el('news-picks-view');
    if (dv) dv.style.display = sub === 'daily' ? 'block' : 'none';
    if (pv) pv.style.display = sub === 'picks' ? 'block' : 'none';
    if (sub === 'daily') renderDaily();
    else renderNews();
  }
  function setNewsSub(sub) {
    state.newsSub = (sub === 'picks') ? 'picks' : 'daily';
    if (window.scrollTo) window.scrollTo({ top: 0, behavior: 'smooth' });
    renderNewsPage();
  }

  function normalizeDaily(raw) {
    var list = (raw && raw.articles) ? raw.articles : [];
    var baseDate = (raw && raw.date) ? String(raw.date) : '';
    return list.map(function (a, i) {
      var date = String(a.date || baseDate || '');
      return {
        id: a.id || ('dn-' + (date || 'x') + '-' + (i + 1)),
        date: date,
        year: String(a.year || (date ? date.slice(0, 4) : '')),
        month: String(a.month || (date ? date.slice(0, 7) : '')),
        genre: String(a.genre || ''),
        title: String(a.title || ''),
        source: String(a.source || ''),
        publishedAt: String(a.publishedAt || ''),
        url: String(a.url || ''),
        summaryJa: String(a.summaryJa || ''),
        summaryKo: String(a.summaryKo || '')
      };
    }).sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return 0;
    });
  }

  async function init() {
    DATA = await Site.Data.portal();
    NEWS = DATA.news || [];
    NEWS_GENRES = ['すべて', 'ヘルス・暮らし', '学び・キャリア', 'AI・科学', '文化・トレンド']
      .concat(NEWS.map(function (n) { return n.category; }))
      .filter(function (g, i, a) { return a.indexOf(g) === i; });

    try { DAILY = await Site.loadJSON('data/daily-news.json'); } catch (e) { DAILY = null; }
    DN = normalizeDaily(DAILY);
    DN_YEARS = dnYearList();
    DN_GENRES = dnGenreList();

    el('news-sub-daily').textContent = '📰 毎朝のニュース（' + DN.length + '）';
    el('news-sub-picks').textContent = '📖 授業用ピック記事（' + NEWS.length + '）';

    var params = new URLSearchParams(window.location.search);
    var sub = params.get('sub');
    state.newsSub = (sub === 'picks') ? 'picks' : 'daily';

    UI.on('news-search', 'input', function (e) { state.newsQuery = e.target.value; renderNews(); });
    UI.on('dn-search', 'input', function (e) { state.dnQuery = e.target.value; renderDaily(); });
    UI.on('news-sub-daily', 'click', function () { setNewsSub('daily'); });
    UI.on('news-sub-picks', 'click', function () { setNewsSub('picks'); });

    renderNewsPage();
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

  /* 共通の「← 前のページへ戻る」：ピック記事の詳細を開いていれば、先に一覧へ閉じる */
  document.addEventListener('site:back', function (e) {
    var box = el('news-detail-view');
    if (state.newsSub === 'picks' && state.activeNewsId && box && box.style.display !== 'none') {
      e.preventDefault();
      state.activeNewsId = null;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderNews();
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init().catch(showError); });
  else init().catch(showError);
})();
