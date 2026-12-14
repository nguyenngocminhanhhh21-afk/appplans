/* =====================================================================
   INKDAY UI TIDY + COUNTDOWN ADD-ON (V5):
   1. Gom gọn đủ nút nổi (gồm cả Phố Xu) vào 1 khung duy nhất có Thu gọn / Mở
   2. Tự ẩn triệt để khung dock cũ rỗng để không đè lên lịch hay khay tiện ích
   3. Thanh Đếm Ngược (Countdown) cho Ngày Đại Sự ngay trên đầu cột kế hoạch
   ===================================================================== */
(function () {
  const COLLAPSE_KEY = 'inkday_utility_tray_collapsed';
  const CD_COLLAPSE_KEY = 'inkday_countdown_collapsed';
  let isCollapsed = localStorage.getItem(COLLAPSE_KEY) === 'true';
  let isCdCollapsed = localStorage.getItem(CD_COLLAPSE_KEY) === 'true';
  let isOrganizing = false;

  /* -------------------------------------------------
     1. CSS CHO THANH TIỆN ÍCH THU GỌN & THANH ĐẾM NGƯỢC
     ------------------------------------------------- */
  const style = document.createElement('style');
  style.textContent = `
    .app-shell {
      padding-bottom: 165px !important;
    }

    /* === THANH TIỆN ÍCH NỔI (PHÍA TRÊN DOCK) === */
    #inkdayUtilityTray {
      position: fixed;
      bottom: calc(78px + env(safe-area-inset-bottom));
      left: 50%;
      transform: translateX(-50%);
      width: calc(100% - 28px);
      max-width: 452px;
      max-height: 155px;
      overflow-y: auto;
      background: var(--nav-bg, rgba(255, 253, 248, 0.96));
      backdrop-filter: blur(10px);
      border: 2.4px solid var(--ink, #221A26);
      border-radius: 22px 18px 20px 18px;
      box-shadow: 3.5px 3.5px 0px var(--shadow-color, #221A26);
      padding: 7px 10px 9px;
      z-index: 48;
      transition: width 0.2s ease, padding 0.2s ease, border-radius 0.2s ease;
    }

    @media (min-width: 860px) {
      #inkdayUtilityTray {
        bottom: 84px;
        max-width: 520px;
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

    /* === THANH ĐẾM NGƯỢC NGÀY ĐẠI SỰ (COUNTDOWN BAR) === */
    #inkdayCountdownBox {
      padding: 10px 12px;
      margin-bottom: 12px;
    }

    .cd-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .cd-title {
      font-family: var(--font-hand, cursive);
      font-size: 14px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .cd-head-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .cd-mini-btn {
      font-family: var(--font-hand, cursive);
      font-size: 11.5px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 12px;
      border: 1.8px solid var(--ink, #221A26);
      background: var(--surface-soft, #FFF2F8);
      color: var(--ink, #221A26);
      cursor: pointer;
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
      padding: 10px 2px 4px;
      scrollbar-width: thin;
    }

    #inkdayCountdownBox.cd-collapsed .cd-strip {
      display: none;
    }

    .cd-card {
      flex: 0 0 auto;
      min-width: 158px;
      max-width: 210px;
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
      gap: 6px;
      margin-bottom: 4px;
    }

    .cd-badge {
      font-family: var(--font-hand, cursive);
      font-size: 13px;
      font-weight: 700;
      padding: 1px 7px;
      border-radius: 9px;
      border: 1.5px solid var(--ink, #221A26);
      background: var(--surface, #FFFFFF);
      color: var(--ink, #221A26);
    }

    .cd-del-btn {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 1.5px solid currentColor;
      background: transparent;
      color: inherit;
      font-size: 10px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      opacity: 0.78;
    }

    .cd-del-btn:hover {
      opacity: 1;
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
      opacity: 0.85;
      margin-top: 2px;
    }

    .cd-empty-hint {
      font-family: var(--font-hand, cursive);
      font-size: 12.5px;
      color: var(--ink-muted, #6E5D75);
      padding: 4px 2px 0;
    }
  `;
  document.head.appendChild(style);

  /* -------------------------------------------------
     2. PHẦN A: KHUNG TIỆN ÍCH GOM GỌN (V5 — ĐÃ GỘP PHỐ XU)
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

  function isProtectedRoot(el) {
    if (!el || el.nodeType !== 1) return true;
    if (['SCRIPT', 'STYLE', 'LINK', 'CANVAS'].includes(el.tagName)) return true;
    return Boolean(
      el.matches('#inkdayUtilityTray, #inkdayCountdownBox, #countdownModal, .bottom-dock, .modal-backdrop, .pz-backdrop, .gh-modal-bg, #toast, #doodleCanvas, #blinkLayer, .app-shell')
    );
  }

  function isModalOrTooBig(el) {
    const cs = window.getComputedStyle(el);
    if (cs.position !== 'fixed') return true;
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return true;

    const meta = ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '')).toLowerCase();
    if (/(modal|backdrop|overlay|dialog|popup|sheet|drawer)/.test(meta)) return true;
    if (el.querySelector('input, textarea, select, form, h1, h2, h3, h4')) return true;

    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.height > 260) return true;
    return false;
  }

  function classifyFloatingText(rawText) {
    const txt = (rawText || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!txt || txt.length > 28) return null;

    if (txt.includes('cày cùng thỏ')) return { action: 'hide' };
    if (txt.includes('phố xu')) return { action: 'adopt', order: 'tidy-order-0', isSync: false };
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
    let keeper = syncBtns.find(b => (b.textContent || '').toLowerCase().includes('đồng bộ'));
    if (!keeper) keeper = syncBtns[syncBtns.length - 1];
    syncBtns.forEach(b => b.classList.toggle('tidy-hidden-redundant', b !== keeper));
  }

  function hideEmptyShell(container) {
    container.classList.add('tidy-hidden-shell');
    if (container.style.display !== 'none') {
      container.style.setProperty('display', 'none', 'important');
    }
  }

  function processFixedContainer(container) {
    if (isProtectedRoot(container)) return;
    const isUpgradeDock = container.id === 'id-upgrade-dock';
    if (!isUpgradeDock && (container.classList.contains('tidy-hidden-shell') || container.classList.contains('tidy-hidden-redundant'))) return;
    if (isModalOrTooBig(container)) return;

    const selfButtons = Array.from(container.querySelectorAll('button, [role="button"], a'));
    if (isUpgradeDock && selfButtons.length === 0) {
      hideEmptyShell(container);
      return;
    }

    if (selfButtons.length === 0) {
      const selfInfo = classifyFloatingText(container.textContent);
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

      const subDivs = Array.from(container.children);
      let touched = false;
      subDivs.forEach(child => {
        const info = classifyFloatingText(child.textContent);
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
        const left = Array.from(container.children).filter(
          c => !c.classList.contains('tidy-hidden-redundant') && window.getComputedStyle(c).display !== 'none'
        );
        if (left.length === 0) hideEmptyShell(container);
      }
      return;
    }

    let adoptedAny = false;
    selfButtons.forEach(btn => {
      if (btn.classList.contains('tidy-hidden-redundant')) return;
      const info = classifyFloatingText(btn.textContent);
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
      const leftVisible = Array.from(container.querySelectorAll('button, [role="button"], a')).filter(
        b => !b.classList.contains('tidy-hidden-redundant') && window.getComputedStyle(b).display !== 'none'
      );
      if (leftVisible.length === 0) hideEmptyShell(container);
    }
  }

  function organizeFloatingUI() {
    if (isOrganizing) return;
    isOrganizing = true;
    try {
      const oldDock = document.getElementById('id-upgrade-dock');
      if (oldDock) processFixedContainer(oldDock);

      Array.from(document.body.children).forEach(processFixedContainer);

      const appShell = document.querySelector('.app-shell');
      if (appShell) {
        Array.from(appShell.children).forEach(child => {
          if (child.matches('#inkdayCountdownBox, .top-bar, .control-strip, .mascot-card, .calendar-card, .day-section-head, .energy-bar-card, .task-list, .desktop-top-row, .desktop-workspace')) {
            return;
          }
          processFixedContainer(child);
        });
      }

      dedupeSyncButtons();

      const activeCount = Array.from(itemsHost.children).filter(
        el => !el.classList.contains('tidy-hidden-redundant')
      ).length;
      tray.classList.toggle('tidy-empty', activeCount === 0);
    } finally {
      isOrganizing = false;
    }
  }

  /* -------------------------------------------------
     3. PHẦN B: THANH ĐẾM NGƯỢC (COUNTDOWN) CHO NGÀY ĐẠI SỰ
     ------------------------------------------------- */
  let selectedCdIcon = '🔥';

  function ensureCountdownState() {
    if (typeof state === 'undefined') return false;
    if (!Array.isArray(state.countdowns)) state.countdowns = [];
    return true;
  }

  function calcDaysDiff(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    const now = new Date();
    const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target - todayMid) / 86400000);
  }

  function formatVnDate(dateStr) {
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  }

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createCountdownModal() {
    if (document.getElementById('countdownModal')) return;
    const modal = document.createElement('div');
    modal.id = 'countdownModal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="sketch-card modal-sheet">
        <div class="modal-head">
          <h3 class="modal-title">⏳ Ghim ngày đại sự</h3>
          <button type="button" class="sketch-btn icon-pill" id="btnCloseCdModal">✕</button>
        </div>

        <form id="cdForm">
          <div class="form-group">
            <label class="form-label">Tên sự kiện / Deadline lớn *</label>
            <input type="text" id="cdInputTitle" class="sketch-input" placeholder="VD: Thi cuối kỳ, Sinh nhật, Tết, Nộp đồ án..." required maxlength="50" />
          </div>

          <div class="form-group">
            <label class="form-label">Ngày diễn ra *</label>
            <input type="date" id="cdInputDate" class="sketch-input" required />
          </div>

          <div class="form-group">
            <label class="form-label">Chọn biểu tượng</label>
            <div class="chip-row" id="cdIconChips">
              <button type="button" class="choice-chip active" data-icon="🔥">🔥 Thi / Gấp</button>
              <button type="button" class="choice-chip" data-icon="🎯">🎯 Mục tiêu</button>
              <button type="button" class="choice-chip" data-icon="🎂">🎂 Sinh nhật</button>
              <button type="button" class="choice-chip" data-icon="✈️">✈️ Du lịch</button>
              <button type="button" class="choice-chip" data-icon="💖">💖 Kỷ niệm</button>
              <button type="button" class="choice-chip" data-icon="🦢">🦢 Sự kiện VIP</button>
            </div>
          </div>

          <button type="submit" class="sketch-btn primary" style="width:100%; padding:11px; font-size:15px; margin-top:6px;">
            ⏳ Ghim lên thanh Đếm Ngược
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
    modal.querySelector('#btnCloseCdModal').addEventListener('click', () => {
      modal.classList.remove('open');
    });

    modal.querySelectorAll('#cdIconChips .choice-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        selectedCdIcon = chip.dataset.icon;
        modal.querySelectorAll('#cdIconChips .choice-chip').forEach(c => {
          c.classList.toggle('active', c === chip);
        });
      });
    });

    modal.querySelector('#cdForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!ensureCountdownState()) return;
      const title = document.getElementById('cdInputTitle').value.trim();
      const date = document.getElementById('cdInputDate').value;
      if (!title || !date) return;

      state.countdowns.push({
        id: 'cd-' + Date.now(),
        title,
        date,
        icon: selectedCdIcon
      });

      if (typeof saveState === 'function') saveState();
      if (typeof playSound === 'function') playSound('check');
      modal.classList.remove('open');
      renderCountdowns();

      const diff = calcDaysDiff(date);
      if (typeof showToast === 'function') {
        showToast(diff >= 0 ? `Đã ghim "${title}" (còn ${diff} ngày)! ⏳` : `Đã ghim "${title}"!`);
      }
    });
  }

  function mountCountdownBox() {
    if (document.getElementById('inkdayCountdownBox')) return;
    const anchor = document.querySelector('.day-section-head');
    if (!anchor || !anchor.parentNode) return;

    const box = document.createElement('section');
    box.id = 'inkdayCountdownBox';
    box.className = 'sketch-card' + (isCdCollapsed ? ' cd-collapsed' : '');
    box.innerHTML = `
      <div class="cd-head">
        <span class="cd-title">⏳ Đếm ngược ngày đại sự (<span id="cdCountNum">0</span>)</span>
        <div class="cd-head-actions">
          <button type="button" class="cd-mini-btn add" id="btnAddCountdown">+ Ghim ngày</button>
          <button type="button" class="cd-mini-btn" id="btnToggleCd"></button>
        </div>
      </div>
      <div class="cd-strip" id="cdStrip"></div>
    `;

    anchor.parentNode.insertBefore(box, anchor);

    const toggleCdBtn = box.querySelector('#btnToggleCd');
    function syncCdToggleText() {
      toggleCdBtn.textContent = isCdCollapsed ? 'Mở ▾' : 'Gọn ▴';
    }
    syncCdToggleText();

    toggleCdBtn.addEventListener('click', () => {
      isCdCollapsed = !isCdCollapsed;
      box.classList.toggle('cd-collapsed', isCdCollapsed);
      localStorage.setItem(CD_COLLAPSE_KEY, String(isCdCollapsed));
      syncCdToggleText();
      if (typeof playSound === 'function') playSound('tap');
    });

    box.querySelector('#btnAddCountdown').addEventListener('click', () => {
      createCountdownModal();
      const modal = document.getElementById('countdownModal');
      document.getElementById('cdInputTitle').value = '';
      const defDate = new Date();
      defDate.setDate(defDate.getDate() + 7);
      const y = defDate.getFullYear();
      const m = String(defDate.getMonth() + 1).padStart(2, '0');
      const d = String(defDate.getDate()).padStart(2, '0');
      document.getElementById('cdInputDate').value = `${y}-${m}-${d}`;
      modal.classList.add('open');
      setTimeout(() => document.getElementById('cdInputTitle').focus(), 120);
      if (typeof playSound === 'function') playSound('tap');
    });
  }

  function renderCountdowns() {
    if (!ensureCountdownState()) return;
    mountCountdownBox();

    const strip = document.getElementById('cdStrip');
    const countNum = document.getElementById('cdCountNum');
    if (!strip || !countNum) return;

    const list = [...state.countdowns].sort((a, b) => a.date.localeCompare(b.date));
    countNum.textContent = list.length;

    if (list.length === 0) {
      strip.innerHTML = `<div class="cd-empty-hint">Chưa ghim mốc lớn nào — bấm <b>+ Ghim ngày</b> để đếm ngược ngày thi, sinh nhật hay chuyến đi sắp tới nha!</div>`;
      return;
    }

    strip.innerHTML = '';
    list.forEach(item => {
      const diff = calcDaysDiff(item.date);
      let statusClass = '';
      let badgeText = '';

      if (diff === 0) {
        statusClass = 'cd-today';
        badgeText = 'HÔM NAY!! 🔥';
      } else if (diff > 0 && diff <= 3) {
        statusClass = 'cd-urgent';
        badgeText = `Còn ${diff} ngày!`;
      } else if (diff > 3) {
        badgeText = `Còn ${diff} ngày`;
      } else {
        statusClass = 'cd-past';
        badgeText = `Qua ${Math.abs(diff)} ngày`;
      }

      const card = document.createElement('div');
      card.className = `cd-card ${statusClass}`;
      card.title = 'Bấm để nhảy lịch tới ngày này';
      card.innerHTML = `
        <div class="cd-card-top">
          <span class="cd-badge">${item.icon || '⏳'} ${badgeText}</span>
          <button type="button" class="cd-del-btn" title="Gỡ bỏ">✕</button>
        </div>
        <div class="cd-name">${escHtml(item.title)}</div>
        <div class="cd-date-sub">📅 ${formatVnDate(item.date)}</div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('.cd-del-btn')) return;
        if (typeof parseDateKey === 'function' && typeof renderAll === 'function') {
          const dObj = parseDateKey(item.date);
          selectedDate = item.date;
          viewYear = dObj.getFullYear();
          viewMonth = dObj.getMonth();
          renderAll();
          if (typeof playSound === 'function') playSound('tap');
          if (typeof showToast === 'function') showToast(`Đã mở lịch ngày ${formatVnDate(item.date)}!`);
        }
      });

      card.querySelector('.cd-del-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        state.countdowns = state.countdowns.filter(c => c.id !== item.id);
        if (typeof saveState === 'function') saveState();
        renderCountdowns();
        if (typeof playSound === 'function') playSound('tap');
      });

      strip.appendChild(card);
    });
  }

  if (typeof window.renderAll === 'function') {
    const prevRenderAllForCd = window.renderAll;
    window.renderAll = function () {
      prevRenderAllForCd();
      renderCountdowns();
    };
  }

  /* -------------------------------------------------
     4. QUÉT TỰ ĐỘNG & KHỞI CHẠY
     ------------------------------------------------- */
  let debounceTimer = null;
  const observer = new MutationObserver((mutations) => {
    if (isOrganizing) return;
    const needScan = mutations.some(m => {
      const t = m.target;
      return t && t.nodeType === 1 && !t.closest('#blinkLayer, #doodleCanvas, .modal-backdrop, .pz-backdrop, .gh-modal-bg, #inkdayCountdownBox');
    });
    if (!needScan) return;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(organizeFloatingUI, 150);
  });

  observer.observe(document.body, { childList: true, subtree: true });

  renderCountdowns();
  organizeFloatingUI();
  setTimeout(() => { renderCountdowns(); organizeFloatingUI(); }, 300);
  setTimeout(organizeFloatingUI, 1000);
  setTimeout(organizeFloatingUI, 2500);
  setTimeout(organizeFloatingUI, 5000);
})();
