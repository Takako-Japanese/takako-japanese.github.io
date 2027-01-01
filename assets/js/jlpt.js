/* ============================================================
   日本語レッスン — JLPT 予想試験問題（N3・N2・N1）
   ・data/jlpt-practice.json の exams[] を読み込んで描画
     例：exam-2027-01「2027年 予想試験問題1」。exams に 2・3… を
     追加するだけで、全体問題のセット一覧・カテゴリー別の回フィルターに
     自動で並ぶ。
   ・表示切替：全体問題（模擬セット一覧 → 通し演習／まとめて採点）
               カテゴリー別（文字・語彙／文法／読解／間違えた問題だけ）
   ・成績はこの端末の localStorage「jlpt:practice:v1」に保存
   ・UI 言語は SiteI18n（한국어 / 日本語）。問題文・選択肢は常に日本語。
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  if (!Site) return;
  var esc = Site.esc;
  var STORAGE_KEY = 'jlpt:practice:v1';
  var LEVELS = ['N3', 'N2', 'N1'];
  var PARTS = ['vocab', 'grammar', 'reading'];
  var CATS = ['vocab', 'grammar', 'reading', 'wrong'];

  /* ---- 画面文言（ja / ko） ---- */
  var T = {
    ja: {
      viewFull: '📝 全体問題',
      viewCat: '📚 カテゴリー別',
      viewCatSub: '文字・語彙／文法／読解',
      modeMock: 'まとめて採点（模擬モード）',
      modeStudy: '1問ずつ演習（即解説）',
      examListTitle: '予想試験問題セット',
      examListSub: '本試験のように 文字・語彙 → 文法 → 読解 を通しで解きます',
      moreExamsNote: '※新しい回（予想試験問題2・3・4・5・6…）が追加されると、ここに自動で並びます。',
      taking: '挑戦する',
      resume: '続きから',
      answered: '回答済み',
      accuracy: '正答率',
      wrongCount: '間違えた問題',
      reset: 'このレベルの記録をリセット',
      resetConfirm: 'このレベル（{lv}）の回答と正誤の記録をすべて消しますか？',
      levelProgress: '{lv} の記録（全{total}問）',
      filterExam: '予想試験問題で絞り込み',
      filterCat: 'カテゴリー',
      allExams: '全回',
      catVocab: '文字・語彙',
      catGrammar: '文法',
      catReading: '読解',
      catWrong: '間違えた問題だけ',
      catGrammarSub: '★含む',
      studyCounter: '第 {n} 問 / {total} 問',
      prev: '← 前の問題',
      next: '次の問題 →',
      backToFirst: '最初の問題へ ↺',
      retryQ: 'もう一度解く',
      correct: '正解！',
      incorrect: '不正解…',
      unanswered: '未解答',
      correctIs: '正解：{n}',
      explanation: '解説',
      notes: '語注・メモ',
      complete: '完成文',
      navigator: '問題番号（タップで移動）',
      scoreBtn: 'まとめて採点する',
      scoreConfirm: '未解答の問題があります。このまま採点しますか？',
      scoredCount: '回答済み',
      resultTitle: '採点結果',
      scoreOf: '{t}問中 {c}問正解',
      rate: '正答率',
      sectionScores: '分野別スコア',
      mockRetry: 'もう一度受ける',
      reviewWrong: '間違えた問題を復習する',
      noWrong: '全問正解です！🎉',
      emptyWrong: '間違えた問題はまだありません。問題を解くと、ここに表示されます。',
      emptyCat: 'この範囲に問題がありません。',
      guideTitle: '📋 現在の試験構成・目安時間（公式・2025年時点）',
      guideLevelTitle: '{lv} の試験科目と大問構成（小問数の目安）',
      guideTime: '時間',
      guideItems: '大問構成',
      loading: '読み込み中…',
      loadError: '練習問題のデータを読み込めませんでした。ページを再読み込みしてください。',
      retryLoad: '再読み込み',
      partVocab: '文字・語彙',
      partGrammar: '文法',
      partReading: '読解',
      mockHint: '全問を解いてから「まとめて採点する」を押してください。解答は採点するまで記録されません。',
      studyHint: '選択肢を選ぶと、すぐに正誤と解説が表示されます。',
      questionsCount: '{n}問',
      levelLabel: 'レベル',
      viewLabel: '練習タイプ',
      modeLabel: '演習モード',
      tagSetPrefix: '',
      forLevel: 'N3・N2・N1 各300問（全900問・6回分）'
    },
    ko: {
      viewFull: '📝 전체 문제',
      viewCat: '📚 카테고리별',
      viewCatSub: '문자·어휘／문법／독해',
      modeMock: '한꺼번에 채점(모의 모드)',
      modeStudy: '1문제씩 연습(즉시 해설)',
      examListTitle: '예상 모의고사 세트',
      examListSub: '실제 시험처럼 문자·어휘 → 문법 → 독해를 통으로 풉니다',
      moreExamsNote: '※새 회차(예상 모의고사 2·3·4·5·6…)가 추가되면 여기에 자동으로 표시됩니다.',
      taking: '풀어 보기',
      resume: '이어서 풀기',
      answered: '응답 완료',
      accuracy: '정답률',
      wrongCount: '틀린 문제',
      reset: '이 레벨 기록 초기화',
      resetConfirm: '이 레벨({lv})의 응답·정오 기록을 모두 지울까요?',
      levelProgress: '{lv} 기록(전체 {total}문제)',
      filterExam: '예상 모의고사로 필터',
      filterCat: '카테고리',
      allExams: '전체 회차',
      catVocab: '문자·어휘',
      catGrammar: '문법',
      catReading: '독해',
      catWrong: '틀린 문제만',
      catGrammarSub: '★포함',
      studyCounter: '{n}번 문제 / {total}문제',
      prev: '← 이전 문제',
      next: '다음 문제 →',
      backToFirst: '첫 문제로 ↺',
      retryQ: '다시 풀기',
      correct: '정답!',
      incorrect: '오답…',
      unanswered: '미응답',
      correctIs: '정답: {n}',
      explanation: '해설',
      notes: '어휘 메모',
      complete: '완성 문장',
      navigator: '문제 번호(탭하면 이동)',
      scoreBtn: '한꺼번에 채점하기',
      scoreConfirm: '미응답 문제가 있습니다. 그대로 채점할까요?',
      scoredCount: '응답 완료',
      resultTitle: '채점 결과',
      scoreOf: '{t}문제 중 {c}문제 정답',
      rate: '정답률',
      sectionScores: '영역별 점수',
      mockRetry: '다시 풀기',
      reviewWrong: '틀린 문제 복습하기',
      noWrong: '전부 정답입니다! 🎉',
      emptyWrong: '아직 틀린 문제가 없습니다. 문제를 풀면 여기에 표시됩니다.',
      emptyCat: '이 범위에 문제가 없습니다.',
      guideTitle: '📋 현재 시험 구성·예상 시간(공식·2025년 기준)',
      guideLevelTitle: '{lv} 시험 과목과 대문제 구성(소문제 수 기준)',
      guideTime: '시간',
      guideItems: '대문제 구성',
      loading: '불러오는 중…',
      loadError: '연습 문제 데이터를 불러오지 못했습니다. 페이지를 다시 불러와 주세요.',
      retryLoad: '다시 불러오기',
      partVocab: '문자·어휘',
      partGrammar: '문법',
      partReading: '독해',
      mockHint: '모든 문제를 푼 뒤 「한꺼번에 채점하기」를 누르세요. 채점하기 전까지는 답이 기록되지 않습니다.',
      studyHint: '보기를 선택하면 바로 정오와 해설이 표시됩니다.',
      questionsCount: '{n}문제',
      levelLabel: '레벨',
      viewLabel: '연습 유형',
      modeLabel: '연습 모드',
      tagSetPrefix: '',
      forLevel: 'N3·N2·N1 각 300문제(전체 900문제·6회분)'
    }
  };

  /* ---- 大問ごとの指示文（本試験準拠） ---- */
  var INSTR = {
    kanji: { ja: '＿＿の言葉の読み方として最もよいものを、1・2・3・4から一つ選びなさい。', ko: '밑줄 친 단어의 읽기로 가장 알맞은 것을 1·2·3·4에서 하나 고르세요.' },
    orthography: { ja: '＿＿の言葉の漢字表記として最もよいものを、1・2・3・4から一つ選びなさい。', ko: '밑줄 친 단어를 한자로 쓸 때 가장 알맞은 것을 1·2·3·4에서 하나 고르세요.' },
    context: { ja: '（　　）に入れるのに最もよいものを、1・2・3・4から一つ選びなさい。', ko: '（　　）에 들어가는 말로 가장 알맞은 것을 1·2·3·4에서 하나 고르세요.' },
    paraphrase: { ja: '＿＿の言葉に意味が最も近いものを、1・2・3・4から一つ選びなさい。', ko: '밑줄 친 단어와 의미가 가장 가까운 것을 1·2·3·4에서 하나 고르세요.' },
    usage: { ja: '次の言葉の使い方として最もよいものを、1・2・3・4から一つ選びなさい。', ko: '다음 단어의 쓰임으로 가장 알맞은 것을 1·2·3·4에서 하나 고르세요.' },
    bunpo1: { ja: '次の文の（　　）に入れるのに最もよいものを、1・2・3・4から一つ選びなさい。', ko: '다음 문장의 （　　）에 들어가는 말로 가장 알맞은 것을 1·2·3·4에서 하나 고르세요.' },
    bunpo2: { ja: '次の文の ★ に入る最もよいものを、1・2・3・4から一つ選びなさい。', ko: '다음 문장의 ★에 들어가는 말로 가장 알맞은 것을 1·2·3·4에서 하나 고르세요.' },
    bunpo3: { ja: '次の文章を読んで、（　）に入る最もよいものを、1・2・3・4から一つ選びなさい。', ko: '다음 글을 읽고 （　）에 들어가는 말로 가장 알맞은 것을 1·2·3·4에서 하나 고르세요.' },
    'reading-short': { ja: '次の文章を読んで、後の問いに答えなさい。答えは1・2・3・4から最もよいものを一つ選びなさい。', ko: '다음 글을 읽고 질문에 답하세요. 답은 1·2·3·4 중에서 가장 알맞은 것을 하나 고르세요.' },
    'reading-medium': { ja: '次の文章を読んで、後の問いに答えなさい。答えは1・2・3・4から最もよいものを一つ選びなさい。', ko: '다음 글을 읽고 질문에 답하세요. 답은 1·2·3·4 중에서 가장 알맞은 것을 하나 고르세요.' },
    info: { ja: '次の案内を読んで、後の問いに答えなさい。答えは1・2・3・4から最もよいものを一つ選びなさい。', ko: '다음 안내를 읽고 질문에 답하세요. 답은 1·2·3·4 중에서 가장 알맞은 것을 하나 고르세요.' }
  };

  /* ---- 状態 ---- */
  var state = {
    data: null,
    error: null,
    level: 'N3',
    view: 'full',          // full | category
    examId: null,          // 全体問題で選択中の回
    examFilter: 'all',     // カテゴリー別の回フィルター（all | exam id）
    category: 'vocab',     // vocab | grammar | reading | wrong
    modeFull: 'mock',      // 全体問題の既定はまとめて採点（模擬）
    modeCat: 'study',      // カテゴリー別の既定は1問ずつ即解説
    idx: 0,
    mockSel: {},           // qid -> choice（採点前）
    mockResult: null,      // { key, qids, total, correct, byPart }
    answers: {},           // qid -> { c: index|null, ok: bool, t }
    index: {}              // qid -> { q, exam, lv }
  };

  function lang() {
    try {
      return (window.SiteI18n && window.SiteI18n.current && window.SiteI18n.current() === 'ko') ? 'ko' : 'ja';
    } catch (e) { return 'ja'; }
  }
  function t(key, vars) {
    var d = T[lang()] || T.ja;
    var s = (d[key] != null) ? d[key] : (T.ja[key] != null ? T.ja[key] : key);
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
        }
      }
    }
    return s;
  }

  /* ---- データ参照 ---- */
  function sortedExams() {
    if (!state.data || !state.data.exams) return [];
    return state.data.exams.slice().sort(function (a, b) { return (a.setNumber || 0) - (b.setNumber || 0); });
  }
  function currentExam() {
    var list = sortedExams();
    for (var i = 0; i < list.length; i++) if (list[i].id === state.examId) return list[i];
    return list[0] || null;
  }
  function examById(id) {
    var list = sortedExams();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function levelOf(exam, lv) {
    return (exam && exam.levels && exam.levels[lv]) ? exam.levels[lv] : null;
  }
  function examLabel(ex) { return ex ? (lang() === 'ko' ? ex.labelKo : ex.labelJa) : ''; }
  function examShort(ex) { return ex ? (lang() === 'ko' ? ex.shortKo : ex.shortJa) : ''; }
  function setBadge(q) {
    return lang() === 'ko' ? (q.setLabelKo || ('예상 모의고사 ' + q.setNumber)) : (q.setLabelJa || ('予想試験問題' + q.setNumber));
  }
  function partLabel(part) {
    return part === 'vocab' ? t('partVocab') : part === 'grammar' ? t('partGrammar') : t('partReading');
  }
  function typeLabel(q) { return lang() === 'ko' ? q.typeKo : q.typeJa; }

  function fullPool() {
    var lv = levelOf(currentExam(), state.level);
    return lv ? lv.questions.slice() : [];
  }
  function flatLevelQuestions(lvName, examFilter) {
    var out = [];
    sortedExams().forEach(function (ex) {
      if (examFilter && examFilter !== 'all' && ex.id !== examFilter) return;
      var lv = levelOf(ex, lvName);
      if (lv && lv.questions) out = out.concat(lv.questions);
    });
    return out;
  }
  function categoryPool() {
    var all = flatLevelQuestions(state.level, state.examFilter);
    if (state.category === 'wrong') {
      return all.filter(function (q) { var a = state.answers[q.id]; return !!(a && a.ok === false); });
    }
    return all.filter(function (q) { return q.part === state.category; });
  }
  function currentPool() { return state.view === 'full' ? fullPool() : categoryPool(); }
  function currentMode() { return state.view === 'full' ? state.modeFull : state.modeCat; }
  function poolKey(pool) { return (pool || []).map(function (q) { return q.id; }).join(','); }

  /* ---- 保存 ---- */
  function loadStorage() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object') return;
      if (obj.answers && typeof obj.answers === 'object') state.answers = obj.answers;
      var p = obj.prefs || {};
      if (LEVELS.indexOf(p.level) !== -1) state.level = p.level;
      if (p.view === 'full' || p.view === 'category') state.view = p.view;
      if (p.examId) state.examId = p.examId;
      if (p.examFilter) state.examFilter = p.examFilter;
      if (CATS.indexOf(p.category) !== -1) state.category = p.category;
      if (p.modeFull === 'mock' || p.modeFull === 'study') state.modeFull = p.modeFull;
      if (p.modeCat === 'mock' || p.modeCat === 'study') state.modeCat = p.modeCat;
    } catch (e) {}
  }
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        v: 1,
        answers: state.answers,
        prefs: {
          level: state.level, view: state.view, examId: state.examId,
          examFilter: state.examFilter, category: state.category,
          modeFull: state.modeFull, modeCat: state.modeCat
        }
      }));
    } catch (e) {}
  }
  function applyUrlParams() {
    var sp;
    try { sp = new URLSearchParams(window.location.search); } catch (e) { return; }
    var lv = sp.get('level');
    if (lv && LEVELS.indexOf(lv.toUpperCase()) !== -1) state.level = lv.toUpperCase();
    var v = sp.get('view');
    if (v === 'full' || v === 'category') state.view = v;
    var exam = sp.get('exam');
    if (exam) {
      var byId = examById(exam);
      if (byId) state.examId = byId.id;
      else {
        var n = parseInt(exam, 10);
        sortedExams().forEach(function (ex) { if (ex.setNumber === n) state.examId = ex.id; });
      }
    }
    var ef = sp.get('examFilter');
    if (ef) {
      if (ef === 'all') state.examFilter = 'all';
      else {
        var byId2 = examById(ef);
        if (byId2) state.examFilter = byId2.id;
        else {
          var n2 = parseInt(ef, 10);
          sortedExams().forEach(function (ex) { if (ex.setNumber === n2) state.examFilter = ex.id; });
        }
      }
    }
    var cat = sp.get('cat');
    if (cat && CATS.indexOf(cat) !== -1) state.category = cat;
    var mode = sp.get('mode');
    if (mode === 'study' || mode === 'mock') {
      if (state.view === 'full') state.modeFull = mode; else state.modeCat = mode;
    }
  }
  function normalizeState() {
    var exams = sortedExams();
    if (!exams.length) return;
    if (!state.examId || !examById(state.examId)) state.examId = exams[0].id;
    if (state.examFilter !== 'all' && !examById(state.examFilter)) state.examFilter = 'all';
    if (state.view === 'full') {
      var lv = levelOf(currentExam(), state.level);
      if (!lv) {
        for (var i = 0; i < LEVELS.length; i++) {
          if (levelOf(currentExam(), LEVELS[i])) { state.level = LEVELS[i]; break; }
        }
      }
    }
  }

  /* ---- 集計 ---- */
  function statsFor(qids) {
    var answered = 0, correct = 0, wrong = 0;
    qids.forEach(function (id) {
      var a = state.answers[id];
      if (!a) return;
      answered++;
      if (a.ok) correct++; else wrong++;
    });
    return { total: qids.length, answered: answered, correct: correct, wrong: wrong, rate: answered ? Math.round(correct / answered * 100) : 0 };
  }
  function mockAnsweredCount(pool) {
    var n = 0;
    pool.forEach(function (q) { if (state.mockSel[q.id] != null) n++; });
    return n;
  }

  /* ---- HTML 部品 ---- */
  function stemHtml(q) {
    var s = esc(q.stem || '');
    s = s.replace(/\{\{([^{}]+)\}\}/g, '<span class="jlpt-target">$1</span>');
    if (q.type === 'bunpo2') {
      s = s.replace(/★/g, '<span class="jlpt-star">★</span>');
      return '<p class="jlpt-stem jlpt-order-stem" lang="ja">' + s + '</p>';
    }
    if (q.type === 'usage') {
      return '<p class="jlpt-stem jlpt-word-stem" lang="ja">' + s + '</p>';
    }
    return '<p class="jlpt-stem" lang="ja">' + s + '</p>';
  }
  function passageHtml(p) {
    if (!p) return '';
    var text = esc(p.text || '');
    text = text.replace(/（\s*([0-9１-９])\s*）/g, '<span class="jlpt-blank-mark">（ $1 ）</span>');
    var paras = text.split(/\n+/).filter(function (x) { return x.trim(); }).map(function (x) {
      return '<p lang="ja">' + x + '</p>';
    }).join('');
    return '<div class="jlpt-passage" lang="ja">' + (p.title ? '<div class="jlpt-passage-title">' + esc(p.title) + '</div>' : '') + paras + '</div>';
  }
  function infoHtml(info) {
    if (!info) return '';
    var out = '<div class="jlpt-info" lang="ja">';
    out += '<div class="jlpt-info-title">' + esc(info.title || '') + '</div>';
    if (info.subtitle) out += '<div class="jlpt-info-sub">' + esc(info.subtitle) + '</div>';
    (info.sections || []).forEach(function (sec) {
      out += '<div class="jlpt-info-sec">';
      if (sec.heading) out += '<div class="jlpt-info-heading">' + esc(sec.heading) + '</div>';
      out += '<dl class="jlpt-info-dl">';
      (sec.rows || []).forEach(function (row) {
        out += '<div class="jlpt-info-row"><dt>' + esc(row[0]) + '</dt><dd>' + esc(row[1]) + '</dd></div>';
      });
      out += '</dl></div>';
    });
    if (info.notes && info.notes.length) {
      out += '<ul class="jlpt-info-notes">' + info.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
    }
    return out + '</div>';
  }
  function notesHtml(notes) {
    if (!notes || !notes.length) return '';
    return '<div class="jlpt-notes"><div class="jlpt-notes-label">' + esc(t('notes')) + '</div><ul>' +
      notes.map(function (n) { return '<li lang="ja">' + esc(n) + '</li>'; }).join('') + '</ul></div>';
  }
  function tagsHtml(q, opts) {
    opts = opts || {};
    var tagPart = q.part === 'vocab' ? 'jlpt-tag-vocab' : q.part === 'grammar' ? 'jlpt-tag-grammar' : 'jlpt-tag-reading';
    var out = '<div class="tag-row jlpt-tags">' +
      '<span class="tag cat">' + esc(q.level) + '</span>' +
      '<span class="tag ' + tagPart + '">' + esc(partLabel(q.part)) + '</span>' +
      '<span class="tag">' + esc(typeLabel(q)) + '</span>';
    if (opts.setBadge) out += '<span class="tag jlpt-tag-set">' + esc(setBadge(q)) + '</span>';
    out += '</div>';
    return out;
  }
  function passageFor(q) {
    if (!q.passageId) return null;
    var ex = examById(q.examId);
    var lv = levelOf(ex, q.level);
    if (!lv || !lv.passages) return null;
    return lv.passages[q.passageId] || null;
  }
  function notesBefore(q) { return q.part === 'reading' || q.type === 'bunpo3'; }

  function completeHtml(q) {
    if (q.type !== 'bunpo2' || !q.complete) return '';
    var star = q.ordered && q.ordered[2] ? q.ordered[2] : '';
    return '<div class="jlpt-complete"><span class="jlpt-complete-label">' + esc(t('complete')) + '：</span>' +
      '<span lang="ja">' + esc(q.complete) + '</span>' +
      (star ? '<span class="jlpt-complete-star">★ ' + esc(star) + '</span>' : '') + '</div>';
  }

  function feedbackHtml(q, chosen) {
    var isCorrect = chosen != null && chosen === q.answer;
    var isBlank = chosen == null;
    var cls = isCorrect ? 'is-correct' : 'is-wrong';
    var mark = isCorrect ? '✓' : '✗';
    var head = isCorrect ? t('correct') : (isBlank ? t('unanswered') : t('incorrect'));
    var ko = lang() === 'ko';
    var expl = ko ? (q.explanationKo || '') : (q.explanation || '');
    var out = '<div class="jlpt-feedback ' + cls + '">';
    out += '<div class="jlpt-feedback-head"><span class="jlpt-fb-mark" aria-hidden="true">' + mark + '</span><strong>' + esc(head) + '</strong>' +
      '<span class="jlpt-fb-ans">' + esc(t('correctIs', { n: q.answer + 1 })) + '</span></div>';
    if (q.type === 'bunpo2') out += completeHtml(q);
    out += '<div class="jlpt-expl"><div class="jlpt-expl-label">' + esc(t('explanation')) + '</div>' +
      '<p lang="' + (ko ? 'ko' : 'ja') + '">' + esc(expl).replace(/\n/g, '<br>') + '</p></div>';
    if (!notesBefore(q)) out += notesHtml(q.notes);
    return out + '</div>';
  }

  function choiceClass(i, q, chosen, inStudy) {
    if (chosen == null) return '';
    if (i === q.answer) return ' is-correct';
    if (i === chosen) return ' is-wrong';
    return ' is-dim';
  }

  function choiceButtonHtml(q, i, chosen, mode, selected) {
    // mode: 'study'（未回答・回答済み）, 'mock'（採点前）, 'result'（採点後）
    var locked = (mode === 'result') || (mode === 'study' && chosen != null);
    var cls = 'jlpt-choice';
    var mark = '';
    if (locked) {
      cls += choiceClass(i, q, chosen, true) + ' is-locked';
      if (i === q.answer) mark = '<span class="jlpt-choice-mark" aria-hidden="true">✓</span>';
      else if (i === chosen) mark = '<span class="jlpt-choice-mark" aria-hidden="true">✗</span>';
    } else if (mode === 'mock') {
      if (selected != null) {
        cls += ' is-selected';
        mark = '<span class="jlpt-choice-mark" aria-hidden="true">●</span>';
      }
    }
    var act = locked ? '' : (mode === 'study' ? 'choose' : 'mock-pick');
    var press = (mode === 'mock' && !locked) ? ' aria-pressed="' + (selected != null ? 'true' : 'false') + '"' : '';
    return '<button type="button" class="' + cls + '"' + (act ? ' data-action="' + act + '"' : '') +
      ' data-qid="' + esc(q.id) + '" data-choice="' + i + '"' + press + (locked ? ' disabled' : '') + '>' +
      '<span class="jlpt-choice-num">' + (i + 1) + '</span>' +
      '<span class="jlpt-choice-text" lang="ja">' + esc(q.choices[i]) + '</span>' + mark + '</button>';
  }

  function choicesHtml(q, mode, chosen) {
    var out = '<div class="jlpt-choices" role="group" aria-label="選択肢">';
    for (var i = 0; i < q.choices.length; i++) {
      if (mode === 'mock') out += choiceButtonHtml(q, i, null, 'mock', chosen === i ? i : null);
      else out += choiceButtonHtml(q, i, chosen, mode, null);
    }
    return out + '</div>';
  }

  function instructionHtml(q) {
    var ins = INSTR[q.type] || { ja: '', ko: '' };
    var txt = lang() === 'ko' ? ins.ko : ins.ja;
    return '<p class="jlpt-instr" lang="' + (lang() === 'ko' ? 'ko' : 'ja') + '">' + esc(txt) + '</p>';
  }

  /* ---- コントロール部 ---- */
  function controlsHtml() {
    var ex = currentExam();
    var h = '<div class="jlpt-controls card" id="jlpt-controls">';
    h += '<div class="jlpt-seg-label">' + esc(t('levelLabel')) + '</div>';
    h += '<div class="jlpt-level-row" role="tablist" aria-label="' + esc(t('levelLabel')) + '">';
    LEVELS.forEach(function (lv) {
      var lev = levelOf(ex, lv);
      var on = state.level === lv;
      var desc = lev ? (lang() === 'ko' ? lev.descKo : lev.descJa) : '';
      h += '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" class="jlpt-level-btn' + (on ? ' active' : '') + '" data-action="level" data-level="' + lv + '">' +
        '<span class="jlpt-lv-code">' + lv + '</span>' +
        '<span class="jlpt-lv-desc">' + esc(desc) + '</span></button>';
    });
    h += '</div>';

    h += '<div class="jlpt-seg-label">' + esc(t('viewLabel')) + '</div>';
    h += '<div class="jlpt-view-row" role="tablist" aria-label="' + esc(t('viewLabel')) + '">';
    var fullOn = state.view === 'full', catOn = state.view === 'category';
    h += '<button type="button" role="tab" aria-selected="' + (fullOn ? 'true' : 'false') + '" class="jlpt-view-btn' + (fullOn ? ' active' : '') + '" data-action="view" data-view="full">' +
      '<span class="jlpt-view-main">' + esc(t('viewFull')) + '</span>' +
      '<span class="jlpt-view-sub">' + esc(examLabel(ex)) + '</span></button>';
    h += '<button type="button" role="tab" aria-selected="' + (catOn ? 'true' : 'false') + '" class="jlpt-view-btn' + (catOn ? ' active' : '') + '" data-action="view" data-view="category">' +
      '<span class="jlpt-view-main">' + esc(t('viewCat')) + '</span>' +
      '<span class="jlpt-view-sub">' + esc(t('viewCatSub')) + '</span></button>';
    h += '</div></div>';
    return h;
  }

  function listenLineHtml() {
    var s = lang() === 'ko' ? state.data.listeningNoteKo : state.data.listeningNoteJa;
    return '<p class="jlpt-listen-line">' + esc(s) + '</p>';
  }

  function modeSegHtml() {
    var mode = currentMode();
    var h = '<div class="jlpt-mode-row" role="group" aria-label="' + esc(t('modeLabel')) + '">';
    h += '<button type="button" class="jlpt-mode-btn' + (mode === 'study' ? ' active' : '') + '" aria-pressed="' + (mode === 'study') + '" data-action="mode" data-mode="study">' + esc(t('modeStudy')) + '</button>';
    h += '<button type="button" class="jlpt-mode-btn' + (mode === 'mock' ? ' active' : '') + '" aria-pressed="' + (mode === 'mock') + '" data-action="mode" data-mode="mock">' + esc(t('modeMock')) + '</button>';
    return h + '</div>';
  }

  function examCardsHtml() {
    var h = '<div class="jlpt-exam-block">';
    h += '<div class="jlpt-block-head"><strong>' + esc(t('examListTitle')) + '</strong><span>' + esc(t('examListSub')) + '</span></div>';
    h += '<div class="jlpt-exam-list">';
    sortedExams().forEach(function (ex) {
      var lv = levelOf(ex, state.level);
      var qs = lv ? lv.questions : [];
      var ids = qs.map(function (q) { return q.id; });
      var st = statsFor(ids);
      var on = currentExam() && currentExam().id === ex.id;
      var meta = ex.year + ' ・ ' + t('questionsCount', { n: st.total }) + ' ・ ' + t('answered') + ' ' + st.answered + '/' + st.total +
        (st.answered ? ' ・ ' + t('accuracy') + ' ' + st.rate + '%' : '');
      h += '<button type="button" class="jlpt-exam-card' + (on ? ' active' : '') + '" data-action="exam" data-exam="' + esc(ex.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="jlpt-exam-card-top"><span class="jlpt-exam-num">' + (lang() === 'ko' ? '제' + ex.setNumber + '회' : '第' + ex.setNumber + '回') + '</span>' +
        '<span class="jlpt-exam-name">' + esc(examLabel(ex)) + '</span></span>' +
        '<span class="jlpt-exam-meta">' + esc(meta) + '</span>' +
        '<span class="jlpt-exam-cta">' + esc(st.answered ? t('resume') : t('taking')) + ' →</span></button>';
    });
    h += '</div>';
    if (sortedExams().length < 2) h += '<p class="jlpt-note-line">' + esc(t('moreExamsNote')) + '</p>';
    return h + '</div>';
  }

  function categoryFilterHtml() {
    var all = flatLevelQuestions(state.level, state.examFilter);
    var wrongN = all.filter(function (q) { var a = state.answers[q.id]; return !!(a && a.ok === false); }).length;
    var counts = { vocab: 0, grammar: 0, reading: 0 };
    all.forEach(function (q) { if (counts[q.part] != null) counts[q.part]++; });
    var h = '<div class="jlpt-filter-block card">';
    h += '<div class="jlpt-seg-label">' + esc(t('filterExam')) + '</div><div class="chip-row jlpt-chip-row" role="group">';
    h += '<button type="button" class="chip' + (state.examFilter === 'all' ? ' active' : '') + '" data-action="examfilter" data-exam="all">' + esc(t('allExams')) + '</button>';
    sortedExams().forEach(function (ex) {
      h += '<button type="button" class="chip' + (state.examFilter === ex.id ? ' active' : '') + '" data-action="examfilter" data-exam="' + esc(ex.id) + '">' + esc(examShort(ex)) + '</button>';
    });
    h += '</div>';
    h += '<div class="jlpt-seg-label">' + esc(t('filterCat')) + '</div><div class="chip-row jlpt-chip-row" role="group">';
    h += '<button type="button" class="chip' + (state.category === 'vocab' ? ' active' : '') + '" data-action="category" data-cat="vocab">' + esc(t('catVocab')) + '（' + esc(t('questionsCount', { n: counts.vocab })) + '）</button>';
    h += '<button type="button" class="chip' + (state.category === 'grammar' ? ' active' : '') + '" data-action="category" data-cat="grammar">' + esc(t('catGrammar')) + '（' + esc(t('questionsCount', { n: counts.grammar })) + '・' + esc(t('catGrammarSub')) + '）</button>';
    h += '<button type="button" class="chip' + (state.category === 'reading' ? ' active' : '') + '" data-action="category" data-cat="reading">' + esc(t('catReading')) + '（' + esc(t('questionsCount', { n: counts.reading })) + '）</button>';
    h += '<button type="button" class="chip jlpt-chip-wrong' + (state.category === 'wrong' ? ' active' : '') + '" data-action="category" data-cat="wrong">' + esc(t('catWrong')) + '（' + esc(t('questionsCount', { n: wrongN })) + '）</button>';
    h += '</div></div>';
    return h;
  }

  function progressHtml() {
    var all = flatLevelQuestions(state.level, 'all');
    var ids = all.map(function (q) { return q.id; });
    var st = statsFor(ids);
    var pct = st.total ? Math.round(st.answered / st.total * 100) : 0;
    var h = '<div class="jlpt-progress card">';
    h += '<div class="jlpt-progress-top"><strong>' + esc(t('levelProgress', { lv: state.level, total: st.total })) + '</strong>' +
      '<button type="button" class="jlpt-reset-btn" data-action="reset">' + esc(t('reset')) + '</button></div>';
    h += '<div class="jlpt-progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>';
    h += '<div class="jlpt-progress-stats">' +
      '<span><em>' + esc(t('answered')) + '</em><strong>' + st.answered + ' / ' + st.total + '</strong></span>' +
      '<span><em>' + esc(t('accuracy')) + '</em><strong>' + (st.answered ? st.rate + '%' : '—') + '</strong></span>' +
      '<span><em>' + esc(t('wrongCount')) + '</em><strong>' + st.wrong + '</strong></span>' +
      '</div></div>';
    return h;
  }

  /* ---- 1問ずつ演習 ---- */
  function navigatorHtml(pool) {
    var h = '<div class="jlpt-numgrid" role="group" aria-label="' + esc(t('navigator')) + '">';
    pool.forEach(function (q, i) {
      var a = state.answers[q.id];
      var cls = 'jlpt-num-btn';
      if (a) cls += a.ok ? ' is-ok' : ' is-ng';
      if (i === state.idx) cls += ' is-current';
      h += '<button type="button" class="' + cls + '" data-action="jump" data-idx="' + i + '" aria-label="' + (i + 1) + '"' + (i === state.idx ? ' aria-current="true"' : '') + '>' + (i + 1) + '</button>';
    });
    return h + '</div>';
  }

  function studyHtml(pool) {
    if (!pool.length) return emptyHtml();
    var q = pool[state.idx];
    var a = state.answers[q.id] || null;
    var chosen = a ? a.c : null;
    var answered = !!(a && a.c != null);
    var p = passageFor(q);
    var h = '<div class="jlpt-study">';
    h += '<p class="jlpt-hint">' + esc(t('studyHint')) + '</p>';
    h += navigatorHtml(pool);
    h += '<article class="card jlpt-q-card" id="jlpt-study-card" data-qid="' + esc(q.id) + '">';
    h += '<div class="jlpt-q-head">' + tagsHtml(q, { setBadge: state.view === 'category' }) +
      '<span class="jlpt-q-counter">' + esc(t('studyCounter', { n: state.idx + 1, total: pool.length })) + '</span></div>';
    h += instructionHtml(q);
    if (p) h += passageHtml(p);
    if (q.info) h += infoHtml(q.info);
    if (p && notesBefore(q)) h += notesHtml(q.notes);
    h += stemHtml(q);
    h += choicesHtml(q, 'study', chosen);
    if (answered) h += feedbackHtml(q, chosen);
    h += '<div class="jlpt-nav-row">' +
      '<button type="button" class="btn jlpt-nav-btn" data-action="prev"' + (state.idx === 0 ? ' disabled' : '') + '>' + esc(t('prev')) + '</button>' +
      '<span class="jlpt-nav-pos">' + (state.idx + 1) + ' / ' + pool.length + '</span>' +
      '<button type="button" class="btn primary jlpt-nav-btn" data-action="next">' + esc(state.idx === pool.length - 1 ? t('backToFirst') : t('next')) + '</button>' +
      '</div>';
    if (answered) {
      h += '<div class="jlpt-retry-row"><button type="button" class="btn jlpt-retry-btn" data-action="retry" data-qid="' + esc(q.id) + '">↺ ' + esc(t('retryQ')) + '</button></div>';
    }
    h += '</article></div>';
    return h;
  }

  function emptyHtml() {
    var msg = state.view === 'category' && state.category === 'wrong' ? t('emptyWrong') : t('emptyCat');
    return '<div class="card jlpt-empty">' + esc(msg) + '</div>';
  }

  /* ---- まとめて採点（模擬モード） ---- */
  function mockQuestionHtml(q, num, total, resultMode, chosen) {
    var p = passageFor(q);
    var h = '<article class="card jlpt-q-card jlpt-mock-card" id="q-' + esc(q.id) + '" data-qid="' + esc(q.id) + '">';
    h += '<div class="jlpt-q-head">' + tagsHtml(q, { setBadge: state.view === 'category' }) +
      '<span class="jlpt-q-counter">' + esc(t('studyCounter', { n: num, total: total })) + '</span></div>';
    h += instructionHtml(q);
    if (p) h += passageHtml(p);
    if (q.info) h += infoHtml(q.info);
    if (p && notesBefore(q)) h += notesHtml(q.notes);
    h += stemHtml(q);
    if (resultMode) {
      var ok = chosen != null && chosen === q.answer;
      var status = chosen == null ? t('unanswered') : (ok ? t('correct') : t('incorrect'));
      h += '<div class="jlpt-mock-status ' + (ok ? 'is-correct' : 'is-wrong') + '">' + esc(status) + ' ・ ' + esc(t('correctIs', { n: q.answer + 1 })) + '</div>';
      h += choicesHtml(q, 'result', chosen);
      h += feedbackHtml(q, chosen);
    } else {
      h += '<div class="jlpt-choices" role="group" aria-label="選択肢">';
      for (var i = 0; i < q.choices.length; i++) h += choiceButtonHtml(q, i, null, 'mock', state.mockSel[q.id] === i ? i : null);
      h += '</div>';
    }
    return h + '</article>';
  }

  function mockHtml(pool, opts) {
    if (!pool.length) return emptyHtml();
    var key = poolKey(pool);
    var result = (state.mockResult && state.mockResult.key === key) ? state.mockResult : null;
    var h = '<div class="jlpt-mock">';
    if (result) h += resultSummaryHtml(result, pool, opts);
    else h += '<p class="jlpt-hint">' + esc(t('mockHint')) + '</p>';
    if (opts.full) {
      var num = 0;
      var byPart = { vocab: [], grammar: [], reading: [] };
      pool.forEach(function (q) { if (byPart[q.part]) byPart[q.part].push(q); });
      PARTS.forEach(function (part) {
        var list = byPart[part];
        if (!list.length) return;
        var secScore = '';
        if (result && result.byPart[part]) secScore = ' <small>' + result.byPart[part].c + ' / ' + result.byPart[part].t + '</small>';
        h += '<h3 class="jlpt-sec-head">' + esc(partLabel(part)) + '（' + esc(t('questionsCount', { n: list.length })) + '）' + secScore + '</h3>';
        list.forEach(function (q) {
          num++;
          var chosen = result ? (state.answers[q.id] ? state.answers[q.id].c : null) : null;
          h += mockQuestionHtml(q, num, pool.length, !!result, chosen);
        });
      });
    } else {
      pool.forEach(function (q, i) {
        var chosen = result ? (state.answers[q.id] ? state.answers[q.id].c : null) : null;
        h += mockQuestionHtml(q, i + 1, pool.length, !!result, chosen);
      });
    }
    if (!result) {
      var n = mockAnsweredCount(pool);
      h += '<div class="jlpt-scorebar" id="jlpt-scorebar">' +
        '<span class="jlpt-scorebar-text">' + esc(t('scoredCount')) + ' <strong id="jlpt-mock-count">' + n + '</strong> / ' + pool.length + '</span>' +
        '<button type="button" class="btn primary jlpt-score-btn" data-action="score">' + esc(t('scoreBtn')) + '</button>' +
        '</div>';
    }
    return h + '</div>';
  }

  function resultSummaryHtml(result, pool, opts) {
    var rate = result.total ? Math.round(result.correct / result.total * 100) : 0;
    var h = '<div class="card jlpt-result" id="jlpt-result">';
    h += '<div class="jlpt-result-title">' + esc(t('resultTitle')) + (opts.full ? ' — ' + esc(examLabel(currentExam())) + (lang() === 'ko' ? ' (' + esc(state.level) + ')' : '（' + esc(state.level) + '）') : '') + '</div>';
    h += '<div class="jlpt-result-main"><div class="jlpt-result-score"><strong>' + result.correct + '</strong><span>/ ' + result.total + '</span></div>' +
      '<div class="jlpt-result-meta"><div>' + esc(t('scoreOf', { c: result.correct, t: result.total })) + '</div>' +
      '<div>' + esc(t('rate')) + ' <strong>' + rate + '%</strong></div></div></div>';
    if (opts.full) {
      h += '<div class="jlpt-sec-scores">';
      PARTS.forEach(function (part) {
        var bp = result.byPart[part];
        if (!bp) return;
        h += '<div class="jlpt-sec-score"><span>' + esc(partLabel(part)) + '</span><strong>' + bp.c + ' / ' + bp.t + '</strong></div>';
      });
      h += '</div>';
    }
    h += '<div class="jlpt-result-actions">';
    h += '<button type="button" class="btn" data-action="mock-retry">↺ ' + esc(t('mockRetry')) + '</button>';
    if (result.total - result.correct > 0) {
      h += '<button type="button" class="btn primary" data-action="review-wrong">' + esc(t('reviewWrong')) + ' →</button>';
    } else {
      h += '<span class="jlpt-perfect">' + esc(t('noWrong')) + '</span>';
    }
    h += '</div></div>';
    return h;
  }

  /* ---- 試験構成ガイド ---- */
  function guideHtml() {
    var lv = levelOf(currentExam(), state.level);
    if (!lv || !lv.exam || !lv.exam.rows) return '';
    var ko = lang() === 'ko';
    var note = ko ? state.data.examGuideNoteKo : state.data.examGuideNoteJa;
    var h = '<section class="card jlpt-guide" aria-label="' + esc(t('guideTitle')) + '">';
    h += '<h2 class="jlpt-guide-title">' + esc(t('guideTitle')) + '</h2>';
    if (note) h += '<p class="jlpt-guide-note">' + esc(note) + '</p>';
    h += '<div class="jlpt-guide-level">' + esc(t('guideLevelTitle', { lv: state.level })) + '</div>';
    h += '<div class="jlpt-guide-list">';
    lv.exam.rows.forEach(function (r) {
      var sec = ko ? r.sectionKo : r.sectionJa;
      var min = ko ? r.minKo : r.minJa;
      var items = ko ? r.itemsKo : r.itemsJa;
      h += '<div class="jlpt-guide-row">' +
        '<div class="jlpt-guide-row-head"><strong>' + esc(sec) + '</strong><span class="jlpt-guide-min">' + esc(min) + '</span></div>' +
        '<div class="jlpt-guide-items">' + esc(items) + '</div></div>';
    });
    h += '</div></section>';
    return h;
  }

  /* ---- 全体描画 ---- */
  function render() {
    var app = document.getElementById('jlpt-app');
    if (!app) return;
    if (state.error) {
      app.innerHTML = '<div class="card jlpt-empty"><p>' + esc(t('loadError')) + '</p>' +
        '<button type="button" class="btn primary" data-action="reload">' + esc(t('retryLoad')) + '</button></div>';
      return;
    }
    if (!state.data) {
      app.innerHTML = '<div class="card jlpt-empty">' + esc(t('loading')) + '</div>';
      return;
    }
    normalizeState();
    var pool = currentPool();
    if (state.idx >= pool.length) state.idx = 0;
    if (state.idx < 0) state.idx = 0;
    var html = controlsHtml() + listenLineHtml();
    if (state.view === 'full') {
      html += examCardsHtml();
      html += modeSegHtml();
      html += progressHtml();
      html += (currentMode() === 'mock' ? mockHtml(pool, { full: true }) : studyHtml(pool));
    } else {
      html += categoryFilterHtml();
      html += modeSegHtml();
      html += progressHtml();
      html += (currentMode() === 'mock' ? mockHtml(pool, { full: false }) : studyHtml(pool));
    }
    html += guideHtml();
    app.innerHTML = html;
    // data-no-i18n: UI は自前で言語切替済み。i18n の再走査を止める
    app.setAttribute('data-no-i18n', '1');
  }

  /* ---- スクロール補助 ---- */
  function scrollToControls() {
    try {
      var el = document.getElementById('jlpt-controls');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {}
  }
  function scrollToStudyCard() {
    try {
      var el = document.getElementById('jlpt-study-card');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {}
  }

  /* ---- 操作 ---- */
  function resetPoolState() {
    state.idx = 0;
    state.mockSel = {};
    state.mockResult = null;
  }

  function recordAnswer(qid, choice) {
    var entry = state.index[qid];
    if (!entry) return;
    var q = entry.q;
    state.answers[qid] = { c: choice, ok: choice === q.answer, t: Date.now() };
    save();
  }

  function doScore(pool) {
    var byPart = {};
    var correct = 0;
    pool.forEach(function (q) {
      var sel = state.mockSel[q.id];
      var ok = sel != null && sel === q.answer;
      state.answers[q.id] = { c: (sel != null ? sel : null), ok: ok, t: Date.now() };
      if (ok) correct++;
      if (!byPart[q.part]) byPart[q.part] = { c: 0, t: 0 };
      byPart[q.part].t++;
      if (ok) byPart[q.part].c++;
    });
    state.mockResult = {
      key: poolKey(pool),
      total: pool.length,
      correct: correct,
      byPart: byPart
    };
    save();
  }

  function onAppClick(e) {
    var app = document.getElementById('jlpt-app');
    var el = e.target;
    while (el && el !== app && !(el.getAttribute && el.getAttribute('data-action'))) el = el.parentNode;
    if (!el || el === app || !el.getAttribute) return;
    var act = el.getAttribute('data-action');
    if (!act) return;

    if (act === 'reload') { window.location.reload(); return; }

    if (act === 'level') {
      state.level = el.getAttribute('data-level');
      resetPoolState(); save(); render(); scrollToControls(); return;
    }
    if (act === 'view') {
      state.view = el.getAttribute('data-view');
      resetPoolState(); save(); render(); scrollToControls(); return;
    }
    if (act === 'exam') {
      state.examId = el.getAttribute('data-exam');
      resetPoolState(); save(); render(); scrollToControls(); return;
    }
    if (act === 'examfilter') {
      state.examFilter = el.getAttribute('data-exam');
      resetPoolState(); save(); render(); scrollToControls(); return;
    }
    if (act === 'category') {
      state.category = el.getAttribute('data-cat');
      resetPoolState(); save(); render(); scrollToControls(); return;
    }
    if (act === 'mode') {
      var m = el.getAttribute('data-mode');
      if (state.view === 'full') state.modeFull = m; else state.modeCat = m;
      resetPoolState(); save(); render(); scrollToControls(); return;
    }
    if (act === 'jump') {
      state.idx = parseInt(el.getAttribute('data-idx'), 10) || 0;
      render(); scrollToStudyCard(); return;
    }
    if (act === 'prev') {
      if (state.idx > 0) { state.idx--; render(); scrollToStudyCard(); }
      return;
    }
    if (act === 'next') {
      var pool = currentPool();
      state.idx = (state.idx >= pool.length - 1) ? 0 : state.idx + 1;
      render(); scrollToStudyCard(); return;
    }
    if (act === 'choose') {
      var qid = el.getAttribute('data-qid');
      var prevA = state.answers[qid];
      if (prevA && prevA.c != null) return; // 解答済みは変更しない
      var choice = parseInt(el.getAttribute('data-choice'), 10);
      recordAnswer(qid, choice);
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      render();
      try { window.scrollTo(0, y); } catch (err) {}
      var fb = document.querySelector('#jlpt-study-card .jlpt-feedback');
      if (fb && fb.scrollIntoView) { try { fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (err2) {} }
      return;
    }
    if (act === 'retry') {
      var rid = el.getAttribute('data-qid');
      if (state.answers[rid]) { delete state.answers[rid]; save(); }
      render(); scrollToStudyCard(); return;
    }
    if (act === 'mock-pick') {
      var mq = el.getAttribute('data-qid');
      var mc = parseInt(el.getAttribute('data-choice'), 10);
      state.mockSel[mq] = mc;
      var card = document.getElementById('q-' + mq);
      if (card) {
        card.querySelectorAll('.jlpt-choice').forEach(function (b) {
          var on = b.getAttribute('data-qid') === mq && parseInt(b.getAttribute('data-choice'), 10) === mc;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          var mark = b.querySelector('.jlpt-choice-mark');
          if (on) {
            if (!mark) {
              mark = document.createElement('span');
              mark.className = 'jlpt-choice-mark';
              mark.setAttribute('aria-hidden', 'true');
              mark.textContent = '●';
              b.appendChild(mark);
            }
          } else if (mark) {
            mark.parentNode.removeChild(mark);
          }
        });
      }
      var cnt = document.getElementById('jlpt-mock-count');
      if (cnt) cnt.textContent = String(mockAnsweredCount(currentPool()));
      return;
    }
    if (act === 'score') {
      var sp = currentPool();
      if (!sp.length) return;
      var blank = sp.length - mockAnsweredCount(sp);
      if (blank > 0) {
        var okGo = false;
        try { okGo = window.confirm(t('scoreConfirm')); } catch (err3) { okGo = true; }
        if (!okGo) return;
      }
      doScore(sp);
      render(); scrollToControls();
      try {
        var res = document.getElementById('jlpt-result');
        if (res && res.scrollIntoView) res.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (err4) {}
      return;
    }
    if (act === 'mock-retry') {
      state.mockSel = {};
      state.mockResult = null;
      render(); scrollToControls(); return;
    }
    if (act === 'review-wrong') {
      var fromFull = state.view === 'full';
      state.view = 'category';
      state.category = 'wrong';
      state.modeCat = 'study';
      if (fromFull) state.examFilter = state.examId || 'all';
      resetPoolState(); save(); render(); scrollToControls(); return;
    }
    if (act === 'reset') {
      var yes = false;
      try { yes = window.confirm(t('resetConfirm', { lv: state.level })); } catch (err5) { yes = false; }
      if (!yes) return;
      flatLevelQuestions(state.level, 'all').forEach(function (q) { delete state.answers[q.id]; });
      resetPoolState(); save(); render(); scrollToControls(); return;
    }
  }

  /* ---- 初期化 ---- */
  function setup(data) {
    state.data = data;
    state.error = null;
    state.index = {};
    sortedExams().forEach(function (ex) {
      LEVELS.forEach(function (lvName) {
        var lv = levelOf(ex, lvName);
        if (!lv || !lv.questions) return;
        lv.questions.forEach(function (q) { state.index[q.id] = { q: q, exam: ex, lv: lv }; });
      });
    });
    loadStorage();
    applyUrlParams();
    normalizeState();
    render();
  }

  function init() {
    var app = document.getElementById('jlpt-app');
    if (!app) return;
    app.addEventListener('click', onAppClick);
    document.addEventListener('site:langchange', function () { render(); });
    render();
    Site.loadJSON('data/jlpt-practice.json').then(function (data) {
      if (!data || !data.exams || !data.exams.length) throw new Error('empty exams');
      setup(data);
    }).catch(function (err) {
      state.error = err || new Error('load error');
      render();
    });
  }

  window.SiteJlpt = {
    state: state,
    render: render,
    pool: currentPool,
    t: t
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
