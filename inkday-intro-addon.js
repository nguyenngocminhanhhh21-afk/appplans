(function () {
  if (document.getElementById('idv2-intro-root')) return;

  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  const META = {
    spring: { label: '🌸 XUÂN • ANH ĐÀO', bg: '#fdf6f7' },
    summer: { label: '☀️ HẠ • RỪNG TRE', bg: '#f7f9ef' },
    autumn: { label: '🍁 THU • LÁ PHONG', bg: '#fdf7ee' },
    winter: { label: '❄️ ĐÔNG • TUYẾT TRẮNG', bg: '#f2f7fc' },
  };

  function detectSeason() {
    try {
      const saved =
        localStorage.getItem('inkday_season') ||
        localStorage.getItem('inkday-season') ||
        localStorage.getItem('season');
      if (saved && META[saved]) return saved;
    } catch (_) {}
    const m = new Date().getMonth() + 1;
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  }

  function getGreeting(h) {
    if (h >= 5 && h <= 10) return 'Chào buổi sáng! Cùng Shiba & Hải Cẩu mở sổ bắt đầu ngày mới thật vui nhé ☀️';
    if (h >= 11 && h <= 13) return 'Trưa rồi đó nha! Nghỉ tay chút xíu rồi xem lịch chiều với Shiba & Hải Cẩu nhé 🌤️';
    if (h >= 14 && h <= 17) return 'Chiều chill quá nè! Ghi chú vài điều nhỏ xinh cùng Shiba & Hải Cẩu nhé 🍃';
    if (h >= 18 && h <= 21) return 'Tối rồi đó nha! Tổng kết ngày hôm nay cùng Shiba & Hải Cẩu nhé ✨';
    return 'Khuya rồi đó nha! Ghi nốt việc xong đi ngủ sớm với Shiba & Hải Cẩu nhé 🌙';
  }

  const hour = new Date().getHours();
  const timePhase = hour >= 19 || hour < 6 ? 'night' : hour >= 16 ? 'dusk' : 'day';
  let currentSeason = detectSeason();
  let manualBrowsing = false;
  let closing = false;
  let rafId = 0;

  const style = document.createElement('style');
  style.id = 'idv2-intro-style';
  style.textContent = `
    #idv2-intro-root {
      position: fixed;
      inset: 0;
      z-index: 999999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: ${META[currentSeason].bg};
      font-family: 'Quicksand', 'Nunito', system-ui, -apple-system, sans-serif;
      color: #2f2419;
      transition: opacity 0.45s ease, background 0.4s ease;
      cursor: pointer;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    #idv2-intro-root.idv2-hide {
      opacity: 0;
      pointer-events: none;
    }
    .idv2-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 16px;
      border-radius: 999px;
      background: #fffdf7;
      border: 2px solid #3f2d1d;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #3f2d1d;
      box-shadow: 0 3px 0 #3f2d1d;
      cursor: pointer;
      transition: transform 0.15s ease;
    }
    .idv2-badge:active {
      transform: translateY(2px);
    }
    .idv2-title {
      margin: 10px 0 14px;
      font-size: clamp(28px, 6vw, 38px);
      font-weight: 900;
      letter-spacing: 0.1em;
      color: #2c2117;
      line-height: 1;
    }
    .idv2-stage {
      width: min(92vw, 420px);
      padding: 8px;
      border-radius: 22px;
      background: #fffaf0;
      border: 2px solid #d6c3a5;
      box-shadow: 0 14px 34px rgba(74, 52, 34, 0.16);
    }
    .idv2-frame {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      border-radius: 14px;
      overflow: hidden;
      background: #f5ebd6;
      border: 1px solid rgba(110, 79, 52, 0.28);
    }
    .idv2-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .idv2-wash {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .idv2-wash[data-phase="dusk"] {
      background: linear-gradient(180deg, rgba(234, 88, 12, 0.16), rgba(67, 20, 7, 0.14));
    }
    .idv2-wash[data-phase="night"] {
      background: linear-gradient(180deg, rgba(15, 23, 42, 0.28), rgba(15, 23, 42, 0.22));
    }
    .idv2-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    .idv2-bubble {
      margin-top: 14px;
      width: min(92vw, 400px);
      padding: 12px 16px;
      border-radius: 16px;
      background: #fffdf7;
      border: 2px solid #3f2d1d;
      box-shadow: 0 4px 0 rgba(63, 45, 29, 0.14);
      text-align: center;
      font-size: 13.5px;
      font-weight: 700;
      line-height: 1.45;
      color: #3a2a1d;
    }
    .idv2-bar-wrap {
      margin-top: 14px;
      width: min(92vw, 400px);
      padding: 7px 12px;
      border-radius: 14px;
      background: linear-gradient(180deg, #b88456, #8d5c34);
      border: 2px solid #3f2d1d;
      box-shadow: 0 4px 0 #3f2d1d;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .idv2-icons {
      font-size: 14px;
      display: flex;
      gap: 6px;
      flex-shrink: 0;
    }
    .idv2-track {
      flex: 1;
      height: 12px;
      border-radius: 999px;
      background: #4e321b;
      border: 1.5px solid #2f1d0f;
      overflow: hidden;
    }
    .idv2-fill {
      width: 0%;
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #a3e635, #4ade80);
      transition: width 0.12s linear;
    }
    .idv2-hint {
      margin-top: 12px;
      font-size: 12.5px;
      font-weight: 700;
      color: #6b5643;
      animation: idv2-pulse 1.8s ease-in-out infinite;
    }
    @keyframes idv2-pulse {
      0%, 100% { opacity: 0.65; }
      50% { opacity: 1; }
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'idv2-intro-root';
  root.innerHTML = `
    <button type="button" class="idv2-badge" title="Bấm để xem thử mùa khác">${META[currentSeason].label}</button>
    <div class="idv2-title">INKDAY</div>
    <div class="idv2-stage">
      <div class="idv2-frame">
        <img class="idv2-img" alt="InkDay 4 mùa" />
        <div class="idv2-wash" data-phase="${timePhase}"></div>
        <canvas class="idv2-canvas" width="640" height="360"></canvas>
      </div>
    </div>
    <div class="idv2-bubble">${getGreeting(hour)}</div>
    <div class="idv2-bar-wrap">
      <div class="idv2-icons"><span>🎒</span><span>📒</span></div>
      <div class="idv2-track"><div class="idv2-fill"></div></div>
      <div class="idv2-icons"><span>📅</span><span>🧡</span></div>
    </div>
    <div class="idv2-hint">Chạm bất kỳ đâu để vào sổ ngay ▸</div>
  `;
  document.body.appendChild(root);

  const badgeEl = root.querySelector('.idv2-badge');
  const imgEl = root.querySelector('.idv2-img');
  const fillEl = root.querySelector('.idv2-fill');
  const canvas = root.querySelector('.idv2-canvas');
  const ctx = canvas.getContext('2d');

  function loadSeasonMedia(s) {
    const urls = [
      `${s}.gif`,
      `seasons/${s}.gif`,
      `https://nguyenngocminhanhhh21-afk.github.io/inkday-v2/seasons/${s}.gif`,
    ];
    let idx = 0;
    imgEl.onerror = function () {
      idx += 1;
      if (idx < urls.length) imgEl.src = urls[idx];
    };
    imgEl.src = urls[0];
    badgeEl.textContent = META[s].label;
    root.style.background = META[s].bg;
  }

  let particles = [];
  function resetParticles(s) {
    particles = [];
    const rand = (a, b) => a + Math.random() * (b - a);
    const count = s === 'winter' ? 42 : s === 'summer' ? 24 : 28;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: rand(0, 640),
        y: rand(0, 360),
        vx: s === 'summer' ? rand(-12, 12) : rand(-24, -8),
        vy: s === 'summer' ? rand(-10, 10) : rand(16, 36),
        r: s === 'winter' ? rand(1.8, 4) : rand(3.5, 6.5),
        phase: rand(0, Math.PI * 2),
        color:
          s === 'spring'
            ? ['#fbcfe8', '#f9a8d4', '#fff1f2'][i % 3]
            : s === 'autumn'
            ? ['#dc2626', '#ea580c', '#f59e0b'][i % 3]
            : s === 'winter'
            ? '#ffffff'
            : '#fde047',
      });
    }
  }

  let lastTs = performance.now();
  let t = 0;
  function animate(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    t += dt;
    ctx.clearRect(0, 0, 640, 360);

    for (const p of particles) {
      if (currentSeason === 'summer') {
        p.x += (p.vx + Math.sin(t * 1.8 + p.phase) * 14) * dt;
        p.y += (p.vy + Math.cos(t * 1.4 + p.phase) * 10) * dt;
        if (p.x < 10) p.x = 630;
        if (p.x > 630) p.x = 10;
        if (p.y < 10) p.y = 350;
        if (p.y > 350) p.y = 10;
        const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 3.5 + p.phase));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        g.addColorStop(0, `rgba(254, 249, 195, ${glow})`);
        g.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        p.x += (p.vx + Math.sin(t * 1.6 + p.phase) * 12) * dt;
        p.y += p.vy * dt;
        if (p.y > 370) {
          p.y = -10;
          p.x = Math.random() * 680;
        }
        if (p.x < -15) p.x = 650;
        ctx.save();
        ctx.globalAlpha = 0.82;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        if (currentSeason === 'winter') {
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        } else {
          ctx.ellipse(p.x, p.y, p.r, p.r * 0.55, t * 2 + p.phase, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }
    }
    rafId = requestAnimationFrame(animate);
  }

  function closeIntro() {
    if (closing) return;
    closing = true;
    root.classList.add('idv2-hide');
    setTimeout(() => {
      cancelAnimationFrame(rafId);
      root.remove();
      style.remove();
    }, 480);
  }

  badgeEl.addEventListener('click', (e) => {
    e.stopPropagation();
    manualBrowsing = true;
    const nextIdx = (SEASONS.indexOf(currentSeason) + 1) % SEASONS.length;
    currentSeason = SEASONS[nextIdx];
    loadSeasonMedia(currentSeason);
    resetParticles(currentSeason);
  });

  root.addEventListener('click', closeIntro);
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') closeIntro();
    },
    { once: true }
  );

  loadSeasonMedia(currentSeason);
  resetParticles(currentSeason);
  rafId = requestAnimationFrame(animate);

  let progress = 0;
  const timer = setInterval(() => {
    progress = Math.min(100, progress + 4);
    fillEl.style.width = `${progress}%`;
    if (progress >= 100) {
      clearInterval(timer);
      if (!manualBrowsing) setTimeout(closeIntro, 650);
    }
  }, 130);
})();
