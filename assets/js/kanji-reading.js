/* ============================================================
   日本語レッスン — 漢字の音読み・訓読み入門（同字異読）
   ・data/kanji-reading.json を読み込んで描画
   ・最上段に検索バーと漢字チップ（12字）＋各セクションへの移動チップ
   ・12字カード：音読み／訓読み・代表熟語・短い例文・韓国語ポイントをすぐ読める
   ・3分でわかるルール／韓国語話者が得する法則／例外・注意
   ・ミニクイズ6問（選択すると即時解説・日韓併記）
   ・UI 言語は SiteI18n（한국어 / 日本語）に追従
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  if (!Site) return;
  var esc = Site.esc, rubyHtml = Site.rubyHtml;

  var DATA = null;
  var state = { char: 'all', q: '' };
  var quizAnswers = {}; // id -> 選んだ選択肢のインデックス

  function el(id) { return document.getElementById(id); }

  function lang() {
    try {
      return (window.SiteI18n && window.SiteI18n.current && window.SiteI18n.current() === 'ko') ? 'ko' : 'ja';
    } catch (e) { return 'ja'; }
  }

  var T = {
    ja: {
      searchPh: '漢字・読み・韓国語で検索',
      searchLabel: '漢字を検索',
      chipLabel: '漢字で絞り込み（12字）',
      all: 'すべて',
      jumpRules: '📖 3分でわかるルール',
      jumpKanji: '✏️ 12の漢字',
      jumpPoints: '💡 韓国語話者の法則',
      jumpQuiz: '🧠 クイズ6問',
      count: '{shown}字を表示中（全{total}字）',
      onLabel: '音読み',
      kunLabel: '訓読み',
      onShort: '音',
      kunShort: '訓',
      exampleLabel: '代表熟語',
      sentenceLabel: '短い例文',
      tipLabel: '💡 韓国語話者へのポイント',
      empty: '該当する漢字がありません。別の言葉で検索してみてください。',
      kanjiTitle: '✏️ 超頻出「同字異読」12字',
      kanjiLead: '1つの漢字が複数の読み方を持つ代表的な12字です。音読み・訓読み・代表熟語・例文を1枚にまとめました。',
      quizTitle: '🧠 ミニクイズ 6問',
      quizLead: '同じ漢字の読み分けクイズです。選択肢を押すと、すぐに正解と解説が出ます。',
      correct: '⭕ 正解！',
      wrong: '❌ ざんねん…',
      answerIs: '正解：{a}',
      explanation: '解説',
      score: '正解 {c} / {n}（回答 {a} 問）',
      resetQuiz: 'クイズをやり直す',
      loading: '読み込み中…',
      loadError: '漢字のデータを読み込めませんでした。ページを再読み込みしてください。',
      topLabel: '検索と絞り込み',
      quizNum: 'Q{n}'
    },
    ko: {
      searchPh: '한자·읽기·한국어로 검색',
      searchLabel: '한자 검색',
      chipLabel: '한자로 좁히기(12자)',
      all: '전체',
      jumpRules: '📖 3분이면 이해하는 규칙',
      jumpKanji: '✏️ 한자 12자',
      jumpPoints: '💡 한국어 화자 법칙',
      jumpQuiz: '🧠 퀴즈 6문',
      count: '{shown}자 표시 중(전체 {total}자)',
      onLabel: '음독',
      kunLabel: '훈독',
      onShort: '음',
      kunShort: '훈',
      exampleLabel: '대표 단어',
      sentenceLabel: '짧은 예문',
      tipLabel: '💡 한국어 화자를 위한 포인트',
      empty: '해당하는 한자가 없습니다. 다른 단어로 검색해 보세요.',
      kanjiTitle: '✏️ 초빈출 「동자 이독」 12자',
      kanjiLead: '한 글자에 여러 읽기가 있는 대표적인 12자입니다. 음독·훈독·대표 단어·예문을 한 장에 모았습니다.',
      quizTitle: '🧠 미니 퀴즈 6문',
      quizLead: '같은 한자의 읽기를 구별하는 퀴즈입니다. 선택지를 누르면 정답과 해설이 바로 나옵니다.',
      correct: '⭕ 정답!',
      wrong: '❌ 아쉬워요…',
      answerIs: '정답: {a}',
      explanation: '해설',
      score: '정답 {c} / {n} (응답 {a}문)',
      resetQuiz: '퀴즈 다시 하기',
      loading: '불러오는 중…',
      loadError: '한자 데이터를 불러오지 못했습니다. 페이지를 새로고침해 주세요.',
      topLabel: '검색과 좁히기',
      quizNum: 'Q{n}'
    }
  };

  function t(k) {
    var d = T[lang()] || T.ja;
    return d[k] != null ? d[k] : (T.ja[k] != null ? T.ja[k] : k);
  }
  function fmt(s, o) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; });
  }
  function kataToHira(s) {
    return String(s).replace(/[\u30a1-\u30f6]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0x60);
    });
  }
  function norm(s) {
    return kataToHira(String(s == null ? '' : s)).toLowerCase();
  }
  function stripRuby(s) {
    return String(s == null ? '' : s).replace(/[{}|]/g, '');
  }
  function targetHtml(s) {
    return rubyHtml(s).replace(/【/g, '<span class="kr-target">【').replace(/】/g, '】</span>');
  }

  /* ---- 画面の骨組み ---- */
  function shellHtml() {
    return '' +
      '<section class="card kr-top" id="kr-top" aria-label="' + esc(t('topLabel')) + '">' +
        '<input id="kr-search" class="search-input kr-search" type="search" autocomplete="off" ' +
          'placeholder="' + esc(t('searchPh')) + '" aria-label="' + esc(t('searchLabel')) + '">' +
        '<div class="kr-filter-label" id="kr-chip-label"></div>' +
        '<div class="chip-row kr-chips" id="kr-char-chips" role="group"></div>' +
        '<div class="kr-jump">' +
          '<a class="chip-link" href="#kr-rules" id="kr-jump-rules"></a>' +
          '<a class="chip-link" href="#kr-points" id="kr-jump-points"></a>' +
          '<a class="chip-link" href="#kr-quiz" id="kr-jump-quiz"></a>' +
        '</div>' +
      '</section>' +
      '<section id="kr-kanji" class="kr-section" aria-labelledby="kr-kanji-title">' +
        '<div class="kr-section-head">' +
          '<h2 class="kr-section-title" id="kr-kanji-title"></h2>' +
          '<p class="kr-section-lead" id="kr-kanji-lead"></p>' +
        '</div>' +
        '<div class="stats-line kr-stats"><span id="kr-count"></span></div>' +
        '<div id="kr-grid" class="kr-grid"></div>' +
      '</section>' +
      '<section id="kr-rules" class="kr-section card" aria-labelledby="kr-rules-title"></section>' +
      '<section id="kr-points" class="kr-section card" aria-labelledby="kr-points-title"></section>' +
      '<section id="kr-quiz" class="kr-section card" aria-labelledby="kr-quiz-title"></section>';
  }

  /* ---- 漢字チップ ---- */
  function renderChips() {
    var host = el('kr-char-chips');
    if (!host) return;
    var chips = [{ id: 'all', char: '', ko: '', n: DATA.kanji.length }].concat(
      DATA.kanji.map(function (k) { return { id: k.id, char: k.char, ko: k.ko, n: 1 }; })
    );
    host.innerHTML = chips.map(function (c) {
      var on = state.char === c.id;
      if (c.id === 'all') {
        return '<button type="button" class="chip kr-chip' + (on ? ' active' : '') + '" data-char="all" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(t('all')) + ' <span class="kr-chip-n">' + c.n + '</span></button>';
      }
      return '<button type="button" class="chip kr-chip' + (on ? ' active' : '') + '" data-char="' + esc(c.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="kr-chip-char" lang="ja">' + esc(c.char) + '</span><span class="kr-chip-ko" lang="ko">' + esc(c.ko) + '</span></button>';
    }).join('');
  }

  /* ---- 絞り込み ---- */
  function filteredKanji() {
    var q = norm(state.q.trim());
    return DATA.kanji.filter(function (k) {
      if (state.char !== 'all' && k.id !== state.char) return false;
      if (q) {
        var ex = (k.examples || []).map(function (e) { return stripRuby(e.word) + ' ' + e.ko; }).join(' ');
        var hay = norm([
          k.char, k.ko, (k.onReadings || []).join(' '), (k.kunReadings || []).join(' '),
          ex, stripRuby(k.sentenceJa), k.sentenceKo, k.tipJa, k.tipKo
        ].join(' '));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  /* ---- 漢字カード ---- */
  function kanjiCard(k) {
    var ko = (lang() === 'ko');
    var exHtml = (k.examples || []).map(function (ex) {
      var isOn = ex.type === 'on';
      return '<li class="kr-ex">' +
        '<span class="kr-ex-type ' + (isOn ? 'on' : 'kun') + '">' + esc(isOn ? t('onShort') : t('kunShort')) + '</span>' +
        '<span class="kr-ex-word" lang="ja">' + rubyHtml(ex.word) + '</span>' +
        '<span class="kr-ex-ko" lang="ko">' + esc(ex.ko) + '</span>' +
      '</li>';
    }).join('');
    return '<article class="kr-card" data-kanji="' + esc(k.id) + '">' +
      '<div class="kr-card-head">' +
        '<div class="kr-char-box" aria-hidden="true">' +
          '<span class="kr-char" lang="ja">' + esc(k.char) + '</span>' +
          '<span class="kr-char-ko" lang="ko">' + esc(k.ko) + '</span>' +
        '</div>' +
        '<div class="kr-readings">' +
          '<div class="kr-reading-row">' +
            '<span class="kr-rtype on">' + esc(t('onLabel')) + '</span>' +
            '<span class="kr-rvals" lang="ja">' + esc((k.onReadings || []).join('・')) + '</span>' +
          '</div>' +
          '<div class="kr-reading-row">' +
            '<span class="kr-rtype kun">' + esc(t('kunLabel')) + '</span>' +
            '<span class="kr-rvals" lang="ja">' + esc((k.kunReadings || []).join('・')) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="kr-block">' +
        '<span class="kr-block-label">' + esc(t('exampleLabel')) + '</span>' +
        '<ul class="kr-ex-list">' + exHtml + '</ul>' +
      '</div>' +
      '<div class="kr-block kr-sentence-block">' +
        '<span class="kr-block-label">' + esc(t('sentenceLabel')) + '</span>' +
        '<p class="kr-sentence-ja" lang="ja">' + rubyHtml(k.sentenceJa) + '</p>' +
        '<p class="kr-sentence-ko" lang="ko">' + esc(k.sentenceKo) + '</p>' +
      '</div>' +
      '<div class="kr-block kr-tip-box">' +
        '<span class="kr-block-label">' + esc(t('tipLabel')) + '</span>' +
        '<p class="kr-tip-ja" lang="ja">' + esc(k.tipJa) + '</p>' +
        '<p class="kr-tip-ko" lang="ko">' + esc(k.tipKo) + '</p>' +
      '</div>' +
    '</article>';
  }

  function renderKanji() {
    var list = filteredKanji();
    var grid = el('kr-grid');
    if (!grid) return;
    el('kr-kanji-title').textContent = t('kanjiTitle');
    el('kr-kanji-lead').textContent = t('kanjiLead');
    el('kr-count').textContent = fmt(t('count'), { shown: list.length, total: DATA.kanji.length });
    if (!list.length) {
      grid.innerHTML = '<div class="kr-empty card">' + esc(t('empty')) + '</div>';
    } else {
      grid.innerHTML = list.map(kanjiCard).join('');
    }
  }

  /* ---- ルール ---- */
  function rulesHtml() {
    var ko = (lang() === 'ko');
    var r = DATA.rules || {};
    var html = '<h2 class="kr-section-title" id="kr-rules-title">📖 ' + esc(ko ? r.titleKo : r.titleJa) + '</h2>' +
      '<p class="kr-section-lead" lang="' + (ko ? 'ko' : 'ja') + '">' + esc(ko ? r.introKo : r.introJa) + '</p>' +
      '<div class="kr-rule-list">';
    (r.cards || []).forEach(function (c) {
      html += '<article class="kr-rule-card">' +
        '<div class="kr-rule-head">' +
          '<span class="kr-rule-ico" aria-hidden="true">' + esc(c.icon || '') + '</span>' +
          '<h3 class="kr-rule-title" lang="ja">' + esc(c.titleJa) + '</h3>' +
          '<span class="kr-rule-title-ko" lang="ko">' + esc(c.titleKo) + '</span>' +
        '</div>' +
        '<p class="kr-rule-body-ja" lang="ja">' + esc(c.bodyJa) + '</p>' +
        '<p class="kr-rule-body-ko" lang="ko">' + esc(c.bodyKo) + '</p>' +
        '<ul class="kr-ex-list kr-ex-list-plain">';
      (c.examples || []).forEach(function (e) {
        html += '<li class="kr-ex kr-ex-wide">' +
          '<span class="kr-ex-word" lang="ja">' + esc(e.ja) + '</span>' +
          '<span class="kr-ex-ko" lang="ko">' + esc(e.ko) + '</span>' +
          (e.noteJa ? '<span class="kr-ex-note"><span lang="ja">' + esc(e.noteJa) + '</span><span lang="ko">' + esc(e.noteKo || '') + '</span></span>' : '') +
        '</li>';
      });
      html += '</ul></article>';
    });
    html += '</div>';
    return html;
  }

  /* ---- 韓国語話者が得する法則 ---- */
  function pointsHtml() {
    var ko = (lang() === 'ko');
    var pts = DATA.points || {};
    var html = '<h2 class="kr-section-title" id="kr-points-title">💡 ' + esc(ko ? pts.titleKo : pts.titleJa) + '</h2>' +
      '<div class="kr-point-list">';
    (pts.items || []).forEach(function (it) {
      html += '<article class="kr-point-card">' +
        '<div class="kr-point-head">' +
          '<span class="kr-point-ico" aria-hidden="true">' + esc(it.icon || '') + '</span>' +
          '<h3 class="kr-point-title" lang="ja">' + esc(it.titleJa) + '</h3>' +
          '<span class="kr-point-title-ko" lang="ko">' + esc(it.titleKo) + '</span>' +
        '</div>' +
        '<p class="kr-point-body-ja" lang="ja">' + esc(it.bodyJa) + '</p>' +
        '<p class="kr-point-body-ko" lang="ko">' + esc(it.bodyKo) + '</p>' +
        '<ul class="kr-ex-list kr-ex-list-plain">';
      (it.examples || []).forEach(function (e) {
        html += '<li class="kr-ex"><span class="kr-ex-word" lang="ja">' + esc(e.ja) + '</span><span class="kr-ex-ko" lang="ko">' + esc(e.ko) + '</span></li>';
      });
      html += '</ul></article>';
    });
    html += '</div>';
    return html;
  }

  /* ---- 例外・注意 ---- */
  function cautionsHtml() {
    var ko = (lang() === 'ko');
    var cs = DATA.cautions || {};
    var html = '<h2 class="kr-section-title" id="kr-points-caution-title">' + esc(ko ? cs.titleKo : cs.titleJa) + '</h2>' +
      '<div class="kr-point-list">';
    (cs.items || []).forEach(function (it) {
      html += '<article class="kr-point-card kr-caution-card">' +
        '<div class="kr-point-head">' +
          '<span class="kr-point-ico" aria-hidden="true">' + esc(it.icon || '') + '</span>' +
          '<h3 class="kr-point-title" lang="ja">' + esc(it.titleJa) + '</h3>' +
          '<span class="kr-point-title-ko" lang="ko">' + esc(it.titleKo) + '</span>' +
        '</div>' +
        '<p class="kr-point-body-ja" lang="ja">' + esc(it.bodyJa) + '</p>' +
        '<p class="kr-point-body-ko" lang="ko">' + esc(it.bodyKo) + '</p>' +
        '<ul class="kr-ex-list kr-ex-list-plain">';
      (it.examples || []).forEach(function (e) {
        html += '<li class="kr-ex kr-ex-wide">' +
          '<span class="kr-ex-word" lang="ja">' + esc(e.ja) + '</span>' +
          '<span class="kr-ex-ko" lang="ko">' + esc(e.ko) + '</span>' +
          '<span class="kr-ex-note"><span lang="ja">' + esc(e.noteJa || '') + '</span><span lang="ko">' + esc(e.noteKo || '') + '</span></span>' +
        '</li>';
      });
      html += '</ul></article>';
    });
    html += '</div>';
    return html;
  }

  /* ---- ミニクイズ ---- */
  function quizScore() {
    var total = (DATA.quiz || []).length;
    var answered = 0, correct = 0;
    (DATA.quiz || []).forEach(function (q) {
      if (Object.prototype.hasOwnProperty.call(quizAnswers, q.id)) {
        answered++;
        if (quizAnswers[q.id] === q.answer) correct++;
      }
    });
    return { total: total, answered: answered, correct: correct };
  }

  function quizItemHtml(q, idx) {
    var has = Object.prototype.hasOwnProperty.call(quizAnswers, q.id);
    var picked = has ? quizAnswers[q.id] : -1;
    var choices = (q.choices || []).map(function (c, i) {
      var cls = 'kr-choice';
      if (has) {
        if (i === q.answer) cls += ' is-correct';
        else if (i === picked) cls += ' is-wrong';
      }
      return '<button type="button" class="' + cls + '" data-quiz="' + esc(q.id) + '" data-i="' + i + '"' + (has ? ' disabled' : '') + ' lang="ja">' + esc(c) + '</button>';
    }).join('');
    var fb = '';
    if (has) {
      var ok = picked === q.answer;
      fb = '<div class="kr-feedback ' + (ok ? 'ok' : 'ng') + '">' +
        '<div class="kr-feedback-verdict">' + esc(ok ? t('correct') : t('wrong')) + ' <span class="kr-feedback-answer">' + esc(fmt(t('answerIs'), { a: q.choices[q.answer] })) + '</span></div>' +
        '<div class="kr-feedback-label">' + esc(t('explanation')) + '</div>' +
        '<p class="kr-feedback-ja" lang="ja">' + esc(q.expJa) + '</p>' +
        '<p class="kr-feedback-ko" lang="ko">' + esc(q.expKo) + '</p>' +
      '</div>';
    }
    return '<article class="kr-quiz-item" data-qid="' + esc(q.id) + '">' +
      '<div class="kr-quiz-top">' +
        '<span class="kr-quiz-num">' + esc(fmt(t('quizNum'), { n: idx + 1 })) + '</span>' +
        (has ? '<span class="kr-quiz-done">' + (picked === q.answer ? '⭕' : '❌') + '</span>' : '') +
      '</div>' +
      '<p class="kr-quiz-context" lang="ja">' + targetHtml(q.contextJa) + '</p>' +
      '<p class="kr-quiz-context-ko" lang="ko">' + esc(q.contextKo) + '</p>' +
      '<p class="kr-quiz-q" lang="ja">' + targetHtml(q.questionJa) + '</p>' +
      '<p class="kr-quiz-q-ko" lang="ko">' + esc(q.questionKo) + '</p>' +
      '<div class="kr-choices" role="group">' + choices + '</div>' +
      fb +
    '</article>';
  }

  function renderQuiz() {
    var host = el('kr-quiz');
    if (!host) return;
    var sc = quizScore();
    var html = '<div class="kr-quiz-head">' +
      '<h2 class="kr-section-title" id="kr-quiz-title">' + esc(t('quizTitle')) + '</h2>' +
      '<p class="kr-section-lead">' + esc(t('quizLead')) + '</p>' +
      '<div class="kr-quiz-bar">' +
        '<span class="kr-quiz-score" id="kr-quiz-score">' + esc(fmt(t('score'), { c: sc.correct, n: sc.total, a: sc.answered })) + '</span>' +
        '<button type="button" class="chip kr-quiz-reset" id="kr-quiz-reset">' + esc(t('resetQuiz')) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="kr-quiz-list">' +
      (DATA.quiz || []).map(quizItemHtml).join('') +
    '</div>';
    host.innerHTML = html;
  }

  function updateScore() {
    var node = el('kr-quiz-score');
    if (!node) return;
    var sc = quizScore();
    node.textContent = fmt(t('score'), { c: sc.correct, n: sc.total, a: sc.answered });
  }

  function pickAnswer(id, idx) {
    if (Object.prototype.hasOwnProperty.call(quizAnswers, id)) return;
    quizAnswers[id] = idx;
    var q = null;
    (DATA.quiz || []).forEach(function (x) { if (x.id === id) q = x; });
    if (!q) return;
    var item = null;
    var items = document.querySelectorAll('.kr-quiz-item');
    for (var i = 0; i < items.length; i++) if (items[i].getAttribute('data-qid') === id) item = items[i];
    if (!item) return;
    item.outerHTML = quizItemHtml(q, (DATA.quiz || []).indexOf(q));
    updateScore();
  }

  /* ---- 全体の描画 ---- */
  function renderAll() {
    if (!DATA) return;
    el('kr-chip-label').textContent = t('chipLabel');
    var input = el('kr-search');
    if (input) {
      input.setAttribute('placeholder', t('searchPh'));
      input.setAttribute('aria-label', t('searchLabel'));
    }
    var top = el('kr-top');
    if (top) top.setAttribute('aria-label', t('topLabel'));
    el('kr-jump-rules').textContent = t('jumpRules');
    el('kr-jump-points').textContent = t('jumpPoints');
    el('kr-jump-quiz').textContent = t('jumpQuiz');
    renderChips();
    renderKanji();
    el('kr-rules').innerHTML = rulesHtml();
    el('kr-points').innerHTML = pointsHtml() + cautionsHtml();
    renderQuiz();
  }

  function bind() {
    var app = el('kr-app');
    if (!app) return;
    app.addEventListener('click', function (e) {
      var node = e.target;
      while (node && node !== app && !(node.getAttribute && (node.hasAttribute('data-char') || (node.hasAttribute('data-quiz') && node.hasAttribute('data-i')) || node.id === 'kr-quiz-reset'))) {
        node = node.parentNode;
      }
      if (!node || node === app) return;
      if (node.id === 'kr-quiz-reset') {
        quizAnswers = {};
        renderQuiz();
        return;
      }
      if (node.hasAttribute('data-char')) {
        state.char = node.getAttribute('data-char');
        renderChips();
        renderKanji();
        var sec = el('kr-kanji');
        if (sec && sec.scrollIntoView) {
          try { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) { sec.scrollIntoView(); }
        }
        return;
      }
      if (node.hasAttribute('data-quiz') && node.hasAttribute('data-i')) {
        if (node.disabled) return;
        pickAnswer(node.getAttribute('data-quiz'), parseInt(node.getAttribute('data-i'), 10));
      }
    });
    var input = el('kr-search');
    if (input) {
      input.addEventListener('input', function () {
        state.q = input.value;
        renderKanji();
      });
    }
  }

  function showError(err) {
    var app = el('kr-app');
    if (!app) return;
    app.innerHTML = '<div class="kr-empty card">' + esc(t('loadError')) +
      (err && err.message ? '<br><small>' + esc(err.message) + '</small>' : '') + '</div>';
  }

  /* ---- URL の ?q= を検索欄へ引き継ぐ（トップ検索の結果からそのまま絞り込める） ---- */
  function applyInitialQuery() {
    try {
      var q = new URLSearchParams(window.location.search).get('q');
      if (q) {
        state.q = q;
        var input = el('kr-search');
        if (input) input.value = q;
      }
    } catch (e) {}
  }

  function init() {
    var app = el('kr-app');
    if (!app) return;
    app.innerHTML = '<div class="card kr-loading">' + esc(t('loading')) + '</div>';
    Site.loadJSON('data/kanji-reading.json').then(function (data) {
      DATA = data;
      app.innerHTML = shellHtml();
      bind();
      applyInitialQuery();
      renderAll();
      document.addEventListener('site:langchange', function () { renderAll(); });
    }).catch(showError);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
