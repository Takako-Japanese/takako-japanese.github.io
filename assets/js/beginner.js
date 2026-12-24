/* ============================================================
   日本語レッスン — 初級ページ
   五十音表（音声再生）・文法30・会話6・比較表10・助詞一覧・数字・助数詞
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, rubyHtml = Site.rubyHtml, Progress = Site.Progress;
  var el = UI.el;

  var DATA = null, GOJUON = null, JOSHI = null, NUM = null;
  var BEG_LESSONS = [], BEG_TABLES = [], DRAMA_BEG = [];

  var BEG_SUBS = ['gojuon', 'grammar', 'conversation', 'compare', 'joshi', 'numbers'];
  function normBegSub(v) {
    var x = (v === 'list') ? 'grammar' : v;
    return BEG_SUBS.indexOf(x) !== -1 ? x : 'gojuon';
  }

  var state = {
    begSub: 'gojuon',
    begLevel: 'すべて',
    begQuery: '',
    activeBegId: null,
    activeBegConvId: null,
    gojuonScript: (function () { var v = sessionStorage.getItem('ui:gojuonScript'); return (v === 'hira' || v === 'kata' || v === 'both') ? v : 'both'; })()
  };

  var BEG_LEVELS = [
    { value: 'すべて', label: 'すべて' },
    { value: '上', label: '基礎（上）' },
    { value: '下', label: '応用（下）' }
  ];
  function begLevelLabel(b) { return b === '上' ? '基礎（上）' : '応用（下）'; }

  /* ============ 五十音表 ============ */
  var GOJUON_SEGMENTS = [
    { value: 'hira', label: 'ひらがな' },
    { value: 'kata', label: 'カタカナ' },
    { value: 'both', label: '両方' }
  ];
  var GOJUON_NOTE_MAP = {};
  var GOJUON_AUDIO = ["audio/001_a.mp3", "audio/002_i.mp3", "audio/003_u.mp3", "audio/004_e.mp3", "audio/005_o.mp3", "audio/006_ka.mp3", "audio/007_ki.mp3", "audio/008_ku.mp3", "audio/009_ke.mp3", "audio/010_ko.mp3", "audio/011_sa.mp3", "audio/012_shi.mp3", "audio/013_su.mp3", "audio/014_se.mp3", "audio/015_so.mp3", "audio/016_ta.mp3", "audio/017_chi.mp3", "audio/018_tsu.mp3", "audio/019_te.mp3", "audio/020_to.mp3", "audio/021_na.mp3", "audio/022_ni.mp3", "audio/023_nu.mp3", "audio/024_ne.mp3", "audio/025_no.mp3", "audio/026_ha.mp3", "audio/027_hi.mp3", "audio/028_fu.mp3", "audio/029_he.mp3", "audio/030_ho.mp3", "audio/031_ma.mp3", "audio/032_mi.mp3", "audio/033_mu.mp3", "audio/034_me.mp3", "audio/035_mo.mp3", "audio/036_ya.mp3", "audio/037_yu.mp3", "audio/038_yo.mp3", "audio/039_ra.mp3", "audio/040_ri.mp3", "audio/041_ru.mp3", "audio/042_re.mp3", "audio/043_ro.mp3", "audio/044_wa.mp3", "audio/045_wo.mp3", "audio/046_n.mp3", "audio/047_ga.mp3", "audio/048_gi.mp3", "audio/049_gu.mp3", "audio/050_ge.mp3", "audio/051_go.mp3", "audio/052_za.mp3", "audio/053_ji.mp3", "audio/054_zu.mp3", "audio/055_ze.mp3", "audio/056_zo.mp3", "audio/057_da.mp3", "audio/058_ji.mp3", "audio/059_zu.mp3", "audio/060_de.mp3", "audio/061_do.mp3", "audio/062_ba.mp3", "audio/063_bi.mp3", "audio/064_bu.mp3", "audio/065_be.mp3", "audio/066_bo.mp3", "audio/067_pa.mp3", "audio/068_pi.mp3", "audio/069_pu.mp3", "audio/070_pe.mp3", "audio/071_po.mp3", ["audio/yoon_a.mp3", 0.21, 0.53], ["audio/yoon_a.mp3", 2.24, 2.65], ["audio/yoon_a.mp3", 4.36, 4.64], ["audio/yoon_a.mp3", 6.41, 6.8], ["audio/yoon_a.mp3", 8.51, 8.89], ["audio/yoon_a.mp3", 10.61, 11.0], ["audio/yoon_a.mp3", 12.71, 13.1], ["audio/yoon_a.mp3", 14.81, 15.14], ["audio/yoon_a.mp3", 16.89, 17.16], ["audio/yoon_a.mp3", 18.86, 19.23], ["audio/yoon_a.mp3", 20.92, 21.24], ["audio/yoon_a.mp3", 22.92, 23.35], ["audio/yoon_b.mp3", 0.21, 0.73], ["audio/yoon_b.mp3", 2.47, 2.79], ["audio/yoon_b.mp3", 4.59, 4.84], ["audio/yoon_b.mp3", 6.54, 7.1], ["audio/yoon_b.mp3", 8.8, 9.39], ["audio/yoon_b.mp3", 11.08, 11.47], ["audio/yoon_b.mp3", 13.18, 13.54], ["audio/yoon_b.mp3", 15.24, 15.59], ["audio/yoon_b.mp3", 17.3, 17.7], ["audio/yoon_b.mp3", 19.44, 19.81], ["audio/yoon_b.mp3", 21.53, 21.97], ["audio/yoon_b.mp3", 23.72, 24.07], ["audio/yoon_c.mp3", 0.21, 0.48], ["audio/yoon_c.mp3", 2.19, 2.6], ["audio/yoon_c.mp3", 4.31, 4.68], ["audio/yoon_c.mp3", 6.43, 6.72], ["audio/yoon_c.mp3", 8.42, 8.76], ["audio/yoon_c.mp3", 10.48, 10.87], ["audio/yoon_c.mp3", 12.61, 12.9], ["audio/yoon_c.mp3", 14.62, 14.97], ["audio/yoon_c.mp3", 16.66, 17.03]];

  var gojuonAudioSeq = 0;
  var gojuonAudioEl = null;
  var gojuonPlayingCell = null;
  var gojuonStopTimer = null;
  var GOJUON_AUDIO_IDS = ['gojuon-audio', 'gojuon-sprite-0', 'gojuon-sprite-1', 'gojuon-sprite-2'];
  var GOJUON_SPRITE_FILES = ['audio/yoon_a.mp3', 'audio/yoon_b.mp3', 'audio/yoon_c.mp3'];

  function audioUrl(file) {
    if (!file) return '';
    if (/^(https?:)?\//.test(file)) return file;
    return Site.ROOT + file;
  }

  function gojuonStopAudio() {
    if (gojuonStopTimer) { clearInterval(gojuonStopTimer); gojuonStopTimer = null; }
    GOJUON_AUDIO_IDS.forEach(function (id) {
      var a = el(id);
      if (a) { try { a.pause(); a.currentTime = 0; a.muted = false; } catch (e) {} }
    });
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    if (gojuonPlayingCell) {
      gojuonPlayingCell.classList.remove('is-playing');
      gojuonPlayingCell = null;
    }
  }

  function gojuonGetAudio(file) {
    var si = GOJUON_SPRITE_FILES.indexOf(file);
    if (si >= 0) return el('gojuon-sprite-' + si);
    if (!gojuonAudioEl) {
      gojuonAudioEl = el('gojuon-audio');
      if (gojuonAudioEl) {
        gojuonAudioEl.setAttribute('playsinline', '');
        gojuonAudioEl.preload = 'none';
      }
    }
    return gojuonAudioEl;
  }

  function gojuonFallbackSpeak(kana, cellEl) {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      if (cellEl) cellEl.classList.remove('is-playing');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(kana);
      u.lang = 'ja-JP';
      u.rate = 0.85;
      var done = function () { if (cellEl) cellEl.classList.remove('is-playing'); };
      u.onend = done;
      u.onerror = done;
      window.speechSynthesis.speak(u);
    } catch (e) {
      if (cellEl) cellEl.classList.remove('is-playing');
    }
  }

  function playGojuonCell(cellEl) {
    if (!cellEl) return;
    var file = cellEl.dataset.audio || '';
    var kana = cellEl.dataset.kana || '';
    var startStr = cellEl.dataset.audioStart;
    var endStr = cellEl.dataset.audioEnd;
    var start = (startStr !== undefined && startStr !== '') ? parseFloat(startStr) : null;
    var end = (endStr !== undefined && endStr !== '') ? parseFloat(endStr) : null;
    if (!file && !kana) return;
    gojuonStopAudio();
    cellEl.classList.add('is-playing');
    gojuonPlayingCell = cellEl;
    var audio = gojuonGetAudio(file);
    if (!audio) { gojuonFallbackSpeak(kana, cellEl); return; }
    var fellBack = false;
    var fail = function () {
      if (fellBack) return;
      fellBack = true;
      if (gojuonStopTimer) { clearInterval(gojuonStopTimer); gojuonStopTimer = null; }
      cellEl.classList.remove('is-playing');
      if (gojuonPlayingCell === cellEl) gojuonPlayingCell = null;
      gojuonFallbackSpeak(kana, cellEl);
    };
    var finish = function () {
      if (gojuonStopTimer) { clearInterval(gojuonStopTimer); gojuonStopTimer = null; }
      try { audio.pause(); audio.currentTime = 0; } catch (e) {}
      cellEl.classList.remove('is-playing');
      if (gojuonPlayingCell === cellEl) gojuonPlayingCell = null;
    };
    audio.onended = finish;
    audio.onerror = fail;
    try {
      if (start !== null) {
        // 拗音はグループ音声ファイル（yoon_a/b/c）内のオフセットから再生
        if (audio.getAttribute('src') !== file) {
          audio.src = file;
          audio.load();
        }
        var begin = function () {
          if (gojuonPlayingCell !== cellEl) return;
          try {
            audio.muted = false;
            audio.currentTime = start;
            var p = audio.play();
            if (p && typeof p.catch === 'function') p.catch(fail);
            if (end !== null) {
              gojuonStopTimer = setInterval(function () {
                if (gojuonPlayingCell !== cellEl) {
                  clearInterval(gojuonStopTimer); gojuonStopTimer = null; return;
                }
                if (audio.currentTime >= end - 0.015 || audio.ended) finish();
              }, 15);
            }
          } catch (e) { fail(); }
        };
        if (audio.readyState >= 1) {
          begin();
        } else {
          // iOS Safari はジェスチャー内で play() しないと再生が止められることがあるため、
          // muted で先に再生を開始してメタデータ後にシークする
          var onMeta = function () {
            audio.removeEventListener('loadedmetadata', onMeta);
            if (gojuonPlayingCell !== cellEl) return;
            try { audio.pause(); audio.currentTime = start; audio.muted = false; } catch (e) {}
            begin();
          };
          audio.addEventListener('loadedmetadata', onMeta);
          try {
            audio.muted = true;
            audio.load();
            var p0 = audio.play();
            if (p0 && typeof p0.catch === 'function') p0.catch(function () {});
          } catch (e) {}
        }
      } else {
        if (audio.dataset.src !== file) {
          audio.src = file;
          audio.dataset.src = file;
          audio.load();
        } else {
          audio.currentTime = 0;
        }
        var p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(fail);
      }
    } catch (e) {
      fail();
    }
  }

  function gojuonCellHtml(cell, wide) {
    if (!cell) return '<div class="gojuon-cell blank" aria-hidden="true"></div>';
    var hira = cell[0], kata = cell[1], ko = cell[2], rom = cell[3], noteKey = cell[4], koSub = cell[5];
    var hasNote = !!(noteKey && GOJUON_NOTE_MAP[noteKey]);
    var audioEntry = GOJUON_AUDIO[gojuonAudioSeq++] || '';
    var audioFile = Array.isArray(audioEntry) ? (audioEntry[0] || '') : audioEntry;
    var audioStart = (Array.isArray(audioEntry) && audioEntry[1] !== undefined) ? String(audioEntry[1]) : '';
    var audioEnd = (Array.isArray(audioEntry) && audioEntry[2] !== undefined) ? String(audioEntry[2]) : '';
    return '\n      <div class="gojuon-cell' + (hasNote ? ' has-note' : '') + (wide ? ' wide' : '') + '" role="button" tabindex="0" data-audio="' + esc(audioUrl(audioFile)) + '"' +
      (audioStart ? ' data-audio-start="' + esc(audioStart) + '"' : '') + (audioEnd ? ' data-audio-end="' + esc(audioEnd) + '"' : '') +
      ' data-kana="' + esc(hira) + '" aria-label="' + esc(hira) + '（' + esc(rom) + '）の発音を聞く"' + (hasNote ? ' data-note="' + esc(noteKey) + '"' : '') + '>\n' +
      (hasNote ? '        <button type="button" class="gnote-mark" data-note-jump="' + esc(noteKey) + '" aria-label="' + esc(hira) + ' の発音ワンポイントへ"><span class="gnote-pill" aria-hidden="true">※</span></button>\n' : '') +
      '        <div class="gk gk-hira" lang="ja">' + esc(hira) + '</div>\n' +
      '        <div class="gk gk-kata" lang="ja">' + esc(kata) + '</div>\n' +
      '        <div class="gko" lang="ko">' + esc(ko) + (koSub ? '<span class="gko-sub">（' + esc(koSub) + '）</span>' : '') + '</div>\n' +
      '        <div class="grom">' + esc(rom) + '</div>\n' +
      '      </div>\n    ';
  }

  function gojuonGridHtml(sec, extraClass) {
    var cols = sec.cols || [];
    var head = cols.map(function (c) { return '<div class="gojuon-colhead">' + esc(c[0]) + '<small>' + esc(c[1]) + '</small></div>'; }).join('');
    var rows = (sec.rows || []).map(function (row) {
      return row.map(function (c) { return gojuonCellHtml(c, false); }).join('');
    }).join('');
    return '\n      <div class="gojuon-scroll" tabindex="0" role="region" aria-label="' + esc(sec.title) + 'の表">\n' +
      '        <div class="gojuon-grid cols-' + cols.length + (extraClass ? ' ' + extraClass : '') + '">\n' +
      '          ' + head + rows + '\n' +
      '        </div>\n' +
      '      </div>\n    ';
  }

  function gojuonNoteHtml(n) {
    var rows = (n.rows || []).map(function (r) {
      return '\n      <div class="gcoach-row">\n' +
        '        <span class="gcoach-ico" aria-hidden="true">' + esc(r.icon || '') + '</span>\n' +
        '        <div class="gcoach-body">\n' +
        '          <div class="gcoach-label">' + esc(r.label || '') + '</div>\n' +
        '          <p class="gcoach-ja" lang="ja">' + esc(r.ja || '') + '</p>\n' +
        (r.ko ? '          <p class="gcoach-ko" lang="ko">' + esc(r.ko) + '</p>\n' : '') +
        '        </div>\n      </div>';
    }).join('');
    var body = rows || ('<p class="gcoach-ja" lang="ja">' + esc(n.body || '') + '</p>');
    return '\n      <article class="gojuon-note" id="gojuon-note-' + esc(n.id) + '">\n' +
      '        <div class="gojuon-note-title">' + esc(n.title) + '</div>\n' +
      '        <div class="gcoach-list">' + body + '</div>\n' +
      '      </article>\n    ';
  }

  function renderGojuon() {
    var box = el('beg-gojuon-view');
    if (!box) return;
    gojuonStopAudio();
    gojuonAudioEl = null;
    gojuonAudioSeq = 0;
    var mode = GOJUON_SEGMENTS.some(function (sg) { return sg.value === state.gojuonScript; }) ? state.gojuonScript : 'both';
    state.gojuonScript = mode;
    var sections = [
      { key: 'seion', id: 'gojuon-seion', desc: '基本の46音（あ行〜わ行＋ん）。まずはここから。※印のマスは下の「発音ワンポイント」でコツを確認できます。' },
      { key: 'dakuon', id: 'gojuon-dakuon', desc: '濁点「゛」がつく濁音（が・ざ・だ・ば行＝20音）と、半濁点「゜」がつく半濁音（ぱ行＝5音）の25音です。' },
      { key: 'yoon', id: 'gojuon-yoon', desc: 'い段の音＋小さい「ゃ・ゅ・ょ」の33音です。小さい「ゃ・ゅ・ょ」は普通の文字の半分の大きさで書き、3文字で1拍として読みます（例：きゃ＝캬）。' }
    ];
    var secHtml = sections.map(function (s) {
      var sec = GOJUON[s.key];
      if (!sec) return '';
      var gridHtml = gojuonGridHtml(sec);
      var extra = (sec.extra || []).map(function (row) {
        return row.map(function (c) { return gojuonCellHtml(c, true); }).join('');
      }).join('');
      return '\n        <section class="card gojuon-section" id="' + s.id + '">\n' +
        '          <div class="gojuon-section-head">\n' +
        '            <h3>' + esc(sec.title) + '</h3>\n' +
        '            <span class="gojuon-count">' + esc(String(sec.count)) + '文字</span>\n' +
        '          </div>\n' +
        '          <p class="gojuon-desc">' + esc(s.desc) + '</p>\n' +
        '          ' + gridHtml + '\n' +
        (extra ? '          <div class="gojuon-scroll" tabindex="0" role="region" aria-label="ん"><div class="gojuon-grid cols-5 gojuon-extra">' + extra + '</div></div>\n' : '') +
        '        </section>\n      ';
    }).join('');
    var notes = (GOJUON.notes || []).map(gojuonNoteHtml).join('');
    box.className = 'gojuon-wrap mode-' + mode;
    box.innerHTML =
      '<div class="card gojuon-top">\n' +
      '        <div class="tag-row" style="margin-bottom:8px;">\n' +
      '          <span class="tag cat">初級・基礎</span>\n' +
      '          <span class="tag">清音46・濁音半濁音25・拗音33</span>\n' +
      '        </div>\n' +
      '        <h2 style="margin:0 0 6px;font-size:18px;">ひらがな・カタカナ 五十音表（韓国語読み付き）</h2>\n' +
      '        <p style="margin:0;font-size:13.5px;color:var(--quiet);line-height:1.65;">1マスに「ひらがな／カタカナ／韓国語の読み」をまとめました。マスをタップすると発音が聞けます（🔊）。表示を「ひらがな／カタカナ／両方」に切り替えられます。※印を押すと、下の「発音コーチング」でコツを確認できます。表は横にスクロールできます（→）。</p>\n' +
      '        <div class="gojuon-audio-hint"><span aria-hidden="true">🔊</span> マスをタップすると発音が聞けます。<span class="hint-sub">※ を押すと発音のコツへ</span></div>\n' +
      '        <div class="gojuon-toolbar">\n' +
      '          <div class="sub-seg gojuon-seg" id="gojuon-script-seg" role="tablist" aria-label="ひらがな・カタカナの表示切替">\n' +
      GOJUON_SEGMENTS.map(function (sg) {
        return '            <button type="button" role="tab" data-script="' + sg.value + '" class="' + (sg.value === mode ? 'active' : '') + '" aria-selected="' + (sg.value === mode) + '">' + sg.label + '</button>\n';
      }).join('') +
      '          </div>\n' +
      '          <div class="gojuon-jump" aria-label="各表へ移動">\n' +
      '            <button type="button" class="chip" data-gojuon-jump="gojuon-seion">清音 46</button>\n' +
      '            <button type="button" class="chip" data-gojuon-jump="gojuon-dakuon">濁音・半濁音 25</button>\n' +
      '            <button type="button" class="chip" data-gojuon-jump="gojuon-yoon">拗音 33</button>\n' +
      '            <button type="button" class="chip" data-gojuon-jump="gojuon-notes">発音コーチング 10</button>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '      </div>\n' +
      '      ' + secHtml + '\n' +
      '      <section class="card gojuon-section" id="gojuon-notes">\n' +
      '        <div class="gojuon-section-head">\n' +
      '          <h3>韓国語話者向け 発音コーチング（口の形・舌・息）</h3>\n' +
      '        </div>\n' +
      '        <p class="gojuon-desc">つ・ふ・う・ら行・ざ行・し/ち/じ・じゃ行・ん・を、そして濁音と清音の違い。韓国語話者が間違えやすい10のポイントを、👄口の形／👅舌の位置／💨息・声／💡違い・コツの4つで解説します（日本語＋韓国語）。マスの※印を押すと、その解説へ移動します。</p>\n' +
      '        <div class="gojuon-notes-grid">' + notes + '</div>\n' +
      '      </section>\n' +
      '      <audio id="gojuon-audio" preload="none" playsinline hidden></audio>\n' +
      '      <audio id="gojuon-sprite-0" src="' + audioUrl('audio/yoon_a.mp3') + '" preload="auto" playsinline hidden></audio>\n' +
      '      <audio id="gojuon-sprite-1" src="' + audioUrl('audio/yoon_b.mp3') + '" preload="auto" playsinline hidden></audio>\n' +
      '      <audio id="gojuon-sprite-2" src="' + audioUrl('audio/yoon_c.mp3') + '" preload="auto" playsinline hidden></audio>\n    ';
    box.querySelectorAll('#gojuon-script-seg button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.gojuonScript = b.dataset.script;
        sessionStorage.setItem('ui:gojuonScript', state.gojuonScript);
        box.className = 'gojuon-wrap mode-' + state.gojuonScript;
        box.querySelectorAll('#gojuon-script-seg button').forEach(function (x) {
          var on = x.dataset.script === state.gojuonScript;
          x.classList.toggle('active', on);
          x.setAttribute('aria-selected', on ? 'true' : 'false');
        });
      });
    });
    box.querySelectorAll('[data-gojuon-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = document.getElementById(b.dataset.gojuonJump);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    box.querySelectorAll('.gojuon-cell[data-audio]').forEach(function (c) {
      c.addEventListener('click', function () { playGojuonCell(c); });
      c.addEventListener('keydown', function (ev) {
        if (ev.target !== c) return;
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          playGojuonCell(c);
        }
      });
    });
    box.querySelectorAll('.gnote-mark').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var t = document.getElementById('gojuon-note-' + b.dataset.noteJump);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  /* ============ 助詞一覧表 ============ */
  function joshiRowHtml(r) {
    var hay = [r.particle, r.usage, r.ko, r.jp, r.kr, r.note].join(' ').toLowerCase();
    return '\n      <tr data-joshi-hay="' + esc(hay) + '">\n' +
      '        <td><span class="joshi-particle" lang="ja">' + esc(r.particle) + '</span></td>\n' +
      '        <td>' + esc(r.usage) + '</td>\n' +
      '        <td lang="ko">' + esc(r.ko) + '</td>\n' +
      '        <td>\n' +
      '          <div class="joshi-ex-jp" lang="ja">' + esc(r.jp) + '</div>\n' +
      '          <div class="joshi-ex-ko" lang="ko">' + esc(r.kr) + '</div>\n' +
      '        </td>\n' +
      '        <td>' + esc(r.note) + '</td>\n' +
      '      </tr>';
  }

  function joshiTableHtml(sec) {
    return '\n      <section class="card joshi-section" id="' + esc(sec.id) + '">\n' +
      '        <div class="joshi-section-head">\n' +
      '          <h3>' + esc(sec.title) + '</h3>\n' +
      '          <span class="joshi-count">' + sec.rows.length + '個</span>\n' +
      '        </div>\n' +
      '        <p class="joshi-desc">' + esc(sec.desc) + '</p>\n' +
      '        <div class="joshi-scroll" tabindex="0" role="region" aria-label="' + esc(sec.title) + 'の表">\n' +
      '          <table class="joshi-table">\n' +
      '            <thead><tr>' + sec.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead>\n' +
      '            <tbody>' + sec.rows.map(joshiRowHtml).join('') + '</tbody>\n' +
      '          </table>\n' +
      '        </div>\n' +
      '        <div class="joshi-hint">表は横にスクロールできます（→）</div>\n' +
      '      </section>';
  }

  function renderJoshi() {
    var box = el('beg-joshi-view');
    if (!box) return;
    var joshiHay = function (t) { return [t.title, t.subtitle].concat(t.headers || []).concat((t.rows || []).reduce(function (a, r) { return a.concat(r); }, [])).concat([t.tip || '']).join(' ').toLowerCase(); };
    var secHtml = [JOSHI.kaku, JOSHI.fuku].map(joshiTableHtml).join('');
    var cmpHtml = (JOSHI.comparisons || []).map(function (t) { return UI.cmpTableHtml(t, { anchor: t.id, dataHay: joshiHay(t) }); }).join('');
    box.innerHTML =
      '<div class="card joshi-top">\n' +
      '        <div class="tag-row" style="margin-bottom:8px;">\n' +
      '          <span class="tag cat">初級・基礎</span>\n' +
      '          <span class="tag">格助詞10・副助詞・終助詞10・使い分け4組</span>\n' +
      '        </div>\n' +
      '        <h2 style="margin:0 0 6px;font-size:18px;">助詞一覧表（韓国語解説付き）</h2>\n' +
      '        <p style="margin:0;font-size:13.5px;color:var(--quiet);line-height:1.65;">初級でよく使う助詞を「① 基本の格助詞・頻出助詞10個」「② よく使う副助詞・並立・終助詞10個」と、「③ 韓国語話者がよく迷う使い分け4組」のミニ比較表にまとめました。検索ボックスに助詞・韓国語・例文の言葉を入れると、該当する行だけに絞り込めます。</p>\n' +
      '        <div class="joshi-toolbar">\n' +
      '          <input id="joshi-search" class="search-input joshi-search" type="search" placeholder="助詞・用法・韓国語・例文で探す（例：に、밖에、場所）">\n' +
      '        </div>\n' +
      '        <div class="joshi-jump" aria-label="各表へ移動">\n' +
      '          <button type="button" class="chip" data-joshi-jump="joshi-kaku">格助詞10</button>\n' +
      '          <button type="button" class="chip" data-joshi-jump="joshi-fuku">副・終助詞10</button>\n' +
      '          <button type="button" class="chip" data-joshi-jump="joshi-compare">使い分け4組</button>\n' +
      '        </div>\n' +
      '      </div>\n' +
      '      <div id="joshi-empty" class="empty-note card" style="display:none;">条件に一致する助詞が見つかりませんでした。</div>\n' +
      '      ' + secHtml + '\n' +
      '      <section class="card joshi-section" id="joshi-compare">\n' +
      '        <div class="joshi-section-head">\n' +
      '          <h3>③ 韓国語話者がよく迷う「助詞の使い分け」ミニ比較表（4組）</h3>\n' +
      '          <span class="joshi-count">4組</span>\n' +
      '        </div>\n' +
      '        <p class="joshi-desc">似ている助詞の違いを、観点ごとに横並びで比べました。例文は日本語（韓国語訳）の順です。</p>\n' +
      '        ' + cmpHtml + '\n' +
      '      </section>\n    ';
    var input = el('joshi-search');
    var applyFilter = function () {
      var q = (input.value || '').trim().toLowerCase();
      var visible = 0;
      box.querySelectorAll('[data-joshi-hay]').forEach(function (node) {
        var hit = !q || (node.dataset.joshiHay || '').indexOf(q) !== -1;
        node.style.display = hit ? '' : 'none';
        if (hit) visible++;
      });
      box.querySelectorAll('.joshi-section').forEach(function (sec) {
        var any = Array.prototype.slice.call(sec.querySelectorAll('[data-joshi-hay]')).some(function (n) { return n.style.display !== 'none'; });
        sec.style.display = any ? '' : 'none';
      });
      el('joshi-empty').style.display = visible ? 'none' : 'block';
    };
    input.addEventListener('input', applyFilter);
    box.querySelectorAll('[data-joshi-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (input.value) { input.value = ''; applyFilter(); }
        var target = document.getElementById(b.dataset.joshiJump);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ============ 数字・助数詞・カレンダー ============ */
  function simpleNumTableHtml(id, title, countText, desc, headers, rows, extraTop, extraBottom) {
    var body = rows.map(function (r) {
      return '<tr' + (r.hl ? ' class="is-amber"' : '') + '>' + r.cells.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '\n      <section class="card joshi-section" id="' + esc(id) + '">\n' +
      '        <div class="joshi-section-head">\n' +
      '          <h3>' + esc(title) + '</h3>\n' +
      (countText ? '          <span class="joshi-count">' + esc(countText) + '</span>\n' : '') +
      '        </div>\n' +
      (desc ? '        <p class="joshi-desc">' + esc(desc) + '</p>\n' : '') +
      '        ' + (extraTop || '') + '\n' +
      '        <div class="joshi-scroll" tabindex="0" role="region" aria-label="' + esc(title) + 'の表">\n' +
      '          <table class="joshi-table num-table">\n' +
      '            <thead><tr>' + headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead>\n' +
      '            <tbody>' + body + '</tbody>\n' +
      '          </table>\n' +
      '        </div>\n' +
      '        <div class="joshi-hint">表は横にスクロールできます（→）</div>\n' +
      '        ' + (extraBottom || '') + '\n' +
      '      </section>';
  }

  function cntGridHtml(id, title, countText, desc, rows, firstHead, extraBottom) {
    var cols = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '何〜？'];
    var thead = '<tr><th>' + esc(firstHead) + '</th>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
    var body = rows.map(function (g) {
      return '\n      <tr>\n' +
        '        <td><div class="cnt-name" lang="ja">' + esc(g.label) + '</div><div class="cnt-reading">（' + esc(g.reading) + '）</div></td>\n' +
        g.cells.map(function (c) {
          return '<td' + (c.c ? ' class="changed"' : '') + '><span class="cnt-kana" lang="ja">' + esc(c.k) + '</span>' +
            (c.alt ? '<span class="cnt-alt" lang="ja">（' + esc(c.alt) + '）</span>' : '') +
            (c.ko ? '<span class="cnt-ko" lang="ko">' + esc(c.ko) + '</span>' : '') + '</td>';
        }).join('') + '\n      </tr>';
    }).join('');
    return '\n      <section class="card joshi-section" id="' + esc(id) + '">\n' +
      '        <div class="joshi-section-head">\n' +
      '          <h3>' + esc(title) + '</h3>\n' +
      '          <span class="joshi-count">' + esc(countText) + '</span>\n' +
      '        </div>\n' +
      '        <p class="joshi-desc">' + esc(desc) + '</p>\n' +
      '        <div class="cnt-legend"><span><span class="cnt-legend-swatch" aria-hidden="true"></span>琥珀色のマス＝読み方が変わる数字（注意して覚える）</span></div>\n' +
      '        <div class="cnt-scroll" tabindex="0" role="region" aria-label="' + esc(title) + 'の表">\n' +
      '          <table class="cnt-table">\n' +
      '            <thead>' + thead + '</thead>\n' +
      '            <tbody>' + body + '</tbody>\n' +
      '          </table>\n' +
      '        </div>\n' +
      '        <div class="joshi-hint">表は横にスクロールできます（→）</div>\n' +
      '        ' + (extraBottom || '') + '\n' +
      '      </section>';
  }

  function renderNumbers() {
    var box = el('beg-numbers-view');
    if (!box) return;
    var numBadge = function (t) { return '<span class="num-badge" lang="ja">' + esc(t) + '</span>'; };
    var numRows = function (rows) {
      return rows.map(function (r) {
        return { hl: !!r.hl, cells: [numBadge(r.num), '<span class="num-kana" lang="ja">' + esc(r.kana) + '</span>', '<span lang="ko">' + esc(r.ko) + '</span>', esc(r.point)] };
      });
    };
    var hlHtml = '\n      <div class="num-hl-box">\n' +
      '        <div class="num-hl-title">ここがポイント！ 読み方が変わる5つの数字（表の琥珀色の行）</div>\n' +
      '        <div class="num-hl-grid">\n' +
      NUM.largeHighlights.map(function (h) {
        return '            <div class="num-hl-item">\n' +
          '              <span class="num-hl-num" lang="ja">' + esc(h.num) + '</span>\n' +
          '              <span class="num-hl-kana" lang="ja">' + esc(h.kana) + '</span>\n' +
          '              <span class="num-hl-ko" lang="ko">' + esc(h.ko) + '</span>\n' +
          '              <span class="num-hl-rule">' + esc(h.rule) + '</span>\n' +
          '            </div>';
      }).join('') + '\n        </div>\n      </div>';
    var pointsHtml = '<ul class="num-points">' + (NUM.counterPoints || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>';

    var basicHtml = simpleNumTableHtml('num-basic', '① 数字 0〜10（読み分け付き）', '11個',
      '0〜10の基本の数字です。4・7・9は読み方が2つあり、場面で使い分けます（琥珀色の行）。',
      ['数字', '日本語（かな）', '韓国語での読み', 'ワンポイント'], numRows(NUM.basic));

    var tensHtml = simpleNumTableHtml('num-tens', '② 11〜20・30〜90', '17個',
      '11〜20は「じゅう＋数字」、30〜90は「数字＋じゅう」で作ります。14・17・19は「よん・なな・きゅう」が聞き取りやすい言い方です。',
      ['数字', '日本語（かな）', '韓国語での読み', 'ワンポイント'], numRows(NUM.tens));

    var largeHtml = simpleNumTableHtml('num-large', '③ 100〜1億（百・千・万・十万・百万・億）', '22個',
      '100・1,000以降の読み方です。琥珀色の5つ（300・600・800・3,000・8,000）は読み方が変わるので必ず覚えましょう。',
      ['数字', '日本語（かな）', '韓国語での読み', 'ワンポイント'], numRows(NUM.large), hlHtml);

    var tsuHtml = simpleNumTableHtml('num-tsu', '④ 基本の「〜つ」（ひとつ〜とお・いくつ）', '11個',
      'ものを数えるときの基本の言い方です。3・4・6・8は小さい「っ」に注意（琥珀色の行）。10以上は「じゅういっこ」のように「〜個」を使います。',
      ['数字', '読み方（ひらがな）', '韓国語での読み', 'ワンポイント'], numRows(NUM.tsu));

    var counterGridHtml = cntGridHtml('num-counters', '⑤ 代表助数詞 1〜10＋疑問詞の一覧表', '11助数詞',
      '人・本・杯・階・匹・枚・台・個・冊・時・分の読み方です。琥珀色のマスは読み方が変わる数字。下の「音変化のポイント」も一緒に確認しましょう。',
      NUM.counterGrid, '助数詞', pointsHtml);

    var dateRows = NUM.dates.map(function (r) {
      return { hl: !!r.hl, cells: [numBadge(r.day), '<span class="num-kana" lang="ja">' + esc(r.kana) + '</span>', '<span lang="ko">' + esc(r.ko) + '</span>', esc(r.point)] };
    });
    var datesHtml = simpleNumTableHtml('num-dates', '⑥ 日付の読み方 1日〜31日（全31日）', '32個',
      '1日〜31日までの読み方です（「何日」を含む）。琥珀色は不規則な読み方（1〜10日・14日・20日・24日）。11日以降は「数字＋にち」が基本です。',
      ['日付', '読み方（ひらがな）', '韓国語での読み', 'ワンポイント'], dateRows);

    var ordinalGridHtml = cntGridHtml('num-ordinal', '⑦ 序数詞（順番）1〜10＋疑問詞', '3パターン',
      '順番を表す「〜番」「〜番目」「第〜」の1〜10と疑問詞です。「1番」は順位やランキング、「1番目」は順番の位置、「第1」は改まった書き言葉で使います。',
      NUM.ordinalGrid, '序数詞',
      '<ul class="num-points">\n        <li>1番＝いちばん（이치반）。「一番好き」は「제일 좋아해요」の意味にもなる。</li>\n        <li>〜番目：人や物の順番（前から3番目＝앞에서 세 번째）。</li>\n        <li>第〜：改まった表現（第1章＝제1장、第1位＝1위）。話し言葉では「1番」が普通。</li>\n      </ul>');

    var ordOtherRows = NUM.ordinalOthers.map(function (r) {
      return { hl: false, cells: [numBadge(r.term), '<span class="num-kana" lang="ja">' + esc(r.kana) + '</span>', '<span lang="ko">' + esc(r.ko) + '</span>', '<span lang="ko">' + esc(r.mean) + '</span>', esc(r.point)] };
    });
    var ordOthersHtml = simpleNumTableHtml('num-ordinal-others', '⑧ 順番を表す言葉（最初・次・最後）', '3個',
      '「最初」「次」「最後」は文の順序を示すときによく使う言葉です。',
      ['表現', '読み方（ひらがな）', '韓国語での読み', '韓国語の意味', 'ワンポイント'], ordOtherRows);

    var monthsHtml = simpleNumTableHtml('num-months', '⑨ 1月〜12月（いちがつ〜じゅうにがつ）', '13個',
      '1月〜12月と「何月」です。琥珀色の4月（しがつ）・7月（しちがつ）・9月（くがつ）は特別な読み方。6月は「ろくがつ」（ろっがつ ではない）にも注意。',
      ['月', '日本語（かな）', '韓国語での読み', 'ワンポイント'], numRows(NUM.months));

    var wdRows = NUM.weekdays.map(function (r) {
      return { hl: false, cells: [numBadge(r.day), '<span class="num-kana" lang="ja">' + esc(r.kana) + '</span>', '<span lang="ko">' + esc(r.ko) + '</span>', '<span lang="ko">' + esc(r.mean) + '</span>', esc(r.point)] };
    });
    var weekdaysHtml = simpleNumTableHtml('num-weekdays', '⑩ 曜日 月曜日〜日曜日（＋何曜日）', '8個',
      '月曜日〜日曜日と「何曜日」です。韓国語の曜日（월요일〜일요일）と、日本語の読みのハングル表記を並べました。',
      ['曜日', '読み方（ひらがな）', '韓国語での読み（ハングル）', '韓国語の意味', 'ワンポイント'], wdRows);

    var twRows = NUM.timeWords.map(function (r) {
      return { hl: false, cells: ['<span class="num-badge" lang="ja">' + esc(r.group) + '</span>', '<div class="num-word-jp" lang="ja">' + esc(r.kana) + '</div><div class="num-word-kanji" lang="ja">' + esc(r.kanji) + '</div>', '<span lang="ko">' + esc(r.ko) + '</span>', '<span lang="ko">' + esc(r.mean) + '</span>', esc(r.point)] };
    });
    var timeWordsHtml = simpleNumTableHtml('num-timewords', '⑪ 時間・日付のことば（おととい〜あさって など）', '14個',
      '「おととい〜あさって」「先週〜来週」「先月〜来月」「去年〜来年」の14語です。ひらがな・漢字・韓国語の読み・意味をまとめました。',
      ['分類', '日本語（ひらがな・漢字）', '韓国語での読み', '韓国語の意味', 'ワンポイント'], twRows);

    box.innerHTML =
      '<div class="card num-top">\n' +
      '        <div class="tag-row" style="margin-bottom:8px;">\n' +
      '          <span class="tag cat">初級・基礎</span>\n' +
      '          <span class="tag">数字0〜1億・助数詞・日付・カレンダー</span>\n' +
      '        </div>\n' +
      '        <h2 style="margin:0 0 6px;font-size:18px;">数字・助数詞・カレンダー一覧（韓国語読み付き）</h2>\n' +
      '        <p style="margin:0;font-size:13.5px;color:var(--quiet);line-height:1.65;">数字の基本から大きい数、助数詞（〜人・〜本・〜枚…）、日付、序数詞、月・曜日・時間のことばまで、初級で使う数をまとめて一覧にしました。琥珀色のマス・行は読み方が変わる数字です。各表は横にスクロールできます（→）。</p>\n' +
      '        <div class="joshi-jump" style="margin-top:12px;" aria-label="各表へ移動">\n' +
      '          <button type="button" class="chip" data-num-jump="num-basic">0〜10</button>\n' +
      '          <button type="button" class="chip" data-num-jump="num-tens">11〜90</button>\n' +
      '          <button type="button" class="chip" data-num-jump="num-large">100〜億</button>\n' +
      '          <button type="button" class="chip" data-num-jump="num-tsu">〜つ</button>\n' +
      '          <button type="button" class="chip" data-num-jump="num-counters">助数詞</button>\n' +
      '          <button type="button" class="chip" data-num-jump="num-dates">日付1〜31</button>\n' +
      '          <button type="button" class="chip" data-num-jump="num-ordinal">序数詞</button>\n' +
      '          <button type="button" class="chip" data-num-jump="num-months">月1〜12</button>\n' +
      '          <button type="button" class="chip" data-num-jump="num-weekdays">曜日</button>\n' +
      '          <button type="button" class="chip" data-num-jump="num-timewords">時のことば</button>\n' +
      '        </div>\n' +
      '      </div>\n' +
      '      ' + basicHtml + '\n' + tensHtml + '\n' + largeHtml + '\n' + tsuHtml + '\n' + counterGridHtml + '\n' + datesHtml + '\n' +
      ordinalGridHtml + '\n' + ordOthersHtml + '\n' + monthsHtml + '\n' + weekdaysHtml + '\n' + timeWordsHtml + '\n    ';
    box.querySelectorAll('[data-num-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = document.getElementById(b.dataset.numJump);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ============ 初級：文法（30項目） ============ */
  function renderBegChips() {
    var box = el('beg-level-chips');
    if (!box) return;
    box.innerHTML = '';
    BEG_LEVELS.forEach(function (lv) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (lv.value === state.begLevel ? ' active' : '');
      b.textContent = lv.label;
      b.addEventListener('click', function () { state.begLevel = lv.value; renderBeginner(); });
      box.appendChild(b);
    });
  }

  function renderBeginner() {
    var sub = state.begSub;
    if (sub !== 'gojuon') gojuonStopAudio();
    ['grammar', 'conversation', 'compare', 'gojuon', 'joshi', 'numbers'].forEach(function (s) {
      var b = el('beg-sub-' + s);
      if (!b) return;
      var on = s === sub;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var detailView = el('beg-detail-view');
    var convDetailView = el('beg-conv-detail-view');
    var showDetail = !!(state.activeBegId && sub === 'grammar');
    var showConvDetail = !!(state.activeBegConvId && sub === 'conversation');
    el('beg-grammar-view').style.display = (sub === 'grammar' && !showDetail) ? 'block' : 'none';
    el('beg-conv-view').style.display = (sub === 'conversation' && !showConvDetail) ? 'block' : 'none';
    el('beg-compare-view').style.display = (sub === 'compare') ? 'block' : 'none';
    el('beg-gojuon-view').style.display = (sub === 'gojuon') ? 'block' : 'none';
    el('beg-joshi-view').style.display = (sub === 'joshi') ? 'block' : 'none';
    el('beg-numbers-view').style.display = (sub === 'numbers') ? 'block' : 'none';
    detailView.style.display = showDetail ? 'block' : 'none';
    convDetailView.style.display = showConvDetail ? 'block' : 'none';

    if (showDetail) { renderBegDetail(state.activeBegId); return; }
    if (showConvDetail) { renderBegConvDetail(state.activeBegConvId); return; }
    if (sub === 'compare') { renderBegCompare(); return; }
    if (sub === 'gojuon') { renderGojuon(); return; }
    if (sub === 'joshi') { renderJoshi(); return; }
    if (sub === 'numbers') { renderNumbers(); return; }
    if (sub === 'conversation') { renderBegConv(); return; }

    renderBegChips();

    var q = state.begQuery.trim().toLowerCase();
    var filtered = BEG_LESSONS.filter(function (l) {
      if (state.begLevel !== 'すべて' && l.book !== state.begLevel) return false;
      if (!q) return true;
      var n = l.grammarNote || {};
      var noteHay = typeof n === 'string' ? n : [n.lead, n.ko, n.mistake, n.leadKo].concat(n.rules || []).concat(n.rulesKo || []).join(' ');
      var cmp = l.compareTable;
      var cmpHay = cmp ? [cmp.title].concat(cmp.headers || []).concat((cmp.rows || []).reduce(function (a, r) { return a.concat(r); }, [])).concat([cmp.tip || '']).join(' ') : '';
      var hay = [l.title, l.titleKo, l.practice, noteHay, cmpHay]
        .concat(l.grammar.map(function (g) { return [g.pattern, g.form, g.meaning, g.ko]; }).reduce(function (a, b) { return a.concat(b); }, []))
        .concat(l.vocab.map(function (v) { return [v[0], v[1]]; }).reduce(function (a, b) { return a.concat(b); }, []))
        .join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    var doneTotal = BEG_LESSONS.filter(function (l) { return Progress.isBegDone(l.id); }).length;
    el('beg-count').textContent = '全' + BEG_LESSONS.length + '項目中 ' + filtered.length + '項目を表示';
    el('beg-done-count').textContent = '授業済 ' + doneTotal + ' / ' + BEG_LESSONS.length;

    var grid = el('beginner-grid');
    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-note card">条件に合う項目が見つかりませんでした。</div>';
      return;
    }
    grid.innerHTML = '';
    filtered.forEach(function (l) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card reading-row beg-row';
      btn.innerHTML =
        '<div class="tag-row">' +
          '<span class="tag ' + (l.book === '上' ? 'cat' : 'cat-bunka') + '">' + esc(begLevelLabel(l.book)) + '</span>' +
          (Progress.isBegDone(l.id) ? '<span class="tag done">授業済</span>' : '') +
        '</div>' +
        '<div class="reading-title beg-title">' + esc(l.title) + '</div>' +
        '<div class="beg-sub">' + esc(l.titleKo) + '</div>';
      btn.addEventListener('click', function () {
        state.activeBegId = l.id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderBeginner();
      });
      grid.appendChild(btn);
    });
  }

  function renderBegDetail(id) {
    var l = BEG_LESSONS.find(function (x) { return x.id === id; });
    if (!l) return;
    var done = Progress.isBegDone(l.id);
    var box = el('beg-detail-view');
    var isKanaLesson = id === 'bu01' || id === 'bu02';
    var rb = l.ruby || {};
    box.innerHTML =
      '<div class="reader-head">\n' +
      '        <button id="beg-back-to-list" class="btn" type="button">← 一覧へ</button>\n' +
      (isKanaLesson ? '        <button id="beg-detail-gojuon" class="btn primary" type="button">五十音表を見る</button>\n' : '') +
      '      </div>\n' +
      '      <article class="card">\n' +
      '        <div class="tag-row" style="margin-bottom:10px;">\n' +
      '          <span class="tag ' + (l.book === '上' ? 'cat' : 'cat-bunka') + '">' + esc(begLevelLabel(l.book)) + '</span>\n' +
      (done ? '          <span class="tag done">授業済</span>\n' : '') +
      '        </div>\n' +
      '        <h2 class="beg-detail-title" style="margin:0 0 4px;font-size:22px;">' + (rb.title != null ? rubyHtml(rb.title) : esc(l.title)) + '</h2>\n' +
      '        <p class="beg-korean-title">' + esc(l.titleKo) + '</p>\n' +
      '        <h3 class="section-h">目標文法</h3>\n' +
      '        <div class="beg-grammar-list">\n' +
      l.grammar.map(function (g, gi) {
        var gr = (rb.grammar && rb.grammar[gi]) || {};
        return '\n            <div class="grammar-ex">\n' +
          '              <div class="beg-pat">' + (gr.pattern != null ? rubyHtml(gr.pattern) : esc(g.pattern)) + '</div>\n' +
          '              <div class="grammar-form">' + (gr.form != null ? rubyHtml(gr.form) : esc(g.form)) + '</div>\n' +
          '              <div class="beg-meaning">' + (gr.meaning != null ? rubyHtml(gr.meaning) : esc(g.meaning)) + '</div>\n' +
          '              <div class="ko">' + esc(g.ko) + '</div>\n' +
          '            </div>\n          ';
      }).join('') +
      '        </div>\n' +
      '        ' + UI.renderGrammarNote(l) + '\n' +
      (l.compareTable ? '        <h3 class="section-h">一目でわかる比較表</h3>' + UI.cmpTableHtml(l.compareTable) : '') + '\n' +
      '        <h3 class="section-h">コア語彙（' + l.vocab.length + '語）</h3>\n' +
      '        <div class="vocab-grid">\n' +
      l.vocab.map(function (v) {
        return '            <div class="vocab-card" style="cursor:default;"><div class="vocab-word" style="font-size:15.5px;">' + esc(v[0]) + '</div><div class="vocab-ko">' + esc(v[1]) + '</div></div>\n';
      }).join('') +
      '        </div>\n' +
      '        <h3 class="section-h">例文</h3>\n' +
      l.examples.map(function (ex, i) {
        return '          <div class="grammar-ex beg-ruby-text" style="margin-top:8px;"><div style="font-weight:600;">' + ((rb.examples && rb.examples[i] != null) ? rubyHtml(rb.examples[i]) : esc(ex[0])) + '</div><div class="ko">' + esc(ex[1]) + '</div></div>\n';
      }).join('') +
      '        <h3 class="section-h">ミニ会話</h3>\n' +
      l.dialogue.map(function (d, i) {
        return '          <div class="grammar-ex beg-ruby-text" style="margin-top:8px;"><div><strong>' + esc(d[0]) + '：</strong>' + ((rb.dialogue && rb.dialogue[i] != null) ? rubyHtml(rb.dialogue[i]) : esc(d[1])) + '</div><div class="ko">' + esc(d[2]) + '</div></div>\n';
      }).join('') +
      '        <h3 class="section-h">練習・質問</h3>\n' +
      '        <ol class="q-list beg-ruby-text"><li>' + (rb.practice != null ? rubyHtml(rb.practice) : esc(l.practice)) + '</li></ol>\n' +
      '        <div class="action-bar">\n' +
      '          <button id="beg-done-btn" class="btn ' + (done ? 'done-on' : 'primary') + '" type="button">' + (done ? '授業済（解除する）' : 'この項目を「授業済」にする') + '</button>\n' +
      '        </div>\n' +
      '      </article>\n    ';
    el('beg-back-to-list').addEventListener('click', function () {
      state.activeBegId = null;
      renderBeginner();
    });
    var detailGojuonBtn = el('beg-detail-gojuon');
    if (detailGojuonBtn) detailGojuonBtn.addEventListener('click', function () {
      state.activeBegId = null;
      state.begSub = 'gojuon';
      sessionStorage.setItem('ui:begSub', 'gojuon');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderBeginner();
    });
    el('beg-done-btn').addEventListener('click', function () {
      Progress.toggleBegDone(l.id);
      renderBegDetail(l.id);
    });
    box.querySelectorAll('[data-note-lang]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.dataset.noteLang;
        UI.state.begNoteLang = ['ja', 'ko', 'both'].indexOf(v) !== -1 ? v : 'both';
        sessionStorage.setItem('ui:begNoteLang', UI.state.begNoteLang);
        renderBegDetail(l.id);
      });
    });
  }

  /* ============ 初級：比較表（10種） ============ */
  function renderBegCompare() {
    var box = el('beg-compare-view');
    if (!box) return;
    if (!BEG_TABLES.length) {
      box.innerHTML = '<div class="empty-note card">比較表がありません。</div>';
      return;
    }
    box.innerHTML =
      '<div class="card cmp-summary-card">\n' +
      '        <h2 style="margin:0 0 6px;font-size:16px;">初級 比較表まとめ（' + BEG_TABLES.length + '種）</h2>\n' +
      '        <p style="margin:0;font-size:13.5px;color:var(--quiet);line-height:1.6;">似ている表現の違いを一目で確認できる比較表です。チップを押すと、その表へ移動します。</p>\n' +
      '        <div class="chip-row" style="margin-top:10px;">\n' +
      BEG_TABLES.map(function (t, i) { return '<button type="button" class="chip cmp-jump-chip" data-cmp-jump="' + esc(t.id) + '">' + (i + 1) + '. ' + esc(t.shortTitle || t.title) + '</button>'; }).join('') +
      '\n        </div>\n      </div>\n' +
      BEG_TABLES.map(function (t) { return UI.cmpTableHtml(t, { anchor: t.id }); }).join('');
    box.querySelectorAll('[data-cmp-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = document.getElementById(b.dataset.cmpJump);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ============ 初級：会話（6教材） ============ */
  function renderBegConv() {
    var list = DRAMA_BEG;
    var doneTotal = list.filter(function (d) { return Progress.isConvDone(d.id); }).length;
    el('beg-conv-count').textContent = '入門日常会話 ' + list.length + '教材（会話教材）';
    el('beg-conv-done-count').textContent = '授業済 ' + doneTotal + ' / ' + list.length;
    var grid = el('beg-conv-list');
    if (!list.length) {
      grid.innerHTML = '<div class="empty-note card">会話教材がありません。</div>';
      return;
    }
    grid.innerHTML = '';
    list.forEach(function (d) {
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
        state.activeBegConvId = d.id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderBeginner();
      });
      grid.appendChild(btn);
    });
  }

  function renderBegConvDetail(id) {
    var d = DRAMA_BEG.find(function (x) { return x.id === id; });
    if (!d) return;
    var box = el('beg-conv-detail-view');
    box.innerHTML = UI.convDetailHtml(d, { back: 'beg-conv-back', done: 'beg-conv-done-btn' }, '← 会話一覧へ');
    el('beg-conv-back').addEventListener('click', function () {
      state.activeBegConvId = null;
      renderBeginner();
    });
    el('beg-conv-done-btn').addEventListener('click', function () {
      Progress.toggleConvDone(d.id);
      renderBegConvDetail(d.id);
    });
  }

  /* ============ サブ切替 ============ */
  function setBegSub(sub, opts) {
    state.begSub = normBegSub(sub);
    sessionStorage.setItem('ui:begSub', state.begSub);
    state.activeBegId = null;
    state.activeBegConvId = null;
    if (!opts || !opts.noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    renderBeginner();
  }

  async function init() {
    var res = await Promise.all([Site.Data.portal(), Site.Data.gojuon(), Site.Data.joshi(), Site.Data.numbers()]);
    DATA = res[0]; GOJUON = res[1]; JOSHI = res[2]; NUM = res[3];

    BEG_LESSONS = DATA.beginnerLessons || [];
    BEG_TABLES = DATA.comparisonTables || [];
    DRAMA_BEG = (DATA.drama || []).filter(function (d) { return d.level === '初級'; });
    (GOJUON.notes || []).forEach(function (n) { GOJUON_NOTE_MAP[n.id] = n; });

    // サブ切替ボタンのラベル（件数をデータから表示）
    el('beg-sub-grammar').textContent = '📘 文法（' + BEG_LESSONS.length + '）';
    el('beg-sub-conversation').textContent = '💬 会話（' + DRAMA_BEG.length + '）';
    el('beg-sub-compare').textContent = '⚖️ 比較表（' + BEG_TABLES.length + '）';
    el('beg-sub-gojuon').textContent = '🔤 五十音表';
    el('beg-sub-joshi').textContent = '🔗 助詞一覧';
    el('beg-sub-numbers').textContent = '🔢 数字・助数詞';

    // URL の ?sub= で初期表示のサブを指定できる（例：beginner.html?sub=joshi）
    var params = new URLSearchParams(window.location.search);
    var sub = params.get('sub');
    state.begSub = sub ? normBegSub(sub) : normBegSub(sessionStorage.getItem('ui:begSub'));

    UI.on('beg-sub-gojuon', 'click', function () { setBegSub('gojuon'); });
    UI.on('beg-sub-grammar', 'click', function () { setBegSub('grammar'); });
    UI.on('beg-sub-conversation', 'click', function () { setBegSub('conversation'); });
    UI.on('beg-sub-compare', 'click', function () { setBegSub('compare'); });
    UI.on('beg-sub-joshi', 'click', function () { setBegSub('joshi'); });
    UI.on('beg-sub-numbers', 'click', function () { setBegSub('numbers'); });
    UI.on('beg-search', 'input', function (e) { state.begQuery = e.target.value; renderBeginner(); });

    renderBeginner();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init().catch(showError); });
  else init().catch(showError);

  function showError(err) {
    var host = document.querySelector('.app');
    if (!host) return;
    var div = document.createElement('div');
    div.className = 'empty-note card';
    div.style.marginTop = '12px';
    div.textContent = 'データの読み込みに失敗しました。ページを再読み込みしてください。（' + (err && err.message ? err.message : err) + '）';
    host.appendChild(div);
  }
})();
