(function boot() {
  // [FIX] Script chạy ở <head> thì document.body chưa có -> chờ DOM sẵn sàng rồi chạy lại
  if (!document.body) {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
    return;
  }
  if (document.getElementById('idv2-intro-root')) return;

  const PX_CFG_KEY = 'inkday_pixel_cfg_v1';
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  const META = {
    spring: { label: '🌸 XUÂN • ANH ĐÀO', bg: '#fdf6f7', pxBg: '#FFF4F7', pxDot: '#FADCE5' },
    summer: { label: '☀️ HẠ • RỪNG TRE', bg: '#f7f9ef', pxBg: '#FFF7D6', pxDot: '#F5E4A4' },
    autumn: { label: '🍁 THU • LÁ PHONG', bg: '#fdf7ee', pxBg: '#FFF1DE', pxDot: '#F6D7B0' },
    winter: { label: '❄️ ĐÔNG • TUYẾT TRẮNG', bg: '#f2f7fc', pxBg: '#EAF6FF', pxDot: '#CBE8FA' },
  };

  // ===== PIXEL ART: bảng màu + sprite =====
  const PX_OUT = '#3D2621';
  const PW = 160; // độ phân giải logic của lớp pixel (16:9)
  const PH = 90;
  const LIGHT = {
    '#FFC2D1': '#FFE3EA',
    '#FF8FA8': '#FFC2D1',
    '#FFF1F2': '#FFFFFF',
    '#E84A5F': '#FF8A8A',
    '#FF9E44': '#FFC482',
    '#FFD447': '#FFF0A0',
    '#FFFFFF': '#FFFFFF',
  };
  // o = viền, P = màu chính, L = màu sáng, Y = nhụy, S = cuống, w = tuyết
  const SPR = {
    petalA: ['.oo.', 'oLPo', 'oPPo', '.oo.'],
    petalB: ['.ooo.', 'oLPPo', '.ooo.'],
    flower: ['..ooo..', '.oLPLo.', 'ooPYPoo', 'oPYYYPo', 'ooPYPoo', '.oLPLo.', '..ooo..'],
    leafA: ['...P...', 'P..P..P', 'PP.P.PP', '.PPLPP.', 'PPPLPPP', '..PLP..', '...S...'],
    leafB: ['.P.', 'PLP', 'PLP', '.P.', '.S.'],
    snowS: ['w'],
    snowM: ['.w.', 'www', '.w.'],
    snowL: ['w.w.w', '.www.', 'wwwww', '.www.', 'w.w.w'],
  };
  const OUTLINED = { leafA: 1, leafB: 1 }; // sprite chỉ khai báo phần tô, viền 1px tự sinh
  const SCENES = {
    spring: {
      sky: ['#FFE9F0', '#FFDCE7', '#FFCFDD'], sun: '#FFF3B0',
      far: '#F4B6C8', near: '#BFE0A0', ground: '#9FCB6E', shade: 'rgba(61,38,33,0.16)',
      trunk: '#6B4430', canopy: ['#FF8FA8', '#FFC2D1', '#FFE3EA'], dots: ['#FFC2D1', '#FFFFFF', '#FF8FA8'],
    },
    summer: {
      sky: ['#DDF4FF', '#C8EEFB', '#B4E6F6'], sun: '#FFE47A',
      far: '#8CCB9A', near: '#5DAE6A', ground: '#3F8F4F', shade: 'rgba(30,60,30,0.22)',
      trunk: '#3F9B5A', canopy: ['#3F9B5A', '#6FCB7A', '#A8E88A'], dots: ['#A8E88A', '#FFE47A', '#6FCB7A'],
    },
    autumn: {
      sky: ['#FFEBCF', '#FFDDB2', '#FFCD97'], sun: '#FFD447',
      far: '#E8A86B', near: '#C97A3C', ground: '#A5642E', shade: 'rgba(61,38,33,0.2)',
      trunk: '#5E3A24', canopy: ['#E84A5F', '#FF9E44', '#FFD447'], dots: ['#E84A5F', '#FF9E44', '#FFD447'],
    },
    winter: {
      sky: ['#EEF8FF', '#DBEEFB', '#C6E2F6'], sun: '#FFFFFF',
      far: '#BFD8EC', near: '#E1EEF9', ground: '#FFFFFF', shade: 'rgba(90,140,190,0.25)',
      trunk: '#5A4636', canopy: ['#2F6B4F', '#3F8A66', '#FFFFFF'], dots: ['#FFFFFF', '#CBE8FA'],
    },
  };

  function readPixelCfg() {
    const def = {
      mode: 'sketch',
      sfx8bit: true,
      crt: false,
      sparks: true,
      fullRetroFont: false,
    };
    try {
      const raw = localStorage.getItem(PX_CFG_KEY);
      if (raw) Object.assign(def, JSON.parse(raw));
    } catch (_) {}
    try {
      if (window.InkDayPixel && typeof window.InkDayPixel.getMode === 'function') {
        def.mode = window.InkDayPixel.getMode();
      } else if (document.documentElement.classList.contains('px-mode') && def.mode === 'sketch') {
        def.mode = document.documentElement.classList.contains('px-tama') ? 'tamagotchi' : 'auto';
      }
    } catch (_) {}
    return def;
  }

  function detectSeason() {
    try {
      const saved =
        localStorage.getItem('inkday_season') ||
        localStorage.getItem('inkday-season') ||
        localStorage.getItem('season') ||
        document.documentElement.getAttribute('data-season');
      if (saved && META[saved]) return saved;
    } catch (_) {}
    const m = new Date().getMonth() + 1;
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  }

  function getGreeting(h, isPx) {
    const tail = isPx ? 'với Shiba & Hải Cẩu 16-Bit nhé!' : 'cùng Shiba & Hải Cẩu nhé';
    if (h >= 5 && h <= 10) return `Chào buổi sáng! Mở sổ bắt đầu ngày mới thật vui ${tail} ☀️`;
    if (h >= 11 && h <= 13) return `Trưa rồi đó nha! Nghỉ tay chút xíu rồi xem lịch chiều ${tail} 🌤️`;
    if (h >= 14 && h <= 17) return `Chiều chill quá nè! Ghi chú vài điều nhỏ xinh ${tail} 🍃`;
    if (h >= 18 && h <= 21) return `Tối rồi đó nha! Tổng kết ngày hôm nay ${tail} ✨`;
    return `Khuya rồi đó nha! Ghi nốt việc xong đi ngủ sớm ${tail} 🌙`;
  }

  const pxCfg = readPixelCfg();
  const isPixel = pxCfg.mode === 'auto' || pxCfg.mode === 'tamagotchi';
  const modeBadgeText = pxCfg.mode === 'tamagotchi' ? 'COZY 16-BIT' : 'PIXEL 100%';

  // Pixel mode vẽ ở độ phân giải thấp rồi phóng to (nét vuông đều), sketch mode giữ 640x360
  const W = isPixel ? PW : 640;
  const H = isPixel ? PH : 360;
  const SC = W / 640; // hệ số quy đổi vận tốc/biên
  const M = isPixel ? 8 : 10; // lề wrap hạt

  if (isPixel && !document.getElementById('px-google-fonts')) {
    const link = document.createElement('link');
    link.id = 'px-google-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=VT323&display=swap';
    document.head.appendChild(link);
  }

  const hour = new Date().getHours();
  const timePhase = hour >= 19 || hour < 6 ? 'night' : hour >= 16 ? 'dusk' : 'day';
  let currentSeason = detectSeason();
  let manualBrowsing = false;
  let closing = false;
  let rafId = 0;
  let timer = 0;
  let progress = 0;
  let mediaToken = 0;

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
      justify-content: safe center;
      padding: 20px;
      padding:
        max(20px, env(safe-area-inset-top))
        max(20px, env(safe-area-inset-right))
        max(20px, env(safe-area-inset-bottom))
        max(20px, env(safe-area-inset-left));
      overflow-x: hidden;
      overflow-y: auto;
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
      flex-shrink: 0;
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
      width: max(200px, min(92vw, 420px, calc((100vh - 330px) * 1.7778)));
      width: max(200px, min(92vw, 420px, calc((100dvh - 330px) * 1.7778)));
      padding: 8px;
      border-radius: 22px;
      background: #fffaf0;
      border: 2px solid #d6c3a5;
      box-shadow: 0 14px 34px rgba(74, 52, 34, 0.16);
      flex-shrink: 0;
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
    .idv2-px-mesh,
    .idv2-px-crt,
    .idv2-px-chip {
      display: none;
      pointer-events: none;
    }
    .idv2-canvas,
    .idv2-scene {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    .idv2-scene {
      display: none;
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
      flex-shrink: 0;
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
      flex-shrink: 0;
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
      flex-shrink: 0;
    }
    @keyframes idv2-pulse {
      0%, 100% { opacity: 0.65; }
      50% { opacity: 1; }
    }

    /* === ĐỒNG BỘ COZY 16-BIT PIXEL ENGINE v2.1 === */
    #idv2-intro-root.idv2-px {
      font-family: ${pxCfg.fullRetroFont ? "'VT323', monospace" : "'Chakra Petch', 'VT323', monospace"};
      color: #3D2621;
      background-size: 20px 20px;
      transition: opacity 0.35s steps(4, end);
    }
    #idv2-intro-root.idv2-px .idv2-badge {
      border-radius: 4px;
      border: 3px solid #3D2621;
      background: #FFE47A;
      color: #3D2621;
      font-family: 'VT323', monospace;
      font-size: 20px;
      line-height: 1;
      padding: 5px 14px;
      letter-spacing: 0.06em;
      box-shadow: inset 0 2px 0 #FFF6C2, inset 0 -2px 0 #E6B933, 3px 3px 0 #3D2621;
      transition: transform 0.06s steps(2, end), box-shadow 0.06s steps(2, end);
    }
    #idv2-intro-root.idv2-px .idv2-badge:active {
      transform: translate(2px, 2px);
      box-shadow: inset 0 2px 0 rgba(0, 0, 0, 0.15);
    }
    #idv2-intro-root.idv2-px .idv2-title {
      font-family: 'VT323', monospace;
      font-size: clamp(40px, 9vw, 52px);
      letter-spacing: 0.12em;
      color: #FF9E44;
      text-shadow: 3px 3px 0 #3D2621, -1.5px -1.5px 0 #3D2621, 1.5px -1.5px 0 #3D2621, -1.5px 1.5px 0 #3D2621;
      margin: 8px 0 12px;
    }
    #idv2-intro-root.idv2-px .idv2-stage {
      border-radius: 6px;
      background: #FFF9E6;
      border: 3px solid #3D2621;
      padding: 7px;
      box-shadow: 0 0 0 2.5px #FFFFFF, 5px 5px 0 2px #3D2621;
    }
    #idv2-intro-root.idv2-px .idv2-frame {
      border-radius: 3px;
      border: 2.5px solid #3D2621;
      background: #3D2621;
    }
    #idv2-intro-root.idv2-px .idv2-img {
      image-rendering: pixelated;
      image-rendering: crisp-edges;
      filter: contrast(1.08) saturate(1.12);
    }
    #idv2-intro-root.idv2-px .idv2-canvas,
    #idv2-intro-root.idv2-px .idv2-scene {
      image-rendering: pixelated;
      image-rendering: crisp-edges;
    }
    #idv2-intro-root.idv2-px .idv2-frame.idv2-native-px .idv2-img {
      filter: none;
    }
    #idv2-intro-root.idv2-px .idv2-px-mesh {
      display: block;
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(61, 38, 33, 0.14) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(61, 38, 33, 0.14) 1px, transparent 1px);
      background-size: 4px 4px;
      mix-blend-mode: multiply;
    }
    #idv2-intro-root.idv2-px .idv2-frame.idv2-native-px .idv2-px-mesh {
      display: none;
    }
    #idv2-intro-root.idv2-px.idv2-crt .idv2-px-crt {
      display: block;
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(
        0deg,
        rgba(61, 38, 33, 0.12) 0px,
        rgba(61, 38, 33, 0.12) 1px,
        transparent 1px,
        transparent 3px
      );
    }
    #idv2-intro-root.idv2-px .idv2-px-chip {
      display: inline-block;
      position: absolute;
      top: 7px;
      right: 7px;
      padding: 1px 7px;
      border-radius: 3px;
      background: #67D5B5;
      border: 2px solid #3D2621;
      box-shadow: 0 0 0 1.5px #FFFFFF;
      font-family: 'VT323', monospace;
      font-size: 15px;
      font-weight: 700;
      line-height: 1.1;
      color: #3D2621;
      letter-spacing: 0.05em;
    }
    #idv2-intro-root.idv2-px .idv2-bubble {
      border-radius: 4px;
      border: 3px solid #3D2621;
      background: #FFF9E6;
      color: #3D2621;
      font-size: ${pxCfg.fullRetroFont ? '19px' : '13.5px'};
      line-height: ${pxCfg.fullRetroFont ? '1.2' : '1.4'};
      box-shadow: inset 0 2px 0 #FFFFFF, inset 0 -2px 0 #EEDDB8, 4px 4px 0 #3D2621;
    }
    #idv2-intro-root.idv2-px .idv2-bar-wrap {
      border-radius: 4px;
      background: #FF9E44;
      border: 3px solid #3D2621;
      box-shadow: inset 0 2px 0 #FFC482, inset 0 -2px 0 #D97224, 4px 4px 0 #3D2621;
    }
    #idv2-intro-root.idv2-px .idv2-track {
      border-radius: 2px;
      height: 14px;
      background: #3D2621;
      border: 2px solid #3D2621;
    }
    #idv2-intro-root.idv2-px .idv2-fill {
      border-radius: 0;
      background: repeating-linear-gradient(
        90deg,
        #86C64E 0px,
        #86C64E 10px,
        #B2E26C 10px,
        #B2E26C 12px,
        #559430 12px,
        #559430 14px
      );
      transition: width 0.12s steps(3, end);
    }
    #idv2-intro-root.idv2-px .idv2-hint {
      font-family: 'VT323', monospace;
      font-size: 20px;
      letter-spacing: 0.06em;
      color: #3D2621;
      animation: idv2-blink 0.9s steps(2, end) infinite;
    }
    @keyframes idv2-blink {
      0% { opacity: 1; }
      50% { opacity: 0.35; }
      100% { opacity: 1; }
    }

    /* Màn hình thấp (điện thoại xoay ngang): thu gọn khoảng cách để khỏi bị cắt */
    @media (max-height: 520px) {
      .idv2-title { margin: 4px 0 8px; font-size: 26px; }
      #idv2-intro-root.idv2-px .idv2-title { font-size: 34px; margin: 2px 0 6px; }
      .idv2-bubble, .idv2-bar-wrap { margin-top: 8px; }
      .idv2-hint { margin-top: 6px; }
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'idv2-intro-root';
  if (isPixel) root.classList.add('idv2-px');
  if (isPixel && pxCfg.crt) root.classList.add('idv2-crt');

  root.innerHTML = `
    <button type="button" class="idv2-badge" title="Bấm để xem thử mùa khác">${META[currentSeason].label}</button>
    <div class="idv2-title">INKDAY</div>
    <div class="idv2-stage">
      <div class="idv2-frame">
        <canvas class="idv2-scene" width="${PW}" height="${PH}"></canvas>
        <img class="idv2-img" alt="InkDay 4 mùa" />
        <div class="idv2-px-mesh"></div>
        <div class="idv2-wash" data-phase="${timePhase}"></div>
        <canvas class="idv2-canvas" width="${W}" height="${H}"></canvas>
        <div class="idv2-px-crt"></div>
        <span class="idv2-px-chip">${modeBadgeText}</span>
      </div>
    </div>
    <div class="idv2-bubble">${getGreeting(hour, isPixel)}</div>
    <div class="idv2-bar-wrap">
      <div class="idv2-icons"><span>🎒</span><span>📒</span></div>
      <div class="idv2-track"><div class="idv2-fill"></div></div>
      <div class="idv2-icons"><span>📅</span><span>🧡</span></div>
    </div>
    <div class="idv2-hint">${isPixel ? '▶ PRESS START / CHẠM ĐỂ VÀO SỔ ◀' : 'Chạm bất kỳ đâu để vào sổ ngay ▸'}</div>
  `;
  document.body.appendChild(root);

  const badgeEl = root.querySelector('.idv2-badge');
  const frameEl = root.querySelector('.idv2-frame');
  const imgEl = root.querySelector('.idv2-img');
  const fillEl = root.querySelector('.idv2-fill');
  const canvas = root.querySelector('.idv2-canvas');
  const sceneEl = root.querySelector('.idv2-scene');
  const ctx = canvas.getContext('2d');
  const sctx = sceneEl.getContext('2d');
  ctx.imageSmoothingEnabled = !isPixel;
  sctx.imageSmoothingEnabled = false;

  // ===== PIXEL ART HELPERS =====
  const spriteCache = {};

  // Dựng sprite từ ma trận ký tự -> canvas nhỏ (cache theo tên/màu/lật). Hỗ trợ bóng đổ 1px và viền tự sinh
  function makeSprite(rows, pal, fx, fy, shadow, outline) {
    const h = rows.length;
    const w = rows[0].length;
    const pad = outline ? 1 : 0;
    const cell = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '.' : rows[fy ? h - 1 - y : y][fx ? w - 1 - x : x]);
    const cv = document.createElement('canvas');
    cv.width = w + pad * 2 + (shadow ? 1 : 0);
    cv.height = h + pad * 2 + (shadow ? 1 : 0);
    const g = cv.getContext('2d');
    for (let pass = 0; pass < 3; pass++) {
      if ((pass === 0 && !shadow) || (pass === 1 && !outline)) continue;
      for (let y = -pad; y < h + pad; y++) {
        for (let x = -pad; x < w + pad; x++) {
          const ch = cell(x, y);
          const dx = x + pad;
          const dy = y + pad;
          if (pass === 0 && ch !== '.') {
            g.fillStyle = shadow;
            g.fillRect(dx + 1, dy + 1, 1, 1);
          } else if (
            pass === 1 &&
            ch === '.' &&
            (cell(x - 1, y) !== '.' || cell(x + 1, y) !== '.' || cell(x, y - 1) !== '.' || cell(x, y + 1) !== '.')
          ) {
            g.fillStyle = PX_OUT;
            g.fillRect(dx, dy, 1, 1);
          } else if (pass === 2 && ch !== '.' && pal[ch]) {
            g.fillStyle = pal[ch];
            g.fillRect(dx, dy, 1, 1);
          }
        }
      }
    }
    return cv;
  }

  function spriteFor(name, p, fx, fy) {
    const key = name + '|' + p.color + '|' + (fx ? 1 : 0) + (fy ? 1 : 0);
    let cv = spriteCache[key];
    if (!cv) {
      const pal = { o: PX_OUT, P: p.color, L: p.light, Y: '#FFE47A', S: '#8A5A3B', w: p.color };
      const shadow = name === 'snowM' || name === 'snowL' ? '#9CC9F0' : null;
      cv = spriteCache[key] = makeSprite(SPR[name], pal, fx, fy, shadow, !!OUTLINED[name]);
    }
    return cv;
  }

  function drawParticleSprite(p, tt) {
    let fx = Math.sin(tt * 3 + p.phase) > 0;
    let fy = Math.cos(tt * 2.2 + p.phase) > 0;
    const fr = Math.floor(tt * 3 + p.phase * 2) & 1;
    let name = p.kind;
    if (p.kind === 'petal') name = fr ? 'petalA' : 'petalB';
    else if (p.kind === 'leaf') name = fr ? 'leafA' : 'leafB';
    else fx = fy = false; // hoa & tuyết đối xứng, khỏi lật
    const cv = spriteFor(name, p, fx, fy);
    ctx.drawImage(cv, Math.round(p.x) - (cv.width >> 1), Math.round(p.y) - (cv.height >> 1));
  }

  // Đom đóm pixel: lõi 2x2 + quầng sáng nhiều mức (không dùng gradient)
  function drawFirefly(p, glow) {
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    const lv = glow > 0.66 ? 3 : glow > 0.33 ? 2 : 1;
    if (lv === 1) {
      ctx.fillStyle = 'rgba(255, 212, 71, 0.7)';
      ctx.fillRect(x, y, 1, 1);
      return;
    }
    ctx.fillStyle = lv === 3 ? 'rgba(255, 212, 71, 0.42)' : 'rgba(255, 212, 71, 0.26)';
    ctx.fillRect(x - 1, y - 1, 4, 1);
    ctx.fillRect(x - 1, y + 2, 4, 1);
    ctx.fillRect(x - 1, y, 1, 2);
    ctx.fillRect(x + 2, y, 1, 2);
    if (lv === 3) {
      ctx.fillStyle = 'rgba(255, 212, 71, 0.2)';
      ctx.fillRect(x - 2, y, 1, 1);
      ctx.fillRect(x + 3, y + 1, 1, 1);
      ctx.fillRect(x, y - 2, 1, 1);
      ctx.fillRect(x + 1, y + 3, 1, 1);
    }
    ctx.fillStyle = 'rgba(61, 38, 33, 0.5)';
    ctx.fillRect(x + 1, y + 2, 2, 1);
    ctx.fillRect(x + 2, y + 1, 1, 1);
    ctx.fillStyle = '#FFF3A1';
    ctx.fillRect(x, y, 2, 2);
    if (lv === 3) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function rngFactory(seed) {
    let a = seed >>> 0;
    return function () {
      a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
      return a / 4294967296;
    };
  }

  function pxDisc(g, cx, cy, r, col) {
    g.fillStyle = col;
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r + r * 0.6) g.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }

  function pxCloud(g, x, y) {
    g.fillStyle = '#FFFFFF';
    g.fillRect(x + 3, y, 6, 1);
    g.fillRect(x + 1, y + 1, 10, 1);
    g.fillRect(x, y + 2, 12, 2);
    g.fillStyle = 'rgba(61, 38, 33, 0.12)';
    g.fillRect(x, y + 3, 12, 1);
  }

  // Cảnh pixel dự phòng khi không tải được ảnh GIF của mùa
  function drawScene(s) {
    const g = sctx;
    const sc = SCENES[s];
    const w = PW;
    const h = PH;
    const gy = 72;
    const rnd = rngFactory(SEASONS.indexOf(s) * 977 + 13);
    g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);

    // Bầu trời: dải màu + dither chuyển màu
    const bh = 16;
    sc.sky.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, i * bh, w, h);
    });
    for (let i = 1; i < sc.sky.length; i++) {
      g.fillStyle = sc.sky[i];
      for (let x = 0; x < w; x++) {
        if ((x & 1) === 0) g.fillRect(x, i * bh - 1, 1, 1);
        if ((x & 3) === 0) g.fillRect(x, i * bh - 3, 1, 1);
      }
    }

    // Mặt trời + mây
    pxDisc(g, 84, 22, 7, PX_OUT);
    pxDisc(g, 84, 22, 6, sc.sun);
    g.globalAlpha = 0.6;
    g.fillStyle = '#FFFFFF';
    g.fillRect(82, 19, 2, 1);
    g.globalAlpha = 1;
    pxCloud(g, Math.round(40 + rnd() * 14), Math.round(10 + rnd() * 8));
    pxCloud(g, Math.round(108 + rnd() * 20), Math.round(26 + rnd() * 6));

    // Đồi xa + đồi gần (viền sáng 1px phía trên)
    const hill = (base, amp, f, ph, col) => {
      for (let x = 0; x < w; x++) {
        const y = Math.round(base + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.3 + ph * 1.7) * amp * 0.35);
        g.fillStyle = col;
        g.fillRect(x, y, 1, h - y);
        g.globalAlpha = 0.35;
        g.fillStyle = '#FFFFFF';
        g.fillRect(x, y, 1, 1);
        g.globalAlpha = 1;
      }
    };
    hill(56, 6, 0.045, 1.2, sc.far);
    hill(64, 5, 0.07, 3.1, sc.near);

    // Mặt đất + cỏ/hoa rơi
    g.fillStyle = sc.ground;
    g.fillRect(0, gy, w, h - gy);
    g.globalAlpha = 0.35;
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, gy, w, 1);
    g.globalAlpha = 1;
    g.fillStyle = sc.shade;
    for (let i = 0; i < 70; i++) {
      g.fillRect((rnd() * w) | 0, (gy + 2 + rnd() * (h - gy - 2)) | 0, 2, 1);
    }

    // Cây / tre / thông
    const tree = (x, base, th, rr) => {
      g.fillStyle = PX_OUT;
      g.fillRect(x - 2, base - th, 5, th);
      g.fillStyle = sc.trunk;
      g.fillRect(x - 1, base - th, 3, th);
      const blobs = [];
      for (let i = 0; i < 9; i++) {
        blobs.push({
          x: x + Math.round((rnd() - 0.5) * rr * 2.2),
          y: base - th - Math.round(rnd() * rr * 0.9),
          r: Math.round(rr * 0.45 + rnd() * rr * 0.35),
        });
      }
      blobs.forEach((b) => pxDisc(g, b.x, b.y, b.r + 1, PX_OUT));
      blobs.forEach((b, i) => pxDisc(g, b.x, b.y, b.r, sc.canopy[i % 2]));
      blobs.forEach((b) => pxDisc(g, b.x - 1, b.y - 1, Math.max(1, b.r - 3), sc.canopy[2]));
    };
    const bamboo = (x, top) => {
      g.fillStyle = PX_OUT;
      g.fillRect(x - 1, top, 4, gy - top + 2);
      g.fillStyle = sc.canopy[0];
      g.fillRect(x, top, 2, gy - top + 2);
      g.fillStyle = sc.canopy[1];
      g.fillRect(x, top, 1, gy - top + 2);
      g.fillStyle = PX_OUT;
      for (let y = top + 6; y < gy; y += 9) g.fillRect(x - 1, y, 4, 1);
      for (let y = top + 4; y < gy - 10; y += 14) {
        const d = rnd() < 0.5 ? -1 : 1;
        for (let i = 0; i < 5; i++) {
          const lx = d > 0 ? x + 2 + i : x - 1 - i;
          const ly = y - (i >> 1);
          g.fillStyle = PX_OUT;
          g.fillRect(lx, ly - 1, 1, 3);
          g.fillStyle = sc.canopy[2];
          g.fillRect(lx, ly, 1, 1);
        }
      }
    };
    const pine = (x, base, hgt) => {
      g.fillStyle = PX_OUT;
      g.fillRect(x - 2, base - 4, 5, 4);
      g.fillStyle = sc.trunk;
      g.fillRect(x - 1, base - 4, 3, 4);
      const tierH = Math.round(hgt / 3);
      const rows = [];
      for (let k = 0; k < 3; k++) {
        for (let r = 0; r < tierH + 2; r++) {
          rows.push({ y: base - 4 - hgt + k * tierH + r, hw: 1 + r + k, snow: r < 2 });
        }
      }
      rows.forEach((o) => {
        g.fillStyle = PX_OUT;
        g.fillRect(x - o.hw - 1, o.y, 2 * o.hw + 3, 1);
      });
      rows.forEach((o) => {
        if (o.snow) {
          g.fillStyle = '#FFFFFF';
          g.fillRect(x - o.hw, o.y, o.hw + 1, 1);
          g.fillStyle = '#DCEBF7';
          g.fillRect(x + 1, o.y, o.hw, 1);
        } else {
          g.fillStyle = sc.canopy[0];
          g.fillRect(x - o.hw, o.y, o.hw + 1, 1);
          g.fillStyle = sc.canopy[1];
          g.fillRect(x + 1, o.y, o.hw, 1);
        }
      });
    };

    if (s === 'summer') {
      [10, 22, 34, 126, 140, 152].forEach((bx) => bamboo(bx, Math.round(8 + rnd() * 22)));
    } else if (s === 'winter') {
      pine(28, gy + 4, 26);
      pine(124, gy + 4, 36);
    } else {
      tree(26, gy + 2, 12, 8);
      tree(122, gy + 4, 20, 12);
    }

    // Đốm màu rải trên nền
    for (let i = 0; i < 16; i++) {
      g.fillStyle = sc.dots[i % sc.dots.length];
      g.fillRect((rnd() * w) | 0, (gy + 3 + rnd() * (h - gy - 4)) | 0, 2, 1);
    }
  }

  function applySeasonBg(s) {
    const m = META[s];
    if (isPixel) {
      root.style.backgroundColor = m.pxBg;
      root.style.backgroundImage = `radial-gradient(${m.pxDot} 2px, transparent 2px)`;
    } else {
      root.style.backgroundImage = 'none';
      root.style.backgroundColor = m.bg;
    }
  }

  function loadSeasonMedia(s) {
    const token = ++mediaToken;
    const urls = isPixel
      ? [
          `${s}-pixel.gif`,
          `seasons/${s}-pixel.gif`,
          `${s}.gif`,
          `seasons/${s}.gif`,
          `https://nguyenngocminhanhhh21-afk.github.io/inkday-v2/seasons/${s}.gif`,
        ]
      : [
          `${s}.gif`,
          `seasons/${s}.gif`,
          `https://nguyenngocminhanhhh21-afk.github.io/inkday-v2/seasons/${s}.gif`,
        ];

    let idx = 0;
    sceneEl.style.display = 'none';
    imgEl.style.display = '';
    imgEl.onload = function () {
      if (token !== mediaToken) return;
      const currentUrl = urls[idx] || '';
      frameEl.classList.toggle('idv2-native-px', currentUrl.includes('-pixel.gif'));
    };
    imgEl.onerror = function () {
      if (token !== mediaToken) return;
      idx += 1;
      if (idx < urls.length) {
        imgEl.src = urls[idx];
        return;
      }
      // Hết đường tải ảnh -> dùng cảnh pixel tự vẽ
      imgEl.style.display = 'none';
      drawScene(s);
      sceneEl.style.display = 'block';
      frameEl.classList.add('idv2-native-px');
    };
    imgEl.src = urls[0];
    badgeEl.textContent = META[s].label;
    applySeasonBg(s);
  }

  let particles = [];
  function resetParticles(s) {
    particles = [];
    const rand = (a, b) => a + Math.random() * (b - a);
    let count = s === 'winter' ? 40 : s === 'summer' ? 24 : 28;
    if (isPixel) count = Math.round(count * 0.65);
    for (let i = 0; i < count; i++) {
      const r = s === 'winter' ? rand(2, 4.5) : rand(3.5, 6.5);
      const color =
        s === 'spring'
          ? ['#FFC2D1', '#FF8FA8', '#FFF1F2'][i % 3]
          : s === 'autumn'
          ? ['#E84A5F', '#FF9E44', '#FFD447'][i % 3]
          : s === 'winter'
          ? '#FFFFFF'
          : '#FFF3A1';
      const kind =
        s === 'spring'
          ? i % 5 === 0 ? 'flower' : 'petal'
          : s === 'autumn'
          ? 'leaf'
          : s === 'winter'
          ? r < 2.8 ? 'snowS' : r < 3.8 ? 'snowM' : 'snowL'
          : 'fly';
      particles.push({
        x: rand(0, W),
        y: rand(0, H),
        vx: (s === 'summer' ? rand(-12, 12) : rand(-24, -8)) * SC,
        vy: (s === 'summer' ? rand(-10, 10) : rand(16, 36)) * SC,
        r,
        phase: rand(0, Math.PI * 2),
        color,
        light: LIGHT[color] || color,
        kind,
      });
    }
  }

  let lastTs = performance.now();
  let t = 0;
  function animate(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    t += dt;
    ctx.clearRect(0, 0, W, H);

    for (const p of particles) {
      if (currentSeason === 'summer') {
        p.x += (p.vx + Math.sin(t * 1.8 + p.phase) * 14 * SC) * dt;
        p.y += (p.vy + Math.cos(t * 1.4 + p.phase) * 10 * SC) * dt;
        if (p.x < M) p.x = W - M;
        if (p.x > W - M) p.x = M;
        if (p.y < M) p.y = H - M;
        if (p.y > H - M) p.y = M;

        const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 3.5 + p.phase));
        if (isPixel) {
          drawFirefly(p, glow);
        } else {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
          g.addColorStop(0, `rgba(254, 249, 195, ${glow})`);
          g.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        p.x += (p.vx + Math.sin(t * 1.6 + p.phase) * 12 * SC) * dt;
        p.y += p.vy * dt;
        if (p.y > H + M) {
          p.y = -M;
          p.x = Math.random() * (W + 40 * SC);
        }
        if (p.x < -M * 1.5) p.x = W + M;

        if (isPixel) {
          drawParticleSprite(p, t);
        } else {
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
    }
    rafId = requestAnimationFrame(animate);
  }

  function playIntroSfx(type) {
    try {
      if (typeof window.playSound === 'function') window.playSound(type);
    } catch (_) {}
  }

  function onKeyDown(e) {
    // [FIX] Enter/Space trên nút đổi mùa chỉ đổi mùa, không đóng intro
    if (e.target === badgeEl && (e.key === 'Enter' || e.key === ' ')) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      e.preventDefault();
      closeIntro();
    }
  }

  function closeIntro() {
    if (closing) return;
    closing = true;
    clearInterval(timer);
    window.removeEventListener('keydown', onKeyDown);
    if (isPixel && pxCfg.sfx8bit) playIntroSfx('switch');
    root.classList.add('idv2-hide');
    setTimeout(() => {
      cancelAnimationFrame(rafId);
      imgEl.onload = imgEl.onerror = null;
      root.remove();
      style.remove();
    }, 450);
  }

  badgeEl.addEventListener('click', (e) => {
    e.stopPropagation();
    manualBrowsing = true;
    if (isPixel && pxCfg.sfx8bit) playIntroSfx('tap');
    const nextIdx = (SEASONS.indexOf(currentSeason) + 1) % SEASONS.length;
    currentSeason = SEASONS[nextIdx];
    loadSeasonMedia(currentSeason);
    resetParticles(currentSeason);
  });

  root.addEventListener('click', closeIntro);
  window.addEventListener('keydown', onKeyDown);

  loadSeasonMedia(currentSeason);
  resetParticles(currentSeason);
  rafId = requestAnimationFrame(animate);

  timer = setInterval(() => {
    progress = Math.min(100, progress + 4);
    fillEl.style.width = `${progress}%`;
    if (progress >= 100) {
      clearInterval(timer);
      // [FIX] Kiểm tra lại lúc hết trễ: nếu người dùng vừa bấm đổi mùa thì không tự đóng
      if (!manualBrowsing) {
        setTimeout(() => {
          if (!manualBrowsing) closeIntro();
        }, 650);
      }
    }
  }, 130);
})();
