/* ==========================================================================
   InkDay Fun Add-on (v2.0)
   Gồm 3 tính năng độc lập:
   1. Hộp "Vứt tạm đây" (Backlog)
   2. Đồng hồ "Ngồi cày cùng Thỏ" (Focus Timer - bản Vườn cà rốt)
   3. Thoại Thỏ "biết đọc vị" theo ngữ cảnh & giờ thực tế
   ========================================================================== */

(() => {
  'use strict';

  // Chống nạp add-on 2 lần (tránh trùng nút / trùng sự kiện)
  if (window.__inkdayAddonLoaded) return;
  window.__inkdayAddonLoaded = true;

  // --- CÔNG TẮC BẬT / TẮT NHANH TỪNG TÍNH NĂNG ---
  const CONFIG = {
    enableBacklog: true,      // Bật Hộp Vứt tạm
    enableFocusTimer: true,   // Bật Đồng hồ Focus
    enableSmartSpeech: true,  // Bật Thoại Thỏ đọc vị
    // Nếu bạn có đổi câu chào mặc định, điền CSS selector của ô thoại vào đây (để rỗng sẽ tự tìm)
    customSpeechSelector: '',
    // Thời gian nghỉ (phút): nghỉ ngắn sau mỗi hiệp, nghỉ dài sau mỗi 4 hiệp
    shortBreakMin: 5,
    longBreakMin: 15
  };

  const STORAGE_KEYS = {
    backlog: 'inkday_addon_backlog_v1',
    focus: 'inkday_addon_focus_v1',
    focusState: 'inkday_addon_focus_state_v2'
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

  const dayKey = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  const getTodayKey = () => dayKey(new Date());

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

  const prefersReducedMotion = () =>
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const showToast = (msg) => {
    let toast = document.getElementById('ikf-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'ikf-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('ikf-show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('ikf-show'), 2800);
  };

  // Chờ tới khi điều kiện đúng (dùng khi đợi UI của app chính render xong)
  const waitFor = (check, timeout = 1600, step = 60) =>
    new Promise((resolve) => {
      const started = Date.now();
      const loop = () => {
        let result = null;
        try { result = check(); } catch { result = null; }
        if (result) return resolve(result);
        if (Date.now() - started >= timeout) return resolve(null);
        setTimeout(loop, step);
      };
      loop();
    });

  // Gán value cho input kiểu React/Vue (controlled input) mà vẫn kích hoạt state của app chính
  const setNativeValue = (el, value) => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
    if (descriptor && descriptor.set) {
      descriptor.set.call(el, value);
    } else {
      el.value = value;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  // --- ÂM THANH: dùng 1 AudioContext duy nhất, tạo lười (lazy) ---
  let audioCtx = null;
  const getAudioCtx = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  };

  const playSoftChime = (kind = 'up') => {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      // up: C5-E5-G5-C6 (xong hiệp) | down: G5-E5-C5 (hết giờ nghỉ)
      const notes = kind === 'down'
        ? [783.99, 659.25, 523.25]
        : [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.15;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.52);
      });
    } catch {
      // Bỏ qua nếu trình duyệt chặn autoplay audio
    }
  };

  // --- QUẢN LÝ MỞ / ĐÓNG MODAL (khóa cuộn nền, đóng bằng phím Esc) ---
  const openOverlay = (overlay) => {
    overlay.classList.add('ikf-open');
    document.body.classList.add('ikf-lock');
  };
  const closeOverlay = (overlay) => {
    overlay.classList.remove('ikf-open');
    if (!document.querySelector('.ikf-overlay.ikf-open')) {
      document.body.classList.remove('ikf-lock');
    }
  };
  const bindOverlayDismiss = (overlay, closeBtn) => {
    closeBtn.addEventListener('click', () => closeOverlay(overlay));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeOverlay(overlay);
    });
  };
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.ikf-overlay.ikf-open').forEach(closeOverlay);
  });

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
        --ikf-orange: #ffb877;
      }

      body.ikf-lock { overflow: hidden; }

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
        font-family: inherit;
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
      .ikf-fab:focus-visible,
      .ikf-btn:focus-visible,
      .ikf-tag-btn:focus-visible,
      .ikf-mini-btn:focus-visible,
      .ikf-close:focus-visible {
        outline: 3px solid #6aa9ff;
        outline-offset: 2px;
      }
      .ikf-fab-pink { background: var(--ikf-pink); }
      .ikf-fab-mint { background: var(--ikf-mint); }
      .ikf-fab-running {
        background: var(--ikf-yellow);
        animation: ikf-pulse 1.8s infinite ease-in-out;
      }
      .ikf-fab-break {
        background: var(--ikf-blue);
        animation: ikf-pulse 2.8s infinite ease-in-out;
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
        max-height: 88vh;
        overflow-y: auto;
        background: var(--ikf-paper);
        color: var(--ikf-ink);
        border: 2.5px solid var(--ikf-ink);
        border-radius: 20px;
        box-shadow: 6px 6px 0 var(--ikf-ink);
        padding: 18px;
        animation: ikf-card-in 0.18s ease-out;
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
        color: var(--ikf-ink);
      }

      /* Form & Nút nhỏ bên trong */
      .ikf-row {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }
      .ikf-input {
        flex: 1;
        min-width: 0;
        padding: 9px 12px;
        border: 2px solid var(--ikf-ink);
        border-radius: 12px;
        background: #fff;
        color: var(--ikf-ink);
        font-family: inherit;
        font-size: 14px;
        outline: none;
      }
      .ikf-input:focus { box-shadow: 2px 2px 0 var(--ikf-ink); }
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
      .ikf-btn[hidden] { display: none; }
      .ikf-btn-ghost { background: #fff; }
      .ikf-btn-mint { background: var(--ikf-mint); }
      .ikf-btn-yellow { background: var(--ikf-yellow); }
      .ikf-btn-blue { background: var(--ikf-blue); }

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
        color: var(--ikf-ink);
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
        background: #f5f5f0;
      }
      .ikf-item.ikf-done .ikf-item-text { text-decoration: line-through; }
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
        color: var(--ikf-ink);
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
      .ikf-foot-row {
        display: flex;
        justify-content: flex-end;
        margin-top: 10px;
      }

      /* ===== Focus Timer: Vườn cà rốt ===== */
      .ikf-card-focus { max-width: 440px; }

      .ikf-stage {
        position: relative;
        overflow: hidden;
        text-align: center;
        padding: 14px 12px 12px;
        border: 2px solid var(--ikf-ink);
        border-radius: 18px;
        background: linear-gradient(180deg, #e6f4ff 0%, var(--ikf-mint) 100%);
        margin-bottom: 12px;
        transition: background 0.6s ease;
      }
      .ikf-stage[data-mode="break"] {
        background: linear-gradient(180deg, #fff0d9 0%, var(--ikf-pink) 100%);
      }
      .ikf-cloud {
        position: absolute;
        font-size: 22px;
        opacity: 0.8;
        pointer-events: none;
        animation: ikf-drift 16s linear infinite;
      }
      .ikf-cloud-a { top: 8px; left: -10%; }
      .ikf-cloud-b { top: 34px; left: -30%; font-size: 16px; animation-duration: 24s; animation-delay: -9s; }

      .ikf-ring-wrap {
        position: relative;
        width: 168px;
        height: 168px;
        margin: 6px auto 4px;
      }
      .ikf-ring {
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
      }
      .ikf-ring-bg {
        fill: rgba(255, 255, 255, 0.75);
        stroke: rgba(43, 43, 43, 0.18);
        stroke-width: 9;
      }
      .ikf-ring-fg {
        fill: none;
        stroke: var(--ikf-ink);
        stroke-width: 9;
        stroke-linecap: round;
        stroke-dasharray: 326.73;
        stroke-dashoffset: 326.73;
        transition: stroke-dashoffset 0.5s linear, stroke 0.4s ease;
      }
      .ikf-stage[data-mode="focus"] .ikf-ring-fg { stroke: #ff7eb3; }
      .ikf-stage[data-mode="break"] .ikf-ring-fg { stroke: #4fb286; }

      .ikf-ring-center {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
      }
      .ikf-clock {
        font-size: 36px;
        font-weight: 900;
        letter-spacing: 1px;
        font-variant-numeric: tabular-nums;
        line-height: 1;
      }
      .ikf-phase {
        font-size: 11px;
        font-weight: 800;
        padding: 2px 9px;
        border: 1.5px solid var(--ikf-ink);
        border-radius: 999px;
        background: var(--ikf-yellow);
      }
      .ikf-plant {
        font-size: 22px;
        line-height: 1;
        margin-top: 2px;
        transform-origin: bottom center;
      }
      .ikf-plant.ikf-grow { animation: ikf-grow 0.5s ease-out; }

      .ikf-bunny-row {
        position: relative;
        display: inline-block;
        margin-top: 2px;
      }
      .ikf-bunny {
        font-size: 46px;
        line-height: 1.1;
        display: inline-block;
        transform-origin: bottom center;
        animation: ikf-float 3s ease-in-out infinite;
      }
      .ikf-prop {
        position: absolute;
        right: -26px;
        top: 4px;
        font-size: 22px;
      }
      .ikf-stage[data-state="work"] .ikf-bunny { animation: ikf-work 0.8s ease-in-out infinite; }
      .ikf-stage[data-state="work"] .ikf-prop { animation: ikf-scribble 0.5s ease-in-out infinite; }
      .ikf-stage[data-state="pause"] .ikf-bunny { animation: ikf-float 4s ease-in-out infinite; filter: grayscale(0.3); }
      .ikf-stage[data-state="break"] .ikf-bunny { animation: ikf-sway 3.2s ease-in-out infinite; }
      .ikf-stage[data-state="break"] .ikf-prop { animation: ikf-zzz 2.4s ease-in-out infinite; }
      .ikf-stage[data-state="done"] .ikf-bunny { animation: ikf-jump 0.7s ease-in-out infinite; }
      .ikf-stage[data-state="done"] .ikf-prop { animation: ikf-pulse 0.7s ease-in-out infinite; }

      .ikf-bubble {
        position: relative;
        margin: 10px auto 0;
        max-width: 92%;
        padding: 8px 12px;
        background: #fff;
        border: 2px solid var(--ikf-ink);
        border-radius: 14px;
        font-size: 13px;
        font-weight: 700;
        line-height: 1.4;
      }
      .ikf-bubble::before {
        content: '';
        position: absolute;
        top: -8px;
        left: 50%;
        width: 12px;
        height: 12px;
        background: #fff;
        border-left: 2px solid var(--ikf-ink);
        border-top: 2px solid var(--ikf-ink);
        transform: translateX(-50%) rotate(45deg);
      }
      .ikf-bubble.ikf-pop { animation: ikf-pop 0.35s ease-out; }

      .ikf-presets {
        display: flex;
        justify-content: center;
        gap: 8px;
        margin-bottom: 12px;
        flex-wrap: wrap;
      }
      .ikf-timer-controls {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 12px;
      }

      .ikf-garden {
        padding: 10px;
        border: 2px dashed rgba(43, 43, 43, 0.35);
        border-radius: 14px;
        background: #f3fbef;
        margin-bottom: 10px;
      }
      .ikf-garden-title {
        font-size: 12px;
        font-weight: 800;
        margin-bottom: 6px;
      }
      .ikf-garden-row {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        font-size: 22px;
        min-height: 28px;
        align-items: flex-end;
      }
      .ikf-garden-row span { display: inline-block; animation: ikf-grow 0.4s ease-out; }
      .ikf-garden-more { font-size: 12px; font-weight: 800; align-self: center; }
      .ikf-garden-empty { font-size: 12px; opacity: 0.65; align-self: center; }

      .ikf-stats {
        text-align: center;
        font-size: 12px;
        opacity: 0.9;
        padding-top: 8px;
        border-top: 1.5px dashed rgba(43, 43, 43, 0.25);
        line-height: 1.6;
      }

      /* Confetti (cà rốt rơi) */
      #ikf-confetti {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9998;
        overflow: hidden;
      }
      .ikf-confetti-piece {
        position: absolute;
        top: -30px;
        font-size: 22px;
        animation: ikf-fall var(--dur, 2.2s) ease-in forwards;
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

      @keyframes ikf-card-in {
        from { opacity: 0; transform: translateY(10px) scale(0.98); }
        to { opacity: 1; transform: none; }
      }
      @keyframes ikf-pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.04); }
      }
      @keyframes ikf-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      @keyframes ikf-work {
        0%, 100% { transform: translateY(0) rotate(-2deg); }
        50% { transform: translateY(-3px) rotate(2deg); }
      }
      @keyframes ikf-scribble {
        0%, 100% { transform: translate(0, 0) rotate(0); }
        50% { transform: translate(-5px, 3px) rotate(-14deg); }
      }
      @keyframes ikf-sway {
        0%, 100% { transform: rotate(-5deg); }
        50% { transform: rotate(5deg); }
      }
      @keyframes ikf-zzz {
        0% { transform: translate(0, 6px) scale(0.8); opacity: 0; }
        40% { opacity: 1; }
        100% { transform: translate(8px, -16px) scale(1.15); opacity: 0; }
      }
      @keyframes ikf-jump {
        0%, 100% { transform: translateY(0) scale(1, 1); }
        40% { transform: translateY(-16px) scale(0.95, 1.06); }
        60% { transform: translateY(-16px) scale(0.95, 1.06); }
        90% { transform: translateY(0) scale(1.06, 0.94); }
      }
      @keyframes ikf-grow {
        0% { transform: scale(0.2); opacity: 0; }
        70% { transform: scale(1.2); opacity: 1; }
        100% { transform: scale(1); }
      }
      @keyframes ikf-pop {
        0% { transform: scale(0.94); }
        60% { transform: scale(1.04); }
        100% { transform: scale(1); }
      }
      @keyframes ikf-drift {
        from { transform: translateX(0); }
        to { transform: translateX(560px); }
      }
      @keyframes ikf-fall {
        to { transform: translate(var(--x, 0), 110vh) rotate(var(--r, 360deg)); opacity: 0.9; }
      }

      @media (max-width: 600px) {
        #ikf-dock { right: 12px; bottom: 14px; }
        .ikf-fab { padding: 8px 12px; font-size: 12px; }
        .ikf-ring-wrap { width: 148px; height: 148px; }
        .ikf-clock { font-size: 31px; }
      }

      @media (prefers-reduced-motion: reduce) {
        .ikf-card, .ikf-cloud, .ikf-bunny, .ikf-prop, .ikf-fab-running, .ikf-fab-break,
        .ikf-bubble.ikf-pop, .ikf-garden-row span, .ikf-plant.ikf-grow {
          animation: none !important;
        }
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

  // Mưa cà rốt khi hoàn thành 1 hiệp
  const burstConfetti = () => {
    if (prefersReducedMotion()) return;
    let layer = document.getElementById('ikf-confetti');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'ikf-confetti';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    const emojis = ['🥕', '✨', '🌸', '🎉', '⭐', '🥕'];
    for (let i = 0; i < 28; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'ikf-confetti-piece';
      piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.setProperty('--x', `${(Math.random() - 0.5) * 160}px`);
      piece.style.setProperty('--r', `${(Math.random() - 0.5) * 720}deg`);
      piece.style.setProperty('--dur', `${1.8 + Math.random() * 1.4}s`);
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 3600);
    }
  };

  /* ========================================================================
     TÍNH NĂNG 1: HỘP "VỨT TẠM ĐÂY" (BACKLOG CHƯA CHỐT NGÀY)
     ======================================================================== */
  const initBacklog = () => {
    const TAGS = ['📚 Học / Làm', '🍵 Cá nhân', '🎉 Đi chơi', '🔥 Gấp lắm'];
    let selectedTag = TAGS[0];
    let items = safeLoad(STORAGE_KEYS.backlog, []);
    if (!Array.isArray(items)) items = [];

    const dock = getDock();
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'ikf-fab ikf-fab-pink';
    fab.innerHTML = `📦 Vứt tạm <span class="ikf-badge" id="ikf-backlog-count">0</span>`;
    dock.appendChild(fab);

    const overlay = document.createElement('div');
    overlay.className = 'ikf-overlay';
    overlay.innerHTML = `
      <div class="ikf-card" role="dialog" aria-modal="true" aria-label="Hộp việc chưa chốt ngày">
        <div class="ikf-head">
          <h3 class="ikf-title">📦 Hộp "Vứt tạm đây"</h3>
          <button type="button" class="ikf-close" id="ikf-bl-close" aria-label="Đóng">✕</button>
        </div>
        <div class="ikf-row">
          <input type="text" id="ikf-bl-input" class="ikf-input" maxlength="200" placeholder="Nghĩ ra việc gì ném vô đây trước..." />
          <button type="button" id="ikf-bl-add" class="ikf-btn">+ Lưu</button>
        </div>
        <div class="ikf-tags" id="ikf-bl-tags"></div>
        <div class="ikf-list" id="ikf-bl-list"></div>
        <div class="ikf-foot-row">
          <button type="button" id="ikf-bl-clear" class="ikf-btn ikf-btn-ghost" hidden>🧹 Dọn việc đã xong</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const countEl = fab.querySelector('#ikf-backlog-count');
    const inputEl = overlay.querySelector('#ikf-bl-input');
    const addBtn = overlay.querySelector('#ikf-bl-add');
    const tagsWrap = overlay.querySelector('#ikf-bl-tags');
    const listEl = overlay.querySelector('#ikf-bl-list');
    const clearBtn = overlay.querySelector('#ikf-bl-clear');

    const persist = () => {
      safeSave(STORAGE_KEYS.backlog, items);
      window.dispatchEvent(new CustomEvent('inkday:backlog-changed'));
    };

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

    const fallbackCopy = (text) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      showToast('📋 Đã copy tên việc — bạn bấm + THÊM LỊCH rồi dán vào nha!');
    };

    // Tự tìm nút "+ THÊM LỊCH" của app chính để đẩy việc qua
    const pushToMainCalendar = async (item) => {
      const buttons = Array.from(document.querySelectorAll('button')).filter((b) => !b.closest('.ikf-overlay') && !b.closest('#ikf-dock'));
      const addPlanBtn = buttons.find((b) => /THÊM\s*LỊCH/i.test(b.textContent || ''));

      if (!addPlanBtn) {
        fallbackCopy(item.text);
        return;
      }

      closeOverlay(overlay);
      addPlanBtn.click();

      // Đợi modal của app chính render xong, tìm ô nhập tên việc đang hiển thị
      const targetInput = await waitFor(() => {
        const inputs = Array.from(document.querySelectorAll('input[type="text"], input:not([type]), textarea'))
          .filter((el) => !el.closest('.ikf-overlay') && el.offsetParent !== null && !el.disabled && !el.readOnly);
        return inputs[0] || null;
      });

      if (!targetInput) {
        fallbackCopy(item.text);
        return;
      }

      setNativeValue(targetInput, item.text);
      targetInput.focus();
      // Xóa khỏi hộp tạm vì đã đẩy thành công
      items = items.filter((i) => i.id !== item.id);
      persist();
      renderList();
      showToast('📅 Đã đẩy sang lịch chính — chọn ngày rồi lưu nha!');
    };

    const renderList = () => {
      updateBadge();
      clearBtn.hidden = !items.some((i) => i.done);

      if (!items.length) {
        listEl.innerHTML = `<div class="ikf-empty">Hộp đang trống tinh. Có kèo nào chưa chốt ngày thì ném vào đây để khỏi quên! 🐰</div>`;
        return;
      }

      // Việc chưa xong đứng trước, việc đã xong xuống cuối
      const sorted = [...items].sort((a, b) => Number(a.done) - Number(b.done));

      listEl.innerHTML = sorted
        .map(
          (item) => `
          <div class="ikf-item ${item.done ? 'ikf-done' : ''}" data-id="${escapeHtml(item.id)}">
            <div class="ikf-item-main">
              <input type="checkbox" class="ikf-bl-check" aria-label="Đánh dấu xong" ${item.done ? 'checked' : ''} />
              <div>
                <div class="ikf-item-text">${escapeHtml(item.text)}</div>
                <span class="ikf-item-tag">${escapeHtml(item.tag)}</span>
              </div>
            </div>
            <div class="ikf-item-actions">
              ${!item.done ? `<button type="button" class="ikf-mini-btn ikf-bl-push" title="Đẩy sang lịch chính">📅 Lịch</button>` : ''}
              <button type="button" class="ikf-mini-btn ikf-mini-del ikf-bl-del" title="Xóa" aria-label="Xóa">✕</button>
            </div>
          </div>
        `
        )
        .join('');
    };

    const addItem = () => {
      const text = inputEl.value.trim();
      if (!text) return;
      items.unshift({ id: newId(), text, tag: selectedTag, done: false });
      persist();
      inputEl.value = '';
      renderList();
    };

    fab.addEventListener('click', () => {
      openOverlay(overlay);
      setTimeout(() => inputEl.focus(), 60);
    });
    bindOverlayDismiss(overlay, overlay.querySelector('#ikf-bl-close'));

    addBtn.addEventListener('click', addItem);
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addItem();
    });

    clearBtn.addEventListener('click', () => {
      items = items.filter((i) => !i.done);
      persist();
      renderList();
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

      if (e.target.closest('.ikf-bl-del')) {
        items = items.filter((i) => i.id !== id);
        persist();
        renderList();
      } else if (e.target.closest('.ikf-bl-push')) {
        pushToMainCalendar(target);
      } else if (e.target.classList.contains('ikf-bl-check')) {
        target.done = e.target.checked;
        persist();
        renderList();
      }
    });

    // Đồng bộ khi mở nhiều tab cùng lúc
    window.addEventListener('storage', (e) => {
      if (e.key !== STORAGE_KEYS.backlog) return;
      const fresh = safeLoad(STORAGE_KEYS.backlog, []);
      items = Array.isArray(fresh) ? fresh : [];
      renderList();
    });

    renderTags();
    renderList();
  };

  /* ========================================================================
     TÍNH NĂNG 2: ĐỒNG HỒ "NGỒI CÀY CÙNG THỎ" - BẢN VƯỜN CÀ RỐT
     - Vòng tròn tiến độ + cà rốt mọc dần theo phần trăm thời gian
     - Thỏ đổi trạng thái: làm việc / tạm nghỉ / ngủ gật / ăn mừng
     - Tự chuyển sang giờ nghỉ (5 phút, nghỉ dài 15 phút sau mỗi 4 hiệp)
     - Đếm giờ theo mốc thời gian thật nên không bị lệch khi tab bị ẩn
     - Nhớ trạng thái khi tải lại trang, có chuỗi ngày + vườn cà rốt hôm nay
     ======================================================================== */
  const initFocusTimer = () => {
    const RING_LEN = 2 * Math.PI * 52; // chu vi vòng tròn r=52

    const FOCUS_MILESTONES = [
      { at: 0, text: 'Thỏ ngồi cạnh bạn rồi, mình bắt đầu thôi!' },
      { at: 25, text: 'Qua 1/4 chặng rồi, đà đang đẹp đó!' },
      { at: 50, text: 'Nửa đường rồi! Cà rốt đang lên lá xanh um 🌿' },
      { at: 75, text: 'Còn chút xíu thôi, Thỏ tin bạn làm được!' },
      { at: 90, text: 'Sắp thu hoạch cà rốt rồi, nước rút nào! 🥕' }
    ];
    const BREAK_MILESTONES = [
      { at: 0, text: 'Nghỉ thôi: vươn vai, uống nước, nhìn ra xa 20 giây nha.' },
      { at: 50, text: 'Đứng dậy đi lại một vòng cho đỡ mỏi lưng nè.' },
      { at: 90, text: 'Sắp hết giờ nghỉ, chuẩn bị tinh thần hiệp mới nha!' }
    ];

    const saved = safeLoad(STORAGE_KEYS.focusState, null) || {};
    const validMin = [15, 25, 45];
    const state = {
      mode: saved.mode === 'break' ? 'break' : 'focus',
      focusMin: validMin.includes(saved.focusMin) ? saved.focusMin : 25,
      total: Number(saved.total) > 0 ? Number(saved.total) : 25 * 60,
      remaining: Number(saved.remaining) > 0 ? Number(saved.remaining) : 25 * 60,
      endAt: Number(saved.endAt) > 0 ? Number(saved.endAt) : null,
      running: !!saved.running,
      task: typeof saved.task === 'string' ? saved.task : '',
      cycle: Number(saved.cycle) > 0 ? Number(saved.cycle) : 0
    };
    if (state.running && !state.endAt) state.running = false;
    if (state.remaining > state.total) state.remaining = state.total;

    let timerId = null;
    let lastMilestone = -1;
    let celebrating = false;
    let celebrateTimer = null;
    let lastPlant = '';
    const originalTitle = document.title;

    const persist = () => {
      safeSave(STORAGE_KEYS.focusState, {
        mode: state.mode,
        focusMin: state.focusMin,
        total: state.total,
        remaining: state.remaining,
        endAt: state.endAt,
        running: state.running,
        task: state.task,
        cycle: state.cycle
      });
    };

    const getRemaining = () =>
      state.running && state.endAt
        ? Math.max(0, Math.ceil((state.endAt - Date.now()) / 1000))
        : state.remaining;

    const formatClock = (sec) => {
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      return `${m}:${s}`;
    };

    // --- Thống kê theo ngày ---
    const loadStatsData = () => {
      const data = safeLoad(STORAGE_KEYS.focus, {});
      return data && typeof data === 'object' ? data : {};
    };
    const loadTodayStats = () => loadStatsData()[getTodayKey()] || { sessions: 0, minutes: 0 };
    const addTodayStats = (mins) => {
      const data = loadStatsData();
      const today = getTodayKey();
      const cur = data[today] || { sessions: 0, minutes: 0 };
      data[today] = { sessions: cur.sessions + 1, minutes: cur.minutes + mins };
      safeSave(STORAGE_KEYS.focus, data);
      return data[today];
    };
    const computeStreak = (data) => {
      const d = new Date();
      const has = (date) => data[dayKey(date)] && data[dayKey(date)].sessions > 0;
      if (!has(d)) d.setDate(d.getDate() - 1);
      let n = 0;
      while (has(d)) {
        n += 1;
        d.setDate(d.getDate() - 1);
      }
      return n;
    };

    // --- Dựng giao diện ---
    const dock = getDock();
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'ikf-fab ikf-fab-mint';
    fab.textContent = '⏱️ Cày cùng Thỏ';
    dock.appendChild(fab);

    const overlay = document.createElement('div');
    overlay.className = 'ikf-overlay';
    overlay.innerHTML = `
      <div class="ikf-card ikf-card-focus" role="dialog" aria-modal="true" aria-label="Đồng hồ ngồi cày cùng Thỏ">
        <div class="ikf-head">
          <h3 class="ikf-title">🥕 Vườn cà rốt cùng Bé Thỏ</h3>
          <button type="button" class="ikf-close" id="ikf-ft-close" aria-label="Đóng">✕</button>
        </div>

        <div class="ikf-stage" id="ikf-ft-stage" data-mode="focus" data-state="idle">
          <span class="ikf-cloud ikf-cloud-a" aria-hidden="true">☁️</span>
          <span class="ikf-cloud ikf-cloud-b" aria-hidden="true">☁️</span>

          <div class="ikf-ring-wrap">
            <svg class="ikf-ring" viewBox="0 0 120 120" aria-hidden="true">
              <circle class="ikf-ring-bg" cx="60" cy="60" r="52"></circle>
              <circle class="ikf-ring-fg" id="ikf-ft-ring" cx="60" cy="60" r="52"></circle>
            </svg>
            <div class="ikf-ring-center">
              <div class="ikf-clock" id="ikf-ft-clock" role="timer">25:00</div>
              <div class="ikf-phase" id="ikf-ft-phase">Tập trung</div>
              <div class="ikf-plant" id="ikf-ft-plant" aria-hidden="true">🌱</div>
            </div>
          </div>

          <div class="ikf-bunny-row">
            <div class="ikf-bunny" id="ikf-ft-face" aria-hidden="true">🐰</div>
            <span class="ikf-prop" id="ikf-ft-prop" aria-hidden="true"></span>
          </div>
          <div class="ikf-bubble" id="ikf-ft-msg" aria-live="polite">Chọn thời gian rồi mình vô việc nhẹ nhàng nha!</div>
        </div>

        <div class="ikf-row">
          <input type="text" id="ikf-ft-task" class="ikf-input" maxlength="80" placeholder="Hiệp này đang làm gì nè? (tuỳ chọn)" />
        </div>

        <div class="ikf-presets" id="ikf-ft-presets">
          <button type="button" class="ikf-tag-btn" data-min="15">🌱 15 phút</button>
          <button type="button" class="ikf-tag-btn" data-min="25">⚡ 25 phút</button>
          <button type="button" class="ikf-tag-btn" data-min="45">👾 45 phút</button>
        </div>

        <div class="ikf-timer-controls">
          <button type="button" id="ikf-ft-toggle" class="ikf-btn ikf-btn-yellow">▶ Bắt đầu cày</button>
          <button type="button" id="ikf-ft-reset" class="ikf-btn ikf-btn-ghost">↺ Đặt lại</button>
          <button type="button" id="ikf-ft-skip" class="ikf-btn ikf-btn-blue" hidden>⏭ Bỏ qua nghỉ</button>
        </div>

        <div class="ikf-garden">
          <div class="ikf-garden-title">🌾 Vườn hôm nay</div>
          <div class="ikf-garden-row" id="ikf-ft-garden"></div>
        </div>

        <div class="ikf-stats" id="ikf-ft-stats"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    const stageEl = overlay.querySelector('#ikf-ft-stage');
    const ringEl = overlay.querySelector('#ikf-ft-ring');
    const faceEl = overlay.querySelector('#ikf-ft-face');
    const propEl = overlay.querySelector('#ikf-ft-prop');
    const msgEl = overlay.querySelector('#ikf-ft-msg');
    const clockEl = overlay.querySelector('#ikf-ft-clock');
    const phaseEl = overlay.querySelector('#ikf-ft-phase');
    const plantEl = overlay.querySelector('#ikf-ft-plant');
    const toggleBtn = overlay.querySelector('#ikf-ft-toggle');
    const resetBtn = overlay.querySelector('#ikf-ft-reset');
    const skipBtn = overlay.querySelector('#ikf-ft-skip');
    const presetsEl = overlay.querySelector('#ikf-ft-presets');
    const statsEl = overlay.querySelector('#ikf-ft-stats');
    const gardenEl = overlay.querySelector('#ikf-ft-garden');
    const taskInput = overlay.querySelector('#ikf-ft-task');

    ringEl.style.strokeDasharray = String(RING_LEN);
    taskInput.value = state.task;

    const setMsg = (text) => {
      msgEl.textContent = text;
      msgEl.classList.remove('ikf-pop');
      void msgEl.offsetWidth; // ép reflow để chạy lại animation
      msgEl.classList.add('ikf-pop');
    };

    const renderPresets = () => {
      presetsEl.querySelectorAll('.ikf-tag-btn').forEach((b) => {
        b.classList.toggle('ikf-active', state.mode === 'focus' && Number(b.dataset.min) === state.focusMin);
      });
    };

    const renderStatsAndGarden = (progressPct = 0, showGrowing = false) => {
      const data = loadStatsData();
      const today = data[getTodayKey()] || { sessions: 0, minutes: 0 };
      const streak = computeStreak(data);

      const MAX_SHOW = 14;
      const carrots = Math.min(today.sessions, MAX_SHOW);
      let html = '';
      for (let i = 0; i < carrots; i += 1) html += '<span>🥕</span>';
      if (today.sessions > MAX_SHOW) html += `<span class="ikf-garden-more">+${today.sessions - MAX_SHOW}</span>`;
      if (showGrowing) html += `<span>${progressPct >= 50 ? '🌿' : '🌱'}</span>`;
      if (!html) html = '<span class="ikf-garden-empty">Chưa có cà rốt nào, làm 1 hiệp để gieo hạt nha!</span>';
      gardenEl.innerHTML = html;

      const streakText = streak > 0 ? ` · 🔥 chuỗi ${streak} ngày` : '';
      statsEl.textContent = `Hôm nay: ${today.sessions} hiệp (${today.minutes} phút)${streakText}`;
    };

    const plantForProgress = (pct) => {
      if (state.mode === 'break') return '🍵';
      if (pct >= 90) return '🥕';
      if (pct >= 50) return '🌿';
      return '🌱';
    };

    const getMilestones = () => (state.mode === 'focus' ? FOCUS_MILESTONES : BREAK_MILESTONES);

    const applyMilestone = (pct) => {
      const list = getMilestones();
      let idx = -1;
      list.forEach((m, i) => { if (pct >= m.at) idx = i; });
      if (idx !== lastMilestone && idx >= 0) {
        lastMilestone = idx;
        setMsg(list[idx].text);
      }
    };

    const isPaused = () => !state.running && state.remaining < state.total && state.remaining > 0;

    const render = () => {
      const rem = getRemaining();
      const pct = state.total > 0 ? Math.min(100, ((state.total - rem) / state.total) * 100) : 0;
      const timeText = formatClock(rem);

      clockEl.textContent = timeText;
      ringEl.style.strokeDashoffset = String(RING_LEN * (1 - pct / 100));
      stageEl.dataset.mode = state.mode;
      phaseEl.textContent = state.mode === 'focus' ? '🎯 Tập trung' : '☕ Nghỉ ngơi';

      // Cà rốt mọc dần theo tiến độ
      const plant = plantForProgress(pct);
      if (plant !== lastPlant) {
        plantEl.textContent = plant;
        plantEl.classList.remove('ikf-grow');
        void plantEl.offsetWidth;
        plantEl.classList.add('ikf-grow');
        lastPlant = plant;
      }

      // Trạng thái của Thỏ
      let visual = 'idle';
      let prop = '';
      if (celebrating) {
        visual = 'done';
        prop = '🎉';
      } else if (state.running && state.mode === 'focus') {
        visual = 'work';
        prop = '✍️';
      } else if (state.running && state.mode === 'break') {
        visual = 'break';
        prop = '💤';
      } else if (isPaused()) {
        visual = 'pause';
        prop = '🍵';
      } else if (state.mode === 'break') {
        visual = 'break';
        prop = '☕';
      }
      stageEl.dataset.state = visual;
      propEl.textContent = prop;

      // Nút bấm
      if (state.running) {
        toggleBtn.textContent = '⏸ Tạm dừng';
      } else if (state.mode === 'break') {
        toggleBtn.textContent = isPaused() ? '▶ Nghỉ tiếp' : '☕ Bắt đầu nghỉ';
      } else {
        toggleBtn.textContent = isPaused() ? '▶ Cày tiếp' : '▶ Bắt đầu cày';
      }
      skipBtn.hidden = state.mode !== 'break';
      renderPresets();

      // Nút nổi bên ngoài + tiêu đề tab
      fab.classList.toggle('ikf-fab-running', state.running && state.mode === 'focus');
      fab.classList.toggle('ikf-fab-break', state.running && state.mode === 'break');
      if (state.running) {
        fab.textContent = `${state.mode === 'focus' ? '🐰✍️' : '🐰💤'} ${timeText}`;
        document.title = `${state.mode === 'focus' ? '🎯' : '☕'} ${timeText} · ${originalTitle}`;
      } else {
        fab.textContent = isPaused() ? `⏸ ${timeText}` : '⏱️ Cày cùng Thỏ';
        document.title = originalTitle;
      }

      if (state.running) applyMilestone(pct);
      renderStatsAndGarden(pct, state.mode === 'focus' && (state.running || isPaused()));
    };

    const stopInterval = () => {
      if (timerId) clearInterval(timerId);
      timerId = null;
    };

    const startInterval = () => {
      stopInterval();
      timerId = setInterval(tick, 500);
    };

    const setCelebrate = (ms) => {
      celebrating = true;
      clearTimeout(celebrateTimer);
      celebrateTimer = setTimeout(() => {
        celebrating = false;
        render();
      }, ms);
    };

    const notifyDone = (title, body) => {
      try {
        if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
          new Notification(title, { body });
        }
      } catch {
        // Bỏ qua nếu trình duyệt chặn thông báo
      }
    };

    const switchMode = (mode, minutes) => {
      state.mode = mode;
      state.total = minutes * 60;
      state.remaining = state.total;
      state.endAt = null;
      state.running = false;
      lastMilestone = -1;
    };

    const completePhase = () => {
      stopInterval();
      state.running = false;
      state.endAt = null;

      if (state.mode === 'focus') {
        const mins = Math.round(state.total / 60);
        state.cycle += 1;
        addTodayStats(mins);
        playSoftChime('up');
        burstConfetti();
        const breakMin = state.cycle % 4 === 0 ? CONFIG.longBreakMin : CONFIG.shortBreakMin;
        const taskName = taskInput.value.trim();

        window.dispatchEvent(new CustomEvent('inkday:focus-complete', {
          detail: { minutes: mins, task: taskName }
        }));

        switchMode('break', breakMin);
        setCelebrate(3600);
        setMsg(`Xong ${mins} phút rồi, thu hoạch được 1 cà rốt 🥕! Nghỉ ${breakMin} phút cho đã nha.`);
        showToast(`🎉 Hoàn thành ${mins} phút tập trung cùng Bé Thỏ!`);
        notifyDone('InkDay · Xong 1 hiệp! 🥕', `Bạn vừa tập trung ${mins} phút. Nghỉ ${breakMin} phút nhé.`);
      } else {
        playSoftChime('down');
        switchMode('focus', state.focusMin);
        setMsg('Hết giờ nghỉ rồi! Sẵn sàng cho hiệp mới chưa bạn ơi?');
        showToast('☕ Hết giờ nghỉ — vào hiệp mới nhé!');
        notifyDone('InkDay · Hết giờ nghỉ', 'Quay lại làm hiệp mới cùng Thỏ nào!');
      }
      persist();
      render();
    };

    function tick() {
      if (!state.running) return;
      if (getRemaining() <= 0) {
        completePhase();
        return;
      }
      render();
    }

    const startTimer = () => {
      if (state.remaining <= 0) state.remaining = state.total;
      state.endAt = Date.now() + state.remaining * 1000;
      state.running = true;
      if (state.mode === 'focus') {
        setMsg('Suỵt... Đừng lướt điện thoại nha, Thỏ đang ngồi làm chung nè!');
        // Xin quyền thông báo 1 lần, để báo khi hết giờ lúc đang ở tab khác
        try {
          if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().catch(() => {});
          }
        } catch {
          // Bỏ qua
        }
      }
      lastMilestone = state.mode === 'focus' ? 0 : 0;
      getAudioCtx(); // mở khóa audio ngay khi có thao tác của người dùng
      startInterval();
      persist();
      render();
    };

    const pauseTimer = () => {
      state.remaining = getRemaining();
      state.running = false;
      state.endAt = null;
      stopInterval();
      setMsg('Nghỉ xíu cho đỡ căng mắt, khi nào sẵn sàng bấm chạy tiếp nha.');
      persist();
      render();
    };

    toggleBtn.addEventListener('click', () => {
      celebrating = false;
      if (state.running) pauseTimer();
      else startTimer();
    });

    resetBtn.addEventListener('click', () => {
      stopInterval();
      celebrating = false;
      state.running = false;
      state.endAt = null;
      state.remaining = state.total;
      lastMilestone = -1;
      setMsg('Đã chỉnh lại đồng hồ. Lên dây cót làm lại từ đầu nào!');
      persist();
      render();
    });

    skipBtn.addEventListener('click', () => {
      stopInterval();
      celebrating = false;
      switchMode('focus', state.focusMin);
      setMsg('Bỏ qua giờ nghỉ, vào hiệp mới thôi! Nhớ uống nước nha.');
      persist();
      render();
    });

    presetsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.ikf-tag-btn');
      if (!btn) return;
      stopInterval();
      celebrating = false;
      state.focusMin = Number(btn.dataset.min);
      switchMode('focus', state.focusMin);
      setMsg(`Chốt kèo ${state.focusMin} phút nha!`);
      persist();
      render();
    });

    taskInput.addEventListener('input', () => {
      state.task = taskInput.value;
      persist();
    });

    fab.addEventListener('click', () => openOverlay(overlay));
    bindOverlayDismiss(overlay, overlay.querySelector('#ikf-ft-close'));

    // Quay lại tab thì cập nhật ngay (trình duyệt hay làm chậm timer ở tab nền)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) tick();
    });

    // Đồng bộ thống kê nếu mở nhiều tab
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEYS.focus) render();
    });

    // Khôi phục sau khi tải lại trang
    if (state.running) {
      if (getRemaining() <= 0) {
        completePhase();
      } else {
        startInterval();
        render();
        setMsg('Thỏ vẫn ngồi đây đợi bạn nè, mình cày tiếp thôi!');
      }
    } else {
      render();
    }
  };

  /* ========================================================================
     TÍNH NĂNG 3: THOẠI THỎ "BIẾT ĐỌC VỊ" THEO GIỜ & TRẠNG THÁI
     ======================================================================== */
  const initSmartSpeech = () => {
    let speechEl = null;
    let manualPokeIndex = 0;
    let holdUntil = 0; // khoảng thời gian giữ câu thoại đặc biệt, không bị ghi đè

    const POKE_LINES = [
      'Chọc Thỏ hoài, làm xong 1 việc đi rồi Thỏ khen nè! 🐰',
      'Việc nào làm dưới 2 phút thì xử luôn ngay bây giờ cho gọn đầu!',
      'Đừng cố làm hoàn hảo, làm xong trước đã là thắng 80% rồi đó ✨',
      'Uống một ngụm nước, thả lỏng vai ra nào bạn ơi 🍵',
      'Hôm nay không cần làm siêu nhân, chỉ cần nhích lên 1 chút so với hôm qua thôi 🌸'
    ];

    const isOwnUi = (el) => !!el.closest('.ikf-overlay, #ikf-dock, #ikf-toast');

    const findSpeechElement = () => {
      if (CONFIG.customSpeechSelector) {
        return document.querySelector(CONFIG.customSpeechSelector);
      }
      // Tự tìm phần tử chứa câu thoại mặc định của InkDay
      const candidates = Array.from(document.querySelectorAll('p, div, span'));
      return candidates.find(
        (el) =>
          !isOwnUi(el) &&
          el.children.length === 0 &&
          /Hôm nay lên nhẹ vài đầu việc|đi chơi nha/i.test(el.textContent || '')
      ) || null;
    };

    // Đếm số việc "🔥 Gấp lắm": trong Hộp tạm + trên giao diện chính (bỏ qua nút chọn tag)
    const countUrgent = () => {
      const backlog = safeLoad(STORAGE_KEYS.backlog, []);
      const inBacklog = Array.isArray(backlog)
        ? backlog.filter((i) => !i.done && /Gấp lắm/.test(i.tag || '')).length
        : 0;

      const nodes = Array.from(document.querySelectorAll('span, p, div, small, li, label'));
      const onScreen = nodes.filter(
        (el) =>
          el.children.length === 0 &&
          !isOwnUi(el) &&
          !el.closest('button') &&
          /🔥\s*Gấp lắm/.test(el.textContent || '')
      ).length;

      return inBacklog + onScreen;
    };

    const getContextualLine = () => {
      const hour = new Date().getHours();
      const urgent = countUrgent();

      if (hour >= 0 && hour < 5) {
        return 'Ê khoan, quá nửa đêm rồi đó! Đóng lịch đi ngủ thôi kẻo mai hết pin nha 🌙💤';
      }
      if (hour >= 23) {
        return 'Sắp qua ngày mới rồi, chốt sổ nhẹ nhàng rồi đắp chăn nghỉ ngơi nha 🛏️';
      }
      if (urgent >= 2) {
        return `Hôm nay có tới ${urgent} kèo 🔥 Gấp lắm lận — bình tĩnh xử từng cái một thôi, Thỏ ngồi canh phụ!`;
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

    const say = (text, holdMs = 0) => {
      if (!speechEl || !speechEl.isConnected) return;
      speechEl.textContent = text;
      if (holdMs > 0) holdUntil = Date.now() + holdMs;
    };

    const refreshLine = () => {
      if (Date.now() < holdUntil) return;
      // App chính có thể render lại và thay phần tử cũ → tìm lại khi cần
      if (!speechEl || !speechEl.isConnected) bindSpeech();
      else say(getContextualLine());
    };

    function bindSpeech() {
      const found = findSpeechElement();
      if (!found) return false;
      speechEl = found;
      speechEl.dataset.ikfSpeech = '1';
      speechEl.classList.add('ikf-speech-clickable');
      speechEl.title = 'Bấm vào để nghe Bé Thỏ nói câu khác';
      say(getContextualLine());
      return true;
    }

    // Dùng 1 listener duy nhất ở document nên không bị nhân đôi khi bind lại
    document.addEventListener('click', (e) => {
      if (speechEl && e.target.closest && e.target.closest('[data-ikf-speech="1"]') === speechEl) {
        say(POKE_LINES[manualPokeIndex % POKE_LINES.length], 12000);
        manualPokeIndex += 1;
        return;
      }
      const btn = e.target.closest && e.target.closest('button');
      if (!btn || isOwnUi(btn)) return;
      if (/Cạn pin/i.test(btn.textContent || '')) {
        say('Hôm nay cạn pin thì cứ nghỉ ngang nha, mai nạp đầy rồi gỡ lại. Thỏ trùm chăn ngủ cùng bạn! 🔋💤', 15000);
      }
    });

    // Thỏ khen khi bạn xong 1 hiệp tập trung
    window.addEventListener('inkday:focus-complete', (e) => {
      const mins = (e.detail && e.detail.minutes) || 0;
      const task = e.detail && e.detail.task;
      say(
        task
          ? `Đỉnh quá! Xong ${mins} phút cho "${task}" rồi, Thỏ tự hào về bạn lắm 🥕`
          : `Đỉnh quá! Xong ${mins} phút tập trung rồi, thưởng bạn 1 củ cà rốt 🥕`,
        20000
      );
    });

    // Hộp tạm thay đổi (có thể thêm/bớt việc Gấp lắm) → cập nhật câu thoại
    window.addEventListener('inkday:backlog-changed', () => setTimeout(refreshLine, 50));

    // Đợi UI chính render xong rồi mới gắn thoại; nếu chưa thấy thì thử lại vài lần
    let attempts = 0;
    const tryBind = () => {
      attempts += 1;
      if (bindSpeech() || attempts >= 12) return;
      setTimeout(tryBind, 400);
    };
    setTimeout(tryBind, 350);

    // Làm mới câu thoại mỗi 5 phút (đổi buổi trong ngày) + khi quay lại tab
    setInterval(refreshLine, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refreshLine();
    });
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
