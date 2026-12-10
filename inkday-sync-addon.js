/* ==========================================================================
   InkDay Cloud Sync Add-on V2 (Smart Merge + Chống đè mất đồ)
   - Bỏ qua các phím UI cục bộ (Thu gọn Tiện ích, Đếm ngược) để tránh đẩy bản cũ
   - Chặn đẩy lên mây trước khi tải xong bản đồng bộ đầu tiên lúc mở app
   - Gộp thông minh (Smart Merge): KHÔNG BAO GIỜ mất đồ/set/nền/túi mù đã mua
   ========================================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot
} from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js';

// FIREBASE CONFIG CỦA BẠN (GIỮ NGUYÊN 100%)
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAAMSZjgs312L68V6GvPbWJHDxO5OHNo8Y",
  authDomain: "plans-2009510.firebaseapp.com",
  projectId: "plans-2009510",
  storageBucket: "plans-2009510.firebasestorage.app",
  messagingSenderId: "812579191167",
  appId: "1:812579191167:web:41c1174fd709f48de0024a",
  measurementId: "G-9KLB808C2T"
};

const COLLECTION_NAME = 'inkday_users';
const INTERNAL_PREFIX = 'iks_';
const LAST_TS_KEY = 'iks_last_sync_ts';
const LAST_HASH_KEY = 'iks_last_sync_hash';
const DEVICE_ID_KEY = 'iks_device_id';

// Các key giao diện riêng từng máy -> tuyệt đối KHÔNG đồng bộ để khỏi đẩy đè nhầm
const IGNORED_UI_KEYS = new Set([
  'inkday_utility_tray_collapsed',
  'inkday_countdown_collapsed',
  'inkday_blink_mode'
]);

const origSetItem = Storage.prototype.setItem;
const origRemoveItem = Storage.prototype.removeItem;

const isIgnoredKey = (key = '') =>
  !key ||
  key.startsWith(INTERNAL_PREFIX) ||
  key.startsWith('firebase:') ||
  IGNORED_UI_KEYS.has(key);

const getDeviceId = () => {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    origSetItem.call(localStorage, DEVICE_ID_KEY, id);
  }
  return id;
};

const getLastSyncTs = () => Number(localStorage.getItem(LAST_TS_KEY) || 0);
const setLastSyncTs = (ts) => origSetItem.call(localStorage, LAST_TS_KEY, String(ts));
const getLastSyncHash = () => localStorage.getItem(LAST_HASH_KEY) || '';
const setLastSyncHash = (h) => origSetItem.call(localStorage, LAST_HASH_KEY, String(h));

const collectLocalPayload = () => {
  const payload = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key && !isIgnoredKey(key)) {
      payload[key] = localStorage.getItem(key);
    }
  }
  return payload;
};

const stableStringify = (obj = {}) => {
  const sorted = {};
  Object.keys(obj).sort().forEach((k) => {
    if (!isIgnoredKey(k)) sorted[k] = obj[k];
  });
  return JSON.stringify(sorted);
};

/* --- BỘ GỘP THÔNG MINH (SMART MERGE): KHÔNG BAO GIỜ MẤT ĐỒ ĐÃ MUA --- */
const unionArrays = (a, b) => Array.from(new Set([
  ...(Array.isArray(a) ? a : []),
  ...(Array.isArray(b) ? b : [])
]));

const safeParseJson = (str) => {
  try {
    return typeof str === 'string' ? JSON.parse(str) : null;
  } catch {
    return null;
  }
};

