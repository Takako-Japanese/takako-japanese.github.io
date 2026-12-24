/* ============================================================
   日本語レッスン — ドラマ・映画ページ（全10教材）
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, Progress = Site.Progress;
  var el = UI.el;

  var DRAMA = [];
  var state = { dramaLevel: 'すべて', dramaOpen: {} };

  function renderDrama() {
    UI.renderChips('drama-level-chips', ['すべて', '初級', '中級', '上級'], state.dramaLevel, function (l) {
      state.dramaLevel = l;
      renderDrama();
    });
    var all = DRAMA;
    var list = all.filter(function (d) { return state.dramaLevel === 'すべて' || d.level === state.dramaLevel; });
    el('drama-count').textContent = '全' + all.length + '教材中 ' + list.length + '教材を表示（タップで開く）';
    var box = el('drama-list');
    box.innerHTML = list.map(function (d) {
      var done = Progress.isConvDone(d.id);
      return '\n      <details class="card drama-fold" id="drama-card-' + esc(d.id) + '" data-drama-id="' + esc(d.id) + '"' + (state.dramaOpen && state.dramaOpen[d.id] ? ' open' : '') + '>\n' +
        '        <summary class="drama-summary">\n' +
        '          <span class="tag-row">\n' +
        '            <span class="tag kind-conv">会話教材</span>\n' +
        '            <span class="tag ' + (d.level === '初級' ? 'cat-kotoba' : d.level === '中級' ? 'cat-bunka' : 'cat-shakai') + '">' + esc(d.level) + '</span>\n' +
        '            <span class="tag">' + esc(d.genre) + '</span>\n' +
        (done ? '            <span class="tag done">授業済</span>\n' : '') +
        '            <span class="fold-caret" aria-hidden="true">▶</span>\n' +
        '          </span>\n' +
        '          <span class="reading-title beg-title">' + esc(d.title) + '</span>\n' +
        '          <span class="beg-sub">モチーフ：' + esc(d.work) + (d.year ? '（' + esc(d.year) + '）' : '') + '</span>\n' +
        '        </summary>\n' +
        '        <div class="fold-body drama-body-pad">\n' +
        '          ' + UI.dramaBodyHtml(d, { omitHead: true }) + '\n' +
        '          <div class="action-bar">\n' +
        '            <button type="button" class="btn ' + (done ? 'done-on' : '') + '" data-drama-done="' + esc(d.id) + '">' + (done ? '授業済（解除する）' : 'この会話教材を「授業済」にする') + '</button>\n' +
        '          </div>\n' +
        '        </div>\n' +
        '      </details>';
    }).join('');
    if (box.querySelectorAll) {
      box.querySelectorAll('details.drama-fold').forEach(function (det) {
        det.addEventListener('toggle', function () {
          if (!state.dramaOpen) state.dramaOpen = {};
          state.dramaOpen[det.dataset.dramaId] = det.open;
        });
      });
      box.querySelectorAll('[data-drama-done]').forEach(function (b) {
        b.addEventListener('click', function () {
          Progress.toggleConvDone(b.dataset.dramaDone);
          renderDrama();
        });
      });
    }
  }

  async function init() {
    var DATA = await Site.Data.portal();
    DRAMA = DATA.drama || [];
    renderDrama();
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
