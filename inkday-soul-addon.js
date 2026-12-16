/* ============================================================================
   INKDAY SOUL ADD-ON v1.0 (inkday-soul-addon.js — "SỔ CÓ HỒN" 8 TRONG 1)
   Gắn gọn duy nhất 1 nút "📖 Sổ Có Hồn" vào khay Tiện ích (ui-tidy-addon.js),
   KHÔNG che lịch, KHÔNG cấn đường băng Chibi, đồng bộ 100% Vẽ tay & Pixel 100%!
   Gồm trọn bộ 8 tính năng đã chốt:
     1. 💬 Group Chat nói xấu sau lưng của 3 Linh vật (có hiệu ứng bị bắt quả tang & thu hồi!)
     2. 📰 Nhật Báo Lá Cải InkDay Weekly (tự đọc dữ liệu thật + Xuất ảnh PNG khoe Story)
     3. 🧾 Máy In Hóa Đơn Cuối Ngày "Tính Tiền Nhân Phẩm" (chạy giấy + xé rẹt + Xuất PNG)
     4. 📮 Bưu Thiếp Linh Vật Trốn Nhà Đi Bụi (8 địa điểm tự vẽ Canvas + Album + Xuất PNG)
     5. 🖍️ Bút Dạ Quang tô trực tiếp ô Lịch tháng + Giấy Sticky Note lật góc & Mực tàng hình
     6. ⭐ Hũ Sao Giấy Gấp Tay vật lý 2D (nghiêng điện thoại / lắc / bấm gỡ sao đọc lại việc)
     7. 🔺 Gấp Giấy Đông - Tây - Nam - Bắc bốc việc chưa làm & bốc kèo tự thưởng
     8. 🛂 Hộ Chiếu Thời Gian & Đóng Mộc Xuất Nhập Cảnh (*CỘP!* theo mùa, tháng & thành tích)
   Chuẩn ES2017 sạch 100% cho Safari iOS, chống nạp trùng, 100% offline/localStorage.
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_SOUL_V1_LOADED__) return;
  window.__INKDAY_SOUL_V1_LOADED__ = true;

  var STORAGE_KEY = 'inkday_soul_v1';
  var DATA_VERSION = 1;

  /* --------------------------------------------------------------------------
     1. HÀM TIỆN ÍCH AN TOÀN (KHÔNG BAO GIỜ CRASH DÙ THIẾU HÀM NGOÀI)
     -------------------------------------------------------------------------- */
  function safeToast(msg) {
    try {
      if (typeof window.showToast === 'function') window.showToast(msg);
      else if (typeof showToast === 'function') showToast(msg);
    } catch (_) {}
  }

  function safePlaySound(kind) {
    try {
      if (typeof window.playSound === 'function') window.playSound(kind);
      else if (typeof playSound === 'function') playSound(kind);
    } catch (_) {}
  }

  function safeVibrate(pat) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pat);
    } catch (_) {}
  }

  function escHtml(str) {
    return String(str === null || typeof str === 'undefined' ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function formatDateKeySafe(dt) {
    var d = dt instanceof Date ? dt : new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function getSelectedDateSafe() {
    try {
      if (typeof selectedDate !== 'undefined' && selectedDate) return selectedDate;
      if (window.selectedDate) return window.selectedDate;
    } catch (_) {}
    return formatDateKeySafe(new Date());
  }

  function formatVnDate(ymd) {
    if (typeof ymd !== 'string') return '';
    var p = ymd.split('-');
    if (p.length !== 3) return ymd;
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function getHostState() {
    try {
      if (typeof state !== 'undefined' && state && typeof state === 'object') return state;
      if (window.state && typeof window.state === 'object') return window.state;
    } catch (_) {}
    return { tasks: [], coins: 0, maxStreak: 0, activeMascot: 'bunny', energyByDate: {}, weatherByDate: {} };
  }

  function isPixelMode() {
    return document.documentElement.classList.contains('px-mode');
  }

  function getCurrentSeasonKey() {
    var s = document.documentElement.getAttribute('data-season');
    if (s === 'spring' || s === 'summer' || s === 'autumn' || s === 'winter') return s;
    var m = new Date().getMonth() + 1;
    if (m >= 2 && m <= 4) return 'spring';
    if (m >= 5 && m <= 7) return 'summer';
    if (m >= 8 && m <= 10) return 'autumn';
    return 'winter';
  }

  function pickOne(arr) {
    if (!Array.isArray(arr) || !arr.length) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /* --------------------------------------------------------------------------
     2. WEB AUDIO API — ÂM THANH CƠ HỌC CỰC ĐÃ (MÁY IN, XÉ GIẤY, ĐÓNG MỘC, SAO)
     -------------------------------------------------------------------------- */
  var soulAudioCtx = null;

  function getAudioCtx() {
    try {
      var st = getHostState();
      if (st && st.soundOn === false) return null;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!soulAudioCtx) soulAudioCtx = new AC();
      if (soulAudioCtx.state === 'suspended') soulAudioCtx.resume();
      return soulAudioCtx;
    } catch (_) {
      return null;
    }
  }

  function playSoulSfx(kind) {
    var ac = getAudioCtx();
    if (!ac) return;
    try {
      var now = ac.currentTime;
      var tone = function (freq, delay, dur, type, vol, toFreq) {
        var osc = ac.createOscillator();
        var g = ac.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        if (toFreq) osc.frequency.exponentialRampToValueAtTime(toFreq, now + delay + dur);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(vol || 0.04, now + delay + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };
      var noise = function (delay, dur, freq, vol, q) {
        var len = Math.max(1, Math.floor(ac.sampleRate * dur));
        var buf = ac.createBuffer(1, len, ac.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        var src = ac.createBufferSource();
        src.buffer = buf;
        var flt = ac.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.setValueAtTime(freq || 1500, now + delay);
        flt.Q.setValueAtTime(q || 1.2, now + delay);
        var g = ac.createGain();
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(vol || 0.04, now + delay + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        src.connect(flt);
        flt.connect(g);
        g.connect(ac.destination);
        src.start(now + delay);
      };

      if (kind === 'print') {
        for (var i = 0; i < 8; i++) {
          noise(i * 0.075, 0.04, 2200 + (i % 3) * 400, 0.032, 3.0);
          tone(420 + (i % 2) * 90, i * 0.075, 0.035, 'square', 0.014);
        }
      } else if (kind === 'tear') {
        noise(0, 0.24, 3200, 0.065, 1.4);
        noise(0.06, 0.16, 4800, 0.045, 2.0);
      } else if (kind === 'stamp') {
        tone(140, 0, 0.13, 'triangle', 0.085, 52);
        noise(0, 0.07, 900, 0.055, 1.0);
      } else if (kind === 'fold') {
        noise(0, 0.08, 2400, 0.035, 2.2);
        tone(560, 0.01, 0.07, 'sine', 0.025, 720);
      } else if (kind === 'chat') {
        tone(680, 0, 0.09, 'sine', 0.035, 920);
      } else if (kind === 'clink') {
        tone(1480 + Math.random() * 420, 0, 0.11, 'sine', 0.025, 1980);
      } else if (kind === 'reveal') {
        tone(523, 0, 0.12, 'triangle', 0.04);
        tone(659, 0.09, 0.12, 'triangle', 0.04);
        tone(784, 0.18, 0.18, 'triangle', 0.05);
      }
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
     3. LƯU TRỮ DỮ LIỆU ĐỘC LẬP (inkday_soul_v1)
     -------------------------------------------------------------------------- */
  function createDefaultSoulData() {
    return {
      version: DATA_VERSION,
      lastVisitTs: Date.now(),
      chatUnread: 1,
      chatLastDay: '',
      chatLog: [],
      highlights: {},        // { 'YYYY-MM-DD': 'pink'|'mint'|'yellow'|'lavender'|'sky' }
      stickyNotes: [
        { id: 'sn-welcome', text: 'Uống nước + vươn vai đi nè, đừng gù lưng nha!', color: 'yellow', secret: false, createdAt: formatDateKeySafe(new Date()) }
      ],
      receipts: [],          // Saved receipts
      postcards: [],         // Collected postcards
      unreadPostcards: 0,
      stampedVisas: ['visa-arrival'],
      wardrobeVisitsToday: { date: '', count: 0 },
      postponeCountToday: { date: '', count: 0 }
    };
  }

  function loadSoulData() {
    var def = createDefaultSoulData();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return def;
      var out = createDefaultSoulData();
      out.lastVisitTs = Number(p.lastVisitTs) || Date.now();
      out.chatUnread = Math.max(0, Math.floor(Number(p.chatUnread) || 0));
      out.chatLastDay = typeof p.chatLastDay === 'string' ? p.chatLastDay : '';
      out.chatLog = Array.isArray(p.chatLog) ? p.chatLog.slice(-40) : [];
      out.highlights = (p.highlights && typeof p.highlights === 'object') ? p.highlights : {};
      out.stickyNotes = Array.isArray(p.stickyNotes) ? p.stickyNotes.slice(0, 20) : def.stickyNotes;
      out.receipts = Array.isArray(p.receipts) ? p.receipts.slice(0, 15) : [];
      out.postcards = Array.isArray(p.postcards) ? p.postcards.slice(0, 30) : [];
      out.unreadPostcards = Math.max(0, Math.floor(Number(p.unreadPostcards) || 0));
      out.stampedVisas = Array.isArray(p.stampedVisas) ? p.stampedVisas : ['visa-arrival'];
      if (out.stampedVisas.indexOf('visa-arrival') === -1) out.stampedVisas.unshift('visa-arrival');
      if (p.wardrobeVisitsToday && typeof p.wardrobeVisitsToday === 'object') out.wardrobeVisitsToday = p.wardrobeVisitsToday;
      if (p.postponeCountToday && typeof p.postponeCountToday === 'object') out.postponeCountToday = p.postponeCountToday;
      return out;
    } catch (_) {
      return def;
    }
  }

  var soul = loadSoulData();

  function saveSoulData() {
    try {
      soul.version = DATA_VERSION;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(soul));
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
     4. CSS TOÀN DIỆN (KHÔNG CẤN UI, ĐỒNG BỘ PIXEL & DARK THEME & SAFARI)
     -------------------------------------------------------------------------- */
  function injectSoulStyles() {
    if (document.getElementById('inkdaySoulStyles')) return;
    var css = document.createElement('style');
    css.id = 'inkdaySoulStyles';
    css.textContent = `
      /* Nút Sổ Có Hồn trong khay Tiện ích */
      #inkdayUtilityTray #soulDockBtn {
        background: linear-gradient(135deg, #FFE4F2, #FEF3C7) !important;
        color: #221A26 !important;
        position: relative !important;
      }
      #soulDockBtn .badge {
        display: none;
        margin-left: 3px;
        min-width: 16px;
        height: 16px;
        padding: 0 4px;
        border-radius: 99px;
        background: #EC2B7A;
        color: #FFFFFF;
        font-size: 10px;
        font-weight: 800;
        align-items: center;
        justify-content: center;
        border: 1.4px solid #221A26;
      }
      #soulDockBtn .badge.show {
        display: inline-flex;
      }

      /* Bút dạ quang tô trực tiếp lên ô ngày Lịch chính (không lệch bố cục) */
      .cal-cell.soul-hl-pink {
        background-image: linear-gradient(135deg, rgba(255, 168, 214, 0.42) 0%, rgba(255, 198, 229, 0.62) 100%) !important;
        box-shadow: inset 0 -3px 0 rgba(236, 43, 122, 0.55) !important;
      }
      .cal-cell.soul-hl-mint {
        background-image: linear-gradient(135deg, rgba(167, 243, 208, 0.48) 0%, rgba(110, 231, 183, 0.62) 100%) !important;
        box-shadow: inset 0 -3px 0 rgba(16, 185, 129, 0.55) !important;
      }
      .cal-cell.soul-hl-yellow {
        background-image: linear-gradient(135deg, rgba(254, 240, 138, 0.52) 0%, rgba(253, 224, 71, 0.68) 100%) !important;
        box-shadow: inset 0 -3px 0 rgba(234, 179, 8, 0.6) !important;
      }
      .cal-cell.soul-hl-lavender {
        background-image: linear-gradient(135deg, rgba(221, 214, 254, 0.52) 0%, rgba(196, 181, 253, 0.68) 100%) !important;
        box-shadow: inset 0 -3px 0 rgba(139, 92, 246, 0.55) !important;
      }
      .cal-cell.soul-hl-sky {
        background-image: linear-gradient(135deg, rgba(186, 230, 253, 0.52) 0%, rgba(125, 211, 252, 0.68) 100%) !important;
        box-shadow: inset 0 -3px 0 rgba(14, 165, 233, 0.55) !important;
      }

      /* Thanh công cụ nổi siêu mảnh khi bật chế độ "Tô trực tiếp trên Lịch" */
      #soulPaintBar {
        position: fixed;
        top: calc(56px + env(safe-area-inset-top));
        left: 50%;
        transform: translateX(-50%);
        z-index: 10040;
        display: none;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        justify-content: center;
        max-width: calc(100vw - 20px);
        padding: 7px 12px;
        background: var(--surface, #FFFDF7);
        color: var(--ink, #221A26);
        border: 2.4px solid var(--ink, #221A26);
        border-radius: 999px;
        box-shadow: 4px 4px 0px var(--shadow-color, #221A26);
        font-family: var(--font-hand, sans-serif);
        font-size: 12px;
        font-weight: 800;
      }
      #soulPaintBar.open { display: inline-flex; }
      .soul-swatch {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid #221A26;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        padding: 0;
      }
      .soul-swatch.active {
        transform: scale(1.18);
        box-shadow: 0 0 0 2px #FFFFFF, 0 0 0 4px #EC2B7A;
      }

      /* === MODAL TRUNG TÂM "SỔ CÓ HỒN" === */
      #inkSoulModal, #inkSoulModal * {
        box-sizing: border-box;
      }
      #inkSoulModal {
        position: fixed;
        inset: 0;
        background: rgba(18, 14, 28, 0.58);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        z-index: 10058;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
      }
      #inkSoulModal.open {
        display: flex;
      }
      .soul-sheet {
        width: 100%;
        max-width: min(580px, calc(100vw - 18px));
        max-height: 89vh;
        max-height: 89dvh;
        display: flex;
        flex-direction: column;
        background: var(--surface, #FFFDF7);
        color: var(--ink, #221A26);
        border: 3px solid var(--ink, #221A26);
        border-radius: 22px;
        box-shadow: 6px 6px 0px var(--shadow-color, #221A26);
        overflow: hidden;
        font-family: var(--font-body, system-ui, sans-serif);
      }
      [data-theme="electric-tundra"] .soul-sheet {
        border-color: #00FFFF;
        box-shadow: 0 0 18px rgba(0, 255, 255, 0.25), 5px 5px 0px #00FFFF;
      }
      .soul-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 11px 14px 9px;
        border-bottom: 2px dashed var(--dot-color, rgba(34,26,38,0.22));
        flex-shrink: 0;
      }
      .soul-title {
        margin: 0;
        font-family: var(--font-hand, sans-serif);
        font-size: 17px;
        font-weight: 800;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .soul-close {
        width: 32px;
        height: 32px;
        border-radius: 10px;
        border: 2px solid var(--ink, #221A26);
        background: var(--accent-3, #FFB5C2);
        color: var(--badge-text, #221A26);
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 2px 2px 0px var(--shadow-color, #221A26);
      }

      /* Thanh 8 tab ngang cuộn mượt trên mobile */
      .soul-tabs {
        display: flex;
        gap: 6px;
        padding: 8px 12px;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        border-bottom: 2px solid var(--ink, #221A26);
        background: var(--surface-soft, #FFF2F8);
        flex-shrink: 0;
        scrollbar-width: none;
      }
      .soul-tabs::-webkit-scrollbar { display: none; }
      .soul-tab {
        flex: 0 0 auto;
        font-family: var(--font-hand, sans-serif);
        font-size: 12px;
        font-weight: 800;
        padding: 6px 10px;
        border-radius: 12px;
        border: 2px solid var(--ink, #221A26);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #221A26);
        cursor: pointer;
        white-space: nowrap;
        position: relative;
        transition: transform 0.12s ease;
      }
      .soul-tab:active { transform: scale(0.95); }
      .soul-tab.active {
        background: var(--accent-1, #EC2B7A);
        color: var(--btn-text, #FFFFFF);
        box-shadow: 2px 2px 0px var(--shadow-color, #221A26);
      }
      .soul-tab-dot {
        display: inline-block;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #EF4444;
        margin-left: 4px;
        vertical-align: middle;
      }

      .soul-body {
        padding: 12px 13px 16px;
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
        flex: 1 1 auto;
      }

      .soul-card {
        background: var(--surface-soft, #FFF6FA);
        border: 2px solid var(--ink, #221A26);
        border-radius: 16px;
        padding: 11px;
        margin-bottom: 10px;
      }
      .soul-btn {
        font-family: var(--font-hand, sans-serif);
        font-size: 12px;
        font-weight: 800;
        padding: 6px 11px;
        border-radius: 12px;
        border: 2px solid var(--ink, #221A26);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #221A26);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        box-shadow: 2px 2px 0px var(--shadow-color, #221A26);
      }
      .soul-btn:active { transform: translate(1.5px, 1.5px); box-shadow: none; }
      .soul-btn.primary {
        background: var(--accent-1, #EC2B7A);
        color: var(--btn-text, #FFFFFF);
      }
      .soul-btn.accent {
        background: var(--accent-3, #FEF08A);
        color: var(--badge-text, #221A26);
      }

      /* === 1. GROUP CHAT NÓI XẤU === */
      .soul-chat-box {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 310px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 10px;
        background: var(--surface, #FFFFFF);
        border: 2px solid var(--ink, #221A26);
        border-radius: 16px;
        margin-bottom: 9px;
      }
      .soul-msg {
        display: flex;
        gap: 8px;
        align-items: flex-end;
        animation: soulMsgPop 0.24s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .soul-msg.me { flex-direction: row-reverse; }
      @keyframes soulMsgPop {
        0% { opacity: 0; transform: translateY(6px) scale(0.96); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      .soul-ava {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 2px solid var(--ink, #221A26);
        background: var(--surface-soft, #FFF2F8);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        flex-shrink: 0;
      }
      .soul-bubble {
        max-width: 78%;
        padding: 7px 10px;
        border-radius: 14px 14px 14px 4px;
        border: 1.8px solid var(--ink, #221A26);
        background: var(--surface-soft, #FFF6FA);
        font-size: 12.5px;
        line-height: 1.38;
      }
      .soul-msg.me .soul-bubble {
        border-radius: 14px 14px 4px 14px;
        background: var(--accent-3, #FEF08A);
        color: var(--badge-text, #221A26);
      }
      .soul-bubble.recalled {
        font-style: italic;
        opacity: 0.72;
        border-style: dashed;
      }
      .soul-sender {
        font-family: var(--font-hand, sans-serif);
        font-size: 10.5px;
        font-weight: 800;
        color: var(--accent-1, #EC2B7A);
        margin-bottom: 2px;
      }
      .soul-typing {
        font-family: var(--font-hand, sans-serif);
        font-size: 11.5px;
        font-weight: 700;
        color: var(--ink-muted, #6E5D75);
        padding: 3px 6px;
      }

      /* === 2. NHẬT BÁO & 4. BƯU THIẾP CANVAS PREVIEW === */
      .soul-canvas-preview {
        display: block;
        width: 100%;
        max-width: 420px;
        height: auto;
        margin: 0 auto 10px;
        border: 2.4px solid var(--ink, #221A26);
        border-radius: 12px;
        box-shadow: 4px 4px 0px var(--shadow-color, #221A26);
        background: #FFFDF7;
      }

      /* === 3. MÁY IN HÓA ĐƠN === */
      .soul-printer-slot {
        height: 14px;
        background: #221A26;
        border-radius: 99px;
        margin: 0 auto;
        max-width: 310px;
        position: relative;
        z-index: 2;
      }
      .soul-receipt-wrap {
        max-width: 290px;
        margin: -6px auto 10px;
        overflow: hidden;
      }
      .soul-receipt-paper {
        background: #FFFDF7;
        color: #1F2937;
        border-left: 2px dashed #9CA3AF;
        border-right: 2px dashed #9CA3AF;
        border-bottom: 3px dotted #221A26;
        padding: 14px 13px 12px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11.5px;
        line-height: 1.45;
        box-shadow: 0 8px 18px rgba(0, 0, 0, 0.12);
        transform-origin: top center;
      }
      .soul-receipt-paper.printing {
        animation: soulPrintFeed 0.72s ease-out forwards;
      }
      .soul-receipt-paper.torn {
        animation: soulTearOff 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      }
      @keyframes soulPrintFeed {
        0% { transform: translateY(-92%); opacity: 0.4; }
        100% { transform: translateY(0); opacity: 1; }
      }
      @keyframes soulTearOff {
        0% { transform: translateY(0) rotate(0deg); }
        100% { transform: translateY(16px) rotate(-2.5deg); box-shadow: 5px 10px 0 rgba(34,26,38,0.22); }
      }
      .soul-rc-row {
        display: flex;
        justify-content: space-between;
        gap: 8px;
      }

      /* === 5. STICKY NOTE LẬT GÓC & MỰC TÀNG HÌNH === */
      .soul-notes-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin-top: 8px;
      }
      .soul-sticky {
        position: relative;
        padding: 16px 10px 10px;
        border: 2px solid #221A26;
        border-radius: 4px 4px 18px 4px;
        color: #221A26;
        font-family: var(--font-hand, sans-serif);
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.35;
        box-shadow: 3px 4px 0px rgba(34, 26, 38, 0.25);
        transform: rotate(-1.2deg);
        transition: transform 0.16s ease;
        min-height: 92px;
        word-break: break-word;
      }
      .soul-sticky:nth-child(even) { transform: rotate(1.1deg); }
      .soul-sticky:hover { transform: rotate(0deg) translateY(-2px); }
      .soul-sticky::before {
        content: "";
        position: absolute;
        top: -8px;
        left: 50%;
        transform: translateX(-50%) rotate(-2deg);
        width: 44px;
        height: 14px;
        background: rgba(255, 255, 255, 0.65);
        border: 1.4px solid rgba(34, 26, 38, 0.35);
      }
      .soul-sticky-yellow { background: #FEF08A; }
      .soul-sticky-pink   { background: #FBCFE8; }
      .soul-sticky-mint   { background: #A7F3D0; }
      .soul-sticky-sky    { background: #BAE6FD; }
      .soul-sticky-secret-text {
        filter: blur(5.5px);
        opacity: 0.35;
        transition: filter 0.2s ease, opacity 0.2s ease;
        user-select: none;
      }
      .soul-sticky.uv-revealed .soul-sticky-secret-text {
        filter: none;
        opacity: 1;
        color: #7E22CE;
        text-shadow: 0 0 8px rgba(192, 132, 252, 0.8);
      }

      /* === 6. HŨ SAO & 7. GẤP GIẤY === */
      .soul-interactive-canvas {
        display: block;
        margin: 0 auto 8px;
        border: 2.4px solid var(--ink, #221A26);
        border-radius: 18px;
        background: var(--surface, #FFFDF7);
        touch-action: none;
        cursor: pointer;
        max-width: 100%;
      }

      /* === 8. HỘ CHIẾU THỜI GIAN === */
      .soul-passport-cover {
        background: linear-gradient(145deg, #1E1B4B, #312E81);
        color: #FDE68A;
        border: 2.6px solid #FACC15;
        border-radius: 16px;
        padding: 12px 14px;
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        box-shadow: 4px 4px 0px rgba(34, 26, 38, 0.45);
      }
      .soul-visa-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
      }
      .soul-visa-slot {
        border: 2px dashed var(--ink, #221A26);
        border-radius: 14px;
        padding: 10px 8px;
        text-align: center;
        background: #FFFDF7;
        color: #221A26;
        min-height: 104px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        position: relative;
      }
      .soul-visa-stamp {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        border: 3px double currentColor;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-family: var(--font-hand, sans-serif);
        font-weight: 800;
        font-size: 10px;
        line-height: 1.15;
        padding: 4px;
        opacity: 0.92;
      }
      .soul-visa-stamp.slam {
        animation: soulStampSlam 0.34s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes soulStampSlam {
        0% { transform: scale(2.1) rotate(-24deg); opacity: 0; }
        70% { transform: scale(0.92) rotate(var(--rot, -8deg)); opacity: 1; }
        100% { transform: scale(1) rotate(var(--rot, -8deg)); opacity: 0.92; }
      }

      /* Album Bưu thiếp */
      .soul-pc-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .soul-pc-thumb {
        border: 2px solid var(--ink, #221A26);
        border-radius: 12px;
        padding: 7px;
        background: var(--surface, #FFFFFF);
        text-align: center;
        cursor: pointer;
        font-family: var(--font-hand, sans-serif);
        font-size: 11.5px;
        font-weight: 700;
      }

      /* Đồng bộ chế độ Pixel 8-bit */
      html.px-mode .soul-sheet,
      html.px-mode .soul-close,
      html.px-mode .soul-tab,
      html.px-mode .soul-card,
      html.px-mode .soul-btn,
      html.px-mode .soul-chat-box,
      html.px-mode .soul-bubble,
      html.px-mode .soul-canvas-preview,
      html.px-mode .soul-interactive-canvas,
      html.px-mode .soul-passport-cover,
      html.px-mode .soul-visa-slot,
      html.px-mode .soul-pc-thumb,
      html.px-mode #soulPaintBar {
        border-radius: 0 !important;
      }
      html.px-mode .soul-canvas-preview,
      html.px-mode .soul-interactive-canvas {
        image-rendering: pixelated;
      }
    `;
    document.head.appendChild(css);
  }

  /* --------------------------------------------------------------------------
     5. XUẤT ẢNH PNG AN TOÀN CHO CẢ LAPTOP & IPHONE SAFARI
     -------------------------------------------------------------------------- */
  function downloadCanvasPng(canvas, filename) {
    if (!canvas) return;
    try {
      var dataUrl = canvas.toDataURL('image/png');
      var a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 150);
      safeToast('📸 Đã xuất ảnh ' + filename + '!');
      playSoulSfx('reveal');
    } catch (_) {
      safeToast('Không xuất được ảnh trên trình duyệt này, bạn chụp màn hình giúp mình nha!');
    }
  }

  /* --------------------------------------------------------------------------
     6. DỮ LIỆU & LOGIC 8 TÍNH NĂNG CỐT LÕI
     -------------------------------------------------------------------------- */

  /* === #1 GROUP CHAT NÓI XẤU SAU LƯNG === */
  var CHAT_REPLIES = [
    { label: 'Ê nói xấu gì đó?!', replyBy: 'bunny', text: 'Á á chủ sổ nghe thấy rồi!! Tụi em đang khen chủ sổ siêng năng mà... (chắc vậy)' },
    { label: 'Đợi đó đi làm việc liền!', replyBy: 'seal', text: 'Nói được làm được nha sư phụ, xong 1 việc em mời ly matcha tinh thần 🍵' },
    { label: 'Nói xấu nữa cắt cơm!', replyBy: 'swan', text: 'Quý tộc không sợ dọa đâu ạ, trừ khi chủ tick xong hết deadline hôm nay 🦢💅' }
  ];

  function buildTodayGossipThread() {
    var st = getHostState();
    var today = getSelectedDateSafe();
    var tasks = Array.isArray(st.tasks) ? st.tasks : [];
    var todayTasks = tasks.filter(function (t) { return t && t.date === today; });
    var doneToday = todayTasks.filter(function (t) { return t.done; }).length;
    var pendingToday = todayTasks.length - doneToday;
    var postponed = tasks.filter(function (t) { return t && !t.done && (t.postponed || 0) > 0; }).length;
    var weather = (st.weatherByDate && st.weatherByDate[today]) || '✨';
    var hour = new Date().getHours();
    var wardrobeCnt = (soul.wardrobeVisitsToday && soul.wardrobeVisitsToday.date === today) ? soul.wardrobeVisitsToday.count : 0;

    var msgs = [];
    if (wardrobeCnt >= 3 && doneToday === 0) {
      msgs.push({ who: 'bunny', name: 'Bé Thỏ', ava: '🐰', text: 'Ê mấy bà ơi, chủ sổ vô Tủ Đồ ngắm quần áo ' + wardrobeCnt + ' lần rồi mà chưa tick nổi 1 việc nào luôn á...' });
      msgs.push({ who: 'seal', name: 'Hải Cẩu', ava: '🦭', text: 'Thôi kệ đi, mặc đẹp trước rồi chạy deadline sau cũng có sao đâu hehe.' });
      msgs.push({ who: 'swan', name: 'Thiên Nga', ava: '🦢', text: 'Gu thẩm mỹ 10 điểm nhưng tiến độ thì... thôi em không dám chấm.', juicy: true });
    } else if (postponed >= 2) {
      msgs.push({ who: 'swan', name: 'Thiên Nga', ava: '🦢', text: 'Báo cáo hội đồng: Hiện có ' + postponed + ' đầu việc đang bị "Dời mai" nằm khóc ngoài kia.' });
      msgs.push({ who: 'bunny', name: 'Bé Thỏ', ava: '🐰', text: 'Chắc chủ đang tích năng lượng làm cú lội ngược dòng phút 89 đó mấy má ơi!', juicy: true });
      msgs.push({ who: 'seal', name: 'Hải Cẩu', ava: '🦭', text: 'Lội ngược dòng hay lội ra quán trà sữa thì chưa biết nha 🦭' });
    } else if (doneToday >= 3) {
      msgs.push({ who: 'bunny', name: 'Bé Thỏ', ava: '🐰', text: 'Trời đất ơi hôm nay chủ sổ quét cái vèo ' + doneToday + ' việc rồi kìa!!' });
      msgs.push({ who: 'seal', name: 'Hải Cẩu', ava: '🦭', text: 'Ủa nay trời có mưa không mà chủ chăm đột xuất dữ vậy ta?', juicy: true });
      msgs.push({ who: 'swan', name: 'Thiên Nga', ava: '🦢', text: 'Đẳng cấp quý tộc phải thế chứ! Duyệt 100 điểm thanh lịch ✨' });
    } else if (hour >= 23 || hour < 4) {
      msgs.push({ who: 'seal', name: 'Hải Cẩu', ava: '🦭', text: 'Khuya lơ khuya lắc rồi mà chủ vẫn còn cầm điện thoại lướt sổ kìa...' });
      msgs.push({ who: 'bunny', name: 'Bé Thỏ', ava: '🐰', text: 'Sáng mai lại than buồn ngủ cho coi, tui cá 50 xu luôn!', juicy: true });
      msgs.push({ who: 'swan', name: 'Thiên Nga', ava: '🦢', text: 'Ngủ sớm giữ nhan sắc đi chủ ơi, deadline để sáng mai tính.' });
    } else {
      msgs.push({ who: 'bunny', name: 'Bé Thỏ', ava: '🐰', text: 'Hôm nay thời tiết tâm trạng là ' + weather + ', còn ' + pendingToday + ' việc đang chờ xử lý nè.' });
      msgs.push({ who: 'seal', name: 'Hải Cẩu', ava: '🦭', text: 'Tui nghi lát nữa chủ lại mở Tủ Đồ phối đồ cho tụi mình tiếp cho xem.', juicy: true });
      msgs.push({ who: 'swan', name: 'Thiên Nga', ava: '🦢', text: 'Miễn nhớ cày thêm xu mua bộ Haute Couture cho em là được 🦢✨' });
    }
    return msgs;
  }

  function ensureDailyChat() {
    var today = formatDateKeySafe(new Date());
    if (soul.chatLastDay !== today || soul.chatLog.length === 0) {
      soul.chatLastDay = today;
      var fresh = buildTodayGossipThread();
      soul.chatLog = fresh.map(function (m, idx) {
        return {
          id: 'cm-' + Date.now() + '-' + idx,
          who: m.who,
          name: m.name,
          ava: m.ava,
          text: m.text,
          juicy: Boolean(m.juicy),
          recalled: false,
          peeked: false
        };
      });
      soul.chatUnread = 1;
      saveSoulData();
    }
  }

  /* === #2 NHẬT BÁO LÁ CẢI INKDAY WEEKLY (CANVAS + PNG) === */
  var tabloidVariant = 0;

  function computeWeeklyStats() {
    var st = getHostState();
    var tasks = Array.isArray(st.tasks) ? st.tasks : [];
    var now = new Date();
    var done7 = 0;
    var total7 = 0;
    var postponed7 = 0;
    var tagCounts = {};
    var moods = [];

    for (var i = 6; i >= 0; i--) {
      var d = new Date(now);
      d.setDate(d.getDate() - i);
      var key = formatDateKeySafe(d);
      var dayT = tasks.filter(function (t) { return t && t.date === key; });
      total7 += dayT.length;
      dayT.forEach(function (t) {
        if (t.done) done7++;
        if (!t.done && (t.postponed || 0) > 0) postponed7 += t.postponed;
        var tg = t.tag || 'Học / Làm';
        tagCounts[tg] = (tagCounts[tg] || 0) + 1;
      });
      var w = (st.weatherByDate && st.weatherByDate[key]) || '✨';
      moods.push({ label: d.getDate() + '/' + (d.getMonth() + 1), weather: w, done: dayT.filter(function (x) { return x.done; }).length });
    }

    var topTag = 'Chăm chỉ';
    var topVal = 0;
    Object.keys(tagCounts).forEach(function (k) {
      if (tagCounts[k] > topVal) { topVal = tagCounts[k]; topTag = k; }
    });

    return {
      done7: done7,
      total7: total7,
      postponed7: postponed7,
      topTag: topTag,
      coins: Math.round(Number(st.coins) || 0),
      streak: Math.max(Number(st.maxStreak) || 0, 1),
      moods: moods
    };
  }

  function wrapCanvasText(g, text, x, y, maxW, lineH, maxLines) {
    var words = String(text || '').split(' ');
    var line = '';
    var lines = 0;
    for (var i = 0; i < words.length; i++) {
      var test = line ? (line + ' ' + words[i]) : words[i];
      if (g.measureText(test).width > maxW && line) {
        lines++;
        if (maxLines && lines >= maxLines) {
          g.fillText(line + '...', x, y);
          return y + lineH;
        }
        g.fillText(line, x, y);
        line = words[i];
        y += lineH;
      } else {
        line = test;
      }
    }
    if (line) g.fillText(line, x, y);
    return y + lineH;
  }

  function renderTabloidCanvas(canvas) {
    if (!canvas) return;
    var w = 680;
    var h = 900;
    canvas.width = w;
    canvas.height = h;
    var g = canvas.getContext('2d');
    var stats = computeWeeklyStats();
    var today = new Date();
    var issueNo = Math.max(1, Math.floor((today.getTime() - new Date(2026, 0, 1).getTime()) / (7 * 86400000)));

    // Nền giấy báo vintage ấm
    g.fillStyle = '#F7F1E1';
    g.fillRect(0, 0, w, h);

    // Khung viền đôi cổ điển
    g.strokeStyle = '#221A26';
    g.lineWidth = 4;
    g.strokeRect(18, 18, w - 36, h - 36);
    g.lineWidth = 1.5;
    g.strokeRect(26, 26, w - 52, h - 52);

    // Masthead
    g.fillStyle = '#221A26';
    g.font = '900 44px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('NHẬT BÁO INKDAY', w / 2, 84);

    g.fillRect(36, 98, w - 72, 3);
    g.font = 'bold 14px sans-serif';
    g.textAlign = 'left';
    g.fillText('SỐ ĐẶC BIỆT #' + issueNo, 40, 120);
    g.textAlign = 'center';
    g.fillText('TUẦN LỄ ' + formatVnDate(formatDateKeySafe(today)), w / 2, 120);
    g.textAlign = 'right';
    g.fillText('GIÁ: ' + stats.coins + ' XU', w - 40, 120);
    g.fillRect(36, 130, w - 72, 2);

    // Giật tít chính theo dữ liệu thật
    var headlines = [
      stats.done7 >= 5
        ? ('CHẤN ĐỘNG: CHIẾN THẦN SỔ TAY QUÉT SẠCH ' + stats.done7 + ' DEADLINE TRONG 7 NGÀY!')
        : ('NÓNG: CHỦ SỔ TÍCH ĐƯỢC ' + stats.coins + ' XU — ĐOÀN LINH VẬT NGHI NGỜ ĐANG ÂM THẦM LỘI NGƯỢC DÒNG!'),
      'BÍ MẬT ĐỘNG TRỜI: HỆ "' + stats.topTag.toUpperCase() + '" THỐNG TRỊ SỔ TAY TUẦN NÀY!',
      stats.postponed7 > 0
        ? ('TIN ĐỘC QUYỀN: PHÁT HIỆN ' + stats.postponed7 + ' LẦN "DỜI MAI" NHƯNG VẪN GIỮ CHUỖI ' + stats.streak + ' NGÀY!')
        : ('KỶ LỤC MỚI: KHÔNG MỘT VẾT XƯỚC TRÌ HOÃN — HẢI CẨU XIN CHỮ KÝ!')
    ];
    var hl = headlines[tabloidVariant % headlines.length];

    // Hộp Banner đỏ giật tít
    g.fillStyle = '#DC2626';
    g.fillRect(38, 146, 152, 26);
    g.fillStyle = '#FEF08A';
    g.font = 'bold 13px sans-serif';
    g.textAlign = 'center';
    g.fillText('TIN TRANG NHẤT', 114, 164);

    g.fillStyle = '#221A26';
    g.font = '900 28px Georgia, serif';
    g.textAlign = 'left';
    var nextY = wrapCanvasText(g, hl, 40, 206, w - 80, 34, 3);

    // Cột trái: Ảnh minh họa báo chí tự vẽ (Bé Thỏ cầm micro phỏng vấn Hải Cẩu)
    var boxY = Math.max(nextY + 8, 286);
    g.fillStyle = '#FFF9EC';
    g.strokeStyle = '#221A26';
    g.lineWidth = 2.2;
    g.fillRect(40, boxY, 320, 210);
    g.strokeRect(40, boxY, 320, 210);

    // Vẽ khung cảnh phỏng vấn chibi
    g.fillStyle = '#BAE6FD';
    g.fillRect(44, boxY + 4, 312, 120);
    g.fillStyle = '#FDE68A';
    g.fillRect(44, boxY + 124, 312, 82);
    // Thỏ cầm micro
    g.fillStyle = '#FFFFFF'; g.strokeStyle = '#221A26'; g.lineWidth = 2.5;
    g.beginPath(); g.ellipse(115, boxY + 82, 12, 28, -0.15, 0, Math.PI * 2); g.ellipse(142, boxY + 82, 12, 28, 0.15, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(128, boxY + 124, 32, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#221A26'; g.beginPath(); g.arc(118, boxY + 120, 3.5, 0, Math.PI * 2); g.arc(138, boxY + 120, 3.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#FB7185'; g.beginPath(); g.arc(110, boxY + 128, 5, 0, Math.PI * 2); g.arc(146, boxY + 128, 5, 0, Math.PI * 2); g.fill();
    // Micro phóng viên
    g.strokeStyle = '#221A26'; g.lineWidth = 4; g.beginPath(); g.moveTo(164, boxY + 146); g.lineTo(190, boxY + 126); g.stroke();
    g.fillStyle = '#EC2B7A'; g.beginPath(); g.arc(193, boxY + 123, 9, 0, Math.PI * 2); g.fill(); g.stroke();
    // Hải cẩu trả lời phỏng vấn
    g.fillStyle = '#F0F9FF'; g.beginPath(); g.ellipse(262, boxY + 138, 42, 34, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#221A26'; g.beginPath(); g.arc(248, boxY + 130, 3.5, 0, Math.PI * 2); g.arc(274, boxY + 130, 3.5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(261, boxY + 138, 5, 3.2, 0, 0, Math.PI * 2); g.fill();
    // Chú thích ảnh
    g.fillStyle = '#221A26';
    g.font = 'italic 12px sans-serif';
    g.fillText('Ảnh hiện trường: Phóng viên Thỏ phỏng vấn Hải Cẩu.', 48, boxY + 200);

    // Cột phải: Thống kê 7 ngày & phỏng vấn độc quyền
    g.fillStyle = '#221A26';
    g.font = 'bold 17px Georgia, serif';
    g.fillText('PHỎNG VẤN ĐỘC QUYỀN', 380, boxY + 22);
    g.fillRect(380, boxY + 30, 256, 2);
    g.font = '14px sans-serif';
    var qY = wrapCanvasText(
      g,
      '"Tuần qua chủ sổ đã chốt hạ ' + stats.done7 + '/' + Math.max(stats.total7, stats.done7) + ' đầu việc, tích lũy ' + stats.coins + ' xu. Phóng viên ghi nhận thái độ rất có tiềm năng lên đỉnh giang hồ!"',
      380, boxY + 54, 256, 21, 6
    );
    g.font = 'bold 13px sans-serif';
    g.fillStyle = '#B91C1C';
    g.fillText('• Chuỗi kỷ lục: ' + stats.streak + ' ngày', 380, Math.max(qY + 12, boxY + 178));
    g.fillText('• Mảng cày mạnh nhất: ' + stats.topTag, 380, Math.max(qY + 34, boxY + 200));

    // Biểu đồ năng suất 7 ngày
    var chartY = boxY + 234;
    g.fillStyle = '#221A26';
    g.font = 'bold 16px Georgia, serif';
    g.fillText('BIỂU ĐỒ NĂNG SUẤT & TÂM TRẠNG 7 NGÀY QUA', 40, chartY);
    g.fillRect(40, chartY + 8, w - 80, 2);

    var maxDone = 1;
    stats.moods.forEach(function (m) { if (m.done > maxDone) maxDone = m.done; });
    var colW = (w - 96) / 7;
    stats.moods.forEach(function (m, idx) {
      var cx = 48 + idx * colW + colW / 2;
      var barH = Math.max(14, Math.round((m.done / maxDone) * 84));
      g.fillStyle = idx === 6 ? '#EC2B7A' : '#F59E0B';
      g.strokeStyle = '#221A26';
      g.lineWidth = 2;
      g.fillRect(cx - 18, chartY + 114 - barH, 36, barH);
      g.strokeRect(cx - 18, chartY + 114 - barH, 36, barH);
      g.fillStyle = '#221A26';
      g.font = 'bold 13px sans-serif';
      g.textAlign = 'center';
      g.fillText(String(m.done), cx, chartY + 108 - barH);
      g.font = '12px sans-serif';
      g.fillText(m.label, cx, chartY + 134);
    });

    // Mục quảng cáo vô tri cuối trang
    var adY = chartY + 162;
    g.fillStyle = '#FEF3C7';
    g.strokeStyle = '#221A26';
    g.setLineDash([6, 4]);
    g.lineWidth = 2;
    g.fillRect(40, adY, w - 80, 92);
    g.strokeRect(40, adY, w - 80, 92);
    g.setLineDash([]);

    var ads = [
      'RAO VẶT: Cần bán gấp 2 tấn động lực tồn kho, tặng kèm 1 ly matcha đá cho ai tick xong bài hôm nay! LH: Tiệm Hải Cẩu.',
      'THÔNG BÁO TÌM ĐỒ: Ai nhặt được sự tập trung đánh rơi từ tối qua xin trả lại cho chủ sổ InkDay — Hậu tạ 50 xu tinh thần!',
      'DỰ BÁO THỜI TIẾT: Tối nay trời có khả năng nổi gió deadline, khuyến cáo mở ngay Gấp Giấy bốc việc để giải hạn.'
    ];
    g.fillStyle = '#92400E';
    g.font = 'bold 13px sans-serif';
    g.textAlign = 'left';
    g.fillText('★ GÓC QUẢNG CÁO VÔ TRI', 56, adY + 26);
    g.fillStyle = '#221A26';
    g.font = '14px sans-serif';
    wrapCanvasText(g, ads[tabloidVariant % ads.length], 56, adY + 50, w - 112, 20, 2);

    // Chân trang
    g.font = 'bold 11px sans-serif';
    g.fillStyle = '#6B7280';
    g.textAlign = 'center';
    g.fillText('INKDAY PRESS • BẢN IN GIỚI HẠN DÀNH RIÊNG CHO CHỦ SỔ', w / 2, h - 38);
  }

  /* === #7 MÁY IN HÓA ĐƠN CUỐI NGÀY === */
  function buildTodayReceiptData() {
    var st = getHostState();
    var today = getSelectedDateSafe();
    var tasks = Array.isArray(st.tasks) ? st.tasks : [];
    var todayTasks = tasks.filter(function (t) { return t && t.date === today; });
    var doneList = todayTasks.filter(function (t) { return t.done; });
    var pendingList = todayTasks.filter(function (t) { return !t.done; });
    var weather = (st.weatherByDate && st.weatherByDate[today]) || '✨';
    var energy = (st.energyByDate && typeof st.energyByDate[today] === 'number') ? st.energyByDate[today] : 3;

    var items = [];
    var totalXu = 0;
    doneList.forEach(function (t) {
      var reward = t.diff === 'boss' ? 50 : (t.diff === 'hard' ? 25 : 10);
      totalXu += reward;
      items.push({ name: '1x ' + (t.title || 'Hoàn thành việc'), val: '+' + reward + ' xu' });
    });
    if (doneList.length === 0) {
      items.push({ name: '1x Ngồi hít thở dưỡng sức', val: '+0 xu' });
    }
    if (pendingList.length > 0) {
      items.push({ name: pendingList.length + 'x Việc đang chờ xử lý', val: 'NỢ' });
    }
    items.push({ name: 'Tâm trạng hôm nay (' + weather + ')', val: 'Pin ' + energy + '/3' });

    var cashierNote = doneList.length >= 3
      ? 'Thu ngân Hải Cẩu: "Khách VIP chăm chỉ quá, tặng 10 điểm nhân phẩm!"'
      : (pendingList.length > 0
        ? 'Thu ngân Hải Cẩu: "Còn ' + pendingList.length + ' món chưa thanh toán kìa, ráng chốt đơn nha!"'
        : 'Thu ngân Hải Cẩu: "Hôm nay chill nhẹ nhàng, giữ năng lượng cho ngày mai nhé!"');

    return {
      id: 'rc-' + Date.now(),
      date: today,
      items: items,
      totalXu: totalXu,
      doneCount: doneList.length,
      cashierNote: cashierNote
    };
  }

  function renderReceiptToPngCanvas(rc) {
    var c = document.createElement('canvas');
    var h = 300 + rc.items.length * 26;
    c.width = 420;
    c.height = h;
    var g = c.getContext('2d');
    g.fillStyle = '#FFFDF7';
    g.fillRect(0, 0, 420, h);
    g.strokeStyle = '#221A26';
    g.lineWidth = 3;
    g.strokeRect(12, 12, 396, h - 24);

    g.fillStyle = '#221A26';
    g.font = 'bold 22px monospace';
    g.textAlign = 'center';
    g.fillText('INKDAY MART', 210, 52);
    g.font = '13px monospace';
    g.fillText('HOA DON NHAN PHAM - ' + formatVnDate(rc.date), 210, 74);
    g.fillText('--------------------------------------', 210, 94);

    var y = 120;
    g.textAlign = 'left';
    rc.items.forEach(function (it) {
      var label = it.name.length > 26 ? it.name.slice(0, 25) + '..' : it.name;
      g.textAlign = 'left';
      g.fillText(label, 28, y);
      g.textAlign = 'right';
      g.fillText(it.val, 392, y);
      y += 26;
    });

    g.textAlign = 'center';
    g.fillText('--------------------------------------', 210, y + 4);
    g.font = 'bold 16px monospace';
    g.textAlign = 'left';
    g.fillText('TONG THU HOACH:', 28, y + 32);
    g.textAlign = 'right';
    g.fillText('+' + rc.totalXu + ' XU', 392, y + 32);

    g.font = '12px sans-serif';
    g.textAlign = 'left';
    wrapCanvasText(g, rc.cashierNote, 28, y + 60, 364, 18, 3);

    // Mã vạch
    var bx = 90;
    var by = h - 62;
    for (var bi = 0; bi < 42; bi++) {
      var bw = (bi * 7 + rc.doneCount) % 3 === 0 ? 4 : 2;
      g.fillStyle = '#221A26';
      g.fillRect(bx, by, bw, 32);
      bx += bw + ((bi % 2) ? 3 : 2);
      if (bx > 330) break;
    }
    return c;
  }

  /* === #9 BƯU THIẾP "LINH VẬT TRỐN NHÀ ĐI BỤI" (8 ĐỊA ĐIỂM TỰ VẼ CANVAS) === */
  var POSTCARD_PLACES = [
    { id: 'matcha-hill', name: 'Đồi Matcha Săn Mây', sky: ['#DCFCE7', '#86EFAC'], hill: '#4D7C0F', accent: '#FEF08A', note: 'Lên đồi săn mây nhưng uống hết 2 ly Uji matcha xong quên chụp mây luôn!' },
    { id: 'fishing-port', name: 'Cảng Cá Hoàng Hôn', sky: ['#FDBA74', '#FB7185'], hill: '#0284C7', accent: '#FACC15', note: 'Ra cảng ngắm thuyền đánh cá về bến, gió biển mát lạnh quên cả deadline!' },
    { id: 'pixel-vinyl', name: 'Tiệm Đĩa Than Pixel', sky: ['#312E81', '#EC2B7A'], hill: '#1E1B4B', accent: '#00FFFF', note: 'Chui vô tiệm băng đĩa cũ nghe nhạc lofi, mua về 1 giai điệu chill cho chủ sổ.' },
    { id: 'mushroom-wood', name: 'Rừng Nấm Đom Đóm', sky: ['#14532D', '#052E16'], hill: '#365314', accent: '#CEFF32', note: 'Gặp mấy cây nấm phát sáng lấp lánh, tụi em bắt tạm vài tia sáng gửi về nè.' },
    { id: 'swan-lake', name: 'Hồ Thiên Nga Ánh Trăng', sky: ['#0F172A', '#312E81'], hill: '#1E3A8A', accent: '#FEF08A', note: 'Đêm trăng tròn soi xuống mặt hồ đẹp xỉu, Thiên Nga xoay 3 vòng pirouette luôn!' },
    { id: 'saigon-rain', name: 'Quán Cà Phê Sài Gòn Mưa', sky: ['#CBD5E1', '#64748B'], hill: '#92400E', accent: '#FDE68A', note: 'Trú mưa ở góc quán nhỏ, nhâm nhi cà phê sữa đá rồi viết bưu thiếp về cho chủ.' },
    { id: 'aurora-peak', name: 'Đỉnh Tuyết Cực Quang', sky: ['#0F172A', '#0284C7'], hill: '#E0F2FE', accent: '#34D399', note: 'Lạnh run cầm cập nhưng dải cực quang xanh tím trên trời đẹp không tả nổi!' },
    { id: 'lantern-street', name: 'Phố Đèn Lồng Đêm Hội', sky: ['#451A03', '#9A3412'], hill: '#78350F', accent: '#FACC15', note: 'Cả con phố sáng rực đèn ông sao và đèn cá chép, ước chủ sổ năm nay rực rỡ như vầy!' }
  ];

  function drawPostcardCanvas(canvas, pc) {
    if (!canvas || !pc) return;
    var place = POSTCARD_PLACES.find(function (x) { return x.id === pc.placeId; }) || POSTCARD_PLACES[0];
    var w = 640;
    var h = 420;
    canvas.width = w;
    canvas.height = h;
    var g = canvas.getContext('2d');

    // Khung giấy bưu thiếp kem
    g.fillStyle = '#FFFDF7';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#221A26';
    g.lineWidth = 4;
    g.strokeRect(10, 10, w - 20, h - 20);

    // Khung tranh phong cảnh bên trái (380x360)
    var gx = 26, gy = 26, gw = 365, gh = 368;
    var skyGrd = g.createLinearGradient(gx, gy, gx, gy + gh * 0.7);
    skyGrd.addColorStop(0, place.sky[0]);
    skyGrd.addColorStop(1, place.sky[1]);
    g.fillStyle = skyGrd;
    g.fillRect(gx, gy, gw, gh);

    // Mặt trời / Trăng / Cực quang
    g.fillStyle = place.accent;
    g.beginPath();
    g.arc(gx + gw - 74, gy + 74, 34, 0, Math.PI * 2);
    g.fill();

    // Đồi / Biển
    g.fillStyle = place.hill;
    g.beginPath();
    g.moveTo(gx, gy + gh);
    g.lineTo(gx, gy + 245);
    g.quadraticCurveTo(gx + gw * 0.35, gy + 188, gx + gw * 0.65, gy + 245);
    g.quadraticCurveTo(gx + gw * 0.85, gy + 275, gx + gw, gy + 230);
    g.lineTo(gx + gw, gy + gh);
    g.closePath();
    g.fill();

    // Mây nhỏ hoặc sao
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.beginPath();
    g.arc(gx + 86, gy + 72, 16, 0, Math.PI * 2);
    g.arc(gx + 106, gy + 68, 22, 0, Math.PI * 2);
    g.arc(gx + 128, gy + 74, 15, 0, Math.PI * 2);
    g.fill();

    // Vẽ bé Linh vật mang tay nải đi phượt ở tiền cảnh
    var mx = gx + 175, my = gy + 286;
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#221A26';
    g.lineWidth = 3;
    if (pc.mascot === 'swan') {
      g.beginPath(); g.ellipse(mx, my + 12, 34, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.arc(mx - 12, my - 26, 18, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#FF9F43'; g.beginPath(); g.moveTo(mx - 28, my - 26); g.lineTo(mx - 42, my - 22); g.lineTo(mx - 28, my - 18); g.closePath(); g.fill(); g.stroke();
    } else if (pc.mascot === 'seal') {
      g.fillStyle = '#F0F9FF';
      g.beginPath(); g.ellipse(mx, my + 8, 42, 32, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#221A26';
      g.beginPath(); g.arc(mx - 14, my + 2, 3.8, 0, Math.PI * 2); g.arc(mx + 14, my + 2, 3.8, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(mx, my + 10, 5, 3, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.beginPath(); g.ellipse(mx - 14, my - 38, 10, 24, -0.15, 0, Math.PI * 2); g.ellipse(mx + 14, my - 38, 10, 24, 0.15, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.arc(mx, my + 4, 32, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#221A26';
      g.beginPath(); g.arc(mx - 11, my, 3.5, 0, Math.PI * 2); g.arc(mx + 11, my, 3.5, 0, Math.PI * 2); g.fill();
    }
    // Gậy + tay nải chấm bi đỏ
    g.strokeStyle = '#78350F'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(mx + 22, my + 12); g.lineTo(mx + 62, my - 24); g.stroke();
    g.fillStyle = '#EF4444'; g.strokeStyle = '#221A26'; g.lineWidth = 2.2;
    g.beginPath(); g.arc(mx + 62, my - 12, 14, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(mx + 58, my - 15, 2.5, 0, Math.PI * 2); g.arc(mx + 66, my - 9, 2.5, 0, Math.PI * 2); g.fill();

    g.strokeStyle = '#221A26'; g.lineWidth = 2.6;
    g.strokeRect(gx, gy, gw, gh);

    // Phần mặt sau bưu thiếp bên phải (Tem + Dấu bưu điện + Lời nhắn)
    var rx = 408;
    // Tem thư góc trên phải
    g.fillStyle = '#FDE68A'; g.strokeStyle = '#221A26'; g.lineWidth = 2;
    g.fillRect(w - 86, 28, 58, 66); g.strokeRect(w - 86, 28, 58, 66);
    g.fillStyle = '#EC2B7A'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center';
    g.fillText('★', w - 57, 68);
    // Dấu bưu điện tròn
    g.save();
    g.translate(w - 110, 74);
    g.rotate(-0.2);
    g.strokeStyle = 'rgba(220, 38, 38, 0.72)'; g.lineWidth = 2.2;
    g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(220, 38, 38, 0.8)'; g.font = 'bold 9px sans-serif';
    g.fillText('INKDAY POST', 0, -4);
    g.fillText(formatVnDate(pc.date).slice(0, 5), 0, 10);
    g.restore();

    g.fillStyle = '#221A26';
    g.textAlign = 'left';
    g.font = 'bold 16px sans-serif';
    wrapCanvasText(g, place.name, rx, 134, 204, 22, 2);

    g.strokeStyle = '#D1D5DB'; g.lineWidth = 1.4;
    for (var li = 0; li < 6; li++) {
      g.beginPath(); g.moveTo(rx, 194 + li * 28); g.lineTo(w - 28, 194 + li * 28); g.stroke();
    }
    g.fillStyle = '#374151';
    g.font = '13.5px sans-serif';
    wrapCanvasText(g, place.note, rx, 188, 204, 28, 5);

    g.fillStyle = '#EC2B7A';
    g.font = 'bold 12px sans-serif';
    g.fillText('Ký tên: ' + (pc.mascot === 'swan' ? 'Thiên Nga VIP' : (pc.mascot === 'seal' ? 'Hải Cẩu Múp' : 'Bé Thỏ Múp')), rx, h - 34);
  }

  function triggerMascotTrip(manual) {
    var st = getHostState();
    var ownedIds = soul.postcards.map(function (p) { return p.placeId; });
    var unseen = POSTCARD_PLACES.filter(function (p) { return ownedIds.indexOf(p.id) === -1; });
    var chosen = unseen.length > 0 ? pickOne(unseen) : pickOne(POSTCARD_PLACES);
    var pc = {
      id: 'pc-' + Date.now(),
      placeId: chosen.id,
      mascot: st.activeMascot || 'bunny',
      date: formatDateKeySafe(new Date())
    };
    soul.postcards.unshift(pc);
    if (soul.postcards.length > 24) soul.postcards.pop();
    if (!manual) soul.unreadPostcards += 1;
    saveSoulData();
    return pc;
  }

  /* === #6 BÚT DẠ QUANG TÔ Ô LỊCH === */
  var HL_COLORS = [
    { id: 'pink', label: 'Hồng dâu', hex: '#F9A8D4' },
    { id: 'mint', label: 'Xanh mint', hex: '#6EE7B7' },
    { id: 'yellow', label: 'Vàng chanh', hex: '#FDE047' },
    { id: 'lavender', label: 'Tím dịu', hex: '#C4B5FD' },
    { id: 'sky', label: 'Xanh trời', hex: '#7DD3FC' },
    { id: 'erase', label: 'Tẩy', hex: '#FFFFFF' }
  ];
  var activeHlColor = 'pink';
  var isDirectPaintMode = false;

  function applyCalendarHighlights() {
    var cells = document.querySelectorAll('.cal-cell');
    if (!cells.length) return;
    var y = (typeof viewYear !== 'undefined') ? viewYear : new Date().getFullYear();
    var m = (typeof viewMonth !== 'undefined') ? viewMonth : new Date().getMonth();

    cells.forEach(function (cell) {
      cell.classList.remove('soul-hl-pink', 'soul-hl-mint', 'soul-hl-yellow', 'soul-hl-lavender', 'soul-hl-sky');
      if (cell.classList.contains('empty') || cell.classList.contains('other-month')) return;
      var dateKey = cell.getAttribute('data-date');
      if (!dateKey) {
        var numMatch = (cell.textContent || '').trim().match(/^(\d{1,2})/);
        if (numMatch) {
          var dayNum = parseInt(numMatch[1], 10);
          if (dayNum >= 1 && dayNum <= 31) {
            dateKey = y + '-' + pad2(m + 1) + '-' + pad2(dayNum);
            cell.setAttribute('data-soul-date', dateKey);
          }
        }
      }
      if (dateKey && soul.highlights[dateKey]) {
        cell.classList.add('soul-hl-' + soul.highlights[dateKey]);
      }
    });
  }

  function ensurePaintBar() {
    var bar = document.getElementById('soulPaintBar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'soulPaintBar';
    document.body.appendChild(bar);
    return bar;
  }

  function renderPaintBar() {
    var bar = ensurePaintBar();
    bar.classList.toggle('open', isDirectPaintMode);
    if (!isDirectPaintMode) return;
    bar.innerHTML =
      '<span>🖍️ Chạm ô ngày để tô:</span>' +
      HL_COLORS.map(function (c) {
        return '<button type="button" class="soul-swatch ' + (activeHlColor === c.id ? 'active' : '') + '" data-sp-col="' + c.id + '" style="background:' + c.hex + ';" title="' + c.label + '">' + (c.id === 'erase' ? '✕' : '') + '</button>';
      }).join('') +
      '<button type="button" class="soul-btn primary" id="soulDonePaint" style="padding:3px 10px;font-size:11px;">Xong</button>';

    bar.querySelectorAll('[data-sp-col]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeHlColor = b.getAttribute('data-sp-col');
        safePlaySound('tap');
        renderPaintBar();
      });
    });
    bar.querySelector('#soulDonePaint').addEventListener('click', function () {
      isDirectPaintMode = false;
      renderPaintBar();
      safeToast('✨ Đã lưu nét bút dạ quang trên lịch!');
    });
  }

  // Bắt cú chạm lên .cal-cell khi đang bật chế độ Tô trực tiếp
  document.addEventListener('click', function (e) {
    if (!isDirectPaintMode) return;
    var cell = e.target && e.target.closest ? e.target.closest('.cal-cell') : null;
    if (!cell || cell.classList.contains('empty') || cell.classList.contains('other-month')) return;
    var dk = cell.getAttribute('data-date') || cell.getAttribute('data-soul-date');
    if (!dk) {
      applyCalendarHighlights();
      dk = cell.getAttribute('data-soul-date');
    }
    if (!dk) return;
    e.preventDefault();
    e.stopPropagation();
    if (activeHlColor === 'erase') {
      delete soul.highlights[dk];
    } else {
      soul.highlights[dk] = activeHlColor;
    }
    saveSoulData();
    applyCalendarHighlights();
    safePlaySound('tap');
  }, true);

  /* === #14 HŨ SAO GIẤY GẤP TAY VẬT LÝ 2D (CÓ CẢM BIẾN NGHIÊNG ĐIỆN THOẠI) === */
  var starSim = {
    raf: null,
    stars: [],
    gx: 0,
    gy: 420,
    canvas: null,
    selectedStar: null,
    gyroEnabled: false
  };

  function initStarJarBodies() {
    var st = getHostState();
    var doneTasks = (Array.isArray(st.tasks) ? st.tasks : []).filter(function (t) { return t && t.done; });
    var tagColorMap = {
      'Học / Làm': '#7DD3FC',
      'Cá nhân': '#86EFAC',
      'Đi chơi': '#F9A8D4',
      'Gấp lắm': '#FB7185'
    };

    var list = doneTasks.slice(-36).map(function (t, i) {
      var isBoss = t.diff === 'boss';
      return {
        title: t.title || 'Việc đã hoàn thành',
        date: t.date || formatDateKeySafe(new Date()),
        color: isBoss ? '#FACC15' : (tagColorMap[t.tag] || '#FDE047'),
        r: isBoss ? 17 : 13,
        x: 65 + ((i * 37) % 190),
        y: 60 + ((i * 29) % 140),
        vx: (Math.random() - 0.5) * 60,
        vy: (Math.random() - 0.5) * 40,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2,
        isBoss: isBoss
      };
    });

    // Nếu chưa có việc xong nào thì tặng sẵn 6 ngôi sao mẫu để chơi thử ngay
    if (list.length === 0) {
      var samples = [
        { title: 'Mở InkDay lên lịch mới ✨', color: '#F9A8D4', isBoss: false },
        { title: 'Giữ tinh thần thật chill 🍵', color: '#86EFAC', isBoss: false },
        { title: 'Bắt đầu hành trình cày xu ⭐', color: '#FACC15', isBoss: true },
        { title: 'Uống đủ nước hôm nay 💧', color: '#7DD3FC', isBoss: false },
        { title: 'Ngủ sớm giữ nhan sắc 🌙', color: '#C4B5FD', isBoss: false }
      ];
      list = samples.map(function (s, i) {
        return {
          title: s.title,
          date: formatDateKeySafe(new Date()),
          color: s.color,
          r: s.isBoss ? 17 : 13,
          x: 80 + i * 32,
          y: 90 + (i % 2) * 35,
          vx: (Math.random() - 0.5) * 40,
          vy: 0,
          rot: i * 0.7,
          vrot: (Math.random() - 0.5) * 1.5,
          isBoss: s.isBoss
        };
      });
    }
    starSim.stars = list;
  }

  function drawOrigamiStar(g, x, y, r, col, rot, isBoss, selected) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = col;
    g.strokeStyle = selected ? '#EC2B7A' : '#221A26';
    g.lineWidth = selected ? 2.6 : 1.7;
    g.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = (Math.PI * i) / 5 - Math.PI / 2;
      var rad = i % 2 === 0 ? r : r * 0.52;
      var px = Math.cos(ang) * rad;
      var py = Math.sin(ang) * rad;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.stroke();
    // Nếp gấp phồng tạo cảm giác sao giấy 3D
    g.fillStyle = 'rgba(255,255,255,0.48)';
    g.beginPath();
    g.arc(-r * 0.18, -r * 0.18, r * 0.25, 0, Math.PI * 2);
    g.fill();
    if (isBoss) {
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.arc(r * 0.2, -r * 0.2, 2.2, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  function stepStarJarLoop() {
    if (!starSim.canvas || !document.body.contains(starSim.canvas)) {
      starSim.raf = null;
      return;
    }
    var modal = document.getElementById('inkSoulModal');
    if (!modal || !modal.classList.contains('open') || activeTab !== 'stars') {
      starSim.raf = null;
      return;
    }

    var c = starSim.canvas;
    var g = c.getContext('2d');
    var w = c.width;
    var h = c.height;
    var dt = 0.018;

    // Thành hũ thủy tinh (trái 32, phải w-32, trên 48, đáy h-24)
    var left = 36, right = w - 36, top = 52, bottom = h - 24;
    var stars = starSim.stars;

    // 1. Tích phân vận tốc & va chạm thành hũ
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      s.vx = (s.vx + starSim.gx * dt) * 0.985;
      s.vy = (s.vy + starSim.gy * dt) * 0.985;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.vrot * dt;
      s.vrot *= 0.985;

      if (s.x - s.r < left) { s.x = left + s.r; s.vx = Math.abs(s.vx) * 0.48; }
      if (s.x + s.r > right) { s.x = right - s.r; s.vx = -Math.abs(s.vx) * 0.48; }
      if (s.y - s.r < top) { s.y = top + s.r; s.vy = Math.abs(s.vy) * 0.42; }
      if (s.y + s.r > bottom) { s.y = bottom - s.r; s.vy = -Math.abs(s.vy) * 0.35; s.vx *= 0.92; }
    }

    // 2. Va chạm đàn hồi giữa các ngôi sao
    for (var a = 0; a < stars.length; a++) {
      for (var b = a + 1; b < stars.length; b++) {
        var sa = stars[a], sb = stars[b];
        var dx = sb.x - sa.x;
        var dy = sb.y - sa.y;
        var dist = Math.hypot(dx, dy) || 0.01;
        var minDist = sa.r + sb.r - 1;
        if (dist < minDist) {
          var nx = dx / dist;
          var ny = dy / dist;
          var overlap = (minDist - dist) * 0.5;
          sa.x -= nx * overlap; sa.y -= ny * overlap;
          sb.x += nx * overlap; sb.y += ny * overlap;
          var dvx = sb.vx - sa.vx;
          var dvy = sb.vy - sa.vy;
          var vn = dvx * nx + dvy * ny;
          if (vn < 0) {
            var imp = -0.68 * vn;
            sa.vx -= imp * nx; sa.vy -= imp * ny;
            sb.vx += imp * nx; sb.vy += imp * ny;
          }
        }
      }
    }

    // 3. Vẽ hũ thủy tinh & các ngôi sao
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#F0F9FF';
    g.fillRect(0, 0, w, h);

    // Nắp bần gỗ
    g.fillStyle = '#B45309'; g.strokeStyle = '#221A26'; g.lineWidth = 2.4;
    g.fillRect(w / 2 - 58, 12, 116, 24); g.strokeRect(w / 2 - 58, 12, 116, 24);
    // Thân hũ
    g.fillStyle = 'rgba(255, 255, 255, 0.72)';
    g.beginPath();
    g.moveTo(w / 2 - 64, 36); g.lineTo(w / 2 + 64, 36);
    g.quadraticCurveTo(right + 8, 52, right + 4, bottom - 12);
    g.quadraticCurveTo(w / 2, h - 6, left - 4, bottom - 12);
    g.quadraticCurveTo(left - 8, 52, w / 2 - 64, 36);
    g.closePath();
    g.fill(); g.stroke();

    // Vẽ từng ngôi sao
    for (var k = 0; k < stars.length; k++) {
      var stObj = stars[k];
      drawOrigamiStar(g, stObj.x, stObj.y, stObj.r, stObj.color, stObj.rot, stObj.isBoss, starSim.selectedStar === stObj);
    }

    // Vệt bóng sáng thủy tinh phía trước
    g.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(left + 12, 74); g.lineTo(left + 12, bottom - 36); g.stroke();

    starSim.raf = window.requestAnimationFrame(stepStarJarLoop);
  }

  function shakeStarJar() {
    starSim.stars.forEach(function (s) {
      s.vx += (Math.random() - 0.5) * 460;
      s.vy -= 220 + Math.random() * 240;
      s.vrot = (Math.random() - 0.5) * 9;
    });
    playSoulSfx('clink');
    safeVibrate(14);
  }

  function handleDeviceOrientation(ev) {
    if (!starSim.gyroEnabled) return;
    if (typeof ev.gamma === 'number' && typeof ev.beta === 'number') {
      var gx = Math.max(-45, Math.min(45, ev.gamma)) * 12;
      var gy = Math.max(-25, Math.min(75, ev.beta)) * 9;
      starSim.gx = gx;
      starSim.gy = Math.max(120, gy);
    }
  }
  window.addEventListener('deviceorientation', handleDeviceOrientation, true);

  /* === #15 GẤP GIẤY ĐÔNG - TÂY - NAM - BẮC BỐC VIỆC === */
  var origamiState = {
    mode: 'task',      // 'task' | 'reward'
    phase: 'idle',     // 'idle' | 'folding' | 'open'
    foldStep: 0,
    foldTarget: 0,
    resultText: '',
    resultSub: ''
  };

  var REWARD_POOL = [
    'Nghỉ 10 phút pha một ly Uji matcha mát lạnh 🍵',
    'Đứng dậy vươn vai xoay cổ 2 phút cho đỡ mỏi 🧘',
    'Mở 1 bài nhạc tủ nghe trọn vẹn rồi chiến tiếp 🎧',
    'Tự thưởng 1 món ăn vặt nhỏ vì đã cố gắng 🍰',
    'Vào Tủ Đồ phối 1 bộ mới cho bé linh vật 🎀',
    'Nhắm mắt hít thở sâu 5 nhịp nạp lại pin ✨'
  ];

  function drawOrigamiCanvas(canvas) {
    if (!canvas) return;
    var g = canvas.getContext('2d');
    var w = canvas.width;
    var h = canvas.height;
    var cx = w / 2, cy = h / 2;
    g.clearRect(0, 0, w, h);

    var isH = origamiState.phase === 'folding' && (origamiState.foldStep % 2 === 1);
    var spreadX = isH ? 18 : 0;
    var spreadY = (origamiState.phase === 'folding' && !isH) ? 18 : 0;
    var openScale = origamiState.phase === 'open' ? 1.12 : 1;

    g.save();
    g.translate(cx, cy);
    g.scale(openScale, openScale);

    var flaps = [
      { dx: -44 - spreadX, dy: -44 - spreadY, col: '#FBCFE8', lbl: 'ĐÔNG' },
      { dx: 44 + spreadX,  dy: -44 - spreadY, col: '#BAE6FD', lbl: 'TÂY' },
      { dx: -44 - spreadX, dy: 44 + spreadY,  col: '#FEF08A', lbl: 'NAM' },
      { dx: 44 + spreadX,  dy: 44 + spreadY,  col: '#A7F3D0', lbl: 'BẮC' }
    ];

    flaps.forEach(function (f) {
      g.fillStyle = f.col;
      g.strokeStyle = '#221A26';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(f.dx * 1.4, f.dy * 0.35);
      g.lineTo(f.dx * 1.25, f.dy * 1.25);
      g.lineTo(f.dx * 0.35, f.dy * 1.4);
      g.closePath();
      g.fill();
      g.stroke();

      g.fillStyle = '#221A26';
      g.font = 'bold 12px sans-serif';
      g.textAlign = 'center';
      g.fillText(f.lbl, f.dx * 0.72, f.dy * 0.78 + 4);
    });

    // Tâm giấy
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#221A26';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, origamiState.phase === 'open' ? 28 : 16, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#EC2B7A';
    g.font = 'bold 13px sans-serif';
    g.textAlign = 'center';
    g.fillText(origamiState.phase === 'folding' ? (origamiState.foldStep + '/' + origamiState.foldTarget) : (origamiState.phase === 'open' ? '★' : '?'), 0, 5);
    g.restore();
  }

  function runOrigamiPick(steps, canvas) {
    if (origamiState.phase === 'folding') return;
    origamiState.phase = 'folding';
    origamiState.foldStep = 0;
    origamiState.foldTarget = steps;

    var timer = setInterval(function () {
      origamiState.foldStep += 1;
      playSoulSfx('fold');
      drawOrigamiCanvas(canvas);
      if (origamiState.foldStep >= steps) {
        clearInterval(timer);
        origamiState.phase = 'open';
        var st = getHostState();
        var today = getSelectedDateSafe();
        var pending = (Array.isArray(st.tasks) ? st.tasks : []).filter(function (t) { return t && t.date === today && !t.done; });

        if (origamiState.mode === 'task') {
          if (pending.length > 0) {
            var pick = pickOne(pending);
            origamiState.resultText = pick.title || 'Việc cần làm';
            origamiState.resultSub = 'Ý trời đã định: Xử gọn việc này 15 phút trước nha!';
          } else {
            origamiState.resultText = 'Hôm nay sạch trơn deadline rồi!';
            origamiState.resultSub = 'Chuyển sang chế độ Bốc kèo tự thưởng ngay thôi 🎉';
          }
        } else {
          origamiState.resultText = pickOne(REWARD_POOL);
          origamiState.resultSub = 'Quẻ tự thưởng dành riêng cho chủ sổ ✨';
        }
        drawOrigamiCanvas(canvas);
        playSoulSfx('reveal');
        safeVibrate(15);
        var resBox = document.getElementById('soulOrigamiResult');
        if (resBox) {
          resBox.innerHTML =
            '<div style="font-size:11px;color:var(--accent-1);font-weight:800;">' + escHtml(origamiState.resultSub) + '</div>' +
            '<div style="font-size:15px;font-weight:800;margin-top:4px;">' + escHtml(origamiState.resultText) + '</div>';
        }
      }
    }, 240);
  }

  /* === #17 HỘ CHIẾU THỜI GIAN & MỘC XUẤT NHẬP CẢNH === */
  function getPassportVisas() {
    var st = getHostState();
    var doneTotal = (Array.isArray(st.tasks) ? st.tasks : []).filter(function (t) { return t && t.done; }).length;
    var bestStreak = Number(st.maxStreak) || 0;
    var season = getCurrentSeasonKey();
    var seasonNames = { spring: 'MÙA XUÂN', summer: 'MÙA HẠ', autumn: 'MÙA THU', winter: 'MÙA ĐÔNG' };
    var now = new Date();
    var monthCode = 'T' + (now.getMonth() + 1) + '/' + now.getFullYear();

    return [
      { id: 'visa-arrival',  title: 'NHẬP CẢNH', sub: 'INKDAY', color: '#1D4ED8', rot: -7,  unlocked: true, req: 'Thành viên chính thức' },
      { id: 'visa-month',    title: 'THÔNG QUAN', sub: monthCode, color: '#DC2626', rot: 6, unlocked: true, req: 'Mộc tháng hiện tại' },
      { id: 'visa-season-' + season, title: 'CƯ DÂN', sub: seasonNames[season], color: '#059669', rot: -5, unlocked: true, req: 'Đồng bộ 4 Mùa' },
      { id: 'visa-streak7',  title: 'CHUỖI 7D', sub: 'HẢI CẨU', color: '#0284C7', rot: 9, unlocked: bestStreak >= 7, req: 'Đạt chuỗi 7 ngày' },
      { id: 'visa-done10',   title: 'SÁT THỦ', sub: '10 VIỆC', color: '#9333EA', rot: -9, unlocked: doneTotal >= 10, req: 'Xong 10 việc (' + Math.min(doneTotal, 10) + '/10)' },
      { id: 'visa-travel',   title: 'ĐI BỤI', sub: 'BƯU THIẾP', color: '#EA580C', rot: 5, unlocked: soul.postcards.length >= 1, req: 'Nhận 1 Bưu thiếp' },
      { id: 'visa-receipt',  title: 'THU NGÂN', sub: 'HÓA ĐƠN', color: '#B45309', rot: -6, unlocked: soul.receipts.length >= 1, req: 'Xé 1 Hóa đơn cuối ngày' },
      { id: 'visa-streak30', title: 'QUÝ TỘC', sub: 'THIÊN NGA', color: '#BE123C', rot: 7, unlocked: bestStreak >= 30, req: 'Đạt chuỗi 30 ngày' }
    ];
  }

  /* --------------------------------------------------------------------------
     7. GIAO DIỆN MODAL "SỔ CÓ HỒN" (8 TAB)
     -------------------------------------------------------------------------- */
  var activeTab = 'chat';
  var selectedPostcardId = null;
  var currentReceipt = null;
  var receiptTorn = false;

  function renderSoulModal() {
    var modal = document.getElementById('inkSoulModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'inkSoulModal';
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeSoulModal();
      });
      document.body.appendChild(modal);
    }

    var tabs = [
      { id: 'chat',     label: '💬 Hội Nói Xấu', dot: soul.chatUnread > 0 },
      { id: 'tabloid',  label: '📰 Nhật Báo',     dot: false },
      { id: 'receipt',  label: '🧾 Hóa Đơn',      dot: false },
      { id: 'postcard', label: '📮 Đi Bụi',       dot: soul.unreadPostcards > 0 },
      { id: 'notes',    label: '🖍️ Dạ Quang & Note', dot: false },
      { id: 'stars',    label: '⭐ Hũ Sao',       dot: false },
      { id: 'origami',  label: '🔺 Gấp Giấy',     dot: false },
      { id: 'passport', label: '🛂 Hộ Chiếu',     dot: false }
    ];

    modal.innerHTML =
      '<div class="soul-sheet" role="dialog" aria-label="Sổ Có Hồn InkDay">' +
        '<div class="soul-head">' +
          '<h3 class="soul-title">📖 Sổ Có Hồn InkDay</h3>' +
          '<button type="button" class="soul-close" id="soulCloseBtn" aria-label="Đóng">✕</button>' +
        '</div>' +
        '<div class="soul-tabs" id="soulTabsBar">' +
          tabs.map(function (t) {
            return '<button type="button" class="soul-tab ' + (activeTab === t.id ? 'active' : '') + '" data-st="' + t.id + '">' +
              t.label + (t.dot ? '<span class="soul-tab-dot"></span>' : '') +
            '</button>';
          }).join('') +
        '</div>' +
        '<div class="soul-body" id="soulBody"></div>' +
      '</div>';

    modal.querySelector('#soulCloseBtn').addEventListener('click', closeSoulModal);
    modal.querySelectorAll('[data-st]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-st');
        safePlaySound('tap');
        renderSoulModal();
      });
    });

    var body = modal.querySelector('#soulBody');
    if (activeTab === 'chat') renderChatTab(body);
    else if (activeTab === 'tabloid') renderTabloidTab(body);
    else if (activeTab === 'receipt') renderReceiptTab(body);
    else if (activeTab === 'postcard') renderPostcardTab(body);
    else if (activeTab === 'notes') renderNotesTab(body);
    else if (activeTab === 'stars') renderStarsTab(body);
    else if (activeTab === 'origami') renderOrigamiTab(body);
    else if (activeTab === 'passport') renderPassportTab(body);

    updateDockBadge();
  }

  /* --- TAB 1: GROUP CHAT NÓI XẤU --- */
  function renderChatTab(body) {
    ensureDailyChat();
    var hadUnread = soul.chatUnread > 0;
    if (hadUnread) {
      soul.chatUnread = 0;
      saveSoulData();
      updateDockBadge();
    }

    var msgsHtml = soul.chatLog.map(function (m) {
      var isMe = m.who === 'me';
      var bubbleText = m.recalled && !m.peeked
        ? '<i>[Tin nhắn đã được thu hồi]</i> <button type="button" class="soul-btn" data-peek="' + m.id + '" style="padding:2px 6px;font-size:10px;margin-left:4px;">👁️ Đọc lén</button>'
        : escHtml(m.text);
      return (
        '<div class="soul-msg ' + (isMe ? 'me' : '') + '">' +
          '<span class="soul-ava">' + (m.ava || '🐰') + '</span>' +
          '<div class="soul-bubble ' + (m.recalled && !m.peeked ? 'recalled' : '') + '">' +
            (!isMe ? '<div class="soul-sender">' + escHtml(m.name) + '</div>' : '') +
            '<div>' + bubbleText + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    body.innerHTML =
      '<div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:7px;">Nhóm chat mật <b>"Hội Gánh Deadline"</b> (Thỏ • Hải Cẩu • Thiên Nga). Tin nhắn tự cập nhật theo hành động thật của bạn hôm nay!</div>' +
      '<div class="soul-chat-box" id="soulChatBox">' + msgsHtml + '<div class="soul-typing" id="soulTyping"></div></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
        CHAT_REPLIES.map(function (r, idx) {
          return '<button type="button" class="soul-btn accent" data-creply="' + idx + '">' + escHtml(r.label) + '</button>';
        }).join('') +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button type="button" class="soul-btn" id="soulNewGossip">🔄 Rình tiếp chuyện mới</button>' +
      '</div>';

    var box = body.querySelector('#soulChatBox');
    if (box) box.scrollTop = box.scrollHeight;

    // Hiệu ứng BỊ BẮT QUẢ TANG: vội vàng thu hồi tin nhắn nói xấu!
    if (hadUnread) {
      var juicyMsg = soul.chatLog.find(function (m) { return m.juicy && !m.recalled; });
      var typingEl = body.querySelector('#soulTyping');
      if (juicyMsg && typingEl) {
        typingEl.textContent = '🐰 Bé Thỏ đang gõ loạn xạ...';
        setTimeout(function () {
          if (activeTab !== 'chat') return;
          soul.chatLog.push({
            id: 'cm-panic-' + Date.now(),
            who: 'bunny',
            name: 'Bé Thỏ',
            ava: '🐰',
            text: 'TOANG RỒI CHỦ SỔ VÔ TỚI NƠI!! THU HỒI MAU MẤY BÀ ƠI!!',
            recalled: false
          });
          juicyMsg.recalled = true;
          saveSoulData();
          playSoulSfx('chat');
          renderChatTab(body);
        }, 1200);
      }
    }

    body.querySelectorAll('[data-peek]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-peek');
        var item = soul.chatLog.find(function (m) { return m.id === id; });
        if (item) {
          item.peeked = true;
          saveSoulData();
          playSoulSfx('chat');
          renderChatTab(body);
        }
      });
    });

    body.querySelectorAll('[data-creply]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var r = CHAT_REPLIES[parseInt(btn.getAttribute('data-creply'), 10)];
        if (!r) return;
        soul.chatLog.push({ id: 'cm-me-' + Date.now(), who: 'me', name: 'Chủ sổ', ava: '😎', text: r.label });
        var avaMap = { bunny: ['🐰', 'Bé Thỏ'], seal: ['🦭', 'Hải Cẩu'], swan: ['🦢', 'Thiên Nga'] };
        var pair = avaMap[r.replyBy] || ['🐰', 'Bé Thỏ'];
        soul.chatLog.push({ id: 'cm-re-' + (Date.now() + 1), who: r.replyBy, name: pair[1], ava: pair[0], text: r.replyBy === 'seal' ? r.text : r.text });
        if (soul.chatLog.length > 35) soul.chatLog = soul.chatLog.slice(-35);
        saveSoulData();
        playSoulSfx('chat');
        renderChatTab(body);
      });
    });

    body.querySelector('#soulNewGossip').addEventListener('click', function () {
      var fresh = buildTodayGossipThread();
      soul.chatLog = fresh.map(function (m, idx) {
        return { id: 'cm-' + Date.now() + '-' + idx, who: m.who, name: m.name, ava: m.ava, text: m.text, juicy: Boolean(m.juicy), recalled: false, peeked: false };
      });
      soul.chatUnread = 1;
      saveSoulData();
      playSoulSfx('chat');
      renderChatTab(body);
    });
  }

  /* --- TAB 2: NHẬT BÁO LÁ CẢI --- */
  function renderTabloidTab(body) {
    body.innerHTML =
      '<div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;">' +
        '<button type="button" class="soul-btn accent" id="soulTabloidRoll">🔄 Đổi giật tít</button>' +
        '<button type="button" class="soul-btn primary" id="soulTabloidPng">📸 Tải ảnh PNG khoe Story</button>' +
      '</div>' +
      '<canvas id="soulTabloidCanvas" class="soul-canvas-preview"></canvas>';

    var cv = body.querySelector('#soulTabloidCanvas');
    renderTabloidCanvas(cv);

    body.querySelector('#soulTabloidRoll').addEventListener('click', function () {
      tabloidVariant += 1;
      playSoulSfx('fold');
      renderTabloidCanvas(cv);
    });
    body.querySelector('#soulTabloidPng').addEventListener('click', function () {
      downloadCanvasPng(cv, 'nhat-bao-inkday-' + formatDateKeySafe(new Date()) + '.png');
    });
  }

  /* --- TAB 3: MÁY IN HÓA ĐƠN CUỐI NGÀY --- */
  function renderReceiptTab(body) {
    if (!currentReceipt) currentReceipt = buildTodayReceiptData();
    var rc = currentReceipt;

    var rowsHtml = rc.items.map(function (it) {
      return '<div class="soul-rc-row"><span>' + escHtml(it.name) + '</span><b>' + escHtml(it.val) + '</b></div>';
    }).join('');

    var archiveHtml = soul.receipts.length > 0
      ? '<div class="soul-card" style="margin-top:10px;"><div style="font-family:var(--font-hand);font-weight:800;font-size:12.5px;margin-bottom:6px;">🗂️ Hóa đơn đã xé lưu (' + soul.receipts.length + ')</div>' +
        soul.receipts.slice(0, 5).map(function (r) {
          return '<div style="display:flex;justify-content:space-between;font-size:12px;padding:3px 0;border-bottom:1px dashed rgba(34,26,38,0.15);"><span>🧾 ' + formatVnDate(r.date) + ' (' + r.doneCount + ' việc)</span><b>+' + r.totalXu + ' xu</b></div>';
        }).join('') + '</div>'
      : '';

    body.innerHTML =
      '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;">' +
        '<button type="button" class="soul-btn accent" id="soulPrintBtn">🖨️ In lại hóa đơn hôm nay</button>' +
        '<button type="button" class="soul-btn primary" id="soulTearBtn">✂️ Xé rẹt &amp; Lưu kho</button>' +
        '<button type="button" class="soul-btn" id="soulRcPngBtn">📸 Xuất PNG</button>' +
      '</div>' +
      '<div class="soul-printer-slot"></div>' +
      '<div class="soul-receipt-wrap">' +
        '<div class="soul-receipt-paper ' + (receiptTorn ? 'torn' : 'printing') + '" id="soulReceiptPaper">' +
          '<div style="text-align:center;font-weight:800;font-size:14px;">★ INKDAY MART ★</div>' +
          '<div style="text-align:center;font-size:10.5px;margin-bottom:6px;">HÓA ĐƠN NHÂN PHẨM • ' + formatVnDate(rc.date) + '</div>' +
          '<div style="border-top:1.5px dashed #221A26;margin:6px 0;"></div>' +
          rowsHtml +
          '<div style="border-top:1.5px dashed #221A26;margin:6px 0;"></div>' +
          '<div class="soul-rc-row" style="font-size:13px;"><b>TỔNG THU HOẠCH</b><b>+' + rc.totalXu + ' XU</b></div>' +
          '<div style="margin-top:8px;font-size:11px;font-family:var(--font-hand,sans-serif);">' + escHtml(rc.cashierNote) + '</div>' +
          '<div style="text-align:center;letter-spacing:2px;margin-top:8px;font-weight:800;">||| || ||| | |||| |||</div>' +
        '</div>' +
      '</div>' +
      archiveHtml;

    body.querySelector('#soulPrintBtn').addEventListener('click', function () {
      receiptTorn = false;
      currentReceipt = buildTodayReceiptData();
      playSoulSfx('print');
      safeVibrate([12, 20, 12]);
      renderReceiptTab(body);
    });

    body.querySelector('#soulTearBtn').addEventListener('click', function () {
      receiptTorn = true;
      playSoulSfx('tear');
      safeVibrate(22);
      var paper = body.querySelector('#soulReceiptPaper');
      if (paper) {
        paper.classList.remove('printing');
        paper.classList.add('torn');
      }
      var exists = soul.receipts.some(function (x) { return x.id === currentReceipt.id; });
      if (!exists) {
        soul.receipts.unshift(currentReceipt);
        if (soul.receipts.length > 15) soul.receipts.pop();
        saveSoulData();
      }
      safeToast('✂️ Xé rẹt! Đã cất Hóa Đơn Nhân Phẩm vào kho!');
      setTimeout(function () { if (activeTab === 'receipt') renderReceiptTab(body); }, 520);
    });

    body.querySelector('#soulRcPngBtn').addEventListener('click', function () {
      var pngCv = renderReceiptToPngCanvas(currentReceipt);
      downloadCanvasPng(pngCv, 'hoa-don-inkday-' + currentReceipt.date + '.png');
    });
  }

  /* --- TAB 4: BƯU THIẾP LINH VẬT TRỐN NHÀ ĐI BỤI --- */
  function renderPostcardTab(body) {
    if (soul.unreadPostcards > 0) {
      soul.unreadPostcards = 0;
      saveSoulData();
      updateDockBadge();
    }
    if (soul.postcards.length === 0) {
      triggerMascotTrip(true);
    }
    var cur = soul.postcards.find(function (p) { return p.id === selectedPostcardId; }) || soul.postcards[0];
    selectedPostcardId = cur.id;

    var uniquePlaces = {};
    soul.postcards.forEach(function (p) { uniquePlaces[p.placeId] = true; });
    var collectedCnt = Object.keys(uniquePlaces).length;

    body.innerHTML =
      '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:9px;">' +
        '<button type="button" class="soul-btn primary" id="soulSendTrip">🎒 Cho bé đi phượt ngay</button>' +
        '<button type="button" class="soul-btn accent" id="soulPcPng">📸 Tải Bưu Thiếp PNG</button>' +
      '</div>' +
      '<canvas id="soulPcCanvas" class="soul-canvas-preview"></canvas>' +
      '<div class="soul-card">' +
        '<div style="font-family:var(--font-hand);font-weight:800;font-size:13px;margin-bottom:7px;">🗺️ Album Du Lịch (' + collectedCnt + '/' + POSTCARD_PLACES.length + ' địa điểm)</div>' +
        '<div class="soul-pc-grid">' +
          soul.postcards.slice(0, 8).map(function (p) {
            var pl = POSTCARD_PLACES.find(function (x) { return x.id === p.placeId; }) || POSTCARD_PLACES[0];
            var activeCls = p.id === cur.id ? 'border-color:var(--accent-1);background:var(--accent-3);' : '';
            return '<div class="soul-pc-thumb" data-pcid="' + p.id + '" style="' + activeCls + '">' +
              '<div>📮 ' + escHtml(pl.name) + '</div>' +
              '<div style="font-size:10px;opacity:0.75;margin-top:2px;">' + formatVnDate(p.date) + '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';

    var cv = body.querySelector('#soulPcCanvas');
    drawPostcardCanvas(cv, cur);

    body.querySelector('#soulSendTrip').addEventListener('click', function () {
      var newPc = triggerMascotTrip(true);
      selectedPostcardId = newPc.id;
      playSoulSfx('reveal');
      safeToast('📮 Bé vừa đi phượt về và gửi tấm bưu thiếp mới toanh!');
      renderPostcardTab(body);
    });
    body.querySelector('#soulPcPng').addEventListener('click', function () {
      downloadCanvasPng(cv, 'buu-thiep-inkday-' + cur.placeId + '.png');
    });
    body.querySelectorAll('[data-pcid]').forEach(function (el) {
      el.addEventListener('click', function () {
        selectedPostcardId = el.getAttribute('data-pcid');
        safePlaySound('tap');
        renderPostcardTab(body);
      });
    });
  }

  /* --- TAB 5: BÚT DẠ QUANG & STICKY NOTE LẬT GÓC + MỰC TÀNG HÌNH --- */
  var noteColorChoice = 'yellow';
  var noteSecretChoice = false;

  function renderNotesTab(body) {
    var hlCount = Object.keys(soul.highlights).length;

    body.innerHTML =
      '<div class="soul-card">' +
        '<div style="font-family:var(--font-hand);font-weight:800;font-size:13.5px;margin-bottom:6px;">🖍️ Bút Dạ Quang tô trực tiếp lên Lịch tháng (' + hlCount + ' ô đã tô)</div>' +
        '<div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:8px;">' +
          HL_COLORS.map(function (c) {
            return '<button type="button" class="soul-swatch ' + (activeHlColor === c.id ? 'active' : '') + '" data-hlc="' + c.id + '" style="background:' + c.hex + ';" title="' + c.label + '">' + (c.id === 'erase' ? '✕' : '') + '</button>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="soul-btn primary" id="soulStartPaint">🖍️ Tô trực tiếp trên Lịch chính</button>' +
          '<button type="button" class="soul-btn" id="soulClearHl">🧹 Xóa sạch nét tô</button>' +
        '</div>' +
      '</div>' +

      '<div class="soul-card">' +
        '<div style="font-family:var(--font-hand);font-weight:800;font-size:13.5px;margin-bottom:6px;">📝 Giấy Sticky Note &amp; Mực Tàng Hình UV</div>' +
        '<textarea id="soulNoteInput" rows="2" maxlength="120" placeholder="Ghi nhanh câu nhắc, chuyện thầm kín hoặc lảm nhảm..." style="width:100%;padding:8px;border:2px solid var(--ink);border-radius:11px;font-family:var(--font-hand);font-size:13px;background:var(--surface);color:var(--ink);resize:none;"></textarea>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:7px;">' +
          '<div style="display:flex;gap:5px;align-items:center;">' +
            [['yellow', '#FEF08A'], ['pink', '#FBCFE8'], ['mint', '#A7F3D0'], ['sky', '#BAE6FD']].map(function (nc) {
              return '<button type="button" class="soul-swatch ' + (noteColorChoice === nc[0] ? 'active' : '') + '" data-ncol="' + nc[0] + '" style="background:' + nc[1] + ';"></button>';
            }).join('') +
            '<button type="button" class="soul-btn ' + (noteSecretChoice ? 'primary' : '') + '" id="soulSecretToggle" style="padding:4px 8px;font-size:11px;">🔦 Mực tàng hình: ' + (noteSecretChoice ? 'BẬT' : 'TẮT') + '</button>' +
          '</div>' +
          '<button type="button" class="soul-btn accent" id="soulAddNoteBtn">+ Dán Note</button>' +
        '</div>' +
        '<div class="soul-notes-grid">' +
          soul.stickyNotes.map(function (n) {
            return (
              '<div class="soul-sticky soul-sticky-' + (n.color || 'yellow') + '" data-nid="' + n.id + '">' +
                '<button type="button" data-ndel="' + n.id + '" style="position:absolute;top:4px;right:5px;border:none;background:transparent;font-weight:800;cursor:pointer;font-size:12px;color:#221A26;" title="Gỡ note">✕</button>' +
                '<div class="' + (n.secret ? 'soul-sticky-secret-text' : '') + '">' + escHtml(n.text) + '</div>' +
                (n.secret ? '<div style="font-size:9.5px;margin-top:6px;opacity:0.75;">🔦 Chạm vào note để soi đèn UV</div>' : '') +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>';

    body.querySelectorAll('[data-hlc]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeHlColor = b.getAttribute('data-hlc');
        safePlaySound('tap');
        renderNotesTab(body);
      });
    });

    body.querySelector('#soulStartPaint').addEventListener('click', function () {
      isDirectPaintMode = true;
      closeSoulModal();
      renderPaintBar();
      applyCalendarHighlights();
      safeToast('🖍️ Chạm thẳng vào các ô ngày trên Lịch để tô màu!');
    });

    body.querySelector('#soulClearHl').addEventListener('click', function () {
      soul.highlights = {};
      saveSoulData();
      applyCalendarHighlights();
      safeToast('🧹 Đã tẩy sạch nét dạ quang trên lịch.');
      renderNotesTab(body);
    });

    body.querySelectorAll('[data-ncol]').forEach(function (b) {
      b.addEventListener('click', function () {
        noteColorChoice = b.getAttribute('data-ncol');
        safePlaySound('tap');
        renderNotesTab(body);
      });
    });

    body.querySelector('#soulSecretToggle').addEventListener('click', function () {
      noteSecretChoice = !noteSecretChoice;
      safePlaySound('tap');
      renderNotesTab(body);
    });

    body.querySelector('#soulAddNoteBtn').addEventListener('click', function () {
      var txt = (body.querySelector('#soulNoteInput').value || '').trim();
      if (!txt) { safeToast('Gõ vài chữ lên tờ note trước nha!'); return; }
      soul.stickyNotes.unshift({
        id: 'sn-' + Date.now(),
        text: txt,
        color: noteColorChoice,
        secret: noteSecretChoice,
        createdAt: formatDateKeySafe(new Date())
      });
      if (soul.stickyNotes.length > 16) soul.stickyNotes.pop();
      saveSoulData();
      playSoulSfx('fold');
      renderNotesTab(body);
    });

    body.querySelectorAll('[data-ndel]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = b.getAttribute('data-ndel');
        soul.stickyNotes = soul.stickyNotes.filter(function (x) { return x.id !== id; });
        saveSoulData();
        playSoulSfx('tear');
        renderNotesTab(body);
      });
    });

    body.querySelectorAll('.soul-sticky').forEach(function (card) {
      card.addEventListener('click', function () {
        if (card.querySelector('.soul-sticky-secret-text')) {
          card.classList.toggle('uv-revealed');
          safePlaySound('tap');
        }
      });
    });
  }

  /* --- TAB 6: HŨ SAO GIẤY TRỌNG LỰC 2D --- */
  function renderStarsTab(body) {
    initStarJarBodies();
    starSim.selectedStar = null;

    body.innerHTML =
      '<div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:7px;text-align:center;">Mỗi việc đã hoàn thành = 1 ngôi sao giấy trong hũ (Boss = sao vàng lớn). <b>Chạm vào 1 ngôi sao bất kỳ</b> để gỡ nếp gấp đọc lại!</div>' +
      '<canvas id="soulStarCanvas" class="soul-interactive-canvas" width="320" height="270"></canvas>' +
      '<div id="soulStarReadout" class="soul-card" style="text-align:center;font-family:var(--font-hand);font-size:13px;font-weight:700;">⭐ Đang chứa ' + starSim.stars.length + ' ngôi sao giấy — Lắc hũ hoặc chạm sao để mở!</div>' +
      '<div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;">' +
        '<button type="button" class="soul-btn primary" id="soulShakeJarBtn">✨ Lắc hũ sao</button>' +
        '<button type="button" class="soul-btn accent" id="soulGyroBtn">📱 ' + (starSim.gyroEnabled ? 'Đang nghiêng theo máy' : 'Bật nghiêng điện thoại') + '</button>' +
      '</div>';

    var cv = body.querySelector('#soulStarCanvas');
    starSim.canvas = cv;
    starSim.gx = 0;
    starSim.gy = 420;

    cv.addEventListener('pointerdown', function (e) {
      var r = cv.getBoundingClientRect();
      var x = (e.clientX - r.left) * (cv.width / r.width);
      var y = (e.clientY - r.top) * (cv.height / r.height);
      var hit = null;
      for (var i = starSim.stars.length - 1; i >= 0; i--) {
        var s = starSim.stars[i];
        if (Math.hypot(x - s.x, y - s.y) <= s.r + 7) {
          hit = s;
          break;
        }
      }
      var readout = body.querySelector('#soulStarReadout');
      if (hit) {
        starSim.selectedStar = hit;
        hit.vy = -170;
        hit.vrot = 6;
        playSoulSfx('clink');
        safeVibrate(12);
        if (readout) {
          readout.innerHTML = '⭐ <b>' + escHtml(hit.title) + '</b><div style="font-size:11px;opacity:0.75;margin-top:2px;">Hoàn thành ngày ' + formatVnDate(hit.date) + '</div>';
        }
      } else {
        shakeStarJar();
      }
    });

    body.querySelector('#soulShakeJarBtn').addEventListener('click', shakeStarJar);
    body.querySelector('#soulGyroBtn').addEventListener('click', function () {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then(function (res) {
          if (res === 'granted') {
            starSim.gyroEnabled = true;
            safeToast('📱 Đã bật cảm biến! Nghiêng điện thoại qua lại đi nè!');
            renderStarsTab(body);
          }
        }).catch(function () {
          safeToast('Trình duyệt chưa cấp quyền cảm biến — bấm Lắc hũ sao vẫn chơi siêu vui nha!');
        });
      } else {
        starSim.gyroEnabled = !starSim.gyroEnabled;
        if (!starSim.gyroEnabled) { starSim.gx = 0; starSim.gy = 420; }
        safeToast(starSim.gyroEnabled ? '📱 Đã bật nghiêng theo điện thoại!' : 'Đã khóa trọng lực đứng yên.');
        renderStarsTab(body);
      }
    });

    if (starSim.raf) window.cancelAnimationFrame(starSim.raf);
    starSim.raf = window.requestAnimationFrame(stepStarJarLoop);
  }

  /* --- TAB 7: GẤP GIẤY ĐÔNG - TÂY - NAM - BẮC --- */
  function renderOrigamiTab(body) {
    origamiState.phase = 'idle';
    body.innerHTML =
      '<div style="display:flex;gap:6px;justify-content:center;margin-bottom:9px;flex-wrap:wrap;">' +
        '<button type="button" class="soul-btn ' + (origamiState.mode === 'task' ? 'primary' : '') + '" data-omode="task">🎯 Bốc việc chưa làm</button>' +
        '<button type="button" class="soul-btn ' + (origamiState.mode === 'reward' ? 'primary' : '') + '" data-omode="reward">🍵 Bốc kèo tự thưởng</button>' +
      '</div>' +
      '<canvas id="soulOrigamiCanvas" class="soul-interactive-canvas" width="260" height="220"></canvas>' +
      '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:9px;">' +
        [3, 4, 5, 6].map(function (num) {
          return '<button type="button" class="soul-btn accent" data-ostep="' + num + '">Chọn số ' + num + '</button>';
        }).join('') +
      '</div>' +
      '<div id="soulOrigamiResult" class="soul-card" style="text-align:center;font-family:var(--font-hand);font-size:13px;font-weight:700;">🔺 Chọn một con số (3–6) để tờ giấy Đông–Tây–Nam–Bắc chỉ điểm!</div>';

    var cv = body.querySelector('#soulOrigamiCanvas');
    drawOrigamiCanvas(cv);

    body.querySelectorAll('[data-omode]').forEach(function (b) {
      b.addEventListener('click', function () {
        origamiState.mode = b.getAttribute('data-omode');
        safePlaySound('tap');
        renderOrigamiTab(body);
      });
    });

    body.querySelectorAll('[data-ostep]').forEach(function (b) {
      b.addEventListener('click', function () {
        runOrigamiPick(parseInt(b.getAttribute('data-ostep'), 10), cv);
      });
    });
  }

  /* --- TAB 8: HỘ CHIẾU THỜI GIAN & ĐÓNG MỘC --- */
  function renderPassportTab(body) {
    var visas = getPassportVisas();
    var stampedCnt = visas.filter(function (v) { return soul.stampedVisas.indexOf(v.id) !== -1; }).length;

    body.innerHTML =
      '<div class="soul-passport-cover">' +
        '<div>' +
          '<div style="font-size:10px;letter-spacing:1.4px;opacity:0.85;">INKDAY TIME PASSPORT</div>' +
          '<div style="font-family:var(--font-hand);font-size:17px;font-weight:800;">🛂 Hộ Chiếu Thời Gian</div>' +
        '</div>' +
        '<div style="text-align:right;font-family:var(--font-hand);font-size:13px;font-weight:800;">' + stampedCnt + '/' + visas.length + ' mộc</div>' +
      '</div>' +
      '<div class="soul-visa-grid">' +
        visas.map(function (v) {
          var isStamped = soul.stampedVisas.indexOf(v.id) !== -1;
          if (isStamped) {
            return (
              '<div class="soul-visa-slot">' +
                '<div class="soul-visa-stamp" style="color:' + v.color + ';transform:rotate(' + v.rot + 'deg);--rot:' + v.rot + 'deg;">' +
                  '<span>★</span><span>' + escHtml(v.title) + '</span><span>' + escHtml(v.sub) + '</span>' +
                '</div>' +
                '<div style="font-size:10.5px;font-weight:700;opacity:0.75;">' + escHtml(v.req) + '</div>' +
              '</div>'
            );
          }
          if (v.unlocked) {
            return (
              '<div class="soul-visa-slot" style="background:#FFFBEB;">' +
                '<div style="font-family:var(--font-hand);font-weight:800;font-size:12px;color:#B45309;">✨ Đủ điều kiện!</div>' +
                '<div style="font-size:11px;margin-bottom:4px;">' + escHtml(v.title + ' ' + v.sub) + '</div>' +
                '<button type="button" class="soul-btn primary" data-stamp="' + v.id + '" style="padding:4px 9px;font-size:11px;">Đóng mộc CỘP!</button>' +
              '</div>'
            );
          }
          return (
            '<div class="soul-visa-slot" style="opacity:0.55;">' +
              '<div style="font-size:20px;">🔒</div>' +
              '<div style="font-family:var(--font-hand);font-weight:800;font-size:11.5px;">' + escHtml(v.title) + '</div>' +
              '<div style="font-size:10px;">' + escHtml(v.req) + '</div>' +
            '</div>'
          );
        }).join('') +
      '</div>';

    body.querySelectorAll('[data-stamp]').forEach(function (b) {
      b.addEventListener('click', function () {
        var vid = b.getAttribute('data-stamp');
        if (soul.stampedVisas.indexOf(vid) === -1) {
          soul.stampedVisas.push(vid);
          saveSoulData();
        }
        playSoulSfx('stamp');
        safeVibrate([18, 20]);
        renderPassportTab(body);
        var stamps = body.querySelectorAll('.soul-visa-stamp');
        if (stamps.length) {
          stamps[stamps.length - 1].classList.add('slam');
        }
        safeToast('🛂 CỘP! Đã đóng thêm 1 dấu mộc vào Hộ Chiếu Thời Gian!');
      });
    });
  }

  function openSoulModal(tab) {
    if (tab) activeTab = tab;
    renderSoulModal();
    var m = document.getElementById('inkSoulModal');
    if (m) m.classList.add('open');
  }

  function closeSoulModal() {
    var m = document.getElementById('inkSoulModal');
    if (m) m.classList.remove('open');
    if (starSim.raf) {
      window.cancelAnimationFrame(starSim.raf);
      starSim.raf = null;
    }
  }

  /* --------------------------------------------------------------------------
     8. GẮN DUY NHẤT 1 NÚT VÀO KHAY TIỆN ÍCH (#tidyItems) & HOOK TỰ ĐỘNG
     -------------------------------------------------------------------------- */
  function updateDockBadge() {
    var badge = document.getElementById('soulDockBadge');
    if (!badge) return;
    var total = (soul.chatUnread || 0) + (soul.unreadPostcards || 0);
    if (total > 0) {
      badge.textContent = total > 9 ? '9+' : String(total);
      badge.classList.add('show');
    } else {
      badge.textContent = '';
      badge.classList.remove('show');
    }
    if (window.InkDayTidy && typeof window.InkDayTidy.refresh === 'function') {
      window.InkDayTidy.refresh();
    }
  }

  function mountSoulButtonInUtilityTray() {
    var tidyItems = document.getElementById('tidyItems');
    if (!tidyItems) return false;

    var btn = document.getElementById('soulDockBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'soulDockBtn';
      btn.className = 'tidy-adopted-btn tidy-order-1';
      btn.innerHTML = '📖 Sổ Có Hồn<span class="badge" id="soulDockBadge"></span>';
      btn.addEventListener('click', function () {
        safePlaySound('tap');
        openSoulModal();
      });
    }

    if (btn.parentNode !== tidyItems) {
      tidyItems.appendChild(btn);
    }

    var tray = document.getElementById('inkdayUtilityTray');
    if (tray) tray.classList.remove('tidy-empty');
    var dockBtn = document.getElementById('tidyDockBtn');
    if (dockBtn) dockBtn.classList.remove('tidy-empty-btn');

    updateDockBadge();
    return true;
  }

  // Theo dõi số lần vào Tủ Đồ trong ngày để Group Chat nói xấu đúng thực tế!
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.bottom-dock button, #btnShop, #btnOpenShop') : null;
    if (t && /tủ\s*(đồ|thỏ)/i.test(t.textContent || '')) {
      var today = formatDateKeySafe(new Date());
      if (!soul.wardrobeVisitsToday || soul.wardrobeVisitsToday.date !== today) {
        soul.wardrobeVisitsToday = { date: today, count: 0 };
      }
      soul.wardrobeVisitsToday.count += 1;
      saveSoulData();
    }
  }, { passive: true });

  // Bọc renderAll để tự tô lại Bút Dạ Quang trên lịch mỗi khi đổi tháng/ngày
  if (typeof window.renderAll === 'function') {
    var prevRenderAll = window.renderAll;
    window.renderAll = function () {
      prevRenderAll();
      applyCalendarHighlights();
      mountSoulButtonInUtilityTray();
    };
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeSoulModal();
      if (isDirectPaintMode) {
        isDirectPaintMode = false;
        renderPaintBar();
      }
    }
  });

  /* --------------------------------------------------------------------------
     9. KHỞI CHẠY & KIỂM TRA BƯU THIẾP ĐI BỤI TỰ ĐỘNG
     -------------------------------------------------------------------------- */
  function bootSoulAddon() {
    injectSoulStyles();
    ensureDailyChat();

    // Nếu người dùng rời app quá 2 tiếng -> Linh vật tự trốn nhà đi bụi gửi về 1 Bưu thiếp!
    var awayHours = (Date.now() - (soul.lastVisitTs || Date.now())) / 3600000;
    if (awayHours >= 2) {
      triggerMascotTrip(false);
    }
    soul.lastVisitTs = Date.now();
    saveSoulData();

    mountSoulButtonInUtilityTray();
    applyCalendarHighlights();

    // Thử gắn lại vài nhịp trong trường hợp ui-tidy-addon.js nạp sau
    setTimeout(function () { mountSoulButtonInUtilityTray(); applyCalendarHighlights(); }, 350);
    setTimeout(function () { mountSoulButtonInUtilityTray(); applyCalendarHighlights(); }, 1200);
    setTimeout(function () { mountSoulButtonInUtilityTray(); applyCalendarHighlights(); }, 2800);
  }

  window.InkDaySoul = {
    version: '1.0',
    open: openSoulModal,
    close: closeSoulModal,
    triggerTrip: function () { return triggerMascotTrip(true); },
    refreshHighlights: applyCalendarHighlights
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSoulAddon);
  } else {
    bootSoulAddon();
  }
})();
