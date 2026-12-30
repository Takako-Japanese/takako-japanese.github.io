/* ============================================================
   日本語レッスン — 初級ページ
   五十音表（音声再生）・数字・助数詞・位置表現・助詞一覧・複合動詞・文法32・比較表12・会話6
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, rubyHtml = Site.rubyHtml, Progress = Site.Progress;
  var el = UI.el;

  var DATA = null, GOJUON = null, JOSHI = null, NUM = null, POS = null, COMPOUND = null;
  var BEG_LESSONS = [], BEG_TABLES = [], DRAMA_BEG = [];

  var BEG_SUBS = ['gojuon', 'numbers', 'position', 'joshi', 'compound', 'grammar', 'compare', 'conversation'];
  function normBegSub(v) {
    var x = (v === 'list') ? 'grammar' : v;
    return BEG_SUBS.indexOf(x) !== -1 ? x : 'gojuon';
  }

  var state = {
    begSub: 'gojuon',
    begLevel: 'すべて',
    begQuery: '',
    begCmpQuery: '',
    activeBegId: null,
    activeBegConvId: null,
    gojuonScript: (function () { var v = sessionStorage.getItem('ui:gojuonScript'); return (v === 'hira' || v === 'kata' || v === 'both') ? v : 'both'; })()
  };

  var BEG_LEVELS = [
    { value: 'すべて', label: 'すべて', ko: '전체' },
    { value: '上', label: '前半15（超入門）', ko: '초입문' },
    { value: '下', label: '後半17（基本）', ko: '기본' },
    { value: '未完了', label: '未完了', ko: '미완료' }
  ];
  function begLevelLabel(b) { return b === '上' ? '超入門' : '基本'; }
  function pad2(n) { n = Number(n) || 0; return (n < 10 ? '0' : '') + n; }
  function scrollToNode(node) {
    if (!node) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var y = node.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0) - 10;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }
  function pickExample(l) {
    var exs = l.examples || [];
    var ex = exs[0] || ['', ''];
    return { i: 0, jp: ex[0], ko: ex[1] };
  }
  function bindNoteLang(l, root) {
    root.querySelectorAll('[data-note-lang]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.dataset.noteLang;
        UI.state.begNoteLang = ['ja', 'ko', 'both'].indexOf(v) !== -1 ? v : 'both';
        sessionStorage.setItem('ui:begNoteLang', UI.state.begNoteLang);
        var wrap = el('beg-note-wrap');
        if (wrap) {
          wrap.innerHTML = UI.renderGrammarNote(l);
          bindNoteLang(l, wrap);
        }
      });
    });
  }

  /* ============ 五十音表 ============ */
  var GOJUON_SEGMENTS = [
    { value: 'hira', label: 'ひらがな' },
    { value: 'kata', label: 'カタカナ' },
    { value: 'both', label: '両方' }
  ];
  var GOJUON_NOTE_MAP = {};
  var GOJUON_AUDIO = ["audio/001_a.mp3", "audio/002_i.mp3", "audio/003_u.mp3", "audio/004_e.mp3", "audio/005_o.mp3", "audio/006_ka.mp3", "audio/007_ki.mp3", "audio/008_ku.mp3", "audio/009_ke.mp3", "audio/010_ko.mp3", "audio/011_sa.mp3", "audio/012_shi.mp3", "audio/013_su.mp3", "audio/014_se.mp3", "audio/015_so.mp3", "audio/016_ta.mp3", "audio/017_chi.mp3", "audio/018_tsu.mp3", "audio/019_te.mp3", "audio/020_to.mp3", "audio/021_na.mp3", "audio/022_ni.mp3", "audio/023_nu.mp3", "audio/024_ne.mp3", "audio/025_no.mp3", "audio/026_ha.mp3", "audio/027_hi.mp3", "audio/028_fu.mp3", "audio/029_he.mp3", "audio/030_ho.mp3", "audio/031_ma.mp3", "audio/032_mi.mp3", "audio/033_mu.mp3", "audio/034_me.mp3", "audio/035_mo.mp3", "audio/036_ya.mp3", "audio/037_yu.mp3", "audio/038_yo.mp3", "audio/039_ra.mp3", "audio/040_ri.mp3", "audio/041_ru.mp3", "audio/042_re.mp3", "audio/043_ro.mp3", "audio/044_wa.mp3", "audio/045_wo.mp3", "audio/046_n.mp3", "audio/047_ga.mp3", "audio/048_gi.mp3", "audio/049_gu.mp3", "audio/050_ge.mp3", "audio/051_go.mp3", "audio/052_za.mp3", "audio/053_ji.mp3", "audio/054_zu.mp3", "audio/055_ze.mp3", "audio/056_zo.mp3", "audio/057_da.mp3", "audio/058_ji2.mp3", "audio/059_zu2.mp3", "audio/060_de.mp3", "audio/061_do.mp3", "audio/062_ba.mp3", "audio/063_bi.mp3", "audio/064_bu.mp3", "audio/065_be.mp3", "audio/066_bo.mp3", "audio/067_pa.mp3", "audio/068_pi.mp3", "audio/069_pu.mp3", "audio/070_pe.mp3", "audio/071_po.mp3", "audio/072_kya.mp3", "audio/073_kyu.mp3", "audio/074_kyo.mp3", "audio/075_sha.mp3", "audio/076_shu.mp3", "audio/077_sho.mp3", "audio/078_cha.mp3", "audio/079_chu.mp3", "audio/080_cho.mp3", "audio/081_nya.mp3", "audio/082_nyu.mp3", "audio/083_nyo.mp3", "audio/084_hya.mp3", "audio/085_hyu.mp3", "audio/086_hyo.mp3", "audio/087_mya.mp3", "audio/088_myu.mp3", "audio/089_myo.mp3", "audio/090_rya.mp3", "audio/091_ryu.mp3", "audio/092_ryo.mp3", "audio/093_gya.mp3", "audio/094_gyu.mp3", "audio/095_gyo.mp3", "audio/096_ja.mp3", "audio/097_ju.mp3", "audio/098_jo.mp3", "audio/099_bya.mp3", "audio/100_byu.mp3", "audio/101_byo.mp3", "audio/102_pya.mp3", "audio/103_pyu.mp3", "audio/104_pyo.mp3"];

  var gojuonAudioSeq = 0;
  var gojuonAudioEl = null;
  var gojuonPlayingCell = null;

  function audioUrl(file) {
    if (!file) return '';
    if (/^(https?:)?\//.test(file)) return file;
    return Site.ROOT + file;
  }

  function gojuonStopAudio() {
    if (gojuonAudioEl) {
      try { gojuonAudioEl.pause(); gojuonAudioEl.currentTime = 0; } catch (e) {}
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    if (gojuonPlayingCell) {
      gojuonPlayingCell.classList.remove('is-playing');
      gojuonPlayingCell = null;
    }
  }

  function gojuonGetAudio() {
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
    if (!file && !kana) return;
    gojuonStopAudio();
    cellEl.classList.add('is-playing');
    gojuonPlayingCell = cellEl;
    var audio = gojuonGetAudio();
    if (!audio) { gojuonFallbackSpeak(kana, cellEl); return; }
    var fellBack = false;
    var fail = function () {
      if (fellBack) return;
      fellBack = true;
      cellEl.classList.remove('is-playing');
      if (gojuonPlayingCell === cellEl) gojuonPlayingCell = null;
      gojuonFallbackSpeak(kana, cellEl);
    };
    var finish = function () {
      try { audio.pause(); audio.currentTime = 0; } catch (e) {}
      cellEl.classList.remove('is-playing');
      if (gojuonPlayingCell === cellEl) gojuonPlayingCell = null;
    };
    audio.onended = finish;
    audio.onerror = fail;
    try {
      // 1マス＝1音声ファイル（清音46・濁音半濁音25・拗音33の全104音）。タップしたマスの音声へ切り替える
      if (audio.dataset.src !== file) {
        audio.src = file;
        audio.dataset.src = file;
        audio.load();
      } else {
        audio.currentTime = 0;
      }
      var p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(fail);
    } catch (e) {
      fail();
    }
  }

  function gojuonCellHtml(cell, wide) {
    if (!cell) return '<div class="gojuon-cell blank" aria-hidden="true"></div>';
    var hira = cell[0], kata = cell[1], ko = cell[2], rom = cell[3], noteKey = cell[4], koSub = cell[5];
    var hasNote = !!(noteKey && GOJUON_NOTE_MAP[noteKey]);
    var audioFile = GOJUON_AUDIO[gojuonAudioSeq++] || '';
    return '\n      <div class="gojuon-cell' + (hasNote ? ' has-note' : '') + (wide ? ' wide' : '') + '" role="button" tabindex="0" data-audio="' + esc(audioUrl(audioFile)) + '"' +
      ' data-kana="' + esc(hira) + '" data-kana-kata="' + esc(kata) + '" aria-label="' + esc(hira) + '・' + esc(kata) + '（' + esc(rom) + '）の発音を聞く"' + (hasNote ? ' data-note="' + esc(noteKey) + '"' : '') + '>\n' +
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
      '        <p lang="ko" style="margin:6px 0 0;font-size:12.5px;color:var(--quiet);font-weight:600;line-height:1.55;word-break:keep-all;">각 칸을 탭하면 발음을 들을 수 있습니다. ※를 누르면 발음 코칭으로</p>\n' +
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
      '      <audio id="gojuon-audio" preload="none" playsinline hidden></audio>\n    ';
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
  /* 韓国語での読み方バッジ（表示中の言語に合わせて「읽는 법／読み方」を出し分け） */
  function joshiReadBadgeHtml() {
    return '<span class="joshi-read-badge"><span class="joshi-badge-ko" lang="ko">읽는 법</span><span class="joshi-badge-ja" lang="ja">読み方</span></span>';
  }

  function joshiReadCellHtml(r) {
    var key = !!r.readKey;
    return '<td class="joshi-read' + (key ? ' is-key' : '') + '">' +
      '<div class="joshi-read-top">' +
      (key ? joshiReadBadgeHtml() : '') +
      '<span class="joshi-read-main" lang="ko">' + esc(r.readKo) + '</span>' +
      (r.readJa ? '<span class="joshi-read-ja" lang="ja">(' + esc(r.readJa) + ')</span>' : '') +
      '</div>' +
      (r.readTip ? '<div class="joshi-read-tip" lang="ko">' + esc(r.readTip) + '</div>' : '') +
      '</td>';
  }

  function joshiRowHtml(r) {
    var hay = [r.particle, r.readKo, r.readJa, r.readTip, r.usage, r.ko, r.jp, r.kr, r.note].join(' ').toLowerCase();
    return '\n      <tr' + (r.readKey ? ' class="is-readkey"' : '') + ' data-joshi-hay="' + esc(hay) + '">\n' +
      '        <td><span class="joshi-particle" lang="ja">' + esc(r.particle) + '</span></td>\n' +
      '        ' + joshiReadCellHtml(r) + '\n' +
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
    var joshiHay = function (t) {
      var readHay = ((t.readingKo && t.readingKo.items) || []).map(function (it) { return [it.particle, it.readKo, it.readJa, it.tip].join(' '); }).join(' ');
      return [t.title, t.subtitle].concat(t.headers || []).concat((t.rows || []).reduce(function (a, r) { return a.concat(r); }, [])).concat([t.tip || '', readHay]).join(' ').toLowerCase();
    };
    var secHtml = [JOSHI.kaku, JOSHI.fuku].map(joshiTableHtml).join('');
    var cmpHtml = (JOSHI.comparisons || []).map(function (t) { return UI.cmpTableHtml(t, { anchor: t.id, dataHay: joshiHay(t) }); }).join('');
    box.innerHTML =
      '<div class="card joshi-top">\n' +
      '        <div class="tag-row" style="margin-bottom:8px;">\n' +
      '          <span class="tag cat">初級・基礎</span>\n' +
      '          <span class="tag">格助詞10・副助詞・終助詞10・使い分け4組</span>\n' +
      '        </div>\n' +
      '        <h2 style="margin:0 0 6px;font-size:18px;">助詞一覧表（韓国語解説・読み方付き）</h2>\n' +
      '        <p style="margin:0;font-size:13.5px;color:var(--quiet);line-height:1.65;">初級でよく使う助詞を「① 基本の格助詞・頻出助詞10個」「② よく使う副助詞・並立・終助詞10個」と、「③ 韓国語話者がよく迷う使い分け4組」のミニ比較表にまとめました。各助詞には韓国語での読み方と発音のワンポイントも付けました。検索ボックスに助詞・韓国語・例文の言葉を入れると、該当する行だけに絞り込めます。</p>\n' +
      '        <div class="joshi-read-legend">\n' +
      '          ' + joshiReadBadgeHtml() + '\n' +
      '          <span class="joshi-legend-ja" lang="ja">助詞の「は」は「わ」、「を」は「お」、「へ」は「え」と読みます。ほかの助詞にも、韓国語での読み方と発音のポイントを付けました。</span>\n' +
      '          <span class="joshi-legend-ko" lang="ko">조사 「は」는 「와」, 「を」는 「お」, 「へ」는 「え」로 읽어요. 다른 조사에도 한국어 읽는 법과 발음 포인트를 붙였어요.</span>\n' +
      '        </div>\n' +
      '        <div class="joshi-toolbar">\n' +
      '          <input id="joshi-search" class="search-input joshi-search" type="search" placeholder="助詞・読み方・用法・韓国語・例文で探す（例：に、와、밖에、場所）">\n' +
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

  /* ============ 共通：強調マーカー（«…»） ============ */
  function emphHtml(s) {
    var src = String(s == null ? '' : s);
    var out = '', last = 0, m;
    var re = /«([^»]+)»/g;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      out += '<strong class="em-key">' + esc(m[1]) + '</strong>';
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  /* ============ 位置表現（イラスト付き） ============ */
  function pR(v) { return Math.round(v * 10) / 10; }
  function pGround(y) {
    y = (y == null) ? 116 : y;
    return '<line class="p-ground" x1="14" y1="' + y + '" x2="186" y2="' + y + '"/>';
  }
  function pArrowHead(x, y, ang) {
    var L = 8, W = 4.5;
    var bx = x - Math.cos(ang) * L, by = y - Math.sin(ang) * L;
    var nx = -Math.sin(ang) * W, ny = Math.cos(ang) * W;
    return '<polygon class="p-arrowhead" points="' + pR(x) + ',' + pR(y) + ' ' + pR(bx + nx) + ',' + pR(by + ny) + ' ' + pR(bx - nx) + ',' + pR(by - ny) + '"/>';
  }
  function pArrow(x1, y1, x2, y2, both) {
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var s = '<line class="p-arrowline" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>' + pArrowHead(x2, y2, ang);
    if (both) s += pArrowHead(x1, y1, ang + Math.PI);
    return s;
  }
  function pCat(x, y, s, opts) {
    opts = opts || {};
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    g += '<path class="p-cat-ear" d="M -12 -11 L -15 -25 L -2 -17 Z"/>';
    g += '<path class="p-cat-ear" d="M 12 -11 L 15 -25 L 2 -17 Z"/>';
    if (opts.body !== false) g += '<ellipse class="p-cat-body" cx="0" cy="21" rx="12" ry="10"/>';
    g += '<circle class="p-cat-head" cx="0" cy="0" r="15"/>';
    g += '<circle class="p-eye" cx="-5.5" cy="-1.5" r="2"/><circle class="p-eye" cx="5.5" cy="-1.5" r="2"/>';
    g += '<path class="p-nose" d="M -2.2 3.4 L 2.2 3.4 L 0 6 Z"/>';
    g += '<path class="p-mouth" d="M 0 6.4 Q -3.4 9.8 -5.4 7.2 M 0 6.4 Q 3.4 9.8 5.4 7.2"/>';
    g += '<path class="p-whisker" d="M -16 2 L -25 0 M -16 5 L -25 6 M 16 2 L 25 0 M 16 5 L 25 6"/>';
    g += '</g>';
    return g;
  }
  function pTable(cx, topY, w, legBottom) {
    var x = cx - w / 2;
    var legW = 6;
    var lx = x + Math.round(w * 0.08);
    var rx = x + w - Math.round(w * 0.08) - legW;
    var lh = Math.max(4, legBottom - topY - 11);
    return '<rect class="p-table" x="' + pR(x) + '" y="' + topY + '" width="' + w + '" height="11" rx="3"/>' +
      '<rect class="p-leg" x="' + lx + '" y="' + (topY + 11) + '" width="' + legW + '" height="' + pR(lh) + '" rx="2"/>' +
      '<rect class="p-leg" x="' + rx + '" y="' + (topY + 11) + '" width="' + legW + '" height="' + pR(lh) + '" rx="2"/>';
  }
  function pHouse(cx, baseY, w) {
    var sc = w / 60;
    var wallH = 52 * sc, roofH = 30 * sc;
    var x = cx - w / 2, top = baseY - wallH;
    return '<polygon class="p-roof" points="' + pR(cx - w / 2 - 6 * sc) + ',' + pR(top + 2) + ' ' + pR(cx) + ',' + pR(top - roofH) + ' ' + pR(cx + w / 2 + 6 * sc) + ',' + pR(top + 2) + '"/>' +
      '<rect class="p-wall" x="' + pR(x) + '" y="' + pR(top) + '" width="' + w + '" height="' + pR(wallH) + '" rx="' + pR(3 * sc) + '"/>' +
      '<rect class="p-door" x="' + pR(cx - 9 * sc) + '" y="' + pR(baseY - 22 * sc) + '" width="' + pR(18 * sc) + '" height="' + pR(22 * sc) + '" rx="' + pR(2 * sc) + '"/>' +
      '<circle class="p-hwin" cx="' + pR(cx + 14 * sc) + '" cy="' + pR(top + 20 * sc) + '" r="' + pR(6 * sc) + '"/>';
  }
  function pViewer(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path class="p-person-body" d="M -17 32 Q -17 13 0 13 Q 17 13 17 32 Z"/>' +
      '<circle class="p-person-head" cx="0" cy="0" r="11"/>' +
      '</g>';
  }
  function pPerson(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path class="p-person-body" d="M -12 14 Q -12 9 0 9 Q 12 9 12 14 L 11 50 L 3 50 L 1 24 L -1 24 L -3 50 L -11 50 Z"/>' +
      '<circle class="p-person-head" cx="0" cy="0" r="10"/>' +
      '</g>';
  }
  function pText(t, x, y) {
    return '<text class="p-label" x="' + x + '" y="' + y + '" text-anchor="middle">' + esc(t) + '</text>';
  }

  var POS_ILLUS = {
    ue: function () {
      return pGround(116) + pTable(100, 82, 104, 116) +
        '<ellipse class="p-zone" cx="100" cy="82" rx="36" ry="5.5"/>' +
        pCat(100, 52, 0.9);
    },
    shita: function () {
      return pGround(116) + pTable(100, 20, 116, 58) +
        '<ellipse class="p-zone" cx="100" cy="112" rx="30" ry="5"/>' +
        pCat(100, 88.1, 0.9);
    },
    naka: function () {
      return pGround(116) +
        '<rect class="p-box-back" x="52" y="40" width="96" height="64" rx="6"/>' +
        '<rect class="p-zone" x="60" y="46" width="80" height="32" rx="5"/>' +
        pCat(100, 64, 0.85, { body: false }) +
        '<rect class="p-box-front" x="52" y="76" width="96" height="36" rx="6"/>' +
        '<line class="p-box-rim" x1="52" y1="76" x2="148" y2="76"/>';
    },
    soto: function () {
      return pGround(116) + pHouse(68, 112, 66) +
        '<ellipse class="p-zone" cx="152" cy="112" rx="28" ry="5.5"/>' +
        pCat(152, 87.2, 0.8);
    },
    mae: function () {
      return pGround(118) + pTable(100, 16, 84, 36) +
        '<ellipse class="p-zone" cx="100" cy="96" rx="28" ry="5"/>' +
        pCat(100, 71.8, 0.78) +
        pViewer(100, 106.8, 0.6) + pText('あなた', 132, 118);
    },
    ushiro: function () {
      return pGround(118) +
        '<ellipse class="p-zone-ring" cx="100" cy="56" rx="27" ry="23"/>' +
        pCat(100, 56, 0.8) +
        pTable(100, 80, 88, 118) +
        pViewer(100, 106.8, 0.6) + pText('あなた', 132, 118);
    },
    migi: function () {
      return pGround(118) + pTable(92, 34, 70, 60) +
        '<ellipse class="p-zone" cx="160" cy="114" rx="25" ry="5"/>' +
        pCat(160, 95.7, 0.72) +
        pArrow(112, 104, 138, 104) +
        pViewer(92, 107.4, 0.58) + pText('あなた', 120, 119);
    },
    hidari: function () {
      return pGround(118) + pTable(108, 34, 70, 60) +
        '<ellipse class="p-zone" cx="40" cy="114" rx="25" ry="5"/>' +
        pCat(40, 95.7, 0.72) +
        pArrow(88, 104, 62, 104) +
        pViewer(108, 107.4, 0.58) + pText('あなた', 80, 119);
    },
    tonari: function () {
      return pGround(118) + pHouse(46, 112, 56) + pHouse(110, 112, 56) +
        '<rect class="p-zone-rect" x="140" y="70" width="52" height="46" rx="8"/>' +
        pCat(166, 89.7, 0.72);
    },
    yoko: function () {
      return pGround(118) + pTable(90, 46, 72, 92) +
        '<rect class="p-zone-rect" x="134" y="48" width="56" height="68" rx="10"/>' +
        pCat(162, 94.8, 0.75) +
        pArrow(126, 36, 190, 36, true);
    },
    soba: function () {
      return pGround(118) +
        '<ellipse class="p-zone-ring" cx="96" cy="82" rx="60" ry="40"/>' +
        pPerson(64, 64, 1.02) +
        pCat(114, 92.6, 0.82);
    },
    chikaku: function () {
      return pGround(116) +
        '<ellipse class="p-zone-ring" cx="78" cy="80" rx="76" ry="42"/>' +
        '<rect class="p-wall" x="26" y="48" width="72" height="64" rx="4"/>' +
        '<rect class="p-roof" x="20" y="40" width="84" height="10" rx="3"/>' +
        '<circle class="p-hwin" cx="62" cy="64" r="9"/>' +
        '<path class="p-clock-hand" d="M 62 59 L 62 64 L 66 66"/>' +
        '<rect class="p-door" x="52" y="86" width="20" height="26" rx="2"/>' +
        '<ellipse class="p-zone" cx="146" cy="112" rx="23" ry="5"/>' +
        pCat(146, 93.7, 0.72);
    },
    aida: function () {
      return pGround(116) +
        '<rect class="p-zone-rect" x="70" y="44" width="60" height="68" rx="10"/>' +
        '<rect class="p-box-front" x="14" y="52" width="48" height="56" rx="6"/>' +
        '<line class="p-box-rim" x1="14" y1="64" x2="62" y2="64"/>' +
        '<rect class="p-box-front" x="138" y="52" width="48" height="56" rx="6"/>' +
        '<line class="p-box-rim" x1="138" y1="64" x2="186" y2="64"/>' +
        pCat(100, 91.8, 0.78);
    },
    mukai: function () {
      return '<rect class="p-road" x="0" y="62" width="200" height="30"/>' +
        '<line class="p-road-line" x1="0" y1="77" x2="200" y2="77"/>' +
        '<rect class="p-roof" x="34" y="8" width="94" height="10" rx="3"/>' +
        '<rect class="p-wall" x="40" y="14" width="82" height="44" rx="4"/>' +
        '<circle class="p-hwin" cx="81" cy="34" r="8"/>' +
        '<path class="p-clock-hand" d="M 81 29 L 81 34 L 85 36"/>' +
        '<rect class="p-door" x="72" y="44" width="18" height="14" rx="2"/>' +
        '<rect class="p-zone-rect" x="54" y="86" width="92" height="42" rx="8"/>' +
        '<polygon class="p-roof" points="60,98 100,84 140,98"/>' +
        '<rect class="p-wall" x="66" y="96" width="68" height="32" rx="4"/>' +
        '<rect class="p-door" x="90" y="108" width="20" height="20" rx="2"/>' +
        pArrow(176, 98, 176, 58, true);
    },
    tooku: function () {
      return '<rect class="p-sky" x="0" y="0" width="200" height="84" rx="10"/>' +
        '<circle class="p-sun" cx="166" cy="24" r="11"/>' +
        '<polygon class="p-mountain" points="8,84 50,50 94,84"/>' +
        '<polygon class="p-mountain" points="78,84 128,56 186,84"/>' +
        '<rect class="p-groundfill" x="0" y="84" width="200" height="46"/>' +
        '<line class="p-ground" x1="0" y1="84" x2="200" y2="84"/>' +
        '<ellipse class="p-zone" cx="142" cy="82" rx="17" ry="12"/>' +
        pCat(142, 76, 0.32) +
        pArrow(52, 96, 120, 80) +
        pViewer(30, 100, 0.62) + pText('あなた', 30, 128);
    },
    sumi: function () {
      return '<rect class="p-room-wall" x="18" y="8" width="164" height="114" rx="12"/>' +
        '<rect class="p-floor" x="26" y="16" width="148" height="98" rx="8"/>' +
        '<path class="p-zone-fill" d="M 26 16 L 74 16 A 48 48 0 0 1 26 64 Z"/>' +
        '<rect class="p-muted" x="120" y="44" width="44" height="32" rx="5"/>' +
        '<rect class="p-muted" x="130" y="68" width="44" height="22" rx="5"/>' +
        '<rect class="p-floor" x="134" y="110" width="36" height="16" rx="3"/>' +
        pCat(46, 38, 0.58, { body: false });
    },
    kado: function () {
      return '<rect class="p-road" x="0" y="58" width="200" height="34"/>' +
        '<rect class="p-road" x="64" y="0" width="34" height="130"/>' +
        '<line class="p-road-line" x1="0" y1="75" x2="200" y2="75"/>' +
        '<line class="p-road-line" x1="81" y1="0" x2="81" y2="130"/>' +
        '<rect class="p-block" x="4" y="4" width="56" height="50" rx="6"/>' +
        '<rect class="p-block" x="102" y="4" width="94" height="50" rx="6"/>' +
        '<rect class="p-block" x="4" y="96" width="56" height="30" rx="6"/>' +
        '<rect class="p-block" x="102" y="96" width="94" height="30" rx="6"/>' +
        '<circle class="p-zone-ring" cx="102" cy="54" r="16"/>' +
        pCat(124, 38, 0.55, { body: false });
    }
  };

  function posSvg(id, label) {
    var fn = POS_ILLUS[id];
    if (!fn) return '';
    return '<svg class="psvg" viewBox="0 0 200 130" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg">' + fn() + '</svg>';
  }

  function pMark(no, x, y) {
    return '<g class="pos-mark" data-pos-no="' + no + '" transform="translate(' + x + ' ' + y + ')"><circle r="9"/><text y="3.5">' + no + '</text></g>';
  }

  function posRoomSvg() {
    var s = '';
    s += '<rect class="p-room-wall" x="6" y="6" width="388" height="268" rx="16"/>';
    s += '<rect class="p-floor" x="10" y="204" width="380" height="66" rx="12"/>';
    s += '<line class="p-ground" x1="14" y1="204" x2="386" y2="204"/>';
    s += '<rect class="p-window" x="30" y="34" width="92" height="58" rx="6"/>';
    s += '<line class="p-window-bar" x1="76" y1="34" x2="76" y2="92"/>';
    s += '<line class="p-window-bar" x1="30" y1="63" x2="122" y2="63"/>';
    s += '<circle class="p-clock" cx="158" cy="62" r="17"/>';
    s += '<path class="p-clock-hand" d="M 158 50 L 158 62 L 167 68"/>';
    s += '<rect class="p-bed" x="232" y="142" width="150" height="62" rx="8"/>';
    s += '<rect class="p-bed-top" x="238" y="130" width="138" height="22" rx="7"/>';
    s += '<rect class="p-pillow" x="244" y="134" width="30" height="14" rx="5"/>';
    s += pCat(318, 105, 0.9);
    s += '<rect class="p-table" x="50" y="128" width="124" height="12" rx="3"/>';
    s += '<rect class="p-leg" x="58" y="140" width="8" height="64" rx="2"/>';
    s += '<rect class="p-leg" x="158" y="140" width="8" height="64" rx="2"/>';
    s += '<rect class="p-book" x="82" y="114" width="44" height="14" rx="2"/>';
    s += '<line class="p-window-bar" x1="86" y1="120" x2="122" y2="120"/>';
    s += '<rect class="p-chair" x="92" y="158" width="44" height="38" rx="6"/>';
    s += '<rect class="p-chair" x="88" y="194" width="52" height="10" rx="3"/>';
    s += '<rect class="p-leg" x="92" y="204" width="6" height="30" rx="2"/>';
    s += '<rect class="p-leg" x="130" y="204" width="6" height="30" rx="2"/>';
    s += '<path class="p-bag-handle" d="M 188 166 Q 198 150 208 166"/>';
    s += '<rect class="p-bag" x="178" y="164" width="40" height="40" rx="9"/>';
    s += '<rect class="p-bin" x="16" y="236" width="34" height="34" rx="5"/>';
    s += '<line class="p-bag-handle" x1="14" y1="236" x2="52" y2="236"/>';
    s += pMark(1, 54, 114);
    s += pMark(2, 116, 214);
    s += pMark(3, 244, 162);
    s += pMark(4, 352, 86);
    s += pMark(5, 134, 112);
    s += pMark(6, 218, 154);
    s += pMark(7, 186, 48);
    s += pMark(8, 112, 42);
    s += pMark(9, 64, 248);
    return '<svg class="psvg pos-room-svg" viewBox="0 0 400 280" role="img" aria-label="部屋の地図：つくえ、いす、ベッド、ねこ、本、かばん、時計、まど、ごみ箱" xmlns="http://www.w3.org/2000/svg">' + s + '</svg>';
  }

  function posRichHtml(s) {
    var src = String(s == null ? '' : s);
    function marks(t) {
      return t.replace(/○/g, '<span class="pm pm-ok">○</span>')
        .replace(/×/g, '<span class="pm pm-ng">×</span>')
        .replace(/△/g, '<span class="pm pm-mid">△</span>');
    }
    var out = '', last = 0, m;
    var re = /«([^»]+)»/g;
    while ((m = re.exec(src))) {
      out += marks(esc(src.slice(last, m.index)));
      out += '<strong class="em-key">' + esc(m[1]) + '</strong>';
      last = re.lastIndex;
    }
    return out + marks(esc(src.slice(last)));
  }

  function posCmpCellLines(cell) {
    var lines = Array.isArray(cell) ? cell : [cell];
    return lines.map(function (ln) { return '<span class="pos-cmp-line" lang="ja">' + posRichHtml(ln) + '</span>'; }).join('');
  }

  function posCompareHtml(c) {
    if (!c) return '';
    var head = (c.head || []).map(function (h, i) {
      return '<th scope="col"' + (i === 0 ? ' class="pos-cmp-corner"' : '') + ' lang="ja">' + (i === 0 ? esc(h) : rubyHtml(h)) + '</th>';
    }).join('');
    var rows = (c.rows || []).map(function (r) {
      return '<tr><th scope="row" lang="ja">' + esc(r.label) + '</th>' + (r.cells || []).map(function (cell) {
        return '<td>' + posCmpCellLines(cell) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    var mcards = '';
    if (c.head && c.head.length > 1) {
      mcards = c.head.slice(1).map(function (w, wi) {
        var mrows = (c.rows || []).map(function (r) {
          return '<div class="pos-cmp-mrow"><span class="pos-cmp-mlabel" lang="ja">' + esc(r.label) + '</span><span class="pos-cmp-mval">' + posCmpCellLines((r.cells || [])[wi]) + '</span></div>';
        }).join('');
        return '<div class="pos-cmp-mcard"><div class="pos-cmp-mword" lang="ja">' + rubyHtml(w) + '</div>' + mrows + '</div>';
      }).join('');
    }
    return '<h5 class="pos-minih">' + esc(c.titleJa || '比較') + ' <span lang="ko">' + esc(c.titleKo || '') + '</span></h5>' +
      '<div class="pos-cmp-wrap"><table class="pos-cmp-table"><thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="pos-cmp-mobile">' + mcards + '</div>';
  }

  function posCheckHtml(list) {
    if (!list || !list.length) return '';
    var META = {
      ok:  { lbl: '○ 自然', ko: '자연스러움', mark: '○' },
      mid: { lbl: '△ → ○ こっちが自然', ko: '이쪽이 자연스러움', mark: '△' },
      ng:  { lbl: '× → ○ 正しい言い方', ko: '올바른 표현', mark: '×' }
    };
    var cards = list.map(function (ex) {
      var v = META[ex.verdict] ? ex.verdict : 'ok';
      var meta = META[v];
      var origCls = v === 'ok' ? 'is-ok' : (v === 'mid' ? 'is-mid' : 'is-ng');
      var html = '<div class="pos-chk pos-chk-' + v + '">' +
        '<div class="pos-chk-badge">' + esc(meta.lbl) + ' <span lang="ko">' + esc(meta.ko) + '</span></div>' +
        '<div class="pos-chk-line ' + origCls + '"><span class="pos-chk-mark" aria-hidden="true">' + meta.mark + '</span><span lang="ja">' + emphHtml(ex.jp) + '</span></div>';
      if (ex.fixJp) {
        html += '<div class="pos-chk-line is-ok"><span class="pos-chk-mark" aria-hidden="true">○</span><span lang="ja">' + emphHtml(ex.fixJp) + '</span></div>';
      }
      html += '<div class="pos-chk-ko" lang="ko">' + emphHtml(ex.ko) + '</div>' +
        '<p class="pos-chk-note" lang="ja">' + esc(ex.noteJa) + '</p>' +
        '<p class="pos-chk-note ko" lang="ko">' + esc(ex.noteKo) + '</p>' +
      '</div>';
      return html;
    }).join('');
    return '<h5 class="pos-minih">例文でチェック（○・△・×） <span lang="ko">예문으로 확인</span></h5>' +
      '<div class="pos-chk-grid">' + cards + '</div>';
  }

  function posKoPointHtml(kp) {
    if (!kp) return '';
    var rows = (kp.rows || []).map(function (r) {
      var w = r.ruby ? rubyHtml(r.ruby) : esc(r.word);
      return '<div class="pos-kp-row">' +
        '<div class="pos-kp-word" lang="ja">' + w + '</div>' +
        '<div class="pos-kp-body">' +
          '<div class="pos-kp-cue" lang="ko">' + posRichHtml(r.cueKo) + '</div>' +
          '<div class="pos-kp-ex" lang="ja">' + esc(r.exJa) + ' <span class="ko" lang="ko">' + esc(r.exKo) + '</span></div>' +
        '</div>' +
      '</div>';
    }).join('');
    return '<div class="pos-kopoint">' +
      '<p class="pos-kopoint-title">💬 ' + esc(kp.titleJa || '') + ' <span class="ko" lang="ko">' + esc(kp.titleKo || '') + '</span></p>' +
      '<p class="pos-kopoint-desc" lang="ja">' + esc(kp.descJa || '') + '</p>' +
      '<p class="pos-kopoint-desc ko" lang="ko">' + esc(kp.descKo || '') + '</p>' +
      '<div class="pos-kp-rows">' + rows + '</div>' +
      (kp.summaryJa ? '<div class="pos-kopoint-sum"><p lang="ja">' + esc(kp.summaryJa) + '</p><p class="ko" lang="ko">' + esc(kp.summaryKo || '') + '</p></div>' : '') +
    '</div>';
  }

  function posReadNoteHtml(rn) {
    if (!rn) return '';
    return '<div class="pos-readnote">' +
      '<p class="pos-readnote-title">🔤 ' + esc(rn.titleJa || '') + ' <span lang="ko">' + esc(rn.titleKo || '') + '</span></p>' +
      '<p lang="ja">' + esc(rn.jp || '') + '</p>' +
      '<p class="ko" lang="ko">' + esc(rn.ko || '') + '</p>' +
    '</div>';
  }

  /* ---- 位置表現：方向・距離の図解（横＝水平／隣・側＝360°） ---- */
  var PD_SVG = {
    yoko: function () {
      return '<line class="pd-axis" x1="26" y1="64" x2="194" y2="64"/>' +
        '<polygon class="pd-arrow" points="8,64 24,57 24,71"/>' +
        '<polygon class="pd-arrow" points="212,64 196,57 196,71"/>' +
        '<g class="pd-x" transform="translate(110 20)"><circle r="9"/><path d="M -3.2 -3.2 L 3.2 3.2 M 3.2 -3.2 L -3.2 3.2"/></g>' +
        '<text class="pd-lbl" x="124" y="24">上下 ×</text>' +
        '<g class="pd-x" transform="translate(110 108)"><circle r="9"/><path d="M -3.2 -3.2 L 3.2 3.2 M 3.2 -3.2 L -3.2 3.2"/></g>' +
        '<text class="pd-lbl" x="124" y="112">前後 ×</text>' +
        '<rect class="pd-center" x="90" y="55" width="40" height="9" rx="3"/>' +
        '<rect class="pd-center-leg" x="96" y="64" width="6" height="16" rx="2"/>' +
        '<rect class="pd-center-leg" x="118" y="64" width="6" height="16" rx="2"/>' +
        '<text class="pd-lbl-strong" x="110" y="50" text-anchor="middle">つくえ</text>' +
        '<circle class="pd-dot" cx="52" cy="64" r="8"/>' +
        '<text class="pd-lbl-strong" x="52" y="47" text-anchor="middle">横</text>' +
        '<circle class="pd-dot" cx="168" cy="64" r="8"/>' +
        '<text class="pd-lbl-strong" x="168" y="47" text-anchor="middle">横</text>';
    },
    tonari: function () {
      var pts = [[154, 50, 0.62], [44, 34, 0.56], [56, 102, 0.62], [184, 100, 0.56]];
      var s = '<circle class="pd-ring" cx="110" cy="66" r="34"/>' +
        '<circle class="pd-ring-outer" cx="110" cy="66" r="58"/>';
      pts.forEach(function (p) {
        s += '<line class="pd-link" x1="110" y1="66" x2="' + p[0] + '" y2="' + p[1] + '"/>';
      });
      pts.forEach(function (p) {
        s += '<g class="pd-house" transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')">' +
          '<rect x="-16" y="-4" width="32" height="22" rx="4"/>' +
          '<polygon points="-20,-4 0,-20 20,-4"/>' +
          '</g>';
      });
      s += '<g class="pd-house pd-house-main" transform="translate(110 68)">' +
        '<rect x="-17" y="-6" width="34" height="24" rx="4"/>' +
        '<polygon points="-21,-6 0,-22 21,-6"/>' +
        '</g>' +
        '<text class="pd-lbl-strong" x="110" y="18" text-anchor="middle">360°</text>';
      return s;
    },
    soba: function () {
      var cx = 110, cy = 58;
      var s = '<circle class="pd-halo" cx="' + cx + '" cy="' + cy + '" r="52"/>' +
        '<circle class="pd-ring" cx="' + cx + '" cy="' + cy + '" r="40"/>';
      for (var i = 0; i < 8; i++) {
        var ang = (Math.PI / 4) * i - Math.PI / 2;
        var x = cx + 40 * Math.cos(ang);
        var y = cy + 40 * Math.sin(ang);
        s += '<circle class="pd-dot" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5"/>';
      }
      s += '<circle class="pd-person" cx="110" cy="50" r="10"/>' +
        '<path class="pd-person" d="M 90 78 Q 90 64 110 64 Q 130 64 130 78 Z"/>' +
        '<text class="pd-lbl-strong" x="110" y="124" text-anchor="middle">360°</text>';
      return s;
    }
  };

  function posDirSvg(kind, label) {
    var fn = PD_SVG[kind];
    if (!fn) return '';
    return '<svg class="psvg pd-svg" viewBox="0 0 220 130" role="img" aria-label="' + esc(label || '') + '" xmlns="http://www.w3.org/2000/svg">' + fn() + '</svg>';
  }

  function posDirectionHtml(d) {
    if (!d) return '';
    var cards = (d.items || []).map(function (it) {
      var wHtml = it.ruby ? rubyHtml(it.ruby) : esc(it.word);
      var exs = (it.examples || []).map(function (ex) {
        return '<span class="pos-dir-ex-chip"><span lang="ja">' + emphHtml(ex.jp) + '</span><span class="ko" lang="ko">' + emphHtml(ex.ko) + '</span></span>';
      }).join('');
      return '<article class="pos-dir-card is-' + esc(it.id) + '">' +
        '<div class="pos-dir-illus">' + posDirSvg(it.id, it.svgLabel || '') + '</div>' +
        '<div class="pos-dir-body">' +
          '<div class="pos-dir-head"><span class="pos-dir-word" lang="ja">' + wHtml + '</span><span class="pos-dir-ko" lang="ko">' + esc(it.ko) + '</span></div>' +
          '<div class="pos-dir-headline" lang="ja">' + esc(it.headline) + '</div>' +
          '<div class="pos-dir-headline ko" lang="ko">' + esc(it.headlineKo || '') + '</div>' +
          '<p class="pos-desc" lang="ja">' + esc(it.descJa) + '</p>' +
          '<p class="pos-desc-ko" lang="ko">' + esc(it.descKo) + '</p>' +
          (exs ? '<div class="pos-dir-exs">' + exs + '</div>' : '') +
        '</div>' +
      '</article>';
    }).join('');
    return '<div class="pos-dirblock">' +
      '<h5 class="pos-minih">① 🧭 ' + esc(d.titleJa) + ' <span lang="ko">' + esc(d.titleKo) + '</span></h5>' +
      (d.descJa ? '<p class="pos-dist-lead" lang="ja">' + esc(d.descJa) + '</p>' : '') +
      (d.descKo ? '<p class="pos-dist-lead ko" lang="ko">' + esc(d.descKo) + '</p>' : '') +
      '<div class="pos-dir-grid">' + cards + '</div>' +
      (d.noteJa ? '<div class="pos-dir-note"><p lang="ja">' + esc(d.noteJa) + '</p><p class="ko" lang="ko">' + esc(d.noteKo || '') + '</p></div>' : '') +
    '</div>';
  }

  function posDistanceHtml(d) {
    if (!d) return '';
    function axis(cls, lblJa, lblKo, a, left, right) {
      if (!a) return '';
      var lv = Math.max(1, Math.min(5, Number(a.level) || 1));
      var segs = '';
      for (var i = 0; i < 5; i++) segs += '<span class="pos-dist-seg' + (i < lv ? ' is-on' : '') + '"></span>';
      return '<div class="pos-dist-axis ' + cls + '">' +
        '<div class="pos-dist-axis-head">' +
          '<span class="pos-dist-axis-lbl">' + esc(lblJa) + ' <span lang="ko">' + esc(lblKo) + '</span></span>' +
          '<span class="pos-dist-badge">' + esc(a.label) + (a.labelKo ? ' <span lang="ko">' + esc(a.labelKo) + '</span>' : '') + '</span>' +
        '</div>' +
        '<div class="pos-dist-meter" role="img" aria-label="' + esc(lblJa + '：' + a.label + '（5段階中' + lv + '）') + '">' + segs + '</div>' +
        '<div class="pos-dist-scale"><span>' + esc(left) + '</span><span>' + esc(right) + '</span></div>' +
        '<p class="pos-dist-text" lang="ja">' + posRichHtml(a.ja) + '</p>' +
        '<p class="pos-dist-text ko" lang="ko">' + posRichHtml(a.ko) + '</p>' +
      '</div>';
    }
    var cards = (d.words || []).map(function (w) {
      var wHtml = w.ruby ? rubyHtml(w.ruby) : esc(w.word);
      var sp = d.scalePhys || [], sy = d.scalePsy || [];
      return '<article class="pos-dist-card is-' + esc(w.id) + '">' +
        '<div class="pos-dist-head"><span class="pos-dist-word" lang="ja">' + wHtml + '</span><span class="pos-dist-ko" lang="ko">' + esc(w.ko) + '</span></div>' +
        axis('is-phys', '物理的な距離', '물리적 거리', w.physical, sp[0] || '', sp[1] || '') +
        axis('is-psy', '心理的な距離', '심리적 거리', w.mental, sy[0] || '', sy[1] || '') +
      '</article>';
    }).join('');
    return '<div class="pos-distblock">' +
      '<h5 class="pos-minih">② 📏 ' + esc(d.titleJa) + ' <span lang="ko">' + esc(d.titleKo) + '</span></h5>' +
      (d.descJa ? '<p class="pos-dist-lead" lang="ja">' + esc(d.descJa) + '</p>' : '') +
      (d.descKo ? '<p class="pos-dist-lead ko" lang="ko">' + esc(d.descKo) + '</p>' : '') +
      '<div class="pos-dist-grid">' + cards + '</div>' +
    '</div>';
  }

  function posPairsHtml(p) {
    if (!p) return '';
    var sets = (p.sets || []).map(function (s) {
      var rows = (s.lines || []).map(function (ln) {
        var tone = ln.tone || 'ok';
        var wHtml = ln.ruby ? rubyHtml(ln.ruby) : esc(ln.word);
        return '<div class="pos-pair-row is-' + esc(tone) + '">' +
          '<div class="pos-pair-line">' +
            '<span class="pos-pair-mark" aria-hidden="true">' + esc(ln.mark) + '</span>' +
            '<span class="pos-pair-word" lang="ja">' + wHtml + '</span>' +
            '<span class="pos-pair-jp" lang="ja">' + emphHtml(ln.jp) + '</span>' +
          '</div>' +
          '<div class="pos-pair-ko" lang="ko">' + emphHtml(ln.ko) + '</div>' +
          '<p class="pos-pair-note" lang="ja">' + esc(ln.noteJa) + '</p>' +
          '<p class="pos-pair-note ko" lang="ko">' + esc(ln.noteKo) + '</p>' +
        '</div>';
      }).join('');
      return '<div class="pos-pair-set">' +
        '<div class="pos-pair-theme"><span lang="ja">' + esc(s.themeJa) + '</span><span class="ko" lang="ko">' + esc(s.themeKo) + '</span></div>' +
        '<div class="pos-pair-rows">' + rows + '</div>' +
      '</div>';
    }).join('');
    return '<div class="pos-pairblock">' +
      '<h5 class="pos-minih">③ 📝 ' + esc(p.titleJa) + ' <span lang="ko">' + esc(p.titleKo) + '</span></h5>' +
      (p.descJa ? '<p class="pos-dist-lead" lang="ja">' + esc(p.descJa) + '</p>' : '') +
      (p.descKo ? '<p class="pos-dist-lead ko" lang="ko">' + esc(p.descKo) + '</p>' : '') +
      '<div class="pos-pair-grid">' + sets + '</div>' +
      (p.summaryJa ? '<div class="pos-pair-sum"><p lang="ja">' + esc(p.summaryJa) + '</p><p class="ko" lang="ko">' + esc(p.summaryKo || '') + '</p></div>' : '') +
    '</div>';
  }

  function renderPosition() {
    var box = el('beg-position-view');
    if (!box) return;
    if (!POS) { box.innerHTML = '<div class="empty-note card">位置表現のデータがありません。</div>'; return; }
    var intro = POS.intro || {};
    var groupsHtml = (POS.groups || []).map(function (g) {
      var cards = (g.words || []).map(function (w) {
        var wordHtml = w.ruby ? rubyHtml(w.ruby) : esc(w.word);
        return '<article class="card pos-card" id="pos-' + esc(w.id) + '">' +
          '<div class="pos-illus">' + posSvg(w.id, w.svgLabel || (w.word + 'のいち')) + '</div>' +
          '<div class="pos-body">' +
            '<div class="pos-head"><h4 class="pos-word" lang="ja">' + wordHtml + '</h4><span class="pos-ko-pill" lang="ko">' + esc(w.ko) + '</span></div>' +
            '<div class="pos-subhead"><span class="pos-kana" lang="ja">' + esc(w.kana) + '</span><span class="pos-ko-note" lang="ko">' + esc(w.koNote) + '</span></div>' +
            '<p class="pos-desc" lang="ja">' + esc(w.descJa) + '</p>' +
            '<p class="pos-desc-ko" lang="ko">' + esc(w.descKo) + '</p>' +
            '<div class="pos-ex"><div class="pos-ex-jp" lang="ja">' + emphHtml(w.exJp) + '</div><div class="pos-ex-ko" lang="ko">' + emphHtml(w.exKo) + '</div></div>' +
          '</div>' +
        '</article>';
      }).join('');
      return '<section class="pos-group" id="' + esc(g.id) + '">' +
        '<div class="pos-group-head"><span class="pos-group-no">' + esc(g.no) + '</span><div class="pos-group-titles"><h3 class="pos-group-title">' + esc(g.title) + ' <span class="pos-group-ko" lang="ko">' + esc(g.titleKo) + '</span></h3>' +
        '<p class="pos-group-desc">' + esc(g.desc) + ' <span lang="ko">' + esc(g.descKo) + '</span></p></div></div>' +
        '<div class="pos-grid">' + cards + '</div>' +
      '</section>';
    }).join('');

    var patHtml = (POS.patterns || []).map(function (p) {
      var bp = (p.blueprint || []).map(function (t) {
        return '<span class="pos-tok ' + esc(t[1]) + '">' + esc(t[0]) + '</span>';
      }).join('');
      var exs = (p.examples || []).map(function (ex) {
        return '<div class="pos-ex"><div class="pos-ex-jp" lang="ja">' + emphHtml(ex.jp) + '</div><div class="pos-ex-ko" lang="ko">' + emphHtml(ex.ko) + '</div></div>';
      }).join('');
      return '<div class="pos-pattern">' +
        '<div class="pos-pattern-head"><span class="pos-pattern-no">' + esc(p.no) + '</span><div class="pos-pattern-jp" lang="ja">' + esc(p.jp) + '</div></div>' +
        '<div class="pos-pattern-ko" lang="ko">' + esc(p.ko) + '</div>' +
        '<div class="pos-blueprint" aria-label="文の順番">' + bp + '</div>' +
        '<p class="pos-desc" lang="ja">' + esc(p.descJa) + '</p>' +
        '<p class="pos-desc-ko" lang="ko">' + esc(p.descKo) + '</p>' +
        exs +
      '</div>';
    }).join('');

    var usageHtml = (POS.usage || []).map(function (u) {
      var items = (u.items || []).map(function (it) {
        var wHtml = it.ruby ? rubyHtml(it.ruby) : esc(it.word);
        return '<div class="pos-use-item">' +
          '<div class="pos-use-top"><span class="pos-use-word" lang="ja">' + wHtml + '</span><span class="pos-use-ko" lang="ko">' + esc(it.ko) + '</span></div>' +
          '<div class="pos-use-key" lang="ja">' + esc(it.key) + '</div>' +
          (it.keyKo ? '<div class="pos-use-key-ko" lang="ko">' + posRichHtml(it.keyKo) + '</div>' : '') +
          '<p class="pos-desc" lang="ja">' + esc(it.descJa) + '</p>' +
          '<p class="pos-desc-ko" lang="ko">' + esc(it.descKo) + '</p>' +
          '<div class="pos-ex"><div class="pos-ex-jp" lang="ja">' + emphHtml(it.exJa) + '</div><div class="pos-ex-ko" lang="ko">' + emphHtml(it.exKo) + '</div></div>' +
        '</div>';
      }).join('');
      var n = Math.max(2, Math.min(4, (u.items || []).length));
      return '<div class="pos-usage">' +
        '<h4 class="pos-subh">' + esc(u.title) + ' <span class="pos-subh-ko" lang="ko">' + esc(u.titleKo) + '</span></h4>' +
        '<p class="pos-usage-desc">' + esc(u.descJa) + ' <span lang="ko">' + esc(u.descKo) + '</span></p>' +
        '<div class="pos-use-grid" style="--pos-cols:' + n + ';">' + items + '</div>' +
        posCompareHtml(u.compare) +
        posDirectionHtml(u.direction) +
        posDistanceHtml(u.distance) +
        posPairsHtml(u.pairs) +
        posCheckHtml(u.examples) +
        posKoPointHtml(u.koPoint) +
        posReadNoteHtml(u.readingNote) +
        '<div class="pos-tip"><span class="pos-tip-lbl">💡 ポイント</span><p>' + esc(u.tipJa) + '</p><p class="pos-tip-ko" lang="ko">' + esc(u.tipKo) + '</p></div>' +
      '</div>';
    }).join('');

    var ngHtml = (POS.mistakes || []).map(function (m) {
      return '<div class="pos-ng">' +
        '<div class="pos-ng-line is-ng"><span class="pos-ng-mark" aria-hidden="true">×</span><span lang="ja">' + esc(m.ng) + '</span></div>' +
        '<div class="pos-ng-line is-ok"><span class="pos-ng-mark" aria-hidden="true">○</span><span lang="ja">' + esc(m.ok) + '</span></div>' +
        '<p class="pos-ng-why">' + esc(m.whyJa) + '</p>' +
        '<p class="pos-ng-why-ko" lang="ko">' + esc(m.whyKo) + '</p>' +
      '</div>';
    }).join('');
    var ptsHtml = (POS.points || []).map(function (p) {
      return '<li><strong>' + esc(p.title) + '</strong>：' + esc(p.descJa) + ' <span class="pos-pt-ko" lang="ko">' + esc(p.descKo) + '</span></li>';
    }).join('');

    var room = POS.room || {};
    var legendHtml = (room.legend || []).map(function (l) {
      return '<span class="pos-legend-item"><span class="pos-legend-no">' + l.no + '</span>' + esc(l.ja) + ' <span lang="ko">' + esc(l.ko) + '</span></span>';
    }).join('');
    var quizHtml = (room.quiz || []).map(function (q) {
      return '<button type="button" class="pos-quiz-item" data-quiz-no="' + q.no + '" data-quiz-svg="' + q.svgNo + '" aria-expanded="false">' +
        '<span class="pos-quiz-q">Q' + q.no + '</span>' +
        '<span class="pos-quiz-text">' +
          '<span class="pos-quiz-jp" lang="ja">' + esc(q.before) + ' <span class="pos-quiz-mask">？</span><span class="pos-quiz-ans">' + esc(q.answer) + ' <span class="pos-quiz-ansko" lang="ko">' + esc(q.answerKo) + '</span></span> ' + esc(q.after) + '</span>' +
          '<span class="pos-quiz-ko" lang="ko">' + esc(q.ko) + '</span>' +
          '<span class="pos-quiz-hint">タップで こたえ <span lang="ko">정답 보기</span></span>' +
        '</span>' +
      '</button>';
    }).join('');

    box.innerHTML =
      '<div class="card pos-top">' +
        '<div class="tag-row" style="margin-bottom:8px;"><span class="tag cat">初級・基礎</span><span class="tag">位置表現 17語・部屋の地図・文型</span></div>' +
        '<h2 class="pos-top-title">' + esc(intro.title || '位置表現') + '</h2>' +
        '<p class="pos-top-lead" lang="ja">' + esc(intro.lead || '') + '</p>' +
        '<p class="pos-top-lead-ko" lang="ko">' + esc(intro.leadKo || '') + '</p>' +
        '<div class="joshi-jump" style="margin-top:12px;" aria-label="各セクションへ移動">' +
          (POS.groups || []).map(function (g) { return '<button type="button" class="chip" data-pos-jump="' + esc(g.id) + '">' + esc(g.no) + '. ' + esc(g.title) + '</button>'; }).join('') +
          '<button type="button" class="chip" data-pos-jump="pos-room">🗺️ 部屋の地図</button>' +
          '<button type="button" class="chip" data-pos-jump="pos-patterns">🧩 基本文型</button>' +
          '<button type="button" class="chip" data-pos-jump="pos-usage">⚖️ 使い分け</button>' +
        '</div>' +
      '</div>' +
      groupsHtml +
      '<section class="card pos-section" id="pos-room">' +
        '<div class="joshi-section-head"><h3>🗺️ ' + esc(room.title || '部屋の地図') + '</h3><span class="joshi-count">9 items</span></div>' +
        '<p class="joshi-desc">' + esc(room.descJa || '') + ' <span lang="ko">' + esc(room.descKo || '') + '</span></p>' +
        '<div class="pos-room-wrap">' + posRoomSvg() + '</div>' +
        '<div class="pos-legend">' + legendHtml + '</div>' +
        '<h4 class="pos-subh">絵を見て 言ってみよう（タップで こたえ）</h4>' +
        '<div class="pos-quiz">' + quizHtml + '</div>' +
      '</section>' +
      '<section class="card pos-section" id="pos-patterns">' +
        '<div class="joshi-section-head"><h3>🧩 基本文型（2つ）</h3><span class="joshi-count">文の順番</span></div>' +
        '<p class="joshi-desc">位置のことばのあとには「に」をつけます。ものは「あります」、人・動物は「います」。</p>' +
        '<div class="pos-pattern-grid">' + patHtml + '</div>' +
      '</section>' +
      '<section class="card pos-section" id="pos-usage">' +
        '<div class="joshi-section-head"><h3>⚖️ 使い分けポイント（韓国語話者向け）</h3><span class="joshi-count">3組</span></div>' +
        '<p class="joshi-desc">似ていることばの違いを、日本語と韓国語で比べました。</p>' +
        usageHtml +
        '<h4 class="pos-subh">よくある間違い</h4>' +
        '<div class="pos-ng-grid">' + ngHtml + '</div>' +
        '<h4 class="pos-subh">使い方のポイント</h4>' +
        '<ul class="num-points">' + ptsHtml + '</ul>' +
      '</section>';

    box.querySelectorAll('[data-pos-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = document.getElementById(b.dataset.posJump);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    box.querySelectorAll('.pos-quiz-item').forEach(function (qbtn) {
      qbtn.addEventListener('click', function () {
        var opening = !qbtn.classList.contains('is-open');
        qbtn.classList.toggle('is-open', opening);
        qbtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
        var no = qbtn.dataset.quizSvg;
        box.querySelectorAll('.pos-mark').forEach(function (m) {
          m.classList.toggle('is-active', opening && m.dataset.posNo === no);
        });
      });
    });
  }

  /* ============ 複合動詞 ============ */
  function cverbRowHtml(it) {
    var suf = it.ruby ? rubyHtml(it.ruby) : esc(it.suffix);
    var samples = (it.samples || []).map(function (s) {
      return '<span class="cverb-sample"><span class="cverb-sample-w" lang="ja">' + esc(s.word) + '</span><span class="cverb-sample-k">' + esc(s.kana) + '</span><span class="cverb-sample-ko" lang="ko">' + esc(s.ko) + '</span></span>';
    }).join('');
    var hay = [it.suffix, it.kana, it.ko, it.meanJa, it.meanKo, it.exJp, it.exKo]
      .concat((it.samples || []).map(function (s) { return [s.word, s.kana, s.ko].join(' '); }))
      .join(' ').toLowerCase();
    return '<article class="cverb-row" data-cverb-cat="' + esc(it.cat) + '" data-cverb-hay="' + esc(hay) + '">' +
      '<div class="cverb-cell cverb-c-suf" data-label="後項動詞">' +
        '<div class="cverb-suf" lang="ja">' + suf + '</div>' +
        '<div class="cverb-suf-kana">' + esc(it.kana) + '</div>' +
        '<div class="cverb-suf-ko" lang="ko">' + esc(it.ko) + '</div>' +
      '</div>' +
      '<div class="cverb-cell cverb-c-mean" data-label="意味">' +
        '<div class="cverb-mean-jp" lang="ja">' + esc(it.meanJa) + '</div>' +
        '<div class="cverb-mean-ko" lang="ko">' + esc(it.meanKo) + '</div>' +
      '</div>' +
      '<div class="cverb-cell cverb-c-samples" data-label="代表例">' + samples + '</div>' +
      '<div class="cverb-cell cverb-c-ex" data-label="例文">' +
        '<div class="cverb-ex-jp" lang="ja">' + esc(it.exJp) + '</div>' +
        '<div class="cverb-ex-ko" lang="ko">' + esc(it.exKo) + '</div>' +
      '</div>' +
    '</article>';
  }

  function renderCompound() {
    var box = el('beg-compound-view');
    if (!box) return;
    if (!COMPOUND) { box.innerHTML = '<div class="empty-note card">複合動詞のデータがありません。</div>'; return; }
    var cats = COMPOUND.categories || [];
    var items = COMPOUND.items || [];
    var intro = COMPOUND.intro || {};

    var chipsHtml = '<button type="button" class="chip cverb-chip active" data-cverb-cat="all" aria-pressed="true">すべて <span class="cverb-chip-ko" lang="ko">전체</span> <span class="cverb-chip-n">' + items.length + '</span></button>' +
      cats.map(function (c) {
        var n = items.filter(function (it) { return it.cat === c.id; }).length;
        return '<button type="button" class="chip cverb-chip" data-cverb-cat="' + esc(c.id) + '" aria-pressed="false">' + esc(c.no) + ' ' + esc(c.title) + ' <span class="cverb-chip-ko" lang="ko">' + esc(c.titleKo) + '</span> <span class="cverb-chip-n">' + n + '</span></button>';
      }).join('');

    var mashapeHtml = (COMPOUND.mashape || []).map(function (m) {
      var exs = (m.examples || []).map(function (ex) {
        var rest = ex.compound.slice(ex.to.length);
        return '<div class="cverb-mex">' +
          '<span class="cverb-mex-from"><span lang="ja">' + esc(ex.from) + '</span> → <strong lang="ja">' + esc(ex.to) + '</strong></span>' +
          '<span class="cverb-plus">＋</span><span class="cverb-mex-to" lang="ja">' + esc(rest) + '</span>' +
          '<span class="cverb-eq">＝</span><span class="cverb-mex-res" lang="ja">' + esc(ex.compound) + '</span>' +
          '<span class="cverb-mex-meta"><span class="cverb-mex-kana">' + esc(ex.kana) + '</span><span class="cverb-mex-ko" lang="ko">' + esc(ex.ko) + '</span></span>' +
        '</div>';
      }).join('');
      return '<div class="cverb-mashape">' +
        '<div class="cverb-mashape-head"><span class="cverb-group">' + esc(m.group) + '</span><span class="cverb-group-ko" lang="ko">' + esc(m.groupKo) + '</span></div>' +
        '<div class="cverb-rule">' + esc(m.rule) + '</div>' +
        '<div class="cverb-rule-ko" lang="ko">' + esc(m.ruleKo) + '</div>' +
        '<div class="cverb-mex-list">' + exs + '</div>' +
      '</div>';
    }).join('');

    var te = COMPOUND.teForm || {};
    var teHtml = '<h4 class="pos-subh">' + esc(te.title || '') + '</h4>' +
      '<div class="cverb-te-grid">' + (te.items || []).map(function (t) {
        return '<div class="cverb-te-card">' +
          '<div class="cverb-te-label">' + esc(t.label) + ' <span lang="ko">' + esc(t.labelKo) + '</span></div>' +
          '<div class="cverb-te-form" lang="ja">' + esc(t.form) + '</div>' +
          '<p class="pos-desc" lang="ja">' + esc(t.descJa) + '</p>' +
          '<p class="pos-desc-ko" lang="ko">' + esc(t.descKo) + '</p>' +
          '<div class="cverb-te-exs">' + (t.examples || []).map(function (x) { return '<span class="cverb-te-ex" lang="ja">' + esc(x) + '</span>'; }).join('') + '</div>' +
        '</div>';
      }).join('') + '</div>' +
      '<div class="pos-tip"><span class="pos-tip-lbl">💡 テストのポイント</span><p>' + esc(te.noteJa || '') + '</p><p class="pos-tip-ko" lang="ko">' + esc(te.noteKo || '') + '</p></div>';

    var listHtml = cats.map(function (c) {
      var rows = items.filter(function (it) { return it.cat === c.id; }).map(cverbRowHtml).join('');
      var n = items.filter(function (it) { return it.cat === c.id; }).length;
      return '<div class="cverb-cat" data-cverb-catblock="' + esc(c.id) + '">' +
        '<div class="cverb-cat-head"><span class="cverb-cat-no">' + esc(c.no) + '</span><h4 class="cverb-cat-title">' + esc(c.title) + ' <span lang="ko">' + esc(c.titleKo) + '</span></h4><span class="joshi-count">' + n + '個</span></div>' +
        '<p class="cverb-cat-desc">' + esc(c.desc) + ' <span lang="ko">' + esc(c.descKo) + '</span></p>' +
        '<div class="cverb-table" role="table" aria-label="' + esc(c.title) + 'の複合動詞の一覧">' +
          '<div class="cverb-thead" role="row" aria-hidden="true"><span role="columnheader">後項動詞</span><span role="columnheader">意味</span><span role="columnheader">代表例（読み・韓国語）</span><span role="columnheader">例文（日・韓）</span></div>' +
          rows +
        '</div>' +
      '</div>';
    }).join('');

    var pointsHtml = (COMPOUND.points || []).map(function (p) {
      var exs = (p.examples || []).map(function (ex) {
        return '<div class="pos-ex"><div class="pos-ex-jp" lang="ja">' + emphHtml(ex.jp) + '</div><div class="pos-ex-ko" lang="ko">' + emphHtml(ex.ko) + '</div></div>';
      }).join('');
      return '<div class="cverb-point">' +
        '<div class="cverb-point-head"><span class="cverb-point-no">' + esc(p.no) + '</span><h4 class="cverb-point-title">' + esc(p.title) + ' <span lang="ko">' + esc(p.titleKo) + '</span></h4></div>' +
        '<p class="pos-desc" lang="ja">' + esc(p.descJa) + '</p>' +
        '<p class="pos-desc-ko" lang="ko">' + esc(p.descKo) + '</p>' +
        exs +
      '</div>';
    }).join('');

    box.innerHTML =
      '<div class="card cverb-top">' +
        '<div class="tag-row" style="margin-bottom:8px;"><span class="tag cat">初級・基礎</span><span class="tag">後項動詞 28個・4カテゴリ</span></div>' +
        '<h2 class="pos-top-title">' + esc(intro.title || '複合動詞') + '</h2>' +
        '<p class="pos-top-lead" lang="ja">' + esc(intro.lead || '') + '</p>' +
        '<p class="pos-top-lead-ko" lang="ko">' + esc(intro.leadKo || '') + '</p>' +
        '<div class="joshi-jump" style="margin-top:12px;" aria-label="各セクションへ移動">' +
          '<button type="button" class="chip" data-cverb-jump="cverb-basic">① 基本形・つくり方</button>' +
          '<button type="button" class="chip" data-cverb-jump="cverb-list">② 一覧表 28個</button>' +
          '<button type="button" class="chip" data-cverb-jump="cverb-points">③ 使い分けポイント</button>' +
        '</div>' +
      '</div>' +
      '<section class="card cverb-section" id="cverb-basic">' +
        '<div class="joshi-section-head"><h3>① 複合動詞の 基本形（つくり方）</h3><span class="joshi-count">公式</span></div>' +
        '<div class="cverb-formula">' +
          '<div class="cverb-formula-main"><span class="cverb-slot is-a">［前項動詞の ます形（語幹）］</span><span class="cverb-plus">＋</span><span class="cverb-slot is-b">［後項動詞］</span></div>' +
          '<div class="cverb-formula-ex"><span class="cverb-part"><span lang="ja">食べます → <strong>食べ</strong></span></span><span class="cverb-plus">＋</span><span class="cverb-part"><strong lang="ja">始める</strong></span><span class="cverb-eq">＝</span><span class="cverb-result" lang="ja">食べ始める</span><span class="cverb-result-meta"><span class="cverb-mex-kana">たべはじめる</span><span class="cverb-mex-ko" lang="ko">먹기 시작하다</span></span></div>' +
          '<div class="cverb-formula-ex"><span class="cverb-part"><span lang="ja">読みます → <strong>読み</strong></span></span><span class="cverb-plus">＋</span><span class="cverb-part"><strong lang="ja">終わる</strong></span><span class="cverb-eq">＝</span><span class="cverb-result" lang="ja">読み終わる</span><span class="cverb-result-meta"><span class="cverb-mex-kana">よみおわる</span><span class="cverb-mex-ko" lang="ko">다 읽다</span></span></div>' +
        '</div>' +
        '<p class="joshi-desc">ます形の「ます」を取った形（語幹）に、後ろの動詞をつなげます。意味は、後ろにくる動詞（後項動詞）で決まります。</p>' +
        '<p class="joshi-desc" lang="ko">ます형에서 「ます」를 뺀 어간에 뒤의 동사를 붙여요. 의미는 뒤에 오는 동사(후항 동사)가 정해 줘요.</p>' +
        '<h4 class="pos-subh">ます形の 作り方（3グループ）</h4>' +
        '<div class="cverb-mashape-grid">' + mashapeHtml + '</div>' +
        teHtml +
      '</section>' +
      '<section class="card cverb-section" id="cverb-list">' +
        '<div class="joshi-section-head"><h3>② 種類と意味の一覧表（' + items.length + '個）</h3><span class="joshi-count">4カテゴリ</span></div>' +
        '<p class="joshi-desc">チップで カテゴリを えらぶと、その種類だけに しぼれます。ことばでも さがせます（例：始める、~기 시작하다）。</p>' +
        '<div class="cverb-toolbar">' +
          '<div class="chip-row cverb-chips" id="cverb-chips" role="group" aria-label="カテゴリでしぼる">' + chipsHtml + '</div>' +
          '<input id="cverb-search" class="search-input cverb-search" type="search" placeholder="後項動詞・意味・代表例で さがす（예: 始める、먹다）">' +
        '</div>' +
        '<div id="cverb-empty" class="empty-note card" style="display:none;">条件に あう 複合動詞が 見つかりませんでした。</div>' +
        listHtml +
      '</section>' +
      '<section class="card cverb-section" id="cverb-points">' +
        '<div class="joshi-section-head"><h3>③ 韓国語話者向け 使い分けワンポイント</h3><span class="joshi-count">3点</span></div>' +
        '<p class="joshi-desc">形が似ている複合動詞の違いを、例文と韓国語で確認しましょう。</p>' +
        '<div class="cverb-points">' + pointsHtml + '</div>' +
      '</section>';

    var state = { cat: 'all' };
    var input = el('cverb-search');
    var applyFilter = function () {
      var q = (input && input.value ? input.value : '').trim().toLowerCase();
      var visible = 0;
      box.querySelectorAll('.cverb-row').forEach(function (row) {
        var hit = (state.cat === 'all' || row.dataset.cverbCat === state.cat) && (!q || (row.dataset.cverbHay || '').indexOf(q) !== -1);
        row.style.display = hit ? '' : 'none';
        if (hit) visible++;
      });
      box.querySelectorAll('.cverb-cat').forEach(function (block) {
        var any = Array.prototype.slice.call(block.querySelectorAll('.cverb-row')).some(function (r) { return r.style.display !== 'none'; });
        block.style.display = any ? '' : 'none';
      });
      var empty = el('cverb-empty');
      if (empty) empty.style.display = visible ? 'none' : 'block';
    };
    box.querySelectorAll('.cverb-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.cat = chip.dataset.cverbCat || 'all';
        box.querySelectorAll('.cverb-chip').forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('active', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        applyFilter();
      });
    });
    if (input) input.addEventListener('input', applyFilter);
    box.querySelectorAll('[data-cverb-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = document.getElementById(b.dataset.cverbJump);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ============ 初級文法 bl06：可能形・〜ことができる・受動態の見分け方 ============ */
  function potentialGuideHtml(g) {
    if (!g) return '';
    var cards = (g.rows || []).map(function (r, i) {
      return '<div class="pot-card pot-c' + (i + 1) + '">' +
        '<div class="pot-card-head"><span class="pot-no">' + esc(r.no) + '</span><span class="pot-name" lang="ja">' + esc(r.name) + '</span></div>' +
        '<div class="pot-name-ko" lang="ko">' + esc(r.nameKo) + '</div>' +
        '<div class="pot-forms">' + (r.forms || []).map(function (f) { return '<span class="pot-form" lang="ja">' + esc(f) + '</span>'; }).join('') + '</div>' +
        '<div class="pot-field"><span class="pot-lbl">ニュアンス <span lang="ko">뉘앙스</span></span><p class="pot-p">' + esc(r.nuance) + '</p><p class="pot-pko" lang="ko">' + esc(r.nuanceKo) + '</p></div>' +
        '<div class="pot-field"><span class="pot-lbl">助詞 <span lang="ko">조사</span></span><p class="pot-particle" lang="ja">' + esc(r.particle) + '</p><p class="pot-p">' + esc(r.particleNote) + '</p><p class="pot-pko" lang="ko">' + esc(r.particleNoteKo || '') + '</p></div>' +
        '<div class="pos-ex pot-ex"><div class="pos-ex-jp" lang="ja">' + emphHtml(r.example.jp) + '</div><div class="pos-ex-ko" lang="ko">' + emphHtml(r.example.ko) + '</div></div>' +
      '</div>';
    }).join('');
    var tips = (g.lookTips || []).map(function (t) {
      return '<div class="pot-tip"><div class="pot-tip-lbl">' + esc(t.label) + ' <span lang="ko">' + esc(t.labelKo) + '</span></div><p>' + esc(t.descJa) + '</p><p class="pot-pko" lang="ko">' + esc(t.descKo) + '</p></div>';
    }).join('');
    var pairs = (g.pairs || []).map(function (p, i) {
      return '<div class="pot-pair pot-pair-' + (i + 1) + '"><span class="pot-pair-lbl">' + esc(p.label) + ' <span lang="ko">' + esc(p.labelKo) + '</span></span><div class="pos-ex-jp" lang="ja">' + emphHtml(p.jp) + '</div><div class="pos-ex-ko" lang="ko">' + emphHtml(p.ko) + '</div></div>';
    }).join('');
    var notes = (g.notes || []).map(function (n) {
      return '<li>' + esc(n.ja) + '<span class="pot-note-ko" lang="ko">' + esc(n.ko) + '</span></li>';
    }).join('');
    return '<section class="pot-guide" aria-label="' + esc(g.title) + '">' +
      '<div class="pot-guide-head"><span class="pot-kicker">＼ 一目でわかる！ ／</span><h3 class="pot-title">' + esc(g.title) + '</h3><p class="pot-title-ko" lang="ko">' + esc(g.titleKo) + '</p></div>' +
      '<p class="pot-lead" lang="ja">' + esc(g.lead) + '</p>' +
      '<p class="pot-lead-ko" lang="ko">' + esc(g.leadKo) + '</p>' +
      '<div class="pot-grid">' + cards + '</div>' +
      '<div class="pot-tips">' + tips + '</div>' +
      '<div class="pot-pairs">' + pairs + '</div>' +
      '<ul class="pot-notes">' + notes + '</ul>' +
    '</section>';
  }

  /* ============ 初級 bu15：〜やすい・〜にくい・〜づらい・〜難いの使い分け ============ */
  function dgRich(s) {
    var src = String(s == null ? '' : s);
    var parts = src.split(/(«[^»]+»)/);
    return parts.map(function (seg) {
      if (/^«[^»]+»$/.test(seg)) return '<strong class="em-key">' + rubyHtml(seg.slice(1, -1)) + '</strong>';
      return rubyHtml(seg);
    }).join('');
  }

  function dgPlain(s) {
    return String(s == null ? '' : s)
      .replace(/«([^»]+)»/g, '$1')
      .replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$1');
  }

  function difficultyGuideHtml(g) {
    if (!g) return '';
    var cards = (g.rows || []).map(function (r, i) {
      var ex = (r.examples || []).map(function (e) {
        return '<div class="pos-ex pot-ex"><div class="pos-ex-jp" lang="ja">' + dgRich(e.jp) + '</div><div class="pos-ex-ko" lang="ko">' + esc(e.ko) + '</div></div>';
      }).join('');
      return '<div class="pot-card dg-card dg-c' + (i + 1) + '">' +
        '<div class="pot-card-head"><span class="pot-no">' + esc(r.no) + '</span><span class="pot-name" lang="ja">' + dgRich(r.name) + '</span></div>' +
        '<div class="pot-name-ko" lang="ko">' + esc(r.nameKo) + '</div>' +
        '<div class="dg-meta"><span class="dg-level" lang="ja">' + dgRich(r.level) + '</span>' + (r.levelKo ? '<span class="dg-level-ko" lang="ko">' + esc(r.levelKo) + '</span>' : '') + '</div>' +
        '<div class="pot-forms">' + (r.forms || []).map(function (f) { return '<span class="pot-form" lang="ja">' + dgRich(f) + '</span>'; }).join('') + '</div>' +
        '<div class="pot-field"><span class="pot-lbl">ニュアンス <span lang="ko">뉘앙스</span></span><p class="pot-p" lang="ja">' + dgRich(r.nuance) + '</p><p class="pot-pko" lang="ko">' + esc(r.nuanceKo) + '</p></div>' +
        ex +
      '</div>';
    }).join('');

    var cmp = '';
    if (g.table) {
      var t = g.table;
      var heads = (t.headers || []).map(function (h, i) {
        return '<div class="dg-cmp-hcell' + (i === 0 ? ' dg-cmp-hlabel' : '') + '" lang="ja">' + dgRich(h.ja || '') + '</div>';
      }).join('');
      var cmpRows = (t.rows || []).map(function (row) {
        var cells = (row.cells || []).map(function (c, ci) {
          var col = (t.headers && t.headers[ci + 1]) ? dgPlain(t.headers[ci + 1].ja || '') : '';
          return '<div class="dg-cmp-cell" data-col="' + esc(col) + '">' +
            '<div class="dg-cmp-ja" lang="ja">' + dgRich(c.ja) + '</div>' +
            '<div class="dg-cmp-ko" lang="ko">' + esc(c.ko || '') + '</div></div>';
        }).join('');
        return '<div class="dg-cmp-row">' +
          '<div class="dg-cmp-label" lang="ja">' + dgRich(row.label) + ' <span class="dg-cmp-label-ko" lang="ko">' + esc(row.labelKo || '') + '</span></div>' +
          cells + '</div>';
      }).join('');
      cmp = '<div class="dg-block dg-cmp">' +
        '<h4 class="dg-sub" lang="ja">' + dgRich(t.title || '') + ' <span lang="ko">' + esc(t.titleKo || '') + '</span></h4>' +
        '<div class="dg-cmp-head">' + heads + '</div>' + cmpRows + '</div>';
    }

    var usage = (g.usage || []).map(function (u) {
      var items = (u.items || []).map(function (it) {
        return '<div class="dg-use-item">' +
          '<div class="dg-use-head"><span class="dg-use-form" lang="ja">' + dgRich(it.form) + '</span><span class="dg-use-tag" lang="ja">' + dgRich(it.tag || '') + '</span></div>' +
          '<div class="dg-use-jp" lang="ja">' + dgRich(it.jp) + '</div>' +
          '<div class="dg-use-ko" lang="ko">' + esc(it.ko) + '</div>' +
          (it.note ? '<div class="dg-use-note" lang="ja">' + dgRich(it.note) + '</div>' : '') +
          (it.noteKo ? '<div class="dg-use-noteko" lang="ko">' + esc(it.noteKo) + '</div>' : '') +
        '</div>';
      }).join('');
      return '<div class="dg-use">' +
        '<div class="dg-use-verb"><span class="dg-use-verb-lbl">動詞 <span lang="ko">동사</span></span><span class="dg-use-verb-jp" lang="ja">' + dgRich(u.verb) + '</span><span class="dg-use-verb-ko" lang="ko">' + esc(u.verbKo || '') + '</span></div>' +
        items + '</div>';
    }).join('');
    var usageBlock = usage ? '<div class="dg-block">' +
      '<h4 class="dg-sub" lang="ja">' + dgRich(g.usageTitle || '') + ' <span lang="ko">' + esc(g.usageTitleKo || '') + '</span></h4>' +
      '<div class="dg-usage">' + usage + '</div></div>' : '';

    var tips = (g.tips || []).map(function (t) {
      return '<div class="pot-tip"><div class="pot-tip-lbl">' + dgRich(t.label) + ' <span lang="ko">' + esc(t.labelKo) + '</span></div><p lang="ja">' + dgRich(t.descJa) + '</p><p class="pot-pko" lang="ko">' + esc(t.descKo) + '</p></div>';
    }).join('');
    var tipsBlock = tips ? '<div class="pot-tips">' + tips + '</div>' : '';

    var quiz = (g.quiz || []).map(function (q) {
      return '<div class="dg-quiz-item">' +
        '<div class="dg-quiz-q" lang="ja">' + dgRich(q.q) + '</div>' +
        '<div class="dg-quiz-qko" lang="ko">' + esc(q.ko || '') + '</div>' +
        '<div class="dg-quiz-a"><span class="dg-quiz-a-lbl">答え <span lang="ko">정답</span></span><span class="dg-quiz-ans" lang="ja">→ ' + dgRich(q.a) + '</span></div>' +
      '</div>';
    }).join('');
    var quizBlock = quiz ? '<div class="dg-block">' +
      '<h4 class="dg-sub" lang="ja">' + dgRich(g.quizTitle || '') + ' <span lang="ko">' + esc(g.quizTitleKo || '') + '</span></h4>' +
      '<div class="dg-quiz-list">' + quiz + '</div></div>' : '';

    var notes = (g.notes || []).map(function (n) {
      return '<li lang="ja">' + dgRich(n.ja) + '<span class="pot-note-ko" lang="ko">' + esc(n.ko) + '</span></li>';
    }).join('');
    return '<section class="pot-guide dg-guide" aria-label="' + esc(dgPlain(g.title)) + '">' +
      '<div class="pot-guide-head"><span class="pot-kicker">＼ 一目でわかる！ ／</span><h3 class="pot-title" lang="ja">' + dgRich(g.title) + '</h3><p class="pot-title-ko" lang="ko">' + esc(g.titleKo) + '</p></div>' +
      '<p class="pot-lead" lang="ja">' + dgRich(g.lead) + '</p>' +
      '<p class="pot-lead-ko" lang="ko">' + esc(g.leadKo) + '</p>' +
      '<div class="dg-grid">' + cards + '</div>' +
      cmp + usageBlock + tipsBlock + quizBlock +
      '<ul class="pot-notes">' + notes + '</ul>' +
    '</section>';
  }

  /* ============ 初級 bl16/bl17：使い分けガイド（希望・願望／好み・得意不得意） ============ */
  function desireGuideHtml(g) {
    if (!g) return '';
    var cardHtml = function (r, i) {
      var ex = (r.examples || []).map(function (e) {
        return '<div class="pos-ex pot-ex"><div class="pos-ex-jp" lang="ja">' + dgRich(e.jp) + '</div><div class="pos-ex-ko" lang="ko">' + esc(e.ko) + '</div></div>';
      }).join('');
      return '<div class="pot-card dg-card dg-c' + (i + 1) + '">' +
        '<div class="pot-card-head"><span class="pot-no">' + esc(r.no) + '</span><span class="pot-name" lang="ja">' + dgRich(r.name) + '</span></div>' +
        '<div class="pot-name-ko" lang="ko">' + esc(r.nameKo) + '</div>' +
        '<div class="dg-meta">' +
          (r.target ? '<span class="dg-mx-tag" lang="ja">' + dgRich(r.target) + '<span lang="ko"> ' + esc(r.targetKo || '') + '</span></span>' : '') +
          (r.level ? '<span class="dg-level" lang="ja">' + dgRich(r.level) + '</span>' : '') +
          (r.levelKo ? '<span class="dg-level-ko" lang="ko">' + esc(r.levelKo) + '</span>' : '') +
        '</div>' +
        '<div class="pot-forms">' + (r.forms || []).map(function (f) { return '<span class="pot-form" lang="ja">' + dgRich(f) + '</span>'; }).join('') + '</div>' +
        '<div class="pot-field"><span class="pot-lbl">ニュアンス <span lang="ko">뉘앙스</span></span><p class="pot-p" lang="ja">' + dgRich(r.nuance) + '</p><p class="pot-pko" lang="ko">' + esc(r.nuanceKo) + '</p></div>' +
        ex +
      '</div>';
    };

    /* 「誰の気持ちか × 動作／モノか」の 2×2 マトリクス（g.matrix があれば） */
    var cards;
    if (g.matrix && g.matrix.cells) {
      var m = g.matrix;
      cards = '<div class="dg-mx" role="group" aria-label="誰の気持ちか × 動作かモノか">' +
        '<div class="dg-mx-corner" aria-hidden="true"></div>' +
        (m.colHeads || []).map(function (h) {
          return '<div class="dg-mx-col"><span class="dg-mx-ch" lang="ja">' + dgRich(h.ja || '') + '</span><span class="dg-mx-ko" lang="ko">' + esc(h.ko || '') + '</span></div>';
        }).join('');
      (m.cells || []).forEach(function (row, ri) {
        var rh = (m.rowHeads || [])[ri];
        if (rh) cards += '<div class="dg-mx-row"><span class="dg-mx-rh" lang="ja">' + dgRich(rh.ja || '') + '</span><span class="dg-mx-ko" lang="ko">' + esc(rh.ko || '') + '</span></div>';
        (row || []).forEach(function (idx) { if (g.rows && g.rows[idx]) cards += cardHtml(g.rows[idx], idx); });
      });
      cards += '</div>';
    } else {
      var rowCount = (g.rows || []).length;
      cards = '<div class="dg-grid' + (rowCount === 6 ? ' dg-grid-6' : '') + '">' + (g.rows || []).map(cardHtml).join('') + '</div>';
    }

    var cmpTableHtml = function (t) {
      if (!t) return '';
      var nCols = Math.max(1, (t.headers || []).length - 1);
      var heads = (t.headers || []).map(function (h, i) {
        return '<div class="dg-cmp-hcell' + (i === 0 ? ' dg-cmp-hlabel' : '') + '" lang="ja">' + dgRich(h.ja || '') + '</div>';
      }).join('');
      var cmpRows = (t.rows || []).map(function (row) {
        var cells = (row.cells || []).map(function (c, ci) {
          var col = (t.headers && t.headers[ci + 1]) ? dgPlain(t.headers[ci + 1].ja || '') : '';
          return '<div class="dg-cmp-cell" data-col="' + esc(col) + '">' +
            '<div class="dg-cmp-ja" lang="ja">' + dgRich(c.ja) + '</div>' +
            '<div class="dg-cmp-ko" lang="ko">' + esc(c.ko || '') + '</div></div>';
        }).join('');
        return '<div class="dg-cmp-row">' +
          '<div class="dg-cmp-label" lang="ja">' + dgRich(row.label) + ' <span class="dg-cmp-label-ko" lang="ko">' + esc(row.labelKo || '') + '</span></div>' +
          cells + '</div>';
      }).join('');
      return '<div class="dg-block dg-cmp dg-cmp-c' + nCols + '">' +
        '<h4 class="dg-sub" lang="ja">' + dgRich(t.title || '') + ' <span lang="ko">' + esc(t.titleKo || '') + '</span></h4>' +
        '<div class="dg-cmp-head">' + heads + '</div>' + cmpRows + '</div>';
    };
    var cmp = cmpTableHtml(g.table);
    var conj = cmpTableHtml(g.conj);

    var ngok = '';
    if (g.ngok && g.ngok.length) {
      var ngItems = g.ngok.map(function (p) {
        return '<div class="dg-ngok-item">' +
          '<div class="nog-ng" lang="ja">' + dgRich(p.ng) + '</div>' +
          (p.ngKo ? '<div class="dg-ngok-ko" lang="ko">' + esc(p.ngKo) + '</div>' : '') +
          '<div class="nog-ok" lang="ja">' + dgRich(p.ok) + '</div>' +
          (p.okKo ? '<div class="dg-ngok-ko" lang="ko">' + esc(p.okKo) + '</div>' : '') +
          (p.point ? '<div class="dg-use-note" lang="ja">' + dgRich(p.point) + '</div>' : '') +
          (p.pointKo ? '<div class="dg-use-noteko" lang="ko">' + esc(p.pointKo) + '</div>' : '') +
        '</div>';
      }).join('');
      ngok = '<div class="dg-block dg-ngok">' +
        '<h4 class="dg-sub" lang="ja">' + dgRich(g.ngokTitle || '') + ' <span lang="ko">' + esc(g.ngokTitleKo || '') + '</span></h4>' +
        '<div class="dg-ngok-list">' + ngItems + '</div></div>';
    }

    var tips = (g.tips || []).map(function (tp) {
      return '<div class="pot-tip"><div class="pot-tip-lbl">' + dgRich(tp.label) + ' <span lang="ko">' + esc(tp.labelKo) + '</span></div><p lang="ja">' + dgRich(tp.descJa) + '</p><p class="pot-pko" lang="ko">' + esc(tp.descKo) + '</p></div>';
    }).join('');
    var tipsBlock = tips ? '<div class="pot-tips">' + tips + '</div>' : '';

    var quiz = (g.quiz || []).map(function (q) {
      if (g.quizToggle) {
        return '<details class="dg-quiz-item dg-quiz-details">' +
          '<summary class="dg-quiz-sum">' +
            '<span class="dg-quiz-q" lang="ja">' + dgRich(q.q) + '</span>' +
            '<span class="dg-quiz-qko" lang="ko">' + esc(q.ko || '') + '</span>' +
            '<span class="dg-quiz-reveal">答えを見る <span lang="ko">정답 보기</span></span>' +
          '</summary>' +
          '<div class="dg-quiz-a"><span class="dg-quiz-a-lbl">答え <span lang="ko">정답</span></span><span class="dg-quiz-ans" lang="ja">→ ' + dgRich(q.a) + '</span></div>' +
        '</details>';
      }
      return '<div class="dg-quiz-item">' +
        '<div class="dg-quiz-q" lang="ja">' + dgRich(q.q) + '</div>' +
        '<div class="dg-quiz-qko" lang="ko">' + esc(q.ko || '') + '</div>' +
        '<div class="dg-quiz-a"><span class="dg-quiz-a-lbl">答え <span lang="ko">정답</span></span><span class="dg-quiz-ans" lang="ja">→ ' + dgRich(q.a) + '</span></div>' +
      '</div>';
    }).join('');
    var quizCount = (g.quiz || []).length;
    var quizListCls = 'dg-quiz-list' + (quizCount === 4 ? ' dg-quiz-4' : (quizCount === 5 ? ' dg-quiz-5' : ''));
    var quizBlock = quiz ? '<div class="dg-block">' +
      '<h4 class="dg-sub" lang="ja">' + dgRich(g.quizTitle || '') + ' <span lang="ko">' + esc(g.quizTitleKo || '') + '</span></h4>' +
      '<div class="' + quizListCls + '">' + quiz + '</div></div>' : '';

    var notes = (g.notes || []).map(function (n) {
      return '<li lang="ja">' + dgRich(n.ja) + '<span class="pot-note-ko" lang="ko">' + esc(n.ko) + '</span></li>';
    }).join('');
    return '<section class="pot-guide dg-guide" aria-label="' + esc(dgPlain(g.title)) + '">' +
      '<div class="pot-guide-head"><span class="pot-kicker">＼ 一目でわかる！ ／</span><h3 class="pot-title" lang="ja">' + dgRich(g.title) + '</h3><p class="pot-title-ko" lang="ko">' + esc(g.titleKo) + '</p></div>' +
      '<p class="pot-lead" lang="ja">' + dgRich(g.lead) + '</p>' +
      '<p class="pot-lead-ko" lang="ko">' + esc(g.leadKo) + '</p>' +
      cards +
      ngok + cmp + conj + tipsBlock + quizBlock +
      '<ul class="pot-notes">' + notes + '</ul>' +
    '</section>';
  }

  /* ============ 初級 bl17：好み・得意不得意（好き・嫌い／上手・下手／得意・苦手） ============ */
  function preferenceGuideHtml(g) {
    return desireGuideHtml(g);
  }

  /* ============ 初級 bu04：助詞「の」の3つの使い方 ============ */
  function noGuideHtml(g) {
    if (!g) return '';
    var cards = (g.cards || []).map(function (c, i) {
      var ex = (c.examples || []).map(function (e) {
        return '<li class="nog-ex">' +
          '<div class="nog-ex-jp" lang="ja">' + rubyHtml(e.jp) + '</div>' +
          '<div class="nog-ex-ko" lang="ko">' + esc(e.ko) + '</div>' +
          (e.point ? '<span class="nog-ex-point" lang="ja">' + rubyHtml(e.point) + '</span>' : '') +
        '</li>';
      }).join('');
      var ngok = (c.ng || c.ok) ? '<div class="nog-ngok">' +
        (c.ng ? '<span class="nog-ng" lang="ja">' + rubyHtml(c.ng) + '</span>' : '') +
        (c.ok ? '<span class="nog-ok" lang="ja">' + rubyHtml(c.ok) + '</span>' : '') +
      '</div>' : '';
      var pairs = (c.pairs && c.pairs.length) ? '<div class="nog-pairs">' + c.pairs.map(function (p) {
        return '<span class="nog-pair"><span class="nog-pair-from" lang="ko">' + esc(p.ko) + '</span> → <span lang="ja">' + rubyHtml(p.jp) + '</span></span>';
      }).join('') + '</div>' : '';
      var link = c.link ? '<div class="nog-link">' +
        '<span class="nog-link-lbl" lang="ja">' + rubyHtml(c.linkLabel || '') + ' <span lang="ko">' + esc(c.linkLabelKo || '') + '</span></span>' +
        '<p lang="ja">' + rubyHtml(c.link) + '</p>' +
        (c.linkKo ? '<p class="nog-link-ko" lang="ko">' + esc(c.linkKo) + '</p>' : '') +
      '</div>' : '';
      return '<div class="nog-card nog-c' + (i + 1) + '">' +
        '<div class="nog-card-head"><span class="nog-no">' + esc(c.no) + '</span><span class="nog-name" lang="ja">' + rubyHtml(c.name) + '</span></div>' +
        '<p class="nog-name-ko" lang="ko">' + esc(c.nameKo) + '</p>' +
        '<div class="nog-formula"><span class="nog-formula-lbl">公式 <span lang="ko">공식</span></span>' +
          '<div class="nog-formula-main" lang="ja">' + rubyHtml(c.formula) + '</div>' +
          (c.formulaKo ? '<div class="nog-formula-ko" lang="ko">' + esc(c.formulaKo) + '</div>' : '') +
        '</div>' +
        '<p class="nog-desc" lang="ja">' + rubyHtml(c.desc) + '</p>' +
        (c.descKo ? '<p class="nog-desc-ko" lang="ko">' + esc(c.descKo) + '</p>' : '') +
        '<ul class="nog-ex-list">' + ex + '</ul>' +
        ngok + pairs + link +
        '<div class="nog-tip"><div class="nog-tip-lbl">韓国語話者ワンポイント <span lang="ko">한국어 화자 포인트</span></div>' +
          '<p lang="ja">' + rubyHtml(c.tip) + '</p>' +
          (c.tipKo ? '<p class="nog-tip-ko" lang="ko">' + esc(c.tipKo) + '</p>' : '') +
        '</div>' +
      '</div>';
    }).join('');
    var notes = (g.notes || []).map(function (n) {
      return '<li>' + rubyHtml(n.ja) + '<span class="nog-note-ko" lang="ko">' + esc(n.ko) + '</span></li>';
    }).join('');
    return '<section class="nog-guide" aria-label="助詞「の」の3つの使い方">' +
      '<div class="nog-head">' +
        '<span class="nog-kicker" lang="ja">' + rubyHtml(g.kicker || '') + '</span>' +
        '<h3 class="nog-title" lang="ja">' + rubyHtml(g.title) + '</h3>' +
        '<p class="nog-title-ko" lang="ko">' + esc(g.titleKo) + '</p>' +
      '</div>' +
      '<p class="nog-lead" lang="ja">' + rubyHtml(g.lead) + '</p>' +
      (g.leadKo ? '<p class="nog-lead-ko" lang="ko">' + esc(g.leadKo) + '</p>' : '') +
      '<div class="nog-cards">' + cards + '</div>' +
      '<ul class="nog-notes">' + notes + '</ul>' +
    '</section>';
  }

  /* 助詞「の」ガイドを初級ページの検索でも見つけられるようにする（ふりがな付き・なしの両方） */
  function noGuideHay(g) {
    if (!g) return '';
    var parts = [];
    (function walk(o) {
      if (o == null) return;
      if (typeof o === 'string') { parts.push(o); return; }
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (typeof o === 'object') {
        for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) walk(o[k]);
      }
    })(g);
    var raw = parts.join(' ');
    return raw + ' ' + raw.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$1') + ' ' + raw.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$2');
  }

  /* ============ 初級：文法（32項目） ============ */
  function renderBegChips() {
    var box = el('beg-level-chips');
    if (!box) return;
    box.innerHTML = '';
    BEG_LEVELS.forEach(function (lv) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip beg-chip' + (lv.value === state.begLevel ? ' active' : '');
      b.setAttribute('aria-pressed', lv.value === state.begLevel ? 'true' : 'false');
      b.innerHTML = '<span class="chip-jp">' + esc(lv.label) + '</span><span class="chip-ko" lang="ko">' + esc(lv.ko) + '</span>';
      b.addEventListener('click', function () { state.begLevel = lv.value; renderBeginner(); });
      box.appendChild(b);
    });
  }

  function updateBegProgress() {
    var total = BEG_LESSONS.length;
    var doneTotal = BEG_LESSONS.filter(function (l) { return Progress.isBegDone(l.id); }).length;
    var txt = el('beg-progress-text');
    if (txt) txt.textContent = doneTotal + ' / ' + total + ' 完了';
    var fill = el('beg-progress-fill');
    if (fill) fill.style.width = (total ? Math.round(doneTotal / total * 100) : 0) + '%';
    var track = el('beg-progress-track');
    if (track) {
      track.setAttribute('aria-valuemax', String(total));
      track.setAttribute('aria-valuenow', String(doneTotal));
    }
    return doneTotal;
  }

  function setStepActive(sub) {
    document.querySelectorAll('#beg-steps [data-beg-step]').forEach(function (b) {
      var on = b.getAttribute('data-beg-step') === sub;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }

  function renderBeginner() {
    var sub = state.begSub;
    if (sub !== 'gojuon') gojuonStopAudio();
    BEG_SUBS.forEach(function (s) {
      var b = el('beg-sub-' + s);
      if (!b) return;
      var on = s === sub;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    setStepActive(sub);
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
    el('beg-position-view').style.display = (sub === 'position') ? 'block' : 'none';
    el('beg-compound-view').style.display = (sub === 'compound') ? 'block' : 'none';
    detailView.style.display = showDetail ? 'block' : 'none';
    convDetailView.style.display = showConvDetail ? 'block' : 'none';

    if (showDetail) { renderBegDetail(state.activeBegId); return; }
    if (showConvDetail) { renderBegConvDetail(state.activeBegConvId); return; }
    if (sub === 'compare') { renderBegCompare(); return; }
    if (sub === 'gojuon') { renderGojuon(); return; }
    if (sub === 'joshi') { renderJoshi(); return; }
    if (sub === 'numbers') { renderNumbers(); return; }
    if (sub === 'position') { renderPosition(); return; }
    if (sub === 'compound') { renderCompound(); return; }
    if (sub === 'conversation') { renderBegConv(); return; }

    renderBegChips();

    var q = state.begQuery.trim().toLowerCase();
    var filtered = BEG_LESSONS.filter(function (l) {
      if (state.begLevel === '上' && l.book !== '上') return false;
      if (state.begLevel === '下' && l.book !== '下') return false;
      if (state.begLevel === '未完了' && Progress.isBegDone(l.id)) return false;
      if (!q) return true;
      var n = l.grammarNote || {};
      var noteHay = typeof n === 'string' ? n : [n.lead, n.ko, n.mistake, n.leadKo].concat(n.rules || []).concat(n.rulesKo || []).join(' ');
      var cmp = l.compareTable;
      var cmpHay = cmp ? [cmp.title].concat(cmp.headers || []).concat((cmp.rows || []).reduce(function (a, r) { return a.concat(r); }, [])).concat([cmp.tip || '']).join(' ') : '';
      var ngHay = noGuideHay(l.noGuide) + ' ' + noGuideHay(l.potentialGuide) + ' ' + noGuideHay(l.difficultyGuide) + ' ' + noGuideHay(l.desireGuide) + ' ' + noGuideHay(l.preferenceGuide);
      var hay = [l.title, l.titleKo, l.practice, noteHay, cmpHay, ngHay]
        .concat(l.grammar.map(function (g) { return [g.pattern, g.patternKo, g.form, g.meaning, g.ko]; }).reduce(function (a, b) { return a.concat(b); }, []))
        .concat(l.vocab.map(function (v) { return [v[0], v[1]]; }).reduce(function (a, b) { return a.concat(b); }, []))
        .join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    var doneTotal = updateBegProgress();
    el('beg-count').textContent = '全' + BEG_LESSONS.length + '項目中 ' + filtered.length + '項目を表示';
    el('beg-done-count').textContent = '授業済 ' + doneTotal + ' / ' + BEG_LESSONS.length;

    var grid = el('beginner-grid');
    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-note card">条件に合う項目が見つかりませんでした。</div>';
      return;
    }
    grid.innerHTML = '';
    filtered.forEach(function (l) {
      var done = Progress.isBegDone(l.id);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card reading-row beg-row beg-card';
      btn.dataset.begId = l.id;
      var g0 = l.grammar[0] || {};
      var gr0 = (l.ruby && l.ruby.grammar && l.ruby.grammar[0]) || {};
      var jpPat = (gr0.pattern != null ? rubyHtml(gr0.pattern) : esc(g0.pattern || ''));
      var ex = pickExample(l);
      var exRuby = (l.ruby && l.ruby.examples && l.ruby.examples[ex.i] != null) ? rubyHtml(l.ruby.examples[ex.i]) : esc(ex.jp);
      var titleRuby = (l.ruby && l.ruby.title != null) ? rubyHtml(l.ruby.title) : esc(l.title);
      btn.innerHTML =
        '<div class="beg-card-top">' +
          '<span class="beg-num">' + pad2(l.num) + '</span>' +
          '<span class="beg-lv ' + (l.book === '上' ? 'is-intro' : 'is-basic') + '">' + esc(begLevelLabel(l.book)) + '</span>' +
          '<span class="beg-pat-count">基本文型 ' + l.grammar.length + '</span>' +
          '<span class="beg-done-chip' + (done ? ' is-done' : '') + '">' + (done ? '✓ 授業済' : '') + '</span>' +
        '</div>' +
        '<div class="beg-theme">' + titleRuby + ' <span class="beg-theme-ko" lang="ko">' + esc(l.titleKo) + '</span></div>' +
        '<div class="beg-pattern-main pattern-pair">' +
          '<span class="pat-jp">' + jpPat + '</span>' +
          '<span class="pat-sep" aria-hidden="true">/</span>' +
          '<span class="pat-ko" lang="ko">' + esc(g0.patternKo || '') + '</span>' +
        '</div>' +
        '<div class="beg-example">' +
          '<div class="beg-ex-jp">' + exRuby + '</div>' +
          '<div class="beg-ex-ko" lang="ko">' + esc(ex.ko) + '</div>' +
        '</div>';
      btn.addEventListener('click', function () {
        state.activeBegId = l.id;
        renderBeginner();
        scrollToNode(el('beg-detail-view'));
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
    var idx = BEG_LESSONS.indexOf(l);
    var prev = idx > 0 ? BEG_LESSONS[idx - 1] : null;
    var next = (idx >= 0 && idx < BEG_LESSONS.length - 1) ? BEG_LESSONS[idx + 1] : null;

    var formulaHtml = l.grammar.map(function (g, gi) {
      var gr = (rb.grammar && rb.grammar[gi]) || {};
      return '<div class="beg-formula">' +
        '<div class="beg-formula-pat pattern-pair">' +
          '<span class="pat-jp">' + (gr.pattern != null ? rubyHtml(gr.pattern) : esc(g.pattern)) + '</span>' +
          '<span class="pat-sep" aria-hidden="true">/</span>' +
          '<span class="pat-ko" lang="ko">' + esc(g.patternKo || '') + '</span>' +
        '</div>' +
        '<div class="beg-formula-line"><span class="beg-formula-label">公式 <span lang="ko">공식</span></span><span class="beg-formula-form">' + (gr.form != null ? rubyHtml(gr.form) : esc(g.form)) + '</span></div>' +
        '<div class="beg-meaning">' + (gr.meaning != null ? rubyHtml(gr.meaning) : esc(g.meaning)) + '</div>' +
        '<div class="ko beg-formula-ko" lang="ko">' + esc(g.ko) + '</div>' +
      '</div>';
    }).join('');

    var examplesHtml = (l.examples || []).map(function (ex, i) {
      return '<div class="beg-ex-card">' +
        '<div class="beg-ex-jp">' + ((rb.examples && rb.examples[i] != null) ? rubyHtml(rb.examples[i]) : esc(ex[0])) + '</div>' +
        '<div class="beg-ex-ko" lang="ko">' + esc(ex[1]) + '</div>' +
      '</div>';
    }).join('');

    var dialogueHtml = (l.dialogue || []).map(function (d, i) {
      return '<div class="beg-ex-card">' +
        '<div class="beg-ex-jp"><strong>' + esc(d[0]) + '：</strong>' + ((rb.dialogue && rb.dialogue[i] != null) ? rubyHtml(rb.dialogue[i]) : esc(d[1])) + '</div>' +
        '<div class="beg-ex-ko" lang="ko">' + esc(d[2]) + '</div>' +
      '</div>';
    }).join('');

    var vocabHtml = (l.vocab || []).map(function (v) {
      return '<div class="vocab-card" style="cursor:default;"><div class="vocab-word" style="font-size:15.5px;">' + esc(v[0]) + '</div><div class="vocab-ko" lang="ko">' + esc(v[1]) + '</div></div>';
    }).join('');

    function navBtn(bid, disabled, jp, ko) {
      return '<button type="button" id="' + bid + '" class="btn btn-stack beg-nav-btn"' + (disabled ? ' disabled' : '') + '>' +
        '<span class="btn-jp">' + jp + '</span><span class="btn-ko" lang="ko">' + ko + '</span></button>';
    }

    box.innerHTML =
      '<div class="reader-head">' +
        '<button id="beg-back-to-list" class="btn btn-stack" type="button"><span class="btn-jp">← 一覧へ</span><span class="btn-ko" lang="ko">목록으로</span></button>' +
        (isKanaLesson ? '<button id="beg-detail-gojuon" class="btn btn-stack primary" type="button"><span class="btn-jp">五十音表を見る</span><span class="btn-ko" lang="ko">가나 표 보기</span></button>' : '') +
      '</div>' +
      '<nav class="beg-detail-crumb" aria-label="現在位置">初級 <span aria-hidden="true">／</span> 文法 <span aria-hidden="true">／</span> <strong>' + pad2(l.num) + ' ' + esc(l.title) + '</strong></nav>' +
      '<article class="card beg-detail">' +
        '<div class="beg-card-top">' +
          '<span class="beg-num">' + pad2(l.num) + '</span>' +
          '<span class="beg-lv ' + (l.book === '上' ? 'is-intro' : 'is-basic') + '">' + esc(begLevelLabel(l.book)) + '</span>' +
          '<span class="beg-pat-count">基本文型 ' + l.grammar.length + 'つ</span>' +
          '<span class="beg-done-chip' + (done ? ' is-done' : '') + '">' + (done ? '✓ 授業済' : '') + '</span>' +
        '</div>' +
        '<h2 class="beg-detail-title">' + (rb.title != null ? rubyHtml(rb.title) : esc(l.title)) + '</h2>' +
        '<p class="beg-korean-title" lang="ko">' + esc(l.titleKo) + '</p>' +
        '<h3 class="section-h beg-sec-h"><span class="beg-sec-no">①</span> 意味・公式 <span class="beg-sec-ko" lang="ko">뜻·공식</span></h3>' +
        '<div class="beg-formula-list">' + formulaHtml + '</div>' +
        noGuideHtml(l.noGuide) +
        potentialGuideHtml(l.potentialGuide) +
        difficultyGuideHtml(l.difficultyGuide) +
        desireGuideHtml(l.desireGuide) +
        preferenceGuideHtml(l.preferenceGuide) +
        '<h3 class="section-h beg-sec-h"><span class="beg-sec-no">②</span> 例文 <span class="beg-sec-ko" lang="ko">예문</span></h3>' +
        '<div class="beg-ex-list">' + examplesHtml + '</div>' +
        '<h3 class="section-h beg-sec-h"><span class="beg-sec-no">③</span> 詳しい解説・注意点 <span class="beg-sec-ko" lang="ko">자세한 설명·주의점</span></h3>' +
        '<details class="beg-more">' +
          '<summary><span class="beg-more-jp">解説・比較表・コア語彙を開く</span><span class="beg-more-ko" lang="ko">설명·비교표·핵심 어휘 보기</span></summary>' +
          '<div class="beg-more-body">' +
            '<div id="beg-note-wrap">' + UI.renderGrammarNote(l) + '</div>' +
            (l.compareTable ? '<h4 class="beg-subh">一目でわかる比較表 <span lang="ko">한눈에 보는 비교표</span></h4>' + UI.cmpTableHtml(l.compareTable) : '') +
            '<h4 class="beg-subh">コア語彙（' + l.vocab.length + '語） <span lang="ko">핵심 어휘</span></h4>' +
            '<div class="vocab-grid">' + vocabHtml + '</div>' +
          '</div>' +
        '</details>' +
        '<h3 class="section-h beg-sec-h">ミニ会話 <span class="beg-sec-ko" lang="ko">짧은 대화</span></h3>' +
        '<div class="beg-ex-list">' + dialogueHtml + '</div>' +
        '<h3 class="section-h beg-sec-h">練習・質問 <span class="beg-sec-ko" lang="ko">연습·질문</span></h3>' +
        '<ol class="q-list beg-ruby-text"><li>' + (rb.practice != null ? rubyHtml(rb.practice) : esc(l.practice)) + '</li></ol>' +
        '<div class="action-bar">' +
          '<button id="beg-done-btn" class="btn btn-stack ' + (done ? 'done-on' : 'primary') + '" type="button">' +
            '<span class="btn-jp">' + (done ? '授業済（解除する）' : 'この項目を「授業済」にする') + '</span>' +
            '<span class="btn-ko" lang="ko">' + (done ? '완료 해제' : '수업 완료로 표시') + '</span>' +
          '</button>' +
        '</div>' +
        '<nav class="beg-detail-nav" aria-label="文法の項目移動">' +
          navBtn('beg-prev-btn', !prev, '← 前の文型', '이전') +
          navBtn('beg-list-btn', false, '一覧へ戻る', '목록') +
          navBtn('beg-next-btn', !next, '次の文型 →', '다음') +
        '</nav>' +
      '</article>';

    el('beg-back-to-list').addEventListener('click', function () {
      state.activeBegId = null;
      renderBeginner();
      scrollToNode(el('beg-grammar-view'));
    });
    var detailGojuonBtn = el('beg-detail-gojuon');
    if (detailGojuonBtn) detailGojuonBtn.addEventListener('click', function () {
      state.activeBegId = null;
      state.begSub = 'gojuon';
      sessionStorage.setItem('ui:begSub', 'gojuon');
      renderBeginner();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    el('beg-done-btn').addEventListener('click', function () {
      Progress.toggleBegDone(l.id);
      renderBegDetail(l.id);
    });
    var prevBtn = el('beg-prev-btn');
    if (prevBtn && prev) prevBtn.addEventListener('click', function () {
      state.activeBegId = prev.id;
      renderBeginner();
      scrollToNode(el('beg-detail-view'));
    });
    var nextBtn = el('beg-next-btn');
    if (nextBtn && next) nextBtn.addEventListener('click', function () {
      state.activeBegId = next.id;
      renderBeginner();
      scrollToNode(el('beg-detail-view'));
    });
    el('beg-list-btn').addEventListener('click', function () {
      state.activeBegId = null;
      renderBeginner();
      scrollToNode(el('beg-grammar-view'));
    });
    bindNoteLang(l, box);
  }

  /* ============ 初級：比較表の詳解（条件形 と・ば・たら・なら） ============ */
  /* ふりがな {漢字|かな} と 強調 «…» をまとめて変換 */
  function jokenRich(s) {
    var src = String(s == null ? '' : s);
    var out = '', last = 0, m, re = /«([^»]+)»/g;
    while ((m = re.exec(src))) {
      out += rubyHtml(src.slice(last, m.index));
      out += '<strong class="em-key">' + rubyHtml(m[1]) + '</strong>';
      last = re.lastIndex;
    }
    return out + rubyHtml(src.slice(last));
  }

  function jokenDetailHtml(d) {
    if (!d) return '';
    var cards = (d.cards || []).map(function (c) {
      var uses = (c.uses || []).map(function (u) {
        var exs = (u.examples || []).map(function (ex) {
          return '<li class="joken-ex"><span class="joken-ex-ja" lang="ja">' + jokenRich(ex.ja) + '</span>' +
            (ex.ko ? '<span class="joken-ex-ko" lang="ko">' + esc(ex.ko) + '</span>' : '') + '</li>';
        }).join('');
        return '<div class="joken-use">' +
          '<div class="joken-use-title" lang="ja">' +
            (u.no ? '<span class="joken-no" aria-hidden="true">' + esc(u.no) + '</span>' : '') + jokenRich(u.titleJa || '') +
            (u.titleKo ? ' <span class="joken-use-ko" lang="ko">' + esc(u.titleKo) + '</span>' : '') +
          '</div>' +
          (u.noteJa ? '<p class="joken-use-note" lang="ja">' + jokenRich(u.noteJa) + '</p>' : '') +
          (u.noteKo ? '<p class="joken-use-note ko" lang="ko">' + esc(u.noteKo) + '</p>' : '') +
          (exs ? '<ul class="joken-exs">' + exs + '</ul>' : '') +
        '</div>';
      }).join('');
      return '<article class="joken-card joken-' + esc(c.key) + '">' +
        '<div class="joken-card-top">' +
          '<span class="joken-badge" lang="ja">' + esc(c.label) + '</span>' +
          (c.tagKo ? '<span class="joken-tag" lang="ko">' + esc(c.tagKo) + '</span>' : '') +
        '</div>' +
        '<p class="joken-catch" lang="ja">' + jokenRich(c.catchJa || '') + '</p>' +
        (c.catchKo ? '<p class="joken-catch ko" lang="ko">' + esc(c.catchKo) + '</p>' : '') +
        '<div class="joken-form">' +
          '<span class="joken-form-main" lang="ja">' + jokenRich(c.form || '') + '</span>' +
          (c.formNoteJa ? '<span class="joken-form-note" lang="ja">' + jokenRich(c.formNoteJa) + '</span>' : '') +
          (c.formNoteKo ? '<span class="joken-form-note ko" lang="ko">' + esc(c.formNoteKo) + '</span>' : '') +
        '</div>' +
        '<div class="joken-uses">' + uses + '</div>' +
        (c.pointJa ? '<div class="joken-point"><p lang="ja"><span aria-hidden="true">💡 </span>' + jokenRich(c.pointJa) + '</p>' +
          (c.pointKo ? '<p class="ko" lang="ko">' + esc(c.pointKo) + '</p>' : '') + '</div>' : '') +
      '</article>';
    }).join('');

    var h = d.hints || {};
    var hItems = (h.items || []).map(function (it) {
      var exs = (it.examples || []).map(function (e) {
        return '<div class="joken-hint-ex"><span class="joken-hint-ex-ja" lang="ja">' + jokenRich(e.ja) + '</span>' +
          (e.ko ? '<span class="joken-hint-ex-ko" lang="ko">' + esc(e.ko) + '</span>' : '') + '</div>';
      }).join('');
      return '<div class="joken-hint-item">' +
        '<div class="joken-hint-label" lang="ja">' + jokenRich(it.label || '') + '</div>' +
        (exs ? '<div class="joken-hint-exs">' + exs + '</div>' : '') +
        (it.noteJa ? '<p class="joken-hint-note" lang="ja">' + jokenRich(it.noteJa) + '</p>' : '') +
        (it.noteKo ? '<p class="joken-hint-note ko" lang="ko">' + esc(it.noteKo) + '</p>' : '') +
      '</div>';
    }).join('');
    var chooser = (h.chooser || []).map(function (c) {
      return '<li class="joken-chooser-row">' +
        '<span class="joken-chooser-use" lang="ja">' + esc(c.use || '') + '</span>' +
        '<span class="joken-chooser-line">' +
          '<span class="joken-chooser-cond" lang="ja">' + jokenRich(c.condJa || '') + '</span>' +
          (c.condKo ? '<span class="joken-chooser-cond-ko" lang="ko">' + esc(c.condKo) + '</span>' : '') +
        '</span>' +
      '</li>';
    }).join('');

    return '\n      <section class="joken-detail" aria-label="条件形の詳解">\n' +
      '        <div class="joken-head">\n' +
      '          <h4 class="joken-h" lang="ja">' + jokenRich(d.titleJa || '') + (d.titleKo ? ' <span lang="ko">' + esc(d.titleKo) + '</span>' : '') + '</h4>\n' +
      (d.leadJa ? '          <p class="joken-lead" lang="ja">' + jokenRich(d.leadJa) + '</p>\n' : '') +
      (d.leadKo ? '          <p class="joken-lead ko" lang="ko">' + esc(d.leadKo) + '</p>\n' : '') +
      '        </div>\n' +
      '        <div class="joken-grid">' + cards + '</div>\n' +
      ((hItems || chooser) ? '        <div class="joken-hints">\n' +
        '          <h5 class="joken-hints-h"><span class="ko" lang="ko">' + esc(h.titleKo || '') + '</span> <span lang="ja">' + esc(h.titleJa || '') + '</span></h5>\n' +
        (hItems ? '          <div class="joken-hint-list">' + hItems + '</div>\n' : '') +
        (chooser ? '          <div class="joken-chooser">\n' +
          '            <div class="joken-chooser-title" lang="ja">' + jokenRich(h.chooserTitleJa || '') +
            (h.chooserTitleKo ? ' <span lang="ko">' + esc(h.chooserTitleKo) + '</span>' : '') + '</div>\n' +
          '            <ul class="joken-chooser-list">' + chooser + '</ul>\n' +
          '          </div>\n' : '') +
        '        </div>\n' : '') +
      '      </section>\n    ';
  }

  /* ============ 初級：比較表（12種） ============ */
  /* ⑤ 相対敬語・⑥ 使い分けペア8組：ふりがな {漢字|かな} と強調 «…» は dgRich で描画 */
  function cmpRuleBoxHtml(ruleJa, ruleKo) {
    return '<div class="cmp-tip" style="margin-top:0;margin-bottom:9px;line-height:1.95;">' +
      '<strong>1行ルール：</strong><span lang="ja">' + dgRich(ruleJa) + '</span>' +
      (ruleKo ? '<span lang="ko" style="display:block;margin-top:3px;font-size:12px;line-height:1.6;font-weight:600;word-break:keep-all;">' + esc(ruleKo) + '</span>' : '') +
      '</div>';
  }

  function cmpBiCellHtml(ja, ko) {
    return '<div lang="ja" style="line-height:1.95;">' + dgRich(ja) + '</div>' +
      (ko ? '<div lang="ko" style="margin-top:2px;font-size:11.5px;line-height:1.55;color:var(--quiet);font-weight:600;word-break:keep-all;">' + esc(ko) + '</div>' : '');
  }

  function cmpSubHeadHtml(ja, ko) {
    return '<div class="cmp-head"><h4 class="cmp-title" style="font-size:14.5px;">' +
      '<span lang="ja">' + dgRich(ja || '') + '</span>' +
      (ko ? '<span lang="ko" style="display:block;font-size:11.5px;font-weight:700;color:var(--key-ink);margin-top:2px;word-break:keep-all;">' + esc(ko) + '</span>' : '') +
      '</h4></div>';
  }

  function cmpQuizHtml(q, no, itemKey) {
    var choices = (q.choices || []).map(function (c, i) {
      var letter = String.fromCharCode(65 + i);
      return '<div style="margin-top:3px;">' +
        '<span lang="ja" style="font-size:12.5px;font-weight:700;line-height:1.95;">' + letter + '. ' + dgRich(c.ja) + '</span>' +
        (c.ko ? '<span lang="ko" style="display:block;font-size:11px;line-height:1.5;color:var(--quiet);word-break:keep-all;">' + esc(c.ko) + '</span>' : '') +
        '</div>';
    }).join('');
    return '<div class="dg-quiz-item"' + (itemKey ? ' data-cmp-item="' + esc(itemKey) + '"' : '') + '>' +
      '<div class="dg-quiz-q" lang="ja" style="line-height:1.95;">' +
        (no ? '<span style="color:var(--key-ink);font-weight:800;">' + esc(no) + '</span> ' : '') +
        dgRich(q.qJa || q.q) + '</div>' +
      (q.qKo ? '<div class="dg-quiz-qko" lang="ko">' + esc(q.qKo) + '</div>' : '') +
      '<div style="margin-top:4px;padding:5px 8px;border-radius:9px;background:var(--fill);">' + choices + '</div>' +
      '<div class="dg-quiz-a"><span class="dg-quiz-a-lbl">答え <span lang="ko">정답</span></span>' +
        '<span class="dg-quiz-ans" lang="ja" style="line-height:1.95;">→ ' + dgRich(q.answerJa || '') + '</span></div>' +
      (q.explainJa ? '<div class="dg-use-note" lang="ja" style="margin-top:3px;line-height:1.95;font-weight:600;">解説：' + dgRich(q.explainJa) + '</div>' : '') +
      (q.explainKo ? '<div class="dg-use-noteko" lang="ko">' + esc(q.explainKo) + '</div>' : '') +
    '</div>';
  }

  /* ⑤ 相対敬語（ウチとソト）：1行ルール → まとめ表 → 場面別マトリクス → NG→OK → ミニ確認 */
  function uchiSotoHtml(t) {
    var d = t.detail || {};
    var heads = (t.headers || []).map(function (h) {
      return '<th lang="ja">' + dgRich(h) + '</th>';
    }).join('');
    var rows = (t.rows || []).map(function (r) {
      return '<tr>' + r.map(function (c, i) {
        if (i === 3) return '<td lang="ko"><span style="font-size:12px;line-height:1.65;word-break:keep-all;">' + esc(c) + '</span></td>';
        return '<td lang="ja" style="line-height:1.95;">' + dgRich(c) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    var html = '<section class="cmp-rich" id="cmp-uchi-soto">' +
      '<div class="cmp-card" style="margin-top:12px;">' +
        '<div class="cmp-head">' +
          '<h3 class="cmp-title" lang="ja">' + esc(t.title) + '</h3>' +
          (t.subtitle ? '<span class="cmp-sub" lang="ja">' + esc(t.subtitle) + '</span>' : '') +
        '</div>' +
        cmpRuleBoxHtml(d.ruleJa, d.ruleKo) +
        '<div class="cmp-scroll" tabindex="0" role="region" aria-label="相対敬語 ウチとソト 比較表">' +
          '<table class="cmp-table" style="min-width:560px;">' +
            '<thead><tr>' + heads + '</tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="cmp-hint">表は横にスクロールできます（→）</div>' +
        (t.tip ? '<div class="cmp-tip"><strong>使い分けのポイント：</strong><span lang="ja">' + dgRich(t.tip) + '</span>' +
          (t.tipKo ? '<span lang="ko" style="display:block;margin-top:3px;font-size:12px;line-height:1.6;word-break:keep-all;">' + esc(t.tipKo) + '</span>' : '') + '</div>' : '') +
      '</div>';

    var mx = d.matrix || {};
    if (mx.rows && mx.rows.length) {
      var mHeads = (mx.headers || []).map(function (h) {
        return '<th lang="ja">' + dgRich(h.ja) +
          '<span lang="ko" style="display:block;font-size:10.5px;font-weight:700;color:var(--quiet);white-space:normal;word-break:keep-all;">' + esc(h.ko) + '</span></th>';
      }).join('');
      var mRows = mx.rows.map(function (r, ri) {
        var cells = (r.cells || []).map(function (c) {
          return '<td>' + cmpBiCellHtml(c.ja, c.ko) + '</td>';
        }).join('');
        return '<tr data-cmp-item="matrix-' + ri + '">' +
          '<td lang="ja" style="line-height:1.9;">' + dgRich(r.labelJa) +
            '<span lang="ko" style="display:block;font-size:10.5px;font-weight:700;color:var(--quiet);white-space:normal;word-break:keep-all;">' + esc(r.labelKo) + '</span></td>' +
          cells + '</tr>';
      }).join('');
      html += '<div class="cmp-card" data-cmp-group="matrix" style="margin-top:12px;">' +
        cmpSubHeadHtml(mx.titleJa, mx.titleKo) +
        '<div class="cmp-scroll" tabindex="0" role="region" aria-label="場面別マトリクス">' +
          '<table class="cmp-table" style="min-width:560px;">' +
            '<thead><tr>' + mHeads + '</tr></thead><tbody>' + mRows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="cmp-hint">表は横にスクロールできます（→）</div>' +
      '</div>';
    }

    var ng = d.ngok || {};
    if (ng.items && ng.items.length) {
      var ngItems = ng.items.map(function (p, i) {
        return '<div class="dg-ngok-item" data-cmp-item="ngok-' + i + '">' +
          '<div class="nog-ng" lang="ja" style="line-height:1.9;">' + dgRich(p.ng) + '</div>' +
          (p.ngKo ? '<div class="dg-ngok-ko" lang="ko">' + esc(p.ngKo) + '</div>' : '') +
          '<div class="nog-ok" lang="ja" style="line-height:1.9;margin-top:3px;">' + dgRich(p.ok) + '</div>' +
          (p.okKo ? '<div class="dg-ngok-ko" lang="ko">' + esc(p.okKo) + '</div>' : '') +
          (p.pointJa ? '<div class="dg-use-note" lang="ja" style="line-height:1.9;font-weight:600;">' + dgRich(p.pointJa) + '</div>' : '') +
          (p.pointKo ? '<div class="dg-use-noteko" lang="ko">' + esc(p.pointKo) + '</div>' : '') +
        '</div>';
      }).join('');
      html += '<div class="cmp-card" data-cmp-group="ngok" style="margin-top:12px;">' +
        cmpSubHeadHtml(ng.titleJa, ng.titleKo) +
        '<div class="dg-ngok-list">' + ngItems + '</div>' +
      '</div>';
    }

    var qz = d.quiz || {};
    if (qz.items && qz.items.length) {
      var qItems = qz.items.map(function (q, i) {
        return cmpQuizHtml(q, q.no, 'quiz-' + i);
      }).join('');
      html += '<div class="cmp-card" data-cmp-group="quiz" style="margin-top:12px;">' +
        cmpSubHeadHtml(qz.titleJa, qz.titleKo) +
        '<div class="dg-quiz-list dg-quiz-4">' + qItems + '</div>' +
      '</div>';
    }
    return html + '</section>';
  }

  /* ⑥ よく迷う使い分けペア集（厳選8組）：1行ルール → 比較表 → 対比例文 → 間違えやすい一言 → チェック問題 */
  function cmpPairCardHtml(p) {
    var t = p.table || {};
    var ncol = Math.max(1, (t.headers || []).length - 1);
    var theads = (t.headers || []).map(function (h) {
      return '<th lang="ja">' + dgRich(h.ja || '') +
        (h.ko ? '<span lang="ko" style="display:block;font-size:10.5px;font-weight:700;color:var(--quiet);white-space:normal;word-break:keep-all;">' + esc(h.ko) + '</span>' : '') +
        '</th>';
    }).join('');
    var trows = (t.rows || []).map(function (r) {
      var cells = (r.cells || []).map(function (c) {
        return '<td>' + cmpBiCellHtml(c.ja, c.ko) + '</td>';
      }).join('');
      return '<tr><td lang="ja" style="line-height:1.9;">' + dgRich(r.labelJa || '') +
        (r.labelKo ? '<span lang="ko" style="display:block;font-size:10.5px;font-weight:700;color:var(--quiet);white-space:normal;word-break:keep-all;">' + esc(r.labelKo) + '</span>' : '') +
        '</td>' + cells + '</tr>';
    }).join('');
    var minw = ncol >= 3 ? 'min-width:520px;' : 'min-width:0;';
    var exs = (p.examples || []).map(function (e) {
      return '<li class="joken-ex">' +
        '<span class="joken-tag" lang="ja" style="display:inline-block;margin-bottom:2px;">' + dgRich(e.tagJa || '') + '</span>' +
        '<span class="joken-ex-ja" lang="ja">' + dgRich(e.ja || '') + '</span>' +
        (e.ko ? '<span class="joken-ex-ko" lang="ko">' + esc(e.ko) + '</span>' : '') +
      '</li>';
    }).join('');
    return '<article class="joken-card" id="' + esc(p.id) + '" data-cmp-item="' + esc(p.id) + '" data-cmp-keys="' + esc(p.keys || '') + '">' +
      '<div class="joken-card-top">' +
        '<span class="joken-badge" lang="ja">' + dgRich(p.badgeJa || '') + '</span>' +
        (p.badgeKo ? '<span class="joken-tag" lang="ko">' + esc(p.badgeKo) + '</span>' : '') +
      '</div>' +
      '<h5 class="joken-catch" lang="ja" style="font-size:14.5px;margin-top:6px;">' + dgRich(p.titleJa || '') + '</h5>' +
      (p.titleKo ? '<p class="joken-catch ko" lang="ko">' + esc(p.titleKo) + '</p>' : '') +
      '<div class="joken-form">' +
        '<span class="joken-form-main" lang="ja" style="line-height:1.95;">1行ルール：' + dgRich(p.ruleJa || '') + '</span>' +
        (p.ruleKo ? '<span class="joken-form-note ko" lang="ko">' + esc(p.ruleKo) + '</span>' : '') +
      '</div>' +
      '<div class="cmp-scroll" style="margin-top:8px;" tabindex="0" role="region" aria-label="' + esc(dgPlain(p.badgeJa || '')) + ' 比較表">' +
        '<table class="cmp-table" style="' + minw + '">' +
          '<thead><tr>' + theads + '</tr></thead><tbody>' + trows + '</tbody>' +
        '</table>' +
      '</div>' +
      '<div class="cmp-hint">表は横にスクロールできます（→）</div>' +
      '<ul class="joken-exs">' + exs + '</ul>' +
      '<div class="joken-point">' +
        '<p lang="ja" style="line-height:1.95;"><strong>⚠️ 韓国語話者が間違えやすい一言：</strong>' + dgRich(p.mistakeJa || '') + '</p>' +
        (p.mistakeKo ? '<p class="ko" lang="ko">' + esc(p.mistakeKo) + '</p>' : '') +
      '</div>' +
      '<div class="dg-quiz-item" style="margin-top:8px;padding:8px 9px;">' +
        '<div class="dg-quiz-q" style="font-weight:800;color:var(--key-ink);margin-bottom:2px;">チェック問題 <span lang="ko" style="font-weight:700;font-size:11px;color:var(--quiet);">확인 문제</span></div>' +
        cmpQuizHtml(p.quiz || {}, '', '') + '</div>' +
    '</article>';
  }

  function tsukaiwakeHtml(t) {
    var d = t.detail || {};
    var heads = (t.headers || []).map(function (h) { return '<th lang="ja">' + dgRich(h) + '</th>'; }).join('');
    var rows = (t.rows || []).map(function (r) {
      return '<tr>' + r.map(function (c) { return '<td lang="ja" style="line-height:1.95;">' + dgRich(c) + '</td>'; }).join('') + '</tr>';
    }).join('');
    var chips = (d.pairs || []).map(function (p) {
      return '<button type="button" class="chip cmp-jump-chip" data-cmp-jump="' + esc(p.id) + '">' + esc(dgPlain(p.badgeJa || '')) + '</button>';
    }).join('');
    var pairsHtml = (d.pairs || []).map(function (p) { return cmpPairCardHtml(p); }).join('');
    return '<section class="cmp-rich" id="cmp-tsukaiwake">' +
      '<div class="cmp-card" style="margin-top:12px;">' +
        '<div class="cmp-head">' +
          '<h3 class="cmp-title" lang="ja">' + esc(t.title) + '</h3>' +
          (t.subtitle ? '<span class="cmp-sub" lang="ja">' + esc(t.subtitle) + '</span>' : '') +
        '</div>' +
        cmpRuleBoxHtml(d.ruleJa, d.ruleKo) +
        '<div class="cmp-scroll" tabindex="0" role="region" aria-label="使い分けペア8組 一覧表">' +
          '<table class="cmp-table" style="min-width:620px;">' +
            '<thead><tr>' + heads + '</tr></thead><tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="cmp-hint">表は横にスクロールできます（→）</div>' +
        (t.tip ? '<div class="cmp-tip"><strong>使い分けのポイント：</strong><span lang="ja">' + dgRich(t.tip) + '</span>' +
          (t.tipKo ? '<span lang="ko" style="display:block;margin-top:3px;font-size:12px;line-height:1.6;word-break:keep-all;">' + esc(t.tipKo) + '</span>' : '') + '</div>' : '') +
        '<div class="chip-row" style="margin-top:10px;flex-wrap:wrap;overflow-x:visible;" aria-label="8組へジャンプ">' + chips + '</div>' +
      '</div>' +
      '<div class="joken-detail" style="margin-top:12px;">' +
        '<div class="joken-head">' +
          '<h4 class="joken-h" lang="ja">8組の詳解 <span lang="ko">8세트 상세 해설</span></h4>' +
          (d.leadJa ? '<p class="joken-lead" lang="ja">' + dgRich(d.leadJa) + '</p>' : '') +
          (d.leadKo ? '<p class="joken-lead ko" lang="ko">' + esc(d.leadKo) + '</p>' : '') +
        '</div>' +
        '<div class="joken-grid" style="grid-template-columns:1fr;">' + pairsHtml + '</div>' +
      '</div>' +
    '</section>';
  }

  /* 比較表タブ内の絞り込み検索（表・ペア・NG・確認問題を横断） */
  function cmpNorm(s) {
    var t = String(s == null ? '' : s);
    if (t.normalize) t = t.normalize('NFKC');
    t = t.toLowerCase();
    t = t.replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
    return t;
  }

  function applyCmpFilter(qRaw) {
    var box = el('beg-compare-view');
    if (!box) return;
    var q = cmpNorm(String(qRaw == null ? '' : qRaw).trim());
    var terms = q.split(/\s+/).filter(Boolean);
    var units = box.querySelectorAll('.cmp-unit');
    var shownUnits = 0, shownCount = 0;
    units.forEach(function (unit) {
      var keyStr = unit.getAttribute('data-cmp-keys') || '';
      var titleEl = unit.querySelector('.cmp-title');
      var items = unit.querySelectorAll('[data-cmp-item]');
      if (!terms.length) {
        unit.style.display = '';
        items.forEach(function (it) { it.style.display = ''; });
        unit.querySelectorAll('[data-cmp-group]').forEach(function (g) { g.style.display = ''; });
        shownUnits++;
        return;
      }
      var titleHay = cmpNorm((titleEl ? titleEl.textContent : '') + ' ' + keyStr);
      var titleMatch = terms.every(function (w) { return titleHay.indexOf(w) !== -1; });
      if (!items.length) {
        var hay = cmpNorm(unit.textContent + ' ' + keyStr);
        var okU = terms.every(function (w) { return hay.indexOf(w) !== -1; });
        unit.style.display = okU ? '' : 'none';
        if (okU) { shownUnits++; shownCount++; }
        return;
      }
      var any = false;
      items.forEach(function (it) {
        var ih = cmpNorm(it.textContent + ' ' + (it.getAttribute('data-cmp-keys') || ''));
        var ok = titleMatch || terms.every(function (w) { return ih.indexOf(w) !== -1; });
        it.style.display = ok ? '' : 'none';
        if (ok) { any = true; shownCount++; }
      });
      unit.querySelectorAll('[data-cmp-group]').forEach(function (g) {
        var its = g.querySelectorAll('[data-cmp-item]');
        if (!its.length) return;
        var anyVisible = false;
        its.forEach(function (it) { if (it.style.display !== 'none') anyVisible = true; });
        g.style.display = anyVisible ? '' : 'none';
      });
      unit.style.display = any ? '' : 'none';
      if (any) shownUnits++;
    });
    var line = el('beg-cmp-count-line');
    var countEl = el('beg-cmp-count');
    if (!line || !countEl) return;
    if (!terms.length) {
      line.style.display = 'none';
      countEl.textContent = '';
    } else if (!shownUnits) {
      line.style.display = 'flex';
      countEl.textContent = '該当する比較表・ペアが見つかりませんでした。別の言葉で試してください（例：まで、から、ウチ）。';
    } else {
      line.style.display = 'flex';
      countEl.textContent = '一致：' + shownCount + '件（' + shownUnits + '表を表示）';
    }
  }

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
      '        <div class="controls" style="margin:8px 0 0;">\n' +
      '          <input id="beg-cmp-search" class="search-input" type="search" placeholder="比較表・使い分けペアを探す（例：まで、から、ウチ、敬語）" aria-label="比較表・使い分けペアを探す">\n' +
      '        </div>\n' +
      '        <div id="beg-cmp-count-line" class="stats-line" style="display:none;margin:4px 4px 2px;"><span id="beg-cmp-count"></span></div>\n' +
      '        <div class="chip-row" style="margin-top:10px;">\n' +
      BEG_TABLES.map(function (t, i) { return '<button type="button" class="chip cmp-jump-chip" data-cmp-jump="' + esc(t.id) + '">' + (i + 1) + '. ' + esc(t.shortTitle || t.title) + '</button>'; }).join('') +
      '\n        </div>\n      </div>\n' +
      BEG_TABLES.map(function (t) {
      var inner;
      if (t.id === 'cmp-uchi-soto') inner = uchiSotoHtml(t);
      else if (t.id === 'cmp-tsukaiwake') inner = tsukaiwakeHtml(t);
      else inner = UI.cmpTableHtml(t, { anchor: t.id }) + ((t.id === 'cmp-joken' && t.detail) ? jokenDetailHtml(t.detail) : '');
      return '<div class="cmp-unit" data-cmp-block="' + esc(t.id) + '"' + (t.searchKeys ? ' data-cmp-keys="' + esc(t.searchKeys) + '"' : '') + '>' + inner + '</div>';
    }).join('');
    box.querySelectorAll('[data-cmp-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = document.getElementById(b.dataset.cmpJump);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    var cmpSearch = el('beg-cmp-search');
    if (cmpSearch) {
      cmpSearch.value = state.begCmpQuery || '';
      cmpSearch.addEventListener('input', function () {
        state.begCmpQuery = cmpSearch.value;
        applyCmpFilter(state.begCmpQuery);
      });
    }
    applyCmpFilter(state.begCmpQuery || '');
    /* トップ検索などから ?sub=compare#cmp-… で来たときは、その表までスクロールする */
    if (window.location && window.location.hash) {
      var hid = window.location.hash.replace(/^#/, '');
      var htarget = document.getElementById(hid);
      if (htarget) {
        setTimeout(function () { htarget.scrollIntoView({ block: 'start' }); }, 60);
        try {
          if (window.history && window.history.replaceState) window.history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch (e) {}
      }
    }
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
    var res = await Promise.all([Site.Data.portal(), Site.Data.gojuon(), Site.Data.joshi(), Site.Data.numbers(), Site.Data.position(), Site.Data.compound()]);
    DATA = res[0]; GOJUON = res[1]; JOSHI = res[2]; NUM = res[3]; POS = res[4]; COMPOUND = res[5];

    BEG_LESSONS = DATA.beginnerLessons || [];
    BEG_TABLES = DATA.comparisonTables || [];
    DRAMA_BEG = (DATA.drama || []).filter(function (d) { return d.level === '初級'; });
    (GOJUON.notes || []).forEach(function (n) { GOJUON_NOTE_MAP[n.id] = n; });

    // サブ切替ボタンのラベル（件数をデータから表示・日本語／한국어 の2段表示）
    function setSubLabel(id, jp, ko) {
      var b = el(id);
      if (b) b.innerHTML = '<span class="sub-jp">' + esc(jp) + '</span><span class="sub-ko" lang="ko">' + esc(ko) + '</span>';
    }
    setSubLabel('beg-sub-gojuon', '🔤 五十音表', '가나');
    setSubLabel('beg-sub-grammar', '📘 文法（' + BEG_LESSONS.length + '）', '문법 ' + BEG_LESSONS.length);
    setSubLabel('beg-sub-conversation', '💬 会話（' + DRAMA_BEG.length + '）', '회화 ' + DRAMA_BEG.length);
    setSubLabel('beg-sub-compare', '⚖️ 比較表（' + BEG_TABLES.length + '）', '비교표 ' + BEG_TABLES.length);
    setSubLabel('beg-sub-joshi', '🔗 助詞一覧', '조사');
    setSubLabel('beg-sub-numbers', '🔢 数字・助数詞', '숫자·달력');
    setSubLabel('beg-sub-position', '📍 位置表現', '위치 표현');
    setSubLabel('beg-sub-compound', '🔁 複合動詞', '복합동사');

    // URL の ?sub= で初期表示のサブを指定できる（例：beginner.html?sub=joshi）
    var params = new URLSearchParams(window.location.search);
    var sub = params.get('sub');
    state.begSub = sub ? normBegSub(sub) : normBegSub(sessionStorage.getItem('ui:begSub'));
    // URL の ?q= は文法検索の初期値（トップの検索結果から移動したとき）
    var q0 = params.get('q');
    if (q0) {
      state.begQuery = q0;
      var begSearch = el('beg-search');
      if (begSearch) begSearch.value = q0;
    }

    UI.on('beg-sub-gojuon', 'click', function () { setBegSub('gojuon'); });
    UI.on('beg-sub-grammar', 'click', function () { setBegSub('grammar'); });
    UI.on('beg-sub-conversation', 'click', function () { setBegSub('conversation'); });
    UI.on('beg-sub-compare', 'click', function () { setBegSub('compare'); });
    UI.on('beg-sub-joshi', 'click', function () { setBegSub('joshi'); });
    UI.on('beg-sub-numbers', 'click', function () { setBegSub('numbers'); });
    UI.on('beg-sub-position', 'click', function () { setBegSub('position'); });
    UI.on('beg-sub-compound', 'click', function () { setBegSub('compound'); });
    UI.on('beg-search', 'input', function (e) { state.begQuery = e.target.value; renderBeginner(); });

    // 上部の3ステップカード（タップで各サブへ）
    document.querySelectorAll('#beg-steps [data-beg-step]').forEach(function (b) {
      b.addEventListener('click', function () { setBegSub(b.getAttribute('data-beg-step')); });
    });

    // 「↑ 上へ」は全ページ共通のフローティングボタン（assets/js/core.js）に統一

    renderBeginner();
  }

  /* 共通の「← 前のページへ戻る」：文法・会話の詳細を開いていれば、先に一覧へ閉じる */
  document.addEventListener('site:back', function (e) {
    if (state.activeBegId && state.begSub === 'grammar') {
      e.preventDefault();
      state.activeBegId = null;
      renderBeginner();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (state.activeBegConvId && state.begSub === 'conversation') {
      e.preventDefault();
      state.activeBegConvId = null;
      renderBeginner();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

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
