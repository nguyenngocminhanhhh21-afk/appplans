/* =====================================================================
   INKDAY UI TIDY ADD-ON (BẢN FIX SẠCH LỖI):
   - Khóa chặt không bao giờ chạm vào nút trong Modal/Popup ẩn
   - Chỉ gom đúng các nút nổi: Túi Mù, Boss & Lặp, Vào Trận, Tổng Kết, Vứt tạm, Đã đồng bộ
   - Ẩn nút "Cày cùng Thỏ" và nút "Sync" bị trùng
   - Có nút Thu gọn / Mở rộng gọn gàng ngay phía trên thanh dock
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
    .app-shell {
      padding-bottom: 165px !important;
    }

    #inkdayUtilityTray {
      position: fixed;
      bottom: calc(78px + env(safe-area-inset-bottom));
      left: 50%;
      transform: translateX(-50%);
      width: calc(100% - 28px);
      max-width: 452px;
      max-height: 150px;
      overflow-y: auto;
      background: var(--nav-bg, rgba(255, 253, 248, 0.96));
      backdrop-filter: blur(10px);
      border: 2.4px solid var(--ink, #221A26);
      border-radius: 22px 18px 20px 18px;
      box-shadow: 3.5px 3.5px 0px var(--shadow-color, #221A26);
      padding: 7px 10px 9px;
      z-index: 42;
      transition: width 0.2s ease, padding 0.2s ease, border-radius 0.2s ease;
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

    #inkdayUtilityTray.collapsed {
      width: auto;
      max-width: calc(100% - 40px);
      padding: 5px 12px;
      border-radius: 99px;
      overflow: visible;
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
      margin-bottom: 7px;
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
      user-select: none;
    }

    [data-theme="electric-tundra"] .tidy-toggle-btn {
      border-color: #00FFFF;
      box-shadow: 1.8px 1.8px 0px rgba(0, 255, 255, 0.55);
    }

    #inkdayUtilityTray.collapsed .tidy-toggle-btn {
      border: none;
      background: transparent;
      box-shadow: none;
      padding: 2px 4px;
      font-size: 12.5px;
    }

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
      padding: 5px 11px !important;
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

    .tidy-order-1 { order: 1 !important; }
    .tidy-order-2 { order: 2 !important; }
    .tidy-order-3 { order: 3 !important; }
    .tidy-order-4 { order: 4 !important; }
    .tidy-order-5 { order: 5 !important; }
    .tidy-order-6 { order: 6 !important; }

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
    toggleBtn.textContent = isCollapsed ? '✨ Tiện ích ▴' : 'Thu gọn ▾';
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
     3. BỘ LỌC 3 LỚP AN TOÀN (CHỈ BẮT ĐÚNG NÚT NỔI THẬT)
     ------------------------------------------------- */
  function isProtected(el) {
    if (!el || el === document.body || el === document.documentElement) return true;
    return Boolean(
      el.matches('#inkdayUtilityTray, .bottom-dock, .modal-backdrop, #toast, #doodleCanvas, #blinkLayer, .app-shell') ||
      el.closest('#inkdayUtilityTray, .bottom-dock, .modal-backdrop, #toast, #doodleCanvas, #blinkLayer, .app-shell')
    );
  }

  function isModalOrHiddenAncestor(el) {
    let cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const cs = window.getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) {
        return true;
      }
      const meta = ((cur.id || '') + ' ' + (typeof cur.className === 'string' ? cur.className : '')).toLowerCase();
      if (/(modal|backdrop|overlay|dialog|popup|sheet|drawer)/.test(meta)) {
        return true;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function isSmallVisiblePill(el) {
    if (isModalOrHiddenAncestor(el)) return false;
    const r = el.getBoundingClientRect();
    // Chỉ nhận nút nhỏ gọn đang thực sự hiện trên màn hình
    return r.width >= 28 && r.height >= 20 && r.width <= 260 && r.height <= 64;
  }

  function findSmallFixedShell(el) {
    let cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (isProtected(cur)) return null;
      const cs = window.getComputedStyle(cur);
      if (cs.position === 'fixed') {
        const r = cur.getBoundingClientRect();
        // Khung chứa thanh nổi phải là thanh ngang thấp hoặc nút nhỏ, tuyệt đối không phải khung modal to
        if (r.height > 120) return null;
        return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  // Danh sách trắng (Whitelist) đúng các nút được phép xử lý
  function classifyFloatingText(rawText) {
    const txt = (rawText || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!txt || txt.length > 28) return null;

    if (txt.includes('cày cùng thỏ')) return { action: 'hide' };
    if (txt.includes('túi mù')) return { action: 'adopt', order: 'tidy-order-1', isSync: false };
    if (txt.includes('boss')) return { action: 'adopt', order: 'tidy-order-2', isSync: false };
    if (txt.includes('vào trận')) return { action: 'adopt', order: 'tidy-order-3', isSync: false };
    if (txt.includes('tổng kết')) return { action: 'adopt', order: 'tidy-order-4', isSync: false };
    if (txt.includes('vứt tạm')) return { action: 'adopt', order: 'tidy-order-5', isSync: false };

    if (
      !txt.includes('lưu') &&
      !txt.includes('đẩy') &&
      !txt.includes('kéo') &&
      (txt.includes('đã đồng bộ') ||
        txt.includes('đang đồng bộ') ||
        txt.includes('chưa đồng bộ') ||
        txt.includes('đồng bộ') ||
        txt.includes('sync') ||
        txt.includes('offline'))
    ) {
      return { action: 'adopt', order: 'tidy-order-6', isSync: true };
    }

    return null;
  }

  function dedupeSyncButtons() {
    const syncBtns = Array.from(itemsHost.querySelectorAll('.tidy-sync-btn'));
    if (syncBtns.length <= 1) {
      syncBtns.forEach(b => b.classList.remove('tidy-hidden-redundant'));
      return;
    }
    // Giữ nút "Đã đồng bộ / Đang đồng bộ", ẩn nút "Sync" thừa
    let keeper = syncBtns.find(b => (b.textContent || '').toLowerCase().includes('đồng bộ'));
    if (!keeper) keeper = syncBtns[syncBtns.length - 1];

    syncBtns.forEach(b => {
      b.classList.toggle('tidy-hidden-redundant', b !== keeper);
    });
  }

  function organizeFloatingUI() {
    if (isOrganizing) return;
    isOrganizing = true;

    try {
      const touchedShells = new Set();

      // Quét các nút & thẻ nổi trực tiếp nằm ngoài .app-shell và ngoài modal
      const candidates = Array.from(document.querySelectorAll('body button, body [role="button"], body > div'));

      candidates.forEach(el => {
        if (isProtected(el)) return;
        if (el.classList.contains('tidy-hidden-redundant') || el.classList.contains('tidy-hidden-shell')) return;
        // Nếu là div chứa button bên trong thì bỏ qua, để vòng lặp tự xử lý từng button con
        if (el.tagName === 'DIV' && el.querySelector('button, [role="button"]')) return;

        const info = classifyFloatingText(el.textContent);
        if (!info) return;
        if (!isSmallVisiblePill(el)) return;

        const shell = findSmallFixedShell(el);
        if (!shell) return;

        if (info.action === 'hide') {
          el.classList.add('tidy-hidden-redundant');
          if (shell !== el) touchedShells.add(shell);
          return;
        }

        if (shell !== el) touchedShells.add(shell);
        el.classList.add('tidy-adopted-btn', info.order);
        if (info.isSync) el.classList.add('tidy-sync-btn');
        itemsHost.appendChild(el);
      });

      // Chỉ ẩn các thanh vỏ rỗng sau khi đã rút nút ra
      touchedShells.forEach(shell => {
        const leftVisible = Array.from(shell.querySelectorAll('button, [role="button"]')).filter(
          b => !b.classList.contains('tidy-hidden-redundant') && window.getComputedStyle(b).display !== 'none'
        );
        if (leftVisible.length === 0) {
          shell.classList.add('tidy-hidden-shell');
        }
      });

      dedupeSyncButtons();

      const activeCount = Array.from(itemsHost.children).filter(
        el => !el.classList.contains('tidy-hidden-redundant')
      ).length;
      tray.classList.toggle('tidy-empty', activeCount === 0);
    } finally {
      isOrganizing = false;
    }
  }

  let debounceTimer = null;
  const observer = new MutationObserver((mutations) => {
    if (isOrganizing) return;
    const needScan = mutations.some(m => {
      const t = m.target;
      return t && t.nodeType === 1 && !t.closest('#blinkLayer, #doodleCanvas, .modal-backdrop, .app-shell');
    });
    if (!needScan) return;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(organizeFloatingUI, 150);
  });

  observer.observe(document.body, { childList: true, subtree: true });

  organizeFloatingUI();
  setTimeout(organizeFloatingUI, 300);
  setTimeout(organizeFloatingUI, 900);
  setTimeout(organizeFloatingUI, 2000);
})();
