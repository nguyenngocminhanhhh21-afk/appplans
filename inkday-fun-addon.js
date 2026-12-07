/* ==========================================================================
   InkDay Fun Add-on (v1.0)
   Gồm 3 tính năng độc lập:
   1. Hộp "Vứt tạm đây" (Backlog)
   2. Đồng hồ "Ngồi cày cùng Thỏ" (Focus Timer)
   3. Thoại Thỏ "biết đọc vị" theo ngữ cảnh & giờ thực tế
   ========================================================================== */

(() => {
  'use strict';

  // --- CÔNG TẮC BẬT / TẮT NHANH TỪNG TÍNH NĂNG ---
  const CONFIG = {
    enableBacklog: true,      // Bật Hộp Vứt tạm
    enableFocusTimer: true,   // Bật Đồng hồ Focus
    enableSmartSpeech: true,  // Bật Thoại Thỏ đọc vị
    // Nếu bạn có đổi câu chào mặc định, điền CSS selector của ô thoại vào đây (để rỗng sẽ tự tìm)
    customSpeechSelector: ''
  };

  const STORAGE_KEYS = {
    backlog: 'inkday_addon_backlog_v1',
    focus: 'inkday_addon_focus_v1'
  };

  // --- TIỆN ÍCH CHUNG ---
  const escapeHtml = (str = '') =>
    String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));

  const getTodayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const safeLoad = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const safeSave = (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  };

  const showToast = (msg) => {
    let toast = document.getElementById('ikf-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'ikf-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('ikf-show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('ikf-show'), 2800);
  };

  // Chuông tinh tinh nhẹ bằng Web Audio (không tốn dung lượng file âm thanh)
  const playSoftChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.46);
      });
    } catch {
      // Bỏ qua nếu trình duyệt chặn autoplay audio
    }
  };

  // --- BƠM CSS PHONG CÁCH VẼ TAY POP-ART ĐỒNG BỘ INKDAY ---
  const injectStyles = () => {
    if (document.getElementById('ikf-styles')) return;
    const style = document.createElement('style');
    style.id = 'ikf-styles';
    style.textContent = `
      :root {
        --ikf-ink: #2b2b2b;
        --ikf-paper: #fffdf7;
        --ikf-pink: #ffd6e7;
        --ikf-mint: #d8f3dc;
        --ikf-yellow: #fff3b0;
        --ikf-blue: #d8ebff;
      }

      /* Thanh nút nổi gọn gàng ở góc dưới phải */
      #ikf-dock {
        position: fixed;
        right: 16px;
        bottom: 18px;
        z-index: 9990;
        display: flex;
        flex-direction: column;
        gap: 10px;
        align-items: flex-end;
        font-family: inherit;
      }

      .ikf-fab {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 9px 14px;
        background: var(--ikf-paper);
        color: var(--ikf-ink);
        border: 2px solid var(--ikf-ink);
        border-radius: 999px;
        box-shadow: 3px 3px 0 var(--ikf-ink);
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.12s ease, box-shadow 0.12s ease;
        user-select: none;
      }
      .ikf-fab:hover {
        transform: translate(-1px, -1px);
        box-shadow: 4px 4px 0 var(--ikf-ink);
      }
      .ikf-fab:active {
        transform: translate(2px, 2px);
        box-shadow: 1px 1px 0 var(--ikf-ink);
      }
      .ikf-fab-pink { background: var(--ikf-pink); }
      .ikf-fab-mint { background: var(--ikf-mint); }
      .ikf-fab-running {
        background: var(--ikf-yellow);
        animation: ikf-pulse 1.8s infinite ease-in-out;
      }
      .ikf-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 19px;
        height: 19px;
        padding: 0 5px;
        border-radius: 999px;
        background: var(--ikf-ink);
        color: #fff;
        font-size: 11px;
      }

      /* Khung Modal / Drawer chung */
      .ikf-overlay {
        position: fixed;
        inset: 0;
        background: rgba(43, 43, 43, 0.35);
        backdrop-filter: blur(2px);
        z-index: 9995;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: inherit;
      }
      .ikf-overlay.ikf-open { display: flex; }

      .ikf-card {
        width: 100%;
        max-width: 420px;
        max-height: 85vh;
        overflow-y: auto;
        background: var(--ikf-paper);
        color: var(--ikf-ink);
        border: 2.5px solid var(--ikf-ink);
        border-radius: 20px;
        box-shadow: 6px 6px 0 var(--ikf-ink);
        padding: 18px;
      }
      .ikf-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 10px;
        margin-bottom: 12px;
        border-bottom: 2px dashed rgba(43, 43, 43, 0.2);
      }
      .ikf-title {
        margin: 0;
        font-size: 17px;
        font-weight: 800;
      }
      .ikf-close {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 2px solid var(--ikf-ink);
        background: #fff;
        cursor: pointer;
        font-weight: 800;
      }

      /* Form & Nút nhỏ bên trong */
      .ikf-row {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }
      .ikf-input {
        flex: 1;
        padding: 9px 12px;
        border: 2px solid var(--ikf-ink);
        border-radius: 12px;
        background: #fff;
        font-family: inherit;
        font-size: 14px;
        outline: none;
      }
      .ikf-btn {
        padding: 8px 13px;
        border: 2px solid var(--ikf-ink);
        border-radius: 12px;
        background: var(--ikf-pink);
        color: var(--ikf-ink);
        font-family: inherit;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 2px 2px 0 var(--ikf-ink);
      }
      .ikf-btn:active {
        transform: translate(1px, 1px);
        box-shadow: 1px 1px 0 var(--ikf-ink);
      }
      .ikf-btn-ghost { background: #fff; }
      .ikf-btn-mint { background: var(--ikf-mint); }
      .ikf-btn-yellow { background: var(--ikf-yellow); }

      /* Tag selector & Backlog list */
      .ikf-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 12px;
      }
      .ikf-tag-btn {
        padding: 4px 9px;
        border: 1.5px solid var(--ikf-ink);
        border-radius: 999px;
        background: #fff;
        font-size: 12px;
        cursor: pointer;
        font-family: inherit;
      }
      .ikf-tag-btn.ikf-active {
        background: var(--ikf-yellow);
        font-weight: 700;
      }

      .ikf-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 8px;
      }
      .ikf-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px;
        border: 2px solid var(--ikf-ink);
        border-radius: 14px;
        background: #fff;
      }
      .ikf-item.ikf-done {
        opacity: 0.6;
        text-decoration: line-through;
        background: #f5f5f0;
      }
      .ikf-item-main {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        flex: 1;
        min-width: 0;
      }
      .ikf-item-text {
        font-size: 14px;
        word-break: break-word;
      }
      .ikf-item-tag {
        display: inline-block;
        font-size: 11px;
        padding: 1px 7px;
        border-radius: 999px;
        background: var(--ikf-blue);
        border: 1px solid var(--ikf-ink);
        margin-top: 3px;
      }
      .ikf-item-actions {
        display: flex;
        gap: 5px;
        flex-shrink: 0;
      }
      .ikf-mini-btn {
        padding: 4px 7px;
        border: 1.5px solid var(--ikf-ink);
        border-radius: 8px;
        background: var(--ikf-mint);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
      }
      .ikf-mini-del { background: #ffe0e0; }
      .ikf-empty {
        text-align: center;
        padding: 18px 10px;
        font-size: 13px;
        opacity: 0.7;
        border: 2px dashed rgba(43, 43, 43, 0.25);
        border-radius: 14px;
      }

      /* Focus Timer UI */
      .ikf-bunny-box {
        text-align: center;
        padding: 14px;
        background: var(--ikf-mint);
        border: 2px solid var(--ikf-ink);
        border-radius: 16px;
        margin-bottom: 12px;
      }
      .ikf-bunny-face {
        font-size: 38px;
        line-height: 1.2;
      }
      .ikf-bunny-msg {
        font-size: 13px;
        font-weight: 700;
        margin-top: 4px;
      }
      .ikf-clock {
        text-align: center;
        font-size: 46px;
        font-weight: 900;
        letter-spacing: 2px;
        margin: 8px 0;
      }
      .ikf-progress-wrap {
        width: 100%;
        height: 10px;
        border: 2px solid var(--ikf-ink);
        border-radius: 999px;
        background: #fff;
        overflow: hidden;
        margin-bottom: 12px;
      }
      .ikf-progress-bar {
        height: 100%;
        width: 0%;
        background: var(--ikf-pink);
        transition: width 0.3s linear;
      }
      .ikf-presets {
        display: flex;
        justify-content: center;
        gap: 8px;
        margin-bottom: 12px;
      }
      .ikf-timer-controls {
        display: flex;
        justify-content: center;
        gap: 8px;
        margin-bottom: 10px;
      }
      .ikf-stats {
        text-align: center;
        font-size: 12px;
        opacity: 0.85;
        padding-top: 8px;
        border-top: 1.5px dashed rgba(43, 43, 43, 0.25);
      }

      /* Hiệu ứng cho câu thoại Thỏ có thể bấm chọc */
      .ikf-speech-clickable {
        cursor: pointer;
        transition: transform 0.12s ease;
      }
      .ikf-speech-clickable:hover {
        transform: scale(1.01);
      }

      /* Toast thông báo */
      #ikf-toast {
        position: fixed;
        left: 50%;
        bottom: 24px;
        transform: translate(-50%, 16px);
        background: var(--ikf-ink);
        color: #fff;
        padding: 10px 16px;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 600;
        opacity: 0;
        pointer-events: none;
        transition: all 0.22s ease;
        z-index: 9999;
        max-width: 88vw;
        text-align: center;
      }
      #ikf-toast.ikf-show {
        opacity: 1;
        transform: translate(-50%, 0);
      }

      @keyframes ikf-pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.04); }
      }

      @media (max-width: 600px) {
        #ikf-dock { right: 12px; bottom: 14px; }
        .ikf-fab { padding: 8px 12px; font-size: 12px; }
      }
    `;
    document.head.appendChild(style);
  };

  // Tạo thanh dock nổi chứa các nút add-on
  const getDock = () => {
    let dock = document.getElementById('ikf-dock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'ikf-dock';
      document.body.appendChild(dock);
    }
    return dock;
  };

  /* ========================================================================
     TÍNH NĂNG 1: HỘP "VỨT TẠM ĐÂY" (BACKLOG CHƯA CHỐT NGÀY)
     ======================================================================== */
  const initBacklog = () => {
    const TAGS = ['📚 Học / Làm', '🍵 Cá nhân', '🎉 Đi chơi', '🔥 Gấp lắm'];
    let selectedTag = TAGS[0];
    let items = safeLoad(STORAGE_KEYS.backlog, []);

    const dock = getDock();
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'ikf-fab ikf-fab-pink';
    fab.innerHTML = `📦 Vứt tạm <span class="ikf-badge" id="ikf-backlog-count">0</span>`;
    dock.appendChild(fab);

    const overlay = document.createElement('div');
    overlay.className = 'ikf-overlay';
    overlay.innerHTML = `
      <div class="ikf-card" role="dialog" aria-label="Hộp việc chưa chốt ngày">
        <div class="ikf-head">
          <h3 class="ikf-title">📦 Hộp "Vứt tạm đây"</h3>
          <button type="button" class="ikf-close" id="ikf-bl-close">✕</button>
        </div>
        <div class="ikf-row">
          <input type="text" id="ikf-bl-input" class="ikf-input" placeholder="Nghĩ ra việc gì ném vô đây trước..." />
          <button type="button" id="ikf-bl-add" class="ikf-btn">+ Lưu</button>
        </div>
        <div class="ikf-tags" id="ikf-bl-tags"></div>
        <div class="ikf-list" id="ikf-bl-list"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    const countEl = fab.querySelector('#ikf-backlog-count');
    const inputEl = overlay.querySelector('#ikf-bl-input');
    const addBtn = overlay.querySelector('#ikf-bl-add');
    const tagsWrap = overlay.querySelector('#ikf-bl-tags');
    const listEl = overlay.querySelector('#ikf-bl-list');

    const updateBadge = () => {
      const pending = items.filter((i) => !i.done).length;
      countEl.textContent = String(pending);
    };

    const renderTags = () => {
      tagsWrap.innerHTML = TAGS.map(
        (t) =>
          `<button type="button" class="ikf-tag-btn ${t === selectedTag ? 'ikf-active' : ''}" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`
      ).join('');
    };

    // Tự tìm nút "+ THÊM LỊCH" của app chính để đẩy việc qua
    const pushToMainCalendar = (item) => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const addPlanBtn = buttons.find((b) => /THÊM\s*LỊCH/i.test(b.textContent || ''));

      if (addPlanBtn) {
        overlay.classList.remove('ikf-open');
        addPlanBtn.click();

        setTimeout(() => {
          // Tìm ô nhập tên việc đầu tiên đang hiển thị trong modal của app chính
          const inputs = Array.from(document.querySelectorAll('input[type="text"], input:not([type])'))
            .filter((el) => !el.closest('.ikf-overlay') && el.offsetParent !== null);
          const targetInput = inputs[0];
          if (targetInput) {
            targetInput.value = item.text;
            targetInput.dispatchEvent(new Event('input', { bubbles: true }));
            targetInput.focus();
            // Xóa khỏi hộp tạm vì đã đẩy thành công
            items = items.filter((i) => i.id !== item.id);
            safeSave(STORAGE_KEYS.backlog, items);
            renderList();
            showToast('📅 Đã đẩy sang lịch chính — chọn ngày rồi lưu nha!');
            return;
          }
          fallbackCopy(item.text);
        }, 140);
      } else {
        fallbackCopy(item.text);
      }
    };

    const fallbackCopy = (text) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      showToast('📋 Đã copy tên việc — bạn bấm + THÊM LỊCH rồi dán vào nha!');
    };

    const renderList = () => {
      updateBadge();
      if (!items.length) {
        listEl.innerHTML = `<div class="ikf-empty">Hộp đang trống tinh. Có kèo nào chưa chốt ngày thì ném vào đây để khỏi quên! 🐰</div>`;
        return;
      }

      listEl.innerHTML = items
        .map(
          (item) => `
          <div class="ikf-item ${item.done ? 'ikf-done' : ''}" data-id="${item.id}">
            <div class="ikf-item-main">
              <input type="checkbox" class="ikf-bl-check" ${item.done ? 'checked' : ''} />
              <div>
                <div class="ikf-item-text">${escapeHtml(item.text)}</div>
                <span class="ikf-item-tag">${escapeHtml(item.tag)}</span>
              </div>
            </div>
            <div class="ikf-item-actions">
              ${!item.done ? `<button type="button" class="ikf-mini-btn ikf-bl-push" title="Đẩy sang lịch chính">📅 Lịch</button>` : ''}
              <button type="button" class="ikf-mini-btn ikf-mini-del ikf-bl-del" title="Xóa">✕</button>
            </div>
          </div>
        `
        )
        .join('');
    };

    const addItem = () => {
      const text = inputEl.value.trim();
      if (!text) return;
      items.unshift({ id: Date.now().toString(36), text, tag: selectedTag, done: false });
      safeSave(STORAGE_KEYS.backlog, items);
      inputEl.value = '';
      renderList();
    };

    fab.addEventListener('click', () => {
      overlay.classList.add('ikf-open');
      setTimeout(() => inputEl.focus(), 60);
    });
    overlay.querySelector('#ikf-bl-close').addEventListener('click', () => overlay.classList.remove('ikf-open'));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('ikf-open');
    });

    addBtn.addEventListener('click', addItem);
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addItem();
    });

    tagsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.ikf-tag-btn');
      if (!btn) return;
      selectedTag = btn.dataset.tag;
      renderTags();
    });

    listEl.addEventListener('click', (e) => {
      const row = e.target.closest('.ikf-item');
      if (!row) return;
      const id = row.dataset.id;
      const target = items.find((i) => i.id === id);
      if (!target) return;

      if (e.target.classList.contains('ikf-bl-del')) {
        items = items.filter((i) => i.id !== id);
        safeSave(STORAGE_KEYS.backlog, items);
        renderList();
      } else if (e.target.classList.contains('ikf-bl-push')) {
        pushToMainCalendar(target);
      } else if (e.target.classList.contains('ikf-bl-check')) {
        target.done = e.target.checked;
        safeSave(STORAGE_KEYS.backlog, items);
        renderList();
      }
    });

    renderTags();
    renderList();
  };

  /* ========================================================================
     TÍNH NĂNG 2: ĐỒNG HỒ "NGỒI CÀY CÙNG THỎ" (FOCUS TIMER)
     ======================================================================== */
  const initFocusTimer = () => {
    let totalSeconds = 25 * 60;
    let remaining = totalSeconds;
    let timerId = null;
    let isRunning = false;

    const loadTodayStats = () => {
      const data = safeLoad(STORAGE_KEYS.focus, {});
      const today = getTodayKey();
      return data[today] || { sessions: 0, minutes: 0 };
    };

    const addTodayStats = (mins) => {
      const data = safeLoad(STORAGE_KEYS.focus, {});
      const today = getTodayKey();
      const cur = data[today] || { sessions: 0, minutes: 0 };
      data[today] = { sessions: cur.sessions + 1, minutes: cur.minutes + mins };
      safeSave(STORAGE_KEYS.focus, data);
      return data[today];
    };

    const formatClock = (sec) => {
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      return `${m}:${s}`;
    };

    const dock = getDock();
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'ikf-fab ikf-fab-mint';
    fab.textContent = '⏱️ Cày cùng Thỏ';
    dock.appendChild(fab);

    const overlay = document.createElement('div');
    overlay.className = 'ikf-overlay';
    overlay.innerHTML = `
      <div class="ikf-card" role="dialog" aria-label="Đồng hồ ngồi cày cùng Thỏ">
        <div class="ikf-head">
          <h3 class="ikf-title">⏱️ Ngồi cày cùng Bé Thỏ</h3>
          <button type="button" class="ikf-close" id="ikf-ft-close">✕</button>
        </div>

        <div class="ikf-bunny-box">
          <div class="ikf-bunny-face" id="ikf-ft-face">🐰✨</div>
          <div class="ikf-bunny-msg" id="ikf-ft-msg">Chọn thời gian rồi mình vô việc nhẹ nhàng nha!</div>
        </div>

        <div class="ikf-row">
          <input type="text" id="ikf-ft-task" class="ikf-input" placeholder="Hiệp này đang làm gì nè? (tuỳ chọn)" />
        </div>

        <div class="ikf-presets" id="ikf-ft-presets">
          <button type="button" class="ikf-tag-btn" data-min="15">🌱 15 phút</button>
          <button type="button" class="ikf-tag-btn ikf-active" data-min="25">⚡ 25 phút</button>
          <button type="button" class="ikf-tag-btn" data-min="45">👾 45 phút</button>
        </div>

        <div class="ikf-clock" id="ikf-ft-clock">25:00</div>
        <div class="ikf-progress-wrap">
          <div class="ikf-progress-bar" id="ikf-ft-bar"></div>
        </div>

        <div class="ikf-timer-controls">
          <button type="button" id="ikf-ft-toggle" class="ikf-btn ikf-btn-yellow">▶ Bắt đầu cày</button>
          <button type="button" id="ikf-ft-reset" class="ikf-btn ikf-btn-ghost">↺ Đặt lại</button>
        </div>

        <div class="ikf-stats" id="ikf-ft-stats"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    const faceEl = overlay.querySelector('#ikf-ft-face');
    const msgEl = overlay.querySelector('#ikf-ft-msg');
    const clockEl = overlay.querySelector('#ikf-ft-clock');
    const barEl = overlay.querySelector('#ikf-ft-bar');
    const toggleBtn = overlay.querySelector('#ikf-ft-toggle');
    const resetBtn = overlay.querySelector('#ikf-ft-reset');
    const presetsEl = overlay.querySelector('#ikf-ft-presets');
    const statsEl = overlay.querySelector('#ikf-ft-stats');
    const taskInput = overlay.querySelector('#ikf-ft-task');

    const renderStats = () => {
      const s = loadTodayStats();
      statsEl.textContent = `Hôm nay đã cày cùng Thỏ: ${s.sessions} hiệp (${s.minutes} phút) 🥕`;
    };

    const syncUI = () => {
      const text = formatClock(remaining);
      clockEl.textContent = text;
      const pct = totalSeconds > 0 ? ((totalSeconds - remaining) / totalSeconds) * 100 : 0;
      barEl.style.width = `${pct}%`;

      if (isRunning) {
        fab.textContent = `⏱️ ${text}`;
        fab.classList.add('ikf-fab-running');
        toggleBtn.textContent = '⏸ Tạm nghỉ';
      } else {
        fab.textContent = remaining < totalSeconds && remaining > 0 ? `⏸ ${text}` : '⏱️ Cày cùng Thỏ';
        fab.classList.remove('ikf-fab-running');
        toggleBtn.textContent = remaining < totalSeconds && remaining > 0 ? '▶ Cày tiếp' : '▶ Bắt đầu cày';
      }
    };

    const stopInterval = () => {
      clearInterval(timerId);
      timerId = null;
      isRunning = false;
    };

    const finishSession = () => {
      stopInterval();
      const mins = Math.round(totalSeconds / 60);
      addTodayStats(mins);
      renderStats();
      playSoftChime();
      faceEl.textContent = '🐰🎉';
      msgEl.textContent = `Xong ${mins} phút rồi! Đỉnh nóc, đứng dậy vươn vai uống nước đi bạn!`;
      showToast(`🎉 Hoàn thành ${mins} phút tập trung cùng Bé Thỏ!`);

      // Phát sự kiện để nếu sau này bạn muốn móc vào hàm cộng xu của app chính
      window.dispatchEvent(new CustomEvent('inkday:focus-complete', {
        detail: { minutes: mins, task: taskInput.value.trim() }
      }));

      remaining = totalSeconds;
      syncUI();
    };

    toggleBtn.addEventListener('click', () => {
      if (isRunning) {
        stopInterval();
        faceEl.textContent = '🐰🍵';
        msgEl.textContent = 'Nghỉ xíu cho đỡ căng mắt, khi nào sẵn sàng bấm chạy tiếp nha.';
        syncUI();
        return;
      }
      isRunning = true;
      faceEl.textContent = '🐰✍️';
      msgEl.textContent = 'Suỵt... Đừng lướt điện thoại nha, Thỏ đang ngồi làm chung nè!';
      syncUI();

      timerId = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          remaining = 0;
          syncUI();
          finishSession();
        } else {
          syncUI();
        }
      }, 1000);
    });

    resetBtn.addEventListener('click', () => {
      stopInterval();
      remaining = totalSeconds;
      faceEl.textContent = '🐰✨';
      msgEl.textContent = 'Đã chỉnh lại đồng hồ. Lên dây cót làm lại từ đầu nào!';
      syncUI();
    });

    presetsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.ikf-tag-btn');
      if (!btn) return;
      stopInterval();
      presetsEl.querySelectorAll('.ikf-tag-btn').forEach((b) => b.classList.remove('ikf-active'));
      btn.classList.add('ikf-active');
      totalSeconds = Number(btn.dataset.min) * 60;
      remaining = totalSeconds;
      faceEl.textContent = '🐰✨';
      msgEl.textContent = `Chốt kèo ${btn.dataset.min} phút nha!`;
      syncUI();
    });

    fab.addEventListener('click', () => overlay.classList.add('ikf-open'));
    overlay.querySelector('#ikf-ft-close').addEventListener('click', () => overlay.classList.remove('ikf-open'));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('ikf-open');
    });

    renderStats();
    syncUI();
  };

  /* ========================================================================
     TÍNH NĂNG 3: THOẠI THỎ "BIẾT ĐỌC VỊ" THEO GIỜ & TRẠNG THÁI
     ======================================================================== */
  const initSmartSpeech = () => {
    let speechEl = null;
    let manualPokeIndex = 0;

    const POKE_LINES = [
      'Chọc Thỏ hoài, làm xong 1 việc đi rồi Thỏ khen nè! 🐰',
      'Việc nào làm dưới 2 phút thì xử luôn ngay bây giờ cho gọn đầu!',
      'Đừng cố làm hoàn hảo, làm xong trước đã là thắng 80% rồi đó ✨',
      'Uống một ngụm nước, thả lỏng vai ra nào bạn ơi 🍵',
      'Hôm nay không cần làm siêu nhân, chỉ cần nhích lên 1 chút so với hôm qua thôi 🌸'
    ];

    const findSpeechElement = () => {
      if (CONFIG.customSpeechSelector) {
        return document.querySelector(CONFIG.customSpeechSelector);
      }
      // Tự tìm phần tử chứa câu thoại mặc định của InkDay
      const candidates = Array.from(document.querySelectorAll('p, div, span'));
      return candidates.find(
        (el) =>
          el.children.length === 0 &&
          /Hôm nay lên nhẹ vài đầu việc|đi chơi nha/i.test(el.textContent || '')
      );
    };

    const getContextualLine = () => {
      const hour = new Date().getHours();

      // Đếm số việc gắn nhãn "Gấp lắm" đang hiện trên màn hình (trừ phần modal/addon)
      const bodyText = document.body.innerText || '';
      const urgentMatches = bodyText.match(/🔥\s*Gấp lắm/g) || [];
      // Trừ đi 1 cái nằm sẵn trong form modal ẩn/hiện
      const realUrgentCount = Math.max(0, urgentMatches.length - 1);

      if (hour >= 0 && hour < 5) {
        return 'Ê khoan, quá nửa đêm rồi đó! Đóng lịch đi ngủ thôi kẻo mai hết pin nha 🌙💤';
      }
      if (hour >= 23) {
        return 'Sắp qua ngày mới rồi, chốt sổ nhẹ nhàng rồi đắp chăn nghỉ ngơi nha 🛏️';
      }
      if (realUrgentCount >= 2) {
        return `Hôm nay có tới ${realUrgentCount} kèo 🔥 Gấp lắm lận — bình tĩnh xử từng cái một thôi, Thỏ ngồi canh phụ!`;
      }
      if (hour >= 5 && hour < 9) {
        return 'Chào buổi sáng! Làm 1 việc 🌱 Dễ trước để lấy đà cho cả ngày mượt mà nha ☀️';
      }
      if (hour >= 11 && hour < 14) {
        return 'Giờ trưa nạp năng lượng rồi, ăn uống nghỉ ngơi chút chiều mới có sức chạy tiếp 🍱';
      }
      if (hour >= 14 && hour < 18) {
        return 'Khung giờ vàng giải quyết việc khó — bật ⏱️ Cày cùng Thỏ làm 1 hiệp 25 phút không? ✍️';
      }
      if (hour >= 18 && hour < 23) {
        return 'Buổi tối chill nhẹ thôi, tick nốt mấy việc lặt vặt rồi xả hơi tự thưởng nha 🌸';
      }
      return 'Đầu óc buổi sáng đang sáng nhất nè, dọn gọn kèo quan trọng trước rồi chiều tha hồ chơi ⚡';
    };

    const bindSpeech = () => {
      speechEl = findSpeechElement();
      if (!speechEl) return;

      speechEl.textContent = getContextualLine();
      speechEl.classList.add('ikf-speech-clickable');
      speechEl.title = 'Bấm vào để nghe Bé Thỏ nói câu khác';

      speechEl.addEventListener('click', () => {
        speechEl.textContent = POKE_LINES[manualPokeIndex % POKE_LINES.length];
        manualPokeIndex += 1;
      });
    };

    // Bắt sự kiện khi người dùng bấm nút "Cạn pin — Dời mai"
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (/Cạn pin/i.test(btn.textContent || '') && speechEl) {
        speechEl.textContent =
          'Hôm nay cạn pin thì cứ nghỉ ngang nha, mai nạp đầy rồi gỡ lại. Thỏ trùm chăn ngủ cùng bạn! 🔋💤';
      }
    });

    // Đợi nhẹ để UI chính render xong rồi mới gắn thoại
    setTimeout(bindSpeech, 350);
  };

  /* ========================================================================
     KHỞI CHẠY ADD-ON
     ======================================================================== */
  const boot = () => {
    injectStyles();
    if (CONFIG.enableBacklog) initBacklog();
    if (CONFIG.enableFocusTimer) initFocusTimer();
    if (CONFIG.enableSmartSpeech) initSmartSpeech();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
