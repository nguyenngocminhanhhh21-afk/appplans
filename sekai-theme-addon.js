/* ============================================================================
   INKDAY × PROJECT SEKAI: COLORFUL STAGE! — COMPLETE EDITION v3.0
   File duy nhất: sekai-theme-addon.js (Thay thế cả bản cũ & sekai-immersion-addon.js)

   ĐẠI TU HIỆU NĂNG & SỬA TRIỆT ĐỂ LỖI KHỰNG / BẤM KHÔNG ĂN / KHÔNG ĐỔI ĐƯỢC 2 BÉ LỊCH:
   1. Loại bỏ 100% vòng lặp MutationObserver vô hạn (nguyên nhân gây khựng & mất click).
      Mọi thao tác cập nhật DOM đều có khóa chống lặp (isUpdatingOwnDom) và chỉ vẽ
      lại đúng chỗ nào có dữ liệu thay đổi thật sự.
   2. Gỡ bỏ toàn bộ backdrop-filter: blur() đè lên canvas 60fps -> mượt êm 0% giật lag
      trên cả laptop lẫn iPhone Safari. Canvas đuôi chuột tự ngủ (0% CPU) khi đứng yên.
   3. Hợp nhất toàn bộ 6 nhân vật Colorful Stage (Hatsune Miku, Empty Miku, Emu Otori,
      Kagamine Rin, Ichika Hoshino, Kohane Azusawa) theo đúng 1 nét vẽ đồng bộ:
      Chibi anime illustration + flat cartoon + cel shading + soft colored lineart
      (#3D2F52) + viền trắng die-cut sticker — dùng cho CẢ Linh vật chính lẫn 2 bé
      ngồi góc Lịch (.calendar-card), đổi từng bé Trái/Phải hoặc thả PNG riêng cực dễ!
   4. Đồng bộ 100% với app InkDay gốc (Lịch tháng, Việc, Xu, Streak, Tủ Đồ, Khay Tiện Ích):
      - Thanh chuyển 2 Thế Giới tự rút gọn: [📓 InkDay] <-> [✦ SEKAI] (5 Thế giới).
      - Đồng bộ 100% với Hệ thống 4 Mùa (Xuân/Hạ/Thu/Đông): giữ nguyên cành lá góc,
        tuyết/hoa/lá/đom đóm & diễu hành 4 Mùa, đồng bộ UI kính pastel SEKAI, hạt
        pha lê đổi theo mùa, phối đồ theo mùa & tùy chọn Tự đổi SEKAI theo Mùa!
      - Con trỏ chuột Prism Star + dải sáng Slide Note + vòng sóng Tap Note + Glossy UI.
      - "Vào trận" -> "🎤 Stage", "Tủ đồ" -> "👗 Tủ SEKAI", tích hợp gọn toàn bộ icon
        SEKAI vào khay ✨ Tiện ích (#tidyItems).
      - Hoàn thành việc -> PERFECT! / ★ FULL COMBO! ★ + Kizuna Rank + SUPER FEVER x2 xu.
      - Gacha Fake-out 4★ Cầu Vồng + Mảnh Ước Nguyện + Stamp Chibi đóng lên Lịch tháng
        + Bộ 10 Profile Icons 5th Anniversary xuất PNG nét căng.
   Chuẩn ES2017 sạch 100% cho Safari iOS & PC, không đụng dữ liệu lịch cũ.
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_SEKAI_V3_LOADED__) return;
  if (!document.querySelector('.app-shell')) return;
  window.__INKDAY_SEKAI_V3_LOADED__ = true;
  // Tự vô hiệu hóa các file SEKAI cũ (v2 / immersion) nếu chưa kịp gỡ khỏi index.html -> 0 xung đột!
  window.__INKDAY_SEKAI_V2_LOADED__ = true;
  window.__INKDAY_SEKAI_IMMERSION_V1__ = true;

  var STORE_KEY = 'inkday_sekai_unified_v3';

  /* ==========================================================================
     1. DỮ LIỆU GỐC (5 THẾ GIỚI, 6 NHÂN VẬT, TỦ ĐỒ, STAMP, DANH HIỆU, 10 ICONS)
     ========================================================================== */
  var WORLDS = [
    { id: 'stage',      name: 'Stage',      icon: '🌸', title: 'STAGE SEKAI // 5TH PASTEL',  duo: ['miku-stage', 'miku-empty'],    grad: ['#D6F0FF', '#FFE1F1', '#EAE3FF'], bar: ['#B7E6FF', '#FFCEE7'], dark: false },
    { id: 'school',     name: 'School',     icon: '🎸', title: 'SCHOOL SEKAI // TWILIGHT',   duo: ['ichika-school', 'miku-stage'], grad: ['#FFE3C8', '#FBD0E8', '#DED5FF'], bar: ['#FDBA74', '#F9A8D4'], dark: false },
    { id: 'empty',      name: 'Empty',      icon: '💠', title: 'EMPTY SEKAI // NIGHT PRISM', duo: ['miku-empty', 'ichika-school'], grad: ['#161B30', '#212542', '#2B2246'], bar: ['#303A66', '#4A376E'], dark: true  },
    { id: 'wonderland', name: 'Wonderland', icon: '🎪', title: 'WONDERLAND // SHOWTIME',     duo: ['emu-wonder', 'rin-stage'],     grad: ['#FEF3A6', '#FFD0E6', '#C4ECFF'], bar: ['#FDE047', '#FF85B8'], dark: false },
    { id: 'street',     name: 'Street',     icon: '🎧', title: 'STREET SEKAI // VIVID NEON', duo: ['kohane-street', 'miku-stage'], grad: ['#10182E', '#201A47', '#132E47'], bar: ['#0EA5E9', '#EC4899'], dark: true  }
  ];

  var SEASONS_META = {
    spring: {
      id: 'spring', name: 'Xuân', en: 'SPRING', icon: '🌸', worldPair: 'stage',
      head: 'sakura-clip', prop: 'mic', aura: 'sakura',
      accent: '#FF8FC4', tint: 'rgba(255, 184, 220, 0.14)',
      line: 'Hoa đào Xuân đang rơi rợp sân khấu SEKAI kìa! Nhớ ghé cây Tết 4 Mùa trang trí nha 🌸'
    },
    summer: {
      id: 'summer', name: 'Hạ', en: 'SUMMER', icon: '☀️', worldPair: 'wonderland',
      head: 'star-crown', prop: 'matcha', aura: 'stars',
      accent: '#FACC15', tint: 'rgba(254, 240, 138, 0.12)',
      line: 'Mùa Hạ nắng đẹp quá — làm ly Uji Matcha mát lạnh rồi tối ngắm đom đóm sau 18h nha ☀️'
    },
    autumn: {
      id: 'autumn', name: 'Thu', en: 'AUTUMN', icon: '🍁', worldPair: 'school',
      head: 'big-bow', prop: 'guitar', aura: 'maple',
      accent: '#F97316', tint: 'rgba(251, 146, 60, 0.12)',
      line: 'Gió Thu se lạnh với lá phong rơi chill quá! Treo đèn lồng 4 Mùa rồi tập trung chạy bài nhé 🍁'
    },
    winter: {
      id: 'winter', name: 'Đông', en: 'WINTER', icon: '❄️', worldPair: 'empty',
      head: 'winter-beret', prop: 'prism', aura: 'snow',
      accent: '#7DD3FC', tint: 'rgba(125, 211, 252, 0.12)',
      line: 'Tuyết Đông rơi lấp lánh ánh đèn #FCD34D quanh sân khấu SEKAI rồi! Giữ ấm tay nha ❄️'
    }
  };

  var CHARACTERS = [
    {
      id: 'miku-stage', name: 'Hatsune Miku', shortName: 'Miku', unit: 'VIRTUAL SINGER', unitCol: '#38D0C8',
      hairTop: '#8FF0E6', hairMid: '#58D6CD', hairTip: '#FF8FC4', hairShade: '#35AAA3',
      hl: '#ECFFFD', eyeTop: '#2E436E', eyeMid: '#3FD0C6', eyeBot: '#C8FFF8',
      skin: '#FFF3EA', style: 'twintail', defaultOutfit: 'idol-stage', defaultHead: 'miku-ribbon', defaultProp: 'mic'
    },
    {
      id: 'miku-empty', name: 'Empty Miku', shortName: '25:00 Miku', unit: '25-ji, Nightcord de.', unitCol: '#8B7AE0',
      hairTop: '#F8F7FF', hairMid: '#DDE4F7', hairTip: '#C4B5FD', hairShade: '#ABB5DA',
      hl: '#FFFFFF', eyeTop: '#4A5585', eyeMid: '#7DD3FC', eyeBot: '#E8F6FF',
      skin: '#FFF5F2', style: 'longtwin', defaultOutfit: 'empty-white', defaultHead: 'none', defaultProp: 'prism'
    },
    {
      id: 'emu-wonder', name: 'Emu Otori', shortName: 'Emu', unit: 'Wonderlands×Showtime', unitCol: '#FF6EA6',
      hairTop: '#FFC2DC', hairMid: '#FF8DBE', hairTip: '#FFE08A', hairShade: '#E0679D',
      hl: '#FFF2F8', eyeTop: '#6A345C', eyeMid: '#FF6CA6', eyeBot: '#FFD9EC',
      skin: '#FFF2E8', style: 'bob', defaultOutfit: 'wonder-show', defaultHead: 'star-crown', defaultProp: 'lightstick'
    },
    {
      id: 'rin-stage', name: 'Kagamine Rin', shortName: 'Rin', unit: 'VIRTUAL SINGER', unitCol: '#F5B82E',
      hairTop: '#FFF099', hairMid: '#FFD95A', hairTip: '#FFA97A', hairShade: '#E2AC33',
      hl: '#FFFDE8', eyeTop: '#2B5387', eyeMid: '#55B4F5', eyeBot: '#D8F3FF',
      skin: '#FFF3EA', style: 'rinbob', defaultOutfit: 'idol-stage', defaultHead: 'big-bow', defaultProp: 'lightstick'
    },
    {
      id: 'ichika-school', name: 'Ichika Hoshino', shortName: 'Ichika', unit: 'Leo/need', unitCol: '#4B6EE8',
      hairTop: '#5664A8', hairMid: '#3B457C', hairTip: '#7DD3FC', hairShade: '#28305E',
      hl: '#D4E6FF', eyeTop: '#283B6E', eyeMid: '#4FA8F5', eyeBot: '#D8F2FF',
      skin: '#FFF3EB', style: 'longstraight', defaultOutfit: 'school-sailor', defaultHead: 'sakura-clip', defaultProp: 'guitar'
    },
    {
      id: 'kohane-street', name: 'Kohane Azusawa', shortName: 'Kohane', unit: 'Vivid BAD SQUAD', unitCol: '#FF6B9D',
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
      { id: 'big-bow',         name: 'Nơ Trắng Lớn',   cost: 0 },
      { id: 'star-crown',      name: 'Vương Miện Sao', cost: 20 },
      { id: 'sakura-clip',     name: 'Kẹp Hoa Sakura', cost: 15 },
      { id: 'neon-headphones', name: 'Tai Nghe Neon',  cost: 30 },
      { id: 'bunny-band',      name: 'Băng Đô Tai Thỏ',cost: 25 },
      { id: 'winter-beret',    name: 'Mũ Len Tuyết ❄️',cost: 0  }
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
      { id: 'stars',  name: 'Sao 4 Cánh',    cost: 0 },
      { id: 'prisms', name: 'Mảnh Pha Lê',   cost: 0 },
      { id: 'notes',  name: 'Nốt Nhạc Bay',  cost: 20 },
      { id: 'sakura', name: 'Cánh Hoa Xuân', cost: 0 },
      { id: 'maple',  name: 'Lá Phong Thu 🍁', cost: 0 },
      { id: 'snow',   name: 'Tuyết & Đèn Đông', cost: 0 }
    ]
  };

  var TITLE_CATALOG = [
    { id: 't-debut',  text: 'Tân Binh Sân Khấu SEKAI', stars: 2, r4: false },
    { id: 't-sniper', text: 'Chiến Thần Sát Giờ',      stars: 3, r4: false },
    { id: 't-prism',  text: 'Người Giữ Mảnh Pha Lê',   stars: 4, r4: true  },
    { id: 't-2500',   text: 'Cú Đêm 25:00 Empty',      stars: 4, r4: true  },
    { id: 't-fc',     text: 'Idol Sổ Tay Full Combo',  stars: 4, r4: true  },
    { id: 't-matcha', text: 'Hệ Chill Thưởng Matcha',  stars: 3, r4: false },
    { id: 't-wonder', text: 'Wonderhoy! Toàn Năng',    stars: 4, r4: true  }
  ];

  var STAMPS = [
    { id: 'wonderhoy', label: 'Wonderhoy!',  bg: '#FFE4F1', ring: '#FF6EA6', charId: 'emu-wonder',    expr: 'happy' },
    { id: 'perfect',   label: 'Full Combo!', bg: '#DCFCE7', ring: '#10B981', charId: 'miku-stage',    expr: 'wink'  },
    { id: 'save-me',   label: 'Cứu tui...',  bg: '#EEF2FF', ring: '#818CF8', charId: 'miku-empty',    expr: 'sweat' },
    { id: 'matcha',    label: 'Uống Matcha', bg: '#ECFCCB', ring: '#65A30D', charId: 'kohane-street', expr: 'smile' },
    { id: 'sleep25',   label: 'Ngủ đi 25:00',bg: '#E0E7FF', ring: '#6366F1', charId: 'miku-empty',    expr: 'calm'  },
    { id: 'encore',    label: 'ENCORE ♪',    bg: '#FEF9C3', ring: '#F59E0B', charId: 'rin-stage',     expr: 'star'  },
    { id: 'study',     label: 'Cày bài thôi',bg: '#E0F2FE', ring: '#0EA5E9', charId: 'ichika-school', expr: 'smile' },
    { id: 'clear',     label: 'ALL CLEAR★',  bg: '#FCE7F3', ring: '#EC2B7A', charId: 'miku-stage',    expr: 'happy' }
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

  /* ==========================================================================
     2. QUẢN LÝ STATE & LƯU TRỮ (TỰ KẾ THỪA DỮ LIỆU TỪ BẢN v2 NẾU ĐÃ CÓ)
     ========================================================================== */
  function defaultCfg() {
    return {
      enabled: false,
      world: 'stage',
      panelCollapsed: false,
      activeChar: 'miku-stage',
      outfit: 'idol-stage',
      head: 'miku-ribbon',
      prop: 'mic',
      aura: 'stars',
      customMascotPng: null,
      calDuo: ['miku-stage', 'miku-empty'],
      autoDuoByWorld: true,
      syncWorldWithSeason: false,
      syncSeasonParticles: true,
      customCalPng: [null, null],
      equippedTitles: ['t-debut', 't-prism'],
      unlockedTitles: ['t-debut', 't-sniper', 't-prism'],
      ownedItems: ['idol-stage', 'empty-white', 'none', 'miku-ribbon', 'big-bow', 'winter-beret', 'mic', 'lightstick', 'stars', 'prisms', 'sakura', 'maple', 'snow'],
      ownedStamps: ['wonderhoy', 'perfect', 'save-me', 'study'],
      calendarStamps: {},
      holoSlots: { 1: true, 4: true, 8: true },
      iconExprs: {},
      customIcons: {},
      wishPieces: 15,
      kizunaXp: 12,
      superFeverCharges: 0,
      lastFreePullDay: '',
      lightstickColor: '#5EEAD4',
      pomoMinutes: 25
    };
  }

  function loadCfg() {
    var def = defaultCfg();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          Object.keys(def).forEach(function (k) {
            if (typeof p[k] !== 'undefined' && p[k] !== null) def[k] = p[k];
          });
        }
      } else {
        // Kế thừa nhẹ từ bản cũ nếu có
        var oldV2 = JSON.parse(localStorage.getItem('inkday_sekai_v2') || 'null');
        var oldIm = JSON.parse(localStorage.getItem('inkday_sekai_immersion_v1') || 'null');
        if (oldV2) {
          if (typeof oldV2.enabled === 'boolean') def.enabled = oldV2.enabled;
          if (oldV2.world) def.world = oldV2.world;
          if (Array.isArray(oldV2.unlockedTitles)) def.unlockedTitles = oldV2.unlockedTitles;
          if (Array.isArray(oldV2.equippedTitles) && oldV2.equippedTitles.length === 2) def.equippedTitles = oldV2.equippedTitles;
          if (Array.isArray(oldV2.customChibi) && oldV2.customChibi.length === 2) def.customCalPng = oldV2.customChibi;
          if (oldV2.holoSlots && typeof oldV2.holoSlots === 'object') def.holoSlots = oldV2.holoSlots;
          if (oldV2.iconExprs && typeof oldV2.iconExprs === 'object') def.iconExprs = oldV2.iconExprs;
          if (oldV2.customIcons && typeof oldV2.customIcons === 'object') def.customIcons = oldV2.customIcons;
          if (typeof oldV2.lightstickColor === 'string') def.lightstickColor = oldV2.lightstickColor;
          if (Number(oldV2.pomoMinutes) > 0) def.pomoMinutes = Number(oldV2.pomoMinutes);
        }
        if (oldIm) {
          if (oldIm.activeChar) def.activeChar = oldIm.activeChar;
          if (oldIm.outfit) def.outfit = oldIm.outfit;
          if (oldIm.head) def.head = oldIm.head;
          if (oldIm.prop) def.prop = oldIm.prop;
          if (oldIm.aura) def.aura = oldIm.aura;
          if (oldIm.customMascotPng) def.customMascotPng = oldIm.customMascotPng;
          if (Array.isArray(oldIm.ownedItems)) {
            oldIm.ownedItems.forEach(function (it) {
              if (def.ownedItems.indexOf(it) === -1) def.ownedItems.push(it);
            });
          }
          if (Array.isArray(oldIm.ownedStamps)) {
            oldIm.ownedStamps.forEach(function (st) {
              if (def.ownedStamps.indexOf(st) === -1) def.ownedStamps.push(st);
            });
          }
          if (oldIm.calendarStamps && typeof oldIm.calendarStamps === 'object') def.calendarStamps = oldIm.calendarStamps;
          if (typeof oldIm.wishPieces === 'number') def.wishPieces = oldIm.wishPieces;
          if (typeof oldIm.kizunaXp === 'number') def.kizunaXp = oldIm.kizunaXp;
          if (typeof oldIm.superFeverCharges === 'number') def.superFeverCharges = oldIm.superFeverCharges;
        }
      }
    } catch (_) {}
    if (!WORLDS.some(function (w) { return w.id === def.world; })) def.world = 'stage';
    if (!Array.isArray(def.calDuo) || def.calDuo.length !== 2) def.calDuo = ['miku-stage', 'miku-empty'];
    if (!Array.isArray(def.customCalPng) || def.customCalPng.length !== 2) def.customCalPng = [null, null];
    return def;
  }

  var cfg = loadCfg();

  function saveCfg() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(cfg));
      return true;
    } catch (_) {
      safeToast('⚠️ Bộ nhớ trình duyệt đầy, hãy dùng ảnh nhẹ hơn hoặc khôi phục bớt nha!');
      return false;
    }
  }

  /* ==========================================================================
     3. HÀM TIỆN ÍCH & GIAO TIẾP AN TOÀN VỚI INKDAY GỐC
     ========================================================================== */
  var isUpdatingOwnDom = false;

  function withDomGuard(fn) {
    isUpdatingOwnDom = true;
    try { fn(); } finally {
      setTimeout(function () { isUpdatingOwnDom = false; }, 0);
    }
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

  function safeVibrate(pat) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pat);
    } catch (_) {}
  }

  function getChar(id) {
    return CHARACTERS.find(function (c) { return c.id === id; }) || CHARACTERS[0];
  }

  function getWorld(id) {
    return WORLDS.find(function (w) { return w.id === id; }) || WORLDS[0];
  }

  function detectActiveSeason() {
    var attr = document.documentElement.getAttribute('data-season') || (document.body ? document.body.getAttribute('data-season') : '');
    if (attr && SEASONS_META[attr]) return attr;
    try {
      var raw = localStorage.getItem('inkday_seasons_v1');
      if (raw) {
        var sp = JSON.parse(raw);
        var cand = sp && (sp.manualSeason || sp.season || sp.activeSeason || sp.currentSeason);
        if (cand && SEASONS_META[cand]) return cand;
      }
    } catch (_) {}
    var topBtns = document.querySelectorAll('.top-bar button, .top-actions button');
    for (var i = 0; i < topBtns.length; i++) {
      var tx = (topBtns[i].textContent || '').toLowerCase();
      if (tx.indexOf('xuân') !== -1) return 'spring';
      if (tx.indexOf('hạ') !== -1) return 'summer';
      if (tx.indexOf('thu') !== -1) return 'autumn';
      if (tx.indexOf('đông') !== -1) return 'winter';
    }
    var m = new Date().getMonth() + 1;
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  }

  function getSeasonMeta() {
    return SEASONS_META[detectActiveSeason()] || SEASONS_META.spring;
  }

  function getTodayStats() {
    var st = getHostState();
    var day = getSelectedDateSafe();
    var list = (Array.isArray(st.tasks) ? st.tasks : []).filter(function (t) { return t && t.date === day; });
    var done = list.filter(function (t) { return t.done; }).length;
    var pct = list.length > 0 ? Math.round((done / list.length) * 100) : 0;
    var rank = 'C';
    if (list.length > 0 && done === list.length) rank = 'S';
    else if (pct >= 70) rank = 'A';
    else if (pct >= 35) rank = 'B';
    return { day: day, list: list, done: done, total: list.length, pct: pct, rank: rank };
  }

  function getKizunaLevel() {
    return Math.floor((Number(cfg.kizunaXp) || 0) / 20) + 1;
  }

  /* ==========================================================================
     4. WEB AUDIO SYNTH (ÂM THANH CHUẨN PROJECT SEKAI — NHẸ, 0 LAG)
     ========================================================================== */
  var audioCtx = null;

  function playSfx(kind) {
    try {
      var st = getHostState();
      if (st && st.soundOn === false) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var now = audioCtx.currentTime;

      var note = function (f, dly, dur, tp, vol) {
        var o = audioCtx.createOscillator();
        var g = audioCtx.createGain();
        o.type = tp || 'triangle';
        o.frequency.setValueAtTime(f, now + dly);
        g.gain.setValueAtTime(0.0001, now + dly);
        g.gain.linearRampToValueAtTime(vol || 0.04, now + dly + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dly + (dur || 0.2));
        o.connect(g); g.connect(audioCtx.destination);
        o.start(now + dly); o.stop(now + dly + (dur || 0.2) + 0.02);
      };

      if (kind === 'tap') {
        note(880, 0, 0.07, 'sine', 0.028);
        note(1174, 0.02, 0.08, 'sine', 0.02);
      } else if (kind === 'untitled') {
        [523.25, 659.25, 783.99, 987.77, 1318.5, 1567.98].forEach(function (f, i) {
          note(f, i * 0.045, 0.36, 'sine', 0.034);
        });
      } else if (kind === 'perfect') {
        note(880, 0, 0.14, 'triangle', 0.045);
        note(1318.5, 0.03, 0.18, 'sine', 0.04);
        note(1760, 0.06, 0.22, 'sine', 0.03);
      } else if (kind === 'fullcombo') {
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach(function (f, i) {
          note(f, i * 0.06, 0.34, 'triangle', 0.044);
        });
      } else if (kind === 'fakeout') {
        note(440, 0, 0.22, 'sine', 0.034);
        note(554.37, 0.14, 0.22, 'sine', 0.034);
        note(659.25, 0.28, 0.26, 'triangle', 0.038);
        [783.99, 987.77, 1174.66, 1318.5, 1567.98, 2093].forEach(function (f, i) {
          note(f, 0.9 + i * 0.048, 0.42, 'triangle', 0.046);
        });
      } else if (kind === 'stamp') {
        note(659.25, 0, 0.09, 'triangle', 0.04);
        note(987.77, 0.05, 0.14, 'sine', 0.038);
      }
    } catch (_) {}
  }

  /* ==========================================================================
     5. BỘ VẼ CHIBI ANIME ILLUSTRATION CAO CẤP (v3.2 ART OVERHAUL)
        Style chuẩn yêu cầu: Chibi anime illustration + flat cartoon + cel shading
        + sticker illustration (die-cut white border) + pastel color palette
        + Japanese game UI + soft hand-drawn colored lineart (#4C385C)
     ========================================================================== */
  function buildChibiSvg(charId, opts) {
    var ch = getChar(charId);
    var o = opts || {};
    var outId = o.outfit || ch.defaultOutfit;
    var out = WARDROBE.outfits.find(function (x) { return x.id === outId; }) || WARDROBE.outfits[0];
    var headId = typeof o.head === 'string' ? o.head : ch.defaultHead;
    var propId = typeof o.prop === 'string' ? o.prop : ch.defaultProp;
    var auraId = typeof o.aura === 'string' ? o.aura : 'none';
    var expr = o.expr || 'default';
    var tilt = typeof o.tilt === 'number' ? o.tilt : 0;
    var isSitting = Boolean(o.sitting);
    var uid = (o.uid || 'c') + '_' + ch.id.replace(/[^a-z0-9]/gi, '');
    var ink = '#4C385C';      // Soft hand-drawn warm plum lineart (không dùng đen cứng!)
    var inkSoft = '#7B5E8C';  // Nét mảnh trong tóc & nếp áo

    // --- 1. HÀO QUANG SÂN KHẤU & 4 MÙA (STICKER SPARKLES) ---
    var auraSvg = '';
    if (auraId === 'stars') {
      auraSvg =
        '<g opacity="0.92">' +
          '<path d="M22 30 Q24 22 26 30 Q34 32 26 34 Q24 42 22 34 Q14 32 22 30 Z" fill="#FFF08A" stroke="#FFFFFF" stroke-width="1.2"/>' +
          '<path d="M150 26 Q152 19 154 26 Q161 28 154 30 Q152 37 150 30 Q143 28 150 26 Z" fill="#8FF0E6" stroke="#FFFFFF" stroke-width="1.1"/>' +
          '<path d="M148 118 Q150 112 152 118 Q158 120 152 122 Q150 128 148 122 Q142 120 148 118 Z" fill="#FFA6D2"/>' +
          '<circle cx="28" cy="116" r="3.5" fill="#BAE6FD"/><circle cx="144" cy="76" r="2.6" fill="#FFE08A"/>' +
        '</g>';
    } else if (auraId === 'prisms') {
      auraSvg =
        '<g opacity="0.82">' +
          '<polygon points="24,20 35,38 13,38" fill="#8BE2FF" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<polygon points="150,32 162,50 138,50" fill="#FFB8DC" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<polygon points="26,120 36,134 16,134" fill="#D5C4FF" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round"/>' +
        '</g>';
    } else if (auraId === 'notes') {
      auraSvg =
        '<g opacity="0.92">' +
          '<path d="M22 42 L22 26 L32 23 L32 38" stroke="#FF78B4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<ellipse cx="19" cy="43" rx="4" ry="2.8" fill="#FF78B4"/><ellipse cx="29" cy="39" rx="4" ry="2.8" fill="#FF78B4"/>' +
          '<path d="M148 38 L148 24 L156 26" stroke="#56CCF2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<ellipse cx="145" cy="39" rx="4" ry="2.8" fill="#56CCF2"/>' +
        '</g>';
    } else if (auraId === 'sakura') {
      auraSvg =
        '<g opacity="0.92">' +
          '<path d="M22 30 C27 25, 34 31, 28 38 C23 41, 18 35, 22 30 Z" fill="#FFC2E2" stroke="#FFFFFF" stroke-width="1.3"/>' +
          '<path d="M148 34 C153 29, 160 35, 154 42 C149 45, 144 39, 148 34 Z" fill="#FFD6EC" stroke="#FFFFFF" stroke-width="1.3"/>' +
          '<path d="M26 118 C31 114, 36 119, 31 124 C27 127, 23 122, 26 118 Z" fill="#FFB8DC" stroke="#FFFFFF" stroke-width="1.2"/>' +
        '</g>';
    } else if (auraId === 'maple') {
      auraSvg =
        '<g stroke="#FFFFFF" stroke-width="1.2" opacity="0.92">' +
          '<path d="M24 22 L27 30 L34 28 L29 34 L32 41 L24 37 L16 41 L19 34 L14 28 L21 30 Z" fill="#FB923C"/>' +
          '<path d="M150 32 L152 39 L158 38 L154 43 L156 49 L150 46 L144 49 L146 43 L142 38 L148 39 Z" fill="#FACC15"/>' +
        '</g>';
    } else if (auraId === 'snow') {
      auraSvg =
        '<g stroke-linecap="round" opacity="0.94">' +
          '<g stroke="#E0F2FE" stroke-width="2">' +
            '<line x1="24" y1="24" x2="24" y2="40"/><line x1="16" y1="32" x2="32" y2="32"/>' +
            '<line x1="18" y1="26" x2="30" y2="38"/><line x1="30" y1="26" x2="18" y2="38"/>' +
          '</g>' +
          '<circle cx="150" cy="34" r="5.5" fill="#FCD34D" stroke="#FFFFFF" stroke-width="1.6"/>' +
          '<circle cx="24" cy="122" r="4" fill="#FCD34D" stroke="#FFFFFF" stroke-width="1.3"/>' +
          '<circle cx="148" cy="116" r="4.5" fill="#BAE6FD" stroke="#FFFFFF" stroke-width="1.4"/>' +
        '</g>';
    }

    // --- 2. TÓC SAU ĐẶC TRƯNG TỪNG NHÂN VẬT (BỒNG BỀNH + CEL SHADING) ---
    var backHair = '';
    if (ch.style === 'twintail') {
      // Hatsune Miku: 2 chùm twintail bay uốn lượn mềm + lọn tách đuôi
      backHair =
        '<path d="M54 46 C26 44, 14 78, 22 118 C25 130, 34 138, 42 134 C37 122, 40 105, 48 92 C45 106, 48 118, 53 122 C54 104, 56 86, 59 68 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M30 74 C24 92, 26 114, 34 129 C38 116, 42 100, 48 86 Z" fill="' + ch.hairShade + '" opacity="0.32"/>' +
        '<path d="M122 46 C150 44, 162 78, 154 118 C151 130, 142 138, 134 134 C139 122, 136 105, 128 92 C131 106, 128 118, 123 122 C122 104, 120 86, 117 68 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M146 74 C152 92, 150 114, 142 129 C138 116, 134 100, 128 86 Z" fill="' + ch.hairShade + '" opacity="0.32"/>' +
        '<path d="M29 66 C24 78, 23 92, 26 106 M147 66 C152 78, 153 92, 150 106" stroke="' + inkSoft + '" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>';
    } else if (ch.style === 'longtwin') {
      // Empty Miku: Tóc bạch kim dài bồng bềnh lơ lửng bất đối xứng
      backHair =
        '<path d="M54 48 C30 56, 20 96, 26 132 C34 140, 45 130, 50 112 C48 124, 52 134, 58 130 C60 112, 60 92, 62 72 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M122 48 C146 56, 156 96, 148 134 C138 142, 128 130, 124 112 C126 124, 122 134, 116 130 C114 112, 114 92, 112 72 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M35 84 C30 102, 30 118, 34 128 M141 84 C146 102, 146 118, 142 128" stroke="' + ch.hairShade + '" stroke-width="2.4" stroke-linecap="round" opacity="0.45"/>';
    } else if (ch.style === 'bob') {
      // Emu Otori: Tóc bob hồng xù đáng yêu vểnh đuôi + cọng ahoge cong
      backHair =
        '<path d="M46 56 C34 76, 36 98, 48 108 C54 111, 60 106, 62 102 L114 102 C116 106, 122 111, 128 108 C140 98, 142 76, 130 56 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M44 82 C42 92, 46 100, 54 104 M132 82 C134 92, 130 100, 122 104" stroke="' + ch.hairShade + '" stroke-width="2.6" stroke-linecap="round" opacity="0.38"/>' +
        '<path d="M88 26 C92 10, 108 12, 102 24 C99 27, 94 26, 92 28" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (ch.style === 'rinbob') {
      // Kagamine Rin: Tóc ngắn vàng óng ôm cằm + 2 chùm nhỏ vểnh nhẹ sau gáy
      backHair =
        '<path d="M48 56 C38 74, 40 96, 52 106 C58 108, 63 102, 65 98 L111 98 C113 102, 118 108, 124 106 C136 96, 138 74, 128 56 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M48 92 C42 98, 42 104, 48 104 M128 92 C134 98, 134 104, 128 104" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round"/>';
    } else if (ch.style === 'longstraight') {
      // Ichika Hoshino: Tóc xanh thẫm dài mượt óng ả tách nhẹ phần đuôi
      backHair =
        '<path d="M48 52 C38 84, 38 116, 48 136 C58 140, 68 134, 74 130 C82 135, 94 135, 102 130 C108 134, 118 140, 128 136 C138 116, 138 84, 128 52 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M50 104 C68 112, 108 112, 126 104 L126 132 C110 138, 66 138, 50 132 Z" fill="' + ch.hairShade + '" opacity="0.36"/>';
    } else {
      // Kohane Azusawa: Tóc vàng mật ong buộc lệch / tết bồng 1 bên
      backHair =
        '<path d="M48 58 C40 78, 44 98, 56 104 L118 104 C130 98, 134 78, 126 58 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M120 48 C144 54, 152 86, 140 116 C133 122, 124 114, 122 100 C120 88, 118 72, 118 58 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M134 72 C140 86, 138 102, 132 112" stroke="' + ch.hairShade + '" stroke-width="2.2" stroke-linecap="round" opacity="0.4"/>';
    }

    // --- 3. ĐÔI CHÂN CHIBI MỀM MẠI (TẤT CAO + GIÀY MARY JANE / SNEAKERS) ---
    var legsSvg = '';
    if (isSitting) {
      // Dáng ngồi vắt nhẹ trên mép khung Lịch
      legsSvg =
        '<g>' +
          '<path d="M72 128 C70 138, 68 148, 70 154 C72 158, 81 158, 82 153 L83 130 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M69 147 C70 157, 81 157, 82 148 C79 146, 72 146, 69 147 Z" fill="' + out.acc + '" stroke="' + ink + '" stroke-width="1.8"/>' +
          '<path d="M70 148 Q75.5 151 81 148" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/>' +
          '<path d="M94 130 L95 153 C96 158, 105 158, 107 154 C109 148, 107 138, 105 128 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M95 148 C96 157, 107 157, 108 147 C105 146, 98 146, 95 148 Z" fill="' + out.acc + '" stroke="' + ink + '" stroke-width="1.8"/>' +
          '<path d="M96 148 Q101.5 151 107 148" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/>' +
        '</g>';
    } else {
      // Dáng đứng chibi hơi chụm mũi chân siêu cưng
      legsSvg =
        '<g>' +
          '<ellipse cx="88" cy="158" rx="28" ry="5" fill="#7A6799" opacity="0.16"/>' +
          '<path d="M73 128 L71 149 C71 155, 82 155, 83 149 L84 128 Z" fill="#FFF3EA" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M71.5 139 L83.5 139 L83 149 C82 155, 71 155, 71 149 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.7"/>' +
          '<path d="M70.5 147 C70.5 156, 83.5 156, 83.5 147 C80 145, 74 145, 70.5 147 Z" fill="' + out.acc + '" stroke="' + ink + '" stroke-width="1.8"/>' +
          '<path d="M72 148 Q77 150.5 82 148" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round"/>' +
          '<path d="M92 128 L93 149 C94 155, 105 155, 105 149 L103 128 Z" fill="#FFF3EA" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M92.5 139 L104.5 139 L105 149 C105 155, 94 155, 93 149 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.7"/>' +
          '<path d="M92.5 147 C92.5 156, 105.5 156, 105.5 147 C102 145, 96 145, 92.5 147 Z" fill="' + out.acc + '" stroke="' + ink + '" stroke-width="1.8"/>' +
          '<path d="M94 148 Q99 150.5 104 148" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round"/>' +
        '</g>';
    }

    // --- 4. TRANG PHỤC ANIME THIẾT KẾ RIÊNG TỪNG BỘ (CÓ VAI, EO, VÁY XẾP LY, TAY PHỒNG!) ---
    var outfitSvg = '';
    // Cổ nhỏ + bóng đổ cằm
    var neckSvg =
      '<path d="M82 94 L94 94 L94 102 C91 104, 85 104, 82 102 Z" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.8"/>' +
      '<path d="M82 95 C85 98.5, 91 98.5, 94 95 Z" fill="#E6B2AA" opacity="0.55"/>';

    if (outId === 'street-hoodie') {
      // Hoodie Vivid BAD SQUAD: áo khoác hoodie tay dài bo gấu + mũ trùm cổ + váy ngắn xếp ly
      outfitSvg =
        '<g>' +
          // Váy xếp ly dưới gấu hoodie
          '<path d="M68 122 L108 122 L114 134 C104 137, 72 137, 62 134 Z" fill="#353E66" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M74 123 L72 135 M88 123 L88 136 M102 123 L104 135" stroke="' + inkSoft + '" stroke-width="1.2"/>' +
          // Tay hoodie trái & phải hơi giơ năng động
          '<path d="M70 103 C57 107, 52 118, 57 124 C61 127, 67 122, 70 116 Z" fill="' + out.body + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<circle cx="58" cy="123" r="4.2" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.7"/>' +
          '<path d="M106 103 C119 105, 126 114, 121 121 C117 125, 110 120, 106 115 Z" fill="' + out.body + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<circle cx="121" cy="119" r="4.2" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.7"/>' +
          // Thân hoodie rộng cel-shaded + túi kangaroo + dây rút
          '<path d="M68 100 C74 96, 102 96, 108 100 L112 124 C100 127, 76 127, 64 124 Z" fill="' + out.body + '" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
          '<path d="M65 117 L111 117 L112 124 C100 127, 76 127, 64 124 Z" fill="' + out.shade + '" opacity="0.5"/>' +
          '<path d="M76 115 L100 115 L102 123 L74 123 Z" fill="#FFFFFF" opacity="0.32" stroke="' + ink + '" stroke-width="1.3" stroke-linejoin="round"/>' +
          // Cổ mũ hoodie + 2 dây rút màu vàng neon
          '<path d="M74 98 C80 105, 96 105, 102 98 C96 95, 80 95, 74 98 Z" fill="' + out.acc + '" stroke="' + ink + '" stroke-width="1.7"/>' +
          '<path d="M83 103 L82 113 M93 103 L94 113" stroke="' + out.acc2 + '" stroke-width="2" stroke-linecap="round"/>' +
        '</g>';
    } else if (outId === 'wonder-show' || outId === 'sakura-gown') {
      // Váy Showtime / Sakura 5th: Tay bồng dễ thương, cổ ren sò, váy tầng bồng bềnh có nơ eo
      outfitSvg =
        '<g>' +
          // Tầng ren trắng dưới gấu váy
          '<path d="M60 127 Q67 137 74 132 Q81 138 88 133 Q95 138 102 132 Q109 137 116 127 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
          // Tay phồng pastel + cánh tay chibi
          '<ellipse cx="64" cy="107" rx="8.5" ry="7.5" fill="' + out.body + '" stroke="' + ink + '" stroke-width="2"/>' +
          '<path d="M60 112 C56 118, 56 123, 61 124 C65 124, 67 119, 67 114" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round"/>' +
          '<ellipse cx="112" cy="107" rx="8.5" ry="7.5" fill="' + out.body + '" stroke="' + ink + '" stroke-width="2"/>' +
          '<path d="M115 111 C121 114, 124 119, 120 122 C116 124, 112 119, 110 114" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round"/>' +
          // Thân váy xòe chữ A mềm mại + cel shading nếp váy
          '<path d="M72 99 C78 97, 98 97, 104 99 L106 113 L118 129 C104 134, 72 134, 58 129 L70 113 Z" fill="' + out.body + '" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
          '<path d="M70 113 L106 113 L118 129 C104 134, 72 134, 58 129 Z" fill="' + out.shade + '" opacity="0.38"/>' +
          '<path d="M76 114 L70 131 M88 114 L88 132 M100 114 L106 131" stroke="' + inkSoft + '" stroke-width="1.2" opacity="0.6"/>' +
          // Cổ áo sò ren trắng
          '<path d="M73 99 Q78 109 88 106 Q98 109 103 99 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.7" stroke-linejoin="round"/>' +
          // Đai eo + Nơ đôi to bản
          '<path d="M70 112 Q88 115 106 112" stroke="' + out.acc + '" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path d="M88 106 L79 101 L79 111 Z M88 106 L97 101 L97 111 Z" fill="' + out.acc + '" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/>' +
          '<circle cx="88" cy="106" r="2.8" fill="' + out.acc2 + '" stroke="' + ink + '" stroke-width="1.3"/>' +
        '</g>';
    } else if (outId === 'empty-white') {
      // Váy trắng 25:00 bất đối xứng (Empty SEKAI): váy rũ nhẹ, lớp voan tím lavender lệch tà
      outfitSvg =
        '<g>' +
          '<path d="M62 126 L114 124 L118 134 C102 138, 76 134, 58 131 Z" fill="#DDD6FE" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<path d="M68 103 C58 108, 55 119, 60 124 C64 126, 68 121, 70 115" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round"/>' +
          '<path d="M108 103 C118 107, 122 117, 118 122 C114 124, 109 120, 107 114" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round"/>' +
          '<path d="M70 99 C77 97, 99 97, 106 99 L115 129 C100 133, 74 132, 60 128 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
          '<path d="M66 114 C78 119, 98 119, 110 114 L115 129 C100 133, 74 132, 60 128 Z" fill="#E4EBFA" opacity="0.65"/>' +
          '<path d="M77 99 L88 109 L99 99" fill="#EEF2FF" stroke="' + ink + '" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<path d="M88 107 L81 103 L81 111 Z M88 107 L95 103 L95 111 Z" fill="#93C5FD" stroke="' + ink + '" stroke-width="1.4"/>' +
          '<path d="M86 110 L84 120 M90 110 L92 120" stroke="#93C5FD" stroke-width="1.8" stroke-linecap="round"/>' +
        '</g>';
    } else {
      // Idol Stage (Miku cà vạt xanh!) & School Sailor (Đồng phục thủy thủ Nhật)
      var isIdol = (outId === 'idol-stage');
      outfitSvg =
        '<g>' +
          // 2 Cánh tay thon có ống tay rời (Miku arm warmers) hoặc tay áo đồng phục
          '<path d="M70 102 C58 107, 54 118, 59 124 C63 126, 68 121, 70 115" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M56 113 L65 116 L62 124 C58 125, 55 121, 56 113 Z" fill="' + (isIdol ? '#39415E' : '#FFFFFF') + '" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<path d="M106 102 C117 105, 123 114, 119 121 C115 124, 109 119, 106 114" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M111 113 L120 111 C122 117, 119 122, 115 122 Z" fill="' + (isIdol ? '#39415E' : '#FFFFFF') + '" stroke="' + ink + '" stroke-width="1.6"/>' +
          // Chân váy xếp ly xòe mềm + viền màu pastel
          '<path d="M68 114 L108 114 L117 132 C102 136, 74 136, 59 132 Z" fill="' + out.shade + '" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
          '<path d="M62 128 C76 132, 100 132, 114 128" stroke="' + (isIdol ? '#6CE5DA' : '#FFFFFF') + '" stroke-width="2.4" stroke-linecap="round"/>' +
          '<path d="M75 115 L71 133 M88 115 L88 134 M101 115 L105 133" stroke="' + ink + '" stroke-width="1.2" opacity="0.55"/>' +
          // Áo trên ôm eo
          '<path d="M71 99 C78 97, 98 97, 105 99 L108 115 L68 115 Z" fill="' + (isIdol ? '#E2E8F0' : out.body) + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
          // Cổ thủy thủ chữ V + Cà vạt xanh đặc trưng (Idol) hoặc Nơ đỏ/hồng (School)
          '<path d="M72 99 L88 111 L104 99 Z" fill="' + (isIdol ? '#FFFFFF' : '#33416B') + '" stroke="' + ink + '" stroke-width="1.7" stroke-linejoin="round"/>' +
          (isIdol
            ? '<path d="M88 106 L84 122 L88 126 L92 122 Z" fill="#58D6CD" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/>' +
              '<circle cx="88" cy="106" r="2.6" fill="#FF78B4" stroke="' + ink + '" stroke-width="1.3"/>'
            : '<path d="M88 107 L80 103 L80 112 Z M88 107 L96 103 L96 112 Z" fill="' + out.acc + '" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/>' +
              '<circle cx="88" cy="107" r="2.6" fill="' + out.acc2 + '" stroke="' + ink + '" stroke-width="1.3"/>') +
        '</g>';
    }

    // --- 5. KHUÔN MẶT CHIBI MÁ MOCHI + TAI NHỎ + BÓNG CEL DƯỚI MÁI ---
    var faceBaseSvg =
      // 2 Tai nhỏ dễ thương hai bên
      '<ellipse cx="52" cy="70" rx="5.5" ry="6.5" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="2"/>' +
      '<ellipse cx="124" cy="70" rx="5.5" ry="6.5" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="2"/>' +
      // Dáng mặt chibi anime: trán tròn, 2 bên má hơi bầu (mochi cheeks), cằm V siêu mềm!
      '<path d="M53 60 C53 32, 123 32, 123 60 C123 73, 120 84, 111 91 C104 96, 94 98, 88 98 C82 98, 72 96, 65 91 C56 84, 53 73, 53 60 Z" fill="' + ch.skin + '" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
      // Bóng cel-shading mềm từ tóc mái đổ xuống trán
      '<path d="M55 57 C66 66, 110 66, 121 57 C116 45, 60 45, 55 57 Z" fill="#F2BEB5" opacity="0.44"/>';

    // --- 6. ĐÔI MẮT ANIME NGỌC TRAI (MI CONG TỈA ĐUÔI + LÔNG MÀY + 3 TẦNG SÁNG) ---
    var eyesAndMouth = '';
    var blushSvg =
      '<ellipse cx="63" cy="81" rx="7.2" ry="3.8" fill="#FFA2C8" opacity="0.52"/>' +
      '<ellipse cx="113" cy="81" rx="7.2" ry="3.8" fill="#FFA2C8" opacity="0.52"/>' +
      '<path d="M60 82 L62 79.5 M63.5 82.5 L65.5 80 M110.5 82.5 L112.5 80 M114 82 L116 79.5" stroke="#FF74AC" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/>' +
      '<circle cx="88" cy="77.5" r="1" fill="#D9988F" opacity="0.65"/>';

    var drawJewelEye = function (cx, cy, flip) {
      var dir = flip ? -1 : 1;
      return (
        '<g>' +
          // Tròng trắng mắt mềm
          '<ellipse cx="' + cx + '" cy="' + cy + '" rx="8.4" ry="9.2" fill="#FFFFFF"/>' +
          // Lòng đen chuyển sắc 3 tầng ngọc trai
          '<ellipse cx="' + cx + '" cy="' + (cy + 0.8) + '" rx="7.1" ry="8.4" fill="url(#' + uid + 'E)"/>' +
          // Bóng bán nguyệt trên + đồng tử
          '<path d="M' + (cx - 6.6) + ' ' + (cy - 1) + ' A7 7 0 0 1 ' + (cx + 6.6) + ' ' + (cy - 1) + ' Q' + cx + ' ' + (cy + 1.5) + ' ' + (cx - 6.6) + ' ' + (cy - 1) + ' Z" fill="' + ch.eyeTop + '" opacity="0.82"/>' +
          '<ellipse cx="' + cx + '" cy="' + (cy + 0.6) + '" rx="3.4" ry="4.2" fill="' + ch.eyeTop + '"/>' +
          // Vầng sáng bán nguyệt đáy mắt (đặc trưng PJSK!)
          '<path d="M' + (cx - 4.4) + ' ' + (cy + 5.2) + ' Q' + cx + ' ' + (cy + 8.6) + ' ' + (cx + 4.4) + ' ' + (cy + 5.2) + '" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" opacity="0.9"/>' +
          // Mi trên cong dày + đuôi mi vểnh dễ thương
          '<path d="M' + (cx - 8.5 * dir) + ' ' + (cy - 4.2) + ' C' + (cx - 4 * dir) + ' ' + (cy - 10.2) + ', ' + (cx + 5 * dir) + ' ' + (cy - 10) + ', ' + (cx + 8.6 * dir) + ' ' + (cy - 4.5) + '" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M' + (cx - 7.5 * dir) + ' ' + (cy - 5.2) + ' L' + (cx - 10.5 * dir) + ' ' + (cy - 7) + '" stroke="' + ink + '" stroke-width="1.9" stroke-linecap="round"/>' +
          // Chấm sáng long lanh chính & phụ
          '<circle cx="' + (cx - 3.2) + '" cy="' + (cy - 3.4) + '" r="2.8" fill="#FFFFFF"/>' +
          '<circle cx="' + (cx + 3.1) + '" cy="' + (cy + 3.4) + '" r="1.4" fill="#FFFFFF"/>' +
        '</g>'
      );
    };

    if (expr === 'happy') {
      eyesAndMouth =
        '<path d="M64 73 C68 64.5, 77 64.5, 80.5 73" stroke="' + ink + '" stroke-width="3.3" stroke-linecap="round"/>' +
        '<path d="M63 70 L59.5 68.2" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M95.5 73 C99 64.5, 108 64.5, 112 73" stroke="' + ink + '" stroke-width="3.3" stroke-linecap="round"/>' +
        '<path d="M113 70 L116.5 68.2" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round"/>' +
        blushSvg +
        '<path d="M82.5 82.5 Q88 91 93.5 82.5 Q88 84 82.5 82.5 Z" fill="#FF8AA8" stroke="#6E495C" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M85 86.2 Q88 88.2 91 86.2" stroke="#FFD0DE" stroke-width="1.5" stroke-linecap="round"/>';
    } else if (expr === 'wink') {
      eyesAndMouth =
        drawJewelEye(72, 72, false) +
        '<path d="M96 73 C100 65.5, 109 65.5, 113 73" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M111.5 70.5 L115.5 68.8" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round"/>' +
        blushSvg +
        '<path d="M83.5 84 Q85.8 87.2 88 84.5 Q90.2 87.2 92.5 84" stroke="#6E495C" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>';
    } else {
      eyesAndMouth =
        drawJewelEye(72, 72, false) +
        drawJewelEye(104, 72, true) +
        blushSvg +
        '<path d="M84.2 84.5 Q88 87.8 91.8 84.5" stroke="#6E495C" stroke-width="1.9" stroke-linecap="round"/>';
    }

    // --- 7. TÓC MÁI TỈA MỀM RIÊNG BIỆT + LỌN ÔM MÁ + DẢI HIGHLIGHT ANGEL RING ---
    var frontBangs = '';
    if (ch.style === 'bob' || ch.style === 'rinbob') {
      // Mái bồng tỉa tròn + lọn dài ôm 2 má (Emu & Rin)
      frontBangs =
        '<path d="M49 66 C47 30, 68 20, 88 21 C108 20, 129 30, 127 66 C125 78, 122 86, 118 92 C119 76, 118 64, 114 55 C110 64, 106 68, 102 70 C103 60, 100 52, 95 47 C93 58, 89 65, 84 68 C85 58, 82 50, 77 47 C74 56, 70 63, 65 67 C63 60, 62 56, 61 53 C58 64, 57 76, 58 92 C54 86, 51 78, 49 66 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        (ch.style === 'rinbob'
          ? '<path d="M97 46 L104 44 M98 50 L105 48" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>'
          : '');
    } else if (ch.style === 'longstraight' || ch.style === 'sidepony') {
      // Mái rẽ lệch nhẹ thanh lịch (Ichika & Kohane)
      frontBangs =
        '<path d="M49 66 C47 30, 68 20, 88 21 C108 20, 129 30, 127 66 C126 78, 123 89, 118 96 C120 79, 119 65, 114 54 C108 62, 100 66, 93 67 C96 58, 95 49, 91 44 C86 55, 80 62, 73 66 C74 57, 72 51, 68 48 C65 56, 61 62, 57 65 C55 74, 56 84, 59 95 C53 88, 50 78, 49 66 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>';
    } else {
      // Mái tỉa lớp bay bổng chuẩn Miku & Empty Miku (nhiều lọn mảnh tự nhiên)
      frontBangs =
        '<path d="M49 66 C47 30, 68 20, 88 21 C108 20, 129 30, 127 66 C125 79, 122 90, 118 97 C120 80, 119 66, 115 55 C112 63, 108 68, 104 71 C105 61, 102 53, 97 48 C95 59, 91 66, 87 70 C88 60, 85 52, 80 48 C78 58, 74 64, 69 68 C68 60, 66 55, 63 52 C59 64, 57 78, 59 96 C54 89, 51 78, 49 66 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.1" stroke-linejoin="round"/>';
    }

    // Dải highlight Angel Ring bóng mượt + lông mày mềm lấp ló qua mái
    var hairShineAndBrows =
      '<path d="M59 42 Q66 36 74 41 Q82 35 90 40 Q98 35 106 41 Q112 37 117 42" stroke="' + ch.hl + '" stroke-width="4.2" stroke-linecap="round" opacity="0.72"/>' +
      '<path d="M64 40 Q70 37 76 40 M98 39 Q104 36 110 40" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/>' +
      '<path d="M65 58 Q72 55 78 58 M98 58 Q104 55 111 58" stroke="' + ink + '" stroke-width="1.7" stroke-linecap="round" opacity="0.65"/>';

    // --- 8. PHỤ KIỆN ĐẦU CHI TIẾT ---
    var headAcc = '';
    if (headId === 'miku-ribbon') {
      headAcc =
        '<g stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round">' +
          '<path d="M40 39 L55 43 L49 55 L37 48 Z" fill="#FF78B4"/>' +
          '<path d="M42 44 L51 47" stroke="#FFE0F0" stroke-width="1.4" stroke-linecap="round"/>' +
          '<path d="M136 39 L121 43 L127 55 L139 48 Z" fill="#FF78B4"/>' +
          '<path d="M134 44 L125 47" stroke="#FFE0F0" stroke-width="1.4" stroke-linecap="round"/>' +
        '</g>';
    } else if (headId === 'big-bow') {
      headAcc =
        '<g stroke="' + ink + '" stroke-width="1.9" stroke-linejoin="round">' +
          '<path d="M88 26 C74 12, 58 14, 58 27 C58 34, 72 34, 88 28 Z" fill="#FFFFFF"/>' +
          '<path d="M88 26 C102 12, 118 14, 118 27 C118 34, 104 34, 88 28 Z" fill="#FFFFFF"/>' +
          '<circle cx="88" cy="26.5" r="5.5" fill="#FFE066"/>' +
        '</g>';
    } else if (headId === 'star-crown') {
      headAcc =
        '<g stroke="' + ink + '" stroke-width="1.7" stroke-linejoin="round">' +
          '<path d="M72 26 L75 12 L83 20 L88 9 L93 20 L101 12 L104 26 Z" fill="#FFE066"/>' +
          '<circle cx="88" cy="20" r="2.5" fill="#FF75B5"/><circle cx="77" cy="21" r="1.8" fill="#56CCF2"/><circle cx="99" cy="21" r="1.8" fill="#56CCF2"/>' +
        '</g>';
    } else if (headId === 'sakura-clip') {
      headAcc =
        '<g transform="translate(110,41)" stroke="' + ink + '" stroke-width="1.3">' +
          '<circle cx="0" cy="-4.5" r="4.5" fill="#FFB8DC"/><circle cx="4.5" cy="0.5" r="4.5" fill="#FFB8DC"/>' +
          '<circle cx="-4.5" cy="0.5" r="4.5" fill="#FFB8DC"/><circle cx="2.5" cy="4.5" r="4.2" fill="#FFB8DC"/>' +
          '<circle cx="-2.5" cy="4.5" r="4.2" fill="#FFB8DC"/><circle cx="0" cy="1" r="2.6" fill="#FFF08A"/>' +
        '</g>';
    } else if (headId === 'neon-headphones') {
      headAcc =
        '<g>' +
          '<path d="M47 64 C47 18, 129 18, 129 64" stroke="#38BDF8" stroke-width="5" fill="none" stroke-linecap="round"/>' +
          '<rect x="40" y="58" width="11" height="22" rx="5.5" fill="#FF75B5" stroke="' + ink + '" stroke-width="1.9"/>' +
          '<rect x="125" y="58" width="11" height="22" rx="5.5" fill="#FF75B5" stroke="' + ink + '" stroke-width="1.9"/>' +
        '</g>';
    } else if (headId === 'bunny-band') {
      headAcc =
        '<g stroke="' + ink + '" stroke-width="1.9">' +
          '<ellipse cx="72" cy="14" rx="7" ry="15" transform="rotate(-12 72 14)" fill="#FFFFFF"/>' +
          '<ellipse cx="72" cy="15" rx="3.2" ry="9" transform="rotate(-12 72 15)" fill="#FFB8DC" stroke="none"/>' +
          '<ellipse cx="104" cy="14" rx="7" ry="15" transform="rotate(12 104 14)" fill="#FFFFFF"/>' +
          '<ellipse cx="104" cy="15" rx="3.2" ry="9" transform="rotate(12 104 15)" fill="#FFB8DC" stroke="none"/>' +
        '</g>';
    } else if (headId === 'winter-beret') {
      headAcc =
        '<g stroke="' + ink + '" stroke-width="1.9" stroke-linejoin="round">' +
          '<path d="M51 37 C54 16, 122 16, 125 37 C108 30, 68 30, 51 37 Z" fill="#BAE6FD"/>' +
          '<rect x="53" y="33" width="70" height="7.5" rx="3.7" fill="#FFFFFF"/>' +
          '<circle cx="88" cy="16" r="6.5" fill="#FFFFFF"/>' +
          '<circle cx="108" cy="27" r="3.6" fill="#FCD34D" stroke-width="1.3"/>' +
        '</g>';
    }

    // --- 9. ĐỒ CẦM TAY (PROP) TỈ MỈ ---
    var propSvg = '';
    if (propId === 'mic') {
      propSvg =
        '<g transform="translate(122,110) rotate(22)" stroke="' + ink + '" stroke-width="1.7">' +
          '<rect x="-2.8" y="0" width="5.6" height="18" rx="2.8" fill="#475569"/>' +
          '<circle cx="0" cy="-2" r="7" fill="#FF75B5"/><path d="M-6 -2 L6 -2" stroke="#FFFFFF" stroke-width="1.6"/>' +
        '</g>';
    } else if (propId === 'lightstick') {
      propSvg =
        '<g transform="translate(124,100) rotate(18)" stroke="' + ink + '" stroke-width="1.6">' +
          '<rect x="-3" y="14" width="6" height="14" rx="2" fill="#E2E8F0"/>' +
          '<rect x="-5.5" y="-13" width="11" height="28" rx="5.5" fill="#5EEAD4"/>' +
          '<circle cx="0" cy="-4" r="2.6" fill="#FFFFFF" stroke="none"/>' +
        '</g>';
    } else if (propId === 'prism') {
      propSvg =
        '<g transform="translate(126,110)" stroke="' + ink + '" stroke-width="1.7" stroke-linejoin="round">' +
          '<polygon points="0,-13 12,9 -12,9" fill="#7DD3FC"/><polygon points="0,-13 4.5,9 -4.5,9" fill="#FFFFFF" opacity="0.58" stroke="none"/>' +
        '</g>';
    } else if (propId === 'matcha') {
      propSvg =
        '<g transform="translate(124,110)" stroke="' + ink + '" stroke-width="1.6" stroke-linejoin="round">' +
          '<path d="M-7.5 -6 L7.5 -6 L5.5 12 L-5.5 12 Z" fill="#86EFAC"/>' +
          '<path d="M-6.5 -2 L6.5 -2 L5.8 5 L-5.8 5 Z" fill="#ECFCCB" stroke="none"/>' +
          '<rect x="-8.5" y="-9.5" width="17" height="4.5" rx="2.2" fill="#FFFFFF"/>' +
          '<line x1="2.5" y1="-17" x2="0" y2="-8.5" stroke="#15803D" stroke-width="2.4" stroke-linecap="round"/>' +
        '</g>';
    } else if (propId === 'guitar') {
      propSvg =
        '<g transform="translate(116,116) rotate(-25)" stroke="' + ink + '" stroke-width="1.6">' +
          '<rect x="-2.2" y="-27" width="4.4" height="23" fill="#78350F"/>' +
          '<ellipse cx="0" cy="4" rx="11.5" ry="13.5" fill="#60A5FA"/><circle cx="0" cy="2" r="3.8" fill="#FFFFFF"/>' +
        '</g>';
    }

    var bodyGroup =
      backHair +
      legsSvg +
      neckSvg +
      outfitSvg +
      faceBaseSvg +
      eyesAndMouth +
      frontBangs +
      hairShineAndBrows +
      headAcc +
      propSvg;

    return (
      '<svg viewBox="0 -8 176 180" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="' + uid + 'H" x1="34" y1="20" x2="142" y2="136" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="' + ch.hairTop + '"/>' +
            '<stop offset="62%" stop-color="' + ch.hairMid + '"/>' +
            '<stop offset="100%" stop-color="' + ch.hairTip + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + uid + 'E" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + ch.eyeTop + '"/>' +
            '<stop offset="56%" stop-color="' + ch.eyeMid + '"/>' +
            '<stop offset="100%" stop-color="' + ch.eyeBot + '"/>' +
          '</linearGradient>' +
          // Viền trắng die-cut sticker thật sự bao trọn mọi đường cong + phụ kiện!
          '<filter id="' + uid + 'S" x="-14%" y="-14%" width="128%" height="128%">' +
            '<feMorphology in="SourceAlpha" result="DILATED" operator="dilate" radius="3.6"/>' +
            '<feFlood flood-color="#FFFFFF" flood-opacity="1" result="WHITE"/>' +
            '<feComposite in="WHITE" in2="DILATED" operator="in" result="OUTLINE"/>' +
            '<feMerge><feMergeNode in="OUTLINE"/><feMergeNode in="SourceGraphic"/></feMerge>' +
          '</filter>' +
        '</defs>' +
        auraSvg +
        '<g transform="rotate(' + tilt + ' 88 92)" filter="url(#' + uid + 'S)">' +
          bodyGroup +
        '</g>' +
      '</svg>'
    );
  }

  function buildPeekingIconSvg(ic, idx, exprOverride) {
    var uid = 'skIc_' + idx;
    var expr = exprOverride || ic.expr || 'smile';
    var ink = '#4C385C';

    // Cổ áo & vai chibi ló nhẹ phía đáy ô icon (giống poster 5th Anniversary!)
    var shoulders =
      '<path d="M24 100 C28 84, 72 84, 76 100 Z" fill="' + ic.hair + '" opacity="0.45"/>' +
      '<path d="M30 100 C33 88, 67 88, 70 100 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="2"/>' +
      '<path d="M44 91 L50 98 L56 91" fill="' + ic.tip + '" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/>';

    var drawEye = function (cx, cy, flip) {
      var d = flip ? -1 : 1;
      return (
        '<ellipse cx="' + cx + '" cy="' + cy + '" rx="7.6" ry="8.6" fill="#FFFFFF"/>' +
        '<ellipse cx="' + cx + '" cy="' + (cy + 0.7) + '" rx="6.4" ry="7.8" fill="url(#' + uid + 'E)"/>' +
        '<ellipse cx="' + cx + '" cy="' + (cy + 0.5) + '" rx="3.1" ry="3.8" fill="#2F3B66"/>' +
        '<path d="M' + (cx - 4) + ' ' + (cy + 4.8) + ' Q' + cx + ' ' + (cy + 8) + ' ' + (cx + 4) + ' ' + (cy + 4.8) + '" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.9"/>' +
        '<path d="M' + (cx - 7.8 * d) + ' ' + (cy - 4) + ' C' + (cx - 3.5 * d) + ' ' + (cy - 9.4) + ', ' + (cx + 4.5 * d) + ' ' + (cy - 9.4) + ', ' + (cx + 7.8 * d) + ' ' + (cy - 4.2) + '" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="' + (cx - 2.8) + '" cy="' + (cy - 3) + '" r="2.6" fill="#FFFFFF"/>' +
        '<circle cx="' + (cx + 2.8) + '" cy="' + (cy + 3) + '" r="1.3" fill="#FFFFFF"/>'
      );
    };

    var eyes = '';
    var mouth = '<path d="M46 76 Q50 79.5 54 76" stroke="#6E495C" stroke-width="2" stroke-linecap="round"/>';
    if (expr === 'wink') {
      eyes =
        '<path d="M25 63 C29 56, 37 56, 40.5 63" stroke="' + ink + '" stroke-width="3.1" stroke-linecap="round"/>' +
        drawEye(67, 62, true);
      mouth = '<path d="M45 75.5 Q47.5 78.5 50 76 Q52.5 78.5 55 75.5" stroke="#6E495C" stroke-width="2" stroke-linecap="round"/>';
    } else if (expr === 'laugh') {
      eyes =
        '<path d="M25 63 C29 55, 37 55, 41 63" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M59 63 C63 55, 71 55, 75 63" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>';
      mouth = '<path d="M44.5 74.5 Q50 82 55.5 74.5 Z" fill="#FF8AA8" stroke="#6E495C" stroke-width="1.6" stroke-linejoin="round"/>';
    } else if (expr === 'star') {
      eyes =
        drawEye(33, 62, false) + drawEye(67, 62, true) +
        '<path d="M33 56 L34.6 60 L38.6 61.5 L34.6 63 L33 67 L31.4 63 L27.4 61.5 L31.4 60 Z" fill="#FFF08A"/>' +
        '<path d="M67 56 L68.6 60 L72.6 61.5 L68.6 63 L67 67 L65.4 63 L61.4 61.5 L65.4 60 Z" fill="#FFF08A"/>';
      mouth = '<path d="M45 75 Q50 81.5 55 75 Z" fill="#FF8AA8" stroke="#6E495C" stroke-width="1.6" stroke-linejoin="round"/>';
    } else {
      eyes = drawEye(33, 62, false) + drawEye(67, 62, true);
    }

    // 3 kiểu mái khác nhau xoay vòng cho 10 ô icon khỏi bị giống hệt nhau!
    var bangPath = '';
    var bType = (typeof idx === 'number' ? idx : parseInt(String(idx).replace(/\D/g, ''), 10) || 0) % 3;
    if (bType === 0) {
      bangPath = 'M12 58 C10 20, 32 10, 50 11 C68 10, 90 20, 88 58 C86 70, 82 79, 78 84 C80 68, 79 56, 74 47 C70 55, 65 60, 60 62 C62 52, 58 44, 52 39 C49 50, 44 57, 39 60 C40 50, 36 43, 31 41 C28 50, 24 56, 20 59 C19 67, 20 75, 22 84 C17 78, 14 69, 12 58 Z';
    } else if (bType === 1) {
      bangPath = 'M12 58 C10 20, 32 10, 50 11 C68 10, 90 20, 88 58 C86 72, 81 82, 76 86 C79 70, 77 56, 71 45 C65 54, 57 59, 49 60 C52 50, 50 42, 46 38 C42 48, 36 55, 29 59 C27 52, 25 48, 22 46 C19 58, 19 72, 23 85 C17 79, 14 69, 12 58 Z';
    } else {
      bangPath = 'M12 58 C10 20, 32 10, 50 11 C68 10, 90 20, 88 58 C85 69, 82 77, 79 82 C81 66, 80 55, 76 47 C71 57, 65 61, 59 61 C59 51, 55 43, 50 40 C45 43, 41 51, 41 61 C35 61, 29 57, 24 47 C20 55, 19 66, 21 82 C18 77, 15 69, 12 58 Z';
    }

    return (
      '<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="' + uid + 'H" x1="10" y1="8" x2="90" y2="85" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="' + ic.hair + '"/><stop offset="100%" stop-color="' + ic.tip + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + uid + 'E" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#33416B"/><stop offset="55%" stop-color="' + ic.eye + '"/><stop offset="100%" stop-color="#E6FAFF"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect width="100" height="100" fill="' + ic.bg + '"/>' +
        // Bokeh sao pastel nền ô icon
        '<circle cx="84" cy="18" r="5" fill="#FFFFFF" opacity="0.6"/>' +
        '<path d="M13 18 Q15 11 17 18 Q24 20 17 22 Q15 29 13 22 Q6 20 13 18 Z" fill="#FFFFFF" opacity="0.92"/>' +
        shoulders +
        // Mặt chibi má mochi mềm
        '<path d="M16 56 C16 26, 84 26, 84 56 C84 74, 72 88, 50 88 C28 88, 16 74, 16 56 Z" fill="#FFF3EA" stroke="' + ink + '" stroke-width="2.3"/>' +
        '<path d="M18 52 C28 61, 72 61, 82 52 C78 40, 22 40, 18 52 Z" fill="#F2BEB5" opacity="0.4"/>' +
        eyes +
        '<ellipse cx="23" cy="70" rx="6.2" ry="3.4" fill="#FFA2C8" opacity="0.58"/>' +
        '<ellipse cx="77" cy="70" rx="6.2" ry="3.4" fill="#FFA2C8" opacity="0.58"/>' +
        '<path d="M21 71 L23 69 M24 71.5 L26 69.5 M74 71.5 L76 69.5 M77 71 L79 69" stroke="#FF74AC" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>' +
        mouth +
        '<path d="' + bangPath + '" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M24 31 Q35 25 46 30 Q58 25 74 31" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" opacity="0.78"/>' +
      '</svg>'
    );
  }

  function buildStampSvg(stObj) {
    var ch = getChar(stObj.charId);
    var uid = 'st_' + stObj.id.replace(/[^a-z0-9]/gi, '');
    var ink = '#4C385C';
    var eyes = '';
    var emote = '';
    if (stObj.expr === 'happy') {
      eyes = '<path d="M28 56 C32 49, 39 49, 43 56 M57 56 C61 49, 68 49, 72 56" stroke="' + ink + '" stroke-width="3.2" stroke-linecap="round"/>';
      emote = '<path d="M80 22 Q82 15 84 22 Q91 24 84 26 Q82 33 80 26 Q73 24 80 22 Z" fill="#FFF08A" stroke="' + ink + '" stroke-width="1.1"/>';
    } else if (stObj.expr === 'sweat') {
      eyes = '<circle cx="36" cy="56" r="4.8" fill="' + ink + '"/><circle cx="64" cy="56" r="4.8" fill="' + ink + '"/><circle cx="34.5" cy="54" r="1.8" fill="#FFFFFF"/><circle cx="62.5" cy="54" r="1.8" fill="#FFFFFF"/>';
      emote = '<path d="M79 30 C84 38, 84 44, 79 44 C74 44, 74 38, 79 30 Z" fill="#56CCF2" stroke="#FFFFFF" stroke-width="1.4"/>';
    } else if (stObj.expr === 'wink') {
      eyes =
        '<path d="M28 56 C32 50, 39 50, 42 56" stroke="' + ink + '" stroke-width="3.1" stroke-linecap="round"/>' +
        '<ellipse cx="64" cy="56" rx="5.6" ry="6.6" fill="' + ch.eyeMid + '" stroke="' + ink + '" stroke-width="1.5"/>' +
        '<circle cx="62" cy="53.5" r="2.2" fill="#FFFFFF"/>';
      emote = '<text x="74" y="34" font-size="16" font-weight="900" fill="#FF75B5">♪</text>';
    } else {
      eyes =
        '<ellipse cx="36" cy="56" rx="5.5" ry="6.5" fill="' + ch.eyeMid + '" stroke="' + ink + '" stroke-width="1.5"/>' +
        '<ellipse cx="64" cy="56" rx="5.5" ry="6.5" fill="' + ch.eyeMid + '" stroke="' + ink + '" stroke-width="1.5"/>' +
        '<circle cx="34" cy="53.5" r="2.2" fill="#FFFFFF"/><circle cx="62" cy="53.5" r="2.2" fill="#FFFFFF"/>';
      emote = '<circle cx="80" cy="26" r="4" fill="#FFF08A"/>';
    }

    return (
      '<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="' + uid + 'H" x1="16" y1="16" x2="84" y2="80" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="' + ch.hairTop + '"/><stop offset="100%" stop-color="' + ch.hairTip + '"/>' +
          '</linearGradient>' +
        '</defs>' +
        // Viền ngoài die-cut trắng + vòng màu stamp PJSK
        '<circle cx="50" cy="50" r="47" fill="#FFFFFF"/>' +
        '<circle cx="50" cy="50" r="43" fill="' + stObj.bg + '" stroke="' + stObj.ring + '" stroke-width="4.2"/>' +
        // Mặt chibi tròn mochi
        '<path d="M22 56 C22 30, 78 30, 78 56 C78 72, 67 82, 50 82 C33 82, 22 72, 22 56 Z" fill="#FFF3EA" stroke="' + ink + '" stroke-width="2.2"/>' +
        eyes +
        '<ellipse cx="29" cy="64" rx="5" ry="2.8" fill="#FFA2C8" opacity="0.65"/>' +
        '<ellipse cx="71" cy="64" rx="5" ry="2.8" fill="#FFA2C8" opacity="0.65"/>' +
        '<path d="M46 68 Q50 72.5 54 68" stroke="#6E495C" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M19 56 C18 26, 38 18, 50 19 C62 18, 82 26, 81 56 C77 65, 74 71, 71 74 C73 61, 71 50, 65 43 C60 51, 55 54, 50 55 C51 47, 47 41, 43 39 C40 47, 35 52, 29 54 C27 61, 27 68, 29 74 C25 70, 21 64, 19 56 Z" fill="url(#' + uid + 'H)" stroke="' + ink + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M30 33 Q40 28 50 32 Q60 28 70 33" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>' +
        emote +
      '</svg>'
    );
  }

  /* ==========================================================================
     6. CSS ZERO-LAG (KHÔNG BACKDROP-FILTER TRÊN CARD, ĐÈ SẠCH PIXEL FONT,
        CON TRỎ PJSK, NÚT GLOSSY & GIAO DIỆN ĐỒNG BỘ HOÀN CHỈNH)
     ========================================================================== */
  var CURSOR_DEF =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 26 26'>" +
    "<polygon points='3,2 21,11 13,14 10,22' fill='%2356CCF2' stroke='%23FFFFFF' stroke-width='2.2' stroke-linejoin='round'/>" +
    "<polygon points='3,2 21,11 13,14 10,22' fill='none' stroke='%233D2F52' stroke-width='1' stroke-linejoin='round'/>" +
    "<path d='M19 16 L20.2 13.4 L21.4 16 L24 17.2 L21.4 18.4 L20.2 21 L19 18.4 L16.4 17.2 Z' fill='%23FF75B5'/>" +
    "</svg>\") 3 2, auto";

  var CURSOR_PTR =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'>" +
    "<path d='M12 2 L15 9 L22 12 L15 15 L12 22 L9 15 L2 12 L9 9 Z' fill='%23FF75B5' stroke='%23FFFFFF' stroke-width='2.2' stroke-linejoin='round'/>" +
    "<circle cx='12' cy='12' r='2.8' fill='%23FFF08A'/>" +
    "</svg>\") 12 12, pointer";

  function injectStyles() {
    if (document.getElementById('inkdaySekaiV3Css')) return;
    var st = document.createElement('style');
    st.id = 'inkdaySekaiV3Css';
    st.textContent = `
      /* === 1. THANH CHUYỂN 2 THẾ GIỚI TỰ RÚT GỌN TRONG .control-strip === */
      #sekaiDualBar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        width: 100%;
        margin-bottom: 6px;
      }
      .sk-seg-group {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 3px;
        border-radius: 999px;
        border: 1.8px solid var(--ink, #221A26);
        background: var(--surface-soft, #FFF2F8);
      }
      .sk-seg-btn {
        height: 25px;
        padding: 0 10px;
        border-radius: 999px;
        border: none;
        background: transparent;
        color: var(--ink, #221A26);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .sk-seg-btn.active-ink {
        background: var(--accent-3, #FEF08A);
        color: #221A26;
      }
      .sk-seg-btn.active-sekai {
        background: linear-gradient(135deg, #FF75B5, #56CCF2);
        color: #FFFFFF;
      }
      .sk-collapse-btn {
        height: 26px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1.6px solid var(--ink, #221A26);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #221A26);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }

      /* Ẩn dải theme gốc khi bật SEKAI hoặc khi thu gọn */
      html.sekai-active .sk-orig-theme-row,
      html.sekai-active .sk-orig-theme-dot,
      .sk-collapsed .sk-orig-theme-row,
      .sk-collapsed .sk-orig-theme-dot {
        display: none !important;
      }

      /* Dải 5 Thế giới SEKAI gọn sạch (KHÔNG nhét nút phụ thừa lên đây!) */
      #sekaiWorldsStrip {
        display: none;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 5px;
        width: 100%;
        margin-bottom: 6px;
      }
      html.sekai-active #sekaiWorldsStrip { display: flex; }
      html.sekai-active .sk-collapsed #sekaiWorldsStrip { display: none !important; }

      .sk-pill {
        height: 26px;
        padding: 0 10px;
        border-radius: 999px;
        border: 1.6px solid #7C6899;
        background: rgba(255, 255, 255, 0.94);
        color: #35274D;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
      }
      .sk-pill.active {
        background: linear-gradient(135deg, #FF75B5, #56CCF2);
        color: #FFFFFF;
        border-color: #FFFFFF;
        box-shadow: 0 2px 8px rgba(255, 117, 181, 0.35);
      }

      /* === 2. CON TRỎ CHUỘT & LỚP CANVAS ZERO-LAG === */
      html.sekai-active, html.sekai-active body { cursor: ` + CURSOR_DEF + ` !important; }
      html.sekai-active a,
      html.sekai-active button,
      html.sekai-active [role="button"],
      html.sekai-active .cal-cell,
      html.sekai-active .sk-title-pill,
      html.sekai-active .sk-cal-chibi,
      html.sekai-active .sk-tile,
      html.sekai-active .sk-ic-cell {
        cursor: ` + CURSOR_PTR + ` !important;
      }

      #sekaiBgCanvas {
        position: fixed; inset: 0;
        width: 100%; height: 100%;
        pointer-events: none !important;
        z-index: 0;
        display: none;
      }
      html.sekai-active #sekaiBgCanvas { display: block; }

      #sekaiFxCanvas {
        position: fixed; inset: 0;
        width: 100%; height: 100%;
        pointer-events: none !important;
        z-index: 10095;
        display: none;
      }
      html.sekai-active #sekaiFxCanvas { display: block; }

      #sekaiUntitledFlash {
        position: fixed; inset: 0;
        z-index: 10099;
        pointer-events: none !important;
        opacity: 0;
        background: radial-gradient(circle at 50% 50%, #FFFFFF 0%, #D9F3FF 52%, #FFD6EC 100%);
      }
      #sekaiUntitledFlash.go {
        animation: skUntitledFlash 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes skUntitledFlash {
        0% { opacity: 0; }
        28% { opacity: 0.88; }
        100% { opacity: 0; }
      }

      /* === ĐỒNG BỘ 100% HỆ THỐNG 4 MÙA (SEASONS-ADDON) SANG GIAO DIỆN SEKAI === */
      html.sekai-active #sdSeasonsCanvas,
      html.sekai-active #sdSeasonDecorLayer,
      html.sekai-active .sd-corner-foliage {
        pointer-events: none !important;
        opacity: 0.92;
      }
      html.sekai-active #sdCornerDock,
      html.sekai-active.px-mode #sdCornerDock,
      html.sekai-active #sdCountdownPill,
      html.sekai-active.px-mode #sdCountdownPill,
      html.sekai-active #sdFloatingBubble,
      html.sekai-active.px-mode #sdFloatingBubble,
      html.sekai-active #sdWishPopup,
      html.sekai-active.px-mode #sdWishPopup {
        border: 2px solid var(--sk-line) !important;
        border-radius: 18px !important;
        background: var(--sk-win) !important;
        color: var(--sk-ink) !important;
        box-shadow: 0 5px 16px var(--sk-shadow) !important;
        font-family: "Quicksand", "Nunito", ui-rounded, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
        letter-spacing: 0.1px !important;
      }
      html.sekai-active #sdControlModal,
      html.sekai-active.px-mode #sdControlModal,
      html.sekai-active #sdControlModal *,
      html.sekai-active.px-mode #sdControlModal *,
      html.sekai-active #sdCornerDock *,
      html.sekai-active.px-mode #sdCornerDock *,
      html.sekai-active #sdCountdownPill *,
      html.sekai-active #sdFloatingBubble * {
        font-family: "Quicksand", "Nunito", ui-rounded, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
        letter-spacing: 0.1px !important;
      }
      html.sekai-active #sdControlModal .sd-modal-card,
      html.sekai-active #sdControlModal .sd-panel,
      html.sekai-active #sdControlModal .modal-card {
        border: 2.2px solid var(--sk-line) !important;
        border-radius: 20px !important;
        background: var(--sk-win) !important;
        color: var(--sk-ink) !important;
        box-shadow: 0 12px 32px var(--sk-shadow) !important;
      }
      html.sekai-active #sdCornerDock button,
      html.sekai-active #sdControlModal button {
        border-radius: 12px !important;
        border-color: var(--sk-line) !important;
      }

      /* === 3. BẢNG MÀU 5 THẾ GIỚI SEKAI & VÁ SẠCH FONT PIXEL 100% === */
      html.sekai-active,
      html.sekai-active.px-mode {
        --sk-bg-1: #D6F0FF; --sk-bg-2: #FFE1F1; --sk-bg-3: #EAE3FF;
        --sk-win: rgba(255, 255, 255, 0.94);
        --sk-soft: rgba(255, 245, 252, 0.96);
        --sk-bar: linear-gradient(90deg, #B7E6FF, #FFCEE7);
        --sk-line: #7A6799;
        --sk-ink: #35274D;
        --sk-muted: #766694;
        --sk-acc: #FF6DB0;
        --sk-acc2: #4AC7F5;
        --sk-shadow: rgba(110, 84, 152, 0.18);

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
        --sk-win: rgba(29, 34, 62, 0.94); --sk-soft: rgba(40, 47, 82, 0.96);
        --sk-bar: linear-gradient(90deg, #303A66, #4A376E);
        --sk-line: #7DD3FC; --sk-ink: #F1F5F9; --sk-muted: #A4B5D0;
        --sk-acc: #38BDF8; --sk-acc2: #C084FC; --sk-shadow: rgba(0, 0, 0, 0.36);
      }
      html.sekai-active[data-sekai-world="wonderland"] {
        --sk-bg-1: #FEF3A6; --sk-bg-2: #FFD0E6; --sk-bg-3: #C4ECFF;
        --sk-bar: linear-gradient(90deg, #FDE047, #FF85B8);
        --sk-acc: #EC2B7A; --sk-acc2: #F59E0B;
      }
      html.sekai-active[data-sekai-world="street"] {
        --sk-bg-1: #10182E; --sk-bg-2: #201A47; --sk-bg-3: #132E47;
        --sk-win: rgba(23, 29, 55, 0.94); --sk-soft: rgba(34, 42, 74, 0.96);
        --sk-bar: linear-gradient(90deg, #0EA5E9, #EC4899);
        --sk-line: #38BDF8; --sk-ink: #F8FAFC; --sk-muted: #9CB0CE;
        --sk-acc: #22D3EE; --sk-acc2: #F472B6; --sk-shadow: rgba(0, 0, 0, 0.4);
      }

      /* Font bo tròn mượt toàn bộ app khi bật SEKAI (ngay cả khi đang bật Pixel 100%) */
      html.sekai-active body,
      html.sekai-active.px-mode body,
      html.sekai-active.px-mode .app-shell,
      html.sekai-active.px-mode .app-shell *,
      html.sekai-active.px-mode #sekaiHubModal,
      html.sekai-active.px-mode #sekaiHubModal *,
      html.sekai-active.px-mode #inkdayUtilityTray,
      html.sekai-active.px-mode #inkdayUtilityTray * {
        font-family: "Quicksand", "Nunito", ui-rounded, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
        letter-spacing: 0.1px !important;
      }
      html.sekai-active body,
      html.sekai-active.px-mode body {
        background: linear-gradient(150deg, var(--sk-bg-1), var(--sk-bg-2) 52%, var(--sk-bg-3)) fixed !important;
        background-image: linear-gradient(150deg, var(--sk-bg-1), var(--sk-bg-2) 52%, var(--sk-bg-3)) !important;
      }
      html.sekai-active .app-shell { position: relative; z-index: 2; }

      /* Card Pastel mượt — KHÔNG dùng backdrop-filter trên 10 card để 0% lag GPU! */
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
        box-shadow: 0 5px 16px var(--sk-shadow) !important;
      }

      html.sekai-active .sketch-btn,
      html.sekai-active.px-mode .sketch-btn {
        border: 1.8px solid var(--sk-line) !important;
        border-radius: 14px !important;
        box-shadow: 0 2px 7px var(--sk-shadow) !important;
        transition: transform 0.14s ease !important;
      }
      html.sekai-active .sketch-btn:active,
      html.sekai-active .sk-pill:active,
      html.sekai-active .tidy-adopted-btn:active {
        transform: scale(0.95) !important;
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
        position: relative;
      }
      html.sekai-active .cal-cell.selected,
      html.sekai-active .cal-cell.today {
        border-color: var(--sk-acc) !important;
        box-shadow: 0 0 0 2px rgba(255, 109, 176, 0.3) !important;
      }

      /* === 4. LINH VẬT CHÍNH COLORFUL STAGE TRONG .mascot-card === */
      html.sekai-active .mascot-card > :not(#skMainMascot):not(#skMascotHud) {
        display: none !important;
      }
      #skMainMascot {
        display: none;
        align-items: center;
        gap: 10px;
      }
      html.sekai-active #skMainMascot { display: flex; }

      .sk-hero-fig {
        width: 112px; height: 112px;
        flex-shrink: 0;
        cursor: pointer;
        animation: skBob 3.2s ease-in-out infinite;
        filter: drop-shadow(0 4px 8px rgba(80, 60, 120, 0.24));
      }
      .sk-hero-fig.hop { animation: skHop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
      .sk-hero-fig img { width: 100%; height: 100%; object-fit: contain; display: block; }
      @keyframes skBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
      @keyframes skHop { 0% { transform: translateY(0) scale(1); } 45% { transform: translateY(-12px) scale(1.07); } 100% { transform: translateY(0) scale(1); } }

      .sk-hero-info { flex: 1 1 auto; min-width: 0; }
      .sk-unit-tag {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 9.5px; font-weight: 900;
        color: #FFFFFF;
        margin-bottom: 3px;
      }
      .sk-name-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
      .sk-char-name { font-size: 15px; font-weight: 900; color: var(--sk-ink); }
      .sk-kizuna-tag {
        font-size: 10px; font-weight: 800;
        padding: 2px 7px; border-radius: 999px;
        background: linear-gradient(90deg, #FFE4F1, #E0F5FF);
        color: #35274D; border: 1.4px solid #7A6799;
        white-space: nowrap;
      }
      .sk-area-box {
        margin-top: 5px;
        padding: 6px 9px;
        border-radius: 12px;
        border: 1.5px solid rgba(122, 103, 153, 0.38);
        background: rgba(255, 255, 255, 0.72);
        color: #35274D;
        font-size: 11.5px; font-weight: 700; line-height: 1.35;
        cursor: pointer;
      }
      html.sekai-active[data-sekai-world="empty"] .sk-area-box,
      html.sekai-active[data-sekai-world="street"] .sk-area-box {
        background: rgba(255, 255, 255, 0.10);
        color: #F1F5F9;
      }
      .sk-hero-btns { display: flex; gap: 5px; flex-wrap: wrap; margin-top: 6px; }

      /* HUD Title + Live Score */
      #skMascotHud {
        display: none;
        margin-top: 9px;
        padding-top: 8px;
        border-top: 1.5px dashed rgba(122, 103, 153, 0.35);
      }
      html.sekai-active #skMascotHud { display: block; }
      .sk-titles-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin-bottom: 7px; }
      .sk-title-pill {
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
        padding: 4px 8px; border-radius: 999px;
        border: 1.5px solid var(--sk-line);
        background: linear-gradient(90deg, #FFFDF7, #FFE9F5);
        color: #35274D; font-size: 10.5px; font-weight: 800; overflow: hidden;
      }
      .sk-title-pill.r4 { background: linear-gradient(90deg, #FEF08A, #FBCFE8, #BAE6FD); }
      .sk-title-pill span.txt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .sk-gauge-row { display: flex; align-items: center; gap: 7px; }
      .sk-rank-chip {
        min-width: 26px; height: 22px; padding: 0 6px; border-radius: 8px;
        background: linear-gradient(135deg, #FF75B5, #56CCF2);
        color: #FFFFFF; font-size: 11.5px; font-weight: 900;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .sk-rank-chip.rank-s { background: linear-gradient(135deg, #FACC15, #FF5DA2, #38BDF8); }
      .sk-gauge-bar { flex: 1 1 auto; height: 9px; border-radius: 999px; background: rgba(122, 103, 153, 0.2); overflow: hidden; border: 1.3px solid var(--sk-line); }
      .sk-gauge-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #56CCF2, #FF75B5, #FACC15); transition: width 0.3s ease; }
      .sk-gauge-txt { font-size: 10.5px; font-weight: 800; color: var(--sk-ink); white-space: nowrap; }

      /* === 5. 2 BÉ CHIBI NGỒI GÓC LỊCH + CỬA SỔ RETRO "_ □ ×" === */
      html.sekai-active .calendar-card,
      html.sekai-active.px-mode .calendar-card {
        position: relative !important;
        overflow: visible !important;
        margin-top: 52px !important;
        padding-top: 44px !important;
      }
      #skCalBar {
        display: none;
        position: absolute; top: 0; left: 0; right: 0; height: 32px;
        padding: 0 9px 0 132px;
        border-radius: 18px 18px 0 0;
        background: var(--sk-bar);
        border-bottom: 1.8px solid var(--sk-line);
        align-items: center; justify-content: space-between;
        z-index: 4;
      }
      html.sekai-active #skCalBar { display: flex; }
      .sk-cal-tag { font-size: 10px; font-weight: 800; color: var(--sk-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .sk-win-ctrls { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; }
      .sk-win-btn {
        width: 22px; height: 22px; border-radius: 6px;
        border: 1.5px solid var(--sk-line);
        background: rgba(255, 255, 255, 0.92); color: #35274D;
        font-size: 11px; font-weight: 900; line-height: 1;
        cursor: pointer; padding: 0;
        display: inline-flex; align-items: center; justify-content: center;
      }

      #skCalChibis {
        display: none;
        position: absolute; top: -56px; left: 8px; z-index: 6;
        align-items: flex-end;
        pointer-events: none;
      }
      html.sekai-active #skCalChibis { display: flex; }
      .sk-cal-chibi {
        width: 82px; height: 82px;
        cursor: pointer; pointer-events: auto;
        filter: drop-shadow(0 4px 7px rgba(80, 60, 120, 0.25));
        animation: skBob 3.4s ease-in-out infinite;
        user-select: none;
      }
      .sk-cal-chibi:nth-child(2) { width: 76px; height: 76px; margin-left: -14px; animation-delay: -1.6s; }
      .sk-cal-chibi.hop { animation: skHop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1); }
      .sk-cal-chibi img { width: 100%; height: 100%; object-fit: contain; display: block; filter: drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 0 2px #FFFFFF); }

      #skCalSpeech {
        display: none;
        position: absolute; top: -50px; left: 142px; right: 8px; z-index: 7;
        padding: 5px 10px; border-radius: 14px 14px 14px 4px;
        border: 1.8px solid var(--sk-line);
        background: rgba(255, 255, 255, 0.96); color: #35274D;
        font-size: 11px; font-weight: 700; line-height: 1.3;
        box-shadow: 0 4px 12px rgba(90, 68, 130, 0.18);
      }
      html.sekai-active #skCalSpeech.show { display: block; }

      @media (max-width: 420px) {
        .sk-cal-chibi { width: 64px; height: 68px; }
        .sk-cal-chibi:nth-child(2) { width: 58px; height: 62px; margin-left: -10px; }
        #skCalChibis { top: -48px; left: 4px; }
        #skCalBar { padding-left: 114px; }
        #skCalSpeech { left: 120px; font-size: 10.5px; }
      }

      /* === 6. KHAY TIỆN ÍCH & STAMP TRÊN LỊCH === */
      .sk-tray-only { display: none !important; }
      html.sekai-active #inkdayUtilityTray .sk-tray-only {
        display: inline-flex !important;
        background: linear-gradient(135deg, #E0F5FF, #FFE4F2) !important;
        color: #35274D !important;
        border: 1.8px solid #7A6799 !important;
        border-radius: 14px !important;
      }
      html.sekai-active #inkdayUtilityTray .sk-tray-only.sk-hot,
      html.sekai-active .sk-stage-morphed {
        background: linear-gradient(135deg, #FF75B5, #56CCF2) !important;
        color: #FFFFFF !important;
        border-color: #FFFFFF !important;
      }

      .sk-cal-stamp {
        display: none;
        position: absolute; top: 2px; right: 2px;
        width: 21px; height: 21px; z-index: 3;
        pointer-events: none;
      }
      html.sekai-active .sk-cal-stamp { display: block; }

      #skStampPaintBar {
        position: fixed; top: calc(54px + env(safe-area-inset-top)); left: 50%;
        transform: translateX(-50%); z-index: 10075;
        display: none; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: center;
        max-width: calc(100vw - 18px); padding: 6px 12px; border-radius: 999px;
        border: 2px solid #7A6799; background: rgba(255, 255, 255, 0.98); color: #35274D;
        box-shadow: 0 6px 18px rgba(53, 39, 77, 0.24); font-size: 11.5px; font-weight: 800;
      }
      #skStampPaintBar.open { display: inline-flex; }

      .sk-judge-pop {
        position: fixed; z-index: 10090; pointer-events: none;
        font-weight: 900; font-size: 18px; letter-spacing: 0.7px;
        background: linear-gradient(90deg, #FF5DA2, #FACC15, #38BDF8);
        -webkit-background-clip: text; background-clip: text; color: transparent;
        filter: drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 2px 4px rgba(53, 39, 77, 0.35));
        animation: skJudgeFly 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        white-space: nowrap;
      }
      @keyframes skJudgeFly {
        0% { opacity: 0; transform: translate(-50%, 6px) scale(0.75); }
        22% { opacity: 1; transform: translate(-50%, -14px) scale(1.15); }
        100% { opacity: 0; transform: translate(-50%, -54px) scale(0.98); }
      }

      /* === 7. MODAL HỢP NHẤT COLORFUL STAGE HUB (6 TAB — 1 CỬA SỔ DUY NHẤT) === */
      #sekaiHubModal, #sekaiHubModal * { box-sizing: border-box; }
      #sekaiHubModal {
        position: fixed; inset: 0; z-index: 10070;
        background: rgba(20, 16, 40, 0.56);
        display: none; align-items: center; justify-content: center; padding: 10px;
      }
      #sekaiHubModal.open { display: flex; }
      .sk-hub-win {
        width: 100%; max-width: min(580px, calc(100vw - 18px));
        max-height: 88vh; max-height: 88dvh;
        display: flex; flex-direction: column;
        border-radius: 22px; border: 2.4px solid #7A6799;
        background: #FFFFFF; color: #35274D; overflow: hidden;
        box-shadow: 0 14px 36px rgba(32, 22, 60, 0.36);
      }
      .sk-hub-bar {
        display: flex; align-items: center; justify-content: space-between;
        padding: 10px 13px; background: linear-gradient(90deg, #B7E6FF, #FFCEE7);
        border-bottom: 2px solid #7A6799; font-size: 14.5px; font-weight: 900; flex-shrink: 0;
      }
      .sk-hub-tabs {
        display: flex; gap: 5px; padding: 7px 10px;
        overflow-x: auto; -webkit-overflow-scrolling: touch;
        background: #FFF6FB; border-bottom: 1.6px solid rgba(122, 103, 153, 0.3); flex-shrink: 0;
      }
      .sk-hub-body { padding: 12px; overflow-y: auto; -webkit-overflow-scrolling: touch; flex: 1 1 auto; }
      .sk-card { padding: 10px; border-radius: 16px; border: 1.6px solid #D8C9EE; background: #FFF9FC; margin-bottom: 10px; }
      .sk-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
      .sk-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; }
      .sk-grid-5 { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
      .sk-tile {
        padding: 7px 5px; border-radius: 12px; border: 1.8px solid #C4B5DC;
        background: #FFFFFF; text-align: center; font-size: 11px; font-weight: 800; color: #35274D;
      }
      .sk-tile.eq { border-color: #FF5DA2; background: linear-gradient(135deg, #FFF0F7, #E6F7FF); }
      .sk-ic-cell { position: relative; aspect-ratio: 1 / 1; border-radius: 10px; border: 1.8px solid #7A6799; overflow: hidden; background: #FFFFFF; }
      .sk-ic-cell.holo { border-color: #FF5DA2; box-shadow: 0 0 8px rgba(255, 93, 162, 0.45); }
      .sk-ic-cell img, .sk-ic-cell svg { width: 100%; height: 100%; display: block; object-fit: cover; }
      .sk-ic-tag { position: absolute; left: 0; right: 0; bottom: 0; background: rgba(255,255,255,0.9); color: #35274D; font-size: 6.8px; font-weight: 800; text-align: center; padding: 1px 0; }
      .sk-track { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 13px; border: 1.6px solid #C4B5DC; background: #FFFFFF; margin-bottom: 7px; }
      .sk-track.done { opacity: 0.62; background: #F5F3FF; }
      .sk-diff { font-size: 9px; font-weight: 900; padding: 2px 6px; border-radius: 6px; color: #FFFFFF; margin-right: 5px; }
      .sk-orb { width: 112px; height: 112px; margin: 6px auto 10px; display: flex; align-items: center; justify-content: center; cursor: pointer; }
      .sk-orb.gold { filter: drop-shadow(0 0 14px #FACC15); animation: skShake 0.4s ease-in-out infinite; }
      .sk-orb.rainbow { filter: drop-shadow(0 0 20px #FF5DA2) drop-shadow(0 0 14px #38BDF8); animation: skBurst 0.5s cubic-bezier(0.34, 1.56, 0.64, 1); }
      @keyframes skShake { 0%, 100% { transform: rotate(-4deg) scale(0.96); } 50% { transform: rotate(4deg) scale(1.04); } }
      @keyframes skBurst { 0% { transform: scale(0.76) rotate(-20deg); } 60% { transform: scale(1.28) rotate(370deg); } 100% { transform: scale(1) rotate(360deg); } }
      .sk-live-box { height: 185px; border-radius: 16px; border: 2px solid #7A6799; background: radial-gradient(circle at 50% 15%, rgba(86,204,242,0.35), #151A30 78%); overflow: hidden; touch-action: none; margin-bottom: 8px; }
      #skFileUpload { display: none; }
    `;
    document.head.appendChild(st);
  }

  /* ==========================================================================
     7. CANVAS NỀN 30FPS TIẾT KIỆM GPU + CANVAS CHUỘT TỰ NGỦ KHI RẢNH
     ========================================================================== */
  var bgCv = null, bgCtx = null, bgW = 360, bgH = 640, bgParts = [], bgRaf = null, lastBgTs = 0;
  var fxCv = null, fxCtx = null, trail = [], rings = [], sparks = [], fxRaf = null, lastMove = 0;

  function drawStar4(g, x, y, r, col, a) {
    g.save(); g.globalAlpha = a; g.translate(x, y); g.fillStyle = col;
    g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(0, 0, r, 0);
    g.quadraticCurveTo(0, 0, 0, r); g.quadraticCurveTo(0, 0, -r, 0);
    g.quadraticCurveTo(0, 0, 0, -r); g.fill(); g.restore();
  }

  function drawTri(g, x, y, r, rot, col, a) {
    g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot);
    g.fillStyle = col; g.strokeStyle = 'rgba(255,255,255,0.72)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.9, r * 0.7); g.lineTo(-r * 0.9, r * 0.7); g.closePath();
    g.fill(); g.stroke(); g.restore();
  }

  function drawSeasonalParticle(g, seasonId, x, y, r, rot, a) {
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate(rot);
    if (seasonId === 'spring') {
      // Cánh hoa Sakura pastel
      g.fillStyle = '#FFB8DC';
      g.beginPath();
      g.moveTo(0, -r * 0.85);
      g.bezierCurveTo(r * 0.8, -r * 0.4, r * 0.65, r * 0.7, 0, r * 0.85);
      g.bezierCurveTo(-r * 0.65, r * 0.7, -r * 0.8, -r * 0.4, 0, -r * 0.85);
      g.fill();
    } else if (seasonId === 'summer') {
      // Đom đóm mùa Hạ phát sáng dịu
      g.fillStyle = '#FEF08A';
      g.beginPath(); g.arc(0, 0, r * 0.55, 0, Math.PI * 2); g.fill();
      g.globalAlpha = a * 0.35;
      g.fillStyle = '#5EEAD4';
      g.beginPath(); g.arc(0, 0, r * 1.1, 0, Math.PI * 2); g.fill();
    } else if (seasonId === 'autumn') {
      // Lá phong cam vàng
      g.fillStyle = r > 10 ? '#FB923C' : '#FACC15';
      g.beginPath();
      g.moveTo(0, -r);
      g.lineTo(r * 0.45, -r * 0.25); g.lineTo(r * 0.95, 0);
      g.lineTo(r * 0.35, r * 0.45); g.lineTo(0, r * 0.9);
      g.lineTo(-r * 0.35, r * 0.45); g.lineTo(-r * 0.95, 0);
      g.lineTo(-r * 0.45, -r * 0.25);
      g.closePath(); g.fill();
    } else {
      // Bông tuyết 6 cánh + đèn ấm #FCD34D mùa Đông
      if (r > 10.5) {
        g.fillStyle = '#FCD34D';
        g.beginPath(); g.arc(0, 0, r * 0.42, 0, Math.PI * 2); g.fill();
      } else {
        g.strokeStyle = '#E0F2FE';
        g.lineWidth = 1.4;
        for (var k = 0; k < 3; k++) {
          g.rotate(Math.PI / 3);
          g.beginPath(); g.moveTo(-r * 0.8, 0); g.lineTo(r * 0.8, 0); g.stroke();
        }
      }
    }
    g.restore();
  }

  function resizeCanvases() {
    bgW = window.innerWidth || 360;
    bgH = window.innerHeight || 640;
    var dpr = Math.min(1.5, window.devicePixelRatio || 1);
    if (bgCv && bgCtx) {
      bgCv.width = Math.round(bgW * dpr); bgCv.height = Math.round(bgH * dpr);
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (fxCv && fxCtx) {
      fxCv.width = Math.round(bgW * dpr); fxCv.height = Math.round(bgH * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function ensureCanvases() {
    if (!bgCv) {
      bgCv = document.getElementById('sekaiBgCanvas');
      if (!bgCv) { bgCv = document.createElement('canvas'); bgCv.id = 'sekaiBgCanvas'; document.body.prepend(bgCv); }
      bgCtx = bgCv.getContext('2d');
    }
    if (!fxCv) {
      fxCv = document.getElementById('sekaiFxCanvas');
      if (!fxCv) { fxCv = document.createElement('canvas'); fxCv.id = 'sekaiFxCanvas'; document.body.appendChild(fxCv); }
      fxCtx = fxCv.getContext('2d');
    }
    resizeCanvases();
    if (!bgParts.length) {
      for (var i = 0; i < 14; i++) {
        bgParts.push({
          x: Math.random() * bgW, y: Math.random() * bgH,
          vy: -7 - Math.random() * 10, vx: (Math.random() - 0.5) * 6,
          size: 6 + Math.random() * 9, phase: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.6,
          isTri: i % 3 === 0
        });
      }
    }
  }

  function loopBg(ts) {
    if (!cfg.enabled) { bgRaf = null; return; }
    // Tạm ngủ khi ẩn tab hoặc đang mở modal nặng -> 0 lag!
    var modalOpen = document.getElementById('sekaiHubModal') && document.getElementById('sekaiHubModal').classList.contains('open');
    if (document.hidden || modalOpen) {
      lastBgTs = 0;
      bgRaf = window.requestAnimationFrame(loopBg);
      return;
    }
    // Giới hạn ~26fps để chạy song song cực êm với #sdSeasonsCanvas (0 lag!)
    if (lastBgTs && (ts - lastBgTs) < 38) {
      bgRaf = window.requestAnimationFrame(loopBg);
      return;
    }
    var dt = lastBgTs ? Math.min(0.08, (ts - lastBgTs) / 1000) : 0.038;
    lastBgTs = ts;

    bgCtx.clearRect(0, 0, bgW, bgH);
    var isDark = cfg.world === 'empty' || cfg.world === 'street';
    var seasonId = detectActiveSeason();
    var fallingSeason = (seasonId === 'spring' || seasonId === 'autumn' || seasonId === 'winter');
    for (var i = 0; i < bgParts.length; i++) {
      var p = bgParts[i];
      var isSeasonKind = cfg.syncSeasonParticles && (i % 2 === 0);
      var dy = (isSeasonKind && fallingSeason) ? Math.abs(p.vy) : p.vy;
      p.x += p.vx * dt; p.y += dy * dt; p.phase += dt * 2.0; p.rot += p.vrot * dt;
      if (p.y < -20) { p.y = bgH + 18; p.x = Math.random() * bgW; }
      if (p.y > bgH + 22) { p.y = -18; p.x = Math.random() * bgW; }
      if (p.x < -20) p.x = bgW + 18;
      if (p.x > bgW + 20) p.x = -18;
      var a = 0.28 + 0.46 * Math.abs(Math.sin(p.phase));
      if (isSeasonKind) {
        drawSeasonalParticle(bgCtx, seasonId, p.x, p.y, p.size, p.rot, a);
      } else if (p.isTri || cfg.world === 'empty') {
        drawTri(bgCtx, p.x, p.y, p.size * 1.1, p.rot, isDark ? 'rgba(56,189,248,0.34)' : 'rgba(255,255,255,0.65)', a);
      } else {
        drawStar4(bgCtx, p.x, p.y, p.size, isDark ? '#7DD3FC' : (i % 2 === 0 ? '#FFFFFF' : '#FFF08A'), a);
      }
    }
    bgRaf = window.requestAnimationFrame(loopBg);
  }

  function loopFx() {
    if (!cfg.enabled || !fxCtx) { fxRaf = null; return; }
    fxCtx.clearRect(0, 0, bgW, bgH);

    for (var i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= 0.08;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    for (var j = 1; j < trail.length; j++) {
      var a0 = trail[j - 1], a1 = trail[j];
      fxCtx.strokeStyle = j % 2 === 0 ? 'rgba(86,204,242,' + (a1.life * 0.5) + ')' : 'rgba(255,117,181,' + (a1.life * 0.5) + ')';
      fxCtx.lineWidth = Math.max(1, a1.life * 5.2);
      fxCtx.lineCap = 'round';
      fxCtx.beginPath(); fxCtx.moveTo(a0.x, a0.y); fxCtx.lineTo(a1.x, a1.y); fxCtx.stroke();
    }

    for (var r = rings.length - 1; r >= 0; r--) {
      var rg = rings[r];
      rg.rad += 4; rg.life -= 0.065;
      if (rg.life <= 0) { rings.splice(r, 1); continue; }
      fxCtx.save(); fxCtx.globalAlpha = rg.life; fxCtx.strokeStyle = rg.col; fxCtx.lineWidth = 2.4 * rg.life;
      fxCtx.beginPath(); fxCtx.arc(rg.x, rg.y, rg.rad, 0, Math.PI * 2); fxCtx.stroke(); fxCtx.restore();
    }

    for (var s = sparks.length - 1; s >= 0; s--) {
      var sp = sparks[s];
      sp.x += sp.vx; sp.y += sp.vy; sp.vy += sp.g || 0; sp.life -= 0.05;
      if (sp.life <= 0) { sparks.splice(s, 1); continue; }
      drawStar4(fxCtx, sp.x, sp.y, sp.r * sp.life, sp.col, sp.life);
    }

    if (trail.length || rings.length || sparks.length) {
      fxRaf = window.requestAnimationFrame(loopFx);
    } else {
      fxRaf = null; // Tự ngủ 0% CPU khi hết hiệu ứng!
    }
  }

  function kickFx() {
    if (!cfg.enabled) return;
    ensureCanvases();
    if (!fxRaf) fxRaf = window.requestAnimationFrame(loopFx);
  }

  function spawnJudgeBurst(x, y, text) {
    var cols = ['#FF75B5', '#56CCF2', '#FACC15', '#5EEAD4'];
    for (var i = 0; i < 12; i++) {
      var ang = (Math.PI * 2 * i) / 12;
      sparks.push({ x: x, y: y, vx: Math.cos(ang) * 4.5, vy: Math.sin(ang) * 4.5 - 1.5, g: 0.14, r: 6, col: cols[i % cols.length], life: 1 });
    }
    kickFx();
    if (text) {
      var pop = document.createElement('div');
      pop.className = 'sk-judge-pop';
      pop.textContent = text;
      pop.style.left = Math.max(75, Math.min(bgW - 75, x)) + 'px';
      pop.style.top = Math.max(70, Math.min(bgH - 80, y)) + 'px';
      document.body.appendChild(pop);
      setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 1050);
    }
  }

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
    playSfx('untitled');
  }

  window.addEventListener('pointermove', function (e) {
    if (!cfg.enabled || e.pointerType === 'touch') return;
    var now = Date.now();
    if (now - lastMove < 22) return;
    lastMove = now;
    trail.push({ x: e.clientX, y: e.clientY, life: 1 });
    if (trail.length > 12) trail.shift();
    if (Math.random() < 0.25) {
      sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 1.2, vy: -0.8, r: 4.5, col: Math.random() < 0.5 ? '#56CCF2' : '#FF75B5', life: 1 });
    }
    kickFx();
  }, { passive: true });

  window.addEventListener('pointerdown', function (e) {
    if (!cfg.enabled) return;
    rings.push({ x: e.clientX, y: e.clientY, rad: 4, life: 1, col: '#56CCF2' });
    rings.push({ x: e.clientX, y: e.clientY, rad: 1, life: 0.85, col: '#FF75B5' });
    kickFx();
  }, { passive: true });

  /* ==========================================================================
     8. THANH CHUYỂN 2 THẾ GIỚI (CHỈ VẼ 1 LẦN — KHÔNG BAO GIỜ PHÁ NÚT KHI BẤM!)
     ========================================================================== */
  function ensureDualSwitcher() {
    var strip = document.querySelector('.control-strip');
    if (!strip) return;

    withDomGuard(function () {
      var dot = strip.querySelector('.theme-dot');
      if (dot) {
        if (dot.parentElement && dot.parentElement !== strip) dot.parentElement.classList.add('sk-orig-theme-row');
        else strip.querySelectorAll('.theme-dot').forEach(function (d) { d.classList.add('sk-orig-theme-dot'); });
      }

      if (!document.getElementById('sekaiDualBar')) {
        var bar = document.createElement('div');
        bar.id = 'sekaiDualBar';
        bar.innerHTML =
          '<div class="sk-seg-group">' +
            '<button type="button" class="sk-seg-btn" id="skBtnWorld1">📓 InkDay</button>' +
            '<button type="button" class="sk-seg-btn" id="skBtnWorld2">✦ SEKAI</button>' +
          '</div>' +
          '<button type="button" class="sk-collapse-btn" id="skBtnCollapse">Gọn ▴</button>';
        strip.prepend(bar);

        bar.querySelector('#skBtnWorld1').addEventListener('click', function () {
          if (!cfg.enabled) cfg.panelCollapsed = false;
          else cfg.enabled = false;
          saveCfg();
          playSfx('tap');
          applyState(false);
          safeToast('📓 Đã chuyển về InkDay Gốc!');
        });

        bar.querySelector('#skBtnWorld2').addEventListener('click', function () {
          var wasOff = !cfg.enabled;
          cfg.enabled = true;
          cfg.panelCollapsed = false;
          saveCfg();
          applyState(wasOff);
          safeToast('✦ Đã kích hoạt Giao diện Colorful SEKAI!');
        });

        bar.querySelector('#skBtnCollapse').addEventListener('click', function () {
          cfg.panelCollapsed = !cfg.panelCollapsed;
          saveCfg();
          playSfx('tap');
          updateSwitcherVisuals();
        });
      }

      if (!document.getElementById('sekaiWorldsStrip')) {
        var ws = document.createElement('div');
        ws.id = 'sekaiWorldsStrip';
        ws.innerHTML =
          WORLDS.map(function (w) {
            return '<button type="button" class="sk-pill" data-sk-world="' + w.id + '">' + w.icon + ' ' + w.name + '</button>';
          }).join('') +
          '<button type="button" class="sk-pill" id="skSyncSeasonBtn" title="Bật để tự đổi Thế giới SEKAI theo Mùa Xuân/Hạ/Thu/Đông">🔄 Theo Mùa</button>';
        document.getElementById('sekaiDualBar').after(ws);

        // Gắn listener 1 LẦN DUY NHẤT (không bao giờ innerHTML lại!)
        ws.addEventListener('click', function (e) {
          var syncBtn = e.target && e.target.closest ? e.target.closest('#skSyncSeasonBtn') : null;
          if (syncBtn) {
            cfg.syncWorldWithSeason = !cfg.syncWorldWithSeason;
            if (cfg.syncWorldWithSeason) {
              var sm = getSeasonMeta();
              cfg.world = sm.worldPair;
              if (cfg.autoDuoByWorld) cfg.calDuo = getWorld(cfg.world).duo.slice();
              safeToast('🔄 Đã bật đồng bộ Thế giới SEKAI theo Mùa (' + sm.icon + ' ' + sm.name + ' → ' + getWorld(cfg.world).name + ')!');
            } else {
              safeToast('✨ Đã tắt khóa theo Mùa — bạn tự chọn mọi Thế giới SEKAI thoải mái (vẫn giữ hiệu ứng 4 Mùa)!');
            }
            saveCfg();
            applyState(cfg.syncWorldWithSeason);
            return;
          }
          var b = e.target && e.target.closest ? e.target.closest('[data-sk-world]') : null;
          if (!b) return;
          var wid = b.getAttribute('data-sk-world');
          if (!wid) return;
          cfg.world = wid;
          cfg.syncWorldWithSeason = false;
          if (cfg.autoDuoByWorld) {
            cfg.calDuo = getWorld(wid).duo.slice();
          }
          saveCfg();
          applyState(true);
        });
      }
    });

    updateSwitcherVisuals();
  }

  function updateSwitcherVisuals() {
    var strip = document.querySelector('.control-strip');
    if (strip) strip.classList.toggle('sk-collapsed', Boolean(cfg.panelCollapsed));
    var b1 = document.getElementById('skBtnWorld1');
    var b2 = document.getElementById('skBtnWorld2');
    var bc = document.getElementById('skBtnCollapse');
    if (b1) b1.classList.toggle('active-ink', !cfg.enabled);
    if (b2) b2.classList.toggle('active-sekai', cfg.enabled);
    if (bc) bc.textContent = cfg.panelCollapsed ? 'Theme ▾' : 'Gọn ▴';
    var ws = document.getElementById('sekaiWorldsStrip');
    if (ws) {
      ws.querySelectorAll('[data-sk-world]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-sk-world') === cfg.world);
      });
      var sb = document.getElementById('skSyncSeasonBtn');
      if (sb) {
        var sm = getSeasonMeta();
        sb.classList.toggle('active', Boolean(cfg.syncWorldWithSeason));
        sb.textContent = cfg.syncWorldWithSeason ? ('🔄 Theo ' + sm.icon + ' ' + sm.name) : ('🔄 Theo Mùa');
      }
    }
  }

  /* ==========================================================================
     9. LINH VẬT CHÍNH (.mascot-card) + HUD TITLE / LIVE SCORE
     ========================================================================== */
  var heroExpr = 'default';
  var areaStep = 0;

  function buildDialoguePair() {
    var ch = getChar(cfg.activeChar);
    var partner = CHARACTERS[(CHARACTERS.indexOf(ch) + 1) % CHARACTERS.length];
    var stats = getTodayStats();
    var hr = new Date().getHours();

    if (hr >= 0 && hr < 3) {
      return [
        '<b>Empty Miku (25:00):</b> Khuya rồi... chủ sổ vẫn còn thức sao?',
        '<b>' + escHtml(ch.name) + ':</b> Nghỉ tay uống ngụm nước ấm rồi đi ngủ sớm nha 💠'
      ];
    }
    if (cfg.superFeverCharges > 0) {
      return [
        '<b>' + escHtml(ch.name) + ':</b> ★ SUPER FEVER ĐANG BẬT! Tick việc tiếp theo +15 xu nóng!',
        '<b>' + escHtml(partner.name) + ':</b> Cơ hội sắm đồ Tủ SEKAI tới rồi, chiến luôn ♪'
      ];
    }
    if (stats.total > 0 && stats.done === stats.total) {
      return [
        '<b>' + escHtml(ch.name) + ':</b> ALL PERFECT!! Đã chốt sạch ' + stats.done + '/' + stats.total + ' việc hôm nay!',
        '<b>' + escHtml(partner.name) + ':</b> Wonderhoy! Đóng 1 Stamp lên Lịch để khoe thành tích nào ✨'
      ];
    }
    var sm = getSeasonMeta();
    var pairs = [
      [
        '<b>' + escHtml(ch.name) + ' (' + sm.icon + ' ' + sm.name + '):</b> ' + escHtml(sm.line),
        '<b>' + escHtml(partner.name) + ':</b> Còn ' + (stats.total - stats.done) + ' việc hôm nay — vào <b>👗 Tủ SEKAI</b> bấm <i>Mặc theo Mùa</i> nha ♪'
      ],
      [
        '<b>' + escHtml(ch.name) + ':</b> Còn ' + (stats.total - stats.done) + ' bài nữa là Full Combo hôm nay nè!',
        '<b>' + escHtml(partner.name) + ':</b> Bấm <b>👯 Đổi 2 bé Lịch</b> để thay cặp chibi ngồi góc lịch bất cứ lúc nào ♪'
      ],
      [
        '<b>' + escHtml(partner.name) + ':</b> Vào <b>👗 Tủ Đồ SEKAI</b> phối đồ + cầm ly Uji Matcha đi chủ sổ ơi!',
        '<b>' + escHtml(ch.name) + ':</b> Càng tương tác nhiều thì tim Kizuna tăng càng nhanh đó ✨'
      ]
    ];
    return pairs[areaStep % pairs.length];
  }

  function renderMainMascot() {
    var card = document.querySelector('.mascot-card');
    if (!card) return;

    withDomGuard(function () {
      var box = document.getElementById('skMainMascot');
      if (!box) {
        box = document.createElement('div');
        box.id = 'skMainMascot';
        card.prepend(box);
      }

      var ch = getChar(cfg.activeChar);
      var lines = buildDialoguePair();
      var figHtml = cfg.customMascotPng
        ? '<img src="' + cfg.customMascotPng + '" alt="' + escHtml(ch.name) + '" />'
        : buildChibiSvg(ch.id, { outfit: cfg.outfit, head: cfg.head, prop: cfg.prop, aura: cfg.aura, expr: heroExpr, uid: 'hero' });

      box.innerHTML =
        '<div class="sk-hero-fig" id="skHeroFig" title="Chạm tương tác">' + figHtml + '</div>' +
        '<div class="sk-hero-info">' +
          '<span class="sk-unit-tag" style="background:' + ch.unitCol + ';">' + escHtml(ch.unit) + '</span>' +
          '<div class="sk-name-row">' +
            '<span class="sk-char-name">' + escHtml(ch.name) + '</span>' +
            '<span class="sk-kizuna-tag">💗 Kizuna Lv.' + getKizunaLevel() + '</span>' +
          '</div>' +
          '<div class="sk-area-box" id="skAreaBox">' +
            '<div>' + lines[0] + '</div>' +
            '<div style="margin-top:2px;opacity:0.9;">' + lines[1] + '</div>' +
          '</div>' +
          '<div class="sk-hero-btns">' +
            '<button type="button" class="sk-pill active" id="skBtnOpenWb">👗 Tủ SEKAI</button>' +
            '<button type="button" class="sk-pill" id="skBtnOpenDuo">👯 Đổi 2 bé Lịch</button>' +
            '<button type="button" class="sk-pill" id="skBtnOpenStamp">🏷️ Stamp</button>' +
            (cfg.superFeverCharges > 0
              ? '<span class="sk-pill" style="background:#FEF08A;border-color:#F59E0B;">⚡ x2 FEVER</span>'
              : '<button type="button" class="sk-pill" id="skBtnFever">⚡ Fever</button>') +
          '</div>' +
        '</div>';

      box.querySelector('#skHeroFig').addEventListener('click', function () {
        var es = ['default', 'wink', 'happy'];
        heroExpr = es[(es.indexOf(heroExpr) + 1) % es.length];
        areaStep += 1;
        cfg.kizunaXp += 1;
        saveCfg();
        playSfx('tap');
        renderMainMascot();
        var f = document.getElementById('skHeroFig');
        if (f) { f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop'); }
      });
      box.querySelector('#skAreaBox').addEventListener('click', function () {
        areaStep += 1; playSfx('tap'); renderMainMascot();
      });
      box.querySelector('#skBtnOpenWb').addEventListener('click', function () { playSfx('tap'); openHub('wardrobe'); });
      box.querySelector('#skBtnOpenDuo').addEventListener('click', function () { playSfx('tap'); openHub('duo'); });
      box.querySelector('#skBtnOpenStamp').addEventListener('click', function () { playSfx('tap'); openHub('stamps'); });
      var fv = box.querySelector('#skBtnFever');
      if (fv) {
        fv.addEventListener('click', function () {
          cfg.superFeverCharges = 1; saveCfg(); playSfx('perfect');
          safeToast('⚡ SUPER FEVER! Tick việc tiếp theo trên lịch sẽ nhận thêm +15 xu!');
          renderMainMascot();
        });
      }
    });

    renderMascotHud();
  }

  function renderMascotHud() {
    var card = document.querySelector('.mascot-card');
    if (!card) return;
    withDomGuard(function () {
      var hud = document.getElementById('skMascotHud');
      if (!hud) {
        hud = document.createElement('div');
        hud.id = 'skMascotHud';
        card.appendChild(hud);
      }
      var stats = getTodayStats();
      var titlesHtml = [0, 1].map(function (idx) {
        var tid = cfg.equippedTitles[idx] || 't-debut';
        var tObj = TITLE_CATALOG.find(function (x) { return x.id === tid; }) || TITLE_CATALOG[0];
        return (
          '<div class="sk-title-pill ' + (tObj.r4 ? 'r4' : '') + '" data-sk-tidx="' + idx + '" title="Chạm để đổi Danh Hiệu">' +
            '<span class="txt">' + escHtml(tObj.text) + '</span>' +
            '<span style="color:#F59E0B;flex-shrink:0;">' + '★'.repeat(tObj.stars) + '</span>' +
          '</div>'
        );
      }).join('');

      var lbl = stats.total === 0 ? 'Setlist trống' : (stats.done === stats.total ? '★ FULL COMBO!' : (stats.done + '/' + stats.total + ' CLEAR'));
      hud.innerHTML =
        '<div class="sk-titles-row">' + titlesHtml + '</div>' +
        '<div class="sk-gauge-row">' +
          '<span class="sk-rank-chip ' + (stats.rank === 'S' ? 'rank-s' : '') + '">' + stats.rank + '</span>' +
          '<div class="sk-gauge-bar"><div class="sk-gauge-fill" style="width:' + Math.max(stats.pct, stats.total ? 8 : 0) + '%"></div></div>' +
          '<span class="sk-gauge-txt">' + lbl + '</span>' +
        '</div>';

      hud.querySelectorAll('[data-sk-tidx]').forEach(function (el) {
        el.addEventListener('click', function () {
          var bIdx = parseInt(el.getAttribute('data-sk-tidx'), 10);
          var pool = cfg.unlockedTitles;
          var cur = pool.indexOf(cfg.equippedTitles[bIdx]);
          cfg.equippedTitles[bIdx] = pool[(cur + 1) % pool.length];
          saveCfg(); playSfx('tap'); renderMascotHud();
        });
      });
    });
  }

  /* ==========================================================================
     10. 2 BÉ CHIBI NGỒI GÓC LỊCH (.calendar-card) — ĐỔI DỄ DÀNG, BẤM LÀ ĂN 100%
     ========================================================================== */
  var calExpr = ['wink', 'default'];
  var speechT = null;

  function showCalSpeech(htmlMsg) {
    var sp = document.getElementById('skCalSpeech');
    if (!sp) return;
    withDomGuard(function () {
      sp.innerHTML = htmlMsg;
      sp.classList.add('show');
    });
    clearTimeout(speechT);
    speechT = setTimeout(function () { sp.classList.remove('show'); }, 5000);
  }

  function renderCalChibis() {
    var box = document.getElementById('skCalChibis');
    if (!box) return;
    withDomGuard(function () {
      [0, 1].forEach(function (slot) {
        var el = box.querySelector('[data-cal-slot="' + slot + '"]');
        if (!el) return;
        if (cfg.customCalPng[slot]) {
          el.innerHTML = '<img src="' + cfg.customCalPng[slot] + '" alt="Chibi ' + (slot + 1) + '" />';
        } else {
          var cid = cfg.calDuo[slot] || (slot === 0 ? 'miku-stage' : 'miku-empty');
          el.innerHTML = buildChibiSvg(cid, { expr: calExpr[slot], tilt: slot === 0 ? -4 : 4, sitting: true, uid: 'cal' + slot });
        }
      });
    });
  }

  function hopCalChibis() {
    var box = document.getElementById('skCalChibis');
    if (!box) return;
    box.querySelectorAll('.sk-cal-chibi').forEach(function (el) {
      el.classList.remove('hop');
      void el.offsetWidth;
      el.classList.add('hop');
    });
  }

  function ensureCalendarDecor() {
    var cal = document.querySelector('.calendar-card');
    if (!cal) return;

    withDomGuard(function () {
      if (!document.getElementById('skCalBar')) {
        var bar = document.createElement('div');
        bar.id = 'skCalBar';
        bar.innerHTML =
          '<span class="sk-cal-tag" id="skCalTag">STAGE SEKAI</span>' +
          '<span class="sk-win-ctrls">' +
            '<button type="button" class="sk-win-btn" id="skCalDuoBtn" title="Đổi 2 bé Chibi ngồi góc Lịch">👯</button>' +
            '<button type="button" class="sk-win-btn" id="skCalMinBtn" title="Live Focus (_)">_</button>' +
            '<button type="button" class="sk-win-btn" id="skCalMaxBtn" title="Mở Sân Khấu (□)">□</button>' +
            '<button type="button" class="sk-win-btn" id="skCalCloseBtn" title="Đóng (×)">×</button>' +
          '</span>';
        cal.prepend(bar);

        bar.querySelector('#skCalDuoBtn').addEventListener('click', function () { playSfx('tap'); openHub('duo'); });
        bar.querySelector('#skCalMinBtn').addEventListener('click', function () { playSfx('tap'); openHub('live'); });
        bar.querySelector('#skCalMaxBtn').addEventListener('click', function () { playSfx('tap'); openHub('setlist'); });
        bar.querySelector('#skCalCloseBtn').addEventListener('click', function () {
          playSfx('tap'); hopCalChibis();
          showCalSpeech('Ê khoan!! Đang ngồi canh lịch đẹp mà đừng bấm × đuổi tụi mình chứ!');
        });
      }

      if (!document.getElementById('skCalChibis')) {
        var chibis = document.createElement('div');
        chibis.id = 'skCalChibis';
        chibis.innerHTML =
          '<div class="sk-cal-chibi" data-cal-slot="0" title="Chạm để trò chuyện hoặc đổi bé"></div>' +
          '<div class="sk-cal-chibi" data-cal-slot="1" title="Chạm để trò chuyện hoặc đổi bé"></div>';
        cal.prepend(chibis);

        var es = ['wink', 'happy', 'default'];
        chibis.addEventListener('click', function (e) {
          var el = e.target && e.target.closest ? e.target.closest('[data-cal-slot]') : null;
          if (!el) return;
          var slot = parseInt(el.getAttribute('data-cal-slot'), 10);
          calExpr[slot] = es[(es.indexOf(calExpr[slot]) + 1) % es.length];
          renderCalChibis();
          el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
          playSfx('tap');
          var cObj = getChar(cfg.calDuo[slot]);
          var stats = getTodayStats();
          var msg = stats.total === 0
            ? (escHtml(cObj.shortName) + ': Hôm nay trống lịch nè! ')
            : (stats.done === stats.total
              ? (escHtml(cObj.shortName) + ': ALL CLEAR rồi đỉnh quá ♪ ')
              : (escHtml(cObj.shortName) + ': Còn ' + (stats.total - stats.done) + ' việc nữa cố lên ♪ '));
          showCalSpeech(msg + '<button type="button" class="sk-pill active" data-open-duo="1" style="height:20px;padding:0 7px;font-size:10px;margin-left:4px;">✎ Đổi 2 bé</button>');
        });
      }

      if (!document.getElementById('skCalSpeech')) {
        var sp = document.createElement('div');
        sp.id = 'skCalSpeech';
        sp.addEventListener('click', function (e) {
          if (e.target && e.target.closest && e.target.closest('[data-open-duo]')) {
            sp.classList.remove('show');
            openHub('duo');
            return;
          }
          sp.classList.remove('show');
        });
        cal.prepend(sp);
      }

      var tag = document.getElementById('skCalTag');
      if (tag) {
        var smTag = getSeasonMeta();
        tag.textContent = getWorld(cfg.world).name.toUpperCase() + ' SEKAI × ' + smTag.icon + ' ' + smTag.en;
      }
    });

    renderCalChibis();
  }

  /* ==========================================================================
     11. TÍCH HỢP ICON SEKAI VÀO KHAY ✨ TIỆN ÍCH (#tidyItems) & ĐỒNG BỘ NÚT GỐC
     ========================================================================== */
  var origBattleBtn = null;
  var origShopBtn = null;
  var bypassBattle = false;
  var bypassShop = false;

  function syncTrayAndDock() {
    withDomGuard(function () {
      // 1. Gắn 4 nút SEKAI vào khay ✨ Tiện ích (#tidyItems) — chỉ tạo 1 lần!
      var tidyItems = document.getElementById('tidyItems');
      if (tidyItems) {
        var trayBtns = [
          { id: 'skTrayWb',    ord: 'tidy-order-1', text: '👗 Tủ SEKAI',   hot: true,  tab: 'wardrobe' },
          { id: 'skTrayDuo',   ord: 'tidy-order-2', text: '👯 2 Bé Lịch',  hot: false, tab: 'duo' },
          { id: 'skTrayStamp', ord: 'tidy-order-3', text: '🏷️ Stamp Lịch', hot: false, tab: 'stamps' },
          { id: 'skTrayGacha', ord: 'tidy-order-4', text: '💎 Gacha 4★',   hot: false, tab: 'gacha' },
          { id: 'skTrayIc10',  ord: 'tidy-order-5', text: '🌟 10 Icons',   hot: false, tab: 'icons' }
        ];
        trayBtns.forEach(function (spec) {
          var b = document.getElementById(spec.id);
          if (!b) {
            b = document.createElement('button');
            b.type = 'button';
            b.id = spec.id;
            b.className = 'tidy-adopted-btn sk-tray-only ' + spec.ord + (spec.hot ? ' sk-hot' : '');
            b.textContent = spec.text;
            b.addEventListener('click', function () { playSfx('tap'); openHub(spec.tab); });
          }
          if (b.parentNode !== tidyItems) tidyItems.appendChild(b);
        });
      }

      // 2. Đổi "Vào trận" -> "🎤 Stage", "Túi mù" -> "💎 Gacha Mù", "Boss" -> "⚡ Show Live"
      var rules = [
        { re: /vào\s*trận/i, lbl: '🎤 Stage',    stage: true  },
        { re: /túi\s*mù/i,   lbl: '💎 Gacha Mù', stage: false },
        { re: /boss/i,       lbl: '⚡ Show Live', stage: false }
      ];
      document.querySelectorAll('#tidyItems button, #id-upgrade-dock button').forEach(function (btn) {
        if (!btn || btn.id.indexOf('skTray') === 0 || btn.id === 'soulDockBtn') return;
        if (!btn.getAttribute('data-sk-rule')) {
          var t = (btn.textContent || '').trim();
          for (var r = 0; r < rules.length; r++) {
            if (rules[r].re.test(t)) {
              btn.setAttribute('data-sk-orig', btn.innerHTML);
              btn.setAttribute('data-sk-rule', String(r));
              break;
            }
          }
        }
        var rIdx = btn.getAttribute('data-sk-rule');
        if (rIdx === null) return;
        var rule = rules[parseInt(rIdx, 10)];
        if (rule.stage) origBattleBtn = btn;
        if (cfg.enabled) {
          if (btn.textContent.trim() !== rule.lbl) btn.textContent = rule.lbl;
          if (rule.stage) btn.classList.add('sk-stage-morphed');
        } else {
          var orig = btn.getAttribute('data-sk-orig');
          if (orig !== null && btn.innerHTML !== orig) btn.innerHTML = orig;
          btn.classList.remove('sk-stage-morphed');
        }
      });

      // 3. Đổi nút "Tủ đồ" dưới thanh đáy -> "👗 Tủ SEKAI"
      document.querySelectorAll('.bottom-dock button, #btnShop, #btnOpenShop').forEach(function (b) {
        if (!b || b.id === 'tidyDockBtn') return;
        if (!b.getAttribute('data-sk-shop')) {
          if (/tủ\s*(đồ|thỏ)/i.test(b.textContent || '')) {
            b.setAttribute('data-sk-shop', '1');
            b.setAttribute('data-sk-shop-orig', b.innerHTML);
          }
        }
        if (b.getAttribute('data-sk-shop') === '1') {
          origShopBtn = b;
          if (cfg.enabled) {
            if (b.textContent.trim() !== '👗 Tủ SEKAI') b.textContent = '👗 Tủ SEKAI';
          } else {
            var o = b.getAttribute('data-sk-shop-orig');
            if (o !== null && b.innerHTML !== o) b.innerHTML = o;
          }
        }
      });
    });
  }

  // Bắt sự kiện bấm nút "🎤 Stage" & "👗 Tủ SEKAI" (chỉ khi đang bật SEKAI)
  document.addEventListener('click', function (e) {
    if (!cfg.enabled) return;
    if (!bypassBattle) {
      var stBtn = e.target && e.target.closest ? e.target.closest('.sk-stage-morphed') : null;
      if (stBtn) {
        e.preventDefault(); e.stopImmediatePropagation();
        playSfx('tap'); openHub('setlist'); return;
      }
    }
    if (!bypassShop) {
      var shBtn = e.target && e.target.closest ? e.target.closest('[data-sk-shop="1"]') : null;
      if (shBtn) {
        e.preventDefault(); e.stopImmediatePropagation();
        playSfx('tap'); openHub('wardrobe'); return;
      }
    }
  }, true);

  /* ==========================================================================
     12. STAMP CHIBI ĐÓNG LÊN LỊCH THÁNG (.cal-cell)
     ========================================================================== */
  var activeStamp = 'wonderhoy';
  var stampMode = false;

  function applyCalendarStamps() {
    var cells = document.querySelectorAll('.cal-cell');
    if (!cells.length) return;
    var y = (typeof viewYear !== 'undefined') ? viewYear : new Date().getFullYear();
    var m = (typeof viewMonth !== 'undefined') ? viewMonth : new Date().getMonth();

    withDomGuard(function () {
      cells.forEach(function (cell) {
        var old = cell.querySelector('.sk-cal-stamp');
        if (cell.classList.contains('empty') || cell.classList.contains('other-month')) {
          if (old) old.remove();
          return;
        }
        var dk = cell.getAttribute('data-date') || cell.getAttribute('data-soul-date') || cell.getAttribute('data-sk-date');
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
        var sid = dk ? cfg.calendarStamps[dk] : null;
        if (sid) {
          var stObj = STAMPS.find(function (x) { return x.id === sid; });
          if (stObj) {
            if (old && old.getAttribute('data-sid') === sid) return; // KHÔNG ghi lại DOM nếu đã đúng Stamp!
            if (!old) {
              old = document.createElement('span');
              old.className = 'sk-cal-stamp';
              cell.appendChild(old);
            }
            old.setAttribute('data-sid', sid);
            old.title = stObj.label;
            old.innerHTML = buildStampSvg(stObj);
            return;
          }
        }
        if (old) old.remove();
      });
    });
  }

  function renderStampPaintBar() {
    var bar = document.getElementById('skStampPaintBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'skStampPaintBar';
      document.body.appendChild(bar);
    }
    bar.classList.toggle('open', Boolean(stampMode && cfg.enabled));
    if (!stampMode || !cfg.enabled) return;
    var chosen = STAMPS.find(function (x) { return x.id === activeStamp; }) || STAMPS[0];
    bar.innerHTML =
      '<span>🏷️ Chạm ô ngày để đóng Stamp: <b>' + (activeStamp === 'erase' ? '🧹 Tẩy' : escHtml(chosen.label)) + '</b></span>' +
      '<button type="button" class="sk-pill" id="skStErase">🧹 Tẩy</button>' +
      '<button type="button" class="sk-pill active" id="skStDone">✓ Xong</button>';
    bar.querySelector('#skStErase').addEventListener('click', function () { activeStamp = 'erase'; renderStampPaintBar(); });
    bar.querySelector('#skStDone').addEventListener('click', function () { stampMode = false; renderStampPaintBar(); safeToast('✨ Đã lưu Stamp trên Lịch!'); });
  }

  document.addEventListener('click', function (e) {
    if (!stampMode || !cfg.enabled) return;
    var cell = e.target && e.target.closest ? e.target.closest('.cal-cell') : null;
    if (!cell || cell.classList.contains('empty') || cell.classList.contains('other-month')) return;
    var dk = cell.getAttribute('data-date') || cell.getAttribute('data-soul-date') || cell.getAttribute('data-sk-date');
    if (!dk) { applyCalendarStamps(); dk = cell.getAttribute('data-sk-date'); }
    if (!dk) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (activeStamp === 'erase') delete cfg.calendarStamps[dk];
    else cfg.calendarStamps[dk] = activeStamp;
    saveCfg();
    applyCalendarStamps();
    playSfx('stamp');
  }, true);

  /* ==========================================================================
     13. MODAL HỢP NHẤT COLORFUL STAGE HUB (6 TAB GỌN GÀNG, BẤM MƯỢT 100%)
         setlist | wardrobe | duo | stamps | gacha | live | icons
     ========================================================================== */
  var hubTab = 'setlist';
  var uploadCtx = null; // { kind: 'hero'|'cal'|'icon', idx: number }
  var iconUploadOn = false;
  var pomoSec = cfg.pomoMinutes * 60, pomoOn = false, pomoTimer = null, liveCombo = 0;
  var gachaPhase = 'idle', gachaMsg = '';

  function ensureUploadInput() {
    var inp = document.getElementById('skFileUpload');
    if (inp) return inp;
    inp = document.createElement('input');
    inp.type = 'file'; inp.id = 'skFileUpload'; inp.accept = 'image/*';
    inp.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f || !uploadCtx) return;
      var act = { kind: uploadCtx.kind, idx: uploadCtx.idx };
      var r = new FileReader();
      r.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var c = document.createElement('canvas');
          var g;
          if (act.kind === 'icon') {
            var sz = 128; c.width = sz; c.height = sz;
            g = c.getContext('2d'); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, sz, sz);
            var side = Math.min(img.width, img.height);
            g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, sz, sz);
            cfg.customIcons[act.idx] = c.toDataURL('image/jpeg', 0.82);
          } else {
            var maxD = 200;
            var sc = Math.min(maxD / img.width, maxD / img.height, 1);
            c.width = Math.max(1, Math.round(img.width * sc));
            c.height = Math.max(1, Math.round(img.height * sc));
            g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
            g.drawImage(img, 0, 0, c.width, c.height);
            var url = c.toDataURL('image/png');
            if (act.kind === 'hero') cfg.customMascotPng = url;
            else cfg.customCalPng[act.idx] = url;
          }
          if (saveCfg()) {
            renderMainMascot();
            renderCalChibis();
            renderHubModal();
            safeToast('✨ Đã cập nhật ảnh Chibi riêng!');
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

  function openHub(tab) {
    if (tab) hubTab = tab;
    renderHubModal();
    var m = document.getElementById('sekaiHubModal');
    if (m) m.classList.add('open');
  }

  function renderHubModal() {
    var modal = document.getElementById('sekaiHubModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sekaiHubModal';
      modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('open'); });
      document.body.appendChild(modal);
    }

    var tabs = [
      { id: 'setlist',  lbl: '🎵 Setlist' },
      { id: 'wardrobe', lbl: '👗 Tủ SEKAI' },
      { id: 'duo',      lbl: '👯 2 Bé Lịch' },
      { id: 'stamps',   lbl: '🏷️ Stamp' },
      { id: 'gacha',    lbl: '💎 Gacha 4★' },
      { id: 'live',     lbl: '🎤 Live' },
      { id: 'icons',    lbl: '🌟 10 Icons' }
    ];

    var w = getWorld(cfg.world);
    modal.innerHTML =
      '<div class="sk-hub-win" role="dialog" aria-label="Colorful Stage Hub">' +
        '<div class="sk-hub-bar">' +
          '<span>' + w.icon + ' COLORFUL STAGE — ' + escHtml(w.name) + '</span>' +
          '<button type="button" class="sk-win-btn" id="skCloseHub">×</button>' +
        '</div>' +
        '<div class="sk-hub-tabs">' +
          tabs.map(function (t) {
            return '<button type="button" class="sk-pill ' + (hubTab === t.id ? 'active' : '') + '" data-htab="' + t.id + '">' + t.lbl + '</button>';
          }).join('') +
        '</div>' +
        '<div class="sk-hub-body" id="skHubBody"></div>' +
      '</div>';

    modal.querySelector('#skCloseHub').addEventListener('click', function () { modal.classList.remove('open'); });
    modal.querySelectorAll('[data-htab]').forEach(function (b) {
      b.addEventListener('click', function () { hubTab = b.getAttribute('data-htab'); playSfx('tap'); renderHubModal(); });
    });

    var body = modal.querySelector('#skHubBody');
    if (hubTab === 'setlist') renderTabSetlist(body);
    else if (hubTab === 'wardrobe') renderTabWardrobe(body);
    else if (hubTab === 'duo') renderTabCalendarDuo(body);
    else if (hubTab === 'stamps') renderTabStamps(body);
    else if (hubTab === 'gacha') renderTabGacha(body);
    else if (hubTab === 'live') renderTabLive(body);
    else renderTabIcons10(body);
  }

  /* --- TAB 1: SETLIST HÔM NAY --- */
  function renderTabSetlist(body) {
    var stats = getTodayStats();
    body.innerHTML =
      '<div class="sk-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
        '<span style="font-size:13px;font-weight:900;">LIVE RANK: <b style="color:#EC2B7A;">' + stats.rank + '</b> (' + stats.done + '/' + stats.total + ' CLEAR)</span>' +
        (origBattleBtn ? '<button type="button" class="sk-pill" id="skGoOrigBattle">⚔️ Vào trận gốc</button>' : '') +
      '</div>' +
      (stats.list.length === 0
        ? '<div style="text-align:center;padding:18px;font-size:13px;font-weight:700;opacity:0.75;">Hôm nay chưa có đầu việc nào — bấm <b>+ THÊM LỊCH</b> dưới thanh đáy để thêm bài vào Setlist ♪</div>'
        : stats.list.map(function (t) {
            var bg = t.diff === 'boss' ? '#EC2B7A' : (t.diff === 'hard' ? '#F59E0B' : '#10B981');
            var lb = t.diff === 'boss' ? 'MASTER' : (t.diff === 'hard' ? 'EXPERT' : 'NORMAL');
            var rw = t.diff === 'boss' ? 50 : (t.diff === 'hard' ? 25 : 10);
            return (
              '<div class="sk-track ' + (t.done ? 'done' : '') + '">' +
                '<div style="min-width:0;flex:1 1 auto;">' +
                  '<span class="sk-diff" style="background:' + bg + ';">' + lb + '</span>' +
                  '<span style="font-size:13px;font-weight:800;' + (t.done ? 'text-decoration:line-through;' : '') + '">' + escHtml(t.title) + '</span>' +
                '</div>' +
                '<button type="button" class="sk-pill ' + (t.done ? '' : 'active') + '" data-clr="' + escHtml(t.id) + '">' + (t.done ? '✓ CLEAR' : ('♪ +' + rw + 'xu')) + '</button>' +
              '</div>'
            );
          }).join(''));

    var ob = body.querySelector('#skGoOrigBattle');
    if (ob && origBattleBtn) {
      ob.addEventListener('click', function () {
        document.getElementById('sekaiHubModal').classList.remove('open');
        bypassBattle = true;
        try { origBattleBtn.click(); } finally { setTimeout(function () { bypassBattle = false; }, 120); }
      });
    }
    body.querySelectorAll('[data-clr]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        var tid = b.getAttribute('data-clr');
        var st = getHostState();
        var it = (st.tasks || []).find(function (x) { return x && String(x.id) === String(tid); });
        if (!it) return;
        var rw = it.diff === 'boss' ? 50 : (it.diff === 'hard' ? 25 : 10);
        it.done = !it.done;
        if (it.done) {
          var bonus = cfg.superFeverCharges > 0 ? 15 : 0;
          if (bonus) cfg.superFeverCharges -= 1;
          st.coins = (Number(st.coins) || 0) + rw + bonus;
          cfg.kizunaXp += 4;
          saveCfg();
        }
        saveHost(); renderHost(); renderMainMascot();
        var after = getTodayStats();
        if (it.done) {
          if (after.total > 0 && after.done === after.total) {
            playSfx('fullcombo'); spawnJudgeBurst(ev.clientX || bgW / 2, ev.clientY || bgH / 2, '★ FULL COMBO! ★');
          } else {
            playSfx('perfect'); spawnJudgeBurst(ev.clientX || bgW / 2, ev.clientY || bgH / 2, 'PERFECT! +' + rw + 'xu');
          }
          hopCalChibis();
        }
        renderTabSetlist(body);
      });
    });
  }

  /* --- TAB 2: TỦ ĐỒ LINH VẬT CHÍNH COLORFUL STAGE --- */
  function renderTabWardrobe(body) {
    var st = getHostState();
    var coins = Math.round(Number(st.coins) || 0);
    var ch = getChar(cfg.activeChar);
    var prev = cfg.customMascotPng
      ? '<img src="' + cfg.customMascotPng + '" style="width:100%;height:100%;object-fit:contain;" />'
      : buildChibiSvg(ch.id, { outfit: cfg.outfit, head: cfg.head, prop: cfg.prop, aura: cfg.aura, expr: 'wink', uid: 'wbp' });

    var cat = function (title, arr, field) {
      return (
        '<div class="sk-card">' +
          '<div style="font-size:12px;font-weight:900;margin-bottom:6px;">' + title + '</div>' +
          '<div class="sk-grid-3">' +
            arr.map(function (it) {
              var own = it.cost === 0 || cfg.ownedItems.indexOf(it.id) !== -1;
              var eq = cfg[field] === it.id;
              return (
                '<div class="sk-tile ' + (eq ? 'eq' : '') + '" data-wb="' + field + ':' + it.id + ':' + it.cost + '">' +
                  '<div>' + escHtml(it.name) + '</div>' +
                  '<div style="font-size:10px;margin-top:2px;color:' + (eq ? '#EC2B7A' : (own ? '#10B981' : '#F59E0B')) + ';">' +
                    (eq ? '✓ Đang mặc' : (own ? 'Đổi ngay' : ('✦ ' + it.cost + ' xu'))) +
                  '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>'
      );
    };

    body.innerHTML =
      '<div class="sk-card" style="display:flex;align-items:center;gap:12px;">' +
        '<div style="width:92px;height:92px;flex-shrink:0;">' + prev + '</div>' +
        '<div style="flex:1 1 auto;min-width:0;">' +
          '<div style="font-size:14px;font-weight:900;">' + escHtml(ch.name) + '</div>' +
          '<div style="font-size:11px;font-weight:700;color:#766694;margin-bottom:6px;">Ví: <b>✦ ' + coins + ' xu</b> • Mảnh: <b>💎 ' + cfg.wishPieces + '</b></div>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
            '<button type="button" class="sk-pill active" id="skDressSeason">' + getSeasonMeta().icon + ' Mặc theo Mùa ' + getSeasonMeta().name + '</button>' +
            '<button type="button" class="sk-pill" id="skUpHero">🖼️ Ảnh PNG riêng</button>' +
            (cfg.customMascotPng ? '<button type="button" class="sk-pill" id="skClrHero">↺ Nét vẽ SEKAI</button>' : '') +
            (origShopBtn ? '<button type="button" class="sk-pill" id="skGoOrigShop">🐰 Tủ InkDay gốc</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sk-card">' +
        '<div style="font-size:12px;font-weight:900;margin-bottom:6px;">🎤 Chọn 1 trong 6 Nhân Vật Chính</div>' +
        '<div class="sk-grid-3">' +
          CHARACTERS.map(function (c) {
            var act = !cfg.customMascotPng && cfg.activeChar === c.id;
            return (
              '<div class="sk-tile ' + (act ? 'eq' : '') + '" data-hero="' + c.id + '">' +
                '<div style="width:9px;height:9px;border-radius:50%;background:' + c.unitCol + ';margin:0 auto 3px;"></div>' +
                '<div>' + escHtml(c.name) + '</div>' +
                '<div style="font-size:9px;opacity:0.7;">' + escHtml(c.unit) + '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>' +
      cat('👗 Trang phục biểu diễn', WARDROBE.outfits, 'outfit') +
      cat('🎀 Phụ kiện đầu', WARDROBE.heads, 'head') +
      cat('🎤 Đồ cầm tay (Prop)', WARDROBE.props, 'prop') +
      cat('✨ Hào quang sân khấu', WARDROBE.auras, 'aura');

    body.querySelectorAll('[data-hero]').forEach(function (el) {
      el.addEventListener('click', function () {
        var cid = el.getAttribute('data-hero');
        var co = getChar(cid);
        cfg.activeChar = cid; cfg.customMascotPng = null;
        if (cfg.ownedItems.indexOf(co.defaultOutfit) !== -1) cfg.outfit = co.defaultOutfit;
        if (cfg.ownedItems.indexOf(co.defaultHead) !== -1) cfg.head = co.defaultHead;
        if (cfg.ownedItems.indexOf(co.defaultProp) !== -1) cfg.prop = co.defaultProp;
        saveCfg(); playSfx('tap'); renderMainMascot(); renderTabWardrobe(body);
      });
    });

    body.querySelectorAll('[data-wb]').forEach(function (el) {
      el.addEventListener('click', function () {
        var p = el.getAttribute('data-wb').split(':');
        var f = p[0], id = p[1], cost = parseInt(p[2], 10) || 0;
        var own = cost === 0 || cfg.ownedItems.indexOf(id) !== -1;
        if (!own) {
          var host = getHostState();
          var cur = Math.round(Number(host.coins) || 0);
          if (cur < cost) { safeToast('Chưa đủ ' + cost + ' xu — tick thêm việc hoặc bật ⚡ Fever nha!'); return; }
          host.coins = cur - cost; cfg.ownedItems.push(id);
          saveHost(); renderHost(); safeToast('✨ Đã sắm món mới (-' + cost + ' xu)!');
        }
        cfg[f] = id; cfg.customMascotPng = null;
        saveCfg(); playSfx('stamp'); renderMainMascot(); renderTabWardrobe(body);
      });
    });

    body.querySelector('#skDressSeason').addEventListener('click', function () {
      var sm = getSeasonMeta();
      cfg.customMascotPng = null;
      cfg.head = sm.head;
      cfg.prop = sm.prop;
      cfg.aura = sm.aura;
      if (cfg.ownedItems.indexOf(sm.head) === -1) cfg.ownedItems.push(sm.head);
      if (cfg.ownedItems.indexOf(sm.prop) === -1) cfg.ownedItems.push(sm.prop);
      if (cfg.ownedItems.indexOf(sm.aura) === -1) cfg.ownedItems.push(sm.aura);
      saveCfg(); playSfx('fullcombo');
      renderMainMascot(); renderTabWardrobe(body);
      safeToast(sm.icon + ' Đã phối full set phụ kiện & hào quang Mùa ' + sm.name + '!');
    });
    body.querySelector('#skUpHero').addEventListener('click', function () { uploadCtx = { kind: 'hero', idx: 0 }; ensureUploadInput().click(); });
    var chb = body.querySelector('#skClrHero');
    if (chb) chb.addEventListener('click', function () { cfg.customMascotPng = null; saveCfg(); renderMainMascot(); renderTabWardrobe(body); });
    var os = body.querySelector('#skGoOrigShop');
    if (os && origShopBtn) {
      os.addEventListener('click', function () {
        document.getElementById('sekaiHubModal').classList.remove('open');
        bypassShop = true;
        try { origShopBtn.click(); } finally { setTimeout(function () { bypassShop = false; }, 120); }
      });
    }
  }

  /* --- TAB 3: ĐỔI 2 BÉ CHIBI NGỒI TRÊN GÓC LỊCH (TRỰC QUAN, BẤM LÀ ĐỔI NGAY!) --- */
  function renderTabCalendarDuo(body) {
    var buildSlotCard = function (slotIdx, title) {
      var curId = cfg.calDuo[slotIdx];
      var hasPng = Boolean(cfg.customCalPng[slotIdx]);
      var prev = hasPng
        ? '<img src="' + cfg.customCalPng[slotIdx] + '" style="width:100%;height:100%;object-fit:contain;" />'
        : buildChibiSvg(curId, { expr: slotIdx === 0 ? 'wink' : 'default', uid: 'duop' + slotIdx });

      return (
        '<div class="sk-card">' +
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">' +
            '<div style="width:66px;height:66px;flex-shrink:0;">' + prev + '</div>' +
            '<div style="flex:1 1 auto;">' +
              '<div style="font-size:13px;font-weight:900;">' + title + '</div>' +
              '<div style="font-size:11px;color:#766694;margin-bottom:5px;">Đang ngồi: <b>' + (hasPng ? 'Ảnh PNG riêng' : escHtml(getChar(curId).name)) + '</b></div>' +
              '<button type="button" class="sk-pill active" data-up-cal="' + slotIdx + '">🖼️ Tải ảnh PNG riêng cho bé này</button>' +
            '</div>' +
          '</div>' +
          '<div class="sk-grid-3">' +
            CHARACTERS.map(function (c) {
              var act = !hasPng && curId === c.id;
              return (
                '<div class="sk-tile ' + (act ? 'eq' : '') + '" data-cal-pick="' + slotIdx + ':' + c.id + '">' +
                  '<div style="width:8px;height:8px;border-radius:50%;background:' + c.unitCol + ';margin:0 auto 2px;"></div>' +
                  '<div>' + escHtml(c.shortName) + '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>'
      );
    };

    body.innerHTML =
      buildSlotCard(0, '🎀 Bé Trái ngồi góc Lịch') +
      buildSlotCard(1, '✦ Bé Phải ngồi góc Lịch') +
      '<div style="text-align:center;">' +
        '<button type="button" class="sk-pill" id="skResetDuo">↺ Tự động đổi cặp Chibi theo từng thế giới SEKAI</button>' +
      '</div>';

    body.querySelectorAll('[data-cal-pick]').forEach(function (el) {
      el.addEventListener('click', function () {
        var p = el.getAttribute('data-cal-pick').split(':');
        var slot = parseInt(p[0], 10);
        var cid = p[1];
        cfg.calDuo[slot] = cid;
        cfg.customCalPng[slot] = null;
        cfg.autoDuoByWorld = false;
        saveCfg();
        renderCalChibis();
        hopCalChibis();
        playSfx('stamp');
        safeToast('✨ Đã đổi ' + (slot === 0 ? 'Bé Trái' : 'Bé Phải') + ' trên Lịch sang ' + getChar(cid).name + '!');
        renderTabCalendarDuo(body);
      });
    });

    body.querySelectorAll('[data-up-cal]').forEach(function (b) {
      b.addEventListener('click', function () {
        uploadCtx = { kind: 'cal', idx: parseInt(b.getAttribute('data-up-cal'), 10) };
        ensureUploadInput().click();
      });
    });

    body.querySelector('#skResetDuo').addEventListener('click', function () {
      cfg.customCalPng = [null, null];
      cfg.calDuo = getWorld(cfg.world).duo.slice();
      cfg.autoDuoByWorld = true;
      saveCfg();
      renderCalChibis();
      hopCalChibis();
      playSfx('tap');
      safeToast('✨ Đã bật chế độ tự phối 2 bé Lịch theo từng thế giới SEKAI!');
      renderTabCalendarDuo(body);
    });
  }

  /* --- TAB 4: STAMP LỊCH --- */
  function renderTabStamps(body) {
    body.innerHTML =
      '<div class="sk-card" style="text-align:center;">' +
        '<div style="font-size:12px;font-weight:800;margin-bottom:8px;">Chọn 1 Stamp rồi bấm <b>Đóng lên Lịch</b> — chạm thẳng vào ô ngày để đóng dấu! (Mảnh 💎: <b>' + cfg.wishPieces + '</b>)</div>' +
        '<div class="sk-grid-4">' +
          STAMPS.map(function (s) {
            var own = cfg.ownedStamps.indexOf(s.id) !== -1;
            var sel = activeStamp === s.id;
            return (
              '<div class="sk-tile ' + (sel ? 'eq' : '') + '" data-st="' + s.id + '" style="' + (own ? '' : 'opacity:0.55;') + '">' +
                '<div style="width:50px;height:50px;margin:0 auto 3px;">' + buildStampSvg(s) + '</div>' +
                '<div style="font-size:10px;">' + escHtml(s.label) + '</div>' +
                '<div style="font-size:9px;color:' + (own ? '#10B981' : '#F59E0B') + ';">' + (own ? 'Đã có' : '💎 20 mảnh') + '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin-top:10px;">' +
          '<button type="button" class="sk-pill active" id="skPaintStamps" style="height:32px;padding:0 14px;">🏷️ Đóng Stamp lên Lịch chính</button>' +
          '<button type="button" class="sk-pill" id="skClearStamps" style="height:32px;">🧹 Gỡ hết Stamp</button>' +
        '</div>' +
      '</div>';

    body.querySelectorAll('[data-st]').forEach(function (el) {
      el.addEventListener('click', function () {
        var sid = el.getAttribute('data-st');
        if (cfg.ownedStamps.indexOf(sid) === -1) {
          if (cfg.wishPieces < 20) { safeToast('Cần 20 Mảnh 💎 (đang có ' + cfg.wishPieces + ') — qua tab Gacha 4★ săn nhé!'); return; }
          cfg.wishPieces -= 20; cfg.ownedStamps.push(sid); saveCfg();
          playSfx('stamp'); safeToast('✨ Đã đổi Stamp mới!');
        }
        activeStamp = sid; playSfx('tap'); renderTabStamps(body);
      });
    });
    body.querySelector('#skPaintStamps').addEventListener('click', function () {
      stampMode = true;
      document.getElementById('sekaiHubModal').classList.remove('open');
      renderStampPaintBar(); applyCalendarStamps();
      safeToast('🏷️ Chạm trực tiếp vào các ô ngày trên Lịch để đóng Stamp!');
    });
    body.querySelector('#skClearStamps').addEventListener('click', function () {
      cfg.calendarStamps = {}; saveCfg(); applyCalendarStamps(); safeToast('🧹 Đã gỡ sạch Stamp trên Lịch!');
    });
  }

  /* --- TAB 5: GACHA FAKE-OUT 4★ + MẢNH ƯỚC NGUYỆN --- */
  function renderTabGacha(body) {
    var st = getHostState();
    var coins = Math.round(Number(st.coins) || 0);
    var hasFree = cfg.lastFreePullDay !== todayYmd();
    var orbCls = gachaPhase === 'gold' ? 'gold' : (gachaPhase === 'rainbow' ? 'rainbow' : '');
    var fill = gachaPhase === 'gold' ? '#FACC15' : 'url(#skG3)';

    body.innerHTML =
      '<div class="sk-card" style="text-align:center;">' +
        '<div style="font-size:10.5px;font-weight:900;color:#EC2B7A;letter-spacing:1px;">FAKE-OUT 4★ RAINBOW CRYSTAL GACHA</div>' +
        '<div style="font-size:12px;font-weight:700;margin-top:2px;">Ví: <b>✦ ' + coins + ' xu</b> • Mảnh Ước Nguyện: <b>💎 ' + cfg.wishPieces + ' mảnh</b></div>' +
        '<div class="sk-orb ' + orbCls + '" id="skGachaOrb">' +
          '<svg viewBox="0 0 120 120" width="106" height="106">' +
            '<defs><linearGradient id="skG3" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#38BDF8"/><stop offset="50%" stop-color="#FF75B5"/><stop offset="100%" stop-color="#FACC15"/>' +
            '</linearGradient></defs>' +
            '<polygon points="60,8 110,98 10,98" fill="' + fill + '" stroke="#3D2F52" stroke-width="3" stroke-linejoin="round"/>' +
            '<polygon points="60,8 80,98 40,98" fill="rgba(255,255,255,0.4)"/>' +
          '</svg>' +
        '</div>' +
        '<div style="min-height:42px;font-size:12.5px;font-weight:800;margin-bottom:8px;">' +
          (gachaMsg ? escHtml(gachaMsg) : 'Chạm khối pha lê hoặc bấm nút bên dưới — vàng 3★ có thể lật kèo nổ 4★ Cầu Vồng!') +
        '</div>' +
        '<button type="button" class="sk-pill active" id="skGachaPull" style="height:34px;padding:0 18px;font-size:12.5px;">' +
          (hasFree ? '🎁 Quay Miễn Phí Hôm Nay' : '💎 Quay Pha Lê (25 xu)') +
        '</button>' +
      '</div>';

    var pull = function () {
      if (gachaPhase !== 'idle') return;
      if (!hasFree && coins < 25) { safeToast('Chưa đủ 25 xu rồi — tick thêm việc trên lịch nha!'); return; }
      if (hasFree) cfg.lastFreePullDay = todayYmd();
      else { st.coins = Math.max(0, coins - 25); saveHost(); renderHost(); }
      saveCfg();

      gachaPhase = 'gold';
      gachaMsg = '✨ Ánh vàng 3★ đang rung lắc... khoan đã, khối pha lê đang nứt?!';
      playSfx('fakeout');
      renderTabGacha(body);

      setTimeout(function () {
        gachaPhase = 'rainbow';
        var lockedSt = STAMPS.filter(function (s) { return cfg.ownedStamps.indexOf(s.id) === -1; });
        var allWear = WARDROBE.outfits.concat(WARDROBE.heads, WARDROBE.props, WARDROBE.auras);
        var lockedW = allWear.filter(function (w) { return w.cost > 0 && cfg.ownedItems.indexOf(w.id) === -1; });
        var roll = Math.random();

        if (lockedSt.length && roll < 0.35) {
          var sp = lockedSt[Math.floor(Math.random() * lockedSt.length)];
          cfg.ownedStamps.push(sp.id); cfg.wishPieces += 5;
          gachaMsg = '🌈 FAKE-OUT 4★!! Mở khóa Stamp hiếm "' + sp.label + '" (+5 💎)!';
        } else if (lockedW.length && roll < 0.68) {
          var wp = lockedW[Math.floor(Math.random() * lockedW.length)];
          cfg.ownedItems.push(wp.id);
          gachaMsg = '🌈 FAKE-OUT 4★!! Rớt thẳng món Tủ Đồ "' + wp.name + '"!';
        } else {
          var tObj = TITLE_CATALOG[Math.floor(Math.random() * TITLE_CATALOG.length)];
          if (cfg.unlockedTitles.indexOf(tObj.id) === -1) cfg.unlockedTitles.push(tObj.id);
          cfg.equippedTitles[1] = tObj.id;
          var hSlot = Math.floor(Math.random() * 10);
          cfg.holoSlots[hSlot] = true;
          cfg.wishPieces += 10;
          gachaMsg = '🌈 4★ RAINBOW! Danh Hiệu "' + tObj.text + '" + Viền Holo Ô #' + (hSlot + 1) + ' (+10 💎)!';
        }
        cfg.kizunaXp += 5;
        saveCfg(); renderMainMascot();
        if (hubTab === 'gacha') renderTabGacha(body);
        setTimeout(function () { gachaPhase = 'idle'; }, 550);
      }, 920);
    };
    body.querySelector('#skGachaPull').addEventListener('click', pull);
    body.querySelector('#skGachaOrb').addEventListener('click', pull);
  }

  /* --- TAB 6: LIVE FOCUS + VẪY LIGHTSTICK --- */
  function renderTabLive(body) {
    var sticks = [
      { col: '#5EEAD4', name: 'Miku Teal' }, { col: '#FF75B5', name: 'Sakura' },
      { col: '#FACC15', name: 'Rin Gold' },  { col: '#C084FC', name: '25:00' }
    ];
    body.innerHTML =
      '<div class="sk-card" style="text-align:center;">' +
        '<div style="font-size:10.5px;font-weight:900;color:#EC2B7A;">FOCUS SHOW TIMER (+15 XU + SUPER FEVER KHI XONG)</div>' +
        '<div id="skPomoTxt" style="font-family:ui-monospace,monospace;font-size:28px;font-weight:900;margin:4px 0;">' + pad2(Math.floor(pomoSec / 60)) + ':' + pad2(pomoSec % 60) + '</div>' +
        '<div style="display:flex;gap:6px;justify-content:center;">' +
          '<button type="button" class="sk-pill active" id="skPomoGo">' + (pomoOn ? '⏸ Tạm dừng' : '▶ Bắt đầu tập trung') + '</button>' +
          '<button type="button" class="sk-pill" id="skPomoSwap">' + (cfg.pomoMinutes === 25 ? 'Đổi 50p' : 'Đổi 25p') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="sk-live-box"><canvas id="skLiveCv" width="460" height="185" style="width:100%;height:100%;display:block;"></canvas></div>' +
      '<div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;">' +
        sticks.map(function (s) {
          return '<button type="button" class="sk-pill ' + (cfg.lightstickColor === s.col ? 'active' : '') + '" data-ls="' + s.col + '">' + s.name + '</button>';
        }).join('') +
      '</div>';

    body.querySelector('#skPomoGo').addEventListener('click', function () {
      pomoOn = !pomoOn; clearInterval(pomoTimer);
      if (pomoOn) {
        pomoTimer = setInterval(function () {
          if (pomoSec > 0) {
            pomoSec -= 1;
            var el = document.getElementById('skPomoTxt');
            if (el) el.textContent = pad2(Math.floor(pomoSec / 60)) + ':' + pad2(pomoSec % 60);
          } else {
            pomoOn = false; clearInterval(pomoTimer); pomoSec = cfg.pomoMinutes * 60;
            var st = getHostState(); st.coins = (Number(st.coins) || 0) + 15;
            cfg.superFeverCharges += 1; cfg.kizunaXp += 8;
            saveCfg(); saveHost(); renderHost(); renderMainMascot();
            playSfx('fullcombo'); safeToast('🎤 Xong phiên tập trung! +15 xu & +1 lượt ⚡ SUPER FEVER!');
            if (hubTab === 'live') renderTabLive(body);
          }
        }, 1000);
      }
      renderTabLive(body);
    });
    body.querySelector('#skPomoSwap').addEventListener('click', function () {
      pomoOn = false; clearInterval(pomoTimer);
      cfg.pomoMinutes = cfg.pomoMinutes === 25 ? 50 : 25; pomoSec = cfg.pomoMinutes * 60;
      saveCfg(); renderTabLive(body);
    });

    var cv = body.querySelector('#skLiveCv');
    var g = cv.getContext('2d');
    var ang = 0, lsSpks = [];
    function animLs() {
      var m = document.getElementById('sekaiHubModal');
      if (!m || !m.classList.contains('open') || hubTab !== 'live' || !document.body.contains(cv)) return;
      g.clearRect(0, 0, 460, 185);
      var bm = g.createRadialGradient(230, 10, 8, 230, 120, 190);
      bm.addColorStop(0, cfg.lightstickColor + '66'); bm.addColorStop(1, 'rgba(21,26,48,0)');
      g.fillStyle = bm; g.fillRect(0, 0, 460, 185);

      g.fillStyle = '#FFFFFF'; g.font = '900 15px sans-serif'; g.textAlign = 'center';
      g.fillText('VIRTUAL LIVE • COMBO ' + liveCombo, 230, 28);
      g.font = '11px sans-serif'; g.fillStyle = '#CBD5E1';
      g.fillText('Lướt tay vẫy Lightstick xả stress!', 230, 45);

      g.save(); g.translate(230, 174); g.rotate(ang);
      g.shadowColor = cfg.lightstickColor; g.shadowBlur = 16;
      g.fillStyle = cfg.lightstickColor; g.fillRect(-9, -102, 18, 74);
      g.shadowBlur = 0; g.fillStyle = '#E2E8F0'; g.fillRect(-6, -28, 12, 30);
      g.restore();

      for (var i = lsSpks.length - 1; i >= 0; i--) {
        var sp = lsSpks[i]; sp.x += sp.vx; sp.y += sp.vy; sp.life -= 0.05;
        if (sp.life <= 0) { lsSpks.splice(i, 1); continue; }
        g.globalAlpha = sp.life; g.fillStyle = cfg.lightstickColor;
        g.beginPath(); g.arc(sp.x, sp.y, 3.5, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      }
      window.requestAnimationFrame(animLs);
    }
    var wave = function (cx) {
      var r = cv.getBoundingClientRect();
      ang = Math.max(-0.75, Math.min(0.75, ((cx - r.left) / r.width - 0.5) * 1.4));
      liveCombo += 1;
      for (var k = 0; k < 3; k++) lsSpks.push({ x: 230 + Math.sin(ang) * 80, y: 82, vx: (Math.random() - 0.5) * 4, vy: -2 - Math.random() * 2, life: 1 });
    };
    cv.addEventListener('pointerdown', function (e) { wave(e.clientX); playSfx('tap'); });
    cv.addEventListener('pointermove', function (e) { if (e.buttons === 1 || e.pointerType === 'touch') wave(e.clientX); });
    body.querySelectorAll('[data-ls]').forEach(function (b) {
      b.addEventListener('click', function () { cfg.lightstickColor = b.getAttribute('data-ls'); saveCfg(); renderTabLive(body); });
    });
    window.requestAnimationFrame(animLs);
  }

  /* --- TAB 7: 10 PROFILE ICONS 5TH ANNIVERSARY & XUẤT PNG --- */
  function renderTabIcons10(body) {
    body.innerHTML =
      '<div class="sk-card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<span style="font-size:12.5px;font-weight:900;">🌟 10 Profile Icons (5th Anniversary Style)</span>' +
          '<button type="button" class="sk-pill ' + (iconUploadOn ? 'active' : '') + '" id="skIcUpMode">' + (iconUploadOn ? '✓ Xong gắn ảnh' : '📷 Gắn ảnh 10 ô') + '</button>' +
        '</div>' +
        '<div class="sk-grid-5">' +
          PROFILE_ICONS.map(function (ic, idx) {
            var custom = cfg.customIcons[idx];
            var inner = custom ? '<img src="' + custom + '" alt="Icon" />' : buildPeekingIconSvg(ic, idx, cfg.iconExprs[idx] || ic.expr);
            return '<div class="sk-ic-cell ' + (cfg.holoSlots[idx] ? 'holo' : '') + '" data-ic="' + idx + '">' + inner + '<span class="sk-ic-tag">' + escHtml(ic.tag) + '</span></div>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:10px;">' +
          '<button type="button" class="sk-pill active" id="skExportPng">📸 Xuất Thẻ Profile PNG</button>' +
          '<button type="button" class="sk-pill" id="skResetIc">↺ Icon mặc định</button>' +
        '</div>' +
      '</div>';

    body.querySelector('#skIcUpMode').addEventListener('click', function () { iconUploadOn = !iconUploadOn; playSfx('tap'); renderTabIcons10(body); });
    body.querySelector('#skResetIc').addEventListener('click', function () { cfg.customIcons = {}; cfg.iconExprs = {}; saveCfg(); playSfx('tap'); renderTabIcons10(body); });
    var ex = ['smile', 'wink', 'laugh', 'star'];
    body.querySelectorAll('[data-ic]').forEach(function (el) {
      el.addEventListener('click', function () {
        var idx = parseInt(el.getAttribute('data-ic'), 10);
        if (iconUploadOn) { uploadCtx = { kind: 'icon', idx: idx }; ensureUploadInput().click(); return; }
        var cur = cfg.iconExprs[idx] || PROFILE_ICONS[idx].expr;
        cfg.iconExprs[idx] = ex[(ex.indexOf(cur) + 1) % ex.length];
        saveCfg(); playSfx('tap'); renderTabIcons10(body);
      });
    });
    body.querySelector('#skExportPng').addEventListener('click', exportPosterPng);
  }

  function svgToImg(svgTxt, w, h, cb) {
    var fixed = svgTxt.replace('width="100%" height="100%"', 'width="' + w + '" height="' + h + '"');
    var img = new Image();
    img.onload = function () { cb(img); };
    img.onerror = function () { cb(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fixed);
  }

  function exportPosterPng() {
    var c = document.createElement('canvas'); c.width = 720; c.height = 920;
    var g = c.getContext('2d');
    var w = getWorld(cfg.world);
    var st = getHostState();
    var inkCol = w.dark ? '#F1F5F9' : '#35274D';

    var grd = g.createLinearGradient(0, 0, 720, 920);
    grd.addColorStop(0, w.grad[0]); grd.addColorStop(0.5, w.grad[1]); grd.addColorStop(1, w.grad[2]);
    g.fillStyle = grd; g.fillRect(0, 0, 720, 920);
    drawStar4(g, 82, 84, 22, '#FFFFFF', 0.9); drawStar4(g, 636, 118, 24, '#FFF08A', 0.9);

    g.fillStyle = w.dark ? 'rgba(29,34,62,0.95)' : 'rgba(255,255,255,0.95)';
    g.strokeStyle = '#7A6799'; g.lineWidth = 4;
    g.fillRect(46, 136, 628, 728); g.strokeRect(46, 136, 628, 728);
    var bg2 = g.createLinearGradient(46, 136, 674, 136); bg2.addColorStop(0, w.bar[0]); bg2.addColorStop(1, w.bar[1]);
    g.fillStyle = bg2; g.fillRect(46, 136, 628, 46); g.strokeRect(46, 136, 628, 46);
    g.fillStyle = inkCol; g.font = 'bold 20px monospace'; g.textAlign = 'right'; g.fillText('_   □   ×', 648, 166);

    g.textAlign = 'center'; g.fillStyle = '#EC2B7A'; g.font = 'bold 16px sans-serif';
    g.fillText('INKDAY × ' + w.name.toUpperCase() + ' SEKAI × ' + getSeasonMeta().icon + ' ' + getSeasonMeta().en, 360, 242);
    g.fillStyle = inkCol; g.font = '900 40px sans-serif'; g.fillText('Profile Icons Card', 360, 290);
    g.font = 'bold 16px sans-serif'; g.fillStyle = w.dark ? '#A4B5D0' : '#766694';
    g.fillText('✦ ' + Math.round(Number(st.coins) || 0) + ' XU   •   🔥 CHUỖI ' + (Number(st.maxStreak) || 0) + ' NGÀY', 360, 324);

    [0, 1].forEach(function (idx) {
      var tid = cfg.equippedTitles[idx] || 't-debut';
      var tObj = TITLE_CATALOG.find(function (x) { return x.id === tid; }) || TITLE_CATALOG[0];
      var bx = idx === 0 ? 74 : 372;
      g.fillStyle = tObj.r4 ? '#FEF08A' : '#FFF1F8'; g.strokeStyle = '#7A6799'; g.lineWidth = 2.6;
      g.fillRect(bx, 352, 274, 42); g.strokeRect(bx, 352, 274, 42);
      g.fillStyle = '#35274D'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center';
      g.fillText(tObj.text + ' ' + '★'.repeat(tObj.stars), bx + 137, 378);
    });

    var left = 12;
    function done() {
      if (--left > 0) return;
      try {
        var a = document.createElement('a'); a.href = c.toDataURL('image/png');
        a.download = 'inkday-colorful-sekai-' + todayYmd() + '.png';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        playSfx('fullcombo'); safeToast('📸 Đã xuất Thẻ Profile PNG!');
      } catch (_) {}
    }
    [0, 1].forEach(function (slot) {
      var drawM = function (im) {
        if (im) { var sc = Math.min(126 / im.width, 130 / im.height); g.drawImage(im, 64 + slot * 102 + (126 - im.width * sc) / 2, 34 + (130 - im.height * sc), im.width * sc, im.height * sc); }
        done();
      };
      if (cfg.customCalPng[slot]) {
        var im = new Image(); im.onload = function () { drawM(im); }; im.onerror = function () { drawM(null); }; im.src = cfg.customCalPng[slot];
      } else {
        svgToImg(buildChibiSvg(cfg.calDuo[slot], { expr: slot === 0 ? 'wink' : 'default', tilt: slot === 0 ? -4 : 4, sitting: true, uid: 'ex' + slot }), 280, 280, drawM);
      }
    });
    PROFILE_ICONS.forEach(function (ic, idx) {
      var ix = 76 + (idx % 5) * 116, iy = 426 + Math.floor(idx / 5) * 134;
      var drawI = function (im) {
        g.strokeStyle = cfg.holoSlots[idx] ? '#FF5DA2' : '#7A6799'; g.lineWidth = cfg.holoSlots[idx] ? 4 : 2.8;
        g.fillStyle = ic.bg; g.fillRect(ix, iy, 102, 114);
        if (im) g.drawImage(im, ix + 2, iy + 2, 98, 94);
        g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(ix + 2, iy + 96, 98, 16);
        g.fillStyle = '#35274D'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText(ic.tag, ix + 51, iy + 107);
        g.strokeRect(ix, iy, 102, 114);
        done();
      };
      if (cfg.customIcons[idx]) {
        var im = new Image(); im.onload = function () { drawI(im); }; im.onerror = function () { drawI(null); }; im.src = cfg.customIcons[idx];
      } else {
        svgToImg(buildPeekingIconSvg(ic, 'ex' + idx, cfg.iconExprs[idx] || ic.expr), 200, 200, drawI);
      }
    });
  }

  /* ==========================================================================
     14. ÁP DỤNG TRẠNG THÁI, BẮT TICK VIỆC & KHỞI CHẠY ZERO-LOOP
     ========================================================================== */
  function applyState(withFlash) {
    document.documentElement.classList.toggle('sekai-active', cfg.enabled);
    document.documentElement.setAttribute('data-sekai-world', cfg.world);

    ensureDualSwitcher();
    ensureCalendarDecor();
    renderMainMascot();
    syncTrayAndDock();
    applyCalendarStamps();

    if (!cfg.enabled && stampMode) {
      stampMode = false;
      renderStampPaintBar();
    }

    if (cfg.enabled) {
      ensureCanvases();
      if (!bgRaf) bgRaf = window.requestAnimationFrame(loopBg);
      if (withFlash) triggerUntitledFlash();
    } else {
      if (bgRaf) { window.cancelAnimationFrame(bgRaf); bgRaf = null; }
      if (fxRaf) { window.cancelAnimationFrame(fxRaf); fxRaf = null; }
    }
  }

  // Khi tick hoàn thành việc trực tiếp trên lịch gốc -> PERFECT! / FULL COMBO! + Kizuna + SUPER FEVER
  document.addEventListener('click', function (e) {
    if (!cfg.enabled) return;
    var chk = e.target && e.target.closest ? e.target.closest('.task-check, .task-card input[type="checkbox"]') : null;
    if (!chk) return;
    var before = getTodayStats().done;
    var cx = e.clientX || (bgW / 2), cy = e.clientY || (bgH / 2);
    setTimeout(function () {
      var stats = getTodayStats();
      if (stats.done > before) {
        cfg.kizunaXp += 4;
        if (cfg.superFeverCharges > 0) {
          cfg.superFeverCharges -= 1;
          var st = getHostState();
          st.coins = (Number(st.coins) || 0) + 15;
          saveHost(); renderHost();
          safeToast('⚡ SUPER FEVER! Thưởng nóng thêm +15 xu!');
        }
        saveCfg();
        if (stats.total > 0 && stats.done === stats.total) {
          playSfx('fullcombo'); safeVibrate([15, 25, 20]);
          spawnJudgeBurst(cx, cy, '★ FULL COMBO! ★');
        } else {
          playSfx('perfect'); safeVibrate(12);
          spawnJudgeBurst(cx, cy, 'PERFECT! ♪');
        }
        hopCalChibis();
      }
      renderMainMascot();
    }, 90);
  }, false);

  // Hook renderAll của sổ chính (không cần MutationObserver lặp vô hạn!)
  if (typeof window.renderAll === 'function') {
    var prevRA = window.renderAll;
    window.renderAll = function () {
      prevRA();
      renderMascotHud();
      applyCalendarStamps();
      syncTrayAndDock();
    };
  }

  // CHỈ theo dõi khay #tidyItems (khi addon khác nạp nút muộn) & CÓ KHÓA CHỐNG LẶP!
  var trayTimer = null;
  var safeObs = new MutationObserver(function () {
    if (isUpdatingOwnDom) return;
    clearTimeout(trayTimer);
    trayTimer = setTimeout(function () {
      if (isUpdatingOwnDom) return;
      syncTrayAndDock();
      applyCalendarStamps();
    }, 300);
  });
  var watchTarget = document.getElementById('inkdayUtilityTray') || document.querySelector('.app-shell');
  if (watchTarget) safeObs.observe(watchTarget, { childList: true, subtree: true });

  // Đồng bộ tức thì khi đổi Mùa (Xuân/Hạ/Thu/Đông) từ seasons-addon.js
  var lastKnownSeason = detectActiveSeason();
  function handleSeasonChange() {
    var curS = detectActiveSeason();
    if (curS === lastKnownSeason) return;
    lastKnownSeason = curS;
    if (!cfg.enabled) return;
    var sm = getSeasonMeta();
    if (cfg.syncWorldWithSeason) {
      cfg.world = sm.worldPair;
      if (cfg.autoDuoByWorld) cfg.calDuo = getWorld(cfg.world).duo.slice();
      saveCfg();
      applyState(true);
    } else {
      updateSwitcherVisuals();
      ensureCalendarDecor();
      renderMainMascot();
    }
  }
  var seasonAttrObs = new MutationObserver(handleSeasonChange);
  seasonAttrObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-season'] });
  document.addEventListener('click', function (e) {
    if (!cfg.enabled) return;
    var btn = e.target && e.target.closest ? e.target.closest('.top-bar button, #sdControlModal button, #sdCornerDock button') : null;
    if (btn) setTimeout(handleSeasonChange, 120);
  }, { passive: true });

  window.addEventListener('resize', resizeCanvases, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = document.getElementById('sekaiHubModal');
      if (m) m.classList.remove('open');
      if (stampMode) { stampMode = false; renderStampPaintBar(); }
    }
  });

  window.InkDaySekai = {
    version: '3.0-complete',
    openHub: openHub,
    openDuo: function () { openHub('duo'); },
    openWardrobe: function () { openHub('wardrobe'); },
    toggle: function (v) { cfg.enabled = typeof v === 'boolean' ? v : !cfg.enabled; saveCfg(); applyState(cfg.enabled); }
  };

  function boot() {
    injectStyles();
    applyState(false);
    setTimeout(function () { ensureDualSwitcher(); ensureCalendarDecor(); syncTrayAndDock(); applyCalendarStamps(); }, 500);
    setTimeout(function () { syncTrayAndDock(); applyCalendarStamps(); }, 1800);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
