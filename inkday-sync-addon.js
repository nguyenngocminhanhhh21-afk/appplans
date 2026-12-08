/* ==========================================================================
   InkDay Cloud Sync Add-on (Firestore + Email/Password)
   Tự đồng bộ toàn bộ dữ liệu InkDay & các add-on giữa Laptop và Điện thoại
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

// FIREBASE CONFIG CỦA BẠN (ĐÃ FIX CHUẨN CHỮ O HOA TRONG API KEY)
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
const DEVICE_ID_KEY = 'iks_device_id';

// Lưu lại hàm localStorage gốc trước khi gắn bộ theo dõi
const origSetItem = Storage.prototype.setItem;
const origRemoveItem = Storage.prototype.removeItem;

const isInternalKey = (key = '') =>
  key.startsWith(INTERNAL_PREFIX) || key.startsWith('firebase:');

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

// Gom toàn bộ dữ liệu lịch & add-on hiện có trong localStorage
const collectLocalPayload = () => {
  const payload = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key && !isInternalKey(key)) {
      payload[key] = localStorage.getItem(key);
    }
  }
  return payload;
};

const stableStringify = (obj = {}) => {
  const sorted = {};
  Object.keys(obj).sort().forEach((k) => {
    sorted[k] = obj[k];
  });
  return JSON.stringify(sorted);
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
  fab.addEventListener('click', () => overlay.classList.add('iks-open'));

  const app = initializeApp(FIREBASE_CONFIG);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const deviceId = getDeviceId();

  let currentUser = null;
  let unsubscribeDoc = null;
  let pushTimer = null;
  let isApplyingCloud = false;
  let lastPushedHash = '';

  const setFabStatus = (state, text) => {
    fab.classList.remove('iks-fab-ok', 'iks-fab-busy');
    if (state === 'ok') fab.classList.add('iks-fab-ok');
    if (state === 'busy') fab.classList.add('iks-fab-busy');
    fab.textContent = text;
  };

  // Áp dữ liệu từ mây xuống máy hiện tại và tải lại trang để UI cập nhật sạch
  const applyCloudPayload = (cloudPayload, cloudTs, silent = false) => {
    const localHash = stableStringify(collectLocalPayload());
    const cloudHash = stableStringify(cloudPayload || {});

    if (localHash === cloudHash) {
      setLastSyncTs(cloudTs);
      lastPushedHash = cloudHash;
      return;
    }

    isApplyingCloud = true;
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && !isInternalKey(k) && !(k in cloudPayload)) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => origRemoveItem.call(localStorage, k));

      Object.entries(cloudPayload).forEach(([k, v]) => {
        if (!isInternalKey(k) && typeof v === 'string') {
          origSetItem.call(localStorage, k, v);
        }
      });

      setLastSyncTs(cloudTs);
      lastPushedHash = cloudHash;
    } finally {
      isApplyingCloud = false;
    }

    if (!silent) showToast('☁️ Có lịch mới từ máy khác, đang cập nhật...');
    setTimeout(() => window.location.reload(), 650);
  };

  // Đẩy toàn bộ dữ liệu máy hiện tại lên Firestore
  const pushToCloud = async (force = false) => {
    if (!currentUser || isApplyingCloud) return;
    const payload = collectLocalPayload();
    const hash = stableStringify(payload);
    if (!force && hash === lastPushedHash) return;

    setFabStatus('busy', '☁️ Đang lưu...');
    const now = Date.now();
    try {
      const ref = doc(db, COLLECTION_NAME, currentUser.uid);
      await setDoc(ref, {
        payload,
        updatedAt: now,
        deviceId
      });
      setLastSyncTs(now);
      lastPushedHash = hash;
      setFabStatus('ok', '☁️ Đã đồng bộ');
      if (force) showToast('⬆️ Đã đẩy lịch máy này lên mây!');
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
        applyCloudPayload(data.payload || {}, cloudTs, false);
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

  // Tự động lên lịch đẩy lên mây sau 1.5 giây kể từ lúc bạn sửa lịch
  const schedulePush = () => {
    if (!currentUser || isApplyingCloud) return;
    clearTimeout(pushTimer);
    setFabStatus('busy', '☁️ Chờ lưu...');
    pushTimer = setTimeout(() => pushToCloud(false), 1500);
  };

  // Bắt mọi thay đổi localStorage từ app chính & các add-on khác
  Storage.prototype.setItem = function (key, value) {
    origSetItem.call(this, key, value);
    if (this === window.localStorage && !isInternalKey(String(key)) && !isApplyingCloud) {
      schedulePush();
    }
  };

  Storage.prototype.removeItem = function (key) {
    origRemoveItem.call(this, key);
    if (this === window.localStorage && !isInternalKey(String(key)) && !isApplyingCloud) {
      schedulePush();
    }
  };

  // Render nội dung bên trong cửa sổ Đồng bộ
  const renderModal = () => {
    if (!currentUser) {
      bodyEl.innerHTML = `
        <div class="iks-box">
          Đăng nhập cùng 1 tài khoản trên <b>laptop</b> và <b>điện thoại</b> để lịch, xu và Bé Thỏ tự đi theo nhau nha.
        </div>
        <input type="email" id="iks-email" class="iks-field" placeholder="Email của bạn..." autocomplete="email" />
        <input type="password" id="iks-pass" class="iks-field" placeholder="Mật khẩu (ít nhất 6 ký tự)..." autocomplete="current-password" />
        <div class="iks-actions">
          <button type="button" id="iks-login" class="iks-btn iks-btn-mint">🔑 Đăng nhập</button>
          <button type="button" id="iks-signup" class="iks-btn iks-btn-blue">✨ Tạo tài khoản</button>
        </div>
        <div class="iks-err" id="iks-err"></div>
        <p class="iks-note">💡 Mẹo: Lần đầu tiên hãy đăng nhập trên máy đang có sẵn lịch chuẩn trước, đợi hiện "☁️ Đã đồng bộ" rồi mới đăng nhập trên máy thứ 2.</p>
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
      </div>
      <div class="iks-actions">
        <button type="button" id="iks-push" class="iks-btn iks-btn-mint">⬆️ Đẩy máy này lên mây</button>
        <button type="button" id="iks-pull" class="iks-btn iks-btn-blue">⬇️ Kéo từ mây về</button>
      </div>
      <div class="iks-actions">
        <button type="button" id="iks-logout" class="iks-btn iks-btn-danger">🚪 Đăng xuất</button>
      </div>
      <p class="iks-note">Mỗi lần bạn thêm/tick lịch, add-on tự lưu lên Firestore sau 1.5 giây. 2 nút trên dùng khi bạn muốn ép đồng bộ ngay lập tức.</p>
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

      if (!snap.exists()) {
        await pushToCloud(true);
      } else {
        const data = snap.data();
        const cloudTs = Number(data.updatedAt || 0);
        if (cloudTs > localTs) {
          applyCloudPayload(data.payload || {}, cloudTs, false);
        } else if (localTs > cloudTs) {
          await pushToCloud(true);
        } else {
          lastPushedHash = stableStringify(collectLocalPayload());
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
            showToast('☁️ Máy kia vừa sửa lịch — bấm nút ☁️ để kéo về nha!');
            return;
          }
          applyCloudPayload(data.payload || {}, cloudTs, false);
        }
      });
    } catch (err) {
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
