/* ============================================================
   日本語レッスン — 共通UI部品
   比較表・文法解説・会話教材の本文・語彙カードなど、
   複数ページで使う描画パーツをまとめています。
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var esc = Site.esc;
  var rubyHtml = Site.rubyHtml;
  var Progress = Site.Progress;

  var state = {
    fontSize: (function () { var v = sessionStorage.getItem('ui:fontSize'); return (v === 'sm' || v === 'lg') ? v : 'md'; })(),
    begNoteLang: (function () { var v = sessionStorage.getItem('ui:begNoteLang'); return (v === 'ja' || v === 'ko') ? v : 'both'; })()
  };

  function el(id) { return document.getElementById(id); }

  /* ---- 比較表 ---- */
  function cmpTableHtml(t, opts) {
    var o = opts || {};
    var headers = (t.headers || []).map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('');
    var rows = (t.rows || []).map(function (r) {
      return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
    }).join('');
    /* 韓国語での読み方の補足（data/joshi.json の comparisons[].readingKo があるときだけ表示） */
    var readItems = (t.readingKo && t.readingKo.items) || [];
    var readHtml = readItems.length ?
      '        <div class="cmp-reading" data-no-i18n>\n' +
      '          <div class="cmp-reading-head">\n' +
      '            <span class="joshi-read-badge"><span class="joshi-badge-ko" lang="ko">읽는 법</span><span class="joshi-badge-ja" lang="ja">読み方</span></span>\n' +
      '            <span class="cmp-reading-title"><span class="joshi-legend-ja" lang="ja">この比較表の助詞の読み方</span><span class="joshi-legend-ko" lang="ko">이 비교표 조사의 읽는 법</span></span>\n' +
      '          </div>\n' +
      '          <ul class="cmp-reading-list">' + readItems.map(function (it) {
        return '<li>' +
          '<span class="cmp-reading-particle" lang="ja">「' + esc(it.particle) + '」</span>' +
          '<span class="joshi-read-main" lang="ko">' + esc(it.readKo) + '</span>' +
          (it.readJa ? '<span class="joshi-read-ja" lang="ja">(' + esc(it.readJa) + ')</span>' : '') +
          (it.tip ? '<span class="cmp-reading-tip" lang="ko">' + esc(it.tip) + '</span>' : '') +
          '</li>';
      }).join('') + '</ul>\n' +
      '        </div>\n' : '';
    return '\n      <div class="cmp-card"' + (o.anchor ? ' id="' + esc(o.anchor) + '"' : '') + (o.dataHay ? ' data-joshi-hay="' + esc(o.dataHay) + '"' : '') + '>\n' +
      '        <div class="cmp-head">\n' +
      '          <h3 class="cmp-title">' + esc(t.title || '') + '</h3>\n' +
      (t.subtitle ? '          <span class="cmp-sub">' + esc(t.subtitle) + '</span>\n' : '') +
      '        </div>\n' +
      '        <div class="cmp-scroll" tabindex="0" role="region" aria-label="' + esc(t.title || '比較表') + '">\n' +
      '          <table class="cmp-table">\n' +
      '            <thead><tr>' + headers + '</tr></thead>\n' +
      '            <tbody>' + rows + '</tbody>\n' +
      '          </table>\n' +
      '        </div>\n' +
      '        <div class="cmp-hint">表は横にスクロールできます（→）</div>\n' +
      readHtml +
      (t.tip ? '        <div class="cmp-tip"><strong>使い分けのポイント：</strong>' + esc(t.tip) + '</div>\n' : '') +
      '      </div>\n    ';
  }

  /* ---- 基本文型と韓国語表記を並べて表示（日本語文型 / 韓国語表記） ---- */
  function patternPairHtml(jpHtml, ko, opts) {
    var o = opts || {};
    var cls = 'pattern-pair' + (o.className ? ' ' + o.className : '');
    return '<span class="' + cls + '">' +
      '<span class="pat-jp">' + jpHtml + '</span>' +
      (ko ? '<span class="pat-sep" aria-hidden="true">/</span><span class="pat-ko" lang="ko">' + esc(ko) + '</span>' : '') +
      '</span>';
  }

  /* ---- 初級 文法ノート（日本語／한국어／両方 の切替つき） ---- */
  function renderGrammarNote(l) {
    var n = l.grammarNote;
    if (!n) return '';
    if (typeof n === 'string') {
      return '<div class="beg-note"><div class="beg-note-head">文法解説</div><p class="beg-note-lead">' + esc(n) + '</p></div>';
    }
    var rb = l.ruby || {};
    var lang = state.begNoteLang || 'both';
    var hasKo = !!(n.leadKo || (n.rulesKo && n.rulesKo.length));
    var showJa = !hasKo || lang !== 'ko';
    var showKo = !hasKo || lang !== 'ja';
    var rubRules = (rb.noteRules && rb.noteRules.length) ? rb.noteRules : null;
    var jaLeadHtml = rb.noteLead != null ? rubyHtml(rb.noteLead) : esc(n.lead || '');
    var jaRulesHtml = (n.rules || []).map(function (r, i) {
      return '<li>' + ((rubRules && rubRules[i] != null) ? rubyHtml(rubRules[i]) : esc(r)) + '</li>';
    }).join('');
    function btn(v, label) {
      return '<button type="button" class="beg-lang-btn' + (lang === v ? ' active' : '') + '" data-note-lang="' + v + '" aria-pressed="' + (lang === v ? 'true' : 'false') + '">' + label + '</button>';
    }
    return '\n      <div class="beg-note">\n' +
      '        <div class="beg-note-top">\n' +
      '          <div class="beg-note-head">文法解説・活用ルール</div>\n' +
      (hasKo ? '          <div class="beg-lang-switch" role="group" aria-label="解説の表示言語">\n            ' + btn('ja', '日本語') + btn('ko', '한국어') + btn('both', '両方') + '\n          </div>\n' : '') +
      '        </div>\n' +
      (showJa ? '        <p class="beg-note-lead' + (hasKo ? ' beg-ruby-text' : '') + '">' + jaLeadHtml + '</p>\n' +
        ((n.rules && n.rules.length) ? '        <ul class="beg-note-rules' + (hasKo ? ' beg-ruby-text' : '') + '">' + jaRulesHtml + '</ul>\n' : '') : '') +
      ((showKo && hasKo) ? '        <div class="beg-note-kr">\n          <div class="beg-note-subhead">한국어 설명</div>\n' +
        (n.leadKo ? '          <p class="beg-note-lead">' + esc(n.leadKo) + '</p>\n' : '') +
        ((n.rulesKo && n.rulesKo.length) ? '          <ul class="beg-note-rules">' + n.rulesKo.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>\n' : '') +
        '        </div>\n' : '') +
      ((showKo && n.ko) ? '        <p class="beg-note-ko"><strong>한국어 포인트：</strong>' + esc(n.ko) + '</p>\n' : '') +
      ((showKo && n.mistake) ? '        <div class="beg-note-mistake"><strong>韓国語話者がよく間違えるポイント：</strong>' + esc(n.mistake) + '</div>\n' : '') +
      '      </div>\n    ';
  }

  /* ---- 会話教材（ドラマ・映画モチーフ）の本文 ---- */
  function dramaBodyHtml(d, opts) {
    var o = opts || {};
    var headTag = o.detail ? 'h2' : 'h3';
    var titleStyle = o.detail
      ? 'margin:10px 0 6px;font-size:20px;line-height:1.4;'
      : 'margin:9px 0 4px;font-size:18px;';
    var headHtml = o.omitHead ? '' : '\n      <div class="tag-row">\n' +
      (o.badge ? '        <span class="tag kind-conv">' + esc(o.badge) + '</span>\n' : '') +
      '        <span class="tag ' + (d.level === '初級' ? 'cat-kotoba' : d.level === '中級' ? 'cat-bunka' : 'cat-shakai') + '">' + esc(d.level) + '</span>\n' +
      '        <span class="tag work-tag">モチーフ作品：' + esc(d.work) + (d.year ? '（' + esc(d.year) + (d.platform ? '・' + esc(d.platform) : '') + '）' : '') + '</span>\n' +
      '        <span class="tag">' + esc(d.genre) + '</span>\n' +
      (o.showDone ? '        <span class="tag done">授業済</span>\n' : '') +
      '      </div>\n' +
      '      <' + headTag + ' style="' + titleStyle + '">' + esc(d.title) + '</' + headTag + '>';
    return headHtml + '\n' +
      '      <div style="font-size:13px;color:var(--quiet);margin-bottom:10px;">場面：' + esc(d.scene) + '</div>\n' +
      '      <div class="drama-phrase-box">\n' +
      '        <div class="drama-phrase-label">代表的なひとこと表現</div>\n' +
      '        <p class="drama-phrase">「' + esc(d.iconicPhrase) + '」</p>\n' +
      '        <p class="drama-phrase-note">' + esc(d.phraseNote) + '</p>\n' +
      '        <div class="drama-note">※著作権に配慮し、会話本文は作品の雰囲気をもとにしたオリジナルです。</div>\n' +
      '      </div>\n' +
      '      <div class="note-label">セリフ（ロールプレイ用）</div>\n' +
      d.dialogue.map(function (x) {
        return '        <div class="grammar-ex">\n          <div><strong>' + esc(x[0]) + '：</strong>' + esc(x[1]) + '</div>\n          <div class="ko">' + esc(x[2]) + '</div>\n        </div>\n';
      }).join('') +
      '      <div class="note-label">キー表現・語彙</div>\n' +
      '      <div class="vocab-grid" style="margin-top:4px;">\n' +
      d.vocab.map(function (x) {
        return '          <div class="vocab-card" style="cursor:default;"><div class="vocab-word" style="font-size:15px;">' + esc(x[0]) + '</div><div class="vocab-ko">' + esc(x[1]) + '</div></div>\n';
      }).join('') +
      '      </div>\n' +
      '      <div class="note-label">会話のポイント</div>\n' +
      '      <p style="margin:0;font-size:14px;line-height:1.65;">' + esc(d.point) + '</p>\n' +
      '      <div class="note-label">会話・練習質問</div>\n' +
      '      <ol class="q-list" style="margin-top:4px;">\n' +
      d.questions.map(function (q) { return '        <li>' + esc(q) + '</li>\n'; }).join('') +
      '      </ol>\n    ';
  }

  /* ---- 会話教材の詳細ビュー ---- */
  function convDetailHtml(d, ids, backLabel) {
    var done = Progress.isConvDone(d.id);
    return '\n      <div class="reader-head">\n' +
      '        <button id="' + ids.back + '" class="btn" type="button">' + esc(backLabel) + '</button>\n' +
      '      </div>\n' +
      '      <article class="card">\n' +
      '        ' + dramaBodyHtml(d, { badge: '会話教材', detail: true, showDone: done }) + '\n' +
      '        <div class="action-bar">\n' +
      '          <button id="' + ids.done + '" class="btn ' + (done ? 'done-on' : 'primary') + '" type="button">' + (done ? '授業済（解除する）' : 'この会話教材を「授業済」にする') + '</button>\n' +
      '        </div>\n' +
      '      </article>\n    ';
  }

  /* ---- コラムの詳細ビュー ---- */
  function readingHeadHtml(backId, backLabel) {
    return '\n      <div class="reader-head">\n' +
      '        <button id="' + backId + '" class="btn" type="button">' + esc(backLabel) + '</button>\n' +
      '        <div class="font-seg" aria-label="本文の文字サイズ">\n' +
      '          <button type="button" data-sz="sm" class="' + (state.fontSize === 'sm' ? 'active' : '') + '">小</button>\n' +
      '          <button type="button" data-sz="md" class="' + (state.fontSize === 'md' ? 'active' : '') + '">標準</button>\n' +
      '          <button type="button" data-sz="lg" class="' + (state.fontSize === 'lg' ? 'active' : '') + '">大</button>\n' +
      '        </div>\n' +
      '      </div>\n    ';
  }

  /* コラム詳細のボタン類を配線する */
  function bindReadingDetail(box, opts) {
    var back = box.querySelector('#' + opts.backId);
    if (back) back.addEventListener('click', opts.onBack);
    box.querySelectorAll('.font-seg button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.fontSize = b.getAttribute('data-sz');
        sessionStorage.setItem('ui:fontSize', state.fontSize);
        box.querySelectorAll('.font-seg button').forEach(function (x) { x.classList.toggle('active', x === b); });
        var body = box.querySelector('.reader-body');
        if (body) body.className = 'reader-body size-' + state.fontSize;
      });
    });
    var doneBtn = box.querySelector('#' + opts.doneId);
    if (doneBtn) doneBtn.addEventListener('click', opts.onToggleDone);
    // 重要語彙カード
    var dv = box.querySelector('#' + (opts.vocabId || 'detail-vocab'));
    if (dv && opts.vocab) {
      opts.vocab.forEach(function (v) { dv.appendChild(vocabCardEl(v)); });
    }
  }

  /* ---- 語彙カード（習得済チェック付き） ---- */
  function vocabCardEl(v, opts) {
    var o = opts || {};
    var labelDone = o.masteredLabel || '習得済';
    var card = document.createElement('div');
    card.className = 'vocab-card' + (o.onGround ? ' on-ground' : '');
    var m = Progress.isMastered(v.id);
    card.innerHTML =
      '<div class="vocab-top">' +
        '<div><span class="vocab-word">' + esc(v.word) + '</span> <span class="vocab-read">' + esc(v.reading) + '</span></div>' +
        '<button type="button" class="vocab-check' + (m ? ' mastered' : '') + '">' + (m ? labelDone : '覚える') + '</button>' +
      '</div>' +
      '<div class="vocab-mean">' + esc(v.meaning) + '</div>' +
      '<div class="vocab-ko">' + esc(v.ko) + '</div>' +
      (o.footer ? '<div style="margin-top:8px;font-size:12px;color:var(--faint);">' + esc(o.footer) + '</div>' : '');
    card.querySelector('.vocab-check').addEventListener('click', function (e) {
      e.stopPropagation();
      var nm = Progress.toggleMastered(v.id);
      e.target.classList.toggle('mastered', nm);
      e.target.textContent = nm ? labelDone : '覚える';
      if (o.onToggle) o.onToggle(nm, v);
    });
    return card;
  }

  /* ---- 絞り込みチップ ---- */
  function renderChips(container, items, active, onClick) {
    var box = (typeof container === 'string') ? el(container) : container;
    if (!box) return;
    box.innerHTML = '';
    items.forEach(function (item) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (item === active ? ' active' : '');
      b.textContent = item;
      b.addEventListener('click', function () { onClick(item); });
      box.appendChild(b);
    });
  }

  /* ---- 配下の id にイベントを付ける（要素が無ければ何もしない） ---- */
  function on(id, ev, fn) {
    var node = el(id);
    if (node) node.addEventListener(ev, fn);
  }

  window.UI = {
    state: state,
    el: el,
    on: on,
    cmpTableHtml: cmpTableHtml,
    patternPairHtml: patternPairHtml,
    renderGrammarNote: renderGrammarNote,
    dramaBodyHtml: dramaBodyHtml,
    convDetailHtml: convDetailHtml,
    readingHeadHtml: readingHeadHtml,
    bindReadingDetail: bindReadingDetail,
    vocabCardEl: vocabCardEl,
    renderChips: renderChips
  };
})();
