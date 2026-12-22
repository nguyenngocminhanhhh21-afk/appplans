/* =====================================================================
   INKDAY UI TIDY + COUNTDOWN ADD-ON (V7 PRO — CÁ NHÂN HÓA & TƯƠNG THÍCH TOÀN DIỆN)
   Nâng cấp từ V6, chỉ 1 file duy nhất, chuẩn ES2017 an toàn cho Safari iOS.

   [VÁ 5 LỖI NGẦM CỦA V6]
   1. MutationObserver: bỏ qua #svVaultModal, #pxStudioModal, #inkdayUtilityTray,
      #svToastFloat, #cdUndoBar; isProtectedRoot không hút nhầm các phần tử trên
      (+ #pxModeBtn). Có observer riêng, rất nhẹ (chỉ childList) cho #tidyItems để
      nút Két Sắt / Sổ Có Hồn tự gắn vào vẫn được xếp thứ tự đúng.
   2. Chấm thông báo thông minh: gộp tổng từ Phố Xu (.pz-dock-badge, .badge) +
      Két Sắt Cerberus (.sv-tray-dot) -> hiện lên nút "✨ Tiện ích" (poll nhẹ 2.5s).
   3. Pixel v2: bỏ border-radius:0; dùng bo góc nhẹ 6px (Pixel theo Theme) / 8px
      (Cozy 16-Bit) + viền sticker trắng ấm; ăn biến --pxt-* và [data-pxt-scheme].
   4. Chống xóa nhầm: nút ✕ >= 28px, bấm lần 1 -> "Xóa?" (3 giây), bấm lần 2 mới
      xóa, rồi còn thanh "Hoàn tác" 5 giây.
   5. Vòng 60 giây: giữ nguyên strip.scrollLeft, chỉ render khi có mốc gấp (<= 3
      ngày) hoặc qua ngày mới (kể cả khi đang "Gọn"); wrap renderAll bằng
      apply(this, arguments) + try/catch; nhảy lịch bọc try/catch an toàn.

   [CÁ NHÂN HÓA MỚI]
   - Thẻ đếm ngược: 5 màu vibe, ghi chú động lực (<= 60 ký tự), lặp mỗi năm (🔁),
     mẫu nhanh 1 chạm, nút "🧹 Dọn mốc cũ", hiệu ứng ăn mừng nhẹ ngày HÔM NAY.
   - Khay tiện ích: tiêu đề đổi theo khung giờ / quà / cảnh báo, ghim ⭐ tối đa 2
     tiện ích yêu thích lên đầu (nút ⭐ Ghim hoặc nhấn giữ), lưới nút cân đối.
   ===================================================================== */
