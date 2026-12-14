/* ============================================================================
   INKDAY PIXEL ENGINE v1.3 (pixel.js — Fix Khít 100% Cột Lịch Thứ/Ngày Mobile + 12 Hoa)
   Chuyển đổi mượt mà giữa 3 chế độ hiển thị:
     1. ✏️ Nét vẽ gốc (sketch)      — Giữ nguyên 100% giao diện vẽ tay InkDay
     2. 👾 Pixel 100% Tủ Đồ (auto)  — Hướng 1: Ép pixel toàn bộ SVG (100% đồ mặc + hoa)
     3. 🐾 Pixel Tamagotchi (tama)  — Hướng 2: Sprite vẽ tay từng ô vuông sắc nét + LCD

   CẤU TRÚC FILE (dễ tìm chỗ sửa bằng Ctrl + F):
     PHẦN 1: Cấu hình mặc định & lưu trạng thái (localStorage)
     PHẦN 2: Nạp Font Pixel tiếng Việt (VT323 + Chakra Petch) & CSS toàn app
     PHẦN 3: Âm thanh Chiptune 8-bit (bọc playSound an toàn, tắt được)
     PHẦN 4: HƯỚNG 1 — Bộ ép Pixel tự động qua Offscreen Canvas (100% tủ đồ)
     PHẦN 5: HƯỚNG 2 — Kho Sprite Pixel Art vẽ tay (3 bé + 10 phụ kiện + 12 hoa)
     PHẦN 6: Hiệu ứng màn hình CRT cổ điển & bụi vuông 8-bit khi chạm
     PHẦN 7: Nút chuyển chế độ trên Top Bar & bảng điều khiển Pixel Studio
     PHẦN 8: Khởi chạy, đồng bộ tự động & API điều khiển (window.InkDayPixel)
   ============================================================================ */
