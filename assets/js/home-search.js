/* ============================================================
   日本語レッスン — トップページのサイト内検索
   ・data/*.json を1つの検索インデックスにして、入力に合わせて候補を表示
   ・Enter／「検索」で全結果を表示し、各ページの該当タブ（&q=）へ移動
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  if (!Site) return;
  var esc = Site.esc;
  var ROOT = Site.ROOT || './';

  var SUGGEST_LIMIT = 8;
  var ALL_LIMIT = 60;

  var entries = [];
  var INDEX = null;       // null = 読み込み中
  var loadError = null;
  var loadPromise = null;
  var state = { query: '', showAll: false };

  /* ---- 文字列ユーティリティ ---- */
  function plain(s) {
    return String(s == null ? '' : s).replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$1');
  }
  function stripRuby(s) {
    return String(s == null ? '' : s).replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$1 $2');
  }
  function norm(s) {
    var t = String(s == null ? '' : s);
    if (t.normalize) t = t.normalize('NFKC');
    t = t.toLowerCase();
    // カタカナ → ひらがな（表記ゆれを吸収）
    t = t.replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
    // 波ダッシュ・チルダをそろえる（例：〜ところだ）
    t = t.replace(/[~\uFF5E\u301C]/g, '\u301C');
    return t;
  }
  function cut(s, n) {
    var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    return t.length > n ? t.slice(0, n - 1) + '…' : t;
  }
  /* オブジェクトの中の文字列をすべてつなげる（検索キー用） */
  function textOf(o) {
    if (o == null) return '';
    if (typeof o === 'string') return o;
    if (typeof o === 'number') return String(o);
    if (typeof o === 'boolean') return '';
    if (Array.isArray(o)) {
      var a = [];
      for (var i = 0; i < o.length; i++) a.push(textOf(o[i]));
      return a.join(' ');
    }
    if (typeof o === 'object') {
      var out = [];
      for (var k in o) {
        if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
        if (k === 'id' || k === 'chart') continue; // 内部ID・図種別は検索キーに使わない
        out.push(textOf(o[k]));
      }
      return out.join(' ');
    }
    return '';
  }

  /* ---- インデックス登録 ---- */
  function add(label, title, sub, keys, url) {
    var t = plain(title);
    var s = plain(sub || '');
    var lb = plain(label);
    var hay = norm(lb + ' ' + stripRuby(title) + ' ' + stripRuby(sub || '') + ' ' + stripRuby(keys || ''));
    entries.push({
      label: lb,
      title: t,
      sub: s,
      url: url,
      ntitle: norm(t),
      nsub: norm(s),
      nlabel: norm(lb),
      hay: hay
    });
  }

  /* ---- 語彙帳（200語） ---- */
  function buildVocabEntries(DATA) {
    var list = [];
    (DATA.drama || []).filter(function (x) { return x.level === '初級'; }).forEach(function (x) {
      (x.vocab || []).forEach(function (pair) {
        var m = String(pair[0]).match(/^(.+?)（(.+?)）$/);
        list.push({
          word: m ? m[1] : String(pair[0]),
          reading: m ? m[2] : '',
          meaning: x.genre || '入門日常会話',
          ko: pair[1] || '',
          category: '日常会話',
          level: '初級'
        });
      });
    });
    (DATA.readings || []).forEach(function (r) {
      (r.vocab || []).forEach(function (v) {
        list.push({ word: v.word, reading: v.reading, meaning: v.meaning, ko: v.ko, category: v.category || r.category, level: v.level || r.level || '中級' });
      });
    });
    (DATA.businessArticles || []).forEach(function (a) {
      (a.vocab || []).forEach(function (v) {
        list.push({ word: v.word, reading: v.reading, meaning: v.meaning, ko: v.ko, category: 'ビジネス記事', level: 'ビジネス' });
      });
    });
    (DATA.news || []).forEach(function (n) {
      (n.vocab || []).forEach(function (v) {
        list.push({ word: v.word, reading: v.reading, meaning: v.meaning, ko: v.ko, category: n.category || 'ニュース記事', level: 'ニュース' });
      });
    });
    list.forEach(function (v) {
      add('語彙帳',
        v.word + (v.reading ? '（' + v.reading + '）' : ''),
        [plain(v.meaning), v.ko].filter(Boolean).join(' / '),
        [v.level, v.category, v.word, v.reading, v.ko].join(' '),
        ROOT + 'tools/vocab.html?q=' + encodeURIComponent(v.word));
    });
    return list.length;
  }

  /* ---- 五十音 ---- */
  function buildGojuonEntries(G) {
    if (!G) return;
    var u = ROOT + 'levels/beginner.html?sub=gojuon';
    function cells(block) {
      var out = [];
      if (!block) return out;
      (block.rows || []).forEach(function (row) { (row || []).forEach(function (c) { if (c && c.length) out.push(c); }); });
      (block.extra || []).forEach(function (row) { (row || []).forEach(function (c) { if (c && c.length) out.push(c); }); });
      return out;
    }
    var seen = {};
    ['seion', 'dakuon', 'yoon'].forEach(function (k) {
      cells(G[k]).forEach(function (c) {
        var hira = c[0], kata = c[1], ko = c[2], rom = c[3];
        if (!hira || seen[hira + kata]) return;
        seen[hira + kata] = true;
        var note = c.slice(4).filter(function (x) { return x && x !== 'voicing'; }).join(' ');
        add('五十音', hira + ' / ' + kata, [rom, ko, note].filter(Boolean).join('・'),
          [hira, kata, ko, rom, note, '五十音 五十音表 ひらがな カタカナ'].join(' '), u);
      });
    });
    (G.notes || []).forEach(function (n) {
      add('五十音 発音のコツ', n.title, n.rows && n.rows[0] ? cut(n.rows[0].ja || n.rows[0].ko || '', 70) : '',
        textOf(n), u);
    });
  }

  /* ---- 数字・助数詞・カレンダー ---- */
  function buildNumbersEntries(N) {
    if (!N) return;
    var u = ROOT + 'levels/beginner.html?sub=numbers';
    function numEntries(arr, label) {
      (arr || []).forEach(function (x) {
        add(label, x.num + '（' + x.kana + '）', [x.ko, x.point].filter(Boolean).join(' / '), textOf(x), u);
      });
    }
    numEntries(N.basic, '数字');
    numEntries(N.tens, '数字');
    numEntries(N.large, '数字');
    numEntries(N.tsu, '数字 数え方');
    (N.dates || []).forEach(function (x) {
      add('日付の読み方', x.day + '（' + x.kana + '）', [x.ko, x.point].filter(Boolean).join(' / '), textOf(x), u);
    });
    (N.months || []).forEach(function (x) {
      add('月の読み方', x.num + '（' + x.kana + '）', [x.ko, x.point].filter(Boolean).join(' / '), textOf(x), u);
    });
    (N.weekdays || []).forEach(function (x) {
      add('曜日', x.day + '（' + x.kana + '）', [x.mean, x.ko, x.point].filter(Boolean).join(' / '), textOf(x), u);
    });
    (N.timeWords || []).forEach(function (x) {
      add('時を表すことば', (x.kanji || x.kana) + '（' + x.kana + '）', [x.mean, x.ko, x.point].filter(Boolean).join(' / '), textOf(x), u);
    });
    var counterExtra = textOf(N.counterPoints) + ' ' + textOf(N.largeHighlights);
    (N.counterGrid || []).forEach(function (g) {
      var sample = (g.cells || []).slice(0, 6).map(function (c) { return c.k; }).join('・');
      add('助数詞', g.label + '（' + g.reading + '）', sample + ' …', textOf(g) + ' ' + counterExtra, u);
    });
    (N.ordinalGrid || []).forEach(function (g) {
      var sample = (g.cells || []).slice(0, 6).map(function (c) { return c.k; }).join('・');
      add('序数', g.label + '（' + g.reading + '）', sample + ' …', textOf(g), u);
    });
    (N.ordinalOthers || []).forEach(function (x) {
      add('序数', x.term + '（' + x.kana + '）', [x.mean, x.ko, x.point].filter(Boolean).join(' / '), textOf(x), u);
    });
  }

  /* ---- 位置表現 ---- */
  function buildPositionEntries(P) {
    if (!P) return;
    var u = ROOT + 'levels/beginner.html?sub=position';
    (P.groups || []).forEach(function (g) {
      (g.words || []).forEach(function (w) {
        add('位置表現', w.word + (w.kana ? '（' + w.kana + '）' : ''),
          [plain(w.descJa || ''), w.ko].filter(Boolean).join(' / '),
          textOf(w) + ' ' + [g.title, g.desc, g.descKo].filter(Boolean).join(' '), u);
      });
    });
    (P.patterns || []).forEach(function (p) {
      add('位置表現 文型', p.jp, [p.ko, plain(p.descJa || '')].filter(Boolean).join(' / '), textOf(p), u);
    });
    (P.usage || []).forEach(function (us) {
      add('位置表現 使い分け', us.title, cut(plain(us.descJa || ''), 80), textOf(us), u);
      (us.items || []).forEach(function (it) {
        add('位置表現 使い分け', it.word + ' — ' + us.title,
          [plain(it.key || ''), it.ko, cut(plain(it.descJa || ''), 60)].filter(Boolean).join(' / '),
          textOf(it) + ' ' + us.title, u);
      });
    });
    (P.points || []).forEach(function (pt) {
      add('位置表現 ポイント', pt.title, cut(plain(pt.descJa || ''), 70), textOf(pt), u);
    });
    if (P.mistakes && P.mistakes.length) {
      add('位置表現 よくある間違い', '位置表現のよくある間違い', cut(plain(P.mistakes[0].whyJa || ''), 70), textOf(P.mistakes), u);
    }
  }

  /* ---- 複合動詞 ---- */
  function buildCompoundEntries(C) {
    if (!C) return;
    var u = ROOT + 'levels/beginner.html?sub=compound';
    (C.items || []).forEach(function (it) {
      add('複合動詞', plain(it.suffix), [plain(it.meanJa || ''), it.ko].filter(Boolean).join(' / '), textOf(it), u);
    });
  }

  /* ---- 助詞 ---- */
  function buildJoshiEntries(J) {
    if (!J) return;
    var u = ROOT + 'levels/beginner.html?sub=joshi';
    ['kaku', 'fuku'].forEach(function (k) {
      var grp = J[k];
      if (!grp) return;
      (grp.rows || []).forEach(function (r) {
        add('助詞', '「' + r.particle + '」', [r.usage, r.ko].filter(Boolean).join(' / '), textOf(r), u);
      });
    });
    (J.comparisons || []).forEach(function (c) {
      add('助詞 比較表', c.title, c.subtitle || '', textOf(c), u);
    });
  }

  /* ---- 初級 文法・比較表 ---- */
  function buildBeginnerEntries(DATA) {
    var u = ROOT + 'levels/beginner.html?sub=grammar&q=';
    (DATA.beginnerLessons || []).forEach(function (l) {
      /* 使い分けガイドはふりがな付きのため、ふりがなを外したつながった表記も検索キーに入れる（例：言いづらい・信じ難い） */
      var guidePlain = [l.potentialGuide, l.difficultyGuide, l.desireGuide, l.preferenceGuide].filter(Boolean).map(function (g) { return plain(textOf(g)); }).join(' ');
      /* ふりがなの読みだけ（例：欲しがる→ほしがる）でもヒットするようにする */
      var guideReading = [l.potentialGuide, l.difficultyGuide, l.desireGuide, l.preferenceGuide].filter(Boolean).map(function (g) {
        return plain(String(textOf(g)).replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$2'));
      }).join(' ');
      add('初級 文法', l.title, l.titleKo || '', textOf(l) + (guidePlain ? ' ' + guidePlain : '') + (guideReading ? ' ' + guideReading : ''), u + encodeURIComponent(l.title));
      (l.grammar || []).forEach(function (g) {
        add('初級 文法', g.pattern, [plain(g.meaning || ''), g.ko || ''].filter(Boolean).join(' / '),
          textOf(g) + ' ' + l.title + ' ' + (l.titleKo || ''), u + encodeURIComponent(g.pattern));
      });
      if (l.noGuide) {
        var ngKeys = function (o) { return plain(textOf(o)) + ' ' + stripRuby(textOf(o)); };
        (l.noGuide.cards || []).forEach(function (c) {
          add('初級 文法 助詞「の」', (l.title || '') + ' — ' + c.no + ' ' + c.name,
            [plain(c.nameKo || ''), plain(c.formula || '')].filter(Boolean).join(' / '),
            ngKeys(c) + ' ' + l.title + ' ' + (l.titleKo || '') + ' 助詞 の 使い方',
            u + encodeURIComponent(plain(c.name)));
        });
        add('初級 文法 助詞「の」', l.noGuide.title, [plain(l.noGuide.titleKo || ''), plain(l.noGuide.lead || '')].filter(Boolean).join(' / '),
          ngKeys(l.noGuide) + ' ' + l.title + ' ' + (l.titleKo || ''), u + encodeURIComponent(plain(l.noGuide.title)));
      }
    });
    /* ⑤ 相対敬語・⑥ 使い分けペア8組は専用エントリ（検索キーを厚くし、表・各ペアへ直接移動） */
    var cmpUchi = null, cmpTsukai = null;
    (DATA.comparisonTables || []).forEach(function (t) {
      if (t.id === 'cmp-uchi-soto') cmpUchi = t;
      if (t.id === 'cmp-tsukaiwake') cmpTsukai = t;
    });
    if (cmpUchi) {
      add('初級 比較表', '相対敬語（ウチとソト・家族や上司の呼び方）',
        '外の人に話すときは、家族・自社・同僚に尊敬語・敬称を使わない。ウチは普通形・謙譲語、ソトにだけ尊敬語。韓国語の絶対敬語との違いを場面別マトリクスで',
        '相対敬語 ウチとソト うちとそと ウチとソトの違い ウチソト うちそと ウチ ソト 呼び方 家族の呼び方 上司の呼び方 絶対敬語 韓国語 取引先 部長 社長 母 父 兄 姉 夫 妻 同僚 弊社 御社 敬語 NG OK ミニ確認 山田 佐藤 ' + textOf(cmpUchi),
        ROOT + 'levels/beginner.html?sub=compare#cmp-uchi-soto');
    }
    if (cmpTsukai) {
      add('初級 比較表', 'よく迷う使い分けペア集（厳選8組）',
        'から/ので・ないで/なくて・まで/までに・は/が・知る/わかる・思う/考える・きっと/ぜひ/必ず・こと/もの/の — 1行ルール・比較表・例文・チェック問題',
        '使い分け ペア 8組 使い分けペア からとので ないでとなくて までとまでに はとが 知るとわかる と思うと考える きっとぜひ必ず ことものの から ので ないで なくて まで までに は が 知る わかる 思う 考える きっと ぜひ 必ず こと もの の 1行ルール 比較表 例文 チェック問題 ' + textOf(cmpTsukai),
        ROOT + 'levels/beginner.html?sub=compare#cmp-tsukaiwake');
      ((cmpTsukai.detail && cmpTsukai.detail.pairs) || []).forEach(function (p) {
        var badge = plain(p.badgeJa || '').replace(/[«»]/g, '').replace(/^[①-⑧]\s*/, '');
        add('初級 比較表 使い分け', badge + ' — ' + plain(p.titleJa || '').replace(/[«»]/g, ''),
          [plain(p.ruleJa || '').replace(/[«»]/g, ''), p.titleKo || ''].filter(Boolean).join(' / '),
          (p.keys || '') + ' ' + textOf(p),
          ROOT + 'levels/beginner.html?sub=compare#' + p.id);
      });
    }
    (DATA.comparisonTables || []).forEach(function (t) {
      if (t.id === 'cmp-uchi-soto' || t.id === 'cmp-tsukaiwake') return;
      add('初級 比較表', t.shortTitle || t.title, [t.title, t.subtitle].filter(Boolean).join(' / '),
        textOf(t), ROOT + 'levels/beginner.html?sub=compare');
    });
  }

  /* ---- 中級・上級 文法／中級 表現・会話 ---- */
  function buildLevelEntries(DATA) {
    (DATA.grammar || []).forEach(function (g) {
      var grade = g.grade || (String(g.level || '').indexOf('N1') !== -1 ? '上級' : '中級');
      var url = grade === '上級'
        ? ROOT + 'levels/advanced.html?sub=grammar'
        : ROOT + 'levels/intermediate.html?sub=grammar&q=' + encodeURIComponent(g.pattern);
      add(grade + ' 文法', g.pattern, [plain(g.meaning || ''), g.ko || ''].filter(Boolean).join(' / '), textOf(g), url);
    });
    (DATA.midLessons || []).forEach(function (l) {
      var isExpr = l.kind === '会話・表現';
      var url = isExpr
        ? ROOT + 'levels/intermediate.html?sub=grammar&q=' + encodeURIComponent(l.title)
        : ROOT + 'levels/intermediate.html?sub=conversation';
      add(isExpr ? '中級 文法・表現' : '中級 会話', l.title, l.titleKo || '', textOf(l), url);
    });
  }

  /* ---- コラム ---- */
  function buildReadingEntries(DATA) {
    (DATA.readings || []).forEach(function (r) {
      var isAdv = r.level === '上級';
      var url = (isAdv ? ROOT + 'levels/advanced.html?sub=readings&q=' : ROOT + 'levels/intermediate.html?sub=readings&q=') + encodeURIComponent(r.title);
      add(r.level + ' コラム', r.title, [r.category, r.source].filter(Boolean).join('・'), textOf(r), url);
    });
  }

  /* ---- ドラマ・映画 ---- */
  function buildDramaEntries(DATA) {
    var all = (DATA.drama || []).concat(DATA.dramaLegacy || []);
    all.forEach(function (d) {
      var head = d.work ? d.work + ' — ' + d.title : d.title;
      add('ドラマ・映画', head,
        [d.level, d.genre, d.iconicPhrase ? '「' + plain(d.iconicPhrase) + '」' : ''].filter(Boolean).join('・'),
        textOf(d), ROOT + 'scenes/drama.html');
    });
  }

  /* ---- ニュース記事 ---- */
  function buildNewsEntries(DATA) {
    (DATA.news || []).forEach(function (n) {
      add('ニュース記事', n.title, [n.category, n.media, n.date].filter(Boolean).join('・'), textOf(n), ROOT + 'scenes/news.html');
    });
  }

  /* ---- ビジネス（基本・記事・敬語・ミーティング・プレゼン・グラフ） ---- */
  function buildBusinessEntries(DATA) {
    var U = ROOT + 'scenes/business.html?sub=';
    (DATA.business || []).forEach(function (b) {
      add('ビジネス 会話', b.title, b.category || '', textOf(b), U + 'conversation');
    });
    (DATA.businessArticles || []).forEach(function (a) {
      add('ビジネス 記事', a.title, [a.category, a.source].filter(Boolean).join('・'), textOf(a), U + 'articles');
    });
    if (DATA.businessKeigo) {
      add('ビジネス 敬語', '敬語ガイド（尊敬語・謙譲語・丁寧語）', '3種類の敬語・使い分け・NG例・フレーズ', textOf(DATA.businessKeigo), U + 'keigo');
    }
    if (DATA.bizMeeting) {
      add('ビジネス ミーティング', 'ミーティングで使える表現', '開始・進行・質問・まとめ', textOf(DATA.bizMeeting), U + 'meeting');
    }
    if (DATA.bizPresentation) {
      add('ビジネス プレゼンテーション', 'プレゼンテーション表現', 'あいさつ・目的提示・データ説明・締め', textOf(DATA.bizPresentation), U + 'presentation');
    }
    ((DATA.bizGraph && DATA.bizGraph.charts) || []).forEach(function (c) {
      add('ビジネス グラフ説明', c.title, [c.field, c.type].filter(Boolean).join('・'), textOf(c), U + 'graph');
    });
  }

  /* ---- ビジネス2026（メール・チャット・オンライン会議） ---- */
  function buildBiz26Entries(B) {
    if (!B) return;
    var U = ROOT + 'scenes/business.html?sub=';
    var email = B.email || {};
    ['intro', 'structure', 'subjects', 'templates', 'cushion', 'levels', 'mismatch', 'katakana', 'ai'].forEach(function (k) {
      var s = email[k];
      if (!s || typeof s !== 'object') return;
      add('ビジネス メール', s.title || '', s.lead || s.intro || '', textOf(s), U + 'email');
    });
    var chat = B.chat || {};
    ['intro', 'rules', 'abbr', 'templates', 'compareScenes', 'compareAspects', 'ngOk', 'reactions'].forEach(function (k) {
      var s = chat[k];
      if (!s || typeof s !== 'object') return;
      add('ビジネス チャット', s.title || '', s.lead || s.intro || '', textOf(s), U + 'chat');
    });
    var om = B.onlineMeeting || {};
    if (om.title) add('ビジネス オンライン会議', plain(om.title), om.lead || '', textOf(om), U + 'meeting');
    (om.groups || []).forEach(function (g) {
      add('ビジネス オンライン会議', g.label, g.desc || '', textOf(g), U + 'meeting');
    });
  }

  /* ---- 旅行 ---- */
  function buildTravelEntries(T) {
    if (!T) return;
    var U = ROOT + 'scenes/travel.html?sub=';
    (T.scenes || []).forEach(function (s) {
      add('旅行 会話', s.title, [s.day, s.cat].filter(Boolean).join('・') + (s.summary ? '・' + cut(plain(s.summary), 60) : ''), textOf(s), U + 'conversation');
    });
    (T.vocab || []).forEach(function (v) {
      add('旅行 用語', v.word + (v.reading ? '（' + v.reading + '）' : ''),
        [v.ko, v.ex ? '例：' + plain(v.ex) : ''].filter(Boolean).join(' / '),
        textOf(v), U + 'terms&q=' + encodeURIComponent(v.word));
    });
    if (T.realTalk) {
      (T.realTalk.groups || []).forEach(function (g) {
        add('旅行 リアル表現', g.title, g.summary || '', textOf(g), U + 'real');
      });
    }
  }

  /* ---- い形容詞・な形容詞（data/adjectives.json） ---- */
  function buildAdjectiveEntries(A) {
    if (!A) return;
    var base = ROOT + 'tools/vocab.html?sub=adj&q=';
    var themeLabel = {};
    var adjTitle = function (w) {
      return plain(w.kanji) === '綺麗' ? 'きれい（綺麗）' : plain(w.kanji) + '（' + w.reading + '）';
    };
    ['i', 'na'].forEach(function (t) {
      ((A.themes && A.themes[t]) || []).forEach(function (th) { themeLabel[t + ':' + th.id] = th.label; });
    });
    (A.iWords || []).forEach(function (w) {
      var f = w.forms || {};
      var qWord = plain(w.kanji) === '綺麗' ? w.reading : plain(w.kanji);
      var keys = [w.kanji, w.reading, w.ko, f.basic, f.neg, f.past, f.pastNeg, stripRuby(w.ex), w.exKo, w.point,
        themeLabel['i:' + w.theme] || '', w.pair, 'い形容詞 形容詞 活用 反対語 対義語 語彙帳'].join(' ');
      add('い形容詞', adjTitle(w),
        [w.ko, '否定：' + (f.neg || '') + '／過去：' + (f.past || '')].filter(Boolean).join(' / '),
        keys, base + encodeURIComponent(qWord));    });
    (A.naWords || []).forEach(function (w) {
      var f = w.forms || {};
      var qWord = plain(w.kanji) === '綺麗' ? w.reading : plain(w.kanji);
      var keys = [w.kanji, w.reading, w.ko, f.attr, f.neg, f.past, f.pastNeg, stripRuby(w.ex), w.exKo, w.point,
        themeLabel['na:' + w.theme] || '', w.pair,
        w.iEnd ? '⚠️ い終わり い終わりのな形容詞 い形容詞とまちがえやすい' : '',
        'な形容詞 形容詞 活用 反対語 対義語 語彙帳'].join(' ');
      add(w.iEnd ? 'な形容詞 ⚠️い終わり' : 'な形容詞', adjTitle(w),
        [w.ko, w.iEnd ? '⚠️ い終わりのな形容詞（な形容詞）' : 'な形容詞', '否定：' + (f.neg || '')].filter(Boolean).join(' / '),
        keys, base + encodeURIComponent(qWord));
    });
    var iN = (A.iWords || []).length, naN = (A.naWords || []).length, iendN = (A.naWords || []).filter(function (w) { return w.iEnd; }).length;
    add('ページ', 'い形容詞・な形容詞の語彙リスト（' + (iN + naN) + '語）',
      'い形容詞' + iN + '語・な形容詞' + naN + '語・⚠️ い終わりのな形容詞' + iendN + '語・活用ミニ早見表',
      'い形容詞 な形容詞 形容詞 語彙リスト 活用 早見表 対義語 反対語 い終わり きれい おおきい 유명하다',
      ROOT + 'tools/vocab.html?sub=adj');
  }

  /* ---- 中級 ネイティブの日常表現（data/mid-native.json） ---- */
  function buildMidNativeEntries(MN) {
    if (!MN) return;
    var base = ROOT + 'levels/intermediate.html?sub=native&q=';
    var list = MN.lessons || [];
    add('中級 ページ', '中級 ネイティブの日常表現（' + list.length + 'レッスン）',
      '日常会話・職場・トレンド・文化コラム／会話・ニュアンス解説・ミニコラム・語彙・ミニ練習',
      '中級 ネイティブ 日常表現 口語 ニュアンス 表現 ' + list.map(function (l) { return plain(l.focusExpr) + ' ' + plain(l.headline); }).join(' '),
      ROOT + 'levels/intermediate.html?sub=native');
    list.forEach(function (l) {
      add('中級 ネイティブ表現', 'No.' + l.no + ' ' + plain(l.focusExpr) + ' — ' + plain(l.headline),
        [l.category, l.tag, l.headlineKo].filter(Boolean).join('・'),
        textOf(l), base + encodeURIComponent(plain(l.focusExpr)));
    });
  }

  /* ---- オノマトペ（data/onomatopoeia.json） ---- */
  function buildOnomatopoeiaEntries(O) {
    if (!O) return;
    var base = ROOT + 'tools/onomatopoeia.html?q=';
    var catJa = {}, catKo = {};
    (O.categories || []).forEach(function (c) { catJa[c.id] = c.ja; catKo[c.id] = c.ko; });
    var toneJa = {}, toneKo = {};
    (O.tones || []).forEach(function (x) { toneJa[x.id] = x.ja; toneKo[x.id] = x.ko; });
    add('ページ', 'オノマトペ82語（擬音語・擬態語）',
      '天気・音／食感・味／体の感覚・気持ち／様子・動きの4カテゴリ×10語＋ウェブトゥーン・漫画42語・強弱ペア比較9組',
      'オノマトペ おのまとぺ 擬音語 擬態語 ぎおんご ぎたいご 音 82語 カード 擬音 擬態 ウェブトゥーン 漫画 웹툰 만화 効果音 感情',
      ROOT + 'tools/onomatopoeia.html');
    (O.words || []).forEach(function (w) {
      var keys = [w.word, w.kana || '', w.alt || '', w.ko || '', w.meaningJa || '', w.meaningKo || '',
        stripRuby(w.exJa || ''), w.exKo || '', catJa[w.cat] || '', catKo[w.cat] || '', toneJa[w.tone] || '', toneKo[w.tone] || '',
        'オノマトペ 擬音語 擬態語 おと 音'].join(' ');
      add('オノマトペ', w.word + (w.alt ? '（' + w.alt + '）' : ''),
        [w.ko ? '韓国語：' + w.ko : '', plain(w.meaningJa || '')].filter(Boolean).join(' / '),
        keys, base + encodeURIComponent(w.word));
    });
    (O.contrastPairs || []).forEach(function (p) {
      add('オノマトペ 強弱ペア', p.titleJa || '', p.titleKo || '', textOf(p) + ' オノマトペ 強弱 比較',
        ROOT + 'tools/onomatopoeia.html#ono-pairs');
    });
  }

  /* ---- 漢字の音読み・訓読み入門（data/kanji-reading.json） ---- */
  function buildKanjiReadingEntries(K) {
    if (!K) return;
    var pageUrl = ROOT + 'tools/kanji-reading.html';
    var n = (K.kanji || []).length, qn = (K.quiz || []).length;
    add('ページ', '漢字の音読み・訓読み入門（同字異読' + n + '字）',
      '音読みと訓読みの違い・韓国語話者が得する法則・同字異読' + n + '字のカード・ミニクイズ' + qn + '問',
      '漢字 かんじ 音読み 訓読み おんよみ くんよみ 同字異読 どうじいどく 音 訓 漢字音 韓国語 音読みと訓読み ' +
        (K.kanji || []).map(function (k) { return k.char + ' ' + k.ko; }).join(' '),
      pageUrl);
    ((K.rules && K.rules.cards) || []).forEach(function (c) {
      add('漢字 音読み・訓読み', c.titleJa, cut(plain(c.bodyJa || ''), 90), textOf(c) + ' 音読み 訓読み 同字異読 漢字', pageUrl + '#kr-rules');
    });
    ((K.points && K.points.items) || []).forEach(function (c) {
      add('漢字 韓国語話者の法則', c.titleJa, cut(plain(c.bodyJa || ''), 90), textOf(c) + ' 漢字 音読み 訓読み 同字異読', pageUrl + '#kr-points');
    });
    ((K.cautions && K.cautions.items) || []).forEach(function (c) {
      add('漢字 例外・注意', c.titleJa, cut(plain(c.bodyJa || ''), 90), textOf(c) + ' 漢字 音読み 訓読み 同字異読', pageUrl + '#kr-points');
    });
    (K.kanji || []).forEach(function (k) {
      var ex = (k.examples || []).map(function (e) { return stripRuby(e.word || '') + ' ' + (e.ko || ''); }).join(' ');
      add('漢字 同字異読', k.char + '（' + k.ko + '）',
        ['音読み：' + (k.onReadings || []).join('・'), '訓読み：' + (k.kunReadings || []).join('・')].join(' / '),
        [k.char, k.ko, (k.onReadings || []).join(' '), (k.kunReadings || []).join(' '), ex,
          stripRuby(k.sentenceJa || ''), k.sentenceKo || '', k.tipJa || '', k.tipKo || '', '漢字 音読み 訓読み 同字異読 한자'].join(' '),
        pageUrl + '?q=' + encodeURIComponent(k.char));
    });
    (K.quiz || []).forEach(function (q) {
      add('漢字 クイズ', plain(q.questionJa || ''), q.contextKo || q.questionKo || '',
        textOf(q) + ' 漢字 音読み 訓読み クイズ', pageUrl + '#kr-quiz');
    });
  }

  /* ---- 各ページ・コーナーへの入口 ---- */
  function buildSectionEntries(vocabCount) {
    var B = ROOT + 'levels/beginner.html?sub=';
    var I = ROOT + 'levels/intermediate.html?sub=';
    var A = ROOT + 'levels/advanced.html?sub=';
    var S = ROOT + 'scenes/';
    add('ページ', 'レベル別（初級・中級・上級）', '五十音表・文法・会話・コラムを、レベルに合わせて', 'レベル別 初級 中級 上級', ROOT + 'levels/index.html');
    add('ページ', 'シーン別（旅行・ビジネス・ドラマ・ニュース）', '旅行・ビジネス・ドラマ・ニュースの会話や記事', 'シーン別 旅行 ビジネス ドラマ ニュース', ROOT + 'scenes/index.html');
    add('ページ', '辞書・ツール（語彙帳・オノマトペ・漢字音訓・い形容詞・な形容詞・敬語早見表・助詞・数字）', '語彙帳・オノマトペ82語・漢字の音読み・訓読み入門・い形容詞・な形容詞・敬語早見表・助詞・数字・旅行用語集', '辞書 ツール 語彙帳 オノマトペ 擬音語 擬態語 漢字 音読み 訓読み 同字異読 い形容詞 な形容詞 形容詞 敬語早見表 助詞 数字 旅行用語集', ROOT + 'tools/index.html');
    add('ページ', '毎朝のコラムアーカイブ（中級・上級）', '毎朝07:15更新のコラム。年・レベルで絞り込み、要約・語彙・質問つき', '毎朝 コラム アーカイブ 中級 上級 コラム', ROOT + 'levels/index.html#daily-readings');
    add('ページ', 'JLPT 予想試験問題（N3・N2・N1 全900問・6回分）', '2027年 予想試験問題1・2・3・4・5・6。全体問題（模擬セット）とカテゴリー別で演習', 'JLPT N3 N2 N1 予想試験問題 予想問題 練習 模擬 文字 語彙 文法 読解 漢字 聴解 2027', ROOT + 'jlpt/index.html');
    add('JLPT', 'JLPT N3 予想試験問題1（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N3 予想試験問題 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N3');
    add('JLPT', 'JLPT N3 予想試験問題2（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N3 予想試験問題2 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N3&exam=exam-2027-02');
    add('JLPT', 'JLPT N3 予想試験問題3（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N3 予想試験問題3 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N3&exam=exam-2027-03');
    add('JLPT', 'JLPT N3 予想試験問題4（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N3 予想試験問題4 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N3&exam=exam-2027-04');
    add('JLPT', 'JLPT N3 予想試験問題5（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N3 予想試験問題5 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N3&exam=exam-2027-05');
    add('JLPT', 'JLPT N3 予想試験問題6（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N3 予想試験問題6 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N3&exam=exam-2027-06');
    add('JLPT', 'JLPT N2 予想試験問題1（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N2 予想試験問題 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N2');
    add('JLPT', 'JLPT N2 予想試験問題2（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N2 予想試験問題2 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N2&exam=exam-2027-02');
    add('JLPT', 'JLPT N2 予想試験問題3（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N2 予想試験問題3 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N2&exam=exam-2027-03');
    add('JLPT', 'JLPT N2 予想試験問題4（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N2 予想試験問題4 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N2&exam=exam-2027-04');
    add('JLPT', 'JLPT N2 予想試験問題5（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N2 予想試験問題5 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N2&exam=exam-2027-05');
    add('JLPT', 'JLPT N2 予想試験問題6（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N2 予想試験問題6 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N2&exam=exam-2027-06');
    add('JLPT', 'JLPT N1 予想試験問題1（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N1 予想試験問題 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N1');
    add('JLPT', 'JLPT N1 予想試験問題2（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N1 予想試験問題2 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N1&exam=exam-2027-02');
    add('JLPT', 'JLPT N1 予想試験問題3（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N1 予想試験問題3 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N1&exam=exam-2027-03');
    add('JLPT', 'JLPT N1 予想試験問題4（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N1 予想試験問題4 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N1&exam=exam-2027-04');
    add('JLPT', 'JLPT N1 予想試験問題5（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N1 予想試験問題5 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N1&exam=exam-2027-05');
    add('JLPT', 'JLPT N1 予想試験問題6（50問）', '文字・語彙20・文法20・読解10／全体問題・カテゴリー別', 'JLPT N1 予想試験問題6 予想問題 練習 文字 語彙 文法 読解', ROOT + 'jlpt/index.html?level=N1&exam=exam-2027-06');
    add('初級 ページ', '五十音表（音声つき・104マス）', 'タップで発音が鳴る五十音表と発音のコツ', '五十音表 五十音 ひらがな カタカナ 音声', B + 'gojuon');
    add('初級 ページ', '数字・助数詞・カレンダー', '数字・助数詞・日付・月・曜日の読み方', '数字 助数詞 カレンダー 日付 月 曜日', B + 'numbers');
    add('初級 ページ', '位置表現（イラストつき）', '上・下・前・後ろ・隣・横・側 など', '位置表現 位置 ここ そこ あそこ', B + 'position');
    add('初級 ページ', '複合動詞（後項動詞28個）', '〜始める・〜続ける・〜終わる など', '複合動詞 後項動詞', B + 'compound');
    add('初級 ページ', '初級 文法（32項目）', '基礎（上）15・応用（下）17', '初級 文法 基本文型', B + 'grammar');
    add('初級 ページ', '初級 会話（6教材）', 'あいさつ・買い物・道案内など', '初級 会話 日常会話', B + 'conversation');
    add('初級 ページ', '初級 比較表（12種）', 'そうだ・ようだ・みたいだ・らしい など＋相対敬語（ウチとソト）・使い分けペア8組', '初級 比較表 比較 相対敬語 ウチとソト 使い分けペア まで から ないで 敬語', B + 'compare');
    add('初級 ページ', '助詞一覧表（韓国語解説つき）', '基本の助詞10・副助詞など10・使い分け4組', '助詞一覧 助詞 じょし', B + 'joshi');
    add('中級 ページ', '中級 文法・表現', '文法・表現35（表現15・文法ノート20）', '中級 文法 表現', I + 'grammar');
    add('中級 ページ', '中級 会話', '文化トーク・ドラマ風会話', '中級 会話', I + 'conversation');
    add('中級 ページ', '中級 コラム', 'コラム8編', '中級 コラム', I + 'readings');
    add('上級 ページ', '上級 文法', 'N1重要文法', '上級 文法', A + 'grammar');
    add('上級 ページ', '上級 会話', 'ドラマ風会話＋ディスカッショントピック', '上級 会話 ディスカッション', A + 'conversation');
    add('上級 ページ', '上級 コラム', 'コラム4編', '上級 コラム', A + 'readings');
    add('ページ', '旅行 — 3泊4日の日本旅行', 'シーン別会話11・リアル表現11テーマ・旅行用語集72語', '旅行 3泊4日 日本旅行', S + 'travel.html');
    add('ページ', 'ビジネス — 2026年基準の実務表現', '会話・敬語・記事・メール・チャット・ミーティング・プレゼン・グラフ説明', 'ビジネス 敬語 メール チャット ミーティング プレゼンテーション グラフ', S + 'business.html');
    add('ページ', 'ドラマ・映画 — ひとこと表現と会話', '15教材', 'ドラマ 映画', S + 'drama.html');
    add('ページ', 'ニュース記事 — 要約・語彙・質問', '6記事', 'ニュース 記事', S + 'news.html');
    add('ページ', '語彙帳（' + vocabCount + '語）', 'レベル別・ジャンル別・検索・テスト', '語彙帳 単語 ボキャブラリー', ROOT + 'tools/vocab.html');
  }

  /* ---- 読み込みとインデックス作成 ---- */
  function load() {
    if (loadPromise) return loadPromise;
    loadPromise = Promise.all([
      Site.Data.portal(),
      Site.Data.gojuon(),
      Site.Data.joshi(),
      Site.Data.numbers(),
      Site.Data.travel(),
      Site.Data.position(),
      Site.Data.compound(),
      Site.loadJSON('data/business-2026.json'),
      Site.Data.adjectives(),
      Site.loadJSON('data/mid-native.json'),
      Site.loadJSON('data/onomatopoeia.json'),
      Site.loadJSON('data/kanji-reading.json')
    ]).then(function (res) {
      entries.length = 0;
      var DATA = res[0];
      // 先に語彙帳を作り、その件数をページ入口に使う
      var vocabCountHolder = { n: 0 };
      vocabCountHolder.n = buildVocabEntries(DATA);
      buildSectionEntries(vocabCountHolder.n);
      buildGojuonEntries(res[1]);
      buildJoshiEntries(res[2]);
      buildNumbersEntries(res[3]);
      buildTravelEntries(res[4]);
      buildPositionEntries(res[5]);
      buildCompoundEntries(res[6]);
      buildBiz26Entries(res[7]);
      buildAdjectiveEntries(res[8]);
      buildMidNativeEntries(res[9]);
      buildOnomatopoeiaEntries(res[10]);
      buildKanjiReadingEntries(res[11]);
      buildBeginnerEntries(DATA);
      buildLevelEntries(DATA);
      buildReadingEntries(DATA);
      buildDramaEntries(DATA);
      buildNewsEntries(DATA);
      buildBusinessEntries(DATA);
      INDEX = entries;
      if (state.query) render();
    }).catch(function (err) {
      loadError = err;
      if (state.query) render();
    });
    return loadPromise;
  }

  /* ---- 検索 ---- */
  function search(raw) {
    var nq = norm(raw);
    var terms = nq.split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    var out = [];
    for (var i = 0; i < INDEX.length; i++) {
      var e = INDEX[i];
      var ok = true;
      for (var j = 0; j < terms.length; j++) {
        if (e.hay.indexOf(terms[j]) === -1) { ok = false; break; }
      }
      if (!ok) continue;
      var score = 0;
      for (var k = 0; k < terms.length; k++) {
        var t = terms[k];
        if (e.ntitle === t) score += 140;
        else if (e.ntitle.indexOf(t) === 0) score += 90;
        else if (e.ntitle.indexOf(t) !== -1) score += 55;
        if (e.nlabel.indexOf(t) !== -1) score += 22;
        if (e.nsub.indexOf(t) !== -1) score += 16;
      }
      if (nq.length >= 2 && e.ntitle.indexOf(nq) !== -1) score += 30;
      score += Math.max(0, 16 - Math.floor(e.ntitle.length / 5));
      out.push({ e: e, score: score, i: i });
    }
    out.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    var res = [];
    for (var m = 0; m < out.length; m++) res.push(out[m].e);
    return res;
  }

  /* ---- 描画 ---- */
  function itemHtml(e) {
    var sub = e.sub ? '<span class="hs-sub">' + esc(cut(e.sub, 110)) + '</span>' : '';
    return '<a class="hs-item" href="' + esc(e.url) + '">' +
      '<span class="hs-item-top"><span class="hs-badge">' + esc(e.label) + '</span></span>' +
      '<span class="hs-title">' + esc(e.title) + '</span>' + sub +
      '</a>';
  }

  function render() {
    var box = document.getElementById('home-search-results');
    if (!box) return;
    var raw = String(state.query || '').trim();
    if (!raw) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    box.hidden = false;
    if (loadError) {
      box.innerHTML = '<div class="hs-card"><div class="hs-empty">検索データを読み込めませんでした。ページを再読み込みしてください。</div></div>';
      return;
    }
    if (!INDEX) {
      box.innerHTML = '<div class="hs-card"><div class="hs-empty">読み込み中…</div></div>';
      return;
    }
    var all = search(raw);
    if (!all.length) {
      box.innerHTML = '<div class="hs-card"><div class="hs-empty"><strong>「' + esc(raw) + '」</strong>に一致する教材は見つかりませんでした。<br>別の言葉で試してみてください（例：ありがとう、〜ところだ、敬語、温泉）。</div></div>';
      return;
    }
    var list = state.showAll ? all.slice(0, ALL_LIMIT) : all.slice(0, SUGGEST_LIMIT);
    var html = '<div class="hs-card">' +
      '<div class="hs-head"><span><strong>' + all.length + '件</strong>' + (state.showAll ? 'の検索結果' : 'の候補') + '「' + esc(raw) + '」</span>' +
      '<button type="button" class="hs-close" data-hs-close="1" aria-label="検索結果を閉じる">✕</button></div>' +
      '<div class="hs-list">';
    for (var i = 0; i < list.length; i++) html += itemHtml(list[i]);
    html += '</div>';
    if (!state.showAll && all.length > SUGGEST_LIMIT) {
      html += '<button type="button" class="hs-more" data-hs-more="1">すべての結果を見る（' + all.length + '件）</button>';
    } else if (state.showAll && all.length > ALL_LIMIT) {
      html += '<div class="hs-foot">上位' + ALL_LIMIT + '件を表示しています。言葉を足すと絞り込めます。</div>';
    }
    html += '</div>';
    box.innerHTML = html;
  }

  /* ---- 入力欄の初期化 ---- */
  function initSearch() {
    var form = document.getElementById('home-search-form');
    var input = document.getElementById('home-search-input');
    var box = document.getElementById('home-search-results');
    if (!form || !input || !box) return;

    function update() {
      state.query = input.value;
      render();
    }

    input.addEventListener('input', function () { state.showAll = false; update(); });
    // Chrome は Enter で 'search' → 'submit' の順に発火することがあるため、
    // ここで showAll を戻さない（クリアされたときだけ候補表示に戻す）
    input.addEventListener('search', function () {
      if (!String(input.value || '').trim()) state.showAll = false;
      update();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      state.showAll = true;
      update();
      if (String(input.value || '').trim() && box.scrollIntoView) {
        box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && input.value) {
        input.value = '';
        state.showAll = false;
        update();
      }
    });
    box.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== box) {
        if (t.getAttribute && t.getAttribute('data-hs-more') === '1') {
          e.preventDefault();
          state.showAll = true;
          render();
          return;
        }
        if (t.getAttribute && t.getAttribute('data-hs-close') === '1') {
          e.preventDefault();
          input.value = '';
          state.showAll = false;
          update();
          if (input.focus) input.focus();
          return;
        }
        t = t.parentNode;
      }
    });

    load();
  }

  // テスト用にも関数を公開（ページ動作には影響しません）
  window.SiteHomeSearch = {
    init: initSearch,
    search: function (q) { return INDEX ? search(q) : []; },
    count: function () { return INDEX ? INDEX.length : 0; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSearch);
  else initSearch();
})();
