/* =====================================================================
   INKDAY UI TIDY + COUNTDOWN ADD-ON (V6 — DOCK TÍCH HỢP & COUNTDOWN PRO)
   1. Chuyển nút "✨ Tiện ích" đứng NGAY CẠNH "+ THÊM LỊCH" trong thanh đáy
      (.bottom-dock) -> Khi đóng, khay ẩn 100%, mở thoáng trọn đường băng cho
      đoàn thú cưng Chibi (seasons-addon) chạy mượt từ trái sang phải!
   2. Khay tiện ích Pop-up lò xo siêu êm: gom Phố Xu, Túi Mù, Boss, Vào trận,
      Tổng kết, Vứt tạm, Đồng bộ; tự phản chiếu chấm thông báo quà từ Phố Xu;
      tự đóng khi chọn 1 tiện ích, chạm ra ngoài hoặc nhấn Esc.
   3. Thanh Đếm Ngược Ngày Đại Sự nâng cấp Pro:
      - Khi bấm "Gọn", tự hiện luôn mốc sắp tới gần nhất ngay trên tiêu đề!
      - Hỗ trợ Ghim ưu tiên (📌), Sửa nhanh (✏️), chọn nhanh (+7d/+14d/+30d/Tết 2027)
      - Hiện thanh tiến độ & đồng hồ giờ:phút cho mốc sắp đến (≤ 3 ngày)
   4. Đồng bộ 100% với pixel.js (cả 4 nút dock khớp 1 hàng trên iPhone),
      inkday-plaza-addon.js, seasons-addon-v2.js & Safari iOS (chuẩn ES2017).
   ===================================================================== */
