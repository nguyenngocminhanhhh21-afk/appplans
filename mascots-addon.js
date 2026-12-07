/* =====================================================================
   INKDAY ADD-ON: CHUỖI LÊN LỊCH + BÉ HẢI CẨU MÚP (12 BỘ) + THỎ LOLITA
   Tự động nối vào index.html mà không cần sửa code gốc.
   ===================================================================== */
(function () {
  if (window.__INKDAY_MASCOTS_ADDON_LOADED__) return;
  if (typeof state === 'undefined' || typeof renderAll !== 'function') return;
  window.__INKDAY_MASCOTS_ADDON_LOADED__ = true;

  /* -------------------------------------------------
     0. HÀM BỌC AN TOÀN (TRÁNH CRASH NẾU THIẾU HÀM GỐC)
     ------------------------------------------------- */
  const safeSave = () => { if (typeof saveState === 'function') saveState(); };
  const safeSound = (name) => { if (typeof playSound === 'function') playSound(name); };
  const safeToast = (msg) => { if (typeof showToast === 'function') showToast(msg); };
  const safeSpeech = (msg) => { if (typeof setMascotSpeech === 'function') setMascotSpeech(msg); };
  const safeBurst = (x, y, big) => { if (typeof spawnDoodleBurst === 'function') spawnDoodleBurst(x, y, big); };
  const safeOpenModal = (id) => { if (typeof openModal === 'function') openModal(id); };
  const safePick = (arr) => {
    if (!Array.isArray(arr) || !arr.length) return '';
    if (typeof pickRandom === 'function') return pickRandom(arr);
    return arr[Math.floor(Math.random() * arr.length)];
  };
  const safeFormatDateKey = (d) => {
    if (typeof formatDateKey === 'function') return formatDateKey(d);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  /* -------------------------------------------------
     1. TIÊM CSS RIÊNG CHO TỦ ĐỒ MỚI & NÚT ĐỔI LINH VẬT
     ------------------------------------------------- */
  if (!document.getElementById('inkdayMascotsAddonCss')) {
    const addonCss = document.createElement('style');
    addonCss.id = 'inkdayMascotsAddonCss';
    addonCss.textContent = `
      .streak-badge {
        background: var(--accent-1) !important;
        color: var(--btn-text) !important;
        cursor: pointer;
      }
      .mascot-switch-row {
        display: flex;
        gap: 6px;
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1.8px dashed var(--dot-color);
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
      }
      .mascot-pill-btn {
        font-family: var(--font-hand);
        font-size: 12px;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 14px;
        border: 1.8px solid var(--ink);
        background: var(--surface-soft);
        color: var(--ink);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        transition: transform 0.14s ease;
      }
      .mascot-pill-btn:active {
        transform: scale(0.96);
      }
      [data-theme="electric-tundra"] .mascot-pill-btn {
        border-color: #00FFFF;
      }
      .mascot-pill-btn.active {
        background: var(--accent-3);
        color: var(--badge-text);
        box-shadow: 2px 2px 0px var(--shadow-color);
      }
      .mascot-pill-btn.locked {
        opacity: 0.65;
        border-style: dashed;
      }
      .shop-tabs {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }
      .shop-tab-btn {
        flex: 1;
        padding: 8px 10px;
        font-size: 13.5px;
      }
      .shop-tab-btn.active {
        background: var(--accent-1);
        color: var(--btn-text);
      }
      .shop-subfilters {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }
      .shop-filter-chip {
        font-family: var(--font-hand);
        font-size: 12px;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 12px;
        border: 1.8px solid var(--ink);
        background: var(--surface-soft);
        color: var(--ink);
        cursor: pointer;
      }
      [data-theme="electric-tundra"] .shop-filter-chip {
        border-color: rgba(0, 255, 255, 0.7);
      }
      .shop-filter-chip.active {
        background: var(--accent-3);
        color: var(--badge-text);
        box-shadow: 2px 2px 0px var(--shadow-color);
      }
      .shop-section-banner {
        grid-column: 1 / -1;
        padding: 9px 11px;
        border: 2px dashed var(--accent-1);
        border-radius: 14px;
        background: var(--surface-soft);
        font-family: var(--font-hand);
        font-size: 13px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 4px;
      }
      .shop-locked-box {
        grid-column: 1 / -1;
        text-align: center;
        padding: 20px 14px;
        border: 2.2px dashed var(--ink);
        border-radius: 18px;
        background: var(--surface-soft);
        font-family: var(--font-hand);
      }
      [data-theme="electric-tundra"] .shop-locked-box {
        border-color: #00FFFF;
      }
      .streak-progress-bar {
        width: 100%;
        height: 11px;
        border-radius: 99px;
        border: 2px solid var(--ink);
        background: var(--surface);
        overflow: hidden;
        margin: 8px 0 4px;
      }
      [data-theme="electric-tundra"] .streak-progress-bar {
        border-color: #00FFFF;
      }
      .streak-progress-fill {
        height: 100%;
        background: linear-gradient(90deg, var(--accent-1), var(--accent-3));
        transition: width 0.35s ease;
      }
      .item-tag-mini {
        font-size: 10.5px;
        font-family: var(--font-hand);
        font-weight: 700;
        padding: 1px 7px;
        border-radius: 8px;
        border: 1.3px solid var(--ink);
        background: var(--surface);
        color: var(--ink);
      }
    `;
    document.head.appendChild(addonCss);
  }

  /* -------------------------------------------------
     2. DỮ LIỆU TỦ ĐỒ MỚI (THỎ LOLITA & 12 BỘ HẢI CẨU)
     ------------------------------------------------- */
  const BUNNY_LOLITA_ITEMS = [
    { id: 'lolita-bonnet', name: 'Mũ Bonnet Ren Hồng', price: 45, icon: '🎀', tag: 'Sweet Lolita' },
    { id: 'lolita-maid', name: 'Băng Đô Ren Tiểu Thư', price: 55, icon: '🧁', tag: 'Maid Cute' },
    { id: 'lolita-strawberry', name: 'Váy Dâu Kem Ngọt Ngào', price: 65, icon: '🍓', tag: 'Strawberry' },
    { id: 'lolita-gothic', name: 'Gothic Lolita Trăng Đen', price: 75, icon: '🦇', tag: 'Gothic' },
    { id: 'lolita-angel', name: 'Thiên Thần Kẹo Bông', price: 85, icon: '🪽', tag: 'Angelcore' },
    { id: 'lolita-tiara', name: 'Công Chúa Ngọc Trai', price: 95, icon: '💎', tag: 'Princess' }
  ];

  const SEAL_ITEMS = [
    { id: 'seal-none', name: 'Múp Míp Nguyên Bản', price: 0, icon: '🦭', vibe: 'cute', tag: 'Đáng yêu' },
    { id: 'seal-bow', name: 'Nơ Hồng Tiểu Thư', price: 25, icon: '🎀', vibe: 'cute', tag: 'Đáng yêu' },
    { id: 'seal-strawberry', name: 'Mũ Dâu Tây Chín Mọng', price: 35, icon: '🍓', vibe: 'cute', tag: 'Đáng yêu' },
    { id: 'seal-ducky', name: 'Phao Vịt Vàng Tập Bơi', price: 45, icon: '🐥', vibe: 'cute', tag: 'Đáng yêu' },
    { id: 'seal-towel', name: 'Khăn Xông Hơi Dưa Leo', price: 55, icon: '🥒', vibe: 'cute', tag: 'Chill xỉu' },

    { id: 'seal-beanie', name: 'Mũ Len Y2K & Tai Nghe', price: 50, icon: '🎧', vibe: 'edgy', tag: 'Cá tính' },
    { id: 'seal-punk', name: 'Vòng Xích Phố Siêu Ngầu', price: 65, icon: '⛓️', vibe: 'edgy', tag: 'Cá tính' },
    { id: 'seal-cyber', name: 'Kính LED Cyberpunk', price: 75, icon: '⚡', vibe: 'edgy', tag: 'Cá tính' },

    { id: 'seal-fish', name: 'Ngậm Cá Hồi Chảnh Cún', price: 40, icon: '🐟', vibe: 'meme', tag: 'Bẩn bựa' },
    { id: 'seal-toilet', name: 'Đội Cuộn Giấy Cạn Lời', price: 50, icon: '🧻', vibe: 'meme', tag: 'Bẩn bựa' },
    { id: 'seal-clown', name: 'Hề Chạy Deadline', price: 55, icon: '🤡', vibe: 'meme', tag: 'Bẩn bựa' },
    { id: 'seal-box', name: 'Hải Cẩu Thùng Carton', price: 60, icon: '📦', vibe: 'meme', tag: 'Bẩn bựa' }
  ];

  const SEAL_DIALOGUES = {
    soft: {
      poke: [
        'Bụng tui mềm lắm, chọt nhẹ thôi nhột xỉu nè 🦭✨',
        'Vỗ bụng *bạch bạch* cổ vũ bạn chạy hết plan hôm nay nha!',
        'Xong việc mình đi ăn cá hồi... à nhầm đi uống matcha hen 🍵'
      ],
      done: [
        'Ụt ịt giỏi quá trời! Hải Cẩu lăn 3 vòng ăn mừng nè 🦭🌟',
        'Xong 1 việc rồi, vỗ tay *độp độp* khen bạn nức nở!'
      ]
    },
    spicy: {
      poke: [
        'Mỡ tui hơi dày nhưng không phải để bạn chọt né deadline nha má 🦭😤',
        'Nhìn tui lăn trên băng còn nhanh hơn tốc độ bạn làm bài đó.',
        'Muốn tui mặc đồ hề chung hay chịu vô tick việc đây?'
      ],
      done: [
        'Ủa xong thật hả? Hải Cẩu sốc ngang luôn đó, giữ chuỗi nha! 🔥',
        'Đỉnh nha! Tưởng nằm ườn chung với tui luôn rồi chứ 🦭'
      ]
    }
  };

  let activeShopTab = 'bunny';
  let activeSealFilter = 'all';

  /* -------------------------------------------------
     3. KHỞI TẠO & TÍNH CHUỖI NGÀY TỰ LÊN LỊCH
     ------------------------------------------------- */
  function ensureAddonState() {
    if (!Array.isArray(state.planLogDates)) state.planLogDates = [];
    if (typeof state.maxStreak !== 'number' || Number.isNaN(state.maxStreak)) state.maxStreak = 0;
    if (typeof state.testStreakBonus !== 'number' || Number.isNaN(state.testStreakBonus)) state.testStreakBonus = 0;
    if (!state.activeMascot) state.activeMascot = 'bunny';
    if (!Array.isArray(state.sealOwned)) state.sealOwned = ['seal-none'];
    if (!state.sealEquipped) state.sealEquipped = 'seal-none';
    if (!Array.isArray(state.ownedAccessories)) state.ownedAccessories = ['none'];
    if (typeof state.coins !== 'number' || Number.isNaN(state.coins)) state.coins = 0;
  }

  function parseDateKeyToNoon(key) {
    if (typeof key !== 'string') return null;
    const m = key.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0, 0);
  }

  function computeRealStreak() {
    ensureAddonState();
    const dateSet = new Set(state.planLogDates);
    if (dateSet.size === 0) return 0;

    const now = new Date();
    now.setHours(12, 0, 0, 0);
    const todayStr = safeFormatDateKey(now);

    const yest = new Date(now);
    yest.setDate(yest.getDate() - 1);
    const yestStr = safeFormatDateKey(yest);

    let cursor = dateSet.has(todayStr) ? new Date(now) : (dateSet.has(yestStr) ? yest : null);
    if (!cursor) return 0;

    let count = 0;
    while (dateSet.has(safeFormatDateKey(cursor))) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  function computeRealBestStreak() {
    ensureAddonState();
    const uniqueDates = Array.from(new Set(state.planLogDates))
      .map(parseDateKeyToNoon)
      .filter(Boolean)
      .sort((a, b) => a - b);

    if (uniqueDates.length === 0) return computeRealStreak();

    let best = 1;
    let run = 1;
    for (let i = 1; i < uniqueDates.length; i++) {
      const diffDays = Math.round((uniqueDates[i] - uniqueDates[i - 1]) / 86400000);
      if (diffDays === 1) {
        run++;
        if (run > best) best = run;
      } else if (diffDays > 1) {
        run = 1;
      }
    }
    return Math.max(best, computeRealStreak());
  }

  function getCurrentStreak() {
    return computeRealStreak() + (state.testStreakBonus || 0);
  }

  function getBestStreak() {
    const cur = getCurrentStreak();
    if (cur > state.maxStreak) state.maxStreak = cur;
    return state.maxStreak;
  }

  function isSealUnlocked() {
    return getBestStreak() >= 7;
  }

  function isLolitaUnlocked() {
    return getBestStreak() >= 15;
  }

  function recordPlanningToday() {
    ensureAddonState();
    const prevBest = getBestStreak();
    const todayStr = safeFormatDateKey(new Date());

    if (!state.planLogDates.includes(todayStr)) {
      state.planLogDates.push(todayStr);
    }

    const newBest = getBestStreak();
    safeSave();
    checkUnlockCelebration(prevBest, newBest);
  }

  function checkUnlockCelebration(prevBest, newBest) {
    if (prevBest < 7 && newBest >= 7) {
      safeSound('boss');
      safeBurst(window.innerWidth / 2, window.innerHeight / 3, true);
      safeToast('🎉 CHUỖI 7 NGÀY! Đã mở khóa Bé Hải Cẩu Múp & 12 bộ đồ!');
      safeSpeech('Ụt ịt! Bạn giữ chuỗi 7 ngày đỉnh quá, Bé Hải Cẩu đã nhập hội! 🦭✨');
    } else if (prevBest < 15 && newBest >= 15) {
      safeSound('boss');
      safeBurst(window.innerWidth / 2, window.innerHeight / 3, true);
      safeToast('🎀 CHUỖI 15 NGÀY! Mở khóa BST Lolita Siêu Cấp cho Bé Thỏ!');
      safeSpeech('15 ngày liên tục luôn!! Mở ngay Tủ Thỏ thử mấy bộ Lolita siêu cấp nha 🎀✨');
    }
  }

  /* -------------------------------------------------
     4. ĐỒ LOLITA CHO BÉ THỎ (SVG ĐÈ LÊN BÉ THỎ CŨ)
     ------------------------------------------------- */
  function getBunnyLolitaSvg(acc) {
    if (acc === 'lolita-bonnet') {
      return `
        <path d="M24 38 C24 14 78 14 78 38 C70 28 32 28 24 38 Z" fill="#FFB3D9" stroke="#221A26" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M26 36 Q32 30 38 35 Q45 29 52 34 Q59 29 66 35 Q72 30 76 36" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M27 38 Q22 52 25 62" stroke="#EC2B7A" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M74 38 Q79 52 76 62" stroke="#EC2B7A" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="27" cy="39" r="3.5" fill="#EC2B7A" stroke="#221A26" stroke-width="1.6"/>
        <circle cx="74" cy="39" r="3.5" fill="#EC2B7A" stroke="#221A26" stroke-width="1.6"/>`;
    }
    if (acc === 'lolita-maid') {
      return `
        <path d="M30 32 Q36 22 43 28 Q50 18 57 28 Q64 22 70 32" fill="#FFFFFF" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M32 32 Q50 26 68 32" stroke="#FE7BBF" stroke-width="2.5" fill="none"/>
        <path d="M36 74 Q42 82 48 75 Q55 83 62 75 Q68 81 71 74" fill="#FFFFFF" stroke="#221A26" stroke-width="2"/>
        <polygon points="48,76 55,79 48,83" fill="#EC2B7A" stroke="#221A26" stroke-width="1.5"/>
        <polygon points="62,76 55,79 62,83" fill="#EC2B7A" stroke="#221A26" stroke-width="1.5"/>
        <circle cx="55" cy="79" r="2.6" fill="#FF77AD" stroke="#221A26" stroke-width="1.4"/>`;
    }
    if (acc === 'lolita-strawberry') {
      return `
        <path d="M33 73 Q55 88 76 73 L72 84 Q55 92 38 84 Z" fill="#FF77AD" stroke="#221A26" stroke-width="2.2"/>
        <circle cx="44" cy="80" r="2" fill="#FFFFFF"/>
        <circle cx="55" cy="83" r="2" fill="#FFFFFF"/>
        <circle cx="66" cy="80" r="2" fill="#FFFFFF"/>
        <path d="M63 23 C63 18 71 18 71 23 C71 29 67 32 67 32 C67 32 63 29 63 23 Z" fill="#FF3B6B" stroke="#221A26" stroke-width="1.8"/>
        <path d="M64 19 L67 22 L70 19" stroke="#52C41A" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="76" r="3" fill="#FFFFFF" stroke="#221A26" stroke-width="1.4"/>
        <circle cx="60" cy="76" r="3" fill="#FFFFFF" stroke="#221A26" stroke-width="1.4"/>`;
    }
    if (acc === 'lolita-gothic') {
      return `
        <g transform="translate(34, 16) rotate(-18)">
          <ellipse cx="0" cy="7" rx="13" ry="3.8" fill="#221A26" stroke="#C084FC" stroke-width="1.6"/>
          <rect x="-8" y="-6" width="16" height="13" rx="3" fill="#221A26" stroke="#C084FC" stroke-width="1.6"/>
          <rect x="-8" y="2" width="16" height="3.5" fill="#9333EA"/>
          <circle cx="6" cy="4" r="3.2" fill="#EC2B7A" stroke="#221A26" stroke-width="1.2"/>
        </g>
        <path d="M37 74 Q55 81 73 74" stroke="#221A26" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M56 76 A4.5 4.5 0 1 0 56 85 A3.2 3.2 0 1 1 56 76 Z" fill="#EEF660" stroke="#221A26" stroke-width="1.3"/>`;
    }
    if (acc === 'lolita-angel') {
      return `
        <ellipse cx="52" cy="10" rx="14" ry="4" fill="none" stroke="#EEF660" stroke-width="3.2"/>
        <ellipse cx="52" cy="10" rx="14" ry="4" fill="none" stroke="#221A26" stroke-width="1.2" stroke-dasharray="3 2"/>
        <path d="M23 58 C9 46 6 62 16 68 C10 72 16 79 25 71 Z" fill="#FFFFFF" stroke="#00B2D7" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M79 58 C93 46 96 62 86 68 C92 72 86 79 77 71 Z" fill="#FFFFFF" stroke="#00B2D7" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="47,76 55,80 47,84" fill="#93E5FF" stroke="#221A26" stroke-width="1.6"/>
        <polygon points="63,76 55,80 63,84" fill="#93E5FF" stroke="#221A26" stroke-width="1.6"/>
        <circle cx="55" cy="80" r="2.6" fill="#FFFFFF" stroke="#221A26" stroke-width="1.5"/>`;
    }
    if (acc === 'lolita-tiara') {
      return `
        <path d="M38 26 L42 15 L48 21 L54 11 L60 21 L66 15 L69 26 Z" fill="#FFF0F6" stroke="#EC2B7A" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="54" cy="10" r="2.8" fill="#FE7BBF" stroke="#221A26" stroke-width="1.3"/>
        <circle cx="42" cy="14" r="2.2" fill="#FFFFFF" stroke="#221A26" stroke-width="1.2"/>
        <circle cx="66" cy="14" r="2.2" fill="#FFFFFF" stroke="#221A26" stroke-width="1.2"/>
        <circle cx="43" cy="77" r="2.8" fill="#FFFFFF" stroke="#221A26" stroke-width="1.3"/>
        <circle cx="49" cy="79" r="2.8" fill="#FFFFFF" stroke="#221A26" stroke-width="1.3"/>
        <circle cx="55" cy="80" r="3.2" fill="#FE7BBF" stroke="#221A26" stroke-width="1.3"/>
        <circle cx="61" cy="79" r="2.8" fill="#FFFFFF" stroke="#221A26" stroke-width="1.3"/>
        <circle cx="67" cy="77" r="2.8" fill="#FFFFFF" stroke="#221A26" stroke-width="1.3"/>`;
    }
    return '';
  }

  /* -------------------------------------------------
     5. VẼ BÉ HẢI CẨU MÚP SVG + 12 BỘ ĐỒ RIÊNG
     ------------------------------------------------- */
  function getSealOutfitSvg(outfit) {
    switch (outfit) {
      case 'seal-bow':
        return `
          <g transform="translate(50, 26)">
            <path d="M0 0 C-10 -9 -17 4 -12 8 C-7 11 -2 4 0 2 Z" fill="#FE7BBF" stroke="#221A26" stroke-width="2"/>
            <path d="M0 0 C10 -9 17 4 12 8 C7 11 2 4 0 2 Z" fill="#FE7BBF" stroke="#221A26" stroke-width="2"/>
            <circle cx="0" cy="2" r="3.5" fill="#EC2B7A" stroke="#221A26" stroke-width="1.8"/>
          </g>`;
      case 'seal-strawberry':
        return `
          <path d="M27 37 C27 14 73 14 73 37 Q50 31 27 37 Z" fill="#FF3B6B" stroke="#221A26" stroke-width="2.5"/>
          <circle cx="38" cy="28" r="1.6" fill="#EEF660"/>
          <circle cx="50" cy="24" r="1.6" fill="#EEF660"/>
          <circle cx="62" cy="28" r="1.6" fill="#EEF660"/>
          <path d="M42 18 L50 22 L58 18 L54 12 L50 16 L46 12 Z" fill="#70E000" stroke="#221A26" stroke-width="1.8" stroke-linejoin="round"/>`;
      case 'seal-ducky':
        return `
          <ellipse cx="50" cy="71" rx="34" ry="12" fill="#EEF660" stroke="#221A26" stroke-width="2.6"/>
          <ellipse cx="50" cy="71" rx="22" ry="6" fill="#F2F9FF" stroke="#221A26" stroke-width="2"/>
          <circle cx="21" cy="61" r="7" fill="#EEF660" stroke="#221A26" stroke-width="2.2"/>
          <polygon points="14,61 9,63 14,65" fill="#FF7A00" stroke="#221A26" stroke-width="1.5"/>
          <circle cx="19" cy="59.5" r="1.5" fill="#221A26"/>`;
      case 'seal-towel':
        return `
          <path d="M28 34 Q50 18 72 34" fill="#FFFDF5" stroke="#221A26" stroke-width="3"/>
          <circle cx="25" cy="34" r="9" fill="#FFFDF5" stroke="#221A26" stroke-width="2.4"/>
          <circle cx="75" cy="34" r="9" fill="#FFFDF5" stroke="#221A26" stroke-width="2.4"/>
          <circle cx="37" cy="46" r="6" fill="#A7F432" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="37" cy="46" r="2.2" fill="#E9FFCE"/>
          <circle cx="63" cy="46" r="6" fill="#A7F432" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="63" cy="46" r="2.2" fill="#E9FFCE"/>`;
      case 'seal-beanie':
        return `
          <path d="M27 36 C28 15 72 15 73 36 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="2.5"/>
          <rect x="25" y="31" width="50" height="8" rx="4" fill="#CEFF32" stroke="#221A26" stroke-width="2.2"/>
          <rect x="17" y="42" width="8" height="16" rx="4" fill="#00FFFF" stroke="#221A26" stroke-width="2.2"/>
          <rect x="75" y="42" width="8" height="16" rx="4" fill="#00FFFF" stroke="#221A26" stroke-width="2.2"/>`;
      case 'seal-punk':
        return `
          <polygon points="29,42 47,44 45,52 31,51" fill="#221A26" stroke="#CEFF32" stroke-width="1.8"/>
          <polygon points="71,42 53,44 55,52 69,51" fill="#221A26" stroke="#CEFF32" stroke-width="1.8"/>
          <line x1="47" y1="46" x2="53" y2="46" stroke="#CEFF32" stroke-width="2.2"/>
          <path d="M30 66 Q50 78 70 66" fill="none" stroke="#FACC15" stroke-width="5.5" stroke-dasharray="6 3" stroke-linecap="round"/>
          <path d="M30 66 Q50 78 70 66" fill="none" stroke="#221A26" stroke-width="1.5" stroke-dasharray="6 3"/>
          <circle cx="50" cy="77" r="5" fill="#FACC15" stroke="#221A26" stroke-width="1.8"/>`;
      case 'seal-cyber':
        return `
          <rect x="27" y="40" width="46" height="12" rx="6" fill="#050A30" stroke="#00FFFF" stroke-width="2.4"/>
          <line x1="33" y1="46" x2="67" y2="46" stroke="#EC2B7A" stroke-width="3" stroke-linecap="round"/>
          <path d="M72 22 L66 32 L72 32 L68 41" fill="none" stroke="#CEFF32" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
      case 'seal-fish':
        return `
          <g transform="translate(54, 57) rotate(12)">
            <ellipse cx="14" cy="0" rx="14" ry="7" fill="#00B2D7" stroke="#221A26" stroke-width="2.2"/>
            <polygon points="26,0 35,-7 35,7" fill="#00B2D7" stroke="#221A26" stroke-width="2"/>
            <circle cx="7" cy="-1.5" r="2" fill="#FFFFFF"/>
            <circle cx="7" cy="-1.5" r="1" fill="#221A26"/>
            <path d="M13 -4 Q16 0 13 4" stroke="#FFFFFF" stroke-width="1.6" fill="none"/>
          </g>`;
      case 'seal-toilet':
        return `
          <g transform="translate(50, 19)">
            <rect x="-11" y="-11" width="22" height="17" rx="3" fill="#FFFFFF" stroke="#221A26" stroke-width="2.2"/>
            <ellipse cx="0" cy="-11" rx="11" ry="3.8" fill="#F1F5F9" stroke="#221A26" stroke-width="2"/>
            <ellipse cx="0" cy="-11" rx="3.8" ry="1.5" fill="#94A3B8"/>
            <path d="M11 -6 L17 -4 L16 11 L10 9" fill="#FFFFFF" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          </g>`;
      case 'seal-clown':
        return `
          <circle cx="26" cy="34" r="9" fill="#EC2B7A" stroke="#221A26" stroke-width="2"/>
          <circle cx="74" cy="34" r="9" fill="#00B2D7" stroke="#221A26" stroke-width="2"/>
          <circle cx="34" cy="24" r="8" fill="#EEF660" stroke="#221A26" stroke-width="2"/>
          <circle cx="66" cy="24" r="8" fill="#A7F432" stroke="#221A26" stroke-width="2"/>
          <circle cx="50" cy="51" r="6.2" fill="#FF2A54" stroke="#221A26" stroke-width="2"/>
          <circle cx="48" cy="49" r="1.8" fill="#FFFFFF"/>`;
      case 'seal-box':
        return `
          <rect x="20" y="61" width="60" height="27" rx="3" fill="#D9A066" stroke="#221A26" stroke-width="2.6"/>
          <polygon points="20,61 12,54 36,54 44,61" fill="#E6B88A" stroke="#221A26" stroke-width="2.2"/>
          <polygon points="80,61 88,54 64,54 56,61" fill="#E6B88A" stroke="#221A26" stroke-width="2.2"/>
          <text x="50" y="79" text-anchor="middle" font-family="var(--font-hand), Mali, sans-serif" font-weight="700" font-size="12" fill="#221A26">ĐÓI 🐟</text>`;
      default:
        return '';
    }
  }

  function renderSealSvg(mood) {
    let face = `
      <circle cx="37" cy="46" r="3.1" fill="#221A26"/>
      <circle cx="36" cy="44.8" r="1.1" fill="#FFFFFF"/>
      <circle cx="63" cy="46" r="3.1" fill="#221A26"/>
      <circle cx="62" cy="44.8" r="1.1" fill="#FFFFFF"/>
      <ellipse cx="50" cy="51" rx="4.2" ry="2.8" fill="#221A26"/>
      <path d="M43 56 Q46.5 60 50 56 Q53.5 60 57 56" stroke="#221A26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="30" cy="52" rx="4.8" ry="2.6" fill="#FE7BBF" opacity="0.75"/>
      <ellipse cx="70" cy="52" rx="4.8" ry="2.6" fill="#FE7BBF" opacity="0.75"/>`;

    if (mood === 'happy') {
      face = `
        <path d="M33 46 Q37 41 41 46" stroke="#221A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M59 46 Q63 41 67 46" stroke="#221A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <ellipse cx="50" cy="50.5" rx="4" ry="2.6" fill="#221A26"/>
        <path d="M43 55 Q50 63 57 55" stroke="#221A26" stroke-width="2.4" fill="#FE7BBF" stroke-linecap="round"/>
        <ellipse cx="29" cy="52" rx="5.2" ry="2.8" fill="#EC2B7A" opacity="0.55"/>
        <ellipse cx="71" cy="52" rx="5.2" ry="2.8" fill="#EC2B7A" opacity="0.55"/>`;
    } else if (mood === 'sulk') {
      face = `
        <path d="M33 43 L41 46" stroke="#221A26" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M67 43 L59 46" stroke="#221A26" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="37" cy="48" r="2.4" fill="#221A26"/>
        <circle cx="63" cy="48" r="2.4" fill="#221A26"/>
        <ellipse cx="50" cy="51.5" rx="3.8" ry="2.4" fill="#221A26"/>
        <path d="M44 59 Q50 54 56 59" stroke="#221A26" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    } else if (mood === 'sweat') {
      face = `
        <circle cx="37" cy="46" r="3" fill="#221A26"/>
        <circle cx="63" cy="46" r="3" fill="#221A26"/>
        <ellipse cx="50" cy="51" rx="3.8" ry="2.4" fill="#221A26"/>
        <ellipse cx="50" cy="58" rx="4.5" ry="3" fill="none" stroke="#221A26" stroke-width="2.3"/>
        <path d="M77 35 C77 35 82 41 82 44 C82 47 79.5 49 77 49 C74.5 49 72 47 72 44 C72 41 77 35 77 35 Z" fill="#00FFFF" stroke="#221A26" stroke-width="2"/>`;
    } else if (mood === 'sleepy') {
      face = `
        <path d="M33 47 Q37 50 41 47" stroke="#221A26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M59 47 Q63 50 67 47" stroke="#221A26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <ellipse cx="50" cy="51" rx="3.6" ry="2.2" fill="#221A26"/>
        <circle cx="50" cy="57" r="2.6" fill="#FE7BBF" stroke="#221A26" stroke-width="1.7"/>
        <text x="72" y="30" font-family="var(--font-hand), Mali, sans-serif" font-weight="700" font-size="13" fill="var(--accent-1, #EC2B7A)">zZ</text>`;
    }

    const outfitSvg = getSealOutfitSvg(state.sealEquipped);

    return `
      <svg class="bunny-svg" id="bunnySvgEl" viewBox="0 0 100 100" fill="none">
        <path d="M50 26 C70 26 78 44 78 60 C87 58 92 66 86 73 C81 79 75 84 50 84 C26 84 18 72 21 56 C24 38 32 26 50 26 Z"
              fill="none" stroke="var(--bunny-aura, #FE7BBF)" stroke-width="8" stroke-linejoin="round" opacity="0.58"/>
        <path d="M75 68 C87 60 93 67 87 74 C92 79 84 85 73 79 Z"
              fill="#E8F6FF" stroke="var(--bunny-outline, #221A26)" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M50 26 C69 26 78 43 78 61 C78 78 67 85 49 85 C30 85 19 76 20 59 C21 41 31 26 50 26 Z"
              fill="#F2F9FF" stroke="var(--bunny-outline, #221A26)" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M23 64 C14 68 16 76 28 74" fill="#E8F6FF" stroke="var(--bunny-outline, #221A26)" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M64 68 C71 72 70 78 60 76" fill="#E8F6FF" stroke="var(--bunny-outline, #221A26)" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M25 51 L31 52 M25 56 L31 55" stroke="#221A26" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M75 51 L69 52 M75 56 L69 55" stroke="#221A26" stroke-width="1.8" stroke-linecap="round"/>
        ${face}
        ${outfitSvg}
      </svg>`;
  }

  /* -------------------------------------------------
     6. NÂNG CẤP RENDER MASCOT, THANH CHUỖI & TỦ ĐỒ
     ------------------------------------------------- */
  const origRenderBunnyMascot = window.renderBunnyMascot;
  const origRenderStatsAndTheme = window.renderStatsAndTheme;
  const origRenderAll = window.renderAll;

  function detectMood(forcedMood) {
    if (forcedMood) return forcedMood;
    const tasks = Array.isArray(state.tasks) ? state.tasks : [];
    const curDate = (typeof selectedDate !== 'undefined' && selectedDate)
      ? selectedDate
      : safeFormatDateKey(new Date());
    const tasksToday = tasks.filter(t => t.date === curDate);
    const pendingToday = tasksToday.filter(t => !t.done);
    const hasSulkTask = tasks.some(t => !t.done && (t.postponed || 0) >= 3);
    const energy = (state.energyByDate && state.energyByDate[curDate]) ?? 3;

    if (hasSulkTask) return 'sulk';
    if (energy === 1 && pendingToday.length > 3) return 'sweat';
    if (energy === 1) return 'sleepy';
    if (tasksToday.length > 0 && pendingToday.length === 0) return 'happy';
    return 'chill';
  }

  window.renderBunnyMascot = function (forcedMood = null) {
    ensureAddonState();
    const mood = detectMood(forcedMood);
    const host = document.getElementById('bunnySvgHost');

    if (typeof origRenderBunnyMascot === 'function') {
      origRenderBunnyMascot(forcedMood);
    }

    if (host) {
      if (state.activeMascot === 'seal' && isSealUnlocked()) {
        host.innerHTML = renderSealSvg(mood);
      } else {
        const lolitaSvg = getBunnyLolitaSvg(state.equippedAccessory);
        if (lolitaSvg && /<\/svg>/i.test(host.innerHTML)) {
          host.innerHTML = host.innerHTML.replace(/<\/svg>\s*$/i, `${lolitaSvg}</svg>`);
        }
      }
    }
    renderMascotSwitcherBar();
  };

  function renderMascotSwitcherBar() {
    const card = document.querySelector('.mascot-card');
    if (!card) return;
    let bar = document.getElementById('mascotSwitchRow');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'mascotSwitchRow';
      bar.className = 'mascot-switch-row';
      card.appendChild(bar);
    }

    const curStreak = getCurrentStreak();
    const best = getBestStreak();
    const sealOpen = isSealUnlocked();
    const lolitaOpen = isLolitaUnlocked();

    bar.innerHTML = `
      <div style="display:flex; gap:6px; align-items:center;">
        <button type="button" class="mascot-pill-btn ${state.activeMascot === 'bunny' ? 'active' : ''}" id="swBunny">
          🐰 Bé Thỏ
        </button>
        <button type="button" class="mascot-pill-btn ${state.activeMascot === 'seal' ? 'active' : ''} ${sealOpen ? '' : 'locked'}" id="swSeal">
          ${sealOpen ? '🦭 Hải Cẩu' : `🔒 Hải Cẩu (${Math.min(best, 7)}/7 ngày)`}
        </button>
      </div>
      <span style="font-family:var(--font-hand); font-size:11.5px; color:var(--ink-muted); font-weight:700;">
        ${lolitaOpen ? '🎀 Đã mở Lolita' : `🎀 Lolita: ${Math.min(best, 15)}/15 ngày`}
      </span>
    `;

    bar.querySelector('#swBunny').addEventListener('click', () => {
      state.activeMascot = 'bunny';
      safeSound('tap');
      safeSave();
      window.renderBunnyMascot('happy');
      safeSpeech('Bé Thỏ quay lại trực ban rồi nè! 🐰✨');
    });

    bar.querySelector('#swSeal').addEventListener('click', () => {
      if (!sealOpen) {
        safeToast(`Lên lịch liên tục 7 ngày để mở Bé Hải Cẩu nha! (Hiện tại: ${curStreak}/7)`);
        return;
      }
      state.activeMascot = 'seal';
      safeSound('check');
      safeSave();
      window.renderBunnyMascot('happy');
      safeSpeech('Ụt ịt! Bé Hải Cẩu múp míp sẵn sàng quẩy plan cùng bạn! 🦭✨');
    });
  }

  window.renderStatsAndTheme = function () {
    ensureAddonState();
    if (typeof origRenderStatsAndTheme === 'function') {
      origRenderStatsAndTheme();
    }

    const pillsWrap = document.querySelector('.rpg-pills');
    if (pillsWrap) {
      let streakPill = document.getElementById('streakPill');
      if (!streakPill) {
        streakPill = document.createElement('button');
        streakPill.type = 'button';
        streakPill.id = 'streakPill';
        streakPill.className = 'stat-badge streak-badge';
        streakPill.title = 'Chuỗi ngày tự lên lịch';
        streakPill.addEventListener('click', () => {
          activeShopTab = isSealUnlocked() ? 'seal' : 'bunny';
          window.renderShop();
          safeOpenModal('shopModal');
        });
        pillsWrap.prepend(streakPill);
      }
      streakPill.innerHTML = `🔥 ${getCurrentStreak()} ngày`;
    }
  };

  window.renderShop = function () {
    ensureAddonState();
    const modalSheet = document.querySelector('#shopModal .modal-sheet');
    const grid = document.getElementById('shopGrid');
    const titleEl = document.querySelector('#shopModal .modal-title');
    if (!modalSheet || !grid) return;

    if (titleEl) {
      titleEl.innerHTML = `🎀 Tủ đồ Linh vật (<span id="shopCoins">${state.coins}</span> xu)`;
    }

    let tabBar = document.getElementById('addonShopTabs');
    if (!tabBar) {
      tabBar = document.createElement('div');
      tabBar.id = 'addonShopTabs';
      tabBar.className = 'shop-tabs';
      grid.parentNode.insertBefore(tabBar, grid);
    }

    const best = getBestStreak();
    const sealOpen = isSealUnlocked();
    const lolitaOpen = isLolitaUnlocked();

    tabBar.innerHTML = `
      <button type="button" class="sketch-btn shop-tab-btn ${activeShopTab === 'bunny' ? 'active' : ''}" data-tab="bunny">
        🐰 Bé Thỏ
      </button>
      <button type="button" class="sketch-btn shop-tab-btn ${activeShopTab === 'seal' ? 'active' : ''}" data-tab="seal">
        ${sealOpen ? '🦭 Hải Cẩu (12 bộ)' : `🔒 Hải Cẩu (${Math.min(best, 7)}/7)`}
      </button>
    `;

    tabBar.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        activeShopTab = btn.dataset.tab;
        safeSound('tap');
        window.renderShop();
      });
    });

    let filterBar = document.getElementById('addonSealFilters');
    if (!filterBar) {
      filterBar = document.createElement('div');
      filterBar.id = 'addonSealFilters';
      filterBar.className = 'shop-subfilters';
      grid.parentNode.insertBefore(filterBar, grid);
    }

    grid.innerHTML = '';

    /* ----- TAB 1: TỦ ĐỒ BÉ THỎ + BST LOLITA 15 NGÀY ----- */
    if (activeShopTab === 'bunny') {
      filterBar.style.display = 'none';

      const baseShopItems = (typeof SHOP_ITEMS !== 'undefined' && Array.isArray(SHOP_ITEMS)) ? SHOP_ITEMS : [];
      baseShopItems.forEach(item => {
        grid.appendChild(createShopCard(item, {
          owned: state.ownedAccessories.includes(item.id),
          equipped: state.equippedAccessory === item.id,
          onSelect: () => equipOrBuyBunnyItem(item)
        }));
      });

      const banner = document.createElement('div');
      banner.className = 'shop-section-banner';
      banner.innerHTML = `
        <span>🎀 BST Lolita Siêu Cấp (Chuỗi 15 ngày)</span>
        <span>${lolitaOpen ? '✨ ĐÃ MỞ' : `🔒 ${Math.min(best, 15)}/15`}</span>
      `;
      grid.appendChild(banner);

      if (!lolitaOpen) {
        const lockBox = document.createElement('div');
        lockBox.className = 'shop-locked-box';
        const pct = Math.min(100, Math.round((best / 15) * 100));
        lockBox.innerHTML = `
          <div style="font-size:28px;">🎀 🍓 🪽 💎</div>
          <div style="font-weight:700; margin-top:4px;">Giữ chuỗi lên lịch 15 ngày liên tục để mở 6 bộ Lolita siêu cấp cho Bé Thỏ!</div>
          <div class="streak-progress-bar"><div class="streak-progress-fill" style="width:${pct}%"></div></div>
          <div style="font-size:12px; color:var(--ink-muted);">Tiến độ hiện tại: <b>${best}/15 ngày</b></div>
        `;
        grid.appendChild(lockBox);
      } else {
        BUNNY_LOLITA_ITEMS.forEach(item => {
          grid.appendChild(createShopCard(item, {
            owned: state.ownedAccessories.includes(item.id),
            equipped: state.equippedAccessory === item.id,
            onSelect: () => equipOrBuyBunnyItem(item)
          }));
        });
      }
      return;
    }

    /* ----- TAB 2: TỦ ĐỒ BÉ HẢI CẨU MÚP (12 BỘ) ----- */
    if (!sealOpen) {
      filterBar.style.display = 'none';
      const pct = Math.min(100, Math.round((best / 7) * 100));
      grid.innerHTML = `
        <div class="shop-locked-box">
          <div style="font-size:44px; filter:grayscale(0.3);">🦭</div>
          <div style="font-size:16px; font-weight:700; margin-top:6px;">Bé Hải Cẩu Múp đang bơi tới!</div>
          <p style="font-size:13px; color:var(--ink-muted); margin:6px 0;">
            Giữ chuỗi tự lên lịch <b>7 ngày liên tục</b> để rước bé về cùng tủ đồ <b>12 bộ</b> từ đáng yêu, cá tính tới siêu bẩn bựa nha!
          </p>
          <div class="streak-progress-bar"><div class="streak-progress-fill" style="width:${pct}%"></div></div>
          <div style="font-size:12.5px;">Chuỗi cao nhất của bạn: <b>${best}/7 ngày</b></div>
        </div>`;
      return;
    }

    filterBar.style.display = 'flex';
    const filters = [
      { id: 'all', label: '✨ Tất cả (12)' },
      { id: 'cute', label: '🍓 Đáng yêu' },
      { id: 'edgy', label: '⚡ Cá tính' },
      { id: 'meme', label: '🤡 Bẩn bựa' }
    ];
    filterBar.innerHTML = filters.map(f => `
      <button type="button" class="shop-filter-chip ${activeSealFilter === f.id ? 'active' : ''}" data-f="${f.id}">${f.label}</button>
    `).join('');

    filterBar.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSealFilter = btn.dataset.f;
        safeSound('tap');
        window.renderShop();
      });
    });

    const filteredSeal = activeSealFilter === 'all'
      ? SEAL_ITEMS
      : SEAL_ITEMS.filter(i => i.vibe === activeSealFilter);

    filteredSeal.forEach(item => {
      grid.appendChild(createShopCard(item, {
        owned: state.sealOwned.includes(item.id),
        equipped: state.sealEquipped === item.id,
        onSelect: () => equipOrBuySealItem(item)
      }));
    });
  };

  function createShopCard(item, { owned, equipped, onSelect }) {
    const card = document.createElement('div');
    card.className = `shop-item ${equipped ? 'equipped' : ''}`;
    card.innerHTML = `
      <div style="font-size:28px;">${item.icon}</div>
      ${item.tag ? `<span class="item-tag-mini">${item.tag}</span>` : ''}
      <div style="font-family:var(--font-hand); font-weight:700; font-size:13px; line-height:1.25;">${item.name}</div>
      <button type="button" class="sketch-btn ${equipped ? '' : (owned ? 'secondary' : 'primary')}" style="width:100%; font-size:12px;">
        ${equipped ? '✓ Đang mặc' : (owned ? 'Mặc ngay' : `Mua (${item.price} xu)`)}
      </button>
    `;
    card.querySelector('button').addEventListener('click', onSelect);
    return card;
  }

  function equipOrBuyBunnyItem(item) {
    const owned = state.ownedAccessories.includes(item.id);
    if (owned) {
      state.activeMascot = 'bunny';
      state.equippedAccessory = item.id;
      safeSound('check');
      safeSave();
      window.renderShop();
      window.renderBunnyMascot('happy');
      safeToast(`Bé Thỏ đã diện: ${item.name}!`);
    } else if (state.coins >= item.price) {
      state.coins -= item.price;
      state.ownedAccessories.push(item.id);
      state.activeMascot = 'bunny';
      state.equippedAccessory = item.id;
      safeSound('boss');
      safeBurst(window.innerWidth / 2, window.innerHeight / 2, true);
      safeSave();
      window.renderAll();
      window.renderShop();
      safeToast(`Chốt đơn ${item.name} cho Bé Thỏ!`);
    } else {
      safeToast(`Thiếu ${item.price - state.coins} xu rồi, chạy thêm plan nha!`);
    }
  }

  function equipOrBuySealItem(item) {
    const owned = state.sealOwned.includes(item.id);
    if (owned) {
      state.activeMascot = 'seal';
      state.sealEquipped = item.id;
      safeSound('check');
      safeSave();
      window.renderShop();
      window.renderBunnyMascot('happy');
      safeToast(`Bé Hải Cẩu đã lên đồ: ${item.name}!`);
    } else if (state.coins >= item.price) {
      state.coins -= item.price;
      state.sealOwned.push(item.id);
      state.activeMascot = 'seal';
      state.sealEquipped = item.id;
      safeSound('boss');
      safeBurst(window.innerWidth / 2, window.innerHeight / 2, true);
      safeSave();
      window.renderAll();
      window.renderShop();
      safeToast(`Bé Hải Cẩu quẩy ngay bộ ${item.name}! 🦭`);
    } else {
      safeToast(`Thiếu ${item.price - state.coins} xu nữa mới rước được bộ này!`);
    }
  }

  let prevDoneCount = Array.isArray(state.tasks) ? state.tasks.filter(t => t.done).length : 0;

  window.renderAll = function () {
    ensureAddonState();
    if (typeof origRenderAll === 'function') {
      origRenderAll();
    }
    const curDoneCount = Array.isArray(state.tasks) ? state.tasks.filter(t => t.done).length : 0;
    if (curDoneCount > prevDoneCount && state.activeMascot === 'seal' && isSealUnlocked()) {
      const persona = state.persona || 'soft';
      const doneLines = SEAL_DIALOGUES[persona]?.done || SEAL_DIALOGUES.soft.done;
      safeSpeech(safePick(doneLines));
    }
    prevDoneCount = curDoneCount;
  };

  /* -------------------------------------------------
     7. GẮN HOOK SỰ KIỆN LÊN LỊCH, CHỌT HẢI CẨU & TEST
     ------------------------------------------------- */
  const formEl = document.getElementById('taskForm');
  if (formEl) {
    let taskCountBeforeSubmit = 0;
    formEl.addEventListener('submit', () => {
      taskCountBeforeSubmit = Array.isArray(state.tasks) ? state.tasks.length : 0;
    }, true);

    formEl.addEventListener('submit', () => {
      const currentCount = Array.isArray(state.tasks) ? state.tasks.length : 0;
      if (currentCount > taskCountBeforeSubmit) {
        recordPlanningToday();
        window.renderStatsAndTheme();
        renderMascotSwitcherBar();
      }
    });
  }

  const stageEl = document.getElementById('bunnyStage');
  if (stageEl) {
    stageEl.addEventListener('click', () => {
      if (state.activeMascot === 'seal' && isSealUnlocked()) {
        const persona = state.persona || 'soft';
        const list = SEAL_DIALOGUES[persona]?.poke || SEAL_DIALOGUES.soft.poke;
        safeSpeech(safePick(list));
      }
    });
  }

  // Phòng trường hợp nút mở Tủ đồ trong index.html giữ tham chiếu renderShop cũ
  const shopModalEl = document.getElementById('shopModal');
  if (shopModalEl && typeof MutationObserver !== 'undefined') {
    let wasShopOpen = false;
    const shopObs = new MutationObserver(() => {
      const isOpen = shopModalEl.classList.contains('open') ||
        shopModalEl.classList.contains('show') ||
        shopModalEl.classList.contains('active') ||
        shopModalEl.style.display === 'flex' ||
        shopModalEl.style.display === 'block';
      if (isOpen && !wasShopOpen) {
        window.renderShop();
      }
      wasShopOpen = isOpen;
    });
    shopObs.observe(shopModalEl, { attributes: true, attributeFilter: ['class', 'style'] });
  }

  const settingsSheet = document.querySelector('#settingsModal .modal-sheet');
  if (settingsSheet && !document.getElementById('addonDevStreakBox')) {
    const devBox = document.createElement('div');
    devBox.id = 'addonDevStreakBox';
    devBox.style.cssText = 'margin-top:14px; padding-top:12px; border-top:2px dashed var(--dot-color);';
    devBox.innerHTML = `
      <div style="font-family:var(--font-hand); font-weight:700; font-size:13.5px; margin-bottom:8px;">
        🧪 Test nhanh chuỗi mở khóa (Hải Cẩu 7 ngày & Lolita 15 ngày)
      </div>
      <div style="display:flex; gap:7px; flex-wrap:wrap;">
        <button type="button" class="sketch-btn secondary" id="btnTestStreakPlus" style="flex:1; font-size:12px;">+1 ngày chuỗi</button>
        <button type="button" class="sketch-btn" id="btnTestAddCoins" style="flex:1; font-size:12px;">+100 xu test đồ</button>
        <button type="button" class="sketch-btn" id="btnTestStreakReset" style="width:100%; font-size:12px;">↩️ Trả chuỗi về đúng thực tế</button>
      </div>
    `;
    settingsSheet.appendChild(devBox);

    devBox.querySelector('#btnTestStreakPlus').addEventListener('click', () => {
      const prev = getBestStreak();
      state.testStreakBonus = (state.testStreakBonus || 0) + 1;
      const nowBest = getBestStreak();
      safeSave();
      window.renderAll();
      checkUnlockCelebration(prev, nowBest);
      if (nowBest !== 7 && nowBest !== 15) {
        safeToast(`Chuỗi hiện tại: ${getCurrentStreak()} ngày 🔥`);
      }
    });

    devBox.querySelector('#btnTestAddCoins').addEventListener('click', () => {
      state.coins += 100;
      safeSound('check');
      safeSave();
      window.renderAll();
      safeToast('+100 xu để thử đồ Hải Cẩu & Lolita!');
    });

    devBox.querySelector('#btnTestStreakReset').addEventListener('click', () => {
      state.testStreakBonus = 0;
      state.maxStreak = computeRealBestStreak();
      if (!isSealUnlocked()) state.activeMascot = 'bunny';
      const isWearingLolita = BUNNY_LOLITA_ITEMS.some(i => i.id === state.equippedAccessory);
      if (!isLolitaUnlocked() && isWearingLolita) {
        state.equippedAccessory = 'none';
      }
      safeSave();
      window.renderAll();
      safeToast(`Đã trả về chuỗi thật (${getCurrentStreak()} ngày).`);
    });
  }

  // Khởi chạy hiển thị add-on ngay khi reload trang
  ensureAddonState();
  activeShopTab = (state.activeMascot === 'seal' && isSealUnlocked()) ? 'seal' : 'bunny';
  window.renderAll();
})();
