/* ============================================================================
   INKDAY × COLORFUL SEKAI OVERHAUL ADD-ON v1.0 (sekai-theme-addon.js)
   Chuyển đổi TOÀN BỘ app InkDay gốc (index.html) sang phong cách & cách vận hành
   của tựa game "Project SEKAI: Colorful Stage!" — đồng bộ 100% Lịch, Việc, Xu,
   Streak, Tủ Đồ và Khay Tiện Ích gốc.

   TÍNH NĂNG ĐẦY ĐỦ:
   1. Thanh chuyển 2 Thế Giới tự rút gọn ngay trong .control-strip:
      - Ô 1 [📓 InkDay]: Hiển thị các ô theme gốc, 4 Mùa & Pixel nguyên bản.
      - Ô 2 [✦ SEKAI]: Ẩn sạch lớp 4 Mùa (0 đè nhau), lột xác toàn bộ UI sang
        Japanese Game Pastel Glass (kể cả khi đang bật Pixel 100%) + 5 SEKAI:
        Stage / School / Empty / Wonderland / Street (nền động 60fps).
   2. Nét vẽ Chibi Anime Illustration (flat cartoon + cel shading + soft colored
      lineart + die-cut white sticker) cho 4 bé Chibi ngồi vắt chân ngay trên
      góc khung Lịch (.calendar-card) + thanh cửa sổ retro "_ □ ×" hoạt động thật.
      Hỗ trợ thả ảnh PNG tách nền nhân vật game yêu thích tự bọc viền sticker.
   3. Cách vận hành chuẩn Colorful Stage!:
      - Hoàn thành việc trên lịch -> bung chữ "PERFECT!" / "★ FULL COMBO! ★" +
        hòa âm synth + sao 4 cánh & pha lê tung tóe + Chibi nhảy ăn mừng!
      - Thẻ Linh vật thêm 2 Thanh Danh Hiệu dài (★★★/★★★★) & thanh LIVE SCORE
        (C -> B -> A -> S) đồng bộ trực tiếp theo tiến độ việc hôm nay.
      - Nút "Vào trận" tự biến thành "🎤 Stage" (và "Túi mù" -> "💎 Gacha",
        "Boss" -> "⚡ Show Live"); hoàn nguyên 100% khi quay về InkDay gốc.
      - Bấm "🎤 Stage" mở Sân Khấu 4 tab: Setlist Hôm Nay (tick việc đồng bộ),
        Live Focus Pomodoro + Vẫy Lightstick (+15 xu), Crystal Gacha 4★ (dùng xu
        thật + 1 lượt miễn phí/ngày) và Studio Chibi + Thẻ 10 Icon xuất PNG.
   Chuẩn ES2017 sạch 100% cho Safari iOS, chống nạp trùng, 0 lỗi cú pháp.
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_SEKAI_V2_LOADED__) return;
  if (!document.querySelector('.app-shell')) return;
  window.__INKDAY_SEKAI_V2_LOADED__ = true;

  var STORAGE_KEY = 'inkday_sekai_v2';

  var WORLDS = [
    { id: 'stage',      name: 'Stage',      icon: '🌸', title: 'STAGE SEKAI // 5TH PASTEL',  duo: [0, 1], grad: ['#D6F0FF', '#FFE1F1', '#EAE3FF'], bar: ['#B7E6FF', '#FFCEE7'], dark: false },
    { id: 'school',     name: 'School',     icon: '🎸', title: 'SCHOOL SEKAI // TWILIGHT',   duo: [0, 3], grad: ['#FFE3C8', '#FBD0E8', '#DED5FF'], bar: ['#FDBA74', '#F9A8D4'], dark: false },
    { id: 'empty',      name: 'Empty',      icon: '💠', title: 'EMPTY SEKAI // NIGHT PRISM', duo: [1, 3], grad: ['#161B30', '#212542', '#2B2246'], bar: ['#303A66', '#4A376E'], dark: true  },
    { id: 'wonderland', name: 'Wonderland', icon: '🎪', title: 'WONDERLAND // SHOWTIME',     duo: [2, 0], grad: ['#FEF3A6', '#FFD0E6', '#C4ECFF'], bar: ['#FDE047', '#FF85B8'], dark: false },
    { id: 'street',     name: 'Street',     icon: '🎧', title: 'STREET SEKAI // VIVID NEON', duo: [3, 2], grad: ['#10182E', '#201A47', '#132E47'], bar: ['#0EA5E9', '#EC4899'], dark: true  }
  ];

  var CHIBI_ROSTER = [
    { id: 0, name: 'Mint Idol',     tag: 'STAGE // 01',  hair: '#6CE5DA', tip: '#FF8FC4', eye: '#35B8B0', bg: '#E0F7FA' },
    { id: 1, name: 'Silver Prism',  tag: 'EMPTY // 02',  hair: '#E3E7F7', tip: '#C4B5FD', eye: '#6EC8F5', bg: '#EEF2FF' },
    { id: 2, name: 'Peach Show',    tag: 'WONDER // 03', hair: '#FF9EC7', tip: '#FFD166', eye: '#FF75A0', bg: '#FFF0F6' },
    { id: 3, name: 'Indigo Beat',   tag: 'STREET // 04', hair: '#4C568F', tip: '#38BDF8', eye: '#F59E0B', bg: '#EFF6FF' }
  ];

  var TITLE_CATALOG = [
    { id: 't-debut',   text: 'Tân Binh Sân Khấu SEKAI', stars: 2, r4: false },
    { id: 't-sniper',  text: 'Chiến Thần Sát Giờ',      stars: 3, r4: false },
    { id: 't-prism',   text: 'Người Giữ Mảnh Pha Lê',   stars: 4, r4: true  },
    { id: 't-2500',    text: 'Cú Đêm 25:00 Empty',      stars: 4, r4: true  },
    { id: 't-fc',      text: 'Idol Sổ Tay Full Combo',  stars: 4, r4: true  },
    { id: 't-matcha',  text: 'Hệ Chill Thưởng Matcha',  stars: 3, r4: false },
    { id: 't-wonder',  text: 'Wonderhoy! Toàn Năng',    stars: 4, r4: true  }
  ];

  var PROFILE_ICONS = [
    { hair: '#6CE5DA', tip: '#FF8FC4', eye: '#35B8B0', bg: '#DFF7FA', expr: 'smile', tag: 'MIKU // 01' },
    { hair: '#E3E7F7', tip: '#C4B5FD', eye: '#6EC8F5', bg: '#EEF2FF', expr: 'calm',  tag: 'EMPTY // 02' },
    { hair: '#FFE066', tip: '#FCA5A5', eye: '#3B82F6', bg: '#FEF9C3', expr: 'wink',  tag: 'RIN // 03' },
    { hair: '#FF9EC7', tip: '#FFE066', eye: '#EC4899', bg: '#FCE7F3', expr: 'laugh', tag: 'EMU // 04' },
    { hair: '#7DD3FC', tip: '#C4B5FD', eye: '#F59E0B', bg: '#E0F2FE', expr: 'star',  tag: 'SHIZU // 05' },
    { hair: '#434A7E', tip: '#60A5FA', eye: '#38BDF8', bg: '#E8ECFF', expr: 'smile', tag: 'ICHI // 06' },
    { hair: '#F4A261', tip: '#FFE08A', eye: '#2A9D8F', bg: '#FEF3C7', expr: 'wink',  tag: 'MINO // 07' },
    { hair: '#FDE68A', tip: '#FDBA74', eye: '#EA580C', bg: '#FFFBEB', expr: 'smile', tag: 'KOHA // 08' },
    { hair: '#F472B6', tip: '#A78BFA', eye: '#10B981', bg: '#FDF2F8', expr: 'laugh', tag: 'MIZU // 09' },
    { hair: '#60A5FA', tip: '#38BDF8', eye: '#2563EB', bg: '#EFF6FF', expr: 'calm',  tag: 'HARU // 10' }
  ];

  function createDefaultCfg() {
    return {
      enabled: false,
      world: 'stage',
      panelCollapsed: false,
      chibiDuo: [0, 1],
      autoDuoByWorld: true,
      customChibi: [null, null],
      equippedTitles: ['t-debut', 't-prism'],
      unlockedTitles: ['t-debut', 't-sniper', 't-prism'],
      holoSlots: { 1: true, 4: true, 8: true },
      iconExprs: {},
      customIcons: {},
      lastFreePullDate: '',
      totalPulls: 0,
      lightstickColor: '#5EEAD4',
      pomoMinutes: 25
    };
  }

  function loadCfg() {
    var def = createDefaultCfg();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return def;
      if (typeof p.enabled === 'boolean') def.enabled = p.enabled;
      if (typeof p.world === 'string' && WORLDS.some(function (w) { return w.id === p.world; })) def.world = p.world;
      if (typeof p.panelCollapsed === 'boolean') def.panelCollapsed = p.panelCollapsed;
      if (Array.isArray(p.chibiDuo) && p.chibiDuo.length === 2) def.chibiDuo = p.chibiDuo;
      if (typeof p.autoDuoByWorld === 'boolean') def.autoDuoByWorld = p.autoDuoByWorld;
      if (Array.isArray(p.customChibi) && p.customChibi.length === 2) def.customChibi = p.customChibi;
      if (Array.isArray(p.equippedTitles) && p.equippedTitles.length === 2) def.equippedTitles = p.equippedTitles;
      if (Array.isArray(p.unlockedTitles)) def.unlockedTitles = p.unlockedTitles;
      if (p.holoSlots && typeof p.holoSlots === 'object') def.holoSlots = p.holoSlots;
      if (p.iconExprs && typeof p.iconExprs === 'object') def.iconExprs = p.iconExprs;
      if (p.customIcons && typeof p.customIcons === 'object') def.customIcons = p.customIcons;
      if (typeof p.lastFreePullDate === 'string') def.lastFreePullDate = p.lastFreePullDate;
      def.totalPulls = Number(p.totalPulls) || 0;
      if (typeof p.lightstickColor === 'string') def.lightstickColor = p.lightstickColor;
      if (Number(p.pomoMinutes) > 0) def.pomoMinutes = Number(p.pomoMinutes);
    } catch (_) {}
    return def;
  }

  var cfg = loadCfg();

  function saveCfg() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
      return true;
    } catch (_) {
      safeToast('⚠️ Bộ nhớ trình duyệt đã đầy — hãy khôi phục bớt ảnh cũ nha!');
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     1. HÀM TIỆN ÍCH & GIAO TIẾP AN TOÀN VỚI STATE GỐC CỦA INKDAY
     -------------------------------------------------------------------------- */
  function escHtml(str) {
    return String(str === null || typeof str === 'undefined' ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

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

  function safeVibrate(pat) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pat);
    } catch (_) {}
  }

  function getTodayTaskStats() {
    var st = getHostState();
    var day = getSelectedDateSafe();
    var all = Array.isArray(st.tasks) ? st.tasks : [];
    var list = all.filter(function (t) { return t && t.date === day; });
    var done = list.filter(function (t) { return t.done; }).length;
    var pct = list.length > 0 ? Math.round((done / list.length) * 100) : 0;
    var rank = 'C';
    if (list.length > 0 && done === list.length) rank = 'S';
    else if (pct >= 70) rank = 'A';
    else if (pct >= 35) rank = 'B';
    return { day: day, list: list, done: done, total: list.length, pct: pct, rank: rank };
  }

  /* --------------------------------------------------------------------------
     2. WEB AUDIO SYNTH — ÂM THANH CHUẨN GAME NHẬT COLORFUL STAGE
     -------------------------------------------------------------------------- */
  var synthCtx = null;

  function playSekaiSfx(kind) {
    try {
      var st = getHostState();
      if (st && st.soundOn === false) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!synthCtx) synthCtx = new AC();
      if (synthCtx.state === 'suspended') synthCtx.resume();
      var now = synthCtx.currentTime;

      var note = function (freq, delay, dur, type, vol) {
        var osc = synthCtx.createOscillator();
        var g = synthCtx.createGain();
        osc.type = type || 'triangle';
        osc.frequency.setValueAtTime(freq, now + delay);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(vol || 0.045, now + delay + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + (dur || 0.2));
        osc.connect(g);
        g.connect(synthCtx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + (dur || 0.2) + 0.02);
      };

      if (kind === 'tap') {
        note(784, 0, 0.08, 'sine', 0.032);
        note(1174, 0.02, 0.09, 'sine', 0.024);
      } else if (kind === 'perfect') {
        note(880, 0, 0.14, 'triangle', 0.048);
        note(1318.5, 0.03, 0.18, 'sine', 0.042);
        note(1760, 0.06, 0.22, 'sine', 0.032);
      } else if (kind === 'fullcombo') {
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach(function (f, i) {
          note(f, i * 0.065, 0.34, 'triangle', 0.045);
        });
      } else if (kind === 'gacha') {
        [440, 554.37, 659.25, 880, 1108.73].forEach(function (f, i) {
          note(f, i * 0.09, 0.25, 'sine', 0.042);
        });
      } else if (kind === 'rainbow') {
        [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98].forEach(function (f, i) {
          note(f, i * 0.055, 0.42, 'triangle', 0.05);
        });
      } else if (kind === 'world') {
        note(587.33, 0, 0.15, 'sine', 0.035);
        note(880, 0.07, 0.22, 'triangle', 0.04);
      }
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
     3. HỆ THỐNG NÉT VẼ CHIBI ANIME ILLUSTRATION (FLAT CARTOON + CEL SHADING
        + SOFT COLORED LINEART + DIE-CUT WHITE STICKER — 4 NHÂN VẬT CHUẨN GAME)
     -------------------------------------------------------------------------- */
  function buildChibiStickerSvg(charId, slotSuffix, exprOverride) {
    var uid = 'sk' + charId + '_' + slotSuffix;
    var expr = exprOverride || 'default';
    var ink = '#3D2F52';

    // Bảng màu & cấu hình 4 nhân vật chuẩn phong cách Project SEKAI 5th Anniversary
    var palettes = {
      0: { // Mint-Teal & Coral-Pink Twin-tails (Virtual Singer — Stage/School)
        tilt: -5,
        hairTop: '#8FF0E6', hairMid: '#58D6CD', hairTip: '#FF8FC4', hairShade: '#38AFA8',
        hl: '#E6FFFC', eyeTop: '#334770', eyeMid: '#43C9C0', eyeBot: '#C8FFF8',
        dress: '#475275', dressShade: '#353D5C', accent: '#FF78B4', accent2: '#FFE066',
        sock: '#FFFFFF', shoe: '#3D2F52', hairStyle: 'twintail'
      },
      1: { // Silver-White & Lavender Flowing Twin-tails (Empty SEKAI)
        tilt: 4,
        hairTop: '#F8F7FF', hairMid: '#DEE5F8', hairTip: '#C4B5FD', hairShade: '#AEB9DC',
        hl: '#FFFFFF', eyeTop: '#4A5585', eyeMid: '#7DD3FC', eyeBot: '#E6F5FF',
        dress: '#FFFFFF', dressShade: '#DFE6FA', accent: '#93C5FD', accent2: '#C4B5FD',
        sock: '#F1F5F9', shoe: '#5A678A', hairStyle: 'longtwin'
      },
      2: { // Peach-Pink Fluffy Bob + Ahoge (Wonderland SEKAI)
        tilt: 6,
        hairTop: '#FFC2DC', hairMid: '#FF8FBE', hairTip: '#FFD97D', hairShade: '#E86CA2',
        hl: '#FFF0F7', eyeTop: '#6B365E', eyeMid: '#FF6EA6', eyeBot: '#FFD6E9',
        dress: '#FFF4B8', dressShade: '#FDE07A', accent: '#6EE7B7', accent2: '#FF78B4',
        sock: '#FFFFFF', shoe: '#FF78B4', hairStyle: 'bob'
      },
      3: { // Indigo & Neon-Cyan Side-Ponytail + Hoodie (Street SEKAI)
        tilt: -4,
        hairTop: '#6371B3', hairMid: '#454F85', hairTip: '#38BDF8', hairShade: '#313863',
        hl: '#C7E8FF', eyeTop: '#4D3A24', eyeMid: '#F59E0B', eyeBot: '#FEF08A',
        dress: '#38BDF8', dressShade: '#229AD1', accent: '#F472B6', accent2: '#FEF08A',
        sock: '#334155', shoe: '#EC4899', hairStyle: 'sidepony'
      }
    };
    var p = palettes[charId] || palettes[0];

    // Hình dáng tóc sau & silhouette viền trắng die-cut theo kiểu tóc
    var backHairSilhouette = '';
    var backHairDraw = '';
    var hairRibbons = '';
    if (p.hairStyle === 'twintail') {
      backHairSilhouette =
        '<path d="M35 36 C11 39, 5 74, 15 103 C23 99, 30 85, 34 67 Z"/>' +
        '<path d="M101 36 C125 39, 131 74, 121 103 C113 99, 106 85, 102 67 Z"/>';
      backHairDraw =
        '<path d="M36 37 C12 40, 6 74, 16 102 C24 98, 31 84, 35 66 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M22 57 C16 72, 16 88, 19 98 C25 92, 30 81, 33 66 Z" fill="' + p.hairShade + '" opacity="0.34"/>' +
        '<path d="M100 37 C124 40, 130 74, 120 102 C112 98, 105 84, 101 66 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M114 57 C120 72, 120 88, 117 98 C111 92, 106 81, 103 66 Z" fill="' + p.hairShade + '" opacity="0.34"/>';
      hairRibbons =
        '<path d="M28 33 L39 36 L34 46 L25 40 Z" fill="' + p.accent + '" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M108 33 L97 36 L102 46 L111 40 Z" fill="' + p.accent + '" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>';
    } else if (p.hairStyle === 'longtwin') {
      backHairSilhouette =
        '<path d="M36 38 C16 46, 11 86, 21 112 C30 104, 36 88, 39 68 Z"/>' +
        '<path d="M100 38 C120 46, 125 86, 115 112 C106 104, 100 88, 97 68 Z"/>';
      backHairDraw =
        '<path d="M36 39 C17 47, 12 86, 22 110 C30 103, 36 87, 39 68 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M100 39 C119 47, 124 86, 114 110 C106 103, 100 87, 97 68 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>';
      hairRibbons =
        '<circle cx="34" cy="40" r="5" fill="' + p.accent + '" stroke="' + ink + '" stroke-width="1.8"/>' +
        '<circle cx="102" cy="40" r="5" fill="' + p.accent + '" stroke="' + ink + '" stroke-width="1.8"/>';
    } else if (p.hairStyle === 'bob') {
      backHairSilhouette =
        '<path d="M30 48 C22 68, 26 88, 38 92 L98 92 C110 88, 114 68, 106 48 Z"/>' +
        '<path d="M68 18 C72 6, 84 8, 78 20"/>';
      backHairDraw =
        '<path d="M31 48 C23 68, 27 87, 39 91 L97 91 C109 87, 113 68, 105 48 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M68 19 C72 7, 84 9, 77 20" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      hairRibbons =
        '<path d="M88 30 L90 34.5 L95 35 L91.2 38.2 L92.3 43 L88 40.3 L83.7 43 L84.8 38.2 L81 35 L86 34.5 Z" fill="#FFF08A" stroke="' + ink + '" stroke-width="1.4" stroke-linejoin="round"/>';
    } else {
      backHairSilhouette =
        '<path d="M98 36 C122 40, 128 74, 117 100 C109 94, 103 82, 99 66 Z"/>' +
        '<path d="M34 50 C28 66, 30 82, 40 87 L96 87 Z"/>';
      backHairDraw =
        '<path d="M98 37 C121 41, 127 74, 116 99 C108 93, 102 81, 98 66 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M34 50 C29 66, 31 81, 41 86 L95 86 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1"/>';
      hairRibbons =
        '<rect x="93" y="34" width="11" height="6" rx="3" transform="rotate(20 98 37)" fill="' + p.accent + '" stroke="' + ink + '" stroke-width="1.7"/>';
    }

    // Biểu cảm mắt (hỗ trợ nhấp nhảy đổi biểu cảm!)
    var eyesMarkup = '';
    var mouthMarkup = '<path d="M64.5 72 Q66.5 74.8 68 72.5 Q69.5 74.8 71.5 72" stroke="#6E495C" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>';
    if (expr === 'happy' || charId === 2) {
      eyesMarkup =
        '<path d="M47 61 C50.5 54, 58.5 54, 61.5 61" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M74.5 61 C77.5 54, 85.5 54, 89 61" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M46 58 L43 56.5 M90 58 L93 56.5" stroke="' + ink + '" stroke-width="2" stroke-linecap="round"/>';
      mouthMarkup = '<path d="M63.5 71 Q68 77.5 72.5 71 Z" fill="#FF8FA3" stroke="#6E495C" stroke-width="1.7" stroke-linejoin="round"/>';
    } else if (expr === 'wink' || charId === 0) {
      eyesMarkup =
        // Mắt trái long lanh 3 tầng cel-shading
        '<path d="M46 56 C49.5 50.5, 57.5 50.5, 61 56" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<ellipse cx="53.5" cy="61.5" rx="6.4" ry="7.6" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="53.5" cy="60.3" rx="3.4" ry="4.3" fill="' + p.eyeTop + '"/>' +
        '<path d="M49 65.5 C51.5 68.5, 55.5 68.5, 58 65.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.88"/>' +
        '<circle cx="50.6" cy="57.4" r="2.6" fill="#FFFFFF"/>' +
        '<circle cx="56.4" cy="64.6" r="1.2" fill="#FFFFFF"/>' +
        // Mắt phải nháy tinh nghịch
        '<path d="M74.5 61 C78 55, 86 55, 89.5 61" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M87 58.5 L91.5 57" stroke="' + ink + '" stroke-width="2" stroke-linecap="round"/>';
    } else {
      eyesMarkup =
        '<path d="M46 56 C49.5 51, 57.5 51, 61 56" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="53.5" cy="61.5" rx="6.2" ry="7.3" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="53.5" cy="60.3" rx="3.3" ry="4.1" fill="' + p.eyeTop + '"/>' +
        '<path d="M49 65.5 C51.5 68.2, 55.5 68.2, 58 65.5" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" opacity="0.85"/>' +
        '<circle cx="50.7" cy="57.5" r="2.5" fill="#FFFFFF"/>' +
        '<circle cx="56.2" cy="64.4" r="1.2" fill="#FFFFFF"/>' +

        '<path d="M75 56 C78.5 51, 86.5 51, 90 56" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="82.5" cy="61.5" rx="6.2" ry="7.3" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="82.5" cy="60.3" rx="3.3" ry="4.1" fill="' + p.eyeTop + '"/>' +
        '<path d="M78 65.5 C80.5 68.2, 84.5 68.2, 87 65.5" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" opacity="0.85"/>' +
        '<circle cx="79.7" cy="57.5" r="2.5" fill="#FFFFFF"/>' +
        '<circle cx="85.2" cy="64.4" r="1.2" fill="#FFFFFF"/>';
      mouthMarkup = '<path d="M64.5 72.5 Q68 75.3 71.5 72.5" stroke="#6E495C" stroke-width="1.9" stroke-linecap="round"/>';
    }

    return (
      '<svg viewBox="0 0 136 146" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="' + uid + 'H" x1="20" y1="16" x2="114" y2="112" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="' + p.hairTop + '"/>' +
            '<stop offset="65%" stop-color="' + p.hairMid + '"/>' +
            '<stop offset="100%" stop-color="' + p.hairTip + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + uid + 'E" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + p.eyeTop + '"/>' +
            '<stop offset="55%" stop-color="' + p.eyeMid + '"/>' +
            '<stop offset="100%" stop-color="' + p.eyeBot + '"/>' +
          '</linearGradient>' +
        '</defs>' +

        '<g transform="rotate(' + p.tilt + ' 68 78)">' +
          // 1. LỚP DIE-CUT STICKER TRẮNG BAO TRỌN DÁNG NHÂN VẬT
          '<g stroke="#FFFFFF" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">' +
            backHairSilhouette +
            '<path d="M36 53 C35 23, 101 23, 100 53 C100 74, 86 86, 68 86 C50 86, 36 74, 36 53 Z"/>' +
            '<path d="M48 84 L88 84 L95 116 L41 116 Z"/>' +
            '<path d="M49 114 L46 132 C46 136, 55 136, 57 132 L59 115 Z"/>' +
            '<path d="M77 115 L79 132 C81 136, 90 136, 90 132 L87 114 Z"/>' +
          '</g>' +

          // 2. TÓC SAU + DÂY NƠ
          backHairDraw +
          hairRibbons +

          // 3. ĐÔI CHÂN NGỒI THÕNG QUA MÉP LỊCH
          '<path d="M50 113 L47 129 C47 134, 56 134, 58 129 L60 114 Z" fill="' + p.sock + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M47 125 C47 134, 56 134, 58 126 Z" fill="' + p.shoe + '" stroke="' + ink + '" stroke-width="1.8"/>' +
          '<path d="M76 114 L78 129 C80 134, 89 134, 89 129 L86 113 Z" fill="' + p.sock + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M78 126 C80 134, 89 134, 89 125 Z" fill="' + p.shoe + '" stroke="' + ink + '" stroke-width="1.8"/>' +

          // 4. TRANG PHỤC ANIME CEL-SHADED + CỔ ÁO + NƠ
          '<path d="M48 84 L88 84 L95 115 L41 115 Z" fill="' + p.dress + '" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
          '<path d="M43 105 L93 105 L95 115 L41 115 Z" fill="' + p.dressShade + '"/>' +
          '<path d="M53 84 L68 99 L83 84 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<path d="M68 95 L61 91 L61 100 Z M68 95 L75 91 L75 100 Z" fill="' + p.accent + '" stroke="' + ink + '" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<circle cx="68" cy="95.5" r="2.7" fill="' + p.accent2 + '" stroke="' + ink + '" stroke-width="1.4"/>' +

          // Hai tay chống nhẹ lên mép cửa sổ
          '<path d="M48 89 C40 95, 39 105, 45 109 C49 110, 52 105, 51 99" fill="#FFF3EA" stroke="' + ink + '" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M88 89 C96 95, 97 105, 91 109 C87 110, 84 105, 85 99" fill="#FFF3EA" stroke="' + ink + '" stroke-width="1.9" stroke-linecap="round"/>' +

          // 5. KHUÔN MẶT CHIBI MÁ PHÚNG PHÍNH + BÓNG CEL DƯỚI MÁI
          '<path d="M38 54 C38 29, 98 29, 98 54 C98 74, 85 85.5, 68 85.5 C51 85.5, 38 74, 38 54 Z" fill="#FFF3EA" stroke="' + ink + '" stroke-width="2.1"/>' +
          '<path d="M40 50 C49 58, 87 58, 96 50 C92 41, 44 41, 40 50 Z" fill="#F2C4BB" opacity="0.42"/>' +

          // 6. MẮT, MÁ HỒNG & MIỆNG
          eyesMarkup +
          '<ellipse cx="45" cy="70" rx="5.5" ry="3.1" fill="#FFA4C8" opacity="0.62"/>' +
          '<ellipse cx="91" cy="70" rx="5.5" ry="3.1" fill="#FFA4C8" opacity="0.62"/>' +
          mouthMarkup +

          // 7. TÓC MÁI NHIỀU LỚP + DẢI HIGHLIGHT ANIME
          '<path d="M35 55 C33 24, 53 15, 68 16 C83 15, 103 24, 101 55 C98 64, 95 71, 93 76 C94 63, 93 53, 89 45 C86 53, 81 57, 77 60 C78 52, 75 45, 71 40 C69 50, 65 56, 60 60 C61 51, 59 44, 54 41 C52 49, 48 54, 44 57 C43 52, 43 48, 42 45 C40 55, 41 65, 43 76 C40 70, 36 63, 35 55 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
          '<path d="M46 34 Q54 29 62 33 Q68 29 75 33 Q83 29 90 34" stroke="' + p.hl + '" stroke-width="3.2" stroke-linecap="round" opacity="0.86"/>' +
        '</g>' +
      '</svg>'
    );
  }

  function buildPeekingIconSvg(ic, idx, exprOverride) {
    var uid = 'skIc_' + idx;
    var expr = exprOverride || ic.expr || 'smile';
    var ink = '#3D2F52';
    var eyes = '';
    if (expr === 'wink') {
      eyes =
        '<path d="M23 58 C27 51, 35 51, 39 58" stroke="' + ink + '" stroke-width="3.3" stroke-linecap="round"/>' +
        '<path d="M58 53 C62 47, 70 47, 74 53" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<ellipse cx="66" cy="59" rx="6.6" ry="8" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="66" cy="57.5" rx="3.4" ry="4.4" fill="#2F3B66"/>' +
        '<circle cx="63" cy="54.5" r="2.6" fill="#FFFFFF"/>';
    } else if (expr === 'laugh') {
      eyes =
        '<path d="M23 58 L31 50 L39 58" stroke="' + ink + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M61 58 L69 50 L77 58" stroke="' + ink + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (expr === 'star') {
      eyes =
        '<path d="M31 48 L33.5 54 L40 54.8 L35 59 L36.3 65 L31 61.8 L25.7 65 L27 59 L22 54.8 L28.5 54 Z" fill="#FFE066" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M69 48 L71.5 54 L78 54.8 L73 59 L74.3 65 L69 61.8 L63.7 65 L65 59 L60 54.8 L66.5 54 Z" fill="#FFE066" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>';
    } else {
      eyes =
        '<path d="M24 53 C28 47, 36 47, 40 53" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<ellipse cx="32" cy="59" rx="6.6" ry="8" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="32" cy="57.5" rx="3.4" ry="4.4" fill="#2F3B66"/>' +
        '<circle cx="29" cy="54.5" r="2.6" fill="#FFFFFF"/>' +
        '<path d="M60 53 C64 47, 72 47, 76 53" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<ellipse cx="68" cy="59" rx="6.6" ry="8" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="68" cy="57.5" rx="3.4" ry="4.4" fill="#2F3B66"/>' +
        '<circle cx="65" cy="54.5" r="2.6" fill="#FFFFFF"/>';
    }

    return (
      '<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="' + uid + 'H" x1="10" y1="8" x2="90" y2="85" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="' + ic.hair + '"/>' +
            '<stop offset="100%" stop-color="' + ic.tip + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + uid + 'E" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#33416B"/>' +
            '<stop offset="55%" stop-color="' + ic.eye + '"/>' +
            '<stop offset="100%" stop-color="#E6FAFF"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect width="100" height="100" fill="' + ic.bg + '"/>' +
        '<path d="M12 18 L14 12 L16 18 L22 20 L16 22 L14 28 L12 22 L6 20 Z" fill="#FFFFFF" opacity="0.9"/>' +
        '<path d="M12 62 C12 24, 88 24, 88 62 C88 86, 72 96, 50 96 C28 96, 12 86, 12 62 Z" fill="#FFF3EA" stroke="' + ink + '" stroke-width="2.6"/>' +
        '<path d="M14 55 C26 65, 74 65, 86 55 C82 42, 18 42, 14 55 Z" fill="#F2C4BB" opacity="0.4"/>' +
        eyes +
        '<ellipse cx="20" cy="69" rx="6" ry="3.4" fill="#FFA4C8" opacity="0.65"/>' +
        '<ellipse cx="80" cy="69" rx="6" ry="3.4" fill="#FFA4C8" opacity="0.65"/>' +
        '<path d="M45 73 Q50 78 55 73" stroke="#6E495C" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M8 62 C7 18, 32 8, 50 9 C68 8, 93 18, 92 62 C89 72, 85 80, 82 84 C84 68, 82 54, 76 44 C72 54, 66 59, 60 62 C62 52, 58 43, 52 38 C49 50, 44 57, 38 61 C40 50, 36 42, 30 40 C27 49, 23 55, 18 59 C17 67, 17 75, 19 84 C15 78, 10 70, 8 62 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M24 30 Q36 24 48 29 Q60 24 76 30" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" opacity="0.82"/>' +
      '</svg>'
    );
  }

  /* --------------------------------------------------------------------------
     4. CSS TOÀN DIỆN (PHỦ SẠCH KỂ CẢ KHI BẬT PIXEL 100%, ZERO XUNG ĐỘT 4 MÙA)
     -------------------------------------------------------------------------- */
  function injectStyles() {
    if (document.getElementById('inkdaySekaiV2Css')) return;
    var st = document.createElement('style');
    st.id = 'inkdaySekaiV2Css';
    st.textContent = `
      /* === THANH CHUYỂN 2 THẾ GIỚI TỰ RÚT GỌN TRONG .control-strip === */
      #sekaiDualBar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        width: 100%;
        margin-bottom: 7px;
      }
      .sekai-seg-group {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px;
        border-radius: 999px;
        border: 1.8px solid var(--ink, #221A26);
        background: var(--surface-soft, #FFF2F8);
      }
      .sekai-seg-btn {
        height: 25px;
        padding: 0 10px;
        border-radius: 999px;
        border: none;
        background: transparent;
        color: var(--ink, #221A26);
        font-family: var(--font-hand, sans-serif);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        transition: background 0.16s ease, color 0.16s ease;
      }
      .sekai-seg-btn.active-ink {
        background: var(--accent-3, #FEF08A);
        color: #221A26;
        box-shadow: 0 1px 4px rgba(34, 26, 38, 0.18);
      }
      .sekai-seg-btn.active-sekai {
        background: linear-gradient(135deg, #FF75B5, #56CCF2);
        color: #FFFFFF;
        box-shadow: 0 2px 8px rgba(86, 204, 242, 0.4);
      }
      .sekai-collapse-btn {
        height: 26px;
        padding: 0 8px;
        border-radius: 999px;
        border: 1.6px solid var(--ink, #221A26);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #221A26);
        font-family: var(--font-hand, sans-serif);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }

      /* Ẩn hàng theme gốc khi bật SEKAI hoặc khi thu gọn */
      html.sekai-active .sekai-orig-theme-row,
      html.sekai-active .sekai-orig-theme-dot,
      .sekai-themes-collapsed .sekai-orig-theme-row,
      .sekai-themes-collapsed .sekai-orig-theme-dot {
        display: none !important;
      }

      /* Dải chọn 5 Thế Giới SEKAI nằm thay đúng vị trí dải theme gốc */
      #sekaiWorldsStrip {
        display: none;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 5px;
        width: 100%;
        margin-bottom: 7px;
      }
      html.sekai-active #sekaiWorldsStrip {
        display: flex;
      }
      html.sekai-active .sekai-themes-collapsed #sekaiWorldsStrip {
        display: none !important;
      }
      .sekai-w-pill {
        height: 26px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1.6px solid #7C6899;
        background: rgba(255, 255, 255, 0.88);
        color: #36284F;
        font-family: var(--font-hand, sans-serif);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .sekai-w-pill.active {
        background: linear-gradient(135deg, #FF75B5, #56CCF2);
        color: #FFFFFF;
        border-color: #FFFFFF;
        box-shadow: 0 2px 8px rgba(255, 117, 181, 0.38);
      }

      /* === NỀN ĐỘNG SEKAI 60FPS === */
      #sekaiAmbientCanvas {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 0;
        display: none;
      }
      html.sekai-active #sekaiAmbientCanvas { display: block; }

      /* TẠM ẨN SẠCH HỆ 4 MÙA KHI BẬT SEKAI -> 0 XUNG ĐỘT */
      html.sekai-active #sdSeasonsCanvas,
      html.sekai-active #sdCornerDock,
      html.sekai-active #sdCountdownPill,
      html.sekai-active #sdFloatingBubble,
      html.sekai-active #sdSeasonDecorLayer,
      html.sekai-active .sd-corner-foliage {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      /* === PALETTE 5 SEKAI WORLDS (Ghi đè cả html.px-mode cho mượt mà) === */
      html.sekai-active,
      html.sekai-active.px-mode {
        --sk-bg-1: #D6F0FF;
        --sk-bg-2: #FFE1F1;
        --sk-bg-3: #EAE3FF;
        --sk-win: rgba(255, 255, 255, 0.86);
        --sk-soft: rgba(255, 245, 252, 0.90);
        --sk-bar: linear-gradient(90deg, #B7E6FF, #FFCEE7);
        --sk-line: #7A6799;
        --sk-ink: #35274D;
        --sk-muted: #766694;
        --sk-acc: #FF6DB0;
        --sk-acc2: #4AC7F5;
        --sk-shadow: rgba(110, 84, 152, 0.22);

        --ink: var(--sk-ink) !important;
        --ink-muted: var(--sk-muted) !important;
        --surface: var(--sk-win) !important;
        --surface-soft: var(--sk-soft) !important;
        --accent-1: var(--sk-acc) !important;
        --accent-2: var(--sk-acc2) !important;
        --accent-3: #FFF2A6 !important;
        --shadow-color: var(--sk-shadow) !important;
      }
      html.sekai-active[data-sekai-world="school"] {
        --sk-bg-1: #FFE3C8; --sk-bg-2: #FBD0E8; --sk-bg-3: #DED5FF;
        --sk-bar: linear-gradient(90deg, #FDBA74, #F9A8D4);
        --sk-acc: #F97316; --sk-acc2: #EC4899;
      }
      html.sekai-active[data-sekai-world="empty"] {
        --sk-bg-1: #161B30; --sk-bg-2: #212542; --sk-bg-3: #2B2246;
        --sk-win: rgba(29, 34, 62, 0.88); --sk-soft: rgba(40, 47, 82, 0.90);
        --sk-bar: linear-gradient(90deg, #303A66, #4A376E);
        --sk-line: #7DD3FC; --sk-ink: #F1F5F9; --sk-muted: #A4B5D0;
        --sk-acc: #38BDF8; --sk-acc2: #C084FC; --sk-shadow: rgba(0, 0, 0, 0.45);
      }
      html.sekai-active[data-sekai-world="wonderland"] {
        --sk-bg-1: #FEF3A6; --sk-bg-2: #FFD0E6; --sk-bg-3: #C4ECFF;
        --sk-bar: linear-gradient(90deg, #FDE047, #FF85B8);
        --sk-acc: #EC2B7A; --sk-acc2: #F59E0B;
      }
      html.sekai-active[data-sekai-world="street"] {
        --sk-bg-1: #10182E; --sk-bg-2: #201A47; --sk-bg-3: #132E47;
        --sk-win: rgba(23, 29, 55, 0.88); --sk-soft: rgba(34, 42, 74, 0.90);
        --sk-bar: linear-gradient(90deg, #0EA5E9, #EC4899);
        --sk-line: #38BDF8; --sk-ink: #F8FAFC; --sk-muted: #9CB0CE;
        --sk-acc: #22D3EE; --sk-acc2: #F472B6; --sk-shadow: rgba(0, 0, 0, 0.48);
      }

      html.sekai-active body,
      html.sekai-active.px-mode body {
        background: linear-gradient(150deg, var(--sk-bg-1), var(--sk-bg-2) 52%, var(--sk-bg-3)) fixed !important;
        background-image: linear-gradient(150deg, var(--sk-bg-1), var(--sk-bg-2) 52%, var(--sk-bg-3)) !important;
        font-family: "Quicksand", "Nunito", ui-rounded, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
      }
      html.sekai-active.px-mode .app-shell,
      html.sekai-active.px-mode .sketch-btn,
      html.sekai-active.px-mode .cal-cell,
      html.sekai-active.px-mode .task-card {
        font-family: "Quicksand", "Nunito", ui-rounded, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
        letter-spacing: normal !important;
      }
      html.sekai-active .app-shell { position: relative; z-index: 2; }

      /* Đồng bộ mọi thẻ sang Soft Pastel Glass (vượt specificity của pixel.js) */
      html.sekai-active .sketch-card,
      html.sekai-active.px-mode .sketch-card,
      html.sekai-active .mascot-card,
      html.sekai-active.px-mode .mascot-card,
      html.sekai-active .calendar-card,
      html.sekai-active.px-mode .calendar-card,
      html.sekai-active .task-card,
      html.sekai-active.px-mode .task-card,
      html.sekai-active .energy-bar-card,
      html.sekai-active.px-mode .energy-bar-card,
      html.sekai-active .control-strip,
      html.sekai-active.px-mode .control-strip,
      html.sekai-active #inkdayCountdownBox,
      html.sekai-active.px-mode #inkdayCountdownBox,
      html.sekai-active .bottom-dock,
      html.sekai-active.px-mode .bottom-dock,
      html.sekai-active #inkdayUtilityTray,
      html.sekai-active.px-mode #inkdayUtilityTray {
        border: 2px solid var(--sk-line) !important;
        border-radius: 20px !important;
        background: var(--sk-win) !important;
        backdrop-filter: blur(10px) !important;
        -webkit-backdrop-filter: blur(10px) !important;
        box-shadow: 0 6px 18px var(--sk-shadow), 2.5px 2.5px 0 rgba(122, 103, 153, 0.22) !important;
      }

      html.sekai-active .sketch-btn,
      html.sekai-active.px-mode .sketch-btn {
        border: 1.8px solid var(--sk-line) !important;
        border-radius: 14px !important;
        box-shadow: 0 3px 8px var(--sk-shadow) !important;
      }
      html.sekai-active .sketch-btn.primary,
      html.sekai-active.px-mode .sketch-btn.primary {
        background: linear-gradient(135deg, var(--sk-acc), var(--sk-acc2)) !important;
        color: #FFFFFF !important;
        border-color: rgba(255, 255, 255, 0.85) !important;
      }

      html.sekai-active .cal-cell,
      html.sekai-active.px-mode .cal-cell {
        border-radius: 11px !important;
      }
      html.sekai-active .cal-cell.selected,
      html.sekai-active .cal-cell.today {
        border-color: var(--sk-acc) !important;
        box-shadow: 0 0 0 2px rgba(255, 109, 176, 0.3) !important;
      }

      /* === PJSK TITLE BADGES + LIVE SCORE GAUGE TRONG .mascot-card === */
      #sekaiMascotHud {
        display: none;
        margin-top: 9px;
        padding-top: 8px;
        border-top: 1.6px dashed rgba(122, 103, 153, 0.35);
      }
      html.sekai-active #sekaiMascotHud { display: block; }
      .sk-hud-titles {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
        margin-bottom: 7px;
      }
      .sk-title-pill {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        padding: 4px 8px;
        border-radius: 999px;
        border: 1.6px solid var(--sk-line);
        background: linear-gradient(90deg, #FFFDF7, #FFE9F5);
        color: #35274D;
        font-family: var(--font-hand, sans-serif);
        font-size: 10.5px;
        font-weight: 800;
        cursor: pointer;
        overflow: hidden;
      }
      .sk-title-pill.r4 {
        background: linear-gradient(90deg, #FEF08A, #FBCFE8, #BAE6FD);
      }
      .sk-title-pill span.txt {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sk-live-bar-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .sk-rank-badge {
        min-width: 28px;
        height: 22px;
        padding: 0 6px;
        border-radius: 8px;
        background: linear-gradient(135deg, #FF75B5, #56CCF2);
        color: #FFFFFF;
        font-family: var(--font-hand, sans-serif);
        font-size: 11.5px;
        font-weight: 900;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .sk-rank-badge.rank-s {
        background: linear-gradient(135deg, #FACC15, #FF5DA2, #38BDF8);
      }
      .sk-gauge-track {
        flex: 1 1 auto;
        height: 10px;
        border-radius: 999px;
        background: rgba(122, 103, 153, 0.18);
        border: 1.4px solid var(--sk-line);
        overflow: hidden;
      }
      .sk-gauge-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #56CCF2, #FF75B5, #FACC15);
        transition: width 0.35s ease;
      }
      .sk-gauge-lbl {
        font-family: var(--font-hand, sans-serif);
        font-size: 10.5px;
        font-weight: 800;
        color: var(--sk-ink);
        white-space: nowrap;
      }

      /* === CỬA SỔ RETRO "_ □ ×" + 2 BÉ CHIBI NGỒI GÓC LỊCH (.calendar-card) === */
      html.sekai-active .calendar-card,
      html.sekai-active.px-mode .calendar-card {
        position: relative !important;
        overflow: visible !important;
        margin-top: 52px !important;
        padding-top: 44px !important;
      }
      #sekaiCalWinBar {
        display: none;
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 32px;
        padding: 0 9px 0 132px;
        border-radius: 18px 18px 0 0;
        background: var(--sk-bar);
        border-bottom: 1.8px solid var(--sk-line);
        align-items: center;
        justify-content: space-between;
        z-index: 4;
      }
      html.sekai-active #sekaiCalWinBar { display: flex; }
      .sekai-cal-win-tag {
        font-family: var(--font-hand, sans-serif);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.5px;
        color: var(--sk-ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sekai-win-btns {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
      .sekai-win-btn {
        width: 21px; height: 21px;
        border-radius: 6px;
        border: 1.5px solid var(--sk-line);
        background: rgba(255, 255, 255, 0.88);
        color: #35274D;
        font-size: 11px;
        font-weight: 900;
        line-height: 1;
        cursor: pointer;
        padding: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      #sekaiCalChibis {
        display: none;
        position: absolute;
        top: -58px;
        left: 8px;
        z-index: 6;
        align-items: flex-end;
        pointer-events: none;
      }
      html.sekai-active #sekaiCalChibis { display: flex; }
      .sekai-corner-chibi {
        width: 76px;
        height: 82px;
        cursor: pointer;
        pointer-events: auto;
        filter: drop-shadow(0 4px 8px rgba(90, 68, 130, 0.26));
        animation: sekaiChibiBob 3.4s ease-in-out infinite;
        transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1);
        user-select: none;
      }
      .sekai-corner-chibi:nth-child(2) {
        width: 70px;
        height: 76px;
        margin-left: -12px;
        animation-delay: -1.6s;
      }
      .sekai-corner-chibi:active { transform: scale(0.9) translateY(-4px); }
      .sekai-corner-chibi.hop { animation: sekaiChibiHop 0.44s cubic-bezier(0.34, 1.56, 0.64, 1); }
      @keyframes sekaiChibiBob {
        0%, 100% { transform: translateY(0) rotate(-0.8deg); }
        50% { transform: translateY(-3.5px) rotate(1.1deg); }
      }
      @keyframes sekaiChibiHop {
        0% { transform: translateY(0) scale(1); }
        45% { transform: translateY(-14px) scale(1.07); }
        100% { transform: translateY(0) scale(1); }
      }
      .sekai-corner-chibi img {
        width: 100%; height: 100%;
        object-fit: contain;
        display: block;
        filter: drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 4px 6px rgba(70, 50, 110, 0.25));
      }

      #sekaiCalSpeech {
        display: none;
        position: absolute;
        top: -50px;
        left: 146px;
        right: 8px;
        z-index: 7;
        padding: 5px 10px;
        border-radius: 14px 14px 14px 4px;
        border: 1.8px solid var(--sk-line);
        background: rgba(255, 255, 255, 0.95);
        color: #35274D;
        font-family: var(--font-hand, sans-serif);
        font-size: 11px;
        font-weight: 700;
        line-height: 1.3;
        box-shadow: 0 4px 12px rgba(100, 76, 140, 0.2);
        cursor: pointer;
      }
      html.sekai-active #sekaiCalSpeech.show {
        display: block;
        animation: sekaiPopUp 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      @keyframes sekaiPopUp {
        0% { opacity: 0; transform: translateY(5px) scale(0.94); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }

      @media (max-width: 420px) {
        .sekai-corner-chibi { width: 66px; height: 72px; }
        .sekai-corner-chibi:nth-child(2) { width: 60px; height: 66px; margin-left: -10px; }
        #sekaiCalChibis { top: -50px; left: 4px; }
        #sekaiCalWinBar { padding-left: 114px; }
        #sekaiCalSpeech { left: 122px; font-size: 10.5px; }
        html.sekai-active .calendar-card,
        html.sekai-active.px-mode .calendar-card { margin-top: 44px !important; }
      }

      /* Nút "Vào trận" hóa thân thành "🎤 Stage" */
      html.sekai-active .sekai-stage-morphed {
        background: linear-gradient(135deg, #FF75B5, #56CCF2) !important;
        color: #FFFFFF !important;
        border-color: #FFFFFF !important;
        box-shadow: 0 3px 10px rgba(255, 117, 181, 0.42) !important;
      }

      /* === CHỮ JUDGMENT BAY LÊN KHI TICK VIỆC (PERFECT! / FULL COMBO!) === */
      .sekai-judge-pop {
        position: fixed;
        z-index: 10090;
        pointer-events: none;
        font-family: var(--font-hand, sans-serif);
        font-weight: 900;
        font-size: 18px;
        letter-spacing: 0.8px;
        background: linear-gradient(90deg, #FF5DA2, #FACC15, #38BDF8);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter: drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 2px 4px rgba(53, 39, 77, 0.35));
        animation: sekaiJudgeFly 1.05s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        white-space: nowrap;
      }
      @keyframes sekaiJudgeFly {
        0% { opacity: 0; transform: translate(-50%, 6px) scale(0.75); }
        20% { opacity: 1; transform: translate(-50%, -14px) scale(1.16); }
        100% { opacity: 0; transform: translate(-50%, -56px) scale(0.98); }
      }

      /* === MODAL "🎤 COLORFUL STAGE" 4 TAB === */
      #sekaiStageModal, #sekaiStageModal * { box-sizing: border-box; }
      #sekaiStageModal {
        position: fixed;
        inset: 0;
        z-index: 10065;
        background: rgba(20, 16, 38, 0.58);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
      }
      #sekaiStageModal.open { display: flex; }
      .sk-stage-win {
        width: 100%;
        max-width: min(560px, calc(100vw - 18px));
        max-height: 88vh;
        max-height: 88dvh;
        display: flex;
        flex-direction: column;
        border-radius: 22px;
        border: 2.4px solid #7A6799;
        background: rgba(255, 255, 255, 0.96);
        color: #35274D;
        overflow: hidden;
        box-shadow: 0 14px 36px rgba(32, 22, 60, 0.34);
        font-family: var(--font-body, system-ui, sans-serif);
      }
      .sk-stage-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 13px;
        background: linear-gradient(90deg, #B7E6FF, #FFCEE7);
        border-bottom: 2px solid #7A6799;
        font-family: var(--font-hand, sans-serif);
        font-size: 15px;
        font-weight: 800;
        flex-shrink: 0;
      }
      .sk-stage-tabs {
        display: flex;
        gap: 5px;
        padding: 7px 10px;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        background: #FFF6FB;
        border-bottom: 1.8px solid rgba(122, 103, 153, 0.3);
        flex-shrink: 0;
      }
      .sk-stage-tab {
        flex: 0 0 auto;
        padding: 5px 10px;
        border-radius: 999px;
        border: 1.6px solid #7A6799;
        background: #FFFFFF;
        color: #35274D;
        font-family: var(--font-hand, sans-serif);
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .sk-stage-tab.active {
        background: linear-gradient(135deg, #FF75B5, #56CCF2);
        color: #FFFFFF;
        border-color: #FFFFFF;
      }
      .sk-stage-body {
        padding: 12px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        flex: 1 1 auto;
      }
      .sk-track-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 10px;
        border-radius: 14px;
        border: 1.8px solid #C4B5DC;
        background: #FFFDF9;
        margin-bottom: 7px;
      }
      .sk-track-row.done { opacity: 0.65; background: #F5F3FF; }
      .sk-diff-tag {
        font-size: 9.5px;
        font-weight: 900;
        padding: 2px 6px;
        border-radius: 6px;
        color: #FFFFFF;
        margin-right: 5px;
      }
      .sk-diff-easy { background: #10B981; }
      .sk-diff-hard { background: #F59E0B; }
      .sk-diff-boss { background: #EC2B7A; }

      .sk-icon-grid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 6px;
        margin: 8px 0 10px;
      }
      .sk-icon-cell {
        position: relative;
        aspect-ratio: 1 / 1;
        border-radius: 10px;
        border: 1.8px solid #7A6799;
        overflow: hidden;
        cursor: pointer;
        background: #FFFFFF;
      }
      .sk-icon-cell.holo {
        border-color: #FF5DA2;
        box-shadow: 0 0 8px rgba(255, 93, 162, 0.45);
      }
      .sk-icon-cell img, .sk-icon-cell svg { width: 100%; height: 100%; display: block; object-fit: cover; }
      .sk-icon-tag {
        position: absolute;
        left: 0; right: 0; bottom: 0;
        background: rgba(255, 255, 255, 0.88);
        color: #35274D;
        font-size: 6.8px;
        font-weight: 800;
        text-align: center;
        padding: 1px 0;
      }
      .sk-crystal-btn {
        width: 112px; height: 112px;
        margin: 6px auto 10px;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
      }
      .sk-crystal-btn.spin { animation: skCrystalSpin 0.8s cubic-bezier(0.34, 1.56, 0.64, 1); }
      @keyframes skCrystalSpin {
        0% { transform: scale(1) rotate(0deg); }
        45% { transform: scale(0.76) rotate(-25deg); }
        82% { transform: scale(1.25) rotate(375deg); }
        100% { transform: scale(1) rotate(360deg); }
      }
      .sk-live-arena {
        position: relative;
        height: 190px;
        border-radius: 16px;
        border: 2px solid #7A6799;
        background: radial-gradient(circle at 50% 15%, rgba(86, 204, 242, 0.35), #151A30 78%);
        overflow: hidden;
        touch-action: none;
        margin-bottom: 9px;
      }
      #sekaiFileInput { display: none; }
    `;
    document.head.appendChild(st);
  }

  /* --------------------------------------------------------------------------
     5. NỀN ĐỘNG SEKAI 60FPS (SAO 4 CÁNH + TAM GIÁC PHA LÊ + VỤ NỔ PERFECT)
     -------------------------------------------------------------------------- */
  var bgCanvas = null;
  var bgCtx = null;
  var bgW = 360, bgH = 640;
  var bgParticles = [];
  var burstParticles = [];
  var bgRaf = null;
  var lastTs = 0;

  function ensureAmbientCanvas() {
    bgCanvas = document.getElementById('sekaiAmbientCanvas');
    if (!bgCanvas) {
      bgCanvas = document.createElement('canvas');
      bgCanvas.id = 'sekaiAmbientCanvas';
      document.body.prepend(bgCanvas);
    }
    bgCtx = bgCanvas.getContext('2d');
    resizeAmbient();
    if (!bgParticles.length) initParticles();
  }

  function resizeAmbient() {
    if (!bgCanvas || !bgCtx) return;
    bgW = window.innerWidth || 360;
    bgH = window.innerHeight || 640;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    bgCanvas.width = Math.round(bgW * dpr);
    bgCanvas.height = Math.round(bgH * dpr);
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    bgParticles = [];
    for (var i = 0; i < 24; i++) {
      bgParticles.push({
        x: Math.random() * bgW,
        y: Math.random() * bgH,
        vy: -7 - Math.random() * 12,
        vx: (Math.random() - 0.5) * 7,
        size: 6 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.7,
        isTri: i % 3 === 0
      });
    }
  }

  function drawStar4(g, x, y, r, col, alpha) {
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

  function drawPrismTri(g, x, y, r, rot, col, alpha) {
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = col;
    g.strokeStyle = 'rgba(255,255,255,0.75)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(0, -r);
    g.lineTo(r * 0.9, r * 0.7);
    g.lineTo(-r * 0.9, r * 0.7);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  function spawnSekaiBurst(x, y, label) {
    if (!cfg.enabled) return;
    var cols = ['#FF75B5', '#56CCF2', '#FACC15', '#A78BFA', '#5EEAD4'];
    for (var i = 0; i < 16; i++) {
      var ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
      var spd = 75 + Math.random() * 120;
      burstParticles.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 5 + Math.random() * 6,
        col: cols[i % cols.length],
        life: 1,
        isTri: i % 2 === 0
      });
    }
    if (label) {
      var pop = document.createElement('div');
      pop.className = 'sekai-judge-pop';
      pop.textContent = label;
      pop.style.left = Math.max(70, Math.min(bgW - 70, x)) + 'px';
      pop.style.top = Math.max(70, Math.min(bgH - 80, y)) + 'px';
      document.body.appendChild(pop);
      setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 1100);
    }
  }

  function loopAmbient(ts) {
    if (!cfg.enabled) { bgRaf = null; return; }
    if (document.hidden) { lastTs = 0; bgRaf = window.requestAnimationFrame(loopAmbient); return; }
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    bgCtx.clearRect(0, 0, bgW, bgH);
    var isDark = (cfg.world === 'empty' || cfg.world === 'street');

    for (var i = 0; i < bgParticles.length; i++) {
      var p = bgParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.phase += dt * 2.2;
      p.rot += p.vrot * dt;
      if (p.y < -22) { p.y = bgH + 20; p.x = Math.random() * bgW; }
      if (p.x < -22) p.x = bgW + 20;
      if (p.x > bgW + 22) p.x = -20;

      var a = 0.30 + 0.50 * Math.abs(Math.sin(p.phase));
      if (p.isTri || cfg.world === 'empty') {
        drawPrismTri(bgCtx, p.x, p.y, p.size * 1.15, p.rot, isDark ? 'rgba(56,189,248,0.34)' : 'rgba(255,255,255,0.65)', a);
      } else {
        drawStar4(bgCtx, p.x, p.y, p.size, isDark ? '#7DD3FC' : (i % 2 === 0 ? '#FFFFFF' : '#FFF08A'), a);
      }
    }

    for (var b = burstParticles.length - 1; b >= 0; b--) {
      var bp = burstParticles[b];
      bp.x += bp.vx * dt;
      bp.y += bp.vy * dt;
      bp.vy += 180 * dt;
      bp.life -= dt * 1.3;
      if (bp.life <= 0) { burstParticles.splice(b, 1); continue; }
      if (bp.isTri) drawPrismTri(bgCtx, bp.x, bp.y, bp.size, bp.life * 6, bp.col, bp.life);
      else drawStar4(bgCtx, bp.x, bp.y, bp.size, bp.col, bp.life);
    }

    bgRaf = window.requestAnimationFrame(loopAmbient);
  }

  /* --------------------------------------------------------------------------
     6. THANH CHUYỂN 2 THẾ GIỚI (Ô 1: INKDAY / Ô 2: ✦ SEKAI) TRONG .control-strip
     -------------------------------------------------------------------------- */
  function tagOriginalThemeRow(strip) {
    var firstDot = strip.querySelector('.theme-dot');
    if (!firstDot) return;
    var parent = firstDot.parentElement;
    if (parent && parent !== strip) {
      parent.classList.add('sekai-orig-theme-row');
    } else {
      strip.querySelectorAll('.theme-dot').forEach(function (d) {
        d.classList.add('sekai-orig-theme-dot');
      });
    }
  }

  function renderWorldsStrip() {
    var ws = document.getElementById('sekaiWorldsStrip');
    if (!ws) return;
    ws.innerHTML =
      WORLDS.map(function (w) {
        return '<button type="button" class="sekai-w-pill ' + (cfg.world === w.id ? 'active' : '') + '" data-sk-w="' + w.id + '">' + w.icon + ' ' + w.name + '</button>';
      }).join('') +
      '<button type="button" class="sekai-w-pill" id="skQuickStageBtn">🎤 Stage</button>' +
      '<button type="button" class="sekai-w-pill" id="skQuickChibiBtn">🎨 Chibi</button>';

    ws.querySelectorAll('[data-sk-w]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        cfg.world = btn.getAttribute('data-sk-w');
        if (cfg.autoDuoByWorld) {
          var wObj = WORLDS.find(function (w) { return w.id === cfg.world; });
          if (wObj) cfg.chibiDuo = wObj.duo.slice();
        }
        saveCfg();
        playSekaiSfx('world');
        applySekaiState();
      });
    });
    ws.querySelector('#skQuickStageBtn').addEventListener('click', function () {
      playSekaiSfx('tap');
      openStageModal('setlist');
    });
    ws.querySelector('#skQuickChibiBtn').addEventListener('click', function () {
      playSekaiSfx('tap');
      openStageModal('chibi');
    });
  }

  function mountDualSwitcher() {
    var strip = document.querySelector('.control-strip');
    if (!strip) return;
    tagOriginalThemeRow(strip);

    if (!document.getElementById('sekaiDualBar')) {
      var bar = document.createElement('div');
      bar.id = 'sekaiDualBar';
      bar.innerHTML =
        '<div class="sekai-seg-group">' +
          '<button type="button" class="sekai-seg-btn" id="skBtnWorld1">📓 InkDay</button>' +
          '<button type="button" class="sekai-seg-btn" id="skBtnWorld2">✦ SEKAI</button>' +
        '</div>' +
        '<button type="button" class="sekai-collapse-btn" id="skBtnCollapseThemes">Gọn ▴</button>';
      strip.prepend(bar);

      bar.querySelector('#skBtnWorld1').addEventListener('click', function () {
        if (!cfg.enabled) {
          cfg.panelCollapsed = false;
        } else {
          cfg.enabled = false;
        }
        saveCfg();
        playSekaiSfx('tap');
        applySekaiState();
        safeToast('📓 Đã chuyển về Thế Giới 1: InkDay Gốc!');
      });

      bar.querySelector('#skBtnWorld2').addEventListener('click', function () {
        cfg.enabled = true;
        cfg.panelCollapsed = false;
        saveCfg();
        playSekaiSfx('world');
        applySekaiState();
        safeToast('✦ Chào mừng đến Colorful SEKAI! ("Vào trận" đã thành "🎤 Stage")');
      });

      bar.querySelector('#skBtnCollapseThemes').addEventListener('click', function () {
        cfg.panelCollapsed = !cfg.panelCollapsed;
        saveCfg();
        playSekaiSfx('tap');
        applySekaiState();
      });
    }

    if (!document.getElementById('sekaiWorldsStrip')) {
      var ws = document.createElement('div');
      ws.id = 'sekaiWorldsStrip';
      var dualBar = document.getElementById('sekaiDualBar');
      dualBar.after(ws);
    }

    strip.classList.toggle('sekai-themes-collapsed', Boolean(cfg.panelCollapsed));
    var b1 = document.getElementById('skBtnWorld1');
    var b2 = document.getElementById('skBtnWorld2');
    var bc = document.getElementById('skBtnCollapseThemes');
    if (b1) b1.classList.toggle('active-ink', !cfg.enabled);
    if (b2) b2.classList.toggle('active-sekai', cfg.enabled);
    if (bc) bc.textContent = cfg.panelCollapsed ? 'Theme ▾' : 'Gọn ▴';
    renderWorldsStrip();
  }

  /* --------------------------------------------------------------------------
     7. GẮN HUD TITLE + LIVE SCORE VÀO .mascot-card & CHIBI NGỒI GÓC LỊCH
     -------------------------------------------------------------------------- */
  function syncMascotHud() {
    var card = document.querySelector('.mascot-card');
    if (!card) return;
    var hud = document.getElementById('sekaiMascotHud');
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'sekaiMascotHud';
      card.appendChild(hud);
    }
    var stats = getTodayTaskStats();
    var titlesHtml = [0, 1].map(function (bIdx) {
      var tid = cfg.equippedTitles[bIdx] || 't-debut';
      var tObj = TITLE_CATALOG.find(function (x) { return x.id === tid; }) || TITLE_CATALOG[0];
      return (
        '<div class="sk-title-pill ' + (tObj.r4 ? 'r4' : '') + '" data-sk-cycle="' + bIdx + '" title="Chạm để đổi Danh Hiệu">' +
          '<span class="txt">' + escHtml(tObj.text) + '</span>' +
          '<span style="color:#F59E0B;flex-shrink:0;">' + '★'.repeat(tObj.stars) + '</span>' +
        '</div>'
      );
    }).join('');

    var statusText = stats.total === 0
      ? 'Setlist trống'
      : (stats.done === stats.total ? '★ FULL COMBO!' : (stats.done + '/' + stats.total + ' CLEAR'));

    hud.innerHTML =
      '<div class="sk-hud-titles">' + titlesHtml + '</div>' +
      '<div class="sk-live-bar-row">' +
        '<span class="sk-rank-badge ' + (stats.rank === 'S' ? 'rank-s' : '') + '">' + stats.rank + '</span>' +
        '<div class="sk-gauge-track"><div class="sk-gauge-fill" style="width:' + Math.max(stats.pct, stats.total ? 8 : 0) + '%"></div></div>' +
        '<span class="sk-gauge-lbl">' + statusText + '</span>' +
      '</div>';

    hud.querySelectorAll('[data-sk-cycle]').forEach(function (el) {
      el.addEventListener('click', function () {
        var bIdx = parseInt(el.getAttribute('data-sk-cycle'), 10);
        var pool = cfg.unlockedTitles;
        var idx = pool.indexOf(cfg.equippedTitles[bIdx]);
        cfg.equippedTitles[bIdx] = pool[(idx + 1) % pool.length];
        saveCfg();
        playSekaiSfx('tap');
        syncMascotHud();
      });
    });
  }

  var speechTimer = null;
  var chibiExprState = ['default', 'default'];

  function showCalSpeech(text) {
    var sp = document.getElementById('sekaiCalSpeech');
    if (!sp) return;
    sp.textContent = text;
    sp.classList.add('show');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(function () { sp.classList.remove('show'); }, 4500);
  }

  function buildAreaLine(slotIdx) {
    var stats = getTodayTaskStats();
    var hr = new Date().getHours();
    if (stats.total === 0) {
      return slotIdx === 0
        ? 'Hôm nay chưa có bài nào trong Setlist nè! Thêm lịch rồi mở 🎤 Stage nha ♪'
        : 'Đang yên bình quá... nghỉ chút hoặc quay 💎 Gacha miễn phí hôm nay nhé ✦';
    }
    if (stats.done === stats.total) {
      return slotIdx === 0
        ? ('ALL PERFECT!! Chốt sạch ' + stats.done + '/' + stats.total + ' việc — Rank S luôn rồi ♪')
        : 'Chủ sổ đỉnh quá đi!! Mở 🎤 Stage vẫy Lightstick ăn mừng nào ✨';
    }
    if (hr >= 23 || hr < 4) {
      return '25:00 rồi đó... còn ' + (stats.total - stats.done) + ' việc, làm nhẹ tay rồi đi ngủ sớm nha 💠';
    }
    return slotIdx === 0
      ? ('Còn ' + (stats.total - stats.done) + ' bài nữa là FULL COMBO hôm nay! Mở 🎤 Stage chiến luôn ♪')
      : ('Tụi mình ngồi ngay góc lịch cổ vũ cho bạn nè — cứ chốt từng việc một nhé ✦');
  }

  function renderCornerChibis() {
    var box = document.getElementById('sekaiCalChibis');
    if (!box) return;
    [0, 1].forEach(function (slotIdx) {
      var el = box.querySelector('[data-sk-chibi="' + slotIdx + '"]');
      if (!el) return;
      if (cfg.customChibi[slotIdx]) {
        el.innerHTML = '<img src="' + cfg.customChibi[slotIdx] + '" alt="Chibi ' + (slotIdx + 1) + '" />';
      } else {
        var cid = cfg.chibiDuo[slotIdx];
        if (typeof cid !== 'number') cid = slotIdx;
        el.innerHTML = buildChibiStickerSvg(cid, 'cal' + slotIdx, chibiExprState[slotIdx]);
      }
    });
  }

  function hopCornerChibis() {
    var box = document.getElementById('sekaiCalChibis');
    if (!box) return;
    box.querySelectorAll('.sekai-corner-chibi').forEach(function (el) {
      el.classList.remove('hop');
      void el.offsetWidth;
      el.classList.add('hop');
    });
  }

  function mountCalendarDecor() {
    var calCard = document.querySelector('.calendar-card');
    if (!calCard) return;

    if (!document.getElementById('sekaiCalWinBar')) {
      var bar = document.createElement('div');
      bar.id = 'sekaiCalWinBar';
      bar.innerHTML =
        '<span class="sekai-cal-win-tag" id="sekaiCalWinTag">STAGE SEKAI // SCHEDULE</span>' +
        '<span class="sekai-win-btns">' +
          '<button type="button" class="sekai-win-btn" id="skWinStageBtn" title="Mở Sân Khấu Stage">🎤</button>' +
          '<button type="button" class="sekai-win-btn" id="skWinMinBtn" title="Chế độ tập trung (_)">_</button>' +
          '<button type="button" class="sekai-win-btn" id="skWinMaxBtn" title="Tùy chỉnh Chibi (□)">□</button>' +
          '<button type="button" class="sekai-win-btn" id="skWinCloseBtn" title="Đóng (×)">×</button>' +
        '</span>';
      calCard.prepend(bar);

      bar.querySelector('#skWinStageBtn').addEventListener('click', function () {
        playSekaiSfx('tap');
        openStageModal('setlist');
      });
      bar.querySelector('#skWinMinBtn').addEventListener('click', function () {
        playSekaiSfx('tap');
        openStageModal('live');
      });
      bar.querySelector('#skWinMaxBtn').addEventListener('click', function () {
        playSekaiSfx('tap');
        openStageModal('chibi');
      });
      bar.querySelector('#skWinCloseBtn').addEventListener('click', function () {
        playSekaiSfx('tap');
        hopCornerChibis();
        showCalSpeech('Ê khoan!! Đang ngồi giữ góc lịch đẹp mà đừng bấm × đuổi tụi mình chứ!');
      });
    }

    if (!document.getElementById('sekaiCalChibis')) {
      var chibis = document.createElement('div');
      chibis.id = 'sekaiCalChibis';
      chibis.innerHTML =
        '<div class="sekai-corner-chibi" data-sk-chibi="0" title="Chạm để trò chuyện"></div>' +
        '<div class="sekai-corner-chibi" data-sk-chibi="1" title="Chạm để trò chuyện"></div>';
      calCard.prepend(chibis);

      var cycleE = ['default', 'happy', 'wink'];
      chibis.querySelectorAll('.sekai-corner-chibi').forEach(function (cEl) {
        cEl.addEventListener('click', function () {
          var idx = parseInt(cEl.getAttribute('data-sk-chibi'), 10);
          chibiExprState[idx] = cycleE[(cycleE.indexOf(chibiExprState[idx]) + 1) % cycleE.length];
          renderCornerChibis();
          cEl.classList.remove('hop');
          void cEl.offsetWidth;
          cEl.classList.add('hop');
          playSekaiSfx('tap');
          showCalSpeech(buildAreaLine(idx));
        });
      });
    }

    if (!document.getElementById('sekaiCalSpeech')) {
      var sp = document.createElement('div');
      sp.id = 'sekaiCalSpeech';
      sp.addEventListener('click', function () { sp.classList.remove('show'); });
      calCard.prepend(sp);
    }

    renderCornerChibis();
    var wObj = WORLDS.find(function (w) { return w.id === cfg.world; }) || WORLDS[0];
    var tag = document.getElementById('sekaiCalWinTag');
    if (tag) tag.textContent = wObj.title;
  }

  /* --------------------------------------------------------------------------
     8. BIẾN HÓA NÚT "VÀO TRẬN" -> "🎤 STAGE" (VÀ HOÀN NGUYÊN KHI TẮT SEKAI)
     -------------------------------------------------------------------------- */
  var MORPH_RULES = [
    { match: /vào\s*trận/i, label: '🎤 Stage',     isStage: true  },
    { match: /túi\s*mù/i,   label: '💎 Gacha Mù',  isStage: false },
    { match: /boss/i,       label: '⚡ Show Live',  isStage: false }
  ];
  var originalBattleBtnRef = null;
  var bypassStageIntercept = false;

  function syncMorphedButtons() {
    var btns = document.querySelectorAll('#tidyItems button, #tidyItems .tidy-adopted-btn, #id-upgrade-dock button');
    btns.forEach(function (btn) {
      if (!btn || btn.id === 'soulDockBtn') return;
      if (!btn.getAttribute('data-sk-rule')) {
        var txt = (btn.textContent || '').trim();
        for (var r = 0; r < MORPH_RULES.length; r++) {
          if (MORPH_RULES[r].match.test(txt)) {
            btn.setAttribute('data-sk-orig-html', btn.innerHTML);
            btn.setAttribute('data-sk-rule', String(r));
            if (MORPH_RULES[r].isStage) originalBattleBtnRef = btn;
            break;
          }
        }
      }
      var rStr = btn.getAttribute('data-sk-rule');
      if (rStr === null) return;
      var rule = MORPH_RULES[parseInt(rStr, 10)];
      var origHtml = btn.getAttribute('data-sk-orig-html');
      if (!rule || origHtml === null) return;

      if (rule.isStage) originalBattleBtnRef = btn;

      if (cfg.enabled) {
        if ((btn.textContent || '').trim() !== rule.label) {
          btn.textContent = rule.label;
        }
        if (rule.isStage) btn.classList.add('sekai-stage-morphed');
      } else {
        if (btn.innerHTML !== origHtml) {
          btn.innerHTML = origHtml;
        }
        btn.classList.remove('sekai-stage-morphed');
      }
    });
  }

  // Khi đang bật SEKAI, bấm nút "🎤 Stage" (vốn là "Vào trận") sẽ mở Sân Khấu Colorful Stage!
  document.addEventListener('click', function (e) {
    if (!cfg.enabled || bypassStageIntercept) return;
    var btn = e.target && e.target.closest ? e.target.closest('.sekai-stage-morphed') : null;
    if (!btn) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    playSekaiSfx('world');
    openStageModal('setlist');
  }, true);

  // Phản ứng PERFECT! / FULL COMBO! chỉ khi tick HOÀN THÀNH việc (không kêu khi bỏ tick)
  document.addEventListener('click', function (e) {
    if (!cfg.enabled) return;
    var chk = e.target && e.target.closest ? e.target.closest('.task-check, .task-card input[type="checkbox"]') : null;
    if (!chk) return;
    var prevDone = getTodayTaskStats().done;
    var cx = e.clientX || (bgW / 2);
    var cy = e.clientY || (bgH / 2);
    setTimeout(function () {
      var stats = getTodayTaskStats();
      syncMascotHud();
      if (stats.done <= prevDone) return;
      if (stats.total > 0 && stats.done === stats.total) {
        playSekaiSfx('fullcombo');
        safeVibrate([15, 25, 20]);
        spawnSekaiBurst(cx, cy, '★ FULL COMBO! ★');
        hopCornerChibis();
        showCalSpeech('★ FULL COMBO!! Quét sạch ' + stats.done + '/' + stats.total + ' việc hôm nay rồi!');
      } else {
        playSekaiSfx('perfect');
        safeVibrate(12);
        spawnSekaiBurst(cx, cy, 'PERFECT! ♪');
        hopCornerChibis();
      }
    }, 90);
  }, false);

  /* --------------------------------------------------------------------------
     9. MODAL "🎤 COLORFUL STAGE" 4 TAB (SETLIST / LIVE FOCUS / GACHA / CHIBI)
     -------------------------------------------------------------------------- */
  var stageTab = 'setlist';
  var pomoSec = cfg.pomoMinutes * 60;
  var pomoOn = false;
  var pomoTimer = null;
  var liveCombo = 0;
  var lastGachaText = '';
  var gachaSpinning = false;
  var uploadAction = null; // { kind: 'chibi'|'icon', idx: number }
  var iconUploadActive = false;

  function ensureFileInput() {
    var inp = document.getElementById('sekaiFileInput');
    if (inp) return inp;
    inp = document.createElement('input');
    inp.type = 'file';
    inp.id = 'sekaiFileInput';
    inp.accept = 'image/*';
    inp.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f || !uploadAction) return;
      var act = { kind: uploadAction.kind, idx: uploadAction.idx };
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var c = document.createElement('canvas');
          var g;
          if (act.kind === 'chibi') {
            var maxD = 200;
            var sc = Math.min(maxD / img.width, maxD / img.height, 1);
            c.width = Math.max(1, Math.round(img.width * sc));
            c.height = Math.max(1, Math.round(img.height * sc));
            g = c.getContext('2d');
            g.clearRect(0, 0, c.width, c.height);
            g.drawImage(img, 0, 0, c.width, c.height);
            cfg.customChibi[act.idx] = c.toDataURL('image/png');
            if (saveCfg()) {
              renderCornerChibis();
              safeToast('✨ Đã cho bé Chibi riêng ngồi lên góc Lịch!');
              if (stageTab === 'chibi') renderStageModal();
            }
          } else {
            var sz = 128;
            c.width = sz; c.height = sz;
            g = c.getContext('2d');
            g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, sz, sz);
            var side = Math.min(img.width, img.height);
            g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, sz, sz);
            cfg.customIcons[act.idx] = c.toDataURL('image/jpeg', 0.82);
            if (saveCfg()) {
              safeToast('📸 Đã gắn ảnh vào Ô Icon #' + (act.idx + 1) + '!');
              if (stageTab === 'chibi') renderStageModal();
            }
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(f);
      inp.value = '';
    });
    document.body.appendChild(inp);
    return inp;
  }

  function renderStageModal() {
    var modal = document.getElementById('sekaiStageModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sekaiStageModal';
      modal.className = 'modal-overlay-sekai';
      modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.classList.remove('open');
      });
      document.body.appendChild(modal);
    }

    var wObj = WORLDS.find(function (w) { return w.id === cfg.world; }) || WORLDS[0];
    var tabs = [
      { id: 'setlist', label: '🎵 Setlist Hôm Nay' },
      { id: 'live',    label: '🎤 Live Focus' },
      { id: 'gacha',   label: '💎 Gacha Pha Lê' },
      { id: 'chibi',   label: '🎨 Chibi & 10 Icon' }
    ];

    modal.innerHTML =
      '<div class="sk-stage-win" role="dialog" aria-label="Colorful Stage">' +
        '<div class="sk-stage-bar">' +
          '<span>' + wObj.icon + ' COLORFUL STAGE — ' + escHtml(wObj.name) + '</span>' +
          '<button type="button" class="sekai-win-btn" id="skCloseStageModal">×</button>' +
        '</div>' +
        '<div class="sk-stage-tabs">' +
          tabs.map(function (t) {
            return '<button type="button" class="sk-stage-tab ' + (stageTab === t.id ? 'active' : '') + '" data-skt="' + t.id + '">' + t.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="sk-stage-body" id="skStageBody"></div>' +
      '</div>';

    modal.querySelector('#skCloseStageModal').addEventListener('click', function () {
      modal.classList.remove('open');
    });
    modal.querySelectorAll('[data-skt]').forEach(function (b) {
      b.addEventListener('click', function () {
        stageTab = b.getAttribute('data-skt');
        playSekaiSfx('tap');
        renderStageModal();
      });
    });

    var body = modal.querySelector('#skStageBody');
    if (stageTab === 'setlist') renderSetlistTab(body);
    else if (stageTab === 'live') renderLiveFocusTab(body);
    else if (stageTab === 'gacha') renderGachaTab(body);
    else renderChibiProfileTab(body);
  }

  /* --- TAB 1: SETLIST HÔM NAY (ĐỒNG BỘ TRỰC TIẾP VỚI state.tasks) --- */
  function renderSetlistTab(body) {
    var stats = getTodayTaskStats();
    var rowsHtml = stats.list.length === 0
      ? '<div style="text-align:center;padding:18px 8px;font-size:13px;font-weight:700;opacity:0.75;">Hôm nay chưa có đầu việc nào — bấm <b>+ THÊM LỊCH</b> dưới thanh đáy để thêm bài vào Setlist nha ♪</div>'
      : stats.list.map(function (t) {
          var dCls = t.diff === 'boss' ? 'sk-diff-boss' : (t.diff === 'hard' ? 'sk-diff-hard' : 'sk-diff-easy');
          var dLbl = t.diff === 'boss' ? 'MASTER' : (t.diff === 'hard' ? 'EXPERT' : 'NORMAL');
          var reward = t.diff === 'boss' ? 50 : (t.diff === 'hard' ? 25 : 10);
          return (
            '<div class="sk-track-row ' + (t.done ? 'done' : '') + '">' +
              '<div style="min-width:0;flex:1 1 auto;">' +
                '<span class="sk-diff-tag ' + dCls + '">' + dLbl + '</span>' +
                '<span style="font-size:13px;font-weight:800;' + (t.done ? 'text-decoration:line-through;' : '') + '">' + escHtml(t.title) + '</span>' +
              '</div>' +
              '<button type="button" class="sekai-w-pill ' + (t.done ? '' : 'active') + '" data-sk-clear="' + escHtml(t.id) + '">' + (t.done ? '✓ CLEAR' : ('♪ +' + reward + 'xu')) + '</button>' +
            '</div>'
          );
        }).join('');

    body.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;padding:8px 10px;border-radius:14px;background:#FFF4FA;border:1.6px solid #D8C9EE;">' +
        '<span style="font-family:var(--font-hand);font-weight:800;font-size:13px;">LIVE RANK: <b style="color:#EC2B7A;">' + stats.rank + '</b> (' + stats.done + '/' + stats.total + ' CLEAR)</span>' +
        (originalBattleBtnRef ? '<button type="button" class="sekai-w-pill" id="skOpenOrigBattle">⚔️ Vào trận gốc</button>' : '') +
      '</div>' +
      rowsHtml;

    var origBtn = body.querySelector('#skOpenOrigBattle');
    if (origBtn && originalBattleBtnRef) {
      origBtn.addEventListener('click', function () {
        var m = document.getElementById('sekaiStageModal');
        if (m) m.classList.remove('open');
        bypassStageIntercept = true;
        try { originalBattleBtnRef.click(); } finally {
          setTimeout(function () { bypassStageIntercept = false; }, 120);
        }
      });
    }

    body.querySelectorAll('[data-sk-clear]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        var tid = b.getAttribute('data-sk-clear');
        var st = getHostState();
        var item = (st.tasks || []).find(function (x) { return x && String(x.id) === String(tid); });
        if (!item) return;
        var reward = item.diff === 'boss' ? 50 : (item.diff === 'hard' ? 25 : 10);
        item.done = !item.done;
        if (item.done) {
          st.coins = (Number(st.coins) || 0) + reward;
        }
        safeSaveHost();
        safeRenderHost();
        syncMascotHud();
        var after = getTodayTaskStats();
        if (item.done) {
          if (after.total > 0 && after.done === after.total) {
            playSekaiSfx('fullcombo');
            spawnSekaiBurst(ev.clientX || bgW / 2, ev.clientY || bgH / 2, '★ FULL COMBO! ★');
          } else {
            playSekaiSfx('perfect');
            spawnSekaiBurst(ev.clientX || bgW / 2, ev.clientY || bgH / 2, 'PERFECT! +' + reward + 'xu');
          }
          hopCornerChibis();
        } else {
          playSekaiSfx('tap');
        }
        renderSetlistTab(body);
      });
    });
  }

  /* --- TAB 2: LIVE FOCUS POMODORO + LIGHTSTICK VIRTUAL LIVE --- */
  function renderLiveFocusTab(body) {
    var sticks = [
      { col: '#5EEAD4', name: 'Miku Teal' },
      { col: '#FF75B5', name: 'Sakura' },
      { col: '#FACC15', name: 'Rin Gold' },
      { col: '#C084FC', name: '25:00' }
    ];
    var mm = Math.floor(pomoSec / 60);
    var ss = pomoSec % 60;

    body.innerHTML =
      '<div style="text-align:center;margin-bottom:9px;padding:10px;border-radius:16px;background:#FFF4FA;border:1.6px solid #D8C9EE;">' +
        '<div style="font-size:10.5px;font-weight:800;color:#EC2B7A;letter-spacing:1px;">FOCUS SHOW TIMER (+15 XU KHI HOÀN THÀNH)</div>' +
        '<div id="skPomoDisp" style="font-family:ui-monospace,monospace;font-size:28px;font-weight:900;margin:4px 0;">' + pad2(mm) + ':' + pad2(ss) + '</div>' +
        '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">' +
          '<button type="button" class="sekai-w-pill active" id="skPomoStart">' + (pomoOn ? '⏸ Tạm dừng' : '▶ Bắt đầu tập trung') + '</button>' +
          '<button type="button" class="sekai-w-pill" id="skPomoLen">' + (cfg.pomoMinutes === 25 ? 'Đổi 50p' : 'Đổi 25p') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="sk-live-arena"><canvas id="skLiveCv" width="460" height="190" style="width:100%;height:100%;display:block;"></canvas></div>' +
      '<div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;">' +
        sticks.map(function (s) {
          return '<button type="button" class="sekai-w-pill ' + (cfg.lightstickColor === s.col ? 'active' : '') + '" data-sk-ls="' + s.col + '">' + s.name + '</button>';
        }).join('') +
      '</div>';

    body.querySelector('#skPomoStart').addEventListener('click', function () {
      pomoOn = !pomoOn;
      clearInterval(pomoTimer);
      if (pomoOn) {
        pomoTimer = setInterval(function () {
          if (pomoSec > 0) {
            pomoSec -= 1;
            var dEl = document.getElementById('skPomoDisp');
            if (dEl) dEl.textContent = pad2(Math.floor(pomoSec / 60)) + ':' + pad2(pomoSec % 60);
          } else {
            pomoOn = false;
            clearInterval(pomoTimer);
            pomoSec = cfg.pomoMinutes * 60;
            var st = getHostState();
            st.coins = (Number(st.coins) || 0) + 15;
            safeSaveHost();
            safeRenderHost();
            playSekaiSfx('fullcombo');
            safeToast('🎤 Xong phiên Live Focus! +15 xu đã cộng vào ví!');
            if (stageTab === 'live') renderLiveFocusTab(body);
          }
        }, 1000);
      }
      renderLiveFocusTab(body);
    });

    body.querySelector('#skPomoLen').addEventListener('click', function () {
      pomoOn = false;
      clearInterval(pomoTimer);
      cfg.pomoMinutes = cfg.pomoMinutes === 25 ? 50 : 25;
      pomoSec = cfg.pomoMinutes * 60;
      saveCfg();
      renderLiveFocusTab(body);
    });

    var cv = body.querySelector('#skLiveCv');
    var g = cv.getContext('2d');
    var angle = 0;
    var spks = [];

    function animLive() {
      var m = document.getElementById('sekaiStageModal');
      if (!m || !m.classList.contains('open') || stageTab !== 'live' || !document.body.contains(cv)) return;
      g.clearRect(0, 0, 460, 190);
      var beam = g.createRadialGradient(230, 10, 8, 230, 130, 190);
      beam.addColorStop(0, cfg.lightstickColor + '66');
      beam.addColorStop(1, 'rgba(21,26,48,0)');
      g.fillStyle = beam;
      g.fillRect(0, 0, 460, 190);

      // Equalizer sống động
      for (var eq = 0; eq < 14; eq++) {
        var eh = 12 + Math.abs(Math.sin(Date.now() * 0.006 + eq * 0.6)) * (pomoOn ? 38 : 22);
        g.fillStyle = cfg.lightstickColor + '55';
        g.fillRect(24 + eq * 30, 190 - eh, 16, eh);
      }

      g.fillStyle = '#FFFFFF';
      g.font = '900 15px sans-serif';
      g.textAlign = 'center';
      g.fillText('VIRTUAL LIVE • COMBO ' + liveCombo, 230, 28);
      g.font = '11px sans-serif';
      g.fillStyle = '#CBD5E1';
      g.fillText('Lướt tay vẫy Lightstick cổ vũ lúc nghỉ giải lao!', 230, 45);

      g.save();
      g.translate(230, 178);
      g.rotate(angle);
      g.shadowColor = cfg.lightstickColor;
      g.shadowBlur = 18;
      g.fillStyle = cfg.lightstickColor;
      g.fillRect(-9, -106, 18, 76);
      g.shadowBlur = 0;
      g.fillStyle = '#E2E8F0';
      g.fillRect(-6, -30, 12, 32);
      g.restore();

      for (var i = spks.length - 1; i >= 0; i--) {
        var sp = spks[i];
        sp.x += sp.vx; sp.y += sp.vy; sp.life -= 0.045;
        if (sp.life <= 0) { spks.splice(i, 1); continue; }
        g.globalAlpha = sp.life;
        g.fillStyle = cfg.lightstickColor;
        g.beginPath(); g.arc(sp.x, sp.y, 3.5, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 1;
      }
      window.requestAnimationFrame(animLive);
    }

    var wave = function (clientX) {
      var r = cv.getBoundingClientRect();
      angle = Math.max(-0.75, Math.min(0.75, ((clientX - r.left) / r.width - 0.5) * 1.4));
      liveCombo += 1;
      for (var k = 0; k < 4; k++) {
        spks.push({ x: 230 + Math.sin(angle) * 84, y: 84, vx: (Math.random() - 0.5) * 5, vy: -2 - Math.random() * 3, life: 1 });
      }
    };
    cv.addEventListener('pointerdown', function (e) { wave(e.clientX); playSekaiSfx('tap'); });
    cv.addEventListener('pointermove', function (e) { if (e.buttons === 1 || e.pointerType === 'touch') wave(e.clientX); });
    body.querySelectorAll('[data-sk-ls]').forEach(function (b) {
      b.addEventListener('click', function () {
        cfg.lightstickColor = b.getAttribute('data-sk-ls');
        saveCfg();
        renderLiveFocusTab(body);
      });
    });
    window.requestAnimationFrame(animLive);
  }

  /* --- TAB 3: GACHA KHỐI PHA LÊ TAM GIÁC (DÙNG XU THẬT CỦA INKDAY) --- */
  function renderGachaTab(body) {
    var st = getHostState();
    var coins = Math.round(Number(st.coins) || 0);
    var hasFree = cfg.lastFreePullDate !== todayYmd();

    body.innerHTML =
      '<div style="text-align:center;padding:12px;border-radius:16px;background:#FFF4FA;border:1.6px solid #D8C9EE;">' +
        '<div style="font-size:10.5px;font-weight:800;color:#EC2B7A;letter-spacing:1px;">SEKAI CRYSTAL GACHA</div>' +
        '<div style="font-size:12.5px;font-weight:700;margin-top:2px;">Quay Pha Lê mở Danh Hiệu 4★ &amp; Viền Holo cho 10 ô Icon</div>' +
        '<div class="sk-crystal-btn ' + (gachaSpinning ? 'spin' : '') + '" id="skPrismOrb">' +
          '<svg viewBox="0 0 120 120" width="106" height="106">' +
            '<defs><linearGradient id="skPrismG" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#38BDF8"/><stop offset="50%" stop-color="#FF75B5"/><stop offset="100%" stop-color="#FACC15"/>' +
            '</linearGradient></defs>' +
            '<polygon points="60,10 108,96 12,96" fill="url(#skPrismG)" stroke="#3D2F52" stroke-width="3" stroke-linejoin="round"/>' +
            '<polygon points="60,10 78,96 42,96" fill="rgba(255,255,255,0.4)"/>' +
          '</svg>' +
        '</div>' +
        '<div style="min-height:40px;font-size:12.5px;font-weight:800;margin-bottom:8px;">' +
          (lastGachaText ? escHtml(lastGachaText) : 'Chạm khối pha lê hoặc bấm nút bên dưới để quay!') +
        '</div>' +
        (hasFree
          ? '<button type="button" class="sekai-w-pill active" id="skPullBtn" style="height:34px;padding:0 16px;font-size:12.5px;">🎁 Quay Miễn Phí Hôm Nay</button>'
          : '<button type="button" class="sekai-w-pill active" id="skPullBtn" style="height:34px;padding:0 16px;font-size:12.5px;">💎 Quay 1 Lần (30 xu • Ví: ' + coins + ' xu)</button>') +
      '</div>';

    var doPull = function () {
      if (gachaSpinning) return;
      if (!hasFree && coins < 30) {
        safeToast('Chưa đủ 30 xu — tick thêm việc trên lịch để cày xu nha!');
        return;
      }
      gachaSpinning = true;
      if (hasFree) {
        cfg.lastFreePullDate = todayYmd();
      } else {
        st.coins = Math.max(0, coins - 30);
        safeSaveHost();
        safeRenderHost();
      }
      cfg.totalPulls += 1;
      saveCfg();
      playSekaiSfx('gacha');
      renderGachaTab(body);

      setTimeout(function () {
        gachaSpinning = false;
        if (Math.random() < 0.45) {
          var slot = Math.floor(Math.random() * 10);
          cfg.holoSlots[slot] = true;
          lastGachaText = '🌈 4★ RAINBOW! Mở khóa Viền Holo lấp lánh cho Ô Icon #' + (slot + 1) + '!';
          playSekaiSfx('rainbow');
        } else {
          var tObj = TITLE_CATALOG[Math.floor(Math.random() * TITLE_CATALOG.length)];
          if (cfg.unlockedTitles.indexOf(tObj.id) === -1) cfg.unlockedTitles.push(tObj.id);
          cfg.equippedTitles[1] = tObj.id;
          lastGachaText = '✨ ' + (tObj.r4 ? '4★' : '3★') + ' Nhận Danh Hiệu "' + tObj.text + '" (Đã tự đeo)!';
          playSekaiSfx('perfect');
        }
        saveCfg();
        syncMascotHud();
        if (stageTab === 'gacha') renderGachaTab(body);
      }, 820);
    };

    body.querySelector('#skPullBtn').addEventListener('click', doPull);
    body.querySelector('#skPrismOrb').addEventListener('click', doPull);
  }

  /* --- TAB 4: STUDIO CHIBI NGỒI GÓC LỊCH & 10 Ô PROFILE ICON (XUẤT PNG) --- */
  function renderChibiProfileTab(body) {
    var rosterBtns = [0, 1].map(function (slotIdx) {
      var curId = cfg.chibiDuo[slotIdx];
      return (
        '<div style="margin-bottom:8px;">' +
          '<div style="font-size:11.5px;font-weight:800;margin-bottom:4px;">' + (slotIdx === 0 ? '🎀 Bé Trái ngồi góc Lịch:' : '✦ Bé Phải ngồi góc Lịch:') + '</div>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
            CHIBI_ROSTER.map(function (ch) {
              var isAct = !cfg.customChibi[slotIdx] && curId === ch.id;
              return '<button type="button" class="sekai-w-pill ' + (isAct ? 'active' : '') + '" data-pick-ch="' + slotIdx + ':' + ch.id + '">' + escHtml(ch.name) + '</button>';
            }).join('') +
            '<button type="button" class="sekai-w-pill" data-up-ch="' + slotIdx + '">🖼️ Ảnh PNG riêng</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var iconsGridHtml = PROFILE_ICONS.map(function (ic, idx) {
      var custom = cfg.customIcons[idx];
      var expr = cfg.iconExprs[idx] || ic.expr;
      var inner = custom ? '<img src="' + custom + '" alt="Icon" />' : buildPeekingIconSvg(ic, idx, expr);
      return (
        '<div class="sk-icon-cell ' + (cfg.holoSlots[idx] ? 'holo' : '') + '" data-sk-ic="' + idx + '" title="Chạm đổi biểu cảm hoặc gắn ảnh">' +
          inner +
          '<span class="sk-icon-tag">' + escHtml(ic.tag) + '</span>' +
        '</div>'
      );
    }).join('');

    body.innerHTML =
      '<div style="padding:10px;border-radius:14px;background:#FFF4FA;border:1.6px solid #D8C9EE;margin-bottom:10px;">' +
        rosterBtns +
        '<button type="button" class="sekai-w-pill" id="skResetChibiBtn">↺ Khôi phục Chibi mặc định theo SEKAI</button>' +
      '</div>' +
      '<div style="padding:10px;border-radius:14px;background:#FFFDF9;border:1.6px solid #D8C9EE;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">' +
          '<span style="font-family:var(--font-hand);font-weight:800;font-size:12.5px;">✨ Bộ 10 Profile Icons (5th Anniv Style)</span>' +
          '<button type="button" class="sekai-w-pill ' + (iconUploadActive ? 'active' : '') + '" id="skToggleIcUp">' + (iconUploadActive ? '✓ Xong gắn ảnh' : '📷 Gắn ảnh 10 ô') + '</button>' +
        '</div>' +
        '<div class="sk-icon-grid">' + iconsGridHtml + '</div>' +
        '<div style="text-align:center;">' +
          '<button type="button" class="sekai-w-pill active" id="skExportCardPng">📸 Xuất Thẻ Profile PNG khoe Story</button>' +
        '</div>' +
      '</div>';

    body.querySelectorAll('[data-pick-ch]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-pick-ch').split(':');
        var slot = parseInt(parts[0], 10);
        var cid = parseInt(parts[1], 10);
        cfg.customChibi[slot] = null;
        cfg.chibiDuo[slot] = cid;
        cfg.autoDuoByWorld = false;
        saveCfg();
        renderCornerChibis();
        hopCornerChibis();
        playSekaiSfx('tap');
        renderChibiProfileTab(body);
      });
    });

    body.querySelectorAll('[data-up-ch]').forEach(function (b) {
      b.addEventListener('click', function () {
        uploadAction = { kind: 'chibi', idx: parseInt(b.getAttribute('data-up-ch'), 10) };
        ensureFileInput().click();
      });
    });

    body.querySelector('#skResetChibiBtn').addEventListener('click', function () {
      var wObj = WORLDS.find(function (w) { return w.id === cfg.world; }) || WORLDS[0];
      cfg.customChibi = [null, null];
      cfg.chibiDuo = wObj.duo.slice();
      cfg.autoDuoByWorld = true;
      cfg.customIcons = {};
      saveCfg();
      renderCornerChibis();
      playSekaiSfx('tap');
      safeToast('✨ Đã khôi phục cặp Chibi chuẩn theo SEKAI!');
      renderChibiProfileTab(body);
    });

    body.querySelector('#skToggleIcUp').addEventListener('click', function () {
      iconUploadActive = !iconUploadActive;
      playSekaiSfx('tap');
      renderChibiProfileTab(body);
    });

    var exprs = ['smile', 'wink', 'laugh', 'star'];
    body.querySelectorAll('[data-sk-ic]').forEach(function (cell) {
      cell.addEventListener('click', function () {
        var idx = parseInt(cell.getAttribute('data-sk-ic'), 10);
        if (iconUploadActive) {
          uploadAction = { kind: 'icon', idx: idx };
          ensureFileInput().click();
          return;
        }
        var cur = cfg.iconExprs[idx] || PROFILE_ICONS[idx].expr;
        cfg.iconExprs[idx] = exprs[(exprs.indexOf(cur) + 1) % exprs.length];
        saveCfg();
        playSekaiSfx('tap');
        renderChibiProfileTab(body);
      });
    });

    body.querySelector('#skExportCardPng').addEventListener('click', exportProfilePosterPng);
  }

  function svgToImage(svgText, pxW, pxH, cb) {
    var fixedSvg = svgText.replace('width="100%" height="100%"', 'width="' + pxW + '" height="' + pxH + '"');
    var img = new Image();
    img.onload = function () { cb(img); };
    img.onerror = function () { cb(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fixedSvg);
  }

  function exportProfilePosterPng() {
    var c = document.createElement('canvas');
    c.width = 720; c.height = 920;
    var g = c.getContext('2d');
    var wObj = WORLDS.find(function (w) { return w.id === cfg.world; }) || WORLDS[0];
    var st = getHostState();
    var inkCol = wObj.dark ? '#F1F5F9' : '#35274D';

    var grd = g.createLinearGradient(0, 0, 720, 920);
    grd.addColorStop(0, wObj.grad[0]);
    grd.addColorStop(0.5, wObj.grad[1]);
    grd.addColorStop(1, wObj.grad[2]);
    g.fillStyle = grd; g.fillRect(0, 0, 720, 920);

    drawStar4(g, 82, 84, 22, '#FFFFFF', 0.9);
    drawStar4(g, 636, 118, 24, '#FFF08A', 0.9);

    // Khung cửa sổ _ □ ×
    g.fillStyle = wObj.dark ? 'rgba(29,34,62,0.92)' : 'rgba(255,255,255,0.93)';
    g.strokeStyle = '#7A6799'; g.lineWidth = 4;
    g.fillRect(46, 136, 628, 728); g.strokeRect(46, 136, 628, 728);

    var barG = g.createLinearGradient(46, 136, 674, 136);
    barG.addColorStop(0, wObj.bar[0]); barG.addColorStop(1, wObj.bar[1]);
    g.fillStyle = barG; g.fillRect(46, 136, 628, 46); g.strokeRect(46, 136, 628, 46);
    g.fillStyle = inkCol; g.font = 'bold 20px monospace'; g.textAlign = 'right';
    g.fillText('_   □   ×', 648, 166);

    g.textAlign = 'center';
    g.fillStyle = '#EC2B7A'; g.font = 'bold 16px sans-serif';
    g.fillText('INKDAY × ' + wObj.name.toUpperCase() + ' SEKAI', 360, 242);
    g.fillStyle = inkCol; g.font = '900 40px sans-serif';
    g.fillText('Profile Icons Card', 360, 290);
    g.font = 'bold 16px sans-serif'; g.fillStyle = wObj.dark ? '#A4B5D0' : '#766694';
    g.fillText('✦ ' + Math.round(Number(st.coins) || 0) + ' XU   •   🔥 CHUỖI ' + (Number(st.maxStreak) || 0) + ' NGÀY', 360, 324);

    // Danh hiệu
    [0, 1].forEach(function (idx) {
      var tid = cfg.equippedTitles[idx] || 't-debut';
      var tObj = TITLE_CATALOG.find(function (x) { return x.id === tid; }) || TITLE_CATALOG[0];
      var bx = idx === 0 ? 74 : 372;
      g.fillStyle = tObj.r4 ? '#FEF08A' : '#FFF1F8';
      g.strokeStyle = '#7A6799'; g.lineWidth = 2.6;
      g.fillRect(bx, 352, 274, 42); g.strokeRect(bx, 352, 274, 42);
      g.fillStyle = '#35274D'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center';
      g.fillText(tObj.text + ' ' + '★'.repeat(tObj.stars), bx + 137, 378);
    });

    // Vẽ 2 Chibi ngồi góc trên & 10 ô Icon bằng chính SVG nét vẽ cel-shading thật!
    var pending = 12;
    function finishExport() {
      if (--pending > 0) return;
      try {
        var a = document.createElement('a');
        a.href = c.toDataURL('image/png');
        a.download = 'inkday-colorful-sekai-' + todayYmd() + '.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        playSekaiSfx('rainbow');
        safeToast('📸 Đã xuất Thẻ Profile Colorful SEKAI PNG!');
      } catch (_) {
        safeToast('Không xuất được PNG trên trình duyệt này — bạn chụp màn hình giúp mình nha!');
      }
    }

    [0, 1].forEach(function (mIdx) {
      var drawM = function (img) {
        if (img) {
          var sc = Math.min(120 / img.width, 130 / img.height);
          var dw = img.width * sc, dh = img.height * sc;
          g.drawImage(img, 64 + mIdx * 104 + (120 - dw) / 2, 34 + (130 - dh), dw, dh);
        }
        finishExport();
      };
      if (cfg.customChibi[mIdx]) {
        var im = new Image();
        im.onload = function () { drawM(im); };
        im.onerror = function () { drawM(null); };
        im.src = cfg.customChibi[mIdx];
      } else {
        var expCid = typeof cfg.chibiDuo[mIdx] === 'number' ? cfg.chibiDuo[mIdx] : mIdx;
        svgToImage(buildChibiStickerSvg(expCid, 'exp' + mIdx, 'default'), 272, 292, drawM);
      }
    });

    PROFILE_ICONS.forEach(function (ic, idx) {
      var col = idx % 5;
      var row = Math.floor(idx / 5);
      var ix = 76 + col * 116;
      var iy = 426 + row * 134;
      var drawIc = function (img) {
        g.strokeStyle = cfg.holoSlots[idx] ? '#FF5DA2' : '#7A6799';
        g.lineWidth = cfg.holoSlots[idx] ? 4 : 2.8;
        g.fillStyle = ic.bg;
        g.fillRect(ix, iy, 102, 114);
        if (img) g.drawImage(img, ix + 2, iy + 2, 98, 94);
        g.fillStyle = 'rgba(255,255,255,0.92)';
        g.fillRect(ix + 2, iy + 96, 98, 16);
        g.fillStyle = '#35274D'; g.font = 'bold 9px monospace'; g.textAlign = 'center';
        g.fillText(ic.tag, ix + 51, iy + 107);
        g.strokeRect(ix, iy, 102, 114);
        finishExport();
      };
      if (cfg.customIcons[idx]) {
        var im = new Image();
        im.onload = function () { drawIc(im); };
        im.onerror = function () { drawIc(null); };
        im.src = cfg.customIcons[idx];
      } else {
        svgToImage(buildPeekingIconSvg(ic, 'exp' + idx, cfg.iconExprs[idx] || ic.expr), 200, 200, drawIc);
      }
    });
  }

  function openStageModal(tab) {
    if (tab) stageTab = tab;
    renderStageModal();
    var m = document.getElementById('sekaiStageModal');
    if (m) m.classList.add('open');
  }

  /* --------------------------------------------------------------------------
     10. ÁP DỤNG TRẠNG THÁI, HOOK renderAll & KHỞI CHẠY AN TOÀN
     -------------------------------------------------------------------------- */
  function applySekaiState() {
    document.documentElement.classList.toggle('sekai-active', cfg.enabled);
    document.documentElement.setAttribute('data-sekai-world', cfg.world);

    mountDualSwitcher();
    mountCalendarDecor();
    syncMascotHud();
    syncMorphedButtons();

    if (cfg.enabled) {
      ensureAmbientCanvas();
      if (!bgRaf) bgRaf = window.requestAnimationFrame(loopAmbient);
    } else if (bgRaf) {
      window.cancelAnimationFrame(bgRaf);
      bgRaf = null;
    }
  }

  // Bọc renderAll của sổ chính để luôn đồng bộ LIVE SCORE + Chibi + tên nút Stage
  if (typeof window.renderAll === 'function') {
    var prevRenderAll = window.renderAll;
    window.renderAll = function () {
      prevRenderAll();
      mountDualSwitcher();
      mountCalendarDecor();
      syncMascotHud();
      syncMorphedButtons();
    };
  }

  // Theo dõi khi các addon khác gắn nút muộn vào #tidyItems
  var moTimer = null;
  var mo = new MutationObserver(function (muts) {
    var relevant = muts.some(function (m) {
      var t = m.target;
      return t && t.nodeType === 1 && !t.closest('#sekaiStageModal, #sekaiAmbientCanvas, #sekaiCalSpeech, #blinkLayer, #doodleCanvas');
    });
    if (!relevant) return;
    clearTimeout(moTimer);
    moTimer = setTimeout(function () {
      mountDualSwitcher();
      mountCalendarDecor();
      syncMorphedButtons();
    }, 180);
  });
  mo.observe(document.body, { childList: true, subtree: true });

  window.addEventListener('resize', resizeAmbient, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = document.getElementById('sekaiStageModal');
      if (m && m.classList.contains('open')) m.classList.remove('open');
    }
  });

  window.InkDaySekai = {
    version: '2.0',
    openStage: openStageModal,
    toggle: function (val) {
      cfg.enabled = typeof val === 'boolean' ? val : !cfg.enabled;
      saveCfg();
      applySekaiState();
    },
    setWorld: function (wId) {
      if (!WORLDS.some(function (w) { return w.id === wId; })) return;
      cfg.world = wId;
      cfg.enabled = true;
      saveCfg();
      applySekaiState();
    }
  };

  function boot() {
    injectStyles();
    applySekaiState();
    setTimeout(function () { mountDualSwitcher(); mountCalendarDecor(); syncMascotHud(); syncMorphedButtons(); }, 400);
    setTimeout(syncMorphedButtons, 1400);
    setTimeout(syncMorphedButtons, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
