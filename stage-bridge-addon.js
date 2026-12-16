/* ============================================================================
   INKDAY <-> COLORFUL SEKAI BRIDGE ADD-ON (stage-bridge-addon.js)
   1. Gắn nút "✦ SEKAI" gọn gàng ngay trong khay chọn Theme (.control-strip)
      của index.html để chuyển mượt sang trang sân khấu động stage.html
   2. Tự động đồng bộ ngược số Xu & Việc đã tick khi quay lại từ stage.html
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_STAGE_BRIDGE_LOADED__) return;
  window.__INKDAY_STAGE_BRIDGE_LOADED__ = true;

  function injectBridgeStyles() {
    if (document.getElementById('inkdayStageBridgeCss')) return;
    var st = document.createElement('style');
    st.id = 'inkdayStageBridgeCss';
    st.textContent = `
      #inkdaySekaiPortalBtn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 28px;
        padding: 0 10px;
        border-radius: 999px;
        border: 2px solid var(--ink, #221A26);
        background: linear-gradient(135deg, #BAE6FD, #FBCFE8);
        color: #221A26;
        font-family: var(--font-hand, sans-serif);
        font-size: 11.5px;
        font-weight: 800;
        text-decoration: none;
        box-shadow: 2px 2px 0 var(--shadow-color, #221A26);
        white-space: nowrap;
        flex-shrink: 0;
        cursor: pointer;
        transition: transform 0.14s ease;
      }
      #inkdaySekaiPortalBtn:active {
        transform: scale(0.94);
      }
      html.px-mode #inkdaySekaiPortalBtn {
        border-radius: 0 !important;
        font-size: 13.5px !important;
      }
    `;
    document.head.appendChild(st);
  }

  function mountPortalButton() {
    if (document.getElementById('inkdaySekaiPortalBtn')) return;
    var link = document.createElement('a');
    link.id = 'inkdaySekaiPortalBtn';
    link.href = 'stage.html';
    link.title = 'Mở Sân Khấu Động Colorful SEKAI (Đồng bộ Xu & Lịch)';
    link.textContent = '✦ SEKAI';

    // Đặt ngay cuối dải đổi Theme (.control-strip) để đóng vai trò "Ô 2: Thế giới Anime"
    var themeRow = document.querySelector('.control-strip .theme-row') || document.querySelector('.control-strip');
    if (themeRow) {
      themeRow.appendChild(link);
      return;
    }
    var topActions = document.querySelector('.top-actions');
    if (topActions) {
      topActions.prepend(link);
    }
  }

  function syncBackFromStage() {
    try {
      if (typeof loadState === 'function') loadState();
      if (typeof renderAll === 'function') renderAll();
    } catch (_) {}
  }

  injectBridgeStyles();
  mountPortalButton();
  setTimeout(mountPortalButton, 400);
  setTimeout(mountPortalButton, 1500);

  window.addEventListener('pageshow', syncBackFromStage);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) syncBackFromStage();
  });
})();
