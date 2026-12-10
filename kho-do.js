/* =====================================================================
   INKDAY UPDATE: KHO ĐỒ V2 — ĐỒNG BỘ VÍ XU CHUNG + KẾT HỢP TỦ ĐỒ
   - Đồng bộ 100% xu Plan + xu Vào Trận + Túi Mù + Cloud về chung 1 ví
   - 20 Bộ Mix & Match 3 tầng (Đầu + Đồ + Hiệu ứng) cho cả 🐰 Thỏ, 🦭 Hải Cẩu & 🦢 Thiên Nga
   - 8 Phông Nền Động cho khung ở linh vật
   - Kết nối 1 chạm với Tủ đồ Linh vật & giữ trọn chu kỳ hoạt cảnh 10s
   ===================================================================== */
(function () {
  if (typeof state === 'undefined' || typeof window.renderBunnyMascot !== 'function') return;

  /* -------------------------------------------------
     1. CSS HIỆU ỨNG ĐỘNG, 8 PHÔNG NỀN & GIAO DIỆN KHO ĐỒ V2
     ------------------------------------------------- */
  const kdStyle = document.createElement('style');
  kdStyle.textContent = `
    .bunny-svg, .swan-svg, .bunny-stage {
      overflow: visible !important;
    }

    .kd-action-pill {
      position: absolute;
      top: -11px;
      left: 50%;
      transform: translateX(-50%) scale(0.85);
      background: var(--accent-3);
      color: var(--badge-text);
      border: 2px solid var(--ink);
      border-radius: 12px;
      padding: 2px 8px;
      font-family: var(--font-hand);
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
      box-shadow: 2px 2px 0px var(--shadow-color);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.22s ease, transform 0.22s ease;
      z-index: 6;
    }
    [data-theme="electric-tundra"] .kd-action-pill { border-color: #00FFFF; }
    .kd-action-pill.show { opacity: 1; transform: translateX(-50%) scale(1); }

    /* === 8 PHÔNG NỀN CHO KHUNG ĐỨNG LINH VẬT === */
    .kd-bg-matcha-rain {
      background: linear-gradient(160deg, #DCFCE7 0%, #BEF264 55%, #86EFAC 100%) !important;
      border-color: #4D7C0F !important;
    }
    .kd-bg-pastel-cloud {
      background: linear-gradient(155deg, #FBCFE8 0%, #DDD6FE 52%, #BAE6FD 100%) !important;
      border-color: #EC2B7A !important;
    }
    .kd-bg-swan-lake {
      background: radial-gradient(circle at 75% 22%, #FEF08A 0%, #312E81 36%, #0F172A 100%) !important;
      border-color: #93C5FD !important;
    }
    .kd-bg-mushroom-forest {
      background: radial-gradient(circle at 30% 25%, #365314 0%, #14532D 55%, #052E16 100%) !important;
      border-color: #CEFF32 !important;
    }
    .kd-bg-y2k-cyber {
      background: radial-gradient(circle at 20% 15%, #EC2B7A 0%, #1E1B4B 52%, #00B2D7 100%) !important;
      border-color: #00FFFF !important;
    }
    .kd-bg-aurora-ice {
      background: linear-gradient(150deg, #0F172A 0%, #0284C7 45%, #34D399 78%, #C084FC 100%) !important;
      border-color: #00FFFF !important;
    }
    .kd-bg-royal-opera {
      background: radial-gradient(circle at 50% 20%, #FDE047 0%, #9F1239 42%, #4C0519 100%) !important;
      border-color: #FACC15 !important;
    }

    /* === ANIMATION SVG CHO BỘ ĐỒ === */
    .kd-blink { transform-box: fill-box; transform-origin: center; animation: kdBlinkAnim 1.5s ease-in-out infinite; }
    .kd-blink-delay { transform-box: fill-box; transform-origin: center; animation: kdBlinkAnim 1.5s ease-in-out 0.75s infinite; }
    @keyframes kdBlinkAnim {
      0%, 100% { opacity: 0.25; transform: scale(0.55) rotate(0deg); }
      50% { opacity: 1; transform: scale(1.22) rotate(22deg); }
    }

    .kd-float { transform-box: fill-box; transform-origin: center; animation: kdFloatAnim 2.4s ease-in-out infinite; }
    .kd-float-alt { transform-box: fill-box; transform-origin: center; animation: kdFloatAnim 2.8s ease-in-out 0.9s infinite; }
    @keyframes kdFloatAnim {
      0%, 100% { transform: translateY(0px) rotate(-4deg); }
      50% { transform: translateY(-6px) rotate(5deg); }
    }

    .kd-rise { transform-box: fill-box; transform-origin: center; animation: kdRiseAnim 2.2s ease-out infinite; }
    .kd-rise-delay { transform-box: fill-box; transform-origin: center; animation: kdRiseAnim 2.2s ease-out 1.1s infinite; }
    @keyframes kdRiseAnim {
      0% { opacity: 0; transform: translateY(6px) scale(0.6); }
      30% { opacity: 1; }
      100% { opacity: 0; transform: translateY(-14px) scale(1.1); }
    }

    .kd-sway { transform-box: fill-box; transform-origin: top center; animation: kdSwayAnim 2s ease-in-out infinite; }
    @keyframes kdSwayAnim {
      0%, 100% { transform: rotate(-6deg); }
      50% { transform: rotate(6deg); }
    }

    .kd-pulse { transform-box: fill-box; transform-origin: center; animation: kdPulseAnim 1.8s ease-in-out infinite; }
    @keyframes kdPulseAnim {
      0%, 100% { opacity: 0.45; transform: scale(0.95); }
      50% { opacity: 1; transform: scale(1.06); }
    }

    .kd-flap { transform-box: fill-box; transform-origin: center; animation: kdFlapAnim 1.3s ease-in-out infinite; }
    @keyframes kdFlapAnim {
      0%, 100% { transform: scaleX(1) rotate(0deg); }
      50% { transform: scaleX(0.74) rotate(-6deg); }
    }

    /* === CHU KỲ 10S: NHAI CÀ RỐT / CÁ HỒI & NHÚN NHẢY === */
    .kd-chew-body { animation: kdBodyMunch 0.42s ease-in-out infinite !important; }
    @keyframes kdBodyMunch {
      0%, 100% { transform: scale(1, 1) translateY(0px); }
      50% { transform: scale(1.04, 0.96) translateY(1.5px); }
    }
    .kd-food-bite { transform-box: fill-box; transform-origin: center; animation: kdFoodNibble 0.42s ease-in-out infinite; }
    @keyframes kdFoodNibble {
      0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
      50% { transform: translate(-2.5px, -2px) rotate(-12deg) scale(0.94); }
    }
    .kd-crumb { transform-box: fill-box; transform-origin: center; animation: kdCrumbPop 0.65s ease-out infinite; }
    @keyframes kdCrumbPop {
      0% { opacity: 1; transform: translate(0px, 0px) scale(0.7); }
      100% { opacity: 0; transform: translate(9px, -11px) scale(1.2); }
    }
    .kd-dance-bunny { animation: kdDanceBunny 0.56s cubic-bezier(0.34, 1.56, 0.64, 1) infinite !important; }
    @keyframes kdDanceBunny {
      0%, 100% { transform: translateY(0px) rotate(0deg) scale(1, 1); }
      25% { transform: translateY(-9px) rotate(-7deg) scale(0.96, 1.06); }
      50% { transform: translateY(1px) rotate(0deg) scale(1.07, 0.93); }
      75% { transform: translateY(-9px) rotate(7deg) scale(0.96, 1.06); }
    }
    .kd-dance-seal { animation: kdDanceSeal 0.62s ease-in-out infinite !important; }
    @keyframes kdDanceSeal {
      0%, 100% { transform: translateY(0px) rotate(0deg) scale(1, 1); }
      25% { transform: translateY(-6px) rotate(-9deg) scale(1.06, 0.95); }
      50% { transform: translateY(2px) rotate(0deg) scale(1.1, 0.9); }
      75% { transform: translateY(-6px) rotate(9deg) scale(1.06, 0.95); }
    }
    .kd-note-fly { transform-box: fill-box; transform-origin: center; animation: kdNoteFly 0.9s ease-out infinite; }
    @keyframes kdNoteFly {
      0% { opacity: 0; transform: translateY(4px) scale(0.6) rotate(-10deg); }
      35% { opacity: 1; }
      100% { opacity: 0; transform: translateY(-16px) scale(1.15) rotate(14deg); }
    }

    /* === MODAL KHO ĐỒ V2 === */
    .kd-open-btn {
      background: var(--accent-1) !important;
      color: var(--btn-text) !important;
    }
    .kd-preview-stage {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      margin-bottom: 10px;
      border: 2.2px solid var(--ink);
      border-radius: 18px 15px 19px 14px;
      background: var(--surface-soft);
    }
    [data-theme="electric-tundra"] .kd-preview-stage { border-color: #00FFFF; }

    .kd-preview-box {
      width: 96px;
      height: 96px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--surface);
      border: 2.2px dashed var(--accent-1);
      border-radius: 22px;
      position: relative;
      overflow: visible;
    }

    .kd-slot-tabs {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 5px;
      margin-bottom: 11px;
    }
    .kd-slot-btn {
      font-family: var(--font-hand);
      font-size: 11.5px;
      font-weight: 700;
      padding: 7px 3px;
      border-radius: 12px;
      border: 2px solid var(--ink);
      background: var(--surface-soft);
      color: var(--ink);
      cursor: pointer;
      white-space: nowrap;
    }
    [data-theme="electric-tundra"] .kd-slot-btn { border-color: rgba(0, 255, 255, 0.75); }
    .kd-slot-btn.active {
      background: var(--accent-1);
      color: var(--btn-text);
      box-shadow: 2px 2px 0px var(--shadow-color);
    }

    .kd-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    @media (min-width: 860px) {
      .kd-grid { grid-template-columns: repeat(3, 1fr); }
    }

    .kd-card {
      padding: 10px;
      border: 2.2px solid var(--ink);
      border-radius: 16px 13px 17px 14px;
      background: var(--surface-soft);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 5px;
    }
    [data-theme="electric-tundra"] .kd-card { border-color: #00FFFF; }
    .kd-card.active {
      background: var(--accent-3);
      color: var(--badge-text);
      box-shadow: 3px 3px 0px var(--shadow-color);
    }
    .kd-card.is-new {
      border-color: var(--accent-1);
    }
    .kd-style-badge {
      font-family: var(--font-hand);
      font-size: 10px;
      font-weight: 700;
      padding: 1px 7px;
      border-radius: 99px;
      border: 1.4px solid var(--ink);
      background: var(--surface);
      color: var(--ink);
    }
    .kd-style-badge.new-tag {
      background: var(--accent-1);
      color: var(--btn-text);
    }
    .kd-bg-swatch {
      width: 48px;
      height: 32px;
      border-radius: 10px;
      border: 2px solid var(--ink);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
    }
    .kd-equipped-summary {
      font-size: 11.5px;
      line-height: 1.45;
      color: var(--ink-muted);
    }
    .kd-equipped-summary b { color: var(--ink); }

    .kd-bridge-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      margin-bottom: 10px;
      border: 2px dashed var(--accent-1);
      border-radius: 14px;
      background: var(--surface-soft);
      font-family: var(--font-hand);
      font-size: 12px;
      font-weight: 700;
      flex-wrap: wrap;
    }
  `;
  document.head.appendChild(kdStyle);

  /* -------------------------------------------------
     2. TRỢ GIÚP TỌA ĐỘ TỰ ĐỘNG CHO CẢ 3 LINH VẬT
     ------------------------------------------------- */
  function wrapHead(m, innerSvg) {
    if (m === 'swan') {
      return `<g transform="translate(6, -2) scale(0.76)">${innerSvg}</g>`;
    }
    if (m === 'seal') {
      return `<g transform="translate(0, 2)">${innerSvg}</g>`;
    }
    return `<g transform="translate(0, -4)">${innerSvg}</g>`;
  }

  function wrapBody(m, innerSvg) {
    if (m === 'swan') {
      return `<g transform="translate(2, 1)">${innerSvg}</g>`;
    }
    if (m === 'seal') {
      return `<g transform="translate(0, 2)">${innerSvg}</g>`;
    }
    return `<g>${innerSvg}</g>`;
  }

  /* -------------------------------------------------
     3. DANH SÁCH 20 BỘ MIX & MATCH (12 CŨ + 8 MỚI ĐỘC LẠ)
     ------------------------------------------------- */
  const KHO_DO_SETS = [
    // === 12 BỘ CŨ (GIỮ NGUYÊN KHÔNG MẤT ĐỒ ĐÃ MỞ) ===
    {
      id: 'tarot',
      name: 'Tarot Hắc Nguyệt',
      style: 'Mystic Tarot',
      icon: '🔮',
      price: 0,
      headName: 'Mũ Phù Thủy Chỉ Vàng',
      bodyName: 'Áo Choàng Lá Bài',
      auraName: 'Trăng & Bụi Sao Tím',
      head: (m) => wrapHead(m, `
        <ellipse cx="50" cy="27" rx="25" ry="5.5" fill="#2A1B47" stroke="#221A26" stroke-width="2.2"/>
        <path d="M35 26 C38 8 54 4 64 11 C57 14 57 18 65 26 Z" fill="#3B1D6A" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M37 22 Q50 26 63 22" stroke="#FACC15" stroke-width="2.6" fill="none"/>
        <circle cx="50" cy="15" r="2.2" fill="#FACC15" class="kd-blink"/>`),
      body: (m) => wrapBody(m, `
        <path d="M26 64 Q50 76 74 64 L78 82 Q50 90 22 82 Z" fill="#3B1D6A" stroke="#221A26" stroke-width="2.2" opacity="0.92"/>
        <path d="M46 69 L50 75 L54 69" stroke="#FACC15" stroke-width="2.2" fill="none"/>
        <g class="kd-float" transform="translate(11, 56) rotate(-14)">
          <rect x="0" y="0" width="12" height="17" rx="2" fill="#FFFDF5" stroke="#221A26" stroke-width="1.8"/>
          <path d="M6 4 L8 8.5 L6 13 L4 8.5 Z" fill="#9333EA"/>
        </g>`),
      aura: () => `
        <g class="kd-blink" transform="translate(84, 22)">
          <path d="M4 0 A7 7 0 1 0 4 13 A5 5 0 1 1 4 0 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.6"/>
        </g>
        <path class="kd-blink-delay" d="M13 24 L15 29 L20 31 L15 33 L13 38 L11 33 L6 31 L11 29 Z" fill="#C084FC" stroke="#221A26" stroke-width="1.4"/>
        <circle class="kd-rise" cx="85" cy="68" r="2.8" fill="#FACC15"/>
        <circle class="kd-rise-delay" cx="15" cy="76" r="2.5" fill="#C084FC"/>`
    },

    {
      id: 'jellyfish',
      name: 'Sứa Biển Neon',
      style: 'Bioluminescent',
      icon: '🪼',
      price: 0,
      headName: 'Dù Sứa Phát Sáng',
      bodyName: 'Dải Tua Sứa Lấp Lánh',
      auraName: 'Bong Bóng Cyan',
      head: (m) => wrapHead(m, `
        <g class="kd-float">
          <path d="M27 31 C27 12 73 12 73 31 C65 27 57 32 50 28 C43 32 35 27 27 31 Z"
                fill="rgba(0, 240, 255, 0.72)" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="42" cy="21" rx="4.5" ry="2.2" fill="#FFFFFF" opacity="0.8"/>
          <circle cx="58" cy="22" r="2" fill="#FE7BBF"/>
        </g>`),
      body: (m) => wrapBody(m, `
        <path class="kd-sway" d="M23 58 Q18 69 24 80" stroke="#00E5FF" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path class="kd-sway" d="M77 58 Q83 69 76 80" stroke="#FE7BBF" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M35 72 Q50 79 65 72" stroke="#00E5FF" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="76" r="4" fill="#FF77AD" stroke="#221A26" stroke-width="1.6"/>`),
      aura: () => `
        <circle class="kd-rise" cx="14" cy="48" r="4.5" fill="rgba(0,255,255,0.45)" stroke="#00B2D7" stroke-width="1.6"/>
        <circle class="kd-rise-delay" cx="86" cy="42" r="3.5" fill="rgba(254,123,191,0.55)" stroke="#EC2B7A" stroke-width="1.5"/>
        <circle class="kd-rise" cx="82" cy="72" r="2.6" fill="#00FFFF"/>
        <path class="kd-blink" d="M16 20 L17.5 24 L21.5 25.5 L17.5 27 L16 31 L14.5 27 L10.5 25.5 L14.5 24 Z" fill="#00FFFF"/>`
    },

    {
      id: 'matcha',
      name: 'Matcha Đạo',
      style: 'Uji Alchemist',
      icon: '🍵',
      price: 0,
      headName: 'Mũ Lá Trà & Kem Sữa',
      bodyName: 'Khăn Matcha & Ly Đá',
      auraName: 'Lá Trà & Bọt Sữa Bay',
      head: (m) => wrapHead(m, `
        <path d="M36 28 Q50 15 64 28 Q50 25 36 28 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2"/>
        <path d="M50 20 C44 10 34 12 37 21 C41 23 47 22 50 20 Z" fill="#84CC16" stroke="#221A26" stroke-width="2"/>
        <path d="M50 20 C56 9 67 12 63 21 C59 23 53 22 50 20 Z" fill="#4D7C0F" stroke="#221A26" stroke-width="2"/>`),
      body: (m) => wrapBody(m, `
        <path d="M31 66 Q50 75 69 66 L67 74 Q50 82 33 74 Z" fill="#A3E635" stroke="#221A26" stroke-width="2.1"/>
        <g class="kd-float" transform="translate(74, 52)">
          <path d="M2 5 L15 5 L13 21 L4 21 Z" fill="#A3E635" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <path d="M2 5 L15 5 L14.5 10 L2.5 10 Z" fill="#FFFDF5" stroke="#221A26" stroke-width="1.5"/>
          <line x1="9" y1="0" x2="11" y2="10" stroke="#EC2B7A" stroke-width="2.2" stroke-linecap="round"/>
        </g>`),
      aura: () => `
        <ellipse class="kd-rise" cx="15" cy="40" rx="4.5" ry="2.4" transform="rotate(-30 15 40)" fill="#84CC16" stroke="#221A26" stroke-width="1.4"/>
        <ellipse class="kd-rise-delay" cx="85" cy="30" rx="4" ry="2.2" transform="rotate(25 85 30)" fill="#CEFF32" stroke="#221A26" stroke-width="1.4"/>
        <circle class="kd-blink" cx="17" cy="70" r="3" fill="#FFFDF5" stroke="#84CC16" stroke-width="1.6"/>`
    },

    {
      id: 'y2k-hacker',
      name: 'Y2K Hacker',
      style: 'Cyber Acid',
      icon: '⚡',
      price: 0,
      headName: 'Ăng-ten Trái Tim Bạc',
      bodyName: 'Kính Visor Acid Neon',
      auraName: 'Sao Y2K Blink-Blink',
      head: (m) => wrapHead(m, `
        <path d="M40 27 L34 12" stroke="#94A3B8" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M60 27 L66 12" stroke="#94A3B8" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="34" cy="11" r="4" fill="#CEFF32" stroke="#221A26" stroke-width="1.8" class="kd-blink"/>
        <circle cx="66" cy="11" r="4" fill="#EC2B7A" stroke="#221A26" stroke-width="1.8" class="kd-blink-delay"/>`),
      body: (m) => {
        if (m === 'swan') {
          return `<g transform="translate(8, -11) scale(0.72)">
            <path d="M31 45 L72 45 L69 55 Q51.5 52 34 55 Z" fill="rgba(236,43,122,0.82)" stroke="#221A26" stroke-width="2.4" stroke-linejoin="round"/>
            <line x1="36" y1="49" x2="66" y2="49" stroke="#CEFF32" stroke-width="2.6" stroke-linecap="round"/>
          </g>`;
        }
        return `<g transform="translate(0, ${m === 'seal' ? -4 : 0})">
          <path d="M31 45 L72 45 L69 55 Q51.5 52 34 55 Z" fill="rgba(236,43,122,0.82)" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="36" y1="49" x2="66" y2="49" stroke="#CEFF32" stroke-width="2.4" stroke-linecap="round"/>
        </g>`;
      },
      aura: () => `
        <path class="kd-blink" d="M14 26 C15 31 18 34 23 35 C18 36 15 39 14 44 C13 39 10 36 5 35 C10 34 13 31 14 26 Z" fill="#CEFF32" stroke="#221A26" stroke-width="1.6"/>
        <path class="kd-blink-delay" d="M86 52 C87 56 89 58 93 59 C89 60 87 62 86 66 C85 62 83 60 79 59 C83 58 85 56 86 52 Z" fill="#00FFFF" stroke="#221A26" stroke-width="1.6"/>
        <path class="kd-float" d="M84 18 L80 26 L85 26 L81 34" stroke="#EC2B7A" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    },

    {
      id: 'doodle-artist',
      name: 'Họa Sĩ Bút Sáp',
      style: 'Doodle Pop-Art',
      icon: '🎨',
      price: 25,
      headName: 'Mũ Nồi Vẩy Sơn',
      bodyName: 'Bảng Màu & Cọ Neon',
      auraName: 'Đốm Sơn Nhảy Múa',
      head: (m) => wrapHead(m, `
        <g transform="rotate(-9 50 24)">
          <ellipse cx="50" cy="24" rx="22" ry="9" fill="#FF77AD" stroke="#221A26" stroke-width="2.4"/>
          <line x1="50" y1="15" x2="52" y2="9" stroke="#221A26" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="40" cy="23" r="2.5" fill="#EEF660"/>
          <circle cx="58" cy="22" r="2.8" fill="#00B2D7"/>
          <circle cx="49" cy="26" r="2" fill="#FFFFFF"/>
        </g>`),
      body: (m) => wrapBody(m, `
        <g class="kd-float" transform="translate(69, 58)">
          <ellipse cx="10" cy="11" rx="11" ry="9" fill="#FFFDF5" stroke="#221A26" stroke-width="2"/>
          <circle cx="6" cy="8" r="2.3" fill="#EC2B7A"/>
          <circle cx="13" cy="7" r="2.3" fill="#EEF660"/>
          <circle cx="15" cy="13" r="2.3" fill="#00B2D7"/>
          <circle cx="7" cy="14" r="2.1" fill="#A3E635"/>
        </g>`),
      aura: () => `
        <circle class="kd-blink" cx="14" cy="36" r="4" fill="#EC2B7A" stroke="#221A26" stroke-width="1.5"/>
        <circle class="kd-blink-delay" cx="18" cy="64" r="3.5" fill="#EEF660" stroke="#221A26" stroke-width="1.5"/>
        <circle class="kd-float" cx="86" cy="34" r="4" fill="#00B2D7" stroke="#221A26" stroke-width="1.5"/>`
    },

    {
      id: 'saigon-chill',
      name: 'Sài Gòn Chill',
      style: 'Retro Street',
      icon: '🧋',
      price: 30,
      headName: 'Nón Lá Hoa Pop-Art',
      bodyName: 'Kính Tròn & Cà Phê Đá',
      auraName: 'Viên Đá Lạnh Bay',
      head: (m) => wrapHead(m, `
        <polygon points="50,6 20,30 80,30" fill="#FCE79D" stroke="#221A26" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="33" y1="20" x2="67" y2="20" stroke="#D97706" stroke-width="1.6"/>
        <circle cx="60" cy="24" r="3.4" fill="#EC2B7A" stroke="#221A26" stroke-width="1.4"/>
        <circle cx="60" cy="24" r="1.3" fill="#EEF660"/>`),
      body: (m) => {
        const glasses = m === 'swan'
          ? `<circle cx="38" cy="29" r="5" fill="rgba(255,255,255,0.28)" stroke="#221A26" stroke-width="1.8"/>
             <circle cx="50" cy="29" r="5" fill="rgba(255,255,255,0.28)" stroke="#221A26" stroke-width="1.8"/>
             <line x1="43" y1="29" x2="45" y2="29" stroke="#221A26" stroke-width="1.8"/>`
          : `<g transform="translate(0, ${m === 'seal' ? -4 : 0})">
               <circle cx="${m === 'seal' ? 37 : 44}" cy="51" r="7" fill="rgba(255,255,255,0.28)" stroke="#221A26" stroke-width="2.1"/>
               <circle cx="${m === 'seal' ? 63 : 67}" cy="51" r="7" fill="rgba(255,255,255,0.28)" stroke="#221A26" stroke-width="2.1"/>
               <line x1="${m === 'seal' ? 44 : 51}" y1="51" x2="${m === 'seal' ? 56 : 60}" y2="51" stroke="#221A26" stroke-width="2.1"/>
             </g>`;
        return `${glasses}
          <g class="kd-float" transform="translate(10, 60)">
            <rect x="2" y="4" width="12" height="16" rx="2" fill="#92400E" stroke="#221A26" stroke-width="1.8"/>
            <rect x="2" y="13" width="12" height="7" rx="1" fill="#FDE68A"/>
            <path d="M8 4 L8 -2 L13 -4" stroke="#EC2B7A" stroke-width="2" fill="none" stroke-linecap="round"/>
          </g>`;
      },
      aura: () => `
        <rect class="kd-rise" x="80" y="34" width="7" height="7" rx="1.5" fill="rgba(186,230,253,0.85)" stroke="#0284C7" stroke-width="1.5"/>
        <rect class="kd-rise-delay" x="13" y="34" width="6" height="6" rx="1.5" fill="rgba(186,230,253,0.85)" stroke="#0284C7" stroke-width="1.5"/>
        <path class="kd-blink" d="M85 60 Q88 55 85 50" stroke="#F59E0B" stroke-width="2" fill="none" stroke-linecap="round"/>`
    },

    {
      id: 'aurora-tundra',
      name: 'Cực Quang Bắc Cực',
      style: 'Aurora Tundra',
      icon: '❄️',
      price: 35,
      headName: 'Sừng Pha Lê Băng',
      bodyName: 'Khăn Dải Cực Quang',
      auraName: 'Tuyết Tinh Thể Chớp',
      head: (m) => wrapHead(m, `
        <path d="M36 27 L27 11 M31 19 L23 17 M32 16 L36 10" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M64 27 L73 11 M69 19 L77 17 M68 16 L64 10" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="27" cy="10" r="2.6" fill="#E0F2FE" class="kd-blink"/>
        <circle cx="73" cy="10" r="2.6" fill="#E0F2FE" class="kd-blink-delay"/>`),
      body: (m) => wrapBody(m, `
        <path d="M29 66 Q50 75 71 66 L68 75 Q50 83 32 75 Z" fill="#00FFFF" stroke="#221A26" stroke-width="2.1"/>
        <path class="kd-sway" d="M62 72 L67 88 L59 87 Z" fill="#A855F7" stroke="#221A26" stroke-width="1.8"/>`),
      aura: () => `
        <g class="kd-blink" transform="translate(14, 34)">
          <path d="M0 -6 V6 M-6 0 H6 M-4 -4 L4 4 M-4 4 L4 -4" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g class="kd-blink-delay" transform="translate(86, 46)">
          <path d="M0 -5 V5 M-5 0 H5 M-3.5 -3.5 L3.5 3.5 M-3.5 3.5 L3.5 -3.5" stroke="#00FFFF" stroke-width="2" stroke-linecap="round"/>
        </g>
        <path class="kd-pulse" d="M12 16 Q50 4 88 16" stroke="#34D399" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.7"/>`
    },

    {
      id: 'dreamcore',
      name: 'Rạp Xiếc Siêu Thực',
      style: 'Dreamcore',
      icon: '🎪',
      price: 40,
      headName: 'Mũ Chóp Mắt Cười',
      bodyName: 'Cổ Bèo Sọc Trắng Đen',
      auraName: 'Mắt Sao Xoay Vòng',
      head: (m) => wrapHead(m, `
        <g transform="rotate(14 55 24)">
          <polygon points="52,4 37,27 67,27" fill="#EC2B7A" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M44 16 L60 16 M40 22 L64 22" stroke="#FFFFFF" stroke-width="2.6"/>
          <circle cx="52" cy="4" r="3.8" fill="#EEF660" stroke="#221A26" stroke-width="1.8"/>
        </g>`),
      body: (m) => wrapBody(m, `
        <path d="M27 67 L35 76 L43 68 L50 77 L57 68 L65 76 L73 67" fill="#FFFFFF" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="35" cy="76" r="2.2" fill="#221A26"/>
        <circle cx="50" cy="77" r="2.4" fill="#EC2B7A"/>
        <circle cx="65" cy="76" r="2.2" fill="#221A26"/>`),
      aura: () => `
        <g class="kd-float" transform="translate(13, 30)">
          <ellipse cx="0" cy="0" rx="7" ry="4.5" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="0" cy="0" r="2.4" fill="#EC2B7A"/>
        </g>
        <path class="kd-blink-delay" d="M86 24 L88 29 L93 31 L88 33 L86 38 L84 33 L79 31 L84 29 Z" fill="#EEF660" stroke="#221A26" stroke-width="1.4"/>`
    },

    {
      id: 'cloudcore',
      name: 'Thợ Săn Mây Kẹo',
      style: 'Cloudcore',
      icon: '☁️',
      price: 40,
      headName: 'Vòng Mây Cầu Vồng',
      bodyName: 'Đôi Cánh Mây Bồng Bềnh',
      auraName: 'Mưa Tim Pastel',
      head: (m) => wrapHead(m, `
        <g class="kd-float">
          <path d="M36 22 A14 14 0 0 1 64 22" fill="none" stroke="#FE7BBF" stroke-width="4" stroke-linecap="round"/>
          <path d="M40 22 A10 10 0 0 1 60 22" fill="none" stroke="#FCE79D" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M44 22 A6 6 0 0 1 56 22" fill="none" stroke="#93C5FD" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="35" cy="23" r="5" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="65" cy="23" r="5" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
        </g>`),
      body: (m) => wrapBody(m, `
        <path class="kd-float" d="M22 57 C11 52 9 65 17 69 C13 75 21 79 26 71 Z" fill="#FFF0F6" stroke="#221A26" stroke-width="2"/>
        <path class="kd-float-alt" d="M78 57 C89 52 91 65 83 69 C87 75 79 79 74 71 Z" fill="#FFF0F6" stroke="#221A26" stroke-width="2"/>`),
      aura: () => `
        <path class="kd-rise" d="M14 44 C14 41 10 40 10 43 C10 46 14 49 14 49 C14 49 18 46 18 43 C18 40 14 41 14 44 Z" fill="#FE7BBF" stroke="#221A26" stroke-width="1.2"/>
        <path class="kd-rise-delay" d="M86 38 C86 35 82 34 82 37 C82 40 86 43 86 43 C86 43 90 40 90 37 C90 34 86 35 86 38 Z" fill="#93C5FD" stroke="#221A26" stroke-width="1.2"/>
        <circle class="kd-blink" cx="84" cy="70" r="3" fill="#FCE79D"/>`
    },

    {
      id: 'rockstar-cat',
      name: 'Rockstar Mèo Ngầm',
      style: 'Alt-Goth',
      icon: '🎸',
      price: 45,
      headName: 'Tai Mèo Xỏ Khuyên Bạc',
      bodyName: 'Vòng Đinh Tán & Guitar',
      auraName: 'Nốt Nhạc Neon Quẩy',
      head: (m) => wrapHead(m, `
        <polygon points="31,32 25,13 43,24" fill="#221A26" stroke="#EC2B7A" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="69,32 75,13 57,24" fill="#221A26" stroke="#EC2B7A" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="28" cy="21" r="2.6" fill="none" stroke="#E2E8F0" stroke-width="2"/>
        <circle cx="72" cy="21" r="2.6" fill="none" stroke="#E2E8F0" stroke-width="2"/>`),
      body: (m) => wrapBody(m, `
        <path d="M32 67 Q50 75 68 67" stroke="#221A26" stroke-width="5.2" fill="none" stroke-linecap="round"/>
        <polygon points="39,71 42,67 44,72" fill="#E2E8F0"/>
        <polygon points="48,73 50,68 53,73" fill="#EC2B7A"/>
        <polygon points="57,72 60,67 62,71" fill="#E2E8F0"/>
        <g transform="translate(72, 46) rotate(22)">
          <rect x="6" y="-8" width="4" height="18" fill="#221A26"/>
          <path d="M2 10 L14 10 L17 24 L8 20 L-1 24 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="1.8"/>
        </g>`),
      aura: () => `
        <text class="kd-rise" x="9" y="42" font-family="Mali" font-weight="700" font-size="14" fill="#EC2B7A">♫</text>
        <text class="kd-rise-delay" x="82" y="32" font-family="Mali" font-weight="700" font-size="14" fill="#CEFF32">♪</text>
        <path class="kd-blink" d="M16 68 L13 74 L17 74 L14 80" stroke="#00FFFF" stroke-width="2.2" fill="none"/>`
    },

    {
      id: 'mushroom-witch',
      name: 'Phù Thủy Nấm Rừng',
      style: 'Goblincore',
      icon: '🍄',
      price: 50,
      headName: 'Mũ Nấm Đỏ Chấm Bi',
      bodyName: 'Khăn Rêu & Đèn Đom Đóm',
      auraName: 'Bầy Đom Đóm Blink',
      head: (m) => wrapHead(m, `
        <path d="M21 31 C21 8 79 8 79 31 Q50 25 21 31 Z" fill="#EF4444" stroke="#221A26" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="37" cy="21" r="4.2" fill="#FFFDF5"/>
        <circle cx="54" cy="16" r="5" fill="#FFFDF5"/>
        <circle cx="67" cy="23" r="3.4" fill="#FFFDF5"/>`),
      body: (m) => wrapBody(m, `
        <path d="M30 68 Q40 75 50 70 Q60 76 70 68 L67 76 Q50 84 33 76 Z" fill="#4D7C0F" stroke="#221A26" stroke-width="2"/>
        <g class="kd-sway" transform="translate(12, 58)">
          <rect x="0" y="3" width="10" height="12" rx="4" fill="#FEF08A" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="5" cy="9" r="2.5" fill="#FACC15" class="kd-blink"/>
        </g>`),
      aura: () => `
        <circle class="kd-blink" cx="14" cy="36" r="3.4" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.2"/>
        <circle class="kd-blink-delay" cx="85" cy="40" r="3.8" fill="#CEFF32" stroke="#65A30D" stroke-width="1.2"/>
        <circle class="kd-rise" cx="81" cy="70" r="2.8" fill="#FEF08A"/>
        <circle class="kd-rise-delay" cx="20" cy="20" r="2.5" fill="#CEFF32"/>`
    },

    {
      id: 'space-pop',
      name: 'Phi Hành Gia Kẹo Nổ',
      style: 'Retro Space',
      icon: '🪐',
      price: 60,
      headName: 'Mũ Kính Vũ Trụ',
      bodyName: 'Vòng Sao Thổ Quanh Bụng',
      auraName: 'Hành Tinh & Sao Băng',
      head: (m) => `
        <g transform="translate(0, ${m === 'swan' ? -4 : (m === 'seal' ? 1 : -3)})">
          <circle cx="50" cy="${m === 'seal' ? 49 : 51}" r="33" fill="rgba(186,230,253,0.16)" stroke="#00B2D7" stroke-width="2.4" stroke-dasharray="8 4"/>
          <path d="M29 31 Q37 22 48 24" stroke="#FFFFFF" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.85"/>
        </g>`,
      body: (m) => wrapBody(m, `
        <ellipse cx="50" cy="72" rx="38" ry="8" transform="rotate(-10 50 72)" fill="none" stroke="#FE7BBF" stroke-width="4"/>
        <ellipse cx="50" cy="72" rx="38" ry="8" transform="rotate(-10 50 72)" fill="none" stroke="#221A26" stroke-width="1.4" stroke-dasharray="6 4"/>`),
      aura: () => `
        <g class="kd-float" transform="translate(15, 22)">
          <circle cx="0" cy="0" r="5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.6"/>
          <ellipse cx="0" cy="0" rx="9" ry="2.5" transform="rotate(-20)" fill="none" stroke="#EEF660" stroke-width="1.8"/>
        </g>
        <path class="kd-blink" d="M84 20 L86 24 L90 26 L86 28 L84 32 L82 28 L78 26 L82 24 Z" fill="#EEF660" stroke="#221A26" stroke-width="1.3"/>
        <path class="kd-blink-delay" d="M84 74 L85.5 77.5 L89 79 L85.5 80.5 L84 84 L82.5 80.5 L79 79 L82.5 77.5 Z" fill="#00FFFF"/>`
    },

    // === 8 BỘ MỚI TINH V2 (ĐA PHONG CÁCH: CUTE / NHẬT / KPOP / BALLET / TRƯỢT BĂNG / CỔ ĐIỂN) ===
    {
      id: 'patisserie',
      name: 'Tiệm Bánh Dâu Kem',
      style: 'NEW • Patisserie',
      icon: '🍰',
      price: 55,
      isNew: true,
      headName: 'Mũ Đầu Bếp Bánh Ngọt',
      bodyName: 'Tạp Dề Kem & Macaron',
      auraName: 'Cốm Màu & Tim Dâu',
      head: (m) => wrapHead(m, `
        <path d="M31 27 C24 18 33 10 42 14 C46 7 56 7 60 14 C69 10 76 18 69 27 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="33" y="24" width="34" height="6" rx="2.5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.8"/>
        <circle cx="50" cy="14" r="3" fill="#FF3B6B" stroke="#221A26" stroke-width="1.4"/>`),
      body: (m) => wrapBody(m, `
        <path d="M32 67 Q50 73 68 67 L66 81 Q50 87 34 81 Z" fill="#FFF0F6" stroke="#221A26" stroke-width="2"/>
        <path d="M34 74 Q42 78 50 74 Q58 78 66 74" stroke="#FE7BBF" stroke-width="2.4" fill="none"/>
        <g class="kd-float" transform="translate(73, 58)">
          <ellipse cx="8" cy="6" rx="8" ry="4" fill="#FE7BBF" stroke="#221A26" stroke-width="1.7"/>
          <rect x="1" y="7" width="14" height="3.2" rx="1.5" fill="#FFFDF5" stroke="#221A26" stroke-width="1.2"/>
          <ellipse cx="8" cy="12" rx="8" ry="3.8" fill="#FE7BBF" stroke="#221A26" stroke-width="1.7"/>
        </g>`),
      aura: () => `
        <rect class="kd-rise" x="12" y="42" width="6" height="2.6" rx="1.3" transform="rotate(-25 15 43)" fill="#EC2B7A"/>
        <rect class="kd-rise-delay" x="82" y="34" width="6" height="2.6" rx="1.3" transform="rotate(30 85 35)" fill="#00B2D7"/>
        <circle class="kd-blink" cx="16" cy="24" r="3" fill="#EEF660" stroke="#221A26" stroke-width="1.2"/>
        <circle class="kd-blink-delay" cx="85" cy="70" r="2.8" fill="#FE7BBF" stroke="#221A26" stroke-width="1.2"/>`
    },

    {
      id: 'kitsune',
      name: 'Kitsune Đêm Hội',
      style: 'NEW • Matsuri',
      icon: '🦊',
      price: 70,
      isNew: true,
      headName: 'Mặt Nạ Cáo Đỏ Cài Nghiêng',
      bodyName: 'Nơ Chuông Vàng Lễ Hội',
      auraName: 'Đèn Lồng & Hoa Anh Đào',
      head: (m) => wrapHead(m, `
        <g transform="translate(62, 19) rotate(18)">
          <path d="M-11 -2 L-9 -12 L-2 -5 L2 -5 L9 -12 L11 -2 C12 7 5 11 0 12 C-5 11 -12 7 -11 -2 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <path d="M-7 0 L-2 2 M7 0 L2 2" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>
          <circle cx="0" cy="-1" r="1.8" fill="#E11D48"/>
        </g>`),
      body: (m) => wrapBody(m, `
        <path d="M33 66 Q50 75 67 66" stroke="#E11D48" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="74" r="4.5" fill="#FACC15" stroke="#221A26" stroke-width="1.8"/>
        <line x1="47.5" y1="74" x2="52.5" y2="74" stroke="#221A26" stroke-width="1.4"/>
        <g class="kd-sway" transform="translate(11, 52)">
          <ellipse cx="6" cy="9" rx="6" ry="8" fill="#FB7185" stroke="#221A26" stroke-width="1.8"/>
          <line x1="0" y1="9" x2="12" y2="9" stroke="#FACC15" stroke-width="1.6"/>
        </g>`),
      aura: () => `
        <ellipse class="kd-rise" cx="85" cy="40" rx="4.2" ry="2.3" transform="rotate(-35 85 40)" fill="#FFB3D9" stroke="#EC2B7A" stroke-width="1.2"/>
        <ellipse class="kd-rise-delay" cx="15" cy="30" rx="3.8" ry="2" transform="rotate(28 15 30)" fill="#FFC2E2" stroke="#EC2B7A" stroke-width="1.2"/>
        <circle class="kd-blink" cx="83" cy="68" r="3" fill="#FACC15"/>`
    },

    {
      id: 'kpop-idol',
      name: 'Ngôi Sao K-Pop Y2K',
      style: 'NEW • Stage Idol',
      icon: '🎤',
      price: 75,
      isNew: true,
      headName: 'Mic Sân Khấu & Kẹp Sao',
      bodyName: 'Lightstick Trái Tim Neon',
      auraName: 'Đèn Flash Blink Sân Khấu',
      head: (m) => wrapHead(m, `
        <path d="M27 32 C26 14 74 14 73 32" stroke="#221A26" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M27 32 Q32 45 43 44" stroke="#EC2B7A" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <circle cx="43" cy="44" r="2.8" fill="#221A26"/>
        <path d="M62 15 L64 19 L68 20 L65 23 L66 27 L62 25 L58 27 L59 23 L56 20 L60 19 Z" fill="#CEFF32" stroke="#221A26" stroke-width="1.6"/>`),
      body: (m) => wrapBody(m, `
        <g class="kd-float" transform="translate(75, 48) rotate(16)">
          <rect x="5" y="10" width="4" height="15" rx="2" fill="#FFFFFF" stroke="#221A26" stroke-width="1.7"/>
          <circle cx="7" cy="7" r="7" fill="rgba(236,43,122,0.85)" stroke="#221A26" stroke-width="1.8"/>
          <path d="M7 2 L8.2 5.5 L11.5 6.8 L8.2 8 L7 11.5 L5.8 8 L2.5 6.8 L5.8 5.5 Z" fill="#CEFF32" class="kd-blink"/>
        </g>`),
      aura: () => `
        <path class="kd-blink" d="M14 22 L16.5 28 L22.5 30.5 L16.5 33 L14 39 L11.5 33 L5.5 30.5 L11.5 28 Z" fill="#EC2B7A" stroke="#FFFFFF" stroke-width="1.4"/>
        <path class="kd-blink-delay" d="M86 22 L88 26.5 L92.5 28.5 L88 30.5 L86 35 L84 30.5 L79.5 28.5 L84 26.5 Z" fill="#00FFFF" stroke="#221A26" stroke-width="1.3"/>
        <text class="kd-rise" x="11" y="68" font-family="Mali" font-weight="700" font-size="13" fill="#CEFF32">✦</text>`
    },

    {
      id: 'swan-nocturne',
      name: 'Hồ Đêm Ballet',
      style: 'NEW • Ballet',
      icon: '🩰',
      price: 80,
      isNew: true,
      headName: 'Cài Lông Vũ Ánh Trăng',
      bodyName: 'Ruy-băng Ballet & Váy Voan',
      auraName: 'Lông Vũ Bạc Bay Múa',
      head: (m) => wrapHead(m, `
        <path d="M34 26 C26 14 36 8 44 19" fill="#FFFFFF" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
        <path d="M66 26 C74 14 64 8 56 19" fill="#FFFFFF" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
        <path d="M39 24 Q50 18 61 24" stroke="#93C5FD" stroke-width="2.6" fill="none"/>
        <circle cx="50" cy="19" r="3" fill="#E0F2FE" stroke="#221A26" stroke-width="1.5"/>`),
      body: (m) => wrapBody(m, `
        <path d="M21 71 Q36 62 50 70 Q64 62 79 71 Q64 80 50 78 Q36 80 21 71 Z" fill="rgba(224,242,254,0.88)" stroke="#60A5FA" stroke-width="2"/>
        <path class="kd-float" d="M16 66 Q36 52 54 63 T88 52" stroke="#FE7BBF" stroke-width="2.6" fill="none" stroke-linecap="round"/>`),
      aura: () => `
        <path class="kd-float" d="M14 28 C10 24 14 18 20 22 C18 26 16 28 14 28 Z" fill="#FFFFFF" stroke="#93C5FD" stroke-width="1.4"/>
        <path class="kd-float-alt" d="M84 36 C80 32 84 26 90 30 C88 34 86 36 84 36 Z" fill="#E0F2FE" stroke="#60A5FA" stroke-width="1.4"/>
        <path class="kd-blink" d="M84 18 L85.5 22 L89.5 23.5 L85.5 25 L84 29 L82.5 25 L78.5 23.5 L82.5 22 Z" fill="#FEF08A"/>`
    },

    {
      id: 'fairy-crystal',
      name: 'Tiên Cánh Bướm Pha Lê',
      style: 'NEW • Fairycore',
      icon: '🦋',
      price: 85,
      isNew: true,
      headName: 'Vòng Hoa Linh Lan',
      bodyName: 'Cánh Bướm Hologram Vỗ',
      auraName: 'Bụi Tiên Cầu Vồng',
      head: (m) => wrapHead(m, `
        <path d="M31 27 Q50 18 69 27" stroke="#4ADE80" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <circle cx="36" cy="24" r="3.4" fill="#FFFFFF" stroke="#221A26" stroke-width="1.5"/>
        <circle cx="50" cy="21" r="4" fill="#FE7BBF" stroke="#221A26" stroke-width="1.5"/>
        <circle cx="64" cy="24" r="3.4" fill="#93C5FD" stroke="#221A26" stroke-width="1.5"/>`),
      body: (m) => wrapBody(m, `
        <g class="kd-flap">
          <path d="M24 56 C4 38 4 64 18 67 C8 73 16 83 27 72 Z" fill="rgba(192,132,252,0.72)" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <path d="M76 56 C96 38 96 64 82 67 C92 73 84 83 73 72 Z" fill="rgba(56,189,248,0.72)" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="14" cy="56" r="2.4" fill="#FEF08A"/>
          <circle cx="86" cy="56" r="2.4" fill="#FE7BBF"/>
        </g>`),
      aura: () => `
        <circle class="kd-blink" cx="14" cy="26" r="2.8" fill="#C084FC"/>
        <circle class="kd-blink-delay" cx="86" cy="28" r="3" fill="#00FFFF"/>
        <circle class="kd-rise" cx="20" cy="80" r="2.5" fill="#FE7BBF"/>
        <circle class="kd-rise-delay" cx="80" cy="80" r="2.5" fill="#FEF08A"/>`
    },

    {
      id: 'royal-tea',
      name: 'Trà Chiều Hoàng Gia',
      style: 'NEW • Victorian',
      icon: '🫖',
      price: 90,
      isNew: true,
      headName: 'Mũ Tea-Party Ngọc Trai',
      bodyName: 'Tách Trà Hoa Hồng Nóng',
      auraName: 'Cánh Hồng & Khói Trà',
      head: (m) => wrapHead(m, `
        <ellipse cx="50" cy="26" rx="22" ry="6" fill="#FFFDF5" stroke="#221A26" stroke-width="2.1"/>
        <path d="M36 25 C36 14 64 14 64 25" fill="#FDE68A" stroke="#221A26" stroke-width="2.1"/>
        <path d="M36 22 Q50 26 64 22" stroke="#EC2B7A" stroke-width="3" fill="none"/>
        <circle cx="60" cy="21" r="3.8" fill="#FE7BBF" stroke="#221A26" stroke-width="1.5"/>`),
      body: (m) => wrapBody(m, `
        <g class="kd-float" transform="translate(72, 56)">
          <path d="M2 5 H17 L15 16 Q9.5 19 4 16 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M17 7 C22 7 22 14 16 14" stroke="#221A26" stroke-width="1.8" fill="none"/>
          <circle cx="9.5" cy="11" r="2.2" fill="#EC2B7A"/>
          <path class="kd-rise" d="M8 2 Q10 -3 8 -6" stroke="#FE7BBF" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        </g>`),
      aura: () => `
        <ellipse class="kd-rise" cx="14" cy="44" rx="4.2" ry="2.4" transform="rotate(-20 14 44)" fill="#EC2B7A" stroke="#221A26" stroke-width="1.2"/>
        <ellipse class="kd-rise-delay" cx="86" cy="30" rx="3.8" ry="2.2" transform="rotate(30 86 30)" fill="#FE7BBF" stroke="#221A26" stroke-width="1.2"/>
        <circle class="kd-blink" cx="16" cy="24" r="2.5" fill="#FACC15"/>`
    },

    {
      id: 'ice-diva',
      name: 'Băng Đăng Hoàng Hậu',
      style: 'NEW • Ice Skating',
      icon: '⛸️',
      price: 95,
      isNew: true,
      headName: 'Vương Miện Băng Vương Giả',
      bodyName: 'Dải Lụa Sân Băng Kim Cương',
      auraName: 'Vòng Bông Tuyết Blink',
      head: (m) => wrapHead(m, `
        <path d="M33 26 L38 11 L45 19 L50 6 L55 19 L62 11 L67 26 Z" fill="#E0F2FE" stroke="#0284C7" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="50,12 53,17 50,22 47,17" fill="#00FFFF" stroke="#221A26" stroke-width="1.2" class="kd-blink"/>`),
      body: (m) => wrapBody(m, `
        <path class="kd-float" d="M12 68 Q34 50 54 64 T90 42" stroke="#38BDF8" stroke-width="4.2" fill="none" stroke-linecap="round" opacity="0.88"/>
        <path class="kd-float-alt" d="M14 72 Q36 55 56 68 T90 48" stroke="#FFFFFF" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-dasharray="5 3"/>`),
      aura: () => `
        <g class="kd-blink" transform="translate(15, 32)">
          <path d="M0 -7 V7 M-7 0 H7 M-5 -5 L5 5 M-5 5 L5 -5" stroke="#00FFFF" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <g class="kd-blink-delay" transform="translate(86, 26)">
          <path d="M0 -6 V6 M-6 0 H6 M-4 -4 L4 4 M-4 4 L4 -4" stroke="#BAE6FD" stroke-width="2" stroke-linecap="round"/>
        </g>
        <polygon class="kd-rise" points="82,66 85,71 82,76 79,71" fill="#00FFFF" stroke="#0284C7" stroke-width="1.2"/>`
    },

    {
      id: 'baroque-opera',
      name: 'Kịch Viện Baroque',
      style: 'NEW • Classical',
      icon: '🎭',
      price: 110,
      isNew: true,
      headName: 'Mặt Nạ Dạ Hội Vàng Kim',
      bodyName: 'Đàn Hạc Vàng Cổ Điển',
      auraName: 'Khóa Sol & Ánh Nến Vàng',
      head: (m) => wrapHead(m, `
        <path d="M30 22 C35 12 45 16 50 20 C55 16 65 12 70 22 C66 30 56 29 50 25 C44 29 34 30 30 22 Z" fill="#FACC15" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="40" cy="22" r="2.6" fill="#221A26"/>
        <circle cx="60" cy="22" r="2.6" fill="#221A26"/>
        <path d="M66 15 C73 6 79 12 71 21" fill="#EC2B7A" stroke="#221A26" stroke-width="1.7"/>`),
      body: (m) => wrapBody(m, `
        <g class="kd-float" transform="translate(70, 50)">
          <path d="M4 2 C15 0 18 12 13 24 L4 24 Z" fill="none" stroke="#FACC15" stroke-width="3" stroke-linejoin="round"/>
          <path d="M4 2 C15 0 18 12 13 24 L4 24 Z" fill="none" stroke="#221A26" stroke-width="1.2" stroke-linejoin="round"/>
          <line x1="7" y1="4" x2="7" y2="23" stroke="#FEF08A" stroke-width="1.2"/>
          <line x1="10" y1="5" x2="10" y2="23" stroke="#FEF08A" stroke-width="1.2"/>
          <line x1="13" y1="9" x2="13" y2="23" stroke="#FEF08A" stroke-width="1.2"/>
        </g>`),
      aura: () => `
        <text class="kd-rise" x="10" y="42" font-family="Mali" font-weight="700" font-size="16" fill="#FACC15" stroke="#221A26" stroke-width="0.5">𝄞</text>
        <text class="kd-rise-delay" x="82" y="30" font-family="Mali" font-weight="700" font-size="14" fill="#EC2B7A">♫</text>
        <path class="kd-blink" d="M16 68 L18 72 L22 74 L18 76 L16 80 L14 76 L10 74 L14 72 Z" fill="#FACC15"/>`
    }
  ];

  /* -------------------------------------------------
     4. DANH SÁCH 8 PHÔNG NỀN CHO KHUNG Ở LINH VẬT
     ------------------------------------------------- */
  const KHO_DO_BACKGROUNDS = [
    { id: 'bg-default', name: 'Giấy Chấm Bi Gốc', icon: '📄', price: 0, cssClass: '', previewBg: 'var(--surface-soft)' },
    { id: 'bg-matcha-rain', name: 'Quán Matcha Ngày Mưa', icon: '🍵', price: 50, cssClass: 'kd-bg-matcha-rain', previewBg: 'linear-gradient(160deg,#DCFCE7,#BEF264,#86EFAC)' },
    { id: 'bg-pastel-cloud', name: 'Mây Kẹo Bông Hoàng Hôn', icon: '☁️', price: 55, cssClass: 'kd-bg-pastel-cloud', previewBg: 'linear-gradient(155deg,#FBCFE8,#DDD6FE,#BAE6FD)' },
    { id: 'bg-swan-lake', name: 'Hồ Thiên Nga Ánh Trăng', icon: '🌙', price: 60, cssClass: 'kd-bg-swan-lake', previewBg: 'radial-gradient(circle at 75% 22%,#FEF08A,#312E81,#0F172A)' },
    { id: 'bg-mushroom-forest', name: 'Rừng Nấm Đom Đóm', icon: '🍄', price: 65, cssClass: 'kd-bg-mushroom-forest', previewBg: 'radial-gradient(circle at 30% 25%,#365314,#14532D,#052E16)' },
    { id: 'bg-y2k-cyber', name: 'Vũ Trụ Y2K Neon', icon: '⚡', price: 70, cssClass: 'kd-bg-y2k-cyber', previewBg: 'radial-gradient(circle at 20% 15%,#EC2B7A,#1E1B4B,#00B2D7)' },
    { id: 'bg-aurora-ice', name: 'Sân Băng Cực Quang', icon: '⛸️', price: 80, cssClass: 'kd-bg-aurora-ice', previewBg: 'linear-gradient(150deg,#0F172A,#0284C7,#34D399,#C084FC)' },
    { id: 'bg-royal-opera', name: 'Nhà Hát Nhung Đỏ VIP', icon: '🎭', price: 100, cssClass: 'kd-bg-royal-opera', previewBg: 'radial-gradient(circle at 50% 20%,#FDE047,#9F1239,#4C0519)' }
  ];

  const ALL_BG_CLASSES = KHO_DO_BACKGROUNDS.map(b => b.cssClass).filter(Boolean);

  /* -------------------------------------------------
     5. TRẠNG THÁI KHO ĐỒ & BỘ ĐỒNG BỘ VÍ XU CHUNG (INKDAY WALLET)
     ------------------------------------------------- */
  function ensureKhoDoState() {
    if (!state.khoDo || typeof state.khoDo !== 'object') {
      state.khoDo = {
        ownedSets: ['tarot', 'jellyfish', 'matcha', 'y2k-hacker'],
        ownedBgs: ['bg-default'],
        bunny: { head: 'matcha', body: 'matcha', aura: 'matcha', bg: 'bg-default' },
        seal: { head: 'jellyfish', body: 'jellyfish', aura: 'jellyfish', bg: 'bg-default' },
        swan: { head: '', body: '', aura: '', bg: 'bg-default' },
        idleEnabled: true
      };
    }
    if (!Array.isArray(state.khoDo.ownedSets)) state.khoDo.ownedSets = ['tarot', 'jellyfish', 'matcha', 'y2k-hacker'];
    if (!Array.isArray(state.khoDo.ownedBgs)) state.khoDo.ownedBgs = ['bg-default'];
    if (!state.khoDo.bunny) state.khoDo.bunny = { head: '', body: '', aura: '', bg: 'bg-default' };
    if (!state.khoDo.seal) state.khoDo.seal = { head: '', body: '', aura: '', bg: 'bg-default' };
    if (!state.khoDo.swan) state.khoDo.swan = { head: '', body: '', aura: '', bg: 'bg-default' };
    if (!state.khoDo.walletSync || typeof state.khoDo.walletSync !== 'object') {
      state.khoDo.walletSync = { initialized: false, extKeyBaselines: {}, lastDomCoins: null };
    }
    if (!state.khoDo.walletSync.extKeyBaselines) state.khoDo.walletSync.extKeyBaselines = {};
    if (typeof state.khoDo.idleEnabled !== 'boolean') state.khoDo.idleEnabled = true;
  }

  let isInternalStorageWrite = false;
  let isPaintingCoins = false;
  let lastPaintedCoins = null;

  function parseCoinInt(text) {
    const m = String(text || '').replace(/[.,]/g, '').match(/-?\d+/);
    return m ? parseInt(m[0], 10) : null;
  }

  function extractCoinFieldsFromObject(obj, prefix = '', depth = 0, out = {}) {
    if (!obj || typeof obj !== 'object' || depth > 2) return out;
    const coinFieldRegex = /^(coins?|xu|gold|wallet|balance|bonusCoins|extraCoins|funCoins|battleCoins|pomoCoins|rewardCoins)$/i;
    for (const [k, v] of Object.entries(obj)) {
      const path = prefix ? `${prefix}.${k}` : k;
      if (typeof v === 'number' && Number.isFinite(v) && coinFieldRegex.test(k)) {
        out[path] = v;
      } else if (v && typeof v === 'object' && !Array.isArray(v)) {
        extractCoinFieldsFromObject(v, path, depth + 1, out);
      }
    }
    return out;
  }

  function scanExternalLocalStorageCoins() {
    const found = {};
    const skipKeys = new Set([
      'inkday_planner_v1',
      'inkday_blink_mode',
      'inkday_utility_tray_collapsed',
      'inkday_countdown_collapsed'
    ]);
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || skipKeys.has(key)) continue;
        const raw = localStorage.getItem(key);
        if (!raw || raw[0] !== '{') continue;
        try {
          const parsed = JSON.parse(raw);
          const fields = extractCoinFieldsFromObject(parsed);
          for (const [fPath, val] of Object.entries(fields)) {
            found[`${key}::${fPath}`] = val;
          }
        } catch { /* bỏ qua key không phải JSON */ }
      }
    } catch { /* an toàn trình duyệt */ }
    return found;
  }

  function paintAllCoinDisplays() {
    const val = Math.max(0, Math.round(Number(state.coins) || 0));
    state.coins = val;
    isPaintingCoins = true;
    lastPaintedCoins = val;

    const elMain = document.getElementById('coinCount');
    const elShop = document.getElementById('shopCoins');
    const elKd = document.getElementById('kdCoinDisplay');

    if (elMain && elMain.textContent !== String(val)) elMain.textContent = String(val);
    if (elShop && elShop.textContent !== String(val)) elShop.textContent = String(val);
    if (elKd && elKd.textContent !== String(val)) elKd.textContent = String(val);

    Promise.resolve().then(() => { isPaintingCoins = false; });
  }

  function persistStateSafely() {
    isInternalStorageWrite = true;
    try {
      saveState();
    } finally {
      isInternalStorageWrite = false;
    }
  }

  function syncUnifiedCoins(source = 'auto') {
    ensureKhoDoState();
    const ws = state.khoDo.walletSync;
    let changed = false;
    let earnedDelta = 0;

    // 1. Kiểm tra nếu add-on khác / Cloud Sync vừa ghi trực tiếp vào inkday_planner_v1
    try {
      const lsRaw = localStorage.getItem('inkday_planner_v1');
      if (lsRaw) {
        const lsObj = JSON.parse(lsRaw);
        if (typeof lsObj.coins === 'number' && lsObj.coins !== state.coins && source === 'external-main') {
          const diff = lsObj.coins - state.coins;
          state.coins = Math.max(0, lsObj.coins);
          if (diff > 0) earnedDelta += diff;
          changed = true;
        }
      }
    } catch { /* ignore */ }

    // 2. Quét các key ví phụ của Vào Trận / Túi Mù / Boss trong localStorage
    const extMap = scanExternalLocalStorageCoins();
    const domEl = document.getElementById('coinCount');
    const domCoins = domEl ? parseCoinInt(domEl.textContent) : null;

    if (!ws.initialized) {
      // Lần đầu nâng cấp Ví Chung: lấy đúng số lớn hơn giữa state.coins và số đang hiển thị trên thanh trên (vd: 260)
      if (domCoins !== null && domCoins > state.coins) {
        state.coins = domCoins;
        changed = true;
      }
      // Lưu mốc nền của tất cả ví phụ để từ giờ chỉ cộng phần chênh lệch MỚI kiếm thêm
      for (const [k, v] of Object.entries(extMap)) {
        ws.extKeyBaselines[k] = v;
      }
      ws.lastDomCoins = state.coins;
      ws.initialized = true;
      changed = true;
    } else {
      // Đã khởi tạo -> chỉ cộng/trừ phần chênh lệch mới phát sinh ở ví phụ (Vào Trận / Túi Mù)
      for (const [k, v] of Object.entries(extMap)) {
        if (typeof ws.extKeyBaselines[k] !== 'number') {
          ws.extKeyBaselines[k] = v;
          changed = true;
        } else if (v !== ws.extKeyBaselines[k]) {
          const delta = v - ws.extKeyBaselines[k];
          state.coins = Math.max(0, state.coins + delta);
          ws.extKeyBaselines[k] = v;
          if (delta > 0) earnedDelta += delta;
          changed = true;
        }
      }

      // Dự phòng trường hợp add-on Vào Trận chỉ cộng thẳng vào DOM #coinCount mà không lưu key riêng
      if (
        source === 'dom-mutation' &&
        domCoins !== null &&
        lastPaintedCoins !== null &&
        domCoins !== state.coins
      ) {
        const extSum = Object.values(ws.extKeyBaselines).reduce((a, b) => a + b, 0);
        const looksLikeOldReAdd = extSum > 0 && domCoins === state.coins + extSum;
        if (!looksLikeOldReAdd) {
          const delta = domCoins - lastPaintedCoins;
          if (delta > 0 && delta <= 500 && Object.keys(extMap).length === 0) {
            state.coins += delta;
            earnedDelta += delta;
            changed = true;
          }
        }
      }
    }

    if (changed) {
      ws.lastDomCoins = state.coins;
      persistStateSafely();
    }

    paintAllCoinDisplays();

    if (earnedDelta > 0 && (source === 'live' || source === 'dom-mutation' || source === 'external-main')) {
      if (typeof showToast === 'function') {
        showToast(`✦ +${earnedDelta} xu đã đồng bộ vào Ví Chung!`);
      }
    }
    return state.coins;
  }

  // Công khai API Ví Chung để mọi add-on khác có thể gọi chung
  window.InkDayWallet = {
    sync: () => syncUnifiedCoins('manual'),
    getCoins: () => syncUnifiedCoins('read'),
    addCoins: (amount) => {
      syncUnifiedCoins('read');
      state.coins = Math.max(0, state.coins + Number(amount || 0));
      persistStateSafely();
      paintAllCoinDisplays();
      return state.coins;
    },
    spendCoins: (amount) => {
      syncUnifiedCoins('read');
      if (state.coins < amount) return false;
      state.coins -= amount;
      persistStateSafely();
      paintAllCoinDisplays();
      return true;
    }
  };

  // Theo dõi mọi ghi chép localStorage từ Vào Trận / Túi Mù / Cloud Sync
  const origSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    origSetItem.apply(this, arguments);
    if (isInternalStorageWrite) return;
    if (key === 'inkday_planner_v1') {
      setTimeout(() => syncUnifiedCoins('external-main'), 20);
    } else if (typeof value === 'string' && value[0] === '{' && /coin|xu|gold|wallet/i.test(value)) {
      setTimeout(() => syncUnifiedCoins('live'), 20);
    }
  };

  // Theo dõi nếu add-on khác thay đổi trực tiếp con số trên thanh #coinCount
  const coinCountEl = document.getElementById('coinCount');
  if (coinCountEl) {
    const coinObs = new MutationObserver(() => {
      if (isPaintingCoins) return;
      syncUnifiedCoins('dom-mutation');
    });
    coinObs.observe(coinCountEl, { childList: true, characterData: true, subtree: true });
  }

  // Bọc renderStatsAndTheme để sau mỗi lần vẽ lại, Ví Chung luôn đồng bộ 100%
  if (typeof window.renderStatsAndTheme === 'function') {
    const prevRenderStats = window.renderStatsAndTheme;
    window.renderStatsAndTheme = function () {
      prevRenderStats();
      syncUnifiedCoins('render');
    };
  }

  // Bọc renderShop (Tủ đồ Linh vật) để luôn dùng số xu đã đồng bộ & thêm nút nối Kho Đồ
  if (typeof window.renderShop === 'function') {
    const prevRenderShop = window.renderShop;
    window.renderShop = function () {
      syncUnifiedCoins('shop');
      prevRenderShop();
      paintAllCoinDisplays();

      const grid = document.getElementById('shopGrid');
      if (grid && !document.getElementById('kdBridgeInShop')) {
        const banner = document.createElement('div');
        banner.id = 'kdBridgeInShop';
        banner.className = 'kd-bridge-banner';
        banner.innerHTML = `
          <span>✨ Xu chung đã đồng bộ — Mix thêm 20 Set & 8 Phông nền!</span>
          <button type="button" class="sketch-btn primary" id="btnJumpToKhoDo" style="font-size:11.5px; padding:4px 10px;">
            🧥 Mở Kho Đồ
          </button>
        `;
        grid.parentNode.insertBefore(banner, grid);
        banner.querySelector('#btnJumpToKhoDo').addEventListener('click', () => {
          closeModal('shopModal');
          openKhoDoModal();
        });
      }
    };
  }

  /* -------------------------------------------------
     6. XÁC ĐỊNH LINH VẬT ĐANG BẬT (THỎ / HẢI CẨU / THIÊN NGA)
     ------------------------------------------------- */
  function getBestStreakSafe() {
    return Math.max(state.maxStreak || 0, (state.testStreakBonus || 0));
  }

  function getActiveMascotKey() {
    if (document.getElementById('swanSvgEl') || (state.activeMascot === 'swan' && getBestStreakSafe() >= 30)) {
      return 'swan';
    }
    if (state.activeMascot === 'seal' && getBestStreakSafe() >= 7) {
      return 'seal';
    }
    return 'bunny';
  }

  function getMainMascotSvg() {
    return document.getElementById('bunnySvgEl') || document.getElementById('swanSvgEl');
  }

  function getSetById(id) {
    return KHO_DO_SETS.find(s => s.id === id) || null;
  }

  function getBgById(id) {
    return KHO_DO_BACKGROUNDS.find(b => b.id === id) || KHO_DO_BACKGROUNDS[0];
  }

  function applyStageBackground(targetEl, mascotKey) {
    if (!targetEl) return;
    ensureKhoDoState();
    ALL_BG_CLASSES.forEach(cls => targetEl.classList.remove(cls));
    const bgId = (state.khoDo[mascotKey] && state.khoDo[mascotKey].bg) || 'bg-default';
    const bgObj = getBgById(bgId);
    if (bgObj && bgObj.cssClass) targetEl.classList.add(bgObj.cssClass);
  }

  /* -------------------------------------------------
     7. VẼ 3 LỚP MIX & MATCH + HOẠT CẢNH 10S
     ------------------------------------------------- */
  let currentIdleAction = null;
  let nextIdlePhase = 'eat';
  let idleEndTimer = null;

  function buildKhoDoLayersSvg(mascotKey) {
    ensureKhoDoState();
    const slots = state.khoDo[mascotKey] || { head: '', body: '', aura: '' };
    const headSet = getSetById(slots.head);
    const bodySet = getSetById(slots.body);
    const auraSet = getSetById(slots.aura);

    let html = '';
    if (bodySet) html += `<g class="kd-layer-body">${bodySet.body(mascotKey)}</g>`;
    if (headSet) html += `<g class="kd-layer-head">${headSet.head(mascotKey)}</g>`;
    if (auraSet) html += `<g class="kd-layer-aura">${auraSet.aura(mascotKey)}</g>`;
    return html;
  }

  function buildIdleActionSvg(mascotKey, action) {
    if (!action || mascotKey === 'swan') return '';
    if (action === 'eat') {
      if (mascotKey === 'bunny') {
        return `
          <g class="kd-action-layer">
            <g class="kd-food-bite" transform="translate(55, 58) rotate(-22)">
              <path d="M0 0 C5 -4 19 2 22 7 C17 11 4 12 0 5 Z" fill="#FF7A00" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
              <path d="M7 1 L6 6 M13 3 L12 8" stroke="#C2410C" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M21 5 L28 1 M21 6 L29 7 M20 8 L26 12" stroke="#22C55E" stroke-width="2.4" stroke-linecap="round"/>
            </g>
            <circle class="kd-crumb" cx="56" cy="54" r="2.2" fill="#FF7A00"/>
            <circle class="kd-crumb" cx="61" cy="59" r="1.8" fill="#FACC15" style="animation-delay:0.2s"/>
          </g>`;
      }
      return `
        <g class="kd-action-layer">
          <g class="kd-food-bite" transform="translate(52, 55) rotate(-10)">
            <ellipse cx="12" cy="4" rx="12" ry="6.2" fill="#FB7185" stroke="#221A26" stroke-width="2"/>
            <polygon points="23,4 31,-2 31,10" fill="#FB7185" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
            <path d="M8 0 Q10 4 8 8 M14 0 Q16 4 14 8" stroke="#FFF1F2" stroke-width="1.6" fill="none"/>
            <circle cx="5" cy="2.5" r="1.4" fill="#221A26"/>
          </g>
          <circle class="kd-crumb" cx="50" cy="49" r="2.4" fill="#38BDF8"/>
          <circle class="kd-crumb" cx="56" cy="52" r="1.8" fill="#00FFFF" style="animation-delay:0.22s"/>
        </g>`;
    }
    if (action === 'dance') {
      return `
        <g class="kd-action-layer">
          <text class="kd-note-fly" x="8" y="28" font-family="Mali" font-weight="700" font-size="14" fill="#EC2B7A">♪</text>
          <text class="kd-note-fly" x="82" y="25" font-family="Mali" font-weight="700" font-size="15" fill="#00B2D7" style="animation-delay:0.35s">♫</text>
          <path class="kd-blink" d="M50 4 L51.8 8 L56 9.5 L51.8 11 L50 15 L48.2 11 L44 9.5 L48.2 8 Z" fill="#CEFF32" stroke="#221A26" stroke-width="1.3"/>
        </g>`;
    }
    return '';
  }

  function applyIdleClassToMainSvg() {
    const mascotKey = getActiveMascotKey();
    if (mascotKey === 'swan') return; // Thiên Nga tự diễn pirouette/cúi chào ở mascots-addon.js

    const svgEl = document.getElementById('bunnySvgEl');
    const stage = document.getElementById('bunnyStage');
    if (!svgEl || !stage) return;

    svgEl.classList.remove('kd-chew-body', 'kd-dance-bunny', 'kd-dance-seal');
    const oldActionLayer = svgEl.querySelector('.kd-action-layer');
    if (oldActionLayer) oldActionLayer.remove();

    let pill = document.getElementById('kdActionPill');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'kdActionPill';
      pill.className = 'kd-action-pill';
      stage.appendChild(pill);
    }

    if (!currentIdleAction) {
      pill.classList.remove('show');
      return;
    }

    svgEl.insertAdjacentHTML('beforeend', buildIdleActionSvg(mascotKey, currentIdleAction));
    if (currentIdleAction === 'eat') {
      svgEl.classList.add('kd-chew-body');
      pill.textContent = mascotKey === 'seal' ? 'măm măm 🐟' : 'rộp rộp 🥕';
    } else if (currentIdleAction === 'dance') {
      svgEl.classList.add(mascotKey === 'seal' ? 'kd-dance-seal' : 'kd-dance-bunny');
      pill.textContent = mascotKey === 'seal' ? 'vỗ bụng ♪' : 'nhún nhảy ♪';
    }
    pill.classList.add('show');
  }

  function triggerIdleAction(actionName) {
    if (getActiveMascotKey() === 'swan') return;
    currentIdleAction = actionName;
    applyIdleClassToMainSvg();
    clearTimeout(idleEndTimer);
    idleEndTimer = setTimeout(() => {
      currentIdleAction = null;
      applyIdleClassToMainSvg();
    }, 4200);
  }

  setInterval(() => {
    ensureKhoDoState();
    if (!state.khoDo.idleEnabled || getActiveMascotKey() === 'swan') return;
    const actionToRun = nextIdlePhase;
    nextIdlePhase = nextIdlePhase === 'eat' ? 'dance' : 'eat';
    triggerIdleAction(actionToRun);
  }, 10000);

  /* -------------------------------------------------
     8. BỌC RENDER MASCOT ĐỂ PHỦ KHO ĐỒ + PHÔNG NỀN LÊN CẢ 3 BÉ
     ------------------------------------------------- */
  const prevRenderBunnyMascot = window.renderBunnyMascot;

  window.renderBunnyMascot = function (forcedMood = null) {
    ensureKhoDoState();
    prevRenderBunnyMascot(forcedMood);

    const mascotKey = getActiveMascotKey();
    const svgEl = getMainMascotSvg();
    if (svgEl) {
      svgEl.querySelectorAll('.kd-layer-body, .kd-layer-head, .kd-layer-aura').forEach(n => n.remove());
      svgEl.insertAdjacentHTML('beforeend', buildKhoDoLayersSvg(mascotKey));
      applyIdleClassToMainSvg();
    }

    applyStageBackground(document.getElementById('bunnyStage'), mascotKey);
    injectKhoDoButton();
  };

  function injectKhoDoButton() {
    const switchRow = document.getElementById('mascotSwitchRow');
    if (switchRow && !document.getElementById('btnOpenKhoDo')) {
      const btn = document.createElement('button');
      btn.id = 'btnOpenKhoDo';
      btn.className = 'mascot-pill-btn kd-open-btn';
      btn.textContent = `🧥 Kho Đồ (${KHO_DO_SETS.length} Set)`;
      btn.addEventListener('click', () => {
        playSound('tap');
        openKhoDoModal();
      });
      switchRow.appendChild(btn);
    } else if (document.getElementById('btnOpenKhoDo')) {
      document.getElementById('btnOpenKhoDo').textContent = `🧥 Kho Đồ (${KHO_DO_SETS.length} Set)`;
    }
  }

  /* -------------------------------------------------
     9. MODAL "KHO ĐỒ V2" (20 SET + 8 PHÔNG NỀN + NỐI TỦ ĐỒ)
     ------------------------------------------------- */
  let kdTab = 'set'; // 'set' | 'head' | 'body' | 'aura' | 'bg'
  let kdTargetMascot = 'bunny';

  function createKhoDoModalDom() {
    if (document.getElementById('khoDoModal')) return;
    const modal = document.createElement('div');
    modal.id = 'khoDoModal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="sketch-card modal-sheet" style="max-width:580px;">
        <div class="modal-head">
          <h3 class="modal-title">🧥 Kho Đồ Mix & Match (<span id="kdCoinDisplay">0</span> xu)</h3>
          <button class="sketch-btn icon-pill" id="btnCloseKhoDo">✕</button>
        </div>

        <div class="kd-bridge-banner">
          <span>✦ Kết hợp được với đồ của Tủ Linh Vật (chung ví xu)!</span>
          <button type="button" class="sketch-btn secondary" id="btnJumpToShop" style="font-size:11.5px; padding:4px 10px;">
            🎀 Qua Tủ Linh Vật
          </button>
        </div>

        <div class="kd-preview-stage">
          <div class="kd-preview-box" id="kdPreviewBox"></div>
          <div style="flex:1; min-width:0;">
            <div style="display:flex; gap:5px; margin-bottom:7px; flex-wrap:wrap;">
              <button class="mascot-pill-btn" id="kdSwitchBunny">🐰 Thỏ</button>
              <button class="mascot-pill-btn" id="kdSwitchSeal">🦭 Hải Cẩu</button>
              <button class="mascot-pill-btn vip-pill" id="kdSwitchSwan">🦢 Thiên Nga</button>
            </div>
            <div class="kd-equipped-summary" id="kdEquippedSummary"></div>
            <div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap;">
              <button class="sketch-btn secondary" id="btnKdRandom" style="font-size:11.5px; padding:5px 9px;">🎲 Mix ngẫu nhiên</button>
              <button class="sketch-btn" id="btnKdDemoAct" style="font-size:11.5px; padding:5px 9px;">🎬 Diễn thử</button>
              <button class="sketch-btn" id="btnKdClear" style="font-size:11.5px; padding:5px 9px;">🧹 Tháo</button>
            </div>
          </div>
        </div>

        <div class="kd-slot-tabs" id="kdSlotTabs">
          <button class="kd-slot-btn active" data-slot="set">✨ 20 Bộ</button>
          <button class="kd-slot-btn" data-slot="head">🎩 Đầu</button>
          <button class="kd-slot-btn" data-slot="body">🧥 Đồ</button>
          <button class="kd-slot-btn" data-slot="aura">💫 Hiệu ứng</button>
          <button class="kd-slot-btn" data-slot="bg">🖼️ Nền</button>
        </div>

        <div class="kd-grid" id="kdGrid"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal('khoDoModal');
    });
    modal.querySelector('#btnCloseKhoDo').addEventListener('click', () => closeModal('khoDoModal'));

    modal.querySelector('#btnJumpToShop').addEventListener('click', () => {
      closeModal('khoDoModal');
      if (typeof window.renderShop === 'function') window.renderShop();
      openModal('shopModal');
    });

    modal.querySelector('#kdSwitchBunny').addEventListener('click', () => {
      kdTargetMascot = 'bunny';
      state.activeMascot = 'bunny';
      playSound('tap');
      persistStateSafely();
      window.renderBunnyMascot();
      renderKhoDoModal();
    });

    modal.querySelector('#kdSwitchSeal').addEventListener('click', () => {
      if (getBestStreakSafe() < 7) {
        showToast('Giữ chuỗi 7 ngày (hoặc test trong ⚙️) để mở Bé Hải Cẩu nha!');
        return;
      }
      kdTargetMascot = 'seal';
      state.activeMascot = 'seal';
      playSound('tap');
      persistStateSafely();
      window.renderBunnyMascot();
      renderKhoDoModal();
    });

    modal.querySelector('#kdSwitchSwan').addEventListener('click', () => {
      if (getBestStreakSafe() < 30) {
        showToast('Giữ chuỗi 30 ngày (hoặc test trong ⚙️) để mở Bé Thiên Nga VIP nha!');
        return;
      }
      kdTargetMascot = 'swan';
      state.activeMascot = 'swan';
      playSound('check');
      persistStateSafely();
      window.renderBunnyMascot();
      renderKhoDoModal();
    });

    modal.querySelectorAll('#kdSlotTabs .kd-slot-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        kdTab = btn.dataset.slot;
        playSound('tap');
        renderKhoDoModal();
      });
    });

    modal.querySelector('#btnKdRandom').addEventListener('click', () => {
      ensureKhoDoState();
      const pool = state.khoDo.ownedSets;
      const bgPool = state.khoDo.ownedBgs;
      if (!pool.length) return;
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      state.khoDo[kdTargetMascot] = {
        head: pick(pool),
        body: pick(pool),
        aura: pick(pool),
        bg: pick(bgPool)
      };
      playSound('check');
      persistStateSafely();
      window.renderBunnyMascot('happy');
      renderKhoDoModal();
      showToast('🎲 Đã mix ngẫu nhiên 1 outfit + phông nền độc bản!');
    });

    modal.querySelector('#btnKdDemoAct').addEventListener('click', () => {
      const act = nextIdlePhase;
      nextIdlePhase = nextIdlePhase === 'eat' ? 'dance' : 'eat';
      if (kdTargetMascot !== 'swan') triggerIdleAction(act);
      renderKhoDoPreview(act);
      playSound('tap');
    });

    modal.querySelector('#btnKdClear').addEventListener('click', () => {
      ensureKhoDoState();
      state.khoDo[kdTargetMascot] = { head: '', body: '', aura: '', bg: 'bg-default' };
      playSound('tap');
      persistStateSafely();
      window.renderBunnyMascot();
      renderKhoDoModal();
      showToast('Đã tháo lớp đồ Kho Đồ (giữ nguyên đồ Tủ Linh Vật)!');
    });
  }

  function renderKhoDoPreview(demoAction = null) {
    const previewBox = document.getElementById('kdPreviewBox');
    const mainSvg = getMainMascotSvg();
    if (!previewBox || !mainSvg) return;

    applyStageBackground(previewBox, kdTargetMascot);

    const clone = mainSvg.cloneNode(true);
    clone.removeAttribute('id');
    clone.style.width = '82px';
    clone.style.height = '82px';

    if (demoAction) {
      clone.classList.remove('kd-chew-body', 'kd-dance-bunny', 'kd-dance-seal', 'swan-pirouette', 'swan-curtsy');
      const oldA = clone.querySelector('.kd-action-layer');
      if (oldA) oldA.remove();

      if (kdTargetMascot === 'swan') {
        clone.classList.add(demoAction === 'eat' ? 'swan-pirouette' : 'swan-curtsy');
      } else {
        clone.insertAdjacentHTML('beforeend', buildIdleActionSvg(kdTargetMascot, demoAction));
        clone.classList.add(
          demoAction === 'eat'
            ? 'kd-chew-body'
            : (kdTargetMascot === 'seal' ? 'kd-dance-seal' : 'kd-dance-bunny')
        );
      }
    }

    previewBox.innerHTML = '';
    previewBox.appendChild(clone);
  }

  function renderKhoDoModal() {
    ensureKhoDoState();
    syncUnifiedCoins('khodo');
    paintAllCoinDisplays();

    const best = getBestStreakSafe();
    const sealUnlocked = best >= 7;
    const swanUnlocked = best >= 30;

    const swBunny = document.getElementById('kdSwitchBunny');
    const swSeal = document.getElementById('kdSwitchSeal');
    const swSwan = document.getElementById('kdSwitchSwan');

    swBunny.className = `mascot-pill-btn ${kdTargetMascot === 'bunny' ? 'active' : ''}`;
    swSeal.className = `mascot-pill-btn ${kdTargetMascot === 'seal' ? 'active' : ''} ${sealUnlocked ? '' : 'locked'}`;
    swSeal.textContent = sealUnlocked ? '🦭 Hải Cẩu' : `🔒 Hải Cẩu (${Math.min(best, 7)}/7)`;
    swSwan.className = `mascot-pill-btn vip-pill ${kdTargetMascot === 'swan' ? 'active' : ''} ${swanUnlocked ? '' : 'locked'}`;
    swSwan.textContent = swanUnlocked ? '🦢 Thiên Nga' : `🔒 Thiên Nga (${Math.min(best, 30)}/30)`;

    document.querySelectorAll('#kdSlotTabs .kd-slot-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.slot === kdTab);
    });

    const cur = state.khoDo[kdTargetMascot];
    const hSet = getSetById(cur.head);
    const bSet = getSetById(cur.body);
    const aSet = getSetById(cur.aura);
    const bgObj = getBgById(cur.bg);

    document.getElementById('kdEquippedSummary').innerHTML = `
      <div>🎩 Đầu: <b>${hSet ? hSet.headName : 'Trống'}</b></div>
      <div>🧥 Đồ: <b>${bSet ? bSet.bodyName : 'Trống'}</b></div>
      <div>💫 Hiệu ứng: <b>${aSet ? aSet.auraName : 'Trống'}</b> · 🖼️ <b>${bgObj.name}</b></div>
    `;

    renderKhoDoPreview();

    const grid = document.getElementById('kdGrid');
    grid.innerHTML = '';

    /* ----- TAB PHÔNG NỀN (8 NỀN ĐỘNG) ----- */
    if (kdTab === 'bg') {
      KHO_DO_BACKGROUNDS.forEach(bg => {
        const owned = state.khoDo.ownedBgs.includes(bg.id);
        const equipped = (cur.bg || 'bg-default') === bg.id;

        const card = document.createElement('div');
        card.className = `kd-card ${equipped ? 'active' : ''}`;
        card.innerHTML = `
          <div class="kd-bg-swatch" style="background:${bg.previewBg};">${bg.icon}</div>
          <span class="kd-style-badge">Phông nền</span>
          <div style="font-family:var(--font-hand); font-weight:700; font-size:12.5px; line-height:1.25;">${bg.name}</div>
          <button class="sketch-btn ${equipped ? '' : (owned ? 'secondary' : 'primary')}" style="width:100%; font-size:11.5px; padding:5px 6px;">
            ${equipped ? '✓ Đang dùng' : (owned ? 'Đổi nền này' : `Mở nền (${bg.price} xu)`)}
          </button>
        `;

        card.querySelector('button').addEventListener('click', () => {
          if (!owned) {
            if (!window.InkDayWallet.spendCoins(bg.price)) {
              showToast(`Còn thiếu ${bg.price - state.coins} xu để mở nền ${bg.name}!`);
              return;
            }
            state.khoDo.ownedBgs.push(bg.id);
            state.khoDo[kdTargetMascot].bg = bg.id;
            playSound('boss');
            spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 2, true);
            persistStateSafely();
            window.renderAll();
            renderKhoDoModal();
            showToast(`🖼️ Đã mở khóa nền ${bg.name}!`);
            return;
          }
          state.khoDo[kdTargetMascot].bg = bg.id;
          playSound('check');
          persistStateSafely();
          window.renderBunnyMascot('happy');
          renderKhoDoModal();
        });

        grid.appendChild(card);
      });
      return;
    }

    /* ----- 4 TAB ĐỒ MIX & MATCH (20 SET) ----- */
    KHO_DO_SETS.forEach(item => {
      const owned = state.khoDo.ownedSets.includes(item.id);
      let isEquipped = false;
      let displayTitle = item.name;

      if (kdTab === 'set') {
        isEquipped = cur.head === item.id && cur.body === item.id && cur.aura === item.id;
      } else if (kdTab === 'head') {
        isEquipped = cur.head === item.id;
        displayTitle = item.headName;
      } else if (kdTab === 'body') {
        isEquipped = cur.body === item.id;
        displayTitle = item.bodyName;
      } else if (kdTab === 'aura') {
        isEquipped = cur.aura === item.id;
        displayTitle = item.auraName;
      }

      const card = document.createElement('div');
      card.className = `kd-card ${isEquipped ? 'active' : ''} ${item.isNew && !owned ? 'is-new' : ''}`;
      card.innerHTML = `
        <div style="font-size:26px; line-height:1;">${item.icon}</div>
        <span class="kd-style-badge ${item.isNew ? 'new-tag' : ''}">${item.style}</span>
        <div style="font-family:var(--font-hand); font-weight:700; font-size:12.5px; line-height:1.25;">${displayTitle}</div>
        <button class="sketch-btn ${isEquipped ? '' : (owned ? 'secondary' : 'primary')}" style="width:100%; font-size:11.5px; padding:5px 6px;">
          ${isEquipped ? '✓ Đang mặc (Tháo)' : (owned ? (kdTab === 'set' ? 'Mặc nguyên set' : 'Phối món này') : `Mở set (${item.price} xu)`)}
        </button>
      `;

      card.querySelector('button').addEventListener('click', () => {
        if (!owned) {
          if (!window.InkDayWallet.spendCoins(item.price)) {
            showToast(`Còn thiếu ${item.price - state.coins} xu để mở trọn set ${item.name}!`);
            return;
          }
          state.khoDo.ownedSets.push(item.id);
          state.khoDo[kdTargetMascot].head = item.id;
          state.khoDo[kdTargetMascot].body = item.id;
          state.khoDo[kdTargetMascot].aura = item.id;
          playSound('boss');
          spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 2, true);
          persistStateSafely();
          window.renderAll();
          renderKhoDoModal();
          showToast(`✨ Đã mở trọn bộ ${item.name} (mix được cả 3 món)!`);
          return;
        }

        if (kdTab === 'set') {
          if (isEquipped) {
            state.khoDo[kdTargetMascot].head = '';
            state.khoDo[kdTargetMascot].body = '';
            state.khoDo[kdTargetMascot].aura = '';
          } else {
            state.khoDo[kdTargetMascot].head = item.id;
            state.khoDo[kdTargetMascot].body = item.id;
            state.khoDo[kdTargetMascot].aura = item.id;
          }
        } else {
          state.khoDo[kdTargetMascot][kdTab] = isEquipped ? '' : item.id;
        }

        playSound('check');
        persistStateSafely();
        window.renderBunnyMascot('happy');
        renderKhoDoModal();
      });

      grid.appendChild(card);
    });
  }

  function openKhoDoModal() {
    createKhoDoModalDom();
    kdTargetMascot = getActiveMascotKey();
    renderKhoDoModal();
    openModal('khoDoModal');
  }

  // Khởi chạy đồng bộ ví xu ngay khi tải xong (và quét lại nhẹ sau khi Cloud/Fun Addon load)
  ensureKhoDoState();
  syncUnifiedCoins('init');
  window.renderBunnyMascot();

  setTimeout(() => syncUnifiedCoins('delayed-init'), 400);
  setTimeout(() => syncUnifiedCoins('delayed-init'), 1400);

  setTimeout(() => {
    if (state.khoDo.idleEnabled && getActiveMascotKey() !== 'swan') {
      triggerIdleAction('eat');
      nextIdlePhase = 'dance';
    }
  }, 4000);
})();
