/* ============================================================================
   INKDAY SOUL ADD-ON v2.0 (inkday-soul-addon.js — "SỔ CÓ HỒN" 10 TRONG 1)
   Bản nâng cấp toàn diện: Nét vẽ tay độc quyền (Hand-Inked Sketchbook & Pastel
   Watercolor), tương thích mượt mà cả Máy tính (Desktop Open-Notebook + Phím tắt
   + Kéo thả chuột) lẫn Điện thoại (Bottom-Sheet chuẩn Safe-Area + Cảm ứng vuốt
   + Nghiêng & Lắc vật lý + Web Share), đồng bộ 100% Vẽ tay, Pixel 8-bit & Dark!

   Trọn bộ 10 tính năng giàu cảm xúc:
     1. 💬 Hội Nói Xấu Linh Vật (Avatar vẽ tay độc quyền + Bắt quả tang thu hồi + Chat tự do)
     2. 📰 Nhật Báo InkDay Weekly (Minh họa phóng sự vẽ tay + Góc vinh danh nỗ lực + Xuất PNG)
     3. 🧾 Máy In Hóa Đơn Nhân Phẩm (Thu ngân Hải Cẩu vẽ tay + Phiếu giảm áp lực + Kho lưu & PNG)
     4. 📮 Bưu Thiếp Đi Bụi (10 danh thắng vẽ tay riêng biệt + Ghi tái bút kỷ niệm + Xuất PNG)
     5. 🖍️ Bút Dạ Quang & Sticky Note UV (Quẹt kéo tô lịch PC/Mobile + Ghim note + Đèn soi UV)
     6. ⭐ Hũ Sao Giấy Gấp Tay 2D (Sao phồng vẽ mặt kawaii + Kéo ném sao + Nghiêng/Lắc + Tự gấp sao ước)
     7. 🔺 Gấp Giấy Đông-Tây-Nam-Bắc (Hoạt ảnh 60fps + Chạm cánh giấy + 3 chế độ + Đồng hồ 5 phút khởi động)
     8. 🛂 Hộ Chiếu Thời Gian (12 con dấu cao su SVG vẽ tay độc quyền + Đóng mộc CỘP! + Xuất Hộ chiếu PNG)
     9. 💌 Hộp Thư Thời Gian & Lọ Điều Nhỏ Bé (Thư gửi tương lai đóng dấu sáp + Nhật ký biết ơn tự kết sao)
    10. 🍵 Trạm Trà Tĩnh Tâm (Pha 4 vị trà vẽ tay theo giờ thực + Nhịp thở 4-4-4 chữa lành + Quẻ đáy tách)

   Chuẩn ES2017 sạch 100% cho Safari iOS / Android / Chrome / Edge, bảo toàn
   100% dữ liệu cũ (inkday_soul_v1), gắn gọn vào khay Tiện ích (#tidyItems).
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_SOUL_V1_LOADED__ || window.__INKDAY_SOUL_V2_LOADED__) return;
  window.__INKDAY_SOUL_V1_LOADED__ = true;
  window.__INKDAY_SOUL_V2_LOADED__ = true;

  var STORAGE_KEY = 'inkday_soul_v1';
  var DATA_VERSION = 2;

  /* --------------------------------------------------------------------------
     1. HÀM TIỆN ÍCH AN TOÀN & TƯƠNG THÍCH HOST APP 100%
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
    // Fallback toast tự thân nếu chạy độc lập hoặc host chưa gắn showToast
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
    // Dự phòng đọc từ tiêu đề lịch trên DOM nếu biến cục bộ đóng gói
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

  /* Chuẩn hóa Canvas HiDPI sắc nét trên cả MacBook Retina & iPhone 3x */
  function setupHiDPICanvas(canvas, logicalW, logicalH, maxDpr) {
    if (!canvas) return null;
    var dpr = isPixelMode() ? 1 : clampNum(window.devicePixelRatio || 1, 1, maxDpr || 2.5);
    var bw = Math.round(logicalW * dpr);
    var bh = Math.round(logicalH * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    canvas.setAttribute('data-lw', String(logicalW));
    canvas.setAttribute('data-lh', String(logicalH));
    var g = canvas.getContext('2d');
    if (!g) return null;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = !isPixelMode();
    return g;
  }

  /* --------------------------------------------------------------------------
     2. WEB AUDIO API — ÂM THANH CƠ HỌC & CHUÔNG GIÓ TRÀ THIỀN OFFLINE 100%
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
        g.gain.linearRampToValueAtTime(vol || 0.038, now + delay + 0.012);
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

      if (kind === 'tap') {
        tone(640, 0, 0.055, 'sine', 0.025, 820);
      } else if (kind === 'print') {
        for (var i = 0; i < 8; i++) {
          noise(i * 0.072, 0.038, 2200 + (i % 3) * 400, 0.03, 3.0);
          tone(420 + (i % 2) * 90, i * 0.072, 0.034, 'square', 0.012);
        }
      } else if (kind === 'tear') {
        noise(0, 0.24, 3200, 0.06, 1.4);
        noise(0.06, 0.16, 4800, 0.042, 2.0);
      } else if (kind === 'stamp' || kind === 'wax') {
        tone(145, 0, 0.14, 'triangle', 0.085, 54);
        noise(0, 0.075, 880, 0.05, 1.0);
        if (kind === 'wax') tone(520, 0.08, 0.14, 'sine', 0.028, 690);
      } else if (kind === 'unseal') {
        noise(0, 0.11, 2800, 0.038, 1.8);
        tone(523.25, 0.05, 0.18, 'triangle', 0.038);
        tone(659.25, 0.14, 0.18, 'triangle', 0.038);
        tone(783.99, 0.23, 0.22, 'triangle', 0.044);
        tone(1046.5, 0.34, 0.32, 'sine', 0.04);
      } else if (kind === 'fold') {
        noise(0, 0.08, 2400, 0.034, 2.2);
        tone(560, 0.01, 0.07, 'sine', 0.024, 740);
      } else if (kind === 'chat') {
        tone(680, 0, 0.085, 'sine', 0.034, 940);
      } else if (kind === 'clink') {
        tone(1460 + Math.random() * 460, 0, 0.12, 'sine', 0.024, 2020);
      } else if (kind === 'pour') {
        for (var p = 0; p < 6; p++) {
          noise(p * 0.065, 0.07, 1100 + p * 160, 0.024, 2.6);
          tone(360 + p * 55, p * 0.065, 0.06, 'sine', 0.015);
        }
      } else if (kind === 'chime') {
        tone(528, 0, 0.65, 'sine', 0.026);
        tone(792, 0.08, 0.55, 'sine', 0.018);
      } else if (kind === 'reveal') {
        tone(523.25, 0, 0.12, 'triangle', 0.038);
        tone(659.25, 0.09, 0.12, 'triangle', 0.038);
        tone(783.99, 0.18, 0.2, 'triangle', 0.046);
      }
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
     3. XUẤT & CHIA SẺ ẢNH PNG ĐA NỀN TẢNG (PC DOWNLOAD + MOBILE SHARE + PREVIEW)
     -------------------------------------------------------------------------- */
  function showImageFallbackPreview(dataUrl, filename) {
    var old = document.getElementById('soulImgPreviewOverlay');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var wrap = document.createElement('div');
    wrap.id = 'soulImgPreviewOverlay';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:10099;background:rgba(18,14,28,0.82);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;gap:12px;';
    wrap.innerHTML =
      '<div style="color:#FFFDF7;font-family:var(--font-hand,sans-serif);font-size:14px;font-weight:800;text-align:center;">📱 Nhấn giữ vào ảnh bên dưới để Lưu về máy / Chia sẻ (' + escHtml(filename) + ')</div>' +
      '<img src="' + dataUrl + '" alt="Preview" style="max-width:min(92vw,460px);max-height:72vh;border-radius:14px;border:3px solid #FFFDF7;box-shadow:0 12px 32px rgba(0,0,0,0.4);" />' +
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
          // Ưu tiên Web Share API trên điện thoại khi người dùng bấm nút Chia sẻ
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
          // Tải qua Blob URL sạch sẽ cho cả PC & Safari iOS 15+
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
      var dataUrl = canvas.toDataURL('image/png');
      showImageFallbackPreview(dataUrl, safeName);
      playSoulSfx('reveal');
    } catch (_) {
      safeToast('Không xuất trực tiếp được trên trình duyệt này, bạn chụp màn hình giúp mình nha!');
    }
  }

  /* --------------------------------------------------------------------------
     4. LƯU TRỮ DỮ LIỆU TƯƠNG THÍCH NGƯỢC 100% (inkday_soul_v1 -> v2)
     -------------------------------------------------------------------------- */
  function createDefaultCapsules() {
    var today = formatDateKeySafe(new Date());
    return [
      {
        id: 'tc-welcome-v2',
        title: 'Gửi người đang cố gắng mỗi ngày ✨',
        body: 'Chào chủ sổ thân thương!\nDù hôm nay bạn tick được thật nhiều việc hay chỉ vừa đủ sức đi qua một ngày dài, tụi mình (Bé Thỏ, Hải Cẩu & Thiên Nga) vẫn muốn nhắc rằng: Bạn đã làm rất tốt rồi đó.\nHãy cứ bước từng bước nhỏ, uống đủ nước và dịu dàng với chính mình nha!',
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
    return {
      version: DATA_VERSION,
      lastVisitTs: Date.now(),
      chatUnread: 1,
      chatLastDay: '',
      chatLog: [],
      highlights: {},        // { 'YYYY-MM-DD': 'pink'|'mint'|'yellow'|'lavender'|'sky' }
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
      // Dữ liệu mới v2.0 giàu ý nghĩa
      customStars: [],       // [{ id, title, kind: 'wish'|'gratitude', color, date }]
      littleJoys: [],        // [{ id, text, tag, date }]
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
      out.chatLog = Array.isArray(p.chatLog) ? p.chatLog.slice(-45) : [];
      out.highlights = (p.highlights && typeof p.highlights === 'object') ? p.highlights : {};
      out.stickyNotes = Array.isArray(p.stickyNotes) ? p.stickyNotes.slice(0, 24).map(function (n) {
        return {
          id: n.id || ('sn-' + Math.random().toString(36).slice(2, 8)),
          text: String(n.text || ''),
          color: n.color || 'yellow',
          secret: Boolean(n.secret),
          pinned: Boolean(n.pinned),
          createdAt: n.createdAt || formatDateKeySafe(new Date())
        };
      }) : def.stickyNotes;
      out.receipts = Array.isArray(p.receipts) ? p.receipts.slice(0, 20) : [];
      out.postcards = Array.isArray(p.postcards) ? p.postcards.slice(0, 32) : [];
      out.unreadPostcards = Math.max(0, Math.floor(Number(p.unreadPostcards) || 0));
      out.stampedVisas = Array.isArray(p.stampedVisas) ? p.stampedVisas.slice() : ['visa-arrival'];
      if (out.stampedVisas.indexOf('visa-arrival') === -1) out.stampedVisas.unshift('visa-arrival');
      if (p.wardrobeVisitsToday && typeof p.wardrobeVisitsToday === 'object') out.wardrobeVisitsToday = p.wardrobeVisitsToday;
      if (p.postponeCountToday && typeof p.postponeCountToday === 'object') out.postponeCountToday = p.postponeCountToday;

      // Trường mới v2.0 (tự khởi tạo mượt nếu nâng cấp từ v1.0)
      out.customStars = Array.isArray(p.customStars) ? p.customStars.slice(-40) : [];
      out.littleJoys = Array.isArray(p.littleJoys) ? p.littleJoys.slice(0, 50) : [];
      out.timeCapsules = Array.isArray(p.timeCapsules) && p.timeCapsules.length > 0
        ? p.timeCapsules.slice(0, 25)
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

  function countReadyTimeCapsules() {
    var today = formatDateKeySafe(new Date());
    if (!Array.isArray(soul.timeCapsules)) return 0;
    return soul.timeCapsules.filter(function (tc) {
      return tc && !tc.opened && tc.unlockDate <= today;
    }).length;
  }

  /* --------------------------------------------------------------------------
     5. CSS ĐA THIẾT BỊ (PC OPEN-NOTEBOOK + MOBILE BOTTOM-SHEET + PIXEL & DARK)
     -------------------------------------------------------------------------- */
  function injectSoulStyles() {
    if (document.getElementById('inkdaySoulStyles')) return;
    var css = document.createElement('style');
    css.id = 'inkdaySoulStyles';
    css.textContent = `
      /* Fallback Toast khi chạy độc lập */
      #soulFallbackToast {
        position: fixed;
        bottom: calc(22px + env(safe-area-inset-bottom, 0px));
        left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: #221A26;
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

      /* Nút Sổ Có Hồn trong khay Tiện ích (#inkdayUtilityTray) & Fallback Pill */
      #inkdayUtilityTray #soulDockBtn,
      #soulStandaloneFab {
        background: linear-gradient(135deg, #FFE4F2 0%, #FEF3C7 100%) !important;
        color: #221A26 !important;
        position: relative !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
      }
      #soulStandaloneFab {
        position: fixed !important;
        right: 14px;
        bottom: calc(16px + env(safe-area-inset-bottom, 0px));
        z-index: 9980;
        padding: 8px 13px;
        border-radius: 999px;
        border: 2.4px solid #221A26;
        box-shadow: 3px 4px 0px #221A26;
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
      }
      #soulDockBtn .soul-btn-doodle,
      #soulStandaloneFab .soul-btn-doodle {
        width: 18px;
        height: 18px;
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
        border: 1.5px solid #221A26;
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

      /* Bút dạ quang Mildliner vẽ tay trực tiếp lên ô ngày Lịch chính */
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

      /* Thanh công cụ nổi khi bật chế độ Tô Lịch Trực Tiếp */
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
        color: var(--ink, #221A26);
        border: 2.5px solid var(--ink, #221A26);
        border-radius: 999px;
        box-shadow: 4px 5px 0px var(--shadow-color, #221A26);
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 12.5px;
        font-weight: 800;
      }
      #soulPaintBar.open { display: inline-flex; }
      .soul-swatch {
        width: 27px;
        height: 27px;
        border-radius: 50%;
        border: 2px solid #221A26;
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

      /* === MODAL TRUNG TÂM "SỔ CÓ HỒN" v2.0 (ADAPTIVE PC & MOBILE) === */
      #inkSoulModal, #inkSoulModal * {
        box-sizing: border-box;
      }
      #inkSoulModal {
        position: fixed;
        inset: 0;
        background: rgba(20, 15, 29, 0.56);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        z-index: 10058;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
      }
      #inkSoulModal.open {
        display: flex;
      }
      .soul-sheet {
        width: 100%;
        max-width: min(840px, calc(100vw - 24px));
        height: min(680px, 88vh);
        height: min(680px, 88dvh);
        display: flex;
        flex-direction: column;
        background: var(--surface, #FFFDF7);
        color: var(--ink, #221A26);
        border: 3px solid var(--ink, #221A26);
        border-radius: 24px 20px 24px 22px;
        box-shadow: 7px 7px 0px var(--shadow-color, #221A26);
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
        background: rgba(34, 26, 38, 0.26);
        margin: 7px auto 1px;
        flex-shrink: 0;
      }

      .soul-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 11px 16px 10px;
        border-bottom: 2.2px dashed var(--dot-color, rgba(34,26,38,0.2));
        background: linear-gradient(180deg, rgba(255,242,248,0.55) 0%, rgba(255,253,247,0) 100%);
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
        border: 1.6px solid var(--ink, #221A26);
        background: var(--accent-3, #FEF08A);
        color: #221A26;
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
        border-radius: 11px;
        border: 2.2px solid var(--ink, #221A26);
        background: var(--accent-3, #FFB5C2);
        color: var(--badge-text, #221A26);
        font-weight: 900;
        font-size: 14px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 2px 2px 0px var(--shadow-color, #221A26);
        flex-shrink: 0;
        transition: transform 0.12s ease;
      }
      .soul-close:hover { transform: scale(1.06) rotate(3deg); }
      .soul-close:active { transform: translate(1.5px, 1.5px); box-shadow: none; }

      /* Bố cục thân sổ: Desktop 2 cột (Mục lục trái + Trang sổ phải), Mobile dọc */
      .soul-workspace {
        display: flex;
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;
      }

      /* Mục lục Bookmark Tabs */
      .soul-tabs {
        display: flex;
        flex-direction: column;
        gap: 6px;
        width: 222px;
        padding: 12px 9px;
        overflow-y: auto;
        border-right: 2.2px solid var(--ink, #221A26);
        background: var(--surface-soft, #FFF4F9);
        flex-shrink: 0;
        scrollbar-width: thin;
      }
      .soul-tab {
        flex: 0 0 auto;
        width: 100%;
        text-align: left;
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 12.4px;
        font-weight: 800;
        padding: 8px 10px;
        border-radius: 13px 11px 13px 10px;
        border: 2px solid var(--ink, #221A26);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #221A26);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        position: relative;
        transition: transform 0.14s ease, background-color 0.14s ease, box-shadow 0.14s ease;
      }
      .soul-tab:hover {
        transform: translateX(2px);
        box-shadow: 2px 2px 0px var(--shadow-color, #221A26);
      }
      .soul-tab:active { transform: scale(0.97); }
      .soul-tab.active {
        background: var(--accent-1, #EC2B7A);
        color: var(--btn-text, #FFFFFF);
        box-shadow: 3px 3px 0px var(--shadow-color, #221A26);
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
      .soul-tab-ic {
        font-size: 15px;
        line-height: 1;
        flex-shrink: 0;
      }
      .soul-tab-dot {
        display: inline-block;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #EF4444;
        border: 1.5px solid #FFFFFF;
        flex-shrink: 0;
      }

      /* Trang nội dung bên phải (có chấm dot-grid sổ tay cực dịu) */
      .soul-body {
        padding: 14px 16px 20px;
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
        flex: 1 1 auto;
        min-width: 0;
        background-image: radial-gradient(var(--dot-color, rgba(34,26,38,0.12)) 1.1px, transparent 1.1px);
        background-size: 18px 18px;
      }

      /* === RESPONSIVE ĐIỆN THOẠI & MÀN HÌNH NHỎ (<= 739px) === */
      @media (max-width: 739px) {
        #inkSoulModal {
          align-items: flex-end;
          padding: 0;
        }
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
        .soul-workspace {
          flex-direction: column;
        }
        .soul-tabs {
          flex-direction: row;
          width: 100%;
          padding: 8px 11px;
          overflow-x: auto;
          overflow-y: hidden;
          -webkit-overflow-scrolling: touch;
          border-right: none;
          border-bottom: 2px solid var(--ink, #221A26);
          scrollbar-width: none;
        }
        .soul-tabs::-webkit-scrollbar { display: none; }
        .soul-tab {
          width: auto;
          padding: 7px 11px;
          border-radius: 12px;
          white-space: nowrap;
        }
        .soul-tab:hover,
        .soul-tab.active {
          transform: none;
        }
        .soul-body {
          padding: 12px 12px calc(20px + env(safe-area-inset-bottom, 0px));
        }
        /* Chống iOS Safari tự phóng to màn hình khi chạm vào ô nhập liệu */
        #inkSoulModal input[type="text"],
        #inkSoulModal input[type="date"],
        #inkSoulModal textarea,
        #inkSoulModal select {
          font-size: 16px !important;
        }
      }

      /* Thẻ & Nút bấm phong cách Vẽ tay Sổ Tay */
      .soul-card {
        background: var(--surface-soft, #FFF7FB);
        border: 2.2px solid var(--ink, #221A26);
        border-radius: 17px 15px 18px 15px;
        padding: 12px;
        margin-bottom: 11px;
        box-shadow: 2.5px 3px 0px rgba(34, 26, 38, 0.12);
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
        border-radius: 13px 11px 13px 12px;
        border: 2px solid var(--ink, #221A26);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #221A26);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        box-shadow: 2.5px 2.5px 0px var(--shadow-color, #221A26);
        transition: transform 0.1s ease, box-shadow 0.1s ease;
        user-select: none;
      }
      .soul-btn:hover { transform: translate(-0.5px, -0.5px); }
      .soul-btn:active { transform: translate(2px, 2px); box-shadow: none; }
      .soul-btn.primary {
        background: var(--accent-1, #EC2B7A);
        color: var(--btn-text, #FFFFFF);
      }
      .soul-btn.accent {
        background: var(--accent-3, #FEF08A);
        color: var(--badge-text, #221A26);
      }
      .soul-btn.mint {
        background: #A7F3D0;
        color: #064E3B;
      }
      .soul-input {
        width: 100%;
        padding: 8px 11px;
        border: 2px solid var(--ink, #221A26);
        border-radius: 12px;
        background: var(--surface, #FFFFFF);
        color: var(--ink, #221A26);
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 13.5px;
        outline: none;
      }
      .soul-input:focus {
        border-color: var(--accent-1, #EC2B7A);
        box-shadow: 0 0 0 3px rgba(236, 43, 122, 0.16);
      }

      /* === 1. GROUP CHAT NÓI XẤU (AVATAR STICKER VẼ TAY + NHẬP TIN NHẮN) === */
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
        border: 2.2px solid var(--ink, #221A26);
        border-radius: 18px;
        margin-bottom: 9px;
      }
      .soul-msg {
        display: flex;
        gap: 9px;
        align-items: flex-end;
        animation: soulMsgPop 0.24s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .soul-msg.me { flex-direction: row-reverse; }
      @keyframes soulMsgPop {
        0% { opacity: 0; transform: translateY(7px) scale(0.95); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      .soul-ava {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 2px solid var(--ink, #221A26);
        background: #FFFDF7;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: hidden;
        box-shadow: 1.5px 2px 0px rgba(34,26,38,0.2);
      }
      .soul-ava svg { width: 32px; height: 32px; display: block; }
      .soul-bubble {
        max-width: 78%;
        padding: 8px 11px;
        border-radius: 16px 16px 16px 4px;
        border: 2px solid var(--ink, #221A26);
        background: var(--surface-soft, #FFF6FA);
        font-size: 13px;
        line-height: 1.42;
        box-shadow: 2px 2px 0px rgba(34,26,38,0.08);
      }
      .soul-msg.me .soul-bubble {
        border-radius: 16px 16px 4px 16px;
        background: var(--accent-3, #FEF08A);
        color: var(--badge-text, #221A26);
      }
      .soul-bubble.recalled {
        font-style: italic;
        opacity: 0.82;
        border-style: dashed;
        background: rgba(243, 244, 246, 0.7);
      }
      .soul-sender {
        font-family: var(--font-hand, sans-serif);
        font-size: 11px;
        font-weight: 900;
        color: var(--accent-1, #EC2B7A);
        margin-bottom: 2px;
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

      /* === 2. NHẬT BÁO & 4. BƯU THIẾP CANVAS === */
      .soul-canvas-preview {
        display: block;
        width: 100%;
        max-width: 480px;
        height: auto;
        margin: 0 auto 11px;
        border: 2.5px solid var(--ink, #221A26);
        border-radius: 15px;
        box-shadow: 5px 5px 0px var(--shadow-color, #221A26);
        background: #FFFDF7;
      }

      /* === 3. MÁY IN HÓA ĐƠN NHÂN PHẨM === */
      .soul-printer-head {
        max-width: 330px;
        margin: 0 auto;
        background: linear-gradient(180deg, #37293E 0%, #221A26 100%);
        border: 2.5px solid #221A26;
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
        background: #110C14;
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
        border-bottom: 3.5px dotted #221A26;
        padding: 14px 14px 13px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 11.8px;
        line-height: 1.48;
        box-shadow: 0 8px 18px rgba(0, 0, 0, 0.13);
        transform-origin: top center;
      }
      .soul-receipt-paper.printing {
        animation: soulPrintFeed 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .soul-receipt-paper.torn {
        animation: soulTearOff 0.44s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      }
      @keyframes soulPrintFeed {
        0% { transform: translateY(-90%); opacity: 0.35; }
        100% { transform: translateY(0); opacity: 1; }
      }
      @keyframes soulTearOff {
        0% { transform: translateY(0) rotate(0deg); }
        100% { transform: translateY(12px) rotate(-2.2deg); box-shadow: 5px 10px 0 rgba(34,26,38,0.22); }
      }
      .soul-rc-row {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        padding: 1.5px 0;
      }

      /* === 5. STICKY NOTE LẬT GÓC & ĐÈN SOI MỰC TÀNG HÌNH UV === */
      .soul-notes-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 11px;
        margin-top: 10px;
      }
      .soul-sticky {
        position: relative;
        padding: 18px 11px 11px;
        border: 2px solid #221A26;
        border-radius: 5px 5px 20px 5px;
        color: #221A26;
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 13px;
        font-weight: 700;
        line-height: 1.38;
        box-shadow: 3px 4px 0px rgba(34, 26, 38, 0.24);
        transform: rotate(-1.1deg);
        transition: transform 0.16s ease, box-shadow 0.16s ease;
        min-height: 98px;
        word-break: break-word;
        overflow: hidden;
      }
      .soul-sticky:nth-child(even) { transform: rotate(1.1deg); }
      .soul-sticky:hover { transform: rotate(0deg) translateY(-2px); box-shadow: 4px 6px 0px rgba(34,26,38,0.28); }
      .soul-sticky.pinned {
        box-shadow: 0 0 0 2px #EC2B7A, 4px 5px 0px rgba(34,26,38,0.28);
      }
      /* Băng keo washi dán đầu tờ note */
      .soul-sticky::before {
        content: "";
        position: absolute;
        top: -6px;
        left: 50%;
        transform: translateX(-50%) rotate(-2deg);
        width: 48px;
        height: 14px;
        background: repeating-linear-gradient(45deg, rgba(255,255,255,0.72), rgba(255,255,255,0.72) 5px, rgba(236,43,122,0.16) 5px, rgba(236,43,122,0.16) 10px);
        border: 1.3px solid rgba(34, 26, 38, 0.35);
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

      /* === 6. HŨ SAO, 7. GẤP GIẤY & 10. TRẠM TRÀ CANVAS === */
      .soul-interactive-canvas {
        display: block;
        margin: 0 auto 9px;
        border: 2.5px solid var(--ink, #221A26);
        border-radius: 20px;
        background: #FFFDF7;
        touch-action: none;
        cursor: grab;
        max-width: 100%;
        box-shadow: 4px 4px 0px var(--shadow-color, #221A26);
      }
      .soul-interactive-canvas:active { cursor: grabbing; }

      /* === 8. HỘ CHIẾU THỜI GIAN & CON DẤU CAO SU VẼ TAY === */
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
        box-shadow: 4px 5px 0px rgba(34, 26, 38, 0.42);
      }
      .soul-visa-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(152px, 1fr));
        gap: 10px;
      }
      .soul-visa-slot {
        border: 2px dashed rgba(34, 26, 38, 0.42);
        border-radius: 15px;
        padding: 10px 8px;
        text-align: center;
        background: #FFFDF7;
        color: #221A26;
        min-height: 128px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        position: relative;
        overflow: hidden;
      }
      .soul-visa-stamp {
        width: 86px;
        height: 86px;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0.93;
      }
      .soul-visa-stamp svg {
        width: 100%;
        height: 100%;
        display: block;
        overflow: visible;
      }
      .soul-visa-stamp.slam {
        animation: soulStampSlam 0.38s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes soulStampSlam {
        0% { transform: scale(2.25) rotate(-25deg); opacity: 0; }
        68% { transform: scale(0.9) rotate(var(--rot, -6deg)); opacity: 1; }
        100% { transform: scale(1) rotate(var(--rot, -6deg)); opacity: 0.93; }
      }

      /* Album Bưu thiếp */
      .soul-pc-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 8px;
      }
      .soul-pc-thumb {
        border: 2px solid var(--ink, #221A26);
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

      /* === 9. HỘP THƯ THỜI GIAN & PHONG BÌ DẤU SÁP === */
      .soul-envelope-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 10px;
      }
      .soul-envelope {
        position: relative;
        background: linear-gradient(160deg, #FDF6E3 0%, #F5E6C8 100%);
        color: #221A26;
        border: 2.2px solid #221A26;
        border-radius: 15px;
        padding: 13px 12px 12px;
        box-shadow: 3px 4px 0px rgba(34,26,38,0.22);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .soul-envelope.ready {
        background: linear-gradient(160deg, #FFFBEB 0%, #FDE68A 100%);
        border-color: #B45309;
      }
      .soul-wax-badge {
        width: 44px;
        height: 44px;
        margin: 2px auto;
        cursor: pointer;
        transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .soul-wax-badge:hover { transform: scale(1.12) rotate(-5deg); }
      .soul-letter-paper {
        background: #FFFDF7;
        color: #221A26;
        border: 2.4px solid #221A26;
        border-radius: 16px;
        padding: 16px 15px;
        margin-bottom: 11px;
        background-image: repeating-linear-gradient(transparent, transparent 25px, rgba(236, 43, 122, 0.16) 26px);
        line-height: 26px;
        font-family: var(--font-hand, system-ui, sans-serif);
        font-size: 14px;
        box-shadow: 4px 5px 0px rgba(34,26,38,0.2);
        animation: soulMsgPop 0.28s ease;
      }
      .soul-joy-chip {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 10px;
        border-radius: 12px;
        border: 1.8px solid var(--ink, #221A26);
        background: var(--surface, #FFFFFF);
        font-family: var(--font-hand, sans-serif);
        font-size: 12.8px;
        margin-bottom: 6px;
      }

      /* Đồng bộ chế độ Pixel 8-bit */
      html.px-mode .soul-sheet,
      html.px-mode .soul-close,
      html.px-mode .soul-tab,
      html.px-mode .soul-card,
      html.px-mode .soul-btn,
      html.px-mode .soul-input,
      html.px-mode .soul-chat-box,
      html.px-mode .soul-bubble,
      html.px-mode .soul-canvas-preview,
      html.px-mode .soul-interactive-canvas,
      html.px-mode .soul-passport-cover,
      html.px-mode .soul-visa-slot,
      html.px-mode .soul-pc-thumb,
      html.px-mode .soul-envelope,
      html.px-mode .soul-letter-paper,
      html.px-mode .soul-joy-chip,
      html.px-mode #soulPaintBar,
      html.px-mode #soulStandaloneFab {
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
     6. BỘ VẼ TAY ĐỘC QUYỀN "INKSKETCH" (CANVAS & SVG HAND-DRAWN ART ENGINE)
     Nét mực bút máy hơi rung tự nhiên, mảng màu nước lệch nhẹ (offset wash),
     má hồng gạch chéo "//" và tạo hình Chibi Mochi độc quyền 100%!
     -------------------------------------------------------------------------- */
  function seededRand(seed) {
    var s = (Math.abs(Math.floor(seed || 1)) % 2147483647) || 1;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function inkSetPen(g, strokeCol, lineW, fillCol) {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (strokeCol) g.strokeStyle = strokeCol;
    if (lineW) g.lineWidth = lineW;
    if (fillCol) g.fillStyle = fillCol;
  }

  function sketchLine(g, x1, y1, x2, y2, seed, wobble) {
    var rnd = seededRand(seed || (x1 * 13 + y1 * 7 + x2 * 5));
    var wb = typeof wobble === 'number' ? wobble : 1.4;
    var mx = (x1 + x2) * 0.5 + (rnd() - 0.5) * wb * 2;
    var my = (y1 + y2) * 0.5 + (rnd() - 0.5) * wb * 2;
    g.beginPath();
    g.moveTo(x1, y1);
    g.quadraticCurveTo(mx, my, x2, y2);
    g.stroke();
  }

  function sketchRoundRect(g, x, y, w, h, r, fillCol, strokeCol, lineW, seed, washCol) {
    var rnd = seededRand(seed || (x * 17 + y * 31 + w));
    var rad = Math.min(r, w * 0.45, h * 0.45);
    var j = function (amp) { return (rnd() - 0.5) * (amp || 1.3); };

    var tracePath = function (ox, oy) {
      g.beginPath();
      g.moveTo(x + rad + ox, y + oy + j(0.8));
      g.quadraticCurveTo(x + w * 0.5 + ox, y + oy + j(1.4), x + w - rad + ox, y + oy + j(0.8));
      g.quadraticCurveTo(x + w + ox, y + oy, x + w + ox + j(0.8), y + rad + oy);
      g.quadraticCurveTo(x + w + ox + j(1.4), y + h * 0.5 + oy, x + w + ox + j(0.8), y + h - rad + oy);
      g.quadraticCurveTo(x + w + ox, y + h + oy, x + w - rad + ox, y + h + oy + j(0.8));
      g.quadraticCurveTo(x + w * 0.5 + ox, y + h + oy + j(1.4), x + rad + ox, y + h + oy + j(0.8));
      g.quadraticCurveTo(x + ox, y + h + oy, x + ox + j(0.8), y + h - rad + oy);
      g.quadraticCurveTo(x + ox + j(1.4), y + h * 0.5 + oy, x + ox + j(0.8), y + rad + oy);
      g.quadraticCurveTo(x + ox, y + oy, x + rad + ox, y + oy + j(0.8));
      g.closePath();
    };

    g.save();
    inkSetPen(g, strokeCol || '#221A26', lineW || 2.2, fillCol);
    if (washCol) {
      tracePath(3, 3.2);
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
    }
    g.restore();
  }

  function sketchOval(g, cx, cy, rx, ry, rot, fillCol, strokeCol, lineW, seed) {
    var rnd = seededRand(seed || (cx * 19 + cy * 23 + rx * 7));
    var k = 0.55228475;
    var j = function () { return (rnd() - 0.5) * Math.min(rx, ry) * 0.06; };
    g.save();
    g.translate(cx, cy);
    if (rot) g.rotate(rot);
    inkSetPen(g, strokeCol || '#221A26', lineW || 2.3, fillCol);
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

  function drawPaperTexture(g, w, h, baseCol) {
    g.fillStyle = baseCol || '#FAF5E8';
    g.fillRect(0, 0, w, h);
    var rnd = seededRand(w * 3 + h * 7);
    for (var i = 0; i < 65; i++) {
      var px = rnd() * w;
      var py = rnd() * h;
      var pr = 0.6 + rnd() * 1.3;
      g.fillStyle = (i % 2 === 0) ? 'rgba(146, 112, 76, 0.08)' : 'rgba(255, 255, 255, 0.45)';
      g.beginPath();
      g.arc(px, py, pr, 0, Math.PI * 2);
      g.fill();
    }
  }

  function drawSparkleDoodle(g, x, y, r, col) {
    g.save();
    g.translate(x, y);
    g.fillStyle = col || '#FACC15';
    g.strokeStyle = '#221A26';
    g.lineWidth = 1.4;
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
    g.save();
    g.translate(x, y);
    g.fillStyle = fillCol || '#FB7185';
    g.strokeStyle = '#221A26';
    g.lineWidth = 1.6;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(0, r * 0.85);
    g.bezierCurveTo(-r * 1.2, r * 0.1, -r * 0.95, -r * 0.95, 0, -r * 0.3);
    g.bezierCurveTo(r * 0.95, -r * 0.95, r * 1.2, r * 0.1, 0, r * 0.85);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawBlushCheek(g, x, y, r) {
    g.save();
    g.fillStyle = 'rgba(251, 113, 133, 0.42)';
    g.beginPath();
    g.ellipse(x, y, r * 1.25, r * 0.82, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(225, 29, 72, 0.55)';
    g.lineWidth = 1.15;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - r * 0.35, y + r * 0.25);
    g.lineTo(x - r * 0.05, y - r * 0.25);
    g.moveTo(x + r * 0.15, y + r * 0.25);
    g.lineTo(x + r * 0.45, y - r * 0.25);
    g.stroke();
    g.restore();
  }

  function drawKawaiiEye(g, x, y, r, closed) {
    g.save();
    inkSetPen(g, '#221A26', 2.1, '#221A26');
    if (closed) {
      g.beginPath();
      g.arc(x, y + r * 0.15, r * 1.05, Math.PI * 1.12, Math.PI * 1.88, false);
      g.stroke();
    } else {
      g.beginPath();
      g.ellipse(x, y, r * 0.92, r * 1.08, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.arc(x - r * 0.28, y - r * 0.3, r * 0.34, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(x + r * 0.25, y + r * 0.28, r * 0.16, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  /* --- VẼ 3 LINH VẬT CHIBI ĐỘC QUYỀN INKDAY (BÉ THỎ MOCHI, HẢI CẨU PUDDING, THIÊN NGA QUÝ TỘC) --- */
  function drawExclusiveMascot(g, kind, cx, cy, scale, pose) {
    var sc = scale || 1;
    var p = pose || 'happy';
    g.save();
    g.translate(cx, cy);
    g.scale(sc, sc);
    inkSetPen(g, '#221A26', 2.5, '#FFFDF9');

    /* Bóng đổ chân mềm mại dưới đất */
    g.fillStyle = 'rgba(34, 26, 38, 0.11)';
    g.beginPath();
    g.ellipse(0, 38, 34, 8, 0, 0, Math.PI * 2);
    g.fill();

    if (kind === 'swan') {
      /* === THIÊN NGA QUÝ TỘC ODETTE (Cổ chữ S liền lạc thân phồng lông vũ + Vương miện nghiêng) === */
      // Thân phồng lông vũ hình giọt nước mềm
      g.fillStyle = '#FFFDF9';
      g.strokeStyle = '#221A26';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-18, 12);
      g.bezierCurveTo(-24, 28, -8, 37, 12, 36);
      g.bezierCurveTo(34, 35, 44, 21, 40, 7);
      g.quadraticCurveTo(36, 1, 31, 6);
      g.quadraticCurveTo(25, -2, 16, 5);
      g.quadraticCurveTo(4, 3, -18, 12);
      g.closePath();
      g.fill();
      g.stroke();

      // Cánh xếp tầng hồng phấn dễ thương trên lưng
      g.fillStyle = '#FFF1F5';
      g.beginPath();
      g.moveTo(-2, 16);
      g.bezierCurveTo(6, 7, 26, 7, 31, 16);
      g.bezierCurveTo(26, 26, 8, 28, -2, 20);
      g.closePath();
      g.fill();
      g.stroke();

      // Cổ chữ S mũm mĩm nối liền thân lên đầu (KHÔNG BAO GIỜ RỜI ĐẦU!)
      g.fillStyle = '#FFFDF9';
      g.beginPath();
      g.moveTo(-6, 17);
      g.bezierCurveTo(-20, 6, -22, -12, -15, -24);
      g.bezierCurveTo(-9, -24, -4, -10, 4, 11);
      g.closePath();
      g.fill();
      // Viền 2 bên cổ tự nhiên không cắt ngang ngực
      g.beginPath();
      g.moveTo(-7, 17);
      g.bezierCurveTo(-20, 6, -22, -12, -16, -23);
      g.stroke();
      g.beginPath();
      g.moveTo(3, 11);
      g.bezierCurveTo(-4, -8, -8, -18, -11, -22);
      g.stroke();

      // Nơ lụa hồng cổ quý tộc (hoặc khăn choàng khi đi phượt)
      if (p === 'travel') {
        g.fillStyle = '#C4B5FD';
        g.beginPath();
        g.ellipse(-9, 3, 11, 4.5, 0.25, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(-1, 4);
        g.quadraticCurveTo(12, 8, 15, 17);
        g.lineTo(8, 19);
        g.quadraticCurveTo(5, 11, -3, 7);
        g.closePath();
        g.fill();
        g.stroke();
      } else {
        g.fillStyle = '#F472B6';
        g.beginPath();
        g.ellipse(-15, 4, 5.5, 3.5, -0.3, 0, Math.PI * 2);
        g.ellipse(-5, 5, 5.5, 3.5, 0.3, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = '#FDE047';
        g.beginPath();
        g.arc(-10, 4.5, 2.6, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }

      // Đầu tròn xinh xắn
      sketchOval(g, -15, -27, 16.5, 15, -0.05, '#FFFDF9', '#221A26', 2.5, 77);

      // Mỏ cam san hô mềm mại
      g.fillStyle = '#FB923C';
      g.beginPath();
      g.moveTo(-30, -29);
      g.quadraticCurveTo(-42, -26, -40, -22);
      g.quadraticCurveTo(-33, -19, -29, -22);
      g.closePath();
      g.fill();
      g.stroke();

      // Mắt mi cong quý phái & má hồng
      drawKawaiiEye(g, -19, -28, 3.2, p === 'tea' || p === 'sleepy');
      g.strokeStyle = '#221A26';
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(-16, -31); g.lineTo(-13, -33.5);
      g.moveTo(-15.5, -28.5); g.lineTo(-12.5, -29.5);
      g.stroke();
      drawBlushCheek(g, -12, -22, 4.5);

      // Vương miện vàng tí hon đội lệch đáng yêu
      g.save();
      g.translate(-12, -42);
      g.rotate(0.16);
      g.fillStyle = '#FACC15';
      g.strokeStyle = '#221A26';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-9, 3);
      g.lineTo(-10, -7);
      g.lineTo(-4, -2);
      g.lineTo(0, -10);
      g.lineTo(4, -2);
      g.lineTo(10, -7);
      g.lineTo(9, 3);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = '#EC2B7A';
      g.beginPath();
      g.arc(0, -11.5, 2.3, 0, Math.PI * 2);
      g.fill();
      g.restore();

    } else if (kind === 'seal') {
      /* === HẢI CẨU PUDDING (Thân bánh dày Daifuku + Lông mày chấm đậu + Mõm số 3 có râu) === */
      // Đuôi chẻ đôi phía sau bên phải
      g.fillStyle = '#E0F2FE';
      g.strokeStyle = '#221A26';
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(37, 21, 10, 5.5, -0.35, 0, Math.PI * 2);
      g.ellipse(39, 28, 9, 5, 0.25, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // Thân bánh mochi mũm mĩm
      sketchOval(g, 0, 8, 39, 30, 0, '#EFF8FF', '#221A26', 2.6, 102);

      // Bụng kem tròn ấm áp
      g.fillStyle = '#FFFDF7';
      g.beginPath();
      g.ellipse(-2, 16, 25, 16, 0, 0, Math.PI * 2);
      g.fill();

      // Hai vây tay ngắn ngủn cưng xỉu
      sketchOval(g, -33, 16, 9.5, 5.5, 0.45, '#E0F2FE', '#221A26', 2.3, 15);
      sketchOval(g, 31, 16, 9.5, 5.5, -0.45, '#E0F2FE', '#221A26', 2.3, 16);

      // Lông mày hạt đậu "maro" ngộ nghĩnh
      g.fillStyle = '#94A3B8';
      g.beginPath();
      g.ellipse(-12, -12, 3.6, 2.2, -0.1, 0, Math.PI * 2);
      g.ellipse(10, -12, 3.6, 2.2, 0.1, 0, Math.PI * 2);
      g.fill();

      // Mắt long lanh & má hồng
      drawKawaiiEye(g, -13, -4, 3.8, p === 'tea' || p === 'sleepy');
      drawKawaiiEye(g, 11, -4, 3.8, p === 'tea' || p === 'sleepy');
      drawBlushCheek(g, -22, 3, 5.2);
      drawBlushCheek(g, 20, 3, 5.2);

      // Mõm củ lạc trắng phồng + mũi đen + miệng ω + 6 sợi râu vẽ tay
      g.fillStyle = '#FFFFFF';
      g.strokeStyle = '#221A26';
      g.lineWidth = 1.9;
      g.beginPath();
      g.ellipse(-5, 3.5, 6.5, 4.8, 0, 0, Math.PI * 2);
      g.ellipse(3, 3.5, 6.5, 4.8, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(-4.5, 4, 4.5, 0.15, Math.PI - 0.15);
      g.arc(3, 4, 4.5, 0.15, Math.PI - 0.15);
      g.stroke();
      // Mũi oval nhỏ
      g.fillStyle = '#221A26';
      g.beginPath();
      g.ellipse(-1, -0.5, 4.2, 2.7, 0, 0, Math.PI * 2);
      g.fill();
      // Râu mèo/hải cẩu 2 bên
      g.lineWidth = 1.4;
      sketchLine(g, -14, 1, -21, -1, 1, 0.5);
      sketchLine(g, -14, 4, -22, 4.5, 2, 0.5);
      sketchLine(g, 12, 1, 19, -1, 3, 0.5);
      sketchLine(g, 12, 4, 20, 4.5, 4, 0.5);

      // Phụ kiện theo bối cảnh
      if (p === 'cashier') {
        // Nón kết thu ngân InkDay Mart xanh mint
        g.fillStyle = '#34D399';
        g.strokeStyle = '#221A26';
        g.lineWidth = 2.1;
        g.beginPath();
        g.ellipse(-1, -21, 20, 6.5, -0.05, Math.PI, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = '#10B981';
        g.beginPath();
        g.ellipse(-6, -20, 23, 4.5, -0.06, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      } else if (p === 'tea') {
        // Đội quả quýt nhỏ trên đầu kiểu onsen thư giãn
        g.fillStyle = '#FB923C';
        g.strokeStyle = '#221A26';
        g.lineWidth = 1.9;
        g.beginPath();
        g.ellipse(-1, -25, 8, 6.2, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = '#22C55E';
        g.beginPath();
        g.ellipse(3, -31, 4.5, 2.2, -0.4, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      } else if (p === 'interview') {
        // Cầm ly Matcha đá trân châu
        sketchRoundRect(g, -38, 2, 15, 20, 3, '#A7F3D0', '#221A26', 1.9, 55);
        g.strokeStyle = '#EC2B7A';
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(-30, 3);
        g.lineTo(-27, -7);
        g.stroke();
      } else if (p === 'travel') {
        // Khăn thủy thủ xanh biển
        g.fillStyle = '#38BDF8';
        g.strokeStyle = '#221A26';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(-18, 14);
        g.quadraticCurveTo(-1, 22, 16, 14);
        g.lineTo(4, 24);
        g.lineTo(-1, 19);
        g.lineTo(-6, 24);
        g.closePath();
        g.fill();
        g.stroke();
      }

    } else {
      /* === BÉ THỎ MOCHI (Má bánh bao phình dưới + 1 tai dựng & 1 tai cụp độc quyền!) === */
      // Tai trái dựng hơi nghiêng
      g.save();
      g.translate(-13, -24);
      g.rotate(-0.14);
      sketchOval(g, 0, -16, 8.8, 21, 0, '#FFFDF9', '#221A26', 2.5, 31);
      sketchOval(g, 0, -15, 4.6, 13.5, 0, '#FBCFE8', null, 0, 32);
      g.restore();

      // Tai phải cụp gập xuống siêu ngộ nghĩnh & dễ thương!
      g.save();
      g.fillStyle = '#FFFDF9';
      g.strokeStyle = '#221A26';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(8, -24);
      g.quadraticCurveTo(14, -42, 25, -35);
      g.quadraticCurveTo(37, -27, 31, -13);
      g.quadraticCurveTo(26, -7, 20, -14);
      g.quadraticCurveTo(17, -23, 13, -21);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = '#FBCFE8';
      g.beginPath();
      g.ellipse(25, -23, 4.2, 7.5, 0.45, 0, Math.PI * 2);
      g.fill();
      g.restore();

      // Thân nhỏ tròn xinh bên dưới
      sketchOval(g, 0, 23, 21, 15, 0, '#FFFDF9', '#221A26', 2.4, 41);

      // Đầu hình bánh bao mochi (trán thon, hai má dưới phúng phính!)
      g.fillStyle = '#FFFDF9';
      g.strokeStyle = '#221A26';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(0, -27);
      g.bezierCurveTo(22, -27, 34, -9, 32, 6);
      g.bezierCurveTo(30, 19, 15, 22, 0, 21);
      g.bezierCurveTo(-15, 22, -30, 19, -32, 6);
      g.bezierCurveTo(-34, -9, -22, -27, 0, -27);
      g.closePath();
      g.fill();
      g.stroke();

      // Hai mắt hạt nhãn long lanh & má hồng phúng phính
      drawKawaiiEye(g, -12, -3, 3.8, p === 'tea' || p === 'sleepy');
      drawKawaiiEye(g, 12, -3, 3.8, p === 'tea' || p === 'sleepy');
      drawBlushCheek(g, -20, 4, 5.5);
      drawBlushCheek(g, 20, 4, 5.5);

      // Mũi hồng tim nhỏ & miệng ω cười tít
      g.fillStyle = '#F43F5E';
      g.beginPath();
      g.arc(0, 1.5, 2.5, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#221A26';
      g.lineWidth = 1.9;
      g.beginPath();
      g.arc(-3.6, 5.2, 3.6, 0.1, Math.PI - 0.15);
      g.arc(3.6, 5.2, 3.6, 0.15, Math.PI - 0.1);
      g.stroke();

      // Hai tay ngắn tròn trước ngực
      sketchOval(g, -15, 22, 6.5, 4.8, 0.35, '#FFFDF9', '#221A26', 2.1, 44);
      sketchOval(g, 15, 22, 6.5, 4.8, -0.35, '#FFFDF9', '#221A26', 2.1, 45);

      // Phụ kiện theo bối cảnh
      if (p === 'reporter') {
        // Mũ phóng viên cổ điển có thẻ PRESS + Micro hồng
        g.fillStyle = '#F59E0B';
        g.strokeStyle = '#221A26';
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(-2, -25, 19, 4.5, -0.08, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        sketchRoundRect(g, -13, -36, 21, 12, 5, '#FBBF24', '#221A26', 2, 60);
        g.fillStyle = '#FFFFFF';
        g.fillRect(-5, -33, 10, 5);
        // Micro phỏng vấn
        g.strokeStyle = '#221A26';
        g.lineWidth = 3.2;
        g.beginPath();
        g.moveTo(22, 22);
        g.lineTo(42, 4);
        g.stroke();
        sketchOval(g, 45, 1, 7.5, 7.5, 0, '#EC2B7A', '#221A26', 2, 61);
      } else if (p === 'travel') {
        // Mũ nồi họa sĩ đỏ xinh xắn
        g.fillStyle = '#EF4444';
        g.strokeStyle = '#221A26';
        g.lineWidth = 2.1;
        g.beginPath();
        g.ellipse(-3, -27, 17, 7, -0.18, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(-4, -34);
        g.lineTo(-5, -38);
        g.stroke();
      }
    }

    /* Phụ kiện dùng chung cho chế độ Đi Phượt (Tay nải chấm bi buộc cành cây) */
    if (p === 'travel') {
      g.strokeStyle = '#78350F';
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(18, 16);
      g.quadraticCurveTo(38, -2, 54, -18);
      g.stroke();
      sketchOval(g, 52, -5, 12.5, 12, 0.1, '#EF4444', '#221A26', 2.2, 88);
      g.fillStyle = '#FFFDF7';
      g.beginPath();
      g.arc(48, -8, 2.2, 0, Math.PI * 2);
      g.arc(56, -3, 2.2, 0, Math.PI * 2);
      g.arc(51, 1, 1.9, 0, Math.PI * 2);
      g.fill();
    }

    /* Phụ kiện dùng chung cho chế độ Thưởng Trà (Thả tim hồng bình yên) */
    if (p === 'tea') {
      drawHeartDoodle(g, 24, -22, 5.5, '#F472B6');
    }

    g.restore();
  }

  /* --- STICKER AVATAR & BIỂU TƯỢNG SVG VẼ TAY ĐỘC QUYỀN (THAY THẾ EMOJI THÔ) --- */
  function getMascotSvgSticker(who) {
    if (who === 'book') {
      return '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M4 8.5C4 7 6 6 9.5 6.3C13 6.6 15.2 7.8 16 9C16.8 7.8 19 6.6 22.5 6.3C26 6 28 7 28 8.5V24C28 25 26.2 24.4 22.8 24.5C19.5 24.6 17 25.5 16 26.5C15 25.5 12.5 24.6 9.2 24.5C5.8 24.4 4 25 4 24V8.5Z" fill="#FFFDF7" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M16 9V26" stroke="#221A26" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M7.5 12.5H12.8M7.5 16.5H12.2M19.2 12.5H24.5" stroke="#EC2B7A" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M22 18.5C22 16.8 24.5 16.8 24.5 18.5C24.5 20 22 21.6 22 21.6C22 21.6 19.5 20 19.5 18.5C19.5 16.8 22 16.8 22 18.5Z" fill="#FB7185" stroke="#221A26" stroke-width="1.3"/>' +
        '<path d="M16 3L16.9 5.1L19 6L16.9 6.9L16 9L15.1 6.9L13 6L15.1 5.1L16 3Z" fill="#FACC15" stroke="#221A26" stroke-width="1.2" stroke-linejoin="round"/>' +
      '</svg>';
    }
    if (who === 'seal') {
      return '<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="20" cy="20" r="19" fill="#E0F2FE"/>' +
        '<ellipse cx="20" cy="23" rx="15" ry="12.5" fill="#F8FAFC" stroke="#221A26" stroke-width="2.2"/>' +
        '<ellipse cx="14.5" cy="16.2" rx="2" ry="1.2" fill="#94A3B8"/>' +
        '<ellipse cx="25.5" cy="16.2" rx="2" ry="1.2" fill="#94A3B8"/>' +
        '<circle cx="14.2" cy="20" r="2.2" fill="#221A26"/><circle cx="13.5" cy="19.3" r="0.8" fill="#FFF"/>' +
        '<circle cx="25.8" cy="20" r="2.2" fill="#221A26"/><circle cx="25.1" cy="19.3" r="0.8" fill="#FFF"/>' +
        '<ellipse cx="10" cy="23.5" rx="2.8" ry="1.7" fill="#FDA4AF" opacity="0.7"/>' +
        '<ellipse cx="30" cy="23.5" rx="2.8" ry="1.7" fill="#FDA4AF" opacity="0.7"/>' +
        '<path d="M16.2 24.2C16.2 25.8 18.8 26.2 20 24.6C21.2 26.2 23.8 25.8 23.8 24.2" stroke="#221A26" stroke-width="1.8" stroke-linecap="round"/>' +
        '<ellipse cx="20" cy="22.3" rx="2.3" ry="1.5" fill="#221A26"/>' +
      '</svg>';
    }
    if (who === 'swan') {
      return '<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="20" cy="20" r="19" fill="#FCE7F3"/>' +
        '<circle cx="22" cy="22" r="11.5" fill="#FFFDF9" stroke="#221A26" stroke-width="2.2"/>' +
        '<path d="M11 21.5C7 22.2 6.8 24.5 11.2 25.2Z" fill="#FB923C" stroke="#221A26" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<circle cx="18.2" cy="21" r="2.1" fill="#221A26"/><circle cx="17.6" cy="20.3" r="0.75" fill="#FFF"/>' +
        '<path d="M20 19.3L22.2 17.8M20.4 20.8L22.6 20.2" stroke="#221A26" stroke-width="1.4" stroke-linecap="round"/>' +
        '<ellipse cx="23.5" cy="24.5" rx="2.8" ry="1.8" fill="#FDA4AF" opacity="0.7"/>' +
        '<path d="M17 11.5L17.5 6.5L21 9.2L23.5 5.2L26 9.2L29.5 6.8L28.5 11.8Z" fill="#FACC15" stroke="#221A26" stroke-width="1.7" stroke-linejoin="round"/>' +
      '</svg>';
    }
    if (who === 'me') {
      return '<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="20" cy="20" r="19" fill="#FEF08A"/>' +
        '<path d="M9 17L12 9L17 13H23L28 9L31 17V27C31 31 26.5 34 20 34C13.5 34 9 31 9 27V17Z" fill="#FFFDF7" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<circle cx="15.2" cy="22" r="3.8" stroke="#221A26" stroke-width="1.8" fill="#FFF"/>' +
        '<circle cx="24.8" cy="22" r="3.8" stroke="#221A26" stroke-width="1.8" fill="#FFF"/>' +
        '<path d="M19 22H21" stroke="#221A26" stroke-width="1.8"/>' +
        '<circle cx="15.2" cy="22" r="1.5" fill="#221A26"/><circle cx="24.8" cy="22" r="1.5" fill="#221A26"/>' +
        '<path d="M17.5 27.2C18.8 28.6 21.2 28.6 22.5 27.2" stroke="#EC2B7A" stroke-width="1.9" stroke-linecap="round"/>' +
      '</svg>';
    }
    // Mặc định: Bé Thỏ Mochi 1 tai dựng 1 tai cụp
    return '<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="20" cy="20" r="19" fill="#FFE4E6"/>' +
      '<ellipse cx="14.5" cy="10.5" rx="3.8" ry="8.5" transform="rotate(-8 14.5 10.5)" fill="#FFFDF9" stroke="#221A26" stroke-width="2"/>' +
      '<ellipse cx="14.5" cy="11" rx="1.9" ry="5.2" transform="rotate(-8 14.5 11)" fill="#FBCFE8"/>' +
      '<path d="M22.5 14C24.5 6.5 32.5 8 33.5 15.5C34 19 30.5 20.5 28.5 17.5C27.2 15.2 25.5 14.5 23.8 15.5Z" fill="#FFFDF9" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M20 14C29 14 33.5 21 32.5 27.5C31.5 32.8 26 34.2 20 34C14 34.2 8.5 32.8 7.5 27.5C6.5 21 11 14 20 14Z" fill="#FFFDF9" stroke="#221A26" stroke-width="2.2"/>' +
      '<circle cx="15" cy="23.5" r="2.1" fill="#221A26"/><circle cx="14.4" cy="22.8" r="0.75" fill="#FFF"/>' +
      '<circle cx="25" cy="23.5" r="2.1" fill="#221A26"/><circle cx="24.4" cy="22.8" r="0.75" fill="#FFF"/>' +
      '<ellipse cx="11" cy="26.5" rx="2.7" ry="1.6" fill="#FDA4AF" opacity="0.75"/>' +
      '<ellipse cx="29" cy="26.5" rx="2.7" ry="1.6" fill="#FDA4AF" opacity="0.75"/>' +
      '<circle cx="20" cy="25.2" r="1.3" fill="#F43F5E"/>' +
      '<path d="M17.2 27.4C17.8 29 19.6 28.8 20 27.4C20.4 28.8 22.2 29 22.8 27.4" stroke="#221A26" stroke-width="1.7" stroke-linecap="round"/>' +
    '</svg>';
  }

  /* --- CON DẤU SÁP NIÊM PHONG VẼ TAY (WAX SEAL SVG) --- */
  function getWaxSealSvg(waxColor, crest) {
    var palettes = {
      rose:     ['#E11D48', '#9F1239', '#FFE4E6'],
      matcha:   ['#16A34A', '#14532D', '#DCFCE7'],
      gold:     ['#D97706', '#92400E', '#FEF3C7'],
      lavender: ['#7C3AED', '#4C1D95', '#F3E8FF']
    };
    var pal = palettes[waxColor] || palettes.rose;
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
      '<path d="M24 3.5C29.5 3 33.8 5.8 37.8 8.2C42.2 10.8 45.2 15.5 44.5 21.5C43.9 27 45.2 32.8 41.2 37.5C37.2 42.2 31.2 44.8 24.8 44.5C18.5 44.2 12.2 43.2 8.2 38.2C4.2 33.2 3.2 27.2 4 21C4.8 14.8 7.5 9.8 12.8 6.8C17.2 4.2 19.8 3.9 24 3.5Z" fill="' + pal[0] + '" stroke="#221A26" stroke-width="2.2"/>' +
      '<circle cx="24" cy="24" r="14.5" stroke="' + pal[1] + '" stroke-width="2.2" fill="rgba(0,0,0,0.08)"/>' +
      '<circle cx="24" cy="24" r="12.5" stroke="' + pal[2] + '" stroke-width="1.2" stroke-dasharray="3 2" opacity="0.85"/>' +
      emblem +
    '</svg>';
  }

  /* --- 12 CON DẤU CAO SU HỘ CHIẾU VẼ TAY ĐỘC QUYỀN (VINTAGE RUBBER STAMPS SVG) --- */
  function getVisaStampSvg(v) {
    var col = v.color || '#1D4ED8';
    var emblem = '';
    switch (v.icon) {
      case 'plane':
        emblem = '<path d="M34 45L58 35L48 53L43 47L37 50L38 45L34 45Z" stroke="' + col + '" stroke-width="2.1" stroke-linejoin="round" fill="none"/><path d="M29 52C33 50 37 49 41 49" stroke="' + col + '" stroke-width="1.6" stroke-dasharray="2 2"/>';
        break;
      case 'calendar':
        emblem = '<rect x="33" y="34" width="22" height="19" rx="3" stroke="' + col + '" stroke-width="2" fill="none"/><path d="M33 40H55M38 31V36M50 31V36" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/><circle cx="44" cy="46.5" r="2.5" fill="' + col + '"/>';
        break;
      case 'season':
        emblem = '<path d="M44 31C47 36 52 38 52 44C52 49 48.5 53 44 53C39.5 53 36 49 36 44C36 38 41 36 44 31Z" stroke="' + col + '" stroke-width="2" fill="none"/><path d="M44 36V53M44 45L48 41M44 48L40 44" stroke="' + col + '" stroke-width="1.7" stroke-linecap="round"/>';
        break;
      case 'seal':
        emblem = '<ellipse cx="44" cy="45" rx="12" ry="9" stroke="' + col + '" stroke-width="2" fill="none"/><circle cx="39.5" cy="43" r="1.4" fill="' + col + '"/><circle cx="48.5" cy="43" r="1.4" fill="' + col + '"/><path d="M41 47C42 48.5 43.8 48.2 44 47C44.2 48.2 46 48.5 47 47" stroke="' + col + '" stroke-width="1.6" stroke-linecap="round"/>';
        break;
      case 'sword':
        emblem = '<path d="M35 52L53 34M49 33L54 38M34 48L39 53M33 54L36 51" stroke="' + col + '" stroke-width="2.1" stroke-linecap="round"/><path d="M35 34L53 52" stroke="' + col + '" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="3 2"/>';
        break;
      case 'compass':
        emblem = '<circle cx="44" cy="44" r="11" stroke="' + col + '" stroke-width="1.9" fill="none"/><path d="M44 35L47 44L44 53L41 44L44 35Z" stroke="' + col + '" stroke-width="1.8" stroke-linejoin="round" fill="none"/><circle cx="44" cy="44" r="1.8" fill="' + col + '"/>';
        break;
      case 'receipt':
        emblem = '<path d="M35 33H53V54L50 51.5L47 54L44 51.5L41 54L38 51.5L35 54V33Z" stroke="' + col + '" stroke-width="1.9" stroke-linejoin="round" fill="none"/><path d="M39 39H49M39 43.5H49M39 48H45" stroke="' + col + '" stroke-width="1.7" stroke-linecap="round"/>';
        break;
      case 'crown':
        emblem = '<path d="M33 50L34.5 37L40.5 43L44 34L47.5 43L53.5 37L55 50H33Z" stroke="' + col + '" stroke-width="2" stroke-linejoin="round" fill="none"/><circle cx="44" cy="31.5" r="1.8" fill="' + col + '"/>';
        break;
      case 'letter':
        emblem = '<rect x="32" y="36" width="24" height="16" rx="2.5" stroke="' + col + '" stroke-width="1.9" fill="none"/><path d="M33 37.5L44 45.5L55 37.5" stroke="' + col + '" stroke-width="1.9" stroke-linecap="round"/><circle cx="44" cy="45" r="2.6" fill="' + col + '"/>';
        break;
      case 'tea':
        emblem = '<path d="M34 42H50V47C50 51 47 53 42 53C37 53 34 51 34 47V42Z" stroke="' + col + '" stroke-width="2" fill="none"/><path d="M50 44H53.5C55 44 55 48.5 53 48.5H50" stroke="' + col + '" stroke-width="1.8"/><path d="M39 38C39 35.5 41 35 41 33M45 38C45 35.5 47 35 47 33" stroke="' + col + '" stroke-width="1.6" stroke-linecap="round"/>';
        break;
      case 'star':
        emblem = '<path d="M44 32L47 39.8L55.2 40.5L49 45.8L50.8 53.8L44 49.5L37.2 53.8L39 45.8L32.8 40.5L41 39.8L44 32Z" stroke="' + col + '" stroke-width="2" stroke-linejoin="round" fill="none"/>';
        break;
      default:
        emblem = '<path d="M44 52C44 52 34 45.5 34 39.5C34 36.2 36.8 34.5 39.5 35.2C41.5 35.8 43 37.2 44 38.8C45 37.2 46.5 35.8 48.5 35.2C51.2 34.5 54 36.2 54 39.5C54 45.5 44 52 44 52Z" stroke="' + col + '" stroke-width="2" stroke-linejoin="round" fill="none"/>';
    }

    var shapeBorder = v.hexFrame
      ? '<polygon points="44,3 82,20 82,68 44,85 6,68 6,20" stroke="' + col + '" stroke-width="3" fill="none" stroke-linejoin="round"/>' +
        '<polygon points="44,8 77,23 77,65 44,80 11,65 11,23" stroke="' + col + '" stroke-width="1.3" stroke-dasharray="4 2.5" fill="none" stroke-linejoin="round"/>'
      : '<circle cx="44" cy="44" r="39" stroke="' + col + '" stroke-width="3" fill="none"/>' +
        '<circle cx="44" cy="44" r="34" stroke="' + col + '" stroke-width="1.3" stroke-dasharray="4 2.5" fill="none"/>';

    return '<svg viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg">' +
      shapeBorder +
      '<text x="44" y="27" text-anchor="middle" fill="' + col + '" font-size="8.1" font-weight="900" font-family="sans-serif" letter-spacing="0.4">' + escHtml(v.title) + '</text>' +
      emblem +
      '<text x="44" y="66" text-anchor="middle" fill="' + col + '" font-size="8.0" font-weight="800" font-family="sans-serif">' + escHtml(v.sub) + '</text>' +
    '</svg>';
  }

  /* --------------------------------------------------------------------------
     7. DỮ LIỆU & ĐỘNG CƠ 10 TÍNH NĂNG CỐT LÕI (ĐÃ VÁ SẠCH LỖI & NÂNG CẤP SÂU)
     -------------------------------------------------------------------------- */

  /* === #1 GROUP CHAT HỘI NÓI XẤU LINH VẬT (CÓ TRẢ LỜI TỰ DO & CHỐNG RÒ TIMER) === */
  var chatPanicTimer = null;
  var chatReplyTimer = null;

  var CHAT_REPLIES = [
    { label: 'Ê nói xấu gì đó?!', replyBy: 'bunny', text: 'Á á chủ sổ nghe thấy rồi!! Tụi em đang bàn cách cổ vũ chủ sổ đó mà... (chắc chắn 99% luôn!)' },
    { label: 'Đợi đó đi làm việc liền!', replyBy: 'seal', text: 'Nói được làm được nha sư phụ! Xong 1 việc thôi là em pha liền ly Uji Matcha tinh thần 🍵' },
    { label: 'Hôm nay hơi mệt xíu...', replyBy: 'swan', text: 'Mệt thì dựa lưng thở sâu một nhịp đi chủ sổ. Quý tộc cho phép nghỉ 10 phút nạp pin, cấm tự trách mình nha!' },
    { label: 'Thưởng tụi cưng nè ✨', replyBy: 'bunny', text: 'Huhu thương chủ sổ nhất trần đời!! Đợi chủ làm xong việc tụi em múa quạt ăn mừng liền!' }
  ];

  function clearChatTimers() {
    if (chatPanicTimer) { clearTimeout(chatPanicTimer); chatPanicTimer = null; }
    if (chatReplyTimer) { clearTimeout(chatReplyTimer); chatReplyTimer = null; }
  }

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
    var todayJoys = (soul.littleJoys || []).filter(function (j) { return j && j.date === today; }).length;

    var msgs = [];
    if (wardrobeCnt >= 3 && doneToday === 0) {
      msgs.push({ who: 'bunny', name: 'Bé Thỏ Mochi', text: 'Ê mấy bà ơi, chủ sổ vô Tủ Đồ ngắm quần áo ' + wardrobeCnt + ' lần rồi mà chưa tick nổi 1 việc nào luôn á...' });
      msgs.push({ who: 'seal', name: 'Hải Cẩu Pudding', text: 'Thôi kệ đi, lên đồ lộng lẫy trước rồi lát chạy deadline mới có khí thế hehe.' });
      msgs.push({ who: 'swan', name: 'Thiên Nga Quý Tộc', text: 'Gu thẩm mỹ 10 điểm nhưng tiến độ thì... thôi em không dám chấm luôn á.', juicy: true });
    } else if (postponed >= 2) {
      msgs.push({ who: 'swan', name: 'Thiên Nga Quý Tộc', text: 'Báo cáo hội đồng: Hiện có ' + postponed + ' đầu việc đang bị bấm "Dời mai" nằm đợi ngoài kia.' });
      msgs.push({ who: 'bunny', name: 'Bé Thỏ Mochi', text: 'Chắc chủ sổ đang ủ mưu làm cú lội ngược dòng phút 89 đó mấy bà ơi!', juicy: true });
      msgs.push({ who: 'seal', name: 'Hải Cẩu Pudding', text: 'Qua tab Gấp Giấy bốc đại 1 việc làm 5 phút đầu tiên là trôi vèo vèo liền!' });
    } else if (doneToday >= 3) {
      msgs.push({ who: 'bunny', name: 'Bé Thỏ Mochi', text: 'Trời đất ơi hôm nay chủ sổ quét cái vèo ' + doneToday + ' việc luôn rồi kìa!! Đỉnh thật sự!' });
      msgs.push({ who: 'seal', name: 'Hải Cẩu Pudding', text: 'Ủa nay trời có mưa sao băng không mà chủ sổ năng suất đột biến dữ vậy ta?', juicy: true });
      msgs.push({ who: 'swan', name: 'Thiên Nga Quý Tộc', text: 'Phong thái đỉnh cao phải thế chứ! Duyệt 100 điểm thanh lịch & xứng đáng tự thưởng ly trà ngon!' });
    } else if (todayJoys > 0) {
      msgs.push({ who: 'seal', name: 'Hải Cẩu Pudding', text: 'Hôm nay chủ sổ vừa cất ' + todayJoys + ' điều nhỏ bé dễ thương vào lọ ký ức đó!' });
      msgs.push({ who: 'swan', name: 'Thiên Nga Quý Tộc', text: 'Người biết trân trọng niềm vui nhỏ mỗi ngày là người có tâm hồn rất đẹp nha.' });
      msgs.push({ who: 'bunny', name: 'Bé Thỏ Mochi', text: 'Tui lén đọc mà thấy ấm lòng ghê... à khoan đừng nói chủ biết tui đọc lén nha!', juicy: true });
    } else if (hour >= 23 || hour < 5) {
      msgs.push({ who: 'seal', name: 'Hải Cẩu Pudding', text: 'Khuya lắm rồi mà ánh đèn màn hình của chủ sổ vẫn còn sáng kìa...' });
      msgs.push({ who: 'bunny', name: 'Bé Thỏ Mochi', text: 'Sáng mai lại ngáp ngắn ngáp dài cho coi, tui cá nửa hũ cà rốt luôn!', juicy: true });
      msgs.push({ who: 'swan', name: 'Thiên Nga Quý Tộc', text: 'Ngủ sớm dưỡng nhan đi chủ sổ ơi, việc còn lại để ngày mai tụi em gánh phụ cho.' });
    } else {
      msgs.push({ who: 'bunny', name: 'Bé Thỏ Mochi', text: 'Hôm nay bầu trời tâm trạng là ' + weather + ', còn ' + pendingToday + ' việc nhỏ đang chờ mình ghé thăm nè.' });
      msgs.push({ who: 'seal', name: 'Hải Cẩu Pudding', text: 'Tui nghi lát nữa chủ lại mở Tủ Đồ phối nơ mới cho tụi mình trước khi làm việc cho xem.', juicy: true });
      msgs.push({ who: 'swan', name: 'Thiên Nga Quý Tộc', text: 'Cứ thong thả làm từng việc một thôi, làm xong nhớ ghé Trạm Trà uống miếng nước ấm nhé!' });
    }
    return msgs;
  }

  function generateSmartMascotReply(userText) {
    var low = String(userText || '').toLowerCase();
    if (/mệt|đuối|oải|chán|áp lực|stress|buồn|khóc|nản/.test(low)) {
      return [
        { who: 'seal', name: 'Hải Cẩu Pudding', text: 'Ôm chủ sổ một cái thật chặt nè! Hôm nay vất vả rồi, qua Trạm Trà hít thở 3 nhịp với tụi em đi, mọi thứ từ từ gỡ nha.' },
        { who: 'bunny', name: 'Bé Thỏ Mochi', text: 'Đúng đó! Không sao hết á, nghỉ một chút cho ấm người rồi mình tính tiếp, tụi em luôn ở đây mà!' }
      ];
    }
    if (/đói|ăn|trà sữa|matcha|cà phê|cafe|khát/.test(low)) {
      return [
        { who: 'seal', name: 'Hải Cẩu Pudding', text: 'Nhắc tới đồ ăn thức uống là mắt em sáng rực liền! Đi nạp năng lượng ngay đi chủ ơi, cái bụng no mới có sức cày!' }
      ];
    }
    if (/xong|hoàn thành|hết rồi|tick|mới làm/.test(low)) {
      return [
        { who: 'swan', name: 'Thiên Nga Quý Tộc', text: 'Xuất sắc quá đỗi! Một tràng pháo tay quý tộc dành cho sự kiên trì của chủ sổ!' },
        { who: 'bunny', name: 'Bé Thỏ Mochi', text: 'Nhớ ghé Hũ Sao ngắm ngôi sao mới vừa rơi xuống hũ nha!' }
      ];
    }
    if (/ngủ|khuya|buồn ngủ|nằm/.test(low)) {
      return [
        { who: 'swan', name: 'Thiên Nga Quý Tộc', text: 'Chúc chủ sổ ngủ thật ngon và mơ toàn giấc mơ dịu dàng nha. Tắt màn hình nghỉ mắt thôi!' }
      ];
    }
    if (/thương|yêu|cưng|dễ thương|cute/.test(low)) {
      return [
        { who: 'bunny', name: 'Bé Thỏ Mochi', text: 'Á ngại quá hai tai đỏ ửng hết trơn rồi nè! Tụi em cũng thương chủ sổ số 1 luôn!' }
      ];
    }
    var fallbacks = [
      { who: 'bunny', name: 'Bé Thỏ Mochi', text: 'Tụi em ghi nhận vào sổ tay mật rồi nha! Chúc chủ sổ một ngày vừa êm đềm vừa trôi việc!' },
      { who: 'seal', name: 'Hải Cẩu Pudding', text: 'Duyệt luôn sư phụ ơi! Cần bốc quẻ chọn việc thì ghé tab Gấp Giấy nha!' },
      { who: 'swan', name: 'Thiên Nga Quý Tộc', text: 'Thần thái hôm nay rất ổn áp đó chủ sổ, cứ giữ nhịp độ nhẹ nhàng mà chắc chắn này nhé!' }
    ];
    return [pickOne(fallbacks)];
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

  /* === #2 NHẬT BÁO INKDAY WEEKLY (MINH HỌA VẼ TAY ĐỘC QUYỀN + VINH DANH NỖ LỰC) === */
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
      starsCount: done7 + (soul.customStars || []).length,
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

    var stats = computeWeeklyStats();
    var today = new Date();
    var issueNo = Math.max(1, Math.floor((today.getTime() - new Date(2026, 0, 1).getTime()) / (7 * 86400000)));

    drawPaperTexture(g, w, h, '#F7F0DF');

    // Khung viền đôi vẽ tay cổ điển
    sketchRoundRect(g, 18, 18, w - 36, h - 36, 8, null, '#221A26', 3.6, 11);
    sketchRoundRect(g, 26, 26, w - 52, h - 52, 5, null, '#221A26', 1.4, 12);

    // Hoa văn góc báo
    drawSparkleDoodle(g, 52, 58, 9, '#F59E0B');
    drawSparkleDoodle(g, w - 52, 58, 9, '#EC2B7A');

    // Masthead
    g.fillStyle = '#221A26';
    g.font = '900 42px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('NHẬT BÁO INKDAY', w / 2, 78);

    inkSetPen(g, '#221A26', 2.8);
    sketchLine(g, 38, 92, w - 38, 92, 21, 0.8);
    g.font = 'bold 13.5px sans-serif';
    g.textAlign = 'left';
    g.fillText('ẤN BẢN ĐẶC BIỆT #' + issueNo, 42, 114);
    g.textAlign = 'center';
    g.fillText('TUẦN LỄ ' + formatVnDate(formatDateKeySafe(today)), w / 2, 114);
    g.textAlign = 'right';
    g.fillText('KHO BÁU: ' + stats.coins + ' XU', w - 42, 114);
    inkSetPen(g, '#221A26', 1.8);
    sketchLine(g, 38, 124, w - 38, 124, 22, 0.8);

    // Giật tít ấm áp & hóm hỉnh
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

    sketchRoundRect(g, 40, 138, 156, 27, 6, '#DC2626', '#221A26', 2, 33, 'rgba(250,204,21,0.45)');
    g.fillStyle = '#FEF08A';
    g.font = 'bold 12.5px sans-serif';
    g.textAlign = 'center';
    g.fillText('★ TIN TRANG NHẤT', 118, 156);

    g.fillStyle = '#221A26';
    g.font = '900 25px Georgia, serif';
    g.textAlign = 'left';
    var nextY = wrapCanvasText(g, hl, 42, 198, w - 84, 32, 3);

    // Khung tranh phóng sự vẽ tay độc quyền (Phóng viên Thỏ Mochi + Hải Cẩu Pudding + Thiên Nga)
    var boxY = Math.max(nextY + 4, 276);
    sketchRoundRect(g, 40, boxY, 326, 222, 12, '#FFFDF7', '#221A26', 2.4, 40, 'rgba(236,43,122,0.12)');

    // Bầu trời & đồi cỏ vẽ tay trong khung phóng sự
    g.save();
    g.beginPath();
    g.rect(44, boxY + 4, 318, 186);
    g.clip();
    var skyG = g.createLinearGradient(44, boxY + 4, 44, boxY + 135);
    skyG.addColorStop(0, '#E0F2FE');
    skyG.addColorStop(1, '#FEF9C3');
    g.fillStyle = skyG;
    g.fillRect(44, boxY + 4, 318, 140);

    // Đám mây phồng vẽ tay
    inkSetPen(g, '#221A26', 1.8, '#FFFFFF');
    g.beginPath();
    g.arc(94, boxY + 42, 13, Math.PI * 0.8, Math.PI * 1.95);
    g.arc(112, boxY + 37, 17, Math.PI * 1.05, Math.PI * 1.95);
    g.arc(130, boxY + 43, 12, Math.PI * 1.2, Math.PI * 0.2);
    g.closePath();
    g.fill();
    g.stroke();

    // Thảm cỏ ấm áp
    g.fillStyle = '#D9F99D';
    g.strokeStyle = '#221A26';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(44, boxY + 190);
    g.lineTo(44, boxY + 132);
    g.quadraticCurveTo(200, boxY + 112, 362, boxY + 134);
    g.lineTo(362, boxY + 190);
    g.closePath();
    g.fill();
    g.stroke();

    // Vẽ Phóng viên Thỏ Mochi cầm micro phỏng vấn Hải Cẩu Pudding cầm ly Matcha + Thiên Nga lấp ló
    drawExclusiveMascot(g, 'swan', 324, boxY + 124, 0.62, 'happy');
    drawExclusiveMascot(g, 'bunny', 120, boxY + 138, 0.92, 'reporter');
    drawExclusiveMascot(g, 'seal', 246, boxY + 142, 0.9, 'interview');
    drawSparkleDoodle(g, 184, boxY + 78, 7, '#EC2B7A');
    drawHeartDoodle(g, 286, boxY + 74, 6.5, '#FB7185');
    g.restore();

    g.fillStyle = '#221A26';
    g.font = 'italic 11.4px sans-serif';
    g.textAlign = 'left';
    g.fillText('Minh họa vẽ tay: Phóng viên Thỏ Mochi tác nghiệp.', 50, boxY + 210);

    // Cột phải: Phỏng vấn độc quyền & Góc Vinh Danh Nỗ Lực Thầm Lặng
    sketchRoundRect(g, 380, boxY, 258, 222, 12, '#FFF9EB', '#221A26', 2.1, 49);
    g.fillStyle = '#221A26';
    g.font = 'bold 16px Georgia, serif';
    g.fillText('GÓC GHI NHẬN TÂM HỒN', 394, boxY + 26);
    inkSetPen(g, '#EC2B7A', 2);
    sketchLine(g, 394, boxY + 34, 622, boxY + 34, 51, 0.6);

    g.fillStyle = '#374151';
    g.font = '13.5px sans-serif';
    var quoteTxt = stats.done7 > 0
      ? ('"Tuần qua chủ sổ đã hoàn thành ' + stats.done7 + ' việc, giữ chuỗi ' + stats.streak + ' ngày và góp nhặt từng niềm vui nhỏ thật đáng tự hào!"')
      : ('"Một tuần lắng lại để hít thở và nạp năng lượng. Tờ báo tuần này vinh danh sự dịu dàng bạn dành cho chính mình!"');
    wrapCanvasText(g, quoteTxt, 394, boxY + 56, 230, 20, 4);

    g.font = 'bold 12.8px sans-serif';
    g.fillStyle = '#9F1239';
    g.fillText('✦ Chuỗi bền bỉ: ' + stats.streak + ' ngày', 394, boxY + 150);
    g.fillStyle = '#065F46';
    g.fillText('✦ Mảng nổi bật: ' + stats.topTag, 394, boxY + 172);
    g.fillStyle = '#7C2D12';
    g.fillText('✦ Điều nhỏ bé & Trà ấm: ' + (stats.joysCount + stats.teaCups) + ' khoảnh khắc', 394, boxY + 194);

    // Biểu đồ năng suất & tâm trạng 7 ngày vẽ tay
    var chartY = boxY + 248;
    g.fillStyle = '#221A26';
    g.font = 'bold 15.5px Georgia, serif';
    g.textAlign = 'left';
    g.fillText('NHỊP ĐIỆU NĂNG SUẤT & BẦU TRỜI TÂM TRẠNG 7 NGÀY', 42, chartY);
    inkSetPen(g, '#221A26', 2);
    sketchLine(g, 42, chartY + 8, w - 42, chartY + 8, 62, 0.7);

    var maxDone = 1;
    stats.moods.forEach(function (m) { if (m.done > maxDone) maxDone = m.done; });
    var colW = (w - 96) / 7;
    stats.moods.forEach(function (m, idx) {
      var cx = 48 + idx * colW + colW / 2;
      var barH = Math.max(14, Math.round((m.done / maxDone) * 62));
      var fillC = idx === 6 ? '#F472B6' : (m.done > 0 ? '#FBBF24' : '#E5E7EB');
      sketchRoundRect(g, cx - 18, chartY + 124 - barH, 36, barH, 6, fillC, '#221A26', 2, 70 + idx, 'rgba(34,26,38,0.1)');
      g.fillStyle = '#221A26';
      g.font = 'bold 12px sans-serif';
      g.textAlign = 'center';
      g.fillText(String(m.done), cx, chartY + 117 - barH);
      g.font = '13px sans-serif';
      g.fillText(m.weather, cx, chartY + 29);
      g.font = 'bold 11.5px sans-serif';
      g.fillText(m.label, cx, chartY + 143);
    });

    // Góc rao vặt chữa lành cuối trang
    var adY = chartY + 166;
    sketchRoundRect(g, 40, adY, w - 80, 96, 12, '#FEF3C7', '#221A26', 2.1, 90, 'rgba(245,158,11,0.2)');
    var ads = [
      'TIN NHẮN NHỎ: Cần đổi 1 chút lo âu lấy 1 tách trà hoa cúc ấm tại Trạm Trà Tĩnh Tâm. Miễn phí hoàn toàn cho chủ sổ InkDay!',
      'RAO VẶT DỄ THƯƠNG: Hộp Thư Thời Gian đang mở cửa — hãy gửi 1 lá thư đóng dấu sáp cho chính bạn của tháng sau nhé!',
      'GÓC NHẮC NHỞ: Đừng quên thả 1 điều biết ơn nhỏ xíu vào lọ hôm nay để biến thành Ngôi Sao Hồng lấp lánh trong hũ!'
    ];
    g.fillStyle = '#B45309';
    g.font = 'bold 13px sans-serif';
    g.textAlign = 'left';
    g.fillText('✿ GÓC RAO VẶT DỊU DÀNG CUỐI TRANG', 58, adY + 27);
    g.fillStyle = '#221A26';
    g.font = '13.8px sans-serif';
    wrapCanvasText(g, ads[tabloidVariant % ads.length], 58, adY + 50, w - 116, 21, 2);

    g.font = 'bold 11px sans-serif';
    g.fillStyle = '#6B7280';
    g.textAlign = 'center';
    g.fillText('INKDAY HANDCRAFTED PRESS • ẤN BẢN LƯU GIỮ HÀNH TRÌNH CỦA RIÊNG BẠN', w / 2, h - 36);
  }

  /* === #3 MÁY IN HÓA ĐƠN CUỐI NGÀY (CÓ THU NGÂN HẢI CẨU VẼ TAY & XEM LẠI KHO) === */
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

    // Nền ngoài pastel để nổi bật tờ hóa đơn răng cưa
    g.fillStyle = '#FCE7F3';
    g.fillRect(0, 0, w, h);

    // Tờ giấy hóa đơn có răng cưa xé giấy vẽ tay trên & dưới
    var px = 22, py = 20, pw = w - 44, ph = h - 40;
    g.fillStyle = 'rgba(34,26,38,0.14)';
    g.fillRect(px + 5, py + 6, pw, ph);

    g.fillStyle = '#FFFDF7';
    g.strokeStyle = '#221A26';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(px, py + 8);
    var teeth = 18;
    var tw = pw / teeth;
    for (var t = 0; t < teeth; t++) {
      g.lineTo(px + t * tw + tw * 0.5, py);
      g.lineTo(px + (t + 1) * tw, py + 8);
    }
    g.lineTo(px + pw, py + ph - 8);
    for (var b = teeth; b > 0; b--) {
      g.lineTo(px + b * tw - tw * 0.5, py + ph);
      g.lineTo(px + (b - 1) * tw, py + ph - 8);
    }
    g.closePath();
    g.fill();
    g.stroke();

    // Minh họa Thu ngân Hải Cẩu Pudding đội mũ xanh vẽ tay ngay đầu hóa đơn!
    drawExclusiveMascot(g, 'seal', w / 2, py + 58, 0.78, 'cashier');

    g.fillStyle = '#221A26';
    g.font = 'bold 21px monospace';
    g.textAlign = 'center';
    g.fillText('★ INKDAY SOUL MART ★', w / 2, py + 114);
    g.font = '12.5px monospace';
    g.fillText('BIÊN LAI NHÂN PHẨM • ' + formatVnDate(rc.date), w / 2, py + 134);

    inkSetPen(g, '#6B7280', 1.5);
    g.setLineDash([5, 4]);
    g.beginPath(); g.moveTo(px + 18, py + 148); g.lineTo(px + pw - 18, py + 148); g.stroke();
    g.setLineDash([]);

    var y = py + 174;
    g.font = '13px monospace';
    rc.items.forEach(function (it) {
      var label = it.name.length > 27 ? it.name.slice(0, 26) + '…' : it.name;
      g.fillStyle = '#1F2937';
      g.textAlign = 'left';
      g.fillText(label, px + 20, y);
      g.fillStyle = '#9F1239';
      g.font = 'bold 13px monospace';
      g.textAlign = 'right';
      g.fillText(it.val, px + pw - 20, y);
      g.font = '13px monospace';
      y += 28;
    });

    g.setLineDash([5, 4]);
    g.beginPath(); g.moveTo(px + 18, y - 8); g.lineTo(px + pw - 18, y - 8); g.stroke();
    g.setLineDash([]);

    g.fillStyle = '#221A26';
    g.font = 'bold 16px monospace';
    g.textAlign = 'left';
    g.fillText('TỔNG THU HOẠCH:', px + 20, y + 18);
    g.fillStyle = '#EC2B7A';
    g.textAlign = 'right';
    g.fillText('+' + rc.totalXu + ' XU', px + pw - 20, y + 18);

    g.fillStyle = '#374151';
    g.font = 'italic 12.8px sans-serif';
    g.textAlign = 'left';
    wrapCanvasText(g, rc.cashierNote, px + 20, y + 46, pw - 40, 19, 3);

    // Mã vạch sắc nét cuối phiếu
    var bx = 98;
    var by = h - 78;
    for (var bi = 0; bi < 44; bi++) {
      var bw = (bi * 7 + rc.doneCount) % 3 === 0 ? 4 : 2;
      g.fillStyle = '#221A26';
      g.fillRect(bx, by, bw, 30);
      bx += bw + ((bi % 2) ? 3 : 2);
      if (bx > w - 98) break;
    }
    return c;
  }

  /* === #4 BƯU THIẾP ĐI BỤI — 10 ĐỊA DANH VẼ TAY ĐỘC QUYỀN 100% KHÁC BIỆT === */
  var POSTCARD_PLACES = [
    { id: 'matcha-hill',    name: 'Đồi Matcha Săn Mây',          sky: ['#ECFDF5', '#A7F3D0'], note: 'Lên đồi chè xanh mướt săn mây sớm, thưởng thức bát Uji Matcha ấm nóng thơm lừng!' },
    { id: 'fishing-port',   name: 'Hải Đăng Hoàng Hôn',          sky: ['#FED7AA', '#FDA4AF'], note: 'Ngồi bên ngọn hải đăng ngắm thuyền buồm về bến, gió biển thổi bay hết mọi âu lo!' },
    { id: 'pixel-vinyl',    name: 'Tiệm Đĩa Than Lofi',          sky: ['#312E81', '#6D28D9'], note: 'Trốn vào tiệm đĩa than cổ dưới ánh đèn vàng, gửi về cho chủ sổ một bản nhạc thật êm.' },
    { id: 'mushroom-wood',  name: 'Rừng Nấm Đom Đóm',            sky: ['#064E3B', '#022C22'], note: 'Lạc bước giữa khu rừng nấm phát sáng, tụi em gom mấy giọt đom đóm lấp lánh gửi về nè!' },
    { id: 'swan-lake',      name: 'Hồ Sen Ánh Trăng',            sky: ['#0F172A', '#1E3A8A'], note: 'Trăng lưỡi liềm soi bóng xuống đầm sen yên ả, Thiên Nga múa một điệu thật thanh bình!' },
    { id: 'saigon-rain',    name: 'Góc Cà Phê Phin Chiều Mưa',   sky: ['#CBD5E1', '#94A3B8'], note: 'Trú mưa dưới mái hiên cũ, nghe tiếng cà phê phin nhỏ giọt tí tách ấm cả buổi chiều.' },
    { id: 'aurora-peak',    name: 'Đỉnh Tuyết Cực Quang',        sky: ['#0F172A', '#0369A1'], note: 'Giữa rừng thông tuyết trắng, dải cực quang xanh ngọc uốn lượn đẹp như một giấc mơ!' },
    { id: 'lantern-street', name: 'Phố Cổ Đèn Lồng Đêm Hội',     sky: ['#451A03', '#9A3412'], note: 'Cả con phố cổ rực sáng đèn ông sao và đèn lồng lụa, cầu chúc chủ sổ luôn bình an rực rỡ!' },
    { id: 'bakery-alley',   name: 'Hẻm Bánh Mì Bơ Tỏi Sớm Mai',  sky: ['#FEF3C7', '#FDE68A'], note: 'Nắng sớm chiếu qua tiệm bánh nhỏ thơm mùi bơ mới nướng, mua ngay 1 ổ giòn rụm cho chủ!' },
    { id: 'starry-train',   name: 'Chuyến Tàu Đêm Ngân Hà',      sky: ['#1E1B4B', '#312E81'], note: 'Chuyến tàu gỗ lướt nhẹ trên mặt nước phản chiếu bầu trời sao, chở đầy ước mơ đẹp về nhà.' }
  ];

  function drawPostcardLandscapeScene(g, place, gx, gy, gw, gh) {
    g.save();
    g.beginPath();
    g.rect(gx, gy, gw, gh);
    g.clip();

    // Nền trời chuyển sắc
    var skyGrd = g.createLinearGradient(gx, gy, gx, gy + gh * 0.78);
    skyGrd.addColorStop(0, place.sky[0]);
    skyGrd.addColorStop(1, place.sky[1]);
    g.fillStyle = skyGrd;
    g.fillRect(gx, gy, gw, gh);

    var id = place.id;
    inkSetPen(g, '#221A26', 2.1);

    if (id === 'matcha-hill') {
      // Mặt trời sớm dịu & mây bông
      sketchOval(g, gx + gw - 68, gy + 66, 28, 28, 0, '#FEF08A', '#221A26', 2, 101);
      // 3 tầng đồi chè bậc thang vẽ tay
      var hills = [
        { y: 185, c: '#86EFAC', cy: 145 },
        { y: 235, c: '#4ADE80', cy: 195 },
        { y: 285, c: '#22C55E', cy: 250 }
      ];
      hills.forEach(function (hl, idx) {
        g.fillStyle = hl.c;
        g.beginPath();
        g.moveTo(gx, gy + gh);
        g.lineTo(gx, gy + hl.y);
        g.quadraticCurveTo(gx + gw * (idx % 2 ? 0.65 : 0.35), gy + hl.cy, gx + gw, gy + hl.y - 12);
        g.lineTo(gx + gw, gy + gh);
        g.closePath();
        g.fill();
        g.stroke();
      });
      // Bàn gỗ & bát trà Matcha bốc khói góc trái
      sketchRoundRect(g, gx + 14, gy + gh - 68, 92, 56, 8, '#D97706', '#221A26', 2.1, 104);
      sketchOval(g, gx + 58, gy + gh - 56, 22, 13, 0, '#4D7C0F', '#221A26', 2, 105);
      sketchOval(g, gx + 58, gy + gh - 59, 17, 7, 0, '#84CC16', '#221A26', 1.5, 106);

    } else if (id === 'fishing-port') {
      // Mặt trời hoàng hôn lặn trên biển
      sketchOval(g, gx + 120, gy + 175, 42, 42, 0, '#FDE047', '#221A26', 2, 111);
      // Biển xanh chiều & sóng lấp lánh
      g.fillStyle = '#0284C7';
      g.fillRect(gx, gy + 195, gw, gh - 195);
      sketchLine(g, gx, gy + 195, gx + gw, gy + 195, 112, 1.2);
      g.strokeStyle = '#FEF08A';
      for (var wv = 0; wv < 7; wv++) {
        sketchLine(g, gx + 35 + (wv * 42) % 260, gy + 218 + wv * 18, gx + 75 + (wv * 42) % 260, gy + 218 + wv * 18, 120 + wv, 1.8);
      }
      // Mỏm đá & Ngọn hải đăng kẻ sọc đỏ trắng
      g.strokeStyle = '#221A26';
      g.fillStyle = '#78350F';
      g.beginPath();
      g.moveTo(gx + gw - 115, gy + 250);
      g.quadraticCurveTo(gx + gw - 60, gy + 205, gx + gw, gy + 225);
      g.lineTo(gx + gw, gy + 265);
      g.closePath();
      g.fill();
      g.stroke();
      sketchRoundRect(g, gx + gw - 68, gy + 108, 28, 112, 4, '#FFFFFF', '#221A26', 2.2, 115);
      g.fillStyle = '#EF4444';
      g.fillRect(gx + gw - 66, gy + 132, 24, 20);
      g.fillRect(gx + gw - 66, gy + 174, 24, 20);
      sketchOval(g, gx + gw - 54, gy + 102, 16, 10, 0, '#FEF08A', '#221A26', 2, 116);
      // Thuyền buồm nhỏ & hải âu
      g.fillStyle = '#FFFDF7';
      g.beginPath();
      g.moveTo(gx + 68, gy + 212); g.lineTo(gx + 88, gy + 168); g.lineTo(gx + 104, gy + 212); g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = '#92400E';
      g.beginPath();
      g.moveTo(gx + 58, gy + 213); g.lineTo(gx + 114, gy + 213); g.lineTo(gx + 102, gy + 226); g.lineTo(gx + 68, gy + 226); g.closePath();
      g.fill(); g.stroke();

    } else if (id === 'pixel-vinyl') {
      // Tường tiệm đĩa ấm cúng & vầng sáng đèn thả trần
      g.fillStyle = 'rgba(254, 240, 138, 0.16)';
      g.beginPath();
      g.moveTo(gx + 180, gy + 58); g.lineTo(gx + 40, gy + gh); g.lineTo(gx + 330, gy + gh); g.closePath();
      g.fill();
      // Đèn thả cổ điển
      sketchLine(g, gx + 180, gy, gx + 180, gy + 52, 130, 0.5);
      g.fillStyle = '#F59E0B';
      g.beginPath();
      g.arc(gx + 180, gy + 62, 22, Math.PI, 0);
      g.closePath(); g.fill(); g.stroke();
      // 3 đĩa than Vinyl treo tường
      [78, 182, 286].forEach(function (vx, vi) {
        sketchOval(g, gx + vx, gy + 142, 34, 34, 0, '#18181B', '#221A26', 2.2, 131 + vi);
        sketchOval(g, gx + vx, gy + 142, 12, 12, 0, vi === 1 ? '#EC2B7A' : '#FACC15', '#221A26', 1.6, 135 + vi);
      });
      // Kệ gỗ đầu đĩa & nốt nhạc bay
      sketchRoundRect(g, gx, gy + 258, gw, gh - 258, 2, '#78350F', '#221A26', 2.4, 139);
      g.fillStyle = '#FEF08A';
      g.font = 'bold 24px sans-serif';
      g.fillText('♪', gx + 65, gy + 222);
      g.fillText('♫', gx + 285, gy + 214);

    } else if (id === 'mushroom-wood') {
      // Thân cây cổ thụ hai bên
      g.fillStyle = '#14532D';
      g.fillRect(gx + 18, gy, 36, gh);
      g.fillRect(gx + gw - 52, gy, 38, gh);
      // Thảm rêu rừng đêm
      g.fillStyle = '#166534';
      g.beginPath();
      g.moveTo(gx, gy + gh); g.lineTo(gx, gy + 255);
      g.quadraticCurveTo(gx + gw * 0.5, gy + 225, gx + gw, gy + 260);
      g.lineTo(gx + gw, gy + gh); g.closePath(); g.fill(); g.stroke();
      // Cây nấm đốm đỏ khổng lồ & nấm phát sáng
      sketchRoundRect(g, gx + 74, gy + 188, 24, 78, 8, '#FEF3C7', '#221A26', 2.2, 141);
      g.fillStyle = '#EF4444';
      g.beginPath();
      g.ellipse(gx + 86, gy + 190, 54, 34, -0.06, Math.PI, 0);
      g.closePath(); g.fill(); g.stroke();
      sketchOval(g, gx + 64, gy + 174, 7, 5, 0, '#FFFFFF', null, 0, 142);
      sketchOval(g, gx + 96, gy + 168, 9, 6, 0, '#FFFFFF', null, 0, 143);
      // Đom đóm phát sáng lung linh
      [[145, 92], [230, 74], [278, 134], [186, 152], [90, 108]].forEach(function (pt) {
        g.fillStyle = 'rgba(250, 204, 21, 0.28)';
        g.beginPath(); g.arc(gx + pt[0], gy + pt[1], 14, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FEF08A';
        g.beginPath(); g.arc(gx + pt[0], gy + pt[1], 3.8, 0, Math.PI * 2); g.fill();
      });

    } else if (id === 'swan-lake') {
      // Trăng lưỡi liềm vàng & sao đêm
      g.fillStyle = '#FEF08A';
      g.beginPath();
      g.arc(gx + gw - 82, gy + 78, 32, 0.4, Math.PI * 1.65);
      g.quadraticCurveTo(gx + gw - 86, gy + 78, gx + gw - 58, gy + 92);
      g.closePath(); g.fill(); g.stroke();
      drawSparkleDoodle(g, gx + 78, gy + 64, 7, '#FEF08A');
      drawSparkleDoodle(g, gx + 168, gy + 48, 5.5, '#BAE6FD');
      // Mặt hồ đêm phản chiếu ánh trăng & hoa sen hồng
      g.fillStyle = '#172554';
      g.fillRect(gx, gy + 215, gw, gh - 215);
      sketchLine(g, gx, gy + 215, gx + gw, gy + 215, 151, 1);
      g.strokeStyle = '#FDE047';
      for (var rp = 0; rp < 5; rp++) {
        sketchLine(g, gx + gw - 108 + rp * 4, gy + 232 + rp * 16, gx + gw - 56 - rp * 4, gy + 232 + rp * 16, 155 + rp, 1);
      }
      g.strokeStyle = '#221A26';
      sketchOval(g, gx + 82, gy + 265, 24, 8, 0, '#22C55E', '#221A26', 1.8, 158);
      drawHeartDoodle(g, gx + 82, gy + 255, 10, '#F472B6');

    } else if (id === 'saigon-rain') {
      // Mái hiên sọc cổ điển quán cà phê Sài Gòn
      for (var stp = 0; stp < 7; stp++) {
        sketchRoundRect(g, gx + stp * 54, gy, 54, 48, 10, stp % 2 === 0 ? '#DC2626' : '#FFFDF7', '#221A26', 2, 160 + stp);
      }
      // Ô cửa sổ gỗ sáng đèn vàng ấm áp
      sketchRoundRect(g, gx + 42, gy + 84, 118, 116, 8, '#FEF3C7', '#221A26', 2.4, 168);
      sketchLine(g, gx + 101, gy + 84, gx + 101, gy + 200, 169, 0.5);
      sketchLine(g, gx + 42, gy + 142, gx + 160, gy + 142, 170, 0.5);
      // Mặt đường mưa & bàn gỗ nhỏ có ly cà phê phin sữa đá
      g.fillStyle = '#475569';
      g.fillRect(gx, gy + 265, gw, gh - 265);
      sketchRoundRect(g, gx + 48, gy + 262, 74, 58, 6, '#92400E', '#221A26', 2.2, 171);
      sketchRoundRect(g, gx + 74, gy + 236, 20, 26, 3, '#FDE68A', '#221A26', 1.8, 172);
      sketchRoundRect(g, gx + 71, gy + 222, 26, 14, 2, '#94A3B8', '#221A26', 1.8, 173);
      // Hạt mưa xiên vẽ tay lãng mạn
      g.strokeStyle = 'rgba(255, 255, 255, 0.62)';
      g.lineWidth = 1.4;
      for (var rn = 0; rn < 22; rn++) {
        var rxp = gx + ((rn * 47) % gw);
        var ryp = gy + 58 + ((rn * 61) % 250);
        g.beginPath(); g.moveTo(rxp, ryp); g.lineTo(rxp - 10, ryp + 20); g.stroke();
      }

    } else if (id === 'aurora-peak') {
      // Dải Cực Quang uốn lượn mềm mại trên bầu trời đêm
      var aur = g.createLinearGradient(gx, gy + 40, gx + gw, gy + 150);
      aur.addColorStop(0, 'rgba(52, 211, 153, 0.75)');
      aur.addColorStop(0.5, 'rgba(56, 189, 248, 0.65)');
      aur.addColorStop(1, 'rgba(192, 132, 252, 0.72)');
      g.strokeStyle = aur;
      g.lineWidth = 28;
      g.beginPath();
      g.moveTo(gx - 10, gy + 115);
      g.bezierCurveTo(gx + 110, gy + 30, gx + 220, gy + 160, gx + gw + 10, gy + 65);
      g.stroke();
      // Đỉnh núi tuyết đôi
      inkSetPen(g, '#221A26', 2.2, '#E0F2FE');
      g.beginPath();
      g.moveTo(gx - 10, gy + gh);
      g.lineTo(gx + 105, gy + 145);
      g.lineTo(gx + 195, gy + 235);
      g.lineTo(gx + 285, gy + 130);
      g.lineTo(gx + gw + 15, gy + gh);
      g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = '#F8FAFC';
      g.fillRect(gx, gy + 268, gw, gh - 268);

    } else if (id === 'lantern-street') {
      // Khu nhà cổ tường vàng ấm & ô cửa sổ gỗ Hội An phía xa
      sketchRoundRect(g, gx + 16, gy + 178, 108, 102, 4, '#B45309', '#221A26', 2, 177);
      sketchRoundRect(g, gx + 42, gy + 202, 46, 44, 6, '#FEF08A', '#221A26', 1.8, 178);
      sketchRoundRect(g, gx + gw - 120, gy + 184, 104, 96, 4, '#9A3412', '#221A26', 2, 179);
      sketchRoundRect(g, gx + gw - 92, gy + 206, 44, 42, 6, '#FDE68A', '#221A26', 1.8, 189);
      // Mái ngói phố cổ hai bên & dây đèn lồng rực rỡ có tua rua lụa
      g.fillStyle = '#78350F';
      g.beginPath();
      g.moveTo(gx, gy + 56); g.lineTo(gx + 96, gy + 108); g.lineTo(gx, gy + 124); g.closePath(); g.fill(); g.stroke();
      g.beginPath();
      g.moveTo(gx + gw, gy + 52); g.lineTo(gx + gw - 96, gy + 104); g.lineTo(gx + gw, gy + 120); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#FDE68A';
      sketchLine(g, gx + 10, gy + 82, gx + gw - 10, gy + 79, 180, 18);
      sketchLine(g, gx + 20, gy + 140, gx + gw - 20, gy + 136, 181, 16);
      var lCols = ['#EF4444', '#FACC15', '#EC2B7A', '#34D399', '#FB923C'];
      for (var lt = 0; lt < 5; lt++) {
        var lx = gx + 56 + lt * 64;
        var ly = gy + (lt % 2 === 0 ? 102 : 152);
        g.fillStyle = 'rgba(250, 204, 21, 0.25)';
        g.beginPath(); g.arc(lx, ly, 24, 0, Math.PI * 2); g.fill();
        sketchOval(g, lx, ly, 14, 16, 0, lCols[lt], '#221A26', 2, 182 + lt);
        g.strokeStyle = '#FACC15';
        g.lineWidth = 2;
        g.beginPath(); g.moveTo(lx, ly + 16); g.lineTo(lx, ly + 27); g.stroke();
      }
      g.fillStyle = '#57230C';
      g.fillRect(gx, gy + 275, gw, gh - 275);

    } else if (id === 'bakery-alley') {
      // Mặt tiền tiệm bánh Pháp-Việt nắng sớm
      g.fillStyle = '#FFFBEB';
      g.fillRect(gx + 24, gy + 52, gw - 48, 220);
      g.strokeRect(gx + 24, gy + 52, gw - 48, 220);
      for (var ba = 0; ba < 6; ba++) {
        sketchRoundRect(g, gx + 20 + ba * 54, gy + 44, 54, 34, 8, ba % 2 === 0 ? '#F59E0B' : '#FFFDF7', '#221A26', 2, 190 + ba);
      }
      sketchRoundRect(g, gx + 54, gy + 104, 130, 102, 12, '#FEF3C7', '#221A26', 2.2, 197);
      // Giỏ bánh mì Baguette & Croissant thơm lừng
      sketchRoundRect(g, gx + 36, gy + 248, 86, 56, 10, '#B45309', '#221A26', 2.2, 198);
      sketchOval(g, gx + 62, gy + 236, 14, 26, -0.35, '#F59E0B', '#221A26', 2, 199);
      sketchOval(g, gx + 92, gy + 238, 14, 24, 0.25, '#D97706', '#221A26', 2, 200);
      g.fillStyle = '#D6D3D1';
      g.fillRect(gx, gy + 278, gw, gh - 278);

    } else {
      // starry-train: Chuyến tàu đêm Ngân Hà lướt trên mặt nước sao
      drawSparkleDoodle(g, gx + 70, gy + 55, 7, '#FEF08A');
      drawSparkleDoodle(g, gx + 210, gy + 45, 8, '#F472B6');
      drawSparkleDoodle(g, gx + 305, gy + 78, 6, '#7DD3FC');
      // Toa tàu gỗ cổ điển sáng đèn vàng ấm
      sketchRoundRect(g, gx + 28, gy + 138, 245, 86, 12, '#991B1B', '#221A26', 2.4, 210);
      sketchRoundRect(g, gx + 20, gy + 130, 262, 14, 5, '#F59E0B', '#221A26', 2, 211);
      [52, 114, 176].forEach(function (wx, wi) {
        sketchRoundRect(g, gx + wx, gy + 156, 44, 36, 6, '#FEF08A', '#221A26', 2, 212 + wi);
      });
      // Mặt nước phẳng lặng phản chiếu ánh đèn tàu
      g.fillStyle = '#1E3A8A';
      g.fillRect(gx, gy + 230, gw, gh - 230);
      sketchLine(g, gx, gy + 230, gx + gw, gy + 230, 218, 0.8);
    }

    // Vẽ Linh vật mang tay nải đi phượt độc quyền ở tiền cảnh
    drawExclusiveMascot(g, place._mascot || 'bunny', gx + 215, gy + 296, 1.02, 'travel');
    g.restore();
  }

  function drawPostcardCanvas(canvas, pc) {
    if (!canvas || !pc) return;
    var place = POSTCARD_PLACES.find(function (x) { return x.id === pc.placeId; }) || POSTCARD_PLACES[0];
    var w = 660;
    var h = 430;
    var g = setupHiDPICanvas(canvas, w, h, 2);
    if (!g) return;

    drawPaperTexture(g, w, h, '#FFFDF7');
    sketchRoundRect(g, 10, 10, w - 20, h - 20, 10, null, '#221A26', 3.4, 301);

    // Khung tranh phong cảnh bên trái
    var gx = 24, gy = 24, gw = 372, gh = 382;
    place._mascot = pc.mascot || 'bunny';
    drawPostcardLandscapeScene(g, place, gx, gy, gw, gh);
    sketchRoundRect(g, gx, gy, gw, gh, 4, null, '#221A26', 2.6, 302);

    // Đường kẻ chia đôi bưu thiếp cổ điển
    inkSetPen(g, 'rgba(34,26,38,0.25)', 1.6);
    sketchLine(g, 408, 34, 408, h - 34, 303, 0.6);

    // Mặt sau bưu thiếp bên phải: Con tem răng cưa vẽ tay + Dấu bưu điện lượn sóng
    var rx = 420;
    var sx = w - 88, sy = 26, sw = 60, sh = 68;
    sketchRoundRect(g, sx, sy, sw, sh, 4, '#FEF08A', '#221A26', 2, 304, 'rgba(236,43,122,0.18)');
    g.strokeStyle = '#FFFDF7';
    g.lineWidth = 2.2;
    g.setLineDash([3, 4]);
    g.strokeRect(sx, sy, sw, sh);
    g.setLineDash([]);
    drawHeartDoodle(g, sx + sw / 2, sy + sh / 2 - 2, 11, '#EC2B7A');

    // Dấu bưu điện tròn + sóng mực đỏ
    g.save();
    g.translate(w - 114, 72);
    g.rotate(-0.18);
    g.strokeStyle = 'rgba(220, 38, 38, 0.76)';
    g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(220, 38, 38, 0.85)';
    g.font = 'bold 8.5px sans-serif';
    g.textAlign = 'center';
    g.fillText('INKDAY POST', 0, -4);
    g.fillText(formatVnDate(pc.date).slice(0, 5), 0, 9);
    g.restore();

    g.fillStyle = '#221A26';
    g.textAlign = 'left';
    g.font = 'bold 16.5px Georgia, serif';
    wrapCanvasText(g, place.name, rx, 126, 212, 21, 2);

    // Dòng kẻ thư viết tay
    g.strokeStyle = '#E5E7EB';
    g.lineWidth = 1.3;
    for (var li = 0; li < 7; li++) {
      g.beginPath();
      g.moveTo(rx, 182 + li * 27);
      g.lineTo(w - 26, 182 + li * 27);
      g.stroke();
    }

    g.fillStyle = '#374151';
    g.font = '13.2px sans-serif';
    var ny = wrapCanvasText(g, place.note, rx, 177, 212, 27, 4);

    if (pc.customNote) {
      g.fillStyle = '#7C3AED';
      g.font = 'italic 12.8px sans-serif';
      wrapCanvasText(g, '“' + pc.customNote + '”', rx, Math.min(ny + 4, 312), 212, 24, 2);
    }

    var signName = pc.mascot === 'swan' ? 'Thiên Nga Quý Tộc' : (pc.mascot === 'seal' ? 'Hải Cẩu Pudding' : 'Bé Thỏ Mochi');
    g.fillStyle = '#EC2B7A';
    g.font = 'bold 12px sans-serif';
    g.fillText('Thương gửi từ: ' + signName, rx, h - 28);
  }

  function triggerMascotTrip(manual) {
    var st = getHostState();
    var ownedIds = soul.postcards.map(function (p) { return p.placeId; });
    var unseen = POSTCARD_PLACES.filter(function (p) { return ownedIds.indexOf(p.id) === -1; });
    var chosen = unseen.length > 0 ? pickOne(unseen) : pickOne(POSTCARD_PLACES);
    var pc = {
      id: 'pc-' + Date.now() + '-' + Math.floor(Math.random() * 999),
      placeId: chosen.id,
      mascot: st.activeMascot || 'bunny',
      date: formatDateKeySafe(new Date()),
      customNote: ''
    };
    soul.postcards.unshift(pc);
    if (soul.postcards.length > 30) soul.postcards.pop();
    if (!manual) soul.unreadPostcards += 1;
    saveSoulData();
    return pc;
  }

  /* === #5 BÚT DẠ QUANG QUẸT KÉO TRỰC TIẾP TRÊN LỊCH (PC MOUSE DRAG + MOBILE TOUCH DRAG) === */
  var HL_COLORS = [
    { id: 'pink',     label: 'Hồng Sakura (Phím 1)', hex: '#F9A8D4' },
    { id: 'mint',     label: 'Xanh Matcha (Phím 2)', hex: '#6EE7B7' },
    { id: 'yellow',   label: 'Vàng Nắng (Phím 3)',   hex: '#FDE047' },
    { id: 'lavender', label: 'Tím Khoai Môn (Phím 4)', hex: '#C4B5FD' },
    { id: 'sky',      label: 'Xanh Mây (Phím 5)',    hex: '#7DD3FC' },
    { id: 'erase',    label: 'Tẩy nét (Phím 6)',     hex: '#FFFFFF' }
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
    if (activeHlColor === 'erase') {
      delete soul.highlights[dk];
    } else {
      soul.highlights[dk] = activeHlColor;
    }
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
    if (document.body) {
      document.body.classList.toggle('soul-painting-active', isDirectPaintMode);
    }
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

  // Hỗ trợ Quẹt Kéo Bút Dạ Quang mượt trên cả Chuột Máy Tính lẫn Cảm Ứng Điện Thoại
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

  // Chặn sự kiện click mở ngày lịch khi đang ở chế độ tô bút dạ quang
  document.addEventListener('click', function (e) {
    if (!isDirectPaintMode) return;
    if (closestSafe(e.target, '#soulPaintBar')) return;
    var cell = closestSafe(e.target, '.cal-cell');
    if (cell) {
      e.preventDefault();
      e.stopPropagation();
      paintSingleCalendarCell(cell);
    }
  }, true);

  /* === #6 HŨ SAO GIẤY PHỒNG VẼ MẶT KAWAII 2D (KÉO NÉM CHUỘT + NGHIÊNG & LẮC ĐIỆN THOẠI) === */
  var starSim = {
    raf: null,
    stars: [],
    gx: 0,
    gy: 430,
    canvas: null,
    logicalW: 340,
    logicalH: 290,
    selectedStar: null,
    dragStar: null,
    dragLastX: 0,
    dragLastY: 0,
    gyroEnabled: false,
    lastShakeTs: 0
  };

  function initStarJarBodies() {
    var st = getHostState();
    var doneTasks = (Array.isArray(st.tasks) ? st.tasks : []).filter(function (t) { return t && t.done; });
    var tagColorMap = {
      'Học / Làm': '#7DD3FC',
      'Cá nhân': '#86EFAC',
      'Đi chơi': '#F9A8D4',
      'Gấp lắm': '#FDA4AF'
    };

    var combined = [];
    doneTasks.slice(-30).forEach(function (t) {
      var isBoss = t.diff === 'boss';
      combined.push({
        title: t.title || 'Việc đã hoàn thành',
        date: t.date || formatDateKeySafe(new Date()),
        color: isBoss ? '#FACC15' : (tagColorMap[t.tag] || '#FDE047'),
        kind: isBoss ? 'boss' : 'task',
        r: isBoss ? 17.5 : 13.5
      });
    });

    (soul.customStars || []).slice(-18).forEach(function (cs) {
      combined.push({
        title: cs.title || 'Điều biết ơn nhỏ bé',
        date: cs.date || formatDateKeySafe(new Date()),
        color: cs.color || (cs.kind === 'gratitude' ? '#F9A8D4' : '#C4B5FD'),
        kind: cs.kind || 'gratitude',
        r: 15
      });
    });

    if (combined.length === 0) {
      combined = [
        { title: 'Mở Sổ Có Hồn bắt đầu hành trình mới ✨', color: '#F9A8D4', kind: 'gratitude', r: 15 },
        { title: 'Giữ tâm hồn dịu dàng & bình yên 🍵', color: '#86EFAC', kind: 'task', r: 13.5 },
        { title: 'Ngôi sao Boss tiếp lửa tự tin ⭐', color: '#FACC15', kind: 'boss', r: 17.5 },
        { title: 'Uống đủ nước ấm chăm sóc bản thân 💧', color: '#7DD3FC', kind: 'task', r: 13.5 },
        { title: 'Mỉm cười với một điều nhỏ bé hôm nay 🌷', color: '#C4B5FD', kind: 'wish', r: 15 }
      ].map(function (s) {
        s.date = formatDateKeySafe(new Date());
        return s;
      });
    }

    starSim.stars = combined.map(function (item, i) {
      return {
        title: item.title,
        date: item.date,
        color: item.color,
        kind: item.kind,
        r: item.r,
        x: 92 + ((i * 39) % 156),
        y: 78 + ((i * 27) % 145),
        vx: (Math.random() - 0.5) * 55,
        vy: (Math.random() - 0.5) * 35,
        rot: (i * 0.65) % (Math.PI * 2),
        vrot: (Math.random() - 0.5) * 1.8
      };
    });
  }

  /* Giới hạn thành hũ thủy tinh cong chính xác theo tọa độ Y để sao không xuyên cổ hũ */
  function getJarHalfWidthAtY(y, w, h) {
    if (y < 64) return 60;
    if (y > h - 38) return Math.max(76, (w * 0.5 - 38) * 0.88);
    var t = clampNum((y - 64) / 38, 0, 1);
    var neckHalf = 60;
    var bodyHalf = w * 0.5 - 34;
    return neckHalf + (bodyHalf - neckHalf) * (1 - Math.pow(1 - t, 2));
  }

  /* Vẽ ngôi sao giấy gấp phồng 3D có mặt cười Kawaii độc quyền */
  function drawPuffyOrigamiStar(g, s, selected) {
    var r = s.r;
    g.save();
    g.translate(s.x, s.y);
    g.rotate(s.rot);

    // Đổ bóng mềm
    g.fillStyle = 'rgba(34, 26, 38, 0.12)';
    g.beginPath();
    g.arc(1.8, 2.4, r * 0.86, 0, Math.PI * 2);
    g.fill();

    // Thân sao giấy phồng (cánh bầu mềm thay vì nhọn sắc cứng)
    g.fillStyle = s.color;
    g.strokeStyle = selected ? '#EC2B7A' : '#221A26';
    g.lineWidth = selected ? 2.8 : 1.85;
    g.lineJoin = 'round';
    g.beginPath();
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var ang = (Math.PI * i) / 5 - Math.PI / 2;
      var rad = (i % 2 === 0) ? r : r * 0.62;
      pts.push([Math.cos(ang) * rad, Math.sin(ang) * rad]);
    }
    g.moveTo((pts[9][0] + pts[0][0]) * 0.5, (pts[9][1] + pts[0][1]) * 0.5);
    for (var j = 0; j < 10; j++) {
      var nxt = pts[(j + 1) % 10];
      var mx = (pts[j][0] + nxt[0]) * 0.5;
      var my = (pts[j][1] + nxt[1]) * 0.5;
      g.quadraticCurveTo(pts[j][0], pts[j][1], mx, my);
    }
    g.closePath();
    g.fill();
    g.stroke();

    // Nếp gấp giấy phồng & ánh sáng
    g.fillStyle = 'rgba(255, 255, 255, 0.45)';
    g.beginPath();
    g.ellipse(-r * 0.18, -r * 0.22, r * 0.3, r * 0.18, -0.4, 0, Math.PI * 2);
    g.fill();

    // Khuôn mặt Kawaii tí hon trên ngôi sao giấy!
    g.fillStyle = '#221A26';
    g.strokeStyle = '#221A26';
    g.lineWidth = 1.25;
    g.lineCap = 'round';
    if (s.kind === 'gratitude' || s.kind === 'wish') {
      // Mắt cười cong & tim hồng nhỏ
      g.beginPath();
      g.arc(-3.6, -0.5, 1.8, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
      g.beginPath();
      g.arc(3.6, -0.5, 1.8, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
      g.fillStyle = '#E11D48';
      g.beginPath();
      g.arc(0, 2.8, 1.9, 0, Math.PI * 2);
      g.fill();
    } else {
      g.beginPath();
      g.arc(-3.6, -0.5, 1.35, 0, Math.PI * 2);
      g.arc(3.6, -0.5, 1.35, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(0, 1.2, 2.1, 0.15, Math.PI - 0.15);
      g.stroke();
    }
    g.fillStyle = 'rgba(244, 63, 94, 0.42)';
    g.beginPath();
    g.arc(-5.6, 1.8, 1.8, 0, Math.PI * 2);
    g.arc(5.6, 1.8, 1.8, 0, Math.PI * 2);
    g.fill();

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

    var w = starSim.logicalW;
    var h = starSim.logicalH;
    var g = setupHiDPICanvas(starSim.canvas, w, h, 2);
    if (!g) return;

    var dt = 0.018;
    var topWall = 48;
    var bottomWall = h - 22;
    var cx = w * 0.5;
    var stars = starSim.stars;

    // 1. Tích phân vận tốc & va chạm theo đúng đường cong bình thủy tinh
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (starSim.dragStar === s) continue;
      s.vx = (s.vx + starSim.gx * dt) * 0.986;
      s.vy = (s.vy + starSim.gy * dt) * 0.986;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.vrot * dt;
      s.vrot *= 0.986;

      if (s.y - s.r < topWall) { s.y = topWall + s.r; s.vy = Math.abs(s.vy) * 0.42; }
      if (s.y + s.r > bottomWall) { s.y = bottomWall - s.r; s.vy = -Math.abs(s.vy) * 0.36; s.vx *= 0.92; }

      var halfW = getJarHalfWidthAtY(s.y, w, h);
      var leftWall = cx - halfW;
      var rightWall = cx + halfW;
      if (s.x - s.r < leftWall) { s.x = leftWall + s.r; s.vx = Math.abs(s.vx) * 0.48; s.vrot += 0.4; }
      if (s.x + s.r > rightWall) { s.x = rightWall - s.r; s.vx = -Math.abs(s.vx) * 0.48; s.vrot -= 0.4; }
    }

    // 2. Va chạm đàn hồi giữa các ngôi sao giấy
    for (var a = 0; a < stars.length; a++) {
      for (var b = a + 1; b < stars.length; b++) {
        var sa = stars[a], sb = stars[b];
        var dx = sb.x - sa.x;
        var dy = sb.y - sa.y;
        var dist = Math.hypot(dx, dy) || 0.01;
        var minDist = sa.r + sb.r - 1.2;
        if (dist < minDist) {
          var nx = dx / dist;
          var ny = dy / dist;
          var overlap = (minDist - dist) * 0.5;
          if (starSim.dragStar !== sa) { sa.x -= nx * overlap; sa.y -= ny * overlap; }
          if (starSim.dragStar !== sb) { sb.x += nx * overlap; sb.y += ny * overlap; }
          var dvx = sb.vx - sa.vx;
          var dvy = sb.vy - sa.vy;
          var vn = dvx * nx + dvy * ny;
          if (vn < 0) {
            var imp = -0.68 * vn;
            if (starSim.dragStar !== sa) { sa.vx -= imp * nx; sa.vy -= imp * ny; }
            if (starSim.dragStar !== sb) { sb.vx += imp * nx; sb.vy += imp * ny; }
          }
        }
      }
    }

    // 3. Vẽ nền bàn gỗ & hũ thủy tinh thủ công thắt dây gai
    drawPaperTexture(g, w, h, '#F0F9FF');
    g.fillStyle = '#FDE68A';
    g.fillRect(0, h - 34, w, 34);
    inkSetPen(g, '#221A26', 2);
    sketchLine(g, 0, h - 34, w, h - 34, 401, 0.8);

    // Nút bần gỗ vẽ vân tự nhiên
    sketchRoundRect(g, cx - 56, 10, 112, 24, 6, '#B45309', '#221A26', 2.4, 402);
    g.strokeStyle = 'rgba(254, 243, 199, 0.45)';
    g.lineWidth = 1.4;
    sketchLine(g, cx - 40, 17, cx - 12, 17, 403, 0.5);
    sketchLine(g, cx + 10, 24, cx + 38, 24, 404, 0.5);

    // Thân hũ thủy tinh trong trẻo
    var bodyR = w * 0.5 - 30;
    g.fillStyle = 'rgba(255, 255, 255, 0.78)';
    g.strokeStyle = '#221A26';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(cx - 64, 34);
    g.lineTo(cx + 64, 34);
    g.quadraticCurveTo(cx + 66, 52, cx + bodyR, 84);
    g.lineTo(cx + bodyR, bottomWall - 18);
    g.quadraticCurveTo(cx + bodyR, bottomWall + 6, cx, bottomWall + 6);
    g.quadraticCurveTo(cx - bodyR, bottomWall + 6, cx - bodyR, bottomWall - 18);
    g.lineTo(cx - bodyR, 84);
    g.quadraticCurveTo(cx - 66, 52, cx - 64, 34);
    g.closePath();
    g.fill();
    g.stroke();

    // Dây gai thắt nơ cổ hũ & thẻ giấy Kraft nhỏ
    g.strokeStyle = '#92400E';
    g.lineWidth = 3;
    sketchLine(g, cx - 64, 40, cx + 64, 40, 405, 0.8);
    sketchRoundRect(g, cx + 32, 43, 38, 20, 4, '#FEF3C7', '#221A26', 1.5, 406);
    g.fillStyle = '#92400E';
    g.font = 'bold 8px sans-serif';
    g.textAlign = 'center';
    g.fillText('INKDAY', cx + 51, 56);

    // Vẽ toàn bộ sao giấy
    for (var k = 0; k < stars.length; k++) {
      drawPuffyOrigamiStar(g, stars[k], starSim.selectedStar === stars[k]);
    }

    // Vệt ánh sáng lấp lánh trên thành thủy tinh
    g.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - bodyR + 12, 92);
    g.lineTo(cx - bodyR + 12, bottomWall - 34);
    g.stroke();

    starSim.raf = window.requestAnimationFrame(stepStarJarLoop);
  }

  function shakeStarJar() {
    starSim.stars.forEach(function (s) {
      s.vx += (Math.random() - 0.5) * 480;
      s.vy -= 210 + Math.random() * 250;
      s.vrot = (Math.random() - 0.5) * 9.5;
    });
    playSoulSfx('clink');
    safeVibrate(15);
  }

  function addCustomOrigamiStar(titleText, kind) {
    var clean = String(titleText || '').trim();
    if (!clean) return null;
    var starObj = {
      id: 'cs-' + Date.now(),
      title: clean,
      kind: kind || 'gratitude',
      color: kind === 'wish' ? '#C4B5FD' : '#F9A8D4',
      date: formatDateKeySafe(new Date())
    };
    if (!Array.isArray(soul.customStars)) soul.customStars = [];
    soul.customStars.push(starObj);
    if (soul.customStars.length > 45) soul.customStars = soul.customStars.slice(-45);
    saveSoulData();

    // Thả trực tiếp ngôi sao mới từ miệng hũ xuống nếu đang mở Hũ Sao
    var liveStar = {
      title: starObj.title,
      date: starObj.date,
      color: starObj.color,
      kind: starObj.kind,
      r: 15,
      x: starSim.logicalW * 0.5 + (Math.random() - 0.5) * 24,
      y: 56,
      vx: (Math.random() - 0.5) * 70,
      vy: 90,
      rot: 0,
      vrot: (Math.random() - 0.5) * 4
    };
    starSim.stars.push(liveStar);
    starSim.selectedStar = liveStar;
    playSoulSfx('fold');
    setTimeout(function () { playSoulSfx('clink'); }, 180);
    return starObj;
  }

  function handleDeviceOrientation(ev) {
    if (!starSim.gyroEnabled) return;
    if (typeof ev.gamma === 'number' && typeof ev.beta === 'number') {
      var gx = clampNum(ev.gamma, -45, 45) * 12;
      var gy = clampNum(ev.beta, -25, 75) * 9;
      starSim.gx = gx;
      starSim.gy = Math.max(110, gy);
    }
  }

  function handleDeviceMotionShake(ev) {
    var modal = document.getElementById('inkSoulModal');
    if (!modal || !modal.classList.contains('open') || activeTab !== 'stars') return;
    var acc = ev.accelerationIncludingGravity || ev.acceleration;
    if (!acc) return;
    var mag = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
    if (mag > 34 && Date.now() - starSim.lastShakeTs > 750) {
      starSim.lastShakeTs = Date.now();
      shakeStarJar();
    }
  }
  window.addEventListener('deviceorientation', handleDeviceOrientation, true);
  window.addEventListener('devicemotion', handleDeviceMotionShake, true);

  /* === #7 GẤP GIẤY ĐÔNG - TÂY - NAM - BẮC (HOẠT ẢNH 60FPS + 3 CHẾ ĐỘ + ĐỒNG HỒ 5 PHÚT) === */
  var origamiState = {
    mode: 'task',      // 'task' | 'reward' | 'heal'
    phase: 'idle',     // 'idle' | 'folding' | 'open'
    foldStep: 0,
    foldTarget: 0,
    animProgress: 0,
    timerId: null,
    rafId: null,
    focusTimerId: null,
    focusSecLeft: 0,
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

  function clearOrigamiTimers() {
    if (origamiState.timerId) { clearInterval(origamiState.timerId); origamiState.timerId = null; }
    if (origamiState.rafId) { cancelAnimationFrame(origamiState.rafId); origamiState.rafId = null; }
  }

  function clearFocusStarterTimer() {
    if (origamiState.focusTimerId) {
      clearInterval(origamiState.focusTimerId);
      origamiState.focusTimerId = null;
    }
    origamiState.focusSecLeft = 0;
  }

  function drawOrigamiCanvas(canvas) {
    if (!canvas) return;
    var w = 290;
    var h = 240;
    var g = setupHiDPICanvas(canvas, w, h, 2);
    if (!g) return;

    drawPaperTexture(g, w, h, '#FFFDF7');
    var cx = w * 0.5;
    var cy = h * 0.5;

    var pulse = Math.sin(origamiState.animProgress * Math.PI);
    var isH = (origamiState.foldStep % 2 === 1);
    var spreadX = (origamiState.phase === 'folding' && isH) ? (22 * pulse) : 0;
    var spreadY = (origamiState.phase === 'folding' && !isH) ? (22 * pulse) : 0;
    var openScale = origamiState.phase === 'open' ? 1.12 : 1;

    g.save();
    g.translate(cx, cy);
    g.scale(openScale, openScale);

    // Đổ bóng tờ giấy gấp dưới mặt bàn
    g.fillStyle = 'rgba(34, 26, 38, 0.1)';
    g.beginPath();
    g.ellipse(4, 7, 78, 72, 0, 0, Math.PI * 2);
    g.fill();

    // Khe tối bên trong khi giấy há miệng mở ra
    if (origamiState.phase === 'folding' || origamiState.phase === 'open') {
      g.fillStyle = '#FEF3C7';
      g.strokeStyle = '#221A26';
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

    var flaps = [
      { dx: -46 - spreadX, dy: -46 - spreadY, col: '#FBCFE8', lbl: 'ĐÔNG', icon: 'sun' },
      { dx:  46 + spreadX, dy: -46 - spreadY, col: '#BAE6FD', lbl: 'TÂY',  icon: 'moon' },
      { dx: -46 - spreadX, dy:  46 + spreadY, col: '#FEF08A', lbl: 'NAM',  icon: 'star' },
      { dx:  46 + spreadX, dy:  46 + spreadY, col: '#A7F3D0', lbl: 'BẮC',  icon: 'heart' }
    ];

    flaps.forEach(function (f) {
      g.fillStyle = f.col;
      g.strokeStyle = '#221A26';
      g.lineWidth = 2.4;
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(f.dx * 1.44, f.dy * 0.28);
      g.quadraticCurveTo(f.dx * 1.38, f.dy * 1.38, f.dx * 0.28, f.dy * 1.44);
      g.closePath();
      g.fill();
      g.stroke();

      // Đường gân nếp gấp giấy vẽ tay
      g.strokeStyle = 'rgba(34, 26, 38, 0.22)';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(f.dx * 1.18, f.dy * 1.18);
      g.stroke();

      // Biểu tượng vẽ tay trên từng cánh giấy
      var ix = f.dx * 0.92;
      var iy = f.dy * 0.56;
      if (f.icon === 'heart') drawHeartDoodle(g, ix, iy, 5.5, '#FB7185');
      else drawSparkleDoodle(g, ix, iy, 6, f.icon === 'sun' ? '#F59E0B' : '#EC2B7A');

      g.fillStyle = '#221A26';
      g.font = 'bold 12px sans-serif';
      g.textAlign = 'center';
      g.fillText(f.lbl, f.dx * 0.68, f.dy * 0.95 + 4);
    });

    // Nhụy tâm giấy
    sketchOval(g, 0, 0, origamiState.phase === 'open' ? 26 : 17, origamiState.phase === 'open' ? 26 : 17, 0, '#FFFDF7', '#221A26', 2.2, 505);
    g.fillStyle = '#EC2B7A';
    g.font = 'bold 13px sans-serif';
    g.textAlign = 'center';
    var centerTxt = origamiState.phase === 'folding'
      ? (origamiState.foldStep + '/' + origamiState.foldTarget)
      : (origamiState.phase === 'open' ? '✦' : 'Chạm');
    g.fillText(centerTxt, 0, 4.5);
    g.restore();
  }

  function runOrigamiPick(steps, canvas) {
    if (origamiState.phase === 'folding') return;
    clearOrigamiTimers();
    origamiState.phase = 'folding';
    origamiState.foldStep = 1;
    origamiState.foldTarget = steps;
    origamiState.animProgress = 0;
    playSoulSfx('fold');

    var stepStart = performance.now();
    var stepDur = 230;

    function tickFold(now) {
      if (!canvas || !document.body.contains(canvas) || activeTab !== 'origami') {
        origamiState.phase = 'idle';
        return;
      }
      var elapsed = now - stepStart;
      origamiState.animProgress = clampNum(elapsed / stepDur, 0, 1);
      drawOrigamiCanvas(canvas);

      if (elapsed >= stepDur) {
        if (origamiState.foldStep < origamiState.foldTarget) {
          origamiState.foldStep += 1;
          origamiState.animProgress = 0;
          stepStart = now;
          playSoulSfx('fold');
          safeVibrate(8);
          origamiState.rafId = requestAnimationFrame(tickFold);
        } else {
          finishOrigamiReveal(canvas);
        }
      } else {
        origamiState.rafId = requestAnimationFrame(tickFold);
      }
    }
    origamiState.rafId = requestAnimationFrame(tickFold);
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
          ? '<div style="margin-top:9px;"><button type="button" class="soul-btn mint" id="soulStart5MinBtn">⏱️ Bấm đồng hồ khởi động 5 phút!</button><div id="soul5MinDisplay" style="font-size:13px;font-weight:900;margin-top:5px;color:#059669;"></div></div>'
          : '');
      var btn5 = resBox.querySelector('#soulStart5MinBtn');
      if (btn5) {
        btn5.addEventListener('click', function () {
          clearFocusStarterTimer();
          origamiState.focusSecLeft = 300;
          playSoulSfx('chime');
          var disp = resBox.querySelector('#soul5MinDisplay');
          var updateDisp = function () {
            if (!disp || !document.body.contains(disp)) return;
            var mm = pad2(Math.floor(origamiState.focusSecLeft / 60));
            var ss = pad2(origamiState.focusSecLeft % 60);
            disp.textContent = '⏳ Đang đồng hành 5 phút đầu: ' + mm + ':' + ss + ' — Cố lên chủ sổ ơi!';
          };
          updateDisp();
          origamiState.focusTimerId = setInterval(function () {
            origamiState.focusSecLeft -= 1;
            if (origamiState.focusSecLeft <= 0) {
              clearFocusStarterTimer();
              playSoulSfx('unseal');
              safeVibrate([20, 30, 20]);
              safeToast('🎉 Tuyệt vời! Bạn đã vượt qua 5 phút khởi động khó nhất rồi đó!');
              if (disp && document.body.contains(disp)) {
                disp.textContent = '🎉 Hoàn thành 5 phút khởi động xuất sắc!';
              }
            } else {
              updateDisp();
            }
          }, 1000);
        });
      }
    }
  }

  /* === #8 HỘ CHIẾU THỜI GIAN (12 CON DẤU CAO SU VẼ TAY + XUẤT TRANG HỘ CHIẾU PNG) === */
  function getPassportVisas() {
    var st = getHostState();
    var doneTotal = (Array.isArray(st.tasks) ? st.tasks : []).filter(function (t) { return t && t.done; }).length;
    var bestStreak = Number(st.maxStreak) || 0;
    var season = getCurrentSeasonKey();
    var seasonNames = { spring: 'MÙA XUÂN', summer: 'MÙA HẠ', autumn: 'MÙA THU', winter: 'MÙA ĐÔNG' };
    var now = new Date();
    var monthCode = 'T' + (now.getMonth() + 1) + '/' + now.getFullYear();
    var totalStars = doneTotal + (soul.customStars ? soul.customStars.length : 0);
    var teaCnt = (soul.teaStats && soul.teaStats.totalCups) || 0;
    var capsuleCnt = (soul.timeCapsules || []).length;

    return [
      { id: 'visa-arrival',          title: 'NHẬP CẢNH',  sub: 'INKDAY',            icon: 'plane',    color: '#1D4ED8', rot: -6, unlocked: true, req: 'Công dân chính thức Sổ Có Hồn' },
      { id: 'visa-month',            title: 'THÔNG QUAN', sub: monthCode,           icon: 'calendar', color: '#DC2626', rot: 5,  unlocked: true, req: 'Hành khách tháng hiện tại', hexFrame: true },
      { id: 'visa-season-' + season, title: 'LỮ KHÁCH',   sub: seasonNames[season], icon: 'season',   color: '#059669', rot: -5, unlocked: true, req: 'Đồng bộ nhịp chuyển 4 Mùa' },
      { id: 'visa-travel',           title: 'PHƯỢT THỦ',  sub: 'BƯU THIẾP',         icon: 'compass',  color: '#EA580C', rot: 6,  unlocked: soul.postcards.length >= 1, req: 'Sưu tầm 1 Bưu thiếp đi bụi', hexFrame: true },
      { id: 'visa-receipt',          title: 'THU NGÂN',   sub: 'NHÂN PHẨM',         icon: 'receipt',  color: '#B45309', rot: -6, unlocked: soul.receipts.length >= 1, req: 'Xé lưu 1 Hóa đơn cuối ngày' },
      { id: 'visa-capsule',          title: 'NIÊM PHONG', sub: 'THƯ SÁP',           icon: 'letter',   color: '#BE185D', rot: 4,  unlocked: capsuleCnt >= 2 || (soul.littleJoys || []).length >= 1, req: 'Gửi 1 Thư sáp hoặc 1 Điều biết ơn', hexFrame: true },
      { id: 'visa-tea',              title: 'TRÀ ĐẠO',    sub: 'TĨNH TÂM',          icon: 'tea',      color: '#15803D', rot: -4, unlocked: teaCnt >= 1, req: 'Pha 1 tách trà tại Trạm Trà' },
      { id: 'visa-stars5',           title: 'NGƯỜI GẤP',  sub: '5 NGÔI SAO',        icon: 'star',     color: '#7C3AED', rot: 7,  unlocked: totalStars >= 5, req: 'Có 5 ngôi sao trong hũ (' + Math.min(totalStars, 5) + '/5)' },
      { id: 'visa-streak7',          title: 'CHUỖI 7D',   sub: 'HẢI CẨU',           icon: 'seal',     color: '#0284C7', rot: 8,  unlocked: bestStreak >= 7, req: 'Đạt chuỗi 7 ngày liên tiếp', hexFrame: true },
      { id: 'visa-done10',           title: 'KIẾM SĨ',    sub: '10 VIỆC',           icon: 'sword',    color: '#9333EA', rot: -8, unlocked: doneTotal >= 10, req: 'Hoàn thành 10 việc (' + Math.min(doneTotal, 10) + '/10)' },
      { id: 'visa-joy3',             title: 'GÓP NHẶT',   sub: '3 NIỀM VUI',        icon: 'heart',    color: '#E11D48', rot: 5,  unlocked: (soul.littleJoys || []).length >= 3, req: 'Ghi 3 điều nhỏ bé (' + Math.min((soul.littleJoys || []).length, 3) + '/3)' },
      { id: 'visa-streak30',         title: 'QUÝ TỘC',    sub: 'THIÊN NGA',         icon: 'crown',    color: '#BE123C', rot: 6,  unlocked: bestStreak >= 30, req: 'Đạt chuỗi 30 ngày huyền thoại', hexFrame: true }
    ];
  }

  function renderPassportToPngCanvas() {
    var visas = getPassportVisas();
    var c = document.createElement('canvas');
    var w = 640;
    var h = 760;
    var g = setupHiDPICanvas(c, w, h, 2);
    drawPaperTexture(g, w, h, '#FAF5E8');
    sketchRoundRect(g, 16, 16, w - 32, h - 32, 14, null, '#1E1B4B', 3.5, 601);

    // Header bìa hộ chiếu
    sketchRoundRect(g, 34, 34, w - 68, 86, 12, '#1E1B4B', '#FACC15', 2.5, 602);
    g.fillStyle = '#FDE68A';
    g.font = 'bold 12px sans-serif';
    g.textAlign = 'left';
    g.fillText('INKDAY REPUBLIC • OFFICIAL TIME PASSPORT', 54, 62);
    g.font = 'bold 24px Georgia, serif';
    g.fillText('HỘ CHIẾU THỜI GIAN & KÝ ỨC', 54, 94);
    drawExclusiveMascot(g, getHostState().activeMascot || 'bunny', w - 84, 78, 0.72, 'happy');

    // Lưới 12 con dấu
    var cols = 3;
    var cellW = (w - 88) / cols;
    var cellH = 142;
    visas.forEach(function (v, idx) {
      var colIdx = idx % cols;
      var rowIdx = Math.floor(idx / cols);
      var sx = 36 + colIdx * (cellW + 8);
      var sy = 140 + rowIdx * (cellH + 10);
      sketchRoundRect(g, sx, sy, cellW, cellH, 10, '#FFFDF7', 'rgba(34,26,38,0.3)', 1.6, 610 + idx);

      var isStamped = soul.stampedVisas.indexOf(v.id) !== -1;
      if (isStamped) {
        g.save();
        g.translate(sx + cellW * 0.5, sy + 58);
        g.rotate((v.rot || 0) * Math.PI / 180);
        g.strokeStyle = v.color;
        g.lineWidth = 2.8;
        g.beginPath(); g.arc(0, 0, 38, 0, Math.PI * 2); g.stroke();
        g.lineWidth = 1.2;
        g.setLineDash([4, 3]);
        g.beginPath(); g.arc(0, 0, 33, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]);
        g.fillStyle = v.color;
        g.font = 'bold 10px sans-serif';
        g.textAlign = 'center';
        g.fillText(v.title, 0, -10);
        g.font = 'bold 12px sans-serif';
        g.fillText('★ ' + v.sub + ' ★', 0, 8);
        g.restore();
      } else {
        g.fillStyle = 'rgba(107, 114, 128, 0.45)';
        g.font = 'bold 12px sans-serif';
        g.textAlign = 'center';
        g.fillText('CHƯA ĐÓNG MỘC', sx + cellW * 0.5, sy + 60);
      }
      g.fillStyle = '#374151';
      g.font = '11px sans-serif';
      g.textAlign = 'center';
      g.fillText(v.req.slice(0, 26), sx + cellW * 0.5, sy + cellH - 14);
    });
    return c;
  }

  /* === #9 💌 HỘP THƯ THỜI GIAN ĐÓNG DẤU SÁP & LỌ ĐIỀU NHỎ BÉ (NEW MEANINGFUL TAB) === */
  var selectedCapsuleId = null;

  function renderLetterToPngCanvas(tc) {
    var c = document.createElement('canvas');
    var w = 560;
    var h = 620;
    var g = setupHiDPICanvas(c, w, h, 2);
    drawPaperTexture(g, w, h, '#FAF3E3');
    sketchRoundRect(g, 20, 20, w - 40, h - 40, 14, '#FFFDF7', '#221A26', 3, 701, 'rgba(225,29,72,0.12)');

    // Hoa văn & Linh vật đầu thư
    drawExclusiveMascot(g, getHostState().activeMascot || 'bunny', w - 82, 86, 0.85, 'tea');
    drawSparkleDoodle(g, 54, 58, 8, '#EC2B7A');

    g.fillStyle = '#9F1239';
    g.font = 'bold 12px sans-serif';
    g.textAlign = 'left';
    g.fillText('HỘP THƯ THỜI GIAN INKDAY • NIÊM PHONG NGÀY ' + formatVnDate(tc.createdAt), 48, 86);

    g.fillStyle = '#221A26';
    g.font = 'bold 22px Georgia, serif';
    wrapCanvasText(g, tc.title || 'Thư gửi chính mình', 48, 122, w - 160, 28, 2);

    // Kẻ dòng giấy viết thư
    g.strokeStyle = 'rgba(236, 43, 122, 0.16)';
    g.lineWidth = 1.3;
    for (var r = 0; r < 11; r++) {
      var ly = 186 + r * 32;
      g.beginPath(); g.moveTo(48, ly); g.lineTo(w - 48, ly); g.stroke();
    }

    g.fillStyle = '#1F2937';
    g.font = '15px sans-serif';
    wrapCanvasText(g, tc.body || '', 50, 180, w - 100, 32, 10);

    // Dấu sáp đỏ ở góc dưới
    sketchOval(g, 88, h - 76, 26, 25, 0, '#E11D48', '#221A26', 2.2, 709);
    drawHeartDoodle(g, 88, h - 77, 10, '#FFE4E6');

    g.fillStyle = '#221A26';
    g.font = 'bold 14px Georgia, serif';
    g.textAlign = 'right';
    g.fillText('Người gửi: ' + (tc.from || 'Chính bạn của quá khứ'), w - 50, h - 72);
    g.font = '12px sans-serif';
    g.fillStyle = '#6B7280';
    g.fillText('Mở niêm phong: ' + formatVnDate(tc.unlockDate), w - 50, h - 50);
    return c;
  }

  /* === #10 🍵 TRẠM TRÀ TĨNH TÂM & NHỊP THỞ 4-4-4 CHỮA LÀNH (NEW MEANINGFUL TAB) === */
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
    lastPhaseIdx: -1,
    steamTick: 0
  };

  function getSelectedTeaObj() {
    var id = (soul.teaStats && soul.teaStats.lastTeaId) || 'matcha';
    return TEA_MENU.find(function (t) { return t.id === id; }) || TEA_MENU[0];
  }

  function stepTeaSanctuaryLoop(now) {
    if (!teaSim.canvas || !document.body.contains(teaSim.canvas)) {
      teaSim.raf = null;
      return;
    }
    var modal = document.getElementById('inkSoulModal');
    if (!modal || !modal.classList.contains('open') || activeTab !== 'tea') {
      teaSim.raf = null;
      return;
    }

    var w = 380;
    var h = 235;
    var g = setupHiDPICanvas(teaSim.canvas, w, h, 2);
    if (!g) return;

    teaSim.steamTick += 0.035;
    var tea = getSelectedTeaObj();
    var hr = new Date().getHours();
    var isNight = (hr >= 19 || hr < 6);
    var isSunset = (hr >= 16 && hr < 19);

    // Tường phòng trà ấm áp
    drawPaperTexture(g, w, h, isNight ? '#272036' : '#FDF6E7');

    // Khung cửa sổ gỗ nhìn ra bầu trời theo thời gian thực!
    var wx = 26, wy = 22, ww = 126, wh = 122;
    var winSky = g.createLinearGradient(wx, wy, wx, wy + wh);
    if (isNight) {
      winSky.addColorStop(0, '#0F172A');
      winSky.addColorStop(1, '#312E81');
    } else if (isSunset) {
      winSky.addColorStop(0, '#FDBA74');
      winSky.addColorStop(1, '#FDA4AF');
    } else {
      winSky.addColorStop(0, '#BAE6FD');
      winSky.addColorStop(1, '#FEF9C3');
    }
    sketchRoundRect(g, wx, wy, ww, wh, 10, winSky, '#221A26', 2.6, 801);
    if (isNight) {
      sketchOval(g, wx + 88, wy + 38, 14, 14, 0, '#FEF08A', null, 0, 802);
      drawSparkleDoodle(g, wx + 42, wy + 34, 5.5, '#FEF08A');
      drawSparkleDoodle(g, wx + 58, wy + 76, 4.5, '#BAE6FD');
    } else {
      sketchOval(g, wx + 88, wy + 40, 18, 18, 0, '#FDE047', '#221A26', 1.8, 803);
    }
    inkSetPen(g, '#78350F', 3);
    sketchLine(g, wx + ww * 0.5, wy, wx + ww * 0.5, wy + wh, 804, 0.4);
    sketchLine(g, wx, wy + wh * 0.5, wx + ww, wy + wh * 0.5, 805, 0.4);

    // Vòng hào quang Nhịp Thở Chữa Lành 4-4-4 (Hít vào 4s - Giữ 4s - Thở ra 4s)
    var breathPhaseTxt = 'Bấm "Bắt đầu nhịp thở 4-4-4" để thư giãn sâu';
    var haloR = 46;
    if (teaSim.breathing) {
      var cycle = ((now - teaSim.breathStartTs) / 1000) % 12;
      var pIdx = Math.floor(cycle / 4); // 0: Hít vào, 1: Giữ nhẹ, 2: Thở ra
      if (pIdx !== teaSim.lastPhaseIdx) {
        teaSim.lastPhaseIdx = pIdx;
        if (teaSim.soundChime) playSoulSfx('chime');
        safeVibrate(10);
      }
      var frac = (cycle % 4) / 4;
      var secRemain = Math.ceil(4 - (cycle % 4));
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
      g.strokeStyle = isNight ? 'rgba(167, 243, 208, 0.65)' : 'rgba(236, 43, 122, 0.48)';
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(258, 108, haloR, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
    }

    // Mặt bàn gỗ ấm cúng
    sketchRoundRect(g, -6, 166, w + 12, 76, 4, '#D97706', '#221A26', 2.4, 808);

    // Linh vật ngồi nhắm mắt thưởng trà bình yên
    var mascot = getHostState().activeMascot || 'bunny';
    drawExclusiveMascot(g, mascot, 205, 134, 0.96, 'tea');

    // Tách trà gốm thủ công trên đĩa nhỏ
    sketchOval(g, 304, 186, 36, 9, 0, '#FFFDF7', '#221A26', 2, 810);
    sketchRoundRect(g, 280, 152, 48, 33, 11, tea.cupCol, '#221A26', 2.3, 811);
    sketchOval(g, 304, 154, 21, 6.5, 0, tea.liquid, '#221A26', 1.8, 812);
    // Quai tách trà
    g.strokeStyle = '#221A26';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(329, 168, 8, -Math.PI * 0.45, Math.PI * 0.45);
    g.stroke();

    // Làn khói trà uốn lượn mềm mại theo thời gian thực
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

    // Dòng hướng dẫn nhịp thở ngay trên khung tranh
    sketchRoundRect(g, 16, h - 35, w - 32, 26, 8, 'rgba(255, 253, 247, 0.92)', '#221A26', 1.7, 815);
    g.fillStyle = '#221A26';
    g.font = 'bold 11.8px sans-serif';
    g.textAlign = 'center';
    g.fillText(breathPhaseTxt, w * 0.5, h - 18);

    teaSim.raf = window.requestAnimationFrame(stepTeaSanctuaryLoop);
  }

  /* --------------------------------------------------------------------------
     8. GIAO DIỆN MODAL "SỔ CÓ HỒN" v2.0 (10 TAB • TỐI ƯU CẢ PC LẪN MOBILE)
     -------------------------------------------------------------------------- */
  var activeTab = 'chat';
  var selectedPostcardId = null;
  var currentReceipt = null;
  var receiptTorn = false;
  var lastJustStampedId = '';
  var waxChoiceColor = 'rose';
  var waxChoiceCrest = 'heart';

  function stopActiveTabLoops() {
    if (starSim.raf) {
      window.cancelAnimationFrame(starSim.raf);
      starSim.raf = null;
    }
    if (teaSim.raf) {
      window.cancelAnimationFrame(teaSim.raf);
      teaSim.raf = null;
    }
    teaSim.breathing = false;
    starSim.dragStar = null;
    clearOrigamiTimers();
    clearChatTimers();
  }

  function getTabDefinitions() {
    var readyCaps = countReadyTimeCapsules();
    return [
      { id: 'chat',     ic: '💬', label: 'Hội Nói Xấu',      dot: soul.chatUnread > 0 },
      { id: 'capsule',  ic: '💌', label: 'Hộp Thư & Biết Ơn', dot: readyCaps > 0 },
      { id: 'tea',      ic: '🍵', label: 'Trạm Trà Tĩnh Tâm', dot: false },
      { id: 'tabloid',  ic: '📰', label: 'Nhật Báo Tuần',     dot: false },
      { id: 'receipt',  ic: '🧾', label: 'Hóa Đơn Ngày',      dot: false },
      { id: 'postcard', ic: '📮', label: 'Bưu Thiếp Đi Bụi',  dot: soul.unreadPostcards > 0 },
      { id: 'notes',    ic: '🖍️', label: 'Dạ Quang & Note',   dot: false },
      { id: 'stars',    ic: '⭐', label: 'Hũ Sao Giấy',       dot: false },
      { id: 'origami',  ic: '🔺', label: 'Gấp Giấy Bốc Quẻ',  dot: false },
      { id: 'passport', ic: '🛂', label: 'Hộ Chiếu Ký Ức',    dot: false }
    ];
  }

  function renderSoulModal() {
    stopActiveTabLoops();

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

    modal.innerHTML =
      '<div class="soul-sheet" role="dialog" aria-modal="true" aria-label="Sổ Có Hồn InkDay v2.0">' +
        '<div class="soul-grab-pill" id="soulGrabPill"></div>' +
        '<div class="soul-head" id="soulModalHead">' +
          '<div class="soul-title-wrap">' +
            '<h3 class="soul-title"><span class="soul-btn-doodle">' + getMascotSvgSticker('book') + '</span>Sổ Có Hồn InkDay</h3>' +
            '<span class="soul-sub-pill">v2.0 • Vẽ Tay</span>' +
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

    // Vuốt nhẹ thanh tiêu đề xuống để đóng nhanh Bottom-Sheet trên Điện thoại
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

    // Tự cuộn mượt tab đang chọn ra giữa thanh ngang trên màn hình điện thoại
    setTimeout(function () {
      var activeBtn = modal.querySelector('.soul-tab.active');
      if (activeBtn && typeof activeBtn.scrollIntoView === 'function' && isMobileViewport()) {
        try {
          activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } catch (_) {}
      }
    }, 20);

    var body = modal.querySelector('#soulBody');
    if (activeTab === 'chat') renderChatTab(body);
    else if (activeTab === 'capsule') renderCapsuleTab(body);
    else if (activeTab === 'tea') renderTeaTab(body);
    else if (activeTab === 'tabloid') renderTabloidTab(body);
    else if (activeTab === 'receipt') renderReceiptTab(body);
    else if (activeTab === 'postcard') renderPostcardTab(body);
    else if (activeTab === 'notes') renderNotesTab(body);
    else if (activeTab === 'stars') renderStarsTab(body);
    else if (activeTab === 'origami') renderOrigamiTab(body);
    else if (activeTab === 'passport') renderPassportTab(body);

    updateDockBadge();
  }

  /* --- TAB 1: HỘI NÓI XẤU LINH VẬT (AVATAR VẼ TAY + CHAT TỰ DO + THU HỒI) --- */
  function renderChatTab(body) {
    clearChatTimers();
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
        ? '<i>[Tin nhắn vừa bị thu hồi vội]</i> <button type="button" class="soul-btn" data-peek="' + escHtml(m.id) + '" style="padding:2px 8px;min-height:24px;font-size:10.5px;margin-left:4px;">👁️ Đọc lén</button>'
        : escHtml(m.text);
      return (
        '<div class="soul-msg ' + (isMe ? 'me' : '') + '">' +
          '<span class="soul-ava" title="' + escHtml(m.name || '') + '">' + getMascotSvgSticker(isMe ? 'me' : m.who) + '</span>' +
          '<div class="soul-bubble ' + (m.recalled && !m.peeked ? 'recalled' : '') + '">' +
            (!isMe ? '<div class="soul-sender">' + escHtml(m.name) + '</div>' : '') +
            '<div>' + bubbleText + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    body.innerHTML =
      '<div class="soul-hint">Nhóm chat mật <b>"Hội Gánh Deadline"</b> của Thỏ Mochi, Hải Cẩu Pudding &amp; Thiên Nga Quý Tộc. Bạn có thể bấm câu trả lời nhanh hoặc tự gõ tâm sự trực tiếp!</div>' +
      '<div class="soul-chat-box" id="soulChatBox">' + msgsHtml + '<div class="soul-typing" id="soulTyping"></div></div>' +
      '<form class="soul-chat-compose" id="soulChatForm">' +
        '<input type="text" class="soul-input" id="soulChatInput" maxlength="160" autocomplete="off" placeholder="Nhắn gì đó với 3 bé linh vật (Enter để gửi)..." />' +
        '<button type="submit" class="soul-btn primary" style="flex-shrink:0;">Gửi 💬</button>' +
      '</form>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
        CHAT_REPLIES.map(function (r, idx) {
          return '<button type="button" class="soul-btn accent" data-creply="' + idx + '">' + escHtml(r.label) + '</button>';
        }).join('') +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button type="button" class="soul-btn" id="soulNewGossip">🔄 Nghe lén chủ đề mới hôm nay</button>' +
      '</div>';

    var box = body.querySelector('#soulChatBox');
    if (box) box.scrollTop = box.scrollHeight;

    // Hiệu ứng BỊ BẮT QUẢ TANG (quản lý timer sạch sẽ, không trùng lặp)
    if (hadUnread) {
      var juicyMsg = soul.chatLog.find(function (m) { return m.juicy && !m.recalled; });
      var typingEl = body.querySelector('#soulTyping');
      if (juicyMsg && typingEl) {
        typingEl.textContent = '✎ Bé Thỏ Mochi đang cuống cuồng gõ...';
        chatPanicTimer = setTimeout(function () {
          chatPanicTimer = null;
          var modal = document.getElementById('inkSoulModal');
          if (!modal || !modal.classList.contains('open') || activeTab !== 'chat') return;
          soul.chatLog.push({
            id: 'cm-panic-' + Date.now(),
            who: 'bunny',
            name: 'Bé Thỏ Mochi',
            text: 'Á Á TOANG RỒI CHỦ SỔ MỞ CỬA VÔ KÌA!! THU HỒI TIN NHẮN LẸ MẤY BÀ ƠI!!',
            recalled: false
          });
          juicyMsg.recalled = true;
          if (soul.chatLog.length > 42) soul.chatLog = soul.chatLog.slice(-42);
          saveSoulData();
          playSoulSfx('chat');
          renderChatTab(body);
        }, 1150);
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

    function pushUserAndMascotReplies(userMsg, replies) {
      clearChatTimers();
      soul.chatLog.push({ id: 'cm-me-' + Date.now(), who: 'me', name: 'Chủ sổ', text: userMsg });
      if (soul.chatLog.length > 42) soul.chatLog = soul.chatLog.slice(-42);
      saveSoulData();
      playSoulSfx('tap');
      renderChatTab(body);

      var typingNode = body.querySelector('#soulTyping');
      if (typingNode && replies.length) {
        typingNode.textContent = '✎ ' + replies[0].name + ' đang trả lời...';
        if (box) box.scrollTop = box.scrollHeight;
      }

      chatReplyTimer = setTimeout(function () {
        chatReplyTimer = null;
        var modal = document.getElementById('inkSoulModal');
        if (!modal || !modal.classList.contains('open') || activeTab !== 'chat') return;
        replies.forEach(function (rep, idx) {
          soul.chatLog.push({
            id: 'cm-re-' + Date.now() + '-' + idx,
            who: rep.who,
            name: rep.name,
            text: rep.text
          });
        });
        if (soul.chatLog.length > 42) soul.chatLog = soul.chatLog.slice(-42);
        saveSoulData();
        playSoulSfx('chat');
        renderChatTab(body);
      }, 650);
    }

    body.querySelectorAll('[data-creply]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var r = CHAT_REPLIES[parseInt(btn.getAttribute('data-creply'), 10)];
        if (!r) return;
        var nameMap = { bunny: 'Bé Thỏ Mochi', seal: 'Hải Cẩu Pudding', swan: 'Thiên Nga Quý Tộc' };
        pushUserAndMascotReplies(r.label, [
          { who: r.replyBy, name: nameMap[r.replyBy] || 'Bé Thỏ Mochi', text: r.text }
        ]);
      });
    });

    var form = body.querySelector('#soulChatForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = body.querySelector('#soulChatInput');
      var txt = (inp.value || '').trim();
      if (!txt) return;
      inp.value = '';
      var smartReplies = generateSmartMascotReply(txt);
      pushUserAndMascotReplies(txt, smartReplies);
    });

    body.querySelector('#soulNewGossip').addEventListener('click', function () {
      clearChatTimers();
      var fresh = buildTodayGossipThread();
      soul.chatLog = fresh.map(function (m, idx) {
        return {
          id: 'cm-' + Date.now() + '-' + idx,
          who: m.who,
          name: m.name,
          text: m.text,
          juicy: Boolean(m.juicy),
          recalled: false,
          peeked: false
        };
      });
      soul.chatUnread = 1;
      saveSoulData();
      playSoulSfx('chat');
      renderChatTab(body);
    });
  }

  /* --- TAB 9 (VỊ TRÍ 2): HỘP THƯ THỜI GIAN ĐÓNG DẤU SÁP & LỌ ĐIỀU NHỎ BÉ --- */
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

    var joys = (soul.littleJoys || []).slice(0, 8);
    var joysHtml = joys.length > 0
      ? joys.map(function (j) {
          return '<div class="soul-joy-chip">' +
            '<div><span style="color:#EC2B7A;font-weight:900;">✿ ' + formatVnDate(j.date) + ':</span> ' + escHtml(j.text) + '</div>' +
            '<button type="button" data-joydel="' + escHtml(j.id) + '" style="border:none;background:transparent;cursor:pointer;font-weight:800;opacity:0.5;">✕</button>' +
          '</div>';
        }).join('')
      : '<div class="soul-hint" style="margin:4px 0 0;">Chưa có mảnh ký ức nào — hãy ghi lại 1 điều nhỏ bé dễ thương đầu tiên hôm nay nhé!</div>';

    body.innerHTML =
      letterViewHtml +
      /* Lọ Điều Nhỏ Bé Biết Ơn Hôm Nay */
      '<div class="soul-card">' +
        '<div class="soul-sec-head"><span>🌷 Lọ Điều Nhỏ Bé Dễ Thương Hôm Nay</span><span style="font-size:11.5px;color:var(--accent-1);">+1 Sao Hồng vào Hũ Sao</span></div>' +
        '<div class="soul-hint">Mỗi điều biết ơn nhỏ bạn ghi lại (một đám mây đẹp, một bữa cơm ngon, một việc tự cố gắng...) sẽ tự động kết thành <b>1 Ngôi Sao Hồng</b> thả vào Hũ Sao Giấy!</div>' +
        '<form id="soulJoyForm" style="display:flex;gap:7px;margin-bottom:9px;">' +
          '<input type="text" class="soul-input" id="soulJoyInput" maxlength="140" placeholder="Hôm nay có điều gì nhỏ xíu làm bạn thấy ấm lòng?..." />' +
          '<button type="submit" class="soul-btn primary" style="flex-shrink:0;">+ Góp nhặt</button>' +
        '</form>' +
        joysHtml +
      '</div>' +

      /* Phong bì Thư Thời Gian Đóng Dấu Sáp */
      '<div class="soul-card">' +
        '<div class="soul-sec-head"><span>🕯️ Hộp Thư Thời Gian Đóng Dấu Sáp (' + capsules.length + ')</span></div>' +
        '<div class="soul-envelope-grid" style="margin-bottom:12px;">' + envelopesHtml + '</div>' +
        '<div style="border-top:1.8px dashed rgba(34,26,38,0.18);padding-top:10px;">' +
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

    // Thêm Điều Nhỏ Bé + Tự động gấp Ngôi Sao Hồng vào Hũ Sao!
    body.querySelector('#soulJoyForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = body.querySelector('#soulJoyInput');
      var txt = (inp.value || '').trim();
      if (!txt) { safeToast('Hãy viết vài chữ về điều làm bạn vui hôm nay nha!'); return; }
      if (!Array.isArray(soul.littleJoys)) soul.littleJoys = [];
      soul.littleJoys.unshift({
        id: 'joy-' + Date.now(),
        text: txt,
        date: today
      });
      if (soul.littleJoys.length > 60) soul.littleJoys.pop();
      addCustomOrigamiStar('🌷 Biết ơn: ' + txt, 'gratitude');
      saveSoulData();
      safeToast('🌷 Đã cất vào Lọ Ký Ức & kết thành 1 Ngôi Sao Hồng trong Hũ Sao!');
      renderCapsuleTab(body);
    });

    body.querySelectorAll('[data-joydel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-joydel');
        soul.littleJoys = (soul.littleJoys || []).filter(function (x) { return x.id !== id; });
        saveSoulData();
        renderCapsuleTab(body);
      });
    });

    body.querySelectorAll('[data-waxc]').forEach(function (b) {
      b.addEventListener('click', function () {
        waxChoiceColor = b.getAttribute('data-waxc');
        waxChoiceCrest = body.querySelector('#soulTcCrest').value;
        safePlaySound('tap');
        renderCapsuleTab(body);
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
      el.addEventListener('click', function () {
        tryOpenCapsule(el.getAttribute('data-tcopen'), false);
      });
    });
    body.querySelectorAll('[data-tcforce]').forEach(function (el) {
      el.addEventListener('click', function () {
        tryOpenCapsule(el.getAttribute('data-tcforce'), true);
      });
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

  /* --- TAB 10 (VỊ TRÍ 3): TRẠM TRÀ TĨNH TÂM & NHỊP THỞ 4-4-4 --- */
  function renderTeaTab(body) {
    if (!soul.teaStats) soul.teaStats = { totalCups: 0, breathSessions: 0, lastTeaId: 'matcha', lastQuote: '' };
    var curTea = getSelectedTeaObj();
    var quoteToShow = soul.teaStats.lastQuote || curTea.quotes[0];

    body.innerHTML =
      '<div class="soul-hint" style="text-align:center;">Góc trú ẩn dịu dàng sau những giờ chạy deadline. Khung cửa sổ tự đổi sắc nắng sớm, hoàng hôn hay trăng sao theo giờ thực trên máy bạn!</div>' +
      '<canvas id="soulTeaCanvas" class="soul-interactive-canvas" style="width:100%;max-width:410px;height:auto;cursor:pointer;"></canvas>' +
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

    cv.addEventListener('click', function () {
      body.querySelector('#soulBreathToggleBtn').click();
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

  /* --- TAB 2: NHẬT BÁO INKDAY WEEKLY --- */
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

  /* --- TAB 3: MÁY IN HÓA ĐƠN CUỐI NGÀY --- */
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
            return '<div data-rcpick="' + escHtml(r.id) + '" style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding:6px 8px;border-radius:9px;cursor:pointer;background:' + (isCur ? 'var(--accent-3,#FEF08A)' : 'transparent') + ';border-bottom:1px dashed rgba(34,26,38,0.14);">' +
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
          '<div style="border-top:1.5px dashed #221A26;margin:6px 0;"></div>' +
          rowsHtml +
          '<div style="border-top:1.5px dashed #221A26;margin:6px 0;"></div>' +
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
        if (soul.receipts.length > 20) soul.receipts.pop();
        saveSoulData();
      }
      safeToast('✂️ Xé rẹt! Đã cất Biên Lai Nhân Phẩm vào kho!');
      setTimeout(function () { if (activeTab === 'receipt') renderReceiptTab(body); }, 460);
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

  /* --- TAB 4: BƯU THIẾP LINH VẬT ĐI BỤI (10 ĐỊA DANH VẼ TAY + GHI TÁI BÚT) --- */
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
    var canShare = body.getAttribute('data-share') === '1';

    var uniquePlaces = {};
    soul.postcards.forEach(function (p) { uniquePlaces[p.placeId] = true; });
    var collectedCnt = Object.keys(uniquePlaces).length;

    body.innerHTML =
      '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:9px;">' +
        '<button type="button" class="soul-btn primary" id="soulSendTrip">🎒 Cho bé đi phượt chuyến mới</button>' +
        '<button type="button" class="soul-btn accent" id="soulPcPng">📸 Lưu Bưu Thiếp PNG</button>' +
        (canShare ? '<button type="button" class="soul-btn mint" id="soulPcShare">📤 Chia sẻ</button>' : '') +
      '</div>' +
      '<canvas id="soulPcCanvas" class="soul-canvas-preview"></canvas>' +
      '<div class="soul-card">' +
        '<form id="soulPcNoteForm" style="display:flex;gap:6px;margin-bottom:10px;">' +
          '<input type="text" class="soul-input" id="soulPcNoteInput" maxlength="72" value="' + escHtml(cur.customNote || '') + '" placeholder="✍️ Viết thêm dòng tái bút kỷ niệm của bạn lên bưu thiếp..." />' +
          '<button type="submit" class="soul-btn accent" style="flex-shrink:0;">Ghi lên thiệp</button>' +
        '</form>' +
        '<div class="soul-sec-head"><span>🗺️ Bộ Sưu Tập Chuyến Đi (' + collectedCnt + '/' + POSTCARD_PLACES.length + ' vùng đất vẽ tay)</span></div>' +
        '<div class="soul-pc-grid">' +
          soul.postcards.slice(0, 12).map(function (p) {
            var pl = POSTCARD_PLACES.find(function (x) { return x.id === p.placeId; }) || POSTCARD_PLACES[0];
            var activeStyle = p.id === cur.id ? 'border-color:var(--accent-1,#EC2B7A);background:var(--accent-3,#FEF08A);' : '';
            return '<div class="soul-pc-thumb" data-pcid="' + escHtml(p.id) + '" style="' + activeStyle + '">' +
              '<div>📮 ' + escHtml(pl.name) + '</div>' +
              '<div style="font-size:10.5px;opacity:0.75;margin-top:2px;">' + formatVnDate(p.date) + '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';

    var cv = body.querySelector('#soulPcCanvas');
    drawPostcardCanvas(cv, cur);

    body.querySelector('#soulPcNoteForm').addEventListener('submit', function (e) {
      e.preventDefault();
      cur.customNote = (body.querySelector('#soulPcNoteInput').value || '').trim();
      saveSoulData();
      drawPostcardCanvas(cv, cur);
      playSoulSfx('fold');
      safeToast('✍️ Đã khắc dòng tái bút kỷ niệm lên mặt sau Bưu Thiếp!');
    });

    body.querySelector('#soulSendTrip').addEventListener('click', function () {
      var newPc = triggerMascotTrip(true);
      selectedPostcardId = newPc.id;
      playSoulSfx('reveal');
      safeToast('📮 Bé linh vật vừa đi phượt về cùng bức vẽ vùng đất mới!');
      renderPostcardTab(body);
    });
    body.querySelector('#soulPcPng').addEventListener('click', function () {
      downloadCanvasPng(cv, 'buu-thiep-inkday-' + cur.placeId + '.png', false);
    });
    var shareBtn = body.querySelector('#soulPcShare');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        downloadCanvasPng(cv, 'buu-thiep-inkday-' + cur.placeId + '.png', true);
      });
    }
    body.querySelectorAll('[data-pcid]').forEach(function (el) {
      el.addEventListener('click', function () {
        selectedPostcardId = el.getAttribute('data-pcid');
        safePlaySound('tap');
        renderPostcardTab(body);
      });
    });
  }

  /* --- TAB 5: BÚT DẠ QUANG QUẸT LỊCH & STICKY NOTE LẬT GÓC + ĐÈN UV --- */
  var noteColorChoice = 'yellow';
  var noteSecretChoice = false;

  function renderNotesTab(body) {
    var hlCount = Object.keys(soul.highlights).length;
    var sortedNotes = (soul.stickyNotes || []).slice().sort(function (a, b) {
      return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
    });

    body.innerHTML =
      '<div class="soul-card">' +
        '<div class="soul-sec-head"><span>🖍️ Bút Dạ Quang Mildliner tô Lịch tháng (' + hlCount + ' ngày)</span></div>' +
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
        '<div class="soul-notes-grid">' +
          sortedNotes.map(function (n) {
            return (
              '<div class="soul-sticky soul-sticky-' + escHtml(n.color || 'yellow') + (n.pinned ? ' pinned' : '') + '" data-nid="' + escHtml(n.id) + '">' +
                '<button type="button" data-npin="' + escHtml(n.id) + '" style="position:absolute;top:4px;left:5px;border:none;background:transparent;cursor:pointer;font-size:12px;opacity:' + (n.pinned ? '1' : '0.45') + ';" title="Ghim lên đầu">📌</button>' +
                '<button type="button" data-ndel="' + escHtml(n.id) + '" style="position:absolute;top:4px;right:5px;border:none;background:transparent;font-weight:900;cursor:pointer;font-size:12px;color:#221A26;" title="Gỡ note">✕</button>' +
                '<div class="' + (n.secret ? 'soul-sticky-secret-text' : '') + '" style="margin-top:4px;">' + escHtml(n.text) + '</div>' +
                (n.secret ? '<div style="font-size:10px;margin-top:7px;opacity:0.78;color:#6B21A8;">🔦 Chạm / Rê đèn UV để đọc</div>' : '') +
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
      closeSoulModal();
      setDirectPaintMode(true);
      applyCalendarHighlights();
      safeToast('🖍️ Chạm hoặc kéo quẹt qua các ô ngày trên Lịch để tô màu!');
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
      if (!txt) { safeToast('Gõ vài chữ lên tờ giấy note trước nha!'); return; }
      soul.stickyNotes.unshift({
        id: 'sn-' + Date.now(),
        text: txt,
        color: noteColorChoice,
        secret: noteSecretChoice,
        pinned: false,
        createdAt: formatDateKeySafe(new Date())
      });
      if (soul.stickyNotes.length > 22) soul.stickyNotes.pop();
      saveSoulData();
      playSoulSfx('fold');
      renderNotesTab(body);
    });

    body.querySelectorAll('[data-npin]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = b.getAttribute('data-npin');
        var target = soul.stickyNotes.find(function (x) { return x.id === id; });
        if (target) {
          target.pinned = !target.pinned;
          saveSoulData();
          safePlaySound('tap');
          renderNotesTab(body);
        }
      });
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

  /* --- TAB 6: HŨ SAO GIẤY GẤP TAY 2D (KÉO NÉM CHUỘT + NGHIÊNG LẮC + TỰ GẤP SAO ƯỚC) --- */
  function renderStarsTab(body) {
    initStarJarBodies();
    starSim.selectedStar = null;
    starSim.dragStar = null;

    body.innerHTML =
      '<div class="soul-hint" style="text-align:center;">Mỗi việc hoàn thành &amp; mỗi điều biết ơn kết thành 1 ngôi sao phồng có khuôn mặt cười kawaii. <b>Chạm hoặc nắm kéo ném</b> ngôi sao bằng chuột / ngón tay!</div>' +
      '<canvas id="soulStarCanvas" class="soul-interactive-canvas" style="width:340px;height:290px;"></canvas>' +
      '<div id="soulStarReadout" class="soul-card" style="text-align:center;font-family:var(--font-hand);font-size:13.5px;font-weight:800;">⭐ Trong hũ đang giữ ' + starSim.stars.length + ' ngôi sao kỷ niệm — Chạm vào 1 ngôi sao để mở dải giấy!</div>' +
      '<form id="soulFoldWishForm" style="display:flex;gap:6px;margin-bottom:9px;">' +
        '<input type="text" class="soul-input" id="soulWishInput" maxlength="110" placeholder="✨ Tự gấp 1 ngôi sao Điều Ước / Biết Ơn thả vào hũ..." />' +
        '<button type="submit" class="soul-btn accent" style="flex-shrink:0;">Gấp sao ⭐</button>' +
      '</form>' +
      '<div style="display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;">' +
        '<button type="button" class="soul-btn primary" id="soulShakeJarBtn">✨ Lắc hũ sao</button>' +
        (isTouchPrimary()
          ? '<button type="button" class="soul-btn accent" id="soulGyroBtn">📱 ' + (starSim.gyroEnabled ? 'Đang nghiêng theo máy' : 'Bật nghiêng & lắc máy') + '</button>'
          : '<label style="font-family:var(--font-hand);font-size:12px;font-weight:800;display:inline-flex;align-items:center;gap:6px;background:var(--surface,#FFF);padding:5px 10px;border-radius:11px;border:2px solid var(--ink,#221A26);">🖱️ Nghiêng hũ: <input type="range" id="soulPcTiltRange" min="-360" max="360" value="0" style="width:95px;cursor:pointer;" /></label>'
        ) +
      '</div>';

    var cv = body.querySelector('#soulStarCanvas');
    starSim.canvas = cv;
    starSim.gx = 0;
    starSim.gy = 430;

    function getLogicalCoords(e) {
      var r = cv.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (starSim.logicalW / Math.max(1, r.width)),
        y: (e.clientY - r.top) * (starSim.logicalH / Math.max(1, r.height))
      };
    }

    function showStarDetail(hit) {
      var readout = body.querySelector('#soulStarReadout');
      if (!readout || !hit) return;
      var badgeLabel = hit.kind === 'boss' ? '👑 Sao Boss Hoàng Kim' : (hit.kind === 'gratitude' ? '🌷 Sao Hồng Biết Ơn' : (hit.kind === 'wish' ? '💜 Sao Tím Điều Ước' : '⭐ Sao Việc Hoàn Thành'));
      readout.innerHTML =
        '<div style="font-size:11px;color:var(--accent-1,#EC2B7A);">' + badgeLabel + ' • Ngày ' + formatVnDate(hit.date) + '</div>' +
        '<div style="font-size:14.5px;margin-top:3px;">“' + escHtml(hit.title) + '”</div>';
    }

    cv.addEventListener('pointerdown', function (e) {
      var pt = getLogicalCoords(e);
      var hit = null;
      for (var i = starSim.stars.length - 1; i >= 0; i--) {
        var s = starSim.stars[i];
        if (Math.hypot(pt.x - s.x, pt.y - s.y) <= s.r + 8) {
          hit = s;
          break;
        }
      }
      if (hit) {
        starSim.selectedStar = hit;
        starSim.dragStar = hit;
        starSim.dragLastX = pt.x;
        starSim.dragLastY = pt.y;
        hit.vx = 0;
        hit.vy = 0;
        if (cv.setPointerCapture) {
          try { cv.setPointerCapture(e.pointerId); } catch (_) {}
        }
        playSoulSfx('clink');
        safeVibrate(10);
        showStarDetail(hit);
      } else {
        shakeStarJar();
      }
    });

    cv.addEventListener('pointermove', function (e) {
      var pt = getLogicalCoords(e);
      if (!starSim.dragStar) return;
      var ds = starSim.dragStar;
      var halfW = getJarHalfWidthAtY(pt.y, starSim.logicalW, starSim.logicalH) - ds.r;
      var cx = starSim.logicalW * 0.5;
      var nx = clampNum(pt.x, cx - halfW, cx + halfW);
      var ny = clampNum(pt.y, 48 + ds.r, starSim.logicalH - 22 - ds.r);
      ds.vx = (nx - starSim.dragLastX) * 28;
      ds.vy = (ny - starSim.dragLastY) * 28;
      ds.x = nx;
      ds.y = ny;
      starSim.dragLastX = nx;
      starSim.dragLastY = ny;
    });

    var releaseDrag = function () {
      if (starSim.dragStar) {
        starSim.dragStar.vrot = (Math.random() - 0.5) * 6;
        starSim.dragStar = null;
      }
    };
    cv.addEventListener('pointerup', releaseDrag);
    cv.addEventListener('pointercancel', releaseDrag);

    body.querySelector('#soulFoldWishForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = body.querySelector('#soulWishInput');
      var txt = (inp.value || '').trim();
      if (!txt) { safeToast('Viết điều ước hoặc niềm vui nhỏ lên dải giấy trước khi gấp sao nha!'); return; }
      inp.value = '';
      addCustomOrigamiStar(txt, 'wish');
      showStarDetail(starSim.selectedStar);
      safeToast('⭐ Đã gấp 1 ngôi sao mới thả leng keng vào hũ!');
    });

    body.querySelector('#soulShakeJarBtn').addEventListener('click', shakeStarJar);

    var tiltSlider = body.querySelector('#soulPcTiltRange');
    if (tiltSlider) {
      tiltSlider.addEventListener('input', function () {
        starSim.gx = Number(tiltSlider.value) || 0;
      });
    }

    var gyroBtn = body.querySelector('#soulGyroBtn');
    if (gyroBtn) {
      gyroBtn.addEventListener('click', function () {
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          DeviceOrientationEvent.requestPermission().then(function (res) {
            if (res === 'granted') {
              starSim.gyroEnabled = true;
              safeToast('📱 Đã bật cảm biến! Nghiêng hoặc lắc nhẹ điện thoại đi nè!');
              renderStarsTab(body);
            }
          }).catch(function () {
            safeToast('Trình duyệt chưa cấp quyền cảm biến — bạn kéo ném sao trực tiếp vẫn siêu vui nha!');
          });
        } else {
          starSim.gyroEnabled = !starSim.gyroEnabled;
          if (!starSim.gyroEnabled) { starSim.gx = 0; starSim.gy = 430; }
          safeToast(starSim.gyroEnabled ? '📱 Đã bật nghiêng & lắc theo điện thoại!' : 'Đã khóa trọng lực đứng yên.');
          renderStarsTab(body);
        }
      });
    }

    if (starSim.raf) window.cancelAnimationFrame(starSim.raf);
    starSim.raf = window.requestAnimationFrame(stepStarJarLoop);
  }

  /* --- TAB 7: GẤP GIẤY ĐÔNG - TÂY - NAM - BẮC (CHẠM CÁNH GIẤY + 3 CHẾ ĐỘ) --- */
  function renderOrigamiTab(body) {
    clearOrigamiTimers();
    origamiState.phase = 'idle';

    body.innerHTML =
      '<div style="display:flex;gap:6px;justify-content:center;margin-bottom:9px;flex-wrap:wrap;">' +
        '<button type="button" class="soul-btn ' + (origamiState.mode === 'task' ? 'primary' : '') + '" data-omode="task">🎯 Bốc việc chưa làm</button>' +
        '<button type="button" class="soul-btn ' + (origamiState.mode === 'reward' ? 'primary' : '') + '" data-omode="reward">🍵 Bốc kèo tự thưởng</button>' +
        '<button type="button" class="soul-btn ' + (origamiState.mode === 'heal' ? 'primary' : '') + '" data-omode="heal">💝 Bốc lời nhắn chữa lành</button>' +
      '</div>' +
      '<div class="soul-hint" style="text-align:center;margin-bottom:6px;">Chạm trực tiếp vào 4 cánh giấy <b>ĐÔNG • TÂY • NAM • BẮC</b> hoặc chọn một con số may mắn!</div>' +
      '<canvas id="soulOrigamiCanvas" class="soul-interactive-canvas" style="width:290px;height:240px;cursor:pointer;"></canvas>' +
      '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;">' +
        [3, 4, 5, 6, 7, 8].map(function (num) {
          return '<button type="button" class="soul-btn accent" data-ostep="' + num + '">Số ' + num + '</button>';
        }).join('') +
      '</div>' +
      '<div id="soulOrigamiResult" class="soul-card" style="text-align:center;font-family:var(--font-hand);font-size:13.5px;font-weight:800;">🔺 Chạm vào cánh giấy hoặc chọn số để mở quẻ!</div>';

    var cv = body.querySelector('#soulOrigamiCanvas');
    drawOrigamiCanvas(cv);

    // Chạm trực tiếp vào 4 góc cánh giấy Đông / Tây / Nam / Bắc trên cả PC & Mobile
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

  /* --- TAB 8: HỘ CHIẾU THỜI GIAN & 12 CON DẤU CAO SU SVG VẼ TAY --- */
  function renderPassportTab(body) {
    var visas = getPassportVisas();
    var stampedCnt = visas.filter(function (v) { return soul.stampedVisas.indexOf(v.id) !== -1; }).length;

    body.innerHTML =
      '<div class="soul-passport-cover">' +
        '<div>' +
          '<div style="font-size:10px;letter-spacing:1.5px;opacity:0.88;">INKDAY REPUBLIC • TIME PASSPORT</div>' +
          '<div style="font-family:var(--font-hand);font-size:18px;font-weight:900;">🛂 Hộ Chiếu Thời Gian &amp; Ký Ức</div>' +
          '<div style="font-size:11.5px;opacity:0.9;margin-top:2px;">Đã đóng ' + stampedCnt + '/' + visas.length + ' con dấu cao su vẽ tay</div>' +
        '</div>' +
        '<button type="button" class="soul-btn accent" id="soulExportPassportBtn">📸 Xuất Hộ Chiếu PNG</button>' +
      '</div>' +
      '<div class="soul-visa-grid">' +
        visas.map(function (v) {
          var isStamped = soul.stampedVisas.indexOf(v.id) !== -1;
          var slamCls = (lastJustStampedId === v.id) ? ' slam' : '';
          if (isStamped) {
            return (
              '<div class="soul-visa-slot">' +
                '<div class="soul-visa-stamp' + slamCls + '" data-stamped-id="' + escHtml(v.id) + '" style="transform:rotate(' + v.rot + 'deg);--rot:' + v.rot + 'deg;">' +
                  getVisaStampSvg(v) +
                '</div>' +
                '<div style="font-size:10.5px;font-weight:800;opacity:0.78;">' + escHtml(v.req) + '</div>' +
              '</div>'
            );
          }
          if (v.unlocked) {
            return (
              '<div class="soul-visa-slot" style="background:#FFFBEB;border-color:#D97706;">' +
                '<div style="font-family:var(--font-hand);font-weight:900;font-size:12.5px;color:#B45309;">✨ Đủ điều kiện!</div>' +
                '<div style="font-size:11.5px;font-weight:800;margin-bottom:4px;">' + escHtml(v.title + ' • ' + v.sub) + '</div>' +
                '<button type="button" class="soul-btn primary" data-stamp="' + escHtml(v.id) + '" style="padding:5px 10px;min-height:32px;font-size:11.5px;">Đóng mộc CỘP!</button>' +
              '</div>'
            );
          }
          return (
            '<div class="soul-visa-slot" style="opacity:0.58;">' +
              '<div style="font-size:20px;">🔒</div>' +
              '<div style="font-family:var(--font-hand);font-weight:900;font-size:12px;">' + escHtml(v.title + ' • ' + v.sub) + '</div>' +
              '<div style="font-size:10.5px;">' + escHtml(v.req) + '</div>' +
            '</div>'
          );
        }).join('') +
      '</div>';

    lastJustStampedId = '';

    body.querySelector('#soulExportPassportBtn').addEventListener('click', function () {
      var cv = renderPassportToPngCanvas();
      downloadCanvasPng(cv, 'ho-chieu-inkday-' + formatDateKeySafe(new Date()) + '.png', false);
    });

    body.querySelectorAll('[data-stamp]').forEach(function (b) {
      b.addEventListener('click', function () {
        var vid = b.getAttribute('data-stamp');
        if (soul.stampedVisas.indexOf(vid) === -1) {
          soul.stampedVisas.push(vid);
          saveSoulData();
        }
        lastJustStampedId = vid;
        playSoulSfx('stamp');
        safeVibrate([18, 22]);
        renderPassportTab(body);
        safeToast('🛂 CỘP! Đã đóng dấu cao su mới vào Hộ Chiếu Thời Gian!');
      });
    });
  }

  function openSoulModal(tab) {
    if (tab) activeTab = tab;
    if (isDirectPaintMode) setDirectPaintMode(false);
    renderSoulModal();
    var m = document.getElementById('inkSoulModal');
    if (m) m.classList.add('open');
  }

  function closeSoulModal() {
    var m = document.getElementById('inkSoulModal');
    if (m) m.classList.remove('open');
    stopActiveTabLoops();
  }

  /* --------------------------------------------------------------------------
     9. GẮN NÚT VÀO KHAY TIỆN ÍCH (#tidyItems), FALLBACK ĐỘC LẬP & PHÍM TẮT PC
     -------------------------------------------------------------------------- */
  function updateDockBadge() {
    var total = (soul.chatUnread || 0) + (soul.unreadPostcards || 0) + countReadyTimeCapsules();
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
    // Đồng bộ chấm đỏ ngay trên thanh Tab của Modal đang mở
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
    if (window.InkDayTidy && typeof window.InkDayTidy.refresh === 'function') {
      try { window.InkDayTidy.refresh(); } catch (_) {}
    }
  }

  function mountSoulButtonInUtilityTray() {
    var tidyItems = document.getElementById('tidyItems');
    if (tidyItems) {
      // Gỡ nút dự phòng độc lập nếu khay tiện ích #tidyItems đã sẵn sàng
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
    return false;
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

  // Theo dõi số lần vào Tủ Đồ trong ngày để Group Chat nói xấu đúng thực tế!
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

  // Bọc window.renderAll an toàn (chống bọc lặp & bắt được cả khi host khởi tạo sau)
  function ensureRenderAllHook() {
    if (typeof window.renderAll === 'function' && !window.renderAll.__soulWrappedV2) {
      var prevRenderAll = window.renderAll;
      var wrapped = function () {
        var res = prevRenderAll.apply(this, arguments);
        applyCalendarHighlights();
        mountSoulButtonInUtilityTray();
        return res;
      };
      wrapped.__soulWrappedV2 = true;
      window.renderAll = wrapped;
    }
  }

  // Quan sát lưới lịch đổi tháng / vẽ lại DOM để tự khôi phục bút dạ quang không lệch 1 nhịp
  var calObsScheduled = false;
  function attachCalendarObserver() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    var obs = new MutationObserver(function (mutations) {
      var needSync = false;
      for (var i = 0; i < mutations.length; i++) {
        var tgt = mutations[i].target;
        if (!tgt || tgt.nodeType !== 1) continue;
        if (tgt.id === 'tidyItems' || tgt.id === 'inkdayUtilityTray') {
          mountSoulButtonInUtilityTray();
        }
        if (tgt.classList && (tgt.classList.contains('cal-grid') || tgt.classList.contains('calendar-grid')) || tgt.id === 'calGrid' || tgt.id === 'calendarGrid') {
          needSync = true;
        }
      }
      if (needSync && !calObsScheduled) {
        calObsScheduled = true;
        window.requestAnimationFrame(function () {
          calObsScheduled = false;
          applyCalendarHighlights();
        });
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  // Phím tắt tiện lợi trên Máy tính (Alt+S mở/đóng Sổ Có Hồn, 1-6 đổi màu bút dạ quang, Esc đóng)
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeSoulModal();
      if (isDirectPaintMode) setDirectPaintMode(false);
      return;
    }
    if (e.altKey && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      var m = document.getElementById('inkSoulModal');
      if (m && m.classList.contains('open')) closeSoulModal();
      else openSoulModal();
      return;
    }
    if (isDirectPaintMode && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var idx = parseInt(e.key, 10);
      if (idx >= 1 && idx <= HL_COLORS.length) {
        activeHlColor = HL_COLORS[idx - 1].id;
        renderPaintBar();
        safePlaySound('tap');
      }
    }
  });

  /* --------------------------------------------------------------------------
     10. KHỞI CHẠY & PUBLIC API (window.InkDaySoul v2.0)
     -------------------------------------------------------------------------- */
  function bootSoulAddon() {
    injectSoulStyles();
    ensureDailyChat();

    // Nếu người dùng rời app quá 2 tiếng -> Linh vật tự trốn nhà đi bụi gửi về 1 Bưu thiếp mới!
    var awayHours = (Date.now() - (soul.lastVisitTs || Date.now())) / 3600000;
    if (awayHours >= 2) {
      triggerMascotTrip(false);
    }
    soul.lastVisitTs = Date.now();
    saveSoulData();

    ensureRenderAllHook();
    mountSoulButtonInUtilityTray();
    applyCalendarHighlights();
    attachCalendarObserver();

    // Thử gắn lại các nhịp sau phòng trường hợp ui-tidy-addon.js nạp trễ, nếu không có thì hiện nút nổi gọn gàng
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
    version: '2.0',
    open: openSoulModal,
    close: closeSoulModal,
    triggerTrip: function () { return triggerMascotTrip(true); },
    addGratitudeStar: function (text) { return addCustomOrigamiStar(text, 'gratitude'); },
    refreshHighlights: applyCalendarHighlights
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSoulAddon);
  } else {
    bootSoulAddon();
  }
})();
