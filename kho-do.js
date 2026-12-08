/* =====================================================================
   INKDAY UPDATE: KHO ĐỒ MIX & MATCH (12 BỘ ĐỘC LẠ) + HIỆU ỨNG ĐỘNG
   + CHU KỲ 10S TỰ ĂN (CÀ RỐT / CÁ HỒI) & 10S NHÚN NHẢY CHO THỎ & HẢI CẨU
   ===================================================================== */
(function () {
  if (typeof state === 'undefined' || typeof window.renderBunnyMascot !== 'function') return;

  /* -------------------------------------------------
     1. TIÊM CSS HIỆU ỨNG ĐỘNG BỘ ĐỒ & CHU KỲ 10 GIÂY
     ------------------------------------------------- */
  const kdStyle = document.createElement('style');
  kdStyle.textContent = `
    /* Cho phép mũ cao & sao blink-blink bay tràn viền SVG mượt mà */
    .bunny-svg {
      overflow: visible !important;
    }

    .bunny-stage {
      overflow: visible !important;
    }

    /* Nhãn trạng thái nhỏ khi bé tự ăn / tự nhún nhảy */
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

    [data-theme="electric-tundra"] .kd-action-pill {
      border-color: #00FFFF;
    }

    .kd-action-pill.show {
      opacity: 1;
      transform: translateX(-50%) scale(1);
    }

    /* === ANIMATION SVG CHO HIỆU ỨNG BỘ ĐỒ === */
    .kd-blink {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdBlinkAnim 1.5s ease-in-out infinite;
    }
    .kd-blink-delay {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdBlinkAnim 1.5s ease-in-out 0.75s infinite;
    }
    @keyframes kdBlinkAnim {
      0%, 100% { opacity: 0.25; transform: scale(0.55) rotate(0deg); }
      50% { opacity: 1; transform: scale(1.22) rotate(22deg); }
    }

    .kd-float {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdFloatAnim 2.4s ease-in-out infinite;
    }
    .kd-float-alt {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdFloatAnim 2.8s ease-in-out 0.9s infinite;
    }
    @keyframes kdFloatAnim {
      0%, 100% { transform: translateY(0px) rotate(-4deg); }
      50% { transform: translateY(-6px) rotate(5deg); }
    }

    .kd-orbit {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdOrbitAnim 7s linear infinite;
    }
    @keyframes kdOrbitAnim {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .kd-rise {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdRiseAnim 2.2s ease-out infinite;
    }
    .kd-rise-delay {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdRiseAnim 2.2s ease-out 1.1s infinite;
    }
    @keyframes kdRiseAnim {
      0% { opacity: 0; transform: translateY(6px) scale(0.6); }
      30% { opacity: 1; }
      100% { opacity: 0; transform: translateY(-14px) scale(1.1); }
    }

    .kd-sway {
      transform-box: fill-box;
      transform-origin: top center;
      animation: kdSwayAnim 2s ease-in-out infinite;
    }
    @keyframes kdSwayAnim {
      0%, 100% { transform: rotate(-6deg); }
      50% { transform: rotate(6deg); }
    }

    .kd-pulse {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdPulseAnim 1.8s ease-in-out infinite;
    }
    @keyframes kdPulseAnim {
      0%, 100% { opacity: 0.45; transform: scale(0.95); }
      50% { opacity: 1; transform: scale(1.06); }
    }

    /* === CHU KỲ 10S: NHAI CÀ RỐT / CÁ HỒI === */
    .kd-chew-body {
      animation: kdBodyMunch 0.42s ease-in-out infinite !important;
    }
    @keyframes kdBodyMunch {
      0%, 100% { transform: scale(1, 1) translateY(0px); }
      50% { transform: scale(1.04, 0.96) translateY(1.5px); }
    }

    .kd-food-bite {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdFoodNibble 0.42s ease-in-out infinite;
    }
    @keyframes kdFoodNibble {
      0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
      50% { transform: translate(-2.5px, -2px) rotate(-12deg) scale(0.94); }
    }

    .kd-crumb {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdCrumbPop 0.65s ease-out infinite;
    }
    @keyframes kdCrumbPop {
      0% { opacity: 1; transform: translate(0px, 0px) scale(0.7); }
      100% { opacity: 0; transform: translate(9px, -11px) scale(1.2); }
    }

    /* === CHU KỲ 10S KẾ: NHÚN NHẢY TƯNG BỪNG === */
    .kd-dance-bunny {
      animation: kdDanceBunny 0.56s cubic-bezier(0.34, 1.56, 0.64, 1) infinite !important;
    }
    @keyframes kdDanceBunny {
      0%, 100% { transform: translateY(0px) rotate(0deg) scale(1, 1); }
      25% { transform: translateY(-9px) rotate(-7deg) scale(0.96, 1.06); }
      50% { transform: translateY(1px) rotate(0deg) scale(1.07, 0.93); }
      75% { transform: translateY(-9px) rotate(7deg) scale(0.96, 1.06); }
    }

    .kd-dance-seal {
      animation: kdDanceSeal 0.62s ease-in-out infinite !important;
    }
    @keyframes kdDanceSeal {
      0%, 100% { transform: translateY(0px) rotate(0deg) scale(1, 1); }
      25% { transform: translateY(-6px) rotate(-9deg) scale(1.06, 0.95); }
      50% { transform: translateY(2px) rotate(0deg) scale(1.1, 0.9); }
      75% { transform: translateY(-6px) rotate(9deg) scale(1.06, 0.95); }
    }

    .kd-note-fly {
      transform-box: fill-box;
      transform-origin: center;
      animation: kdNoteFly 0.9s ease-out infinite;
    }
    @keyframes kdNoteFly {
      0% { opacity: 0; transform: translateY(4px) scale(0.6) rotate(-10deg); }
      35% { opacity: 1; }
      100% { opacity: 0; transform: translateY(-16px) scale(1.15) rotate(14deg); }
    }

    /* === GIAO DIỆN MODAL KHO ĐỒ === */
    .kd-open-btn {
      background: var(--accent-1) !important;
      color: var(--btn-text) !important;
    }

    .kd-preview-stage {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px;
      margin-bottom: 12px;
      border: 2.2px solid var(--ink);
      border-radius: 18px 15px 19px 14px;
      background: var(--surface-soft);
    }

    [data-theme="electric-tundra"] .kd-preview-stage {
      border-color: #00FFFF;
    }

    .kd-preview-box {
      width: 96px;
      height: 96px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--surface);
      border: 2px dashed var(--accent-1);
      border-radius: 20px;
      position: relative;
    }

    .kd-slot-tabs {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      margin-bottom: 12px;
    }

    .kd-slot-btn {
      font-family: var(--font-hand);
      font-size: 12px;
      font-weight: 700;
      padding: 7px 4px;
      border-radius: 12px;
      border: 2px solid var(--ink);
      background: var(--surface-soft);
      color: var(--ink);
      cursor: pointer;
    }

    [data-theme="electric-tundra"] .kd-slot-btn {
      border-color: rgba(0, 255, 255, 0.75);
    }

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
      .kd-grid {
        grid-template-columns: repeat(3, 1fr);
      }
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

    [data-theme="electric-tundra"] .kd-card {
      border-color: #00FFFF;
    }

    .kd-card.active {
      background: var(--accent-3);
      color: var(--badge-text);
      box-shadow: 3px 3px 0px var(--shadow-color);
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

    .kd-equipped-summary {
      font-size: 12px;
      line-height: 1.45;
      color: var(--ink-muted);
    }

    .kd-equipped-summary b {
      color: var(--ink);
    }
  `;
  document.head.appendChild(kdStyle);

  /* -------------------------------------------------
     2. DANH SÁCH 12 BỘ ĐỒ ĐỘC LẠ (CÓ THỂ MIX 3 TẦNG)
     Mỗi bộ có 3 lớp rời: head (Mũ/Đầu), body (Đồ/Phụ kiện), aura (Hiệu ứng động)
     ------------------------------------------------- */
  const KHO_DO_SETS = [
    {
      id: 'tarot',
      name: 'Tarot Hắc Nguyệt',
      style: 'Mystic Tarot',
      icon: '🔮',
      price: 0,
      headName: 'Mũ Phù Thủy Chỉ Vàng',
      bodyName: 'Áo Choàng Lá Bài',
      auraName: 'Trăng & Bụi Sao Tím',
      head: (s) => `
        <g transform="translate(0, ${s ? 2 : -4})">
          <ellipse cx="50" cy="27" rx="25" ry="5.5" fill="#2A1B47" stroke="#221A26" stroke-width="2.2"/>
          <path d="M35 26 C38 8 54 4 64 11 C57 14 57 18 65 26 Z" fill="#3B1D6A" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M37 22 Q50 26 63 22" stroke="#FACC15" stroke-width="2.6" fill="none"/>
          <circle cx="50" cy="15" r="2.2" fill="#FACC15" class="kd-blink"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? 2 : 0})">
          <path d="M26 64 Q50 76 74 64 L78 82 Q50 90 22 82 Z" fill="#3B1D6A" stroke="#221A26" stroke-width="2.2" opacity="0.92"/>
          <path d="M46 69 L50 75 L54 69" stroke="#FACC15" stroke-width="2.2" fill="none"/>
          <g class="kd-float" transform="translate(11, 56) rotate(-14)">
            <rect x="0" y="0" width="12" height="17" rx="2" fill="#FFFDF5" stroke="#221A26" stroke-width="1.8"/>
            <path d="M6 4 L8 8.5 L6 13 L4 8.5 Z" fill="#9333EA"/>
          </g>
        </g>`,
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
      head: (s) => `
        <g class="kd-float" transform="translate(0, ${s ? 1 : -5})">
          <path d="M27 31 C27 12 73 12 73 31 C65 27 57 32 50 28 C43 32 35 27 27 31 Z"
                fill="rgba(0, 240, 255, 0.72)" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="42" cy="21" rx="4.5" ry="2.2" fill="#FFFFFF" opacity="0.8"/>
          <circle cx="58" cy="22" r="2" fill="#FE7BBF"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? 2 : 0})">
          <path class="kd-sway" d="M23 58 Q18 69 24 80" stroke="#00E5FF" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path class="kd-sway" d="M77 58 Q83 69 76 80" stroke="#FE7BBF" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M35 72 Q50 79 65 72" stroke="#00E5FF" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <circle cx="50" cy="76" r="4" fill="#FF77AD" stroke="#221A26" stroke-width="1.6"/>
        </g>`,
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
      head: (s) => `
        <g transform="translate(0, ${s ? 3 : -3})">
          <path d="M36 28 Q50 15 64 28 Q50 25 36 28 Z" fill="#FFFFFF" stroke="#221A26" stroke-width="2"/>
          <path d="M50 20 C44 10 34 12 37 21 C41 23 47 22 50 20 Z" fill="#84CC16" stroke="#221A26" stroke-width="2"/>
          <path d="M50 20 C56 9 67 12 63 21 C59 23 53 22 50 20 Z" fill="#4D7C0F" stroke="#221A26" stroke-width="2"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? 1 : 0})">
          <path d="M31 66 Q50 75 69 66 L67 74 Q50 82 33 74 Z" fill="#A3E635" stroke="#221A26" stroke-width="2.1"/>
          <g class="kd-float" transform="translate(74, 52)">
            <path d="M2 5 L15 5 L13 21 L4 21 Z" fill="#A3E635" stroke="#221A26" stroke-width="2" stroke-linejoin="round"/>
            <path d="M2 5 L15 5 L14.5 10 L2.5 10 Z" fill="#FFFDF5" stroke="#221A26" stroke-width="1.5"/>
            <line x1="9" y1="0" x2="11" y2="10" stroke="#EC2B7A" stroke-width="2.2" stroke-linecap="round"/>
          </g>
        </g>`,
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
      head: (s) => `
        <g transform="translate(0, ${s ? 2 : -4})">
          <path d="M40 27 L34 12" stroke="#94A3B8" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M60 27 L66 12" stroke="#94A3B8" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="34" cy="11" r="4" fill="#CEFF32" stroke="#221A26" stroke-width="1.8" class="kd-blink"/>
          <circle cx="66" cy="11" r="4" fill="#EC2B7A" stroke="#221A26" stroke-width="1.8" class="kd-blink-delay"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? -4 : 0})">
          <path d="M31 45 L72 45 L69 55 Q51.5 52 34 55 Z" fill="rgba(236,43,122,0.82)" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="36" y1="49" x2="66" y2="49" stroke="#CEFF32" stroke-width="2.4" stroke-linecap="round"/>
        </g>`,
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
      head: (s) => `
        <g transform="translate(0, ${s ? 2 : -4}) rotate(-9 50 24)">
          <ellipse cx="50" cy="24" rx="22" ry="9" fill="#FF77AD" stroke="#221A26" stroke-width="2.4"/>
          <line x1="50" y1="15" x2="52" y2="9" stroke="#221A26" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="40" cy="23" r="2.5" fill="#EEF660"/>
          <circle cx="58" cy="22" r="2.8" fill="#00B2D7"/>
          <circle cx="49" cy="26" r="2" fill="#FFFFFF"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? 2 : 0})">
          <g class="kd-float" transform="translate(69, 58)">
            <ellipse cx="10" cy="11" rx="11" ry="9" fill="#FFFDF5" stroke="#221A26" stroke-width="2"/>
            <circle cx="6" cy="8" r="2.3" fill="#EC2B7A"/>
            <circle cx="13" cy="7" r="2.3" fill="#EEF660"/>
            <circle cx="15" cy="13" r="2.3" fill="#00B2D7"/>
            <circle cx="7" cy="14" r="2.1" fill="#A3E635"/>
          </g>
        </g>`,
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
      head: (s) => `
        <g transform="translate(0, ${s ? 2 : -5})">
          <polygon points="50,6 20,30 80,30" fill="#FCE79D" stroke="#221A26" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="33" y1="20" x2="67" y2="20" stroke="#D97706" stroke-width="1.6"/>
          <circle cx="60" cy="24" r="3.4" fill="#EC2B7A" stroke="#221A26" stroke-width="1.4"/>
          <circle cx="60" cy="24" r="1.3" fill="#EEF660"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? -4 : 0})">
          <circle cx="${s ? 37 : 44}" cy="51" r="7" fill="rgba(255,255,255,0.28)" stroke="#221A26" stroke-width="2.1"/>
          <circle cx="${s ? 63 : 67}" cy="51" r="7" fill="rgba(255,255,255,0.28)" stroke="#221A26" stroke-width="2.1"/>
          <line x1="${s ? 44 : 51}" y1="51" x2="${s ? 56 : 60}" y2="51" stroke="#221A26" stroke-width="2.1"/>
          <g class="kd-float" transform="translate(10, 60)">
            <rect x="2" y="4" width="12" height="16" rx="2" fill="#92400E" stroke="#221A26" stroke-width="1.8"/>
            <rect x="2" y="13" width="12" height="7" rx="1" fill="#FDE68A"/>
            <path d="M8 4 L8 -2 L13 -4" stroke="#EC2B7A" stroke-width="2" fill="none" stroke-linecap="round"/>
          </g>
        </g>`,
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
      head: (s) => `
        <g transform="translate(0, ${s ? 2 : -4})">
          <path d="M36 27 L27 11 M31 19 L23 17 M32 16 L36 10" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M64 27 L73 11 M69 19 L77 17 M68 16 L64 10" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="27" cy="10" r="2.6" fill="#E0F2FE" class="kd-blink"/>
          <circle cx="73" cy="10" r="2.6" fill="#E0F2FE" class="kd-blink-delay"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? 2 : 0})">
          <path d="M29 66 Q50 75 71 66 L68 75 Q50 83 32 75 Z" fill="#00FFFF" stroke="#221A26" stroke-width="2.1"/>
          <path class="kd-sway" d="M62 72 L67 88 L59 87 Z" fill="#A855F7" stroke="#221A26" stroke-width="1.8"/>
        </g>`,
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
      head: (s) => `
        <g transform="translate(0, ${s ? 2 : -4}) rotate(14 55 24)">
          <polygon points="52,4 37,27 67,27" fill="#EC2B7A" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M44 16 L60 16 M40 22 L64 22" stroke="#FFFFFF" stroke-width="2.6"/>
          <circle cx="52" cy="4" r="3.8" fill="#EEF660" stroke="#221A26" stroke-width="1.8"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? 2 : 0})">
          <path d="M27 67 L35 76 L43 68 L50 77 L57 68 L65 76 L73 67" fill="#FFFFFF" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="35" cy="76" r="2.2" fill="#221A26"/>
          <circle cx="50" cy="77" r="2.4" fill="#EC2B7A"/>
          <circle cx="65" cy="76" r="2.2" fill="#221A26"/>
        </g>`,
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
      head: (s) => `
        <g class="kd-float" transform="translate(0, ${s ? 1 : -5})">
          <path d="M36 22 A14 14 0 0 1 64 22" fill="none" stroke="#FE7BBF" stroke-width="4" stroke-linecap="round"/>
          <path d="M40 22 A10 10 0 0 1 60 22" fill="none" stroke="#FCE79D" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M44 22 A6 6 0 0 1 56 22" fill="none" stroke="#93C5FD" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="35" cy="23" r="5" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
          <circle cx="65" cy="23" r="5" fill="#FFFFFF" stroke="#221A26" stroke-width="1.8"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? 2 : 0})">
          <path class="kd-float" d="M22 57 C11 52 9 65 17 69 C13 75 21 79 26 71 Z" fill="#FFF0F6" stroke="#221A26" stroke-width="2"/>
          <path class="kd-float-alt" d="M78 57 C89 52 91 65 83 69 C87 75 79 79 74 71 Z" fill="#FFF0F6" stroke="#221A26" stroke-width="2"/>
        </g>`,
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
      head: (s) => `
        <g transform="translate(0, ${s ? 2 : -3})">
          <polygon points="31,32 25,13 43,24" fill="#221A26" stroke="#EC2B7A" stroke-width="2" stroke-linejoin="round"/>
          <polygon points="69,32 75,13 57,24" fill="#221A26" stroke="#EC2B7A" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="28" cy="21" r="2.6" fill="none" stroke="#E2E8F0" stroke-width="2"/>
          <circle cx="72" cy="21" r="2.6" fill="none" stroke="#E2E8F0" stroke-width="2"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? 2 : 0})">
          <path d="M32 67 Q50 75 68 67" stroke="#221A26" stroke-width="5.2" fill="none" stroke-linecap="round"/>
          <polygon points="39,71 42,67 44,72" fill="#E2E8F0"/>
          <polygon points="48,73 50,68 53,73" fill="#EC2B7A"/>
          <polygon points="57,72 60,67 62,71" fill="#E2E8F0"/>
          <g transform="translate(72, 46) rotate(22)">
            <rect x="6" y="-8" width="4" height="18" fill="#221A26"/>
            <path d="M2 10 L14 10 L17 24 L8 20 L-1 24 Z" fill="#EC2B7A" stroke="#221A26" stroke-width="1.8"/>
          </g>
        </g>`,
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
      head: (s) => `
        <g transform="translate(0, ${s ? 2 : -4})">
          <path d="M21 31 C21 8 79 8 79 31 Q50 25 21 31 Z" fill="#EF4444" stroke="#221A26" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="37" cy="21" r="4.2" fill="#FFFDF5"/>
          <circle cx="54" cy="16" r="5" fill="#FFFDF5"/>
          <circle cx="67" cy="23" r="3.4" fill="#FFFDF5"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? 2 : 0})">
          <path d="M30 68 Q40 75 50 70 Q60 76 70 68 L67 76 Q50 84 33 76 Z" fill="#4D7C0F" stroke="#221A26" stroke-width="2"/>
          <g class="kd-sway" transform="translate(12, 58)">
            <rect x="0" y="3" width="10" height="12" rx="4" fill="#FEF08A" stroke="#221A26" stroke-width="1.8"/>
            <circle cx="5" cy="9" r="2.5" fill="#FACC15" class="kd-blink"/>
          </g>
        </g>`,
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
      head: (s) => `
        <g transform="translate(0, ${s ? 1 : -3})">
          <circle cx="50" cy="${s ? 49 : 51}" r="33" fill="rgba(186,230,253,0.16)" stroke="#00B2D7" stroke-width="2.4" stroke-dasharray="8 4"/>
          <path d="M29 31 Q37 22 48 24" stroke="#FFFFFF" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.85"/>
        </g>`,
      body: (s) => `
        <g transform="translate(0, ${s ? 2 : 0})">
          <ellipse cx="50" cy="72" rx="38" ry="8" transform="rotate(-10 50 72)" fill="none" stroke="#FE7BBF" stroke-width="4"/>
          <ellipse cx="50" cy="72" rx="38" ry="8" transform="rotate(-10 50 72)" fill="none" stroke="#221A26" stroke-width="1.4" stroke-dasharray="6 4"/>
        </g>`,
      aura: () => `
        <g class="kd-float" transform="translate(15, 22)">
          <circle cx="0" cy="0" r="5" fill="#FE7BBF" stroke="#221A26" stroke-width="1.6"/>
          <ellipse cx="0" cy="0" rx="9" ry="2.5" transform="rotate(-20)" fill="none" stroke="#EEF660" stroke-width="1.8"/>
        </g>
        <path class="kd-blink" d="M84 20 L86 24 L90 26 L86 28 L84 32 L82 28 L78 26 L82 24 Z" fill="#EEF660" stroke="#221A26" stroke-width="1.3"/>
        <path class="kd-blink-delay" d="M84 74 L85.5 77.5 L89 79 L85.5 80.5 L84 84 L82.5 80.5 L79 79 L82.5 77.5 Z" fill="#00FFFF"/>`
    }
  ];

  /* -------------------------------------------------
     3. QUẢN LÝ DỮ LIỆU KHO ĐỒ TRONG STATE GỐC
     ------------------------------------------------- */
  function ensureKhoDoState() {
    if (!state.khoDo || typeof state.khoDo !== 'object') {
      state.khoDo = {
        ownedSets: ['tarot', 'jellyfish', 'matcha', 'y2k-hacker'],
        bunny: { head: 'matcha', body: 'matcha', aura: 'matcha' },
        seal: { head: 'jellyfish', body: 'jellyfish', aura: 'jellyfish' },
        idleEnabled: true
      };
    }
    if (!Array.isArray(state.khoDo.ownedSets)) {
      state.khoDo.ownedSets = ['tarot', 'jellyfish', 'matcha', 'y2k-hacker'];
    }
    if (!state.khoDo.bunny) state.khoDo.bunny = { head: '', body: '', aura: '' };
    if (!state.khoDo.seal) state.khoDo.seal = { head: '', body: '', aura: '' };
    if (typeof state.khoDo.idleEnabled !== 'boolean') state.khoDo.idleEnabled = true;
  }

  function isSealCurrentlyActive() {
    return state.activeMascot === 'seal' && (state.maxStreak || 0) >= 7;
  }

  function getActiveMascotKey() {
    return isSealCurrentlyActive() ? 'seal' : 'bunny';
  }

  function getSetById(id) {
    return KHO_DO_SETS.find(s => s.id === id) || null;
  }

  /* -------------------------------------------------
     4. VẼ 3 LỚP MIX & MATCH + HOẠT CẢNH 10S LÊN MASCOT
     ------------------------------------------------- */
  let currentIdleAction = null; // null | 'eat' | 'dance'
  let nextIdlePhase = 'eat';    // Luân phiên: 10s ăn -> 10s nhún nhảy
  let idleEndTimer = null;

  function buildKhoDoLayersSvg(mascotKey) {
    ensureKhoDoState();
    const isSeal = mascotKey === 'seal';
    const slots = state.khoDo[mascotKey] || { head: '', body: '', aura: '' };

    const headSet = getSetById(slots.head);
    const bodySet = getSetById(slots.body);
    const auraSet = getSetById(slots.aura);

    let html = '';
    if (bodySet) html += `<g class="kd-layer-body">${bodySet.body(isSeal)}</g>`;
    if (headSet) html += `<g class="kd-layer-head">${headSet.head(isSeal)}</g>`;
    if (auraSet) html += `<g class="kd-layer-aura">${auraSet.aura(isSeal)}</g>`;
    return html;
  }

  function buildIdleActionSvg(mascotKey, action) {
    if (!action) return '';
    const isSeal = mascotKey === 'seal';

    if (action === 'eat') {
      if (!isSeal) {
        // BÉ THỎ TỰ LẤY CỦ CÀ RỐT RA CẮN (rộp rộp!)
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
      // BÉ HẢI CẨU TỰ MÓC CÁ HỒI RA GẶM (măm măm!)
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
      // NỐT NHẠC & SAO BLINK-BLINK BAY QUANH KHI NHÚN NHẢY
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

    const mascotKey = getActiveMascotKey();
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
    currentIdleAction = actionName;
    applyIdleClassToMainSvg();

    clearTimeout(idleEndTimer);
    // Mỗi hoạt cảnh diễn trong 4.2 giây cho nhìn đã mắt rồi trở lại trạng thái chill chờ nhịp 10s tiếp theo
    idleEndTimer = setTimeout(() => {
      currentIdleAction = null;
      applyIdleClassToMainSvg();
    }, 4200);
  }

  // Vòng lặp đúng 10 giây: 10s ăn (cà rốt / cá hồi) -> 10s tiếp nhún nhảy -> lặp lại
  setInterval(() => {
    ensureKhoDoState();
    if (!state.khoDo.idleEnabled) return;
    const actionToRun = nextIdlePhase;
    nextIdlePhase = nextIdlePhase === 'eat' ? 'dance' : 'eat';
    triggerIdleAction(actionToRun);
  }, 10000);

  /* -------------------------------------------------
     5. BỌC HÀM RENDER MASCOT ĐỂ PHỦ KHO ĐỒ & THÊM NÚT
     ------------------------------------------------- */
  const prevRenderBunnyMascot = window.renderBunnyMascot;

  window.renderBunnyMascot = function (forcedMood = null) {
    ensureKhoDoState();
    prevRenderBunnyMascot(forcedMood);

    const svgEl = document.getElementById('bunnySvgEl');
    if (svgEl) {
      const mascotKey = getActiveMascotKey();
      svgEl.insertAdjacentHTML('beforeend', buildKhoDoLayersSvg(mascotKey));
      applyIdleClassToMainSvg();
    }

    injectKhoDoButton();
  };

  function injectKhoDoButton() {
    const switchRow = document.getElementById('mascotSwitchRow');
    if (switchRow && !document.getElementById('btnOpenKhoDo')) {
      const btn = document.createElement('button');
      btn.id = 'btnOpenKhoDo';
      btn.className = 'mascot-pill-btn kd-open-btn';
      btn.textContent = '🧥 Kho Đồ (12 Set)';
      btn.addEventListener('click', () => {
        playSound('tap');
        openKhoDoModal();
      });
      switchRow.appendChild(btn);
    }
  }

  /* -------------------------------------------------
     6. TẠO MODAL "KHO ĐỒ" MIX & MATCH CHUYÊN BIỆT
     ------------------------------------------------- */
  let kdTab = 'set'; // 'set' | 'head' | 'body' | 'aura'
  let kdTargetMascot = 'bunny';

  function createKhoDoModalDom() {
    if (document.getElementById('khoDoModal')) return;
    const modal = document.createElement('div');
    modal.id = 'khoDoModal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="sketch-card modal-sheet" style="max-width:560px;">
        <div class="modal-head">
          <h3 class="modal-title">🧥 Kho Đồ Mix & Match (<span id="kdCoinDisplay">0</span> xu)</h3>
          <button class="sketch-btn icon-pill" id="btnCloseKhoDo">✕</button>
        </div>

        <!-- Khung xem trước trực tiếp + nút hành động -->
        <div class="kd-preview-stage">
          <div class="kd-preview-box" id="kdPreviewBox"></div>
          <div style="flex:1; min-width:0;">
            <div style="display:flex; gap:6px; margin-bottom:7px; flex-wrap:wrap;">
              <button class="mascot-pill-btn" id="kdSwitchBunny">🐰 Thỏ</button>
              <button class="mascot-pill-btn" id="kdSwitchSeal">🦭 Hải Cẩu</button>
            </div>
            <div class="kd-equipped-summary" id="kdEquippedSummary"></div>
            <div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap;">
              <button class="sketch-btn secondary" id="btnKdRandom" style="font-size:11.5px; padding:5px 9px;">🎲 Mix ngẫu nhiên</button>
              <button class="sketch-btn" id="btnKdDemoAct" style="font-size:11.5px; padding:5px 9px;">🎬 Diễn thử</button>
              <button class="sketch-btn" id="btnKdClear" style="font-size:11.5px; padding:5px 9px;">🧹 Tháo</button>
            </div>
          </div>
        </div>

        <!-- 4 Tab chọn: Nguyên bộ / Đầu / Thân / Hiệu ứng -->
        <div class="kd-slot-tabs" id="kdSlotTabs">
          <button class="kd-slot-btn active" data-slot="set">✨ 12 Bộ</button>
          <button class="kd-slot-btn" data-slot="head">🎩 Đầu</button>
          <button class="kd-slot-btn" data-slot="body">🧥 Đồ</button>
          <button class="kd-slot-btn" data-slot="aura">💫 Hiệu ứng</button>
        </div>

        <div class="kd-grid" id="kdGrid"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal('khoDoModal');
    });
    modal.querySelector('#btnCloseKhoDo').addEventListener('click', () => closeModal('khoDoModal'));

    modal.querySelector('#kdSwitchBunny').addEventListener('click', () => {
      kdTargetMascot = 'bunny';
      state.activeMascot = 'bunny';
      playSound('tap');
      saveState();
      window.renderBunnyMascot();
      renderKhoDoModal();
    });

    modal.querySelector('#kdSwitchSeal').addEventListener('click', () => {
      if ((state.maxStreak || 0) < 7) {
        showToast('Giữ chuỗi 7 ngày (hoặc test trong ⚙️) để mở Bé Hải Cẩu nha!');
        return;
      }
      kdTargetMascot = 'seal';
      state.activeMascot = 'seal';
      playSound('tap');
      saveState();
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

    // Nút Mix Ngẫu Nhiên từ những bộ đang sở hữu
    modal.querySelector('#btnKdRandom').addEventListener('click', () => {
      ensureKhoDoState();
      const pool = state.khoDo.ownedSets;
      if (!pool.length) return;
      const pick = () => pool[Math.floor(Math.random() * pool.length)];
      state.khoDo[kdTargetMascot] = { head: pick(), body: pick(), aura: pick() };
      playSound('check');
      saveState();
      window.renderBunnyMascot('happy');
      renderKhoDoModal();
      showToast('🎲 Đã mix ngẫu nhiên 1 outfit độc bản!');
    });

    // Nút diễn thử ngay lập tức (luân phiên ăn & nhún nhảy)
    modal.querySelector('#btnKdDemoAct').addEventListener('click', () => {
      const act = nextIdlePhase;
      nextIdlePhase = nextIdlePhase === 'eat' ? 'dance' : 'eat';
      triggerIdleAction(act);
      renderKhoDoPreview(act);
      playSound('tap');
    });

    // Tháo sạch đồ Kho Đồ
    modal.querySelector('#btnKdClear').addEventListener('click', () => {
      ensureKhoDoState();
      state.khoDo[kdTargetMascot] = { head: '', body: '', aura: '' };
      playSound('tap');
      saveState();
      window.renderBunnyMascot();
      renderKhoDoModal();
      showToast('Đã tháo sạch lớp đồ Kho Đồ!');
    });
  }

  function renderKhoDoPreview(demoAction = null) {
    const previewBox = document.getElementById('kdPreviewBox');
    const mainSvg = document.getElementById('bunnySvgEl');
    if (!previewBox || !mainSvg) return;

    const clone = mainSvg.cloneNode(true);
    clone.removeAttribute('id');
    clone.style.width = '82px';
    clone.style.height = '82px';

    if (demoAction) {
      clone.classList.remove('kd-chew-body', 'kd-dance-bunny', 'kd-dance-seal');
      const oldA = clone.querySelector('.kd-action-layer');
      if (oldA) oldA.remove();
      clone.insertAdjacentHTML('beforeend', buildIdleActionSvg(kdTargetMascot, demoAction));
      clone.classList.add(
        demoAction === 'eat'
          ? 'kd-chew-body'
          : (kdTargetMascot === 'seal' ? 'kd-dance-seal' : 'kd-dance-bunny')
      );
    }

    previewBox.innerHTML = '';
    previewBox.appendChild(clone);
  }

  function renderKhoDoModal() {
    ensureKhoDoState();
    document.getElementById('kdCoinDisplay').textContent = state.coins;

    const sealUnlocked = (state.maxStreak || 0) >= 7;
    const swBunny = document.getElementById('kdSwitchBunny');
    const swSeal = document.getElementById('kdSwitchSeal');
    swBunny.className = `mascot-pill-btn ${kdTargetMascot === 'bunny' ? 'active' : ''}`;
    swSeal.className = `mascot-pill-btn ${kdTargetMascot === 'seal' ? 'active' : ''} ${sealUnlocked ? '' : 'locked'}`;
    swSeal.textContent = sealUnlocked ? '🦭 Hải Cẩu' : '🔒 Hải Cẩu (7d)';

    document.querySelectorAll('#kdSlotTabs .kd-slot-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.slot === kdTab);
    });

    const cur = state.khoDo[kdTargetMascot];
    const hSet = getSetById(cur.head);
    const bSet = getSetById(cur.body);
    const aSet = getSetById(cur.aura);

    document.getElementById('kdEquippedSummary').innerHTML = `
      <div>🎩 Đầu: <b>${hSet ? hSet.headName : 'Trống'}</b></div>
      <div>🧥 Đồ: <b>${bSet ? bSet.bodyName : 'Trống'}</b></div>
      <div>💫 Hiệu ứng: <b>${aSet ? aSet.auraName : 'Trống'}</b></div>
    `;

    renderKhoDoPreview();

    const grid = document.getElementById('kdGrid');
    grid.innerHTML = '';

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
      card.className = `kd-card ${isEquipped ? 'active' : ''}`;
      card.innerHTML = `
        <div style="font-size:26px; line-height:1;">${item.icon}</div>
        <span class="kd-style-badge">${item.style}</span>
        <div style="font-family:var(--font-hand); font-weight:700; font-size:12.5px; line-height:1.25;">${displayTitle}</div>
        <button class="sketch-btn ${isEquipped ? '' : (owned ? 'secondary' : 'primary')}" style="width:100%; font-size:11.5px; padding:5px 6px;">
          ${isEquipped ? '✓ Đang mặc (Tháo)' : (owned ? (kdTab === 'set' ? 'Mặc nguyên set' : 'Phối món này') : `Mở set (${item.price} xu)`)}
        </button>
      `;

      card.querySelector('button').addEventListener('click', () => {
        if (!owned) {
          if (state.coins < item.price) {
            showToast(`Còn thiếu ${item.price - state.coins} xu để mở trọn set ${item.name}!`);
            return;
          }
          state.coins -= item.price;
          state.khoDo.ownedSets.push(item.id);
          state.khoDo[kdTargetMascot] = { head: item.id, body: item.id, aura: item.id };
          playSound('boss');
          spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 2, true);
          saveState();
          window.renderAll();
          renderKhoDoModal();
          showToast(`✨ Đã mở khóa trọn bộ ${item.name} (đủ 3 món mix)!`);
          return;
        }

        // Đã sở hữu -> Mặc hoặc tháo từng lớp
        if (kdTab === 'set') {
          if (isEquipped) {
            state.khoDo[kdTargetMascot] = { head: '', body: '', aura: '' };
          } else {
            state.khoDo[kdTargetMascot] = { head: item.id, body: item.id, aura: item.id };
          }
        } else {
          state.khoDo[kdTargetMascot][kdTab] = isEquipped ? '' : item.id;
        }

        playSound('check');
        saveState();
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

  // Khởi chạy hiển thị Kho Đồ ngay sau khi tải file
  ensureKhoDoState();
  window.renderBunnyMascot();

  // Diễn thử nhẹ pha đầu sau 4 giây mở app để bạn thấy Bé Thỏ/Hải Cẩu tự ăn ngay, sau đó đều đặn mỗi 10s
  setTimeout(() => {
    if (state.khoDo.idleEnabled) {
      triggerIdleAction('eat');
      nextIdlePhase = 'dance';
    }
  }, 4000);
})();
