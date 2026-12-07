/* =====================================================================
   INKDAY ADD-ON 2: GIAO DIỆN LAPTOP/DESKTOP 2 CỘT + HIỆU ỨNG BLINK BLINK
   Gắn độc lập sau index.html & mascots-addon.js, giữ nguyên 100% dữ liệu.
   ===================================================================== */
(function () {
  if (!document.querySelector('.app-shell')) return;

  const BLINK_STORAGE_KEY = 'inkday_blink_mode';
  // 3 chế độ: 'full' (bấm + rê chuột) | 'click' (chỉ khi bấm) | 'off' (tắt)
  let blinkMode = localStorage.getItem(BLINK_STORAGE_KEY) || 'full';

  /* -------------------------------------------------
     1. TIÊM CSS RESPONSIVE LAPTOP & ANIMATION BLINK BLINK
     ------------------------------------------------- */
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    /* Mặc định Mobile: giữ nguyên cấu trúc dọc cũ */
    .desktop-top-row,
    .desktop-workspace,
    .desktop-col-left,
    .desktop-col-right {
      display: block;
    }

    .desktop-shortcut-hint {
      display: none;
    }

    /* ============ GIAO DIỆN LAPTOP / IPAD NGANG (>= 860px) ============ */
    @media (min-width: 860px) {
      .app-shell {
        max-width: 1120px;
        padding: 24px 32px 115px;
      }

      /* Thanh trên cùng: Logo trái — Bảng màu & RPG giữa — Nút tiện ích phải */
      .desktop-top-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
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
        flex: 1;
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
        grid-template-columns: 410px minmax(0, 1fr);
        gap: 24px;
        align-items: start;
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

      /* Thanh phím tắt nhỏ cho dân laptop */
      .desktop-shortcut-hint {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        flex-wrap: wrap;
        font-family: var(--font-hand);
        font-size: 12px;
        color: var(--ink-muted);
        padding: 8px 12px;
        background: var(--surface);
        border: 2px dashed var(--dot-color);
        border-radius: 16px;
      }

      .kbd-chip {
        display: inline-block;
        padding: 1px 6px;
        font-size: 11px;
        font-weight: 700;
        color: var(--ink);
        background: var(--surface-soft);
        border: 1.5px solid var(--ink);
        border-radius: 6px;
        box-shadow: 1.5px 1.5px 0px var(--shadow-color);
      }

      /* Thanh dock đáy gọn đẹp giữa màn hình laptop */
      .bottom-dock {
        max-width: 500px;
        bottom: 18px;
        padding: 9px 14px;
      }

      /* Modal căn giữa màn hình laptop thay vì trượt đáy */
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
    }

    /* Màn hình Laptop lớn (>= 1240px) thoáng thêm chút */
    @media (min-width: 1240px) {
      .app-shell {
        max-width: 1200px;
      }
      .desktop-workspace {
        grid-template-columns: 440px minmax(0, 1fr);
        gap: 28px;
      }
    }

    /* ============ HIỆU ỨNG BLINK BLINK (SAO 4 CÁNH VẼ TAY) ============ */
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

    /* Chớp 2 nhịp tạo hiệu ứng blink-blink thật sự */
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
        opacity: 0.35;
        transform: translate(-50%, -50%) translate(calc(var(--dx) * 0.7), calc(var(--dy) * 0.7)) scale(0.72) rotate(calc(var(--rot) * 0.7));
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

    /* Vòng tròn nét đứt bung nhẹ khi bấm trúng nút */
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
        transform: translate(-50%, -50%) scale(2.35) rotate(35deg);
      }
    }

    /* Sao lấp lánh nhẹ khi rê chuột trên laptop */
    .blink-trail {
      position: fixed;
      left: 0;
      top: 0;
      pointer-events: none;
      will-change: transform, opacity;
      animation: blinkTrailFade 620ms ease-out forwards;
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
      60% {
        opacity: 0.35;
        transform: translate(-50%, -50%) translateY(-9px) scale(0.75) rotate(45deg);
      }
      80% {
        opacity: 0.85;
        transform: translate(-50%, -50%) translateY(-12px) scale(0.9) rotate(60deg);
      }
      100% {
        opacity: 0;
        transform: translate(-50%, -50%) translateY(-16px) scale(0.1) rotate(80deg);
      }
    }
  `;
  document.head.appendChild(styleEl);

  /* -------------------------------------------------
     2. SẮP XẾP LẠI BỐ CỤC 2 CỘT (KHÔNG LÀM MẤT SỰ KIỆN)
     ------------------------------------------------- */
  function buildDesktopLayout() {
    const shell = document.querySelector('.app-shell');
    const topBar = shell.querySelector('.top-bar');
    const controlStrip = shell.querySelector('.control-strip');
    const mascotCard = shell.querySelector('.mascot-card');
    const calendarCard = shell.querySelector('.calendar-card');
    const dayHead = shell.querySelector('.day-section-head');
    const energyCard = shell.querySelector('.energy-bar-card');
    const taskList = shell.querySelector('.task-list');

    if (!topBar || !mascotCard || !taskList || shell.querySelector('.desktop-workspace')) return;

    const topRow = document.createElement('div');
    topRow.className = 'desktop-top-row';
    shell.prepend(topRow);
    topRow.appendChild(topBar);
    if (controlStrip) topRow.appendChild(controlStrip);

    const workspace = document.createElement('div');
    workspace.className = 'desktop-workspace';

    const colLeft = document.createElement('div');
    colLeft.className = 'desktop-col-left';
    colLeft.appendChild(mascotCard);
    if (calendarCard) colLeft.appendChild(calendarCard);

    // Thanh gợi ý phím tắt chỉ hiện trên laptop
    const hintBox = document.createElement('div');
    hintBox.className = 'desktop-shortcut-hint';
    hintBox.innerHTML = `
      <span><span class="kbd-chip">N</span> Thêm lịch</span>
      <span><span class="kbd-chip">←</span> <span class="kbd-chip">→</span> Đổi ngày</span>
      <span><span class="kbd-chip">Esc</span> Đóng bảng</span>
    `;
    colLeft.appendChild(hintBox);

    const colRight = document.createElement('div');
    colRight.className = 'desktop-col-right';
    if (dayHead) colRight.appendChild(dayHead);
    if (energyCard) colRight.appendChild(energyCard);
    colRight.appendChild(taskList);

    workspace.appendChild(colLeft);
    workspace.appendChild(colRight);
    shell.appendChild(workspace);
  }

  buildDesktopLayout();

  /* -------------------------------------------------
     3. NÚT BẬT/TẮT CHẾ ĐỘ BLINK BLINK TRÊN TOP BAR
     ------------------------------------------------- */
  const topActions = document.querySelector('.top-actions');
  let btnBlinkToggle = null;

  function updateBlinkBtnUi() {
    if (!btnBlinkToggle) return;
    if (blinkMode === 'full') {
      btnBlinkToggle.textContent = '✨';
      btnBlinkToggle.title = 'Blink Blink: Bấm + Rê chuột (Bấm để đổi)';
      btnBlinkToggle.style.opacity = '1';
    } else if (blinkMode === 'click') {
      btnBlinkToggle.textContent = '✦';
      btnBlinkToggle.title = 'Blink Blink: Chỉ khi bấm (Bấm để đổi)';
      btnBlinkToggle.style.opacity = '0.9';
    } else {
      btnBlinkToggle.textContent = '✧';
      btnBlinkToggle.title = 'Blink Blink: Đang tắt (Bấm để bật)';
      btnBlinkToggle.style.opacity = '0.5';
    }
  }

  if (topActions) {
    btnBlinkToggle = document.createElement('button');
    btnBlinkToggle.className = 'sketch-btn icon-pill';
    btnBlinkToggle.id = 'btnBlinkToggle';
    topActions.prepend(btnBlinkToggle);
    updateBlinkBtnUi();

    btnBlinkToggle.addEventListener('click', (e) => {
      const order = ['full', 'click', 'off'];
      blinkMode = order[(order.indexOf(blinkMode) + 1) % order.length];
      localStorage.setItem(BLINK_STORAGE_KEY, blinkMode);
      updateBlinkBtnUi();

      const msgMap = {
        full: '✨ Blink Blink: Bật full (Bấm + Rê chuột)!',
        click: '✦ Blink Blink: Chỉ chớp khi bấm!',
        off: '✧ Đã tạm tắt hiệu ứng Blink Blink.'
      };
      if (typeof showToast === 'function') showToast(msgMap[blinkMode]);
      if (blinkMode !== 'off') spawnBlinkCluster(e.clientX, e.clientY, true);
    });
  }

  /* -------------------------------------------------
     4. BỘ SINH DẤU BLINK BLINK (SAO 4 CÁNH VẼ TAY)
     ------------------------------------------------- */
  const blinkLayer = document.createElement('div');
  blinkLayer.id = 'blinkLayer';
  document.body.appendChild(blinkLayer);

  const SPARK_COLORS = [
    'var(--accent-1)',
    'var(--accent-2)',
    'var(--accent-3)',
    'var(--accent-4)',
    '#FFFFFF'
  ];

  function createSparkSvg(size, fillColor, type = 'star4') {
    if (type === 'cross') {
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
          <path d="M12 3V21M3 12H21" stroke="var(--ink)" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M12 3V21M3 12H21" stroke="${fillColor}" stroke-width="1.8" stroke-linecap="round"/>
        </svg>`;
    }
    if (type === 'dot') {
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="5" fill="${fillColor}" stroke="var(--ink)" stroke-width="1.8"/>
        </svg>`;
    }
    // Ngôi sao 4 cánh Y2K nét vẽ tay (đồng bộ hình 4 & icon app)
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
        <path d="M12 1.5C13 8.4 15.6 11 22.5 12C15.6 13 13 15.6 12 22.5C11 15.6 8.4 13 1.5 12C8.4 11 11 8.4 12 1.5Z"
              fill="${fillColor}" stroke="var(--ink)" stroke-width="1.9" stroke-linejoin="round"/>
      </svg>`;
  }

  function spawnBlinkCluster(x, y, isInteractive = false) {
    if (blinkMode === 'off') return;
    // Giới hạn số node đang chạy để luôn mượt 60fps
    if (blinkLayer.childElementCount > 45) return;

    // Vòng nét đứt bung ra nếu bấm vào nút / ô lịch / thẻ
    if (isInteractive) {
      const ring = document.createElement('span');
      ring.className = 'blink-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      blinkLayer.appendChild(ring);
      setTimeout(() => ring.remove(), 480);
    }

    const count = isInteractive ? 6 : 4;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('span');
      spark.className = 'blink-spark';

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.7;
      const dist = (isInteractive ? 24 : 16) + Math.random() * (isInteractive ? 28 : 18);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 6;
      const size = (isInteractive ? 13 : 10) + Math.floor(Math.random() * 9);
      const rot = Math.floor((Math.random() - 0.5) * 90);
      const dur = 520 + Math.floor(Math.random() * 260);
      const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
      const shape = i === 0 ? 'star4' : (Math.random() > 0.35 ? 'star4' : (Math.random() > 0.5 ? 'cross' : 'dot'));

      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      spark.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      spark.style.setProperty('--rot', `${rot}deg`);
      spark.style.setProperty('--dur', `${dur}ms`);
      spark.innerHTML = createSparkSvg(size, color, shape);

      blinkLayer.appendChild(spark);
      setTimeout(() => spark.remove(), dur + 40);
    }
  }

  // Bắt mọi cú bấm / chạm màn hình
  document.addEventListener('pointerdown', (e) => {
    if (blinkMode === 'off') return;
    const isInteractive = Boolean(
      e.target.closest('button, a, .cal-cell, .task-check, .bunny-stage, .battery-wrap, .theme-dot, .choice-chip, .shop-item')
    );
    spawnBlinkCluster(e.clientX, e.clientY, isInteractive);
  }, { passive: true });

  // Vệt blink nhẹ khi rê chuột trên Laptop (chỉ chạy với chuột thật, không ảnh hưởng cuộn điện thoại)
  let lastTrailX = -999;
  let lastTrailY = -999;
  document.addEventListener('pointermove', (e) => {
    if (blinkMode !== 'full' || e.pointerType !== 'mouse') return;
    const dist = Math.hypot(e.clientX - lastTrailX, e.clientY - lastTrailY);
    if (dist < 68 || blinkLayer.childElementCount > 40) return;

    lastTrailX = e.clientX;
    lastTrailY = e.clientY;

    const trail = document.createElement('span');
    trail.className = 'blink-trail';
    const size = 9 + Math.floor(Math.random() * 7);
    const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
    trail.style.left = `${e.clientX + (Math.random() - 0.5) * 14}px`;
    trail.style.top = `${e.clientY + (Math.random() - 0.5) * 14}px`;
    trail.innerHTML = createSparkSvg(size, color, Math.random() > 0.25 ? 'star4' : 'dot');

    blinkLayer.appendChild(trail);
    setTimeout(() => trail.remove(), 650);
  }, { passive: true });

  /* -------------------------------------------------
     5. PHÍM TẮT TIỆN DỤNG KHI DÙNG TRÊN LAPTOP
     ------------------------------------------------- */
  document.addEventListener('keydown', (e) => {
    const activeTag = document.activeElement?.tagName;
    const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag);
    const openBackdrop = document.querySelector('.modal-backdrop.open');

    // Esc: đóng modal đang mở
    if (e.key === 'Escape' && openBackdrop) {
      openBackdrop.classList.remove('open');
      return;
    }

    if (isTyping || openBackdrop) return;

    // Phím N: mở nhanh hộp thêm lịch
    if (e.key === 'n' || e.key === 'N') {
      e.preventDefault();
      document.getElementById('btnOpenAdd')?.click();
      return;
    }

    // Mũi tên trái / phải: chuyển nhanh sang ngày trước / sau
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && typeof selectedDate === 'string' && typeof parseDateKey === 'function') {
      e.preventDefault();
      const d = parseDateKey(selectedDate);
      d.setDate(d.getDate() + (e.key === 'ArrowRight' ? 1 : -1));
      selectedDate = formatDateKey(d);
      viewYear = d.getFullYear();
      viewMonth = d.getMonth();
      if (typeof renderAll === 'function') renderAll();
    }
  });
})();
