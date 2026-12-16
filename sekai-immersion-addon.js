/* ============================================================================
   INKDAY × PROJECT SEKAI: FULL IMMERSION OVERHAUL v1.0 (sekai-immersion-addon.js)
   File riêng cắm ngay dưới sekai-theme-addon.js trong index.html.
   Một khi bật ✦ SEKAI -> ĐỒNG BỘ 100% TỪ ĐẦU ĐẾN CHÂN THEO PROJECT SEKAI:
     1. Linh vật chính (.mascot-card) lột xác thành 6 nhân vật Colorful Stage!
        (Miku Stage, Empty Miku 25:00, Emu Wonderland, Rin, Ichika, Kohane)
        theo đúng nét vẽ: Chibi anime illustration + flat cartoon + cel shading
        + soft hand-drawn colored lineart (#3D2F52) + die-cut white sticker!
     2. Tủ Đồ SEKAI (👗 Tủ SEKAI): Mix & Match Trang phục, Phụ kiện đầu, Đồ cầm
        tay (Micro, Lightstick, Uji Matcha, Guitar, Pha lê) & Hào quang sân khấu;
        tự thay nút "Tủ đồ" dưới thanh đáy khi đang bật SEKAI (kèm nút về Tủ gốc).
     3. Con trỏ chuột & Hiệu ứng tương tác chuẩn Project SEKAI:
        - Con trỏ Prism Star (CSS SVG) + dải ruy-băng ánh sáng & sao 4 cánh bám
          theo chuột 60fps + vòng sóng "Tap Note" nổ sao khi click/chạm mọi nơi.
        - Nút bấm vệt bóng lướt chéo (glossy sheen) + chuyển cảnh "Untitled"
          vỡ mảnh tam giác pha lê mỗi lần bước vào SEKAI / đổi thế giới.
     4. Gọn gàng tuyệt đối: Trên thanh Theme chỉ giữ đúng 5 Thế giới SEKAI; toàn
        bộ icon công cụ SEKAI (👗 Tủ SEKAI, 🏷️ Stamp Lịch, 💎 Gacha 4★, 🌟 10 Icons)
        được gom thẳng vào khay ✨ Tiện ích (#tidyItems) và tự ẩn khi về InkDay gốc.
     5. Nâng cấp cơ chế game thật:
        - Gacha Lật Kèo Fake-out (3★ vàng bất ngờ nứt vỡ thành 4★ Cầu Vồng!) +
          Mảnh Ước Nguyện (Wish Pieces) đổi đồ không sợ trùng.
        - Kho Stamp Chibi PJSK đóng trực tiếp lên từng ô ngày (.cal-cell) trên Lịch!
        - Area Conversation đối đáp 2 nhân vật + Thanh Kizuna Rank (Độ thân thiết)
          + SUPER FEVER (x2 xu việc kế tiếp) + Easter Egg đêm 25:00 Nightcord.
        - Vá triệt để lỗi rò font Pixel 100% trong toàn bộ modal SEKAI.
   Chuẩn ES2017 sạch 100% cho Safari iOS & PC, chống nạp trùng, 0 phá dữ liệu cũ.
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_SEKAI_IMMERSION_V1__) return;
  if (!document.querySelector('.app-shell')) return;
  window.__INKDAY_SEKAI_IMMERSION_V1__ = true;

  var STORE_KEY = 'inkday_sekai_immersion_v1';

  /* --------------------------------------------------------------------------
     1. DANH MỤC NHÂN VẬT, TỦ ĐỒ SEKAI & STAMP LỊCH
     -------------------------------------------------------------------------- */
  var CHARACTERS = [
    {
      id: 'miku-stage', name: 'Hatsune Miku', unit: 'VIRTUAL SINGER', unitCol: '#38D0C8',
      hairTop: '#8FF0E6', hairMid: '#58D6CD', hairTip: '#FF8FC4', hairShade: '#35AAA3',
      hl: '#ECFFFD', eyeTop: '#2E436E', eyeMid: '#3FD0C6', eyeBot: '#C8FFF8',
      skin: '#FFF3EA', style: 'twintail', defaultOutfit: 'idol-stage', defaultHead: 'miku-ribbon', defaultProp: 'mic'
    },
    {
      id: 'miku-empty', name: 'Empty Miku', unit: '25-ji, Nightcord de.', unitCol: '#8B7AE0',
      hairTop: '#F8F7FF', hairMid: '#DDE4F7', hairTip: '#C4B5FD', hairShade: '#ABB5DA',
      hl: '#FFFFFF', eyeTop: '#4A5585', eyeMid: '#7DD3FC', eyeBot: '#E8F6FF',
      skin: '#FFF5F2', style: 'longtwin', defaultOutfit: 'empty-white', defaultHead: 'none', defaultProp: 'prism'
    },
    {
      id: 'emu-wonder', name: 'Emu Otori', unit: 'Wonderlands×Showtime', unitCol: '#FF6EA6',
      hairTop: '#FFC2DC', hairMid: '#FF8DBE', hairTip: '#FFE08A', hairShade: '#E0679D',
      hl: '#FFF2F8', eyeTop: '#6A345C', eyeMid: '#FF6CA6', eyeBot: '#FFD9EC',
      skin: '#FFF2E8', style: 'bob', defaultOutfit: 'wonder-show', defaultHead: 'star-crown', defaultProp: 'lightstick'
    },
    {
      id: 'rin-stage', name: 'Kagamine Rin', unit: 'VIRTUAL SINGER', unitCol: '#F5B82E',
      hairTop: '#FFF099', hairMid: '#FFD95A', hairTip: '#FFA97A', hairShade: '#E2AC33',
      hl: '#FFFDE8', eyeTop: '#2B5387', eyeMid: '#55B4F5', eyeBot: '#D8F3FF',
      skin: '#FFF3EA', style: 'rinbob', defaultOutfit: 'idol-stage', defaultHead: 'big-bow', defaultProp: 'lightstick'
    },
    {
      id: 'ichika-school', name: 'Ichika Hoshino', unit: 'Leo/need', unitCol: '#4B6EE8',
      hairTop: '#5664A8', hairMid: '#3B457C', hairTip: '#7DD3FC', hairShade: '#28305E',
      hl: '#D4E6FF', eyeTop: '#283B6E', eyeMid: '#4FA8F5', eyeBot: '#D8F2FF',
      skin: '#FFF3EB', style: 'longstraight', defaultOutfit: 'school-sailor', defaultHead: 'sakura-clip', defaultProp: 'guitar'
    },
    {
      id: 'kohane-street', name: 'Kohane Azusawa', unit: 'Vivid BAD SQUAD', unitCol: '#FF6B9D',
      hairTop: '#FDE89D', hairMid: '#F2C572', hairTip: '#FBA674', hairShade: '#D49E48',
      hl: '#FFF9DF', eyeTop: '#6E3C24', eyeMid: '#E68443', eyeBot: '#FFE5B4',
      skin: '#FFF3EA', style: 'sidepony', defaultOutfit: 'street-hoodie', defaultHead: 'neon-headphones', defaultProp: 'matcha'
    }
  ];

  var WARDROBE = {
    outfits: [
      { id: 'idol-stage',    name: 'Váy Idol Stage',    cost: 0,  body: '#485478', shade: '#343D5C', acc: '#FF78B4', acc2: '#FFE066' },
      { id: 'empty-white',   name: 'Váy Trắng 25:00',   cost: 0,  body: '#FFFFFF', shade: '#DCE4FA', acc: '#93C5FD', acc2: '#C4B5FD' },
      { id: 'wonder-show',   name: 'Váy Showtime',      cost: 25, body: '#FFF1A6', shade: '#FAD46B', acc: '#FF6EA6', acc2: '#6EE7B7' },
      { id: 'school-sailor', name: 'Đồng Phục School',  cost: 25, body: '#3B4A78', shade: '#2A355A', acc: '#F472B6', acc2: '#FFFFFF' },
      { id: 'street-hoodie', name: 'Hoodie Vivid Neon', cost: 35, body: '#38BDF8', shade: '#1E8DC4', acc: '#F472B6', acc2: '#FEF08A' },
      { id: 'sakura-gown',   name: 'Váy Sakura 5th',    cost: 45, body: '#FFD6EA', shade: '#F7A8D0', acc: '#7DD3FC', acc2: '#FFF08A' }
    ],
    heads: [
      { id: 'none',            name: 'Không phụ kiện', cost: 0 },
      { id: 'miku-ribbon',     name: 'Nơ Đôi Hồng',    cost: 0 },
      { id: 'big-bow',         name: 'Nơ Trắng Cỡ Lớn', cost: 0 },
      { id: 'star-crown',      name: 'Vương Miện Sao', cost: 20 },
      { id: 'sakura-clip',     name: 'Kẹp Hoa Sakura', cost: 15 },
      { id: 'neon-headphones', name: 'Tai Nghe Neon',  cost: 30 },
      { id: 'bunny-band',      name: 'Băng Đô Tai Thỏ', cost: 25 }
    ],
    props: [
      { id: 'none',       name: 'Tay không',      cost: 0 },
      { id: 'mic',        name: 'Micro Sân Khấu', cost: 0 },
      { id: 'lightstick', name: 'Lightstick 4★',  cost: 0 },
      { id: 'prism',      name: 'Pha Lê SEKAI',   cost: 15 },
      { id: 'matcha',     name: 'Ly Uji Matcha',  cost: 20 },
      { id: 'guitar',     name: 'Guitar Mini',    cost: 30 }
    ],
    auras: [
      { id: 'stars',   name: 'Sao 4 Cánh',    cost: 0 },
      { id: 'prisms',  name: 'Mảnh Pha Lê',   cost: 0 },
      { id: 'notes',   name: 'Nốt Nhạc Bay',  cost: 20 },
      { id: 'sakura',  name: 'Cánh Hoa Hồng', cost: 25 }
    ]
  };

  var STAMPS = [
    { id: 'wonderhoy', label: 'Wonderhoy!',  sub: 'Bùng nổ!',  bg: '#FFE4F1', ring: '#FF6EA6', charId: 'emu-wonder',    expr: 'happy', rarity: 3 },
    { id: 'perfect',   label: 'Full Combo!', sub: 'Đỉnh nóc!', bg: '#DCFCE7', ring: '#10B981', charId: 'miku-stage',    expr: 'wink',  rarity: 3 },
    { id: 'save-me',   label: 'Cứu tui...',  sub: 'Deadline!', bg: '#EEF2FF', ring: '#818CF8', charId: 'miku-empty',    expr: 'sweat', rarity: 3 },
    { id: 'matcha',    label: 'Uống Matcha', sub: 'Chill xíu', bg: '#ECFCCB', ring: '#65A30D', charId: 'kohane-street', expr: 'smile', rarity: 4 },
    { id: 'sleep25',   label: 'Ngủ đi 25:00',sub: 'Khuya rồi', bg: '#E0E7FF', ring: '#6366F1', charId: 'miku-empty',    expr: 'calm',  rarity: 4 },
    { id: 'encore',    label: 'ENCORE ♪',    sub: 'Cháy lên!', bg: '#FEF9C3', ring: '#F59E0B', charId: 'rin-stage',     expr: 'star',  rarity: 4 },
    { id: 'study',     label: 'Cày bài thôi',sub: 'Cố lên!',   bg: '#E0F2FE', ring: '#0EA5E9', charId: 'ichika-school', expr: 'smile', rarity: 3 },
    { id: 'clear',     label: 'ALL CLEAR★',  sub: 'Xong hết!', bg: '#FCE7F3', ring: '#EC2B7A', charId: 'miku-stage',    expr: 'happy', rarity: 4 }
  ];

  function defaultState() {
    return {
      activeChar: 'miku-stage',
      outfit: 'idol-stage',
      head: 'miku-ribbon',
      prop: 'mic',
      aura: 'stars',
      customMascotPng: null,
      ownedItems: ['idol-stage', 'empty-white', 'none', 'miku-ribbon', 'big-bow', 'mic', 'lightstick', 'stars', 'prisms'],
      ownedStamps: ['wonderhoy', 'perfect', 'save-me', 'study'],
      calendarStamps: {},   // { 'YYYY-MM-DD': 'stampId' }
      wishPieces: 15,
      kizunaXp: 12,
      superFeverCharges: 0,
      lastFakeoutPullDay: '',
      nightcordAckDay: ''
    };
  }

  function loadData() {
    var def = defaultState();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return def;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return def;
      Object.keys(def).forEach(function (k) {
        if (typeof p[k] !== 'undefined' && p[k] !== null) def[k] = p[k];
      });
      if (!Array.isArray(def.ownedItems)) def.ownedItems = defaultState().ownedItems;
      if (!Array.isArray(def.ownedStamps)) def.ownedStamps = defaultState().ownedStamps;
      if (!def.calendarStamps || typeof def.calendarStamps !== 'object') def.calendarStamps = {};
    } catch (_) {}
    return def;
  }

  var im = loadData();

  function saveData() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(im));
      return true;
    } catch (_) {
      safeToast('⚠️ Bộ nhớ trình duyệt đầy, hãy dùng ảnh nhẹ hơn nha!');
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     2. HÀM TIỆN ÍCH & ĐỒNG BỘ AN TOÀN VỚI INKDAY + SEKAI v2.0
     -------------------------------------------------------------------------- */
  function isSekaiOn() {
    return document.documentElement.classList.contains('sekai-active');
  }

  function getWorldId() {
    return document.documentElement.getAttribute('data-sekai-world') || 'stage';
  }

  function escHtml(s) {
    return String(s === null || typeof s === 'undefined' ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function todayYmd() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function getSelectedDateSafe() {
    try {
      if (typeof selectedDate !== 'undefined' && selectedDate) return selectedDate;
      if (window.selectedDate) return window.selectedDate;
    } catch (_) {}
    return todayYmd();
  }

  function getHostState() {
    try {
      if (typeof state !== 'undefined' && state && typeof state === 'object') return state;
      if (window.state && typeof window.state === 'object') return window.state;
    } catch (_) {}
    return { tasks: [], coins: 0, maxStreak: 0, soundOn: true };
  }

  function saveHost() {
    try {
      if (typeof saveState === 'function') saveState();
      else if (typeof window.saveState === 'function') window.saveState();
    } catch (_) {}
  }

  function renderHost() {
    try {
      if (typeof renderAll === 'function') renderAll();
      else if (typeof window.renderAll === 'function') window.renderAll();
    } catch (_) {}
  }

  function safeToast(msg) {
    try {
      if (typeof window.showToast === 'function') window.showToast(msg);
      else if (typeof showToast === 'function') showToast(msg);
    } catch (_) {}
  }

  function getCharObj(id) {
    return CHARACTERS.find(function (c) { return c.id === id; }) || CHARACTERS[0];
  }

  function getKizunaRank() {
    var lv = Math.floor(im.kizunaXp / 20) + 1;
    var prog = Math.round(((im.kizunaXp % 20) / 20) * 100);
    return { lv: lv, prog: prog };
  }

  /* --------------------------------------------------------------------------
     3. WEB AUDIO SYNTH (CHUYỂN CẢNH UNTITLED, FAKE-OUT 4★, CLICK NOTE)
     -------------------------------------------------------------------------- */
  var audioCtx = null;

  function playImSfx(kind) {
    try {
      var st = getHostState();
      if (st && st.soundOn === false) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var now = audioCtx.currentTime;

      var tone = function (f, dly, dur, tp, vol) {
        var o = audioCtx.createOscillator();
        var g = audioCtx.createGain();
        o.type = tp || 'triangle';
        o.frequency.setValueAtTime(f, now + dly);
        g.gain.setValueAtTime(0.0001, now + dly);
        g.gain.linearRampToValueAtTime(vol || 0.04, now + dly + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dly + (dur || 0.22));
        o.connect(g); g.connect(audioCtx.destination);
        o.start(now + dly); o.stop(now + dly + (dur || 0.22) + 0.02);
      };

      if (kind === 'untitled') {
        [523.25, 659.25, 783.99, 987.77, 1318.5, 1567.98].forEach(function (f, i) {
          tone(f, i * 0.045, 0.42, 'sine', 0.036);
        });
      } else if (kind === 'tapnote') {
        tone(1046.5, 0, 0.06, 'sine', 0.02);
      } else if (kind === 'stamp') {
        tone(659.25, 0, 0.09, 'triangle', 0.042);
        tone(987.77, 0.05, 0.14, 'sine', 0.04);
      } else if (kind === 'fakeout') {
        tone(440, 0, 0.25, 'sine', 0.035);
        tone(554.37, 0.14, 0.25, 'sine', 0.035);
        tone(659.25, 0.28, 0.3, 'triangle', 0.04);
        // Crack -> Rainbow burst!
        [783.99, 987.77, 1174.66, 1318.5, 1567.98, 2093].forEach(function (f, i) {
          tone(f, 0.95 + i * 0.05, 0.45, 'triangle', 0.048);
        });
      } else if (kind === 'fever') {
        [587.33, 739.99, 880, 1174.66].forEach(function (f, i) {
          tone(f, i * 0.06, 0.3, 'triangle', 0.045);
        });
      }
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
     4. RENDER CHIBI ANIME ILLUSTRATION FULL-BODY + MIX & MATCH TỦ ĐỒ SEKAI
        (Flat Cartoon + Cel Shading + Soft Colored Lineart + Die-cut White Sticker)
     -------------------------------------------------------------------------- */
  function buildSekaiFullChibiSvg(charObj, outfitId, headId, propId, auraId, expr, uidPrefix) {
    var ch = charObj || CHARACTERS[0];
    var out = WARDROBE.outfits.find(function (x) { return x.id === outfitId; }) || WARDROBE.outfits[0];
    var uid = (uidPrefix || 'ms') + '_' + ch.id.replace(/[^a-z0-9]/gi, '');
    var ink = '#3D2F52';

    // 1. Aura phía sau
    var auraSvg = '';
    if (auraId === 'stars') {
      auraSvg =
        '<g opacity="0.88">' +
          '<path d="M18 32 L21 24 L24 32 L32 35 L24 38 L21 46 L18 38 L10 35 Z" fill="#FFF08A"/>' +
          '<path d="M132 26 L134.5 19 L137 26 L144 28.5 L137 31 L134.5 38 L132 31 L125 28.5 Z" fill="#8FF0E6"/>' +
          '<path d="M130 112 L132 106 L134 112 L140 114 L134 116 L132 122 L130 116 L124 114 Z" fill="#FF9CC8"/>' +
        '</g>';
    } else if (auraId === 'prisms') {
      auraSvg =
        '<g opacity="0.72">' +
          '<polygon points="22,22 33,40 11,40" fill="#7DD3FC" stroke="#FFFFFF" stroke-width="1.6"/>' +
          '<polygon points="134,34 146,52 122,52" fill="#F9A8D4" stroke="#FFFFFF" stroke-width="1.6"/>' +
          '<polygon points="24,112 34,126 14,126" fill="#C4B5FD" stroke="#FFFFFF" stroke-width="1.6"/>' +
        '</g>';
    } else if (auraId === 'notes') {
      auraSvg =
        '<g fill="#FF78B4" font-family="sans-serif" font-weight="900" font-size="16" opacity="0.88">' +
          '<text x="14" y="40">♪</text><text x="128" y="34" fill="#38BDF8">♫</text><text x="130" y="114" fill="#F59E0B">♪</text>' +
        '</g>';
    } else if (auraId === 'sakura') {
      auraSvg =
        '<g fill="#FFB8DC" stroke="#FFFFFF" stroke-width="1.3" opacity="0.9">' +
          '<ellipse cx="22" cy="36" rx="7" ry="4.2" transform="rotate(-25 22 36)"/>' +
          '<ellipse cx="134" cy="40" rx="7" ry="4.2" transform="rotate(30 134 40)"/>' +
          '<ellipse cx="26" cy="112" rx="6" ry="3.8" transform="rotate(20 26 112)"/>' +
        '</g>';
    }

    // 2. Tóc sau theo đúng kiểu nhân vật
    var backSil = '', backDraw = '';
    if (ch.style === 'twintail') {
      backSil =
        '<path d="M45 40 C16 44, 10 86, 23 118 C33 112, 40 94, 45 74 Z"/>' +
        '<path d="M111 40 C140 44, 146 86, 133 118 C123 112, 116 94, 111 74 Z"/>';
      backDraw =
        '<path d="M46 41 C17 45, 11 86, 24 117 C34 111, 41 93, 46 73 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M29 63 C22 80, 22 98, 26 111 C33 104, 38 90, 42 74 Z" fill="' + ch.hairShade + '" opacity="0.34"/>' +
        '<path d="M110 41 C139 45, 145 86, 132 117 C122 111, 115 93, 110 73 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M127 63 C134 80, 134 98, 130 111 C123 104, 118 90, 114 74 Z" fill="' + ch.hairShade + '" opacity="0.34"/>';
    } else if (ch.style === 'longtwin') {
      backSil =
        '<path d="M46 42 C24 52, 18 96, 30 126 C40 116, 46 98, 50 74 Z"/>' +
        '<path d="M110 42 C132 52, 138 96, 126 126 C116 116, 110 98, 106 74 Z"/>';
      backDraw =
        '<path d="M46 43 C25 53, 19 96, 31 124 C40 115, 46 97, 50 74 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M110 43 C131 53, 137 96, 125 124 C116 115, 110 97, 106 74 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>';
    } else if (ch.style === 'longstraight') {
      backSil = '<path d="M42 46 C34 84, 34 114, 44 128 L112 128 C122 114, 122 84, 114 46 Z"/>';
      backDraw =
        '<path d="M43 46 C35 84, 35 113, 45 127 L111 127 C121 113, 121 84, 113 46 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M46 96 L110 96 L111 127 L45 127 Z" fill="' + ch.hairShade + '" opacity="0.28"/>';
    } else if (ch.style === 'sidepony') {
      backSil =
        '<path d="M108 42 C134 48, 140 84, 127 110 C118 103, 112 90, 108 72 Z"/>' +
        '<path d="M44 54 C36 74, 40 94, 52 98 L104 98 Z"/>';
      backDraw =
        '<path d="M108 43 C133 49, 139 84, 126 109 C117 102, 111 89, 108 72 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M45 54 C37 74, 41 93, 52 97 L104 97 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1"/>';
    } else {
      backSil = '<path d="M40 54 C32 76, 36 96, 50 100 L106 100 C120 96, 124 76, 116 54 Z"/>';
      backDraw = '<path d="M41 54 C33 76, 37 95, 50 99 L106 99 C119 95, 123 76, 115 54 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>';
    }

    // 3. Phụ kiện đầu
    var headAcc = '';
    if (headId === 'miku-ribbon') {
      headAcc =
        '<path d="M36 37 L49 41 L43 52 L33 45 Z" fill="#FF78B4" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M120 37 L107 41 L113 52 L123 45 Z" fill="#FF78B4" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>';
    } else if (headId === 'big-bow') {
      headAcc =
        '<path d="M78 24 L56 12 L52 30 Z M78 24 L100 12 L104 30 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<circle cx="78" cy="24" r="5" fill="#FFE066" stroke="' + ink + '" stroke-width="1.8"/>';
    } else if (headId === 'star-crown') {
      headAcc =
        '<path d="M62 24 L66 11 L74 19 L78 8 L82 19 L90 11 L94 24 Z" fill="#FFE066" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<circle cx="78" cy="19" r="2.2" fill="#FF78B4"/>';
    } else if (headId === 'sakura-clip') {
      headAcc =
        '<g transform="translate(99,36)">' +
          '<circle cx="0" cy="-4" r="4.2" fill="#FFB8DC" stroke="' + ink + '" stroke-width="1.3"/>' +
          '<circle cx="4" cy="1" r="4.2" fill="#FFB8DC" stroke="' + ink + '" stroke-width="1.3"/>' +
          '<circle cx="-4" cy="1" r="4.2" fill="#FFB8DC" stroke="' + ink + '" stroke-width="1.3"/>' +
          '<circle cx="0" cy="0" r="2.4" fill="#FFF08A"/>' +
        '</g>';
    } else if (headId === 'neon-headphones') {
      headAcc =
        '<path d="M40 58 C40 16, 116 16, 116 58" stroke="#38BDF8" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
        '<rect x="34" y="54" width="10" height="20" rx="5" fill="#FF75B5" stroke="' + ink + '" stroke-width="1.8"/>' +
        '<rect x="112" y="54" width="10" height="20" rx="5" fill="#FF75B5" stroke="' + ink + '" stroke-width="1.8"/>';
    } else if (headId === 'bunny-band') {
      headAcc =
        '<ellipse cx="64" cy="12" rx="6.5" ry="15" transform="rotate(-12 64 12)" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.9"/>' +
        '<ellipse cx="64" cy="13" rx="3" ry="9" transform="rotate(-12 64 13)" fill="#FFB8DC"/>' +
        '<ellipse cx="92" cy="12" rx="6.5" ry="15" transform="rotate(12 92 12)" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.9"/>' +
        '<ellipse cx="92" cy="13" rx="3" ry="9" transform="rotate(12 92 13)" fill="#FFB8DC"/>';
    }

    // 4. Biểu cảm khuôn mặt
    var faceEyes = '';
    var mouth = '<path d="M74 78.5 Q76 81.2 78 79 Q80 81.2 82 78.5" stroke="#6E495C" stroke-width="1.9" stroke-linecap="round"/>';
    if (expr === 'happy') {
      faceEyes =
        '<path d="M56 67 C60 60, 68 60, 71 67" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M85 67 C88 60, 96 60, 100 67" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>';
      mouth = '<path d="M73 77 Q78 84 83 77 Z" fill="#FF8FA3" stroke="#6E495C" stroke-width="1.7" stroke-linejoin="round"/>';
    } else if (expr === 'wink') {
      faceEyes =
        '<path d="M55 62 C59 56.5, 67 56.5, 70.5 62" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<ellipse cx="63" cy="67.5" rx="6.5" ry="7.8" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="63" cy="66.2" rx="3.4" ry="4.4" fill="' + ch.eyeTop + '"/>' +
        '<path d="M58.5 72 C61 75, 65 75, 67.5 72" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.88"/>' +
        '<circle cx="60" cy="63.4" r="2.7" fill="#FFFFFF"/>' +
        '<circle cx="66" cy="70.6" r="1.2" fill="#FFFFFF"/>' +
        '<path d="M85 67.5 C88.5 61, 96.5 61, 100 67.5" stroke="' + ink + '" stroke-width="3.1" stroke-linecap="round"/>';
    } else {
      faceEyes =
        '<path d="M55 62 C59 56.5, 67 56.5, 70.5 62" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<ellipse cx="63" cy="67.5" rx="6.4" ry="7.6" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="63" cy="66.2" rx="3.4" ry="4.3" fill="' + ch.eyeTop + '"/>' +
        '<path d="M58.5 72 C61 74.8, 65 74.8, 67.5 72" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" opacity="0.85"/>' +
        '<circle cx="60" cy="63.4" r="2.6" fill="#FFFFFF"/>' +
        '<circle cx="66" cy="70.5" r="1.2" fill="#FFFFFF"/>' +
        '<path d="M85.5 62 C89.5 56.5, 97.5 56.5, 101 62" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<ellipse cx="93" cy="67.5" rx="6.4" ry="7.6" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="93" cy="66.2" rx="3.4" ry="4.3" fill="' + ch.eyeTop + '"/>' +
        '<path d="M88.5 72 C91 74.8, 95 74.8, 97.5 72" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" opacity="0.85"/>' +
        '<circle cx="90" cy="63.4" r="2.6" fill="#FFFFFF"/>' +
        '<circle cx="96" cy="70.5" r="1.2" fill="#FFFFFF"/>';
    }

    // 5. Đồ cầm tay
    var propSvg = '';
    if (propId === 'mic') {
      propSvg =
        '<g transform="translate(106,96) rotate(22)">' +
          '<rect x="-2.5" y="0" width="5" height="17" rx="2.5" fill="#475569" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<circle cx="0" cy="-2" r="6.5" fill="#FF75B5" stroke="' + ink + '" stroke-width="1.7"/>' +
          '<path d="M-5 -2 L5 -2" stroke="#FFFFFF" stroke-width="1.5"/>' +
        '</g>';
    } else if (propId === 'lightstick') {
      propSvg =
        '<g transform="translate(108,88) rotate(18)">' +
          '<rect x="-3" y="14" width="6" height="14" rx="2" fill="#E2E8F0" stroke="' + ink + '" stroke-width="1.5"/>' +
          '<rect x="-5" y="-12" width="10" height="27" rx="5" fill="#5EEAD4" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<circle cx="0" cy="-4" r="2.5" fill="#FFFFFF"/>' +
        '</g>';
    } else if (propId === 'prism') {
      propSvg =
        '<g transform="translate(110,96)">' +
          '<polygon points="0,-12 11,8 -11,8" fill="#7DD3FC" stroke="' + ink + '" stroke-width="1.7" stroke-linejoin="round"/>' +
          '<polygon points="0,-12 4,8 -4,8" fill="#FFFFFF" opacity="0.55"/>' +
        '</g>';
    } else if (propId === 'matcha') {
      propSvg =
        '<g transform="translate(108,96)">' +
          '<path d="M-7 -6 L7 -6 L5 12 L-5 12 Z" fill="#86EFAC" stroke="' + ink + '" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<rect x="-8" y="-9" width="16" height="4" rx="2" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.4"/>' +
          '<line x1="2" y1="-16" x2="0" y2="-8" stroke="#15803D" stroke-width="2.2" stroke-linecap="round"/>' +
        '</g>';
    } else if (propId === 'guitar') {
      propSvg =
        '<g transform="translate(102,102) rotate(-25)">' +
          '<rect x="-2" y="-26" width="4" height="22" fill="#78350F" stroke="' + ink + '" stroke-width="1.4"/>' +
          '<ellipse cx="0" cy="4" rx="11" ry="13" fill="#60A5FA" stroke="' + ink + '" stroke-width="1.7"/>' +
          '<circle cx="0" cy="2" r="3.5" fill="#FFFFFF"/>' +
        '</g>';
    }

    return (
      '<svg viewBox="0 0 156 156" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="' + uid + 'H" x1="26" y1="18" x2="130" y2="126" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="' + ch.hairTop + '"/>' +
            '<stop offset="65%" stop-color="' + ch.hairMid + '"/>' +
            '<stop offset="100%" stop-color="' + ch.hairTip + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + uid + 'E" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + ch.eyeTop + '"/>' +
            '<stop offset="55%" stop-color="' + ch.eyeMid + '"/>' +
            '<stop offset="100%" stop-color="' + ch.eyeBot + '"/>' +
          '</linearGradient>' +
        '</defs>' +

        auraSvg +

        // VIỀN TRẮNG DIE-CUT STICKER
        '<g stroke="#FFFFFF" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">' +
          backSil +
          '<path d="M46 58 C45 27, 111 27, 110 58 C110 80, 96 92, 78 92 C60 92, 46 80, 46 58 Z"/>' +
          '<path d="M56 90 L100 90 L108 124 L48 124 Z"/>' +
          '<rect x="59" y="122" width="11" height="20" rx="5"/>' +
          '<rect x="86" y="122" width="11" height="20" rx="5"/>' +
        '</g>' +

        backDraw +

        // Chân & giày
        '<rect x="59" y="122" width="11" height="20" rx="5" fill="#FFFFFF" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M59 134 L70 134 L70 138 C70 142, 59 142, 59 138 Z" fill="' + out.acc + '" stroke="' + ink + '" stroke-width="1.8"/>' +
        '<rect x="86" y="122" width="11" height="20" rx="5" fill="#FFFFFF" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M86 134 L97 134 L97 138 C97 142, 86 142, 86 138 Z" fill="' + out.acc + '" stroke="' + ink + '" stroke-width="1.8"/>' +

        // Trang phục Cel-Shading
        '<path d="M56 90 L100 90 L108 124 L48 124 Z" fill="' + out.body + '" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M50 113 L106 113 L108 124 L48 124 Z" fill="' + out.shade + '"/>' +
        '<path d="M62 90 L78 106 L94 90 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M78 102 L70 97 L70 107 Z M78 102 L86 97 L86 107 Z" fill="' + out.acc + '" stroke="' + ink + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<circle cx="78" cy="102.5" r="2.9" fill="' + out.acc2 + '" stroke="' + ink + '" stroke-width="1.4"/>' +

        // Tay chibi vẫy nhẹ
        '<path d="M56 95 C46 100, 44 110, 50 114 C54 115, 58 110, 57 104" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.9" stroke-linecap="round"/>' +
        '<path d="M100 95 C109 98, 112 108, 106 113 C102 114, 99 109, 100 103" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.9" stroke-linecap="round"/>' +

        // Khuôn mặt chibi anime
        '<path d="M47 60 C47 34, 109 34, 109 60 C109 80, 96 92, 78 92 C60 92, 47 80, 47 60 Z" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="2.1"/>' +
        '<path d="M49 56 C59 64, 97 64, 107 56 C103 46, 53 46, 49 56 Z" fill="#F2C4BB" opacity="0.4"/>' +
        faceEyes +
        '<ellipse cx="55" cy="76" rx="5.6" ry="3.2" fill="#FFA4C8" opacity="0.62"/>' +
        '<ellipse cx="101" cy="76" rx="5.6" ry="3.2" fill="#FFA4C8" opacity="0.62"/>' +
        mouth +

        // Tóc mái nhiều lớp + highlight cel-shading
        '<path d="M44 61 C42 29, 62 20, 78 21 C94 20, 114 29, 112 61 C109 70, 106 78, 104 82 C105 69, 104 59, 100 50 C97 58, 92 63, 88 66 C89 58, 86 50, 81 45 C79 56, 75 62, 70 66 C71 57, 68 50, 63 46 C61 55, 57 60, 53 63 C52 58, 52 54, 51 50 C49 61, 50 71, 52 82 C49 76, 45 69, 44 61 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M55 39 Q64 34 72 38 Q78 34 86 38 Q94 34 101 39" stroke="' + ch.hl + '" stroke-width="3.2" stroke-linecap="round" opacity="0.86"/>' +

        headAcc +
        propSvg +
      '</svg>'
    );
  }

  function buildStampMiniSvg(stObj) {
    var ch = getCharObj(stObj.charId);
    var ink = '#3D2F52';
    var eyes = stObj.expr === 'happy'
      ? '<path d="M26 52 C30 46, 36 46, 40 52 M60 52 C64 46, 70 46, 74 52" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>'
      : (stObj.expr === 'sweat'
        ? '<circle cx="34" cy="52" r="4.5" fill="' + ink + '"/><circle cx="66" cy="52" r="4.5" fill="' + ink + '"/><path d="M80 34 C84 41, 84 46, 80 46 C76 46, 76 41, 80 34 Z" fill="#38BDF8"/>'
        : '<circle cx="34" cy="52" r="5.5" fill="' + ink + '"/><circle cx="66" cy="52" r="5.5" fill="' + ink + '"/><circle cx="32" cy="50" r="2" fill="#FFFFFF"/><circle cx="64" cy="50" r="2" fill="#FFFFFF"/>');

    return (
      '<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none">' +
        '<circle cx="50" cy="50" r="46" fill="' + stObj.bg + '" stroke="' + stObj.ring + '" stroke-width="5"/>' +
        '<circle cx="50" cy="56" r="30" fill="#FFF3EA" stroke="' + ink + '" stroke-width="2.5"/>' +
        '<path d="M20 56 C19 26, 40 19, 50 20 C60 19, 81 26, 80 56 C74 44, 64 49, 56 42 C50 50, 40 43, 32 49 C26 45, 22 50, 20 56 Z" fill="' + ch.hairMid + '" stroke="' + ink + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        eyes +
        '<ellipse cx="26" cy="60" rx="4.5" ry="2.5" fill="#FFA4C8" opacity="0.7"/>' +
        '<ellipse cx="74" cy="60" rx="4.5" ry="2.5" fill="#FFA4C8" opacity="0.7"/>' +
        '<path d="M46 64 Q50 68 54 64" stroke="#6E495C" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  /* --------------------------------------------------------------------------
     5. CSS TOÀN DIỆN: CON TRỎ PROJECT SEKAI, NÚT BÓNG LƯỚT, LINH VẬT, TIỆN ÍCH
        & VÁ TRIỆT ĐỂ FONT PIXEL 100% TRONG MỌI MODAL SEKAI
     -------------------------------------------------------------------------- */
  var CURSOR_DEFAULT =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'>" +
    "<polygon points='4,3 23,12 14,15 11,24' fill='%2356CCF2' stroke='%23FFFFFF' stroke-width='2.4' stroke-linejoin='round'/>" +
    "<polygon points='4,3 23,12 14,15 11,24' fill='none' stroke='%233D2F52' stroke-width='1.1' stroke-linejoin='round'/>" +
    "<path d='M21 18 L22.2 15 L23.4 18 L26.4 19.2 L23.4 20.4 L22.2 23.4 L21 20.4 L18 19.2 Z' fill='%23FF75B5'/>" +
    "</svg>\") 4 3, auto";

  var CURSOR_POINTER =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' viewBox='0 0 30 30'>" +
    "<path d='M13 2 L16.2 9.8 L24 13 L16.2 16.2 L13 24 L9.8 16.2 L2 13 L9.8 9.8 Z' fill='%23FF75B5' stroke='%23FFFFFF' stroke-width='2.4' stroke-linejoin='round'/>" +
    "<circle cx='13' cy='13' r='3' fill='%23FFF08A'/>" +
    "</svg>\") 13 13, pointer";

  function injectStyles() {
    if (document.getElementById('inkdaySekaiImmersionCss')) return;
    var st = document.createElement('style');
    st.id = 'inkdaySekaiImmersionCss';
    st.textContent = `
      /* === 1. CON TRỎ CHUỘT PROJECT SEKAI ĐỒNG BỘ TOÀN TRANG === */
      html.sekai-active,
      html.sekai-active body {
        cursor: ` + CURSOR_DEFAULT + ` !important;
      }
      html.sekai-active a,
      html.sekai-active button,
      html.sekai-active [role="button"],
      html.sekai-active .cal-cell,
      html.sekai-active .sk-title-pill,
      html.sekai-active .sekai-corner-chibi,
      html.sekai-active .sk-icon-cell,
      html.sekai-active .im-click {
        cursor: ` + CURSOR_POINTER + ` !important;
      }

      /* Canvas dải sáng đuôi chuột & vòng sóng Tap Note (trên cùng, không cản bấm) */
      #sekaiCursorCanvas {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 10095;
        display: none;
      }
      html.sekai-active #sekaiCursorCanvas { display: block; }

      /* === 2. HIỆU ỨNG CHUYỂN CẢNH "UNTITLED" VỠ PHA LÊ === */
      #sekaiUntitledFlash {
        position: fixed;
        inset: 0;
        z-index: 10099;
        pointer-events: none;
        opacity: 0;
        background: radial-gradient(circle at 50% 50%, #FFFFFF 0%, #D9F3FF 52%, #FFD6EC 100%);
      }
      #sekaiUntitledFlash.go {
        animation: sekaiUntitledWave 0.62s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes sekaiUntitledWave {
        0%   { opacity: 0; transform: scale(0.92); }
        28%  { opacity: 0.94; transform: scale(1.03); }
        100% { opacity: 0; transform: scale(1.1); }
      }

      /* === 3. DỌN SẠCH THANH THEME TRÊN CÙNG — CHỈ GIỮ 5 THẾ GIỚI SEKAI === */
      html.sekai-active #skQuickStageBtn,
      html.sekai-active #skQuickChibiBtn {
        display: none !important;
      }

      /* Nút SEKAI tích hợp gọn trong khay ✨ Tiện ích (#tidyItems) */
      .sekai-tray-only {
        display: none !important;
      }
      html.sekai-active #inkdayUtilityTray .sekai-tray-only {
        display: inline-flex !important;
        background: linear-gradient(135deg, #E0F5FF, #FFE4F2) !important;
        color: #35274D !important;
        border: 1.8px solid #7A6799 !important;
        border-radius: 14px !important;
      }
      html.sekai-active #inkdayUtilityTray .sekai-tray-only.sekai-hot {
        background: linear-gradient(135deg, #FF75B5, #56CCF2) !important;
        color: #FFFFFF !important;
        border-color: #FFFFFF !important;
      }

      /* === 4. HIỆU ỨNG NÚT BẤM GLOSSY SHEEN CHUẨN GAME NHẬT === */
      html.sekai-active .sketch-btn,
      html.sekai-active .sekai-w-pill,
      html.sekai-active .sk-stage-tab,
      html.sekai-active .tidy-adopted-btn {
        position: relative;
        overflow: hidden;
        transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.18s ease !important;
      }
      html.sekai-active .sketch-btn:hover,
      html.sekai-active .sekai-w-pill:hover,
      html.sekai-active .tidy-adopted-btn:hover {
        transform: translateY(-1.5px) scale(1.02);
        box-shadow: 0 5px 14px rgba(86, 204, 242, 0.34) !important;
      }
      html.sekai-active .sketch-btn:active,
      html.sekai-active .sekai-w-pill:active,
      html.sekai-active .tidy-adopted-btn:active {
        transform: scale(0.95) !important;
      }
      html.sekai-active .sketch-btn::after,
      html.sekai-active .sekai-w-pill.active::after {
        content: "";
        position: absolute;
        top: -50%;
        left: -75%;
        width: 45%;
        height: 200%;
        background: linear-gradient(115deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 50%, rgba(255,255,255,0) 100%);
        transform: skewX(-20deg);
        transition: left 0.48s ease;
        pointer-events: none;
      }
      html.sekai-active .sketch-btn:hover::after,
      html.sekai-active .sekai-w-pill.active:hover::after {
        left: 130%;
      }

      /* === 5. VÁ TRIỆT ĐỂ FONT PIXEL 100% TRONG TOÀN BỘ GIAO DIỆN SEKAI === */
      html.sekai-active.px-mode #sekaiStageModal,
      html.sekai-active.px-mode #sekaiStageModal *,
      html.sekai-active.px-mode #sekaiImmersionModal,
      html.sekai-active.px-mode #sekaiImmersionModal *,
      html.sekai-active.px-mode #sekaiMascotStage,
      html.sekai-active.px-mode #sekaiMascotStage *,
      html.sekai-active.px-mode #sekaiMascotHud,
      html.sekai-active.px-mode #sekaiMascotHud *,
      html.sekai-active.px-mode #sekaiDualBar,
      html.sekai-active.px-mode #sekaiDualBar *,
      html.sekai-active.px-mode #sekaiWorldsStrip,
      html.sekai-active.px-mode #sekaiWorldsStrip *,
      html.sekai-active.px-mode #inkdayUtilityTray,
      html.sekai-active.px-mode #inkdayUtilityTray * {
        font-family: "Quicksand", "Nunito", ui-rounded, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
        letter-spacing: 0.1px !important;
      }
      html.sekai-active.px-mode .sk-stage-win,
      html.sekai-active.px-mode .sk-stage-tab,
      html.sekai-active.px-mode .sekai-w-pill,
      html.sekai-active.px-mode .sk-icon-cell,
      html.sekai-active.px-mode .im-win,
      html.sekai-active.px-mode .im-card {
        border-radius: 16px !important;
      }

      /* === 6. THAY LINH VẬT CHÍNH (.mascot-card) THÀNH NHÂN VẬT COLORFUL STAGE === */
      html.sekai-active .mascot-card > :not(#sekaiMascotStage):not(#sekaiMascotHud) {
        display: none !important;
      }
      #sekaiMascotStage {
        display: none;
        align-items: center;
        gap: 10px;
      }
      html.sekai-active #sekaiMascotStage {
        display: flex;
      }
      .im-mascot-fig {
        width: 102px;
        height: 102px;
        flex-shrink: 0;
        cursor: pointer;
        position: relative;
        animation: imFloatChar 3.2s ease-in-out infinite;
        filter: drop-shadow(0 5px 10px rgba(96, 72, 138, 0.24));
      }
      .im-mascot-fig.hop { animation: imHopChar 0.42s cubic-bezier(0.34, 1.56, 0.64, 1); }
      @keyframes imFloatChar {
        0%, 100% { transform: translateY(0) rotate(-0.8deg); }
        50% { transform: translateY(-4px) rotate(1deg); }
      }
      @keyframes imHopChar {
        0% { transform: scale(1) translateY(0); }
        45% { transform: scale(1.08) translateY(-12px); }
        100% { transform: scale(1) translateY(0); }
      }
      .im-mascot-fig img {
        width: 100%; height: 100%;
        object-fit: contain;
        display: block;
        filter: drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 0 2px #FFFFFF);
      }
      .im-mascot-info {
        flex: 1 1 auto;
        min-width: 0;
      }
      .im-unit-badge {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        color: #FFFFFF;
        letter-spacing: 0.4px;
        margin-bottom: 3px;
      }
      .im-char-name-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .im-char-name {
        font-size: 15px;
        font-weight: 900;
        color: var(--sk-ink, #35274D);
      }
      .im-kizuna-pill {
        font-size: 10px;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 999px;
        background: linear-gradient(90deg, #FFE4F1, #E0F5FF);
        color: #35274D;
        border: 1.4px solid #7A6799;
        white-space: nowrap;
      }
      .im-area-box {
        margin-top: 5px;
        padding: 6px 9px;
        border-radius: 12px;
        border: 1.5px solid rgba(122, 103, 153, 0.42);
        background: rgba(255, 255, 255, 0.72);
        color: #35274D;
        font-size: 11.5px;
        font-weight: 700;
        line-height: 1.35;
      }
      html.sekai-active[data-sekai-world="empty"] .im-area-box,
      html.sekai-active[data-sekai-world="street"] .im-area-box {
        background: rgba(255, 255, 255, 0.12);
        color: #F1F5F9;
      }
      .im-mascot-actions {
        display: flex;
        gap: 5px;
        flex-wrap: wrap;
        margin-top: 6px;
      }
      .im-mini-btn {
        height: 24px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1.5px solid #7A6799;
        background: rgba(255, 255, 255, 0.9);
        color: #35274D;
        font-size: 10.5px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 3px;
      }
      .im-mini-btn.pri {
        background: linear-gradient(135deg, #FF75B5, #56CCF2);
        color: #FFFFFF;
        border-color: #FFFFFF;
      }

      /* === 7. STAMP CHIBI ĐÓNG TRỰC TIẾP LÊN Ô LỊCH (.cal-cell) === */
      .cal-cell { position: relative; }
      .im-cal-stamp-badge {
        display: none;
        position: absolute;
        top: 2px;
        right: 2px;
        width: 22px;
        height: 22px;
        z-index: 3;
        pointer-events: none;
        filter: drop-shadow(0 1px 2px rgba(53, 39, 77, 0.3));
      }
      html.sekai-active .im-cal-stamp-badge { display: block; }

      /* Thanh dán Stamp trực tiếp trên Lịch */
      #imStampPaintBar {
        position: fixed;
        top: calc(54px + env(safe-area-inset-top));
        left: 50%;
        transform: translateX(-50%);
        z-index: 10072;
        display: none;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        justify-content: center;
        max-width: calc(100vw - 18px);
        padding: 6px 12px;
        border-radius: 999px;
        border: 2px solid #7A6799;
        background: rgba(255, 255, 255, 0.96);
        color: #35274D;
        box-shadow: 0 6px 20px rgba(53, 39, 77, 0.25);
        font-size: 11.5px;
        font-weight: 800;
      }
      #imStampPaintBar.open { display: inline-flex; }

      /* === 8. MODAL TỦ ĐỒ SEKAI / STAMP / GACHA FAKE-OUT === */
      #sekaiImmersionModal, #sekaiImmersionModal * { box-sizing: border-box; }
      #sekaiImmersionModal {
        position: fixed;
        inset: 0;
        z-index: 10070;
        background: rgba(20, 16, 40, 0.58);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
      }
      #sekaiImmersionModal.open { display: flex; }
      .im-win {
        width: 100%;
        max-width: min(560px, calc(100vw - 18px));
        max-height: 88vh;
        max-height: 88dvh;
        display: flex;
        flex-direction: column;
        border-radius: 22px;
        border: 2.4px solid #7A6799;
        background: rgba(255, 255, 255, 0.97);
        color: #35274D;
        overflow: hidden;
        box-shadow: 0 14px 36px rgba(32, 22, 60, 0.35);
      }
      .im-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 13px;
        background: linear-gradient(90deg, #B7E6FF, #FFCEE7);
        border-bottom: 2px solid #7A6799;
        font-size: 14.5px;
        font-weight: 900;
        flex-shrink: 0;
      }
      .im-tabs {
        display: flex;
        gap: 5px;
        padding: 7px 10px;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        background: #FFF6FB;
        border-bottom: 1.6px solid rgba(122, 103, 153, 0.3);
        flex-shrink: 0;
      }
      .im-body {
        padding: 12px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        flex: 1 1 auto;
      }
      .im-card {
        padding: 10px;
        border-radius: 16px;
        border: 1.6px solid #D8C9EE;
        background: #FFF9FC;
        margin-bottom: 10px;
      }
      .im-grid-3 {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 7px;
      }
      .im-grid-4 {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 7px;
      }
      .im-item-tile {
        padding: 7px 5px;
        border-radius: 12px;
        border: 1.8px solid #C4B5DC;
        background: #FFFFFF;
        text-align: center;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        color: #35274D;
      }
      .im-item-tile.equipped {
        border-color: #FF5DA2;
        background: linear-gradient(135deg, #FFF0F7, #E6F7FF);
        box-shadow: 0 2px 8px rgba(255, 93, 162, 0.25);
      }

      /* Fake-out Crystal Animation */
      .im-gacha-orb {
        width: 116px; height: 116px;
        margin: 6px auto 10px;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
      }
      .im-gacha-orb.stage-gold {
        filter: drop-shadow(0 0 14px #FACC15);
        animation: imOrbShake 0.45s ease-in-out infinite;
      }
      .im-gacha-orb.stage-rainbow {
        filter: drop-shadow(0 0 22px #FF5DA2) drop-shadow(0 0 18px #38BDF8);
        animation: imOrbBurst 0.55s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      @keyframes imOrbShake {
        0%, 100% { transform: rotate(-4deg) scale(0.96); }
        50% { transform: rotate(4deg) scale(1.04); }
      }
      @keyframes imOrbBurst {
        0% { transform: scale(0.75) rotate(-20deg); }
        60% { transform: scale(1.32) rotate(370deg); }
        100% { transform: scale(1) rotate(360deg); }
      }
      #imCustomMascotFile { display: none; }
    `;
    document.head.appendChild(st);
  }

  /* --------------------------------------------------------------------------
     6. HIỆU ỨNG CON TRỎ CHUỘT & TAP-NOTE RIPPLE (60FPS CANVAS)
     -------------------------------------------------------------------------- */
  var curCanvas = null;
  var curCtx = null;
  var curW = 360, curH = 640;
  var trailPts = [];
  var clickRings = [];
  var cursorSparks = [];
  var curRaf = null;
  var lastMoveTs = 0;

  function ensureCursorCanvas() {
    curCanvas = document.getElementById('sekaiCursorCanvas');
    if (!curCanvas) {
      curCanvas = document.createElement('canvas');
      curCanvas.id = 'sekaiCursorCanvas';
      document.body.appendChild(curCanvas);
    }
    curCtx = curCanvas.getContext('2d');
    resizeCursorCanvas();
  }

  function resizeCursorCanvas() {
    if (!curCanvas || !curCtx) return;
    curW = window.innerWidth || 360;
    curH = window.innerHeight || 640;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    curCanvas.width = Math.round(curW * dpr);
    curCanvas.height = Math.round(curH * dpr);
    curCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawStar4Tiny(g, x, y, r, col, alpha) {
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, -r); g.quadraticCurveTo(0, 0, r, 0);
    g.quadraticCurveTo(0, 0, 0, r); g.quadraticCurveTo(0, 0, -r, 0);
    g.quadraticCurveTo(0, 0, 0, -r);
    g.fill();
    g.restore();
  }

  function loopCursorFx() {
    if (!isSekaiOn()) { curRaf = null; return; }
    if (!curCtx) { curRaf = null; return; }

    curCtx.clearRect(0, 0, curW, curH);

    // 1. Dải ruy-băng ánh sáng nối theo chuột (Project SEKAI Slide Note Ribbon!)
    if (trailPts.length > 1) {
      for (var i = trailPts.length - 1; i >= 0; i--) {
        trailPts[i].life -= 0.065;
        if (trailPts[i].life <= 0) trailPts.splice(i, 1);
      }
      if (trailPts.length > 1) {
        for (var j = 1; j < trailPts.length; j++) {
          var p0 = trailPts[j - 1], p1 = trailPts[j];
          curCtx.strokeStyle = j % 2 === 0 ? 'rgba(86, 204, 242, ' + (p1.life * 0.55) + ')' : 'rgba(255, 117, 181, ' + (p1.life * 0.55) + ')';
          curCtx.lineWidth = Math.max(1, p1.life * 6);
          curCtx.lineCap = 'round';
          curCtx.beginPath();
          curCtx.moveTo(p0.x, p0.y);
          curCtx.lineTo(p1.x, p1.y);
          curCtx.stroke();
        }
      }
    }

    // 2. Vòng sóng Tap Note khi click / chạm
    for (var r = clickRings.length - 1; r >= 0; r--) {
      var rg = clickRings[r];
      rg.rad += 3.8;
      rg.life -= 0.055;
      if (rg.life <= 0) { clickRings.splice(r, 1); continue; }
      curCtx.save();
      curCtx.globalAlpha = rg.life;
      curCtx.strokeStyle = rg.col;
      curCtx.lineWidth = 2.6 * rg.life;
      curCtx.beginPath();
      curCtx.arc(rg.x, rg.y, rg.rad, 0, Math.PI * 2);
      curCtx.stroke();
      curCtx.restore();
    }

    // 3. Hạt sao 4 cánh lấp lánh
    for (var s = cursorSparks.length - 1; s >= 0; s--) {
      var sp = cursorSparks[s];
      sp.x += sp.vx; sp.y += sp.vy; sp.life -= 0.045;
      if (sp.life <= 0) { cursorSparks.splice(s, 1); continue; }
      drawStar4Tiny(curCtx, sp.x, sp.y, sp.r * sp.life, sp.col, sp.life);
    }

    if (trailPts.length || clickRings.length || cursorSparks.length) {
      curRaf = window.requestAnimationFrame(loopCursorFx);
    } else {
      curRaf = null;
    }
  }

  function kickCursorLoop() {
    if (!isSekaiOn()) return;
    ensureCursorCanvas();
    if (!curRaf) curRaf = window.requestAnimationFrame(loopCursorFx);
  }

  window.addEventListener('pointermove', function (e) {
    if (!isSekaiOn() || e.pointerType === 'touch') return;
    var now = Date.now();
    if (now - lastMoveTs < 18) return;
    lastMoveTs = now;
    trailPts.push({ x: e.clientX, y: e.clientY, life: 1 });
    if (trailPts.length > 16) trailPts.shift();
    if (Math.random() < 0.32) {
      cursorSparks.push({
        x: e.clientX + (Math.random() - 0.5) * 10,
        y: e.clientY + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -0.6 - Math.random() * 1.2,
        r: 4 + Math.random() * 3.5,
        col: Math.random() < 0.5 ? '#56CCF2' : '#FF75B5',
        life: 1
      });
    }
    kickCursorLoop();
  }, { passive: true });

  window.addEventListener('pointerdown', function (e) {
    if (!isSekaiOn()) return;
    var cols = ['#56CCF2', '#FF75B5', '#FACC15'];
    clickRings.push({ x: e.clientX, y: e.clientY, rad: 4, life: 1, col: '#56CCF2' });
    clickRings.push({ x: e.clientX, y: e.clientY, rad: 1, life: 0.85, col: '#FF75B5' });
    for (var k = 0; k < 6; k++) {
      var a = (Math.PI * 2 * k) / 6 + Math.random() * 0.4;
      cursorSparks.push({
        x: e.clientX, y: e.clientY,
        vx: Math.cos(a) * (2.2 + Math.random() * 2.2),
        vy: Math.sin(a) * (2.2 + Math.random() * 2.2),
        r: 5 + Math.random() * 3,
        col: cols[k % cols.length],
        life: 1
      });
    }
    kickCursorLoop();
  }, { passive: true });

  /* Hiệu ứng chớp pha lê "Untitled" khi chuyển thế giới */
  function triggerUntitledFlash() {
    var fl = document.getElementById('sekaiUntitledFlash');
    if (!fl) {
      fl = document.createElement('div');
      fl.id = 'sekaiUntitledFlash';
      document.body.appendChild(fl);
    }
    fl.classList.remove('go');
    void fl.offsetWidth;
    fl.classList.add('go');
    playImSfx('untitled');
    // Bung hạt pha lê ra toàn màn hình
    for (var i = 0; i < 20; i++) {
      var ang = Math.random() * Math.PI * 2;
      cursorSparks.push({
        x: curW / 2, y: curH / 2,
        vx: Math.cos(ang) * (4 + Math.random() * 7),
        vy: Math.sin(ang) * (4 + Math.random() * 7),
        r: 7 + Math.random() * 6,
        col: i % 2 === 0 ? '#56CCF2' : (i % 3 === 0 ? '#FACC15' : '#FF75B5'),
        life: 1
      });
    }
    kickCursorLoop();
  }

  /* --------------------------------------------------------------------------
     7. LINH VẬT CHÍNH COLORFUL STAGE TRONG .mascot-card + ĐỐI ĐÁP 2 NHÂN VẬT
     -------------------------------------------------------------------------- */
  var mascotExpr = 'default';
  var areaConvStep = 0;

  function buildAreaDialogue() {
    var ch = getCharObj(im.activeChar);
    var partner = CHARACTERS[(CHARACTERS.indexOf(ch) + 1) % CHARACTERS.length];
    var st = getHostState();
    var today = getSelectedDateSafe();
    var list = (Array.isArray(st.tasks) ? st.tasks : []).filter(function (t) { return t && t.date === today; });
    var done = list.filter(function (t) { return t.done; }).length;
    var left = list.length - done;
    var hr = new Date().getHours();

    if (hr >= 0 && hr < 3 && im.nightcordAckDay !== todayYmd()) {
      return [
        '<b>Empty Miku (25:00):</b> Khuya lắm rồi... chủ sổ vẫn còn mở lịch sao?',
        '<b>' + escHtml(ch.name) + ':</b> Nghỉ tay uống ngụm nước ấm rồi đi ngủ sớm nha, tụi mình giữ chỗ cho!'
      ];
    }
    if (im.superFeverCharges > 0) {
      return [
        '<b>' + escHtml(ch.name) + ':</b> ★ SUPER FEVER ĐANG BẬT! Tick việc tiếp theo nhận ngay x2 xu!',
        '<b>' + escHtml(partner.name) + ':</b> Cơ hội cày đồ Tủ SEKAI tới rồi, chiến luôn chủ sổ ơi ♪'
      ];
    }
    if (list.length > 0 && left === 0) {
      return [
        '<b>' + escHtml(ch.name) + ':</b> ALL PERFECT!! Hôm nay chốt sạch ' + done + '/' + list.length + ' việc rồi!',
        '<b>' + escHtml(partner.name) + ':</b> Wonderhoy! Đóng 1 cái Stamp lên lịch để khoe thành tích nào ✨'
      ];
    }
    var scripts = [
      [
        '<b>' + escHtml(ch.name) + ':</b> Còn ' + left + ' bài nữa là Full Combo hôm nay nè!',
        '<b>' + escHtml(partner.name) + ':</b> Xong 1 bài là tụi mình cộng thêm tim Kizuna cho bạn liền ♪'
      ],
      [
        '<b>' + escHtml(partner.name) + ':</b> Ê hình như chủ sổ sắp vào 👗 Tủ SEKAI thay đồ cho mình kìa!',
        '<b>' + escHtml(ch.name) + ':</b> Phối thêm ly Uji Matcha hay Lightstick là hết sẩy luôn ✨'
      ]
    ];
    return scripts[areaConvStep % scripts.length];
  }

  function renderMainSekaiMascot() {
    var card = document.querySelector('.mascot-card');
    if (!card) return;
    var stageEl = document.getElementById('sekaiMascotStage');
    if (!stageEl) {
      stageEl = document.createElement('div');
      stageEl.id = 'sekaiMascotStage';
      card.prepend(stageEl);
    }

    var ch = getCharObj(im.activeChar);
    var kz = getKizunaRank();
    var lines = buildAreaDialogue();
    var figHtml = im.customMascotPng
      ? '<img src="' + im.customMascotPng + '" alt="' + escHtml(ch.name) + '" />'
      : buildSekaiFullChibiSvg(ch, im.outfit, im.head, im.prop, im.aura, mascotExpr, 'main');

    stageEl.innerHTML =
      '<div class="im-mascot-fig" id="imMainFig" title="Chạm để tương tác với ' + escHtml(ch.name) + '">' + figHtml + '</div>' +
      '<div class="im-mascot-info">' +
        '<span class="im-unit-badge" style="background:' + ch.unitCol + ';">' + escHtml(ch.unit) + '</span>' +
        '<div class="im-char-name-row">' +
          '<span class="im-char-name">' + escHtml(ch.name) + '</span>' +
          '<span class="im-kizuna-pill" title="Độ thân thiết Kizuna Rank">💗 Kizuna Lv.' + kz.lv + '</span>' +
        '</div>' +
        '<div class="im-area-box" id="imAreaDialogue">' +
          '<div>' + lines[0] + '</div>' +
          '<div style="margin-top:2px;opacity:0.9;">' + lines[1] + '</div>' +
        '</div>' +
        '<div class="im-mascot-actions">' +
          '<button type="button" class="im-mini-btn pri" id="imOpenWardrobeQuick">👗 Tủ Đồ SEKAI</button>' +
          '<button type="button" class="im-mini-btn" id="imOpenStampQuick">🏷️ Stamp Lịch</button>' +
          (im.superFeverCharges > 0
            ? '<span class="im-mini-btn" style="background:#FEF08A;border-color:#F59E0B;">⚡ x2 FEVER</span>'
            : '<button type="button" class="im-mini-btn" id="imTriggerFeverBtn">⚡ Bật Fever</button>') +
        '</div>' +
      '</div>';

    var fig = stageEl.querySelector('#imMainFig');
    var exprs = ['default', 'wink', 'happy'];
    fig.addEventListener('click', function () {
      mascotExpr = exprs[(exprs.indexOf(mascotExpr) + 1) % exprs.length];
      areaConvStep += 1;
      im.kizunaXp += 1;
      saveData();
      playImSfx('tapnote');
      renderMainSekaiMascot();
      var f2 = document.getElementById('imMainFig');
      if (f2) { f2.classList.remove('hop'); void f2.offsetWidth; f2.classList.add('hop'); }
    });

    stageEl.querySelector('#imAreaDialogue').addEventListener('click', function () {
      areaConvStep += 1;
      playImSfx('tapnote');
      renderMainSekaiMascot();
    });
    stageEl.querySelector('#imOpenWardrobeQuick').addEventListener('click', function () {
      playImSfx('tapnote');
      openImmersionModal('wardrobe');
    });
    stageEl.querySelector('#imOpenStampQuick').addEventListener('click', function () {
      playImSfx('tapnote');
      openImmersionModal('stamps');
    });
    var fvBtn = stageEl.querySelector('#imTriggerFeverBtn');
    if (fvBtn) {
      fvBtn.addEventListener('click', function () {
        im.superFeverCharges = 1;
        saveData();
        playImSfx('fever');
        safeToast('⚡ SUPER FEVER! Hoàn thành việc tiếp theo trên lịch sẽ nhận x2 xu thưởng!');
        renderMainSekaiMascot();
      });
    }
  }

  /* --------------------------------------------------------------------------
     8. TÍCH HỢP ICON SEKAI VÀO KHAY ✨ TIỆN ÍCH (#tidyItems) & ĐỒNG BỘ NÚT TỦ ĐỒ
     -------------------------------------------------------------------------- */
  var origShopBtnRef = null;
  var bypassShopIntercept = false;

  function mountSekaiUtilityTrayIcons() {
    var tidyItems = document.getElementById('tidyItems');
    if (!tidyItems) return;

    var specs = [
      { id: 'skTrayWardrobe', order: 'tidy-order-1', text: '👗 Tủ SEKAI',    hot: true,  onClick: function () { openImmersionModal('wardrobe'); } },
      { id: 'skTrayStamps',   order: 'tidy-order-2', text: '🏷️ Stamp Lịch',  hot: false, onClick: function () { openImmersionModal('stamps'); } },
      { id: 'skTrayGacha4',   order: 'tidy-order-3', text: '💎 Gacha 4★',    hot: false, onClick: function () { openImmersionModal('gacha'); } },
      { id: 'skTrayIcons10',  order: 'tidy-order-4', text: '🌟 10 Icons',    hot: false, onClick: function () {
          if (window.InkDaySekai && typeof window.InkDaySekai.openStage === 'function') {
            window.InkDaySekai.openStage('chibi');
          } else {
            openImmersionModal('wardrobe');
          }
        }
      }
    ];

    specs.forEach(function (sp) {
      var btn = document.getElementById(sp.id);
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.id = sp.id;
        btn.className = 'tidy-adopted-btn sekai-tray-only ' + sp.order + (sp.hot ? ' sekai-hot' : '');
        btn.textContent = sp.text;
        btn.addEventListener('click', function () {
          playImSfx('tapnote');
          sp.onClick();
        });
      }
      if (btn.parentNode !== tidyItems) tidyItems.appendChild(btn);
    });
  }

  // Khi đang bật SEKAI: đổi nút "Tủ đồ" dưới thanh đáy thành "👗 Tủ SEKAI" (hoàn nguyên khi tắt SEKAI)
  function syncBottomShopButton() {
    var btns = document.querySelectorAll('.bottom-dock button, #btnShop, #btnOpenShop');
    btns.forEach(function (b) {
      if (!b || b.id === 'tidyDockBtn') return;
      if (!b.getAttribute('data-im-shop')) {
        if (/tủ\s*(đồ|thỏ)/i.test(b.textContent || '')) {
          b.setAttribute('data-im-shop', '1');
          b.setAttribute('data-im-orig-html', b.innerHTML);
          origShopBtnRef = b;
        }
      }
      if (b.getAttribute('data-im-shop') === '1') {
        origShopBtnRef = b;
        if (isSekaiOn()) {
          if ((b.textContent || '').trim() !== '👗 Tủ SEKAI') b.textContent = '👗 Tủ SEKAI';
        } else {
          var orig = b.getAttribute('data-im-orig-html');
          if (orig !== null && b.innerHTML !== orig) b.innerHTML = orig;
        }
      }
    });
  }

  document.addEventListener('click', function (e) {
    if (!isSekaiOn() || bypassShopIntercept) return;
    var b = e.target && e.target.closest ? e.target.closest('[data-im-shop="1"]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    playImSfx('tapnote');
    openImmersionModal('wardrobe');
  }, true);

  /* --------------------------------------------------------------------------
     9. ĐÓNG STAMP CHIBI TRỰC TIẾP LÊN CÁC Ô NGÀY (.cal-cell) TRÊN LỊCH THÁNG
     -------------------------------------------------------------------------- */
  var activeStampId = 'wonderhoy';
  var isStampPaintMode = false;

  function applyCalendarStamps() {
    var cells = document.querySelectorAll('.cal-cell');
    if (!cells.length) return;
    var y = (typeof viewYear !== 'undefined') ? viewYear : new Date().getFullYear();
    var m = (typeof viewMonth !== 'undefined') ? viewMonth : new Date().getMonth();

    cells.forEach(function (cell) {
      var old = cell.querySelector('.im-cal-stamp-badge');
      if (cell.classList.contains('empty') || cell.classList.contains('other-month')) {
        if (old) old.remove();
        return;
      }
      var dk = cell.getAttribute('data-date') || cell.getAttribute('data-soul-date') || cell.getAttribute('data-im-date');
      if (!dk) {
        var mt = (cell.textContent || '').trim().match(/^(\d{1,2})/);
        if (mt) {
          var dn = parseInt(mt[1], 10);
          if (dn >= 1 && dn <= 31) {
            dk = y + '-' + pad2(m + 1) + '-' + pad2(dn);
            cell.setAttribute('data-im-date', dk);
          }
        }
      }
      var sid = dk ? im.calendarStamps[dk] : null;
      if (sid) {
        var stObj = STAMPS.find(function (x) { return x.id === sid; });
        if (stObj) {
          if (!old) {
            old = document.createElement('span');
            old.className = 'im-cal-stamp-badge';
            cell.appendChild(old);
          }
          old.title = stObj.label;
          old.innerHTML = buildStampMiniSvg(stObj);
          return;
        }
      }
      if (old) old.remove();
    });
  }

  function renderStampPaintBar() {
    var bar = document.getElementById('imStampPaintBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'imStampPaintBar';
      document.body.appendChild(bar);
    }
    bar.classList.toggle('open', Boolean(isStampPaintMode && isSekaiOn()));
    if (!isStampPaintMode || !isSekaiOn()) return;

    var chosen = STAMPS.find(function (x) { return x.id === activeStampId; }) || STAMPS[0];
    bar.innerHTML =
      '<span>🏷️ Chạm ô ngày trên Lịch để đóng Stamp: <b>' + (activeStampId === 'erase' ? '🧹 Tẩy Stamp' : escHtml(chosen.label)) + '</b></span>' +
      '<button type="button" class="im-mini-btn" id="imStampEraseBtn">🧹 Tẩy</button>' +
      '<button type="button" class="im-mini-btn pri" id="imStampDoneBtn">✓ Xong</button>';

    bar.querySelector('#imStampEraseBtn').addEventListener('click', function () {
      activeStampId = 'erase';
      renderStampPaintBar();
    });
    bar.querySelector('#imStampDoneBtn').addEventListener('click', function () {
      isStampPaintMode = false;
      renderStampPaintBar();
      safeToast('✨ Đã lưu các con dấu Stamp PJSK lên Lịch tháng!');
    });
  }

  document.addEventListener('click', function (e) {
    if (!isStampPaintMode || !isSekaiOn()) return;
    var cell = e.target && e.target.closest ? e.target.closest('.cal-cell') : null;
    if (!cell || cell.classList.contains('empty') || cell.classList.contains('other-month')) return;
    var dk = cell.getAttribute('data-date') || cell.getAttribute('data-soul-date') || cell.getAttribute('data-im-date');
    if (!dk) {
      applyCalendarStamps();
      dk = cell.getAttribute('data-im-date');
    }
    if (!dk) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (activeStampId === 'erase') {
      delete im.calendarStamps[dk];
    } else {
      im.calendarStamps[dk] = activeStampId;
    }
    saveData();
    applyCalendarStamps();
    playImSfx('stamp');
  }, true);

  /* --------------------------------------------------------------------------
     10. MODAL TRUNG TÂM: TỦ ĐỒ SEKAI / STAMP LỊCH / GACHA LẬT KÈO 4★
     -------------------------------------------------------------------------- */
  var imTab = 'wardrobe';
  var gachaPhase = 'idle'; // 'idle' | 'gold' | 'rainbow'
  var gachaBannerMsg = '';

  function ensureCustomMascotInput() {
    var inp = document.getElementById('imCustomMascotFile');
    if (inp) return inp;
    inp = document.createElement('input');
    inp.type = 'file';
    inp.id = 'imCustomMascotFile';
    inp.accept = 'image/*';
    inp.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var c = document.createElement('canvas');
          var sc = Math.min(220 / img.width, 220 / img.height, 1);
          c.width = Math.max(1, Math.round(img.width * sc));
          c.height = Math.max(1, Math.round(img.height * sc));
          var g = c.getContext('2d');
          g.clearRect(0, 0, c.width, c.height);
          g.drawImage(img, 0, 0, c.width, c.height);
          im.customMascotPng = c.toDataURL('image/png');
          if (saveData()) {
            renderMainSekaiMascot();
            renderImmersionModal();
            safeToast('✨ Đã gắn ảnh linh vật SEKAI riêng của bạn!');
          }
        };
        img.src = ev.target.result;
      };
      r.readAsDataURL(f);
      inp.value = '';
    });
    document.body.appendChild(inp);
    return inp;
  }

  function renderImmersionModal() {
    var modal = document.getElementById('sekaiImmersionModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sekaiImmersionModal';
      modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.classList.remove('open');
      });
      document.body.appendChild(modal);
    }

    var tabs = [
      { id: 'wardrobe', label: '👗 Tủ Đồ SEKAI' },
      { id: 'stamps',   label: '🏷️ Stamp Lịch' },
      { id: 'gacha',    label: '💎 Gacha 4★ & Mảnh' }
    ];

    modal.innerHTML =
      '<div class="im-win" role="dialog" aria-label="SEKAI Immersion Studio">' +
        '<div class="im-bar">' +
          '<span>✦ SEKAI WARDROBE &amp; STAMPS</span>' +
          '<button type="button" class="sekai-win-btn" id="imCloseBtn">×</button>' +
        '</div>' +
        '<div class="im-tabs">' +
          tabs.map(function (t) {
            return '<button type="button" class="sk-stage-tab ' + (imTab === t.id ? 'active' : '') + '" data-imt="' + t.id + '">' + t.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="im-body" id="imModalBody"></div>' +
      '</div>';

    modal.querySelector('#imCloseBtn').addEventListener('click', function () {
      modal.classList.remove('open');
    });
    modal.querySelectorAll('[data-imt]').forEach(function (b) {
      b.addEventListener('click', function () {
        imTab = b.getAttribute('data-imt');
        playImSfx('tapnote');
        renderImmersionModal();
      });
    });

    var body = modal.querySelector('#imModalBody');
    if (imTab === 'wardrobe') renderWardrobeTab(body);
    else if (imTab === 'stamps') renderStampsTab(body);
    else renderFakeoutGachaTab(body);
  }

  /* --- TAB A: TỦ ĐỒ LINH VẬT COLORFUL STAGE --- */
  function renderWardrobeTab(body) {
    var st = getHostState();
    var coins = Math.round(Number(st.coins) || 0);
    var ch = getCharObj(im.activeChar);
    var prevSvg = im.customMascotPng
      ? '<img src="' + im.customMascotPng + '" style="width:100%;height:100%;object-fit:contain;" />'
      : buildSekaiFullChibiSvg(ch, im.outfit, im.head, im.prop, im.aura, 'wink', 'prev');

    var buildCat = function (title, list, field) {
      return (
        '<div class="im-card">' +
          '<div style="font-size:12px;font-weight:900;margin-bottom:6px;">' + title + '</div>' +
          '<div class="im-grid-3">' +
            list.map(function (it) {
              var owned = it.cost === 0 || im.ownedItems.indexOf(it.id) !== -1;
              var eq = im[field] === it.id;
              return (
                '<div class="im-item-tile ' + (eq ? 'equipped' : '') + '" data-wb="' + field + ':' + it.id + ':' + it.cost + '">' +
                  '<div>' + escHtml(it.name) + '</div>' +
                  '<div style="font-size:10px;margin-top:2px;color:' + (eq ? '#EC2B7A' : (owned ? '#10B981' : '#F59E0B')) + ';">' +
                    (eq ? '✓ Đang mặc' : (owned ? 'Đổi ngay' : ('✦ ' + it.cost + ' xu'))) +
                  '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>'
      );
    };

    body.innerHTML =
      '<div class="im-card" style="display:flex;align-items:center;gap:12px;">' +
        '<div style="width:96px;height:96px;flex-shrink:0;">' + prevSvg + '</div>' +
        '<div style="flex:1 1 auto;min-width:0;">' +
          '<div style="font-size:14px;font-weight:900;">' + escHtml(ch.name) + '</div>' +
          '<div style="font-size:11px;font-weight:700;color:#766694;margin-bottom:6px;">Ví hiện có: <b>✦ ' + coins + ' xu</b> • Mảnh Ước Nguyện: <b>💎 ' + im.wishPieces + '</b></div>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
            '<button type="button" class="im-mini-btn pri" id="imPickCustomChar">🖼️ Dùng ảnh PNG riêng</button>' +
            (im.customMascotPng ? '<button type="button" class="im-mini-btn" id="imClearCustomChar">↺ Dùng nét vẽ SEKAI</button>' : '') +
            (origShopBtnRef ? '<button type="button" class="im-mini-btn" id="imOpenOrigShop">🐰 Mở Tủ InkDay gốc</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="im-card">' +
        '<div style="font-size:12px;font-weight:900;margin-bottom:6px;">🎤 Chọn Nhân Vật Chính (6 thành viên Colorful Stage)</div>' +
        '<div class="im-grid-3">' +
          CHARACTERS.map(function (c) {
            var act = !im.customMascotPng && im.activeChar === c.id;
            return (
              '<div class="im-item-tile ' + (act ? 'equipped' : '') + '" data-pick-hero="' + c.id + '">' +
                '<div style="width:10px;height:10px;border-radius:50%;background:' + c.unitCol + ';margin:0 auto 3px;"></div>' +
                '<div>' + escHtml(c.name) + '</div>' +
                '<div style="font-size:9px;opacity:0.7;">' + escHtml(c.unit) + '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>' +
      buildCat('👗 Trang phục biểu diễn', WARDROBE.outfits, 'outfit') +
      buildCat('🎀 Phụ kiện tóc & mũ', WARDROBE.heads, 'head') +
      buildCat('🎤 Đồ cầm tay (Prop)', WARDROBE.props, 'prop') +
      buildCat('✨ Hào quang sân khấu', WARDROBE.auras, 'aura');

    body.querySelectorAll('[data-pick-hero]').forEach(function (el) {
      el.addEventListener('click', function () {
        var cid = el.getAttribute('data-pick-hero');
        var cObj = getCharObj(cid);
        im.activeChar = cid;
        im.customMascotPng = null;
        if (im.ownedItems.indexOf(cObj.defaultOutfit) !== -1) im.outfit = cObj.defaultOutfit;
        if (im.ownedItems.indexOf(cObj.defaultHead) !== -1) im.head = cObj.defaultHead;
        if (im.ownedItems.indexOf(cObj.defaultProp) !== -1) im.prop = cObj.defaultProp;
        saveData();
        playImSfx('tapnote');
        renderMainSekaiMascot();
        renderWardrobeTab(body);
      });
    });

    body.querySelectorAll('[data-wb]').forEach(function (el) {
      el.addEventListener('click', function () {
        var p = el.getAttribute('data-wb').split(':');
        var field = p[0], id = p[1], cost = parseInt(p[2], 10) || 0;
        var owned = cost === 0 || im.ownedItems.indexOf(id) !== -1;
        if (!owned) {
          var host = getHostState();
          var curCoins = Math.round(Number(host.coins) || 0);
          if (curCoins < cost) {
            safeToast('Chưa đủ ' + cost + ' xu — tick thêm việc hoặc bật ⚡ Fever để cày x2 xu nha!');
            return;
          }
          host.coins = curCoins - cost;
          im.ownedItems.push(id);
          saveHost();
          renderHost();
          safeToast('✨ Đã sắm món mới trong Tủ SEKAI (-' + cost + ' xu)!');
        }
        im[field] = id;
        im.customMascotPng = null;
        saveData();
        playImSfx('stamp');
        renderMainSekaiMascot();
        renderWardrobeTab(body);
      });
    });

    body.querySelector('#imPickCustomChar').addEventListener('click', function () {
      ensureCustomMascotInput().click();
    });
    var clrBtn = body.querySelector('#imClearCustomChar');
    if (clrBtn) {
      clrBtn.addEventListener('click', function () {
        im.customMascotPng = null;
        saveData();
        renderMainSekaiMascot();
        renderWardrobeTab(body);
      });
    }
    var origShop = body.querySelector('#imOpenOrigShop');
    if (origShop && origShopBtnRef) {
      origShop.addEventListener('click', function () {
        document.getElementById('sekaiImmersionModal').classList.remove('open');
        bypassShopIntercept = true;
        try { origShopBtnRef.click(); } finally {
          setTimeout(function () { bypassShopIntercept = false; }, 120);
        }
      });
    }
  }

  /* --- TAB B: KHO STAMP CHIBI PJSK ĐÓNG LÊN LỊCH THÁNG --- */
  function renderStampsTab(body) {
    body.innerHTML =
      '<div class="im-card" style="text-align:center;">' +
        '<div style="font-size:12px;font-weight:800;margin-bottom:6px;">Chọn 1 Stamp đã sở hữu rồi bấm <b>Đóng lên Lịch</b> — chạm thẳng vào ô ngày để đóng dấu!</div>' +
        '<div class="im-grid-4">' +
          STAMPS.map(function (s) {
            var owned = im.ownedStamps.indexOf(s.id) !== -1;
            var sel = activeStampId === s.id;
            return (
              '<div class="im-item-tile ' + (sel ? 'equipped' : '') + '" data-pick-st="' + s.id + '" style="' + (owned ? '' : 'opacity:0.55;') + '">' +
                '<div style="width:52px;height:52px;margin:0 auto 3px;">' + buildStampMiniSvg(s) + '</div>' +
                '<div style="font-size:10px;line-height:1.15;">' + escHtml(s.label) + '</div>' +
                '<div style="font-size:9px;color:' + (owned ? '#10B981' : '#F59E0B') + ';">' + (owned ? 'Đã có' : '💎 20 mảnh') + '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin-top:10px;">' +
          '<button type="button" class="im-mini-btn pri" id="imStartStampPaint" style="height:32px;padding:0 14px;font-size:12px;">🏷️ Đóng Stamp lên Lịch chính</button>' +
          '<button type="button" class="im-mini-btn" id="imClearAllStamps" style="height:32px;padding:0 12px;font-size:11.5px;">🧹 Gỡ hết Stamp trên Lịch</button>' +
        '</div>' +
      '</div>';

    body.querySelectorAll('[data-pick-st]').forEach(function (el) {
      el.addEventListener('click', function () {
        var sid = el.getAttribute('data-pick-st');
        if (im.ownedStamps.indexOf(sid) === -1) {
          if (im.wishPieces < 20) {
            safeToast('Cần 20 Mảnh Ước Nguyện 💎 (đang có ' + im.wishPieces + ') — qua tab Gacha 4★ để săn nhé!');
            return;
          }
          im.wishPieces -= 20;
          im.ownedStamps.push(sid);
          saveData();
          playImSfx('stamp');
          safeToast('✨ Đã đổi Stamp mới bằng 20 Mảnh Ước Nguyện!');
        }
        activeStampId = sid;
        playImSfx('tapnote');
        renderStampsTab(body);
      });
    });

    body.querySelector('#imStartStampPaint').addEventListener('click', function () {
      isStampPaintMode = true;
      document.getElementById('sekaiImmersionModal').classList.remove('open');
      renderStampPaintBar();
      applyCalendarStamps();
      safeToast('🏷️ Chạm thẳng vào từng ô ngày trên Lịch để đóng Stamp!');
    });

    body.querySelector('#imClearAllStamps').addEventListener('click', function () {
      im.calendarStamps = {};
      saveData();
      applyCalendarStamps();
      safeToast('🧹 Đã gỡ sạch toàn bộ Stamp trên Lịch!');
    });
  }

  /* --- TAB C: GACHA LẬT KÈO FAKE-OUT 4★ + WISH PIECES --- */
  function renderFakeoutGachaTab(body) {
    var st = getHostState();
    var coins = Math.round(Number(st.coins) || 0);
    var freeLeft = im.lastFakeoutPullDay !== todayYmd();

    var orbCls = gachaPhase === 'gold' ? 'stage-gold' : (gachaPhase === 'rainbow' ? 'stage-rainbow' : '');
    var fillId = gachaPhase === 'gold' ? '#FACC15' : 'url(#imOrbG)';

    body.innerHTML =
      '<div class="im-card" style="text-align:center;">' +
        '<div style="font-size:10.5px;font-weight:900;color:#EC2B7A;letter-spacing:0.9px;">FAKE-OUT 4★ RAINBOW GACHA</div>' +
        '<div style="font-size:12px;font-weight:700;margin-top:2px;">Ví: <b>✦ ' + coins + ' xu</b> • Mảnh Ước Nguyện: <b>💎 ' + im.wishPieces + ' mảnh</b></div>' +
        '<div class="im-gacha-orb ' + orbCls + '" id="imFakeoutOrb">' +
          '<svg viewBox="0 0 120 120" width="110" height="110">' +
            '<defs><linearGradient id="imOrbG" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#38BDF8"/><stop offset="50%" stop-color="#FF75B5"/><stop offset="100%" stop-color="#FACC15"/>' +
            '</linearGradient></defs>' +
            '<polygon points="60,8 110,98 10,98" fill="' + fillId + '" stroke="#3D2F52" stroke-width="3" stroke-linejoin="round"/>' +
            '<polygon points="60,8 80,98 40,98" fill="rgba(255,255,255,0.42)"/>' +
          '</svg>' +
        '</div>' +
        '<div style="min-height:42px;font-size:12.5px;font-weight:800;margin-bottom:8px;">' +
          (gachaBannerMsg ? escHtml(gachaBannerMsg) : 'Bấm quay để thử vận may — khối pha lê vàng 3★ có thể bất ngờ lật kèo nổ 4★ Cầu Vồng!') +
        '</div>' +
        '<button type="button" class="im-mini-btn pri" id="imDoFakeoutPull" style="height:34px;padding:0 18px;font-size:12.5px;">' +
          (freeLeft ? '🎁 Quay Miễn Phí Hôm Nay' : '💎 Quay Pha Lê (25 xu)') +
        '</button>' +
      '</div>';

    var runPull = function () {
      if (gachaPhase !== 'idle') return;
      if (!freeLeft && coins < 25) {
        safeToast('Chưa đủ 25 xu rồi — tick thêm việc trên lịch nha!');
        return;
      }
      if (freeLeft) {
        im.lastFakeoutPullDay = todayYmd();
      } else {
        st.coins = Math.max(0, coins - 25);
        saveHost();
        renderHost();
      }
      saveData();

      // Bước 1: Lóe vàng 3★ cho hồi hộp
      gachaPhase = 'gold';
      gachaBannerMsg = '✨ Ánh sáng vàng 3★ đang rung lắc... khoan đã, có vết nứt?!';
      playImSfx('fakeout');
      renderFakeoutGachaTab(body);

      // Bước 2: Lật kèo nổ 4★ Cầu Vồng!
      setTimeout(function () {
        gachaPhase = 'rainbow';
        var lockedStamps = STAMPS.filter(function (s) { return im.ownedStamps.indexOf(s.id) === -1; });
        var allWear = WARDROBE.outfits.concat(WARDROBE.heads, WARDROBE.props, WARDROBE.auras);
        var lockedWear = allWear.filter(function (w) { return w.cost > 0 && im.ownedItems.indexOf(w.id) === -1; });

        if (lockedStamps.length > 0 && Math.random() < 0.55) {
          var stPick = lockedStamps[Math.floor(Math.random() * lockedStamps.length)];
          im.ownedStamps.push(stPick.id);
          gachaBannerMsg = '🌈 FAKE-OUT 4★!! Mở khóa Stamp hiếm "' + stPick.label + '" (+5 💎 Mảnh)!';
          im.wishPieces += 5;
        } else if (lockedWear.length > 0) {
          var wPick = lockedWear[Math.floor(Math.random() * lockedWear.length)];
          im.ownedItems.push(wPick.id);
          gachaBannerMsg = '🌈 FAKE-OUT 4★!! Rớt thẳng món Tủ Đồ "' + wPick.name + '" miễn phí!';
        } else {
          im.wishPieces += 15;
          im.superFeverCharges += 1;
          gachaBannerMsg = '🌈 4★ TRÙNG RÃ THÀNH +15 💎 Mảnh Ước Nguyện + 1 lượt ⚡ SUPER FEVER x2 Xu!';
        }
        im.kizunaXp += 5;
        saveData();
        renderMainSekaiMascot();
        if (imTab === 'gacha') renderFakeoutGachaTab(body);
        setTimeout(function () { gachaPhase = 'idle'; }, 600);
      }, 960);
    };

    body.querySelector('#imDoFakeoutPull').addEventListener('click', runPull);
    body.querySelector('#imFakeoutOrb').addEventListener('click', runPull);
  }

  function openImmersionModal(tab) {
    if (tab) imTab = tab;
    renderImmersionModal();
    var m = document.getElementById('sekaiImmersionModal');
    if (m) m.classList.add('open');
  }

  /* --------------------------------------------------------------------------
     11. HOOK TỰ ĐỘNG: CHUYỂN CẢNH UNTITLED, SUPER FEVER x2 XU, KIZUNA & SYNC
     -------------------------------------------------------------------------- */
  var prevSekaiState = isSekaiOn();
  var prevWorldId = getWorldId();

  function onThemeMutation() {
    var nowOn = isSekaiOn();
    var nowWorld = getWorldId();
    if (nowOn !== prevSekaiState || (nowOn && nowWorld !== prevWorldId)) {
      var justTurnedOn = nowOn && !prevSekaiState;
      var changedWorld = nowOn && nowWorld !== prevWorldId;
      prevSekaiState = nowOn;
      prevWorldId = nowWorld;

      if (justTurnedOn || changedWorld) {
        triggerUntitledFlash();
      }
      if (!nowOn && isStampPaintMode) {
        isStampPaintMode = false;
        renderStampPaintBar();
      }
      syncAllImmersion();
    }
  }

  // Theo dõi class/attr của <html> để bắt chính xác lúc bật/tắt SEKAI & đổi thế giới
  var htmlObs = new MutationObserver(onThemeMutation);
  htmlObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-sekai-world'] });

  // Khi tick hoàn thành việc trong lúc bật SEKAI -> tăng Kizuna + kích hoạt SUPER FEVER x2 Xu!
  document.addEventListener('click', function (e) {
    if (!isSekaiOn()) return;
    var chk = e.target && e.target.closest ? e.target.closest('.task-check, .task-card input[type="checkbox"]') : null;
    if (!chk) return;
    var host = getHostState();
    var today = getSelectedDateSafe();
    var beforeDone = (Array.isArray(host.tasks) ? host.tasks : []).filter(function (t) { return t && t.date === today && t.done; }).length;
    setTimeout(function () {
      var afterDone = (Array.isArray(host.tasks) ? host.tasks : []).filter(function (t) { return t && t.date === today && t.done; }).length;
      if (afterDone > beforeDone) {
        im.kizunaXp += 4;
        if (im.superFeverCharges > 0) {
          im.superFeverCharges -= 1;
          host.coins = (Number(host.coins) || 0) + 15;
          saveHost();
          renderHost();
          playImSfx('fever');
          safeToast('⚡ SUPER FEVER! Thưởng nóng thêm +15 xu & +4 tim Kizuna!');
        }
        saveData();
        renderMainSekaiMascot();
      }
    }, 110);
  }, false);

  function syncAllImmersion() {
    renderMainSekaiMascot();
    mountSekaiUtilityTrayIcons();
    syncBottomShopButton();
    applyCalendarStamps();
    if (isSekaiOn()) ensureCursorCanvas();
  }

  if (typeof window.renderAll === 'function') {
    var prevRA = window.renderAll;
    window.renderAll = function () {
      prevRA();
      applyCalendarStamps();
      renderMainSekaiMascot();
      mountSekaiUtilityTrayIcons();
      syncBottomShopButton();
    };
  }

  var bodyTimer = null;
  var bodyObs = new MutationObserver(function (muts) {
    var relevant = muts.some(function (m) {
      var t = m.target;
      return t && t.nodeType === 1 && !t.closest('#sekaiImmersionModal, #sekaiCursorCanvas, #sekaiUntitledFlash, #sekaiMascotStage');
    });
    if (!relevant) return;
    clearTimeout(bodyTimer);
    bodyTimer = setTimeout(function () {
      mountSekaiUtilityTrayIcons();
      syncBottomShopButton();
      applyCalendarStamps();
    }, 220);
  });
  bodyObs.observe(document.body, { childList: true, subtree: true });

  window.addEventListener('resize', resizeCursorCanvas, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = document.getElementById('sekaiImmersionModal');
      if (m) m.classList.remove('open');
      if (isStampPaintMode) {
        isStampPaintMode = false;
        renderStampPaintBar();
      }
    }
  });

  window.InkDaySekaiImmersion = {
    version: '1.0',
    openWardrobe: function () { openImmersionModal('wardrobe'); },
    openStamps: function () { openImmersionModal('stamps'); },
    openGacha: function () { openImmersionModal('gacha'); }
  };

  function boot() {
    injectStyles();
    syncAllImmersion();
    setTimeout(syncAllImmersion, 450);
    setTimeout(syncAllImmersion, 1500);
    setTimeout(syncAllImmersion, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