(function () {
  'use strict';

  if (window.__INKDAY_UI_TIDY_V7_LOADED__) return;
  window.__INKDAY_UI_TIDY_V7_LOADED__ = true;

  /* -------------------------------------------------
     0. HẰNG SỐ, TRẠNG THÁI & TIỆN ÍCH CHUNG
     ------------------------------------------------- */
  var CD_COLLAPSE_KEY = 'inkday_countdown_collapsed';
  var FAV_KEY = 'inkday_tidy_favs_v1';
  var FAV_MAX = 2;
  var NOTE_MAX = 60;
  var DAY_MS = 86400000;
  var CD_TONES = ['theme', 'strawberry', 'matcha', 'sky', 'honey'];
  var CD_TEMPLATES = {
    exam: { title: 'Thi cuối kỳ', icon: '🔥', repeat: false, days: 30, tone: 'sky' },
    birthday: { title: 'Sinh nhật', icon: '🎂', repeat: true, days: 0, tone: 'strawberry' },
    deadline: { title: 'Deadline lớn', icon: '🎯', repeat: false, days: 14, tone: 'honey' }
  };
  var TRAY_ITEM_DEFS = [
    { key: 'phoxu', order: 0, label: 'Phố Xu', test: /phố\s*xu|pzdockbtn/ },
    { key: 'vault', order: 1, label: 'Két Sắt', test: /két\s*sắt|svtray|sv-tray/ },
    { key: 'soul', order: 2, label: 'Sổ Có Hồn', test: /sổ\s*có\s*hồn|có\s*hồn|soul/ },
    { key: 'gacha', order: 3, label: 'Túi Mù', test: /túi\s*mù/ },
    { key: 'boss', order: 4, label: 'Boss', test: /boss/ },
    { key: 'battle', order: 5, label: 'Vào trận', test: /vào\s*trận/ },
    { key: 'recap', order: 6, label: 'Tổng kết', test: /tổng\s*kết/ },
    { key: 'trash', order: 7, label: 'Vứt tạm', test: /vứt\s*tạm/ }
  ];

  var isTrayOpen = false; // Luôn bắt đầu ở trạng thái đóng để đường băng Chibi sạch thoáng 100%
  var isCdCollapsed = false;
  try {
    isCdCollapsed = localStorage.getItem(CD_COLLAPSE_KEY) === 'true';
  } catch (_) {}

  var isOrganizing = false;
  var editingCdId = null;
  var selectedCdIcon = '🔥';
  var selectedCdTone = 'theme';
  var favEditMode = false;
  var badgeInfo = { pz: 0, sv: 0, total: 0 };
  var lastDayKey = '';
  var pendingDelId = null;
  var pendingDelTimer = null;
  var undoTimer = null;
  var undoFn = null;
  var celebrated = {};
  var observer = null;

  function safePlaySound(kind) {
    try {
      if (typeof window.playSound === 'function') window.playSound(kind);
      else if (typeof playSound === 'function') playSound(kind);
    } catch (_) {}
  }

  function safeToast(msg) {
    try {
      if (typeof window.showToast === 'function') window.showToast(msg);
      else if (typeof showToast === 'function') showToast(msg);
    } catch (_) {}
  }

  function safeSaveState() {
    try {
      if (typeof saveState === 'function') saveState();
      else if (typeof window.saveState === 'function') window.saveState();
    } catch (_) {}
  }

  function safeBurst(x, y, big) {
    try {
      if (typeof window.spawnDoodleBurst === 'function') window.spawnDoodleBurst(x, y, Boolean(big));
      else if (typeof spawnDoodleBurst === 'function') spawnDoodleBurst(x, y, Boolean(big));
    } catch (_) {}
  }

  function escHtml(str) {
    return String(str === null || typeof str === 'undefined' ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function limitChars(str, max) {
    var arr = Array.from(String(str === null || typeof str === 'undefined' ? '' : str));
    return arr.length > max ? arr.slice(0, max).join('') : arr.join('');
  }

  function prefersReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function normalizeTone(t) {
    return CD_TONES.indexOf(t) !== -1 ? t : 'theme';
  }

  /* -------------------------------------------------
     1. CSS (TOKEN HÓA: Nét Vẽ Gốc / Pixel theo Theme / Cozy 16-Bit)
     ------------------------------------------------- */
  var oldV6Style = document.getElementById('inkdayUiTidyV6Styles');
  if (oldV6Style && oldV6Style.parentNode) oldV6Style.parentNode.removeChild(oldV6Style);

  if (!document.getElementById('inkdayUiTidyV7Styles')) {
    var style = document.createElement('style');
    style.id = 'inkdayUiTidyV7Styles';
    style.textContent = `
      /* ===== TOKEN MÀU / BO GÓC DÙNG CHUNG ===== */
      :root {
        --td-ink: var(--ink, #221A26);
        --td-line: var(--ink, #221A26);
        --td-shadow: var(--shadow-color, #221A26);
        --td-surface: var(--surface, #FFFFFF);
        --td-soft: var(--surface-soft, #FFF2F8);
        --td-panel: var(--nav-bg, rgba(255, 253, 248, 0.96));
        --td-accent: var(--accent-1, #EC2B7A);
        --td-accent3: var(--accent-3, #FFF099);
        --td-badge-text: var(--badge-text, #221A26);
        --td-btn-text: var(--btn-text, #FFFFFF);
        --td-muted: var(--ink-muted, #6E5D75);
        --td-sticker: #FFF8EA;
        --td-r-card: 16px;
        --td-r-btn: 14px;
        --td-r-sm: 9px;
        --td-r-pill: 99px;
        --td-r-dot: 50%;
      }

      /* Pixel theo Theme: ăn đúng bộ biến --pxt-* mà pixel.js thực sự xuất ra
         (--pxt-bg/card/ink/line/accent/on-accent/panel2/soft/foot/sticker/hair/hi/lo), có fallback an toàn */
      html.px-mode:not(.px-cozy) {
        --td-ink: var(--pxt-ink, var(--ink, #221A26));
        --td-line: var(--pxt-line, var(--pxt-ink, var(--ink, #221A26)));
        --td-shadow: var(--pxt-line, var(--pxt-ink, var(--shadow-color, #221A26)));
        --td-surface: var(--pxt-card, var(--surface, #FFFFFF));
        --td-soft: var(--pxt-panel2, var(--pxt-card, var(--surface-soft, #FFF2F8)));
        --td-panel: var(--pxt-card, var(--nav-bg, #FFFDF8));
        --td-accent: var(--pxt-accent, var(--accent-1, #EC2B7A));
        --td-accent3: var(--pxt-soft, var(--pxt-accent, var(--accent-3, #FFF099)));
        --td-btn-text: var(--pxt-on-accent, #FFFFFF);
        --td-sticker: var(--pxt-sticker, #FFFFFF);
        --td-muted: var(--ink-muted, #6E5D75);
        --td-r-card: 6px;
        --td-r-btn: 6px;
        --td-r-sm: 5px;
        --td-r-pill: 6px;
        --td-r-dot: 4px;
      }

      /* Cozy 16-Bit: khóa cứng token sáng ấm (pixel.js không xóa --pxt-* cũ của theme tối,
         nên không để token Cozy phụ thuộc chúng) + bo góc nhẹ 8px + viền sticker trắng ấm */
      html.px-mode.px-cozy {
        --td-ink: #3D2621;
        --td-line: #3D2621;
        --td-shadow: #3D2621;
        --td-surface: #FFFDF6;
        --td-soft: #FFF7E0;
        --td-panel: #FFF7E0;
        --td-accent: #86C64E;
        --td-accent3: #FFE47A;
        --td-badge-text: #3D2621;
        --td-btn-text: #FFFFFF;
        --td-muted: #755342;
        --td-sticker: #FFFFFF;
        --td-r-card: 8px;
        --td-r-btn: 8px;
        --td-r-sm: 6px;
        --td-r-pill: 8px;
        --td-r-dot: 5px;
      }

      /* Không bao giờ làm nhòe chữ tiếng Việt */
      #inkdayCountdownBox, #inkdayCountdownBox *,
      #inkdayUtilityTray, #inkdayUtilityTray *,
      #tidyDockBtn, .cd-undo-bar, .cd-undo-bar *,
      #countdownModal .cd-mini-btn, #countdownModal .cd-tone-chip {
        text-shadow: none !important;
      }

      /* Không còn pill nổi phía trên dock -> giảm khoảng trống thừa cuối trang */
      .app-shell {
        padding-bottom: 112px !important;
      }

      /* === THANH ĐÁY 4 NÚT GỌN ĐẸP CẢ MOBILE & PIXEL MODE === */
      html .bottom-dock.tidy-dock-4 {
        display: flex !important;
        align-items: stretch !important;
        justify-content: space-between !important;
        gap: 6px !important;
        padding: 7px 8px !important;
      }

      html .bottom-dock.tidy-dock-4 .sketch-btn {
        flex: 1 1 0 !important;
        min-width: 0 !important;
        padding: 8px 4px !important;
        font-size: 12px !important;
        line-height: 1.15 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 3px !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        position: relative !important;
      }

      html .bottom-dock.tidy-dock-4 .sketch-btn.primary {
        flex: 1.24 1 0 !important;
      }

      /* Nút ✨ Tiện ích ngay cạnh "+ THÊM LỊCH" */
      html .bottom-dock.tidy-dock-4 #tidyDockBtn {
        background: var(--td-soft) !important;
        color: var(--td-ink) !important;
        overflow: visible !important;
      }
      html .bottom-dock.tidy-dock-4 #tidyDockBtn.tidy-open {
        background: var(--td-accent3) !important;
        color: var(--td-badge-text) !important;
        box-shadow: inset 0 0 0 1px var(--td-line), 1.5px 1.5px 0px var(--td-shadow) !important;
        transform: translateY(-1px);
      }
      [data-theme="electric-tundra"] #tidyDockBtn.tidy-open {
        box-shadow: 0 0 10px rgba(0, 255, 255, 0.45), 1.5px 1.5px 0px #00FFFF !important;
      }
      #tidyDockBtn.tidy-empty-btn {
        display: none !important;
      }

      /* Chấm thông báo tổng (Phố Xu + Két Sắt) trên nút ✨ Tiện ích */
      .tidy-dock-dot {
        position: absolute;
        top: -5px;
        right: -4px;
        min-width: 15px;
        height: 15px;
        padding: 0 3px;
        border-radius: var(--td-r-pill);
        background: #EC2B7A;
        color: #FFFFFF;
        border: 1.6px solid var(--td-line);
        font-family: var(--font-hand, sans-serif);
        font-size: 9.5px;
        font-weight: 800;
        line-height: 12px;
        display: none;
        align-items: center;
        justify-content: center;
        box-shadow: 1px 1px 0px var(--td-shadow);
        pointer-events: none;
        animation: tidyDotPulse 1.8s ease-in-out infinite;
      }
      .tidy-dock-dot.show {
        display: inline-flex;
      }
      @keyframes tidyDotPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.16); }
      }

      @media (max-width: 480px) {
        html .bottom-dock.tidy-dock-4 {
          gap: 5px !important;
          padding: 6px 6px !important;
        }
        html .bottom-dock.tidy-dock-4 .sketch-btn {
          font-size: 11px !important;
          padding: 7px 3px !important;
        }
        html.px-mode .bottom-dock.tidy-dock-4 .sketch-btn {
          font-size: 13px !important;
          padding: 7px 2px !important;
          letter-spacing: -0.2px !important;
        }
      }
      @media (max-width: 365px) {
        html .bottom-dock.tidy-dock-4 .sketch-btn {
          font-size: 10.2px !important;
          padding: 6px 2px !important;
        }
        html.px-mode .bottom-dock.tidy-dock-4 .sketch-btn {
          font-size: 12px !important;
        }
      }
      @media (min-width: 860px) {
        html .bottom-dock.tidy-dock-4 {
          max-width: 560px !important;
          gap: 8px !important;
        }
      }

      /* === KHAY TIỆN ÍCH POP-UP (ẨN HOÀN TOÀN KHI ĐÓNG -> ĐƯỜNG BĂNG CHIBI SẠCH 100%) === */
      #inkdayUtilityTray {
        position: fixed;
        bottom: calc(76px + env(safe-area-inset-bottom));
        left: 50%;
        transform: translateX(-50%) translateY(0) scale(1);
        width: calc(100% - 24px);
        max-width: 460px;
        max-height: 240px;
        overflow-x: hidden;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        box-sizing: border-box;
        background: var(--td-panel);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 2.4px solid var(--td-line);
        border-radius: 20px 18px 20px 18px;
        box-shadow: 4px 4px 0px var(--td-shadow);
        padding: 9px 10px 11px;
        z-index: 52;
        opacity: 1;
        visibility: visible;
        transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), visibility 0.18s ease;
      }

      @media (min-width: 860px) {
        #inkdayUtilityTray {
          bottom: 84px;
          max-width: 540px;
        }
      }

      [data-theme="electric-tundra"] #inkdayUtilityTray {
        border-color: #00FFFF;
        box-shadow: 0 0 14px rgba(0, 255, 255, 0.25), 3px 3px 0px #00FFFF;
      }

      html.px-mode #inkdayUtilityTray {
        border-width: 2px;
        border-radius: var(--td-r-card);
      }
      html.px-mode.px-cozy #inkdayUtilityTray {
        box-shadow: 0 0 0 2px var(--td-sticker), 3px 5px 0px 1px var(--td-shadow);
      }

      /* KHI ĐÓNG HOẶC RỖNG: BIẾN MẤT 100%, KHÔNG CHIẾM 1 PIXEL NÀO TRÊN ĐƯỜNG CHIBI */
      #inkdayUtilityTray.tidy-empty,
      #inkdayUtilityTray.collapsed,
      html.px-mode #inkdayUtilityTray.collapsed {
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
        transform: translateX(-50%) translateY(14px) scale(0.94) !important;
      }

      .tidy-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
        padding-bottom: 5px;
        border-bottom: 1.8px dashed var(--dot-color, rgba(127, 127, 127, 0.35));
      }

      .tidy-title {
        flex: 1 1 auto;
        min-width: 0;
        font-family: var(--font-hand, cursive);
        font-size: 12.5px;
        font-weight: 800;
        color: var(--td-ink);
        padding-left: 3px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .tidy-header-actions {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .tidy-toggle-btn {
        font-family: var(--font-hand, cursive);
        font-size: 11.5px;
        font-weight: 700;
        min-height: 26px;
        padding: 2px 9px;
        border-radius: var(--td-r-pill);
        border: 1.8px solid var(--td-line);
        background: var(--td-soft);
        color: var(--td-ink);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        box-shadow: 1.5px 1.5px 0px var(--td-shadow);
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
        white-space: nowrap;
      }
      .tidy-toggle-btn.on {
        background: var(--td-accent3);
        color: var(--td-badge-text);
      }

      [data-theme="electric-tundra"] .tidy-toggle-btn {
        border-color: #00FFFF;
        box-shadow: 1.5px 1.5px 0px rgba(0, 255, 255, 0.55);
      }

      /* Lưới cân đối: không rớt chữ kỳ cục, mobile 2 cột / desktop 3-4 cột */
      .tidy-items {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(108px, 1fr));
        gap: 7px;
        align-items: stretch;
      }

      #inkdayUtilityTray .tidy-items > * {
        min-width: 0;
        max-width: 100%;
        box-sizing: border-box;
        position: relative;
        justify-self: stretch;
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        user-select: none;
      }
      #inkdayUtilityTray .tidy-items > .tidy-sync-btn {
        grid-column: 1 / -1;
      }

      /* Tiện ích đang được ghim ⭐ + chế độ sắp xếp */
      #inkdayUtilityTray .tidy-items > .tidy-is-fav {
        outline: 2.5px solid #FFC93C;
        outline-offset: 2px;
      }
      #inkdayUtilityTray.tidy-fav-mode .tidy-items > * {
        outline: 2px dashed var(--td-accent);
        outline-offset: 2px;
        cursor: pointer;
      }
      #inkdayUtilityTray.tidy-fav-mode .tidy-items > .tidy-is-fav {
        outline: 2.5px solid #FFC93C;
      }

      .tidy-hint {
        display: none;
        margin-top: 8px;
        font-family: var(--font-hand, cursive);
        font-size: 11.5px;
        line-height: 1.35;
        color: var(--td-muted);
        text-align: center;
      }
      #inkdayUtilityTray.tidy-fav-mode .tidy-hint {
        display: block;
      }

      #inkdayUtilityTray .tidy-adopted-btn {
        position: relative !important;
        top: auto !important;
        right: auto !important;
        bottom: auto !important;
        left: auto !important;
        inset: auto !important;
        transform: none !important;
        margin: 0 !important;
        z-index: auto !important;
        width: auto !important;
        height: auto !important;
        min-height: 36px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 5px !important;
        padding: 6px 8px !important;
        font-family: var(--font-hand, cursive) !important;
        font-size: 12.5px !important;
        font-weight: 700 !important;
        line-height: 1.2 !important;
        border-radius: var(--td-r-btn) !important;
        border: 2px solid var(--td-line) !important;
        box-shadow: 2px 2px 0px var(--td-shadow) !important;
        white-space: nowrap !important;
        cursor: pointer !important;
        touch-action: manipulation;
      }

      #inkdayUtilityTray #pzDockBtn {
        background: #FFF099 !important;
        color: #2D2A32 !important;
      }

      #inkdayUtilityTray .tidy-adopted-btn:active {
        transform: translate(1.5px, 1.5px) !important;
        box-shadow: 0.5px 0.5px 0px var(--td-shadow) !important;
      }

      [data-theme="electric-tundra"] #inkdayUtilityTray .tidy-adopted-btn {
        border-color: #00FFFF !important;
        box-shadow: 2px 2px 0px rgba(0, 255, 255, 0.5) !important;
      }

      html.px-mode.px-cozy #inkdayUtilityTray .tidy-adopted-btn {
        box-shadow: 0 0 0 1.5px var(--td-sticker), 2px 3px 0px 1px var(--td-shadow) !important;
      }

      .tidy-hidden-redundant,
      .tidy-hidden-shell,
      #id-upgrade-dock.tidy-hidden-shell {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      /* === THANH ĐẾM NGƯỢC NGÀY ĐẠI SỰ (COUNTDOWN BAR PRO) === */
      #inkdayCountdownBox {
        padding: 10px 12px;
        margin-bottom: 12px;
      }

      .cd-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }

      .cd-title-wrap {
        min-width: 0;
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .cd-title {
        font-family: var(--font-hand, cursive);
        font-size: 13.5px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .cd-collapsed-peek {
        display: none;
        font-family: var(--font-hand, cursive);
        font-size: 11.5px;
        font-weight: 700;
        color: var(--td-accent);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #inkdayCountdownBox.cd-collapsed .cd-collapsed-peek.has-peek {
        display: block;
      }

      .cd-head-actions {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }

      .cd-mini-btn {
        font-family: var(--font-hand, cursive);
        font-size: 11.5px;
        font-weight: 700;
        min-height: 28px;
        padding: 3px 9px;
        border-radius: var(--td-r-btn);
        border: 1.8px solid var(--td-line);
        background: var(--td-soft);
        color: var(--td-ink);
        cursor: pointer;
        white-space: nowrap;
        box-shadow: 1.8px 1.8px 0px var(--td-shadow);
        touch-action: manipulation;
      }

      .cd-mini-btn.add {
        background: var(--td-accent3);
        color: var(--td-badge-text);
      }

      .cd-mini-btn.cd-hidden {
        display: none;
      }

      #inkdayCountdownBox.cd-collapsed #btnCleanCd {
        display: none;
      }

      [data-theme="electric-tundra"] .cd-mini-btn {
        border-color: #00FFFF;
      }

      @media (max-width: 430px) {
        .cd-clean-label { display: none; }
      }
      @media (max-width: 380px) {
        .cd-hide-xs { display: none; }
      }

      .cd-strip {
        display: flex;
        gap: 9px;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        padding: 10px 4px 8px;
        scrollbar-width: thin;
      }

      #inkdayCountdownBox.cd-collapsed .cd-strip {
        display: none;
      }

      .cd-card {
        flex: 0 0 auto;
        min-width: 196px;
        max-width: 244px;
        box-sizing: border-box;
        padding: 9px 11px;
        border: 2px solid var(--td-line);
        border-radius: 16px 13px 17px 14px;
        background: var(--td-soft);
        color: var(--td-ink);
        box-shadow: 2.5px 2.5px 0px var(--td-shadow);
        position: relative;
        cursor: pointer;
        transition: transform 0.14s ease;
      }

      .cd-card:hover {
        transform: translateY(-2px);
      }

      .cd-card.cd-pinned {
        border-width: 2.4px;
        box-shadow: 3.5px 3.5px 0px var(--td-accent);
      }

      [data-theme="electric-tundra"] .cd-card {
        border-color: #00FFFF;
        box-shadow: 2.5px 2.5px 0px rgba(0, 255, 255, 0.45);
      }

      .cd-card.cd-urgent {
        background: var(--td-accent);
        color: var(--td-btn-text);
      }

      .cd-card.cd-today {
        background: var(--td-accent3);
        color: var(--td-badge-text);
        filter: drop-shadow(0 0 6px var(--cd-glow, rgba(236, 43, 122, 0.55)));
        animation: cdGlowToday 2.6s ease-in-out infinite;
      }

      @keyframes cdGlowToday {
        0%, 100% { filter: drop-shadow(0 0 4px var(--cd-glow, rgba(236, 43, 122, 0.45))); }
        50% { filter: drop-shadow(0 0 13px var(--cd-glow, rgba(236, 43, 122, 0.75))); }
      }

      .cd-card.cd-past {
        opacity: 0.65;
        border-style: dashed;
      }

      /* --- 5 màu vibe pastel: chữ luôn tối trên nền pastel => tương phản tốt cả theme sáng lẫn tối --- */
      .cd-tone-strawberry { --cd-bg: #FFD6E6; --cd-fg: #3A1C2B; --cd-line: #D6457F; --cd-glow: rgba(214, 69, 127, 0.7); }
      .cd-tone-matcha     { --cd-bg: #DDF1CC; --cd-fg: #1F3418; --cd-line: #5E9E43; --cd-glow: rgba(94, 158, 67, 0.7); }
      .cd-tone-sky        { --cd-bg: #D3E9FF; --cd-fg: #152C47; --cd-line: #4F8FD0; --cd-glow: rgba(79, 143, 208, 0.7); }
      .cd-tone-honey      { --cd-bg: #FFEBAA; --cd-fg: #3B2A08; --cd-line: #D49A12; --cd-glow: rgba(212, 154, 18, 0.7); }

      /* Làm dịu pastel cho theme tối (Cozy 16-Bit luôn giữ tông pastel sáng ấm nên bị loại trừ) */
      html:not(.px-cozy)[data-theme="electric-tundra"] #inkdayCountdownBox .cd-tone-strawberry,
      html:not(.px-cozy)[data-theme="ink-cream"] #inkdayCountdownBox .cd-tone-strawberry,
      html:not(.px-cozy)[data-pxt-scheme="dark"] #inkdayCountdownBox .cd-tone-strawberry { --cd-bg: #F4B3CD; }
      html:not(.px-cozy)[data-theme="electric-tundra"] #inkdayCountdownBox .cd-tone-matcha,
      html:not(.px-cozy)[data-theme="ink-cream"] #inkdayCountdownBox .cd-tone-matcha,
      html:not(.px-cozy)[data-pxt-scheme="dark"] #inkdayCountdownBox .cd-tone-matcha { --cd-bg: #BBDFA3; }
      html:not(.px-cozy)[data-theme="electric-tundra"] #inkdayCountdownBox .cd-tone-sky,
      html:not(.px-cozy)[data-theme="ink-cream"] #inkdayCountdownBox .cd-tone-sky,
      html:not(.px-cozy)[data-pxt-scheme="dark"] #inkdayCountdownBox .cd-tone-sky { --cd-bg: #AACFF2; }
      html:not(.px-cozy)[data-theme="electric-tundra"] #inkdayCountdownBox .cd-tone-honey,
      html:not(.px-cozy)[data-theme="ink-cream"] #inkdayCountdownBox .cd-tone-honey,
      html:not(.px-cozy)[data-pxt-scheme="dark"] #inkdayCountdownBox .cd-tone-honey { --cd-bg: #F2D275; }

      #inkdayCountdownBox .cd-card.cd-toned {
        background: var(--cd-bg);
        color: var(--cd-fg);
        border-color: var(--cd-line);
        box-shadow: 2.5px 2.5px 0px var(--cd-line);
      }
      #inkdayCountdownBox .cd-card.cd-toned.cd-pinned {
        box-shadow: 3.5px 3.5px 0px var(--cd-line);
      }
      #inkdayCountdownBox .cd-card.cd-toned .cd-badge {
        background: rgba(255, 255, 255, 0.78);
        color: var(--cd-fg);
        border-color: var(--cd-line);
      }
      #inkdayCountdownBox .cd-card.cd-toned .cd-note {
        background: rgba(255, 255, 255, 0.55);
      }
      #inkdayCountdownBox .cd-card.cd-toned .cd-progress-track {
        background: rgba(0, 0, 0, 0.13);
      }
      #inkdayCountdownBox .cd-card.cd-toned .cd-progress-fill,
      #inkdayCountdownBox .cd-card.cd-toned.cd-urgent .cd-progress-fill,
      #inkdayCountdownBox .cd-card.cd-toned.cd-today .cd-progress-fill {
        background: var(--cd-line);
      }
      #inkdayCountdownBox .cd-card.cd-toned.cd-urgent {
        border-width: 2.8px;
      }

      /* Pixel theo Theme: bo góc nhẹ thay vì vuông tuyệt đối */
      html.px-mode .cd-card,
      html.px-mode .cd-undo-bar {
        border-radius: var(--td-r-card);
        border-width: 2px;
      }
      html.px-mode .cd-badge,
      html.px-mode .cd-note,
      html.px-mode .cd-mini-btn,
      html.px-mode .cd-tone-chip,
      html.px-mode .cd-undo-btn {
        border-radius: var(--td-r-sm);
      }
      html.px-mode .cd-icon-btn {
        border-radius: var(--td-r-sm);
      }
      html.px-mode .cd-progress-track,
      html.px-mode .cd-progress-fill {
        border-radius: 4px;
      }
      /* Cozy 16-Bit: viền sticker trắng ấm */
      html.px-mode.px-cozy .cd-card {
        box-shadow: 0 0 0 2px var(--td-sticker), 2px 4px 0px 1px var(--td-shadow);
      }
      html.px-mode.px-cozy #inkdayCountdownBox .cd-card.cd-toned {
        box-shadow: 0 0 0 2px var(--td-sticker), 2px 4px 0px 1px var(--cd-line);
      }
      html.px-mode.px-cozy .cd-card.cd-pinned {
        box-shadow: 0 0 0 2px var(--td-sticker), 3px 5px 0px 1px var(--td-accent);
      }
      /* pixel.js nạp SAU add-on này và có rule !important trên .cd-card / .cd-badge (nền #FFFDF6 + họa tiết caro)
         -> dùng selector có #id + !important để thẻ pastel tự chọn luôn thắng trong Cozy 16-Bit */
      html.px-mode.px-cozy #inkdayCountdownBox .cd-card.cd-toned {
        background: var(--cd-bg) !important;
        color: var(--cd-fg) !important;
        border-color: var(--cd-line) !important;
        box-shadow: 0 0 0 2px var(--td-sticker), 2px 4px 0px 1px var(--cd-line) !important;
      }
      html.px-mode.px-cozy #inkdayCountdownBox .cd-card.cd-toned .cd-badge {
        background-image: none !important;
        background-color: rgba(255, 255, 255, 0.85) !important;
        color: var(--cd-fg) !important;
        border-color: var(--cd-line) !important;
      }

      .cd-card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 6px;
      }

      .cd-badge {
        min-width: 0;
        font-family: var(--font-hand, cursive);
        font-size: 12.5px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 9px;
        border: 1.5px solid var(--td-line);
        background: var(--td-surface);
        color: var(--td-ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .cd-card-tools {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }

      /* Vùng chạm lớn 28px, giãn khoảng cách để khó bấm trượt */
      .cd-icon-btn {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 1.5px solid currentColor;
        background: transparent;
        color: inherit;
        font-size: 12px;
        font-weight: 700;
        line-height: 1;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        opacity: 0.85;
        touch-action: manipulation;
      }

      .cd-icon-btn.cd-del-btn {
        margin-left: 4px;
      }

      .cd-icon-btn:hover,
      .cd-icon-btn.pinned {
        opacity: 1;
        background: rgba(255, 255, 255, 0.28);
      }

      .cd-icon-btn.cd-del-btn.confirming {
        width: auto;
        min-width: 52px;
        padding: 0 10px;
        border-radius: var(--td-r-pill);
        background: #D6244F;
        color: #FFFFFF;
        border-color: #FFFFFF;
        font-family: var(--font-hand, cursive);
        font-size: 12px;
        opacity: 1;
      }
      .cd-card.cd-confirming .cd-pin-btn,
      .cd-card.cd-confirming .cd-edit-btn {
        display: none;
      }

      .cd-name {
        font-family: var(--font-body, sans-serif);
        font-size: 13px;
        font-weight: 700;
        line-height: 1.3;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .cd-date-sub {
        font-family: var(--font-hand, cursive);
        font-size: 11px;
        opacity: 0.9;
        margin-top: 2px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }

      .cd-note {
        margin-top: 5px;
        padding: 3px 7px;
        border-radius: 9px;
        background: rgba(127, 127, 127, 0.16);
        font-family: var(--font-hand, cursive);
        font-size: 11.5px;
        line-height: 1.3;
        color: inherit;
        word-break: break-word;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .cd-progress-track {
        width: 100%;
        height: 5px;
        border-radius: 99px;
        background: rgba(127, 127, 127, 0.25);
        margin-top: 6px;
        overflow: hidden;
      }

      .cd-progress-fill {
        height: 100%;
        border-radius: 99px;
        background: var(--td-accent);
        transition: width 0.35s ease;
      }
      .cd-card.cd-urgent .cd-progress-fill {
        background: #FEF08A;
      }
      .cd-card.cd-today .cd-progress-fill {
        background: #EC2B7A;
      }

      .cd-empty-hint {
        font-family: var(--font-hand, cursive);
        font-size: 12.5px;
        color: var(--td-muted);
        padding: 4px 2px 0;
      }

      /* === FORM: CHỌN NHANH / MÀU / GHI CHÚ / LẶP NĂM === */
      #countdownModal .modal-sheet {
        max-height: calc(100vh - 24px);
        max-height: calc(100dvh - 24px);
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }

      .cd-quick-dates {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 6px;
      }

      .cd-tone-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 32px;
        padding: 4px 10px;
        font-family: var(--font-hand, cursive);
        font-size: 12.5px;
        font-weight: 700;
        border-radius: var(--td-r-btn);
        border: 2px solid var(--td-line);
        background: var(--td-soft);
        color: var(--td-ink);
        box-shadow: 1.5px 1.5px 0px var(--td-shadow);
        cursor: pointer;
        touch-action: manipulation;
      }
      .cd-tone-chip.active {
        background: var(--td-accent3);
        color: var(--td-badge-text);
        outline: 2px solid var(--td-accent);
        outline-offset: 1px;
      }
      .cd-tone-dot {
        width: 14px;
        height: 14px;
        border-radius: var(--td-r-dot);
        border: 1.5px solid var(--td-line);
        flex-shrink: 0;
        background: linear-gradient(135deg, var(--td-accent) 50%, var(--td-accent3) 50%);
      }
      .cd-tone-chip[data-tone="strawberry"] .cd-tone-dot { background: #FFD6E6; }
      .cd-tone-chip[data-tone="matcha"] .cd-tone-dot { background: #DDF1CC; }
      .cd-tone-chip[data-tone="sky"] .cd-tone-dot { background: #D3E9FF; }
      .cd-tone-chip[data-tone="honey"] .cd-tone-dot { background: #FFEBAA; }

      .cd-note-count {
        margin-top: 3px;
        text-align: right;
        font-family: var(--font-hand, cursive);
        font-size: 11px;
        color: var(--td-muted);
      }

      .cd-check-row {
        display: flex;
        align-items: center;
        gap: 9px;
        min-height: 34px;
        font-family: var(--font-hand, cursive);
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .cd-check-row input {
        width: 20px;
        height: 20px;
        flex-shrink: 0;
        accent-color: var(--td-accent);
      }

      /* === THANH HOÀN TÁC (UNDO) === */
      .cd-undo-bar {
        position: fixed;
        left: 50%;
        bottom: calc(82px + env(safe-area-inset-bottom));
        transform: translateX(-50%) translateY(10px);
        width: max-content;
        max-width: calc(100% - 24px);
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 8px 7px 13px;
        background: var(--td-panel);
        color: var(--td-ink);
        border: 2.2px solid var(--td-line);
        border-radius: 16px 14px 16px 14px;
        box-shadow: 3px 3px 0px var(--td-shadow);
        font-family: var(--font-hand, cursive);
        font-size: 12.5px;
        font-weight: 700;
        z-index: 56;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition: opacity 0.18s ease, transform 0.2s ease, visibility 0.18s ease;
      }
      .cd-undo-bar.show {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transform: translateX(-50%) translateY(0);
      }
      .cd-undo-msg {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .cd-undo-btn {
        flex-shrink: 0;
        min-height: 30px;
        padding: 3px 12px;
        font-family: var(--font-hand, cursive);
        font-size: 12.5px;
        font-weight: 800;
        border-radius: var(--td-r-btn);
        border: 1.8px solid var(--td-line);
        background: var(--td-accent3);
        color: var(--td-badge-text);
        box-shadow: 1.5px 1.5px 0px var(--td-shadow);
        cursor: pointer;
        touch-action: manipulation;
      }
      @media (min-width: 860px) {
        .cd-undo-bar { bottom: 92px; }
      }
      html.px-mode.px-cozy .cd-undo-bar {
        box-shadow: 0 0 0 2px var(--td-sticker), 3px 5px 0px 1px var(--td-shadow);
      }

      html.px-mode .tidy-dock-dot {
        border-radius: var(--td-r-pill);
      }

      /* Tôn trọng người dùng giảm chuyển động */
      @media (prefers-reduced-motion: reduce) {
        .tidy-dock-dot,
        .cd-card.cd-today {
          animation: none !important;
        }
        .cd-card,
        .cd-progress-fill,
        .cd-undo-bar,
        #inkdayUtilityTray {
          transition: none !important;
        }
        .cd-card:hover {
          transform: none;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* -------------------------------------------------
     2. PHẦN A: NÚT ✨ TIỆN ÍCH CẠNH "+ THÊM LỊCH" & KHAY POP-UP
     ------------------------------------------------- */
  var tray = document.getElementById('inkdayUtilityTray');
  if (!tray) {
    tray = document.createElement('section');
    tray.id = 'inkdayUtilityTray';
    tray.className = 'tidy-empty collapsed';
    tray.setAttribute('aria-hidden', 'true');
    tray.innerHTML =
      '<div class="tidy-header">' +
        '<span class="tidy-title" id="tidyTitle">✨ Tiện ích</span>' +
        '<span class="tidy-header-actions">' +
          '<button type="button" class="tidy-toggle-btn" id="tidyFavBtn" title="Ghim 1–2 tiện ích hay dùng lên đầu khay">⭐ Ghim</button>' +
          '<button type="button" class="tidy-toggle-btn" id="tidyToggleBtn">Đóng ✕</button>' +
        '</span>' +
      '</div>' +
      '<div class="tidy-items" id="tidyItems"></div>' +
      '<div class="tidy-hint" id="tidyHint">Chạm vào tiện ích để ghim / bỏ ghim (tối đa 2). Ở chế độ thường, nhấn giữ khoảng 0,6 giây cũng ghim nhanh được nha.</div>';
    document.body.appendChild(tray);
  }

  var itemsHost = tray.querySelector('#tidyItems');
  if (!itemsHost) {
    itemsHost = document.createElement('div');
    itemsHost.className = 'tidy-items';
    itemsHost.id = 'tidyItems';
    tray.appendChild(itemsHost);
  }
  var toggleBtn = tray.querySelector('#tidyToggleBtn');
  var favBtn = tray.querySelector('#tidyFavBtn');
  var titleEl = tray.querySelector('#tidyTitle') || tray.querySelector('.tidy-title');
  var dockBtn = null;
  var dockDot = null;

  function getTrayGreeting() {
    if (favEditMode) return '⭐ Chạm tiện ích để ghim / bỏ ghim';
    if (badgeInfo.pz > 0 && badgeInfo.sv > 0) return '🔔 Có quà & cảnh báo đang chờ!';
    if (badgeInfo.pz > 0) return '🎁 Phố Xu có quà đang chờ nè!';
    if (badgeInfo.sv > 0) return '🚨 Két Sắt đang có cảnh báo!';
    var h = new Date().getHours();
    if (h >= 5 && h < 11) return '☀️ Chào buổi sáng nè!';
    if (h >= 11 && h < 14) return '🍚 Trưa rồi, nhớ nghỉ ngơi nha';
    if (h >= 14 && h < 18) return '🌤️ Chiều rồi, cố lên nè!';
    if (h >= 18 && h < 22) return '🌙 Tối thư thả nhé!';
    if (h >= 22) return '🌙 Khuya rồi, ngủ sớm nha!';
    return '😴 Khuya lắm rồi, đi ngủ đi nha!';
  }

  function updateTrayTitle() {
    if (!titleEl) return;
    var txt = getTrayGreeting();
    if (titleEl.textContent !== txt) titleEl.textContent = txt;
  }

  /* ---- Ghim tiện ích yêu thích (⭐) ---- */
  function loadFavs() {
    try {
      var raw = localStorage.getItem(FAV_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (k) { return typeof k === 'string' && k; }).slice(0, FAV_MAX);
    } catch (_) {
      return [];
    }
  }

  function saveFavs(arr) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(arr.slice(0, FAV_MAX))); } catch (_) {}
  }

  function identifyTrayItem(el) {
    var hay = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '') + ' ' + (el.textContent || ''))
      .replace(/\s+/g, ' ')
      .toLowerCase();
    var i;
    for (i = 0; i < TRAY_ITEM_DEFS.length; i++) {
      if (TRAY_ITEM_DEFS[i].test.test(hay)) {
        return { key: TRAY_ITEM_DEFS[i].key, order: TRAY_ITEM_DEFS[i].order, label: TRAY_ITEM_DEFS[i].label };
      }
    }
    if (el.classList.contains('tidy-sync-btn')) return { key: 'sync', order: 8, label: 'Đồng bộ' };
    var slug = String(el.id || (el.textContent || '').toLowerCase().replace(/[^a-z0-9à-ỹ]+/g, '-')).slice(0, 20);
    return { key: 'x-' + slug, order: 20, label: (el.textContent || '').trim().slice(0, 18) };
  }

  function applyTrayOrder() {
    var favs = loadFavs();
    Array.prototype.forEach.call(itemsHost.children, function (el) {
      if (el.classList.contains('tidy-hidden-redundant')) return;
      var info = identifyTrayItem(el);
      el.setAttribute('data-tidy-key', info.key);
      el.setAttribute('data-tidy-label', info.label);
      var fi = favs.indexOf(info.key);
      el.style.order = String(fi !== -1 ? (-20 + fi) : info.order);
      el.classList.add('tidy-member');
      el.classList.toggle('tidy-is-fav', fi !== -1);
    });
  }

  function toggleFav(el) {
    var key = el.getAttribute('data-tidy-key');
    if (!key) return;
    var label = el.getAttribute('data-tidy-label') || 'tiện ích';
    var favs = loadFavs();
    var idx = favs.indexOf(key);
    if (idx !== -1) {
      favs.splice(idx, 1);
      safeToast('Đã bỏ ghim "' + label + '"');
    } else {
      if (favs.length >= FAV_MAX) favs.shift();
      favs.push(key);
      safeToast('⭐ Đã ghim "' + label + '" lên đầu khay!');
    }
    saveFavs(favs);
    applyTrayOrder();
    safePlaySound('check');
  }

  function setFavEditMode(on) {
    favEditMode = Boolean(on);
    tray.classList.toggle('tidy-fav-mode', favEditMode);
    if (favBtn) {
      favBtn.classList.toggle('on', favEditMode);
      favBtn.textContent = favEditMode ? '✔ Xong' : '⭐ Ghim';
    }
    updateTrayTitle();
  }

  function setTrayOpen(openState) {
    isTrayOpen = Boolean(openState);
    if (!isTrayOpen && favEditMode) setFavEditMode(false);
    tray.classList.toggle('collapsed', !isTrayOpen);
    tray.setAttribute('aria-hidden', String(!isTrayOpen));
    if (dockBtn) {
      dockBtn.classList.toggle('tidy-open', isTrayOpen);
      dockBtn.setAttribute('aria-expanded', String(isTrayOpen));
    }
    if (isTrayOpen) {
      applyTrayOrder();
      syncDockNotificationDot();
      updateTrayTitle();
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      setTrayOpen(false);
      safePlaySound('tap');
    });
  }
  if (favBtn) {
    favBtn.addEventListener('click', function () {
      setFavEditMode(!favEditMode);
      safePlaySound('tap');
    });
  }

  // Gắn nút "✨ Tiện ích" đứng ngay cạnh nút "+ THÊM LỊCH" trong .bottom-dock
  function mountDockUtilityButton() {
    var bottomDock = document.querySelector('.bottom-dock');
    if (!bottomDock) return;

    bottomDock.classList.add('tidy-dock-4');

    dockBtn = document.getElementById('tidyDockBtn');
    if (!dockBtn) {
      dockBtn = document.createElement('button');
      dockBtn.type = 'button';
      dockBtn.id = 'tidyDockBtn';
      dockBtn.className = 'sketch-btn';
      dockBtn.setAttribute('aria-expanded', 'false');
      dockBtn.title = 'Mở khay Tiện ích (Phố Xu, Két Sắt, Sổ Có Hồn, Boss, Đồng bộ...)';
      dockBtn.innerHTML = '✨ Tiện ích<span class="tidy-dock-dot" id="tidyDockDot"></span>';

      dockBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        setTrayOpen(!isTrayOpen);
        safePlaySound('tap');
      });
    }

    dockDot = dockBtn.querySelector('#tidyDockDot');

    var addBtn = document.getElementById('btnOpenAdd') ||
      bottomDock.querySelector('.sketch-btn.primary') ||
      Array.from(bottomDock.querySelectorAll('button')).find(function (b) {
        return /thêm\s*lịch/i.test(b.textContent || '');
      });

    if (addBtn && addBtn.parentNode === bottomDock) {
      if (addBtn.nextElementSibling !== dockBtn) {
        if (addBtn.nextSibling) bottomDock.insertBefore(dockBtn, addBtn.nextSibling);
        else bottomDock.appendChild(dockBtn);
      }
    } else if (dockBtn.parentNode !== bottomDock) {
      bottomDock.appendChild(dockBtn);
    }

    dockBtn.classList.toggle('tidy-open', isTrayOpen);
    dockBtn.classList.toggle('tidy-empty-btn', tray.classList.contains('tidy-empty'));
  }

  function memberFromTarget(target) {
    var node = target && target.nodeType === 1 ? target : (target && target.parentNode) || null;
    while (node && node !== itemsHost && node !== document.body) {
      if (node.parentNode === itemsHost) return node;
      node = node.parentNode;
    }
    return null;
  }

  /* Nhấn giữ ~0.6s để ghim nhanh; chế độ ⭐ Ghim thì chạm là ghim */
  var lpTimer = null;
  var lpFired = false;
  var lpStart = null;

  itemsHost.addEventListener('pointerdown', function (e) {
    lpFired = false;
    if (favEditMode) return;
    var el = memberFromTarget(e.target);
    if (!el || el.classList.contains('tidy-hidden-redundant')) return;
    lpStart = { x: e.clientX, y: e.clientY };
    clearTimeout(lpTimer);
    lpTimer = setTimeout(function () {
      lpTimer = null;
      lpFired = true;
      toggleFav(el);
      try { if (navigator.vibrate) navigator.vibrate(18); } catch (_) {}
    }, 600);
  }, { passive: true });

  itemsHost.addEventListener('pointermove', function (e) {
    if (!lpTimer || !lpStart) return;
    if (Math.abs(e.clientX - lpStart.x) > 10 || Math.abs(e.clientY - lpStart.y) > 10) {
      clearTimeout(lpTimer);
      lpTimer = null;
    }
  }, { passive: true });

  function endLongPress() {
    if (lpTimer) {
      clearTimeout(lpTimer);
      lpTimer = null;
    }
    if (lpFired) {
      setTimeout(function () { lpFired = false; }, 350);
    }
  }
  itemsHost.addEventListener('pointerup', endLongPress, { passive: true });
  itemsHost.addEventListener('pointercancel', endLongPress, { passive: true });
  itemsHost.addEventListener('pointerleave', function () {
    if (lpTimer) {
      clearTimeout(lpTimer);
      lpTimer = null;
    }
  }, { passive: true });

  itemsHost.addEventListener('contextmenu', function (e) {
    if (lpFired || lpTimer || favEditMode) e.preventDefault();
  });

  // Capture: nuốt click sau khi nhấn giữ / trong chế độ ghim, để không mở nhầm tiện ích
  itemsHost.addEventListener('click', function (e) {
    var el = memberFromTarget(e.target);
    if (lpFired) {
      lpFired = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (favEditMode && el) {
      e.preventDefault();
      e.stopPropagation();
      toggleFav(el);
    }
  }, true);

  // Tự đóng khay tiện ích khi bấm vào 1 tiện ích bên trong (kể cả Két Sắt / Sổ Có Hồn)
  itemsHost.addEventListener('click', function (e) {
    if (favEditMode) return;
    if (memberFromTarget(e.target)) {
      setTimeout(function () { setTrayOpen(false); }, 80);
    }
  });

  // Tự đóng khay tiện ích khi chạm ra ngoài hoặc bấm phím Esc
  document.addEventListener('pointerdown', function (e) {
    if (!isTrayOpen) return;
    var t = e.target instanceof Element ? e.target : null;
    if (t && (t.closest('#inkdayUtilityTray') || t.closest('#tidyDockBtn'))) return;
    setTrayOpen(false);
  }, { passive: true });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (favEditMode) {
        setFavEditMode(false);
      } else if (isTrayOpen) {
        setTrayOpen(false);
      }
      var cdM = document.getElementById('countdownModal');
      if (cdM && cdM.classList.contains('open')) cdM.classList.remove('open');
    }
  });

  /* ---- Chấm thông báo thông minh: gộp Phố Xu + Két Sắt ---- */
  function readBadgeCount(el) {
    if (!el || el.hidden) return 0;
    if (el.getAttribute('aria-hidden') === 'true') return 0;
    var cs;
    try { cs = window.getComputedStyle(el); } catch (_) { return 0; }
    if (!cs || cs.display === 'none' || cs.opacity === '0') return 0;
    if (!(el.offsetWidth > 0 || el.offsetHeight > 0)) return 0;
    var txt = (el.textContent || '').trim();
    if (!txt) return 1;
    var n = parseInt(txt.replace(/[^0-9]/g, ''), 10);
    if (isNaN(n)) return 1;
    return n;
  }

  function computeBadgeInfo() {
    var info = { pz: 0, sv: 0, total: 0 };
    var nodes = itemsHost.querySelectorAll('.pz-dock-badge, [data-tidy-key="phoxu"] .badge, .sv-tray-dot');
    Array.prototype.forEach.call(nodes, function (el) {
      var c = readBadgeCount(el);
      if (c <= 0) return;
      if (el.classList.contains('sv-tray-dot')) info.sv += c;
      else info.pz += c;
    });
    info.total = info.pz + info.sv;
    return info;
  }

  function syncDockNotificationDot() {
    badgeInfo = computeBadgeInfo();
    if (dockDot) {
      if (badgeInfo.total > 0) {
        dockDot.textContent = badgeInfo.total <= 9 ? String(badgeInfo.total) : '9+';
        dockDot.classList.add('show');
      } else {
        dockDot.textContent = '';
        dockDot.classList.remove('show');
      }
    }
    if (dockBtn) {
      dockBtn.setAttribute(
        'aria-label',
        badgeInfo.total > 0 ? ('Tiện ích, có ' + badgeInfo.total + ' thông báo') : 'Tiện ích'
      );
    }
    updateTrayTitle();
  }

  function isProtectedRoot(el) {
    if (!el || el.nodeType !== 1) return true;
    if (['SCRIPT', 'STYLE', 'LINK', 'CANVAS'].indexOf(el.tagName) !== -1) return true;
    return Boolean(
      el.matches('#inkdayUtilityTray, #inkdayCountdownBox, #countdownModal, #cdUndoBar, .bottom-dock, .modal-backdrop, .pz-backdrop, .gh-modal-bg, #toast, #doodleCanvas, #blinkLayer, .app-shell, #sdCornerDock, #sdControlModal, #sdWishPopup, #sdCountdownPill, #sdFloatingBubble, #sparklePopover, #sparkleSwipePill, #inkBackTopBtn, #svVaultModal, #pxStudioModal, #svToastFloat, #pxModeBtn, [id^="svVault"], [id^="pxStudio"]')
    );
  }

  function isModalOrTooBig(el) {
    var cs = window.getComputedStyle(el);
    if (cs.position !== 'fixed') return true;
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return true;

    var meta = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '')).toLowerCase();
    if (/(modal|backdrop|overlay|dialog|popup|sheet|drawer)/.test(meta)) return true;
    if (el.querySelector('input, textarea, select, form, h1, h2, h3, h4')) return true;

    var r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.height > 260) return true;
    return false;
  }

  function classifyFloatingText(rawText) {
    var txt = (rawText || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!txt || txt.length > 28) return null;

    if (txt.indexOf('cày cùng thỏ') !== -1) return { action: 'hide' };
    if (txt.indexOf('phố xu') !== -1) return { action: 'adopt', isSync: false };
    if (txt.indexOf('túi mù') !== -1) return { action: 'adopt', isSync: false };
    if (txt.indexOf('boss') !== -1) return { action: 'adopt', isSync: false };
    if (txt.indexOf('vào trận') !== -1) return { action: 'adopt', isSync: false };
    if (txt.indexOf('tổng kết') !== -1) return { action: 'adopt', isSync: false };
    if (txt.indexOf('vứt tạm') !== -1) return { action: 'adopt', isSync: false };

    if (
      txt.indexOf('lưu') === -1 &&
      txt.indexOf('đẩy') === -1 &&
      txt.indexOf('kéo') === -1 &&
      (txt.indexOf('đã đồng bộ') !== -1 ||
        txt.indexOf('đang đồng bộ') !== -1 ||
        txt.indexOf('chưa đồng bộ') !== -1 ||
        txt.indexOf('đồng bộ') !== -1 ||
        txt.indexOf('sync') !== -1 ||
        txt.indexOf('offline') !== -1)
    ) {
      return { action: 'adopt', isSync: true };
    }
    return null;
  }

  function adoptIntoTray(el, info) {
    el.classList.add('tidy-adopted-btn');
    if (info.isSync) el.classList.add('tidy-sync-btn');
    itemsHost.appendChild(el);
  }

  function dedupeSyncButtons() {
    var syncBtns = Array.from(itemsHost.querySelectorAll('.tidy-sync-btn'));
    if (syncBtns.length <= 1) {
      syncBtns.forEach(function (b) { b.classList.remove('tidy-hidden-redundant'); });
      return;
    }
    var keeper = syncBtns.find(function (b) { return (b.textContent || '').toLowerCase().indexOf('đồng bộ') !== -1; });
    if (!keeper) keeper = syncBtns[syncBtns.length - 1];
    syncBtns.forEach(function (b) { b.classList.toggle('tidy-hidden-redundant', b !== keeper); });
  }

  function hideEmptyShell(container) {
    container.classList.add('tidy-hidden-shell');
    if (container.style.display !== 'none') {
      container.style.setProperty('display', 'none', 'important');
    }
  }

  function processFixedContainer(container) {
    if (isProtectedRoot(container)) return;
    var isUpgradeDock = container.id === 'id-upgrade-dock';
    if (!isUpgradeDock && (container.classList.contains('tidy-hidden-shell') || container.classList.contains('tidy-hidden-redundant'))) return;
    if (isModalOrTooBig(container)) return;

    var selfButtons = Array.from(container.querySelectorAll('button, [role="button"], a'));
    if (isUpgradeDock && selfButtons.length === 0) {
      hideEmptyShell(container);
      return;
    }

    if (selfButtons.length === 0) {
      var selfInfo = classifyFloatingText(container.textContent);
      if (selfInfo) {
        if (selfInfo.action === 'hide') container.classList.add('tidy-hidden-redundant');
        else adoptIntoTray(container, selfInfo);
        return;
      }

      var subDivs = Array.from(container.children);
      var touched = false;
      subDivs.forEach(function (child) {
        var info = classifyFloatingText(child.textContent);
        if (!info) return;
        touched = true;
        if (info.action === 'hide') child.classList.add('tidy-hidden-redundant');
        else adoptIntoTray(child, info);
      });
      if (touched) {
        var left = Array.from(container.children).filter(function (c) {
          return !c.classList.contains('tidy-hidden-redundant') && window.getComputedStyle(c).display !== 'none';
        });
        if (left.length === 0) hideEmptyShell(container);
      }
      return;
    }

    var adoptedAny = false;
    selfButtons.forEach(function (btn) {
      if (btn.classList.contains('tidy-hidden-redundant')) return;
      var info = classifyFloatingText(btn.textContent);
      if (!info) return;
      adoptedAny = true;
      if (info.action === 'hide') btn.classList.add('tidy-hidden-redundant');
      else adoptIntoTray(btn, info);
    });

    if (adoptedAny || isUpgradeDock) {
      var leftVisible = Array.from(container.querySelectorAll('button, [role="button"], a')).filter(function (b) {
        return !b.classList.contains('tidy-hidden-redundant') && window.getComputedStyle(b).display !== 'none';
      });
      if (leftVisible.length === 0) hideEmptyShell(container);
    }
  }

  // Cập nhật trạng thái khay sau khi có thành viên mới (Két Sắt, Sổ Có Hồn, Phố Xu...)
  function refreshTrayState() {
    dedupeSyncButtons();
    applyTrayOrder();
    var activeCount = Array.prototype.filter.call(itemsHost.children, function (el) {
      return !el.classList.contains('tidy-hidden-redundant');
    }).length;
    tray.classList.toggle('tidy-empty', activeCount === 0);
    if (dockBtn) dockBtn.classList.toggle('tidy-empty-btn', activeCount === 0);
    if (activeCount === 0 && isTrayOpen) setTrayOpen(false);
    syncDockNotificationDot();
  }

  function organizeFloatingUI() {
    if (isOrganizing) return;
    isOrganizing = true;
    try {
      mountDockUtilityButton();

      var oldDock = document.getElementById('id-upgrade-dock');
      if (oldDock) processFixedContainer(oldDock);

      Array.from(document.body.children).forEach(processFixedContainer);

      var appShell = document.querySelector('.app-shell');
      if (appShell) {
        Array.from(appShell.children).forEach(function (child) {
          if (child.matches('#inkdayCountdownBox, .top-bar, .control-strip, .mascot-card, .calendar-card, .day-section-head, .energy-bar-card, .task-list, .desktop-top-row, .desktop-workspace')) {
            return;
          }
          processFixedContainer(child);
        });
      }

      refreshTrayState();
    } catch (err) {
      /* không để lỗi nhỏ làm sập add-on */
    } finally {
      isOrganizing = false;
      // Bỏ các mutation do chính add-on tạo ra -> không tự quét lại vô ích
      try { if (observer) observer.takeRecords(); } catch (_) {}
    }
  }

  /* -------------------------------------------------
     3. PHẦN B: THANH ĐẾM NGƯỢC (COUNTDOWN PRO)
     ------------------------------------------------- */
  function ensureCountdownState() {
    if (typeof state === 'undefined' || !state) return false;
    if (!Array.isArray(state.countdowns)) state.countdowns = [];
    return true;
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function parseYmdSafe(dateStr) {
    if (typeof dateStr !== 'string') return null;
    var parts = dateStr.split('-');
    if (parts.length !== 3) return null;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    var dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }

  function todayMid() {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function formatDateInput(dt) {
    return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
  }

  function todayKey() {
    return formatDateInput(new Date());
  }

  function buildYmd(y, m0, d) {
    var dim = new Date(y, m0 + 1, 0).getDate();
    return y + '-' + pad2(m0 + 1) + '-' + pad2(Math.min(d, dim));
  }

  // Mốc lặp mỗi năm: nếu đã qua ngày của năm nay thì đẩy sang năm kế tiếp (29/2 tự lùi về 28/2)
  function getEffectiveDate(item) {
    var base = item && item.date;
    if (!item || item.repeatYearly !== true) return base;
    var bd = parseYmdSafe(base);
    if (!bd) return base;
    var today = todayMid();
    if (bd.getTime() >= today.getTime()) return base;
    var y = today.getFullYear();
    var cand = buildYmd(y, bd.getMonth(), bd.getDate());
    var cd = parseYmdSafe(cand);
    if (!cd || cd.getTime() < today.getTime()) cand = buildYmd(y + 1, bd.getMonth(), bd.getDate());
    return cand;
  }

  function calcDaysDiff(dateStr) {
    var target = parseYmdSafe(dateStr);
    if (!target) return 0;
    return Math.round((target.getTime() - todayMid().getTime()) / DAY_MS);
  }

  function calcHoursLeft(dateStr) {
    var target = parseYmdSafe(dateStr);
    if (!target) return '';
    var ms = target.getTime() - Date.now();
    if (ms <= 0) return 'Đang diễn ra!';
    var totalMin = Math.floor(ms / 60000);
    var h = Math.floor(totalMin / 60);
    var m = totalMin % 60;
    return '⏱ ' + h + 'g ' + m + 'p';
  }

  function formatVnDate(dateStr) {
    if (typeof dateStr !== 'string') return '';
    var parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  /* ---- Thanh hoàn tác ---- */
  function ensureUndoBar() {
    var bar = document.getElementById('cdUndoBar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'cdUndoBar';
    bar.className = 'cd-undo-bar';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.innerHTML = '<span class="cd-undo-msg"></span><button type="button" class="cd-undo-btn">↩ Hoàn tác</button>';
    document.body.appendChild(bar);
    bar.querySelector('.cd-undo-btn').addEventListener('click', function () {
      var fn = undoFn;
      hideUndoBar();
      if (typeof fn === 'function') {
        try { fn(); } catch (_) {}
      }
    });
    return bar;
  }

  function hideUndoBar() {
    clearTimeout(undoTimer);
    undoTimer = null;
    undoFn = null;
    var bar = document.getElementById('cdUndoBar');
    if (bar) bar.classList.remove('show');
  }

  function showUndoBar(msg, fn) {
    var bar = ensureUndoBar();
    bar.querySelector('.cd-undo-msg').textContent = msg;
    undoFn = fn;
    bar.classList.add('show');
    clearTimeout(undoTimer);
    undoTimer = setTimeout(hideUndoBar, 5000);
  }

  function removeCountdowns(ids, message) {
    if (!ensureCountdownState()) return;
    var removed = state.countdowns.filter(function (c) { return c && ids.indexOf(c.id) !== -1; });
    if (!removed.length) return;
    state.countdowns = state.countdowns.filter(function (c) { return !(c && ids.indexOf(c.id) !== -1); });
    safeSaveState();
    renderCountdowns();
    safePlaySound('tap');
    showUndoBar(message, function () {
      if (!ensureCountdownState()) return;
      removed.forEach(function (r) {
        var exists = state.countdowns.some(function (c) { return c && c.id === r.id; });
        if (!exists) state.countdowns.push(r);
      });
      safeSaveState();
      renderCountdowns();
      safePlaySound('check');
      safeToast('↩️ Đã hoàn tác!');
    });
  }

  function clearPendingDelete() {
    clearTimeout(pendingDelTimer);
    pendingDelTimer = null;
    pendingDelId = null;
  }

  /* ---- Form thêm / sửa mốc ---- */
  function syncNoteCount() {
    var noteIn = document.getElementById('cdInputNote');
    var cnt = document.getElementById('cdNoteCount');
    if (!noteIn || !cnt) return;
    cnt.textContent = Array.from(noteIn.value).length + '/' + NOTE_MAX;
  }

  function syncToneChips(modal) {
    modal.querySelectorAll('#cdToneChips .cd-tone-chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-tone') === selectedCdTone);
    });
  }

  function syncIconChips(modal) {
    modal.querySelectorAll('#cdIconChips .choice-chip').forEach(function (c) {
      c.classList.toggle('active', c.dataset.icon === selectedCdIcon);
    });
  }

  function createCountdownModal() {
    if (document.getElementById('countdownModal')) return;
    var modal = document.createElement('div');
    modal.id = 'countdownModal';
    modal.className = 'modal-backdrop';
    modal.innerHTML =
      '<div class="sketch-card modal-sheet">' +
        '<div class="modal-head">' +
          '<h3 class="modal-title" id="cdModalTitle">⏳ Ghim ngày đại sự</h3>' +
          '<button type="button" class="sketch-btn icon-pill" id="btnCloseCdModal" aria-label="Đóng">✕</button>' +
        '</div>' +
        '<form id="cdForm">' +
          '<div class="form-group">' +
            '<label class="form-label">Tên sự kiện / Deadline lớn *</label>' +
            '<input type="text" id="cdInputTitle" class="sketch-input" placeholder="VD: Thi cuối kỳ, Sinh nhật, Tết, Nộp đồ án..." required maxlength="50" />' +
            '<div class="cd-quick-dates">' +
              '<button type="button" class="cd-mini-btn" data-tpl="exam">📚 Thi cuối kỳ</button>' +
              '<button type="button" class="cd-mini-btn" data-tpl="birthday">🎂 Sinh nhật</button>' +
              '<button type="button" class="cd-mini-btn" data-tpl="deadline">🎯 Deadline lớn</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Ngày diễn ra *</label>' +
            '<input type="date" id="cdInputDate" class="sketch-input" required />' +
            '<div class="cd-quick-dates">' +
              '<button type="button" class="cd-mini-btn" data-qd-days="7">+7 ngày</button>' +
              '<button type="button" class="cd-mini-btn" data-qd-days="14">+14 ngày</button>' +
              '<button type="button" class="cd-mini-btn" data-qd-days="30">+30 ngày</button>' +
              '<button type="button" class="cd-mini-btn" id="cdQdTet" data-qd-exact="2027-02-06">🧧 Tết 2027</button>' +
            '</div>' +
            '<label class="cd-check-row"><input type="checkbox" id="cdInputRepeat" /> <span>🔁 Lặp mỗi năm (hợp sinh nhật, kỷ niệm)</span></label>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Lời nhắn động lực (tối đa ' + NOTE_MAX + ' ký tự)</label>' +
            '<input type="text" id="cdInputNote" class="sketch-input" placeholder="VD: Cố lên GPA 3.2+ 🔥 / Nhớ mua quà trước 2 ngày" />' +
            '<div class="cd-note-count" id="cdNoteCount">0/' + NOTE_MAX + '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Màu thẻ</label>' +
            '<div class="cd-quick-dates" id="cdToneChips">' +
              '<button type="button" class="cd-tone-chip active" data-tone="theme"><span class="cd-tone-dot"></span>Theo Theme</button>' +
              '<button type="button" class="cd-tone-chip" data-tone="strawberry"><span class="cd-tone-dot"></span>Hồng Dâu</button>' +
              '<button type="button" class="cd-tone-chip" data-tone="matcha"><span class="cd-tone-dot"></span>Matcha Dịu</button>' +
              '<button type="button" class="cd-tone-chip" data-tone="sky"><span class="cd-tone-dot"></span>Bầu Trời Mây</button>' +
              '<button type="button" class="cd-tone-chip" data-tone="honey"><span class="cd-tone-dot"></span>Vàng Mật Ong</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Chọn biểu tượng</label>' +
            '<div class="chip-row" id="cdIconChips">' +
              '<button type="button" class="choice-chip active" data-icon="🔥">🔥 Thi / Gấp</button>' +
              '<button type="button" class="choice-chip" data-icon="🎯">🎯 Mục tiêu</button>' +
              '<button type="button" class="choice-chip" data-icon="🎂">🎂 Sinh nhật</button>' +
              '<button type="button" class="choice-chip" data-icon="✈️">✈️ Du lịch</button>' +
              '<button type="button" class="choice-chip" data-icon="💖">💖 Kỷ niệm</button>' +
              '<button type="button" class="choice-chip" data-icon="🦢">🦢 Sự kiện VIP</button>' +
            '</div>' +
          '</div>' +
          '<button type="submit" class="sketch-btn primary" id="cdSubmitBtn" style="width:100%; padding:11px; font-size:15px; margin-top:6px;">⏳ Ghim lên thanh Đếm Ngược</button>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) modal.classList.remove('open');
    });
    modal.querySelector('#btnCloseCdModal').addEventListener('click', function () {
      modal.classList.remove('open');
    });

    modal.querySelectorAll('[data-qd-days]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dt = new Date();
        dt.setDate(dt.getDate() + parseInt(btn.getAttribute('data-qd-days'), 10));
        document.getElementById('cdInputDate').value = formatDateInput(dt);
        safePlaySound('tap');
      });
    });
    modal.querySelectorAll('[data-qd-exact]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.getElementById('cdInputDate').value = btn.getAttribute('data-qd-exact');
        var titleIn = document.getElementById('cdInputTitle');
        if (titleIn && !titleIn.value.trim()) titleIn.value = 'Tết Đinh Mùi 2027';
        safePlaySound('tap');
      });
    });

    // Mẫu nhanh 1 chạm
    modal.querySelectorAll('[data-tpl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tpl = CD_TEMPLATES[btn.getAttribute('data-tpl')];
        if (!tpl) return;
        document.getElementById('cdInputTitle').value = tpl.title;
        selectedCdIcon = tpl.icon;
        syncIconChips(modal);
        document.getElementById('cdInputRepeat').checked = tpl.repeat;
        if (selectedCdTone === 'theme') {
          selectedCdTone = tpl.tone;
          syncToneChips(modal);
        }
        if (!editingCdId && tpl.days > 0) {
          var dt = new Date();
          dt.setDate(dt.getDate() + tpl.days);
          document.getElementById('cdInputDate').value = formatDateInput(dt);
        }
        safePlaySound('tap');
      });
    });

    modal.querySelectorAll('#cdIconChips .choice-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        selectedCdIcon = chip.dataset.icon;
        syncIconChips(modal);
      });
    });

    modal.querySelectorAll('#cdToneChips .cd-tone-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        selectedCdTone = normalizeTone(chip.getAttribute('data-tone'));
        syncToneChips(modal);
        safePlaySound('tap');
      });
    });

    var noteIn = modal.querySelector('#cdInputNote');
    noteIn.addEventListener('input', function () {
      var cut = limitChars(noteIn.value, NOTE_MAX);
      if (cut !== noteIn.value) noteIn.value = cut;
      syncNoteCount();
    });

    modal.querySelector('#cdForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!ensureCountdownState()) return;
      var title = document.getElementById('cdInputTitle').value.trim();
      var date = document.getElementById('cdInputDate').value;
      if (!title || !parseYmdSafe(date)) return;
      var note = limitChars(document.getElementById('cdInputNote').value.trim(), NOTE_MAX);
      var repeatYearly = Boolean(document.getElementById('cdInputRepeat').checked);
      var tone = normalizeTone(selectedCdTone);

      if (editingCdId) {
        var target = state.countdowns.find(function (c) { return c && c.id === editingCdId; });
        if (target) {
          target.title = title;
          target.date = date;
          target.icon = selectedCdIcon;
          target.color = tone;
          target.note = note;
          target.repeatYearly = repeatYearly;
        }
        editingCdId = null;
        safeSaveState();
        safePlaySound('check');
        modal.classList.remove('open');
        renderCountdowns();
        safeToast('✏️ Đã cập nhật mốc "' + title + '"!');
        return;
      }

      var newItem = {
        id: 'cd-' + Date.now(),
        title: title,
        date: date,
        icon: selectedCdIcon,
        color: tone,
        note: note,
        repeatYearly: repeatYearly,
        createdAt: formatDateInput(new Date()),
        pinned: false
      };
      state.countdowns.push(newItem);

      safeSaveState();
      safePlaySound('check');
      modal.classList.remove('open');
      renderCountdowns();

      var diff = calcDaysDiff(getEffectiveDate(newItem));
      safeToast(diff >= 0 ? ('Đã ghim "' + title + '" (còn ' + diff + ' ngày)! ⏳') : ('Đã ghim "' + title + '"!'));
    });
  }

  function openCountdownForm(existingItem) {
    createCountdownModal();
    var modal = document.getElementById('countdownModal');
    var titleHead = modal.querySelector('#cdModalTitle');
    var submitBtn = modal.querySelector('#cdSubmitBtn');
    var inputTitle = document.getElementById('cdInputTitle');
    var inputDate = document.getElementById('cdInputDate');
    var inputNote = document.getElementById('cdInputNote');
    var inputRepeat = document.getElementById('cdInputRepeat');

    if (existingItem) {
      editingCdId = existingItem.id;
      titleHead.textContent = '✏️ Chỉnh sửa ngày đại sự';
      submitBtn.textContent = '💾 Lưu thay đổi';
      inputTitle.value = existingItem.title || '';
      inputDate.value = existingItem.date || formatDateInput(new Date());
      inputNote.value = limitChars(existingItem.note || '', NOTE_MAX);
      inputRepeat.checked = existingItem.repeatYearly === true;
      selectedCdIcon = existingItem.icon || '🔥';
      selectedCdTone = normalizeTone(existingItem.color);
    } else {
      editingCdId = null;
      titleHead.textContent = '⏳ Ghim ngày đại sự';
      submitBtn.textContent = '⏳ Ghim lên thanh Đếm Ngược';
      inputTitle.value = '';
      inputNote.value = '';
      inputRepeat.checked = false;
      var defDate = new Date();
      defDate.setDate(defDate.getDate() + 7);
      inputDate.value = formatDateInput(defDate);
      selectedCdIcon = '🔥';
      selectedCdTone = 'theme';
    }

    // Nút Tết 2027 tự ẩn khi Tết đã qua
    var tetBtn = document.getElementById('cdQdTet');
    if (tetBtn) {
      var tetDate = parseYmdSafe('2027-02-06');
      tetBtn.style.display = tetDate && tetDate.getTime() >= todayMid().getTime() ? '' : 'none';
    }

    syncIconChips(modal);
    syncToneChips(modal);
    syncNoteCount();

    modal.classList.add('open');
    setTimeout(function () { inputTitle.focus(); }, 120);
    safePlaySound('tap');
  }

  function mountCountdownBox() {
    if (document.getElementById('inkdayCountdownBox')) return;
    var anchor = document.querySelector('.day-section-head');
    if (!anchor || !anchor.parentNode) return;

    var box = document.createElement('section');
    box.id = 'inkdayCountdownBox';
    box.className = 'sketch-card' + (isCdCollapsed ? ' cd-collapsed' : '');
    box.innerHTML =
      '<div class="cd-head">' +
        '<div class="cd-title-wrap">' +
          '<span class="cd-title">⏳ Đếm ngược ngày đại sự (<span id="cdCountNum">0</span>)</span>' +
          '<span class="cd-collapsed-peek" id="cdCollapsedPeek"></span>' +
        '</div>' +
        '<div class="cd-head-actions">' +
          '<button type="button" class="cd-mini-btn cd-hidden" id="btnCleanCd" title="Dọn các mốc không lặp đã qua ngày" aria-label="Dọn mốc cũ">🧹<span class="cd-clean-label"> Dọn mốc cũ</span></button>' +
          '<button type="button" class="cd-mini-btn add" id="btnAddCountdown">+ Ghim<span class="cd-hide-xs"> ngày</span></button>' +
          '<button type="button" class="cd-mini-btn" id="btnToggleCd"></button>' +
        '</div>' +
      '</div>' +
      '<div class="cd-strip" id="cdStrip"></div>';

    anchor.parentNode.insertBefore(box, anchor);

    var toggleCdBtn = box.querySelector('#btnToggleCd');
    function syncCdToggleText() {
      toggleCdBtn.textContent = isCdCollapsed ? 'Mở ▾' : 'Gọn ▴';
    }
    syncCdToggleText();

    toggleCdBtn.addEventListener('click', function () {
      isCdCollapsed = !isCdCollapsed;
      box.classList.toggle('cd-collapsed', isCdCollapsed);
      try { localStorage.setItem(CD_COLLAPSE_KEY, String(isCdCollapsed)); } catch (_) {}
      syncCdToggleText();
      safePlaySound('tap');
      if (!isCdCollapsed) renderCountdowns();
    });

    box.querySelector('#btnAddCountdown').addEventListener('click', function () {
      openCountdownForm(null);
    });

    box.querySelector('#btnCleanCd').addEventListener('click', function () {
      if (!ensureCountdownState()) return;
      var ids = [];
      state.countdowns.forEach(function (c) {
        if (!c || c.repeatYearly === true || !parseYmdSafe(c.date)) return;
        if (calcDaysDiff(c.date) < 0) ids.push(c.id);
      });
      if (!ids.length) return;
      removeCountdowns(ids, '🧹 Đã dọn ' + ids.length + ' mốc cũ');
    });
  }

  function jumpToDate(dateStr) {
    try {
      if (typeof parseDateKey !== 'function' || typeof renderAll !== 'function') return false;
      if (typeof selectedDate === 'undefined' || typeof viewYear === 'undefined' || typeof viewMonth === 'undefined') return false;
      var dObj = parseDateKey(dateStr);
      if (!dObj || isNaN(dObj.getTime())) return false;
      selectedDate = dateStr;
      viewYear = dObj.getFullYear();
      viewMonth = dObj.getMonth();
      renderAll();
      return true;
    } catch (_) {
      return false;
    }
  }

  function buildCard(entry) {
    var item = entry.item;
    var diff = entry.diff;
    var eff = entry.eff;
    var statusClass = '';
    var badgeText = '';
    var liveSub = '';

    if (diff === 0) {
      statusClass = 'cd-today';
      badgeText = 'HÔM NAY!! 🔥';
      liveSub = '🎉 Tới ngày rồi!';
    } else if (diff > 0 && diff <= 3) {
      statusClass = 'cd-urgent';
      badgeText = 'Còn ' + diff + ' ngày!';
      liveSub = calcHoursLeft(eff);
    } else if (diff > 3) {
      badgeText = 'Còn ' + diff + ' ngày';
    } else {
      statusClass = 'cd-past';
      badgeText = 'Qua ' + Math.abs(diff) + ' ngày';
    }

    // % thanh tiến độ: mốc lặp tính theo vòng 365 ngày; mốc thường tính từ ngày tạo (mặc định 30 ngày)
    var pct = 100;
    if (diff > 0) {
      var totalSpan = 30;
      if (item.repeatYearly === true) {
        totalSpan = 365;
      } else if (item.createdAt) {
        var cDate = parseYmdSafe(item.createdAt);
        var tDate = parseYmdSafe(eff);
        if (cDate && tDate) {
          var createdDiff = Math.round((tDate.getTime() - cDate.getTime()) / DAY_MS);
          if (createdDiff > 0) totalSpan = Math.max(createdDiff, diff);
        }
      }
      pct = Math.max(6, Math.min(98, Math.round(((totalSpan - diff) / totalSpan) * 100)));
    }

    var tone = normalizeTone(item.color);
    var confirming = pendingDelId === item.id;
    var note = limitChars(item.note || '', NOTE_MAX);

    var card = document.createElement('div');
    card.className = 'cd-card' +
      (statusClass ? ' ' + statusClass : '') +
      (item.pinned ? ' cd-pinned' : '') +
      (tone !== 'theme' ? ' cd-toned cd-tone-' + tone : '') +
      (confirming ? ' cd-confirming' : '');
    card.title = 'Bấm để nhảy lịch tới ngày này';
    card.innerHTML =
      '<div class="cd-card-top">' +
        '<span class="cd-badge">' + escHtml(item.icon || '⏳') + ' ' + badgeText + '</span>' +
        '<span class="cd-card-tools">' +
          '<button type="button" class="cd-icon-btn cd-pin-btn ' + (item.pinned ? 'pinned' : '') + '" title="Ghim ưu tiên lên đầu" aria-label="Ghim ưu tiên" aria-pressed="' + (item.pinned ? 'true' : 'false') + '">📌</button>' +
          '<button type="button" class="cd-icon-btn cd-edit-btn" title="Chỉnh sửa" aria-label="Chỉnh sửa mốc">✎</button>' +
          '<button type="button" class="cd-icon-btn cd-del-btn' + (confirming ? ' confirming' : '') + '" title="' + (confirming ? 'Bấm lần nữa để xóa' : 'Gỡ bỏ') + '" aria-label="' + (confirming ? 'Xác nhận xóa mốc' : 'Gỡ bỏ mốc') + '">' + (confirming ? 'Xóa?' : '✕') + '</button>' +
        '</span>' +
      '</div>' +
      '<div class="cd-name"' + (item.repeatYearly === true ? ' title="Lặp mỗi năm"' : '') + '>' + (item.repeatYearly === true ? '🔁 ' : '') + escHtml(item.title) + '</div>' +
      '<div class="cd-date-sub"><span>📅 ' + formatVnDate(eff) + '</span>' + (liveSub ? '<span>' + escHtml(liveSub) + '</span>' : '') + '</div>' +
      (note ? '<div class="cd-note" title="' + escHtml(note) + '">💬 ' + escHtml(note) + '</div>' : '') +
      '<div class="cd-progress-track"><div class="cd-progress-fill" style="width:' + pct + '%"></div></div>';

    card.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.cd-card-tools')) return;
      if (diff === 0 && !prefersReducedMotion()) {
        var rect = card.getBoundingClientRect();
        safeBurst(rect.left + rect.width / 2, rect.top, true);
      }
      if (jumpToDate(eff)) {
        safePlaySound('tap');
        safeToast('Đã mở lịch ngày ' + formatVnDate(eff) + '!');
      }
    });

    card.querySelector('.cd-pin-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      item.pinned = !item.pinned;
      safeSaveState();
      renderCountdowns();
      safePlaySound('check');
      safeToast(item.pinned ? ('📌 Đã ghim ưu tiên "' + item.title + '"!') : 'Đã bỏ ghim ưu tiên.');
    });

    card.querySelector('.cd-edit-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      clearPendingDelete();
      openCountdownForm(item);
    });

    // Xóa an toàn: chạm lần 1 -> "Xóa?" (3 giây) -> chạm lần 2 mới xóa, rồi còn 5 giây để Hoàn tác
    card.querySelector('.cd-del-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      if (pendingDelId === item.id) {
        clearPendingDelete();
        removeCountdowns([item.id], '🗑️ Đã gỡ "' + limitChars(item.title || 'mốc', 22) + '"');
        return;
      }
      clearPendingDelete();
      pendingDelId = item.id;
      pendingDelTimer = setTimeout(function () {
        pendingDelTimer = null;
        pendingDelId = null;
        renderCountdowns();
      }, 3000);
      safePlaySound('tap');
      renderCountdowns();
    });

    return card;
  }

  function renderCountdowns() {
    if (!ensureCountdownState()) return;
    mountCountdownBox();

    var strip = document.getElementById('cdStrip');
    var countNum = document.getElementById('cdCountNum');
    var peekEl = document.getElementById('cdCollapsedPeek');
    var cleanBtn = document.getElementById('btnCleanCd');
    if (!strip || !countNum) return;

    var prevScroll = 0;
    try { prevScroll = strip.scrollLeft; } catch (_) {}
    lastDayKey = todayKey();

    // Tương thích dữ liệu cũ: mốc thiếu id thì cấp id; field mới (color/note/repeatYearly) tự fallback
    state.countdowns.forEach(function (c, i) {
      if (c && typeof c === 'object' && !c.id) c.id = 'cd-' + Date.now() + '-' + i;
    });

    var decorated = [];
    state.countdowns.forEach(function (c) {
      if (!c || typeof c !== 'object' || !parseYmdSafe(c.date)) return;
      var eff = getEffectiveDate(c);
      decorated.push({ item: c, eff: eff, diff: calcDaysDiff(eff) });
    });

    // Ghim ưu tiên lên trước -> sắp tới gần nhất -> đã qua xuống cuối
    decorated.sort(function (a, b) {
      var pinDiff = (b.item.pinned ? 1 : 0) - (a.item.pinned ? 1 : 0);
      if (pinDiff !== 0) return pinDiff;
      var aPast = a.diff < 0 ? 1 : 0;
      var bPast = b.diff < 0 ? 1 : 0;
      if (aPast !== bPast) return aPast - bPast;
      return String(a.eff || '').localeCompare(String(b.eff || ''));
    });

    countNum.textContent = decorated.length;

    if (cleanBtn) {
      var hasOld = decorated.some(function (d) { return d.item.repeatYearly !== true && d.diff < 0; });
      cleanBtn.classList.toggle('cd-hidden', !hasOld);
    }

    // Dòng tóm tắt mốc sắp tới khi đang thu gọn
    if (peekEl) {
      var nextUp = decorated.find(function (x) { return x.diff >= 0; }) || decorated[0];
      if (nextUp) {
        var nd = nextUp.diff;
        var ndText = nd === 0 ? 'HÔM NAY!' : (nd > 0 ? ('còn ' + nd + ' ngày') : ('qua ' + Math.abs(nd) + ' ngày'));
        peekEl.textContent = (nextUp.item.pinned ? '📌 ' : '') + (nextUp.item.icon || '⏳') + ' ' + (nextUp.item.title || '') + ': ' + ndText;
        peekEl.classList.add('has-peek');
      } else {
        peekEl.textContent = '';
        peekEl.classList.remove('has-peek');
      }
    }

    if (decorated.length === 0) {
      strip.innerHTML = '<div class="cd-empty-hint">Chưa ghim mốc lớn nào — bấm <b>+ Ghim ngày</b> để đếm ngược ngày thi, sinh nhật hay chuyến đi sắp tới nha!</div>';
      return;
    }

    strip.innerHTML = '';
    var celebrateList = [];
    decorated.forEach(function (entry) {
      var card = buildCard(entry);
      strip.appendChild(card);
      if (entry.diff === 0) {
        var ck = entry.item.id + '|' + entry.eff;
        if (!celebrated[ck]) celebrateList.push({ key: ck, card: card });
      }
    });

    try { strip.scrollLeft = prevScroll; } catch (_) {}

    // Ăn mừng nhẹ khi có mốc HÔM NAY (mỗi mốc 1 lần mỗi lần mở app, không làm phiền khi giảm chuyển động)
    if (celebrateList.length && !isCdCollapsed) {
      celebrateList.forEach(function (c) { celebrated[c.key] = true; });
      if (!prefersReducedMotion()) {
        var firstCard = celebrateList[0].card;
        setTimeout(function () {
          if (!document.body.contains(firstCard)) return;
          var rect = firstCard.getBoundingClientRect();
          if (rect.width === 0) return;
          safeBurst(rect.left + rect.width / 2, rect.top + 8, true);
        }, 380);
      }
    }
  }

  // Vòng 60 giây: chỉ render khi có mốc gấp (<= 3 ngày) hoặc đã sang ngày mới (kể cả khi đang "Gọn")
  function tickCountdowns() {
    if (document.hidden) return;
    if (!ensureCountdownState()) return;
    var dayChanged = lastDayKey !== '' && todayKey() !== lastDayKey;
    var hasUrgent = false;
    if (!dayChanged && !isCdCollapsed) {
      hasUrgent = state.countdowns.some(function (c) {
        if (!c || !parseYmdSafe(c.date)) return false;
        var d = calcDaysDiff(getEffectiveDate(c));
        return d >= 0 && d <= 3;
      });
    }
    if (dayChanged || hasUrgent) renderCountdowns();
    if (dayChanged) updateTrayTitle();
  }

  // Bọc renderAll an toàn (truyền đủ tham số, lỗi của add-on không làm hỏng app)
  function hookRenderAll() {
    if (typeof window.renderAll !== 'function') return;
    if (window.renderAll.__tidyV7) return;
    var prevRenderAllForCd = window.renderAll;
    var wrapped = function () {
      var result = prevRenderAllForCd.apply(this, arguments);
      try {
        renderCountdowns();
        mountDockUtilityButton();
        syncDockNotificationDot();
      } catch (_) {}
      return result;
    };
    wrapped.__tidyV7 = true;
    window.renderAll = wrapped;
  }

  /* Public API cho addon khác nếu cần mở/đóng nhanh */
  window.InkDayTidy = {
    version: '7.0',
    openTray: function () { setTrayOpen(true); },
    closeTray: function () { setTrayOpen(false); },
    toggleTray: function () { setTrayOpen(!isTrayOpen); },
    refresh: function () {
      organizeFloatingUI();
      renderCountdowns();
    }
  };

  /* -------------------------------------------------
     4. QUÉT TỰ ĐỘNG & KHỞI CHẠY
     ------------------------------------------------- */
  var debounceTimer = null;
  var IGNORE_MUTATION_SELECTOR = '#blinkLayer, #doodleCanvas, .modal-backdrop, .pz-backdrop, .gh-modal-bg, #inkdayCountdownBox, #sdSeasonsCanvas, #sdCornerDock, #svVaultModal, #pxStudioModal, #inkdayUtilityTray, #svToastFloat, #cdUndoBar';

  observer = new MutationObserver(function (mutations) {
    if (isOrganizing) return;
    var needScan = mutations.some(function (m) {
      var t = m.target;
      return t && t.nodeType === 1 && !t.closest(IGNORE_MUTATION_SELECTOR);
    });
    if (!needScan) return;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(organizeFloatingUI, 150);
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Observer riêng, siêu nhẹ (chỉ con trực tiếp): nút Két Sắt / Sổ Có Hồn tự gắn vào khay thì xếp thứ tự ngay
  var membersTimer = null;
  var membersObserver = new MutationObserver(function () {
    clearTimeout(membersTimer);
    membersTimer = setTimeout(refreshTrayState, 120);
  });
  membersObserver.observe(itemsHost, { childList: true });

  // Chấm thông báo: poll nhẹ mỗi 2,5 giây (chỉ khi tab đang hiện)
  setInterval(function () {
    if (!document.hidden) syncDockNotificationDot();
  }, 2500);

  // Đếm ngược: mỗi 60 giây (xem tickCountdowns) + khi quay lại tab
  setInterval(tickCountdowns, 60000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      tickCountdowns();
      syncDockNotificationDot();
    }
  });

  hookRenderAll();
  renderCountdowns();
  organizeFloatingUI();
  setTimeout(function () { hookRenderAll(); renderCountdowns(); organizeFloatingUI(); }, 300);
  setTimeout(organizeFloatingUI, 1000);
  setTimeout(organizeFloatingUI, 2500);
  setTimeout(organizeFloatingUI, 5000);
})();
