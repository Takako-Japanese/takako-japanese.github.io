/* ============================================================
   日本語レッスン — 🌉 初級→中級 ステップアップガイド（/levels/step-up.html）
   ・data/step-up.json を読み込んで描画
   ・4タブ：🧭 5つのコツ／⚠️ 間違えやすい表現12／漢 漢字・同形異義語12／✏️ ミニ練習12問
   ・UI言語は site:langchange / site:lang を監視して日韓を完全切替（i18n.js の辞書に依存しない）
   ・#su-app 全体に data-no-i18n を付けて i18n.js の自動置換を止めている
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  if (!Site) return;
  var esc = Site.esc;
  var rubyHtml = Site.rubyHtml || esc;

  var DATA = null;
  var state = { tab: 'tips' };
  var quiz = { picked: {} }; /* qid -> 選んだ選択肢のインデックス */
  var app = null;
  var TABS = ['tips', 'mistakes', 'kanji', 'quiz'];

  var T = {
    ja: {
      docTitle: '🌉 初級→中級 ステップアップガイド',
      h1Text: '初級→中級 ステップアップガイド',
      introLead: '初級を終えたら、次に何に気をつける？ コツ5・間違えやすい表現12・漢字12・練習問題12問を1ページで確認。',
      tabListLabel: 'ステップアップガイドの切り替え',
      tabTips: '🧭 5つのコツ',
      tabMistakes: '⚠️ 間違えやすい表現 12',
      tabKanji: '漢 漢字・同形異義語 12',
      tabQuiz: '✏️ ミニ練習 12問',
      tipsLead: '初級から中級へ進むときに、まず意識したい5つのポイント。それぞれに「練習アクション」と「よくあるつまずき」があります。',
      mistakesLead: '韓国語話者が初級→中級でつまずきやすい12組。NG→OKの形と理由で確認しましょう。',
      kanjiLead: '同じ漢字（同形）なのに日韓で意味が違う12語。誤解すると困るものを優先しました。',
      readingsTitle: '🔤 読み間違い注意の漢字 6',
      readingsLead: '同じ漢字でも、読み方で意味が変わる言葉です。',
      quizLead: '全12問（4択）。選択肢を押すと、すぐに正解と解説が出ます。全部答えたらスコアを確認して、やり直しもできます。',
      tipPoints: '🔑 見るポイント',
      tipPitfall: '⚠️ よくあるつまずき',
      tipAction: '✏️ 具体的な練習アクション',
      whyLabel: 'なぜズレる？',
      pointLabel: '💡 ひとことポイント',
      jaMeanLabel: '日本語では',
      koMeanLabel: '韓国語では',
      koWordLabel: '同じ字の韓国語',
      exampleLabel: '例文',
      catHyogen: '表現の選び方',
      catJoshi: '助詞・やりもらい・縮約',
      catKanji: '漢字・同形異義語',
      qCountSuffix: '問',
      qNum: 'Q{n}',
      correct: '⭕ 正解！',
      wrong: '❌ ざんねん…',
      answerPrefix: '正解：',
      expLabel: '解説',
      scoreLabel: '正解 {c} / 12（回答 {answered}問）',
      allDone: '🎉 全部答えたね！ 正解 {c} / 12',
      resetQuiz: '🔄 やり直す',
      loading: '読み込み中…',
      loadError: 'ステップアップガイドのデータを読み込めませんでした。ページを再読み込みしてください。'
    },
    ko: {
      docTitle: '🌉 초급→중급 스텝업 가이드',
      h1Text: '초급→중급 스텝업 가이드',
      introLead: '초급을 마쳤다면 다음에는 무엇을 조심할까요? 요령 5가지·헷갈리기 쉬운 표현 12·한자 12·연습 문제 12문을 한 페이지에서 확인.',
      tabListLabel: '스텝업 가이드 전환',
      tabTips: '🧭 요령 5가지',
      tabMistakes: '⚠️ 헷갈리기 쉬운 표현 12',
      tabKanji: '漢 헷갈리기 쉬운 한자 12',
      tabQuiz: '✏️ 미니 연습 12문',
      tipsLead: '초급에서 중급으로 넘어갈 때 먼저 의식하고 싶은 5가지 포인트입니다. 각각 「연습 액션」과 「자주 하는 실수」가 있습니다.',
      mistakesLead: '한국어 화자가 초급→중급에서 자주 넘어지는 12쌍입니다. NG→OK 형태와 이유로 확인합시다.',
      kanjiLead: '같은 한자(동형)인데 한일 간 뜻이 다른 12단어입니다. 오해하면 곤란한 것을 우선했습니다.',
      readingsTitle: '🔤 읽기 주의 한자 6',
      readingsLead: '같은 한자라도 읽기에 따라 뜻이 달라지는 말입니다.',
      quizLead: '전체 12문(4지선다). 선택지를 누르면 바로 정답과 해설이 나옵니다. 다 풀고 나면 점수를 확인하고 다시 도전할 수도 있습니다.',
      tipPoints: '🔑 볼 포인트',
      tipPitfall: '⚠️ 자주 하는 실수',
      tipAction: '✏️ 구체적인 연습 액션',
      whyLabel: '왜 어긋날까?',
      pointLabel: '💡 한마디 포인트',
      jaMeanLabel: '일본어에서는',
      koMeanLabel: '한국어에서는',
      koWordLabel: '같은 글자의 한국어',
      exampleLabel: '예문',
      catHyogen: '표현 선택',
      catJoshi: '조사·주고받기·축약',
      catKanji: '한자·동형이의어',
      qCountSuffix: '문',
      qNum: 'Q{n}',
      correct: '⭕ 정답!',
      wrong: '❌ 아쉬워요…',
      answerPrefix: '정답: ',
      expLabel: '해설',
      scoreLabel: '정답 {c} / 12 (응답 {answered}문)',
      allDone: '🎉 모두 풀었습니다! 정답 {c} / 12',
      resetQuiz: '🔄 다시 하기',
      loading: '불러오는 중…',
      loadError: '스텝업 가이드 데이터를 불러오지 못했습니다. 페이지를 새로고침해 주세요.'
    }
  };

  function lang() {
    try {
      if (window.SiteI18n && window.SiteI18n.current) {
        return window.SiteI18n.current() === 'ko' ? 'ko' : 'ja';
      }
    } catch (e) {}
    try {
      if (localStorage.getItem('site:lang') === 'ko') return 'ko';
    } catch (e) {}
    return 'ja';
  }
  function t(k) {
    var d = T[lang()] || T.ja;
    return d[k] != null ? d[k] : (T.ja[k] != null ? T.ja[k] : k);
  }
  function fmt(s, o) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; });
  }
  function el(id) { return document.getElementById(id); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function pick(o, base) {
    return o[base + (lang() === 'ko' ? 'Ko' : 'Ja')] || '';
  }
  function hasHangul(s) { return /[\uac00-\ud7af]/.test(String(s || '')); }

  /* ---- 上部の見出し（i18n.js の対象外なので自前で切替） ---- */
  function updateIntro() {
    var titleEl = el('su-title');
    var leadEl = el('su-lead');
    if (titleEl) titleEl.textContent = t('h1Text');
    if (leadEl) leadEl.textContent = t('introLead');
    document.title = t('docTitle') + ' | ' + (lang() === 'ko' ? '일본어 레슨' : '日本語レッスン');
  }

  /* ---- 骨組み ---- */
  function shellHtml() {
    var tabs = TABS.map(function (k) {
      var on = state.tab === k;
      return '<button type="button" class="tab su-tab' + (on ? ' active' : '') + '" role="tab" id="su-tab-' + k + '"' +
        ' data-tab="' + k + '" aria-controls="su-panel-' + k + '" aria-selected="' + (on ? 'true' : 'false') + '"' +
        ' tabindex="' + (on ? '0' : '-1') + '">' + esc(t('tab' + k.charAt(0).toUpperCase() + k.slice(1))) + '</button>';
    }).join('');

    return '' +
      '<div class="su-tabs-wrap">' +
        '<div class="tabs su-tabs" role="tablist" aria-label="' + esc(t('tabListLabel')) + '">' + tabs + '</div>' +
      '</div>' +

      '<section class="panel' + (state.tab === 'tips' ? ' active' : '') + '" id="su-panel-tips" role="tabpanel" aria-labelledby="su-tab-tips" aria-hidden="' + (state.tab === 'tips' ? 'false' : 'true') + '">' +
        '<p class="su-panel-lead">' + esc(t('tipsLead')) + '</p>' +
        '<div id="su-tips-list" class="su-list"></div>' +
      '</section>' +

      '<section class="panel' + (state.tab === 'mistakes' ? ' active' : '') + '" id="su-panel-mistakes" role="tabpanel" aria-labelledby="su-tab-mistakes" aria-hidden="' + (state.tab === 'mistakes' ? 'false' : 'true') + '">' +
        '<p class="su-panel-lead">' + esc(t('mistakesLead')) + '</p>' +
        '<div id="su-mistakes-list" class="su-list"></div>' +
      '</section>' +

      '<section class="panel' + (state.tab === 'kanji' ? ' active' : '') + '" id="su-panel-kanji" role="tabpanel" aria-labelledby="su-tab-kanji" aria-hidden="' + (state.tab === 'kanji' ? 'false' : 'true') + '">' +
        '<p class="su-panel-lead">' + esc(t('kanjiLead')) + '</p>' +
        '<div id="su-kanji-grid" class="su-kanji-grid"></div>' +
        '<h2 class="su-sub-title" id="su-readings-title">' + esc(t('readingsTitle')) + '</h2>' +
        '<p class="su-panel-lead">' + esc(t('readingsLead')) + '</p>' +
        '<div id="su-readings-grid" class="su-readings-grid"></div>' +
      '</section>' +

      '<section class="panel' + (state.tab === 'quiz' ? ' active' : '') + '" id="su-panel-quiz" role="tabpanel" aria-labelledby="su-tab-quiz" aria-hidden="' + (state.tab === 'quiz' ? 'false' : 'true') + '">' +
        '<p class="su-panel-lead">' + esc(t('quizLead')) + '</p>' +
        '<div class="card su-quiz-bar">' +
          '<div class="su-score" id="su-score" aria-live="polite"></div>' +
          '<button type="button" class="su-reset" id="su-reset">' + esc(t('resetQuiz')) + '</button>' +
        '</div>' +
        '<div id="su-quiz-list"></div>' +
      '</section>';
  }

  /* ---- 1. 5つのコツ ---- */
  function tipHtml(tip, i) {
    var keys = (tip.keys || []).map(function (k) {
      var text = lang() === 'ko' ? k.ko : k.ja;
      return '<li>' + rubyHtml(text) + '</li>';
    }).join('');
    return '' +
      '<article class="card su-tip" id="' + esc(tip.id) + '">' +
        '<div class="su-tip-head">' +
          '<span class="su-num" aria-hidden="true">' + pad2(i + 1) + '</span>' +
          '<h2 class="su-tip-title"><span class="su-tip-ico" aria-hidden="true">' + esc(tip.icon) + '</span> ' + rubyHtml(pick(tip, 'title')) + '</h2>' +
        '</div>' +
        '<p class="su-tip-lead">' + rubyHtml(pick(tip, 'lead')) + '</p>' +
        (keys ? '<div class="su-keys-wrap"><span class="su-lbl su-lbl-key">' + esc(t('tipPoints')) + '</span><ul class="su-keys">' + keys + '</ul></div>' : '') +
        '<div class="su-box su-box-pitfall"><span class="su-lbl">' + esc(t('tipPitfall')) + '</span><p>' + rubyHtml(pick(tip, 'pitfall')) + '</p></div>' +
        '<div class="su-box su-box-action"><span class="su-lbl">' + esc(t('tipAction')) + '</span><p>' + rubyHtml(pick(tip, 'action')) + '</p></div>' +
      '</article>';
  }

  /* ---- 2. 間違えやすい表現 12 ---- */
  function mistakeHtml(m, i) {
    return '' +
      '<article class="card su-mistake" id="' + esc(m.id) + '">' +
        '<div class="su-m-head">' +
          '<span class="su-num" aria-hidden="true">' + pad2(i + 1) + '</span>' +
          '<h2 class="su-m-title">' + rubyHtml(pick(m, 'label')) + '</h2>' +
        '</div>' +
        '<div class="su-ng"><span class="su-mark" aria-hidden="true">✗</span><p class="su-sent"><span class="sr-only">NG: </span>' + rubyHtml(m.ng) + '</p></div>' +
        '<div class="su-ok"><span class="su-mark" aria-hidden="true">○</span><p class="su-sent"><span class="sr-only">OK: </span>' + rubyHtml(m.ok) + '</p></div>' +
        '<p class="su-why"><b class="su-why-lbl">' + esc(t('whyLabel')) + '</b><br>' + rubyHtml(pick(m, 'why')) + '</p>' +
        '<p class="su-point"><span class="su-point-lbl">' + esc(t('pointLabel')) + '</span> ' + rubyHtml(pick(m, 'point')) + '</p>' +
      '</article>';
  }

  /* ---- 3. 漢字・同形異義語 12 + 読み注意 6 ---- */
  function kanjiHtml(k) {
    var L = lang();
    var mean = L === 'ko' ? k.koMean : k.jaMean;
    var note = L === 'ko' ? k.noteKo : k.noteJa;
    var koSense = L === 'ko' ? k.koWordKo : k.koWordJa;
    return '' +
      '<article class="card su-kcard" id="' + esc(k.id) + '">' +
        '<div class="su-khead">' +
          '<div class="su-kword"><strong lang="ja">' + esc(k.word) + '</strong><span>' + esc(k.reading) + '</span></div>' +
          '<div class="su-kko"><span class="su-kko-lbl">' + esc(t('koWordLabel')) + '</span>' +
            '<strong lang="ko">' + esc(k.koWord) + '</strong>' +
            '<span class="su-kko-sense">' + esc(koSense) + '</span></div>' +
        '</div>' +
        '<p class="su-kmean"><b class="su-klbl">' + esc(t('jaMeanLabel')) + '</b> ' + esc(mean) + '</p>' +
        '<div class="su-kex"><span class="su-kex-lbl">' + esc(t('exampleLabel')) + '</span>' +
          '<p class="su-kex-ja" lang="ja">' + rubyHtml(k.exampleJa) + '</p>' +
          '<p class="su-kex-ko" lang="ko">' + esc(k.exampleKo) + '</p></div>' +
        '<p class="su-knote"><span aria-hidden="true">💡</span> ' + esc(note) + '</p>' +
      '</article>';
  }
  function readingHtml(r) {
    var L = lang();
    return '' +
      '<article class="card su-rcard" id="' + esc(r.id) + '">' +
        '<div class="su-rhead"><strong class="su-rword" lang="ja">' + esc(r.word) + '</strong>' +
          '<span class="su-rread">' + esc(r.reading) + '</span></div>' +
        '<p class="su-rmean">' + esc(L === 'ko' ? r.koMean : r.jaMean) + '</p>' +
        '<p class="su-rnote"><span aria-hidden="true">💡</span> ' + esc(L === 'ko' ? r.noteKo : r.noteJa) + '</p>' +
      '</article>';
  }

  /* ---- 4. ミニ練習 12問 ---- */
  function quizIndex(q) {
    for (var i = 0; i < DATA.quiz.length; i++) if (DATA.quiz[i].id === q.id) return i;
    return 0;
  }
  function questionHtml(q) {
    var L = lang();
    var n = quizIndex(q) + 1;
    var picked = quiz.picked[q.id];
    var answered = (picked !== undefined && picked !== null);
    var correct = answered && picked === q.answer;
    var catLabel = q.cat === 'hyogen' ? t('catHyogen') : (q.cat === 'joshi' ? t('catJoshi') : t('catKanji'));

    var opts = q.choices.map(function (c, i) {
      var cls = 'su-choice';
      if (answered) {
        if (i === q.answer) cls += ' is-correct';
        else if (i === picked) cls += ' is-wrong';
      }
      var la = hasHangul(c) ? ' lang="ko"' : '';
      return '<button type="button" class="' + cls + '" data-q="' + esc(q.id) + '" data-i="' + i + '"' +
        (answered ? ' disabled' : '') + ' aria-pressed="' + (picked === i ? 'true' : 'false') + '">' +
        '<span class="su-choice-n" aria-hidden="true">' + 'ABCD'.charAt(i) + '</span>' +
        '<span class="su-choice-txt"' + la + '>' + rubyHtml(c) + '</span></button>';
    }).join('');

    var res = '';
    if (answered) {
      var head = correct ? t('correct') : (t('wrong') + '　' + t('answerPrefix') + q.choices[q.answer]);
      var exp = L === 'ko' ? q.expKo : q.expJa;
      res = '<div class="su-result ' + (correct ? 'ok' : 'ng') + '" role="status">' +
        '<span class="su-result-head">' + esc(head) + '</span>' +
        '<span class="su-exp"><b class="su-exp-lbl">' + esc(t('expLabel')) + '</b> ' + rubyHtml(exp) + '</span>' +
      '</div>';
    }

    return '' +
      '<article class="card su-q" id="' + esc(q.id) + '">' +
        '<div class="su-q-head">' +
          '<span class="su-q-num">' + esc(fmt(t('qNum'), { n: n })) + '</span>' +
          '<span class="su-q-tag">' + esc(catLabel) + '</span>' +
        '</div>' +
        '<p class="su-q-text" lang="ja">' + rubyHtml(q.qJa) + '</p>' +
        (L === 'ko' ? '<p class="su-q-trans" lang="ko">' + esc(q.qKo) + '</p>' : '') +
        '<div class="su-choices">' + opts + '</div>' +
        res +
      '</article>';
  }
  function quizListHtml() {
    var cats = ['hyogen', 'joshi', 'kanji'];
    var labels = { hyogen: t('catHyogen'), joshi: t('catJoshi'), kanji: t('catKanji') };
    var out = '';
    cats.forEach(function (key) {
      var qs = DATA.quiz.filter(function (q) { return q.cat === key; });
      if (!qs.length) return;
      out += '<h2 class="su-q-cat">' + esc(labels[key]) + ' <span>' + qs.length + esc(t('qCountSuffix')) + '</span></h2>';
      out += qs.map(questionHtml).join('');
    });
    return out;
  }
  function scoreHtml() {
    var total = DATA.quiz.length;
    var answered = 0, correct = 0;
    DATA.quiz.forEach(function (q) {
      var p = quiz.picked[q.id];
      if (p !== undefined && p !== null) {
        answered++;
        if (p === q.answer) correct++;
      }
    });
    var txt = fmt(t('scoreLabel'), { c: correct, answered: answered });
    var html = '<span class="su-score-main">' + esc(txt) + '</span>';
    if (answered === total) html += '<span class="su-all-done">' + esc(fmt(t('allDone'), { c: correct })) + '</span>';
    return html;
  }

  /* ---- 描画 ---- */
  function renderAll() {
    if (!app || !DATA) return;
    updateIntro();
    app.innerHTML = shellHtml();
    el('su-tips-list').innerHTML = DATA.tips.map(tipHtml).join('');
    el('su-mistakes-list').innerHTML = DATA.mistakes.map(mistakeHtml).join('');
    el('su-kanji-grid').innerHTML = DATA.kanji.map(kanjiHtml).join('');
    el('su-readings-grid').innerHTML = DATA.readings.map(readingHtml).join('');
    el('su-quiz-list').innerHTML = quizListHtml();
    el('su-score').innerHTML = scoreHtml();
  }

  function setTab(name, withUi) {
    if (TABS.indexOf(name) < 0) return;
    state.tab = name;
    if (!app) return;
    var tabs = app.querySelectorAll('.su-tab');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-tab') === name;
      tabs[i].classList.toggle('active', on);
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[i].setAttribute('tabindex', on ? '0' : '-1');
    }
    TABS.forEach(function (k) {
      var p = el('su-panel-' + k);
      if (!p) return;
      var on = k === name;
      p.classList.toggle('active', on);
      p.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    if (withUi !== false) {
      try { if (window.history && history.replaceState) history.replaceState(null, '', '#' + name); } catch (e) {}
      try {
        var top = app.getBoundingClientRect().top + (window.pageYOffset || 0) - 8;
        if ((window.pageYOffset || 0) > top) window.scrollTo(0, top);
      } catch (e) {}
    }
  }

  function closestEl(node, sel) {
    while (node && node !== document) {
      if (node.nodeType === 1 && node.matches && node.matches(sel)) return node;
      node = node.parentNode;
    }
    return null;
  }

  function onClick(ev) {
    var tabBtn = closestEl(ev.target, '[data-tab]');
    if (tabBtn && app.contains(tabBtn)) { setTab(tabBtn.getAttribute('data-tab'), true); return; }

    if (closestEl(ev.target, '#su-reset')) {
      quiz.picked = {};
      renderAll();
      var p = el('su-panel-quiz');
      if (p && p.scrollIntoView) {
        try { p.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { try { p.scrollIntoView(); } catch (e2) {} }
      }
      return;
    }

    var ch = closestEl(ev.target, '.su-choice');
    if (ch && !ch.disabled) {
      var qid = ch.getAttribute('data-q');
      var idx = parseInt(ch.getAttribute('data-i'), 10);
      if (quiz.picked[qid] === undefined) {
        quiz.picked[qid] = idx;
        renderAll();
      }
    }
  }

  function onKeydown(ev) {
    var tabBtn = closestEl(ev.target, '.su-tab');
    if (!tabBtn) return;
    var key = ev.key;
    if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
    ev.preventDefault();
    var cur = TABS.indexOf(tabBtn.getAttribute('data-tab'));
    var next = cur;
    if (key === 'ArrowRight') next = (cur + 1) % TABS.length;
    else if (key === 'ArrowLeft') next = (cur - 1 + TABS.length) % TABS.length;
    else if (key === 'Home') next = 0;
    else if (key === 'End') next = TABS.length - 1;
    setTab(TABS[next], true);
    var nb = el('su-tab-' + TABS[next]);
    if (nb) nb.focus();
  }

  function init() {
    app = el('su-app');
    if (!app) return;
    var hash = String(window.location.hash || '').replace('#', '');
    if (TABS.indexOf(hash) >= 0) state.tab = hash;
    app.addEventListener('click', onClick);
    app.addEventListener('keydown', onKeydown);
    app.innerHTML = '<div class="card su-loading">' + esc(t('loading')) + '</div>';
    updateIntro();

    Site.loadJSON('data/step-up.json').then(function (data) {
      DATA = data;
      renderAll();
      setTab(state.tab, false);
    }).catch(function () {
      app.innerHTML = '<div class="card su-loading">' + esc(t('loadError')) + '</div>';
    });

    document.addEventListener('site:langchange', function () {
      if (DATA) renderAll();
      else updateIntro();
    });
    window.addEventListener('storage', function (e) {
      if (e && e.key === 'site:lang' && DATA) renderAll();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
