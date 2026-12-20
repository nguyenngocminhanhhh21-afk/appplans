/* ============================================================================
   INKDAY VAULT & CERBERUS GUARDIAN v2.0 VIP PRO (savings.js)
   Tiện ích Tiết Kiệm Tiền VIP Pro + Thiết Quân Luật + Linh Vật Chó 3 Đầu Canh Két:
     - Tự động gắn nút "🏦 Két Sắt" vào thanh Tiện ích (#inkdayUtilityTray) +
       tự phục hồi khi app render lại (có nút dự phòng nếu chưa mở khay).
     - Tích hợp 100% 3 giao diện: Nét Vẽ Tay Gốc | Pixel theo Theme (--pxt-*) |
       Cozy 16-Bit (Food Truck Pup) — tự đổi nét vẽ & bảng màu không cần tải lại.
     - Linh vật Cerberus (Chó 3 Đầu Canh Két — Bánh Mì / Sếp Cún / Mochi):
       + Chế độ Nét Vẽ Gốc: minh họa SVG vẽ tay sắc nét chuẩn sổ tay InkDay (có chớp mắt).
       + Chế độ Pixel: Sprite 40×28 16-bit hoạt ảnh 2 khung, tự đổ bóng viền dưới
         & cắt viền sticker trắng chuẩn Food Truck Pup.
       + 4 tâm trạng tự động theo kỷ luật: Canh Me | Vui Vẻ | Cảnh Báo | Nổi Đóa 💢
         (tự đổi ngay khi trạng thái thay đổi, không cần mở lại).
     - Trọn bộ 4 Tab VIP Pro & Thiết Quân Luật:
       1. Hũ Tiền: 3 tầng quỹ (Khóa Két / Dự Phòng / Tự Thưởng), thanh tiến độ có
          vạch tốc độ lý tưởng + 4 cột mốc 25–100%, dự báo ngày về đích thực tế (ETA),
          nạp siêu tốc, Tự Động Chia Tiền (Auto-Split), Rút Non 3 Ải (Bản khai >=30
          ký tự + quy đổi đau tim -> Làm nguội 24h -> Án phạt Streak/Xu/Linh vật dỗi).
          Hũ Khóa Két được "bịt lỗ hổng": không thể hạ mục tiêu / rút ngắn hạn / đổi tầng
          để né 3 ải khi chưa về đích.
       2. Nhà Giam & Phạt: Wishlist Jail tự tính thời gian giam 48h/72h/7 ngày theo
          giá tiền + nút Cai thành công; Hũ Tự Phạt Tội (Swear Jar) 1 chạm, sửa/xóa luật phạt.
       3. Thống Kê & Bingo: Heatmap 12 tuần theo thứ (kiểu GitHub), phân bổ 3 tầng quỹ,
          nhịp tiết kiệm tuần này vs tuần trước, 3 bảng Bingo (500k / 2 triệu / 10 triệu)
          chạm 2 lần để nạp + Phiếu Thành Tích Retro, Tủ Chiến Tích.
       4. Kỷ Luật & Sao Lưu: Định mức ngày & Nợ Bù (chỉ trả bằng phần nạp vượt định mức),
          đơn giá quy đổi, thưởng Xu chống cày gian (tính theo nạp ròng), khóa PIN 4 số có
          muối + khóa tạm khi nhập sai, tự ẩn số dư, Nhật ký kiểm toán (Audit Log khóa nút
          xóa dòng rút), Đồng bộ state/Firebase + Xuất/Nhập JSON/CSV có kiểm tra & hoàn tác.
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_SAVINGS_V1_LOADED__) return;
  window.__INKDAY_SAVINGS_V1_LOADED__ = true;

  /* ==========================================================================
     PHẦN 1: HẰNG SỐ, DỮ LIỆU MẶC ĐỊNH, CHUẨN HÓA & LƯU TRỮ (LOCAL + ĐỒNG BỘ APP/FIREBASE)
     ========================================================================== */
  const STORAGE_KEY = 'inkday_vault_strict_v1';       // GIỮ NGUYÊN để tương thích dữ liệu cũ
  const PREV_KEY = STORAGE_KEY + '_prev';             // bản sao lưu tự động trước khi Nhập JSON
  const BACKUP_VERSION = 2;
  const MAX_LOGS = 3000;
  const LOG_TYPES = ['deposit', 'withdraw', 'penalty', 'bingo', 'adjust', 'jail_saved', 'complete'];
  const PIN_MAX_FAILS = 5;
  const PIN_LOCK_MS = 30000;

  const TIER_META = {
    vault:     { label: 'Khóa Két',  icon: '🔒', desc: 'Bất khả xâm phạm — rút non phải qua 3 ải & chờ 24h', color: '#E84A5F' },
    emergency: { label: 'Dự Phòng',  icon: '🚑', desc: 'Quỹ khẩn cấp — rút việc gấp không bị phạt Streak',   color: '#4A8BBD' },
    reward:    { label: 'Tự Thưởng', icon: '🎉', desc: 'Van xả áp hợp pháp — vui có kế hoạch',               color: '#6DAF3A' }
  };

  const QUICK_AMOUNTS = [10000, 20000, 50000, 100000, 200000, 500000];
  const DEPOSIT_TAGS = ['Nhịn trà sữa', 'Tiền dư trong ngày', 'Làm thêm / thưởng', 'Tiết kiệm ăn uống', 'Bán đồ cũ'];

  const BINGO_PRESETS = {
    starter: {
      id: 'starter',
      name: 'Khởi Động',
      total: 500000,
      cols: 5,
      cells: [
        10000, 20000, 25000, 15000, 30000,
        20000, 50000, 10000, 25000, 20000,
        15000, 30000, 50000, 20000, 15000,
        25000, 10000, 30000, 40000, 40000
      ]
    },
    boost: {
      id: 'boost',
      name: 'Tăng Tốc',
      total: 2000000,
      cols: 5,
      cells: [
        50000, 50000, 100000, 50000, 100000,
        100000, 50000, 150000, 50000, 100000,
        50000, 100000, 100000, 100000, 50000,
        100000, 50000, 150000, 50000, 100000,
        50000, 50000, 100000, 50000, 100000
      ]
    },
    hardcore: {
      id: 'hardcore',
      name: 'Hardcore',
      total: 10000000,
      cols: 5,
      cells: [
        200000, 300000, 500000, 300000, 200000,
        300000, 500000, 400000, 500000, 300000,
        500000, 400000, 1200000, 400000, 500000,
        300000, 500000, 400000, 500000, 300000,
        200000, 300000, 500000, 300000, 200000
      ]
    }
  };
  // Tổng luôn bằng đúng tổng các ô (bản cũ bị lệch: Tăng Tốc 2,1tr / Hardcore 9,8tr)
  Object.keys(BINGO_PRESETS).forEach(function (k) {
    const p = BINGO_PRESETS[k];
    p.total = p.cells.reduce(function (s, v) { return s + v; }, 0);
  });

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function dateToStr(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function todayStr(offsetDays) {
    const d = new Date();
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    return dateToStr(d);
  }

  function addDaysStr(days) {
    return todayStr(days);
  }

  function isDateStr(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T00:00:00').getTime());
  }

  function uid(prefix) {
    return (prefix || 'sv') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  /* ID chỉ cho phép [A-Za-z0-9_-] — chặn chèn HTML/thuộc tính từ file JSON nhập vào hoặc dữ liệu cloud */
  function sanitizeId(s) {
    return String(s == null ? '' : s).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
  }

  function numOr(v, def, min, max) {
    let n = Number(v);
    if (!isFinite(n)) n = def;
    if (min != null && n < min) n = min;
    if (max != null && n > max) n = max;
    return n;
  }

  function strOr(v, def, maxLen) {
    if (v == null) return def;
    const s = String(v);
    return s.length > (maxLen || 300) ? s.slice(0, maxLen || 300) : s;
  }

  /* PIN: bản cũ (FNV không muối) vẫn được chấp nhận để không khóa mất người dùng cũ;
     PIN mới luôn dùng muối ngẫu nhiên + lặp nhiều vòng. */
  function hashPinLegacy(pin) {
    const s = 'inkday_cerb_' + String(pin || '');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'h' + (h >>> 0).toString(16);
  }

  function hashPinSalted(pin, salt) {
    const s = 'inkday_cerb_v2_' + String(salt || '') + '_' + String(pin || '');
    let h1 = 2166136261, h2 = 3339675911;
    for (let r = 0; r < 1500; r++) {
      for (let i = 0; i < s.length; i++) {
        h1 ^= s.charCodeAt(i) + r;
        h1 = Math.imul(h1, 16777619);
        h2 ^= (h1 >>> 7) + s.charCodeAt(i);
        h2 = Math.imul(h2, 2246822519);
      }
    }
    return 's' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
  }

  function createDefaultData() {
    const today = todayStr(0);
    return {
      version: BACKUP_VERSION,
      updatedAt: Date.now(),
      jars: [
        {
          id: 'jar_main_vault',
          name: 'Mục Tiêu Lớn (Két Chính)',
          icon: '💻',
          tier: 'vault',
          target: 15000000,
          balance: 0,
          deadline: addDaysStr(180),
          createdAt: today,
          pinned: true,
          milestonesClaimed: []
        },
        {
          id: 'jar_emergency',
          name: 'Quỹ Dự Phòng Khẩn Cấp',
          icon: '🚑',
          tier: 'emergency',
          target: 3000000,
          balance: 0,
          deadline: addDaysStr(120),
          createdAt: today,
          pinned: false,
          milestonesClaimed: []
        },
        {
          id: 'jar_reward',
          name: 'Quỹ Tự Thưởng Có Kế Hoạch',
          icon: '🎁',
          tier: 'reward',
          target: 1000000,
          balance: 0,
          deadline: addDaysStr(60),
          createdAt: today,
          pinned: false,
          milestonesClaimed: []
        }
      ],
      logs: [],              // { id, ts, date, type, jarId, jarName, amount, note, locked, virtual }
      pendingWithdraws: [],  // { id, jarId, jarName, amount, reason, createdAt, unlockAt }
      jailItems: [],         // { id, name, price, note, createdAt, unlockAt, status: 'jailed'|'saved'|'bought', resolvedAt }
      swearRules: [
        { id: 'sw_late',  icon: '🌙', label: 'Thức khuya quá giờ',    amount: 10000 },
        { id: 'sw_delay', icon: '⏰', label: 'Trì hoãn deadline',     amount: 15000 },
        { id: 'sw_imp',   icon: '🧋', label: 'Mua đồ linh tinh',      amount: 20000 },
        { id: 'sw_doom',  icon: '📱', label: 'Lướt mạng quá đà',      amount: 10000 }
      ],
      swearTargetJarId: 'jar_emergency',
      bingo: {
        activeLevel: 'starter',
        targetJarId: 'jar_main_vault',
        checked: { starter: {}, boost: {}, hardcore: {} }, // idx -> dateStr
        completedCount: { starter: 0, boost: 0, hardcore: 0 }
      },
      trophies: [],
      discipline: {
        dailyQuota: 30000,
        cutoffHour: 22,
        debtCarry: 0,
        lastDebtCheckedDate: today,
        streak: 0,
        bestStreak: 0,
        lastQuotaMetDate: '',
        lastCoinRewardDate: '',
        furiousUntil: 0,
        unit1Name: 'Trà sữa',
        unit1Price: 35000,
        unit2Name: 'Ngày ăn',
        unit2Price: 100000,
        rewardCoinsEnabled: true,
        splitVault: 50,
        splitEmergency: 30,
        splitReward: 20
      },
      security: {
        pinHash: '',
        pinSalt: '',
        pinFailCount: 0,
        pinLockedUntil: 0,
        privacyMode: false,
        autoHide: true
      },
      stats: {
        escapedSpendTotal: 0,
        escapedCount: 0,
        penaltyCount: 0,
        penaltyTotal: 0,
        brokenVaultCount: 0
      }
    };
  }

  function uniqueId(raw, prefix, used) {
    let id = sanitizeId(raw);
    if (!id || used[id]) id = sanitizeId(uid(prefix));
    while (used[id]) id = sanitizeId(uid(prefix));
    used[id] = true;
    return id;
  }

  /* Chuẩn hóa TOÀN BỘ dữ liệu (cũ / import / cloud): ép kiểu, lọc ID, bù trường thiếu —
     giữ nguyên hũ & lịch sử đang có, chỉ vá phần thiếu hoặc hỏng. */
  function normalizeData(raw) {
    const def = createDefaultData();
    if (!raw || typeof raw !== 'object') return def;
    const out = {};
    out.version = BACKUP_VERSION;
    out.updatedAt = numOr(raw.updatedAt, Date.now(), 0);

    // --- Hũ ---
    const usedJar = {};
    const srcJars = Array.isArray(raw.jars) && raw.jars.length ? raw.jars : def.jars;
    out.jars = srcJars.filter(function (j) { return j && typeof j === 'object'; }).map(function (j) {
      const tier = TIER_META[j.tier] ? j.tier : 'vault';
      return {
        id: uniqueId(j.id, 'jar', usedJar),
        name: strOr(j.name, 'Hũ tiết kiệm', 60) || 'Hũ tiết kiệm',
        icon: strOr(j.icon, '🏺', 8) || '🏺',
        tier: tier,
        target: Math.max(1, Math.round(numOr(j.target, 1000000, 0, 1e12))),
        balance: Math.max(0, Math.round(numOr(j.balance, 0, 0, 1e12))),
        deadline: isDateStr(j.deadline) ? j.deadline : '',
        createdAt: isDateStr(j.createdAt) ? j.createdAt : todayStr(0),
        pinned: !!j.pinned,
        milestonesClaimed: Array.isArray(j.milestonesClaimed)
          ? j.milestonesClaimed.map(Number).filter(function (x) { return x === 25 || x === 50 || x === 75 || x === 100; })
          : []
      };
    });
    if (!out.jars.length) out.jars = def.jars;
    // chỉ cho phép 1 hũ ghim
    let pinSeen = false;
    out.jars.forEach(function (j) { if (j.pinned) { if (pinSeen) j.pinned = false; pinSeen = true; } });
    const jarIds = {};
    out.jars.forEach(function (j) { jarIds[j.id] = true; });

    // --- Nhật ký ---
    const usedLog = {};
    out.logs = (Array.isArray(raw.logs) ? raw.logs : []).filter(function (l) { return l && typeof l === 'object'; }).map(function (l) {
      const ts = numOr(l.ts, Date.now(), 0);
      const type = LOG_TYPES.indexOf(l.type) >= 0 ? l.type : 'adjust';
      return {
        id: uniqueId(l.id, 'log', usedLog),
        ts: ts,
        date: isDateStr(l.date) ? l.date : dateToStr(new Date(ts)),
        type: type,
        jarId: sanitizeId(l.jarId),
        jarName: strOr(l.jarName, '', 80),
        amount: Math.round(numOr(l.amount, 0, -1e12, 1e12)),
        note: strOr(l.note, '', 400),
        locked: !!l.locked,
        // bản cũ: 'jail_saved' & 'complete' không làm đổi số dư hũ -> coi là dòng "ảo"
        virtual: l.virtual != null ? !!l.virtual : (type === 'jail_saved' || type === 'complete')
      };
    });
    out.logs.sort(function (a, b) { return b.ts - a.ts; });
    pruneLogsInPlace(out.logs);

    // --- Lệnh chờ rút ---
    const usedPw = {};
    out.pendingWithdraws = (Array.isArray(raw.pendingWithdraws) ? raw.pendingWithdraws : [])
      .filter(function (p) { return p && typeof p === 'object' && jarIds[sanitizeId(p.jarId)]; })
      .map(function (p) {
        const createdAt = numOr(p.createdAt, Date.now(), 0);
        return {
          id: uniqueId(p.id, 'pw', usedPw),
          jarId: sanitizeId(p.jarId),
          jarName: strOr(p.jarName, '', 80),
          amount: Math.max(1, Math.round(numOr(p.amount, 1, 0, 1e12))),
          reason: strOr(p.reason, '', 600),
          createdAt: createdAt,
          unlockAt: numOr(p.unlockAt, createdAt + 24 * 3600 * 1000, 0)
        };
      });

    // --- Nhà giam ---
    const usedJail = {};
    out.jailItems = (Array.isArray(raw.jailItems) ? raw.jailItems : []).filter(function (x) { return x && typeof x === 'object'; }).map(function (x) {
      const createdAt = numOr(x.createdAt, Date.now(), 0);
      return {
        id: uniqueId(x.id, 'jail', usedJail),
        name: strOr(x.name, 'Món đồ', 80) || 'Món đồ',
        price: Math.max(0, Math.round(numOr(x.price, 0, 0, 1e12))),
        note: strOr(x.note, '', 160),
        createdAt: createdAt,
        unlockAt: numOr(x.unlockAt, createdAt + 48 * 3600 * 1000, 0),
        status: (x.status === 'saved' || x.status === 'bought') ? x.status : 'jailed',
        resolvedAt: numOr(x.resolvedAt, 0, 0)
      };
    });

    // --- Luật phạt ---
    const usedSw = {};
    const srcSw = Array.isArray(raw.swearRules) && raw.swearRules.length ? raw.swearRules : def.swearRules;
    out.swearRules = srcSw.filter(function (r) { return r && typeof r === 'object'; }).map(function (r) {
      return {
        id: uniqueId(r.id, 'sw', usedSw),
        icon: strOr(r.icon, '⚡', 8) || '⚡',
        label: strOr(r.label, 'Tội chưa đặt tên', 60) || 'Tội chưa đặt tên',
        amount: Math.max(1000, Math.round(numOr(r.amount, 10000, 0, 1e9)))
      };
    });
    if (!out.swearRules.length) out.swearRules = def.swearRules;
    out.swearTargetJarId = jarIds[sanitizeId(raw.swearTargetJarId)] ? sanitizeId(raw.swearTargetJarId) : out.jars[0].id;

    // --- Bingo ---
    const rb = raw.bingo && typeof raw.bingo === 'object' ? raw.bingo : {};
    out.bingo = {
      activeLevel: BINGO_PRESETS[rb.activeLevel] ? rb.activeLevel : 'starter',
      targetJarId: jarIds[sanitizeId(rb.targetJarId)] ? sanitizeId(rb.targetJarId) : out.jars[0].id,
      checked: { starter: {}, boost: {}, hardcore: {} },
      completedCount: { starter: 0, boost: 0, hardcore: 0 }
    };
    Object.keys(BINGO_PRESETS).forEach(function (k) {
      const src = rb.checked && rb.checked[k] && typeof rb.checked[k] === 'object' ? rb.checked[k] : {};
      Object.keys(src).forEach(function (idx) {
        const i = Number(idx);
        if (Number.isInteger(i) && i >= 0 && i < BINGO_PRESETS[k].cells.length && src[idx]) {
          out.bingo.checked[k][i] = isDateStr(src[idx]) ? src[idx] : todayStr(0);
        }
      });
      out.bingo.completedCount[k] = Math.max(0, Math.round(numOr(rb.completedCount && rb.completedCount[k], 0, 0, 1e6)));
    });

    // --- Tủ chiến tích ---
    const usedTr = {};
    out.trophies = (Array.isArray(raw.trophies) ? raw.trophies : []).filter(function (t) { return t && typeof t === 'object'; }).map(function (t) {
      return {
        id: uniqueId(t.id, 'tr', usedTr),
        name: strOr(t.name, 'Mục tiêu', 80),
        icon: strOr(t.icon, '🏆', 8) || '🏆',
        tier: TIER_META[t.tier] ? t.tier : 'vault',
        target: Math.round(numOr(t.target, 0, 0, 1e12)),
        finalBalance: Math.round(numOr(t.finalBalance, 0, 0, 1e12)),
        createdAt: isDateStr(t.createdAt) ? t.createdAt : todayStr(0),
        completedAt: isDateStr(t.completedAt) ? t.completedAt : todayStr(0),
        daysTaken: Math.max(1, Math.round(numOr(t.daysTaken, 1, 1, 100000)))
      };
    });

    // --- Kỷ luật ---
    const rd = raw.discipline && typeof raw.discipline === 'object' ? raw.discipline : {};
    const dd = def.discipline;
    out.discipline = {
      dailyQuota: Math.round(numOr(rd.dailyQuota, dd.dailyQuota, 0, 1e9)),
      cutoffHour: Math.round(numOr(rd.cutoffHour, dd.cutoffHour, 0, 23)),
      debtCarry: Math.max(0, Math.round(numOr(rd.debtCarry, 0, 0, 1e12))),
      lastDebtCheckedDate: isDateStr(rd.lastDebtCheckedDate) ? rd.lastDebtCheckedDate : todayStr(0),
      streak: Math.max(0, Math.round(numOr(rd.streak, 0, 0, 100000))),
      bestStreak: Math.max(0, Math.round(numOr(rd.bestStreak, 0, 0, 100000))),
      lastQuotaMetDate: isDateStr(rd.lastQuotaMetDate) ? rd.lastQuotaMetDate : '',
      lastCoinRewardDate: isDateStr(rd.lastCoinRewardDate) ? rd.lastCoinRewardDate : '',
      furiousUntil: numOr(rd.furiousUntil, 0, 0),
      unit1Name: strOr(rd.unit1Name, dd.unit1Name, 30) || dd.unit1Name,
      unit1Price: Math.max(1000, Math.round(numOr(rd.unit1Price, dd.unit1Price, 0, 1e9))),
      unit2Name: strOr(rd.unit2Name, dd.unit2Name, 30) || dd.unit2Name,
      unit2Price: Math.max(1000, Math.round(numOr(rd.unit2Price, dd.unit2Price, 0, 1e9))),
      rewardCoinsEnabled: rd.rewardCoinsEnabled == null ? true : !!rd.rewardCoinsEnabled,
      splitVault: Math.round(numOr(rd.splitVault, dd.splitVault, 0, 100)),
      splitEmergency: Math.round(numOr(rd.splitEmergency, dd.splitEmergency, 0, 100)),
      splitReward: Math.round(numOr(rd.splitReward, dd.splitReward, 0, 100))
    };
    if (out.discipline.bestStreak < out.discipline.streak) out.discipline.bestStreak = out.discipline.streak;

    // --- Bảo mật ---
    const rs = raw.security && typeof raw.security === 'object' ? raw.security : {};
    out.security = {
      pinHash: /^[A-Za-z0-9]{1,64}$/.test(String(rs.pinHash || '')) ? String(rs.pinHash) : '',
      pinSalt: sanitizeId(rs.pinSalt),
      pinFailCount: Math.max(0, Math.round(numOr(rs.pinFailCount, 0, 0, 100))),
      pinLockedUntil: numOr(rs.pinLockedUntil, 0, 0),
      privacyMode: !!rs.privacyMode,
      autoHide: rs.autoHide == null ? true : !!rs.autoHide
    };

    // --- Thống kê ---
    const rt = raw.stats && typeof raw.stats === 'object' ? raw.stats : {};
    out.stats = {
      escapedSpendTotal: Math.max(0, Math.round(numOr(rt.escapedSpendTotal, 0, 0, 1e13))),
      escapedCount: Math.max(0, Math.round(numOr(rt.escapedCount, 0, 0, 1e7))),
      penaltyCount: Math.max(0, Math.round(numOr(rt.penaltyCount, 0, 0, 1e7))),
      penaltyTotal: Math.max(0, Math.round(numOr(rt.penaltyTotal, 0, 0, 1e13))),
      brokenVaultCount: Math.max(0, Math.round(numOr(rt.brokenVaultCount, 0, 0, 1e7)))
    };
    return out;
  }

  function mergeDeepDefaults(raw) {
    try {
      return normalizeData(raw);
    } catch (_) {
      return createDefaultData();
    }
  }

  /* Cắt bớt nhật ký khi quá dài: bỏ dòng CŨ NHẤT chưa khóa trước, giữ lại dòng kiểm toán 🔒 */
  function pruneLogsInPlace(logs) {
    if (logs.length <= MAX_LOGS) return;
    let over = logs.length - MAX_LOGS;
    for (let i = logs.length - 1; i >= 0 && over > 0; i--) {
      if (!logs[i].locked) { logs.splice(i, 1); over--; }
    }
    if (logs.length > MAX_LOGS * 2) logs.length = MAX_LOGS * 2;
  }

  /* ---- Cầu nối với app InkDay (hỗ trợ cả window.state lẫn biến global khai báo bằng let/const) ---- */
  function getAppState() {
    try { if (window.state && typeof window.state === 'object') return window.state; } catch (_) {}
    try { if (typeof state !== 'undefined' && state && typeof state === 'object') return state; } catch (_) {}
    return null;
  }

  function callAppSave() {
    try { if (typeof window.saveState === 'function') { window.saveState(); return true; } } catch (_) {}
    try { if (typeof saveState === 'function') { saveState(); return true; } } catch (_) {}
    try { if (typeof window.syncToCloud === 'function') { window.syncToCloud(); return true; } } catch (_) {}
    try { if (typeof syncToCloud === 'function') { syncToCloud(); return true; } } catch (_) {}
    return false;
  }

  function callAppHook(name, arg) {
    try {
      if (typeof window[name] === 'function') return window[name](arg);
    } catch (_) {}
    try {
      if (name === 'playSound' && typeof playSound === 'function') return playSound(arg);
      if (name === 'showToast' && typeof showToast === 'function') return showToast(arg);
      if (name === 'renderStatsAndTheme' && typeof renderStatsAndTheme === 'function') return renderStatsAndTheme(arg);
      if (name === 'renderBunnyMascot' && typeof renderBunnyMascot === 'function') return renderBunnyMascot(arg);
    } catch (_) {}
    return undefined;
  }

  function hasAppHook(name) {
    try { if (typeof window[name] === 'function') return true; } catch (_) {}
    try {
      if (name === 'showToast' && typeof showToast === 'function') return true;
    } catch (_) {}
    return false;
  }

  function loadData() {
    let localObj = null;
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      if (s) localObj = JSON.parse(s);
    } catch (_) {}

    let stateObj = null;
    try {
      const st = getAppState();
      if (st && st.inkdayVault && typeof st.inkdayVault === 'object') stateObj = st.inkdayVault;
    } catch (_) {}

    let chosen = localObj;
    if (stateObj && (!localObj || (Number(stateObj.updatedAt) || 0) > (Number(localObj.updatedAt) || 0))) {
      chosen = stateObj;
    }
    return mergeDeepDefaults(chosen);
  }

  let data = loadData();
  let activeTab = 'jars';      // 'jars' | 'jail' | 'stats' | 'discipline'
  let subModal = null;         // null | { type, ... }
  let pinUnlocked = false;
  let pinBuffer = '';
  let pinErrorMsg = '';
  let idleTimer = null;
  let tickTimer = null;
  let cerbFrame = 0;
  let cerbTempMood = '';
  let cerbTempMoodUntil = 0;
  let cerbCustomSpeech = '';
  let cerbSpeechUntil = 0;
  let depositSelectedTag = DEPOSIT_TAGS[0];
  let logFilter = 'all';
  let logLimit = 40;
  let autoHidden = false;      // ẩn số dư tạm thời (runtime), không ghi vào dữ liệu
  let bingoArmedIdx = -1;      // ô Bingo đang chờ chạm lần 2
  let bingoArmedUntil = 0;
  let lastCerbSig = '';
  let lastReconcileTs = 0;
  let lastPixelTs = 0;
  let storageWarned = false;
  let lastFocusEl = null;
  const swearCooldown = {};

  function saveData(skipCloud) {
    data.updatedAt = Date.now();
    pruneLogsInPlace(data.logs);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      if (!storageWarned) {
        storageWarned = true;
        toast('⚠️ Không ghi được vào bộ nhớ máy (chế độ riêng tư / đầy bộ nhớ?). Hãy Xuất JSON để giữ dữ liệu!');
      }
    }
    if (!skipCloud) {
      try {
        const st = getAppState();
        if (st) {
          st.inkdayVault = data;
          callAppSave();
        }
      } catch (_) {}
    }
    updateTrayBadge();
  }

  /* Nếu nơi khác (cloud / tab khác) có bản mới hơn thì nhận bản đó, tránh ghi đè dữ liệu mới bằng bản cũ */
  function refreshFromSources() {
    const fresh = loadData();
    if ((fresh.updatedAt || 0) > (data.updatedAt || 0)) {
      data = fresh;
      return true;
    }
    return false;
  }

  /* ==========================================================================
     PHẦN 2: TIỆN ÍCH ĐỊNH DẠNG, NGÀY THÁNG, TÍNH NỢ BÙ & DỰ BÁO ETA
     ========================================================================== */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isPrivate() {
    return !!(data.security.privacyMode || autoHidden);
  }

  function fmtMoney(n, forceShow) {
    const val = Math.round(Number(n) || 0);
    if (isPrivate() && !forceShow) return '••••••đ';
    return val.toLocaleString('vi-VN') + 'đ';
  }

  /* forceShow dùng cho hằng số công khai (nút nạp nhanh, ô Bingo, tiền phạt) — không bị che khi ẩn số dư */
  function fmtShort(n, forceShow) {
    if (isPrivate() && !forceShow) return '•••';
    const v = Math.round(Number(n) || 0);
    if (v >= 1000000) return (v / 1000000).toFixed(v % 1000000 === 0 ? 0 : 1).replace('.', ',') + 'tr';
    if (v >= 1000) return Math.round(v / 1000) + 'k';
    return v + 'đ';
  }

  function fmtDuration(ms) {
    if (ms <= 0) return '00:00:00';
    const totalSec = Math.floor(ms / 1000);
    const days = Math.floor(totalSec / 86400);
    const hrs = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (days > 0) return days + ' ngày ' + pad2(hrs) + ':' + pad2(mins) + ':' + pad2(secs);
    return pad2(hrs) + ':' + pad2(mins) + ':' + pad2(secs);
  }

  function daysBetween(dateA, dateB) {
    const a = new Date(dateA + 'T00:00:00').getTime();
    const b = new Date(dateB + 'T00:00:00').getTime();
    if (isNaN(a) || isNaN(b)) return 0;
    return Math.round((b - a) / 86400000);
  }

  function getTotalBalance() {
    return data.jars.reduce(function (s, j) { return s + Math.max(0, Number(j.balance) || 0); }, 0);
  }

  /* mode 'all'  : tổng tiền bỏ ống theo ngày (heatmap, tốc độ) — gồm cả tiền phạt.
     mode 'quota': tiền NẠP RÒNG theo ngày để xét định mức/Xu/Streak — KHÔNG tính tiền tự phạt
                   (nộp phạt không được coi là kỷ luật) và TRỪ các lần rút trong ngày (chống nạp rồi rút để cày Xu). */
  function getDailyDepositMap(mode) {
    const map = {};
    data.logs.forEach(function (l) {
      const d = l.date;
      if (!d) return;
      const a = Number(l.amount) || 0;
      if (l.type === 'deposit' || l.type === 'bingo') {
        map[d] = (map[d] || 0) + a;
      } else if (l.type === 'penalty' && mode !== 'quota') {
        map[d] = (map[d] || 0) + a;
      } else if (mode === 'quota' && l.type === 'withdraw' && a < 0) {
        map[d] = (map[d] || 0) + a;
      }
    });
    if (mode === 'quota') {
      Object.keys(map).forEach(function (k) { if (map[k] < 0) map[k] = 0; });
    }
    return map;
  }

  function getTodayDeposited() {
    return getDailyDepositMap('quota')[todayStr(0)] || 0;
  }

  /* Cập nhật nợ bù từ các ngày bị bỏ lỡ (tối đa cộng dồn 14 ngày để không bị sốc vô hạn) */
  function reconcileDebtAndStreak() {
    const today = todayStr(0);
    const disc = data.discipline;
    const quota = Math.max(0, Number(disc.dailyQuota) || 0);

    if (!isDateStr(disc.lastDebtCheckedDate)) disc.lastDebtCheckedDate = today;

    if (disc.lastDebtCheckedDate < today && quota > 0) {
      const map = getDailyDepositMap('quota');
      let cursor = disc.lastDebtCheckedDate;
      let steps = 0;
      while (cursor < today && steps < 14) {
        const dep = map[cursor] || 0;
        if (dep < quota) {
          disc.debtCarry = Math.max(0, (Number(disc.debtCarry) || 0) + (quota - dep));
          if (disc.lastQuotaMetDate !== cursor) disc.streak = 0;
        }
        const dt = new Date(cursor + 'T00:00:00');
        dt.setDate(dt.getDate() + 1);
        cursor = dateToStr(dt);
        steps++;
      }
      disc.lastDebtCheckedDate = today;
      saveData(true);
    } else if (disc.lastDebtCheckedDate < today) {
      disc.lastDebtCheckedDate = today;
      saveData(true);
    }
  }

  function getTodayRemainingQuota() {
    const quota = Math.max(0, Number(data.discipline.dailyQuota) || 0);
    return Math.max(0, quota - getTodayDeposited());
  }

  function getTotalDebtNow() {
    const carry = Math.max(0, Number(data.discipline.debtCarry) || 0);
    const nowHour = new Date().getHours();
    const todayMissing = getTodayRemainingQuota();
    return carry + (nowHour >= (Number(data.discipline.cutoffHour) || 22) ? todayMissing : 0);
  }

  function getAverageDailyRate(daysWindow) {
    const win = daysWindow || 14;
    const map = getDailyDepositMap('all');
    let sum = 0;
    let activeDays = 0;
    for (let i = 0; i < win; i++) {
      const d = todayStr(-i);
      if (map[d] > 0) {
        sum += map[d];
        activeDays++;
      }
    }
    return { avgPerDay: sum / win, sum: sum, activeDays: activeDays, window: win };
  }

  function isJarGoalReached(jar) {
    return jar.balance >= jar.target || !!(jar.deadline && todayStr(0) >= jar.deadline);
  }

  function getJarPaceAndEta(jar) {
    const bal = Math.max(0, Number(jar.balance) || 0);
    const target = Math.max(1, Number(jar.target) || 1);
    const remain = Math.max(0, target - bal);
    // hiển thị 100% chỉ khi THỰC SỰ đủ tiền (bản cũ làm tròn 99,6% thành 100%)
    const pct = remain <= 0 ? 100 : Math.min(99, Math.floor((bal / target) * 100));
    const today = todayStr(0);

    let idealPct = null;
    let daysLeft = null;
    let reqPerDay = 0;

    if (jar.deadline) {
      daysLeft = daysBetween(today, jar.deadline);
      const start = jar.createdAt || today;
      const totalSpan = Math.max(1, daysBetween(start, jar.deadline));
      const elapsed = Math.max(0, daysBetween(start, today));
      idealPct = Math.max(0, Math.min(100, Math.round((elapsed / totalSpan) * 100)));
      reqPerDay = daysLeft > 0 ? Math.ceil(remain / daysLeft) : remain;
    }

    // Tốc độ nạp riêng của hũ trong tối đa 14 ngày gần nhất.
    // Hũ mới tạo chỉ chia cho số ngày hũ đã tồn tại (bản cũ luôn chia 14 -> ETA bị phóng đại).
    let jarSum14 = 0;
    const cutoffTs = Date.now() - 14 * 86400000;
    data.logs.forEach(function (l) {
      if (l.jarId === jar.id && (l.type === 'deposit' || l.type === 'penalty' || l.type === 'bingo') && (l.ts || 0) >= cutoffTs) {
        jarSum14 += (Number(l.amount) || 0);
      }
    });
    const ageDays = Math.max(1, Math.min(14, daysBetween(jar.createdAt || today, today) + 1));
    const rate = jarSum14 / ageDays;
    let etaDate = '';
    let etaDays = null;
    let behindDays = 0;
    if (remain <= 0) {
      etaDate = 'Đã về đích!';
      etaDays = 0;
    } else if (rate > 0) {
      etaDays = Math.ceil(remain / rate);
      if (etaDays <= 3650) {
        etaDate = addDaysStr(etaDays);
        if (jar.deadline) behindDays = daysBetween(jar.deadline, etaDate);
      } else {
        etaDate = '> 10 năm';
      }
    }

    return {
      pct: pct,
      remain: remain,
      daysLeft: daysLeft,
      reqPerDay: reqPerDay,
      idealPct: idealPct,
      rate14: rate,
      etaDate: etaDate,
      etaDays: etaDays,
      behindDays: behindDays
    };
  }

  function convertToPainUnits(amount) {
    const disc = data.discipline;
    const u1p = Math.max(1000, Number(disc.unit1Price) || 35000);
    const u2p = Math.max(1000, Number(disc.unit2Price) || 100000);
    const c1 = ((Number(amount) || 0) / u1p).toFixed(1).replace(/\.0$/, '');
    const c2 = ((Number(amount) || 0) / u2p).toFixed(1).replace(/\.0$/, '');
    const q = Math.max(1000, Number(disc.dailyQuota) || 30000);
    const delayDays = Math.max(1, Math.ceil((Number(amount) || 0) / q));
    return {
      u1Text: '~' + c1 + ' ' + (disc.unit1Name || 'Trà sữa'),
      u2Text: '~' + c2 + ' ' + (disc.unit2Name || 'Ngày ăn'),
      delayDays: delayDays
    };
  }

  function getJailDurationHours(price) {
    const p = Number(price) || 0;
    if (p > 1000000) return 168; // 7 ngày
    if (p >= 200000) return 72;  // 3 ngày
    return 48;                   // 48 giờ
  }

  function getWeekCompare() {
    const map = getDailyDepositMap('all');
    const dow = (new Date().getDay() + 6) % 7; // T2 = 0
    let thisW = 0, lastSame = 0, lastFull = 0;
    for (let i = 0; i <= dow; i++) thisW += map[todayStr(-i)] || 0;
    for (let i = 7; i <= 7 + dow; i++) lastSame += map[todayStr(-i)] || 0;
    for (let i = dow + 1; i <= dow + 7; i++) lastFull += map[todayStr(-i)] || 0;
    return { thisW: thisW, lastSame: lastSame, lastFull: lastFull, dow: dow };
  }

  function playSfx(type) {
    callAppHook('playSound', type || 'tap');
  }

  function toast(msg) {
    // Khi modal Két Sắt đang mở dùng toast riêng (z-index cao hơn modal) để thông báo không bị che
    const modalOpen = !!(document.getElementById('svVaultModal') && document.getElementById('svVaultModal').classList.contains('open'));
    try {
      if (!modalOpen && hasAppHook('showToast')) {
        callAppHook('showToast', msg);
        return;
      }
    } catch (_) {}
    let el = document.getElementById('svToastFloat');
    if (!el) {
      el = document.createElement('div');
      el.id = 'svToastFloat';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }

  /* ==========================================================================
     PHẦN 3: LINH VẬT CHÓ 3 ĐẦU CANH KÉT (CERBERUS) — DUAL ART ENGINE
     1) Hand-Drawn Storybook SVG (chế độ Nét Vẽ Gốc)
     2) Crisp 40×28 16-Bit Pixel Art SVG (chế độ Pixel / Cozy Food Truck Pup)
     ========================================================================== */
  function getCerberusMood() {
    const now = Date.now();
    if (cerbTempMood && now < cerbTempMoodUntil) return cerbTempMood;
    if ((data.discipline.furiousUntil || 0) > now) return 'furious';
    if (data.pendingWithdraws.length > 0) return 'furious';
    if (getTotalDebtNow() > 0 || data.jailItems.some(function (x) { return x.status === 'jailed'; })) return 'alert';
    const q = Number(data.discipline.dailyQuota) || 0;
    if (getTodayDeposited() > 0 && (q <= 0 || getTodayDeposited() >= q)) return 'happy';
    return 'guard';
  }

  function getCerberusSpeech(mood) {
    const now = Date.now();
    // Lời thoại phản ứng có thể chứa số tiền thật -> che đi khi đang ẩn số dư
    if (cerbCustomSpeech && now < cerbSpeechUntil) return isPrivate() ? cerbCustomSpeech.replace(/\d[\d.,]*\s?đ/g, '••••••đ') : cerbCustomSpeech;
    const debt = getTotalDebtNow();
    const pending = data.pendingWithdraws.length;
    const jailed = data.jailItems.filter(function (x) { return x.status === 'jailed'; }).length;

    if (mood === 'furious') {
      if (pending > 0) return 'Grrrr!! 💢 Đang có lệnh đòi phá két kìa! 3 đứa tụi tui đang ghim mặt bồ đó, mau bấm HỦY LỆNH đi!';
      return 'Hứ!! Mới đập két xong còn dám tới vuốt đầu tụi tui hả?! Đợi hết 24h mới hết dỗi nha! 💢';
    }
    if (mood === 'alert') {
      if (debt > 0) return 'Ê khoan! Mắt trái soi ra đang thiếu nợ bù ' + fmtMoney(debt) + ' kìa — nạp liền kẻo tụi tui sủa cả xóm!';
      if (jailed > 0) return 'Đang giam ' + jailed + ' món trong Nhà Giam! Nhịn được hết giờ là thành đại gia nha!';
    }
    if (mood === 'happy') {
      return 'Gâu gâu ★ Hôm nay đạt chỉ tiêu rồi! 3 đầu đồng thanh khen bồ đỉnh nóc kịch trần luôn!!';
    }
    const rem = getTodayRemainingQuota();
    if (rem > 0) {
      return 'Tụi tui đang canh két 24/7 đây! Hôm nay chỉ cần cất thêm ' + fmtMoney(rem) + ' là giữ vững chuỗi ' + (data.discipline.streak || 0) + ' ngày nha.';
    }
    return 'Két sắt an toàn tuyệt đối! 6 con mắt đang canh từng đồng xu, cấm đứa nào tiêu hoang!';
  }

  function setCerberusReaction(mood, speech, durationMs) {
    cerbTempMood = mood || '';
    cerbTempMoodUntil = Date.now() + (durationMs || 4200);
    if (speech) {
      cerbCustomSpeech = speech;
      cerbSpeechUntil = Date.now() + (durationMs || 4200);
    }
  }

  /* --- A. NÉT VẼ TAY GỐC (Storybook Chibi Cerberus SVG — Sắc nét, ấm áp, mượt mà) --- */
  function buildCerberusSketchSvg(mood) {
    const m = mood || 'guard';

    function renderEyes(cx, cy, spread, isCenter) {
      const raw = renderEyesRaw(cx, cy, spread, isCenter);
      // Chớp mắt nhẹ cho 2 tâm trạng có mắt tròn (guard / alert) — CSS .sv-blink
      return (m === 'guard' || m === 'alert') ? '<g class="sv-blink">' + raw + '</g>' : raw;
    }

    function renderEyesRaw(cx, cy, spread, isCenter) {
      const r = isCenter ? 3.5 : 2.9;
      const lx = cx - spread;
      const rx = cx + spread;
      if (m === 'happy') {
        return (
          '<path d="M' + (lx - r) + ' ' + (cy + 1) + ' Q' + lx + ' ' + (cy - r - 1.5) + ' ' + (lx + r) + ' ' + (cy + 1) + '" fill="none" stroke="#3D2621" stroke-width="2.4" stroke-linecap="round"/>' +
          '<path d="M' + (rx - r) + ' ' + (cy + 1) + ' Q' + rx + ' ' + (cy - r - 1.5) + ' ' + (rx + r) + ' ' + (cy + 1) + '" fill="none" stroke="#3D2621" stroke-width="2.4" stroke-linecap="round"/>'
        );
      }
      if (m === 'furious') {
        return (
          '<circle cx="' + lx + '" cy="' + (cy + 0.8) + '" r="' + r + '" fill="#3D2621"/>' +
          '<circle cx="' + (lx - 1) + '" cy="' + (cy - 0.3) + '" r="1.15" fill="#FFFFFF"/>' +
          '<circle cx="' + rx + '" cy="' + (cy + 0.8) + '" r="' + r + '" fill="#3D2621"/>' +
          '<circle cx="' + (rx - 1) + '" cy="' + (cy - 0.3) + '" r="1.15" fill="#FFFFFF"/>' +
          '<path d="M' + (lx - r - 1.8) + ' ' + (cy - r - 1.5) + ' L' + (lx + r + 1.5) + ' ' + (cy - r + 2.2) + '" stroke="#3D2621" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path d="M' + (rx + r + 1.8) + ' ' + (cy - r - 1.5) + ' L' + (rx - r - 1.5) + ' ' + (cy - r + 2.2) + '" stroke="#3D2621" stroke-width="2.5" stroke-linecap="round"/>'
        );
      }
      if (m === 'alert') {
        return (
          '<circle cx="' + lx + '" cy="' + cy + '" r="' + (r + 0.8) + '" fill="#FFFFFF" stroke="#3D2621" stroke-width="2"/>' +
          '<circle cx="' + lx + '" cy="' + cy + '" r="' + (r - 1) + '" fill="#3D2621"/>' +
          '<circle cx="' + (lx - 0.8) + '" cy="' + (cy - 0.8) + '" r="0.9" fill="#FFFFFF"/>' +
          '<circle cx="' + rx + '" cy="' + cy + '" r="' + (r + 0.8) + '" fill="#FFFFFF" stroke="#3D2621" stroke-width="2"/>' +
          '<circle cx="' + rx + '" cy="' + cy + '" r="' + (r - 1) + '" fill="#3D2621"/>' +
          '<circle cx="' + (rx - 0.8) + '" cy="' + (cy - 0.8) + '" r="0.9" fill="#FFFFFF"/>'
        );
      }
      // guard: long lanh nghiêm nghị + chấm sáng đôi
      return (
        '<circle cx="' + lx + '" cy="' + cy + '" r="' + r + '" fill="#3D2621"/>' +
        '<circle cx="' + (lx - 1.1) + '" cy="' + (cy - 1.1) + '" r="1.3" fill="#FFFFFF"/>' +
        '<circle cx="' + (lx + 1.1) + '" cy="' + (cy + 1.1) + '" r="0.65" fill="#FFFFFF"/>' +
        '<circle cx="' + rx + '" cy="' + cy + '" r="' + r + '" fill="#3D2621"/>' +
        '<circle cx="' + (rx - 1.1) + '" cy="' + (cy - 1.1) + '" r="1.3" fill="#FFFFFF"/>' +
        '<circle cx="' + (rx + 1.1) + '" cy="' + (cy + 1.1) + '" r="0.65" fill="#FFFFFF"/>' +
        '<path d="M' + (lx - r) + ' ' + (cy - r - 2.2) + ' Q' + lx + ' ' + (cy - r - 3.6) + ' ' + (lx + r) + ' ' + (cy - r - 1.6) + '" fill="none" stroke="#FFF6E5" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M' + (rx - r) + ' ' + (cy - r - 1.6) + ' Q' + rx + ' ' + (cy - r - 3.6) + ' ' + (rx + r) + ' ' + (cy - r - 2.2) + '" fill="none" stroke="#FFF6E5" stroke-width="2.2" stroke-linecap="round"/>'
      );
    }

    function renderMouth(cx, cy, isCenter) {
      if (m === 'furious') {
        return (
          '<path d="M' + (cx - 6) + ' ' + (cy + 4) + ' Q' + cx + ' ' + (cy - 1.5) + ' ' + (cx + 6) + ' ' + (cy + 4) + ' Z" fill="#B8293D" stroke="#3D2621" stroke-width="1.9" stroke-linejoin="round"/>' +
          '<polygon points="' + (cx - 4) + ',' + (cy + 2.2) + ' ' + (cx - 2.4) + ',' + (cy + 4.4) + ' ' + (cx - 1.4) + ',' + (cy + 1.8) + '" fill="#FFFFFF"/>' +
          '<polygon points="' + (cx + 4) + ',' + (cy + 2.2) + ' ' + (cx + 2.4) + ',' + (cy + 4.4) + ' ' + (cx + 1.4) + ',' + (cy + 1.8) + '" fill="#FFFFFF"/>'
        );
      }
      if (m === 'happy') {
        return (
          '<path d="M' + (cx - 5) + ' ' + (cy + 1) + ' Q' + (cx - 2.5) + ' ' + (cy + 4.5) + ' ' + cx + ' ' + (cy + 1.2) + ' Q' + (cx + 2.5) + ' ' + (cy + 4.5) + ' ' + (cx + 5) + ' ' + (cy + 1) + '" fill="none" stroke="#3D2621" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M' + (cx - 2.2) + ' ' + (cy + 3) + ' Q' + cx + ' ' + (cy + 7.5) + ' ' + (cx + 2.2) + ' ' + (cy + 3) + ' Z" fill="#FF8FA8" stroke="#3D2621" stroke-width="1.4"/>'
        );
      }
      if (m === 'alert') {
        return '<ellipse cx="' + cx + '" cy="' + (cy + 3.2) + '" rx="' + (isCenter ? 3.2 : 2.5) + '" ry="' + (isCenter ? 3.5 : 2.8) + '" fill="#E84A5F" stroke="#3D2621" stroke-width="1.8"/>';
      }
      return '<path d="M' + (cx - 4.5) + ' ' + (cy + 1.5) + ' Q' + (cx - 2.2) + ' ' + (cy + 4.2) + ' ' + cx + ' ' + (cy + 1.2) + ' Q' + (cx + 2.2) + ' ' + (cy + 4.2) + ' ' + (cx + 4.5) + ' ' + (cy + 1.5) + '" fill="none" stroke="#3D2621" stroke-width="2" stroke-linecap="round"/>';
    }

    const aura =
      m === 'furious'
        ? '<path d="M35 122 Q26 95 45 78 Q38 56 62 46 Q82 22 120 16 Q158 22 178 46 Q202 56 195 78 Q214 95 205 122 Z" fill="url(#svFireGrad)" opacity="0.42"/>'
        : '<ellipse cx="120" cy="86" rx="88" ry="64" fill="url(#svHaloGrad)" opacity="0.6"/>';

    const extras =
      m === 'happy'
        ? '<g class="sv-float-fx">' +
            '<path d="M24 44 C24 39 17 39 17 44 C17 49 24 53 24 53 C24 53 31 49 31 44 C31 39 24 39 24 44 Z" fill="#FF6B8B" stroke="#3D2621" stroke-width="1.8"/>' +
            '<path d="M214 42 C214 37.5 208 37.5 208 42 C208 46.5 214 50 214 50 C214 50 220 46.5 220 42 C220 37.5 214 37.5 214 42 Z" fill="#FFD447" stroke="#3D2621" stroke-width="1.6"/>' +
            '<path d="M120 8 L122 13 L127 15 L122 17 L120 22 L118 17 L113 15 L118 13 Z" fill="#FFD447" stroke="#3D2621" stroke-width="1.2"/>' +
          '</g>'
      : m === 'furious'
        ? '<g class="sv-float-fx">' +
            '<g transform="translate(194,20)">' +
              '<path d="M3 10 Q10 10 10 3 M19 10 Q12 10 12 3 M3 12 Q10 12 10 19 M19 12 Q12 12 12 19" fill="none" stroke="#E84A5F" stroke-width="3.2" stroke-linecap="round"/>' +
            '</g>' +
            '<g transform="translate(22,26) scale(0.8)">' +
              '<path d="M3 10 Q10 10 10 3 M19 10 Q12 10 12 3 M3 12 Q10 12 10 19 M19 12 Q12 12 12 19" fill="none" stroke="#E84A5F" stroke-width="3.2" stroke-linecap="round"/>' +
            '</g>' +
          '</g>'
      : m === 'alert'
        ? '<g class="sv-float-fx">' +
            '<circle cx="206" cy="30" r="12" fill="#FFD447" stroke="#3D2621" stroke-width="2.4"/>' +
            '<rect x="204.2" y="22.5" width="3.6" height="9" rx="1.6" fill="#3D2621"/>' +
            '<circle cx="206" cy="35.5" r="2" fill="#3D2621"/>' +
            '<path d="M148 36 Q152 44 148 48 Q144 44 148 36 Z" fill="#86D3EC" stroke="#3D2621" stroke-width="1.6"/>' +
          '</g>'
      : '<g class="sv-float-fx">' +
          '<path d="M26 36 L28 40 L32 42 L28 44 L26 48 L24 44 L20 42 L24 40 Z" fill="#FFD447" stroke="#3D2621" stroke-width="1.3"/>' +
          '<path d="M214 34 L215.5 37 L218.5 38.5 L215.5 40 L214 43 L212.5 40 L209.5 38.5 L212.5 37 Z" fill="#FFF3A1" stroke="#3D2621" stroke-width="1.2"/>' +
        '</g>';

    // Monocle on Left Head (Bánh Mì - Keeper) when guarding or alert
    const monocle = (m === 'guard' || m === 'alert')
      ? '<circle cx="71" cy="74" r="6.8" fill="rgba(230,247,255,0.45)" stroke="#E6A127" stroke-width="2"/>' +
        '<path d="M77.5 76 Q81 84 78 92" fill="none" stroke="#E6A127" stroke-width="1.4" stroke-dasharray="2,1.5"/>'
      : '';

    return (
      '<svg class="sv-cerb-sketch-svg mood-' + m + '" viewBox="0 0 240 164" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="svCoatMain" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#FFB35C"/>' +
            '<stop offset="100%" stop-color="#E68A3E"/>' +
          '</linearGradient>' +
          '<linearGradient id="svCoatLeft" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#F29E4C"/>' +
            '<stop offset="100%" stop-color="#D47A35"/>' +
          '</linearGradient>' +
          '<linearGradient id="svCoatRight" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#FFC273"/>' +
            '<stop offset="100%" stop-color="#EA9747"/>' +
          '</linearGradient>' +
          '<linearGradient id="svGold" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#FFF3A1"/>' +
            '<stop offset="55%" stop-color="#FFD447"/>' +
            '<stop offset="100%" stop-color="#DE951D"/>' +
          '</linearGradient>' +
          '<radialGradient id="svHaloGrad" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#FFF3C4" stop-opacity="0.9"/>' +
            '<stop offset="100%" stop-color="#FFE47A" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<linearGradient id="svFireGrad" x1="0" y1="1" x2="0" y2="0">' +
            '<stop offset="0%" stop-color="#F25C54"/>' +
            '<stop offset="100%" stop-color="#FFD447"/>' +
          '</linearGradient>' +
        '</defs>' +

        aura +

        /* Bóng mặt đất */
        '<ellipse cx="120" cy="152" rx="74" ry="8" fill="rgba(61,38,33,0.16)"/>' +

        /* Đuôi xù cuộn kiểu Shiba vẫy nhẹ */
        '<g class="sv-cerb-tail">' +
          '<path d="M160 116 C182 114 198 100 192 84 C187 72 172 74 170 84 C169 90 176 92 178 88" fill="url(#svCoatMain)" stroke="#3D2621" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M188 86 C185 78 176 79 175 84 C178 82 183 84 185 88 Z" fill="#FFF7E6"/>' +
        '</g>' +

        /* Thân cún tròn béo ngồi sau rương vàng */
        '<g class="sv-cerb-body">' +
          '<path d="M76 96 C70 114 74 138 92 142 L148 142 C166 138 170 114 164 96 C158 84 82 84 76 96 Z" fill="url(#svCoatMain)" stroke="#3D2621" stroke-width="2.8" stroke-linejoin="round"/>' +
          /* Bụng kem xù */
          '<ellipse cx="120" cy="122" rx="28" ry="20" fill="#FFF8EB"/>' +
          '<path d="M98 106 Q106 112 112 106 Q120 114 128 106 Q134 112 142 106" fill="none" stroke="#EEDBB3" stroke-width="2" stroke-linecap="round"/>' +

          /* Khăn quàng đỏ cổ đội trưởng + huy hiệu đồng xu vàng */
          '<path d="M84 91 Q120 106 156 91 L152 104 Q120 117 88 104 Z" fill="#E84A5F" stroke="#3D2621" stroke-width="2.6" stroke-linejoin="round"/>' +
          '<circle cx="120" cy="108" r="8.5" fill="url(#svGold)" stroke="#3D2621" stroke-width="2.4"/>' +
          '<text x="120" y="111.5" text-anchor="middle" font-size="10.5" font-weight="900" fill="#3D2621" font-family="sans-serif">$</text>' +
        '</g>' +

        /* ĐẦU TRÁI — BÁNH MÌ (GIỮ CỦA) */
        '<g class="sv-cerb-head-l" transform="rotate(-8 62 76)">' +
          /* Tai nhọn 2 bên */
          '<path d="M38 64 L33 40 L54 52 Z" fill="url(#svCoatLeft)" stroke="#3D2621" stroke-width="2.7" stroke-linejoin="round"/>' +
          '<path d="M39 59 L37 46 L49 53 Z" fill="#FFC2D1"/>' +
          '<path d="M74 52 L88 40 L86 64 Z" fill="url(#svCoatLeft)" stroke="#3D2621" stroke-width="2.7" stroke-linejoin="round"/>' +
          '<path d="M76 54 L84 46 L83 59 Z" fill="#FFC2D1"/>' +
          /* Mặt tròn phúng phính */
          '<path d="M35 74 C35 55 47 48 62 48 C77 48 89 55 89 74 C89 88 78 96 62 96 C46 96 35 88 35 74 Z" fill="url(#svCoatLeft)" stroke="#3D2621" stroke-width="2.7"/>' +
          /* Mảng má kem kiểu Shiba */
          '<path d="M38 78 C38 69 47 68 53 73 C57 76 67 76 71 73 C77 68 86 69 86 78 C86 89 76 94 62 94 C48 94 38 89 38 78 Z" fill="#FFF7E6"/>' +
          /* Má hồng */
          '<ellipse cx="45" cy="80" rx="4.5" ry="2.6" fill="#FF9EB5" opacity="0.72"/>' +
          '<ellipse cx="79" cy="80" rx="4.5" ry="2.6" fill="#FF9EB5" opacity="0.72"/>' +
          renderEyes(62, 74, 9.5, false) +
          monocle +
          /* Mũi + miệng */
          '<ellipse cx="62" cy="79.5" rx="3.2" ry="2.2" fill="#3D2621"/>' +
          renderMouth(62, 81.5, false) +
        '</g>' +

        /* ĐẦU PHẢI — MOCHI (BÁO ĐỘNG) */
        '<g class="sv-cerb-head-r" transform="rotate(8 178 76)">' +
          '<path d="M154 64 L152 40 L166 52 Z" fill="url(#svCoatRight)" stroke="#3D2621" stroke-width="2.7" stroke-linejoin="round"/>' +
          '<path d="M157 59 L156 46 L164 54 Z" fill="#FFC2D1"/>' +
          '<path d="M186 52 L207 40 L202 64 Z" fill="url(#svCoatRight)" stroke="#3D2621" stroke-width="2.7" stroke-linejoin="round"/>' +
          '<path d="M191 53 L203 46 L201 59 Z" fill="#FFC2D1"/>' +
          '<path d="M151 74 C151 55 163 48 178 48 C193 48 205 55 205 74 C205 88 194 96 178 96 C162 96 151 88 151 74 Z" fill="url(#svCoatRight)" stroke="#3D2621" stroke-width="2.7"/>' +
          '<path d="M154 78 C154 69 163 68 169 73 C173 76 183 76 187 73 C193 68 202 69 202 78 C202 89 192 94 178 94 C164 94 154 89 154 78 Z" fill="#FFF8EB"/>' +
          '<ellipse cx="161" cy="80" rx="4.5" ry="2.6" fill="#FF9EB5" opacity="0.72"/>' +
          '<ellipse cx="195" cy="80" rx="4.5" ry="2.6" fill="#FF9EB5" opacity="0.72"/>' +
          renderEyes(178, 74, 9.5, false) +
          '<ellipse cx="178" cy="79.5" rx="3.2" ry="2.2" fill="#3D2621"/>' +
          renderMouth(178, 81.5, false) +
        '</g>' +

        /* ĐẦU GIỮA — SẾP CÚN (CHỈ HUY, NỔI BẬT PHÍA TRƯỚC) */
        '<g class="sv-cerb-head-c">' +
          /* Tai lớn dễ thương */
          '<path d="M90 54 L83 24 L108 38 Z" fill="url(#svCoatMain)" stroke="#3D2621" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M92 49 L88 32 L103 40 Z" fill="#FFC2D1"/>' +
          '<path d="M150 54 L157 24 L132 38 Z" fill="url(#svCoatMain)" stroke="#3D2621" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M148 49 L152 32 L137 40 Z" fill="#FFC2D1"/>' +
          /* Vương miện vàng mini có ngọc ruby */
          '<path d="M107 34 L105 18 L114 25 L120 14 L126 25 L135 18 L133 34 Z" fill="url(#svGold)" stroke="#3D2621" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<circle cx="120" cy="27" r="3" fill="#E84A5F" stroke="#3D2621" stroke-width="1.4"/>' +
          /* Đầu chính */
          '<path d="M87 64 C87 42 101 34 120 34 C139 34 153 42 153 64 C153 81 140 91 120 91 C100 91 87 81 87 64 Z" fill="url(#svCoatMain)" stroke="#3D2621" stroke-width="2.8"/>' +
          /* Mảng kem mặt Shiba */
          '<path d="M91 69 C91 58 102 57 109 63 C114 67 126 67 131 63 C138 57 149 58 149 69 C149 82 137 89 120 89 C103 89 91 82 91 69 Z" fill="#FFF9EE"/>' +
          /* Má hồng */
          '<ellipse cx="99" cy="72" rx="5.5" ry="3.2" fill="#FF8FA8" opacity="0.72"/>' +
          '<ellipse cx="141" cy="72" rx="5.5" ry="3.2" fill="#FF8FA8" opacity="0.72"/>' +
          renderEyes(120, 64, 12, true) +
          /* Mũi & miệng */
          '<ellipse cx="120" cy="70.5" rx="3.8" ry="2.6" fill="#3D2621"/>' +
          '<ellipse cx="119" cy="69.7" rx="1.1" ry="0.6" fill="#FFFFFF" opacity="0.65"/>' +
          renderMouth(120, 73, true) +
        '</g>' +

        /* RƯƠNG KÉT SẮT + ĐỐNG XU VÀNG PHÍA TRƯỚC */
        '<g class="sv-cerb-chest">' +
          /* Xu vàng lấp ló */
          '<circle cx="88" cy="134" r="8" fill="url(#svGold)" stroke="#3D2621" stroke-width="2.2"/>' +
          '<circle cx="152" cy="134" r="8" fill="url(#svGold)" stroke="#3D2621" stroke-width="2.2"/>' +
          '<circle cx="101" cy="131" r="7.5" fill="url(#svGold)" stroke="#3D2621" stroke-width="2.2"/>' +
          '<circle cx="139" cy="131" r="7.5" fill="url(#svGold)" stroke="#3D2621" stroke-width="2.2"/>' +
          /* Thân két mini */
          '<rect x="76" y="133" width="88" height="21" rx="6" fill="#C88B52" stroke="#3D2621" stroke-width="2.6"/>' +
          '<rect x="76" y="133" width="88" height="6" rx="3" fill="#E2A96E" stroke="#3D2621" stroke-width="2"/>' +
          /* Ổ khóa vàng giữa két */
          '<rect x="112" y="135" width="16" height="14" rx="3.5" fill="url(#svGold)" stroke="#3D2621" stroke-width="2.2"/>' +
          '<circle cx="120" cy="141" r="2.2" fill="#3D2621"/>' +
          '<rect x="119" y="142" width="2" height="4" rx="1" fill="#3D2621"/>' +
          /* Hai bàn chân cún trắng đặt chặt lên nắp két */
          '<ellipse cx="97" cy="133" rx="10" ry="6.5" fill="#FFF8EB" stroke="#3D2621" stroke-width="2.5"/>' +
          '<path d="M94 134 L94 138 M100 134 L100 138" stroke="#3D2621" stroke-width="1.6" stroke-linecap="round"/>' +
          '<ellipse cx="143" cy="133" rx="10" ry="6.5" fill="#FFF8EB" stroke="#3D2621" stroke-width="2.5"/>' +
          '<path d="M140 134 L140 138 M146 134 L146 138" stroke="#3D2621" stroke-width="1.6" stroke-linecap="round"/>' +
        '</g>' +

        extras +
      '</svg>'
    );
  }

  /* --- B. PIXEL 16-BIT CERBERUS (40×28 + viền sticker trắng + đổ bóng viền dưới) --- */
  const PX_PAL = {
    '.': null,
    'K': '#3D2621', 'O': '#FF9E44', 'o': '#E07428', 'H': '#A85626',
    'G': '#FFD447', 'g': '#E6A127', 'Y': '#FFF3A1', 'W': '#FFFFFF',
    'C': '#FFF6E5', 'S': '#E6D7C3', 's': '#C9B6A1', 'P': '#FFC2D1',
    'p': '#FF8FA8', 'R': '#E84A5F', 'r': '#B8293D', 'A': '#E6F7FF',
    'B': '#7BBCE6', 'Z': '#B8845A'
  };

  const PX_SHADE = {
    W: 'C', C: 'S', S: 's', P: 'p', O: 'o', o: 'H', Y: 'G', G: 'g', R: 'r', A: 'B'
  };

  const CERB_PX_FRAMES = [
    [
      "........................................",
      ".................K.KK.K.................",
      "................KGYRRYGK................",
      ".............KK.KGGGGGGK.KK.............",
      "............KooKKKKKKKKKKooK............",
      "............KOPOOKOOOOKOOPOK............",
      "............KOOOCOOOOOOCOOOK............",
      "..KK.....KK.KOOOOOOOOOOOOOOK.KK.....KK..",
      ".KooK...KooKKOOOKOOOOOOKOOOKKooK...KooK.",
      ".KOPKKKKKOPKKOpWWOOKKOOWWpOKKPOKKKKKPOK.",
      ".KOOOOOOOOOKKCCWWWWKKWWWWCCKKOOOOOOOOOK.",
      ".KOOCOOOCOOKKCCWWWRRRRWWWCCKKOOCOOOCOOK.",
      ".KOOKOOOKOOKKKWWWWWWWWWWWWKKKOOKOOOKOOK.",
      ".KOpWOKOWpOKKRRRRGYYYYGRRRRKKOpWOKOWpOK.",
      "..KCCWWWCCKKRRrRGgGGGGgGRrRRKKCCWWWCCK..",
      "...KWWRWWK..KRRKKKKKKKKKKRRK..KWWRWWK...",
      "....KKKKKKOOOKKKKKKKKKKKKKKOOOKKKKKK....",
      ".........KOOOOOOKCCCCCCKOOOOOOK.KCCK....",
      "........KOOOOOOOCWWWWWWCOOOOOOOKKCOOK...",
      "........KOOOOOOOCWWWWWWCOOOOOOOKKOOoK...",
      "........KOOOKOOOCWWWWWWCOOOKOOOKKooK....",
      "........KCCCKOOOKCCCCCCKOOOKCCCKKKK.....",
      "........KCCCKKKKKOOOOOOKKKKKCCCK........",
      ".......KGGGGK..KGGYGGYGGK..KGGGGK.......",
      "......KGYGGgGKGGgGGGGGGgGGKGgGGYGK......",
      ".......KKKKKKKGGGGGGGGGGGGKKKKKKK.......",
      "..........ZZZZZZZZZZZZZZZZZZZZ..........",
      "........................................"
    ],
    [
      ".................K.KK.K.................",
      "................KGYRRYGK................",
      ".............KK.KGGGGGGK.KK.............",
      "............KooKKKKKKKKKKooK............",
      "............KOPOOKOOOOKOOPOK............",
      "............KOOOCOOOOOOCOOOK............",
      "..KK.....KK.KOOOOOOOOOOOOOOK.KK.....KK..",
      ".KooK...KooKKOOOKOOOOOOKOOOKKooK...KooK.",
      ".KOPKKKKKOPKKOpWWOOKKOOWWpOKKPOKKKKKPOK.",
      ".KOOOOOOOOOKKCCWWWWKKWWWWCCKKOOOOOOOOOK.",
      ".KOOCOOOCOOKKCCWWWRRRRWWWCCKKOOCOOOCOOK.",
      ".KOOKOOOKOOKKKWWWWWWWWWWWWKKKOOKOOOKOOK.",
      ".KOpWOKOWpOKKRRRRGYYYYGRRRRKKOpWOKOWpOK.",
      "..KCCWWWCCKKRRrRGgGGGGgGRrRRKKCCWWWCCK..",
      "...KWWRWWK..KRRKKKKKKKKKKRRK..KWWRWWK...",
      "....KKKKKKOOOKKKKKKKKKKKKKKOOOKKKKKK....",
      ".........KOOOOOOKCCCCCCKOOOOOOK..KCCK...",
      "........KOOOOOOOCWWWWWWCOOOOOOOK.KCOOK..",
      "........KOOOOOOOCWWWWWWCOOOOOOOKKOOoK...",
      "........KOOOKOOOCWWWWWWCOOOKOOOKKooK....",
      "........KCCCKOOOKCCCCCCKOOOKCCCKKKK.....",
      "........KCCCKKKKKOOOOOOKKKKKCCCK........",
      ".......KGGGGK..KGGYGGYGGK..KGGGGK.......",
      "......KGYGGgGKGGgGGGGGGgGGKGgGGYGK......",
      ".......KKKKKKKGGGGGGGGGGGGKKKKKKK.......",
      "..........ZZZZZZZZZZZZZZZZZZZZ..........",
      "........................................",
      "........................................"
    ]
  ];

  const CERB_PX_EYES = [
    [16, 8, true], [23, 8, false],
    [4, 12, true], [8, 12, false],
    [31, 12, true], [35, 12, false]
  ];

  const PX_HEART = ['R.R', 'RRR', '.R.'];
  const PX_ANGER = ['R.R', '.R.', 'R.R'];
  const PX_EXCL  = ['.KKK.', 'KGRGK', 'KGRGK', 'KGRGK', 'KGGGK', 'KGRGK', '.KKK.'];

  const cerbPixelCache = {};

  function buildCerberusPixelSvg(mood, frameIdx) {
    const m = mood || 'guard';
    const fi = frameIdx % 2;
    const cacheKey = m + '_' + fi;
    if (cerbPixelCache[cacheKey]) return cerbPixelCache[cacheKey];

    const W = 40, H = 28, PAD = 1;
    const CW = W + PAD * 2, CH = H + PAD * 2;
    const g = [];
    for (let y = 0; y < CH; y++) {
      const row = [];
      for (let x = 0; x < CW; x++) row.push('.');
      g.push(row);
    }

    const src = CERB_PX_FRAMES[fi];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        g[y + PAD][x + PAD] = src[y][x];
      }
    }

    // Rim shading tự động
    const snap = g.map(function (r) { return r.slice(); });
    const at = function (x, y) { return (x < 0 || y < 0 || x >= CW || y >= CH) ? '.' : snap[y][x]; };
    const isEdgeK = function (x, y) {
      return at(x, y) === 'K' && (at(x - 1, y) === '.' || at(x + 1, y) === '.' || at(x, y - 1) === '.' || at(x, y + 1) === '.');
    };
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const sh = PX_SHADE[snap[y][x]];
        if (!sh) continue;
        const below = at(x, y + 1);
        if (below === '.' || isEdgeK(x, y + 1)) g[y][x] = sh;
      }
    }

    // Vẽ biểu cảm 6 mắt theo tâm trạng
    const dy = fi === 1 ? -1 : 0;
    const put = function (x, y, ch) {
      const gx = x + PAD, gy = y + PAD;
      if (gx >= 0 && gy >= 0 && gx < CW && gy < CH) g[gy][gx] = ch;
    };
    const stampPat = function (pat, ox, oy) {
      for (let py = 0; py < pat.length; py++) {
        for (let px = 0; px < pat[py].length; px++) {
          if (pat[py][px] !== '.') put(ox + px, oy + py, pat[py][px]);
        }
      }
    };

    CERB_PX_EYES.forEach(function (e) {
      const ex = e[0], ey = e[1] + dy, isLeft = e[2];
      if (m === 'happy') {
        put(ex, ey, 'O');
        put(ex, ey - 1, 'K');
        put(ex - 1, ey, 'K');
        put(ex + 1, ey, 'K');
      } else if (m === 'furious') {
        put(ex, ey, 'K');
        put(isLeft ? ex - 1 : ex + 1, ey - 1, 'K');
        put(isLeft ? ex + 1 : ex - 1, ey, 'K');
      } else if (m === 'alert') {
        put(ex, ey, 'K');
        put(ex, ey - 1, 'W');
      }
    });

    if (m === 'guard') {
      // Kính 1 mắt màu xanh băng trên đầu trái
      put(8, 11 + dy, 'G');
      put(9, 12 + dy, 'A');
    } else if (m === 'happy') {
      stampPat(PX_HEART, 2, 2 + (fi ? 0 : 1));
      stampPat(PX_HEART, 35, 2 + (fi ? 1 : 0));
    } else if (m === 'furious') {
      stampPat(PX_ANGER, 34, 1);
      stampPat(PX_ANGER, 3, 1);
      put(12, 2 + dy, 'R'); put(11, 3 + dy, 'O');
      put(27, 2 + dy, 'R'); put(28, 3 + dy, 'O');
    } else if (m === 'alert') {
      stampPat(PX_EXCL, 33, 1);
      put(25, 4 + dy, 'A'); put(25, 5 + dy, 'B');
    }

    // Viền sticker trắng cắt khối chuẩn Food Truck Pup
    const pre = g.map(function (r) { return r.slice(); });
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        if (pre[y][x] !== '.') continue;
        const touch =
          (x > 0 && pre[y][x - 1] !== '.') ||
          (x + 1 < CW && pre[y][x + 1] !== '.') ||
          (y > 0 && pre[y - 1][x] !== '.') ||
          (y + 1 < CH && pre[y + 1][x] !== '.');
        if (touch) g[y][x] = 'W';
      }
    }

    let rects = '';
    for (let y = 0; y < CH; y++) {
      let x = 0;
      while (x < CW) {
        const ch = g[y][x];
        const col = PX_PAL[ch];
        if (!col) { x++; continue; }
        let run = 1;
        while (x + run < CW && g[y][x + run] === ch) run++;
        rects += '<rect x="' + x + '" y="' + y + '" width="' + run + '" height="1" fill="' + col + '"/>';
        x += run;
      }
    }

    const svg = '<svg class="sv-cerb-pixel-svg" viewBox="0 0 ' + CW + ' ' + CH + '" shape-rendering="crispEdges" role="img" aria-hidden="true">' + rects + '</svg>';
    cerbPixelCache[cacheKey] = svg;
    return svg;
  }

  /* ==========================================================================
     PHẦN 4: CSS TÍCH HỢP 3 CHẾ ĐỘ (NÉT VẼ GỐC / PIXEL THEO THEME / COZY 16-BIT)
     Toàn bộ selector đều nằm trong #svVaultModal / #svTrayBtn / #svToastFloat — không đè CSS app.
     ========================================================================== */
  const SVG_COZY_HONEY =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' shape-rendering='crispEdges'>" +
    "<rect width='24' height='24' fill='%23FFE47A'/><polygon points='12,2 22,12 12,22 2,12' fill='%23FFD44F'/></svg>\")";

  const SVG_COZY_ORANGE =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' shape-rendering='crispEdges'>" +
    "<rect width='16' height='16' fill='%23FF9E44'/><rect x='2' y='2' width='4' height='4' fill='%23FFB566'/>" +
    "<rect x='10' y='10' width='4' height='4' fill='%23FFB566'/><rect x='11' y='3' width='2' height='2' fill='%23FFE0AD'/></svg>\")";

  const SVG_VAULT_STAGE_PX =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 44' shape-rendering='crispEdges'>" +
    "<rect width='80' height='44' fill='%23F4E7C1'/><rect x='0' y='30' width='80' height='14' fill='%23D9A066'/>" +
    "<rect x='0' y='30' width='80' height='2' fill='%233D2621'/><rect x='4' y='6' width='12' height='10' fill='%23EEDBB3'/>" +
    "<rect x='64' y='8' width='12' height='10' fill='%23EEDBB3'/><rect x='24' y='16' width='10' height='8' fill='%23EEDBB3'/>" +
    "<rect x='6' y='34' width='6' height='4' fill='%23C88B52'/><rect x='34' y='36' width='8' height='4' fill='%23C88B52'/>" +
    "<rect x='62' y='34' width='8' height='4' fill='%23C88B52'/></svg>\")";

  const SVG_DITHER =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8' shape-rendering='crispEdges'>" +
    "<rect width='4' height='4' fill='black' opacity='0.07'/><rect x='4' y='4' width='4' height='4' fill='black' opacity='0.07'/></svg>\")";

  function injectStyles() {
    const M = '#svVaultModal';
    const css = `
      /* === NÚT TRONG KHAY TIỆN ÍCH === */
      #svTrayBtn { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 5px; }
      #svTrayBtn.sv-floating-fallback {
        position: fixed;
        right: 12px;
        bottom: 92px;
        bottom: calc(92px + env(safe-area-inset-bottom, 0px));
        z-index: 9400;
        padding: 7px 12px;
        border-radius: 999px;
        border: 2.2px solid var(--ink, #3D2621);
        background: var(--surface-soft, #FFF6E5);
        color: var(--ink, #3D2621);
        font-family: var(--font-body, 'Mali', sans-serif);
        font-size: 13px;
        font-weight: 800;
        box-shadow: 2px 3px 0 var(--shadow-color, #3D2621);
        cursor: pointer;
      }
      #svTrayBtn .sv-tray-dot {
        display: inline-flex; align-items: center; justify-content: center;
        min-width: 17px; height: 17px; padding: 0 4px; border-radius: 999px;
        background: #E84A5F; color: #FFFFFF; font-size: 10px; font-weight: 800; line-height: 1;
        text-shadow: none;
      }

      /* === TOAST RIÊNG (hiện trên modal) === */
      #svToastFloat {
        position: fixed; left: 50%; bottom: 24px; bottom: calc(24px + env(safe-area-inset-bottom, 0px));
        transform: translate(-50%, 16px); opacity: 0; pointer-events: none; z-index: 10200;
        max-width: min(92vw, 420px); text-align: center;
        background: #3D2621; color: #FFF7E0; padding: 9px 16px; border-radius: 12px; border: 2px solid #FFFFFF;
        font-family: 'Chakra Petch', 'Mali', sans-serif; font-size: 13px; font-weight: 700; line-height: 1.4;
        box-shadow: 0 6px 18px rgba(0,0,0,0.28);
        transition: opacity 0.2s ease, transform 0.2s ease;
      }
      #svToastFloat.show { opacity: 1; transform: translate(-50%, 0); }

      /* === MODAL CHÍNH (CHẾ ĐỘ NÉT VẼ GỐC) === */
      ${M} {
        position: fixed; top: 0; right: 0; bottom: 0; left: 0;
        background: rgba(30, 20, 18, 0.58);
        -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
        z-index: 10060; display: none; align-items: center; justify-content: center;
        padding: 12px; overscroll-behavior: contain;
      }
      ${M}.open { display: flex; }
      ${M} .sv-shell {
        --sv-bg: var(--surface, #FFFBF7);
        --sv-card: var(--surface-soft, #FFFFFF);
        --sv-panel2: rgba(127, 110, 100, 0.13);
        --sv-hair: rgba(127, 110, 100, 0.38);
        --sv-ink: var(--ink, #3D2621);
        --sv-muted: var(--ink-muted, #7A5C52);
        --sv-line: var(--ink, #3D2621);
        --sv-accent: var(--accent, #FF85B3);
        --sv-on-accent: #FFFFFF;
        --sv-late: #C92A3E;
        --sv-good: #2D7A1E;
        --sv-pill-bad-bg: #FFE3E6;
        --sv-pill-bad-fg: #9E1B2E;
        --sv-pill-ok-bg: #E9F9E3;
        --sv-pill-ok-fg: #245B1A;
        --sv-radius: 18px;
        --sv-btn-radius: 12px;
        --sv-font-title: var(--font-hand, 'Mali', cursive);
        --sv-font-body: var(--font-body, 'Mali'), 'Mali', sans-serif;
        position: relative;
        width: 100%; max-width: 560px;
        max-height: 92vh; max-height: 92dvh;
        display: flex; flex-direction: column; overflow: hidden;
        background: var(--sv-bg); color: var(--sv-ink);
        border: 2.8px solid var(--sv-line); border-radius: var(--sv-radius);
        box-shadow: 0 8px 0 var(--shadow-color, rgba(61, 38, 33, 0.28));
        font-family: var(--sv-font-body); font-size: 13.5px; line-height: 1.45;
        box-sizing: border-box;
        -webkit-text-size-adjust: 100%;
      }
      ${M} .sv-shell *, ${M} .sv-shell *::before, ${M} .sv-shell *::after { box-sizing: border-box; }
      ${M} .sv-shell button, ${M} .sv-shell input, ${M} .sv-shell select, ${M} .sv-shell textarea { font-family: inherit; }
      ${M} .sv-shell button { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
      ${M} .sv-shell code { font-size: 12px; padding: 0 4px; border-radius: 4px; background: var(--sv-panel2); }

      /* Header */
      ${M} .sv-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 10px 12px; background: var(--sv-accent); color: var(--sv-on-accent);
        border-bottom: 2.5px solid var(--sv-line); flex-shrink: 0;
      }
      ${M} .sv-head-title {
        margin: 0; font-family: var(--sv-font-title); font-size: 19px; font-weight: 800; line-height: 1.15;
        color: var(--sv-on-accent); display: flex; align-items: center; gap: 6px; min-width: 0;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: none;
      }
      ${M} .sv-head-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
      ${M} .sv-ico-btn {
        min-width: 34px; height: 34px; padding: 0 8px; border-radius: var(--sv-btn-radius);
        border: 2px solid var(--sv-line); background: var(--sv-card); color: var(--sv-ink);
        font-size: 15px; font-weight: 800; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        box-shadow: 0 2px 0 var(--sv-line); text-shadow: none !important;
      }
      ${M} .sv-ico-btn:active { transform: translateY(2px); box-shadow: none; }
      ${M} .sv-ico-btn.danger { background: #E84A5F; color: #FFFFFF; }

      /* Tabs 4 mục (icon trên, chữ dưới — không tràn trên điện thoại hẹp) */
      ${M} .sv-tabs {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px;
        padding: 8px 10px; background: var(--sv-panel2);
        border-bottom: 2px dashed var(--sv-hair); flex-shrink: 0;
      }
      ${M} .sv-tab {
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
        padding: 5px 2px 6px; min-width: 0; border-radius: var(--sv-btn-radius);
        border: 2px solid var(--sv-line); background: var(--sv-card); color: var(--sv-ink);
        font-size: 11.5px; font-weight: 800; line-height: 1.15; cursor: pointer; text-align: center;
        box-shadow: 0 2px 0 var(--sv-line); text-shadow: none !important;
        transition: transform 0.08s ease;
      }
      ${M} .sv-tab .sv-tab-ico { font-size: 16px; line-height: 1.1; }
      ${M} .sv-tab .sv-tab-txt { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      ${M} .sv-tab.active { background: var(--sv-accent); color: var(--sv-on-accent); transform: translateY(-1px); }
      ${M} .sv-tab:active { transform: translateY(2px); box-shadow: none; }

      /* Body scroll */
      ${M} .sv-body {
        flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden;
        -webkit-overflow-scrolling: touch; overscroll-behavior: contain;
        padding: 12px; padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px));
        display: flex; flex-direction: column; gap: 11px;
      }

      /* === SÂN KHẤU LINH VẬT CHÓ 3 ĐẦU (CERBERUS) === */
      ${M} .sv-cerb-card {
        display: grid; grid-template-columns: 150px minmax(0, 1fr); gap: 10px; align-items: center;
        padding: 10px; border-radius: 14px; border: 2.4px solid var(--sv-line);
        background: var(--sv-card); box-shadow: 0 3px 0 var(--sv-line);
      }
      ${M} .sv-cerb-stage {
        position: relative; width: 150px; height: 108px; border-radius: 12px;
        border: 2.2px solid var(--sv-line);
        background: linear-gradient(180deg, #FFF6E0 0%, #FDE4B2 100%);
        display: flex; align-items: center; justify-content: center; overflow: hidden;
        cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
      }
      ${M} .sv-cerb-sketch-wrap { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; position: relative; z-index: 1; }
      ${M} .sv-cerb-pixel-wrap { width: 100%; height: 100%; display: none; align-items: center; justify-content: center; position: relative; z-index: 1; }
      ${M} .sv-cerb-sketch-svg { width: 100%; height: 100%; display: block; }
      ${M} .sv-cerb-pixel-svg { width: 100%; height: 100%; display: block; image-rendering: pixelated; image-rendering: crisp-edges; shape-rendering: crispEdges; }
      /* Tự đổi Nét Vẽ <-> Pixel theo html.px-mode */
      html.px-mode ${M} .sv-cerb-sketch-wrap { display: none; }
      html.px-mode ${M} .sv-cerb-pixel-wrap { display: flex; }

      ${M} .sv-cerb-mood-badge {
        position: absolute; top: 4px; left: 4px; z-index: 3; max-width: calc(100% - 8px);
        padding: 1px 6px; border-radius: 6px; border: 1.8px solid var(--sv-line);
        background: var(--sv-card); color: var(--sv-ink);
        font-size: 10px; font-weight: 800; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        text-shadow: none !important;
      }
      ${M} .sv-cerb-mood-badge.furious { background: #E84A5F; color: #FFFFFF; }
      ${M} .sv-cerb-mood-badge.alert { background: #FFD447; color: #3D2621; }
      ${M} .sv-cerb-mood-badge.happy { background: #6DAF3A; color: #FFFFFF; }

      /* Hoạt ảnh mượt cho Sketch Cerberus */
      ${M} .sv-cerb-body { animation: svBreathe 2.6s ease-in-out infinite; transform-origin: 120px 125px; }
      ${M} .sv-cerb-tail { animation: svTailWag 1.3s ease-in-out infinite; transform-origin: 162px 112px; }
      ${M} .sv-cerb-head-c { animation: svHeadBob 2.6s ease-in-out infinite; transform-origin: 120px 82px; }
      ${M} .sv-cerb-head-l { animation: svHeadBobL 3.1s ease-in-out infinite; transform-origin: 62px 90px; }
      ${M} .sv-cerb-head-r { animation: svHeadBobR 2.9s ease-in-out infinite; transform-origin: 178px 90px; }
      ${M} .sv-float-fx { animation: svFloatFx 1.4s ease-in-out infinite alternate; }
      ${M} .sv-blink { transform-box: fill-box; transform-origin: center; animation: svBlink 5s infinite; }
      ${M} .sv-cerb-sketch-svg.mood-furious .sv-cerb-head-c { animation: svShake 0.35s ease-in-out infinite; }
      ${M} .sv-cerb-sketch-svg.mood-furious .sv-cerb-head-l { animation: svShake 0.4s ease-in-out infinite; }
      ${M} .sv-cerb-sketch-svg.mood-furious .sv-cerb-head-r { animation: svShake 0.45s ease-in-out infinite; }
      ${M} .sv-cerb-sketch-svg.mood-happy .sv-cerb-tail { animation-duration: 0.5s; }
      @keyframes svBreathe { 0%,100% { transform: scaleY(1); } 50% { transform: scaleY(1.025); } }
      @keyframes svTailWag { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(9deg); } }
      @keyframes svHeadBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-2.2px); } }
      @keyframes svHeadBobL { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(-2deg); } }
      @keyframes svHeadBobR { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(2deg); } }
      @keyframes svFloatFx { 0% { transform: translateY(0); } 100% { transform: translateY(-3.5px); } }
      @keyframes svShake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-1.5px); } 75% { transform: translateX(1.5px); } }
      @keyframes svBlink { 0%,92%,100% { transform: scaleY(1); } 95% { transform: scaleY(0.1); } }
      @keyframes svPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.06); } }

      ${M} .sv-cerb-info { min-width: 0; display: flex; flex-direction: column; gap: 6px; }
      ${M} .sv-cerb-speech {
        position: relative; padding: 7px 10px; border-radius: 10px; border: 2px solid var(--sv-line);
        background: var(--sv-panel2); font-size: 12.5px; font-weight: 700; line-height: 1.4;
        overflow-wrap: anywhere; min-height: 52px; display: flex; align-items: center;
      }
      ${M} .sv-quota { display: flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 800; }
      ${M} .sv-quota-bar { flex: 1; height: 9px; border-radius: 6px; border: 1.8px solid var(--sv-line); background: var(--sv-panel2); overflow: hidden; }
      ${M} .sv-quota-fill { height: 100%; background: linear-gradient(90deg, #FFB347, #6DAF3A); transition: width 0.3s ease; }
      ${M} .sv-kpi-strip { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
      ${M} .sv-kpi-pill {
        padding: 5px 7px; border-radius: 9px; border: 1.8px solid var(--sv-line); background: var(--sv-panel2);
        font-size: 11px; font-weight: 700; line-height: 1.25; min-width: 0; overflow-wrap: anywhere;
      }
      ${M} .sv-kpi-pill strong { display: block; font-size: 13.5px; margin-top: 1px; }
      ${M} .sv-kpi-pill.debt-alert { background: var(--sv-pill-bad-bg); border-color: #E84A5F; color: var(--sv-pill-bad-fg); }
      ${M} .sv-kpi-pill.good-ok { background: var(--sv-pill-ok-bg); border-color: #4E9F3D; color: var(--sv-pill-ok-fg); }

      /* === THẺ & NÚT CHUNG === */
      ${M} .sv-card {
        padding: 11px; border-radius: 14px; border: 2.2px solid var(--sv-line);
        background: var(--sv-card); box-shadow: 0 3px 0 var(--sv-line); min-width: 0;
      }
      ${M} .sv-card.danger-zone { border-color: #E84A5F; background: rgba(232, 74, 95, 0.09); }
      ${M} .sv-sec-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
      ${M} .sv-sec-title {
        font-family: var(--sv-font-title); font-size: 16px; font-weight: 800; margin: 0; line-height: 1.25;
        display: flex; align-items: center; gap: 5px; min-width: 0; overflow-wrap: anywhere;
      }
      ${M} .sv-note { font-size: 11.8px; opacity: 0.85; line-height: 1.4; margin: 0 0 8px; }
      ${M} .sv-empty { font-size: 12.5px; opacity: 0.78; text-align: center; padding: 10px 6px; }

      ${M} .sv-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 4px;
        padding: 7px 11px; min-height: 34px; border-radius: var(--sv-btn-radius);
        border: 2px solid var(--sv-line); background: var(--sv-card); color: var(--sv-ink);
        font-size: 12.5px; font-weight: 800; line-height: 1.2; cursor: pointer;
        box-shadow: 0 2.5px 0 var(--sv-line); text-shadow: none !important;
        transition: transform 0.06s ease;
      }
      ${M} .sv-btn:hover { transform: translateY(-1px); }
      ${M} .sv-btn:active { transform: translateY(2px); box-shadow: none; }
      ${M} .sv-btn.primary { background: var(--sv-accent); color: var(--sv-on-accent); }
      ${M} .sv-btn.ok { background: #5FA83A; color: #FFFFFF; }
      ${M} .sv-btn.danger { background: #E84A5F; color: #FFFFFF; }
      ${M} .sv-btn.warn { background: #FFD447; color: #3D2621; }
      ${M} .sv-btn.armed { background: #E84A5F; color: #FFFFFF; animation: svPulse 0.6s ease-in-out infinite; }
      ${M} .sv-btn:disabled { opacity: 0.48; cursor: not-allowed; transform: none !important; }
      ${M} .sv-btn-sm { padding: 4px 9px; min-height: 30px; font-size: 11.8px; }
      ${M} .sv-btn-block { width: 100%; }

      ${M} .sv-input, ${M} .sv-select, ${M} .sv-textarea {
        width: 100%; padding: 8px 9px; border-radius: 9px; border: 2px solid var(--sv-line);
        background: var(--sv-bg); color: var(--sv-ink); font-size: 13.5px; font-weight: 700; min-width: 0;
      }
      ${M} .sv-input:focus, ${M} .sv-select:focus, ${M} .sv-textarea:focus { outline: 2.5px solid var(--sv-accent); outline-offset: 1px; }
      ${M} .sv-textarea { min-height: 76px; resize: vertical; }
      ${M} .sv-field { display: flex; flex-direction: column; gap: 3px; font-size: 11.8px; font-weight: 700; min-width: 0; }
      ${M} .sv-check { display: flex; align-items: flex-start; gap: 7px; font-size: 12.5px; font-weight: 700; cursor: pointer; }
      ${M} .sv-check input { margin-top: 3px; width: 16px; height: 16px; flex-shrink: 0; }
      ${M} .sv-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
      ${M} .sv-row.between { justify-content: space-between; }
      ${M} .sv-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
      ${M} .sv-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }

      /* === HŨ TIỀN & THANH TIẾN ĐỘ CÓ VẠCH LÝ TƯỞNG === */
      ${M} .sv-jar {
        --jar-tier: #E84A5F;
        padding: 11px 11px 11px 14px; border-radius: 13px; border: 2.2px solid var(--sv-line);
        border-left: 7px solid var(--jar-tier);
        background: var(--sv-card); box-shadow: 0 3px 0 var(--sv-line);
        display: flex; flex-direction: column; gap: 7px; min-width: 0;
      }
      ${M} .sv-jar.pinned { border-top-width: 3px; border-right-width: 3px; border-bottom-width: 3px; }
      ${M} .sv-jar-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
      ${M} .sv-jar-name { font-weight: 800; font-size: 14px; display: flex; align-items: center; gap: 5px; flex-wrap: wrap; min-width: 0; overflow-wrap: anywhere; }
      ${M} .sv-tier-tag { font-size: 10px; font-weight: 800; padding: 1px 6px; border-radius: 6px; border: 1.5px solid var(--sv-line); color: #FFFFFF; white-space: nowrap; text-shadow: none !important; }
      ${M} .sv-money-line { display: flex; align-items: baseline; justify-content: space-between; gap: 4px 8px; flex-wrap: wrap; }
      ${M} .sv-money-big { font-size: 17px; font-weight: 900; }
      ${M} .sv-money-sub { font-size: 11.8px; opacity: 0.82; font-weight: 700; }
      ${M} .sv-prog-wrap { position: relative; height: 15px; border-radius: 8px; border: 2px solid var(--sv-line); background: var(--sv-panel2); overflow: visible; }
      ${M} .sv-prog-fill { height: 100%; border-radius: 5px; background: linear-gradient(90deg, #86C64E, #4BB543); transition: width 0.25s ease; }
      ${M} .sv-prog-ideal { position: absolute; top: -4px; bottom: -4px; width: 3px; margin-left: -1px; background: #E84A5F; border-radius: 2px; z-index: 3; }
      ${M} .sv-prog-ideal::after { content: ''; position: absolute; top: -3px; left: -2.5px; border: 4px solid transparent; border-top-color: #E84A5F; border-bottom: 0; }
      ${M} .sv-milestones { display: flex; justify-content: space-between; font-size: 10.5px; font-weight: 800; opacity: 0.88; }
      ${M} .sv-ms-hit { color: var(--sv-good); }
      ${M} .sv-eta-box { font-size: 11.8px; font-weight: 700; padding: 5px 8px; border-radius: 8px; background: var(--sv-panel2); line-height: 1.4; overflow-wrap: anywhere; }
      ${M} .sv-eta-late { color: var(--sv-late); }
      ${M} .sv-eta-ok { color: var(--sv-good); }
      ${M} .sv-jar-actions { display: flex; flex-wrap: wrap; gap: 6px; }
      ${M} .sv-pending-item { padding: 8px; border-radius: 9px; border: 1.8px solid #E84A5F; background: var(--sv-card); margin-bottom: 7px; display: flex; flex-direction: column; gap: 5px; }
      ${M} .sv-countdown { font-weight: 900; font-variant-numeric: tabular-nums; }

      /* === HEATMAP, PHÂN BỔ, TUẦN & BINGO === */
      ${M} .sv-heatmap { display: grid; grid-template-columns: 20px repeat(12, minmax(0, 1fr)); gap: 3px; padding: 8px; border-radius: 10px; border: 2px solid var(--sv-line); background: var(--sv-panel2); }
      ${M} .sv-hm-days { display: grid; grid-template-rows: repeat(7, 1fr); gap: 3px; font-size: 8.5px; font-weight: 800; line-height: 1; opacity: 0.75; align-items: center; }
      ${M} .sv-hm-col { display: grid; grid-template-rows: repeat(7, 1fr); gap: 3px; }
      ${M} .sv-hm-cell { aspect-ratio: 1 / 1; min-height: 10px; border-radius: 3px; border: 1px solid var(--sv-hair); background: var(--sv-panel2); }
      ${M} .sv-hm-cell.future { border-color: transparent; background: transparent; }
      ${M} .sv-hm-cell.today { outline: 2px solid var(--sv-accent); outline-offset: 0; }
      ${M} .sv-hm-cell.lv1 { background: #CBEF9E; }
      ${M} .sv-hm-cell.lv2 { background: #86C64E; }
      ${M} .sv-hm-cell.lv3 { background: #4E9F3D; }
      ${M} .sv-hm-cell.lv4 { background: #2A6F22; }
      ${M} .sv-hm-legend { display: flex; align-items: center; justify-content: flex-end; gap: 3px; margin-top: 5px; font-size: 10.5px; font-weight: 700; opacity: 0.85; }
      ${M} .sv-hm-legend .sv-hm-cell { width: 11px; min-height: 11px; aspect-ratio: auto; height: 11px; }

      ${M} .sv-alloc { display: flex; height: 18px; border-radius: 9px; border: 2px solid var(--sv-line); overflow: hidden; background: var(--sv-panel2); }
      ${M} .sv-alloc-seg { height: 100%; min-width: 0; transition: width 0.25s ease; }
      ${M} .sv-alloc-legend { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 7px; font-size: 11.8px; font-weight: 700; }
      ${M} .sv-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid var(--sv-line); margin-right: 4px; vertical-align: -1px; }

      ${M} .sv-week-row { display: grid; grid-template-columns: 82px minmax(0, 1fr) auto; align-items: center; gap: 8px; font-size: 11.8px; font-weight: 700; margin-bottom: 5px; }
      ${M} .sv-week-bar { height: 12px; border-radius: 7px; border: 1.8px solid var(--sv-line); background: var(--sv-panel2); overflow: hidden; }
      ${M} .sv-week-fill { height: 100%; background: linear-gradient(90deg, #86C64E, #4BB543); }
      ${M} .sv-week-fill.prev { background: linear-gradient(90deg, #B9AFA7, #968B83); }

      ${M} .sv-bingo-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; margin-top: 8px; }
      ${M} .sv-bingo-cell {
        padding: 9px 2px; min-height: 40px; border-radius: 8px; border: 2px solid var(--sv-line);
        background: var(--sv-bg); color: var(--sv-ink); font-size: 12px; font-weight: 800; cursor: pointer; text-align: center;
        box-shadow: 0 2px 0 var(--sv-line); text-shadow: none !important; white-space: nowrap;
      }
      ${M} .sv-bingo-cell:active { transform: translateY(2px); box-shadow: none; }
      ${M} .sv-bingo-cell.armed { background: #FFD447; color: #3D2621; animation: svPulse 0.6s ease-in-out infinite; }
      ${M} .sv-bingo-cell.done { background: #5FA83A; color: #FFFFFF; text-decoration: line-through; box-shadow: inset 0 2px 0 rgba(255,255,255,0.35); }

      /* === AUDIT LOG === */
      ${M} .sv-log-item {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 8px;
        padding: 7px 9px; margin-bottom: 5px; border-radius: 9px; border: 1.8px solid var(--sv-hair);
        background: var(--sv-panel2); font-size: 12px; min-width: 0;
      }
      ${M} .sv-log-main { min-width: 0; flex: 1; overflow-wrap: anywhere; }
      ${M} .sv-log-amt { font-weight: 900; white-space: nowrap; }
      ${M} .sv-log-amt.plus { color: var(--sv-good); }
      ${M} .sv-log-amt.minus { color: var(--sv-late); }
      ${M} .sv-log-amt.neutral { opacity: 0.75; }
      ${M} .sv-swear-row { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 5px; align-items: stretch; margin-bottom: 6px; }
      ${M} .sv-swear-row .sv-btn:first-child { justify-content: space-between; text-align: left; }

      /* === PIN LOCK OVERLAY === */
      ${M} .sv-pin-wrap { padding: 14px 8px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; }
      ${M} .sv-pin-dots { display: flex; gap: 10px; justify-content: center; }
      ${M} .sv-pin-dot { width: 16px; height: 16px; border-radius: 50%; border: 2.4px solid var(--sv-line); background: transparent; }
      ${M} .sv-pin-dot.filled { background: var(--sv-accent); }
      ${M} .sv-keypad { display: grid; grid-template-columns: repeat(3, 68px); gap: 8px; }
      ${M} .sv-key {
        height: 48px; border-radius: 10px; border: 2.2px solid var(--sv-line); background: var(--sv-card); color: var(--sv-ink);
        font-size: 19px; font-weight: 800; cursor: pointer; box-shadow: 0 3px 0 var(--sv-line); text-shadow: none !important;
      }
      ${M} .sv-key:active { transform: translateY(2px); box-shadow: none; }
      ${M} .sv-key:disabled { opacity: 0.4; cursor: not-allowed; }

      /* === SUB-MODAL (NẠP / RÚT 3 ẢI / FORM HŨ / BIÊN LAI) === */
      ${M} .sv-sub-backdrop {
        position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: rgba(24, 16, 14, 0.58); z-index: 30;
        display: flex; align-items: center; justify-content: center; padding: 10px; overscroll-behavior: contain;
      }
      ${M} .sv-sub-box {
        width: 100%; max-width: 440px; max-height: 100%; overflow-y: auto; -webkit-overflow-scrolling: touch;
        padding: 14px; border-radius: 14px; border: 2.6px solid var(--sv-line); background: var(--sv-bg); color: var(--sv-ink);
        box-shadow: 0 6px 0 var(--sv-line); display: flex; flex-direction: column; gap: 10px;
      }
      ${M} .sv-sub-box .sv-sec-head { flex-wrap: nowrap; align-items: flex-start; margin-bottom: 0; }
      ${M} .sv-sub-box .sv-sec-title { flex: 1 1 auto; }
      ${M} .sv-sub-box .sv-ico-btn { flex-shrink: 0; }
      ${M} .sv-chip {
        padding: 5px 9px; min-height: 28px; border-radius: 8px; border: 1.8px solid var(--sv-line); background: var(--sv-card); color: var(--sv-ink);
        font-size: 11.8px; font-weight: 700; cursor: pointer; text-shadow: none !important;
      }
      ${M} .sv-chip.active { background: var(--sv-accent); color: var(--sv-on-accent); }
      ${M} .sv-pain-box { font-size: 12px; font-weight: 800; padding: 7px 9px; border-radius: 8px; background: rgba(232, 74, 95, 0.13); color: var(--sv-pill-bad-fg); }

      /* Phiếu Thành Tích Retro */
      ${M} .sv-receipt {
        position: relative; font-family: 'Courier New', ui-monospace, monospace; background: #FFFDF6; color: #3D2621;
        border: 2.5px dashed #3D2621; border-radius: 8px; padding: 14px 12px; line-height: 1.65; font-size: 12.5px;
        background-image: repeating-linear-gradient(0deg, transparent 0 21px, rgba(61, 38, 33, 0.06) 21px 22px);
      }
      ${M} .sv-receipt .sv-rc-title { text-align: center; font-weight: 900; letter-spacing: 0.5px; }
      ${M} .sv-receipt .sv-rc-line { display: flex; justify-content: space-between; gap: 8px; }
      ${M} .sv-receipt .sv-rc-stamp { text-align: center; margin-top: 8px; font-weight: 900; color: #B8293D; border: 2px solid #B8293D; border-radius: 6px; padding: 3px 6px; transform: rotate(-3deg); }

      /* =====================================================================
         PIXEL THEO THEME (html.px-mode:not(.px-cozy)) — ăn biến --pxt-*
         ===================================================================== */
      html.px-mode:not(.px-cozy) ${M} .sv-shell {
        --sv-bg: var(--pxt-card, #FFFBF7);
        --sv-card: var(--pxt-card, #FFFFFF);
        --sv-panel2: var(--pxt-panel2, rgba(127,110,100,0.13));
        --sv-hair: var(--pxt-hair, rgba(127,110,100,0.38));
        --sv-ink: var(--pxt-ink, #3D2621);
        --sv-line: var(--pxt-line, #3D2621);
        --sv-accent: var(--pxt-accent, #FF9E44);
        --sv-on-accent: var(--pxt-on-accent, #FFFFFF);
        --sv-radius: 10px;
        --sv-btn-radius: 7px;
        --sv-font-title: 'VT323', monospace;
        --sv-font-body: 'Chakra Petch', 'Mali', sans-serif;
        border-width: 3px;
        box-shadow: 0 0 0 3px var(--pxt-sticker, #FFFFFF), 0 6px 0 3px var(--pxt-line, #3D2621);
      }
      html.px-mode:not(.px-cozy) ${M} .sv-head-title { font-size: 25px; letter-spacing: 0.5px; }
      html.px-mode:not(.px-cozy) ${M} .sv-sec-title { font-size: 21px; letter-spacing: 0.4px; line-height: 1.1; }
      html.px-mode:not(.px-cozy) ${M} .sv-cerb-stage { border-radius: 8px; background: var(--pxt-bg, #FFF9E6); }
      html.px-mode:not(.px-cozy) ${M} .sv-cerb-stage::after {
        content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 28%;
        background-image: ${SVG_DITHER}; background-size: 8px 8px;
        border-top: 2px solid var(--pxt-hair, rgba(0,0,0,0.2)); z-index: 0; pointer-events: none;
      }
      html.px-mode:not(.px-cozy) ${M} .sv-btn,
      html.px-mode:not(.px-cozy) ${M} .sv-tab,
      html.px-mode:not(.px-cozy) ${M} .sv-card,
      html.px-mode:not(.px-cozy) ${M} .sv-jar,
      html.px-mode:not(.px-cozy) ${M} .sv-cerb-card {
        border-radius: 8px;
        box-shadow: inset 0 2px 0 var(--pxt-hi, rgba(255,255,255,0.3)), inset 0 -2px 0 var(--pxt-lo, rgba(0,0,0,0.12)), 0 3px 0 var(--pxt-line, #3D2621);
      }
      html.px-mode:not(.px-cozy) ${M} .sv-jar { border-left-width: 7px; }
      html.px-mode:not(.px-cozy) ${M} .sv-hm-cell { border-radius: 1px; }
      html.px-mode:not(.px-cozy) ${M} .sv-prog-wrap,
      html.px-mode:not(.px-cozy) ${M} .sv-prog-fill,
      html.px-mode:not(.px-cozy) ${M} .sv-alloc,
      html.px-mode:not(.px-cozy) ${M} .sv-week-bar { border-radius: 2px; }

      /* =====================================================================
         COZY 16-BIT FOOD TRUCK PUP (html.px-mode.px-cozy)
         ===================================================================== */
      html.px-mode.px-cozy ${M} .sv-shell {
        --sv-bg: #FFE47A;
        --sv-card: #FFF9E6;
        --sv-panel2: #FFF2C6;
        --sv-hair: rgba(61, 38, 33, 0.3);
        --sv-ink: #3D2621;
        --sv-line: #3D2621;
        --sv-accent: #5FA83A;
        --sv-on-accent: #FFFFFF;
        --sv-late: #C92A3E;
        --sv-good: #2D7A1E;
        --sv-radius: 12px;
        --sv-btn-radius: 7px;
        --sv-font-title: 'VT323', monospace;
        --sv-font-body: 'Chakra Petch', 'Mali', sans-serif;
        background-color: #FFE47A;
        background-image: ${SVG_COZY_HONEY};
        background-size: 24px 24px;
        border: 3px solid #3D2621;
        box-shadow: 0 0 0 3px #FFFFFF, 0 6px 0 3px #3D2621;
      }
      html.px-mode.px-cozy ${M} .sv-head { background-color: #FF9E44; background-image: ${SVG_COZY_ORANGE}; background-size: 16px 16px; border-bottom: 3px solid #3D2621; }
      html.px-mode.px-cozy ${M} .sv-head-title { font-size: 26px; letter-spacing: 0.6px; color: #FFFFFF; text-shadow: 1px 1px 0 #3D2621; }
      html.px-mode.px-cozy ${M} .sv-sec-title { font-size: 21px; line-height: 1.1; }
      html.px-mode.px-cozy ${M} .sv-cerb-stage {
        border-radius: 8px; border: 2.5px solid #3D2621;
        background-image: ${SVG_VAULT_STAGE_PX}; background-size: cover; image-rendering: pixelated;
        box-shadow: inset 0 0 0 2px rgba(255,255,255,0.45), 0 0 0 2px #FFFFFF;
      }
      html.px-mode.px-cozy ${M} .sv-cerb-speech { background: #67D5B5; color: #1B4236; box-shadow: inset 0 2px 0 #A2F0D8, 0 0 0 1.5px #FFFFFF; }
      html.px-mode.px-cozy ${M} .sv-tab.active,
      html.px-mode.px-cozy ${M} .sv-btn.primary,
      html.px-mode.px-cozy ${M} .sv-btn.ok {
        background: #86C64E; color: #FFFFFF; text-shadow: 1px 1px 0 #3D2621 !important;
        box-shadow: inset 0 2.5px 0 #B5E673, inset 0 -2.5px 0 #5E9A32, 0 0 0 1.5px #FFFFFF, 0 3px 0 1.5px #3D2621;
      }
      html.px-mode.px-cozy ${M} .sv-btn.danger,
      html.px-mode.px-cozy ${M} .sv-btn.armed {
        background: #F25C54; color: #FFFFFF; text-shadow: 1px 1px 0 #3D2621 !important;
        box-shadow: inset 0 2.5px 0 #FF948C, inset 0 -2.5px 0 #C43730, 0 0 0 1.5px #FFFFFF, 0 3px 0 1.5px #3D2621;
      }
      html.px-mode.px-cozy ${M} .sv-btn.warn { background: #FFD447; color: #3D2621; box-shadow: inset 0 2.5px 0 #FFF0A0, inset 0 -2.5px 0 #D9A91E, 0 0 0 1.5px #FFFFFF, 0 3px 0 1.5px #3D2621; }
      html.px-mode.px-cozy ${M} .sv-card,
      html.px-mode.px-cozy ${M} .sv-jar,
      html.px-mode.px-cozy ${M} .sv-cerb-card,
      html.px-mode.px-cozy ${M} .sv-sub-box {
        border-radius: 10px;
        box-shadow: inset 0 2px 0 #FFFFFF, inset 0 -2px 0 #EEDDB8, 0 0 0 2px #FFFFFF, 0 4px 0 2px #3D2621;
      }
      html.px-mode.px-cozy ${M} .sv-hm-cell { border-radius: 1px; }
      html.px-mode.px-cozy ${M} .sv-prog-wrap,
      html.px-mode.px-cozy ${M} .sv-prog-fill,
      html.px-mode.px-cozy ${M} .sv-alloc,
      html.px-mode.px-cozy ${M} .sv-week-bar { border-radius: 2px; }

      /* Theme tối (Nét Vẽ Gốc & Pixel theo theme; Cozy luôn sáng) */
      html[data-pxt-scheme="dark"]:not(.px-cozy) ${M} .sv-shell,
      html[data-theme="electric-tundra"]:not(.px-cozy) ${M} .sv-shell,
      html[data-theme="ink-cream"]:not(.px-cozy) ${M} .sv-shell {
        --sv-late: #FF8795;
        --sv-good: #9BE368;
        --sv-pill-bad-bg: rgba(232, 74, 95, 0.22);
        --sv-pill-bad-fg: #FFB3BC;
        --sv-pill-ok-bg: rgba(134, 198, 78, 0.22);
        --sv-pill-ok-fg: #C4F09A;
        --sv-hair: rgba(200, 190, 180, 0.35);
        --sv-panel2: rgba(200, 190, 180, 0.12);
      }

      /* === ĐIỆN THOẠI NHỎ === */
      @media (max-width: 500px) {
        ${M} { padding: 6px; }
        ${M} .sv-shell { max-height: 96vh; max-height: 96dvh; }
        ${M} .sv-body { padding: 10px; gap: 10px; }
        ${M} .sv-cerb-card { grid-template-columns: minmax(0, 1fr); text-align: center; }
        ${M} .sv-cerb-stage { margin: 0 auto; width: 100%; max-width: 236px; height: 158px; }
        ${M} .sv-cerb-speech { justify-content: center; text-align: center; }
        html.px-mode:not(.px-cozy) ${M} .sv-head-title, html.px-mode.px-cozy ${M} .sv-head-title { font-size: 21px; }
        ${M} .sv-tabs { gap: 4px; padding: 6px; }
        ${M} .sv-tab { font-size: 10.8px; }
        ${M} .sv-grid-2 { grid-template-columns: minmax(0, 1fr); }
        ${M} .sv-week-row { grid-template-columns: 70px minmax(0, 1fr) auto; }
        ${M} .sv-heatmap { padding: 6px; gap: 2px; grid-template-columns: 16px repeat(12, minmax(0, 1fr)); }
        ${M} .sv-hm-col, ${M} .sv-hm-days { gap: 2px; }
        /* iOS Safari tự phóng to khi ô nhập < 16px */
        ${M} .sv-input, ${M} .sv-select, ${M} .sv-textarea { font-size: 16px; }
      }
      @media (max-width: 340px) {
        ${M} .sv-keypad { grid-template-columns: repeat(3, 60px); }
        ${M} .sv-grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (prefers-reduced-motion: reduce) {
        ${M} .sv-cerb-body, ${M} .sv-cerb-tail, ${M} .sv-cerb-head-c, ${M} .sv-cerb-head-l, ${M} .sv-cerb-head-r,
        ${M} .sv-float-fx, ${M} .sv-blink, ${M} .sv-btn.armed, ${M} .sv-bingo-cell.armed { animation: none !important; }
      }
    `;
    let style = document.getElementById('sv-vault-styles');
    if (!style) {
      style = document.createElement('style');
      style.id = 'sv-vault-styles';
      document.head.appendChild(style);
    }
    style.textContent = css;
  }

  /* ==========================================================================
     PHẦN 5: NGHIỆP VỤ TIẾT KIỆM, THƯỞNG XU CHỐNG GIAN LẬN & ÁN PHẠT THIẾT QUÂN LUẬT
     ========================================================================== */
  function findJar(id) {
    for (let i = 0; i < data.jars.length; i++) if (data.jars[i].id === id) return data.jars[i];
    return null;
  }

  /* Đảm bảo hũ đích của Swear Jar / Bingo luôn tồn tại, bỏ lệnh chờ của hũ đã biến mất */
  function ensureTargets() {
    const ids = {};
    data.jars.forEach(function (j) { ids[j.id] = true; });
    const first = data.jars[0] ? data.jars[0].id : '';
    if (!ids[data.swearTargetJarId]) data.swearTargetJarId = first;
    if (!ids[data.bingo.targetJarId]) data.bingo.targetJarId = first;
    data.pendingWithdraws = data.pendingWithdraws.filter(function (p) { return ids[p.jarId]; });
  }

  function awardInkDayCoinsIfEligible() {
    const disc = data.discipline;
    const today = todayStr(0);
    const quota = Math.max(0, Number(disc.dailyQuota) || 0);
    const depToday = getTodayDeposited(); // nạp RÒNG, không tính tiền phạt

    if (quota > 0 && depToday >= quota) {
      if (disc.lastQuotaMetDate !== today) {
        const yest = todayStr(-1);
        disc.streak = (disc.lastQuotaMetDate === yest) ? (disc.streak || 0) + 1 : 1;
        if (disc.streak > (disc.bestStreak || 0)) disc.bestStreak = disc.streak;
        disc.lastQuotaMetDate = today;
      }

      if (disc.rewardCoinsEnabled && disc.lastCoinRewardDate !== today) {
        disc.lastCoinRewardDate = today;
        try {
          const st = getAppState();
          if (st) {
            if (typeof st.coins === 'number') st.coins += 15;
            if (typeof st.xp === 'number') st.xp += 10;
            callAppHook('renderStatsAndTheme');
            callAppHook('renderBunnyMascot', 'happy');
          }
        } catch (_) {}
        toast('🎉 Đạt định mức hôm nay! Thưởng +15 Xu & +10 XP InkDay!');
      }
    }
  }

  /* opts.batch = true: không phát phản ứng / không lưu (dùng cho Auto-Split, lưu 1 lần ở cuối) */
  function depositToJar(jarId, amount, note, type, opts) {
    opts = opts || {};
    const amt = Math.round(Number(amount) || 0);
    if (amt <= 0) { toast('⚠️ Nhập số tiền lớn hơn 0 nha!'); return false; }
    if (amt > 10000000000) { toast('⚠️ Số tiền quá lớn, kiểm tra lại giúp mình nhé!'); return false; }
    const jar = findJar(jarId);
    if (!jar) return false;
    const logType = (type === 'penalty' || type === 'bingo') ? type : 'deposit';

    const quota = Math.max(0, Number(data.discipline.dailyQuota) || 0);
    const depBefore = getTodayDeposited();
    const prevPct = Math.floor((jar.balance / Math.max(1, jar.target)) * 100);
    jar.balance = Math.max(0, (Number(jar.balance) || 0) + amt);
    const nextPct = Math.floor((jar.balance / Math.max(1, jar.target)) * 100);

    // Nợ bù CHỈ được trả bằng phần nạp VƯỢT định mức còn thiếu của hôm nay (không "ăn đôi" 1 khoản nạp),
    // và tiền tự phạt không dùng để trả nợ.
    if (logType !== 'penalty' && (Number(data.discipline.debtCarry) || 0) > 0) {
      const needToday = Math.max(0, quota - depBefore);
      const surplus = Math.max(0, amt - needToday);
      const pay = Math.min(data.discipline.debtCarry, surplus);
      data.discipline.debtCarry = Math.max(0, data.discipline.debtCarry - pay);
    }

    data.logs.unshift({
      id: uid('log'),
      ts: Date.now(),
      date: todayStr(0),
      type: logType,
      jarId: jar.id,
      jarName: jar.name,
      amount: amt,
      note: note || 'Bỏ ống tiết kiệm',
      locked: false,
      virtual: false
    });
    pruneLogsInPlace(data.logs);

    // Kiểm tra cột mốc 25 / 50 / 75 / 100
    [25, 50, 75, 100].forEach(function (ms) {
      if (prevPct < ms && nextPct >= ms && (!jar.milestonesClaimed || jar.milestonesClaimed.indexOf(ms) === -1)) {
        if (!jar.milestonesClaimed) jar.milestonesClaimed = [];
        jar.milestonesClaimed.push(ms);
        if (!opts.batch) toast(ms >= 100 ? '🎯 Hũ "' + jar.name + '" đã ĐỦ 100%! Bấm "🏆 Tất toán" để lưu chiến tích.' : '🏆 Hũ "' + jar.name + '" vừa chạm cột mốc ' + ms + '%!');
      }
    });

    awardInkDayCoinsIfEligible();
    if (!opts.batch) {
      setCerberusReaction('happy', 'Gâu gâu ★ Đã khóa chặt +' + fmtMoney(amt, true) + ' vào ' + jar.name + '! Đỉnh lắm sếp ơi!', 4500);
      playSfx('check');
      saveData();
    }
    return true;
  }

  function validateStrictReason(reason) {
    const clean = String(reason || '').trim();
    if (clean.length < 30) return 'Lý do quá ngắn (' + clean.length + '/30 ký tự). Phải giải trình đàng hoàng tối thiểu 30 ký tự!';
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length < 5 || words.filter(function (w) { return w.length >= 2; }).length < 4) return 'Gõ ít nhất 5 từ đàng hoàng nha, cấm gõ spam cho qua!';
    const uniqChars = new Set(clean.toLowerCase().replace(/\s+/g, '').split('')).size;
    if (uniqChars < 7) return 'Phát hiện gõ lặp ký tự chống đối! Cerberus không duyệt đâu nha!';
    return '';
  }

  function getPendingSumForJar(jarId) {
    return data.pendingWithdraws.reduce(function (s, p) { return s + (p.jarId === jarId ? p.amount : 0); }, 0);
  }

  function requestOrExecuteWithdraw(jarId, amount, reason) {
    const amt = Math.round(Number(amount) || 0);
    const jar = findJar(jarId);
    if (!jar) return false;
    if (amt <= 0 || amt > jar.balance) {
      toast('⚠️ Số tiền rút không hợp lệ (hũ hiện có ' + fmtMoney(jar.balance, true) + ').');
      return false;
    }
    if (amt < 1000 && amt !== jar.balance) { toast('⚠️ Số tiền rút tối thiểu 1.000đ.'); return false; }

    const strict = jar.tier === 'vault' && !isJarGoalReached(jar);

    if (strict) {
      const err = validateStrictReason(reason);
      if (err) { toast('🚫 ' + err); playSfx('poke'); return false; }
      const pendingCount = data.pendingWithdraws.filter(function (p) { return p.jarId === jar.id; }).length;
      if (pendingCount >= 3) { toast('🚫 Hũ này đã có 3 lệnh chờ phá két. Xử lý (hủy / chờ hết 24h) trước đã!'); return false; }
      if (amt + getPendingSumForJar(jar.id) > jar.balance) {
        toast('🚫 Tổng các lệnh chờ vượt số dư hũ. Hãy hủy bớt lệnh cũ hoặc giảm số tiền.');
        return false;
      }

      const now = Date.now();
      data.pendingWithdraws.unshift({
        id: uid('pw'),
        jarId: jar.id,
        jarName: jar.name,
        amount: amt,
        reason: String(reason).trim().slice(0, 600),
        createdAt: now,
        unlockAt: now + 24 * 3600 * 1000
      });
      setCerberusReaction('furious', 'Grrrr!! 💢 Đã lập Lệnh Chờ Phá Két 24 giờ! Ngủ một đêm cho tỉnh táo rồi quay lại bấm HỦY đi nha!', 6000);
      playSfx('boss');
      saveData();
      toast('⏳ Đã tạo lệnh chờ làm nguội 24 giờ! Chưa trừ tiền ngay.');
      return true;
    }

    // Dự phòng / Tự thưởng / Khóa két đã đạt đích -> rút ngay nhưng vẫn khóa Audit Log
    const cleanReason = String(reason || '').trim();
    if (cleanReason.length < 6) {
      toast('⚠️ Nhập rõ lý do rút (ít nhất 6 ký tự) để lưu Nhật ký kiểm toán!');
      return false;
    }

    jar.balance = Math.max(0, jar.balance - amt);
    data.logs.unshift({
      id: uid('log'),
      ts: Date.now(),
      date: todayStr(0),
      type: 'withdraw',
      jarId: jar.id,
      jarName: jar.name,
      amount: -amt,
      note: '[' + TIER_META[jar.tier].label + '] ' + cleanReason.slice(0, 300),
      locked: true,
      virtual: false
    });
    setCerberusReaction('alert', 'Đã xuất ' + fmtMoney(amt, true) + ' từ ' + jar.name + '. Tụi tui đã ghi sổ kiểm toán không thể xóa rồi nha!', 4500);
    playSfx('tap');
    saveData();
    return true;
  }

  function finalizePendingWithdraw(pwId) {
    const idx = data.pendingWithdraws.findIndex(function (x) { return x.id === pwId; });
    if (idx < 0) return;
    const pw = data.pendingWithdraws[idx];
    if (Date.now() < pw.unlockAt) {
      toast('⏳ Chưa hết 24 giờ làm nguội đâu! Cerberus không mở khóa sớm!');
      return;
    }
    const jar = findJar(pw.jarId);
    const cutAmt = jar ? Math.min(jar.balance, pw.amount) : 0;
    data.pendingWithdraws.splice(idx, 1);

    if (!jar || cutAmt <= 0) {
      saveData();
      toast('ℹ️ Hũ không còn đủ tiền cho lệnh này, đã xóa lệnh chờ.');
      renderModal();
      return;
    }

    jar.balance = Math.max(0, jar.balance - cutAmt);
    // Nếu trong lúc chờ hũ đã chạm đích / hết hạn thì rút bình thường, không phạt
    const penalized = !(jar.balance + cutAmt >= jar.target || (jar.deadline && todayStr(0) >= jar.deadline));

    if (penalized) {
      // Án phạt Thiết Quân Luật: Reset Streak + Trừ 30 Xu + Furious 24h + Linh vật chính dỗi
      data.discipline.streak = 0;
      data.discipline.furiousUntil = Date.now() + 24 * 3600 * 1000;
      data.stats.brokenVaultCount = (data.stats.brokenVaultCount || 0) + 1;
      try {
        const st = getAppState();
        if (st) {
          if (typeof st.coins === 'number') st.coins = Math.max(0, st.coins - 30);
          callAppHook('renderStatsAndTheme');
          callAppHook('renderBunnyMascot', 'sulk');
        }
      } catch (_) {}
    }

    data.logs.unshift({
      id: uid('log'),
      ts: Date.now(),
      date: todayStr(0),
      type: 'withdraw',
      jarId: pw.jarId,
      jarName: pw.jarName,
      amount: -cutAmt,
      note: (penalized ? '[PHÁ KÉT NON - ÁN PHẠT -30 XU & RESET STREAK] ' : '[Đã đạt đích - rút không phạt] ') + pw.reason,
      locked: true,
      virtual: false
    });

    if (penalized) {
      setCerberusReaction('furious', 'Bồ thực sự đập két non rồi... 💢 Reset chuỗi, trừ 30 Xu, cả 3 đứa tui dỗi bồ tròn 24 giờ!', 7000);
      playSfx('boss');
    } else {
      setCerberusReaction('alert', 'Hũ đã về đích trong lúc chờ nên được rút không phạt. Đã ghi sổ kiểm toán!', 5000);
      playSfx('tap');
    }
    saveData();
    renderModal();
  }

  function cancelPendingWithdraw(pwId) {
    const idx = data.pendingWithdraws.findIndex(function (x) { return x.id === pwId; });
    if (idx < 0) return;
    const pw = data.pendingWithdraws[idx];
    data.pendingWithdraws.splice(idx, 1);
    data.stats.escapedSpendTotal = (data.stats.escapedSpendTotal || 0) + pw.amount;
    data.stats.escapedCount = (data.stats.escapedCount || 0) + 1;
    data.logs.unshift({
      id: uid('log'),
      ts: Date.now(),
      date: todayStr(0),
      type: 'jail_saved',
      jarId: pw.jarId,
      jarName: pw.jarName,
      amount: pw.amount,
      note: 'Quay đầu là bờ! Đã hủy lệnh phá két non (' + fmtMoney(pw.amount, true) + ') — số dư hũ không đổi',
      locked: false,
      virtual: true
    });
    setCerberusReaction('happy', 'QUÁ ĐỈNH!! Đã giữ lại được ' + fmtMoney(pw.amount, true) + '! 3 đứa tụi tui mừng rớt nước mắt luôn!', 5000);
    playSfx('check');
    saveData();
    toast('🛡️ Đã hủy lệnh phá két! Cộng vào Quỹ Thoát Tiêu Hoang!');
    renderModal();
  }

  function settleCompletedJar(jarId) {
    const idx = data.jars.findIndex(function (j) { return j.id === jarId; });
    if (idx < 0) return;
    const jar = data.jars[idx];
    if (jar.balance < jar.target) { toast('⚠️ Hũ này chưa chạm 100% mục tiêu!'); return; }
    const daysTaken = Math.max(1, daysBetween(jar.createdAt || todayStr(0), todayStr(0)));
    data.trophies.unshift({
      id: uid('tr'),
      name: jar.name,
      icon: jar.icon,
      tier: jar.tier,
      target: jar.target,
      finalBalance: jar.balance,
      createdAt: jar.createdAt || todayStr(0),
      completedAt: todayStr(0),
      daysTaken: daysTaken
    });
    data.logs.unshift({
      id: uid('log'),
      ts: Date.now(),
      date: todayStr(0),
      type: 'complete',
      jarId: jar.id,
      jarName: jar.name,
      amount: jar.balance,
      note: '🏆 Tất toán chính thức mục tiêu sau ' + daysTaken + ' ngày!',
      locked: true,
      virtual: true
    });
    if (data.jars.length > 1) {
      const wasPinned = !!jar.pinned;
      data.jars.splice(idx, 1);
      if (wasPinned && data.jars[0]) data.jars[0].pinned = true;
    } else {
      jar.balance = 0;
      jar.milestonesClaimed = [];
      jar.createdAt = todayStr(0);
    }
    data.pendingWithdraws = data.pendingWithdraws.filter(function (p) { return data.jars.some(function (j) { return j.id === p.jarId; }); });
    ensureTargets();
    setCerberusReaction('happy', 'CHÚC MỪNG TẤT TOÁN THÀNH CÔNG!! 🏆 Đã đóng khung cất vào Tủ Chiến Tích rồi nha!', 6000);
    playSfx('boss');
    saveData();
    toast('🏆 Đã cất chiến tích "' + jar.name + '" vào Tab Thống Kê!');
    renderModal();
  }

  /* Lưu form Tạo/Sửa hũ — Hũ Khóa Két chưa về đích KHÔNG được hạ mục tiêu / rút ngắn hạn / đổi tầng để né 3 ải */
  function saveJarForm(p) {
    const editing = p.jarId ? findJar(p.jarId) : null;
    const name = String(p.name || '').trim().slice(0, 60);
    const target = Math.round(Number(p.target) || 0);
    const icon = String(p.icon || '🎯').trim().slice(0, 8) || '🎯';
    const tier = TIER_META[p.tier] ? p.tier : 'vault';
    const deadline = isDateStr(p.deadline) ? p.deadline : '';

    if (!name) { toast('⚠️ Nhập tên mục tiêu cho hũ nha!'); return false; }
    if (target < 10000) { toast('⚠️ Số tiền đích tối thiểu 10.000đ.'); return false; }
    if (p.deadline && !deadline) { toast('⚠️ Ngày đích không hợp lệ.'); return false; }
    const oldDeadline = editing ? editing.deadline : '';
    if (deadline && deadline !== oldDeadline && deadline < todayStr(0)) {
      toast('⚠️ Ngày đích phải từ hôm nay trở đi.');
      return false;
    }

    if (editing) {
      const locked = editing.tier === 'vault' && editing.balance > 0 && !isJarGoalReached(editing);
      if (locked) {
        if (tier !== 'vault') { toast('🔒 Hũ Khóa Két đang giữ tiền, chưa về đích: không thể đổi sang tầng khác!'); return false; }
        if (target < editing.target) { toast('🔒 Không được hạ mục tiêu của Hũ Khóa Két xuống thấp hơn ' + fmtMoney(editing.target, true) + '!'); return false; }
        if (oldDeadline && (!deadline || deadline < oldDeadline)) { toast('🔒 Chỉ được dời hạn đích muộn hơn, không được rút ngắn hay bỏ hạn!'); return false; }
      }
      editing.icon = icon;
      editing.tier = tier;
      editing.name = name;
      editing.target = target;
      editing.deadline = deadline;
      // đổi mục tiêu -> tính lại các cột mốc đã nhận cho khớp
      const pct = Math.floor((editing.balance / Math.max(1, editing.target)) * 100);
      editing.milestonesClaimed = (editing.milestonesClaimed || []).filter(function (m) { return m <= pct; });
    } else {
      if (data.jars.length >= 12) { toast('⚠️ Tối đa 12 hũ để Cerberus còn canh nổi nha!'); return false; }
      data.jars.push({
        id: uid('jar'),
        name: name,
        icon: icon,
        tier: tier,
        target: target,
        balance: 0,
        deadline: deadline,
        createdAt: todayStr(0),
        pinned: false,
        milestonesClaimed: []
      });
    }
    return true;
  }

  function deleteEmptyJar(jarId) {
    const idx = data.jars.findIndex(function (x) { return x.id === jarId; });
    if (idx < 0) return false;
    const jar = data.jars[idx];
    if (jar.balance !== 0 || data.jars.length <= 1) return false;
    const wasPinned = !!jar.pinned;
    data.jars.splice(idx, 1);
    if (wasPinned && data.jars[0]) data.jars[0].pinned = true;
    ensureTargets();
    return true;
  }

  /* Bút toán điều chỉnh: trừ bớt ở Hũ Khóa Két chỉ được dùng để SỬA khoản nạp nhầm trong 24h gần nhất */
  function applyAdjustment(jarId, sign, amount, note) {
    const jar = findJar(jarId);
    const amt = Math.round(Number(amount) || 0);
    const cleanNote = String(note || '').trim();
    if (!jar || amt < 1000 || cleanNote.length < 4) { toast('⚠️ Nhập đủ số tiền (≥ 1.000đ) và lý do điều chỉnh!'); return false; }
    if (sign < 0) {
      if (amt > jar.balance) { toast('⚠️ Số trừ lớn hơn số dư hũ hiện có.'); return false; }
      if (jar.tier === 'vault' && !isJarGoalReached(jar)) {
        const since = Date.now() - 24 * 3600 * 1000;
        let recentDep = 0, recentAdjMinus = 0;
        data.logs.forEach(function (l) {
          if (l.jarId !== jar.id || (l.ts || 0) < since) return;
          if (l.type === 'deposit' || l.type === 'bingo') recentDep += l.amount;
          if (l.type === 'adjust' && l.amount < 0) recentAdjMinus += -l.amount;
        });
        if (amt > recentDep - recentAdjMinus) {
          toast('🔒 Hũ Khóa Két chỉ cho TRỪ để sửa khoản nạp nhầm trong 24h qua (tối đa ' + fmtMoney(Math.max(0, recentDep - recentAdjMinus), true) + '). Muốn rút tiền hãy dùng "Đập két (3 ải)".');
          return false;
        }
      }
    }
    const before = jar.balance;
    jar.balance = Math.max(0, jar.balance + sign * amt);
    const real = jar.balance - before; // ghi đúng số thực sự thay đổi
    data.logs.unshift({
      id: uid('log'),
      ts: Date.now(),
      date: todayStr(0),
      type: 'adjust',
      jarId: jar.id,
      jarName: jar.name,
      amount: real,
      note: '[Điều chỉnh] ' + cleanNote.slice(0, 300),
      locked: true,
      virtual: false
    });
    return true;
  }

  function applyAutoSplit(totalAmt, pv, pe, pr) {
    const findByTier = function (t) {
      return data.jars.find(function (j) { return j.tier === t && j.pinned; }) ||
             data.jars.find(function (j) { return j.tier === t; }) ||
             null;
    };
    const parts = [
      { tier: 'vault', pct: pv, label: 'Khóa Két' },
      { tier: 'emergency', pct: pe, label: 'Dự Phòng' },
      { tier: 'reward', pct: pr, label: 'Tự Thưởng' }
    ];
    // tầng nào chưa có hũ thì gộp phần đó vào hũ đầu tiên (không làm mất tiền)
    const fallback = data.jars[0];
    let allocated = 0;
    const plan = parts.map(function (pt, i) {
      let amt = i === 2 ? (totalAmt - allocated) : Math.round(totalAmt * pt.pct / 100);
      allocated += amt;
      return { jar: findByTier(pt.tier) || fallback, amt: amt, pct: pt.pct };
    });
    data.discipline.splitVault = pv;
    data.discipline.splitEmergency = pe;
    data.discipline.splitReward = pr;
    let ok = false;
    plan.forEach(function (pl) {
      if (pl.amt > 0 && pl.jar) {
        if (depositToJar(pl.jar.id, pl.amt, 'Auto-Split ' + pl.pct + '%', 'deposit', { batch: true })) ok = true;
      }
    });
    if (ok) {
      setCerberusReaction('happy', 'Chia xong ' + fmtMoney(totalAmt, true) + ' vào 3 tầng quỹ gọn gàng! Gâu gâu ★', 4500);
      playSfx('check');
    }
    saveData();
    return ok;
  }

  /* ---- PIN 4 số: muối + khóa tạm khi nhập sai nhiều lần (là khóa giao diện, không phải mã hóa dữ liệu) ---- */
  function verifyPin(pin) {
    const s = data.security;
    if (!s.pinHash) return true;
    return s.pinSalt ? hashPinSalted(pin, s.pinSalt) === s.pinHash : hashPinLegacy(pin) === s.pinHash;
  }

  function setNewPin(pin) {
    const s = data.security;
    s.pinSalt = sanitizeId(uid('salt'));
    s.pinHash = hashPinSalted(pin, s.pinSalt);
    s.pinFailCount = 0;
    s.pinLockedUntil = 0;
  }

  function pinLockRemainingMs() {
    return Math.max(0, (Number(data.security.pinLockedUntil) || 0) - Date.now());
  }

  function pressPinKey(k) {
    if (pinLockRemainingMs() > 0) return;
    if (k === 'C') { pinBuffer = ''; pinErrorMsg = ''; return; }
    if (k === '⌫') { pinBuffer = pinBuffer.slice(0, -1); pinErrorMsg = ''; return; }
    if (!/^\d$/.test(k) || pinBuffer.length >= 4) return;
    pinBuffer += k;
    if (pinBuffer.length < 4) return;

    const entered = pinBuffer;
    pinBuffer = '';
    if (verifyPin(entered)) {
      pinUnlocked = true;
      pinErrorMsg = '';
      data.security.pinFailCount = 0;
      data.security.pinLockedUntil = 0;
      if (!data.security.pinSalt) setNewPin(entered); // nâng cấp PIN cũ lên bản có muối
      saveData(true);
      playSfx('check');
    } else {
      data.security.pinFailCount = (data.security.pinFailCount || 0) + 1;
      if (data.security.pinFailCount >= PIN_MAX_FAILS) {
        data.security.pinFailCount = 0;
        data.security.pinLockedUntil = Date.now() + PIN_LOCK_MS;
        pinErrorMsg = 'Sai ' + PIN_MAX_FAILS + ' lần! Cerberus khóa bàn phím ' + (PIN_LOCK_MS / 1000) + ' giây!';
      } else {
        pinErrorMsg = 'Sai mã PIN! Còn ' + (PIN_MAX_FAILS - data.security.pinFailCount) + ' lần thử. Cerberus gầm gừ!';
      }
      saveData(true);
      playSfx('poke');
    }
  }

  /* ---- Nhà giam & Swear Jar ---- */
  function addJailItem(name, price, note) {
    const cleanName = String(name || '').trim().slice(0, 80);
    const p = Math.round(Number(price) || 0);
    if (!cleanName || p < 1000) { toast('⚠️ Nhập tên món và giá hợp lệ nha!'); return false; }
    if (data.jailItems.filter(function (x) { return x.status === 'jailed'; }).length >= 30) {
      toast('⚠️ Nhà giam đã đầy 30 món! Giải quyết bớt rồi hẵng giam thêm.');
      return false;
    }
    const hrs = getJailDurationHours(p);
    const now = Date.now();
    data.jailItems.unshift({
      id: uid('jail'),
      name: cleanName,
      price: p,
      note: String(note || '').trim().slice(0, 160),
      createdAt: now,
      unlockAt: now + hrs * 3600 * 1000,
      status: 'jailed',
      resolvedAt: 0
    });
    if (data.jailItems.length > 120) data.jailItems.length = 120;
    setCerberusReaction('alert', 'Đã tống "' + cleanName + '" vào Nhà Giam ' + hrs + ' giờ! Tụi tui canh cửa, cấm lẻn ra chốt đơn!', 4800);
    playSfx('poke');
    saveData();
    toast('⛓️ Đã giam "' + cleanName + '" trong ' + hrs + ' giờ!');
    return true;
  }

  function applySwear(ruleId) {
    const rule = data.swearRules.find(function (r) { return r.id === ruleId; });
    if (!rule) return;
    const now = Date.now();
    if ((swearCooldown[ruleId] || 0) > now) return; // chống bấm đúp
    swearCooldown[ruleId] = now + 800;
    const targetJar = findJar(data.swearTargetJarId) || data.jars[0];
    if (!targetJar) return;
    if (depositToJar(targetJar.id, rule.amount, '⚖️ Tự phạt tội: ' + rule.label, 'penalty', { batch: true })) {
      data.stats.penaltyCount = (data.stats.penaltyCount || 0) + 1;
      data.stats.penaltyTotal = (data.stats.penaltyTotal || 0) + rule.amount;
      setCerberusReaction('alert', 'Đã thu tiền phạt ' + fmtMoney(rule.amount, true) + ' tội "' + rule.label + '"! Lần sau nhớ sửa nha!', 4500);
      playSfx('check');
      saveData();
    }
  }

  /* ---- Xuất / Nhập ---- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext !== false) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (_) {
      return false;
    }
  }

  function buildExportJson() {
    // File sao lưu KHÔNG chứa mã PIN / muối PIN
    const copy = JSON.parse(JSON.stringify(data));
    copy.security = { privacyMode: !!data.security.privacyMode, autoHide: !!data.security.autoHide };
    copy.exportedAt = new Date().toISOString();
    copy.app = 'inkday-vault';
    return JSON.stringify(copy, null, 2);
  }

  function csvCell(s) {
    let v = String(s == null ? '' : s);
    // chặn CSV/Excel formula injection
    if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
    return '"' + v.replace(/"/g, '""') + '"';
  }

  function downloadTextFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 2000);
  }

  function exportJsonBackup() {
    downloadTextFile('inkday-vault-backup-' + todayStr(0) + '.json', buildExportJson(), 'application/json;charset=utf-8');
    toast('📤 Đã tải file sao lưu JSON! (không chứa mã PIN)');
  }

  function exportCsvLogs() {
    const rows = [['Ngay', 'ThoiGian', 'Loai', 'HuTien', 'SoTien_VND', 'DoiSoDu', 'GhiChu']];
    data.logs.forEach(function (l) {
      rows.push([
        csvCell(l.date || ''),
        csvCell(new Date(l.ts || Date.now()).toLocaleString('vi-VN')),
        csvCell(l.type || ''),
        csvCell(l.jarName || ''),
        String(Math.round(Number(l.amount) || 0)),
        l.virtual ? 'khong' : 'co',
        csvCell(l.note || '')
      ]);
    });
    const csv = '\uFEFF' + rows.map(function (r) { return r.join(','); }).join('\r\n');
    downloadTextFile('inkday-vault-logs-' + todayStr(0) + '.csv', csv, 'text/csv;charset=utf-8');
    toast('📊 Đã xuất file CSV mở trực tiếp bằng Excel!');
  }

  function prepareImport(file) {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { toast('⚠️ File quá lớn (>3MB), không phải file sao lưu Két Sắt InkDay!'); return; }
    const reader = new FileReader();
    reader.onerror = function () { toast('⚠️ Không đọc được file, thử lại nhé!'); };
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.jars) || !parsed.jars.length) throw new Error('Invalid');
        const norm = normalizeData(parsed);
        subModal = { type: 'confirmImport', parsed: norm };
        renderModal();
      } catch (_) {
        toast('⚠️ File JSON không đúng định dạng Két Sắt InkDay!');
      }
    };
    reader.readAsText(file);
  }

  function commitImport(norm) {
    try { localStorage.setItem(PREV_KEY, JSON.stringify(data)); } catch (_) {}
    norm.security = data.security; // giữ PIN & cài đặt bảo mật của thiết bị này
    data = norm;
    ensureTargets();
    reconcileDebtAndStreak();
    saveData();
  }

  function undoLastImport() {
    let prev = null;
    try { prev = JSON.parse(localStorage.getItem(PREV_KEY) || 'null'); } catch (_) {}
    if (!prev) { toast('ℹ️ Không có bản sao lưu nào để hoàn tác.'); return false; }
    const keepSec = data.security;
    data = normalizeData(prev);
    data.security = keepSec;
    ensureTargets();
    saveData();
    try { localStorage.removeItem(PREV_KEY); } catch (_) {}
    return true;
  }

  function hasPrevBackup() {
    try { return !!localStorage.getItem(PREV_KEY); } catch (_) { return false; }
  }

  /* ==========================================================================
     PHẦN 6: DỰNG GIAO DIỆN 4 TAB + SUB-MODAL + PIN LOCK
     (mọi nút dùng data-act + ủy quyền sự kiện ở Phần 7 — không bind trùng khi render lại)
     ========================================================================== */
  const MOOD_LABELS = {
    guard: '🛡️ ĐANG CANH ME',
    happy: '✨ CẢ 3 ĐỀU VUI',
    alert: '⚠️ CẢNH BÁO',
    furious: '💢 ĐANG NỔI ĐÓA'
  };

  function cerberusSig() {
    const mood = getCerberusMood();
    return mood + '|' + getCerberusSpeech(mood) + '|' + (isPrivate() ? 1 : 0);
  }

  function buildCerberusSectionHtml() {
    const mood = getCerberusMood();
    const totalBal = getTotalBalance();
    const debt = getTotalDebtNow();
    const todayDep = getTodayDeposited();
    const quota = Number(data.discipline.dailyQuota) || 0;
    const quotaPct = quota > 0 ? Math.min(100, Math.round((todayDep / quota) * 100)) : 0;
    const jailedCount = data.jailItems.filter(function (x) { return x.status === 'jailed'; }).length;

    return (
      '<div class="sv-cerb-card" id="svCerbCard">' +
        '<div class="sv-cerb-stage" id="svCerbStage" data-act="cerb" role="button" tabindex="0" aria-label="Chạm vào 3 bé Cerberus canh két" title="Chạm vào 3 bé Cerberus canh két">' +
          '<span class="sv-cerb-mood-badge ' + mood + '">' + MOOD_LABELS[mood] + '</span>' +
          '<div class="sv-cerb-sketch-wrap">' + buildCerberusSketchSvg(mood) + '</div>' +
          '<div class="sv-cerb-pixel-wrap" id="svCerbPixelHost">' + buildCerberusPixelSvg(mood, cerbFrame) + '</div>' +
        '</div>' +
        '<div class="sv-cerb-info">' +
          '<div class="sv-cerb-speech" id="svCerbSpeech" aria-live="polite">' + esc(getCerberusSpeech(mood)) + '</div>' +
          (quota > 0
            ? '<div class="sv-quota" title="Tiến độ định mức hôm nay"><div class="sv-quota-bar"><div class="sv-quota-fill" style="width:' + quotaPct + '%;"></div></div><span>' + esc(fmtShort(todayDep)) + '/' + esc(fmtShort(quota, true)) + '</span></div>'
            : '') +
          '<div class="sv-kpi-strip">' +
            '<div class="sv-kpi-pill">💰 Tổng Két Sắt<strong>' + esc(fmtMoney(totalBal)) + '</strong></div>' +
            '<div class="sv-kpi-pill ' + (todayDep >= quota && quota > 0 ? 'good-ok' : '') + '">🔥 Chuỗi &amp; Hôm Nay<strong>' + (data.discipline.streak || 0) + ' ngày · ' + esc(fmtShort(todayDep)) + '</strong></div>' +
            '<div class="sv-kpi-pill ' + (debt > 0 ? 'debt-alert' : '') + '">' + (debt > 0 ? '🚨 Nợ Bù Cần Trả' : '🛡️ Thoát Tiêu Hoang') + '<strong>' + esc(debt > 0 ? fmtMoney(debt) : fmtMoney(data.stats.escapedSpendTotal || 0)) + '</strong></div>' +
            '<div class="sv-kpi-pill">⛓️ Giam / Phạt<strong>' + jailedCount + ' món · ' + (data.stats.penaltyCount || 0) + ' tội</strong></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* --- TAB 1: HŨ TIỀN --- */
  function buildTabJarsHtml() {
    const sortedJars = data.jars.slice().sort(function (a, b) {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      const order = { vault: 0, emergency: 1, reward: 2 };
      return (order[a.tier] || 0) - (order[b.tier] || 0);
    });

    let pendingHtml = '';
    if (data.pendingWithdraws.length > 0) {
      pendingHtml =
        '<div class="sv-card danger-zone">' +
          '<div class="sv-sec-head"><h4 class="sv-sec-title">⏳ LỆNH CHỜ PHÁ KÉT (LÀM NGUỘI 24H)</h4></div>' +
          data.pendingWithdraws.map(function (pw) {
            const left = pw.unlockAt - Date.now();
            const ready = left <= 0;
            return (
              '<div class="sv-pending-item">' +
                '<div class="sv-row between">' +
                  '<strong>' + esc(pw.jarName) + ' · ' + esc(fmtMoney(pw.amount)) + '</strong>' +
                  '<span class="sv-countdown" data-unlock="' + pw.unlockAt + '" data-unlocked="' + (ready ? '1' : '0') + '" data-prefix="" style="color:#E84A5F;">' + (ready ? '🔓 ĐÃ HẾT 24H' : '⏳ ' + fmtDuration(left)) + '</span>' +
                '</div>' +
                '<div style="font-size:11.8px;opacity:0.88;overflow-wrap:anywhere;">Bản khai: "' + esc(pw.reason) + '"</div>' +
                '<div class="sv-row">' +
                  '<button type="button" class="sv-btn ok sv-btn-sm" data-act="cancelPw" data-id="' + esc(pw.id) + '">🛡️ Hủy lệnh (Quay đầu là bờ!)</button>' +
                  '<button type="button" class="sv-btn danger sv-btn-sm" data-act="execPw" data-id="' + esc(pw.id) + '" ' + (ready ? '' : 'disabled') + '>⚠️ Phá két &amp; chịu phạt</button>' +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>';
    }

    const jarsHtml = sortedJars.map(function (jar) {
      const tier = TIER_META[jar.tier] || TIER_META.vault;
      const info = getJarPaceAndEta(jar);
      let etaLine = '';
      if (info.remain <= 0) {
        etaLine = '<span class="sv-eta-ok">🏆 Đã chạm 100% mục tiêu! Bấm "Tất toán" để lưu vào Tủ Chiến Tích.</span>';
      } else {
        const paceTxt = jar.deadline
          ? (info.daysLeft > 0
              ? 'Còn <b>' + info.daysLeft + ' ngày</b> · Cần cất <b>' + esc(fmtMoney(info.reqPerDay)) + '/ngày</b>'
              : '<span class="sv-eta-late">Đã tới/quá hạn đích · còn thiếu <b>' + esc(fmtMoney(info.remain)) + '</b></span>')
          : 'Chưa đặt hạn chót';
        let realTxt = '';
        if (info.rate14 > 0) {
          realTxt = ' · Tốc độ gần đây: <b>' + esc(fmtShort(info.rate14)) + '/ngày</b> → ETA: <b>' + esc(info.etaDate) + '</b>';
          if (info.behindDays > 2) realTxt += ' <span class="sv-eta-late">(chậm ' + info.behindDays + ' ngày!)</span>';
          else if (jar.deadline) realTxt += ' <span class="sv-eta-ok">(đang đúng/vượt nhịp!)</span>';
        } else {
          realTxt = ' · Chưa có dữ liệu tốc độ nạp 14 ngày gần nhất.';
        }
        etaLine = paceTxt + realTxt;
      }

      const idealMarker = (info.idealPct !== null && info.remain > 0)
        ? '<span class="sv-prog-ideal" style="left:' + info.idealPct + '%;" title="Vạch mốc lý tưởng hôm nay: ' + info.idealPct + '%"></span>'
        : '';
      const strictBtn = jar.tier === 'vault' && info.remain > 0 && !isJarGoalReached(jar);

      return (
        '<div class="sv-jar ' + (jar.pinned ? 'pinned' : '') + '" style="--jar-tier:' + tier.color + ';">' +
          '<div class="sv-jar-top">' +
            '<div class="sv-jar-name">' +
              '<span>' + esc(jar.icon || '🏺') + ' ' + esc(jar.name) + '</span>' +
              '<span class="sv-tier-tag" style="background:' + tier.color + ';">' + tier.icon + ' ' + tier.label + '</span>' +
            '</div>' +
            '<div class="sv-row" style="gap:4px;flex-wrap:nowrap;">' +
              '<button type="button" class="sv-btn sv-btn-sm" data-act="pinJar" data-id="' + esc(jar.id) + '" title="Ghim hũ lên đầu" aria-label="Ghim hũ">' + (jar.pinned ? '📌' : '📍') + '</button>' +
              '<button type="button" class="sv-btn sv-btn-sm" data-act="editJar" data-id="' + esc(jar.id) + '" title="Sửa hũ" aria-label="Sửa hũ">✏️</button>' +
            '</div>' +
          '</div>' +

          '<div class="sv-money-line">' +
            '<span class="sv-money-big">' + esc(fmtMoney(jar.balance)) + '</span>' +
            '<span class="sv-money-sub">/ ' + esc(fmtMoney(jar.target)) + ' (' + info.pct + '%)</span>' +
          '</div>' +

          '<div class="sv-prog-wrap" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + info.pct + '">' +
            '<div class="sv-prog-fill" style="width:' + info.pct + '%;"></div>' +
            idealMarker +
          '</div>' +
          '<div class="sv-milestones">' +
            [25, 50, 75, 100].map(function (ms) {
              return '<span class="' + (info.pct >= ms ? 'sv-ms-hit' : '') + '">' + (info.pct >= ms ? '★ ' : '○ ') + ms + '%</span>';
            }).join('') +
          '</div>' +

          '<div class="sv-eta-box">' + etaLine + '</div>' +

          '<div class="sv-jar-actions">' +
            '<button type="button" class="sv-btn ok sv-btn-sm" data-act="openDeposit" data-id="' + esc(jar.id) + '">+ Bỏ ống</button>' +
            '<button type="button" class="sv-btn ' + (strictBtn ? 'danger' : '') + ' sv-btn-sm" data-act="openWithdraw" data-id="' + esc(jar.id) + '" ' + (jar.balance <= 0 ? 'disabled' : '') + '>' +
              (strictBtn ? '🔨 Đập két (3 ải)' : '💸 Rút tiền') +
            '</button>' +
            (info.remain <= 0 ? '<button type="button" class="sv-btn warn sv-btn-sm" data-act="settle" data-id="' + esc(jar.id) + '">🏆 Tất toán</button>' : '') +
          '</div>' +
        '</div>'
      );
    }).join('');

    const d = data.discipline;
    const autoSplitHtml =
      '<div class="sv-card">' +
        '<div class="sv-sec-head">' +
          '<h4 class="sv-sec-title">⚡ TỰ ĐỘNG CHIA TIỀN (AUTO-SPLIT)</h4>' +
          '<span style="font-size:11.5px;font-weight:700;opacity:0.8;">' + d.splitVault + '% / ' + d.splitEmergency + '% / ' + d.splitReward + '%</span>' +
        '</div>' +
        '<p class="sv-note">Nhận lương / tiền tháng / làm thêm? Nhập 1 số để chia ngay vào 3 tầng quỹ:</p>' +
        '<div class="sv-row">' +
          '<input type="number" inputmode="numeric" id="svSplitAmount" class="sv-input" style="flex:1;min-width:130px;" placeholder="VD: 1000000" min="1000" step="10000" autocomplete="off"/>' +
          '<button type="button" class="sv-btn primary" data-act="splitApply">⚡ Chia ngay</button>' +
        '</div>' +
        '<div class="sv-grid-3" style="margin-top:8px;">' +
          '<label class="sv-field">🔒 Khóa Két %<input type="number" inputmode="numeric" id="svSpV" class="sv-input" value="' + d.splitVault + '" min="0" max="100"/></label>' +
          '<label class="sv-field">🚑 Dự Phòng %<input type="number" inputmode="numeric" id="svSpE" class="sv-input" value="' + d.splitEmergency + '" min="0" max="100"/></label>' +
          '<label class="sv-field">🎉 Tự Thưởng %<input type="number" inputmode="numeric" id="svSpR" class="sv-input" value="' + d.splitReward + '" min="0" max="100"/></label>' +
        '</div>' +
        '<div id="svSplitSum" class="sv-note" style="margin:6px 0 0;font-weight:800;">Tổng tỷ lệ: ' + (d.splitVault + d.splitEmergency + d.splitReward) + '%</div>' +
      '</div>';

    return (
      pendingHtml +
      '<div class="sv-sec-head" style="margin-bottom:0;">' +
        '<h4 class="sv-sec-title">🏺 DANH SÁCH HŨ TIẾT KIỆM (' + data.jars.length + ')</h4>' +
        '<button type="button" class="sv-btn primary sv-btn-sm" data-act="addJar">+ Tạo hũ mới</button>' +
      '</div>' +
      jarsHtml +
      autoSplitHtml
    );
  }

  /* --- TAB 2: NHÀ GIAM 48H & HŨ TỰ PHẠT TỘI --- */
  function buildTabJailHtml() {
    const activeJail = data.jailItems.filter(function (x) { return x.status === 'jailed'; });
    const historyJail = data.jailItems.filter(function (x) { return x.status !== 'jailed'; }).slice(0, 6);

    const jailListHtml = activeJail.length
      ? activeJail.map(function (it) {
          const left = it.unlockAt - Date.now();
          const ready = left <= 0;
          const totalDur = Math.max(1, it.unlockAt - it.createdAt);
          const pct = Math.max(0, Math.min(100, Math.round(((Date.now() - it.createdAt) / totalDur) * 100)));
          const pain = convertToPainUnits(it.price);
          return (
            '<div class="sv-jar" style="--jar-tier:#FF9E44;">' +
              '<div class="sv-row between" style="flex-wrap:nowrap;align-items:flex-start;">' +
                '<strong style="min-width:0;overflow-wrap:anywhere;">⛓️ ' + esc(it.name) + '</strong>' +
                '<strong style="white-space:nowrap;">' + esc(fmtMoney(it.price, true)) + '</strong>' +
              '</div>' +
              '<div style="font-size:11.8px;opacity:0.88;overflow-wrap:anywhere;">Quy đổi: ' + esc(pain.u1Text) + ' · ' + esc(pain.u2Text) + ' (≈ ' + pain.delayDays + ' ngày cất tiền)' + (it.note ? ' · ' + esc(it.note) : '') + '</div>' +
              '<div class="sv-prog-wrap"><div class="sv-prog-fill" style="width:' + pct + '%;background:linear-gradient(90deg,#FF9E44,#E84A5F);"></div></div>' +
              '<div class="sv-row between">' +
                '<span class="sv-countdown" data-unlock="' + it.unlockAt + '" data-unlocked="' + (ready ? '1' : '0') + '" data-prefix="⏳ Còn: " style="font-size:12px;">' + (ready ? '🔓 Đã hết hạn giam!' : '⏳ Còn: ' + fmtDuration(left)) + '</span>' +
                '<div class="sv-row" style="gap:5px;">' +
                  '<button type="button" class="sv-btn ok sv-btn-sm" data-act="jailSave" data-id="' + esc(it.id) + '">💪 Cai thành công!</button>' +
                  '<button type="button" class="sv-btn sv-btn-sm" data-act="jailBuy" data-id="' + esc(it.id) + '" ' + (ready ? '' : 'disabled') + '>🛍️ Duyệt mua</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="sv-card"><div class="sv-empty">Nhà giam đang trống! Hễ nổi hứng muốn chốt đơn món gì, ném ngay vào đây cho Cerberus giam lại đã.</div></div>';

    const jarOpts = data.jars.map(function (j) {
      return '<option value="' + esc(j.id) + '" ' + (data.swearTargetJarId === j.id ? 'selected' : '') + '>' + esc(j.icon + ' ' + j.name) + '</option>';
    }).join('');

    const swearRowsHtml = data.swearRules.map(function (r) {
      return (
        '<div class="sv-swear-row">' +
          '<button type="button" class="sv-btn warn" data-act="swear" data-id="' + esc(r.id) + '">' +
            '<span>' + esc(r.icon + ' ' + r.label) + '</span>' +
            '<span>+' + esc(fmtShort(r.amount, true)) + '</span>' +
          '</button>' +
          '<button type="button" class="sv-btn sv-btn-sm" data-act="swearEdit" data-id="' + esc(r.id) + '" title="Sửa luật" aria-label="Sửa luật phạt">✏️</button>' +
          '<button type="button" class="sv-btn sv-btn-sm" data-act="swearDel" data-id="' + esc(r.id) + '" title="Xóa luật" aria-label="Xóa luật phạt">🗑️</button>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="sv-card">' +
        '<div class="sv-sec-head">' +
          '<h4 class="sv-sec-title">⛓️ NHÀ GIAM ĐỒ THÈM MUA (48H – 7 NGÀY)</h4>' +
        '</div>' +
        '<p class="sv-note">&lt;200k giam <b>48h</b> · 200k–1tr giam <b>72h</b> · &gt;1tr giam <b>7 ngày</b>. Hết hứng thì bấm "Cai thành công"!</p>' +
        '<div class="sv-grid-2" style="margin-bottom:6px;">' +
          '<input type="text" id="svJailName" class="sv-input" maxlength="80" placeholder="Tên món đang nổi hứng mua..." autocomplete="off"/>' +
          '<input type="number" inputmode="numeric" id="svJailPrice" class="sv-input" placeholder="Giá (VNĐ)" min="1000" step="10000"/>' +
        '</div>' +
        '<div class="sv-row">' +
          '<input type="text" id="svJailNote" class="sv-input" style="flex:1;min-width:140px;" maxlength="160" placeholder="Ghi chú (VD: sale Shopee...)" autocomplete="off"/>' +
          '<button type="button" class="sv-btn danger" data-act="jailAdd">⛓️ Giam ngay</button>' +
        '</div>' +
      '</div>' +

      jailListHtml +

      (historyJail.length ? (
        '<div class="sv-card">' +
          '<div class="sv-sec-head"><h4 class="sv-sec-title">📜 LỊCH SỬ NHÀ GIAM GẦN ĐÂY</h4></div>' +
          historyJail.map(function (it) {
            return '<div class="sv-log-item"><span class="sv-log-main">' + (it.status === 'saved' ? '💪 Cai được: ' : '🛍️ Đã mua: ') + '<b>' + esc(it.name) + '</b></span><span class="sv-log-amt ' + (it.status === 'saved' ? 'plus' : 'minus') + '">' + esc(fmtMoney(it.price, true)) + '</span></div>';
          }).join('') +
        '</div>'
      ) : '') +

      '<div class="sv-card">' +
        '<div class="sv-sec-head">' +
          '<h4 class="sv-sec-title">⚖️ HŨ TỰ PHẠT TỘI (SWEAR JAR)</h4>' +
          '<span style="font-size:11.5px;font-weight:800;">Tổng phạt: ' + esc(fmtMoney(data.stats.penaltyTotal || 0)) + '</span>' +
        '</div>' +
        '<div class="sv-row" style="margin-bottom:8px;flex-wrap:nowrap;">' +
          '<span style="font-size:12px;font-weight:700;white-space:nowrap;">Tiền phạt đổ vào:</span>' +
          '<select id="svSwearTarget" class="sv-select" style="flex:1;">' + jarOpts + '</select>' +
        '</div>' +
        swearRowsHtml +
        '<p class="sv-note" style="margin-top:4px;">Tiền phạt cũng là tiền tiết kiệm của bạn, nhưng <b>không</b> được tính vào định mức ngày hay trả nợ bù.</p>' +
        '<div class="sv-row">' +
          '<input type="text" id="svNewSwearLabel" class="sv-input" style="flex:2;min-width:130px;" maxlength="60" placeholder="Thêm tội mới (VD: Bỏ tập plank)" autocomplete="off"/>' +
          '<input type="number" inputmode="numeric" id="svNewSwearAmt" class="sv-input" style="flex:1;min-width:90px;" placeholder="Tiền phạt" min="1000" step="5000"/>' +
          '<button type="button" class="sv-btn primary sv-btn-sm" data-act="swearAdd">+ Thêm</button>' +
        '</div>' +
      '</div>'
    );
  }

  /* --- TAB 3: THỐNG KÊ, HEATMAP 12 TUẦN, PHÂN BỔ, TUẦN NÀY vs TRƯỚC, BINGO & TỦ CHIẾN TÍCH --- */
  function buildTabStatsHtml() {
    const map = getDailyDepositMap('all');
    const quota = Math.max(10000, Number(data.discipline.dailyQuota) || 30000);
    const rate14 = getAverageDailyRate(14);

    // Heatmap 12 tuần, cột = tuần (T2→CN) như GitHub, ô tương lai để trống
    const dow = (new Date().getDay() + 6) % 7;
    const today = todayStr(0);
    let colsHtml = '';
    for (let w = 11; w >= 0; w--) {
      let cells = '';
      for (let d = 0; d < 7; d++) {
        const offset = -(w * 7 + (dow - d));
        if (offset > 0) { cells += '<div class="sv-hm-cell future"></div>'; continue; }
        const ds = todayStr(offset);
        const amt = map[ds] || 0;
        let lv = '';
        if (amt >= quota * 3) lv = 'lv4';
        else if (amt >= quota * 1.5) lv = 'lv3';
        else if (amt >= quota) lv = 'lv2';
        else if (amt > 0) lv = 'lv1';
        cells += '<div class="sv-hm-cell ' + lv + (ds === today ? ' today' : '') + '" title="' + esc(ds + ': ' + fmtMoney(amt)) + '"></div>';
      }
      colsHtml += '<div class="sv-hm-col">' + cells + '</div>';
    }
    const dayLabels = ['T2', '', 'T4', '', 'T6', '', 'CN'].map(function (t) { return '<span>' + t + '</span>'; }).join('');

    // Phân bổ 3 tầng quỹ
    const totalBal = getTotalBalance();
    const tierSums = { vault: 0, emergency: 0, reward: 0 };
    data.jars.forEach(function (j) { tierSums[j.tier] = (tierSums[j.tier] || 0) + Math.max(0, j.balance); });
    const allocSegs = ['vault', 'emergency', 'reward'].map(function (t) {
      const pct = totalBal > 0 ? (tierSums[t] / totalBal) * 100 : 0;
      return pct > 0 ? '<div class="sv-alloc-seg" style="width:' + pct.toFixed(2) + '%;background:' + TIER_META[t].color + ';"></div>' : '';
    }).join('');
    const allocLegend = ['vault', 'emergency', 'reward'].map(function (t) {
      const pct = totalBal > 0 ? Math.round((tierSums[t] / totalBal) * 100) : 0;
      return '<span><i class="sv-dot" style="background:' + TIER_META[t].color + ';"></i>' + TIER_META[t].icon + ' ' + TIER_META[t].label + ' <b>' + (isPrivate() ? '•••' : pct + '%') + '</b></span>';
    }).join('');

    // Tuần này vs tuần trước (cùng số ngày đã trôi qua)
    const wk = getWeekCompare();
    const wkMax = Math.max(1, wk.thisW, wk.lastSame);
    let wkDelta = '';
    if (isPrivate()) wkDelta = '';
    else if (wk.lastSame === 0 && wk.thisW === 0) wkDelta = 'Chưa có khoản nạp nào trong 2 tuần — bắt đầu từ hôm nay nha!';
    else if (wk.lastSame === 0) wkDelta = '🚀 Tuần trước chưa nạp, tuần này đã cất ' + fmtMoney(wk.thisW) + '!';
    else {
      const diff = Math.round(((wk.thisW - wk.lastSame) / wk.lastSame) * 100);
      wkDelta = diff >= 0 ? '📈 Nhanh hơn tuần trước <b class="sv-eta-ok">+' + diff + '%</b> (cùng số ngày).' : '📉 Chậm hơn tuần trước <b class="sv-eta-late">' + diff + '%</b> — tăng tốc lên nào!';
    }

    // Bingo 3 cấp
    const lvKey = BINGO_PRESETS[data.bingo.activeLevel] ? data.bingo.activeLevel : 'starter';
    const preset = BINGO_PRESETS[lvKey];
    const checkedMap = data.bingo.checked[lvKey] || {};
    const doneIdxCount = Object.keys(checkedMap).length;
    const bingoSavedSum = preset.cells.reduce(function (acc, val, i) { return acc + (checkedMap[i] ? val : 0); }, 0);
    const bingoDoneAll = doneIdxCount >= preset.cells.length;
    if (bingoArmedIdx >= 0 && Date.now() > bingoArmedUntil) bingoArmedIdx = -1;

    const jarOpts = data.jars.map(function (j) {
      return '<option value="' + esc(j.id) + '" ' + (data.bingo.targetJarId === j.id ? 'selected' : '') + '>' + esc(j.icon + ' ' + j.name) + '</option>';
    }).join('');

    const trophiesHtml = data.trophies.length
      ? data.trophies.map(function (t) {
          return (
            '<div class="sv-log-item">' +
              '<div class="sv-log-main"><b>' + esc(t.icon + ' ' + t.name) + '</b><div style="font-size:11px;opacity:0.82;">Hoàn tất: ' + esc(t.completedAt) + ' (' + t.daysTaken + ' ngày)</div></div>' +
              '<span class="sv-log-amt plus">' + esc(fmtMoney(t.finalBalance)) + '</span>' +
            '</div>'
          );
        }).join('')
      : '<div class="sv-empty">Chưa có chiến tích nào. Khi hũ chạm 100%, bấm "🏆 Tất toán" để đóng khung lưu kỷ niệm ở đây!</div>';

    return (
      '<div class="sv-card">' +
        '<div class="sv-sec-head">' +
          '<h4 class="sv-sec-title">🟩 HEATMAP KỶ LUẬT (12 TUẦN)</h4>' +
          '<span style="font-size:11.5px;font-weight:700;">TB 14 ngày: ' + esc(fmtShort(rate14.avgPerDay)) + '/ngày</span>' +
        '</div>' +
        '<div class="sv-heatmap"><div class="sv-hm-days">' + dayLabels + '</div>' + colsHtml + '</div>' +
        '<div class="sv-hm-legend">Ít <i class="sv-hm-cell"></i><i class="sv-hm-cell lv1"></i><i class="sv-hm-cell lv2"></i><i class="sv-hm-cell lv3"></i><i class="sv-hm-cell lv4"></i> Nhiều · lv2+ = đạt định mức</div>' +
        '<div class="sv-grid-3" style="margin-top:8px;">' +
          '<div class="sv-kpi-pill">🏆 Kỷ lục Streak<strong>' + (data.discipline.bestStreak || 0) + ' ngày</strong></div>' +
          '<div class="sv-kpi-pill">💪 Cai mua được<strong>' + (data.stats.escapedCount || 0) + ' lần</strong></div>' +
          '<div class="sv-kpi-pill ' + ((data.stats.brokenVaultCount || 0) > 0 ? 'debt-alert' : '') + '">🔨 Số lần phá két<strong>' + (data.stats.brokenVaultCount || 0) + ' lần</strong></div>' +
        '</div>' +
      '</div>' +

      '<div class="sv-card">' +
        '<div class="sv-sec-head"><h4 class="sv-sec-title">🥧 PHÂN BỔ 3 TẦNG QUỸ</h4><span style="font-size:11.5px;font-weight:800;">' + esc(fmtMoney(totalBal)) + '</span></div>' +
        (totalBal > 0
          ? '<div class="sv-alloc">' + allocSegs + '</div><div class="sv-alloc-legend">' + allocLegend + '</div>'
          : '<div class="sv-empty">Chưa có tiền trong két. Bỏ ống đồng đầu tiên để thấy biểu đồ nhé!</div>') +
      '</div>' +

      '<div class="sv-card">' +
        '<div class="sv-sec-head"><h4 class="sv-sec-title">📈 NHỊP TIẾT KIỆM: TUẦN NÀY vs TRƯỚC</h4></div>' +
        '<div class="sv-week-row"><span>Tuần này</span><div class="sv-week-bar"><div class="sv-week-fill" style="width:' + Math.round((wk.thisW / wkMax) * 100) + '%;"></div></div><b>' + esc(fmtShort(wk.thisW)) + '</b></div>' +
        '<div class="sv-week-row"><span>Tuần trước</span><div class="sv-week-bar"><div class="sv-week-fill prev" style="width:' + Math.round((wk.lastSame / wkMax) * 100) + '%;"></div></div><b>' + esc(fmtShort(wk.lastSame)) + '</b></div>' +
        (wkDelta ? '<p class="sv-note" style="margin:6px 0 0;">' + wkDelta + '</p>' : '') +
        '<p class="sv-note" style="margin:4px 0 0;opacity:0.7;">So sánh T2→hôm nay với cùng khoảng của tuần trước (cả tuần trước: ' + esc(fmtShort(wk.lastFull)) + ').</p>' +
      '</div>' +

      '<div class="sv-card">' +
        '<div class="sv-sec-head">' +
          '<h4 class="sv-sec-title">🎯 BINGO TIẾT KIỆM (' + doneIdxCount + '/' + preset.cells.length + ' Ô)</h4>' +
          '<span style="font-size:12px;font-weight:800;">' + esc(fmtMoney(bingoSavedSum, true)) + ' / ' + esc(fmtShort(preset.total, true)) + '</span>' +
        '</div>' +
        '<div class="sv-grid-3" style="margin-bottom:7px;">' +
          ['starter', 'boost', 'hardcore'].map(function (k) {
            const p = BINGO_PRESETS[k];
            return '<button type="button" class="sv-btn sv-btn-sm ' + (lvKey === k ? 'primary' : '') + '" data-act="bingoLv" data-val="' + k + '">' + esc(p.name) + ' (' + esc(fmtShort(p.total, true)) + ')</button>';
          }).join('') +
        '</div>' +
        '<div class="sv-row" style="margin-bottom:6px;flex-wrap:nowrap;">' +
          '<span style="font-size:12px;font-weight:700;white-space:nowrap;">Gạch ô nạp vào:</span>' +
          '<select id="svBingoTarget" class="sv-select" style="flex:1;">' + jarOpts + '</select>' +
        '</div>' +
        '<p class="sv-note" style="margin:0;">Chạm 1 ô 2 lần để nạp tiền (tránh bấm nhầm).</p>' +
        '<div class="sv-bingo-grid">' +
          preset.cells.map(function (amt, idx) {
            const doneDate = checkedMap[idx];
            const armed = !doneDate && bingoArmedIdx === idx && Date.now() <= bingoArmedUntil;
            return '<button type="button" class="sv-bingo-cell ' + (doneDate ? 'done' : '') + (armed ? ' armed' : '') + '" data-act="bingoCell" data-val="' + idx + '" title="' + esc(doneDate ? 'Đã gạch ngày ' + doneDate : 'Chạm 2 lần để nạp ' + fmtMoney(amt, true)) + '">' + (armed ? 'Nạp?' : esc(fmtShort(amt, true))) + '</button>';
          }).join('') +
        '</div>' +
        (bingoDoneAll ? (
          '<div class="sv-row" style="margin-top:9px;justify-content:center;">' +
            '<button type="button" class="sv-btn warn" data-act="bingoReceipt">🧾 Xem Phiếu Thành Tích Retro</button>' +
            '<button type="button" class="sv-btn primary" data-act="bingoReset">🔄 Chơi vòng mới</button>' +
          '</div>'
        ) : '') +
      '</div>' +

      '<div class="sv-card">' +
        '<div class="sv-sec-head"><h4 class="sv-sec-title">🏆 TỦ CHIẾN TÍCH (' + data.trophies.length + ')</h4></div>' +
        trophiesHtml +
      '</div>'
    );
  }

  /* --- TAB 4: KỶ LUẬT, PIN, NHẬT KÝ KIỂM TOÁN & SAO LƯU --- */
  function buildTabDisciplineHtml() {
    const d = data.discipline;
    const sec = data.security;

    const allFiltered = data.logs.filter(function (l) {
      return logFilter === 'all' ? true : l.type === logFilter;
    });
    const filteredLogs = allFiltered.slice(0, logLimit);
    const typeIcons = { deposit: '💰', withdraw: '💸', penalty: '⚖️', bingo: '🎯', adjust: '🔧', jail_saved: '🛡️', complete: '🏆' };

    const logHtml = filteredLogs.length
      ? filteredLogs.map(function (l) {
          const isNeg = l.amount < 0;
          const timeTxt = new Date(l.ts || Date.now()).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
          const amtTxt = l.virtual
            ? '<span class="sv-log-amt neutral" title="Dòng ghi nhận — không làm đổi số dư hũ">' + esc(fmtMoney(Math.abs(l.amount))) + '</span>'
            : '<span class="sv-log-amt ' + (isNeg ? 'minus' : 'plus') + '">' + (isNeg ? '-' : '+') + esc(fmtMoney(Math.abs(l.amount))) + '</span>';
          return (
            '<div class="sv-log-item">' +
              '<div class="sv-log-main">' +
                '<div><b>' + (typeIcons[l.type] || '•') + ' ' + esc(l.jarName || 'Két Sắt') + '</b> <span style="opacity:0.65;font-size:11px;">(' + esc(timeTxt) + ')</span>' + (l.locked ? ' <span title="Khóa kiểm toán — không thể xóa">🔒</span>' : '') + (l.virtual ? ' <span style="font-size:10.5px;opacity:0.7;">· không đổi số dư</span>' : '') + '</div>' +
                '<div style="font-size:11.8px;opacity:0.88;">' + esc(l.note) + '</div>' +
              '</div>' +
              amtTxt +
            '</div>'
          );
        }).join('') + (allFiltered.length > logLimit
          ? '<div class="sv-row" style="justify-content:center;"><button type="button" class="sv-btn sv-btn-sm" data-act="logMore">Xem thêm (' + (allFiltered.length - logLimit) + ' dòng nữa)</button></div>'
          : '')
      : '<div class="sv-empty">Chưa có giao dịch nào trong mục này.</div>';

    const lockMs = pinLockRemainingMs();

    return (
      '<div class="sv-card">' +
        '<div class="sv-sec-head"><h4 class="sv-sec-title">⚔️ CÀI ĐẶT THIẾT QUÂN LUẬT</h4></div>' +
        '<div class="sv-grid-2" style="margin-bottom:8px;">' +
          '<label class="sv-field">Định mức/ngày (VNĐ)<input type="number" inputmode="numeric" id="svCfgQuota" class="sv-input" value="' + d.dailyQuota + '" min="0" step="5000"/></label>' +
          '<label class="sv-field">Giờ chốt nợ (0–23h)<input type="number" inputmode="numeric" id="svCfgCutoff" class="sv-input" value="' + d.cutoffHour + '" min="0" max="23"/></label>' +
          '<label class="sv-field">Đơn vị quy đổi 1 (tên)<input type="text" id="svCfgU1N" class="sv-input" maxlength="30" value="' + esc(d.unit1Name) + '"/></label>' +
          '<label class="sv-field">Giá đơn vị 1 (VNĐ)<input type="number" inputmode="numeric" id="svCfgU1P" class="sv-input" value="' + d.unit1Price + '" min="1000" step="1000"/></label>' +
          '<label class="sv-field">Đơn vị quy đổi 2 (tên)<input type="text" id="svCfgU2N" class="sv-input" maxlength="30" value="' + esc(d.unit2Name) + '"/></label>' +
          '<label class="sv-field">Giá đơn vị 2 (VNĐ)<input type="number" inputmode="numeric" id="svCfgU2P" class="sv-input" value="' + d.unit2Price + '" min="1000" step="5000"/></label>' +
        '</div>' +
        '<label class="sv-check" style="margin-bottom:8px;">' +
          '<input type="checkbox" id="svCfgRewardCoins" ' + (d.rewardCoinsEnabled ? 'checked' : '') + '/> <span>Thưởng +15 Xu InkDay khi đạt định mức ngày (1 lần/ngày, tính theo tiền nạp ròng — rút lại trong ngày sẽ không được tính)</span>' +
        '</label>' +
        '<p class="sv-note">Nợ bù chỉ được trả bằng phần nạp <b>vượt</b> định mức còn thiếu của hôm nay. Tiền tự phạt không tính vào định mức.</p>' +
        '<button type="button" class="sv-btn primary" data-act="saveCfg">💾 Lưu thiết lập kỷ luật</button>' +
      '</div>' +

      '<div class="sv-card">' +
        '<div class="sv-sec-head"><h4 class="sv-sec-title">🔐 BẢO MẬT KÉT SẮT &amp; ẨN SỐ DƯ</h4></div>' +
        '<div class="sv-row between" style="margin-bottom:8px;">' +
          '<span style="font-size:12.5px;font-weight:700;">Mã PIN 4 số: <b>' + (sec.pinHash ? 'Đang BẬT 🔒' : 'Chưa đặt') + '</b></span>' +
          '<div class="sv-row" style="gap:5px;">' +
            '<button type="button" class="sv-btn primary sv-btn-sm" data-act="setPin">' + (sec.pinHash ? 'Đổi PIN' : 'Cài PIN 4 số') + '</button>' +
            (sec.pinHash ? '<button type="button" class="sv-btn danger sv-btn-sm" data-act="clearPin" data-label="⚠️ Bấm lại để gỡ">Gỡ PIN</button>' : '') +
          '</div>' +
        '</div>' +
        (lockMs > 0 ? '<p class="sv-note">⏳ Bàn phím PIN đang bị khóa tạm do nhập sai nhiều lần.</p>' : '') +
        '<label class="sv-check">' +
          '<input type="checkbox" id="svCfgAutoHide" ' + (sec.autoHide ? 'checked' : '') + '/> <span>Tự động che số dư (••••••đ) sau 30 giây không thao tác hoặc khi chuyển tab trình duyệt</span>' +
        '</label>' +
        '<p class="sv-note" style="margin-top:8px;">PIN là khóa giao diện để người khác không mở lướt Két Sắt, không phải mã hóa dữ liệu. File sao lưu không chứa PIN.</p>' +
      '</div>' +

      '<div class="sv-card">' +
        '<div class="sv-sec-head">' +
          '<h4 class="sv-sec-title">📜 NHẬT KÝ KIỂM TOÁN (AUDIT LOG)</h4>' +
          '<button type="button" class="sv-btn sv-btn-sm" data-act="openAdjust">⚖️ Điều chỉnh</button>' +
        '</div>' +
        '<p class="sv-note">Giao dịch rút tiền / phá két bị khóa cứng 🔒 không có nút xóa. Nhập nhầm hãy dùng "Điều chỉnh" để sổ luôn trung thực.</p>' +
        '<div class="sv-row" style="margin-bottom:8px;gap:4px;">' +
          [['all', 'Tất cả'], ['deposit', 'Nạp'], ['withdraw', 'Rút'], ['penalty', 'Phạt'], ['bingo', 'Bingo'], ['adjust', 'Điều chỉnh'], ['jail_saved', 'Cai mua']].map(function (p) {
            return '<button type="button" class="sv-chip ' + (logFilter === p[0] ? 'active' : '') + '" data-act="logFilter" data-val="' + p[0] + '">' + p[1] + '</button>';
          }).join('') +
        '</div>' +
        logHtml +
      '</div>' +

      '<div class="sv-card">' +
        '<div class="sv-sec-head"><h4 class="sv-sec-title">☁️ SAO LƯU &amp; XUẤT FILE</h4></div>' +
        '<p class="sv-note">Tự lưu vào máy &amp; gắn vào <code>state.inkdayVault</code> (tự đồng bộ Firebase cùng InkDay nếu đang đăng nhập).</p>' +
        '<div class="sv-row">' +
          '<button type="button" class="sv-btn primary sv-btn-sm" data-act="exportJson">📤 Xuất JSON</button>' +
          '<button type="button" class="sv-btn sv-btn-sm" data-act="copyJson">📋 Sao chép JSON</button>' +
          '<button type="button" class="sv-btn sv-btn-sm" data-act="importJson">📥 Nhập JSON</button>' +
          '<button type="button" class="sv-btn ok sv-btn-sm" data-act="exportCsv">📊 Xuất CSV (Excel)</button>' +
          (hasPrevBackup() ? '<button type="button" class="sv-btn warn sv-btn-sm" data-act="undoImport" data-label="⚠️ Bấm lại để hoàn tác">↩️ Hoàn tác lần nhập</button>' : '') +
          '<input type="file" id="svImportFileInput" accept=".json,application/json" style="display:none;"/>' +
        '</div>' +
      '</div>'
    );
  }

  /* --- SUB-MODALS (Nạp siêu tốc / Rút 3 ải / Tạo-Sửa hũ / Điều chỉnh / Phiếu Retro / PIN / Luật phạt / Xác nhận nhập) --- */
  function closeSubBtn() {
    return '<button type="button" class="sv-ico-btn" data-act="closeSub" aria-label="Đóng">✕</button>';
  }

  function buildSubModalHtml() {
    if (!subModal) return '';
    let inner = '';

    if (subModal.type === 'deposit') {
      const jar = findJar(subModal.jarId);
      if (!jar) return '';
      inner =
        '<div class="sv-sec-head"><h4 class="sv-sec-title">💰 BỎ ỐNG: ' + esc(jar.icon + ' ' + jar.name) + '</h4>' + closeSubBtn() + '</div>' +
        '<div class="sv-grid-3">' +
          QUICK_AMOUNTS.map(function (amt) {
            return '<button type="button" class="sv-btn ok sv-btn-sm" data-act="quickAmt" data-val="' + amt + '">+' + esc(fmtShort(amt, true)) + '</button>';
          }).join('') +
        '</div>' +
        '<input type="number" inputmode="numeric" id="svDepAmt" class="sv-input" placeholder="Hoặc nhập số tiền khác (VNĐ)" min="1000" step="1000" autocomplete="off"/>' +
        '<div class="sv-row" style="gap:4px;">' +
          DEPOSIT_TAGS.map(function (tg) {
            return '<button type="button" class="sv-chip ' + (depositSelectedTag === tg ? 'active' : '') + '" data-act="depTag" data-val="' + esc(tg) + '">' + esc(tg) + '</button>';
          }).join('') +
        '</div>' +
        '<input type="text" id="svDepNote" class="sv-input" maxlength="120" value="' + esc(depositSelectedTag) + '" placeholder="Ghi chú lý do bỏ ống..."/>' +
        '<button type="button" class="sv-btn ok" data-act="depConfirm">✅ Xác nhận bỏ ống</button>';
    } else if (subModal.type === 'withdraw') {
      const jar = findJar(subModal.jarId);
      if (!jar) return '';
      const strict = jar.tier === 'vault' && !isJarGoalReached(jar);
      const defaultAmt = Math.min(jar.balance, 100000);
      const pain = convertToPainUnits(defaultAmt || 50000);

      inner =
        '<div class="sv-sec-head"><h4 class="sv-sec-title">' + (strict ? '🔨 PHÁ KÉT NON (3 ẢI THIẾT QUÂN LUẬT)' : '💸 RÚT TIỀN: ' + esc(jar.name)) + '</h4>' + closeSubBtn() + '</div>' +
        '<div style="font-size:12px;font-weight:700;">Số dư khả dụng: <b>' + esc(fmtMoney(jar.balance, true)) + '</b></div>' +
        (strict ? (
          '<div class="sv-card danger-zone" style="font-size:12px;line-height:1.5;">' +
            '<b>🐕 Cerberus cảnh báo:</b> Đây là <b>Hũ Khóa Két</b> chưa chạm đích! Khi nộp đơn:<br/>' +
            '1️⃣ Phải khai lý do rõ ràng tối thiểu <b>30 ký tự</b>.<br/>' +
            '2️⃣ Bắt buộc chờ <b>24 giờ làm nguội</b> mới được bấm rút thật.<br/>' +
            '3️⃣ Nếu vẫn rút: <b>Reset Streak + Trừ 30 Xu + 3 bé Cerberus &amp; Linh vật dỗi 24h!</b>' +
          '</div>'
        ) : '') +
        '<input type="number" inputmode="numeric" id="svWdAmt" class="sv-input" value="' + (defaultAmt || '') + '" max="' + jar.balance + '" min="1000" step="1000" placeholder="Số tiền muốn rút (VNĐ)" autocomplete="off"/>' +
        '<div id="svWdPainBox" class="sv-pain-box">' +
          '💔 Quy đổi đau tim: ' + esc(pain.u1Text) + ' · ' + esc(pain.u2Text) + ' · Đẩy lùi mục tiêu thêm ~' + pain.delayDays + ' ngày!' +
        '</div>' +
        '<textarea id="svWdReason" class="sv-textarea" maxlength="600" data-need="' + (strict ? 30 : 6) + '" placeholder="' + (strict ? 'Khai rõ lý do bắt buộc phải phá két non (tối thiểu 30 ký tự, cấm gõ spam)...' : 'Ghi rõ lý do rút tiền để lưu Audit Log...') + '"></textarea>' +
        '<div id="svWdCharCount" class="sv-note" style="margin:0;font-weight:700;">0/' + (strict ? 30 : 6) + ' ký tự</div>' +
        '<button type="button" class="sv-btn danger" data-act="wdConfirm">' + (strict ? '⏳ Nộp đơn chờ làm nguội 24 giờ' : '💸 Xác nhận rút tiền') + '</button>';
    } else if (subModal.type === 'jarForm') {
      const editing = subModal.jarId ? findJar(subModal.jarId) : null;
      const locked = !!(editing && editing.tier === 'vault' && editing.balance > 0 && !isJarGoalReached(editing));
      inner =
        '<div class="sv-sec-head"><h4 class="sv-sec-title">' + (editing ? '✏️ SỬA HŨ TIẾT KIỆM' : '🏺 TẠO HŨ MỤC TIÊU MỚI') + '</h4>' + closeSubBtn() + '</div>' +
        (locked ? '<div class="sv-card danger-zone sv-note" style="margin:0;">🔒 Hũ Khóa Két đang giữ tiền: không thể đổi tầng, <b>không hạ mục tiêu</b>, không rút ngắn hạn đích. Chỉ được nâng mục tiêu hoặc dời hạn muộn hơn.</div>' : '') +
        '<div class="sv-grid-2">' +
          '<label class="sv-field">Icon<input type="text" id="svJfIcon" class="sv-input" value="' + esc(editing ? editing.icon : '🎯') + '" maxlength="8"/></label>' +
          '<label class="sv-field">Tầng Quỹ<select id="svJfTier" class="sv-select" ' + (locked ? 'disabled' : '') + '>' +
            '<option value="vault" ' + (!editing || editing.tier === 'vault' ? 'selected' : '') + '>🔒 Khóa Két (Nghiêm khắc)</option>' +
            '<option value="emergency" ' + (editing && editing.tier === 'emergency' ? 'selected' : '') + '>🚑 Dự Phòng Khẩn Cấp</option>' +
            '<option value="reward" ' + (editing && editing.tier === 'reward' ? 'selected' : '') + '>🎉 Tự Thưởng (Van xả áp)</option>' +
          '</select></label>' +
        '</div>' +
        '<label class="sv-field">Tên mục tiêu<input type="text" id="svJfName" class="sv-input" maxlength="60" value="' + esc(editing ? editing.name : '') + '" placeholder="VD: Lên đời laptop 32GB RAM..."/></label>' +
        '<div class="sv-grid-2">' +
          '<label class="sv-field">Số tiền đích (VNĐ)<input type="number" inputmode="numeric" id="svJfTarget" class="sv-input" value="' + (editing ? editing.target : 5000000) + '" min="10000" step="50000"/></label>' +
          '<label class="sv-field">Ngày đích<input type="date" id="svJfDeadline" class="sv-input" value="' + esc(editing ? (editing.deadline || '') : addDaysStr(90)) + '"/></label>' +
        '</div>' +
        '<div class="sv-row between">' +
          '<button type="button" class="sv-btn primary" data-act="jfSave">💾 Lưu hũ</button>' +
          (editing && editing.balance === 0 && data.jars.length > 1 ? '<button type="button" class="sv-btn danger sv-btn-sm" data-act="jfDel" data-label="⚠️ Bấm lại để xóa">🗑️ Xóa hũ rỗng</button>' : '') +
        '</div>';
    } else if (subModal.type === 'adjust') {
      const jarOpts = data.jars.map(function (j) {
        return '<option value="' + esc(j.id) + '">' + esc(j.icon + ' ' + j.name + ' (' + fmtMoney(j.balance) + ')') + '</option>';
      }).join('');
      inner =
        '<div class="sv-sec-head"><h4 class="sv-sec-title">⚖️ TẠO BÚT TOÁN ĐIỀU CHỈNH</h4>' + closeSubBtn() + '</div>' +
        '<p class="sv-note" style="margin:0;">Dùng khi lỡ nhập sai số tiền ở lần nạp trước. Mọi bút toán đều ghi minh bạch vào Nhật ký kiểm toán. Với Hũ Khóa Két chưa về đích, chỉ được <b>trừ</b> để sửa khoản nạp nhầm trong 24h qua.</p>' +
        '<select id="svAdjJar" class="sv-select">' + jarOpts + '</select>' +
        '<div class="sv-grid-2">' +
          '<select id="svAdjSign" class="sv-select"><option value="1">Cộng thêm (+)</option><option value="-1">Trừ bớt (-)</option></select>' +
          '<input type="number" inputmode="numeric" id="svAdjAmt" class="sv-input" placeholder="Số tiền (VNĐ)" min="1000" step="1000"/>' +
        '</div>' +
        '<input type="text" id="svAdjNote" class="sv-input" maxlength="200" placeholder="Lý do điều chỉnh (VD: Bấm nhầm +100k thành +200k)..."/>' +
        '<button type="button" class="sv-btn primary" data-act="adjConfirm">✅ Ghi bút toán điều chỉnh</button>';
    } else if (subModal.type === 'receipt') {
      const lvKey = data.bingo.activeLevel || 'starter';
      const preset = BINGO_PRESETS[lvKey] || BINGO_PRESETS.starter;
      inner =
        '<div class="sv-sec-head"><h4 class="sv-sec-title">🧾 PHIẾU THÀNH TÍCH BINGO RETRO</h4>' + closeSubBtn() + '</div>' +
        '<div class="sv-receipt">' +
          '<div class="sv-rc-title">==============================<br/>INKDAY CERBERUS VAULT<br/>BIÊN LAI CHIẾN THẮNG BINGO<br/>==============================</div>' +
          '<div class="sv-rc-line"><span>Bảng thử thách</span><b>' + esc(preset.name) + '</b></div>' +
          '<div class="sv-rc-line"><span>Tổng đã cất</span><b>' + esc(fmtMoney(preset.total, true)) + '</b></div>' +
          '<div class="sv-rc-line"><span>Số ô hoàn tất</span><b>' + preset.cells.length + '/' + preset.cells.length + ' (100%)</b></div>' +
          '<div class="sv-rc-line"><span>Ngày cấp phiếu</span><b>' + todayStr(0) + '</b></div>' +
          '<div class="sv-rc-line"><span>Chuỗi hiện tại</span><b>' + (data.discipline.streak || 0) + ' ngày</b></div>' +
          '<div class="sv-rc-stamp">★ ĐÃ ĐƯỢC 3 ĐẦU CERBERUS CHỨNG NHẬN ★</div>' +
        '</div>' +
        '<button type="button" class="sv-btn primary" data-act="copyReceipt">📋 Sao chép phiếu khoe</button>';
    } else if (subModal.type === 'pinSetup') {
      inner =
        '<div class="sv-sec-head"><h4 class="sv-sec-title">🔐 CÀI MÃ PIN 4 SỐ KÉT SẮT</h4>' + closeSubBtn() + '</div>' +
        '<input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" id="svPinNew1" class="sv-input" placeholder="Nhập 4 chữ số (VD: 1234)" autocomplete="new-password"/>' +
        '<input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" id="svPinNew2" class="sv-input" placeholder="Nhập lại 4 chữ số xác nhận" autocomplete="new-password"/>' +
        '<button type="button" class="sv-btn primary" data-act="pinSave">🔐 Lưu mã PIN</button>';
    } else if (subModal.type === 'swearForm') {
      const rule = subModal.ruleId ? data.swearRules.find(function (r) { return r.id === subModal.ruleId; }) : null;
      inner =
        '<div class="sv-sec-head"><h4 class="sv-sec-title">✏️ SỬA LUẬT PHẠT</h4>' + closeSubBtn() + '</div>' +
        '<div class="sv-grid-2">' +
          '<label class="sv-field">Icon<input type="text" id="svSwIcon" class="sv-input" maxlength="8" value="' + esc(rule ? rule.icon : '⚡') + '"/></label>' +
          '<label class="sv-field">Tiền phạt (VNĐ)<input type="number" inputmode="numeric" id="svSwAmt" class="sv-input" min="1000" step="1000" value="' + (rule ? rule.amount : 10000) + '"/></label>' +
        '</div>' +
        '<label class="sv-field">Tên tội<input type="text" id="svSwLabel" class="sv-input" maxlength="60" value="' + esc(rule ? rule.label : '') + '"/></label>' +
        '<button type="button" class="sv-btn primary" data-act="swSave">💾 Lưu luật phạt</button>';
    } else if (subModal.type === 'confirmImport') {
      const p = subModal.parsed;
      const bal = p.jars.reduce(function (s, j) { return s + j.balance; }, 0);
      inner =
        '<div class="sv-sec-head"><h4 class="sv-sec-title">📥 XÁC NHẬN NHẬP DỮ LIỆU</h4>' + closeSubBtn() + '</div>' +
        '<div class="sv-card danger-zone sv-note" style="margin:0;">⚠️ Dữ liệu Két Sắt hiện tại sẽ bị <b>thay thế</b> bởi file này. Mình sẽ tự giữ 1 bản sao lưu để bạn bấm "↩️ Hoàn tác lần nhập" nếu lỡ nhầm. Mã PIN của thiết bị này được giữ nguyên.</div>' +
        '<div class="sv-kpi-strip">' +
          '<div class="sv-kpi-pill">🏺 Số hũ<strong>' + p.jars.length + '</strong></div>' +
          '<div class="sv-kpi-pill">💰 Tổng tiền<strong>' + esc(fmtMoney(bal, true)) + '</strong></div>' +
          '<div class="sv-kpi-pill">📜 Dòng nhật ký<strong>' + p.logs.length + '</strong></div>' +
          '<div class="sv-kpi-pill">🏆 Chiến tích<strong>' + p.trophies.length + '</strong></div>' +
        '</div>' +
        '<div class="sv-row">' +
          '<button type="button" class="sv-btn danger" data-act="importConfirm">✅ Thay thế bằng file này</button>' +
          '<button type="button" class="sv-btn" data-act="closeSub">Hủy</button>' +
        '</div>';
    }

    return '<div class="sv-sub-backdrop" id="svSubBackdrop"><div class="sv-sub-box" role="document">' + inner + '</div></div>';
  }

  function buildPinLockHtml() {
    let dots = '';
    for (let i = 0; i < 4; i++) {
      dots += '<span class="sv-pin-dot ' + (i < pinBuffer.length ? 'filled' : '') + '"></span>';
    }
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    const lockMs = pinLockRemainingMs();
    return (
      '<div class="sv-pin-wrap">' +
        '<div class="sv-cerb-stage" style="cursor:default;">' +
          '<div class="sv-cerb-sketch-wrap">' + buildCerberusSketchSvg('guard') + '</div>' +
          '<div class="sv-cerb-pixel-wrap">' + buildCerberusPixelSvg('guard', cerbFrame) + '</div>' +
        '</div>' +
        '<div style="font-weight:800;font-size:15px;">🔐 Cerberus đang khóa Két Sắt! Nhập PIN 4 số:</div>' +
        '<div class="sv-pin-dots" aria-label="Đã nhập ' + pinBuffer.length + ' trên 4 số">' + dots + '</div>' +
        '<div id="svPinMsg" style="color:#E84A5F;font-size:12.5px;font-weight:800;min-height:18px;">' + esc(lockMs > 0 ? '⏳ Đang khóa tạm, thử lại sau ' + Math.ceil(lockMs / 1000) + ' giây…' : pinErrorMsg) + '</div>' +
        '<div class="sv-keypad">' +
          keys.map(function (k) { return '<button type="button" class="sv-key" data-act="key" data-val="' + k + '" ' + (lockMs > 0 ? 'disabled' : '') + '>' + k + '</button>'; }).join('') +
        '</div>' +
      '</div>'
    );
  }

  /* ==========================================================================
     PHẦN 7: RENDER MODAL, ỦY QUYỀN SỰ KIỆN (1 LẦN DUY NHẤT), BỘ ĐẾM & KHAY TIỆN ÍCH
     ========================================================================== */
  const CERB_QUIPS = {
    guard: [
      'Đầu trái soi số dư, đầu giữa giữ chìa khóa, đầu phải canh sale Shopee — đố ai tiêu bậy được!',
      'Vuốt đầu 1 cái = hứa hôm nay không chốt đơn linh tinh nha!',
      'Gâu! Tiền cất trong két là tiền của tương lai giàu sang!'
    ],
    happy: [
      'Cả 3 đầu vẫy đuôi muốn rụng luôn! Hôm nay bồ đỉnh quá trời!',
      'Két nặng trĩu xu vàng rồi, tiếp tục giữ chuỗi nha sếp!'
    ],
    alert: [
      'Gâu gâu! Đừng đánh trống lảng bằng cách vuốt đầu tụi tui — xử lý nợ bù / nhà giam đi!',
      '6 con mắt vẫn đang nhìn chằm chằm vào nút Chốt Đơn của bồ đó!'
    ],
    furious: [
      'Grrrr!! Không nhận hối lộ bằng vuốt đầu đâu nha!! 💢',
      'Đang dỗi rồi! Bấm HỦY LỆNH phá két hoặc nạp bù lại đi rồi tụi tui mới tha!'
    ]
  };

  function isModalOpen() {
    const m = document.getElementById('svVaultModal');
    return !!(m && m.classList.contains('open'));
  }

  function isLockedNow() {
    return !!(data.security.pinHash && !pinUnlocked);
  }

  function getModalEl() {
    return document.getElementById('svVaultModal');
  }

  /* Có ô nhập đang được gõ (kể cả bộ gõ tiếng Việt đang soạn dở) -> hoãn render nền để không mất chữ */
  function isEditingInside(modal) {
    const ae = document.activeElement;
    if (!ae || !modal || !modal.contains(ae)) return false;
    const tag = (ae.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select';
  }

  let pendingBgRender = false;

  function captureFormState(modal) {
    const st = { fields: {}, focusId: '', selStart: null, selEnd: null, subScroll: 0 };
    modal.querySelectorAll('input[id], textarea[id], select[id]').forEach(function (el) {
      st.fields[el.id] = { value: el.value, checked: !!el.checked, type: el.type };
    });
    const ae = document.activeElement;
    if (ae && ae.id && modal.contains(ae)) {
      st.focusId = ae.id;
      try { st.selStart = ae.selectionStart; st.selEnd = ae.selectionEnd; } catch (_) {}
    }
    const sb = modal.querySelector('.sv-sub-box');
    if (sb) st.subScroll = sb.scrollTop;
    return st;
  }

  function restoreFormState(modal, st) {
    Object.keys(st.fields).forEach(function (id) {
      const el = modal.querySelector('#' + id);
      const f = st.fields[id];
      if (!el || el.type !== f.type) return;
      if (el.type === 'checkbox') { el.checked = f.checked; return; }
      if (el.tagName.toLowerCase() === 'select') {
        const ok = Array.prototype.some.call(el.options, function (o) { return o.value === f.value; });
        if (!ok) return;
      }
      el.value = f.value;
    });
    if (st.focusId) {
      const fe = modal.querySelector('#' + st.focusId);
      if (fe) {
        try { fe.focus({ preventScroll: true }); } catch (_) {}
        try { if (st.selStart != null) fe.setSelectionRange(st.selStart, st.selEnd); } catch (_) {}
      }
    }
    const sb = modal.querySelector('.sv-sub-box');
    if (sb && st.subScroll) sb.scrollTop = st.subScroll;
  }

  /* opts.keep = true: render nền (đồng hồ, tự ẩn số dư...) — giữ nguyên chữ đang gõ & vị trí cuộn */
  function renderModal(opts) {
    const modal = getModalEl();
    if (!modal || !modal.classList.contains('open')) return;
    opts = opts || {};
    if (opts.keep && isEditingInside(modal)) { pendingBgRender = true; return; }
    pendingBgRender = false;

    refreshFromSources();
    ensureTargets();
    reconcileDebtAndStreak();

    const oldBody = modal.querySelector('.sv-body');
    const prevScroll = oldBody ? oldBody.scrollTop : 0;
    const prevTab = modal.getAttribute('data-rendered-tab') || '';
    const prevLocked = modal.getAttribute('data-rendered-locked') || '';
    const formState = opts.keep ? captureFormState(modal) : null;

    const locked = isLockedNow();
    let bodyContent = '';
    if (locked) {
      bodyContent = buildPinLockHtml();
    } else {
      bodyContent = buildCerberusSectionHtml();
      if (activeTab === 'jars') bodyContent += buildTabJarsHtml();
      else if (activeTab === 'jail') bodyContent += buildTabJailHtml();
      else if (activeTab === 'stats') bodyContent += buildTabStatsHtml();
      else bodyContent += buildTabDisciplineHtml();
    }
    lastCerbSig = cerberusSig();

    const priv = isPrivate();
    const tabDefs = [
      ['jars', '🏺', 'Hũ Tiền'],
      ['jail', '⛓️', 'Nhà Giam'],
      ['stats', '📊', 'Thống Kê'],
      ['discipline', '🛡️', 'Kỷ Luật']
    ];

    modal.innerHTML =
      '<div class="sv-shell" role="dialog" aria-modal="true" aria-label="Két Sắt Tiết Kiệm Thiết Quân Luật">' +
        '<div class="sv-head">' +
          '<h3 class="sv-head-title">🏦 KÉT SẮT CERBERUS</h3>' +
          '<div class="sv-head-actions">' +
            (!locked ? '<button type="button" class="sv-ico-btn" data-act="privacy" title="Ẩn / Hiện số dư" aria-label="Ẩn hoặc hiện số dư" aria-pressed="' + (priv ? 'true' : 'false') + '">' + (priv ? '🙈' : '👁️') + '</button>' : '') +
            (!locked && data.security.pinHash ? '<button type="button" class="sv-ico-btn" data-act="relock" title="Khóa két ngay" aria-label="Khóa két ngay">🔒</button>' : '') +
            '<button type="button" class="sv-ico-btn danger" data-act="closeModal" title="Đóng" aria-label="Đóng">✕</button>' +
          '</div>' +
        '</div>' +
        (!locked ? (
          '<div class="sv-tabs" role="tablist">' +
            tabDefs.map(function (t) {
              return '<button type="button" role="tab" aria-selected="' + (activeTab === t[0] ? 'true' : 'false') + '" class="sv-tab ' + (activeTab === t[0] ? 'active' : '') + '" data-act="tab" data-val="' + t[0] + '"><span class="sv-tab-ico">' + t[1] + '</span><span class="sv-tab-txt">' + t[2] + '</span></button>';
            }).join('') +
          '</div>'
        ) : '') +
        '<div class="sv-body">' + bodyContent + '</div>' +
        (!locked ? buildSubModalHtml() : '') +
      '</div>';
    modal.setAttribute('data-rendered-tab', activeTab);
    modal.setAttribute('data-rendered-locked', locked ? '1' : '0');

    const newBody = modal.querySelector('.sv-body');
    if (newBody) {
      // đổi tab / mở khóa thì về đầu trang, còn lại giữ nguyên vị trí cuộn
      const sameView = prevTab === activeTab && prevLocked === (locked ? '1' : '0');
      if (sameView) newBody.scrollTop = prevScroll;
    }
    if (formState) restoreFormState(modal, formState);
    startModalTickers();
  }

  /* Cập nhật riêng thẻ Cerberus (đổi tâm trạng / lời thoại) mà không dựng lại cả modal */
  function updateCerberusCard() {
    const modal = getModalEl();
    if (!modal || !modal.classList.contains('open') || isLockedNow()) return;
    const card = modal.querySelector('#svCerbCard');
    if (!card) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = buildCerberusSectionHtml();
    const fresh = tmp.firstChild;
    if (fresh) card.parentNode.replaceChild(fresh, card);
    lastCerbSig = cerberusSig();
  }

  function setSubModal(sm) {
    subModal = sm;
    renderModal();
    if (sm && sm.type === 'pinSetup') {
      const el = document.getElementById('svPinNew1');
      if (el) try { el.focus(); } catch (_) {}
    }
  }

  function closeSub() {
    subModal = null;
    renderModal();
  }

  /* Nút "bấm 2 lần để xác nhận" — đổi chữ tại chỗ, tự trả về sau 3 giây */
  function confirmTwice(btn) {
    if (btn._svArmed) {
      clearTimeout(btn._svArmTimer);
      btn._svArmed = false;
      return true;
    }
    const original = btn.innerHTML;
    btn._svArmed = true;
    btn.classList.add('armed');
    btn.innerHTML = btn.getAttribute('data-label') || '⚠️ Bấm lại để xác nhận';
    btn._svArmTimer = setTimeout(function () {
      btn._svArmed = false;
      btn.classList.remove('armed');
      btn.innerHTML = original;
    }, 3000);
    return false;
  }

  function val(id) {
    const el = document.getElementById(id);
    return el ? el.value : '';
  }

  let lastActionTs = 0;
  function throttleAction(ms) {
    const now = Date.now();
    if (now - lastActionTs < (ms || 350)) return false;
    lastActionTs = now;
    return true;
  }

  function buildReceiptText() {
    const preset = BINGO_PRESETS[data.bingo.activeLevel] || BINGO_PRESETS.starter;
    return [
      '🧾 INKDAY CERBERUS VAULT — BIÊN LAI CHIẾN THẮNG BINGO',
      'Bảng thử thách: ' + preset.name + ' (' + preset.total.toLocaleString('vi-VN') + 'đ)',
      'Ô hoàn tất: ' + preset.cells.length + '/' + preset.cells.length + ' (100%)',
      'Ngày cấp phiếu: ' + todayStr(0),
      'Chuỗi hiện tại: ' + (data.discipline.streak || 0) + ' ngày',
      '★ ĐÃ ĐƯỢC 3 ĐẦU CERBERUS CHỨNG NHẬN ★'
    ].join('\n');
  }

  function bingoTap(idx) {
    const lvKey = BINGO_PRESETS[data.bingo.activeLevel] ? data.bingo.activeLevel : 'starter';
    const preset = BINGO_PRESETS[lvKey];
    if (!(idx >= 0 && idx < preset.cells.length)) return;
    const checked = data.bingo.checked[lvKey];
    if (checked[idx]) { toast('✅ Ô này đã gạch ngày ' + checked[idx] + ' rồi nha!'); return; }
    const now = Date.now();
    if (bingoArmedIdx !== idx || now > bingoArmedUntil) {
      bingoArmedIdx = idx;
      bingoArmedUntil = now + 3000;
      playSfx('tap');
      renderModal({ keep: true });
      setTimeout(function () {
        if (bingoArmedIdx === idx && Date.now() > bingoArmedUntil - 50) {
          bingoArmedIdx = -1;
          if (isModalOpen() && activeTab === 'stats' && !subModal) renderModal({ keep: true });
        }
      }, 3100);
      return;
    }
    bingoArmedIdx = -1;
    const jar = findJar(data.bingo.targetJarId) || data.jars[0];
    if (!jar) return;
    const amt = preset.cells[idx];
    if (!depositToJar(jar.id, amt, '🎯 Bingo ' + preset.name + ' — ô ' + (idx + 1), 'bingo', { batch: true })) return;
    checked[idx] = todayStr(0);
    const doneAll = Object.keys(checked).length >= preset.cells.length;
    if (doneAll) {
      data.bingo.completedCount[lvKey] = (data.bingo.completedCount[lvKey] || 0) + 1;
      setCerberusReaction('happy', '🎉 BINGO!! Hoàn thành trọn bảng ' + preset.name + '! Cả 3 đầu hú vang!', 6500);
      playSfx('boss');
      toast('🎉 Hoàn thành bảng Bingo ' + preset.name + '! Mở Phiếu Thành Tích Retro để khoe nhé!');
    } else {
      setCerberusReaction('happy', 'Gạch ô +' + fmtMoney(amt, true) + ' vào ' + jar.name + '! Gâu gâu ★', 3500);
      playSfx('check');
    }
    saveData();
    renderModal({ keep: true });
  }

  function handleAction(act, btn) {
    const id = btn.getAttribute('data-id') || '';
    const v = btn.getAttribute('data-val') || '';

    switch (act) {
      case 'closeModal': closeVaultModal(); return;
      case 'closeSub': closeSub(); return;
      case 'privacy':
        if (isPrivate()) { data.security.privacyMode = false; autoHidden = false; }
        else data.security.privacyMode = true;
        saveData(true);
        playSfx('tap');
        renderModal({ keep: true });
        return;
      case 'relock':
        pinUnlocked = false; pinBuffer = ''; pinErrorMsg = ''; subModal = null;
        playSfx('tap');
        renderModal();
        return;
      case 'key':
        playSfx('tap');
        pressPinKey(v);
        renderModal();
        return;
      case 'tab':
        if (['jars', 'jail', 'stats', 'discipline'].indexOf(v) < 0) return;
        activeTab = v; subModal = null; bingoArmedIdx = -1;
        playSfx('tap');
        renderModal();
        return;
      case 'cerb': {
        const mood = getCerberusMood();
        const pool = CERB_QUIPS[mood] || CERB_QUIPS.guard;
        const line = pool[Math.floor(Math.random() * pool.length)];
        setCerberusReaction(mood, line, 4000);
        playSfx(mood === 'furious' ? 'boss' : 'poke');
        updateCerberusCard();
        return;
      }

      /* ---- Tab 1: Hũ tiền ---- */
      case 'addJar': setSubModal({ type: 'jarForm', jarId: null }); return;
      case 'editJar': if (findJar(id)) setSubModal({ type: 'jarForm', jarId: id }); return;
      case 'pinJar':
        data.jars.forEach(function (j) { j.pinned = (j.id === id) ? !j.pinned : false; });
        playSfx('tap');
        saveData();
        renderModal({ keep: true });
        return;
      case 'openDeposit':
        if (!findJar(id)) return;
        depositSelectedTag = DEPOSIT_TAGS[0];
        setSubModal({ type: 'deposit', jarId: id });
        return;
      case 'quickAmt': {
        const inp = document.getElementById('svDepAmt');
        if (!inp) return;
        const cur = Math.round(Number(inp.value) || 0);
        inp.value = String(cur + Math.round(Number(v) || 0));
        playSfx('tap');
        return;
      }
      case 'depTag': {
        depositSelectedTag = v;
        const note = document.getElementById('svDepNote');
        if (note) note.value = v;
        btn.parentNode.querySelectorAll('.sv-chip').forEach(function (c) { c.classList.toggle('active', c === btn); });
        return;
      }
      case 'depConfirm': {
        if (!subModal || subModal.type !== 'deposit' || !throttleAction()) return;
        const amt = Math.round(Number(val('svDepAmt')) || 0);
        if (amt < 1000) { toast('⚠️ Số tiền tối thiểu 1.000đ nha!'); return; }
        const note = String(val('svDepNote')).trim().slice(0, 120) || depositSelectedTag;
        if (depositToJar(subModal.jarId, amt, note, 'deposit')) {
          subModal = null;
          renderModal();
        }
        return;
      }
      case 'openWithdraw':
        if (findJar(id)) setSubModal({ type: 'withdraw', jarId: id });
        return;
      case 'wdConfirm': {
        if (!subModal || subModal.type !== 'withdraw' || !throttleAction(600)) return;
        const ok = requestOrExecuteWithdraw(subModal.jarId, Number(val('svWdAmt')), val('svWdReason'));
        if (ok) { subModal = null; renderModal(); }
        return;
      }
      case 'cancelPw': cancelPendingWithdraw(id); return;
      case 'execPw':
        if (!confirmTwice(btn)) return;
        finalizePendingWithdraw(id);
        return;
      case 'settle':
        if (!confirmTwice(btn)) return;
        settleCompletedJar(id);
        return;
      case 'splitApply': {
        if (!throttleAction(600)) return;
        const total = Math.round(Number(val('svSplitAmount')) || 0);
        const pv = Math.round(Number(val('svSpV')) || 0);
        const pe = Math.round(Number(val('svSpE')) || 0);
        const pr = Math.round(Number(val('svSpR')) || 0);
        if (total < 1000) { toast('⚠️ Nhập số tiền cần chia (≥ 1.000đ)!'); return; }
        if (pv < 0 || pe < 0 || pr < 0 || pv + pe + pr !== 100) { toast('⚠️ Tổng 3 tỷ lệ phải đúng 100% (đang là ' + (pv + pe + pr) + '%).'); return; }
        if (applyAutoSplit(total, pv, pe, pr)) renderModal();
        return;
      }
      case 'jfSave': {
        if (!subModal || subModal.type !== 'jarForm') return;
        const editing = subModal.jarId ? findJar(subModal.jarId) : null;
        const tierEl = document.getElementById('svJfTier');
        const ok = saveJarForm({
          jarId: subModal.jarId,
          icon: val('svJfIcon'),
          tier: editing && tierEl && tierEl.disabled ? editing.tier : val('svJfTier'),
          name: val('svJfName'),
          target: val('svJfTarget'),
          deadline: val('svJfDeadline')
        });
        if (ok) {
          ensureTargets();
          playSfx('check');
          saveData();
          toast('💾 Đã lưu hũ!');
          subModal = null;
          renderModal();
        }
        return;
      }
      case 'jfDel':
        if (!subModal || subModal.type !== 'jarForm') return;
        if (!confirmTwice(btn)) return;
        if (deleteEmptyJar(subModal.jarId)) {
          saveData();
          toast('🗑️ Đã xóa hũ rỗng.');
          subModal = null;
          renderModal();
        } else {
          toast('⚠️ Chỉ xóa được hũ đang rỗng và phải còn ít nhất 1 hũ.');
        }
        return;

      /* ---- Tab 2: Nhà giam & Swear Jar ---- */
      case 'jailAdd':
        if (!throttleAction()) return;
        if (addJailItem(val('svJailName'), val('svJailPrice'), val('svJailNote'))) renderModal();
        return;
      case 'jailSave': {
        const it = data.jailItems.find(function (x) { return x.id === id; });
        if (!it || it.status !== 'jailed') return;
        it.status = 'saved';
        it.resolvedAt = Date.now();
        data.stats.escapedSpendTotal = (data.stats.escapedSpendTotal || 0) + it.price;
        data.stats.escapedCount = (data.stats.escapedCount || 0) + 1;
        data.logs.unshift({
          id: uid('log'), ts: Date.now(), date: todayStr(0), type: 'jail_saved', jarId: '',
          jarName: 'Nhà Giam', amount: it.price,
          note: '💪 Cai mua thành công món "' + it.name + '"', locked: false, virtual: true
        });
        setCerberusReaction('happy', 'QUÁ DỮ!! Cai thành công "' + it.name + '", thoát tiêu hoang ' + fmtMoney(it.price, true) + '!! ★', 5000);
        playSfx('check');
        saveData();
        toast('💪 Đã cộng ' + fmtMoney(it.price, true) + ' vào Quỹ Thoát Tiêu Hoang!');
        renderModal({ keep: true });
        return;
      }
      case 'jailBuy': {
        const it = data.jailItems.find(function (x) { return x.id === id; });
        if (!it || it.status !== 'jailed' || Date.now() < it.unlockAt) return;
        it.status = 'bought';
        it.resolvedAt = Date.now();
        playSfx('tap');
        saveData();
        toast('🛍️ Đã duyệt mua "' + it.name + '" sau khi hết thời gian suy nghĩ.');
        renderModal({ keep: true });
        return;
      }
      case 'swear':
        applySwear(id);
        renderModal({ keep: true });
        return;
      case 'swearAdd': {
        const label = String(val('svNewSwearLabel')).trim().slice(0, 60);
        const amt = Math.round(Number(val('svNewSwearAmt')) || 0);
        if (!label || amt < 1000) { toast('⚠️ Nhập tên tội và số tiền phạt (≥ 1.000đ)!'); return; }
        if (data.swearRules.length >= 20) { toast('⚠️ Tối đa 20 luật phạt cho gọn nhé!'); return; }
        data.swearRules.push({ id: uid('sw'), icon: '⚡', label: label, amount: amt });
        saveData();
        toast('➕ Đã thêm luật phạt mới!');
        renderModal();
        return;
      }
      case 'swearEdit':
        if (data.swearRules.some(function (r) { return r.id === id; })) setSubModal({ type: 'swearForm', ruleId: id });
        return;
      case 'swSave': {
        if (!subModal || subModal.type !== 'swearForm') return;
        const rule = data.swearRules.find(function (r) { return r.id === subModal.ruleId; });
        const label = String(val('svSwLabel')).trim().slice(0, 60);
        const amt = Math.round(Number(val('svSwAmt')) || 0);
        if (!rule || !label || amt < 1000) { toast('⚠️ Nhập tên tội và số tiền phạt (≥ 1.000đ)!'); return; }
        rule.label = label;
        rule.amount = amt;
        rule.icon = String(val('svSwIcon')).trim().slice(0, 8) || '⚡';
        saveData();
        toast('💾 Đã lưu luật phạt.');
        subModal = null;
        renderModal();
        return;
      }
      case 'swearDel':
        if (data.swearRules.length <= 1) { toast('⚠️ Giữ lại ít nhất 1 luật phạt nha!'); return; }
        if (!confirmTwice(btn)) return;
        data.swearRules = data.swearRules.filter(function (r) { return r.id !== id; });
        saveData();
        toast('🗑️ Đã xóa luật phạt.');
        renderModal({ keep: true });
        return;

      /* ---- Tab 3: Bingo ---- */
      case 'bingoLv':
        if (!BINGO_PRESETS[v]) return;
        data.bingo.activeLevel = v; bingoArmedIdx = -1;
        saveData(true);
        playSfx('tap');
        renderModal({ keep: true });
        return;
      case 'bingoCell': bingoTap(Math.round(Number(v))); return;
      case 'bingoReceipt': setSubModal({ type: 'receipt' }); return;
      case 'copyReceipt':
        copyText(buildReceiptText()).then(function (ok) { toast(ok ? '📋 Đã sao chép phiếu!' : '⚠️ Trình duyệt chặn sao chép, hãy chụp màn hình phiếu nhé.'); });
        return;
      case 'bingoReset': {
        if (!confirmTwice(btn)) return;
        const lv = BINGO_PRESETS[data.bingo.activeLevel] ? data.bingo.activeLevel : 'starter';
        data.bingo.checked[lv] = {};
        bingoArmedIdx = -1;
        saveData();
        toast('🔄 Đã làm mới bảng Bingo — chơi vòng mới thôi!');
        renderModal({ keep: true });
        return;
      }

      /* ---- Tab 4: Kỷ luật, PIN, nhật ký, sao lưu ---- */
      case 'saveCfg': {
        const d = data.discipline;
        d.dailyQuota = Math.max(0, Math.min(1e9, Math.round(Number(val('svCfgQuota')) || 0)));
        const co = Number(val('svCfgCutoff'));
        d.cutoffHour = Math.max(0, Math.min(23, isFinite(co) && val('svCfgCutoff') !== '' ? Math.round(co) : 22));
        d.unit1Name = String(val('svCfgU1N')).trim().slice(0, 30) || 'Trà sữa';
        d.unit1Price = Math.max(1000, Math.round(Number(val('svCfgU1P')) || 35000));
        d.unit2Name = String(val('svCfgU2N')).trim().slice(0, 30) || 'Ngày ăn';
        d.unit2Price = Math.max(1000, Math.round(Number(val('svCfgU2P')) || 100000));
        const rc = document.getElementById('svCfgRewardCoins');
        d.rewardCoinsEnabled = !!(rc && rc.checked);
        playSfx('check');
        saveData();
        toast('💾 Đã lưu thiết lập Thiết Quân Luật!');
        renderModal();
        return;
      }
      case 'setPin': setSubModal({ type: 'pinSetup' }); return;
      case 'pinSave': {
        const p1 = String(val('svPinNew1')), p2 = String(val('svPinNew2'));
        if (!/^\d{4}$/.test(p1)) { toast('⚠️ PIN phải đúng 4 chữ số!'); return; }
        if (p1 !== p2) { toast('⚠️ Hai lần nhập PIN chưa khớp!'); return; }
        setNewPin(p1);
        pinUnlocked = true;
        saveData();
        toast('🔐 Đã cài PIN 4 số cho Két Sắt!');
        subModal = null;
        renderModal();
        return;
      }
      case 'clearPin':
        if (!confirmTwice(btn)) return;
        data.security.pinHash = '';
        data.security.pinSalt = '';
        data.security.pinFailCount = 0;
        data.security.pinLockedUntil = 0;
        pinUnlocked = true;
        saveData();
        toast('🔓 Đã gỡ mã PIN Két Sắt.');
        renderModal();
        return;
      case 'openAdjust': setSubModal({ type: 'adjust' }); return;
      case 'adjConfirm': {
        if (!throttleAction(600)) return;
        if (applyAdjustment(val('svAdjJar'), Number(val('svAdjSign')) < 0 ? -1 : 1, Number(val('svAdjAmt')), val('svAdjNote'))) {
          playSfx('check');
          saveData();
          toast('⚖️ Đã ghi bút toán điều chỉnh vào Nhật ký kiểm toán.');
          subModal = null;
          renderModal();
        }
        return;
      }
      case 'logFilter': logFilter = v; logLimit = 40; renderModal({ keep: true }); return;
      case 'logMore': logLimit += 40; renderModal({ keep: true }); return;
      case 'exportJson': exportJsonBackup(); return;
      case 'copyJson':
        copyText(buildExportJson()).then(function (ok) { toast(ok ? '📋 Đã sao chép JSON sao lưu!' : '⚠️ Trình duyệt chặn sao chép, hãy dùng nút Xuất JSON.'); });
        return;
      case 'exportCsv': exportCsvLogs(); return;
      case 'importJson': {
        const fi = document.getElementById('svImportFileInput');
        if (fi) { fi.value = ''; fi.click(); }
        return;
      }
      case 'importConfirm':
        if (!subModal || subModal.type !== 'confirmImport') return;
        commitImport(subModal.parsed);
        subModal = null;
        activeTab = 'jars';
        setCerberusReaction('happy', 'Đã nạp lại sổ két từ file sao lưu! Đếm lại coi đủ chưa nha ★', 4500);
        toast('📥 Nhập dữ liệu thành công!');
        renderModal();
        return;
      case 'undoImport':
        if (!confirmTwice(btn)) return;
        if (undoLastImport()) toast('↩️ Đã hoàn tác về dữ liệu trước khi nhập.');
        renderModal();
        return;
      default: return;
    }
  }

  let modalBound = false;
  function bindModalOnce(modal) {
    if (modalBound) return;
    modalBound = true;

    modal.addEventListener('click', function (e) {
      if (e.target === modal) { closeVaultModal(); return; }
      if (e.target && e.target.id === 'svSubBackdrop') { closeSub(); return; }
      const btn = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
      if (!btn || !modal.contains(btn) || btn.disabled) return;
      resetIdleAutoHide();
      try {
        handleAction(btn.getAttribute('data-act'), btn);
      } catch (err) {
        if (window.console && console.error) console.error('[InkDaySavings]', err);
        toast('⚠️ Có lỗi nhỏ xảy ra, thử lại nhé!');
      }
    });

    // Live feedback trong form (đếm ký tự bản khai, quy đổi đau tim, tổng tỷ lệ chia)
    modal.addEventListener('input', function (e) {
      resetIdleAutoHide();
      const t = e.target;
      if (!t || !t.id) return;
      if (t.id === 'svWdReason') {
        const need = Number(t.getAttribute('data-need')) || 30;
        const len = t.value.trim().length;
        const cc = document.getElementById('svWdCharCount');
        if (cc) {
          cc.textContent = len + '/' + need + ' ký tự' + (len >= need ? ' ✔' : '');
          cc.style.color = len >= need ? '#2D7A1E' : '';
        }
      } else if (t.id === 'svWdAmt') {
        const pb = document.getElementById('svWdPainBox');
        if (pb) {
          const p = convertToPainUnits(Math.round(Number(t.value) || 0));
          pb.textContent = '💔 Quy đổi đau tim: ' + p.u1Text + ' · ' + p.u2Text + ' · Đẩy lùi mục tiêu thêm ~' + p.delayDays + ' ngày!';
        }
      } else if (t.id === 'svSpV' || t.id === 'svSpE' || t.id === 'svSpR') {
        const sum = Math.round(Number(val('svSpV')) || 0) + Math.round(Number(val('svSpE')) || 0) + Math.round(Number(val('svSpR')) || 0);
        const el = document.getElementById('svSplitSum');
        if (el) {
          el.textContent = 'Tổng tỷ lệ: ' + sum + '%' + (sum === 100 ? ' ✔' : ' (cần đúng 100%)');
          el.style.color = sum === 100 ? '#2D7A1E' : '#C92A3E';
        }
      }
    });

    modal.addEventListener('change', function (e) {
      const t = e.target;
      if (!t || !t.id) return;
      resetIdleAutoHide();
      if (t.id === 'svSwearTarget') {
        data.swearTargetJarId = t.value; saveData();
      } else if (t.id === 'svBingoTarget') {
        data.bingo.targetJarId = t.value; saveData();
      } else if (t.id === 'svCfgAutoHide') {
        data.security.autoHide = !!t.checked; saveData(true);
        if (!t.checked) autoHidden = false;
        resetIdleAutoHide();
      } else if (t.id === 'svImportFileInput') {
        const f = t.files && t.files[0];
        prepareImport(f);
      }
    });

    // render nền bị hoãn (do đang gõ) sẽ chạy ngay khi rời ô nhập
    modal.addEventListener('focusout', function () {
      setTimeout(function () {
        if (pendingBgRender && isModalOpen() && !isEditingInside(modal)) renderModal({ keep: true });
      }, 60);
    });

    modal.addEventListener('pointerdown', resetIdleAutoHide, { passive: true });
    modal.addEventListener('keydown', function (e) {
      resetIdleAutoHide();
      if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('data-act') === 'cerb' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        handleAction('cerb', e.target);
      }
    });
  }

  /* ---- Đồng hồ nền: DUY NHẤT 1 setInterval cho cả modal (dừng hẳn khi đóng) ---- */
  function startModalTickers() {
    if (tickTimer) return;
    let lastSecTs = 0;
    let lastDay = todayStr(0);
    let lastSync = Date.now();
    tickTimer = setInterval(function () {
      const modal = getModalEl();
      if (!modal || !modal.classList.contains('open')) { stopModalTickers(); return; }
      if (document.hidden) return;
      const now = Date.now();

      // Pixel Cerberus 2 khung (chỉ khi đang ở chế độ Pixel)
      if (now - lastPixelTs >= 620) {
        lastPixelTs = now;
        if (document.documentElement.classList.contains('px-mode')) {
          cerbFrame = (cerbFrame + 1) % 2;
          const host = modal.querySelector('#svCerbPixelHost');
          if (host) host.innerHTML = buildCerberusPixelSvg(getCerberusMood(), cerbFrame);
        }
      }

      if (now - lastSecTs < 1000) return;
      lastSecTs = now;

      // Qua nửa đêm: tính lại nợ/streak và dựng lại
      const dayNow = todayStr(0);
      if (dayNow !== lastDay) {
        lastDay = dayNow;
        renderModal({ keep: true });
        return;
      }

      if (isLockedNow()) {
        const lockMs = pinLockRemainingMs();
        const msg = document.getElementById('svPinMsg');
        if (lockMs > 0 && msg) msg.textContent = '⏳ Đang khóa tạm, thử lại sau ' + Math.ceil(lockMs / 1000) + ' giây…';
        else if (lockMs <= 0 && modal.querySelector('.sv-key[disabled]')) { pinErrorMsg = ''; renderModal(); }
        return;
      }

      // Đếm ngược; hết hạn thì dựng lại để mở khóa nút
      let needRefresh = false;
      modal.querySelectorAll('.sv-countdown[data-unlock]').forEach(function (el) {
        const unlock = Number(el.getAttribute('data-unlock')) || 0;
        const left = unlock - now;
        if (left <= 0) {
          if (el.getAttribute('data-unlocked') !== '1') needRefresh = true;
          el.textContent = el.getAttribute('data-prefix') === '' ? '🔓 ĐÃ HẾT 24H' : '🔓 Đã hết hạn giam!';
        } else {
          el.textContent = (el.getAttribute('data-prefix') === '' ? '⏳ ' : (el.getAttribute('data-prefix') || '⏳ ')) + fmtDuration(left);
        }
      });
      if (needRefresh) { renderModal({ keep: true }); return; }

      // Hết thời gian phản ứng tạm / đổi tâm trạng -> chỉ thay thẻ Cerberus
      if (cerberusSig() !== lastCerbSig) updateCerberusCard();

      // Nhận bản dữ liệu mới hơn từ cloud/tab khác (mỗi ~6 giây, không làm khi đang mở form phụ)
      if (now - lastSync > 6000) {
        lastSync = now;
        if (!subModal && refreshFromSources()) renderModal({ keep: true });
      }
    }, 310);
  }

  function stopModalTickers() {
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  }

  function resetIdleAutoHide() {
    clearTimeout(idleTimer);
    idleTimer = null;
    if (!isModalOpen() || !data.security.autoHide || data.security.privacyMode || autoHidden) return;
    idleTimer = setTimeout(function () {
      idleTimer = null;
      if (isModalOpen() && data.security.autoHide && !data.security.privacyMode) {
        autoHidden = true;
        renderModal({ keep: true });
      }
    }, 30000);
  }

  function openVaultModal() {
    let modal = getModalEl();
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'svVaultModal';
      document.body.appendChild(modal);
    }
    bindModalOnce(modal);
    try { lastFocusEl = document.activeElement; } catch (_) { lastFocusEl = null; }
    refreshFromSources();
    autoHidden = false;
    subModal = null;
    bingoArmedIdx = -1;
    pendingBgRender = false;
    if (!data.security.pinHash) pinUnlocked = true;
    modal.classList.add('open');
    renderModal();
    resetIdleAutoHide();
    const cb = modal.querySelector('[data-act="closeModal"]');
    if (cb) try { cb.focus({ preventScroll: true }); } catch (_) {}
  }

  function closeVaultModal() {
    const modal = getModalEl();
    if (modal) modal.classList.remove('open');
    subModal = null;
    pendingBgRender = false;
    stopModalTickers();
    clearTimeout(idleTimer);
    idleTimer = null;
    autoHidden = false;
    pinBuffer = '';
    pinErrorMsg = '';
    if (data.security.pinHash) pinUnlocked = false;
    if (modal) modal.innerHTML = ''; // không để số dư nằm lại trong DOM khi đã đóng
    try { if (lastFocusEl && lastFocusEl.focus) lastFocusEl.focus({ preventScroll: true }); } catch (_) {}
    lastFocusEl = null;
    updateTrayBadge();
  }

  /* ==========================================================================
     PHẦN 8: TỰ ĐỘNG GẮN VÀO KHAY TIỆN ÍCH (#inkdayUtilityTray) + WATCHDOG
     ========================================================================== */
  function getAlertBadgeCount() {
    let n = data.pendingWithdraws.length;
    if (getTotalDebtNow() > 0) n++;
    return n;
  }

  function updateTrayBadge() {
    const btn = document.getElementById('svTrayBtn');
    if (!btn) return;
    const n = getAlertBadgeCount();
    const label = '🏦 Két Sắt' + (n > 0 ? ' <span class="sv-tray-dot">' + n + '</span>' : '');
    if (btn.getAttribute('data-sv-sig') !== label) {
      btn.setAttribute('data-sv-sig', label);
      btn.innerHTML = label;
      btn.setAttribute('aria-label', 'Két Sắt Tiết Kiệm' + (n > 0 ? ', có ' + n + ' cảnh báo' : ''));
    }
  }

  function findUtilityButtonHost(tray) {
    if (!tray) return null;
    // Tìm nhóm chứa các nút tiện ích (Phố Xu, Sổ Có Hồn, Túi Mù, Boss...)
    const btns = Array.from(tray.querySelectorAll('button')).filter(function (b) {
      if (b.id === 'svTrayBtn') return false;
      const t = (b.textContent || '').trim();
      return !/^(Đóng|✕|×|Tiện ích)/i.test(t);
    });
    if (btns.length > 0) {
      const counts = new Map();
      btns.forEach(function (b) {
        const p = b.parentElement;
        if (p) counts.set(p, (counts.get(p) || 0) + 1);
      });
      let bestParent = null, bestC = 0;
      counts.forEach(function (c, p) { if (c > bestC) { bestC = c; bestParent = p; } });
      return { host: bestParent, sampleBtn: btns[0] };
    }
    return { host: tray, sampleBtn: null };
  }

  function mountTrayButton() {
    if (!document.body) return;
    const tray = document.getElementById('inkdayUtilityTray');
    let btn = document.getElementById('svTrayBtn');

    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'svTrayBtn';
      btn.title = 'Két Sắt Tiết Kiệm Thiết Quân Luật & Chó 3 Đầu Cerberus';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        playSfx('tap');
        openVaultModal();
      });
    }

    if (tray) {
      const target = findUtilityButtonHost(tray);
      if (target && target.host) {
        btn.classList.remove('sv-floating-fallback');
        if (target.sampleBtn) {
          // Kế thừa class nút của khay Tiện ích (sketch-btn / tidy-adopted-btn...) để ăn 100% style gốc + pixel + cozy
          const cls = Array.from(target.sampleBtn.classList).filter(function (c) {
            return c !== 'primary' && c !== 'active' && c !== 'px-dark-ink' && c !== 'sv-floating-fallback';
          });
          const want = cls.join(' ') || 'sketch-btn';
          if (btn.className !== want) btn.className = want;
        } else if (!btn.className) {
          btn.className = 'sketch-btn';
        }
        if (btn.parentNode !== target.host) target.host.appendChild(btn);
      }
    } else if (!document.body.contains(btn)) {
      btn.className = 'sv-floating-fallback';
      document.body.appendChild(btn);
    }

    updateTrayBadge();
    try {
      if (window.InkDayPixelTheme && typeof window.InkDayPixelTheme.fixButtons === 'function') {
        window.InkDayPixelTheme.fixButtons();
      }
    } catch (_) {}
  }

  let mountRaf = 0;
  function scheduleMount() {
    if (mountRaf) return;
    const raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
    mountRaf = raf(function () {
      mountRaf = 0;
      mountTrayButton();
    });
  }

  let bootDone = false;
  function bootSavings() {
    if (bootDone) return;
    bootDone = true;
    injectStyles();
    ensureTargets();
    reconcileDebtAndStreak();
    mountTrayButton();

    // Watchdog: app render lại #inkdayUtilityTray thì tự gắn lại nút. Bỏ qua mutation nằm trong modal của mình.
    if (typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(function (muts) {
        const modal = getModalEl();
        if (modal && muts.every(function (m) { return modal.contains(m.target); })) return;
        const tray = document.getElementById('inkdayUtilityTray');
        const btn = document.getElementById('svTrayBtn');
        if (!btn || (tray && !tray.contains(btn))) scheduleMount();
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }

    // Tự che số dư khi chuyển tab / app xuống nền (không ghi vào dữ liệu)
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && data.security.autoHide && !data.security.privacyMode && isModalOpen()) {
        autoHidden = true;
        renderModal({ keep: true });
      }
    });

    document.addEventListener('keydown', function (e) {
      if (!isModalOpen()) return;
      if (e.key === 'Escape') {
        if (subModal) closeSub();
        else closeVaultModal();
        return;
      }
      // gõ PIN bằng bàn phím máy tính
      if (isLockedNow() && /^[0-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        pressPinKey(e.key);
        renderModal();
      } else if (isLockedNow() && e.key === 'Backspace') {
        pressPinKey('⌫');
        renderModal();
      }
    });

    // 1 nhịp nhẹ mỗi phút để huy hiệu cảnh báo (nợ bù sau giờ chốt, lệnh chờ...) luôn đúng dù chưa mở modal
    setInterval(function () {
      if (document.hidden) return;
      try {
        reconcileDebtAndStreak();
        updateTrayBadge();
      } catch (_) {}
    }, 60000);

    [450, 1400, 3000].forEach(function (delay) {
      setTimeout(mountTrayButton, delay);
    });
  }

  window.InkDaySavings = {
    version: '2.0-vip-pro',
    open: openVaultModal,
    close: closeVaultModal,
    mountButton: mountTrayButton,
    getData: function () { return data; },
    exportJson: exportJsonBackup,
    refresh: function () { renderModal({ keep: true }); updateTrayBadge(); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSavings);
  } else {
    bootSavings();
  }
})();
