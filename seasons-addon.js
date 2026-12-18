/* ============================================================================
   INKDAY FOUR SEASONS ADD-ON v3.0 (seasons-addon.js — Bất Ngờ Edition: Sao Băng, Cầu Vồng, Cực Quang, Quà Mỗi Ngày & Giao Diện Đa Thiết Bị)
   Hệ thống 4 Mùa (Xuân - Hạ - Thu - Đông) đồng bộ Theme chính & chế độ Pixel
   - Kỹ thuật Pre-render (Offscreen Canvas Caching) + 1 vòng lặp rAF tối ưu pin
   - Bảng tra Âm lịch Việt Nam cố định (UTC+7, 2024-2036, đã đối chiếu thiên văn; sửa lệch 2028-2030 của bản cũ)
   - 1 đồng hồ duy nhất getNow() hỗ trợ Cỗ máy thời gian & URL ?date=...
   - 100% tự vẽ tay & Pixel Art đồng bộ, KHÔNG emoji, KHÔNG ảnh/font ngoài
   - Tương thích Safari (-webkit-backdrop-filter, chuẩn cú pháp ES2017)
   - v3.0: Sự kiện bất ngờ theo mùa/giờ, Trăng theo pha Âm lịch, Ngày lễ đặc biệt, Sinh nhật, Quà bí ẩn + Chuỗi ngày,
           Bùng nổ mùa (nhấn giữ vật phẩm góc), giao diện bottom-sheet trên điện thoại / 2 cột trên laptop, Tiết kiệm pin
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_SEASONS_LOADED) return;
  window.__INKDAY_SEASONS_LOADED = true;

  var STORAGE_KEY = 'inkday_seasons_v1';
  var DATA_VERSION = 2;

  /* ==========================================================================
     PHẦN 1: BẢNG TRA ÂM LỊCH VIỆT NAM CỐ ĐỊNH (UTC+7) & ĐỒNG HỒ getNow()
     ========================================================================== */
  var LUNAR_YEARS = [
    { year: 2024, name: 'Giáp Thìn', tet: [2024, 2, 10], leapMonth: 0, lengths: [29, 30, 29, 29, 30, 29, 30, 30, 29, 30, 30, 29] },
    { year: 2025, name: 'Ất Tỵ', tet: [2025, 1, 29], leapMonth: 6, lengths: [30, 29, 30, 29, 29, 30, 29, 30, 29, 30, 30, 30, 29] },
    { year: 2026, name: 'Bính Ngọ', tet: [2026, 2, 17], leapMonth: 0, lengths: [30, 29, 30, 29, 29, 30, 29, 29, 30, 30, 30, 29] },
    { year: 2027, name: 'Đinh Mùi', tet: [2027, 2, 6], leapMonth: 0, lengths: [30, 30, 29, 30, 29, 29, 30, 29, 29, 30, 30, 29] },
    { year: 2028, name: 'Mậu Thân', tet: [2028, 1, 26], leapMonth: 5, lengths: [30, 30, 30, 29, 30, 29, 29, 30, 29, 29, 30, 30, 29] },
    { year: 2029, name: 'Kỷ Dậu', tet: [2029, 2, 13], leapMonth: 0, lengths: [30, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30, 29] },
    { year: 2030, name: 'Canh Tuất', tet: [2030, 2, 2], leapMonth: 0, lengths: [30, 30, 29, 30, 30, 29, 30, 29, 30, 29, 30, 29] },
    { year: 2031, name: 'Tân Hợi', tet: [2031, 1, 23], leapMonth: 3, lengths: [29, 30, 29, 30, 30, 29, 30, 30, 29, 30, 29, 30, 29] },
    { year: 2032, name: 'Nhâm Tý', tet: [2032, 2, 11], leapMonth: 0, lengths: [29, 30, 29, 30, 29, 30, 30, 29, 30, 30, 29, 30] },
    { year: 2033, name: 'Quý Sửu', tet: [2033, 1, 31], leapMonth: 11, lengths: [29, 30, 29, 29, 30, 29, 30, 29, 30, 30, 30, 29, 30] },
    { year: 2034, name: 'Giáp Dần', tet: [2034, 2, 19], leapMonth: 0, lengths: [29, 30, 29, 29, 30, 29, 29, 30, 30, 30, 29, 30] },
    { year: 2035, name: 'Ất Mão', tet: [2035, 2, 8], leapMonth: 0, lengths: [30, 29, 30, 29, 29, 30, 29, 29, 30, 30, 29, 30] },
    { year: 2036, name: 'Bính Thìn', tet: [2036, 1, 28], leapMonth: 6, lengths: [30, 30, 29, 30, 29, 29, 30, 29, 29, 30, 29, 30, 30] }
  ];

  function toUtcDayIndex(y, m, d) {
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  }

  function solarToLunarVN(y, m, d) {
    var target = toUtcDayIndex(y, m, d);
    for (var i = LUNAR_YEARS.length - 1; i >= 0; i--) {
      var info = LUNAR_YEARS[i];
      var start = toUtcDayIndex(info.tet[0], info.tet[1], info.tet[2]);
      if (target >= start) {
        var diff = target - start;
        var monthNum = 0;
        var isLeap = false;
        for (var j = 0; j < info.lengths.length; j++) {
          var len = info.lengths[j];
          if (info.leapMonth > 0 && j === info.leapMonth) {
            isLeap = true;
          } else {
            isLeap = false;
            monthNum += 1;
          }
          if (diff < len) {
            return {
              year: info.year,
              yearName: info.name,
              month: monthNum,
              day: diff + 1,
              isLeap: isLeap,
              monthDays: len
            };
          }
          diff -= len;
        }
      }
    }
    return { year: y, yearName: '', month: m, day: d, isLeap: false, monthDays: 30 };
  }

  var clockOverride = null;

  function parseVnDateTimeString(str) {
    if (!str) return null;
    var s = String(str).trim();
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
    if (!m) {
      var parsed = Date.parse(s);
      return isNaN(parsed) ? null : parsed;
    }
    var yr = parseInt(m[1], 10);
    var mo = parseInt(m[2], 10);
    var da = parseInt(m[3], 10);
    var ho = m[4] ? parseInt(m[4], 10) : 10;
    var mi = m[5] ? parseInt(m[5], 10) : 0;
    var se = m[6] ? parseInt(m[6], 10) : 0;
    return Date.UTC(yr, mo - 1, da, ho - 7, mi, se, 0);
  }

  function initClockFromUrl() {
    try {
      var search = window.location && window.location.search ? window.location.search : '';
      if (!search) return;
      var match = search.match(/[?&]date=([^&]+)/i);
      if (match && match[1]) {
        var decoded = decodeURIComponent(match[1]);
        var ts = parseVnDateTimeString(decoded);
        if (ts !== null) {
          clockOverride = { baseUtcMs: ts, startedRealMs: Date.now(), label: 'URL ' + decoded };
        }
      }
    } catch (e) {}
  }

  function setClockPreview(isoVnStr, label) {
    if (!isoVnStr) {
      clockOverride = null;
      return;
    }
    var ts = parseVnDateTimeString(isoVnStr);
    if (ts !== null) {
      clockOverride = { baseUtcMs: ts, startedRealMs: Date.now(), label: label || isoVnStr };
    }
  }

  function getNow() {
    var realMs = Date.now();
    var utcMs = clockOverride ? (clockOverride.baseUtcMs + (realMs - clockOverride.startedRealMs)) : realMs;
    var vnDate = new Date(utcMs + 7 * 3600000);
    var year = vnDate.getUTCFullYear();
    var month = vnDate.getUTCMonth() + 1;
    var day = vnDate.getUTCDate();
    var hour = vnDate.getUTCHours();
    var minute = vnDate.getUTCMinutes();
    var second = vnDate.getUTCSeconds();
    var ms = vnDate.getUTCMilliseconds();
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var dateKey = year + '-' + pad(month) + '-' + pad(day);
    var lunar = solarToLunarVN(year, month, day);
    return {
      ts: utcMs,
      year: year,
      month: month,
      day: day,
      hour: hour,
      minute: minute,
      second: second,
      ms: ms,
      dateKey: dateKey,
      timeText: pad(hour) + ':' + pad(minute) + ':' + pad(second),
      lunar: lunar,
      isPreview: Boolean(clockOverride),
      previewLabel: clockOverride ? clockOverride.label : ''
    };
  }

  /* --- v3.0: TIỆN ÍCH LỊCH ĐỘNG (không còn ngày/năm cứng, mọi mốc Tết tính từ bảng Âm lịch) --- */
  var CAN_NAMES = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  var CHI_NAMES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

  function getLunarYearName(y) {
    return CAN_NAMES[(((y + 6) % 10) + 10) % 10] + ' ' + CHI_NAMES[(((y + 8) % 12) + 12) % 12];
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function isLeapYear(y) {
    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  }

  function daysInSolarMonth(m, y) {
    return [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  }

  function dayIndexFromKey(key) {
    var p = String(key).split('-');
    return toUtcDayIndex(parseInt(p[0], 10), parseInt(p[1], 10), parseInt(p[2], 10));
  }

  // Đổi ngày Âm lịch -> Dương lịch bằng chính bảng tra (trả null nếu ngoài phạm vi 2024-2036)
  function lunarToSolarVN(lunarYear, month, day, wantLeap) {
    for (var i = 0; i < LUNAR_YEARS.length; i++) {
      var info = LUNAR_YEARS[i];
      if (info.year !== lunarYear) continue;
      var start = toUtcDayIndex(info.tet[0], info.tet[1], info.tet[2]);
      var offset = 0;
      var monthNum = 0;
      for (var j = 0; j < info.lengths.length; j++) {
        var isLeap = (info.leapMonth > 0 && j === info.leapMonth);
        if (!isLeap) monthNum += 1;
        if (monthNum === month && isLeap === Boolean(wantLeap)) {
          var dt = new Date((start + offset + day - 1) * 86400000);
          return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), len: info.lengths[j] };
        }
        offset += info.lengths[j];
      }
    }
    return null;
  }

  function addDaysIso(y, m, d, delta, hh, mi, ss) {
    var dt = new Date(Date.UTC(y, m - 1, d + delta));
    return dt.getUTCFullYear() + '-' + pad2(dt.getUTCMonth() + 1) + '-' + pad2(dt.getUTCDate()) +
      'T' + pad2(hh) + ':' + pad2(mi) + ':' + pad2(ss || 0);
  }

  function getRealVnToday() {
    var v = new Date(Date.now() + 7 * 3600000);
    return { y: v.getUTCFullYear(), m: v.getUTCMonth() + 1, d: v.getUTCDate() };
  }

  // Mốc Tết sắp tới (hoặc đang diễn ra tới hết Mùng 5) tính theo đồng hồ thật
  function getUpcomingTetInfo() {
    var t = getRealVnToday();
    var todayIdx = toUtcDayIndex(t.y, t.m, t.d);
    for (var i = 0; i < LUNAR_YEARS.length; i++) {
      var info = LUNAR_YEARS[i];
      var tetIdx = toUtcDayIndex(info.tet[0], info.tet[1], info.tet[2]);
      if (tetIdx + 4 >= todayIdx) {
        var chap = lunarToSolarVN(info.year - 1, 12, 23, false);
        var eveDt = new Date((tetIdx - 1) * 86400000);
        var eve = { y: eveDt.getUTCFullYear(), m: eveDt.getUTCMonth() + 1, d: eveDt.getUTCDate() };
        if (!chap) {
          var cDt = new Date((tetIdx - 7) * 86400000);
          chap = { y: cDt.getUTCFullYear(), m: cDt.getUTCMonth() + 1, d: cDt.getUTCDate() };
        }
        return {
          year: info.year,
          name: info.name,
          tet: { y: info.tet[0], m: info.tet[1], d: info.tet[2] },
          eve: eve,
          chap: chap,
          chapLabel: chap.d + '/' + chap.m + '/' + chap.y
        };
      }
    }
    return null;
  }

  // Năm mới đang hướng tới / đang diễn ra (dùng cho lời chúc, câu đối, lì xì)
  function getTetYearInfo(now) {
    var lu = now.lunar;
    var ly = lu.month === 12 ? lu.year + 1 : lu.year;
    return { lunarYear: ly, name: getLunarYearName(ly), solarYear: ly };
  }

  var lastDynTextDate = '';
  function refreshDynamicTexts(now) {
    if (lastDynTextDate === now.dateKey) return;
    lastDynTextDate = now.dateKey;
    var info = getTetYearInfo(now);
    TET_WISHES[1] = 'Năm ' + info.name + ' ' + info.solarYear + ' chúc bạn luôn vui vẻ, bình an và thật nhiều may mắn!';
    COUPLETS[3].left = info.name + ' phát tài';
  }

  // Danh sách "Cỗ máy thời gian" luôn bám theo ngày thật: mọi mốc đều là lần diễn ra kế tiếp
  function buildTimePresets() {
    var t = getRealVnToday();
    var tet = getUpcomingTetInfo();
    var list = [{ label: 'Thời gian thực', date: '' }];
    var nextYearFor = function (m, d) {
      return (t.m > m || (t.m === m && t.d > d)) ? t.y + 1 : t.y;
    };
    var iso = function (y, m, d, hh, mi, ss) {
      return y + '-' + pad2(m) + '-' + pad2(d) + 'T' + pad2(hh) + ':' + pad2(mi) + ':' + pad2(ss || 0);
    };

    list.push({ label: 'Tết Dương 1/1', date: iso(nextYearFor(1, 1), 1, 1, 10, 0, 0) });
    if (tet) {
      list.push({ label: '23 Chạp (Mở cây Tết)', date: iso(tet.chap.y, tet.chap.m, tet.chap.d, 9, 0, 0) });
      list.push({ label: 'Giao thừa 08h (Sáng)', date: iso(tet.eve.y, tet.eve.m, tet.eve.d, 8, 30, 0) });
      list.push({ label: 'Giao thừa 14h (Nắng vàng)', date: iso(tet.eve.y, tet.eve.m, tet.eve.d, 14, 30, 0) });
      list.push({ label: 'Giao thừa 18h (Hoàng hôn)', date: iso(tet.eve.y, tet.eve.m, tet.eve.d, 18, 15, 0) });
      list.push({ label: 'Giao thừa 22h (Đèn lồng)', date: iso(tet.eve.y, tet.eve.m, tet.eve.d, 22, 0, 0) });
      list.push({ label: 'Đếm ngược 23:59:48', date: iso(tet.eve.y, tet.eve.m, tet.eve.d, 23, 59, 48) });
      list.push({ label: '00:00 Mùng 1 ' + tet.name, date: iso(tet.tet.y, tet.tet.m, tet.tet.d, 0, 0, 5) });
      var nt = lunarToSolarVN(tet.year, 1, 15, false);
      if (nt) list.push({ label: 'Rằm Nguyên Tiêu (Đèn trời)', date: iso(nt.y, nt.m, nt.d, 20, 0, 0) });
    }
    var v = nextYearFor(2, 14);
    list.push({ label: 'Valentine 14/2', date: iso(v, 2, 14, 10, 0, 0) });
    list.push({ label: 'Phụ nữ 8/3', date: iso(nextYearFor(3, 8), 3, 8, 10, 0, 0) });
    list.push({ label: 'Xuân Hoa Anh Đào', date: iso(nextYearFor(3, 15), 3, 15, 10, 0, 0) });
    list.push({ label: '1/6 Thiếu nhi (Bong bóng)', date: iso(nextYearFor(6, 1), 6, 1, 14, 0, 0) });
    list.push({ label: '21/6 Hạ chí (Nắng rực)', date: iso(nextYearFor(6, 21), 6, 21, 13, 0, 0) });
    list.push({ label: 'Hạ Ban đêm (Đom đóm)', date: iso(nextYearFor(6, 15), 6, 15, 20, 30, 0) });
    list.push({ label: 'Quốc khánh 2/9', date: iso(nextYearFor(9, 2), 9, 2, 10, 0, 0) });
    if (tet) {
      var tt = null;
      for (var ty = tet.year; ty <= tet.year + 1 && !tt; ty++) {
        var cand = lunarToSolarVN(ty, 8, 15, false);
        if (cand && toUtcDayIndex(cand.y, cand.m, cand.d) >= toUtcDayIndex(t.y, t.m, t.d)) tt = cand;
      }
      if (tt) list.push({ label: 'Trung Thu 15/8 Âm', date: iso(tt.y, tt.m, tt.d, 20, 0, 0) });
    }
    list.push({ label: 'Phụ nữ VN 20/10', date: iso(nextYearFor(10, 20), 10, 20, 10, 0, 0) });
    list.push({ label: 'Halloween 31/10', date: iso(nextYearFor(10, 31), 10, 31, 19, 30, 0) });
    list.push({ label: 'Nhà giáo 20/11', date: iso(nextYearFor(11, 20), 11, 20, 10, 0, 0) });
    list.push({ label: 'Đêm Đông (Sao & Cực quang)', date: iso(nextYearFor(12, 10), 12, 10, 21, 0, 0) });
    list.push({ label: 'Giáng sinh 24/12', date: iso(nextYearFor(12, 24), 12, 24, 20, 0, 0) });
    list.push({ label: 'Đêm 31/12 (23:59:48)', date: iso(nextYearFor(12, 31), 12, 31, 23, 59, 48) });
    list.push({ label: 'Đông tháng 1 (Ấm áp)', date: iso(nextYearFor(1, 15), 1, 15, 15, 0, 0) });

    var bd = store.settings.birthday;
    if (bd && bd.month && bd.day) {
      var bdDay = bd.day;
      var by = nextYearFor(bd.month, bd.day);
      if (bd.month === 2 && bdDay === 29 && !isLeapYear(by)) bdDay = 28;
      list.push({ label: 'Sinh nhật của bạn', date: iso(by, bd.month, bdDay, 9, 0, 0) });
    }
    return list;
  }

  /* ==========================================================================
     PHẦN 2: LƯU TRỮ DỮ LIỆU CÓ PHIÊN BẢN (TRY/CATCH, CHỈ LƯU JSON)
     ========================================================================== */
  function createDefaultStore() {
    return {
      version: DATA_VERSION,
      settings: {
        enabled: true,
        manualSeason: 'auto',
        themeMode: 'overlay',
        artMode: 'auto',
        showBranch: true,
        showCornerWidget: true,
        cornerCollapsed: false,
        surprises: true,
        lowPower: prefersReducedMotion(),
        birthday: { month: 0, day: 0, name: '' }
      },
      keepsakes: {
        spring: {
          treeType: 'mai',
          potStyle: 'gold',
          ornaments: ['lixi', 'lantern'],
          coupletIdx: 0
        },
        summer: {
          drinkType: 'matcha',
          toppings: ['ice', 'umbrella'],
          sipsLeft: 5,
          lastDrinkDate: '',
          fireflies: 0,
          lastJarDate: ''
        },
        autumn: {
          lanternShape: 'star',
          lanternColor: '#E53935',
          pattern: 'stars',
          lit: true,
          teaType: 'tea',
          teaSips: 0
        },
        winter: {
          buildMode: 'snowman',
          hat: 'beanie',
          scarf: '#E11D48',
          nose: 'carrot',
          ornaments: ['bauble', 'star'],
          lightsOn: true
        }
      },
      pinnedKeepsake: null,
      rareSeen: {
        goat: 0,
        luckycat: 0,
        whale: 0,
        fox: 0,
        jaderabbit: 0,
        owl: 0
      },
      rarePity: 0,
      lastRareParadeIndex: -10,
      lastLateNightDate: '',
      extra: {
        surprises: { meteor: 0, rainbow: 0, swallow: 0, kite: 0, aurora: 0, lantern: 0, special: 0, birthday: 0, combo: 0, daily: 0 },
        streak: { count: 0, best: 0, lastDate: '', badges: [] },
        once: { special: '', birthday: '', daily: '' }
      }
    };
  }

  function safeLoadStore() {
    var def = createDefaultStore();
    try {
      var raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return def;
      var out = createDefaultStore();
      if (parsed.settings && typeof parsed.settings === 'object') {
        out.settings.enabled = parsed.settings.enabled !== false;
        if (['auto', 'spring', 'summer', 'autumn', 'winter'].indexOf(parsed.settings.manualSeason) !== -1) {
          out.settings.manualSeason = parsed.settings.manualSeason;
        }
        if (['overlay', 'full'].indexOf(parsed.settings.themeMode) !== -1) {
          out.settings.themeMode = parsed.settings.themeMode;
        }
        if (['auto', 'handdrawn', 'pixel'].indexOf(parsed.settings.artMode) !== -1) {
          out.settings.artMode = parsed.settings.artMode;
        }
        out.settings.showBranch = parsed.settings.showBranch !== false;
        out.settings.showCornerWidget = parsed.settings.showCornerWidget !== false;
        out.settings.cornerCollapsed = Boolean(parsed.settings.cornerCollapsed);
        out.settings.surprises = parsed.settings.surprises !== false;
        if (typeof parsed.settings.lowPower === 'boolean') out.settings.lowPower = parsed.settings.lowPower;
        var pb = parsed.settings.birthday;
        if (pb && typeof pb === 'object') {
          var pbm = Math.floor(Number(pb.month));
          var pbd = Math.floor(Number(pb.day));
          if (pbm >= 1 && pbm <= 12 && pbd >= 1 && pbd <= 31) {
            out.settings.birthday = {
              month: pbm, day: pbd,
              name: typeof pb.name === 'string' ? pb.name.replace(/[\u0000-\u001F<>]/g, '').slice(0, 24) : ''
            };
          }
        }
      }
      if (parsed.keepsakes && typeof parsed.keepsakes === 'object') {
        ['spring', 'summer', 'autumn', 'winter'].forEach(function (k) {
          if (parsed.keepsakes[k] && typeof parsed.keepsakes[k] === 'object') {
            Object.keys(out.keepsakes[k]).forEach(function (prop) {
              if (typeof parsed.keepsakes[k][prop] !== 'undefined') {
                out.keepsakes[k][prop] = parsed.keepsakes[k][prop];
              }
            });
          }
        });
      }
      if (['spring', 'summer', 'autumn', 'winter'].indexOf(parsed.pinnedKeepsake) !== -1) {
        out.pinnedKeepsake = parsed.pinnedKeepsake;
      }
      if (parsed.rareSeen && typeof parsed.rareSeen === 'object') {
        Object.keys(out.rareSeen).forEach(function (rk) {
          var v = Number(parsed.rareSeen[rk]);
          out.rareSeen[rk] = isNaN(v) || v < 0 ? 0 : Math.floor(v);
        });
      }
      out.rarePity = Math.max(0, Math.floor(Number(parsed.rarePity) || 0));
      out.lastRareParadeIndex = Number(parsed.lastRareParadeIndex);
      if (isNaN(out.lastRareParadeIndex)) out.lastRareParadeIndex = -10;
      out.lastLateNightDate = typeof parsed.lastLateNightDate === 'string' ? parsed.lastLateNightDate : '';
      if (parsed.extra && typeof parsed.extra === 'object') {
        var pe = parsed.extra;
        var dateRe = /^\d{4}-\d{2}-\d{2}$/;
        if (pe.surprises && typeof pe.surprises === 'object') {
          Object.keys(out.extra.surprises).forEach(function (sk) {
            var sv = Number(pe.surprises[sk]);
            out.extra.surprises[sk] = isNaN(sv) || sv < 0 ? 0 : Math.floor(sv);
          });
        }
        if (pe.streak && typeof pe.streak === 'object') {
          out.extra.streak.count = Math.max(0, Math.floor(Number(pe.streak.count) || 0));
          out.extra.streak.best = Math.max(out.extra.streak.count, Math.floor(Number(pe.streak.best) || 0));
          out.extra.streak.lastDate = dateRe.test(String(pe.streak.lastDate)) ? pe.streak.lastDate : '';
          out.extra.streak.badges = Array.isArray(pe.streak.badges)
            ? pe.streak.badges.map(function (b) { return Math.floor(Number(b)) || 0; }).filter(function (b) { return b > 0; }).slice(0, 12)
            : [];
        }
        if (pe.once && typeof pe.once === 'object') {
          ['special', 'birthday', 'daily'].forEach(function (ok) {
            if (dateRe.test(String(pe.once[ok]))) out.extra.once[ok] = pe.once[ok];
          });
        }
      }
      return out;
    } catch (e) {
      return def;
    }
  }

  var store = safeLoadStore();
  // Bắt buộc MẶC ĐỊNH TẮT âm thanh mỗi khi mở app mới
  var soundEnabled = false;

  function safeSaveStore() {
    try {
      if (window.localStorage) {
        store.version = DATA_VERSION;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      }
    } catch (e) {}
  }

  /* ==========================================================================
     PHẦN 3: DỮ LIỆU MÙA, NGÀY LỄ, CÂU CHÚC & BỐI CẢNH THỜI GIAN
     ========================================================================== */
  var SEASON_LABELS = {
    spring: 'Mùa Xuân',
    summer: 'Mùa Hạ',
    autumn: 'Mùa Thu',
    winter: 'Mùa Đông'
  };

  var COUPLETS = [
    { id: 0, left: 'An khang thịnh vượng', right: 'Vạn sự như ý' },
    { id: 1, left: 'Tấn tài tấn lộc', right: 'Bình an trọn năm' },
    { id: 2, left: 'Học hành tấn tới', right: 'Thi cử đỗ cao' },
    { id: 3, left: 'Phát tài phát lộc', right: 'Tâm an trí sáng' }
  ];

  var TET_WISHES = [
    'Chúc mừng năm mới! Vạn sự hanh thông, học tập rực rỡ!',
    'Năm mới chúc bạn luôn vui vẻ, bình an và thật nhiều may mắn!',
    'Tiền vào như nước, deadline qua nhẹ tênh, sức khỏe dồi dào!',
    'An khang thịnh vượng - mọi dự định trong sổ tay đều thành hiện thực!',
    'Chúc một năm mới dịu dàng, rực rỡ và luôn tràn đầy năng lượng!'
  ];

  var SPECIAL_NEWYEAR_WISHES = [
    'Lì xì đầu năm {NAME} {Y}: Chúc bạn một năm rực rỡ như hoa mai nở rộ, bình an trong tâm và thắng lớn mọi mục tiêu!',
    'Khoảnh khắc sang năm mới {NAME}: Chúc mọi nỗ lực âm thầm của bạn trong năm nay đều nở hoa kết trái ngọt ngào!'
  ];

  var XMAS_WISHES = [
    'Giáng sinh an lành! Chúc bạn một mùa đông ấm áp bên những người thương.',
    'Quà nhỏ từ đoàn tuần lộc: Hãy tự thưởng cho mình một tách cacao nóng nha!',
    'Chúc mùa lễ hội ngập tràn ánh đèn vàng ấm và những điều bất ngờ dễ thương.',
    'Bình an, ấm áp và mọi kế hoạch cuối năm đều về đích thật trọn vẹn!'
  ];

  var OWL_QUOTES = [
    'Thư từ Cú Tuyết: Ngày lạnh đến mấy cũng luôn có một tách trà ấm dành cho bạn.',
    'Dù đi chậm một chút, bạn vẫn đang tiến về phía trước rất vững vàng.',
    'Hãy giữ ấm đôi tay và dịu dàng với chính mình trong những ngày cuối năm.',
    'Mỗi mùa đông đều âm thầm nuôi dưỡng những mầm xuân rực rỡ phía sau.'
  ];

  var RARE_CATALOG = [
    { id: 'goat',       season: 'spring', name: 'Dê Chibi Đinh Mùi',   desc: 'Đội mũ Tết gánh hai thỏi vàng mang lộc đầu năm.' },
    { id: 'luckycat',   season: 'spring', name: 'Mèo Thần Tài',        desc: 'Vẫy tay gọi mưa đồng xu và cánh hoa mai may mắn.' },
    { id: 'whale',      season: 'summer', name: 'Cá Voi Xanh Mây Trời',desc: 'Chậm rãi bơi giữa tầng mây mát lành ngày hè.' },
    { id: 'fox',        season: 'autumn', name: 'Cáo Chín Đuôi',       desc: 'Bộ lông cam cháy rực rỡ giữa làn gió mùa thu.' },
    { id: 'jaderabbit', season: 'autumn', name: 'Thỏ Ngọc Trung Thu',  desc: 'Ôm bánh nướng vàng ruộm xuất hiện dịp trăng rằm.' },
    { id: 'owl',        season: 'winter', name: 'Cú Tuyết Trắng',      desc: 'Vỗ cánh êm ru mang theo phong thư lời chúc ấm áp.' }
  ];

  /* --- v3.0: DỮ LIỆU SỰ KIỆN BẤT NGỜ, NGÀY LỄ ĐẶC BIỆT & QUẺ NGÀY --- */
  var SPECIAL_DAYS = [
    { m: 2,  d: 14, id: 'valentine', kind: 'heart',        title: 'Valentine Ngọt Ngào',         badge: 'NGÀY LỄ TÌNH YÊU',     wish: 'Valentine vui vẻ! Hãy dành một lời dịu dàng cho người bạn thương, và cả cho chính mình nữa.' },
    { m: 3,  d: 8,  id: 'women83',   kind: 'petal-sakura', title: 'Mùng 8 Tháng 3 Rực Rỡ',       badge: 'HOA CHO NGƯỜI THƯƠNG', wish: 'Chúc mừng Quốc tế Phụ nữ 8/3! Mong mọi người phụ nữ quanh bạn luôn được yêu thương và tỏa sáng.' },
    { m: 9,  d: 2,  id: 'national',  kind: 'firework',     title: 'Mừng Quốc Khánh 2/9',         badge: 'NGÀY LỄ ĐẤT NƯỚC',     wish: 'Chúc bạn một kỳ nghỉ lễ 2/9 thật thong thả, ấm áp bên gia đình và bạn bè.' },
    { m: 10, d: 20, id: 'women2010', kind: 'petal-sakura', title: 'Ngày Phụ Nữ Việt Nam 20/10',  badge: 'LỜI CHÚC DỊU DÀNG',    wish: 'Chúc mừng ngày 20/10! Mong một ngày thật nhẹ nhàng, có hoa, có nụ cười và những điều dễ thương.' },
    { m: 11, d: 20, id: 'teacher',   kind: 'petal-mai',    title: 'Tri Ân Ngày Nhà Giáo 20/11',  badge: 'TRI ÂN THẦY CÔ',       wish: 'Chúc mừng ngày Nhà giáo Việt Nam! Cảm ơn những người thầy đã âm thầm thắp sáng con đường của chúng ta.' }
  ];

  var BIRTHDAY_WISHES = [
    'Thêm một vòng quay quanh Mặt Trời, thêm một năm rực rỡ hơn. Chúc mừng sinh nhật!',
    'Chúc bạn tuổi mới thật nhiều niềm vui, sức khỏe dồi dào và những điều bất ngờ dễ thương!',
    'Ước gì mọi điều bạn thầm mong đều nở hoa trong năm tuổi mới. Sinh nhật thật vui nhé!',
    'Hôm nay là ngày của bạn: ăn bánh thật ngon, cười thật to và tự thưởng cho mình thật nhiều!'
  ];

  var METEOR_WISHES = [
    'Bạn vừa bắt được một vệt sao băng! Hãy thầm ước điều bạn mong nhất, vũ trụ đang lắng nghe.',
    'Sao băng vụt qua rất nhanh, nhưng điều ước của bạn thì ở lại rất lâu. Chúc điều ước thành sự thật!',
    'Một điều ước nhỏ đã được gửi đi. Mong những dự định bạn đang ấp ủ sẽ sớm đến đúng lúc.',
    'Bạn có đôi mắt tinh thật đấy! Sao băng gửi lời chúc: cứ tin vào con đường mình đang đi.',
    'Điều ước đã được ghi nhận. Giờ chỉ cần nhẹ nhàng làm tiếp phần việc của mình thôi.'
  ];

  var RAINBOW_WISHES = [
    'Sau cơn mưa rào là cầu vồng! Mọi cơn mưa trong ngày hôm nay rồi cũng sẽ qua và để lại bầu trời trong.',
    'Bảy sắc cầu vồng chúc bạn một mùa hè tươi mát và thật nhiều điều đáng yêu.',
    'Cầu vồng chỉ hiện ra khi có cả nắng lẫn mưa. Cả hai đều cần để ngày của bạn thêm rực rỡ.'
  ];

  var SWALLOW_WISHES = [
    'Đàn én báo xuân về! Mong một mùa mới nhẹ nhàng, nhiều hoa và nhiều tin vui.',
    'Én bay là xuân sang. Chúc bạn có thêm những khởi đầu mới thật dễ chịu.',
    'Những cánh én nhỏ mang theo một lời chúc: hãy bay nhẹ như chính bạn muốn.'
  ];

  var KITE_WISHES = [
    'Diều no gió bay cao! Chúc những dự định của bạn cũng lên cao như vậy.',
    'Gió thu chạm vào cánh diều, nhắc bạn rằng đôi khi chỉ cần buông tay một chút để bay xa hơn.',
    'Cánh diều giấy mang lời chúc: một mùa thu êm đềm, nhiều trà ấm và nhiều niềm vui nhỏ.'
  ];

  var AURORA_WISHES = [
    'Cực quang hiếm hoi hiện ra vì bạn đang ở đúng đêm Đông này. Mong bạn luôn thấy điều kỳ diệu quanh mình.',
    'Những dải sáng xanh tím nhảy múa trên cao. Chúc bạn một đêm Đông bình yên và những giấc mơ đẹp.',
    'Có những điều đẹp chỉ hiện ra với người chịu ngẩng đầu lên. Cảm ơn bạn đã nhìn thấy nó!'
  ];

  var LANTERN_WISHES = [
    'Đèn trời mang điều ước bay lên cùng trăng rằm. Chúc bạn một tháng mới đủ đầy bình an.',
    'Ánh đèn ấm bay chầm chậm giữa bầu trời đêm. Mong những lo lắng của bạn nhẹ đi theo.',
    'Đêm trăng này, mọi lời thầm ước đều được gió nhẹ nhàng mang đi. Chúc bạn an yên.',
    'Một ngọn đèn nhỏ cũng đủ sáng cả một góc trời. Chúc bạn luôn giữ được ngọn đèn ấy.'
  ];

  var COMBO_TEXT = {
    spring: 'Bùng nổ mùa Xuân! Hoa rơi như mưa luôn!',
    summer: 'Bùng nổ mùa Hạ! Mát lạnh sảng khoái!',
    autumn: 'Bùng nổ mùa Thu! Bão lá vàng đây!',
    winter: 'Bùng nổ mùa Đông! Bão tuyết nhỏ xinh!'
  };

  var FORTUNES = {
    spring: [
      'Hôm nay hợp bắt đầu điều mới, cứ bước thật nhẹ nhàng.',
      'Một tin vui nhỏ đang trên đường tìm đến bạn.',
      'Việc dang dở hôm nay sẽ trơn tru hơn bạn nghĩ.',
      'Nghe lại một câu chuyện cũ, lòng sẽ thấy ấm áp.'
    ],
    summer: [
      'Giữ đầu óc mát lành, việc khó cũng hóa nhẹ.',
      'Uống đủ nước, năng lượng sẽ theo bạn cả ngày.',
      'Một cuộc trò chuyện ngắn sẽ gỡ được nút thắt lớn.',
      'Hôm nay hợp ra ngoài hít thở, ý tưởng hay sẽ tìm đến.'
    ],
    autumn: [
      'Chậm lại một chút, bạn sẽ thấy rõ điều quan trọng.',
      'Thành quả âm thầm của bạn sắp được ghi nhận.',
      'Dọn lại một góc nhỏ, tâm trí cũng sáng ra.',
      'Một tách trà ấm là đủ cho một ngày tròn đầy.'
    ],
    winter: [
      'Giữ ấm và giữ nhịp, bạn đang đi rất vững.',
      'Việc kiên nhẫn hôm nay sẽ nở hoa vào mùa sau.',
      'Hãy cho phép mình nghỉ ngơi mà không áy náy.',
      'Một điều ấm áp bất ngờ đang chờ ở cuối ngày.'
    ]
  };

  var LUCKY_COLORS = [
    { n: 'Đỏ son', c: '#E53935' },
    { n: 'Vàng nắng', c: '#FACC15' },
    { n: 'Xanh ngọc', c: '#14B8A6' },
    { n: 'Hồng đào', c: '#EC4899' },
    { n: 'Xanh trời', c: '#38BDF8' },
    { n: 'Tím oải hương', c: '#A78BFA' },
    { n: 'Cam hổ phách', c: '#F59E0B' },
    { n: 'Xanh lá non', c: '#4ADE80' }
  ];

  var SURPRISE_CATALOG = [
    { id: 'meteor',   name: 'Sao Băng Điều Ước',     hint: 'Ban đêm, chạm nhanh khi vệt sáng vụt qua' },
    { id: 'rainbow',  name: 'Mưa Rào & Cầu Vồng',    hint: 'Mùa Hạ ban ngày, chờ sau cơn mưa' },
    { id: 'swallow',  name: 'Đàn Én Báo Xuân',       hint: 'Mùa Xuân ban ngày, hãy ngước nhìn trời' },
    { id: 'kite',     name: 'Diều Giấy Mùa Thu',     hint: 'Mùa Thu ban ngày, có gió là diều bay' },
    { id: 'aurora',   name: 'Cực Quang Mùa Đông',    hint: 'Đêm Đông trời quang, rất hiếm gặp' },
    { id: 'lantern',  name: 'Đèn Trời Đêm Rằm',      hint: 'Đêm Mùng 1 hoặc Rằm Âm lịch' },
    { id: 'special',  name: 'Quà Ngày Lễ Đặc Biệt',  hint: 'Valentine, 8/3, 2/9, 20/10, 20/11' },
    { id: 'birthday', name: 'Tiệc Sinh Nhật',        hint: 'Đặt ngày sinh nhật của bạn ở tab Bất Ngờ' },
    { id: 'combo',    name: 'Bùng Nổ Mùa',           hint: 'Thử nhấn giữ vật phẩm góc màn hình' },
    { id: 'daily',    name: 'Quà Bí Ẩn Mỗi Ngày',    hint: 'Ở lại app một lúc mỗi ngày' }
  ];


  function getSeasonContext(now) {
    var y = now.year;
    var m = now.month;
    var d = now.day;
    var h = now.hour;
    var mi = now.minute;
    var se = now.second;
    var lu = now.lunar;

    var isPreTet = (lu.month === 12 && lu.day >= 23);
    var isTetDays = (lu.month === 1 && lu.day >= 1 && lu.day <= 5);
    var isTetWindow = isPreTet || isTetDays;
    var isNewYearDay = (m === 1 && d === 1);
    var isGiaoThua = (lu.month === 12 && lu.day === lu.monthDays);
    var isMung1Midnight = (lu.month === 1 && lu.day === 1 && h === 0 && mi < 30);
    var isSolarNYE = (m === 12 && d === 31);

    var isChildrensDay = (m === 6 && d === 1);
    var isSummerSolstice = (m === 6 && d === 21);
    var isTrungThuWeek = (lu.month === 8 && lu.day >= 10 && lu.day <= 16);
    var isTrungThuDay = (lu.month === 8 && lu.day === 15);
    var isHalloween = (m === 10 && d >= 29 && d <= 31);
    var isChristmas = (m === 12 && (d === 24 || d === 25));

    var autoSeason = 'winter';
    if (isTetWindow || isNewYearDay || (m >= 2 && m <= 4)) {
      autoSeason = 'spring';
    } else if (m >= 5 && m <= 7) {
      autoSeason = 'summer';
    } else if (m >= 8 && m <= 10) {
      autoSeason = 'autumn';
    } else {
      autoSeason = 'winter';
    }

    var activeSeason = store.settings.manualSeason === 'auto' ? autoSeason : store.settings.manualSeason;

    var giaoThuaPhase = 'none';
    if (activeSeason === 'spring' && isGiaoThua) {
      if (h >= 6 && h < 12) giaoThuaPhase = 'morning';
      else if (h >= 12 && h < 17) giaoThuaPhase = 'afternoon';
      else if (h >= 17 && h < 20) giaoThuaPhase = 'sunset';
      else if (h >= 20) giaoThuaPhase = 'night';
    }

    var countdownSec = -1;
    var countdownTitle = '';
    if ((isGiaoThua && activeSeason === 'spring') || (isSolarNYE && activeSeason === 'winter')) {
      if (h === 23 && mi === 59 && se >= 50) {
        countdownSec = 60 - se;
        countdownTitle = isGiaoThua ? ('Giao thừa ' + getLunarYearName(lu.year + 1)) : ('Chào năm ' + (y + 1));
      }
    }

    var springTreeMode = isTetWindow ? 'tet' : 'sakura';
    var isSummerNight = (activeSeason === 'summer' && (h >= 18 || h < 5));
    var isPostChristmasWinter = (activeSeason === 'winter' && m === 1 && !isNewYearDay && !isTetWindow);

    var isLateNightHour = (h === 0 && mi >= 30) || (h >= 1 && h < 4);
    var isExcludedLateNight = isGiaoThua || (lu.month === 1 && lu.day === 1) || isSolarNYE || isNewYearDay;

    return {
      season: activeSeason,
      autoSeason: autoSeason,
      isPreTet: isPreTet,
      isTetDays: isTetDays,
      isTetWindow: isTetWindow,
      isNewYearDay: isNewYearDay,
      isGiaoThua: isGiaoThua,
      giaoThuaPhase: giaoThuaPhase,
      isMung1Midnight: isMung1Midnight,
      isSolarNYE: isSolarNYE,
      countdownSec: countdownSec,
      countdownTitle: countdownTitle,
      springTreeMode: springTreeMode,
      isChildrensDay: isChildrensDay,
      isSummerSolstice: isSummerSolstice,
      isSummerNight: isSummerNight,
      isTrungThuWeek: isTrungThuWeek,
      isTrungThuDay: isTrungThuDay,
      isHalloween: isHalloween,
      isChristmas: isChristmas,
      isPostChristmasWinter: isPostChristmasWinter,
      canShowLateNight: isLateNightHour && !isExcludedLateNight,
      isNight: (h >= 18 || h < 5),
      isDay: (h >= 6 && h < 18),
      isRamNight: ((h >= 18 || h < 5) && (lu.day === 15 || lu.day === 1))
    };
  }

  /* ==========================================================================
     PHẦN 4: TỔNG HỢP ÂM THANH WEB AUDIO API (KHÔNG FILE MP3, MẶC ĐỊNH TẮT)
     ========================================================================== */
  var audioCtx = null;

  function ensureAudioCtx() {
    if (!soundEnabled) return null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playSeasonalAudio(kind) {
    var ac = ensureAudioCtx();
    if (!ac) return;
    try {
      var now = ac.currentTime;
      var note = function (freq, delay, dur, type, vol, slideTo) {
        var osc = ac.createOscillator();
        var g = ac.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        if (slideTo) {
          osc.frequency.exponentialRampToValueAtTime(slideTo, now + delay + dur);
        }
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(vol || 0.05, now + delay + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };

      var noiseBurst = function (delay, dur, filterFreq, vol, qVal) {
        var len = Math.max(1, Math.floor(ac.sampleRate * dur));
        var buf = ac.createBuffer(1, len, ac.sampleRate);
        var data = buf.getChannelData(0);
        for (var i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1);
        }
        var src = ac.createBufferSource();
        src.buffer = buf;
        var flt = ac.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.setValueAtTime(filterFreq || 1200, now + delay);
        flt.Q.setValueAtTime(qVal || 1.2, now + delay);
        var g = ac.createGain();
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(vol || 0.04, now + delay + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        src.connect(flt);
        flt.connect(g);
        g.connect(ac.destination);
        src.start(now + delay);
      };

      if (kind === 'spring-wind') {
        // Nốt piano trong trẻo + tiếng chim xa nhẹ
        note(523.25, 0.00, 0.45, 'sine', 0.045);
        note(659.25, 0.14, 0.50, 'sine', 0.04);
        note(783.99, 0.28, 0.65, 'triangle', 0.035);
        note(1880, 0.52, 0.10, 'sine', 0.018, 2450);
        note(2200, 0.66, 0.12, 'sine', 0.015, 1950);
      } else if (kind === 'summer-wind') {
        // Chuông gió thủy tinh leng keng + sóng biển xa thật nhỏ
        note(1567.98, 0.00, 0.55, 'sine', 0.032);
        note(2093.00, 0.09, 0.60, 'sine', 0.028);
        note(2637.02, 0.20, 0.70, 'sine', 0.022);
        noiseBurst(0.05, 0.85, 520, 0.018, 0.7);
      } else if (kind === 'ice-clink') {
        note(1760, 0.00, 0.14, 'sine', 0.045, 1920);
        note(2349, 0.07, 0.18, 'triangle', 0.035);
      } else if (kind === 'firefly-catch') {
        note(880, 0.00, 0.18, 'sine', 0.04, 1320);
        note(1320, 0.10, 0.28, 'sine', 0.035);
      } else if (kind === 'autumn-wind') {
        // Lá khô xào xạc + nốt guitar acoustic trầm ấm
        noiseBurst(0.00, 0.55, 1650, 0.022, 1.6);
        note(220.00, 0.12, 0.65, 'triangle', 0.05);
        note(277.18, 0.28, 0.65, 'triangle', 0.04);
        note(329.63, 0.44, 0.75, 'triangle', 0.038);
      } else if (kind === 'winter-wind') {
        // Hộp nhạc (music box) trong veo + tiếng củi lách tách nhỏ
        note(1046.5, 0.00, 0.55, 'sine', 0.035);
        note(1318.5, 0.18, 0.55, 'sine', 0.03);
        note(1568.0, 0.36, 0.70, 'sine', 0.028);
        noiseBurst(0.10, 0.06, 2600, 0.018, 3.0);
        noiseBurst(0.28, 0.05, 3100, 0.014, 3.2);
      } else if (kind === 'countdown-tick') {
        note(880, 0.00, 0.08, 'sine', 0.04, 1180);
      } else if (kind === 'firework-launch') {
        note(320, 0.00, 0.32, 'sine', 0.022, 1280);
      } else if (kind === 'firework') {
        note(220, 0.00, 0.18, 'triangle', 0.055, 82);
        noiseBurst(0.02, 0.42, 950, 0.065, 0.8);
        noiseBurst(0.14, 0.28, 2600, 0.04, 1.7);
      } else if (kind === 'drum' || kind === 'parade-tap') {
        note(165, 0.00, 0.16, 'triangle', 0.075, 78);
        note(587.33, 0.06, 0.14, 'sine', 0.04, 880);
      } else if (kind === 'crab-snap') {
        noiseBurst(0.00, 0.04, 2400, 0.05, 4.0);
        noiseBurst(0.09, 0.04, 2800, 0.05, 4.0);
      } else if (kind === 'reward') {
        note(523.25, 0.00, 0.15, 'triangle', 0.05);
        note(659.25, 0.10, 0.15, 'triangle', 0.05);
        note(783.99, 0.20, 0.18, 'triangle', 0.055);
        note(1046.5, 0.30, 0.35, 'sine', 0.055);
      } else if (kind === 'meteor') {
        // v3.0: Vệt sao băng vút qua + lấp lánh
        note(2600, 0.00, 0.45, 'sine', 0.022, 780);
        note(3300, 0.18, 0.30, 'sine', 0.014, 1500);
      } else if (kind === 'rain') {
        noiseBurst(0.00, 1.1, 3200, 0.020, 0.6);
        noiseBurst(0.90, 1.1, 2800, 0.016, 0.6);
      } else if (kind === 'chime') {
        note(1318.5, 0.00, 0.40, 'sine', 0.035);
        note(1760.0, 0.12, 0.40, 'sine', 0.030);
        note(2093.0, 0.26, 0.60, 'sine', 0.028);
      } else if (kind === 'tada') {
        note(523.25, 0.00, 0.12, 'triangle', 0.050);
        note(659.25, 0.09, 0.12, 'triangle', 0.050);
        note(783.99, 0.18, 0.12, 'triangle', 0.055);
        note(1046.5, 0.27, 0.50, 'sine', 0.060);
        noiseBurst(0.27, 0.30, 4200, 0.030, 1.2);
      } else {
        note(660, 0.00, 0.09, 'sine', 0.035, 880);
      }
    } catch (e) {}
  }

  /* ==========================================================================
     PHẦN 5: ICON SVG NỘI BỘ (KHÔNG EMOJI) & LỚP ĐỒNG BỘ THEME / ART STYLE
     ========================================================================== */
  function svgIcon(name, size) {
    var s = size || 16;
    var p = {
      spring: '<circle cx="12" cy="7.5" r="3" fill="#FF9EBB" stroke="currentColor" stroke-width="1.5"/><circle cx="16.2" cy="10.6" r="3" fill="#FFB5CC" stroke="currentColor" stroke-width="1.5"/><circle cx="14.6" cy="15.5" r="3" fill="#FF9EBB" stroke="currentColor" stroke-width="1.5"/><circle cx="9.4" cy="15.5" r="3" fill="#FFB5CC" stroke="currentColor" stroke-width="1.5"/><circle cx="7.8" cy="10.6" r="3" fill="#FF9EBB" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="2.2" fill="#FDE047" stroke="currentColor" stroke-width="1.2"/>',
      summer: '<circle cx="12" cy="12" r="4.5" fill="#FACC15" stroke="currentColor" stroke-width="1.6"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
      autumn: '<path d="M12 3l2 4.2 4.2-1.2-2.2 4.3 3.5 2.2-4.6 1.5.7 3.2-3.6-1.6-3.6 1.6.7-3.2-4.6-1.5 3.5-2.2-2.2-4.3 4.2 1.2z" fill="#EA580C" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 15.5V21" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
      winter: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.8L12 7l2.5-2.2M9.5 19.2L12 17l2.5 2.2M5 10l2.5.8-.5 2.7M19 10l-2.5.8.5 2.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
      soundOn: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M15.5 8.5a4.5 4.5 0 0 1 0 7M18 6a8 8 0 0 1 0 12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/>',
      soundOff: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M15.5 9l5 6M20.5 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
      pin: '<path d="M14.5 4.5l5 5-2 2-2-.5-3.5 3.5.5 3-1.5 1.5-3.5-3.5-3 3-.5-.5 3-3L4.5 11.5 6 10l3 .5 3.5-3.5-.5-2z" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
      clock: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
      sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="#FACC15" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>',
      chevRight: '<path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
      chevLeft: '<path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>'
    };
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" style="display:inline-block;vertical-align:middle;flex-shrink:0;">' + (p[name] || p.sparkle) + '</svg>';
  }

  function getArtStyle() {
    if (store.settings.artMode === 'pixel') return 'pixel';
    if (store.settings.artMode === 'handdrawn') return 'handdrawn';
    return document.documentElement.classList.contains('px-mode') ? 'pixel' : 'handdrawn';
  }

  var darkCache = { ts: 0, val: false };
  function isDarkHostTheme() {
    var tNow = Date.now();
    if (tNow - darkCache.ts < 350) return darkCache.val;
    darkCache.val = computeDarkHostTheme();
    darkCache.ts = tNow;
    return darkCache.val;
  }

  function computeDarkHostTheme() {
    var dt = (document.documentElement.getAttribute('data-theme') || (document.body && document.body.getAttribute('data-theme')) || '').toLowerCase();
    if (dt === 'electric-tundra' || dt === 'ink-cream' || dt.indexOf('dark') !== -1 || dt.indexOf('night') !== -1) {
      return true;
    }
    try {
      var bg = window.getComputedStyle(document.body).backgroundColor;
      var m = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) {
        var r = parseInt(m[1], 10);
        var g = parseInt(m[2], 10);
        var b = parseInt(m[3], 10);
        var lum = (0.299 * r + 0.587 * g + 0.114 * b);
        return lum < 128;
      }
    } catch (e) {}
    return false;
  }

  // Tạo lớp hạt giấy cũ cho Mùa Thu hoàn toàn bằng Offscreen Canvas (không dùng ảnh ngoài)
  function buildPaperGrainDataUrl() {
    try {
      var c = document.createElement('canvas');
      c.width = 72;
      c.height = 72;
      var g = c.getContext('2d');
      var img = g.createImageData(72, 72);
      var d = img.data;
      for (var i = 0; i < d.length; i += 4) {
        var v = (Math.random() > 0.5) ? 95 : 185;
        d[i] = v;
        d[i + 1] = Math.max(0, v - 18);
        d[i + 2] = Math.max(0, v - 40);
        d[i + 3] = Math.floor(Math.random() * 14);
      }
      g.putImageData(img, 0, 0);
      return c.toDataURL('image/png');
    } catch (e) {
      return '';
    }
  }

  // Tạo viền tuyết đọng cong tự nhiên (SVG inline) cho Mùa Đông
  var SNOW_CAP_SVG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 16" preserveAspectRatio="none">' +
    '<path d="M0,0 L240,0 L240,7 C222,12 208,5 190,10 C172,15 154,6 135,11 C116,15 100,6 82,11 C64,15 44,5 24,10 C12,13 5,9 0,8 Z" fill="#FFFFFF" fill-opacity="0.92"/>' +
    '<path d="M0,8 C5,9 12,13 24,10 C44,5 64,15 82,11 C100,6 116,15 135,11 C154,6 172,15 190,10 C208,5 222,12 240,7" fill="none" stroke="#BAE6FD" stroke-width="1.4"/>' +
    '</svg>'
  );

  function injectStyles() {
    if (document.getElementById('sd-seasons-styles')) return;
    var grainUrl = buildPaperGrainDataUrl();
    var style = document.createElement('style');
    style.id = 'sd-seasons-styles';
    style.textContent = [
      /* Canvas nền toàn màn hình: pointer-events: none để không cản vuốt/chạm app */
      '#sdSeasonsCanvas {',
      '  position: fixed; inset: 0; width: 100%; height: 100%;',
      '  pointer-events: none; z-index: 35;',
      '}',
      'html.px-mode #sdSeasonsCanvas {',
      '  image-rendering: pixelated;',
      '  image-rendering: crisp-edges;',
      '}',
      '#sdSkyTint {',
      '  position: fixed; inset: 0; pointer-events: none; z-index: 1;',
      '  transition: background 1.2s ease, opacity 1.2s ease; opacity: 0;',
      '}',

      /* Nút Thần Thời Tiết trên Top Bar */
      '#sdWeatherBtn {',
      '  display: inline-flex; align-items: center; justify-content: center; gap: 4px;',
      '  height: 36px; padding: 0 10px; border-radius: 999px;',
      '  border: 2px solid var(--ink, #221A26); background: var(--surface-soft, #FFF2F8);',
      '  color: var(--ink, #221A26); font-family: var(--font-hand, sans-serif);',
      '  font-size: 12px; font-weight: 800; cursor: pointer;',
      '  box-shadow: 2px 2px 0px var(--shadow-color, #221A26);',
      '  white-space: nowrap; flex-shrink: 0;',
      '  transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.14s ease;',
      '}',
      '#sdWeatherBtn:active { transform: translate(1.5px, 1.5px) scale(0.96); box-shadow: none; }',
      'html.px-mode #sdWeatherBtn { border-radius: 0 !important; font-size: 16px !important; }',
      /* Mobile Top Bar: nút mùa thu gọn thành icon vuông gọn gàng, không đẩy tràn nút Loa & Cài đặt */
      '@media (max-width: 560px) {',
      '  .top-bar { gap: 5px !important; }',
      '  #sdWeatherBtn { width: 34px !important; height: 34px !important; padding: 0 !important; gap: 0 !important; }',
      '  #sdWeatherBtn span { display: none !important; }',
      '  #pxModeBtn { height: 34px !important; padding: 0 7px !important; font-size: 11px !important; }',
      '  html.px-mode #pxModeBtn { font-size: 14px !important; padding: 0 6px !important; }',
      '}',

      /* Chế độ HÒA QUYỆN (Overlay) — giữ màu gốc theme, chỉ thêm chất liệu từng mùa */
      'html[data-season="spring"].sd-enabled:not(.px-mode) .sketch-card,',
      'html[data-season="spring"].sd-enabled:not(.px-mode) .mascot-card,',
      'html[data-season="spring"].sd-enabled:not(.px-mode) .calendar-card {',
      '  border-radius: 20px !important;',
      '  box-shadow: 4px 5px 0px rgba(244, 143, 177, 0.42) !important;',
      '}',
      'html[data-season="spring"].sd-enabled .sketch-btn:active {',
      '  transform: scale(0.94) !important;',
      '  transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1) !important;',
      '}',

      /* Mùa Hạ: Glassmorphism mát lạnh + viền sáng mảnh (hỗ trợ Safari) */
      'html[data-season="summer"].sd-enabled .sketch-card,',
      'html[data-season="summer"].sd-enabled .mascot-card,',
      'html[data-season="summer"].sd-enabled .calendar-card {',
      '  backdrop-filter: blur(8px);',
      '  -webkit-backdrop-filter: blur(8px);',
      '  box-shadow: 0 6px 18px rgba(56, 189, 248, 0.16), inset 0 0 0 1px rgba(255, 255, 255, 0.65) !important;',
      '}',
      '.sd-ripple-ring {',
      '  position: fixed; width: 12px; height: 12px; margin: -6px 0 0 -6px;',
      '  border-radius: 50%; border: 2px solid rgba(56, 189, 248, 0.72);',
      '  pointer-events: none; z-index: 99992;',
      '  animation: sdRippleOut 0.55s ease-out forwards;',
      '}',
      '@keyframes sdRippleOut {',
      '  0% { transform: scale(0.6); opacity: 0.9; }',
      '  100% { transform: scale(4.2); opacity: 0; }',
      '}',

      /* Mùa Thu: Lớp nhiễu hạt giấy cũ nhẹ (2.5%) + bóng nâu ấm */
      'html[data-season="autumn"].sd-enabled .sketch-card,',
      'html[data-season="autumn"].sd-enabled .mascot-card,',
      'html[data-season="autumn"].sd-enabled .calendar-card {',
      (grainUrl ? '  background-image: url("' + grainUrl + '");' : ''),
      '  box-shadow: 3.5px 4px 0px rgba(146, 64, 14, 0.34) !important;',
      '}',

      /* Mùa Đông: Sương mờ viền + nút bấm chính tỏa ánh đèn vàng ấm #FCD34D + tuyết đọng cong trên thẻ */
      'html[data-season="winter"].sd-enabled .sketch-card,',
      'html[data-season="winter"].sd-enabled .mascot-card,',
      'html[data-season="winter"].sd-enabled .calendar-card {',
      '  position: relative;',
      '  backdrop-filter: blur(5px);',
      '  -webkit-backdrop-filter: blur(5px);',
      '  box-shadow: 0 4px 14px rgba(147, 197, 253, 0.25), inset 0 0 0 1.5px rgba(224, 242, 254, 0.72) !important;',
      '}',
      'html[data-season="winter"].sd-enabled .mascot-card::before,',
      'html[data-season="winter"].sd-enabled .calendar-card::before {',
      '  content: ""; position: absolute; top: -2px; left: 4px; right: 4px; height: 11px;',
      '  background-image: url("' + SNOW_CAP_SVG + '"); background-size: 100% 100%;',
      '  pointer-events: none; z-index: 2;',
      '}',
      'html[data-season="winter"].sd-enabled .sketch-btn.primary,',
      'html[data-season="winter"].sd-enabled .bottom-dock .sketch-btn {',
      '  box-shadow: 0 0 12px rgba(252, 211, 77, 0.52), 2.5px 2.5px 0px var(--shadow-color, #221A26) !important;',
      '  transition: transform 0.25s ease, box-shadow 0.25s ease !important;',
      '}',

      /* Chế độ TRỌN VẸN (Full Season) — Ghi đè CSS Variables theo từng mùa */
      'html[data-season-full="spring"] {',
      '  --bg: #FFF5F8; --surface: #FFFFFF; --surface-soft: #FFEBF2;',
      '  --ink: #3B1F2B; --ink-muted: #7C5264; --accent-1: #F472B6;',
      '  --accent-2: #FDE047; --accent-3: #FBCFE8; --shadow-color: #B85A7F;',
      '}',
      'html[data-season-full="summer"] {',
      '  --bg: #ECF9FF; --surface: rgba(255, 255, 255, 0.86); --surface-soft: #E0F5FE;',
      '  --ink: #0F354C; --ink-muted: #3F6C87; --accent-1: #0EA5E9;',
      '  --accent-2: #FDE047; --accent-3: #BAE6FD; --shadow-color: #0369A1;',
      '}',
      'html[data-season-full="autumn"] {',
      '  --bg: #FDF5EC; --surface: #FFFBF4; --surface-soft: #FBE9D7;',
      '  --ink: #3E2414; --ink-muted: #7D543B; --accent-1: #EA580C;',
      '  --accent-2: #F59E0B; --accent-3: #FED7AA; --shadow-color: #854D27;',
      '}',
      'html[data-season-full="winter"] {',
      '  --bg: #EFF6FF; --surface: rgba(255, 255, 255, 0.90); --surface-soft: #E0EEFF;',
      '  --ink: #172554; --ink-muted: #475569; --accent-1: #3B82F6;',
      '  --accent-2: #FCD34D; --accent-3: #DBEAFE; --shadow-color: #1E3A8A;',
      '}',

      /* Widget góc tương tác: gọn gàng trên mobile, nằm sát dưới mép phải & có nút thu gọn vào cạnh */
      '#sdCornerDock {',
      '  position: fixed; right: 8px; bottom: calc(84px + env(safe-area-inset-bottom));',
      '  z-index: 41; display: flex; flex-direction: column; align-items: flex-end; gap: 7px;',
      '  pointer-events: none; transition: transform 0.2s ease;',
      '}',
      '@media (min-width: 860px) { #sdCornerDock { right: 18px; bottom: 94px; } }',
      '.sd-corner-wrap { position: relative; pointer-events: auto; }',
      '.sd-corner-widget {',
      '  pointer-events: auto; position: relative; width: 64px; height: 68px;',
      '  background: rgba(255, 253, 248, 0.90);',
      '  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);',
      '  border: 2px solid var(--ink, #221A26); border-radius: 16px;',
      '  box-shadow: 2.5px 2.5px 0px var(--shadow-color, #221A26);',
      '  cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center;',
      '  padding: 2px; transition: transform 0.14s ease;',
      '}',
      '@media (max-width: 560px) {',
      '  .sd-corner-widget { width: 52px; height: 54px; border-radius: 13px; }',
      '  .sd-corner-widget canvas { width: 42px !important; height: 42px !important; }',
      '  .sd-corner-widget.sd-pinned { width: 44px; height: 46px; }',
      '  .sd-corner-widget.sd-pinned canvas { width: 34px !important; height: 34px !important; }',
      '}',
      '.sd-corner-widget:active { transform: scale(0.93); }',
      'html.px-mode .sd-corner-widget, html.px-mode .sd-corner-tag, html.px-mode .sd-corner-hide-btn, html.px-mode .sd-corner-tab-btn { border-radius: 0 !important; }',
      '.sd-corner-tag {',
      '  position: absolute; bottom: -7px; left: 50%; transform: translateX(-50%);',
      '  background: var(--accent-3, #FFF099); color: var(--ink, #221A26);',
      '  border: 1.4px solid var(--ink, #221A26); border-radius: 99px;',
      '  font-size: 8.8px; font-weight: 800; padding: 1px 5px; white-space: nowrap;',
      '  font-family: var(--font-body, sans-serif);',
      '}',
      '.sd-corner-hide-btn {',
      '  position: absolute; top: -7px; left: -7px; width: 20px; height: 20px;',
      '  border-radius: 99px; border: 1.6px solid var(--ink, #221A26);',
      '  background: var(--surface, #FFFFFF); color: var(--ink, #221A26);',
      '  display: inline-flex; align-items: center; justify-content: center;',
      '  padding: 0; cursor: pointer; z-index: 3;',
      '  box-shadow: 1.5px 1.5px 0px var(--shadow-color, #221A26);',
      '}',
      '.sd-corner-tab-btn {',
      '  pointer-events: auto; display: inline-flex; align-items: center; justify-content: center; gap: 2px;',
      '  height: 38px; padding: 0 5px 0 6px; margin-right: -8px;',
      '  background: rgba(255, 253, 248, 0.92); color: var(--ink, #221A26);',
      '  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);',
      '  border: 2px solid var(--ink, #221A26); border-right: none;',
      '  border-radius: 12px 0 0 12px; cursor: pointer;',
      '  box-shadow: -2px 2px 0px var(--shadow-color, #221A26);',
      '}',
      '.sd-corner-widget.sd-pinned { width: 50px; height: 54px; opacity: 0.94; }',

      /* Bảng đếm ngược 10 giây mini không che nội dung chính */
      '#sdCountdownPill {',
      '  position: fixed; top: calc(56px + env(safe-area-inset-top)); left: 50%;',
      '  transform: translateX(-50%); z-index: 65; display: none;',
      '  background: linear-gradient(135deg, #7F1D1D, #B91C1C); color: #FEF08A;',
      '  border: 2.5px solid #FACC15; border-radius: 999px; padding: 6px 18px;',
      '  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);',
      '  font-family: var(--font-hand, sans-serif); font-weight: 800;',
      '  align-items: center; gap: 10px; pointer-events: none;',
      '}',
      '#sdCountdownPill.show { display: inline-flex; }',
      '.sd-cd-num { font-size: 24px; line-height: 1; min-width: 28px; text-align: center; display: inline-block; }',
      '.sd-cd-pop { animation: sdCdPop 0.38s cubic-bezier(0.34, 1.56, 0.64, 1); }',
      '@keyframes sdCdPop { 0% { transform: scale(1.65); color: #FFFFFF; } 100% { transform: scale(1); color: #FEF08A; } }',
      '.sd-jar-pulse { animation: sdJarPulse 0.65s ease-out; }',
      '@keyframes sdJarPulse { 0% { box-shadow: 0 0 0 0 rgba(250, 204, 21, 0.85); transform: scale(1.09); } 100% { box-shadow: 0 0 22px 10px rgba(250, 204, 21, 0); transform: scale(1); } }',

      /* Bảng thoại bong bóng chúc Tết / phản ứng thú cưng */
      '#sdFloatingBubble {',
      '  position: fixed; z-index: 70; max-width: 240px; display: none;',
      '  background: #FFFDF7; color: #221A26; border: 2px solid #221A26;',
      '  border-radius: 14px; padding: 7px 11px; font-size: 12px; font-weight: 700;',
      '  line-height: 1.35; box-shadow: 3px 3px 0px #221A26; pointer-events: none;',
      '  font-family: var(--font-body, sans-serif);',
      '}',
      'html.px-mode #sdFloatingBubble { border-radius: 0 !important; }',

      /* Hộp chúc Tết / Quà Giáng sinh / Thư Cú Tuyết (nhẹ nhàng, bấm ra ngoài để đóng) */
      '#sdWishPopup {',
      '  position: fixed; inset: 0; background: rgba(18, 14, 28, 0.52);',
      '  backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px);',
      '  z-index: 10060; display: none; align-items: center; justify-content: center; padding: 16px;',
      '}',
      '#sdWishPopup.open { display: flex; }',
      '.sd-wish-card {',
      '  width: 100%; max-width: 340px; background: #FFFDF7; color: #221A26;',
      '  border: 3px solid #221A26; border-radius: 20px; padding: 18px 16px;',
      '  box-shadow: 5px 5px 0px #221A26; text-align: center;',
      '  font-family: var(--font-body, sans-serif);',
      '}',
      'html.px-mode .sd-wish-card { border-radius: 0 !important; }',

      /* Bảng điều khiển Thần Thời Tiết (Modal) */
      '#sdControlModal {',
      '  position: fixed; inset: 0; background: rgba(18, 14, 28, 0.58);',
      '  backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);',
      '  z-index: 10055; display: none; align-items: center; justify-content: center; padding: 10px;',
      '  color-scheme: light;',
      '}',
      '#sdControlModal.open { display: flex; }',
      '.sd-modal-box, .sd-modal-box * { box-sizing: border-box; }',
      '.sd-modal-box {',
      '  width: 100%; max-width: min(520px, calc(100vw - 20px));',
      '  max-height: 88vh; max-height: 88dvh; overflow-y: auto; overflow-x: hidden;',
      '  -webkit-overflow-scrolling: touch;',
      '  background: #FFFDF7; color: #221A26; border: 3px solid #221A26;',
      '  border-radius: 22px; box-shadow: 6px 6px 0px #221A26; padding: 14px;',
      '  font-family: var(--font-body, system-ui, sans-serif);',
      '}',
      'html.px-mode .sd-modal-box { border-radius: 0 !important; }',
      '.sd-m-head {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 8px;',
      '  padding-bottom: 9px; margin-bottom: 10px; border-bottom: 2px dashed #221A26;',
      '}',
      '.sd-m-title { margin: 0; font-size: 17px; font-weight: 800; display: flex; align-items: center; gap: 6px; }',
      '.sd-m-close {',
      '  width: 32px; height: 32px; border-radius: 10px; border: 2px solid #221A26;',
      '  background: #FFB5C2; color: #221A26; cursor: pointer; display: inline-flex;',
      '  align-items: center; justify-content: center; box-shadow: 2px 2px 0 #221A26;',
      '}',
      '.sd-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 11px; }',
      '.sd-tab {',
      '  padding: 7px 4px; border-radius: 12px; border: 2px solid #221A26;',
      '  background: #FFFFFF; color: #221A26; font-size: 12px; font-weight: 800;',
      '  cursor: pointer; text-align: center;',
      '}',
      '.sd-tab.active { background: #F472B6; color: #FFFFFF; box-shadow: 2px 2px 0 #221A26; }',
      '.sd-sec { background: #FFFFFF; border: 2px solid #221A26; border-radius: 15px; padding: 10px; margin-bottom: 10px; }',
      '.sd-sec-title { font-size: 13px; font-weight: 800; margin-bottom: 7px; display: flex; align-items: center; justify-content: space-between; gap: 6px; }',
      '.sd-chip-row { display: flex; flex-wrap: wrap; gap: 6px; }',
      '.sd-chip {',
      '  padding: 5px 9px; border-radius: 10px; border: 1.8px solid #221A26;',
      '  background: #F8FAFC; color: #221A26; font-size: 11.5px; font-weight: 700;',
      '  cursor: pointer; display: inline-flex; align-items: center; gap: 4px;',
      '}',
      '.sd-chip.active { background: #FDE047; box-shadow: 2px 2px 0 #221A26; }',
      '.sd-chip.hot { background: #EC2B7A; color: #FFFFFF; box-shadow: 2px 2px 0 #221A26; }',
      '.sd-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 0; font-size: 12.5px; font-weight: 700; }',
      '.sd-switch {',
      '  min-width: 64px; padding: 4px 10px; border-radius: 10px; border: 2px solid #221A26;',
      '  background: #E5E7EB; color: #221A26; font-size: 12px; font-weight: 800; cursor: pointer;',
      '}',
      '.sd-switch.on { background: #86EFAC; box-shadow: 2px 2px 0 #221A26; }',
      '.sd-preview-canvas { display: block; margin: 4px auto 8px; border: 2px dashed #221A26; border-radius: 14px; background: #FFF8FA; }',
      '.sd-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }',
      '.sd-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }',
      '.sd-rare-card {',
      '  border: 2px solid #221A26; border-radius: 12px; padding: 7px 5px; text-align: center;',
      '  background: #F8FAFC; font-size: 11px;',
      '}',
      '.sd-rare-card.seen { background: #FFFBEB; box-shadow: 2px 2px 0 #221A26; }',
      'html.px-mode .sd-sec, html.px-mode .sd-tab, html.px-mode .sd-chip, html.px-mode .sd-switch, html.px-mode .sd-rare-card, html.px-mode .sd-m-close { border-radius: 0 !important; }',
      '/* ===== v3.0: GIAO DIỆN ĐA THIẾT BỊ (LAPTOP / TABLET / ĐIỆN THOẠI) & SỰ KIỆN BẤT NGỜ ===== */',
      '.sd-tabs { grid-template-columns: repeat(4, minmax(0, 1fr)); }',
      '.sd-ts { display: none; }',
      '.sd-modal-box { overscroll-behavior: contain; animation: sdModalPop 0.2s ease-out; }',
      '.sd-sticky { position: sticky; top: -14px; z-index: 6; background: #FFFDF7; margin: -14px -14px 6px; padding: 14px 14px 2px; }',
      '.sd-sticky .sd-tabs { margin-bottom: 8px; }',
      '.sd-live-clock { font-size: 11px; color: #5C5268; background: #FFF7ED; border: 1.5px dashed #221A26; border-radius: 10px; padding: 6px 9px; margin-bottom: 10px; line-height: 1.4; }',
      '.sd-input { width: 100%; min-width: 0; padding: 8px 10px; border: 2px solid #221A26; border-radius: 10px; background: #FFFFFF; color: #221A26; font-size: 16px; font-family: inherit; box-sizing: border-box; }',
      '.sd-form-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 8px; }',
      '.sd-form-row > .sd-input { flex: 1 1 96px; width: auto; }',
      '.sd-note { font-size: 11.5px; color: #6B7280; line-height: 1.45; margin-bottom: 8px; }',
      '.sd-streak { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 4px; }',
      '.sd-streak-num { font-size: 32px; font-weight: 900; line-height: 1; color: #EC2B7A; }',
      '.sd-streak-sub { font-size: 11.5px; color: #475569; line-height: 1.35; }',
      '.sd-badge-row { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }',
      '.sd-badge { padding: 2px 8px; border-radius: 99px; border: 1.6px solid #221A26; background: #FDE047; font-size: 10.5px; font-weight: 800; color: #221A26; }',
      '.sd-log-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(124px, 1fr)); gap: 8px; }',
      '.sd-log-item { border: 2px solid #221A26; border-radius: 12px; padding: 7px 8px; background: #F8FAFC; font-size: 11px; min-width: 0; color: #221A26; }',
      '.sd-log-item.seen { background: #FFFBEB; box-shadow: 2px 2px 0 #221A26; }',
      '.sd-log-name { font-weight: 800; line-height: 1.25; margin-bottom: 2px; }',
      '.sd-log-sub { font-size: 10px; color: #64748B; line-height: 1.3; }',
      '.sd-chip:focus-visible, .sd-tab:focus-visible, .sd-switch:focus-visible, .sd-m-close:focus-visible, .sd-corner-widget:focus-visible, .sd-input:focus-visible { outline: 3px solid #2563EB; outline-offset: 2px; }',
      '.sd-corner-widget { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }',
      '.sd-corner-hide-btn::after { content: ""; position: absolute; inset: -9px; }',
      '.sd-wish-card { max-height: 86vh; max-height: 86dvh; overflow-y: auto; -webkit-overflow-scrolling: touch; }',
      '#sdControlModal, #sdWishPopup { padding-left: max(10px, env(safe-area-inset-left)); padding-right: max(10px, env(safe-area-inset-right)); }',
      '@keyframes sdSheetUp { from { transform: translateY(46px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }',
      '@keyframes sdModalPop { from { transform: scale(0.96) translateY(8px); opacity: 0; } to { transform: scale(1) translateY(0); opacity: 1; } }',
      '@media (min-width: 601px) and (max-width: 899px) {',
      '  .sd-modal-box { max-width: min(600px, calc(100vw - 24px)); }',
      '}',
      '@media (min-width: 900px) {',
      '  .sd-modal-box { max-width: min(780px, calc(100vw - 40px)); padding: 18px; }',
      '  .sd-sticky { top: -18px; margin: -18px -18px 8px; padding: 18px 18px 2px; }',
      '  #sdModalBody.sd-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: start; }',
      '  #sdModalBody.sd-cols > .sd-sec { margin-bottom: 0; }',
      '  #sdModalBody.sd-cols > .sd-span { grid-column: 1 / -1; }',
      '  .sd-chip, .sd-tab, .sd-switch { transition: transform 0.12s ease, box-shadow 0.12s ease; }',
      '  .sd-chip:hover, .sd-tab:hover, .sd-switch:hover { transform: translateY(-1px); }',
      '}',
      '@media (max-width: 600px) {',
      '  #sdControlModal { align-items: flex-end; padding: 0 env(safe-area-inset-right) 0 env(safe-area-inset-left); }',
      '  .sd-modal-box { max-width: 100%; max-height: 92vh; max-height: 92dvh; border-radius: 22px 22px 0 0; border-bottom-width: 0; box-shadow: 0 -4px 0 #221A26; padding: 14px 12px calc(16px + env(safe-area-inset-bottom)); animation: sdSheetUp 0.28s cubic-bezier(0.2, 0.9, 0.3, 1); }',
      '  .sd-sticky { margin: -14px -12px 6px; padding: 14px 12px 2px; }',
      '  .sd-chip { min-height: 36px; padding: 6px 11px; font-size: 12.5px; }',
      '  .sd-switch { min-height: 36px; font-size: 12.5px; }',
      '  .sd-tab { min-height: 40px; padding: 6px 2px; font-size: 12px; line-height: 1.15; white-space: normal; }',
      '  .sd-m-close { width: 40px; height: 40px; }',
      '  .sd-tl { display: none; }',
      '  .sd-ts { display: inline; }',
      '  .sd-row { flex-wrap: wrap; gap: 6px; }',
      '  #sdWishPopup { align-items: flex-end; padding: 0 10px calc(12px + env(safe-area-inset-bottom)); }',
      '  .sd-wish-card { max-width: 100%; animation: sdSheetUp 0.26s ease-out; }',
      '  #sdFloatingBubble { max-width: calc(100vw - 24px); font-size: 12.5px; }',
      '  #sdCountdownPill { max-width: calc(100vw - 20px); font-size: 13px; }',
      '}',
      '@media (max-width: 380px) {',
      '  .sd-grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '  .sd-tab { font-size: 11px; }',
      '  .sd-log-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '}',
      '@media (max-height: 520px) {',
      '  .sd-modal-box { max-height: 96vh; max-height: 96dvh; }',
      '  #sdCornerDock { bottom: calc(52px + env(safe-area-inset-bottom)); }',
      '}',
      '@media (hover: none) {',
      '  .sd-chip:hover, .sd-tab:hover, .sd-switch:hover { transform: none; }',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  .sd-modal-box, .sd-wish-card, .sd-cd-pop, .sd-jar-pulse, .sd-ripple-ring { animation: none !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }


  /* ==========================================================================
     PHẦN 6: BỘ PRE-RENDER OFFSCREEN CANVAS (CACHING + ĐỒNG BỘ HANDDRAWN/PIXEL)
     ========================================================================== */
  function setCanvasSmoothing(context2d, enabled) {
    if (!context2d) return;
    context2d.imageSmoothingEnabled = enabled;
    context2d.webkitImageSmoothingEnabled = enabled;
    context2d.mozImageSmoothingEnabled = enabled;
    context2d.msImageSmoothingEnabled = enabled;
  }

  var spriteCache = Object.create(null);

  function clearSpriteCache() {
    spriteCache = Object.create(null);
  }

  // Tạo sprite đã được cache theo key; khi artStyle === 'pixel' sẽ nén lưới pixel sắc cạnh
  function getCachedSprite(key, w, h, drawFn, pixelScale) {
    var art = getArtStyle();
    var dark = isDarkHostTheme() ? 'd' : 'l';
    var fullKey = art + '|' + dark + '|' + key;
    if (spriteCache[fullKey]) return spriteCache[fullKey];

    var c = document.createElement('canvas');
    if (art === 'pixel') {
      var pDiv = pixelScale || 3;
      var pw = Math.max(12, Math.round(w / pDiv));
      var ph = Math.max(12, Math.round(h / pDiv));
      c.width = pw;
      c.height = ph;
      var g = c.getContext('2d');
      setCanvasSmoothing(g, false);
      g.save();
      g.scale(pw / w, ph / h);
      drawFn(g, w, h, dark === 'd', true);
      g.restore();
      // Khóa alpha cứng để viền pixel sắc nét không bị mờ
      try {
        var img = g.getImageData(0, 0, pw, ph);
        var d = img.data;
        for (var i = 0; i < d.length; i += 4) {
          d[i + 3] = d[i + 3] < 95 ? 0 : 255;
        }
        g.putImageData(img, 0, 0);
      } catch (e) {}
    } else {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      var g2 = c.getContext('2d');
      g2.save();
      g2.scale(dpr, dpr);
      drawFn(g2, w, h, dark === 'd', false);
      g2.restore();
    }
    spriteCache[fullKey] = c;
    return c;
  }

  /* --- 6A. HÀM VẼ CHIBI CƠ BẢN (MẶT MÈO, CHÓ, CÚN, ĐÈN LỒNG, HOA) --- */
  function drawFlower5(g, x, y, r, petalColor, centerColor, ink) {
    g.save();
    g.translate(x, y);
    g.fillStyle = petalColor;
    g.strokeStyle = ink;
    g.lineWidth = 1.2;
    for (var i = 0; i < 5; i++) {
      var a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
      g.beginPath();
      g.ellipse(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.56, r * 0.42, a, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.beginPath();
    g.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    g.fillStyle = centerColor;
    g.fill();
    g.restore();
  }

  function drawRedLantern(g, x, y, r, lit, bodyColor) {
    var col = bodyColor || '#E53935';
    g.save();
    g.translate(x, y);
    if (lit) {
      var grd = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.1);
      grd.addColorStop(0, 'rgba(253, 224, 71, 0.52)');
      grd.addColorStop(1, 'rgba(253, 224, 71, 0)');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(0, 0, r * 2.1, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#FACC15';
    g.strokeStyle = '#221A26';
    g.lineWidth = 1.4;
    g.fillRect(-r * 0.42, -r * 1.12, r * 0.84, r * 0.26);
    g.strokeRect(-r * 0.42, -r * 1.12, r * 0.84, r * 0.26);
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(0, 0, r, r * 0.9, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.strokeStyle = 'rgba(254, 240, 138, 0.7)';
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(0, 0, r * 0.52, r * 0.88, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#FACC15';
    g.strokeStyle = '#221A26';
    g.fillRect(-r * 0.36, r * 0.84, r * 0.72, r * 0.22);
    g.strokeRect(-r * 0.36, r * 0.84, r * 0.72, r * 0.22);
    g.strokeStyle = '#F59E0B';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(0, r * 1.06);
    g.lineTo(0, r * 1.65);
    g.stroke();
    g.restore();
  }

  function drawCustomAutumnLantern(g, x, y, sc, cfgObj) {
    var col = (cfgObj && cfgObj.lanternColor) || '#E53935';
    var shape = (cfgObj && cfgObj.lanternShape) || 'star';
    var lit = !cfgObj || cfgObj.lit !== false;
    var ink = '#221A26';
    g.save();
    g.translate(x, y);
    g.scale(sc, sc);
    if (lit) {
      var lg = g.createRadialGradient(0, 12, 2, 0, 12, 26);
      lg.addColorStop(0, 'rgba(253, 224, 71, 0.62)');
      lg.addColorStop(1, 'rgba(253, 224, 71, 0)');
      g.fillStyle = lg;
      g.beginPath(); g.arc(0, 12, 26, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = ink; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 3); g.stroke();
    g.fillStyle = col;
    if (shape === 'star') {
      g.beginPath();
      for (var si = 0; si < 5; si++) {
        var sa = (si * 4 * Math.PI) / 5 - Math.PI / 2;
        var sx = Math.cos(sa) * 14; var sy = 13 + Math.sin(sa) * 14;
        if (si === 0) g.moveTo(sx, sy); else g.lineTo(sx, sy);
      }
      g.closePath(); g.fill(); g.stroke();
    } else if (shape === 'carp') {
      g.beginPath(); g.ellipse(2, 13, 14, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-12, 13); g.lineTo(-20, 6); g.lineTo(-19, 20); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(9, 11, 2.4, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (shape === 'rabbit') {
      g.beginPath(); g.ellipse(-4, 0, 3.2, 8, -0.15, 0, Math.PI * 2); g.ellipse(4, 0, 3.2, 8, 0.15, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.arc(0, 14, 11, 0, Math.PI * 2); g.fill(); g.stroke();
    } else {
      g.fillRect(-10, 3, 20, 22); g.strokeRect(-10, 3, 20, 22);
      g.fillStyle = '#FACC15'; g.fillRect(-12, 1, 24, 3.5); g.strokeRect(-12, 1, 24, 3.5);
      g.fillRect(-12, 24, 24, 3.5); g.strokeRect(-12, 24, 24, 3.5);
    }
    g.fillStyle = '#FEF08A';
    g.beginPath(); g.arc(0, 13, 2.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#F59E0B'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(0, 27); g.lineTo(0, 35); g.stroke();
    g.restore();
  }

  function drawChibiCat(g, x, y, sc, furColor, accentColor, frame, opts) {
    var o = opts || {};
    var ink = '#221A26';
    var hop = frame === 1 ? -2.2 : 0;
    g.save();
    g.translate(x, y + hop);
    g.scale(sc, sc);
    // Đuôi cong mềm
    g.strokeStyle = ink;
    g.lineWidth = 4.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-12, 10);
    g.quadraticCurveTo(-24, 4 + (frame === 1 ? -3 : 2), -20, -6);
    g.stroke();
    g.strokeStyle = furColor;
    g.lineWidth = 2.4;
    g.stroke();
    // Thân tròn mũm mĩm
    g.fillStyle = furColor;
    g.strokeStyle = ink;
    g.lineWidth = 1.8;
    g.beginPath();
    g.ellipse(0, 10, 12, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // Chân ngắn lạch bạch
    var legOff = frame === 1 ? 2.4 : -2.4;
    g.fillStyle = furColor;
    g.beginPath();
    g.ellipse(-5 + legOff, 19, 3.6, 2.8, 0, 0, Math.PI * 2);
    g.ellipse(5 - legOff, 19, 3.6, 2.8, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // Áo nhỏ (nếu có)
    if (o.coat) {
      g.fillStyle = o.coat;
      g.beginPath();
      g.roundRect ? g.roundRect(-10, 4, 20, 11, 5) : g.rect(-10, 4, 20, 11);
      g.fill();
      g.stroke();
    }
    // Tai tam giác mèo
    g.fillStyle = furColor;
    g.beginPath();
    g.moveTo(-11, -7); g.lineTo(-14, -20); g.lineTo(-3, -13); g.closePath();
    g.moveTo(11, -7); g.lineTo(14, -20); g.lineTo(3, -13); g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#FFB5C2';
    g.beginPath();
    g.moveTo(-10, -10); g.lineTo(-12, -16); g.lineTo(-6, -12); g.closePath();
    g.moveTo(10, -10); g.lineTo(12, -16); g.lineTo(6, -12); g.closePath();
    g.fill();
    // Đầu tròn
    g.fillStyle = furColor;
    g.beginPath();
    g.ellipse(0, -4, 13.5, 11.5, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // Mắt, má hồng, miệng chữ w
    if (o.sunglasses) {
      g.fillStyle = '#1E293B';
      g.fillRect(-10, -8, 8.5, 5.5);
      g.fillRect(1.5, -8, 8.5, 5.5);
      g.fillRect(-1.5, -6.5, 3, 1.8);
      g.fillStyle = '#38BDF8';
      g.fillRect(-8.5, -7, 3, 1.5);
      g.fillRect(3, -7, 3, 1.5);
    } else if (o.sleepy) {
      g.strokeStyle = ink; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(-7, -4); g.lineTo(-3, -4); g.moveTo(3, -4); g.lineTo(7, -4); g.stroke();
    } else {
      g.fillStyle = ink;
      g.beginPath(); g.arc(-5.2, -4.5, 2.1, 0, Math.PI * 2); g.arc(5.2, -4.5, 2.1, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.arc(-5.8, -5.2, 0.8, 0, Math.PI * 2); g.arc(4.6, -5.2, 0.8, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = 'rgba(244, 114, 182, 0.55)';
    g.beginPath(); g.ellipse(-8.5, -1, 2.8, 1.7, 0, 0, Math.PI * 2); g.ellipse(8.5, -1, 2.8, 1.7, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = ink; g.lineWidth = 1.3;
    g.beginPath();
    if (o.yawn) {
      g.fillStyle = '#FB7185';
      g.arc(0, 0.5, 3, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    } else {
      g.moveTo(-2.5, -1); g.quadraticCurveTo(-1.2, 1.5, 0, -0.5); g.quadraticCurveTo(1.2, 1.5, 2.5, -1);
      g.stroke();
    }
    // Râu mèo mảnh
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-11, -2); g.lineTo(-16, -3); g.moveTo(-11, 0.5); g.lineTo(-16, 1.5);
    g.moveTo(11, -2); g.lineTo(16, -3); g.moveTo(11, 0.5); g.lineTo(16, 1.5);
    g.stroke();
    // Mũ ngủ / Mũ phù thủy / Mũ len nếu có
    if (o.nightcap) {
      g.fillStyle = '#60A5FA';
      g.beginPath(); g.moveTo(-12, -11); g.quadraticCurveTo(-2, -28, 15, -20); g.lineTo(11, -10); g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.arc(16, -19, 3.5, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (o.witchHat) {
      g.fillStyle = '#312E81';
      g.beginPath(); g.ellipse(0, -13, 16, 4, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-10, -13); g.lineTo(0, -30); g.lineTo(10, -13); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#F59E0B'; g.fillRect(-8, -16, 16, 3);
    } else if (o.beanie) {
      g.fillStyle = accentColor || '#EC4899';
      g.beginPath(); g.arc(0, -11, 12, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, -23, 3.5, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.restore();
  }

  function drawChibiDog(g, x, y, sc, breed, frame, opts) {
    var o = opts || {};
    var ink = '#221A26';
    var hop = frame === 1 ? -2.2 : 0;
    var mainCol = breed === 'husky' ? '#64748B' : (breed === 'corgi' ? '#F59E0B' : '#E89B4C');
    var bellyCol = '#FFFDF7';
    g.save();
    g.translate(x, y + hop);
    g.scale(sc, sc);
    // Đuôi xoăn
    g.strokeStyle = ink; g.lineWidth = 4.2; g.lineCap = 'round';
    g.beginPath(); g.arc(-14, 4, 5.5, 0.2, Math.PI * 1.5); g.stroke();
    g.strokeStyle = mainCol; g.lineWidth = 2.4; g.stroke();
    // Thân
    g.fillStyle = mainCol; g.strokeStyle = ink; g.lineWidth = 1.8;
    g.beginPath(); g.ellipse(0, 10, 14, 10.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = bellyCol;
    g.beginPath(); g.ellipse(2, 12, 9, 7, 0, 0, Math.PI * 2); g.fill();
    // Chân
    var step = frame === 1 ? 3 : -3;
    g.fillStyle = bellyCol;
    g.beginPath();
    g.ellipse(-6 + step, 19.5, 4, 2.8, 0, 0, Math.PI * 2);
    g.ellipse(6 - step, 19.5, 4, 2.8, 0, 0, Math.PI * 2);
    g.fill(); g.stroke();
    // Tai nhọn đặc trưng Shiba/Corgi/Husky
    var earH = breed === 'corgi' ? -24 : -21;
    g.fillStyle = mainCol;
    g.beginPath();
    g.moveTo(-11, -8); g.lineTo(-14, earH); g.lineTo(-3, -13); g.closePath();
    g.moveTo(11, -8); g.lineTo(14, earH); g.lineTo(3, -13); g.closePath();
    g.fill(); g.stroke();
    // Đầu
    g.beginPath(); g.ellipse(0, -4, 14, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    // Mặt trắng đặc trưng
    g.fillStyle = bellyCol;
    g.beginPath(); g.ellipse(0, 0, 11.5, 7.5, 0, 0, Math.PI * 2); g.fill();
    // Lông mày chấm (Shiba/Husky)
    g.fillStyle = bellyCol;
    g.beginPath(); g.arc(-4.8, -9, 1.8, 0, Math.PI * 2); g.arc(4.8, -9, 1.8, 0, Math.PI * 2); g.fill();
    // Mắt
    if (o.sunglasses) {
      g.fillStyle = '#0F172A';
      g.fillRect(-10, -8, 8.5, 5); g.fillRect(1.5, -8, 8.5, 5); g.fillRect(-1.5, -6.5, 3, 1.8);
    } else {
      g.fillStyle = ink;
      g.beginPath(); g.arc(-5, -4.5, 2.1, 0, Math.PI * 2); g.arc(5, -4.5, 2.1, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.arc(-5.6, -5.2, 0.8, 0, Math.PI * 2); g.arc(4.4, -5.2, 0.8, 0, Math.PI * 2); g.fill();
    }
    // Mũi đen & miệng cười tươi
    g.fillStyle = ink;
    g.beginPath(); g.ellipse(0, -1, 2.6, 1.8, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = ink; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(-3, 1.5); g.quadraticCurveTo(0, 4.5, 3, 1.5); g.stroke();
    g.fillStyle = '#FB7185';
    g.beginPath(); g.ellipse(0, 3.8, 2.2, 1.8, 0, 0, Math.PI * 2); g.fill();
    if (o.coat) {
      g.fillStyle = o.coat;
      g.fillRect(-11, 5, 22, 9);
      g.strokeRect(-11, 5, 22, 9);
    }
    if (o.sleepy) {
      g.fillStyle = bellyCol;
      g.fillRect(-9, -8, 18, 6);
      g.strokeStyle = ink; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(-7, -4.5); g.lineTo(-3, -4.5); g.moveTo(3, -4.5); g.lineTo(7, -4.5); g.stroke();
    }
    if (o.nightcap) {
      g.fillStyle = '#60A5FA'; g.strokeStyle = ink; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(-12, -11); g.quadraticCurveTo(-2, -28, 15, -20); g.lineTo(11, -10); g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.arc(16, -19, 3.5, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.restore();
  }

  /* --- 6B. PRE-RENDER CÀNH CÂY GÓC TRÊN (4 MÙA) --- */
  function getBranchSprite(season, variant, glowWarm) {
    var key = 'branch|' + season + '|' + variant + '|' + (glowWarm ? 'g' : 'n');
    return getCachedSprite(key, 260, 170, function (g, w, h, dark) {
      var ink = dark ? '#F8FAFC' : '#221A26';
      var bark = dark ? '#9A6B4C' : '#5D3A26';

      if (season === 'spring') {
        var isMai = (variant === 'mai');
        var isDao = (variant === 'dao');
        // Cành gỗ uốn lượn lớn vươn từ góc trên trái
        if (glowWarm) {
          g.save();
          g.shadowColor = 'rgba(251, 191, 36, 0.85)';
          g.shadowBlur = 14;
        }
        g.strokeStyle = ink;
        g.lineWidth = 14;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-8, 18);
        g.bezierCurveTo(55, 24, 128, 42, 215, 76);
        g.stroke();
        g.strokeStyle = bark;
        g.lineWidth = 10;
        g.stroke();

        // Nhánh phụ
        var twigs = [
          [42, 25, 86, 84],
          [102, 39, 152, 18],
          [128, 48, 178, 118],
          [175, 62, 232, 34]
        ];
        twigs.forEach(function (t) {
          g.strokeStyle = ink; g.lineWidth = 7;
          g.beginPath(); g.moveTo(t[0], t[1]); g.quadraticCurveTo((t[0] + t[2]) / 2, t[1] + 10, t[2], t[3]); g.stroke();
          g.strokeStyle = bark; g.lineWidth = 4.4; g.stroke();
        });

        // Chồi lá non xanh mướt
        var leaves = [[74, 62, 0.4], [142, 25, -0.5], [164, 92, 0.7], [212, 54, -0.3], [116, 46, 0.2]];
        leaves.forEach(function (lf) {
          g.save(); g.translate(lf[0], lf[1]); g.rotate(lf[2]);
          g.fillStyle = '#86EFAC'; g.strokeStyle = ink; g.lineWidth = 1.3;
          g.beginPath(); g.ellipse(0, 0, 9, 4.2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.restore();
        });

        // Chùm hoa (Mai vàng / Đào bích / Anh đào phấn)
        var petalA = isMai ? '#FACC15' : (isDao ? '#FB7185' : '#FFC2D4');
        var petalB = isMai ? '#FDE047' : (isDao ? '#F43F5E' : '#FFE5EC');
        var centerC = isMai ? '#D97706' : (isDao ? '#FEF08A' : '#F472B6');
        var blooms = [
          [26, 26, 12], [58, 52, 10], [88, 86, 13], [108, 36, 11],
          [148, 22, 13], [145, 64, 12], [176, 114, 13], [192, 72, 11],
          [222, 38, 12], [214, 78, 10], [66, 20, 9], [168, 90, 9]
        ];
        // Vân sáng vỏ gỗ & nụ hoa chớm nở cho có chiều sâu
        g.strokeStyle = 'rgba(255, 241, 214, 0.35)';
        g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(-4, 15); g.bezierCurveTo(55, 21, 128, 39, 210, 72); g.stroke();
        var buds = [[44, 34], [122, 34], [164, 52], [202, 48]];
        buds.forEach(function (bd) {
          g.fillStyle = petalA; g.strokeStyle = ink; g.lineWidth = 1.1;
          g.beginPath(); g.arc(bd[0], bd[1], 4.2, 0, Math.PI * 2); g.fill(); g.stroke();
        });
        blooms.forEach(function (b, idx) {
          drawFlower5(g, b[0], b[1], b[2], idx % 2 === 0 ? petalA : petalB, centerC, ink);
        });
        if (glowWarm) g.restore();

      } else if (season === 'summer') {
        // Tán lá dừa xanh mát + quả chanh vàng + hoa giấy rực rỡ
        var fronds = [
          { ang: 0.18, len: 215, col: '#16A34A' },
          { ang: 0.52, len: 195, col: '#22C55E' },
          { ang: 0.88, len: 165, col: '#15803D' },
          { ang: -0.05, len: 190, col: '#4ADE80' }
        ];
        fronds.forEach(function (fr) {
          g.save();
          g.translate(4, 10);
          g.rotate(fr.ang);
          g.strokeStyle = ink; g.lineWidth = 4;
          g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(fr.len * 0.5, -16, fr.len, 18); g.stroke();
          g.fillStyle = fr.col; g.strokeStyle = ink; g.lineWidth = 1.4;
          for (var s = 26; s < fr.len - 12; s += 19) {
            var t = s / fr.len;
            var bx = s;
            var by = -16 * 2 * t * (1 - t) + 18 * t * t;
            g.beginPath();
            g.ellipse(bx, by + 18, 6.5, 22, 0.32, 0, Math.PI * 2);
            g.fill(); g.stroke();
            g.beginPath();
            g.ellipse(bx + 4, by - 14, 5.5, 16, -0.35, 0, Math.PI * 2);
            g.fill(); g.stroke();
          }
          g.restore();
        });
        // Quả chanh vàng mọng
        var lemons = [[54, 48, 0.3], [96, 36, -0.2], [134, 62, 0.4]];
        lemons.forEach(function (lm) {
          g.save(); g.translate(lm[0], lm[1]); g.rotate(lm[2]);
          g.fillStyle = '#FACC15'; g.strokeStyle = ink; g.lineWidth = 1.6;
          g.beginPath(); g.ellipse(0, 0, 12, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = '#FEF9C3'; g.beginPath(); g.ellipse(-3, -3, 4, 2, -0.3, 0, Math.PI * 2); g.fill();
          g.restore();
        });
        // Vài bông hoa giấy hồng tím
        drawFlower5(g, 168, 34, 9, '#F43F5E', '#FEF08A', ink);
        drawFlower5(g, 186, 50, 8, '#FB7185', '#FEF08A', ink);
        drawFlower5(g, 118, 86, 9, '#EC4899', '#FEF08A', ink);

      } else if (season === 'autumn') {
        // Cành phong lá đỏ pha lá ngân hạnh vàng
        g.strokeStyle = ink; g.lineWidth = 12; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-6, 16); g.bezierCurveTo(60, 22, 130, 50, 220, 82); g.stroke();
        g.strokeStyle = '#6B3E26'; g.lineWidth = 8; g.stroke();
        var atwigs = [[55, 28, 92, 96], [116, 44, 174, 24], [156, 62, 198, 124]];
        atwigs.forEach(function (t) {
          g.strokeStyle = ink; g.lineWidth = 6;
          g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[2], t[3]); g.stroke();
          g.strokeStyle = '#6B3E26'; g.lineWidth = 3.5; g.stroke();
        });
        // Vẽ lá phong (5 cánh nhọn) & lá ngân hạnh (hình quạt vàng)
        var drawMaple = function (lx, ly, r, col, rot) {
          g.save(); g.translate(lx, ly); g.rotate(rot);
          g.fillStyle = col; g.strokeStyle = ink; g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(0, -r); g.lineTo(r * 0.28, -r * 0.35); g.lineTo(r * 0.9, -r * 0.4);
          g.lineTo(r * 0.45, r * 0.1); g.lineTo(r * 0.72, r * 0.65); g.lineTo(0, r * 0.35);
          g.lineTo(-r * 0.72, r * 0.65); g.lineTo(-r * 0.45, r * 0.1); g.lineTo(-r * 0.9, -r * 0.4);
          g.lineTo(-r * 0.28, -r * 0.35); g.closePath();
          g.fill(); g.stroke();
          g.restore();
        };
        var drawGinkgo = function (lx, ly, r, rot) {
          g.save(); g.translate(lx, ly); g.rotate(rot);
          g.fillStyle = '#FACC15'; g.strokeStyle = ink; g.lineWidth = 1.3;
          g.beginPath();
          g.moveTo(0, r * 0.6);
          g.arc(0, 0, r, -Math.PI * 0.85, -Math.PI * 0.15);
          g.closePath();
          g.fill(); g.stroke();
          g.restore();
        };
        drawMaple(36, 36, 17, '#DC2626', -0.3);
        drawMaple(88, 90, 18, '#EA580C', 0.4);
        drawMaple(132, 46, 16, '#B91C1C', -0.2);
        drawMaple(176, 28, 17, '#EA580C', 0.3);
        drawMaple(196, 118, 18, '#DC2626', 0.6);
        drawMaple(224, 78, 15, '#C2410C', -0.4);
        drawGinkgo(68, 54, 15, 0.2);
        drawGinkgo(156, 78, 16, -0.3);
        drawGinkgo(110, 22, 14, 0.5);
        drawGinkgo(202, 54, 15, 0.1);

      } else {
        // Mùa Đông: Cành thông gỗ liền mạch có nhánh phụ + tán kim thông xếp lớp phủ tuyết + đèn dây ấm
        var drawPineCluster = function (cx, cy, ang, scaleC) {
          g.save();
          g.translate(cx, cy);
          g.rotate(ang);
          g.scale(scaleC, scaleC);
          // Lớp lá kim xanh đậm nền sau
          g.fillStyle = '#166534';
          g.strokeStyle = ink;
          g.lineWidth = 1.5;
          g.beginPath();
          g.moveTo(-20, 0);
          g.lineTo(-10, -14); g.lineTo(-4, -8);
          g.lineTo(4, -17); g.lineTo(10, -8);
          g.lineTo(20, -11); g.lineTo(26, 2);
          g.lineTo(14, 12); g.lineTo(4, 8);
          g.lineTo(-8, 13); g.lineTo(-20, 4);
          g.closePath();
          g.fill();
          g.stroke();
          // Lớp lá kim xanh tươi nổi khối phía trước
          g.fillStyle = '#22C55E';
          g.beginPath();
          g.moveTo(-14, 1);
          g.lineTo(-4, -9); g.lineTo(6, -4);
          g.lineTo(16, -6); g.lineTo(12, 6);
          g.lineTo(-6, 7);
          g.closePath();
          g.fill();
          // Tuyết trắng phủ cong tự nhiên bám sát trên mép trên tán thông
          g.fillStyle = '#FFFFFF';
          g.strokeStyle = '#93C5FD';
          g.lineWidth = 1.3;
          g.beginPath();
          g.moveTo(-15, -4);
          g.quadraticCurveTo(-6, -16, 4, -14);
          g.quadraticCurveTo(14, -14, 21, -5);
          g.quadraticCurveTo(12, -1, 4, -4);
          g.quadraticCurveTo(-5, 0, -15, -4);
          g.closePath();
          g.fill();
          g.stroke();
          g.restore();
        };

        // 1. Cành gỗ chính & 2 nhánh phụ nối liền từ góc trên trái
        g.strokeStyle = ink; g.lineWidth = 12; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-8, 22); g.bezierCurveTo(56, 24, 128, 36, 218, 58); g.stroke();
        g.strokeStyle = bark; g.lineWidth = 7.5; g.stroke();

        var wtwigs = [
          [48, 28, 92, 72],
          [116, 38, 162, 82],
          [144, 42, 194, 26]
        ];
        wtwigs.forEach(function (t) {
          g.strokeStyle = ink; g.lineWidth = 6.5;
          g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[2], t[3]); g.stroke();
          g.strokeStyle = bark; g.lineWidth = 3.8; g.stroke();
        });

        // 2. Xếp lớp tán lá thông ôm khít dọc thân cành & 2 nhánh phụ (không bị rời)
        drawPineCluster(24, 24, 0.12, 1.05);
        drawPineCluster(64, 30, 0.18, 1.02);
        drawPineCluster(86, 62, 0.55, 0.88);
        drawPineCluster(108, 36, 0.14, 1.04);
        drawPineCluster(148, 44, 0.22, 1.0);
        drawPineCluster(156, 74, 0.52, 0.84);
        drawPineCluster(186, 34, -0.18, 0.85);
        drawPineCluster(198, 56, 0.24, 0.94);

        // Quả thông nhỏ xinh treo dưới nhánh
        g.fillStyle = '#92400E'; g.strokeStyle = ink; g.lineWidth = 1.4;
        g.beginPath(); g.ellipse(66, 54, 5.5, 8, 0.18, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(134, 64, 5, 7.2, -0.15, 0, Math.PI * 2); g.fill(); g.stroke();

        // 3. Dây đèn vàng ấm rủ nhẹ dọc cành thông
        g.strokeStyle = '#334155'; g.lineWidth = 1.7;
        g.beginPath();
        g.moveTo(6, 26); g.quadraticCurveTo(44, 50, 86, 38);
        g.quadraticCurveTo(126, 62, 168, 50);
        g.quadraticCurveTo(194, 68, 218, 58);
        g.stroke();

        var bulbs = [[34, 41], [68, 45], [108, 49], [146, 56], [186, 60], [212, 60]];
        var bright = (variant === 'lit');
        bulbs.forEach(function (bl) {
          if (bright) {
            var grd = g.createRadialGradient(bl[0], bl[1], 1, bl[0], bl[1], 13);
            grd.addColorStop(0, 'rgba(252, 211, 77, 0.92)');
            grd.addColorStop(1, 'rgba(252, 211, 77, 0)');
            g.fillStyle = grd;
            g.beginPath(); g.arc(bl[0], bl[1], 13, 0, Math.PI * 2); g.fill();
          }
          g.fillStyle = bright ? '#FDE047' : '#F59E0B';
          g.strokeStyle = ink; g.lineWidth = 1.3;
          g.beginPath(); g.arc(bl[0], bl[1], 4.2, 0, Math.PI * 2); g.fill(); g.stroke();
        });
      }
    }, 2.1);
  }

  /* --- 6C. PRE-RENDER CÁC HẠT THỜI TIẾT & VẬT PHẨM RƠI --- */
  function getParticleSprite(type) {
    return getCachedSprite('pt|' + type, 28, 28, function (g, w, h, dark) {
      var ink = dark ? '#E2E8F0' : '#221A26';
      g.translate(14, 14);
      if (type === 'petal-sakura' || type === 'petal-dao' || type === 'petal-mai') {
        g.fillStyle = type === 'petal-mai' ? '#FACC15' : (type === 'petal-dao' ? '#FB7185' : '#FFB5CC');
        g.strokeStyle = ink; g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(0, -9);
        g.bezierCurveTo(8, -6, 8, 5, 0, 9);
        g.bezierCurveTo(-8, 5, -8, -6, 0, -9);
        g.fill(); g.stroke();
      } else if (type === 'leaf-maple') {
        g.fillStyle = '#EA580C'; g.strokeStyle = ink; g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(0, -10); g.lineTo(3, -3); g.lineTo(10, -4); g.lineTo(4, 1); g.lineTo(7, 8);
        g.lineTo(0, 4); g.lineTo(-7, 8); g.lineTo(-4, 1); g.lineTo(-10, -4); g.lineTo(-3, -3); g.closePath();
        g.fill(); g.stroke();
      } else if (type === 'leaf-ginkgo') {
        g.fillStyle = '#FACC15'; g.strokeStyle = ink; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(0, 8); g.arc(0, 0, 9.5, -Math.PI * 0.85, -Math.PI * 0.15); g.closePath();
        g.fill(); g.stroke();
      } else if (type === 'snow') {
        g.fillStyle = '#FFFFFF';
        g.strokeStyle = dark ? '#BAE6FD' : '#93C5FD';
        g.lineWidth = 1.2;
        g.beginPath(); g.arc(0, 0, 5.5, 0, Math.PI * 2); g.fill(); g.stroke();
      } else if (type === 'bubble-cool') {
        g.fillStyle = 'rgba(186, 230, 253, 0.45)';
        g.strokeStyle = '#38BDF8'; g.lineWidth = 1.5;
        g.beginPath(); g.arc(0, 0, 8.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-3, -3, 2.3, 0, Math.PI * 2); g.fill();
      } else if (type === 'bubble-rainbow') {
        var gr = g.createLinearGradient(-9, -9, 9, 9);
        gr.addColorStop(0, 'rgba(244, 114, 182, 0.5)');
        gr.addColorStop(0.5, 'rgba(250, 204, 21, 0.45)');
        gr.addColorStop(1, 'rgba(56, 189, 248, 0.55)');
        g.fillStyle = gr; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.5;
        g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-3.5, -3.5, 2.5, 0, Math.PI * 2); g.fill();
      } else if (type === 'firefly') {
        var fg = g.createRadialGradient(0, 0, 1, 0, 0, 11);
        fg.addColorStop(0, '#FEF08A');
        fg.addColorStop(0.45, 'rgba(250, 204, 21, 0.72)');
        fg.addColorStop(1, 'rgba(250, 204, 21, 0)');
        g.fillStyle = fg;
        g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 2.3, 0, Math.PI * 2); g.fill();
      } else if (type === 'lemon-drop') {
        g.fillStyle = '#FACC15'; g.strokeStyle = ink; g.lineWidth = 1.4;
        g.beginPath(); g.ellipse(0, 0, 9, 6.5, 0.2, 0, Math.PI * 2); g.fill(); g.stroke();
      } else if (type === 'pinecone') {
        g.fillStyle = '#92400E'; g.strokeStyle = ink; g.lineWidth = 1.3;
        g.beginPath(); g.ellipse(0, 0, 6.5, 8.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      } else if (type === 'coin') {
        g.fillStyle = '#FACC15'; g.strokeStyle = '#92400E'; g.lineWidth = 1.5;
        g.beginPath(); g.arc(0, 0, 7.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#92400E'; g.fillRect(-2.5, -2.5, 5, 5);
      } else if (type === 'heart') {
        g.fillStyle = '#FB7185'; g.strokeStyle = ink; g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(0, 6);
        g.bezierCurveTo(-10, -1, -7, -9, 0, -3);
        g.bezierCurveTo(7, -9, 10, -1, 0, 6);
        g.fill(); g.stroke();
      } else if (type === 'envelope') {
        g.fillStyle = '#DC2626'; g.strokeStyle = '#FACC15'; g.lineWidth = 1.8;
        g.fillRect(-9, -11, 18, 22); g.strokeRect(-9, -11, 18, 22);
        g.beginPath(); g.moveTo(-9, -4); g.lineTo(0, 2); g.lineTo(9, -4); g.stroke();
        g.fillStyle = '#FACC15'; g.beginPath(); g.arc(0, 2, 3, 0, Math.PI * 2); g.fill();
      } else if (type === 'gift') {
        g.fillStyle = '#E11D48'; g.strokeStyle = ink; g.lineWidth = 1.5;
        g.fillRect(-9, -8, 18, 17); g.strokeRect(-9, -8, 18, 17);
        g.fillStyle = '#FACC15'; g.fillRect(-2.5, -8, 5, 17); g.fillRect(-9, -2, 18, 4.5);
      } else if (type === 'letter') {
        g.fillStyle = '#FFFDF7'; g.strokeStyle = ink; g.lineWidth = 1.5;
        g.fillRect(-10, -7, 20, 14); g.strokeRect(-10, -7, 20, 14);
        g.beginPath(); g.moveTo(-10, -7); g.lineTo(0, 1); g.lineTo(10, -7); g.stroke();
        g.fillStyle = '#E11D48'; g.beginPath(); g.arc(0, 1, 2.6, 0, Math.PI * 2); g.fill();
      } else if (type.indexOf('confetti') === 0) {
        // v3.0: Hoa giấy 6 màu (số cuối của kind quyết định màu)
        var confCols = ['#F43F5E', '#FACC15', '#38BDF8', '#A855F7', '#4ADE80', '#FB923C'];
        g.fillStyle = confCols[type.charCodeAt(type.length - 1) % confCols.length];
        g.strokeStyle = ink; g.lineWidth = 0.9;
        g.fillRect(-5, -3, 10, 6); g.strokeRect(-5, -3, 10, 6);
      } else if (type === 'sparkle') {
        // v3.0: Ngôi sao 4 cánh lấp lánh (đầu sao băng, đốm sáng điều ước)
        g.fillStyle = '#FEF08A'; g.strokeStyle = '#F59E0B'; g.lineWidth = 1;
        g.beginPath();
        g.moveTo(0, -11);
        g.quadraticCurveTo(1.6, -1.6, 11, 0);
        g.quadraticCurveTo(1.6, 1.6, 0, 11);
        g.quadraticCurveTo(-1.6, 1.6, -11, 0);
        g.quadraticCurveTo(-1.6, -1.6, 0, -11);
        g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 2, 0, Math.PI * 2); g.fill();
      } else if (type === 'cake') {
        // v3.0: Bánh sinh nhật nhỏ có nến
        g.fillStyle = '#FBCFE8'; g.strokeStyle = ink; g.lineWidth = 1.4;
        g.fillRect(-10, -2, 20, 11); g.strokeRect(-10, -2, 20, 11);
        g.fillStyle = '#FFFFFF'; g.fillRect(-10, -2, 20, 4); g.strokeRect(-10, -2, 20, 4);
        g.fillStyle = '#60A5FA'; g.fillRect(-1.5, -9, 3, 7); g.strokeRect(-1.5, -9, 3, 7);
        g.fillStyle = '#FACC15'; g.beginPath(); g.ellipse(0, -11.5, 2, 3, 0, 0, Math.PI * 2); g.fill();
      } else {
        // Bụi nắng mật ong
        var sg = g.createRadialGradient(0, 0, 1, 0, 0, 9);
        sg.addColorStop(0, 'rgba(251, 191, 36, 0.9)');
        sg.addColorStop(1, 'rgba(251, 191, 36, 0)');
        g.fillStyle = sg; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
      }
    }, 2.4);
  }

  /* --- 6D. PRE-RENDER ĐOÀN CHIBI 4 MÙA (MỖI ĐỘI 2 FRAME SINH ĐỘNG) --- */
  function getParadeSprite(teamId, frame, specialPose) {
    var pose = specialPose || 'walk';
    var key = 'parade|' + teamId + '|' + frame + '|' + pose;
    var sizeW = 148;
    var sizeH = 82;
    if (teamId === 'xmas-sleigh') { sizeW = 176; sizeH = 74; }
    if (teamId.indexOf('rare-') === 0) { sizeW = 104; sizeH = 84; }

    return getCachedSprite(key, sizeW, sizeH, function (g, w, h) {
      var ink = '#221A26';
      var bob = frame === 1 ? -3 : 0;

      /* === MÙA XUÂN === */
      if (teamId === 'spring-cats') {
        // Đợt 1: 2 bé mèo múa đầu lân + Ông Địa mèo cầm quạt mo
        // Ông Địa mèo đi trước
        drawChibiCat(g, 118, 50, 0.88, '#FFF7ED', '#E11D48', frame, { coat: '#FACC15' });
        // Quạt mo của Ông Địa mèo
        g.save(); g.translate(133, 44 + bob); g.rotate(frame === 1 ? -0.35 : 0.2);
        g.fillStyle = '#FDE68A'; g.strokeStyle = ink; g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(0, -6, 7.5, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(0, 3); g.lineTo(0, 12); g.stroke();
        g.restore();

        // Bé mèo đuôi lân phía sau + thân vải lân đỏ vàng
        drawChibiCat(g, 34, 53, 0.78, '#FFE4E6', '#EC4899', frame, {});
        g.fillStyle = '#DC2626'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(26, 46 + bob); g.quadraticCurveTo(55, 28, 78, 42 + bob);
        g.lineTo(76, 56 + bob); g.quadraticCurveTo(52, 49, 26, 58 + bob); g.closePath();
        g.fill(); g.stroke();
        g.fillStyle = '#FACC15';
        g.fillRect(40, 42 + bob, 8, 8); g.fillRect(56, 40 + bob, 8, 8);

        // Bé mèo đội đầu lân oai phong
        drawChibiCat(g, 78, 53, 0.82, '#FFFFFF', '#F59E0B', frame, {});
        g.save(); g.translate(82, 32 + bob);
        g.fillStyle = '#DC2626'; g.strokeStyle = ink; g.lineWidth = 1.9;
        g.beginPath(); g.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        // Lông viền trắng + sừng vàng + mắt lân to tròn
        g.fillStyle = '#FEF08A';
        g.beginPath(); g.arc(0, -15, 4.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(-6, -3, 4.8, 0, Math.PI * 2); g.arc(6, -3, 4.8, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink;
        g.beginPath(); g.arc(-5, -3, 2.2, 0, Math.PI * 2); g.arc(7, -3, 2.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FACC15';
        g.beginPath(); g.ellipse(0, 5, 11, 5.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.restore();

      } else if (teamId === 'spring-dogs') {
        // Đợt 2: Team Chó lớn Shiba / Corgi / Husky đánh trống lân & cầm câu đối đỏ
        drawChibiDog(g, 34, 50, 0.9, 'husky', frame, { coat: '#DC2626' });
        // Trống lân đỏ to ở giữa
        g.save(); g.translate(64, 52 + bob * 0.5);
        g.fillStyle = '#DC2626'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(0, 0, 13, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#FEF3C7';
        g.beginPath(); g.ellipse(0, -5, 10, 4.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.strokeStyle = '#92400E'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(-14, -12 + (frame ? 5 : 0)); g.lineTo(-3, -6);
        g.moveTo(14, -12 + (frame ? 0 : 5)); g.lineTo(3, -6); g.stroke();
        g.restore();

        // Bé Shiba / Corgi đi trước cầm liễn câu đối đỏ
        drawChibiDog(g, 104, 49, 0.92, 'shiba', frame, { coat: '#B91C1C' });
        g.fillStyle = '#DC2626'; g.strokeStyle = '#FACC15'; g.lineWidth = 1.6;
        g.fillRect(122, 24 + bob, 13, 36); g.strokeRect(122, 24 + bob, 13, 36);
        g.fillStyle = '#FACC15';
        g.fillRect(126, 30 + bob, 5, 3); g.fillRect(126, 38 + bob, 5, 3); g.fillRect(126, 46 + bob, 5, 3);

      } else if (teamId === 'spring-puppies') {
        // Đợt 3: Team Cún con chân ngắn ôm đèn lồng đỏ / ngậm bao lì xì (có tư thế vấp!)
        if (pose === 'trip') {
          g.save(); g.translate(42, 58); g.rotate(0.45);
          drawChibiDog(g, 0, 0, 0.68, 'corgi', 0, {});
          g.restore();
          // Ngôi sao choáng nhẹ khi vấp
          g.fillStyle = '#FACC15'; g.strokeStyle = ink; g.lineWidth = 1.2;
          g.beginPath(); g.arc(54, 34, 4, 0, Math.PI * 2); g.fill(); g.stroke();
        } else {
          drawChibiDog(g, 40, 56, 0.70, 'corgi', frame, {});
          drawRedLantern(g, 56, 52 + bob, 7.5, true, '#E53935');
        }
        // Bé cún thứ 2 ngậm bao lì xì lon ton
        drawChibiDog(g, 96, 56, 0.72, 'shiba', (frame + 1) % 2, {});
        g.fillStyle = '#DC2626'; g.strokeStyle = '#FACC15'; g.lineWidth = 1.4;
        g.fillRect(105, 50 + bob, 12, 9); g.strokeRect(105, 50 + bob, 12, 9);

      /* === MÙA HẠ === */
      } else if (teamId === 'summer-crab') {
        // Đợt 1: Bé cua biển chibi cắp dù nhỏ, giơ càng kẹp
        var snap = (pose === 'snap' || frame === 1) ? -5 : 0;
        // Dù biển sọc đỏ trắng
        g.save(); g.translate(58, 30 + bob * 0.5); g.rotate(-0.18);
        g.strokeStyle = ink; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 30); g.stroke();
        g.fillStyle = '#EF4444'; g.beginPath(); g.arc(0, 0, 22, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(-7, 0); g.arc(0, 0, 22, -Math.PI * 0.65, -Math.PI * 0.35); g.closePath(); g.fill(); g.stroke();
        g.restore();

        // Thân cua đỏ cam dễ thương
        g.save(); g.translate(76, 58 + bob * 0.5);
        g.strokeStyle = ink; g.lineWidth = 2;
        // 6 chân cua đi ngang
        for (var cl = -1; cl <= 1; cl += 2) {
          for (var ci = 0; ci < 3; ci++) {
            g.beginPath();
            g.moveTo(cl * 14, 2 + ci * 4);
            g.lineTo(cl * (23 + (frame === 1 ? 2 : -1)), 7 + ci * 4);
            g.stroke();
          }
        }
        // 2 càng cua giơ cao kẹp không khí
        g.fillStyle = '#F97316';
        g.beginPath(); g.arc(-18, -12 + snap, 8, 0.3, Math.PI * 1.85); g.lineTo(-18, -12 + snap); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.arc(18, -12 + snap, 8, -Math.PI * 0.85, Math.PI * 0.7); g.lineTo(18, -12 + snap); g.closePath(); g.fill(); g.stroke();
        // Thân cua
        g.fillStyle = '#FB7185';
        g.beginPath(); g.ellipse(0, 2, 18, 12.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        // Mắt cua trên cuống
        g.beginPath(); g.moveTo(-7, -9); g.lineTo(-8, -17); g.moveTo(7, -9); g.lineTo(8, -17); g.stroke();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-8, -18, 4.2, 0, Math.PI * 2); g.arc(8, -18, 4.2, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(-8, -18, 2, 0, Math.PI * 2); g.arc(8, -18, 2, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(0, 3, 4, 0.1, Math.PI - 0.1); g.stroke();
        g.restore();

      } else if (teamId === 'summer-surf') {
        // Đợt 2: Bé hải cẩu & vịt vàng mũm mĩm cưỡi sóng mini
        // Sóng xanh trắng
        g.fillStyle = '#38BDF8'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(16, 70); g.quadraticCurveTo(48, 36 + bob, 92, 46 + bob);
        g.quadraticCurveTo(120, 52, 134, 70); g.closePath(); g.fill(); g.stroke();
        // Ván lướt vàng
        g.fillStyle = '#FACC15';
        g.beginPath(); g.ellipse(76, 52 + bob, 28, 6.5, -0.1, 0, Math.PI * 2); g.fill(); g.stroke();
        // Bé hải cẩu trắng múp đứng lướt sóng
        g.fillStyle = '#EBF6FF';
        g.beginPath(); g.ellipse(72, 36 + bob, 16, 13, -0.1, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(76, 33 + bob, 2.2, 0, Math.PI * 2); g.arc(84, 34 + bob, 2.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FDA4AF'; g.beginPath(); g.arc(73, 37 + bob, 2.5, 0, Math.PI * 2); g.fill();
        // Vịt vàng mini đi kèm phía trước ván
        g.fillStyle = '#FDE047';
        g.beginPath(); g.arc(106, 40 + bob, 8.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#F97316'; g.beginPath(); g.ellipse(114, 41 + bob, 4, 2.2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(109, 38 + bob, 1.5, 0, Math.PI * 2); g.fill();

      } else if (teamId === 'summer-cool') {
        // Đợt 3: Mèo & Cún đeo kính râm bưng nước dưa hấu / kem ốc quế
        drawChibiCat(g, 42, 50, 0.88, '#FFFFFF', '#38BDF8', frame, { sunglasses: true });
        // Ly nước dưa hấu
        var sipY = pose === 'sip' ? -6 : 0;
        g.fillStyle = '#FB7185'; g.strokeStyle = ink; g.lineWidth = 1.5;
        g.fillRect(54, 43 + bob + sipY, 10, 14); g.strokeRect(54, 43 + bob + sipY, 10, 14);
        g.strokeStyle = '#16A34A'; g.beginPath(); g.moveTo(59, 43 + bob + sipY); g.lineTo(62, 35 + bob + sipY); g.stroke();

        drawChibiDog(g, 98, 50, 0.88, 'corgi', (frame + 1) % 2, { sunglasses: true });
        // Cây kem ốc quế
        g.fillStyle = '#F59E0B'; g.strokeStyle = ink; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(112, 47 + bob + sipY); g.lineTo(122, 47 + bob + sipY); g.lineTo(117, 59 + bob + sipY); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#FBCFE8'; g.beginPath(); g.arc(117, 43 + bob + sipY, 6, 0, Math.PI * 2); g.fill(); g.stroke();

      /* === MÙA THU === */
      } else if (teamId === 'autumn-squirrel') {
        // Đợt 1: Bé sóc đuôi xù ôm hạt dẻ khổng lồ
        g.save(); g.translate(64, 52 + bob);
        // Đuôi xù to cuộn tròn
        g.fillStyle = '#C2410C'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.arc(-20, -4, 15, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#FDBA74'; g.beginPath(); g.arc(-18, -4, 8, 0, Math.PI * 2); g.fill();
        // Thân & đầu sóc
        g.fillStyle = '#EA580C';
        g.beginPath(); g.ellipse(0, 8, 12, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(2, -6, 11, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(-4, -17, 3.5, 6, -0.2, 0, Math.PI * 2); g.ellipse(6, -17, 3.5, 6, 0.2, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(7, -7, 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FDA4AF'; g.beginPath(); g.arc(5, -3, 2.2, 0, Math.PI * 2); g.fill();
        // Hạt dẻ to gần bằng người
        g.fillStyle = '#B45309';
        g.beginPath(); g.ellipse(22, 4, 13, 15, 0.15, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#78350F';
        g.beginPath(); g.ellipse(21, -7, 13.5, 6.5, 0.15, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
        g.restore();

      } else if (teamId === 'autumn-hedgehog') {
        // Đợt 2: Bé nhím con trên lưng cắm lá vàng + quả táo đỏ
        g.save(); g.translate(72, 54 + bob * 0.6);
        // Gai nhím nâu
        g.fillStyle = '#78350F'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath();
        g.arc(-4, 2, 20, Math.PI * 0.9, Math.PI * 2.05);
        g.closePath(); g.fill(); g.stroke();
        // Quả táo đỏ & lá vàng cắm trên lưng
        g.fillStyle = '#EF4444'; g.beginPath(); g.arc(-10, -18, 7.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#FACC15'; g.beginPath(); g.ellipse(5, -17, 8, 4.5, -0.4, 0, Math.PI * 2); g.fill(); g.stroke();
        // Mặt nhím kem đáng yêu
        g.fillStyle = '#FDE68A';
        g.beginPath(); g.ellipse(10, 5, 13, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(14, 2, 2, 0, Math.PI * 2); g.arc(22, 5, 2.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FB7185'; g.beginPath(); g.arc(11, 6, 2.3, 0, Math.PI * 2); g.fill();
        // Chân nhỏ lạch bạch
        var hs = frame === 1 ? 2.5 : -2.5;
        g.fillStyle = '#78350F';
        g.beginPath(); g.arc(-10 + hs, 15, 3, 0, Math.PI * 2); g.arc(8 - hs, 15, 3, 0, Math.PI * 2); g.fill();
        g.restore();

      } else if (teamId === 'autumn-lantern' || teamId === 'autumn-trungthu') {
        // Đợt 3: Thỏ/Mèo mặc áo len cầm đèn lồng (Trung Thu nâng cấp đèn ông sao + đèn cá chép)
        var isTT = (teamId === 'autumn-trungthu');
        drawChibiCat(g, 42, 51, 0.86, '#FFF7ED', '#EA580C', frame, { coat: '#D97706', witchHat: pose === 'halloween' });
        // Thỏ trắng áo len
        g.save(); g.translate(96, 51 + bob);
        g.fillStyle = '#FFFFFF'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(-5, -20, 4, 11, -0.1, 0, Math.PI * 2); g.ellipse(5, -20, 4, 11, 0.1, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(0, 9, 11, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#EA580C'; g.fillRect(-9, 3, 18, 10); g.strokeRect(-9, 3, 18, 10);
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, -4, 11.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(-4.5, -5, 2, 0, Math.PI * 2); g.arc(4.5, -5, 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FDA4AF'; g.beginPath(); g.arc(-7, -2, 2.2, 0, Math.PI * 2); g.arc(7, -2, 2.2, 0, Math.PI * 2); g.fill();
        g.restore();
        // Đèn lồng phát sáng (Ông sao & Cá chép vào tuần Trung Thu)
        if (isTT) {
          // Đèn ông sao trên tay mèo
          g.save(); g.translate(64, 34 + bob);
          g.fillStyle = '#FACC15'; g.strokeStyle = '#DC2626'; g.lineWidth = 1.6;
          g.beginPath();
          for (var si = 0; si < 5; si++) {
            var sa = (si * 4 * Math.PI) / 5 - Math.PI / 2;
            var sx = Math.cos(sa) * 11; var sy = Math.sin(sa) * 11;
            if (si === 0) g.moveTo(sx, sy); else g.lineTo(sx, sy);
          }
          g.closePath(); g.fill(); g.stroke();
          g.restore();
          // Đèn cá chép đỏ trên tay thỏ
          g.save(); g.translate(124, 36 + bob);
          g.fillStyle = '#EF4444'; g.strokeStyle = '#FACC15'; g.lineWidth = 1.6;
          g.beginPath(); g.ellipse(0, 0, 12, 7.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(-11, 0); g.lineTo(-18, -6); g.lineTo(-18, 6); g.closePath(); g.fill(); g.stroke();
          g.restore();
        } else {
          drawRedLantern(g, 119, 44 + bob, 8, true, pose === 'halloween' ? '#F97316' : '#F59E0B');
        }

      /* === MÙA ĐÔNG === */
      } else if (teamId === 'winter-penguin') {
        // Đợt 1: Chim cánh cụt quàng khăn len (đi lạch bạch, úp bụng trượt vèo hoặc lăn cục tuyết)
        if (pose === 'snowball') {
          g.save(); g.translate(72, 54);
          g.fillStyle = '#FFFFFF'; g.strokeStyle = '#60A5FA'; g.lineWidth = 2;
          g.beginPath(); g.arc(0, 0, 20, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = '#E11D48'; g.fillRect(-14, -4, 28, 6); g.strokeRect(-14, -4, 28, 6);
          g.fillStyle = '#F97316'; g.beginPath(); g.moveTo(16, -2); g.lineTo(24, 1); g.lineTo(16, 4); g.closePath(); g.fill(); g.stroke();
          g.restore();
        } else if (pose === 'slide' || frame === 1) {
          g.save(); g.translate(72, 59);
          g.fillStyle = '#334155'; g.strokeStyle = ink; g.lineWidth = 1.8;
          g.beginPath(); g.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(2, 3, 16, 6.5, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#E11D48'; g.fillRect(6, -10, 6, 18); g.strokeRect(6, -10, 6, 18);
          g.fillStyle = '#F97316'; g.beginPath(); g.moveTo(21, -2); g.lineTo(29, 1); g.lineTo(21, 4); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = ink; g.beginPath(); g.arc(15, -3, 2, 0, Math.PI * 2); g.fill();
          g.restore();
        } else {
          g.save(); g.translate(72, 50);
          g.fillStyle = '#334155'; g.strokeStyle = ink; g.lineWidth = 1.8;
          g.beginPath(); g.ellipse(0, 2, 15, 19, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(2, 6, 10, 13, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#E11D48'; g.fillRect(-13, -3, 26, 6); g.strokeRect(-13, -3, 26, 6);
          g.fillStyle = '#F97316'; g.beginPath(); g.ellipse(-6, 21, 5, 2.6, 0, 0, Math.PI * 2); g.ellipse(6, 21, 5, 2.6, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(6, -8); g.lineTo(14, -5); g.lineTo(6, -2); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = ink; g.beginPath(); g.arc(4, -9, 2, 0, Math.PI * 2); g.fill();
          g.restore();
        }

      } else if (teamId === 'winter-reindeer') {
        // Đợt 2: Bé tuần lộc mũi đỏ & cáo tuyết trắng nhảy chân sáo
        g.save(); g.translate(46, 50 + bob);
        // Cáo tuyết trắng
        g.fillStyle = '#FFFFFF'; g.strokeStyle = ink; g.lineWidth = 1.7;
        g.beginPath(); g.ellipse(-16, 8, 11, 6, -0.3, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(0, 10, 12, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(4, -3, 10, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-2, -11); g.lineTo(-4, -21); g.lineTo(3, -12); g.moveTo(7, -11); g.lineTo(12, -21); g.lineTo(12, -10); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(9, -4, 1.8, 0, Math.PI * 2); g.fill();
        g.restore();

        // Tuần lộc mũi đỏ
        g.save(); g.translate(104, 49 - bob);
        g.strokeStyle = '#78350F'; g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(-4, -14); g.lineTo(-9, -24); g.moveTo(-7, -19); g.lineTo(-2, -22);
        g.moveTo(5, -14); g.lineTo(10, -24); g.moveTo(8, -19); g.lineTo(3, -22); g.stroke();
        g.fillStyle = '#B45309'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(0, 10, 13, 9.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(4, -4, 10.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#EF4444'; g.beginPath(); g.arc(14, -3, 3.8, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(8, -6, 2, 0, Math.PI * 2); g.fill();
        g.restore();

      } else if (teamId === 'winter-snowball') {
        // Đợt 3: Mèo & Cún mặc áo phao mũ len đẩy quả cầu tuyết
        drawChibiCat(g, 36, 52, 0.82, '#FFFFFF', '#3B82F6', frame, { coat: '#38BDF8', beanie: true });
        drawChibiDog(g, 74, 52, 0.82, 'shiba', (frame + 1) % 2, { coat: '#F43F5E' });
        // Quả cầu tuyết phía trước (kích thước sẽ được phóng to dần trong lúc di chuyển!)
        g.fillStyle = '#FFFFFF'; g.strokeStyle = '#60A5FA'; g.lineWidth = 2;
        g.beginPath(); g.arc(114, 54, 15, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#E0F2FE'; g.beginPath(); g.arc(110, 49, 4, 0, Math.PI * 2); g.fill();

      } else if (teamId === 'xmas-sleigh') {
        // Xe trượt tuyết tuần lộc chibi Giáng sinh bay ngang header
        g.save(); g.translate(0, bob * 0.5);
        // Xe trượt đỏ viền vàng
        g.fillStyle = '#DC2626'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.moveTo(14, 34); g.lineTo(64, 34); g.quadraticCurveTo(72, 48, 56, 52); g.lineTo(22, 52); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = '#FACC15'; g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(12, 58); g.lineTo(68, 58); g.quadraticCurveTo(78, 58, 76, 48); g.stroke();
        // Túi quà đầy ắp
        g.fillStyle = '#22C55E'; g.strokeStyle = ink; g.lineWidth = 1.5;
        g.fillRect(22, 20, 14, 14); g.strokeRect(22, 20, 14, 14);
        g.fillStyle = '#FACC15'; g.fillRect(38, 22, 12, 12); g.strokeRect(38, 22, 12, 12);
        // Dây cương + Tuần lộc bay phía trước
        g.strokeStyle = '#FACC15'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(64, 40); g.lineTo(116, 40); g.stroke();
        g.save(); g.translate(128, 38);
        g.strokeStyle = '#78350F'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(2, -12); g.lineTo(8, -22); g.moveTo(-4, -12); g.lineTo(-8, -22); g.stroke();
        g.fillStyle = '#B45309'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(0, 6, 15, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(10, -4, 9, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#EF4444'; g.beginPath(); g.arc(19, -3, 3.6, 0, Math.PI * 2); g.fill(); g.stroke();
        g.restore();
        g.restore();

      /* === 6 KHÁCH MỜI HIẾM (RARE SPAWN) === */
      } else if (teamId === 'rare-goat') {
        // Dê Chibi Đinh Mùi 2027 đội mũ Tết gánh 2 thỏi vàng
        g.save(); g.translate(52, 50 + bob);
        // Đòn gánh + 2 thỏi vàng rực
        g.strokeStyle = '#92400E'; g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(-34, -4); g.lineTo(34, -4); g.stroke();
        [-30, 30].forEach(function (gx) {
          g.fillStyle = '#FACC15'; g.strokeStyle = ink; g.lineWidth = 1.5;
          g.beginPath(); g.ellipse(gx, 6, 10, 6, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.beginPath(); g.arc(gx, 2, 5, Math.PI, 0); g.fill(); g.stroke();
        });
        // Bé dê trắng kem đáng yêu + sừng cong + mũ Tết đỏ
        g.fillStyle = '#FFFDF7'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(0, 10, 14, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(0, -5, 13, 0, Math.PI * 2); g.fill(); g.stroke();
        g.strokeStyle = '#D97706'; g.lineWidth = 3;
        g.beginPath(); g.arc(-8, -16, 6, 0.5, Math.PI * 1.4); g.stroke();
        g.beginPath(); g.arc(8, -16, 6, -Math.PI * 0.4, Math.PI * 0.6); g.stroke();
        // Mũ Tết đỏ viền vàng
        g.fillStyle = '#DC2626'; g.strokeStyle = '#FACC15'; g.lineWidth = 1.6;
        g.beginPath(); g.arc(0, -14, 9, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(-4.5, -5, 2.1, 0, Math.PI * 2); g.arc(4.5, -5, 2.1, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FDA4AF'; g.beginPath(); g.arc(-8, -2, 2.5, 0, Math.PI * 2); g.arc(8, -2, 2.5, 0, Math.PI * 2); g.fill();
        g.restore();

      } else if (teamId === 'rare-luckycat') {
        // Mèo Thần Tài vẫy tay cầm đồng xu vàng
        drawChibiCat(g, 52, 52, 1.05, '#FFFFFF', '#DC2626', frame, {});
        g.fillStyle = '#DC2626'; g.strokeStyle = ink; g.lineWidth = 1.6;
        g.fillRect(39, 51 + bob, 26, 5); g.strokeRect(39, 51 + bob, 26, 5);
        g.fillStyle = '#FACC15';
        g.beginPath(); g.ellipse(52, 62 + bob, 7.5, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        // Tay giơ lên vẫy vẫy
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(68, 42 + (frame === 1 ? -5 : 1), 5, 8, 0.3, 0, Math.PI * 2); g.fill(); g.stroke();

      } else if (teamId === 'rare-whale') {
        // Cá voi xanh mini lơ lửng trên mây trắng
        g.save(); g.translate(52, 42 + bob);
        // Mây mềm phía dưới
        g.fillStyle = 'rgba(255, 255, 255, 0.92)'; g.strokeStyle = '#93C5FD'; g.lineWidth = 1.5;
        g.beginPath(); g.arc(-16, 18, 10, 0, Math.PI * 2); g.arc(0, 16, 13, 0, Math.PI * 2); g.arc(16, 18, 10, 0, Math.PI * 2); g.fill(); g.stroke();
        // Thân cá voi xanh dịu
        g.fillStyle = '#38BDF8'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(2, 0, 26, 16, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-22, 0); g.lineTo(-36, -11 + (frame ? 3 : 0)); g.lineTo(-34, 8); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#E0F2FE';
        g.beginPath(); g.ellipse(6, 7, 19, 7, 0, 0, Math.PI); g.fill();
        g.fillStyle = ink; g.beginPath(); g.arc(16, -2, 2.3, 0, Math.PI * 2); g.fill();
        // Tia nước nhỏ phun hình trái tim/giọt
        g.strokeStyle = '#7DD3FC'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(10, -15); g.quadraticCurveTo(4, -26, -2, -22);
        g.moveTo(10, -15); g.quadraticCurveTo(16, -26, 22, -22); g.stroke();
        g.restore();

      } else if (teamId === 'rare-fox') {
        // Cáo chín đuôi chibi màu cam cháy
        g.save(); g.translate(56, 52 + bob);
        // Xòe quạt nhiều đuôi rực rỡ
        for (var fi = -3; fi <= 3; fi++) {
          g.save(); g.rotate(fi * 0.24 - 0.5);
          g.fillStyle = fi % 2 === 0 ? '#EA580C' : '#F97316'; g.strokeStyle = ink; g.lineWidth = 1.3;
          g.beginPath(); g.ellipse(-18, -4, 15, 5.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = '#FFF7ED'; g.beginPath(); g.arc(-29, -4, 4, 0, Math.PI * 2); g.fill();
          g.restore();
        }
        g.fillStyle = '#EA580C'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(4, 10, 12, 9.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(8, -4, 11.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(1, -12); g.lineTo(-2, -24); g.lineTo(7, -14); g.moveTo(11, -13); g.lineTo(18, -24); g.lineTo(16, -11); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(12, -5, 2, 0, Math.PI * 2); g.fill();
        g.restore();

      } else if (teamId === 'rare-jaderabbit') {
        // Thỏ Ngọc trắng ôm bánh trung thu vàng ruộm
        g.save(); g.translate(52, 52 + bob);
        g.fillStyle = '#FFFFFF'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(-6, -21, 4.5, 12, -0.12, 0, Math.PI * 2); g.ellipse(6, -21, 4.5, 12, 0.12, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(0, 10, 13, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(0, -4, 12, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#F59E0B';
        g.beginPath(); g.arc(12, 8, 9.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.strokeStyle = '#FEF08A'; g.lineWidth = 1.2; g.strokeRect(8, 4, 8, 8);
        g.fillStyle = ink; g.beginPath(); g.arc(-4.5, -5, 2, 0, Math.PI * 2); g.arc(4.5, -5, 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FDA4AF'; g.beginPath(); g.arc(-7.5, -2, 2.3, 0, Math.PI * 2); g.arc(7.5, -2, 2.3, 0, Math.PI * 2); g.fill();
        g.restore();

      } else if (teamId === 'rare-owl') {
        // Cú tuyết trắng vỗ cánh êm ru mang theo phong thư
        g.save(); g.translate(52, 42 + bob);
        var wingY = frame === 1 ? -12 : 8;
        g.fillStyle = '#F8FAFC'; g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-28, wingY - 10, -38, wingY); g.quadraticCurveTo(-24, 12, -10, 6); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(10, 0); g.quadraticCurveTo(28, wingY - 10, 38, wingY); g.quadraticCurveTo(24, 12, 10, 6); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(0, 2, 15, 16, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        // Đốm lông xám nhạt của cú tuyết
        g.fillStyle = '#CBD5E1'; g.fillRect(-6, 6, 4, 2); g.fillRect(3, 9, 4, 2); g.fillRect(-2, 12, 4, 2);
        // Mắt vàng tròn xoe + mỏ nhỏ
        g.fillStyle = '#FACC15'; g.beginPath(); g.arc(-5.5, -4, 4.2, 0, Math.PI * 2); g.arc(5.5, -4, 4.2, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(-5.5, -4, 2, 0, Math.PI * 2); g.arc(5.5, -4, 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#F97316'; g.beginPath(); g.moveTo(-2.5, 0); g.lineTo(2.5, 0); g.lineTo(0, 4); g.closePath(); g.fill();
        // Phong thư kẹp dưới chân
        g.fillStyle = '#FFFDF7'; g.strokeStyle = ink; g.lineWidth = 1.4;
        g.fillRect(-9, 17, 18, 12); g.strokeRect(-9, 17, 18, 12);
        g.fillStyle = '#E11D48'; g.beginPath(); g.arc(0, 23, 2.3, 0, Math.PI * 2); g.fill();
        g.restore();
      }
    }, 2.8);
  }

  /* --- 6E. VẼ KỶ VẬT 4 MÙA TRỰC TIẾP TỪ CẤU HÌNH JSON (KHÔNG DÙNG toDataURL) --- */
  function renderKeepsakeToCanvas(canvas, season, cfgObj, forcePixel) {
    if (!canvas) return;
    var w = canvas.width;
    var h = canvas.height;
    var g = canvas.getContext('2d');
    g.clearRect(0, 0, w, h);
    var isPx = forcePixel || getArtStyle() === 'pixel';
    var work = document.createElement('canvas');
    var baseW = 120;
    var baseH = 120;
    work.width = isPx ? 42 : baseW * 2;
    work.height = isPx ? 42 : baseH * 2;
    var wg = work.getContext('2d');
    setCanvasSmoothing(wg, !isPx);
    wg.save();
    wg.scale(work.width / baseW, work.height / baseH);
    drawKeepsakeArtwork(wg, season, cfgObj || store.keepsakes[season], baseW, baseH);
    wg.restore();
    if (isPx) {
      try {
        var img = wg.getImageData(0, 0, work.width, work.height);
        var d = img.data;
        for (var i = 0; i < d.length; i += 4) d[i + 3] = d[i + 3] < 90 ? 0 : 255;
        wg.putImageData(img, 0, 0);
      } catch (e) {}
    }
    setCanvasSmoothing(g, !isPx);
    g.drawImage(work, 0, 0, w, h);
  }

  function drawKeepsakeArtwork(g, season, cfgObj, w, h) {
    var ink = '#221A26';
    if (season === 'spring') {
      // Cây Mai / Đào trong chậu + phụ kiện + cặp câu đối đỏ 2 bên
      var potCol = cfgObj.potStyle === 'red' ? '#DC2626' : (cfgObj.potStyle === 'jade' ? '#10B981' : '#F59E0B');
      // Cặp câu đối đỏ 2 bên
      g.fillStyle = '#DC2626'; g.strokeStyle = '#FACC15'; g.lineWidth = 1.6;
      g.fillRect(8, 22, 13, 66); g.strokeRect(8, 22, 13, 66);
      g.fillRect(99, 22, 13, 66); g.strokeRect(99, 22, 13, 66);
      g.fillStyle = '#FEF08A';
      for (var ci = 0; ci < 4; ci++) {
        g.fillRect(12, 30 + ci * 13, 5, 4);
        g.fillRect(103, 30 + ci * 13, 5, 4);
      }
      // Chậu gốm
      g.fillStyle = potCol; g.strokeStyle = ink; g.lineWidth = 2;
      g.beginPath(); g.moveTo(40, 82); g.lineTo(80, 82); g.lineTo(74, 108); g.lineTo(46, 108); g.closePath(); g.fill(); g.stroke();
      g.fillRect(36, 77, 48, 7); g.strokeRect(36, 77, 48, 7);
      // Thân cây & cành uốn
      g.strokeStyle = '#6B3E26'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(60, 77); g.quadraticCurveTo(54, 54, 62, 30); g.stroke();
      g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(58, 56); g.lineTo(36, 40); g.moveTo(60, 48); g.lineTo(84, 34); g.moveTo(58, 36); g.lineTo(44, 20); g.stroke();
      // Hoa Mai / Đào Phai / Đào Bích
      var pCol = cfgObj.treeType === 'mai' ? '#FACC15' : (cfgObj.treeType === 'dao-bich' ? '#F43F5E' : '#F9A8D4');
      var cCol = cfgObj.treeType === 'mai' ? '#D97706' : '#FEF08A';
      var bPos = [[62, 24], [44, 22], [36, 40], [84, 34], [52, 42], [72, 44], [60, 34], [74, 22], [44, 54]];
      bPos.forEach(function (bp) { drawFlower5(g, bp[0], bp[1], 7.5, pCol, cCol, ink); });
      // Phụ kiện trang trí trên cây
      var orns = Array.isArray(cfgObj.ornaments) ? cfgObj.ornaments : [];
      if (orns.indexOf('lixi') !== -1) {
        g.fillStyle = '#DC2626'; g.strokeStyle = '#FACC15'; g.lineWidth = 1.2;
        g.fillRect(31, 46, 8, 11); g.strokeRect(31, 46, 8, 11);
        g.fillRect(79, 41, 8, 11); g.strokeRect(79, 41, 8, 11);
      }
      if (orns.indexOf('lantern') !== -1) {
        drawRedLantern(g, 50, 58, 5.5, true, '#EF4444');
      }
      if (orns.indexOf('goldball') !== -1) {
        g.fillStyle = '#FACC15'; g.strokeStyle = ink; g.lineWidth = 1.2;
        g.beginPath(); g.arc(70, 56, 5, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      if (orns.indexOf('firecracker') !== -1) {
        g.fillStyle = '#EF4444'; g.strokeStyle = '#FACC15'; g.lineWidth = 1;
        for (var fi = 0; fi < 4; fi++) { g.fillRect(82, 54 + fi * 5, 7, 3.5); }
      }

    } else if (season === 'summer') {
      var now = getNow();
      var ctxS = getSeasonContext(now);
      if (ctxS.isSummerNight || cfgObj._forceJarPreview) {
        // Lọ thủy tinh chứa đom đóm phát sáng vàng dịu
        var count = Math.max(0, Math.min(12, Number(cfgObj.fireflies) || 0));
        if (count > 0) {
          var glow = g.createRadialGradient(60, 68, 6, 60, 68, 46);
          glow.addColorStop(0, 'rgba(254, 240, 138, ' + Math.min(0.75, 0.25 + count * 0.06) + ')');
          glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
          g.fillStyle = glow; g.beginPath(); g.arc(60, 68, 46, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = 'rgba(224, 242, 254, 0.45)'; g.strokeStyle = ink; g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(38, 34); g.lineTo(82, 34); g.quadraticCurveTo(92, 42, 90, 96);
        g.quadraticCurveTo(60, 110, 30, 96); g.quadraticCurveTo(28, 42, 38, 34); g.closePath();
        g.fill(); g.stroke();
        // Nắp bần gỗ
        g.fillStyle = '#B45309'; g.fillRect(42, 22, 36, 12); g.strokeRect(42, 22, 36, 12);
        // Những con đom đóm bên trong lọ
        for (var k = 0; k < count; k++) {
          var fx = 42 + ((k * 17) % 36);
          var fy = 48 + ((k * 23) % 44);
          g.fillStyle = '#FEF08A';
          g.beginPath(); g.arc(fx, fy, 4.2, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#FFFFFF';
          g.beginPath(); g.arc(fx, fy, 1.8, 0, Math.PI * 2); g.fill();
        }
      } else {
        // Ly nước giải nhiệt mùa hè có mức nước vơi dần theo sipsLeft
        var sips = typeof cfgObj.sipsLeft === 'number' ? Math.max(0, Math.min(5, cfgObj.sipsLeft)) : 5;
        var drinkColors = {
          lemon: '#FEF08A',
          soda: '#38BDF8',
          matcha: '#84CC16',
          watermelon: '#FB7185'
        };
        var dCol = drinkColors[cfgObj.drinkType] || '#84CC16';
        var tops = Array.isArray(cfgObj.toppings) ? cfgObj.toppings : [];
        // Dù giấy & ống hút
        if (tops.indexOf('umbrella') !== -1) {
          g.save(); g.translate(78, 28); g.rotate(0.35);
          g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 36); g.stroke();
          g.fillStyle = '#EC4899'; g.beginPath(); g.arc(0, 0, 16, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
          g.restore();
        }
        g.strokeStyle = '#F43F5E'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(46, 20); g.lineTo(54, 88); g.stroke();
        // Thân ly thủy tinh
        g.fillStyle = 'rgba(255, 255, 255, 0.72)'; g.strokeStyle = ink; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(32, 34); g.lineTo(88, 34); g.lineTo(78, 106); g.lineTo(42, 106); g.closePath(); g.fill(); g.stroke();
        // Mức nước theo số ngụm còn lại
        if (sips > 0) {
          var frac = sips / 5;
          var topY = 104 - 62 * frac;
          var leftX = 42 - (10 * frac);
          var rightX = 78 + (10 * frac);
          g.fillStyle = dCol;
          g.beginPath(); g.moveTo(leftX + 2, topY); g.lineTo(rightX - 2, topY); g.lineTo(76, 104); g.lineTo(44, 104); g.closePath(); g.fill();
          // Lớp sữa đá cho matcha
          if (cfgObj.drinkType === 'matcha') {
            g.fillStyle = 'rgba(255, 253, 245, 0.72)';
            g.beginPath(); g.moveTo(leftX + 5, topY + 24 * frac); g.lineTo(rightX - 5, topY + 24 * frac); g.lineTo(76, 104); g.lineTo(44, 104); g.closePath(); g.fill();
          }
        }
        if (tops.indexOf('ice') !== -1 && sips > 0) {
          g.fillStyle = 'rgba(255,255,255,0.78)'; g.strokeStyle = '#93C5FD'; g.lineWidth = 1.4;
          g.fillRect(46, 56, 12, 12); g.strokeRect(46, 56, 12, 12);
          g.fillRect(62, 62, 12, 12); g.strokeRect(62, 62, 12, 12);
        }
        if (tops.indexOf('lemon') !== -1) {
          g.fillStyle = '#FACC15'; g.strokeStyle = ink; g.lineWidth = 1.5;
          g.beginPath(); g.arc(34, 36, 11, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = '#FEF9C3'; g.beginPath(); g.arc(34, 36, 7.5, 0, Math.PI * 2); g.fill();
        }
      }

    } else if (season === 'autumn') {
      // Đèn lồng mùa thu + tách trà nóng / cacao
      var lCol = cfgObj.lanternColor || '#E53935';
      var lit = cfgObj.lit !== false;
      g.save();
      if (lit) {
        var lg = g.createRadialGradient(54, 48, 4, 54, 48, 36);
        lg.addColorStop(0, 'rgba(253, 224, 71, 0.65)');
        lg.addColorStop(1, 'rgba(253, 224, 71, 0)');
        g.fillStyle = lg; g.beginPath(); g.arc(54, 48, 36, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = ink; g.lineWidth = 2;
      g.beginPath(); g.moveTo(54, 8); g.lineTo(54, 22); g.stroke();
      g.fillStyle = lCol;
      if (cfgObj.lanternShape === 'star') {
        g.beginPath();
        for (var si = 0; si < 5; si++) {
          var sa = (si * 4 * Math.PI) / 5 - Math.PI / 2;
          var sx = 54 + Math.cos(sa) * 26; var sy = 48 + Math.sin(sa) * 26;
          if (si === 0) g.moveTo(sx, sy); else g.lineTo(sx, sy);
        }
        g.closePath(); g.fill(); g.stroke();
      } else if (cfgObj.lanternShape === 'carp') {
        g.beginPath(); g.ellipse(56, 48, 25, 16, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(31, 48); g.lineTo(16, 35); g.lineTo(18, 61); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(69, 44, 4, 0, Math.PI * 2); g.fill(); g.stroke();
      } else if (cfgObj.lanternShape === 'rabbit') {
        g.beginPath(); g.ellipse(46, 22, 6, 15, -0.15, 0, Math.PI * 2); g.ellipse(62, 22, 6, 15, 0.15, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(54, 48, 21, 0, Math.PI * 2); g.fill(); g.stroke();
      } else {
        // Đèn kéo quân lục giác
        g.fillRect(36, 26, 36, 42); g.strokeRect(36, 26, 36, 42);
        g.fillStyle = '#FACC15'; g.fillRect(32, 22, 44, 6); g.strokeRect(32, 22, 44, 6);
        g.fillRect(32, 68, 44, 6); g.strokeRect(32, 68, 44, 6);
      }
      // Họa tiết vẽ tay trên đèn
      g.fillStyle = '#FEF08A';
      if (cfgObj.pattern === 'stars') {
        g.beginPath(); g.arc(54, 48, 4, 0, Math.PI * 2); g.arc(44, 42, 2.5, 0, Math.PI * 2); g.arc(64, 54, 2.5, 0, Math.PI * 2); g.fill();
      } else if (cfgObj.pattern === 'waves') {
        g.strokeStyle = '#FEF08A'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(40, 50); g.quadraticCurveTo(47, 43, 54, 50); g.quadraticCurveTo(61, 57, 68, 50); g.stroke();
      } else {
        drawFlower5(g, 54, 48, 5.5, '#FEF08A', '#F97316', ink);
      }
      g.restore();
      // Tách trà nóng / cacao bốc khói bên dưới góc phải
      if (cfgObj.teaType !== 'none') {
        g.fillStyle = cfgObj.teaType === 'cacao' ? '#78350F' : '#FEF3C7';
        g.strokeStyle = ink; g.lineWidth = 1.8;
        g.beginPath(); g.roundRect ? g.roundRect(68, 84, 30, 22, 6) : g.rect(68, 84, 30, 22); g.fill(); g.stroke();
        g.beginPath(); g.arc(98, 95, 6, -Math.PI / 2, Math.PI / 2); g.stroke();
        g.strokeStyle = 'rgba(234, 88, 12, 0.55)'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(78, 80); g.quadraticCurveTo(74, 72, 80, 68); g.moveTo(88, 80); g.quadraticCurveTo(92, 72, 86, 68); g.stroke();
      }

    } else {
      // Mùa Đông: Người tuyết chibi HOẶC Cây thông Noel mini
      if (cfgObj.buildMode === 'tree') {
        g.fillStyle = '#78350F'; g.strokeStyle = ink; g.lineWidth = 2;
        g.fillRect(52, 92, 16, 18); g.strokeRect(52, 92, 16, 18);
        g.fillStyle = '#15803D';
        g.beginPath(); g.moveTo(60, 18); g.lineTo(96, 94); g.lineTo(24, 94); g.closePath(); g.fill(); g.stroke();
        // Đèn dây vàng ấm
        if (cfgObj.lightsOn !== false) {
          var lPts = [[52, 46], [68, 54], [44, 70], [64, 74], [78, 82], [38, 86]];
          lPts.forEach(function (lp) {
            g.fillStyle = '#FCD34D'; g.beginPath(); g.arc(lp[0], lp[1], 4.2, 0, Math.PI * 2); g.fill();
          });
        }
        var worns = Array.isArray(cfgObj.ornaments) ? cfgObj.ornaments : [];
        if (worns.indexOf('bauble') !== -1) {
          g.fillStyle = '#E11D48'; g.strokeStyle = ink; g.lineWidth = 1.4;
          g.beginPath(); g.arc(58, 60, 5, 0, Math.PI * 2); g.arc(46, 80, 5, 0, Math.PI * 2); g.arc(72, 76, 5, 0, Math.PI * 2); g.fill(); g.stroke();
        }
        if (worns.indexOf('star') !== -1) {
          g.fillStyle = '#FACC15'; g.strokeStyle = ink; g.lineWidth = 1.5;
          g.beginPath();
          for (var wi = 0; wi < 5; wi++) {
            var wa = (wi * 4 * Math.PI) / 5 - Math.PI / 2;
            var wx = 60 + Math.cos(wa) * 11; var wy = 16 + Math.sin(wa) * 11;
            if (wi === 0) g.moveTo(wx, wy); else g.lineTo(wx, wy);
          }
          g.closePath(); g.fill(); g.stroke();
        }
      } else {
        // Người tuyết chibi
        g.fillStyle = '#FFFFFF'; g.strokeStyle = ink; g.lineWidth = 2;
        g.beginPath(); g.arc(60, 84, 24, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(60, 48, 17, 0, Math.PI * 2); g.fill(); g.stroke();
        // Khăn quàng cổ
        g.fillStyle = cfgObj.scarf || '#E11D48';
        g.fillRect(43, 60, 34, 8); g.strokeRect(43, 60, 34, 8);
        g.fillRect(66, 66, 9, 18); g.strokeRect(66, 66, 9, 18);
        // Mắt & mũi cà rốt
        g.fillStyle = ink; g.beginPath(); g.arc(54, 45, 2.3, 0, Math.PI * 2); g.arc(66, 45, 2.3, 0, Math.PI * 2); g.fill();
        if (cfgObj.nose === 'carrot') {
          g.fillStyle = '#F97316'; g.beginPath(); g.moveTo(60, 48); g.lineTo(74, 51); g.lineTo(60, 54); g.closePath(); g.fill(); g.stroke();
        } else {
          g.fillStyle = '#EC4899'; g.beginPath(); g.arc(60, 50, 3, 0, Math.PI * 2); g.fill();
        }
        // Mũ (Len / Santa / Chóp cao)
        if (cfgObj.hat === 'santa') {
          g.fillStyle = '#DC2626'; g.beginPath(); g.moveTo(43, 36); g.lineTo(60, 12); g.lineTo(77, 36); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#FFFFFF'; g.fillRect(41, 33, 38, 6); g.strokeRect(41, 33, 38, 6);
          g.beginPath(); g.arc(60, 11, 4.5, 0, Math.PI * 2); g.fill(); g.stroke();
        } else if (cfgObj.hat === 'tophat') {
          g.fillStyle = '#1E293B'; g.fillRect(42, 30, 36, 5); g.strokeRect(42, 30, 36, 5);
          g.fillRect(48, 13, 24, 18); g.strokeRect(48, 13, 24, 18);
        } else {
          g.fillStyle = '#3B82F6'; g.beginPath(); g.arc(60, 35, 16, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(60, 18, 4.5, 0, Math.PI * 2); g.fill(); g.stroke();
        }
        if (cfgObj.lightsOn !== false) {
          g.fillStyle = '#FCD34D';
          g.beginPath(); g.arc(24, 24, 3.5, 0, Math.PI * 2); g.arc(96, 28, 3.5, 0, Math.PI * 2); g.arc(20, 74, 3, 0, Math.PI * 2); g.fill();
        }
      }
    }
  }


  /* ==========================================================================
     PHẦN 7: ĐỘNG CƠ VẬT LÝ, THỜI TIẾT, ĐOÀN DIỄU HÀNH, PHÁO HOA & THỨC KHUYA
     ========================================================================== */
  var canvas = null;
  var ctx = null;
  var viewW = 360;
  var viewH = 640;
  var rafId = null;
  var lastFrameTs = 0;
  var elapsedSec = 0;

  var particles = [];
  var fireflies = [];
  var rockets = [];      // Pháo phóng từ dưới lên có đuôi sao chổi rồi nổ 2 tầng
  var fireworks = [];
  var clouds = [];
  var skyStars = [];     // Các vì sao lấp lánh dịu ở bầu trời đêm
  var collectibles = []; // Bao lì xì rơi, hộp quà Giáng sinh, thư Cú Tuyết
  var parades = [];      // Các đội thú cưng đang đi qua màn hình

  var treeSwayAngle = 0;
  var treeSwayVel = 0;
  var lastWindSec = 0;
  var lastParadeSec = -39; // Xuất hiện đợt đầu sau khoảng 6 giây cho sinh động
  var paradeCounter = 0;
  var fireworkBurstUntil = 0;
  var triggeredMung1Date = '';
  var triggeredSolarNYDate = '';
  var lastNewYear11Burst = 0;
  var lastXmasSleighSec = -25;
  var lastThemeDark = null;
  var lastArtStyle = null;
  var lastActiveSeason = '';
  var lastWidgetSig = '';
  var lastCountdownShown = -1;
  var modalClockTimer = null;

  // Đo chính xác mép trên của thanh đáy (.bottom-dock) để đoàn chibi đi ngay trên nó như sân khấu
  function getGroundY() {
    try {
      var dock = document.querySelector('.bottom-dock');
      if (dock) {
        var r = dock.getBoundingClientRect();
        if (r && r.top > 180 && r.top < viewH + 20) {
          return Math.round(r.top + 6);
        }
      }
    } catch (e) {}
    return viewH - (viewW < 560 ? 86 : 64);
  }

  // Trạng thái nhân vật thức khuya (00:30 - 04:00)
  var lateNightState = {
    active: false,
    timer: 0,
    duration: 9.5,
    kind: 'cat',
    forced: false
  };

  // Trạng thái bong bóng thoại nổi
  var bubbleTimer = null;

  function showBubbleAt(x, y, text, durationMs) {
    var el = document.getElementById('sdFloatingBubble');
    if (!el) return;
    el.textContent = text;
    el.style.display = 'block';
    var bw = Math.min(240, viewW - 24);
    var left = Math.max(12, Math.min(viewW - bw - 12, x - bw / 2));
    var top = Math.max(54, Math.min(viewH - 120, y - 54));
    el.style.left = left + 'px';
    el.style.top = top + 'px';
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () {
      el.style.display = 'none';
    }, durationMs || 3400);
  }

  function showWishPopup(title, body, badgeText) {
    var modal = document.getElementById('sdWishPopup');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sdWishPopup';
      modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.classList.remove('open');
      });
      document.body.appendChild(modal);
    }
    modal.innerHTML =
      '<div class="sd-wish-card">' +
        '<div style="font-size:11px;font-weight:800;color:#EC2B7A;margin-bottom:4px;letter-spacing:0.6px;">' + escHtml(badgeText || 'QUÀ TẶNG 4 MÙA') + '</div>' +
        '<h3 style="margin:0 0 8px;font-size:17px;font-weight:800;">' + escHtml(title) + '</h3>' +
        '<p style="margin:0 0 14px;font-size:13px;line-height:1.5;background:#FFF7ED;border:1.8px dashed #221A26;border-radius:12px;padding:10px;">' + escHtml(body) + '</p>' +
        '<button type="button" class="sd-chip hot" id="sdWishCloseBtn" style="padding:7px 20px;">Đóng lại</button>' +
      '</div>';
    modal.querySelector('#sdWishCloseBtn').addEventListener('click', function () {
      modal.classList.remove('open');
    });
    modal.classList.add('open');
  }

  function escHtml(str) {
    return String(str === null || typeof str === 'undefined' ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function randBetween(a, b) {
    return a + Math.random() * (b - a);
  }

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function resizeCanvas() {
    if (!canvas) return;
    viewW = window.innerWidth || 360;
    viewH = window.innerHeight || 640;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  /* --- 7A. SINH HẠT THỜI TIẾT THEO MÙA & CHU KỲ GIÓ 15s --- */
  function spawnTreeBurst(seasonCtx, originX, originY, count, fromTouch) {
    var ox = typeof originX === 'number' ? originX : randBetween(35, 190);
    var oy = typeof originY === 'number' ? originY : randBetween(30, 110);
    var s = seasonCtx.season;
    treeSwayVel += fromTouch ? 3.2 : 1.7;

    if (s === 'spring') {
      var pType = seasonCtx.springTreeMode === 'tet'
        ? (store.keepsakes.spring.treeType === 'mai' ? 'petal-mai' : 'petal-dao')
        : 'petal-sakura';
      for (var i = 0; i < count; i++) {
        particles.push({
          kind: pType,
          x: ox + randBetween(-38, 38),
          y: oy + randBetween(-20, 20),
          vx: randBetween(14, 34),
          vy: randBetween(18, 36),
          amp: randBetween(12, 26),
          freq: randBetween(1.4, 2.5),
          phase: randBetween(0, Math.PI * 2),
          rot: randBetween(0, Math.PI * 2),
          vrot: randBetween(-2.2, 2.2),
          tiltPhase: randBetween(0, Math.PI * 2),
          scale: randBetween(0.62, 0.95),
          alpha: 0.92,
          life: 0,
          maxLife: 14
        });
      }
      playSeasonalAudio('spring-wind');

    } else if (s === 'summer') {
      if (fromTouch) {
        // Rơi 1 quả chanh nhỏ tại vị trí tay chạm
        particles.push({
          kind: 'lemon-drop',
          x: ox, y: oy, vx: randBetween(-12, 20), vy: 45,
          gravity: 165, rot: 0, vrot: 4.5, scale: 0.85, alpha: 1, life: 0, maxLife: 4
        });
      }
      if (!seasonCtx.isSummerNight) {
        for (var j = 0; j < count + 2; j++) {
          particles.push({
            kind: seasonCtx.isChildrensDay ? 'bubble-rainbow' : 'bubble-cool',
            x: randBetween(20, viewW - 20),
            y: viewH + randBetween(10, 50),
            vx: randBetween(-10, 10),
            vy: randBetween(-58, -32),
            amp: randBetween(10, 22),
            freq: randBetween(1.2, 2.1),
            phase: randBetween(0, Math.PI * 2),
            scale: randBetween(0.65, 1.1),
            alpha: 0.85,
            life: 0,
            maxLife: 13
          });
        }
      }
      playSeasonalAudio('summer-wind');

    } else if (s === 'autumn') {
      var nLeaf = fromTouch ? Math.max(5, count) : Math.floor(randBetween(5, 8));
      for (var k = 0; k < nLeaf; k++) {
        particles.push({
          kind: k % 3 === 0 ? 'leaf-ginkgo' : 'leaf-maple',
          x: ox + randBetween(-42, 42),
          y: oy + randBetween(-18, 22),
          vx: randBetween(18, 42),
          vy: randBetween(26, 48),
          gravity: 8, // Độ trễ trọng lực rõ hơn cánh hoa xuân
          amp: randBetween(14, 28),
          freq: randBetween(1.0, 1.8),
          phase: randBetween(0, Math.PI * 2),
          rot: randBetween(0, Math.PI * 2),
          vrot: randBetween(-3.2, 3.2),
          tiltPhase: randBetween(0, Math.PI * 2),
          scale: randBetween(0.75, 1.08),
          alpha: 0.95,
          life: 0,
          maxLife: 15
        });
      }
      // Bụi nắng mật ong trôi lờ đờ
      for (var m = 0; m < 4; m++) {
        particles.push({
          kind: 'sun-dust',
          x: randBetween(10, viewW - 10),
          y: randBetween(40, viewH * 0.75),
          vx: randBetween(-6, 8),
          vy: randBetween(-5, 6),
          amp: 6, freq: 0.9, phase: randBetween(0, 6.28),
          scale: randBetween(0.6, 1.1), alpha: 0.72, life: 0, maxLife: 10
        });
      }
      playSeasonalAudio('autumn-wind');

    } else {
      // Mùa Đông: Rung tuyết từ cành thông + nghiêng bông tuyết 1 nhịp
      if (fromTouch) {
        particles.push({
          kind: 'pinecone',
          x: ox, y: oy, vx: randBetween(-10, 18), vy: 40,
          gravity: 170, rot: 0, vrot: 3.6, scale: 0.85, alpha: 1, life: 0, maxLife: 4
        });
      }
      for (var w = 0; w < count + 4; w++) {
        particles.push({
          kind: 'snow',
          layer: Math.floor(Math.random() * 3),
          x: ox + randBetween(-45, 55),
          y: oy + randBetween(-15, 25),
          vx: randBetween(16, 36),
          vy: randBetween(28, 56),
          amp: randBetween(6, 16),
          freq: randBetween(1.1, 2.0),
          phase: randBetween(0, Math.PI * 2),
          scale: randBetween(0.45, 1.0),
          alpha: 0.9,
          life: 0,
          maxLife: 14
        });
      }
      // Gió thổi nhẹ làm các hạt tuyết đang rơi nghiêng chéo một nhịp
      for (var si = 0; si < particles.length; si++) {
        if (particles[si].kind === 'snow') particles[si].vx += 18;
      }
      playSeasonalAudio('winter-wind');
    }
  }

  function spawnFireworkExplosion(x, y, instant) {
    var colors = ['#F43F5E', '#FACC15', '#38BDF8', '#A855F7', '#4ADE80', '#FB923C', '#FFFDF7'];
    var mainCol = pickOne(colors);
    var subCol = pickOne(colors);

    if (!instant) {
      rockets.push({
        x: x + randBetween(-26, 26),
        y: viewH - 20,
        targetX: x,
        targetY: y,
        col: mainCol,
        subCol: subCol,
        t: 0,
        dur: randBetween(0.42, 0.62),
        startX: x + randBetween(-26, 26),
        startY: viewH - 20,
        trail: []
      });
      playSeasonalAudio('firework-launch');
      return;
    }

    var bits = [];
    // Tầng ngoài rực rỡ (24 tia)
    for (var i = 0; i < 24; i++) {
      var ang = (Math.PI * 2 * i) / 24 + randBetween(-0.06, 0.06);
      var spd = randBetween(78, 148);
      bits.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        col: i % 2 === 0 ? mainCol : subCol,
        size: randBetween(2.6, 4.6),
        sparkle: i % 3 === 0
      });
    }
    // Tầng lõi nhụy vàng lấp lánh (12 tia)
    for (var j = 0; j < 12; j++) {
      var ang2 = (Math.PI * 2 * j) / 12 + 0.12;
      var spd2 = randBetween(32, 64);
      bits.push({
        x: x, y: y,
        vx: Math.cos(ang2) * spd2,
        vy: Math.sin(ang2) * spd2,
        col: '#FEF08A',
        size: randBetween(2.2, 3.6),
        sparkle: true
      });
    }
    fireworks.push({ life: 0, maxLife: 1.55, cx: x, cy: y, col: mainCol, bits: bits });
    playSeasonalAudio('firework');
  }

  function spawnCollectible(kind, x, y, payload) {
    collectibles.push({
      kind: kind, // 'envelope' | 'gift' | 'letter'
      x: x,
      y: y,
      vx: randBetween(-14, 14),
      vy: randBetween(34, 52),
      phase: randBetween(0, Math.PI * 2),
      payload: payload || {},
      life: 0,
      maxLife: 14
    });
  }

  /* --- 7B. ĐIỀU PHỐI ĐOÀN DIỄU HÀNH 45s & HỆ THỐNG KHÁCH HIẾM (COOLDOWN + PITY) --- */
  function pickRareGuestId(seasonCtx) {
    if (seasonCtx.season === 'spring') {
      return Math.random() < 0.6 ? 'goat' : 'luckycat';
    }
    if (seasonCtx.season === 'summer') return 'whale';
    if (seasonCtx.season === 'autumn') return seasonCtx.isTrungThuWeek ? 'jaderabbit' : 'fox';
    return 'owl';
  }

  function spawnRareGuest(seasonCtx, forced) {
    var rareId = pickRareGuestId(seasonCtx);
    var teamId = 'rare-' + rareId;
    var isSky = (rareId === 'whale' || rareId === 'owl');
    var yPos = isSky ? randBetween(72, 128) : (getGroundY() - 78);
    var dir = Math.random() < 0.5 ? 1 : -1;
    var startX = dir === 1 ? -115 : (viewW + 115);

    parades.push({
      teamId: teamId,
      rareId: rareId,
      isRare: true,
      x: startX,
      y: yPos,
      w: 104,
      h: 84,
      dir: dir,
      speed: rareId === 'whale' ? 32 : (rareId === 'owl' ? 56 : 44),
      frame: 0,
      frameTimer: 0,
      pose: 'walk',
      poseTimer: 0,
      jumpY: 0,
      jumpVy: 0,
      droppedGift: false
    });

    store.rareSeen[rareId] = (store.rareSeen[rareId] || 0) + 1;
    store.rarePity = 0;
    store.lastRareParadeIndex = paradeCounter;
    safeSaveStore();

    if (forced) {
      var info = RARE_CATALOG.filter(function (r) { return r.id === rareId; })[0];
      if (info) showBubbleAt(viewW * 0.5, isSky ? 140 : viewH - 140, 'Khách mời hiếm xuất hiện: ' + info.name + '!', 3200);
    }
  }

  function spawnParadeTeam(seasonCtx, specificTeamId, startOffset) {
    var s = seasonCtx.season;
    var teamId = specificTeamId;
    if (!teamId) {
      var teams = {
        spring: ['spring-cats', 'spring-dogs', 'spring-puppies'],
        summer: ['summer-crab', 'summer-surf', 'summer-cool'],
        autumn: ['autumn-squirrel', 'autumn-hedgehog', seasonCtx.isTrungThuWeek ? 'autumn-trungthu' : 'autumn-lantern'],
        winter: ['winter-penguin', 'winter-reindeer', 'winter-snowball']
      };
      var list = teams[s] || teams.spring;
      teamId = list[paradeCounter % list.length];
    }

    var dir = 1;
    var offset = startOffset || 0;
    var startX = -155 - offset;
    var baseSpeed = teamId === 'spring-puppies' ? 48 : (teamId === 'winter-penguin' ? 54 : 44);
    var initPose = (s === 'autumn' && seasonCtx.isHalloween && teamId === 'autumn-lantern') ? 'halloween' : 'walk';

    parades.push({
      teamId: teamId,
      isRare: false,
      x: startX,
      y: getGroundY() - 76,
      w: 148,
      h: 82,
      dir: dir,
      speed: baseSpeed,
      frame: 0,
      frameTimer: 0,
      pose: initPose,
      poseTimer: 0,
      jumpY: 0,
      jumpVy: 0,
      tripDone: false,
      progress: 0
    });
  }

  function triggerNextParade(seasonCtx) {
    paradeCounter += 1;
    // Kiểm tra Khách mời hiếm: tỷ lệ 8%, cooldown 2 chu kỳ, pity bảo đảm sau 12 lượt
    var sinceLastRare = paradeCounter - store.lastRareParadeIndex;
    var canRare = sinceLastRare >= 2;
    var hitRare = canRare && (store.rarePity >= 12 || Math.random() < 0.08);
    if (hitRare) {
      spawnRareGuest(seasonCtx, false);
    } else {
      store.rarePity += 1;
      safeSaveStore();
      spawnParadeTeam(seasonCtx, null, 0);
    }
  }

  function triggerMidnightCelebration() {
    fireworkBurstUntil = elapsedSec + 30;
    // Cả 3 đội Mèo - Chó - Cún đồng loạt kéo ra diễu hành cùng lúc!
    spawnParadeTeam({ season: 'spring' }, 'spring-cats', 0);
    spawnParadeTeam({ season: 'spring' }, 'spring-dogs', 165);
    spawnParadeTeam({ season: 'spring' }, 'spring-puppies', 330);
    // Thả 1 bao lì xì đặc biệt rơi từ trên xuống
    spawnCollectible('envelope', viewW * 0.5, 48, {
      special: true,
      title: 'Lì Xì Đặc Biệt ' + getTetYearInfo(getNow()).name + ' ' + getTetYearInfo(getNow()).solarYear,
      badge: 'KHOẢNH KHẮC GIAO THỪA 00:00',
      wish: pickOne(SPECIAL_NEWYEAR_WISHES).replace(/\{NAME\}/g, getTetYearInfo(getNow()).name).replace(/\{Y\}/g, getTetYearInfo(getNow()).solarYear)
    });
    spawnFireworkExplosion(viewW * 0.3, viewH * 0.22);
    spawnFireworkExplosion(viewW * 0.7, viewH * 0.26);
  }

  function triggerLateNightReminder(now, forced) {
    if (!forced && store.lastLateNightDate === now.dateKey) return;
    if (!forced) {
      store.lastLateNightDate = now.dateKey;
      safeSaveStore();
    }
    lateNightState.active = true;
    lateNightState.timer = 0;
    lateNightState.kind = Math.random() < 0.5 ? 'cat' : 'dog';
    lateNightState.forced = Boolean(forced);
  }

  /* --- 7E. SỰ KIỆN BẤT NGỜ v3.0: SAO BĂNG, MƯA RÀO & CẦU VỒNG, ĐÀN ÉN, DIỀU THU, CỰC QUANG, ĐÈN TRỜI,
         TRĂNG THEO PHA, NGÀY LỄ ĐẶC BIỆT, SINH NHẬT, QUÀ BÍ ẨN MỖI NGÀY & BÙNG NỔ MÙA --- */
  var surprises = [];
  var surpriseNextAt = { meteor: 20, rain: 50, swallow: 26, kite: 32, aurora: 42, lantern: 10 };
  var dailyGiftState = { nextTrySec: 75 };
  var previewOnce = {};
  var firstHintShown = {};
  var flockCaught = {};
  var flockCounter = 0;
  var lastSpecialFwSec = -30;
  var lastLanternWishSec = -100;
  var moonHit = { x: 0, y: 0, r: 0 };
  var surpriseNotice = '';

  function prefersReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function countSurprise(id) {
    var ex = store.extra.surprises;
    ex[id] = (ex[id] || 0) + 1;
    safeSaveStore();
  }

  function surpriseCountOf(type) {
    var n = 0;
    for (var i = 0; i < surprises.length; i++) {
      if (surprises[i].type === type) n++;
    }
    return n;
  }

  // Đánh dấu "mỗi ngày 1 lần": đồng hồ xem trước (Cỗ máy thời gian) chỉ ghi nhớ tạm trong RAM, không đụng dữ liệu thật
  function onceToday(kind, now) {
    var k = kind + '|' + now.dateKey;
    if (now.isPreview) {
      if (previewOnce[k]) return false;
      previewOnce[k] = true;
      return true;
    }
    if (store.extra.once[kind] === now.dateKey) return false;
    store.extra.once[kind] = now.dateKey;
    safeSaveStore();
    return true;
  }

  function isDailyClaimed(now) {
    if (now.isPreview) return Boolean(previewOnce['daily|' + now.dateKey]);
    return store.extra.once.daily === now.dateKey;
  }

  function getSpecialDay(now) {
    for (var i = 0; i < SPECIAL_DAYS.length; i++) {
      if (SPECIAL_DAYS[i].m === now.month && SPECIAL_DAYS[i].d === now.day) return SPECIAL_DAYS[i];
    }
    return null;
  }

  function isBirthdayToday(now) {
    var bd = store.settings.birthday;
    if (!bd || !bd.month || !bd.day) return false;
    var d = bd.day;
    if (bd.month === 2 && d === 29 && !isLeapYear(now.year)) d = 28;
    return now.month === bd.month && now.day === d;
  }

  function spawnConfettiBurst(x, y, n) {
    var count = store.settings.lowPower ? Math.ceil(n * 0.5) : n;
    for (var i = 0; i < count; i++) {
      var ang = randBetween(0, Math.PI * 2);
      var spd = randBetween(60, 220);
      particles.push({
        kind: 'confetti-' + Math.floor(randBetween(0, 6)),
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        gravity: 190,
        rot: randBetween(0, 6.28), vrot: randBetween(-9, 9),
        scale: randBetween(0.7, 1.05), alpha: 1, fade: true, life: 0, maxLife: randBetween(2.4, 3.6)
      });
    }
  }

  function spawnSparkleBurst(x, y, n) {
    for (var i = 0; i < n; i++) {
      var ang = randBetween(0, Math.PI * 2);
      var spd = randBetween(30, 120);
      particles.push({
        kind: 'sparkle', x: x, y: y,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        gravity: 40, rot: 0, vrot: randBetween(-3, 3),
        scale: randBetween(0.4, 0.85), alpha: 1, fade: true, life: 0, maxLife: randBetween(0.9, 1.6)
      });
    }
  }

  /* ---- Sao băng: chạm nhanh vào đầu sao hoặc vệt sáng để nhận điều ước ---- */
  function spawnMeteor(forced) {
    var ang = randBetween(0.42, 0.62);
    var spd = randBetween(420, 540);
    surprises.push({
      type: 'meteor',
      x: randBetween(viewW * 0.45, viewW * 0.98),
      y: randBetween(36, Math.max(90, viewH * 0.2)),
      vx: -Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 0, maxLife: randBetween(1.9, 2.5), trail: [], caught: false
    });
    playSeasonalAudio('meteor');
    if (forced || (store.extra.surprises.meteor < 2 && !firstHintShown.meteor)) {
      firstHintShown.meteor = true;
      showBubbleAt(viewW * 0.5, 120, 'Sao băng kìa! Chạm nhanh để ước nhé!', 2800);
    }
  }

  function catchMeteor(m, x, y) {
    m.caught = true;
    m.maxLife = Math.min(m.maxLife, m.life + 0.6);
    spawnSparkleBurst(m.x, m.y, 12);
    playSeasonalAudio('reward');
    countSurprise('meteor');
    showWishPopup('Điều ước đã được nhận!', pickOne(METEOR_WISHES), 'SAO BĂNG ĐIỀU ƯỚC');
  }

  /* ---- Mưa rào mùa Hạ rồi cầu vồng hiện ra ---- */
  function spawnRainShower() {
    surprises.push({ type: 'rain', life: 0, maxLife: randBetween(13, 17), drops: [] });
    playSeasonalAudio('rain');
    showBubbleAt(viewW * 0.5, 110, 'Mưa rào mùa Hạ! Mát quá... chờ xem cầu vồng nhé!', 3200);
  }

  function spawnRainbow() {
    var r = Math.min(viewW * 0.62, viewH * 0.5, 320);
    surprises.push({
      type: 'rainbow', life: 0, maxLife: 22,
      cx: viewW * randBetween(0.42, 0.58), cy: viewH * 0.55, r: r, caught: false
    });
    countSurprise('rainbow');
    playSeasonalAudio('chime');
    showBubbleAt(viewW * 0.5, 110, 'Cầu vồng kìa! Chạm vào để nhận lời chúc!', 3000);
  }

  /* ---- Đàn én báo xuân (Mùa Xuân ban ngày) ---- */
  function spawnSwallows() {
    var dir = Math.random() < 0.5 ? 1 : -1;
    var baseY = randBetween(84, Math.max(110, Math.min(190, viewH * 0.28)));
    var startX = dir === 1 ? -40 : viewW + 40;
    flockCounter += 1;
    for (var i = 0; i < 5; i++) {
      surprises.push({
        type: 'swallow', flock: flockCounter,
        x: startX - dir * i * 34,
        baseY: baseY + (i % 2 === 0 ? 1 : -1) * i * 7,
        y: baseY, dir: dir,
        speed: randBetween(72, 92), phase: randBetween(0, 6.28),
        flapT: randBetween(0, 6.28), react: 0, life: 0, maxLife: 70
      });
    }
    showBubbleAt(viewW * 0.5, 120, 'Đàn én báo xuân bay ngang qua kìa!', 2800);
  }

  /* ---- Diều giấy mùa Thu ---- */
  function spawnKite() {
    var cols = ['#F59E0B', '#EF4444', '#38BDF8', '#EC4899'];
    surprises.push({
      type: 'kite', x: viewW + 50, baseY: randBetween(96, Math.max(120, Math.min(190, viewH * 0.3))), y: 120,
      vx: -randBetween(46, 62), phase: randBetween(0, 6.28), rot: 0, spin: 0,
      col: pickOne(cols), caught: false, life: 0, maxLife: 80
    });
    showBubbleAt(viewW * 0.5, 120, 'Có gió thu rồi, diều giấy bay lên kìa!', 2800);
  }

  function popKite(k, x, y) {
    k.spin = 1.4;
    for (var i = 0; i < 8; i++) {
      particles.push({
        kind: i % 2 === 0 ? 'leaf-maple' : 'leaf-ginkgo',
        x: k.x + randBetween(-10, 10), y: k.y + randBetween(-8, 14),
        vx: randBetween(-30, 30), vy: randBetween(10, 50), gravity: 8,
        amp: randBetween(12, 22), freq: randBetween(1.0, 1.8), phase: randBetween(0, 6.28),
        rot: randBetween(0, 6.28), vrot: randBetween(-3, 3), tiltPhase: randBetween(0, 6.28),
        scale: randBetween(0.75, 1.0), alpha: 0.95, life: 0, maxLife: 8
      });
    }
    playSeasonalAudio('autumn-wind');
    if (!k.caught) {
      k.caught = true;
      countSurprise('kite');
      showWishPopup('Diều bay cao!', pickOne(KITE_WISHES), 'DIỀU GIẤY MÙA THU');
    } else {
      showBubbleAt(x, y, 'Diều quay vòng vòng, lá vàng rơi đầy trời!', 2000);
    }
  }

  /* ---- Cực quang (Mùa Đông ban đêm, hiếm) ---- */
  function spawnAurora() {
    surprises.push({ type: 'aurora', life: 0, maxLife: 30, caught: false });
    countSurprise('aurora');
    playSeasonalAudio('chime');
    showBubbleAt(viewW * 0.5, 150, 'Cực quang hiện ra! Hiếm lắm đó, chạm vào để nhận lời chúc!', 3400);
  }

  /* ---- Đèn trời đêm Mùng 1 / Rằm Âm lịch ---- */
  function spawnSkyLantern() {
    surprises.push({
      type: 'skylantern',
      x: randBetween(30, viewW - 30), y: viewH + 24,
      vy: randBetween(22, 34), phase: randBetween(0, 6.28),
      col: pickOne(['#F97316', '#EF4444', '#FACC15']),
      life: 0, maxLife: 60, popped: false
    });
  }

  /* ---- Bùng nổ mùa: nhấn giữ vật phẩm góc màn hình ---- */
  function triggerSeasonCombo(sctx, cx, cy) {
    var s = sctx.season;
    treeSwayVel += 4;
    countSurprise('combo');
    playSeasonalAudio('tada');
    spawnTreeBurst(sctx, viewW * 0.5, 40, 22, true);
    spawnConfettiBurst(cx, cy, 18);
    spawnSparkleBurst(cx, cy, 8);
    if (s === 'summer') {
      for (var i = 0; i < 10; i++) {
        particles.push({
          kind: 'bubble-rainbow', x: randBetween(20, viewW - 20), y: viewH + randBetween(6, 40),
          vx: randBetween(-10, 10), vy: randBetween(-70, -40), amp: 14, freq: 1.4,
          phase: randBetween(0, 6.28), scale: randBetween(0.8, 1.2), alpha: 0.85, life: 0, maxLife: 12
        });
      }
    } else if (s === 'spring') {
      spawnFireworkExplosion(viewW * 0.5, viewH * 0.24, false);
    }
    showBubbleAt(cx, Math.max(120, cy - 20), COMBO_TEXT[s] || COMBO_TEXT.spring, 2800);
    if (Math.random() < 0.25 && parades.length < 2) {
      spawnRareGuest(sctx, true);
    }
  }

  /* ---- Ngày lễ đặc biệt & Sinh nhật ---- */
  function celebrateSpecialDay(sd) {
    spawnCollectible('gift', randBetween(viewW * 0.3, viewW * 0.7), 48, { title: sd.title, badge: sd.badge, wish: sd.wish });
    collectibles[collectibles.length - 1].maxLife = 40;
    if (sd.kind === 'firework') {
      fireworkBurstUntil = Math.max(fireworkBurstUntil, elapsedSec + 12);
    } else {
      spawnConfettiBurst(viewW * 0.5, viewH * 0.3, 14);
    }
    playSeasonalAudio('tada');
    countSurprise('special');
    showBubbleAt(viewW * 0.5, 120, sd.title + '!', 3200);
  }

  function celebrateBirthday(now, forced) {
    var bd = store.settings.birthday;
    var nm = bd && bd.name ? bd.name : '';
    spawnConfettiBurst(viewW * 0.3, viewH * 0.35, 26);
    spawnConfettiBurst(viewW * 0.7, viewH * 0.3, 26);
    fireworkBurstUntil = Math.max(fireworkBurstUntil, elapsedSec + 10);
    spawnCollectible('cake', viewW * 0.5, 48, {
      title: 'Chúc mừng sinh nhật' + (nm ? ', ' + nm : '') + '!',
      badge: 'SINH NHẬT RỰC RỠ',
      wish: pickOne(BIRTHDAY_WISHES)
    });
    collectibles[collectibles.length - 1].maxLife = 40;
    playSeasonalAudio('tada');
    countSurprise('birthday');
    showBubbleAt(viewW * 0.5, 120, 'Sinh nhật vui vẻ' + (nm ? ' ' + nm : '') + '!', 3400);
  }

  /* ---- Quà bí ẩn mỗi ngày + Quẻ ngày + Chuỗi ngày liên tiếp ---- */
  function buildFortune(now) {
    var season = getSeasonContext(now).season;
    var h = hashStr(now.dateKey + '|' + season);
    var lines = FORTUNES[season] || FORTUNES.spring;
    var lc = LUCKY_COLORS[(h >>> 3) % LUCKY_COLORS.length];
    return { text: lines[h % lines.length], colorName: lc.n, number: (h % 99) + 1 };
  }

  function claimDailyGift(pl) {
    var n = getNow();
    var f = buildFortune(n);
    var st = store.extra.streak;
    var prefix = '';
    var milestone = false;
    if (n.isPreview) {
      previewOnce['daily|' + n.dateKey] = true;
      pl.title = 'Quà Bí Ẩn (Xem trước)';
      pl.badge = 'KHÔNG TÍNH VÀO CHUỖI THẬT';
    } else {
      var today = dayIndexFromKey(n.dateKey);
      var last = st.lastDate ? dayIndexFromKey(st.lastDate) : -9999;
      if (last === today) {
        // đã tính hôm nay rồi
      } else if (today - last === 1) {
        st.count += 1;
      } else {
        if (last !== -9999) prefix = 'Chuỗi cũ đã ngắt, mình bắt đầu lại nhé. ';
        st.count = 1;
      }
      st.lastDate = n.dateKey;
      st.best = Math.max(st.best, st.count);
      store.extra.once.daily = n.dateKey;
      milestone = [3, 7, 14, 30, 50, 100, 200, 365].indexOf(st.count) !== -1;
      if (milestone && st.badges.indexOf(st.count) === -1) st.badges.push(st.count);
      pl.title = milestone ? ('Chuỗi ' + st.count + ' ngày liên tiếp!') : 'Quà Bí Ẩn Hôm Nay';
      pl.badge = 'CHUỖI ' + st.count + ' NGÀY';
    }
    pl.wish = prefix + f.text + ' • Màu may mắn: ' + f.colorName + ' • Con số may mắn: ' + f.number;
    countSurprise('daily');
    if (milestone) {
      fireworkBurstUntil = Math.max(fireworkBurstUntil, elapsedSec + 8);
      spawnConfettiBurst(viewW * 0.5, viewH * 0.3, 30);
      playSeasonalAudio('tada');
    }
    safeSaveStore();
  }

  function claimDailyGiftNow() {
    var n = getNow();
    if (isDailyClaimed(n)) {
      surpriseNotice = 'Hôm nay bạn đã mở quà rồi, mai quay lại nhé!';
      return false;
    }
    var pl = { title: '', wish: '', badge: '' };
    claimDailyGift(pl);
    collectibles = collectibles.filter(function (c) { return !(c.payload && c.payload.daily); });
    playSeasonalAudio('reward');
    showWishPopup(pl.title, pl.wish, pl.badge);
    return true;
  }

  function updateDailyGift(now) {
    if (isDailyClaimed(now)) return;
    if (elapsedSec < dailyGiftState.nextTrySec) return;
    for (var i = 0; i < collectibles.length; i++) {
      if (collectibles[i].payload && collectibles[i].payload.daily) return;
    }
    spawnCollectible('gift', randBetween(viewW * 0.25, viewW * 0.75), 48, {
      daily: true,
      title: 'Quà Bí Ẩn Hôm Nay',
      badge: 'QUÀ MỖI NGÀY',
      wish: '',
      onClaim: claimDailyGift
    });
    collectibles[collectibles.length - 1].maxLife = 45;
    dailyGiftState.nextTrySec = elapsedSec + 50;
    showBubbleAt(viewW * 0.5, 120, 'Có hộp quà bí ẩn rơi xuống! Chạm để mở nhé!', 3000);
  }

  // Cho phép kích hoạt thủ công mọi bất ngờ (nút Thử ngay & public API), bỏ qua điều kiện mùa/giờ
  function forceSurprise(type) {
    var now = getNow();
    var sctx = getSeasonContext(now);
    if (type === 'meteor') {
      spawnMeteor(true);
      setTimeout(function () { spawnMeteor(false); }, 900);
    } else if (type === 'rain') {
      spawnRainShower();
    } else if (type === 'swallow') {
      spawnSwallows();
    } else if (type === 'kite') {
      spawnKite();
    } else if (type === 'aurora') {
      spawnAurora();
    } else if (type === 'lantern') {
      for (var i = 0; i < 4; i++) {
        spawnSkyLantern();
        surprises[surprises.length - 1].y = viewH + 24 + i * 46;
      }
      showBubbleAt(viewW * 0.5, 120, 'Đèn trời bay lên! Chạm vào để gửi điều ước!', 3000);
    } else if (type === 'birthday') {
      celebrateBirthday(now, true);
    } else if (type === 'special') {
      celebrateSpecialDay(getSpecialDay(now) || SPECIAL_DAYS[0]);
    } else if (type === 'combo') {
      triggerSeasonCombo(sctx, viewW * 0.5, viewH * 0.5);
    }
  }

  /* ---- Cập nhật mọi sự kiện bất ngờ theo từng khung hình ---- */
  function updateSpecialMoments(dt, now, sctx) {
    var sd = getSpecialDay(now);
    var bdToday = isBirthdayToday(now);
    if (elapsedSec > 5) {
      if (sd && onceToday('special', now)) celebrateSpecialDay(sd);
      if (bdToday && onceToday('birthday', now)) celebrateBirthday(now, false);
      updateDailyGift(now);
    }
    var low = store.settings.lowPower;
    var cap = low ? 10 : 20;
    if (sd && particles.length < cap) {
      if (sd.kind === 'firework') {
        if (elapsedSec - lastSpecialFwSec > 14) {
          lastSpecialFwSec = elapsedSec;
          spawnFireworkExplosion(randBetween(viewW * 0.2, viewW * 0.8), randBetween(70, Math.max(100, viewH * 0.3)), false);
        }
      } else if (Math.random() < dt * (low ? 0.9 : 1.8)) {
        if (sd.kind === 'heart') {
          particles.push({
            kind: 'heart', x: randBetween(20, viewW - 20), y: viewH + 10,
            vx: randBetween(-8, 8), vy: -randBetween(34, 60), amp: 10, freq: 1.5,
            phase: randBetween(0, 6.28), scale: randBetween(0.7, 1.05), alpha: 0.9, life: 0, maxLife: 16
          });
        } else {
          particles.push({
            kind: sd.kind, x: randBetween(10, viewW - 10), y: -16,
            vx: randBetween(-10, 10), vy: randBetween(26, 46), gravity: 2,
            amp: randBetween(10, 20), freq: randBetween(1.0, 1.8), phase: randBetween(0, 6.28),
            rot: randBetween(0, 6.28), vrot: randBetween(-2, 2), tiltPhase: randBetween(0, 6.28),
            scale: randBetween(0.7, 1.0), alpha: 0.95, life: 0, maxLife: 14
          });
        }
      }
    }
    if (bdToday && particles.length < cap && Math.random() < dt * (low ? 1.2 : 2.4)) {
      particles.push({
        kind: 'confetti-' + Math.floor(randBetween(0, 6)), x: randBetween(10, viewW - 10), y: -12,
        vx: randBetween(-16, 16), vy: randBetween(50, 90), amp: randBetween(8, 18), freq: randBetween(1.2, 2.2),
        phase: randBetween(0, 6.28), rot: randBetween(0, 6.28), vrot: randBetween(-5, 5),
        scale: randBetween(0.7, 1.0), alpha: 1, life: 0, maxLife: 12
      });
    }
  }

  function updateSurprises(dt, now, sctx) {
    if (!store.settings.enabled) return;
    if (store.settings.surprises === false) {
      if (surprises.length) surprises = [];
      return;
    }
    updateSpecialMoments(dt, now, sctx);

    var night = sctx.isNight;
    var day = sctx.isDay;
    var s = sctx.season;

    // 1. Lịch phát sinh: điều kiện sai thì chỉ dời lịch ngắn, không dồn sự kiện
    if (elapsedSec >= surpriseNextAt.meteor) {
      if (night && surpriseCountOf('meteor') < 2) {
        spawnMeteor(false);
        surpriseNextAt.meteor = elapsedSec + randBetween(38, 95);
      } else {
        surpriseNextAt.meteor = elapsedSec + 12;
      }
    }
    if (elapsedSec >= surpriseNextAt.rain) {
      if (s === 'summer' && day && !surpriseCountOf('rain') && !surpriseCountOf('rainbow')) {
        spawnRainShower();
        surpriseNextAt.rain = elapsedSec + randBetween(130, 260);
      } else {
        surpriseNextAt.rain = elapsedSec + 15;
      }
    }
    if (elapsedSec >= surpriseNextAt.swallow) {
      if (s === 'spring' && day && !surpriseCountOf('swallow')) {
        spawnSwallows();
        surpriseNextAt.swallow = elapsedSec + randBetween(90, 180);
      } else {
        surpriseNextAt.swallow = elapsedSec + 15;
      }
    }
    if (elapsedSec >= surpriseNextAt.kite) {
      if (s === 'autumn' && day && !surpriseCountOf('kite')) {
        spawnKite();
        surpriseNextAt.kite = elapsedSec + randBetween(100, 200);
      } else {
        surpriseNextAt.kite = elapsedSec + 15;
      }
    }
    if (elapsedSec >= surpriseNextAt.aurora) {
      if (s === 'winter' && night && !surpriseCountOf('aurora')) {
        spawnAurora();
        surpriseNextAt.aurora = elapsedSec + randBetween(150, 300);
      } else {
        surpriseNextAt.aurora = elapsedSec + 20;
      }
    }
    if (elapsedSec >= surpriseNextAt.lantern) {
      if (sctx.isRamNight && surpriseCountOf('skylantern') < 5) {
        spawnSkyLantern();
        surpriseNextAt.lantern = elapsedSec + randBetween(7, 14);
      } else {
        surpriseNextAt.lantern = elapsedSec + 10;
      }
    }

    // 2. Cập nhật từng thực thể
    var low = store.settings.lowPower;
    for (var i = surprises.length - 1; i >= 0; i--) {
      var e = surprises[i];
      e.life += dt;
      var dead = false;
      if (e.type === 'meteor') {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.vx *= (1 - 0.3 * dt);
        e.vy *= (1 - 0.3 * dt);
        e.trail.push({ x: e.x, y: e.y });
        if (e.trail.length > 16) e.trail.shift();
        dead = e.life > e.maxLife || e.x < -90 || e.y > viewH + 90;
      } else if (e.type === 'rain') {
        var k = e.life < 2 ? e.life / 2 : (e.life > e.maxLife - 2.5 ? Math.max(0, (e.maxLife - e.life) / 2.5) : 1);
        var want = 150 * k * dt * (low ? 0.5 : 1);
        var n = Math.floor(want) + (Math.random() < (want - Math.floor(want)) ? 1 : 0);
        for (var di = 0; di < n && e.drops.length < (low ? 60 : 120); di++) {
          e.drops.push({ x: randBetween(-20, viewW + 40), y: -12, vy: randBetween(520, 760), len: randBetween(10, 18) });
        }
        for (var dj = e.drops.length - 1; dj >= 0; dj--) {
          var d = e.drops[dj];
          d.y += d.vy * dt;
          d.x -= d.vy * 0.12 * dt;
          if (d.y > viewH + 20) e.drops.splice(dj, 1);
        }
        if (e.life > e.maxLife) {
          dead = true;
          spawnRainbow();
        }
      } else if (e.type === 'swallow') {
        e.x += e.dir * e.speed * dt;
        if (e.react > 0) e.react -= dt;
        e.flapT += dt * (e.react > 0 ? 22 : 13);
        e.y = e.baseY + Math.sin(e.life * 1.6 + e.phase) * (e.react > 0 ? 18 : 9) - (e.react > 0 ? 10 : 0);
        dead = e.life > e.maxLife || (e.dir === 1 && e.x > viewW + 70) || (e.dir === -1 && e.x < -70);
      } else if (e.type === 'kite') {
        e.x += e.vx * dt;
        e.y = e.baseY + Math.sin(e.life * 0.9 + e.phase) * 22;
        if (e.spin > 0) {
          e.spin -= dt;
          e.rot += 12 * dt;
        } else {
          e.rot = Math.sin(e.life * 1.6 + e.phase) * 0.25;
        }
        dead = e.life > e.maxLife || e.x < -90;
      } else if (e.type === 'skylantern') {
        e.y -= e.vy * dt;
        e.x += Math.sin(e.life * 0.9 + e.phase) * 14 * dt;
        dead = e.life > e.maxLife || e.y < -60;
      } else if (e.type === 'rainbow' || e.type === 'aurora') {
        dead = e.life > e.maxLife;
      }
      if (dead) surprises.splice(i, 1);
    }
  }

  /* ---- Vẽ ---- */
  function drawSwallowShape(g, x, y, dir, flap, isPx, dark) {
    g.save();
    g.translate(x, y);
    if (dir === -1) g.scale(-1, 1);
    var body = dark ? '#E2E8F0' : '#1E293B';
    if (isPx) {
      var u = 3;
      var up = flap > 0;
      g.fillStyle = body;
      g.fillRect(-3 * u, 0, 6 * u, u);          // thân
      g.fillRect(3 * u, -u, u, 2 * u);          // đầu
      g.fillRect(-4 * u, -u, u, u);             // đuôi chẻ
      g.fillRect(-4 * u, u, u, u);
      g.fillRect(-5 * u, -2 * u, u, u);
      g.fillRect(-5 * u, 2 * u, u, u);
      if (up) {
        g.fillRect(-u, -u, 2 * u, u); g.fillRect(0, -2 * u, 2 * u, u); g.fillRect(u, -3 * u, 2 * u, u);
      } else {
        g.fillRect(-u, 2 * u, 2 * u, u); g.fillRect(0, 3 * u, 2 * u, u); g.fillRect(u, 4 * u, 2 * u, u);
      }
      g.fillStyle = '#F8FAFC';
      g.fillRect(-u, u, 3 * u, u);              // bụng trắng
      g.fillStyle = '#EF4444';
      g.fillRect(4 * u, 0, u, u);               // má đỏ
    } else {
      var w = flap * 9;
      g.fillStyle = body;
      g.beginPath(); g.ellipse(0, 0, 8, 3.4, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(8, -0.5, 2.8, 0, Math.PI * 2); g.fill();
      g.beginPath();
      g.moveTo(-7, 0); g.lineTo(-15, -3); g.lineTo(-11, 0.5); g.lineTo(-15, 4);
      g.closePath(); g.fill();
      g.beginPath();
      g.moveTo(-2, -1);
      g.quadraticCurveTo(-1, -6 - w, 6, -9 - w);
      g.quadraticCurveTo(2, -4, 3, -1);
      g.closePath(); g.fill();
      g.fillStyle = '#F8FAFC';
      g.beginPath(); g.ellipse(2, 1.6, 4.6, 1.6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#EF4444';
      g.fillRect(8.4, -1.2, 2.4, 2.2);
    }
    g.restore();
  }

  function drawKiteShape(g, k, isPx) {
    g.save();
    // dây diều kéo xuống góc dưới
    g.strokeStyle = 'rgba(34, 26, 38, 0.45)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(k.x, k.y + 22);
    g.quadraticCurveTo(k.x + 40, (k.y + viewH) / 2 - 30, k.x + 90, viewH + 10);
    g.stroke();
    g.translate(k.x, k.y);
    if (isPx) {
      var rows = [1, 3, 5, 7, 7, 5, 3, 1];
      var ku = 5;
      g.fillStyle = k.col;
      for (var r = 0; r < rows.length; r++) {
        g.fillRect(-Math.round(rows[r] * ku / 2), -4 * ku + r * ku, rows[r] * ku, ku);
      }
      g.fillStyle = '#221A26';
      g.fillRect(-1, -4 * ku, 2, 8 * ku);
      g.fillRect(-Math.round(3.5 * ku), -ku, 7 * ku, 2);
      g.fillStyle = '#7C2D12';
      for (var t = 0; t < 4; t++) g.fillRect(Math.round(Math.sin(k.life * 3 + t) * 5) - 2, 4 * ku + 4 + t * 7, 5, 5);
    } else {
      g.scale(1.3, 1.3);
      g.rotate(k.rot);
      g.fillStyle = k.col; g.strokeStyle = '#221A26'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(0, -20); g.lineTo(14, -2); g.lineTo(0, 22); g.lineTo(-14, -2); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 22); g.moveTo(-14, -2); g.lineTo(14, -2); g.stroke();
      g.strokeStyle = '#7C2D12'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(0, 22);
      for (var q = 1; q <= 6; q++) g.lineTo(Math.sin(k.life * 3 + q) * 5, 22 + q * 5);
      g.stroke();
      g.fillStyle = '#EF4444';
      for (var b = 2; b <= 6; b += 2) {
        g.beginPath(); g.arc(Math.sin(k.life * 3 + b) * 5, 22 + b * 5, 2.2, 0, Math.PI * 2); g.fill();
      }
    }
    g.restore();
  }

  function hexToRgbStr(hex) {
    var n = parseInt(hex.slice(1), 16);
    return ((n >> 16) & 255) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255);
  }

  function surpriseFade(e, inSec, outSec) {
    if (e.life < inSec) return e.life / inSec;
    if (e.life > e.maxLife - outSec) return Math.max(0, (e.maxLife - e.life) / outSec);
    return 1;
  }

  function drawSurprises(now, sctx, isPx) {
    if (!surprises.length || store.settings.surprises === false) return;
    var dark = isDarkHostTheme();
    var order = ['rain', 'aurora', 'rainbow', 'skylantern', 'swallow', 'kite', 'meteor'];
    for (var oi = 0; oi < order.length; oi++) {
      for (var i = 0; i < surprises.length; i++) {
        var e = surprises[i];
        if (e.type !== order[oi]) continue;
        ctx.save();
        if (e.type === 'rain') {
          var rk = surpriseFade(e, 2, 2.5);
          ctx.fillStyle = 'rgba(30, 58, 95, ' + (0.10 * rk).toFixed(3) + ')';
          ctx.fillRect(0, 0, viewW, viewH);
          if (isPx) {
            ctx.fillStyle = '#7DD3FC';
            for (var a = 0; a < e.drops.length; a++) {
              ctx.fillRect(Math.round(e.drops[a].x / 3) * 3, Math.round(e.drops[a].y / 3) * 3, 3, 9);
            }
          } else {
            ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            for (var b = 0; b < e.drops.length; b++) {
              var dp = e.drops[b];
              ctx.moveTo(dp.x, dp.y);
              ctx.lineTo(dp.x - dp.len * 0.12, dp.y + dp.len);
            }
            ctx.stroke();
          }
        } else if (e.type === 'aurora') {
          var ak = surpriseFade(e, 3.5, 4.5);
          var baseY = viewH < 480 ? 50 : 62;
          var bands = [
            { c: '52, 211, 153', off: 0, amp: 16 },
            { c: '34, 211, 238', off: 22, amp: 13 },
            { c: '167, 139, 250', off: 44, amp: 11 }
          ];
          for (var bi = 0; bi < bands.length; bi++) {
            var bd = bands[bi];
            if (isPx) {
              ctx.fillStyle = 'rgba(' + bd.c + ', ' + (0.30 * ak).toFixed(3) + ')';
              for (var x = 0; x < viewW; x += 6) {
                var yy = baseY + bd.off + Math.sin(x * 0.014 + e.life * 0.9 + bi * 1.7) * bd.amp;
                var hh = 56 + Math.sin(x * 0.02 + e.life * 0.6 + bi) * 18;
                ctx.fillRect(x, Math.round(yy / 6) * 6, 6, Math.round(hh / 6) * 6);
              }
            } else {
              var gr = ctx.createLinearGradient(0, baseY + bd.off - 30, 0, baseY + bd.off + 130);
              gr.addColorStop(0, 'rgba(' + bd.c + ', 0)');
              gr.addColorStop(0.35, 'rgba(' + bd.c + ', ' + (0.42 * ak).toFixed(3) + ')');
              gr.addColorStop(1, 'rgba(' + bd.c + ', 0)');
              ctx.fillStyle = gr;
              ctx.beginPath();
              var tops = [];
              for (var tx = 0; tx <= viewW + 12; tx += 12) {
                tops.push({ x: tx, y: baseY + bd.off + Math.sin(tx * 0.012 + e.life * 0.9 + bi * 1.7) * bd.amp });
              }
              ctx.moveTo(tops[0].x, tops[0].y);
              for (var tj = 1; tj < tops.length; tj++) ctx.lineTo(tops[tj].x, tops[tj].y);
              for (var bj = tops.length - 1; bj >= 0; bj--) {
                ctx.lineTo(tops[bj].x, tops[bj].y + 90 + Math.sin(tops[bj].x * 0.02 + e.life * 0.6 + bi) * 20);
              }
              ctx.closePath();
              ctx.fill();
            }
          }
        } else if (e.type === 'rainbow') {
          var kk = surpriseFade(e, 2.2, 3.5);
          var cols = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#38BDF8', '#6366F1', '#A855F7'];
          var bw = viewW < 540 ? 5 : 8;
          var fadeLen = e.r * 0.4;
          for (var ci = 0; ci < 7; ci++) {
            var rr = e.r - ci * bw;
            if (isPx) {
              ctx.fillStyle = cols[ci];
              for (var off = 0; off < bw; off += 4) {
                var rq = rr - off;
                var step = 4 / rq;
                for (var ang = Math.PI; ang <= Math.PI * 2 + 0.001; ang += step) {
                  var by = Math.round((e.cy + Math.sin(ang) * rq) / 4) * 4;
                  ctx.globalAlpha = 0.62 * kk * Math.max(0, Math.min(1, (e.cy - by) / fadeLen));
                  ctx.fillRect(Math.round((e.cx + Math.cos(ang) * rq) / 4) * 4, by, 4, 4);
                }
              }
            } else {
              var rgb = hexToRgbStr(cols[ci]);
              var rg = ctx.createLinearGradient(0, e.cy - e.r, 0, e.cy);
              rg.addColorStop(0, 'rgba(' + rgb + ', ' + (0.62 * kk).toFixed(3) + ')');
              rg.addColorStop(Math.max(0, 1 - fadeLen / e.r), 'rgba(' + rgb + ', ' + (0.62 * kk).toFixed(3) + ')');
              rg.addColorStop(1, 'rgba(' + rgb + ', 0)');
              ctx.strokeStyle = rg;
              ctx.lineWidth = bw + 0.6;
              ctx.beginPath();
              ctx.arc(e.cx, e.cy, rr, Math.PI, Math.PI * 2);
              ctx.stroke();
            }
          }
        } else if (e.type === 'skylantern') {
          ctx.globalAlpha = Math.min(1, e.life / 1.2) * 0.92;
          ctx.translate(e.x, e.y);
          ctx.rotate(Math.sin(e.life * 0.9 + e.phase) * 0.08);
          drawRedLantern(ctx, 0, 0, 11, true, e.col);
        } else if (e.type === 'swallow') {
          drawSwallowShape(ctx, e.x, e.y, e.dir, Math.sin(e.flapT), isPx, dark);
        } else if (e.type === 'kite') {
          drawKiteShape(ctx, e, isPx);
        } else if (e.type === 'meteor') {
          var ma = Math.max(0, 1 - e.life / e.maxLife);
          for (var mi = 1; mi < e.trail.length; mi++) {
            var tt = mi / e.trail.length;
            if (isPx) {
              ctx.fillStyle = 'rgba(254, 249, 195, ' + (tt * ma).toFixed(3) + ')';
              ctx.fillRect(Math.round(e.trail[mi].x / 3) * 3, Math.round(e.trail[mi].y / 3) * 3, 3, 3);
            } else {
              ctx.strokeStyle = 'rgba(254, 249, 195, ' + (tt * ma).toFixed(3) + ')';
              ctx.lineWidth = 1 + 2.4 * tt;
              ctx.beginPath();
              ctx.moveTo(e.trail[mi - 1].x, e.trail[mi - 1].y);
              ctx.lineTo(e.trail[mi].x, e.trail[mi].y);
              ctx.stroke();
            }
          }
          setCanvasSmoothing(ctx, !isPx);
          ctx.globalAlpha = ma;
          ctx.drawImage(getParticleSprite('sparkle'), e.x - 15, e.y - 15, 30, 30);
        }
        ctx.restore();
      }
    }
  }

  /* ---- Trăng theo pha Âm lịch (ban đêm) ---- */
  function getMoonSprite(day, monthDays) {
    return getCachedSprite('moon|' + day + '|' + monthDays, 56, 56, function (g, w, h, dark) {
      var phase = Math.max(0, Math.min(0.999, (day - 1) / monthDays));
      var r = 20;
      g.translate(28, 28);
      var halo = g.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 1.4);
      halo.addColorStop(0, 'rgba(254, 243, 199, 0.35)');
      halo.addColorStop(1, 'rgba(254, 243, 199, 0)');
      g.fillStyle = halo;
      g.beginPath(); g.arc(0, 0, r * 1.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = dark ? 'rgba(148, 163, 184, 0.30)' : 'rgba(71, 85, 105, 0.30)';
      g.strokeStyle = dark ? '#CBD5E1' : '#334155';
      g.lineWidth = 1.3;
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.stroke();
      var waxing = phase <= 0.5;
      var pp = waxing ? phase : 1 - phase;
      var kx = Math.cos(pp * 2 * Math.PI);
      g.save();
      if (!waxing) g.scale(-1, 1);
      g.fillStyle = '#FEF3C7';
      g.beginPath();
      g.arc(0, 0, r - 0.8, -Math.PI / 2, Math.PI / 2, false);
      g.ellipse(0, 0, Math.max(0.01, Math.abs(kx)) * (r - 0.8), r - 0.8, 0, Math.PI / 2, -Math.PI / 2, kx > 0);
      g.closePath();
      g.fill();
      g.restore();
    });
  }

  function getMoonPhaseName(day) {
    if (day === 1) return 'trăng non (sóc)';
    if (day <= 6) return 'trăng lưỡi liềm đầu tháng';
    if (day <= 9) return 'trăng bán nguyệt đầu tháng';
    if (day <= 13) return 'trăng khuyết đầu tháng';
    if (day <= 16) return 'trăng tròn (vọng)';
    if (day <= 21) return 'trăng khuyết cuối tháng';
    if (day <= 24) return 'trăng bán nguyệt cuối tháng';
    if (day <= 29) return 'trăng lưỡi liềm cuối tháng';
    return 'trăng tối cuối tháng';
  }

  function drawMoonPhase(now, sctx, isPx) {
    moonHit.r = 0;
    if (!store.settings.enabled || store.settings.surprises === false || !sctx.isNight) return;
    if (sctx.season === 'autumn' && sctx.isTrungThuWeek) return;
    var lu = now.lunar;
    var day = Math.max(1, Math.min(30, lu.day));
    var sp = getMoonSprite(day, lu.monthDays || 30);
    var size = viewW < 540 ? 44 : 56;
    var mx = viewW - (viewW < 540 ? 32 : 48) - (sctx.isHalloween ? 76 : 0);
    var my = viewW < 540 ? 86 : 92;
    ctx.save();
    setCanvasSmoothing(ctx, !isPx);
    ctx.globalAlpha = 0.92;
    ctx.drawImage(sp, mx - size / 2, my - size / 2, size, size);
    ctx.restore();
    moonHit.x = mx; moonHit.y = my; moonHit.r = size * 0.55;
  }

  /* ---- Chạm vào các sự kiện bất ngờ ---- */
  function handleSurpriseTap(x, y, sctx, now) {
    if (store.settings.surprises === false) return false;
    for (var i = surprises.length - 1; i >= 0; i--) {
      var e = surprises[i];
      if (e.type === 'meteor' && !e.caught) {
        var hit = Math.hypot(x - e.x, y - e.y) <= 56;
        for (var t = 0; !hit && t < e.trail.length; t += 2) {
          if (Math.hypot(x - e.trail[t].x, y - e.trail[t].y) <= 40) hit = true;
        }
        if (hit) { catchMeteor(e, x, y); return true; }
      } else if (e.type === 'swallow') {
        if (Math.hypot(x - e.x, y - e.y) <= 34) {
          spawnSparkleBurst(e.x, e.y, 6);
          for (var p = 0; p < 6; p++) {
            particles.push({
              kind: 'petal-sakura', x: e.x, y: e.y,
              vx: randBetween(-30, 30), vy: randBetween(10, 40), gravity: 6,
              amp: randBetween(10, 18), freq: randBetween(1.0, 1.8), phase: randBetween(0, 6.28),
              rot: randBetween(0, 6.28), vrot: randBetween(-3, 3), tiltPhase: randBetween(0, 6.28),
              scale: randBetween(0.7, 0.95), alpha: 0.95, life: 0, maxLife: 8
            });
          }
          for (var j = 0; j < surprises.length; j++) {
            if (surprises[j].type === 'swallow' && surprises[j].flock === e.flock) surprises[j].react = 1.4;
          }
          if (!flockCaught[e.flock]) {
            flockCaught[e.flock] = true;
            countSurprise('swallow');
            playSeasonalAudio('chime');
            showWishPopup('Én báo xuân về!', pickOne(SWALLOW_WISHES), 'ÉN BÁO XUÂN');
          } else {
            showBubbleAt(x, y, 'Én vỗ cánh chào bạn!', 1800);
          }
          return true;
        }
      } else if (e.type === 'kite') {
        if (Math.hypot(x - e.x, y - e.y) <= 42) { popKite(e, x, y); return true; }
      } else if (e.type === 'skylantern' && !e.popped) {
        if (Math.hypot(x - e.x, y - e.y) <= 30) {
          e.popped = true;
          e.maxLife = Math.min(e.maxLife, e.life + 0.5);
          spawnSparkleBurst(e.x, e.y, 10);
          if (elapsedSec - lastLanternWishSec > 40) {
            lastLanternWishSec = elapsedSec;
            countSurprise('lantern');
            playSeasonalAudio('chime');
            showWishPopup('Điều ước đã bay lên!', pickOne(LANTERN_WISHES), 'ĐÈN TRỜI ĐÊM RẰM');
          } else {
            showBubbleAt(x, y, 'Đèn bay lên mang theo điều ước của bạn!', 2000);
          }
          return true;
        }
      } else if (e.type === 'rainbow') {
        var dist = Math.hypot(x - e.cx, y - e.cy);
        var bwid = viewW < 540 ? 5 : 8;
        if (y <= e.cy + 8 && dist <= e.r + 10 && dist >= e.r - 7 * bwid - 10) {
          for (var q = 0; q < 12; q++) {
            particles.push({
              kind: 'bubble-rainbow', x: x + randBetween(-14, 14), y: y + randBetween(-6, 10),
              vx: randBetween(-14, 14), vy: -randBetween(24, 60), amp: 10, freq: 1.4,
              phase: randBetween(0, 6.28), scale: randBetween(0.7, 1.1), alpha: 0.85, life: 0, maxLife: 6
            });
          }
          if (!e.caught) {
            e.caught = true;
            playSeasonalAudio('reward');
            showWishPopup('Cầu vồng hiện ra!', pickOne(RAINBOW_WISHES), 'MƯA RÀO & CẦU VỒNG');
          } else {
            showBubbleAt(x, y, 'Bảy sắc cầu vồng lấp lánh!', 1800);
          }
          return true;
        }
      } else if (e.type === 'aurora') {
        var abaseY = viewH < 480 ? 50 : 62;
        if (y >= abaseY - 30 && y <= abaseY + 170) {
          if (!e.caught) {
            e.caught = true;
            playSeasonalAudio('reward');
            showWishPopup('Cực quang của riêng bạn!', pickOne(AURORA_WISHES), 'CỰC QUANG MÙA ĐÔNG');
            return true;
          }
        }
      }
    }
    if (moonHit.r > 0 && sctx.isNight && Math.hypot(x - moonHit.x, y - moonHit.y) <= moonHit.r + 8) {
      var lu = now.lunar;
      showBubbleAt(x, y, 'Hôm nay ' + lu.day + '/' + lu.month + ' Âm lịch: ' + getMoonPhaseName(lu.day) + '.', 3200);
      return true;
    }
    return false;
  }

  /* --- v3.0: TAB "BẤT NGỜ" TRONG BẢNG ĐIỀU KHIỂN --- */
  function buildSurpriseTabHtml(now, sctx) {
    var ex = store.extra;
    var st = ex.streak;
    var bd = store.settings.birthday || { month: 0, day: 0, name: '' };
    var claimed = isDailyClaimed(now);
    var found = 0;
    var logHtml = SURPRISE_CATALOG.map(function (it) {
      var c = ex.surprises[it.id] || 0;
      if (c > 0) found++;
      return '<div class="sd-log-item ' + (c > 0 ? 'seen' : '') + '">' +
        '<div class="sd-log-name">' + (c > 0 ? escHtml(it.name) : '??? Chưa khám phá') + '</div>' +
        '<div class="sd-log-sub">' + (c > 0 ? ('Đã gặp ' + c + ' lần') : escHtml(it.hint)) + '</div>' +
        '</div>';
    }).join('');

    var monthOpts = '<option value="0">Tháng</option>';
    for (var m = 1; m <= 12; m++) {
      monthOpts += '<option value="' + m + '"' + (bd.month === m ? ' selected' : '') + '>Tháng ' + m + '</option>';
    }
    var dayOpts = '<option value="0">Ngày</option>';
    for (var d = 1; d <= 31; d++) {
      dayOpts += '<option value="' + d + '"' + (bd.day === d ? ' selected' : '') + '>Ngày ' + d + '</option>';
    }
    var badgesHtml = (st.badges && st.badges.length)
      ? '<div class="sd-badge-row">' + st.badges.map(function (b) { return '<span class="sd-badge">' + escHtml(String(b)) + ' ngày</span>'; }).join('') + '</div>'
      : '';
    var noticeHtml = surpriseNotice ? '<div class="sd-note" style="color:#B45309;font-weight:700;">' + escHtml(surpriseNotice) + '</div>' : '';
    surpriseNotice = '';

    var tests = [
      ['meteor', 'Sao băng'], ['rain', 'Mưa rào & Cầu vồng'], ['swallow', 'Đàn én'],
      ['kite', 'Diều thu'], ['aurora', 'Cực quang'], ['lantern', 'Đèn trời'],
      ['special', 'Quà ngày lễ'], ['birthday', 'Sinh nhật'], ['combo', 'Bùng nổ mùa']
    ];

    return (
      '<div class="sd-sec">' +
        '<div class="sd-sec-title"><span>' + svgIcon('sparkle', 14) + ' Chuỗi ngày & Quà bí ẩn</span></div>' +
        '<div class="sd-streak">' +
          '<div class="sd-streak-num">' + st.count + '</div>' +
          '<div class="sd-streak-sub">ngày liên tiếp<br>Kỷ lục: ' + st.best + ' ngày</div>' +
        '</div>' +
        badgesHtml +
        '<div class="sd-note" style="margin-top:8px;">Mỗi ngày có một hộp quà bí ẩn rơi xuống sau ít phút bạn ở lại. Mở quà để nhận Quẻ của ngày và giữ chuỗi nhé.</div>' +
        noticeHtml +
        '<button class="sd-chip ' + (claimed ? '' : 'active') + '" id="sdClaimNow" type="button">' +
          (claimed ? 'Hôm nay đã nhận quà' : 'Mở quà hôm nay ngay') +
        '</button>' +
      '</div>' +

      '<div class="sd-sec">' +
        '<div class="sd-sec-title"><span>' + svgIcon('sparkle', 14) + ' Sinh nhật của bạn</span></div>' +
        '<div class="sd-note">Đến ngày này, app sẽ bắn pháo hoa, rải hoa giấy và gửi một chiếc bánh chúc mừng.</div>' +
        '<div class="sd-form-row">' +
          '<select id="sdBdMonth" class="sd-input" aria-label="Tháng sinh nhật">' + monthOpts + '</select>' +
          '<select id="sdBdDay" class="sd-input" aria-label="Ngày sinh nhật">' + dayOpts + '</select>' +
        '</div>' +
        '<div class="sd-form-row">' +
          '<input id="sdBdName" class="sd-input" type="text" maxlength="24" autocomplete="off" placeholder="Tên của bạn (tuỳ chọn)" value="' + escHtml(bd.name || '') + '">' +
        '</div>' +
        '<div class="sd-form-row">' +
          '<button class="sd-chip active" id="sdBdSave" type="button">Lưu sinh nhật</button>' +
          '<button class="sd-chip" id="sdBdClear" type="button">Xoá</button>' +
        '</div>' +
      '</div>' +

      '<div class="sd-sec sd-span">' +
        '<div class="sd-sec-title"><span>' + svgIcon('pin', 14) + ' Cài đặt bất ngờ</span></div>' +
        '<div class="sd-row"><span>Sự kiện bất ngờ (sao băng, cầu vồng...)</span>' +
          '<button class="sd-switch ' + (store.settings.surprises !== false ? 'on' : '') + '" id="sdToggleSurprise" type="button" role="switch" aria-checked="' + (store.settings.surprises !== false) + '">' + (store.settings.surprises !== false ? 'BẬT' : 'TẮT') + '</button></div>' +
        '<div class="sd-row"><span>Tiết kiệm pin (giảm hiệu ứng, 30fps)</span>' +
          '<button class="sd-switch ' + (store.settings.lowPower ? 'on' : '') + '" id="sdToggleLowPower" type="button" role="switch" aria-checked="' + Boolean(store.settings.lowPower) + '">' + (store.settings.lowPower ? 'BẬT' : 'TẮT') + '</button></div>' +
        '<div class="sd-note">Mẹo: nhấn giữ vật phẩm ở góc màn hình khoảng 0,7 giây để gây "Bùng nổ mùa" bất ngờ.</div>' +
      '</div>' +

      '<div class="sd-sec sd-span">' +
        '<div class="sd-sec-title"><span>' + svgIcon('spring', 14) + ' Thử ngay các bất ngờ</span></div>' +
        '<div class="sd-chip-row">' +
          tests.map(function (t) {
            return '<button class="sd-chip" type="button" data-sd-test="' + t[0] + '">' + escHtml(t[1]) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="sd-sec sd-span">' +
        '<div class="sd-sec-title"><span>' + svgIcon('autumn', 14) + ' Nhật ký bất ngờ</span><span>' + found + '/' + SURPRISE_CATALOG.length + '</span></div>' +
        '<div class="sd-log-grid">' + logHtml + '</div>' +
      '</div>'
    );
  }

  function bindSurpriseTabEvents(modal) {
    var tSur = modal.querySelector('#sdToggleSurprise');
    if (tSur) {
      tSur.addEventListener('click', function () {
        store.settings.surprises = !(store.settings.surprises !== false);
        if (store.settings.surprises === false) surprises = [];
        safeSaveStore();
        renderControlModalContent(modal);
      });
    }
    var tLow = modal.querySelector('#sdToggleLowPower');
    if (tLow) {
      tLow.addEventListener('click', function () {
        store.settings.lowPower = !store.settings.lowPower;
        safeSaveStore();
        renderControlModalContent(modal);
      });
    }
    var claim = modal.querySelector('#sdClaimNow');
    if (claim) {
      claim.addEventListener('click', function () {
        claimDailyGiftNow();
        renderControlModalContent(modal);
      });
    }
    var bdSave = modal.querySelector('#sdBdSave');
    if (bdSave) {
      bdSave.addEventListener('click', function () {
        var mo = parseInt(modal.querySelector('#sdBdMonth').value, 10) || 0;
        var da = parseInt(modal.querySelector('#sdBdDay').value, 10) || 0;
        var nm = String(modal.querySelector('#sdBdName').value || '').replace(/[\u0000-\u001F<>]/g, '').trim().slice(0, 24);
        if (mo < 1 || mo > 12 || da < 1 || da > daysInSolarMonth(mo, 2000)) {
          surpriseNotice = 'Hãy chọn đủ tháng và ngày hợp lệ nhé!';
        } else {
          store.settings.birthday = { month: mo, day: da, name: nm };
          safeSaveStore();
          surpriseNotice = 'Đã lưu sinh nhật ' + da + '/' + mo + '. Hẹn gặp bạn vào ngày đó!';
        }
        renderControlModalContent(modal);
      });
    }
    var bdClear = modal.querySelector('#sdBdClear');
    if (bdClear) {
      bdClear.addEventListener('click', function () {
        store.settings.birthday = { month: 0, day: 0, name: '' };
        safeSaveStore();
        surpriseNotice = 'Đã xoá sinh nhật.';
        renderControlModalContent(modal);
      });
    }
    var tests = modal.querySelectorAll('[data-sd-test]');
    for (var i = 0; i < tests.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var type = btn.getAttribute('data-sd-test');
          closeControlModal();
          setTimeout(function () { forceSurprise(type); }, 180);
        });
      })(tests[i]);
    }
  }

  var lastRenderedTab = '';

  /* --- 7C. CẬP NHẬT CHUYỂN ĐỘNG TỪNG KHUNG HÌNH (60FPS MƯỢT) --- */
  function updateSimulation(dt, now, sctx) {
    elapsedSec += dt;

    // 1. Kiểm tra đổi Theme / Art Style / Mùa để đồng bộ CSS & xóa cache khi cần
    var curDark = isDarkHostTheme();
    var curArt = getArtStyle();
    if (curDark !== lastThemeDark || curArt !== lastArtStyle) {
      lastThemeDark = curDark;
      lastArtStyle = curArt;
      clearSpriteCache();
      refreshCornerWidgets();
    }
    if (sctx.season !== lastActiveSeason) {
      lastActiveSeason = sctx.season;
      particles = [];
      fireflies = [];
      surprises = [];
      applySeasonBodyAttributes(sctx);
      refreshCornerWidgets();
    }
    var curWidgetSig = sctx.season + '|' + (sctx.isSummerNight ? 'n' : 'd') + '|' + (sctx.isTetWindow ? 't' : 's') + '|' + (sctx.isPostChristmasWinter ? 'p' : 'x');
    if (curWidgetSig !== lastWidgetSig) {
      lastWidgetSig = curWidgetSig;
      refreshCornerWidgets();
    }

    refreshDynamicTexts(now);

    // 2. Cập nhật Sky Tint (Giao thừa 5/2 theo từng khung giờ + Tết Dương + Đêm hè)
    updateSkyAndCountdownDom(now, sctx);

    // 3. Sự kiện 00:00 ngày 6/2/2027 (trong khung 00:00 - 00:30)
    if (sctx.isMung1Midnight && sctx.season === 'spring' && triggeredMung1Date !== now.dateKey) {
      triggeredMung1Date = now.dateKey;
      triggerMidnightCelebration();
    }

    // 3b. Sự kiện đúng 00:00 Tết Dương lịch 1/1 (ngay sau đếm ngược 31/12)
    if (sctx.isNewYearDay && now.hour === 0 && now.minute < 15 && triggeredSolarNYDate !== now.dateKey) {
      triggeredSolarNYDate = now.dateKey;
      fireworkBurstUntil = elapsedSec + 18;
      spawnFireworkExplosion(viewW * 0.28, viewH * 0.22, false);
      spawnFireworkExplosion(viewW * 0.72, viewH * 0.25, false);
      showBubbleAt(viewW * 0.5, 110, 'Chúc mừng năm mới ' + now.year + '! Khởi đầu thật rực rỡ nhé!', 4200);
    }

    // 4. Sự kiện 1/1 Tết Dương lịch: pháo hoa mini thỉnh thoảng bung nhẹ
    if (sctx.isNewYearDay && sctx.season === 'spring' && elapsedSec - lastNewYear11Burst > 9) {
      lastNewYear11Burst = elapsedSec;
      spawnFireworkExplosion(randBetween(viewW * 0.2, viewW * 0.8), randBetween(60, viewH * 0.28), false);
    }

    // 5. Sự kiện pháo hoa 30 giây Giao thừa
    if (elapsedSec < fireworkBurstUntil && Math.random() < dt * 2.2) {
      spawnFireworkExplosion(randBetween(viewW * 0.15, viewW * 0.85), randBetween(55, viewH * 0.36));
    }

    // 6. Sự kiện Giáng sinh 24/12 - 25/12: Xe trượt tuyết tuần lộc bay ngang header
    if (sctx.isChristmas && sctx.season === 'winter' && elapsedSec - lastXmasSleighSec > 38) {
      lastXmasSleighSec = elapsedSec;
      parades.push({
        teamId: 'xmas-sleigh',
        isRare: false,
        x: -185,
        y: 66,
        w: 176,
        h: 74,
        dir: 1,
        speed: 68,
        frame: 0,
        frameTimer: 0,
        pose: 'walk',
        poseTimer: 0,
        jumpY: 0,
        jumpVy: 0,
        droppedGift: false
      });
    }

    // 7. Cảnh báo thức khuya duyên dáng (00:30 - 04:00, mỗi đêm 1 lần)
    if (sctx.canShowLateNight && !lateNightState.active && store.lastLateNightDate !== now.dateKey) {
      triggerLateNightReminder(now, false);
    }
    if (lateNightState.active) {
      lateNightState.timer += dt;
      if (lateNightState.timer >= lateNightState.duration) {
        lateNightState.active = false;
      }
    }

    // v3.0: Sự kiện bất ngờ, ngày lễ đặc biệt, sinh nhật, quà bí ẩn mỗi ngày
    updateSurprises(dt, now, sctx);

    // 8. Dao động lò xo của cành cây góc
    var springK = 22;
    var damp = 3.2;
    var accel = -springK * treeSwayAngle - damp * treeSwayVel;
    treeSwayVel += accel * dt;
    treeSwayAngle += treeSwayVel * dt;

    // 9. Chu kỳ gió 15 giây
    if (elapsedSec - lastWindSec >= 15) {
      lastWindSec = elapsedSec;
      spawnTreeBurst(sctx, null, null, sctx.season === 'spring' ? 5 : 6, false);
    }

    // 10. Chu kỳ đoàn chibi 45 giây
    if (elapsedSec - lastParadeSec >= 45 && parades.length < 2) {
      lastParadeSec = elapsedSec;
      triggerNextParade(sctx);
    }

    // 11. Duy trì hạt nền liên tục (tuyết 3 lớp mùa đông / đom đóm đêm hè / mây trôi xuân)
    if (sctx.season === 'winter') {
      var snowCount = 0;
      for (var sn = 0; sn < particles.length; sn++) {
        if (particles[sn].kind === 'snow') snowCount++;
      }
      if (snowCount < (store.settings.lowPower ? 16 : 34) && Math.random() < dt * 8) {
        var layer = Math.floor(Math.random() * 3); // 0: xa nhỏ mờ, 1: vừa, 2: gần rõ
        particles.push({
          kind: 'snow',
          layer: layer,
          x: randBetween(-20, viewW + 20),
          y: -14,
          vx: randBetween(-6, 10) * (layer + 1) * 0.4,
          vy: 18 + layer * 16 + randBetween(0, 10),
          amp: 6 + layer * 5,
          freq: 0.9 + layer * 0.35,
          phase: randBetween(0, Math.PI * 2),
          scale: 0.42 + layer * 0.28,
          alpha: 0.42 + layer * 0.25,
          life: 0,
          maxLife: 22
        });
      }
    } else if (sctx.season === 'spring' && particles.length < 8 && Math.random() < dt * 0.55) {
      // Cánh hoa rơi thưa dịu mắt giữa các đợt gió
      var spKind = sctx.springTreeMode === 'tet'
        ? (store.keepsakes.spring.treeType === 'mai' ? 'petal-mai' : 'petal-dao')
        : 'petal-sakura';
      particles.push({
        kind: spKind,
        x: randBetween(30, Math.min(220, viewW * 0.65)),
        y: randBetween(25, 95),
        vx: randBetween(10, 22),
        vy: randBetween(16, 26),
        amp: randBetween(12, 24),
        freq: randBetween(1.3, 2.2),
        phase: randBetween(0, Math.PI * 2),
        rot: randBetween(0, Math.PI * 2),
        vrot: randBetween(-1.6, 1.6),
        tiltPhase: randBetween(0, Math.PI * 2),
        scale: randBetween(0.65, 0.92),
        alpha: 0.88,
        life: 0,
        maxLife: 16
      });
    } else if (sctx.season === 'summer' && sctx.isChildrensDay && particles.length < 14 && Math.random() < dt * 1.4) {
      particles.push({
        kind: 'bubble-rainbow',
        x: randBetween(20, viewW - 20),
        y: viewH + 16,
        vx: randBetween(-8, 8),
        vy: randBetween(-46, -26),
        amp: 16, freq: 1.4, phase: randBetween(0, 6.28),
        scale: randBetween(0.75, 1.15), alpha: 0.82, life: 0, maxLife: 16
      });
    }

    // Đom đóm mùa hè ban đêm (sau 18h)
    if (sctx.isSummerNight) {
      if (fireflies.length < 10 && Math.random() < dt * 1.6) {
        fireflies.push({
          x: randBetween(24, viewW - 24),
          y: randBetween(80, viewH - 130),
          vx: randBetween(-14, 14),
          vy: randBetween(-10, 10),
          phase: randBetween(0, Math.PI * 2),
          catching: false,
          catchT: 0,
          startX: 0,
          startY: 0
        });
      }
    } else if (fireflies.length > 0) {
      fireflies = [];
    }

    // Mây trôi chậm trên thanh header Mùa Xuân (trôi nhanh hơn vào Sáng 29 Tết)
    if (sctx.season === 'spring') {
      if (clouds.length < 3) {
        clouds.push({
          x: randBetween(0, viewW),
          y: randBetween(26, 68),
          scale: randBetween(0.65, 1.05),
          speed: randBetween(7, 13)
        });
      }
      var cloudMul = sctx.giaoThuaPhase === 'morning' ? 2.4 : 1.0;
      for (var ci = 0; ci < clouds.length; ci++) {
        clouds[ci].x += clouds[ci].speed * cloudMul * dt;
        if (clouds[ci].x > viewW + 90) clouds[ci].x = -90;
      }
    } else {
      clouds = [];
    }

    // Cập nhật vật lý hạt thời tiết
    for (var pi = particles.length - 1; pi >= 0; pi--) {
      var pt = particles[pi];
      pt.life += dt;
      if (pt.gravity) pt.vy += pt.gravity * dt;
      var sinPush = pt.amp ? Math.cos(pt.life * pt.freq + pt.phase) * pt.amp : 0;
      pt.x += (pt.vx + sinPush) * dt;
      pt.y += pt.vy * dt;
      if (pt.vrot) pt.rot += pt.vrot * dt;
      if (pt.fade) pt.alpha = Math.max(0, 1 - pt.life / pt.maxLife);
      if (typeof pt.tiltPhase === 'number') pt.tiltPhase += dt * 3.1;
      if (pt.kind === 'snow') pt.vx *= (1 - dt * 0.45);
      if (pt.life > pt.maxLife || pt.y > viewH + 40 || pt.y < -60 || pt.x < -60 || pt.x > viewW + 60) {
        particles.splice(pi, 1);
      }
    }

    // Cập nhật đom đóm bay & hút vào lọ thủy tinh khi người dùng chạm trúng
    for (var fi = fireflies.length - 1; fi >= 0; fi--) {
      var ff = fireflies[fi];
      ff.phase += dt * 3.4;
      if (ff.catching) {
        ff.catchT += dt * 1.9;
        var targetX = viewW - 38;
        var targetY = viewH - 110;
        var jarEl = document.getElementById('sdCornerDock');
        if (jarEl) {
          var jr = jarEl.getBoundingClientRect();
          if (jr && jr.width > 0) {
            targetX = jr.left + jr.width / 2;
            targetY = jr.top + jr.height / 2;
          }
        }
        var t = Math.min(1, ff.catchT);
        var ease = 1 - Math.pow(1 - t, 3);
        ff.x = ff.startX + (targetX - ff.startX) * ease;
        ff.y = ff.startY + (targetY - ff.startY) * ease - Math.sin(t * Math.PI) * 36;
        if (t >= 1) {
          fireflies.splice(fi, 1);
          if (store.keepsakes.summer.lastJarDate !== now.dateKey) {
            store.keepsakes.summer.fireflies = 0;
            store.keepsakes.summer.lastJarDate = now.dateKey;
          }
          store.keepsakes.summer.fireflies = Math.min(12, (store.keepsakes.summer.fireflies || 0) + 1);
          safeSaveStore();
          refreshCornerWidgets();
          var jarWidget = document.querySelector('#sdCornerDock .sd-corner-widget');
          if (jarWidget) {
            jarWidget.classList.remove('sd-jar-pulse');
            void jarWidget.offsetWidth;
            jarWidget.classList.add('sd-jar-pulse');
          }
          playSeasonalAudio('firefly-catch');
        }
      } else {
        ff.x += (ff.vx + Math.sin(ff.phase) * 10) * dt;
        ff.y += (ff.vy + Math.cos(ff.phase * 0.8) * 8) * dt;
        if (ff.x < 16 || ff.x > viewW - 16) ff.vx *= -1;
        if (ff.y < 60 || ff.y > viewH - 120) ff.vy *= -1;
      }
    }

    // Cập nhật tên lửa pháo hoa bay vút lên rồi bung nở 2 tầng
    for (var rki = rockets.length - 1; rki >= 0; rki--) {
      var rk = rockets[rki];
      rk.t += dt / rk.dur;
      var et = Math.min(1, rk.t);
      var easeOut = 1 - Math.pow(1 - et, 2.2);
      rk.x = rk.startX + (rk.targetX - rk.startX) * et;
      rk.y = rk.startY + (rk.targetY - rk.startY) * easeOut;
      rk.trail.push({ x: rk.x, y: rk.y });
      if (rk.trail.length > 9) rk.trail.shift();
      if (rk.t >= 1) {
        rockets.splice(rki, 1);
        spawnFireworkExplosion(rk.targetX, rk.targetY, true);
      }
    }

    // Cập nhật pháo hoa
    for (var fwi = fireworks.length - 1; fwi >= 0; fwi--) {
      var fw = fireworks[fwi];
      fw.life += dt;
      for (var bi = 0; bi < fw.bits.length; bi++) {
        var b = fw.bits[bi];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= (1 - dt * 1.8);
        b.vy = b.vy * (1 - dt * 1.4) + 52 * dt;
      }
      if (fw.life >= fw.maxLife) fireworks.splice(fwi, 1);
    }

    // Cập nhật vật phẩm rơi có thể chạm (Bao lì xì / Quà Giáng sinh / Thư Cú Tuyết)
    for (var coi = collectibles.length - 1; coi >= 0; coi--) {
      var co = collectibles[coi];
      co.life += dt;
      co.x += (co.vx + Math.sin(co.life * 2.5 + co.phase) * 16) * dt;
      co.y += co.vy * dt;
      var gFloor = getGroundY() - 20;
      if (co.y > gFloor) {
        co.y = gFloor;
        co.vy = 0;
        co.vx = 0;
      }
      if (co.life > co.maxLife) collectibles.splice(coi, 1);
    }

    // Cập nhật đoàn thú cưng diễu hành
    for (var pri = parades.length - 1; pri >= 0; pri--) {
      var pr = parades[pri];
      pr.frameTimer += dt;
      if (pr.frameTimer >= 0.34) {
        pr.frameTimer = 0;
        pr.frame = (pr.frame + 1) % 2;
      }
      if (pr.poseTimer > 0) {
        pr.poseTimer -= dt;
        if (pr.poseTimer <= 0) {
          pr.pose = 'walk';
          if (pr.teamId === 'summer-crab') pr.dir = 1;
        }
      }
      if (pr.jumpY < 0 || pr.jumpVy !== 0) {
        pr.jumpY += pr.jumpVy * dt;
        pr.jumpVy += 420 * dt;
        if (pr.jumpY >= 0) { pr.jumpY = 0; pr.jumpVy = 0; }
      }

      // Hành vi đặc trưng từng đội
      // Cún con thỉnh thoảng vấp nhẹ một cái cho giống thật
      if (pr.teamId === 'spring-puppies' && !pr.tripDone && pr.x > viewW * 0.38 && pr.x < viewW * 0.56) {
        pr.tripDone = true;
        pr.pose = 'trip';
        pr.poseTimer = 1.6;
      }
      // Chim cánh cụt đi vài bước rồi úp bụng trượt vèo
      if (pr.teamId === 'winter-penguin' && pr.pose === 'walk' && pr.x > viewW * 0.35 && pr.x < viewW * 0.42) {
        pr.pose = 'slide';
        pr.poseTimer = 2.4;
      }
      // Xe tuần lộc Giáng sinh thả hộp quà giữa màn hình
      if (pr.teamId === 'xmas-sleigh' && !pr.droppedGift && pr.x > viewW * 0.42) {
        pr.droppedGift = true;
        spawnCollectible('gift', pr.x + 40, pr.y + 42, {
          title: 'Hộp Quà Giáng Sinh Chibi',
          badge: 'QUÀ TỪ XE TUẦN LỘC',
          wish: pickOne(XMAS_WISHES)
        });
      }
      // Cú tuyết thả phong thư ấm áp giữa màn hình
      if (pr.teamId === 'rare-owl' && !pr.droppedGift && Math.abs(pr.x - viewW * 0.48) < 28) {
        pr.droppedGift = true;
        spawnCollectible('letter', pr.x + 50, pr.y + 48, {
          title: 'Phong Thư Cú Tuyết Trắng',
          badge: 'KHÁCH MỜI HIẾM MÙA ĐÔNG',
          wish: pickOne(OWL_QUOTES)
        });
      }

      var curSpeed = pr.speed;
      if (pr.pose === 'trip' || pr.pose === 'sip') curSpeed = 4;
      else if (pr.pose === 'turbo' || pr.pose === 'slide' || pr.pose === 'snowball') curSpeed = pr.speed * 2.1;
      else if (pr.pose === 'snap') curSpeed = pr.speed * 1.4;
      // Giữ các đội mặt đất luôn bám đúng đỉnh thanh đáy khi người dùng xoay máy/resize
      if (pr.teamId !== 'xmas-sleigh' && pr.rareId !== 'whale' && pr.rareId !== 'owl') {
        pr.y = getGroundY() - (pr.isRare ? 78 : 76);
      }
      // Hạt tuyết tung lên khi chim cánh cụt trượt bụng & bọt sóng khi hải cẩu lướt ván
      if ((pr.teamId === 'winter-penguin' && (pr.pose === 'slide' || pr.pose === 'snowball')) && Math.random() < dt * 11) {
        particles.push({
          kind: 'snow', x: pr.x + 48, y: pr.y + 66,
          vx: -pr.dir * randBetween(18, 42), vy: randBetween(-38, -14),
          gravity: 110, scale: randBetween(0.35, 0.62), alpha: 0.9, life: 0, maxLife: 0.75
        });
      } else if (pr.teamId === 'summer-surf' && Math.random() < dt * 9) {
        particles.push({
          kind: 'bubble-cool', x: pr.x + 34, y: pr.y + 64,
          vx: -pr.dir * randBetween(14, 32), vy: randBetween(-26, -10),
          gravity: 65, scale: randBetween(0.35, 0.58), alpha: 0.85, life: 0, maxLife: 0.7
        });
      }
      pr.x += pr.dir * curSpeed * dt;
      pr.progress = Math.max(0, Math.min(1, (pr.x + 120) / (viewW + 240)));

      if ((pr.dir === 1 && pr.x > viewW + 200) || (pr.dir === -1 && pr.x < -220)) {
        parades.splice(pri, 1);
      }
    }
  }

  /* --- 7D. VẼ TOÀN BỘ LÊN 1 CANVAS CỐ ĐỊNH (DÙNG SPRITE ĐÃ PRE-RENDER) --- */
  function drawScene(now, sctx) {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, viewW, viewH);
    if (!store.settings.enabled) return;

    var isPx = getArtStyle() === 'pixel';
    setCanvasSmoothing(ctx, !isPx);

    // 1. Vẽ nền đặc biệt theo ngày lễ ở góc trên (Mặt trời Hạ chí / Trăng rằm Trung Thu / Ruy-băng 1/1 / Mây Xuân)
    drawSpecialHeaderBackdrop(sctx);
    drawMoonPhase(now, sctx, isPx);

    // 2. Vẽ Cành cây neo góc trên trái (thu gọn vừa vặn trên điện thoại để không che nút Top Bar)
    var branchScale = viewW < 540 ? 0.58 : (viewW < 820 ? 0.82 : 1.05);
    if (store.settings.showBranch !== false) {
      var branchVariant = 'sakura';
      if (sctx.season === 'spring') {
        branchVariant = sctx.springTreeMode === 'tet'
          ? (store.keepsakes.spring.treeType === 'mai' ? 'mai' : 'dao')
          : 'sakura';
      } else if (sctx.season === 'winter') {
        branchVariant = (Math.floor(elapsedSec * 1.8) % 2 === 0) ? 'lit' : 'dim';
      }
      var branchWarmGlow = (sctx.giaoThuaPhase === 'afternoon');
      var branchImg = getBranchSprite(sctx.season, branchVariant, branchWarmGlow);
      ctx.save();
      setCanvasSmoothing(ctx, !isPx);
      ctx.globalAlpha = viewW < 540 ? 0.94 : 1;
      ctx.translate(viewW < 540 ? -4 : -6, viewW < 540 ? -2 : -4);
      ctx.rotate(treeSwayAngle * 0.08 + Math.sin(elapsedSec * 0.85) * 0.015);
      ctx.drawImage(branchImg, 0, 0, Math.round(260 * branchScale), Math.round(170 * branchScale));
      ctx.restore();

      // Treo bao lì xì mini đung đưa dưới cành Mai/Đào dịp Tết (23 Chạp -> Mùng 5)
      if (sctx.season === 'spring' && sctx.isTetWindow) {
        ctx.save();
        ctx.translate(114 * branchScale, 62 * branchScale);
        ctx.rotate(Math.sin(elapsedSec * 1.9) * 0.1 + treeSwayAngle * 0.18);
        ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 10); ctx.stroke();
        ctx.fillStyle = '#DC2626'; ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.4;
        ctx.fillRect(-6, 10, 12, 16); ctx.strokeRect(-6, 10, 12, 16);
        ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(0, 17, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Treo đèn lồng Mùa Thu ĐÚNG HÌNH DÁNG người dùng tự làm ngay dưới cành phong
      if (sctx.season === 'autumn') {
        ctx.save();
        ctx.translate(108 * branchScale, 76 * branchScale);
        ctx.rotate(Math.sin(elapsedSec * 1.6) * 0.09 + treeSwayAngle * 0.15);
        drawCustomAutumnLantern(ctx, 0, 4, viewW < 540 ? 0.68 : 0.88, store.keepsakes.autumn);
        ctx.restore();
      }
    }

    // Dây đèn lồng đỏ Đêm Giao thừa (hoàng hôn lấp ló, đêm 20h-23h58 treo dây đèn đung đưa)
    if (sctx.season === 'spring' && (sctx.giaoThuaPhase === 'sunset' || sctx.giaoThuaPhase === 'night' || sctx.isMung1Midnight)) {
      var lCount = sctx.giaoThuaPhase === 'sunset' ? 2 : 5;
      var gap = viewW / (lCount + 1);
      ctx.save();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.quadraticCurveTo(viewW * 0.5, 36, viewW, 12);
      ctx.stroke();
      for (var li = 1; li <= lCount; li++) {
        var lx = gap * li;
        var ly = 22 + Math.sin((li / (lCount + 1)) * Math.PI) * 14;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(Math.sin(elapsedSec * 1.8 + li) * 0.1);
        drawRedLantern(ctx, 0, 12, 10, true, '#DC2626');
        ctx.restore();
      }
      ctx.restore();
    }

    // Halloween 31/10: Bí ngô cười dễ thương ở góc trên phải
    if (sctx.season === 'autumn' && sctx.isHalloween) {
      drawCutePumpkin(ctx, viewW - 44, 96 + Math.sin(elapsedSec * 2) * 3);
    }

    // 3. Vẽ hạt thời tiết (cánh hoa 3D xoay lắc hình sin, lá phong, tuyết 3 lớp, bong bóng)
    for (var pi = 0; pi < particles.length; pi++) {
      var pt = particles[pi];
      var pImg = getParticleSprite(pt.kind);
      ctx.save();
      setCanvasSmoothing(ctx, !isPx);
      ctx.globalAlpha = pt.alpha;
      ctx.translate(pt.x, pt.y);
      if (pt.rot) ctx.rotate(pt.rot);
      var scX = pt.scale;
      var scY = typeof pt.tiltPhase === 'number' ? pt.scale * (0.42 + 0.58 * Math.abs(Math.cos(pt.tiltPhase))) : pt.scale;
      ctx.scale(scX, scY);
      ctx.drawImage(pImg, -14, -14, 28, 28);
      ctx.restore();
    }

    // 4. Vẽ đom đóm đêm hè
    if (fireflies.length > 0) {
      var ffImg = getParticleSprite('firefly');
      for (var fi = 0; fi < fireflies.length; fi++) {
        var ff = fireflies[fi];
        var pulse = 0.55 + 0.45 * Math.sin(ff.phase);
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.drawImage(ffImg, ff.x - 13, ff.y - 13, 26, 26);
        ctx.restore();
      }
    }

    // 5. Vẽ tên lửa pháo hoa & hoa đăng nổ 2 tầng (Giao thừa & 1/1)
    for (var rki = 0; rki < rockets.length; rki++) {
      var rk = rockets[rki];
      ctx.save();
      for (var ti = 0; ti < rk.trail.length; ti++) {
        var tr = rk.trail[ti];
        var ta = (ti + 1) / rk.trail.length;
        ctx.globalAlpha = ta * 0.85;
        ctx.fillStyle = ti === rk.trail.length - 1 ? '#FFFFFF' : '#FEF08A';
        if (isPx) {
          ctx.fillRect(Math.round(tr.x) - 1, Math.round(tr.y) - 1, 3, 3);
        } else {
          ctx.beginPath(); ctx.arc(tr.x, tr.y, 1.4 + ta * 1.8, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }
    for (var fwi = 0; fwi < fireworks.length; fwi++) {
      var fw = fireworks[fwi];
      var prog = fw.life / fw.maxLife;
      var alpha = Math.max(0, 1 - prog);
      ctx.save();
      // Hào quang bùng sáng ngay khoảnh khắc vừa nổ
      if (prog < 0.25 && typeof fw.cx === 'number') {
        var fg = ctx.createRadialGradient(fw.cx, fw.cy, 2, fw.cx, fw.cy, 44 * (1 - prog * 2));
        fg.addColorStop(0, 'rgba(255, 253, 240, ' + (0.65 * (1 - prog * 4)) + ')');
        fg.addColorStop(1, 'rgba(255, 253, 240, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(fw.cx, fw.cy, 44, 0, Math.PI * 2); ctx.fill();
      }
      for (var bi = 0; bi < fw.bits.length; bi++) {
        var b = fw.bits[bi];
        var twinkle = b.sparkle ? (0.55 + 0.45 * Math.sin(elapsedSec * 28 + bi)) : 1;
        ctx.globalAlpha = alpha * twinkle;
        ctx.fillStyle = b.col;
        if (isPx) {
          var sz = Math.max(3, Math.round(b.size));
          ctx.fillRect(Math.round(b.x), Math.round(b.y), sz, sz);
        } else {
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size * 0.68, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 6. Vẽ vật phẩm rơi (Bao lì xì / Quà Giáng sinh / Thư Cú Tuyết)
    for (var coi = 0; coi < collectibles.length; coi++) {
      var co = collectibles[coi];
      var cImg = getParticleSprite(co.kind);
      ctx.save();
      ctx.translate(co.x, co.y);
      ctx.rotate(Math.sin(elapsedSec * 4 + co.phase) * 0.14);
      ctx.drawImage(cImg, -18, -18, 36, 36);
      ctx.restore();
    }

    // 7. Vẽ đoàn thú cưng chibi & Khách mời hiếm
    for (var pri = 0; pri < parades.length; pri++) {
      var pr = parades[pri];
      var spImg = getParadeSprite(pr.teamId, pr.frame, pr.pose);
      ctx.save();
      setCanvasSmoothing(ctx, !isPx);
      ctx.translate(pr.x + pr.w / 2, pr.y + pr.h / 2 + pr.jumpY);
      if (pr.dir === -1) ctx.scale(-1, 1);
      // Bóng mềm dưới chân các đội mặt đất tạo cảm giác đứng thật trên mép thanh đáy
      if (pr.teamId !== 'xmas-sleigh' && pr.rareId !== 'whale' && pr.rareId !== 'owl') {
        ctx.save();
        ctx.fillStyle = 'rgba(34, 26, 38, 0.16)';
        ctx.beginPath();
        ctx.ellipse(0, pr.h * 0.42 - pr.jumpY * 0.6, pr.w * 0.34, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.drawImage(spImg, -pr.w / 2, -pr.h / 2, pr.w, pr.h);
      // Quả cầu tuyết của Đợt 3 Mùa Đông vừa lớn dần vừa lăn xoay tròn thật!
      if (pr.teamId === 'winter-snowball') {
        var extraR = Math.round(pr.progress * 11);
        var ballR = 15 + extraR;
        var ballY = 14 - extraR * 0.45;
        ctx.save();
        ctx.translate(40, ballY);
        ctx.rotate(pr.progress * Math.PI * 6);
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#60A5FA';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, ballR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#BAE6FD';
        ctx.beginPath(); ctx.arc(-ballR * 0.35, -ballR * 0.2, 3.2, 0, Math.PI * 2); ctx.arc(ballR * 0.3, ballR * 0.25, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // v3.0: Mưa rào, cầu vồng, cực quang, đàn én, diều, đèn trời, sao băng
    drawSurprises(now, sctx, isPx);

    // 8. Vẽ bé Mèo/Cún đội mũ ngủ ló đầu nhắc thức khuya (00:30 - 04:00)
    if (lateNightState.active) {
      drawLateNightSleeper(ctx);
    }
  }

  function drawSpecialHeaderBackdrop(sctx) {
    // Mây trôi cực chậm ở thanh header mùa xuân
    if (sctx.season === 'spring' && clouds.length > 0) {
      ctx.save();
      ctx.fillStyle = isDarkHostTheme() ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.65)';
      for (var i = 0; i < clouds.length; i++) {
        var cl = clouds[i];
        ctx.save();
        ctx.translate(cl.x, cl.y);
        ctx.scale(cl.scale, cl.scale);
        ctx.beginPath();
        ctx.arc(-18, 4, 12, 0, Math.PI * 2);
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.arc(19, 5, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Bướm nhỏ bay chập chờn dịu mắt gần thanh header Mùa Xuân
      var bfx = (elapsedSec * 24) % (viewW + 80) - 40;
      var bfy = 44 + Math.sin(elapsedSec * 3.2) * 9;
      var flap = 0.45 + 0.55 * Math.abs(Math.sin(elapsedSec * 11));
      ctx.save();
      ctx.translate(bfx, bfy);
      ctx.fillStyle = '#F9A8D4';
      ctx.strokeStyle = '#221A26';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(-4, -2, 5.5, 3.8 * flap, -0.4, 0, Math.PI * 2);
      ctx.ellipse(4, -2, 5.5, 3.8 * flap, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }
    // 1/1 Tết Dương lịch: Dải ruy-băng chúc mừng góc trên phải
    if (sctx.isNewYearDay && sctx.season === 'spring') {
      ctx.save();
      ctx.translate(viewW - 96, 22);
      ctx.fillStyle = '#2563EB'; ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
      ctx.fillRect(0, 0, 86, 22); ctx.strokeRect(0, 0, 86, 22);
      ctx.fillStyle = '#FEF08A'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('HAPPY ' + getNow().year, 43, 15);
      ctx.restore();
    }
    // 21/6 Hạ chí & Ban ngày Mùa Hạ: Nắng vàng + tia sáng xuyên tán dừa (god-rays)
    if (sctx.season === 'summer' && !sctx.isSummerNight) {
      var sunAlpha = sctx.isSummerSolstice ? 0.36 : 0.18;
      var sunR = sctx.isSummerSolstice ? 175 : 120;
      var sg = ctx.createRadialGradient(viewW - 20, 20, 10, viewW - 20, 20, sunR);
      sg.addColorStop(0, 'rgba(253, 224, 71, ' + sunAlpha + ')');
      sg.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(viewW - 20, 20, sunR, 0, Math.PI * 2); ctx.fill();

      // Tia nắng xiên lấp lánh nhẹ xuyên qua tán dừa góc trên trái
      var rayPulse = (sctx.isSummerSolstice ? 0.14 : 0.08) * (0.75 + 0.25 * Math.sin(elapsedSec * 1.4));
      ctx.save();
      ctx.fillStyle = 'rgba(254, 240, 138, ' + rayPulse.toFixed(3) + ')';
      ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(74, 0); ctx.lineTo(155, 165); ctx.lineTo(92, 165); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(96, 0); ctx.lineTo(126, 0); ctx.lineTo(220, 150); ctx.lineTo(182, 150); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // Bầu trời đêm (Giao thừa tối, Đêm hè sau 18h, Đêm Trung Thu): Rải vài vì sao lấp lánh dịu
    var isNightSky = (sctx.giaoThuaPhase === 'night' || sctx.isMung1Midnight || sctx.isSummerNight || (sctx.season === 'autumn' && sctx.isTrungThuWeek) || (sctx.isNight && store.settings.surprises !== false));
    if (isNightSky) {
      if (skyStars.length === 0) {
        for (var st = 0; st < 16; st++) {
          skyStars.push({ rx: (st * 0.067 + 0.05) % 0.94 + 0.03, ry: 0.04 + ((st * 19) % 24) * 0.008, p: st * 1.1, r: (st % 3 === 0) ? 2.1 : 1.3 });
        }
      }
      ctx.save();
      for (var sti = 0; sti < skyStars.length; sti++) {
        var ss = skyStars[sti];
        ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(elapsedSec * 1.6 + ss.p));
        ctx.fillStyle = '#FEF9C3';
        ctx.beginPath(); ctx.arc(ss.rx * viewW, ss.ry * viewH, ss.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // Trung Thu (10/8 - 16/8 Âm): Trăng rằm to tròn phát sáng góc trên phải
    if (sctx.season === 'autumn' && sctx.isTrungThuWeek) {
      var mx = viewW - 56;
      var my = 66;
      var mg = ctx.createRadialGradient(mx, my, 12, mx, my, 64);
      mg.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      mg.addColorStop(0.55, 'rgba(250, 204, 21, 0.32)');
      mg.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 64, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FEF08A'; ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(mx, my, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  function drawCutePumpkin(g, x, y) {
    g.save();
    g.translate(x, y);
    g.fillStyle = '#F97316'; g.strokeStyle = '#221A26'; g.lineWidth = 1.8;
    g.beginPath(); g.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#15803D'; g.fillRect(-2.5, -18, 5, 6); g.strokeRect(-2.5, -18, 5, 6);
    g.fillStyle = '#FEF08A';
    g.beginPath(); g.arc(-5.5, -2, 2.5, 0, Math.PI * 2); g.arc(5.5, -2, 2.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#221A26'; g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, 2, 6, 0.15, Math.PI - 0.15); g.stroke();
    g.restore();
  }

  function drawLateNightSleeper(g) {
    var t = lateNightState.timer;
    var dur = lateNightState.duration;
    var slide = 1;
    if (t < 0.8) slide = t / 0.8;
    else if (t > dur - 0.9) slide = Math.max(0, (dur - t) / 0.9);
    var groundY = getGroundY();
    var y = groundY - 38 * slide + 16;
    var x = 58;
    lateNightState.hitX = x;
    lateNightState.hitY = y;
    if (lateNightState.kind === 'dog') {
      drawChibiDog(g, x, y, 1.0, 'corgi', 0, { nightcap: true, sleepy: true });
    } else {
      drawChibiCat(g, x, y, 1.02, '#FFFDF7', '#60A5FA', 0, { nightcap: true, sleepy: true, yawn: (t > 1.2 && t < 3.6) });
    }
    // Chữ zZ nhỏ bay lên nhè nhẹ
    g.save();
    g.fillStyle = '#60A5FA';
    g.font = 'bold 12px sans-serif';
    g.globalAlpha = 0.55 + 0.45 * Math.sin(elapsedSec * 3);
    g.fillText('zZ', x + 16, y - 24 - (elapsedSec * 10) % 14);
    g.restore();
    if (slide > 0.75) {
      g.save();
      var bx = x + 30;
      var by = y - 54;
      var bw = Math.min(226, viewW - bx - 14);
      g.fillStyle = '#FFFDF7'; g.strokeStyle = '#221A26'; g.lineWidth = 2;
      g.beginPath();
      g.roundRect ? g.roundRect(bx, by, bw, 46, 12) : g.rect(bx, by, bw, 46);
      g.fill(); g.stroke();
      g.fillStyle = '#221A26'; g.font = 'bold 11.5px sans-serif';
      g.fillText('Khuya rồi đó, ngủ sớm đi', bx + 10, by + 18);
      g.fillText('không thâm mắt bây giờ...', bx + 10, by + 35);
      g.restore();
    }
  }

  function updateSkyAndCountdownDom(now, sctx) {
    var tint = document.getElementById('sdSkyTint');
    if (tint) {
      if (!store.settings.enabled) {
        tint.style.opacity = '0';
      } else if (sctx.giaoThuaPhase === 'morning') {
        tint.style.background = 'linear-gradient(180deg, rgba(254, 243, 199, 0.28), rgba(255, 255, 255, 0))';
        tint.style.opacity = '1';
      } else if (sctx.giaoThuaPhase === 'afternoon') {
        tint.style.background = 'linear-gradient(180deg, rgba(251, 191, 36, 0.26), rgba(254, 215, 170, 0.08))';
        tint.style.opacity = '1';
      } else if (sctx.giaoThuaPhase === 'sunset') {
        tint.style.background = 'linear-gradient(180deg, rgba(249, 115, 22, 0.34), rgba(147, 51, 234, 0.24))';
        tint.style.opacity = '1';
      } else if (sctx.giaoThuaPhase === 'night' || sctx.isMung1Midnight) {
        tint.style.background = 'linear-gradient(180deg, rgba(15, 23, 42, 0.44), rgba(30, 58, 138, 0.24))';
        tint.style.opacity = '1';
      } else if (sctx.isSummerNight) {
        tint.style.background = 'linear-gradient(180deg, rgba(15, 23, 42, 0.26), rgba(30, 41, 59, 0.1))';
        tint.style.opacity = '1';
      } else {
        tint.style.opacity = '0';
      }
    }

    var pill = document.getElementById('sdCountdownPill');
    if (pill) {
      if (store.settings.enabled && sctx.countdownSec > 0) {
        pill.classList.add('show');
        if (sctx.countdownSec !== lastCountdownShown) {
          lastCountdownShown = sctx.countdownSec;
          pill.innerHTML = '<span>' + escHtml(sctx.countdownTitle) + '</span><span class="sd-cd-num sd-cd-pop">' + sctx.countdownSec + '</span>';
          playSeasonalAudio('countdown-tick');
        }
      } else {
        lastCountdownShown = -1;
        pill.classList.remove('show');
      }
    }
  }

  /* ==========================================================================
     PHẦN 8: HIT-TEST THỦ CÔNG (CHẠM CÂY, ĐOÀN THÚ, ĐOM ĐÓM, LÌ XÌ)
     ========================================================================== */
  var lastTreeSwipeTs = 0;

  function isEventInsideInteractiveUi(target) {
    if (!target || !target.closest) return false;
    return Boolean(target.closest('button, a, input, textarea, select, label, #sdControlModal, #sdWishPopup, .modal-backdrop, .pz-backdrop, .gh-modal-bg, #sdCornerDock'));
  }

  function handleCanvasPointerDown(e) {
    if (!store.settings.enabled) return;
    if (isEventInsideInteractiveUi(e.target)) return;
    var x = e.clientX;
    var y = e.clientY;
    var now = getNow();
    var sctx = getSeasonContext(now);

    // Hiệu ứng gợn sóng nước mùa Hạ khi chạm nhẹ
    if (sctx.season === 'summer') {
      spawnSummerRipple(x, y);
    }

    // 0. Hit-test nhân vật nhắc thức khuya -> chạm để cho bé chui xuống sớm
    if (lateNightState.active && Math.hypot(x - (lateNightState.hitX || 58), y - (lateNightState.hitY || viewH - 80)) <= 44) {
      lateNightState.timer = Math.max(lateNightState.timer, lateNightState.duration - 0.9);
      showBubbleAt(x, y, 'Hứa ngủ sớm đó nha, chúc ngủ ngon!', 2000);
      return;
    }

    // 1. Hit-test vật phẩm rơi (Bao lì xì / Quà Giáng sinh / Thư Cú Tuyết)
    for (var coi = collectibles.length - 1; coi >= 0; coi--) {
      var co = collectibles[coi];
      if (Math.hypot(x - co.x, y - co.y) <= (e.pointerType === 'touch' ? 40 : 28)) {
        collectibles.splice(coi, 1);
        playSeasonalAudio('reward');
        var pl = co.payload || {};
        if (typeof pl.onClaim === 'function') pl.onClaim(pl);
        showWishPopup(pl.title || 'Quà Tặng Bất Ngờ', pl.wish || pickOne(TET_WISHES), pl.badge || 'LỜI CHÚC ĐẶC BIỆT');
        return;
      }
    }

    // 1b. v3.0: Sao băng, cầu vồng, đàn én, diều, đèn trời, cực quang, mặt trăng
    if (handleSurpriseTap(x, y, sctx, now)) return;

    // 2. Hit-test Đom đóm đêm hè -> bay chui tọt vào lọ thủy tinh
    if (sctx.isSummerNight) {
      for (var fi = 0; fi < fireflies.length; fi++) {
        var ff = fireflies[fi];
        if (!ff.catching && Math.hypot(x - ff.x, y - ff.y) <= 28) {
          ff.catching = true;
          ff.catchT = 0;
          ff.startX = ff.x;
          ff.startY = ff.y;
          showBubbleAt(x, y, 'Bắt được đom đóm bỏ vào lọ đèn ngủ!', 1800);
          return;
        }
      }
    }

    // 3. Hit-test Đoàn thú cưng chibi & Khách mời hiếm
    for (var pri = parades.length - 1; pri >= 0; pri--) {
      var pr = parades[pri];
      if (x >= pr.x - 10 && x <= pr.x + pr.w + 10 && y >= pr.y - 12 && y <= pr.y + pr.h + 12) {
        reactToParadeTap(pr, x, y, sctx);
        return;
      }
    }

    // 4. Hit-test Cành cây góc trên trái (chạm phát rung bần bật rụng hạt đúng chỗ chạm)
    var bScale = viewW < 540 ? 0.58 : (viewW < 820 ? 0.82 : 1.05);
    if (store.settings.showBranch !== false && x <= 245 * bScale && y <= 158 * bScale) {
      spawnTreeBurst(sctx, x, y, 7, true);
    }
  }

  function handleCanvasPointerMove(e) {
    if (!store.settings.enabled) return;
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    if (isEventInsideInteractiveUi(e.target)) return;
    var x = e.clientX;
    var y = e.clientY;
    var bScale = viewW < 540 ? 0.58 : (viewW < 820 ? 0.82 : 1.05);
    if (store.settings.showBranch !== false && x <= 235 * bScale && y <= 148 * bScale) {
      var t = Date.now();
      if (t - lastTreeSwipeTs > 420) {
        lastTreeSwipeTs = t;
        spawnTreeBurst(getSeasonContext(getNow()), x, y, 4, true);
      }
    }
  }

  function reactToParadeTap(pr, x, y, sctx) {
    pr.jumpVy = -175;
    if (pr.isRare) {
      playSeasonalAudio('reward');
      if (pr.rareId === 'goat' || pr.rareId === 'luckycat') {
        for (var c = 0; c < 10; c++) {
          particles.push({
            kind: c % 2 === 0 ? 'coin' : 'petal-mai',
            x: pr.x + pr.w * 0.5, y: pr.y + 18,
            vx: randBetween(-75, 75), vy: randBetween(-120, -50),
            gravity: 210, rot: 0, vrot: 4, scale: 0.9, alpha: 1, life: 0, maxLife: 3.5
          });
        }
        showBubbleAt(x, y, pr.rareId === 'goat' ? 'Dê Đinh Mùi phát lộc vàng rực rỡ!' : 'Mèo Thần Tài gọi mưa may mắn!', 2800);
      } else if (pr.rareId === 'owl') {
        spawnCollectible('letter', pr.x + 50, pr.y + 44, {
          title: 'Phong Thư Cú Tuyết Trắng',
          badge: 'KHÁCH MỜI HIẾM MÙA ĐÔNG',
          wish: pickOne(OWL_QUOTES)
        });
        showBubbleAt(x, y, 'Cú Tuyết vừa thả phong thư ấm áp!', 2500);
      } else {
        showBubbleAt(x, y, 'Hên quá, hôm nay gặp được khách mời hiếm rồi!', 2800);
      }
      return;
    }

    if (pr.teamId === 'spring-cats' || pr.teamId === 'spring-dogs') {
      playSeasonalAudio('drum');
      showBubbleAt(x, y, pickOne(TET_WISHES), 3200);
      if (Math.random() < 0.65) {
        spawnCollectible('envelope', pr.x + pr.w * 0.5, pr.y - 10, {
          title: 'Bao Lì Xì Đoàn Lân',
          badge: 'LỘC XUÂN CHIBI',
          wish: pickOne(TET_WISHES)
        });
      }
    } else if (pr.teamId === 'spring-puppies') {
      playSeasonalAudio('parade-tap');
      if (pr.pose === 'trip') {
        // Chạm vào cún đang vấp -> thả tim ngại ngùng, lồm cồm đứng dậy chạy nhanh hơn!
        pr.pose = 'turbo';
        pr.poseTimer = 2.6;
        particles.push({ kind: 'heart', x: x, y: y - 16, vx: 0, vy: -36, scale: 0.9, alpha: 1, life: 0, maxLife: 1.5 });
        showBubbleAt(x, y, 'Ui ngại quá... đứng dậy chạy vèo đây!', 2400);
      } else {
        showBubbleAt(x, y, pickOne(TET_WISHES), 2800);
      }
    } else if (pr.teamId === 'summer-crab') {
      playSeasonalAudio('crab-snap');
      pr.pose = 'snap';
      pr.poseTimer = 1.4;
      pr.dir = -1; // Giơ càng kẹp cạch cạch rồi chạy lùi!
      showBubbleAt(x, y, 'Cạch cạch! Đừng chọc càng cua nha!', 2200);
    } else if (pr.teamId === 'summer-cool') {
      playSeasonalAudio('ice-clink');
      pr.pose = 'sip';
      pr.poseTimer = 1.6;
      showBubbleAt(x, y, 'Rột rột... Mát lạnh tỉnh cả người!', 2200);
    } else if (pr.teamId === 'summer-surf') {
      playSeasonalAudio('summer-wind');
      pr.pose = 'turbo';
      pr.poseTimer = 1.5;
      showBubbleAt(x, y, 'Lướt sóng cực mượt giải nhiệt nào!', 2200);
    } else if (pr.teamId === 'winter-penguin') {
      playSeasonalAudio('winter-wind');
      if (Math.random() < 0.5) {
        pr.pose = 'snowball';
        pr.poseTimer = 2.6;
        showBubbleAt(x, y, 'Lăn tròn thành cục tuyết vèo qua màn hình!', 2200);
      } else {
        pr.pose = 'slide';
        pr.poseTimer = 2.8;
        showBubbleAt(x, y, 'Úp bụng trượt vèo siêu tốc độ!', 2200);
      }
    } else if (pr.teamId === 'xmas-sleigh') {
      playSeasonalAudio('reward');
      spawnCollectible('gift', pr.x + 50, pr.y + 44, {
        title: 'Hộp Quà Giáng Sinh Chibi',
        badge: 'QUÀ TỪ XE TUẦN LỘC',
        wish: pickOne(XMAS_WISHES)
      });
    } else {
      playSeasonalAudio('parade-tap');
      showBubbleAt(x, y, 'Hihi! Chúc bạn một ngày thật vui vẻ nhé!', 2200);
    }
  }

  function spawnSummerRipple(x, y) {
    var r = document.createElement('span');
    r.className = 'sd-ripple-ring';
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    document.body.appendChild(r);
    setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 560);
  }

  /* ==========================================================================
     PHẦN 9: WIDGET GÓC TƯƠNG TÁC & KỶ VẬT GHIM (HỘP KỶ VẬT 4 MÙA)
     ========================================================================== */
  function refreshCornerWidgets() {
    var dock = document.getElementById('sdCornerDock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'sdCornerDock';
      document.body.appendChild(dock);
    }
    dock.innerHTML = '';
    if (!store.settings.enabled || store.settings.showCornerWidget === false) return;

    var now = getNow();
    var sctx = getSeasonContext(now);
    var s = sctx.season;

    // Reset ly nước mỗi ngày mới
    if (store.keepsakes.summer.lastDrinkDate !== now.dateKey) {
      store.keepsakes.summer.sipsLeft = 5;
      store.keepsakes.summer.lastDrinkDate = now.dateKey;
      safeSaveStore();
    }

    // Nếu người dùng đã bấm thu gọn -> chỉ hiện 1 tai nhỏ áp sát mép phải, không che Lịch
    if (store.settings.cornerCollapsed) {
      var expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = 'sd-corner-tab-btn';
      expandBtn.title = 'Mở lại vật phẩm góc mùa ' + SEASON_LABELS[s];
      expandBtn.innerHTML = svgIcon('chevLeft', 13) + svgIcon(s, 14);
      expandBtn.addEventListener('click', function () {
        store.settings.cornerCollapsed = false;
        safeSaveStore();
        refreshCornerWidgets();
      });
      dock.appendChild(expandBtn);
      return;
    }

    // 1. Hiển thị kỷ vật ghim nếu người dùng ghim kỷ vật của mùa khác
    if (store.pinnedKeepsake && store.pinnedKeepsake !== s) {
      var pinCard = document.createElement('button');
      pinCard.type = 'button';
      pinCard.className = 'sd-corner-widget sd-pinned';
      pinCard.title = 'Kỷ vật đã ghim (' + SEASON_LABELS[store.pinnedKeepsake] + ')';
      var pc = document.createElement('canvas');
      pc.width = 96; pc.height = 96;
      pc.style.cssText = 'width:42px;height:42px;';
      renderKeepsakeToCanvas(pc, store.pinnedKeepsake, store.keepsakes[store.pinnedKeepsake]);
      pinCard.appendChild(pc);
      var ptag = document.createElement('span');
      ptag.className = 'sd-corner-tag';
      ptag.textContent = 'Ghim';
      pinCard.appendChild(ptag);
      pinCard.addEventListener('click', function () {
        openControlModal('keepsake');
      });
      dock.appendChild(pinCard);
    }

    // 2. Hiển thị vật phẩm tương tác chính của mùa đang chạy (kèm nút thu gọn › vào mép phải)
    var showMainWidget = true;
    var tagText = '';
    if (s === 'spring') {
      showMainWidget = sctx.isTetWindow || store.settings.manualSeason === 'spring';
      tagText = store.keepsakes.spring.treeType === 'mai' ? 'Cây Mai' : 'Cây Đào';
    } else if (s === 'summer') {
      tagText = sctx.isSummerNight ? ('Lọ ' + (store.keepsakes.summer.fireflies || 0)) : ('Nước ' + store.keepsakes.summer.sipsLeft + '/5');
    } else if (s === 'autumn') {
      tagText = store.keepsakes.autumn.teaType === 'cacao' ? 'Cacao ấm' : 'Trà & Đèn';
    } else {
      tagText = (sctx.isPostChristmasWinter || store.keepsakes.winter.buildMode === 'snowman') ? 'Người tuyết' : 'Cây thông';
    }

    if (!showMainWidget) return;

    var wrap = document.createElement('div');
    wrap.className = 'sd-corner-wrap';

    var hideBtn = document.createElement('button');
    hideBtn.type = 'button';
    hideBtn.className = 'sd-corner-hide-btn';
    hideBtn.title = 'Thu gọn vào mép màn hình để khỏi che lịch';
    hideBtn.innerHTML = svgIcon('chevRight', 12);
    hideBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      store.settings.cornerCollapsed = true;
      safeSaveStore();
      refreshCornerWidgets();
    });

    var mainBtn = document.createElement('button');
    mainBtn.type = 'button';
    mainBtn.className = 'sd-corner-widget';
    mainBtn.title = 'Chạm để tương tác • Nhấn giữ để bùng nổ bất ngờ';
    var mc = document.createElement('canvas');
    mc.width = 120; mc.height = 120;
    mc.style.cssText = 'width:52px;height:52px;';
    var renderObj = store.keepsakes[s];
    if (s === 'winter' && sctx.isPostChristmasWinter) {
      renderObj = Object.assign({}, store.keepsakes.winter, { buildMode: 'snowman' });
    }
    renderKeepsakeToCanvas(mc, s, renderObj);
    mainBtn.appendChild(mc);

    var tag = document.createElement('span');
    tag.className = 'sd-corner-tag';
    tag.textContent = tagText;
    mainBtn.appendChild(tag);

    var lpTimer = null;
    var lpFired = false;
    mainBtn.addEventListener('pointerdown', function () {
      lpFired = false;
      clearTimeout(lpTimer);
      lpTimer = setTimeout(function () {
        lpFired = true;
        var lr = mainBtn.getBoundingClientRect();
        triggerSeasonCombo(getSeasonContext(getNow()), lr.left + lr.width / 2, lr.top);
      }, 700);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (evName) {
      mainBtn.addEventListener(evName, function () { clearTimeout(lpTimer); });
    });
    mainBtn.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    mainBtn.addEventListener('click', function () {
      if (lpFired) { lpFired = false; return; }
      var rect = mainBtn.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top;
      if (s === 'summer' && !sctx.isSummerNight) {
        playSeasonalAudio('ice-clink');
        if (store.keepsakes.summer.sipsLeft > 0) {
          store.keepsakes.summer.sipsLeft -= 1;
          safeSaveStore();
          showBubbleAt(cx, cy, store.keepsakes.summer.sipsLeft > 0 ? 'Lanh canh... Đá mát lạnh quá đi!' : 'Uống hết sạch rồi! Bấm thêm lần nữa để châm ly mới nha.', 2400);
        } else {
          store.keepsakes.summer.sipsLeft = 5;
          safeSaveStore();
          showBubbleAt(cx, cy, 'Đã pha đầy ly nước mới mát lạnh!', 2000);
        }
        refreshCornerWidgets();
      } else if (s === 'summer' && sctx.isSummerNight) {
        playSeasonalAudio('firefly-catch');
        showBubbleAt(cx, cy, 'Đang giữ ' + (store.keepsakes.summer.fireflies || 0) + ' bé đom đóm. Chạm mấy đốm sáng đang bay để bắt thêm nha!', 2800);
      } else if (s === 'autumn') {
        playSeasonalAudio('autumn-wind');
        store.keepsakes.autumn.teaSips = (store.keepsakes.autumn.teaSips || 0) + 1;
        safeSaveStore();
        for (var h = 0; h < 3; h++) {
          particles.push({
            kind: 'heart', x: cx + randBetween(-12, 12), y: cy,
            vx: randBetween(-8, 8), vy: randBetween(-44, -28),
            scale: 0.72, alpha: 0.95, life: 0, maxLife: 1.8
          });
        }
        showBubbleAt(cx, cy, 'Nhấp một ngụm trà ấm, hương thu dịu dàng quá!', 2400);
      } else if (s === 'spring') {
        var cp = COUPLETS[store.keepsakes.spring.coupletIdx] || COUPLETS[0];
        playSeasonalAudio('spring-wind');
        showBubbleAt(cx, cy, cp.left + ' - ' + cp.right, 3000);
      } else {
        playSeasonalAudio('winter-wind');
        openControlModal('workshop');
      }
    });

    wrap.appendChild(hideBtn);
    wrap.appendChild(mainBtn);
    dock.appendChild(wrap);
  }

  /* ==========================================================================
     PHẦN 10: BẢNG ĐIỀU KHIỂN "THẦN THỜI TIẾT" (3 TAB: ĐIỀU KHIỂN / XƯỞNG / TỦ)
     ========================================================================== */
  var activeModalTab = 'control';

  function applySeasonBodyAttributes(sctx) {
    var html = document.documentElement;
    html.setAttribute('data-season', sctx.season);
    html.classList.toggle('sd-enabled', Boolean(store.settings.enabled));
    if (store.settings.enabled && store.settings.themeMode === 'full') {
      html.setAttribute('data-season-full', sctx.season);
    } else {
      html.removeAttribute('data-season-full');
    }
    updateTopButtonLabel(sctx);
  }

  function updateTopButtonLabel(sctx) {
    var btn = document.getElementById('sdWeatherBtn');
    if (!btn) return;
    var s = sctx ? sctx.season : 'spring';
    var shortNames = { spring: 'Xuân', summer: 'Hạ', autumn: 'Thu', winter: 'Đông' };
    btn.innerHTML = svgIcon(s, 15) + '<span>' + (store.settings.enabled ? shortNames[s] : 'Tắt mùa') + '</span>';
    btn.title = 'Thần Thời Tiết — Điều chỉnh 4 Mùa, Cỗ máy thời gian & Tủ Kỷ Niệm';
  }

  function mountTopWeatherButton() {
    if (document.getElementById('sdWeatherBtn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'sdWeatherBtn';
    btn.addEventListener('click', function () {
      openControlModal('control');
    });
    var topBar = document.querySelector('.top-bar');
    if (topBar) {
      var pxBtn = document.getElementById('pxModeBtn');
      if (pxBtn && pxBtn.parentElement) {
        pxBtn.parentElement.insertBefore(btn, pxBtn);
      } else {
        var iconBtn = topBar.querySelector('button');
        if (iconBtn && iconBtn.parentElement && iconBtn.parentElement !== topBar) {
          iconBtn.parentElement.prepend(btn);
        } else {
          topBar.appendChild(btn);
        }
      }
    } else {
      document.body.appendChild(btn);
    }
  }

  var lastFocusBeforeModal = null;

  function closeControlModal() {
    var modal = document.getElementById('sdControlModal');
    var wasOpen = Boolean(modal && modal.classList.contains('open'));
    if (modal) modal.classList.remove('open');
    if (wasOpen && lastFocusBeforeModal && typeof lastFocusBeforeModal.focus === 'function') {
      try { lastFocusBeforeModal.focus(); } catch (e) {}
    }
    lastFocusBeforeModal = null;
    clearInterval(modalClockTimer);
    modalClockTimer = null;
  }

  function openControlModal(tab) {
    if (tab) activeModalTab = tab;
    if (!lastFocusBeforeModal) lastFocusBeforeModal = document.activeElement;
    var modal = document.getElementById('sdControlModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sdControlModal';
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeControlModal();
      });
      document.body.appendChild(modal);
    }
    renderControlModalContent(modal);
    modal.classList.add('open');
    var closeBtnEl = modal.querySelector('#sdModalCloseBtn');
    if (closeBtnEl) closeBtnEl.focus();
    clearInterval(modalClockTimer);
    modalClockTimer = setInterval(function () {
      var mEl = document.getElementById('sdControlModal');
      if (!mEl || !mEl.classList.contains('open')) {
        clearInterval(modalClockTimer);
        modalClockTimer = null;
        return;
      }
      var line = document.getElementById('sdLiveClockLine');
      if (line) {
        var n = getNow();
        var l = n.lunar;
        var sum = n.day + '/' + n.month + '/' + n.year + ' (' + n.timeText + ' UTC+7) • Âm lịch: ' + l.day + '/' + l.month + (l.yearName ? ' ' + l.yearName : '');
        line.innerHTML = '<b>Lịch hiện tại:</b> ' + escHtml(sum) + (n.isPreview ? ' <span style="color:#EC2B7A;font-weight:800;">[Đang xem trước]</span>' : '');
      }
    }, 1000);
  }

  function renderControlModalContent(modal) {
    var now = getNow();
    var sctx = getSeasonContext(now);
    var lu = now.lunar;
    var dateSummary = now.day + '/' + now.month + '/' + now.year + ' (' + now.timeText + ' UTC+7) • Âm lịch: ' + lu.day + '/' + lu.month + (lu.yearName ? ' ' + lu.yearName : '');

    var bodyHtml = '';
    if (activeModalTab === 'control') {
      bodyHtml = buildControlTabHtml(now, sctx);
    } else if (activeModalTab === 'workshop') {
      bodyHtml = buildWorkshopTabHtml(now, sctx);
    } else if (activeModalTab === 'surprise') {
      bodyHtml = buildSurpriseTabHtml(now, sctx);
    } else {
      bodyHtml = buildKeepsakeTabHtml();
    }

    var tabIsCols = (activeModalTab === 'control' || activeModalTab === 'keepsake' || activeModalTab === 'surprise');
    var prevBox = modal.querySelector('.sd-modal-box');
    var prevScroll = (prevBox && lastRenderedTab === activeModalTab) ? prevBox.scrollTop : 0;
    lastRenderedTab = activeModalTab;
    var focusIdx = -1;
    if (modal.contains(document.activeElement)) {
      focusIdx = Array.prototype.indexOf.call(modal.querySelectorAll('button, input, select'), document.activeElement);
    }

    modal.innerHTML =
      '<div class="sd-modal-box" role="dialog" aria-modal="true" aria-label="Bảng điều khiển Thần Thời Tiết">' +
        '<div class="sd-sticky">' +
          '<div class="sd-m-head">' +
            '<h3 class="sd-m-title">' + svgIcon(sctx.season, 20) + '<span>Thần Thời Tiết 4 Mùa</span></h3>' +
            '<button type="button" class="sd-m-close" id="sdModalCloseBtn" aria-label="Đóng">' + svgIcon('close', 16) + '</button>' +
          '</div>' +
          '<div class="sd-tabs" role="tablist">' +
            '<button type="button" role="tab" aria-selected="' + (activeModalTab === 'control') + '" class="sd-tab ' + (activeModalTab === 'control' ? 'active' : '') + '" data-sdtab="control">Điều khiển</button>' +
            '<button type="button" role="tab" aria-selected="' + (activeModalTab === 'workshop') + '" class="sd-tab ' + (activeModalTab === 'workshop' ? 'active' : '') + '" data-sdtab="workshop"><span class="sd-tl">Xưởng ' + SEASON_LABELS[sctx.season] + '</span><span class="sd-ts">Xưởng</span></button>' +
            '<button type="button" role="tab" aria-selected="' + (activeModalTab === 'keepsake') + '" class="sd-tab ' + (activeModalTab === 'keepsake' ? 'active' : '') + '" data-sdtab="keepsake">Tủ Kỷ Niệm</button>' +
            '<button type="button" role="tab" aria-selected="' + (activeModalTab === 'surprise') + '" class="sd-tab ' + (activeModalTab === 'surprise' ? 'active' : '') + '" data-sdtab="surprise">Bất Ngờ</button>' +
          '</div>' +
        '</div>' +
        '<div id="sdLiveClockLine" class="sd-live-clock">' +
          '<b>Lịch hiện tại:</b> ' + escHtml(dateSummary) +
          (now.isPreview ? ' <span style="color:#EC2B7A;font-weight:800;">[Đang xem trước]</span>' : '') +
        '</div>' +
        '<div id="sdModalBody"' + (tabIsCols ? ' class="sd-cols"' : '') + '>' + bodyHtml + '</div>' +
      '</div>';

    bindControlModalEvents(modal, now, sctx);

    var newBox = modal.querySelector('.sd-modal-box');
    if (newBox && prevScroll) newBox.scrollTop = prevScroll;
    if (focusIdx >= 0) {
      var focusList = modal.querySelectorAll('button, input, select');
      if (focusList[focusIdx]) focusList[focusIdx].focus();
    }
  }

  function buildControlTabHtml(now, sctx) {
    var presets = buildTimePresets();
    for (var pk = 0; pk < presets.length; pk++) presets[pk].season = 'auto';

    return (
      '<div class="sd-sec">' +
        '<div class="sd-sec-title"><span>1. Chọn Mùa &amp; Đồng bộ Theme</span></div>' +
        '<div class="sd-chip-row" style="margin-bottom:8px;">' +
          ['auto', 'spring', 'summer', 'autumn', 'winter'].map(function (m) {
            var lbl = m === 'auto' ? 'Tự động' : SEASON_LABELS[m];
            return '<button type="button" class="sd-chip ' + (store.settings.manualSeason === m ? 'active' : '') + '" data-sd-season="' + m + '">' + (m !== 'auto' ? svgIcon(m, 13) : '') + lbl + '</button>';
          }).join('') +
        '</div>' +
        '<div class="sd-row">' +
          '<span>Chế độ màu sắc Theme:</span>' +
          '<div class="sd-chip-row">' +
            '<button type="button" class="sd-chip ' + (store.settings.themeMode === 'overlay' ? 'active' : '') + '" data-sd-tmode="overlay">Hòa quyện</button>' +
            '<button type="button" class="sd-chip ' + (store.settings.themeMode === 'full' ? 'active' : '') + '" data-sd-tmode="full">Trọn vẹn mùa</button>' +
          '</div>' +
        '</div>' +
        '<div class="sd-row">' +
          '<span>Phong cách nét vẽ:</span>' +
          '<div class="sd-chip-row">' +
            '<button type="button" class="sd-chip ' + (store.settings.artMode === 'auto' ? 'active' : '') + '" data-sd-art="auto">Theo App</button>' +
            '<button type="button" class="sd-chip ' + (store.settings.artMode === 'handdrawn' ? 'active' : '') + '" data-sd-art="handdrawn">Vẽ tay</button>' +
            '<button type="button" class="sd-chip ' + (store.settings.artMode === 'pixel' ? 'active' : '') + '" data-sd-art="pixel">Pixel</button>' +
          '</div>' +
        '</div>' +
        '<div class="sd-row">' +
          '<span>Hiệu ứng thời tiết &amp; thú cưng:</span>' +
          '<button type="button" class="sd-switch ' + (store.settings.enabled ? 'on' : '') + '" id="sdToggleEnabled">' + (store.settings.enabled ? 'ĐANG BẬT' : 'ĐÃ TẮT') + '</button>' +
        '</div>' +
        '<div class="sd-row">' +
          '<span>Cành cây trang trí góc trên:</span>' +
          '<button type="button" class="sd-switch ' + (store.settings.showBranch !== false ? 'on' : '') + '" id="sdToggleBranch">' + (store.settings.showBranch !== false ? 'HIỆN' : 'ẨN') + '</button>' +
        '</div>' +
        '<div class="sd-row">' +
          '<span>Vật phẩm góc (Người tuyết / Ly nước...):</span>' +
          '<button type="button" class="sd-switch ' + (store.settings.showCornerWidget !== false ? 'on' : '') + '" id="sdToggleCorner">' + (store.settings.showCornerWidget !== false ? 'HIỆN' : 'ẨN') + '</button>' +
        '</div>' +
        '<div class="sd-row">' +
          '<span>Âm thanh mùa (mặc định tắt khi mở app):</span>' +
          '<button type="button" class="sd-switch ' + (soundEnabled ? 'on' : '') + '" id="sdToggleSound">' + svgIcon(soundEnabled ? 'soundOn' : 'soundOff', 14) + ' ' + (soundEnabled ? 'BẬT' : 'TẮT') + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="sd-sec">' +
        '<div class="sd-sec-title"><span>2. Thử nhanh tương tác (Test)</span></div>' +
        '<div class="sd-chip-row">' +
          '<button type="button" class="sd-chip" id="sdActWind">Thổi gió 15s ngay</button>' +
          '<button type="button" class="sd-chip" id="sdActParade">Gọi đoàn Chibi</button>' +
          '<button type="button" class="sd-chip hot" id="sdActRare">Ép gọi Khách Hiếm</button>' +
          '<button type="button" class="sd-chip" id="sdActLateNight">Thử nhắc thức khuya</button>' +
          '<button type="button" class="sd-chip" id="sdActFirework">Bắn pháo hoa</button>' +
        '</div>' +
      '</div>' +

      '<div class="sd-sec sd-span">' +
        '<div class="sd-sec-title"><span>' + svgIcon('clock', 14) + ' 3. Cỗ máy thời gian (Xem trước ngày lễ)</span></div>' +
        '<div class="sd-chip-row">' +
          presets.map(function (p, idx) {
            return '<button type="button" class="sd-chip ' + (((p.date === '' && !now.isPreview) || (p.date !== '' && now.isPreview && now.previewLabel === p.label)) ? 'active' : '') + '" data-sd-preset="' + idx + '" data-pdate="' + escHtml(p.date) + '" data-plabel="' + escHtml(p.label) + '">' + escHtml(p.label) + '</button>';
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function buildWorkshopTabHtml(now, sctx) {
    var s = sctx.season;
    var k = store.keepsakes[s];
    var controls = '';

    if (s === 'spring') {
      var orns = Array.isArray(k.ornaments) ? k.ornaments : [];
      controls =
        '<div style="font-size:11.5px;color:#6B7280;margin-bottom:8px;">Mở chính thức từ 23 tháng Chạp (' + (getUpcomingTetInfo() ? getUpcomingTetInfo().chapLabel : '23 tháng Chạp') + ') đến hết Mùng 5 Tết — bạn luôn có thể vào trang trí trước tại đây.</div>' +
        '<div class="sd-row"><span>Chọn cây:</span><div class="sd-chip-row">' +
          [['mai', 'Mai Vàng'], ['dao-phai', 'Đào Phai'], ['dao-bich', 'Đào Bích']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (k.treeType === it[0] ? 'active' : '') + '" data-wk="spring.treeType" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Kiểu chậu:</span><div class="sd-chip-row">' +
          [['gold', 'Vàng tài lộc'], ['red', 'Đỏ son'], ['jade', 'Ngọc bích']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (k.potStyle === it[0] ? 'active' : '') + '" data-wk="spring.potStyle" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Phụ kiện treo:</span><div class="sd-chip-row">' +
          [['lixi', 'Bao lì xì'], ['lantern', 'Đèn lồng'], ['goldball', 'Quả cầu vàng'], ['firecracker', 'Dây pháo']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (orns.indexOf(it[0]) !== -1 ? 'active' : '') + '" data-wktoggle="spring.ornaments" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Câu đối Tết:</span><div class="sd-chip-row">' +
          COUPLETS.map(function (cp) {
            return '<button type="button" class="sd-chip ' + (k.coupletIdx === cp.id ? 'active' : '') + '" data-wk="spring.coupletIdx" data-val="' + cp.id + '">' + escHtml(cp.left) + '</button>';
          }).join('') +
        '</div></div>';

    } else if (s === 'summer') {
      var tops = Array.isArray(k.toppings) ? k.toppings : [];
      controls =
        '<div style="font-size:11.5px;color:#6B7280;margin-bottom:8px;">Ban ngày (trước 18h) đặt ly nước giải nhiệt ở góc app; sau 18h tự đổi sang Lọ thủy tinh bắt đom đóm phát sáng.</div>' +
        '<div class="sd-row"><span>Chọn nước uống:</span><div class="sd-chip-row">' +
          [['lemon', 'Trà chanh'], ['soda', 'Soda xanh biển'], ['matcha', 'Matcha sữa đá'], ['watermelon', 'Nước dưa hấu']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (k.drinkType === it[0] ? 'active' : '') + '" data-wk="summer.drinkType" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Topping ly nước:</span><div class="sd-chip-row">' +
          [['ice', 'Đá viên'], ['lemon', 'Lát chanh'], ['umbrella', 'Dù giấy']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (tops.indexOf(it[0]) !== -1 ? 'active' : '') + '" data-wktoggle="summer.toppings" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Đom đóm trong lọ tối nay: <b>' + (k.fireflies || 0) + '/12</b></span>' +
          '<button type="button" class="sd-chip" id="sdRefillDrink">Châm đầy ly (5/5)</button>' +
        '</div>';

    } else if (s === 'autumn') {
      controls =
        '<div class="sd-row"><span>Dáng đèn lồng:</span><div class="sd-chip-row">' +
          [['star', 'Ông sao'], ['carp', 'Cá chép'], ['rabbit', 'Thỏ ngọc'], ['carousel', 'Kéo quân']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (k.lanternShape === it[0] ? 'active' : '') + '" data-wk="autumn.lanternShape" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Màu giấy kiếng:</span><div class="sd-chip-row">' +
          [['#E53935', 'Đỏ son'], ['#F59E0B', 'Vàng hổ phách'], ['#EC4899', 'Hồng đào'], ['#0EA5E9', 'Xanh ngọc']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (k.lanternColor === it[0] ? 'active' : '') + '" data-wk="autumn.lanternColor" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Họa tiết vẽ tay:</span><div class="sd-chip-row">' +
          [['stars', 'Sao đêm'], ['waves', 'Sóng mây'], ['blossom', 'Hoa thu']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (k.pattern === it[0] ? 'active' : '') + '" data-wk="autumn.pattern" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Tách trà góc app:</span><div class="sd-chip-row">' +
          [['tea', 'Trà nóng'], ['cacao', 'Cacao ấm'], ['none', 'Ẩn tách']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (k.teaType === it[0] ? 'active' : '') + '" data-wk="autumn.teaType" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Thắp nến đèn lồng:</span>' +
          '<button type="button" class="sd-switch ' + (k.lit ? 'on' : '') + '" data-wkbool="autumn.lit">' + (k.lit ? 'SÁNG' : 'TẮT') + '</button>' +
        '</div>';

    } else {
      var worns = Array.isArray(k.ornaments) ? k.ornaments : [];
      controls =
        '<div class="sd-row"><span>Chế độ xưởng Đông:</span><div class="sd-chip-row">' +
          [['snowman', 'Nặn Người tuyết'], ['tree', 'Cây thông Noel']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (k.buildMode === it[0] ? 'active' : '') + '" data-wk="winter.buildMode" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Mũ người tuyết:</span><div class="sd-chip-row">' +
          [['beanie', 'Mũ len'], ['santa', 'Mũ Noel'], ['tophat', 'Mũ chóp']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (k.hat === it[0] ? 'active' : '') + '" data-wk="winter.hat" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Khăn quàng cổ:</span><div class="sd-chip-row">' +
          [['#E11D48', 'Đỏ ấm'], ['#2563EB', 'Xanh băng'], ['#16A34A', 'Xanh thông'], ['#F59E0B', 'Vàng mật']].map(function (it) {
            return '<button type="button" class="sd-chip ' + (k.scarf === it[0] ? 'active' : '') + '" data-wk="winter.scarf" data-val="' + it[0] + '">' + it[1] + '</button>';
          }).join('') +
        '</div></div>' +
        '<div class="sd-row"><span>Mũi &amp; Trang trí cây:</span><div class="sd-chip-row">' +
          '<button type="button" class="sd-chip ' + (k.nose === 'carrot' ? 'active' : '') + '" data-wk="winter.nose" data-val="carrot">Mũi cà rốt</button>' +
          '<button type="button" class="sd-chip ' + (k.nose === 'button' ? 'active' : '') + '" data-wk="winter.nose" data-val="button">Mũi cúc hồng</button>' +
          '<button type="button" class="sd-chip ' + (worns.indexOf('bauble') !== -1 ? 'active' : '') + '" data-wktoggle="winter.ornaments" data-val="bauble">Quả châu</button>' +
          '<button type="button" class="sd-chip ' + (worns.indexOf('star') !== -1 ? 'active' : '') + '" data-wktoggle="winter.ornaments" data-val="star">Sao đỉnh cây</button>' +
        '</div></div>' +
        '<div class="sd-row"><span>Công tắc đèn dây vàng ấm:</span>' +
          '<button type="button" class="sd-switch ' + (k.lightsOn ? 'on' : '') + '" data-wkbool="winter.lightsOn">' + (k.lightsOn ? 'BẬT ĐÈN' : 'TẮT ĐÈN') + '</button>' +
        '</div>';
    }

    return (
      '<div class="sd-sec">' +
        '<div class="sd-sec-title"><span>Xưởng Sáng Tạo ' + SEASON_LABELS[s] + '</span></div>' +
        '<canvas id="sdWorkshopCanvas" class="sd-preview-canvas" width="144" height="144" style="width:128px;height:128px;"></canvas>' +
        controls +
      '</div>'
    );
  }

  function buildKeepsakeTabHtml() {
    var seasons = ['spring', 'summer', 'autumn', 'winter'];
    var cardsHtml = seasons.map(function (sk) {
      var pinned = store.pinnedKeepsake === sk;
      return (
        '<div class="sd-rare-card seen" style="padding:8px;">' +
          '<canvas data-ks-preview="' + sk + '" width="110" height="110" style="width:82px;height:82px;display:block;margin:0 auto 4px;"></canvas>' +
          '<div style="font-weight:800;margin-bottom:5px;">' + SEASON_LABELS[sk] + '</div>' +
          '<button type="button" class="sd-chip ' + (pinned ? 'hot' : '') + '" data-sd-pin="' + sk + '" style="width:100%;justify-content:center;">' +
            svgIcon('pin', 12) + (pinned ? 'Đang ghim góc' : 'Ghim làm sticker') +
          '</button>' +
        '</div>'
      );
    }).join('');

    var seenCount = 0;
    var rareHtml = RARE_CATALOG.map(function (r) {
      var cnt = store.rareSeen[r.id] || 0;
      if (cnt > 0) seenCount++;
      return (
        '<div class="sd-rare-card ' + (cnt > 0 ? 'seen' : '') + '">' +
          '<canvas data-rare-preview="' + r.id + '" data-seen="' + (cnt > 0 ? '1' : '0') + '" width="84" height="68" style="width:74px;height:60px;display:block;margin:0 auto 3px;"></canvas>' +
          '<div style="font-weight:800;line-height:1.2;">' + (cnt > 0 ? escHtml(r.name) : '??? Chưa gặp') + '</div>' +
          '<div style="font-size:10px;color:#64748B;margin-top:2px;">' + (cnt > 0 ? ('Đã gặp ' + cnt + ' lần') : ('Mùa: ' + SEASON_LABELS[r.season])) + '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="sd-sec">' +
        '<div class="sd-sec-title"><span>Hộp Kỷ Vật 4 Mùa (Tự lưu cấu hình)</span></div>' +
        '<div style="font-size:11px;color:#64748B;margin-bottom:8px;">Bạn có thể ghim 1 kỷ vật bất kỳ thành sticker nhỏ ở góc màn hình ngay cả khi đã sang mùa khác.</div>' +
        '<div class="sd-grid-2">' + cardsHtml + '</div>' +
      '</div>' +
      '<div class="sd-sec">' +
        '<div class="sd-sec-title"><span>Bộ Sưu Tập Khách Mời Hiếm (' + seenCount + '/' + RARE_CATALOG.length + ')</span></div>' +
        '<div class="sd-grid-3">' + rareHtml + '</div>' +
      '</div>'
    );
  }

  function bindControlModalEvents(modal, now, sctx) {
    modal.querySelector('#sdModalCloseBtn').addEventListener('click', closeControlModal);

    modal.querySelectorAll('[data-sdtab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeModalTab = btn.getAttribute('data-sdtab');
        renderControlModalContent(modal);
      });
    });

    // Vẽ canvas xem trước trong Xưởng Mùa
    var wkCanvas = modal.querySelector('#sdWorkshopCanvas');
    if (wkCanvas) {
      renderKeepsakeToCanvas(wkCanvas, sctx.season, store.keepsakes[sctx.season]);
    }

    // Vẽ canvas xem trước trong Tủ Kỷ Niệm (4 kỷ vật + 6 khách hiếm bóng đen/đã mở)
    modal.querySelectorAll('[data-ks-preview]').forEach(function (cv) {
      var sk = cv.getAttribute('data-ks-preview');
      renderKeepsakeToCanvas(cv, sk, store.keepsakes[sk]);
    });
    modal.querySelectorAll('[data-rare-preview]').forEach(function (cv) {
      var rid = cv.getAttribute('data-rare-preview');
      var seen = cv.getAttribute('data-seen') === '1';
      var sp = getParadeSprite('rare-' + rid, 0, 'walk');
      var cg = cv.getContext('2d');
      cg.clearRect(0, 0, cv.width, cv.height);
      setCanvasSmoothing(cg, getArtStyle() !== 'pixel');
      cg.drawImage(sp, 0, 0, cv.width, cv.height);
      if (!seen) {
        // Phủ bóng đen dấu hỏi chấm cho khách chưa từng gặp
        cg.globalCompositeOperation = 'source-in';
        cg.fillStyle = '#1E293B';
        cg.fillRect(0, 0, cv.width, cv.height);
        cg.globalCompositeOperation = 'source-over';
        cg.fillStyle = '#FEF08A';
        cg.font = 'bold 26px sans-serif';
        cg.textAlign = 'center';
        cg.fillText('?', cv.width / 2, cv.height / 2 + 9);
      }
    });

    // Nút điều khiển Tab 1
    modal.querySelectorAll('[data-sd-season]').forEach(function (b) {
      b.addEventListener('click', function () {
        store.settings.manualSeason = b.getAttribute('data-sd-season');
        safeSaveStore();
        syncEverythingNow();
        renderControlModalContent(modal);
      });
    });
    modal.querySelectorAll('[data-sd-tmode]').forEach(function (b) {
      b.addEventListener('click', function () {
        store.settings.themeMode = b.getAttribute('data-sd-tmode');
        safeSaveStore();
        syncEverythingNow();
        renderControlModalContent(modal);
      });
    });
    modal.querySelectorAll('[data-sd-art]').forEach(function (b) {
      b.addEventListener('click', function () {
        store.settings.artMode = b.getAttribute('data-sd-art');
        safeSaveStore();
        clearSpriteCache();
        syncEverythingNow();
        renderControlModalContent(modal);
      });
    });

    var tEn = modal.querySelector('#sdToggleEnabled');
    if (tEn) {
      tEn.addEventListener('click', function () {
        store.settings.enabled = !store.settings.enabled;
        safeSaveStore();
        syncEverythingNow();
        renderControlModalContent(modal);
      });
    }
    var tBr = modal.querySelector('#sdToggleBranch');
    if (tBr) {
      tBr.addEventListener('click', function () {
        store.settings.showBranch = !(store.settings.showBranch !== false);
        safeSaveStore();
        renderControlModalContent(modal);
      });
    }
    var tCor = modal.querySelector('#sdToggleCorner');
    if (tCor) {
      tCor.addEventListener('click', function () {
        store.settings.showCornerWidget = !(store.settings.showCornerWidget !== false);
        if (store.settings.showCornerWidget) store.settings.cornerCollapsed = false;
        safeSaveStore();
        refreshCornerWidgets();
        renderControlModalContent(modal);
      });
    }
    var tSnd = modal.querySelector('#sdToggleSound');
    if (tSnd) {
      tSnd.addEventListener('click', function () {
        soundEnabled = !soundEnabled;
        if (soundEnabled) playSeasonalAudio(sctx.season + '-wind');
        renderControlModalContent(modal);
      });
    }

    var aWind = modal.querySelector('#sdActWind');
    if (aWind) aWind.addEventListener('click', function () { spawnTreeBurst(getSeasonContext(getNow()), null, null, 7, false); });
    var aParade = modal.querySelector('#sdActParade');
    if (aParade) aParade.addEventListener('click', function () { paradeCounter += 1; spawnParadeTeam(getSeasonContext(getNow()), null, 0); modal.classList.remove('open'); });
    var aRare = modal.querySelector('#sdActRare');
    if (aRare) aRare.addEventListener('click', function () { spawnRareGuest(getSeasonContext(getNow()), true); modal.classList.remove('open'); });
    var aLate = modal.querySelector('#sdActLateNight');
    if (aLate) aLate.addEventListener('click', function () { triggerLateNightReminder(getNow(), true); modal.classList.remove('open'); });
    var aFw = modal.querySelector('#sdActFirework');
    if (aFw) aFw.addEventListener('click', function () {
      fireworkBurstUntil = elapsedSec + 8;
      spawnFireworkExplosion(viewW * 0.32, viewH * 0.22, false);
      spawnFireworkExplosion(viewW * 0.68, viewH * 0.26, false);
      closeControlModal();
    });

    modal.querySelectorAll('[data-sd-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var pd = b.getAttribute('data-pdate');
        var pl = b.getAttribute('data-plabel');
        store.settings.manualSeason = 'auto';
        triggeredMung1Date = '';
        triggeredSolarNYDate = '';
        previewOnce = {};
        surprises = [];
        setClockPreview(pd, pl);
        safeSaveStore();
        clearSpriteCache();
        syncEverythingNow();
        renderControlModalContent(modal);
      });
    });

    // Nút điều khiển Tab 2 (Xưởng Mùa)
    modal.querySelectorAll('[data-wk]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-wk').split('.');
        var val = b.getAttribute('data-val');
        if (parts[1] === 'coupletIdx') val = parseInt(val, 10);
        store.keepsakes[parts[0]][parts[1]] = val;
        safeSaveStore();
        clearSpriteCache();
        refreshCornerWidgets();
        renderControlModalContent(modal);
      });
    });
    modal.querySelectorAll('[data-wktoggle]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-wktoggle').split('.');
        var val = b.getAttribute('data-val');
        var arr = store.keepsakes[parts[0]][parts[1]];
        if (!Array.isArray(arr)) arr = [];
        var idx = arr.indexOf(val);
        if (idx === -1) arr.push(val); else arr.splice(idx, 1);
        store.keepsakes[parts[0]][parts[1]] = arr;
        safeSaveStore();
        refreshCornerWidgets();
        renderControlModalContent(modal);
      });
    });
    modal.querySelectorAll('[data-wkbool]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-wkbool').split('.');
        store.keepsakes[parts[0]][parts[1]] = !store.keepsakes[parts[0]][parts[1]];
        safeSaveStore();
        refreshCornerWidgets();
        renderControlModalContent(modal);
      });
    });
    var refillBtn = modal.querySelector('#sdRefillDrink');
    if (refillBtn) {
      refillBtn.addEventListener('click', function () {
        store.keepsakes.summer.sipsLeft = 5;
        safeSaveStore();
        playSeasonalAudio('ice-clink');
        refreshCornerWidgets();
        renderControlModalContent(modal);
      });
    }

    bindSurpriseTabEvents(modal);

    // Nút ghim Kỷ vật ở Tab 3
    modal.querySelectorAll('[data-sd-pin]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sk = b.getAttribute('data-sd-pin');
        store.pinnedKeepsake = (store.pinnedKeepsake === sk) ? null : sk;
        safeSaveStore();
        refreshCornerWidgets();
        renderControlModalContent(modal);
      });
    });
  }

  /* ==========================================================================
     PHẦN 11: VÒNG LẶP rAF TỐI ƯU PIN, KHỞI CHẠY & PUBLIC API
     ========================================================================== */
  function syncEverythingNow() {
    var now = getNow();
    var sctx = getSeasonContext(now);
    refreshDynamicTexts(now);
    applySeasonBodyAttributes(sctx);
    updateSkyAndCountdownDom(now, sctx);
    refreshCornerWidgets();
    startLoop();
  }

  function frameLoop(ts) {
    if (document.hidden) {
      rafId = null;
      return;
    }
    // Chế độ Tiết kiệm pin: giới hạn ~30fps
    if (store.settings.lowPower && lastFrameTs && (ts - lastFrameTs) < 32) {
      rafId = window.requestAnimationFrame(frameLoop);
      return;
    }
    if (!lastFrameTs) lastFrameTs = ts;
    var dt = Math.min(0.05, Math.max(0.001, (ts - lastFrameTs) / 1000));
    lastFrameTs = ts;

    var now = getNow();
    var sctx = getSeasonContext(now);
    if (store.settings.enabled) {
      updateSimulation(dt, now, sctx);
    }
    drawScene(now, sctx);
    if (!store.settings.enabled) {
      // Đã tắt hiệu ứng: xóa canvas rồi dừng hẳn vòng lặp để tiết kiệm pin
      rafId = null;
      return;
    }
    rafId = window.requestAnimationFrame(frameLoop);
  }

  function startLoop() {
    if (rafId !== null || document.hidden) return;
    lastFrameTs = 0;
    rafId = window.requestAnimationFrame(frameLoop);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function bootSeasonsAddon() {
    initClockFromUrl();
    injectStyles();

    if (!document.getElementById('sdSkyTint')) {
      var tint = document.createElement('div');
      tint.id = 'sdSkyTint';
      document.body.appendChild(tint);
    }
    if (!document.getElementById('sdSeasonsCanvas')) {
      canvas = document.createElement('canvas');
      canvas.id = 'sdSeasonsCanvas';
      document.body.appendChild(canvas);
      ctx = canvas.getContext('2d');
      resizeCanvas();
    }
    if (!document.getElementById('sdCountdownPill')) {
      var pill = document.createElement('div');
      pill.id = 'sdCountdownPill';
      document.body.appendChild(pill);
    }
    if (!document.getElementById('sdFloatingBubble')) {
      var bub = document.createElement('div');
      bub.id = 'sdFloatingBubble';
      document.body.appendChild(bub);
    }

    mountTopWeatherButton();
    syncEverythingNow();

    // Lắng nghe thay đổi class/data-theme trên <html> để đồng bộ tức thì với pixel.js & Theme gốc
    var htmlObs = new MutationObserver(function () {
      darkCache.ts = 0;
      var dark = isDarkHostTheme();
      var art = getArtStyle();
      if (dark !== lastThemeDark || art !== lastArtStyle) {
        lastThemeDark = dark;
        lastArtStyle = art;
        clearSpriteCache();
        refreshCornerWidgets();
      }
    });
    htmlObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });

    var resizeTimer = null;
    var debouncedResize = function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 120);
    };
    window.addEventListener('resize', debouncedResize, { passive: true });
    window.addEventListener('orientationchange', function () { setTimeout(resizeCanvas, 280); }, { passive: true });
    if (window.visualViewport && window.visualViewport.addEventListener) {
      window.visualViewport.addEventListener('resize', debouncedResize, { passive: true });
    }
    window.addEventListener('pointerdown', handleCanvasPointerDown, { passive: true });
    window.addEventListener('pointermove', handleCanvasPointerMove, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeControlModal();
        var wp = document.getElementById('sdWishPopup');
        if (wp) wp.classList.remove('open');
      } else if (e.key === 'Tab') {
        var cm = document.getElementById('sdControlModal');
        if (cm && cm.classList.contains('open')) {
          var foc = cm.querySelectorAll('button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
          if (foc.length) {
            var first = foc[0];
            var last = foc[foc.length - 1];
            if (!cm.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
            else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          }
        }
      }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopLoop();
      else startLoop();
    });

    // Đảm bảo nút Top Bar vẫn gọn gàng nếu pixel.js gắn sau vài trăm ms
    setTimeout(function () {
      mountTopWeatherButton();
      syncEverythingNow();
    }, 600);

    startLoop();
  }

  window.InkDaySeasons = {
    getNow: getNow,
    getContext: function () { return getSeasonContext(getNow()); },
    openMenu: function (tab) { openControlModal(tab || 'control'); },
    setPreviewDate: function (isoStr, label) { setClockPreview(isoStr, label); syncEverythingNow(); },
    spawnRare: function () { spawnRareGuest(getSeasonContext(getNow()), true); },
    triggerWind: function () { spawnTreeBurst(getSeasonContext(getNow()), null, null, 7, false); },
    clearCache: clearSpriteCache,
    triggerSurprise: function (type) { forceSurprise(type); },
    getStreak: function () { return { count: store.extra.streak.count, best: store.extra.streak.best }; },
    setBirthday: function (month, day, name) {
      var mo = Math.floor(Number(month)), da = Math.floor(Number(day));
      if (mo >= 1 && mo <= 12 && da >= 1 && da <= daysInSolarMonth(mo, 2000)) {
        store.settings.birthday = { month: mo, day: da, name: String(name || '').replace(/[\u0000-\u001F<>]/g, '').trim().slice(0, 24) };
        safeSaveStore();
        return true;
      }
      return false;
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSeasonsAddon);
  } else {
    bootSeasonsAddon();
  }
})();
