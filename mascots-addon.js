/* =====================================================================
   INKDAY ADD-ON (V3): CHUỖI LÊN LỊCH + 10 BIỂU CẢM TỰ ĐỔI MỖI 5 GIÂY
   - 7 ngày: Bé Hải Cẩu Múp (12 bộ: Đáng yêu / Cá tính / Bẩn bựa)
   - 15 ngày: BST Lolita Siêu Cấp cho Bé Thỏ (6 bộ)
   - 30 ngày: Bé Thiên Nga VIP Pro (10 bộ: Ballet / Trượt băng / Cổ điển)
   - Tự đổi biểu cảm mượt mỗi 5s cho cả 3 linh vật (không giật hoạt ảnh)
   ===================================================================== */
(function () {
  if (typeof state === 'undefined' || typeof renderAll !== 'function') return;

  /* -------------------------------------------------
     1. TIÊM CSS CHO TỦ ĐỒ, ĐỔI LINH VẬT, THIÊN NGA & BIỂU CẢM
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

    /* Hiệu ứng nhún nhẹ cực êm mỗi khi đổi nét mặt 5s */
    .mascot-face-layer {
      transform-box: fill-box;
      transform-origin: center;
    }
    .mascot-face-pop {
      animation: mascotFacePop 0.24s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    @keyframes mascotFacePop {
      0% { transform: scale(0.84); opacity: 0.55; }
      100% { transform: scale(1); opacity: 1; }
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
     3B. HỆ THỐNG 10 BIỂU CẢM ĐA DẠNG TỰ ĐỔI MỖI 5 GIÂY
     ------------------------------------------------- */
  const EXPR_POOLS = {
    normal: ['chill', 'happy', 'wink', 'sparkle', 'love', 'derp', 'smug', 'shy', 'pout', 'sleepy'],
    spicy: ['smug', 'derp', 'pout', 'wink', 'sparkle', 'happy', 'chill', 'shy', 'love'],
    tired: ['sleepy', 'derp', 'pout', 'shy', 'chill'],
    sulk: ['sulk', 'pout', 'smug', 'derp', 'sweat']
  };

  let currentExpr = null;
  let exprTimerId = null;

  function getActiveMascotType() {
    if (state.activeMascot === 'swan' && isSwanUnlocked()) return 'swan';
    if (state.activeMascot === 'seal' && isSealUnlocked()) return 'seal';
    return 'bunny';
  }

  function getExpressionPool() {
    const tasksToday = state.tasks.filter(t => t.date === selectedDate);
    const pendingToday = tasksToday.filter(t => !t.done);
    const hasSulkTask = state.tasks.some(t => !t.done && (t.postponed || 0) >= 3);
    const energy = state.energyByDate[selectedDate] ?? 3;

    if (hasSulkTask) return EXPR_POOLS.sulk;
    if (energy === 1 && pendingToday.length > 3) return ['sweat', 'derp', 'pout', 'sleepy'];
    if (energy === 1) return EXPR_POOLS.tired;
    if (state.persona === 'spicy') return EXPR_POOLS.spicy;
    return EXPR_POOLS.normal;
  }

  function pickNextExpression(prevExpr) {
    const pool = getExpressionPool();
    const candidates = pool.filter(e => e !== prevExpr);
    const list = candidates.length > 0 ? candidates : pool;
    return list[Math.floor(Math.random() * list.length)];
  }

  // --- BỘ 12 NÉT MẶT CHO BÉ THỎ ---
  function getBunnyFaceSvg(expr) {
    switch (expr) {
      case 'happy':
        return `
          <path d="M40 52 Q44 47 48 52" stroke="#221A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <path d="M63 52 Q67 47 71 52" stroke="#221A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <path d="M50 56 Q56 64 62 56" stroke="#221A26" stroke-width="2.8" fill="#FE7BBF" stroke-linecap="round"/>
          <ellipse cx="38" cy="57" rx="5" ry="2.8" fill="#EC2B7A" opacity="0.55"/>
          <ellipse cx="73" cy="57" rx="5" ry="2.8" fill="#EC2B7A" opacity="0.55"/>`;

      case 'wink':
        return `
          <circle cx="44" cy="51" r="2.8" fill="#221A26"/>
          <circle cx="43.2" cy="49.8" r="1" fill="#FFFFFF"/>
          <path d="M63 51 Q67 47 71 51" stroke="#221A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <path d="M51 56 Q53.5 60 56 56 Q58.5 60 61 56" stroke="#221A26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <ellipse cx="38" cy="56.5" rx="4.6" ry="2.5" fill="#FE7BBF" opacity="0.82"/>
          <ellipse cx="73" cy="56.5" rx="4.6" ry="2.5" fill="#FE7BBF" opacity="0.82"/>
          <path d="M77 41 L78.2 43.5 L80.8 44.5 L78.2 45.5 L77 48 L75.8 45.5 L73.2 44.5 L75.8 43.5 Z" fill="#FACC15" stroke="#221A26" stroke-width="1"/>`;

      case 'sparkle':
        return `
          <path d="M44 45.5 L45.6 49.4 L49.5 51 L45.6 52.6 L44 56.5 L42.4 52.6 L38.5 51 L42.4 49.4 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M67 45.5 L68.6 49.4 L72.5 51 L68.6 52.6 L67 56.5 L65.4 52.6 L61.5 51 L65.4 49.4 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M51 57 Q56 64 61 57 Z" fill="#FE7BBF" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="38" cy="58" rx="4.6" ry="2.4" fill="#FE7BBF" opacity="0.78"/>
          <ellipse cx="73" cy="58" rx="4.6" ry="2.4" fill="#FE7BBF" opacity="0.78"/>`;

      case 'love':
        return `
          <path d="M44 54.5 C44 54.5 39 51 39 48.2 C39 46.4 41.2 45.8 44 48 C46.8 45.8 49 46.4 49 48.2 C49 51 44 54.5 44 54.5 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="1.4"/>
          <path d="M67 54.5 C67 54.5 62 51 62 48.2 C62 46.4 64.2 45.8 67 48 C69.8 45.8 72 46.4 72 48.2 C72 51 67 54.5 67 54.5 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="1.4"/>
          <path d="M52 56.5 Q56 61.5 60 56.5" stroke="#221A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <ellipse cx="38" cy="57.5" rx="5" ry="2.6" fill="#FE7BBF" opacity="0.88"/>
          <ellipse cx="73" cy="57.5" rx="5" ry="2.6" fill="#FE7BBF" opacity="0.88"/>`;

      case 'derp':
        return `
          <circle cx="44" cy="51" r="4.2" fill="#FFFFFF" stroke="#221A26" stroke-width="2.1"/>
          <circle cx="45.2" cy="50.5" r="1.4" fill="#221A26"/>
          <circle cx="67" cy="51" r="4.2" fill="#FFFFFF" stroke="#221A26" stroke-width="2.1"/>
          <circle cx="65.8" cy="51.6" r="1.4" fill="#221A26"/>
          <ellipse cx="55.5" cy="59" rx="2.8" ry="3.3" fill="#FE7BBF" stroke="#221A26" stroke-width="2"/>`;

      case 'smug':
        return `
          <line x1="39" y1="49" x2="49" y2="49" stroke="#221A26" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="45" cy="51.5" r="2.2" fill="#221A26"/>
          <line x1="62" y1="49" x2="72" y2="49" stroke="#221A26" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="68" cy="51.5" r="2.2" fill="#221A26"/>
          <path d="M51 58.5 Q57.5 60.5 62.5 55.5" stroke="#221A26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <ellipse cx="39" cy="56.5" rx="4.2" ry="2.2" fill="#FE7BBF" opacity="0.62"/>
          <ellipse cx="72" cy="56.5" rx="4.2" ry="2.2" fill="#FE7BBF" opacity="0.62"/>`;

      case 'shy':
        return `
          <circle cx="44" cy="51" r="2.5" fill="#221A26"/>
          <circle cx="43.3" cy="50" r="0.9" fill="#FFFFFF"/>
          <circle cx="67" cy="51" r="2.5" fill="#221A26"/>
          <circle cx="66.3" cy="50" r="0.9" fill="#FFFFFF"/>
          <path d="M52 57.5 Q54 55.5 56 57.5 Q58 55.5 60 57.5" stroke="#221A26" stroke-width="2.3" fill="none" stroke-linecap="round"/>
          <ellipse cx="38" cy="56.5" rx="5.5" ry="3" fill="#FF77AD" opacity="0.72"/>
          <ellipse cx="73" cy="56.5" rx="5.5" ry="3" fill="#FF77AD" opacity="0.72"/>
          <path d="M35.5 58 L37.5 55 M38.5 58 L40.5 55 M70.5 58 L72.5 55 M73.5 58 L75.5 55" stroke="#EC2B7A" stroke-width="1.3" stroke-linecap="round"/>`;

      case 'pout':
        return `
          <path d="M40 46.5 L47 49" stroke="#221A26" stroke-width="2.3" stroke-linecap="round"/>
          <path d="M71 46.5 L64 49" stroke="#221A26" stroke-width="2.3" stroke-linecap="round"/>
          <circle cx="44" cy="52" r="2.8" fill="#221A26"/>
          <circle cx="43.2" cy="51" r="1" fill="#FFFFFF"/>
          <circle cx="67" cy="52" r="2.8" fill="#221A26"/>
          <circle cx="66.2" cy="51" r="1" fill="#FFFFFF"/>
          <path d="M52.5 60 Q55.5 57.2 58.5 60" stroke="#221A26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <ellipse cx="38" cy="57.5" rx="5.2" ry="3.2" fill="#FF77AD" opacity="0.82"/>
          <ellipse cx="73" cy="57.5" rx="5.2" ry="3.2" fill="#FF77AD" opacity="0.82"/>`;

      case 'sulk':
        return `
          <path d="M40 48 L48 51" stroke="#221A26" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M71 48 L63 51" stroke="#221A26" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="44" cy="53" r="2.3" fill="#221A26"/>
          <circle cx="67" cy="53" r="2.3" fill="#221A26"/>
          <path d="M51 61 Q56 56 61 61" stroke="#221A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

      case 'sweat':
        return `
          <circle cx="44" cy="52" r="2.8" fill="#221A26"/>
          <circle cx="67" cy="52" r="2.8" fill="#221A26"/>
          <ellipse cx="56" cy="59" rx="4" ry="3" fill="none" stroke="#221A26" stroke-width="2.5"/>
          <path d="M78 39 C78 39 83 45 83 48 C83 51 80.5 53 78 53 C75.5 53 73 51 73 48 C73 45 78 39 78 39 Z" fill="#00FFFF" stroke="#221A26" stroke-width="2"/>`;

      case 'sleepy':
        return `
          <path d="M40 53 Q44 56 48 53" stroke="#221A26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M63 53 Q67 56 71 53" stroke="#221A26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <circle cx="56" cy="59" r="2.5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.8"/>
          <text x="73" y="34" font-family="Mali" font-weight="700" font-size="13" fill="var(--accent-1)">zZ</text>`;

      default: // chill
        return `
          <path d="M52 55 Q56 61 60 55" stroke="#221A26" stroke-width="2.8" fill="none" stroke-linecap="round"/>
          <circle cx="44" cy="51" r="2.6" fill="#221A26"/>
          <circle cx="43.3" cy="50" r="0.9" fill="#FFFFFF"/>
          <circle cx="67" cy="51" r="2.6" fill="#221A26"/>
          <circle cx="66.3" cy="50" r="0.9" fill="#FFFFFF"/>
          <ellipse cx="39" cy="56" rx="4.5" ry="2.5" fill="#FE7BBF" opacity="0.8"/>
          <ellipse cx="72" cy="56" rx="4.5" ry="2.5" fill="#FE7BBF" opacity="0.8"/>`;
    }
  }

  // --- BỘ 12 NÉT MẶT CHO BÉ HẢI CẨU ---
  function getSealFaceSvg(expr) {
    const nose = `<ellipse cx="50" cy="51" rx="4" ry="2.6" fill="#221A26"/>`;
    switch (expr) {
      case 'happy':
        return `
          <path d="M33 46 Q37 41 41 46" stroke="#221A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <path d="M59 46 Q63 41 67 46" stroke="#221A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          ${nose}
          <path d="M43 55 Q50 63 57 55" stroke="#221A26" stroke-width="2.4" fill="#FE7BBF" stroke-linecap="round"/>
          <ellipse cx="29" cy="52" rx="5.2" ry="2.8" fill="#EC2B7A" opacity="0.55"/>
          <ellipse cx="71" cy="52" rx="5.2" ry="2.8" fill="#EC2B7A" opacity="0.55"/>`;

      case 'wink':
        return `
          <circle cx="37" cy="46" r="3.1" fill="#221A26"/>
          <circle cx="36" cy="44.8" r="1.1" fill="#FFFFFF"/>
          <path d="M59 46 Q63 41.5 67 46" stroke="#221A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          ${nose}
          <path d="M43 56 Q46.5 60 50 56 Q53.5 60 57 56" stroke="#221A26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <ellipse cx="30" cy="52" rx="4.8" ry="2.6" fill="#FE7BBF" opacity="0.8"/>
          <ellipse cx="70" cy="52" rx="4.8" ry="2.6" fill="#FE7BBF" opacity="0.8"/>`;

      case 'sparkle':
        return `
          <path d="M37 40.5 L38.6 44.4 L42.5 46 L38.6 47.6 L37 51.5 L35.4 47.6 L31.5 46 L35.4 44.4 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.4" stroke-linejoin="round"/>
          <path d="M63 40.5 L64.6 44.4 L68.5 46 L64.6 47.6 L63 51.5 L61.4 47.6 L57.5 46 L61.4 44.4 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.4" stroke-linejoin="round"/>
          ${nose}
          <path d="M44 55.5 Q50 62.5 56 55.5 Z" fill="#FE7BBF" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <ellipse cx="29" cy="53" rx="4.8" ry="2.4" fill="#FE7BBF" opacity="0.75"/>
          <ellipse cx="71" cy="53" rx="4.8" ry="2.4" fill="#FE7BBF" opacity="0.75"/>`;

      case 'love':
        return `
          <path d="M37 49.5 C37 49.5 32 46 32 43.2 C32 41.4 34.2 40.8 37 43 C39.8 40.8 42 41.4 42 43.2 C42 46 37 49.5 37 49.5 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="1.4"/>
          <path d="M63 49.5 C63 49.5 58 46 58 43.2 C58 41.4 60.2 40.8 63 43 C65.8 40.8 68 41.4 68 43.2 C68 46 63 49.5 63 49.5 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="1.4"/>
          ${nose}
          <path d="M44 56 Q50 61 56 56" stroke="#221A26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <ellipse cx="30" cy="53" rx="5" ry="2.6" fill="#FE7BBF" opacity="0.85"/>
          <ellipse cx="70" cy="53" rx="5" ry="2.6" fill="#FE7BBF" opacity="0.85"/>`;

      case 'derp':
        return `
          <circle cx="37" cy="46" r="4.3" fill="#FFFFFF" stroke="#221A26" stroke-width="2.1"/>
          <circle cx="38.2" cy="45.5" r="1.4" fill="#221A26"/>
          <circle cx="63" cy="46" r="4.3" fill="#FFFFFF" stroke="#221A26" stroke-width="2.1"/>
          <circle cx="61.8" cy="46.6" r="1.4" fill="#221A26"/>
          ${nose}
          <ellipse cx="50" cy="58.5" rx="3" ry="3.2" fill="#FE7BBF" stroke="#221A26" stroke-width="2"/>`;

      case 'smug':
        return `
          <line x1="32" y1="44" x2="42" y2="44" stroke="#221A26" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="38" cy="46.5" r="2.3" fill="#221A26"/>
          <line x1="58" y1="44" x2="68" y2="44" stroke="#221A26" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="64" cy="46.5" r="2.3" fill="#221A26"/>
          ${nose}
          <path d="M44 57.5 Q51 59.5 56.5 54.5" stroke="#221A26" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

      case 'shy':
        return `
          <circle cx="37" cy="46" r="2.8" fill="#221A26"/>
          <circle cx="36.2" cy="45" r="1" fill="#FFFFFF"/>
          <circle cx="63" cy="46" r="2.8" fill="#221A26"/>
          <circle cx="62.2" cy="45" r="1" fill="#FFFFFF"/>
          ${nose}
          <path d="M45 57 Q47.5 55 50 57 Q52.5 55 55 57" stroke="#221A26" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <ellipse cx="30" cy="52.5" rx="5.5" ry="2.9" fill="#FF77AD" opacity="0.72"/>
          <ellipse cx="70" cy="52.5" rx="5.5" ry="2.9" fill="#FF77AD" opacity="0.72"/>
          <path d="M27.5 54 L29.5 51 M30.5 54 L32.5 51 M67.5 54 L69.5 51 M70.5 54 L72.5 51" stroke="#EC2B7A" stroke-width="1.3" stroke-linecap="round"/>`;

      case 'pout':
        return `
          <path d="M33 42 L40 44.5" stroke="#221A26" stroke-width="2.3" stroke-linecap="round"/>
          <path d="M67 42 L60 44.5" stroke="#221A26" stroke-width="2.3" stroke-linecap="round"/>
          <circle cx="37" cy="47.2" r="2.9" fill="#221A26"/>
          <circle cx="36.2" cy="46.2" r="1" fill="#FFFFFF"/>
          <circle cx="63" cy="47.2" r="2.9" fill="#221A26"/>
          <circle cx="62.2" cy="46.2" r="1" fill="#FFFFFF"/>
          ${nose}
          <path d="M46 59 Q50 56 54 59" stroke="#221A26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <ellipse cx="30" cy="53" rx="5.2" ry="3" fill="#FF77AD" opacity="0.8"/>
          <ellipse cx="70" cy="53" rx="5.2" ry="3" fill="#FF77AD" opacity="0.8"/>`;

      case 'sulk':
        return `
          <path d="M33 43 L41 46" stroke="#221A26" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M67 43 L59 46" stroke="#221A26" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="37" cy="48" r="2.4" fill="#221A26"/>
          <circle cx="63" cy="48" r="2.4" fill="#221A26"/>
          ${nose}
          <path d="M44 59 Q50 54 56 59" stroke="#221A26" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

      case 'sweat':
        return `
          <circle cx="37" cy="46" r="3" fill="#221A26"/>
          <circle cx="63" cy="46" r="3" fill="#221A26"/>
          ${nose}
          <ellipse cx="50" cy="58" rx="4.5" ry="3" fill="none" stroke="#221A26" stroke-width="2.3"/>
          <path d="M77 35 C77 35 82 41 82 44 C82 47 79.5 49 77 49 C74.5 49 72 47 72 44 C72 41 77 35 77 35 Z" fill="#00FFFF" stroke="#221A26" stroke-width="2"/>`;

      case 'sleepy':
        return `
          <path d="M33 47 Q37 50 41 47" stroke="#221A26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M59 47 Q63 50 67 47" stroke="#221A26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          ${nose}
          <circle cx="50" cy="57" r="2.6" fill="#FE7BBF" stroke="#221A26" stroke-width="1.7"/>
          <text x="72" y="30" font-family="Mali" font-weight="700" font-size="13" fill="var(--accent-1)">zZ</text>`;

      default: // chill
        return `
          <circle cx="37" cy="46" r="3.1" fill="#221A26"/>
          <circle cx="36" cy="44.8" r="1.1" fill="#FFFFFF"/>
          <circle cx="63" cy="46" r="3.1" fill="#221A26"/>
          <circle cx="62" cy="44.8" r="1.1" fill="#FFFFFF"/>
          ${nose}
          <path d="M43 56 Q46.5 60 50 56 Q53.5 60 57 56" stroke="#221A26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <ellipse cx="30" cy="52" rx="4.8" ry="2.6" fill="#FE7BBF" opacity="0.75"/>
          <ellipse cx="70" cy="52" rx="4.8" ry="2.6" fill="#FE7BBF" opacity="0.75"/>`;
    }
  }

  // --- BỘ 12 NÉT MẶT CHO BÉ THIÊN NGA ---
  function getSwanFaceSvg(expr) {
    const beak = `<path d="M40.5 33 Q44 31 47.5 33 Q44 38.5 40.5 33 Z" fill="#FF9F43" stroke="#221A26" stroke-width="1.7" stroke-linejoin="round"/>`;
    switch (expr) {
      case 'happy':
        return `
          <path d="M35 29 Q38 25 41 29" stroke="#221A26" stroke-width="2.3" fill="none" stroke-linecap="round"/>
          <path d="M47 29 Q50 25 53 29" stroke="#221A26" stroke-width="2.3" fill="none" stroke-linecap="round"/>
          <ellipse cx="33" cy="33.5" rx="4.2" ry="2.3" fill="#EC2B7A" opacity="0.58"/>
          <ellipse cx="55" cy="33.5" rx="4.2" ry="2.3" fill="#EC2B7A" opacity="0.58"/>
          ${beak}`;

      case 'wink':
        return `
          <circle cx="38" cy="29" r="2.6" fill="#221A26"/>
          <circle cx="37.2" cy="28" r="0.9" fill="#FFFFFF"/>
          <path d="M47 29 Q50 25.5 53 29" stroke="#221A26" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <ellipse cx="33" cy="33.5" rx="3.9" ry="2.1" fill="#FE7BBF" opacity="0.82"/>
          <ellipse cx="55" cy="33.5" rx="3.9" ry="2.1" fill="#FE7BBF" opacity="0.82"/>
          ${beak}`;

      case 'sparkle':
        return `
          <path d="M38 24.5 L39.2 27.8 L42.5 29 L39.2 30.2 L38 33.5 L36.8 30.2 L33.5 29 L36.8 27.8 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.2"/>
          <path d="M50 24.5 L51.2 27.8 L54.5 29 L51.2 30.2 L50 33.5 L48.8 30.2 L45.5 29 L48.8 27.8 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.2"/>
          <ellipse cx="33" cy="34" rx="3.8" ry="2" fill="#FE7BBF" opacity="0.8"/>
          <ellipse cx="55" cy="34" rx="3.8" ry="2" fill="#FE7BBF" opacity="0.8"/>
          ${beak}`;

      case 'love':
        return `
          <path d="M38 32 C38 32 34.2 29.4 34.2 27.3 C34.2 26 36 25.6 38 27.2 C40 25.6 41.8 26 41.8 27.3 C41.8 29.4 38 32 38 32 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="1.2"/>
          <path d="M50 32 C50 32 46.2 29.4 46.2 27.3 C46.2 26 48 25.6 50 27.2 C52 25.6 53.8 26 53.8 27.3 C53.8 29.4 50 32 50 32 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="1.2"/>
          <ellipse cx="33" cy="34" rx="4" ry="2.2" fill="#FE7BBF" opacity="0.85"/>
          <ellipse cx="55" cy="34" rx="4" ry="2.2" fill="#FE7BBF" opacity="0.85"/>
          ${beak}`;

      case 'derp':
        return `
          <circle cx="38" cy="29" r="3.4" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="39" cy="28.6" r="1.1" fill="#221A26"/>
          <circle cx="50" cy="29" r="3.4" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="49" cy="29.4" r="1.1" fill="#221A26"/>
          ${beak}`;

      case 'smug':
        return `
          <line x1="34.5" y1="27.5" x2="41.5" y2="27.5" stroke="#221A26" stroke-width="2.1" stroke-linecap="round"/>
          <circle cx="38.6" cy="29.5" r="1.8" fill="#221A26"/>
          <line x1="46.5" y1="27.5" x2="53.5" y2="27.5" stroke="#221A26" stroke-width="2.1" stroke-linecap="round"/>
          <circle cx="50.6" cy="29.5" r="1.8" fill="#221A26"/>
          <ellipse cx="33" cy="33.5" rx="3.5" ry="1.9" fill="#FE7BBF" opacity="0.6"/>
          <ellipse cx="55" cy="33.5" rx="3.5" ry="1.9" fill="#FE7BBF" opacity="0.6"/>
          ${beak}`;

      case 'shy':
        return `
          <circle cx="38" cy="29" r="2.3" fill="#221A26"/>
          <circle cx="37.3" cy="28.2" r="0.8" fill="#FFFFFF"/>
          <circle cx="50" cy="29" r="2.3" fill="#221A26"/>
          <circle cx="49.3" cy="28.2" r="0.8" fill="#FFFFFF"/>
          <ellipse cx="33" cy="33.8" rx="4.4" ry="2.3" fill="#FF77AD" opacity="0.78"/>
          <ellipse cx="55" cy="33.8" rx="4.4" ry="2.3" fill="#FF77AD" opacity="0.78"/>
          <path d="M31 35 L32.5 32.5 M33.5 35 L35 32.5 M53 35 L54.5 32.5 M55.5 35 L57 32.5" stroke="#EC2B7A" stroke-width="1.1" stroke-linecap="round"/>
          ${beak}`;

      case 'pout':
        return `
          <path d="M35 25.5 L40.5 27.5" stroke="#221A26" stroke-width="2" stroke-linecap="round"/>
          <path d="M53 25.5 L47.5 27.5" stroke="#221A26" stroke-width="2" stroke-linecap="round"/>
          <circle cx="38" cy="29.8" r="2.3" fill="#221A26"/>
          <circle cx="50" cy="29.8" r="2.3" fill="#221A26"/>
          <ellipse cx="33" cy="34" rx="4.2" ry="2.3" fill="#FF77AD" opacity="0.82"/>
          <ellipse cx="55" cy="34" rx="4.2" ry="2.3" fill="#FF77AD" opacity="0.82"/>
          ${beak}`;

      case 'sulk':
        return `
          <path d="M35 26 L41 28.5" stroke="#221A26" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M53 26 L47 28.5" stroke="#221A26" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="38" cy="30" r="2.1" fill="#221A26"/>
          <circle cx="50" cy="30" r="2.1" fill="#221A26"/>
          ${beak}`;

      case 'sweat':
        return `
          <circle cx="38" cy="29" r="2.5" fill="#221A26"/>
          <circle cx="50" cy="29" r="2.5" fill="#221A26"/>
          ${beak}
          <path d="M62 23 C62 23 66 28 66 30.5 C66 32.8 64.2 34.5 62 34.5 C59.8 34.5 58 32.8 58 30.5 C58 28 62 23 62 23 Z" fill="#00FFFF" stroke="#221A26" stroke-width="1.8"/>`;

      case 'sleepy':
        return `
          <path d="M35 30 Q38 32.5 41 30" stroke="#221A26" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="M47 30 Q50 32.5 53 30" stroke="#221A26" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          ${beak}
          <text x="61" y="24" font-family="Mali" font-weight="700" font-size="12" fill="var(--accent-1)">zZ</text>`;

      default: // chill
        return `
          <circle cx="38" cy="29" r="2.6" fill="#221A26"/>
          <circle cx="37.2" cy="28" r="0.9" fill="#FFFFFF"/>
          <circle cx="50" cy="29" r="2.6" fill="#221A26"/>
          <circle cx="49.2" cy="28" r="0.9" fill="#FFFFFF"/>
          <ellipse cx="33" cy="33.5" rx="3.8" ry="2.1" fill="#FE7BBF" opacity="0.78"/>
          <ellipse cx="55" cy="33.5" rx="3.8" ry="2.1" fill="#FE7BBF" opacity="0.78"/>
          ${beak}`;
    }
  }

  // Cập nhật đúng lớp khuôn mặt .mascot-face-layer (không vẽ lại toàn bộ SVG nên siêu mượt)
  function swapFaceExpressionOnly(expr) {
    const host = document.getElementById('bunnySvgHost');
    if (!host) return;
    const faceLayer = host.querySelector('.mascot-face-layer');
    if (!faceLayer) return;

    const mType = getActiveMascotType();
    if (mType === 'swan') {
      faceLayer.innerHTML = getSwanFaceSvg(expr);
    } else if (mType === 'seal') {
      faceLayer.innerHTML = getSealFaceSvg(expr);
    } else {
      faceLayer.innerHTML = getBunnyFaceSvg(expr);
    }

    faceLayer.classList.remove('mascot-face-pop');
    void faceLayer.offsetWidth;
    faceLayer.classList.add('mascot-face-pop');
  }

  function resetExpressionCycle() {
    clearInterval(exprTimerId);
    exprTimerId = setInterval(() => {
      if (document.hidden) return;
      currentExpr = pickNextExpression(currentExpr);
      swapFaceExpressionOnly(currentExpr);
    }, 5000);
  }

  /* -------------------------------------------------
     4. PHỤ KIỆN CƠ BẢN & ĐỒ LOLITA CHO BÉ THỎ
     ------------------------------------------------- */
  function getBunnyBaseAccSvg(acc) {
    if (acc === 'flower') {
      return `
        <g transform="translate(65, 22) rotate(12)">
          <circle cx="0" cy="-6" r="5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="6" cy="-1" r="5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="4" cy="6" r="5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="-4" cy="6" r="5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="-6" cy="-1" r="5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="0" cy="1" r="4" fill="#CEFF32" stroke="#221A26" stroke-width="1.8"/>
        </g>`;
    }
    if (acc === 'sparkle') {
      return `
        <path d="M18 22 C19 28 22 31 28 32 C22 33 19 36 18 42 C17 36 14 33 8 32 C14 31 17 28 18 22 Z" fill="#CEFF32" stroke="#221A26" stroke-width="2"/>
        <path d="M84 18 C85 22 87 24 91 25 C87 26 85 28 84 32 C83 28 81 26 77 25 C81 24 83 22 84 18 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="2"/>`;
    }
    if (acc === 'crown') {
      return `
        <path d="M36 22 L41 9 L50 17 L56 7 L62 17 L71 9 L75 22 Z" fill="#EEF660" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>`;
    }
    if (acc === 'shades') {
      return `
        <rect x="35" y="45" width="18" height="11" rx="4" fill="#221A26" stroke="#00FFFF" stroke-width="2"/>
        <rect x="58" y="45" width="18" height="11" rx="4" fill="#221A26" stroke="#00FFFF" stroke-width="2"/>
        <line x1="53" y1="50" x2="58" y2="50" stroke="#00FFFF" stroke-width="2.5"/>`;
    }
    if (acc === 'cat') {
      return `
        <g transform="translate(72, 62) scale(0.55)">
          <ellipse cx="18" cy="22" rx="14" ry="12" fill="#221A26"/>
          <polygon points="8,14 11,3 17,12" fill="#221A26"/>
          <polygon points="28,14 25,3 19,12" fill="#221A26"/>
          <path d="M5 20 Q-6 12 2 28 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2"/>
          <path d="M31 20 Q42 12 34 28 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2"/>
          <circle cx="14" cy="21" r="2" fill="#CEFF32"/>
          <circle cx="22" cy="21" r="2" fill="#CEFF32"/>
        </g>`;
    }
    return '';
  }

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

  function renderBunnySvg(expr) {
    return `
      <svg class="bunny-svg" id="bunnySvgEl" viewBox="0 0 100 100" fill="none">
        <path d="M32 36 C28 16 40 12 45 28 C48 27 53 27 57 28 C61 12 74 15 69 36 C82 44 85 66 76 78 C68 88 34 88 25 78 C15 66 19 45 32 36 Z"
              fill="none" stroke="var(--bunny-aura)" stroke-width="9" stroke-linejoin="round" opacity="0.6"/>
        <path d="M32 36 C28 16 40 12 45 28 C48 27 53 27 57 28 C61 12 74 15 69 36 C82 44 85 66 76 78 C68 88 34 88 25 78 C15 66 19 45 32 36 Z"
              fill="#FFFFFF" stroke="var(--bunny-outline)" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M27 65 Q33 63 34 69" stroke="#221A26" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M74 65 Q68 63 67 69" stroke="#221A26" stroke-width="2.6" stroke-linecap="round"/>
        <g class="mascot-face-layer">${getBunnyFaceSvg(expr)}</g>
        ${getBunnyBaseAccSvg(state.equippedAccessory)}
        ${getBunnyLolitaSvg(state.equippedAccessory)}
      </svg>`;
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

  function renderSealSvg(expr) {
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
        <g class="mascot-face-layer">${getSealFaceSvg(expr)}</g>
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
          <path d="M31 20 L36 10 L42 16 L45 7 L49 16 L55 10 L58 20 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="45" cy="14" r="2.4" fill="#93C5FD"/>
          <path d="M20 71 Q28 62 36 69 Q46 61 56 69 Q66 61 76 69 Q84 63 87 72 Q72 80 54 79 Q36 80 20 71 Z"
                fill="#FFFFFF" stroke="#93C5FD" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M20 71 Q54 79 87 72" stroke="#221A26" stroke-width="1.8" fill="none"/>
          <path class="swan-sparkle" d="M16 26 L18 30 L22 32 L18 34 L16 38 L14 34 L10 32 L14 30 Z" fill="#E0F2FE" stroke="#221A26" stroke-width="1.3"/>
          <path class="swan-sparkle-delay" d="M84 30 L85.5 34 L89.5 35.5 L85.5 37 L84 41 L82.5 37 L78.5 35.5 L82.5 34 Z" fill="#FCE79D" stroke="#221A26" stroke-width="1.3"/>`;

      case 'swan-rose-ballet':
        return `
          <circle cx="35" cy="19" r="4.5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="44" cy="16" r="5" fill="#EC2B7A" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="53" cy="19" r="4.5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.6"/>
          <path d="M19 72 Q29 61 39 69 Q50 60 61 69 Q71 61 81 70 Q86 67 88 73 Q68 82 50 80 Q32 82 19 72 Z"
                fill="#FFB3D9" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <path d="M36 48 Q44 52 52 48" stroke="#EC2B7A" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="44" cy="50" r="3" fill="#FFF0F6" stroke="#221A26" stroke-width="1.4"/>
          <ellipse class="swan-float-fx" cx="15" cy="40" rx="4" ry="2.2" transform="rotate(-25 15 40)" fill="#FE7BBF" stroke="#221A26" stroke-width="1.2"/>
          <ellipse class="swan-float-fx" cx="85" cy="36" rx="3.8" ry="2" transform="rotate(28 85 36)" fill="#FF77AD" stroke="#221A26" stroke-width="1.2" style="animation-delay:0.8s"/>`;

      case 'swan-odile':
        return `
          <path d="M31 20 L36 9 L42 15 L45 6 L49 15 L55 9 L58 20 Z" fill="#221A26" stroke="#EC2B7A" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="45" cy="13" r="2.6" fill="#FF2A54"/>
          <path d="M35 47 Q44 52 53 47" stroke="#221A26" stroke-width="4" fill="none" stroke-linecap="round"/>
          <circle cx="44" cy="51" r="2.6" fill="#FF2A54"/>
          <path d="M19 71 Q29 61 39 69 Q50 60 61 69 Q72 61 85 71 Q68 82 50 80 Q32 82 19 71 Z"
                fill="#221A26" stroke="#EC2B7A" stroke-width="2" stroke-linejoin="round"/>
          <path class="swan-sparkle" d="M84 26 L86 30 L90 32 L86 34 L84 38 L82 34 L78 32 L82 30 Z" fill="#FF2A54" stroke="#221A26" stroke-width="1.2"/>`;

      case 'swan-ice-queen':
        return `
          <path d="M35 19 L39 10 L44 16 L46 7 L50 16 L55 11 L56 19 Z" fill="#BAE6FD" stroke="#0284C7" stroke-width="2" stroke-linejoin="round"/>
          <path d="M23 68 Q52 78 82 67 L78 78 Q52 86 27 78 Z" fill="rgba(56, 189, 248, 0.78)" stroke="#0284C7" stroke-width="2"/>
          <circle cx="40" cy="73" r="2" fill="#FFFFFF"/>
          <circle cx="54" cy="76" r="2.2" fill="#FFFFFF"/>
          <circle cx="68" cy="73" r="2" fill="#FFFFFF"/>
          <g class="swan-sparkle" transform="translate(15, 34)">
            <path d="M0 -6 V6 M-6 0 H6 M-4 -4 L4 4 M-4 4 L4 -4" stroke="#00B2D7" stroke-width="2" stroke-linecap="round"/>
          </g>
          <g class="swan-sparkle-delay" transform="translate(86, 36)">
            <path d="M0 -5 V5 M-5 0 H5 M-3.5 -3.5 L3.5 3.5 M-3.5 3.5 L3.5 -3.5" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
          </g>`;

      case 'swan-aurora-skate':
        return `
          <path class="swan-float-fx" d="M10 66 Q26 42 46 52 T88 28" stroke="#00FFFF" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>
          <path class="swan-float-fx" d="M12 70 Q28 46 48 56 T89 33" stroke="#C084FC" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.85"/>
          <path d="M36 18 Q44 10 53 18" stroke="#00FFFF" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="44" cy="14" r="3" fill="#FE7BBF" stroke="#221A26" stroke-width="1.4"/>
          <path class="swan-sparkle" d="M16 24 L18 28 L22 30 L18 32 L16 36 L14 32 L10 30 L14 28 Z" fill="#00FFFF" stroke="#221A26" stroke-width="1.2"/>`;

      case 'swan-olympic-gold':
        return `
          <path d="M36 45 L44 61 L52 45" stroke="#EC2B7A" stroke-width="3.2" fill="none" stroke-linejoin="round"/>
          <circle cx="44" cy="63" r="6.8" fill="#FACC15" stroke="#221A26" stroke-width="2"/>
          <path d="M44 59 L45.3 61.8 L48 62.2 L46 64.1 L46.5 66.8 L44 65.5 L41.5 66.8 L42 64.1 L40 62.2 L42.7 61.8 Z" fill="#FFFDF5"/>
          <path d="M34 86 L46 86 L46 91 L33 91 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <path d="M31 94 H49 Q52 94 53 91" stroke="#94A3B8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path d="M56 86 L68 86 L68 91 L55 91 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <path d="M53 94 H71 Q74 94 75 91" stroke="#94A3B8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path class="swan-sparkle" d="M84 24 L86 29 L91 31 L86 33 L84 38 L82 33 L77 31 L82 29 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.3"/>`;

      case 'swan-baroque':
        return `
          <g transform="translate(46, 17) rotate(10)">
            <ellipse cx="0" cy="4" rx="14" ry="4.5" fill="#FFFDF5" stroke="#221A26" stroke-width="2"/>
            <path d="M-8 3 C-8 -6 8 -6 8 3" fill="#FCE79D" stroke="#221A26" stroke-width="2"/>
            <circle cx="7" cy="1" r="3.2" fill="#EC2B7A" stroke="#221A26" stroke-width="1.4"/>
          </g>
          <circle cx="36" cy="47" r="2.7" fill="#FFFFFF" stroke="#221A26" stroke-width="1.4"/>
          <circle cx="41" cy="50" r="2.7" fill="#FFFFFF" stroke="#221A26" stroke-width="1.4"/>
          <circle cx="47" cy="50" r="2.7" fill="#FFFFFF" stroke="#221A26" stroke-width="1.4"/>
          <circle cx="52" cy="47" r="2.7" fill="#FFFFFF" stroke="#221A26" stroke-width="1.4"/>
          <circle cx="44" cy="55" r="3.4" fill="#FCE79D" stroke="#221A26" stroke-width="1.4"/>
          <text class="swan-float-fx" x="78" y="34" font-family="Mali" font-weight="700" font-size="14" fill="#D97706">𝄞</text>`;

      case 'swan-violin':
        return `
          <polygon points="36,47 44,50 36,54" fill="#BE123C" stroke="#221A26" stroke-width="1.6"/>
          <polygon points="52,47 44,50 52,54" fill="#BE123C" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="44" cy="50" r="2.6" fill="#FCE79D" stroke="#221A26" stroke-width="1.3"/>
          <g class="swan-float-fx" transform="translate(69, 44) rotate(18)">
            <rect x="6" y="-10" width="3.5" height="14" fill="#451A03" stroke="#221A26" stroke-width="1.3"/>
            <path d="M3 4 C-2 8 1 13 3 15 C0 19 2 25 8 25 C14 25 16 19 13 15 C15 13 18 8 13 4 Z" fill="#B45309" stroke="#221A26" stroke-width="1.8"/>
            <line x1="8" y1="-8" x2="8" y2="21" stroke="#FDE68A" stroke-width="1.3"/>
          </g>
          <text class="swan-sparkle" x="11" y="34" font-family="Mali" font-weight="700" font-size="13" fill="#BE123C">♪</text>
          <text class="swan-sparkle-delay" x="16" y="52" font-family="Mali" font-weight="700" font-size="13" fill="#D97706">♫</text>`;

      case 'swan-royal-opera':
        return `
          <path d="M31 20 L34 7 L41 14 L45 4 L49 14 L56 7 L58 20 Z" fill="#FACC15" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="45" cy="13" r="2.8" fill="#E11D48" stroke="#221A26" stroke-width="1.2"/>
          <circle cx="34" cy="6" r="2" fill="#FFFDF5"/>
          <circle cx="45" cy="3" r="2.3" fill="#FFFDF5"/>
          <circle cx="56" cy="6" r="2" fill="#FFFDF5"/>
          <path d="M24 63 Q52 72 82 62 L85 79 Q52 88 20 79 Z" fill="#BE123C" stroke="#221A26" stroke-width="2.2"/>
          <path d="M24 63 Q34 58 44 63 Q54 58 64 63 Q74 58 82 62" stroke="#FFFFFF" stroke-width="4.2" fill="none" stroke-linecap="round"/>
          <path class="swan-sparkle" d="M14 24 L16 29 L21 31 L16 33 L14 38 L12 33 L7 31 L12 29 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.3"/>
          <path class="swan-sparkle-delay" d="M86 24 L88 28 L92 30 L88 32 L86 36 L84 32 L80 30 L84 28 Z" fill="#FE7BBF" stroke="#221A26" stroke-width="1.3"/>`;

      default:
        return `
          <path class="swan-sparkle" d="M82 28 L83.5 31.5 L87 33 L83.5 34.5 L82 38 L80.5 34.5 L77 33 L80.5 31.5 Z" fill="#FCE79D" stroke="#221A26" stroke-width="1.2"/>`;
    }
  }

  function renderSwanSvg(expr) {
    const isBlackSwan = state.swanEquipped === 'swan-odile';
    const bodyFill = isBlackSwan ? '#332C3B' : '#FFFFFF';
    const wingFill = isBlackSwan ? '#221A26' : '#FFFDF8';

    return `
      <svg class="bunny-svg swan-svg" id="swanSvgEl" viewBox="0 0 100 100" fill="none">
        <path d="M44 18 C54 18 59 26 57 35 C55 41 51 44 52 51 C63 50 74 52 84 48 C83 62 79 81 52 85 C27 87 19 74 23 60 C26 51 32 48 34 42 C29 35 31 18 44 18 Z"
              fill="none" stroke="var(--bunny-aura)" stroke-width="8" stroke-linejoin="round" opacity="0.58"/>
        <path d="M44 18 C54 18 59 26 57 35 C55 41 51 44 52 51 C63 50 74 52 84 48 C83 62 79 81 52 85 C27 87 19 74 23 60 C26 51 32 48 34 42 C29 35 31 18 44 18 Z"
              fill="${bodyFill}" stroke="var(--bunny-outline)" stroke-width="3" stroke-linejoin="round"/>
        <path d="M42 58 C53 51 70 55 75 65 C65 73 48 73 41 65 C45 63 45 60 42 58 Z"
              fill="${wingFill}" stroke="var(--bunny-outline)" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M26 89 Q44 93 62 89 Q72 87 80 89" stroke="var(--accent-4, #93C5FD)" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/>
        <g class="mascot-face-layer">${getSwanFaceSvg(expr)}</g>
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
    if (forcedMood) {
      currentExpr = forcedMood;
      resetExpressionCycle();
      return forcedMood;
    }
    if (currentExpr) return currentExpr;

    const tasksToday = state.tasks.filter(t => t.date === selectedDate);
    const pendingToday = tasksToday.filter(t => !t.done);
    const hasSulkTask = state.tasks.some(t => !t.done && (t.postponed || 0) >= 3);
    const energy = state.energyByDate[selectedDate] ?? 3;

    if (hasSulkTask) currentExpr = 'sulk';
    else if (energy === 1 && pendingToday.length > 3) currentExpr = 'sweat';
    else if (energy === 1) currentExpr = 'sleepy';
    else if (tasksToday.length > 0 && pendingToday.length === 0) currentExpr = 'happy';
    else currentExpr = 'chill';
    return currentExpr;
  }

  window.renderBunnyMascot = function (forcedMood = null) {
    ensureAddonState();
    const expr = detectMood(forcedMood);
    const host = document.getElementById('bunnySvgHost');

    if (host) {
      if (state.activeMascot === 'swan' && isSwanUnlocked()) {
        host.innerHTML = renderSwanSvg(expr);
      } else if (state.activeMascot === 'seal' && isSealUnlocked()) {
        host.innerHTML = renderSealSvg(expr);
      } else {
        host.innerHTML = renderBunnySvg(expr);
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
      // Bấm chọt là đổi sang 1 biểu cảm mới liền tay & reset chu kỳ 5s
      currentExpr = pickNextExpression(currentExpr);
      swapFaceExpressionOnly(currentExpr);
      resetExpressionCycle();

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
  resetExpressionCycle();
   /* -------------------------------------------------
     10. TỦ ĐỒ THƯỢNG LƯU (13 BỘ SIÊU PHẨM 220 - 750 XU + XEM TRƯỚC SVG)
     ------------------------------------------------- */
  const LUXURY_BUNNY = [
    {
      id: 'lux-tarot-oracle',
      name: 'Tiên Tri Tarot Nhũ Vàng',
      price: 220,
      rarity: 'SSR • Tarot',
      bg: 'linear-gradient(145deg, #0E172E, #1D2D50)',
      svg: `
        <path d="M22 69 Q55 83 84 68 L88 85 Q55 95 18 85 Z" fill="#13213D" stroke="#E5C169" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M25 71 Q55 82 81 70" stroke="#F6E299" stroke-width="1.4" stroke-dasharray="3 3" fill="none"/>
        <circle cx="55" cy="77" r="4" fill="#E5C169" stroke="#221A26" stroke-width="1.3"/>
        <path d="M43 17 A11 11 0 1 0 65 17 A8.5 8.5 0 1 1 43 17 Z" fill="#F6E299" stroke="#221A26" stroke-width="1.5"/>
        <path class="lx-twinkle" d="M54 5 L55.5 9 L59.5 10.5 L55.5 12 L54 16 L52.5 12 L48.5 10.5 L52.5 9 Z" fill="#FFF5C4" stroke="#221A26" stroke-width="1"/>
        <g class="lx-float" transform="translate(8, 36) rotate(-14)">
          <rect x="0" y="0" width="13" height="20" rx="2.5" fill="#121E36" stroke="#E5C169" stroke-width="1.6"/>
          <circle cx="6.5" cy="10" r="3" fill="#8FBDB3"/>
        </g>
        <g class="lx-float-d" transform="translate(81, 34) rotate(14)">
          <rect x="0" y="0" width="13" height="20" rx="2.5" fill="#121E36" stroke="#E5C169" stroke-width="1.6"/>
          <path d="M6.5 6 L8 10 L6.5 14 L5 10 Z" fill="#F6E299"/>
        </g>`
    },
    {
      id: 'lux-matcha-witch',
      name: 'Phù Thủy Uji Matcha',
      price: 260,
      rarity: 'SSR • Matcha',
      bg: 'linear-gradient(145deg, #ECFCCB, #D9F99D)',
      svg: `
        <g transform="translate(52, 22) rotate(-9)">
          <ellipse cx="0" cy="7" rx="28" ry="6.5" fill="#3F6212" stroke="#221A26" stroke-width="2.2"/>
          <path d="M-16 6 C-12 -14 4 -22 14 -17 C6 -11 10 -1 16 6 Z" fill="#4D7C0F" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M-14 3 Q0 8 14 3" stroke="#FE7BBF" stroke-width="3.6" fill="none" stroke-linecap="round"/>
          <rect x="-4" y="1" width="8" height="6" rx="1.5" fill="#FACC15" stroke="#221A26" stroke-width="1.4"/>
        </g>
        <path d="M32 73 Q55 86 78 73 L74 84 Q55 92 36 84 Z" fill="#65A30D" stroke="#221A26" stroke-width="2.1"/>
        <path d="M40 76 Q55 83 70 76" stroke="#FFFDF5" stroke-width="2.4" stroke-dasharray="4 3" fill="none"/>
        <g class="lx-float" transform="translate(76, 52)">
          <ellipse cx="8" cy="14" rx="9" ry="3" fill="#FFFDF5" stroke="#221A26" stroke-width="1.5"/>
          <path d="M1 7 H15 L13 14 H3 Z" fill="#84CC16" stroke="#221A26" stroke-width="1.6"/>
          <path d="M15 8 C19 8 19 13 14 13" stroke="#221A26" stroke-width="1.6" fill="none"/>
        </g>
        <path class="lx-twinkle" d="M18 32 L19.5 36 L23.5 37.5 L19.5 39 L18 43 L16.5 39 L12.5 37.5 L16.5 36 Z" fill="#FACC15" stroke="#221A26" stroke-width="1"/>`
    },
    {
      id: 'lux-celestial-empress',
      name: 'Nữ Hoàng Tinh Vân',
      price: 350,
      rarity: 'Haute • Vũ Trụ',
      bg: 'linear-gradient(145deg, #2E1065, #4C1D95)',
      svg: `
        <ellipse class="lx-float" cx="54" cy="23" rx="34" ry="8" transform="rotate(-12 54 23)" fill="none" stroke="#C084FC" stroke-width="2.6" opacity="0.88"/>
        <ellipse class="lx-float" cx="54" cy="23" rx="34" ry="8" transform="rotate(-12 54 23)" fill="none" stroke="#FDE047" stroke-width="1.2" stroke-dasharray="5 5"/>
        <path d="M41 25 L47 11 L54 19 L61 11 L66 25 Z" fill="#E9D5FF" stroke="#221A26" stroke-width="1.9" stroke-linejoin="round"/>
        <polygon points="54,13 57,18 54,23 51,18" fill="#38BDF8" stroke="#221A26" stroke-width="1.2"/>
        <path d="M27 72 Q55 88 82 72 L78 86 Q55 95 31 86 Z" fill="#3B0764" stroke="#E9D5FF" stroke-width="2"/>
        <circle cx="44" cy="82" r="1.7" fill="#FDE047"/>
        <circle cx="56" cy="85" r="2" fill="#38BDF8"/>
        <circle cx="67" cy="81" r="1.6" fill="#F472B6"/>
        <circle class="lx-twinkle" cx="18" cy="28" r="4.5" fill="#F472B6" stroke="#221A26" stroke-width="1.4"/>
        <ellipse cx="18" cy="28" rx="9" ry="2.5" transform="rotate(-22 18 28)" fill="none" stroke="#FDE047" stroke-width="1.4"/>`
    },
    {
      id: 'lux-sakura-shrine',
      name: 'Tiểu Thư Hoa Anh Đào',
      price: 420,
      rarity: 'Haute • Nhật Bản',
      bg: 'linear-gradient(145deg, #FFE4E6, #FBCFE8)',
      svg: `
        <path d="M29 71 L55 83 L80 71 L76 88 Q55 94 33 88 Z" fill="#F9A8D4" stroke="#221A26" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M35 72 L55 84 L75 72" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>
        <rect x="42" y="79" width="26" height="9" rx="3" fill="#EC2B7A" stroke="#221A26" stroke-width="1.8"/>
        <circle cx="55" cy="83.5" r="3" fill="#FACC15" stroke="#221A26" stroke-width="1.3"/>
        <g transform="translate(69, 25)">
          <circle cx="0" cy="-6" r="4.8" fill="#FDA4AF" stroke="#221A26" stroke-width="1.5"/>
          <circle cx="5.8" cy="-1.5" r="4.8" fill="#FDA4AF" stroke="#221A26" stroke-width="1.5"/>
          <circle cx="3.6" cy="5.2" r="4.8" fill="#FDA4AF" stroke="#221A26" stroke-width="1.5"/>
          <circle cx="-3.6" cy="5.2" r="4.8" fill="#FDA4AF" stroke="#221A26" stroke-width="1.5"/>
          <circle cx="-5.8" cy="-1.5" r="4.8" fill="#FDA4AF" stroke="#221A26" stroke-width="1.5"/>
          <circle cx="0" cy="0.5" r="3.4" fill="#FEF08A" stroke="#221A26" stroke-width="1.4"/>
          <path d="M5 7 Q10 18 8 28" stroke="#EC2B7A" stroke-width="2" fill="none"/>
          <circle cx="8" cy="28" r="2.8" fill="#FBCFE8" stroke="#221A26" stroke-width="1.2"/>
        </g>
        <ellipse class="lx-float" cx="16" cy="40" rx="4.5" ry="2.5" transform="rotate(-25 16 40)" fill="#FDA4AF" stroke="#221A26" stroke-width="1.1"/>
        <ellipse class="lx-float-d" cx="87" cy="56" rx="4" ry="2.2" transform="rotate(30 87 56)" fill="#F9A8D4" stroke="#221A26" stroke-width="1.1"/>`
    },
    {
      id: 'lux-eclipse-seraph',
      name: 'Thiên Thần Nhật Thực',
      price: 500,
      rarity: 'Giới Hạn',
      bg: 'linear-gradient(145deg, #1E1B4B, #312E81)',
      svg: `
        <g class="lx-float">
          <circle cx="54" cy="14" r="12" fill="none" stroke="#FACC15" stroke-width="2.8"/>
          <circle cx="54" cy="14" r="8" fill="#1E1B4B" stroke="#FDE68A" stroke-width="1.5"/>
        </g>
        <path d="M23 50 C4 34 2 58 14 66 C5 71 12 82 25 74 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M80 50 C99 34 101 58 89 66 C98 71 91 82 78 74 Z" fill="#1E1B4B" stroke="#FACC15" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M35 74 Q55 84 75 74" stroke="#FACC15" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <polygon points="55,75 59,82 55,87 51,82" fill="#FACC15" stroke="#221A26" stroke-width="1.4"/>
        <path class="lx-twinkle" d="M13 24 L15 29 L20 31 L15 33 L13 38 L11 33 L6 31 L11 29 Z" fill="#FDE047" stroke="#221A26" stroke-width="1"/>
        <path class="lx-twinkle-d" d="M88 22 L90 27 L95 29 L90 31 L88 36 L86 31 L81 29 L86 27 Z" fill="#38BDF8" stroke="#221A26" stroke-width="1"/>`
    },
    {
      id: 'lux-royal-empress',
      name: 'Hoàng Hậu Pha Lê Vĩnh Cửu',
      price: 580,
      rarity: 'Đỉnh Cao VIP',
      bg: 'linear-gradient(145deg, #FEF3C7, #FDE68A)',
      svg: `
        <path d="M34 25 L37 9 L46 17 L54 4 L62 17 L71 9 L74 25 Z" fill="#FACC15" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="54" cy="14" r="3.4" fill="#EC2B7A" stroke="#221A26" stroke-width="1.3"/>
        <circle cx="43" cy="19" r="2.2" fill="#38BDF8"/>
        <circle cx="65" cy="19" r="2.2" fill="#38BDF8"/>
        <path d="M22 68 Q55 81 86 68 L90 88 Q55 96 18 88 Z" fill="#9F1239" stroke="#221A26" stroke-width="2.2"/>
        <path d="M22 68 Q34 62 45 68 Q55 62 66 68 Q76 62 86 68" stroke="#FFFFFF" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <g class="lx-float" transform="translate(82, 42) rotate(12)">
          <line x1="5" y1="6" x2="5" y2="34" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/>
          <polygon points="5,-2 10,6 5,13 0,6" fill="#FE7BBF" stroke="#221A26" stroke-width="1.5"/>
        </g>
        <path class="lx-twinkle" d="M16 20 L18 25 L23 27 L18 29 L16 34 L14 29 L9 27 L14 25 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.1"/>`
    }
  ];

  const LUXURY_SEAL = [
    {
      id: 'lux-seal-emperor',
      name: 'Hoàng Đế Hải Cẩu',
      price: 220,
      rarity: 'Đại Gia',
      bg: 'linear-gradient(145deg, #FEF3C7, #FDE68A)',
      svg: `
        <path d="M35 28 L38 14 L45 21 L50 10 L55 21 L62 14 L65 28 Z" fill="#FACC15" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="50" cy="20" r="3" fill="#E11D48" stroke="#221A26" stroke-width="1.2"/>
        <path d="M20 65 Q50 77 80 65 L84 84 Q50 92 16 84 Z" fill="#BE123C" stroke="#221A26" stroke-width="2.2"/>
        <path d="M20 65 Q35 59 50 65 Q65 59 80 65" stroke="#FFFFFF" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        <path class="lx-twinkle" d="M18 28 L20 33 L25 35 L20 37 L18 42 L16 37 L11 35 L16 33 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.1"/>`
    },
    {
      id: 'lux-seal-tarot',
      name: 'Pháp Sư Ánh Trăng',
      price: 300,
      rarity: 'SSR • Tarot',
      bg: 'linear-gradient(145deg, #0E172E, #1E3A5F)',
      svg: `
        <g transform="translate(50, 23) rotate(-6)">
          <ellipse cx="0" cy="6" rx="26" ry="6" fill="#1E293B" stroke="#E5C169" stroke-width="2"/>
          <path d="M-15 5 L0 -18 L15 5 Z" fill="#0F172A" stroke="#E5C169" stroke-width="2" stroke-linejoin="round"/>
          <path d="M-3 -7 A5 5 0 1 0 5 -7 A3.6 3.6 0 1 1 -3 -7 Z" fill="#FDE047"/>
        </g>
        <g class="lx-float" transform="translate(74, 56)">
          <circle cx="8" cy="8" r="8" fill="#8FBDB3" stroke="#E5C169" stroke-width="2"/>
          <circle cx="5.5" cy="5.5" r="2.2" fill="#FFFFFF" opacity="0.8"/>
        </g>`
    },
    {
      id: 'lux-seal-idol',
      name: 'Siêu Sao Sân Khấu',
      price: 380,
      rarity: 'Idol VIP',
      bg: 'linear-gradient(145deg, #FCE7F3, #E0E7FF)',
      svg: `
        <polygon points="37,39 39.5,44 45,45 41,49 42,54 37,51 32,54 33,49 29,45 34.5,44" fill="#EC2B7A" stroke="#221A26" stroke-width="1.6"/>
        <polygon points="63,39 65.5,44 71,45 67,49 68,54 63,51 58,54 59,49 55,45 60.5,44" fill="#00B2D7" stroke="#221A26" stroke-width="1.6"/>
        <line x1="44" y1="46" x2="56" y2="46" stroke="#221A26" stroke-width="2.2"/>
        <path d="M77 48 Q83 58 63 59" stroke="#221A26" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <circle cx="62" cy="59" r="3" fill="#FACC15" stroke="#221A26" stroke-width="1.4"/>
        <path class="lx-twinkle" d="M16 24 L18 29 L23 31 L18 33 L16 38 L14 33 L9 31 L14 29 Z" fill="#FE7BBF" stroke="#221A26" stroke-width="1.1"/>`
    },
    {
      id: 'lux-seal-dragon',
      name: 'Tiểu Long Vương Đại Dương',
      price: 480,
      rarity: 'Thần Thoại',
      bg: 'linear-gradient(145deg, #CFFAFE, #BAE6FD)',
      svg: `
        <path d="M34 30 C28 18 33 10 39 14 C36 18 37 23 41 28 Z" fill="#FACC15" stroke="#221A26" stroke-width="2"/>
        <path d="M66 30 C72 18 67 10 61 14 C64 18 63 23 59 28 Z" fill="#FACC15" stroke="#221A26" stroke-width="2"/>
        <path d="M12 80 Q28 70 44 80 T76 80 T92 78" stroke="#06B6D4" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="0.85"/>
        <circle class="lx-float" cx="18" cy="48" r="5" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.8"/>
        <circle class="lx-float-d" cx="84" cy="44" r="4.5" fill="#FEF08A" stroke="#221A26" stroke-width="1.5"/>`
    }
  ];

  const LUXURY_SWAN = [
    {
      id: 'lux-swan-constellation',
      name: 'Thiên Nga Ngân Hà',
      price: 480,
      rarity: 'Haute Couture',
      bg: 'linear-gradient(145deg, #0F172A, #312E81)',
      svg: `
        <path d="M35 19 A10 10 0 1 0 54 19 A7.5 7.5 0 1 1 35 19 Z" fill="#FDE047" stroke="#221A26" stroke-width="1.5"/>
        <path class="lx-float" d="M12 66 Q42 40 88 32" stroke="#C084FC" stroke-width="3.5" fill="none" stroke-linecap="round" opacity="0.85"/>
        <path d="M46 62 L57 58 L66 64 L56 69 Z" fill="none" stroke="#FDE047" stroke-width="1.5"/>
        <circle cx="46" cy="62" r="2.2" fill="#FFFFFF"/>
        <circle cx="57" cy="58" r="2.2" fill="#FDE047"/>
        <circle cx="66" cy="64" r="2.2" fill="#38BDF8"/>`
    },
    {
      id: 'lux-swan-gilded-rose',
      name: 'Hồng Nhung Dát Vàng',
      price: 580,
      rarity: 'Haute Couture',
      bg: 'linear-gradient(145deg, #FFE4E6, #FEF3C7)',
      svg: `
        <circle cx="35" cy="18" r="4.6" fill="#BE123C" stroke="#FACC15" stroke-width="1.6"/>
        <circle cx="44" cy="15" r="5.4" fill="#E11D48" stroke="#FACC15" stroke-width="1.6"/>
        <circle cx="53" cy="18" r="4.6" fill="#BE123C" stroke="#FACC15" stroke-width="1.6"/>
        <path d="M18 71 Q34 61 50 69 Q66 61 86 71 Q70 83 50 81 Q30 83 18 71 Z" fill="#9F1239" stroke="#FACC15" stroke-width="2.2"/>
        <path class="lx-twinkle" d="M84 26 L86 31 L91 33 L86 35 L84 40 L82 35 L77 33 L82 31 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.1"/>`
    },
    {
      id: 'lux-swan-celestial-queen',
      name: 'Nữ Hoàng Bạch Kim Vĩnh Cửu',
      price: 750,
      rarity: 'Huyền Thoại',
      bg: 'linear-gradient(145deg, #FEF9C3, #E0F2FE)',
      svg: `
        <g class="lx-float" transform="translate(44, 15)">
          <circle cx="0" cy="0" r="14" fill="none" stroke="#FACC15" stroke-width="2" stroke-dasharray="3 3"/>
          <path d="M-12 3 L-8 -9 L-2 -3 L0 -13 L2 -3 L8 -9 L12 3 Z" fill="#FFFDF5" stroke="#FACC15" stroke-width="2" stroke-linejoin="round"/>
        </g>
        <path d="M16 70 Q52 84 88 70 L83 83 Q52 92 21 83 Z" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2.2"/>
        <path class="lx-twinkle" d="M14 28 L16 33 L21 35 L16 37 L14 42 L12 37 L7 35 L12 33 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.1"/>
        <path class="lx-twinkle-d" d="M86 30 L88 35 L93 37 L88 39 L86 44 L84 39 L79 37 L84 35 Z" fill="#38BDF8" stroke="#221A26" stroke-width="1.1"/>`
    }
  ];

  const lxStyle = document.createElement('style');
  lxStyle.textContent = `
    .lx-float { transform-box: fill-box; transform-origin: center; animation: lxFloat 2.4s ease-in-out infinite; }
    .lx-float-d { transform-box: fill-box; transform-origin: center; animation: lxFloat 2.4s ease-in-out 1.1s infinite; }
    @keyframes lxFloat { 0%,100%{ transform: translateY(0px); } 50%{ transform: translateY(-5px); } }
    .lx-twinkle { transform-box: fill-box; transform-origin: center; animation: lxTwinkle 1.6s ease-in-out infinite; }
    .lx-twinkle-d { transform-box: fill-box; transform-origin: center; animation: lxTwinkle 1.6s ease-in-out 0.8s infinite; }
    @keyframes lxTwinkle { 0%,100%{ opacity:.35; transform:scale(.7) rotate(0deg); } 50%{ opacity:1; transform:scale(1.22) rotate(18deg); } }
    #shopModal .shop-item { border-radius: 18px !important; padding: 11px 9px !important; transition: transform 0.16s ease; }
    #shopModal .shop-item:hover { transform: translateY(-2px); }
    .lx-boutique-banner {
      grid-column: 1 / -1;
      background: linear-gradient(135deg, #131E3A 0%, #2B1B4D 55%, #4A1942 100%);
      color: #FFF7DF;
      border: 2.2px solid #E5C169;
      border-radius: 16px;
      padding: 10px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      box-shadow: 3px 3px 0 rgba(229, 193, 105, 0.45);
      font-family: var(--font-hand);
      margin-bottom: 2px;
    }
    .lx-lux-card {
      position: relative;
      overflow: hidden;
      border: 2.4px solid #D8B460 !important;
      background: linear-gradient(180deg, var(--surface-soft) 0%, var(--surface) 100%) !important;
      box-shadow: 3px 3px 0 rgba(216, 180, 96, 0.45) !important;
    }
    .lx-lux-card::before {
      content: "";
      position: absolute;
      top: -40%;
      left: -60%;
      width: 45%;
      height: 180%;
      background: linear-gradient(110deg, transparent, rgba(255, 248, 210, 0.32), transparent);
      transform: rotate(20deg);
      animation: lxShimmer 4.2s ease-in-out infinite;
      pointer-events: none;
    }
    @keyframes lxShimmer { 0%, 60% { left: -60%; } 100% { left: 135%; } }
    .lx-preview-frame {
      width: 100%;
      height: 86px;
      border-radius: 13px;
      border: 1.8px solid rgba(34, 26, 38, 0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 5px;
      position: relative;
    }
    .lx-rarity-pill {
      position: absolute;
      top: 5px;
      left: 6px;
      font-size: 9.5px;
      font-family: var(--font-hand);
      font-weight: 800;
      padding: 1px 6px;
      border-radius: 99px;
      background: linear-gradient(135deg, #FCE79D, #FE7BBF);
      color: #1F1624;
      border: 1.3px solid #221A26;
    }
  `;
  document.head.appendChild(lxStyle);

  function buildLuxPreviewSvg(mascotType, item) {
    let base = '';
    if (mascotType === 'swan') {
      base = `
        <path d="M44 18 C54 18 59 26 57 35 C55 41 51 44 52 51 C63 50 74 52 84 48 C83 62 79 81 52 85 C27 87 19 74 23 60 C26 51 32 48 34 42 C29 35 31 18 44 18 Z"
              fill="#FFFFFF" stroke="#221A26" stroke-width="2.6"/>
        <circle cx="38" cy="29" r="2.2" fill="#221A26"/><circle cx="50" cy="29" r="2.2" fill="#221A26"/>
        <path d="M41 33 Q44 31 47 33 Q44 37.5 41 33 Z" fill="#FF9F43" stroke="#221A26" stroke-width="1.4"/>`;
    } else if (mascotType === 'seal') {
      base = `
        <path d="M50 26 C69 26 78 43 78 61 C78 78 67 85 49 85 C30 85 19 76 20 59 C21 41 31 26 50 26 Z"
              fill="#F2F9FF" stroke="#221A26" stroke-width="2.6"/>
        <circle cx="37" cy="46" r="2.6" fill="#221A26"/><circle cx="63" cy="46" r="2.6" fill="#221A26"/>
        <ellipse cx="50" cy="51" rx="3.4" ry="2.2" fill="#221A26"/>`;
    } else {
      base = `
        <path d="M32 36 C28 16 40 12 45 28 C48 27 53 27 57 28 C61 12 74 15 69 36 C82 44 85 66 76 78 C68 88 34 88 25 78 C15 66 19 45 32 36 Z"
              fill="#FFFFFF" stroke="#221A26" stroke-width="2.6"/>
        <circle cx="44" cy="51" r="2.4" fill="#221A26"/><circle cx="67" cy="51" r="2.4" fill="#221A26"/>
        <path d="M52 55 Q56 60 60 55" stroke="#221A26" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
    }
    return `<svg viewBox="0 0 100 100" fill="none" style="width:74px;height:74px;overflow:visible;">${base}${item.svg}</svg>`;
  }

  function createLuxCard(item, mascotType) {
    const isSwan = mascotType === 'swan';
    const isSeal = mascotType === 'seal';
    const ownedList = isSwan ? (state.swanOwned || []) : (isSeal ? (state.sealOwned || []) : (state.ownedAccessories || []));
    const equippedId = isSwan ? state.swanEquipped : (isSeal ? state.sealEquipped : state.equippedAccessory);

    const owned = ownedList.includes(item.id);
    const equipped = equippedId === item.id;

    const card = document.createElement('div');
    card.className = `shop-item lx-lux-card ${equipped ? 'equipped' : ''}`;
    card.innerHTML = `
      <div class="lx-preview-frame" style="background:${item.bg};">
        <span class="lx-rarity-pill">${item.rarity}</span>
        ${buildLuxPreviewSvg(mascotType, item)}
      </div>
      <div style="font-family:var(--font-hand); font-weight:700; font-size:12.5px; line-height:1.25;">${item.name}</div>
      <button type="button" class="sketch-btn ${equipped ? '' : (owned ? 'secondary' : 'primary')}" style="width:100%; font-size:11.8px; margin-top:3px;">
        ${equipped ? '✓ Đang diện' : (owned ? 'Mặc ngay ✨' : `Mua (${item.price} xu)`)}
      </button>
    `;

    card.querySelector('button').addEventListener('click', () => {
      if (owned) {
        state.activeMascot = mascotType;
        if (isSwan) state.swanEquipped = item.id;
        else if (isSeal) state.sealEquipped = item.id;
        else state.equippedAccessory = item.id;
        playSound('check');
        saveState();
        window.renderShop();
        window.renderBunnyMascot('happy');
        showToast(`✨ Đã lên đồ siêu phẩm: ${item.name}!`);
      } else if (state.coins >= item.price) {
        state.coins -= item.price;
        if (isSwan) {
          state.swanOwned.push(item.id);
          state.swanEquipped = item.id;
        } else if (isSeal) {
          state.sealOwned.push(item.id);
          state.sealEquipped = item.id;
        } else {
          state.ownedAccessories.push(item.id);
          state.equippedAccessory = item.id;
        }
        state.activeMascot = mascotType;
        playSound('boss');
        spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 2, true);
        saveState();
        window.renderAll();
        window.renderShop();
        showToast(`💎 Chốt đơn Siêu Phẩm: ${item.name}!`);
      } else {
        showToast(`Còn thiếu ${item.price - state.coins} xu để rước siêu phẩm này!`);
      }
    });
    return card;
  }

  function applyLuxuryOutfitToStage() {
    const host = document.getElementById('bunnySvgHost');
    if (!host) return;
    const swanSvg = host.querySelector('#swanSvgEl');
    const mainSvg = host.querySelector('#bunnySvgEl');

    let item = null;
    let targetSvg = null;
    if (swanSvg && state.activeMascot === 'swan') {
      item = LUXURY_SWAN.find(x => x.id === state.swanEquipped);
      targetSvg = swanSvg;
    } else if (mainSvg && state.activeMascot === 'seal') {
      item = LUXURY_SEAL.find(x => x.id === state.sealEquipped);
      targetSvg = mainSvg;
    } else if (mainSvg) {
      item = LUXURY_BUNNY.find(x => x.id === state.equippedAccessory);
      targetSvg = mainSvg;
    }

    if (targetSvg && item) {
      targetSvg.querySelectorAll('.lx-outfit-layer').forEach(el => el.remove());
      targetSvg.insertAdjacentHTML('beforeend', `<g class="lx-outfit-layer">${item.svg}</g>`);
    }
  }

  const baseRenderShop = window.renderShop;
  window.renderShop = function () {
    baseRenderShop();
    const grid = document.getElementById('shopGrid');
    if (!grid) return;

    const tab = document.querySelector('#addonShopTabs .shop-tab-btn.active')?.dataset.tab || 'bunny';
    let list = null;
    let title = '';
    let sub = '';

    if (tab === 'bunny') {
      list = LUXURY_BUNNY;
      title = '💎 BST Thượng Lưu & Huyền Ảo (220 – 580 xu)';
      sub = 'Mở bán ngay ✨';
    } else if (tab === 'seal') {
      if (!isSealUnlocked()) return;
      const chip = document.querySelector('#addonSealFilters .shop-filter-chip.active')?.dataset.f || 'all';
      if (chip !== 'all') return;
      list = LUXURY_SEAL;
      title = '👑 BST Hải Cẩu Đại Gia (220 – 480 xu)';
      sub = 'Hàng tuyển 🦭';
    } else if (tab === 'swan') {
      if (!isSwanUnlocked()) return;
      const chip = document.querySelector('#addonSealFilters .shop-filter-chip.active')?.dataset.sf || 'all';
      if (chip !== 'all') return;
      list = LUXURY_SWAN;
      title = '💎 BST Thiên Nga Haute Couture (480 – 750 xu)';
      sub = 'Đẳng cấp tối thượng 🦢';
    }

    if (!list) return;
    const frag = document.createDocumentFragment();
    const banner = document.createElement('div');
    banner.className = 'lx-boutique-banner';
    banner.innerHTML = `<span style="font-weight:800;font-size:13px;">${title}</span><span style="font-size:11px;color:#F6E299;white-space:nowrap;">${sub}</span>`;
    frag.appendChild(banner);
    list.forEach(item => frag.appendChild(createLuxCard(item, tab)));
    grid.prepend(frag);
  };

  const baseRenderMascot = window.renderBunnyMascot;
  window.renderBunnyMascot = function (forcedMood = null) {
    baseRenderMascot(forcedMood);
    applyLuxuryOutfitToStage();
  };

  applyLuxuryOutfitToStage();
})();
