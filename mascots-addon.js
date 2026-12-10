/* =====================================================================
   INKDAY ADD-ON (V2): CHUỖI LÊN LỊCH
   - 7 ngày: Bé Hải Cẩu Múp (12 bộ: Đáng yêu / Cá tính / Bẩn bựa)
   - 15 ngày: BST Lolita Siêu Cấp cho Bé Thỏ (6 bộ)
   - 30 ngày: Bé Thiên Nga VIP Pro (10 bộ: Ballet / Trượt băng / Cổ điển)
   ===================================================================== */
(function () {
  if (typeof state === 'undefined' || typeof renderAll !== 'function') return;

  /* -------------------------------------------------
     1. TIÊM CSS CHO TỦ ĐỒ, ĐỔI LINH VẬT & HIỆU ỨNG THIÊN NGA
     ------------------------------------------------- */
  const addonCss = document.createElement('style');
  addonCss.textContent = `
    .streak-badge {
      background: var(--accent-1) !important;
      color: var(--btn-text) !important;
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
      font-size: 11.5px;
      font-weight: 700;
      padding: 4px 9px;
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
    [data-theme="electric-tundra"] .mascot-pill-btn {
      border-color: #00FFFF;
    }
    .mascot-pill-btn.active {
      background: var(--accent-3);
      color: var(--badge-text);
      box-shadow: 2px 2px 0px var(--shadow-color);
    }
    .mascot-pill-btn.vip-pill.active {
      background: linear-gradient(135deg, #FCE79D, #FE7BBF);
      color: #221A26;
    }
    .mascot-pill-btn.locked {
      opacity: 0.65;
      border-style: dashed;
    }
    .shop-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-bottom: 10px;
    }
    .shop-tab-btn {
      padding: 7px 6px;
      font-size: 12px;
      white-space: nowrap;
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
    .item-tag-vip {
      background: linear-gradient(135deg, #FCE79D, #FE7BBF);
      color: #221A26;
      border-color: #221A26;
    }
    .shop-item.vip-card {
      border-width: 2.4px;
      background: linear-gradient(180deg, var(--surface-soft) 0%, var(--surface) 100%);
    }

    /* Hiệu ứng riêng cho Bé Thiên Nga VIP */
    .swan-svg {
      overflow: visible !important;
    }
    .swan-sparkle {
      transform-box: fill-box;
      transform-origin: center;
      animation: swanTwinkle 1.6s ease-in-out infinite;
    }
    .swan-sparkle-delay {
      transform-box: fill-box;
      transform-origin: center;
      animation: swanTwinkle 1.6s ease-in-out 0.8s infinite;
    }
    @keyframes swanTwinkle {
      0%, 100% { opacity: 0.25; transform: scale(0.6) rotate(0deg); }
      50% { opacity: 1; transform: scale(1.2) rotate(20deg); }
    }
    .swan-float-fx {
      transform-box: fill-box;
      transform-origin: center;
      animation: swanFloatFx 2.4s ease-in-out infinite;
    }
    @keyframes swanFloatFx {
      0%, 100% { transform: translateY(0px) rotate(-5deg); }
      50% { transform: translateY(-7px) rotate(6deg); }
    }
    .swan-pirouette {
      animation: swanSpinGrace 0.9s cubic-bezier(0.34, 1.4, 0.64, 1) infinite !important;
    }
    @keyframes swanSpinGrace {
      0% { transform: translateY(0px) scaleX(1) rotate(0deg); }
      25% { transform: translateY(-7px) scaleX(0.35) rotate(-4deg); }
      50% { transform: translateY(-9px) scaleX(-1) rotate(0deg); }
      75% { transform: translateY(-7px) scaleX(0.35) rotate(4deg); }
      100% { transform: translateY(0px) scaleX(1) rotate(0deg); }
    }
    .swan-curtsy {
      animation: swanCurtsyAnim 1.1s ease-in-out infinite !important;
    }
    @keyframes swanCurtsyAnim {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      40% { transform: translateY(4px) rotate(-7deg) scale(1.03, 0.96); }
      70% { transform: translateY(-4px) rotate(4deg); }
    }
  `;
  document.head.appendChild(addonCss);

  /* -------------------------------------------------
     2. DỮ LIỆU TỦ ĐỒ: THỎ LOLITA + 12 BỘ HẢI CẨU + 10 BỘ THIÊN NGA VIP PRO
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

  // 10 bộ VIP PRO của Bé Thiên Nga (Mở ở chuỗi 30 ngày — giá xu cao cho dân cày chăm)
  const SWAN_ITEMS = [
    { id: 'swan-none', name: 'Thiên Nga Tinh Khôi', price: 0, icon: '🦢', vibe: 'classic', tag: 'Mặc định' },

    { id: 'swan-odette', name: 'Hồ Thiên Nga Odette', price: 150, icon: '🩰', vibe: 'ballet', tag: 'Ballet VIP' },
    { id: 'swan-rose-ballet', name: 'Vũ Công Hoa Hồng', price: 180, icon: '🌷', vibe: 'ballet', tag: 'Ballet VIP' },
    { id: 'swan-odile', name: 'Thiên Nga Đen Odile', price: 220, icon: '🖤', vibe: 'ballet', tag: 'Ballet VIP' },

    { id: 'swan-ice-queen', name: 'Nữ Hoàng Sân Băng', price: 200, icon: '⛸️', vibe: 'skating', tag: 'Trượt Băng' },
    { id: 'swan-aurora-skate', name: 'Vũ Điệu Cực Quang', price: 260, icon: '❄️', vibe: 'skating', tag: 'Trượt Băng' },
    { id: 'swan-olympic-gold', name: 'Huy Chương Vàng Olympic', price: 300, icon: '🏅', vibe: 'skating', tag: 'Trượt Băng' },

    { id: 'swan-baroque', name: 'Quý Tộc Baroque', price: 240, icon: '🦪', vibe: 'classic', tag: 'Cổ Điển' },
    { id: 'swan-violin', name: 'Nghệ Sĩ Độc Tấu Violin', price: 280, icon: '🎻', vibe: 'classic', tag: 'Cổ Điển' },
    { id: 'swan-royal-opera', name: 'Nữ Hoàng Nhà Hát Opera', price: 350, icon: '👑', vibe: 'classic', tag: 'VIP Đỉnh Cao' }
  ];

  const SEAL_DIALOGUES = {
    soft: {
      poke: [
        'Bụng tui mềm lắm, chọt nhẹ thôi nhột xỉu nè 🦭✨',
        'Vỗ bụng *bạch bạch* cổ vũ bạn chạy hết plan hôm nay nha!',
        'Xong việc mình đi ăn cá hồi... à nhầm đi uống matcha hen 🍵'
      ]
    },
    spicy: {
      poke: [
        'Mỡ tui hơi dày nhưng không phải để bạn chọt né deadline nha má 🦭😤',
        'Nhìn tui lăn trên băng còn nhanh hơn tốc độ bạn làm bài đó.',
        'Muốn tui mặc đồ hề chung hay chịu vô tick việc đây?'
      ]
    }
  };

  const SWAN_DIALOGUES = {
    soft: {
      poke: [
        'Xoay một vòng pirouette chúc bạn một ngày thật rực rỡ nha 🦢✨',
        'Kiên trì 30 ngày là đẳng cấp quý tộc rồi đó, giữ nhịp thật êm nha 🩰',
        'Xong việc mình mở nhạc cổ điển uống trà chiều tự thưởng hen 🎻'
      ]
    },
    spicy: {
      poke: [
        'Đồ VIP của tui đắt lắm đó, chăm cày xu lên chứ đừng bấm chọt hoài 🦢💅',
        'Quý tộc không để deadline dí tới chân đâu nha, vô xử lý lẹ đi!',
        'Đã cày tới mốc Thiên Nga 30 ngày rồi mà còn định lười hả? Không có cửa đâu ⛸️'
      ]
    }
  };

  let activeShopTab = 'bunny';
  let activeSealFilter = 'all';
  let activeSwanFilter = 'all';

  /* -------------------------------------------------
     3. KHỞI TẠO & TÍNH CHUỖI NGÀY TỰ LÊN LỊCH
     ------------------------------------------------- */
  function ensureAddonState() {
    if (!Array.isArray(state.planLogDates)) state.planLogDates = [];
    if (typeof state.maxStreak !== 'number') state.maxStreak = 0;
    if (typeof state.testStreakBonus !== 'number') state.testStreakBonus = 0;
    if (!state.activeMascot) state.activeMascot = 'bunny';
    if (!Array.isArray(state.sealOwned)) state.sealOwned = ['seal-none'];
    if (!state.sealEquipped) state.sealEquipped = 'seal-none';
    if (!Array.isArray(state.swanOwned)) state.swanOwned = ['swan-none'];
    if (!state.swanEquipped) state.swanEquipped = 'swan-none';
  }

  function computeRealStreak() {
    ensureAddonState();
    const dateSet = new Set(state.planLogDates);
    if (dateSet.size === 0) return 0;

    const now = new Date();
    const todayStr = formatDateKey(now);
    const yest = new Date(now);
    yest.setDate(yest.getDate() - 1);
    const yestStr = formatDateKey(yest);

    let cursor = dateSet.has(todayStr) ? new Date(now) : (dateSet.has(yestStr) ? yest : null);
    if (!cursor) return 0;

    let count = 0;
    while (dateSet.has(formatDateKey(cursor))) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  function getCurrentStreak() {
    return computeRealStreak() + (state.testStreakBonus || 0);
  }

  function getBestStreak() {
    const cur = getCurrentStreak();
    if (cur > state.maxStreak) state.maxStreak = cur;
    return state.maxStreak;
  }

  function isSealUnlocked() { return getBestStreak() >= 7; }
  function isLolitaUnlocked() { return getBestStreak() >= 15; }
  function isSwanUnlocked() { return getBestStreak() >= 30; }

  function recordPlanningToday() {
    ensureAddonState();
    const prevBest = getBestStreak();
    const todayStr = formatDateKey(new Date());

    if (!state.planLogDates.includes(todayStr)) {
      state.planLogDates.push(todayStr);
    }

    const newBest = getBestStreak();
    saveState();
    checkUnlockCelebration(prevBest, newBest);
  }

  function checkUnlockCelebration(prevBest, newBest) {
    if (prevBest < 30 && newBest >= 30) {
      playSound('boss');
      spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 3, true);
      showToast('🦢 CHUỖI 30 NGÀY! Mở khóa Bé Thiên Nga & Tủ Đồ VIP Pro!');
      setMascotSpeech('Đẳng cấp 1 tháng hăng say!! Bé Thiên Nga VIP Pro đã hạ cánh cùng 10 bộ Ballet & Cổ điển 🦢✨');
    } else if (prevBest < 15 && newBest >= 15) {
      playSound('boss');
      spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 3, true);
      showToast('🎀 CHUỖI 15 NGÀY! Mở khóa BST Lolita Siêu Cấp cho Bé Thỏ!');
      setMascotSpeech('15 ngày liên tục luôn!! Mở ngay Tủ Thỏ thử mấy bộ Lolita siêu cấp nha 🎀✨');
    } else if (prevBest < 7 && newBest >= 7) {
      playSound('boss');
      spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 3, true);
      showToast('🎉 CHUỖI 7 NGÀY! Đã mở khóa Bé Hải Cẩu Múp & 12 bộ đồ!');
      setMascotSpeech('Ụt ịt! Bạn giữ chuỗi 7 ngày đỉnh quá, Bé Hải Cẩu đã nhập hội! 🦭✨');
    }
  }

  /* -------------------------------------------------
     4. ĐỒ LOLITA CHO BÉ THỎ (15 NGÀY)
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
     5. BÉ HẢI CẨU MÚP SVG + 12 BỘ ĐỒ (7 NGÀY)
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
          <text x="50" y="79" text-anchor="middle" font-family="Mali" font-weight="700" font-size="12" fill="#221A26">ĐÓI 🐟</text>`;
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
        <text x="72" y="30" font-family="Mali" font-weight="700" font-size="13" fill="var(--accent-1)">zZ</text>`;
    }

    return `
      <svg class="bunny-svg" id="bunnySvgEl" viewBox="0 0 100 100" fill="none">
        <path d="M50 26 C70 26 78 44 78 60 C87 58 92 66 86 73 C81 79 75 84 50 84 C26 84 18 72 21 56 C24 38 32 26 50 26 Z"
              fill="none" stroke="var(--bunny-aura)" stroke-width="8" stroke-linejoin="round" opacity="0.58"/>
        <path d="M75 68 C87 60 93 67 87 74 C92 79 84 85 73 79 Z"
              fill="#E8F6FF" stroke="var(--bunny-outline)" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M50 26 C69 26 78 43 78 61 C78 78 67 85 49 85 C30 85 19 76 20 59 C21 41 31 26 50 26 Z"
              fill="#F2F9FF" stroke="var(--bunny-outline)" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M23 64 C14 68 16 76 28 74" fill="#E8F6FF" stroke="var(--bunny-outline)" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M64 68 C71 72 70 78 60 76" fill="#E8F6FF" stroke="var(--bunny-outline)" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M25 51 L31 52 M25 56 L31 55" stroke="#221A26" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M75 51 L69 52 M75 56 L69 55" stroke="#221A26" stroke-width="1.8" stroke-linecap="round"/>
        ${face}
        ${getSealOutfitSvg(state.sealEquipped)}
      </svg>`;
  }

  /* -------------------------------------------------
     6. BÉ THIÊN NGA VIP PRO SVG + 10 BỘ BALLET / TRƯỢT BĂNG / CỔ ĐIỂN
     ------------------------------------------------- */
  function getSwanOutfitSvg(outfit) {
    switch (outfit) {
      case 'swan-odette':
        return `
          <!-- Vương miện lông vũ Odette -->
          <path d="M31 20 L36 10 L42 16 L45 7 L49 16 L55 10 L58 20 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="45" cy="14" r="2.4" fill="#93C5FD"/>
          <!-- Váy Tutu trắng bồng bềnh -->
          <path d="M20 71 Q28 62 36 69 Q46 61 56 69 Q66 61 76 69 Q84 63 87 72 Q72 80 54 79 Q36 80 20 71 Z"
                fill="#FFFFFF" stroke="#93C5FD" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M20 71 Q54 79 87 72" stroke="#221A26" stroke-width="1.8" fill="none"/>
          <path class="swan-sparkle" d="M16 26 L18 30 L22 32 L18 34 L16 38 L14 34 L10 32 L14 30 Z" fill="#E0F2FE" stroke="#221A26" stroke-width="1.3"/>
          <path class="swan-sparkle-delay" d="M84 30 L85.5 34 L89.5 35.5 L85.5 37 L84 41 L82.5 37 L78.5 35.5 L82.5 34 Z" fill="#FCE79D" stroke="#221A26" stroke-width="1.3"/>`;

      case 'swan-rose-ballet':
        return `
          <!-- Bờm hoa hồng ballet -->
          <circle cx="35" cy="19" r="4.5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="44" cy="16" r="5" fill="#EC2B7A" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="53" cy="19" r="4.5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.6"/>
          <!-- Váy Tutu hồng pastel & nơ ruy-băng -->
          <path d="M19 72 Q29 61 39 69 Q50 60 61 69 Q71 61 81 70 Q86 67 88 73 Q68 82 50 80 Q32 82 19 72 Z"
                fill="#FFB3D9" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <path d="M36 48 Q44 52 52 48" stroke="#EC2B7A" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="44" cy="50" r="3" fill="#FFF0F6" stroke="#221A26" stroke-width="1.4"/>
          <ellipse class="swan-float-fx" cx="15" cy="40" rx="4" ry="2.2" transform="rotate(-25 15 40)" fill="#FE7BBF" stroke="#221A26" stroke-width="1.2"/>
          <ellipse class="swan-float-fx" cx="85" cy="36" rx="3.8" ry="2" transform="rotate(28 85 36)" fill="#FF77AD" stroke="#221A26" stroke-width="1.2" style="animation-delay:0.8s"/>`;

      case 'swan-odile':
        return `
          <!-- Vương miện pha lê Thiên Nga Đen -->
          <path d="M31 20 L36 9 L42 15 L45 6 L49 15 L55 9 L58 20 Z" fill="#221A26" stroke="#EC2B7A" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="45" cy="13" r="2.6" fill="#FF2A54"/>
          <!-- Cổ ren đen + Váy tutu đen quyền lực -->
          <path d="M35 47 Q44 52 53 47" stroke="#221A26" stroke-width="4" fill="none" stroke-linecap="round"/>
          <circle cx="44" cy="51" r="2.6" fill="#FF2A54"/>
          <path d="M19 71 Q29 61 39 69 Q50 60 61 69 Q72 61 85 71 Q68 82 50 80 Q32 82 19 71 Z"
                fill="#221A26" stroke="#EC2B7A" stroke-width="2" stroke-linejoin="round"/>
          <path class="swan-sparkle" d="M84 26 L86 30 L90 32 L86 34 L84 38 L82 34 L78 32 L82 30 Z" fill="#FF2A54" stroke="#221A26" stroke-width="1.2"/>`;

      case 'swan-ice-queen':
        return `
          <!-- Bờm tinh thể băng trượt băng -->
          <path d="M35 19 L39 10 L44 16 L46 7 L50 16 L55 11 L56 19 Z" fill="#BAE6FD" stroke="#0284C7" stroke-width="2" stroke-linejoin="round"/>
          <!-- Đầm trượt băng xanh băng & viền đá -->
          <path d="M23 68 Q52 78 82 67 L78 78 Q52 86 27 78 Z" fill="rgba(56, 189, 248, 0.78)" stroke="#0284C7" stroke-width="2"/>
          <circle cx="40" cy="73" r="2" fill="#FFFFFF"/>
          <circle cx="54" cy="76" r="2.2" fill="#FFFFFF"/>
          <circle cx="68" cy="73" r="2" fill="#FFFFFF"/>
          <!-- Bông tuyết sân băng -->
          <g class="swan-sparkle" transform="translate(15, 34)">
            <path d="M0 -6 V6 M-6 0 H6 M-4 -4 L4 4 M-4 4 L4 -4" stroke="#00B2D7" stroke-width="2" stroke-linecap="round"/>
          </g>
          <g class="swan-sparkle-delay" transform="translate(86, 36)">
            <path d="M0 -5 V5 M-5 0 H5 M-3.5 -3.5 L3.5 3.5 M-3.5 3.5 L3.5 -3.5" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
          </g>`;

      case 'swan-aurora-skate':
        return `
          <!-- Dải lụa cực quang trượt băng nghệ thuật -->
          <path class="swan-float-fx" d="M10 66 Q26 42 46 52 T88 28" stroke="#00FFFF" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>
          <path class="swan-float-fx" d="M12 70 Q28 46 48 56 T89 33" stroke="#C084FC" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.85"/>
          <path d="M36 18 Q44 10 53 18" stroke="#00FFFF" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="44" cy="14" r="3" fill="#FE7BBF" stroke="#221A26" stroke-width="1.4"/>
          <path class="swan-sparkle" d="M16 24 L18 28 L22 30 L18 32 L16 36 L14 32 L10 30 L14 28 Z" fill="#00FFFF" stroke="#221A26" stroke-width="1.2"/>`;

      case 'swan-olympic-gold':
        return `
          <!-- Dải ruy-băng & Huy chương vàng Olympic -->
          <path d="M36 45 L44 61 L52 45" stroke="#EC2B7A" stroke-width="3.2" fill="none" stroke-linejoin="round"/>
          <circle cx="44" cy="63" r="6.8" fill="#FACC15" stroke="#221A26" stroke-width="2"/>
          <path d="M44 59 L45.3 61.8 L48 62.2 L46 64.1 L46.5 66.8 L44 65.5 L41.5 66.8 L42 64.1 L40 62.2 L42.7 61.8 Z" fill="#FFFDF5"/>
          <!-- Giày trượt băng lưỡi bạc ở dưới -->
          <path d="M34 86 L46 86 L46 91 L33 91 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <path d="M31 94 H49 Q52 94 53 91" stroke="#94A3B8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path d="M56 86 L68 86 L68 91 L55 91 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <path d="M53 94 H71 Q74 94 75 91" stroke="#94A3B8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path class="swan-sparkle" d="M84 24 L86 29 L91 31 L86 33 L84 38 L82 33 L77 31 L82 29 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.3"/>`;

      case 'swan-baroque':
        return `
          <!-- Mũ lưới ren quý tộc Baroque -->
          <g transform="translate(46, 17) rotate(10)">
            <ellipse cx="0" cy="4" rx="14" ry="4.5" fill="#FFFDF5" stroke="#221A26" stroke-width="2"/>
            <path d="M-8 3 C-8 -6 8 -6 8 3" fill="#FCE79D" stroke="#221A26" stroke-width="2"/>
            <circle cx="7" cy="1" r="3.2" fill="#EC2B7A" stroke="#221A26" stroke-width="1.4"/>
          </g>
          <!-- Chuỗi ngọc trai 2 tầng quanh cổ -->
          <circle cx="36" cy="47" r="2.7" fill="#FFFFFF" stroke="#221A26" stroke-width="1.4"/>
          <circle cx="41" cy="50" r="2.7" fill="#FFFFFF" stroke="#221A26" stroke-width="1.4"/>
          <circle cx="47" cy="50" r="2.7" fill="#FFFFFF" stroke="#221A26" stroke-width="1.4"/>
          <circle cx="52" cy="47" r="2.7" fill="#FFFFFF" stroke="#221A26" stroke-width="1.4"/>
          <circle cx="44" cy="55" r="3.4" fill="#FCE79D" stroke="#221A26" stroke-width="1.4"/>
          <text class="swan-float-fx" x="78" y="34" font-family="Mali" font-weight="700" font-size="14" fill="#D97706">𝄞</text>`;

      case 'swan-violin':
        return `
          <!-- Nơ nhung đỏ rượu vang cổ điển -->
          <polygon points="36,47 44,50 36,54" fill="#BE123C" stroke="#221A26" stroke-width="1.6"/>
          <polygon points="52,47 44,50 52,54" fill="#BE123C" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="44" cy="50" r="2.6" fill="#FCE79D" stroke="#221A26" stroke-width="1.3"/>
          <!-- Đàn Violin gỗ cổ điển -->
          <g class="swan-float-fx" transform="translate(69, 44) rotate(18)">
            <rect x="6" y="-10" width="3.5" height="14" fill="#451A03" stroke="#221A26" stroke-width="1.3"/>
            <path d="M3 4 C-2 8 1 13 3 15 C0 19 2 25 8 25 C14 25 16 19 13 15 C15 13 18 8 13 4 Z" fill="#B45309" stroke="#221A26" stroke-width="1.8"/>
            <line x1="8" y1="-8" x2="8" y2="21" stroke="#FDE68A" stroke-width="1.3"/>
          </g>
          <text class="swan-sparkle" x="11" y="34" font-family="Mali" font-weight="700" font-size="13" fill="#BE123C">♪</text>
          <text class="swan-sparkle-delay" x="16" y="52" font-family="Mali" font-weight="700" font-size="13" fill="#D97706">♫</text>`;

      case 'swan-royal-opera':
        return `
          <!-- Vương miện hoàng gia nạm hồng ngọc -->
          <path d="M31 20 L34 7 L41 14 L45 4 L49 14 L56 7 L58 20 Z" fill="#FACC15" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="45" cy="13" r="2.8" fill="#E11D48" stroke="#221A26" stroke-width="1.2"/>
          <circle cx="34" cy="6" r="2" fill="#FFFDF5"/>
          <circle cx="45" cy="3" r="2.3" fill="#FFFDF5"/>
          <circle cx="56" cy="6" r="2" fill="#FFFDF5"/>
          <!-- Áo choàng nhung đỏ viền lông trắng hoàng gia -->
          <path d="M24 63 Q52 72 82 62 L85 79 Q52 88 20 79 Z" fill="#BE123C" stroke="#221A26" stroke-width="2.2"/>
          <path d="M24 63 Q34 58 44 63 Q54 58 64 63 Q74 58 82 62" stroke="#FFFFFF" stroke-width="4.2" fill="none" stroke-linecap="round"/>
          <path class="swan-sparkle" d="M14 24 L16 29 L21 31 L16 33 L14 38 L12 33 L7 31 L12 29 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.3"/>
          <path class="swan-sparkle-delay" d="M86 24 L88 28 L92 30 L88 32 L86 36 L84 32 L80 30 L84 28 Z" fill="#FE7BBF" stroke="#221A26" stroke-width="1.3"/>`;

      default:
        return `
          <path class="swan-sparkle" d="M82 28 L83.5 31.5 L87 33 L83.5 34.5 L82 38 L80.5 34.5 L77 33 L80.5 31.5 Z" fill="#FCE79D" stroke="#221A26" stroke-width="1.2"/>`;
    }
  }

  function renderSwanSvg(mood) {
    // Biểu cảm mặt Bé Thiên Nga (đầu nằm quanh cx=44, cy=30)
    let face = `
      <circle cx="38" cy="29" r="2.6" fill="#221A26"/>
      <circle cx="37.2" cy="28" r="0.9" fill="#FFFFFF"/>
      <circle cx="50" cy="29" r="2.6" fill="#221A26"/>
      <circle cx="49.2" cy="28" r="0.9" fill="#FFFFFF"/>
      <ellipse cx="33" cy="33.5" rx="3.8" ry="2.1" fill="#FE7BBF" opacity="0.78"/>
      <ellipse cx="55" cy="33.5" rx="3.8" ry="2.1" fill="#FE7BBF" opacity="0.78"/>
      <path d="M40.5 33 Q44 31 47.5 33 Q44 38.5 40.5 33 Z" fill="#FF9F43" stroke="#221A26" stroke-width="1.7" stroke-linejoin="round"/>`;

    if (mood === 'happy') {
      face = `
        <path d="M35 29 Q38 25 41 29" stroke="#221A26" stroke-width="2.3" fill="none" stroke-linecap="round"/>
        <path d="M47 29 Q50 25 53 29" stroke="#221A26" stroke-width="2.3" fill="none" stroke-linecap="round"/>
        <ellipse cx="33" cy="33.5" rx="4.2" ry="2.3" fill="#EC2B7A" opacity="0.58"/>
        <ellipse cx="55" cy="33.5" rx="4.2" ry="2.3" fill="#EC2B7A" opacity="0.58"/>
        <path d="M40.5 33 Q44 31 47.5 33 Q44 39 40.5 33 Z" fill="#FF9F43" stroke="#221A26" stroke-width="1.7" stroke-linejoin="round"/>`;
    } else if (mood === 'sulk') {
      face = `
        <path d="M35 26 L41 28.5" stroke="#221A26" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M53 26 L47 28.5" stroke="#221A26" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="38" cy="30" r="2.1" fill="#221A26"/>
        <circle cx="50" cy="30" r="2.1" fill="#221A26"/>
        <path d="M40.5 34 Q44 32 47.5 34 Q44 38 40.5 34 Z" fill="#FF9F43" stroke="#221A26" stroke-width="1.7"/>`;
    } else if (mood === 'sweat') {
      face = `
        <circle cx="38" cy="29" r="2.5" fill="#221A26"/>
        <circle cx="50" cy="29" r="2.5" fill="#221A26"/>
        <path d="M41 33.5 Q44 31.5 47 33.5 Q44 38 41 33.5 Z" fill="#FF9F43" stroke="#221A26" stroke-width="1.7"/>
        <path d="M62 23 C62 23 66 28 66 30.5 C66 32.8 64.2 34.5 62 34.5 C59.8 34.5 58 32.8 58 30.5 C58 28 62 23 62 23 Z" fill="#00FFFF" stroke="#221A26" stroke-width="1.8"/>`;
    } else if (mood === 'sleepy') {
      face = `
        <path d="M35 30 Q38 32.5 41 30" stroke="#221A26" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M47 30 Q50 32.5 53 30" stroke="#221A26" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M41 34 Q44 32.5 47 34 Q44 37.5 41 34 Z" fill="#FF9F43" stroke="#221A26" stroke-width="1.6"/>
        <text x="61" y="24" font-family="Mali" font-weight="700" font-size="12" fill="var(--accent-1)">zZ</text>`;
    }

    const isBlackSwan = state.swanEquipped === 'swan-odile';
    const bodyFill = isBlackSwan ? '#332C3B' : '#FFFFFF';
    const wingFill = isBlackSwan ? '#221A26' : '#FFFDF8';

    // Dùng id="swanSvgEl" để giữ Thiên Nga thuần khiết trong tủ đồ VIP (không bị đồ Thỏ từ kho-do.js đè lên)
    return `
      <svg class="bunny-svg swan-svg" id="swanSvgEl" viewBox="0 0 100 100" fill="none">
        <!-- Hào quang thanh lịch -->
        <path d="M44 18 C54 18 59 26 57 35 C55 41 51 44 52 51 C63 50 74 52 84 48 C83 62 79 81 52 85 C27 87 19 74 23 60 C26 51 32 48 34 42 C29 35 31 18 44 18 Z"
              fill="none" stroke="var(--bunny-aura)" stroke-width="8" stroke-linejoin="round" opacity="0.58"/>
        <!-- Thân & Cổ Bé Thiên Nga vẽ tay -->
        <path d="M44 18 C54 18 59 26 57 35 C55 41 51 44 52 51 C63 50 74 52 84 48 C83 62 79 81 52 85 C27 87 19 74 23 60 C26 51 32 48 34 42 C29 35 31 18 44 18 Z"
              fill="${bodyFill}" stroke="var(--bunny-outline)" stroke-width="3" stroke-linejoin="round"/>
        <!-- Đôi cánh cong duyên dáng -->
        <path d="M42 58 C53 51 70 55 75 65 C65 73 48 73 41 65 C45 63 45 60 42 58 Z"
              fill="${wingFill}" stroke="var(--bunny-outline)" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Chút gợn nước lung linh dưới thân -->
        <path d="M26 89 Q44 93 62 89 Q72 87 80 89" stroke="var(--accent-4, #93C5FD)" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/>
        ${face}
        ${getSwanOutfitSvg(state.swanEquipped)}
      </svg>`;
  }

  /* -------------------------------------------------
     7. HIỆU ỨNG ĐỘNG 10 GIÂY RIÊNG CHO BÉ THIÊN NGA
     ------------------------------------------------- */
  let swanIdlePhase = 'pirouette';
  let swanIdleTimer = null;

  function triggerSwanIdle(mode) {
    if (state.activeMascot !== 'swan' || !isSwanUnlocked()) return;
    const svg = document.getElementById('swanSvgEl');
    const stage = document.getElementById('bunnyStage');
    if (!svg || !stage) return;

    svg.classList.remove('swan-pirouette', 'swan-curtsy');
    let pill = document.getElementById('kdActionPill');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'kdActionPill';
      pill.className = 'kd-action-pill';
      pill.style.cssText = 'position:absolute;top:-11px;left:50%;transform:translateX(-50%);background:var(--accent-3);color:var(--badge-text);border:2px solid var(--ink);border-radius:12px;padding:2px 8px;font-family:var(--font-hand);font-size:11px;font-weight:700;white-space:nowrap;z-index:6;pointer-events:none;';
      stage.appendChild(pill);
    }

    if (mode === 'pirouette') {
      svg.classList.add('swan-pirouette');
      pill.textContent = 'xoay pirouette 🩰';
    } else {
      svg.classList.add('swan-curtsy');
      pill.textContent = 'cúi chào quý tộc 🦢';
    }
    pill.style.opacity = '1';
    pill.classList.add('show');

    clearTimeout(swanIdleTimer);
    swanIdleTimer = setTimeout(() => {
      svg.classList.remove('swan-pirouette', 'swan-curtsy');
      pill.style.opacity = '0';
      pill.classList.remove('show');
    }, 3600);
  }

  setInterval(() => {
    if (state.activeMascot !== 'swan' || !isSwanUnlocked()) return;
    const act = swanIdlePhase;
    swanIdlePhase = swanIdlePhase === 'pirouette' ? 'curtsy' : 'pirouette';
    triggerSwanIdle(act);
  }, 10000);

  /* -------------------------------------------------
     8. NÂNG CẤP RENDER MASCOT, THANH CHUỖI & TỦ ĐỒ 3 TAB
     ------------------------------------------------- */
  const origRenderBunnyMascot = window.renderBunnyMascot;
  const origRenderStatsAndTheme = window.renderStatsAndTheme;
  const origRenderAll = window.renderAll;
  const origSetMascotSpeech = window.setMascotSpeech;

  window.setMascotSpeech = function (text, bounce = true) {
    origSetMascotSpeech(text, bounce);
    if (bounce && state.activeMascot === 'swan') {
      const sw = document.getElementById('swanSvgEl');
      if (sw) {
        sw.classList.remove('bunny-bounce');
        void sw.offsetWidth;
        sw.classList.add('bunny-bounce');
      }
    }
  };

  function detectMood(forcedMood) {
    if (forcedMood) return forcedMood;
    const tasksToday = state.tasks.filter(t => t.date === selectedDate);
    const pendingToday = tasksToday.filter(t => !t.done);
    const hasSulkTask = state.tasks.some(t => !t.done && (t.postponed || 0) >= 3);
    const energy = state.energyByDate[selectedDate] ?? 3;

    if (hasSulkTask) return 'sulk';
    if (energy === 1 && pendingToday.length > 3) return 'sweat';
    if (energy === 1) return 'sleepy';
    if (tasksToday.length > 0 && pendingToday.length === 0) return 'happy';
    return 'chill';
  }

  window.renderBunnyMascot = function (forcedMood = null) {
    ensureAddonState();
    const mood = detectMood(forcedMood);

    if (state.activeMascot === 'swan' && isSwanUnlocked()) {
      document.getElementById('bunnySvgHost').innerHTML = renderSwanSvg(mood);
    } else if (state.activeMascot === 'seal' && isSealUnlocked()) {
      document.getElementById('bunnySvgHost').innerHTML = renderSealSvg(mood);
    } else {
      origRenderBunnyMascot(forcedMood);
      const lolitaSvg = getBunnyLolitaSvg(state.equippedAccessory);
      if (lolitaSvg) {
        const svgEl = document.getElementById('bunnySvgEl');
        if (svgEl) svgEl.insertAdjacentHTML('beforeend', lolitaSvg);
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
    const swanOpen = isSwanUnlocked();

    let nextGoalText = `🎀 Lolita: ${Math.min(best, 15)}/15`;
    if (lolitaOpen && !swanOpen) nextGoalText = `🦢 Thiên Nga: ${Math.min(best, 30)}/30`;
    if (swanOpen) nextGoalText = `👑 VIP 30 ngày`;

    // Bảo toàn nút Kho Đồ (nếu kho-do.js đã gắn vào bar trước đó)
    const existingKhoDoBtn = document.getElementById('btnOpenKhoDo');

    bar.innerHTML = `
      <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
        <button class="mascot-pill-btn ${state.activeMascot === 'bunny' ? 'active' : ''}" id="swBunny">
          🐰 Thỏ
        </button>
        <button class="mascot-pill-btn ${state.activeMascot === 'seal' ? 'active' : ''} ${sealOpen ? '' : 'locked'}" id="swSeal">
          ${sealOpen ? '🦭 Hải Cẩu' : `🔒 Hải Cẩu (${Math.min(best, 7)}/7)`}
        </button>
        <button class="mascot-pill-btn vip-pill ${state.activeMascot === 'swan' ? 'active' : ''} ${swanOpen ? '' : 'locked'}" id="swSwan">
          ${swanOpen ? '🦢 Thiên Nga' : `🔒 Thiên Nga (${Math.min(best, 30)}/30)`}
        </button>
      </div>
      <span style="font-family:var(--font-hand); font-size:11px; color:var(--ink-muted); font-weight:700;">
        ${nextGoalText}
      </span>
    `;

    if (existingKhoDoBtn) bar.appendChild(existingKhoDoBtn);

    bar.querySelector('#swBunny').addEventListener('click', () => {
      state.activeMascot = 'bunny';
      playSound('tap');
      saveState();
      window.renderBunnyMascot('happy');
      setMascotSpeech('Bé Thỏ quay lại trực ban rồi nè! 🐰✨');
    });

    bar.querySelector('#swSeal').addEventListener('click', () => {
      if (!sealOpen) {
        showToast(`Lên lịch liên tục 7 ngày để mở Bé Hải Cẩu nha! (Hiện tại: ${curStreak}/7)`);
        return;
      }
      state.activeMascot = 'seal';
      playSound('check');
      saveState();
      window.renderBunnyMascot('happy');
      setMascotSpeech('Ụt ịt! Bé Hải Cẩu múp míp sẵn sàng quẩy plan cùng bạn! 🦭✨');
    });

    bar.querySelector('#swSwan').addEventListener('click', () => {
      if (!swanOpen) {
        showToast(`Cày chuỗi 30 ngày (1 tháng hăng say) để rước Bé Thiên Nga VIP Pro nha! (${best}/30)`);
        return;
      }
      state.activeMascot = 'swan';
      playSound('boss');
      saveState();
      window.renderBunnyMascot('happy');
      triggerSwanIdle('pirouette');
      setMascotSpeech('Bé Thiên Nga VIP Pro đã lên sàn! Hôm nay mình tỏa sáng nha 🦢✨');
    });
  }

  window.renderStatsAndTheme = function () {
    ensureAddonState();
    origRenderStatsAndTheme();

    const pillsWrap = document.querySelector('.rpg-pills');
    if (pillsWrap) {
      let streakPill = document.getElementById('streakPill');
      if (!streakPill) {
        streakPill = document.createElement('button');
        streakPill.id = 'streakPill';
        streakPill.className = 'stat-badge streak-badge';
        streakPill.title = 'Chuỗi ngày tự lên lịch';
        streakPill.addEventListener('click', () => {
          activeShopTab = isSwanUnlocked() ? 'swan' : (isSealUnlocked() ? 'seal' : 'bunny');
          window.renderShop();
          openModal('shopModal');
        });
        pillsWrap.prepend(streakPill);
      }
      streakPill.innerHTML = `🔥 ${getCurrentStreak()} ngày`;
    }
  };

  // Tủ đồ 3 Tab: Bé Thỏ (+ Lolita 15d) | Hải Cẩu (7d - 12 bộ) | Thiên Nga VIP (30d - 10 bộ)
  window.renderShop = function () {
    ensureAddonState();
    const modalSheet = document.querySelector('#shopModal .modal-sheet');
    const grid = document.getElementById('shopGrid');
    const titleEl = document.querySelector('#shopModal .modal-title');
    if (!modalSheet || !grid) return;

    titleEl.innerHTML = `🎀 Tủ đồ Linh vật (<span id="shopCoins">${state.coins}</span> xu)`;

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
    const swanOpen = isSwanUnlocked();

    tabBar.innerHTML = `
      <button class="sketch-btn shop-tab-btn ${activeShopTab === 'bunny' ? 'active' : ''}" data-tab="bunny">
        🐰 Thỏ
      </button>
      <button class="sketch-btn shop-tab-btn ${activeShopTab === 'seal' ? 'active' : ''}" data-tab="seal">
        ${sealOpen ? '🦭 Hải Cẩu' : `🔒 ${Math.min(best, 7)}/7d`}
      </button>
      <button class="sketch-btn shop-tab-btn ${activeShopTab === 'swan' ? 'active' : ''}" data-tab="swan">
        ${swanOpen ? '🦢 VIP Pro' : `🔒 ${Math.min(best, 30)}/30d`}
      </button>
    `;

    tabBar.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        activeShopTab = btn.dataset.tab;
        playSound('tap');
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

    /* ----- TAB 1: BÉ THỎ + LOLITA 15 NGÀY ----- */
    if (activeShopTab === 'bunny') {
      filterBar.style.display = 'none';

      SHOP_ITEMS.forEach(item => {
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
          <div style="font-weight:700; margin-top:4px;">Giữ chuỗi 15 ngày liên tục để mở 6 bộ Lolita siêu cấp cho Bé Thỏ!</div>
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

    /* ----- TAB 2: BÉ HẢI CẨU (7 NGÀY - 12 BỘ) ----- */
    if (activeShopTab === 'seal') {
      if (!sealOpen) {
        filterBar.style.display = 'none';
        const pct = Math.min(100, Math.round((best / 7) * 100));
        grid.innerHTML = `
          <div class="shop-locked-box">
            <div style="font-size:44px; filter:grayscale(0.3);">🦭</div>
            <div style="font-size:16px; font-weight:700; margin-top:6px;">Bé Hải Cẩu Múp đang bơi tới!</div>
            <p style="font-size:13px; color:var(--ink-muted); margin:6px 0;">
              Giữ chuỗi tự lên lịch <b>7 ngày liên tục</b> để rước bé về cùng tủ đồ <b>12 bộ</b> từ đáng yêu, cá tính tới bẩn bựa!
            </p>
            <div class="streak-progress-bar"><div class="streak-progress-fill" style="width:${pct}%"></div></div>
            <div style="font-size:12.5px;">Chuỗi cao nhất của bạn: <b>${best}/7 ngày</b></div>
          </div>`;
        return;
      }

      filterBar.style.display = 'flex';
      const sealFilters = [
        { id: 'all', label: '✨ Tất cả (12)' },
        { id: 'cute', label: '🍓 Đáng yêu' },
        { id: 'edgy', label: '⚡ Cá tính' },
        { id: 'meme', label: '🤡 Bẩn bựa' }
      ];
      filterBar.innerHTML = sealFilters.map(f => `
        <button class="shop-filter-chip ${activeSealFilter === f.id ? 'active' : ''}" data-f="${f.id}">${f.label}</button>
      `).join('');

      filterBar.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          activeSealFilter = btn.dataset.f;
          playSound('tap');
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
      return;
    }

    /* ----- TAB 3: BÉ THIÊN NGA VIP PRO (30 NGÀY - 10 BỘ BALLET / TRƯỢT BĂNG / CỔ ĐIỂN) ----- */
    if (!swanOpen) {
      filterBar.style.display = 'none';
      const pct = Math.min(100, Math.round((best / 30) * 100));
      grid.innerHTML = `
        <div class="shop-locked-box">
          <div style="font-size:46px;">🦢</div>
          <div style="font-size:16px; font-weight:700; margin-top:6px;">Linh vật VIP Pro — Bé Thiên Nga (1 Tháng Hăng Say)</div>
          <p style="font-size:13px; color:var(--ink-muted); margin:6px 0;">
            Giữ chuỗi lên lịch <b>30 ngày liên tục</b> để mở khóa Bé Thiên Nga cùng tủ đồ <b>VIP Pro (150 – 350 xu)</b> chủ đề <b>Ballet, Trượt băng nghệ thuật & Cổ điển</b>!
          </p>
          <div class="streak-progress-bar"><div class="streak-progress-fill" style="width:${pct}%"></div></div>
          <div style="font-size:12.5px;">Chuỗi cao nhất của bạn: <b>${best}/30 ngày</b></div>
        </div>`;
      return;
    }

    filterBar.style.display = 'flex';
    const swanFilters = [
      { id: 'all', label: '👑 Tất cả (10)' },
      { id: 'ballet', label: '🩰 Ballet' },
      { id: 'skating', label: '⛸️ Trượt băng' },
      { id: 'classic', label: '🎻 Cổ điển' }
    ];
    filterBar.innerHTML = swanFilters.map(f => `
      <button class="shop-filter-chip ${activeSwanFilter === f.id ? 'active' : ''}" data-sf="${f.id}">${f.label}</button>
    `).join('');

    filterBar.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSwanFilter = btn.dataset.sf;
        playSound('tap');
        window.renderShop();
      });
    });

    const filteredSwan = activeSwanFilter === 'all'
      ? SWAN_ITEMS
      : SWAN_ITEMS.filter(i => i.vibe === activeSwanFilter);

    filteredSwan.forEach(item => {
      grid.appendChild(createShopCard(item, {
        owned: state.swanOwned.includes(item.id),
        equipped: state.swanEquipped === item.id,
        isVip: item.price >= 150,
        onSelect: () => equipOrBuySwanItem(item)
      }));
    });
  };

  function createShopCard(item, { owned, equipped, isVip = false, onSelect }) {
    const card = document.createElement('div');
    card.className = `shop-item ${isVip ? 'vip-card' : ''} ${equipped ? 'equipped' : ''}`;
    card.innerHTML = `
      <div style="font-size:28px;">${item.icon}</div>
      ${item.tag ? `<span class="item-tag-mini ${isVip ? 'item-tag-vip' : ''}">${item.tag}</span>` : ''}
      <div style="font-family:var(--font-hand); font-weight:700; font-size:13px; line-height:1.25;">${item.name}</div>
      <button class="sketch-btn ${equipped ? '' : (owned ? 'secondary' : 'primary')}" style="width:100%; font-size:12px;">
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
      playSound('check');
      saveState();
      window.renderShop();
      window.renderBunnyMascot('happy');
      showToast(`Bé Thỏ đã diện: ${item.name}!`);
    } else if (state.coins >= item.price) {
      state.coins -= item.price;
      state.ownedAccessories.push(item.id);
      state.activeMascot = 'bunny';
      state.equippedAccessory = item.id;
      playSound('boss');
      spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 2, true);
      saveState();
      window.renderAll();
      window.renderShop();
      showToast(`Chốt đơn ${item.name} cho Bé Thỏ!`);
    } else {
      showToast(`Thiếu ${item.price - state.coins} xu rồi, chạy thêm plan nha!`);
    }
  }

  function equipOrBuySealItem(item) {
    const owned = state.sealOwned.includes(item.id);
    if (owned) {
      state.activeMascot = 'seal';
      state.sealEquipped = item.id;
      playSound('check');
      saveState();
      window.renderShop();
      window.renderBunnyMascot('happy');
      showToast(`Bé Hải Cẩu đã lên đồ: ${item.name}!`);
    } else if (state.coins >= item.price) {
      state.coins -= item.price;
      state.sealOwned.push(item.id);
      state.activeMascot = 'seal';
      state.sealEquipped = item.id;
      playSound('boss');
      spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 2, true);
      saveState();
      window.renderAll();
      window.renderShop();
      showToast(`Bé Hải Cẩu quẩy ngay bộ ${item.name}! 🦭`);
    } else {
      showToast(`Thiếu ${item.price - state.coins} xu nữa mới rước được bộ này!`);
    }
  }

  function equipOrBuySwanItem(item) {
    const owned = state.swanOwned.includes(item.id);
    if (owned) {
      state.activeMascot = 'swan';
      state.swanEquipped = item.id;
      playSound('check');
      saveState();
      window.renderShop();
      window.renderBunnyMascot('happy');
      triggerSwanIdle('pirouette');
      showToast(`Bé Thiên Nga diện bộ VIP: ${item.name}! 🦢`);
    } else if (state.coins >= item.price) {
      state.coins -= item.price;
      state.swanOwned.push(item.id);
      state.activeMascot = 'swan';
      state.swanEquipped = item.id;
      playSound('boss');
      spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 2, true);
      saveState();
      window.renderAll();
      window.renderShop();
      triggerSwanIdle('pirouette');
      showToast(`👑 Chốt đơn VIP Pro: ${item.name}!`);
    } else {
      showToast(`Đồ VIP cần chăm làm thêm nha — còn thiếu ${item.price - state.coins} xu! 🦢`);
    }
  }

  window.renderAll = function () {
    ensureAddonState();
    origRenderAll();
  };

  /* -------------------------------------------------
     9. GẮN HOOK LÊN LỊCH, CHỌT LINH VẬT & CÔNG CỤ TEST
     ------------------------------------------------- */
  const formEl = document.getElementById('taskForm');
  if (formEl) {
    formEl.addEventListener('submit', () => {
      recordPlanningToday();
      window.renderStatsAndTheme();
      renderMascotSwitcherBar();
    });
  }

  const stageEl = document.getElementById('bunnyStage');
  if (stageEl) {
    stageEl.addEventListener('click', () => {
      if (state.activeMascot === 'swan' && isSwanUnlocked()) {
        const list = SWAN_DIALOGUES[state.persona]?.poke || SWAN_DIALOGUES.soft.poke;
        setMascotSpeech(pickRandom(list));
        triggerSwanIdle('pirouette');
      } else if (state.activeMascot === 'seal' && isSealUnlocked()) {
        const list = SEAL_DIALOGUES[state.persona]?.poke || SEAL_DIALOGUES.soft.poke;
        setMascotSpeech(pickRandom(list));
      }
    });
  }

  const settingsSheet = document.querySelector('#settingsModal .modal-sheet');
  if (settingsSheet && !document.getElementById('inkdayStreakTestBox')) {
    const devBox = document.createElement('div');
    devBox.id = 'inkdayStreakTestBox';
    devBox.style.cssText = 'margin-top:14px; padding-top:12px; border-top:2px dashed var(--dot-color);';
    devBox.innerHTML = `
      <div style="font-family:var(--font-hand); font-weight:700; font-size:13.5px; margin-bottom:8px;">
        🧪 Test nhanh chuỗi mở khóa (7d Hải Cẩu / 15d Lolita / 30d Thiên Nga VIP)
      </div>
      <div style="display:flex; gap:7px; flex-wrap:wrap;">
        <button type="button" class="sketch-btn secondary" id="btnTestStreakPlus" style="flex:1; font-size:12px;">+1 ngày</button>
        <button type="button" class="sketch-btn primary" id="btnTestStreak7" style="flex:1; font-size:12px;">+7 ngày</button>
        <button type="button" class="sketch-btn" id="btnTestAddCoins" style="flex:1; font-size:12px;">+300 xu VIP</button>
        <button type="button" class="sketch-btn" id="btnTestStreakReset" style="width:100%; font-size:12px;">↩️ Trả chuỗi về đúng thực tế</button>
      </div>
    `;
    settingsSheet.appendChild(devBox);

    function addTestDays(days) {
      const prev = getBestStreak();
      state.testStreakBonus = (state.testStreakBonus || 0) + days;
      const nowBest = getBestStreak();
      saveState();
      window.renderAll();
      checkUnlockCelebration(prev, nowBest);
      if (nowBest !== 7 && nowBest !== 15 && nowBest !== 30) {
        showToast(`Chuỗi hiện tại: ${getCurrentStreak()} ngày 🔥`);
      }
    }

    devBox.querySelector('#btnTestStreakPlus').addEventListener('click', () => addTestDays(1));
    devBox.querySelector('#btnTestStreak7').addEventListener('click', () => addTestDays(7));

    devBox.querySelector('#btnTestAddCoins').addEventListener('click', () => {
      state.coins += 300;
      playSound('check');
      saveState();
      window.renderAll();
      showToast('+300 xu để thử đồ VIP Thiên Nga / Hải Cẩu / Lolita!');
    });

    devBox.querySelector('#btnTestStreakReset').addEventListener('click', () => {
      state.testStreakBonus = 0;
      state.maxStreak = computeRealStreak();
      if (!isSwanUnlocked() && state.activeMascot === 'swan') state.activeMascot = isSealUnlocked() ? 'seal' : 'bunny';
      if (!isSealUnlocked() && state.activeMascot === 'seal') state.activeMascot = 'bunny';
      saveState();
      window.renderAll();
      showToast(`Đã trả về chuỗi thật (${getCurrentStreak()} ngày).`);
    });
  }

  ensureAddonState();
  window.renderAll();
})();
