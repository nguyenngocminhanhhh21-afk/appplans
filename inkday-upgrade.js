/**
 * ============================================================================
 * INKDAY UPGRADE PACK v2.2 (Unified Wallet + Live SVG Gacha Mix & Match)
 * - Gộp chung 100% xu Vào Trận / Boss / Lặp / Túi Mù vào túi xu gốc state.coins
 * - Vẽ SVG thật cho đủ 10 phụ kiện Túi Mù lên cả Thỏ, Hải Cẩu & Thiên Nga
 * - Cho phép đeo chồng nhiều món Túi Mù & kết hợp trực tiếp với Tủ Đồ + Kho Đồ
 * ============================================================================
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'inkday_upgrade_v2_data';
  const BASE_STORAGE_KEY = 'inkday_planner_v1';

  // --- 1. DỮ LIỆU MẶC ĐỊNH & KHO ĐỒ GACHA ---
  const GACHA_POOL = [
    { id: 'item_strawberry', name: 'Nơ Dâu Tây Ngọt Ngào', icon: '🎀', rarity: 'common', label: '⭐ Thường' },
    { id: 'item_daisy', name: 'Kẹp Hoa Cúc Họa Mi', icon: '🌼', rarity: 'common', label: '⭐ Thường' },
    { id: 'item_glasses', name: 'Kính Râm Ngầu Lòi', icon: '🕶️', rarity: 'common', label: '⭐ Thường' },
    { id: 'item_matcha', name: 'Ly Uji Matcha Latte', icon: '🍵', rarity: 'common', label: '⭐ Thường' },
    { id: 'item_headphones', name: 'Tai Nghe Mèo Chill', icon: '🎧', rarity: 'rare', label: '🌟 Hiếm' },
    { id: 'item_sprout', name: 'Mầm Cây Tri Thức', icon: '🌱', rarity: 'rare', label: '🌟 Hiếm' },
    { id: 'item_wizard', name: 'Mũ Phù Thủy Deadline', icon: '🧙‍♀️', rarity: 'rare', label: '🌟 Hiếm' },
    { id: 'item_crown', name: 'Vương Miện Mây Hồng', icon: '👑', rarity: 'ssr', label: '👑 Cực phẩm SSR' },
    { id: 'item_angel', name: 'Hào Quang Chiến Thần', icon: '😇', rarity: 'ssr', label: '👑 Cực phẩm SSR' },
    { id: 'item_seal_gold', name: 'Bé Hải Cẩu Hoàng Kim', icon: '🦭', rarity: 'ssr', label: '👑 Cực phẩm SSR' }
  ];

  const MILESTONE_ITEMS = [
    { id: 'milestone_seal_7', name: 'Bé Hải Cẩu Bạn Thân (Streak 7 ngày)', icon: '🦭', reqDays: 7 },
    { id: 'milestone_lolita_15', name: 'Váy Lolita Hoàng Gia (Streak 15 ngày)', icon: '👗', reqDays: 15 }
  ];

  const BUNNY_QUOTES = {
    sweet: [
      'Hôm nay cậu đỉnh lắm luôn á! ✨',
      'Vuốt nhẹ thôi không rụng lông tai tuiii~ 💕',
      'Làm xong việc này tự thưởng một ly matcha nha! 🍵',
      'Cố lên xíu nữa thôi, Bé Thỏ cổ vũ cậu nè! 🌸',
      'Từng bước nhỏ cũng là tiến bộ rồi đó! 🐾'
    ],
    grumpy: [
      'Ê ê chọc hoài dị, lo làm deadline đi bà nội! 💢',
      'Chọc nữa là tui thu hồi hết xu giờ á nha 😤',
      'Tui không phải cái gối ôm đâu nhaaa! 🐰⚡',
      'Bấm ít thôi, để sức mà tick xong task đi! 🙄'
    ],
    weather: {
      '✨': 'Trời đẹp lung linh, nay bung xõa năng suất thôi! ✨',
      '☀️': 'Nắng rực rỡ quá trời, uống đủ nước nha cậu ơi! ☀️',
      '🌸': 'Mood nhẹ nhàng chữa lành, làm việc chill chill thui~ 🌸',
      '🌧️': 'Trời mưa rả rích, trùm chăn làm việc nhẹ nhàng nha! 🌧️',
      '⚡': 'Bật mode chiến thần! Đánh bay đống deadline nào! ⚡',
      '💤': 'Chế độ tiết kiệm pin... Làm việc cốt lõi rồi ngủ sớm nha 💤'
    },
    lowBattery: '🔋 Sập nguồn rồi thì nghỉ ngơi đi cậu ơi, mai mình chiến tiếp!'
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function encodeBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    bytes.forEach(b => { binary += String.fromCharCode(b); });
    return btoa(binary);
  }

  function decodeBase64Utf8(b64) {
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseLocalDate(str) {
    const parts = String(str || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function createDefaultState() {
    return {
      bonusCoins: 50,
      coinsMigratedToMain: false,
      streak: { count: 1, lastDate: getTodayStr() },
      inventory: ['item_sprout'],
      equipped: 'item_sprout',
      equippedList: ['item_sprout'],
      sealCompanion: false,
      lolitaOutfit: false,
      bosses: [
        {
          id: 'boss_sample_1',
          title: 'Hạ gục đề cương & bài tập lớn',
          tag: '📚 Học / Làm',
          reward: 50,
          defeated: false,
          subTasks: [
            { text: 'Đọc lướt & tóm tắt ý chính', done: false },
            { text: 'Làm bài tập vận dụng', done: false },
            { text: 'Tổng hợp ghi chú lên Kindle/sổ', done: false }
          ]
        }
      ],
      recurring: [
        { id: 'rec_1', title: 'Plank & tập nhẹ 15 phút', tag: '🍵 Cá nhân', days: [1, 3, 5], doneDates: [] },
        { id: 'rec_2', title: 'Ôn từ vựng / đọc sách 20 phút', tag: '📚 Học / Làm', days: [0, 1, 2, 3, 4, 5, 6], doneDates: [] }
      ],
      moodLog: { [getTodayStr()]: '🌸' },
      firebaseUrl: ''
    };
  }

  function normalizeState(rawObj) {
    const def = createDefaultState();
    const merged = { ...def, ...(rawObj && typeof rawObj === 'object' ? rawObj : {}) };
    if (!merged.streak || typeof merged.streak !== 'object') merged.streak = def.streak;
    if (!Array.isArray(merged.inventory)) merged.inventory = def.inventory;
    if (!Array.isArray(merged.bosses)) merged.bosses = def.bosses;
    if (!Array.isArray(merged.recurring)) merged.recurring = def.recurring;
    if (!merged.moodLog || typeof merged.moodLog !== 'object') merged.moodLog = def.moodLog;
    if (typeof merged.bonusCoins !== 'number' || Number.isNaN(merged.bonusCoins)) merged.bonusCoins = 0;
    if (typeof merged.coinsMigratedToMain !== 'boolean') merged.coinsMigratedToMain = false;

    // Chuyển đổi từ equipped đơn sang equippedList đa món (để phối nhiều phụ kiện cùng lúc)
    if (!Array.isArray(merged.equippedList)) {
      merged.equippedList = merged.equipped && merged.inventory.includes(merged.equipped) ? [merged.equipped] : [];
    } else {
      merged.equippedList = merged.equippedList.filter(id => merged.inventory.includes(id));
    }
    return merged;
  }

  function loadUpgState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeState(JSON.parse(raw));
    } catch (e) {
      console.warn('InkDay Upgrade: Không đọc được storage cũ, tạo mới.', e);
    }
    return createDefaultState();
  }

  let upgState = loadUpgState();

  /* --- TÚI XU CHUNG DUY NHẤT (ĐỌC / GHI THẲNG VÀO state.coins) --- */
  function getTotalCoins() {
    if (typeof state !== 'undefined' && state && typeof state.coins === 'number') {
      return Math.max(0, Math.round(state.coins));
    }
    try {
      const raw = localStorage.getItem(BASE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.coins === 'number') return Math.max(0, Math.round(parsed.coins));
      }
    } catch (e) {}
    return 0;
  }

  function syncCoinBadge() {
    const total = String(getTotalCoins());
    ['coinCount', 'shopCoins', 'kdCoinDisplay'].forEach(id => {
      const el = document.getElementById(id);
      if (el && el.textContent !== total) el.textContent = total;
    });
    const gachaSpan = document.getElementById('id-gacha-coins');
    if (gachaSpan) gachaSpan.textContent = `${total} xu`;
  }

  function spendOrAddCoins(delta) {
    const nextVal = Math.max(0, getTotalCoins() + Number(delta || 0));
    if (typeof state !== 'undefined' && state) {
      state.coins = nextVal;
      if (typeof saveState === 'function') {
        saveState();
      } else {
        try { localStorage.setItem(BASE_STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      }
    } else {
      try {
        const raw = localStorage.getItem(BASE_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        parsed.coins = nextVal;
        localStorage.setItem(BASE_STORAGE_KEY, JSON.stringify(parsed));
      } catch (e) {}
    }

    if (typeof window.renderStatsAndTheme === 'function') {
      window.renderStatsAndTheme();
    }
    syncCoinBadge();
  }

  function migrateBonusCoinsToMainWallet() {
    if (upgState.coinsMigratedToMain) {
      if (upgState.bonusCoins !== 0) {
        upgState.bonusCoins = 0;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(upgState));
      }
      return;
    }

    const oldBonus = Number(upgState.bonusCoins) || 0;
    const alreadyMergedByKhoDo = Boolean(
      typeof state !== 'undefined' &&
      state &&
      state.khoDo &&
      state.khoDo.walletSync &&
      state.khoDo.walletSync.initialized
    );

    if (oldBonus !== 0 && !alreadyMergedByKhoDo) {
      spendOrAddCoins(oldBonus);
    }

    if (
      typeof state !== 'undefined' &&
      state &&
      state.khoDo &&
      state.khoDo.walletSync &&
      state.khoDo.walletSync.extKeyBaselines
    ) {
      state.khoDo.walletSync.extKeyBaselines[`${STORAGE_KEY}::bonusCoins`] = 0;
      if (typeof saveState === 'function') saveState();
    }

    upgState.bonusCoins = 0;
    upgState.coinsMigratedToMain = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(upgState));
    syncCoinBadge();
  }

  function saveUpgState() {
    upgState.bonusCoins = 0;
    upgState.coinsMigratedToMain = true;
    upgState.equipped = upgState.equippedList[upgState.equippedList.length - 1] || '';
    localStorage.setItem(STORAGE_KEY, JSON.stringify(upgState));
    syncCoinBadge();
    renderMascotBadge();
    renderGachaOnMascot();
    if (upgState.firebaseUrl) {
      pushToFirebaseSilent();
    }
  }

  /* =========================================================================
     BỘ VẼ SVG THẬT CHO 10 PHỤ KIỆN TÚI MÙ (KẾT HỢP TRỰC TIẾP LÊN CẢ 3 BÉ)
     ========================================================================= */
  function detectCurrentMascot() {
    const host = document.getElementById('bunnySvgHost');
    if (host && host.querySelector('#swanSvgEl')) return 'swan';
    if (typeof state !== 'undefined' && state) {
      if (state.activeMascot === 'swan' && (state.maxStreak || 0) >= 30) return 'swan';
      if (state.activeMascot === 'seal' && (state.maxStreak || 0) >= 7) return 'seal';
    }
    return 'bunny';
  }

  function wrapGachaHead(m, inner) {
    if (m === 'swan') return `<g transform="translate(8, -4) scale(0.72)">${inner}</g>`;
    if (m === 'seal') return `<g transform="translate(0, 3)">${inner}</g>`;
    return `<g transform="translate(3, -3)">${inner}</g>`;
  }

  function buildGachaItemSvg(id, m) {
    switch (id) {
      case 'item_strawberry': // 🎀 Nơ Dâu Tây Ngọt Ngào
        return wrapGachaHead(m, `
          <g transform="translate(69, 25) rotate(14)">
            <path d="M0 0 C-9 -8 -16 3 -10 8 C-5 10 -1 4 0 2 Z" fill="#FF77AD" stroke="#221A26" stroke-width="1.9"/>
            <path d="M0 0 C9 -8 16 3 10 8 C5 10 1 4 0 2 Z" fill="#FF77AD" stroke="#221A26" stroke-width="1.9"/>
            <path d="M-4 1 C-4 -3 4 -3 4 1 C4 6 0 9 0 9 C0 9 -4 6 -4 1 Z" fill="#FF2A54" stroke="#221A26" stroke-width="1.6"/>
            <circle cx="-1" cy="2" r="0.8" fill="#EEF660"/>
            <circle cx="1.5" cy="4" r="0.8" fill="#EEF660"/>
          </g>`);

      case 'item_daisy': // 🌼 Kẹp Hoa Cúc Họa Mi
        return wrapGachaHead(m, `
          <g transform="translate(31, 27) rotate(-14)">
            <circle cx="0" cy="-6" r="4.2" fill="#FFFFFF" stroke="#221A26" stroke-width="1.6"/>
            <circle cx="5.5" cy="-2" r="4.2" fill="#FFFFFF" stroke="#221A26" stroke-width="1.6"/>
            <circle cx="3.5" cy="4.8" r="4.2" fill="#FFFFFF" stroke="#221A26" stroke-width="1.6"/>
            <circle cx="-3.5" cy="4.8" r="4.2" fill="#FFFFFF" stroke="#221A26" stroke-width="1.6"/>
            <circle cx="-5.5" cy="-2" r="4.2" fill="#FFFFFF" stroke="#221A26" stroke-width="1.6"/>
            <circle cx="0" cy="0" r="3.6" fill="#FACC15" stroke="#221A26" stroke-width="1.6"/>
          </g>`);

      case 'item_glasses': // 🕶️ Kính Râm Ngầu Lòi
        if (m === 'swan') {
          return `
            <g transform="translate(0, 0)">
              <rect x="31" y="25" width="12" height="7.5" rx="3" fill="#221A26" stroke="#221A26" stroke-width="1.6"/>
              <rect x="45" y="25" width="12" height="7.5" rx="3" fill="#221A26" stroke="#221A26" stroke-width="1.6"/>
              <line x1="43" y1="28" x2="45" y2="28" stroke="#221A26" stroke-width="2"/>
              <line x1="33.5" y1="27.5" x2="37" y2="27.5" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>
              <line x1="47.5" y1="27.5" x2="51" y2="27.5" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>
            </g>`;
        }
        return `
          <g transform="translate(${m === 'seal' ? -5 : 0}, ${m === 'seal' ? -4 : 0})">
            <rect x="34" y="45" width="19" height="11.5" rx="4.5" fill="#221A26" stroke="#221A26" stroke-width="1.8"/>
            <rect x="57" y="45" width="19" height="11.5" rx="4.5" fill="#221A26" stroke="#221A26" stroke-width="1.8"/>
            <line x1="53" y1="49" x2="57" y2="49" stroke="#221A26" stroke-width="2.6"/>
            <line x1="38" y1="48.5" x2="44" y2="48.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
            <line x1="61" y1="48.5" x2="67" y2="48.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
          </g>`;

      case 'item_matcha': // 🍵 Ly Uji Matcha Latte bay bên cạnh
        return `
          <g class="id-gacha-float" transform="translate(8, 56)">
            <path d="M2 7 L16 7 L14 23 L4 23 Z" fill="#84CC16" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
            <path d="M2 7 L16 7 L15.4 12 L2.6 12 Z" fill="#FFFDF5" stroke="#221A26" stroke-width="1.5"/>
            <path d="M1 7 H17" stroke="#221A26" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="9.5" y1="0" x2="11" y2="11" stroke="#EC2B7A" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="9" cy="17.5" r="2" fill="#FFFFFF" opacity="0.75"/>
          </g>`;

      case 'item_headphones': // 🎧 Tai Nghe Mèo Chill
        return wrapGachaHead(m, `
          <path d="M22 44 C20 14 80 14 78 44" fill="none" stroke="#221A26" stroke-width="4" stroke-linecap="round"/>
          <path d="M22 44 C20 14 80 14 78 44" fill="none" stroke="#FE7BBF" stroke-width="2" stroke-linecap="round"/>
          <polygon points="31,20 27,10 38,16" fill="#FE7BBF" stroke="#221A26" stroke-width="1.8" stroke-linejoin="round"/>
          <polygon points="69,20 73,10 62,16" fill="#FE7BBF" stroke="#221A26" stroke-width="1.8" stroke-linejoin="round"/>
          <rect x="17" y="38" width="9" height="17" rx="4.5" fill="#FE7BBF" stroke="#221A26" stroke-width="2.1"/>
          <rect x="74" y="38" width="9" height="17" rx="4.5" fill="#FE7BBF" stroke="#221A26" stroke-width="2.1"/>`);

      case 'item_sprout': // 🌱 Mầm Cây Tri Thức đung đưa trên đỉnh đầu
        return wrapGachaHead(m, `
          <g class="id-gacha-sway" transform="translate(50, 22)">
            <path d="M0 4 Q0 -5 1 -11" stroke="#15803D" stroke-width="2.6" fill="none" stroke-linecap="round"/>
            <path d="M0 -8 C-9 -16 -16 -9 -10 -3 C-6 -1 -2 -4 0 -8 Z" fill="#84CC16" stroke="#221A26" stroke-width="1.8"/>
            <path d="M1 -10 C10 -18 17 -11 11 -5 C7 -3 3 -6 1 -10 Z" fill="#A3E635" stroke="#221A26" stroke-width="1.8"/>
          </g>`);

      case 'item_wizard': // 🧙‍♀️ Mũ Phù Thủy Deadline
        return wrapGachaHead(m, `
          <g transform="rotate(-10 50 22)">
            <ellipse cx="50" cy="24" rx="23" ry="5" fill="#4C1D95" stroke="#221A26" stroke-width="2.1"/>
            <path d="M35 23 L48 2 L64 23 Z" fill="#6D28D9" stroke="#221A26" stroke-width="2.1" stroke-linejoin="round"/>
            <path d="M38 19 Q50 23 61 19" stroke="#FACC15" stroke-width="2.6" fill="none"/>
            <path class="id-gacha-blink" d="M49 9 L50.5 12 L53.5 13 L50.5 14 L49 17 L47.5 14 L44.5 13 L47.5 12 Z" fill="#EEF660"/>
          </g>`);

      case 'item_crown': // 👑 Vương Miện Mây Hồng SSR
        return wrapGachaHead(m, `
          <g transform="translate(0, -3)">
            <path d="M35 23 L38 10 L45 16 L50 6 L55 16 L62 10 L65 23 Z" fill="#FACC15" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="38" cy="24" r="5" fill="#FFD6E7" stroke="#221A26" stroke-width="1.7"/>
            <circle cx="46" cy="23" r="6" fill="#FFE5EC" stroke="#221A26" stroke-width="1.7"/>
            <circle cx="55" cy="23" r="6" fill="#FFE5EC" stroke="#221A26" stroke-width="1.7"/>
            <circle cx="62" cy="24" r="5" fill="#FFD6E7" stroke="#221A26" stroke-width="1.7"/>
            <path class="id-gacha-blink" d="M50 0 L51.5 3 L54.5 4 L51.5 5 L50 8 L48.5 5 L45.5 4 L48.5 3 Z" fill="#EC2B7A"/>
          </g>`);

      case 'item_angel': // 😇 Hào Quang Chiến Thần SSR
        return wrapGachaHead(m, `
          <g class="id-gacha-float" transform="translate(0, -6)">
            <ellipse cx="50" cy="11" rx="18" ry="5" fill="none" stroke="#FACC15" stroke-width="4.2"/>
            <ellipse cx="50" cy="11" rx="18" ry="5" fill="none" stroke="#FFFDF5" stroke-width="1.6" stroke-dasharray="5 3"/>
            <path class="id-gacha-blink" d="M25 8 L26.5 11.5 L30 13 L26.5 14.5 L25 18 L23.5 14.5 L20 13 L23.5 11.5 Z" fill="#FEF08A" stroke="#221A26" stroke-width="1.2"/>
            <path class="id-gacha-blink-delay" d="M75 6 L76.2 9 L79 10.2 L76.2 11.4 L75 14.5 L73.8 11.4 L71 10.2 L73.8 9 Z" fill="#00FFFF" stroke="#221A26" stroke-width="1.1"/>
          </g>`);

      case 'item_seal_gold': // 🦭 Bé Hải Cẩu Hoàng Kim SSR đồng hành
        return `
          <g class="id-gacha-float" transform="translate(68, 60) scale(0.32)">
            <path d="M50 20 C72 20 82 40 82 60 C92 58 97 67 90 75 C84 82 76 88 50 88 C24 88 15 76 18 58 C21 38 30 20 50 20 Z"
                  fill="#FACC15" stroke="#221A26" stroke-width="5.5" stroke-linejoin="round"/>
            <circle cx="38" cy="46" r="4.5" fill="#221A26"/>
            <circle cx="62" cy="46" r="4.5" fill="#221A26"/>
            <ellipse cx="29" cy="54" rx="6" ry="3.5" fill="#EC2B7A" opacity="0.75"/>
            <ellipse cx="71" cy="54" rx="6" ry="3.5" fill="#EC2B7A" opacity="0.75"/>
            <path d="M44 55 Q50 61 56 55" stroke="#221A26" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M36 20 L42 6 L50 14 L58 6 L64 20 Z" fill="#FFFDF5" stroke="#221A26" stroke-width="4" stroke-linejoin="round"/>
          </g>
          <path class="id-gacha-blink" d="M90 58 L91.5 61.5 L95 63 L91.5 64.5 L90 68 L88.5 64.5 L85 63 L88.5 61.5 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.2"/>`;

      default:
        return '';
    }
  }

  function renderGachaOnMascot() {
    const host = document.getElementById('bunnySvgHost');
    if (!host) return;
    const svg = host.querySelector('svg');
    if (!svg) return;

    // Xóa lớp Gacha cũ trước khi vẽ mới để không bị chồng trùng
    svg.querySelectorAll('.id-gacha-svg-layer').forEach(el => el.remove());

    const activeItems = Array.isArray(upgState.equippedList) ? upgState.equippedList : [];
    if (activeItems.length === 0) return;

    const mascotType = detectCurrentMascot();
    const layersHtml = activeItems.map(id => buildGachaItemSvg(id, mascotType)).join('');
    if (!layersHtml) return;

    svg.insertAdjacentHTML('beforeend', `<g class="id-gacha-svg-layer">${layersHtml}</g>`);
  }

  function watchMascotHostForGacha() {
    const host = document.getElementById('bunnySvgHost');
    if (!host || host.dataset.gachaWatched) return;
    host.dataset.gachaWatched = '1';

    // Bất kỳ file nào (index.html, mascots-addon.js, kho-do.js) vẽ lại linh vật -> tự động phủ lại đồ Túi Mù ngay lập tức
    const observer = new MutationObserver(() => {
      renderGachaOnMascot();
    });
    observer.observe(host, { childList: true });
    renderGachaOnMascot();
  }

  // --- 2. CẬP NHẬT STREAK HẰNG NGÀY ---
  function checkDailyStreak() {
    const today = getTodayStr();
    if (upgState.streak.lastDate === today) return;

    const last = parseLocalDate(upgState.streak.lastDate);
    const now = parseLocalDate(today);
    const diffDays = last && now ? Math.round((now - last) / (1000 * 60 * 60 * 24)) : 0;

    if (diffDays === 1) {
      upgState.streak.count = (Number(upgState.streak.count) || 0) + 1;
    } else if (diffDays > 1 || !last) {
      upgState.streak.count = 1;
    }
    upgState.streak.lastDate = today;

    if (upgState.streak.count >= 7) upgState.sealCompanion = true;
    if (upgState.streak.count >= 15) upgState.lolitaOutfit = true;
    saveUpgState();
  }

  // --- 3. ÂM THANH CUTE (WEB AUDIO API) ---
  let sharedAudioCtx = null;

  function playCuteTone(type = 'pop') {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
      if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();

      const ctx = sharedAudioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (type === 'pop') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.start(now);
        osc.stop(now + 0.14);
      } else if (type === 'win') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        osc.frequency.setValueAtTime(783.99, now + 0.2);
        osc.frequency.setValueAtTime(1046.5, now + 0.3);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.56);
      } else if (type === 'grumpy') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(150, now + 0.18);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
      }
    } catch (e) {}
  }

  // --- 4. INJECT CSS NEO-DOODLE & ANIMATION PHỤ KIỆN TÚI MÙ ---
  function injectStyles() {
    if (document.getElementById('inkday-upgrade-styles')) return;
    const style = document.createElement('style');
    style.id = 'inkday-upgrade-styles';
    style.textContent = `
      :root {
        --id-ink: #2D2A32;
        --id-cream: #FFFDF7;
        --id-pink: #FFB5C2;
        --id-pink-light: #FFE5EC;
        --id-mint: #B8E0D2;
        --id-yellow: #FFF099;
        --id-lavender: #E2D4FF;
        --id-shadow: 3px 3px 0px #2D2A32;
        --id-shadow-sm: 2px 2px 0px #2D2A32;
      }

      /* Hiệu ứng động cho phụ kiện Túi Mù trên linh vật */
      .id-gacha-float {
        transform-box: fill-box;
        transform-origin: center;
        animation: idGachaFloat 2.3s ease-in-out infinite;
      }
      @keyframes idGachaFloat {
        0%, 100% { transform: translateY(0px) rotate(-3deg); }
        50% { transform: translateY(-5px) rotate(4deg); }
      }
      .id-gacha-sway {
        transform-box: fill-box;
        transform-origin: bottom center;
        animation: idGachaSway 2.1s ease-in-out infinite;
      }
      @keyframes idGachaSway {
        0%, 100% { transform: rotate(-7deg); }
        50% { transform: rotate(8deg); }
      }
      .id-gacha-blink {
        transform-box: fill-box;
        transform-origin: center;
        animation: idGachaBlink 1.5s ease-in-out infinite;
      }
      .id-gacha-blink-delay {
        transform-box: fill-box;
        transform-origin: center;
        animation: idGachaBlink 1.5s ease-in-out 0.75s infinite;
      }
      @keyframes idGachaBlink {
        0%, 100% { opacity: 0.25; transform: scale(0.6) rotate(0deg); }
        50% { opacity: 1; transform: scale(1.2) rotate(20deg); }
      }

      .app-shell {
        padding-bottom: 180px !important;
      }

      #id-upgrade-dock {
        position: fixed;
        bottom: calc(78px + env(safe-area-inset-bottom));
        left: 50%;
        transform: translateX(-50%);
        z-index: 50;
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        scrollbar-width: none;
        gap: 6px;
        background: var(--id-cream);
        color: var(--id-ink);
        color-scheme: light;
        border: 2.2px solid var(--id-ink);
        border-radius: 20px;
        padding: 6px 8px;
        box-shadow: 3px 3px 0px var(--id-ink);
        font-family: 'Quicksand', 'Be Vietnam Pro', sans-serif;
        width: calc(100% - 28px);
        max-width: 452px;
      }
      #id-upgrade-dock::-webkit-scrollbar {
        display: none;
      }

      .id-dock-btn {
        background: #fff;
        color: var(--id-ink);
        border: 2px solid var(--id-ink);
        border-radius: 13px;
        padding: 5px 10px;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: var(--id-shadow-sm);
        transition: transform 0.12s ease, background 0.15s ease;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .id-dock-btn:hover {
        transform: translate(-1px, -1px);
        background: var(--id-yellow);
      }
      .id-dock-btn:active {
        transform: translate(2px, 2px);
        box-shadow: none;
      }
      .id-dock-btn.pink { background: var(--id-pink-light); }
      .id-dock-btn.mint { background: #E3F6EF; }
      .id-dock-btn.lav { background: #F1EAFF; }

      #id-quick-filter-bar {
        margin: 0 0 12px;
        padding: 10px 12px;
        background: var(--id-cream);
        color: var(--id-ink);
        color-scheme: light;
        border: 2px dashed var(--id-ink);
        border-radius: 16px;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        justify-content: space-between;
        font-family: 'Quicksand', 'Be Vietnam Pro', sans-serif;
      }
      #id-search-input {
        flex: 1 1 180px;
        width: 100%;
        border: 2px solid var(--id-ink);
        border-radius: 12px;
        padding: 6px 12px;
        font-size: 13px;
        font-weight: 600;
        background: #fff;
        color: var(--id-ink);
        outline: none;
      }
      #id-search-input:focus {
        background: #FFFDF0;
        box-shadow: var(--id-shadow-sm);
      }
      .id-filter-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .id-chip {
        border: 1.8px solid var(--id-ink);
        background: #fff;
        color: var(--id-ink);
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: 0.12s;
      }
      .id-chip.active {
        background: var(--id-pink);
        box-shadow: 2px 2px 0px var(--id-ink);
      }

      #id-mascot-companion-bar {
        display: inline-flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        background: var(--id-yellow);
        color: var(--id-ink);
        border: 2px solid var(--id-ink);
        border-radius: 999px;
        padding: 4px 11px;
        font-size: 12px;
        font-weight: 800;
        box-shadow: var(--id-shadow-sm);
        margin-top: 10px;
        cursor: pointer;
        user-select: none;
      }

      #id-bunny-toast {
        position: fixed;
        top: calc(18px + env(safe-area-inset-top));
        left: 50%;
        transform: translateX(-50%) translateY(-140%);
        background: var(--id-cream);
        color: var(--id-ink);
        border: 2.5px solid var(--id-ink);
        border-radius: 18px;
        padding: 10px 18px;
        font-family: 'Mali', 'Quicksand', sans-serif;
        font-size: 14px;
        font-weight: 700;
        box-shadow: 4px 4px 0px var(--id-ink);
        z-index: 10005;
        transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        text-align: center;
        max-width: 90vw;
      }
      #id-bunny-toast.show {
        transform: translateX(-50%) translateY(0);
      }

      .id-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(45, 42, 50, 0.48);
        backdrop-filter: blur(2px);
        z-index: 10000;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        color-scheme: light;
      }
      .id-modal-backdrop.open {
        display: flex;
      }
      .id-modal-card {
        background: var(--id-cream);
        background-image: radial-gradient(#dcd6c8 1px, transparent 1px);
        background-size: 16px 16px;
        border: 3px solid var(--id-ink);
        border-radius: 24px;
        box-shadow: 6px 6px 0px var(--id-ink);
        width: 100%;
        max-width: 520px;
        max-height: 86vh;
        overflow-y: auto;
        padding: 20px;
        font-family: 'Quicksand', 'Be Vietnam Pro', sans-serif;
        color: var(--id-ink);
        position: relative;
        animation: idPopIn 0.2s ease;
      }
      .id-modal-card input,
      .id-modal-card textarea {
        background: #fff;
        color: var(--id-ink);
      }
      @keyframes idPopIn {
        from { transform: scale(0.92); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
      .id-modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 2px dashed var(--id-ink);
        padding-bottom: 10px;
        margin-bottom: 14px;
      }
      .id-modal-title {
        font-family: 'Mali', 'Quicksand', sans-serif;
        font-size: 19px;
        font-weight: 800;
        margin: 0;
      }
      .id-close-btn {
        background: var(--id-pink);
        color: var(--id-ink);
        border: 2px solid var(--id-ink);
        border-radius: 10px;
        width: 32px;
        height: 32px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: var(--id-shadow-sm);
      }

      .id-gacha-box {
        width: 112px;
        height: 112px;
        margin: 10px auto;
        background: linear-gradient(135deg, #FFE5EC, #E2D4FF);
        border: 3px solid var(--id-ink);
        border-radius: 24px;
        box-shadow: 5px 5px 0px var(--id-ink);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 52px;
        cursor: pointer;
        user-select: none;
        transition: transform 0.15s;
      }
      .id-gacha-box.shaking {
        animation: idShake 0.45s ease infinite;
      }
      @keyframes idShake {
        0%, 100% { transform: rotate(0deg) scale(1.05); }
        25% { transform: rotate(-10deg) scale(1.08); }
        75% { transform: rotate(10deg) scale(1.08); }
      }

      .id-boss-card {
        background: #fff;
        color: var(--id-ink);
        border: 2px solid var(--id-ink);
        border-radius: 16px;
        padding: 12px;
        margin-bottom: 12px;
        box-shadow: var(--id-shadow-sm);
      }
      .id-hp-track {
        width: 100%;
        height: 14px;
        background: #EEE;
        border: 2px solid var(--id-ink);
        border-radius: 999px;
        overflow: hidden;
        margin: 8px 0;
      }
      .id-hp-fill {
        height: 100%;
        background: linear-gradient(90deg, #FF6B8B, #FFB5C2);
        transition: width 0.3s ease;
      }
      .id-subtask-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 4px 0;
        font-size: 13.5px;
        cursor: pointer;
      }
      .id-subtask-row.done span {
        text-decoration: line-through;
        opacity: 0.55;
      }

      .id-sparkle {
        position: fixed;
        pointer-events: none;
        z-index: 10020;
        font-size: 16px;
        animation: idFloatUp 0.85s ease-out forwards;
      }
      @keyframes idFloatUp {
        0% { transform: translate(-50%, -50%) scale(0.6); opacity: 1; }
        100% { transform: translate(-50%, -160%) scale(1.3); opacity: 0; }
      }

      .id-hit-shake {
        animation: idHit 0.25s ease;
      }
      @keyframes idHit {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
      }

      .id-timer-display {
        font-family: 'Mali', monospace;
        font-size: 46px;
        font-weight: 800;
        text-align: center;
        background: #fff;
        color: var(--id-ink);
        border: 3px solid var(--id-ink);
        border-radius: 20px;
        padding: 14px;
        margin: 12px 0;
        box-shadow: var(--id-shadow);
      }
    `;
    document.head.appendChild(style);
  }

  // --- 5. HIỆU ỨNG SPARKLE & BONG BÓNG THOẠI ---
  function spawnSparkle(x, y, emoji = '✨') {
    const el = document.createElement('div');
    el.className = 'id-sparkle';
    el.textContent = emoji;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 850);
  }

  let toastTimer = null;
  function showBunnyToast(msg) {
    let toast = document.getElementById('id-bunny-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'id-bunny-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = `🐰 ${msg}`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  // --- 6. HUY HIỆU MASCOT TRÊN TRANG GỐC ---
  function renderMascotBadge() {
    let bar = document.getElementById('id-mascot-companion-bar');
    const wornIcons = upgState.equippedList
      .map(id => GACHA_POOL.find(i => i.id === id)?.icon)
      .filter(Boolean)
      .join(' ');
    const accText = wornIcons || 'Chưa đeo';

    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'id-mascot-companion-bar';
      bar.title = 'Bấm để vuốt đầu linh vật!';
      const mascotCard = document.querySelector('.mascot-card');
      if (mascotCard) {
        mascotCard.appendChild(bar);
      } else {
        document.body.prepend(bar);
      }
      bindBunnyPoke(bar);
    }

    bar.innerHTML = `🎁 Túi Mù: ${accText} &nbsp;|&nbsp; 🔥 Streak ${upgState.streak.count} ngày`;
  }

  // --- 7. CHỌC LINH VẬT & ĐỒNG BỘ THỜI TIẾT / PIN ---
  let pokeCount = 0;
  let pokeResetTimer = null;

  function bindBunnyPoke(targetEl) {
    if (!targetEl || targetEl.dataset.pokeBound) return;
    targetEl.dataset.pokeBound = '1';
    targetEl.style.cursor = 'pointer';

    targetEl.addEventListener('click', (e) => {
      pokeCount++;
      clearTimeout(pokeResetTimer);
      pokeResetTimer = setTimeout(() => { pokeCount = 0; }, 2200);

      if (pokeCount >= 4) {
        playCuteTone('grumpy');
        spawnSparkle(e.clientX, e.clientY, '💢');
        const q = BUNNY_QUOTES.grumpy[Math.floor(Math.random() * BUNNY_QUOTES.grumpy.length)];
        showBunnyToast(q);
      } else {
        playCuteTone('pop');
        spawnSparkle(e.clientX, e.clientY, '💕');
        const q = BUNNY_QUOTES.sweet[Math.floor(Math.random() * BUNNY_QUOTES.sweet.length)];
        showBunnyToast(q);
      }
    });
  }

  function hookExistingMascotAndMood() {
    const bunnyStage = document.getElementById('bunnyStage');
    if (bunnyStage) {
      bindBunnyPoke(bunnyStage);
    }

    document.body.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;

      spawnSparkle(e.clientX, e.clientY, '✨');

      if (btn.classList.contains('mood-btn')) {
        const mood = btn.dataset.mood || btn.textContent.trim();
        if (BUNNY_QUOTES.weather[mood]) {
          upgState.moodLog[getTodayStr()] = mood;
          saveUpgState();
          playCuteTone('pop');
          showBunnyToast(BUNNY_QUOTES.weather[mood]);
        }
      } else if (btn.id === 'btnForgiveDay') {
        upgState.moodLog[getTodayStr()] = '💤';
        saveUpgState();
        playCuteTone('pop');
        showBunnyToast(BUNNY_QUOTES.lowBattery);
      }
    });

    // Cộng xu thẳng vào túi chung khi hoàn thành đồng hồ "Cày cùng Thỏ"
    window.addEventListener('inkday:focus-complete', (e) => {
      const mins = Number(e.detail?.minutes) || 25;
      const reward = mins >= 45 ? 25 : (mins >= 25 ? 15 : 10);
      spendOrAddCoins(reward);
      playCuteTone('win');
      showBunnyToast(`Xong ${mins} phút cày cùng Thỏ, cộng +${reward} xu vào túi chung! ✦`);
    });
  }

  // --- 8. THANH LỌC & TÌM KIẾM NHANH ---
  function injectQuickFilterBar() {
    if (document.getElementById('id-quick-filter-bar')) return;

    const taskList = document.getElementById('taskList');
    if (!taskList) return;

    const bar = document.createElement('div');
    bar.id = 'id-quick-filter-bar';
    bar.innerHTML = `
      <input id="id-search-input" type="text" placeholder="🔍 Tìm nhanh tên việc / sự kiện..." />
      <div class="id-filter-chips">
        <button type="button" class="id-chip active" data-tag="ALL">Tất cả</button>
        <button type="button" class="id-chip" data-tag="Học">📚 Học / Làm</button>
        <button type="button" class="id-chip" data-tag="Cá nhân">🍵 Cá nhân</button>
        <button type="button" class="id-chip" data-tag="Đi chơi">🎉 Đi chơi</button>
        <button type="button" class="id-chip" data-tag="Gấp">🔥 Gấp lắm</button>
      </div>
    `;
    taskList.insertAdjacentElement('beforebegin', bar);

    let activeTag = 'ALL';
    const searchInput = bar.querySelector('#id-search-input');

    function applyFilter() {
      const kw = searchInput.value.toLowerCase().trim();
      const cards = taskList.querySelectorAll('.task-card');
      cards.forEach(card => {
        const text = card.textContent || '';
        const matchKw = !kw || text.toLowerCase().includes(kw);
        const matchTag = activeTag === 'ALL' || text.includes(activeTag);
        card.style.display = (matchKw && matchTag) ? '' : 'none';
      });
    }

    searchInput.addEventListener('input', applyFilter);
    bar.querySelectorAll('.id-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        bar.querySelectorAll('.id-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeTag = chip.dataset.tag;
        applyFilter();
      });
    });

    const listObserver = new MutationObserver(() => {
      if (searchInput.value.trim() || activeTag !== 'ALL') {
        applyFilter();
      }
    });
    listObserver.observe(taskList, { childList: true });
  }

  // --- 9. XÂY DỰNG DOCK & CÁC MODAL NÂNG CẤP ---
  function createUpgradeUI() {
    if (document.getElementById('id-upgrade-dock')) return;

    const dock = document.createElement('div');
    dock.id = 'id-upgrade-dock';
    dock.innerHTML = `
      <button type="button" class="id-dock-btn pink" data-open="modal-gacha">🎁 Túi Mù</button>
      <button type="button" class="id-dock-btn" data-open="modal-boss">⚔️ Boss & Lặp</button>
      <button type="button" class="id-dock-btn mint" data-open="modal-focus">⏱️ Vào Trận</button>
      <button type="button" class="id-dock-btn lav" data-open="modal-recap">📊 Tổng Kết</button>
      <button type="button" class="id-dock-btn" data-open="modal-sync">☁️ Sync</button>
    `;
    document.body.appendChild(dock);

    const modalsWrap = document.createElement('div');
    modalsWrap.innerHTML = `
      <!-- 1. MODAL TÚI MÙ GACHA (ĐEO TRỰC TIẾP LÊN THỎ / HẢI CẨU / THIÊN NGA) -->
      <div class="id-modal-backdrop" id="modal-gacha">
        <div class="id-modal-card">
          <div class="id-modal-header">
            <h3 class="id-modal-title">🎁 Xé Túi Mù & Phối Phụ Kiện</h3>
            <button type="button" class="id-close-btn">✕</button>
          </div>
          <div style="text-align:center;">
            <p style="margin:4px 0;font-weight:700;">Số dư túi xu chung: <span id="id-gacha-coins" style="color:#D6336C;">0 xu</span></p>
            <div class="id-gacha-box" id="id-gacha-box" title="Bấm để xé túi mù!">🎁</div>
            <button type="button" class="id-dock-btn pink" id="id-pull-gacha-btn" style="font-size:15px;padding:8px 18px;">
              ✨ Xé Túi Mù (30 xu)
            </button>
            <p id="id-gacha-result" style="min-height:22px;font-weight:800;margin-top:8px;color:#2D2A32;"></p>
          </div>

          <hr style="border:1px dashed #2D2A32;margin:12px 0;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <h4 style="margin:0;">🎀 Phụ kiện Túi Mù (Đeo chồng & mix với Kho Đồ)</h4>
            <button type="button" class="id-chip" id="id-clear-gacha-equip">🧹 Tháo hết</button>
          </div>
          <p style="font-size:12px;margin:0 0 8px;color:#555;">
            Bấm từng món đã mở để <b>đeo lên hoặc tháo khỏi</b> Bé Thỏ / Hải Cẩu / Thiên Nga (kết hợp trực tiếp với đồ ở Tủ Linh Vật & Kho Đồ)!
          </p>
          <div id="id-inventory-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(135px,1fr));gap:8px;margin-bottom:14px;"></div>

          <hr style="border:1px dashed #2D2A32;margin:12px 0;">
          <h4 id="id-streak-heading" style="margin:0 0 8px;">🔥 Quà Chuỗi Streak (${upgState.streak.count} ngày)</h4>
          <div id="id-milestone-list" style="display:grid;gap:8px;"></div>
        </div>
      </div>

      <!-- 2. MODAL BOSS HP + LỊCH LẶP LẠI + .ICS -->
      <div class="id-modal-backdrop" id="modal-boss">
        <div class="id-modal-card">
          <div class="id-modal-header">
            <h3 class="id-modal-title">⚔️ Boss Cuối & Lịch Lặp Lại</h3>
            <button type="button" class="id-close-btn">✕</button>
          </div>

          <h4 style="margin:0 0 8px;">👾 Thanh Máu Boss (Chia nhỏ việc lớn)</h4>
          <div id="id-boss-list"></div>

          <div style="background:#FFF8E7;border:2px solid #2D2A32;border-radius:14px;padding:10px;margin-bottom:16px;">
            <div style="font-weight:800;font-size:13px;margin-bottom:6px;">+ Triệu hồi Boss mới:</div>
            <input id="id-new-boss-title" type="text" placeholder="Tên Boss (VD: Ôn thi Tâm lý học đại cương)" style="width:100%;box-sizing:border-box;border:2px solid #2D2A32;border-radius:10px;padding:6px 10px;margin-bottom:6px;font-weight:600;">
            <input id="id-new-boss-steps" type="text" placeholder="Các nấc máu cách nhau bằng dấu phẩy (VD: Chương 1, Chương 2, Đề thử)" style="width:100%;box-sizing:border-box;border:2px solid #2D2A32;border-radius:10px;padding:6px 10px;margin-bottom:8px;font-size:12.5px;">
            <button type="button" class="id-dock-btn pink" id="id-add-boss-btn">⚔️ Tạo Boss (+50 xu)</button>
          </div>

          <h4 style="margin:0 0 8px;">🔁 Việc lặp lại hằng tuần (Tự hiện mỗi ngày)</h4>
          <div id="id-recurring-list" style="margin-bottom:10px;"></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <input id="id-rec-title" type="text" placeholder="VD: Uống đủ 2L nước / Học từ vựng" style="flex:1;border:2px solid #2D2A32;border-radius:10px;padding:6px 10px;font-weight:600;">
            <button type="button" class="id-dock-btn mint" id="id-add-rec-btn">+ Thêm lặp</button>
          </div>

          <hr style="border:1px dashed #2D2A32;margin:14px 0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12.5px;font-weight:700;">⏰ Đẩy nhắc việc sang Lịch điện thoại:</span>
            <button type="button" class="id-dock-btn" id="id-export-ics-btn">📅 Xuất file nhắc lịch (.ics)</button>
          </div>
        </div>
      </div>

      <!-- 3. MODAL FOCUS TIMER "VÀO TRẬN" -->
      <div class="id-modal-backdrop" id="modal-focus">
        <div class="id-modal-card" style="text-align:center;">
          <div class="id-modal-header">
            <h3 class="id-modal-title">⏱️ Chế Độ Vào Trận Cùng Thỏ</h3>
            <button type="button" class="id-close-btn">✕</button>
          </div>
          <div style="font-size:48px;margin:4px 0;" id="id-focus-bunny">🐰📖</div>
          <p id="id-focus-status" style="font-weight:700;margin:4px 0;">Chọn thời gian tập trung. Hoàn thành phiên nhận ngay <b>+15 xu</b> vào túi chung!</p>
          <div class="id-timer-display" id="id-timer-clock">25:00</div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;">
            <button type="button" class="id-chip active" data-mins="25">25 phút (Pomodoro)</button>
            <button type="button" class="id-chip" data-mins="15">15 phút (Chạy nhanh)</button>
            <button type="button" class="id-chip" data-mins="45">45 phút (Cày sâu)</button>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;">
            <button type="button" class="id-dock-btn mint" id="id-timer-start" style="font-size:15px;padding:8px 20px;">▶️ Bắt đầu cày</button>
            <button type="button" class="id-dock-btn" id="id-timer-reset" style="font-size:15px;padding:8px 16px;">🔄 Đặt lại</button>
          </div>
        </div>
      </div>

      <!-- 4. MODAL TỔNG KẾT THÁNG & STORY CARD 9:16 -->
      <div class="id-modal-backdrop" id="modal-recap">
        <div class="id-modal-card">
          <div class="id-modal-header">
            <h3 class="id-modal-title">📊 Bản Đồ Cảm Xúc & Tổng Kết</h3>
            <button type="button" class="id-close-btn">✕</button>
          </div>
          <div id="id-recap-stats" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;margin-bottom:14px;"></div>
          <h4 style="margin:0 0 8px;">🌤️ Thống kê Thời tiết tâm trạng tháng này:</h4>
          <div id="id-mood-bars" style="background:#fff;border:2px solid #2D2A32;border-radius:14px;padding:10px;margin-bottom:14px;"></div>
          <div style="text-align:center;">
            <button type="button" class="id-dock-btn pink" id="id-download-story-btn" style="font-size:14px;padding:9px 18px;">
              📸 Tải Ảnh Thẻ Story (9:16) Khoe Bạn Bè
            </button>
          </div>
        </div>
      </div>

      <!-- 5. MODAL ĐỒNG BỘ ĐÁM MÂY & MÃ SYNC -->
      <div class="id-modal-backdrop" id="modal-sync">
        <div class="id-modal-card">
          <div class="id-modal-header">
            <h3 class="id-modal-title">☁️ Đồng Bộ Laptop ↔ Điện Thoại</h3>
            <button type="button" class="id-close-btn">✕</button>
          </div>
          <p style="font-size:13px;margin-top:0;"><b>Cách 1: Mã đồng bộ nhanh (Không cần cài đặt)</b> — Copy mã ở máy này và dán sang máy kia:</p>
          <textarea id="id-sync-code-box" rows="3" style="width:100%;box-sizing:border-box;border:2px solid #2D2A32;border-radius:12px;padding:8px;font-size:11.5px;font-family:monospace;"></textarea>
          <div style="display:flex;gap:8px;margin:8px 0 14px;flex-wrap:wrap;">
            <button type="button" class="id-dock-btn mint" id="id-copy-sync-btn">📋 Copy Mã Đồng Bộ</button>
            <button type="button" class="id-dock-btn pink" id="id-apply-sync-btn">📥 Nạp Mã Từ Máy Khác</button>
          </div>

          <hr style="border:1px dashed #2D2A32;margin:12px 0;">
          <p style="font-size:13px;margin:0 0 6px;"><b>Cách 2: Tự động qua Firebase Realtime DB (Tuỳ chọn)</b></p>
          <input id="id-firebase-url" type="text" placeholder="Dán link RTDB (VD: https://ten-du-an.firebaseio.com)" value="${escapeHtml(upgState.firebaseUrl || '')}" style="width:100%;box-sizing:border-box;border:2px solid #2D2A32;border-radius:10px;padding:7px 10px;font-size:12.5px;margin-bottom:8px;">
          <div style="display:flex;gap:8px;">
            <button type="button" class="id-dock-btn lav" id="id-save-fb-btn">💾 Lưu & Đẩy Lên Cloud</button>
            <button type="button" class="id-dock-btn" id="id-pull-fb-btn">⬇️ Kéo Dữ Liệu Về</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modalsWrap);

    dock.querySelectorAll('[data-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.open;
        const modal = document.getElementById(targetId);
        if (!modal) return;
        refreshAllModalViews();
        modal.classList.add('open');
      });
    });

    modalsWrap.querySelectorAll('.id-close-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.closest('.id-modal-backdrop').classList.remove('open');
      });
    });
    modalsWrap.querySelectorAll('.id-modal-backdrop').forEach(bg => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) bg.classList.remove('open');
      });
    });

    setupGachaLogic();
    setupBossAndRecurringLogic();
    setupFocusTimerLogic();
    setupRecapLogic();
    setupSyncLogic();
  }

  // --- 10. LOGIC CHI TIẾT TỪNG TÍNH NĂNG ---
  function refreshAllModalViews() {
    renderGachaModal();
    renderBossModal();
    renderRecapModal();
    const syncBox = document.getElementById('id-sync-code-box');
    if (syncBox) {
      syncBox.value = encodeBase64Utf8(JSON.stringify(upgState));
    }
    const fbInput = document.getElementById('id-firebase-url');
    if (fbInput) {
      fbInput.value = upgState.firebaseUrl || '';
    }
  }

  // 10A. Gacha & Milestone (Đeo nhiều món cùng lúc lên linh vật)
  function renderGachaModal() {
    syncCoinBadge();

    const streakHead = document.getElementById('id-streak-heading');
    if (streakHead) streakHead.textContent = `🔥 Quà Chuỗi Streak (${upgState.streak.count} ngày)`;

    const msList = document.getElementById('id-milestone-list');
    if (msList) {
      msList.innerHTML = MILESTONE_ITEMS.map(m => {
        const unlocked = (m.reqDays === 7 && upgState.sealCompanion) || (m.reqDays === 15 && upgState.lolitaOutfit);
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff;border:2px solid #2D2A32;border-radius:12px;padding:8px 10px;font-size:13px;">
            <span>${m.icon} <b>${escapeHtml(m.name)}</b></span>
            ${unlocked
              ? '<span style="background:#B8E0D2;padding:2px 8px;border-radius:8px;font-weight:800;white-space:nowrap;">Đã mở ✅</span>'
              : `<button type="button" class="id-chip" data-demo-ms="${m.reqDays}">Dùng thử (${upgState.streak.count}/${m.reqDays}d)</button>`
            }
          </div>
        `;
      }).join('');

      msList.querySelectorAll('[data-demo-ms]').forEach(btn => {
        btn.addEventListener('click', () => {
          const d = Number(btn.dataset.demoMs);
          if (d === 7) upgState.sealCompanion = true;
          if (d === 15) upgState.lolitaOutfit = true;
          saveUpgState();
          playCuteTone('win');
          showBunnyToast('Đã mở khóa quà Streak đặc biệt! 🎉');
          renderGachaModal();
        });
      });
    }

    const invGrid = document.getElementById('id-inventory-grid');
    if (invGrid) {
      invGrid.innerHTML = GACHA_POOL.map(item => {
        const owned = upgState.inventory.includes(item.id);
        const equipped = upgState.equippedList.includes(item.id);
        return `
          <div data-equip="${item.id}" style="background:${equipped ? '#FFF099' : (owned ? '#fff' : '#F2EFE9')};border:2px solid #2D2A32;border-radius:14px;padding:8px;text-align:center;cursor:${owned ? 'pointer' : 'not-allowed'};opacity:${owned ? '1' : '0.55'};box-shadow:${equipped ? '2.5px 2.5px 0 #2D2A32' : 'none'};">
            <div style="font-size:28px;">${owned ? item.icon : '🔒'}</div>
            <div style="font-size:12px;font-weight:800;margin-top:4px;">${owned ? escapeHtml(item.name) : 'Chưa mở'}</div>
            <div style="font-size:11px;color:#555;margin-top:2px;">${equipped ? '✅ Đang đeo (Bấm tháo)' : escapeHtml(item.label)}</div>
          </div>
        `;
      }).join('');

      invGrid.querySelectorAll('[data-equip]').forEach(card => {
        card.addEventListener('click', () => {
          const id = card.dataset.equip;
          if (!upgState.inventory.includes(id)) return;
          const idx = upgState.equippedList.indexOf(id);
          const itemObj = GACHA_POOL.find(i => i.id === id);

          if (idx >= 0) {
            upgState.equippedList.splice(idx, 1);
            showBunnyToast(`Đã tháo ${itemObj?.name || 'phụ kiện'}!`);
          } else {
            upgState.equippedList.push(id);
            showBunnyToast(`Đã gắn ${itemObj?.icon || ''} ${itemObj?.name || ''} lên linh vật! ✨`);
          }

          saveUpgState();
          playCuteTone('pop');
          renderGachaModal();
        });
      });
    }
  }

  function setupGachaLogic() {
    const pullBtn = document.getElementById('id-pull-gacha-btn');
    const box = document.getElementById('id-gacha-box');
    const resText = document.getElementById('id-gacha-result');
    const clearBtn = document.getElementById('id-clear-gacha-equip');
    let isPulling = false;

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        upgState.equippedList = [];
        saveUpgState();
        playCuteTone('pop');
        renderGachaModal();
        showBunnyToast('Đã tháo hết phụ kiện Túi Mù!');
      });
    }

    const doPull = () => {
      if (isPulling) return;
      if (getTotalCoins() < 30) {
        playCuteTone('grumpy');
        resText.textContent = '⚠️ Không đủ 30 xu rồi! Hoàn thành thêm việc hoặc Vào Trận để cày xu nha!';
        return;
      }
      isPulling = true;
      spendOrAddCoins(-30);
      box.classList.add('shaking');
      resText.textContent = 'Đang xé túi mù... Hồi hộp quá điii~ ✨';

      setTimeout(() => {
        box.classList.remove('shaking');
        isPulling = false;

        const roll = Math.random();
        let pool = GACHA_POOL.filter(i => i.rarity === 'common');
        if (roll > 0.85) pool = GACHA_POOL.filter(i => i.rarity === 'ssr');
        else if (roll > 0.55) pool = GACHA_POOL.filter(i => i.rarity === 'rare');

        const won = pool[Math.floor(Math.random() * pool.length)];
        const isNew = !upgState.inventory.includes(won.id);
        if (isNew) {
          upgState.inventory.push(won.id);
          if (!upgState.equippedList.includes(won.id)) upgState.equippedList.push(won.id);
          resText.innerHTML = `🎉 Trúng đồ mới & tự đeo ngay: <b>${won.icon} ${escapeHtml(won.name)}</b> (${escapeHtml(won.label)})!`;
        } else {
          spendOrAddCoins(15);
          resText.innerHTML = `✨ Trúng trùng <b>${won.icon} ${escapeHtml(won.name)}</b> — Hoàn lại +15 xu vào túi chung nha!`;
        }
        saveUpgState();
        playCuteTone('win');
        renderGachaModal();
      }, 650);
    };

    pullBtn.addEventListener('click', doPull);
    box.addEventListener('click', doPull);
  }

  // 10B. Boss HP + Recurring + .ics
  function renderBossModal() {
    const bossWrap = document.getElementById('id-boss-list');
    if (bossWrap) {
      bossWrap.innerHTML = upgState.bosses.map(b => {
        const subTasks = Array.isArray(b.subTasks) ? b.subTasks : [];
        const total = subTasks.length || 1;
        const doneCount = subTasks.filter(s => s.done).length;
        const hpPercent = Math.max(0, Math.round(((total - doneCount) / total) * 100));

        return `
          <div class="id-boss-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <strong style="font-size:14.5px;">👾 ${escapeHtml(b.title)}</strong>
              <span style="font-size:12px;font-weight:800;white-space:nowrap;color:${hpPercent === 0 ? '#2B8A3E' : '#D6336C'};">
                ${hpPercent === 0 ? '🏆 ĐÃ HẠ GỤC!' : `❤️ ${hpPercent}% HP`}
              </span>
            </div>
            <div class="id-hp-track">
              <div class="id-hp-fill" style="width:${hpPercent}%;"></div>
            </div>
            <div>
              ${subTasks.map((st, idx) => `
                <label class="id-subtask-row ${st.done ? 'done' : ''}">
                  <input type="checkbox" data-boss="${escapeHtml(b.id)}" data-step="${idx}" ${st.done ? 'checked' : ''}>
                  <span>${escapeHtml(st.text)}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');

      bossWrap.querySelectorAll('input[type="checkbox"]').forEach(chk => {
        chk.addEventListener('change', () => {
          const boss = upgState.bosses.find(x => x.id === chk.dataset.boss);
          if (!boss) return;
          const stepIdx = Number(chk.dataset.step);
          boss.subTasks[stepIdx].done = chk.checked;

          const card = chk.closest('.id-boss-card');
          if (chk.checked) {
            card.classList.add('id-hit-shake');
            playCuteTone('pop');
            const rect = chk.getBoundingClientRect();
            spawnSparkle(rect.left + 20, rect.top, '💥 -HP!');
          }

          const allDone = boss.subTasks.every(s => s.done);
          if (allDone && !boss.defeated) {
            boss.defeated = true;
            spendOrAddCoins(boss.reward || 50);
            playCuteTone('win');
            showBunnyToast(`CHÚC MỪNG! Hạ gục Boss "${boss.title}" nhận +${boss.reward || 50} xu vào túi chung! 🎉`);
          }
          saveUpgState();
          renderBossModal();
        });
      });
    }

    const recWrap = document.getElementById('id-recurring-list');
    if (recWrap) {
      const today = getTodayStr();
      recWrap.innerHTML = upgState.recurring.map(r => {
        const doneDates = Array.isArray(r.doneDates) ? r.doneDates : [];
        const isDone = doneDates.includes(today);
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff;border:2px solid #2D2A32;border-radius:12px;padding:7px 10px;margin-bottom:6px;">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;font-weight:700;">
              <input type="checkbox" data-rec="${escapeHtml(r.id)}" ${isDone ? 'checked' : ''}>
              <span style="${isDone ? 'text-decoration:line-through;opacity:0.55;' : ''}">🔁 ${escapeHtml(r.title)}</span>
            </label>
            <span style="font-size:11px;background:#FFE5EC;padding:2px 8px;border-radius:999px;font-weight:700;white-space:nowrap;">+10 xu</span>
          </div>
        `;
      }).join('');

      recWrap.querySelectorAll('[data-rec]').forEach(chk => {
        chk.addEventListener('change', () => {
          const item = upgState.recurring.find(x => x.id === chk.dataset.rec);
          if (!item) return;
          if (!Array.isArray(item.doneDates)) item.doneDates = [];
          const today = getTodayStr();
          if (chk.checked && !item.doneDates.includes(today)) {
            item.doneDates.push(today);
            spendOrAddCoins(10);
            playCuteTone('pop');
            showBunnyToast('Xong thói quen hằng ngày +10 xu vào túi chung! 🌟');
          } else if (!chk.checked && item.doneDates.includes(today)) {
            item.doneDates = item.doneDates.filter(d => d !== today);
            spendOrAddCoins(-10);
          }
          saveUpgState();
          renderBossModal();
          renderRecapModal();
        });
      });
    }
  }

  function setupBossAndRecurringLogic() {
    document.getElementById('id-add-boss-btn').addEventListener('click', () => {
      const titleInput = document.getElementById('id-new-boss-title');
      const stepsInput = document.getElementById('id-new-boss-steps');
      const title = titleInput.value.trim();
      if (!title) return;

      const steps = stepsInput.value
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .map(text => ({ text, done: false }));

      if (steps.length === 0) {
        steps.push({ text: 'Giai đoạn 1: Khởi động', done: false }, { text: 'Giai đoạn 2: Về đích', done: false });
      }

      upgState.bosses.unshift({
        id: 'boss_' + Date.now(),
        title,
        tag: '👾 Boss cuối',
        reward: 50,
        defeated: false,
        subTasks: steps
      });
      titleInput.value = '';
      stepsInput.value = '';
      saveUpgState();
      playCuteTone('pop');
      renderBossModal();
    });

    document.getElementById('id-add-rec-btn').addEventListener('click', () => {
      const input = document.getElementById('id-rec-title');
      const title = input.value.trim();
      if (!title) return;
      upgState.recurring.push({
        id: 'rec_' + Date.now(),
        title,
        tag: '🍵 Cá nhân',
        days: [0, 1, 2, 3, 4, 5, 6],
        doneDates: []
      });
      input.value = '';
      saveUpgState();
      playCuteTone('pop');
      renderBossModal();
    });

    document.getElementById('id-export-ics-btn').addEventListener('click', () => {
      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      const dtStart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}T090000`;
      const dtEnd = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}T100000`;
      const utcStamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      const activeBoss = upgState.bosses.find(b => !b.defeated);
      const summary = (activeBoss ? `[InkDay Boss] ${activeBoss.title}` : '[InkDay] Kiểm tra kế hoạch hôm nay cùng Bé Thỏ!')
        .replace(/[\r\n]+/g, ' ');

      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//InkDay//NeoDoodle Planner//VI',
        'BEGIN:VEVENT',
        `UID:inkday-${Date.now()}@appplans`,
        `DTSTAMP:${utcStamp}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:${summary}`,
        'DESCRIPTION:Nhắc nhở từ Bé Thỏ Múp InkDay!',
        'BEGIN:VALARM',
        'TRIGGER:-PT15M',
        'ACTION:DISPLAY',
        'DESCRIPTION:Reminder',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'InkDay-NhacLich.ics';
      a.click();
      URL.revokeObjectURL(url);
      showBunnyToast('Đã tải file .ics! Mở file lên để lưu báo thức vào Lịch máy nha ⏰');
    });
  }

  // 10C. Focus Timer "Vào Trận"
  function setupFocusTimerLogic() {
    let selectedMins = 25;
    let remainingSec = 25 * 60;
    let intervalId = null;

    const clockEl = document.getElementById('id-timer-clock');
    const statusEl = document.getElementById('id-focus-status');
    const bunnyEl = document.getElementById('id-focus-bunny');
    const startBtn = document.getElementById('id-timer-start');
    const resetBtn = document.getElementById('id-timer-reset');

    function updateClockText() {
      const m = String(Math.floor(remainingSec / 60)).padStart(2, '0');
      const s = String(remainingSec % 60).padStart(2, '0');
      clockEl.textContent = `${m}:${s}`;
    }

    document.querySelectorAll('#modal-focus [data-mins]').forEach(chip => {
      chip.addEventListener('click', () => {
        if (intervalId) return;
        document.querySelectorAll('#modal-focus [data-mins]').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        selectedMins = Number(chip.dataset.mins);
        remainingSec = selectedMins * 60;
        updateClockText();
      });
    });

    startBtn.addEventListener('click', () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
        startBtn.textContent = '▶️ Tiếp tục';
        bunnyEl.textContent = '🐰☕';
        statusEl.textContent = 'Đang tạm nghỉ giải lao xíu...';
        return;
      }

      startBtn.textContent = '⏸️ Tạm dừng';
      bunnyEl.textContent = '🐰✍️';
      statusEl.textContent = 'Bé Thỏ đang cắm cúi học chung với cậu nè, cố lên!! 🔥';

      intervalId = setInterval(() => {
        remainingSec--;
        updateClockText();
        if (remainingSec <= 0) {
          clearInterval(intervalId);
          intervalId = null;
          startBtn.textContent = '▶️ Bắt đầu cày';
          bunnyEl.textContent = '🐰🎉';
          statusEl.innerHTML = 'Hoàn thành phiên tập trung! Thưởng nóng <b>+15 xu</b> vào túi chung!';
          spendOrAddCoins(15);
          playCuteTone('win');
          showBunnyToast('Xong phiên Vào Trận +15 xu vào túi chung! Quá đỉnh luôn 👏');
          remainingSec = selectedMins * 60;
          updateClockText();
        }
      }, 1000);
    });

    resetBtn.addEventListener('click', () => {
      clearInterval(intervalId);
      intervalId = null;
      remainingSec = selectedMins * 60;
      updateClockText();
      startBtn.textContent = '▶️ Bắt đầu cày';
      bunnyEl.textContent = '🐰📖';
      statusEl.innerHTML = 'Chọn thời gian tập trung. Hoàn thành phiên nhận ngay <b>+15 xu</b> vào túi chung!';
    });
  }

  // 10D. Tổng Kết Tháng & Xuất Thẻ Story 9:16
  function renderRecapModal() {
    const statsEl = document.getElementById('id-recap-stats');
    const barsEl = document.getElementById('id-mood-bars');
    if (!statsEl || !barsEl) return;

    const defeatedCount = upgState.bosses.filter(b => b.defeated).length;
    statsEl.innerHTML = `
      <div style="background:#FFE5EC;border:2px solid #2D2A32;border-radius:14px;padding:8px;">
        <div style="font-size:20px;font-weight:900;">🔥 ${upgState.streak.count}</div>
        <div style="font-size:11.5px;font-weight:700;">Chuỗi Streak</div>
      </div>
      <div style="background:#FFF099;border:2px solid #2D2A32;border-radius:14px;padding:8px;">
        <div style="font-size:20px;font-weight:900;">👾 ${defeatedCount}</div>
        <div style="font-size:11.5px;font-weight:700;">Boss Hạ Gục</div>
      </div>
      <div style="background:#E3F6EF;border:2px solid #2D2A32;border-radius:14px;padding:8px;">
        <div style="font-size:20px;font-weight:900;">🎀 ${upgState.inventory.length}</div>
        <div style="font-size:11.5px;font-weight:700;">Phụ Kiện Thỏ</div>
      </div>
    `;

    const counts = { '✨': 0, '☀️': 0, '🌸': 0, '🌧️': 0, '⚡': 0, '💤': 0 };
    Object.values(upgState.moodLog).forEach(m => {
      if (counts[m] !== undefined) counts[m]++;
    });
    const totalDays = Math.max(1, Object.keys(upgState.moodLog).length);

    barsEl.innerHTML = Object.entries(counts).map(([emoji, cnt]) => {
      const pct = Math.round((cnt / totalDays) * 100);
      return `
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:13px;">
          <span style="width:26px;font-size:16px;">${emoji}</span>
          <div style="flex:1;height:12px;background:#F1EFEA;border:1.5px solid #2D2A32;border-radius:999px;overflow:hidden;">
            <div style="width:${pct}%;height:100%;background:#FFB5C2;"></div>
          </div>
          <span style="width:36px;text-align:right;font-weight:700;">${cnt}d</span>
        </div>
      `;
    }).join('');
  }

  function setupRecapLogic() {
    document.getElementById('id-download-story-btn').addEventListener('click', () => {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 1280;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(0, 0, 720, 1280);
      ctx.fillStyle = '#DCD6C8';
      for (let x = 24; x < 720; x += 32) {
        for (let y = 24; y < 1280; y += 32) {
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.strokeStyle = '#2D2A32';
      ctx.lineWidth = 6;
      ctx.fillStyle = '#FFE5EC';
      ctx.fillRect(48, 70, 624, 1140);
      ctx.strokeRect(48, 70, 624, 1140);

      ctx.fillStyle = '#2D2A32';
      ctx.font = 'bold 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('INKDAY • MONTHLY RECAP', 360, 175);

      ctx.font = '110px sans-serif';
      ctx.fillText('🐰✨', 360, 340);

      const defeated = upgState.bosses.filter(b => b.defeated).length;
      const lines = [
        `🔥 Chuỗi Streak: ${upgState.streak.count} ngày liên tiếp`,
        `✦ Tổng Xu Tích Lũy: ${getTotalCoins()} xu`,
        `👾 Boss Đã Hạ Gục: ${defeated} Boss`,
        `🎀 Bộ Sưu Tập Thỏ: ${upgState.inventory.length}/${GACHA_POOL.length} món`,
        `🌤️ Mood Hôm Nay: ${upgState.moodLog[getTodayStr()] || '🌸'}`
      ];

      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(90, 420, 540, 520);
      ctx.strokeRect(90, 420, 540, 520);

      ctx.fillStyle = '#2D2A32';
      ctx.font = 'bold 30px sans-serif';
      lines.forEach((line, idx) => {
        ctx.fillText(line, 360, 510 + idx * 85);
      });

      ctx.font = 'italic 26px sans-serif';
      ctx.fillText('"Từng bước nhỏ mỗi ngày cùng Bé Thỏ Múp"', 360, 1060);

      const link = document.createElement('a');
      link.download = `InkDay-Recap-${getTodayStr()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      playCuteTone('win');
      showBunnyToast('Đã xuất ảnh thẻ Story 9:16 siêu xinh! 📸');
    });
  }

  // 10E. Đồng Bộ Mã Sync & Firebase REST
  async function pushToFirebaseSilent() {
    if (!upgState.firebaseUrl) return false;
    const base = upgState.firebaseUrl.replace(/\/+$/, '');
    try {
      const res = await fetch(`${base}/inkday_backup.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(upgState)
      });
      return res.ok;
    } catch (e) {
      return false;
    }
  }

  function setupSyncLogic() {
    document.getElementById('id-copy-sync-btn').addEventListener('click', () => {
      const box = document.getElementById('id-sync-code-box');
      box.select();
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(box.value).catch(() => document.execCommand('copy'));
      } else {
        document.execCommand('copy');
      }
      playCuteTone('pop');
      showBunnyToast('Đã copy Mã Đồng Bộ! Dán sang máy kia là xong 📋');
    });

    document.getElementById('id-apply-sync-btn').addEventListener('click', () => {
      try {
        const code = document.getElementById('id-sync-code-box').value.trim();
        const decoded = JSON.parse(decodeBase64Utf8(code));
        if (decoded && typeof decoded === 'object') {
          upgState = normalizeState({ ...upgState, ...decoded, bonusCoins: 0, coinsMigratedToMain: true });
          saveUpgState();
          refreshAllModalViews();
          playCuteTone('win');
          showBunnyToast('Khôi phục dữ liệu từ mã đồng bộ thành công! 🎉');
        }
      } catch (e) {
        playCuteTone('grumpy');
        showBunnyToast('Mã đồng bộ không hợp lệ, kiểm tra lại nha!');
      }
    });

    document.getElementById('id-save-fb-btn').addEventListener('click', async () => {
      const url = document.getElementById('id-firebase-url').value.trim();
      if (!url) {
        showBunnyToast('Dán link Firebase Realtime DB vào trước nha!');
        return;
      }
      upgState.firebaseUrl = url;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(upgState));
      const ok = await pushToFirebaseSilent();
      if (ok) {
        playCuteTone('win');
        showBunnyToast('Đã lưu link Firebase và đẩy dữ liệu lên mây! ☁️');
      } else {
        playCuteTone('grumpy');
        showBunnyToast('Lưu link rồi nhưng chưa đẩy được lên Firebase — kiểm tra URL/Rules nha!');
      }
    });

    document.getElementById('id-pull-fb-btn').addEventListener('click', async () => {
      const url = document.getElementById('id-firebase-url').value.trim();
      if (!url) return;
      const base = url.replace(/\/+$/, '');
      try {
        const res = await fetch(`${base}/inkday_backup.json`);
        if (!res.ok) throw new Error('HTTP error');
        const cloudData = await res.json();
        if (cloudData && typeof cloudData === 'object') {
          upgState = normalizeState({ ...upgState, ...cloudData, firebaseUrl: url, bonusCoins: 0, coinsMigratedToMain: true });
          saveUpgState();
          refreshAllModalViews();
          playCuteTone('win');
          showBunnyToast('Đã kéo dữ liệu mới nhất từ đám mây về! ⬇️');
        } else {
          showBunnyToast('Trên đám mây chưa có bản sao lưu nào!');
        }
      } catch (e) {
        playCuteTone('grumpy');
        showBunnyToast('Không kết nối được Firebase, kiểm tra lại URL/Rules nha!');
      }
    });
  }

  // --- 11. KHỞI CHẠY TOÀN BỘ MODULE ---
  function initUpgradePack() {
    migrateBonusCoinsToMainWallet();
    injectStyles();
    checkDailyStreak();
    syncCoinBadge();
    renderMascotBadge();
    watchMascotHostForGacha();
    hookExistingMascotAndMood();
    injectQuickFilterBar();
    createUpgradeUI();

    // Đảm bảo phủ lại lớp phụ kiện Túi Mù sau khi kho-do.js tải xong
    window.addEventListener('load', renderGachaOnMascot);
    setTimeout(renderGachaOnMascot, 350);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUpgradePack);
  } else {
    initUpgradePack();
  }
})();
