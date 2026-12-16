/* =====================================================================
   INKDAY ADD-ON 2 (v2.0): LAYOUT 2 CỘT LAPTOP + SPARKLE STUDIO MOBILE & PC
   Nâng cấp toàn diện desktop-sparkle-addon.js:
   - Giữ nguyên 100% bố cục 2 cột Bento trên Laptop/iPad ngang (>= 860px)
   - Tích hợp trọn bộ tính năng thú vị cho CẢ ĐIỆN THOẠI & LAPTOP:
     1. 5 Bộ cọ hiệu ứng Blink (Sao vẽ tay / Theo Mùa / Pixel 8-bit / Kẹo Pastel / Tarot)
        + tự đồng bộ màu sắc Theme, Mùa (seasons-addon) và chế độ Pixel (pixel.js)
     2. Chạm & lướt tay ra vệt sao trên điện thoại (Touch Sparkle Trail)
     3. Ấn giữ vùng trống 0.45s tụ lực bùng nổ "Pháo hoa cảm xúc" (có rung nhẹ haptic)
     4. Combo Click / Tick việc liên tiếp (x3, x5, x10 FEVER!) + Siêu nổ sao khi tick Task
     5. Vuốt ngang trên điện thoại để chuyển Ngày trước / Ngày sau (kèm nhãn báo ngày mượt)
     6. Chế độ Tập Trung (Focus Mode - phím F hoặc bật trong menu ✨) dùng được trên cả PC & Mobile
     7. Nút cuộn nhanh lên đầu trang mini + Phím tắt Laptop (N, T, F, B, ←, →, Esc)
   - Chuẩn ES2017 sạch 100% cho Safari iOS, chống nạp trùng, giới hạn DOM mượt 60fps.
   ===================================================================== */
