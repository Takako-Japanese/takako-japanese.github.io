/* ============================================================
   日本語レッスン — 旅行ページ（3泊4日の日本国内旅行）
   シーン別会話11本＋リアル表現7テーマ＋旅行用語集72語
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, rubyHtml = Site.rubyHtml, Progress = Site.Progress;
  var el = UI.el;

  var TRAVEL = null, TRAVEL_SCENES = [], TRAVEL_VOCAB = [], TRAVEL_CATS = [], TRAVEL_REAL = null;
  var state = {
    travelSub: 'conversation',
    travelCat: 'すべて',
    travelQuery: '',
    travelOpen: {},
    realOpen: {}
  };

  function travelDayClass(day) {
    if (day === 'Day 1') return 'kind-conv';
    if (day === 'Day 2') return 'kind-kaiwa';
    if (day === 'Day 3') return 'kind-topic';
    return 'cat-bunka';
  }

  function renderTravelConv() {
    var all = TRAVEL_SCENES;
    var doneTotal = all.filter(function (s) { return Progress.isDone(s.id); }).length;
    el('travel-conv-count').textContent = '全' + all.length + 'シーン（Day 1〜Day 4・タップで開く）';
    el('travel-conv-done-count').textContent = '授業済 ' + doneTotal + ' / ' + all.length;
    var box = el('travel-scene-list');
    if (!all.length) {
      box.innerHTML = '<div class="empty-note card">旅行会話がありません。</div>';
      return;
    }
    box.innerHTML = all.map(function (s, i) {
      var done = Progress.isDone(s.id);
      var lvClass = s.level === '初級' ? 'cat-kotoba' : 'cat-bunka';
      return '\n      <details class="card drama-fold travel-fold" id="travel-card-' + esc(s.id) + '" data-travel-id="' + esc(s.id) + '"' + (state.travelOpen && state.travelOpen[s.id] ? ' open' : '') + '>\n' +
        '        <summary class="drama-summary">\n' +
        '          <span class="tag-row">\n' +
        '            <span class="tag ' + travelDayClass(s.day) + '">🗓️ ' + esc(s.day) + '</span>\n' +
        '            <span class="tag ' + lvClass + '">' + esc(s.levelTag) + '</span>\n' +
        '            <span class="tag">' + esc(s.cat) + '</span>\n' +
        (done ? '            <span class="tag done">授業済</span>\n' : '') +
        '            <span class="fold-caret" aria-hidden="true">▶</span>\n' +
        '          </span>\n' +
        '          <span class="reading-title beg-title">' + esc(s.icon) + ' ' + esc(s.title) + '</span>\n' +
        '          <span class="beg-sub">' + esc(s.summary) + '</span>\n' +
        '        </summary>\n' +
        '        <div class="fold-body drama-body-pad">\n' +
        '          <div class="note-label" style="margin-top:0;">会話例（ロールプレイ用）</div>\n' +
        s.dialogue.map(function (x) {
          return '          <div class="grammar-ex tr-line' + (x[0] === '旅行者' ? ' tr-you' : '') + '"><div class="tr-who">' + esc(x[0]) + '</div><div class="tr-jp">' + rubyHtml(x[1]) + '</div><div class="ko">' + esc(x[2]) + '</div></div>\n';
        }).join('') +
        '          <div class="note-label">よく使う定番フレーズ</div>\n' +
        '          <div class="tr-phrase-grid">\n' +
        s.phrases.map(function (p) {
          return '            <div class="tr-phrase"><div class="jp">' + rubyHtml(p[0]) + '</div><div class="ko">' + esc(p[1]) + '</div></div>\n';
        }).join('') +
        '          </div>\n' +
        '          <details class="sub-fold travel-tip">\n' +
        '            <summary><span class="fold-ico" aria-hidden="true">💡</span><span class="fold-title">旅のワンポイント（文化・マナー）</span><span class="fold-caret" aria-hidden="true">▶</span></summary>\n' +
        '            <div class="fold-body">\n' +
        '              <ul class="tr-tip-list">\n' +
        s.tips.map(function (t) { return '                <li>' + rubyHtml(t[0]) + '<span class="ko">' + esc(t[1]) + '</span></li>\n'; }).join('') +
        '              </ul>\n' +
        '            </div>\n' +
        '          </details>\n' +
        '          <div class="action-bar">\n' +
        '            <button type="button" class="btn ' + (done ? 'done-on' : 'primary') + '" data-travel-done="' + esc(s.id) + '">' + (done ? '授業済（解除する）' : 'このシーンを「授業済」にする') + '</button>\n' +
        '          </div>\n' +
        '        </div>\n' +
        '      </details>';
    }).join('');
    if (box.querySelectorAll) {
      box.querySelectorAll('details.travel-fold').forEach(function (det) {
        det.addEventListener('toggle', function () {
          if (!state.travelOpen) state.travelOpen = {};
          state.travelOpen[det.dataset.travelId] = det.open;
        });
      });
      box.querySelectorAll('[data-travel-done]').forEach(function (b) {
        b.addEventListener('click', function () {
          Progress.toggleDone(b.dataset.travelDone);
          renderTravelConv();
        });
      });
    }
  }

  function realAnswerClass(kind) {
    if (kind === 'yes') return ' yes';
    if (kind === 'no') return ' no';
    return ' reply';
  }

  function renderRealItem(g, item) {
    if (g.kind === 'qa') {
      var ans = (item.answers || []).map(function (a) {
        var label = a.label || (a.kind === 'yes' ? 'はい' : a.kind === 'no' ? 'いいえ' : '返し方');
        return '              <div class="rt-answer' + realAnswerClass(a.kind) + '">' +
          '<div class="rt-answer-label">' + esc(label) + '</div>' +
          '<div class="rt-ans-jp">' + rubyHtml(a.jp) + '</div>' +
          '<div class="rt-ko">' + esc(a.ko) + '</div>' +
        '</div>\n';
      }).join('');
      return '        <div class="rt-qa">\n' +
        '          <div class="rt-q-top"><span class="rt-who">店員</span><div class="rt-q-jp">' + rubyHtml(item.q) + '</div></div>\n' +
        '          <div class="rt-ko">' + esc(item.qKo) + '</div>\n' +
        '          <div class="rt-answers">\n' + ans + '          </div>\n' +
        (item.tip ? '          <div class="rt-tip"><strong>💡 コツ：</strong>' + rubyHtml(item.tip) + '<span class="ko">' + esc(item.tipKo) + '</span></div>\n' : '') +
        '        </div>\n';
    }
    if (g.kind === 'pitfall') {
      return '        <div class="rt-pit">\n' +
        '          <div class="rt-pit-scene">' + rubyHtml(item.scene) + ' <span class="rt-scene-ko">' + esc(item.sceneKo) + '</span></div>\n' +
        '          <div class="rt-pit-row"><div class="rt-pit-who">店員</div><div class="rt-jp">' + rubyHtml(item.said) + '</div><div class="rt-ko">' + esc(item.saidKo) + '</div></div>\n' +
        '          <div class="rt-pit-row you"><div class="rt-pit-who">旅行者</div><div class="rt-jp">' + rubyHtml(item.reply) + '</div><div class="rt-ko">' + esc(item.replyKo) + '</div></div>\n' +
        '          <div class="rt-result' + (item.resultType === 'yes' ? ' yes' : ' no') + '">' + rubyHtml(item.result) + ' <span class="ko">' + esc(item.resultKo) + '</span></div>\n' +
        '          <div class="rt-note">' + rubyHtml(item.note) + '<span class="ko">' + esc(item.noteKo) + '</span></div>\n' +
        '        </div>\n';
    }
    return '          <div class="rt-phrase"><div class="jp">' + rubyHtml(item.jp) + '</div><div class="ko">' + esc(item.ko) + '</div>' +
      (item.note ? '<div class="rt-note">' + rubyHtml(item.note) + '<span class="ko">' + esc(item.noteKo) + '</span></div>' : '') +
      '</div>\n';
  }

  function renderTravelRealTalk() {
    var rt = TRAVEL_REAL || {};
    var groups = rt.groups || [];
    var total = groups.reduce(function (a, g) { return a + ((g.items || []).length); }, 0);
    el('travel-real-count').textContent = '全' + groups.length + 'テーマ・' + total + '表現（タップで開く）';
    var box = el('travel-real-list');
    if (!groups.length) {
      box.innerHTML = '<div class="empty-note card">リアル表現がありません。</div>';
      return;
    }
    if (!state.realOpen) state.realOpen = {};
    box.innerHTML = groups.map(function (g) {
      var body;
      if (g.kind === 'qa') body = '<div class="rt-qa-list">' + g.items.map(function (it) { return renderRealItem(g, it); }).join('') + '</div>';
      else if (g.kind === 'pitfall') body = '<div class="rt-pit-list">' + g.items.map(function (it) { return renderRealItem(g, it); }).join('') + '</div>';
      else body = '<div class="rt-phrases">' + g.items.map(function (it) { return renderRealItem(g, it); }).join('') + '</div>';
      return '\n      <details class="card drama-fold travel-fold rt-group" data-real-id="' + esc(g.id) + '"' + (state.realOpen[g.id] ? ' open' : '') + '>\n' +
        '        <summary class="drama-summary">\n' +
        '          <span class="tag-row">\n' +
        '            <span class="tag kind-conv">リアル表現</span>\n' +
        '            <span class="tag">' + esc(g.tag) + '</span>\n' +
        '            <span class="tag">' + g.items.length + '表現</span>\n' +
        '            <span class="fold-caret" aria-hidden="true">▶</span>\n' +
        '          </span>\n' +
        '          <span class="reading-title beg-title">' + esc(g.icon) + ' ' + esc(g.title) + '</span>\n' +
        '          <span class="beg-sub">' + esc(g.summary) + '</span>\n' +
        '        </summary>\n' +
        '        <div class="fold-body drama-body-pad">\n' +
        (g.callout ? '          <div class="rt-callout">' + rubyHtml(g.callout.jp) + '<span class="ko">' + esc(g.callout.ko) + '</span></div>\n' : '') +
        body +
        '        </div>\n' +
        '      </details>';
    }).join('');
    if (box.querySelectorAll) {
      box.querySelectorAll('details.rt-group').forEach(function (det) {
        det.addEventListener('toggle', function () {
          if (!state.realOpen) state.realOpen = {};
          state.realOpen[det.dataset.realId] = det.open;
        });
      });
    }
  }

  function renderTravelTerms() {
    UI.renderChips('travel-cat-chips', TRAVEL_CATS, state.travelCat, function (c) { state.travelCat = c; renderTravelTerms(); });
    var q = state.travelQuery.trim().toLowerCase();
    var list = TRAVEL_VOCAB.filter(function (v) {
      if (state.travelCat !== 'すべて' && v.cat !== state.travelCat) return false;
      if (q) {
        var hay = [v.word, v.reading, v.ko, v.ex, v.exKo, v.cat].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var mCount = TRAVEL_VOCAB.filter(function (v) { return Progress.isMastered(v.id); }).length;
    el('travel-terms-count').textContent = list.length + '語を表示中（全' + TRAVEL_VOCAB.length + '語・6カテゴリ）';
    el('travel-terms-mastered-count').textContent = '覚えた ' + mCount + ' / ' + TRAVEL_VOCAB.length;
    var grid = el('travel-terms-grid');
    if (!list.length) {
      grid.innerHTML = '<div class="empty-note card">該当する旅行用語がありません。</div>';
      return;
    }
    grid.innerHTML = '';
    list.forEach(function (v) {
      var card = document.createElement('div');
      card.className = 'vocab-card on-ground';
      var m = Progress.isMastered(v.id);
      card.innerHTML =
        '<div class="vocab-top">' +
          '<div><span class="vocab-word">' + esc(v.word) + '</span> <span class="vocab-read">' + esc(v.reading) + '</span></div>' +
          '<button type="button" class="vocab-check ' + (m ? 'mastered' : '') + '">' + (m ? '覚えた' : '覚える') + '</button>' +
        '</div>' +
        '<div class="vocab-ko" style="margin-top:6px;font-weight:700;color:var(--text);">' + esc(v.ko) + '</div>' +
        '<div class="vocab-mean" style="font-size:13.5px;">例：' + rubyHtml(v.ex) + '</div>' +
        '<div class="vocab-ko">' + esc(v.exKo) + '</div>' +
        '<div style="margin-top:8px;font-size:12px;color:var(--faint);">' + esc(v.cat) + '</div>';
      card.querySelector('.vocab-check').addEventListener('click', function (e) {
        e.stopPropagation();
        var nm = Progress.toggleMastered(v.id);
        e.target.classList.toggle('mastered', nm);
        e.target.textContent = nm ? '覚えた' : '覚える';
        el('travel-terms-mastered-count').textContent = '覚えた ' + TRAVEL_VOCAB.filter(function (x) { return Progress.isMastered(x.id); }).length + ' / ' + TRAVEL_VOCAB.length;
      });
      grid.appendChild(card);
    });
  }

  function renderTravel() {
    var sub = state.travelSub;
    ['conversation', 'real', 'terms'].forEach(function (s) {
      var b = el('travel-sub-' + s);
      if (!b) return;
      var on = s === sub;
      b.classList.toggle('active', on);
      if (b.setAttribute) b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    el('travel-conv-view').style.display = sub === 'conversation' ? 'block' : 'none';
    el('travel-real-view').style.display = sub === 'real' ? 'block' : 'none';
    el('travel-terms-view').style.display = sub === 'terms' ? 'block' : 'none';
    if (sub === 'conversation') renderTravelConv();
    else if (sub === 'real') renderTravelRealTalk();
    else renderTravelTerms();
  }

  function setTravelSub(sub) {
    state.travelSub = (sub === 'terms') ? 'terms' : (sub === 'real' ? 'real' : 'conversation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderTravel();
  }

  async function init() {
    TRAVEL = await Site.Data.travel();
    TRAVEL_SCENES = TRAVEL.scenes || [];
    TRAVEL_VOCAB = TRAVEL.vocab || [];
    TRAVEL_REAL = TRAVEL.realTalk || null;
    TRAVEL_CATS = ['すべて'].concat(TRAVEL_VOCAB.map(function (v) { return v.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));

    el('travel-sub-conversation').textContent = '🗣️ シーン別会話（' + TRAVEL_SCENES.length + '）';
    if (TRAVEL_REAL) {
      el('travel-sub-real').textContent = '🎧 リアル表現（' + (TRAVEL_REAL.groups || []).length + '）';
    }
    el('travel-sub-terms').textContent = '📖 旅行用語集（' + TRAVEL_VOCAB.length + '語）';

    var params = new URLSearchParams(window.location.search);
    var sub = params.get('sub');
    if (sub === 'terms' || sub === 'real' || sub === 'conversation') state.travelSub = sub;
    // URL の ?q= は旅行用語集の検索の初期値（トップの検索結果から移動したとき）
    var q0 = params.get('q');
    if (q0) {
      state.travelQuery = q0;
      var ts0 = el('travel-search');
      if (ts0) ts0.value = q0;
    }

    UI.on('travel-sub-conversation', 'click', function () { setTravelSub('conversation'); });
    UI.on('travel-sub-real', 'click', function () { setTravelSub('real'); });
    UI.on('travel-sub-terms', 'click', function () { setTravelSub('terms'); });
    UI.on('travel-search', 'input', function (e) { state.travelQuery = e.target.value; renderTravelTerms(); });

    renderTravel();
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
