/* ============================================================
   日本語レッスン — 中級・上級ページ
   文法・表現／会話（文化トーク・会話教材・ディスカッショントピック）／読み物
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, Progress = Site.Progress;
  var el = UI.el;

  var DATA = null, GRAMMAR = [], MID_LESSONS = [], DRAMA = [], READINGS = [];
  var GRAMMAR_MID = [], GRAMMAR_ADV = [], MID_EXPR = [], MID_CULTURE = [], DRAMA_MID = [], DRAMA_ADV = [];
  var READINGS_MID = [], READINGS_ADV = [], ADV_TOPICS = [];

  var state = {
    level: '中級',            // '中級' or '上級'
    sub: 'grammar',           // 'grammar' | 'conversation' | 'readings'
    genre: 'すべて',
    query: '',
    midGrammarQuery: '',
    activeReadingId: null,
    activeMidId: null,
    activeConvId: null,
    activeGrammarId: null,
    activeTopicId: null
  };

  function gradeOf(g) { return g.grade || (String(g.level || '').indexOf('N1') !== -1 ? '上級' : '中級'); }
  function midKindClass(k) { return k === '会話・表現' ? 'kind-kaiwa' : 'kind-bunka'; }
  function midKindLabel(k) { return k === '会話・表現' ? '表現・文法' : '文化トーク'; }
  function patternHead(title) { return String(title || '').split('（')[0]; }
  function patternPair(jp, ko) { return UI.patternPairHtml(esc(jp), ko); }

  /* ---- ヘッダーの紹介カード ---- */
  function renderLevelIntro(level) {
    var box = el('level-intro');
    if (!box) return;
    if (level === '中級') {
      box.className = 'card level-intro intro-card';
      box.innerHTML =
        '<div class="intro-line">\n' +
        '          <span class="intro-ico" aria-hidden="true">🌿</span>\n' +
        '          <div class="intro-text">\n' +
        '            <h1>中級 — 文法と会話、読み物をわけて開く</h1>\n' +
        '            <p class="intro-lead">下の切替バーで「文法・表現（' + (MID_EXPR.length + GRAMMAR_MID.length) + '）」「会話（' + (MID_CULTURE.length + DRAMA_MID.length) + '）」「読み物（' + READINGS_MID.length + '編）」を切り替えられます。</p>\n' +
        '          </div>\n' +
        '        </div>\n' +
        '        <details class="mini-tip">\n' +
        '          <summary>使い方のヒント</summary>\n' +
        '          <div class="mini-tip-body">文法・表現は、会話で使える表現' + MID_EXPR.length + '項目（〜に限る・〜どころか など）と文法ノート' + GRAMMAR_MID.length + '項目。会話は文化トーク' + MID_CULTURE.length + '本と会話教材' + DRAMA_MID.length + '本です。学習の進み具合（授業済）は、この端末のブラウザに保存されます。</div>\n' +
        '        </details>';
    } else {
      box.className = 'card level-intro intro-card';
      box.innerHTML =
        '<div class="intro-line">\n' +
        '          <span class="intro-ico" aria-hidden="true">🎓</span>\n' +
        '          <div class="intro-text">\n' +
        '            <h1>上級 — 文法と会話、読み物をわけて開く</h1>\n' +
        '            <p class="intro-lead">下の切替バーで「文法（' + GRAMMAR_ADV.length + '）」「会話（' + (DRAMA_ADV.length + ADV_TOPICS.length) + '）」「読み物（' + READINGS_ADV.length + '編）」を切り替えられます。</p>\n' +
        '          </div>\n' +
        '        </div>\n' +
        '        <details class="mini-tip">\n' +
        '          <summary>使い方のヒント</summary>\n' +
        '          <div class="mini-tip-body">文法はN1重要文法（〜を余儀なくされる・〜てやまない など）、会話は会話教材' + DRAMA_ADV.length + '本＋ディスカッショントピック' + ADV_TOPICS.length + '本、読み物は上級' + READINGS_ADV.length + '編です。学習の進み具合（授業済）は、この端末のブラウザに保存されます。</div>\n' +
        '        </details>';
    }
  }

  /* ---- 中級：文法・表現 ---- */
  function renderMidGrammar() {
    var q = state.midGrammarQuery.trim().toLowerCase();
    var expr = MID_EXPR.filter(function (l) {
      if (!q) return true;
      var hay = [l.title, l.titleKo, l.patternKo, l.kind].concat(l.focus)
        .concat(l.vocab.map(function (v) { return [v[0], v[1]]; }).reduce(function (a, b) { return a.concat(b); }, []))
        .concat(l.point || []).concat(l.practice || []).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    var notes = GRAMMAR_MID.filter(function (g) {
      if (!q) return true;
      var hay = [g.pattern, g.patternKo, g.form, g.meaning, g.ko, g.category, g.level]
        .concat((g.examples || []).reduce(function (a, e) { return a.concat(e); }, [])).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    var total = MID_EXPR.length + GRAMMAR_MID.length;
    el('mid-grammar-count').textContent = '全' + total + '項目（表現 ' + MID_EXPR.length + '・文法ノート ' + GRAMMAR_MID.length + '）中 ' + (expr.length + notes.length) + '項目を表示';
    el('mid-grammar-done-count').textContent = '表現の授業済 ' + MID_EXPR.filter(function (l) { return Progress.isMidDone(l.id); }).length + ' / ' + MID_EXPR.length;
    el('mid-expr-count').textContent = '（' + MID_EXPR.length + '項目）';
    el('mid-note-count').textContent = '（' + GRAMMAR_MID.length + '項目）';

    var exprBox = el('mid-expr-list');
    if (!expr.length) {
      exprBox.innerHTML = '<div class="empty-note card">条件に合う表現が見つかりませんでした。</div>';
    } else {
      exprBox.innerHTML = '';
      expr.forEach(function (l) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'card reading-row beg-row';
        btn.innerHTML =
          '<div class="tag-row">' +
            '<span class="tag kind-kaiwa">' + esc(midKindLabel(l.kind)) + '</span>' +
            '<span class="tag">中級</span>' +
            (Progress.isMidDone(l.id) ? '<span class="tag done">授業済</span>' : '') +
          '</div>' +
          '<div class="reading-title beg-title">' + patternPair(patternHead(l.title), l.patternKo) + '</div>' +
          '<div class="beg-sub">' + esc(l.titleKo) + '</div>';
        btn.addEventListener('click', function () {
          state.activeGrammarId = null;
          state.activeMidId = l.id;
          window.scrollTo({ top: 0, behavior: 'smooth' });
          renderPanel();
        });
        exprBox.appendChild(btn);
      });
    }

    var noteBox = el('mid-note-list');
    if (!notes.length) {
      noteBox.innerHTML = '<div class="empty-note card">条件に合う文法ノートが見つかりませんでした。</div>';
    } else {
      noteBox.innerHTML = '';
      notes.forEach(function (g) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'card reading-row beg-row';
        btn.innerHTML =
          '<div class="tag-row">' +
            '<span class="tag">文法ノート</span>' +
            '<span class="tag cat">' + esc(g.level) + '</span>' +
            '<span class="tag">' + esc(g.category) + '</span>' +
          '</div>' +
          '<div class="reading-title beg-title">' + patternPair(g.pattern, g.patternKo) + '</div>' +
          '<div class="beg-sub">' + esc(g.form) + '</div>';
        btn.addEventListener('click', function () {
          state.activeMidId = null;
          state.activeGrammarId = g.id;
          window.scrollTo({ top: 0, behavior: 'smooth' });
          renderPanel();
        });
        noteBox.appendChild(btn);
      });
    }
  }

  /* ---- 上級：文法 ---- */
  function renderAdvGrammar() {
    var grid = el('adv-grammar-list');
    el('adv-grammar-count').textContent = '上級文法ノート ' + GRAMMAR_ADV.length + '項目（N2〜N1・N1）';
    if (!GRAMMAR_ADV.length) {
      grid.innerHTML = '<div class="empty-note card">上級文法の項目がありません。</div>';
      return;
    }
    grid.innerHTML = '';
    GRAMMAR_ADV.forEach(function (g) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card reading-row beg-row';
      btn.innerHTML =
        '<div class="tag-row">' +
          '<span class="tag">文法ノート</span>' +
          '<span class="tag cat">' + esc(g.level) + '</span>' +
          '<span class="tag">' + esc(g.category) + '</span>' +
        '</div>' +
        '<div class="reading-title beg-title">' + patternPair(g.pattern, g.patternKo) + '</div>' +
        '<div class="beg-sub">' + esc(g.form) + '</div>';
      btn.addEventListener('click', function () {
        state.activeGrammarId = g.id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderPanel();
      });
      grid.appendChild(btn);
    });
  }

  /* ---- 中級：会話（文化トーク＋会話教材） ---- */
  function renderMidConv() {
    var total = MID_CULTURE.length + DRAMA_MID.length;
    var doneTotal = MID_CULTURE.filter(function (l) { return Progress.isMidDone(l.id); }).length + DRAMA_MID.filter(function (d) { return Progress.isConvDone(d.id); }).length;
    el('mid-conv-count').textContent = '全' + total + '教材（文化トーク ' + MID_CULTURE.length + '・会話教材 ' + DRAMA_MID.length + '）';
    el('mid-conv-done-count').textContent = '授業済 ' + doneTotal + ' / ' + total;
    el('mid-culture-count').textContent = '（' + MID_CULTURE.length + '本）';
    el('mid-drama-count').textContent = '（' + DRAMA_MID.length + '本）';

    var cultureBox = el('mid-culture-list');
    cultureBox.innerHTML = '';
    MID_CULTURE.forEach(function (l) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card reading-row beg-row';
      btn.innerHTML =
        '<div class="tag-row">' +
          '<span class="tag kind-bunka">文化トーク</span>' +
          '<span class="tag">中級・時事</span>' +
          (Progress.isMidDone(l.id) ? '<span class="tag done">授業済</span>' : '') +
        '</div>' +
        '<div class="reading-title beg-title">' + esc(l.title) + '</div>' +
        '<div class="beg-sub">' + esc(l.titleKo) + '</div>';
      btn.addEventListener('click', function () {
        state.activeConvId = null;
        state.activeMidId = l.id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderPanel();
      });
      cultureBox.appendChild(btn);
    });

    var dramaBox = el('mid-drama-list');
    dramaBox.innerHTML = '';
    DRAMA_MID.forEach(function (d) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card reading-row beg-row';
      btn.innerHTML =
        '<div class="tag-row">' +
          '<span class="tag kind-conv">会話教材</span>' +
          '<span class="tag">' + esc(d.level) + '</span>' +
          (Progress.isConvDone(d.id) ? '<span class="tag done">授業済</span>' : '') +
        '</div>' +
        '<div class="reading-title beg-title">' + esc(d.title) + '</div>' +
        '<div class="beg-sub">モチーフ：' + esc(d.work) + (d.year ? '（' + esc(d.year) + '）' : '') + '</div>';
      btn.addEventListener('click', function () {
        state.activeMidId = null;
        state.activeConvId = d.id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderPanel();
      });
      dramaBox.appendChild(btn);
    });
  }

  /* ---- 上級：会話（会話教材＋ディスカッショントピック） ---- */
  function renderAdvConv() {
    var total = DRAMA_ADV.length + ADV_TOPICS.length;
    var doneTotal = DRAMA_ADV.filter(function (d) { return Progress.isConvDone(d.id); }).length + ADV_TOPICS.filter(function (t) { return Progress.isConvDone(t.id); }).length;
    el('adv-conv-count').textContent = '会話教材 ' + DRAMA_ADV.length + '本＋ディスカッショントピック ' + ADV_TOPICS.length + '本（計' + total + '）';
    el('adv-conv-done-count').textContent = '授業済 ' + doneTotal + ' / ' + total;
    el('adv-drama-count').textContent = '（' + DRAMA_ADV.length + '本）';
    el('adv-topic-count').textContent = '（' + ADV_TOPICS.length + '本）';

    var dramaBox = el('adv-drama-list');
    dramaBox.innerHTML = '';
    DRAMA_ADV.forEach(function (d) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card reading-row beg-row';
      btn.innerHTML =
        '<div class="tag-row">' +
          '<span class="tag kind-conv">会話教材</span>' +
          '<span class="tag">' + esc(d.level) + '</span>' +
          (Progress.isConvDone(d.id) ? '<span class="tag done">授業済</span>' : '') +
        '</div>' +
        '<div class="reading-title beg-title">' + esc(d.title) + '</div>' +
        '<div class="beg-sub">モチーフ：' + esc(d.work) + (d.year ? '（' + esc(d.year) + '）' : '') + '</div>';
      btn.addEventListener('click', function () {
        state.activeTopicId = null;
        state.activeConvId = d.id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderPanel();
      });
      dramaBox.appendChild(btn);
    });

    var topicBox = el('adv-topic-list');
    topicBox.innerHTML = '';
    ADV_TOPICS.forEach(function (t) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card reading-row beg-row';
      btn.innerHTML =
        '<div class="tag-row">' +
          '<span class="tag kind-topic">ディスカッショントピック</span>' +
          '<span class="tag ' + Site.catClass(t.category) + '">' + esc(t.category) + '</span>' +
          '<span class="tag">上級</span>' +
          (Progress.isConvDone(t.id) ? '<span class="tag done">授業済</span>' : '') +
        '</div>' +
        '<div class="reading-title beg-title">' + esc(t.title) + '</div>' +
        '<div class="beg-sub">ディスカッション質問 ' + t.questions.length + '問</div>';
      btn.addEventListener('click', function () {
        state.activeConvId = null;
        state.activeTopicId = t.id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderPanel();
      });
      topicBox.appendChild(btn);
    });
  }

  /* ---- 詳細：会話教材 ---- */
  function renderConvDetail(id) {
    var d = DRAMA.find(function (x) { return x.id === id; });
    if (!d) return;
    var box = el('conv-detail-view');
    box.innerHTML = UI.convDetailHtml(d, { back: 'conv-back', done: 'conv-done-btn' }, '← 会話一覧へ');
    el('conv-back').addEventListener('click', function () {
      state.activeConvId = null;
      renderPanel();
    });
    el('conv-done-btn').addEventListener('click', function () {
      Progress.toggleConvDone(d.id);
      renderConvDetail(d.id);
    });
  }

  /* ---- 詳細：文法ノート ---- */
  function renderGrammarDetail(id) {
    var g = GRAMMAR.find(function (x) { return x.id === id; });
    if (!g) return;
    var box = el('grammar-detail-view');
    box.innerHTML =
      '<div class="reader-head">\n' +
      '        <button id="grammar-back" class="btn" type="button">← 文法一覧へ</button>\n' +
      '      </div>\n' +
      '      <article class="card">\n' +
      '        <div class="tag-row" style="margin-bottom:10px;">\n' +
      '          <span class="tag">文法ノート</span>\n' +
      '          <span class="tag cat">' + esc(g.level) + '</span>\n' +
      '          <span class="tag">' + esc(g.category) + '</span>\n' +
      '          <span class="tag">' + esc(gradeOf(g)) + '</span>\n' +
      '        </div>\n' +
      '        <div class="grammar-pat" style="font-size:24px;margin-top:2px;">' + patternPair(g.pattern, g.patternKo) + '</div>\n' +
      '        <div class="grammar-form">' + esc(g.form) + '</div>\n' +
      '        <p style="margin:8px 0 0;font-size:15.5px;line-height:1.65;">' + esc(g.meaning) + '</p>\n' +
      '        <p style="margin:5px 0 0;font-size:14px;line-height:1.6;color:var(--quiet);">' + esc(g.ko) + '</p>\n' +
      '        <h3 class="section-h">例文（' + (g.examples || []).length + '）</h3>\n' +
      (g.examples || []).map(function (e) {
        return '          <div class="grammar-ex"><div>' + esc(e[0]) + '</div><div class="ko">' + esc(e[1]) + '</div></div>\n';
      }).join('') +
      '      </article>\n    ';
    el('grammar-back').addEventListener('click', function () {
      state.activeGrammarId = null;
      renderPanel();
    });
  }

  /* ---- 詳細：上級ディスカッショントピック ---- */
  function renderTopicDetail(id) {
    var t = ADV_TOPICS.find(function (x) { return x.id === id; });
    if (!t) return;
    var done = Progress.isConvDone(t.id);
    var box = el('topic-detail-view');
    box.innerHTML =
      '<div class="reader-head">\n' +
      '        <button id="topic-back" class="btn" type="button">← 会話一覧へ</button>\n' +
      '      </div>\n' +
      '      <article class="card">\n' +
      '        <div class="tag-row" style="margin-bottom:10px;">\n' +
      '          <span class="tag kind-topic">ディスカッショントピック</span>\n' +
      '          <span class="tag ' + Site.catClass(t.category) + '">' + esc(t.category) + '</span>\n' +
      '          <span class="tag">上級</span>\n' +
      (done ? '          <span class="tag done">授業済</span>\n' : '') +
      '        </div>\n' +
      '        <h2 style="margin:0 0 6px;font-size:20px;line-height:1.4;">' + esc(t.title) + '</h2>\n' +
      '        <p class="reading-meta">出典：' + esc(t.source || '') + '</p>\n' +
      '        <div class="beg-note" style="margin-top:12px;">\n' +
      '          <div class="beg-note-head">使い方（上級会話）</div>\n' +
      '          <p class="beg-note-lead">1つのテーマについて、意見・理由・具体例・反対意見を日本語で話し合うディスカッショントピックです。まず1分で自分の考えをまとめてから、下の質問を順に話題にしてみましょう。</p>\n' +
      '        </div>\n' +
      '        <h3 class="section-h">ディスカッション質問（' + t.questions.length + '問）</h3>\n' +
      '        <ol class="q-list">' + t.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>\n' +
      '        <div class="action-bar">\n' +
      '          <button id="topic-done-btn" class="btn ' + (done ? 'done-on' : 'primary') + '" type="button">' + (done ? '授業済（解除する）' : 'このトピックを「授業済」にする') + '</button>\n' +
      '          <button id="topic-open-reading" class="btn" type="button">このテーマの読み物を開く</button>\n' +
      '        </div>\n' +
      '      </article>\n    ';
    el('topic-back').addEventListener('click', function () {
      state.activeTopicId = null;
      renderPanel();
    });
    el('topic-done-btn').addEventListener('click', function () {
      Progress.toggleConvDone(t.id);
      renderTopicDetail(t.id);
    });
    el('topic-open-reading').addEventListener('click', function () {
      state.sub = 'readings';
      state.activeTopicId = null;
      state.activeReadingId = t.readingId;
      renderPanel();
    });
  }

  /* ---- 詳細：中級の表現・文化トーク ---- */
  function renderMidDetail(id) {
    var l = MID_LESSONS.find(function (x) { return x.id === id; });
    if (!l) return;
    var done = Progress.isMidDone(l.id);
    var body = l.kind === '文化・時事'
      ? '\n        <h3 class="section-h">読み物小話</h3>\n        <div>\n' +
        (l.passage || []).map(function (p) {
          return '            <p class="mid-passage-jp">' + esc(p[0]) + '</p>\n            <p class="mid-passage-ko">' + esc(p[1]) + '</p>\n';
        }).join('') + '        </div>'
      : '\n        <h3 class="section-h">会話</h3>\n' +
        (l.dialogue || []).map(function (d) {
          return '          <div class="grammar-ex" style="margin-top:8px;"><div><strong>' + esc(d[0]) + '：</strong>' + esc(d[1]) + '</div><div class="ko">' + esc(d[2]) + '</div></div>\n';
        }).join('');
    var box = el('mid-detail-view');
    box.innerHTML =
      '<div class="reader-head">\n' +
      '        <button id="mid-back-to-list" class="btn" type="button">← 一覧へ</button>\n' +
      '      </div>\n' +
      '      <article class="card">\n' +
      '        <div class="tag-row" style="margin-bottom:10px;">\n' +
      '          <span class="tag ' + midKindClass(l.kind) + '">' + esc(midKindLabel(l.kind)) + '</span>\n' +
      (done ? '          <span class="tag done">授業済</span>\n' : '') +
      '        </div>\n' +
      '        <h2 style="margin:0 0 4px;font-size:21px;line-height:1.4;">' + esc(l.title) + '</h2>\n' +
      '        <div class="mid-pattern-pair">' + patternPair(patternHead(l.title), l.patternKo) + '</div>\n' +
      '        <p class="beg-korean-title">' + esc(l.titleKo) + '</p>\n' +
      '        <div class="tag-row beg-pats" style="margin-bottom:4px;">\n' +
      l.focus.map(function (p) { return '          <span class="tag">' + esc(p) + '</span>\n'; }).join('') +
      '        </div>\n' +
      body + '\n' +
      '        <h3 class="section-h">語彙（' + l.vocab.length + '語）</h3>\n' +
      '        <div class="vocab-grid">\n' +
      l.vocab.map(function (v) {
        return '          <div class="vocab-card" style="cursor:default;"><div class="vocab-word" style="font-size:15.5px;">' + esc(v[0]) + '</div><div class="vocab-ko">' + esc(v[1]) + '</div></div>\n';
      }).join('') +
      '        </div>\n' +
      '        <h3 class="section-h">解説ポイント</h3>\n' +
      '        <ul class="point-list">' + l.point.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>\n' +
      '        <h3 class="section-h">練習・ディスカッション</h3>\n' +
      '        <ol class="q-list">' + l.practice.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>\n' +
      '        <div class="action-bar">\n' +
      '          <button id="mid-done-btn" class="btn ' + (done ? 'done-on' : 'primary') + '" type="button">' + (done ? '授業済（解除する）' : 'この項目を「授業済」にする') + '</button>\n' +
      '        </div>\n' +
      '      </article>\n    ';
    el('mid-back-to-list').addEventListener('click', function () {
      state.activeMidId = null;
      renderPanel();
    });
    el('mid-done-btn').addEventListener('click', function () {
      Progress.toggleMidDone(l.id);
      renderMidDetail(l.id);
    });
  }

  /* ---- 読み物（中級・上級） ---- */
  function renderReadings() {
    el('readings-list-view').style.display = 'block';
    el('reading-detail-view').style.display = 'none';
    var level = state.level === '上級' ? '上級' : '中級';
    var levelReadings = READINGS.filter(function (r) { return r.level === level; });
    var levelGenres = ['すべて'].concat(levelReadings.map(function (r) { return r.category; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
    if (levelGenres.indexOf(state.genre) === -1) state.genre = 'すべて';
    UI.renderChips('genre-chips', levelGenres, state.genre, function (g) { state.genre = g; renderReadings(); });

    var q = state.query.trim().toLowerCase();
    var filtered = levelReadings.filter(function (r) {
      if (state.genre !== 'すべて' && r.category !== state.genre) return false;
      if (q && !(r.title + ' ' + r.source + ' ' + r.category).toLowerCase().includes(q)) return false;
      return true;
    });
    var doneTotal = levelReadings.filter(function (r) { return Progress.isDone(r.id); }).length;
    el('readings-count').textContent = level + 'の読み物 ' + filtered.length + '編を表示中';
    el('readings-done-count').textContent = '授業済 ' + doneTotal + ' / ' + levelReadings.length;

    var grid = el('readings-grid');
    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-note card">条件に合う読み物が見つかりませんでした。</div>';
      return;
    }
    grid.innerHTML = '';
    filtered.forEach(function (r) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card reading-row';
      btn.innerHTML =
        '<div class="tag-row">' +
          '<span class="tag ' + Site.catClass(r.category) + '">' + esc(r.category) + '</span>' +
          '<span class="tag">' + esc(r.level) + '</span>' +
          '<span class="tag">' + r.chars.toLocaleString() + '字</span>' +
          (Progress.isDone(r.id) ? '<span class="tag done">授業済</span>' : '') +
        '</div>' +
        '<div class="reading-title">' + esc(r.title) + '</div>' +
        '<div class="reading-meta">' + esc(r.source) + '</div>';
      btn.addEventListener('click', function () {
        state.activeReadingId = r.id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderPanel();
      });
      grid.appendChild(btn);
    });
  }

  function renderReadingDetail(id) {
    var r = READINGS.find(function (x) { return x.id === id; });
    if (!r) return;
    var done = Progress.isDone(r.id);
    var box = el('reading-detail-view');
    box.innerHTML =
      UI.readingHeadHtml('back-to-list', '← 一覧へ') +
      '      <article class="card">\n' +
      '        <div class="tag-row" style="margin-bottom:10px;">\n' +
      '          <span class="tag ' + Site.catClass(r.category) + '">' + esc(r.category) + '</span>\n' +
      '          <span class="tag">' + esc(r.levelFull) + '</span>\n' +
      '          <span class="tag">' + r.chars.toLocaleString() + '字</span>\n' +
      '        </div>\n' +
      '        <h2 style="margin:0 0 6px;font-size:20px;line-height:1.4;">' + esc(r.title) + '</h2>\n' +
      '        <p style="margin:0 0 18px;font-size:13px;color:var(--quiet);">' + esc(r.source) + (r.date ? ' / ' + esc(r.date) : '') + '</p>\n' +
      '        <div id="reader-body" class="reader-body size-' + UI.state.fontSize + '">\n' +
      r.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '\n        </div>\n' +
      '        <h3 class="section-h">重要語彙（' + r.vocab.length + '語・ボタンで「覚える」を記録）</h3>\n' +
      '        <div class="vocab-grid" id="detail-vocab"></div>\n' +
      '        <h3 class="section-h">会話・ディスカッション質問</h3>\n' +
      '        <ol class="q-list">' + r.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>\n' +
      '        <div class="action-bar">\n' +
      '          <button id="mark-done-btn" class="btn ' + (done ? 'done-on' : 'primary') + '" type="button">' + (done ? '授業済（解除する）' : 'この読み物を「授業済」にする') + '</button>\n' +
      (r.url ? '          <a class="btn" href="' + esc(r.url) + '" target="_blank" rel="noopener">元の記事を見る</a>\n' : '') +
      '        </div>\n' +
      '      </article>\n    ';
    UI.bindReadingDetail(box, {
      backId: 'back-to-list',
      doneId: 'mark-done-btn',
      vocabId: 'detail-vocab',
      vocab: r.vocab,
      onBack: function () { state.activeReadingId = null; renderPanel(); },
      onToggleDone: function () { Progress.toggleDone(r.id); renderReadingDetail(r.id); }
    });
  }

  /* ---- サブ切替とパネル表示 ---- */
  function hidePanes() {
    ['mid-grammar-view', 'mid-conv-view', 'adv-grammar-view', 'adv-conv-view',
      'readings-list-view', 'reading-detail-view', 'mid-detail-view', 'conv-detail-view',
      'grammar-detail-view', 'topic-detail-view'].forEach(function (id) {
      var node = el(id);
      if (node) node.style.display = 'none';
    });
  }

  function renderPanel() {
    var isMid = state.level === '中級';
    var sub = state.sub;

    ['grammar', 'conversation', 'readings'].forEach(function (s) {
      var b = el('sub-' + s);
      if (!b) return;
      var on = s === sub;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    renderLevelIntro(state.level);
    hidePanes();

    if (sub === 'grammar') {
      if (state.activeGrammarId) {
        el('grammar-detail-view').style.display = 'block';
        renderGrammarDetail(state.activeGrammarId);
      } else if (isMid && state.activeMidId) {
        el('mid-detail-view').style.display = 'block';
        renderMidDetail(state.activeMidId);
      } else if (isMid) {
        el('mid-grammar-view').style.display = 'block';
        renderMidGrammar();
      } else {
        el('adv-grammar-view').style.display = 'block';
        renderAdvGrammar();
      }
      return;
    }

    if (sub === 'conversation') {
      if (state.activeConvId) {
        el('conv-detail-view').style.display = 'block';
        renderConvDetail(state.activeConvId);
      } else if (isMid && state.activeMidId) {
        el('mid-detail-view').style.display = 'block';
        renderMidDetail(state.activeMidId);
      } else if (!isMid && state.activeTopicId) {
        el('topic-detail-view').style.display = 'block';
        renderTopicDetail(state.activeTopicId);
      } else if (isMid) {
        el('mid-conv-view').style.display = 'block';
        renderMidConv();
      } else {
        el('adv-conv-view').style.display = 'block';
        renderAdvConv();
      }
      return;
    }

    if (state.activeReadingId) {
      el('reading-detail-view').style.display = 'block';
      renderReadingDetail(state.activeReadingId);
    } else {
      el('readings-list-view').style.display = 'block';
      renderReadings();
    }
  }

  function setSub(sub) {
    state.sub = sub;
    state.activeGrammarId = null;
    state.activeMidId = null;
    state.activeConvId = null;
    state.activeTopicId = null;
    state.activeReadingId = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderPanel();
  }

  /* ---- 初期化（中級・上級で共通） ---- */
  async function initFor(level) {
    state.level = level;
    DATA = await Site.Data.portal();

    GRAMMAR = DATA.grammar || [];
    MID_LESSONS = DATA.midLessons || [];
    DRAMA = DATA.drama || [];
    READINGS = DATA.readings || [];
    GRAMMAR_MID = GRAMMAR.filter(function (g) { return gradeOf(g) !== '上級'; });
    GRAMMAR_ADV = GRAMMAR.filter(function (g) { return gradeOf(g) === '上級'; });
    MID_EXPR = MID_LESSONS.filter(function (l) { return l.kind === '会話・表現'; });
    MID_CULTURE = MID_LESSONS.filter(function (l) { return l.kind !== '会話・表現'; });
    DRAMA_MID = DRAMA.filter(function (d) { return d.level === '中級'; });
    DRAMA_ADV = DRAMA.filter(function (d) { return d.level === '上級'; });
    READINGS_MID = READINGS.filter(function (r) { return r.level === '中級'; });
    READINGS_ADV = READINGS.filter(function (r) { return r.level === '上級'; });
    ADV_TOPICS = READINGS_ADV.map(function (r) {
      return { id: 'topic-' + r.id, readingId: r.id, title: r.title, category: r.category, source: r.source, questions: r.questions || [] };
    });

    var isMid = level === '中級';
    el('sub-grammar').textContent = isMid ? ('📘 文法・表現（' + (MID_EXPR.length + GRAMMAR_MID.length) + '）') : ('📘 文法（' + GRAMMAR_ADV.length + '）');
    el('sub-conversation').textContent = isMid ? ('💬 会話（' + (MID_CULTURE.length + DRAMA_MID.length) + '）') : ('💬 会話（' + (DRAMA_ADV.length + ADV_TOPICS.length) + '）');
    el('sub-readings').textContent = '📖 読み物（' + (isMid ? READINGS_MID.length : READINGS_ADV.length) + '）';

    // 中級専用の見出し（文化トーク・会話教材の分け）
    if (isMid) {
      el('mid-grammar-view').classList.add('is-mid');
    }

    var params = new URLSearchParams(window.location.search);
    var sub = params.get('sub');
    state.sub = (sub === 'conversation' || sub === 'readings' || sub === 'grammar') ? sub : 'grammar';
    // URL の ?q= は読み物・文法の検索の初期値（トップの検索結果から移動したとき）
    var q0 = params.get('q');
    if (q0) {
      state.query = q0;
      state.midGrammarQuery = q0;
      var rs0 = el('reading-search');
      if (rs0) rs0.value = q0;
      var mgs0 = el('mid-grammar-search');
      if (mgs0) mgs0.value = q0;
    }

    UI.on('sub-grammar', 'click', function () { setSub('grammar'); });
    UI.on('sub-conversation', 'click', function () { setSub('conversation'); });
    UI.on('sub-readings', 'click', function () { setSub('readings'); });
    UI.on('reading-search', 'input', function (e) { state.query = e.target.value; renderReadings(); });
    UI.on('mid-grammar-search', 'input', function (e) { state.midGrammarQuery = e.target.value; renderMidGrammar(); });

    renderPanel();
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

  window.LevelPages = {
    initIntermediate: function () { return initFor('中級').catch(showError); },
    initAdvanced: function () { return initFor('上級').catch(showError); }
  };
})();