(function () {
  'use strict';

  if (window.__INKDAY_DESKTOP_SPARKLE_LOADED__) return;
  if (!document.querySelector('.app-shell')) return;
  window.__INKDAY_DESKTOP_SPARKLE_LOADED__ = true;

  /* -------------------------------------------------
     1. LƯU TRỮ CẤU HÌNH AN TOÀN (GIỮ TƯƠNG THÍCH KEY CŨ)
     ------------------------------------------------- */
  var BLINK_STORAGE_KEY = 'inkday_blink_mode';
  var PREFS_STORAGE_KEY = 'inkday_sparkle_prefs_v2';
  var VALID_BLINK_MODES = ['full', 'click', 'off'];
  var VALID_BRUSHES = ['classic', 'season', 'pixel', 'kawaii', 'tarot'];

  var BRUSH_META = {
    classic: { label: 'Sao vẽ tay', icon: '✨' },
    season:  { label: 'Theo Mùa',   icon: '🌸' },
    pixel:   { label: 'Pixel 8-bit', icon: '👾' },
    kawaii:  { label: 'Kẹo Pastel', icon: '💖' },
    tarot:   { label: 'Tarot Đêm',  icon: '🔮' }
  };

  function loadPrefs() {
    var def = {
      mode: 'full',       // 'full' | 'click' | 'off'
      brush: 'classic',   // 'classic' | 'season' | 'pixel' | 'kawaii' | 'tarot'
      swipeDay: true,     // Vuốt ngang đổi ngày trên điện thoại
      holdBurst: true,    // Ấn giữ vùng trống tụ lực pháo hoa
      comboFx: true       // Hiệu ứng Combo & nổ sao khi tick việc
    };
    try {
      var legacyMode = localStorage.getItem(BLINK_STORAGE_KEY);
      if (VALID_BLINK_MODES.indexOf(legacyMode) !== -1) def.mode = legacyMode;
      var raw = localStorage.getItem(PREFS_STORAGE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          if (VALID_BLINK_MODES.indexOf(p.mode) !== -1) def.mode = p.mode;
          if (VALID_BRUSHES.indexOf(p.brush) !== -1) def.brush = p.brush;
          if (typeof p.swipeDay === 'boolean') def.swipeDay = p.swipeDay;
          if (typeof p.holdBurst === 'boolean') def.holdBurst = p.holdBurst;
          if (typeof p.comboFx === 'boolean') def.comboFx = p.comboFx;
        }
      }
    } catch (_) {}
    return def;
  }

  var prefs = loadPrefs();
  var focusMode = false;

  function savePrefs() {
    try {
      localStorage.setItem(BLINK_STORAGE_KEY, prefs.mode);
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function safeToast(msg) {
    try {
      if (typeof window.showToast === 'function') window.showToast(msg);
      else if (typeof showToast === 'function') showToast(msg);
    } catch (_) {}
  }

  function safeVibrate(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (_) {}
  }

  function safePlaySound(kind) {
    try {
      if (typeof window.playSound === 'function') window.playSound(kind);
    } catch (_) {}
  }

  /* -------------------------------------------------
     2. TIÊM CSS RESPONSIVE LAPTOP, MOBILE & HIỆU ỨNG BLINK V2
     ------------------------------------------------- */
  if (!document.getElementById('inkdayDesktopSparkleCss')) {
    var styleEl = document.createElement('style');
    styleEl.id = 'inkdayDesktopSparkleCss';
    styleEl.textContent = `
      /* Mặc định Mobile: giữ nguyên cấu trúc dọc mượt mà */
      .desktop-top-row,
      .desktop-workspace,
      .desktop-col-left,
      .desktop-col-right {
        display: block;
      }

      .desktop-shortcut-hint {
        display: none;
      }

      /* Mobile Top Bar: giữ nút Blink nhỏ gọn, không đẩy tràn nút khác */
      @media (max-width: 560px) {
        #btnBlinkToggle {
          width: 34px !important;
          height: 34px !important;
          padding: 0 !important;
          font-size: 15px !important;
        }
      }

      /* ============ GIAO DIỆN LAPTOP / IPAD NGANG (>= 860px) ============ */
      @media (min-width: 860px) {
        .app-shell {
          max-width: 1120px;
          padding: 24px 32px 115px;
        }

        .desktop-top-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px 16px;
          margin-bottom: 20px;
        }

        .desktop-top-row .top-bar {
          display: contents;
        }

        .desktop-top-row .brand-box {
          order: 1;
          flex-shrink: 0;
        }

        .desktop-top-row .control-strip {
          order: 2;
          margin-bottom: 0;
          flex: 1 1 360px;
          min-width: 0;
          max-width: 680px;
          padding: 9px 16px;
        }

        .desktop-top-row .top-actions {
          order: 3;
          flex-shrink: 0;
          gap: 8px;
        }

        /* Bố cục Dashboard 2 cột Bento */
        .desktop-workspace {
          display: grid;
          grid-template-columns: minmax(330px, 390px) minmax(0, 1fr);
          gap: 24px;
          align-items: start;
          transition: grid-template-columns 0.25s ease;
        }

        .desktop-col-left {
          position: sticky;
          top: 20px;
        }

        .desktop-col-right {
          min-width: 0;
        }

        .mascot-card {
          padding: 16px 18px;
          margin-bottom: 18px;
        }

        .bunny-stage {
          width: 96px;
          height: 96px;
        }

        .bunny-svg {
          width: 86px;
          height: 86px;
        }

        .calendar-card {
          padding: 18px;
          margin-bottom: 14px;
        }

        .cal-grid {
          gap: 6px;
        }

        .cal-cell {
          padding: 5px 2px;
        }

        .day-section-head {
          margin-bottom: 12px;
        }

        .day-heading {
          font-size: 24px;
          padding: 6px 16px;
        }

        .energy-bar-card {
          padding: 12px 16px;
          margin-bottom: 16px;
        }

        .task-list {
          gap: 14px;
        }

        .task-card {
          padding: 15px 18px;
        }

        .task-card:hover {
          transform: translate(-2px, -2px);
          box-shadow: 6px 6px 0px var(--shadow-color);
        }

        .sketch-btn:hover {
          transform: translate(-1.5px, -1.5px);
          box-shadow: 4px 4px 0px var(--shadow-color);
        }

        .sketch-btn:active {
          transform: translate(2px, 2px);
          box-shadow: 0.5px 0.5px 0px var(--shadow-color);
        }

        /* Thanh phím tắt gọn cho Laptop */
        .desktop-shortcut-hint {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px 10px;
          flex-wrap: wrap;
          font-family: var(--font-hand);
          font-size: 11.5px;
          color: var(--ink-muted);
          padding: 8px 11px;
          background: var(--surface);
          border: 2px dashed var(--dot-color);
          border-radius: 16px;
        }

        .kbd-chip {
          display: inline-block;
          padding: 1px 5px;
          font-size: 10.5px;
          font-weight: 700;
          color: var(--ink);
          background: var(--surface-soft);
          border: 1.5px solid var(--ink);
          border-radius: 6px;
          box-shadow: 1.5px 1.5px 0px var(--shadow-color);
        }

        .bottom-dock {
          max-width: 500px;
          bottom: 18px;
          padding: 9px 14px;
        }

        .modal-backdrop {
          align-items: center;
          padding: 24px;
        }

        .modal-sheet {
          max-width: 540px;
          padding: 22px 24px;
        }

        .shop-grid {
          grid-template-columns: repeat(3, 1fr);
        }

        /* Chế độ Tập Trung (Focus Mode) trên Laptop */
        html.ink-focus-mode .desktop-workspace {
          grid-template-columns: minmax(0, 740px);
          justify-content: center;
        }
        html.ink-focus-mode .desktop-col-left {
          display: none !important;
        }
      }

      /* Chế độ Tập Trung (Focus Mode) trên Điện thoại */
      @media (max-width: 859px) {
        html.ink-focus-mode .desktop-col-left {
          display: none !important;
        }
        html.ink-focus-mode .control-strip {
          display: none !important;
        }
      }

      /* Màn hình Laptop lớn (>= 1240px) */
      @media (min-width: 1240px) {
        .app-shell {
          max-width: 1200px;
        }
        .desktop-workspace {
          grid-template-columns: 440px minmax(0, 1fr);
          gap: 28px;
        }
      }

      /* Thanh báo đang bật Focus Mode */
      #inkFocusBanner {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        margin-bottom: 12px;
        border: 2px dashed var(--accent-1);
        border-radius: 14px;
        background: var(--surface-soft);
        font-family: var(--font-hand);
        font-size: 12.5px;
        font-weight: 700;
        color: var(--ink);
      }
      html.ink-focus-mode #inkFocusBanner {
        display: flex;
      }

      /* ============ MENU POPOVER SPARKLE STUDIO (DÙNG CHUNG PC & MOBILE) ============ */
      #sparklePopover {
        position: fixed;
        top: calc(56px + env(safe-area-inset-top));
        right: 12px;
        width: min(300px, calc(100vw - 24px));
        background: var(--surface, #FFFDF7);
        color: var(--ink, #221A26);
        border: 2.5px solid var(--ink, #221A26);
        border-radius: 18px;
        box-shadow: 5px 5px 0px var(--shadow-color, #221A26);
        padding: 12px;
        z-index: 10045;
        display: none;
        font-family: var(--font-hand, sans-serif);
        box-sizing: border-box;
      }
      #sparklePopover.open {
        display: block;
        animation: spPopIn 0.18s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      [data-theme="electric-tundra"] #sparklePopover {
        border-color: #00FFFF;
      }
      @keyframes spPopIn {
        0% { opacity: 0; transform: translateY(-6px) scale(0.95); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      .sp-pop-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 7px;
        margin-bottom: 8px;
        border-bottom: 2px dashed var(--dot-color, rgba(34,26,38,0.22));
        font-size: 13.5px;
        font-weight: 800;
      }
      .sp-pop-close {
        width: 24px;
        height: 24px;
        border-radius: 8px;
        border: 1.6px solid var(--ink);
        background: var(--surface-soft);
        color: var(--ink);
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .sp-pop-label {
        font-size: 11px;
        font-weight: 700;
        color: var(--ink-muted);
        margin: 7px 0 4px;
      }
      .sp-chip-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .sp-chip {
        font-family: var(--font-hand);
        font-size: 11.5px;
        font-weight: 700;
        padding: 4px 8px;
        border-radius: 10px;
        border: 1.8px solid var(--ink);
        background: var(--surface-soft);
        color: var(--ink);
        cursor: pointer;
        transition: transform 0.12s ease;
      }
      .sp-chip:active { transform: scale(0.94); }
      .sp-chip.active {
        background: var(--accent-3, #FFF099);
        color: var(--badge-text, #221A26);
        box-shadow: 2px 2px 0px var(--shadow-color);
      }
      .sp-toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
        font-weight: 700;
        padding: 5px 0;
      }
      .sp-switch {
        min-width: 48px;
        padding: 3px 8px;
        border-radius: 9px;
        border: 1.8px solid var(--ink);
        background: var(--surface-soft);
        color: var(--ink);
        font-family: var(--font-hand);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .sp-switch.on {
        background: var(--accent-1);
        color: var(--btn-text, #FFFFFF);
        box-shadow: 1.5px 1.5px 0px var(--shadow-color);
      }

      /* ============ PILL BÁO CHUYỂN NGÀY & NÚT LÊN ĐẦU TRANG (MOBILE + PC) ============ */
      #sparkleSwipePill {
        position: fixed;
        top: calc(64px + env(safe-area-inset-top));
        left: 50%;
        transform: translateX(-50%) scale(0.9);
        background: var(--surface, #FFFDF7);
        color: var(--ink, #221A26);
        border: 2.2px solid var(--ink);
        border-radius: 999px;
        padding: 5px 14px;
        font-family: var(--font-hand);
        font-size: 12.5px;
        font-weight: 800;
        box-shadow: 3px 3px 0px var(--shadow-color);
        z-index: 9995;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      #sparkleSwipePill.show {
        opacity: 1;
        transform: translateX(-50%) scale(1);
      }

      #inkBackTopBtn {
        position: fixed;
        left: 12px;
        bottom: calc(88px + env(safe-area-inset-bottom));
        width: 38px;
        height: 38px;
        border-radius: 13px;
        border: 2px solid var(--ink);
        background: var(--surface-soft);
        color: var(--ink);
        font-family: var(--font-hand);
        font-size: 16px;
        font-weight: 800;
        box-shadow: 2.5px 2.5px 0px var(--shadow-color);
        cursor: pointer;
        z-index: 42;
        opacity: 0;
        pointer-events: none;
        transform: translateY(10px) scale(0.9);
        transition: opacity 0.2s ease, transform 0.2s ease;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      #inkBackTopBtn.show {
        opacity: 1;
        pointer-events: auto;
        transform: translateY(0) scale(1);
      }
      #inkBackTopBtn:active {
        transform: scale(0.92);
      }

      /* ============ LỚP HIỆU ỨNG BLINK BLINK V2 ============ */
      #blinkLayer {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9999;
        overflow: hidden;
      }

      .blink-spark {
        position: fixed;
        left: 0;
        top: 0;
        pointer-events: none;
        will-change: transform, opacity;
        animation: blinkTwinkle var(--dur, 680ms) cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      [data-theme="electric-tundra"] .blink-spark {
        filter: drop-shadow(0 0 6px var(--accent-1));
      }

      @keyframes blinkTwinkle {
        0% {
          opacity: 0;
          transform: translate(-50%, -50%) translate(0px, 0px) scale(0.2) rotate(0deg);
        }
        22% {
          opacity: 1;
          transform: translate(-50%, -50%) translate(calc(var(--dx) * 0.45), calc(var(--dy) * 0.45)) scale(1.22) rotate(calc(var(--rot) * 0.4));
        }
        45% {
          opacity: 0.42;
          transform: translate(-50%, -50%) translate(calc(var(--dx) * 0.7), calc(var(--dy) * 0.7)) scale(0.74) rotate(calc(var(--rot) * 0.7));
        }
        68% {
          opacity: 1;
          transform: translate(-50%, -50%) translate(calc(var(--dx) * 0.92), calc(var(--dy) * 0.92)) scale(1.08) rotate(var(--rot));
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -50%) translate(var(--dx), var(--dy)) scale(0.15) rotate(calc(var(--rot) * 1.2));
        }
      }

      .blink-ring {
        position: fixed;
        left: 0;
        top: 0;
        width: 24px;
        height: 24px;
        border-radius: 54% 46% 52% 48% / 48% 55% 45% 52%;
        border: 2.4px dashed var(--accent-1);
        pointer-events: none;
        will-change: transform, opacity;
        animation: blinkRingPop 460ms ease-out forwards;
      }

      [data-theme="electric-tundra"] .blink-ring {
        border-color: #00FFFF;
        box-shadow: 0 0 10px rgba(0, 255, 255, 0.55);
      }

      @keyframes blinkRingPop {
        0% {
          opacity: 0.95;
          transform: translate(-50%, -50%) scale(0.4) rotate(0deg);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -50%) scale(2.45) rotate(35deg);
        }
      }

      .blink-trail {
        position: fixed;
        left: 0;
        top: 0;
        pointer-events: none;
        will-change: transform, opacity;
        animation: blinkTrailFade 600ms ease-out forwards;
      }

      @keyframes blinkTrailFade {
        0% {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.3) rotate(0deg);
        }
        30% {
          opacity: 0.95;
          transform: translate(-50%, -50%) translateY(-4px) scale(1.05) rotate(20deg);
        }
        65% {
          opacity: 0.5;
          transform: translate(-50%, -50%) translateY(-10px) scale(0.8) rotate(48deg);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -50%) translateY(-16px) scale(0.1) rotate(80deg);
        }
      }

      /* Vòng tụ lực khi ấn giữ 0.45s (Hold-to-Charge Aura) */
      .blink-charge-ring {
        position: fixed;
        left: 0;
        top: 0;
        width: 58px;
        height: 58px;
        border-radius: 50%;
        border: 3px solid var(--accent-1);
        background: radial-gradient(circle, rgba(254, 240, 138, 0.32), transparent 68%);
        pointer-events: none;
        transform: translate(-50%, -50%) scale(1.25);
        animation: blinkChargeIn 440ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes blinkChargeIn {
        0% { opacity: 0.25; transform: translate(-50%, -50%) scale(1.35) rotate(0deg); }
        100% { opacity: 1; transform: translate(-50%, -50%) scale(0.38) rotate(140deg); }
      }

      /* Huy hiệu Combo nổi lên khi bấm / tick liên tiếp */
      .blink-combo-badge {
        position: fixed;
        left: 0;
        top: 0;
        pointer-events: none;
        font-family: var(--font-hand, sans-serif);
        font-size: 13px;
        font-weight: 800;
        padding: 2px 9px;
        border-radius: 999px;
        border: 2px solid var(--ink, #221A26);
        background: var(--accent-3, #FEF08A);
        color: var(--badge-text, #221A26);
        box-shadow: 2px 2px 0px var(--shadow-color, #221A26);
        white-space: nowrap;
        will-change: transform, opacity;
        animation: blinkComboPop 880ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .blink-combo-badge.fever {
        background: linear-gradient(135deg, #EC2B7A, #FACC15);
        color: #FFFFFF;
        font-size: 14.5px;
      }
      @keyframes blinkComboPop {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(0.55); }
        22% { opacity: 1; transform: translate(-50%, -95%) scale(1.14); }
        75% { opacity: 1; transform: translate(-50%, -140%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -180%) scale(0.85); }
      }

      /* Đồng bộ chế độ Pixel 8-bit */
      html.px-mode #sparklePopover,
      html.px-mode .sp-pop-close,
      html.px-mode .sp-chip,
      html.px-mode .sp-switch,
      html.px-mode #sparkleSwipePill,
      html.px-mode #inkBackTopBtn,
      html.px-mode #inkFocusBanner,
      html.px-mode .blink-ring,
      html.px-mode .blink-charge-ring,
      html.px-mode .blink-combo-badge,
      html.px-mode .desktop-shortcut-hint,
      html.px-mode .kbd-chip {
        border-radius: 0 !important;
      }
    `;
    document.head.appendChild(styleEl);
  }

  /* -------------------------------------------------
     3. SẮP XẾP BỐ CỤC 2 CỘT + THANH FOCUS + NÚT LÊN ĐẦU TRANG
     ------------------------------------------------- */
  function buildDesktopLayout() {
    var shell = document.querySelector('.app-shell');
    if (!shell || shell.querySelector('.desktop-workspace')) return;

    var topBar = shell.querySelector('.top-bar');
    var controlStrip = shell.querySelector('.control-strip');
    var mascotCard = shell.querySelector('.mascot-card');
    var calendarCard = shell.querySelector('.calendar-card');
    var dayHead = shell.querySelector('.day-section-head');
    var energyCard = shell.querySelector('.energy-bar-card');
    var taskList = shell.querySelector('.task-list');

    if (!topBar || !mascotCard || !taskList) return;

    var topRow = document.createElement('div');
    topRow.className = 'desktop-top-row';
    shell.prepend(topRow);
    topRow.appendChild(topBar);
    if (controlStrip) topRow.appendChild(controlStrip);

    var workspace = document.createElement('div');
    workspace.className = 'desktop-workspace';

    var colLeft = document.createElement('div');
    colLeft.className = 'desktop-col-left';
    colLeft.appendChild(mascotCard);
    if (calendarCard) colLeft.appendChild(calendarCard);

    var hintBox = document.createElement('div');
    hintBox.className = 'desktop-shortcut-hint';
    hintBox.innerHTML =
      '<span><span class="kbd-chip">N</span> Thêm</span>' +
      '<span><span class="kbd-chip">←</span><span class="kbd-chip">→</span> Ngày</span>' +
      '<span><span class="kbd-chip">T</span> Hôm nay</span>' +
      '<span><span class="kbd-chip">F</span> Tập trung</span>' +
      '<span><span class="kbd-chip">B</span> Blink</span>';
    colLeft.appendChild(hintBox);

    var colRight = document.createElement('div');
    colRight.className = 'desktop-col-right';

    // Banner thoát nhanh Chế độ Tập trung
    var focusBanner = document.createElement('div');
    focusBanner.id = 'inkFocusBanner';
    focusBanner.innerHTML =
      '<span>🎯 Đang bật Chế độ Tập trung (Ẩn bớt lịch &amp; thẻ linh vật)</span>' +
      '<button type="button" class="sp-chip" id="btnExitFocus">Thoát</button>';
    focusBanner.querySelector('#btnExitFocus').addEventListener('click', function () {
      toggleFocusMode(false);
    });
    colRight.appendChild(focusBanner);

    if (dayHead) colRight.appendChild(dayHead);
    if (energyCard) colRight.appendChild(energyCard);
    colRight.appendChild(taskList);

    workspace.appendChild(colLeft);
    workspace.appendChild(colRight);

    topRow.after(workspace);
  }

  buildDesktopLayout();

  function toggleFocusMode(forceVal) {
    focusMode = typeof forceVal === 'boolean' ? forceVal : !focusMode;
    document.documentElement.classList.toggle('ink-focus-mode', focusMode);
    safePlaySound('tap');
    safeToast(focusMode ? '🎯 Đã bật Chế độ Tập trung — chiến deadline thôi!' : '✨ Đã quay lại giao diện đầy đủ.');
    renderSparklePopover();
  }

  // Nút trượt lên đầu trang mini khi cuộn dài (đặt góc dưới trái, tránh hẳn widget góc phải)
  var backTopBtn = document.getElementById('inkBackTopBtn');
  if (!backTopBtn) {
    backTopBtn = document.createElement('button');
    backTopBtn.type = 'button';
    backTopBtn.id = 'inkBackTopBtn';
    backTopBtn.title = 'Lên đầu trang';
    backTopBtn.setAttribute('aria-label', 'Lên đầu trang');
    backTopBtn.textContent = '↑';
    document.body.appendChild(backTopBtn);

    backTopBtn.addEventListener('click', function () {
      safePlaySound('tap');
      try {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (_) {
        window.scrollTo(0, 0);
      }
    });

    var scrollTick = false;
    window.addEventListener('scroll', function () {
      if (scrollTick) return;
      scrollTick = true;
      window.requestAnimationFrame(function () {
        scrollTick = false;
        var y = window.scrollY || document.documentElement.scrollTop || 0;
        backTopBtn.classList.toggle('show', y > 320);
      });
    }, { passive: true });
  }

  // Pill hiện tên ngày khi vuốt ngang đổi ngày
  var swipePill = document.getElementById('sparkleSwipePill');
  var swipePillTimer = null;
  if (!swipePill) {
    swipePill = document.createElement('div');
    swipePill.id = 'sparkleSwipePill';
    document.body.appendChild(swipePill);
  }
  function showSwipeDayPill(text) {
    swipePill.textContent = text;
    swipePill.classList.add('show');
    clearTimeout(swipePillTimer);
    swipePillTimer = setTimeout(function () {
      swipePill.classList.remove('show');
    }, 1100);
  }

  /* -------------------------------------------------
     4. NÚT ✨ TRÊN TOP BAR & BẢNG POPOVER SPARKLE STUDIO
     ------------------------------------------------- */
  var topActions = document.querySelector('.top-actions');
  var btnBlinkToggle = document.getElementById('btnBlinkToggle');
  var sparklePopover = document.getElementById('sparklePopover');

  if (!sparklePopover) {
    sparklePopover = document.createElement('div');
    sparklePopover.id = 'sparklePopover';
    document.body.appendChild(sparklePopover);
  }

  function updateBlinkBtnUi() {
    if (!btnBlinkToggle) return;
    if (prefs.mode === 'off') {
      btnBlinkToggle.textContent = '✧';
      btnBlinkToggle.title = 'Sparkle Studio (Đang tắt Blink — bấm để mở cài đặt)';
      btnBlinkToggle.style.opacity = '0.55';
    } else {
      var meta = BRUSH_META[prefs.brush] || BRUSH_META.classic;
      btnBlinkToggle.textContent = prefs.mode === 'click' ? '✦' : meta.icon;
      btnBlinkToggle.title = 'Sparkle Studio (' + meta.label + ' — bấm để tùy chỉnh)';
      btnBlinkToggle.style.opacity = '1';
    }
  }

  function renderSparklePopover() {
    if (!sparklePopover) return;
    var modeBtns = [
      { id: 'full', label: '✨ Full (Chạm+Lướt)' },
      { id: 'click', label: '✦ Chỉ khi bấm' },
      { id: 'off', label: '✧ Tắt' }
    ].map(function (m) {
      return '<button type="button" class="sp-chip ' + (prefs.mode === m.id ? 'active' : '') + '" data-sp-mode="' + m.id + '">' + m.label + '</button>';
    }).join('');

    var brushBtns = VALID_BRUSHES.map(function (bid) {
      var b = BRUSH_META[bid];
      return '<button type="button" class="sp-chip ' + (prefs.brush === bid ? 'active' : '') + '" data-sp-brush="' + bid + '">' + b.icon + ' ' + b.label + '</button>';
    }).join('');

    sparklePopover.innerHTML =
      '<div class="sp-pop-head">' +
        '<span>✨ Sparkle Studio</span>' +
        '<button type="button" class="sp-pop-close" id="spCloseBtn" aria-label="Đóng">✕</button>' +
      '</div>' +
      '<div class="sp-pop-label">Chế độ hiệu ứng:</div>' +
      '<div class="sp-chip-grid">' + modeBtns + '</div>' +
      '<div class="sp-pop-label">Bộ cọ Blink Blink (5 kiểu):</div>' +
      '<div class="sp-chip-grid">' + brushBtns + '</div>' +
      '<div style="margin-top:8px; padding-top:6px; border-top:1.5px dashed var(--dot-color, rgba(34,26,38,0.2));">' +
        '<div class="sp-toggle-row">' +
          '<span>🎯 Chế độ Tập trung (Focus)</span>' +
          '<button type="button" class="sp-switch ' + (focusMode ? 'on' : '') + '" id="spToggleFocus">' + (focusMode ? 'BẬT' : 'TẮT') + '</button>' +
        '</div>' +
        '<div class="sp-toggle-row">' +
          '<span>👆 Vuốt ngang đổi ngày (Mobile)</span>' +
          '<button type="button" class="sp-switch ' + (prefs.swipeDay ? 'on' : '') + '" data-sp-flag="swipeDay">' + (prefs.swipeDay ? 'BẬT' : 'TẮT') + '</button>' +
        '</div>' +
        '<div class="sp-toggle-row">' +
          '<span>🎆 Ấn giữ vùng trống tụ lực</span>' +
          '<button type="button" class="sp-switch ' + (prefs.holdBurst ? 'on' : '') + '" data-sp-flag="holdBurst">' + (prefs.holdBurst ? 'BẬT' : 'TẮT') + '</button>' +
        '</div>' +
        '<div class="sp-toggle-row">' +
          '<span>🔥 Hiệu ứng Combo &amp; Tick sao</span>' +
          '<button type="button" class="sp-switch ' + (prefs.comboFx ? 'on' : '') + '" data-sp-flag="comboFx">' + (prefs.comboFx ? 'BẬT' : 'TẮT') + '</button>' +
        '</div>' +
      '</div>';

    sparklePopover.querySelector('#spCloseBtn').addEventListener('click', function () {
      sparklePopover.classList.remove('open');
    });

    sparklePopover.querySelectorAll('[data-sp-mode]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        prefs.mode = btn.getAttribute('data-sp-mode');
        savePrefs();
        updateBlinkBtnUi();
        renderSparklePopover();
        if (prefs.mode !== 'off') spawnBlinkCluster(e.clientX || window.innerWidth - 40, e.clientY || 60, true, 1);
      });
    });

    sparklePopover.querySelectorAll('[data-sp-brush]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        prefs.brush = btn.getAttribute('data-sp-brush');
        if (prefs.mode === 'off') prefs.mode = 'full';
        savePrefs();
        updateBlinkBtnUi();
        renderSparklePopover();
        spawnBlinkCluster(e.clientX || window.innerWidth - 60, e.clientY || 120, true, 1.3);
        safeToast('Đã đổi cọ Blink: ' + BRUSH_META[prefs.brush].icon + ' ' + BRUSH_META[prefs.brush].label);
      });
    });

    sparklePopover.querySelector('#spToggleFocus').addEventListener('click', function () {
      toggleFocusMode();
      sparklePopover.classList.remove('open');
    });

    sparklePopover.querySelectorAll('[data-sp-flag]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var flag = btn.getAttribute('data-sp-flag');
        prefs[flag] = !prefs[flag];
        savePrefs();
        renderSparklePopover();
      });
    });
  }

  if (topActions && !btnBlinkToggle) {
    btnBlinkToggle = document.createElement('button');
    btnBlinkToggle.type = 'button';
    btnBlinkToggle.className = 'sketch-btn icon-pill';
    btnBlinkToggle.id = 'btnBlinkToggle';
    topActions.prepend(btnBlinkToggle);
    updateBlinkBtnUi();

    btnBlinkToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = !sparklePopover.classList.contains('open');
      if (willOpen) {
        renderSparklePopover();
        sparklePopover.classList.add('open');
      } else {
        sparklePopover.classList.remove('open');
      }
      if (prefs.mode !== 'off') {
        var rect = btnBlinkToggle.getBoundingClientRect();
        spawnBlinkCluster(rect.left + rect.width / 2, rect.top + rect.height / 2, true, 1);
      }
    });
  }

  // Bấm ra ngoài để đóng Popover
  document.addEventListener('pointerdown', function (e) {
    if (!sparklePopover || !sparklePopover.classList.contains('open')) return;
    var el = e.target instanceof Element ? e.target : null;
    if (el && (el.closest('#sparklePopover') || el.closest('#btnBlinkToggle'))) return;
    sparklePopover.classList.remove('open');
  }, { passive: true });

  /* -------------------------------------------------
     5. BỘ SINH 5 BỘ CỌ SVG BLINK BLINK (ĐỒNG BỘ PIXEL & 4 MÙA)
     ------------------------------------------------- */
  var blinkLayer = document.getElementById('blinkLayer');
  if (!blinkLayer) {
    blinkLayer = document.createElement('div');
    blinkLayer.id = 'blinkLayer';
    document.body.appendChild(blinkLayer);
  }

  var THEME_COLORS = ['var(--accent-1)', 'var(--accent-2)', 'var(--accent-3)', 'var(--accent-4)', '#FFFFFF'];
  var KAWAII_COLORS = ['#FF77AD', '#FBCFE8', '#BAE6FD', '#FEF08A', '#DDD6FE', '#FFFFFF'];
  var TAROT_COLORS = ['#FACC15', '#C084FC', '#818CF8', '#FEF08A', '#38BDF8'];
  var SEASON_PALETTES = {
    spring: ['#FF9EBB', '#FACC15', '#FFB5CC', '#86EFAC', '#FFFFFF'],
    summer: ['#38BDF8', '#FACC15', '#7DD3FC', '#FB7185', '#FFFFFF'],
    autumn: ['#EA580C', '#FACC15', '#DC2626', '#FDBA74', '#FEF08A'],
    winter: ['#BAE6FD', '#FFFFFF', '#FCD34D', '#93C5FD', '#E0F2FE']
  };

  function getEffectiveBrush() {
    if (prefs.brush === 'pixel') return 'pixel';
    if (prefs.brush === 'classic' && document.documentElement.classList.contains('px-mode')) {
      return 'pixel';
    }
    return prefs.brush;
  }

  function pickColorForBrush(brush) {
    if (brush === 'kawaii') return KAWAII_COLORS[Math.floor(Math.random() * KAWAII_COLORS.length)];
    if (brush === 'tarot') return TAROT_COLORS[Math.floor(Math.random() * TAROT_COLORS.length)];
    if (brush === 'season') {
      var s = document.documentElement.getAttribute('data-season') || 'spring';
      var pal = SEASON_PALETTES[s] || SEASON_PALETTES.spring;
      return pal[Math.floor(Math.random() * pal.length)];
    }
    return THEME_COLORS[Math.floor(Math.random() * THEME_COLORS.length)];
  }

  function createSparkSvg(size, fillColor, brush, idx) {
    // 1. Cọ Pixel 8-bit: dấu cộng & khối vuông sắc cạnh
    if (brush === 'pixel') {
      if (idx % 2 === 0) {
        return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 16 16" fill="none">' +
          '<rect x="6" y="1" width="4" height="14" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.2"/>' +
          '<rect x="1" y="6" width="14" height="4" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.2"/>' +
          '<rect x="6" y="6" width="4" height="4" fill="#FFFFFF"/>' +
        '</svg>';
      }
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 12 12" fill="none">' +
        '<rect x="2" y="2" width="8" height="8" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.5"/>' +
      '</svg>';
    }

    // 2. Cọ Kẹo Pastel (Trái tim + Sao kẹo + Bong bóng)
    if (brush === 'kawaii') {
      if (idx % 3 === 0) {
        return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
          '<path d="M12 20.5C12 20.5 3.5 14.5 3.5 8.8C3.5 5.8 5.8 3.8 8.3 3.8C10 3.8 11.4 4.8 12 6.2C12.6 4.8 14 3.8 15.7 3.8C18.2 3.8 20.5 5.8 20.5 8.8C20.5 14.5 12 20.5 12 20.5Z" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>' +
        '</svg>';
      }
      if (idx % 3 === 1) {
        return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
          '<path d="M7 17H17C19.2 17 21 15.3 21 13.2C21 11.3 19.6 9.8 17.8 9.5C17.2 6.9 14.9 5 12.1 5C9 5 6.5 7.4 6.4 10.4C4.5 10.7 3 12.2 3 14.1C3 15.7 4.8 17 7 17Z" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.7" stroke-linejoin="round"/>' +
        '</svg>';
      }
    }

    // 3. Cọ Tarot Huyền Bí (Trăng lưỡi liềm + Thoi pha lê + Sao 4 cánh)
    if (brush === 'tarot') {
      if (idx % 3 === 0) {
        return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
          '<path d="M15.5 3.5A8.5 8.5 0 1 0 20.5 16.5A6.5 6.5 0 1 1 15.5 3.5Z" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>' +
        '</svg>';
      }
      if (idx % 3 === 1) {
        return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
          '<polygon points="12,2 19,12 12,22 5,12" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>' +
        '</svg>';
      }
    }

    // 4. Cọ Theo Mùa (Bắt đúng data-season: Cánh hoa Xuân / Bong bóng Hạ / Lá Thu / Bông tuyết Đông)
    if (brush === 'season') {
      var season = document.documentElement.getAttribute('data-season') || 'spring';
      if (season === 'spring' && idx % 2 === 0) {
        return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
          '<path d="M12 3C16.5 6 17.5 15 12 21C6.5 15 7.5 6 12 3Z" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.7"/>' +
        '</svg>';
      }
      if (season === 'summer' && idx % 2 === 0) {
        return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
          '<circle cx="12" cy="12" r="8" fill="' + fillColor + '" fill-opacity="0.55" stroke="var(--ink)" stroke-width="1.7"/>' +
          '<circle cx="9" cy="9" r="2.2" fill="#FFFFFF"/>' +
        '</svg>';
      }
      if (season === 'autumn' && idx % 2 === 0) {
        return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
          '<path d="M12 2L14.4 7.5L20 6.5L16.5 11.5L20 15.5L14 15.2L12 21L10 15.2L4 15.5L7.5 11.5L4 6.5L9.6 7.5Z" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.5" stroke-linejoin="round"/>' +
        '</svg>';
      }
      if (season === 'winter' && idx % 2 === 0) {
        return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
          '<path d="M12 2V22M3.5 7L20.5 17M20.5 7L3.5 17" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M12 2V22M3.5 7L20.5 17M20.5 7L3.5 17" stroke="' + fillColor + '" stroke-width="1.6" stroke-linecap="round"/>' +
        '</svg>';
      }
    }

    // 5. Classic Sao 4 cánh + Chữ thập + Chấm tròn
    var shape = idx === 0 ? 'star4' : (Math.random() > 0.35 ? 'star4' : (Math.random() > 0.5 ? 'cross' : 'dot'));
    if (shape === 'cross') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
        '<path d="M12 3V21M3 12H21" stroke="var(--ink)" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M12 3V21M3 12H21" stroke="' + fillColor + '" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>';
    }
    if (shape === 'dot') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 16 16" fill="none">' +
        '<circle cx="8" cy="8" r="5" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.8"/>' +
      '</svg>';
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
      '<path d="M12 1.5C13 8.4 15.6 11 22.5 12C15.6 13 13 15.6 12 22.5C11 15.6 8.4 13 1.5 12C8.4 11 11 8.4 12 1.5Z" fill="' + fillColor + '" stroke="var(--ink)" stroke-width="1.9" stroke-linejoin="round"/>' +
    '</svg>';
  }

  function spawnBlinkCluster(x, y, isInteractive, powerScale) {
    if (prefs.mode === 'off') return;
    if (blinkLayer.childElementCount > 46) return;

    var power = powerScale || 1;
    var brush = getEffectiveBrush();

    if (isInteractive || power > 1.2) {
      var ring = document.createElement('span');
      ring.className = 'blink-ring';
      ring.style.left = x + 'px';
      ring.style.top = y + 'px';
      blinkLayer.appendChild(ring);
      setTimeout(function () { if (ring.parentNode) ring.remove(); }, 480);
    }

    var baseCount = isInteractive ? 6 : 4;
    var count = Math.min(14, Math.round(baseCount * power));

    for (var i = 0; i < count; i++) {
      var spark = document.createElement('span');
      spark.className = 'blink-spark';

      var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.65;
      var dist = ((isInteractive ? 24 : 16) + Math.random() * (isInteractive ? 28 : 18)) * power;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist - 6 * power;
      var size = Math.round(((isInteractive ? 13 : 10) + Math.floor(Math.random() * 8)) * (power > 1.3 ? 1.15 : 1));
      var rot = Math.floor((Math.random() - 0.5) * 95);
      var dur = 520 + Math.floor(Math.random() * 260);
      var color = pickColorForBrush(brush);

      spark.style.left = x + 'px';
      spark.style.top = y + 'px';
      spark.style.setProperty('--dx', dx.toFixed(1) + 'px');
      spark.style.setProperty('--dy', dy.toFixed(1) + 'px');
      spark.style.setProperty('--rot', rot + 'deg');
      spark.style.setProperty('--dur', dur + 'ms');
      spark.innerHTML = createSparkSvg(size, color, brush, i);

      blinkLayer.appendChild(spark);
      (function (node, ms) {
        setTimeout(function () { if (node.parentNode) node.remove(); }, ms);
      })(spark, dur + 50);
    }
  }

  function spawnComboBadge(x, y, text, isFever) {
    if (!prefs.comboFx || prefs.mode === 'off') return;
    var badge = document.createElement('span');
    badge.className = 'blink-combo-badge' + (isFever ? ' fever' : '');
    badge.textContent = text;
    var safeX = Math.max(60, Math.min((window.innerWidth || 360) - 60, x));
    var safeY = Math.max(70, y - 10);
    badge.style.left = safeX + 'px';
    badge.style.top = safeY + 'px';
    blinkLayer.appendChild(badge);
    setTimeout(function () { if (badge.parentNode) badge.remove(); }, 920);
  }

  /* -------------------------------------------------
     6. TƯƠNG TÁC CHẠM/LƯỚT + COMBO + ẤN GIỮ TỤ LỰC + VUỐT ĐỔI NGÀY
     ------------------------------------------------- */
  var comboCount = 0;
  var lastComboTs = 0;
  var holdTimer = null;
  var holdChargeEl = null;
  var holdStartX = 0;
  var holdStartY = 0;

  var swipeStartX = 0;
  var swipeStartY = 0;
  var swipeStartTs = 0;
  var swipeEligible = false;

  function cancelHoldCharge() {
    clearTimeout(holdTimer);
    holdTimer = null;
    if (holdChargeEl && holdChargeEl.parentNode) {
      holdChargeEl.remove();
    }
    holdChargeEl = null;
  }

  function stepSelectedDate(deltaDays) {
    if (typeof selectedDate !== 'string' || typeof parseDateKey !== 'function' || typeof formatDateKey !== 'function') {
      return false;
    }
    var d = parseDateKey(selectedDate);
    if (!(d instanceof Date) || isNaN(d.getTime())) return false;

    d.setDate(d.getDate() + deltaDays);
    selectedDate = formatDateKey(d);
    if (typeof viewYear !== 'undefined') viewYear = d.getFullYear();
    if (typeof viewMonth !== 'undefined') viewMonth = d.getMonth();
    if (typeof renderAll === 'function') renderAll();

    var label = (deltaDays > 0 ? '→ ' : '← ') + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    showSwipeDayPill(label);
    return true;
  }

  function jumpToToday() {
    if (typeof formatDateKey !== 'function') return false;
    var now = new Date();
    if (typeof selectedDate !== 'undefined') selectedDate = formatDateKey(now);
    if (typeof viewYear !== 'undefined') viewYear = now.getFullYear();
    if (typeof viewMonth !== 'undefined') viewMonth = now.getMonth();
    if (typeof renderAll === 'function') renderAll();
    showSwipeDayPill('✨ Hôm nay (' + now.getDate() + '/' + (now.getMonth() + 1) + ')');
    safePlaySound('check');
    return true;
  }

  document.addEventListener('pointerdown', function (e) {
    var targetEl = e.target instanceof Element ? e.target : null;
    var isPopupOrToggle = Boolean(targetEl && (targetEl.closest('#btnBlinkToggle') || targetEl.closest('#sparklePopover')));

    // 1. Theo dõi vuốt ngang đổi ngày trên điện thoại (chỉ khi chạm vào khu vực Lịch hoặc Danh sách việc, không đang mở modal)
    swipeEligible = false;
    var openModalEl = document.querySelector('.modal-backdrop.open, #sdControlModal.open');
    if (
      prefs.swipeDay &&
      e.pointerType !== 'mouse' &&
      !openModalEl &&
      targetEl &&
      !targetEl.closest('input, textarea, select, button, .control-strip, #sdCornerDock') &&
      targetEl.closest('.desktop-col-right, .calendar-card, .task-list, .day-section-head')
    ) {
      swipeEligible = true;
      swipeStartX = e.clientX;
      swipeStartY = e.clientY;
      swipeStartTs = Date.now();
    }

    if (prefs.mode === 'off' || isPopupOrToggle) return;

    var isTaskCheck = Boolean(targetEl && targetEl.closest('.task-check'));
    var isInteractive = Boolean(
      targetEl && targetEl.closest('button, a, .cal-cell, .task-check, .bunny-stage, .battery-wrap, .theme-dot, .choice-chip, .shop-item, .kd-card')
    );

    // 2. Siêu nổ sao khi Tick xong việc (.task-check)
    if (isTaskCheck && prefs.comboFx) {
      spawnBlinkCluster(e.clientX, e.clientY, true, 1.55);
      safeVibrate(15);
    } else {
      spawnBlinkCluster(e.clientX, e.clientY, isInteractive, 1);
    }

    // 3. Hệ thống Combo khi bấm / tick liên tiếp trong 1.8 giây
    if (prefs.comboFx && isInteractive) {
      var nowTs = Date.now();
      if (nowTs - lastComboTs <= 1800) {
        comboCount += 1;
      } else {
        comboCount = 1;
      }
      lastComboTs = nowTs;

      if (comboCount === 5) {
        spawnComboBadge(e.clientX, e.clientY, '✨ Combo x5!', false);
        spawnBlinkCluster(e.clientX, e.clientY, true, 1.4);
      } else if (comboCount === 10) {
        spawnComboBadge(e.clientX, e.clientY, '🔥 FEVER x10!', true);
        spawnBlinkCluster(e.clientX, e.clientY, true, 1.85);
        safeVibrate([15, 30, 20]);
      } else if (comboCount > 10 && comboCount % 10 === 0) {
        spawnComboBadge(e.clientX, e.clientY, '👑 MAX x' + comboCount + '!', true);
        spawnBlinkCluster(e.clientX, e.clientY, true, 1.9);
        safeVibrate([15, 30, 20]);
      }
    }

    // 4. Ấn giữ 0.45s ở vùng trống = Tụ lực Pháo hoa cảm xúc (PC & Mobile!)
    cancelHoldCharge();
    if (prefs.holdBurst && !isInteractive && !openModalEl && !(targetEl && targetEl.closest('input, textarea, select'))) {
      holdStartX = e.clientX;
      holdStartY = e.clientY;
      holdTimer = setTimeout(function () {
        if (blinkLayer.childElementCount <= 42) {
          holdChargeEl = document.createElement('span');
          holdChargeEl.className = 'blink-charge-ring';
          holdChargeEl.style.left = holdStartX + 'px';
          holdChargeEl.style.top = holdStartY + 'px';
          blinkLayer.appendChild(holdChargeEl);
        }
        holdTimer = setTimeout(function () {
          var hx = holdStartX;
          var hy = holdStartY;
          cancelHoldCharge();
          spawnBlinkCluster(hx, hy, true, 2.0);
          spawnComboBadge(hx, hy, '🎆 Bùng nổ!', true);
          safePlaySound('check');
          safeVibrate([20, 25, 25]);
        }, 420);
      }, 140);
    }
  }, { passive: true });

  // Vệt sao nhẹ khi rê chuột trên Laptop HOẶC lướt ngón tay trên Điện thoại!
  var lastTrailX = -999;
  var lastTrailY = -999;
  document.addEventListener('pointermove', function (e) {
    if (holdTimer) {
      if (Math.hypot(e.clientX - holdStartX, e.clientY - holdStartY) > 16) {
        cancelHoldCharge();
      }
    }

    if (prefs.mode !== 'full') return;
    var isTouchDrag = (e.pointerType === 'touch' || e.pointerType === 'pen');
    var minGap = isTouchDrag ? 52 : 64;
    var dist = Math.hypot(e.clientX - lastTrailX, e.clientY - lastTrailY);
    if (dist < minGap || blinkLayer.childElementCount > 40) return;

    lastTrailX = e.clientX;
    lastTrailY = e.clientY;

    var brush = getEffectiveBrush();
    var trail = document.createElement('span');
    trail.className = 'blink-trail';
    var size = (isTouchDrag ? 10 : 9) + Math.floor(Math.random() * 7);
    var color = pickColorForBrush(brush);
    trail.style.left = (e.clientX + (Math.random() - 0.5) * 14) + 'px';
    trail.style.top = (e.clientY + (Math.random() - 0.5) * 14) + 'px';
    trail.innerHTML = createSparkSvg(size, color, brush, Math.floor(Math.random() * 4));

    blinkLayer.appendChild(trail);
    setTimeout(function () { if (trail.parentNode) trail.remove(); }, 630);
  }, { passive: true });

  document.addEventListener('pointerup', function (e) {
    cancelHoldCharge();
    if (!swipeEligible) return;
    swipeEligible = false;

    var dt = Date.now() - swipeStartTs;
    var dx = e.clientX - swipeStartX;
    var dy = e.clientY - swipeStartY;
    // Chỉ đổi ngày khi vuốt ngang rõ ràng (> 74px, nhanh < 550ms và ít lệch dọc)
    if (dt < 550 && Math.abs(dx) > 74 && Math.abs(dx) > Math.abs(dy) * 1.9) {
      var moved = stepSelectedDate(dx < 0 ? 1 : -1);
      if (moved) {
        safePlaySound('tap');
        safeVibrate(10);
      }
    }
  }, { passive: true });

  document.addEventListener('pointercancel', function () {
    cancelHoldCharge();
    swipeEligible = false;
  }, { passive: true });

  /* -------------------------------------------------
     7. PHÍM TẮT TIỆN DỤNG CHO LAPTOP (CHUẨN ES2017)
     ------------------------------------------------- */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    var activeEl = document.activeElement;
    var activeTag = activeEl ? activeEl.tagName : '';
    var isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(activeTag) !== -1 || Boolean(activeEl && activeEl.isContentEditable);
    var openBackdrop = document.querySelector('.modal-backdrop.open');

    // Esc: đóng popover, thoát modal, hoặc thoát Focus Mode
    if (e.key === 'Escape') {
      if (sparklePopover && sparklePopover.classList.contains('open')) {
        sparklePopover.classList.remove('open');
        return;
      }
      if (openBackdrop) {
        if (typeof closeModal === 'function' && openBackdrop.id) {
          closeModal(openBackdrop.id);
        } else {
          openBackdrop.classList.remove('open');
        }
        return;
      }
      if (focusMode) {
        toggleFocusMode(false);
        return;
      }
    }

    if (isTyping || openBackdrop) return;

    // Phím N: mở nhanh hộp thêm lịch
    if (e.key === 'n' || e.key === 'N') {
      e.preventDefault();
      var addBtn = document.getElementById('btnOpenAdd');
      if (addBtn) addBtn.click();
      return;
    }

    // Phím T: nhảy nhanh về Hôm nay
    if (e.key === 't' || e.key === 'T') {
      e.preventDefault();
      jumpToToday();
      return;
    }

    // Phím F: bật / tắt Chế độ Tập trung (Focus Mode)
    if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleFocusMode();
      return;
    }

    // Phím B: đổi nhanh chế độ Blink Blink
    if (e.key === 'b' || e.key === 'B') {
      e.preventDefault();
      prefs.mode = VALID_BLINK_MODES[(VALID_BLINK_MODES.indexOf(prefs.mode) + 1) % VALID_BLINK_MODES.length];
      savePrefs();
      updateBlinkBtnUi();
      renderSparklePopover();
      var msgMap = {
        full: '✨ Blink Blink: Full (Chạm + Lướt)!',
        click: '✦ Blink Blink: Chỉ khi bấm!',
        off: '✧ Đã tạm tắt Blink Blink.'
      };
      safeToast(msgMap[prefs.mode]);
      return;
    }

    // Mũi tên trái / phải: chuyển nhanh sang ngày trước / sau
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      var stepped = stepSelectedDate(e.key === 'ArrowRight' ? 1 : -1);
      if (stepped) e.preventDefault();
    }
  });

  /* Public API cho các addon khác nếu muốn gọi */
  window.InkDaySparkle = {
    version: '2.0',
    burst: function (x, y, power) {
      spawnBlinkCluster(x, y, true, power || 1.4);
    },
    toggleFocus: toggleFocusMode,
    setBrush: function (brushId) {
      if (VALID_BRUSHES.indexOf(brushId) === -1) return;
      prefs.brush = brushId;
      savePrefs();
      updateBlinkBtnUi();
      renderSparklePopover();
    }
  };
})();