(function () {
  'use strict';

  /* ==========================================================================
     PHẦN 1: CẤU HÌNH MẶC ĐỊNH & LƯU TRẠNG THÁI
     ========================================================================== */
  const PX_CFG_KEY = 'inkday_pixel_cfg_v1';
  const DISPLAY_FLOWER_KEY = 'inkday_display_flower_v1';

  const DEFAULT_CFG = {
    mode: 'sketch',      // 'sketch' | 'auto' | 'tamagotchi'
    autoRes: 48,         // Độ mịn Hướng 1: 36 (Siêu Retro) | 48 (Cân bằng) | 60 (Sắc nét)
    sfx8bit: true,       // Âm thanh Chiptune 8-bit khi ở chế độ Pixel
    crt: false,          // Sọc màn hình CRT cổ điển siêu nhẹ
    sparks: true,        // Bụi ô vuông 8-bit khi click/chạm
    fullRetroFont: false // true = VT323 toàn tập | false = VT323 tiêu đề + Chakra Petch chữ nhỏ
  };

  function loadCfg() {
    try {
      const raw = localStorage.getItem(PX_CFG_KEY);
      if (!raw) return { ...DEFAULT_CFG };
      const parsed = JSON.parse(raw);
      const merged = { ...DEFAULT_CFG, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
      if (!['sketch', 'auto', 'tamagotchi'].includes(merged.mode)) merged.mode = 'sketch';
      if (![36, 48, 60].includes(Number(merged.autoRes))) merged.autoRes = 48;
      return merged;
    } catch {
      return { ...DEFAULT_CFG };
    }
  }

  let cfg = loadCfg();

  function saveCfg() {
    try {
      localStorage.setItem(PX_CFG_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function isPixelActive() {
    return cfg.mode === 'auto' || cfg.mode === 'tamagotchi';
  }

  /* ==========================================================================
     PHẦN 2: NẠP FONT PIXEL TIẾNG VIỆT & CSS TOÀN APP (KHÓA TRONG html.px-mode)
     ========================================================================== */
  function injectPixelFonts() {
    if (document.getElementById('px-google-fonts')) return;
    const link = document.createElement('link');
    link.id = 'px-google-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=VT323&display=swap';
    document.head.appendChild(link);
  }

  function injectPixelStyles() {
    if (document.getElementById('px-engine-styles')) return;
    const style = document.createElement('style');
    style.id = 'px-engine-styles';
    style.textContent = `
      /* === NÚT CHUYỂN CHẾ ĐỘ TRÊN TOP BAR (HIỆN Ở CẢ 3 CHẾ ĐỘ) === */
      #pxModeBtn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 36px;
        padding: 0 11px;
        border-radius: 999px;
        border: 2px solid var(--ink, #221A26);
        background: var(--surface-soft, #FFF2F8);
        color: var(--ink, #221A26);
        font-family: var(--font-hand, 'Mali', cursive);
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 2px 2px 0px var(--shadow-color, #221A26);
        white-space: nowrap;
        flex-shrink: 0;
        transition: transform 0.12s ease, box-shadow 0.12s ease;
      }
      #pxModeBtn:hover {
        transform: translateY(-1px);
      }
      #pxModeBtn:active {
        transform: translate(1.5px, 1.5px);
        box-shadow: none;
      }
      html.px-mode #pxModeBtn {
        border-radius: 0 !important;
        background: var(--accent-3, #FFF099) !important;
        color: var(--badge-text, #221A26) !important;
        font-family: 'VT323', monospace !important;
        font-size: 18px !important;
        letter-spacing: 0.4px;
        padding: 0 10px !important;
      }
      [data-theme="electric-tundra"] #pxModeBtn {
        border-color: #00FFFF;
        box-shadow: 2px 2px 0px rgba(0, 255, 255, 0.55);
      }
      [data-theme="ink-cream"] #pxModeBtn {
        border-color: #E5C169;
        box-shadow: 2px 2px 0px rgba(229, 193, 105, 0.55);
      }

      /* === LỚP HIỂN THỊ PIXEL TRÊN KHUNG LINH VẬT (#bunnyStage) === */
      #bunnyStage {
        position: relative;
      }
      #pxMascotLayer {
        display: none;
        position: absolute;
        inset: 0;
        pointer-events: none;
        align-items: center;
        justify-content: center;
        z-index: 4;
        overflow: hidden;
      }
      html.px-mode #pxMascotLayer {
        display: flex;
      }
      html.px-mode #bunnySvgHost {
        opacity: 0 !important;
      }
      html.px-mode #bunnySvgHost.px-fallback-visible {
        opacity: 1 !important;
      }

      /* Hướng 1: Canvas ép pixel sắc nét */
      #pxAutoCanvas {
        width: 96%;
        height: 96%;
        image-rendering: pixelated;
        image-rendering: crisp-edges;
        animation: pxStepHop 0.9s steps(2, end) infinite;
      }
      @keyframes pxStepHop {
        0% { transform: translateY(0px); }
        100% { transform: translateY(-3px); }
      }

      /* Hướng 2: Khung Tamagotchi LCD cầm tay */
      html.px-tama #bunnyStage {
        background:
          linear-gradient(rgba(34, 26, 38, 0.055) 1px, transparent 1px),
          linear-gradient(90deg, rgba(34, 26, 38, 0.055) 1px, transparent 1px),
          linear-gradient(160deg, #E8F5E9 0%, #D9F2E6 100%) !important;
        background-size: 6px 6px, 6px 6px, 100% 100% !important;
        box-shadow: inset 0 0 0 3px var(--ink, #221A26), 3px 3px 0px var(--shadow-color, #221A26) !important;
      }
      html.px-tama[data-theme="electric-tundra"] #bunnyStage,
      html.px-tama [data-theme="electric-tundra"] #bunnyStage {
        background:
          linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px),
          linear-gradient(160deg, #091326 0%, #10243E 100%) !important;
        background-size: 6px 6px, 6px 6px, 100% 100% !important;
      }
      html.px-tama[data-theme="ink-cream"] #bunnyStage,
      html.px-tama [data-theme="ink-cream"] #bunnyStage {
        background:
          linear-gradient(rgba(229, 193, 105, 0.11) 1px, transparent 1px),
          linear-gradient(90deg, rgba(229, 193, 105, 0.11) 1px, transparent 1px),
          linear-gradient(160deg, #101B33 0%, #1B2C4D 100%) !important;
        background-size: 6px 6px, 6px 6px, 100% 100% !important;
      }
      .px-tama-svg {
        width: 92%;
        height: 92%;
        shape-rendering: crispEdges;
        image-rendering: pixelated;
      }
      .px-tama-corner {
        position: absolute;
        width: 4px;
        height: 4px;
        background: var(--ink, #221A26);
        opacity: 0.45;
        z-index: 5;
      }
      .px-tama-corner.tl { top: 4px; left: 4px; }
      .px-tama-corner.tr { top: 4px; right: 4px; }
      .px-tama-corner.bl { bottom: 4px; left: 4px; }
      .px-tama-corner.br { bottom: 4px; right: 4px; }

      .px-tama-mood-pop {
        position: absolute;
        top: 3px;
        right: 5px;
        font-family: 'VT323', monospace;
        font-size: 16px;
        line-height: 1;
        color: #EC2B7A;
        text-shadow: 1px 1px 0 #FFFFFF;
        z-index: 6;
        animation: pxMoodBlink 0.9s steps(2, end) infinite;
      }
      @keyframes pxMoodBlink {
        0% { transform: translateY(0); }
        100% { transform: translateY(-2px); }
      }

      /* Bình hoa cạnh linh vật ở chế độ Pixel */
      html.px-mode #ghMascotVase {
        filter: drop-shadow(2px 2px 0px var(--ink, #221A26)) !important;
      }
      html.px-mode #ghMascotVase canvas,
      html.px-mode #ghMascotVase .px-flower-svg {
        width: 100%;
        height: 100%;
        image-rendering: pixelated;
        shape-rendering: crispEdges;
      }

      /* ==============================================================
         TOÀN BỘ GIAO DIỆN 8-BIT PIXEL (CHỈ KÍCH HOẠT KHI CÓ html.px-mode)
         ============================================================== */
      html.px-mode {
        --font-hand: 'VT323', 'Chakra Petch', monospace;
        --font-body: 'Chakra Petch', 'VT323', monospace;
      }
      html.px-mode.px-full-retro {
        --font-body: 'VT323', monospace;
      }

      html.px-mode body {
        font-family: var(--font-body) !important;
        background-image:
          linear-gradient(rgba(34, 26, 38, 0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(34, 26, 38, 0.06) 1px, transparent 1px) !important;
        background-size: 16px 16px !important;
        image-rendering: pixelated;
      }
      html.px-mode[data-theme="electric-tundra"] body,
      html.px-mode body[data-theme="electric-tundra"] {
        background-image:
          linear-gradient(rgba(0, 255, 255, 0.09) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 255, 255, 0.09) 1px, transparent 1px) !important;
        background-size: 16px 16px !important;
      }
      html.px-mode[data-theme="ink-cream"] body,
      html.px-mode body[data-theme="ink-cream"] {
        background-image:
          linear-gradient(rgba(229, 193, 105, 0.09) 1px, transparent 1px),
          linear-gradient(90deg, rgba(229, 193, 105, 0.09) 1px, transparent 1px) !important;
        background-size: 16px 16px !important;
      }

      /* Ép vuông 8-bit toàn bộ khung, thẻ, nút, input, modal */
      html.px-mode .sketch-card,
      html.px-mode .sketch-btn,
      html.px-mode .sketch-input,
      html.px-mode .choice-chip,
      html.px-mode .icon-pill,
      html.px-mode .stat-pill,
      html.px-mode .badge,
      html.px-mode .mascot-speech,
      html.px-mode .speech-bubble,
      html.px-mode .calendar-card,
      html.px-mode .cal-day,
      html.px-mode .day-cell,
      html.px-mode .task-item,
      html.px-mode .task-card,
      html.px-mode .task-check,
      html.px-mode .bottom-dock,
      html.px-mode .modal-sheet,
      html.px-mode .shop-item,
      html.px-mode .shop-tab-btn,
      html.px-mode .shop-filter-chip,
      html.px-mode .lx-boutique-banner,
      html.px-mode .lx-preview-frame,
      html.px-mode .lx-rarity-pill,
      html.px-mode #inkdayUtilityTray,
      html.px-mode .tidy-toggle-btn,
      html.px-mode .tidy-adopted-btn,
      html.px-mode #inkdayCountdownBox,
      html.px-mode .cd-card,
      html.px-mode .cd-mini-btn,
      html.px-mode .cd-badge,
      html.px-mode .pz-modal,
      html.px-mode .pz-card,
      html.px-mode .pz-btn,
      html.px-mode .pz-tab,
      html.px-mode .pz-close,
      html.px-mode .pz-coin-pill,
      html.px-mode .pz-bond-box,
      html.px-mode .pz-pet-avatar,
      html.px-mode .pz-fav-tag,
      html.px-mode .pz-buff-pill,
      html.px-mode .pz-tarot-table,
      html.px-mode .pz-tarot-subtabs button,
      html.px-mode .pz-tcard-face,
      html.px-mode .pz-tcard-back,
      html.px-mode .pz-album-slot,
      html.px-mode .pz-pot-card,
      html.px-mode .gh-jar,
      html.px-mode .gh-jar-art,
      html.px-mode .gh-count,
      html.px-mode .gh-sheet,
      html.px-mode .gh-stage,
      html.px-mode #bunnyStage,
      html.px-mode .id-dock-btn,
      html.px-mode .id-chip,
      html.px-mode .control-strip,
      html.px-mode .mascot-card,
      html.px-mode .brand-title,
      html.px-mode #toast {
        border-radius: 0 !important;
      }

      /* Giữ riêng các chấm chọn màu Theme vẫn vuông kiểu bảng màu 8-bit siêu gọn */
      html.px-mode .theme-dot {
        border-radius: 0 !important;
        border-width: 2.5px !important;
      }

      /* Đổ bóng cứng chuẩn 8-bit RPG */
      html.px-mode .sketch-card,
      html.px-mode .mascot-card,
      html.px-mode .calendar-card,
      html.px-mode .control-strip,
      html.px-mode #inkdayUtilityTray,
      html.px-mode .pz-modal,
      html.px-mode .modal-sheet {
        border-width: 3px !important;
        box-shadow: 4px 4px 0px var(--shadow-color, #221A26) !important;
      }

      html.px-mode .sketch-btn,
      html.px-mode .pz-btn,
      html.px-mode .tidy-adopted-btn {
        border-width: 2.5px !important;
        box-shadow: 3px 3px 0px var(--shadow-color, #221A26) !important;
        transition: transform 0.06s steps(2, end), box-shadow 0.06s steps(2, end) !important;
      }
      html.px-mode .sketch-btn:active,
      html.px-mode .pz-btn:active,
      html.px-mode .tidy-adopted-btn:active {
        transform: translate(3px, 3px) !important;
        box-shadow: none !important;
      }

      /* Căn cỡ chữ VT323 cho rõ nét & đầy đủ dấu tiếng Việt */
      html.px-mode h1,
      html.px-mode h2,
      html.px-mode h3,
      html.px-mode .brand-title,
      html.px-mode .modal-title,
      html.px-mode .pz-title,
      html.px-mode .cal-month-title,
      html.px-mode .section-title {
        font-family: 'VT323', monospace !important;
        letter-spacing: 0.6px !important;
        font-size: 1.38em;
        line-height: 1.15;
      }

      html.px-mode .sketch-btn,
      html.px-mode .pz-btn,
      html.px-mode .pz-tab,
      html.px-mode .tidy-adopted-btn,
      html.px-mode .tidy-toggle-btn,
      html.px-mode .cd-mini-btn,
      html.px-mode .cd-badge,
      html.px-mode .stat-pill {
        font-family: 'VT323', 'Chakra Petch', monospace !important;
        font-size: 16.5px !important;
        letter-spacing: 0.3px;
      }
      html.px-mode .pz-tab {
        font-size: 15px !important;
      }

      html.px-mode.px-full-retro body,
      html.px-mode.px-full-retro p,
      html.px-mode.px-full-retro span,
      html.px-mode.px-full-retro div,
      html.px-mode.px-full-retro input,
      html.px-mode.px-full-retro textarea {
        font-family: 'VT323', monospace !important;
        letter-spacing: 0.35px;
      }
      html.px-mode.px-full-retro .task-title,
      html.px-mode.px-full-retro .speech-bubble,
      html.px-mode.px-full-retro .mascot-speech {
        font-size: 18px !important;
        line-height: 1.25 !important;
      }

      /* Thanh XP / Thân mật chia ô RPG 8-bit */
      html.px-mode .xp-bar-fill,
      html.px-mode .pz-bar-fill,
      html.px-mode .energy-fill {
        background-image: repeating-linear-gradient(
          90deg,
          transparent 0px,
          transparent 8px,
          rgba(34, 26, 38, 0.28) 8px,
          rgba(34, 26, 38, 0.28) 10px
        ) !important;
      }
      html.px-mode .xp-track,
      html.px-mode .pz-bar-track,
      html.px-mode .energy-track {
        border-radius: 0 !important;
        border-width: 2px !important;
      }

      /* Vòng quay trong Phố Xu vẫn giữ hình tròn cho quay đúng góc nhưng viền sắc nét */
      html.px-mode .pz-wheel-rotator,
      html.px-mode .pz-wheel-center {
        border-radius: 50% !important;
      }

      /* Hiệu ứng màn hình CRT cổ điển (chỉ bật khi cfg.crt === true) */
      #px-overlay-crt {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 99990;
        display: none;
        background: repeating-linear-gradient(
          0deg,
          rgba(0, 0, 0, 0.048) 0px,
          rgba(0, 0, 0, 0.048) 1px,
          transparent 1px,
          transparent 3px
        );
      }
      html.px-mode.px-crt-on #px-overlay-crt {
        display: block;
      }

      /* Bụi ô vuông 8-bit khi chạm/click */
      .px-spark-bit {
        position: fixed;
        width: 6px;
        height: 6px;
        pointer-events: none;
        z-index: 99995;
        box-shadow: 1px 1px 0 #221A26;
        animation: pxSparkFly 0.48s steps(5, end) forwards;
      }
      @keyframes pxSparkFly {
        0%   { opacity: 1; transform: translate(0, 0) scale(1); }
        100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.5); }
      }

      /* === MODAL BẢNG ĐIỀU KHIỂN PIXEL STUDIO (#pxStudioModal) === */
      #pxStudioModal {
        position: fixed;
        inset: 0;
        background: rgba(18, 14, 28, 0.62);
        backdrop-filter: blur(3px);
        z-index: 10050;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
        color-scheme: light;
      }
      #pxStudioModal.open {
        display: flex;
      }
      .px-studio-box {
        width: 100%;
        max-width: 470px;
        max-height: 90vh;
        overflow-y: auto;
        background: #FFFDF7;
        color: #221A26;
        border: 3px solid #221A26;
        border-radius: 18px;
        box-shadow: 6px 6px 0 #221A26;
        padding: 16px;
        font-family: 'Chakra Petch', 'Quicksand', sans-serif;
      }
      html.px-mode .px-studio-box {
        border-radius: 0 !important;
      }
      .px-studio-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 10px;
        margin-bottom: 12px;
        border-bottom: 2px dashed #221A26;
      }
      .px-studio-title {
        margin: 0;
        font-family: 'VT323', monospace !important;
        font-size: 27px !important;
        line-height: 1;
        letter-spacing: 0.6px;
      }
      .px-studio-close {
        width: 32px;
        height: 32px;
        border: 2.2px solid #221A26;
        background: #FFB5C2;
        color: #221A26;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 2px 2px 0 #221A26;
      }
      .px-mode-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 9px;
        margin-bottom: 13px;
      }
      .px-mode-card {
        display: flex;
        align-items: center;
        gap: 11px;
        padding: 10px 11px;
        border: 2.4px solid #221A26;
        background: #FFFFFF;
        cursor: pointer;
        text-align: left;
        box-shadow: 3px 3px 0 #221A26;
        transition: transform 0.1s ease, background 0.12s ease;
      }
      .px-mode-card:hover {
        transform: translateY(-1px);
      }
      .px-mode-card.active {
        background: #FFF6CC;
        border-color: #EC2B7A;
        box-shadow: 3px 3px 0 #EC2B7A;
      }
      .px-mode-thumb {
        width: 54px;
        height: 54px;
        border: 2px solid #221A26;
        background: #F4F9F4;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        font-size: 26px;
      }
      .px-mode-card-title {
        font-family: 'VT323', monospace !important;
        font-size: 20px !important;
        font-weight: 700;
        line-height: 1.1;
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .px-mode-card-desc {
        font-size: 12px;
        color: #554B60;
        line-height: 1.35;
        margin-top: 3px;
      }
      .px-pill-tag {
        font-family: 'Chakra Petch', sans-serif !important;
        font-size: 10px !important;
        font-weight: 700;
        padding: 1px 6px;
        border: 1.5px solid #221A26;
        background: #D8F3DC;
        color: #166534;
      }
      .px-opt-panel {
        background: #F8F6F0;
        border: 2px solid #221A26;
        padding: 11px;
        margin-bottom: 10px;
      }
      .px-opt-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 0;
        border-bottom: 1.5px dashed rgba(34, 26, 38, 0.2);
        font-size: 13px;
        font-weight: 600;
      }
      .px-opt-row:last-child {
        border-bottom: none;
        padding-bottom: 0;
      }
      .px-switch {
        min-width: 58px;
        padding: 4px 10px;
        border: 2px solid #221A26;
        background: #E5E7EB;
        color: #221A26;
        font-family: 'VT323', monospace !important;
        font-size: 16px !important;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 2px 2px 0 #221A26;
      }
      .px-switch.on {
        background: #86EFAC;
      }
      .px-res-row {
        display: flex;
        gap: 6px;
        margin-top: 6px;
      }
      .px-res-btn {
        flex: 1;
        padding: 5px 6px;
        border: 2px solid #221A26;
        background: #FFFFFF;
        color: #221A26;
        font-family: 'VT323', monospace !important;
        font-size: 16px !important;
        cursor: pointer;
        box-shadow: 2px 2px 0 #221A26;
      }
      .px-res-btn.active {
        background: #EC2B7A;
        color: #FFFFFF;
      }
      .px-status-foot {
        font-size: 11.5px;
        color: #5C5268;
        text-align: center;
        background: #FFF0F6;
        border: 1.8px dashed #221A26;
        padding: 7px 9px;
      }

      /* ==============================================================
         FIX CHUẨN LỊCH TRÊN ĐIỆN THOẠI (KHỚP THẲNG CỘT THỨ & NGÀY Ở MỌI CHẾ ĐỘ)
         ============================================================== */
      .calendar-card {
        overflow-x: hidden !important;
        box-sizing: border-box !important;
      }
      .px-cal-weekdays-fixed,
      .px-cal-days-fixed {
        display: grid !important;
        grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        column-gap: 3px !important;
        justify-items: stretch !important;
        align-items: stretch !important;
      }
      .px-cal-weekdays-fixed > *,
      .px-cal-days-fixed > * {
        min-width: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        padding-left: 1px !important;
        padding-right: 1px !important;
        text-align: center !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: flex-start !important;
        overflow: hidden !important;
      }
      .px-cal-days-fixed > * > * {
        max-width: 100% !important;
        box-sizing: border-box !important;
      }
      html.px-mode .px-cal-days-fixed > * {
        border-radius: 0 !important;
      }

      @media (max-width: 540px) {
        .calendar-card {
          padding-left: 10px !important;
          padding-right: 10px !important;
        }
        .px-cal-weekdays-fixed,
        .px-cal-days-fixed {
          column-gap: 2px !important;
          row-gap: 4px !important;
        }
        .px-cal-weekdays-fixed > * {
          font-size: 12px !important;
          padding-top: 2px !important;
          padding-bottom: 4px !important;
        }
        .px-cal-days-fixed > * {
          min-height: 46px !important;
          padding-top: 4px !important;
          padding-bottom: 4px !important;
          gap: 1px !important;
        }

        /* Gọn chữ tiêu đề Thanh Đếm Ngược không bị rớt chữ xấu */
        #inkdayCountdownBox .cd-head {
          flex-wrap: nowrap !important;
          gap: 6px !important;
        }
        #inkdayCountdownBox .cd-title {
          font-size: 12.5px !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          min-width: 0 !important;
          flex: 1 1 auto !important;
        }
        #inkdayCountdownBox .cd-head-actions {
          flex-shrink: 0 !important;
          gap: 4px !important;
        }
        #inkdayCountdownBox .cd-mini-btn {
          white-space: nowrap !important;
          padding: 3px 7px !important;
          font-size: 11px !important;
        }

        /* Chỉnh cỡ chữ Pixel trên điện thoại cho gọn & không bị tràn nút */
        html.px-mode .px-cal-weekdays-fixed > * {
          font-size: 14px !important;
        }
        html.px-mode .px-cal-days-fixed > * {
          font-size: 14px !important;
        }
        html.px-mode .pz-tabs {
          gap: 4px !important;
        }
        html.px-mode .pz-tab {
          font-size: 12.5px !important;
          padding: 5px 2px !important;
          line-height: 1.08 !important;
          letter-spacing: 0 !important;
        }
        html.px-mode .pz-btn {
          font-size: 14px !important;
          padding: 6px 7px !important;
        }
        html.px-mode .bottom-dock .sketch-btn {
          font-size: 14.5px !important;
          padding: 7px 6px !important;
          white-space: nowrap !important;
        }
        html.px-mode #inkdayUtilityTray.collapsed {
          bottom: calc(84px + env(safe-area-inset-bottom)) !important;
        }
        html.px-mode #inkdayCountdownBox .cd-title {
          font-size: 15px !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* ==========================================================================
     PHẦN 3: ÂM THANH CHIPTUNE 8-BIT (BỌC window.playSound AN TOÀN)
     ========================================================================== */
  let chipAudio = null;

  function play8BitSfx(type) {
    if (typeof state !== 'undefined' && state && state.sound === false) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!chipAudio) chipAudio = new AC();
      if (chipAudio.state === 'suspended') chipAudio.resume();
      const now = chipAudio.currentTime;

      const beep = (freq, start, dur, wave = 'square', vol = 0.06) => {
        const osc = chipAudio.createOscillator();
        const gain = chipAudio.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(vol, now + start);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(chipAudio.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.01);
      };

      if (type === 'boss') {
        // Nhạc chiến thắng kiểu NES 8-bit
        beep(523.25, 0.00, 0.08, 'square', 0.07);
        beep(659.25, 0.08, 0.08, 'square', 0.07);
        beep(783.99, 0.16, 0.08, 'square', 0.07);
        beep(1046.5, 0.24, 0.14, 'square', 0.08);
        beep(783.99, 0.39, 0.08, 'square', 0.07);
        beep(1046.5, 0.48, 0.26, 'square', 0.08);
      } else if (type === 'check') {
        // Tiếng ăn xu Mario (B5 -> E6)
        beep(987.77, 0.00, 0.07, 'square', 0.065);
        beep(1318.51, 0.07, 0.18, 'square', 0.065);
      } else if (type === 'switch') {
        // Tiếng chuyển chế độ Pixel Studio
        beep(440, 0.00, 0.05, 'triangle', 0.08);
        beep(660, 0.05, 0.05, 'square', 0.06);
        beep(880, 0.10, 0.11, 'square', 0.06);
      } else if (type === 'poke') {
        beep(620, 0.00, 0.05, 'square', 0.055);
        beep(930, 0.05, 0.08, 'square', 0.055);
      } else {
        // Tiếng bấm nút 8-bit gọn gàng
        beep(720, 0.00, 0.045, 'square', 0.045);
      }
    } catch (e) {}
  }

  function install8BitSoundHook() {
    if (typeof window.playSound !== 'function' || window.playSound._pxWrapped) return;
    const origPlaySound = window.playSound;
    window.playSound = function (type) {
      if (isPixelActive() && cfg.sfx8bit) {
        play8BitSfx(type || 'tap');
        return;
      }
      return origPlaySound.apply(this, arguments);
    };
    window.playSound._pxWrapped = true;
  }

  /* ==========================================================================
     PHẦN 4: HƯỚNG 1 — BỘ ÉP PIXEL TỰ ĐỘNG 100% TỦ ĐỒ (OFFSCREEN CANVAS)
     - Lấy trực tiếp SVG hiện tại của Thỏ / Hải Cẩu / Thiên Nga (kèm 100% đồ mặc)
     - Giải mã biến màu CSS var(--...) để không bị mất màu ở Theme tối / Tarot
     - Nén xuống lưới pixel (36/48/60px) + khóa viền alpha cứng không bị nhòe
     ========================================================================== */
  let globalRasterSeq = 0;

  function resolveCssVarsInString(svgStr) {
    const cs = getComputedStyle(document.documentElement);
    return svgStr.replace(/var\(\s*(--[a-zA-Z0-9-_]+)(?:\s*,\s*([^)]+))?\s*\)/g, (_, varName, fallback) => {
      const val = (cs.getPropertyValue(varName) || '').trim();
      return val || (fallback ? fallback.trim() : '#221A26');
    });
  }

  function rasterizeSvgToPixelCanvas(sourceSvg, targetCanvas, gridW, gridH, onFallback) {
    if (!sourceSvg || !targetCanvas) return;
    const myToken = ++globalRasterSeq;
    targetCanvas._pxToken = myToken;

    try {
      const clone = sourceSvg.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      if (!clone.getAttribute('viewBox')) {
        clone.setAttribute('viewBox', '0 0 100 100');
      }
      clone.setAttribute('width', String(gridW * 3));
      clone.setAttribute('height', String(gridH * 3));

      let serialized = new XMLSerializer().serializeToString(clone);
      serialized = resolveCssVarsInString(serialized);

      const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(serialized);
      const img = new Image();

      img.onload = function () {
        if (myToken !== targetCanvas._pxToken) return;
        try {
          const tiny = document.createElement('canvas');
          tiny.width = gridW;
          tiny.height = gridH;
          const tctx = tiny.getContext('2d', { willReadFrequently: true });
          tctx.imageSmoothingEnabled = false;
          tctx.clearRect(0, 0, gridW, gridH);
          tctx.drawImage(img, 0, 0, gridW, gridH);

          // Khóa ngưỡng Alpha để cạnh pixel sắc đứt nét, không bị mờ nhoè
          const imgData = tctx.getImageData(0, 0, gridW, gridH);
          const d = imgData.data;
          for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] < 85) {
              d[i + 3] = 0;
            } else {
              d[i + 3] = 255;
            }
          }
          tctx.putImageData(imgData, 0, 0);

          targetCanvas.width = gridW;
          targetCanvas.height = gridH;
          const ctx = targetCanvas.getContext('2d');
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, gridW, gridH);
          ctx.drawImage(tiny, 0, 0);
        } catch (err) {
          if (onFallback) onFallback();
        }
      };

      img.onerror = function () {
        if (onFallback) onFallback();
      };

      img.src = dataUrl;
    } catch (e) {
      if (onFallback) onFallback();
    }
  }

  function renderAutoPixelMascot() {
    const host = document.getElementById('bunnySvgHost');
    const layer = ensureMascotLayer();
    if (!host || !layer) return;

    const svg = host.querySelector('svg');
    if (!svg) return;

    host.classList.remove('px-fallback-visible');
    let canvas = layer.querySelector('#pxAutoCanvas');
    if (!canvas) {
      layer.innerHTML = `<canvas id="pxAutoCanvas"></canvas>`;
      canvas = layer.querySelector('#pxAutoCanvas');
    }
    const res = Number(cfg.autoRes) || 48;

    rasterizeSvgToPixelCanvas(svg, canvas, res, res, () => {
      host.classList.add('px-fallback-visible');
    });
  }

  /* ==========================================================================
     PHẦN 5: HƯỚNG 2 — KHO SPRITE PIXEL ART VẼ TAY (TAMAGOTCHI 20x20)
     Chị có thể chỉnh từng dấu chấm (.) hoặc mã màu chữ cái ngay tại đây!
     ========================================================================== */
  const PALETTE = {
    ".": null,
    "K": "#221A26",
    "W": "#FFFFFF",
    "S": "#E8E0F0",
    "P": "#FFB5D0",
    "R": "#EC2B7A",
    "B": "#EBF6FF",
    "D": "#C4E0F9",
    "C": "#38BDF8",
    "O": "#FF9F43",
    "G": "#FACC15",
    "Y": "#FEF08A",
    "N": "#13213D",
    "M": "#4D7C0F",
    "L": "#84CC16",
    "F": "#15803D",
    "V": "#A855F7",
    "U": "#DDD6FE",
    "T": "#8FBDB3",
    "H": "#78350F",
    "A": "#BAE6FD",
    "E": "#E11D48"
};

  const MASCOT_SPRITES = {
    "bunny": [
        [
            "....................",
            ".....KK......KK.....",
            "....KWWK....KWWK....",
            "....KWPWK..KWPWK....",
            "....KWPWK..KWPWK....",
            "....KWPWK..KWPWK....",
            "....KWWKKKKKKWWK....",
            "...KWWWWWWWWWWWWK...",
            "..KWWWWWWWWWWWWWWK..",
            "..KWWWWWWWWWWWWWWK..",
            "..KWWWKWWWWWWKWWWK..",
            "..KWPPWWWWWWWWPPWK..",
            "..KWWWWWWKKWWWWWWK..",
            "..KWWWWWWWWWWWWWWK..",
            "...KWWWWWWWWWWWWK...",
            "...KWWSSWWWWSSWWK...",
            "....KWWWWWWWWWWK....",
            "....KKWWKKKKWWKK....",
            ".....KKKK..KKKK.....",
            "...................."
        ],
        [
            "....KK........KK....",
            "...KWWK......KWWK...",
            "...KWPWK....KWPWK...",
            "....KWPWK..KWPWK....",
            "....KWPWK..KWPWK....",
            "....KWWKKKKKKWWK....",
            "...KWWWWWWWWWWWWK...",
            "..KWWWWWWWWWWWWWWK..",
            "..KWWWWWWWWWWWWWWK..",
            "..KWWWKWWWWWWKWWWK..",
            "..KWPPWWWWWWWWPPWK..",
            "..KWWWWWWKKWWWWWWK..",
            "..KWWWWWWWWWWWWWWK..",
            "...KWWWWWWWWWWWWK...",
            "...KWWSSWWWWSSWWK...",
            "....KWWWWWWWWWWK....",
            "....KKWWKKKKWWKK....",
            ".....KKKK..KKKK.....",
            "......Y........Y....",
            "...................."
        ]
    ],
    "seal": [
        [
            "....................",
            "....................",
            "....................",
            "......KKKKKKKK......",
            "....KKBBBBBBBBKK....",
            "...KBBBBBBBBBBBBK...",
            "..KBBBBBBBBBBBBBBK..",
            "..KBBBBBBBBBBBBBBK..",
            "..KBBBKBBBBBBKBBBK..",
            "..KBPBBBBKKBBBBPBK..",
            "..KBBBBBKKKKBBBBBK..",
            ".KDBBBBBBBBBBBBBBDK.",
            ".KDBBWWWWWWWWWWBBDK.",
            ".KKBBWWWWWWWWWWBBKK.",
            "..KBBWWWWWWWWWWBBK..",
            "..KDDWWWWWWWWWWDDK..",
            "...KKDDDDDDDDDDKK...",
            ".....KKKKKKKKKK.....",
            "....................",
            "...................."
        ],
        [
            "....................",
            "....................",
            "......KKKKKKKK......",
            "....KKBBBBBBBBKK....",
            "...KBBBBBBBBBBBBK...",
            "..KBBBBBBBBBBBBBBK..",
            "..KBBBBBBBBBBBBBBK..",
            "..KBBBKBBBBBBKBBBK..",
            "..KBPBBBBKKBBBBPBK..",
            ".KKBBBBBKKKKBBBBBKK.",
            "KDBBBBBBBBBBBBBBBBDK",
            "KDBBBWWWWWWWWWWBBBDK",
            ".KKBBWWWWWWWWWWBBKK.",
            "..KBBWWWWWWWWWWBBK..",
            "..KDDWWWWWWWWWWDDK..",
            "...KKDDDDDDDDDDKK...",
            ".....KKKKKKKKKK.....",
            "................C...",
            "...............CCC..",
            "...................."
        ]
    ],
    "swan": [
        [
            "....................",
            "....................",
            "......KKKKK.........",
            ".....KWWWWWK........",
            "....KWWKWWWWK.......",
            "...KOOWPWWWWK.......",
            "...KKK..KWWWK.......",
            "........KWWWK....K..",
            ".......KWWWWK...KWK.",
            ".......KWWWWKKKKWWK.",
            "......KWWWWWWWWWWWK.",
            ".....KWWWWSSWWWWWWK.",
            "....KWWWWWWWWSSWWWK.",
            "....KWWWWWWWWWWWWK..",
            ".....KWWSSSSWWWWK...",
            "......KKKKKKKKKK....",
            "...CCCC..CCCC..CCC..",
            "..CC..CCCC..CCCC....",
            "....................",
            "...................."
        ],
        [
            "....................",
            "......KKKKK.........",
            ".....KWWWWWK........",
            "....KWWKWWWWK.......",
            "...KOOWPWWWWK....Y..",
            "...KKK..KWWWK...K...",
            "........KWWWK..KWK..",
            ".......KWWWWK.KWWWK.",
            ".......KWWWWKKWWWWK.",
            "......KWWWWWWWWWWWK.",
            ".....KWWWWSSWWWWWWK.",
            "....KWWWWWWWWSSWWWK.",
            "....KWWWWWWWWWWWWK..",
            ".....KWWSSSSWWWWK...",
            "......KKKKKKKKKK....",
            "....................",
            "..CCCC..CCCC..CCCC..",
            "....CCCC..CCCC......",
            "....................",
            "...................."
        ]
    ]
};

  const ACCESSORY_SPRITES = {
    "crown": [
        "........G..G........",
        ".......KGYGGK.......",
        "......KGGEGGGK......",
        "......KGGGGGGK......",
        ".......KKKKKK.......",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....KRRKKKKKKRRK....",
        "...KRRRRRRRRRRRRK...",
        "....KKKKKKKKKKKK....",
        "....................",
        "...................."
    ],
    "tarot": [
        "........GGG.........",
        ".......GG..Y........",
        ".......GG...........",
        "........GGG.........",
        "....................",
        "....................",
        ".GGG............GGG.",
        ".GNG............GNG.",
        ".GTG............GYG.",
        ".GNG............GNG.",
        ".GGG............GGG.",
        "....................",
        "....................",
        "....................",
        "....GNNNNNNNNNNG....",
        "...GNNNNNGGNNNNNG...",
        "....GGGGGGGGGGGG....",
        "....................",
        "....................",
        "...................."
    ],
    "witch": [
        ".........KK.........",
        "........KMMK........",
        ".......KMMMMK.......",
        "......KMMMMMMK......",
        ".....KMRRGRRRMK.....",
        "....KKMMMMMMMMKK....",
        ".....KKKKKKKKKK.....",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        ".....KMMMMMMMMK.....",
        "......KLLWWLLK......",
        ".......KKKKKK.......",
        "....................",
        "....................",
        "...................."
    ],
    "celestial": [
        "....Y....VV....Y....",
        "......KVVCCVVK......",
        ".....KVVVVVVVVK.....",
        "......KKKKKKKK......",
        "..G..............G..",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....UVVVVVVVVVVU....",
        "...UVVYVVVVCCVVVU...",
        "....UUUUUUUUUUUU....",
        "....................",
        "....................",
        "...................."
    ],
    "ribbon": [
        "....................",
        "....................",
        "....................",
        ".....KKK....KKK.....",
        "....KRRRK..KRRRK....",
        "....KPRRRKKRRRPK....",
        ".....KKRRRRRRKK.....",
        ".......KKRRKK.......",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "......KPPKKPPK......",
        ".....KPRRRRRRPK.....",
        "......KKKKKKKK......",
        "....................",
        "....................",
        "...................."
    ],
    "sakura": [
        "....................",
        ".............PP.....",
        "............PPYP....",
        ".............PP.....",
        "..............R.....",
        "....................",
        ".P..................",
        "....................",
        "..................P.",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....KPPWWWWWWPPK....",
        "...KPPPPRRRRPPPPK...",
        "....KKKKKKKKKKKK....",
        "....................",
        "....................",
        "...................."
    ],
    "angel": [
        "......GGGGGGGG......",
        ".....G........G.....",
        "......GGGGGGGG......",
        "....................",
        "....................",
        "....................",
        ".KK..............GG.",
        "KWWK............GNNG",
        "KWWWK..........GNNNG",
        ".KWWK..........GNNG.",
        "..KK............GG..",
        "....................",
        "....................",
        "....................",
        "......GGGGGGGG......",
        "........GYYG........",
        ".........GG.........",
        "....................",
        "....................",
        "...................."
    ],
    "glasses": [
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "...KKKKK....KKKKK...",
        "..KRRRRRK..KCCCCCK..",
        "..KRRRRRKKKKCCCCCK..",
        "...KKKKK....KKKKK...",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "...................."
    ],
    "dragon": [
        "....KK........KK....",
        "...KGGK......KGGK...",
        "....KGYK....KYGK....",
        ".....KK......KK.....",
        "....................",
        "....................",
        "....................",
        ".CC..............YY.",
        ".CC..............YY.",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "..CC..CC..CC..CC....",
        ".CCCC.CCC.CCC.CCCC..",
        "....................",
        "...................."
    ],
    "rose": [
        "....................",
        "......KK.KK.KK......",
        ".....KEEKGGKEEK.....",
        "......KK.KK.KK......",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....................",
        "....GEEEEEEEEEEG....",
        "...GEEEEGGGGEEEEG...",
        "....GGGGGGGGGGGG....",
        "....................",
        "....................",
        "...................."
    ]
};

  const FLOWER_SPRITES = {
    "clover": [
        "................",
        "......KKKK......",
        ".....KLLLLK.....",
        "...KKLFFFFLKK...",
        "..KLLFFYYFFLLK..",
        "...KKLFFFFLKK...",
        ".....KLLLLK.....",
        "......KFFK......",
        ".......FF.......",
        ".......FF.......",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAAFFAAK....",
        "...KAAAFFAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "strawberry": [
        "................",
        ".......KK.......",
        "......KWWK......",
        ".....KWYYWK.....",
        "....KKKWWKKK....",
        "...KLLK..KLLK...",
        "..KRRRK..KRRRK..",
        "..KRYRK..KRYRK..",
        "...KRRK..KRRK...",
        "....KK.FF.KK....",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAAFFAAK....",
        "...KAAAFFAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "hydrangea": [
        "................",
        ".....KKKKKK.....",
        "...KKCCUUCCKK...",
        "..KCCUUYYPPCCK..",
        "..KUUCCPPCCPPK..",
        "..KCCUUCCUUCCK..",
        "...KKCCCCCCKK...",
        "....KLLFFLLK....",
        ".....KKFFKK.....",
        ".......FF.......",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAAFFAAK....",
        "...KAAAFFAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "sakura": [
        "................",
        "....KK....KK....",
        "...KPPK..KPPK...",
        "..KPRPPKKPRPPK..",
        "...KPPKHHKPPK...",
        "....KK.HH.KK....",
        "......KHHK......",
        ".......HH.......",
        ".......HH.......",
        ".......HH.......",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAAHHAAK....",
        "...KAAAHHAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "mushroom": [
        "................",
        ".....KKKKKK.....",
        "...KKRRRRRRKK...",
        "..KRRYRRRRRYRK..",
        "..KRRRRYYRRRRK..",
        "..KRRRRRRRRRRK..",
        "...KKKKKKKKKK...",
        ".....KYYYYK.....",
        ".....KYYYYK.....",
        ".....KYYYYK.....",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAAYYAAK....",
        "...KAAAYYAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "moonflower": [
        "................",
        "......GGGG......",
        "....GGWWWWGG....",
        "...GWWGGGGWWG...",
        "..GWWGYYYYGWWG..",
        "...GWWGGGGWWG...",
        "....GGWWWWGG....",
        ".....GTTTTG.....",
        ".......TT.......",
        ".......TT.......",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAATTAAK....",
        "...KAAATTAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "sunflower": [
        "................",
        ".....GGGGGG.....",
        "...GGOYYYYOGG...",
        "..GOYKKKKKKYOG..",
        "..GYKKHKKHKKYG..",
        "..GOYKKKKKKYOG..",
        "...GGOYYYYOGG...",
        ".....GGFFGG.....",
        "....KLLFFLLK....",
        ".......FF.......",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAAFFAAK....",
        "...KAAAFFAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "tulip": [
        "................",
        "....KK.KK.KK....",
        "...KPPKPPKPPK...",
        "...KPRRRRRPPK...",
        "...KPPPRRPPPK...",
        "....KPPPPPPK....",
        ".....KKFFKK.....",
        "....KLLFFLLK....",
        ".....KKFFKK.....",
        ".......FF.......",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAAFFAAK....",
        "...KAAAFFAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "lavender": [
        "................",
        ".......VV.......",
        "......UVVU......",
        ".....UVVVVU.....",
        "....KVVUUVVK....",
        ".....UVVVVU.....",
        "....KVVUUVVK....",
        ".....KTTTTK.....",
        "......KTTK......",
        ".......TT.......",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAATTAAK....",
        "...KAAATTAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "lotus": [
        "................",
        ".......KK.......",
        "......KPPK......",
        "...KKKPRRPKKK...",
        "..KPPPRYYRPPPK..",
        "..KWWPPPPPWWWK..",
        "...KKPPPPPPKK...",
        "..KKLLFFFFLLKK..",
        "....KKKKKKKK....",
        ".......FF.......",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAAFFAAK....",
        "...KAAAFFAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "velvetrose": [
        "................",
        ".....KKKKKK.....",
        "...KKEEEEEEKK...",
        "..KEENEEEEKEEK..",
        "..KEEEEKKEEEEK..",
        "...KKEEEEEEKK...",
        "....GKKFFKKG....",
        ".....KFFFFK.....",
        "....Y..FF..Y....",
        ".......FF.......",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAAFFAAK....",
        "...KAAAFFAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ],
    "crystalspider": [
        "....C......C....",
        "..C..C.WW.C..C..",
        "...CWCCWWCCWC...",
        "..CCWWAAAAWWCC..",
        "...CWWCCCCWWC...",
        "....CCAAAAAC....",
        ".....CCTTTC.....",
        "....Y..TT..Y....",
        ".......TT.......",
        ".......TT.......",
        "....KKKKKKKK....",
        "....KWWWWWWK....",
        "....KAATTAAK....",
        "...KAAATTAAAK...",
        "...KAWAAAAACK...",
        "...KAWCCCCACK...",
        "....KCCCCCCK....",
        ".....KKKKKK....."
    ]
};

  const ACCESSORY_NAMES = {
    crown: '👑 Vương Miện Hoàng Gia',
    tarot: '🔮 Tiên Tri Tarot Nhũ Vàng',
    witch: '🧙 Mũ Phù Thủy Matcha',
    celestial: '🌌 Vương Miện Tinh Vân',
    ribbon: '🎀 Nơ Lolita Công Chúa',
    sakura: '🌸 Trâm Hoa Anh Đào',
    angel: '😇 Vòng Sáng & Cánh Nhật Thực',
    glasses: '🕶️ Kính Siêu Sao 8-Bit',
    dragon: '🐉 Sừng Tiểu Long Vương',
    rose: '🌹 Hồng Nhung Dát Vàng',
    none: '✨ Nguyên bản đáng yêu'
  };

  /* Gộp các ô cùng màu nằm kề nhau thành 1 <rect> để SVG cực nhẹ & nét tuyệt đối */
  function gridToRects(rows) {
    let out = '';
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        const col = PALETTE[ch];
        if (!col) {
          x++;
          continue;
        }
        let w = 1;
        while (x + w < row.length && row[x + w] === ch) w++;
        out += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${col}"/>`;
        x += w;
      }
    }
    return out;
  }

  /* Tự động đọc món đồ đang mặc trong Tủ Đồ để ghép phụ kiện Pixel tương ứng */
  function resolvePixelAccessoryKey() {
    if (typeof state === 'undefined' || !state) return 'none';
    const m = state.activeMascot || 'bunny';
    const rawId = String(
      m === 'swan' ? (state.swanEquipped || '')
      : m === 'seal' ? (state.sealEquipped || '')
      : (state.equippedAccessory || '')
    ).toLowerCase();

    if (!rawId || rawId === 'none' || rawId.endsWith('-none')) return 'none';
    if (/(tarot|oracle|moon|mystic|wizard)/.test(rawId)) return 'tarot';
    if (/(witch|matcha|hat|mage|beret)/.test(rawId)) return 'witch';
    if (/(empress|emperor|royal|queen|king|crown|tiara|vip)/.test(rawId)) return 'crown';
    if (/(celestial|galaxy|star|constellation|nebula|cosmic)/.test(rawId)) return 'celestial';
    if (/(sakura|cherry|blossom|kimono|shrine|flower)/.test(rawId)) return 'sakura';
    if (/(angel|seraph|eclipse|wing|halo)/.test(rawId)) return 'angel';
    if (/(idol|glass|shade|cool|sunglass|cyber|neon)/.test(rawId)) return 'glasses';
    if (/(dragon|ocean|sea|wave)/.test(rawId)) return 'dragon';
    if (/(rose|gilded|red|velvet)/.test(rawId)) return 'rose';
    return 'ribbon';
  }

  let tamaFrame = 0;
  let tamaBlink = false;
  let tamaMood = 'normal';
  let tamaTimerId = null;
  let tamaBlinkCounter = 0;

  function buildTamagotchiSvg(mascotKey, frameIdx, accKey, isBlinking, mood) {
    const frames = MASCOT_SPRITES[mascotKey] || MASCOT_SPRITES.bunny;
    const baseGrid = frames[frameIdx % frames.length];
    let rects = gridToRects(baseGrid);

    // Chớp mắt tự nhiên ở chế độ Tamagotchi
    if (isBlinking) {
      if (mascotKey === 'bunny') {
        const ey = frameIdx === 0 ? 10 : 9;
        rects += `<rect x="6" y="${ey}" width="1" height="1" fill="#FFFFFF"/><rect x="13" y="${ey}" width="1" height="1" fill="#FFFFFF"/>`;
        rects += `<rect x="5" y="${ey}" width="2" height="1" fill="#221A26"/><rect x="13" y="${ey}" width="2" height="1" fill="#221A26"/>`;
      } else if (mascotKey === 'seal') {
        const ey = frameIdx === 0 ? 8 : 7;
        rects += `<rect x="6" y="${ey}" width="1" height="1" fill="#EBF6FF"/><rect x="13" y="${ey}" width="1" height="1" fill="#EBF6FF"/>`;
        rects += `<rect x="5" y="${ey}" width="2" height="1" fill="#221A26"/><rect x="13" y="${ey}" width="2" height="1" fill="#221A26"/>`;
      } else if (mascotKey === 'swan') {
        const ey = frameIdx === 0 ? 4 : 3;
        rects += `<rect x="7" y="${ey}" width="1" height="1" fill="#FFFFFF"/>`;
        rects += `<rect x="7" y="${ey}" width="2" height="1" fill="#221A26"/>`;
      }
    }

    // Ghép phụ kiện pixel tương ứng đồ đang mặc
    if (accKey && accKey !== 'none' && ACCESSORY_SPRITES[accKey]) {
      let yOffset = frameIdx === 1 ? -1 : 0;
      let xOffset = 0;
      if (mascotKey === 'seal' && ['crown', 'witch', 'tarot', 'celestial', 'angel', 'dragon', 'rose'].includes(accKey)) {
        yOffset += 1;
      } else if (mascotKey === 'swan' && ['crown', 'witch', 'tarot', 'celestial', 'rose'].includes(accKey)) {
        xOffset = -2;
      }
      rects += `<g transform="translate(${xOffset}, ${yOffset})">${gridToRects(ACCESSORY_SPRITES[accKey])}</g>`;
    }

    return `<svg class="px-tama-svg" viewBox="0 0 20 20" shape-rendering="crispEdges">${rects}</svg>`;
  }

  function renderTamagotchiMascot() {
    const host = document.getElementById('bunnySvgHost');
    const layer = ensureMascotLayer();
    if (!layer) return;
    if (host) host.classList.remove('px-fallback-visible');

    const mascotKey = (typeof state !== 'undefined' && state && state.activeMascot) || 'bunny';
    const accKey = resolvePixelAccessoryKey();
    const moodTag = tamaMood === 'happy' ? '♥' : (tamaMood === 'sulk' ? '💢' : (tamaMood === 'tired' ? 'zZ' : ''));

    layer.innerHTML = `
      <span class="px-tama-corner tl"></span>
      <span class="px-tama-corner tr"></span>
      <span class="px-tama-corner bl"></span>
      <span class="px-tama-corner br"></span>
      ${moodTag ? `<span class="px-tama-mood-pop">${moodTag}</span>` : ''}
      ${buildTamagotchiSvg(mascotKey, tamaFrame, accKey, tamaBlink, tamaMood)}
    `;
  }

  function startTamagotchiLoop() {
    stopTamagotchiLoop();
    if (cfg.mode !== 'tamagotchi') return;
    tamaTimerId = setInterval(() => {
      if (cfg.mode !== 'tamagotchi') {
        stopTamagotchiLoop();
        return;
      }
      tamaFrame = (tamaFrame + 1) % 2;
      tamaBlinkCounter++;
      tamaBlink = (tamaBlinkCounter % 6 === 0);
      renderTamagotchiMascot();
    }, 650);
  }

  function stopTamagotchiLoop() {
    if (tamaTimerId) {
      clearInterval(tamaTimerId);
      tamaTimerId = null;
    }
  }

  /* Bình hoa cạnh linh vật (#ghMascotVase) cũng đổi sang Pixel tương ứng! */
  let isSyncingVase = false;
  function syncPixelFlowerVase() {
    if (isSyncingVase) return;
    const vase = document.getElementById('ghMascotVase');
    if (!vase) return;

    const fid = (function () {
      try { return localStorage.getItem(DISPLAY_FLOWER_KEY) || ''; } catch { return ''; }
    })();

    const origSvg = vase.querySelector('svg:not(.px-flower-svg)');
    const existingPx = vase.querySelector('.px-vase-overlay');

    if (!isPixelActive()) {
      if (existingPx) existingPx.remove();
      if (origSvg) origSvg.style.display = '';
      return;
    }

    isSyncingVase = true;
    try {
      if (cfg.mode === 'tamagotchi' && fid && FLOWER_SPRITES[fid]) {
        if (origSvg) origSvg.style.display = 'none';
        let ov = existingPx;
        if (!ov) {
          ov = document.createElement('div');
          ov.className = 'px-vase-overlay';
          ov.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;';
          vase.appendChild(ov);
        }
        ov.innerHTML = `<svg class="px-flower-svg" viewBox="0 0 16 18" shape-rendering="crispEdges">${gridToRects(FLOWER_SPRITES[fid])}</svg>`;
      } else if (origSvg) {
        origSvg.style.display = 'none';
        let ov = existingPx;
        if (!ov) {
          ov = document.createElement('div');
          ov.className = 'px-vase-overlay';
          ov.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;';
          vase.appendChild(ov);
        }
        ov.innerHTML = `<canvas class="px-vase-canvas" style="width:100%;height:100%;image-rendering:pixelated;"></canvas>`;
        const c = ov.querySelector('canvas');
        rasterizeSvgToPixelCanvas(origSvg, c, 28, 30, () => {
          origSvg.style.display = '';
          ov.remove();
        });
      }
    } finally {
      isSyncingVase = false;
    }
  }

  function ensureMascotLayer() {
    const stage = document.getElementById('bunnyStage');
    if (!stage) return null;
    let layer = document.getElementById('pxMascotLayer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'pxMascotLayer';
      stage.appendChild(layer);
    }
    return layer;
  }

  function refreshMascotVisual() {
    if (cfg.mode === 'auto') {
      stopTamagotchiLoop();
      renderAutoPixelMascot();
    } else if (cfg.mode === 'tamagotchi') {
      renderTamagotchiMascot();
      startTamagotchiLoop();
    } else {
      stopTamagotchiLoop();
      const host = document.getElementById('bunnySvgHost');
      if (host) host.classList.remove('px-fallback-visible');
    }
    syncPixelFlowerVase();
  }

  /* ==========================================================================
     PHẦN 6: HIỆU ỨNG MÀN HÌNH CRT & BỤI PIXEL VUÔNG 8-BIT KHI CHẠM
     ========================================================================== */
  function ensureCrtOverlay() {
    if (document.getElementById('px-overlay-crt')) return;
    const el = document.createElement('div');
    el.id = 'px-overlay-crt';
    document.body.appendChild(el);
  }

  function spawnPixelSparks(x, y, count = 6) {
    if (!isPixelActive() || !cfg.sparks) return;
    const cs = getComputedStyle(document.documentElement);
    const colors = [
      (cs.getPropertyValue('--accent-1') || '#EC2B7A').trim(),
      (cs.getPropertyValue('--accent-3') || '#FFF099').trim(),
      '#38BDF8',
      '#FFFFFF'
    ];
    for (let i = 0; i < count; i++) {
      const bit = document.createElement('span');
      bit.className = 'px-spark-bit';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = 18 + Math.random() * 24;
      bit.style.left = `${x - 3}px`;
      bit.style.top = `${y - 3}px`;
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
      bit.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 8)}px`);
      document.body.appendChild(bit);
      setTimeout(() => bit.remove(), 520);
    }
  }

  function installClickSparks() {
    if (document.body.dataset.pxSparksBound) return;
    document.body.dataset.pxSparksBound = '1';
    document.addEventListener('pointerdown', (e) => {
      if (!isPixelActive() || !cfg.sparks) return;
      if (e.target.closest('button, .cal-day, .day-cell, .task-item, #bunnyStage, .gh-jar, .px-mode-card')) {
        spawnPixelSparks(e.clientX, e.clientY, 6);
      }
    }, { passive: true });
  }

  /* ==========================================================================
     PHẦN 7: NÚT CHUYỂN CHẾ ĐỘ TRÊN TOP BAR & BẢNG ĐIỀU KHIỂN PIXEL STUDIO
     ========================================================================== */
  function updateModeButtonLabel() {
    const btn = document.getElementById('pxModeBtn');
    if (!btn) return;
    if (cfg.mode === 'auto') {
      btn.innerHTML = '👾 Pixel 100%';
      btn.title = 'Đang bật Pixel 100% Tủ Đồ (Bấm để đổi chế độ)';
    } else if (cfg.mode === 'tamagotchi') {
      btn.innerHTML = '🐾 Tamagotchi';
      btn.title = 'Đang bật Pixel Tamagotchi vẽ tay (Bấm để đổi chế độ)';
    } else {
      btn.innerHTML = '🕹️ Pixel';
      btn.title = 'Mở Pixel Studio — Chuyển qua lại Nét vẽ & Pixel 8-bit';
    }
  }

  function mountModeButton() {
    if (document.getElementById('pxModeBtn')) {
      updateModeButtonLabel();
      return;
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'pxModeBtn';
    btn.addEventListener('click', () => {
      if (typeof window.playSound === 'function') window.playSound('tap');
      openPixelStudio();
    });

    // Gắn gọn vào thanh .top-bar ngay cạnh cụm nút Sparkle / Loa / Cài đặt (không đụng ui-tidy-addon)
    const topBar = document.querySelector('.top-bar');
    if (topBar) {
      const iconBtn = topBar.querySelector('button');
      if (iconBtn && iconBtn.parentElement && iconBtn.parentElement !== topBar) {
        iconBtn.parentElement.prepend(btn);
      } else {
        topBar.appendChild(btn);
      }
    } else {
      const strip = document.querySelector('.control-strip');
      if (strip) strip.appendChild(btn);
      else document.body.appendChild(btn);
    }

    updateModeButtonLabel();
  }

  function buildStudioModalHtml() {
    const mascotKey = (typeof state !== 'undefined' && state && state.activeMascot) || 'bunny';
    const accKey = resolvePixelAccessoryKey();
    const accLabel = ACCESSORY_NAMES[accKey] || ACCESSORY_NAMES.none;
    const tamaPreview = buildTamagotchiSvg(mascotKey, 0, accKey, false, 'happy');

    return `
      <div class="px-studio-box" role="dialog" aria-label="InkDay Pixel Studio">
        <div class="px-studio-head">
          <h3 class="px-studio-title">🕹️ INKDAY PIXEL STUDIO</h3>
          <button type="button" class="px-studio-close" id="pxStudioCloseBtn">✕</button>
        </div>

        <div class="px-mode-grid">
          <button type="button" class="px-mode-card ${cfg.mode === 'sketch' ? 'active' : ''}" data-px-mode="sketch">
            <div class="px-mode-thumb" style="background:#FFF0F6;">✏️</div>
            <div style="flex:1;min-width:0;">
              <div class="px-mode-card-title">
                1. Nét Vẽ Gốc ${cfg.mode === 'sketch' ? '<span class="px-pill-tag">Đang bật</span>' : ''}
              </div>
              <div class="px-mode-card-desc">Giao diện sổ tay vẽ tay bo tròn nguyên bản của InkDay.</div>
            </div>
          </button>

          <button type="button" class="px-mode-card ${cfg.mode === 'auto' ? 'active' : ''}" data-px-mode="auto">
            <div class="px-mode-thumb" style="background:#EEF2FF;">👾</div>
            <div style="flex:1;min-width:0;">
              <div class="px-mode-card-title">
                2. Pixel 100% Tủ Đồ ${cfg.mode === 'auto' ? '<span class="px-pill-tag">Đang bật</span>' : ''}
              </div>
              <div class="px-mode-card-desc">
                <b>Hướng 1:</b> Ép pixel toàn bộ giao diện & giữ đủ 100% hơn 50 bộ đồ (Lolita, Siêu Phẩm 220–750 xu, bình hoa).
              </div>
            </div>
          </button>

          <button type="button" class="px-mode-card ${cfg.mode === 'tamagotchi' ? 'active' : ''}" data-px-mode="tamagotchi">
            <div class="px-mode-thumb" style="background:#DCFCE7;padding:4px;">${tamaPreview}</div>
            <div style="flex:1;min-width:0;">
              <div class="px-mode-card-title">
                3. Pixel Tamagotchi ${cfg.mode === 'tamagotchi' ? '<span class="px-pill-tag">Đang bật</span>' : ''}
              </div>
              <div class="px-mode-card-desc">
                <b>Hướng 2:</b> Vẽ tay sắc nét từng ô vuông 20×20 có chớp mắt, màn hình LCD & tự ghép phụ kiện pixel (${accLabel}).
              </div>
            </div>
          </button>
        </div>

        <div class="px-opt-panel">
          <div style="font-family:'VT323',monospace;font-size:18px;font-weight:700;margin-bottom:4px;">
            ⚙️ TÙY CHỈNH NÂNG CAO (CHẾ ĐỘ PIXEL)
          </div>

          ${cfg.mode === 'auto' ? `
            <div style="padding:6px 0 9px;border-bottom:1.5px dashed rgba(34,26,38,0.2);">
              <div style="font-size:12.5px;font-weight:700;">🔲 Độ mịn ô Pixel (Hướng 1 — 100% Tủ Đồ):</div>
              <div class="px-res-row">
                <button type="button" class="px-res-btn ${cfg.autoRes === 36 ? 'active' : ''}" data-px-res="36">36px Siêu Retro</button>
                <button type="button" class="px-res-btn ${cfg.autoRes === 48 ? 'active' : ''}" data-px-res="48">48px Cân Bằng</button>
                <button type="button" class="px-res-btn ${cfg.autoRes === 60 ? 'active' : ''}" data-px-res="60">60px Sắc Nét</button>
              </div>
            </div>
          ` : ''}

          <div class="px-opt-row">
            <span>🔊 Âm thanh Chiptune 8-bit</span>
            <button type="button" class="px-switch ${cfg.sfx8bit ? 'on' : ''}" data-px-opt="sfx8bit">${cfg.sfx8bit ? 'BẬT' : 'TẮT'}</button>
          </div>
          <div class="px-opt-row">
            <span>📺 Sọc màn hình CRT cổ điển</span>
            <button type="button" class="px-switch ${cfg.crt ? 'on' : ''}" data-px-opt="crt">${cfg.crt ? 'BẬT' : 'TẮT'}</button>
          </div>
          <div class="px-opt-row">
            <span>✨ Bụi ô vuông 8-bit khi chạm</span>
            <button type="button" class="px-switch ${cfg.sparks ? 'on' : ''}" data-px-opt="sparks">${cfg.sparks ? 'BẬT' : 'TẮT'}</button>
          </div>
          <div class="px-opt-row">
            <span>🔤 Font Full Retro (VT323 toàn tập)</span>
            <button type="button" class="px-switch ${cfg.fullRetroFont ? 'on' : ''}" data-px-opt="fullRetroFont">${cfg.fullRetroFont ? 'BẬT' : 'TẮT'}</button>
          </div>
        </div>

        <div class="px-status-foot">
          💡 Chuyển qua lại bất cứ lúc nào — dữ liệu Lịch, Xu, Tarot & Tủ Đồ luôn giữ nguyên 100%!
        </div>
      </div>
    `;
  }

  function openPixelStudio() {
    let modal = document.getElementById('pxStudioModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pxStudioModal';
      modal.className = 'modal-backdrop px-studio-backdrop';
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
      document.body.appendChild(modal);
    }

    modal.innerHTML = buildStudioModalHtml();
    modal.classList.add('open');

    modal.querySelector('#pxStudioCloseBtn').addEventListener('click', () => {
      modal.classList.remove('open');
    });

    modal.querySelectorAll('[data-px-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.pxMode;
        setPixelMode(nextMode);
        if (nextMode !== 'sketch' && cfg.sfx8bit) play8BitSfx('switch');
        else if (typeof window.playSound === 'function') window.playSound('check');
        openPixelStudio();
      });
    });

    modal.querySelectorAll('[data-px-res]').forEach(btn => {
      btn.addEventListener('click', () => {
        cfg.autoRes = Number(btn.dataset.pxRes) || 48;
        saveCfg();
        refreshMascotVisual();
        if (cfg.sfx8bit) play8BitSfx('tap');
        openPixelStudio();
      });
    });

    modal.querySelectorAll('[data-px-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.pxOpt;
        cfg[key] = !cfg[key];
        saveCfg();
        applyPixelClasses();
        if (isPixelActive() && cfg.sfx8bit) play8BitSfx('tap');
        openPixelStudio();
      });
    });
  }

  /* ==========================================================================
     PHẦN 8: ÁP DỤNG TRẠNG THÁI, HOOK TỰ ĐỒNG BỘ & KHỞI CHẠY
     ========================================================================== */
  function applyPixelClasses() {
    const html = document.documentElement;
    html.classList.toggle('px-mode', isPixelActive());
    html.classList.toggle('px-auto', cfg.mode === 'auto');
    html.classList.toggle('px-tama', cfg.mode === 'tamagotchi');
    html.classList.toggle('px-crt-on', isPixelActive() && cfg.crt);
    html.classList.toggle('px-full-retro', isPixelActive() && cfg.fullRetroFont);
    updateModeButtonLabel();
  }

  function setPixelMode(mode) {
    if (!['sketch', 'auto', 'tamagotchi'].includes(mode)) return;
    cfg.mode = mode;
    saveCfg();
    applyPixelClasses();
    refreshMascotVisual();

    if (typeof showToast === 'function') {
      if (mode === 'auto') showToast('👾 Đã bật chế độ Pixel 100% Tủ Đồ!');
      else if (mode === 'tamagotchi') showToast('🐾 Đã bật chế độ Pixel Tamagotchi vẽ tay!');
      else showToast('✏️ Đã trở về giao diện Nét Vẽ gốc!');
    }
  }

  let debouncedRefresh = null;
  function scheduleMascotRefresh() {
    if (!isPixelActive()) return;
    clearTimeout(debouncedRefresh);
    debouncedRefresh = setTimeout(refreshMascotVisual, 70);
  }

  function installMascotHooks() {
    // 1. Bọc renderBunnyMascot để bắt mood (happy / tired / sulk) & đổi đồ tức thì
    if (typeof window.renderBunnyMascot === 'function' && !window.renderBunnyMascot._pxWrapped) {
      const origRenderMascot = window.renderBunnyMascot;
      window.renderBunnyMascot = function (forcedMood = null) {
        origRenderMascot.apply(this, arguments);
        if (forcedMood) {
          tamaMood = forcedMood;
        } else {
          tamaMood = 'normal';
        }
        scheduleMascotRefresh();
      };
      window.renderBunnyMascot._pxWrapped = true;
    }

    // 2. Bọc renderStatsAndTheme để bắt đổi Theme (Tarot / Neon / Pastel...)
    if (typeof window.renderStatsAndTheme === 'function' && !window.renderStatsAndTheme._pxWrapped) {
      const origStats = window.renderStatsAndTheme;
      window.renderStatsAndTheme = function () {
        origStats.apply(this, arguments);
        if (cfg.mode === 'auto') scheduleMascotRefresh();
      };
      window.renderStatsAndTheme._pxWrapped = true;
    }

    // 3. Chọt linh vật trong chế độ Tamagotchi -> thả tim 8-bit + vui vẻ 3s
    const stage = document.getElementById('bunnyStage');
    if (stage && !stage.dataset.pxPokeBound) {
      stage.dataset.pxPokeBound = '1';
      stage.addEventListener('click', (e) => {
        if (!isPixelActive()) return;
        if (cfg.sfx8bit) play8BitSfx('poke');
        spawnPixelSparks(e.clientX, e.clientY, 10);
        if (cfg.mode === 'tamagotchi') {
          tamaMood = 'happy';
          renderTamagotchiMascot();
          setTimeout(() => {
            tamaMood = 'normal';
            if (cfg.mode === 'tamagotchi') renderTamagotchiMascot();
          }, 2600);
        }
      });
    }

    // 4. Quan sát nhẹ #bunnyStage (chỉ khi đổi SVG / đổi bình hoa) để tự cập nhật Pixel
    if (stage && !stage.dataset.pxObserved) {
      stage.dataset.pxObserved = '1';
      const obs = new MutationObserver((muts) => {
        if (!isPixelActive() || isSyncingVase) return;
        const touchedSource = muts.some(m => {
          const el = m.target && m.target.nodeType === 1 ? m.target : (m.target && m.target.parentElement);
          if (!el) return false;
          if (el.closest('#pxMascotLayer, .px-vase-overlay')) return false;
          if (el.id === 'bunnyStage') {
            return Array.from(m.addedNodes).some(n => n.nodeType === 1 && n.id !== 'pxMascotLayer' && !n.classList.contains('px-vase-overlay'));
          }
          return true;
        });
        if (touchedSource) scheduleMascotRefresh();
      });
      obs.observe(stage, { childList: true, subtree: true });
    }
  }

  function fixMobileCalendarGrid() {
    const card = document.querySelector('.calendar-card') || document.body;
    const containers = Array.from(card.querySelectorAll('div, ul, section, ol'));

    containers.forEach(el => {
      const kids = Array.from(el.children);

      // 1. Nhận diện đúng hàng 7 thứ (T2..CN)
      if (kids.length === 7) {
        const texts = kids.map(k => (k.textContent || '').trim().toUpperCase());
        const weekdayHits = texts.filter(t => /^(T[2-7]|CN|MON|TUE|WED|THU|FRI|SAT|SUN)$/.test(t)).length;
        if (weekdayHits >= 6) {
          el.classList.add('px-cal-weekdays-fixed');
          return;
        }
      }

      // 2. Nhận diện đúng lưới 28–42 ô ngày trong tháng (dùng parseInt, không lỗi regex)
      if (kids.length >= 28 && kids.length <= 42) {
        let dayHits = 0;
        for (let i = 0; i < kids.length; i++) {
          const raw = (kids[i].textContent || '').trim();
          const num = parseInt(raw, 10);
          if (!isNaN(num) && num >= 1 && num <= 31) dayHits++;
        }
        if (dayHits >= 25) {
          el.classList.add('px-cal-days-fixed');
        }
      }
    });
  }

  function installCalendarFixHook() {
    fixMobileCalendarGrid();

    if (typeof window.renderAll === 'function' && !window.renderAll._pxCalWrapped) {
      const origRenderAll = window.renderAll;
      window.renderAll = function () {
        origRenderAll.apply(this, arguments);
        fixMobileCalendarGrid();
      };
      window.renderAll._pxCalWrapped = true;
    }

    if (typeof window.renderCalendar === 'function' && !window.renderCalendar._pxCalWrapped) {
      const origRenderCal = window.renderCalendar;
      window.renderCalendar = function () {
        origRenderCal.apply(this, arguments);
        fixMobileCalendarGrid();
      };
      window.renderCalendar._pxCalWrapped = true;
    }

    const card = document.querySelector('.calendar-card');
    if (card && !card.dataset.pxCalObserved) {
      card.dataset.pxCalObserved = '1';
      const calObs = new MutationObserver(() => fixMobileCalendarGrid());
      calObs.observe(card, { childList: true, subtree: true });
    }
  }

  function bootPixelEngine() {
    injectPixelFonts();
    injectPixelStyles();
    ensureCrtOverlay();
    install8BitSoundHook();
    installClickSparks();
    mountModeButton();
    installMascotHooks();
    installCalendarFixHook();
    applyPixelClasses();
    refreshMascotVisual();

    // Đảm bảo bắt kịp nếu bình hoa, lịch hoặc đồ siêu phẩm load sau vài trăm ms
    setTimeout(() => {
      install8BitSoundHook();
      installMascotHooks();
      installCalendarFixHook();
      mountModeButton();
      if (isPixelActive()) refreshMascotVisual();
    }, 500);
  }

  /* API công khai để dễ kiểm tra nhanh trong Console (F12) */
  window.InkDayPixel = {
    getMode: () => cfg.mode,
    setMode: setPixelMode,
    openStudio: openPixelStudio,
    refresh: refreshMascotVisual
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPixelEngine);
  } else {
    bootPixelEngine();
  }
})();
