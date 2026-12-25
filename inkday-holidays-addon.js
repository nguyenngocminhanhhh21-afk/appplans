/* ============================================================================
 * InkDay Holidays Add-on v1.0
 * Nhấn lịch ngày lễ Việt Nam & Quốc tế (Dương lịch + Âm lịch GMT+7)
 * - Chuẩn ES2017 (tương thích hoàn toàn Safari iOS & trình duyệt cũ)
 * - Đồng bộ giao diện Vẽ tay (Bullet Journal) & Pixel Mode (html.px-mode)
 * - Tự tính Âm lịch, Giao thừa (29/30 Tết), lễ biến động (Ngày của Mẹ/Cha)
 * ========================================================================== */
(function () {
  'use strict';

  if (window.__INKDAY_HOLIDAYS_LOADED__) return;
  window.__INKDAY_HOLIDAYS_LOADED__ = true;

  /* --------------------------------------------------------------------------
   * 1. CẤU HÌNH SELECTOR (đã khóa theo index.html)
   * ------------------------------------------------------------------------ */
  var CONFIG = {
    STORAGE_KEY: 'inkday_holidays_cfg_v1',
    TIMEZONE: 7, // GMT+7 Việt Nam
    selectors: {
      calendarContainer: ['#calGrid'],
      monthLabel: ['#calMonthLabel'],
      dayCell: ['.cal-cell'],
      outsideClasses: ['other-month']
    }
  };

  /* --------------------------------------------------------------------------
   * 2. LƯU TRẠNG THÁI CÀI ĐẶT NGƯỜI DÙNG
   * ------------------------------------------------------------------------ */
  var prefs = {
    enabled: true,
    showLunarDots: true
  };

  function loadPrefs() {
    try {
      var raw = window.localStorage.getItem(CONFIG.STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (typeof parsed.enabled === 'boolean') prefs.enabled = parsed.enabled;
        if (typeof parsed.showLunarDots === 'boolean') prefs.showLunarDots = parsed.showLunarDots;
      }
    } catch (e) {
      // Bỏ qua nếu Safari chặn localStorage ở chế độ riêng tư
    }
  }

  function savePrefs() {
    try {
      window.localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(prefs));
    } catch (e) {
      // Bỏ qua lỗi quota / private mode
    }
  }

  /* --------------------------------------------------------------------------
   * 3. BỘ TÍNH ÂM LỊCH VIỆT NAM (Thuật toán Hồ Ngọc Đức - GMT+7)
   * ------------------------------------------------------------------------ */
  var PI = Math.PI;
  var lunarCache = {};

  function jdFromDate(dd, mm, yy) {
    var a = Math.floor((14 - mm) / 12);
    var y = yy + 4800 - a;
    var m = mm + 12 * a - 3;
    return (
      dd +
      Math.floor((153 * m + 2) / 5) +
      365 * y +
      Math.floor(y / 4) -
      Math.floor(y / 100) +
      Math.floor(y / 400) -
      32045
    );
  }

  function getNewMoonDay(k, timeZone) {
    var T = k / 1236.85;
    var T2 = T * T;
    var T3 = T2 * T;
    var dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;

    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));

    var deltat;
    if (T < -11) {
      deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
    } else {
      deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
    }
    var JdNew = Jd1 + C1 - deltat;
    return Math.floor(JdNew + 0.5 + timeZone / 24);
  }

  function getSunLongitude(dayNumber, timeZone) {
    var jdn = dayNumber - 0.5 - timeZone / 24;
    var T = (jdn - 2451545.0) / 36525;
    var T2 = T * T;
    var dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr;
    L = L - PI * 2 * Math.floor(L / (PI * 2));
    return Math.floor((L / PI) * 6);
  }

  function getLunarMonth11(yy, timeZone) {
    var off = jdFromDate(31, 12, yy) - 2415021;
    var k = Math.floor(off / 29.530588853);
    var nm = getNewMoonDay(k, timeZone);
    var sunLong = getSunLongitude(nm, timeZone);
    if (sunLong >= 9) {
      nm = getNewMoonDay(k - 1, timeZone);
    }
    return nm;
  }

  function getLeapMonthOffset(a11, timeZone) {
    var k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    var last = 0;
    var i = 1;
    var arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    do {
      last = arc;
      i++;
      arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    } while (arc !== last && i < 14);
    return i - 1;
  }

  function solarToLunar(dd, mm, yy) {
    var key = yy + '-' + mm + '-' + dd;
    if (lunarCache[key]) return lunarCache[key];

    var tz = CONFIG.TIMEZONE;
    var dayNumber = jdFromDate(dd, mm, yy);
    var k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
    var monthStart = getNewMoonDay(k + 1, tz);
    if (monthStart > dayNumber) {
      monthStart = getNewMoonDay(k, tz);
    }
    var a11 = getLunarMonth11(yy, tz);
    var b11 = a11;
    var lunarYear;
    if (a11 >= monthStart) {
      lunarYear = yy;
      a11 = getLunarMonth11(yy - 1, tz);
    } else {
      lunarYear = yy + 1;
      b11 = getLunarMonth11(yy + 1, tz);
    }
    var lunarDay = dayNumber - monthStart + 1;
    var diff = Math.floor((monthStart - a11) / 29);
    var lunarLeap = 0;
    var lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      var leapMonthDiff = getLeapMonthOffset(a11, tz);
      if (diff >= leapMonthDiff) {
        lunarMonth = diff + 10;
        if (diff === leapMonthDiff) {
          lunarLeap = 1;
        }
      }
    }
    if (lunarMonth > 12) lunarMonth = lunarMonth - 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear = lunarYear - 1;

    var res = {
      day: lunarDay,
      month: lunarMonth,
      year: lunarYear,
      leap: lunarLeap
    };
    lunarCache[key] = res;
    return res;
  }

  /* --------------------------------------------------------------------------
   * 4. DANH SÁCH NGÀY LỄ (VN + Quốc tế phổ biến tại VN)
   *    tier: 1 (Lễ lớn - vòng khoanh + nền dịu)
   *    tier: 2 (Lễ văn hóa/quốc tế - gạch chân lượn sóng + icon mini)
   *    palette: 'red' | 'pink' | 'gold' | 'green' | 'purple' | 'blue'
   * ------------------------------------------------------------------------ */
  var SOLAR_HOLIDAYS = {
    '1-1': {
      id: 'new-year',
      name: 'Tết Dương lịch',
      shortName: 'Tết Dương',
      icon: '🎆',
      tier: 1,
      palette: 'gold',
      note: 'Chúc năm mới vạn sự hanh thông, deadline nhẹ tênh!',
      particles: ['🎆', '✨', '🌟']
    },
    '2-14': {
      id: 'valentine',
      name: 'Lễ Tình nhân Valentine',
      shortName: 'Valentine',
      icon: '💘',
      tier: 2,
      palette: 'pink',
      note: 'Có người thương hay tự thương mình hôm nay đều xứng đáng có quà ngọt!',
      particles: ['💗', '💘', '✨']
    },
    '3-8': {
      id: 'womens-day',
      name: 'Quốc tế Phụ nữ 8/3',
      shortName: '8/3',
      icon: '🌷',
      tier: 2,
      palette: 'pink',
      note: 'Chúc luôn rạng rỡ, dịu dàng với bản thân và bản lĩnh với cuộc đời!',
      particles: ['🌷', '🌸', '✨']
    },
    '4-1': {
      id: 'april-fools',
      name: 'Ngày Cá tháng Tư',
      shortName: 'Cá tháng Tư',
      icon: '🃏',
      tier: 2,
      palette: 'purple',
      note: 'Cảnh giác cao độ với mọi lời hứa hẹn hôm nay nha!',
      particles: ['🃏', '😜', '✨']
    },
    '4-30': {
      id: 'reunification',
      name: 'Ngày Giải phóng miền Nam',
      shortName: '30/4',
      icon: '⭐',
      tier: 1,
      palette: 'red',
      note: 'Kỷ niệm 30/4 — Tự hào lịch sử và tận hưởng kỳ nghỉ thật đã!',
      particles: ['⭐', '🕊️', '✨']
    },
    '5-1': {
      id: 'labor-day',
      name: 'Quốc tế Lao động',
      shortName: '1/5',
      icon: '🌿',
      tier: 1,
      palette: 'green',
      note: 'Tạm gác việc lại nạp năng lượng cho bản thân thôi!',
      particles: ['🌿', '☀️', '✨']
    },
    '6-1': {
      id: 'childrens-day',
      name: 'Quốc tế Thiếu nhi',
      shortName: '1/6',
      icon: '🎈',
      tier: 2,
      palette: 'blue',
      note: 'Lớn rồi vẫn có quyền tự thưởng cho đứa trẻ bên trong một ly trà sữa!',
      particles: ['🎈', '🍬', '✨']
    },
    '9-2': {
      id: 'national-day',
      name: 'Quốc khánh Việt Nam',
      shortName: 'Quốc khánh',
      icon: '⭐',
      tier: 1,
      palette: 'red',
      note: 'Mừng Quốc khánh 2/9 — Rực rỡ sắc cờ và bình yên ngập tràn!',
      particles: ['⭐', '🎆', '✨']
    },
    '10-20': {
      id: 'vn-womens-day',
      name: 'Ngày Phụ nữ Việt Nam',
      shortName: '20/10',
      icon: '💐',
      tier: 2,
      palette: 'pink',
      note: 'Chúc một ngày 20/10 thật xinh tươi, vui vẻ và được yêu chiều!',
      particles: ['💐', '🌸', '✨']
    },
    '10-31': {
      id: 'halloween',
      name: 'Lễ hội Halloween',
      shortName: 'Halloween',
      icon: '🎃',
      tier: 2,
      palette: 'purple',
      note: 'Trick or Treat! Đêm nay bí ngô lên đèn, cẩn thận mấy pha giật mình nha.',
      particles: ['🎃', '👻', '✨']
    },
    '11-20': {
      id: 'teachers-day',
      name: 'Ngày Nhà giáo Việt Nam',
      shortName: 'Nhà giáo VN',
      icon: '📖',
      tier: 2,
      palette: 'gold',
      note: 'Tri ân thầy cô — những người lái đò thầm lặng!',
      particles: ['📖', '🌻', '✨']
    },
    '12-24': {
      id: 'xmas-eve',
      name: 'Đêm Giáng Sinh',
      shortName: 'Đêm Noel',
      icon: '🎄',
      tier: 1,
      palette: 'blue',
      note: 'Chuông leng keng rồi, tối nay đi dạo phố ngắm đèn ấm áp nha!',
      particles: ['❄️', '🎄', '✨']
    },
    '12-25': {
      id: 'christmas',
      name: 'Lễ Giáng Sinh',
      shortName: 'Giáng Sinh',
      icon: '🎅',
      tier: 1,
      palette: 'red',
      note: 'Merry Christmas! Mong mọi điều an lành ghé qua bên bồ.',
      particles: ['❄️', '🎅', '🌟']
    },
    '12-31': {
      id: 'new-year-eve',
      name: 'Giao thừa Dương lịch',
      shortName: 'Countdown',
      icon: '🥂',
      tier: 2,
      palette: 'gold',
      note: 'Ngày cuối cùng của năm — tự vỗ vai vì đã cố gắng hết mình nha!',
      particles: ['🥂', '🎆', '✨']
    }
  };

  var LUNAR_HOLIDAYS = {
    '1-1': {
      id: 'tet-1',
      name: 'Mùng 1 Tết Nguyên Đán',
      shortName: 'Mùng 1 Tết',
      icon: '🧧',
      tier: 1,
      palette: 'red',
      note: 'Chúc mừng năm mới! Lì xì dày cộp, cả năm bình an rực rỡ!',
      particles: ['🧧', '🌸', '✨']
    },
    '1-2': {
      id: 'tet-2',
      name: 'Mùng 2 Tết Nguyên Đán',
      shortName: 'Mùng 2 Tết',
      icon: '🌸',
      tier: 1,
      palette: 'red',
      note: 'Mùng 2 du xuân, ăn ngon mặc đẹp, chuyện cũ cho qua!',
      particles: ['🌸', '🌼', '✨']
    },
    '1-3': {
      id: 'tet-3',
      name: 'Mùng 3 Tết Nguyên Đán',
      shortName: 'Mùng 3 Tết',
      icon: '🏮',
      tier: 1,
      palette: 'red',
      note: 'Mùng 3 Tết thầy — trọn vẹn không khí đầu xuân!',
      particles: ['🏮', '🌸', '✨']
    },
    '1-15': {
      id: 'tet-nguyen-tieu',
      name: 'Rằm tháng Giêng (Tết Nguyên Tiêu)',
      shortName: 'Nguyên Tiêu',
      icon: '🏮',
      tier: 2,
      palette: 'gold',
      note: 'Trăng tròn đầu năm — cầu một năm suôn sẻ, tâm an trí sáng.',
      particles: ['🏮', '🌕', '✨']
    },
    '3-10': {
      id: 'hung-kings',
      name: 'Giỗ Tổ Hùng Vương',
      shortName: 'Giỗ Tổ 10/3',
      icon: '⛩️',
      tier: 1,
      palette: 'gold',
      note: 'Dù ai đi ngược về xuôi, nhớ ngày Giỗ Tổ mùng mười tháng ba.',
      particles: ['⛩️', '🌼', '✨']
    },
    '7-7': {
      id: 'that-tich',
      name: 'Lễ Thất Tịch (7/7 ÂL)',
      shortName: 'Thất Tịch',
      icon: '🌌',
      tier: 2,
      palette: 'purple',
      note: 'Mùa mưa ngâu tới rồi — hôm nay có làm một chén chè đậu đỏ không ta?',
      particles: ['🌌', '💫', '✨']
    },
    '7-15': {
      id: 'vu-lan',
      name: 'Lễ Vu Lan (Rằm tháng 7)',
      shortName: 'Vu Lan',
      icon: '🌹',
      tier: 2,
      palette: 'pink',
      note: 'Mùa báo hiếu — gửi lời thương tới những người quan trọng nhất.',
      particles: ['🌹', '🌕', '✨']
    },
    '8-15': {
      id: 'mid-autumn',
      name: 'Tết Trung Thu',
      shortName: 'Trung Thu',
      icon: '🥮',
      tier: 1,
      palette: 'gold',
      note: 'Đêm nay trăng sáng nhất năm — cắt bánh nướng pha trà ngắm trăng thôi!',
      particles: ['🥮', '🌕', '🏮']
    },
    '12-23': {
      id: 'ong-tao',
      name: 'Ông Công Ông Táo',
      shortName: 'Ông Táo',
      icon: '🐟',
      tier: 2,
      palette: 'gold',
      note: 'Cá chép hóa rồng — bắt đầu đếm ngược không khí đón Tết rồi!',
      particles: ['🐟', '✨', '🏮']
    }
  };

  var GIAO_THUA_OBJ = {
    id: 'giao-thua',
    name: 'Đêm Giao Thừa Âm lịch',
    shortName: 'Giao Thừa',
    icon: '🧨',
    tier: 1,
    palette: 'red',
    note: 'Khép lại năm cũ, sẵn sàng đón khoảnh khắc giao thừa rực rỡ!',
    particles: ['🧨', '🎆', '🌸']
  };

  var MOTHERS_DAY_OBJ = {
    id: 'mothers-day',
    name: 'Ngày của Mẹ',
    shortName: 'Ngày của Mẹ',
    icon: '💐',
    tier: 2,
    palette: 'pink',
    note: 'Chủ nhật thứ 2 tháng 5 — dành một lời chúc ấm áp tới Mẹ nha!',
    particles: ['💐', '💗', '✨']
  };

  var FATHERS_DAY_OBJ = {
    id: 'fathers-day',
    name: 'Ngày của Cha',
    shortName: 'Ngày của Cha',
    icon: '👔',
    tier: 2,
    palette: 'blue',
    note: 'Chủ nhật thứ 3 tháng 6 — gửi lời chúc sức khỏe tới Cha nha!',
    particles: ['👔', '⭐', '✨']
  };

  /* --------------------------------------------------------------------------
   * 5. TRA CỨU LỄ & PHA TRĂNG CHO 1 NGÀY BẤT KỲ
   * ------------------------------------------------------------------------ */
  function getDateInfo(year, month, day) {
    var holidays = [];
    var lunar = solarToLunar(day, month, year);

    // 1. Lễ Dương cố định
    var sKey = month + '-' + day;
    if (SOLAR_HOLIDAYS[sKey]) {
      holidays.push(SOLAR_HOLIDAYS[sKey]);
    }

    // 2. Lễ Dương biến động theo tuần (Ngày của Mẹ / Ngày của Cha)
    var dt = new Date(year, month - 1, day);
    var dow = dt.getDay(); // 0 = Chủ nhật
    if (month === 5 && dow === 0 && day >= 8 && day <= 14) {
      holidays.push(MOTHERS_DAY_OBJ);
    }
    if (month === 6 && dow === 0 && day >= 15 && day <= 21) {
      holidays.push(FATHERS_DAY_OBJ);
    }

    // 3. Lễ Âm cố định (chỉ tính tháng thường, không tính tháng nhuận)
    if (lunar.leap === 0) {
      var lKey = lunar.month + '-' + lunar.day;
      if (LUNAR_HOLIDAYS[lKey]) {
        holidays.push(LUNAR_HOLIDAYS[lKey]);
      }
    }

    // 4. Kiểm tra Đêm Giao Thừa (ngày mai là Mùng 1 tháng 1 Âm lịch)
    var tomorrow = new Date(year, month - 1, day + 1);
    var tLunar = solarToLunar(tomorrow.getDate(), tomorrow.getMonth() + 1, tomorrow.getFullYear());
    if (tLunar.day === 1 && tLunar.month === 1 && tLunar.leap === 0) {
      holidays.push(GIAO_THUA_OBJ);
    }

    // Sắp xếp để Hạng 1 luôn đứng trước nếu có 2 lễ trùng ngày
    holidays.sort(function (a, b) {
      return a.tier - b.tier;
    });

    // Chấm trăng Rằm / Mùng 1 (chỉ hiện nhẹ khi ngày đó không có lễ)
    var moonPhase = null;
    if (holidays.length === 0) {
      if (lunar.day === 1) moonPhase = 'new';
      else if (lunar.day === 15) moonPhase = 'full';
    }

    return {
      year: year,
      month: month,
      day: day,
      lunar: lunar,
      holidays: holidays,
      primary: holidays.length > 0 ? holidays[0] : null,
      moonPhase: moonPhase
    };
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatYMD(y, m, d) {
    return y + '-' + pad2(m) + '-' + pad2(d);
  }

  function getCountdownText(year, month, day) {
    var now = new Date();
    var todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var targetMid = new Date(year, month - 1, day).getTime();
    var diffDays = Math.round((targetMid - todayMid) / 86400000);

    if (diffDays === 0) return 'Hôm nay';
    if (diffDays === 1) return 'Ngày mai';
    if (diffDays > 1) return 'Còn ' + diffDays + ' ngày';
    if (diffDays === -1) return 'Hôm qua';
    return 'Đã qua ' + Math.abs(diffDays) + ' ngày';
  }

  /* --------------------------------------------------------------------------
   * 6. CSS (Đồng bộ Vẽ tay + Pixel Mode + An toàn tương phản mọi Theme)
   * ------------------------------------------------------------------------ */
  function injectStyles() {
    if (document.getElementById('idh-styles')) return;

    var css = [
      /* Lớp gốc ô ngày - dùng isolation để nền lễ luôn nằm dưới chữ & chấm task */
      '.idh-cell {',
      '  position: relative !important;',
      '  isolation: isolate;',
      '}',
      '.idh-layer {',
      '  position: absolute;',
      '  top: 0; right: 0; bottom: 0; left: 0;',
      '  pointer-events: none;',
      '  border-radius: inherit;',
      '  overflow: hidden;',
      '  z-index: -1;',
      '}',

      /* Bảng màu pastel trong suốt (không xung đột nền sáng/tối) */
      '.idh-p-red    { --idh-tint: rgba(239, 68, 68, 0.16);  --idh-stroke: #e11d48; --idh-chip-bg: rgba(239, 68, 68, 0.13);  --idh-chip-bd: rgba(225, 29, 72, 0.35); }',
      '.idh-p-pink   { --idh-tint: rgba(236, 72, 153, 0.16); --idh-stroke: #db2777; --idh-chip-bg: rgba(236, 72, 153, 0.13); --idh-chip-bd: rgba(219, 39, 119, 0.35); }',
      '.idh-p-gold   { --idh-tint: rgba(245, 158, 11, 0.18); --idh-stroke: #d97706; --idh-chip-bg: rgba(245, 158, 11, 0.15); --idh-chip-bd: rgba(217, 119, 6, 0.38); }',
      '.idh-p-green  { --idh-tint: rgba(16, 185, 129, 0.16); --idh-stroke: #059669; --idh-chip-bg: rgba(16, 185, 129, 0.13); --idh-chip-bd: rgba(5, 150, 105, 0.35); }',
      '.idh-p-purple { --idh-tint: rgba(139, 92, 246, 0.16); --idh-stroke: #7c3aed; --idh-chip-bg: rgba(139, 92, 246, 0.13); --idh-chip-bd: rgba(124, 58, 237, 0.35); }',
      '.idh-p-blue   { --idh-tint: rgba(59, 130, 246, 0.16); --idh-stroke: #2563eb; --idh-chip-bg: rgba(59, 130, 246, 0.13); --idh-chip-bd: rgba(37, 99, 235, 0.35); }',

      /* Hạng 1: Nền pastel nhẹ + Vòng khoanh nét bút chì vẽ tay */
      '.idh-tier-1 .idh-bg {',
      '  position: absolute;',
      '  top: 2px; right: 2px; bottom: 2px; left: 2px;',
      '  border-radius: inherit;',
      '  background: var(--idh-tint);',
      '}',
      '.idh-ring-svg {',
      '  position: absolute;',
      '  top: 1px; left: 1px;',
      '  width: calc(100% - 2px);',
      '  height: calc(100% - 2px);',
      '  overflow: visible;',
      '}',
      '.idh-ring-svg path {',
      '  fill: none;',
      '  stroke: var(--idh-stroke);',
      '  stroke-width: 2.2;',
      '  stroke-linecap: round;',
      '  stroke-linejoin: round;',
      '  opacity: 0.78;',
      '}',

      /* Hạng 2: Gạch chân lượn sóng bút dạ quang */
      '.idh-wave-svg {',
      '  position: absolute;',
      '  left: 14%;',
      '  right: 14%;',
      '  bottom: 0;',
      '  width: 72%;',
      '  height: 3px;',
      '}',
      '.idh-wave-svg path {',
      '  fill: none;',
      '  stroke: var(--idh-stroke);',
      '  stroke-width: 2.6;',
      '  stroke-linecap: round;',
      '  opacity: 0.72;',
      '}',

      /* Sticker icon ghim góc trên bên phải */
      '.idh-badge {',
      '  position: absolute;',
      '  top: 1px;',
      '  right: 2px;',
      '  font-size: 10px;',
      '  line-height: 1;',
      '  pointer-events: none;',
      '  z-index: 2;',
      '  filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.15));',
      '  user-select: none;',
      '}',
      '.idh-tier-2 .idh-badge {',
      '  font-size: 9px;',
      '  opacity: 0.92;',
      '}',

      /* Chấm trăng Rằm / Mùng 1 tinh tế ở góc trên trái */
      '.idh-moon {',
      '  position: absolute;',
      '  top: 3px;',
      '  left: 3px;',
      '  width: 5px;',
      '  height: 5px;',
      '  border-radius: 50%;',
      '  pointer-events: none;',
      '  z-index: 1;',
      '  opacity: 0.7;',
      '}',
      '.idh-moon-full {',
      '  background: #f59e0b;',
      '  box-shadow: 0 0 4px rgba(245, 158, 11, 0.7);',
      '}',
      '.idh-moon-new {',
      '  background: transparent;',
      '  border: 1.4px solid currentColor;',
      '  opacity: 0.42;',
      '  box-sizing: border-box;',
      '}',

      /* Thanh chú giải "Lễ trong tháng" nằm ngay chân lịch */
      '.idh-bar {',
      '  margin-top: 8px;',
      '  padding: 8px 10px;',
      '  border-radius: 12px;',
      '  background: rgba(128, 128, 128, 0.07);',
      '  border: 1px dashed rgba(128, 128, 128, 0.25);',
      '  font-size: 12px;',
      '  line-height: 1.4;',
      '  box-sizing: border-box;',
      '}',
      '.idh-bar-head {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.idh-bar-title {',
      '  font-weight: 700;',
      '  font-size: 11.5px;',
      '  opacity: 0.82;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '}',
      '.idh-toggles {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '}',
      '.idh-toggle-btn {',
      '  appearance: none;',
      '  -webkit-appearance: none;',
      '  border: 1px solid rgba(128, 128, 128, 0.28);',
      '  background: transparent;',
      '  color: inherit;',
      '  border-radius: 999px;',
      '  padding: 2px 8px;',
      '  font-size: 10.5px;',
      '  font-family: inherit;',
      '  cursor: pointer;',
      '  opacity: 0.62;',
      '  transition: opacity 0.15s ease, transform 0.12s ease, background 0.15s ease;',
      '}',
      '.idh-toggle-btn.is-on {',
      '  opacity: 1;',
      '  background: rgba(128, 128, 128, 0.14);',
      '  font-weight: 600;',
      '}',
      '.idh-toggle-btn:active {',
      '  transform: scale(0.94);',
      '}',

      /* Danh sách chip ngày lễ trong tháng */
      '.idh-chips {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '  margin-top: 7px;',
      '}',
      '.idh-chip {',
      '  appearance: none;',
      '  -webkit-appearance: none;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  padding: 3px 8px;',
      '  border-radius: 999px;',
      '  border: 1px solid var(--idh-chip-bd);',
      '  background: var(--idh-chip-bg);',
      '  color: inherit;',
      '  font-size: 11.5px;',
      '  font-family: inherit;',
      '  cursor: pointer;',
      '  transition: transform 0.12s ease, filter 0.15s ease;',
      '}',
      '.idh-chip:hover {',
      '  filter: brightness(1.06);',
      '}',
      '.idh-chip:active {',
      '  transform: scale(0.95);',
      '}',
      '.idh-chip-date {',
      '  font-weight: 700;',
      '  color: var(--idh-stroke);',
      '}',
      '.idh-chip-empty {',
      '  font-size: 11px;',
      '  opacity: 0.6;',
      '  margin-top: 5px;',
      '  font-style: italic;',
      '}',

      /* Thẻ lời chúc + đếm ngược khi bấm vào một ngày lễ */
      '.idh-spotlight {',
      '  margin-top: 7px;',
      '  padding: 7px 9px;',
      '  border-radius: 10px;',
      '  background: var(--idh-chip-bg);',
      '  border-left: 3px solid var(--idh-stroke);',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 2px;',
      '  animation: idhFadeIn 0.2s ease-out;',
      '}',
      '.idh-spot-top {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.idh-spot-name {',
      '  font-weight: 700;',
      '  font-size: 12px;',
      '}',
      '.idh-spot-meta {',
      '  font-size: 10.5px;',
      '  font-weight: 600;',
      '  color: var(--idh-stroke);',
      '  opacity: 0.92;',
      '}',
      '.idh-spot-note {',
      '  font-size: 11.5px;',
      '  opacity: 0.88;',
      '}',
      '@keyframes idhFadeIn {',
      '  from { opacity: 0; transform: translateY(-3px); }',
      '  to   { opacity: 1; transform: translateY(0); }',
      '}',

      /* Hạt bung nhẹ khi bấm trúng ngày lễ (tự hủy sau 850ms) */
      '.idh-burst-host {',
      '  position: fixed;',
      '  left: 0;',
      '  top: 0;',
      '  width: 0;',
      '  height: 0;',
      '  pointer-events: none;',
      '  z-index: 99999;',
      '}',
      '.idh-particle {',
      '  position: fixed;',
      '  font-size: 13px;',
      '  line-height: 1;',
      '  pointer-events: none;',
      '  user-select: none;',
      '  will-change: transform, opacity;',
      '  transition: transform 0.78s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.78s ease-out;',
      '}',

      /* Đồng bộ tự động sang PIXEL MODE (html.px-mode) */
      'html.px-mode .idh-ring-svg { display: none; }',
      'html.px-mode .idh-tier-1 .idh-bg {',
      '  top: 1px; right: 1px; bottom: 1px; left: 1px;',
      '  border-radius: 0 !important;',
      '  border: 2px solid var(--idh-stroke);',
      '  box-sizing: border-box;',
      '}',
      'html.px-mode .idh-wave-svg { display: none; }',
      'html.px-mode .idh-tier-2 .idh-bg {',
      '  position: absolute;',
      '  left: 3px;',
      '  right: 3px;',
      '  bottom: 0;',
      '  height: 2px;',
      '  background: var(--idh-stroke);',
      '  opacity: 0.85;',
      '}',
      'html.px-mode .idh-moon { border-radius: 0 !important; }',
      'html.px-mode .idh-bar,',
      'html.px-mode .idh-chip,',
      'html.px-mode .idh-toggle-btn,',
      'html.px-mode .idh-spotlight {',
      '  border-radius: 0 !important;',
      '  border-style: solid;',
      '  border-width: 2px;',
      '}',

      /* Tối ưu mobile màn hình nhỏ */
      '@media (max-width: 480px) {',
      '  .idh-badge { font-size: 9px; top: 0; right: 1px; }',
      '  .idh-tier-2 .idh-badge { font-size: 8px; }',
      '  .idh-bar { padding: 7px 8px; }',
      '  .idh-chip { font-size: 11px; padding: 2px 7px; }',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  .idh-spotlight { animation: none; }',
      '  .idh-particle { display: none; }',
      '}'
    ].join('\n');

    var style = document.createElement('style');
    style.id = 'idh-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  /* --------------------------------------------------------------------------
   * 7. NHẬN DIỆN LƯỚI LỊCH & THÁNG HIỆN TẠI
   * ------------------------------------------------------------------------ */
  function queryFirst(selectorList) {
    for (var i = 0; i < selectorList.length; i++) {
      var el = document.querySelector(selectorList[i]);
      if (el) return el;
    }
    return null;
  }

  function hasOutsideClass(el) {
    if (!el || !el.classList) return false;
    var list = CONFIG.selectors.outsideClasses;
    for (var i = 0; i < list.length; i++) {
      if (el.classList.contains(list[i])) return true;
    }
    return false;
  }

  function parseYMDString(str) {
    if (!str) return null;
    var m = String(str).match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
    if (!m) return null;
    return {
      year: parseInt(m[1], 10),
      month: parseInt(m[2], 10),
      day: parseInt(m[3], 10)
    };
  }

  function parseMonthYearFromText(text) {
    if (!text) return null;
    var clean = String(text).trim();

    // Dạng "Tháng 12, 2026" hoặc "Tháng 12 / 2026" hoặc "T12 2026"
    var vnMatch = clean.match(/(?:Tháng|Thang|T)\s*(\d{1,2})\D+(\d{4})/i);
    if (vnMatch) {
      return { month: parseInt(vnMatch[1], 10), year: parseInt(vnMatch[2], 10) };
    }
    // Dạng "12/2026" hoặc "12 - 2026"
    var numMatch = clean.match(/\b(0?[1-9]|1[0-2])\s*[\/\-]\s*(\d{4})\b/);
    if (numMatch) {
      return { month: parseInt(numMatch[1], 10), year: parseInt(numMatch[2], 10) };
    }
    // Dạng "2026-12"
    var isoMatch = clean.match(/\b(\d{4})\s*[\/\-]\s*(0?[1-9]|1[0-2])\b/);
    if (isoMatch) {
      return { month: parseInt(isoMatch[2], 10), year: parseInt(isoMatch[1], 10) };
    }
    // Dạng tiếng Anh "December 2026"
    var monthsEn = [
      'january', 'february', 'march', 'april', 'may', 'june',
      'july', 'august', 'september', 'october', 'november', 'december'
    ];
    var lower = clean.toLowerCase();
    for (var i = 0; i < monthsEn.length; i++) {
      if (lower.indexOf(monthsEn[i]) !== -1) {
        var yr = clean.match(/\b(\d{4})\b/);
        if (yr) return { month: i + 1, year: parseInt(yr[1], 10) };
      }
    }
    return null;
  }

  function getAppStateSafe() {
    try {
      if (typeof state !== 'undefined' && state) return state;
    } catch (e) {
      // ignore
    }
    if (window.state) return window.state;
    return null;
  }

  function detectViewMonthYear() {
    // Ưu tiên 0: index.html khai báo let viewYear, viewMonth (0-11)
    try {
      if (typeof viewYear === 'number' && typeof viewMonth === 'number') {
        return { year: viewYear, month: viewMonth + 1 };
      }
    } catch (e) {
      // let chưa khởi tạo xong: dùng tiêu đề tháng bên dưới
    }

    // Ưu tiên 1: Đọc tiêu đề tháng trên UI
    var labelEl = queryFirst(CONFIG.selectors.monthLabel);
    if (labelEl) {
      var parsed = parseMonthYearFromText(labelEl.textContent);
      if (parsed) return parsed;
    }

    // Ưu tiên 2: Thử đọc từ biến state toàn cục của InkDay nếu có
    var appState = getAppStateSafe();
    if (appState) {
      if (typeof appState.viewYear === 'number' && typeof appState.viewMonth === 'number') {
        return { year: appState.viewYear, month: appState.viewMonth + 1 };
      }
      if (typeof appState.calYear === 'number' && typeof appState.calMonth === 'number') {
        return { year: appState.calYear, month: appState.calMonth + 1 };
      }
    }

    // Dự phòng: Tháng hiện tại của hệ thống
    var now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  }

  function extractDayNumber(cell) {
    // Lấy số ngày thuần, bỏ qua text của các phần tử do addon tự gắn vào
    var clone = cell.cloneNode(true);
    var ownNodes = clone.querySelectorAll('.idh-layer, .idh-badge, .idh-moon');
    for (var i = 0; i < ownNodes.length; i++) {
      if (ownNodes[i].parentNode) ownNodes[i].parentNode.removeChild(ownNodes[i]);
    }
    var txt = (clone.textContent || '').trim();
    var m = txt.match(/^\s*(\d{1,2})\b/);
    if (!m) return null;
    var num = parseInt(m[1], 10);
    return num >= 1 && num <= 31 ? num : null;
  }

  function findCalendarContext() {
    var grid = queryFirst(CONFIG.selectors.calendarContainer);
    var cells = [];
    var view = detectViewMonthYear();

    // Trường hợp A: Các ô có sẵn data-date / data-ymd / data-iso
    var rootScope = grid || document;
    var attrCells = rootScope.querySelectorAll('[data-date], [data-ymd], [data-iso]');
    if (attrCells.length >= 28) {
      var midCell = attrCells[Math.floor(attrCells.length / 2)];
      var midParsed = parseYMDString(
        midCell.getAttribute('data-date') ||
        midCell.getAttribute('data-ymd') ||
        midCell.getAttribute('data-iso')
      );
      if (midParsed) {
        view = { year: midParsed.year, month: midParsed.month };
      }
      if (!grid && attrCells[0] && attrCells[0].parentElement) {
        grid = attrCells[0].parentElement;
      }
      for (var i = 0; i < attrCells.length; i++) {
        var el = attrCells[i];
        var raw = el.getAttribute('data-date') || el.getAttribute('data-ymd') || el.getAttribute('data-iso');
        var p = parseYMDString(raw);
        if (p) {
          cells.push({ el: el, year: p.year, month: p.month, day: p.day });
        }
      }
      return { grid: grid, view: view, cells: cells };
    }

    // Trường hợp B: Quét con trực tiếp bên trong grid theo tiêu đề tháng
    if (grid) {
      var candidates = grid.children;
      for (var j = 0; j < candidates.length; j++) {
        var c = candidates[j];
        if (hasOutsideClass(c)) continue;
        var dNum = extractDayNumber(c);
        if (dNum !== null) {
          cells.push({ el: c, year: view.year, month: view.month, day: dNum });
        }
      }
      return { grid: grid, view: view, cells: cells };
    }

    return null;
  }

  /* --------------------------------------------------------------------------
   * 8. VẼ TRANG TRÍ Ô LỊCH & THANH CHÚ GIẢI CHÂN LỊCH
   * ------------------------------------------------------------------------ */
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function createHandCircleSvg() {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'idh-ring-svg');
    svg.setAttribute('viewBox', '0 0 44 44');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');

    var path = document.createElementNS(SVG_NS, 'path');
    // Nét khoanh tròn hơi lệch tay giống bút chì vẽ trong sổ tay
    path.setAttribute(
      'd',
      'M24 3.5 C12 3 4 10.5 3.8 22.2 C3.6 33.5 11.8 40.8 23.2 40.5 C34.8 40.2 41 32.2 40.4 20.8 C39.9 10.2 31.8 4.4 20.5 4.8'
    );
    svg.appendChild(path);
    return svg;
  }

  function createWaveSvg() {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'idh-wave-svg');
    svg.setAttribute('viewBox', '0 0 60 10');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');

    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M2 6 Q 11 2, 20 6 T 38 6 T 58 6');
    svg.appendChild(path);
    return svg;
  }

  function clearCellDecoration(el) {
    el.classList.remove(
      'idh-cell', 'idh-cell-holiday', 'idh-tier-1', 'idh-tier-2',
      'idh-p-red', 'idh-p-pink', 'idh-p-gold', 'idh-p-green', 'idh-p-purple', 'idh-p-blue'
    );
    el.removeAttribute('data-idh-ymd');
    var oldNodes = el.querySelectorAll('.idh-layer, .idh-badge, .idh-moon');
    for (var i = 0; i < oldNodes.length; i++) {
      if (oldNodes[i].parentNode) oldNodes[i].parentNode.removeChild(oldNodes[i]);
    }
  }

  function decorateCell(cellInfo, dateInfo) {
    var el = cellInfo.el;
    clearCellDecoration(el);

    if (!prefs.enabled) return;

    var primary = dateInfo.primary;
    var showMoon = prefs.showLunarDots && dateInfo.moonPhase;

    if (!primary && !showMoon) return;

    el.classList.add('idh-cell');
    el.setAttribute('data-idh-ymd', formatYMD(dateInfo.year, dateInfo.month, dateInfo.day));

    if (primary) {
      el.classList.add('idh-cell-holiday', 'idh-tier-' + primary.tier, 'idh-p-' + primary.palette);

      var layer = document.createElement('span');
      layer.className = 'idh-layer';

      var bg = document.createElement('span');
      bg.className = 'idh-bg';
      layer.appendChild(bg);

      if (primary.tier === 1) {
        layer.appendChild(createHandCircleSvg());
      } else {
        layer.appendChild(createWaveSvg());
      }
      el.appendChild(layer);

      var badge = document.createElement('span');
      badge.className = 'idh-badge';
      badge.textContent = primary.icon;
      badge.setAttribute('aria-hidden', 'true');
      el.appendChild(badge);

      // Giữ title hỗ trợ hover trên máy tính
      var names = [];
      for (var i = 0; i < dateInfo.holidays.length; i++) {
        names.push(dateInfo.holidays[i].icon + ' ' + dateInfo.holidays[i].name);
      }
      el.setAttribute('title', names.join(' · ') + ' (' + dateInfo.lunar.day + '/' + dateInfo.lunar.month + ' ÂL)');
    } else if (showMoon) {
      var moon = document.createElement('span');
      moon.className = 'idh-moon ' + (dateInfo.moonPhase === 'full' ? 'idh-moon-full' : 'idh-moon-new');
      moon.setAttribute('aria-hidden', 'true');
      el.appendChild(moon);
      el.setAttribute('title', (dateInfo.moonPhase === 'full' ? 'Rằm ' : 'Mùng 1 ') + 'tháng ' + dateInfo.lunar.month + ' ÂL');
    }
  }

  /* --------------------------------------------------------------------------
   * 9. HIỆU ỨNG BUNG HẠT NHẸ KHI CHẠM NGÀY LỄ (< 850ms)
   * ------------------------------------------------------------------------ */
  function triggerMicroBurst(anchorEl, particles) {
    if (!anchorEl || !particles || particles.length === 0) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var rect = anchorEl.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;

    var host = document.createElement('div');
    host.className = 'idh-burst-host';
    document.body.appendChild(host);

    var count = 5;
    var nodes = [];
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      p.className = 'idh-particle';
      p.textContent = particles[i % particles.length];
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      p.style.transform = 'translate(-50%, -50%) scale(0.5)';
      p.style.opacity = '1';
      host.appendChild(p);
      nodes.push(p);
    }

    // Ép browser nhận frame đầu rồi phóng nhẹ ra xung quanh
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        for (var j = 0; j < nodes.length; j++) {
          var angle = ((-140 + j * 45) + (Math.random() * 16 - 8)) * (PI / 180);
          var dist = 26 + Math.random() * 20;
          var dx = Math.cos(angle) * dist;
          var dy = Math.sin(angle) * dist - 8;
          var rot = Math.round(Math.random() * 40 - 20);
          nodes[j].style.transform =
            'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px)) scale(1.05) rotate(' + rot + 'deg)';
          nodes[j].style.opacity = '0';
        }
      });
    });

    window.setTimeout(function () {
      if (host.parentNode) host.parentNode.removeChild(host);
    }, 850);
  }

  /* --------------------------------------------------------------------------
   * 10. THANH CHÚ GIẢI CHÂN LỊCH & SPOTLIGHT NGÀY LỄ ĐANG CHỌN
   * ------------------------------------------------------------------------ */
  var currentCellMap = {};
  var activeSpotlightYmd = null;

  function renderSpotlight(bar, ymd) {
    var oldSpot = bar.querySelector('.idh-spotlight');
    if (oldSpot && oldSpot.parentNode) oldSpot.parentNode.removeChild(oldSpot);

    if (!prefs.enabled || !ymd) return;
    var p = parseYMDString(ymd);
    if (!p) return;

    var info = getDateInfo(p.year, p.month, p.day);
    if (!info.primary) return;

    var primary = info.primary;
    var box = document.createElement('div');
    box.className = 'idh-spotlight idh-p-' + primary.palette;

    var top = document.createElement('div');
    top.className = 'idh-spot-top';

    var nameEl = document.createElement('span');
    nameEl.className = 'idh-spot-name';
    var fullTitles = [];
    for (var i = 0; i < info.holidays.length; i++) {
      fullTitles.push(info.holidays[i].icon + ' ' + info.holidays[i].name);
    }
    nameEl.textContent = fullTitles.join(' + ');

    var metaEl = document.createElement('span');
    metaEl.className = 'idh-spot-meta';
    metaEl.textContent =
      pad2(p.day) + '/' + pad2(p.month) + ' (' + info.lunar.day + '/' + info.lunar.month + ' ÂL) · ' +
      getCountdownText(p.year, p.month, p.day);

    top.appendChild(nameEl);
    top.appendChild(metaEl);

    var noteEl = document.createElement('div');
    noteEl.className = 'idh-spot-note';
    noteEl.textContent = primary.note;

    box.appendChild(top);
    box.appendChild(noteEl);
    bar.appendChild(box);
  }

  function renderFooterBar(grid, view, monthHolidays) {
    if (!grid || !grid.parentNode) return;

    var bar = document.getElementById('idh-footer-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'idh-footer-bar';
      bar.className = 'idh-bar';
      if (grid.nextSibling) {
        grid.parentNode.insertBefore(bar, grid.nextSibling);
      } else {
        grid.parentNode.appendChild(bar);
      }
    }

    bar.innerHTML = '';

    // Dòng tiêu đề + 2 công tắc bật/tắt gọn
    var head = document.createElement('div');
    head.className = 'idh-bar-head';

    var title = document.createElement('span');
    title.className = 'idh-bar-title';
    title.textContent = '✨ Lễ tháng ' + view.month + '/' + view.year;

    var toggles = document.createElement('div');
    toggles.className = 'idh-toggles';

    var btnHol = document.createElement('button');
    btnHol.type = 'button';
    btnHol.className = 'idh-toggle-btn' + (prefs.enabled ? ' is-on' : '');
    btnHol.textContent = prefs.enabled ? '🎀 Lễ: Bật' : '🎀 Lễ: Tắt';
    btnHol.addEventListener('click', function () {
      prefs.enabled = !prefs.enabled;
      savePrefs();
      refreshCalendar();
    });

    var btnMoon = document.createElement('button');
    btnMoon.type = 'button';
    btnMoon.className = 'idh-toggle-btn' + (prefs.showLunarDots && prefs.enabled ? ' is-on' : '');
    btnMoon.textContent = '🌕 Rằm/M1';
    btnMoon.title = 'Hiện chấm trăng ngày Mùng 1 và Rằm Âm lịch';
    btnMoon.addEventListener('click', function () {
      prefs.showLunarDots = !prefs.showLunarDots;
      if (prefs.showLunarDots && !prefs.enabled) prefs.enabled = true;
      savePrefs();
      refreshCalendar();
    });

    toggles.appendChild(btnHol);
    toggles.appendChild(btnMoon);
    head.appendChild(title);
    head.appendChild(toggles);
    bar.appendChild(head);

    if (!prefs.enabled) return;

    if (monthHolidays.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'idh-chip-empty';
      empty.textContent = 'Tháng này không có ngày lễ cố định — tha hồ cày mục tiêu cá nhân!';
      bar.appendChild(empty);
      return;
    }

    var chipsWrap = document.createElement('div');
    chipsWrap.className = 'idh-chips';

    for (var i = 0; i < monthHolidays.length; i++) {
      (function (item) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'idh-chip idh-p-' + item.primary.palette;

        var dateSpan = document.createElement('span');
        dateSpan.className = 'idh-chip-date';
        dateSpan.textContent = pad2(item.day) + '/' + pad2(item.month);

        var nameSpan = document.createElement('span');
        nameSpan.textContent = item.primary.icon + ' ' + item.primary.shortName;

        chip.appendChild(dateSpan);
        chip.appendChild(nameSpan);

        chip.addEventListener('click', function () {
          var ymd = formatYMD(item.year, item.month, item.day);
          activeSpotlightYmd = ymd;
          var targetCell = currentCellMap[ymd];
          if (targetCell) {
            // Listener click của ô ngày lễ tự bung hạt
            targetCell.click();
          } else {
            triggerMicroBurst(chip, item.primary.particles);
          }
          renderSpotlight(bar, ymd);
        });

        chipsWrap.appendChild(chip);
      })(monthHolidays[i]);
    }

    bar.appendChild(chipsWrap);

    // Tự động hiển thị spotlight nếu hôm nay là ngày lễ hoặc người dùng vừa bấm 1 ngày lễ trong tháng
    var now = new Date();
    var todayYmd = formatYMD(now.getFullYear(), now.getMonth() + 1, now.getDate());
    if (activeSpotlightYmd && currentCellMap[activeSpotlightYmd]) {
      renderSpotlight(bar, activeSpotlightYmd);
    } else if (
      now.getFullYear() === view.year &&
      now.getMonth() + 1 === view.month &&
      getDateInfo(now.getFullYear(), now.getMonth() + 1, now.getDate()).primary
    ) {
      renderSpotlight(bar, todayYmd);
    }
  }

  /* --------------------------------------------------------------------------
   * 11. VÒNG QUÉT ĐỒNG BỘ LỊCH + CHỐNG LẶP VÔ HẠN
   * ------------------------------------------------------------------------ */
  var isRendering = false;
  var debounceTimer = null;

  function refreshCalendar() {
    if (isRendering) return;
    isRendering = true;

    try {
      var ctx = findCalendarContext();
      if (!ctx || !ctx.grid || ctx.cells.length === 0) {
        isRendering = false;
        return;
      }

      currentCellMap = {};
      var monthHolidays = [];
      var seenDay = {};

      for (var i = 0; i < ctx.cells.length; i++) {
        var cellInfo = ctx.cells[i];
        var dInfo = getDateInfo(cellInfo.year, cellInfo.month, cellInfo.day);
        decorateCell(cellInfo, dInfo);

        var ymd = formatYMD(cellInfo.year, cellInfo.month, cellInfo.day);
        currentCellMap[ymd] = cellInfo.el;

        if (
          dInfo.primary &&
          cellInfo.year === ctx.view.year &&
          cellInfo.month === ctx.view.month &&
          !seenDay[ymd]
        ) {
          seenDay[ymd] = true;
          monthHolidays.push(dInfo);
        }
      }

      monthHolidays.sort(function (a, b) {
        return a.day - b.day;
      });

      renderFooterBar(ctx.grid, ctx.view, monthHolidays);
    } catch (err) {
      if (window.console && console.warn) {
        console.warn('[InkDay Holidays] Lỗi đồng bộ lịch:', err);
      }
    } finally {
      window.setTimeout(function () {
        isRendering = false;
      }, 20);
    }
  }

  function scheduleRefresh() {
    if (debounceTimer) window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(refreshCalendar, 60);
  }

  function findHolidayCellAncestor(target) {
    var node = target;
    while (node && node !== document.body) {
      if (node.classList && node.classList.contains('idh-cell-holiday')) {
        return node;
      }
      node = node.parentNode;
    }
    return null;
  }

  function bindEvents() {
    // Bắt click trên ô ngày lễ -> bung hạt + hiện spotlight
    document.addEventListener('click', function (e) {
      if (!prefs.enabled) return;
      var cell = findHolidayCellAncestor(e.target);
      if (!cell) return;

      var ymd = cell.getAttribute('data-idh-ymd');
      var parsed = parseYMDString(ymd);
      if (!parsed) return;

      var info = getDateInfo(parsed.year, parsed.month, parsed.day);
      if (!info.primary) return;

      activeSpotlightYmd = ymd;
      triggerMicroBurst(cell, info.primary.particles);

      var bar = document.getElementById('idh-footer-bar');
      if (bar) renderSpotlight(bar, ymd);
    }, true);

    // Cập nhật lại khi app vẽ lại lưới lịch (chỉ theo dõi #calGrid)
    var gridEl = queryFirst(CONFIG.selectors.calendarContainer);
    if (gridEl && typeof window.MutationObserver === 'function') {
      var observer = new MutationObserver(scheduleRefresh);
      observer.observe(gridEl, { childList: true });
    }
  }

  /* --------------------------------------------------------------------------
   * 12. KHỞI CHẠY & PUBLIC API
   * ------------------------------------------------------------------------ */
  function init() {
    loadPrefs();
    injectStyles();
    bindEvents();
    refreshCalendar();
    // Quét bổ sung 1 nhịp sau khi app chính render xong dữ liệu async
    window.setTimeout(refreshCalendar, 350);
  }

  window.InkDayHolidays = {
    version: '1.0',
    config: CONFIG,
    refresh: refreshCalendar,
    getDateInfo: getDateInfo,
    solarToLunar: solarToLunar
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