(function () {
  'use strict';

  if (window.__INKDAY_UI_TIDY_V6_LOADED__) return;
  window.__INKDAY_UI_TIDY_V6_LOADED__ = true;

  var CD_COLLAPSE_KEY = 'inkday_countdown_collapsed';
  var isTrayOpen = false; // Luôn bắt đầu ở trạng thái đóng để đường băng Chibi sạch thoáng 100%
  var isCdCollapsed = false;
  try {
    isCdCollapsed = localStorage.getItem(CD_COLLAPSE_KEY) === 'true';
  } catch (_) {}

  var isOrganizing = false;
  var editingCdId = null;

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
      .replace(/"/g, '&quot;');
  }

  /* -------------------------------------------------
     1. CSS CHO THANH ĐÁY 4 NÚT + POP-UP TIỆN ÍCH + COUNTDOWN PRO
     ------------------------------------------------- */
  if (!document.getElementById('inkdayUiTidyV6Styles')) {
    var style = document.createElement('style');
    style.id = 'inkdayUiTidyV6Styles';
    style.textContent = `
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
      #tidyDockBtn {
        background: var(--surface-soft, #FFF2F8) !important;
        color: var(--ink, #221A26) !important;
        overflow: visible !important;
      }
      #tidyDockBtn.tidy-open {
        background: var(--accent-3, #FFF099) !important;
        color: var(--badge-text, #221A26) !important;
        box-shadow: inset 0 0 0 1px var(--ink, #221A26), 1.5px 1.5px 0px var(--shadow-color, #221A26) !important;
        transform: translateY(-1px);
      }
      [data-theme="electric-tundra"] #tidyDockBtn.tidy-open {
        box-shadow: 0 0 10px rgba(0, 255, 255, 0.45), 1.5px 1.5px 0px #00FFFF !important;
      }
      #tidyDockBtn.tidy-empty-btn {
        display: none !important;
      }

      /* Chấm đỏ/vàng thông báo nhỏ khi bên trong Tiện ích (Phố Xu...) có quà */
      .tidy-dock-dot {
        position: absolute;
        top: -5px;
        right: -4px;
        min-width: 15px;
        height: 15px;
        padding: 0 3px;
        border-radius: 99px;
        background: #EC2B7A;
        color: #FFFFFF;
        border: 1.6px solid var(--ink, #221A26);
        font-family: var(--font-hand, sans-serif);
        font-size: 9.5px;
        font-weight: 800;
        line-height: 12px;
        display: none;
        align-items: center;
        justify-content: center;
        box-shadow: 1px 1px 0px var(--shadow-color, #221A26);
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

      /* Tối ưu riêng màn hình điện thoại nhỏ + chế độ Pixel 100% (ghi đè sạch để không tràn ngang) */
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
        max-height: 220px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        background: var(--nav-bg, rgba(255, 253, 248, 0.96));
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 2.4px solid var(--ink, #221A26);
        border-radius: 20px 18px 20px 18px;
        box-shadow: 4px 4px 0px var(--shadow-color, #221A26);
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
        border-bottom: 1.8px dashed var(--dot-color, rgba(34, 26, 38, 0.2));
      }

      .tidy-title {
        font-family: var(--font-hand, cursive);
        font-size: 12.5px;
        font-weight: 800;
        color: var(--ink, #221A26);
        padding-left: 3px;
      }

      .tidy-toggle-btn {
        font-family: var(--font-hand, cursive);
        font-size: 11.5px;
        font-weight: 700;
        padding: 2px 9px;
        border-radius: 99px;
        border: 1.8px solid var(--ink, #221A26);
        background: var(--surface-soft, #FFF2F8);
        color: var(--ink, #221A26);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        box-shadow: 1.5px 1.5px 0px var(--shadow-color, #221A26);
        user-select: none;
      }

      [data-theme="electric-tundra"] .tidy-toggle-btn {
        border-color: #00FFFF;
        box-shadow: 1.5px 1.5px 0px rgba(0, 255, 255, 0.55);
      }

      .tidy-items {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 7px;
      }

      #inkdayUtilityTray .tidy-adopted-btn {
        position: static !important;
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
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 5px !important;
        padding: 6px 11px !important;
        font-family: var(--font-hand, cursive) !important;
        font-size: 12.5px !important;
        font-weight: 700 !important;
        line-height: 1.2 !important;
        border-radius: 14px !important;
        border: 2px solid var(--ink, #221A26) !important;
        box-shadow: 2px 2px 0px var(--shadow-color, #221A26) !important;
        white-space: nowrap !important;
        cursor: pointer !important;
      }

      #inkdayUtilityTray #pzDockBtn {
        background: #FFF099 !important;
        color: #2D2A32 !important;
      }

      #inkdayUtilityTray .tidy-adopted-btn:active {
        transform: translate(1.5px, 1.5px) !important;
        box-shadow: 0.5px 0.5px 0px var(--shadow-color, #221A26) !important;
      }

      [data-theme="electric-tundra"] #inkdayUtilityTray .tidy-adopted-btn {
        border-color: #00FFFF !important;
        box-shadow: 2px 2px 0px rgba(0, 255, 255, 0.5) !important;
      }

      .tidy-order-0 { order: 0 !important; }
      .tidy-order-1 { order: 1 !important; }
      .tidy-order-2 { order: 2 !important; }
      .tidy-order-3 { order: 3 !important; }
      .tidy-order-4 { order: 4 !important; }
      .tidy-order-5 { order: 5 !important; }
      .tidy-order-6 { order: 6 !important; }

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

      /* Dòng tóm tắt mốc sắp tới gần nhất hiện ngay khi đang thu gọn! */
      .cd-collapsed-peek {
        display: none;
        font-family: var(--font-hand, cursive);
        font-size: 11.5px;
        font-weight: 700;
        color: var(--accent-1, #EC2B7A);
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
        padding: 3px 8px;
        border-radius: 11px;
        border: 1.8px solid var(--ink, #221A26);
        background: var(--surface-soft, #FFF2F8);
        color: var(--ink, #221A26);
        cursor: pointer;
        white-space: nowrap;
        box-shadow: 1.8px 1.8px 0px var(--shadow-color, #221A26);
      }

      .cd-mini-btn.add {
        background: var(--accent-3);
        color: var(--badge-text);
      }

      [data-theme="electric-tundra"] .cd-mini-btn {
        border-color: #00FFFF;
      }

      .cd-strip {
        display: flex;
        gap: 9px;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        padding: 10px 2px 4px;
        scrollbar-width: thin;
      }

      #inkdayCountdownBox.cd-collapsed .cd-strip {
        display: none;
      }

      .cd-card {
        flex: 0 0 auto;
        min-width: 168px;
        max-width: 224px;
        padding: 9px 11px;
        border: 2px solid var(--ink, #221A26);
        border-radius: 16px 13px 17px 14px;
        background: var(--surface-soft, #FFF2F8);
        box-shadow: 2.5px 2.5px 0px var(--shadow-color, #221A26);
        position: relative;
        cursor: pointer;
        transition: transform 0.14s ease;
      }

      .cd-card:hover {
        transform: translateY(-2px);
      }

      .cd-card.cd-pinned {
        border-width: 2.4px;
        box-shadow: 3.5px 3.5px 0px var(--accent-1, #EC2B7A);
      }

      [data-theme="electric-tundra"] .cd-card {
        border-color: #00FFFF;
        box-shadow: 2.5px 2.5px 0px rgba(0, 255, 255, 0.45);
      }

      .cd-card.cd-urgent {
        background: var(--accent-1);
        color: var(--btn-text);
      }

      .cd-card.cd-today {
        background: var(--accent-3);
        color: var(--badge-text);
        animation: cdPulseToday 1.8s ease-in-out infinite;
      }

      @keyframes cdPulseToday {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.03); }
      }

      .cd-card.cd-past {
        opacity: 0.65;
        border-style: dashed;
      }

      .cd-card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 5px;
        margin-bottom: 5px;
      }

      .cd-badge {
        font-family: var(--font-hand, cursive);
        font-size: 12.5px;
        font-weight: 700;
        padding: 1px 7px;
        border-radius: 9px;
        border: 1.5px solid var(--ink, #221A26);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #221A26);
        white-space: nowrap;
      }

      .cd-card-tools {
        display: inline-flex;
        align-items: center;
        gap: 3px;
      }

      .cd-icon-btn {
        width: 21px;
        height: 21px;
        border-radius: 50%;
        border: 1.4px solid currentColor;
        background: transparent;
        color: inherit;
        font-size: 10px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        opacity: 0.8;
      }

      .cd-icon-btn:hover,
      .cd-icon-btn.pinned {
        opacity: 1;
        background: rgba(255, 255, 255, 0.25);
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
        opacity: 0.88;
        margin-top: 2px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }

      .cd-progress-track {
        width: 100%;
        height: 5px;
        border-radius: 99px;
        background: rgba(34, 26, 38, 0.14);
        margin-top: 5px;
        overflow: hidden;
      }

      .cd-progress-fill {
        height: 100%;
        border-radius: 99px;
        background: var(--accent-1, #EC2B7A);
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
        color: var(--ink-muted, #6E5D75);
        padding: 4px 2px 0;
      }

      .cd-quick-dates {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 6px;
      }

      html.px-mode .tidy-dock-dot,
      html.px-mode .cd-card,
      html.px-mode .cd-badge,
      html.px-mode .cd-icon-btn,
      html.px-mode .cd-progress-track,
      html.px-mode .cd-progress-fill {
        border-radius: 0 !important;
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
    tray.innerHTML =
      '<div class="tidy-header">' +
        '<span class="tidy-title">✨ Tiện ích &amp; Phố Xu</span>' +
        '<button type="button" class="tidy-toggle-btn" id="tidyToggleBtn">Đóng ✕</button>' +
      '</div>' +
      '<div class="tidy-items" id="tidyItems"></div>';
    document.body.appendChild(tray);
  }

  var itemsHost = tray.querySelector('#tidyItems');
  var toggleBtn = tray.querySelector('#tidyToggleBtn');
  var dockBtn = null;
  var dockDot = null;

  function setTrayOpen(openState) {
    isTrayOpen = Boolean(openState);
    tray.classList.toggle('collapsed', !isTrayOpen);
    if (dockBtn) {
      dockBtn.classList.toggle('tidy-open', isTrayOpen);
      dockBtn.setAttribute('aria-expanded', String(isTrayOpen));
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      setTrayOpen(false);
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
      dockBtn.title = 'Mở khay Tiện ích (Phố Xu, Túi Mù, Boss, Đồng bộ...)';
      dockBtn.innerHTML = '✨ Tiện ích<span class="tidy-dock-dot" id="tidyDockDot"></span>';

      dockBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        setTrayOpen(!isTrayOpen);
        safePlaySound('tap');
      });
    }

    dockDot = dockBtn.querySelector('#tidyDockDot');

    // Tìm nút "+ THÊM LỊCH" để đặt ngay sát bên cạnh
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
  }

  // Tự đóng khay tiện ích khi bấm vào 1 nút tiện ích bên trong
  itemsHost.addEventListener('click', function (e) {
    var clickedBtn = e.target && e.target.closest ? e.target.closest('.tidy-adopted-btn') : null;
    if (clickedBtn) {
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
      if (isTrayOpen) setTrayOpen(false);
      var cdM = document.getElementById('countdownModal');
      if (cdM && cdM.classList.contains('open')) cdM.classList.remove('open');
    }
  });

  function syncDockNotificationDot() {
    if (!dockDot) return;
    var pzBadge = itemsHost.querySelector('#pzDockBtn .pz-dock-badge, .tidy-adopted-btn .badge');
    var badgeTxt = '';
    if (pzBadge && window.getComputedStyle(pzBadge).display !== 'none') {
      badgeTxt = (pzBadge.textContent || '').trim();
    }
    if (badgeTxt && badgeTxt !== '0') {
      dockDot.textContent = badgeTxt.length <= 2 ? badgeTxt : '!';
      dockDot.classList.add('show');
    } else {
      dockDot.textContent = '';
      dockDot.classList.remove('show');
    }
  }

  function isProtectedRoot(el) {
    if (!el || el.nodeType !== 1) return true;
    if (['SCRIPT', 'STYLE', 'LINK', 'CANVAS'].indexOf(el.tagName) !== -1) return true;
    return Boolean(
      el.matches('#inkdayUtilityTray, #inkdayCountdownBox, #countdownModal, .bottom-dock, .modal-backdrop, .pz-backdrop, .gh-modal-bg, #toast, #doodleCanvas, #blinkLayer, .app-shell, #sdCornerDock, #sdControlModal, #sdWishPopup, #sdCountdownPill, #sdFloatingBubble, #sparklePopover, #sparkleSwipePill, #inkBackTopBtn')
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
    if (txt.indexOf('phố xu') !== -1) return { action: 'adopt', order: 'tidy-order-0', isSync: false };
    if (txt.indexOf('túi mù') !== -1) return { action: 'adopt', order: 'tidy-order-1', isSync: false };
    if (txt.indexOf('boss') !== -1) return { action: 'adopt', order: 'tidy-order-2', isSync: false };
    if (txt.indexOf('vào trận') !== -1) return { action: 'adopt', order: 'tidy-order-3', isSync: false };
    if (txt.indexOf('tổng kết') !== -1) return { action: 'adopt', order: 'tidy-order-4', isSync: false };
    if (txt.indexOf('vứt tạm') !== -1) return { action: 'adopt', order: 'tidy-order-5', isSync: false };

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
      return { action: 'adopt', order: 'tidy-order-6', isSync: true };
    }
    return null;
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
        if (selfInfo.action === 'hide') {
          container.classList.add('tidy-hidden-redundant');
        } else {
          container.classList.add('tidy-adopted-btn', selfInfo.order);
          if (selfInfo.isSync) container.classList.add('tidy-sync-btn');
          itemsHost.appendChild(container);
        }
        return;
      }

      var subDivs = Array.from(container.children);
      var touched = false;
      subDivs.forEach(function (child) {
        var info = classifyFloatingText(child.textContent);
        if (!info) return;
        touched = true;
        if (info.action === 'hide') {
          child.classList.add('tidy-hidden-redundant');
        } else {
          child.classList.add('tidy-adopted-btn', info.order);
          if (info.isSync) child.classList.add('tidy-sync-btn');
          itemsHost.appendChild(child);
        }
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
      if (info.action === 'hide') {
        btn.classList.add('tidy-hidden-redundant');
      } else {
        btn.classList.add('tidy-adopted-btn', info.order);
        if (info.isSync) btn.classList.add('tidy-sync-btn');
        itemsHost.appendChild(btn);
      }
    });

    if (adoptedAny || isUpgradeDock) {
      var leftVisible = Array.from(container.querySelectorAll('button, [role="button"], a')).filter(function (b) {
        return !b.classList.contains('tidy-hidden-redundant') && window.getComputedStyle(b).display !== 'none';
      });
      if (leftVisible.length === 0) hideEmptyShell(container);
    }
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

      dedupeSyncButtons();

      var activeCount = Array.from(itemsHost.children).filter(function (el) {
        return !el.classList.contains('tidy-hidden-redundant');
      }).length;
      tray.classList.toggle('tidy-empty', activeCount === 0);
      if (dockBtn) dockBtn.classList.toggle('tidy-empty-btn', activeCount === 0);
      if (activeCount === 0) setTrayOpen(false);

      syncDockNotificationDot();
    } finally {
      isOrganizing = false;
    }
  }

  /* -------------------------------------------------
     3. PHẦN B: THANH ĐẾM NGƯỢC (COUNTDOWN PRO)
     ------------------------------------------------- */
  var selectedCdIcon = '🔥';

  function ensureCountdownState() {
    if (typeof state === 'undefined') return false;
    if (!Array.isArray(state.countdowns)) state.countdowns = [];
    return true;
  }

  function parseYmdSafe(dateStr) {
    if (typeof dateStr !== 'string') return null;
    var parts = dateStr.split('-');
    if (parts.length !== 3) return null;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    return new Date(y, m - 1, d);
  }

  function calcDaysDiff(dateStr) {
    var target = parseYmdSafe(dateStr);
    if (!target) return 0;
    var now = new Date();
    var todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target - todayMid) / 86400000);
  }

  function calcHoursLeft(dateStr) {
    var target = parseYmdSafe(dateStr);
    if (!target) return '';
    var now = new Date();
    var ms = target.getTime() - now.getTime();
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

  function formatDateInput(dt) {
    var y = dt.getFullYear();
    var m = String(dt.getMonth() + 1).padStart(2, '0');
    var d = String(dt.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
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
          '<button type="button" class="sketch-btn icon-pill" id="btnCloseCdModal">✕</button>' +
        '</div>' +
        '<form id="cdForm">' +
          '<div class="form-group">' +
            '<label class="form-label">Tên sự kiện / Deadline lớn *</label>' +
            '<input type="text" id="cdInputTitle" class="sketch-input" placeholder="VD: Thi cuối kỳ, Sinh nhật, Tết, Nộp đồ án..." required maxlength="50" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Ngày diễn ra *</label>' +
            '<input type="date" id="cdInputDate" class="sketch-input" required />' +
            '<div class="cd-quick-dates">' +
              '<button type="button" class="cd-mini-btn" data-qd-days="7">+7 ngày</button>' +
              '<button type="button" class="cd-mini-btn" data-qd-days="14">+14 ngày</button>' +
              '<button type="button" class="cd-mini-btn" data-qd-days="30">+30 ngày</button>' +
              '<button type="button" class="cd-mini-btn" data-qd-exact="2027-02-06">🧧 Tết 2027</button>' +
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

    modal.querySelectorAll('#cdIconChips .choice-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        selectedCdIcon = chip.dataset.icon;
        modal.querySelectorAll('#cdIconChips .choice-chip').forEach(function (c) {
          c.classList.toggle('active', c === chip);
        });
      });
    });

    modal.querySelector('#cdForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!ensureCountdownState()) return;
      var title = document.getElementById('cdInputTitle').value.trim();
      var date = document.getElementById('cdInputDate').value;
      if (!title || !date) return;

      if (editingCdId) {
        var target = state.countdowns.find(function (c) { return c.id === editingCdId; });
        if (target) {
          target.title = title;
          target.date = date;
          target.icon = selectedCdIcon;
        }
        editingCdId = null;
        safeSaveState();
        safePlaySound('check');
        modal.classList.remove('open');
        renderCountdowns();
        safeToast('✏️ Đã cập nhật mốc "' + title + '"!');
        return;
      }

      state.countdowns.push({
        id: 'cd-' + Date.now(),
        title: title,
        date: date,
        icon: selectedCdIcon,
        createdAt: formatDateInput(new Date()),
        pinned: false
      });

      safeSaveState();
      safePlaySound('check');
      modal.classList.remove('open');
      renderCountdowns();

      var diff = calcDaysDiff(date);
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

    if (existingItem) {
      editingCdId = existingItem.id;
      titleHead.textContent = '✏️ Chỉnh sửa ngày đại sự';
      submitBtn.textContent = '💾 Lưu thay đổi';
      inputTitle.value = existingItem.title || '';
      inputDate.value = existingItem.date || formatDateInput(new Date());
      selectedCdIcon = existingItem.icon || '🔥';
    } else {
      editingCdId = null;
      titleHead.textContent = '⏳ Ghim ngày đại sự';
      submitBtn.textContent = '⏳ Ghim lên thanh Đếm Ngược';
      inputTitle.value = '';
      var defDate = new Date();
      defDate.setDate(defDate.getDate() + 7);
      inputDate.value = formatDateInput(defDate);
      selectedCdIcon = '🔥';
    }

    modal.querySelectorAll('#cdIconChips .choice-chip').forEach(function (c) {
      c.classList.toggle('active', c.dataset.icon === selectedCdIcon);
    });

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
          '<button type="button" class="cd-mini-btn add" id="btnAddCountdown">+ Ghim ngày</button>' +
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
    });

    box.querySelector('#btnAddCountdown').addEventListener('click', function () {
      openCountdownForm(null);
    });
  }

  function renderCountdowns() {
    if (!ensureCountdownState()) return;
    mountCountdownBox();

    var strip = document.getElementById('cdStrip');
    var countNum = document.getElementById('cdCountNum');
    var peekEl = document.getElementById('cdCollapsedPeek');
    if (!strip || !countNum) return;

    // Sắp xếp thông minh: Ghim ưu tiên lên trước -> Sắp tới gần nhất -> Đã qua xuống cuối
    var list = state.countdowns.slice().sort(function (a, b) {
      var pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
      if (pinDiff !== 0) return pinDiff;
      var da = calcDaysDiff(a.date);
      var db = calcDaysDiff(b.date);
      var aPast = da < 0 ? 1 : 0;
      var bPast = db < 0 ? 1 : 0;
      if (aPast !== bPast) return aPast - bPast;
      return String(a.date || '').localeCompare(String(b.date || ''));
    });

    countNum.textContent = list.length;

    // Cập nhật dòng tóm tắt siêu gọn khi đang thu gọn
    if (peekEl) {
      var nextUp = list.find(function (x) { return calcDaysDiff(x.date) >= 0; }) || list[0];
      if (nextUp) {
        var nd = calcDaysDiff(nextUp.date);
        var ndText = nd === 0 ? 'HÔM NAY!' : (nd > 0 ? ('còn ' + nd + ' ngày') : ('qua ' + Math.abs(nd) + ' ngày'));
        peekEl.textContent = (nextUp.pinned ? '📌 ' : '') + (nextUp.icon || '⏳') + ' ' + nextUp.title + ': ' + ndText;
        peekEl.classList.add('has-peek');
      } else {
        peekEl.textContent = '';
        peekEl.classList.remove('has-peek');
      }
    }

    if (list.length === 0) {
      strip.innerHTML = '<div class="cd-empty-hint">Chưa ghim mốc lớn nào — bấm <b>+ Ghim ngày</b> để đếm ngược ngày thi, sinh nhật hay chuyến đi sắp tới nha!</div>';
      return;
    }

    strip.innerHTML = '';
    list.forEach(function (item) {
      var diff = calcDaysDiff(item.date);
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
        liveSub = calcHoursLeft(item.date);
      } else if (diff > 3) {
        badgeText = 'Còn ' + diff + ' ngày';
      } else {
        statusClass = 'cd-past';
        badgeText = 'Qua ' + Math.abs(diff) + ' ngày';
      }

      // Tính % thanh tiến độ (dựa trên mốc 30 ngày hoặc từ ngày tạo)
      var pct = 100;
      if (diff > 0) {
        var totalSpan = 30;
        if (item.createdAt) {
          var createdDiff = Math.round((parseYmdSafe(item.date) - parseYmdSafe(item.createdAt)) / 86400000);
          if (createdDiff > 0) totalSpan = Math.max(createdDiff, diff);
        }
        pct = Math.max(6, Math.min(98, Math.round(((totalSpan - diff) / totalSpan) * 100)));
      }

      var card = document.createElement('div');
      card.className = 'cd-card ' + statusClass + (item.pinned ? ' cd-pinned' : '');
      card.title = 'Bấm để nhảy lịch tới ngày này';
      card.innerHTML =
        '<div class="cd-card-top">' +
          '<span class="cd-badge">' + (item.icon || '⏳') + ' ' + badgeText + '</span>' +
          '<span class="cd-card-tools">' +
            '<button type="button" class="cd-icon-btn cd-pin-btn ' + (item.pinned ? 'pinned' : '') + '" title="Ghim ưu tiên lên đầu">📌</button>' +
            '<button type="button" class="cd-icon-btn cd-edit-btn" title="Chỉnh sửa">✎</button>' +
            '<button type="button" class="cd-icon-btn cd-del-btn" title="Gỡ bỏ">✕</button>' +
          '</span>' +
        '</div>' +
        '<div class="cd-name">' + escHtml(item.title) + '</div>' +
        '<div class="cd-date-sub"><span>📅 ' + formatVnDate(item.date) + '</span>' + (liveSub ? '<span>' + liveSub + '</span>' : '') + '</div>' +
        '<div class="cd-progress-track"><div class="cd-progress-fill" style="width:' + pct + '%"></div></div>';

      card.addEventListener('click', function (e) {
        if (e.target && e.target.closest && e.target.closest('.cd-card-tools')) return;
        if (diff === 0) {
          var rect = card.getBoundingClientRect();
          safeBurst(rect.left + rect.width / 2, rect.top, true);
        }
        if (typeof parseDateKey === 'function' && typeof renderAll === 'function') {
          var dObj = parseDateKey(item.date);
          selectedDate = item.date;
          viewYear = dObj.getFullYear();
          viewMonth = dObj.getMonth();
          renderAll();
          safePlaySound('tap');
          safeToast('Đã mở lịch ngày ' + formatVnDate(item.date) + '!');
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
        openCountdownForm(item);
      });

      card.querySelector('.cd-del-btn').addEventListener('click', function (e) {
        e.stopPropagation();
        state.countdowns = state.countdowns.filter(function (c) { return c.id !== item.id; });
        safeSaveState();
        renderCountdowns();
        safePlaySound('tap');
      });

      strip.appendChild(card);
    });
  }

  if (typeof window.renderAll === 'function') {
    var prevRenderAllForCd = window.renderAll;
    window.renderAll = function () {
      prevRenderAllForCd();
      renderCountdowns();
      mountDockUtilityButton();
      syncDockNotificationDot();
    };
  }

  /* Public API cho addon khác nếu cần mở/đóng nhanh */
  window.InkDayTidy = {
    version: '6.0',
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
  var observer = new MutationObserver(function (mutations) {
    if (isOrganizing) return;
    var needScan = mutations.some(function (m) {
      var t = m.target;
      return t && t.nodeType === 1 && !t.closest('#blinkLayer, #doodleCanvas, .modal-backdrop, .pz-backdrop, .gh-modal-bg, #inkdayCountdownBox, #sdSeasonsCanvas, #sdCornerDock');
    });
    if (!needScan) return;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(organizeFloatingUI, 150);
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // Cập nhật nhẹ đồng hồ giờ:phút trên Countdown mỗi 60 giây khi app đang mở
  setInterval(function () {
    if (!document.hidden && !isCdCollapsed && ensureCountdownState() && state.countdowns.length > 0) {
      renderCountdowns();
    }
  }, 60000);

  renderCountdowns();
  organizeFloatingUI();
  setTimeout(function () { renderCountdowns(); organizeFloatingUI(); }, 300);
  setTimeout(organizeFloatingUI, 1000);
  setTimeout(organizeFloatingUI, 2500);
  setTimeout(organizeFloatingUI, 5000);
})();
