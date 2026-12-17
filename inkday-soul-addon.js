/* ============================================================================
   INKDAY SOUL ADD-ON v2.1 
   Nâng cấp toàn diện:
     - Engine vẽ tay "InkSketch v2.1" (nét mực nâu mận ấm #352333, màu nước mềm,
       tỷ lệ chibi liền lạc cho Thỏ Mochi / Hải Cẩu Pudding / Thiên Nga Odette)
     - Engine Pixel 8-bit thật (html.px-mode tự động chuyển khung viền, bóng đổ,
       canvas primitive, nền giấy, sticker SVG & sprite linh vật sang lưới 8-bit)
     - Delta-time chuẩn 60Hz/120Hz, offscreen paper cache, không alloc DOM/frame
     - Lưu trữ v3 tương thích ngược 100% inkday_soul_v1 + hỗ trợ Auto-Chat 20p
   Chuẩn ES2017 sạch 100% cho Safari iOS / Android / Chrome / Edge.
   ============================================================================ */
(function () {
  'use strict';

  if (
    window.__INKDAY_SOUL_V1_LOADED__ ||
    window.__INKDAY_SOUL_V2_LOADED__ ||
    window.__INKDAY_SOUL_V21_LOADED__
  ) {
    return;
  }
  window.__INKDAY_SOUL_V1_LOADED__ = true;
  window.__INKDAY_SOUL_V2_LOADED__ = true;
  window.__INKDAY_SOUL_V21_LOADED__ = true;

  var STORAGE_KEY = 'inkday_soul_v1';
  var DATA_VERSION = 3;
  var AUTO_CHAT_INTERVAL_MS = 20 * 60 * 1000;
  var MAX_CHAT_LOG = 120;
  var MAX_CUSTOM_STARS = 30;
  var MAX_LITTLE_JOYS = 60;
  var MAX_STICKY_NOTES = 24;
  var MAX_RECEIPTS = 24;
  var MAX_POSTCARDS = 32;
  var MAX_CAPSULES = 30;

  /* --------------------------------------------------------------------------
     1. HÀM TIỆN ÍCH AN TOÀN & TƯƠNG THÍCH HOST APP
     -------------------------------------------------------------------------- */
  var internalToastTimer = null;

  function safeToast(msg) {
    if (!msg) return;
    try {
      if (typeof window.showToast === 'function') {
        window.showToast(msg);
        return;
      }
      if (typeof showToast === 'function') {
        showToast(msg);
        return;
      }
    } catch (_) {}
    try {
      var el = document.getElementById('soulFallbackToast');
      if (!el) {
        el = document.createElement('div');
        el.id = 'soulFallbackToast';
        document.body.appendChild(el);
      }
      el.textContent = String(msg);
      el.classList.add('show');
      if (internalToastTimer) clearTimeout(internalToastTimer);
      internalToastTimer = setTimeout(function () {
        if (el) el.classList.remove('show');
      }, 2600);
    } catch (_) {}
  }

  function safePlaySound(kind) {
    try {
      if (typeof window.playSound === 'function') window.playSound(kind);
      else if (typeof playSound === 'function') playSound(kind);
      else if (kind === 'tap') playSoulSfx('tap');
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
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function formatDateKeySafe(dt) {
    var d = dt instanceof Date && !isNaN(dt.getTime()) ? dt : new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function formatTimeHm(ts) {
    var d = new Date(Number(ts) || Date.now());
    if (isNaN(d.getTime())) d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function parseDateKeySafe(ymd) {
    if (typeof ymd !== 'string') return new Date();
    var p = ymd.split('-');
    if (p.length !== 3) return new Date();
    var d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
    return isNaN(d.getTime()) ? new Date() : d;
  }

  function addDaysKey(ymd, days) {
    var d = parseDateKeySafe(ymd);
    d.setDate(d.getDate() + (Number(days) || 0));
    return formatDateKeySafe(d);
  }

  function daysBetweenKeys(fromYmd, toYmd) {
    var a = parseDateKeySafe(fromYmd);
    var b = parseDateKeySafe(toYmd);
    a.setHours(0, 0, 0, 0);
    b.setHours(0, 0, 0, 0);
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function formatVnDate(ymd) {
    if (typeof ymd !== 'string') return '';
    var p = ymd.split('-');
    if (p.length !== 3) return ymd;
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function getSelectedDateSafe() {
    try {
      if (typeof selectedDate !== 'undefined' && selectedDate) return selectedDate;
      if (window.selectedDate) return window.selectedDate;
    } catch (_) {}
    return formatDateKeySafe(new Date());
  }

  function getHostViewYearMonth() {
    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth();
    try {
      if (typeof viewYear !== 'undefined' && typeof viewYear === 'number') y = viewYear;
      else if (typeof window.viewYear === 'number') y = window.viewYear;
      if (typeof viewMonth !== 'undefined' && typeof viewMonth === 'number') m = viewMonth;
      else if (typeof window.viewMonth === 'number') m = window.viewMonth;
    } catch (_) {}
    try {
      var titleEl = document.querySelector('#monthTitle, .cal-title, .month-label, [data-month-title]');
      if (titleEl && titleEl.textContent) {
        var mt = titleEl.textContent.match(/(?:tháng|thg|month)?\s*(\d{1,2})\s*[\/\-,\s]+\s*(20\d{2})/i);
        if (mt) {
          var pm = parseInt(mt[1], 10) - 1;
          var py = parseInt(mt[2], 10);
          if (pm >= 0 && pm <= 11 && py >= 2020 && py <= 2100) {
            m = pm;
            y = py;
          }
        }
      }
    } catch (_) {}
    return { year: y, month: m };
  }

  function getHostState() {
    try {
      if (typeof state !== 'undefined' && state && typeof state === 'object') return state;
      if (window.state && typeof window.state === 'object') return window.state;
    } catch (_) {}
    return {
      tasks: [],
      coins: 0,
      maxStreak: 0,
      activeMascot: 'bunny',
      energyByDate: {},
      weatherByDate: {}
    };
  }

  function isPixelMode() {
    return document.documentElement.classList.contains('px-mode');
  }

  function isMobileViewport() {
    return window.innerWidth <= 739;
  }

  function isTouchPrimary() {
    return ('ontouchstart' in window) || (navigator && navigator.maxTouchPoints > 0);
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

  function clampNum(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function closestSafe(el, selector) {
    if (!el) return null;
    if (typeof el.closest === 'function') return el.closest(selector);
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.matches && cur.matches(selector)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  function isTypingElement(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el.isContentEditable);
  }

  /* Chuẩn hóa Canvas HiDPI — chỉ resize & ghi DOM attribute khi thực sự thay đổi */
  function setupHiDPICanvas(canvas, logicalW, logicalH, maxDpr) {
    if (!canvas) return null;
    var px = isPixelMode();
    var dpr = px ? 1 : clampNum(window.devicePixelRatio || 1, 1, maxDpr || 2.5);
    var bw = Math.round(logicalW * dpr);
    var bh = Math.round(logicalH * dpr);
    var pxStr = px ? '1' : '0';
    var lwStr = String(logicalW);
    var lhStr = String(logicalH);
    var dprStr = String(dpr);

    if (
      canvas.width !== bw ||
      canvas.height !== bh ||
      canvas.getAttribute('data-px') !== pxStr ||
      canvas.getAttribute('data-dpr') !== dprStr
    ) {
      canvas.width = bw;
      canvas.height = bh;
      canvas.setAttribute('data-lw', lwStr);
      canvas.setAttribute('data-lh', lhStr);
      canvas.setAttribute('data-dpr', dprStr);
      canvas.setAttribute('data-px', pxStr);
    }
    var g = canvas.getContext('2d');
    if (!g) return null;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = !px;
    return g;
  }

  /* --------------------------------------------------------------------------
     2. WEB AUDIO API — TỰ ĐỒNG BỘ CHẤT ÂM GIẤY TAY & 8-BIT PIXEL OFFLINE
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
      var px = isPixelMode();
      var tone = function (freq, delay, dur, type, vol, toFreq) {
        var osc = ac.createOscillator();
        var g = ac.createGain();
        osc.type = px && type === 'sine' ? 'square' : (type || 'sine');
        osc.frequency.setValueAtTime(freq, now + delay);
        if (toFreq) {
          osc.frequency.exponentialRampToValueAtTime(toFreq, now + delay + dur);
        }
        var peak = px && osc.type === 'square' ? (vol || 0.03) * 0.55 : (vol || 0.038);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(peak, now + delay + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.025);
      };
      var noise = function (delay, dur, freq, vol, q) {
        var len = Math.max(1, Math.floor(ac.sampleRate * dur));
        var buf = ac.createBuffer(1, len, ac.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) {
          var v = Math.random() * 2 - 1;
          d[i] = px ? (v > 0 ? 0.7 : -0.7) : v;
        }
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

      if (kind === 'tap') {
        tone(640, 0, 0.055, 'sine', 0.024, 840);
      } else if (kind === 'print') {
        for (var i = 0; i < 8; i++) {
          noise(i * 0.07, 0.036, 2200 + (i % 3) * 400, 0.028, 3.0);
          tone(420 + (i % 2) * 90, i * 0.07, 0.034, 'square', 0.011);
        }
      } else if (kind === 'tear') {
        noise(0, 0.24, 3200, 0.055, 1.4);
        noise(0.06, 0.16, 4800, 0.04, 2.0);
      } else if (kind === 'stamp' || kind === 'wax') {
        tone(145, 0, 0.14, 'triangle', 0.085, 54);
        noise(0, 0.075, 880, 0.048, 1.0);
        if (kind === 'wax') tone(520, 0.08, 0.14, 'sine', 0.026, 690);
      } else if (kind === 'unseal') {
        noise(0, 0.1, 2800, 0.035, 1.8);
        tone(523.25, 0.05, 0.18, 'triangle', 0.036);
        tone(659.25, 0.14, 0.18, 'triangle', 0.036);
        tone(783.99, 0.23, 0.22, 'triangle', 0.042);
        tone(1046.5, 0.34, 0.3, 'sine', 0.036);
      } else if (kind === 'fold') {
        noise(0, 0.08, 2400, 0.032, 2.2);
        tone(560, 0.01, 0.07, 'sine', 0.022, 740);
      } else if (kind === 'chat') {
        tone(px ? 740 : 680, 0, 0.075, 'sine', 0.03, px ? 980 : 940);
      } else if (kind === 'clink') {
        tone(1460 + Math.random() * 440, 0, 0.11, 'sine', 0.022, 2020);
      } else if (kind === 'pour') {
        for (var p = 0; p < 6; p++) {
          noise(p * 0.065, 0.07, 1100 + p * 160, 0.022, 2.6);
          tone(360 + p * 55, p * 0.065, 0.06, 'sine', 0.015);
        }
      } else if (kind === 'chime') {
        tone(528, 0, 0.65, 'sine', 0.025);
        tone(792, 0.08, 0.52, 'sine', 0.016);
      } else if (kind === 'reveal') {
        tone(523.25, 0, 0.11, 'triangle', 0.036);
        tone(659.25, 0.09, 0.11, 'triangle', 0.036);
        tone(783.99, 0.18, 0.2, 'triangle', 0.042);
      }
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
     3. XUẤT & CHIA SẺ ẢNH PNG ĐA NỀN TẢNG
     -------------------------------------------------------------------------- */
  function showImageFallbackPreview(dataUrl, filename) {
    var old = document.getElementById('soulImgPreviewOverlay');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var wrap = document.createElement('div');
    wrap.id = 'soulImgPreviewOverlay';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:10099;background:rgba(18,14,28,0.84);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;gap:12px;';
    wrap.innerHTML =
      '<div style="color:#FFFDF7;font-family:var(--font-hand,sans-serif);font-size:14px;font-weight:800;text-align:center;">📱 Nhấn giữ vào ảnh để Lưu về máy / Chia sẻ (' + escHtml(filename) + ')</div>' +
      '<img src="' + dataUrl + '" alt="Preview" style="max-width:min(92vw,460px);max-height:72vh;border-radius:' + (isPixelMode() ? '0' : '14px') + ';border:3px solid #FFFDF7;box-shadow:0 12px 32px rgba(0,0,0,0.4);' + (isPixelMode() ? 'image-rendering:pixelated;' : '') + '" />' +
      '<button type="button" class="soul-btn primary" id="soulCloseImgPreview">Đóng khung xem ảnh</button>';
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.id === 'soulCloseImgPreview') {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }
    });
    document.body.appendChild(wrap);
  }

  function downloadCanvasPng(canvas, filename, preferShare) {
    if (!canvas) return;
    var safeName = filename || ('inkday-soul-' + formatDateKeySafe(new Date()) + '.png');
    try {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob(function (blob) {
          if (!blob) {
            try {
              showImageFallbackPreview(canvas.toDataURL('image/png'), safeName);
            } catch (_) {}
            return;
          }
          if (preferShare && navigator && typeof navigator.share === 'function' && typeof File === 'function') {
            try {
              var shareFile = new File([blob], safeName, { type: 'image/png' });
              if (!navigator.canShare || navigator.canShare({ files: [shareFile] })) {
                navigator.share({
                  files: [shareFile],
                  title: 'Sổ Có Hồn InkDay',
                  text: 'Kỷ niệm từ Sổ Có Hồn InkDay ✨'
                }).then(function () {
                  playSoulSfx('reveal');
                }).catch(function () {});
                return;
              }
            } catch (_) {}
          }
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = safeName;
          a.rel = 'noopener';
          document.body.appendChild(a);
          a.click();
          setTimeout(function () {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          }, 180);
          safeToast('📸 Đã xuất ảnh ' + safeName + '!');
          playSoulSfx('reveal');
        }, 'image/png');
        return;
      }
      showImageFallbackPreview(canvas.toDataURL('image/png'), safeName);
      playSoulSfx('reveal');
    } catch (_) {
      safeToast('Không xuất trực tiếp được trên trình duyệt này, bạn chụp màn hình giúp mình nha!');
    }
  }

  /* --------------------------------------------------------------------------
     4. LƯU TRỮ DỮ LIỆU v3 (TƯƠNG THÍCH NGƯỢC inkday_soul_v1 + AUTO-CHAT 20P)
     -------------------------------------------------------------------------- */
  function createDefaultCapsules() {
    var today = formatDateKeySafe(new Date());
    return [
      {
        id: 'tc-welcome-v2',
        title: 'Gửi người đang cố gắng mỗi ngày ✨',
        body: 'Chào chủ sổ thân thương!\nDù hôm nay bạn tick được thật nhiều việc hay chỉ vừa đủ sức đi qua một ngày dài, tụi mình (Thỏ Mochi, Hải Cẩu & Thiên Nga) vẫn muốn nhắc rằng: Bạn đã làm rất tốt rồi đó.\nHãy bước từng bước nhỏ, uống đủ nước và dịu dàng với chính mình nha!',
        from: 'Hội Linh Vật InkDay',
        createdAt: today,
        unlockDate: today,
        waxColor: 'rose',
        crest: 'heart',
        opened: false,
        emergencyOk: true
      }
    ];
  }

  function createDefaultSoulData() {
    var today = formatDateKeySafe(new Date());
    var nowTs = Date.now();
    return {
      version: DATA_VERSION,
      lastVisitTs: nowTs,
      chatUnread: 1,
      chatLastDay: '',
      autoChatLastTs: nowTs,
      chatLog: [],
      highlights: {},
      stickyNotes: [
        {
          id: 'sn-welcome',
          text: 'Uống một ngụm nước ấm + thả lỏng hai vai nè, đừng gù lưng nha!',
          color: 'yellow',
          secret: false,
          pinned: true,
          createdAt: today
        }
      ],
      receipts: [],
      postcards: [],
      unreadPostcards: 0,
      stampedVisas: ['visa-arrival'],
      wardrobeVisitsToday: { date: '', count: 0 },
      postponeCountToday: { date: '', count: 0 },
      customStars: [],
      littleJoys: [],
      timeCapsules: createDefaultCapsules(),
      teaStats: {
        totalCups: 0,
        breathSessions: 0,
        lastTeaId: 'matcha',
        lastQuote: ''
      }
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
      out.autoChatLastTs = Number(p.autoChatLastTs) || out.lastVisitTs || Date.now();
      out.chatLog = Array.isArray(p.chatLog) ? p.chatLog.slice(-MAX_CHAT_LOG).map(function (m, idx) {
        return {
          id: m && m.id ? String(m.id) : ('cm-ld-' + idx),
          who: m && m.who ? String(m.who) : 'bunny',
          name: m && m.name ? String(m.name) : '',
          text: m && typeof m.text !== 'undefined' ? String(m.text) : '',
          juicy: Boolean(m && m.juicy),
          recalled: Boolean(m && m.recalled),
          peeked: Boolean(m && m.peeked),
          ts: Number(m && m.ts) || Date.now()
        };
      }) : [];
      out.highlights = (p.highlights && typeof p.highlights === 'object') ? p.highlights : {};
      out.stickyNotes = Array.isArray(p.stickyNotes) ? p.stickyNotes.slice(0, MAX_STICKY_NOTES).map(function (n) {
        return {
          id: n.id || ('sn-' + Math.random().toString(36).slice(2, 8)),
          text: String(n.text || ''),
          color: n.color || 'yellow',
          secret: Boolean(n.secret),
          pinned: Boolean(n.pinned),
          createdAt: n.createdAt || formatDateKeySafe(new Date())
        };
      }) : def.stickyNotes;
      out.receipts = Array.isArray(p.receipts) ? p.receipts.slice(0, MAX_RECEIPTS) : [];
      out.postcards = Array.isArray(p.postcards) ? p.postcards.slice(0, MAX_POSTCARDS) : [];
      out.unreadPostcards = Math.max(0, Math.floor(Number(p.unreadPostcards) || 0));
      out.stampedVisas = Array.isArray(p.stampedVisas) ? p.stampedVisas.slice() : ['visa-arrival'];
      if (out.stampedVisas.indexOf('visa-arrival') === -1) out.stampedVisas.unshift('visa-arrival');
      if (p.wardrobeVisitsToday && typeof p.wardrobeVisitsToday === 'object') out.wardrobeVisitsToday = p.wardrobeVisitsToday;
      if (p.postponeCountToday && typeof p.postponeCountToday === 'object') out.postponeCountToday = p.postponeCountToday;

      out.customStars = Array.isArray(p.customStars) ? p.customStars.slice(-MAX_CUSTOM_STARS) : [];
      out.littleJoys = Array.isArray(p.littleJoys) ? p.littleJoys.slice(0, MAX_LITTLE_JOYS) : [];
      out.timeCapsules = Array.isArray(p.timeCapsules) && p.timeCapsules.length > 0
        ? p.timeCapsules.slice(0, MAX_CAPSULES)
        : def.timeCapsules;
      if (p.teaStats && typeof p.teaStats === 'object') {
        out.teaStats = {
          totalCups: Math.max(0, Number(p.teaStats.totalCups) || 0),
          breathSessions: Math.max(0, Number(p.teaStats.breathSessions) || 0),
          lastTeaId: p.teaStats.lastTeaId || 'matcha',
          lastQuote: p.teaStats.lastQuote || ''
        };
      }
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

  function persistLastVisit() {
    soul.lastVisitTs = Date.now();
    saveSoulData();
  }

  function countReadyTimeCapsules() {
    var today = formatDateKeySafe(new Date());
    if (!Array.isArray(soul.timeCapsules)) return 0;
    return soul.timeCapsules.filter(function (tc) {
      return tc && !tc.opened && tc.unlockDate <= today;
    }).length;
  }

  /* --------------------------------------------------------------------------
     5. CSS ĐA THIẾT BỊ + ĐỒNG BỘ 100% SKETCHBOOK & PIXEL 8-BIT (html.px-mode)
     -------------------------------------------------------------------------- */
  function injectSoulStyles() {
    if (document.getElementById('inkdaySoulStyles')) return;
    var css = document.createElement('style');
    css.id = 'inkdaySoulStyles';
    css.textContent = `
      #soulFallbackToast {
        position: fixed;
        bottom: calc(22px + env(safe-area-inset-bottom, 0px));
        left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: #2C1D2E;
        color: #FFFDF7;
        border: 2px solid #FFFDF7;
        border-radius: 999px;
        padding: 8px 16px;
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 13px;
        font-weight: 800;
        box-shadow: 0 8px 20px rgba(0,0,0,0.25);
        z-index: 10110;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease, transform 0.2s ease;
        max-width: calc(100vw - 28px);
        text-align: center;
      }
      #soulFallbackToast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }

      #inkdayUtilityTray #soulDockBtn,
      #soulStandaloneFab {
        background: linear-gradient(135deg, #FFE4F2 0%, #FEF3C7 100%) !important;
        color: #2C1D2E !important;
        position: relative !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
      }
      #soulStandaloneFab {
        position: fixed !important;
        right: 14px;
        bottom: calc(16px + env(safe-area-inset-bottom, 0px));
        z-index: 9980;
        padding: 8px 13px;
        border-radius: 999px;
        border: 2.4px solid #352333;
        box-shadow: 3px 4px 0px #352333;
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
      }
      #soulDockBtn .soul-btn-doodle,
      #soulStandaloneFab .soul-btn-doodle,
      .soul-title .soul-btn-doodle {
        width: 22px;
        height: 22px;
        display: inline-flex;
        flex-shrink: 0;
      }
      #soulDockBtn .badge,
      #soulStandaloneFab .badge {
        display: none;
        margin-left: 2px;
        min-width: 17px;
        height: 17px;
        padding: 0 4px;
        border-radius: 99px;
        background: #EC2B7A;
        color: #FFFFFF;
        font-size: 10px;
        font-weight: 800;
        align-items: center;
        justify-content: center;
        border: 1.5px solid #352333;
        line-height: 1;
      }
      #soulDockBtn .badge.show,
      #soulStandaloneFab .badge.show {
        display: inline-flex;
        animation: soulBadgePulse 2.2s infinite;
      }
      @keyframes soulBadgePulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.12); }
      }

      /* Dạ quang Mildliner trực tiếp trên lịch */
      body.soul-painting-active .cal-cell {
        touch-action: none !important;
        user-select: none !important;
        -webkit-user-select: none !important;
        cursor: crosshair !important;
      }
      .cal-cell.soul-hl-pink {
        background-image: linear-gradient(125deg, rgba(255, 168, 214, 0.36) 0%, rgba(251, 182, 206, 0.65) 88%, rgba(255,255,255,0) 100%) !important;
        box-shadow: inset 0 -3.5px 0 rgba(236, 43, 122, 0.52) !important;
      }
      .cal-cell.soul-hl-mint {
        background-image: linear-gradient(125deg, rgba(167, 243, 208, 0.42) 0%, rgba(110, 231, 183, 0.66) 88%, rgba(255,255,255,0) 100%) !important;
        box-shadow: inset 0 -3.5px 0 rgba(16, 185, 129, 0.52) !important;
      }
      .cal-cell.soul-hl-yellow {
        background-image: linear-gradient(125deg, rgba(254, 240, 138, 0.48) 0%, rgba(253, 224, 71, 0.72) 88%, rgba(255,255,255,0) 100%) !important;
        box-shadow: inset 0 -3.5px 0 rgba(234, 179, 8, 0.58) !important;
      }
      .cal-cell.soul-hl-lavender {
        background-image: linear-gradient(125deg, rgba(221, 214, 254, 0.48) 0%, rgba(196, 181, 253, 0.7) 88%, rgba(255,255,255,0) 100%) !important;
        box-shadow: inset 0 -3.5px 0 rgba(139, 92, 246, 0.52) !important;
      }
      .cal-cell.soul-hl-sky {
        background-image: linear-gradient(125deg, rgba(186, 230, 253, 0.48) 0%, rgba(125, 211, 252, 0.7) 88%, rgba(255,255,255,0) 100%) !important;
        box-shadow: inset 0 -3.5px 0 rgba(14, 165, 233, 0.52) !important;
      }

      #soulPaintBar {
        position: fixed;
        top: calc(52px + env(safe-area-inset-top, 0px));
        left: 50%;
        transform: translateX(-50%);
        z-index: 10045;
        display: none;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        justify-content: center;
        max-width: calc(100vw - 16px);
        padding: 8px 14px;
        background: var(--surface, #FFFDF7);
        color: var(--ink, #352333);
        border: 2.5px solid var(--ink, #352333);
        border-radius: 999px;
        box-shadow: 4px 5px 0px var(--shadow-color, #352333);
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 12.5px;
        font-weight: 800;
      }
      #soulPaintBar.open { display: inline-flex; }
      .soul-swatch {
        width: 27px;
        height: 27px;
        border-radius: 50%;
        border: 2px solid #352333;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 800;
        padding: 0;
        transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .soul-swatch:hover { transform: scale(1.1); }
      .soul-swatch.active {
        transform: scale(1.18);
        box-shadow: 0 0 0 2px #FFFFFF, 0 0 0 4px #EC2B7A;
      }

      /* === MODAL TRUNG TÂM === */
      #inkSoulModal, #inkSoulModal * { box-sizing: border-box; }
      #inkSoulModal {
        position: fixed;
        inset: 0;
        background: rgba(24, 16, 30, 0.56);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        z-index: 10058;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
      }
      #inkSoulModal.open { display: flex; }
      .soul-sheet {
        width: 100%;
        max-width: min(850px, calc(100vw - 24px));
        height: min(690px, 88vh);
        height: min(690px, 88dvh);
        display: flex;
        flex-direction: column;
        background: var(--surface, #FFFDF7);
        color: var(--ink, #352333);
        border: 3px solid var(--ink, #352333);
        border-radius: 26px 21px 25px 22px;
        box-shadow: 7px 7px 0px var(--shadow-color, #352333);
        overflow: hidden;
        font-family: var(--font-body, system-ui, -apple-system, sans-serif);
        position: relative;
        animation: soulModalIn 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes soulModalIn {
        0% { opacity: 0; transform: translateY(14px) scale(0.98); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      [data-theme="electric-tundra"] .soul-sheet {
        border-color: #00FFFF;
        box-shadow: 0 0 20px rgba(0, 255, 255, 0.22), 5px 5px 0px #00FFFF;
      }
      .soul-grab-pill {
        display: none;
        width: 42px;
        height: 4.5px;
        border-radius: 99px;
        background: rgba(53, 35, 51, 0.28);
        margin: 7px auto 1px;
        flex-shrink: 0;
      }
      .soul-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 11px 16px 10px;
        border-bottom: 2.2px dashed var(--dot-color, rgba(53,35,51,0.22));
        background: linear-gradient(180deg, rgba(255,240,247,0.65) 0%, rgba(255,253,247,0) 100%);
        flex-shrink: 0;
      }
      .soul-title-wrap {
        display: flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
      }
      .soul-title {
        margin: 0;
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 18px;
        font-weight: 900;
        display: flex;
        align-items: center;
        gap: 7px;
        white-space: nowrap;
      }
      .soul-sub-pill {
        font-family: var(--font-hand, sans-serif);
        font-size: 11px;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 99px;
        border: 1.8px solid var(--ink, #352333);
        background: var(--accent-3, #FEF08A);
        color: #2C1D2E;
        white-space: nowrap;
      }
      .soul-kbd-hint {
        font-size: 11px;
        color: var(--ink-muted, #6E5D75);
        font-family: var(--font-hand, sans-serif);
        font-weight: 700;
        margin-left: auto;
        margin-right: 6px;
      }
      .soul-close {
        width: 34px;
        height: 34px;
        border-radius: 12px 10px 12px 10px;
        border: 2.2px solid var(--ink, #352333);
        background: var(--accent-3, #FFB5C2);
        color: var(--badge-text, #2C1D2E);
        font-weight: 900;
        font-size: 14px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 2px 2px 0px var(--shadow-color, #352333);
        flex-shrink: 0;
        transition: transform 0.12s ease;
      }
      .soul-close:hover { transform: scale(1.06) rotate(3deg); }
      .soul-close:active { transform: translate(1.5px, 1.5px); box-shadow: none; }

      .soul-workspace {
        display: flex;
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;
      }
      .soul-tabs {
        display: flex;
        flex-direction: column;
        gap: 6px;
        width: 220px;
        padding: 12px 9px;
        overflow-y: auto;
        border-right: 2.2px solid var(--ink, #352333);
        background: var(--surface-soft, #FFF4F9);
        flex-shrink: 0;
        scrollbar-width: thin;
      }
      .soul-tab {
        flex: 0 0 auto;
        width: 100%;
        text-align: left;
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 12.5px;
        font-weight: 800;
        padding: 8px 10px;
        border-radius: 14px 10px 13px 11px;
        border: 2px solid var(--ink, #352333);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #352333);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        transition: transform 0.14s ease, background-color 0.14s ease, box-shadow 0.14s ease;
      }
      .soul-tab:hover {
        transform: translateX(2px);
        box-shadow: 2px 2px 0px var(--shadow-color, #352333);
      }
      .soul-tab:active { transform: scale(0.97); }
      .soul-tab.active {
        background: var(--accent-1, #EC2B7A);
        color: var(--btn-text, #FFFFFF);
        box-shadow: 3px 3px 0px var(--shadow-color, #352333);
        transform: translateX(3px);
      }
      .soul-tab-lbl {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .soul-tab-ic { font-size: 15px; line-height: 1; flex-shrink: 0; }
      .soul-tab-dot {
        display: inline-block;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #EF4444;
        border: 1.5px solid #FFFFFF;
        flex-shrink: 0;
      }
      .soul-body {
        padding: 14px 16px 20px;
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
        flex: 1 1 auto;
        min-width: 0;
        background-image: radial-gradient(var(--dot-color, rgba(53,35,51,0.12)) 1.1px, transparent 1.1px);
        background-size: 18px 18px;
      }

      @media (max-width: 739px) {
        #inkSoulModal { align-items: flex-end; padding: 0; }
        .soul-sheet {
          max-width: 100vw;
          width: 100vw;
          height: auto;
          max-height: 92vh;
          max-height: 92dvh;
          border-radius: 24px 24px 0 0;
          border-bottom: none;
          box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.25);
          animation: soulSheetUp 0.24s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @keyframes soulSheetUp {
          0% { transform: translateY(100%); }
          100% { transform: translateY(0); }
        }
        .soul-grab-pill { display: block; }
        .soul-kbd-hint { display: none; }
        .soul-head { padding: 8px 14px 9px; }
        .soul-title { font-size: 16.5px; }
        .soul-workspace { flex-direction: column; }
        .soul-tabs {
          flex-direction: row;
          width: 100%;
          padding: 8px 11px;
          overflow-x: auto;
          overflow-y: hidden;
          -webkit-overflow-scrolling: touch;
          border-right: none;
          border-bottom: 2px solid var(--ink, #352333);
          scrollbar-width: none;
        }
        .soul-tabs::-webkit-scrollbar { display: none; }
        .soul-tab { width: auto; padding: 7px 11px; border-radius: 12px; white-space: nowrap; }
        .soul-tab:hover, .soul-tab.active { transform: none; }
        .soul-body { padding: 12px 12px calc(20px + env(safe-area-inset-bottom, 0px)); }
        #inkSoulModal input[type="text"],
        #inkSoulModal input[type="date"],
        #inkSoulModal textarea,
        #inkSoulModal select {
          font-size: 16px !important;
        }
      }

      /* Thẻ & nút phong cách sổ tay vẽ tay */
      .soul-card {
        background: var(--surface-soft, #FFF7FB);
        border: 2.2px solid var(--ink, #352333);
        border-radius: 18px 14px 19px 15px;
        padding: 12px;
        margin-bottom: 11px;
        box-shadow: 2.5px 3px 0px rgba(53, 35, 51, 0.14);
      }
      .soul-sec-head {
        font-family: var(--font-hand, system-ui, sans-serif);
        font-weight: 900;
        font-size: 14px;
        margin: 0 0 7px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .soul-hint {
        font-size: 12px;
        line-height: 1.45;
        color: var(--ink-muted, #6E5D75);
        margin-bottom: 9px;
      }
      .soul-btn {
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 12.5px;
        font-weight: 800;
        padding: 7px 12px;
        min-height: 36px;
        border-radius: 13px 10px 14px 11px;
        border: 2px solid var(--ink, #352333);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #352333);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        box-shadow: 2.5px 2.5px 0px var(--shadow-color, #352333);
        transition: transform 0.1s ease, box-shadow 0.1s ease;
        user-select: none;
      }
      .soul-btn:hover { transform: translate(-0.5px, -0.5px); }
      .soul-btn:active { transform: translate(2px, 2px); box-shadow: none; }
      .soul-btn.primary { background: var(--accent-1, #EC2B7A); color: var(--btn-text, #FFFFFF); }
      .soul-btn.accent  { background: var(--accent-3, #FEF08A); color: var(--badge-text, #2C1D2E); }
      .soul-btn.mint    { background: #A7F3D0; color: #064E3B; }
      .soul-input {
        width: 100%;
        padding: 8px 11px;
        border: 2px solid var(--ink, #352333);
        border-radius: 12px;
        background: var(--surface, #FFFFFF);
        color: var(--ink, #352333);
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 13.5px;
        outline: none;
      }
      .soul-input:focus {
        border-color: var(--accent-1, #EC2B7A);
        box-shadow: 0 0 0 3px rgba(236, 43, 122, 0.16);
      }

      /* === 1. GROUP CHAT NÓI XẤU (AUTO 20P + TIMESTAMP + FOCUS SAFE) === */
      .soul-chat-status {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-family: var(--font-hand, sans-serif);
        font-size: 11.5px;
        font-weight: 800;
        padding: 6px 10px;
        margin-bottom: 8px;
        border: 1.8px dashed var(--ink, #352333);
        border-radius: 12px;
        background: rgba(254, 240, 138, 0.45);
      }
      .soul-chat-box {
        display: flex;
        flex-direction: column;
        gap: 9px;
        max-height: 315px;
        min-height: 210px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 12px;
        background: var(--surface, #FFFFFF);
        border: 2.2px solid var(--ink, #352333);
        border-radius: 18px;
        margin-bottom: 9px;
      }
      .soul-msg {
        display: flex;
        gap: 9px;
        align-items: flex-end;
        animation: soulMsgPop 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .soul-msg.me { flex-direction: row-reverse; }
      @keyframes soulMsgPop {
        0% { opacity: 0; transform: translateY(7px) scale(0.95); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      .soul-ava {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 2px solid var(--ink, #352333);
        background: #FFFDF9;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: hidden;
        box-shadow: 1.5px 2px 0px rgba(53,35,51,0.18);
      }
      .soul-ava svg { width: 34px; height: 34px; display: block; }
      .soul-bubble {
        max-width: 79%;
        padding: 8px 11px;
        border-radius: 16px 16px 16px 5px;
        border: 2px solid var(--ink, #352333);
        background: var(--surface-soft, #FFF6FA);
        font-size: 13px;
        line-height: 1.42;
        box-shadow: 2px 2px 0px rgba(53,35,51,0.08);
        word-break: break-word;
      }
      .soul-msg.me .soul-bubble {
        border-radius: 16px 16px 5px 16px;
        background: var(--accent-3, #FEF08A);
        color: var(--badge-text, #2C1D2E);
      }
      .soul-bubble.recalled {
        font-style: italic;
        opacity: 0.85;
        border-style: dashed;
        background: rgba(243, 244, 246, 0.72);
      }
      .soul-sender-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 2px;
      }
      .soul-sender {
        font-family: var(--font-hand, sans-serif);
        font-size: 11px;
        font-weight: 900;
        color: var(--accent-1, #EC2B7A);
      }
      .soul-msg-time {
        font-size: 10px;
        opacity: 0.58;
        font-weight: 700;
        white-space: nowrap;
      }
      .soul-typing {
        font-family: var(--font-hand, sans-serif);
        font-size: 12px;
        font-weight: 800;
        color: var(--ink-muted, #6E5D75);
        padding: 2px 6px;
        min-height: 18px;
      }
      .soul-chat-compose {
        display: flex;
        gap: 7px;
        margin-bottom: 8px;
      }

      /* === CANVAS PREVIEW & INTERACTIVE (CHỐNG MÉO TỶ LỆ TRÊN MÀN HÌNH NHỎ) === */
      .soul-canvas-preview {
        display: block;
        width: 100%;
        max-width: 480px;
        height: auto;
        margin: 0 auto 11px;
        border: 2.5px solid var(--ink, #352333);
        border-radius: 16px;
        box-shadow: 5px 5px 0px var(--shadow-color, #352333);
        background: #FFFDF7;
      }
      .soul-interactive-canvas {
        display: block;
        width: 100%;
        height: auto;
        margin: 0 auto 9px;
        border: 2.5px solid var(--ink, #352333);
        border-radius: 20px;
        background: #FFFDF7;
        touch-action: none;
        cursor: grab;
        max-width: 100%;
        box-shadow: 4px 4px 0px var(--shadow-color, #352333);
      }
      .soul-interactive-canvas:active { cursor: grabbing; }
      #soulStarCanvas { max-width: 340px; aspect-ratio: 340 / 290; }
      #soulOrigamiCanvas { max-width: 290px; aspect-ratio: 290 / 240; }
      #soulTeaCanvas { max-width: 410px; aspect-ratio: 380 / 235; }

      /* === MÁY IN HÓA ĐƠN === */
      .soul-printer-head {
        max-width: 330px;
        margin: 0 auto;
        background: linear-gradient(180deg, #3C2C43 0%, #2C1D2E 100%);
        border: 2.5px solid #2C1D2E;
        border-radius: 16px 16px 8px 8px;
        padding: 8px 14px 10px;
        color: #FFFDF7;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-family: var(--font-hand, sans-serif);
        font-size: 11.5px;
        font-weight: 800;
        position: relative;
        z-index: 2;
      }
      .soul-printer-led {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: #34D399;
        box-shadow: 0 0 8px #34D399;
        display: inline-block;
      }
      .soul-printer-slot {
        height: 10px;
        background: #140D18;
        border-radius: 99px;
        margin: -5px auto 0;
        max-width: 306px;
        position: relative;
        z-index: 3;
      }
      .soul-receipt-wrap {
        max-width: 298px;
        margin: -4px auto 12px;
        overflow: hidden;
        padding: 0 4px 14px;
      }
      .soul-receipt-paper {
        background: #FFFDF7;
        color: #1F2937;
        border-left: 2px dashed #9CA3AF;
        border-right: 2px dashed #9CA3AF;
        border-bottom: 3.5px dotted #352333;
        padding: 14px 14px 13px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 11.8px;
        line-height: 1.48;
        box-shadow: 0 8px 18px rgba(0, 0, 0, 0.13);
        transform-origin: top center;
      }
      .soul-receipt-paper.printing { animation: soulPrintFeed 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      .soul-receipt-paper.torn { animation: soulTearOff 0.44s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
      @keyframes soulPrintFeed {
        0% { transform: translateY(-90%); opacity: 0.35; }
        100% { transform: translateY(0); opacity: 1; }
      }
      @keyframes soulTearOff {
        0% { transform: translateY(0) rotate(0deg); }
        100% { transform: translateY(12px) rotate(-2.2deg); box-shadow: 5px 10px 0 rgba(53,35,51,0.22); }
      }
      .soul-rc-row { display: flex; justify-content: space-between; gap: 8px; padding: 1.5px 0; }

      /* === STICKY NOTES & UV === */
      .soul-notes-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 11px;
        margin-top: 10px;
      }
      .soul-sticky {
        position: relative;
        padding: 18px 11px 11px;
        border: 2px solid #352333;
        border-radius: 5px 5px 20px 5px;
        color: #2C1D2E;
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 13px;
        font-weight: 700;
        line-height: 1.38;
        box-shadow: 3px 4px 0px rgba(53, 35, 51, 0.24);
        transform: rotate(-1.1deg);
        transition: transform 0.16s ease, box-shadow 0.16s ease;
        min-height: 98px;
        word-break: break-word;
        overflow: hidden;
      }
      .soul-sticky:nth-child(even) { transform: rotate(1.1deg); }
      .soul-sticky:hover { transform: rotate(0deg) translateY(-2px); box-shadow: 4px 6px 0px rgba(53,35,51,0.28); }
      .soul-sticky.pinned { box-shadow: 0 0 0 2px #EC2B7A, 4px 5px 0px rgba(53,35,51,0.28); }
      .soul-sticky::before {
        content: "";
        position: absolute;
        top: -6px;
        left: 50%;
        transform: translateX(-50%) rotate(-2deg);
        width: 48px;
        height: 14px;
        background: repeating-linear-gradient(45deg, rgba(255,255,255,0.72), rgba(255,255,255,0.72) 5px, rgba(236,43,122,0.16) 5px, rgba(236,43,122,0.16) 10px);
        border: 1.3px solid rgba(53, 35, 51, 0.35);
      }
      .soul-sticky-yellow { background: #FEF08A; }
      .soul-sticky-pink   { background: #FBCFE8; }
      .soul-sticky-mint   { background: #A7F3D0; }
      .soul-sticky-sky    { background: #BAE6FD; }
      .soul-sticky-lilac  { background: #E9D5FF; }
      .soul-sticky-secret-text {
        filter: blur(6px);
        opacity: 0.28;
        transition: filter 0.22s ease, opacity 0.22s ease, color 0.22s ease;
        user-select: none;
      }
      .soul-sticky.uv-revealed {
        background-image: radial-gradient(circle at var(--uv-x, 50%) var(--uv-y, 50%), rgba(168, 85, 247, 0.28) 0%, rgba(126, 34, 206, 0.08) 65%, transparent 100%);
      }
      .soul-sticky.uv-revealed .soul-sticky-secret-text {
        filter: none;
        opacity: 1;
        color: #6B21A8;
        text-shadow: 0 0 8px rgba(192, 132, 252, 0.85);
        user-select: text;
      }

      /* === HỘ CHIẾU, BƯU THIẾP, HỘP THƯ === */
      .soul-passport-cover {
        background: linear-gradient(140deg, #1E1B4B 0%, #312E81 55%, #3B0764 100%);
        color: #FDE68A;
        border: 2.6px solid #FACC15;
        border-radius: 18px;
        padding: 13px 15px;
        margin-bottom: 11px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        box-shadow: 4px 5px 0px rgba(53, 35, 51, 0.42);
      }
      .soul-visa-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(152px, 1fr));
        gap: 10px;
      }
      .soul-visa-slot {
        border: 2px dashed rgba(53, 35, 51, 0.42);
        border-radius: 15px;
        padding: 10px 8px;
        text-align: center;
        background: #FFFDF7;
        color: #2C1D2E;
        min-height: 128px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        position: relative;
        overflow: hidden;
      }
      .soul-visa-stamp { width: 86px; height: 86px; display: flex; align-items: center; justify-content: center; opacity: 0.93; }
      .soul-visa-stamp svg { width: 100%; height: 100%; display: block; overflow: visible; }
      .soul-visa-stamp.slam { animation: soulStampSlam 0.38s cubic-bezier(0.22, 1, 0.36, 1); }
      @keyframes soulStampSlam {
        0% { transform: scale(2.25) rotate(-25deg); opacity: 0; }
        68% { transform: scale(0.9) rotate(var(--rot, -6deg)); opacity: 1; }
        100% { transform: scale(1) rotate(var(--rot, -6deg)); opacity: 0.93; }
      }
      .soul-pc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
      .soul-pc-thumb {
        border: 2px solid var(--ink, #352333);
        border-radius: 13px;
        padding: 8px;
        background: var(--surface, #FFFFFF);
        text-align: left;
        cursor: pointer;
        font-family: var(--font-hand, sans-serif);
        font-size: 12px;
        font-weight: 800;
        transition: transform 0.12s ease;
      }
      .soul-pc-thumb:hover { transform: translateY(-2px); }
      .soul-envelope-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
      .soul-envelope {
        position: relative;
        background: linear-gradient(160deg, #FDF6E3 0%, #F5E6C8 100%);
        color: #2C1D2E;
        border: 2.2px solid #352333;
        border-radius: 15px;
        padding: 13px 12px 12px;
        box-shadow: 3px 4px 0px rgba(53,35,51,0.22);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .soul-envelope.ready { background: linear-gradient(160deg, #FFFBEB 0%, #FDE68A 100%); border-color: #B45309; }
      .soul-wax-badge { width: 46px; height: 46px; margin: 2px auto; cursor: pointer; transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1); }
      .soul-wax-badge:hover { transform: scale(1.12) rotate(-5deg); }
      .soul-letter-paper {
        background: #FFFDF7;
        color: #2C1D2E;
        border: 2.4px solid #352333;
        border-radius: 16px;
        padding: 16px 15px;
        margin-bottom: 11px;
        background-image: repeating-linear-gradient(transparent, transparent 25px, rgba(236, 43, 122, 0.16) 26px);
        line-height: 26px;
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 14px;
        box-shadow: 4px 5px 0px rgba(53,35,51,0.2);
        animation: soulMsgPop 0.28s ease;
      }
      .soul-joy-chip {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 10px;
        border-radius: 12px;
        border: 1.8px solid var(--ink, #352333);
        background: var(--surface, #FFFFFF);
        font-family: var(--font-hand, sans-serif);
        font-size: 12.8px;
        margin-bottom: 6px;
      }

      /* =====================================================================
         CHẾ ĐỘ PIXEL 8-BIT ĐỒNG BỘ 100% (html.px-mode)
         ===================================================================== */
      html.px-mode #inkSoulModal {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        background: rgba(18, 12, 26, 0.72) !important;
      }
      html.px-mode .soul-sheet,
      html.px-mode .soul-close,
      html.px-mode .soul-tab,
      html.px-mode .soul-card,
      html.px-mode .soul-btn,
      html.px-mode .soul-input,
      html.px-mode .soul-chat-box,
      html.px-mode .soul-chat-status,
      html.px-mode .soul-bubble,
      html.px-mode .soul-ava,
      html.px-mode .soul-swatch,
      html.px-mode .soul-sub-pill,
      html.px-mode .soul-tab-dot,
      html.px-mode .soul-grab-pill,
      html.px-mode .soul-sticky,
      html.px-mode .soul-sticky::before,
      html.px-mode .soul-printer-head,
      html.px-mode .soul-printer-led,
      html.px-mode .soul-printer-slot,
      html.px-mode .soul-canvas-preview,
      html.px-mode .soul-interactive-canvas,
      html.px-mode .soul-passport-cover,
      html.px-mode .soul-visa-slot,
      html.px-mode .soul-pc-thumb,
      html.px-mode .soul-envelope,
      html.px-mode .soul-letter-paper,
      html.px-mode .soul-joy-chip,
      html.px-mode #soulPaintBar,
      html.px-mode #soulStandaloneFab,
      html.px-mode #soulFallbackToast,
      html.px-mode #soulDockBtn .badge,
      html.px-mode #soulStandaloneFab .badge {
        border-radius: 0 !important;
      }
      html.px-mode .soul-sheet {
        border: 4px solid var(--ink, #221A26) !important;
        box-shadow: 0 0 0 2px #FFFDF7 inset, 8px 8px 0px #1A1024 !important;
      }
      html.px-mode .soul-head {
        border-bottom: 3px solid var(--ink, #221A26) !important;
        background: var(--surface-soft, #FFEAF4) !important;
      }
      html.px-mode .soul-tabs {
        border-right: 3px solid var(--ink, #221A26) !important;
      }
      @media (max-width: 739px) {
        html.px-mode .soul-tabs {
          border-right: none !important;
          border-bottom: 3px solid var(--ink, #221A26) !important;
        }
      }
      html.px-mode .soul-body {
        background-image:
          linear-gradient(to right, rgba(53,35,51,0.06) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(53,35,51,0.06) 1px, transparent 1px) !important;
        background-size: 16px 16px !important;
      }
      html.px-mode .soul-card,
      html.px-mode .soul-btn,
      html.px-mode .soul-tab,
      html.px-mode .soul-close,
      html.px-mode .soul-bubble,
      html.px-mode .soul-chat-box,
      html.px-mode .soul-canvas-preview,
      html.px-mode .soul-interactive-canvas,
      html.px-mode .soul-envelope,
      html.px-mode .soul-letter-paper,
      html.px-mode .soul-sticky {
        border-width: 3px !important;
        box-shadow: 3px 3px 0px #221A26 !important;
      }
      html.px-mode .soul-sticky,
      html.px-mode .soul-sticky:nth-child(even),
      html.px-mode .soul-sticky::before,
      html.px-mode .soul-close:hover {
        transform: none !important;
      }
      html.px-mode .soul-chat-status,
      html.px-mode .soul-visa-slot {
        border-style: solid !important;
        border-width: 3px !important;
      }
      html.px-mode .soul-bubble {
        box-shadow: 3px 3px 0px rgba(34,26,38,0.85) !important;
        background-image: none !important;
      }
      html.px-mode .soul-canvas-preview,
      html.px-mode .soul-interactive-canvas {
        image-rendering: -moz-crisp-edges;
        image-rendering: pixelated;
        image-rendering: crisp-edges;
      }
      html.px-mode .soul-ava svg,
      html.px-mode .soul-btn-doodle svg,
      html.px-mode .soul-wax-badge svg,
      html.px-mode .soul-visa-stamp svg {
        shape-rendering: crispEdges !important;
        image-rendering: pixelated !important;
      }
      html.px-mode .soul-receipt-paper {
        border: 3px solid #221A26 !important;
        box-shadow: 4px 4px 0px #221A26 !important;
      }
      html.px-mode .soul-sheet,
      html.px-mode .soul-btn,
      html.px-mode .soul-tab,
      html.px-mode .soul-input {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace !important;
        letter-spacing: -0.2px;
      }
    `;
    document.head.appendChild(css);
  }

  /* --------------------------------------------------------------------------
     6. ENGINE VẼ KÉP: "INKSKETCH v2.1" (NÉT MỰC ẤM ĐẸP) & "PIXEL 8-BIT" THẬT
     -------------------------------------------------------------------------- */
  var INK_DARK = '#352333';
  var paperTexCache = {};
  var paperTexOrder = [];

  function seededRand(seed) {
    var s = (Math.abs(Math.floor(seed || 1)) % 2147483647) || 1;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function snapPx(v, step) {
    var s = step || 2;
    return Math.round(v / s) * s;
  }

  function inkSetPen(g, strokeCol, lineW, fillCol) {
    var px = isPixelMode();
    g.lineCap = px ? 'square' : 'round';
    g.lineJoin = px ? 'miter' : 'round';
    if (strokeCol) g.strokeStyle = strokeCol;
    if (lineW) g.lineWidth = px ? Math.max(2, Math.round(lineW)) : lineW;
    if (fillCol) g.fillStyle = fillCol;
  }

  function drawBresenhamLine(g, x1, y1, x2, y2, step, col) {
    var s = step || 2;
    var ix1 = Math.round(x1 / s);
    var iy1 = Math.round(y1 / s);
    var ix2 = Math.round(x2 / s);
    var iy2 = Math.round(y2 / s);
    var dx = Math.abs(ix2 - ix1);
    var dy = Math.abs(iy2 - iy1);
    var sx = ix1 < ix2 ? 1 : -1;
    var sy = iy1 < iy2 ? 1 : -1;
    var err = dx - dy;
    g.fillStyle = col || g.strokeStyle || INK_DARK;
    var guard = 0;
    while (guard++ < 1500) {
      g.fillRect(ix1 * s, iy1 * s, s, s);
      if (ix1 === ix2 && iy1 === iy2) break;
      var e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }

  function sketchLine(g, x1, y1, x2, y2, seed, wobble) {
    if (isPixelMode()) {
      drawBresenhamLine(g, x1, y1, x2, y2, Math.max(2, Math.round(g.lineWidth || 2)), g.strokeStyle);
      return;
    }
    var rnd = seededRand(seed || (x1 * 13 + y1 * 7 + x2 * 5));
    var wb = typeof wobble === 'number' ? wobble : 0.9;
    var mx = (x1 + x2) * 0.5 + (rnd() - 0.5) * wb * 2;
    var my = (y1 + y2) * 0.5 + (rnd() - 0.5) * wb * 2;
    g.beginPath();
    g.moveTo(x1, y1);
    g.quadraticCurveTo(mx, my, x2, y2);
    g.stroke();
  }

  function sketchRoundRect(g, x, y, w, h, r, fillCol, strokeCol, lineW, seed, washCol) {
    if (isPixelMode()) {
      var bx = snapPx(x, 2);
      var by = snapPx(y, 2);
      var bw = Math.max(4, snapPx(w, 2));
      var bh = Math.max(4, snapPx(h, 2));
      var lw = Math.max(2, Math.round(lineW || 2));
      var notch = r >= 8 && bw >= 24 && bh >= 24 ? 4 : (r >= 4 && bw >= 12 && bh >= 12 ? 2 : 0);
      g.save();
      if (washCol) {
        g.fillStyle = washCol;
        g.fillRect(bx + 3, by + 3, bw, bh);
      }
      if (fillCol) {
        g.fillStyle = fillCol;
        if (notch) {
          g.fillRect(bx + notch, by, bw - notch * 2, bh);
          g.fillRect(bx, by + notch, bw, bh - notch * 2);
        } else {
          g.fillRect(bx, by, bw, bh);
        }
      }
      if (strokeCol !== null) {
        var sc = strokeCol || '#221A26';
        g.fillStyle = sc;
        g.fillRect(bx + notch, by, bw - notch * 2, lw);
        g.fillRect(bx + notch, by + bh - lw, bw - notch * 2, lw);
        g.fillRect(bx, by + notch, lw, bh - notch * 2);
        g.fillRect(bx + bw - lw, by + notch, lw, bh - notch * 2);
        if (notch) {
          g.fillRect(bx + lw / 2, by + lw / 2, notch, notch);
          g.fillRect(bx + bw - notch - lw / 2, by + lw / 2, notch, notch);
          g.fillRect(bx + lw / 2, by + bh - notch - lw / 2, notch, notch);
          g.fillRect(bx + bw - notch - lw / 2, by + bh - notch - lw / 2, notch, notch);
        }
      }
      g.restore();
      return;
    }

    var rnd = seededRand(seed || (x * 17 + y * 31 + w));
    var rad = Math.min(r, w * 0.45, h * 0.45);
    var j = function (amp) { return (rnd() - 0.5) * (amp || 0.9); };
    var tracePath = function (ox, oy) {
      g.beginPath();
      g.moveTo(x + rad + ox, y + oy + j(0.55));
      g.quadraticCurveTo(x + w * 0.5 + ox, y + oy + j(0.95), x + w - rad + ox, y + oy + j(0.55));
      g.quadraticCurveTo(x + w + ox, y + oy, x + w + ox + j(0.55), y + rad + oy);
      g.quadraticCurveTo(x + w + ox + j(0.95), y + h * 0.5 + oy, x + w + ox + j(0.55), y + h - rad + oy);
      g.quadraticCurveTo(x + w + ox, y + h + oy, x + w - rad + ox, y + h + oy + j(0.55));
      g.quadraticCurveTo(x + w * 0.5 + ox, y + h + oy + j(0.95), x + rad + ox, y + h + oy + j(0.55));
      g.quadraticCurveTo(x + ox, y + h + oy, x + ox + j(0.55), y + h - rad + oy);
      g.quadraticCurveTo(x + ox + j(0.95), y + h * 0.5 + oy, x + ox + j(0.55), y + rad + oy);
      g.quadraticCurveTo(x + ox, y + oy, x + rad + ox, y + oy + j(0.55));
      g.closePath();
    };

    g.save();
    inkSetPen(g, strokeCol || INK_DARK, lineW || 2.1, fillCol);
    if (washCol) {
      tracePath(2.6, 3.0);
      g.fillStyle = washCol;
      g.fill();
    }
    tracePath(0, 0);
    if (fillCol) {
      g.fillStyle = fillCol;
      g.fill();
    }
    if (strokeCol !== null) {
      g.stroke();
      // Nét chì phụ siêu mảnh tạo độ ấm minh họa vẽ tay
      g.globalAlpha = 0.14;
      g.lineWidth = Math.max(0.8, (lineW || 2.1) * 0.48);
      tracePath(0.65, 0.45);
      g.stroke();
    }
    g.restore();
  }

  function sketchOval(g, cx, cy, rx, ry, rot, fillCol, strokeCol, lineW, seed) {
    if (isPixelMode()) {
      var st = 2;
      var irx = Math.max(1, Math.round(rx / st));
      var iry = Math.max(1, Math.round(ry / st));
      var ox = Math.round(cx / st);
      var oy = Math.round(cy / st);
      g.save();
      for (var dy = -iry; dy <= iry; dy++) {
        var frac = (dy * dy) / (iry * iry + 0.01);
        if (frac > 1) continue;
        var span = Math.round(Math.sqrt(1 - frac) * irx);
        if (fillCol) {
          g.fillStyle = fillCol;
          g.fillRect((ox - span) * st, (oy + dy) * st, (span * 2 + 1) * st, st);
        }
        if (strokeCol !== null) {
          g.fillStyle = strokeCol || '#221A26';
          if (Math.abs(dy) === iry) {
            g.fillRect((ox - span) * st, (oy + dy) * st, (span * 2 + 1) * st, st);
          } else {
            g.fillRect((ox - span) * st, (oy + dy) * st, st, st);
            g.fillRect((ox + span) * st, (oy + dy) * st, st, st);
          }
        }
      }
      g.restore();
      return;
    }

    var rnd = seededRand(seed || (cx * 19 + cy * 23 + rx * 7));
    var k = 0.55228475;
    var j = function () { return (rnd() - 0.5) * Math.min(rx, ry) * 0.038; };
    g.save();
    g.translate(cx, cy);
    if (rot) g.rotate(rot);
    inkSetPen(g, strokeCol || INK_DARK, lineW || 2.1, fillCol);
    g.beginPath();
    var x0 = rx + j(), y0 = j();
    var x1 = j(), y1 = ry + j();
    var x2 = -rx + j(), y2 = j();
    var x3 = j(), y3 = -ry + j();
    g.moveTo(x0, y0);
    g.bezierCurveTo(x0, y0 + ry * k, x1 + rx * k, y1, x1, y1);
    g.bezierCurveTo(x1 - rx * k, y1, x2, y2 + ry * k, x2, y2);
    g.bezierCurveTo(x2, y2 - ry * k, x3 - rx * k, y3, x3, y3);
    g.bezierCurveTo(x3 + rx * k, y3, x0, y0 - ry * k, x0, y0);
    g.closePath();
    if (fillCol) g.fill();
    if (strokeCol !== null) g.stroke();
    g.restore();
  }

  /* Cache nền giấy ra Offscreen Canvas để vòng lặp 60/120fps không tốn CPU */
  function getCachedPaperCanvas(w, h, baseCol, pxMode) {
    var key = w + '|' + h + '|' + (baseCol || '#FAF5E8') + '|' + (pxMode ? 'p' : 's');
    if (paperTexCache[key]) return paperTexCache[key];

    var oc = document.createElement('canvas');
    oc.width = w;
    oc.height = h;
    var og = oc.getContext('2d');
    if (!og) return null;

    og.fillStyle = baseCol || '#FAF5E8';
    og.fillRect(0, 0, w, h);

    if (pxMode) {
      // Lưới caro / dither 8-bit nhẹ cực xinh
      og.fillStyle = 'rgba(53, 35, 51, 0.045)';
      var gs = 16;
      for (var y = 0; y < h; y += gs) {
        for (var x = ((y / gs) % 2) * gs; x < w; x += gs * 2) {
          og.fillRect(x, y, gs, gs);
        }
      }
      og.fillStyle = 'rgba(255, 255, 255, 0.25)';
      for (var d = 0; d < 40; d++) {
        var dx = snapPx(((d * 73) % w), 4);
        var dy = snapPx(((d * 41) % h), 4);
        og.fillRect(dx, dy, 4, 4);
      }
    } else {
      // Chất giấy mỹ thuật hạt siêu mịn + sợi giấy nhẹ
      var rnd = seededRand(w * 3 + h * 7);
      for (var i = 0; i < 110; i++) {
        var px = rnd() * w;
        var py = rnd() * h;
        var pr = 0.45 + rnd() * 1.1;
        og.fillStyle = (i % 3 === 0) ? 'rgba(146, 112, 76, 0.06)' : (i % 3 === 1 ? 'rgba(255, 255, 255, 0.42)' : 'rgba(236, 43, 122, 0.025)');
        og.beginPath();
        og.arc(px, py, pr, 0, Math.PI * 2);
        og.fill();
      }
    }

    paperTexCache[key] = oc;
    paperTexOrder.push(key);
    if (paperTexOrder.length > 14) {
      var oldest = paperTexOrder.shift();
      delete paperTexCache[oldest];
    }
    return oc;
  }

  function drawPaperTexture(g, w, h, baseCol) {
    var cached = getCachedPaperCanvas(w, h, baseCol, isPixelMode());
    if (cached) {
      g.drawImage(cached, 0, 0, w, h);
    } else {
      g.fillStyle = baseCol || '#FAF5E8';
      g.fillRect(0, 0, w, h);
    }
  }

  function drawSparkleDoodle(g, x, y, r, col) {
    if (isPixelMode()) {
      var s = Math.max(2, Math.round(r / 3));
      var px = Math.round(x - s * 0.5);
      var py = Math.round(y - s * 0.5);
      g.fillStyle = col || '#FACC15';
      g.fillRect(px, py - s * 2, s, s * 5);
      g.fillRect(px - s * 2, py, s * 5, s);
      g.fillStyle = '#FFFFFF';
      g.fillRect(px, py, s, s);
      return;
    }
    g.save();
    g.translate(x, y);
    g.fillStyle = col || '#FACC15';
    g.strokeStyle = INK_DARK;
    g.lineWidth = 1.3;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(0, -r);
    g.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
    g.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
    g.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
    g.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawHeartDoodle(g, x, y, r, fillCol) {
    if (isPixelMode()) {
      var s = Math.max(2, Math.round(r / 2.2));
      var ox = Math.round(x - s * 2.5);
      var oy = Math.round(y - s * 2);
      g.fillStyle = fillCol || '#FB7185';
      g.fillRect(ox + s, oy, s, s);
      g.fillRect(ox + s * 3, oy, s, s);
      g.fillRect(ox, oy + s, s * 5, s * 2);
      g.fillRect(ox + s, oy + s * 3, s * 3, s);
      g.fillRect(ox + s * 2, oy + s * 4, s, s);
      return;
    }
    g.save();
    g.translate(x, y);
    g.fillStyle = fillCol || '#FB7185';
    g.strokeStyle = INK_DARK;
    g.lineWidth = 1.4;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(0, r * 0.85);
    g.bezierCurveTo(-r * 1.15, r * 0.1, -r * 0.92, -r * 0.92, 0, -r * 0.28);
    g.bezierCurveTo(r * 0.92, -r * 0.92, r * 1.15, r * 0.1, 0, r * 0.85);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawBlushCheek(g, x, y, r) {
    g.save();
    var grad = g.createRadialGradient(x, y, 0.5, x, y, r * 1.35);
    grad.addColorStop(0, 'rgba(251, 113, 133, 0.58)');
    grad.addColorStop(1, 'rgba(251, 113, 133, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(x, y, r * 1.35, r * 0.85, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(225, 29, 72, 0.45)';
    g.lineWidth = 1.05;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - r * 0.35, y + r * 0.2);
    g.lineTo(x - r * 0.08, y - r * 0.2);
    g.moveTo(x + r * 0.12, y + r * 0.2);
    g.lineTo(x + r * 0.39, y - r * 0.2);
    g.stroke();
    g.restore();
  }

  function drawKawaiiEye(g, x, y, r, closed) {
    g.save();
    inkSetPen(g, INK_DARK, 1.95, INK_DARK);
    if (closed) {
      g.beginPath();
      g.arc(x, y + r * 0.2, r * 1.02, Math.PI * 1.12, Math.PI * 1.88, false);
      g.stroke();
    } else {
      g.beginPath();
      g.ellipse(x, y, r * 0.9, r * 1.06, 0, 0, Math.PI * 2);
      g.fill();
      // Đáy mắt sáng ấm + 2 chấm sao long lanh
      g.fillStyle = 'rgba(196, 181, 253, 0.38)';
      g.beginPath();
      g.ellipse(x, y + r * 0.5, r * 0.5, r * 0.28, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.arc(x - r * 0.28, y - r * 0.34, r * 0.36, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(x + r * 0.26, y + r * 0.22, r * 0.16, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  /* --- KHO SPRITE PIXEL 8-BIT 16x16 DÙNG CHUNG CHO CẢ CANVAS & SVG --- */
  var PX_PALETTE = {
    k: '#221A26',
    w: '#FFFDF9',
    c: '#F2E7D8',
    p: '#FBCFE8',
    r: '#FB7185',
    e: '#2B1B2E',
    g: '#FACC15',
    o: '#FB923C',
    b: '#E0F2FE',
    s: '#94A3B8',
    m: '#34D399',
    a: '#EC2B7A',
    t: '#EF4444',
    u: '#38BDF8',
    l: '#C4B5FD',
    n: '#22C55E',
    h: '#78350F'
  };

  var PX_SPRITES = {
    bunny: [
      '...kk...........',
      '..kwwk..kkk.....',
      '..kwpk.kwwwk....',
      '..kwpk.kwwpwk...',
      '..kwpk.kwwkpk...',
      '..kwwkkkkkkpkk..',
      '.kwwwwwwwwwwkpk.',
      '.kwwwwwwwwwwkk..',
      '.kwwewwwwwewwk..',
      '.kwrwwwrwwwrwk..',
      '.kcwwwwwwwwwck..',
      '..kkwwwwwwwkk...',
      '...kwwpwpwwk....',
      '...kwwwwwwwk....',
      '...kkwwkwwkk....',
      '................'
    ],
    seal: [
      '................',
      '................',
      '................',
      '.....kkkkk......',
      '...kkbbbbbkk....',
      '..kbbbbbbbbbk...',
      '..kbbsbbbsbbk...',
      '.kbbbbbbbbbbbk..',
      '.kbbebbbbbebbk..',
      '.kbrbwwkwwbrbk..',
      '.kbbbwwwwwbbbk..',
      'kkbbwwwwwwwbbkk.',
      '.kkcwwwwwwwckk..',
      '..kccwwwwwcck...',
      '...kkkkkkkkk....',
      '................'
    ],
    swan: [
      '...k.k.k........',
      '...kgkgk........',
      '...kgggk........',
      '..kwwwwwk.......',
      '..kwewwwk.......',
      '.koowrwwk.......',
      '..kkwwwwk.......',
      '....kwwwk...kk..',
      '....kwwwk..kwwk.',
      '...kwwwwkkkkwpwk',
      '..kwwwwwwpwwppwk',
      '..kwwwwwwppwwwk.',
      '..kcwwwwwppwwck.',
      '...kcwwwwwwwck..',
      '....kkkkkkkkk...',
      '................'
    ],
    me: [
      '................',
      '..kk........kk..',
      '.kwwk.kkkk.kwwk.',
      '.kwpkkkkkkkkpwk.',
      '.kwwwwwwwwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kwkkkkwwkkkkwk.',
      '.kwkwekwwkewkwk.',
      '.kwkwwkkkkwwkwk.',
      '.kwkkkkwwkkkkwk.',
      '.kwrwwwaawwwrwk.',
      '.kcwwwwwwwwwwck.',
      '..kcccccccccck..',
      '...kkkkkkkkkk...',
      '................',
      '................'
    ],
    book: [
      '.......gg.......',
      '......kggk......',
      '.......gg.......',
      '.kkkkkk..kkkkkk.',
      'kwwwwwwkkwwwwwwk',
      'kwaaawwkkwwaaawk',
      'kwwwwwwkkwwwwwwk',
      'kwaaawwkkwwrwrwk',
      'kwwwwwwkkwwrrrwk',
      'kwaawwwkkwwwrwwk',
      'kwwwwwwkkwwwwwwk',
      'kcccccckkcccccck',
      '.kkkkkk..kkkkkk.',
      '......kkkk......',
      '................',
      '................'
    ]
  };

  function drawPixelSprite(g, kind, cx, cy, scale, pose) {
    var grid = PX_SPRITES[kind] || PX_SPRITES.bunny;
    var u = Math.max(2, Math.round(5 * (scale || 1)));
    var ox = Math.round(cx - 8 * u);
    var oy = Math.round(cy - 8 * u);

    // Bóng đổ pixel gọn gàng dưới chân
    g.fillStyle = 'rgba(34, 26, 38, 0.16)';
    g.fillRect(ox + 2 * u, oy + 15 * u, 12 * u, u);

    for (var y = 0; y < grid.length; y++) {
      var row = grid[y];
      for (var x = 0; x < row.length; x++) {
        var ch = row.charAt(x);
        if (ch === '.' || !PX_PALETTE[ch]) continue;
        g.fillStyle = PX_PALETTE[ch];
        g.fillRect(ox + x * u, oy + y * u, u, u);
      }
    }

    // Phụ kiện pixel theo bối cảnh
    if (pose === 'cashier' && kind === 'seal') {
      g.fillStyle = PX_PALETTE.k; g.fillRect(ox + 4 * u, oy + 1 * u, 8 * u, 3 * u);
      g.fillStyle = PX_PALETTE.m; g.fillRect(ox + 5 * u, oy + 2 * u, 6 * u, u);
      g.fillRect(ox + 3 * u, oy + 3 * u, 9 * u, u);
    } else if (pose === 'tea') {
      if (kind === 'seal') {
        g.fillStyle = PX_PALETTE.o; g.fillRect(ox + 6 * u, oy + 1 * u, 3 * u, 2 * u);
        g.fillStyle = PX_PALETTE.n; g.fillRect(ox + 8 * u, oy, 2 * u, u);
      }
      drawHeartDoodle(g, ox + 13 * u, oy + 2 * u, u * 1.1, '#FB7185');
    } else if (pose === 'reporter' && kind === 'bunny') {
      g.fillStyle = PX_PALETTE.g; g.fillRect(ox + 4 * u, oy + 4 * u, 6 * u, 2 * u);
      g.fillStyle = PX_PALETTE.h; g.fillRect(ox + 12 * u, oy + 8 * u, u, 4 * u);
      g.fillStyle = PX_PALETTE.a; g.fillRect(ox + 12 * u, oy + 6 * u, 2 * u, 2 * u);
    } else if (pose === 'travel') {
      g.fillStyle = PX_PALETTE.h;
      g.fillRect(ox + 12 * u, oy + 7 * u, u, u);
      g.fillRect(ox + 13 * u, oy + 6 * u, u, u);
      g.fillRect(ox + 14 * u, oy + 5 * u, u, u);
      g.fillStyle = PX_PALETTE.t;
      g.fillRect(ox + 13 * u, oy + 7 * u, 3 * u, 3 * u);
      g.fillStyle = PX_PALETTE.w;
      g.fillRect(ox + 14 * u, oy + 8 * u, u, u);
    } else if (pose === 'interview' && kind === 'seal') {
      g.fillStyle = PX_PALETTE.m; g.fillRect(ox, oy + 8 * u, 3 * u, 4 * u);
      g.fillStyle = PX_PALETTE.a; g.fillRect(ox + u, oy + 6 * u, u, 2 * u);
    }
  }

  function renderSvgFromPixelGrid(grid, bgColor, roundClip) {
    var rects = '';
    if (bgColor) {
      rects += '<rect x="0" y="0" width="16" height="16" fill="' + bgColor + '"/>';
    }
    for (var y = 0; y < grid.length; y++) {
      var row = grid[y];
      for (var x = 0; x < row.length; x++) {
        var ch = row.charAt(x);
        if (ch === '.' || !PX_PALETTE[ch]) continue;
        rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + PX_PALETTE[ch] + '"/>';
      }
    }
    return '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" style="' + (roundClip ? 'border-radius:0;' : '') + '">' + rects + '</svg>';
  }

  /* --- VẼ TAY NÂNG CẤP INKSKETCH v2.1 (BÉ THỎ MOCHI, HẢI CẨU, THIÊN NGA) --- */
  function drawInkBunny(g, p) {
    // Bóng đổ mềm dưới chân
    g.fillStyle = 'rgba(53, 35, 51, 0.1)';
    g.beginPath();
    g.ellipse(0, 38.5, 27, 6.2, 0, 0, Math.PI * 2);
    g.fill();

    // Tai trái dựng nghiêng dịu dàng + mảng trong hồng phấn watercolor
    g.save();
    g.translate(-12.5, -21);
    g.rotate(-0.17);
    g.fillStyle = '#FFFDF9';
    g.strokeStyle = INK_DARK;
    g.lineWidth = 2.35;
    g.beginPath();
    g.moveTo(-7.2, 2);
    g.bezierCurveTo(-10, -14, -7.2, -31, 0, -32.5);
    g.bezierCurveTo(7.2, -31, 10, -14, 7.2, 2);
    g.closePath();
    g.fill();
    g.stroke();
    var earGrad = g.createLinearGradient(0, -28, 0, -2);
    earGrad.addColorStop(0, '#F9A8D4');
    earGrad.addColorStop(1, '#FCE7F3');
    g.fillStyle = earGrad;
    g.beginPath();
    g.ellipse(0, -15, 3.8, 12.2, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Tai phải cụp tròn mềm không gãy nét
    g.save();
    g.fillStyle = '#FFFDF9';
    g.strokeStyle = INK_DARK;
    g.lineWidth = 2.35;
    g.beginPath();
    g.moveTo(8, -22);
    g.bezierCurveTo(15, -36, 30, -30, 32, -16);
    g.bezierCurveTo(33.5, -7, 25, -4, 21.5, -10.5);
    g.bezierCurveTo(19, -15, 16.5, -19.5, 12, -18.5);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#FBCFE8';
    g.beginPath();
    g.ellipse(24.5, -16.5, 4.2, 7.2, 0.36, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Thân liền mạch vai thon tròn phồng phía dưới
    var bodyGrad = g.createLinearGradient(0, 12, 0, 37);
    bodyGrad.addColorStop(0, '#FFFDF9');
    bodyGrad.addColorStop(1, '#F6EDE4');
    g.fillStyle = bodyGrad;
    g.strokeStyle = INK_DARK;
    g.lineWidth = 2.25;
    g.beginPath();
    g.moveTo(-14, 15);
    g.bezierCurveTo(-22, 23, -21, 36.5, 0, 36.5);
    g.bezierCurveTo(21, 36.5, 22, 23, 14, 15);
    g.closePath();
    g.fill();
    g.stroke();

    // Bụng kem mềm & chân tí hon
    g.fillStyle = '#FFFFFF';
    g.beginPath();
    g.ellipse(0, 28, 10.5, 7.2, 0, 0, Math.PI * 2);
    g.fill();

    // Đầu mochi bầu má phúng phính
    var headGrad = g.createLinearGradient(0, -26, 0, 20);
    headGrad.addColorStop(0, '#FFFFFF');
    headGrad.addColorStop(0.75, '#FFFDF9');
    headGrad.addColorStop(1, '#F6ECE2');
    g.fillStyle = headGrad;
    g.strokeStyle = INK_DARK;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(0, -26.5);
    g.bezierCurveTo(20, -26.5, 31.5, -10.5, 29.8, 5);
    g.bezierCurveTo(28.2, 17, 14.5, 20.5, 0, 20.2);
    g.bezierCurveTo(-14.5, 20.5, -28.2, 17, -29.8, 5);
    g.bezierCurveTo(-31.5, -10.5, -20, -26.5, 0, -26.5);
    g.closePath();
    g.fill();
    g.stroke();

    // Highlight lọn ánh sáng mềm trên trán
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.beginPath();
    g.ellipse(-10, -18.5, 7, 2.5, -0.25, 0, Math.PI * 2);
    g.fill();

    // Mặt biểu cảm kawaii
    drawKawaiiEye(g, -11.5, -2.5, 3.6, p === 'tea' || p === 'sleepy');
    drawKawaiiEye(g, 11.5, -2.5, 3.6, p === 'tea' || p === 'sleepy');
    drawBlushCheek(g, -19.5, 4.5, 5.2);
    drawBlushCheek(g, 19.5, 4.5, 5.2);
    g.fillStyle = '#FB7185';
    g.beginPath();
    g.arc(0, 1.8, 2.25, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = INK_DARK;
    g.lineWidth = 1.7;
    g.beginPath();
    g.arc(-3.2, 5.1, 3.2, 0.12, Math.PI - 0.18);
    g.arc(3.2, 5.1, 3.2, 0.18, Math.PI - 0.12);
    g.stroke();

    // Tay nhỏ ôm ngực & nơ lụa cổ
    g.fillStyle = '#F472B6';
    g.strokeStyle = INK_DARK;
    g.lineWidth = 1.65;
    g.beginPath();
    g.ellipse(-5.5, 19.8, 5, 3.2, -0.28, 0, Math.PI * 2);
    g.ellipse(5.5, 19.8, 5, 3.2, 0.28, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#FDE047';
    g.beginPath();
    g.arc(0, 19.8, 2.4, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    sketchOval(g, -13.5, 24.5, 5.6, 4.2, 0.35, '#FFFDF9', INK_DARK, 1.9, 44);
    sketchOval(g, 13.5, 24.5, 5.6, 4.2, -0.35, '#FFFDF9', INK_DARK, 1.9, 45);

    if (p === 'reporter') {
      g.fillStyle = '#F59E0B';
      g.strokeStyle = INK_DARK;
      g.lineWidth = 1.9;
      g.beginPath();
      g.ellipse(-2, -25.5, 17, 4, -0.08, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      sketchRoundRect(g, -11.5, -35, 19, 10.5, 4.5, '#FBBF24', INK_DARK, 1.9, 60);
      g.fillStyle = '#FFFDF9';
      g.fillRect(-4.5, -32, 9, 4.2);
      g.strokeStyle = INK_DARK;
      g.lineWidth = 2.8;
      g.beginPath(); g.moveTo(19, 22); g.lineTo(39, 4); g.stroke();
      sketchOval(g, 42, 1, 6.8, 6.8, 0, '#EC2B7A', INK_DARK, 1.9, 61);
    } else if (p === 'travel') {
      g.fillStyle = '#EF4444';
      g.strokeStyle = INK_DARK;
      g.lineWidth = 1.9;
      g.beginPath();
      g.ellipse(-3, -26.5, 15.5, 6.4, -0.18, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.beginPath(); g.moveTo(-4, -32.8); g.lineTo(-5.2, -37); g.stroke();
    }
  }

  function drawInkSeal(g, p) {
    // Bóng đổ mềm
    g.fillStyle = 'rgba(53, 35, 51, 0.1)';
    g.beginPath();
    g.ellipse(0, 38, 33, 6.8, 0, 0, Math.PI * 2);
    g.fill();

    // Đuôi cá chẻ đôi vẽ mềm phía sau
    g.fillStyle = '#DAEFFE';
    g.strokeStyle = INK_DARK;
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(34, 18.5, 9.5, 5.2, -0.35, 0, Math.PI * 2);
    g.ellipse(36, 25.5, 8.8, 4.8, 0.25, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Thân giọt mochi daifuku liền khối
    var sGrad = g.createLinearGradient(0, -22, 0, 37);
    sGrad.addColorStop(0, '#F5FBFF');
    sGrad.addColorStop(0.65, '#EBF6FE');
    sGrad.addColorStop(1, '#CFE7FA');
    g.fillStyle = sGrad;
    g.strokeStyle = INK_DARK;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(0, -22.5);
    g.bezierCurveTo(22, -22.5, 34, -8, 36.5, 12);
    g.bezierCurveTo(38, 28, 24, 36.5, 0, 36.5);
    g.bezierCurveTo(-24, 36.5, -38, 28, -36.5, 12);
    g.bezierCurveTo(-34, -8, -22, -22.5, 0, -22.5);
    g.closePath();
    g.fill();
    g.stroke();

    // Mảng bụng kem sáng ấm
    g.fillStyle = '#FFFDF9';
    g.beginPath();
    g.ellipse(0, 17.5, 24, 14.5, 0, 0, Math.PI * 2);
    g.fill();

    // Rim ánh sáng đỉnh đầu
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath();
    g.ellipse(-10, -15, 8, 2.8, -0.22, 0, Math.PI * 2);
    g.fill();

    // Vây tay mập tròn
    sketchOval(g, -30.5, 17.5, 8.8, 5, 0.42, '#DCEFFD', INK_DARK, 2.1, 15);
    sketchOval(g, 30.5, 17.5, 8.8, 5, -0.42, '#DCEFFD', INK_DARK, 2.1, 16);

    // Lông mày hạt đậu maro
    g.fillStyle = '#94A3B8';
    g.beginPath();
    g.ellipse(-10.5, -12, 3.2, 2, -0.1, 0, Math.PI * 2);
    g.ellipse(10.5, -12, 3.2, 2, 0.1, 0, Math.PI * 2);
    g.fill();

    drawKawaiiEye(g, -11.5, -4.5, 3.55, p === 'tea' || p === 'sleepy');
    drawKawaiiEye(g, 11.5, -4.5, 3.55, p === 'tea' || p === 'sleepy');
    drawBlushCheek(g, -20.5, 2.5, 4.9);
    drawBlushCheek(g, 20.5, 2.5, 4.9);

    // Mõm củ lạc phồng trắng + mũi + miệng ω + râu gọn đẹp
    g.fillStyle = '#FFFFFF';
    g.beginPath();
    g.ellipse(-4.5, 3.2, 6, 4.4, 0, 0, Math.PI * 2);
    g.ellipse(4.5, 3.2, 6, 4.4, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = INK_DARK;
    g.lineWidth = 1.7;
    g.beginPath();
    g.arc(-4.2, 3.4, 4.2, 0.15, Math.PI - 0.15);
    g.arc(4.2, 3.4, 4.2, 0.15, Math.PI - 0.15);
    g.stroke();
    g.fillStyle = INK_DARK;
    g.beginPath();
    g.ellipse(0, -0.5, 3.8, 2.4, 0, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 1.25;
    sketchLine(g, -13.5, 1.5, -20, 0, 1, 0.35);
    sketchLine(g, -13.5, 4.2, -20.5, 4.8, 2, 0.35);
    sketchLine(g, 13.5, 1.5, 20, 0, 3, 0.35);
    sketchLine(g, 13.5, 4.2, 20.5, 4.8, 4, 0.35);

    if (p === 'cashier') {
      g.fillStyle = '#34D399';
      g.strokeStyle = INK_DARK;
      g.lineWidth = 1.9;
      g.beginPath();
      g.ellipse(0, -21, 18.5, 6.5, -0.04, Math.PI, Math.PI * 2);
      g.fill(); g.stroke();
      g.fillStyle = '#10B981';
      g.beginPath();
      g.ellipse(-5, -20.2, 20.5, 4, -0.05, 0, Math.PI * 2);
      g.fill(); g.stroke();
    } else if (p === 'tea') {
      g.fillStyle = '#FB923C';
      g.strokeStyle = INK_DARK;
      g.lineWidth = 1.8;
      g.beginPath();
      g.ellipse(0, -25.5, 7.6, 5.8, 0, 0, Math.PI * 2);
      g.fill(); g.stroke();
      g.fillStyle = '#22C55E';
      g.beginPath();
      g.ellipse(3.6, -31.2, 4.4, 2.1, -0.4, 0, Math.PI * 2);
      g.fill(); g.stroke();
    } else if (p === 'interview') {
      sketchRoundRect(g, -35, 3, 14, 19, 3, '#A7F3D0', INK_DARK, 1.8, 55);
      g.strokeStyle = '#EC2B7A';
      g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(-28, 3.5); g.lineTo(-25, -6); g.stroke();
    } else if (p === 'travel') {
      g.fillStyle = '#38BDF8';
      g.strokeStyle = INK_DARK;
      g.lineWidth = 1.85;
      g.beginPath();
      g.moveTo(-17, 14);
      g.quadraticCurveTo(0, 22, 17, 14);
      g.lineTo(5, 24);
      g.lineTo(0, 19.5);
      g.lineTo(-5, 24);
      g.closePath();
      g.fill(); g.stroke();
    }
  }

  function drawInkSwan(g, p) {
    // Bóng đổ mềm
    g.fillStyle = 'rgba(53, 35, 51, 0.1)';
    g.beginPath();
    g.ellipse(5, 38, 32, 6.2, 0, 0, Math.PI * 2);
    g.fill();

    // Thân lông vũ trắng kem mượt mà
    var bGrad = g.createLinearGradient(0, 4, 0, 37);
    bGrad.addColorStop(0, '#FFFFFF');
    bGrad.addColorStop(1, '#F8EEF3');
    g.fillStyle = bGrad;
    g.strokeStyle = INK_DARK;
    g.lineWidth = 2.3;
    g.beginPath();
    g.moveTo(-16, 12);
    g.bezierCurveTo(-22, 26, -7, 36.5, 12, 35.5);
    g.bezierCurveTo(32, 34.5, 42, 21, 39, 6);
    g.quadraticCurveTo(35.5, 1, 30.5, 6.5);
    g.quadraticCurveTo(25, -1, 17, 6);
    g.quadraticCurveTo(5, 3.5, -16, 12);
    g.closePath();
    g.fill();
    g.stroke();

    // Đôi cánh xếp tầng hồng pastel
    var wGrad = g.createLinearGradient(0, 8, 28, 25);
    wGrad.addColorStop(0, '#FFF5F8');
    wGrad.addColorStop(1, '#FCE1EC');
    g.fillStyle = wGrad;
    g.beginPath();
    g.moveTo(-1, 16);
    g.bezierCurveTo(6, 7, 25, 7, 30, 15.5);
    g.bezierCurveTo(25, 25, 8, 27.5, -1, 20.5);
    g.closePath();
    g.fill();
    g.stroke();

    // Nét lông vũ phụ thanh thoát
    g.strokeStyle = 'rgba(53, 35, 51, 0.25)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(14, 15, 7, 0.2, Math.PI * 0.85);
    g.stroke();

    // Cổ chữ S liền khối từ ngực lên đầu (không có đường cắt đứt cổ)
    g.fillStyle = '#FFFDF9';
    g.beginPath();
    g.moveTo(-7, 17.5);
    g.bezierCurveTo(-21, 6, -22.5, -12, -16, -24.5);
    g.bezierCurveTo(-9, -24, -4, -10, 4, 12);
    g.closePath();
    g.fill();
    g.strokeStyle = INK_DARK;
    g.lineWidth = 2.3;
    g.beginPath();
    g.moveTo(-7.5, 17.5);
    g.bezierCurveTo(-21, 6, -22.5, -12, -16, -24);
    g.stroke();
    g.beginPath();
    g.moveTo(3.5, 12.2);
    g.bezierCurveTo(-3.8, -7, -7.8, -17, -10.5, -22.5);
    g.stroke();

    // Nơ cổ hoặc khăn choàng đi phượt
    if (p === 'travel') {
      g.fillStyle = '#C4B5FD';
      g.strokeStyle = INK_DARK;
      g.lineWidth = 1.8;
      g.beginPath(); g.ellipse(-10, 3, 10, 4.2, 0.25, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath();
      g.moveTo(-2, 4); g.quadraticCurveTo(10, 7, 14, 16); g.lineTo(7, 18); g.quadraticCurveTo(4, 10, -4, 7);
      g.closePath(); g.fill(); g.stroke();
    } else {
      g.fillStyle = '#F472B6';
      g.strokeStyle = INK_DARK;
      g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(-15.5, 3.8, 5, 3.2, -0.3, 0, Math.PI * 2); g.ellipse(-5.5, 4.8, 5, 3.2, 0.3, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#FDE047';
      g.beginPath(); g.arc(-10.5, 4.2, 2.3, 0, Math.PI * 2); g.fill(); g.stroke();
    }

    // Đầu tròn thanh nhã
    sketchOval(g, -14.5, -26.5, 15.5, 14.2, -0.04, '#FFFDF9', INK_DARK, 2.3, 77);

    // Mỏ cam san hô thon gọn
    g.fillStyle = '#FB923C';
    g.strokeStyle = INK_DARK;
    g.lineWidth = 1.9;
    g.beginPath();
    g.moveTo(-28.5, -28.5);
    g.quadraticCurveTo(-40, -25.5, -38.5, -21.8);
    g.quadraticCurveTo(-32.5, -19.2, -28, -22);
    g.closePath();
    g.fill();
    g.stroke();

    drawKawaiiEye(g, -18.5, -27.2, 3.05, p === 'tea' || p === 'sleepy');
    g.strokeStyle = INK_DARK;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-15.8, -30); g.lineTo(-13, -32.4);
    g.moveTo(-15.2, -27.5); g.lineTo(-12.5, -28.4);
    g.stroke();
    drawBlushCheek(g, -11.5, -21.2, 4.2);

    // Vương miện vàng gắn khít trên đỉnh đầu
    g.save();
    g.translate(-12, -39.5);
    g.rotate(0.14);
    g.fillStyle = '#FACC15';
    g.strokeStyle = INK_DARK;
    g.lineWidth = 1.85;
    g.beginPath();
    g.moveTo(-8.5, 3);
    g.lineTo(-9.2, -6.5);
    g.lineTo(-3.8, -1.8);
    g.lineTo(0, -9.2);
    g.lineTo(3.8, -1.8);
    g.lineTo(9.2, -6.5);
    g.lineTo(8.5, 3);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#EC2B7A';
    g.beginPath(); g.arc(0, -10.8, 2.2, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function drawExclusiveMascot(g, kind, cx, cy, scale, pose) {
    if (isPixelMode()) {
      drawPixelSprite(g, kind, cx, cy, scale, pose);
      return;
    }
    var sc = scale || 1;
    var p = pose || 'happy';
    g.save();
    g.translate(cx, cy);
    g.scale(sc, sc);
    inkSetPen(g, INK_DARK, 2.3, '#FFFDF9');

    if (kind === 'swan') drawInkSwan(g, p);
    else if (kind === 'seal') drawInkSeal(g, p);
    else drawInkBunny(g, p);

    if (p === 'travel') {
      g.strokeStyle = '#78350F';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(18, 16);
      g.quadraticCurveTo(37, -1, 52, -16);
      g.stroke();
      sketchOval(g, 50, -4, 11.5, 11, 0.1, '#EF4444', INK_DARK, 2.1, 88);
      g.fillStyle = '#FFFDF7';
      g.beginPath();
      g.arc(46.5, -7, 2.1, 0, Math.PI * 2);
      g.arc(53.5, -2.5, 2.1, 0, Math.PI * 2);
      g.arc(49.5, 1.5, 1.8, 0, Math.PI * 2);
      g.fill();
    }
    if (p === 'tea') {
      drawHeartDoodle(g, 24, -22, 5.4, '#F472B6');
    }
    g.restore();
  }

  /* --- STICKER SVG ĐA CHẾ ĐỘ (TỰ CHUYỂN PIXEL 8-BIT KHI BẬT px-mode!) --- */
  function getMascotSvgSticker(who) {
    var key = (who === 'book' || who === 'seal' || who === 'swan' || who === 'me') ? who : 'bunny';
    if (isPixelMode()) {
      var bgMap = { bunny: '#FFE4E6', seal: '#E0F2FE', swan: '#FCE7F3', me: '#FEF08A', book: '' };
      return renderSvgFromPixelGrid(PX_SPRITES[key], bgMap[key], true);
    }

    if (key === 'book') {
      return '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M4 9C4 7.3 6.2 6.3 9.6 6.6C13 6.9 15.2 8 16 9.2C16.8 8 19 6.9 22.4 6.6C25.8 6.3 28 7.3 28 9V24C28 24.9 26.2 24.4 22.8 24.5C19.5 24.6 17 25.4 16 26.4C15 25.4 12.5 24.6 9.2 24.5C5.8 24.4 4 24.9 4 24V9Z" fill="#FFFDF9" stroke="#352333" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M16 9.2V26" stroke="#352333" stroke-width="1.9" stroke-linecap="round"/>' +
        '<path d="M7.5 12.8H12.8M7.5 16.5H12.2M19.2 12.8H24.5" stroke="#EC2B7A" stroke-width="1.7" stroke-linecap="round"/>' +
        '<path d="M22 18.5C22 16.8 24.5 16.8 24.5 18.5C24.5 20 22 21.5 22 21.5C22 21.5 19.5 20 19.5 18.5C19.5 16.8 22 16.8 22 18.5Z" fill="#FB7185" stroke="#352333" stroke-width="1.25"/>' +
        '<path d="M16 2.8L16.9 5L19.1 5.9L16.9 6.8L16 9L15.1 6.8L12.9 5.9L15.1 5L16 2.8Z" fill="#FACC15" stroke="#352333" stroke-width="1.15" stroke-linejoin="round"/>' +
      '</svg>';
    }
    if (key === 'seal') {
      return '<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="20" cy="20" r="19" fill="#E0F2FE"/>' +
        '<path d="M20 10C29 10 35 16.5 34.8 24.5C34.5 31 28.5 34.5 20 34.5C11.5 34.5 5.5 31 5.2 24.5C5 16.5 11 10 20 10Z" fill="#F6FBFF" stroke="#352333" stroke-width="2.1"/>' +
        '<ellipse cx="14.5" cy="16.5" rx="2" ry="1.1" fill="#94A3B8"/>' +
        '<ellipse cx="25.5" cy="16.5" rx="2" ry="1.1" fill="#94A3B8"/>' +
        '<circle cx="14" cy="20.4" r="2.2" fill="#352333"/><circle cx="13.3" cy="19.6" r="0.8" fill="#FFF"/>' +
        '<circle cx="26" cy="20.4" r="2.2" fill="#352333"/><circle cx="25.3" cy="19.6" r="0.8" fill="#FFF"/>' +
        '<ellipse cx="10" cy="23.8" rx="2.8" ry="1.7" fill="#FDA4AF" opacity="0.65"/>' +
        '<ellipse cx="30" cy="23.8" rx="2.8" ry="1.7" fill="#FDA4AF" opacity="0.65"/>' +
        '<path d="M16.2 24.4C16.2 26 18.8 26.3 20 24.8C21.2 26.3 23.8 26 23.8 24.4" stroke="#352333" stroke-width="1.7" stroke-linecap="round"/>' +
        '<ellipse cx="20" cy="22.4" rx="2.2" ry="1.4" fill="#352333"/>' +
      '</svg>';
    }
    if (key === 'swan') {
      return '<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="20" cy="20" r="19" fill="#FCE7F3"/>' +
        '<ellipse cx="22.5" cy="23" rx="11.2" ry="10.6" fill="#FFFDF9" stroke="#352333" stroke-width="2.1"/>' +
        '<path d="M11.6 21.5C6.8 22.3 6.8 24.8 11.8 25.4Z" fill="#FB923C" stroke="#352333" stroke-width="1.75" stroke-linejoin="round"/>' +
        '<circle cx="18.6" cy="21.5" r="2.1" fill="#352333"/><circle cx="18" cy="20.7" r="0.75" fill="#FFF"/>' +
        '<path d="M20.4 19.8L22.5 18.4M20.8 21.3L22.8 20.6" stroke="#352333" stroke-width="1.35" stroke-linecap="round"/>' +
        '<ellipse cx="24" cy="25" rx="2.8" ry="1.7" fill="#FDA4AF" opacity="0.68"/>' +
        '<path d="M17.2 12.8L17.8 7.8L21.2 10.4L23.5 6.4L25.8 10.4L29.2 8L28.4 13Z" fill="#FACC15" stroke="#352333" stroke-width="1.65" stroke-linejoin="round"/>' +
      '</svg>';
    }
    if (key === 'me') {
      return '<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="20" cy="20" r="19" fill="#FEF08A"/>' +
        '<path d="M9 17.5L12 9.5L17 13.5H23L28 9.5L31 17.5V27C31 31 26.5 34 20 34C13.5 34 9 31 9 27V17.5Z" fill="#FFFDF9" stroke="#352333" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<circle cx="15.2" cy="22" r="3.8" stroke="#352333" stroke-width="1.75" fill="#FFF"/>' +
        '<circle cx="24.8" cy="22" r="3.8" stroke="#352333" stroke-width="1.75" fill="#FFF"/>' +
        '<path d="M19 22H21" stroke="#352333" stroke-width="1.75"/>' +
        '<circle cx="15.2" cy="22" r="1.45" fill="#352333"/><circle cx="24.8" cy="22" r="1.45" fill="#352333"/>' +
        '<path d="M17.5 27.3C18.8 28.7 21.2 28.7 22.5 27.3" stroke="#EC2B7A" stroke-width="1.85" stroke-linecap="round"/>' +
      '</svg>';
    }
    return '<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="20" cy="20" r="19" fill="#FFE4E6"/>' +
      '<ellipse cx="14.2" cy="10.8" rx="3.7" ry="8.2" transform="rotate(-10 14.2 10.8)" fill="#FFFDF9" stroke="#352333" stroke-width="2"/>' +
      '<ellipse cx="14.2" cy="11.2" rx="1.8" ry="5" transform="rotate(-10 14.2 11.2)" fill="#FBCFE8"/>' +
      '<path d="M22.5 14.5C25 6.8 33 8.8 33.4 16.5C33.6 20 30 20.6 28.4 17.5C27.2 15.2 25.5 14.8 23.8 15.8Z" fill="#FFFDF9" stroke="#352333" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M20 14.2C28.8 14.2 33.2 20.8 32.2 27.2C31.2 32.6 25.8 34 20 33.8C14.2 34 8.8 32.6 7.8 27.2C6.8 20.8 11.2 14.2 20 14.2Z" fill="#FFFDF9" stroke="#352333" stroke-width="2.1"/>' +
      '<circle cx="15" cy="23.4" r="2.1" fill="#352333"/><circle cx="14.4" cy="22.6" r="0.75" fill="#FFF"/>' +
      '<circle cx="25" cy="23.4" r="2.1" fill="#352333"/><circle cx="24.4" cy="22.6" r="0.75" fill="#FFF"/>' +
      '<ellipse cx="11" cy="26.4" rx="2.7" ry="1.6" fill="#FDA4AF" opacity="0.72"/>' +
      '<ellipse cx="29" cy="26.4" rx="2.7" ry="1.6" fill="#FDA4AF" opacity="0.72"/>' +
      '<circle cx="20" cy="25" r="1.3" fill="#FB7185"/>' +
      '<path d="M17.2 27.2C17.8 28.8 19.6 28.6 20 27.2C20.4 28.6 22.2 28.8 22.8 27.2" stroke="#352333" stroke-width="1.65" stroke-linecap="round"/>' +
    '</svg>';
  }

  /* --- CON DẤU SÁP NIÊM PHONG SVG (HỖ TRỢ CẢ VẼ TAY & PIXEL 8-BIT) --- */
  function getWaxSealSvg(waxColor, crest) {
    var palettes = {
      rose:     ['#E11D48', '#9F1239', '#FFE4E6'],
      matcha:   ['#16A34A', '#14532D', '#DCFCE7'],
      gold:     ['#D97706', '#92400E', '#FEF3C7'],
      lavender: ['#7C3AED', '#4C1D95', '#F3E8FF']
    };
    var pal = palettes[waxColor] || palettes.rose;
    if (isPixelMode()) {
      return '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="4" y="1" width="8" height="14" fill="#221A26"/>' +
        '<rect x="1" y="4" width="14" height="8" fill="#221A26"/>' +
        '<rect x="2" y="2" width="12" height="12" fill="#221A26"/>' +
        '<rect x="4" y="2" width="8" height="12" fill="' + pal[0] + '"/>' +
        '<rect x="2" y="4" width="12" height="8" fill="' + pal[0] + '"/>' +
        '<rect x="3" y="3" width="10" height="10" fill="' + pal[1] + '"/>' +
        '<rect x="4" y="4" width="8" height="8" fill="' + pal[0] + '"/>' +
        (crest === 'star'
          ? '<rect x="7" y="5" width="2" height="6" fill="' + pal[2] + '"/><rect x="5" y="7" width="6" height="2" fill="' + pal[2] + '"/>'
          : '<rect x="5" y="6" width="2" height="2" fill="' + pal[2] + '"/><rect x="9" y="6" width="2" height="2" fill="' + pal[2] + '"/><rect x="5" y="7" width="6" height="2" fill="' + pal[2] + '"/><rect x="6" y="9" width="4" height="1" fill="' + pal[2] + '"/><rect x="7" y="10" width="2" height="1" fill="' + pal[2] + '"/>') +
      '</svg>';
    }
    var emblem = '';
    if (crest === 'star') {
      emblem = '<path d="M24 14L26.4 20.2L33 20.8L28 25.1L29.5 31.5L24 28.1L18.5 31.5L20 25.1L15 20.8L21.6 20.2L24 14Z" fill="none" stroke="' + pal[2] + '" stroke-width="2" stroke-linejoin="round"/>';
    } else if (crest === 'moon') {
      emblem = '<path d="M27.5 15.5C22.2 16.2 19 21.5 21 26.8C22.5 30.2 26.2 32 29.8 31C25 34.2 18.2 31.5 16.8 25.5C15.4 19.5 20.5 14 27.5 15.5Z" fill="none" stroke="' + pal[2] + '" stroke-width="2" stroke-linejoin="round"/>';
    } else if (crest === 'clover') {
      emblem = '<path d="M24 24C21 19 16 21 19 24C16 27 21 29 24 24ZM24 24C27 19 32 21 29 24C32 27 27 29 24 24ZM24 24C19 21 21 15 24 18C27 15 29 21 24 24ZM24 24V32" fill="none" stroke="' + pal[2] + '" stroke-width="1.9" stroke-linecap="round"/>';
    } else {
      emblem = '<path d="M24 31.5C24 31.5 15.5 25.8 15.5 20.3C15.5 17.2 18.2 15.5 20.6 16.2C22.3 16.7 23.4 18 24 19.2C24.6 18 25.7 16.7 27.4 16.2C29.8 15.5 32.5 17.2 32.5 20.3C32.5 25.8 24 31.5 24 31.5Z" fill="none" stroke="' + pal[2] + '" stroke-width="2" stroke-linejoin="round"/>';
    }
    return '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M24 3.5C29.5 3 33.8 5.8 37.8 8.2C42.2 10.8 45.2 15.5 44.5 21.5C43.9 27 45.2 32.8 41.2 37.5C37.2 42.2 31.2 44.8 24.8 44.5C18.5 44.2 12.2 43.2 8.2 38.2C4.2 33.2 3.2 27.2 4 21C4.8 14.8 7.5 9.8 12.8 6.8C17.2 4.2 19.8 3.9 24 3.5Z" fill="' + pal[0] + '" stroke="#352333" stroke-width="2.1"/>' +
      '<circle cx="24" cy="24" r="14.5" stroke="' + pal[1] + '" stroke-width="2.1" fill="rgba(0,0,0,0.08)"/>' +
      '<circle cx="24" cy="24" r="12.5" stroke="' + pal[2] + '" stroke-width="1.2" stroke-dasharray="3 2" opacity="0.85"/>' +
      emblem +
    '</svg>';
  }

  /* --- CON DẤU CAO SU HỘ CHIẾU SVG (ĐỒNG BỘ PIXEL 8-BIT) --- */
  function getVisaStampSvg(v) {
    var col = v.color || '#1D4ED8';
    var emblem = '';
    switch (v.icon) {
      case 'plane':    emblem = '<path d="M34 45L58 35L48 53L43 47L37 50L38 45L34 45Z" stroke="' + col + '" stroke-width="2.1" stroke-linejoin="round" fill="none"/>'; break;
      case 'calendar': emblem = '<rect x="33" y="34" width="22" height="19" rx="2" stroke="' + col + '" stroke-width="2" fill="none"/><path d="M33 40H55M38 31V36M50 31V36" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/><circle cx="44" cy="46.5" r="2.4" fill="' + col + '"/>'; break;
      case 'season':   emblem = '<path d="M44 31C47 36 52 38 52 44C52 49 48.5 53 44 53C39.5 53 36 49 36 44C36 38 41 36 44 31Z" stroke="' + col + '" stroke-width="2" fill="none"/><path d="M44 36V53M44 45L48 41M44 48L40 44" stroke="' + col + '" stroke-width="1.7" stroke-linecap="round"/>'; break;
      case 'seal':     emblem = '<ellipse cx="44" cy="45" rx="12" ry="9" stroke="' + col + '" stroke-width="2" fill="none"/><circle cx="39.5" cy="43" r="1.4" fill="' + col + '"/><circle cx="48.5" cy="43" r="1.4" fill="' + col + '"/>'; break;
      case 'sword':    emblem = '<path d="M35 52L53 34M49 33L54 38M34 48L39 53" stroke="' + col + '" stroke-width="2.1" stroke-linecap="round"/>'; break;
      case 'compass':  emblem = '<circle cx="44" cy="44" r="11" stroke="' + col + '" stroke-width="1.9" fill="none"/><path d="M44 35L47 44L44 53L41 44L44 35Z" stroke="' + col + '" stroke-width="1.8" fill="none"/>'; break;
      case 'receipt':  emblem = '<path d="M35 33H53V54L50 51.5L47 54L44 51.5L41 54L38 51.5L35 54V33Z" stroke="' + col + '" stroke-width="1.9" fill="none"/>'; break;
      case 'crown':    emblem = '<path d="M33 50L34.5 37L40.5 43L44 34L47.5 43L53.5 37L55 50H33Z" stroke="' + col + '" stroke-width="2" fill="none"/>'; break;
      case 'letter':   emblem = '<rect x="32" y="36" width="24" height="16" stroke="' + col + '" stroke-width="1.9" fill="none"/><path d="M33 37.5L44 45.5L55 37.5" stroke="' + col + '" stroke-width="1.9"/>'; break;
      case 'tea':      emblem = '<path d="M34 42H50V47C50 51 47 53 42 53C37 53 34 51 34 47V42Z" stroke="' + col + '" stroke-width="2" fill="none"/>'; break;
      case 'star':     emblem = '<path d="M44 32L47 39.8L55.2 40.5L49 45.8L50.8 53.8L44 49.5L37.2 53.8L39 45.8L32.8 40.5L41 39.8L44 32Z" stroke="' + col + '" stroke-width="2" fill="none"/>'; break;
      default:         emblem = '<path d="M44 52C44 52 34 45.5 34 39.5C34 36.2 36.8 34.5 39.5 35.2C41.5 35.8 43 37.2 44 38.8C45 37.2 46.5 35.8 48.5 35.2C51.2 34.5 54 36.2 54 39.5C54 45.5 44 52 44 52Z" stroke="' + col + '" stroke-width="2" fill="none"/>';
    }
    var shapeBorder = isPixelMode()
      ? '<rect x="6" y="6" width="76" height="76" stroke="' + col + '" stroke-width="4" fill="none"/><rect x="12" y="12" width="64" height="64" stroke="' + col + '" stroke-width="1.8" stroke-dasharray="5 3" fill="none"/>'
      : (v.hexFrame
        ? '<polygon points="44,3 82,20 82,68 44,85 6,68 6,20" stroke="' + col + '" stroke-width="3" fill="none" stroke-linejoin="round"/><polygon points="44,8 77,23 77,65 44,80 11,65 11,23" stroke="' + col + '" stroke-width="1.3" stroke-dasharray="4 2.5" fill="none" stroke-linejoin="round"/>'
        : '<circle cx="44" cy="44" r="39" stroke="' + col + '" stroke-width="3" fill="none"/><circle cx="44" cy="44" r="34" stroke="' + col + '" stroke-width="1.3" stroke-dasharray="4 2.5" fill="none"/>');

    return '<svg viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg">' +
      shapeBorder +
      '<text x="44" y="27" text-anchor="middle" fill="' + col + '" font-size="8.1" font-weight="900" font-family="sans-serif" letter-spacing="0.4">' + escHtml(v.title) + '</text>' +
      emblem +
      '<text x="44" y="66" text-anchor="middle" fill="' + col + '" font-size="8.0" font-weight="800" font-family="sans-serif">' + escHtml(v.sub) + '</text>' +
    '</svg>';
  }

  var VALID_TABS = ['chat', 'capsule', 'tea', 'tabloid', 'receipt', 'notes', 'origami'];
  var activeTab = 'chat';
  var isModalOpen = false;

  /* --------------------------------------------------------------------------
     7. #1 HỘI NÓI XẤU LINH VẬT (AUTO-CHAT 20 PHÚT • CÀ KHỊA • LƯU LỊCH SỬ)
     -------------------------------------------------------------------------- */
  var chatPanicTimer = null;
  var chatReplyTimer = null;
  var autoChatTickTimer = null;
  var lastAutoTopicIdx = -1;

  var MASCOT_NAMES = {
    bunny: 'Bé Thỏ Mochi',
    seal: 'Hải Cẩu Pudding',
    swan: 'Thiên Nga Quý Tộc',
    me: 'Chị đẹp'
  };
 // Kho xưng hô riêng theo tính cách từng bé (muốn thêm/bớt cứ sửa trong ngoặc vuông)
  var USER_NICKNAMES = {
    bunny: ['chị đẹp', 'chị bé', 'đại ca', 'chủ sổ', 'bà chủ'],
    seal:  ['chị đẹp', 'sếp', 'sư phụ', 'chị cưng', 'đại ca'],
    swan:  ['chị đẹp', 'cậu ấy', 'tiểu thư', 'chủ sổ', 'quý cô']
  };

  function applyFlexNickname(text, who) {
    var raw = String(text || '');
    if (!raw || who === 'me') return raw;
    var pool = USER_NICKNAMES[who] || USER_NICKNAMES.bunny;
    var nick = pickOne(pool);
    if (!nick) return raw;

    return raw.replace(/chủ sổ|noah/gi, function (match, offset, fullStr) {
      // Nếu câu gốc đang gào VIẾT HOA HẾT (vd: "NOAH ƠI", "CHỦ SỔ")
      if (match === match.toUpperCase() && match !== match.toLowerCase()) {
        return nick.toUpperCase();
      }
      // Nếu nằm đầu câu hoặc sau dấu câu -> tự viết hoa chữ cái đầu
      var isStart = offset === 0 || /[.!?:\n"“]\s*$/.test(fullStr.slice(0, offset));
      if (isStart) {
        return nick.charAt(0).toUpperCase() + nick.slice(1);
      }
      return nick;
    });
  }
  var CHAT_QUICK_REPLIES = [
    {
      label: 'Ê tụi bây nói xấu gì đó?!',
      replies: [
        { who: 'bunny', text: 'Ủa có nói xấu đâu, tụi em chỉ đang "phân tích số liệu tiến độ một cách trung thực" thôi á chủ sổ ơi!' },
        { who: 'swan', text: 'Chính xác. Sự thật mất lòng nhưng người thanh lịch không bao giờ nói dối về cái danh sách việc tồn kia đâu.' }
      ]
    },
    {
      label: 'Đợi đó đi làm việc liền!',
      replies: [
        { who: 'seal', text: 'Câu này em nghe quen lắm nha, tuần này là tập thứ mấy rồi sư phụ?' },
        { who: 'bunny', text: 'Thôi bớt cà khịa đi Hải Cẩu! Chủ sổ làm xong 1 việc liền đi để vả mặt tụi em nè!' }
      ]
    },
    {
      label: 'Hôm nay hơi mệt xíu...',
      replies: [
        { who: 'swan', text: 'Ồ vậy thu lại hết mấy câu xéo xắt vừa nãy nha. Mệt thì nghỉ đi, người thanh lịch như tôi đây ký giấy phép cho chủ sổ tắt não 15 phút.' },
        { who: 'seal', text: 'Qua Trạm Trà làm tách Matcha nóng thở 4-4-4 với em nè, việc để lát tính! Kệ con nhỏ Thiên Nga đó đi!' }
      ]
    },
    {
      label: 'Coi cái mỏ? Tao không cho ăn bây giờ đó?!',
      replies: [
        { who: 'seal', text: 'Ấy khoan bình tĩnh đại ca! Em chỉ hóng hớt thôi chứ đứa khơi mào là con Thỏ á!' },
        { who: 'bunny', text: 'Ê đồ bán đứng đồng đội!! Chủ sổ đừng tin nó, nó vừa chê chủ sổ hay bấm "Dời mai" xong đó!' }
      ]
    }
  ];

  function clearChatTimers() {
    if (chatPanicTimer) { clearTimeout(chatPanicTimer); chatPanicTimer = null; }
    if (chatReplyTimer) { clearTimeout(chatReplyTimer); chatReplyTimer = null; }
  }

        function pushChatEntries(entries, baseTs) {
    var startTs = Number(baseTs) || Date.now();
    entries.forEach(function (m, idx) {
      soul.chatLog.push({
        id: 'cm-' + startTs + '-' + idx + '-' + Math.floor(Math.random() * 999),
        who: m.who || 'bunny',
        name: m.name || MASCOT_NAMES[m.who] || 'Bé Thỏ Mochi',
        text: applyFlexNickname(m.text, m.who || 'bunny'),
        juicy: Boolean(m.juicy),
        recalled: false,
        peeked: false,
        ts: startTs + idx * 1400
      });

    });
    if (soul.chatLog.length > MAX_CHAT_LOG) {
      soul.chatLog = soul.chatLog.slice(-MAX_CHAT_LOG);
    }
  }

  function buildSnarkyGossipPack() {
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
    var coins = Math.round(Number(st.coins) || 0);

    var contextPacks = [];

    if (wardrobeCnt >= 2 && doneToday === 0) {
      contextPacks.push([
        { who: 'bunny', text: 'Tin nóng: Chủ sổ chui vô Tủ Đồ ngắm nghía ' + wardrobeCnt + ' lượt rồi mà danh sách việc vẫn trắng tinh như giấy mới!' },
        { who: 'seal', text: 'Chắc đang nghĩ mặc đẹp rồi deadline nó tự sợ mà bỏ chạy á mấy bà.' },
        { who: 'swan', text: 'Gu thời trang 10 điểm nhưng điểm chuyên cần tạm thời âm vô cực nha.', juicy: true }
      ]);
    }
    if (postponed >= 1) {
      contextPacks.push([
        { who: 'swan', text: 'Báo cáo hội đồng: Hiện có ' + postponed + ' đầu việc đang bị đóng dấu "Dời mai" nằm mốc meo ngoài kia.' },
        { who: 'seal', text: 'Ngày mai gánh còng lưng cho ngày hôm nay, đúng là truyền thống quý báu của nhà mình.', juicy: true },
        { who: 'bunny', text: 'Ê đừng nói lớn, lát chủ sổ vô thấy lại bảo tụi mình mỏ hỗn giờ!' }
      ]);
    }
    if (pendingToday >= 3 && doneToday === 0) {
      contextPacks.push([
        { who: 'seal', text: 'Còn tận ' + pendingToday + ' việc lơ lửng mà chủ sổ vẫn im hơi lặng tiếng... nghi đang lướt điện thoại lắm nha.' },
        { who: 'bunny', text: 'Tui cá nửa củ cà rốt là chủ sổ đang nói câu kinh điển: "Đợi tròn giờ rồi làm"!', juicy: true },
        { who: 'swan', text: 'Xong lố qua 1 phút lại đợi tròn giờ tiếp theo. Quá quen bài này luôn.' }
      ]);
    }
    if (doneToday >= 3) {
      contextPacks.push([
        { who: 'bunny', text: 'Trời ơi đất hỡi, hôm nay chủ sổ xử gọn ' + doneToday + ' việc luôn rồi kìa! Nắng đổi hướng tây hả mấy bà?' },
        { who: 'seal', text: 'Ủa khoan có bị ai hack nick không đó? Tự dưng chăm bất thường làm tụi em mất kèo cà khịa luôn!', juicy: true },
        { who: 'swan', text: 'Phải khen một câu thật lòng: Phong thái hôm nay đỉnh chóp, duyệt cho tự thưởng ly Matcha full topping!' }
      ]);
    }
    if (hour >= 23 || hour < 5) {
      contextPacks.push([
        { who: 'seal', text: 'Khuya lắc khuya lơ rồi mà cái bóng đèn màn hình chủ sổ vẫn sáng trưng kìa...' },
        { who: 'bunny', text: 'Đêm thì cú mèo khí thế, sáng mai đặt 5 cái báo thức vẫn bấm tắt sạch cho xem!', juicy: true },
        { who: 'swan', text: 'Đi ngủ dưỡng nhan giùm cái đi chủ sổ ơi, quầng thâm mắt sắp đậm hơn nét mực sổ rồi.' }
      ]);
    }

    // Kho tự do cà khịa / tấu hài nội bộ giữa 3 đứa (nói đủ thứ chuyện mỗi 20 phút)
    var freePacks = [
      [
        { who: 'seal', text: 'Ê mấy bà, tự nhiên thèm trà sữa trân châu trắng quá mà trong két chủ sổ mới có ' + coins + ' xu...' },
        { who: 'swan', text: 'Bớt mơ đi Hải Cẩu, thân hình như cục bánh bao rồi còn đòi trà sữa.' },
        { who: 'bunny', text: 'Thôi kệ nó đi, chủ sổ nhà mình cũng suốt ngày hô "từ mai ăn healthy" xong tối lại thèm đồ chiên mà!', juicy: true }
      ],
      [
        { who: 'bunny', text: 'Hôm nay bầu trời tâm trạng là ' + weather + ', tụi mình cược xem 20 phút nữa chủ sổ có tick thêm được việc nào không?' },
        { who: 'seal', text: 'Em đặt kèo chủ sổ sẽ mở app lên, ngó 5 giây, thở dài một cái rồi đóng lại.', juicy: true },
        { who: 'swan', text: 'Chua ngoa vừa thôi, lỡ chủ sổ đang hăng máu cày thật thì quê chữ ê kéo dài đó nha.' }
      ],
      [
        { who: 'swan', text: 'Ta tuyên bố từ hôm nay ai hay nói leo trong nhóm chat sẽ bị phạt đứng góc sổ.' },
        { who: 'bunny', text: 'Nói vậy thì con Hải Cẩu đứng góc sổ cả tuần mất, cái miệng nó có chịu nghỉ phút nào đâu.' },
        { who: 'seal', text: 'Ủa alo? Đứa nào chuyên gia thu hồi tin nhắn mỗi khi chủ sổ mở cửa vô mà còn dám chỉ trích tui?!', juicy: true }
      ],
      [
        { who: 'bunny', text: 'Nãy tui thấy chủ sổ vừa mở sổ ra nhìn chằm chằm màn hình kiểu "mình mở lên để làm gì ấy nhỉ" luôn á!' },
        { who: 'seal', text: 'Chứng mất trí nhớ tạm thời 3 giây đó, ai mà chả dính haha.' },
        { who: 'swan', text: 'Nhắc nhẹ chủ sổ: Qua tab Gấp Giấy bốc đại 1 việc rồi bấm đồng hồ 5 phút là hết đơ ngay.', juicy: true }
      ],
      [
        { who: 'seal', text: 'Mấy bà có để ý không, mỗi lần sắp sát deadline là tự nhiên chủ sổ lại siêng dọn bàn, xếp đồ, uống nước cực kỳ chăm chỉ luôn!' },
        { who: 'bunny', text: 'Người ta gọi đó là "trì hoãn có năng suất" đó đồ ngốc!', juicy: true },
        { who: 'swan', text: 'Nghe sang mồm vậy thôi chứ bài vở vẫn nằm nguyên một cục kia kìa.' }
      ],
      [
        { who: 'swan', text: 'Hỏi thật nhé, giữa việc làm xong hết task hôm nay và nằm cuộn chăn lướt điện thoại, tụi bây nghĩ chủ sổ chọn gì?' },
        { who: 'bunny', text: 'Chọn nằm cuộn chăn trước 15 phút... rồi 15 phút biến thành 2 tiếng!', juicy: true },
        { who: 'seal', text: 'Đừng nói nữa, nghe trúng tim đen chủ sổ lát nữa bị cắt lương cà rốt cả đám giờ!' }
      ],
      [
        { who: 'bunny', text: 'Ê Hải Cẩu, nãy giờ mày ngồi không 20 phút rồi làm được gì chưa?' },
        { who: 'seal', text: 'Tui làm nhiệm vụ cực kỳ quan trọng: giữ chỗ ấm cho cái sổ và hóng drama của chủ sổ!' },
        { who: 'swan', text: 'Đúng là chủ nào linh vật nấy, độ lươn lẹo di truyền không trượt phát nào.', juicy: true }
      ],
      [
        { who: 'seal', text: 'Cảnh báo sức khỏe khẩn cấp: Chủ sổ đang ngồi cong lưng hình con tôm phải không? Thẳng lưng lên liền!' },
        { who: 'bunny', text: 'Chắc chắn luôn! Thẳng lưng, uống ngụm nước rồi quay lại chiến tiếp đi chủ ơi.' },
        { who: 'swan', text: 'Cà khịa cho vui vậy thôi chứ tụi này vẫn canh từng chút sức khỏe cho chủ sổ đó nha.' }
      ],
      [
        { who: 'bunny', text: 'HEY HEY HEY!! BÀ CHỦ ƠII!! Hôm nay năng lượng em lên tới nóc rồi nè, chị có định đập tan con deadline nào không?!' },
        { who: 'swan', text: 'Bình tĩnh lại đi Thỏ-san, mới ló đầu ra đã hét ầm cả nhóm chat rồi. Chị ấy còn chưa kịp uống ngụm nước nữa.' },
        { who: 'seal', text: 'Thôi để nó gào đi, lát tiểu thư không thèm trả lời là nó lại gục tai bật chế độ emo liền đó hén.', juicy: true }
      ],
      [
        { who: 'bunny', text: 'Thiên Nga ơi... nãy giờ 20 phút rồi mà vợ không thèm mở sổ ngó tụi mình... hay chị bé chán em rồi...' },
        { who: 'swan', text: 'Đừng bắt đầu tụt mood vô cớ nữa. Cậu ấy chỉ đang bận ngoài đời thôi, tỷ lệ bị bỏ rơi hiện tại là 0%.' },
        { who: 'seal', text: 'Hoặc là đang bận ăn ngon ở đâu đó mà quên rủ tụi mình thôi, bình tĩnh đi thằng thỏ.', juicy: true }
      ],
      [
        { who: 'seal', text: 'Nói thật chứ ngồi canh tiến độ của chị ấy làm tui đói bụng quá, ước gì có cục cơm nắm cá hồi nóng hổi ở đây...' },
        { who: 'bunny', text: 'ĐÚNG ĐÓ!! CHỊ CHỦ ơi đi kiếm gì ăn ngon nạp năng lượng liền đi, bụng no mới có cú đập quyết định với đống bài vở được!!' },
        { who: 'swan', text: 'Hai người đừng lấy việc chăm sóc sức khỏe của cậu ấy làm cái cớ để bàn chuyện ăn uống nữa được không?', juicy: true }
      ],
      [
        { who: 'swan', text: 'Ghi nhận thống kê mới: Mức độ tập trung của cậu ấy hôm nay lên xuống thất thường gần bằng phong độ của Thỏ-san rồi đấy.' },
        { who: 'bunny', text: 'ỦA KHOAN?! Câu đó là đang khen em với chị ấy giống nhau hay mày đang đá xéo cả hai vậy Thiên Nga?!', juicy: true },
        { who: 'seal', text: 'Khỏi đoán, nhìn cái mặt tỉnh bơ của Thiên Nga là biết khịa cả đôi không chừa ai rồi đó hén.' }
      ],
      [
        { who: 'seal', text: 'Tui cá nửa khay đồ ăn ngon là 5 phút nữa chị ấy sẽ nhìn danh sách việc, gật gù tỏ vẻ suy tư... rồi đi pha nước uống hén!' },
        { who: 'swan', text: 'Một hành động mang tính nghi thức cao trước khi trì hoãn. Nếu cậu ấy thực sự làm xong trước thì Hải Cẩu tính sao?' },
        { who: 'seal', text: 'Thì tui im re 1 tiếng không khịa nữa, kèm tặng 'Chị' một cái vỗ tay bằng hai cái vây cụt này luôn hén!!', juicy: true }
      ],
      [
        { who: 'bunny', text: 'Ê Hải Cẩu, sao tui thấy độ lươn của mày lúc trốn việc giống hệt kiểu mấy đứa sinh đôi hay cãi lộn nhau vậy?' },
        { who: 'seal', text: 'Đừng có so tui với mấy đứa ồn ào tăng động nha. Tao là hệ điềm đạm, chỉ mở miệng khi cần bóc phốt chị yêu của tao thôi hén.' },
        { who: 'swan', text: 'Một đứa thì gào quá to, một đứa thì ăn nói quá tỉnh. Tôi đúng là phải gánh còng lưng cái sổ này cho cậu ấy.', juicy: true }
      ],
      [
        { who: 'swan', text: 'Nhắc nhẹ tiểu thư: Nếu đầu óc đang bị rối bởi quá nhiều đầu việc, cứ tách nhỏ ra xử lý từng bước một là ổn.' },
        { who: 'bunny',text: 'ĐÚNG RỒI!! Cứ nhắm đúng 1 việc mà phang tới bến đi chị ơii!! Xong phát là em nhảy tưng tưng ăn mừng liền!!' },
        { who: 'seal', text: 'Ừ làm gọn lẹ đi rồi đi ăn món gì ngon ngon tự thưởng, đừng để đói bụng tụt đường huyết nha cưng hén.' },
        { who: 'seal', text: 'Sẵn mua sashimi hạng thượng gia cho tui luôn nha hén.' }
      ],
      [
        { who: 'bunny', text: 'Tụi bây ơi, lỡ chị ấy đọc được hết mấy dòng tụi mình chọc quê nãy giờ thì có bị cắt khẩu phần không?!' },
        { who: 'swan', text: 'Xác suất cao là không, trừ khi cậu ấy lại hoảng lên rồi tự khai bằng cách thu hồi tin nhắn như mọi khi.' },
        { who: 'seal', text: 'Thu hồi cũng tốn công thôi, chị bé bấm nút "Đọc lén" soi sạch bách không sót một dấu phẩy nào đâu ha!', juicy: true }
      ],
      [
        { who: 'seal', text: 'Khung giờ này mà cậu ấy vẫn ngồi ngay ngắn trước màn hình thì chỉ có 2 khả năng: đang cày cực cháy, hoặc đang... ngồi đơ ngắm giao diện.' },
        { who: 'bunny', text: 'Nếu đang cày cực cháy thì HEY HEY HEY CỐ LÊN CHỊ BÉ OWII!! Còn nếu đang đơ thì qua tab Gấp Giấy bốc quẻ liền đi!!' },
        { who: 'swan', text: 'Dù là trường hợp nào, cũng nhớ chớp mắt, thẳng lưng và uống một ngụm nước ấm nhé cục cưng.' }
      ]
    ];

    var pool = contextPacks.length > 0 && Math.random() < 0.62 ? contextPacks : freePacks;
    var pickIdx = Math.floor(Math.random() * pool.length);
    if (pool === freePacks && pickIdx === lastAutoTopicIdx && pool.length > 1) {
      pickIdx = (pickIdx + 1) % pool.length;
    }
    if (pool === freePacks) lastAutoTopicIdx = pickIdx;
    return pool[pickIdx];
  }

  function generateSmartMascotReply(userText) {
    var low = String(userText || '').toLowerCase();
    if (/câm|im|láo|hỗn|chó|đánh|đập|cắt cơm|đuổi|khịa|nói xấu|to gan/.test(low)) {
      return [
        { who: 'bunny', text: 'Á á em xin lỗi đại ca!! Là do Hải Cẩu xúi em nói chứ bình thường em ngoan hiền số 1 luôn á!' },
        { who: 'seal', text: 'Ê đừng đổ thừa nha! Chủ sổ nóng tính quá, hạ hỏa chút rồi tụi em ngoan liền (được 20 phút)!' }
      ];
    }
    if (/mệt|đuối|oải|chán|áp lực|stress|buồn|khóc|nản|ngợp/.test(low)) {
      return [
        { who: 'swan', text: 'Thôi nghiêm túc nè: Hôm nay bạn gồng đủ rồi đó. Dừng tay lại, thả lỏng vai và thở sâu một hơi đi.' },
        { who: 'seal', text: 'Ôm chủ sổ một cái thật bự! Qua Trạm Trà làm tách trà ấm hít thở 4-4-4 với tụi em nha, không ai trách bạn hết.' }
      ];
    }
    if (/đói|ăn|trà sữa|matcha|cà phê|cafe|khát|mì|gà/.test(low)) {
      return [
        { who: 'seal', text: 'Nghe tới đồ ăn là tai em dựng đứng liền! Đi nạp năng lượng ngay đi chủ sổ, bụng rỗng sao gánh nổi deadline!' },
        { who: 'bunny', text: 'Nhớ cho em ké một miếng tinh thần nha, ăn ngon rồi tinh thần mới lên hương được!' }
      ];
    }
    if (/xong|hoàn thành|hết rồi|tick|mới làm|đỉnh|giỏi/.test(low)) {
      return [
        { who: 'swan', text: 'Ôi chao, phải rút lại lời cà khịa rồi! Một tràng pháo tay quý tộc cho màn chốt hạ cực mượt này!' },
        { who: 'bunny', text: 'Giỏi xuất sắc luôn chủ sổ ơi! Mau qua tab Hóa Đơn in liền tờ biên lai nhân phẩm ăn mừng đi!' }
      ];
    }
    if (/ngủ|khuya|buồn ngủ|nằm|mắt díp/.test(low)) {
      return [
        { who: 'swan', text: 'Duyệt lệnh đi ngủ ngay lập tức! Tắt màn hình, đặt điện thoại úp xuống và ngủ thật sâu nhé chủ sổ.' },
        { who: 'bunny', text: 'Chúc chủ sổ mơ toàn giấc mơ êm dịu, sáng mai dậy tụi em lại cà khịa tiếp cho tỉnh táo!' }
      ];
    }
    if (/thương|yêu|cưng|dễ thương|cute|xinh/.test(low)) {
      return [
        { who: 'bunny', text: 'Ủa khen bất ngờ vậy làm hai cái tai em đỏ ửng hết trơn rồi nè! Tụi em cũng thương chủ sổ nhất quả đất!' },
        { who: 'seal', text: 'Khỏi nịnh nha chủ sổ... nhưng mà em thích nghe nữa, khen thêm câu nữa đi!' }
      ];
    }
    if (/chào|hello|hi|ê|ơi|alo/.test(low)) {
      return [
        { who: 'bunny', text: 'Dạ có mặt liền thưa chủ sổ! Tụi em vừa mới... à không, tụi em đang ngồi chờ lệnh rất nghiêm túc nè!' },
        { who: 'seal', text: 'Có chuyện gì kể tụi em hóng với, hay lại sắp giao kèo làm việc nào đây?' }
      ];
    }
    if (/\?/.test(low)) {
      return [
        { who: 'swan', text: 'Câu hỏi hay đấy! Theo kinh nghiệm quý tộc của ta: Cứ chọn phương án nào làm bạn nhẹ đầu nhất mà triển.' },
        { who: 'seal', text: 'Còn phân vân quá thì qua tab Gấp Giấy bốc đại một quẻ cho vũ trụ quyết giùm luôn!' }
      ];
    }
    var snarkyReplies = [
      [
        { who: 'bunny', text: 'Ghi nhận vào biên bản hội đồng rồi nha! Mà nói xong nhớ làm thiệt đó không 20 phút nữa tụi em khịa tiếp à.' }
      ],
      [
        { who: 'seal', text: 'Nghe cũng có lý đó sư phụ, nhưng cho em hỏi nhẹ: câu này có giúp tick thêm ô nào hôm nay chưa?' },
        { who: 'swan', text: 'Hải Cẩu trật tự! Chủ sổ nói gì cũng đúng hết (ít nhất là lúc chủ sổ đang đọc màn hình này).' }
      ],
      [
        { who: 'swan', text: 'Thần thái ổn áp đó chủ sổ. Cứ giữ nhịp nhẹ nhàng mà chắc chắn, tụi này vẫn ngồi đây canh chừng từng bước!' }
      ],
      [
        { who: 'bunny', text: 'Haha duyệt luôn! Có gì bức xúc cứ xả hết vào nhóm chat này, hội linh vật nghe hết (rồi lát đem ra tám tiếp).' }
      ]
    ];
    return pickOne(snarkyReplies);
  }

  function ensureDailyChat() {
    var today = formatDateKeySafe(new Date());
    if (!Array.isArray(soul.chatLog)) soul.chatLog = [];
    if (soul.chatLog.length === 0) {
      soul.chatLastDay = today;
      soul.autoChatLastTs = Date.now();
      pushChatEntries(buildSnarkyGossipPack(), Date.now());
      soul.chatUnread = Math.max(1, soul.chatUnread || 0);
      saveSoulData();
    } else if (soul.chatLastDay !== today) {
      // Sang ngày mới: giữ nguyên lịch sử cũ, chỉ chèn thêm một đợt 8 chuyện sáng sớm mới!
      soul.chatLastDay = today;
      soul.autoChatLastTs = Date.now();
      pushChatEntries(buildSnarkyGossipPack(), Date.now());
      soul.chatUnread = (soul.chatUnread || 0) + 1;
      saveSoulData();
    }
  }

  /* Tự động hóa 20 phút 1 đợt tám chuyện (kể cả tự bù mượt nếu người dùng vừa quay lại app) */
  function checkAndRunAutoChat(forceNow) {
    ensureDailyChat();
    var nowTs = Date.now();
    var lastTs = Number(soul.autoChatLastTs) || nowTs;
    var elapsed = nowTs - lastTs;
    var runs = 0;

    if (forceNow) {
      runs = 1;
    } else if (elapsed >= AUTO_CHAT_INTERVAL_MS) {
      // Tối đa bù 3 đợt liên tiếp nếu rời app lâu để không spam quá dày
      runs = Math.min(3, Math.floor(elapsed / AUTO_CHAT_INTERVAL_MS));
    }
    if (runs <= 0) return false;

    for (var i = 0; i < runs; i++) {
      var stamp = forceNow
        ? nowTs
        : (nowTs - (runs - 1 - i) * AUTO_CHAT_INTERVAL_MS);
      pushChatEntries(buildSnarkyGossipPack(), stamp);
    }

    soul.autoChatLastTs = nowTs;
    var viewingChatNow = isModalOpen && activeTab === 'chat';
    if (!viewingChatNow) {
      soul.chatUnread = Math.min(99, (soul.chatUnread || 0) + runs);
    }
    saveSoulData();
    updateDockBadge();

    if (viewingChatNow) {
      var body = document.getElementById('soulBody');
      if (body) renderChatMessages(body, true);
      playSoulSfx('chat');
    }
    return true;
  }

  function getNextAutoChatLabel() {
    var lastTs = Number(soul.autoChatLastTs) || Date.now();
    var remainMs = Math.max(0, AUTO_CHAT_INTERVAL_MS - (Date.now() - lastTs));
    var mins = Math.max(1, Math.ceil(remainMs / 60000));
    return '⏱️ Tự 8 chuyện sau ~' + mins + ' phút (chu kỳ 20p)';
  }

  function updateChatCountdownUi() {
    var el = document.getElementById('soulChatCountdown');
    if (el) el.textContent = getNextAutoChatLabel();
  }

  /* --------------------------------------------------------------------------
     8. #2 NHẬT BÁO INKDAY WEEKLY (ĐỒNG BỘ VẼ TAY & PIXEL 8-BIT)
     -------------------------------------------------------------------------- */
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
      moods.push({
        label: d.getDate() + '/' + (d.getMonth() + 1),
        weather: w,
        done: dayT.filter(function (x) { return x.done; }).length
      });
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
      joysCount: (soul.littleJoys || []).length,
      teaCups: (soul.teaStats && soul.teaStats.totalCups) || 0,
      moods: moods
    };
  }

  function wrapCanvasText(g, text, x, y, maxW, lineH, maxLines) {
    var paragraphs = String(text || '').split('\n');
    var lines = 0;
    for (var p = 0; p < paragraphs.length; p++) {
      var words = paragraphs[p].split(' ');
      var line = '';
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
      if (line) {
        lines++;
        if (maxLines && lines > maxLines) return y;
        g.fillText(line, x, y);
        y += lineH;
      }
    }
    return y;
  }

  function renderTabloidCanvas(canvas) {
    if (!canvas) return;
    var w = 680;
    var h = 940;
    var g = setupHiDPICanvas(canvas, w, h, 2);
    if (!g) return;
    var px = isPixelMode();
    var fontTitle = px ? 'monospace' : 'Georgia, serif';
    var fontBody = px ? 'monospace' : 'sans-serif';

    var stats = computeWeeklyStats();
    var today = new Date();
    var issueNo = Math.max(1, Math.floor((today.getTime() - new Date(2026, 0, 1).getTime()) / (7 * 86400000)));

    drawPaperTexture(g, w, h, '#F7F0DF');

    sketchRoundRect(g, 18, 18, w - 36, h - 36, 8, null, INK_DARK, 3.4, 11);
    sketchRoundRect(g, 26, 26, w - 52, h - 52, 5, null, INK_DARK, 1.5, 12);

    drawSparkleDoodle(g, 52, 58, 9, '#F59E0B');
    drawSparkleDoodle(g, w - 52, 58, 9, '#EC2B7A');

    g.fillStyle = INK_DARK;
    g.font = '900 ' + (px ? '36px ' : '42px ') + fontTitle;
    g.textAlign = 'center';
    g.fillText('NHẬT BÁO INKDAY', w / 2, 78);

    inkSetPen(g, INK_DARK, 2.8);
    sketchLine(g, 38, 92, w - 38, 92, 21, 0.7);
    g.font = 'bold 13px ' + fontBody;
    g.textAlign = 'left';
    g.fillText('ẤN BẢN ĐẶC BIỆT #' + issueNo, 42, 114);
    g.textAlign = 'center';
    g.fillText('TUẦN LỄ ' + formatVnDate(formatDateKeySafe(today)), w / 2, 114);
    g.textAlign = 'right';
    g.fillText('KHO BÁU: ' + stats.coins + ' XU', w - 42, 114);
    inkSetPen(g, INK_DARK, 1.8);
    sketchLine(g, 38, 124, w - 38, 124, 22, 0.7);

    var headlines = [
      stats.done7 >= 5
        ? ('CHẤN ĐỘNG: CHỦ SỔ QUÉT GỌN ' + stats.done7 + ' ĐẦU VIỆC TRONG 7 NGÀY — HỘI LINH VẬT NGẢ MŨ!')
        : ('TIN ẤM LÒNG: CHỦ SỔ BỀN BỈ ĐI QUA TUẦN MỚI VỚI ' + stats.coins + ' XU & TRÁI TIM KIÊN TRÌ!'),
      'TIÊU ĐIỂM TUẦN: HỆ "' + stats.topTag.toUpperCase() + '" CHIẾM SÓNG SỔ TAY — PHÓNG VIÊN THỎ ĐƯA TIN NÓNG!',
      stats.postponed7 > 0
        ? ('GÓC THẬT THÀ: CÓ ' + stats.postponed7 + ' NHỊP NGHỈ LẤY ĐÀ NHƯNG VẪN GIỮ LỬA CHUỖI ' + stats.streak + ' NGÀY!')
        : ('KỶ LỤC ÊM ĐỀM: TUẦN LỄ KHÔNG TRÌ HOÃN — HẢI CẨU PUDDING XIN CHỮ KÝ TẬN BÀN!')
    ];
    var hl = headlines[tabloidVariant % headlines.length];

    sketchRoundRect(g, 40, 138, 160, 27, 6, '#DC2626', INK_DARK, 2, 33, 'rgba(250,204,21,0.45)');
    g.fillStyle = '#FEF08A';
    g.font = 'bold 12px ' + fontBody;
    g.textAlign = 'center';
    g.fillText('★ TIN TRANG NHẤT', 120, 156);

    g.fillStyle = INK_DARK;
    g.font = '900 ' + (px ? '21px ' : '24px ') + fontTitle;
    g.textAlign = 'left';
    var nextY = wrapCanvasText(g, hl, 42, 198, w - 84, 32, 3);

    var boxY = Math.max(nextY + 4, 276);
    sketchRoundRect(g, 40, boxY, 326, 222, 12, '#FFFDF7', INK_DARK, 2.4, 40, 'rgba(236,43,122,0.12)');

    g.save();
    g.beginPath();
    g.rect(44, boxY + 4, 318, 186);
    g.clip();
    if (px) {
      g.fillStyle = '#BAE6FD';
      g.fillRect(44, boxY + 4, 318, 92);
      g.fillStyle = '#FEF9C3';
      g.fillRect(44, boxY + 96, 318, 44);
      // Mây khối pixel 8-bit
      g.fillStyle = '#FFFFFF';
      g.fillRect(80, boxY + 34, 48, 14);
      g.fillRect(90, boxY + 26, 28, 8);
      // Thảm cỏ pixel bậc thang
      g.fillStyle = '#A3E635';
      g.fillRect(44, boxY + 132, 318, 58);
      g.fillStyle = '#65A30D';
      g.fillRect(44, boxY + 130, 318, 4);
    } else {
      var skyG = g.createLinearGradient(44, boxY + 4, 44, boxY + 135);
      skyG.addColorStop(0, '#E0F2FE');
      skyG.addColorStop(1, '#FEF9C3');
      g.fillStyle = skyG;
      g.fillRect(44, boxY + 4, 318, 140);

      inkSetPen(g, INK_DARK, 1.8, '#FFFFFF');
      g.beginPath();
      g.arc(94, boxY + 42, 13, Math.PI * 0.8, Math.PI * 1.95);
      g.arc(112, boxY + 37, 17, Math.PI * 1.05, Math.PI * 1.95);
      g.arc(130, boxY + 43, 12, Math.PI * 1.2, Math.PI * 0.2);
      g.closePath();
      g.fill();
      g.stroke();

      g.fillStyle = '#D9F99D';
      g.strokeStyle = INK_DARK;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(44, boxY + 190);
      g.lineTo(44, boxY + 132);
      g.quadraticCurveTo(200, boxY + 112, 362, boxY + 134);
      g.lineTo(362, boxY + 190);
      g.closePath();
      g.fill();
      g.stroke();
    }

    drawExclusiveMascot(g, 'swan', 322, boxY + 124, 0.62, 'happy');
    drawExclusiveMascot(g, 'bunny', 120, boxY + 138, 0.9, 'reporter');
    drawExclusiveMascot(g, 'seal', 246, boxY + 142, 0.88, 'interview');
    drawSparkleDoodle(g, 184, boxY + 76, 7, '#EC2B7A');
    drawHeartDoodle(g, 286, boxY + 72, 6.5, '#FB7185');
    g.restore();

    g.fillStyle = INK_DARK;
    g.font = 'italic 11.4px ' + fontBody;
    g.textAlign = 'left';
    g.fillText(px ? 'Minh họa 8-bit: Phóng viên Thỏ Mochi tác nghiệp.' : 'Minh họa vẽ tay: Phóng viên Thỏ Mochi tác nghiệp.', 50, boxY + 210);

    sketchRoundRect(g, 380, boxY, 258, 222, 12, '#FFF9EB', INK_DARK, 2.1, 49);
    g.fillStyle = INK_DARK;
    g.font = 'bold 15px ' + fontTitle;
    g.fillText('GÓC GHI NHẬN TÂM HỒN', 394, boxY + 26);
    inkSetPen(g, '#EC2B7A', 2);
    sketchLine(g, 394, boxY + 34, 622, boxY + 34, 51, 0.5);

    g.fillStyle = '#374151';
    g.font = '13px ' + fontBody;
    var quoteTxt = stats.done7 > 0
      ? ('"Tuần qua chủ sổ đã hoàn thành ' + stats.done7 + ' việc, giữ chuỗi ' + stats.streak + ' ngày và góp nhặt từng niềm vui nhỏ thật đáng tự hào!"')
      : ('"Một tuần lắng lại để hít thở và nạp năng lượng. Tờ báo tuần này vinh danh sự dịu dàng bạn dành cho chính mình!"');
    wrapCanvasText(g, quoteTxt, 394, boxY + 56, 230, 20, 4);

    g.font = 'bold 12.5px ' + fontBody;
    g.fillStyle = '#9F1239';
    g.fillText('✦ Chuỗi bền bỉ: ' + stats.streak + ' ngày', 394, boxY + 150);
    g.fillStyle = '#065F46';
    g.fillText('✦ Mảng nổi bật: ' + stats.topTag, 394, boxY + 172);
    g.fillStyle = '#7C2D12';
    g.fillText('✦ Ký ức & Trà ấm: ' + (stats.joysCount + stats.teaCups) + ' khoảnh khắc', 394, boxY + 194);

    var chartY = boxY + 248;
    g.fillStyle = INK_DARK;
    g.font = 'bold 15px ' + fontTitle;
    g.textAlign = 'left';
    g.fillText('NHỊP ĐIỆU NĂNG SUẤT & BẦU TRỜI TÂM TRẠNG 7 NGÀY', 42, chartY);
    inkSetPen(g, INK_DARK, 2);
    sketchLine(g, 42, chartY + 8, w - 42, chartY + 8, 62, 0.6);

    var maxDone = 1;
    stats.moods.forEach(function (m) { if (m.done > maxDone) maxDone = m.done; });
    var colW = (w - 96) / 7;
    stats.moods.forEach(function (m, idx) {
      var cx = 48 + idx * colW + colW / 2;
      var barH = Math.max(14, Math.round((m.done / maxDone) * 62));
      var fillC = idx === 6 ? '#F472B6' : (m.done > 0 ? '#FBBF24' : '#E5E7EB');
      sketchRoundRect(g, cx - 18, chartY + 124 - barH, 36, barH, 6, fillC, INK_DARK, 2, 70 + idx, 'rgba(53,35,51,0.12)');
      g.fillStyle = INK_DARK;
      g.font = 'bold 12px ' + fontBody;
      g.textAlign = 'center';
      g.fillText(String(m.done), cx, chartY + 117 - barH);
      g.font = '13px sans-serif';
      g.fillText(m.weather, cx, chartY + 29);
      g.font = 'bold 11.5px ' + fontBody;
      g.fillText(m.label, cx, chartY + 143);
    });

    var adY = chartY + 166;
    sketchRoundRect(g, 40, adY, w - 80, 96, 12, '#FEF3C7', INK_DARK, 2.1, 90, 'rgba(245,158,11,0.2)');
    var ads = [
      'TIN NHẮN NHỎ: Cần đổi 1 chút lo âu lấy 1 tách trà hoa cúc ấm tại Trạm Trà Tĩnh Tâm. Miễn phí hoàn toàn cho chủ sổ InkDay!',
      'RAO VẶT DỄ THƯƠNG: Hộp Thư Thời Gian đang mở cửa — hãy gửi 1 lá thư đóng dấu sáp cho chính bạn của tháng sau nhé!',
      'GÓC NHẮC NHỞ: Đừng quên ghé Hội Nói Xấu xem 3 bé linh vật vừa bóc phốt chuyện gì trong 20 phút vừa qua!'
    ];
    g.fillStyle = '#B45309';
    g.font = 'bold 13px ' + fontBody;
    g.textAlign = 'left';
    g.fillText('✿ GÓC RAO VẶT DỊU DÀNG CUỐI TRANG', 58, adY + 27);
    g.fillStyle = INK_DARK;
    g.font = '13.5px ' + fontBody;
    wrapCanvasText(g, ads[tabloidVariant % ads.length], 58, adY + 50, w - 116, 21, 2);

    g.font = 'bold 11px ' + fontBody;
    g.fillStyle = '#6B7280';
    g.textAlign = 'center';
    g.fillText('INKDAY HANDCRAFTED PRESS • ẤN BẢN LƯU GIỮ HÀNH TRÌNH CỦA RIÊNG BẠN', w / 2, h - 36);
  }

  /* --------------------------------------------------------------------------
     9. #3 MÁY IN HÓA ĐƠN NHÂN PHẨM
     -------------------------------------------------------------------------- */
  function buildTodayReceiptData() {
    var st = getHostState();
    var today = getSelectedDateSafe();
    var tasks = Array.isArray(st.tasks) ? st.tasks : [];
    var todayTasks = tasks.filter(function (t) { return t && t.date === today; });
    var doneList = todayTasks.filter(function (t) { return t.done; });
    var pendingList = todayTasks.filter(function (t) { return !t.done; });
    var weather = (st.weatherByDate && st.weatherByDate[today]) || '✨';
    var energy = (st.energyByDate && typeof st.energyByDate[today] === 'number') ? st.energyByDate[today] : 3;
    var todayJoys = (soul.littleJoys || []).filter(function (j) { return j && j.date === today; });

    var items = [];
    var totalXu = 0;
    doneList.forEach(function (t) {
      var reward = t.diff === 'boss' ? 50 : (t.diff === 'hard' ? 25 : 10);
      totalXu += reward;
      items.push({ name: '1x ' + (t.title || 'Hoàn thành việc'), val: '+' + reward + ' xu' });
    });
    if (doneList.length === 0) {
      items.push({ name: '1x Sống sót qua ngày & hít thở', val: '+10 bình yên' });
    }
    if (todayJoys.length > 0) {
      totalXu += todayJoys.length * 5;
      items.push({ name: todayJoys.length + 'x Điều nhỏ bé biết ơn', val: '+' + (todayJoys.length * 5) + ' xu ấm' });
    }
    if (pendingList.length > 0) {
      items.push({ name: pendingList.length + 'x Việc để dành thong thả gỡ', val: 'ĐỂ MAI' });
    }
    items.push({ name: 'Thời tiết tâm hồn (' + weather + ')', val: 'Pin ' + energy + '/3' });
    items.push({ name: 'Voucher Nghỉ Ngơi Không Áy Náy', val: 'MIỄN PHÍ' });

    var cashierNote = doneList.length >= 3
      ? 'Thu ngân Hải Cẩu: "Khách VIP chăm chỉ tuyệt vời! Tặng kèm 100 điểm tự hào!"'
      : (pendingList.length > 0
        ? 'Thu ngân Hải Cẩu: "Làm được tới đâu hay tới đó nha, tối nhớ nghỉ sớm sạc pin!"'
        : 'Thu ngân Hải Cẩu: "Một ngày thật nhẹ nhàng êm ả, hẹn gặp lại chủ sổ ngày mai!"');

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
    var w = 440;
    var h = 390 + rc.items.length * 28;
    var g = setupHiDPICanvas(c, w, h, 2);
    var pxMode = isPixelMode();

    g.fillStyle = '#FCE7F3';
    g.fillRect(0, 0, w, h);

    var rx = 22, ry = 20, rw = w - 44, rh = h - 40;
    g.fillStyle = 'rgba(53,35,51,0.16)';
    g.fillRect(rx + 6, ry + 6, rw, rh);

    if (pxMode) {
      sketchRoundRect(g, rx, ry, rw, rh, 0, '#FFFDF7', '#221A26', 3, 91);
    } else {
      g.fillStyle = '#FFFDF7';
      g.strokeStyle = INK_DARK;
      g.lineWidth = 2.3;
      g.beginPath();
      g.moveTo(rx, ry + 8);
      var teeth = 18;
      var tw = rw / teeth;
      for (var t = 0; t < teeth; t++) {
        g.lineTo(rx + t * tw + tw * 0.5, ry);
        g.lineTo(rx + (t + 1) * tw, ry + 8);
      }
      g.lineTo(rx + rw, ry + rh - 8);
      for (var b = teeth; b > 0; b--) {
        g.lineTo(rx + b * tw - tw * 0.5, ry + rh);
        g.lineTo(rx + (b - 1) * tw, ry + rh - 8);
      }
      g.closePath();
      g.fill();
      g.stroke();
    }

    drawExclusiveMascot(g, 'seal', w / 2, ry + 58, 0.78, 'cashier');

    g.fillStyle = INK_DARK;
    g.font = 'bold 20px monospace';
    g.textAlign = 'center';
    g.fillText('★ INKDAY SOUL MART ★', w / 2, ry + 114);
    g.font = '12.5px monospace';
    g.fillText('BIÊN LAI NHÂN PHẨM • ' + formatVnDate(rc.date), w / 2, ry + 134);

    inkSetPen(g, '#6B7280', 1.6);
    g.setLineDash([5, 4]);
    g.beginPath(); g.moveTo(rx + 18, ry + 148); g.lineTo(rx + rw - 18, ry + 148); g.stroke();
    g.setLineDash([]);

    var y = ry + 174;
    g.font = '13px monospace';
    rc.items.forEach(function (it) {
      var label = it.name.length > 27 ? it.name.slice(0, 26) + '…' : it.name;
      g.fillStyle = '#1F2937';
      g.textAlign = 'left';
      g.fillText(label, rx + 20, y);
      g.fillStyle = '#9F1239';
      g.font = 'bold 13px monospace';
      g.textAlign = 'right';
      g.fillText(it.val, rx + rw - 20, y);
      g.font = '13px monospace';
      y += 28;
    });

    g.setLineDash([5, 4]);
    g.beginPath(); g.moveTo(rx + 18, y - 8); g.lineTo(rx + rw - 18, y - 8); g.stroke();
    g.setLineDash([]);

    g.fillStyle = INK_DARK;
    g.font = 'bold 16px monospace';
    g.textAlign = 'left';
    g.fillText('TỔNG THU HOẠCH:', rx + 20, y + 18);
    g.fillStyle = '#EC2B7A';
    g.textAlign = 'right';
    g.fillText('+' + rc.totalXu + ' XU', rx + rw - 20, y + 18);

    g.fillStyle = '#374151';
    g.font = 'italic 12.8px ' + (pxMode ? 'monospace' : 'sans-serif');
    g.textAlign = 'left';
    wrapCanvasText(g, rc.cashierNote, rx + 20, y + 46, rw - 40, 19, 3);

    var bx = 98;
    var by = h - 78;
    for (var bi = 0; bi < 44; bi++) {
      var bw = (bi * 7 + rc.doneCount) % 3 === 0 ? 4 : 2;
      g.fillStyle = INK_DARK;
      g.fillRect(bx, by, bw, 30);
      bx += bw + ((bi % 2) ? 3 : 2);
      if (bx > w - 98) break;
    }
    return c;
  }

  /* --------------------------------------------------------------------------
     10. #4 BÚT DẠ QUANG TÔ LỊCH (ĐÃ VÁ DOUBLE-FIRE & KHÔNG CƯỚP PHÍM 1–6)
     -------------------------------------------------------------------------- */
  var HL_COLORS = [
    { id: 'pink',     label: 'Hồng Sakura (Phím 1)',    hex: '#F9A8D4' },
    { id: 'mint',     label: 'Xanh Matcha (Phím 2)',    hex: '#6EE7B7' },
    { id: 'yellow',   label: 'Vàng Nắng (Phím 3)',      hex: '#FDE047' },
    { id: 'lavender', label: 'Tím Khoai Môn (Phím 4)',  hex: '#C4B5FD' },
    { id: 'sky',      label: 'Xanh Mây (Phím 5)',       hex: '#7DD3FC' },
    { id: 'erase',    label: 'Tẩy nét (Phím 6)',        hex: '#FFFFFF' }
  ];
  var activeHlColor = 'pink';
  var isDirectPaintMode = false;
  var isBrushDragging = false;
  var lastPaintedCellKey = '';

  function resolveCalCellDateKey(cell, ym) {
    if (!cell || cell.classList.contains('empty') || cell.classList.contains('other-month')) {
      if (cell) cell.removeAttribute('data-soul-date');
      return '';
    }
    var nativeDate = cell.getAttribute('data-date');
    if (nativeDate) return nativeDate;

    var info = ym || getHostViewYearMonth();
    var numEl = cell.querySelector('.day-num, .cal-day-num, .date-num');
    var rawTxt = numEl ? numEl.textContent : (cell.textContent || '');
    var numMatch = rawTxt.trim().match(/^(\d{1,2})\b/);
    if (numMatch) {
      var dayNum = parseInt(numMatch[1], 10);
      if (dayNum >= 1 && dayNum <= 31) {
        var computed = info.year + '-' + pad2(info.month + 1) + '-' + pad2(dayNum);
        cell.setAttribute('data-soul-date', computed);
        return computed;
      }
    }
    cell.removeAttribute('data-soul-date');
    return '';
  }

  function applyCalendarHighlights() {
    var cells = document.querySelectorAll('.cal-cell');
    if (!cells.length) return;
    var ym = getHostViewYearMonth();
    cells.forEach(function (cell) {
      cell.classList.remove('soul-hl-pink', 'soul-hl-mint', 'soul-hl-yellow', 'soul-hl-lavender', 'soul-hl-sky');
      var dateKey = resolveCalCellDateKey(cell, ym);
      if (dateKey && soul.highlights[dateKey]) {
        cell.classList.add('soul-hl-' + soul.highlights[dateKey]);
      }
    });
  }

  function paintSingleCalendarCell(cell) {
    if (!cell || cell.classList.contains('empty') || cell.classList.contains('other-month')) return false;
    var dk = resolveCalCellDateKey(cell);
    if (!dk || dk === lastPaintedCellKey) return false;
    lastPaintedCellKey = dk;
    if (activeHlColor === 'erase') delete soul.highlights[dk];
    else soul.highlights[dk] = activeHlColor;
    saveSoulData();
    applyCalendarHighlights();
    safePlaySound('tap');
    safeVibrate(8);
    return true;
  }

  function setDirectPaintMode(on) {
    isDirectPaintMode = Boolean(on);
    isBrushDragging = false;
    lastPaintedCellKey = '';
    if (document.body) document.body.classList.toggle('soul-painting-active', isDirectPaintMode);
    renderPaintBar();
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
      '<span>🖍️ Chạm / Quẹt ô lịch:</span>' +
      HL_COLORS.map(function (c) {
        return '<button type="button" class="soul-swatch ' + (activeHlColor === c.id ? 'active' : '') + '" data-sp-col="' + c.id + '" style="background:' + c.hex + ';" title="' + escHtml(c.label) + '">' + (c.id === 'erase' ? '✕' : '') + '</button>';
      }).join('') +
      '<button type="button" class="soul-btn primary" id="soulDonePaint" style="padding:4px 11px;min-height:30px;font-size:11.5px;">Xong</button>';

    bar.querySelectorAll('[data-sp-col]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeHlColor = b.getAttribute('data-sp-col');
        safePlaySound('tap');
        renderPaintBar();
      });
    });
    bar.querySelector('#soulDonePaint').addEventListener('click', function () {
      setDirectPaintMode(false);
      safeToast('✨ Đã lưu màu dạ quang trên lịch tháng!');
    });
  }

  document.addEventListener('pointerdown', function (e) {
    if (!isDirectPaintMode) return;
    if (closestSafe(e.target, '#soulPaintBar')) return;
    var cell = closestSafe(e.target, '.cal-cell');
    if (cell && !cell.classList.contains('empty') && !cell.classList.contains('other-month')) {
      isBrushDragging = true;
      lastPaintedCellKey = '';
      paintSingleCalendarCell(cell);
      e.preventDefault();
    }
  }, true);

  document.addEventListener('pointermove', function (e) {
    if (!isDirectPaintMode || !isBrushDragging) return;
    var target = document.elementFromPoint(e.clientX, e.clientY);
    var cell = closestSafe(target, '.cal-cell');
    if (cell) paintSingleCalendarCell(cell);
  }, true);

  document.addEventListener('pointerup', function () {
    isBrushDragging = false;
    lastPaintedCellKey = '';
  }, true);

  // VÁ DOUBLE-FIRE: chỉ chặn click của host calendar, không tô lại lần 2
  document.addEventListener('click', function (e) {
    if (!isDirectPaintMode) return;
    if (closestSafe(e.target, '#soulPaintBar')) return;
    var cell = closestSafe(e.target, '.cal-cell');
    if (cell) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  /* --------------------------------------------------------------------------
     11. #5 GẤP GIẤY ĐÔNG - TÂY - NAM - BẮC (PIXEL SYNC + FOCUS TIMER AN TOÀN)
     -------------------------------------------------------------------------- */
  var origamiState = {
    mode: 'task',
    phase: 'idle',
    foldStep: 0,
    foldTarget: 0,
    animProgress: 0,
    rafId: null,
    focusTimerId: null,
    focusEndTs: 0,
    resultText: '',
    resultSub: ''
  };

  var REWARD_POOL = [
    'Nghỉ 10 phút pha một tách Uji Matcha hoặc cacao ấm 🍵',
    'Đứng dậy vươn vai, xoay cổ nhẹ và nhìn ra cửa sổ xa 2 phút 🌿',
    'Bật bài nhạc yêu thích nhất, nhắm mắt thưởng thức trọn giai điệu 🎧',
    'Tự thưởng một món ăn vặt nhỏ hoặc trái cây tươi mát 🍓',
    'Ghé Tủ Đồ phối một chiếc nơ/áo thật xinh cho bé linh vật 🎀',
    'Viết 1 dòng điều nhỏ bé dễ thương hôm nay vào Hộp Thư Tâm Hồn 💌'
  ];

  var HEAL_QUOTE_POOL = [
    'Bạn không cần phải nở hoa cùng lúc với tất cả mọi người. Cứ lớn lên theo mùa của riêng mình nhé 🌷',
    'Một ngày đi chậm không xóa sạch những cố gắng trước đó của bạn đâu. Thở phào một nhịp nào ✨',
    'Làm 5 phút thôi cũng đã giỏi hơn 0 phút rất nhiều rồi. Tụi mình đi từng bước nhỏ xíu nha 🐾',
    'Trái tim bạn cũng cần được sạc pin giống như điện thoại vậy. Hãy dịu dàng với bản thân tối nay nhé 🌙',
    'Không sao cả nếu hôm nay chưa hoàn hảo — sự hiện diện và kiên trì của bạn đã là điều quý giá rồi 💛'
  ];

  function clearOrigamiAnim() {
    if (origamiState.rafId) {
      window.cancelAnimationFrame(origamiState.rafId);
      origamiState.rafId = null;
    }
  }

  function clearFocusStarterTimer() {
    if (origamiState.focusTimerId) {
      clearInterval(origamiState.focusTimerId);
      origamiState.focusTimerId = null;
    }
    origamiState.focusEndTs = 0;
  }

  function syncFocusTimerDisplay() {
    var disp = document.getElementById('soul5MinDisplay');
    var stopBtn = document.getElementById('soulStop5MinBtn');
    if (origamiState.focusEndTs <= 0) {
      if (stopBtn) stopBtn.style.display = 'none';
      return;
    }
    var leftSec = Math.max(0, Math.ceil((origamiState.focusEndTs - Date.now()) / 1000));
    if (leftSec <= 0) {
      clearFocusStarterTimer();
      playSoulSfx('unseal');
      safeVibrate([20, 30, 20]);
      safeToast('🎉 Tuyệt vời! Bạn đã vượt qua 5 phút khởi động khó nhất rồi đó!');
      if (disp) disp.textContent = '🎉 Hoàn thành 5 phút khởi động xuất sắc!';
      if (stopBtn) stopBtn.style.display = 'none';
      return;
    }
    if (disp) {
      disp.textContent = '⏳ Đang đồng hành 5 phút đầu: ' + pad2(Math.floor(leftSec / 60)) + ':' + pad2(leftSec % 60) + ' — Cố lên chủ sổ ơi!';
    }
    if (stopBtn) stopBtn.style.display = 'inline-flex';
  }

  function startFocusStarter5Min() {
    clearFocusStarterTimer();
    origamiState.focusEndTs = Date.now() + 300000;
    playSoulSfx('chime');
    syncFocusTimerDisplay();
    origamiState.focusTimerId = setInterval(syncFocusTimerDisplay, 500);
  }

  function drawOrigamiCanvas(canvas) {
    if (!canvas) return;
    var w = 290;
    var h = 240;
    var g = setupHiDPICanvas(canvas, w, h, 2);
    if (!g) return;
    var px = isPixelMode();

    drawPaperTexture(g, w, h, '#FFFDF7');
    var cx = w * 0.5;
    var cy = h * 0.5;

    var pulse = Math.sin(origamiState.animProgress * Math.PI);
    var isH = (origamiState.foldStep % 2 === 1);
    var spreadX = (origamiState.phase === 'folding' && isH) ? Math.round(20 * pulse) : 0;
    var spreadY = (origamiState.phase === 'folding' && !isH) ? Math.round(20 * pulse) : 0;
    var openScale = origamiState.phase === 'open' ? 1.09 : 1;

    g.save();
    g.translate(cx, cy);
    g.scale(openScale, openScale);

    var flaps = [
      { sx: -1, sy: -1, dx: -44 - spreadX, dy: -44 - spreadY, col: '#FBCFE8', lbl: 'ĐÔNG', icon: 'sun' },
      { sx:  1, sy: -1, dx:  44 + spreadX, dy: -44 - spreadY, col: '#BAE6FD', lbl: 'TÂY',  icon: 'moon' },
      { sx: -1, sy:  1, dx: -44 - spreadX, dy:  44 + spreadY, col: '#FEF08A', lbl: 'NAM',  icon: 'star' },
      { sx:  1, sy:  1, dx:  44 + spreadX, dy:  44 + spreadY, col: '#A7F3D0', lbl: 'BẮC',  icon: 'heart' }
    ];

    if (px) {
      // Phiên bản Gấp Giấy 8-bit khối vuông sắc cạnh
      g.fillStyle = 'rgba(34, 26, 38, 0.16)';
      g.fillRect(-70, -64, 144, 134);

      if (origamiState.phase === 'folding' || origamiState.phase === 'open') {
        sketchRoundRect(g, -46 - spreadX, -46 - spreadY, 92 + spreadX * 2, 92 + spreadY * 2, 0, '#FEF3C7', '#221A26', 3, 500);
      }
      flaps.forEach(function (f, fi) {
        var fw = 62;
        var fh = 58;
        var fx = f.sx < 0 ? (-fw - 4 - spreadX) : (4 + spreadX);
        var fy = f.sy < 0 ? (-fh - 4 - spreadY) : (4 + spreadY);
        sketchRoundRect(g, fx, fy, fw, fh, 0, f.col, '#221A26', 3, 510 + fi);
        if (f.icon === 'heart') drawHeartDoodle(g, fx + fw * 0.5, fy + 18, 5, '#FB7185');
        else drawSparkleDoodle(g, fx + fw * 0.5, fy + 18, 6, f.icon === 'sun' ? '#F59E0B' : '#EC2B7A');
        g.fillStyle = '#221A26';
        g.font = 'bold 12px monospace';
        g.textAlign = 'center';
        g.fillText(f.lbl, fx + fw * 0.5, fy + fh - 12);
      });
      var sz = origamiState.phase === 'open' ? 42 : 34;
      sketchRoundRect(g, -sz * 0.5, -sz * 0.5, sz, sz, 0, '#FFFDF7', '#221A26', 3, 520);
    } else {
      g.fillStyle = 'rgba(53, 35, 51, 0.1)';
      g.beginPath();
      g.ellipse(4, 7, 78, 70, 0, 0, Math.PI * 2);
      g.fill();

      if (origamiState.phase === 'folding' || origamiState.phase === 'open') {
        g.fillStyle = '#FEF3C7';
        g.strokeStyle = INK_DARK;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(0, -48 - spreadY);
        g.lineTo(48 + spreadX, 0);
        g.lineTo(0, 48 + spreadY);
        g.lineTo(-48 - spreadX, 0);
        g.closePath();
        g.fill();
        g.stroke();
      }

      flaps.forEach(function (f) {
        g.fillStyle = f.col;
        g.strokeStyle = INK_DARK;
        g.lineWidth = 2.3;
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(f.dx * 1.44, f.dy * 0.28);
        g.quadraticCurveTo(f.dx * 1.38, f.dy * 1.38, f.dx * 0.28, f.dy * 1.44);
        g.closePath();
        g.fill();
        g.stroke();

        g.strokeStyle = 'rgba(53, 35, 51, 0.2)';
        g.lineWidth = 1.25;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(f.dx * 1.16, f.dy * 1.16);
        g.stroke();

        var ix = f.dx * 0.92;
        var iy = f.dy * 0.56;
        if (f.icon === 'heart') drawHeartDoodle(g, ix, iy, 5.5, '#FB7185');
        else drawSparkleDoodle(g, ix, iy, 6, f.icon === 'sun' ? '#F59E0B' : '#EC2B7A');

        g.fillStyle = INK_DARK;
        g.font = 'bold 12px sans-serif';
        g.textAlign = 'center';
        g.fillText(f.lbl, f.dx * 0.68, f.dy * 0.95 + 4);
      });

      sketchOval(g, 0, 0, origamiState.phase === 'open' ? 25 : 17, origamiState.phase === 'open' ? 25 : 17, 0, '#FFFDF7', INK_DARK, 2.2, 505);
    }

    g.fillStyle = '#EC2B7A';
    g.font = 'bold 12.5px ' + (px ? 'monospace' : 'sans-serif');
    g.textAlign = 'center';
    var centerTxt = origamiState.phase === 'folding'
      ? (origamiState.foldStep + '/' + origamiState.foldTarget)
      : (origamiState.phase === 'open' ? '✦' : 'Chạm');
    g.fillText(centerTxt, 0, 4.5);
    g.restore();
  }

  function runOrigamiPick(steps, canvas) {
    if (origamiState.phase === 'folding') return;
    clearOrigamiAnim();
    origamiState.phase = 'folding';
    origamiState.foldStep = 1;
    origamiState.foldTarget = steps;
    origamiState.animProgress = 0;
    playSoulSfx('fold');

    var stepStart = performance.now();
    var stepDur = 220;

    function tickFold(now) {
      if (!canvas || !document.body.contains(canvas) || !isModalOpen || activeTab !== 'origami') {
        origamiState.phase = 'idle';
        origamiState.rafId = null;
        return;
      }
      var elapsed = Math.max(0, now - stepStart);
      origamiState.animProgress = clampNum(elapsed / stepDur, 0, 1);
      drawOrigamiCanvas(canvas);

      if (elapsed >= stepDur) {
        if (origamiState.foldStep < origamiState.foldTarget) {
          origamiState.foldStep += 1;
          origamiState.animProgress = 0;
          stepStart = now;
          playSoulSfx('fold');
          safeVibrate(8);
          origamiState.rafId = window.requestAnimationFrame(tickFold);
        } else {
          origamiState.rafId = null;
          finishOrigamiReveal(canvas);
        }
      } else {
        origamiState.rafId = window.requestAnimationFrame(tickFold);
      }
    }
    origamiState.rafId = window.requestAnimationFrame(tickFold);
  }

  function finishOrigamiReveal(canvas) {
    origamiState.phase = 'open';
    var st = getHostState();
    var today = getSelectedDateSafe();
    var pending = (Array.isArray(st.tasks) ? st.tasks : []).filter(function (t) { return t && t.date === today && !t.done; });
    var showFocusStarter = false;

    if (origamiState.mode === 'task') {
      if (pending.length > 0) {
        var pick = pickOne(pending);
        origamiState.resultText = pick.title || 'Việc cần làm hôm nay';
        origamiState.resultSub = '🎯 Quẻ chỉ điểm: Thử bắt tay làm nhẹ việc này 5 phút đầu tiên nha!';
        showFocusStarter = true;
      } else {
        origamiState.resultText = 'Hôm nay sạch trơn việc tồn rồi!';
        origamiState.resultSub = '🎉 Xuất sắc quá! Đổi sang Bốc kèo tự thưởng ngay thôi!';
      }
    } else if (origamiState.mode === 'reward') {
      origamiState.resultText = pickOne(REWARD_POOL);
      origamiState.resultSub = '🍵 Quẻ tự thưởng dịu dàng dành cho chủ sổ:';
    } else {
      origamiState.resultText = pickOne(HEAL_QUOTE_POOL);
      origamiState.resultSub = '💝 Lời nhắn vỗ về từ Sổ Có Hồn:';
    }

    drawOrigamiCanvas(canvas);
    playSoulSfx('reveal');
    safeVibrate(15);

    var resBox = document.getElementById('soulOrigamiResult');
    if (resBox) {
      resBox.innerHTML =
        '<div style="font-size:11.5px;color:var(--accent-1,#EC2B7A);font-weight:800;">' + escHtml(origamiState.resultSub) + '</div>' +
        '<div style="font-size:15px;font-weight:900;margin-top:5px;line-height:1.4;">' + escHtml(origamiState.resultText) + '</div>' +
        (showFocusStarter
          ? '<div style="margin-top:9px;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">' +
              '<button type="button" class="soul-btn mint" id="soulStart5MinBtn">⏱️ Bấm đồng hồ khởi động 5 phút!</button>' +
              '<button type="button" class="soul-btn" id="soulStop5MinBtn" style="display:none;">⏹️ Dừng</button>' +
            '</div>' +
            '<div id="soul5MinDisplay" style="font-size:13px;font-weight:900;margin-top:6px;color:#059669;"></div>'
          : '');
      var btn5 = resBox.querySelector('#soulStart5MinBtn');
      if (btn5) btn5.addEventListener('click', startFocusStarter5Min);
      var stopBtn = resBox.querySelector('#soulStop5MinBtn');
      if (stopBtn) {
        stopBtn.addEventListener('click', function () {
          clearFocusStarterTimer();
          var d = document.getElementById('soul5MinDisplay');
          if (d) d.textContent = '⏸️ Đã dừng đồng hồ khởi động.';
          stopBtn.style.display = 'none';
          safePlaySound('tap');
        });
      }
      if (origamiState.focusEndTs > Date.now()) syncFocusTimerDisplay();
    }
  }

  /* --------------------------------------------------------------------------
     12. #6 HỘP THƯ THỜI GIAN ĐÓNG DẤU SÁP & LỌ ĐIỀU NHỎ BÉ
     -------------------------------------------------------------------------- */
  var selectedCapsuleId = null;

  function renderLetterToPngCanvas(tc) {
    var c = document.createElement('canvas');
    var w = 560;
    var h = 620;
    var g = setupHiDPICanvas(c, w, h, 2);
    var px = isPixelMode();

    drawPaperTexture(g, w, h, '#FAF3E3');
    sketchRoundRect(g, 20, 20, w - 40, h - 40, 14, '#FFFDF7', INK_DARK, 3, 701, 'rgba(225,29,72,0.12)');

    drawExclusiveMascot(g, getHostState().activeMascot || 'bunny', w - 82, 86, 0.85, 'tea');
    drawSparkleDoodle(g, 54, 58, 8, '#EC2B7A');

    g.fillStyle = '#9F1239';
    g.font = 'bold 12px ' + (px ? 'monospace' : 'sans-serif');
    g.textAlign = 'left';
    g.fillText('HỘP THƯ THỜI GIAN INKDAY • NIÊM PHONG ' + formatVnDate(tc.createdAt), 48, 86);

    g.fillStyle = INK_DARK;
    g.font = 'bold ' + (px ? '19px monospace' : '22px Georgia, serif');
    wrapCanvasText(g, tc.title || 'Thư gửi chính mình', 48, 122, w - 160, 28, 2);

    g.strokeStyle = 'rgba(236, 43, 122, 0.18)';
    g.lineWidth = px ? 2 : 1.3;
    for (var r = 0; r < 11; r++) {
      var ly = 186 + r * 32;
      g.beginPath(); g.moveTo(48, ly); g.lineTo(w - 48, ly); g.stroke();
    }

    g.fillStyle = '#1F2937';
    g.font = '15px ' + (px ? 'monospace' : 'sans-serif');
    wrapCanvasText(g, tc.body || '', 50, 180, w - 100, 32, 10);

    sketchOval(g, 88, h - 76, 26, 25, 0, '#E11D48', INK_DARK, 2.2, 709);
    drawHeartDoodle(g, 88, h - 77, 10, '#FFE4E6');

    g.fillStyle = INK_DARK;
    g.font = 'bold 14px ' + (px ? 'monospace' : 'Georgia, serif');
    g.textAlign = 'right';
    g.fillText('Người gửi: ' + (tc.from || 'Chính bạn của quá khứ'), w - 50, h - 72);
    g.font = '12px ' + (px ? 'monospace' : 'sans-serif');
    g.fillStyle = '#6B7280';
    g.fillText('Mở niêm phong: ' + formatVnDate(tc.unlockDate), w - 50, h - 50);
    return c;
  }

  /* --------------------------------------------------------------------------
     13. #7 TRẠM TRÀ TĨNH TÂM (DELTA-TIME 60/120HZ + PIXEL 8-BIT ĐỒNG BỘ)
     -------------------------------------------------------------------------- */
  var TEA_MENU = [
    {
      id: 'matcha',
      name: 'Uji Matcha Kem Ấm',
      liquid: '#84CC16',
      cupCol: '#FEF3C7',
      quotes: [
        'Vị trà xanh hơi chát ở đầu lưỡi nhưng ngọt hậu thật lâu — giống như những nỗ lực âm thầm của bạn hôm nay vậy.',
        'Không cần chạy thật nhanh đâu, chỉ cần bạn vẫn đang dịu dàng tiến về phía trước theo nhịp của riêng mình.',
        'Tách Matcha ấm nhắc bạn thả lỏng đôi vai xuống một chút, mở lồng ngực đón một hơi thở thật sâu.'
      ]
    },
    {
      id: 'chamomile',
      name: 'Trà Hoa Cúc Mật Ong',
      liquid: '#FACC15',
      cupCol: '#FFF1F2',
      quotes: [
        'Hương hoa cúc dịu nhẹ nhắn rằng: Những gì chưa làm kịp hôm nay, ngày mai mình thong thả gỡ tiếp nhé.',
        'Bạn xứng đáng có một khoảng lặng bình yên mà không cần phải chứng minh điều gì với bất kỳ ai.',
        'Cảm ơn bạn vì đã kiên nhẫn đi qua ngày hôm nay. Ngụm mật ong ấm này dành tặng trái tim chăm chỉ của bạn.'
      ]
    },
    {
      id: 'peach',
      name: 'Trà Đào Cam Sả',
      liquid: '#FB923C',
      cupCol: '#E0F2FE',
      quotes: [
        'Một chút hương cam sả tươi mới để xua tan cơn uể oải! Năng lượng tích cực đang quay trở lại với bạn rồi nè.',
        'Niềm vui lớn được dệt nên từ những khoảnh khắc tự chăm sóc bản thân nhỏ xíu như lúc này.',
        'Nếu đầu óc đang rối bời, hãy chọn đúng 1 việc nhỏ nhất làm trong 5 phút thôi — mọi nút thắt sẽ tự mở!'
      ]
    },
    {
      id: 'cocoa',
      name: 'Cacao Nóng Marshmallow',
      liquid: '#78350F',
      cupCol: '#FCE7F3',
      quotes: [
        'Kẹo bông marshmallow tan chảy ngọt ngào: Cho phép bản thân được mềm yếu một chút cũng là một loại dũng cảm.',
        'Ngoài kia dù bận rộn thế nào, góc sổ nhỏ này vẫn luôn giữ sẵn một tách cacao nóng đợi bạn trở về.',
        'Đêm về hay chiều muộn, hãy nhớ khen bản thân một câu thật ấm vì những điều bạn đã cố gắng nhé!'
      ]
    }
  ];

  var teaSim = {
    raf: null,
    canvas: null,
    breathing: false,
    soundChime: true,
    breathStartTs: 0,
    lastFrameTs: 0,
    lastPhaseIdx: -1,
    steamTick: 0
  };

  function getSelectedTeaObj() {
    var id = (soul.teaStats && soul.teaStats.lastTeaId) || 'matcha';
    return TEA_MENU.find(function (t) { return t.id === id; }) || TEA_MENU[0];
  }

  function stepTeaSanctuaryLoop(now) {
    if (!teaSim.canvas || !document.body.contains(teaSim.canvas) || !isModalOpen || activeTab !== 'tea') {
      teaSim.raf = null;
      return;
    }

    var w = 380;
    var h = 235;
    var g = setupHiDPICanvas(teaSim.canvas, w, h, 2);
    if (!g) return;

    if (!teaSim.lastFrameTs) teaSim.lastFrameTs = now;
    var dt = clampNum((now - teaSim.lastFrameTs) / 1000, 0.004, 0.05);
    teaSim.lastFrameTs = now;
    teaSim.steamTick += dt * 2.1;

    var px = isPixelMode();
    var tea = getSelectedTeaObj();
    var hr = new Date().getHours();
    var isNight = (hr >= 19 || hr < 6);
    var isSunset = (hr >= 16 && hr < 19);

    drawPaperTexture(g, w, h, isNight ? '#272036' : '#FDF6E7');

    // Khung cửa sổ theo giờ thực
    var wx = 26, wy = 22, ww = 126, wh = 122;
    if (px) {
      sketchRoundRect(g, wx, wy, ww, wh, 0, isNight ? '#1E1B4B' : (isSunset ? '#FDBA74' : '#BAE6FD'), '#221A26', 3, 801);
      g.fillStyle = isNight ? '#312E81' : (isSunset ? '#FDA4AF' : '#FEF9C3');
      g.fillRect(wx + 4, wy + wh * 0.52, ww - 8, wh * 0.44);
    } else {
      var winSky = g.createLinearGradient(wx, wy, wx, wy + wh);
      if (isNight) { winSky.addColorStop(0, '#0F172A'); winSky.addColorStop(1, '#312E81'); }
      else if (isSunset) { winSky.addColorStop(0, '#FDBA74'); winSky.addColorStop(1, '#FDA4AF'); }
      else { winSky.addColorStop(0, '#BAE6FD'); winSky.addColorStop(1, '#FEF9C3'); }
      sketchRoundRect(g, wx, wy, ww, wh, 10, winSky, INK_DARK, 2.5, 801);
    }
    if (isNight) {
      sketchOval(g, wx + 88, wy + 38, 14, 14, 0, '#FEF08A', null, 0, 802);
      drawSparkleDoodle(g, wx + 42, wy + 34, 5.5, '#FEF08A');
      drawSparkleDoodle(g, wx + 58, wy + 76, 4.5, '#BAE6FD');
    } else {
      sketchOval(g, wx + 88, wy + 40, 17, 17, 0, '#FDE047', INK_DARK, 1.8, 803);
    }
    inkSetPen(g, '#78350F', 3);
    sketchLine(g, wx + ww * 0.5, wy, wx + ww * 0.5, wy + wh, 804, 0.3);
    sketchLine(g, wx, wy + wh * 0.5, wx + ww, wy + wh * 0.5, 805, 0.3);

    // Nhịp thở 4-4-4 (VÁ CHIA DƯ ÂM bằng Math.max(0, ...))
    var breathPhaseTxt = 'Bấm "Bắt đầu nhịp thở 4-4-4" để thư giãn sâu';
    if (teaSim.breathing) {
      var elapsedSec = Math.max(0, (now - teaSim.breathStartTs) / 1000);
      var cycle = elapsedSec % 12;
      var pIdx = Math.floor(cycle / 4);
      if (pIdx !== teaSim.lastPhaseIdx) {
        teaSim.lastPhaseIdx = pIdx;
        if (teaSim.soundChime) playSoulSfx('chime');
        safeVibrate(10);
      }
      var frac = (cycle % 4) / 4;
      var secRemain = Math.max(1, Math.ceil(4 - (cycle % 4)));
      var haloR = 46;
      if (pIdx === 0) {
        haloR = 36 + frac * 30;
        breathPhaseTxt = '🌿 Hít vào thật sâu bằng mũi... (' + secRemain + 's)';
      } else if (pIdx === 1) {
        haloR = 66;
        breathPhaseTxt = '✨ Giữ hơi ấm nhẹ nhàng... (' + secRemain + 's)';
      } else {
        haloR = 66 - frac * 30;
        breathPhaseTxt = '🍃 Thở ra thật chậm, buông lỏng vai... (' + secRemain + 's)';
      }

      g.save();
      g.fillStyle = isNight ? 'rgba(167, 243, 208, 0.18)' : 'rgba(244, 114, 182, 0.16)';
      g.strokeStyle = isNight ? 'rgba(167, 243, 208, 0.72)' : 'rgba(236, 43, 122, 0.52)';
      g.lineWidth = px ? 3 : 2.2;
      if (px) {
        var rPx = snapPx(haloR, 4);
        g.fillRect(258 - rPx, 108 - rPx, rPx * 2, rPx * 2);
        g.strokeRect(258 - rPx, 108 - rPx, rPx * 2, rPx * 2);
      } else {
        g.beginPath();
        g.arc(258, 108, haloR, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      g.restore();
    }

    // Mặt bàn gỗ
    sketchRoundRect(g, -6, 166, w + 12, 76, 4, '#D97706', INK_DARK, 2.4, 808);

    var mascot = getHostState().activeMascot || 'bunny';
    drawExclusiveMascot(g, mascot, 205, 134, 0.95, 'tea');

    // Tách trà đồng bộ Sketchbook / Pixel 8-bit
    if (px) {
      sketchRoundRect(g, 272, 182, 64, 10, 0, '#FFFDF7', '#221A26', 2, 810);
      sketchRoundRect(g, 280, 150, 48, 34, 0, tea.cupCol, '#221A26', 3, 811);
      g.fillStyle = tea.liquid;
      g.fillRect(284, 154, 40, 8);
      sketchRoundRect(g, 326, 158, 12, 18, 0, null, '#221A26', 3, 812);
      // Khói trà pixel 8-bit
      g.fillStyle = isNight ? 'rgba(255, 253, 247, 0.78)' : 'rgba(120, 113, 108, 0.55)';
      for (var ps = 0; ps < 2; ps++) {
        for (var seg = 0; seg < 6; seg++) {
          var ox = 296 + ps * 14 + Math.round(Math.sin(teaSim.steamTick + seg * 0.9 + ps * 2) * 3) * 2;
          var oy = 140 - seg * 8;
          g.fillRect(ox, oy, 4, 6);
        }
      }
    } else {
      sketchOval(g, 304, 186, 36, 9, 0, '#FFFDF7', INK_DARK, 2, 810);
      sketchRoundRect(g, 280, 152, 48, 33, 11, tea.cupCol, INK_DARK, 2.3, 811);
      sketchOval(g, 304, 154, 21, 6.5, 0, tea.liquid, INK_DARK, 1.8, 812);
      g.strokeStyle = INK_DARK;
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(329, 168, 8, -Math.PI * 0.45, Math.PI * 0.45);
      g.stroke();

      g.strokeStyle = isNight ? 'rgba(255, 253, 247, 0.72)' : 'rgba(120, 113, 108, 0.48)';
      g.lineWidth = 2.1;
      g.lineCap = 'round';
      for (var st = 0; st < 2; st++) {
        var sx = 297 + st * 14;
        var wave = Math.sin(teaSim.steamTick + st * 1.9) * 7;
        g.beginPath();
        g.moveTo(sx, 144);
        g.bezierCurveTo(sx + wave, 128, sx - wave, 112, sx + wave * 0.5, 96);
        g.stroke();
      }
    }

    sketchRoundRect(g, 16, h - 35, w - 32, 26, 8, 'rgba(255, 253, 247, 0.93)', INK_DARK, 1.8, 815);
    g.fillStyle = INK_DARK;
    g.font = 'bold 11.5px ' + (px ? 'monospace' : 'sans-serif');
    g.textAlign = 'center';
    g.fillText(breathPhaseTxt, w * 0.5, h - 18);

    teaSim.raf = window.requestAnimationFrame(stepTeaSanctuaryLoop);
  }

  /* --------------------------------------------------------------------------
     14. GIAO DIỆN MODAL "SỔ CÓ HỒN" v2.1 (7 TAB SẠCH GỌN • ĐỒNG BỘ PIXEL LIVE)
     -------------------------------------------------------------------------- */
  var currentReceipt = null;
  var receiptTorn = false;
  var waxChoiceColor = 'rose';
  var waxChoiceCrest = 'heart';
  var noteColorChoice = 'yellow';
  var noteSecretChoice = false;

  function stopActiveTabLoops() {
    if (teaSim.raf) {
      window.cancelAnimationFrame(teaSim.raf);
      teaSim.raf = null;
    }
    teaSim.breathing = false;
    teaSim.lastFrameTs = 0;
    clearOrigamiAnim();
    clearChatTimers();
  }

  function getTabDefinitions() {
    var readyCaps = countReadyTimeCapsules();
    return [
      { id: 'chat',    ic: '💬', label: 'Hội Nói Xấu',       dot: soul.chatUnread > 0 },
      { id: 'capsule', ic: '💌', label: 'Hộp Thư & Biết Ơn', dot: readyCaps > 0 },
      { id: 'tea',     ic: '🍵', label: 'Trạm Trà Tĩnh Tâm', dot: false },
      { id: 'tabloid', ic: '📰', label: 'Nhật Báo Tuần',     dot: false },
      { id: 'receipt', ic: '🧾', label: 'Hóa Đơn Ngày',      dot: false },
      { id: 'notes',   ic: '🖍️', label: 'Dạ Quang & Note',   dot: false },
      { id: 'origami', ic: '🔺', label: 'Gấp Giấy Bốc Quẻ',  dot: false }
    ];
  }

  function renderSoulModal() {
    stopActiveTabLoops();
    if (VALID_TABS.indexOf(activeTab) === -1) activeTab = 'chat';

    var modal = document.getElementById('inkSoulModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'inkSoulModal';
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeSoulModal();
      });
      document.body.appendChild(modal);
    }

    var tabs = getTabDefinitions();
    var canNativeShare = Boolean(navigator && typeof navigator.share === 'function' && isTouchPrimary());
    var modePill = isPixelMode() ? 'v2.1 • Pixel 8-bit' : 'v2.1 • Vẽ Tay';

    modal.innerHTML =
      '<div class="soul-sheet" role="dialog" aria-modal="true" aria-label="Sổ Có Hồn InkDay v2.1">' +
        '<div class="soul-grab-pill" id="soulGrabPill"></div>' +
        '<div class="soul-head" id="soulModalHead">' +
          '<div class="soul-title-wrap">' +
            '<h3 class="soul-title"><span class="soul-btn-doodle">' + getMascotSvgSticker('book') + '</span>Sổ Có Hồn InkDay</h3>' +
            '<span class="soul-sub-pill">' + modePill + '</span>' +
          '</div>' +
          '<span class="soul-kbd-hint">Phím tắt: Alt+S • Esc</span>' +
          '<button type="button" class="soul-close" id="soulCloseBtn" aria-label="Đóng">✕</button>' +
        '</div>' +
        '<div class="soul-workspace">' +
          '<nav class="soul-tabs" id="soulTabsBar" aria-label="Mục lục Sổ Có Hồn">' +
            tabs.map(function (t) {
              return '<button type="button" class="soul-tab ' + (activeTab === t.id ? 'active' : '') + '" data-st="' + t.id + '">' +
                '<span class="soul-tab-lbl"><span class="soul-tab-ic">' + t.ic + '</span><span>' + escHtml(t.label) + '</span></span>' +
                (t.dot ? '<span class="soul-tab-dot" title="Có tin mới"></span>' : '') +
              '</button>';
            }).join('') +
          '</nav>' +
          '<div class="soul-body" id="soulBody" data-share="' + (canNativeShare ? '1' : '0') + '"></div>' +
        '</div>' +
      '</div>';

    modal.querySelector('#soulCloseBtn').addEventListener('click', closeSoulModal);

    var headEl = modal.querySelector('#soulModalHead');
    var touchStartY = 0;
    headEl.addEventListener('touchstart', function (ev) {
      if (ev.touches && ev.touches.length === 1) touchStartY = ev.touches[0].clientY;
    }, { passive: true });
    headEl.addEventListener('touchend', function (ev) {
      if (touchStartY && ev.changedTouches && ev.changedTouches.length === 1) {
        var dy = ev.changedTouches[0].clientY - touchStartY;
        if (dy > 68 && isMobileViewport()) closeSoulModal();
      }
      touchStartY = 0;
    }, { passive: true });

    modal.querySelectorAll('[data-st]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextTab = btn.getAttribute('data-st');
        if (nextTab === activeTab) return;
        activeTab = nextTab;
        safePlaySound('tap');
        renderSoulModal();
      });
    });

    setTimeout(function () {
      var activeBtn = modal.querySelector('.soul-tab.active');
      if (activeBtn && typeof activeBtn.scrollIntoView === 'function' && isMobileViewport()) {
        try { activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch (_) {}
      }
    }, 20);

    var body = modal.querySelector('#soulBody');
    if (activeTab === 'chat') renderChatTab(body);
    else if (activeTab === 'capsule') renderCapsuleTab(body);
    else if (activeTab === 'tea') renderTeaTab(body);
    else if (activeTab === 'tabloid') renderTabloidTab(body);
    else if (activeTab === 'receipt') renderReceiptTab(body);
    else if (activeTab === 'notes') renderNotesTab(body);
    else if (activeTab === 'origami') renderOrigamiTab(body);

    updateDockBadge();
  }

  /* --- TAB 1: HỘI NÓI XẤU (KHÔNG RỚT FOCUS BÀN PHÍM + AUTO-SCROLL CHUẨN) --- */
  function renderChatMessages(body, scrollToBottom) {
    var listEl = body ? body.querySelector('#soulChatList') : document.getElementById('soulChatList');
    var boxEl = body ? body.querySelector('#soulChatBox') : document.getElementById('soulChatBox');
    if (!listEl) return;

    listEl.innerHTML = soul.chatLog.map(function (m) {
      var isMe = m.who === 'me';
      var bubbleText = m.recalled && !m.peeked
        ? '<i>[Tin nhắn vừa bị thu hồi vội]</i> <button type="button" class="soul-btn" data-peek="' + escHtml(m.id) + '" style="padding:2px 8px;min-height:24px;font-size:10.5px;margin-left:4px;">👁️ Đọc lén</button>'
        : escHtml(m.text);
      return (
        '<div class="soul-msg ' + (isMe ? 'me' : '') + '">' +
          '<span class="soul-ava" title="' + escHtml(m.name || '') + '">' + getMascotSvgSticker(isMe ? 'me' : m.who) + '</span>' +
          '<div class="soul-bubble ' + (m.recalled && !m.peeked ? 'recalled' : '') + '">' +
            '<div class="soul-sender-row">' +
              '<span class="soul-sender">' + escHtml(isMe ? 'Chị đẹp' : (m.name || MASCOT_NAMES[m.who] || 'Linh vật')) + '</span>' +
              '<span class="soul-msg-time">' + formatTimeHm(m.ts) + '</span>' +
            '</div>' +
            '<div>' + bubbleText + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    listEl.querySelectorAll('[data-peek]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-peek');
        var item = soul.chatLog.find(function (m) { return m.id === id; });
        if (item) {
          item.peeked = true;
          saveSoulData();
          playSoulSfx('chat');
          renderChatMessages(body, false);
        }
      });
    });

    updateChatCountdownUi();
    if (scrollToBottom !== false && boxEl) {
      boxEl.scrollTop = boxEl.scrollHeight;
    }
  }

  function renderChatTab(body) {
    clearChatTimers();
    checkAndRunAutoChat(false);
    var hadUnread = soul.chatUnread > 0;
    if (hadUnread) {
      soul.chatUnread = 0;
      saveSoulData();
      updateDockBadge();
    }

    body.innerHTML =
      '<div class="soul-chat-status">' +
        '<span>🔥 Hội Gánh Deadline • Lưu ' + soul.chatLog.length + '/' + MAX_CHAT_LOG + ' tin</span>' +
        '<span id="soulChatCountdown">' + escHtml(getNextAutoChatLabel()) + '</span>' +
      '</div>' +
      '<div class="soul-chat-box" id="soulChatBox">' +
        '<div id="soulChatList" style="display:flex;flex-direction:column;gap:9px;"></div>' +
        '<div class="soul-typing" id="soulTyping"></div>' +
      '</div>' +
      '<form class="soul-chat-compose" id="soulChatForm">' +
        '<input type="text" class="soul-input" id="soulChatInput" maxlength="180" autocomplete="off" placeholder="Nhắn gì đó cà khịa lại 3 bé linh vật (Enter để gửi)..." />' +
        '<button type="submit" class="soul-btn primary" style="flex-shrink:0;">Gửi 💬</button>' +
      '</form>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
        CHAT_QUICK_REPLIES.map(function (r, idx) {
          return '<button type="button" class="soul-btn accent" data-creply="' + idx + '">' + escHtml(r.label) + '</button>';
        }).join('') +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button type="button" class="soul-btn" id="soulTriggerGossipNow">⚡ Nghe tụi nó tám ngay</button>' +
        '<button type="button" class="soul-btn" id="soulTrimChatBtn">🧹 Giữ lại 15 tin mới nhất</button>' +
      '</div>';

    renderChatMessages(body, true);

    function setTypingText(txt) {
      var typingEl = body.querySelector('#soulTyping');
      var boxEl = body.querySelector('#soulChatBox');
      if (typingEl) typingEl.textContent = txt || '';
      if (txt && boxEl) boxEl.scrollTop = boxEl.scrollHeight;
    }

    // Hiệu ứng bị bắt quả tang khi có tin mới chưa đọc
    if (hadUnread) {
      var juicyMsg = null;
      for (var ji = soul.chatLog.length - 1; ji >= Math.max(0, soul.chatLog.length - 6); ji--) {
        if (soul.chatLog[ji].juicy && !soul.chatLog[ji].recalled) {
          juicyMsg = soul.chatLog[ji];
          break;
        }
      }
      if (juicyMsg) {
        setTypingText('✎ Bé Thỏ Mochi đang cuống cuồng gõ...');
        chatPanicTimer = setTimeout(function () {
          chatPanicTimer = null;
          if (!isModalOpen || activeTab !== 'chat') return;
          pushChatEntries([{
            who: 'bunny',
            text: 'Á Á TOANG RỒI CHỦ SỔ ĐANG NHÌN MÀN HÌNH KÌA!! THU HỒI TIN LẸ MẤY BÀ ƠI!!'
          }], Date.now());
          juicyMsg.recalled = true;
          saveSoulData();
          setTypingText('');
          playSoulSfx('chat');
          renderChatMessages(body, true);
        }, 1050);
      }
    }

    function sendUserMessage(userMsg, replies) {
      clearChatTimers();
      pushChatEntries([{ who: 'me', name: 'Chị đẹp', text: userMsg }], Date.now());
      saveSoulData();
      playSoulSfx('tap');
      renderChatMessages(body, true);

      if (replies && replies.length) {
        var firstName = replies[0].name || MASCOT_NAMES[replies[0].who] || 'Bé Thỏ Mochi';
        setTypingText('✎ ' + firstName + ' đang gõ trả lời...');
        chatReplyTimer = setTimeout(function () {
          chatReplyTimer = null;
          pushChatEntries(replies, Date.now());
          saveSoulData();
          if (isModalOpen && activeTab === 'chat') {
            setTypingText('');
            playSoulSfx('chat');
            renderChatMessages(body, true);
          } else {
            soul.chatUnread = (soul.chatUnread || 0) + 1;
            saveSoulData();
            updateDockBadge();
          }
        }, 620);
      }
    }

    body.querySelectorAll('[data-creply]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var r = CHAT_QUICK_REPLIES[parseInt(btn.getAttribute('data-creply'), 10)];
        if (!r) return;
        sendUserMessage(r.label, r.replies);
      });
    });

    var form = body.querySelector('#soulChatForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = body.querySelector('#soulChatInput');
      var txt = (inp.value || '').trim();
      if (!txt) return;
      inp.value = '';
      sendUserMessage(txt, generateSmartMascotReply(txt));
      inp.focus();
    });

    body.querySelector('#soulTriggerGossipNow').addEventListener('click', function () {
      checkAndRunAutoChat(true);
      var statusSpan = body.querySelector('.soul-chat-status span');
      if (statusSpan) statusSpan.textContent = '🔥 Hội Gánh Deadline • Lưu ' + soul.chatLog.length + '/' + MAX_CHAT_LOG + ' tin';
    });

    body.querySelector('#soulTrimChatBtn').addEventListener('click', function () {
      if (soul.chatLog.length <= 15) {
        safeToast('Lịch sử chat đang gọn gàng rồi nha!');
        return;
      }
      soul.chatLog = soul.chatLog.slice(-15);
      saveSoulData();
      renderChatMessages(body, true);
      var statusSpan = body.querySelector('.soul-chat-status span');
      if (statusSpan) statusSpan.textContent = '🔥 Hội Gánh Deadline • Lưu ' + soul.chatLog.length + '/' + MAX_CHAT_LOG + ' tin';
      safeToast('🧹 Đã dọn gọn, giữ lại 15 tin nhắn gần nhất!');
    });
  }

  /* --- TAB 2: HỘP THƯ THỜI GIAN & LỌ ĐIỀU NHỎ BÉ (ĐÃ VÁ MẤT CHỮ KHI ĐỔI MÀU SÁP) --- */
  function renderCapsuleTab(body) {
    var today = formatDateKeySafe(new Date());
    var capsules = Array.isArray(soul.timeCapsules) ? soul.timeCapsules : [];
    var activeLetter = selectedCapsuleId
      ? capsules.find(function (c) { return c.id === selectedCapsuleId && c.opened; })
      : null;

    var letterViewHtml = '';
    if (activeLetter) {
      letterViewHtml =
        '<div class="soul-letter-paper">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
            '<b style="font-size:16px;color:var(--accent-1,#EC2B7A);">💌 ' + escHtml(activeLetter.title) + '</b>' +
            '<span style="font-size:11.5px;opacity:0.75;">Niêm phong: ' + formatVnDate(activeLetter.createdAt) + '</span>' +
          '</div>' +
          '<div style="white-space:pre-wrap;margin-bottom:10px;">' + escHtml(activeLetter.body) + '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
            '<span style="font-size:12px;font-weight:800;">— ' + escHtml(activeLetter.from || 'Chính bạn gửi tặng') + '</span>' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" class="soul-btn accent" id="soulLetterPngBtn" style="min-height:30px;padding:4px 10px;">📸 Lưu ảnh Lá Thư PNG</button>' +
              '<button type="button" class="soul-btn" id="soulCloseLetterBtn" style="min-height:30px;padding:4px 10px;">Đóng thư</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    var envelopesHtml = capsules.map(function (tc) {
      var isReady = tc.unlockDate <= today;
      var remainDays = daysBetweenKeys(today, tc.unlockDate);
      var statusBadge = tc.opened
        ? '<span style="font-size:11px;color:#059669;font-weight:800;">✓ Đã mở dấu sáp</span>'
        : (isReady
          ? '<span style="font-size:11px;color:#B45309;font-weight:900;">✨ Đã tới ngày mở! Chạm dấu sáp!</span>'
          : '<span style="font-size:11px;color:#6B7280;font-weight:700;">⏳ Còn ' + Math.max(1, remainDays) + ' ngày (' + formatVnDate(tc.unlockDate) + ')</span>');

      return (
        '<div class="soul-envelope ' + (!tc.opened && isReady ? 'ready' : '') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">' +
            '<div style="font-family:var(--font-hand);font-weight:900;font-size:13.5px;">' + escHtml(tc.title) + '</div>' +
            '<button type="button" data-tcdel="' + escHtml(tc.id) + '" style="border:none;background:transparent;cursor:pointer;font-weight:900;opacity:0.55;" title="Xóa thư">✕</button>' +
          '</div>' +
          '<div class="soul-wax-badge" data-tcopen="' + escHtml(tc.id) + '" title="Chạm vào con dấu sáp">' +
            getWaxSealSvg(tc.waxColor || 'rose', tc.crest || 'heart') +
          '</div>' +
          '<div style="text-align:center;">' + statusBadge + '</div>' +
          (!tc.opened && !isReady && tc.emergencyOk
            ? '<button type="button" class="soul-btn" data-tcforce="' + escHtml(tc.id) + '" style="min-height:28px;padding:3px 8px;font-size:11px;margin-top:2px;">🌧️ Mở sớm vì hôm nay cần vỗ về</button>'
            : '') +
        '</div>'
      );
    }).join('');

    body.innerHTML =
      letterViewHtml +
      '<div class="soul-card">' +
        '<div class="soul-sec-head"><span>🌷 Lọ Điều Nhỏ Bé Dễ Thương Hôm Nay</span><span style="font-size:11.5px;color:var(--accent-1);" id="soulJoyCountLbl">' + (soul.littleJoys || []).length + ' mảnh ký ức</span></div>' +
        '<div class="soul-hint">Ghi lại một điều nhỏ xíu làm bạn thấy ấm lòng hôm nay (đám mây đẹp, ly matcha ngon, một lần tự kiên nhẫn...) để lưu giữ và cộng điểm ấm cho Hóa Đơn cuối ngày!</div>' +
        '<form id="soulJoyForm" style="display:flex;gap:7px;margin-bottom:9px;">' +
          '<input type="text" class="soul-input" id="soulJoyInput" maxlength="140" placeholder="Hôm nay có điều gì nhỏ xíu làm bạn thấy ấm lòng?..." />' +
          '<button type="submit" class="soul-btn primary" style="flex-shrink:0;">+ Góp nhặt</button>' +
        '</form>' +
        '<div id="soulJoysList"></div>' +
      '</div>' +

      '<div class="soul-card">' +
        '<div class="soul-sec-head"><span>🕯️ Hộp Thư Thời Gian Đóng Dấu Sáp (' + capsules.length + ')</span></div>' +
        '<div class="soul-envelope-grid" style="margin-bottom:12px;">' + envelopesHtml + '</div>' +
        '<div style="border-top:1.8px dashed rgba(53,35,51,0.18);padding-top:10px;">' +
          '<div style="font-family:var(--font-hand);font-weight:900;font-size:13.5px;margin-bottom:7px;">✍️ Viết thư mới gửi cho chính mình ở tương lai</div>' +
          '<input type="text" class="soul-input" id="soulTcTitle" maxlength="70" placeholder="Tiêu đề lá thư (VD: Gửi tôi của 30 ngày sau...)" style="margin-bottom:7px;" />' +
          '<textarea class="soul-input" id="soulTcBody" rows="3" maxlength="600" placeholder="Nhắn gửi ước mơ, lời động viên hoặc điều bạn muốn nhớ mãi..." style="resize:vertical;margin-bottom:8px;"></textarea>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
            '<div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">' +
              '<span style="font-family:var(--font-hand);font-size:12px;font-weight:800;">Màu sáp:</span>' +
              [['rose', '#E11D48'], ['matcha', '#16A34A'], ['gold', '#D97706'], ['lavender', '#7C3AED']].map(function (w) {
                return '<button type="button" class="soul-swatch ' + (waxChoiceColor === w[0] ? 'active' : '') + '" data-waxc="' + w[0] + '" style="background:' + w[1] + ';width:24px;height:24px;"></button>';
              }).join('') +
              '<select id="soulTcCrest" class="soul-input" style="width:auto;padding:4px 8px;font-size:12px;">' +
                '<option value="heart"' + (waxChoiceCrest === 'heart' ? ' selected' : '') + '>Ấn Trái Tim</option>' +
                '<option value="star"' + (waxChoiceCrest === 'star' ? ' selected' : '') + '>Ấn Ngôi Sao</option>' +
                '<option value="moon"' + (waxChoiceCrest === 'moon' ? ' selected' : '') + '>Ấn Trăng Khuyết</option>' +
                '<option value="clover"' + (waxChoiceCrest === 'clover' ? ' selected' : '') + '>Ấn Cỏ 4 Lá</option>' +
              '</select>' +
            '</div>' +
            '<select id="soulTcDelay" class="soul-input" style="width:auto;padding:5px 9px;font-size:12px;">' +
              '<option value="3">Mở sau 3 ngày</option>' +
              '<option value="7" selected>Mở sau 7 ngày</option>' +
              '<option value="30">Mở sau 30 ngày</option>' +
              '<option value="90">Mở sau 3 tháng</option>' +
              '<option value="0">Mở bất cứ khi nào cần vỗ về</option>' +
            '</select>' +
          '</div>' +
          '<button type="button" class="soul-btn primary" id="soulSealBtn">🕯️ Đóng Dấu Sáp Niêm Phong Lá Thư</button>' +
        '</div>' +
      '</div>';

    function renderJoysListOnly() {
      var listBox = body.querySelector('#soulJoysList');
      var cntLbl = body.querySelector('#soulJoyCountLbl');
      if (cntLbl) cntLbl.textContent = (soul.littleJoys || []).length + ' mảnh ký ức';
      if (!listBox) return;
      var joys = (soul.littleJoys || []).slice(0, 8);
      if (!joys.length) {
        listBox.innerHTML = '<div class="soul-hint" style="margin:4px 0 0;">Chưa có mảnh ký ức nào — hãy ghi lại 1 điều nhỏ bé dễ thương đầu tiên hôm nay nhé!</div>';
        return;
      }
      listBox.innerHTML = joys.map(function (j) {
        return '<div class="soul-joy-chip">' +
          '<div><span style="color:#EC2B7A;font-weight:900;">✿ ' + formatVnDate(j.date) + ':</span> ' + escHtml(j.text) + '</div>' +
          '<button type="button" data-joydel="' + escHtml(j.id) + '" style="border:none;background:transparent;cursor:pointer;font-weight:800;opacity:0.5;">✕</button>' +
        '</div>';
      }).join('');
      listBox.querySelectorAll('[data-joydel]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-joydel');
          soul.littleJoys = (soul.littleJoys || []).filter(function (x) { return x.id !== id; });
          saveSoulData();
          renderJoysListOnly();
        });
      });
    }
    renderJoysListOnly();

    if (activeLetter) {
      var closeL = body.querySelector('#soulCloseLetterBtn');
      if (closeL) closeL.addEventListener('click', function () {
        selectedCapsuleId = null;
        renderCapsuleTab(body);
      });
      var pngL = body.querySelector('#soulLetterPngBtn');
      if (pngL) pngL.addEventListener('click', function () {
        var cv = renderLetterToPngCanvas(activeLetter);
        downloadCanvasPng(cv, 'thu-thoi-gian-' + activeLetter.createdAt + '.png', false);
      });
    }

    body.querySelector('#soulJoyForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = body.querySelector('#soulJoyInput');
      var txt = (inp.value || '').trim();
      if (!txt) { safeToast('Hãy viết vài chữ về điều làm bạn vui hôm nay nha!'); return; }
      if (!Array.isArray(soul.littleJoys)) soul.littleJoys = [];
      soul.littleJoys.unshift({ id: 'joy-' + Date.now(), text: txt, date: today });
      if (soul.littleJoys.length > MAX_LITTLE_JOYS) soul.littleJoys.pop();
      saveSoulData();
      inp.value = '';
      playSoulSfx('fold');
      safeToast('🌷 Đã cất mảnh ký ức dễ thương vào Lọ Biết Ơn!');
      renderJoysListOnly();
    });

    // VÁ LỖI MẤT CHỮ: chỉ cập nhật .active trên nút chọn màu sáp, KHÔNG re-render cả tab!
    body.querySelectorAll('[data-waxc]').forEach(function (b) {
      b.addEventListener('click', function () {
        waxChoiceColor = b.getAttribute('data-waxc');
        body.querySelectorAll('[data-waxc]').forEach(function (btn) {
          btn.classList.toggle('active', btn === b);
        });
        safePlaySound('tap');
      });
    });

    body.querySelector('#soulSealBtn').addEventListener('click', function () {
      var title = (body.querySelector('#soulTcTitle').value || '').trim() || 'Thư gửi chính mình thân thương';
      var content = (body.querySelector('#soulTcBody').value || '').trim();
      if (!content) {
        safeToast('Hãy viết vài dòng tâm sự trước khi đóng dấu sáp nha!');
        return;
      }
      var days = parseInt(body.querySelector('#soulTcDelay').value, 10) || 0;
      waxChoiceCrest = body.querySelector('#soulTcCrest').value || 'heart';
      var unlock = days === 0 ? today : addDaysKey(today, days);
      soul.timeCapsules.unshift({
        id: 'tc-' + Date.now(),
        title: title,
        body: content,
        from: 'Chính bạn ngày ' + formatVnDate(today),
        createdAt: today,
        unlockDate: unlock,
        waxColor: waxChoiceColor,
        crest: waxChoiceCrest,
        opened: false,
        emergencyOk: true
      });
      if (soul.timeCapsules.length > MAX_CAPSULES) soul.timeCapsules.pop();
      saveSoulData();
      playSoulSfx('wax');
      safeVibrate([18, 25]);
      safeToast(days === 0 ? '🕯️ CỘP! Đã niêm phong lá thư vỗ về!' : ('🕯️ CỘP! Đã niêm phong, hẹn gặp lại sau ' + days + ' ngày!'));
      renderCapsuleTab(body);
      updateDockBadge();
    });

    function tryOpenCapsule(id, forceOpen) {
      var item = soul.timeCapsules.find(function (c) { return c.id === id; });
      if (!item) return;
      if (!item.opened && item.unlockDate > today && !forceOpen) {
        safeToast('⏳ Lá thư này hẹn ngày ' + formatVnDate(item.unlockDate) + ' mới mở niêm phong nha!');
        playSoulSfx('tap');
        return;
      }
      if (!item.opened) {
        item.opened = true;
        saveSoulData();
        playSoulSfx('unseal');
        safeVibrate([15, 25, 15]);
        safeToast('💌 Đã bóc dấu sáp mở lá thư thời gian!');
        updateDockBadge();
      } else {
        playSoulSfx('fold');
      }
      selectedCapsuleId = item.id;
      renderCapsuleTab(body);
      body.scrollTop = 0;
    }

    body.querySelectorAll('[data-tcopen]').forEach(function (el) {
      el.addEventListener('click', function () { tryOpenCapsule(el.getAttribute('data-tcopen'), false); });
    });
    body.querySelectorAll('[data-tcforce]').forEach(function (el) {
      el.addEventListener('click', function () { tryOpenCapsule(el.getAttribute('data-tcforce'), true); });
    });
    body.querySelectorAll('[data-tcdel]').forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-tcdel');
        soul.timeCapsules = soul.timeCapsules.filter(function (c) { return c.id !== id; });
        if (selectedCapsuleId === id) selectedCapsuleId = null;
        saveSoulData();
        updateDockBadge();
        renderCapsuleTab(body);
      });
    });
  }

  /* --- TAB 3: TRẠM TRÀ TĨNH TÂM --- */
  function renderTeaTab(body) {
    if (!soul.teaStats) soul.teaStats = { totalCups: 0, breathSessions: 0, lastTeaId: 'matcha', lastQuote: '' };
    var curTea = getSelectedTeaObj();
    var quoteToShow = soul.teaStats.lastQuote || curTea.quotes[0];

    body.innerHTML =
      '<div class="soul-hint" style="text-align:center;">Góc trú ẩn dịu dàng sau những giờ chạy deadline. Khung cửa sổ tự đổi sắc nắng sớm, hoàng hôn hay trăng sao theo giờ thực trên máy bạn!</div>' +
      '<canvas id="soulTeaCanvas" class="soul-interactive-canvas" style="cursor:pointer;"></canvas>' +
      '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;">' +
        TEA_MENU.map(function (t) {
          return '<button type="button" class="soul-btn ' + (curTea.id === t.id ? 'accent' : '') + '" data-teaid="' + t.id + '" style="font-size:12px;">🍵 ' + escHtml(t.name) + '</button>';
        }).join('') +
      '</div>' +
      '<div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;">' +
        '<button type="button" class="soul-btn primary" id="soulBrewBtn">🫖 Pha tách trà mới &amp; Đọc lời nhắn đáy tách</button>' +
        '<button type="button" class="soul-btn mint" id="soulBreathToggleBtn">' + (teaSim.breathing ? '⏸️ Dừng nhịp thở' : '🌿 Bắt đầu nhịp thở 4-4-4') + '</button>' +
        '<button type="button" class="soul-btn" id="soulChimeToggleBtn" title="Âm chuông gió dẫn nhịp">🔔 Chuông: ' + (teaSim.soundChime ? 'BẬT' : 'TẮT') + '</button>' +
      '</div>' +
      '<div class="soul-card" style="text-align:center;background:#FFFDF7;">' +
        '<div style="font-family:var(--font-hand);font-size:11.5px;font-weight:900;color:var(--accent-1,#EC2B7A);margin-bottom:4px;">✨ LỜI NHẮN DƯỚI ĐÁY TÁCH (' + escHtml(curTea.name.toUpperCase()) + ') • ĐÃ THƯỞNG THỨC ' + soul.teaStats.totalCups + ' TÁCH</div>' +
        '<div style="font-family:var(--font-hand);font-size:14px;font-weight:700;line-height:1.45;">“' + escHtml(quoteToShow) + '”</div>' +
      '</div>';

    var cv = body.querySelector('#soulTeaCanvas');
    teaSim.canvas = cv;
    teaSim.lastFrameTs = 0;

    cv.addEventListener('click', function () {
      var b = body.querySelector('#soulBreathToggleBtn');
      if (b) b.click();
    });

    body.querySelectorAll('[data-teaid]').forEach(function (b) {
      b.addEventListener('click', function () {
        soul.teaStats.lastTeaId = b.getAttribute('data-teaid');
        var nextT = getSelectedTeaObj();
        soul.teaStats.lastQuote = pickOne(nextT.quotes);
        saveSoulData();
        playSoulSfx('tap');
        renderTeaTab(body);
      });
    });

    body.querySelector('#soulBrewBtn').addEventListener('click', function () {
      var t = getSelectedTeaObj();
      soul.teaStats.totalCups = (soul.teaStats.totalCups || 0) + 1;
      soul.teaStats.lastQuote = pickOne(t.quotes);
      saveSoulData();
      playSoulSfx('pour');
      safeVibrate(14);
      safeToast('🫖 Đã rót một tách ' + t.name + ' thơm ấm!');
      renderTeaTab(body);
    });

    body.querySelector('#soulBreathToggleBtn').addEventListener('click', function () {
      teaSim.breathing = !teaSim.breathing;
      if (teaSim.breathing) {
        teaSim.breathStartTs = performance.now();
        teaSim.lastPhaseIdx = -1;
        soul.teaStats.breathSessions = (soul.teaStats.breathSessions || 0) + 1;
        saveSoulData();
      }
      renderTeaTab(body);
    });

    body.querySelector('#soulChimeToggleBtn').addEventListener('click', function () {
      teaSim.soundChime = !teaSim.soundChime;
      safePlaySound('tap');
      renderTeaTab(body);
    });

    if (teaSim.raf) window.cancelAnimationFrame(teaSim.raf);
    teaSim.raf = window.requestAnimationFrame(stepTeaSanctuaryLoop);
  }

  /* --- TAB 4: NHẬT BÁO TUẦN --- */
  function renderTabloidTab(body) {
    var canShare = body.getAttribute('data-share') === '1';
    body.innerHTML =
      '<div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;">' +
        '<button type="button" class="soul-btn accent" id="soulTabloidRoll">🔄 Đổi góc giật tít</button>' +
        '<button type="button" class="soul-btn primary" id="soulTabloidPng">📸 Tải ảnh PNG nét cao</button>' +
        (canShare ? '<button type="button" class="soul-btn mint" id="soulTabloidShare">📤 Chia sẻ Story</button>' : '') +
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
      downloadCanvasPng(cv, 'nhat-bao-inkday-' + formatDateKeySafe(new Date()) + '.png', false);
    });
    var shareBtn = body.querySelector('#soulTabloidShare');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        downloadCanvasPng(cv, 'nhat-bao-inkday-' + formatDateKeySafe(new Date()) + '.png', true);
      });
    }
  }

  /* --- TAB 5: MÁY IN HÓA ĐƠN NGÀY --- */
  function renderReceiptTab(body) {
    if (!currentReceipt) currentReceipt = buildTodayReceiptData();
    var rc = currentReceipt;
    var canShare = body.getAttribute('data-share') === '1';

    var rowsHtml = rc.items.map(function (it) {
      return '<div class="soul-rc-row"><span>' + escHtml(it.name) + '</span><b>' + escHtml(it.val) + '</b></div>';
    }).join('');

    var archiveHtml = soul.receipts.length > 0
      ? '<div class="soul-card" style="margin-top:10px;">' +
          '<div class="soul-sec-head"><span>🗂️ Kho Hóa Đơn Đã Xé Lưu (' + soul.receipts.length + ')</span><span style="font-size:11px;opacity:0.7;">Chạm để xem lại</span></div>' +
          soul.receipts.slice(0, 8).map(function (r) {
            var isCur = r.id === rc.id;
            return '<div data-rcpick="' + escHtml(r.id) + '" style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding:6px 8px;border-radius:9px;cursor:pointer;background:' + (isCur ? 'var(--accent-3,#FEF08A)' : 'transparent') + ';border-bottom:1px dashed rgba(53,35,51,0.14);">' +
              '<span>🧾 Ngày ' + formatVnDate(r.date) + ' (' + r.doneCount + ' việc)</span><b>+' + r.totalXu + ' xu</b>' +
            '</div>';
          }).join('') +
        '</div>'
      : '';

    body.innerHTML =
      '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;">' +
        '<button type="button" class="soul-btn accent" id="soulPrintBtn">🖨️ In hóa đơn hôm nay</button>' +
        '<button type="button" class="soul-btn primary" id="soulTearBtn">✂️ Xé rẹt &amp; Lưu kho</button>' +
        '<button type="button" class="soul-btn" id="soulRcPngBtn">📸 Xuất PNG</button>' +
        (canShare ? '<button type="button" class="soul-btn mint" id="soulRcShareBtn">📤 Chia sẻ</button>' : '') +
      '</div>' +
      '<div class="soul-printer-head"><span><span class="soul-printer-led"></span> MÁY IN NHÂN PHẨM INK-80</span><span>THERMAL</span></div>' +
      '<div class="soul-printer-slot"></div>' +
      '<div class="soul-receipt-wrap">' +
        '<div class="soul-receipt-paper ' + (receiptTorn ? 'torn' : 'printing') + '" id="soulReceiptPaper">' +
          '<div style="display:flex;justify-content:center;margin-bottom:4px;"><span class="soul-ava" style="width:42px;height:42px;">' + getMascotSvgSticker('seal') + '</span></div>' +
          '<div style="text-align:center;font-weight:900;font-size:14px;">★ INKDAY SOUL MART ★</div>' +
          '<div style="text-align:center;font-size:10.5px;margin-bottom:6px;">BIÊN LAI NHÂN PHẨM • ' + formatVnDate(rc.date) + '</div>' +
          '<div style="border-top:1.5px dashed #352333;margin:6px 0;"></div>' +
          rowsHtml +
          '<div style="border-top:1.5px dashed #352333;margin:6px 0;"></div>' +
          '<div class="soul-rc-row" style="font-size:13px;"><b>TỔNG THU HOẠCH</b><b style="color:#EC2B7A;">+' + rc.totalXu + ' XU</b></div>' +
          '<div style="margin-top:8px;font-size:11.5px;font-family:var(--font-hand,sans-serif);">' + escHtml(rc.cashierNote) + '</div>' +
          '<div style="text-align:center;letter-spacing:2px;margin-top:8px;font-weight:900;">||| || ||| | |||| ||| ||</div>' +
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
        if (soul.receipts.length > MAX_RECEIPTS) soul.receipts.pop();
        saveSoulData();
      }
      safeToast('✂️ Xé rẹt! Đã cất Biên Lai Nhân Phẩm vào kho!');
      setTimeout(function () { if (isModalOpen && activeTab === 'receipt') renderReceiptTab(body); }, 460);
    });

    body.querySelector('#soulRcPngBtn').addEventListener('click', function () {
      var pngCv = renderReceiptToPngCanvas(currentReceipt);
      downloadCanvasPng(pngCv, 'hoa-don-inkday-' + currentReceipt.date + '.png', false);
    });
    var shareBtn = body.querySelector('#soulRcShareBtn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var pngCv = renderReceiptToPngCanvas(currentReceipt);
        downloadCanvasPng(pngCv, 'hoa-don-inkday-' + currentReceipt.date + '.png', true);
      });
    }
    body.querySelectorAll('[data-rcpick]').forEach(function (row) {
      row.addEventListener('click', function () {
        var picked = soul.receipts.find(function (r) { return r.id === row.getAttribute('data-rcpick'); });
        if (picked) {
          currentReceipt = picked;
          receiptTorn = false;
          safePlaySound('tap');
          renderReceiptTab(body);
        }
      });
    });
  }

  /* --- TAB 6: DẠ QUANG & NOTE (ĐÃ VÁ MẤT CHỮ KHI ĐỔI MÀU / BẬT MỰC UV) --- */
  function renderNotesTab(body) {
    body.innerHTML =
      '<div class="soul-card">' +
        '<div class="soul-sec-head"><span id="soulHlCountLbl">🖍️ Bút Dạ Quang Mildliner tô Lịch tháng (' + Object.keys(soul.highlights).length + ' ngày)</span></div>' +
        '<div class="soul-hint">Hỗ trợ cả <b>nhấn giữ kéo chuột</b> trên máy tính lẫn <b>quẹt ngón tay</b> trên điện thoại để tô màu một dải nhiều ngày liên tiếp!</div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:9px;">' +
          HL_COLORS.map(function (c) {
            return '<button type="button" class="soul-swatch ' + (activeHlColor === c.id ? 'active' : '') + '" data-hlc="' + c.id + '" style="background:' + c.hex + ';" title="' + escHtml(c.label) + '">' + (c.id === 'erase' ? '✕' : '') + '</button>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
          '<button type="button" class="soul-btn primary" id="soulStartPaint">🖍️ Ra ngoài Lịch chính để tô màu</button>' +
          '<button type="button" class="soul-btn" id="soulClearHl">🧹 Tẩy sạch lịch</button>' +
        '</div>' +
      '</div>' +

      '<div class="soul-card">' +
        '<div class="soul-sec-head"><span>📝 Giấy Note Dán Washi &amp; Mực Tàng Hình UV</span></div>' +
        '<textarea id="soulNoteInput" class="soul-input" rows="2" maxlength="160" placeholder="Ghi câu nhắc nhở dễ thương, bí mật nhỏ hoặc điều tâm đắc..." style="resize:none;"></textarea>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:7px;flex-wrap:wrap;margin-top:8px;">' +
          '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
            [['yellow', '#FEF08A'], ['pink', '#FBCFE8'], ['mint', '#A7F3D0'], ['sky', '#BAE6FD'], ['lilac', '#E9D5FF']].map(function (nc) {
              return '<button type="button" class="soul-swatch ' + (noteColorChoice === nc[0] ? 'active' : '') + '" data-ncol="' + nc[0] + '" style="background:' + nc[1] + ';width:24px;height:24px;"></button>';
            }).join('') +
            '<button type="button" class="soul-btn ' + (noteSecretChoice ? 'primary' : '') + '" id="soulSecretToggle" style="padding:4px 9px;min-height:30px;font-size:11.5px;">🔦 Mực UV: ' + (noteSecretChoice ? 'BẬT' : 'TẮT') + '</button>' +
          '</div>' +
          '<button type="button" class="soul-btn accent" id="soulAddNoteBtn">+ Dán Note</button>' +
        '</div>' +
        '<div class="soul-notes-grid" id="soulNotesGrid"></div>' +
      '</div>';

    function renderNotesGridOnly() {
      var grid = body.querySelector('#soulNotesGrid');
      if (!grid) return;
      var sortedNotes = (soul.stickyNotes || []).slice().sort(function (a, b) {
        return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
      });
      grid.innerHTML = sortedNotes.map(function (n) {
        return (
          '<div class="soul-sticky soul-sticky-' + escHtml(n.color || 'yellow') + (n.pinned ? ' pinned' : '') + '" data-nid="' + escHtml(n.id) + '">' +
            '<button type="button" data-npin="' + escHtml(n.id) + '" style="position:absolute;top:4px;left:5px;border:none;background:transparent;cursor:pointer;font-size:12px;opacity:' + (n.pinned ? '1' : '0.45') + ';" title="Ghim lên đầu">📌</button>' +
            '<button type="button" data-ndel="' + escHtml(n.id) + '" style="position:absolute;top:4px;right:5px;border:none;background:transparent;font-weight:900;cursor:pointer;font-size:12px;color:#2C1D2E;" title="Gỡ note">✕</button>' +
            '<div class="' + (n.secret ? 'soul-sticky-secret-text' : '') + '" style="margin-top:4px;">' + escHtml(n.text) + '</div>' +
            (n.secret ? '<div style="font-size:10px;margin-top:7px;opacity:0.78;color:#6B21A8;">🔦 Chạm / Rê đèn UV để đọc</div>' : '') +
          '</div>'
        );
      }).join('');

      grid.querySelectorAll('[data-npin]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var id = b.getAttribute('data-npin');
          var target = soul.stickyNotes.find(function (x) { return x.id === id; });
          if (target) {
            target.pinned = !target.pinned;
            saveSoulData();
            safePlaySound('tap');
            renderNotesGridOnly();
          }
        });
      });

      grid.querySelectorAll('[data-ndel]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var id = b.getAttribute('data-ndel');
          soul.stickyNotes = soul.stickyNotes.filter(function (x) { return x.id !== id; });
          saveSoulData();
          playSoulSfx('tear');
          renderNotesGridOnly();
        });
      });

      grid.querySelectorAll('.soul-sticky').forEach(function (card) {
        card.addEventListener('pointermove', function (ev) {
          var rect = card.getBoundingClientRect();
          var px = Math.round(((ev.clientX - rect.left) / Math.max(1, rect.width)) * 100);
          var py = Math.round(((ev.clientY - rect.top) / Math.max(1, rect.height)) * 100);
          card.style.setProperty('--uv-x', px + '%');
          card.style.setProperty('--uv-y', py + '%');
        });
        card.addEventListener('click', function () {
          if (card.querySelector('.soul-sticky-secret-text')) {
            card.classList.toggle('uv-revealed');
            playSoulSfx('tap');
          }
        });
      });
    }

    renderNotesGridOnly();

    // VÁ LỖI MẤT CHỮ: đổi màu / bật UV chỉ cập nhật trạng thái nút, không đụng vào #soulNoteInput
    body.querySelectorAll('[data-hlc]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeHlColor = b.getAttribute('data-hlc');
        body.querySelectorAll('[data-hlc]').forEach(function (btn) {
          btn.classList.toggle('active', btn === b);
        });
        safePlaySound('tap');
      });
    });

    body.querySelector('#soulStartPaint').addEventListener('click', function () {
      closeSoulModal();
      setDirectPaintMode(true);
      applyCalendarHighlights();
      safeToast('🖍️ Chạm hoặc kéo quẹt qua các ô ngày trên Lịch để tô màu!');
    });

    body.querySelector('#soulClearHl').addEventListener('click', function () {
      soul.highlights = {};
      saveSoulData();
      applyCalendarHighlights();
      var lbl = body.querySelector('#soulHlCountLbl');
      if (lbl) lbl.textContent = '🖍️ Bút Dạ Quang Mildliner tô Lịch tháng (0 ngày)';
      safeToast('🧹 Đã tẩy sạch nét dạ quang trên lịch.');
    });

    body.querySelectorAll('[data-ncol]').forEach(function (b) {
      b.addEventListener('click', function () {
        noteColorChoice = b.getAttribute('data-ncol');
        body.querySelectorAll('[data-ncol]').forEach(function (btn) {
          btn.classList.toggle('active', btn === b);
        });
        safePlaySound('tap');
      });
    });

    var secBtn = body.querySelector('#soulSecretToggle');
    secBtn.addEventListener('click', function () {
      noteSecretChoice = !noteSecretChoice;
      secBtn.classList.toggle('primary', noteSecretChoice);
      secBtn.textContent = '🔦 Mực UV: ' + (noteSecretChoice ? 'BẬT' : 'TẮT');
      safePlaySound('tap');
    });

    body.querySelector('#soulAddNoteBtn').addEventListener('click', function () {
      var inp = body.querySelector('#soulNoteInput');
      var txt = (inp.value || '').trim();
      if (!txt) { safeToast('Gõ vài chữ lên tờ giấy note trước nha!'); return; }
      soul.stickyNotes.unshift({
        id: 'sn-' + Date.now(),
        text: txt,
        color: noteColorChoice,
        secret: noteSecretChoice,
        pinned: false,
        createdAt: formatDateKeySafe(new Date())
      });
      if (soul.stickyNotes.length > MAX_STICKY_NOTES) soul.stickyNotes.pop();
      saveSoulData();
      inp.value = '';
      playSoulSfx('fold');
      renderNotesGridOnly();
    });
  }

  /* --- TAB 7: GẤP GIẤY ĐÔNG - TÂY - NAM - BẮC --- */
  function renderOrigamiTab(body) {
    clearOrigamiAnim();
    origamiState.phase = 'idle';

    var runningBanner = origamiState.focusEndTs > Date.now()
      ? '<div id="soul5MinDisplay" style="font-size:13px;font-weight:900;margin-top:6px;color:#059669;"></div>' +
        '<div style="margin-top:6px;"><button type="button" class="soul-btn" id="soulStop5MinBtn">⏹️ Dừng đồng hồ 5 phút</button></div>'
      : '';

    body.innerHTML =
      '<div style="display:flex;gap:6px;justify-content:center;margin-bottom:9px;flex-wrap:wrap;">' +
        '<button type="button" class="soul-btn ' + (origamiState.mode === 'task' ? 'primary' : '') + '" data-omode="task">🎯 Bốc việc chưa làm</button>' +
        '<button type="button" class="soul-btn ' + (origamiState.mode === 'reward' ? 'primary' : '') + '" data-omode="reward">🍵 Bốc kèo tự thưởng</button>' +
        '<button type="button" class="soul-btn ' + (origamiState.mode === 'heal' ? 'primary' : '') + '" data-omode="heal">💝 Bốc lời nhắn chữa lành</button>' +
      '</div>' +
      '<div class="soul-hint" style="text-align:center;margin-bottom:6px;">Chạm trực tiếp vào 4 cánh giấy <b>ĐÔNG • TÂY • NAM • BẮC</b> hoặc chọn một con số may mắn!</div>' +
      '<canvas id="soulOrigamiCanvas" class="soul-interactive-canvas" style="cursor:pointer;"></canvas>' +
      '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;">' +
        [3, 4, 5, 6, 7, 8].map(function (num) {
          return '<button type="button" class="soul-btn accent" data-ostep="' + num + '">Số ' + num + '</button>';
        }).join('') +
      '</div>' +
      '<div id="soulOrigamiResult" class="soul-card" style="text-align:center;font-family:var(--font-hand);font-size:13.5px;font-weight:800;">' +
        '<div>🔺 Chạm vào cánh giấy hoặc chọn số để mở quẻ!</div>' +
        runningBanner +
      '</div>';

    var cv = body.querySelector('#soulOrigamiCanvas');
    drawOrigamiCanvas(cv);

    if (origamiState.focusEndTs > Date.now()) {
      syncFocusTimerDisplay();
      var stopBtn = body.querySelector('#soulStop5MinBtn');
      if (stopBtn) {
        stopBtn.addEventListener('click', function () {
          clearFocusStarterTimer();
          var d = document.getElementById('soul5MinDisplay');
          if (d) d.textContent = '⏸️ Đã dừng đồng hồ khởi động.';
          stopBtn.style.display = 'none';
          safePlaySound('tap');
        });
      }
    }

    cv.addEventListener('click', function (e) {
      var r = cv.getBoundingClientRect();
      var lx = e.clientX - r.left - r.width * 0.5;
      var ly = e.clientY - r.top - r.height * 0.5;
      var steps = (lx < 0 && ly < 0) ? 4 : ((lx >= 0 && ly < 0) ? 5 : ((lx < 0 && ly >= 0) ? 6 : 7));
      runOrigamiPick(steps, cv);
    });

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

  function openSoulModal(tab) {
    if (tab && VALID_TABS.indexOf(tab) !== -1) activeTab = tab;
    if (isDirectPaintMode) setDirectPaintMode(false);
    isModalOpen = true;
    renderSoulModal();
    var m = document.getElementById('inkSoulModal');
    if (m) m.classList.add('open');
  }

  function closeSoulModal() {
    isModalOpen = false;
    var m = document.getElementById('inkSoulModal');
    if (m) m.classList.remove('open');
    stopActiveTabLoops();
  }

  /* --------------------------------------------------------------------------
     15. GẮN KHAY TIỆN ÍCH, OBSERVER AN TOÀN, ĐỒNG BỘ PIXEL LIVE & PHÍM TẮT
     -------------------------------------------------------------------------- */
  var isSyncingTray = false;

  function refreshButtonDoodleIcons() {
    var svg = getMascotSvgSticker('book');
    ['soulDockBtn', 'soulStandaloneFab'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (!btn) return;
      var iconWrap = btn.querySelector('.soul-btn-doodle');
      if (iconWrap) iconWrap.innerHTML = svg;
    });
  }

  function updateDockBadge() {
    var total = (soul.chatUnread || 0) + countReadyTimeCapsules();
    ['soulDockBadge', 'soulFabBadge'].forEach(function (bid) {
      var badge = document.getElementById(bid);
      if (!badge) return;
      if (total > 0) {
        badge.textContent = total > 9 ? '9+' : String(total);
        badge.classList.add('show');
      } else {
        badge.textContent = '';
        badge.classList.remove('show');
      }
    });

    var tabsBar = document.getElementById('soulTabsBar');
    if (tabsBar) {
      var defs = getTabDefinitions();
      defs.forEach(function (d) {
        var tabBtn = tabsBar.querySelector('[data-st="' + d.id + '"]');
        if (!tabBtn) return;
        var existingDot = tabBtn.querySelector('.soul-tab-dot');
        if (d.dot && !existingDot) {
          var sp = document.createElement('span');
          sp.className = 'soul-tab-dot';
          sp.title = 'Có tin mới';
          tabBtn.appendChild(sp);
        } else if (!d.dot && existingDot && existingDot.parentNode) {
          existingDot.parentNode.removeChild(existingDot);
        }
      });
    }

    if (!isSyncingTray && window.InkDayTidy && typeof window.InkDayTidy.refresh === 'function') {
      isSyncingTray = true;
      try { window.InkDayTidy.refresh(); } catch (_) {}
      setTimeout(function () { isSyncingTray = false; }, 0);
    }
  }

  function mountSoulButtonInUtilityTray() {
    var tidyItems = document.getElementById('tidyItems');
    if (!tidyItems) return false;

    var oldFab = document.getElementById('soulStandaloneFab');
    if (oldFab && oldFab.parentNode) oldFab.parentNode.removeChild(oldFab);

    var btn = document.getElementById('soulDockBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'soulDockBtn';
      btn.className = 'tidy-adopted-btn tidy-order-1';
      btn.innerHTML = '<span class="soul-btn-doodle">' + getMascotSvgSticker('book') + '</span>Sổ Có Hồn<span class="badge" id="soulDockBadge"></span>';
      btn.addEventListener('click', function () {
        safePlaySound('tap');
        openSoulModal();
      });
    }
    if (btn.parentNode !== tidyItems) tidyItems.appendChild(btn);

    var tray = document.getElementById('inkdayUtilityTray');
    if (tray) tray.classList.remove('tidy-empty');
    var dockBtn = document.getElementById('tidyDockBtn');
    if (dockBtn) dockBtn.classList.remove('tidy-empty-btn');

    updateDockBadge();
    return true;
  }

  function ensureStandaloneFallbackFab() {
    if (document.getElementById('tidyItems') || document.getElementById('soulDockBtn')) return;
    if (document.getElementById('soulStandaloneFab')) return;
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'soulStandaloneFab';
    fab.innerHTML = '<span class="soul-btn-doodle">' + getMascotSvgSticker('book') + '</span>Sổ Có Hồn<span class="badge" id="soulFabBadge"></span>';
    fab.addEventListener('click', function () {
      safePlaySound('tap');
      openSoulModal();
    });
    document.body.appendChild(fab);
    updateDockBadge();
  }

  // Theo dõi số lần vào Tủ Đồ trong ngày để Hội Nói Xấu bóc phốt đúng sự thật
  document.addEventListener('click', function (e) {
    var t = closestSafe(e.target, '.bottom-dock button, #btnShop, #btnOpenShop');
    if (t && /tủ\s*(đồ|thỏ)/i.test(t.textContent || '')) {
      var today = formatDateKeySafe(new Date());
      if (!soul.wardrobeVisitsToday || soul.wardrobeVisitsToday.date !== today) {
        soul.wardrobeVisitsToday = { date: today, count: 0 };
      }
      soul.wardrobeVisitsToday.count += 1;
      saveSoulData();
    }
  }, { passive: true });

  function ensureRenderAllHook() {
    if (typeof window.renderAll === 'function' && !window.renderAll.__soulWrappedV21) {
      var prevRenderAll = window.renderAll;
      var wrapped = function () {
        var res = prevRenderAll.apply(this, arguments);
        applyCalendarHighlights();
        mountSoulButtonInUtilityTray();
        return res;
      };
      wrapped.__soulWrappedV21 = true;
      window.renderAll = wrapped;
    }
  }

  // VÁ OBSERVER: bỏ qua mutation bên trong modal/paintBar, chống vòng lặp đệ quy
  var syncRafScheduled = false;
  var pendingNeedCal = false;
  var pendingNeedTray = false;

  function attachCalendarAndModeObservers() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;

    var domObs = new MutationObserver(function (mutations) {
      if (isSyncingTray) return;
      for (var i = 0; i < mutations.length; i++) {
        var tgt = mutations[i].target;
        if (!tgt || tgt.nodeType !== 1) continue;
        if (closestSafe(tgt, '#inkSoulModal, #soulPaintBar, #soulFallbackToast')) continue;

        if (tgt.id === 'tidyItems' || tgt.id === 'inkdayUtilityTray') {
          pendingNeedTray = true;
        }
        if (
          (tgt.classList && (tgt.classList.contains('cal-grid') || tgt.classList.contains('calendar-grid'))) ||
          tgt.id === 'calGrid' || tgt.id === 'calendarGrid'
        ) {
          pendingNeedCal = true;
        }
      }
      if ((pendingNeedCal || pendingNeedTray) && !syncRafScheduled) {
        syncRafScheduled = true;
        window.requestAnimationFrame(function () {
          syncRafScheduled = false;
          if (pendingNeedTray) {
            pendingNeedTray = false;
            isSyncingTray = true;
            try { mountSoulButtonInUtilityTray(); } catch (_) {}
            isSyncingTray = false;
          }
          if (pendingNeedCal) {
            pendingNeedCal = false;
            applyCalendarHighlights();
          }
        });
      }
    });
    domObs.observe(document.body, { childList: true, subtree: true });

    // Theo dõi chuyển đổi chế độ Vẽ tay <-> Pixel 8-bit trực tiếp (html.px-mode)
    var lastPxState = isPixelMode();
    var modeObs = new MutationObserver(function () {
      var curPx = isPixelMode();
      if (curPx === lastPxState) return;
      lastPxState = curPx;
      refreshButtonDoodleIcons();
      if (isModalOpen) renderSoulModal();
    });
    modeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }

  // Phím tắt PC (ĐÃ VÁ: không cướp phím 1-6 khi đang gõ text!)
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (isModalOpen) closeSoulModal();
      if (isDirectPaintMode) setDirectPaintMode(false);
      return;
    }
    if (e.altKey && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      if (isModalOpen) closeSoulModal();
      else openSoulModal();
      return;
    }
    if (isDirectPaintMode && !isTypingElement(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var idx = parseInt(e.key, 10);
      if (idx >= 1 && idx <= HL_COLORS.length) {
        activeHlColor = HL_COLORS[idx - 1].id;
        renderPaintBar();
        safePlaySound('tap');
      }
    }
  });

  // Cập nhật chuẩn lastVisitTs khi rời tab & kiểm tra Auto-Chat khi quay lại
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      persistLastVisit();
    } else {
      checkAndRunAutoChat(false);
      updateChatCountdownUi();
    }
  });
  window.addEventListener('pagehide', persistLastVisit);

  /* --------------------------------------------------------------------------
     16. KHỞI CHẠY & PUBLIC API (window.InkDaySoul v2.1)
     -------------------------------------------------------------------------- */
  function bootSoulAddon() {
    injectSoulStyles();
    ensureDailyChat();
    checkAndRunAutoChat(false);
    persistLastVisit();

    // Chu kỳ kiểm tra tự động mỗi 30 giây để kích hoạt đợt 8 chuyện đúng mốc 20 phút
    if (autoChatTickTimer) clearInterval(autoChatTickTimer);
    autoChatTickTimer = setInterval(function () {
      checkAndRunAutoChat(false);
      if (isModalOpen && activeTab === 'chat') updateChatCountdownUi();
    }, 30000);

    ensureRenderAllHook();
    mountSoulButtonInUtilityTray();
    applyCalendarHighlights();
    attachCalendarAndModeObservers();

    setTimeout(function () {
      ensureRenderAllHook();
      mountSoulButtonInUtilityTray();
      applyCalendarHighlights();
    }, 350);
    setTimeout(function () {
      ensureRenderAllHook();
      if (!mountSoulButtonInUtilityTray()) ensureStandaloneFallbackFab();
      applyCalendarHighlights();
    }, 1300);
    setTimeout(function () {
      ensureRenderAllHook();
      mountSoulButtonInUtilityTray();
      applyCalendarHighlights();
    }, 2800);
  }

  window.InkDaySoul = {
    version: '2.1',
    open: openSoulModal,
    close: closeSoulModal,
    triggerAutoGossip: function () { return checkAndRunAutoChat(true); },
    refreshHighlights: applyCalendarHighlights
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSoulAddon);
  } else {
    bootSoulAddon();
  }
})();
