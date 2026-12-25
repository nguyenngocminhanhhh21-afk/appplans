/* =====================================================================
   INKDAY UNIFIED: TỦ ĐỒ & LINH VẬT v3.0 (tu-do-addon-v3.0.js)
   Gộp hoàn chỉnh mascots-addon.js + kho-do.js vào 1 file duy nhất,
   đã vá toàn bộ lỗi tiềm ẩn & nâng cấp chi tiết:
   - Vá lỗi: chống nạp trùng script/timer, bỏ toàn bộ toán tử ES2020
     chuẩn Safari iOS, bọc an toàn toàn bộ hàm ngoài & localStorage (try/catch),
     làm sạch & lọc trùng dữ liệu lưu, không phá icon HTML khi đổi nút "Tủ Thỏ"
     thành "Tủ Đồ", giữ vị trí cuộn khi bấm mua/mặc, hỗ trợ phím Esc.
   - Gọn màn hình chính: ẩn hoàn toàn thanh đổi Mascot & nút Kho Đồ thừa dưới
     thẻ linh vật, giữ nguyên thanh báo chuỗi Streak 🔥.
   - Nâng cấp Tủ Đồ 2 khu (Phụ kiện & Mascot):
     + Xem trước SVG trực tiếp (Live Thumbnail) cho TOÀN BỘ 20 Set Mix & Match,
       phụ kiện Thỏ, 6 bộ Lolita, 12 bộ Hải Cẩu, 10 bộ Thiên Nga & 13 Siêu Phẩm!
     + Chế độ "👁️ Thử đồ" trước khi mua (không trừ xu, xem trực tiếp trên khung lớn)
     + 3 Slot Lưu Bộ Phối Đồ nhanh (Preset 1 / 2 / 3) lưu gọn trong state.khoDo
     + Bộ lọc Sở hữu (Tất cả / Đã mở / Chưa mở) + Thanh tiến độ sưu tầm
     + Đồng bộ 100% với pixel.js, inkday-plaza-addon.js, seasons-addon.js & Cloud Sync
   - INKDAY ART ENGINE v3: bộ nét vẽ tay nhận diện riêng cho Thỏ / Hải Cẩu / Thiên Nga.
   - PRE-RENDER CACHE: dựng thumbnail SVG sang Canvas ngoài màn hình, lưu cache LRU,
     ưu tiên OffscreenCanvas và tự fallback Canvas + Image cho Safari/iOS.
   - Tự làm mới cache khi đổi theme, resize / xoay màn hình; giới hạn DPR và bộ nhớ
     để chạy ổn định trên điện thoại lẫn desktop.
   ===================================================================== */
