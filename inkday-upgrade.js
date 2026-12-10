/**
 * ============================================================================
 * INKDAY UPGRADE PACK v2.1 (Unified Single Coin Wallet Edition)
 * Gộp chung 100% xu Vào Trận / Boss / Lặp / Túi Mù vào túi xu gốc state.coins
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

  // Đổi tên thành upgState để KHÔNG che mất túi xu chung (state) của app chính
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
    if (gachaSpan) gachaSpan.textContent = `${total} xu`; }  function spendOrAddCoins(delta) { const nextVal = Math.max(0, getTotalCoins() + Number(delta \vert{}\vert{} 0)); if (typeof state !== 'undefined' && state) { state.coins = nextVal; if (typeof saveState === 'function') { saveState(); } else { try { localStorage.setItem(BASE_STORAGE_KEY, JSON.stringify(state)); } catch (e) {} } } else { try { const raw = localStorage.getItem(BASE_STORAGE_KEY); const parsed = raw ? JSON.parse(raw) : {}; parsed.coins = nextVal; localStorage.setItem(BASE_STORAGE_KEY, JSON.stringify(parsed)); } catch (e) {} }  if (typeof window.renderStatsAndTheme === 'function') { window.renderStatsAndTheme(); } syncCoinBadge(); }  // Gộp 1 lần duy nhất số bonusCoins cũ đang nằm tách biệt sang túi xu chung state.coins function migrateBonusCoinsToMainWallet() { if (upgState.coinsMigratedToMain) { if (upgState.bonusCoins !== 0) { upgState.bonusCoins = 0; localStorage.setItem(STORAGE_KEY, JSON.stringify(upgState)); } return; }  const oldBonus = Number(upgState.bonusCoins) \vert{}\vert{} 0; const alreadyMergedByKhoDo = Boolean( typeof state !== 'undefined' && state && state.khoDo && state.khoDo.walletSync && state.khoDo.walletSync.initialized );  if (oldBonus !== 0 && !alreadyMergedByKhoDo) { spendOrAddCoins(oldBonus); }  // Đặt mốc ví phụ về 0 để không bao giờ bị trừ ngược hay cộng đúp if ( typeof state !== 'undefined' && state && state.khoDo && state.khoDo.walletSync && state.khoDo.walletSync.extKeyBaselines ) { state.khoDo.walletSync.extKeyBaselines[`${STORAGE_KEY}::bonusCoins`] = 0;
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(upgState));
    syncCoinBadge();
    renderMascotBadge();
    if (upgState.firebaseUrl) {
      pushToFirebaseSilent();
    }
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

  // --- 4. INJECT CSS NEO-DOODLE ĐỒNG BỘ GIAO DIỆN GỐC ---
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
        width: 120px;
        height: 120px;
        margin: 12px auto;
        background: linear-gradient(135deg, #FFE5EC, #E2D4FF);
        border: 3px solid var(--id-ink);
        border-radius: 24px;
        box-shadow: 5px 5px 0px var(--id-ink);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 56px;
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
    el.style.top = `${y}px`; document.body.appendChild(el); setTimeout(() => el.remove(), 850); }  let toastTimer = null; function showBunnyToast(msg) { let toast = document.getElementById('id-bunny-toast'); if (!toast) { toast = document.createElement('div'); toast.id = 'id-bunny-toast'; document.body.appendChild(toast); } toast.textContent = `🐰 ${msg}`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  // --- 6. HUY HIỆU MASCOT TRÊN TRANG GỐC ---
  function renderMascotBadge() {
    let bar = document.getElementById('id-mascot-companion-bar');
    const equippedObj = GACHA_POOL.find(i => i.id === upgState.equipped);
    const accIcon = equippedObj ? equippedObj.icon : '🌱';
    const sealText = upgState.sealCompanion ? ' + 🦭 Hải Cẩu' : '';
    const lolitaText = upgState.lolitaOutfit ? ' • 👗 Lolita' : '';

    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'id-mascot-companion-bar';
      bar.title = 'Bấm để vuốt đầu Bé Thỏ!';
      const mascotCard = document.querySelector('.mascot-card');
      if (mascotCard) {
        mascotCard.appendChild(bar);
      } else {
        document.body.prepend(bar);
      }
      bindBunnyPoke(bar);
    }

    bar.innerHTML = `🐰 Đang đeo: ${accIcon}${sealText}${lolitaText} &nbsp;\vert{}&nbsp; 🔥 Streak ${upgState.streak.count} ngày`;
  }

  // --- 7. CHỌC BÉ THỎ & ĐỒNG BỘ THỜI TIẾT / PIN ---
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

    // Nhận luôn xu thưởng nếu người dùng chạy đồng hồ "Cày cùng Thỏ" từ inkday-fun-addon.js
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
      <!-- 1. MODAL TÚI MÙ GACHA & MILESTONE -->
      <div class="id-modal-backdrop" id="modal-gacha">
        <div class="id-modal-card">
          <div class="id-modal-header">
            <h3 class="id-modal-title">🎁 Xé Túi Mù & Quà Streak</h3>
            <button type="button" class="id-close-btn">✕</button>
          </div>
          <div style="text-align:center;">
            <p style="margin:4px 0;font-weight:700;">Số dư túi xu chung: <span id="id-gacha-coins" style="color:#D6336C;">0 xu</span></p>
            <div class="id-gacha-box" id="id-gacha-box" title="Bấm để xé túi mù!">🎁</div>
            <button type="button" class="id-dock-btn pink" id="id-pull-gacha-btn" style="font-size:15px;padding:8px 18px;">
              ✨ Xé Túi Mù (30 xu)
            </button>
            <p id="id-gacha-result" style="min-height:24px;font-weight:800;margin-top:10px;color:#2D2A32;"></p>
          </div>

          <hr style="border:1px dashed #2D2A32;margin:14px 0;">
          <h4 id="id-streak-heading" style="margin:0 0 8px;">🔥 Quà Chuỗi Streak (${upgState.streak.count} ngày)</h4>
          <div id="id-milestone-list" style="display:grid;gap:8px;margin-bottom:14px;"></div>

          <h4 style="margin:0 0 8px;">🎀 Phụ kiện đã mở (Bấm để đeo cho Thỏ)</h4>
          <div id="id-inventory-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(135px,1fr));gap:8px;"></div>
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
            <button type="button" class="id-dock-btn" id="id-export-ics
