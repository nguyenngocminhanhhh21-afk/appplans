/* ==========================================================================
   InkDay Fun Add-on (v2.5)
   Gồm 3 tính năng độc lập:
   1. Hộp "Vứt tạm đây" (Backlog)
   2. Đồng hồ "Ngồi cày cùng Thỏ" (Focus Timer - linh vật SVG, 5 chặng, cảnh theo giờ)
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
    focusState: 'inkday_addon_focus_state_v2',
    focusPrefs: 'inkday_addon_focus_prefs_v1'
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
    } catch (err) {
      return fallback;
    }
  };

  const safeSave = (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (err) {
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
        try { result = check(); } catch (err) { result = null; }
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
    } catch (err) {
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
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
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
      .ikf-card-focus {
        max-width: 440px;
        max-height: 94vh;
        max-height: calc(100vh - 20px);
        max-height: calc(100dvh - 20px);
        padding: 14px;
      }

      .ikf-stage {
        position: relative;
        overflow: hidden;
        text-align: center;
        padding: 6px 8px 8px;
        border: 2px solid var(--ikf-ink);
        border-radius: 18px;
        background: #e6f4ff;
        margin-bottom: 10px;
      }

      /* Lớp nền trời: chỉ đổi opacity */
      .ikf-layer {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        overflow: hidden;
        pointer-events: none;
      }
      .ikf-sky { opacity: 0; transition: opacity 0.6s ease; }
      .ikf-sky-day { background: linear-gradient(180deg, #e6f4ff 0%, var(--ikf-mint) 100%); }
      .ikf-sky-dusk { background: linear-gradient(180deg, #ffd3b6 0%, #f9c1cd 50%, #d3c4f7 100%); }
      .ikf-sky-night { background: linear-gradient(180deg, #2c2748 0%, #53467d 100%); }
      .ikf-sky-rain { background: rgba(90, 110, 140, 0.28); }
      .ikf-sky-break { background: linear-gradient(180deg, #fff0d9 0%, var(--ikf-pink) 100%); }
      .ikf-stage[data-time="day"] .ikf-sky-day,
      .ikf-stage[data-time="dusk"] .ikf-sky-dusk,
      .ikf-stage[data-time="night"] .ikf-sky-night,
      .ikf-stage[data-weather="rain"] .ikf-sky-rain { opacity: 1; }
      .ikf-stage[data-mode="break"] .ikf-sky-break { opacity: 0.75; }
      .ikf-stage[data-mode="break"][data-time="night"] .ikf-sky-break { opacity: 0.2; }

      /* Mây, sao, mưa, hoa */
      .ikf-cloud {
        position: absolute;
        font-size: 22px;
        opacity: 0.8;
        animation: ikf-drift 24s linear infinite;
      }
      .ikf-cloud-a { top: 30px; left: -10%; }
      .ikf-cloud-b { top: 58px; left: -45%; font-size: 16px; animation-duration: 36s; animation-delay: -12s; }
      .ikf-stage[data-time="night"] .ikf-cloud { opacity: 0.25; }
      .ikf-stage[data-weather="petal"] .ikf-cloud { display: none; }

      .ikf-wx-stars, .ikf-wx-rain, .ikf-wx-petal { display: none; }
      .ikf-stage[data-time="night"] .ikf-wx-stars,
      .ikf-stage[data-weather="rain"] .ikf-wx-rain,
      .ikf-stage[data-weather="petal"] .ikf-wx-petal { display: block; }
      .ikf-wx-stars i {
        position: absolute;
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: #fff3b0;
        animation: ikf-twinkle 3.6s ease-in-out infinite;
      }
      .ikf-wx-rain i {
        position: absolute;
        top: -24px;
        width: 2px;
        height: 16px;
        border-radius: 2px;
        background: rgba(70, 115, 185, 0.4);
        transform: rotate(14deg);
        animation: ikf-rain 1.6s linear infinite;
      }
      .ikf-stage[data-time="night"] .ikf-wx-rain i { background: rgba(190, 215, 255, 0.4); }
      .ikf-wx-petal i {
        position: absolute;
        top: -18px;
        width: 9px;
        height: 7px;
        border-radius: 9px 0 9px 0;
        background: #ff9fc4;
        animation: ikf-petal 9s linear infinite;
      }

      /* Thanh đổi cảnh */
      .ikf-scene-bar {
        position: relative;
        z-index: 2;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 4px;
        margin-bottom: 4px;
      }
      .ikf-scene-btn {
        padding: 3px 7px;
        border: 1.5px solid var(--ikf-ink);
        border-radius: 999px;
        background: #fff;
        color: var(--ikf-ink);
        font-family: inherit;
        font-size: 11px;
        font-weight: 700;
        line-height: 1.4;
        white-space: nowrap;
        cursor: pointer;
        touch-action: manipulation;
      }
      .ikf-scene-btn.ikf-active { background: var(--ikf-yellow); box-shadow: 1px 1px 0 var(--ikf-ink); }
      .ikf-scene-btn:focus-visible,
      .ikf-mascot-svg:focus-visible {
        outline: 3px solid #6aa9ff;
        outline-offset: 2px;
      }

      .ikf-scene-row {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .ikf-ring-wrap {
        position: relative;
        flex: 0 0 auto;
        width: 150px;
        height: 150px;
      }
      .ikf-ring {
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
      }
      .ikf-ring-bg {
        fill: rgba(255, 255, 255, 0.85);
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
        transition: stroke-dashoffset 0.5s linear;
      }
      .ikf-stage[data-mode="focus"] .ikf-ring-fg { stroke: #ff7eb3; }
      .ikf-stage[data-mode="break"] .ikf-ring-fg { stroke: #4fb286; }

      .ikf-ring-center {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
      }
      .ikf-clock {
        font-size: 32px;
        font-weight: 900;
        letter-spacing: 0.5px;
        font-variant-numeric: tabular-nums;
        line-height: 1;
      }
      .ikf-phase {
        font-size: 11px;
        font-weight: 800;
        padding: 2px 8px;
        border: 1.5px solid var(--ikf-ink);
        border-radius: 999px;
        background: var(--ikf-yellow);
        white-space: nowrap;
      }
      .ikf-plant {
        font-size: 18px;
        line-height: 1;
        transform-origin: bottom center;
      }
      .ikf-plant.ikf-grow { animation: ikf-grow 0.5s ease-out; }

      /* Linh vật SVG */
      .ikf-mascot {
        position: relative;
        flex: 1;
        min-width: 0;
      }
      .ikf-mascot-art { transform-origin: 50% 100%; }
      .ikf-mascot-svg {
        display: block;
        width: 100%;
        height: auto;
        max-height: 170px;
        overflow: visible;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
      }
      .ikf-heart {
        position: absolute;
        left: 58%;
        top: 18%;
        font-size: 20px;
        opacity: 0;
        pointer-events: none;
      }
      .ikf-mascot.ikf-poked .ikf-mascot-art { animation: ikf-poke 0.65s ease-out; }
      .ikf-mascot.ikf-poked .ikf-heart { animation: ikf-heart 0.65s ease-out; }

      /* Ẩn/hiện đạo cụ theo trạng thái */
      .ikf-stage .ikf-fx,
      .ikf-stage .ikf-only-break,
      .ikf-stage .ikf-lamp,
      .ikf-stage .ikf-lamp-pool,
      .ikf-stage .ikf-rest-pencil,
      .ikf-stage .ikf-pencil,
      .ikf-stage .ikf-p-sprout,
      .ikf-stage .ikf-p-leaves,
      .ikf-stage .ikf-p-carrot { display: none; }
      .ikf-stage[data-time="night"] .ikf-lamp,
      .ikf-stage[data-time="night"] .ikf-lamp-pool { display: inline; }
      .ikf-stage[data-state="work"] .ikf-pencil,
      .ikf-stage[data-state="pause"] .ikf-rest-pencil,
      .ikf-stage[data-state="break"] .ikf-only-break,
      .ikf-stage[data-state="break"] .ikf-fx-zzz,
      .ikf-stage[data-state="break"] .ikf-fx-steam,
      .ikf-stage[data-state="pause"] .ikf-fx-steam,
      .ikf-stage[data-state="work"][data-stage="s2"] .ikf-fx-idea,
      .ikf-stage[data-state="work"][data-stage="s3"] .ikf-fx-sweat,
      .ikf-stage[data-state="work"][data-stage="s3"] .ikf-fx-steam,
      .ikf-stage[data-state="work"][data-stage="s4"] .ikf-fx-halo,
      .ikf-stage[data-state="done"] .ikf-fx-halo,
      .ikf-stage[data-stage="s1"] .ikf-p-sprout,
      .ikf-stage[data-stage="s2"] .ikf-p-sprout,
      .ikf-stage[data-stage="s3"] .ikf-p-leaves,
      .ikf-stage[data-stage="s4"] .ikf-p-leaves,
      .ikf-stage[data-stage="s4"] .ikf-p-carrot { display: inline; }
      .ikf-stage[data-state="break"] .ikf-book,
      .ikf-stage[data-state="done"] .ikf-book { display: none; }
      .ikf-stage[data-stage="s2"] .ikf-p-sprout { transform: scale(1.3); }

      /* Chuyển động linh vật (chỉ transform + opacity) */
      .ikf-stage .ikf-m-char { animation: ikf-breathe 3.6s ease-in-out infinite; }
      .ikf-stage .ikf-m-eyes { animation: ikf-blink 4.2s linear infinite; }

      .ikf-stage[data-state="work"][data-stage="s1"] .ikf-m-char { animation: ikf-shrug 2.4s ease-in-out infinite; }
      .ikf-stage[data-state="work"][data-stage="s1"] .ikf-m-ear-l { animation: ikf-ear-l 2.4s ease-in-out infinite; }
      .ikf-stage[data-state="work"][data-stage="s1"] .ikf-m-ear-r { animation: ikf-ear-r 2.4s ease-in-out infinite; }
      .ikf-stage[data-state="work"][data-stage="s2"] .ikf-m-head,
      .ikf-stage[data-state="work"][data-stage="s3"] .ikf-m-head { animation: ikf-nod 2.8s ease-in-out infinite; }
      .ikf-stage[data-state="work"] .ikf-m-hand-r { animation: ikf-write 2s ease-in-out infinite; }
      .ikf-stage[data-state="work"] [data-mascot="seal"] .ikf-m-char { animation: ikf-wiggle 2.6s ease-in-out infinite; }
      .ikf-stage[data-state="work"] [data-mascot="seal"] .ikf-m-hand-l { animation: ikf-flap 2.6s ease-in-out infinite; }
      .ikf-stage[data-state="work"] [data-mascot="swan"] .ikf-m-hand-l { animation: ikf-flap 3s ease-in-out infinite; }
      .ikf-stage[data-state="work"][data-stage="s4"] .ikf-m-char { animation: ikf-shrug 2s ease-in-out infinite; }

      .ikf-stage[data-state="pause"] .ikf-m-head { transform: translateY(-2px) rotate(-7deg); }
      .ikf-stage[data-state="break"] .ikf-m-char { animation: ikf-sway 3.6s ease-in-out infinite; }
      .ikf-stage[data-state="break"] [data-mascot="swan"] .ikf-sip { animation: ikf-sip 4s ease-in-out infinite; }
      .ikf-stage[data-state="done"] .ikf-m-char { animation: ikf-jump 0.9s ease-in-out infinite; }

      .ikf-stage .ikf-p-carrot { transform-origin: 44px 99px; animation: ikf-wobble 2.2s ease-in-out infinite; }
      .ikf-stage .ikf-fx-idea { animation: ikf-rise 4.5s ease-in-out infinite; }
      .ikf-stage .ikf-fx-sweat { animation: ikf-drip 3s ease-in-out infinite; }
      .ikf-stage .ikf-fx-halo path { animation: ikf-star 2.4s ease-in-out infinite; }
      .ikf-stage .ikf-fx-halo .ikf-star-b { animation-delay: -0.8s; }
      .ikf-stage .ikf-fx-halo .ikf-star-c { animation-delay: -1.6s; }
      .ikf-stage .ikf-fx-steam path { animation: ikf-steam 3.4s ease-in-out infinite; }
      .ikf-stage .ikf-fx-steam .ikf-steam-b { animation-delay: -1.7s; }
      .ikf-stage .ikf-fx-zzz text { opacity: 0; animation: ikf-zzz 3.6s ease-in-out infinite; }
      .ikf-stage .ikf-fx-zzz .ikf-z-b { animation-delay: 1.2s; }
      .ikf-stage .ikf-fx-zzz .ikf-z-c { animation-delay: 2.4s; }

      /* Chế độ Tĩnh: chỉ còn đồng hồ + vòng tiến độ chuyển động */
      .ikf-stage.ikf-calm .ikf-weather,
      .ikf-stage.ikf-calm .ikf-fx,
      .ikf-stage.ikf-calm .ikf-heart { display: none !important; }
      .ikf-stage.ikf-calm,
      .ikf-stage.ikf-calm * { animation: none !important; }
      .ikf-stage.ikf-calm .ikf-fx-zzz text { opacity: 1; }
      .ikf-stage.ikf-calm .ikf-sky { transition: none; }

      .ikf-bubble {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 40px;
        margin: 8px auto 0;
        max-width: 96%;
        padding: 6px 12px;
        background: #fff;
        color: var(--ikf-ink);
        border: 2px solid var(--ikf-ink);
        border-radius: 14px;
        font-size: 13px;
        font-weight: 700;
        line-height: 1.35;
      }
      .ikf-bubble::before {
        content: '';
        position: absolute;
        top: -7px;
        left: 68%;
        width: 10px;
        height: 10px;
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
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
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
      @keyframes ikf-breathe {
        0%, 100% { transform: scale(1, 1); }
        50% { transform: scale(1.015, 0.98); }
      }
      @keyframes ikf-blink {
        0%, 92%, 100% { transform: scaleY(1); }
        96% { transform: scaleY(0.12); }
      }
      @keyframes ikf-shrug {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-3px); }
      }
      @keyframes ikf-ear-l {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(-8deg); }
      }
      @keyframes ikf-ear-r {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(8deg); }
      }
      @keyframes ikf-nod {
        0%, 100% { transform: translateY(1px) rotate(0deg); }
        50% { transform: translateY(4px) rotate(2.5deg); }
      }
      @keyframes ikf-write {
        0%, 100% { transform: translate(0, 0); }
        25% { transform: translate(-4px, 1px); }
        50% { transform: translate(-1px, -1px); }
        75% { transform: translate(-5px, 0); }
      }
      @keyframes ikf-wiggle {
        0%, 100% { transform: rotate(-2deg) scale(1, 1); }
        50% { transform: rotate(2deg) scale(1.02, 0.98); }
      }
      @keyframes ikf-flap {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(-9deg); }
      }
      @keyframes ikf-sway {
        0%, 100% { transform: rotate(-3deg); }
        50% { transform: rotate(3deg); }
      }
      @keyframes ikf-sip {
        0%, 60%, 100% { transform: translate(0, 0) rotate(0deg); }
        75%, 85% { transform: translate(-8px, -7px) rotate(-14deg); }
      }
      @keyframes ikf-jump {
        0%, 100% { transform: translateY(0) scale(1, 1); }
        40%, 60% { transform: translateY(-14px) scale(0.96, 1.05); }
        90% { transform: translateY(0) scale(1.05, 0.95); }
      }
      @keyframes ikf-wobble {
        0%, 70%, 100% { transform: rotate(0deg); }
        76% { transform: rotate(-7deg); }
        84% { transform: rotate(7deg); }
        92% { transform: rotate(-4deg); }
      }
      @keyframes ikf-rise {
        0% { transform: translateY(8px); opacity: 0; }
        30% { opacity: 1; }
        80%, 100% { transform: translateY(-22px); opacity: 0; }
      }
      @keyframes ikf-drip {
        0% { transform: translateY(-4px); opacity: 0; }
        25%, 70% { opacity: 1; }
        100% { transform: translateY(12px); opacity: 0; }
      }
      @keyframes ikf-star {
        0%, 100% { transform: scale(0.55); opacity: 0.45; }
        50% { transform: scale(1); opacity: 1; }
      }
      @keyframes ikf-steam {
        0% { transform: translateY(5px); opacity: 0; }
        45% { opacity: 0.9; }
        100% { transform: translateY(-9px); opacity: 0; }
      }
      @keyframes ikf-zzz {
        0% { transform: translate(-4px, 6px); opacity: 0; }
        40% { opacity: 1; }
        100% { transform: translate(6px, -10px); opacity: 0; }
      }
      @keyframes ikf-poke {
        0% { transform: scale(1, 1); }
        25% { transform: scale(1.08, 0.9); }
        55% { transform: translateY(-8px) scale(0.95, 1.07); }
        100% { transform: translateY(0) scale(1, 1); }
      }
      @keyframes ikf-heart {
        0% { transform: translateY(8px) scale(0.5); opacity: 0; }
        30% { opacity: 1; }
        100% { transform: translateY(-28px) scale(1.15); opacity: 0; }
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
        to { transform: translateX(640px); }
      }
      @keyframes ikf-twinkle {
        0%, 100% { opacity: 0.25; }
        50% { opacity: 1; }
      }
      @keyframes ikf-rain {
        from { transform: translate3d(0, 0, 0) rotate(14deg); }
        to { transform: translate3d(-66px, 270px, 0) rotate(14deg); }
      }
      @keyframes ikf-petal {
        0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
        10% { opacity: 0.95; }
        50% { transform: translate3d(22px, 130px, 0) rotate(160deg); }
        90% { opacity: 0.9; }
        100% { transform: translate3d(-8px, 265px, 0) rotate(320deg); opacity: 0; }
      }
      @keyframes ikf-fall {
        to { transform: translate(var(--x, 0), 110vh) rotate(var(--r, 360deg)); opacity: 0.9; }
      }

      /* ===== Đồng bộ Pixel 16-bit: chuyển động giật khung + góc gọn ===== */
      html.px-mode .ikf-overlay { backdrop-filter: none; -webkit-backdrop-filter: none; }
      html.px-mode .ikf-overlay .ikf-mascot-art,
      html.px-mode .ikf-overlay .ikf-mascot-svg g { animation-timing-function: steps(2, end) !important; }
      html.px-mode .ikf-overlay .ikf-mascot-svg .ikf-fx path,
      html.px-mode .ikf-overlay .ikf-mascot-svg .ikf-fx text,
      html.px-mode .ikf-overlay .ikf-heart { animation-timing-function: steps(4, end) !important; }
      html.px-mode .ikf-overlay .ikf-mascot-svg { shape-rendering: crispEdges; }
      html.px-mode .ikf-card { border-radius: 8px; }
      html.px-mode .ikf-stage,
      html.px-mode .ikf-bubble,
      html.px-mode .ikf-garden,
      html.px-mode .ikf-item,
      html.px-mode .ikf-empty { border-radius: 6px; }
      html.px-mode .ikf-fab,
      html.px-mode .ikf-btn,
      html.px-mode .ikf-input,
      html.px-mode .ikf-close,
      html.px-mode .ikf-tag-btn,
      html.px-mode .ikf-scene-btn,
      html.px-mode .ikf-phase,
      html.px-mode .ikf-item-tag,
      html.px-mode .ikf-badge,
      html.px-mode .ikf-mini-btn { border-radius: 4px; }
      html.px-mode .ikf-overlay,
      html.px-mode .ikf-overlay .ikf-card,
      html.px-mode .ikf-overlay .ikf-title,
      html.px-mode .ikf-overlay .ikf-bubble,
      html.px-mode .ikf-overlay .ikf-btn,
      html.px-mode .ikf-overlay .ikf-tag-btn,
      html.px-mode .ikf-overlay .ikf-scene-btn,
      html.px-mode .ikf-overlay .ikf-phase,
      html.px-mode .ikf-overlay .ikf-clock,
      html.px-mode .ikf-overlay .ikf-stats,
      html.px-mode .ikf-overlay .ikf-garden-title,
      html.px-mode #ikf-dock .ikf-fab,
      html.px-mode #ikf-dock .ikf-badge { text-shadow: none !important; }

      /* Pixel theo theme (Cozy tắt): chỉ dùng biến --pxt-* */
      html.px-mode:not(.px-cozy) .ikf-card {
        background: var(--pxt-card, #FFF9E6);
        color: var(--pxt-ink, #3D2621);
        border-color: var(--pxt-line, #3D2621);
        box-shadow: 0 6px 0 var(--pxt-line, #3D2621);
      }
      html.px-mode:not(.px-cozy) .ikf-head { border-bottom-color: var(--pxt-accent, #FF9E44); }
      html.px-mode:not(.px-cozy) .ikf-title { color: var(--pxt-ink, #3D2621); }
      html.px-mode:not(.px-cozy) .ikf-stage {
        background: var(--pxt-soft, #FFE47A);
        border-color: var(--pxt-line, #3D2621);
      }
      html.px-mode:not(.px-cozy) .ikf-stage .ikf-sky { display: none; }
      html.px-mode:not(.px-cozy) .ikf-stage .ikf-wx-stars i { background: var(--pxt-ink, #3D2621); }
      html.px-mode:not(.px-cozy) .ikf-stage .ikf-wx-rain i { background: var(--pxt-accent, #FF9E44); }
      html.px-mode:not(.px-cozy) .ikf-ring-bg { fill: var(--pxt-card, #FFF9E6); stroke: var(--pxt-panel2, #EEDDB8); }
      html.px-mode:not(.px-cozy) .ikf-stage .ikf-ring-fg { stroke: var(--pxt-accent, #FF9E44); }
      html.px-mode:not(.px-cozy) .ikf-bubble,
      html.px-mode:not(.px-cozy) .ikf-bubble::before,
      html.px-mode:not(.px-cozy) .ikf-close,
      html.px-mode:not(.px-cozy) .ikf-input,
      html.px-mode:not(.px-cozy) .ikf-tag-btn,
      html.px-mode:not(.px-cozy) .ikf-scene-btn,
      html.px-mode:not(.px-cozy) .ikf-btn-ghost,
      html.px-mode:not(.px-cozy) .ikf-item,
      html.px-mode:not(.px-cozy) .ikf-item.ikf-done,
      html.px-mode:not(.px-cozy) .ikf-garden {
        background: var(--pxt-panel2, #FFF9E6);
        color: var(--pxt-ink, #3D2621);
        border-color: var(--pxt-line, #3D2621);
      }
      html.px-mode:not(.px-cozy) .ikf-btn,
      html.px-mode:not(.px-cozy) .ikf-mini-btn,
      html.px-mode:not(.px-cozy) .ikf-item-tag,
      html.px-mode:not(.px-cozy) .ikf-phase {
        background: var(--pxt-soft, #FFE47A);
        color: var(--pxt-ink, #3D2621);
        border-color: var(--pxt-line, #3D2621);
        box-shadow: none;
      }
      html.px-mode:not(.px-cozy) .ikf-tag-btn.ikf-active,
      html.px-mode:not(.px-cozy) .ikf-scene-btn.ikf-active,
      html.px-mode:not(.px-cozy) .ikf-btn-yellow {
        background: var(--pxt-accent, #FF9E44);
        color: var(--pxt-on-accent, #3D2621);
      }
      html.px-mode:not(.px-cozy) .ikf-empty,
      html.px-mode:not(.px-cozy) .ikf-stats { border-color: var(--pxt-line, #3D2621); }
      html.px-mode:not(.px-cozy) .ikf-fab {
        background: var(--pxt-card, #FFF9E6);
        color: var(--pxt-ink, #3D2621);
        border-color: var(--pxt-line, #3D2621);
        box-shadow: 0 3px 0 var(--pxt-line, #3D2621);
      }
      html.px-mode:not(.px-cozy) .ikf-badge {
        background: var(--pxt-accent, #FF9E44);
        color: var(--pxt-on-accent, #3D2621);
      }

      /* Pixel Cozy: khóa cứng bảng màu */
      html.px-mode.px-cozy .ikf-card {
        background: #FFF9E6;
        color: #3D2621;
        border-color: #3D2621;
        box-shadow: 0 6px 0 #3D2621;
      }
      html.px-mode.px-cozy .ikf-head {
        background: #FF9E44;
        border: 2px solid #3D2621;
        border-radius: 4px;
        padding: 4px 8px;
      }
      html.px-mode.px-cozy .ikf-title { color: #3D2621; }
      html.px-mode.px-cozy .ikf-stage { background: #FFE47A; border-color: #3D2621; }
      html.px-mode.px-cozy .ikf-stage .ikf-sky { display: none; }
      html.px-mode.px-cozy .ikf-stage .ikf-wx-stars i { background: #3D2621; }
      html.px-mode.px-cozy .ikf-ring-bg { fill: #FFF9E6; stroke: rgba(61, 38, 33, 0.2); }
      html.px-mode.px-cozy .ikf-stage .ikf-ring-fg { stroke: #FF9E44; }
      html.px-mode.px-cozy .ikf-bubble,
      html.px-mode.px-cozy .ikf-bubble::before,
      html.px-mode.px-cozy .ikf-close,
      html.px-mode.px-cozy .ikf-input,
      html.px-mode.px-cozy .ikf-tag-btn,
      html.px-mode.px-cozy .ikf-scene-btn,
      html.px-mode.px-cozy .ikf-btn,
      html.px-mode.px-cozy .ikf-mini-btn,
      html.px-mode.px-cozy .ikf-item,
      html.px-mode.px-cozy .ikf-item.ikf-done,
      html.px-mode.px-cozy .ikf-item-tag,
      html.px-mode.px-cozy .ikf-garden,
      html.px-mode.px-cozy .ikf-phase {
        background: #FFF9E6;
        color: #3D2621;
        border-color: #3D2621;
      }
      html.px-mode.px-cozy .ikf-tag-btn.ikf-active,
      html.px-mode.px-cozy .ikf-scene-btn.ikf-active,
      html.px-mode.px-cozy .ikf-phase { background: #FFE47A; }
      html.px-mode.px-cozy .ikf-btn-yellow,
      html.px-mode.px-cozy #ikf-dock .ikf-fab { background: #86C64E; color: #3D2621; border-color: #3D2621; }
      html.px-mode.px-cozy .ikf-badge { background: #3D2621; color: #FFF9E6; }

      /* ===== Mobile / Safari iOS ===== */
      .ikf-overlay input { font-size: 16px; }

      @media (max-width: 600px) {
        #ikf-dock { right: 12px; bottom: 14px; }
        .ikf-fab { padding: 8px 12px; font-size: 12px; }
        .ikf-overlay { padding: 8px; }
        .ikf-overlay input { font-size: 16px !important; }
      }

      @media (max-width: 600px), (orientation: landscape) and (max-height: 560px) {
        .ikf-card-focus { padding: 10px; max-height: calc(100vh - 16px); max-height: calc(100dvh - 16px); }
        .ikf-card-focus .ikf-head { padding-bottom: 5px; margin-bottom: 7px; }
        .ikf-card-focus .ikf-title { font-size: 15px; }
        .ikf-card-focus .ikf-close { width: 28px; height: 28px; }
        .ikf-card-focus .ikf-stage { margin-bottom: 7px; padding: 5px 6px 6px; }
        .ikf-card-focus .ikf-scene-btn { padding: 3px 6px; }
        .ikf-card-focus .ikf-ring-wrap { width: 118px; height: 118px; }
        .ikf-card-focus .ikf-clock { font-size: 26px; }
        .ikf-card-focus .ikf-phase { font-size: 10px; padding: 1px 6px; }
        .ikf-card-focus .ikf-plant { font-size: 15px; }
        .ikf-card-focus .ikf-bubble { font-size: 12px; min-height: 36px; margin-top: 6px; padding: 4px 8px; }
        .ikf-card-focus .ikf-row { margin-bottom: 6px; }
        .ikf-card-focus .ikf-input { padding: 6px 10px; }
        .ikf-card-focus .ikf-presets { margin-bottom: 7px; gap: 6px; }
        .ikf-card-focus .ikf-timer-controls { margin-bottom: 7px; gap: 6px; }
        .ikf-card-focus .ikf-btn { padding: 7px 11px; }
        .ikf-card-focus .ikf-garden { padding: 5px 8px; margin-bottom: 5px; }
        .ikf-card-focus .ikf-garden-title { margin-bottom: 2px; }
        .ikf-card-focus .ikf-garden-row { font-size: 17px; min-height: 22px; }
        .ikf-card-focus .ikf-stats { padding-top: 4px; font-size: 11px; line-height: 1.4; }
      }

      /* Màn hình thấp (iPhone nhỏ, thanh công cụ Safari đang hiện) */
      @media (max-width: 600px) and (max-height: 600px) {
        .ikf-card-focus .ikf-ring-wrap { width: 104px; height: 104px; }
        .ikf-card-focus .ikf-clock { font-size: 23px; }
        .ikf-card-focus .ikf-plant { display: none; }
        .ikf-card-focus .ikf-mascot-svg { max-height: 108px; }
        .ikf-card-focus .ikf-garden-title { display: none; }
      }

      /* Xoay ngang: chia 2 cột để không phải cuộn */
      @media (orientation: landscape) and (max-height: 560px) {
        .ikf-overlay { padding: 8px; }
        .ikf-card-focus { max-width: 760px; }
        .ikf-ft-body { display: flex; align-items: flex-start; gap: 10px; }
        .ikf-ft-body > .ikf-stage { flex: 1 1 0; min-width: 0; margin-bottom: 0; }
        .ikf-ft-side { flex: 1 1 0; min-width: 0; }
        .ikf-overlay input { font-size: 16px !important; }
      }

      @media (prefers-reduced-motion: reduce) {
        .ikf-card, .ikf-fab-running, .ikf-fab-break, .ikf-bubble.ikf-pop, .ikf-garden-row span,
        .ikf-stage, .ikf-stage *, .ikf-stage *::before {
          animation: none !important;
        }
        .ikf-stage .ikf-weather, .ikf-stage .ikf-fx, .ikf-stage .ikf-heart { display: none !important; }
        .ikf-sky, .ikf-ring-fg { transition: none !important; }
      }

      /* ===== Tiết kiệm pin: modal đóng hoặc tab ẩn thì dừng mọi hoạt ảnh ===== */
      .ikf-overlay:not(.ikf-open),
      .ikf-overlay:not(.ikf-open) *,
      .ikf-overlay:not(.ikf-open) *::before,
      .ikf-overlay:not(.ikf-open) *::after,
      body.ikf-hidden .ikf-overlay,
      body.ikf-hidden .ikf-overlay *,
      body.ikf-hidden .ikf-overlay *::before,
      body.ikf-hidden .ikf-overlay *::after,
      body.ikf-hidden #ikf-dock .ikf-fab,
      body.ikf-hidden #ikf-confetti .ikf-confetti-piece {
        animation-play-state: paused !important;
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
    for (let i = 0; i < 18; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'ikf-confetti-piece';
      piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.setProperty('--x', `${(Math.random() - 0.5) * 160}px`);
      piece.style.setProperty('--r', `${(Math.random() - 0.5) * 720}deg`);
      piece.style.setProperty('--dur', `${1.8 + Math.random() * 1.1}s`);
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 3500);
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
     LINH VẬT SVG CHO SÂN KHẤU FOCUS (đồng bộ activeMascot của app chính)
     ======================================================================== */
  const MASCOTS = {
    bunny: { name: 'Thỏ', full: 'Bé Thỏ', label: 'Thỏ Mochi', emoji: '🐰' },
    seal: { name: 'Hải Cẩu', full: 'Bé Hải Cẩu', label: 'Hải Cẩu Pudding', emoji: '🦭' },
    swan: { name: 'Thiên Nga', full: 'Bé Thiên Nga', label: 'Thiên Nga', emoji: '🦢' }
  };

  // App chính khai báo `let state` nên window.state có thể không tồn tại → kiểm tra cả hai, an toàn.
  // Hàm này phải nằm ngoài initFocusTimer (bên trong đó có biến `state` riêng của đồng hồ).
  const readActiveMascot = () => {
    let key = '';
    try {
      if (window.state && typeof window.state === 'object' && window.state.activeMascot) {
        key = window.state.activeMascot;
      } else if (typeof state !== 'undefined' && state && typeof state === 'object' && state.activeMascot) {
        key = state.activeMascot;
      }
    } catch (err) {
      key = '';
    }
    return Object.prototype.hasOwnProperty.call(MASCOTS, key) ? key : 'bunny';
  };

  // Chỉ được gọi khi linh vật thực sự đổi (không gọi trong tick)
  const buildMascotSvg = (key) => {
    const INK = '#2b2b2b';
    const LINE = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
    const origin = (x, y) => `style="transform-origin:${x}px ${y}px"`;
    const eye = (x, y) =>
      `<ellipse cx="${x}" cy="${y}" rx="2.8" ry="3.8" fill="${INK}"/><circle cx="${x + 1}" cy="${y - 1.4}" r="1" fill="#fff"/>`;
    const eyes = (x1, x2, y) => `<g class="ikf-m-eyes" ${origin((x1 + x2) / 2, y)}>${eye(x1, y)}${eye(x2, y)}</g>`;
    const cheeks = (x1, x2, y) =>
      `<ellipse cx="${x1}" cy="${y}" rx="5" ry="3" fill="#ff9fb8" opacity="0.7"/><ellipse cx="${x2}" cy="${y}" rx="5" ry="3" fill="#ff9fb8" opacity="0.7"/>`;
    const pencil = (x, y) =>
      `<g class="ikf-pencil"><path d="M${x} ${y} l12 -17 l6 4 l-12 17 l-7 3 z" fill="#FFD447" ${LINE}/></g>`;
    const star = (x, y, cls) =>
      `<path class="${cls}" ${origin(x, y)} d="M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z" fill="#FFD447" stroke="${INK}" stroke-width="1.2"/>`;
    const cup = (x, y) =>
      `<path d="M${x - 9} ${y} h18 v8 a7 7 0 0 1 -7 7 h-4 a7 7 0 0 1 -7 -7 z" fill="#fff" ${LINE}/>` +
      `<path d="M${x + 9} ${y + 2} a5 5 0 0 1 0 9" fill="none" ${LINE}/>` +
      `<path d="M${x - 6} ${y + 4} h12" stroke="#c98a5a" stroke-width="2.5" stroke-linecap="round"/>`;

    let body = '';
    let head = '';
    let hands = '';
    let rest = '';

    if (key === 'seal') {
      body =
        `<path d="M62 110 C58 70 74 40 100 40 C126 40 142 70 138 110 Z" fill="#DCE8F2" ${LINE}/>` +
        '<ellipse cx="100" cy="99" rx="23" ry="15" fill="#F7FBFF"/>';
      head =
        `${eyes(88, 112, 65)}${cheeks(79, 121, 74)}` +
        `<ellipse cx="100" cy="78" rx="15" ry="10" fill="#fff" ${LINE}/>` +
        `<ellipse cx="100" cy="73" rx="4.5" ry="3" fill="${INK}"/>` +
        `<path d="M100 76 v4 M94 81 q3 3 6 -1 q3 4 6 1" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>` +
        `<path d="M84 76 l-14 -3 M84 81 l-13 3 M116 76 l14 -3 M116 81 l13 3" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>` +
        `<g class="ikf-only-break"><circle cx="100" cy="34" r="10" fill="#FF9E44" ${LINE}/><path d="M100 24 q8 -8 13 -2 q-7 6 -13 2 z" fill="#86C64E" stroke="${INK}" stroke-width="1.8"/></g>`;
      hands =
        `<g class="ikf-m-hand-l" ${origin(72, 92)}><path d="M72 90 C58 94 52 106 62 108 C72 110 82 104 84 99 Z" fill="#C9DCEB" ${LINE}/></g>` +
        `<g class="ikf-m-hand-r" ${origin(128, 92)}><path d="M128 90 C142 94 148 106 138 108 C128 110 118 104 116 99 Z" fill="#C9DCEB" ${LINE}/>${pencil(116, 102)}</g>`;
    } else if (key === 'swan') {
      body =
        `<path d="M70 96 C70 74 130 72 138 90 L152 80 C154 104 134 112 104 112 C82 112 70 108 70 96 Z" fill="#fff" ${LINE}/>`;
      head =
        `<path d="M90 96 C72 82 100 70 92 48" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>` +
        '<path d="M90 96 C72 82 100 70 92 48" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>' +
        `<circle cx="92" cy="44" r="18" fill="#fff" ${LINE}/>` +
        `${eyes(84, 100, 41)}${cheeks(78, 106, 49)}` +
        `<path d="M86 49 Q92 46 98 49 L92 61 Z" fill="#FF9E44" ${LINE}/>` +
        `<g class="ikf-glasses" fill="none" stroke="#6b4a9e" stroke-width="1.8"><circle cx="84" cy="41" r="7"/><circle cx="100" cy="41" r="7"/><path d="M91 41 h2"/></g>`;
      hands =
        `<g class="ikf-m-hand-l" ${origin(88, 88)}><path d="M90 86 C66 82 56 100 72 108 C80 104 90 102 94 96 Z" fill="#F1F4FF" ${LINE}/></g>` +
        `<g class="ikf-m-hand-r" ${origin(116, 88)}><path d="M112 86 C138 80 150 100 130 108 C122 104 114 102 108 96 Z" fill="#F1F4FF" ${LINE}/>${pencil(108, 100)}</g>`;
      rest = `<g class="ikf-only-break"><g class="ikf-sip" ${origin(100, 74)}>${cup(112, 66)}</g></g>`;
    } else {
      body = `<ellipse cx="100" cy="95" rx="30" ry="23" fill="#FFF8F0" ${LINE}/>`;
      head =
        `<g class="ikf-m-ear-l" ${origin(88, 44)}><ellipse cx="85" cy="28" rx="8.5" ry="21" transform="rotate(-9 85 28)" fill="#FFF8F0" ${LINE}/><ellipse cx="85" cy="29" rx="3.6" ry="14" transform="rotate(-9 85 29)" fill="#ffc2d4"/></g>` +
        `<g class="ikf-m-ear-r" ${origin(112, 44)}><ellipse cx="115" cy="28" rx="8.5" ry="21" transform="rotate(9 115 28)" fill="#FFF8F0" ${LINE}/><ellipse cx="115" cy="29" rx="3.6" ry="14" transform="rotate(9 115 29)" fill="#ffc2d4"/></g>` +
        `<circle cx="100" cy="64" r="26" fill="#FFF8F0" ${LINE}/>` +
        `${eyes(90, 110, 62)}${cheeks(82, 118, 71)}` +
        `<path d="M97 69 h6 l-3 3.5 z" fill="#ff7eb3"/>` +
        `<path d="M94 75 q3 3.5 6 0 q3 3.5 6 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;
      hands =
        `<g class="ikf-m-hand-l" ${origin(80, 100)}><ellipse cx="80" cy="102" rx="10" ry="7" fill="#FFF8F0" ${LINE}/></g>` +
        `<g class="ikf-m-hand-r" ${origin(120, 100)}><ellipse cx="120" cy="102" rx="10" ry="7" fill="#FFF8F0" ${LINE}/>${pencil(113, 101)}</g>`;
      rest =
        `<g class="ikf-only-break"><path d="M66 114 C64 86 80 80 100 86 C120 80 136 86 134 114 Z" fill="#ffc2d4" ${LINE}/>` +
        '<circle cx="78" cy="100" r="3" fill="#fff"/><circle cx="122" cy="98" r="3" fill="#fff"/><circle cx="88" cy="108" r="2.5" fill="#fff"/><circle cx="113" cy="109" r="2.5" fill="#fff"/>' +
        `${cup(100, 89)}</g>`;
    }

    return (
      `<svg class="ikf-mascot-svg" data-mascot="${key}" viewBox="0 0 200 134" role="button" tabindex="0" focusable="true" aria-label="Chọc nhẹ ${MASCOTS[key].label}">` +
        // Đèn bàn (chỉ hiện khi cày đêm)
        `<g class="ikf-lamp"><polygon points="30,48 55,38 108,112 22,112" fill="#FFE27A" opacity="0.55"/>` +
        `<path d="M16 108 L12 70 L32 42" fill="none" ${LINE}/><path d="M24 40 L47 29 L57 46 L32 57 Z" fill="#FFB84D" ${LINE}/>` +
        `<rect x="7" y="106" width="18" height="6" rx="2" fill="#FFB84D" ${LINE}/></g>` +
        // Nhân vật
        `<g class="ikf-m-char" ${origin(100, 110)}>${body}<g class="ikf-m-head" ${origin(100, 90)}>${head}</g></g>` +
        // Bàn học
        `<rect x="24" y="110" width="152" height="10" rx="5" fill="#C99064" ${LINE}/>` +
        `<path d="M40 121 v11 M160 121 v11" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` +
        '<ellipse class="ikf-lamp-pool" cx="62" cy="111" rx="36" ry="3.5" fill="#FFE58A"/>' +
        `<g class="ikf-book"><path d="M100 103 Q88 97 79 102 L79 111 L100 111 L121 111 L121 102 Q112 97 100 103 Z" fill="#fff" ${LINE}/><path d="M100 103 v8" stroke="${INK}" stroke-width="1.5"/></g>` +
        // Tay / cánh / vây đặt trên mặt bàn
        `<g class="ikf-m-char" ${origin(100, 110)}>${hands}${rest}</g>` +
        // Chậu cà rốt lớn dần theo chặng
        `<g class="ikf-p-sprout" ${origin(44, 98)}><path d="M44 98 v-9" stroke="#3f8f5f" stroke-width="2.5" stroke-linecap="round"/><path d="M44 91 q-9 -1 -9 -8 q9 0 9 8 q0 -8 9 -8 q0 7 -9 8 z" fill="#8fd694" stroke="${INK}" stroke-width="1.5"/></g>` +
        `<g class="ikf-p-leaves" ${origin(44, 98)}><path d="M44 98 q-18 -8 -14 -24 q14 6 14 24 q-4 -22 4 -32 q10 14 -4 32 q4 -18 18 -20 q0 16 -18 20 z" fill="#63b96f" ${LINE}/></g>` +
        `<g class="ikf-p-carrot" ${origin(44, 99)}><path d="M36 100 Q36 85 44 85 Q52 85 52 100 Z" fill="#FF9E44" ${LINE}/><path d="M39 92 h5 M45 96 h5" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/></g>` +
        `<path d="M32 98 h24 l-3 13 h-18 z" fill="#E38B5B" ${LINE}/>` +
        // Cốc trà + bút đặt tạm
        `<g class="ikf-mug">${cup(156, 95)}</g>` +
        `<g class="ikf-rest-pencil"><path d="M122 107 l20 0 l6 2.5 l-6 2.5 l-20 0 z" fill="#FFD447" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></g>` +
        // Hiệu ứng theo chặng
        `<g class="ikf-fx ikf-fx-steam" fill="none" stroke="#9aa7b8" stroke-width="2.5" stroke-linecap="round"><path class="ikf-steam-a" d="M152 90 q-5 -6 0 -12 q5 -6 0 -12"/><path class="ikf-steam-b" d="M161 90 q5 -6 0 -12 q-5 -6 0 -12"/></g>` +
        '<g class="ikf-fx ikf-fx-idea"><text x="146" y="50" font-size="18">✨</text></g>' +
        `<g class="ikf-fx ikf-fx-sweat"><path d="M133 46 q7 10 0 13 q-7 -3 0 -13 z" fill="#8fd3ff" stroke="${INK}" stroke-width="1.5"/></g>` +
        `<g class="ikf-fx ikf-fx-halo">${star(62, 34, 'ikf-star-a')}${star(138, 26, 'ikf-star-b')}${star(150, 58, 'ikf-star-c')}</g>` +
        '<g class="ikf-fx ikf-fx-zzz" font-weight="900" fill="#6b4a9e"><text class="ikf-z-a" x="132" y="54" font-size="12">z</text><text class="ikf-z-b" x="142" y="42" font-size="15">Z</text><text class="ikf-z-c" x="154" y="28" font-size="18">Z</text></g>' +
      '</svg>'
    );
  };

  /* ========================================================================
     TÍNH NĂNG 2: ĐỒNG HỒ "NGỒI CÀY CÙNG THỎ" - BẢN VƯỜN CÀ RỐT
     - Vòng tròn tiến độ + sân khấu 5 chặng kể chuyện (data-stage / data-state)
     - Linh vật SVG theo activeMascot: Thỏ / Hải Cẩu / Thiên Nga, chọc nhẹ được
     - Cảnh theo giờ thật + Nắng / Mưa / Hoa / Tĩnh
     - Tự chuyển sang giờ nghỉ (5 phút, nghỉ dài 15 phút sau mỗi 4 hiệp)
     - Đếm giờ theo mốc thời gian thật nên không bị lệch khi tab bị ẩn
     - Nhớ trạng thái khi tải lại trang, có chuỗi ngày + vườn cà rốt hôm nay
     ======================================================================== */
  const initFocusTimer = () => {
    const RING_LEN = 2 * Math.PI * 52; // chu vi vòng tròn r=52
    const SCENES = ['auto', 'sun', 'rain', 'petal'];
    const CELEBRATE_MS = 3500;

    // {name} được thay bằng tên linh vật lúc hiển thị
    const FOCUS_MILESTONES = [
      { at: 0, text: '{name} ngồi cạnh bạn rồi, mình bắt đầu thôi!' },
      { at: 25, text: 'Qua 1/4 chặng rồi, đà đang đẹp đó!' },
      { at: 50, text: 'Nửa đường rồi! Cà rốt đang lên lá xanh um 🌿' },
      { at: 75, text: 'Còn chút xíu thôi, {name} tin bạn làm được!' },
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

    const loadPrefs = () => {
      const raw = safeLoad(STORAGE_KEYS.focusPrefs, null) || {};
      return {
        scene: SCENES.indexOf(raw.scene) >= 0 ? raw.scene : 'auto',
        calm: !!raw.calm
      };
    };
    let prefs = loadPrefs();

    let timerId = null;
    let lastMilestone = -1;
    let celebrating = false;
    let celebrateTimer = null;
    let lastPlant = '';
    let lastGardenKey = null;
    let mascotKey = '';
    let baseMsg = 'Chọn thời gian rồi mình vô việc nhẹ nhàng nha!';
    let pokeTimer = null;
    let pokeAnimTimer = null;
    let pokeCount = 0;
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

    // --- Hạt nền (tạo 1 lần duy nhất) ---
    const makeParticles = (list) => list.map((p) => `<i style="${p}"></i>`).join('');
    const starHtml = makeParticles(
      [[8, 22, 0], [18, 68, -1.2], [30, 12, -2.4], [44, 40, -0.6], [52, 80, -1.8], [63, 18, -3], [72, 56, -0.9], [84, 30, -2.1], [92, 72, -1.5], [6, 52, -2.7]]
        .map((s) => `left:${s[0]}%;top:${s[1]}px;animation-delay:${s[2]}s`)
    );
    const rainHtml = makeParticles(
      [[12, 0], [24, -0.9], [36, -0.4], [48, -1.3], [58, -0.2], [68, -1.1], [78, -0.6], [88, -1.45], [97, -0.8], [106, -0.3]]
        .map((r) => `left:${r[0]}%;animation-delay:${r[1]}s`)
    );
    const petalHtml = makeParticles(
      [[8, 0], [23, -5.5], [39, -2], [55, -7.5], [70, -3.5], [83, -6.5], [94, -1]]
        .map((p) => `left:${p[0]}%;animation-delay:${p[1]}s`)
    );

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
          <h3 class="ikf-title" id="ikf-ft-title">🥕 Vườn cà rốt cùng Bé Thỏ</h3>
          <button type="button" class="ikf-close" id="ikf-ft-close" aria-label="Đóng">✕</button>
        </div>

        <div class="ikf-ft-body">
          <div class="ikf-stage" id="ikf-ft-stage" data-mode="focus" data-state="idle" data-stage="idle" data-time="day" data-weather="sun">
            <div class="ikf-layer ikf-sky ikf-sky-day" aria-hidden="true"></div>
            <div class="ikf-layer ikf-sky ikf-sky-dusk" aria-hidden="true"></div>
            <div class="ikf-layer ikf-sky ikf-sky-night" aria-hidden="true"></div>
            <div class="ikf-layer ikf-sky ikf-sky-rain" aria-hidden="true"></div>
            <div class="ikf-layer ikf-sky ikf-sky-break" aria-hidden="true"></div>
            <div class="ikf-layer ikf-weather" aria-hidden="true">
              <span class="ikf-cloud ikf-cloud-a">☁️</span>
              <span class="ikf-cloud ikf-cloud-b">☁️</span>
              <div class="ikf-layer ikf-wx-stars">${starHtml}</div>
              <div class="ikf-layer ikf-wx-rain">${rainHtml}</div>
              <div class="ikf-layer ikf-wx-petal">${petalHtml}</div>
            </div>

            <div class="ikf-scene-bar" id="ikf-ft-scenes" role="group" aria-label="Đổi cảnh sân khấu">
              <button type="button" class="ikf-scene-btn" data-scene="auto">🕒 Tự động</button>
              <button type="button" class="ikf-scene-btn" data-scene="sun">🌤️ Nắng</button>
              <button type="button" class="ikf-scene-btn" data-scene="rain">🌧️ Mưa</button>
              <button type="button" class="ikf-scene-btn" data-scene="petal">🌸 Hoa</button>
              <button type="button" class="ikf-scene-btn" data-calm="1">🧘 Tĩnh</button>
            </div>

            <div class="ikf-scene-row">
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
              <div class="ikf-mascot" id="ikf-ft-mascot">
                <div class="ikf-mascot-art" id="ikf-ft-art"></div>
                <span class="ikf-heart" id="ikf-ft-heart" aria-hidden="true">💗</span>
              </div>
            </div>
            <div class="ikf-bubble" id="ikf-ft-msg" aria-live="polite"></div>
          </div>

          <div class="ikf-ft-side">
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
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const titleEl = overlay.querySelector('#ikf-ft-title');
    const stageEl = overlay.querySelector('#ikf-ft-stage');
    const scenesEl = overlay.querySelector('#ikf-ft-scenes');
    const ringEl = overlay.querySelector('#ikf-ft-ring');
    const mascotEl = overlay.querySelector('#ikf-ft-mascot');
    const artEl = overlay.querySelector('#ikf-ft-art');
    const heartEl = overlay.querySelector('#ikf-ft-heart');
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

    // --- Lời thoại ---
    const mascotInfo = () => MASCOTS[mascotKey] || MASCOTS.bunny;

    const paintMsg = (text) => {
      msgEl.textContent = text.replace(/\{name\}/g, mascotInfo().name);
      msgEl.classList.remove('ikf-pop');
      void msgEl.offsetWidth; // ép reflow để chạy lại animation
      msgEl.classList.add('ikf-pop');
    };

    const setMsg = (text) => {
      clearTimeout(pokeTimer); // lời mới thay luôn lời chọc đang hiện
      baseMsg = text;
      paintMsg(text);
    };

    // --- Linh vật: chỉ dựng lại SVG khi activeMascot thực sự đổi ---
    const syncMascot = () => {
      const key = readActiveMascot();
      if (key === mascotKey) return false;
      mascotKey = key;
      artEl.innerHTML = buildMascotSvg(key);
      titleEl.textContent = `🥕 Vườn cà rốt cùng ${MASCOTS[key].full}`;
      paintMsg(baseMsg);
      return true;
    };

    // --- Cảnh nền (không gọi trong tick) ---
    const getTimeSlot = () => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 16) return 'day';
      if (hour >= 16 && hour < 19) return 'dusk';
      return 'night';
    };

    const applyScene = () => {
      const time = prefs.scene === 'sun' ? 'day' : getTimeSlot();
      let weather = prefs.scene;
      if (weather === 'auto') weather = time === 'day' ? 'sun' : 'clear';
      stageEl.dataset.time = time;
      stageEl.dataset.weather = weather;
      stageEl.classList.toggle('ikf-calm', prefs.calm);
      scenesEl.querySelectorAll('.ikf-scene-btn').forEach((b) => {
        const active = b.dataset.calm ? prefs.calm : b.dataset.scene === prefs.scene;
        b.classList.toggle('ikf-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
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
      const growIcon = showGrowing ? (progressPct >= 50 ? '🌿' : '🌱') : '';

      // Chỉ vẽ lại vườn khi có thay đổi, để cà rốt không nhấp nháy mỗi 500ms
      const gardenKey = `${today.sessions}|${growIcon}`;
      if (gardenKey !== lastGardenKey) {
        lastGardenKey = gardenKey;
        let html = '';
        for (let i = 0; i < carrots; i += 1) html += '<span>🥕</span>';
        if (today.sessions > MAX_SHOW) html += `<span class="ikf-garden-more">+${today.sessions - MAX_SHOW}</span>`;
        if (growIcon) html += `<span>${growIcon}</span>`;
        if (!html) html = '<span class="ikf-garden-empty">Chưa có cà rốt nào, làm 1 hiệp để gieo hạt nha!</span>';
        gardenEl.innerHTML = html;
      }

      const streakText = streak > 0 ? ` · 🔥 chuỗi ${streak} ngày` : '';
      statsEl.textContent = `Hôm nay: ${today.sessions} hiệp (${today.minutes} phút)${streakText}`;
    };

    const plantForProgress = (pct) => {
      if (state.mode === 'break') return '🍵';
      if (pct >= 90) return '🥕';
      if (pct >= 50) return '🌿';
      return '🌱';
    };

    const stageForProgress = (pct) => {
      if (pct >= 85) return 's4';
      if (pct >= 60) return 's3';
      if (pct >= 25) return 's2';
      return 's1';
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

      // Trạng thái + chặng của sân khấu
      let visual = 'idle';
      let stage = 'idle';
      if (celebrating) {
        visual = 'done';
        stage = 's4';
      } else if (state.running && state.mode === 'focus') {
        visual = 'work';
        stage = stageForProgress(pct);
      } else if (state.running) {
        visual = 'break';
      } else if (isPaused()) {
        visual = 'pause';
        if (state.mode === 'focus') stage = stageForProgress(pct);
      } else if (state.mode === 'break') {
        visual = 'break';
      }
      stageEl.dataset.state = visual;
      stageEl.dataset.stage = stage;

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
        fab.textContent = `${mascotInfo().emoji}${state.mode === 'focus' ? '✍️' : '💤'} ${timeText}`;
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
      } catch (err) {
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
        if (!prefs.calm) burstConfetti();
        const breakMin = state.cycle % 4 === 0 ? CONFIG.longBreakMin : CONFIG.shortBreakMin;
        const taskName = taskInput.value.trim();

        window.dispatchEvent(new CustomEvent('inkday:focus-complete', {
          detail: { minutes: mins, task: taskName }
        }));

        switchMode('break', breakMin);
        setCelebrate(CELEBRATE_MS);
        setMsg(`Xong ${mins} phút rồi, thu hoạch được 1 cà rốt 🥕! Nghỉ ${breakMin} phút cho đã nha.`);
        showToast(`🎉 Hoàn thành ${mins} phút tập trung cùng ${mascotInfo().full}!`);
        notifyDone('InkDay · Xong 1 hiệp! 🥕', `Bạn vừa tập trung ${mins} phút. Nghỉ ${breakMin} phút nhé.`);
      } else {
        playSoftChime('down');
        switchMode('focus', state.focusMin);
        setMsg('Hết giờ nghỉ rồi! Sẵn sàng cho hiệp mới chưa bạn ơi?');
        showToast('☕ Hết giờ nghỉ — vào hiệp mới nhé!');
        notifyDone('InkDay · Hết giờ nghỉ', `Quay lại làm hiệp mới cùng ${mascotInfo().name} nào!`);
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
        setMsg('Suỵt... Đừng lướt điện thoại nha, {name} đang ngồi làm chung nè!');
        // Xin quyền thông báo 1 lần, để báo khi hết giờ lúc đang ở tab khác
        try {
          if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().catch(() => {});
          }
        } catch (err) {
          // Bỏ qua
        }
      }
      // Focus: giữ câu "Suỵt..."; giờ nghỉ: cho hiện lời nhắc nghỉ theo chặng
      lastMilestone = state.mode === 'focus' ? 0 : -1;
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

    // --- Chọc nhẹ linh vật (KHÔNG đụng tới bộ đếm) ---
    const getPokeLine = () => {
      const rem = getRemaining();
      const left = rem < 60 ? 'chưa đầy 1 phút' : `khoảng ${Math.ceil(rem / 60)} phút`;
      let lines;
      if (celebrating) {
        lines = ['Yeahh, thu hoạch được cà rốt rồi nè! 🥕'];
      } else if (state.running && state.mode === 'focus') {
        lines = [
          `Ơ kìa, đang học mà! Còn ${left} nữa thôi, quay lại nha ✍️`,
          `{name} thấy bạn rồi nha 👀 Còn ${left}, tập trung tiếp nào!`
        ];
      } else if (state.running) {
        lines = [
          `Đang giờ nghỉ đó, còn ${left}. Nghỉ cho trọn rồi cày tiếp nha ☕`,
          `Suỵt, {name} đang chợp mắt. Bạn cũng rời màn hình đi, còn ${left} 💤`
        ];
      } else if (isPaused()) {
        lines = [`Đang tạm dừng nè, còn ${left}. Sẵn sàng thì bấm chạy tiếp nha.`];
      } else if (state.mode === 'break') {
        lines = ['Tới giờ nghỉ rồi, bấm "Bắt đầu nghỉ" rồi thư giãn nha ☕'];
      } else {
        lines = ['{name} chờ sẵn rồi nè, bấm "Bắt đầu cày" đi!'];
      }
      return lines[pokeCount % lines.length];
    };

    const poke = () => {
      pokeCount += 1;
      heartEl.textContent = pokeCount % 2 ? '💗' : '⭐';
      mascotEl.classList.remove('ikf-poked');
      void mascotEl.offsetWidth;
      mascotEl.classList.add('ikf-poked');
      clearTimeout(pokeAnimTimer);
      pokeAnimTimer = setTimeout(() => mascotEl.classList.remove('ikf-poked'), 650);

      paintMsg(getPokeLine());
      clearTimeout(pokeTimer);
      pokeTimer = setTimeout(() => paintMsg(baseMsg), 4000);
    };

    mascotEl.addEventListener('click', (e) => {
      if (e.target.closest('.ikf-mascot-svg')) poke();
    });
    mascotEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) poke();
    });

    scenesEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.ikf-scene-btn');
      if (!btn) return;
      if (btn.dataset.calm) prefs.calm = !prefs.calm;
      else prefs.scene = btn.dataset.scene;
      safeSave(STORAGE_KEYS.focusPrefs, { scene: prefs.scene, calm: prefs.calm });
      applyScene();
    });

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

    fab.addEventListener('click', () => {
      syncMascot();
      applyScene();
      render();
      openOverlay(overlay);
    });
    bindOverlayDismiss(overlay, overlay.querySelector('#ikf-ft-close'));

    // Quay lại tab thì cập nhật ngay (trình duyệt hay làm chậm timer ở tab nền)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      applyScene();
      tick();
    });

    // Modal mở lâu qua mốc 16:00 / 19:00 thì đổi cảnh theo
    setInterval(() => {
      if (!document.hidden && overlay.classList.contains('ikf-open')) applyScene();
    }, 60 * 1000);

    // Đồng bộ thống kê + lựa chọn cảnh nếu mở nhiều tab
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEYS.focus) render();
      if (e.key === STORAGE_KEYS.focusPrefs) {
        prefs = loadPrefs();
        applyScene();
      }
    });

    syncMascot();
    applyScene();

    // Khôi phục sau khi tải lại trang
    if (state.running) {
      if (getRemaining() <= 0) {
        completePhase();
      } else {
        startInterval();
        render();
        setMsg('{name} vẫn ngồi đây đợi bạn nè, mình cày tiếp thôi!');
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
    // Gắn cờ tab ẩn để CSS tạm dừng hoạt ảnh
    const syncHidden = () => document.body.classList.toggle('ikf-hidden', document.hidden);
    document.addEventListener('visibilitychange', syncHidden);
    syncHidden();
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
