/* ============================================================================
   INKDAY × PROJECT SEKAI: COMPLETE STAGE OVERHAUL PACK v1.0
   File riêng: sekai-stage-overhaul.js (gắn ngay sau sekai-theme-addon.js)

   ĐỒNG BỘ TOÀN DIỆN 100% GIAO DIỆN, LINH VẬT, RÊ CHUỘT & VẬN HÀNH COLORFUL STAGE:
   1. Linh vật chính (.mascot-card) lột xác hoàn toàn sang 6 nhân vật Colorful Stage
      (Hatsune Miku, Empty Miku 25:00, Kagamine Rin, Otori Emu, Yoisaki Kanade,
      Akiyama Mizuki) — chuẩn nét Chibi Anime Illustration + Flat Cartoon +
      Cel Shading + Soft Hand-Drawn Colored Lineart + Die-cut White Sticker!
   2. Tủ Đồ SEKAI (🎀 Tủ SEKAI): Đổi nhân vật chính, chọn cặp Chibi ngồi góc Lịch,
      Mix & Match 8 phụ kiện sân khấu (tai nghe, nơ, kẹp sao, vương miện, micro,
      tai mèo, hào quang pha lê, cánh thiên thần), đổi màu trang phục & thả PNG riêng.
      Đồng bộ trực tiếp nút "Tủ Đồ" dưới thanh đáy khi bật SEKAI (vẫn có lối về Tủ gốc).
   3. Rê chuột & Phản hồi chuẩn Project SEKAI:
      - Con trỏ chuột Prism Pastel & Ngôi Sao 4 cánh riêng khi bật SEKAI.
      - Vệt sao 4 cánh & mảnh pha lê trượt mượt theo con trỏ (60fps canvas).
      - Sóng Note-Tap (vòng tròn + hình thoi ánh sáng) bung ra mỗi cú chạm/click.
      - Toàn bộ nút bấm & thẻ đồng bộ hiệu ứng hover ánh sáng + nảy lò xo + font bo tròn
        (chặn sạch lỗi rò font Pixel khi đang bật Pixel 100%).
   4. Tích hợp gọn 100% icon SEKAI vào khay Tiện ích (#tidyItems):
      - Thanh đổi Theme phía trên chỉ giữ đúng thanh chọn Thế giới gọn gàng.
      - Khay Tiện ích hiện trọn bộ icon SEKAI: 🎀 Tủ SEKAI, 💎 Gacha 4★, 🌟 10 Icon,
        🏷️ Stamp Lịch, 🎵 Nhạc SEKAI (tự ẩn hoàn toàn khi quay về InkDay gốc).
   5. Cơ chế vận hành chuẩn game Project SEKAI:
      - Chuyển cảnh "Chạm vào Untitled bước vào SEKAI" (ánh sáng trắng + pha lê vỡ).
      - Gacha Pha Lê có màn lật kèo Fake-out 4★ (vàng 3★ nứt vỡ tung cầu vồng 4★) +
        Mảnh Ước Nguyện (Wish Pieces) đổi trực tiếp đồ hiếm không lo lệch rate!
      - Kho 8 Stamp PJSK đóng trực tiếp lên từng ô ngày trên Lịch tháng.
      - Area Conversation đối đáp 2–3 lượt giữa 2 bé + Kizuna Rank (cấp thân thiết đôi).
      - SUPER FEVER (x2 xu cho việc kế tiếp sau khi hoàn thành Focus) + Nhạc nền 5 SEKAI
        Web Audio + Sự kiện ẩn 25:00 Nightcord (00:30–02:30).
      - Xuất/Nhập gói sao lưu tiến độ SEKAI JSON chống mất dữ liệu.
   Chuẩn ES2017 sạch 100% cho Safari iOS & Desktop, chống nạp trùng.
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_SEKAI_OVERHAUL_V1__) return;
  if (!document.querySelector('.app-shell')) return;
  window.__INKDAY_SEKAI_OVERHAUL_V1__ = true;

  var PACK_KEY = 'inkday_sekai_overhaul_v1';
  var BASE_KEY = 'inkday_sekai_v2';

  /* --------------------------------------------------------------------------
     1. DANH MỤC 6 NHÂN VẬT COLORFUL STAGE, PHỤ KIỆN, STAMP & 10 PROFILE ICONS
     -------------------------------------------------------------------------- */
  var SEKAI_CHARS = [
    {
      id: 'miku', name: 'Hatsune Miku', unit: 'VIRTUAL SINGER', badge: '01',
      line: '#4A4E69', hairTop: '#8FF4EA', hairMid: '#4ED4C8', hairTip: '#FF94C8', hairShade: '#34AFA8', hl: '#EAFFFD',
      eyeTop: '#2E466E', eyeMid: '#3EC9C1', eyeBot: '#C9FFF9',
      outfit: '#455073', outfitSub: '#2F3857', tie: '#4ED4C8', accent: '#FF73B5', accent2: '#FFE36E',
      style: 'miku', bg: '#DFF9F6'
    },
    {
      id: 'empty_miku', name: 'Miku (25:00)', unit: 'EMPTY SEKAI', badge: '25',
      line: '#555270', hairTop: '#F8F9FF', hairMid: '#DDE4F7', hairTip: '#C6B8FC', hairShade: '#AEB8DC', hl: '#FFFFFF',
      eyeTop: '#4A5582', eyeMid: '#86C9F7', eyeBot: '#E8F6FF',
      outfit: '#FFFFFF', outfitSub: '#E2E7FA', tie: '#98B7F5', accent: '#C4B5FD', accent2: '#93C5FD',
      style: 'empty_miku', bg: '#EEF1FF'
    },
    {
      id: 'rin', name: 'Kagamine Rin', unit: 'STAGE SEKAI', badge: '02',
      line: '#6E5649', hairTop: '#FFF394', hairMid: '#FFD95A', hairTip: '#FFB36B', hairShade: '#E6B43C', hl: '#FFFDE0',
      eyeTop: '#355A96', eyeMid: '#58B6F5', eyeBot: '#D6F2FF',
      outfit: '#FFFFFF', outfitSub: '#FFF3B8', tie: '#FFD95A', accent: '#FFFFFF', accent2: '#FF8A65',
      style: 'rin', bg: '#FFFBE0'
    },
    {
      id: 'emu', name: 'Otori Emu', unit: 'WONDERLANDS', badge: '★',
      line: '#6E4860', hairTop: '#FFC7E0', hairMid: '#FF8FC0', hairTip: '#FFD978', hairShade: '#E56C9E', hl: '#FFF2F8',
      eyeTop: '#753963', eyeMid: '#FF6FA8', eyeBot: '#FFD9EB',
      outfit: '#FFF2A8', outfitSub: '#FFCCE2', tie: '#6EE7B7', accent: '#FF75B5', accent2: '#FFF07C',
      style: 'emu', bg: '#FFF0F7'
    },
    {
      id: 'kanade', name: 'Yoisaki Kanade', unit: 'NIGHTCORD 25:00', badge: '♪',
      line: '#535773', hairTop: '#ECEFF9', hairMid: '#CFD9EE', hairTip: '#A5B8E0', hairShade: '#9FAECB', hl: '#FFFFFF',
      eyeTop: '#3B4973', eyeMid: '#7BA5DF', eyeBot: '#DCEBFF',
      outfit: '#39405E', outfitSub: '#FFFFFF', tie: '#93C5FD', accent: '#A5B4FC', accent2: '#E0E7FF',
      style: 'kanade', bg: '#ECF2FF'
    },
    {
      id: 'mizuki', name: 'Akiyama Mizuki', unit: 'NIGHTCORD 25:00', badge: '🎀',
      line: '#664B63', hairTop: '#FFD1E6', hairMid: '#F59CC4', hairTip: '#C99BF5', hairShade: '#D678A6', hl: '#FFF2F9',
      eyeTop: '#6B3D5E', eyeMid: '#F48FB1', eyeBot: '#FFE0EC',
      outfit: '#4A3F5C', outfitSub: '#FFD6EA', tie: '#FF85BD', accent: '#FF7EB6', accent2: '#FDE047',
      style: 'mizuki', bg: '#FDF0F8'
    }
  ];

  var ACCESSORIES = [
    { id: 'hairpin',    name: 'Kẹp Sao 5th',       icon: '⭐', price: 0,  wish: 0  },
    { id: 'headphones', name: 'Tai Nghe Idol',     icon: '🎧', price: 0,  wish: 0  },
    { id: 'ribbon',     name: 'Nơ Pastel To',      icon: '🎀', price: 0,  wish: 0  },
    { id: 'mic',        name: 'Micro Sân Khấu',    icon: '🎤', price: 35, wish: 12 },
    { id: 'crown',      name: 'Vương Miện Idol',   icon: '👑', price: 45, wish: 15 },
    { id: 'catears',    name: 'Tai Mèo Kawaii',    icon: '🐱', price: 40, wish: 14 },
    { id: 'halo',       name: 'Hào Quang Pha Lê',  icon: '💠', price: 55, wish: 18 },
    { id: 'wings',      name: 'Cánh Thiên Thần',   icon: '🪽', price: 65, wish: 20 }
  ];

  var OUTFIT_STYLES = [
    { id: 'default',   name: 'Mặc định Char',  c1: null,      c2: null      },
    { id: 'pastel',    name: '5th Anniv Pink', c1: '#FFD1E8', c2: '#B8E8FF' },
    { id: 'night25',   name: 'Nightcord 25:00',c1: '#2F3454', c2: '#9FA8DA' },
    { id: 'wonder',    name: 'Showtime Gold',  c1: '#FFF099', c2: '#FF85B8' },
    { id: 'vivid',     name: 'Vivid Street',   c1: '#38BDF8', c2: '#F472B6' }
  ];

  var PJSK_STAMPS = [
    { id: 'st-wonderhoy', text: 'Wonderhoy!',  sub: '★',  charId: 'emu',        bg: '#FFF0F7', border: '#FF75B5', free: true,  wish: 0  },
    { id: 'st-fc',        text: 'FULL COMBO!', sub: '♪',  charId: 'miku',       bg: '#DFF9F6', border: '#3EC9C1', free: true,  wish: 0  },
    { id: 'st-help',      text: 'Cứu tui...',  sub: '💦', charId: 'kanade',     bg: '#ECF2FF', border: '#7BA5DF', free: true,  wish: 0  },
    { id: 'st-matcha',    text: 'Nghỉ Matcha', sub: '🍵', charId: 'rin',        bg: '#FFFBE0', border: '#F59E0B', free: true,  wish: 0  },
    { id: 'st-2500',      text: '25:00 ngủ đi',sub: '🌙', charId: 'empty_miku', bg: '#EEF1FF', border: '#93C5FD', free: false, wish: 10 },
    { id: 'st-slay',      text: 'Đỉnh nóc!!',  sub: '✨', charId: 'mizuki',     bg: '#FDF0F8', border: '#EC4899', free: false, wish: 10 },
    { id: 'st-fight',     text: 'Chiến tiếp!', sub: '🔥', charId: 'miku',       bg: '#FFE8F3', border: '#FF5DA2', free: false, wish: 12 },
    { id: 'st-sleepy',    text: 'Hết pin rùi', sub: '💤', charId: 'kanade',     bg: '#F3EEFF', border: '#A78BFA', free: false, wish: 12 }
  ];

  var PROFILE_PACK_10 = [
    { id: 'p0', charId: 'miku',       tag: 'MIKU // 01',  expr: 'smile', bg: '#DDF8F5' },
    { id: 'p1', charId: 'empty_miku', tag: '25:00 // 02', expr: 'calm',  bg: '#EDF0FF' },
    { id: 'p2', charId: 'rin',        tag: 'RIN // 03',   expr: 'wink',  bg: '#FFF8D6' },
    { id: 'p3', charId: 'emu',        tag: 'EMU // 04',   expr: 'laugh', bg: '#FFEAF4' },
    { id: 'p4', charId: 'kanade',     tag: 'KANA // 05',  expr: 'calm',  bg: '#E8F1FF' },
    { id: 'p5', charId: 'mizuki',     tag: 'MIZU // 06',  expr: 'wink',  bg: '#FCEBF6' },
    { id: 'p6', charId: 'miku',       tag: 'STAGE // 07', expr: 'star',  bg: '#E2F5FF' },
    { id: 'p7', charId: 'emu',        tag: 'SHOW // 08',  expr: 'star',  bg: '#FFF3D9' },
    { id: 'p8', charId: 'rin',        tag: 'GOLD // 09',  expr: 'laugh', bg: '#FFF4E6' },
    { id: 'p9', charId: 'mizuki',     tag: 'PRISM // 10', expr: 'smile', bg: '#F2ECFF' }
  ];

  var DUO_TITLES = [
    { id: 't-debut',   text: 'Tân Binh Sân Khấu SEKAI', stars: 2, r4: false, c1: '#FFFDF7', c2: '#FFE9F5' },
    { id: 't-sniper',  text: 'Chiến Thần Sát Giờ',      stars: 3, r4: false, c1: '#E0F7FA', c2: '#FCE7F3' },
    { id: 't-prism',   text: 'Người Giữ Mảnh Pha Lê',   stars: 4, r4: true,  c1: '#FEF08A', c2: '#BAE6FD' },
    { id: 't-2500',    text: 'Cú Đêm 25:00 Empty',      stars: 4, r4: true,  c1: '#DDD6FE', c2: '#BAE6FD' },
    { id: 't-fc',      text: 'Idol Sổ Tay Full Combo',  stars: 4, r4: true,  c1: '#FBCFE8', c2: '#FEF08A' },
    { id: 't-wonder',  text: 'Wonderhoy! Toàn Năng',    stars: 4, r4: true,  c1: '#FFD1E8', c2: '#A7F3D0' },
    { id: 't-kizuna',  text: 'Cặp Đôi Kizuna Sân Khấu', stars: 4, r4: true,  c1: '#99F6E4', c2: '#FBCFE8' }
  ];

  /* --------------------------------------------------------------------------
     2. QUẢN LÝ STATE ĐỘC LẬP & AN TOÀN
     -------------------------------------------------------------------------- */
  function createDefaultPack() {
    return {
      mainChar: 'miku',
      cornerChars: ['miku', 'empty_miku'],
      outfit: 'default',
      equippedAcc: ['hairpin'],
      ownedAcc: ['hairpin', 'headphones', 'ribbon'],
      customMainImg: null,
      customCornerImgs: [null, null],
      customIcons: {},
      iconExprs: {},
      holoSlots: { 0: true, 3: true, 6: true },
      wishPieces: 15,
      ownedStamps: ['st-wonderhoy', 'st-fc', 'st-help', 'st-matcha'],
      calendarStamps: {}, // { 'YYYY-MM-DD': 'st-wonderhoy' }
      kizunaXp: 12,
      superFeverReady: false,
      ambientMusicOn: false,
      lastFreePullDate: '',
      lastNightcordDate: '',
      equippedTitles: ['t-debut', 't-prism'],
      unlockedTitles: ['t-debut', 't-sniper', 't-prism'],
      pomoMinutes: 25,
      lightstickColor: '#4ED4C8'
    };
  }

  function loadPack() {
    var def = createDefaultPack();
    try {
      var raw = localStorage.getItem(PACK_KEY);
      if (!raw) return def;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return def;
      if (SEKAI_CHARS.some(function (c) { return c.id === p.mainChar; })) def.mainChar = p.mainChar;
      if (Array.isArray(p.cornerChars) && p.cornerChars.length === 2) def.cornerChars = p.cornerChars;
      if (typeof p.outfit === 'string') def.outfit = p.outfit;
      if (Array.isArray(p.equippedAcc)) def.equippedAcc = p.equippedAcc;
      if (Array.isArray(p.ownedAcc)) def.ownedAcc = p.ownedAcc;
      if (typeof p.customMainImg === 'string') def.customMainImg = p.customMainImg;
      if (Array.isArray(p.customCornerImgs) && p.customCornerImgs.length === 2) def.customCornerImgs = p.customCornerImgs;
      if (p.customIcons && typeof p.customIcons === 'object') def.customIcons = p.customIcons;
      if (p.iconExprs && typeof p.iconExprs === 'object') def.iconExprs = p.iconExprs;
      if (p.holoSlots && typeof p.holoSlots === 'object') def.holoSlots = p.holoSlots;
      def.wishPieces = Math.max(0, Math.floor(Number(p.wishPieces) || 0));
      if (Array.isArray(p.ownedStamps)) def.ownedStamps = p.ownedStamps;
      if (p.calendarStamps && typeof p.calendarStamps === 'object') def.calendarStamps = p.calendarStamps;
      def.kizunaXp = Math.max(0, Math.floor(Number(p.kizunaXp) || 0));
      def.superFeverReady = Boolean(p.superFeverReady);
      if (typeof p.lastFreePullDate === 'string') def.lastFreePullDate = p.lastFreePullDate;
      if (typeof p.lastNightcordDate === 'string') def.lastNightcordDate = p.lastNightcordDate;
      if (Array.isArray(p.equippedTitles) && p.equippedTitles.length === 2) def.equippedTitles = p.equippedTitles;
      if (Array.isArray(p.unlockedTitles)) def.unlockedTitles = p.unlockedTitles;
      if (Number(p.pomoMinutes) > 0) def.pomoMinutes = Number(p.pomoMinutes);
      if (typeof p.lightstickColor === 'string') def.lightstickColor = p.lightstickColor;
    } catch (_) {}
    return def;
  }

  var pack = loadPack();

  function savePack() {
    try {
      localStorage.setItem(PACK_KEY, JSON.stringify(pack));
      return true;
    } catch (_) {
      safeToast('⚠️ Bộ nhớ trình duyệt gần đầy — hãy bấm khôi phục bớt ảnh tải lên nha!');
      return false;
    }
  }

  function isSekaiOn() {
    return document.documentElement.classList.contains('sekai-active');
  }

  function getWorldId() {
    return document.documentElement.getAttribute('data-sekai-world') || 'stage';
  }

  function getCharById(id) {
    return SEKAI_CHARS.find(function (c) { return c.id === id; }) || SEKAI_CHARS[0];
  }

  function escHtml(str) {
    return String(str === null || typeof str === 'undefined' ? '' : str)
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

  function safeSaveHost() {
    try {
      if (typeof saveState === 'function') saveState();
      else if (typeof window.saveState === 'function') window.saveState();
    } catch (_) {}
  }

  function safeRenderHost() {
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

  function getTodayStats() {
    var st = getHostState();
    var day = getSelectedDateSafe();
    var all = Array.isArray(st.tasks) ? st.tasks : [];
    var list = all.filter(function (t) { return t && t.date === day; });
    var done = list.filter(function (t) { return t.done; }).length;
    var pct = list.length ? Math.round((done / list.length) * 100) : 0;
    var rank = 'C';
    if (list.length > 0 && done === list.length) rank = 'S';
    else if (pct >= 70) rank = 'A';
    else if (pct >= 35) rank = 'B';
    return { day: day, list: list, done: done, total: list.length, pct: pct, rank: rank };
  }

  /* --------------------------------------------------------------------------
     3. ÂM THANH SYNTH + NHẠC NỀN 5 SEKAI (WEB AUDIO API)
     -------------------------------------------------------------------------- */
  var audioCtx = null;
  var ambientTimer = null;
  var ambientStep = 0;

  function ensureAudio() {
    try {
      var st = getHostState();
      if (st && st.soundOn === false) return null;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (_) { return null; }
  }

  function playPjskSfx(kind) {
    var ac = ensureAudio();
    if (!ac) return;
    try {
      var now = ac.currentTime;
      var n = function (f, d, dur, t, v) {
        var o = ac.createOscillator();
        var g = ac.createGain();
        o.type = t || 'triangle';
        o.frequency.setValueAtTime(f, now + d);
        g.gain.setValueAtTime(0.0001, now + d);
        g.gain.linearRampToValueAtTime(v || 0.04, now + d + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + d + (dur || 0.2));
        o.connect(g); g.connect(ac.destination);
        o.start(now + d); o.stop(now + d + (dur || 0.2) + 0.02);
      };
      if (kind === 'untitled') {
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach(function (f, i) {
          n(f, i * 0.045, 0.55, 'sine', 0.036);
        });
      } else if (kind === 'tap') {
        n(880, 0, 0.07, 'sine', 0.026);
        n(1318.5, 0.02, 0.08, 'sine', 0.02);
      } else if (kind === 'fakeout') {
        n(587.33, 0, 0.22, 'triangle', 0.042);
        n(740, 0.14, 0.22, 'triangle', 0.042);
        // Crack & Rainbow!
        [880, 1046.5, 1318.5, 1567.98, 2093].forEach(function (f, i) {
          n(f, 0.58 + i * 0.055, 0.42, 'triangle', 0.046);
        });
      } else if (kind === 'gold') {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          n(f, i * 0.07, 0.28, 'triangle', 0.04);
        });
      } else if (kind === 'stamp') {
        n(220, 0, 0.09, 'triangle', 0.06);
        n(660, 0.02, 0.12, 'sine', 0.035);
      } else if (kind === 'fever') {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
          n(f, i * 0.055, 0.35, 'triangle', 0.045);
        });
      }
    } catch (_) {}
  }

  function syncAmbientMusic() {
    clearInterval(ambientTimer);
    ambientTimer = null;
    if (!pack.ambientMusicOn || !isSekaiOn()) return;

    var scales = {
      stage:      [523.25, 659.25, 783.99, 987.77, 1046.5, 783.99],
      school:     [440, 523.25, 659.25, 783.99, 659.25, 587.33],
      empty:      [329.63, 392.0, 493.88, 587.33, 493.88, 392.0],
      wonderland: [587.33, 739.99, 880, 1174.66, 880, 739.99],
      street:     [392.0, 466.16, 587.33, 698.46, 587.33, 466.16]
    };
    ambientTimer = setInterval(function () {
      if (document.hidden || !pack.ambientMusicOn || !isSekaiOn()) return;
      var ac = ensureAudio();
      if (!ac) return;
      var w = getWorldId();
      var notes = scales[w] || scales.stage;
      var freq = notes[ambientStep % notes.length];
      ambientStep += 1;
      try {
        var now = ac.currentTime;
        var o = ac.createOscillator();
        var g = ac.createGain();
        o.type = w === 'empty' ? 'sine' : 'triangle';
        o.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.016, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        o.connect(g); g.connect(ac.destination);
        o.start(now); o.stop(now + 0.9);
      } catch (_) {}
    }, 920);
  }

  /* --------------------------------------------------------------------------
     4. HỆ THỐNG NÉT VẼ CHIBI ANIME ILLUSTRATION CHUẨN COLORFUL STAGE!
        Flat Cartoon + Cel Shading + Soft Colored Lineart + Die-cut White Sticker
     -------------------------------------------------------------------------- */
  function buildAccessoriesSvg(accList, lineCol) {
    if (!Array.isArray(accList) || !accList.length) return { back: '', front: '' };
    var back = '';
    var front = '';

    if (accList.indexOf('wings') !== -1) {
      back +=
        '<path d="M46 92 C14 74, 8 106, 26 116 C18 122, 30 128, 46 114 Z" fill="#FFFFFF" stroke="' + lineCol + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M98 92 C130 74, 136 106, 118 116 C126 122, 114 128, 98 114 Z" fill="#FFFFFF" stroke="' + lineCol + '" stroke-width="1.8" stroke-linejoin="round"/>';
    }
    if (accList.indexOf('halo') !== -1) {
      front +=
        '<ellipse cx="72" cy="11" rx="22" ry="5.5" fill="none" stroke="#7DD3FC" stroke-width="3.2"/>' +
        '<ellipse cx="72" cy="11" rx="22" ry="5.5" fill="none" stroke="#FFFFFF" stroke-width="1.2"/>' +
        '<path d="M97 8 L99 4 L101 8 L105 10 L101 12 L99 16 L97 12 L93 10 Z" fill="#FFF08A"/>';
    }
    if (accList.indexOf('crown') !== -1) {
      front +=
        '<path d="M56 22 L59 10 L67 16 L72 7 L77 16 L85 10 L88 22 Z" fill="#FFE066" stroke="' + lineCol + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<circle cx="72" cy="17" r="2.2" fill="#FF73B5"/>';
    }
    if (accList.indexOf('catears') !== -1) {
      front +=
        '<path d="M42 29 L38 11 L54 22 Z" fill="#FFFFFF" stroke="' + lineCol + '" stroke-width="1.9" stroke-linejoin="round"/>' +
        '<path d="M43 26 L41 16 L50 22 Z" fill="#FFB3D6"/>' +
        '<path d="M102 29 L106 11 L90 22 Z" fill="#FFFFFF" stroke="' + lineCol + '" stroke-width="1.9" stroke-linejoin="round"/>' +
        '<path d="M101 26 L103 16 L94 22 Z" fill="#FFB3D6"/>';
    }
    if (accList.indexOf('headphones') !== -1) {
      front +=
        '<path d="M35 55 C35 16, 109 16, 109 55" fill="none" stroke="#4ED4C8" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M35 55 C35 16, 109 16, 109 55" fill="none" stroke="' + lineCol + '" stroke-width="1.4" stroke-linecap="round"/>' +
        '<rect x="29" y="51" width="10" height="17" rx="5" fill="#FF73B5" stroke="' + lineCol + '" stroke-width="1.8"/>' +
        '<rect x="105" y="51" width="10" height="17" rx="5" fill="#FF73B5" stroke="' + lineCol + '" stroke-width="1.8"/>';
    }
    if (accList.indexOf('hairpin') !== -1) {
      front +=
        '<path d="M90 30 L92.2 35 L97.5 35.5 L93.4 39 L94.5 44.2 L90 41.3 L85.5 44.2 L86.6 39 L82.5 35.5 L87.8 35 Z" fill="#FFF08A" stroke="' + lineCol + '" stroke-width="1.5" stroke-linejoin="round"/>';
    }
    if (accList.indexOf('ribbon') !== -1) {
      front +=
        '<path d="M72 22 L58 14 L60 27 Z M72 22 L86 14 L84 27 Z" fill="#FF85C0" stroke="' + lineCol + '" stroke-width="1.7" stroke-linejoin="round"/>' +
        '<circle cx="72" cy="22" r="3.4" fill="#FFF08A" stroke="' + lineCol + '" stroke-width="1.5"/>';
    }
    if (accList.indexOf('mic') !== -1) {
      front +=
        '<path d="M104 102 L117 86" stroke="' + lineCol + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<circle cx="119" cy="83" r="6.5" fill="#5EEAD4" stroke="' + lineCol + '" stroke-width="1.8"/>' +
        '<path d="M115 80 L123 86" stroke="#FFFFFF" stroke-width="1.4"/>';
    }
    return { back: back, front: front };
  }

  function buildPjskChibiFullSvg(charId, uidSuffix, opts) {
    var c = getCharById(charId);
    var o = opts || {};
    var expr = o.expr || 'smile';
    var acc = o.accessories || [];
    var outfitObj = OUTFIT_STYLES.find(function (x) { return x.id === (o.outfit || 'default'); }) || OUTFIT_STYLES[0];
    var dressMain = outfitObj.c1 || c.outfit;
    var dressSub = outfitObj.c2 || c.outfitSub;
    var uid = 'pjc_' + charId + '_' + uidSuffix;
    var ln = c.line;
    var tilt = typeof o.tilt === 'number' ? o.tilt : 0;

    // 1. Kiểu tóc riêng biệt rõ ràng cho từng nhân vật (không dùng chung 1 khối!)
    var hairBackSil = '';
    var hairBack = '';
    var hairFront = '';
    var charHairProp = '';

    if (c.style === 'miku') {
      hairBackSil =
        '<path d="M40 38 C12 42, 4 82, 16 122 C26 116, 34 94, 39 68 Z"/>' +
        '<path d="M104 38 C132 42, 140 82, 128 122 C118 116, 110 94, 105 68 Z"/>';
      hairBack =
        '<path d="M40 39 C13 43, 5 82, 17 120 C27 113, 35 92, 40 67 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M22 68 C16 86, 16 105, 19 116 C27 107, 33 90, 36 72 Z" fill="' + c.hairShade + '" opacity="0.32"/>' +
        '<path d="M104 39 C131 43, 139 82, 127 120 C117 113, 109 92, 104 67 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M122 68 C128 86, 128 105, 125 116 C117 107, 111 90, 108 72 Z" fill="' + c.hairShade + '" opacity="0.32"/>';
      // Kẹp tóc vuông đặc trưng Hatsune Miku
      charHairProp =
        '<rect x="30" y="34" width="11" height="10" rx="2.5" transform="rotate(-14 35 39)" fill="#36394F" stroke="' + c.accent + '" stroke-width="2"/>' +
        '<rect x="103" y="34" width="11" height="10" rx="2.5" transform="rotate(14 108 39)" fill="#36394F" stroke="' + c.accent + '" stroke-width="2"/>';
      hairFront =
        '<path d="M38 56 C36 22, 56 14, 72 15 C88 14, 108 22, 106 56 C104 68, 100 77, 97 82 C99 66, 97 54, 92 45 C88 55, 83 60, 78 63 C80 53, 77 45, 72 40 C70 52, 66 59, 60 63 C61 52, 59 44, 54 41 C51 50, 48 56, 44 60 C43 54, 43 50, 43 46 C41 58, 43 70, 46 82 C42 76, 39 67, 38 56 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2" stroke-linejoin="round"/>';
    } else if (c.style === 'empty_miku') {
      hairBackSil =
        '<path d="M40 40 C16 50, 11 92, 23 124 C34 114, 40 94, 43 70 Z"/>' +
        '<path d="M104 40 C128 50, 133 92, 121 124 C110 114, 104 94, 101 70 Z"/>';
      hairBack =
        '<path d="M41 41 C18 51, 13 92, 24 122 C35 112, 41 92, 44 69 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="1.9" stroke-linejoin="round"/>' +
        '<path d="M103 41 C126 51, 131 92, 120 122 C109 112, 103 92, 100 69 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="1.9" stroke-linejoin="round"/>';
      hairFront =
        '<path d="M38 56 C36 22, 56 14, 72 15 C88 14, 108 22, 106 56 C104 70, 101 82, 98 88 C99 68, 97 54, 91 45 C86 58, 80 65, 74 68 C75 55, 72 46, 67 42 C64 54, 59 61, 53 64 C54 53, 52 46, 48 44 C45 55, 44 68, 46 86 C42 78, 39 68, 38 56 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="1.9" stroke-linejoin="round"/>';
    } else if (c.style === 'rin') {
      hairBackSil =
        '<path d="M34 52 C26 74, 30 94, 44 96 L100 96 C114 94, 118 74, 110 52 Z"/>' +
        '<path d="M72 20 L48 6 L55 28 Z M72 20 L96 6 L89 28 Z"/>';
      hairBack =
        '<path d="M35 52 C28 74, 32 93, 45 95 L99 95 C112 93, 116 74, 109 52 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2" stroke-linejoin="round"/>';
      // Nơ trắng to tai thỏ đặc trưng của Rin
      charHairProp =
        '<path d="M72 21 L47 5 L55 27 Z M72 21 L97 5 L89 27 Z" fill="#FFFFFF" stroke="' + ln + '" stroke-width="1.9" stroke-linejoin="round"/>' +
        '<circle cx="72" cy="21" r="4" fill="#FFD95A" stroke="' + ln + '" stroke-width="1.6"/>';
      hairFront =
        '<path d="M37 56 C36 22, 55 14, 72 15 C89 14, 108 22, 107 56 C105 68, 102 77, 98 83 C99 66, 96 53, 90 46 C86 55, 81 59, 76 62 C76 52, 73 45, 68 41 C65 51, 61 57, 55 60 C55 51, 53 45, 48 44 C45 53, 44 66, 46 82 C42 75, 38 66, 37 56 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2" stroke-linejoin="round"/>';
    } else if (c.style === 'emu') {
      hairBackSil =
        '<path d="M32 50 C23 70, 29 90, 44 94 L100 94 C115 90, 121 70, 112 50 Z"/>' +
        '<path d="M70 17 C76 4, 88 8, 81 19"/>';
      hairBack =
        '<path d="M33 50 C25 69, 30 89, 45 93 L99 93 C114 89, 119 69, 111 50 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M70 18 C75 5, 88 8, 80 19" stroke="' + ln + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
      charHairProp =
        '<path d="M46 31 L48 35 L52.5 35.5 L49 38.5 L50 42.5 L46 40 L42 42.5 L43 38.5 L39.5 35.5 L44 35 Z" fill="#FFF07C" stroke="' + ln + '" stroke-width="1.3"/>';
      hairFront =
        '<path d="M37 56 C36 22, 56 14, 72 15 C88 14, 108 22, 107 56 C105 66, 102 74, 98 79 C99 63, 96 52, 90 45 C86 53, 81 58, 76 60 C77 51, 74 44, 69 40 C66 50, 62 56, 56 59 C57 50, 54 44, 49 43 C46 51, 44 63, 46 78 C42 72, 38 64, 37 56 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2" stroke-linejoin="round"/>';
    } else if (c.style === 'kanade') {
      hairBackSil = '<path d="M36 44 C26 76, 26 112, 36 128 L108 128 C118 112, 118 76, 108 44 Z"/>';
      hairBack =
        '<path d="M37 45 C28 76, 28 110, 38 126 L106 126 C116 110, 116 76, 107 45 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="1.9" stroke-linejoin="round"/>';
      hairFront =
        '<path d="M38 56 C36 22, 56 14, 72 15 C88 14, 108 22, 106 56 C104 72, 102 86, 99 95 C100 72, 98 55, 92 45 C87 58, 82 65, 76 68 C76 55, 73 46, 68 42 C65 55, 60 63, 54 67 C54 54, 52 46, 48 45 C45 57, 44 74, 46 94 C42 84, 39 70, 38 56 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="1.9" stroke-linejoin="round"/>';
    } else {
      // Mizuki: side ponytail bồng bềnh bên phải + nơ hồng lớn
      hairBackSil =
        '<path d="M100 34 C132 38, 138 78, 124 114 C112 106, 105 88, 101 66 Z"/>' +
        '<path d="M35 50 C28 72, 32 92, 46 96 L98 96 Z"/>';
      hairBack =
        '<path d="M100 35 C130 39, 136 78, 123 112 C112 104, 105 86, 101 65 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M36 50 C29 72, 33 91, 47 95 L97 95 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2"/>';
      charHairProp =
        '<path d="M102 36 L114 28 L112 42 Z M102 36 L93 26 L92 39 Z" fill="#FF7EB6" stroke="' + ln + '" stroke-width="1.7" stroke-linejoin="round"/>';
      hairFront =
        '<path d="M38 56 C36 22, 56 14, 72 15 C88 14, 108 22, 106 56 C104 68, 100 78, 97 84 C98 66, 96 54, 90 45 C86 55, 80 60, 75 63 C76 52, 73 45, 68 41 C65 52, 60 58, 54 62 C55 52, 53 45, 48 43 C45 53, 44 66, 46 83 C42 76, 39 67, 38 56 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2" stroke-linejoin="round"/>';
    }

    // 2. Đôi mắt Anime Cel-Shaded 3 tầng + biểu cảm mềm mại
    var eyes = '';
    var mouth = '<path d="M68 74.5 Q70 77.2 72 75 Q74 77.2 76 74.5" stroke="#7A5268" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
    if (expr === 'laugh' || (expr === 'smile' && c.id === 'emu')) {
      eyes =
        '<path d="M49 62 C52.5 55, 60.5 55, 64 62" stroke="' + ln + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M80 62 C83.5 55, 91.5 55, 95 62" stroke="' + ln + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M48 59 L45 57.5 M96 59 L99 57.5" stroke="' + ln + '" stroke-width="1.8" stroke-linecap="round"/>';
      mouth = '<path d="M67 73 Q72 80 77 73 Z" fill="#FF9EB5" stroke="#7A5268" stroke-width="1.6" stroke-linejoin="round"/>';
    } else if (expr === 'wink') {
      eyes =
        '<path d="M48 57 C52 51.5, 60 51.5, 63.5 57" stroke="' + ln + '" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="56" cy="63" rx="6.4" ry="7.6" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="56" cy="62" rx="3.4" ry="4.4" fill="' + c.eyeTop + '"/>' +
        '<path d="M51.5 67 C54 70, 58 70, 60.5 67" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.9"/>' +
        '<circle cx="53.2" cy="58.6" r="2.6" fill="#FFFFFF"/>' +
        '<circle cx="58.8" cy="66" r="1.2" fill="#FFFFFF"/>' +
        '<path d="M80 62 C83.5 55.5, 91.5 55.5, 95 62" stroke="' + ln + '" stroke-width="2.9" stroke-linecap="round"/>';
    } else if (expr === 'star') {
      eyes =
        '<path d="M48 57 C52 51.5, 60 51.5, 63.5 57" stroke="' + ln + '" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="56" cy="63" rx="6.5" ry="7.8" fill="url(#' + uid + 'E)"/>' +
        '<path d="M56 57.5 L57.5 61.5 L61.5 62 L58.3 64.5 L59.2 68.5 L56 66.2 L52.8 68.5 L53.7 64.5 L50.5 62 L54.5 61.5 Z" fill="#FFF08A"/>' +
        '<circle cx="53" cy="58.4" r="2.2" fill="#FFFFFF"/>' +
        '<path d="M80.5 57 C84 51.5, 92 51.5, 96 57" stroke="' + ln + '" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="88" cy="63" rx="6.5" ry="7.8" fill="url(#' + uid + 'E)"/>' +
        '<path d="M88 57.5 L89.5 61.5 L93.5 62 L90.3 64.5 L91.2 68.5 L88 66.2 L84.8 68.5 L85.7 64.5 L82.5 62 L86.5 61.5 Z" fill="#FFF08A"/>' +
        '<circle cx="85" cy="58.4" r="2.2" fill="#FFFFFF"/>';
      mouth = '<path d="M68 73.5 Q72 78.5 76 73.5 Z" fill="#FFA6BE" stroke="#7A5268" stroke-width="1.5"/>';
    } else {
      eyes =
        '<path d="M48 57 C52 51.5, 60 51.5, 63.5 57" stroke="' + ln + '" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="56" cy="63" rx="6.4" ry="7.6" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="56" cy="62" rx="3.4" ry="4.4" fill="' + c.eyeTop + '"/>' +
        '<path d="M51.5 67 C54 70, 58 70, 60.5 67" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.9"/>' +
        '<circle cx="53.2" cy="58.6" r="2.6" fill="#FFFFFF"/>' +
        '<circle cx="58.8" cy="66" r="1.2" fill="#FFFFFF"/>' +

        '<path d="M80.5 57 C84 51.5, 92 51.5, 96 57" stroke="' + ln + '" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="88" cy="63" rx="6.4" ry="7.6" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="88" cy="62" rx="3.4" ry="4.4" fill="' + c.eyeTop + '"/>' +
        '<path d="M83.5 67 C86 70, 90 70, 92.5 67" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.9"/>' +
        '<circle cx="85.2" cy="58.6" r="2.6" fill="#FFFFFF"/>' +
        '<circle cx="90.8" cy="66" r="1.2" fill="#FFFFFF"/>';
      if (expr === 'calm') {
        mouth = '<path d="M69 75 Q72 77 75 75" stroke="#7A5268" stroke-width="1.8" stroke-linecap="round"/>';
      }
    }

    var accLayers = buildAccessoriesSvg(acc, ln);

    return (
      '<svg viewBox="0 0 144 154" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="' + uid + 'H" x1="20" y1="16" x2="120" y2="120" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="' + c.hairTop + '"/>' +
            '<stop offset="65%" stop-color="' + c.hairMid + '"/>' +
            '<stop offset="100%" stop-color="' + c.hairTip + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + uid + 'E" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + c.eyeTop + '"/>' +
            '<stop offset="56%" stop-color="' + c.eyeMid + '"/>' +
            '<stop offset="100%" stop-color="' + c.eyeBot + '"/>' +
          '</linearGradient>' +
        '</defs>' +

        '<g transform="rotate(' + tilt + ' 72 80)">' +
          // 1. DIE-CUT WHITE STICKER OUTLINE
          '<g stroke="#FFFFFF" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">' +
            hairBackSil +
            '<path d="M39 54 C38 23, 106 23, 105 54 C105 76, 90 88, 72 88 C54 88, 39 76, 39 54 Z"/>' +
            '<path d="M51 86 L93 86 L100 120 L44 120 Z"/>' +
            '<path d="M52 118 L50 137 C50 142, 60 142, 61 137 L63 119 Z"/>' +
            '<path d="M81 119 L83 137 C84 142, 94 142, 94 137 L92 118 Z"/>' +
          '</g>' +

          // 2. PHỤ KIỆN SAU (CÁNH THIÊN THẦN) & TÓC SAU
          accLayers.back +
          hairBack +

          // 3. CHÂN + TẤT + GIÀY CHIBI
          '<path d="M53 118 L51 135 C51 140, 60 140, 61 135 L63 119 Z" fill="#FFFFFF" stroke="' + ln + '" stroke-width="1.9"/>' +
          '<path d="M51 131 C51 140, 60 140, 61 132 Z" fill="' + dressMain + '" stroke="' + ln + '" stroke-width="1.7"/>' +
          '<path d="M81 119 L83 135 C84 140, 93 140, 93 135 L91 118 Z" fill="#FFFFFF" stroke="' + ln + '" stroke-width="1.9"/>' +
          '<path d="M83 132 C84 140, 93 140, 93 131 Z" fill="' + dressMain + '" stroke="' + ln + '" stroke-width="1.7"/>' +

          // 4. TRANG PHỤC ANIME CEL-SHADED + CÀ VẠT / NƠ CỔ
          '<path d="M51 87 L93 87 L100 119 L44 119 Z" fill="' + dressMain + '" stroke="' + ln + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M46 108 L98 108 L100 119 L44 119 Z" fill="' + dressSub + '"/>' +
          '<path d="M57 87 L72 102 L87 87 Z" fill="#FFFFFF" stroke="' + ln + '" stroke-width="1.7" stroke-linejoin="round"/>' +
          '<path d="M72 98 L68 112 L72 115 L76 112 Z" fill="' + c.tie + '" stroke="' + ln + '" stroke-width="1.5" stroke-linejoin="round"/>' +
          // 2 tay dễ thương
          '<path d="M51 91 C42 97, 41 108, 48 112 C52 113, 55 108, 54 101" fill="#FFF4EC" stroke="' + ln + '" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M93 91 C102 97, 103 108, 96 112 C92 113, 89 108, 90 101" fill="#FFF4EC" stroke="' + ln + '" stroke-width="1.9" stroke-linecap="round"/>' +

          // 5. KHUÔN MẶT CHIBI ANIME + CEL SHADOW DƯỚI MÁI
          '<path d="M41 55 C41 30, 103 30, 103 55 C103 75, 90 88, 72 88 C54 88, 41 75, 41 55 Z" fill="#FFF4EC" stroke="' + ln + '" stroke-width="2"/>' +
          '<path d="M43 51 C52 59, 92 59, 101 51 C97 42, 47 42, 43 51 Z" fill="#F2C2BA" opacity="0.38"/>' +

          // 6. MẮT + MÁ HỒNG ANIME (CÓ VẠCH BLUSH NHẸ) + MIỆNG
          eyes +
          '<ellipse cx="47.5" cy="71.5" rx="6" ry="3.2" fill="#FFA4C9" opacity="0.62"/>' +
          '<ellipse cx="96.5" cy="71.5" rx="6" ry="3.2" fill="#FFA4C9" opacity="0.62"/>' +
          '<path d="M45 72 L46.5 70 M48 72.5 L49.5 70.5 M94.5 72.5 L96 70.5 M97.5 72 L99 70" stroke="#FF7CA8" stroke-width="1.1" stroke-linecap="round" opacity="0.7"/>' +
          mouth +

          // 7. TÓC MÁI + HIGHLIGHT ANIME + PHỤ KIỆN NHÂN VẬT & TỦ ĐỒ
          hairFront +
          '<path d="M49 34 Q58 28 66 32 Q72 28 79 32 Q87 28 95 34" stroke="' + c.hl + '" stroke-width="3.2" stroke-linecap="round" opacity="0.88"/>' +
          charHairProp +
          accLayers.front +
        '</g>' +
      '</svg>'
    );
  }

  function buildProfilePeekingSvg(item, idx, exprOverride) {
    var c = getCharById(item.charId);
    var expr = exprOverride || item.expr || 'smile';
    var uid = 'pkic_' + idx;
    var ln = c.line;

    // Phóng to kiểu ló nửa mặt/cận cảnh chuẩn 10 ô 5th Anniversary Profile Icons
    var eyeSvg = '';
    var mouthSvg = '<path d="M45 77 Q47.5 81 50 78 Q52.5 81 55 77" stroke="#7A5268" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    if (expr === 'laugh') {
      eyeSvg =
        '<path d="M21 62 C25 53, 35 53, 39 62" stroke="' + ln + '" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M61 62 C65 53, 75 53, 79 62" stroke="' + ln + '" stroke-width="3.6" stroke-linecap="round"/>';
      mouthSvg = '<path d="M43 76 Q50 84 57 76 Z" fill="#FF9AB4" stroke="#7A5268" stroke-width="2" stroke-linejoin="round"/>';
    } else if (expr === 'wink') {
      eyeSvg =
        '<path d="M21 61 C25 53, 35 53, 39 61" stroke="' + ln + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M60 55 C64 48, 74 48, 78 55" stroke="' + ln + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<ellipse cx="69" cy="62" rx="7.6" ry="9" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="69" cy="60.8" rx="4" ry="5" fill="' + c.eyeTop + '"/>' +
        '<path d="M64 67 C67 70.5, 71 70.5, 74 67" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="65.6" cy="56.8" r="3" fill="#FFFFFF"/>';
    } else if (expr === 'star') {
      eyeSvg =
        '<path d="M22 55 C26 48, 36 48, 40 55" stroke="' + ln + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<ellipse cx="31" cy="62" rx="7.6" ry="9" fill="url(#' + uid + 'E)"/>' +
        '<path d="M31 55.5 L33 60.2 L38 60.8 L34.2 64 L35.2 69 L31 66.2 L26.8 69 L27.8 64 L24 60.8 L29 60.2 Z" fill="#FFF08A"/>' +
        '<path d="M60 55 C64 48, 74 48, 78 55" stroke="' + ln + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<ellipse cx="69" cy="62" rx="7.6" ry="9" fill="url(#' + uid + 'E)"/>' +
        '<path d="M69 55.5 L71 60.2 L76 60.8 L72.2 64 L73.2 69 L69 66.2 L64.8 69 L65.8 64 L62 60.8 L67 60.2 Z" fill="#FFF08A"/>';
    } else {
      eyeSvg =
        '<path d="M22 55 C26 48, 36 48, 40 55" stroke="' + ln + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<ellipse cx="31" cy="62" rx="7.6" ry="9" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="31" cy="60.8" rx="4" ry="5" fill="' + c.eyeTop + '"/>' +
        '<path d="M26 67 C29 70.5, 33 70.5, 36 67" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="27.6" cy="56.8" r="3" fill="#FFFFFF"/>' +
        '<path d="M60 55 C64 48, 74 48, 78 55" stroke="' + ln + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<ellipse cx="69" cy="62" rx="7.6" ry="9" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="69" cy="60.8" rx="4" ry="5" fill="' + c.eyeTop + '"/>' +
        '<path d="M64 67 C67 70.5, 71 70.5, 74 67" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="65.6" cy="56.8" r="3" fill="#FFFFFF"/>';
      if (expr === 'calm') mouthSvg = '<path d="M46 77 Q50 80 54 77" stroke="#7A5268" stroke-width="2.2" stroke-linecap="round"/>';
    }

    var decoProp = '';
    if (c.style === 'rin') {
      decoProp = '<path d="M50 18 L24 3 L32 24 Z M50 18 L76 3 L68 24 Z" fill="#FFFFFF" stroke="' + ln + '" stroke-width="2.2" stroke-linejoin="round"/>';
    } else if (c.style === 'miku') {
      decoProp = '<rect x="8" y="34" width="12" height="10" rx="2.5" transform="rotate(-14 14 39)" fill="#36394F" stroke="#FF73B5" stroke-width="2"/>' +
        '<rect x="80" y="34" width="12" height="10" rx="2.5" transform="rotate(14 86 39)" fill="#36394F" stroke="#FF73B5" stroke-width="2"/>';
    } else if (c.style === 'emu') {
      decoProp = '<path d="M74 24 L76.5 29 L82 29.6 L77.8 33 L79 38.5 L74 35.6 L69 38.5 L70.2 33 L66 29.6 L71.5 29 Z" fill="#FFF07C" stroke="' + ln + '" stroke-width="1.5"/>';
    }

    return (
      '<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="' + uid + 'H" x1="8" y1="8" x2="92" y2="88" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="' + c.hairTop + '"/>' +
            '<stop offset="65%" stop-color="' + c.hairMid + '"/>' +
            '<stop offset="100%" stop-color="' + c.hairTip + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + uid + 'E" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + c.eyeTop + '"/>' +
            '<stop offset="56%" stop-color="' + c.eyeMid + '"/>' +
            '<stop offset="100%" stop-color="' + c.eyeBot + '"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect width="100" height="100" fill="' + (item.bg || c.bg) + '"/>' +
        '<path d="M12 18 L14 12 L16 18 L22 20 L16 22 L14 28 L12 22 L6 20 Z" fill="#FFFFFF" opacity="0.92"/>' +
        '<path d="M84 14 L85.5 10 L87 14 L91 15.5 L87 17 L85.5 21 L84 17 L80 15.5 Z" fill="#FFF08A" opacity="0.9"/>' +
        // Tóc sau tràn góc
        '<path d="M4 50 C0 74, 4 94, 16 100 L84 100 C96 94, 100 74, 96 50 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2.2"/>' +
        // Mặt bầu bĩnh cận cảnh
        '<path d="M14 60 C14 24, 86 24, 86 60 C86 85, 70 96, 50 96 C30 96, 14 85, 14 60 Z" fill="#FFF4EC" stroke="' + ln + '" stroke-width="2.3"/>' +
        '<path d="M16 52 C28 62, 72 62, 84 52 C80 40, 20 40, 16 52 Z" fill="#F2C2BA" opacity="0.38"/>' +
        eyeSvg +
        '<ellipse cx="20" cy="72" rx="6.5" ry="3.5" fill="#FFA4C9" opacity="0.65"/>' +
        '<ellipse cx="80" cy="72" rx="6.5" ry="3.5" fill="#FFA4C9" opacity="0.65"/>' +
        mouthSvg +
        // Tóc mái nhiều tầng sắc nét
        '<path d="M10 60 C9 16, 33 7, 50 8 C67 7, 91 16, 90 60 C88 72, 84 82, 80 88 C82 68, 80 54, 74 44 C70 55, 64 60, 58 63 C60 52, 56 44, 50 39 C47 51, 42 58, 36 62 C38 51, 34 43, 29 41 C26 50, 22 57, 18 61 C17 70, 18 79, 20 88 C15 80, 11 71, 10 60 Z" fill="url(#' + uid + 'H)" stroke="' + ln + '" stroke-width="2.3" stroke-linejoin="round"/>' +
        '<path d="M25 28 Q37 22 49 27 Q61 22 75 28" stroke="' + c.hl + '" stroke-width="3.6" stroke-linecap="round" opacity="0.86"/>' +
        decoProp +
      '</svg>'
    );
  }

  /* --------------------------------------------------------------------------
     5. CSS TOÀN DIỆN: CHẶN FONT PIXEL, CON TRỎ RÊ CHUỘT PJSK, HOVER & STAMP
     -------------------------------------------------------------------------- */
  function injectOverhaulCss() {
    if (document.getElementById('sekaiOverhaulV1Css')) return;

    // Nạp Google Font bo tròn chuẩn game Nhật (fallback mượt khi offline)
    if (!document.getElementById('sekaiRoundedFontLink')) {
      var lnk = document.createElement('link');
      lnk.id = 'sekaiRoundedFontLink';
      lnk.rel = 'stylesheet';
      lnk.href = 'https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@700;800&family=Quicksand:wght@600;700;800&display=swap';
      document.head.appendChild(lnk);
    }

    // Custom SVG Cursor chuẩn Project SEKAI (Prism Arrow & 4-Point Star Pointer)
    var curArrow = encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8DF4EA"/><stop offset="100%" stop-color="#FF85C0"/></linearGradient></defs>' +
        '<path d="M3 2 L23 11 L14 14 L11 23 Z" fill="url(#g)" stroke="#FFFFFF" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="M3 2 L23 11 L14 14 L11 23 Z" fill="url(#g)" stroke="#4A3D66" stroke-width="1.4" stroke-linejoin="round"/>' +
      '</svg>'
    );
    var curPointer = encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">' +
        '<path d="M14 2 L16.8 11.2 L26 14 L16.8 16.8 L14 26 L11.2 16.8 L2 14 L11.2 11.2 Z" fill="#FFF08A" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M14 2 L16.8 11.2 L26 14 L16.8 16.8 L14 26 L11.2 16.8 L2 14 L11.2 11.2 Z" fill="#FF73B5" stroke="#4A3D66" stroke-width="1.3" stroke-linejoin="round"/>' +
      '</svg>'
    );

    var st = document.createElement('style');
    st.id = 'sekaiOverhaulV1Css';
    st.textContent = `
      /* === 1. KHÓA CHẶT FONT BO TRÒN GAME NHẬT — CHẶN SẠCH FONT PIXEL KHI BẬT SEKAI === */
      html.sekai-active,
      html.sekai-active body,
      html.sekai-active button,
      html.sekai-active input,
      html.sekai-active textarea,
      html.sekai-active select,
      html.sekai-active.px-mode,
      html.sekai-active.px-mode body,
      html.sekai-active.px-mode .app-shell,
      html.sekai-active.px-mode .app-shell *,
      html.sekai-active.px-mode #sekaiStageModal,
      html.sekai-active.px-mode #sekaiStageModal *,
      html.sekai-active.px-mode #sekaiWardrobeModal,
      html.sekai-active.px-mode #sekaiWardrobeModal *,
      html.sekai-active.px-mode #inkdayUtilityTray,
      html.sekai-active.px-mode #inkdayUtilityTray * {
        font-family: "Quicksand", "M PLUS Rounded 1c", ui-rounded, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
        letter-spacing: 0.01em !important;
      }

      /* === 2. CON TRỎ CHUỘT & HIỆU ỨNG HOVER ĐỒNG BỘ PROJECT SEKAI === */
      html.sekai-active,
      html.sekai-active body {
        cursor: url("data:image/svg+xml,${curArrow}") 3 2, auto !important;
      }
      html.sekai-active a,
      html.sekai-active button,
      html.sekai-active [role="button"],
      html.sekai-active .cal-cell,
      html.sekai-active .task-check,
      html.sekai-active .sekai-corner-chibi,
      html.sekai-active .sk-icon-cell,
      html.sekai-active .sk-title-pill,
      html.sekai-active .sekai-main-avatar {
        cursor: url("data:image/svg+xml,${curPointer}") 14 14, pointer !important;
      }

      /* Canvas vệt sao & vòng Note-Tap theo chuột */
      #sekaiCursorFxCanvas {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 10095;
        display: none;
      }
      html.sekai-active #sekaiCursorFxCanvas { display: block; }

      /* Hiệu ứng hover & bấm nảy chuẩn nút game Nhật cho toàn bộ nút */
      html.sekai-active button:not(.win-ctrl-btn):not(.sekai-win-btn),
      html.sekai-active .sketch-btn,
      html.sekai-active .tidy-adopted-btn {
        transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.18s ease, filter 0.18s ease !important;
      }
      html.sekai-active button:hover:not(:disabled),
      html.sekai-active .sketch-btn:hover,
      html.sekai-active .tidy-adopted-btn:hover {
        transform: translateY(-2px) !important;
        box-shadow: 0 5px 14px rgba(122, 103, 153, 0.28), 0 0 0 2px rgba(141, 244, 234, 0.55) !important;
      }
      html.sekai-active button:active:not(:disabled),
      html.sekai-active .sketch-btn:active,
      html.sekai-active .tidy-adopted-btn:active {
        transform: scale(0.95) !important;
      }

      /* Độ tương phản chữ cực nét trên nút gradient SEKAI */
      html.sekai-active .sekai-w-pill.active,
      html.sekai-active .sk-stage-tab.active,
      html.sekai-active .sekai-seg-btn.active-sekai,
      html.sekai-active .sekai-stage-morphed,
      html.sekai-active .sekai-tray-chip.accent {
        background: linear-gradient(135deg, #FF65A8, #3CC5F0) !important;
        color: #FFFFFF !important;
        text-shadow: 0 1px 2px rgba(48, 28, 76, 0.42) !important;
      }

      /* === 3. GIỮ THANH THEME TRÊN CÙNG SIÊU GỌN (ẨN NÚT THỪA VÌ ĐÃ ĐƯA VÀO TIỆN ÍCH) === */
      #skQuickStageBtn,
      #skQuickChibiBtn {
        display: none !important;
      }

      /* === 4. TÍCH HỢP ICON SEKAI GỌN ĐẸP TRONG KHAY TIỆN ÍCH (#tidyItems) === */
      .sekai-tray-chip {
        display: none !important;
        align-items: center;
        justify-content: center;
        gap: 4px;
        border-radius: 999px !important;
        border: 1.8px solid #7A6799 !important;
        background: linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,235,248,0.95)) !important;
        color: #35274D !important;
        font-weight: 800 !important;
        font-size: 11.5px !important;
        padding: 5px 10px !important;
        white-space: nowrap;
        box-shadow: 0 3px 8px rgba(110, 84, 152, 0.18) !important;
      }
      html.sekai-active .sekai-tray-chip {
        display: inline-flex !important;
      }

      /* === 5. LINH VẬT CHÍNH TRONG .mascot-card BIẾN THÀNH NHÂN VẬT COLORFUL STAGE === */
      html.sekai-active .sekai-orig-mascot-hidden {
        display: none !important;
      }
      #sekaiMainMascotStage {
        display: none;
        align-items: center;
        gap: 12px;
        padding: 4px 2px 2px;
      }
      html.sekai-active #sekaiMainMascotStage {
        display: flex;
      }
      .sekai-main-avatar {
        width: 98px;
        height: 106px;
        flex-shrink: 0;
        position: relative;
        animation: skMainFloat 3.4s ease-in-out infinite;
        filter: drop-shadow(0 6px 12px rgba(105, 82, 148, 0.25));
      }
      .sekai-main-avatar.hop {
        animation: skMainHop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .sekai-main-avatar img {
        width: 100%; height: 100%;
        object-fit: contain;
        filter: drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 0 2px #FFFFFF);
      }
      @keyframes skMainFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      @keyframes skMainHop {
        0% { transform: translateY(0) scale(1); }
        45% { transform: translateY(-13px) scale(1.06); }
        100% { transform: translateY(0) scale(1); }
      }
      .sekai-main-info {
        flex: 1 1 auto;
        min-width: 0;
      }
      .sekai-char-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 4px;
      }
      .sekai-char-name {
        font-size: 14.5px;
        font-weight: 900;
        color: var(--sk-ink, #35274D);
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .sekai-unit-pill {
        font-size: 9px;
        font-weight: 900;
        padding: 2px 7px;
        border-radius: 999px;
        background: linear-gradient(135deg, #FF65A8, #3CC5F0);
        color: #FFFFFF;
        text-shadow: 0 1px 1px rgba(45, 25, 70, 0.35);
      }
      .sekai-vn-box {
        padding: 7px 10px;
        border-radius: 14px 14px 14px 4px;
        border: 1.6px solid var(--sk-line, #7A6799);
        background: rgba(255, 255, 255, 0.9);
        color: #35274D;
        font-size: 11.8px;
        font-weight: 700;
        line-height: 1.38;
        margin-bottom: 6px;
      }
      .sekai-kizuna-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        font-size: 10.5px;
        font-weight: 800;
      }
      .sekai-kizuna-pill {
        padding: 2px 8px;
        border-radius: 999px;
        background: linear-gradient(90deg, #FFE4F2, #DFF9F6);
        border: 1.4px solid #7A6799;
        color: #35274D;
      }
      .sekai-fever-pill {
        padding: 2px 8px;
        border-radius: 999px;
        background: linear-gradient(90deg, #FEF08A, #FF85C0);
        color: #35274D;
        border: 1.4px solid #FF5DA2;
        animation: skPulseFever 1.2s ease-in-out infinite;
      }
      @keyframes skPulseFever {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.06); }
      }

      /* === 6. CHUYỂN CẢNH "UNTITLED -> SEKAI" === */
      #sekaiUntitledOverlay {
        position: fixed;
        inset: 0;
        z-index: 10098;
        pointer-events: none;
        display: none;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(186,230,253,0.9) 55%, rgba(251,207,232,0.88) 100%);
      }
      #sekaiUntitledOverlay.play {
        display: flex;
        animation: skUntitledFlash 0.62s ease-out forwards;
      }
      @keyframes skUntitledFlash {
        0% { opacity: 0; }
        24% { opacity: 1; }
        70% { opacity: 0.9; }
        100% { opacity: 0; }
      }
      .sk-untitled-badge {
        font-size: 18px;
        font-weight: 900;
        letter-spacing: 2px;
        color: #35274D;
        padding: 10px 22px;
        border-radius: 999px;
        background: rgba(255,255,255,0.92);
        border: 2px solid #7A6799;
        box-shadow: 0 8px 24px rgba(86, 204, 242, 0.45);
        animation: skUntitledZoom 0.62s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes skUntitledZoom {
        0% { transform: scale(0.75); }
        45% { transform: scale(1.06); }
        100% { transform: scale(1.18); opacity: 0; }
      }

      /* === 7. STAMP PJSK ĐÓNG TRỰC TIẾP LÊN Ô LỊCH === */
      .cal-cell { position: relative; }
      .sekai-cal-stamp-tag {
        display: none;
        position: absolute;
        right: 2px;
        bottom: 2px;
        z-index: 3;
        font-size: 8.5px;
        font-weight: 900;
        line-height: 1;
        padding: 2px 4px;
        border-radius: 6px;
        border: 1.2px solid #7A6799;
        background: #FFFDF7;
        color: #35274D;
        pointer-events: none;
        box-shadow: 0 1px 3px rgba(53,39,77,0.2);
      }
      html.sekai-active .sekai-cal-stamp-tag { display: inline-flex; align-items: center; gap: 1px; }

      /* Thanh công cụ đóng Stamp nổi gọn trên đầu màn hình */
      #sekaiStampBar {
        position: fixed;
        top: calc(54px + env(safe-area-inset-top));
        left: 50%;
        transform: translateX(-50%);
        z-index: 10075;
        display: none;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
        justify-content: center;
        max-width: calc(100vw - 18px);
        padding: 7px 10px;
        border-radius: 18px;
        border: 2px solid #7A6799;
        background: rgba(255, 255, 255, 0.96);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        box-shadow: 0 8px 22px rgba(53, 39, 77, 0.25);
        font-size: 11.5px;
        font-weight: 800;
        color: #35274D;
      }
      #sekaiStampBar.open { display: inline-flex; }

      /* === 8. MODAL TỦ ĐỒ SEKAI & TRUNG TÂM OVERHAUL === */
      #sekaiWardrobeModal, #sekaiWardrobeModal * { box-sizing: border-box; }
      #sekaiWardrobeModal {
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
      #sekaiWardrobeModal.open { display: flex; }
      .sk-ov-sheet {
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
        box-shadow: 0 16px 38px rgba(32, 22, 62, 0.36);
      }
      .sk-ov-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 13px;
        background: linear-gradient(90deg, #B8E8FF, #FFD0E8);
        border-bottom: 2px solid #7A6799;
        font-size: 14.5px;
        font-weight: 900;
        flex-shrink: 0;
      }
      .sk-ov-tabs {
        display: flex;
        gap: 5px;
        padding: 7px 10px;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        background: #FFF7FC;
        border-bottom: 1.6px solid rgba(122, 103, 153, 0.25);
        flex-shrink: 0;
      }
      .sk-ov-tab {
        flex: 0 0 auto;
        padding: 5px 11px;
        border-radius: 999px;
        border: 1.6px solid #7A6799;
        background: #FFFFFF;
        color: #35274D;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .sk-ov-tab.active {
        background: linear-gradient(135deg, #FF65A8, #3CC5F0);
        color: #FFFFFF;
        border-color: #FFFFFF;
        text-shadow: 0 1px 2px rgba(48, 28, 76, 0.4);
      }
      .sk-ov-body {
        padding: 12px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        flex: 1 1 auto;
      }
      .sk-char-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 10px;
      }
      .sk-char-card {
        border: 2px solid #C6B7DE;
        border-radius: 16px;
        padding: 7px 5px;
        text-align: center;
        background: #FFFDFB;
        cursor: pointer;
      }
      .sk-char-card.active {
        border-color: #FF65A8;
        background: #FFF0F8;
        box-shadow: 0 0 0 2px rgba(255, 101, 168, 0.25);
      }
      .sk-acc-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 7px;
      }
      .sk-acc-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 7px 9px;
        border-radius: 13px;
        border: 1.8px solid #C6B7DE;
        background: #FFFFFF;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .sk-acc-item.eq {
        border-color: #3CC5F0;
        background: #ECFAFF;
      }
      .sk-stamp-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .sk-stamp-card {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 7px;
        border-radius: 14px;
        border: 2px solid #7A6799;
        background: #FFFDF9;
        cursor: pointer;
      }
      .sk-fakeout-bar {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        font-weight: 900;
        font-size: 12px;
        margin-bottom: 6px;
      }
      .sk-fakeout-gold { background: #FEF08A; color: #854D0E; border: 1.6px solid #EAB308; }
      .sk-fakeout-rainbow {
        background: linear-gradient(90deg, #FF75B5, #FACC15, #5EEAD4, #A78BFA);
        color: #FFFFFF;
        text-shadow: 0 1px 2px rgba(45, 25, 70, 0.45);
        animation: skPulseFever 0.7s ease-in-out infinite;
      }
      #sekaiOvFileInput { display: none; }
      #sekaiOvImportInput { display: none; }
    `;
    document.head.appendChild(st);
  }

  /* --------------------------------------------------------------------------
     6. HIỆU ỨNG RÊ CHUỘT & CLICK NOTE-TAP CANVAS (60FPS — KHÔNG GÂY LAG)
     -------------------------------------------------------------------------- */
  var fxCanvas = null;
  var fxCtx = null;
  var fxW = 360, fxH = 640;
  var trailPts = [];
  var ripples = [];
  var fxRaf = null;
  var lastMoveTs = 0;

  function ensureCursorFx() {
    fxCanvas = document.getElementById('sekaiCursorFxCanvas');
    if (!fxCanvas) {
      fxCanvas = document.createElement('canvas');
      fxCanvas.id = 'sekaiCursorFxCanvas';
      document.body.appendChild(fxCanvas);
    }
    fxCtx = fxCanvas.getContext('2d');
    resizeFx();
  }

  function resizeFx() {
    if (!fxCanvas || !fxCtx) return;
    fxW = window.innerWidth || 360;
    fxH = window.innerHeight || 640;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    fxCanvas.width = Math.round(fxW * dpr);
    fxCanvas.height = Math.round(fxH * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawStar4Fx(g, x, y, r, col, alpha) {
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, -r);
    g.quadraticCurveTo(0, 0, r, 0);
    g.quadraticCurveTo(0, 0, 0, r);
    g.quadraticCurveTo(0, 0, -r, 0);
    g.quadraticCurveTo(0, 0, 0, -r);
    g.fill();
    g.restore();
  }

  function stepCursorFx() {
    if (!isSekaiOn() || (trailPts.length === 0 && ripples.length === 0)) {
      if (fxCtx) fxCtx.clearRect(0, 0, fxW, fxH);
      fxRaf = null;
      return;
    }
    fxCtx.clearRect(0, 0, fxW, fxH);

    for (var i = trailPts.length - 1; i >= 0; i--) {
      var p = trailPts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.042;
      if (p.life <= 0) { trailPts.splice(i, 1); continue; }
      drawStar4Fx(fxCtx, p.x, p.y, p.size * p.life, p.col, p.life);
    }

    for (var r = ripples.length - 1; r >= 0; r--) {
      var rp = ripples[r];
      rp.rad += 2.6;
      rp.life -= 0.055;
      if (rp.life <= 0) { ripples.splice(r, 1); continue; }
      fxCtx.save();
      fxCtx.globalAlpha = rp.life;
      fxCtx.strokeStyle = rp.col;
      fxCtx.lineWidth = 2.2;
      fxCtx.beginPath();
      fxCtx.arc(rp.x, rp.y, rp.rad, 0, Math.PI * 2);
      fxCtx.stroke();
      // Hình thoi pha lê PJSK đồng tâm
      fxCtx.translate(rp.x, rp.y);
      fxCtx.rotate(Math.PI / 4);
      var s = rp.rad * 0.72;
      fxCtx.strokeStyle = '#FFFFFF';
      fxCtx.lineWidth = 1.6;
      fxCtx.strokeRect(-s, -s, s * 2, s * 2);
      fxCtx.restore();
    }

    fxRaf = window.requestAnimationFrame(stepCursorFx);
  }

  function kickFxLoop() {
    if (!fxRaf && isSekaiOn()) {
      ensureCursorFx();
      fxRaf = window.requestAnimationFrame(stepCursorFx);
    }
  }

  document.addEventListener('pointermove', function (e) {
    if (!isSekaiOn()) return;
    var now = Date.now();
    if (now - lastMoveTs < 28) return;
    lastMoveTs = now;
    var cols = ['#5EEAD4', '#FF75B5', '#FFF08A', '#7DD3FC', '#C4B5FD'];
    trailPts.push({
      x: e.clientX,
      y: e.clientY,
      vx: (Math.random() - 0.5) * 0.8,
      vy: -0.4 - Math.random() * 0.8,
      size: 5 + Math.random() * 4.5,
      col: cols[Math.floor(Math.random() * cols.length)],
      life: 0.95
    });
    if (trailPts.length > 32) trailPts.shift();
    kickFxLoop();
  }, { passive: true });

  document.addEventListener('pointerdown', function (e) {
    if (!isSekaiOn()) return;
    ripples.push({ x: e.clientX, y: e.clientY, rad: 6, col: '#FF75B5', life: 0.9 });
    var cols = ['#5EEAD4', '#FF75B5', '#FFF08A', '#38BDF8'];
    for (var k = 0; k < 6; k++) {
      var ang = (Math.PI * 2 * k) / 6 + Math.random() * 0.3;
      trailPts.push({
        x: e.clientX,
        y: e.clientY,
        vx: Math.cos(ang) * 2.4,
        vy: Math.sin(ang) * 2.4,
        size: 6,
        col: cols[k % cols.length],
        life: 1
      });
    }
    kickFxLoop();
  }, { passive: true });

  /* --------------------------------------------------------------------------
     7. CHUYỂN CẢNH "CHẠM VÀO UNTITLED BƯỚC VÀO SEKAI"
     -------------------------------------------------------------------------- */
  function playUntitledTransition(worldName) {
    var ov = document.getElementById('sekaiUntitledOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'sekaiUntitledOverlay';
      document.body.appendChild(ov);
    }
    ov.innerHTML = '<div class="sk-untitled-badge">✦ PLAYING "UNTITLED" → ' + escHtml(worldName || 'SEKAI').toUpperCase() + ' ✦</div>';
    ov.classList.remove('play');
    void ov.offsetWidth;
    ov.classList.add('play');
    playPjskSfx('untitled');
    setTimeout(function () { ov.classList.remove('play'); }, 680);
  }

  /* --------------------------------------------------------------------------
     8. LINH VẬT CHÍNH (.mascot-card) -> NHÂN VẬT COLORFUL STAGE + AREA CONV 2-3 LƯỢT
     -------------------------------------------------------------------------- */
  var areaScriptIdx = 0;
  var areaLineStep = 0;
  var mainExpr = 'smile';

  function getAreaScripts() {
    var ch = getCharById(pack.mainChar);
    var partner = getCharById(pack.cornerChars[1] || 'empty_miku');
    var stats = getTodayStats();
    var hr = new Date().getHours();
    var isNightcord = (hr >= 0 && hr < 3);

    var scripts = [];
    if (isNightcord) {
      scripts.push([
        { who: 'Miku (25:00)', text: 'Đã sang khung 25:00 Nightcord rồi... chủ sổ vẫn còn thức hả?' },
        { who: 'Yoisaki Kanade', text: 'Làm nhẹ tay thôi nha, để tụi mình giữ đèn dịu lại cho bạn đỡ mỏi mắt 💠' },
        { who: ch.name, text: 'Nghỉ sớm đi ngủ để mai nhận +10 Mảnh Ước Nguyện thưởng nhé 🌙' }
      ]);
    }
    if (stats.total > 0 && stats.done === stats.total) {
      scripts.push([
        { who: ch.name, text: 'ALL PERFECT!! Hôm nay chốt sạch ' + stats.done + '/' + stats.total + ' việc luôn rồi!! ♪' },
        { who: partner.name, text: 'Rank S đẹp không tì vết — mở 🎤 Stage vẫy Lightstick ăn mừng thôi!' },
        { who: ch.name, text: 'Cấp Kizuna của tụi mình cũng vừa tăng thêm tim đó nha ✨' }
      ]);
    } else if (stats.total > 0) {
      scripts.push([
        { who: ch.name, text: 'Setlist hôm nay còn ' + (stats.total - stats.done) + ' bài nữa là đạt FULL COMBO nè ♪' },
        { who: partner.name, text: 'Nếu đang hơi lười thì bật 1 phiên Live Focus kích hoạt SUPER FEVER x2 xu đi!' },
        { who: ch.name, text: 'Tụi mình ngồi ngay trên góc lịch cổ vũ chủ sổ tới cuối buổi luôn ✨' }
      ]);
    }
    scripts.push([
      { who: ch.name, text: 'Hôm nay muốn đổi trang phục hay gắn tai nghe Idol trong 🎀 Tủ SEKAI không?' },
      { who: partner.name, text: 'À nhớ ghé 💎 Gacha 4★ nhận 1 lượt quay Pha Lê miễn phí mỗi ngày nha!' },
      { who: ch.name, text: 'Quay trùng vẫn rã ra Mảnh Ước Nguyện đổi thẳng Stamp đóng lên Lịch được đó ♪' }
    ]);
    return scripts;
  }

  function renderMainMascotStage() {
    var card = document.querySelector('.mascot-card');
    if (!card) return;

    // Gắn class ẩn có kiểm soát lên các phần tử con gốc của .mascot-card (trừ HUD của SEKAI)
    Array.prototype.forEach.call(card.children, function (child) {
      if (child.id === 'sekaiMainMascotStage' || child.id === 'sekaiMascotHud') return;
      child.classList.add('sekai-orig-mascot-hidden');
    });

    var stageEl = document.getElementById('sekaiMainMascotStage');
    if (!stageEl) {
      stageEl = document.createElement('div');
      stageEl.id = 'sekaiMainMascotStage';
      card.prepend(stageEl);
    }

    var ch = getCharById(pack.mainChar);
    var scripts = getAreaScripts();
    var curScript = scripts[areaScriptIdx % scripts.length];
    var curTurn = curScript[areaLineStep % curScript.length];
    var kizunaLv = Math.floor(pack.kizunaXp / 10) + 1;
    var kizunaProg = pack.kizunaXp % 10;

    var avatarInner = pack.customMainImg
      ? '<img src="' + pack.customMainImg + '" alt="SEKAI Mascot" />'
      : buildPjskChibiFullSvg(pack.mainChar, 'main', { expr: mainExpr, accessories: pack.equippedAcc, outfit: pack.outfit });

    stageEl.innerHTML =
      '<div class="sekai-main-avatar" id="sekaiMainAvatarBtn" title="Chạm để trò chuyện Area Conversation">' + avatarInner + '</div>' +
      '<div class="sekai-main-info">' +
        '<div class="sekai-char-header">' +
          '<span class="sekai-char-name">' + escHtml(ch.name) + ' <span class="sekai-unit-pill">' + escHtml(ch.unit) + '</span></span>' +
          '<button type="button" class="sekai-w-pill" id="skOpenWardrobeMini" style="height:23px;font-size:10px;padding:0 8px;">🎀 Đổi đồ</button>' +
        '</div>' +
        '<div class="sekai-vn-box" id="sekaiVnBox">' +
          '<div style="font-size:9.5px;font-weight:900;color:#EC2B7A;margin-bottom:2px;">▶ ' + escHtml(curTurn.who) + ' (' + ((areaLineStep % curScript.length) + 1) + '/' + curScript.length + ')</div>' +
          '<div>' + escHtml(curTurn.text) + '</div>' +
        '</div>' +
        '<div class="sekai-kizuna-row">' +
          '<span class="sekai-kizuna-pill">💞 Kizuna Lv.' + kizunaLv + ' (' + kizunaProg + '/10)</span>' +
          '<span class="sekai-kizuna-pill">💎 ' + pack.wishPieces + ' Mảnh</span>' +
          (pack.superFeverReady ? '<span class="sekai-fever-pill">🔥 SUPER FEVER x2 XU!</span>' : '') +
        '</div>' +
      '</div>';

    var advanceTalk = function () {
      var av = document.getElementById('sekaiMainAvatarBtn');
      if (av) { av.classList.remove('hop'); void av.offsetWidth; av.classList.add('hop'); }
      areaLineStep += 1;
      if (areaLineStep >= curScript.length) {
        areaLineStep = 0;
        areaScriptIdx = (areaScriptIdx + 1) % scripts.length;
      }
      var exprs = ['smile', 'wink', 'star', 'laugh'];
      mainExpr = exprs[(exprs.indexOf(mainExpr) + 1) % exprs.length];
      playPjskSfx('tap');
      renderMainMascotStage();
    };

    stageEl.querySelector('#sekaiMainAvatarBtn').addEventListener('click', advanceTalk);
    stageEl.querySelector('#sekaiVnBox').addEventListener('click', advanceTalk);
    stageEl.querySelector('#skOpenWardrobeMini').addEventListener('click', function () {
      playPjskSfx('tap');
      openOverhaulModal('wardrobe');
    });

    // Đồng bộ luôn 2 bé Chibi ngồi góc lịch dùng engine nét vẽ mới sắc nét!
    upgradeCornerCalendarChibis();
  }

  function upgradeCornerCalendarChibis() {
    var box = document.getElementById('sekaiCalChibis');
    if (!box) return;
    [0, 1].forEach(function (idx) {
      var slot = box.querySelector('[data-sk-chibi="' + idx + '"]');
      if (!slot) return;
      if (pack.customCornerImgs[idx]) {
        slot.innerHTML = '<img src="' + pack.customCornerImgs[idx] + '" alt="Corner Chibi" />';
      } else {
        var cid = pack.cornerChars[idx] || (idx === 0 ? 'miku' : 'empty_miku');
        slot.innerHTML = buildPjskChibiFullSvg(cid, 'cor' + idx, {
          expr: idx === 0 ? 'wink' : 'calm',
          accessories: idx === 0 ? pack.equippedAcc.slice(0, 1) : [],
          tilt: idx === 0 ? -5 : 4
        });
      }
    });
  }

  /* --------------------------------------------------------------------------
     9. TÍCH HỢP ICON SEKAI VÀO KHAY TIỆN ÍCH (#tidyItems) + ĐỒNG BỘ TỦ ĐỒ ĐÁY
     -------------------------------------------------------------------------- */
  var origShopBtnRef = null;
  var bypassShopHook = false;

  function mountSekaiUtilityIcons() {
    var tidyItems = document.getElementById('tidyItems');
    if (!tidyItems) return;

    var specs = [
      { id: 'skTrayWardrobe', label: '🎀 Tủ SEKAI',  tab: 'wardrobe', accent: true  },
      { id: 'skTrayGacha',    label: '💎 Gacha 4★',  tab: 'gacha',    accent: false },
      { id: 'skTrayIcons',    label: '🌟 10 Icon',   tab: 'icons',    accent: false },
      { id: 'skTrayStamp',    label: '🏷️ Stamp Lịch', tab: 'stamps',   accent: false },
      { id: 'skTrayMusic',    label: pack.ambientMusicOn ? '🎵 Nhạc: BẬT' : '🎵 Nhạc SEKAI', tab: 'music', accent: false }
    ];

    specs.forEach(function (sp, idx) {
      var btn = document.getElementById(sp.id);
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.id = sp.id;
        btn.className = 'tidy-adopted-btn sekai-tray-chip tidy-order-' + (idx + 2) + (sp.accent ? ' accent' : '');
        btn.addEventListener('click', function () {
          playPjskSfx('tap');
          if (sp.tab === 'music') {
            pack.ambientMusicOn = !pack.ambientMusicOn;
            savePack();
            syncAmbientMusic();
            btn.textContent = pack.ambientMusicOn ? '🎵 Nhạc: BẬT' : '🎵 Nhạc SEKAI';
            safeToast(pack.ambientMusicOn ? '🎵 Đã bật giai điệu nền ' + getWorldId().toUpperCase() + ' SEKAI!' : '🔇 Đã tắt nhạc nền SEKAI.');
          } else {
            openOverhaulModal(sp.tab);
          }
        });
        tidyItems.appendChild(btn);
      }
      btn.textContent = sp.label;
    });

    // Tìm và đồng bộ nút "Tủ Đồ" dưới thanh đáy -> thành "🎀 Tủ SEKAI" khi bật SEKAI
    var dockBtns = document.querySelectorAll('.bottom-dock button, #btnShop, #btnOpenShop');
    dockBtns.forEach(function (b) {
      if (!b || b.id === 'tidyDockBtn') return;
      if (!b.getAttribute('data-sk-shop-orig') && /tủ\s*(đồ|thỏ)/i.test(b.textContent || '')) {
        b.setAttribute('data-sk-shop-orig', b.innerHTML);
        origShopBtnRef = b;
      }
      if (b.getAttribute('data-sk-shop-orig')) {
        origShopBtnRef = b;
        if (isSekaiOn()) {
          if (b.textContent.trim() !== '🎀 Tủ SEKAI') b.textContent = '🎀 Tủ SEKAI';
        } else {
          var origH = b.getAttribute('data-sk-shop-orig');
          if (b.innerHTML !== origH) b.innerHTML = origH;
        }
      }
    });
  }

  // Chặn cú bấm vào "🎀 Tủ SEKAI" ở thanh đáy khi đang ở SEKAI để mở Tủ Đồ Colorful Stage
  document.addEventListener('click', function (e) {
    if (!isSekaiOn() || bypassShopHook) return;
    var b = e.target && e.target.closest ? e.target.closest('[data-sk-shop-orig]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    playPjskSfx('tap');
    openOverhaulModal('wardrobe');
  }, true);

  /* --------------------------------------------------------------------------
     10. STAMP PJSK ĐÓNG TRỰC TIẾP LÊN Ô LỊCH THÁNG
     -------------------------------------------------------------------------- */
  var stampPaintMode = false;
  var activeStampId = 'st-wonderhoy';

  function applyCalendarStamps() {
    var cells = document.querySelectorAll('.cal-cell');
    if (!cells.length) return;
    var y = (typeof viewYear !== 'undefined') ? viewYear : new Date().getFullYear();
    var m = (typeof viewMonth !== 'undefined') ? viewMonth : new Date().getMonth();

    cells.forEach(function (cell) {
      var old = cell.querySelector('.sekai-cal-stamp-tag');
      if (old) old.remove();
      if (cell.classList.contains('empty') || cell.classList.contains('other-month')) return;

      var dk = cell.getAttribute('data-date') || cell.getAttribute('data-soul-date');
      if (!dk) {
        var mt = (cell.textContent || '').trim().match(/^(\d{1,2})/);
        if (mt) {
          var dn = parseInt(mt[1], 10);
          if (dn >= 1 && dn <= 31) {
            dk = y + '-' + pad2(m + 1) + '-' + pad2(dn);
            cell.setAttribute('data-sk-date', dk);
          }
        }
      }
      var sid = dk ? pack.calendarStamps[dk] : null;
      if (sid) {
        var stObj = PJSK_STAMPS.find(function (s) { return s.id === sid; });
        if (stObj) {
          var badge = document.createElement('span');
          badge.className = 'sekai-cal-stamp-tag';
          badge.style.background = stObj.bg;
          badge.style.borderColor = stObj.border;
          badge.textContent = stObj.sub + ' ' + stObj.text.slice(0, 6);
          cell.appendChild(badge);
        }
      }
    });
  }

  function renderStampBar() {
    var bar = document.getElementById('sekaiStampBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'sekaiStampBar';
      document.body.appendChild(bar);
    }
    bar.classList.toggle('open', stampPaintMode);
    if (!stampPaintMode) return;

    var owned = PJSK_STAMPS.filter(function (s) { return pack.ownedStamps.indexOf(s.id) !== -1; });
    bar.innerHTML =
      '<span>🏷️ Chạm ô ngày để đóng Stamp:</span>' +
      owned.map(function (s) {
        return '<button type="button" class="sekai-w-pill ' + (activeStampId === s.id ? 'active' : '') + '" data-stpick="' + s.id + '">' + s.sub + ' ' + escHtml(s.text) + '</button>';
      }).join('') +
      '<button type="button" class="sekai-w-pill ' + (activeStampId === 'erase' ? 'active' : '') + '" data-stpick="erase">🧹 Gỡ</button>' +
      '<button type="button" class="sekai-w-pill active" id="skStampDone">Xong</button>';

    bar.querySelectorAll('[data-stpick]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeStampId = b.getAttribute('data-stpick');
        playPjskSfx('tap');
        renderStampBar();
      });
    });
    bar.querySelector('#skStampDone').addEventListener('click', function () {
      stampPaintMode = false;
      renderStampBar();
      safeToast('✨ Đã lưu Stamp PJSK lên Lịch tháng!');
    });
  }

  document.addEventListener('click', function (e) {
    if (!stampPaintMode) return;
    var cell = e.target && e.target.closest ? e.target.closest('.cal-cell') : null;
    if (!cell || cell.classList.contains('empty') || cell.classList.contains('other-month')) return;
    var dk = cell.getAttribute('data-date') || cell.getAttribute('data-soul-date') || cell.getAttribute('data-sk-date');
    if (!dk) { applyCalendarStamps(); dk = cell.getAttribute('data-sk-date'); }
    if (!dk) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (activeStampId === 'erase') delete pack.calendarStamps[dk];
    else pack.calendarStamps[dk] = activeStampId;
    savePack();
    applyCalendarStamps();
    playPjskSfx('stamp');
  }, true);

  /* --------------------------------------------------------------------------
     11. KIZUNA XP + SUPER FEVER x2 XU KHI TICK VIỆC TRÊN LỊCH CHÍNH
     -------------------------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    if (!isSekaiOn()) return;
    var chk = e.target && e.target.closest ? e.target.closest('.task-check, .task-card input[type="checkbox"]') : null;
    if (!chk) return;
    var before = getTodayStats().done;
    setTimeout(function () {
      var after = getTodayStats().done;
      if (after <= before) return;
      pack.kizunaXp += 2;
      if (pack.kizunaXp >= 20 && pack.unlockedTitles.indexOf('t-kizuna') === -1) {
        pack.unlockedTitles.push('t-kizuna');
        safeToast('💞 Đạt Kizuna Lv.3! Mở khóa Danh Hiệu Đôi "Cặp Đôi Kizuna Sân Khấu"!');
      }
      if (pack.superFeverReady) {
        pack.superFeverReady = false;
        var st = getHostState();
        st.coins = (Number(st.coins) || 0) + 15;
        safeSaveHost();
        safeRenderHost();
        playPjskSfx('fever');
        safeToast('🔥 SUPER FEVER KÍCH HOẠT! Thưởng thêm +15 xu x2!');
      }
      savePack();
      renderMainMascotStage();
    }, 110);
  }, false);

  /* --------------------------------------------------------------------------
     12. MODAL TRUNG TÂM OVERHAUL (TỦ SEKAI / GACHA 4★ / 10 ICON / STAMP / FOCUS)
     -------------------------------------------------------------------------- */
  var ovTab = 'wardrobe';
  var gachaPhase = 'idle'; // 'idle' | 'gold' | 'rainbow'
  var gachaMsg = '';
  var iconUpMode = false;
  var ovUploadTarget = null;
  var pomoLeft = pack.pomoMinutes * 60;
  var pomoActive = false;
  var pomoIv = null;

  function ensureOvInputs() {
    var fInp = document.getElementById('sekaiOvFileInput');
    if (!fInp) {
      fInp = document.createElement('input');
      fInp.type = 'file';
      fInp.id = 'sekaiOvFileInput';
      fInp.accept = 'image/*';
      fInp.addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file || !ovUploadTarget) return;
        var tgt = { type: ovUploadTarget.type, idx: ovUploadTarget.idx };
        var reader = new FileReader();
        reader.onload = function (ev) {
          var img = new Image();
          img.onload = function () {
            var c = document.createElement('canvas');
            var g;
            if (tgt.type === 'icon') {
              c.width = 128; c.height = 128;
              g = c.getContext('2d');
              g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 128, 128);
              var s = Math.min(img.width, img.height);
              g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 128, 128);
              pack.customIcons[tgt.idx] = c.toDataURL('image/jpeg', 0.82);
            } else {
              var maxD = 210;
              var sc = Math.min(maxD / img.width, maxD / img.height, 1);
              c.width = Math.max(1, Math.round(img.width * sc));
              c.height = Math.max(1, Math.round(img.height * sc));
              g = c.getContext('2d');
              g.clearRect(0, 0, c.width, c.height);
              g.drawImage(img, 0, 0, c.width, c.height);
              var png = c.toDataURL('image/png');
              if (tgt.type === 'main') pack.customMainImg = png;
              else pack.customCornerImgs[tgt.idx] = png;
            }
            if (savePack()) {
              renderMainMascotStage();
              renderOverhaulModal();
              safeToast('📸 Đã gắn ảnh chibi riêng viền trắng sticker!');
            }
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
        fInp.value = '';
      });
      document.body.appendChild(fInp);
    }

    var impInp = document.getElementById('sekaiOvImportInput');
    if (!impInp) {
      impInp = document.createElement('input');
      impInp.type = 'file';
      impInp.id = 'sekaiOvImportInput';
      impInp.accept = 'application/json,.json';
      impInp.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        if (!f) return;
        var rd = new FileReader();
        rd.onload = function (ev) {
          try {
            var data = JSON.parse(ev.target.result);
            if (data && data.mainChar) {
              localStorage.setItem(PACK_KEY, JSON.stringify(data));
              pack = loadPack();
              renderMainMascotStage();
              applyCalendarStamps();
              renderOverhaulModal();
              safeToast('✅ Đã khôi phục gói dữ liệu SEKAI thành công!');
            } else {
              safeToast('File JSON không đúng định dạng gói SEKAI.');
            }
          } catch (_) {
            safeToast('Không đọc được file sao lưu JSON.');
          }
        };
        rd.readAsText(f);
        impInp.value = '';
      });
      document.body.appendChild(impInp);
    }
    return fInp;
  }

  function renderOverhaulModal() {
    var modal = document.getElementById('sekaiWardrobeModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sekaiWardrobeModal';
      modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.classList.remove('open');
      });
      document.body.appendChild(modal);
    }

    var tabs = [
      { id: 'wardrobe', label: '🎀 Tủ SEKAI' },
      { id: 'gacha',    label: '💎 Gacha 4★' },
      { id: 'icons',    label: '🌟 10 Icon' },
      { id: 'stamps',   label: '🏷️ Stamp Lịch' },
      { id: 'focus',    label: '🔥 Live Focus' }
    ];

    modal.innerHTML =
      '<div class="sk-ov-sheet" role="dialog" aria-label="Colorful SEKAI Studio">' +
        '<div class="sk-ov-head">' +
          '<span>✦ PROJECT SEKAI × INKDAY STUDIO</span>' +
          '<button type="button" class="sekai-win-btn" id="skOvClose">×</button>' +
        '</div>' +
        '<div class="sk-ov-tabs">' +
          tabs.map(function (t) {
            return '<button type="button" class="sk-ov-tab ' + (ovTab === t.id ? 'active' : '') + '" data-ovt="' + t.id + '">' + t.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="sk-ov-body" id="skOvBody"></div>' +
      '</div>';

    modal.querySelector('#skOvClose').addEventListener('click', function () {
      modal.classList.remove('open');
    });
    modal.querySelectorAll('[data-ovt]').forEach(function (b) {
      b.addEventListener('click', function () {
        ovTab = b.getAttribute('data-ovt');
        playPjskSfx('tap');
        renderOverhaulModal();
      });
    });

    var body = modal.querySelector('#skOvBody');
    if (ovTab === 'wardrobe') renderWardrobeTab(body);
    else if (ovTab === 'gacha') renderGachaFakeoutTab(body);
    else if (ovTab === 'icons') renderIcons10Tab(body);
    else if (ovTab === 'stamps') renderStampsTab(body);
    else renderFocusFeverTab(body);
  }

  /* --- TAB 1: TỦ ĐỒ SEKAI (6 CHAR + 8 PHỤ KIỆN + TRANG PHỤC + SAO LƯU) --- */
  function renderWardrobeTab(body) {
    var st = getHostState();
    var coins = Math.round(Number(st.coins) || 0);

    var charsHtml = SEKAI_CHARS.map(function (ch) {
      var act = !pack.customMainImg && pack.mainChar === ch.id;
      return (
        '<div class="sk-char-card ' + (act ? 'active' : '') + '" data-pick-main="' + ch.id + '">' +
          '<div style="width:66px;height:70px;margin:0 auto 4px;">' + buildPjskChibiFullSvg(ch.id, 'w_' + ch.id, { expr: 'smile' }) + '</div>' +
          '<div style="font-size:11.5px;font-weight:900;">' + escHtml(ch.name) + '</div>' +
          '<div style="font-size:9px;opacity:0.72;font-weight:800;">' + escHtml(ch.unit) + '</div>' +
        '</div>'
      );
    }).join('');

    var accHtml = ACCESSORIES.map(function (a) {
      var owned = pack.ownedAcc.indexOf(a.id) !== -1;
      var eq = pack.equippedAcc.indexOf(a.id) !== -1;
      var rightTag = owned
        ? (eq ? '<span style="color:#0284C7;">Đang đeo ✓</span>' : '<span>Đeo</span>')
        : '<span style="color:#EC2B7A;">' + a.price + ' xu</span>';
      return '<div class="sk-acc-item ' + (eq ? 'eq' : '') + '" data-acc-id="' + a.id + '"><span>' + a.icon + ' ' + escHtml(a.name) + '</span>' + rightTag + '</div>';
    }).join('');

    var cornerSelectors = [0, 1].map(function (sIdx) {
      return (
        '<div style="margin-bottom:6px;">' +
          '<span style="font-size:11px;font-weight:800;margin-right:6px;">' + (sIdx === 0 ? '🎀 Bé góc Lịch trái:' : '✦ Bé góc Lịch phải:') + '</span>' +
          SEKAI_CHARS.map(function (ch) {
            var active = !pack.customCornerImgs[sIdx] && pack.cornerChars[sIdx] === ch.id;
            return '<button type="button" class="sekai-w-pill ' + (active ? 'active' : '') + '" data-cor-pick="' + sIdx + ':' + ch.id + '" style="margin:2px;">' + escHtml(ch.name.split(' ')[0]) + '</button>';
          }).join('') +
        '</div>'
      );
    }).join('');

    body.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:9px;">' +
        '<span style="font-size:12px;font-weight:900;">✦ Ví: ' + coins + ' xu • 💎 ' + pack.wishPieces + ' Mảnh</span>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
          (origShopBtnRef ? '<button type="button" class="sekai-w-pill" id="skOpenOrigWardrobe">🐰 Tủ Đồ Gốc</button>' : '') +
          '<button type="button" class="sekai-w-pill" id="skUpMainPng">🖼️ PNG Riêng</button>' +
        '</div>' +
      '</div>' +
      '<div class="sk-char-grid">' + charsHtml + '</div>' +
      '<div style="margin-bottom:10px;padding:9px;border-radius:14px;background:#FFF7FC;border:1.6px solid #D8C9EE;">' +
        '<div style="font-size:11.5px;font-weight:900;margin-bottom:6px;">👗 Màu Trang Phục Sân Khấu:</div>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:9px;">' +
          OUTFIT_STYLES.map(function (of) {
            return '<button type="button" class="sekai-w-pill ' + (pack.outfit === of.id ? 'active' : '') + '" data-of-id="' + of.id + '">' + escHtml(of.name) + '</button>';
          }).join('') +
        '</div>' +
        '<div style="font-size:11.5px;font-weight:900;margin-bottom:6px;">✨ Mix &amp; Match Phụ Kiện (đeo nhiều món cùng lúc):</div>' +
        '<div class="sk-acc-grid">' + accHtml + '</div>' +
      '</div>' +
      '<div style="padding:9px;border-radius:14px;background:#F7FAFF;border:1.6px solid #D8C9EE;margin-bottom:9px;">' +
        cornerSelectors +
      '</div>' +
      '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">' +
        '<button type="button" class="sekai-w-pill" id="skExportBackup">💾 Sao lưu gói SEKAI</button>' +
        '<button type="button" class="sekai-w-pill" id="skImportBackup">📂 Nạp sao lưu</button>' +
        '<button type="button" class="sekai-w-pill" id="skResetAllImgs">↺ Khôi phục ảnh mặc định</button>' +
      '</div>';

    var origWBtn = body.querySelector('#skOpenOrigWardrobe');
    if (origWBtn && origShopBtnRef) {
      origWBtn.addEventListener('click', function () {
        document.getElementById('sekaiWardrobeModal').classList.remove('open');
        bypassShopHook = true;
        try { origShopBtnRef.click(); } finally {
          setTimeout(function () { bypassShopHook = false; }, 120);
        }
      });
    }

    body.querySelector('#skUpMainPng').addEventListener('click', function () {
      ovUploadTarget = { type: 'main', idx: 0 };
      ensureOvInputs().click();
    });

    body.querySelectorAll('[data-pick-main]').forEach(function (c) {
      c.addEventListener('click', function () {
        pack.customMainImg = null;
        pack.mainChar = c.getAttribute('data-pick-main');
        savePack();
        playPjskSfx('tap');
        renderMainMascotStage();
        renderWardrobeTab(body);
      });
    });

    body.querySelectorAll('[data-of-id]').forEach(function (b) {
      b.addEventListener('click', function () {
        pack.outfit = b.getAttribute('data-of-id');
        savePack();
        playPjskSfx('tap');
        renderMainMascotStage();
        renderWardrobeTab(body);
      });
    });

    body.querySelectorAll('[data-acc-id]').forEach(function (el) {
      el.addEventListener('click', function () {
        var aid = el.getAttribute('data-acc-id');
        var item = ACCESSORIES.find(function (x) { return x.id === aid; });
        if (!item) return;
        if (pack.ownedAcc.indexOf(aid) === -1) {
          if (coins < item.price) {
            safeToast('Chưa đủ ' + item.price + ' xu — hoặc dùng 💎 Mảnh Ước Nguyện trong tab Gacha nha!');
            return;
          }
          st.coins = Math.max(0, coins - item.price);
          pack.ownedAcc.push(aid);
          pack.equippedAcc.push(aid);
          safeSaveHost();
          safeRenderHost();
          playPjskSfx('gold');
          safeToast('✨ Đã mua & đeo ' + item.name + '!');
        } else {
          var idx = pack.equippedAcc.indexOf(aid);
          if (idx === -1) pack.equippedAcc.push(aid);
          else pack.equippedAcc.splice(idx, 1);
          playPjskSfx('tap');
        }
        savePack();
        renderMainMascotStage();
        renderWardrobeTab(body);
      });
    });

    body.querySelectorAll('[data-cor-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-cor-pick').split(':');
        var slot = parseInt(parts[0], 10);
        pack.customCornerImgs[slot] = null;
        pack.cornerChars[slot] = parts[1];
        savePack();
        upgradeCornerCalendarChibis();
        playPjskSfx('tap');
        renderWardrobeTab(body);
      });
    });

    body.querySelector('#skExportBackup').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = 'inkday-sekai-pack-' + todayYmd() + '.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      safeToast('💾 Đã tải file sao lưu tiến độ SEKAI!');
    });

    body.querySelector('#skImportBackup').addEventListener('click', function () {
      ensureOvInputs();
      document.getElementById('sekaiOvImportInput').click();
    });

    body.querySelector('#skResetAllImgs').addEventListener('click', function () {
      pack.customMainImg = null;
      pack.customCornerImgs = [null, null];
      pack.customIcons = {};
      savePack();
      renderMainMascotStage();
      renderWardrobeTab(body);
      safeToast('✨ Đã khôi phục bộ nét vẽ chibi mặc định!');
    });
  }

  /* --- TAB 2: GACHA PHA LÊ FAKE-OUT 4★ + WISH PIECES EXCHANGE --- */
  function renderGachaFakeoutTab(body) {
    var st = getHostState();
    var coins = Math.round(Number(st.coins) || 0);
    var hasFree = pack.lastFreePullDate !== todayYmd();

    var statusBanner = '';
    if (gachaPhase === 'gold') {
      statusBanner = '<div class="sk-fakeout-bar sk-fakeout-gold">✦ 3★ GOLD PRISM... KHOAN ĐÃ, ĐANG NỨT VỠ?! ✦</div>';
    } else if (gachaPhase === 'rainbow') {
      statusBanner = '<div class="sk-fakeout-bar sk-fakeout-rainbow">🌈 FAKE-OUT 4★ RAINBOW BURST!! 🌈</div>';
    }

    var lockedStamps = PJSK_STAMPS.filter(function (s) { return pack.ownedStamps.indexOf(s.id) === -1; });
    var lockedAcc = ACCESSORIES.filter(function (a) { return pack.ownedAcc.indexOf(a.id) === -1 && a.wish > 0; });

    body.innerHTML =
      '<div style="text-align:center;padding:12px;border-radius:16px;background:#FFF7FC;border:1.8px solid #D8C9EE;margin-bottom:10px;">' +
        '<div style="font-size:10.5px;font-weight:900;color:#EC2B7A;letter-spacing:1px;">CRYSTAL GACHA • FAKE-OUT 4★ + WISH PIECES</div>' +
        '<div style="font-size:12px;font-weight:800;margin:3px 0 6px;">Ví: <b>' + coins + ' xu</b> • 💎 Mảnh Ước Nguyện: <b>' + pack.wishPieces + '</b></div>' +
        statusBanner +
        '<div class="sk-crystal-btn ' + (gachaPhase !== 'idle' ? 'spin' : '') + '" id="skOvOrb">' +
          '<svg viewBox="0 0 120 120" width="104" height="104">' +
            '<defs><linearGradient id="ovPrismG" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="' + (gachaPhase === 'gold' ? '#FEF08A' : '#38BDF8') + '"/>' +
              '<stop offset="50%" stop-color="' + (gachaPhase === 'gold' ? '#F59E0B' : '#FF75B5') + '"/>' +
              '<stop offset="100%" stop-color="' + (gachaPhase === 'gold' ? '#FDE047' : '#FACC15') + '"/>' +
            '</linearGradient></defs>' +
            '<polygon points="60,10 108,96 12,96" fill="url(#ovPrismG)" stroke="#4A3D66" stroke-width="2.8" stroke-linejoin="round"/>' +
            '<polygon points="60,10 78,96 42,96" fill="rgba(255,255,255,0.42)"/>' +
          '</svg>' +
        '</div>' +
        '<div style="min-height:38px;font-size:12.5px;font-weight:800;margin-bottom:8px;">' +
          (gachaMsg ? escHtml(gachaMsg) : 'Quay trúng đồ trùng tự rã thành +10 Mảnh Ước Nguyện để đổi đồ tự chọn!') +
        '</div>' +
        '<button type="button" class="sekai-w-pill active" id="skOvPullBtn" style="height:34px;padding:0 16px;font-size:12.5px;">' +
          (hasFree ? '🎁 Quay Miễn Phí Hôm Nay' : '💎 Quay 1 Lần (30 xu)') +
        '</button>' +
      '</div>' +

      '<div style="padding:10px;border-radius:16px;background:#F7FAFF;border:1.6px solid #D8C9EE;">' +
        '<div style="font-size:12px;font-weight:900;margin-bottom:6px;">🛍️ Đổi Mảnh Ước Nguyện (Có ' + pack.wishPieces + ' 💎):</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          lockedStamps.map(function (s) {
            return '<button type="button" class="sekai-w-pill" data-ex-st="' + s.id + '">🏷️ ' + escHtml(s.text) + ' (' + s.wish + '💎)</button>';
          }).join('') +
          lockedAcc.map(function (a) {
            return '<button type="button" class="sekai-w-pill" data-ex-acc="' + a.id + '">' + a.icon + ' ' + escHtml(a.name) + ' (' + a.wish + '💎)</button>';
          }).join('') +
          ((!lockedStamps.length && !lockedAcc.length) ? '<span style="font-size:12px;font-weight:800;color:#059669;">🎉 Bạn đã sưu tập đủ trọn bộ Stamp &amp; Phụ kiện!</span>' : '') +
        '</div>' +
      '</div>';

    var triggerPull = function () {
      if (gachaPhase !== 'idle') return;
      if (!hasFree && coins < 30) { safeToast('Chưa đủ 30 xu — chốt thêm lịch hoặc chạy Live Focus nha!'); return; }
      if (hasFree) pack.lastFreePullDate = todayYmd();
      else { st.coins = Math.max(0, coins - 30); safeSaveHost(); safeRenderHost(); }

      var isRainbow = Math.random() < 0.48;
      gachaPhase = 'gold';
      gachaMsg = 'Đang kết tinh pha lê...';
      savePack();
      if (isRainbow) playPjskSfx('fakeout'); else playPjskSfx('gold');
      renderGachaFakeoutTab(body);

      setTimeout(function () {
        if (isRainbow) {
          gachaPhase = 'rainbow';
          if (ovTab === 'gacha') renderGachaFakeoutTab(body);
        }
        setTimeout(function () {
          gachaPhase = 'idle';
          if (isRainbow) {
            var lockS = PJSK_STAMPS.filter(function (s) { return pack.ownedStamps.indexOf(s.id) === -1; });
            if (lockS.length && Math.random() < 0.55) {
              var winS = lockS[Math.floor(Math.random() * lockS.length)];
              pack.ownedStamps.push(winS.id);
              gachaMsg = '🌈 4★ FAKE-OUT! Nhận Stamp Lịch hiếm: "' + winS.text + '" ' + winS.sub;
            } else {
              var slot = Math.floor(Math.random() * 10);
              var dup = Boolean(pack.holoSlots[slot]);
              pack.holoSlots[slot] = true;
              if (dup) {
                pack.wishPieces += 12;
                gachaMsg = '🌈 4★ Trùng Viền Holo #' + (slot + 1) + ' → Tự rã +12 💎 Mảnh Ước Nguyện!';
              } else {
                gachaMsg = '🌈 4★ FAKE-OUT! Mở khóa Viền Holo Lấp Lánh cho Ô Icon #' + (slot + 1) + '!';
              }
            }
          } else {
            var t = DUO_TITLES[Math.floor(Math.random() * DUO_TITLES.length)];
            if (pack.unlockedTitles.indexOf(t.id) === -1) {
              pack.unlockedTitles.push(t.id);
              gachaMsg = '✨ 3★ Nhận Danh Hiệu mới: "' + t.text + '"!';
            } else {
              pack.wishPieces += 10;
              gachaMsg = '✨ 3★ Trùng Danh Hiệu → Tự rã +10 💎 Mảnh Ước Nguyện!';
            }
          }
          savePack();
          renderMainMascotStage();
          if (ovTab === 'gacha') renderGachaFakeoutTab(body);
        }, isRainbow ? 550 : 280);
      }, 580);
    };

    body.querySelector('#skOvPullBtn').addEventListener('click', triggerPull);
    body.querySelector('#skOvOrb').addEventListener('click', triggerPull);

    body.querySelectorAll('[data-ex-st]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sObj = PJSK_STAMPS.find(function (x) { return x.id === b.getAttribute('data-ex-st'); });
        if (!sObj) return;
        if (pack.wishPieces < sObj.wish) { safeToast('Cần ' + sObj.wish + ' 💎 Mảnh Ước Nguyện!'); return; }
        pack.wishPieces -= sObj.wish;
        pack.ownedStamps.push(sObj.id);
        savePack();
        playPjskSfx('gold');
        safeToast('🏷️ Đã đổi thành công Stamp "' + sObj.text + '"!');
        renderMainMascotStage();
        renderGachaFakeoutTab(body);
      });
    });

    body.querySelectorAll('[data-ex-acc]').forEach(function (b) {
      b.addEventListener('click', function () {
        var aObj = ACCESSORIES.find(function (x) { return x.id === b.getAttribute('data-ex-acc'); });
        if (!aObj) return;
        if (pack.wishPieces < aObj.wish) { safeToast('Cần ' + aObj.wish + ' 💎 Mảnh Ước Nguyện!'); return; }
        pack.wishPieces -= aObj.wish;
        pack.ownedAcc.push(aObj.id);
        pack.equippedAcc.push(aObj.id);
        savePack();
        playPjskSfx('gold');
        safeToast('✨ Đã đổi & đeo ' + aObj.name + '!');
        renderMainMascotStage();
        renderGachaFakeoutTab(body);
      });
    });
  }

  /* --- TAB 3: BỘ 10 PROFILE ICONS NÉT VẼ CEL-SHADING MỚI + XUẤT PNG --- */
  function renderIcons10Tab(body) {
    var gridHtml = PROFILE_PACK_10.map(function (it, idx) {
      var custom = pack.customIcons[idx];
      var expr = pack.iconExprs[idx] || it.expr;
      var inner = custom ? '<img src="' + custom + '" alt="Icon" />' : buildProfilePeekingSvg(it, idx, expr);
      return (
        '<div class="sk-icon-cell ' + (pack.holoSlots[idx] ? 'holo' : '') + '" data-ov-ic="' + idx + '">' +
          inner +
          '<span class="sk-icon-tag">' + escHtml(it.tag) + '</span>' +
        '</div>'
      );
    }).join('');

    body.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:8px;">' +
        '<span style="font-size:12.5px;font-weight:900;">🌟 5th Anniversary Profile Icons (Soft Cel-Shading)</span>' +
        '<button type="button" class="sekai-w-pill ' + (iconUpMode ? 'active' : '') + '" id="skOvToggleUp">' + (iconUpMode ? '✓ Xong gắn ảnh' : '📷 Gắn ảnh 10 ô') + '</button>' +
      '</div>' +
      '<div style="font-size:11px;opacity:0.8;margin-bottom:6px;">' +
        (iconUpMode ? 'Chạm vào ô bất kỳ để chọn ảnh chibi riêng của bạn!' : 'Chạm từng ô để đổi nét mặt (cười, nháy mắt, mắt sao, cười tít mắt).') +
      '</div>' +
      '<div class="sk-icon-grid">' + gridHtml + '</div>' +
      '<div style="text-align:center;">' +
        '<button type="button" class="sekai-w-pill active" id="skOvExportPng" style="height:34px;padding:0 16px;">📸 Xuất Thẻ 10 Icon PNG nét căng</button>' +
      '</div>';

    body.querySelector('#skOvToggleUp').addEventListener('click', function () {
      iconUpMode = !iconUpMode;
      playPjskSfx('tap');
      renderIcons10Tab(body);
    });

    var cycleE = ['smile', 'wink', 'laugh', 'star', 'calm'];
    body.querySelectorAll('[data-ov-ic]').forEach(function (el) {
      el.addEventListener('click', function () {
        var idx = parseInt(el.getAttribute('data-ov-ic'), 10);
        if (iconUpMode) {
          ovUploadTarget = { type: 'icon', idx: idx };
          ensureOvInputs().click();
          return;
        }
        var cur = pack.iconExprs[idx] || PROFILE_PACK_10[idx].expr;
        pack.iconExprs[idx] = cycleE[(cycleE.indexOf(cur) + 1) % cycleE.length];
        savePack();
        playPjskSfx('tap');
        renderIcons10Tab(body);
      });
    });

    body.querySelector('#skOvExportPng').addEventListener('click', exportOverhaulPosterPng);
  }

  function svgToImgFixed(svg, w, h, cb) {
    var fixed = svg.replace('width="100%" height="100%"', 'width="' + w + '" height="' + h + '"');
    var img = new Image();
    img.onload = function () { cb(img); };
    img.onerror = function () { cb(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fixed);
  }

  function exportOverhaulPosterPng() {
    var c = document.createElement('canvas');
    c.width = 720; c.height = 920;
    var g = c.getContext('2d');
    var st = getHostState();

    var grd = g.createLinearGradient(0, 0, 720, 920);
    grd.addColorStop(0, '#D6F0FF'); grd.addColorStop(0.5, '#FFE1F1'); grd.addColorStop(1, '#EAE3FF');
    g.fillStyle = grd; g.fillRect(0, 0, 720, 920);

    g.fillStyle = 'rgba(255,255,255,0.94)'; g.strokeStyle = '#7A6799'; g.lineWidth = 4;
    g.fillRect(46, 136, 628, 730); g.strokeRect(46, 136, 628, 730);
    var bG = g.createLinearGradient(46, 136, 674, 136);
    bG.addColorStop(0, '#B7E6FF'); bG.addColorStop(1, '#FFCEE7');
    g.fillStyle = bG; g.fillRect(46, 136, 628, 46); g.strokeRect(46, 136, 628, 46);
    g.fillStyle = '#35274D'; g.font = 'bold 20px monospace'; g.textAlign = 'right';
    g.fillText('_   □   ×', 648, 166);

    g.textAlign = 'center';
    g.fillStyle = '#EC2B7A'; g.font = 'bold 16px sans-serif';
    g.fillText('INKDAY × COLORFUL STAGE!', 360, 242);
    g.fillStyle = '#35274D'; g.font = '900 40px sans-serif';
    g.fillText('Profile Icons Card', 360, 290);
    g.font = 'bold 16px sans-serif'; g.fillStyle = '#766694';
    g.fillText('✦ ' + Math.round(Number(st.coins) || 0) + ' XU  •  💞 KIZUNA LV.' + (Math.floor(pack.kizunaXp / 10) + 1) + '  •  🔥 ' + (Number(st.maxStreak) || 0) + 'D', 360, 326);

    var left = 11;
    function doneOne() {
      if (--left > 0) return;
      try {
        var a = document.createElement('a');
        a.href = c.toDataURL('image/png');
        a.download = 'inkday-pjsk-profile-' + todayYmd() + '.png';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        playPjskSfx('fever');
        safeToast('📸 Đã xuất Thẻ Profile 10 Icon PNG!');
      } catch (_) {
        safeToast('Bạn chụp màn hình để lưu lại giúp mình nha!');
      }
    }

    // Nhân vật chính đứng mép trên khung cửa sổ
    var drawMain = function (im) {
      if (im) {
        var sc = Math.min(150 / im.width, 160 / im.height);
        g.drawImage(im, 58, 22 + (160 - im.height * sc), im.width * sc, im.height * sc);
      }
      doneOne();
    };
    if (pack.customMainImg) {
      var im0 = new Image(); im0.onload = function () { drawMain(im0); }; im0.onerror = function () { drawMain(null); }; im0.src = pack.customMainImg;
    } else {
      svgToImgFixed(buildPjskChibiFullSvg(pack.mainChar, 'expmain', { expr: 'smile', accessories: pack.equippedAcc, outfit: pack.outfit }), 288, 308, drawMain);
    }

    PROFILE_PACK_10.forEach(function (it, idx) {
      var col = idx % 5, row = Math.floor(idx / 5);
      var ix = 76 + col * 116, iy = 398 + row * 144;
      var drawIc = function (im) {
        g.fillStyle = it.bg; g.fillRect(ix, iy, 102, 118);
        if (im) g.drawImage(im, ix + 2, iy + 2, 98, 96);
        g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(ix + 2, iy + 98, 98, 18);
        g.fillStyle = '#35274D'; g.font = 'bold 9px monospace'; g.textAlign = 'center';
        g.fillText(it.tag, ix + 51, iy + 110);
        g.strokeStyle = pack.holoSlots[idx] ? '#FF5DA2' : '#7A6799';
        g.lineWidth = pack.holoSlots[idx] ? 4 : 2.6;
        g.strokeRect(ix, iy, 102, 118);
        doneOne();
      };
      if (pack.customIcons[idx]) {
        var im = new Image(); im.onload = function () { drawIc(im); }; im.onerror = function () { drawIc(null); }; im.src = pack.customIcons[idx];
      } else {
        svgToImgFixed(buildProfilePeekingSvg(it, 'exp' + idx, pack.iconExprs[idx] || it.expr), 200, 200, drawIc);
      }
    });
  }

  /* --- TAB 4: KHO STAMP PJSK ĐÓNG TRỰC TIẾP LÊN LỊCH THÁNG --- */
  function renderStampsTab(body) {
    var countStamped = Object.keys(pack.calendarStamps).length;
    var cardsHtml = PJSK_STAMPS.map(function (s) {
      var owned = pack.ownedStamps.indexOf(s.id) !== -1;
      return (
        '<div class="sk-stamp-card" data-use-st="' + s.id + '" style="background:' + s.bg + ';border-color:' + s.border + ';opacity:' + (owned ? '1' : '0.55') + ';">' +
          '<div style="width:46px;height:46px;border-radius:10px;overflow:hidden;border:1.5px solid ' + s.border + ';flex-shrink:0;">' +
            buildProfilePeekingSvg({ charId: s.charId, bg: s.bg, expr: 'laugh' }, 'st_' + s.id, 'laugh') +
          '</div>' +
          '<div style="min-width:0;">' +
            '<div style="font-size:12px;font-weight:900;">' + s.sub + ' ' + escHtml(s.text) + '</div>' +
            '<div style="font-size:10px;font-weight:700;opacity:0.75;">' + (owned ? 'Chạm để đóng lên Lịch' : ('Khóa • Đổi ' + s.wish + ' 💎 ở Gacha')) + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    body.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:9px;">' +
        '<span style="font-size:12px;font-weight:900;">🏷️ Kho Stamp PJSK (' + countStamped + ' ô lịch đã đóng)</span>' +
        '<button type="button" class="sekai-w-pill" id="skClearAllStamps">🧹 Xóa sạch Stamp</button>' +
      '</div>' +
      '<div class="sk-stamp-grid">' + cardsHtml + '</div>';

    body.querySelectorAll('[data-use-st]').forEach(function (card) {
      card.addEventListener('click', function () {
        var sid = card.getAttribute('data-use-st');
        if (pack.ownedStamps.indexOf(sid) === -1) {
          safeToast('🔒 Stamp này quay Gacha 4★ hoặc đổi bằng Mảnh Ước Nguyện nha!');
          return;
        }
        activeStampId = sid;
        stampPaintMode = true;
        document.getElementById('sekaiWardrobeModal').classList.remove('open');
        renderStampBar();
        playPjskSfx('tap');
        safeToast('🏷️ Chạm thẳng vào bất kỳ ô ngày nào trên Lịch để đóng Stamp!');
      });
    });

    body.querySelector('#skClearAllStamps').addEventListener('click', function () {
      pack.calendarStamps = {};
      savePack();
      applyCalendarStamps();
      safeToast('🧹 Đã gỡ sạch Stamp trên Lịch.');
      renderStampsTab(body);
    });
  }

  /* --- TAB 5: LIVE FOCUS + SUPER FEVER x2 XU + NIGHTCORD 25:00 --- */
  function renderFocusFeverTab(body) {
    var mm = Math.floor(pomoLeft / 60), ss = pomoLeft % 60;
    var hr = new Date().getHours();
    var canNightcord = pack.lastNightcordDate !== todayYmd() && (hr >= 23 || hr < 3);

    body.innerHTML =
      '<div style="text-align:center;padding:12px;border-radius:16px;background:#FFF7FC;border:1.8px solid #D8C9EE;margin-bottom:10px;">' +
        '<div style="font-size:10.5px;font-weight:900;color:#EC2B7A;letter-spacing:1px;">LIVE FOCUS → KÍCH HOẠT 🔥 SUPER FEVER (x2 XU)</div>' +
        '<div id="skOvPomoTxt" style="font-family:ui-monospace,monospace;font-size:32px;font-weight:900;margin:6px 0;">' + pad2(mm) + ':' + pad2(ss) + '</div>' +
        '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:8px;">' +
          '<button type="button" class="sekai-w-pill active" id="skOvPomoBtn">' + (pomoActive ? '⏸ Tạm dừng' : '▶ Bắt đầu Focus') + '</button>' +
          '<button type="button" class="sekai-w-pill" id="skOvPomoSw">' + (pack.pomoMinutes === 25 ? 'Đổi 50p' : 'Đổi 25p') + '</button>' +
          '<button type="button" class="sekai-w-pill ' + (pack.ambientMusicOn ? 'active' : '') + '" id="skOvMusicBtn">' + (pack.ambientMusicOn ? '🎵 Nhạc SEKAI: BẬT' : '🔇 Nhạc SEKAI: TẮT') + '</button>' +
        '</div>' +
        '<div style="font-size:11.5px;font-weight:800;color:#6E5A8A;">' +
          (pack.superFeverReady ? '🔥 SUPER FEVER ĐANG CHỜ: Tick 1 việc bất kỳ trên lịch để nhận thưởng x2 xu!' : 'Hoàn thành 1 phiên tập trung: +15 xu + +3 Kizuna + kích hoạt SUPER FEVER!') +
        '</div>' +
      '</div>' +

      '<div style="padding:10px;border-radius:16px;background:linear-gradient(135deg,#1C213D,#2D264D);color:#F1F5F9;border:1.8px solid #7DD3FC;text-align:center;">' +
        '<div style="font-size:11px;font-weight:900;color:#7DD3FC;letter-spacing:1px;">🌙 SỰ KIỆN ĐÊM NIGHTCORD AT 25:00</div>' +
        '<div style="font-size:12px;margin:4px 0 8px;">Mở sổ sau 23:00–03:00 sáng và cam kết đi ngủ sớm sẽ được Empty Miku tặng <b>+10 💎 Mảnh Ước Nguyện</b>!</div>' +
        '<button type="button" class="sekai-w-pill active" id="skNightcordClaim">' + (canNightcord ? '🌙 Hứa đi ngủ sớm (+10 💎)' : (pack.lastNightcordDate === todayYmd() ? '✓ Đã nhận quà đêm nay' : 'Chỉ mở sau 23:00 đêm')) + '</button>' +
      '</div>';

    body.querySelector('#skOvPomoBtn').addEventListener('click', function () {
      pomoActive = !pomoActive;
      clearInterval(pomoIv);
      if (pomoActive) {
        pomoIv = setInterval(function () {
          if (pomoLeft > 0) {
            pomoLeft -= 1;
            var el = document.getElementById('skOvPomoTxt');
            if (el) el.textContent = pad2(Math.floor(pomoLeft / 60)) + ':' + pad2(pomoLeft % 60);
          } else {
            pomoActive = false;
            clearInterval(pomoIv);
            pomoLeft = pack.pomoMinutes * 60;
            var st = getHostState();
            st.coins = (Number(st.coins) || 0) + 15;
            pack.kizunaXp += 3;
            pack.superFeverReady = true;
            safeSaveHost();
            safeRenderHost();
            savePack();
            renderMainMascotStage();
            playPjskSfx('fever');
            safeToast('🔥 Xong Focus! +15 xu & kích hoạt SUPER FEVER x2 xu cho việc kế tiếp!');
            if (ovTab === 'focus') renderFocusFeverTab(body);
          }
        }, 1000);
      }
      renderFocusFeverTab(body);
    });

    body.querySelector('#skOvPomoSw').addEventListener('click', function () {
      pomoActive = false; clearInterval(pomoIv);
      pack.pomoMinutes = pack.pomoMinutes === 25 ? 50 : 25;
      pomoLeft = pack.pomoMinutes * 60;
      savePack();
      renderFocusFeverTab(body);
    });

    body.querySelector('#skOvMusicBtn').addEventListener('click', function () {
      pack.ambientMusicOn = !pack.ambientMusicOn;
      savePack();
      syncAmbientMusic();
      mountSekaiUtilityIcons();
      renderFocusFeverTab(body);
    });

    body.querySelector('#skNightcordClaim').addEventListener('click', function () {
      if (!canNightcord) {
        safeToast(pack.lastNightcordDate === todayYmd() ? 'Đêm nay bạn đã nhận quà Nightcord rồi — ngủ ngon nhé!' : 'Hẹn gặp lại bạn ở sự kiện Nightcord sau 23:00 đêm nha 🌙');
        return;
      }
      pack.lastNightcordDate = todayYmd();
      pack.wishPieces += 10;
      savePack();
      playPjskSfx('fever');
      renderMainMascotStage();
      renderFocusFeverTab(body);
      safeToast('🌙 Empty Miku đã gửi +10 💎 Mảnh Ước Nguyện! Ngủ ngon nha chủ sổ!');
    });
  }

  function openOverhaulModal(tab) {
    if (tab) ovTab = tab;
    renderOverhaulModal();
    var m = document.getElementById('sekaiWardrobeModal');
    if (m) m.classList.add('open');
  }

  /* --------------------------------------------------------------------------
     13. THEO DÕI CHUYỂN THẾ GIỚI SEKAI & KHỞI CHẠY ĐỒNG BỘ HOÀN HẢO
     -------------------------------------------------------------------------- */
  var prevSekaiState = false;
  var prevWorldState = '';

  function syncOverhaulAll(allowTransition) {
    var on = isSekaiOn();
    var world = getWorldId();

    if (allowTransition && on && (!prevSekaiState || world !== prevWorldState)) {
      playUntitledTransition(world + ' SEKAI');
    }
    prevSekaiState = on;
    prevWorldState = world;

    mountSekaiUtilityIcons();
    renderMainMascotStage();
    applyCalendarStamps();
    syncAmbientMusic();

    if (on) {
      ensureCursorFx();
    } else {
      stampPaintMode = false;
      renderStampBar();
      if (fxCtx) fxCtx.clearRect(0, 0, fxW, fxH);
    }
  }

  // Theo dõi class `sekai-active` và `data-sekai-world` trên <html> từ sekai-theme-addon.js
  var htmlObs = new MutationObserver(function () {
    syncOverhaulAll(true);
  });
  htmlObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-sekai-world'] });

  // Theo dõi khi đổi tháng hoặc khay Tiện ích render lại
  var bodyTimer = null;
  var bodyObs = new MutationObserver(function (muts) {
    var ok = muts.some(function (m) {
      var t = m.target;
      return t && t.nodeType === 1 && !t.closest('#sekaiWardrobeModal, #sekaiStageModal, #sekaiCursorFxCanvas, #sekaiAmbientCanvas, #sekaiUntitledOverlay, #sekaiMainMascotStage');
    });
    if (!ok) return;
    clearTimeout(bodyTimer);
    bodyTimer = setTimeout(function () {
      mountSekaiUtilityIcons();
      applyCalendarStamps();
      if (isSekaiOn()) upgradeCornerCalendarChibis();
    }, 200);
  });
  bodyObs.observe(document.body, { childList: true, subtree: true });

  // Bọc renderAll để tự vẽ lại Stamp & Linh vật SEKAI sau mỗi lần đổi ngày/tháng
  if (typeof window.renderAll === 'function') {
    var oldRA = window.renderAll;
    window.renderAll = function () {
      oldRA();
      syncOverhaulAll(false);
    };
  }

  window.addEventListener('resize', resizeFx, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = document.getElementById('sekaiWardrobeModal');
      if (m) m.classList.remove('open');
      if (stampPaintMode) { stampPaintMode = false; renderStampBar(); }
    }
  });

  window.InkDaySekaiOverhaul = {
    version: '1.0',
    open: openOverhaulModal,
    playTransition: playUntitledTransition
  };

  function bootOverhaul() {
    injectOverhaulCss();
    syncOverhaulAll(false);
    setTimeout(function () { syncOverhaulAll(false); }, 450);
    setTimeout(function () { syncOverhaulAll(false); }, 1500);
    setTimeout(function () { mountSekaiUtilityIcons(); applyCalendarStamps(); }, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootOverhaul);
  } else {
    bootOverhaul();
  }
})();