const mergePlannerJson = (localStr, cloudStr, preferCloud) => {
  const loc = safeParseJson(localStr);
  const cld = safeParseJson(cloudStr);
  if (!loc) return cloudStr;
  if (!cld) return localStr;

  const winner = preferCloud ? cld : loc;
  const loser = preferCloud ? loc : cld;
  const merged = { ...loser, ...winner };

  // Luôn cộng gộp tất cả phụ kiện, set đồ, phông nền & lịch sử chuỗi từ cả 2 máy
  merged.ownedAccessories = unionArrays(loc.ownedAccessories, cld.ownedAccessories);
  merged.sealOwned = unionArrays(loc.sealOwned, cld.sealOwned);
  merged.swanOwned = unionArrays(loc.swanOwned, cld.swanOwned);
  merged.planLogDates = unionArrays(loc.planLogDates, cld.planLogDates).sort();
  merged.maxStreak = Math.max(Number(loc.maxStreak || 0), Number(cld.maxStreak || 0));

  const locKd = loc.khoDo && typeof loc.khoDo === 'object' ? loc.khoDo : {};
  const cldKd = cld.khoDo && typeof cld.khoDo === 'object' ? cld.khoDo : {};
  const winKd = preferCloud ? cldKd : locKd;
  const losKd = preferCloud ? locKd : cldKd;

  merged.khoDo = {
    ...losKd,
    ...winKd,
    ownedSets: unionArrays(locKd.ownedSets, cldKd.ownedSets),
    ownedBgs: unionArrays(locKd.ownedBgs, cldKd.ownedBgs)
  };
  delete merged.khoDo.walletSync;

  return JSON.stringify(merged);
};

const mergeUpgradeJson = (localStr, cloudStr, preferCloud) => {
  const loc = safeParseJson(localStr);
  const cld = safeParseJson(cloudStr);
  if (!loc) return cloudStr;
  if (!cld) return localStr;

  const winner = preferCloud ? cld : loc;
  const loser = preferCloud ? loc : cld;
  const merged = { ...loser, ...winner };

  // Không bao giờ mất phụ kiện Túi Mù & quà Streak đã mở ở bất kỳ máy nào
  merged.inventory = unionArrays(loc.inventory, cld.inventory);
  merged.sealCompanion = Boolean(loc.sealCompanion || cld.sealCompanion);
  merged.lolitaOutfit = Boolean(loc.lolitaOutfit || cld.lolitaOutfit);
  merged.moodLog = { ...(loser.moodLog || {}), ...(winner.moodLog || {}) };
  merged.bonusCoins = 0;
  merged.coinsMigratedToMain = true;

  return JSON.stringify(merged);
};

const smartMergePayloads = (localPayload = {}, cloudPayload = {}, preferCloud = true) => {
  const allKeys = new Set([...Object.keys(localPayload), ...Object.keys(cloudPayload)]);
  const result = {};

  allKeys.forEach((key) => {
    if (isIgnoredKey(key)) return;
    const locVal = localPayload[key];
    const cldVal = cloudPayload[key];

    if (key === 'inkday_planner_v1') {
      result[key] = mergePlannerJson(locVal, cldVal, preferCloud);
    } else if (key === 'inkday_upgrade_v2_data') {
      result[key] = mergeUpgradeJson(locVal, cldVal, preferCloud);
    } else if (preferCloud) {
      if (typeof cldVal === 'string') result[key] = cldVal;
      else if (typeof locVal === 'string') result[key] = locVal;
    } else {
      if (typeof locVal === 'string') result[key] = locVal;
      else if (typeof cldVal === 'string') result[key] = cldVal;
    }
  });

  return result;
};

