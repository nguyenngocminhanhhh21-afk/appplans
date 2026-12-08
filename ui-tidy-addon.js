/* =====================================================================
   INKDAY UI TIDY ADD-ON:
   - Gom Túi Mù, Boss & Lặp, Vào Trận, Vứt tạm, Đã đồng bộ vào 1 khung
   - Thay nút Sync cũ bằng nút "Đã đồng bộ" thật, ẩn nút "Cày cùng Thỏ" bị dư
   - Thêm nút Thu gọn / Mở rộng toàn khung cho siêu gọn trên cả Mobile & Laptop
   ===================================================================== */
(function () {
  const COLLAPSE_KEY = 'inkday_utility_tray_collapsed';
  let isCollapsed = localStorage.getItem(COLLAPSE_KEY) === 'true';
  let isOrganizing = false;

  /* -------------------------------------------------
     1. CSS CHO KHUNG TIỆN ÍCH THU GỌN / MỞ RỘNG
     ------------------------------------------------- */
  const style = document.createElement('style');
  style.textContent = `
    /* Tăng nhẹ khoảng trống cuối trang để cuộn không bị dock + thanh tiện ích che */
    .app-shell {
      padding-bottom: 165px !important;
    }

    /* Khung tiện ích tổng hợp nằm gọn trên .bottom-dock */
    #inkdayUtilityTray {
      position: fixed;
      bottom: calc(78px + env(safe-area-inset-bottom));
      left: 50%;
      transform: translateX(-50%);
      width: calc(100% - 28px);
      max-width: 452px;
      background: var(--nav-bg, rgba(255, 253, 248, 0.95));
      backdrop-filter: blur(10px);
      border: 2.4px solid var(--ink, #221A26);
      border-radius: 22px 18px 20px 18px;
      box-shadow: 3.5px 3.5px 0px var(--shadow-color, #221A26);
      padding: 8px 10px 10px;
      z-index: 42;
      transition: width 0.22s ease, padding 0.22s ease, border-radius 0.22s ease;
    }

    @media (min-width: 860px) {
      #inkdayUtilityTray {
        bottom: 84px;
        max-width: 500px;
      }
    }

    [data-theme="electric-tundra"] #inkdayUtilityTray {
      border-color: #00FFFF;
      box-shadow: 0 0 14px rgba(0, 255, 255, 0.25), 3px 3px 0px #00FFFF;
    }

    #inkdayUtilityTray.tidy-empty {
      display: none !important;
    }

    /* Trạng thái RÚT GỌN: co thành 1 viên nút nhỏ gọn giữa màn hình */
    #inkdayUtilityTray.collapsed {
      width: auto;
      max-width: calc(100% - 40px);
      padding: 5px 10px;
      border-radius: 99px;
      bottom: calc(76px + env(safe-area-inset-bottom));
    }

    @media (min-width: 860px) {
      #inkdayUtilityTray.collapsed {
        bottom: 82px;
      }
    }

    .tidy-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }

    #inkdayUtilityTray.collapsed .tidy-header {
      margin-bottom: 0;
      justify-content: center;
    }

    .tidy-title {
      font-family: var(--font-hand, cursive);
      font-size: 12px;
      font-weight: 700;
      color: var(--ink-muted, #6E5D75);
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding-left: 3px;
    }

    #inkdayUtilityTray.collapsed .tidy-title {
      display: none;
    }

    .tidy-toggle-btn {
      font-family: var(--font-hand, cursive);
      font-size: 12px;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 99px;
      border: 1.8px solid var(--ink, #221A26);
      background: var(--surface-soft, #FFF2F8);
      color: var(--ink, #221A26);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      box-shadow: 1.8px 1.8px 0px var(--shadow-color, #221A26);
      transition: transform 0.12s ease;
      user-select: none;
    }

    .tidy-toggle-btn:active {
      transform: translate(1.5px, 1.5px);
    }

    [data-theme="electric-tundra"] .tidy-toggle-btn {
      border-color: #00FFFF;
      box-shadow: 1.8px 1.8px 0px rgba(0, 255, 255, 0.55);
    }

    #inkdayUtilityTray.collapsed .tidy-toggle-btn {
      border: none;
      background: transparent;
      box-shadow: none;
      padding: 2px 6px;
      font-size: 12.5px;
    }

    /* Khu vực chứa toàn bộ các nút tiện ích khi mở rộng */
    .tidy-items {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 7px;
    }

    #inkdayUtilityTray.collapsed .tidy-items {
      display: none !important;
    }

    /* Chuẩn hóa mọi nút được gom vào khung (triệt tiêu position: fixed cũ) */
    #inkdayUtilityTray .tidy-adopted-btn {
      position: static !important;
      top: auto !important;
      right: auto !important;
      bottom: auto !important;
      left: auto !important;
      inset: auto !important;
      float: none !important;
      transform: none !important;
      margin: 0 !important;
      z-index: auto !important;
      width: auto !important;
      min-width: 0 !important;
      height: auto !important;
      flex: 0 1 auto !important;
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

    #inkdayUtilityTray .tidy-adopted-btn:active {
      transform: translate(1.5px, 1.5px) !important;
      box-shadow: 0.5px 0.5px 0px var(--shadow-color, #221A26) !important;
    }

    [data-theme="electric-tundra"] #inkdayUtilityTray .tidy-adopted-btn {
      border-color: #00FFFF !important;
      box-shadow: 2px 2px 0px rgba(0, 255, 255, 0.5) !important;
    }

    /* Thứ tự sắp xếp gọn đẹp trong khung */
    .tidy-order-1 { order: 1 !important; } /* Túi Mù */
    .tidy-order-2 { order: 2 !important; } /* Boss & Lặp */
    .tidy-order-3 { order: 3 !important; } /* Vào Trận */
    .tidy-order-4 { order: 4 !important; } /* Vứt tạm */
    .tidy-order-5 { order: 5 !important; } /* Đã đồng bộ */
    .tidy-order-6 { order: 6 !important; } /* Các nút khác */

    /* Ẩn các nút bị trùng & vỏ khung cũ đã rỗng */
    .tidy-hidden-redundant,
    .tidy-hidden-shell {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }
  `;
  document.head.appendChild(style);

  /* -------------------------------------------------
     2. TẠO KHUNG #inkdayUtilityTray
     ------------------------------------------------- */
  const tray = document.createElement('section');
  tray.id = 'inkdayUtilityTray';
  tray.className = 'tidy-empty' + (isCollapsed ? ' collapsed' : '');
  tray.innerHTML = `
    <div class="tidy-header">
      <span class="tidy-title">✦ Tiện ích & Đồng bộ</span>
      <button type="button" class="tidy-toggle-btn" id="tidyToggleBtn"></button>
    </div>
    <div class="tidy-items" id="tidyItems"></div>
  `;
  document.body.appendChild(tray);

  const itemsHost = tray.querySelector('#tidyItems');
  const toggleBtn = tray.querySelector('#tidyToggleBtn');

  function updateToggleLabel() {
    if (isCollapsed) {
      toggleBtn.textContent = '✨ Mở tiện ích ▴';
      toggleBtn.title = 'Mở rộng toàn bộ khung tiện ích';
    } else {
      toggleBtn.textContent = 'Thu gọn ▾';
      toggleBtn.title = 'Rút gọn khung tiện ích cho thoáng';
    }
  }
  updateToggleLabel();

  toggleBtn.addEventListener('click', () => {
    isCollapsed = !isCollapsed;
    tray.classList.toggle('collapsed', isCollapsed);
    localStorage.setItem(COLLAPSE_KEY, String(isCollapsed));
    updateToggleLabel();
    if (typeof playSound === 'function') playSound('tap');
  });

  /* -------------------------------------------------
     3. HÀM NHẬN DIỆN & GOM CÁC NÚT NỔI VÀO CHUNG 1 KHUNG
     ------------------------------------------------- */
  function isProtectedElement(el) {
    if (!el || el === document.body || el === document.documentElement) return true;
    return Boolean(
      el.matches('#inkdayUtilityTray, .bottom-dock, .modal-backdrop, #toast, #doodleCanvas, #blinkLayer, .app-shell') ||
      el.closest('#inkdayUtilityTray, .bottom-dock, .modal-backdrop, #toast, #doodleCanvas, #blinkLayer')
    );
  }

  function findFixedAncestor(el) {
    let cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (isProtectedElement(cur)) return null;
      const pos = window.getComputedStyle(cur).position;
      if (pos === 'fixed') return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  function getOrderClass(text) {
    if (text.includes('túi mù')) return 'tidy-order-1';
    if (text.includes('boss')) return 'tidy-order-2';
    if (text.includes('vào trận')) return 'tidy-order-3';
    if (text.includes('vứt tạm')) return 'tidy-order-4';
    if (text.includes('đồng bộ') || text.includes('sync') || text.includes('offline') || text.includes('đăng nhập')) {
      return 'tidy-order-5';
    }
    return 'tidy-order-6';
  }

  function isSyncText(text) {
    return (
      text.includes('đã đồng bộ') ||
      text.includes('đang đồng bộ') ||
      text.includes('chưa đồng bộ') ||
      text.includes('đồng bộ') ||
      text.includes('sync') ||
      text.includes('offline')
    );
  }

  function dedupeSyncButtons() {
    const btns = Array.from(itemsHost.querySelectorAll('.tidy-adopted-btn'));
    const syncBtns = btns.filter(b => isSyncText((b.textContent || '').toLowerCase()));
    if (syncBtns.length <= 1) {
      syncBtns.forEach(b => b.classList.remove('tidy-hidden-redundant'));
      return;
    }

    // Ưu tiên giữ nút hiển thị "Đã đồng bộ / Đang đồng bộ / Đồng bộ", ẩn nút "Sync" thừa
    let keeper = syncBtns.find(b => (b.textContent || '').toLowerCase().includes('đồng bộ'));
    if (!keeper) keeper = syncBtns[syncBtns.length - 1];

    syncBtns.forEach(b => {
      if (b === keeper) {
        b.classList.remove('tidy-hidden-redundant');
      } else {
        b.classList.add('tidy-hidden-redundant');
      }
    });
  }

  function organizeFloatingUI() {
    if (isOrganizing) return;
    isOrganizing = true;

    try {
      const touchedShells = new Set();

      // Tìm tất cả nút / thẻ bấm đang nằm ở các thanh nổi bên ngoài giao diện chính
      const candidates = Array.from(document.querySelectorAll('body button, body [role="button"]'));

      candidates.forEach(btn => {
        if (isProtectedElement(btn)) return;
        if (btn.closest('.top-bar, .control-strip, .mascot-card, .calendar-card, .energy-bar-card, .task-list, .day-section-head')) {
          return;
        }

        const fixedShell = findFixedAncestor(btn);
        if (!fixedShell) return;

        const txt = (btn.textContent || '').trim().toLowerCase();
        if (!txt) return;

        // 1. Ẩn nút "Cày cùng Thỏ" vì đã có "Vào Trận" trên thanh tiện ích
        if (txt.includes('cày cùng thỏ')) {
          btn.classList.add('tidy-hidden-redundant');
          if (fixedShell !== btn) touchedShells.add(fixedShell);
          return;
        }

        // 2. Gom nút vào khung #inkdayUtilityTray (giữ nguyên toàn bộ sự kiện click & bộ đếm)
        if (fixedShell !== btn) touchedShells.add(fixedShell);

        btn.classList.add('tidy-adopted-btn', getOrderClass(txt));
        itemsHost.appendChild(btn);
      });

      // Xử lý riêng trường hợp nút "Đã đồng bộ" hoặc "Vứt tạm" được tạo bằng thẻ <div> thay vì <button>
      Array.from(document.body.children).forEach(child => {
        if (isProtectedElement(child) || child.tagName === 'SCRIPT' || child.tagName === 'STYLE') return;
        if (child.classList.contains('tidy-hidden-shell') || child.classList.contains('tidy-hidden-redundant')) return;

        const pos = window.getComputedStyle(child).position;
        if (pos !== 'fixed') return;

        // Nếu bên trong không còn button nào và text khớp các mục cần xử lý
        if (!child.querySelector('button')) {
          const txt = (child.textContent || '').trim().toLowerCase();
          if (!txt) {
            child.classList.add('tidy-hidden-shell');
            return;
          }
          if (txt.includes('cày cùng thỏ')) {
            child.classList.add('tidy-hidden-redundant');
            return;
          }
          if (txt.includes('đồng bộ') || txt.includes('vứt tạm') || txt.includes('túi mù') || txt.includes('boss') || txt.includes('vào trận')) {
            child.classList.add('tidy-adopted-btn', getOrderClass(txt));
            itemsHost.appendChild(child);
          }
        }
      });

      // Ẩn các vỏ hộp fixed cũ sau khi đã rút hết nút bên trong ra
      touchedShells.forEach(shell => {
        const remainingVisible = Array.from(shell.querySelectorAll('button, [role="button"], a')).filter(el => {
          return !el.classList.contains('tidy-hidden-redundant') && window.getComputedStyle(el).display !== 'none';
        });
        if (remainingVisible.length === 0) {
          shell.classList.add('tidy-hidden-shell');
        }
      });

      // Lọc trùng giữa nút "Sync" cũ và nút "Đã đồng bộ" thật
      dedupeSyncButtons();

      // Hiện khung tiện ích nếu đã gom được ít nhất 1 nút
      const activeCount = Array.from(itemsHost.children).filter(
        el => !el.classList.contains('tidy-hidden-redundant')
      ).length;
      tray.classList.toggle('tidy-empty', activeCount === 0);
    } finally {
      isOrganizing = false;
    }
  }

  /* -------------------------------------------------
     4. TỰ ĐỘNG QUÉT KHI CÁC ADD-ON (KỂ CẢ MODULE SYNC) TẢI XONG
     ------------------------------------------------- */
  let debounceTimer = null;
  const observer = new MutationObserver((mutations) => {
    if (isOrganizing) return;
    const shouldCheck = mutations.some(m => {
      const target = m.target;
      if (!target || target.nodeType !== 1) return false;
      if (target.closest && target.closest('#blinkLayer, #doodleCanvas, .modal-backdrop, .app-shell')) {
        return false;
      }
      return true;
    });
    if (!shouldCheck) return;

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(organizeFloatingUI, 120);
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // Quét chủ động theo các mốc tải trang & module Firebase
  organizeFloatingUI();
  setTimeout(organizeFloatingUI, 250);
  setTimeout(organizeFloatingUI, 800);
  setTimeout(organizeFloatingUI, 1800);
})();
