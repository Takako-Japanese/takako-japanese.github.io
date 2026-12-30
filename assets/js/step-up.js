/* ============================================================
   日本語レッスン — 🌉 初級→中級 ステップアップガイド（/levels/step-up.html）
   ・data/step-up.json を読み込んで描画
   ・6タブ：🧭 5つのコツ／⚠️ 間違えやすい表現12／漢 漢字・同形異義語12／✏️ ミニ練習12問／📖 やさしいコラム4／💬 会話練習トピック10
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
  var state = { tab: 'tips', speakCat: 'all', colOpen: {}, spkOpen: {} };
  var quiz = { picked: {} }; /* qid -> 選んだ選択肢のインデックス */
  var app = null;
  var TABS = ['tips', 'mistakes', 'kanji', 'quiz', 'columns', 'speaking'];

  var T = {
    ja: {
      docTitle: '🌉 初級→中級 ステップアップガイド',
      h1Text: '初級→中級 ステップアップガイド',
      introLead: '初級を終えたら、次に何に気をつける？ コツ5・間違えやすい表現12・漢字12・練習問題12問・やさしいコラム4本・会話練習トピック10を1ページで確認。',
      tabListLabel: 'ステップアップガイドの切り替え',
      tabTips: '🧭 5つのコツ',
      tabMistakes: '⚠️ 間違えやすい表現 12',
      tabKanji: '漢 漢字・同形異義語 12',
      tabQuiz: '✏️ ミニ練習 12問',
      tabColumns: '📖 やさしいコラム',
      tabSpeaking: '💬 会話練習トピック',
      columnsLead: '初級を終えたばかりでも無理なく読める、350〜450字のやさしいミニコラム4本。〜から／ので・〜てしまう・〜ように・〜やすい／にくい など、中級で使う表現が自然に入っています。',
      speakingLead: '「結論 → 理由 → ひとこと」の順で、2〜3文続けて話す練習に使える10テーマ。使えるつなぎ言葉と回答例を見ながら、自分のことばで話してみましょう。',
      colFocus: '🔑 注目の表現',
      colChars: '約{n}字',
      colVocab: '📚 重要語彙 5語',
      colCheck: '✅ 内容チェック',
      colTalk: '💬 話してみよう',
      showAnswer: '答えを見る',
      hideAnswer: '答えをとじる',
      showModel: '💡 回答例を見る',
      hideModel: '💡 回答例をとじる',
      modelLabel: '回答例',
      startersLabel: '🔗 使えるつなぎ言葉',
      followLabel: '➕ 追加の質問',
      speakFilterLabel: 'カテゴリで絞り込み',
      speakAll: 'すべて',
      speakCount: '{n}テーマ',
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
      introLead: '초급을 마쳤다면 다음에는 무엇을 조심할까요? 요령 5가지·헷갈리기 쉬운 표현 12·한자 12·연습 문제 12문·쉬운 칼럼 4편·회화 연습 토픽 10을 한 페이지에서 확인.',
      tabListLabel: '스텝업 가이드 전환',
      tabTips: '🧭 요령 5가지',
      tabMistakes: '⚠️ 헷갈리기 쉬운 표현 12',
      tabKanji: '漢 헷갈리기 쉬운 한자 12',
      tabQuiz: '✏️ 미니 연습 12문',
      tabColumns: '📖 쉬운 칼럼',
      tabSpeaking: '💬 회화 연습 토픽',
      columnsLead: '초급을 막 끝낸 분도 부담 없이 읽을 수 있는 350~450자 분량의 쉬운 미니 칼럼 4편. 「~から／ので」「~てしまう」「~ように」「~やすい／にくい」 등 중급 표현이 자연스럽게 들어 있습니다.',
      speakingLead: '「결론 → 이유 → 한마디」 순서로 2~3문장 이어서 말하는 연습에 바로 쓸 수 있는 10테마. 이어 말하기 표현과 모범 답안을 보면서 내 이야기로 말해 봅시다.',
      colFocus: '🔑 주목 표현',
      colChars: '약 {n}자',
      colVocab: '📚 중요 어휘 5개',
      colCheck: '✅ 내용 확인',
      colTalk: '💬 말해 봅시다',
      showAnswer: '답 보기',
      hideAnswer: '답 닫기',
      showModel: '💡 모범 답안 보기',
      hideModel: '💡 모범 답안 닫기',
      modelLabel: '모범 답안',
      startersLabel: '🔗 쓸 수 있는 이어 말하기 표현',
      followLabel: '➕ 추가 질문',
      speakFilterLabel: '카테고리로 좁히기',
      speakAll: '전체',
      speakCount: '{n}테마',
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
      '</section>' +

      '<section class="panel' + (state.tab === 'columns' ? ' active' : '') + '" id="su-panel-columns" role="tabpanel" aria-labelledby="su-tab-columns" aria-hidden="' + (state.tab === 'columns' ? 'false' : 'true') + '">' +
        '<p class="su-panel-lead">' + esc(t('columnsLead')) + '</p>' +
        '<div id="su-columns-list" class="su-list"></div>' +
      '</section>' +

      '<section class="panel' + (state.tab === 'speaking' ? ' active' : '') + '" id="su-panel-speaking" role="tabpanel" aria-labelledby="su-tab-speaking" aria-hidden="' + (state.tab === 'speaking' ? 'false' : 'true') + '">' +
        '<p class="su-panel-lead">' + esc(t('speakingLead')) + '</p>' +
        '<div class="su-spk-filter">' +
          '<div class="su-cat-chips" id="su-speak-chips" role="group" aria-label="' + esc(t('speakFilterLabel')) + '"></div>' +
          '<span class="su-cat-count" id="su-speak-count" aria-live="polite"></span>' +
        '</div>' +
        '<div id="su-speak-list" class="su-list"></div>' +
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

  /* ---- 5. やさしいコラム 4本 ---- */
  function columnHtml(c, i) {
    var L = lang();
    var focus = (c.focusGrammar || []).map(function (g) {
      var ja = typeOf(g) === 'string' ? g : g.ja;
      var ko = typeOf(g) === 'string' ? '' : (g.ko || '');
      return '<li class="su-focus-item"><span class="su-focus-ja" lang="ja">' + esc(ja) + '</span>' +
        (L === 'ko' && ko ? '<span class="su-focus-ko" lang="ko">' + esc(ko) + '</span>' : '') + '</li>';
    }).join('');
    var paras = (c.paragraphs || []).map(function (p) {
      return '<p lang="ja">' + rubyHtml(p) + '</p>';
    }).join('');
    var vocab = (c.vocab || []).map(function (v) {
      return '<li class="su-vitem">' +
        '<span class="su-vhead"><span class="su-vword" lang="ja">' + esc(v.word) + '</span>' +
        '<span class="su-vread">' + esc(v.reading) + '</span></span>' +
        '<span class="su-vmean">' + esc(L === 'ko' ? v.ko : v.meaningJa) + '</span></li>';
    }).join('');
    var q = c.checkQ || {};
    var open = !!state.colOpen[c.id];
    var ans = '<div class="su-answer" id="su-col-a-' + esc(c.id) + '"' + (open ? '' : ' hidden') + '>' +
      '<p class="su-answer-ja" lang="ja">' + rubyHtml(q.aJa || '') + '</p>' +
      (L === 'ko' && q.aKo ? '<p class="su-answer-ko" lang="ko">' + esc(q.aKo) + '</p>' : '') +
    '</div>';
    var tq = c.talkQ || {};

    return '' +
      '<article class="card su-col" id="' + esc(c.id) + '">' +
        '<div class="su-col-head">' +
          '<span class="su-num" aria-hidden="true">' + pad2(i + 1) + '</span>' +
          '<div class="su-col-titles">' +
            '<h2 class="su-col-title">' + rubyHtml(pick(c, 'title')) + '</h2>' +
            '<div class="su-col-meta">' +
              '<span class="su-badge su-badge-lv">' + esc(c.levelTag || '') + '</span>' +
              '<span class="su-badge su-badge-ch">' + esc(fmt(t('colChars'), { n: c.chars || 0 })) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        (focus ? '<div class="su-col-focus"><span class="su-lbl su-lbl-key">' + esc(t('colFocus')) + '</span><ul class="su-focus-list">' + focus + '</ul></div>' : '') +
        '<div class="su-col-body">' + paras + '</div>' +
        (vocab ? '<div class="su-col-vocab"><h3 class="su-col-h">' + esc(t('colVocab')) + '</h3><ul class="su-vlist">' + vocab + '</ul></div>' : '') +
        '<div class="su-col-check">' +
          '<span class="su-lbl su-lbl-key">' + esc(t('colCheck')) + '</span>' +
          '<p class="su-col-q" lang="ja">' + rubyHtml(q.qJa || '') + '</p>' +
          (L === 'ko' && q.qKo ? '<p class="su-col-q-ko" lang="ko">' + esc(q.qKo) + '</p>' : '') +
          '<button type="button" class="su-reveal" data-col-ans="' + esc(c.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="su-col-a-' + esc(c.id) + '">' + esc(t(open ? 'hideAnswer' : 'showAnswer')) + '</button>' +
          ans +
        '</div>' +
        '<div class="su-col-talk">' +
          '<span class="su-lbl su-lbl-key">' + esc(t('colTalk')) + '</span>' +
          '<p class="su-col-talk-ja" lang="ja">' + rubyHtml(tq.ja || '') + '</p>' +
          (L === 'ko' && tq.ko ? '<p class="su-col-talk-ko" lang="ko">' + esc(tq.ko) + '</p>' : '') +
        '</div>' +
      '</article>';
  }
  function typeOf(x) { return typeof x; }
  function renderColumns() {
    var list = el('su-columns-list');
    if (list && DATA) list.innerHTML = DATA.columns.map(columnHtml).join('');
  }

  /* ---- 6. 会話練習トピック 10 ---- */
  function speakCatLabel(cat) {
    var cs = DATA.speakingCats || [];
    for (var i = 0; i < cs.length; i++) {
      if (cs[i].id === cat) return lang() === 'ko' ? cs[i].labelKo : cs[i].labelJa;
    }
    return '';
  }
  function speakFiltered() {
    return DATA.speaking.filter(function (s) {
      return state.speakCat === 'all' || s.cat === state.speakCat;
    });
  }
  function speakingChipsHtml() {
    var cats = [{ id: 'all', label: t('speakAll') }].concat((DATA.speakingCats || []).map(function (c) {
      return { id: c.id, label: lang() === 'ko' ? c.labelKo : c.labelJa };
    }));
    return cats.map(function (c) {
      var on = state.speakCat === c.id;
      return '<button type="button" class="su-cat' + (on ? ' active' : '') + '" data-speak-cat="' + esc(c.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(c.label) + '</button>';
    }).join('');
  }
  function speakingHtml(s) {
    var L = lang();
    var num = 0;
    for (var i = 0; i < DATA.speaking.length; i++) if (DATA.speaking[i].id === s.id) { num = i + 1; break; }
    var open = !!state.spkOpen[s.id];
    var starters = (s.starters || []).map(function (st) {
      var ja = typeof st === 'string' ? st : st.ja;
      var ko = typeof st === 'string' ? '' : (st.ko || '');
      return '<li class="su-starter"><span class="su-starter-ja" lang="ja">' + rubyHtml(ja) + '</span>' +
        (L === 'ko' && ko ? '<span class="su-starter-ko" lang="ko">' + esc(ko) + '</span>' : '') + '</li>';
    }).join('');
    var catLabel = speakCatLabel(s.cat);
    return '' +
      '<article class="card su-spk" id="' + esc(s.id) + '">' +
        '<div class="su-spk-head">' +
          '<span class="su-num" aria-hidden="true">' + pad2(num) + '</span>' +
          '<div class="su-spk-titles">' +
            (catLabel ? '<span class="su-spk-cat">' + esc(catLabel) + '</span>' : '') +
            '<h2 class="su-spk-title">' + rubyHtml(pick(s, 'title')) + '</h2>' +
          '</div>' +
        '</div>' +
        '<p class="su-spk-q" lang="ja">' + rubyHtml(s.questionJa) + '</p>' +
        (L === 'ko' && s.questionKo ? '<p class="su-spk-q-ko" lang="ko">' + esc(s.questionKo) + '</p>' : '') +
        (starters ? '<div class="su-starters"><span class="su-lbl su-lbl-key">' + esc(t('startersLabel')) + '</span><ul class="su-starter-list">' + starters + '</ul></div>' : '') +
        '<button type="button" class="su-reveal" data-spk-model="' + esc(s.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="su-spk-m-' + esc(s.id) + '">' + esc(t(open ? 'hideModel' : 'showModel')) + '</button>' +
        '<div class="su-model" id="su-spk-m-' + esc(s.id) + '"' + (open ? '' : ' hidden') + '>' +
          '<span class="su-lbl su-lbl-key">' + esc(t('modelLabel')) + '</span>' +
          '<p class="su-model-ja" lang="ja">' + rubyHtml(s.modelJa) + '</p>' +
          (L === 'ko' && s.modelKo ? '<p class="su-model-ko" lang="ko">' + esc(s.modelKo) + '</p>' : '') +
        '</div>' +
        '<div class="su-follow">' +
          '<span class="su-lbl">' + esc(t('followLabel')) + '</span>' +
          '<p class="su-follow-ja" lang="ja">' + rubyHtml(s.followUpJa) + '</p>' +
          (L === 'ko' && s.followUpKo ? '<p class="su-follow-ko" lang="ko">' + esc(s.followUpKo) + '</p>' : '') +
        '</div>' +
      '</article>';
  }
  function speakListHtml() {
    return speakFiltered().map(speakingHtml).join('');
  }
  function renderSpeaking() {
    var chips = el('su-speak-chips');
    if (chips) chips.innerHTML = speakingChipsHtml();
    var list = el('su-speak-list');
    if (list) list.innerHTML = speakListHtml();
    var cnt = el('su-speak-count');
    if (cnt) cnt.textContent = fmt(t('speakCount'), { n: speakFiltered().length });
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
    renderColumns();
    renderSpeaking();
  }
  function refocus(sel) {
    try {
      var node = app && app.querySelector(sel);
      if (node && node.focus) node.focus();
    } catch (e) {}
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
      return;
    }

    var ansBtn = closestEl(ev.target, '[data-col-ans]');
    if (ansBtn && app.contains(ansBtn)) {
      var cid = ansBtn.getAttribute('data-col-ans');
      state.colOpen[cid] = !state.colOpen[cid];
      renderColumns();
      refocus('[data-col-ans="' + cid + '"]');
      return;
    }

    var modBtn = closestEl(ev.target, '[data-spk-model]');
    if (modBtn && app.contains(modBtn)) {
      var sid = modBtn.getAttribute('data-spk-model');
      state.spkOpen[sid] = !state.spkOpen[sid];
      renderSpeaking();
      refocus('[data-spk-model="' + sid + '"]');
      return;
    }

    var catBtn = closestEl(ev.target, '[data-speak-cat]');
    if (catBtn && app.contains(catBtn)) {
      state.speakCat = catBtn.getAttribute('data-speak-cat');
      renderSpeaking();
      refocus('[data-speak-cat="' + state.speakCat + '"]');
      return;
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