// --- GIAO DIỆN ĐỒNG BỘ PHONG CÁCH INKDAY ---
const injectStyles = () => {
  if (document.getElementById('iks-styles')) return;
  const style = document.createElement('style');
  style.id = 'iks-styles';
  style.textContent = `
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
    .iks-fab {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 9px 14px;
      background: #d8ebff;
      color: #2b2b2b;
      border: 2px solid #2b2b2b;
      border-radius: 999px;
      box-shadow: 3px 3px 0 #2b2b2b;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.12s ease, box-shadow 0.12s ease;
      font-family: inherit;
    }
    .iks-fab:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 #2b2b2b; }
    .iks-fab:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #2b2b2b; }
    .iks-fab-ok { background: #d8f3dc; }
    .iks-fab-busy { background: #fff3b0; }

    .iks-overlay {
      position: fixed;
      inset: 0;
      background: rgba(43, 43, 43, 0.35);
      backdrop-filter: blur(2px);
      z-index: 9996;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      font-family: inherit;
    }
    .iks-overlay.iks-open { display: flex; }

    .iks-card {
      width: 100%;
      max-width: 390px;
      background: #fffdf7;
      color: #2b2b2b;
      border: 2.5px solid #2b2b2b;
      border-radius: 20px;
      box-shadow: 6px 6px 0 #2b2b2b;
      padding: 18px;
    }
    .iks-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 10px;
      margin-bottom: 12px;
      border-bottom: 2px dashed rgba(43, 43, 43, 0.2);
    }
    .iks-title { margin: 0; font-size: 17px; font-weight: 800; }
    .iks-close {
      width: 30px; height: 30px;
      border-radius: 50%;
      border: 2px solid #2b2b2b;
      background: #fff;
      color: #2b2b2b;
      font-weight: 800;
      cursor: pointer;
    }
    .iks-field {
      width: 100%;
      box-sizing: border-box;
      padding: 10px 12px;
      margin-bottom: 10px;
      border: 2px solid #2b2b2b;
      border-radius: 12px;
      background: #fff;
      color: #2b2b2b;
      font-family: inherit;
      font-size: 14px;
      outline: none;
    }
    .iks-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 6px;
    }
    .iks-btn {
      flex: 1;
      min-width: 120px;
      padding: 9px 12px;
      border: 2px solid #2b2b2b;
      border-radius: 12px;
      background: #ffd6e7;
      color: #2b2b2b;
      font-family: inherit;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 2px 2px 0 #2b2b2b;
    }
    .iks-btn:active { transform: translate(1px, 1px); box-shadow: 1px 1px 0 #2b2b2b; }
    .iks-btn-blue { background: #d8ebff; }
    .iks-btn-mint { background: #d8f3dc; }
    .iks-btn-ghost { background: #fff; }
    .iks-btn-danger { background: #ffe0e0; }

    .iks-box {
      padding: 11px 12px;
      border: 2px solid #2b2b2b;
      border-radius: 14px;
      background: #fff;
      font-size: 13px;
      margin-bottom: 12px;
      line-height: 1.5;
    }
    .iks-note {
      font-size: 12px;
      opacity: 0.8;
      margin: 8px 0 0;
      line-height: 1.45;
    }
    .iks-err {
      color: #b00020;
      font-size: 12.5px;
      font-weight: 700;
      margin: 6px 0 0;
      min-height: 18px;
    }

    #iks-toast {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translate(-50%, 16px);
      background: #2b2b2b;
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
    #iks-toast.iks-show { opacity: 1; transform: translate(-50%, 0); }

    @media (max-width: 600px) {
      #ikf-dock { right: 12px; bottom: 14px; }
      .iks-fab { padding: 8px 12px; font-size: 12px; }
    }
  `;
  document.head.appendChild(style);
};

