/* ==========================================================================
   InkDay "Hoàn Chỉnh" Add-on v1
   Bổ sung (KHÔNG sửa các addon cũ, chỉ bọc thêm bên ngoài):
   1. Service Worker  -> chạy offline + cài được như app thật (PWA)
   2. Nhắc việc       -> popup trong app + thông báo hệ thống (khi app đang mở / chạy nền)
   3. Lặp lại         -> hàng ngày / T2-T6 / hàng tuần / hàng tháng (tự sinh dần phía trước)
   4. Việc quá hạn    -> thanh cảnh báo + nút "Dời về hôm nay" (có Hoàn tác)
   5. Hoàn tác xóa    -> xóa nhầm 1 việc vẫn lấy lại được trong 7 giây
   6. Sao lưu đầy đủ  -> file .json gồm cả tủ đồ, Phố Xu, Pixel... (không chỉ lịch)
   7. Qua nửa đêm     -> app mở xuyên đêm vẫn tự nhảy sang "Hôm nay" mới
   8. saveState an toàn -> báo lỗi rõ ràng khi bộ nhớ trình duyệt đầy
   Load SAU pixel.js và TRƯỚC inkday-sync-addon.js.
   ========================================================================== */
(function () {
  'use strict';

  if (window.__inkdayCompleteLoaded) return;
  window.__inkdayCompleteLoaded = true;

  if (typeof state === 'undefined' || typeof formatDateKey !== 'function' || typeof renderAll !== 'function') {
    console.warn('[InkDay Complete] Không tìm thấy lõi InkDay, addon tạm dừng.');
    return;
  }

  /* -------------------------------------------------
     0. TIỆN ÍCH CHUNG
     ------------------------------------------------- */
  const $ = (id) => document.getElementById(id);
  const esc = (s) => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s || ''));
  const say = (msg) => { if (typeof showToast === 'function') showToast(msg); };
  const realToday = () => formatDateKey(new Date());
  const uid = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function addDays(key, n) {
    const d = parseDateKey(key);
    d.setDate(d.getDate() + n);
    return formatDateKey(d);
  }

  function fmtVN(key, withYear) {
    const [y, m, d] = key.split('-');
    return withYear ? `${Number(d)}/${Number(m)}/${y}` : `${Number(d)}/${Number(m)}`;
  }

  function shorten(s, n) {
    s = String(s || '');
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  }

  function ensureShape() {
    if (!state || typeof state !== 'object') return;
    if (!Array.isArray(state.tasks)) state.tasks = [];
    if (!Array.isArray(state.recurring)) state.recurring = [];
  }

  function save() {
    if (typeof saveState === 'function') saveState();
  }

  function rerender() {
    if (typeof window.renderAll === 'function') window.renderAll();
  }

  function wrap(name, factory) {
    const prev = window[name];
    if (typeof prev !== 'function' || prev.__icWrapped) return;
    const wrapped = factory(prev);
    wrapped.__icWrapped = true;
    window[name] = wrapped;
  }

  /* -------------------------------------------------
     1. CSS
     ------------------------------------------------- */
  function injectStyles() {
    if ($('icStyles')) return;
    const css = document.createElement('style');
    css.id = 'icStyles';
    css.textContent = `
      .ic-hint { font-size: 12px; color: var(--ink-muted); margin-top: 6px; line-height: 1.45; }
      .ic-check { display: none; align-items: center; gap: 7px; margin-top: 8px; font-size: 12.5px; font-family: var(--font-body); cursor: pointer; }
      .ic-check input { width: 16px; height: 16px; accent-color: var(--circle-today, #EC2B7A); }
      select.sketch-input { appearance: auto; -webkit-appearance: menulist; }
      select.sketch-input:disabled { opacity: 0.55; }

      #icOverdueBar { display: none; margin: 0 0 12px; padding: 10px 12px; gap: 10px;
        align-items: center; justify-content: space-between; flex-wrap: wrap; border-color: #E11D48; }
      #icOverdueBar.show { display: flex; }
      #icOverdueBar .ic-od-text { font-family: var(--font-hand); font-size: 14px; font-weight: 700; flex: 1 1 180px; }
      #icOverdueBar .ic-od-sub { font-weight: 500; color: var(--ink-muted); font-size: 12.5px; }
      #icOverdueBar .ic-od-actions { display: flex; gap: 8px; }
      #icOverdueBar .sketch-btn { padding: 7px 12px; font-size: 12.5px; }

      .ic-popup-stack { position: fixed; left: 50%; transform: translateX(-50%);
        top: calc(64px + env(safe-area-inset-top)); width: min(92vw, 420px);
        display: flex; flex-direction: column; gap: 8px; z-index: 180; pointer-events: none; }
      .ic-popup-card { pointer-events: auto; background: var(--surface); color: var(--ink);
        border: 2.4px solid var(--ink); border-radius: var(--radius-card);
        box-shadow: 4px 4px 0 var(--shadow-color); padding: 10px 12px; font-family: var(--font-hand); }
      .ic-popup-card .ic-r-title { font-weight: 700; font-size: 14.5px; word-break: break-word; }
      .ic-popup-card .ic-r-sub { font-size: 12.5px; color: var(--ink-muted); margin-top: 2px; }
      .ic-popup-card .ic-r-actions { display: flex; gap: 8px; margin-top: 8px; }
      .ic-popup-card .sketch-btn { padding: 6px 12px; font-size: 12.5px; }

      .ic-popup-undo { position: fixed; left: 50%; bottom: calc(92px + env(safe-area-inset-bottom));
        transform: translateX(-50%) translateY(30px); opacity: 0; pointer-events: none;
        display: flex; align-items: center; gap: 10px; z-index: 180;
        max-width: min(92vw, 420px); background: var(--surface); color: var(--ink);
        border: 2.4px solid var(--ink); border-radius: var(--radius-pill);
        box-shadow: 4px 4px 0 var(--shadow-color); padding: 8px 10px 8px 14px;
        font-family: var(--font-hand); font-size: 13.5px; transition: transform .25s ease, opacity .25s ease; }
      .ic-popup-undo.show { transform: translateX(-50%) translateY(0); opacity: 1; pointer-events: auto; }
      .ic-popup-undo .ic-undo-msg { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ic-popup-undo .sketch-btn { padding: 6px 12px; font-size: 12.5px; white-space: nowrap; }

      .ic-set-section { margin-top: 16px; padding-top: 14px; border-top: 2px dashed var(--ink-muted); }
      .ic-set-section h4 { margin: 0 0 6px; font-family: var(--font-hand); font-size: 15px; }
      .ic-set-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-top: 8px; }
      .ic-set-row .sketch-btn { padding: 8px 12px; font-size: 13px; }
      .ic-set-status { font-size: 12.5px; color: var(--ink-muted); flex: 1 1 140px; }
    `;
    document.head.appendChild(css);
  }

  /* -------------------------------------------------
     2. VIỆC LẶP LẠI (RECURRING)
     ------------------------------------------------- */
  const REPEAT_LABEL = {
    daily: 'Mỗi ngày',
    weekdays: 'T2 → T6',
    weekly: 'Mỗi tuần',
    monthly: 'Mỗi tháng'
  };
  // Sinh sẵn các lần lặp trong khoảng này tính từ hôm nay (mở app lần sau sẽ tự bù tiếp)
  const HORIZON_DAYS = { daily: 30, weekdays: 30, weekly: 90, monthly: 365 };

  function ruleMatches(series, key) {
    if (key < series.startDate) return false;
    const d = parseDateKey(key);
    const s = parseDateKey(series.startDate);
    switch (series.repeat) {
      case 'daily': return true;
      case 'weekdays': { const w = d.getDay(); return w >= 1 && w <= 5; }
      case 'weekly': return d.getDay() === s.getDay();
      case 'monthly': {
        const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        return d.getDate() === Math.min(s.getDate(), lastDay);
      }
      default: return false;
    }
  }

  function templateOf(task) {
    const tpl = {
      title: task.title,
      time: task.time || '',
      note: task.note || '',
      category: task.category,
      difficulty: task.difficulty
    };
    if (task.remind !== undefined && task.remind !== null && task.remind !== '') tpl.remind = Number(task.remind);
    return tpl;
  }

  function startSeries(task, repeat) {
    const series = Object.assign(
      { id: uid(), repeat, startDate: task.date, generatedThrough: task.date },
      templateOf(task)
    );
    state.recurring.push(series);
    task.seriesId = series.id;
    return series;
  }

  // Xóa các lần CHƯA XONG sau fromDate rồi bỏ chuỗi
  function stopSeries(seriesId, fromDate) {
    state.tasks = state.tasks.filter(t => !(t.seriesId === seriesId && t.date > fromDate && !t.done));
    state.recurring = state.recurring.filter(s => s.id !== seriesId);
  }

  function propagateTemplate(series, task) {
    Object.assign(series, templateOf(task));
    if (task.remind === undefined) delete series.remind;
    state.tasks.forEach(t => {
      if (t.seriesId === series.id && t.date > task.date && !t.done) {
        t.title = series.title; t.time = series.time; t.note = series.note;
        t.category = series.category; t.difficulty = series.difficulty;
        if (series.remind === undefined) delete t.remind; else t.remind = series.remind;
      }
    });
  }

  function materialize() {
    ensureShape();
    const today = realToday();
    let changed = false;

    state.recurring.forEach(series => {
      const end = addDays(today, HORIZON_DAYS[series.repeat] || 30);
      let from = addDays(series.generatedThrough || addDays(series.startDate, -1), 1);
      if (from < today) from = today; // không "đẻ" ngược các ngày đã qua
      if (from <= end) {
        const have = new Set();
        state.tasks.forEach(t => { if (t.seriesId === series.id) have.add(t.date); });
        let guard = 0;
        for (let k = from; k <= end && guard < 800; k = addDays(k, 1), guard++) {
          if (!ruleMatches(series, k) || have.has(k)) continue;
          const nt = {
            id: 'r-' + series.id + '-' + k,
            seriesId: series.id,
            title: series.title,
            date: k,
            time: series.time || '',
            note: series.note || '',
            category: series.category,
            difficulty: series.difficulty,
            done: false,
            postponed: 0
          };
          if (series.remind !== undefined) nt.remind = series.remind;
          state.tasks.push(nt);
          changed = true;
        }
      }
      if (series.generatedThrough !== end && end > (series.generatedThrough || '')) {
        series.generatedThrough = end;
        changed = true;
      }
    });

    if (changed) save();
    return changed;
  }

  /* -------------------------------------------------
     3. FORM: THÊM Ô "LẶP LẠI" + "NHẮC TRƯỚC"
     ------------------------------------------------- */
  const REMIND_OPTS = [
    ['', 'Không nhắc'],
    ['0', 'Đúng giờ'],
    ['5', 'Trước 5 phút'],
    ['15', 'Trước 15 phút'],
    ['30', 'Trước 30 phút'],
    ['60', 'Trước 1 giờ'],
    ['1440', 'Trước 1 ngày']
  ];

  function remindText(n) {
    n = Number(n);
    if (n === 0) return 'đúng giờ';
    if (n === 60) return '1 giờ trước';
    if (n === 1440) return '1 ngày trước';
    return n + 'p trước';
  }

  function injectFormExtras() {
    if ($('icExtra')) return;
    const note = $('inputNote');
    const anchor = note && note.closest('.form-group');
    if (!anchor) return;

    const box = document.createElement('div');
    box.className = 'form-group';
    box.id = 'icExtra';
    box.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div style="min-width:0;">
          <label class="form-label" for="icRepeat">🔁 Lặp lại</label>
          <select id="icRepeat" class="sketch-input">
            <option value="none">Không lặp</option>
            <option value="daily">Mỗi ngày</option>
            <option value="weekdays">Thứ 2 → Thứ 6</option>
            <option value="weekly">Mỗi tuần (cùng thứ)</option>
            <option value="monthly">Mỗi tháng (cùng ngày)</option>
          </select>
        </div>
        <div style="min-width:0;">
          <label class="form-label" for="icRemind">🔔 Nhắc trước</label>
          <select id="icRemind" class="sketch-input">
            ${REMIND_OPTS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}
          </select>
        </div>
      </div>
      <label class="ic-check" id="icPropagateWrap">
        <input type="checkbox" id="icPropagate" />
        Áp dụng chỉnh sửa này cho các lần lặp sau (chưa xong)
      </label>
      <div class="ic-hint" id="icHint"></div>
    `;
    anchor.parentNode.insertBefore(box, anchor);

    $('inputTime').addEventListener('input', syncRemindEnabled);
    $('icRemind').addEventListener('change', () => {
      if ($('icRemind').value !== '') askNotifyPermission();
    });
  }

  let formIsSeries = false;

  function syncRemindEnabled() {
    const sel = $('icRemind');
    if (!sel) return;
    const hasTime = Boolean($('inputTime').value);
    sel.disabled = !hasTime;
    if (!hasTime) sel.value = '';
    const hint = $('icHint');
    if (hint && !formIsSeries) {
      hint.textContent = hasTime ? '' : 'Chọn "Giờ" để bật nhắc việc.';
    }
  }

  function fillFormExtras(task) {
    ensureShape();
    const series = task && task.seriesId ? state.recurring.find(s => s.id === task.seriesId) : null;
    formIsSeries = Boolean(series);
    $('icRepeat').value = series ? series.repeat : 'none';
    $('icRemind').value = task && task.remind !== undefined && task.remind !== null && task.remind !== ''
      ? String(task.remind) : '';
    $('icPropagate').checked = false;
    $('icPropagateWrap').style.display = series ? 'flex' : 'none';
    $('icHint').textContent = series
      ? '🔁 Việc này thuộc một chuỗi lặp. Chọn "Không lặp" để dừng các lần sau.'
      : '';
    syncRemindEnabled();
  }

  let pendingSubmit = null;

  // Chạy TRƯỚC handler của lõi: chụp lại trạng thái
  document.addEventListener('submit', (e) => {
    if (!e.target || e.target.id !== 'taskForm') return;
    ensureShape();
    if (!$('inputTitle').value.trim()) { pendingSubmit = null; return; }
    pendingSubmit = {
      editId: $('editTaskId').value,
      repeat: $('icRepeat').value,
      remind: $('icRemind').disabled ? '' : $('icRemind').value,
      propagate: $('icPropagate').checked,
      before: new Set(state.tasks.map(t => t.id))
    };
  }, true);

  // Chạy SAU handler của lõi: gắn thêm lặp lại / nhắc việc vào task vừa lưu
  document.addEventListener('submit', (e) => {
    if (!e.target || e.target.id !== 'taskForm' || !pendingSubmit) return;
    const p = pendingSubmit;
    pendingSubmit = null;
    const task = p.editId
      ? state.tasks.find(t => t.id === p.editId)
      : state.tasks.find(t => !p.before.has(t.id));
    if (!task) return;

    if (p.remind === '' || !task.time) delete task.remind; else task.remind = Number(p.remind);

    const oldSeries = task.seriesId ? state.recurring.find(s => s.id === task.seriesId) : null;
    if (oldSeries) {
      if (p.repeat === 'none') {
        stopSeries(oldSeries.id, task.date);
        delete task.seriesId;
        say('Đã dừng lặp các lần sau của việc này.');
      } else if (p.repeat !== oldSeries.repeat) {
        stopSeries(oldSeries.id, task.date);
        delete task.seriesId;
        startSeries(task, p.repeat);
        say('Đã đổi kiểu lặp: ' + REPEAT_LABEL[p.repeat]);
      } else if (p.propagate) {
        propagateTemplate(oldSeries, task);
        say('Đã cập nhật cả các lần lặp sau!');
      }
    } else if (p.repeat !== 'none') {
      startSeries(task, p.repeat);
      say('🔁 Đã bật lặp: ' + REPEAT_LABEL[p.repeat]);
    }

    materialize();
    save();
    rerender();
    checkReminders();
  }, false);

  /* -------------------------------------------------
     4. NHẮC VIỆC
     ------------------------------------------------- */
  const FIRED_KEY = 'iks_reminded_v1'; // tiền tố iks_ => addon đồng bộ Cloud bỏ qua

  function loadFired() {
    try { return JSON.parse(localStorage.getItem(FIRED_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveFired(obj) {
    try { localStorage.setItem(FIRED_KEY, JSON.stringify(obj)); } catch (e) { /* bỏ qua */ }
  }

  function dueMs(task) {
    if (!task.time) return NaN;
    const parts = String(task.time).split(':').map(Number);
    if (parts.length < 2 || parts.some(Number.isNaN)) return NaN;
    const d = parseDateKey(task.date);
    d.setHours(parts[0], parts[1], 0, 0);
    return d.getTime();
  }

  function notifSupported() { return 'Notification' in window; }

  function askNotifyPermission() {
    if (!notifSupported() || Notification.permission !== 'default') return Promise.resolve();
    try {
      const r = Notification.requestPermission();
      return Promise.resolve(r).then(refreshSettingsStatus).catch(() => {});
    } catch (e) { return Promise.resolve(); }
  }

  async function systemNotify(title, body, tag) {
    if (!notifSupported() || Notification.permission !== 'granted') return false;
    try {
      const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
      const opts = { body, tag, icon: 'icon-192.png', badge: 'icon-192.png', renotify: true };
      if (reg && reg.showNotification) { await reg.showNotification(title, opts); return true; }
      new Notification(title, opts);
      return true;
    } catch (e) { return false; }
  }

  let popupStack = null;
  function getPopupStack() {
    if (!popupStack) {
      popupStack = document.createElement('div');
      popupStack.className = 'ic-popup-stack';
      popupStack.setAttribute('aria-live', 'polite');
      document.body.appendChild(popupStack);
    }
    return popupStack;
  }

  function showReminderPopup(task, subText) {
    const stack = getPopupStack();
    while (stack.children.length >= 4) stack.removeChild(stack.firstChild);

    const card = document.createElement('div');
    card.className = 'ic-popup-card';
    card.innerHTML = `
      <div class="ic-r-title">🔔 ${esc(task.title)}</div>
      <div class="ic-r-sub">${esc(subText)}</div>
      <div class="ic-r-actions">
        <button type="button" class="sketch-btn primary" data-act="done">✓ Xong rồi</button>
        <button type="button" class="sketch-btn" data-act="close">Đóng</button>
      </div>`;
    card.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]');
      if (!act) return;
      if (act.dataset.act === 'done' && typeof toggleTaskDone === 'function') {
        const t = state.tasks.find(x => x.id === task.id);
        if (t && !t.done) toggleTaskDone(task.id);
      }
      card.remove();
    });
    stack.appendChild(card);
    setTimeout(() => { if (card.parentNode) card.remove(); }, 90000);
  }

  function fireReminder(task, due) {
    const mins = Math.round((due - Date.now()) / 60000);
    const when = mins > 0 ? `Còn ${mins} phút nữa (${task.time})`
      : mins === 0 ? `Đến giờ rồi! (${task.time})`
      : `Đã trễ ${-mins} phút (${task.time})`;

    if (document.visibilityState === 'visible') {
      showReminderPopup(task, when);
      if (typeof playSound === 'function') playSound('tap');
    } else {
      systemNotify('InkDay nhắc việc 🐰', `${task.title} — ${when}`, 'ic-' + task.id).then((ok) => {
        if (!ok) showReminderPopup(task, when); // không có quyền thì để popup chờ khi quay lại app
      });
    }
  }

  function checkReminders() {
    ensureShape();
    const now = Date.now();
    const fired = loadFired();
    let dirty = false;

    Object.keys(fired).forEach(k => {
      if (now - fired[k] > 3 * 86400000) { delete fired[k]; dirty = true; }
    });

    state.tasks.forEach(t => {
      if (t.done || !t.time || t.remind === undefined || t.remind === null || t.remind === '') return;
      const due = dueMs(t);
      if (Number.isNaN(due)) return;
      const fireAt = due - Number(t.remind) * 60000;
      if (now < fireAt || now > due + 2 * 3600000) return; // quá 2 giờ sau giờ hẹn thì thôi
      const key = [t.id, t.date, t.time, t.remind].join('|');
      if (fired[key]) return;
      fired[key] = now;
      dirty = true;
      fireReminder(t, due);
    });

    if (dirty) saveFired(fired);
  }

  /* -------------------------------------------------
     5. VIỆC QUÁ HẠN
     ------------------------------------------------- */
  function overdueTasks() {
    const today = realToday();
    return state.tasks.filter(t => !t.done && t.date < today);
  }

  function jumpTo(dateKey) {
    selectedDate = dateKey;
    const d = parseDateKey(dateKey);
    viewYear = d.getFullYear();
    viewMonth = d.getMonth();
    rerender();
  }

  function renderOverdueBar() {
    const list = $('taskList');
    if (!list || !list.parentNode) return;
    let bar = $('icOverdueBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'icOverdueBar';
      bar.className = 'sketch-card';
      list.parentNode.insertBefore(bar, list);
      bar.addEventListener('click', onOverdueClick);
    }
    const od = overdueTasks();
    if (!od.length) { bar.classList.remove('show'); bar.innerHTML = ''; return; }
    const earliest = od.reduce((a, t) => (t.date < a ? t.date : a), od[0].date);
    bar.innerHTML = `
      <div class="ic-od-text">⚠️ <b>${od.length}</b> việc quá hạn chưa xong
        <span class="ic-od-sub">(sớm nhất ${fmtVN(earliest)})</span></div>
      <div class="ic-od-actions">
        <button type="button" class="sketch-btn" data-act="view">Xem</button>
        <button type="button" class="sketch-btn primary" data-act="move">Dời về hôm nay</button>
      </div>`;
    bar.classList.add('show');
  }

  function onOverdueClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const od = overdueTasks();
    if (!od.length) return;

    if (btn.dataset.act === 'view') {
      const dates = Array.from(new Set(od.map(t => t.date))).sort();
      jumpTo(dates.find(d => d > selectedDate) || dates[0]);
      return;
    }

    if (btn.dataset.act === 'move') {
      const today = realToday();
      const snapshot = od.map(t => ({ t, date: t.date, postponed: t.postponed || 0 }));
      od.forEach(t => { t.date = today; t.postponed = (t.postponed || 0) + 1; });
      save();
      jumpTo(today);
      showUndo(`Đã dời ${od.length} việc về hôm nay`, () => {
        snapshot.forEach(s => { s.t.date = s.date; s.t.postponed = s.postponed; });
        save();
        rerender();
      });
    }
  }

  /* Gắn thêm nhãn 🔁 / 🔔 / ⚠️ lên các thẻ việc */
  function tasksOfSelectedDay() {
    return state.tasks
      .filter(t => t.date === selectedDate)
      .sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        return (a.time || '99:99').localeCompare(b.time || '99:99');
      });
  }

  function decorateCards() {
    const cards = Array.from(document.querySelectorAll('#taskList .task-card'));
    if (!cards.length) return;
    const tasks = tasksOfSelectedDay();
    if (cards.length !== tasks.length) return;
    const today = realToday();

    cards.forEach((card, i) => {
      const t = tasks[i];
      const titleEl = card.querySelector('.task-title');
      const meta = card.querySelector('.task-meta');
      if (!titleEl || !meta || titleEl.textContent.trim() !== String(t.title).trim()) return;
      if (meta.querySelector('[data-ic-tag]')) return;

      const tags = [];
      if (!t.done && t.date < today) tags.push('<span class="meta-tag" data-ic-tag style="border-color:#E11D48;">⚠️ Quá hạn</span>');
      const series = t.seriesId ? state.recurring.find(s => s.id === t.seriesId) : null;
      if (series) tags.push(`<span class="meta-tag" data-ic-tag>🔁 ${esc(REPEAT_LABEL[series.repeat] || 'Lặp')}</span>`);
      if (t.time && t.remind !== undefined && t.remind !== null && t.remind !== '') {
        tags.push(`<span class="meta-tag" data-ic-tag>🔔 ${esc(remindText(t.remind))}</span>`);
      }
      if (tags.length) meta.insertAdjacentHTML('beforeend', tags.join(''));
    });
  }

  /* -------------------------------------------------
     6. HOÀN TÁC XÓA
     ------------------------------------------------- */
  let undoEl = null;
  let undoTimer = null;

  function hideUndo() {
    if (undoEl) undoEl.classList.remove('show');
  }

  function showUndo(message, onUndo) {
    if (!undoEl) {
      undoEl = document.createElement('div');
      undoEl.className = 'ic-popup-undo';
      undoEl.setAttribute('role', 'status');
      document.body.appendChild(undoEl);
    }
    undoEl.innerHTML = '<span class="ic-undo-msg"></span><button type="button" class="sketch-btn">↩ Hoàn tác</button>';
    undoEl.querySelector('.ic-undo-msg').textContent = message;
    undoEl.querySelector('button').onclick = () => {
      try { onUndo(); } finally { hideUndo(); }
    };
    undoEl.classList.add('show');
    clearTimeout(undoTimer);
    undoTimer = setTimeout(hideUndo, 7000);
  }

  // Bắt trước nút 🗑️ của lõi: chụp danh sách, sau đó so sánh xem mất việc nào
  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('#taskList .btn-del');
    if (!btn) return;
    ensureShape();
    const before = state.tasks.slice();
    setTimeout(() => {
      const removed = before.filter(t => !state.tasks.includes(t));
      if (removed.length !== 1) return;
      const task = removed[0];
      const idx = before.indexOf(task);
      showUndo(`Đã xóa “${shorten(task.title, 22)}”`, () => {
        if (state.tasks.some(t => t.id === task.id)) return;
        state.tasks.splice(Math.min(idx, state.tasks.length), 0, task);
        save();
        rerender();
      });
    }, 0);
  }, true);

  /* -------------------------------------------------
     7. SAO LƯU ĐẦY ĐỦ (BẮT TRƯỚC NÚT CỦA LÕI)
     ------------------------------------------------- */
  // Các khoá chỉ là giao diện từng máy -> không đưa vào file sao lưu (giống addon đồng bộ)
  const UI_ONLY_KEYS = new Set([
    'inkday_utility_tray_collapsed',
    'inkday_countdown_collapsed',
    'inkday_blink_mode'
  ]);

  function isBackupKey(k) {
    return typeof k === 'string' && k.startsWith('inkday_') && !UI_ONLY_KEYS.has(k);
  }

  function exportFull() {
    const keys = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (isBackupKey(k)) keys[k] = localStorage.getItem(k);
    }
    const payload = { __inkday: 2, app: 'InkDay', exportedAt: new Date().toISOString(), keys };
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inkday-backup-${realToday()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say(`Đã tải file sao lưu đầy đủ (${Object.keys(keys).length} mục dữ liệu)!`);
  }

  function importFull(file) {
    const reader = new FileReader();
    reader.onerror = () => say('Không đọc được file, thử lại nha!');
    reader.onload = () => {
      let obj;
      try { obj = JSON.parse(reader.result); } catch (e) { obj = null; }

      // Định dạng mới: có đủ mọi khoá dữ liệu
      if (obj && obj.__inkday === 2 && obj.keys && typeof obj.keys === 'object') {
        const entries = Object.entries(obj.keys).filter(([k, v]) => isBackupKey(k) && typeof v === 'string');
        let plannerOk = false;
        entries.forEach(([k, v]) => {
          if (k !== 'inkday_planner_v1') return;
          try { plannerOk = Array.isArray(JSON.parse(v).tasks); } catch (e) { plannerOk = false; }
        });
        if (!plannerOk) { say('File sao lưu thiếu dữ liệu lịch, chọn file khác nha!'); return; }
        if (!confirm(`Khôi phục ${entries.length} mục dữ liệu từ file?\nDữ liệu hiện tại trên máy này sẽ bị ghi đè.`)) return;
        try {
          entries.forEach(([k, v]) => localStorage.setItem(k, v));
        } catch (e) {
          say('Bộ nhớ trình duyệt không đủ chỗ để khôi phục!');
          return;
        }
        say('Khôi phục xong, đang tải lại app… ✨');
        setTimeout(() => location.reload(), 700);
        return;
      }

      // Định dạng cũ (chỉ có lịch): giữ đúng hành vi cũ
      if (obj && Array.isArray(obj.tasks)) {
        state = Object.assign(structuredClone(DEFAULT_STATE), obj);
        ensureShape();
        save();
        rerender();
        if (typeof closeModal === 'function') closeModal('settingsModal');
        say('Khôi phục lịch từ file cũ thành công! ✨ (file cũ không có tủ đồ / Phố Xu)');
        return;
      }
      say('File không hợp lệ, chọn lại file sao lưu InkDay nha!');
    };
    reader.readAsText(file);
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('#btnExportJson')) {
      e.preventDefault();
      e.stopPropagation();
      exportFull();
    }
  }, true);

  document.addEventListener('change', (e) => {
    if (!e.target || e.target.id !== 'inputImportJson') return;
    e.stopPropagation();
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (file) importFull(file);
  }, true);

  /* -------------------------------------------------
     8. MỤC "NHẮC VIỆC & CÀI APP" TRONG CÀI ĐẶT
     ------------------------------------------------- */
  let deferredInstall = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
    refreshSettingsStatus();
  });
  window.addEventListener('appinstalled', () => { deferredInstall = null; refreshSettingsStatus(); });

  function injectSettings() {
    if ($('icSettings')) return;
    const reset = $('btnResetDemo');
    const host = reset && reset.parentNode;
    if (!host || !host.parentNode) return;

    const sec = document.createElement('div');
    sec.className = 'ic-set-section';
    sec.id = 'icSettings';
    sec.innerHTML = `
      <h4>💾 Sao lưu đầy đủ</h4>
      <div class="ic-hint">File .json mới gồm cả lịch, tủ đồ, Phố Xu, Pixel… (file cũ chỉ có lịch vẫn khôi phục được).</div>

      <h4 style="margin-top:14px;">🔔 Nhắc việc</h4>
      <div class="ic-set-row">
        <span class="ic-set-status" id="icNotifStatus"></span>
        <button type="button" class="sketch-btn secondary" id="icNotifBtn">Bật thông báo</button>
      </div>
      <div class="ic-hint">Nhắc việc chạy khi app đang mở hoặc chạy nền. Khi đóng hẳn app, trình duyệt không cho trang web tự đẩy thông báo. Trên iPhone cần thêm app vào Màn hình chính trước.</div>

      <h4 style="margin-top:14px;">📲 Cài app</h4>
      <div class="ic-set-row">
        <span class="ic-set-status" id="icInstallStatus"></span>
        <button type="button" class="sketch-btn secondary" id="icInstallBtn" style="display:none;">Cài InkDay</button>
      </div>`;
    host.parentNode.insertBefore(sec, host.nextSibling);

    $('icNotifBtn').addEventListener('click', () => {
      if (!notifSupported()) return;
      askNotifyPermission().then(() => {
        refreshSettingsStatus();
        if (Notification.permission === 'granted') {
          systemNotify('InkDay 🐰', 'Thông báo nhắc việc đã bật thành công!', 'ic-test');
        }
      });
    });

    $('icInstallBtn').addEventListener('click', async () => {
      if (!deferredInstall) return;
      deferredInstall.prompt();
      try { await deferredInstall.userChoice; } catch (e) { /* bỏ qua */ }
      deferredInstall = null;
      refreshSettingsStatus();
    });

    refreshSettingsStatus();
  }

  function refreshSettingsStatus() {
    const st = $('icNotifStatus');
    const btn = $('icNotifBtn');
    if (st && btn) {
      if (!notifSupported()) {
        st.textContent = 'Trình duyệt này không hỗ trợ thông báo.';
        btn.style.display = 'none';
      } else if (Notification.permission === 'granted') {
        st.textContent = '✅ Đã bật thông báo.';
        btn.style.display = 'none';
      } else if (Notification.permission === 'denied') {
        st.textContent = '🚫 Đang bị chặn — mở cài đặt trang web của trình duyệt để cho phép lại.';
        btn.style.display = 'none';
      } else {
        st.textContent = 'Chưa bật thông báo hệ thống (vẫn có popup nhắc trong app).';
        btn.style.display = '';
      }
    }

    const ist = $('icInstallStatus');
    const ibtn = $('icInstallBtn');
    if (ist && ibtn) {
      const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
      if (standalone) {
        ist.textContent = '✅ Bạn đang dùng InkDay như một app.';
        ibtn.style.display = 'none';
      } else if (deferredInstall) {
        ist.textContent = 'Cài lên màn hình chính để mở nhanh, chạy offline.';
        ibtn.style.display = '';
      } else {
        ist.textContent = 'iPhone/iPad: bấm Chia sẻ → "Thêm vào MH chính". Android/PC: dùng menu trình duyệt → "Cài đặt ứng dụng".';
        ibtn.style.display = 'none';
      }
    }
  }

  /* -------------------------------------------------
     9. QUA NỬA ĐÊM + TIMER
     ------------------------------------------------- */
  function checkDayRollover() {
    const real = realToday();
    if (real === todayKey) return;
    const followToday = selectedDate === todayKey;
    try {
      todayKey = real; // lõi khai báo bằng let nên gán lại được
    } catch (e) {
      location.reload(); // bản index.html cũ còn khai báo const
      return;
    }
    if (followToday) {
      selectedDate = real;
      const d = new Date();
      viewYear = d.getFullYear();
      viewMonth = d.getMonth();
    }
    materialize();
    rerender();
  }

  function tick() {
    try {
      checkDayRollover();
      checkReminders();
    } catch (e) { console.warn('[InkDay Complete] tick lỗi:', e); }
  }

  /* -------------------------------------------------
     10. SERVICE WORKER
     ------------------------------------------------- */
  function registerSW() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    const go = () => navigator.serviceWorker.register('sw.js').catch((err) => {
      console.warn('[InkDay Complete] Không đăng ký được Service Worker:', err);
    });
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  }

  /* -------------------------------------------------
     11. BỌC CÁC HÀM LÕI & KHỞI ĐỘNG
     ------------------------------------------------- */
  function installWrappers() {
    let lastSaveWarn = 0;
    wrap('saveState', (prev) => function () {
      try {
        return prev.apply(this, arguments);
      } catch (err) {
        console.error('[InkDay] saveState lỗi:', err);
        const now = Date.now();
        if (now - lastSaveWarn > 10000) {
          lastSaveWarn = now;
          say('⚠️ Không lưu được: bộ nhớ trình duyệt đầy hoặc bị chặn. Hãy tải file sao lưu ngay!');
        }
      }
    });

    wrap('renderTasksAndEnergy', (prev) => function () {
      const r = prev.apply(this, arguments);
      try { decorateCards(); } catch (e) { console.warn(e); }
      return r;
    });

    wrap('renderAll', (prev) => function () {
      const r = prev.apply(this, arguments);
      try { renderOverdueBar(); } catch (e) { console.warn(e); }
      return r;
    });

    wrap('openTaskModal', (prev) => function (task) {
      const r = prev.apply(this, arguments);
      try { fillFormExtras(task || null); } catch (e) { console.warn(e); }
      return r;
    });
  }

  function init() {
    ensureShape();
    injectStyles();
    injectFormExtras();
    injectSettings();
    installWrappers();
    registerSW();
    materialize();
    rerender();

    setInterval(tick, 20000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tick(); });
    window.addEventListener('focus', tick);
    setTimeout(checkReminders, 1500);
  }

  window.InkDayComplete = { materialize, checkReminders, overdueTasks, exportFull, tick };

  init();
})();