(function () {
  'use strict';

  // Chống nạp trùng v2/v3 để không nhân đôi timer, listener và observer.
  if (window.__INKDAY_TUDO_V3_LOADED || window.__INKDAY_TUDO_V2_LOADED) return;
  if (typeof state === 'undefined' || typeof window.renderAll !== 'function') return;
  window.__INKDAY_TUDO_V3_LOADED = true;
  window.__INKDAY_TUDO_V2_LOADED = true;

  /* -------------------------------------------------
     1. BỘ HÀM BỌC AN TOÀN (CHỐNG FAIL CODE KHI THIẾU HÀM NGOÀI)
     ------------------------------------------------- */
  function safeFormatDateKey(d) {
    if (typeof window.formatDateKey === 'function') {
      try { return window.formatDateKey(d); } catch (e) {}
    }
    const dt = d instanceof Date ? d : new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getSelectedDateSafe() {
    try {
      if (typeof selectedDate !== 'undefined' && selectedDate) return selectedDate;
      if (window.selectedDate) return window.selectedDate;
    } catch (e) {}
    return safeFormatDateKey(new Date());
  }

  function getEnergySafe(dateKey) {
    if (state && state.energyByDate && typeof state.energyByDate[dateKey] === 'number') {
      return state.energyByDate[dateKey];
    }
    return 3;
  }

  function safeSaveState() {
    try {
      if (typeof saveState === 'function') saveState();
      else if (typeof window.saveState === 'function') window.saveState();
    } catch (e) {}
  }

  function safePlaySound(kind) {
    try {
      if (typeof window.playSound === 'function') window.playSound(kind);
    } catch (e) {}
  }

  function safeToast(msg) {
    try {
      if (typeof window.showToast === 'function') window.showToast(msg);
      else if (typeof showToast === 'function') showToast(msg);
    } catch (e) {}
  }

  function safeBurst(x, y, big) {
    try {
      if (typeof window.spawnDoodleBurst === 'function') {
        window.spawnDoodleBurst(x, y, Boolean(big));
      } else if (typeof spawnDoodleBurst === 'function') {
        spawnDoodleBurst(x, y, Boolean(big));
      }
    } catch (e) {}
  }

  function safeOpenModal(id) {
    try {
      if (typeof window.openModal === 'function') window.openModal(id);
      else if (typeof openModal === 'function') openModal(id);
      else {
        const el = document.getElementById(id);
        if (el) el.classList.add('open');
      }
    } catch (e) {}
  }

  function safeCloseModal(id) {
    try {
      if (typeof window.closeModal === 'function') window.closeModal(id);
      else if (typeof closeModal === 'function') closeModal(id);
      else {
        const el = document.getElementById(id);
        if (el) el.classList.remove('open');
      }
    } catch (e) {}
  }

  function safeSpeech(text, bounce) {
    try {
      if (typeof window.setMascotSpeech === 'function') {
        window.setMascotSpeech(text, typeof bounce === 'boolean' ? bounce : true);
      }
    } catch (e) {}
  }

  function safePickRandom(arr) {
    if (!Array.isArray(arr) || !arr.length) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function escHtml(str) {
    return String(str === null || typeof str === 'undefined' ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function uniqueList(arr, requiredDefaults) {
    const set = new Set();
    if (Array.isArray(requiredDefaults)) {
      requiredDefaults.forEach(item => { if (typeof item === 'string' && item) set.add(item); });
    }
    if (Array.isArray(arr)) {
      arr.forEach(item => { if (typeof item === 'string' && item) set.add(item); });
    }
    return Array.from(set);
  }

  /* -------------------------------------------------
     2. CSS HỢP NHẤT (TỐI ƯU MOBILE + SAFARI + PIXEL MODE)
     ------------------------------------------------- */
  if (!document.getElementById('td-unified-styles')) {
    const tdStyle = document.createElement('style');
    tdStyle.id = 'td-unified-styles';
    tdStyle.textContent = `
      .bunny-svg, .swan-svg, .bunny-stage {
        overflow: visible !important;
      }

      /* Ẩn gọn thanh chọn linh vật & nút Kho Đồ thừa dưới thẻ mascot ở màn hình chính */
      #mascotSwitchRow, #btnOpenKhoDo {
        display: none !important;
      }

      .streak-badge {
        background: var(--accent-1) !important;
        color: var(--btn-text) !important;
        cursor: pointer;
      }

      /* Pill hoạt ảnh 10s trên đầu linh vật */
      .kd-action-pill {
        position: absolute;
        top: -11px;
        left: 50%;
        transform: translateX(-50%) scale(0.85);
        background: var(--accent-3);
        color: var(--badge-text);
        border: 2px solid var(--ink);
        border-radius: 12px;
        padding: 2px 8px;
        font-family: var(--font-hand);
        font-size: 11px;
        font-weight: 700;
        white-space: nowrap;
        box-shadow: 2px 2px 0px var(--shadow-color);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.22s ease, transform 0.22s ease;
        z-index: 6;
      }
      [data-theme="electric-tundra"] .kd-action-pill { border-color: #00FFFF; }
      .kd-action-pill.show { opacity: 1; transform: translateX(-50%) scale(1); }

      /* 8 Phông nền sân khấu */
      .kd-bg-matcha-rain {
        background: linear-gradient(160deg, #DCFCE7 0%, #BEF264 55%, #86EFAC 100%) !important;
        border-color: #4D7C0F !important;
      }
      .kd-bg-pastel-cloud {
        background: linear-gradient(155deg, #FBCFE8 0%, #DDD6FE 52%, #BAE6FD 100%) !important;
        border-color: #EC2B7A !important;
      }
      .kd-bg-swan-lake {
        background: radial-gradient(circle at 75% 22%, #FEF08A 0%, #312E81 36%, #0F172A 100%) !important;
        border-color: #93C5FD !important;
      }
      .kd-bg-mushroom-forest {
        background: radial-gradient(circle at 30% 25%, #365314 0%, #14532D 55%, #052E16 100%) !important;
        border-color: #CEFF32 !important;
      }
      .kd-bg-y2k-cyber {
        background: radial-gradient(circle at 20% 15%, #EC2B7A 0%, #1E1B4B 52%, #00B2D7 100%) !important;
        border-color: #00FFFF !important;
      }
      .kd-bg-aurora-ice {
        background: linear-gradient(150deg, #0F172A 0%, #0284C7 45%, #34D399 78%, #C084FC 100%) !important;
        border-color: #00FFFF !important;
      }
      .kd-bg-royal-opera {
        background: radial-gradient(circle at 50% 20%, #FDE047 0%, #9F1239 42%, #4C0519 100%) !important;
        border-color: #FACC15 !important;
      }

      /* Hiệu ứng động lớp Kho Đồ, Biểu cảm 5s, Thiên Nga & Thượng Lưu */
      .kd-blink { transform-box: fill-box; transform-origin: center; animation: kdBlinkAnim 1.5s ease-in-out infinite; }
      .kd-blink-delay { transform-box: fill-box; transform-origin: center; animation: kdBlinkAnim 1.5s ease-in-out 0.75s infinite; }
      @keyframes kdBlinkAnim {
        0%, 100% { opacity: 0.25; transform: scale(0.55) rotate(0deg); }
        50% { opacity: 1; transform: scale(1.22) rotate(22deg); }
      }
      .kd-float { transform-box: fill-box; transform-origin: center; animation: kdFloatAnim 2.4s ease-in-out infinite; }
      .kd-float-alt { transform-box: fill-box; transform-origin: center; animation: kdFloatAnim 2.8s ease-in-out 0.9s infinite; }
      @keyframes kdFloatAnim {
        0%, 100% { transform: translateY(0px) rotate(-4deg); }
        50% { transform: translateY(-6px) rotate(5deg); }
      }
      .kd-rise { transform-box: fill-box; transform-origin: center; animation: kdRiseAnim 2.2s ease-out infinite; }
      .kd-rise-delay { transform-box: fill-box; transform-origin: center; animation: kdRiseAnim 2.2s ease-out 1.1s infinite; }
      @keyframes kdRiseAnim {
        0% { opacity: 0; transform: translateY(6px) scale(0.6); }
        30% { opacity: 1; }
        100% { opacity: 0; transform: translateY(-14px) scale(1.1); }
      }
      .kd-sway { transform-box: fill-box; transform-origin: top center; animation: kdSwayAnim 2s ease-in-out infinite; }
      @keyframes kdSwayAnim {
        0%, 100% { transform: rotate(-6deg); }
        50% { transform: rotate(6deg); }
      }
      .kd-pulse { transform-box: fill-box; transform-origin: center; animation: kdPulseAnim 1.8s ease-in-out infinite; }
      @keyframes kdPulseAnim {
        0%, 100% { opacity: 0.45; transform: scale(0.95); }
        50% { opacity: 1; transform: scale(1.06); }
      }
      .kd-flap { transform-box: fill-box; transform-origin: center; animation: kdFlapAnim 1.3s ease-in-out infinite; }
      @keyframes kdFlapAnim {
        0%, 100% { transform: scaleX(1) rotate(0deg); }
        50% { transform: scaleX(0.74) rotate(-6deg); }
      }
      .kd-chew-body { animation: kdBodyMunch 0.42s ease-in-out infinite !important; }
      @keyframes kdBodyMunch {
        0%, 100% { transform: scale(1, 1) translateY(0px); }
        50% { transform: scale(1.04, 0.96) translateY(1.5px); }
      }
      .kd-food-bite { transform-box: fill-box; transform-origin: center; animation: kdFoodNibble 0.42s ease-in-out infinite; }
      @keyframes kdFoodNibble {
        0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
        50% { transform: translate(-2.5px, -2px) rotate(-12deg) scale(0.94); }
      }
      .kd-crumb { transform-box: fill-box; transform-origin: center; animation: kdCrumbPop 0.65s ease-out infinite; }
      @keyframes kdCrumbPop {
        0% { opacity: 1; transform: translate(0px, 0px) scale(0.7); }
        100% { opacity: 0; transform: translate(9px, -11px) scale(1.2); }
      }
      .kd-dance-bunny { animation: kdDanceBunny 0.56s cubic-bezier(0.34, 1.56, 0.64, 1) infinite !important; }
      @keyframes kdDanceBunny {
        0%, 100% { transform: translateY(0px) rotate(0deg) scale(1, 1); }
        25% { transform: translateY(-9px) rotate(-7deg) scale(0.96, 1.06); }
        50% { transform: translateY(1px) rotate(0deg) scale(1.07, 0.93); }
        75% { transform: translateY(-9px) rotate(7deg) scale(0.96, 1.06); }
      }
      .kd-dance-seal { animation: kdDanceSeal 0.62s ease-in-out infinite !important; }
      @keyframes kdDanceSeal {
        0%, 100% { transform: translateY(0px) rotate(0deg) scale(1, 1); }
        25% { transform: translateY(-6px) rotate(-9deg) scale(1.06, 0.95); }
        50% { transform: translateY(2px) rotate(0deg) scale(1.1, 0.9); }
        75% { transform: translateY(-6px) rotate(9deg) scale(1.06, 0.95); }
      }
      .kd-note-fly { transform-box: fill-box; transform-origin: center; animation: kdNoteFly 0.9s ease-out infinite; }
      @keyframes kdNoteFly {
        0% { opacity: 0; transform: translateY(4px) scale(0.6) rotate(-10deg); }
        35% { opacity: 1; }
        100% { opacity: 0; transform: translateY(-16px) scale(1.15) rotate(14deg); }
      }
      .mascot-face-layer { transform-box: fill-box; transform-origin: center; }
      .mascot-face-pop { animation: mascotFacePop 0.24s cubic-bezier(0.34, 1.56, 0.64, 1); }
      @keyframes mascotFacePop {
        0% { transform: scale(0.84); opacity: 0.55; }
        100% { transform: scale(1); opacity: 1; }
      }
      .swan-sparkle { transform-box: fill-box; transform-origin: center; animation: swanTwinkle 1.6s ease-in-out infinite; }
      .swan-sparkle-delay { transform-box: fill-box; transform-origin: center; animation: swanTwinkle 1.6s ease-in-out 0.8s infinite; }
      @keyframes swanTwinkle {
        0%, 100% { opacity: 0.25; transform: scale(0.6) rotate(0deg); }
        50% { opacity: 1; transform: scale(1.2) rotate(20deg); }
      }
      .swan-float-fx { transform-box: fill-box; transform-origin: center; animation: swanFloatFx 2.4s ease-in-out infinite; }
      @keyframes swanFloatFx {
        0%, 100% { transform: translateY(0px) rotate(-5deg); }
        50% { transform: translateY(-7px) rotate(6deg); }
      }
      .swan-pirouette { animation: swanSpinGrace 0.9s cubic-bezier(0.34, 1.4, 0.64, 1) infinite !important; }
      @keyframes swanSpinGrace {
        0% { transform: translateY(0px) scaleX(1) rotate(0deg); }
        25% { transform: translateY(-7px) scaleX(0.35) rotate(-4deg); }
        50% { transform: translateY(-9px) scaleX(-1) rotate(0deg); }
        75% { transform: translateY(-7px) scaleX(0.35) rotate(4deg); }
        100% { transform: translateY(0px) scaleX(1) rotate(0deg); }
      }
      .swan-curtsy { animation: swanCurtsyAnim 1.1s ease-in-out infinite !important; }
      @keyframes swanCurtsyAnim {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        40% { transform: translateY(4px) rotate(-7deg) scale(1.03, 0.96); }
        70% { transform: translateY(-4px) rotate(4deg); }
      }
      .lx-float { transform-box: fill-box; transform-origin: center; animation: lxFloat 2.4s ease-in-out infinite; }
      .lx-float-d { transform-box: fill-box; transform-origin: center; animation: lxFloat 2.4s ease-in-out 1.1s infinite; }
      @keyframes lxFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
      .lx-twinkle { transform-box: fill-box; transform-origin: center; animation: lxTwinkle 1.6s ease-in-out infinite; }
      .lx-twinkle-d { transform-box: fill-box; transform-origin: center; animation: lxTwinkle 1.6s ease-in-out 0.8s infinite; }
      @keyframes lxTwinkle { 0%, 100% { opacity: 0.35; transform: scale(0.7) rotate(0deg); } 50% { opacity: 1; transform: scale(1.22) rotate(18deg); } }

      /* === GIAO DIỆN TỦ ĐỒ HỢP NHẤT TRONG #shopModal === */
      #shopModal, #shopModal * {
        box-sizing: border-box;
      }
      #shopModal .modal-sheet {
        width: 100%;
        max-width: min(600px, calc(100vw - 18px)) !important;
        max-height: 88vh;
        max-height: 88dvh;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        -webkit-overflow-scrolling: touch;
      }

      /* 2 Khu chính: Phụ kiện & Mascot */
      .td-area-tabs {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 10px;
      }
      .td-area-btn {
        font-family: var(--font-hand);
        font-size: 13.5px;
        font-weight: 800;
        padding: 9px 6px;
        border-radius: 15px;
        border: 2.2px solid var(--ink);
        background: var(--surface-soft);
        color: var(--ink);
        cursor: pointer;
        transition: transform 0.12s ease, background 0.14s ease;
        text-align: center;
      }
      [data-theme="electric-tundra"] .td-area-btn { border-color: #00FFFF; }
      .td-area-btn.active {
        background: var(--accent-1);
        color: var(--btn-text);
        box-shadow: 3px 3px 0px var(--shadow-color);
        transform: translateY(-1px);
      }

      /* Khung xem trước Mascot trực tiếp */
      .kd-preview-stage {
        display: flex;
        align-items: center;
        gap: 11px;
        padding: 11px;
        margin-bottom: 9px;
        border: 2.2px solid var(--ink);
        border-radius: 18px 15px 19px 14px;
        background: var(--surface-soft);
        position: relative;
      }
      [data-theme="electric-tundra"] .kd-preview-stage { border-color: #00FFFF; }

      .kd-preview-box {
        width: 96px;
        height: 96px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--surface);
        border: 2.2px dashed var(--accent-1);
        border-radius: 20px;
        position: relative;
        overflow: visible;
      }
      .kd-preview-box.is-locked-preview svg {
        filter: grayscale(0.35) opacity(0.82);
      }
      .td-preview-badge {
        position: absolute;
        bottom: -8px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--accent-3);
        color: var(--badge-text);
        border: 1.5px solid var(--ink);
        border-radius: 99px;
        font-family: var(--font-hand);
        font-size: 9.5px;
        font-weight: 800;
        padding: 1px 7px;
        white-space: nowrap;
        z-index: 4;
      }
      .td-preview-badge.try-on {
        background: #EC2B7A;
        color: #FFFFFF;
      }

      /* Thanh báo chế độ Thử đồ (Try-On) */
      .td-tryon-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        padding: 7px 10px;
        margin-bottom: 9px;
        border: 2px solid #EC2B7A;
        border-radius: 13px;
        background: linear-gradient(135deg, #FFF0F6, #FFFBEB);
        color: #221A26;
        font-family: var(--font-hand);
        font-size: 12px;
        font-weight: 700;
      }

      /* Thanh 3 Slot Lưu Bộ Phối Đồ Nhanh */
      .td-presets-bar {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
        padding: 7px 9px;
        margin-bottom: 9px;
        border: 1.8px dashed var(--ink);
        border-radius: 13px;
        background: var(--surface);
        font-family: var(--font-hand);
        font-size: 11px;
        font-weight: 700;
      }
      [data-theme="electric-tundra"] .td-presets-bar { border-color: rgba(0, 255, 255, 0.7); }
      .td-preset-slot {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        border: 1.6px solid var(--ink);
        border-radius: 10px;
        background: var(--surface-soft);
        padding: 2px 5px;
      }
      .td-preset-load, .td-preset-save {
        border: none;
        background: transparent;
        color: var(--ink);
        font-family: var(--font-hand);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        padding: 2px 4px;
      }
      .td-preset-save {
        border-left: 1.4px dashed var(--ink);
        color: var(--accent-1);
      }

      .mascot-pill-btn {
        font-family: var(--font-hand);
        font-size: 11.5px;
        font-weight: 700;
        padding: 4px 8px;
        border-radius: 14px;
        border: 1.8px solid var(--ink);
        background: var(--surface);
        color: var(--ink);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        transition: transform 0.14s ease;
      }
      [data-theme="electric-tundra"] .mascot-pill-btn { border-color: #00FFFF; }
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
        opacity: 0.75;
        border-style: dashed;
      }

      .kd-equipped-summary {
        font-size: 11.5px;
        line-height: 1.42;
        color: var(--ink-muted);
      }
      .kd-equipped-summary b { color: var(--ink); }

      /* Thanh tab con 5 mục trong khu Phụ kiện */
      .kd-slot-tabs {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 5px;
        margin-bottom: 8px;
      }
      .kd-slot-btn {
        font-family: var(--font-hand);
        font-size: 11.5px;
        font-weight: 700;
        padding: 7px 2px;
        border-radius: 12px;
        border: 2px solid var(--ink);
        background: var(--surface-soft);
        color: var(--ink);
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      [data-theme="electric-tundra"] .kd-slot-btn { border-color: rgba(0, 255, 255, 0.75); }
      .kd-slot-btn.active {
        background: var(--accent-1);
        color: var(--btn-text);
        box-shadow: 2px 2px 0px var(--shadow-color);
      }

      /* Hàng lọc phụ & bộ đếm sưu tầm */
      .td-filter-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }
      .shop-subfilters {
        display: flex;
        gap: 5px;
        flex-wrap: wrap;
      }
      .shop-filter-chip {
        font-family: var(--font-hand);
        font-size: 11.5px;
        font-weight: 700;
        padding: 4px 9px;
        border-radius: 12px;
        border: 1.8px solid var(--ink);
        background: var(--surface-soft);
        color: var(--ink);
        cursor: pointer;
      }
      [data-theme="electric-tundra"] .shop-filter-chip { border-color: rgba(0, 255, 255, 0.7); }
      .shop-filter-chip.active {
        background: var(--accent-3);
        color: var(--badge-text);
        box-shadow: 2px 2px 0px var(--shadow-color);
      }
      .td-count-pill {
        font-family: var(--font-hand);
        font-size: 11px;
        font-weight: 800;
        color: var(--ink-muted);
      }

      /* Lưới item đồng nhất */
      #shopGrid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
        width: 100%;
      }
      @media (min-width: 780px) {
        #shopGrid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      }

      #shopModal .shop-item,
      .kd-card {
        padding: 9px 8px !important;
        border: 2.2px solid var(--ink);
        border-radius: 18px !important;
        background: var(--surface-soft);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        text-align: center;
        gap: 5px;
        min-width: 0;
        transition: transform 0.14s ease;
      }
      #shopModal .shop-item:hover,
      .kd-card:hover { transform: translateY(-2px); }
      [data-theme="electric-tundra"] .kd-card { border-color: #00FFFF; }
      .kd-card.active,
      #shopModal .shop-item.equipped {
        background: var(--accent-3);
        color: var(--badge-text);
        box-shadow: 3px 3px 0px var(--shadow-color);
      }
      .kd-card.is-new { border-color: var(--accent-1); }
      .kd-card.is-trying,
      #shopModal .shop-item.is-trying {
        border-color: #EC2B7A !important;
        box-shadow: 3px 3px 0px #EC2B7A !important;
      }

      /* Khung xem trước SVG cho MỌI item */
      .td-thumb-frame {
        width: 100%;
        height: 78px;
        border-radius: 13px;
        border: 1.6px solid rgba(34, 26, 38, 0.22);
        background: var(--surface);
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
      }
      .td-thumb-frame svg {
        width: 68px;
        height: 68px;
        overflow: visible;
      }
      .td-thumb-icon-badge {
        position: absolute;
        top: 4px;
        right: 5px;
        font-size: 13px;
        line-height: 1;
      }

      .kd-style-badge, .item-tag-mini {
        font-family: var(--font-hand);
        font-size: 9.8px;
        font-weight: 700;
        padding: 1px 6px;
        border-radius: 99px;
        border: 1.3px solid var(--ink);
        background: var(--surface);
        color: var(--ink);
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .kd-style-badge.new-tag {
        background: var(--accent-1);
        color: var(--btn-text);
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
      .kd-bg-swatch {
        width: 100%;
        height: 56px;
        border-radius: 12px;
        border: 1.8px solid var(--ink);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
      }

      .td-card-actions {
        display: flex;
        gap: 4px;
        width: 100%;
        margin-top: 2px;
      }
      .td-card-actions .sketch-btn {
        font-size: 11px !important;
        padding: 5px 5px !important;
        line-height: 1.15;
      }
      .td-try-btn {
        flex: 0 0 auto;
        min-width: 34px;
        background: var(--surface) !important;
      }
      .td-main-btn {
        flex: 1 1 auto;
        min-width: 0;
      }

      .shop-section-banner {
        grid-column: 1 / -1;
        padding: 8px 11px;
        border: 2px dashed var(--accent-1);
        border-radius: 14px;
        background: var(--surface-soft);
        font-family: var(--font-hand);
        font-size: 12.5px;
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
        padding: 18px 14px;
        border: 2.2px dashed var(--ink);
        border-radius: 18px;
        background: var(--surface-soft);
        font-family: var(--font-hand);
      }
      [data-theme="electric-tundra"] .shop-locked-box { border-color: #00FFFF; }
      .streak-progress-bar {
        width: 100%;
        height: 10px;
        border-radius: 99px;
        border: 1.8px solid var(--ink);
        background: var(--surface);
        overflow: hidden;
        margin: 6px 0 3px;
      }
      [data-theme="electric-tundra"] .streak-progress-bar { border-color: #00FFFF; }
      .streak-progress-fill {
        height: 100%;
        background: linear-gradient(90deg, var(--accent-1), var(--accent-3));
        transition: width 0.35s ease;
      }

      .lx-boutique-banner {
        grid-column: 1 / -1;
        background: linear-gradient(135deg, #131E3A 0%, #2B1B4D 55%, #4A1942 100%);
        color: #FFF7DF;
        border: 2.2px solid #E5C169;
        border-radius: 16px;
        padding: 9px 11px;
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
        height: 82px;
        border-radius: 13px;
        border: 1.8px solid rgba(34, 26, 38, 0.25);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 3px;
        position: relative;
      }
      .lx-rarity-pill {
        position: absolute;
        top: 5px;
        left: 6px;
        font-size: 9.2px;
        font-family: var(--font-hand);
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 99px;
        background: linear-gradient(135deg, #FCE79D, #FE7BBF);
        color: #1F1624;
        border: 1.3px solid #221A26;
      }

      /* Tối ưu riêng màn hình điện thoại nhỏ */
      @media (max-width: 460px) {
        .kd-preview-stage { padding: 9px; gap: 9px; }
        .kd-preview-box { width: 82px; height: 82px; }
        .td-area-btn { font-size: 12.5px; padding: 8px 4px; }
        .kd-slot-btn { font-size: 10.5px; padding: 6px 2px; }
        .td-thumb-frame { height: 70px; }
        .td-thumb-frame svg { width: 62px; height: 62px; }
        .lx-boutique-banner { flex-wrap: wrap; }
      }

      /* Đồng bộ chế độ Pixel 8-bit */
      html.px-mode .td-area-btn,
      html.px-mode .kd-preview-stage,
      html.px-mode .kd-preview-box,
      html.px-mode .td-preview-badge,
      html.px-mode .td-tryon-bar,
      html.px-mode .td-presets-bar,
      html.px-mode .td-preset-slot,
      html.px-mode .mascot-pill-btn,
      html.px-mode .kd-slot-btn,
      html.px-mode .kd-card,
      html.px-mode .td-thumb-frame,
      html.px-mode .kd-style-badge,
      html.px-mode .kd-bg-swatch,
      html.px-mode .shop-section-banner,
      html.px-mode .shop-locked-box {
        border-radius: 0 !important;
      }
    `;
    document.head.appendChild(tdStyle);
  }

  /* -------------------------------------------------
     INKDAY ART ENGINE v3 — HAND-DRAWN + PRE-RENDER PRESENTATION
     ------------------------------------------------- */
  if (!document.getElementById('inkday-art-engine-v3-styles')) {
    const artStyle = document.createElement('style');
    artStyle.id = 'inkday-art-engine-v3-styles';
    artStyle.textContent = `
      .inkday-pencil-art { overflow: visible !important; }
      .inkday-pencil-marks {
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
        pointer-events: none;
      }
      .inkday-pencil-marks path,
      .inkday-pencil-marks circle,
      .inkday-pencil-marks ellipse {
        vector-effect: non-scaling-stroke;
      }
      .td-thumb-frame canvas.inkday-prerender-canvas,
      .lx-preview-frame canvas.inkday-prerender-canvas {
        display: block;
        flex: 0 0 auto;
        object-fit: contain;
        image-rendering: auto;
        pointer-events: none;
        vertical-align: middle;
        max-width: 100%;
      }
      .td-thumb-frame canvas.inkday-prerender-canvas {
        width: 68px;
        height: 68px;
      }
      .td-thumb-frame .td-thumb-icon-badge { z-index: 2; }
      .lx-preview-frame canvas.inkday-prerender-canvas {
        width: 74px;
        height: 74px;
      }
      @media (max-width: 460px) {
        .td-thumb-frame canvas.inkday-prerender-canvas {
          width: 62px;
          height: 62px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .inkday-prerender-canvas.kd-dance-bunny,
        .inkday-prerender-canvas.kd-dance-seal,
        .inkday-prerender-canvas.kd-chew-body,
        .inkday-prerender-canvas.swan-pirouette,
        .inkday-prerender-canvas.swan-curtsy {
          animation: none !important;
        }
      }
    `;
    document.head.appendChild(artStyle);
  }

  /* -------------------------------------------------
     3. DỮ LIỆU LINH VẬT, 13 SIÊU PHẨM, 20 BỘ MIX & MATCH & 8 NỀN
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


  function wrapHead(m, innerSvg) {
    if (m === 'swan') return `<g transform="translate(6, -2) scale(0.76)">${innerSvg}</g>`;
    if (m === 'seal') return `<g transform="translate(0, 2)">${innerSvg}</g>`;
    return `<g transform="translate(0, -4)">${innerSvg}</g>`;
  }

  function wrapBody(m, innerSvg) {
    if (m === 'swan') return `<g transform="translate(2, 1)">${innerSvg}</g>`;
    if (m === 'seal') return `<g transform="translate(0, 2)">${innerSvg}</g>`;
    return `<g>${innerSvg}</g>`;
  }

  /* --- 20 Bộ Mix & Match (Đầu / Đồ / Hiệu ứng) + 8 Phông nền --- */
  const KHO_DO_SETS = [
    {
      id: 'tarot',
      name: 'Tarot Hắc Nguyệt',
      style: 'Mystic Tarot',
      icon: '🔮',
      price: 0,
      headName: 'Mũ Phù Thủy Chỉ Vàng',
      bodyName: 'Áo Choàng Lá Bài',
      auraName: 'Trăng & Bụi Sao Tím',
      head: (m) => wrapHead(m, `
        <ellipse cx="50" cy="27" rx="25" ry="5.5" fill="#2A1B47" stroke="#221A26" stroke-width="2.2"/>
        <path d="M35 26 C38 8 54 4 64 11 C57 14 57 18 65 26 Z" fill="#3B1D6A" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M37 22 Q50 26 63 22" stroke="#FACC15" stroke-width="2.6" fill="none"/>
        <circle cx="50" cy="15" r="2.2" fill="#FACC15" class="kd-blink"/>`),
      body: (m) => wrapBody(m, `
        <path d="M26 64 Q50 76 74 64 L78 82 Q50 90 22 82 Z" fill="#3B1D6A" stroke="#221A26" stroke-width="2.2" opacity="0.92"/>
        <path d="M46 69 L50 75 L54 69" stroke="#FACC15" stroke-width="2.2" fill="none"/>
        <g class="kd-float" transform="translate(11, 56) rotate(-14)">
          <rect x="0" y="0" width="12" height="17" rx="2" fill="#FFFDF5" stroke="#221A26" stroke-width="1.8"/>
          <path d="M6 4 L8 8.5 L6 13 L4 8.5 Z" fill="#9333EA"/>
        </g>`),
      aura: () => `
        <g class="kd-blink" transform="translate(84, 22)">
          <path d="M4 0 A7 7 0 1 0 4 13 A5 5 0 1 1 4 0 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.6"/>
        </g>
        <path class="kd-blink-delay" d="M13 24 L15 29 L20 31 L15 33 L13 38 L11 33 L6 31 L11 29 Z" fill="#C084FC" stroke="#221A26" stroke-width="1.4"/>
        <circle class="kd-rise" cx="85" cy="68" r="2.8" fill="#FACC15"/>
        <circle class="kd-rise-delay" cx="15" cy="76" r="2.5" fill="#C084FC"/>`
    },

    {
      id: 'jellyfish',
      name: 'Sứa Biển Neon',
      style: 'Bioluminescent',
      icon: '🪼',
      price: 0,
      headName: 'Dù Sứa Phát Sáng',
      bodyName: 'Dải Tua Sứa Lấp Lánh',
      auraName: 'Bong Bóng Cyan',
      head: (m) => wrapHead(m, `
        <g class="kd-float">
          <path d="M27 31 C27 12 73 12 73 31 C65 27 57 32 50 28 C43 32 35 27 27 31 Z"
                fill="rgba(0, 240, 255, 0.72)" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="42" cy="21" rx="4.5" ry="2.2" fill="#FFFFFF" opacity="0.8"/>
          <circle cx="58" cy="22" r="2" fill="#FE7BBF"/>
        </g>`),
      body: (m) => wrapBody(m, `
        <path class="kd-sway" d="M23 58 Q18 69 24 80" stroke="#00E5FF" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path class="kd-sway" d="M77 58 Q83 69 76 80" stroke="#FE7BBF" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M35 72 Q50 79 65 72" stroke="#00E5FF" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="76" r="4" fill="#FF77AD" stroke="#221A26" stroke-width="1.6"/>`),
      aura: () => `
        <circle class="kd-rise" cx="14" cy="48" r="4.5" fill="rgba(0,255,255,0.45)" stroke="#00B2D7" stroke-width="1.6"/>
        <circle class="kd-rise-delay" cx="86" cy="42" r="3.5" fill="rgba(254,123,191,0.55)" stroke="#EC2B7A" stroke-width="1.5"/>
        <circle class="kd-rise" cx="82" cy="72" r="2.6" fill="#00FFFF"/>
        <path class="kd-blink" d="M16 20 L17.5 24 L21.5 25.5 L17.5 27 L16 31 L14.5 27 L10.5 25.5 L14.5 24 Z" fill="#00FFFF"/>`
    },

    {
      id: 'matcha',
      name: 'Matcha Đạo',
      style: 'Uji Alchemist',
      icon: '🍵',
      price: 0,
      headName: 'Mũ Lá Trà & Kem Sữa',
      bodyName: 'Khăn Matcha & Ly Đá',
      auraName: 'Lá Trà & Bọt Sữa Bay',
      head: (m) => wrapHead(m, `
        <path d="M36 28 Q50 15 64 28 Q50 25 36 28 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2"/>
        <path d="M50 20 C44 10 34 12 37 21 C41 23 47 22 50 20 Z" fill="#84CC16" stroke="#221A26" stroke-width="2"/>
        <path d="M50 20 C56 9 67 12 63 21 C59 23 53 22 50 20 Z" fill="#4D7C0F" stroke="#221A26" stroke-width="2"/>`),
      body: (m) => wrapBody(m, `
        <path d="M31 66 Q50 75 69 66 L67 74 Q50 82 33 74 Z" fill="#A3E635" stroke="#221A26" stroke-width="2.1"/>
        <g class="kd-float" transform="translate(74, 52)">
          <path d="M2 5 L15 5 L13 21 L4 21 Z" fill="#A3E635" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <path d="M2 5 L15 5 L14.5 10 L2.5 10 Z" fill="#FFFDF5" stroke="#221A26" stroke-width="1.5"/>
          <line x1="9" y1="0" x2="11" y2="10" stroke="#EC2B7A" stroke-width="2.2" stroke-linecap="round"/>
        </g>`),
      aura: () => `
        <ellipse class="kd-rise" cx="15" cy="40" rx="4.5" ry="2.4" transform="rotate(-30 15 40)" fill="#84CC16" stroke="#221A26" stroke-width="1.4"/>
        <ellipse class="kd-rise-delay" cx="85" cy="30" rx="4" ry="2.2" transform="rotate(25 85 30)" fill="#CEFF32" stroke="#221A26" stroke-width="1.4"/>
        <circle class="kd-blink" cx="17" cy="70" r="3" fill="#FFFDF5" stroke="#84CC16" stroke-width="1.6"/>`
    },

    {
      id: 'y2k-hacker',
      name: 'Y2K Hacker',
      style: 'Cyber Acid',
      icon: '⚡',
      price: 0,
      headName: 'Ăng-ten Trái Tim Bạc',
      bodyName: 'Kính Visor Acid Neon',
      auraName: 'Sao Y2K Blink-Blink',
      head: (m) => wrapHead(m, `
        <path d="M40 27 L34 12" stroke="#94A3B8" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M60 27 L66 12" stroke="#94A3B8" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="34" cy="11" r="4" fill="#CEFF32" stroke="#221A26" stroke-width="1.8" class="kd-blink"/>
        <circle cx="66" cy="11" r="4" fill="#EC2B7A" stroke="#221A26" stroke-width="1.8" class="kd-blink-delay"/>`),
      body: (m) => {
        if (m === 'swan') {
          return `<g transform="translate(8, -11) scale(0.72)">
            <path d="M31 45 L72 45 L69 55 Q51.5 52 34 55 Z" fill="rgba(236,43,122,0.82)" stroke="#221A26" stroke-width="2.4" stroke-linejoin="round"/>
            <line x1="36" y1="49" x2="66" y2="49" stroke="#CEFF32" stroke-width="2.6" stroke-linecap="round"/>
          </g>`;
        }
        return `<g transform="translate(0, ${m === 'seal' ? -4 : 0})">
          <path d="M31 45 L72 45 L69 55 Q51.5 52 34 55 Z" fill="rgba(236,43,122,0.82)" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="36" y1="49" x2="66" y2="49" stroke="#CEFF32" stroke-width="2.4" stroke-linecap="round"/>
        </g>`;
      },
      aura: () => `
        <path class="kd-blink" d="M14 26 C15 31 18 34 23 35 C18 36 15 39 14 44 C13 39 10 36 5 35 C10 34 13 31 14 26 Z" fill="#CEFF32" stroke="#221A26" stroke-width="1.6"/>
        <path class="kd-blink-delay" d="M86 52 C87 56 89 58 93 59 C89 60 87 62 86 66 C85 62 83 60 79 59 C83 58 85 56 86 52 Z" fill="#00FFFF" stroke="#221A26" stroke-width="1.6"/>
        <path class="kd-float" d="M84 18 L80 26 L85 26 L81 34" stroke="#EC2B7A" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    },

    {
      id: 'doodle-artist',
      name: 'Họa Sĩ Bút Sáp',
      style: 'Doodle Pop-Art',
      icon: '🎨',
      price: 25,
      headName: 'Mũ Nồi Vẩy Sơn',
      bodyName: 'Bảng Màu & Cọ Neon',
      auraName: 'Đốm Sơn Nhảy Múa',
      head: (m) => wrapHead(m, `
        <g transform="rotate(-9 50 24)">
          <ellipse cx="50" cy="24" rx="22" ry="9" fill="#FF77AD" stroke="#221A26" stroke-width="2.4"/>
          <line x1="50" y1="15" x2="52" y2="9" stroke="#221A26" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="40" cy="23" r="2.5" fill="#EEF660"/>
          <circle cx="58" cy="22" r="2.8" fill="#00B2D7"/>
          <circle cx="49" cy="26" r="2" fill="#FFFFFF"/>
        </g>`),
      body: (m) => wrapBody(m, `
        <g class="kd-float" transform="translate(69, 58)">
          <ellipse cx="10" cy="11" rx="11" ry="9" fill="#FFFDF5" stroke="#221A26" stroke-width="2"/>
          <circle cx="6" cy="8" r="2.3" fill="#EC2B7A"/>
          <circle cx="13" cy="7" r="2.3" fill="#EEF660"/>
          <circle cx="15" cy="13" r="2.3" fill="#00B2D7"/>
          <circle cx="7" cy="14" r="2.1" fill="#A3E635"/>
        </g>`),
      aura: () => `
        <circle class="kd-blink" cx="14" cy="36" r="4" fill="#EC2B7A" stroke="#221A26" stroke-width="1.5"/>
        <circle class="kd-blink-delay" cx="18" cy="64" r="3.5" fill="#EEF660" stroke="#221A26" stroke-width="1.5"/>
        <circle class="kd-float" cx="86" cy="34" r="4" fill="#00B2D7" stroke="#221A26" stroke-width="1.5"/>`
    },

    {
      id: 'saigon-chill',
      name: 'Sài Gòn Chill',
      style: 'Retro Street',
      icon: '🧋',
      price: 30,
      headName: 'Nón Lá Hoa Pop-Art',
      bodyName: 'Kính Tròn & Cà Phê Đá',
      auraName: 'Viên Đá Lạnh Bay',
      head: (m) => wrapHead(m, `
        <polygon points="50,6 20,30 80,30" fill="#FCE79D" stroke="#221A26" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="33" y1="20" x2="67" y2="20" stroke="#D97706" stroke-width="1.6"/>
        <circle cx="60" cy="24" r="3.4" fill="#EC2B7A" stroke="#221A26" stroke-width="1.4"/>
        <circle cx="60" cy="24" r="1.3" fill="#EEF660"/>`),
      body: (m) => {
        const glasses = m === 'swan'
          ? `<circle cx="38" cy="29" r="5" fill="rgba(255,255,255,0.28)" stroke="#221A26" stroke-width="1.8"/>
             <circle cx="50" cy="29" r="5" fill="rgba(255,255,255,0.28)" stroke="#221A26" stroke-width="1.8"/>
             <line x1="43" y1="29" x2="45" y2="29" stroke="#221A26" stroke-width="1.8"/>`
          : `<g transform="translate(0, ${m === 'seal' ? -4 : 0})">
               <circle cx="${m === 'seal' ? 37 : 44}" cy="51" r="7" fill="rgba(255,255,255,0.28)" stroke="#221A26" stroke-width="2.1"/>
               <circle cx="${m === 'seal' ? 63 : 67}" cy="51" r="7" fill="rgba(255,255,255,0.28)" stroke="#221A26" stroke-width="2.1"/>
               <line x1="${m === 'seal' ? 44 : 51}" y1="51" x2="${m === 'seal' ? 56 : 60}" y2="51" stroke="#221A26" stroke-width="2.1"/>
             </g>`;
        return `${glasses}
          <g class="kd-float" transform="translate(10, 60)">
            <rect x="2" y="4" width="12" height="16" rx="2" fill="#92400E" stroke="#221A26" stroke-width="1.8"/>
            <rect x="2" y="13" width="12" height="7" rx="1" fill="#FDE68A"/>
            <path d="M8 4 L8 -2 L13 -4" stroke="#EC2B7A" stroke-width="2" fill="none" stroke-linecap="round"/>
          </g>`;
      },
      aura: () => `
        <rect class="kd-rise" x="80" y="34" width="7" height="7" rx="1.5" fill="rgba(186,230,253,0.85)" stroke="#0284C7" stroke-width="1.5"/>
        <rect class="kd-rise-delay" x="13" y="34" width="6" height="6" rx="1.5" fill="rgba(186,230,253,0.85)" stroke="#0284C7" stroke-width="1.5"/>
        <path class="kd-blink" d="M85 60 Q88 55 85 50" stroke="#F59E0B" stroke-width="2" fill="none" stroke-linecap="round"/>`
    },

    {
      id: 'aurora-tundra',
      name: 'Cực Quang Bắc Cực',
      style: 'Aurora Tundra',
      icon: '❄️',
      price: 35,
      headName: 'Sừng Pha Lê Băng',
      bodyName: 'Khăn Dải Cực Quang',
      auraName: 'Tuyết Tinh Thể Chớp',
      head: (m) => wrapHead(m, `
        <path d="M36 27 L27 11 M31 19 L23 17 M32 16 L36 10" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M64 27 L73 11 M69 19 L77 17 M68 16 L64 10" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="27" cy="10" r="2.6" fill="#E0F2FE" class="kd-blink"/>
        <circle cx="73" cy="10" r="2.6" fill="#E0F2FE" class="kd-blink-delay"/>`),
      body: (m) => wrapBody(m, `
        <path d="M29 66 Q50 75 71 66 L68 75 Q50 83 32 75 Z" fill="#00FFFF" stroke="#221A26" stroke-width="2.1"/>
        <path class="kd-sway" d="M62 72 L67 88 L59 87 Z" fill="#A855F7" stroke="#221A26" stroke-width="1.8"/>`),
      aura: () => `
        <g class="kd-blink" transform="translate(14, 34)">
          <path d="M0 -6 V6 M-6 0 H6 M-4 -4 L4 4 M-4 4 L4 -4" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g class="kd-blink-delay" transform="translate(86, 46)">
          <path d="M0 -5 V5 M-5 0 H5 M-3.5 -3.5 L3.5 3.5 M-3.5 3.5 L3.5 -3.5" stroke="#00FFFF" stroke-width="2" stroke-linecap="round"/>
        </g>
        <path class="kd-pulse" d="M12 16 Q50 4 88 16" stroke="#34D399" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.7"/>`
    },

    {
      id: 'dreamcore',
      name: 'Rạp Xiếc Siêu Thực',
      style: 'Dreamcore',
      icon: '🎪',
      price: 40,
      headName: 'Mũ Chóp Mắt Cười',
      bodyName: 'Cổ Bèo Sọc Trắng Đen',
      auraName: 'Mắt Sao Xoay Vòng',
      head: (m) => wrapHead(m, `
        <g transform="rotate(14 55 24)">
          <polygon points="52,4 37,27 67,27" fill="#EC2B7A" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M44 16 L60 16 M40 22 L64 22" stroke="#FFFFFF" stroke-width="2.6"/>
          <circle cx="52" cy="4" r="3.8" fill="#EEF660" stroke="#221A26" stroke-width="1.8"/>
        </g>`),
      body: (m) => wrapBody(m, `
        <path d="M27 67 L35 76 L43 68 L50 77 L57 68 L65 76 L73 67" fill="#FFFFFF" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="35" cy="76" r="2.2" fill="#221A26"/>
        <circle cx="50" cy="77" r="2.4" fill="#EC2B7A"/>
        <circle cx="65" cy="76" r="2.2" fill="#221A26"/>`),
      aura: () => `
        <g class="kd-float" transform="translate(13, 30)">
          <ellipse cx="0" cy="0" rx="7" ry="4.5" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="0" cy="0" r="2.4" fill="#EC2B7A"/>
        </g>
        <path class="kd-blink-delay" d="M86 24 L88 29 L93 31 L88 33 L86 38 L84 33 L79 31 L84 29 Z" fill="#EEF660" stroke="#221A26" stroke-width="1.4"/>`
    },

    {
      id: 'cloudcore',
      name: 'Thợ Săn Mây Kẹo',
      style: 'Cloudcore',
      icon: '☁️',
      price: 40,
      headName: 'Vòng Mây Cầu Vồng',
      bodyName: 'Đôi Cánh Mây Bồng Bềnh',
      auraName: 'Mưa Tim Pastel',
      head: (m) => wrapHead(m, `
        <g class="kd-float">
          <path d="M36 22 A14 14 0 0 1 64 22" fill="none" stroke="#FE7BBF" stroke-width="4" stroke-linecap="round"/>
          <path d="M40 22 A10 10 0 0 1 60 22" fill="none" stroke="#FCE79D" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M44 22 A6 6 0 0 1 56 22" fill="none" stroke="#93C5FD" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="35" cy="23" r="5" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="65" cy="23" r="5" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
        </g>`),
      body: (m) => wrapBody(m, `
        <path class="kd-float" d="M22 57 C11 52 9 65 17 69 C13 75 21 79 26 71 Z" fill="#FFF0F6" stroke="#221A26" stroke-width="2"/>
        <path class="kd-float-alt" d="M78 57 C89 52 91 65 83 69 C87 75 79 79 74 71 Z" fill="#FFF0F6" stroke="#221A26" stroke-width="2"/>`),
      aura: () => `
        <path class="kd-rise" d="M14 44 C14 41 10 40 10 43 C10 46 14 49 14 49 C14 49 18 46 18 43 C18 40 14 41 14 44 Z" fill="#FE7BBF" stroke="#221A26" stroke-width="1.2"/>
        <path class="kd-rise-delay" d="M86 38 C86 35 82 34 82 37 C82 40 86 43 86 43 C86 43 90 40 90 37 C90 34 86 35 86 38 Z" fill="#93C5FD" stroke="#221A26" stroke-width="1.2"/>
        <circle class="kd-blink" cx="84" cy="70" r="3" fill="#FCE79D"/>`
    },

    {
      id: 'rockstar-cat',
      name: 'Rockstar Mèo Ngầm',
      style: 'Alt-Goth',
      icon: '🎸',
      price: 45,
      headName: 'Tai Mèo Xỏ Khuyên Bạc',
      bodyName: 'Vòng Đinh Tán & Guitar',
      auraName: 'Nốt Nhạc Neon Quẩy',
      head: (m) => wrapHead(m, `
        <polygon points="31,32 25,13 43,24" fill="#221A26" stroke="#EC2B7A" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="69,32 75,13 57,24" fill="#221A26" stroke="#EC2B7A" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="28" cy="21" r="2.6" fill="none" stroke="#E2E8F0" stroke-width="2"/>
        <circle cx="72" cy="21" r="2.6" fill="none" stroke="#E2E8F0" stroke-width="2"/>`),
      body: (m) => wrapBody(m, `
        <path d="M32 67 Q50 75 68 67" stroke="#221A26" stroke-width="5.2" fill="none" stroke-linecap="round"/>
        <polygon points="39,71 42,67 44,72" fill="#E2E8F0"/>
        <polygon points="48,73 50,68 53,73" fill="#EC2B7A"/>
        <polygon points="57,72 60,67 62,71" fill="#E2E8F0"/>
        <g transform="translate(72, 46) rotate(22)">
          <rect x="6" y="-8" width="4" height="18" fill="#221A26"/>
          <path d="M2 10 L14 10 L17 24 L8 20 L-1 24 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="1.8"/>
        </g>`),
      aura: () => `
        <text class="kd-rise" x="9" y="42" font-family="Mali" font-weight="700" font-size="14" fill="#EC2B7A">♫</text>
        <text class="kd-rise-delay" x="82" y="32" font-family="Mali" font-weight="700" font-size="14" fill="#CEFF32">♪</text>
        <path class="kd-blink" d="M16 68 L13 74 L17 74 L14 80" stroke="#00FFFF" stroke-width="2.2" fill="none"/>`
    },

    {
      id: 'mushroom-witch',
      name: 'Phù Thủy Nấm Rừng',
      style: 'Goblincore',
      icon: '🍄',
      price: 50,
      headName: 'Mũ Nấm Đỏ Chấm Bi',
      bodyName: 'Khăn Rêu & Đèn Đom Đóm',
      auraName: 'Bầy Đom Đóm Blink',
      head: (m) => wrapHead(m, `
        <path d="M21 31 C21 8 79 8 79 31 Q50 25 21 31 Z" fill="#EF4444" stroke="#221A26" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="37" cy="21" r="4.2" fill="#FFFDF5"/>
        <circle cx="54" cy="16" r="5" fill="#FFFDF5"/>
        <circle cx="67" cy="23" r="3.4" fill="#FFFDF5"/>`),
      body: (m) => wrapBody(m, `
        <path d="M30 68 Q40 75 50 70 Q60 76 70 68 L67 76 Q50 84 33 76 Z" fill="#4D7C0F" stroke="#221A26" stroke-width="2"/>
        <g class="kd-sway" transform="translate(12, 58)">
          <rect x="0" y="3" width="10" height="12" rx="4" fill="#FEF08A" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="5" cy="9" r="2.5" fill="#FACC15" class="kd-blink"/>
        </g>`),
      aura: () => `
        <circle class="kd-blink" cx="14" cy="36" r="3.4" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.2"/>
        <circle class="kd-blink-delay" cx="85" cy="40" r="3.8" fill="#CEFF32" stroke="#65A30D" stroke-width="1.2"/>
        <circle class="kd-rise" cx="81" cy="70" r="2.8" fill="#FEF08A"/>
        <circle class="kd-rise-delay" cx="20" cy="20" r="2.5" fill="#CEFF32"/>`
    },

    {
      id: 'space-pop',
      name: 'Phi Hành Gia Kẹo Nổ',
      style: 'Retro Space',
      icon: '🪐',
      price: 60,
      headName: 'Mũ Kính Vũ Trụ',
      bodyName: 'Vòng Sao Thổ Quanh Bụng',
      auraName: 'Hành Tinh & Sao Băng',
      head: (m) => `
        <g transform="translate(0, ${m === 'swan' ? -4 : (m === 'seal' ? 1 : -3)})">
          <circle cx="50" cy="${m === 'seal' ? 49 : 51}" r="33" fill="rgba(186,230,253,0.16)" stroke="#00B2D7" stroke-width="2.4" stroke-dasharray="8 4"/>
          <path d="M29 31 Q37 22 48 24" stroke="#FFFFFF" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.85"/>
        </g>`,
      body: (m) => wrapBody(m, `
        <ellipse cx="50" cy="72" rx="38" ry="8" transform="rotate(-10 50 72)" fill="none" stroke="#FE7BBF" stroke-width="4"/>
        <ellipse cx="50" cy="72" rx="38" ry="8" transform="rotate(-10 50 72)" fill="none" stroke="#221A26" stroke-width="1.4" stroke-dasharray="6 4"/>`),
      aura: () => `
        <g class="kd-float" transform="translate(15, 22)">
          <circle cx="0" cy="0" r="5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.6"/>
          <ellipse cx="0" cy="0" rx="9" ry="2.5" transform="rotate(-20)" fill="none" stroke="#EEF660" stroke-width="1.8"/>
        </g>
        <path class="kd-blink" d="M84 20 L86 24 L90 26 L86 28 L84 32 L82 28 L78 26 L82 24 Z" fill="#EEF660" stroke="#221A26" stroke-width="1.3"/>
        <path class="kd-blink-delay" d="M84 74 L85.5 77.5 L89 79 L85.5 80.5 L84 84 L82.5 80.5 L79 79 L82.5 77.5 Z" fill="#00FFFF"/>`
    },

    {
      id: 'patisserie',
      name: 'Tiệm Bánh Dâu Kem',
      style: 'NEW • Patisserie',
      icon: '🍰',
      price: 55,
      isNew: true,
      headName: 'Mũ Đầu Bếp Bánh Ngọt',
      bodyName: 'Tạp Dề Kem & Macaron',
      auraName: 'Cốm Màu & Tim Dâu',
      head: (m) => wrapHead(m, `
        <path d="M31 27 C24 18 33 10 42 14 C46 7 56 7 60 14 C69 10 76 18 69 27 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="33" y="24" width="34" height="6" rx="2.5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.8"/>
        <circle cx="50" cy="14" r="3" fill="#FF3B6B" stroke="#221A26" stroke-width="1.4"/>`),
      body: (m) => wrapBody(m, `
        <path d="M32 67 Q50 73 68 67 L66 81 Q50 87 34 81 Z" fill="#FFF0F6" stroke="#221A26" stroke-width="2"/>
        <path d="M34 74 Q42 78 50 74 Q58 78 66 74" stroke="#FE7BBF" stroke-width="2.4" fill="none"/>
        <g class="kd-float" transform="translate(73, 58)">
          <ellipse cx="8" cy="6" rx="8" ry="4" fill="#FE7BBF" stroke="#221A26" stroke-width="1.7"/>
          <rect x="1" y="7" width="14" height="3.2" rx="1.5" fill="#FFFDF5" stroke="#221A26" stroke-width="1.2"/>
          <ellipse cx="8" cy="12" rx="8" ry="3.8" fill="#FE7BBF" stroke="#221A26" stroke-width="1.7"/>
        </g>`),
      aura: () => `
        <rect class="kd-rise" x="12" y="42" width="6" height="2.6" rx="1.3" transform="rotate(-25 15 43)" fill="#EC2B7A"/>
        <rect class="kd-rise-delay" x="82" y="34" width="6" height="2.6" rx="1.3" transform="rotate(30 85 35)" fill="#00B2D7"/>
        <circle class="kd-blink" cx="16" cy="24" r="3" fill="#EEF660" stroke="#221A26" stroke-width="1.2"/>
        <circle class="kd-blink-delay" cx="85" cy="70" r="2.8" fill="#FE7BBF" stroke="#221A26" stroke-width="1.2"/>`
    },

    {
      id: 'kitsune',
      name: 'Kitsune Đêm Hội',
      style: 'NEW • Matsuri',
      icon: '🦊',
      price: 70,
      isNew: true,
      headName: 'Mặt Nạ Cáo Đỏ Cài Nghiêng',
      bodyName: 'Nơ Chuông Vàng Lễ Hội',
      auraName: 'Đèn Lồng & Hoa Anh Đào',
      head: (m) => wrapHead(m, `
        <g transform="translate(62, 19) rotate(18)">
          <path d="M-11 -2 L-9 -12 L-2 -5 L2 -5 L9 -12 L11 -2 C12 7 5 11 0 12 C-5 11 -12 7 -11 -2 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <path d="M-7 0 L-2 2 M7 0 L2 2" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>
          <circle cx="0" cy="-1" r="1.8" fill="#E11D48"/>
        </g>`),
      body: (m) => wrapBody(m, `
        <path d="M33 66 Q50 75 67 66" stroke="#E11D48" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="74" r="4.5" fill="#FACC15" stroke="#221A26" stroke-width="1.8"/>
        <line x1="47.5" y1="74" x2="52.5" y2="74" stroke="#221A26" stroke-width="1.4"/>
        <g class="kd-sway" transform="translate(11, 52)">
          <ellipse cx="6" cy="9" rx="6" ry="8" fill="#FB7185" stroke="#221A26" stroke-width="1.8"/>
          <line x1="0" y1="9" x2="12" y2="9" stroke="#FACC15" stroke-width="1.6"/>
        </g>`),
      aura: () => `
        <ellipse class="kd-rise" cx="85" cy="40" rx="4.2" ry="2.3" transform="rotate(-35 85 40)" fill="#FFB3D9" stroke="#EC2B7A" stroke-width="1.2"/>
        <ellipse class="kd-rise-delay" cx="15" cy="30" rx="3.8" ry="2" transform="rotate(28 15 30)" fill="#FFC2E2" stroke="#EC2B7A" stroke-width="1.2"/>
        <circle class="kd-blink" cx="83" cy="68" r="3" fill="#FACC15"/>`
    },

    {
      id: 'kpop-idol',
      name: 'Ngôi Sao K-Pop Y2K',
      style: 'NEW • Stage Idol',
      icon: '🎤',
      price: 75,
      isNew: true,
      headName: 'Mic Sân Khấu & Kẹp Sao',
      bodyName: 'Lightstick Trái Tim Neon',
      auraName: 'Đèn Flash Blink Sân Khấu',
      head: (m) => wrapHead(m, `
        <path d="M27 32 C26 14 74 14 73 32" stroke="#221A26" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M27 32 Q32 45 43 44" stroke="#EC2B7A" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <circle cx="43" cy="44" r="2.8" fill="#221A26"/>
        <path d="M62 15 L64 19 L68 20 L65 23 L66 27 L62 25 L58 27 L59 23 L56 20 L60 19 Z" fill="#CEFF32" stroke="#221A26" stroke-width="1.6"/>`),
      body: (m) => wrapBody(m, `
        <g class="kd-float" transform="translate(75, 48) rotate(16)">
          <rect x="5" y="10" width="4" height="15" rx="2" fill="#FFFFFF" stroke="#221A26" stroke-width="1.7"/>
          <circle cx="7" cy="7" r="7" fill="rgba(236,43,122,0.85)" stroke="#221A26" stroke-width="1.8"/>
          <path d="M7 2 L8.2 5.5 L11.5 6.8 L8.2 8 L7 11.5 L5.8 8 L2.5 6.8 L5.8 5.5 Z" fill="#CEFF32" class="kd-blink"/>
        </g>`),
      aura: () => `
        <path class="kd-blink" d="M14 22 L16.5 28 L22.5 30.5 L16.5 33 L14 39 L11.5 33 L5.5 30.5 L11.5 28 Z" fill="#EC2B7A" stroke="#FFFFFF" stroke-width="1.4"/>
        <path class="kd-blink-delay" d="M86 22 L88 26.5 L92.5 28.5 L88 30.5 L86 35 L84 30.5 L79.5 28.5 L84 26.5 Z" fill="#00FFFF" stroke="#221A26" stroke-width="1.3"/>
        <text class="kd-rise" x="11" y="68" font-family="Mali" font-weight="700" font-size="13" fill="#CEFF32">✦</text>`
    },

    {
      id: 'swan-nocturne',
      name: 'Hồ Đêm Ballet',
      style: 'NEW • Ballet',
      icon: '🩰',
      price: 80,
      isNew: true,
      headName: 'Cài Lông Vũ Ánh Trăng',
      bodyName: 'Ruy-băng Ballet & Váy Voan',
      auraName: 'Lông Vũ Bạc Bay Múa',
      head: (m) => wrapHead(m, `
        <path d="M34 26 C26 14 36 8 44 19" fill="#FFFFFF" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
        <path d="M66 26 C74 14 64 8 56 19" fill="#FFFFFF" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
        <path d="M39 24 Q50 18 61 24" stroke="#93C5FD" stroke-width="2.6" fill="none"/>
        <circle cx="50" cy="19" r="3" fill="#E0F2FE" stroke="#221A26" stroke-width="1.5"/>`),
      body: (m) => wrapBody(m, `
        <path d="M21 71 Q36 62 50 70 Q64 62 79 71 Q64 80 50 78 Q36 80 21 71 Z" fill="rgba(224,242,254,0.88)" stroke="#60A5FA" stroke-width="2"/>
        <path class="kd-float" d="M16 66 Q36 52 54 63 T88 52" stroke="#FE7BBF" stroke-width="2.6" fill="none" stroke-linecap="round"/>`),
      aura: () => `
        <path class="kd-float" d="M14 28 C10 24 14 18 20 22 C18 26 16 28 14 28 Z" fill="#FFFFFF" stroke="#93C5FD" stroke-width="1.4"/>
        <path class="kd-float-alt" d="M84 36 C80 32 84 26 90 30 C88 34 86 36 84 36 Z" fill="#E0F2FE" stroke="#60A5FA" stroke-width="1.4"/>
        <path class="kd-blink" d="M84 18 L85.5 22 L89.5 23.5 L85.5 25 L84 29 L82.5 25 L78.5 23.5 L82.5 22 Z" fill="#FEF08A"/>`
    },

    {
      id: 'fairy-crystal',
      name: 'Tiên Cánh Bướm Pha Lê',
      style: 'NEW • Fairycore',
      icon: '🦋',
      price: 85,
      isNew: true,
      headName: 'Vòng Hoa Linh Lan',
      bodyName: 'Cánh Bướm Hologram Vỗ',
      auraName: 'Bụi Tiên Cầu Vồng',
      head: (m) => wrapHead(m, `
        <path d="M31 27 Q50 18 69 27" stroke="#4ADE80" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <circle cx="36" cy="24" r="3.4" fill="#FFFFFF" stroke="#221A26" stroke-width="1.5"/>
        <circle cx="50" cy="21" r="4" fill="#FE7BBF" stroke="#221A26" stroke-width="1.5"/>
        <circle cx="64" cy="24" r="3.4" fill="#93C5FD" stroke="#221A26" stroke-width="1.5"/>`),
      body: (m) => wrapBody(m, `
        <g class="kd-flap">
          <path d="M24 56 C4 38 4 64 18 67 C8 73 16 83 27 72 Z" fill="rgba(192,132,252,0.72)" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <path d="M76 56 C96 38 96 64 82 67 C92 73 84 83 73 72 Z" fill="rgba(56,189,248,0.72)" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="14" cy="56" r="2.4" fill="#FEF08A"/>
          <circle cx="86" cy="56" r="2.4" fill="#FE7BBF"/>
        </g>`),
      aura: () => `
        <circle class="kd-blink" cx="14" cy="26" r="2.8" fill="#C084FC"/>
        <circle class="kd-blink-delay" cx="86" cy="28" r="3" fill="#00FFFF"/>
        <circle class="kd-rise" cx="20" cy="80" r="2.5" fill="#FE7BBF"/>
        <circle class="kd-rise-delay" cx="80" cy="80" r="2.5" fill="#FEF08A"/>`
    },

    {
      id: 'royal-tea',
      name: 'Trà Chiều Hoàng Gia',
      style: 'NEW • Victorian',
      icon: '🫖',
      price: 90,
      isNew: true,
      headName: 'Mũ Tea-Party Ngọc Trai',
      bodyName: 'Tách Trà Hoa Hồng Nóng',
      auraName: 'Cánh Hồng & Khói Trà',
      head: (m) => wrapHead(m, `
        <ellipse cx="50" cy="26" rx="22" ry="6" fill="#FFFDF5" stroke="#221A26" stroke-width="2.1"/>
        <path d="M36 25 C36 14 64 14 64 25" fill="#FDE68A" stroke="#221A26" stroke-width="2.1"/>
        <path d="M36 22 Q50 26 64 22" stroke="#EC2B7A" stroke-width="3" fill="none"/>
        <circle cx="60" cy="21" r="3.8" fill="#FE7BBF" stroke="#221A26" stroke-width="1.5"/>`),
      body: (m) => wrapBody(m, `
        <g class="kd-float" transform="translate(72, 56)">
          <path d="M2 5 H17 L15 16 Q9.5 19 4 16 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M17 7 C22 7 22 14 16 14" stroke="#221A26" stroke-width="1.8" fill="none"/>
          <circle cx="9.5" cy="11" r="2.2" fill="#EC2B7A"/>
          <path class="kd-rise" d="M8 2 Q10 -3 8 -6" stroke="#FE7BBF" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        </g>`),
      aura: () => `
        <ellipse class="kd-rise" cx="14" cy="44" rx="4.2" ry="2.4" transform="rotate(-20 14 44)" fill="#EC2B7A" stroke="#221A26" stroke-width="1.2"/>
        <ellipse class="kd-rise-delay" cx="86" cy="30" rx="3.8" ry="2.2" transform="rotate(30 86 30)" fill="#FE7BBF" stroke="#221A26" stroke-width="1.2"/>
        <circle class="kd-blink" cx="16" cy="24" r="2.5" fill="#FACC15"/>`
    },

    {
      id: 'ice-diva',
      name: 'Băng Đăng Hoàng Hậu',
      style: 'NEW • Ice Skating',
      icon: '⛸️',
      price: 95,
      isNew: true,
      headName: 'Vương Miện Băng Vương Giả',
      bodyName: 'Dải Lụa Sân Băng Kim Cương',
      auraName: 'Vòng Bông Tuyết Blink',
      head: (m) => wrapHead(m, `
        <path d="M33 26 L38 11 L45 19 L50 6 L55 19 L62 11 L67 26 Z" fill="#E0F2FE" stroke="#0284C7" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="50,12 53,17 50,22 47,17" fill="#00FFFF" stroke="#221A26" stroke-width="1.2" class="kd-blink"/>`),
      body: (m) => wrapBody(m, `
        <path class="kd-float" d="M12 68 Q34 50 54 64 T90 42" stroke="#38BDF8" stroke-width="4.2" fill="none" stroke-linecap="round" opacity="0.88"/>
        <path class="kd-float-alt" d="M14 72 Q36 55 56 68 T90 48" stroke="#FFFFFF" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-dasharray="5 3"/>`),
      aura: () => `
        <g class="kd-blink" transform="translate(15, 32)">
          <path d="M0 -7 V7 M-7 0 H7 M-5 -5 L5 5 M-5 5 L5 -5" stroke="#00FFFF" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <g class="kd-blink-delay" transform="translate(86, 26)">
          <path d="M0 -6 V6 M-6 0 H6 M-4 -4 L4 4 M-4 4 L4 -4" stroke="#BAE6FD" stroke-width="2" stroke-linecap="round"/>
        </g>
        <polygon class="kd-rise" points="82,66 85,71 82,76 79,71" fill="#00FFFF" stroke="#0284C7" stroke-width="1.2"/>`
    },

    {
      id: 'baroque-opera',
      name: 'Kịch Viện Baroque',
      style: 'NEW • Classical',
      icon: '🎭',
      price: 110,
      isNew: true,
      headName: 'Mặt Nạ Dạ Hội Vàng Kim',
      bodyName: 'Đàn Hạc Vàng Cổ Điển',
      auraName: 'Khóa Sol & Ánh Nến Vàng',
      head: (m) => wrapHead(m, `
        <path d="M30 22 C35 12 45 16 50 20 C55 16 65 12 70 22 C66 30 56 29 50 25 C44 29 34 30 30 22 Z" fill="#FACC15" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="40" cy="22" r="2.6" fill="#221A26"/>
        <circle cx="60" cy="22" r="2.6" fill="#221A26"/>
        <path d="M66 15 C73 6 79 12 71 21" fill="#EC2B7A" stroke="#221A26" stroke-width="1.7"/>`),
      body: (m) => wrapBody(m, `
        <g class="kd-float" transform="translate(70, 50)">
          <path d="M4 2 C15 0 18 12 13 24 L4 24 Z" fill="none" stroke="#FACC15" stroke-width="3" stroke-linejoin="round"/>
          <path d="M4 2 C15 0 18 12 13 24 L4 24 Z" fill="none" stroke="#221A26" stroke-width="1.2" stroke-linejoin="round"/>
          <line x1="7" y1="4" x2="7" y2="23" stroke="#FEF08A" stroke-width="1.2"/>
          <line x1="10" y1="5" x2="10" y2="23" stroke="#FEF08A" stroke-width="1.2"/>
          <line x1="13" y1="9" x2="13" y2="23" stroke="#FEF08A" stroke-width="1.2"/>
        </g>`),
      aura: () => `
        <text class="kd-rise" x="10" y="42" font-family="Mali" font-weight="700" font-size="16" fill="#FACC15" stroke="#221A26" stroke-width="0.5">𝄞</text>
        <text class="kd-rise-delay" x="82" y="30" font-family="Mali" font-weight="700" font-size="14" fill="#EC2B7A">♫</text>
        <path class="kd-blink" d="M16 68 L18 72 L22 74 L18 76 L16 80 L14 76 L10 74 L14 72 Z" fill="#FACC15"/>`
    }
  ];

  const KHO_DO_BACKGROUNDS = [
    { id: 'bg-default', name: 'Giấy Chấm Bi Gốc', icon: '📄', price: 0, cssClass: '', previewBg: 'var(--surface-soft)' },
    { id: 'bg-matcha-rain', name: 'Quán Matcha Ngày Mưa', icon: '🍵', price: 50, cssClass: 'kd-bg-matcha-rain', previewBg: 'linear-gradient(160deg,#DCFCE7,#BEF264,#86EFAC)' },
    { id: 'bg-pastel-cloud', name: 'Mây Kẹo Bông Hoàng Hôn', icon: '☁️', price: 55, cssClass: 'kd-bg-pastel-cloud', previewBg: 'linear-gradient(155deg,#FBCFE8,#DDD6FE,#BAE6FD)' },
    { id: 'bg-swan-lake', name: 'Hồ Thiên Nga Ánh Trăng', icon: '🌙', price: 60, cssClass: 'kd-bg-swan-lake', previewBg: 'radial-gradient(circle at 75% 22%,#FEF08A,#312E81,#0F172A)' },
    { id: 'bg-mushroom-forest', name: 'Rừng Nấm Đom Đóm', icon: '🍄', price: 65, cssClass: 'kd-bg-mushroom-forest', previewBg: 'radial-gradient(circle at 30% 25%,#365314,#14532D,#052E16)' },
    { id: 'bg-y2k-cyber', name: 'Vũ Trụ Y2K Neon', icon: '⚡', price: 70, cssClass: 'kd-bg-y2k-cyber', previewBg: 'radial-gradient(circle at 20% 15%,#EC2B7A,#1E1B4B,#00B2D7)' },
    { id: 'bg-aurora-ice', name: 'Sân Băng Cực Quang', icon: '⛸️', price: 80, cssClass: 'kd-bg-aurora-ice', previewBg: 'linear-gradient(150deg,#0F172A,#0284C7,#34D399,#C084FC)' },
    { id: 'bg-royal-opera', name: 'Nhà Hát Nhung Đỏ VIP', icon: '🎭', price: 100, cssClass: 'kd-bg-royal-opera', previewBg: 'radial-gradient(circle at 50% 20%,#FDE047,#9F1239,#4C0519)' }
  ];

  const ALL_BG_CLASSES = KHO_DO_BACKGROUNDS.map(b => b.cssClass).filter(Boolean);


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

  // Nét ký tên của Inkday: đường viền hơi lệch tự nhiên + vài nét bút chì riêng
  // cho từng linh vật. Không thay đổi ID dữ liệu / luồng mặc trang phục hiện hữu.
  let inkdaySvgSequence = 0;
  function finishInkdayMascotSvg(svgMarkup, mascotKind) {
    if (typeof svgMarkup !== 'string' || !svgMarkup) return svgMarkup;
    const filterId = 'inkday-pencil-filter-' + (++inkdaySvgSequence);
    const filterAndStyle = `
      <defs>
        <filter id="${filterId}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.045" numOctaves="2" seed="17" result="paperGrain" />
          <feDisplacementMap in="SourceGraphic" in2="paperGrain" scale="0.42" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <style>
        .inkday-silhouette { filter: url(#${filterId}); stroke-linecap: round; stroke-linejoin: round; }
        .inkday-wing-line { stroke-linecap: round; stroke-linejoin: round; }
        .inkday-pencil-art path, .inkday-pencil-art ellipse, .inkday-pencil-art circle,
        .inkday-pencil-art rect, .inkday-pencil-art polygon, .inkday-pencil-art line,
        .inkday-pencil-art polyline { stroke-linecap: round; stroke-linejoin: round; }
        .inkday-pencil-art [stroke="#221A26"] { filter: url(#${filterId}); }
        .inkday-pencil-marks { stroke-linecap: round; stroke-linejoin: round; }
      </style>`;

    let signature = '';
    if (mascotKind === 'bunny') {
      signature = `
        <g class="inkday-pencil-marks inkday-pencil-bunny" stroke="#755E67" stroke-width="1.05" opacity="0.43">
          <path d="M35.5 31.5 C32.5 25.5 33.5 20.5 38.5 18.2" />
          <path d="M64.5 30.5 C68 24.7 67.5 20.8 63.8 18.8" />
          <path d="M26.8 70.2 Q28.8 76.2 34.2 78.4" />
          <path d="M66.1 79.1 Q72.1 77.4 74.5 71.9" />
          <path d="M29.5 62.2 l-2.3 1.7 M31.2 65.8 l-2.2 1.5" />
          <path d="M70.5 65.6 l2.1 1.6 M68.8 62.1 l2.2 1.5" />
          <path d="M48.8 85.5 Q51 87.1 53.3 85.3" stroke-width="0.85" />
        </g>
        <g class="inkday-pencil-marks" stroke="#FE7BBF" stroke-width="1.15" opacity="0.58">
          <path d="M18 40 Q20 37.5 22 40" />
          <path d="M78 39 Q80 36.8 82 39" />
        </g>`;
    } else if (mascotKind === 'seal') {
      signature = `
        <g class="inkday-pencil-marks inkday-pencil-seal" stroke="#71899A" stroke-width="1.05" opacity="0.48">
          <path d="M27 44 Q24.5 46 25.5 49" />
          <path d="M73 44 Q75.5 46 74.5 49" />
          <path d="M29 57 Q34 56 37.5 58" />
          <path d="M28.5 61 Q33.5 60 36.5 61.8" />
          <path d="M70.5 58 Q75 56 78 57" />
          <path d="M71.5 61.8 Q76 60 79 61" />
          <path d="M37 77 Q49 81 62 77" />
          <path d="M22.5 68 Q20 71 23.5 73" />
          <path d="M77.5 70 Q80 73 76.5 75" />
        </g>
        <g class="inkday-pencil-marks" stroke="#FFFFFF" stroke-width="1.35" opacity="0.72">
          <path d="M38 33 Q43 29.5 47 31" />
          <path d="M55 31 Q60 29.5 64 33" />
        </g>`;
    } else {
      signature = `
        <g class="inkday-pencil-marks inkday-pencil-swan" stroke="#8CA8BC" stroke-width="1.05" opacity="0.48">
          <path d="M43 58 Q48 61.5 52 67" />
          <path d="M50 56.5 Q57 60 61 66" />
          <path d="M58 56.5 Q65 59.5 69 64" />
          <path d="M38.5 23.5 Q34.5 30 37.5 37" />
          <path d="M28 87.5 Q39 90 48 88.5" />
        </g>
        <g class="inkday-pencil-marks" stroke="#FFFFFF" stroke-width="1.2" opacity="0.78">
          <path d="M17 80 Q27 77.5 36 80" />
          <path d="M65 84 Q76 81.5 84 84" />
        </g>`;
    }

    // Đặt nét trang trí trước lớp mặt để không che biểu cảm hoặc phụ kiện.
    svgMarkup = svgMarkup.replace(/(<svg\b[^>]*>)/, '$1' + filterAndStyle);
    if (svgMarkup.indexOf('<g class="mascot-face-layer">') >= 0) {
      svgMarkup = svgMarkup.replace('<g class="mascot-face-layer">', signature + '<g class="mascot-face-layer">');
    } else {
      svgMarkup = svgMarkup.replace('</svg>', signature + '</svg>');
    }
    svgMarkup = svgMarkup.replace(/(<svg\b[^>]*\bclass=")([^"]*)(")/, '$1$2 inkday-pencil-art$3');
    return svgMarkup;
  }

  function renderBunnySvg(expr, overrideAcc) {
    const acc = typeof overrideAcc === 'string' ? overrideAcc : state.equippedAccessory;
    const svg = `
      <svg class="bunny-svg" id="bunnySvgEl" viewBox="0 0 100 100" fill="none">
        <path d="M32 36 C28 16 40 12 45 28 C48 27 53 27 57 28 C61 12 74 15 69 36 C82 44 85 66 76 78 C68 88 34 88 25 78 C15 66 19 45 32 36 Z"
              fill="none" stroke="var(--bunny-aura)" stroke-width="9" stroke-linejoin="round" opacity="0.6"/>
        <path d="M32 36 C28 16 40 12 45 28 C48 27 53 27 57 28 C61 12 74 15 69 36 C82 44 85 66 76 78 C68 88 34 88 25 78 C15 66 19 45 32 36 Z"
              fill="#FFFFFF" class="inkday-silhouette" stroke="var(--bunny-outline)" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M27 65 Q33 63 34 69" stroke="#221A26" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M74 65 Q68 63 67 69" stroke="#221A26" stroke-width="2.6" stroke-linecap="round"/>
        <g class="mascot-face-layer">${getBunnyFaceSvg(expr)}</g>
        ${getBunnyBaseAccSvg(acc)}
        ${getBunnyLolitaSvg(acc)}
      </svg>`;
    return finishInkdayMascotSvg(svg, 'bunny');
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

  function renderSealSvg(expr, overrideOutfit) {
    const outfit = typeof overrideOutfit === 'string' ? overrideOutfit : state.sealEquipped;
    const svg = `
      <svg class="bunny-svg" id="bunnySvgEl" viewBox="0 0 100 100" fill="none">
        <path d="M50 26 C70 26 78 44 78 60 C87 58 92 66 86 73 C81 79 75 84 50 84 C26 84 18 72 21 56 C24 38 32 26 50 26 Z"
              fill="none" stroke="var(--bunny-aura)" stroke-width="8" stroke-linejoin="round" opacity="0.58"/>
        <path d="M75 68 C87 60 93 67 87 74 C92 79 84 85 73 79 Z"
              fill="#E8F6FF" stroke="var(--bunny-outline)" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M50 26 C69 26 78 43 78 61 C78 78 67 85 49 85 C30 85 19 76 20 59 C21 41 31 26 50 26 Z"
              fill="#F2F9FF" class="inkday-silhouette" stroke="var(--bunny-outline)" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M23 64 C14 68 16 76 28 74" fill="#E8F6FF" stroke="var(--bunny-outline)" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M64 68 C71 72 70 78 60 76" fill="#E8F6FF" stroke="var(--bunny-outline)" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M25 51 L31 52 M25 56 L31 55" stroke="#221A26" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M75 51 L69 52 M75 56 L69 55" stroke="#221A26" stroke-width="1.8" stroke-linecap="round"/>
        <g class="mascot-face-layer">${getSealFaceSvg(expr)}</g>
        ${getSealOutfitSvg(outfit)}
      </svg>`;
    return finishInkdayMascotSvg(svg, 'seal');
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

  function renderSwanSvg(expr, overrideOutfit) {
    const outfit = typeof overrideOutfit === 'string' ? overrideOutfit : state.swanEquipped;
    const isBlackSwan = outfit === 'swan-odile';
    const bodyFill = isBlackSwan ? '#332C3B' : '#FFFFFF';
    const wingFill = isBlackSwan ? '#221A26' : '#FFFDF8';

    const svg = `
      <svg class="bunny-svg swan-svg" id="swanSvgEl" viewBox="0 0 100 100" fill="none">
        <path d="M44 18 C54 18 59 26 57 35 C55 41 51 44 52 51 C63 50 74 52 84 48 C83 62 79 81 52 85 C27 87 19 74 23 60 C26 51 32 48 34 42 C29 35 31 18 44 18 Z"
              fill="none" stroke="var(--bunny-aura)" stroke-width="8" stroke-linejoin="round" opacity="0.58"/>
        <path d="M44 18 C54 18 59 26 57 35 C55 41 51 44 52 51 C63 50 74 52 84 48 C83 62 79 81 52 85 C27 87 19 74 23 60 C26 51 32 48 34 42 C29 35 31 18 44 18 Z"
              fill="${bodyFill}" class="inkday-silhouette" stroke="var(--bunny-outline)" stroke-width="3" stroke-linejoin="round"/>
        <path d="M42 58 C53 51 70 55 75 65 C65 73 48 73 41 65 C45 63 45 60 42 58 Z"
              fill="${wingFill}" class="inkday-wing-line" stroke="var(--bunny-outline)" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M26 89 Q44 93 62 89 Q72 87 80 89" stroke="var(--accent-4, #93C5FD)" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/>
        <g class="mascot-face-layer">${getSwanFaceSvg(expr)}</g>
        ${getSwanOutfitSvg(outfit)}
      </svg>`;
    return finishInkdayMascotSvg(svg, 'swan');
  }


  function buildIdleActionSvg(mascotKey, action) {
    if (!action || mascotKey === 'swan') return '';
    if (action === 'eat') {
      if (mascotKey === 'bunny') {
        return `
          <g class="kd-action-layer">
            <g class="kd-food-bite" transform="translate(55, 58) rotate(-22)">
              <path d="M0 0 C5 -4 19 2 22 7 C17 11 4 12 0 5 Z" fill="#FF7A00" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
              <path d="M7 1 L6 6 M13 3 L12 8" stroke="#C2410C" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M21 5 L28 1 M21 6 L29 7 M20 8 L26 12" stroke="#22C55E" stroke-width="2.4" stroke-linecap="round"/>
            </g>
            <circle class="kd-crumb" cx="56" cy="54" r="2.2" fill="#FF7A00"/>
            <circle class="kd-crumb" cx="61" cy="59" r="1.8" fill="#FACC15" style="animation-delay:0.2s"/>
          </g>`;
      }
      return `
        <g class="kd-action-layer">
          <g class="kd-food-bite" transform="translate(52, 55) rotate(-10)">
            <ellipse cx="12" cy="4" rx="12" ry="6.2" fill="#FB7185" stroke="#221A26" stroke-width="2"/>
            <polygon points="23,4 31,-2 31,10" fill="#FB7185" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
            <path d="M8 0 Q10 4 8 8 M14 0 Q16 4 14 8" stroke="#FFF1F2" stroke-width="1.6" fill="none"/>
            <circle cx="5" cy="2.5" r="1.4" fill="#221A26"/>
          </g>
          <circle class="kd-crumb" cx="50" cy="49" r="2.4" fill="#38BDF8"/>
          <circle class="kd-crumb" cx="56" cy="52" r="1.8" fill="#00FFFF" style="animation-delay:0.22s"/>
        </g>`;
    }
    if (action === 'dance') {
      return `
        <g class="kd-action-layer">
          <text class="kd-note-fly" x="8" y="28" font-family="Mali" font-weight="700" font-size="14" fill="#EC2B7A">♪</text>
          <text class="kd-note-fly" x="82" y="25" font-family="Mali" font-weight="700" font-size="15" fill="#00B2D7" style="animation-delay:0.35s">♫</text>
          <path class="kd-blink" d="M50 4 L51.8 8 L56 9.5 L51.8 11 L50 15 L48.2 11 L44 9.5 L48.2 8 Z" fill="#CEFF32" stroke="#221A26" stroke-width="1.3"/>
        </g>`;
    }
    return '';
  }



  /* -------------------------------------------------
     4. KHỞI TẠO & LÀM SẠCH DỮ LIỆU (BẢO TOÀN 100% LOCALSTORAGE CŨ)
     ------------------------------------------------- */
  const FREE_KHO_DO_SETS = KHO_DO_SETS.filter(s => s.price === 0).map(s => s.id);
  const VALID_SET_IDS = new Set(KHO_DO_SETS.map(s => s.id));
  const VALID_BG_IDS = new Set(KHO_DO_BACKGROUNDS.map(b => b.id));

  function ensureUnifiedState() {
    if (!Array.isArray(state.tasks)) state.tasks = [];
    if (!state.energyByDate || typeof state.energyByDate !== 'object') state.energyByDate = {};
    if (!Array.isArray(state.planLogDates)) state.planLogDates = [];

    const cleanCoins = Number(state.coins);
    state.coins = isNaN(cleanCoins) || cleanCoins < 0 ? 0 : Math.round(cleanCoins);

    state.maxStreak = Math.max(0, Math.floor(Number(state.maxStreak) || 0));
    state.testStreakBonus = Math.max(0, Math.floor(Number(state.testStreakBonus) || 0));
    if (!['bunny', 'seal', 'swan'].includes(state.activeMascot)) state.activeMascot = 'bunny';

    state.ownedAccessories = uniqueList(state.ownedAccessories, ['none']);
    if (!state.equippedAccessory || typeof state.equippedAccessory !== 'string') state.equippedAccessory = 'none';

    state.sealOwned = uniqueList(state.sealOwned, ['seal-none']);
    if (!state.sealEquipped || !state.sealOwned.includes(state.sealEquipped)) state.sealEquipped = 'seal-none';

    state.swanOwned = uniqueList(state.swanOwned, ['swan-none']);
    if (!state.swanEquipped || !state.swanOwned.includes(state.swanEquipped)) state.swanEquipped = 'swan-none';

    if (!state.khoDo || typeof state.khoDo !== 'object') {
      state.khoDo = {
        ownedSets: FREE_KHO_DO_SETS.slice(),
        ownedBgs: ['bg-default'],
        bunny: { head: 'matcha', body: 'matcha', aura: 'matcha', bg: 'bg-default' },
        seal: { head: 'jellyfish', body: 'jellyfish', aura: 'jellyfish', bg: 'bg-default' },
        swan: { head: '', body: '', aura: '', bg: 'bg-default' },
        idleEnabled: true,
        presets: [null, null, null]
      };
    }

    state.khoDo.ownedSets = uniqueList(state.khoDo.ownedSets, FREE_KHO_DO_SETS);
    state.khoDo.ownedBgs = uniqueList(state.khoDo.ownedBgs, ['bg-default']);
    ['bunny', 'seal', 'swan'].forEach(mk => {
      if (!state.khoDo[mk] || typeof state.khoDo[mk] !== 'object') {
        state.khoDo[mk] = { head: '', body: '', aura: '', bg: 'bg-default' };
      }
      const slot = state.khoDo[mk];
      if (slot.head && !VALID_SET_IDS.has(slot.head)) slot.head = '';
      if (slot.body && !VALID_SET_IDS.has(slot.body)) slot.body = '';
      if (slot.aura && !VALID_SET_IDS.has(slot.aura)) slot.aura = '';
      if (!slot.bg || !VALID_BG_IDS.has(slot.bg)) slot.bg = 'bg-default';
    });

    if (typeof state.khoDo.idleEnabled !== 'boolean') state.khoDo.idleEnabled = true;
    if (!Array.isArray(state.khoDo.presets)) state.khoDo.presets = [null, null, null];
    while (state.khoDo.presets.length < 3) state.khoDo.presets.push(null);
    if (state.khoDo.presets.length > 3) state.khoDo.presets = state.khoDo.presets.slice(0, 3);

    if (state.khoDo.walletSync) delete state.khoDo.walletSync;
  }

  function paintAllCoinDisplays() {
    const val = Math.max(0, Math.round(Number(state.coins) || 0));
    state.coins = val;
    ['coinCount', 'shopCoins', 'kdCoinDisplay', 'pzCoinTop'].forEach(id => {
      const el = document.getElementById(id);
      if (el && el.textContent !== String(val)) el.textContent = String(val);
    });
  }

  window.InkDayWallet = {
    getCoins: () => Math.max(0, Math.round(Number(state.coins) || 0)),
    addCoins: (amount) => {
      state.coins = Math.max(0, Math.round((Number(state.coins) || 0) + Number(amount || 0)));
      safeSaveState();
      paintAllCoinDisplays();
      return state.coins;
    },
    spendCoins: (amount) => {
      const cur = Math.max(0, Math.round(Number(state.coins) || 0));
      const cost = Math.max(0, Math.round(Number(amount) || 0));
      if (cur < cost) return false;
      state.coins = cur - cost;
      safeSaveState();
      paintAllCoinDisplays();
      return true;
    }
  };

  /* -------------------------------------------------
     5. CHUỖI NGÀY TỰ LÊN LỊCH (STREAK) & MỐC MỞ KHÓA
     ------------------------------------------------- */
  function computeRealStreak() {
    ensureUnifiedState();
    const dateSet = new Set(state.planLogDates);
    if (dateSet.size === 0) return 0;

    const now = new Date();
    const todayStr = safeFormatDateKey(now);
    const yest = new Date(now);
    yest.setDate(yest.getDate() - 1);
    const yestStr = safeFormatDateKey(yest);

    const cursor = dateSet.has(todayStr) ? new Date(now) : (dateSet.has(yestStr) ? yest : null);
    if (!cursor) return 0;

    let count = 0;
    let guard = 0;
    while (dateSet.has(safeFormatDateKey(cursor)) && guard < 4000) {
      count++;
      guard++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  // Chuỗi mở app hằng ngày của inkday-upgrade.js (chỉ tính khi còn liền mạch)
  function getAddonStreak() {
    try {
      const raw = localStorage.getItem('inkday_upgrade_v2_data');
      const s = raw ? JSON.parse(raw).streak : null;
      if (!s) return 0;
      const day = new Date();
      const todayStr = safeFormatDateKey(day);
      day.setDate(day.getDate() - 1);
      if (s.lastDate !== todayStr && s.lastDate !== safeFormatDateKey(day)) return 0;
      return Math.max(0, Math.floor(Number(s.count) || 0));
    } catch (e) {
      return 0;
    }
  }

  // Streak DUY NHẤT cho toàn app: lấy giá trị cao nhất
  function getCurrentStreak() {
    return Math.max(computeRealStreak(), getAddonStreak()) + (state.testStreakBonus || 0);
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
    ensureUnifiedState();
    const prevBest = getBestStreak();
    const todayStr = safeFormatDateKey(new Date());

    if (!state.planLogDates.includes(todayStr)) {
      state.planLogDates.push(todayStr);
    }

    const newBest = getBestStreak();
    safeSaveState();
    checkUnlockCelebration(prevBest, newBest);
  }

  function checkUnlockCelebration(prevBest, newBest) {
    if (prevBest < 30 && newBest >= 30) {
      safePlaySound('boss');
      safeBurst(window.innerWidth / 2, window.innerHeight / 3, true);
      safeToast('🦢 CHUỖI 30 NGÀY! Mở khóa Bé Thiên Nga & Tủ Đồ VIP Pro!');
      safeSpeech('Đẳng cấp 1 tháng hăng say!! Bé Thiên Nga VIP Pro đã hạ cánh trong Tủ Đồ → Mascot rồi nha 🦢✨');
    } else if (prevBest < 15 && newBest >= 15) {
      safePlaySound('boss');
      safeBurst(window.innerWidth / 2, window.innerHeight / 3, true);
      safeToast('🎀 CHUỖI 15 NGÀY! Mở khóa BST Lolita Siêu Cấp cho Bé Thỏ!');
      safeSpeech('15 ngày liên tục luôn!! Mở ngay Tủ Đồ → Mascot thử 6 bộ Lolita siêu cấp nha 🎀✨');
    } else if (prevBest < 7 && newBest >= 7) {
      safePlaySound('boss');
      safeBurst(window.innerWidth / 2, window.innerHeight / 3, true);
      safeToast('🎉 CHUỖI 7 NGÀY! Đã mở khóa Bé Hải Cẩu Múp & 12 bộ đồ!');
      safeSpeech('Ụt ịt! Bạn giữ chuỗi 7 ngày đỉnh quá, Bé Hải Cẩu đã nhập hội trong Tủ Đồ rồi! 🦭✨');
    }
  }

  /* -------------------------------------------------
     6. ĐỔI BIỂU CẢM 5S & HOẠT ẢNH 10S CHO CẢ 3 LINH VẬT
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
    const selDate = getSelectedDateSafe();
    const tasks = Array.isArray(state.tasks) ? state.tasks : [];
    const tasksToday = tasks.filter(t => t && t.date === selDate);
    const pendingToday = tasksToday.filter(t => !t.done);
    const hasSulkTask = tasks.some(t => t && !t.done && (t.postponed || 0) >= 3);
    const energy = getEnergySafe(selDate);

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

  function getFaceSvgFor(mType, expr) {
    if (mType === 'swan') return getSwanFaceSvg(expr);
    if (mType === 'seal') return getSealFaceSvg(expr);
    return getBunnyFaceSvg(expr);
  }

  function swapFaceExpressionOnly(expr) {
    const host = document.getElementById('bunnySvgHost');
    if (host) {
      const faceLayer = host.querySelector('.mascot-face-layer');
      if (faceLayer) {
        faceLayer.innerHTML = getFaceSvgFor(getActiveMascotType(), expr);
        faceLayer.classList.remove('mascot-face-pop');
        void faceLayer.offsetWidth;
        faceLayer.classList.add('mascot-face-pop');
      }
    }
    // Cập nhật luôn khuôn mặt trong khung xem trước nếu Tủ Đồ đang mở (không làm nhảy cuộn!)
    const previewBox = document.getElementById('tdPreviewBox');
    const shopModal = document.getElementById('shopModal');
    if (previewBox && shopModal && shopModal.classList.contains('open')) {
      const pFace = previewBox.querySelector('.mascot-face-layer');
      if (pFace) {
        pFace.innerHTML = getFaceSvgFor(selectedMascotTab, expr);
      }
    }
  }

  function resetExpressionCycle() {
    clearInterval(exprTimerId);
    exprTimerId = setInterval(() => {
      if (document.hidden) return;
      currentExpr = pickNextExpression(currentExpr);
      swapFaceExpressionOnly(currentExpr);
    }, 5000);
  }

  function getSetById(id) {
    return KHO_DO_SETS.find(s => s.id === id) || null;
  }

  function getBgById(id) {
    return KHO_DO_BACKGROUNDS.find(b => b.id === id) || KHO_DO_BACKGROUNDS[0];
  }

  function applyStageBackground(targetEl, mascotKey, overrideBgId) {
    if (!targetEl) return;
    ensureUnifiedState();
    ALL_BG_CLASSES.forEach(cls => targetEl.classList.remove(cls));
    const bgId = overrideBgId || (state.khoDo[mascotKey] && state.khoDo[mascotKey].bg) || 'bg-default';
    const bgObj = getBgById(bgId);
    if (bgObj && bgObj.cssClass) targetEl.classList.add(bgObj.cssClass);
  }

  function buildKhoDoLayersSvg(mascotKey, overrideSlots) {
    ensureUnifiedState();
    const baseSlots = state.khoDo[mascotKey] || { head: '', body: '', aura: '' };
    const slots = overrideSlots ? Object.assign({}, baseSlots, overrideSlots) : baseSlots;
    const headSet = getSetById(slots.head);
    const bodySet = getSetById(slots.body);
    const auraSet = getSetById(slots.aura);

    let html = '';
    if (bodySet) html += `<g class="kd-layer-body">${bodySet.body(mascotKey)}</g>`;
    if (headSet) html += `<g class="kd-layer-head">${headSet.head(mascotKey)}</g>`;
    if (auraSet) html += `<g class="kd-layer-aura">${auraSet.aura(mascotKey)}</g>`;
    return html;
  }

  function getLuxuryOutfitForMascot(mascotKey, overrideId) {
    if (mascotKey === 'swan') {
      const id = typeof overrideId === 'string' ? overrideId : state.swanEquipped;
      return LUXURY_SWAN.find(x => x.id === id) || null;
    }
    if (mascotKey === 'seal') {
      const id = typeof overrideId === 'string' ? overrideId : state.sealEquipped;
      return LUXURY_SEAL.find(x => x.id === id) || null;
    }
    const id = typeof overrideId === 'string' ? overrideId : state.equippedAccessory;
    return LUXURY_BUNNY.find(x => x.id === id) || null;
  }

  function getMainMascotSvg() {
    return document.getElementById('bunnySvgEl') || document.getElementById('swanSvgEl');
  }

  let currentIdleAction = null;
  let nextIdlePhase = 'eat';
  let idleEndTimer = null;
  let swanIdlePhase = 'pirouette';
  let swanIdleTimer = null;
  let previewDemoTimer = null;

  function applyIdleClassToMainSvg() {
    const mascotKey = getActiveMascotType();
    if (mascotKey === 'swan') return;

    const svgEl = document.getElementById('bunnySvgEl');
    const stage = document.getElementById('bunnyStage');
    if (!svgEl || !stage) return;

    svgEl.classList.remove('kd-chew-body', 'kd-dance-bunny', 'kd-dance-seal');
    const oldActionLayer = svgEl.querySelector('.kd-action-layer');
    if (oldActionLayer) oldActionLayer.remove();

    let pill = document.getElementById('kdActionPill');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'kdActionPill';
      pill.className = 'kd-action-pill';
      stage.appendChild(pill);
    }

    if (!currentIdleAction) {
      pill.classList.remove('show');
      return;
    }

    svgEl.insertAdjacentHTML('beforeend', buildIdleActionSvg(mascotKey, currentIdleAction));
    if (currentIdleAction === 'eat') {
      svgEl.classList.add('kd-chew-body');
      pill.textContent = mascotKey === 'seal' ? 'măm măm 🐟' : 'rộp rộp 🥕';
    } else if (currentIdleAction === 'dance') {
      svgEl.classList.add(mascotKey === 'seal' ? 'kd-dance-seal' : 'kd-dance-bunny');
      pill.textContent = mascotKey === 'seal' ? 'vỗ bụng ♪' : 'nhún nhảy ♪';
    }
    pill.classList.add('show');
  }

  function triggerIdleAction(actionName) {
    if (getActiveMascotType() === 'swan') return;
    currentIdleAction = actionName;
    applyIdleClassToMainSvg();
    clearTimeout(idleEndTimer);
    idleEndTimer = setTimeout(() => {
      currentIdleAction = null;
      applyIdleClassToMainSvg();
    }, 4200);
  }

  function triggerSwanIdle(mode) {
    if (getActiveMascotType() !== 'swan') return;
    const svg = document.getElementById('swanSvgEl');
    const stage = document.getElementById('bunnyStage');
    if (!svg || !stage) return;

    svg.classList.remove('swan-pirouette', 'swan-curtsy');
    let pill = document.getElementById('kdActionPill');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'kdActionPill';
      pill.className = 'kd-action-pill';
      stage.appendChild(pill);
    }

    if (mode === 'pirouette') {
      svg.classList.add('swan-pirouette');
      pill.textContent = 'xoay pirouette 🩰';
    } else {
      svg.classList.add('swan-curtsy');
      pill.textContent = 'cúi chào quý tộc 🦢';
    }
    pill.classList.add('show');

    clearTimeout(swanIdleTimer);
    swanIdleTimer = setTimeout(() => {
      svg.classList.remove('swan-pirouette', 'swan-curtsy');
      pill.classList.remove('show');
    }, 3600);
  }

  const idleLoopId = setInterval(() => {
    ensureUnifiedState();
    if (document.hidden || !state.khoDo.idleEnabled) return;
    const mKey = getActiveMascotType();
    if (mKey === 'swan') {
      const act = swanIdlePhase;
      swanIdlePhase = swanIdlePhase === 'pirouette' ? 'curtsy' : 'pirouette';
      triggerSwanIdle(act);
    } else {
      const act = nextIdlePhase;
      nextIdlePhase = nextIdlePhase === 'eat' ? 'dance' : 'eat';
      triggerIdleAction(act);
    }
  }, 10000);

  /* -------------------------------------------------
     7. RENDER LINH VẬT, ĐỔI TÊN NÚT "TỦ THỎ" -> "TỦ ĐỒ" AN TOÀN
     ------------------------------------------------- */
  const origRenderStatsAndTheme = typeof window.renderStatsAndTheme === 'function' ? window.renderStatsAndTheme : null;
  const origRenderAll = window.renderAll;
  const origSetMascotSpeech = typeof window.setMascotSpeech === 'function' ? window.setMascotSpeech : null;

  window.setMascotSpeech = function (text, bounce) {
    const doBounce = typeof bounce === 'boolean' ? bounce : true;
    if (origSetMascotSpeech) origSetMascotSpeech(text, doBounce);
    if (doBounce && getActiveMascotType() === 'swan') {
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

    const selDate = getSelectedDateSafe();
    const tasks = Array.isArray(state.tasks) ? state.tasks : [];
    const tasksToday = tasks.filter(t => t && t.date === selDate);
    const pendingToday = tasksToday.filter(t => !t.done);
    const hasSulkTask = tasks.some(t => t && !t.done && (t.postponed || 0) >= 3);
    const energy = getEnergySafe(selDate);

    if (hasSulkTask) currentExpr = 'sulk';
    else if (energy === 1 && pendingToday.length > 3) currentExpr = 'sweat';
    else if (energy === 1) currentExpr = 'sleepy';
    else if (tasksToday.length > 0 && pendingToday.length === 0) currentExpr = 'happy';
    else currentExpr = 'chill';
    return currentExpr;
  }

  // Đổi text trong TextNode thay vì ghi đè textContent để KHÔNG làm mất icon HTML con
  function replaceTextNodes(el, regex, replacement) {
    if (!el || !el.childNodes) return;
    for (let i = 0; i < el.childNodes.length; i++) {
      const node = el.childNodes[i];
      if (node.nodeType === 3) {
        if (regex.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(regex, replacement);
        }
      } else if (node.nodeType === 1) {
        replaceTextNodes(node, regex, replacement);
      }
    }
  }

  function renameShopDockButton() {
    const candidates = document.querySelectorAll('.bottom-dock button, #btnShop, #btnOpenShop, [data-open-shop]');
    candidates.forEach(btn => {
      if (/Tủ\s*Thỏ/i.test(btn.textContent || '')) {
        replaceTextNodes(btn, /Tủ\s*Thỏ/gi, 'Tủ Đồ');
      }
    });
  }

  window.renderBunnyMascot = function (forcedMood) {
    ensureUnifiedState();
    const expr = detectMood(forcedMood || null);
    const mKey = getActiveMascotType();
    const host = document.getElementById('bunnySvgHost');

    if (host) {
      if (mKey === 'swan') host.innerHTML = renderSwanSvg(expr);
      else if (mKey === 'seal') host.innerHTML = renderSealSvg(expr);
      else host.innerHTML = renderBunnySvg(expr);

      const svgEl = getMainMascotSvg();
      if (svgEl) {
        const luxItem = getLuxuryOutfitForMascot(mKey);
        if (luxItem) {
          svgEl.insertAdjacentHTML('beforeend', `<g class="lx-outfit-layer">${luxItem.svg}</g>`);
        }
        svgEl.insertAdjacentHTML('beforeend', buildKhoDoLayersSvg(mKey));
        applyIdleClassToMainSvg();
      }
    }

    applyStageBackground(document.getElementById('bunnyStage'), mKey);

    // Đảm bảo dọn sạch dãy nút chọn linh vật & nút Kho Đồ thừa dưới màn hình chính
    const oldBar = document.getElementById('mascotSwitchRow');
    if (oldBar) oldBar.remove();
    renameShopDockButton();
  };

  window.renderStatsAndTheme = function () {
    ensureUnifiedState();
    if (origRenderStatsAndTheme) origRenderStatsAndTheme();
    paintAllCoinDisplays();
    renameShopDockButton();

    // Giữ nguyên dòng báo chuỗi Streak 🔥 ở thanh chỉ số chính
    const pillsWrap = document.querySelector('.rpg-pills');
    if (pillsWrap) {
      let streakPill = document.getElementById('streakPill');
      if (!streakPill) {
        streakPill = document.createElement('button');
        streakPill.id = 'streakPill';
        streakPill.className = 'stat-badge streak-badge';
        streakPill.title = 'Chuỗi ngày cao nhất hiện tại — Bấm để mở Tủ Đồ (Mascot)';
        streakPill.addEventListener('click', () => {
          openTuDoModal('mascot');
        });
        pillsWrap.prepend(streakPill);
      }
      streakPill.innerHTML = `🔥 ${getCurrentStreak()} ngày`;
    }
  };

  /* -------------------------------------------------
     8. TỦ ĐỒ HỢP NHẤT TRONG #shopModal (2 KHU + LIVE PREVIEW + TRY-ON + 3 PRESET)
     ------------------------------------------------- */
  let activeMainArea = 'accessories'; // 'accessories' | 'mascot'
  let kdSlotTab = 'set';              // 'set' | 'head' | 'body' | 'aura' | 'bg'
  let accOwnedFilter = 'all';         // 'all' | 'owned' | 'locked'
  let selectedMascotTab = 'bunny';    // 'bunny' | 'seal' | 'swan'
  let activeSealFilter = 'all';
  let activeSwanFilter = 'all';

  // Trạng thái Thử đồ (Try-On) không trừ xu
  let tryOnState = null; // { kind: 'set'|'head'|'body'|'aura'|'bg'|'mascot', mascot: string, id: string, name: string, price: number, onBuy: fn }

  function clearTryOn() {
    tryOnState = null;
  }

  function buildMascotBaseThumbSvg(mKey, overrideOutfitId, extraLayerSvg) {
    const expr = 'chill';
    let raw = '';
    if (mKey === 'swan') {
      raw = renderSwanSvg(expr, typeof overrideOutfitId === 'string' ? overrideOutfitId : 'swan-none');
    } else if (mKey === 'seal') {
      raw = renderSealSvg(expr, typeof overrideOutfitId === 'string' ? overrideOutfitId : 'seal-none');
    } else {
      raw = renderBunnySvg(expr, typeof overrideOutfitId === 'string' ? overrideOutfitId : 'none');
    }
    // Xóa id trùng lặp khỏi bản thumbnail
    raw = raw.replace(/\bid="(bunnySvgEl|swanSvgEl)"/g, '');
    if (extraLayerSvg) {
      raw = raw.replace('</svg>', `${extraLayerSvg}</svg>`);
    }
    return raw;
  }

  function buildSetThumbSvg(mKey, setItem, slotMode) {
    let extra = '';
    if (slotMode === 'head') extra = `<g>${setItem.head(mKey)}</g>`;
    else if (slotMode === 'body') extra = `<g>${setItem.body(mKey)}</g>`;
    else if (slotMode === 'aura') extra = `<g>${setItem.aura(mKey)}</g>`;
    else extra = `<g>${setItem.body(mKey)}${setItem.head(mKey)}${setItem.aura(mKey)}</g>`;
    return buildMascotBaseThumbSvg(mKey, null, extra);
  }

  function buildPreviewSvgForMascot(mKey, demoAction) {
    const expr = currentExpr || 'happy';
    const isTryThisMascot = tryOnState && tryOnState.mascot === mKey;

    const overrideOutfit = (isTryThisMascot && tryOnState.kind === 'mascot') ? tryOnState.id : undefined;
    let overrideKd = null;
    if (isTryThisMascot) {
      if (tryOnState.kind === 'set') {
        overrideKd = { head: tryOnState.id, body: tryOnState.id, aura: tryOnState.id };
      } else if (tryOnState.kind === 'head' || tryOnState.kind === 'body' || tryOnState.kind === 'aura') {
        overrideKd = {};
        overrideKd[tryOnState.kind] = tryOnState.id;
      }
    }

    let raw = '';
    if (mKey === 'swan') raw = renderSwanSvg(expr, overrideOutfit);
    else if (mKey === 'seal') raw = renderSealSvg(expr, overrideOutfit);
    else raw = renderBunnySvg(expr, overrideOutfit);

    const wrap = document.createElement('div');
    wrap.innerHTML = raw.trim();
    const svg = wrap.firstElementChild;
    if (!svg) return null;

    svg.removeAttribute('id');
    svg.style.width = '78px';
    svg.style.height = '78px';

    const luxItem = getLuxuryOutfitForMascot(mKey, overrideOutfit);
    if (luxItem) {
      svg.insertAdjacentHTML('beforeend', `<g class="lx-outfit-layer">${luxItem.svg}</g>`);
    }
    svg.insertAdjacentHTML('beforeend', buildKhoDoLayersSvg(mKey, overrideKd));

    if (demoAction) {
      svg.classList.remove('kd-chew-body', 'kd-dance-bunny', 'kd-dance-seal', 'swan-pirouette', 'swan-curtsy');
      if (mKey === 'swan') {
        svg.classList.add(demoAction === 'eat' ? 'swan-pirouette' : 'swan-curtsy');
      } else {
        svg.insertAdjacentHTML('beforeend', buildIdleActionSvg(mKey, demoAction));
        svg.classList.add(
          demoAction === 'eat'
            ? 'kd-chew-body'
            : (mKey === 'seal' ? 'kd-dance-seal' : 'kd-dance-bunny')
        );
      }
    }
    return svg;
  }

  function renderUnifiedPreview(demoAction) {
    const box = document.getElementById('tdPreviewBox');
    if (!box) return;
    const mKey = selectedMascotTab;
    const isLocked = (mKey === 'seal' && !isSealUnlocked()) || (mKey === 'swan' && !isSwanUnlocked());
    const overrideBg = (tryOnState && tryOnState.mascot === mKey && tryOnState.kind === 'bg') ? tryOnState.id : null;

    applyStageBackground(box, mKey, overrideBg);
    box.classList.toggle('is-locked-preview', isLocked);

    const svg = buildPreviewSvgForMascot(mKey, demoAction || null);
    box.innerHTML = '';
    if (svg) box.appendChild(svg);

    const badge = document.createElement('span');
    const isTrying = Boolean(tryOnState && tryOnState.mascot === mKey);
    badge.className = `td-preview-badge ${isTrying ? 'try-on' : ''}`;
    if (isTrying) badge.textContent = '👁️ Đang thử đồ';
    else if (isLocked) badge.textContent = '🔒 Xem trước';
    else if (mKey === getActiveMascotType()) badge.textContent = '✓ Đang dùng';
    else badge.textContent = 'Chạm để chọn';
    box.appendChild(badge);

    // Tự dừng hoạt cảnh diễn thử sau 3.8 giây giống màn hình chính
    clearTimeout(previewDemoTimer);
    if (demoAction) {
      previewDemoTimer = setTimeout(() => {
        const modal = document.getElementById('shopModal');
        if (modal && modal.classList.contains('open')) {
          renderUnifiedPreview(null);
        }
      }, 3800);
    }
  }

  function switchTargetMascot(targetKey, allowLockedInspect) {
    const best = getBestStreak();
    clearTryOn();

    if (targetKey === 'seal' && !isSealUnlocked()) {
      if (!allowLockedInspect) {
        safeToast(`Giữ chuỗi 7 ngày liên tục để mở Bé Hải Cẩu nha! (Hiện tại: ${best}/7)`);
        return;
      }
      selectedMascotTab = 'seal';
      safePlaySound('tap');
      window.renderShop();
      return;
    }
    if (targetKey === 'swan' && !isSwanUnlocked()) {
      if (!allowLockedInspect) {
        safeToast(`Giữ chuỗi 30 ngày để mở Bé Thiên Nga VIP Pro nha! (Hiện tại: ${best}/30)`);
        return;
      }
      selectedMascotTab = 'swan';
      safePlaySound('tap');
      window.renderShop();
      return;
    }

    selectedMascotTab = targetKey;
    state.activeMascot = targetKey;
    safeSaveState();
    safePlaySound(targetKey === 'swan' ? 'boss' : 'check');
    window.renderBunnyMascot('happy');
    if (targetKey === 'swan') {
      triggerSwanIdle('pirouette');
      safeSpeech('Bé Thiên Nga VIP Pro đã lên sàn! Hôm nay mình tỏa sáng nha 🦢✨');
    } else if (targetKey === 'seal') {
      safeSpeech('Ụt ịt! Bé Hải Cẩu múp míp sẵn sàng quẩy plan cùng bạn! 🦭✨');
    } else {
      safeSpeech('Bé Thỏ quay lại trực ban rồi nè! 🐰✨');
    }
    window.renderShop();
  }

  function savePresetAt(idx) {
    ensureUnifiedState();
    const mKey = getActiveMascotType();
    const kd = state.khoDo[mKey] || { head: '', body: '', aura: '', bg: 'bg-default' };
    const mainOutfit = mKey === 'swan' ? state.swanEquipped : (mKey === 'seal' ? state.sealEquipped : state.equippedAccessory);
    state.khoDo.presets[idx] = {
      mascot: mKey,
      outfit: mainOutfit,
      head: kd.head || '',
      body: kd.body || '',
      aura: kd.aura || '',
      bg: kd.bg || 'bg-default'
    };
    safeSaveState();
    safePlaySound('check');
    safeToast(`💾 Đã lưu phối đồ hiện tại vào Bộ #${idx + 1}!`);
    window.renderShop();
  }

  function applyPresetAt(idx) {
    ensureUnifiedState();
    const p = state.khoDo.presets[idx];
    if (!p || typeof p !== 'object') {
      safeToast(`Bộ #${idx + 1} đang trống — bấm nút 💾 ngay cạnh để lưu bộ hiện tại nha!`);
      return;
    }
    let mKey = p.mascot || 'bunny';
    if (mKey === 'swan' && !isSwanUnlocked()) mKey = 'bunny';
    if (mKey === 'seal' && !isSealUnlocked()) mKey = 'bunny';

    clearTryOn();
    state.activeMascot = mKey;
    selectedMascotTab = mKey;

    if (mKey === 'swan' && state.swanOwned.includes(p.outfit)) state.swanEquipped = p.outfit;
    else if (mKey === 'seal' && state.sealOwned.includes(p.outfit)) state.sealEquipped = p.outfit;
    else if (mKey === 'bunny' && state.ownedAccessories.includes(p.outfit)) state.equippedAccessory = p.outfit;

    state.khoDo[mKey] = {
      head: state.khoDo.ownedSets.includes(p.head) ? p.head : '',
      body: state.khoDo.ownedSets.includes(p.body) ? p.body : '',
      aura: state.khoDo.ownedSets.includes(p.aura) ? p.aura : '',
      bg: state.khoDo.ownedBgs.includes(p.bg) ? p.bg : 'bg-default'
    };

    safeSaveState();
    safePlaySound('check');
    window.renderBunnyMascot('happy');
    window.renderShop();
    safeToast(`✨ Đã mặc nhanh Bộ phối đồ #${idx + 1}!`);
  }

  function startTryOn(payload) {
    let activated = false;
    if (tryOnState && tryOnState.kind === payload.kind && tryOnState.id === payload.id && tryOnState.mascot === payload.mascot) {
      clearTryOn();
    } else {
      tryOnState = payload;
      activated = true;
    }
    safePlaySound('tap');
    window.renderShop();
    if (activated) {
      const sheet = document.querySelector('#shopModal .modal-sheet');
      if (sheet) {
        try {
          sheet.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (e) {
          sheet.scrollTop = 0;
        }
      }
    }
  }

  window.renderShop = function () {
    ensureUnifiedState();
    paintAllCoinDisplays();

    const modalSheet = document.querySelector('#shopModal .modal-sheet');
    const grid = document.getElementById('shopGrid');
    const titleEl = document.querySelector('#shopModal .modal-title');
    if (!modalSheet || !grid || !titleEl) return;

    // Giữ nguyên vị trí cuộn để bấm mặc/mua không bị giật về đầu trang
    const prevScrollTop = modalSheet.scrollTop;

    ['addonShopTabs', 'addonSealFilters', 'kdBridgeInShop'].forEach(id => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });

    if (activeMainArea === 'accessories') {
      if (selectedMascotTab === 'swan' && !isSwanUnlocked()) selectedMascotTab = getActiveMascotType();
      if (selectedMascotTab === 'seal' && !isSealUnlocked()) selectedMascotTab = getActiveMascotType();
    }

    titleEl.innerHTML = `🎀 Tủ Đồ (<span id="shopCoins">${state.coins}</span> xu)`;

    let headerWrap = document.getElementById('tdUnifiedHeader');
    if (!headerWrap) {
      headerWrap = document.createElement('div');
      headerWrap.id = 'tdUnifiedHeader';
      grid.parentNode.insertBefore(headerWrap, grid);
    }

    const best = getBestStreak();
    const curStreak = getCurrentStreak();
    const sealOpen = isSealUnlocked();
    const lolitaOpen = isLolitaUnlocked();
    const swanOpen = isSwanUnlocked();

    const curKd = state.khoDo[selectedMascotTab] || { head: '', body: '', aura: '', bg: 'bg-default' };
    const hSet = getSetById(curKd.head);
    const bSet = getSetById(curKd.body);
    const aSet = getSetById(curKd.aura);
    const bgObj = getBgById(curKd.bg);

    let nextGoalHtml = '';
    if (!sealOpen) {
      nextGoalHtml = `🔥 Chuỗi <b>${curStreak} ngày</b> · Mở 🦭 Hải Cẩu: <b>${Math.min(best, 7)}/7</b>`;
    } else if (!lolitaOpen) {
      nextGoalHtml = `🔥 Chuỗi <b>${curStreak} ngày</b> · Mở 🎀 Lolita Thỏ: <b>${Math.min(best, 15)}/15</b>`;
    } else if (!swanOpen) {
      nextGoalHtml = `🔥 Chuỗi <b>${curStreak} ngày</b> · Mở 🦢 Thiên Nga VIP: <b>${Math.min(best, 30)}/30</b>`;
    } else {
      nextGoalHtml = `🔥 Chuỗi <b>${curStreak} ngày</b> · 👑 Đã mở full 3 Mascot VIP!`;
    }

    const summaryHtml = activeMainArea === 'accessories'
      ? `
        <div>🎩 Đầu: <b>${escHtml(hSet ? hSet.headName : 'Trống')}</b></div>
        <div>🧥 Đồ: <b>${escHtml(bSet ? bSet.bodyName : 'Trống')}</b></div>
        <div>💫 Hiệu ứng: <b>${escHtml(aSet ? aSet.auraName : 'Trống')}</b> · 🖼️ <b>${escHtml(bgObj.name)}</b></div>
      `
      : `
        <div>${nextGoalHtml}</div>
        <div style="margin-top:2px;">Đang xem: <b>${selectedMascotTab === 'swan' ? '🦢 Thiên Nga VIP' : (selectedMascotTab === 'seal' ? '🦭 Hải Cẩu Múp' : '🐰 Bé Thỏ Múp')}</b></div>
      `;

    const actionsHtml = activeMainArea === 'accessories'
      ? `
        <button type="button" class="sketch-btn secondary" id="btnTdRandom" style="font-size:11.5px; padding:5px 8px;">🎲 Mix ngẫu nhiên</button>
        <button type="button" class="sketch-btn" id="btnTdDemo" style="font-size:11.5px; padding:5px 8px;">🎬 Diễn thử</button>
        <button type="button" class="sketch-btn" id="btnTdClear" style="font-size:11.5px; padding:5px 8px;">🧹 Tháo</button>
      `
      : `
        <button type="button" class="sketch-btn secondary" id="btnTdDemo" style="font-size:11.5px; padding:5px 8px;">🎬 Diễn thử</button>
        <button type="button" class="sketch-btn" id="btnTdIdleToggle" style="font-size:11.5px; padding:5px 8px;">${state.khoDo.idleEnabled ? '✨ Hoạt ảnh 10s: BẬT' : '💤 Hoạt ảnh 10s: TẮT'}</button>
      `;

    // Thanh Try-On nếu đang mặc thử đồ chưa mua
    const tryOnBarHtml = (tryOnState && tryOnState.mascot === selectedMascotTab)
      ? `
        <div class="td-tryon-bar">
          <span>👁️ Đang thử: <b>${escHtml(tryOnState.name)}</b> (${tryOnState.price} xu)</span>
          <div style="display:flex; gap:5px;">
            <button type="button" class="sketch-btn primary" id="btnTdBuyTryOn" style="font-size:11px; padding:4px 9px;">Chốt đơn (${tryOnState.price} xu)</button>
            <button type="button" class="sketch-btn" id="btnTdCancelTryOn" style="font-size:11px; padding:4px 8px;">Hủy thử</button>
          </div>
        </div>
      `
      : '';

    // Thanh 3 Slot Lưu Bộ Phối Đồ Nhanh
    const presetIcon = (m) => (m === 'swan' ? '🦢' : (m === 'seal' ? '🦭' : '🐰'));
    const presetsBarHtml = `
      <div class="td-presets-bar">
        <span>✨ Bộ nhanh:</span>
        ${[0, 1, 2].map(idx => {
          const p = state.khoDo.presets[idx];
          const label = p ? `${presetIcon(p.mascot)} Bộ ${idx + 1}` : `Bộ ${idx + 1} (Trống)`;
          return `
            <span class="td-preset-slot">
              <button type="button" class="td-preset-load" data-preset-load="${idx}" title="Bấm để mặc lại Bộ #${idx + 1}">${label}</button>
              <button type="button" class="td-preset-save" data-preset-save="${idx}" title="Lưu phối đồ hiện tại vào Bộ #${idx + 1}">💾</button>
            </span>`;
        }).join('')}
      </div>
    `;

    // Thanh điều hướng con + đếm tiến độ sưu tầm
    let subNavHtml = '';
    if (activeMainArea === 'accessories') {
      const ownedSetCnt = state.khoDo.ownedSets.filter(id => VALID_SET_IDS.has(id)).length;
      const ownedBgCnt = state.khoDo.ownedBgs.filter(id => VALID_BG_IDS.has(id)).length;
      const countText = kdSlotTab === 'bg'
        ? `Sưu tầm: ${ownedBgCnt}/${KHO_DO_BACKGROUNDS.length} nền`
        : `Sưu tầm: ${ownedSetCnt}/${KHO_DO_SETS.length} bộ`;

      subNavHtml = `
        <div class="kd-slot-tabs" id="tdSlotTabs">
          <button type="button" class="kd-slot-btn ${kdSlotTab === 'set' ? 'active' : ''}" data-slot="set">✨ 20 Bộ</button>
          <button type="button" class="kd-slot-btn ${kdSlotTab === 'head' ? 'active' : ''}" data-slot="head">🎩 Đầu</button>
          <button type="button" class="kd-slot-btn ${kdSlotTab === 'body' ? 'active' : ''}" data-slot="body">🧥 Đồ</button>
          <button type="button" class="kd-slot-btn ${kdSlotTab === 'aura' ? 'active' : ''}" data-slot="aura">💫 Hiệu ứng</button>
          <button type="button" class="kd-slot-btn ${kdSlotTab === 'bg' ? 'active' : ''}" data-slot="bg">🖼️ Nền</button>
        </div>
        <div class="td-filter-row">
          <div class="shop-subfilters" id="tdAccFilters">
            <button type="button" class="shop-filter-chip ${accOwnedFilter === 'all' ? 'active' : ''}" data-af="all">Tất cả</button>
            <button type="button" class="shop-filter-chip ${accOwnedFilter === 'owned' ? 'active' : ''}" data-af="owned">✓ Đã sở hữu</button>
            <button type="button" class="shop-filter-chip ${accOwnedFilter === 'locked' ? 'active' : ''}" data-af="locked">🔒 Chưa mở</button>
          </div>
          <span class="td-count-pill">${countText}</span>
        </div>
      `;
    } else if (selectedMascotTab === 'seal' && sealOpen) {
      const sealFilters = [
        { id: 'all', label: '✨ Tất cả (16)' },
        { id: 'cute', label: '🍓 Đáng yêu' },
        { id: 'edgy', label: '⚡ Cá tính' },
        { id: 'meme', label: '🤡 Bẩn bựa' }
      ];
      subNavHtml = `
        <div class="td-filter-row">
          <div class="shop-subfilters" id="tdMascotFilters">
            ${sealFilters.map(f => `<button type="button" class="shop-filter-chip ${activeSealFilter === f.id ? 'active' : ''}" data-f="${f.id}">${f.label}</button>`).join('')}
          </div>
          <span class="td-count-pill">Đã mở: ${state.sealOwned.length}/${SEAL_ITEMS.length + LUXURY_SEAL.length}</span>
        </div>
      `;
    } else if (selectedMascotTab === 'swan' && swanOpen) {
      const swanFilters = [
        { id: 'all', label: '👑 Tất cả (13)' },
        { id: 'ballet', label: '🩰 Ballet' },
        { id: 'skating', label: '⛸️ Trượt băng' },
        { id: 'classic', label: '🎻 Cổ điển' }
      ];
      subNavHtml = `
        <div class="td-filter-row">
          <div class="shop-subfilters" id="tdMascotFilters">
            ${swanFilters.map(f => `<button type="button" class="shop-filter-chip ${activeSwanFilter === f.id ? 'active' : ''}" data-sf="${f.id}">${f.label}</button>`).join('')}
          </div>
          <span class="td-count-pill">Đã mở: ${state.swanOwned.length}/${SWAN_ITEMS.length + LUXURY_SWAN.length}</span>
        </div>
      `;
    } else if (selectedMascotTab === 'bunny') {
      const baseLen = (typeof SHOP_ITEMS !== 'undefined' && Array.isArray(SHOP_ITEMS)) ? SHOP_ITEMS.length : 6;
      const totalBunny = baseLen + BUNNY_LOLITA_ITEMS.length + LUXURY_BUNNY.length;
      subNavHtml = `
        <div class="td-filter-row">
          <span class="td-count-pill">🐰 Tủ trang phục Bé Thỏ</span>
          <span class="td-count-pill">Đã mở: ${state.ownedAccessories.length}/${totalBunny}</span>
        </div>
      `;
    }

    headerWrap.innerHTML = `
      <div class="td-area-tabs" id="tdAreaTabs">
        <button type="button" class="td-area-btn ${activeMainArea === 'accessories' ? 'active' : ''}" data-area="accessories">
          🧥 Phụ kiện (Mix &amp; Nền)
        </button>
        <button type="button" class="td-area-btn ${activeMainArea === 'mascot' ? 'active' : ''}" data-area="mascot">
          🐾 Mascot &amp; Trang phục
        </button>
      </div>

      <div class="kd-preview-stage">
        <div class="kd-preview-box" id="tdPreviewBox"></div>
        <div style="flex:1; min-width:0;">
          <div style="display:flex; gap:5px; margin-bottom:6px; flex-wrap:wrap;">
            <button type="button" class="mascot-pill-btn ${selectedMascotTab === 'bunny' ? 'active' : ''}" data-msw="bunny">🐰 Thỏ</button>
            <button type="button" class="mascot-pill-btn ${selectedMascotTab === 'seal' ? 'active' : ''} ${sealOpen ? '' : 'locked'}" data-msw="seal">
              ${sealOpen ? '🦭 Hải Cẩu' : `🔒 Hải Cẩu (${Math.min(best, 7)}/7)`}
            </button>
            <button type="button" class="mascot-pill-btn vip-pill ${selectedMascotTab === 'swan' ? 'active' : ''} ${swanOpen ? '' : 'locked'}" data-msw="swan">
              ${swanOpen ? '🦢 Thiên Nga' : `🔒 Thiên Nga (${Math.min(best, 30)}/30)`}
            </button>
          </div>
          <div class="kd-equipped-summary">${summaryHtml}</div>
          <div style="display:flex; gap:5px; margin-top:7px; flex-wrap:wrap;">
            ${actionsHtml}
          </div>
        </div>
      </div>

      ${tryOnBarHtml}
      ${presetsBarHtml}
      ${subNavHtml}
    `;

    renderUnifiedPreview(null);

    // Gắn sự kiện 2 khu chính
    headerWrap.querySelectorAll('[data-area]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeMainArea = btn.dataset.area;
        clearTryOn();
        safePlaySound('tap');
        window.renderShop();
      });
    });

    // Gắn sự kiện đổi Mascot
    headerWrap.querySelectorAll('[data-msw]').forEach(btn => {
      btn.addEventListener('click', () => {
        switchTargetMascot(btn.dataset.msw, activeMainArea === 'mascot');
      });
    });

    // Gắn sự kiện Try-On bar
    const btnBuyTry = headerWrap.querySelector('#btnTdBuyTryOn');
    if (btnBuyTry && tryOnState && typeof tryOnState.onBuy === 'function') {
      btnBuyTry.addEventListener('click', () => {
        const buyFn = tryOnState.onBuy;
        clearTryOn();
        buyFn();
      });
    }
    const btnCancelTry = headerWrap.querySelector('#btnTdCancelTryOn');
    if (btnCancelTry) {
      btnCancelTry.addEventListener('click', () => {
        clearTryOn();
        safePlaySound('tap');
        window.renderShop();
      });
    }

    // Gắn sự kiện 3 Slot Preset
    headerWrap.querySelectorAll('[data-preset-load]').forEach(btn => {
      btn.addEventListener('click', () => applyPresetAt(Number(btn.dataset.presetLoad)));
    });
    headerWrap.querySelectorAll('[data-preset-save]').forEach(btn => {
      btn.addEventListener('click', () => savePresetAt(Number(btn.dataset.presetSave)));
    });

    // Nút hành động trong khung preview
    const btnRandom = headerWrap.querySelector('#btnTdRandom');
    if (btnRandom) {
      btnRandom.addEventListener('click', () => {
        clearTryOn();
        const pool = state.khoDo.ownedSets;
        const bgPool = state.khoDo.ownedBgs;
        if (!pool.length) return;
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
        state.khoDo[selectedMascotTab] = {
          head: pick(pool),
          body: pick(pool),
          aura: pick(pool),
          bg: pick(bgPool)
        };
        safePlaySound('check');
        safeSaveState();
        window.renderBunnyMascot('happy');
        window.renderShop();
        safeToast('🎲 Đã mix ngẫu nhiên 1 outfit + phông nền độc bản!');
      });
    }

    const btnDemo = headerWrap.querySelector('#btnTdDemo');
    if (btnDemo) {
      btnDemo.addEventListener('click', () => {
        const act = nextIdlePhase;
        nextIdlePhase = nextIdlePhase === 'eat' ? 'dance' : 'eat';
        if (selectedMascotTab === getActiveMascotType()) {
          if (selectedMascotTab === 'swan') triggerSwanIdle(act === 'eat' ? 'pirouette' : 'curtsy');
          else triggerIdleAction(act);
        }
        renderUnifiedPreview(act);
        safePlaySound('tap');
      });
    }

    const btnClear = headerWrap.querySelector('#btnTdClear');
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        clearTryOn();
        state.khoDo[selectedMascotTab] = { head: '', body: '', aura: '', bg: 'bg-default' };
        safePlaySound('tap');
        safeSaveState();
        window.renderBunnyMascot();
        window.renderShop();
        safeToast('Đã tháo lớp phụ kiện Mix & Match!');
      });
    }

    const btnIdleToggle = headerWrap.querySelector('#btnTdIdleToggle');
    if (btnIdleToggle) {
      btnIdleToggle.addEventListener('click', () => {
        state.khoDo.idleEnabled = !state.khoDo.idleEnabled;
        safeSaveState();
        safePlaySound('tap');
        window.renderShop();
        safeToast(state.khoDo.idleEnabled ? '✨ Đã bật hoạt ảnh 10 giây của linh vật!' : '💤 Đã tạm tắt hoạt ảnh 10 giây.');
      });
    }

    // Tab con Phụ kiện + Lọc Sở hữu
    headerWrap.querySelectorAll('#tdSlotTabs .kd-slot-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        kdSlotTab = btn.dataset.slot;
        safePlaySound('tap');
        window.renderShop();
      });
    });
    headerWrap.querySelectorAll('#tdAccFilters .shop-filter-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        accOwnedFilter = btn.dataset.af;
        safePlaySound('tap');
        window.renderShop();
      });
    });

    // Lọc con Mascot
    headerWrap.querySelectorAll('#tdMascotFilters .shop-filter-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.f) activeSealFilter = btn.dataset.f;
        if (btn.dataset.sf) activeSwanFilter = btn.dataset.sf;
        safePlaySound('tap');
        window.renderShop();
      });
    });

    // Render lưới item
    grid.innerHTML = '';
    if (activeMainArea === 'accessories') {
      renderAccessoriesGrid(grid, selectedMascotTab);
    } else {
      renderMascotWardrobeGrid(grid, selectedMascotTab);
    }

    // Khôi phục vị trí cuộn mượt mà
    modalSheet.scrollTop = prevScrollTop;
  };

  /* --- 8A. LƯỚI KHU PHỤ KIỆN (LIVE SVG PREVIEW + TRY-ON + LỌC SỞ HỮU) --- */
  function renderAccessoriesGrid(grid, mKey) {
    const cur = state.khoDo[mKey];

    if (kdSlotTab === 'bg') {
      const list = KHO_DO_BACKGROUNDS.filter(bg => {
        const owned = state.khoDo.ownedBgs.includes(bg.id);
        if (accOwnedFilter === 'owned') return owned;
        if (accOwnedFilter === 'locked') return !owned;
        return true;
      });

      if (!list.length) {
        grid.innerHTML = `<div class="shop-locked-box">✨ Bạn đã mở khóa trọn bộ 8/8 phông nền rồi!</div>`;
        return;
      }

      list.forEach(bg => {
        const owned = state.khoDo.ownedBgs.includes(bg.id);
        const equipped = (cur.bg || 'bg-default') === bg.id;
        const isTrying = Boolean(tryOnState && tryOnState.kind === 'bg' && tryOnState.id === bg.id && tryOnState.mascot === mKey);

        const buyOrEquipBg = () => {
          if (!owned) {
            if ((Number(state.coins) || 0) < bg.price) {
              safeToast(`Còn thiếu ${bg.price - (Number(state.coins) || 0)} xu để mở nền ${bg.name}!`);
              return;
            }
            state.coins = Math.max(0, (Number(state.coins) || 0) - bg.price);
            state.khoDo.ownedBgs.push(bg.id);
            state.khoDo[mKey].bg = bg.id;
            clearTryOn();
            safeSaveState();
            safePlaySound('boss');
            safeBurst(window.innerWidth / 2, window.innerHeight / 2, true);
            window.renderAll();
            window.renderShop();
            safeToast(`🖼️ Đã mở khóa nền ${bg.name}!`);
            return;
          }
          clearTryOn();
          state.khoDo[mKey].bg = bg.id;
          safePlaySound('check');
          safeSaveState();
          window.renderBunnyMascot('happy');
          window.renderShop();
        };

        const card = document.createElement('div');
        card.className = `kd-card ${equipped ? 'active' : ''} ${isTrying ? 'is-trying' : ''}`;
        card.innerHTML = `
          <div class="kd-bg-swatch" style="background:${bg.previewBg};">${bg.icon}</div>
          <span class="kd-style-badge">Phông nền</span>
          <div style="font-family:var(--font-hand); font-weight:700; font-size:12px; line-height:1.22;">${escHtml(bg.name)}</div>
          <div class="td-card-actions">
            ${!owned ? `<button type="button" class="sketch-btn td-try-btn" title="Thử phông nền này trước khi mua">👁️</button>` : ''}
            <button type="button" class="sketch-btn td-main-btn ${equipped ? '' : (owned ? 'secondary' : 'primary')}">
              ${equipped ? '✓ Đang dùng' : (owned ? 'Đổi nền' : `Mở (${bg.price} xu)`)}
            </button>
          </div>
        `;

        const tryBtn = card.querySelector('.td-try-btn');
        if (tryBtn) {
          tryBtn.addEventListener('click', () => startTryOn({
            kind: 'bg', mascot: mKey, id: bg.id, name: bg.name, price: bg.price, onBuy: buyOrEquipBg
          }));
        }
        card.querySelector('.td-main-btn').addEventListener('click', buyOrEquipBg);
        grid.appendChild(card);
      });
      return;
    }

    const filteredSets = KHO_DO_SETS.filter(item => {
      const owned = state.khoDo.ownedSets.includes(item.id);
      if (accOwnedFilter === 'owned') return owned;
      if (accOwnedFilter === 'locked') return !owned;
      return true;
    });

    if (!filteredSets.length) {
      grid.innerHTML = `<div class="shop-locked-box">✨ Chúc mừng! Bạn đã sưu tầm trọn bộ 20/20 Set Mix &amp; Match rồi!</div>`;
      return;
    }

    filteredSets.forEach(item => {
      const owned = state.khoDo.ownedSets.includes(item.id);
      let isEquipped = false;
      let displayTitle = item.name;

      if (kdSlotTab === 'set') {
        isEquipped = cur.head === item.id && cur.body === item.id && cur.aura === item.id;
      } else if (kdSlotTab === 'head') {
        isEquipped = cur.head === item.id;
        displayTitle = item.headName;
      } else if (kdSlotTab === 'body') {
        isEquipped = cur.body === item.id;
        displayTitle = item.bodyName;
      } else if (kdSlotTab === 'aura') {
        isEquipped = cur.aura === item.id;
        displayTitle = item.auraName;
      }

      const isTrying = Boolean(tryOnState && tryOnState.kind === kdSlotTab && tryOnState.id === item.id && tryOnState.mascot === mKey);

      const buyOrEquipSet = () => {
        if (!owned) {
          if ((Number(state.coins) || 0) < item.price) {
            safeToast(`Còn thiếu ${item.price - (Number(state.coins) || 0)} xu để mở trọn set ${item.name}!`);
            return;
          }
          state.coins = Math.max(0, (Number(state.coins) || 0) - item.price);
          state.khoDo.ownedSets.push(item.id);
          state.khoDo[mKey].head = item.id;
          state.khoDo[mKey].body = item.id;
          state.khoDo[mKey].aura = item.id;
          clearTryOn();
          safeSaveState();
          safePlaySound('boss');
          safeBurst(window.innerWidth / 2, window.innerHeight / 2, true);
          window.renderAll();
          window.renderShop();
          safeToast(`✨ Đã mở trọn bộ ${item.name} (mix được cả 3 món)!`);
          return;
        }

        clearTryOn();
        if (kdSlotTab === 'set') {
          if (isEquipped) {
            state.khoDo[mKey].head = '';
            state.khoDo[mKey].body = '';
            state.khoDo[mKey].aura = '';
          } else {
            state.khoDo[mKey].head = item.id;
            state.khoDo[mKey].body = item.id;
            state.khoDo[mKey].aura = item.id;
          }
        } else {
          state.khoDo[mKey][kdSlotTab] = isEquipped ? '' : item.id;
        }

        safePlaySound('check');
        safeSaveState();
        window.renderBunnyMascot('happy');
        window.renderShop();
      };

      const card = document.createElement('div');
      card.className = `kd-card ${isEquipped ? 'active' : ''} ${item.isNew && !owned ? 'is-new' : ''} ${isTrying ? 'is-trying' : ''}`;
      card.innerHTML = `
        <div class="td-thumb-frame">
          <span class="td-thumb-icon-badge">${item.icon}</span>
          ${buildSetThumbSvg(mKey, item, kdSlotTab)}
        </div>
        <span class="kd-style-badge ${item.isNew ? 'new-tag' : ''}">${escHtml(item.style)}</span>
        <div style="font-family:var(--font-hand); font-weight:700; font-size:12px; line-height:1.22;">${escHtml(displayTitle)}</div>
        <div class="td-card-actions">
          ${!owned ? `<button type="button" class="sketch-btn td-try-btn" title="Mặc thử trước khi mua">👁️</button>` : ''}
          <button type="button" class="sketch-btn td-main-btn ${isEquipped ? '' : (owned ? 'secondary' : 'primary')}">
            ${isEquipped ? '✓ Đang mặc' : (owned ? (kdSlotTab === 'set' ? 'Mặc set' : 'Phối món') : `Mở (${item.price} xu)`)}
          </button>
        </div>
      `;

      const tryBtn = card.querySelector('.td-try-btn');
      if (tryBtn) {
        tryBtn.addEventListener('click', () => startTryOn({
          kind: kdSlotTab, mascot: mKey, id: item.id, name: displayTitle, price: item.price, onBuy: buyOrEquipSet
        }));
      }
      card.querySelector('.td-main-btn').addEventListener('click', buyOrEquipSet);
      grid.appendChild(card);
    });
  }

  /* --- 8B. LƯỚI KHU MASCOT (LIVE SVG PREVIEW + TRY-ON CHO TẤT CẢ 3 BÉ) --- */
  function renderMascotWardrobeGrid(grid, mKey) {
    const best = getBestStreak();
    const sealOpen = isSealUnlocked();
    const lolitaOpen = isLolitaUnlocked();
    const swanOpen = isSwanUnlocked();

    if (mKey === 'bunny') {
      appendLuxurySection(grid, LUXURY_BUNNY, 'bunny', '💎 BST Thượng Lưu & Huyền Ảo (220 – 580 xu)', 'Mở bán ngay ✨');

      if (typeof SHOP_ITEMS !== 'undefined' && Array.isArray(SHOP_ITEMS)) {
        const baseBanner = document.createElement('div');
        baseBanner.className = 'shop-section-banner';
        baseBanner.innerHTML = '<span>🐰 Phụ kiện cơ bản của Bé Thỏ</span><span>Cổ điển</span>';
        grid.appendChild(baseBanner);

        SHOP_ITEMS.forEach(item => {
          grid.appendChild(createShopCard(item, {
            mascotType: 'bunny',
            owned: state.ownedAccessories.includes(item.id),
            equipped: state.equippedAccessory === item.id,
            onSelect: () => equipOrBuyBunnyItem(item)
          }));
        });
      }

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
            mascotType: 'bunny',
            owned: state.ownedAccessories.includes(item.id),
            equipped: state.equippedAccessory === item.id,
            onSelect: () => equipOrBuyBunnyItem(item)
          }));
        });
      }
      return;
    }

    if (mKey === 'seal') {
      if (!sealOpen) {
        const pct = Math.min(100, Math.round((best / 7) * 100));
        grid.innerHTML = `
          <div class="shop-locked-box">
            <div style="font-size:44px; filter:grayscale(0.25);">🦭</div>
            <div style="font-size:16px; font-weight:700; margin-top:6px;">Bé Hải Cẩu Múp đang bơi tới!</div>
            <p style="font-size:13px; color:var(--ink-muted); margin:6px 0;">
              Giữ chuỗi tự lên lịch <b>7 ngày liên tục</b> để rước bé về cùng tủ đồ <b>16 bộ</b> (12 bộ cơ bản + 4 Siêu Phẩm Đại Gia)!
            </p>
            <div class="streak-progress-bar"><div class="streak-progress-fill" style="width:${pct}%"></div></div>
            <div style="font-size:12.5px;">Chuỗi cao nhất của bạn: <b>${best}/7 ngày</b></div>
          </div>`;
        return;
      }

      if (activeSealFilter === 'all') {
        appendLuxurySection(grid, LUXURY_SEAL, 'seal', '👑 BST Hải Cẩu Đại Gia (220 – 480 xu)', 'Hàng tuyển 🦭');
      }

      const filteredSeal = activeSealFilter === 'all'
        ? SEAL_ITEMS
        : SEAL_ITEMS.filter(i => i.vibe === activeSealFilter);

      filteredSeal.forEach(item => {
        grid.appendChild(createShopCard(item, {
          mascotType: 'seal',
          owned: state.sealOwned.includes(item.id),
          equipped: state.sealEquipped === item.id,
          onSelect: () => equipOrBuySealItem(item)
        }));
      });
      return;
    }

    // Thiên Nga VIP Pro
    if (!swanOpen) {
      const pct = Math.min(100, Math.round((best / 30) * 100));
      grid.innerHTML = `
        <div class="shop-locked-box">
          <div style="font-size:46px;">🦢</div>
          <div style="font-size:16px; font-weight:700; margin-top:6px;">Linh vật VIP Pro — Bé Thiên Nga (1 Tháng Hăng Say)</div>
          <p style="font-size:13px; color:var(--ink-muted); margin:6px 0;">
            Giữ chuỗi lên lịch <b>30 ngày liên tục</b> để mở khóa Bé Thiên Nga cùng <b>13 bộ VIP &amp; Haute Couture</b> chủ đề <b>Ballet, Trượt băng &amp; Cổ điển</b>!
          </p>
          <div class="streak-progress-bar"><div class="streak-progress-fill" style="width:${pct}%"></div></div>
          <div style="font-size:12.5px;">Chuỗi cao nhất của bạn: <b>${best}/30 ngày</b></div>
        </div>`;
      return;
    }

    if (activeSwanFilter === 'all') {
      appendLuxurySection(grid, LUXURY_SWAN, 'swan', '💎 BST Thiên Nga Haute Couture (480 – 750 xu)', 'Đẳng cấp tối thượng 🦢');
    }

    const filteredSwan = activeSwanFilter === 'all'
      ? SWAN_ITEMS
      : SWAN_ITEMS.filter(i => i.vibe === activeSwanFilter);

    filteredSwan.forEach(item => {
      grid.appendChild(createShopCard(item, {
        mascotType: 'swan',
        owned: state.swanOwned.includes(item.id),
        equipped: state.swanEquipped === item.id,
        isVip: item.price >= 150,
        onSelect: () => equipOrBuySwanItem(item)
      }));
    });
  }

  function appendLuxurySection(grid, list, mascotType, title, sub) {
    const banner = document.createElement('div');
    banner.className = 'lx-boutique-banner';
    banner.innerHTML = `<span style="font-weight:800;font-size:12.5px;">${title}</span><span style="font-size:11px;color:#F6E299;white-space:nowrap;">${sub}</span>`;
    grid.appendChild(banner);
    list.forEach(item => grid.appendChild(createLuxCard(item, mascotType)));
  }

  function createShopCard(item, opts) {
    const mascotType = opts.mascotType || 'bunny';
    const owned = Boolean(opts.owned);
    const equipped = Boolean(opts.equipped);
    const isVip = Boolean(opts.isVip);
    const onSelect = opts.onSelect;
    const isTrying = Boolean(tryOnState && tryOnState.kind === 'mascot' && tryOnState.id === item.id && tryOnState.mascot === mascotType);

    const card = document.createElement('div');
    card.className = `shop-item ${isVip ? 'vip-card' : ''} ${equipped ? 'equipped' : ''} ${isTrying ? 'is-trying' : ''}`;
    card.innerHTML = `
      <div class="td-thumb-frame">
        <span class="td-thumb-icon-badge">${item.icon || '✨'}</span>
        ${buildMascotBaseThumbSvg(mascotType, item.id, '')}
      </div>
      ${item.tag ? `<span class="item-tag-mini ${isVip ? 'item-tag-vip' : ''}">${escHtml(item.tag)}</span>` : ''}
      <div style="font-family:var(--font-hand); font-weight:700; font-size:12.2px; line-height:1.22;">${escHtml(item.name)}</div>
      <div class="td-card-actions">
        ${!owned ? `<button type="button" class="sketch-btn td-try-btn" title="Mặc thử trước khi mua">👁️</button>` : ''}
        <button type="button" class="sketch-btn td-main-btn ${equipped ? '' : (owned ? 'secondary' : 'primary')}">
          ${equipped ? '✓ Đang mặc' : (owned ? 'Mặc ngay' : `Mua (${item.price} xu)`)}
        </button>
      </div>
    `;

    const tryBtn = card.querySelector('.td-try-btn');
    if (tryBtn) {
      tryBtn.addEventListener('click', () => startTryOn({
        kind: 'mascot', mascot: mascotType, id: item.id, name: item.name, price: item.price, onBuy: onSelect
      }));
    }
    card.querySelector('.td-main-btn').addEventListener('click', onSelect);
    return card;
  }

  function createLuxCard(item, mascotType) {
    const isSwan = mascotType === 'swan';
    const isSeal = mascotType === 'seal';
    const ownedList = isSwan ? state.swanOwned : (isSeal ? state.sealOwned : state.ownedAccessories);
    const equippedId = isSwan ? state.swanEquipped : (isSeal ? state.sealEquipped : state.equippedAccessory);

    const owned = ownedList.includes(item.id);
    const equipped = equippedId === item.id;
    const isTrying = Boolean(tryOnState && tryOnState.kind === 'mascot' && tryOnState.id === item.id && tryOnState.mascot === mascotType);

    const buyOrEquipLux = () => {
      if (owned) {
        clearTryOn();
        state.activeMascot = mascotType;
        if (isSwan) state.swanEquipped = item.id;
        else if (isSeal) state.sealEquipped = item.id;
        else state.equippedAccessory = item.id;
        safePlaySound('check');
        safeSaveState();
        window.renderShop();
        window.renderBunnyMascot('happy');
        safeToast(`✨ Đã lên đồ siêu phẩm: ${item.name}!`);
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
        clearTryOn();
        safePlaySound('boss');
        safeBurst(window.innerWidth / 2, window.innerHeight / 2, true);
        safeSaveState();
        window.renderAll();
        window.renderShop();
        safeToast(`💎 Chốt đơn Siêu Phẩm: ${item.name}!`);
      } else {
        safeToast(`Còn thiếu ${item.price - state.coins} xu để rước siêu phẩm này!`);
      }
    };

    const card = document.createElement('div');
    card.className = `shop-item lx-lux-card ${equipped ? 'equipped' : ''} ${isTrying ? 'is-trying' : ''}`;
    card.innerHTML = `
      <div class="lx-preview-frame" style="background:${item.bg};">
        <span class="lx-rarity-pill">${escHtml(item.rarity)}</span>
        ${buildMascotBaseThumbSvg(mascotType, isSwan ? 'swan-none' : (isSeal ? 'seal-none' : 'none'), item.svg)}
      </div>
      <div style="font-family:var(--font-hand); font-weight:700; font-size:12px; line-height:1.22;">${escHtml(item.name)}</div>
      <div class="td-card-actions">
        ${!owned ? `<button type="button" class="sketch-btn td-try-btn" title="Mặc thử siêu phẩm trước khi mua">👁️</button>` : ''}
        <button type="button" class="sketch-btn td-main-btn ${equipped ? '' : (owned ? 'secondary' : 'primary')}">
          ${equipped ? '✓ Đang diện' : (owned ? 'Mặc ngay ✨' : `Mua (${item.price} xu)`)}
        </button>
      </div>
    `;

    const tryBtn = card.querySelector('.td-try-btn');
    if (tryBtn) {
      tryBtn.addEventListener('click', () => startTryOn({
        kind: 'mascot', mascot: mascotType, id: item.id, name: item.name, price: item.price, onBuy: buyOrEquipLux
      }));
    }
    card.querySelector('.td-main-btn').addEventListener('click', buyOrEquipLux);
    return card;
  }

  function equipOrBuyBunnyItem(item) {
    const owned = state.ownedAccessories.includes(item.id);
    if (owned) {
      clearTryOn();
      state.activeMascot = 'bunny';
      state.equippedAccessory = item.id;
      safePlaySound('check');
      safeSaveState();
      window.renderShop();
      window.renderBunnyMascot('happy');
      safeToast(`Bé Thỏ đã diện: ${item.name}!`);
    } else if (state.coins >= item.price) {
      state.coins -= item.price;
      state.ownedAccessories.push(item.id);
      state.activeMascot = 'bunny';
      state.equippedAccessory = item.id;
      clearTryOn();
      safePlaySound('boss');
      safeBurst(window.innerWidth / 2, window.innerHeight / 2, true);
      safeSaveState();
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
      clearTryOn();
      state.activeMascot = 'seal';
      state.sealEquipped = item.id;
      safePlaySound('check');
      safeSaveState();
      window.renderShop();
      window.renderBunnyMascot('happy');
      safeToast(`Bé Hải Cẩu đã lên đồ: ${item.name}!`);
    } else if (state.coins >= item.price) {
      state.coins -= item.price;
      state.sealOwned.push(item.id);
      state.activeMascot = 'seal';
      state.sealEquipped = item.id;
      clearTryOn();
      safePlaySound('boss');
      safeBurst(window.innerWidth / 2, window.innerHeight / 2, true);
      safeSaveState();
      window.renderAll();
      window.renderShop();
      safeToast(`Bé Hải Cẩu quẩy ngay bộ ${item.name}! 🦭`);
    } else {
      safeToast(`Thiếu ${item.price - state.coins} xu nữa mới rước được bộ này!`);
    }
  }

  function equipOrBuySwanItem(item) {
    const owned = state.swanOwned.includes(item.id);
    if (owned) {
      clearTryOn();
      state.activeMascot = 'swan';
      state.swanEquipped = item.id;
      safePlaySound('check');
      safeSaveState();
      window.renderShop();
      window.renderBunnyMascot('happy');
      triggerSwanIdle('pirouette');
      safeToast(`Bé Thiên Nga diện bộ VIP: ${item.name}! 🦢`);
    } else if (state.coins >= item.price) {
      state.coins -= item.price;
      state.swanOwned.push(item.id);
      state.activeMascot = 'swan';
      state.swanEquipped = item.id;
      clearTryOn();
      safePlaySound('boss');
      safeBurst(window.innerWidth / 2, window.innerHeight / 2, true);
      safeSaveState();
      window.renderAll();
      window.renderShop();
      triggerSwanIdle('pirouette');
      safeToast(`👑 Chốt đơn VIP Pro: ${item.name}!`);
    } else {
      safeToast(`Đồ VIP cần chăm làm thêm nha — còn thiếu ${item.price - state.coins} xu! 🦢`);
    }
  }

  window.renderAll = function () {
    ensureUnifiedState();
    origRenderAll();
    renameShopDockButton();
  };

  function openTuDoModal(area) {
    clearTryOn();
    if (area === 'accessories' || area === 'mascot') activeMainArea = area;
    selectedMascotTab = getActiveMascotType();
    window.renderShop();
    safeOpenModal('shopModal');
  }

  window.openTuDoModal = openTuDoModal;
  window.openKhoDoModal = function () {
    openTuDoModal('accessories');
  };

  /* API công khai sạch sẽ cho các addon khác (pixel.js, plaza, seasons...) */
  window.InkDayTuDo = {
    version: '3.0',
    open: openTuDoModal,
    getActiveMascot: getActiveMascotType,
    getCurrentStreak: getCurrentStreak,
    getBestStreak: getBestStreak,
    recordPlanningToday: recordPlanningToday,
    refresh: function () {
      window.renderBunnyMascot();
      window.renderStatsAndTheme();
    }
  };

  /* -------------------------------------------------
     9. GẮN HOOK LÊN LỊCH, CHỌT LINH VẬT, PHÍM ESC & CÔNG CỤ TEST
     ------------------------------------------------- */
  const formEl = document.getElementById('taskForm');
  if (formEl && !formEl.dataset.tdSubmitBound) {
    formEl.dataset.tdSubmitBound = '1';
    formEl.addEventListener('submit', () => {
      recordPlanningToday();
      window.renderStatsAndTheme();
    });
  }

  const stageEl = document.getElementById('bunnyStage');
  if (stageEl && !stageEl.dataset.tdStageBound) {
    stageEl.dataset.tdStageBound = '1';
    stageEl.addEventListener('click', () => {
      currentExpr = pickNextExpression(currentExpr);
      swapFaceExpressionOnly(currentExpr);
      resetExpressionCycle();

      const mKey = getActiveMascotType();
      if (mKey === 'swan') {
        const list = (SWAN_DIALOGUES[state.persona] && SWAN_DIALOGUES[state.persona].poke) || SWAN_DIALOGUES.soft.poke;
        safeSpeech(safePickRandom(list));
        triggerSwanIdle('pirouette');
      } else if (mKey === 'seal') {
        const list = (SEAL_DIALOGUES[state.persona] && SEAL_DIALOGUES[state.persona].poke) || SEAL_DIALOGUES.soft.poke;
        safeSpeech(safePickRandom(list));
      }
    });
  }

  // Đóng #shopModal bằng phím Esc & tự xóa chế độ Thử đồ khi đóng modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const shopModal = document.getElementById('shopModal');
      if (shopModal && shopModal.classList.contains('open')) {
        clearTryOn();
        safeCloseModal('shopModal');
      }
    }
  });

  const shopModalEl = document.getElementById('shopModal');
  if (shopModalEl && !shopModalEl.dataset.tdObsBound) {
    shopModalEl.dataset.tdObsBound = '1';
    const shopObs = new MutationObserver(() => {
      if (!shopModalEl.classList.contains('open')) {
        clearTryOn();
        clearTimeout(previewDemoTimer);
      }
    });
    shopObs.observe(shopModalEl, { attributes: true, attributeFilter: ['class'] });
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
      safeSaveState();
      window.renderAll();
      checkUnlockCelebration(prev, nowBest);
      if (nowBest !== 7 && nowBest !== 15 && nowBest !== 30) {
        safeToast(`Chuỗi hiện tại: ${getCurrentStreak()} ngày 🔥`);
      }
    }

    devBox.querySelector('#btnTestStreakPlus').addEventListener('click', () => addTestDays(1));
    devBox.querySelector('#btnTestStreak7').addEventListener('click', () => addTestDays(7));
    devBox.querySelector('#btnTestAddCoins').addEventListener('click', () => {
      state.coins += 300;
      safePlaySound('check');
      safeSaveState();
      window.renderAll();
      safeToast('+300 xu để thử đồ VIP Thiên Nga / Hải Cẩu / Lolita!');
    });
    devBox.querySelector('#btnTestStreakReset').addEventListener('click', () => {
      state.testStreakBonus = 0;
      state.maxStreak = getCurrentStreak();
      if (!isSwanUnlocked() && state.activeMascot === 'swan') state.activeMascot = isSealUnlocked() ? 'seal' : 'bunny';
      if (!isSealUnlocked() && state.activeMascot === 'seal') state.activeMascot = 'bunny';
      selectedMascotTab = getActiveMascotType();
      clearTryOn();
      safeSaveState();
      window.renderAll();
      safeToast(`Đã trả về chuỗi thật (${getCurrentStreak()} ngày).`);
    });
  }

  /* -------------------------------------------------
     9B. OFFSCREEN CANVAS CACHE — THUMBNAIL / WARDROBE ART
     -------------------------------------------------
     Mascot chính vẫn giữ SVG sống để đổi nét mặt và chạy animation mượt.
     Các hình tĩnh trong Tủ Đồ được prerender thành Canvas, cache LRU và tái dùng.
     OffscreenCanvas được ưu tiên; Safari/iOS hoặc trình duyệt cũ dùng Canvas + Image.
     ------------------------------------------------- */
  const inkdayRasterCache = new Map();
  const INKDAY_CACHE_LIMIT = 120;
  const INKDAY_RENDER_CONCURRENCY = 2;
  let inkdayRenderQueue = [];
  let inkdayActiveRenders = 0;
  let inkdayScanQueued = false;
  let inkdayThemeObserver = null;
  let inkdayShopObserver = null;

  function inkdayHashString(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function inkdayResolveCssVars(value, sourceSvg) {
    if (typeof value !== 'string' || value.indexOf('var(') < 0) return value;
    const sourceStyle = window.getComputedStyle ? window.getComputedStyle(sourceSvg) : null;
    const rootStyle = window.getComputedStyle ? window.getComputedStyle(document.documentElement) : null;
    const bodyStyle = document.body && window.getComputedStyle ? window.getComputedStyle(document.body) : null;
    return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g, function (full, name, fallback) {
      let resolved = '';
      if (sourceStyle) resolved = sourceStyle.getPropertyValue(name).trim();
      if (!resolved && bodyStyle) resolved = bodyStyle.getPropertyValue(name).trim();
      if (!resolved && rootStyle) resolved = rootStyle.getPropertyValue(name).trim();
      return resolved || (fallback ? fallback.trim() : 'transparent');
    });
  }

  function inkdayBuildRasterMarkup(sourceSvg, pixelWidth, pixelHeight) {
    const clone = sourceSvg.cloneNode(true);
    clone.removeAttribute('id');
    clone.removeAttribute('aria-hidden');
    // Source SVG được ẩn sau khi cache lần đầu; không để display:none lọt vào bản raster mới.
    if (sourceSvg.__inkdayOriginalDisplaySet) {
      if (sourceSvg.__inkdayOriginalDisplay === null) clone.style.removeProperty('display');
      else clone.style.setProperty('display', sourceSvg.__inkdayOriginalDisplay);
    }
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(pixelWidth));
    clone.setAttribute('height', String(pixelHeight));
    clone.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    const computed = window.getComputedStyle ? window.getComputedStyle(sourceSvg) : null;
    if (computed) {
      const rootCss = 'font-family:' + computed.fontFamily + ';color:' + computed.color + ';';
      const previousStyle = clone.getAttribute('style') || '';
      clone.setAttribute('style', previousStyle + ';' + rootCss);
    }

    const nodes = [clone];
    const descendants = clone.querySelectorAll ? clone.querySelectorAll('*') : [];
    const sourceNodes = [sourceSvg];
    const sourceDescendants = sourceSvg.querySelectorAll ? sourceSvg.querySelectorAll('*') : [];
    for (let i = 0; i < descendants.length; i++) nodes.push(descendants[i]);
    for (let i = 0; i < sourceDescendants.length; i++) sourceNodes.push(sourceDescendants[i]);

    // Chốt style tính toán từ DOM thật vào từng node SVG. Cách này giữ màu theme,
    // nét viền và các class trang trí khi SVG được giải mã như một ảnh độc lập.
    const rasterStyleProps = [
      'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity',
      'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin',
      'stroke-miterlimit', 'opacity', 'display', 'visibility', 'filter', 'clip-path',
      'mask', 'transform', 'transform-origin', 'vector-effect', 'paint-order',
      'stop-color', 'stop-opacity', 'color'
    ];
    for (let n = 0; n < nodes.length; n++) {
      const element = nodes[n];
      if (!element.attributes) continue;
      const attrs = [];
      for (let a = 0; a < element.attributes.length; a++) {
        attrs.push({ name: element.attributes[a].name, value: element.attributes[a].value });
      }
      for (let a = 0; a < attrs.length; a++) {
        const item = attrs[a];
        let value = inkdayResolveCssVars(item.value, sourceSvg);
        if (value === 'currentColor' && computed) value = computed.color;
        if (value !== item.value) element.setAttribute(item.name, value);
      }

      const sourceNode = sourceNodes[n];
      if (sourceNode && window.getComputedStyle) {
        const resolvedStyle = window.getComputedStyle(sourceNode);
        const existingStyle = element.getAttribute('style') || '';
        const styleParts = existingStyle ? [existingStyle.replace(/;?\s*$/, ';')] : [];
        for (let p = 0; p < rasterStyleProps.length; p++) {
          const property = rasterStyleProps[p];
          const propertyValue = resolvedStyle.getPropertyValue(property);
          if (propertyValue) styleParts.push(property + ':' + propertyValue + ';');
        }
        if (styleParts.length) element.setAttribute('style', styleParts.join(''));
      }
    }

    let markup = new XMLSerializer().serializeToString(clone);
    // Filter IDs are unique in the live DOM, but normalized here to maximize cache hits.
    markup = markup.replace(/inkday-pencil-filter-\d+/g, 'inkday-pencil-filter-cached');
    return markup;
  }

  function inkdayGetCache(key) {
    const item = inkdayRasterCache.get(key);
    if (!item) return null;
    inkdayRasterCache.delete(key);
    inkdayRasterCache.set(key, item);
    return item.surface;
  }

  function inkdaySetCache(key, surface) {
    const old = inkdayRasterCache.get(key);
    if (old) inkdayRasterCache.delete(key);
    inkdayRasterCache.set(key, { surface: surface });
    while (inkdayRasterCache.size > INKDAY_CACHE_LIMIT) {
      const firstKey = inkdayRasterCache.keys().next().value;
      inkdayRasterCache.delete(firstKey);
    }
  }

  function inkdayGetDisplaySize(sourceSvg, frame) {
    const svgStyle = window.getComputedStyle ? window.getComputedStyle(sourceSvg) : null;
    const frameRect = frame && frame.getBoundingClientRect ? frame.getBoundingClientRect() : { width: 0, height: 0 };
    const svgRect = sourceSvg.getBoundingClientRect ? sourceSvg.getBoundingClientRect() : { width: 0, height: 0 };
    let width = svgStyle ? parseFloat(svgStyle.width) : 0;
    let height = svgStyle ? parseFloat(svgStyle.height) : 0;
    if (!width || !isFinite(width)) width = svgRect.width;
    if (!height || !isFinite(height)) height = svgRect.height;

    if (frame && frame.classList.contains('td-thumb-frame')) {
      if (!width || width > 120) width = window.innerWidth <= 460 ? 62 : 68;
      if (!height || height > 120) height = width;
      width = Math.min(width, 68);
      height = Math.min(height, 68);
    } else {
      if (!width || width > 180) width = frameRect.width ? Math.min(74, frameRect.width - 12) : 74;
      if (!height || height > 180) height = frameRect.height ? Math.min(74, frameRect.height - 8) : 74;
      width = Math.max(32, Math.min(74, width));
      height = Math.max(32, Math.min(74, height));
    }
    return { width: Math.max(24, Math.round(width)), height: Math.max(24, Math.round(height)) };
  }

  function inkdayCreateSurface(width, height) {
    let surface = null;
    if (typeof window.OffscreenCanvas === 'function') {
      try {
        surface = new window.OffscreenCanvas(width, height);
        if (!surface.getContext || !surface.getContext('2d')) surface = null;
      } catch (e) {
        surface = null;
      }
    }
    // Safari/iOS có thể có constructor nhưng chưa cấp context 2D; thử Canvas thường.
    if (!surface) surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    return surface;
  }

  function inkdayLoadSvgImage(markup) {
    const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
    if (typeof window.createImageBitmap === 'function') {
      return window.createImageBitmap(blob).catch(function () {
        return inkdayLoadSvgWithImageElement(blob);
      });
    }
    return inkdayLoadSvgWithImageElement(blob);
  }

  function inkdayLoadSvgWithImageElement(blob) {
    return new Promise(function (resolve, reject) {
      const objectUrl = URL.createObjectURL(blob);
      const image = new Image();
      image.onload = function () {
        URL.revokeObjectURL(objectUrl);
        resolve(image);
      };
      image.onerror = function () {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('SVG image decode failed'));
      };
      image.src = objectUrl;
    });
  }

  function inkdayDrawSurface(surface, canvas, width, height) {
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) throw new Error('Canvas 2D context is unavailable');
    context.clearRect(0, 0, width, height);
    context.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in context) context.imageSmoothingQuality = 'high';
    context.drawImage(surface, 0, 0, width, height);
  }

  function inkdayRestoreOriginalSvg(sourceSvg) {
    if (!sourceSvg || !sourceSvg.__inkdayOriginalDisplaySet) return;
    if (sourceSvg.__inkdayOriginalDisplay === null) sourceSvg.style.removeProperty('display');
    else sourceSvg.style.setProperty('display', sourceSvg.__inkdayOriginalDisplay);
    sourceSvg.removeAttribute('aria-hidden');
  }

  async function inkdayRenderQueuedItem(job) {
    const sourceSvg = job.source;
    const canvas = job.canvas;
    const cacheKey = job.key;
    if (!sourceSvg || !canvas || !sourceSvg.parentNode) return;

    let surface = inkdayGetCache(cacheKey);
    if (!surface) {
      const image = await inkdayLoadSvgImage(job.markup);
      surface = inkdayCreateSurface(job.pixelWidth, job.pixelHeight);
      const context = surface.getContext('2d', { alpha: true });
      if (!context) throw new Error('Offscreen canvas context is unavailable');
      context.clearRect(0, 0, job.pixelWidth, job.pixelHeight);
      context.imageSmoothingEnabled = true;
      if ('imageSmoothingQuality' in context) context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, job.pixelWidth, job.pixelHeight);
      if (image && typeof image.close === 'function') image.close();
      inkdaySetCache(cacheKey, surface);
    }

    // Bỏ kết quả cũ nếu theme / kích thước vừa đổi trong lúc đang rasterize.
    if (sourceSvg.__inkdayQueuedKey !== cacheKey) return;
    inkdayDrawSurface(surface, canvas, job.pixelWidth, job.pixelHeight);
    canvas.style.width = job.cssWidth + 'px';
    canvas.style.height = job.cssHeight + 'px';
    canvas.style.visibility = 'visible';
    canvas.dataset.inkdayRenderKey = cacheKey;
    sourceSvg.style.display = 'none';
    sourceSvg.setAttribute('aria-hidden', 'true');
  }

  function inkdayPumpRenderQueue() {
    while (inkdayActiveRenders < INKDAY_RENDER_CONCURRENCY && inkdayRenderQueue.length) {
      const job = inkdayRenderQueue.shift();
      inkdayActiveRenders++;
      inkdayRenderQueuedItem(job).catch(function () {
        if (job.source && job.source.__inkdayQueuedKey === job.key) {
          if (!job.canvas.dataset.inkdayRenderKey) job.canvas.remove();
          inkdayRestoreOriginalSvg(job.source);
        }
      }).then(function () {
        inkdayActiveRenders--;
        inkdayPumpRenderQueue();
      });
    }
  }

  function inkdayQueueSourceSvg(sourceSvg) {
    const frame = sourceSvg.closest ? sourceSvg.closest('.td-thumb-frame, .lx-preview-frame') : sourceSvg.parentElement;
    if (!frame) return;

    let canvas = sourceSvg.__inkdayDisplayCanvas;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'inkday-prerender-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.visibility = 'hidden';
      canvas.style.position = 'absolute';
      canvas.style.left = '50%';
      canvas.style.top = '50%';
      canvas.style.transform = 'translate(-50%, -50%)';
      canvas.style.zIndex = '1';
      sourceSvg.__inkdayOriginalDisplay = sourceSvg.style.display || null;
      sourceSvg.__inkdayOriginalDisplaySet = true;
      sourceSvg.__inkdayDisplayCanvas = canvas;
      sourceSvg.parentNode.insertBefore(canvas, sourceSvg);
    }

    const displaySize = inkdayGetDisplaySize(sourceSvg, frame);
    const ratio = Math.max(1, Math.min(2, Number(window.devicePixelRatio) || 1));
    const pixelWidth = Math.max(1, Math.round(displaySize.width * ratio));
    const pixelHeight = Math.max(1, Math.round(displaySize.height * ratio));
    const markup = inkdayBuildRasterMarkup(sourceSvg, pixelWidth, pixelHeight);
    const cacheKey = inkdayHashString(markup + '|' + pixelWidth + 'x' + pixelHeight);

    canvas.style.width = displaySize.width + 'px';
    canvas.style.height = displaySize.height + 'px';
    if (canvas.dataset.inkdayRenderKey === cacheKey) return;
    if (sourceSvg.__inkdayQueuedKey === cacheKey) return;
    sourceSvg.__inkdayQueuedKey = cacheKey;

    // Cache hit: paint immediately without decoding the SVG again.
    const cachedSurface = inkdayGetCache(cacheKey);
    if (cachedSurface) {
      inkdayDrawSurface(cachedSurface, canvas, pixelWidth, pixelHeight);
      canvas.style.visibility = 'visible';
      canvas.dataset.inkdayRenderKey = cacheKey;
      sourceSvg.style.display = 'none';
      sourceSvg.setAttribute('aria-hidden', 'true');
      return;
    }

    inkdayRenderQueue.push({
      source: sourceSvg,
      canvas: canvas,
      key: cacheKey,
      markup: markup,
      pixelWidth: pixelWidth,
      pixelHeight: pixelHeight,
      cssWidth: displaySize.width,
      cssHeight: displaySize.height
    });
    inkdayPumpRenderQueue();
  }

  function inkdayScanForPreRender() {
    const modal = document.getElementById('shopModal');
    if (!modal) return;
    const selectors = '.td-thumb-frame > svg, .lx-preview-frame > svg';
    const sources = modal.querySelectorAll(selectors);
    for (let i = 0; i < sources.length; i++) {
      inkdayQueueSourceSvg(sources[i]);
    }
  }

  function scheduleInkdayPreRender() {
    if (inkdayScanQueued) return;
    inkdayScanQueued = true;
    const requestFrame = window.requestAnimationFrame || function (callback) { return window.setTimeout(callback, 16); };
    requestFrame(function () {
      inkdayScanQueued = false;
      inkdayScanForPreRender();
    });
  }

  function bindInkdayPreRenderObservers() {
    const modal = document.getElementById('shopModal');
    if (modal && !inkdayShopObserver && typeof MutationObserver !== 'undefined') {
      inkdayShopObserver = new MutationObserver(function () {
        scheduleInkdayPreRender();
      });
      inkdayShopObserver.observe(modal, { childList: true, subtree: true });
    }
    if (!inkdayThemeObserver && typeof MutationObserver !== 'undefined') {
      inkdayThemeObserver = new MutationObserver(function () {
        scheduleInkdayPreRender();
      });
      inkdayThemeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme']
      });
      if (document.body) {
        inkdayThemeObserver.observe(document.body, {
          attributes: true,
          attributeFilter: ['class', 'style', 'data-theme']
        });
      }
    }
  }

  // Hook the existing public render functions; all game state and shop logic stay intact.
  if (typeof window.renderShop === 'function' && !window.__INKDAY_RENDER_CACHE_HOOKED) {
    const originalRenderShopForInkdayCache = window.renderShop;
    window.renderShop = function () {
      const result = originalRenderShopForInkdayCache.apply(this, arguments);
      scheduleInkdayPreRender();
      return result;
    };
    window.__INKDAY_RENDER_CACHE_HOOKED = true;
  }

  window.addEventListener('resize', scheduleInkdayPreRender, { passive: true });
  window.addEventListener('orientationchange', scheduleInkdayPreRender, { passive: true });
  bindInkdayPreRenderObservers();

  /* -------------------------------------------------
     10. KHỞI CHẠY LẦN ĐẦU
     ------------------------------------------------- */
  ensureUnifiedState();
  selectedMascotTab = getActiveMascotType();
  paintAllCoinDisplays();
  window.renderAll();
  scheduleInkdayPreRender();
  resetExpressionCycle();

  setTimeout(() => {
    renameShopDockButton();
    const oldBar = document.getElementById('mascotSwitchRow');
    if (oldBar) oldBar.remove();
    if (state.khoDo.idleEnabled && getActiveMascotType() !== 'swan') {
      triggerIdleAction('eat');
      nextIdlePhase = 'dance';
    }
  }, 4000);
})();
