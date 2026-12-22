/* ============================================================================
   INKDAY DAILY BULLETIN ADD-ON v2.1 VIP PRO (inkday-bulletin-addon.js)
   "Bản Tin Đầu Ngày" — liếc 3 giây là biết hôm nay cần làm gì:
     1. Lời chào theo khung giờ.
     2. Một thẻ TIÊU ĐIỂM: đúng 1 việc đáng chú ý nhất lúc này.
     3. Ba ô số to: Việc hôm nay | Mốc đếm ngược | Két Sắt Cerberus.
     4. Góc Linh Vật: 3 bé tự khịa theo tình hình thật trong ngày, hoặc theo
        nhịp tâm trạng bạn chọn (chạm lại để bỏ chọn); có nút ↻ Đổi câu.
   Chống làm phiền: tự mở tối đa 1 lần/ngày, né modal khác, không dùng
   thông báo hệ thống, không setInterval. Ghi chú đã có ở Sổ Có Hồn.
   3 giao diện: Nét Vẽ Gốc | Pixel theo Theme | Cozy 16-Bit. ES2017.
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_BULLETIN_V2_LOADED__) return;
  window.__INKDAY_BULLETIN_V2_LOADED__ = true;
  window.__INKDAY_BULLETIN_V1_LOADED__ = true; // chặn file v1.0 còn sót chạy sau

  /* --------------------------------------------------------------------------
     0. HẰNG SỐ, LƯU TRỮ & TIỆN ÍCH AN TOÀN
     -------------------------------------------------------------------------- */
  var DATA_KEY = 'inkday_bulletin_v1';     // Dữ liệu cá nhân (ăn theo sao lưu đầy đủ)
  var SEEN_KEY = 'iks_bulletin_seen_v1';   // Trạng thái đã xem hôm nay (riêng từng máy)
  var VIBE_DATE_KEY = 'iks_bulletin_vibe_v1';
  var DAY_MS = 86400000;
  var AUTO_DELAY_MS = 900;

  var VIBES = [
    {
      id: 'fire',
      icon: '🔥',
      label: 'Cháy hết mình',
      quotes: [
        '🐰 Thỏ Mochi: “Lên dây cót rồi đó nha! Dọn gọn việc đầu tiên là cả ngày trôi băng băng luôn!”',
        '🦢 Thiên Nga: “Khí thế rất tốt. Nhớ làm từng việc chắc tay, đừng ôm đồm quá sức nhé.”',
        '🦭 Hải Cẩu Pudding: “Bồ cháy dữ vậy, cho Pudding hơ ké cái bánh được hông?”',
        '🐰 Thỏ Mochi: “Sung vầy phải tranh thủ! Quất luôn cái việc khó nhất bồ đang né đi!”'
      ]
    },
    {
      id: 'chill',
      icon: '🍵',
      label: 'Chill nhẹ nhàng',
      quotes: [
        '🦭 Hải Cẩu Pudding: “Làm từ từ từng chút một thôi, xong việc rồi tự thưởng ly nước mát nha~”',
        '🐰 Thỏ Mochi: “Nhịp vừa phải là nhịp đi đường dài đỉnh nhất đó! Cứ thong thả mà chắc.”',
        '🦢 Thiên Nga: “Chill cũng được, nhưng chill cho sang: xong một việc rồi hẵng ngả lưng.”',
        '🦭 Hải Cẩu Pudding: “Chill là nghề của tui. Lót cái gối, làm một việc nhỏ, rồi lăn một vòng~”'
      ]
    },
    {
      id: 'recharge',
      icon: '🔋',
      label: 'Đang hồi pin',
      quotes: [
        '🦢 Thiên Nga: “Hôm nay mệt thì ưu tiên đúng 1–2 việc quan trọng nhất thôi, phần còn lại để sau.”',
        '🦭 Hải Cẩu Pudding: “Hít sâu, uống ngụm nước rồi làm việc dễ nhất trước cho đỡ ngán nha…”',
        '🐰 Thỏ Mochi: “Pin yếu thì bật tiết kiệm! Làm 1 việc nhỏ xíu thôi cũng tính đó nha.”',
        '🦭 Hải Cẩu Pudding: “Sạc pin kiểu Pudding: ăn miếng gì đó, chợp mắt xíu, rồi tính tiếp…”'
      ]
    }
  ];

  // Thoại tự khịa theo tình hình thật ({name} = tên mốc, {n} = số ngày còn lại)
  var CONTEXT_QUOTES = {
    pending: [
      '🦢 Thiên Nga: “Đòi đập két à? Ta cho bồ 24 tiếng để tự thấy mình hơi bốc đồng đó.”',
      '🐰 Thỏ Mochi: “Khoan khoan khoan! Bỏ cái búa xuống! Uống miếng nước rồi tính lại coi!”',
      '🦭 Hải Cẩu Pudding: “Để tiền đó đi mà, mai mốt gom đủ mình làm một bữa thiệt bự…”',
      '🐰 Thỏ Mochi: “Tui hóng được vụ phá két nha! Cần thiệt hay thấy sale nên ngứa tay?”'
    ],
    debt: [
      '🦢 Thiên Nga: “Sổ nợ bù còn ghi tên bồ kìa. Ta không đòi, ta chỉ nhìn… hơi lâu thôi.”',
      '🦢 Thiên Nga: “Người có khí chất thì trả nợ cho chính mình trước. Nạp bù đi, ta chờ.”',
      '🦢 Thiên Nga: “Két hụt chút không mất mặt. Giả bộ quên mới hơi mất mặt đó nha.”',
      '🦢 Thiên Nga: “Bớt một ly trà sữa là bù được một ít. Ta tính giùm rồi, khỏi cảm ơn.”'
    ],
    night: [
      '🐰 Thỏ Mochi: “Ê ê giờ này còn mở app? Hóng gì đó? Mai kể tui nghe, giờ ngủ đi!”',
      '🦭 Hải Cẩu Pudding: “Khò… ủa bồ chưa ngủ hả? Cái gối đang nhớ bồ lắm đó…”',
      '🦢 Thiên Nga: “Cú đêm à? Quầng thâm không hợp với khí chất của bồ đâu. Tắt máy.”',
      '🦭 Hải Cẩu Pudding: “Thức khuya là đói bụng đó. Ngủ lẹ cho khỏi thèm mì gói…”'
    ],
    overdue: [
      '🐰 Thỏ Mochi: “Tui hóng được có deadline ủ từ hôm trước nha! Lôi 1 cái ra làm liền!”',
      '🦢 Thiên Nga: “Việc để lâu không lên giá như rượu vang đâu. Gỡ từng cái, ta tin bồ.”',
      '🦭 Hải Cẩu Pudding: “Ngâm việc kỹ quá rồi, có phải dưa chua đâu… xử 1 cái rồi ăn bánh nha.”',
      '🦢 Thiên Nga: “Ta không mắng, ta chỉ nhướng mày. Gỡ cái dễ nhất trước cho nhẹ đầu.”'
    ],
    cdToday: [
      '🐰 Thỏ Mochi: “Aaaa hôm nay là {name} đó! Tui hồi hộp giùm luôn, chiến thôi!”',
      '🦢 Thiên Nga: “{name} là hôm nay. Chỉnh cổ áo, ngẩng đầu lên, rồi đàng hoàng mà tới.”',
      '🦭 Hải Cẩu Pudding: “Hôm nay {name} hả? Gì thì gì cũng phải ăn no trước đã nha~”',
      '🐰 Thỏ Mochi: “Hết đếm ngược rồi! {name} tới nơi, kiểm tra đồ nghề lần cuối đi bồ!”'
    ],
    cdSoon: [
      '🐰 Thỏ Mochi: “Còn {n} ngày tới {name} thôi! Nước tới chân rồi, nhảy đi bồ ơi!”',
      '🦢 Thiên Nga: “{name} còn {n} ngày. Bồ định chuẩn bị, hay định cầu may bằng nhan sắc?”',
      '🦭 Hải Cẩu Pudding: “{name} còn {n} ngày… đủ để chuẩn bị, với ngủ thêm một xíu xiu.”',
      '🐰 Thỏ Mochi: “Tui thấy {name} ló đầu rồi! Chốt 1 việc chuẩn bị ngay hôm nay nha.”'
    ],
    allDone: [
      '🦢 Thiên Nga: “Sạch bảng việc. Ừm… đẳng cấp này ta công nhận. Đừng có mà kiêu.”',
      '🐰 Thỏ Mochi: “Tung hoa tung hoa!! Xong hết trơn rồi, bồ đỉnh thiệt sự luôn á!”',
      '🦭 Hải Cẩu Pudding: “Xong hết rồi thì tự thưởng đi… bánh flan được hông?”',
      '🦭 Hải Cẩu Pudding: “Hết việc là được phép nằm ườn hợp pháp. Lại đây nằm chung nè~”'
    ],
    normal: [
      '🐰 Thỏ Mochi: “Tui ngó lịch rồi nha! Gạch được cái đầu tiên là có đà liền!”',
      '🦭 Hải Cẩu Pudding: “Xong một việc được ăn một miếng. Luật Pudding mới đặt đó~”',
      '🦢 Thiên Nga: “Lịch hôm nay vừa sức. Làm cho gọn, đừng để ta phải nhắc lần hai.”',
      '🐰 Thỏ Mochi: “Hôm nay có gì vui hông? Chưa có thì mình tự tạo: gạch 1 việc cái rẹt!”'
    ],
    empty: [
      '🐰 Thỏ Mochi: “Bảng việc trống trơn! Có kèo gì mới hông, kể tui nghe với!”',
      '🦭 Hải Cẩu Pudding: “Chưa có việc gì hết… vậy mình bàn coi ăn gì trước nha?”',
      '🦢 Thiên Nga: “Lịch trắng tinh. Thảnh thơi cũng là khí chất, miễn đừng quên việc thật.”',
      '🐰 Thỏ Mochi: “Chào bồ! Chưa ghi gì hết, thêm 1 việc nhỏ cho có khí thế hông?”'
    ]
  };

  var quoteOffset = 0;    // tăng mỗi lần bấm ↻ Đổi câu
  var quoteSnap = null;   // dữ liệu đang hiển thị trên Bản Tin
  var lastFocusEl = null;

  function loadCfg() {
    try {
      var obj = JSON.parse(localStorage.getItem(DATA_KEY) || 'null');
      return { autoShow: !(obj && obj.autoShow === false) };
    } catch (_) {
      return { autoShow: true };
    }
  }

  function saveCfg(next) {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify({ autoShow: Boolean(next.autoShow) }));
    } catch (_) {}
  }

  var cfg = loadCfg();

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function todayMid() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function parseYmdSafe(s) {
    if (typeof s !== 'string') return null;
    var p = s.split('-');
    if (p.length !== 3) return null;
    var y = parseInt(p[0], 10);
    var m = parseInt(p[1], 10);
    var d = parseInt(p[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    var dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }

  function formatVnDate(dateStr) {
    var dt = parseYmdSafe(dateStr);
    if (!dt) return String(dateStr || '');
    return pad2(dt.getDate()) + '/' + pad2(dt.getMonth() + 1);
  }

  function formatFullTodayVn() {
    var d = new Date();
    var days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    return days[d.getDay()] + ', ' + pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function esc(str) {
    return String(str === null || typeof str === 'undefined' ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function limitChars(str, max) {
    var arr = Array.from(String(str === null || typeof str === 'undefined' ? '' : str));
    return arr.length > max ? arr.slice(0, max).join('') + '…' : arr.join('');
  }

  function fmtMoneyShort(n) {
    var v = Math.round(Number(n) || 0);
    if (v >= 1000000) return (v / 1000000).toFixed(v % 1000000 === 0 ? 0 : 1).replace('.', ',') + 'tr';
    if (v >= 1000) return Math.round(v / 1000) + 'k';
    return v + 'đ';
  }

  function playSfx(kind) {
    try {
      if (typeof window.playSound === 'function') window.playSound(kind || 'tap');
      else if (typeof playSound === 'function') playSound(kind || 'tap');
    } catch (_) {}
  }

  function toast(msg) {
    try {
      if (typeof window.showToast === 'function') { window.showToast(msg); return; }
      if (typeof showToast === 'function') { showToast(msg); return; }
    } catch (_) {}
  }

  function getAppState() {
    try { if (window.state && typeof window.state === 'object') return window.state; } catch (_) {}
    try { if (typeof state !== 'undefined' && state && typeof state === 'object') return state; } catch (_) {}
    return null;
  }

  function getTodayVibe() {
    try {
      var obj = JSON.parse(localStorage.getItem(VIBE_DATE_KEY) || 'null');
      return obj && obj.date === todayKey() ? String(obj.vibe || '') : '';
    } catch (_) {
      return '';
    }
  }

  function setTodayVibe(vibeId) {
    try {
      localStorage.setItem(VIBE_DATE_KEY, JSON.stringify({ date: todayKey(), vibe: vibeId }));
    } catch (_) {}
  }

  function markSeenToday() {
    try {
      localStorage.setItem(SEEN_KEY, todayKey());
      return true;
    } catch (_) {
      return false;
    }
  }

  function hasSeenToday() {
    try { return localStorage.getItem(SEEN_KEY) === todayKey(); } catch (_) { return false; }
  }

  /* --------------------------------------------------------------------------
     1. GOM DỮ LIỆU TÓM TẮT (CHỈ ĐỌC — KHÔNG SỬA STATE CỦA ADD-ON KHÁC)
     -------------------------------------------------------------------------- */
  function getGreetingByHour() {
    var h = new Date().getHours();
    if (h >= 5 && h < 11) return { icon: '☀️', title: 'Chào buổi sáng!', sub: 'Làm một tách trà rồi chốt nhẹ lịch hôm nay nha.' };
    if (h >= 11 && h < 14) return { icon: '🍚', title: 'Buổi trưa vui vẻ!', sub: 'Nhớ ăn uống đàng hoàng rồi hẵng chiến tiếp nhé.' };
    if (h >= 14 && h < 18) return { icon: '🌤️', title: 'Chiều rồi, cố lên!', sub: 'Rà nhanh vài đầu việc để tối được thảnh thơi nè.' };
    if (h >= 18 && h < 22) return { icon: '🌙', title: 'Buổi tối thư thả!', sub: 'Gom gọn nốt mấy việc dang dở rồi nghỉ ngơi sớm nha.' };
    return { icon: '🌌', title: 'Khuya lắm rồi đó!', sub: 'Đừng thức khuya quá sức, xem nhanh lịch rồi ngủ sớm nhé.' };
  }

  function timeToMin(t) {
    var p = String(t || '').split(':');
    var h = parseInt(p[0], 10);
    var m = parseInt(p[1], 10);
    return isNaN(h) || isNaN(m) ? -1 : h * 60 + m;
  }

  // Thứ tự ưu tiên: việc sắp tới giờ -> việc đã quá giờ -> việc không đặt giờ
  function pickNextTask(list) {
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var upcoming = null;
    var late = null;
    var untimed = null;
    list.forEach(function (t) {
      var m = timeToMin(t.time);
      if (m < 0) {
        if (!untimed) untimed = t;
      } else if (m >= nowMin) {
        if (!upcoming || m < timeToMin(upcoming.time)) upcoming = t;
      } else if (!late || m > timeToMin(late.time)) {
        late = t;
      }
    });
    if (upcoming) return { task: upcoming, late: false };
    if (late) return { task: late, late: true };
    return untimed ? { task: untimed, late: false } : null;
  }

  function collectTaskSummary() {
    var st = getAppState();
    var today = todayKey();
    var res = { total: 0, done: 0, left: 0, overdue: 0, next: null };
    if (!st || !Array.isArray(st.tasks)) return res;

    var pendingToday = [];
    st.tasks.forEach(function (t) {
      if (!t || typeof t !== 'object') return;
      if (t.date === today) {
        res.total++;
        if (t.done) res.done++;
        else {
          res.left++;
          pendingToday.push(t);
        }
      } else if (!t.done && typeof t.date === 'string' && t.date && t.date < today) {
        res.overdue++;
      }
    });

    res.next = pickNextTask(pendingToday);
    return res;
  }

  function getEffectiveCountdownDate(item) {
    var base = item && item.date;
    if (!item || item.repeatYearly !== true) return base;
    var bd = parseYmdSafe(base);
    if (!bd) return base;
    var tMid = todayMid();
    if (bd.getTime() >= tMid.getTime()) return base;
    var y = tMid.getFullYear();
    var dim = new Date(y, bd.getMonth() + 1, 0).getDate();
    var cand = y + '-' + pad2(bd.getMonth() + 1) + '-' + pad2(Math.min(bd.getDate(), dim));
    var cd = parseYmdSafe(cand);
    if (!cd || cd.getTime() < tMid.getTime()) {
      var dimNext = new Date(y + 1, bd.getMonth() + 1, 0).getDate();
      cand = (y + 1) + '-' + pad2(bd.getMonth() + 1) + '-' + pad2(Math.min(bd.getDate(), dimNext));
    }
    return cand;
  }

  function collectNextCountdown() {
    var st = getAppState();
    if (!st || !Array.isArray(st.countdowns) || !st.countdowns.length) return null;
    var tMid = todayMid().getTime();
    var upcoming = [];
    st.countdowns.forEach(function (c) {
      if (!c || !parseYmdSafe(c.date)) return;
      var eff = getEffectiveCountdownDate(c);
      var dt = parseYmdSafe(eff);
      if (!dt) return;
      var diff = Math.round((dt.getTime() - tMid) / DAY_MS);
      if (diff >= 0) upcoming.push({ item: c, eff: eff, diff: diff });
    });
    if (!upcoming.length) return null;
    upcoming.sort(function (a, b) {
      if (a.diff === 0 && b.diff !== 0) return -1;
      if (b.diff === 0 && a.diff !== 0) return 1;
      var pDiff = (b.item.pinned ? 1 : 0) - (a.item.pinned ? 1 : 0);
      if (pDiff !== 0) return pDiff;
      return a.diff - b.diff;
    });
    return upcoming[0];
  }

  function collectVaultSummary() {
    var vd = null;
    try {
      if (window.InkDaySavings && typeof window.InkDaySavings.getData === 'function') {
        vd = window.InkDaySavings.getData();
      }
    } catch (_) {}
    if (!vd) {
      try {
        var raw = localStorage.getItem('inkday_vault_strict_v1');
        if (raw) vd = JSON.parse(raw);
      } catch (_) {}
    }
    if (!vd || typeof vd !== 'object') return null;

    var priv = Boolean(vd.security && vd.security.privacyMode);
    var disc = vd.discipline || {};
    var streak = Number(disc.streak) || 0;
    var quota = Math.max(0, Number(disc.dailyQuota) || 0);
    var debtCarry = Math.max(0, Number(disc.debtCarry) || 0);
    var pendingCount = Array.isArray(vd.pendingWithdraws) ? vd.pendingWithdraws.length : 0;
    var jailedCount = Array.isArray(vd.jailItems)
      ? vd.jailItems.filter(function (x) { return x && x.status === 'jailed'; }).length
      : 0;

    var today = todayKey();
    var netToday = 0;
    if (Array.isArray(vd.logs)) {
      vd.logs.forEach(function (l) {
        if (!l || l.date !== today) return;
        var a = Number(l.amount) || 0;
        if (l.type === 'deposit' || l.type === 'bingo') netToday += a;
        else if (l.type === 'withdraw' && a < 0) netToday += a;
      });
    }
    if (netToday < 0) netToday = 0;
    var remToday = Math.max(0, quota - netToday);

    var res = {
      tone: '',
      value: String(streak),
      cap: 'ngày chuỗi',
      sub: jailedCount > 0 ? ('đang giam ' + jailedCount + ' món') : 'két an toàn',
      focus: '',
      urgent: false,
      hasDebt: debtCarry > 0,
      doneQuota: quota > 0 && remToday <= 0
    };
    var chain = 'chuỗi ' + streak + (jailedCount > 0 ? (' · giam ' + jailedCount) : ' ngày');

    if (pendingCount > 0) {
      res.tone = 'tone-warn';
      res.value = String(pendingCount);
      res.cap = 'lệnh chờ 24h';
      res.sub = chain;
      res.focus = 'Có ' + pendingCount + ' lệnh phá két đang chờ — cân nhắc lại nha';
      res.urgent = true;
    } else if (debtCarry > 0) {
      res.tone = 'tone-warn';
      res.value = priv ? '🙈' : fmtMoneyShort(debtCarry);
      res.cap = 'nợ bù';
      res.sub = chain;
      res.focus = priv ? 'Két đang có nợ bù cần nạp lại' : ('Nạp bù ' + fmtMoneyShort(debtCarry) + ' để giữ chuỗi');
    } else if (quota > 0 && remToday <= 0) {
      res.tone = 'tone-ok';
      res.value = '★';
      res.cap = 'đủ định mức';
      res.sub = chain;
    } else if (quota > 0) {
      res.value = priv ? '🙈' : fmtMoneyShort(remToday);
      res.cap = 'cần cất thêm';
      res.sub = chain;
      res.focus = priv ? 'Hôm nay chưa cất đủ định mức' : ('Cất thêm ' + fmtMoneyShort(remToday) + ' là đủ chỉ tiêu');
    }
    return res;
  }

  // Chọn đúng 1 điều đáng chú ý nhất lúc này
  function pickFocus(tasks, cd, vault) {
    var cdTitle = cd ? limitChars(cd.item.title || 'Ngày đại sự', 60) : '';
    var cdNote = cd && cd.item.note ? (' · ' + limitChars(cd.item.note, 40)) : '';

    if (vault && vault.urgent) {
      return { act: 'goVault', tone: 'tone-warn', icon: '🐶', kicker: 'Cerberus đang canh', main: vault.focus };
    }
    if (cd && cd.diff === 0) {
      return { act: 'goCountdown', tone: 'tone-ok', icon: '🎉', kicker: 'Chính là hôm nay' + cdNote, main: cdTitle };
    }
    if (tasks.next) {
      var t = tasks.next.task;
      var time = t.time ? ' lúc ' + t.time : '';
      return {
        act: 'goTasks',
        tone: tasks.next.late ? 'tone-warn' : '',
        icon: tasks.next.late ? '⏰' : '🎯',
        kicker: (tasks.next.late ? 'Đã quá giờ' : 'Tiếp theo') + time,
        main: limitChars(t.title || 'Việc chưa đặt tên', 70)
      };
    }
    if (tasks.overdue > 0) {
      return { act: 'goTasks', tone: 'tone-warn', icon: '🧹', kicker: 'Còn tồn từ hôm trước', main: 'Dọn ' + tasks.overdue + ' việc quá hạn' };
    }
    if (cd && cd.diff <= 3) {
      return { act: 'goCountdown', tone: 'tone-warn', icon: '⏳', kicker: 'Chỉ còn ' + cd.diff + ' ngày' + cdNote, main: cdTitle };
    }
    if (vault && vault.focus) {
      return { act: 'goVault', tone: vault.tone, icon: '🏦', kicker: 'Két Sắt Cerberus', main: vault.focus };
    }
    if (tasks.total > 0) {
      return { act: 'goTasks', tone: 'tone-ok', icon: '🏆', kicker: 'Quá đỉnh', main: 'Xong sạch việc hôm nay ★' };
    }
    return { act: 'goTasks', tone: '', icon: '🌱', kicker: 'Ngày còn trống', main: 'Chưa ghi việc nào, thảnh thơi nha' };
  }

  /* --------------------------------------------------------------------------
     2. CSS (NÉT VẼ GỐC / PIXEL THEO THEME / COZY 16-BIT)
     -------------------------------------------------------------------------- */
  var SVG_COZY_HONEY =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' shape-rendering='crispEdges'>" +
    "<rect width='24' height='24' fill='%23FFE47A'/><polygon points='12,2 22,12 12,22 2,12' fill='%23FFD44F'/></svg>\")";

  var SVG_COZY_ORANGE =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' shape-rendering='crispEdges'>" +
    "<rect width='16' height='16' fill='%23FF9E44'/><rect x='2' y='2' width='4' height='4' fill='%23FFB566'/>" +
    "<rect x='10' y='10' width='4' height='4' fill='%23FFB566'/><rect x='11' y='3' width='2' height='2' fill='%23FFE0AD'/></svg>\")";

  function injectStyles() {
    var old = document.getElementById('ibStyles');
    if (old) {
      if (old.getAttribute('data-ib-v') === '2.1') return;
      old.parentNode.removeChild(old);
    }
    var M = '#inkBulletinModal';
    var style = document.createElement('style');
    style.id = 'ibStyles';
    style.setAttribute('data-ib-v', '2.1');
    style.textContent = `
      ${M} {
        position: fixed;
        top: 0; right: 0; bottom: 0; left: 0;
        z-index: 10040;
        display: none;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        padding: 12px;
        padding-top: calc(12px + env(safe-area-inset-top, 0px));
        padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px));
        background: rgba(28, 18, 24, 0.52);
        -webkit-backdrop-filter: blur(4px);
        backdrop-filter: blur(4px);
        overscroll-behavior: contain;
      }
      ${M}.open { display: flex; }

      ${M} .ib-sheet {
        --ib-bg: var(--surface, #FFFDF8);
        --ib-card: var(--surface-soft, #FFF4FA);
        --ib-panel2: rgba(127, 110, 120, 0.10);
        --ib-ink: var(--ink, #221A26);
        --ib-muted: var(--ink-muted, #6E5D75);
        --ib-line: var(--ink, #221A26);
        --ib-shadow: var(--shadow-color, rgba(34, 26, 38, 0.35));
        --ib-accent: var(--accent-1, var(--accent, #EC2B7A));
        --ib-on-accent: #FFFFFF;
        --ib-ok-bg: #E8F8E2;
        --ib-ok-fg: #245B1A;
        --ib-warn-bg: #FFF1D6;
        --ib-warn-fg: #7A4400;
        --ib-radius: 20px;
        --ib-r-sm: 12px;
        --ib-font-title: var(--font-hand, 'Mali', cursive);
        --ib-font-body: var(--font-body, 'Mali', sans-serif);

        width: 100%;
        max-width: 420px;
        max-height: 100%;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: var(--ib-bg);
        color: var(--ib-ink);
        border: 2.6px solid var(--ib-line);
        border-radius: var(--ib-radius);
        box-shadow: 0 7px 0 var(--ib-shadow);
        font-family: var(--ib-font-body);
        font-size: 13.5px;
        line-height: 1.45;
        text-align: left;
        text-shadow: none !important;
        outline: none;
        animation: ibPopIn 0.22s cubic-bezier(0.34, 1.45, 0.64, 1);
      }
      ${M} .ib-sheet, ${M} .ib-sheet *, ${M} .ib-sheet *::before, ${M} .ib-sheet *::after {
        box-sizing: border-box;
      }
      ${M} .ib-sheet * { text-shadow: none !important; }
      @keyframes ibPopIn {
        from { opacity: 0; transform: translateY(12px) scale(0.96); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes ibBob {
        0%, 100% { transform: translateY(0) rotate(0); }
        35% { transform: translateY(-4px) rotate(-9deg); }
        70% { transform: translateY(0) rotate(7deg); }
      }
      @keyframes ibRise {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes ibFill { from { transform: scaleX(0); } to { transform: scaleX(1); } }

      /* Header */
      ${M} .ib-head {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 11px 12px;
        background: var(--ib-accent);
        color: var(--ib-on-accent);
        border-bottom: 2.4px solid var(--ib-line);
        flex-shrink: 0;
      }
      ${M} .ib-mascot {
        width: 40px;
        height: 40px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: var(--ib-bg);
        border: 2px solid var(--ib-line);
        font-size: 21px;
        line-height: 1;
      }
      ${M} .ib-mascot span { display: block; animation: ibBob 1.1s ease 0.25s 3; }
      ${M} .ib-head-text { min-width: 0; flex: 1 1 auto; }
      ${M} .ib-title {
        font-family: var(--ib-font-title);
        font-size: 18px;
        font-weight: 800;
        line-height: 1.2;
        color: var(--ib-on-accent);
      }
      ${M} .ib-date {
        font-size: 11.5px;
        font-weight: 700;
        margin-top: 2px;
        color: var(--ib-on-accent);
      }
      ${M} .ib-close {
        width: 40px;
        height: 40px;
        padding: 0;
        margin: 0;
        flex-shrink: 0;
        border-radius: var(--ib-r-sm);
        border: 2px solid var(--ib-line);
        background: var(--ib-bg);
        color: var(--ib-ink);
        font-size: 15px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 2px 0 var(--ib-line);
        touch-action: manipulation;
      }

      /* Body */
      ${M} .ib-body {
        flex: 1 1 auto;
        min-height: 0;
        overflow-x: hidden;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        padding: 12px 12px 14px;
      }
      ${M} .ib-body > * { margin: 0 0 11px; animation: ibRise 0.3s ease both; }
      ${M} .ib-body > *:last-child { margin-bottom: 0; }
      ${M} .ib-body > *:nth-child(2) { animation-delay: 0.07s; }
      ${M} .ib-body > *:nth-child(3) { animation-delay: 0.14s; }

      ${M} .ib-focus,
      ${M} .ib-tile {
        margin: 0;
        border: 2px solid var(--ib-line);
        border-radius: var(--ib-r-sm);
        background: var(--ib-card);
        color: var(--ib-ink);
        box-shadow: 0 3px 0 var(--ib-line);
        font-family: inherit;
        line-height: 1.3;
        cursor: pointer;
        touch-action: manipulation;
      }
      ${M} .tone-ok { background: var(--ib-ok-bg); color: var(--ib-ok-fg); }
      ${M} .tone-warn { background: var(--ib-warn-bg); color: var(--ib-warn-fg); }

      /* Thẻ tiêu điểm */
      ${M} .ib-focus {
        width: 100%;
        min-height: 66px;
        padding: 10px 11px;
        display: flex;
        align-items: center;
        gap: 10px;
        text-align: left;
        margin-bottom: 11px;
      }
      ${M} .ib-focus-ico { font-size: 27px; line-height: 1; flex-shrink: 0; }
      ${M} .ib-focus-text { display: block; min-width: 0; flex: 1 1 auto; }
      ${M} .ib-focus-kicker { display: block; font-size: 11.5px; font-weight: 700; overflow-wrap: anywhere; }
      ${M} .ib-focus-main {
        display: block;
        font-size: 15.5px;
        font-weight: 800;
        margin-top: 2px;
        overflow-wrap: anywhere;
      }
      ${M} .ib-focus-go { font-size: 22px; font-weight: 800; flex-shrink: 0; }

      /* 3 ô số to */
      ${M} .ib-tiles { display: flex; gap: 7px; }
      ${M} .ib-tile {
        flex: 1 1 0;
        min-width: 0;
        padding: 8px 5px 9px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        text-align: center;
      }
      ${M} .ib-tile > span { display: block; max-width: 100%; }
      ${M} .ib-tile-ico { font-size: 17px; line-height: 1.2; }
      ${M} .ib-tile-val {
        font-family: var(--ib-font-title);
        font-size: 25px;
        font-weight: 800;
        line-height: 1.15;
        white-space: nowrap;
      }
      ${M} .ib-tile-val.long { font-size: 19px; line-height: 1.5; }
      ${M} .ib-tile > .ib-tile-cap {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
        font-size: 11.5px;
        font-weight: 800;
        overflow-wrap: anywhere;
      }
      ${M} .ib-tile-sub { font-size: 10.5px; font-weight: 700; margin-top: 2px; overflow-wrap: anywhere; }
      ${M} .ib-tile > .ib-bar {
        width: 100%;
        height: 6px;
        margin-top: 6px;
        border: 1px solid var(--ib-line);
        border-radius: 4px;
        overflow: hidden;
        background: var(--ib-bg);
      }
      ${M} .ib-bar i {
        display: block;
        height: 100%;
        background: var(--ib-accent);
        transform-origin: left center;
        animation: ibFill 0.7s ease 0.25s both;
      }

      /* Nhịp tâm trạng */
      ${M} .ib-vibe-box {
        padding: 9px;
        border-radius: var(--ib-r-sm);
        border: 1.8px solid var(--ib-line);
        background: var(--ib-panel2);
      }
      ${M} .ib-vibe-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 7px;
      }
      ${M} .ib-vibe-label { min-width: 0; flex: 1 1 auto; font-size: 12px; font-weight: 800; color: var(--ib-muted); }
      ${M} .ib-quote-next {
        position: relative;
        flex-shrink: 0;
        min-height: 26px;
        margin: 0;
        padding: 2px 9px;
        border-radius: var(--ib-r-sm);
        border: 1.8px solid var(--ib-line);
        background: var(--ib-bg);
        color: var(--ib-ink);
        font-family: inherit;
        font-size: 11px;
        font-weight: 800;
        line-height: 1.2;
        white-space: nowrap;
        cursor: pointer;
        box-shadow: 0 1.5px 0 var(--ib-line);
        touch-action: manipulation;
      }
      /* Nới vùng chạm cho ngón tay, không đổi kích thước nhìn thấy */
      ${M} .ib-quote-next::after { content: ''; position: absolute; top: -7px; right: -6px; bottom: -7px; left: -6px; }
      ${M} .ib-vibe-row {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
      }
      ${M} .ib-vibe-btn {
        margin: 0;
        min-width: 0;
        min-height: 46px;
        padding: 5px 3px;
        border-radius: 10px;
        border: 1.8px solid var(--ib-line);
        background: var(--ib-bg);
        color: var(--ib-ink);
        font-family: inherit;
        font-size: 11px;
        font-weight: 800;
        line-height: 1.25;
        cursor: pointer;
        box-shadow: 0 2px 0 var(--ib-line);
        touch-action: manipulation;
      }
      ${M} .ib-vibe-btn span { display: block; }
      ${M} .ib-vibe-btn span:first-child { font-size: 17px; }
      ${M} .ib-vibe-btn.active { background: var(--ib-accent); color: var(--ib-on-accent); }
      ${M} .ib-quote {
        display: flex;
        align-items: center;
        min-height: 70px; /* giữ chỗ 3 dòng: đổi câu không làm popup nhảy */
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        margin-top: 8px;
        font-size: 12.2px;
        font-weight: 700;
        padding: 6px 9px;
        border-radius: 9px;
        background: var(--ib-bg);
        color: var(--ib-ink);
        border: 1.5px solid var(--ib-line);
        animation: ibRise 0.25s ease both;
      }

      /* Footer */
      ${M} .ib-foot {
        padding: 10px 12px;
        border-top: 2px dashed rgba(127, 110, 120, 0.35);
        background: var(--ib-bg);
        flex-shrink: 0;
      }
      ${M} .ib-btn.primary {
        display: block;
        width: 100%;
        min-height: 44px;
        margin: 0;
        padding: 8px 13px;
        border-radius: var(--ib-r-sm);
        border: 2px solid var(--ib-line);
        background: var(--ib-accent);
        color: var(--ib-on-accent);
        font-family: inherit;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 2.5px 0 var(--ib-line);
        touch-action: manipulation;
      }
      ${M} .ib-auto-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        min-height: 30px;
        margin: 4px 0 0;
        font-size: 11.5px;
        font-weight: 700;
        color: var(--ib-muted);
        cursor: pointer;
        -webkit-user-select: none;
        user-select: none;
      }
      ${M} .ib-auto-row input { width: 16px; height: 16px; margin: 0; accent-color: var(--ib-accent); }

      ${M} .ib-focus:active,
      ${M} .ib-tile:active,
      ${M} .ib-close:active,
      ${M} .ib-vibe-btn:active,
      ${M} .ib-quote-next:active,
      ${M} .ib-btn.primary:active { transform: translateY(2px); box-shadow: none; }

      /* Theme tối (Nét Vẽ Gốc & Pixel theo Theme; Cozy luôn sáng) */
      html:not(.px-cozy)[data-theme="electric-tundra"] ${M} .ib-sheet,
      html:not(.px-cozy)[data-theme="ink-cream"] ${M} .ib-sheet,
      html:not(.px-cozy)[data-pxt-scheme="dark"] ${M} .ib-sheet {
        --ib-ok-bg: rgba(134, 198, 78, 0.22);
        --ib-ok-fg: #C9F4A1;
        --ib-warn-bg: rgba(255, 184, 77, 0.22);
        --ib-warn-fg: #FFE0A3;
      }
      html:not(.px-cozy)[data-theme="electric-tundra"] ${M} .ib-sheet {
        --ib-line: #00FFFF;
        --ib-shadow: rgba(0, 255, 255, 0.45);
      }

      /* === PIXEL THEO THEME (html.px-mode:not(.px-cozy)) === */
      html.px-mode:not(.px-cozy) ${M} .ib-sheet {
        --ib-bg: var(--pxt-card, #FFFDF8);
        --ib-card: var(--pxt-panel2, #FFF4FA);
        --ib-panel2: var(--pxt-panel2, rgba(127, 110, 120, 0.12));
        --ib-ink: var(--pxt-ink, #221A26);
        --ib-line: var(--pxt-line, #221A26);
        --ib-shadow: var(--pxt-line, #221A26);
        --ib-accent: var(--pxt-accent, #EC2B7A);
        --ib-on-accent: var(--pxt-on-accent, #FFFFFF);
        --ib-radius: 10px;
        --ib-r-sm: 7px;
        --ib-font-title: 'VT323', monospace;
        --ib-font-body: 'Chakra Petch', 'Mali', sans-serif;
        border-width: 3px;
        box-shadow: 0 0 0 3px var(--pxt-sticker, #FFFFFF), 0 6px 0 3px var(--pxt-line, #221A26);
      }
      html.px-mode ${M} .ib-title { font-size: 24px; }
      html.px-mode ${M} .ib-tile-val { font-size: 29px; font-weight: 400; }
      html.px-mode ${M} .ib-tile-val.long { font-size: 23px; line-height: 1.45; }
      html.px-mode ${M} .ib-mascot { border-radius: 8px; }

      /* === COZY 16-BIT FOOD TRUCK PUP (html.px-mode.px-cozy) === */
      html.px-mode.px-cozy ${M} .ib-sheet {
        --ib-bg: #FFF9E6;
        --ib-card: #FFF9E6;
        --ib-panel2: #FFF2C6;
        --ib-ink: #3D2621;
        --ib-muted: #755342;
        --ib-line: #3D2621;
        --ib-shadow: #3D2621;
        --ib-accent: #5FA83A;
        --ib-on-accent: #FFFFFF;
        --ib-ok-bg: #E6F8D8;
        --ib-ok-fg: #245B1A;
        --ib-warn-bg: #FFECC2;
        --ib-warn-fg: #6E3D00;
        --ib-radius: 12px;
        --ib-r-sm: 8px;
        --ib-font-title: 'VT323', monospace;
        --ib-font-body: 'Chakra Petch', 'Mali', sans-serif;
        background-color: #FFE47A;
        background-image: ${SVG_COZY_HONEY};
        background-size: 24px 24px;
        border: 3px solid #3D2621;
        box-shadow: 0 0 0 3px #FFFFFF, 0 6px 0 3px #3D2621;
      }
      html.px-mode.px-cozy ${M} .ib-head {
        background-color: #FF9E44;
        background-image: ${SVG_COZY_ORANGE};
        background-size: 16px 16px;
        border-bottom: 3px solid #3D2621;
      }
      html.px-mode.px-cozy ${M} .ib-title {
        color: #FFFFFF;
        text-shadow: 1px 1px 0 #3D2621 !important;
      }
      /* Ngày tháng là chữ tối trên nhãn sáng để không nhòe dấu trên nền cam */
      html.px-mode.px-cozy ${M} .ib-date {
        display: inline-block;
        padding: 0 6px;
        border-radius: 5px;
        background: #FFF9E6;
        color: #3D2621;
      }
      html.px-mode.px-cozy ${M} .ib-focus,
      html.px-mode.px-cozy ${M} .ib-tile,
      html.px-mode.px-cozy ${M} .ib-vibe-box {
        box-shadow: inset 0 2px 0 rgba(255,255,255,0.8), 0 0 0 2px #FFFFFF, 0 3px 0 2px #3D2621;
      }
      html.px-mode.px-cozy ${M} .ib-focus:active,
      html.px-mode.px-cozy ${M} .ib-tile:active { box-shadow: 0 0 0 2px #FFFFFF; }
      html.px-mode.px-cozy ${M} .ib-foot {
        background: #FFF9E6;
        border-top: 2.5px dashed rgba(61, 38, 33, 0.35);
      }
      html.px-mode.px-cozy ${M} .ib-btn.primary {
        background: #86C64E;
        color: #FFFFFF;
        text-shadow: 1px 1px 0 #3D2621 !important;
        box-shadow: inset 0 2.5px 0 #B5E673, inset 0 -2.5px 0 #5E9A32, 0 0 0 1.5px #FFFFFF, 0 3px 0 1.5px #3D2621;
      }

      @media (max-width: 380px) {
        ${M} { padding-left: 9px; padding-right: 9px; }
        ${M} .ib-body { padding-left: 10px; padding-right: 10px; }
        ${M} .ib-tiles { gap: 6px; }
      }
      @media (prefers-reduced-motion: reduce) {
        ${M} .ib-sheet, ${M} .ib-sheet * { animation: none !important; transition: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  /* --------------------------------------------------------------------------
     3. DỰNG GIAO DIỆN POPUP
     -------------------------------------------------------------------------- */
  function getModalEl() {
    return document.getElementById('inkBulletinModal');
  }

  function isOpen() {
    var m = getModalEl();
    return Boolean(m && m.classList.contains('open'));
  }

  function hasOtherOpenModal() {
    var selectors = '.modal-backdrop.open, .pz-backdrop.open, .gh-modal-bg.open, #svVaultModal.open, #pxStudioModal.open';
    try { return Boolean(document.querySelector(selectors)); } catch (_) { return false; }
  }

  function tileHtml(act, tone, icon, value, cap, sub, extra, label) {
    return (
      '<button type="button" class="ib-tile ' + tone + '" data-ib-act="' + act + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' +
        '<span class="ib-tile-ico" aria-hidden="true">' + esc(icon) + '</span>' +
        '<span class="ib-tile-val' + (String(value).length > 4 ? ' long' : '') + '">' + esc(value) + '</span>' +
        '<span class="ib-tile-cap">' + esc(cap) + '</span>' +
        '<span class="ib-tile-sub">' + esc(sub) + '</span>' +
        (extra || '') +
      '</button>'
    );
  }

  function taskTileHtml(tasks) {
    var tone = tasks.overdue > 0 ? 'tone-warn' : (tasks.total > 0 && tasks.left === 0 ? 'tone-ok' : '');
    var value = tasks.total > 0 && tasks.left === 0 ? '✓' : String(tasks.left);
    var cap = tasks.total === 0 ? 'việc hôm nay' : (tasks.left === 0 ? 'đã xong hết' : 'việc còn lại');
    var sub = tasks.overdue > 0
      ? ('⚠️ ' + tasks.overdue + ' quá hạn')
      : (tasks.total > 0 ? (tasks.done + '/' + tasks.total + ' xong') : 'chưa ghi');
    var bar = '';
    if (tasks.total > 0) {
      bar = '<span class="ib-bar"><i style="width:' + Math.round(tasks.done * 100 / tasks.total) + '%"></i></span>';
    }
    var label = 'Việc hôm nay: còn ' + tasks.left + ' trên ' + tasks.total +
      (tasks.overdue > 0 ? (', ' + tasks.overdue + ' việc quá hạn') : '');
    return tileHtml('goTasks', tone, '📋', value, cap, sub, bar, label);
  }

  function countdownTileHtml(cd) {
    if (!cd) return '';
    var title = cd.item.title || 'Ngày đại sự';
    var tone = cd.diff === 0 ? 'tone-ok' : (cd.diff <= 3 ? 'tone-warn' : '');
    var label = title + (cd.diff === 0 ? ': hôm nay' : (': còn ' + cd.diff + ' ngày')) +
      (cd.item.note ? ('. ' + cd.item.note) : '');
    return tileHtml(
      'goCountdown', tone, cd.item.icon || '⏳',
      cd.diff === 0 ? '🎉' : String(cd.diff),
      title,
      (cd.diff === 0 ? 'hôm nay · ' : 'ngày · ') + formatVnDate(cd.eff),
      '', label
    );
  }

  function vaultTileHtml(vault) {
    if (!vault) return '';
    var label = 'Két Sắt: ' + vault.cap + ' ' + (vault.value === '🙈' ? 'đang ẩn' : vault.value) + ', ' + vault.sub;
    return tileHtml('goVault', vault.tone, '🏦', vault.value, vault.cap, vault.sub, '', label);
  }

  // Thứ tự ưu tiên ngữ cảnh: chỉ lấy tình huống đầu tiên khớp
  function pickContextKey(snap) {
    var tasks = snap.tasks;
    var cd = snap.cd;
    var vault = snap.vault;
    var hour = new Date().getHours();
    if (vault && vault.urgent) return 'pending';
    if (vault && vault.hasDebt) return 'debt';
    if (hour >= 23 || hour < 5) return 'night';
    if (tasks.overdue > 0) return 'overdue';
    if (cd && cd.diff >= 0 && cd.diff <= 3) return cd.diff === 0 ? 'cdToday' : 'cdSoon';
    if (tasks.total > 0 && tasks.left === 0) return 'allDone';
    return tasks.total > 0 ? 'normal' : 'empty';
  }

  function quoteText(vibeId) {
    var pool = null;
    for (var i = 0; i < VIBES.length; i++) {
      if (VIBES[i].id === vibeId) { pool = VIBES[i].quotes; break; }
    }
    var key = '';
    if (!pool) {
      key = pickContextKey(quoteSnap);
      pool = CONTEXT_QUOTES[key];
    }
    var text = pool[(new Date().getDate() + quoteOffset) % pool.length];
    if (key === 'cdToday' || key === 'cdSoon') {
      var name = limitChars(quoteSnap.cd.item.title || 'cái mốc kia', 22);
      var n = String(quoteSnap.cd.diff);
      // Dùng hàm thay thế để tên mốc chứa ký tự $ không bị hiểu nhầm
      text = text.replace('{name}', function () { return name; }).replace('{n}', n);
    }
    return text;
  }

  function quoteHtml(vibeId) {
    return '<div class="ib-quote" data-ib-act="nextQuote" title="Chạm để đổi câu">' + esc(quoteText(vibeId)) + '</div>';
  }

  function renderQuote(modal) {
    var active = modal.querySelector('.ib-vibe-btn.active');
    var slot = modal.querySelector('.ib-quote-slot');
    if (slot && quoteSnap) slot.innerHTML = quoteHtml(active ? active.getAttribute('data-val') : '');
  }

  function buildBodyHtml() {
    var tasks = collectTaskSummary();
    var cd = collectNextCountdown();
    var vault = collectVaultSummary();
    var focus = pickFocus(tasks, cd, vault);
    var activeVibe = getTodayVibe();
    quoteSnap = { tasks: tasks, cd: cd, vault: vault };

    return (
      '<button type="button" class="ib-focus ' + focus.tone + '" data-ib-act="' + focus.act + '">' +
        '<span class="ib-focus-ico" aria-hidden="true">' + focus.icon + '</span>' +
        '<span class="ib-focus-text">' +
          '<span class="ib-focus-kicker">' + esc(focus.kicker) + '</span>' +
          '<span class="ib-focus-main">' + esc(focus.main) + '</span>' +
        '</span>' +
        '<span class="ib-focus-go" aria-hidden="true">›</span>' +
      '</button>' +
      '<div class="ib-tiles">' +
        taskTileHtml(tasks) +
        countdownTileHtml(cd) +
        vaultTileHtml(vault) +
      '</div>' +
      '<div class="ib-vibe-box">' +
        '<div class="ib-vibe-head">' +
          '<div class="ib-vibe-label">✨ Nhịp hôm nay của bồ sao rồi?</div>' +
          '<button type="button" class="ib-quote-next" data-ib-act="nextQuote">↻ Đổi câu</button>' +
        '</div>' +
        '<div class="ib-vibe-row">' +
          VIBES.map(function (v) {
            var on = activeVibe === v.id;
            return '<button type="button" class="ib-vibe-btn' + (on ? ' active' : '') + '" aria-pressed="' + on +
              '" data-ib-act="vibe" data-val="' + v.id + '"><span aria-hidden="true">' + v.icon + '</span><span>' + v.label + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="ib-quote-slot" aria-live="polite">' + quoteHtml(activeVibe) + '</div>' +
      '</div>'
    );
  }

  function renderModal() {
    var modal = getModalEl();
    if (!modal || !modal.classList.contains('open')) return;
    var greet = getGreetingByHour();

    modal.innerHTML =
      '<div class="ib-sheet" role="dialog" aria-modal="true" aria-label="Bản Tin Đầu Ngày InkDay" tabindex="-1">' +
        '<div class="ib-head">' +
          '<div class="ib-mascot" aria-hidden="true"><span>' + greet.icon + '</span></div>' +
          '<div class="ib-head-text">' +
            '<div class="ib-title" role="heading" aria-level="2">' + esc(greet.title) + '</div>' +
            '<div class="ib-date">' + esc(formatFullTodayVn()) + '</div>' +
          '</div>' +
          '<button type="button" class="ib-close" data-ib-act="close" aria-label="Đóng bản tin">✕</button>' +
        '</div>' +
        '<div class="ib-body">' + buildBodyHtml() + '</div>' +
        '<div class="ib-foot">' +
          '<button type="button" class="ib-btn primary" data-ib-act="done">✨ Oke, vào việc!</button>' +
          '<label class="ib-auto-row">' +
            '<input type="checkbox" id="ibAutoShowChk"' + (cfg.autoShow ? ' checked' : '') + ' />' +
            '<span>Tự hiện bản tin đầu ngày (1 lần/ngày)</span>' +
          '</label>' +
        '</div>' +
      '</div>';
  }

  // Chỉ cập nhật đúng khu tâm trạng: popup không nháy lại, không mất vị trí cuộn
  function applyVibe(modal, vibeId) {
    var btns = modal.querySelectorAll('.ib-vibe-btn');
    Array.prototype.forEach.call(btns, function (b) {
      var on = b.getAttribute('data-val') === vibeId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    renderQuote(modal);
  }

  function scrollToElement(id) {
    var el = document.getElementById(id);
    if (!el || !el.scrollIntoView) return;
    try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    catch (_) { try { el.scrollIntoView(); } catch (__) {} }
  }

  function goTo(act) {
    closeBulletin(true);
    setTimeout(function () {
      if (act === 'goTasks') scrollToElement('taskList');
      else if (act === 'goCountdown') scrollToElement('inkdayCountdownBox');
      else {
        try {
          if (window.InkDaySavings && typeof window.InkDaySavings.open === 'function') {
            window.InkDaySavings.open();
          }
        } catch (_) {}
      }
    }, 120);
  }

  function bindModalOnce(modal) {
    if (modal.__ibBound) return;
    modal.__ibBound = true;

    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeBulletin(true);
        return;
      }
      var btn = e.target && e.target.closest ? e.target.closest('[data-ib-act]') : null;
      if (!btn || !modal.contains(btn)) return;
      var act = btn.getAttribute('data-ib-act');

      if (act === 'close' || act === 'done') {
        playSfx('tap');
        closeBulletin(true);
      } else if (act === 'vibe') {
        // Bấm lại nút đang bật = bỏ chọn, quay về tự khịa
        var val = btn.classList.contains('active') ? '' : (btn.getAttribute('data-val') || '');
        setTodayVibe(val);
        playSfx(val ? 'check' : 'tap');
        applyVibe(modal, val);
      } else if (act === 'nextQuote') {
        quoteOffset++;
        playSfx('tap');
        renderQuote(modal);
      } else if (act === 'goTasks' || act === 'goCountdown' || act === 'goVault') {
        playSfx('tap');
        goTo(act);
      }
    });

    modal.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || t.id !== 'ibAutoShowChk') return;
      cfg.autoShow = Boolean(t.checked);
      saveCfg(cfg);
      playSfx('tap');
      toast(cfg.autoShow ? '📰 Đã bật tự mở Bản Tin 1 lần/ngày.' : '🔕 Đã tắt tự mở (vẫn xem lại được trong ✨ Tiện ích).');
    });

    // Chặn trang nền bị kéo theo trên Safari iOS
    modal.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches.length > 1) return;
      var body = e.target && e.target.closest ? e.target.closest('.ib-body') : null;
      if (!body || body.scrollHeight <= body.clientHeight) e.preventDefault();
    }, { passive: false });
  }

  function openBulletin() {
    if (!document.body) return;
    injectStyles();
    var modal = getModalEl();
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'inkBulletinModal';
      modal.className = 'ib-modal';
      document.body.appendChild(modal);
    }
    bindModalOnce(modal);
    if (!isOpen()) lastFocusEl = document.activeElement;
    cfg = loadCfg();
    modal.classList.add('open');
    renderModal();
    var sheet = modal.querySelector('.ib-sheet');
    try { if (sheet) sheet.focus({ preventScroll: true }); } catch (_) {}
  }

  function closeBulletin(markSeen) {
    var modal = getModalEl();
    var wasOpen = isOpen();
    if (modal) {
      modal.classList.remove('open');
      modal.innerHTML = '';
    }
    if (markSeen) markSeenToday();
    if (wasOpen) {
      try { if (lastFocusEl && lastFocusEl.focus) lastFocusEl.focus({ preventScroll: true }); } catch (_) {}
    }
    lastFocusEl = null;
  }

  /* --------------------------------------------------------------------------
     4. GẮN NÚT "📰 BẢN TIN" VÀO KHAY TIỆN ÍCH (#tidyItems)
     -------------------------------------------------------------------------- */
  function findTrayHost() {
    var items = document.getElementById('tidyItems');
    if (items) return items;
    var tray = document.getElementById('inkdayUtilityTray');
    if (!tray) return null;
    return tray.querySelector('.tidy-items') || tray;
  }

  // Chỉ THÊM class giao diện; class trạng thái tidy-* do ui-tidy-addon tự quản lý
  function syncTrayClasses(btn, host) {
    var sample = host.querySelector('.tidy-adopted-btn:not(#ibTrayBtn), button:not(#ibTrayBtn)');
    var skip = ['primary', 'active', 'selected', 'open', 'on', 'hidden', 'disabled', 'px-dark-ink'];
    var list = (sample ? Array.prototype.slice.call(sample.classList) : []).filter(function (c) {
      if (skip.indexOf(c) !== -1) return false;
      return c.indexOf('tidy-') !== 0 || c === 'tidy-adopted-btn';
    });
    if (!list.length) list = ['sketch-btn', 'tidy-adopted-btn'];
    var changed = false;
    list.forEach(function (c) {
      if (!btn.classList.contains(c)) {
        btn.classList.add(c);
        changed = true;
      }
    });
    return changed;
  }

  function onTrayClick(e) {
    e.stopPropagation();
    playSfx('tap');
    try {
      if (window.InkDayTidy && typeof window.InkDayTidy.closeTray === 'function') {
        window.InkDayTidy.closeTray();
      }
    } catch (_) {}
    openBulletin();
  }

  function mountTrayButton() {
    if (!document.body) return;
    var host = findTrayHost();
    if (!host) return;

    var changed = false;
    var btn = document.getElementById('ibTrayBtn');
    if (btn && btn.getAttribute('data-ib-v') !== '2') {
      // Nút do v1.0 tạo: nhân bản để bỏ listener cũ, giữ nguyên class (kể cả ghim ⭐)
      var fresh = btn.cloneNode(true);
      btn.parentNode.replaceChild(fresh, btn);
      btn = fresh;
      btn.setAttribute('data-ib-v', '2');
      btn.title = 'Mở Bản Tin Đầu Ngày';
      btn.addEventListener('click', onTrayClick);
      changed = true;
    }
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'ibTrayBtn';
      btn.setAttribute('data-ib-v', '2');
      btn.title = 'Mở Bản Tin Đầu Ngày';
      btn.textContent = '📰 Bản Tin';
      btn.addEventListener('click', onTrayClick);
    }

    if (syncTrayClasses(btn, host)) changed = true;

    // Nếu khay đã nhận nút (kể cả chuyển sang khu ghim ⭐) thì không kéo ngược lại
    if (!btn.parentNode || (!host.contains(btn) && !btn.classList.contains('tidy-is-fav'))) {
      host.appendChild(btn);
      changed = true;
    }

    if (!changed) return;
    try {
      if (window.InkDayPixelTheme && typeof window.InkDayPixelTheme.fixButtons === 'function') {
        window.InkDayPixelTheme.fixButtons();
      }
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
     5. KHỞI CHẠY
     -------------------------------------------------------------------------- */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;

    var oldModal = getModalEl();
    if (oldModal && oldModal.parentNode) oldModal.parentNode.removeChild(oldModal);
    injectStyles();
    mountTrayButton();

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) closeBulletin(true);
    });

    // Gắn lại vài lần trong lúc ui-tidy-addon dựng khay (không dùng setInterval)
    [400, 1200, 2600, 5000].forEach(function (ms) {
      setTimeout(mountTrayButton, ms);
    });

    setTimeout(function () {
      cfg = loadCfg();
      if (!cfg.autoShow || hasSeenToday()) return;
      if (isOpen() || hasOtherOpenModal()) return;
      // Đánh dấu ngay khi mở: tải lại trang cũng không hiện lần 2
      if (!markSeenToday()) return;
      openBulletin();
    }, AUTO_DELAY_MS);
  }

  window.InkDayBulletin = {
    version: '2.1',
    open: openBulletin,
    close: function () { closeBulletin(false); },
    resetToday: function () {
      try { localStorage.removeItem(SEEN_KEY); } catch (_) {}
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