const showToast = (msg) => {
  let toast = document.getElementById('iks-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'iks-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('iks-show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('iks-show'), 3000);
};

const translateAuthError = (err) => {
  const code = err?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return 'Sai email hoặc mật khẩu rồi bạn ơi.';
  }
  if (code.includes('email-already-in-use')) {
    return 'Email này đã đăng ký rồi — bạn bấm nút Đăng nhập nha!';
  }
  if (code.includes('weak-password')) {
    return 'Mật khẩu cần tối thiểu 6 ký tự nha.';
  }
  if (code.includes('invalid-email')) {
    return 'Email chưa đúng định dạng.';
  }
  if (code.includes('permission-denied')) {
    return 'Firestore chặn quyền truy cập — kiểm tra lại tab Rules và nhớ bấm Publish nha!';
  }
  return `Lỗi: ${err?.message || 'Không rõ nguyên nhân'}`;
};

// --- KHỞI TẠO ĐỒNG BỘ ---
const bootSync = () => {
  injectStyles();

  let dock = document.getElementById('ikf-dock');
  if (!dock) {
    dock = document.createElement('div');
    dock.id = 'ikf-dock';
    document.body.appendChild(dock);
  }

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'iks-fab';
  fab.textContent = '☁️ Đồng bộ';
  dock.prepend(fab);

  const overlay = document.createElement('div');
  overlay.className = 'iks-overlay';
  overlay.innerHTML = `
    <div class="iks-card" role="dialog" aria-label="Đồng bộ đám mây InkDay">
      <div class="iks-head">
        <h3 class="iks-title">☁️ Đồng bộ Lap & Điện thoại</h3>
        <button type="button" class="iks-close" id="iks-close">✕</button>
      </div>
      <div id="iks-body"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  const bodyEl = overlay.querySelector('#iks-body');
  overlay.querySelector('#iks-close').addEventListener('click', () => overlay.classList.remove('iks-open'));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('iks-open');
  });
  fab.addEventListener('click', () => {
    renderModal();
    overlay.classList.add('iks-open');
  });

  const app = initializeApp(FIREBASE_CONFIG);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const deviceId = getDeviceId();

  let currentUser = null;
  let unsubscribeDoc = null;
  let pushTimer = null;
  let isApplyingCloud = false;
  let isInitialSyncDone = false; // Khóa đẩy lên mây cho tới khi kiểm tra Cloud xong lúc mới mở app
  let lastPushedHash = '';
  let lastKnownCloudPayload = null;

  const setFabStatus = (st, text) => {
    fab.classList.remove('iks-fab-ok', 'iks-fab-busy');
    if (st === 'ok') fab.classList.add('iks-fab-ok');
    if (st === 'busy') fab.classList.add('iks-fab-busy');
    fab.textContent = text;
  };

  // Áp dữ liệu từ mây xuống máy hiện tại (CÓ GỘP THÔNG MINH ĐỂ KHÔNG MẤT ĐỒ ĐÃ MUA)
  const applyCloudPayload = async (cloudPayload, cloudTs, silent = false) => {
    const localPayload = collectLocalPayload();
    const mergedPayload = smartMergePayloads(localPayload, cloudPayload || {}, true);

    const localHash = stableStringify(localPayload);
    const cloudHash = stableStringify(cloudPayload || {});
    const mergedHash = stableStringify(mergedPayload);

    lastKnownCloudPayload = mergedPayload;

    if (localHash === mergedHash) {
      setLastSyncTs(cloudTs);
      setLastSyncHash(mergedHash);
      lastPushedHash = mergedHash;
      setFabStatus('ok', '☁️ Đã đồng bộ');
      return;
    }

    isApplyingCloud = true;
    try {
      Object.entries(mergedPayload).forEach(([k, v]) => {
        if (!isIgnoredKey(k) && typeof v === 'string') {
          origSetItem.call(localStorage, k, v);
        }
      });

      let finalTs = cloudTs;
      // Nếu máy hiện tại có món đồ mới gộp thêm so với Cloud -> đẩy bản đã gộp lên Cloud luôn
      if (mergedHash !== cloudHash && currentUser) {
        finalTs = Math.max(Date.now(), cloudTs + 1);
        const ref = doc(db, COLLECTION_NAME, currentUser.uid);
        await setDoc(ref, {
          payload: mergedPayload,
          updatedAt: finalTs,
          deviceId
        });
      }

      setLastSyncTs(finalTs);
      setLastSyncHash(mergedHash);
      lastPushedHash = mergedHash;
    } finally {
      isApplyingCloud = false;
    }

    if (!silent) showToast('☁️ Đã gộp dữ liệu mới nhất, đang làm mới...');
    setTimeout(() => window.location.reload(), 550);
  };

  // Đẩy dữ liệu máy hiện tại lên Firestore (gộp giữ đồ đã mua từ bản Cloud gần nhất)
  const pushToCloud = async (force = false) => {
    if (!currentUser || isApplyingCloud) return;
    if (!force && !isInitialSyncDone) return;

    const rawLocal = collectLocalPayload();
    let payloadToPush = lastKnownCloudPayload
      ? smartMergePayloads(rawLocal, lastKnownCloudPayload, false)
      : rawLocal;

    const hash = stableStringify(payloadToPush);
    if (!force && hash === lastPushedHash) {
      setFabStatus('ok', '☁️ Đã đồng bộ');
      return;
    }

    setFabStatus('busy', '☁️ Đang lưu...');
    try {
      const ref = doc(db, COLLECTION_NAME, currentUser.uid);

      // Nếu bấm ép đẩy thủ công -> đọc bản Cloud hiện tại để bảo vệ đồ đã mua bên máy kia
      if (force) {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const cloudData = snap.data()?.payload || {};
          payloadToPush = smartMergePayloads(rawLocal, cloudData, false);
        }
      }

      const finalHash = stableStringify(payloadToPush);
      const now = Date.now();
      await setDoc(ref, {
        payload: payloadToPush,
        updatedAt: now,
        deviceId
      });

      lastKnownCloudPayload = payloadToPush;
      setLastSyncTs(now);
      setLastSyncHash(finalHash);
      lastPushedHash = finalHash;
      setFabStatus('ok', '☁️ Đã đồng bộ');
      if (force) showToast('⬆️ Đã đẩy lịch & đồ máy này lên mây!');
    } catch (err) {
      setFabStatus('idle', '☁️ Lỗi đồng bộ');
      showToast(translateAuthError(err));
    }
  };

  const pullFromCloud = async (force = false) => {
    if (!currentUser) return;
    setFabStatus('busy', '☁️ Đang tải...');
    try {
      const ref = doc(db, COLLECTION_NAME, currentUser.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await pushToCloud(true);
        return;
      }
      const data = snap.data();
      const cloudTs = Number(data.updatedAt || 0);
      if (force || cloudTs > getLastSyncTs()) {
        await applyCloudPayload(data.payload || {}, cloudTs, false);
        setFabStatus('ok', '☁️ Đã đồng bộ');
      } else {
        setFabStatus('ok', '☁️ Đã đồng bộ');
        if (force) showToast('☁️ Dữ liệu trên máy đã là bản mới nhất rồi!');
      }
    } catch (err) {
      setFabStatus('idle', '☁️ Lỗi đồng bộ');
      showToast(translateAuthError(err));
    }
  };

  // Đẩy nhanh sau 650ms kể từ lúc bạn tick lịch / mua đồ (chỉ chạy sau khi init sync xong)
  const schedulePush = () => {
    if (!currentUser || isApplyingCloud || !isInitialSyncDone) return;
    clearTimeout(pushTimer);
    setFabStatus('busy', '☁️ Chờ lưu...');
    pushTimer = setTimeout(() => pushToCloud(false), 650);
  };

  // Khi chuyển tab / ẩn app trên điện thoại -> đẩy ngay lập tức nếu đang có thay đổi chờ lưu
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
      pushToCloud(false);
    }
  });

  // Chỉ theo dõi các key dữ liệu thật (bỏ qua key UI đóng/mở khung)
  Storage.prototype.setItem = function (key, value) {
    origSetItem.call(this, key, value);
    if (this === window.localStorage && !isIgnoredKey(String(key)) && !isApplyingCloud) {
      schedulePush();
    }
  };

  Storage.prototype.removeItem = function (key) {
    origRemoveItem.call(this, key);
    if (this === window.localStorage && !isIgnoredKey(String(key)) && !isApplyingCloud) {
      schedulePush();
    }
  };

  const renderModal = () => {
    if (!currentUser) {
      bodyEl.innerHTML = `
        <div class="iks-box">
          Đăng nhập cùng 1 tài khoản trên <b>laptop</b> và <b>điện thoại</b> để lịch, xu, Kho Đồ và Túi Mù tự đi theo nhau nha.
        </div>
        <input type="email" id="iks-email" class="iks-field" placeholder="Email của bạn..." autocomplete="email" />
        <input type="password" id="iks-pass" class="iks-field" placeholder="Mật khẩu (ít nhất 6 ký tự)..." autocomplete="current-password" />
        <div class="iks-actions">
          <button type="button" id="iks-login" class="iks-btn iks-btn-mint">🔑 Đăng nhập</button>
          <button type="button" id="iks-signup" class="iks-btn iks-btn-blue">✨ Tạo tài khoản</button>
        </div>
        <div class="iks-err" id="iks-err"></div>
        <p class="iks-note">💡 Mẹo: Đăng nhập trước trên máy có dữ liệu chuẩn, đợi hiện "☁️ Đã đồng bộ" rồi mở máy thứ 2.</p>
      `;

      const emailEl = bodyEl.querySelector('#iks-email');
      const passEl = bodyEl.querySelector('#iks-pass');
      const errEl = bodyEl.querySelector('#iks-err');

      const handleAuth = async (mode) => {
        const email = emailEl.value.trim();
        const pass = passEl.value;
        errEl.textContent = '';
        if (!email || !pass) {
          errEl.textContent = 'Nhập đủ email và mật khẩu nha!';
          return;
        }
        try {
          if (mode === 'login') {
            await signInWithEmailAndPassword(auth, email, pass);
            showToast('🎉 Đăng nhập thành công!');
          } else {
            await createUserWithEmailAndPassword(auth, email, pass);
            showToast('🎉 Tạo tài khoản & bật đồng bộ thành công!');
          }
          overlay.classList.remove('iks-open');
        } catch (err) {
          errEl.textContent = translateAuthError(err);
        }
      };

      bodyEl.querySelector('#iks-login').addEventListener('click', () => handleAuth('login'));
      bodyEl.querySelector('#iks-signup').addEventListener('click', () => handleAuth('signup'));
      passEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleAuth('login');
      });
      return;
    }

    const lastTime = getLastSyncTs()
      ? new Date(getLastSyncTs()).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      : 'Chưa có';

    bodyEl.innerHTML = `
      <div class="iks-box">
        <div><b>Tài khoản:</b> ${currentUser.email}</div>
        <div><b>Đồng bộ gần nhất:</b> ${lastTime}</div>
        <div style="color:#15803d;font-weight:700;margin-top:3px;">🛡️ Đã bật Gộp Thông Minh (chống mất đồ đã mua)</div>
      </div>
      <div class="iks-actions">
        <button type="button" id="iks-push" class="iks-btn iks-btn-mint">⬆️ Đẩy máy này lên mây</button>
        <button type="button" id="iks-pull" class="iks-btn iks-btn-blue">⬇️ Kéo từ mây về</button>
      </div>
      <div class="iks-actions">
        <button type="button" id="iks-logout" class="iks-btn iks-btn-danger">🚪 Đăng xuất</button>
      </div>
      <p class="iks-note">Tự lưu sau 0.65 giây mỗi khi tick lịch hay mua đồ. Đồ đã mua ở cả 2 máy luôn được cộng gộp an toàn.</p>
    `;

    bodyEl.querySelector('#iks-push').addEventListener('click', () => pushToCloud(true));
    bodyEl.querySelector('#iks-pull').addEventListener('click', () => pullFromCloud(true));
    bodyEl.querySelector('#iks-logout').addEventListener('click', async () => {
      await signOut(auth);
      showToast('Đã đăng xuất đồng bộ đám mây.');
    });
  };

  // Lắng nghe trạng thái đăng nhập & bật đồng bộ thời gian thực
  onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    isInitialSyncDone = false;

    if (unsubscribeDoc) {
      unsubscribeDoc();
      unsubscribeDoc = null;
    }

    if (!user) {
      setFabStatus('idle', '☁️ Đồng bộ');
      renderModal();
      return;
    }

    setFabStatus('busy', '☁️ Kết nối...');
    renderModal();

    const ref = doc(db, COLLECTION_NAME, user.uid);
    try {
      const snap = await getDoc(ref);
      const localTs = getLastSyncTs();
      const localPayload = collectLocalPayload();
      const localHash = stableStringify(localPayload);

      if (!snap.exists()) {
        isInitialSyncDone = true;
        await pushToCloud(true);
      } else {
        const data = snap.data();
        const cloudTs = Number(data.updatedAt || 0);
        const cloudPayload = data.payload || {};
        lastKnownCloudPayload = cloudPayload;

        if (cloudTs > localTs) {
          await applyCloudPayload(cloudPayload, cloudTs, false);
          isInitialSyncDone = true;
        } else if (localTs > cloudTs || (getLastSyncHash() && localHash !== getLastSyncHash())) {
          isInitialSyncDone = true;
          await pushToCloud(true);
        } else {
          lastPushedHash = localHash;
          setLastSyncHash(localHash);
          isInitialSyncDone = true;
          setFabStatus('ok', '☁️ Đã đồng bộ');
        }
      }

      // Lắng nghe thay đổi trực tiếp từ máy kia
      unsubscribeDoc = onSnapshot(ref, (liveSnap) => {
        if (!liveSnap.exists()) return;
        const data = liveSnap.data();
        if (data.deviceId === deviceId) return;

        const cloudTs = Number(data.updatedAt || 0);
        if (cloudTs > getLastSyncTs()) {
          const tag = document.activeElement?.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA') {
            showToast('☁️ Máy kia vừa cập nhật — bấm nút ☁️ để gộp về nha!');
            return;
          }
          applyCloudPayload(data.payload || {}, cloudTs, false);
        }
      });
    } catch (err) {
      isInitialSyncDone = true;
      setFabStatus('idle', '☁️ Lỗi đồng bộ');
      showToast(translateAuthError(err));
    }

    renderModal();
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootSync);
} else {
  bootSync();
}
