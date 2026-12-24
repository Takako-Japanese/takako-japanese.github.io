/* ============================================================
   日本語レッスン — ビジネス日本語ページ
   会話4・敬語ガイド・ビジネス記事4・ミーティング・プレゼンテーション・グラフ説明6
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, Progress = Site.Progress;
  var el = UI.el;

  var DATA = null;
  var BIZ_SUBS = ['conversation', 'keigo', 'articles', 'meeting', 'presentation', 'graph'];
  var state = {
    bizSub: 'conversation',
    activeBizArticleId: null,
    graphOpen: {},
    graphLevel: {}
  };

  function renderBizConversation() {
    el('biz-top-grid').innerHTML = (DATA.business || []).map(function (b) {
      return '\n      <div class="card">\n' +
        '        <div class="tag-row"><span class="tag cat-shakai">' + esc(b.category) + '</span></div>\n' +
        '        <div class="grammar-pat" style="font-size:17px;">' + esc(b.title) + '</div>\n' +
        b.expressions.map(function (e) {
          return '          <div class="grammar-ex"><div style="font-weight:700;">' + esc(e[0]) + '</div><div class="ko">' + esc(e[1]) + ' · ' + esc(e[2]) + '</div></div>\n';
        }).join('') +
        '        <div class="note-label">ミニ会話例</div>\n' +
        '        <div class="grammar-ex" style="background:var(--key-soft);">\n' +
        b.dialogue.map(function (d) {
          return '          <div style="margin-bottom:4px;"><strong>' + esc(d[0]) + ':</strong> ' + esc(d[1]) + '</div>\n';
        }).join('') +
        '        </div>\n      </div>\n    ';
    }).join('');
  }

  function renderBizTop() {
    var sub = state.bizSub;
    BIZ_SUBS.forEach(function (s) {
      var b = el('biz-sub-' + s);
      if (!b) return;
      var on = s === sub;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var detailMode = sub === 'articles' && !!state.activeBizArticleId;
    el('biz-conv-view').style.display = sub === 'conversation' ? 'block' : 'none';
    el('biz-keigo-view').style.display = sub === 'keigo' ? 'block' : 'none';
    el('biz-article-list-view').style.display = (sub === 'articles' && !detailMode) ? 'block' : 'none';
    el('biz-article-detail-view').style.display = detailMode ? 'block' : 'none';
    el('biz-meeting-view').style.display = sub === 'meeting' ? 'block' : 'none';
    el('biz-presentation-view').style.display = sub === 'presentation' ? 'block' : 'none';
    el('biz-graph-view').style.display = sub === 'graph' ? 'block' : 'none';
    if (sub === 'conversation') { renderBizConversation(); return; }
    if (sub === 'keigo') { renderBizKeigo(); return; }
    if (sub === 'meeting') { renderBizMeeting(); return; }
    if (sub === 'presentation') { renderBizPresentation(); return; }
    if (sub === 'graph') { renderBizGraph(); return; }
    if (detailMode) { renderBizArticleDetail(state.activeBizArticleId); return; }
    renderBizArticleList();
  }

  /* ---- 敬語ガイド ---- */
  function renderBizKeigo() {
    var K = DATA.businessKeigo;
    var box = el('biz-keigo-view');
    if (!K) { box.innerHTML = ''; return; }
    var three = K.three.map(function (c) {
      return '\n      <div class="keigo-class-card">\n' +
        '        <div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;">\n' +
        '          <h3 class="keigo-class-name">' + esc(c.name) + '</h3>\n' +
        '          <span class="keigo-class-reading">' + esc(c.reading) + '</span>\n' +
        '        </div>\n' +
        '        <span class="keigo-class-role">' + esc(c.role) + '</span>\n' +
        '        <p class="keigo-class-desc">' + esc(c.desc) + '</p>\n' +
        '        <div class="keigo-class-ex">' + c.examples.map(function (e) { return '<span class="tag">' + esc(e) + '</span>'; }).join('') + '</div>\n' +
        '        <div class="keigo-class-ko">한국어：' + esc(c.ko) + '</div>\n' +
        '      </div>\n    ';
    }).join('');
    var five = K.five.items.map(function (it) {
      return '\n      <li class="keigo-five-item"><strong>' + esc(it.name) + '</strong><span>' + esc(it.desc) + '</span><span class="ex">' + esc(it.example) + '</span></li>\n    ';
    }).join('');
    var ruleCards = K.uchiSoto.rules.map(function (r) {
      return '\n      <div class="keigo-rule-card' + (r.label.indexOf('社外') === 0 ? ' out' : '') + '">\n' +
        '        <span class="keigo-rule-label">' + esc(r.label) + '</span>\n' +
        '        <div class="keigo-rule-title">' + esc(r.title) + '</div>\n' +
        '        <div class="keigo-rule-jp">' + esc(r.jp) + '</div>\n' +
        '        <div class="keigo-rule-ko">' + esc(r.ko) + '</div>\n' +
        '        <div class="keigo-rule-note">' + esc(r.note) + '</div>\n' +
        '      </div>\n    ';
    }).join('');
    var sotoExamples = K.uchiSoto.examples.map(function (e) {
      return '\n      <div class="keigo-soto-ex">\n' +
        '        <div class="keigo-soto-scene">' + esc(e.scene) + '</div>\n' +
        '        <div class="keigo-soto-pair">\n' +
        '          <div class="inside"><span class="lbl">社内（ウチ）</span>' + esc(e.inside) + '</div>\n' +
        '          <div class="outside"><span class="lbl">社外（ソト）</span>' + esc(e.outside) + '</div>\n' +
        '        </div>\n' +
        '      </div>\n    ';
    }).join('');
    var cg = K.conjugation;
    var cgHead = cg.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('');
    var cgRows = cg.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('');
    var ngItems = K.ng.map(function (n) {
      return '\n      <div class="ng-item">\n' +
        '        <div class="ng-ng">× ' + esc(n.ng) + '</div>\n' +
        '        <div class="ng-arrow">↓ 正しい言いかえ</div>\n' +
        '        <div class="ng-ok">○ ' + esc(n.ok) + '</div>\n' +
        '        <p class="ng-why">' + esc(n.why) + '</p>\n' +
        '        <p class="ng-ko">한국어：' + esc(n.ko) + '</p>\n' +
        '      </div>\n    ';
    }).join('');
    var phraseIcon = function (label) { return label === 'メール' ? '✉️' : (label === '電話' ? '📞' : '💻'); };
    var phraseGroups = K.phrases.map(function (g) {
      return '\n      <details class="sub-fold">\n' +
        '        <summary>\n' +
        '          <span class="fold-ico" aria-hidden="true">' + phraseIcon(g.label) + '</span>\n' +
        '          <span class="fold-title">' + esc(g.label) + 'の定型フレーズ</span>\n' +
        '          <span class="cnt-badge">' + g.items.length + '</span>\n' +
        '          <span class="fold-caret" aria-hidden="true">▶</span>\n' +
        '        </summary>\n' +
        '        <div class="fold-body">\n' +
        '          <p class="fold-desc">' + esc(g.desc) + '</p>\n' +
        '          <div class="keigo-phrase-list">\n' +
        g.items.map(function (it) {
          return '            <div class="keigo-phrase"><span class="keigo-phrase-scene">' + esc(it.scene) + '</span><div class="keigo-phrase-jp">' + esc(it.jp) + '</div><div class="keigo-phrase-ko">' + esc(it.ko) + '</div></div>\n';
        }).join('') +
        '          </div>\n        </div>\n      </details>\n    ';
    }).join('');
    var phraseTotal = K.phrases.reduce(function (a, g) { return a + g.items.length; }, 0);

    box.innerHTML =
      '\n      <div class="card keigo-block keigo-basics">\n' +
      '        <div class="fold-head">\n' +
      '          <h2 class="keigo-h">① 敬語の3分類と「ウチ・ソト」</h2>\n' +
      '          <span class="cnt-badge">図解</span>\n' +
      '        </div>\n' +
      '        <p class="keigo-lead">「誰の動作を高めるか」で、3つの型だけ覚えましょう。</p>\n' +
      '        <div class="keigo-three-grid">' + three + '</div>\n' +
      '        <div class="keigo-axis" aria-label="敬語3分類の方向">\n' +
      '          <div class="keigo-axis-item up"><span>相手の動作</span><strong>↑ 高める ＝ 尊敬語</strong></div>\n' +
      '          <div class="keigo-axis-item down"><span>自分・身内の動作</span><strong>↓ 下げる ＝ 謙譲語</strong></div>\n' +
      '          <div class="keigo-axis-item flat"><span>文末・言葉づかい</span><strong>です・ます ＝ 丁寧語</strong></div>\n' +
      '        </div>\n' +
      '        <h3 class="keigo-subhead">ウチ・ソトの切り替え</h3>\n' +
      '        <div class="keigo-soto-map">\n' +
      '          <div class="keigo-soto-side">\n' +
      '            <div class="keigo-soto-sidehead">社内（ウチ）</div>\n' +
      '            <div class="keigo-soto-members">上司・同僚・部下</div>\n' +
      '            <div class="keigo-soto-rule">上司の動作 → <strong>尊敬語でOK</strong></div>\n' +
      '            <div class="keigo-soto-exline">例：部長がおっしゃいました。</div>\n' +
      '          </div>\n' +
      '          <div class="keigo-soto-arrow" aria-hidden="true">➡<br>社外の人に話すとき</div>\n' +
      '          <div class="keigo-soto-side out">\n' +
      '            <div class="keigo-soto-sidehead">社外（ソト）</div>\n' +
      '            <div class="keigo-soto-members">お客様・取引先</div>\n' +
      '            <div class="keigo-soto-rule">身内（上司）も → <strong>呼び捨て＋謙譲語</strong></div>\n' +
      '            <div class="keigo-soto-exline">例：部長の田中が申しました。</div>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '        <details class="sub-fold">\n' +
      '          <summary><span class="fold-ico" aria-hidden="true">🔎</span><span class="fold-title">' + esc(K.five.title) + '</span><span class="cnt-badge">' + K.five.items.length + '分類</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '          <div class="fold-body">\n' +
      '            <p class="keigo-five-note">' + esc(K.five.note) + '</p>\n' +
      '            <ul class="keigo-five-list">' + five + '</ul>\n' +
      '          </div>\n' +
      '        </details>\n' +
      '        <details class="sub-fold">\n' +
      '          <summary><span class="fold-ico" aria-hidden="true">🔁</span><span class="fold-title">ウチ・ソトの言い換えルールと例</span><span class="cnt-badge">ルール' + K.uchiSoto.rules.length + '・例' + K.uchiSoto.examples.length + '</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '          <div class="fold-body">\n' +
      '            <p class="keigo-soto-lead">' + esc(K.uchiSoto.lead) + '</p>\n' +
      '            <div class="keigo-rule-grid">' + ruleCards + '</div>\n' +
      '            <div class="keigo-soto-examples">' + sotoExamples + '</div>\n' +
      '            <div class="keigo-ko-point"><strong>韓国語ポイント</strong>' + esc(K.uchiSoto.koPoint) + '</div>\n' +
      '          </div>\n' +
      '        </details>\n' +
      '      </div>\n\n' +
      '      <details class="fold-card">\n' +
      '        <summary><span class="fold-ico" aria-hidden="true">📋</span><span class="fold-title">② 代表動詞・よく使う表現の敬語変換表</span><span class="cnt-badge">' + cg.rows.length + '行</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '        <div class="fold-body">\n' +
      '          <div class="cmp-card" style="margin-top:0;">\n' +
      '            <div class="cmp-head"><h3 class="cmp-title">普通形 → 尊敬語・謙譲語・丁寧語</h3><span class="cmp-sub">横にスクロールできます</span></div>\n' +
      '            <div class="cmp-scroll" tabindex="0" role="region" aria-label="敬語変換表">\n' +
      '              <table class="cmp-table keigo-table"><thead><tr>' + cgHead + '</tr></thead><tbody>' + cgRows + '</tbody></table>\n' +
      '            </div>\n' +
      '            <div class="cmp-hint">表は横にスクロールできます（→）</div>\n' +
      '            <div class="cmp-tip"><strong>使い分けのポイント：</strong>' + esc(cg.tip.replace(/^ポイント：/, '')) + '</div>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '      </details>\n\n' +
      '      <details class="fold-card">\n' +
      '        <summary><span class="fold-ico" aria-hidden="true">⚠️</span><span class="fold-title">③ ありがちなNG敬語 → 正しい言いかえ</span><span class="cnt-badge coral">' + K.ng.length + '選</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '        <div class="fold-body">\n' +
      '          <div class="ng-list">' + ngItems + '</div>\n' +
      '          <div class="cmp-tip"><strong>覚え方：</strong>' + esc(K.ngTip) + '</div>\n' +
      '        </div>\n' +
      '      </details>\n\n' +
      '      <details class="fold-card">\n' +
      '        <summary><span class="fold-ico" aria-hidden="true">💬</span><span class="fold-title">④ そのまま使えるビジネス定型フレーズ</span><span class="cnt-badge amber">' + phraseTotal + 'フレーズ</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '        <div class="fold-body">' + phraseGroups + '</div>\n' +
      '      </details>\n    ';
  }

  /* ---- ビジネス記事 ---- */
  function renderBizArticleList() {
    var list = DATA.businessArticles || [];
    var doneTotal = list.filter(function (a) { return Progress.isDone(a.id); }).length;
    el('biz-article-count').textContent = 'ビジネス記事 ' + list.length + '本';
    el('biz-article-done-count').textContent = '授業済 ' + doneTotal + ' / ' + list.length;
    var grid = el('biz-article-list');
    grid.innerHTML = '';
    list.forEach(function (a) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card reading-row';
      btn.innerHTML =
        '<div class="tag-row">' +
          '<span class="tag cat-shakai">' + esc(a.category) + '</span>' +
          '<span class="tag">' + esc(a.level) + '</span>' +
          '<span class="tag">' + a.chars.toLocaleString() + '字</span>' +
          (Progress.isDone(a.id) ? '<span class="tag done">授業済</span>' : '') +
        '</div>' +
        '<div class="reading-title">' + esc(a.title) + '</div>' +
        '<div class="reading-meta">' + esc(a.source) + ' ・ ' + esc(a.date) + '</div>';
      btn.addEventListener('click', function () {
        state.activeBizArticleId = a.id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderBizTop();
      });
      grid.appendChild(btn);
    });
  }

  function renderBizArticleDetail(id) {
    var a = (DATA.businessArticles || []).find(function (x) { return x.id === id; });
    if (!a) { state.activeBizArticleId = null; renderBizTop(); return; }
    var done = Progress.isDone(a.id);
    var box = el('biz-article-detail-view');
    box.innerHTML =
      UI.readingHeadHtml('biz-article-back', '← 記事一覧へ') +
      '      <article class="card">\n' +
      '        <div class="tag-row" style="margin-bottom:10px;">\n' +
      '          <span class="tag cat-shakai">' + esc(a.category) + '</span>\n' +
      '          <span class="tag">' + esc(a.levelFull) + '</span>\n' +
      '          <span class="tag">' + a.chars.toLocaleString() + '字</span>\n' +
      (done ? '          <span class="tag done">授業済</span>\n' : '') +
      '        </div>\n' +
      '        <h2 style="margin:0 0 6px;font-size:20px;line-height:1.4;">' + esc(a.title) + '</h2>\n' +
      '        <p style="margin:0 0 18px;font-size:13px;color:var(--quiet);">' + esc(a.source) + ' / ' + esc(a.date) + '</p>\n' +
      '        <div class="reader-body size-' + UI.state.fontSize + '">\n' +
      a.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '\n        </div>\n' +
      '        <h3 class="section-h">重要語彙（' + a.vocab.length + '語）</h3>\n' +
      '        <div class="vocab-grid" id="biz-detail-vocab"></div>\n' +
      '        <h3 class="section-h">会話・ディスカッション質問</h3>\n' +
      '        <ol class="q-list">' + a.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>\n' +
      '        <div class="action-bar">\n' +
      '          <button id="biz-article-done-btn" class="btn ' + (done ? 'done-on' : 'primary') + '" type="button">' + (done ? '授業済（解除する）' : 'この記事を「授業済」にする') + '</button>\n' +
      '        </div>\n' +
      '      </article>\n    ';
    UI.bindReadingDetail(box, {
      backId: 'biz-article-back',
      doneId: 'biz-article-done-btn',
      vocabId: 'biz-detail-vocab',
      vocab: a.vocab,
      onBack: function () {
        state.activeBizArticleId = null;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderBizTop();
      },
      onToggleDone: function () {
        Progress.toggleDone(a.id);
        renderBizArticleDetail(a.id);
      }
    });
  }

  /* ---- ミーティング ---- */
  function renderBizMeeting() {
    var M = DATA.bizMeeting;
    var box = el('biz-meeting-view');
    if (!M) { box.innerHTML = ''; return; }
    var sceneIcons = ['👋', '🗓️', '💭', '🤝', '📝', '✅'];
    var phraseGroups = M.phrases.map(function (g, i) {
      return '\n      <details class="fold-card">\n' +
        '        <summary><span class="fold-ico" aria-hidden="true">' + (sceneIcons[i] || '💬') + '</span><span class="fold-title">' + esc(g.label) + '</span><span class="cnt-badge teal">' + g.items.length + '表現</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
        '        <div class="fold-body">\n' +
        '          <p class="fold-desc">' + esc(g.desc) + '</p>\n' +
        '          <div class="keigo-phrase-list">\n' +
        g.items.map(function (it) {
          return '            <div class="keigo-phrase"><div class="keigo-phrase-jp">' + esc(it.jp) + '</div><div class="keigo-phrase-ko">' + esc(it.ko) + '</div></div>\n';
        }).join('') +
        '          </div>\n        </div>\n      </details>';
    }).join('');
    var termRows = M.terms.map(function (t) {
      return '<tr><td>' + esc(t.term) + '</td><td>' + esc(t.reading) + '</td><td>' + esc(t.meaning) + '</td><td>' + esc(t.ko) + '</td><td>' + esc(t.example) + '</td></tr>';
    }).join('');
    var d = M.dialogue;
    var lines = d.lines.map(function (l, i) {
      return '\n      <div class="biz-dialogue-line' + (i % 2 ? ' alt' : '') + '">\n' +
        '        <span class="biz-dialogue-who">' + esc(l.who) + '</span>\n' +
        '        <div class="biz-dialogue-jp">' + esc(l.jp) + '</div>\n' +
        '        <div class="biz-dialogue-ko">' + esc(l.ko) + '</div>\n' +
        '      </div>';
    }).join('');
    var totalPhrases = M.phrases.reduce(function (a, g) { return a + g.items.length; }, 0);
    box.innerHTML =
      '\n      <div class="card intro-card" style="margin-bottom:12px;">\n' +
      '        <div class="intro-line">\n' +
      '          <span class="intro-ico" aria-hidden="true">🗣️</span>\n' +
      '          <div class="intro-text">\n' +
      '            <h2>ミーティング — 場面別の基本表現と用語</h2>\n' +
      '            <p class="intro-lead">開始から締めまで' + M.phrases.length + '場面' + totalPhrases + '表現・会議用語' + M.terms.length + '語・実践ミニ会話。</p>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '        <details class="mini-tip"><summary>使い方のヒント</summary><div class="mini-tip-body">' + esc(M.intro) + '</div></details>\n' +
      '      </div>\n\n' +
      '      <div class="section-head-strip"><span class="fold-ico" aria-hidden="true">1️⃣</span><h2>場面別 基本表現</h2><span class="cnt-badge">' + M.phrases.length + '場面・' + totalPhrases + '表現</span></div>\n' +
      phraseGroups + '\n\n' +
      '      <details class="fold-card">\n' +
      '        <summary><span class="fold-ico" aria-hidden="true">📚</span><span class="fold-title">② よく使う会議用語</span><span class="cnt-badge amber">' + M.terms.length + '語</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '        <div class="fold-body">\n' +
      '          <div class="cmp-card" style="margin-top:0;">\n' +
      '            <div class="cmp-head"><h3 class="cmp-title">会議でよく耳にする用語</h3><span class="cmp-sub">横にスクロールできます</span></div>\n' +
      '            <div class="cmp-scroll" tabindex="0" role="region" aria-label="会議用語表">\n' +
      '              <table class="cmp-table biz-term-table"><thead><tr><th>用語</th><th>読み</th><th>意味</th><th>韓国語訳</th><th>例文</th></tr></thead><tbody>' + termRows + '</tbody></table>\n' +
      '            </div>\n' +
      '            <div class="cmp-hint">表は横にスクロールできます（→）</div>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '      </details>\n\n' +
      '      <details class="fold-card">\n' +
      '        <summary><span class="fold-ico" aria-hidden="true">🎧</span><span class="fold-title">③ 実践ミニ会話例</span><span class="cnt-badge sky">' + d.lines.length + '発言</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '        <div class="fold-body">\n' +
      '          <div class="note-label" style="margin-top:0;">シーン：' + esc(d.title) + '</div>\n' +
      '          <p class="keigo-lead" style="margin:4px 0 12px;">' + esc(d.setting) + '</p>\n' +
      '          <div class="biz-dialogue">' + lines + '</div>\n' +
      '          <div class="keigo-ko-point"><strong>韓国語ポイント</strong>' + esc(d.koPoint) + '</div>\n' +
      '        </div>\n' +
      '      </details>';
  }

  /* ---- プレゼンテーション ---- */
  function renderBizPresentation() {
    var P = DATA.bizPresentation;
    var box = el('biz-presentation-view');
    if (!P) { box.innerHTML = ''; return; }
    var sceneIcons = ['👋', '🗺️', '🔀', '📊', '✨', '❓', '🙏'];
    var phraseGroups = P.phrases.map(function (g, i) {
      return '\n      <details class="fold-card">\n' +
        '        <summary><span class="fold-ico" aria-hidden="true">' + (sceneIcons[i] || '💬') + '</span><span class="fold-title">' + esc(g.label) + '</span><span class="cnt-badge teal">' + g.items.length + '表現</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
        '        <div class="fold-body">\n' +
        '          <p class="fold-desc">' + esc(g.desc) + '</p>\n' +
        '          <div class="keigo-phrase-list">\n' +
        g.items.map(function (it) {
          return '            <div class="keigo-phrase"><div class="keigo-phrase-jp">' + esc(it.jp) + '</div><div class="keigo-phrase-ko">' + esc(it.ko) + '</div></div>\n';
        }).join('') +
        '          </div>\n        </div>\n      </details>';
    }).join('');
    var termRows = P.terms.map(function (t) {
      return '<tr><td>' + esc(t.term) + '</td><td>' + esc(t.reading) + '</td><td>' + esc(t.meaning) + '</td><td>' + esc(t.ko) + '</td></tr>';
    }).join('');
    var templates = P.templates.map(function (t) {
      return '\n      <div class="pres-template">\n' +
        '        <span class="pres-template-step">' + esc(t.step) + '</span>\n' +
        '        <div class="pres-template-jp">' + esc(t.jp) + '</div>\n' +
        '        <div class="pres-template-ko">' + esc(t.ko) + '</div>\n' +
        '      </div>';
    }).join('');
    var totalPhrases = P.phrases.reduce(function (a, g) { return a + g.items.length; }, 0);
    box.innerHTML =
      '\n      <div class="card intro-card" style="margin-bottom:12px;">\n' +
      '        <div class="intro-line">\n' +
      '          <span class="intro-ico" aria-hidden="true">🎤</span>\n' +
      '          <div class="intro-text">\n' +
      '            <h2>プレゼンテーション — 流れ別の基本表現と用語</h2>\n' +
      '            <p class="intro-lead">あいさつから結びまで' + P.phrases.length + '場面' + totalPhrases + '表現・用語' + P.terms.length + '語・テンプレート' + P.templates.length + '型。</p>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '        <details class="mini-tip"><summary>使い方のヒント</summary><div class="mini-tip-body">' + esc(P.intro) + '</div></details>\n' +
      '      </div>\n\n' +
      '      <div class="section-head-strip"><span class="fold-ico" aria-hidden="true">1️⃣</span><h2>流れ別 基本表現</h2><span class="cnt-badge">' + P.phrases.length + '場面・' + totalPhrases + '表現</span></div>\n' +
      phraseGroups + '\n\n' +
      '      <details class="fold-card">\n' +
      '        <summary><span class="fold-ico" aria-hidden="true">📚</span><span class="fold-title">② よく使うプレゼン用語</span><span class="cnt-badge amber">' + P.terms.length + '語</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '        <div class="fold-body">\n' +
      '          <div class="cmp-card" style="margin-top:0;">\n' +
      '            <div class="cmp-head"><h3 class="cmp-title">プレゼンでよく使う用語</h3><span class="cmp-sub">横にスクロールできます</span></div>\n' +
      '            <div class="cmp-scroll" tabindex="0" role="region" aria-label="プレゼン用語表">\n' +
      '              <table class="cmp-table biz-term-table"><thead><tr><th>用語</th><th>読み</th><th>意味</th><th>韓国語訳</th></tr></thead><tbody>' + termRows + '</tbody></table>\n' +
      '            </div>\n' +
      '            <div class="cmp-hint">表は横にスクロールできます（→）</div>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '      </details>\n\n' +
      '      <details class="fold-card">\n' +
      '        <summary><span class="fold-ico" aria-hidden="true">🧩</span><span class="fold-title">③ すぐ使える導入〜結びテンプレート</span><span class="cnt-badge sky">' + P.templates.length + '型</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '        <div class="fold-body">\n' +
      '          <p class="fold-desc">〇の部分を自分の内容に置きかえて、そのまま使えます。</p>\n' +
      '          <div class="pres-template-list">' + templates + '</div>\n' +
      '        </div>\n' +
      '      </details>';
  }

  /* ---- グラフ説明 ---- */
  var GRAPH_COLORS = ['var(--key)', 'var(--sky)', 'var(--amber)', 'var(--coral)', 'var(--teal)'];

  function svgGraphVBar(c) {
    var W = 340, H = 240, L = 30, R = 12, T = 26, B = 44;
    var vals = c.series[0].values;
    var labels = c.labels;
    var yMax = c.yMax || Math.ceil(Math.max.apply(null, vals) / 10) * 10;
    var ticks = c.yTicks || [0, yMax / 2, yMax];
    var plotW = W - L - R, plotH = H - T - B;
    var n = labels.length;
    var slot = plotW / n;
    var barW = Math.min(36, slot * 0.56);
    var grid = ticks.map(function (tk) {
      var yy = T + plotH * (1 - tk / yMax);
      return '<line x1="' + L + '" y1="' + yy.toFixed(1) + '" x2="' + (W - R) + '" y2="' + yy.toFixed(1) + '" class="ggrid"/><text x="' + (L - 5) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" class="gaxis">' + tk + '</text>';
    }).join('');
    var bars = labels.map(function (lab, i) {
      var v = vals[i];
      var h = plotH * v / yMax;
      var x = L + slot * i + (slot - barW) / 2;
      var y = T + plotH - h;
      var cx = (x + barW / 2).toFixed(1);
      return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="4" fill="' + GRAPH_COLORS[i % GRAPH_COLORS.length] + '"/><text x="' + cx + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" class="gv">' + v + '</text><text x="' + cx + '" y="' + (T + plotH + 17) + '" text-anchor="middle" class="gl">' + esc(lab) + '</text>';
    }).join('');
    return '<svg class="graph-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.title) + '" data-chart-id="' + esc(c.id) + '">' + grid + bars + '</svg>';
  }

  function svgGraphLine(c) {
    var W = 340, H = 240, L = 34, R = 20, T = 28, B = 40;
    var vals = c.series[0].values, labels = c.labels, n = vals.length;
    var yMin = c.yMin != null ? c.yMin : 0;
    var yMax = c.yMax != null ? c.yMax : Math.ceil(Math.max.apply(null, vals) / 10) * 10;
    var ticks = c.yTicks || [yMin, (yMin + yMax) / 2, yMax];
    var plotW = W - L - R, plotH = H - T - B;
    var yOf = function (v) { return T + plotH * (1 - (v - yMin) / (yMax - yMin)); };
    var xOf = function (i) { return (n === 1 ? L + plotW / 2 : L + plotW * i / (n - 1)); };
    var grid = ticks.map(function (tk) {
      var yy = yOf(tk);
      return '<line x1="' + L + '" y1="' + yy.toFixed(1) + '" x2="' + (W - R) + '" y2="' + yy.toFixed(1) + '" class="ggrid"/><text x="' + (L - 5) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" class="gaxis">' + tk + '</text>';
    }).join('');
    var pts = vals.map(function (v, i) { return [xOf(i), yOf(v)]; });
    var linePts = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var baseY = (T + plotH).toFixed(1);
    var area = 'M ' + pts[0][0].toFixed(1) + ' ' + baseY + ' ' + pts.map(function (p) { return 'L ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ') + ' L ' + pts[n - 1][0].toFixed(1) + ' ' + baseY + ' Z';
    var dots = vals.map(function (v, i) {
      var p = pts[i];
      var anchor = i === 0 ? 'start' : (i === n - 1 ? 'end' : 'middle');
      var tx = i === 0 ? p[0] - 2 : (i === n - 1 ? p[0] + 2 : p[0]);
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" fill="var(--key)" stroke="var(--card)" stroke-width="1.5"/><text x="' + tx.toFixed(1) + '" y="' + (p[1] - 9).toFixed(1) + '" text-anchor="' + anchor + '" class="gv">' + v + '</text><text x="' + p[0].toFixed(1) + '" y="' + (T + plotH + 17) + '" text-anchor="middle" class="gl">' + esc(labels[i]) + '</text>';
    }).join('');
    return '<svg class="graph-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.title) + '" data-chart-id="' + esc(c.id) + '">' + grid + '<path d="' + area + '" fill="var(--key-soft)" opacity="0.75"/><polyline points="' + linePts + '" fill="none" stroke="var(--key)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + dots + '</svg>';
  }

  function svgGraphDonut(c) {
    var W = 340, H = 240, cx = 96, cy = 120, r = 54, sw = 26;
    var vals = c.series[0].values, labels = c.labels;
    var total = vals.reduce(function (a, b) { return a + b; }, 0);
    var C = 2 * Math.PI * r;
    var acc = 0;
    var segs = vals.map(function (v, i) {
      var len = C * v / total;
      var off = -C * acc;
      acc += v / total;
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + GRAPH_COLORS[i % GRAPH_COLORS.length] + '" stroke-width="' + sw + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
    }).join('');
    var rows = labels.map(function (lab, i) {
      var yy = 50 + i * 32;
      var v = vals[i];
      return '<circle cx="182" cy="' + (yy - 4) + '" r="5" fill="' + GRAPH_COLORS[i % GRAPH_COLORS.length] + '"/><text x="193" y="' + yy + '" class="gl">' + esc(lab) + '</text><text x="332" y="' + yy + '" text-anchor="end" class="gv">' + v + esc(c.unit || '') + '</text>';
    }).join('');
    return '<svg class="graph-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.title) + '" data-chart-id="' + esc(c.id) + '">' + segs + rows + '</svg>';
  }

  function svgGraphGrouped(c) {
    var W = 340, H = 240, L = 32, R = 10, T = 40, B = 42;
    var labels = c.labels, series = c.series, n = labels.length;
    var maxV = 0;
    series.forEach(function (s) { s.values.forEach(function (v) { if (v > maxV) maxV = v; }); });
    var yMax = c.yMax || Math.ceil(maxV / 10) * 10;
    var ticks = c.yTicks || [0, yMax / 2, yMax];
    var plotW = W - L - R, plotH = H - T - B;
    var grid = ticks.map(function (tk) {
      var yy = T + plotH * (1 - tk / yMax);
      return '<line x1="' + L + '" y1="' + yy.toFixed(1) + '" x2="' + (W - R) + '" y2="' + yy.toFixed(1) + '" class="ggrid"/><text x="' + (L - 5) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" class="gaxis">' + tk + '</text>';
    }).join('');
    var legend = series.map(function (s, j) {
      var lx = 70 + j * 110;
      return '<rect x="' + lx + '" y="10" width="11" height="11" rx="2" fill="' + GRAPH_COLORS[j % GRAPH_COLORS.length] + '"/><text x="' + (lx + 16) + '" y="20" class="gl">' + esc(s.name) + '</text>';
    }).join('');
    var slot = plotW / n;
    var inner = slot * 0.72;
    var gap = 3;
    var bw = (inner - gap * (series.length - 1)) / series.length;
    var bars = labels.map(function (lab, i) {
      var gx = L + slot * i + (slot - inner) / 2;
      var center = (L + slot * i + slot / 2).toFixed(1);
      var rects = series.map(function (s, j) {
        var v = s.values[i];
        var h = plotH * v / yMax;
        var x = gx + j * (bw + gap);
        var y = T + plotH - h;
        return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + GRAPH_COLORS[j % GRAPH_COLORS.length] + '"/><text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" class="gv">' + v + '</text>';
      }).join('');
      return rects + '<text x="' + center + '" y="' + (T + plotH + 17) + '" text-anchor="middle" class="gl">' + esc(lab) + '</text>';
    }).join('');
    return '<svg class="graph-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.title) + '" data-chart-id="' + esc(c.id) + '">' + legend + grid + bars + '</svg>';
  }

  function svgGraphHBar(c) {
    var W = 340, H = 240, L = 92, R = 34, T = 12;
    var vals = c.series[0].values, labels = c.labels, n = vals.length;
    var maxV = 0;
    vals.forEach(function (v) { if (v > maxV) maxV = v; });
    var xMax = c.xMax || Math.ceil(maxV / 10) * 10;
    var ticks = c.xTicks || [0, xMax / 2, xMax];
    var rowH = 38, barH = 22;
    var plotW = W - L - R;
    var bottom = T + rowH * n;
    var grid = ticks.map(function (tk) {
      var xx = L + plotW * tk / xMax;
      return '<line x1="' + xx.toFixed(1) + '" y1="' + T + '" x2="' + xx.toFixed(1) + '" y2="' + bottom + '" class="ggrid"/><text x="' + xx.toFixed(1) + '" y="' + (bottom + 15) + '" text-anchor="middle" class="gaxis">' + tk + '</text>';
    }).join('');
    var bars = labels.map(function (lab, i) {
      var v = vals[i];
      var cy = T + rowH * i + rowH / 2;
      var bw = plotW * v / xMax;
      return '<text x="' + (L - 8) + '" y="' + (cy + 4).toFixed(1) + '" text-anchor="end" class="gl">' + esc(lab) + '</text><rect x="' + L + '" y="' + (cy - barH / 2).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + barH + '" rx="4" fill="' + GRAPH_COLORS[i % GRAPH_COLORS.length] + '"/><text x="' + (L + bw + 6).toFixed(1) + '" y="' + (cy + 4).toFixed(1) + '" class="gv">' + v + '</text>';
    }).join('');
    return '<svg class="graph-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.title) + '" data-chart-id="' + esc(c.id) + '">' + grid + bars + '</svg>';
  }

  function graphSvg(c) {
    if (c.chart === 'vbar') return svgGraphVBar(c);
    if (c.chart === 'line') return svgGraphLine(c);
    if (c.chart === 'donut') return svgGraphDonut(c);
    if (c.chart === 'grouped') return svgGraphGrouped(c);
    if (c.chart === 'hbar') return svgGraphHBar(c);
    return '';
  }

  var GRAPH_LEVELS = [
    { key: 'easy', label: '① 初級・やさしい' },
    { key: 'mid', label: '② 中級・標準ビジネス' },
    { key: 'hard', label: '③ 上級・会議プレゼン' }
  ];

  function graphAnswersOf(c) {
    if (c.modelAnswers) return c.modelAnswers;
    var legacy = { text: c.explanation || '', koPoint: c.koPoints || '' };
    return { easy: legacy, mid: legacy, hard: legacy };
  }

  function graphCardHtml(c, num) {
    var open = !!state.graphOpen[c.id];
    var activeLevel = state.graphLevel[c.id] || 'easy';
    var answers = graphAnswersOf(c);
    var qs = c.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('');
    var levelChips = GRAPH_LEVELS.map(function (l) {
      return '<button type="button" class="graph-level-chip' + (l.key === activeLevel ? ' active' : '') + '" data-graph-level-chip="' + l.key + '" role="tab" aria-selected="' + (l.key === activeLevel ? 'true' : 'false') + '" aria-controls="graph-lv-' + esc(c.id) + '-' + l.key + '">' + esc(l.label) + '</button>';
    }).join('');
    var levelPanels = GRAPH_LEVELS.map(function (l) {
      return '\n            <div class="graph-level-panel" id="graph-lv-' + esc(c.id) + '-' + l.key + '" data-graph-level-panel="' + l.key + '" role="tabpanel"' + (l.key === activeLevel ? '' : ' hidden') + '>\n' +
        '              <p class="graph-exp-text">' + esc((answers[l.key] || {}).text || '') + '</p>\n' +
        '              <div class="keigo-ko-point"><strong>韓国語ポイント</strong>' + esc((answers[l.key] || {}).koPoint || '') + '</div>\n' +
        '            </div>';
    }).join('');
    var vocab = c.vocab.map(function (v) {
      return '\n      <span class="graph-vocab"><strong>' + esc(v.jp) + '</strong>' + (v.reading ? '<span class="gv-read">（' + esc(v.reading) + '）</span>' : '') + '<span class="gv-ko">' + esc(v.ko) + '</span></span>';
    }).join('');
    var numTag = num ? '<span class="tag q-num">Q' + num + '</span>' : '';
    return '\n      <article class="card graph-card" id="graph-card-' + esc(c.id) + '" data-graph-id="' + esc(c.id) + '">\n' +
      '        <div class="graph-card-head">\n' +
      '          <span class="graph-icon-badge" aria-hidden="true">' + esc(c.icon) + '</span>\n' +
      '          <div class="graph-head-text">\n' +
      '            <div class="tag-row">\n' +
      '              ' + numTag + '\n' +
      '              <span class="tag cat-shakai">' + esc(c.field) + '</span>\n' +
      '              <span class="tag">' + esc(c.type) + '</span>\n' +
      '              <span class="tag sample">※練習用サンプル</span>\n' +
      '            </div>\n' +
      '            <h3 class="graph-title">' + esc(c.title) + '</h3>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '        <div class="graph-chart">\n' +
      '          ' + graphSvg(c) + '\n' +
      (c.memo ? '          <div class="graph-memo">' + esc(c.memo) + '</div>\n' : '') +
      '        </div>\n' +
      '        <div class="note-label">質問</div>\n' +
      '        <ol class="q-list graph-q-list">' + qs + '</ol>\n' +
      '        <button type="button" class="btn graph-toggle" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="graph-exp-' + esc(c.id) + '">' + (open ? '説明例を隠す' : '説明例を表示する（3段階）') + '</button>\n' +
      '        <div class="graph-explanation" id="graph-exp-' + esc(c.id) + '"' + (open ? '' : ' hidden') + '>\n' +
      '          <div class="graph-exp-title">説明例（3段階：初級・中級・上級）</div>\n' +
      '          <div class="graph-level-chips" role="tablist" aria-label="難易度を選ぶ">' + levelChips + '</div>\n' +
      '          <div class="graph-level-panels">' + levelPanels + '\n          </div>\n' +
      '          <div class="graph-vocab-box">\n' +
      '            <div class="graph-exp-title" style="margin-top:0;">使える語彙</div>\n' +
      '            <div class="graph-vocab-list">' + vocab + '</div>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '      </article>';
  }

  function toggleGraphExplanation(btn) {
    var card = btn.closest ? btn.closest('.graph-card') : null;
    var panelId = btn.getAttribute('aria-controls');
    var panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;
    var willOpen = panel.hasAttribute('hidden');
    if (willOpen) panel.removeAttribute('hidden');
    else panel.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    btn.textContent = willOpen ? '説明例を隠す' : '説明例を表示する（3段階）';
    if (card && card.dataset) state.graphOpen[card.dataset.graphId] = willOpen;
  }

  function setGraphLevel(btn) {
    var panelId = btn.getAttribute('aria-controls');
    var panel = panelId ? document.getElementById(panelId) : null;
    var level = btn.getAttribute('data-graph-level-chip');
    if (!panel || !level) return;
    var card = panel.closest ? panel.closest('.graph-card') : null;
    var scope = card || document;
    scope.querySelectorAll('[data-graph-level-chip]').forEach(function (b) {
      var on = b === btn;
      b.className = 'graph-level-chip' + (on ? ' active' : '');
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    scope.querySelectorAll('[data-graph-level-panel]').forEach(function (p) {
      if (p.getAttribute('data-graph-level-panel') === level) p.removeAttribute('hidden');
      else p.setAttribute('hidden', '');
    });
    if (card && card.dataset) state.graphLevel[card.dataset.graphId] = level;
  }

  function renderBizGraph() {
    var G = DATA.bizGraph;
    var box = el('biz-graph-view');
    if (!G) { box.innerHTML = ''; return; }
    var P = G.patterns;
    var phraseList = function (list) {
      return list.map(function (it) {
        return '\n      <div class="keigo-phrase">\n' +
          '        <div class="keigo-phrase-jp">' + esc(it.jp) + ' <span style="font-size:12px;color:var(--quiet);font-weight:600;">（' + esc(it.reading) + '）</span></div>\n' +
          '        <div class="keigo-phrase-ko">' + esc(it.ko) + '</div>\n' +
          '        <div class="keigo-phrase-ko" style="margin-top:2px;">例：' + esc(it.example) + '</div>\n' +
          '      </div>';
      }).join('');
    };
    var struct = P.structure.map(function (s) {
      return '\n      <div class="pres-template">\n' +
        '        <span class="pres-template-step">' + esc(s.step) + ' ' + esc(s.label) + '</span>\n' +
        '        <div class="pres-template-jp">' + esc(s.example) + '</div>\n' +
        '        <div class="pres-template-ko">' + esc(s.desc) + '</div>\n' +
        '      </div>';
    }).join('');
    var index = G.charts.map(function (c, i) {
      return '\n      <button type="button" class="graph-index-card" data-goto-graph="' + esc(c.id) + '">\n' +
        '        <span class="graph-index-icon" aria-hidden="true">' + esc(c.icon) + '</span>\n' +
        '        <span class="graph-index-text">\n' +
        '          <span class="graph-index-field">Q' + (i + 1) + '・' + esc(c.field) + '・' + esc(c.type) + '</span>\n' +
        '          <span class="graph-index-title">' + esc(c.title) + '</span>\n' +
        '        </span>\n' +
        '      </button>';
    }).join('');
    var cards = G.charts.map(function (c, i) { return graphCardHtml(c, i + 1); }).join('');
    var totalPat = P.change.length + P.compare.length;
    box.innerHTML =
      '\n      <div class="card intro-card" style="margin-bottom:12px;">\n' +
      '        <div class="intro-line">\n' +
      '          <span class="intro-ico" aria-hidden="true">📊</span>\n' +
      '          <div class="intro-text">\n' +
      '            <h2>グラフ説明 — 基本表現と練習6問</h2>\n' +
      '            <p class="intro-lead">6つのグラフを見て日本語で説明してみましょう。説明例は3段階（初級・中級・上級）です。</p>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '        <details class="mini-tip"><summary>使い方のヒント</summary><div class="mini-tip-body">' + esc(G.intro) + '</div></details>\n' +
      '      </div>\n\n' +
      '      <details class="fold-card">\n' +
      '        <summary><span class="fold-ico" aria-hidden="true">📖</span><span class="fold-title">基本表現・用語・構成の型</span><span class="cnt-badge">表現' + totalPat + '・型' + P.structure.length + '</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '        <div class="fold-body">\n' +
      '          <details class="sub-fold">\n' +
      '            <summary><span class="fold-ico" aria-hidden="true">📈</span><span class="fold-title">動き・変化の表現</span><span class="cnt-badge">' + P.change.length + '</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '            <div class="fold-body"><div class="keigo-phrase-list">' + phraseList(P.change) + '</div></div>\n' +
      '          </details>\n' +
      '          <details class="sub-fold">\n' +
      '            <summary><span class="fold-ico" aria-hidden="true">⚖️</span><span class="fold-title">割合・比較の表現</span><span class="cnt-badge">' + P.compare.length + '</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '            <div class="fold-body"><div class="keigo-phrase-list">' + phraseList(P.compare) + '</div></div>\n' +
      '          </details>\n' +
      '          <details class="sub-fold">\n' +
      '            <summary><span class="fold-ico" aria-hidden="true">🧩</span><span class="fold-title">構成の型（グラフ説明の4ステップ）</span><span class="cnt-badge">' + P.structure.length + '</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
      '            <div class="fold-body"><div class="pres-template-list">' + struct + '</div></div>\n' +
      '          </details>\n' +
      '        </div>\n' +
      '      </details>\n\n' +
      '      <div class="graph-zone-head">\n' +
      '        <h2 class="section-h">練習用グラフ <span class="h-count">全' + G.charts.length + '問</span></h2>\n' +
      '        <span class="cnt-badge amber">※すべてサンプルデータ</span>\n' +
      '      </div>\n' +
      '      <div class="graph-index">' + index + '</div>\n' +
      '      ' + cards + '';
    box.querySelectorAll('[data-goto-graph]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = document.getElementById('graph-card-' + btn.dataset.gotoGraph);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    box.querySelectorAll('.graph-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () { toggleGraphExplanation(btn); });
    });
    box.querySelectorAll('.graph-level-chip').forEach(function (btn) {
      btn.addEventListener('click', function () { setGraphLevel(btn); });
    });
  }

  /* ---- サブ切替 ---- */
  function setBizSub(sub) {
    state.bizSub = BIZ_SUBS.indexOf(sub) !== -1 ? sub : 'conversation';
    state.activeBizArticleId = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderBizTop();
  }

  async function init() {
    DATA = await Site.Data.portal();

    el('biz-sub-conversation').textContent = '💬 会話（' + (DATA.business || []).length + '）';
    el('biz-sub-keigo').textContent = '🙇 敬語ガイド';
    el('biz-sub-articles').textContent = '📰 ビジネス記事（' + (DATA.businessArticles || []).length + '）';
    el('biz-sub-meeting').textContent = '🗣️ ミーティング';
    el('biz-sub-presentation').textContent = '🎤 プレゼンテーション';
    el('biz-sub-graph').textContent = '📊 グラフ説明';

    var params = new URLSearchParams(window.location.search);
    var sub = params.get('sub');
    if (sub && BIZ_SUBS.indexOf(sub) !== -1) state.bizSub = sub;

    UI.on('biz-sub-conversation', 'click', function () { setBizSub('conversation'); });
    UI.on('biz-sub-keigo', 'click', function () { setBizSub('keigo'); });
    UI.on('biz-sub-articles', 'click', function () { setBizSub('articles'); });
    UI.on('biz-sub-meeting', 'click', function () { setBizSub('meeting'); });
    UI.on('biz-sub-presentation', 'click', function () { setBizSub('presentation'); });
    UI.on('biz-sub-graph', 'click', function () { setBizSub('graph'); });

    renderBizTop();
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
