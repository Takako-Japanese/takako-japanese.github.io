/* ============================================================
   日本語レッスン — ニュース記事ページ
   ニュース・コラムを教材化（本文転載なし：要点・要約・語彙・質問・元記事リンク）
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, Progress = Site.Progress;
  var el = UI.el;

  var DATA = null, NEWS = [], NEWS_GENRES = [];
  var state = { newsGenre: 'すべて', newsQuery: '', activeNewsId: null };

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

  async function init() {
    DATA = await Site.Data.portal();
    NEWS = DATA.news || [];
    NEWS_GENRES = ['すべて', 'ヘルス・暮らし', '学び・キャリア', 'AI・科学', '文化・トレンド']
      .concat(NEWS.map(function (n) { return n.category; }))
      .filter(function (g, i, a) { return a.indexOf(g) === i; });
    UI.on('news-search', 'input', function (e) { state.newsQuery = e.target.value; renderNews(); });
    renderNews();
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

  /* 共通の「← 前のページへ戻る」：ニュース記事の詳細を開いていれば、先に一覧へ閉じる */
  document.addEventListener('site:back', function (e) {
    var box = el('news-detail-view');
    if (state.activeNewsId && box && box.style.display !== 'none') {
      e.preventDefault();
      state.activeNewsId = null;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderNews();
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init().catch(showError); });
  else init().catch(showError);
})();
