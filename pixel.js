/* ============================================================================
   INKDAY PIXEL ENGINE v2.0 + THEME BRIDGE v1.0 (pixel.js — Bản gộp 1 file)
   Đồ họa 16-Bit Cozy "Food Truck Pup" Style + Cầu nối tự động theo màu Theme:
     - Mặc định (cozy = false): bật Pixel chỉ đổi hình khối, phông chữ & sprite;
       màu sắc của Studio, viền 3D, bụi pixel, nhãn GOOD!, sân khấu & bình hoa
       tự động lấy mẫu từ theme đang chọn (không đè màu theme gốc).
     - Bật công tắc "Bảng màu & bối cảnh Cozy" trong Studio: kích hoạt trọn bộ
       bảng màu + 3 bối cảnh sân khấu Food Truck Pup (Tiệm Crepe / Đồng Cỏ / Đảo Biển).
     - Ép pixel nguyên (integer scaling): mọi ô pixel to đều nhau theo thiết bị.
     - Chống mất nút Pixel: tự gắn lại khi top bar render lại, tự nổi (floating)
       nếu bị ẩn/tràn, rút gọn còn icon trên màn hình hẹp.
     - Hướng 1 (Pixel 100% Tủ Đồ): siêu lấy mẫu 4x + chọn màu chủ đạo mỗi ô,
       tự đổi bảng màu theo Theme hoặc Cozy, viền sticker trắng.
     - Hướng 2 (Cozy 16-Bit): sprite 24×24 đổ bóng viền dưới tự động, viền sticker
       trắng, biểu cảm tâm trạng + tim bay, phụ kiện neo khớp 3 vùng.
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_PIXEL_V2_LOADED__) return;
  window.__INKDAY_PIXEL_V2_LOADED__ = true;

  /* ==========================================================================
     PHẦN 1: CẤU HÌNH MẶC ĐỊNH & LƯU TRẠNG THÁI
     ========================================================================== */
  const PX_CFG_KEY = 'inkday_pixel_cfg_v1';
  const DISPLAY_FLOWER_KEY = 'inkday_display_flower_v1';

  const DEFAULT_CFG = {
    mode: 'sketch',      // 'sketch' | 'auto' | 'tamagotchi'
    autoRes: 48,         // Độ mịn Hướng 1: 36 | 48 | 60
    scene: 'crepe',      // 'crepe' | 'meadow' | 'island' (chỉ dùng khi bật cozy)
    accPin: 'auto',      // 'auto' | 'chef' | 'angel'
    sfx8bit: true,       // Âm thanh Chiptune 8-bit ấm
    crt: false,          // Sọc màn hình CRT cổ điển siêu nhẹ
    sparks: true,        // Bụi ô vuông 16-bit khi click/chạm
    fullRetroFont: false,// true = VT323 toàn tập | false = VT323 tiêu đề + Chakra Petch chữ nhỏ
    shibaMode: false,    // Bật Cún Shiba Đầu Bếp (Chế độ 3)
    cozy: false          // true = Bảng màu & bối cảnh Cozy ĐÈ LÊN theme | false = pixel chỉ đổi hình khối/phông, giữ màu theme
  };

  function loadCfg() {
    try {
      const raw = localStorage.getItem(PX_CFG_KEY);
      if (!raw) return Object.assign({}, DEFAULT_CFG);
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, DEFAULT_CFG, parsed && typeof parsed === 'object' ? parsed : {});
      if (['sketch', 'auto', 'tamagotchi'].indexOf(merged.mode) === -1) merged.mode = 'sketch';
      if ([36, 48, 60].indexOf(Number(merged.autoRes)) === -1) merged.autoRes = 48;
      else merged.autoRes = Number(merged.autoRes);
      if (['crepe', 'meadow', 'island'].indexOf(merged.scene) === -1) merged.scene = 'crepe';
      if (['auto', 'chef', 'angel'].indexOf(merged.accPin) === -1) merged.accPin = 'auto';
      const toBool = function (v) { return v === true || v === 'true' || v === 1 || v === '1'; };
      merged.shibaMode = toBool(merged.shibaMode);
      merged.cozy = toBool(merged.cozy);
      merged.sfx8bit = toBool(merged.sfx8bit);
      merged.crt = toBool(merged.crt);
      merged.sparks = toBool(merged.sparks);
      merged.fullRetroFont = toBool(merged.fullRetroFont);
      return merged;
    } catch (_) {
      return Object.assign({}, DEFAULT_CFG);
    }
  }
  let cfg = loadCfg();

  function saveCfg() {
    try {
      localStorage.setItem(PX_CFG_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  function isPixelActive() {
    return cfg.mode === 'auto' || cfg.mode === 'tamagotchi';
  }

  function isSekaiActive() {
    return document.documentElement.classList.contains('sekai-active');
  }

  /* ==========================================================================
     PHẦN 2: NẠP FONT PIXEL TIẾNG VIỆT & CSS ĐỒ HỌA 16-BIT COZY FOOD TRUCK PUP
     ========================================================================== */
  function injectPixelFonts() {
    if (document.getElementById('px-google-fonts')) return;
    const pre1 = document.createElement('link');
    pre1.rel = 'preconnect';
    pre1.href = 'https://fonts.googleapis.com';
    document.head.appendChild(pre1);
    const pre2 = document.createElement('link');
    pre2.rel = 'preconnect';
    pre2.href = 'https://fonts.gstatic.com';
    pre2.crossOrigin = 'anonymous';
    document.head.appendChild(pre2);

    const link = document.createElement('link');
    link.id = 'px-google-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=VT323&display=swap';
    document.head.appendChild(link);
  }

  /* Các SVG Pattern pixel sắc nét (khớp từng ô màu 4 ảnh Food Truck Pup!) */
  const SVG_MEADOW_DAY =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' shape-rendering='crispEdges'>" +
      "<rect width='64' height='64' fill='%23F3D86B'/>" +
      "<rect x='12' y='12' width='4' height='4' fill='%23E7C552'/>" +
      "<rect x='8' y='16' width='4' height='4' fill='%23E7C552'/>" +
      "<rect x='16' y='16' width='4' height='4' fill='%23E7C552'/>" +
      "<rect x='12' y='20' width='4' height='4' fill='%23E7C552'/>" +
      "<rect x='44' y='40' width='4' height='4' fill='%23E7C552'/>" +
      "<rect x='40' y='44' width='4' height='4' fill='%23E7C552'/>" +
      "<rect x='48' y='44' width='4' height='4' fill='%23E7C552'/>" +
      "<rect x='44' y='48' width='4' height='4' fill='%23E7C552'/>" +
    "</svg>\")";

  const SVG_MEADOW_NIGHT =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' shape-rendering='crispEdges'>" +
      "<rect width='64' height='64' fill='%234A462B'/>" +
      "<rect x='12' y='12' width='4' height='4' fill='%233E3B23'/>" +
      "<rect x='8' y='16' width='4' height='4' fill='%233E3B23'/>" +
      "<rect x='16' y='16' width='4' height='4' fill='%233E3B23'/>" +
      "<rect x='12' y='20' width='4' height='4' fill='%233E3B23'/>" +
      "<rect x='44' y='40' width='4' height='4' fill='%23595536'/>" +
      "<rect x='40' y='44' width='4' height='4' fill='%23595536'/>" +
      "<rect x='48' y='44' width='4' height='4' fill='%23595536'/>" +
      "<rect x='44' y='48' width='4' height='4' fill='%23595536'/>" +
    "</svg>\")";

  const SVG_HONEY_DIAMOND =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' shape-rendering='crispEdges'>" +
      "<rect width='24' height='24' fill='%23FFE47A'/>" +
      "<polygon points='12,2 22,12 12,22 2,12' fill='%23FFD44F'/>" +
    "</svg>\")";

  const SVG_MINT_DIAMOND =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' shape-rendering='crispEdges'>" +
      "<rect width='20' height='20' fill='%238CE6CB'/>" +
      "<polygon points='10,1 19,10 10,19 1,10' fill='%2363D1B0'/>" +
    "</svg>\")";

  const SVG_TANGERINE_DOCK =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' shape-rendering='crispEdges'>" +
      "<rect width='16' height='16' fill='%23FF9E44'/>" +
      "<rect x='2' y='2' width='4' height='4' fill='%23FFB566'/>" +
      "<rect x='10' y='10' width='4' height='4' fill='%23FFB566'/>" +
      "<rect x='11' y='3' width='2' height='2' fill='%23FFE0AD'/>" +
      "<rect x='3' y='11' width='2' height='2' fill='%23FFE0AD'/>" +
    "</svg>\")";

  const SVG_SKY_DIAMOND =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' shape-rendering='crispEdges'>" +
      "<rect width='20' height='20' fill='%2386D3EC'/>" +
      "<polygon points='10,1 19,10 10,19 1,10' fill='%236EC2E0'/>" +
    "</svg>\")";

  /* 3 Bối cảnh sân khấu 16-bit sau linh vật (ảnh 1: Tiệm Crepe, ảnh 2: Đêm Đèn Lồng, ảnh 3: Đảo Biển) */
  const SVG_STAGE_CREPE_SHOP =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' shape-rendering='crispEdges'>" +
      "<rect width='64' height='64' fill='%23F4E7C1'/>" +
      "<rect x='6' y='4' width='52' height='26' fill='%23F3D86B'/>" +
      "<rect x='6' y='4' width='52' height='2' fill='%233D2621'/>" +
      "<rect x='6' y='28' width='52' height='2' fill='%233D2621'/>" +
      "<rect x='6' y='4' width='2' height='26' fill='%233D2621'/>" +
      "<rect x='56' y='4' width='2' height='26' fill='%233D2621'/>" +
      "<rect x='8' y='18' width='6' height='10' fill='%2378B245'/>" +
      "<rect x='14' y='22' width='4' height='6' fill='%2378B245'/>" +
      "<rect x='50' y='16' width='6' height='12' fill='%2378B245'/>" +
      "<rect x='46' y='22' width='4' height='6' fill='%2378B245'/>" +
      "<rect x='14' y='9' width='4' height='4' fill='%23E85D75'/>" +
      "<rect x='15' y='10' width='2' height='2' fill='%23FFF3A1'/>" +
      "<rect x='22' y='13' width='4' height='4' fill='%23FFFFFF'/>" +
      "<rect x='23' y='14' width='2' height='2' fill='%23FFD447'/>" +
      "<rect x='44' y='9' width='4' height='4' fill='%23E85D75'/>" +
      "<rect x='45' y='10' width='2' height='2' fill='%23FFF3A1'/>" +
      "<rect x='0' y='32' width='64' height='12' fill='%23C88B52'/>" +
      "<rect x='0' y='32' width='64' height='2' fill='%23E2A96E'/>" +
      "<rect x='4' y='33' width='12' height='9' fill='%23EAEAEA'/>" +
      "<rect x='6' y='34' width='8' height='7' fill='%233D2621'/>" +
      "<rect x='8' y='35' width='4' height='4' fill='%23E84A5F'/>" +
      "<rect x='48' y='33' width='12' height='9' fill='%23EAEAEA'/>" +
      "<rect x='50' y='34' width='8' height='7' fill='%233D2621'/>" +
      "<rect x='52' y='35' width='4' height='4' fill='%23E84A5F'/>" +
      "<rect x='0' y='44' width='64' height='2' fill='%233D2621'/>" +
      "<rect x='0' y='46' width='64' height='18' fill='%23D94B57'/>" +
      "<rect x='0' y='48' width='64' height='2' fill='%23EC6D78'/>" +
      "<rect x='0' y='52' width='64' height='2' fill='%23EC6D78'/>" +
      "<rect x='0' y='56' width='64' height='2' fill='%23EC6D78'/>" +
      "<rect x='0' y='60' width='64' height='2' fill='%23EC6D78'/>" +
    "</svg>\")";

  const SVG_STAGE_MEADOW =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' shape-rendering='crispEdges'>" +
      "<rect width='64' height='64' fill='%23F3D86B'/>" +
      "<rect x='0' y='0' width='16' height='14' fill='%2386C64E'/>" +
      "<rect x='16' y='0' width='8' height='8' fill='%2386C64E'/>" +
      "<rect x='0' y='14' width='14' height='2' fill='%23559430'/>" +
      "<rect x='46' y='0' width='18' height='16' fill='%2386C64E'/>" +
      "<rect x='46' y='16' width='18' height='2' fill='%23559430'/>" +
      "<rect x='0' y='48' width='14' height='16' fill='%2386C64E'/>" +
      "<rect x='50' y='50' width='14' height='14' fill='%2386C64E'/>" +
      "<rect x='10' y='24' width='5' height='5' fill='%23E85D75'/>" +
      "<rect x='12' y='26' width='1' height='1' fill='%23FFF3A1'/>" +
      "<rect x='50' y='26' width='5' height='5' fill='%23FFFFFF'/>" +
      "<rect x='52' y='28' width='1' height='1' fill='%23FFD447'/>" +
      "<rect x='16' y='44' width='5' height='5' fill='%23FFFFFF'/>" +
      "<rect x='18' y='46' width='1' height='1' fill='%23FFD447'/>" +
      "<rect x='44' y='42' width='5' height='5' fill='%23E85D75'/>" +
      "<rect x='46' y='44' width='1' height='1' fill='%23FFF3A1'/>" +
      "<rect x='28' y='12' width='4' height='4' fill='%23E7C552'/>" +
      "<rect x='34' y='52' width='4' height='4' fill='%23E7C552'/>" +
    "</svg>\")";

  const SVG_STAGE_ISLAND =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' shape-rendering='crispEdges'>" +
      "<rect width='64' height='64' fill='%237BCBE6'/>" +
      "<rect x='4' y='4' width='6' height='6' fill='%2367B9D6'/>" +
      "<rect x='24' y='8' width='6' height='6' fill='%2367B9D6'/>" +
      "<rect x='48' y='6' width='6' height='6' fill='%2367B9D6'/>" +
      "<rect x='12' y='52' width='6' height='6' fill='%2367B9D6'/>" +
      "<rect x='46' y='54' width='6' height='6' fill='%2367B9D6'/>" +
      "<rect x='6' y='22' width='52' height='30' fill='%23F7DC79'/>" +
      "<rect x='10' y='18' width='44' height='36' fill='%23F7DC79'/>" +
      "<rect x='12' y='22' width='40' height='26' fill='%2386C64E'/>" +
      "<rect x='16' y='20' width='32' height='4' fill='%23B2E26C'/>" +
      "<rect x='10' y='48' width='44' height='2' fill='%23559430'/>" +
      "<rect x='14' y='24' width='6' height='6' fill='%23559430'/>" +
      "<rect x='46' y='26' width='6' height='6' fill='%23559430'/>" +
      "<rect x='44' y='38' width='4' height='4' fill='%23E85D75'/>" +
      "<rect x='45' y='39' width='2' height='2' fill='%23FFF3A1'/>" +
    "</svg>\")";

  const SVG_STAGE_NIGHT_LAMP =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' shape-rendering='crispEdges'>" +
      "<rect width='64' height='64' fill='%23383526'/>" +
      "<rect x='6' y='4' width='52' height='26' fill='%2323283B'/>" +
      "<rect x='6' y='4' width='52' height='2' fill='%231C1614'/>" +
      "<rect x='6' y='28' width='52' height='2' fill='%231C1614'/>" +
      "<rect x='14' y='10' width='2' height='2' fill='%23FFF3A1'/>" +
      "<rect x='44' y='8' width='2' height='2' fill='%23FFD447'/>" +
      "<rect x='30' y='14' width='2' height='2' fill='%23FFFFFF'/>" +
      "<rect x='0' y='32' width='64' height='12' fill='%23785134'/>" +
      "<rect x='0' y='44' width='64' height='2' fill='%231C1614'/>" +
      "<rect x='0' y='46' width='64' height='18' fill='%238A3340'/>" +
      "<rect x='0' y='48' width='64' height='2' fill='%23A1404F'/>" +
      "<rect x='0' y='54' width='64' height='2' fill='%23A1404F'/>" +
      "<rect x='0' y='60' width='64' height='2' fill='%23A1404F'/>" +
      "<rect x='46' y='34' width='14' height='12' fill='%23FFD447' opacity='0.28'/>" +
      "<rect x='51' y='36' width='4' height='6' fill='%23FFF3A1'/>" +
    "</svg>\")";

  /* Lớp hiệu ứng động nhẹ phủ trên sân khấu: mây trôi / sao lấp lánh / đom đóm */
  const SVG_FX_CLOUDS =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='96' height='24' viewBox='0 0 96 24' shape-rendering='crispEdges'>" +
      "<rect x='12' y='6' width='8' height='4' fill='%23FFFFFF'/>" +
      "<rect x='8' y='10' width='20' height='4' fill='%23FFFFFF'/>" +
      "<rect x='8' y='14' width='20' height='2' fill='%23D4ECF7'/>" +
      "<rect x='64' y='2' width='6' height='4' fill='%23FFFFFF'/>" +
      "<rect x='60' y='6' width='16' height='4' fill='%23FFFFFF'/>" +
      "<rect x='60' y='10' width='16' height='2' fill='%23D4ECF7'/>" +
    "</svg>\")";

  const SVG_FX_STARS =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='24' viewBox='0 0 64 24' shape-rendering='crispEdges'>" +
      "<rect x='11' y='4' width='2' height='8' fill='%23FFFFFF'/>" +
      "<rect x='8' y='7' width='8' height='2' fill='%23FFFFFF'/>" +
      "<rect x='11' y='7' width='2' height='2' fill='%23FFD447'/>" +
      "<rect x='43' y='13' width='2' height='6' fill='%23FFFFFF'/>" +
      "<rect x='41' y='15' width='6' height='2' fill='%23FFFFFF'/>" +
      "<rect x='43' y='15' width='2' height='2' fill='%23FFD447'/>" +
    "</svg>\")";

  const SVG_FX_FIREFLY =
    "url(\"data:image/svg+xml;utf8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64' shape-rendering='crispEdges'>" +
      "<rect x='9' y='13' width='4' height='4' fill='%23FFD447' opacity='0.28'/>" +
      "<rect x='10' y='14' width='2' height='2' fill='%23FFF3A1'/>" +
      "<rect x='41' y='25' width='4' height='4' fill='%23FFD447' opacity='0.28'/>" +
      "<rect x='42' y='26' width='2' height='2' fill='%23FFF3A1'/>" +
      "<rect x='23' y='45' width='4' height='4' fill='%23FFD447' opacity='0.28'/>" +
      "<rect x='24' y='46' width='2' height='2' fill='%23FFF3A1'/>" +
      "<rect x='53' y='52' width='4' height='4' fill='%23FFD447' opacity='0.28'/>" +
      "<rect x='54' y='53' width='2' height='2' fill='%23FFF3A1'/>" +
    "</svg>\")";

  /* Khối CSS nằm giữa hai dòng đánh dấu COZY_START và COZY_END chỉ áp dụng khi <html> có class px-cozy */
  function scopeCozyCss(css) {
    return css.replace(/\/\*COZY_START\*\/([\s\S]*?)\/\*COZY_END\*\//g, function (_, block) {
      return block.split('html.px-mode:not(.sekai-active)').join('html.px-mode.px-cozy:not(.sekai-active)');
    });
  }

  function injectPixelStyles() {
    if (document.getElementById('px-engine-styles')) return;
    const style = document.createElement('style');
    style.id = 'px-engine-styles';
    style.textContent = scopeCozyCss(`
      /* === 1. NÚT CHUYỂN CHẾ ĐỘ TRÊN TOP BAR (PHONG CÁCH HUY HIỆU COZY PIXEL) === */
      #pxModeBtn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 36px;
        min-width: 36px;
        max-width: 52vw;
        padding: 0 11px;
        border-radius: 999px;
        border: 2px solid var(--ink, #3D2621);
        background: var(--surface-soft, #FFF2F8);
        color: var(--ink, #3D2621);
        font-family: var(--font-hand, 'Mali', cursive);
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 2px 2px 0px var(--shadow-color, #3D2621);
        white-space: nowrap;
        flex-shrink: 0;
        position: relative;
        z-index: 5;
        transition: transform 0.1s ease, box-shadow 0.1s ease;
      }
      #pxModeBtn:hover { transform: translateY(-1px); }
      #pxModeBtn:active { transform: translate(1.5px, 1.5px); box-shadow: none; }
      #pxModeBtn .px-mb-ico { font-size: 1.05em; line-height: 1; }
      #pxModeBtn .px-mb-txt { overflow: hidden; text-overflow: ellipsis; }

      /* Nút nổi dự phòng: luôn có đường chuyển chế độ dù top bar biến mất */
      #pxModeBtn.px-floating {
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 8px);
        right: 8px;
        z-index: 9500;
      }

      /*COZY_START*/
      html.px-mode:not(.sekai-active) #pxModeBtn {
        border-radius: 6px !important;
        border: 2.5px solid #3D2621 !important;
        background-image: ${SVG_MINT_DIAMOND} !important;
        background-color: #67D5B5 !important;
        color: #FFFFFF !important;
        text-shadow: 1px 1px 0 #3D2621 !important;
        box-shadow: 0 0 0 2px #FFFFFF, 0 3px 0 2px #3D2621 !important;
        font-family: 'VT323', monospace !important;
        font-size: 19px !important;
        letter-spacing: 0.5px;
        padding: 0 11px !important;
      }
      /*COZY_END*/

      /* Màn hình hẹp: chỉ hiện icon để nút không bị tràn khỏi top bar */
      @media (max-width: 430px) {
        #pxModeBtn .px-mb-txt { display: none; }
        #pxModeBtn { padding: 0 8px; }
        html.px-mode:not(.sekai-active) #pxModeBtn { padding: 0 8px !important; }
      }

      /* === 2. LỚP HIỂN THỊ PIXEL TRÊN KHUNG LINH VẬT (#bunnyStage) === */
      #bunnyStage { position: relative; }
      #pxMascotLayer {
        display: none;
        position: absolute;
        inset: 0;
        pointer-events: none;
        align-items: center;
        justify-content: center;
        z-index: 4;
        overflow: hidden;
      }
      html.px-mode:not(.sekai-active) #pxMascotLayer { display: flex; }
      html.px-mode:not(.sekai-active) #bunnySvgHost { opacity: 0 !important; }
      html.px-mode:not(.sekai-active) #bunnySvgHost.px-fallback-visible { opacity: 1 !important; }

      #pxAutoCanvas {
        width: 96%;
        height: 96%;
        position: relative;
        z-index: 1;
        image-rendering: pixelated;
        image-rendering: crisp-edges;
        animation: pxStepHop 0.85s steps(2, end) infinite;
      }
      @keyframes pxStepHop {
        0% { transform: translateY(0px); }
        100% { transform: translateY(-3px); }
      }

      /*COZY_START*/
      /* Lớp hiệu ứng nền động (mây / sao / đom đóm) */
      #pxSceneFx {
        display: none;
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        height: 40%;
        pointer-events: none;
        z-index: 1;
        background-repeat: repeat-x;
        image-rendering: pixelated;
      }
      html.px-mode:not(.sekai-active) #pxSceneFx { display: block; }
      html.px-mode:not(.sekai-active)[data-px-scene="island"] #pxSceneFx,
      html.px-mode:not(.sekai-active)[data-px-scene="meadow"] #pxSceneFx {
        background-image: ${SVG_FX_CLOUDS};
        background-size: 192px 48px;
        animation: pxCloudDrift 48s steps(48, end) infinite;
      }
      html.px-mode:not(.sekai-active)[data-px-scene="crepe"] #pxSceneFx {
        height: 34%;
        background-image: ${SVG_FX_STARS};
        background-size: 128px 48px;
        animation: pxTwinkle 1.4s steps(2, end) infinite alternate;
      }
      @keyframes pxCloudDrift {
        from { background-position-x: 0; }
        to   { background-position-x: -192px; }
      }
      @keyframes pxTwinkle {
        from { opacity: 0.25; }
        to   { opacity: 1; }
      }

      /* 3 Bối cảnh sân khấu Cozy 16-Bit cho #bunnyStage */
      html.px-mode:not(.sekai-active) #bunnyStage {
        border-radius: 8px !important;
        border: 3px solid #3D2621 !important;
        background-image: ${SVG_STAGE_CREPE_SHOP} !important;
        background-size: cover !important;
        background-position: center !important;
        image-rendering: pixelated !important;
        box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.55), 0 0 0 2.5px #FFFFFF, 0 4px 0 2.5px #3D2621 !important;
      }
      html.px-mode:not(.sekai-active)[data-px-scene="meadow"] #bunnyStage {
        background-image: ${SVG_STAGE_MEADOW} !important;
      }
      html.px-mode:not(.sekai-active)[data-px-scene="island"] #bunnyStage {
        background-image: ${SVG_STAGE_ISLAND} !important;
      }
      html.px-mode:not(.sekai-active)[data-theme="electric-tundra"] #bunnyStage,
      html.px-mode:not(.sekai-active) [data-theme="electric-tundra"] #bunnyStage,
      html.px-mode:not(.sekai-active)[data-theme="ink-cream"] #bunnyStage,
      html.px-mode:not(.sekai-active) [data-theme="ink-cream"] #bunnyStage {
        background-image: ${SVG_STAGE_NIGHT_LAMP} !important;
        box-shadow: inset 0 0 0 2px rgba(255, 212, 71, 0.35), 0 0 0 2.5px #FFE47A, 0 4px 0 2.5px #1E130F !important;
      }
      /* Theme tối: đom đóm thay cho mây / sao */
      html.px-mode:not(.sekai-active)[data-theme="electric-tundra"] #pxSceneFx,
      html.px-mode:not(.sekai-active) [data-theme="electric-tundra"] #pxSceneFx,
      html.px-mode:not(.sekai-active)[data-theme="ink-cream"] #pxSceneFx,
      html.px-mode:not(.sekai-active) [data-theme="ink-cream"] #pxSceneFx {
        height: 100%;
        background-image: ${SVG_FX_FIREFLY};
        background-size: 128px 128px;
        background-repeat: repeat;
        animation: pxTwinkle 1.8s steps(2, end) infinite alternate;
      }
      /*COZY_END*/

      .px-tama-svg {
        width: 100%;
        height: 100%;
        shape-rendering: crispEdges;
        image-rendering: pixelated;
      }
      .px-tama-mood-pop {
        position: absolute;
        top: 3px;
        right: 4px;
        padding: 1px 6px;
        border-radius: 4px;
        background: #67D5B5;
        border: 2px solid #3D2621;
        box-shadow: 0 0 0 1.5px #FFFFFF;
        font-family: 'VT323', monospace;
        font-size: 16px;
        font-weight: 700;
        line-height: 1;
        color: #E84A5F;
        text-shadow: 1px 1px 0 #FFFFFF;
        z-index: 6;
        animation: pxMoodBlink 0.75s steps(2, end) infinite;
      }
      @keyframes pxMoodBlink {
        0% { transform: translateY(0); }
        100% { transform: translateY(-2px); }
      }

      html.px-mode:not(.sekai-active) #ghMascotVase {
        filter: drop-shadow(0 0 1.5px #FFFFFF) drop-shadow(0 2px 0 #3D2621) !important;
      }
      html.px-mode:not(.sekai-active) #ghMascotVase canvas,
      html.px-mode:not(.sekai-active) #ghMascotVase .px-flower-svg {
        width: 100%;
        height: 100%;
        image-rendering: pixelated;
        shape-rendering: crispEdges;
      }

      /* ==============================================================
         3. BẢNG MÀU & ĐỒ HỌA 16-BIT COZY "FOOD TRUCK PUP" TOÀN APP
         ============================================================== */
      /* PHẦN A — LUÔN ÁP DỤNG TRONG CHẾ ĐỘ PIXEL: chỉ đổi hình khối & phông chữ, KHÔNG đụng màu theme. */
      html.px-mode:not(.sekai-active) {
        --font-hand: 'Chakra Petch', 'Mali', sans-serif;
        --font-body: 'Chakra Petch', 'Mali', sans-serif;
      }
      html.px-mode:not(.sekai-active).px-full-retro {
        --font-body: 'VT323', monospace;
      }
      html.px-mode:not(.sekai-active) body {
        font-family: var(--font-body) !important;
      }

      /* PHẦN B — KHUNG PIXEL GIỮ NGUYÊN MÀU THEME GỐC (mặc định, tắt khi bật Bảng màu Cozy) */
      html.px-mode:not(.px-cozy):not(.sekai-active) .sketch-card,
      html.px-mode:not(.px-cozy):not(.sekai-active) .mascot-card,
      html.px-mode:not(.px-cozy):not(.sekai-active) .calendar-card,
      html.px-mode:not(.px-cozy):not(.sekai-active) .task-card,
      html.px-mode:not(.px-cozy):not(.sekai-active) .control-strip,
      html.px-mode:not(.px-cozy):not(.sekai-active) #inkdayCountdownBox,
      html.px-mode:not(.px-cozy):not(.sekai-active) #inkdayUtilityTray,
      html.px-mode:not(.px-cozy):not(.sekai-active) .pz-modal,
      html.px-mode:not(.px-cozy):not(.sekai-active) .modal-sheet {
        border-radius: 10px !important;
        border-style: solid !important;
        border-width: 3px !important;
        box-shadow: 0 5px 0 var(--shadow-color, #3D2621) !important;
      }
      html.px-mode:not(.px-cozy):not(.sekai-active) .bottom-dock {
        border-radius: 12px !important;
        border-style: solid !important;
        border-width: 3px !important;
        box-shadow: 0 5px 0 var(--shadow-color, #3D2621) !important;
      }
      html.px-mode:not(.px-cozy):not(.sekai-active) .sketch-btn,
      html.px-mode:not(.px-cozy):not(.sekai-active) .pz-btn,
      html.px-mode:not(.px-cozy):not(.sekai-active) .tidy-adopted-btn,
      html.px-mode:not(.px-cozy):not(.sekai-active) .tidy-toggle-btn,
      html.px-mode:not(.px-cozy):not(.sekai-active) .cd-mini-btn {
        border-radius: 8px !important;
        border-style: solid !important;
        border-width: 2.5px !important;
        box-shadow: 0 3px 0 var(--shadow-color, #3D2621) !important;
        font-family: 'Chakra Petch', 'Mali', sans-serif !important;
        font-weight: 700 !important;
        letter-spacing: 0 !important;
        text-shadow: none !important;
        transition: transform 0.06s steps(2, end), box-shadow 0.06s steps(2, end) !important;
      }
      html.px-mode:not(.px-cozy):not(.sekai-active) .sketch-btn:active,
      html.px-mode:not(.px-cozy):not(.sekai-active) .pz-btn:active,
      html.px-mode:not(.px-cozy):not(.sekai-active) .tidy-adopted-btn:active {
        transform: translateY(3px) !important;
        box-shadow: 0 0 0 var(--shadow-color, #3D2621) !important;
      }
      html.px-mode:not(.px-cozy):not(.sekai-active) .stat-pill,
      html.px-mode:not(.px-cozy):not(.sekai-active) .pz-coin-pill,
      html.px-mode:not(.px-cozy):not(.sekai-active) .badge,
      html.px-mode:not(.px-cozy):not(.sekai-active) .cd-badge,
      html.px-mode:not(.px-cozy):not(.sekai-active) .task-item,
      html.px-mode:not(.px-cozy):not(.sekai-active) .shop-item,
      html.px-mode:not(.px-cozy):not(.sekai-active) .pz-card,
      html.px-mode:not(.px-cozy):not(.sekai-active) .cd-card,
      html.px-mode:not(.px-cozy):not(.sekai-active) .sketch-input,
      html.px-mode:not(.px-cozy):not(.sekai-active) .cal-day,
      html.px-mode:not(.px-cozy):not(.sekai-active) .day-cell,
      html.px-mode:not(.px-cozy):not(.sekai-active) .cal-cell {
        border-radius: 8px !important;
      }
      html.px-mode:not(.px-cozy):not(.sekai-active) .task-check {
        border-radius: 5px !important;
      }

      /* Tiêu đề dùng phông pixel (chỉ đổi phông, màu do theme quyết định) */
      html.px-mode:not(.sekai-active) h1,
      html.px-mode:not(.sekai-active) h2,
      html.px-mode:not(.sekai-active) h3,
      html.px-mode:not(.sekai-active) .brand-title,
      html.px-mode:not(.sekai-active) .modal-title,
      html.px-mode:not(.sekai-active) .pz-title,
      html.px-mode:not(.sekai-active) .cal-month-title,
      html.px-mode:not(.sekai-active) .section-title {
        font-family: 'VT323', monospace !important;
        letter-spacing: 0.6px !important;
        font-size: 1.3em;
        line-height: 1.15;
      }

      /* Nút Pixel, sân khấu linh vật và vài thành phần: chỉ đổi hình khối, màu theo theme */
      html.px-mode:not(.px-cozy):not(.sekai-active) #pxModeBtn {
        border-radius: 6px !important;
        box-shadow: 0 3px 0 var(--shadow-color, #3D2621) !important;
        font-family: 'VT323', monospace !important;
        font-size: 19px !important;
        letter-spacing: 0.5px;
      }
      html.px-mode:not(.px-cozy):not(.sekai-active) #bunnyStage {
        border-radius: 8px !important;
        border: 3px solid var(--ink, #3D2621) !important;
        box-shadow: 0 4px 0 var(--shadow-color, #3D2621) !important;
      }
      html.px-mode:not(.px-cozy):not(.sekai-active) .pz-header,
      html.px-mode:not(.px-cozy):not(.sekai-active) .modal-header {
        border-radius: 8px !important;
      }
      html.px-mode:not(.px-cozy):not(.sekai-active) .mascot-speech,
      html.px-mode:not(.px-cozy):not(.sekai-active) .speech-bubble,
      html.px-mode:not(.px-cozy):not(.sekai-active) .pz-tab,
      html.px-mode:not(.px-cozy):not(.sekai-active) .shop-tab-btn,
      html.px-mode:not(.px-cozy):not(.sekai-active) .xp-track,
      html.px-mode:not(.px-cozy):not(.sekai-active) .pz-bar-track,
      html.px-mode:not(.px-cozy):not(.sekai-active) .energy-track,
      html.px-mode:not(.px-cozy):not(.sekai-active) .theme-dot {
        border-radius: 6px !important;
      }

      /*COZY_START*/
      /* PHẦN C — BẢNG MÀU COZY RIÊNG (chỉ khi bật "Bảng màu Cozy" trong Pixel Studio; đè lên theme) */
      html.px-mode:not(.sekai-active) {
        --px-ink: #3D2621;
        --px-cream: #FFF7E0;
        --px-panel: #FFE47A;
        --px-mint: #67D5B5;
        --px-grass: #86C64E;
        --px-grass-hi: #B2E26C;
        --px-grass-sh: #5E9A32;
        --px-orange: #FF9E44;
        --px-coral: #F25C54;
        --ink: #3D2621 !important;
        --ink-muted: #755342 !important;
        --shadow-color: #3D2621 !important;
      }

      /* Nền Đồng Cỏ Hoa Vàng Nắng ấm */
      html.px-mode:not(.sekai-active) body {
        font-family: var(--font-body) !important;
        background-color: #F3D86B !important;
        background-image: ${SVG_MEADOW_DAY} !important;
        background-size: 64px 64px !important;
        image-rendering: pixelated;
        color: #3D2621 !important;
      }

      /* Theme tối -> Đêm Đèn Lồng Đồng Cỏ + vá tương phản chữ sáng dễ đọc! */
      html.px-mode:not(.sekai-active)[data-theme="electric-tundra"] body,
      html.px-mode:not(.sekai-active) body[data-theme="electric-tundra"],
      html.px-mode:not(.sekai-active)[data-theme="ink-cream"] body,
      html.px-mode:not(.sekai-active) body[data-theme="ink-cream"] {
        background-color: #4A462B !important;
        background-image: ${SVG_MEADOW_NIGHT} !important;
        background-size: 64px 64px !important;
        color: #FFF6E5 !important;
      }
      html.px-mode:not(.sekai-active)[data-theme="electric-tundra"] .top-bar .brand-title,
      html.px-mode:not(.sekai-active) [data-theme="electric-tundra"] .top-bar .brand-title,
      html.px-mode:not(.sekai-active)[data-theme="ink-cream"] .top-bar .brand-title,
      html.px-mode:not(.sekai-active) [data-theme="ink-cream"] .top-bar .brand-title {
        color: #FFF3A1 !important;
        text-shadow: 2px 2px 0 #241612 !important;
      }

      /* Khung thẻ chính: Kem bơ ấm + viền nâu + viền sticker trắng */
      html.px-mode:not(.sekai-active) .sketch-card,
      html.px-mode:not(.sekai-active) .mascot-card,
      html.px-mode:not(.sekai-active) .calendar-card,
      html.px-mode:not(.sekai-active) .task-card,
      html.px-mode:not(.sekai-active) .control-strip,
      html.px-mode:not(.sekai-active) #inkdayCountdownBox,
      html.px-mode:not(.sekai-active) #inkdayUtilityTray,
      html.px-mode:not(.sekai-active) .pz-modal,
      html.px-mode:not(.sekai-active) .modal-sheet {
        border-radius: 10px !important;
        border: 3px solid #3D2621 !important;
        background-color: #FFF7E0 !important;
        background-image: none !important;
        color: #3D2621 !important;
        box-shadow:
          inset 0 3px 0 #FFFFFF,
          inset 0 -3px 0 #EEDBB3,
          0 0 0 2.5px #FFFFFF,
          0 5px 0 2.5px rgba(61, 38, 33, 0.88) !important;
      }

      /* Khung điều khiển & Thẻ Linh Vật: Nền Quả Trám Vàng Mật Ong */
      html.px-mode:not(.sekai-active) .mascot-card,
      html.px-mode:not(.sekai-active) .control-strip {
        background-color: #FFE47A !important;
        background-image: ${SVG_HONEY_DIAMOND} !important;
        background-size: 24px 24px !important;
        box-shadow:
          inset 0 3px 0 #FFF6BF,
          inset 0 -3px 0 #E2AE36,
          0 0 0 2.5px #FFFFFF,
          0 5px 0 2.5px rgba(61, 38, 33, 0.88) !important;
      }

      /* Tiêu đề modal/phố xu: Nền Biển Ngọc Ca-rô (ảnh 3) khi ở chế độ Pixel */
      html.px-mode:not(.sekai-active) .pz-header,
      html.px-mode:not(.sekai-active) .modal-header {
        border-radius: 8px !important;
        background-color: #86D3EC !important;
        background-image: ${SVG_SKY_DIAMOND} !important;
        background-size: 20px 20px !important;
        border-bottom: 2.5px solid #3D2621 !important;
      }

      /* Bong bóng thoại Linh Vật -> Hộp thoại Bạc Hà Mint viền trắng (ảnh 3) */
      html.px-mode:not(.sekai-active) .mascot-speech,
      html.px-mode:not(.sekai-active) .speech-bubble {
        border-radius: 8px !important;
        border: 2.5px solid #3D2621 !important;
        background: #67D5B5 !important;
        color: #1B4236 !important;
        font-weight: 700 !important;
        box-shadow:
          inset 0 3px 0 #A2F0D8,
          inset 0 -3px 0 #46B594,
          0 0 0 2px #FFFFFF !important;
      }

      /* Thanh Đáy Bottom Dock -> Thanh Cam Quýt Chấm Sao (ảnh 2, 3, 4) */
      html.px-mode:not(.sekai-active) .bottom-dock {
        border-radius: 14px !important;
        border: 3px solid #3D2621 !important;
        background-color: #FF9E44 !important;
        background-image: ${SVG_TANGERINE_DOCK} !important;
        background-size: 16px 16px !important;
        box-shadow:
          inset 0 3px 0 #FFC98A,
          inset 0 -3px 0 #D97724,
          0 0 0 3px #FFFFFF,
          0 5px 0 3px rgba(61, 38, 33, 0.9) !important;
      }

      /* Các nút chính -> Nút Cỏ Xanh nổi khối 16-bit (chữ sắc nét, không nhòe dấu tiếng Việt) */
      html.px-mode:not(.sekai-active) .sketch-btn,
      html.px-mode:not(.sekai-active) .pz-btn,
      html.px-mode:not(.sekai-active) .tidy-adopted-btn,
      html.px-mode:not(.sekai-active) .tidy-toggle-btn,
      html.px-mode:not(.sekai-active) .cd-mini-btn {
        border-radius: 8px !important;
        border: 2.5px solid #3D2621 !important;
        background: #86C64E !important;
        color: #FFFFFF !important;
        text-shadow: 1px 1px 0 #3D2621 !important;
        box-shadow:
          inset 0 3px 0 #B5E673,
          inset 0 -3px 0 #5E9A32,
          0 0 0 2px #FFFFFF,
          0 3px 0 2px #3D2621 !important;
        font-family: 'Chakra Petch', 'Mali', sans-serif !important;
        font-weight: 700 !important;
        letter-spacing: 0.15px !important;
        transition: transform 0.06s steps(2, end), box-shadow 0.06s steps(2, end) !important;
      }

      /* Nút có nền sáng / chữ tối (Tiện ích, Phố Xu, Sổ Có Hồn...): bỏ hoàn toàn bóng chữ tối để không dính cục */
      html.px-mode:not(.sekai-active) .px-dark-ink,
      html.px-mode:not(.sekai-active) .px-dark-ink * {
        text-shadow: none !important;
      }

      /* Nút Primary (Thêm Lịch / Xác nhận) -> Đỏ Dâu nổi bật */
      html.px-mode:not(.sekai-active) .sketch-btn.primary,
      html.px-mode:not(.sekai-active) .pz-btn.primary {
        background: #F25C54 !important;
        box-shadow:
          inset 0 3px 0 #FF948C,
          inset 0 -3px 0 #C43730,
          0 0 0 2px #FFFFFF,
          0 3px 0 2px #3D2621 !important;
      }

      html.px-mode:not(.sekai-active) .sketch-btn:active,
      html.px-mode:not(.sekai-active) .pz-btn:active,
      html.px-mode:not(.sekai-active) .tidy-adopted-btn:active {
        transform: translateY(3px) !important;
        box-shadow:
          inset 0 2px 0 rgba(0, 0, 0, 0.12),
          0 0 0 2px #FFFFFF !important;
      }

      /* Huy hiệu Xu & Level trên Top Bar */
      html.px-mode:not(.sekai-active) .stat-pill,
      html.px-mode:not(.sekai-active) .pz-coin-pill,
      html.px-mode:not(.sekai-active) .badge,
      html.px-mode:not(.sekai-active) .cd-badge {
        border-radius: 10px !important;
        border: 2.5px solid #3D2621 !important;
        background-image: ${SVG_HONEY_DIAMOND} !important;
        background-size: 20px 20px !important;
        color: #3D2621 !important;
        font-family: 'VT323', monospace !important;
        font-size: 19px !important;
        font-weight: 700 !important;
        box-shadow: 0 0 0 2px #FFFFFF, 0 3px 0 2px #3D2621 !important;
      }
      html.px-mode:not(.sekai-active) .stat-pill:first-child {
        background-image: ${SVG_MINT_DIAMOND} !important;
      }

      /* Các ô ngày trên Lịch & thẻ công việc */
      html.px-mode:not(.sekai-active) .cal-day,
      html.px-mode:not(.sekai-active) .day-cell,
      html.px-mode:not(.sekai-active) .cal-cell {
        border-radius: 6px !important;
        border: 2px solid #CBB282 !important;
        background: #FFFDF5 !important;
        color: #3D2621 !important;
        box-shadow: inset 0 -2px 0 #EFE0BD !important;
      }
      html.px-mode:not(.sekai-active) .cal-day.today,
      html.px-mode:not(.sekai-active) .day-cell.today,
      html.px-mode:not(.sekai-active) .cal-cell.today {
        border: 2.5px solid #3D2621 !important;
        background: #86C64E !important;
        color: #FFFFFF !important;
        box-shadow: inset 0 2px 0 #B5E673, inset 0 -2px 0 #5E9A32 !important;
      }
      html.px-mode:not(.sekai-active) .cal-day.selected,
      html.px-mode:not(.sekai-active) .day-cell.selected,
      html.px-mode:not(.sekai-active) .cal-cell.selected {
        border: 2.5px solid #3D2621 !important;
        background: #FFE47A !important;
        color: #3D2621 !important;
        box-shadow: inset 0 2px 0 #FFF6BF, 0 0 0 2px #FF9E44 !important;
      }

      html.px-mode:not(.sekai-active) .task-item,
      html.px-mode:not(.sekai-active) .shop-item,
      html.px-mode:not(.sekai-active) .pz-card,
      html.px-mode:not(.sekai-active) .cd-card,
      html.px-mode:not(.sekai-active) .sketch-input {
        border-radius: 8px !important;
        border: 2.2px solid #3D2621 !important;
        background: #FFFDF6 !important;
        color: #3D2621 !important;
        box-shadow: inset 0 -2px 0 #EEDDB8, 0 2px 0 rgba(61, 38, 33, 0.22) !important;
      }

      html.px-mode:not(.sekai-active) .task-check {
        border-radius: 5px !important;
        border: 2.5px solid #3D2621 !important;
      }

      /* Thanh XP / Năng Lượng kiểu thanh đỏ-cam bóng 16-bit */
      html.px-mode:not(.sekai-active) .xp-track,
      html.px-mode:not(.sekai-active) .pz-bar-track,
      html.px-mode:not(.sekai-active) .energy-track {
        border-radius: 5px !important;
        border: 2.5px solid #3D2621 !important;
        background: #5B3D32 !important;
        box-shadow: 0 0 0 1.5px #FFFFFF !important;
      }
      html.px-mode:not(.sekai-active) .xp-bar-fill,
      html.px-mode:not(.sekai-active) .pz-bar-fill,
      html.px-mode:not(.sekai-active) .energy-fill {
        background: #F25C54 !important;
        background-image: linear-gradient(180deg, #FF9990 0%, #FF9990 32%, #F25C54 32%, #F25C54 78%, #C73A32 78%) !important;
      }

      html.px-mode:not(.sekai-active) .theme-dot {
        border-radius: 5px !important;
        border: 2px solid #3D2621 !important;
        box-shadow: 0 0 0 1.5px #FFFFFF !important;
      }

      /* Tiêu đề & chữ Pixel ấm áp đầy đủ dấu tiếng Việt */
      html.px-mode:not(.sekai-active) h1,
      html.px-mode:not(.sekai-active) h2,
      html.px-mode:not(.sekai-active) h3,
      html.px-mode:not(.sekai-active) .brand-title,
      html.px-mode:not(.sekai-active) .modal-title,
      html.px-mode:not(.sekai-active) .pz-title,
      html.px-mode:not(.sekai-active) .cal-month-title,
      html.px-mode:not(.sekai-active) .section-title {
        font-family: 'VT323', monospace !important;
        letter-spacing: 0.6px !important;
        font-size: 1.38em;
        line-height: 1.15;
        color: #3D2621 !important;
      }

      html.px-mode:not(.sekai-active) .pz-tab,
      html.px-mode:not(.sekai-active) .shop-tab-btn {
        border-radius: 7px !important;
        border: 2px solid #3D2621 !important;
        background: #FFF3C4 !important;
        color: #3D2621 !important;
        font-family: 'VT323', 'Chakra Petch', monospace !important;
        font-size: 16px !important;
      }
      html.px-mode:not(.sekai-active) .pz-tab.active,
      html.px-mode:not(.sekai-active) .shop-tab-btn.active {
        background: #86C64E !important;
        color: #FFFFFF !important;
        text-shadow: 1px 1px 0 #3D2621 !important;
      }
      /*COZY_END*/

      html.px-mode:not(.sekai-active).px-full-retro body,
      html.px-mode:not(.sekai-active).px-full-retro p,
      html.px-mode:not(.sekai-active).px-full-retro span,
      html.px-mode:not(.sekai-active).px-full-retro div,
      html.px-mode:not(.sekai-active).px-full-retro input,
      html.px-mode:not(.sekai-active).px-full-retro textarea {
        font-family: 'VT323', monospace !important;
        letter-spacing: 0.35px;
      }
      html.px-mode:not(.sekai-active).px-full-retro .task-title,
      html.px-mode:not(.sekai-active).px-full-retro .speech-bubble,
      html.px-mode:not(.sekai-active).px-full-retro .mascot-speech {
        font-size: 18px !important;
        line-height: 1.25 !important;
      }

      html.px-mode:not(.sekai-active) .pz-wheel-rotator,
      html.px-mode:not(.sekai-active) .pz-wheel-center {
        border-radius: 50% !important;
      }

      /* Hiệu ứng màn hình CRT cổ điển */
      #px-overlay-crt {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 99990;
        display: none;
        background: repeating-linear-gradient(
          0deg,
          rgba(61, 38, 33, 0.045) 0px,
          rgba(61, 38, 33, 0.045) 1px,
          transparent 1px,
          transparent 3px
        );
      }
      html.px-mode:not(.sekai-active).px-crt-on #px-overlay-crt { display: block; }

      /* Bụi ô vuông 16-bit & nhãn phản ứng GOOD!/AWES! khi chạm */
      .px-spark-bit {
        position: fixed;
        width: 7px;
        height: 7px;
        pointer-events: none;
        z-index: 99995;
        border: 1.5px solid #3D2621;
        box-shadow: 0 0 0 1px #FFFFFF;
        animation: pxSparkFly 0.48s steps(5, end) forwards;
      }
      @keyframes pxSparkFly {
        0%   { opacity: 1; transform: translate(0, 0) scale(1); }
        100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.5); }
      }
      .px-pop-tag {
        position: fixed;
        pointer-events: none;
        z-index: 99996;
        padding: 1px 7px;
        border-radius: 5px;
        background: #67D5B5;
        border: 2px solid #3D2621;
        box-shadow: 0 0 0 1.5px #FFFFFF;
        font-family: 'VT323', monospace;
        font-size: 18px;
        font-weight: 700;
        color: #E84A5F;
        text-shadow: 1px 1px 0 #FFFFFF;
        animation: pxTagRise 0.85s steps(6, end) forwards;
      }
      @keyframes pxTagRise {
        0%   { opacity: 1; transform: translate(-50%, 0); }
        100% { opacity: 0; transform: translate(-50%, -34px); }
      }

      /* === 4. MODAL BẢNG ĐIỀU KHIỂN PIXEL STUDIO (#pxStudioModal) === */
      #pxStudioModal {
        position: fixed;
        inset: 0;
        background: rgba(34, 24, 18, 0.62);
        z-index: 10050;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
        color-scheme: light;
      }
      #pxStudioModal.open { display: flex; }
      .px-studio-box {
        width: 100%;
        max-width: 470px;
        max-height: 90vh;
        max-height: 90dvh;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        background-color: #FFE47A;
        background-image: ${SVG_HONEY_DIAMOND};
        background-size: 24px 24px;
        color: #3D2621;
        border: 3px solid #3D2621;
        border-radius: 14px;
        box-shadow: 0 0 0 3px #FFFFFF, 0 6px 0 3px #3D2621;
        padding: 15px;
        font-family: 'Chakra Petch', 'Quicksand', sans-serif;
      }
      .px-studio-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 12px;
        margin: -4px -4px 12px -4px;
        border-radius: 10px;
        border: 2.5px solid #3D2621;
        background-color: #FF9E44;
        background-image: ${SVG_TANGERINE_DOCK};
        background-size: 16px 16px;
        box-shadow: 0 0 0 2px #FFFFFF;
      }
      .px-studio-title {
        margin: 0;
        font-family: 'VT323', monospace !important;
        font-size: 26px !important;
        line-height: 1;
        letter-spacing: 0.6px;
        color: #FFFFFF !important;
        text-shadow: 2px 2px 0 #3D2621, -1px -1px 0 #3D2621;
      }
      .px-studio-close {
        width: 32px;
        height: 32px;
        border-radius: 7px;
        border: 2.5px solid #3D2621;
        background: #F25C54;
        color: #FFFFFF;
        font-weight: 900;
        cursor: pointer;
        box-shadow: inset 0 2px 0 #FF948C, 0 0 0 1.5px #FFFFFF;
      }

      /* Khung xem trước sân khấu + linh vật */
      .px-preview {
        position: relative;
        height: 128px;
        margin-bottom: 12px;
        border-radius: 10px;
        border: 3px solid #3D2621;
        box-shadow: 0 0 0 2.5px #FFFFFF, 0 4px 0 2.5px #3D2621;
        background-color: #F4E7C1;
        background-size: cover;
        background-position: center;
        image-rendering: pixelated;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .px-preview[data-s="none"]   { background-color: var(--surface-soft, #FFF9E6); background-image: none; }
      .px-preview[data-s="crepe"]  { background-image: ${SVG_STAGE_CREPE_SHOP}; }
      .px-preview[data-s="meadow"] { background-image: ${SVG_STAGE_MEADOW}; }
      .px-preview[data-s="island"] { background-image: ${SVG_STAGE_ISLAND}; }
      .px-preview .px-tama-svg {
        width: 116px;
        height: 116px;
        position: relative;
        z-index: 1;
        animation: pxStepHop 0.85s steps(2, end) infinite;
      }
      .px-preview-tag {
        position: absolute;
        left: 6px;
        bottom: 5px;
        z-index: 2;
        padding: 0 6px;
        border-radius: 4px;
        border: 2px solid #3D2621;
        background: #FFE47A;
        color: #3D2621;
        font-family: 'VT323', monospace;
        font-size: 15px;
        line-height: 1.2;
        box-shadow: 0 0 0 1.5px #FFFFFF;
      }

      .px-mode-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 10px;
        margin-bottom: 13px;
      }
      .px-mode-card {
        display: flex;
        align-items: center;
        gap: 11px;
        padding: 10px 11px;
        border-radius: 10px;
        border: 2.5px solid #3D2621;
        background: #FFF9E6;
        color: #3D2621;
        cursor: pointer;
        text-align: left;
        box-shadow: inset 0 -3px 0 #EEDDB8, 0 0 0 2px #FFFFFF, 0 3px 0 2px #3D2621;
        transition: transform 0.08s ease;
      }
      .px-mode-card:hover { transform: translateY(-1px); }
      .px-mode-card.active {
        background: #86C64E;
        color: #FFFFFF;
        box-shadow: inset 0 3px 0 #B5E673, inset 0 -3px 0 #5E9A32, 0 0 0 2.5px #FFFFFF, 0 4px 0 2.5px #3D2621;
      }
      .px-mode-card.active .px-mode-card-title {
        color: #FFFFFF !important;
        text-shadow: 1.5px 1.5px 0 #3D2621;
      }
      .px-mode-card.active .px-mode-card-desc { color: #FFFDE7; }
      .px-mode-thumb {
        width: 58px;
        height: 58px;
        border-radius: 8px;
        border: 2.5px solid #3D2621;
        background: #FFFDF6;
        box-shadow: 0 0 0 1.5px #FFFFFF;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        font-size: 26px;
        overflow: hidden;
      }
      .px-mode-card-title {
        font-family: 'VT323', monospace !important;
        font-size: 21px !important;
        font-weight: 700;
        line-height: 1.1;
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .px-mode-card-desc {
        font-size: 12px;
        color: #6B4C3E;
        line-height: 1.35;
        margin-top: 3px;
      }
      .px-pill-tag {
        font-family: 'Chakra Petch', sans-serif !important;
        font-size: 10px !important;
        font-weight: 700;
        padding: 1px 7px;
        border-radius: 5px;
        border: 1.8px solid #3D2621;
        background: #FFE47A;
        color: #3D2621;
        text-shadow: none !important;
      }
      .px-opt-panel {
        background: #FFF9E6;
        border-radius: 10px;
        border: 2.5px solid #3D2621;
        box-shadow: 0 0 0 2px #FFFFFF;
        padding: 11px;
        margin-bottom: 10px;
      }
      .px-opt-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 0;
        border-bottom: 2px dashed rgba(61, 38, 33, 0.2);
        font-size: 13px;
        font-weight: 700;
      }
      .px-opt-row:last-child { border-bottom: none; padding-bottom: 0; }
      .px-switch {
        min-width: 60px;
        padding: 4px 10px;
        border-radius: 7px;
        border: 2.2px solid #3D2621;
        background: #E6D7C3;
        color: #3D2621;
        font-family: 'VT323', monospace !important;
        font-size: 17px !important;
        font-weight: 700;
        cursor: pointer;
        box-shadow: inset 0 -2px 0 #C9B6A1, 0 0 0 1.5px #FFFFFF;
      }
      .px-switch.on {
        background: #86C64E;
        color: #FFFFFF;
        text-shadow: 1px 1px 0 #3D2621;
        box-shadow: inset 0 2px 0 #B5E673, inset 0 -2px 0 #5E9A32, 0 0 0 1.5px #FFFFFF;
      }
      .px-res-row { display: flex; gap: 6px; margin-top: 6px; }
      .px-res-btn {
        flex: 1;
        padding: 5px 6px;
        border-radius: 7px;
        border: 2px solid #3D2621;
        background: #FFFFFF;
        color: #3D2621;
        font-family: 'VT323', monospace !important;
        font-size: 15.5px !important;
        cursor: pointer;
        box-shadow: 0 2px 0 #3D2621;
      }
      .px-res-btn.active {
        background: #FF9E44;
        color: #FFFFFF;
        text-shadow: 1px 1px 0 #3D2621;
      }
      .px-status-foot {
        font-size: 11.5px;
        font-weight: 700;
        color: #1B4236;
        text-align: center;
        border-radius: 8px;
        background: #67D5B5;
        border: 2.2px solid #3D2621;
        box-shadow: inset 0 2px 0 #A2F0D8, 0 0 0 2px #FFFFFF;
        padding: 7px 9px;
      }

      /* ==============================================================
         5. FIX CHUẨN LỊCH TRÊN ĐIỆN THOẠI (KHỚP THẲNG CỘT THỨ & NGÀY Ở MỌI CHẾ ĐỘ)
         ============================================================== */
      .calendar-card {
        overflow-x: hidden !important;
        box-sizing: border-box !important;
      }
      .px-cal-weekdays-fixed,
      .px-cal-days-fixed {
        display: grid !important;
        grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        column-gap: 3px !important;
        justify-items: stretch !important;
        align-items: stretch !important;
      }
      .px-cal-weekdays-fixed > *,
      .px-cal-days-fixed > * {
        min-width: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        padding-left: 1px !important;
        padding-right: 1px !important;
        text-align: center !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: flex-start !important;
        overflow: hidden !important;
      }
      .px-cal-days-fixed > * > * {
        max-width: 100% !important;
        box-sizing: border-box !important;
      }

      @media (max-width: 540px) {
        .calendar-card {
          padding-left: 10px !important;
          padding-right: 10px !important;
        }
        .px-cal-weekdays-fixed,
        .px-cal-days-fixed {
          column-gap: 2px !important;
          row-gap: 4px !important;
        }
        .px-cal-weekdays-fixed > * {
          font-size: 12px !important;
          padding-top: 2px !important;
          padding-bottom: 4px !important;
        }
        .px-cal-days-fixed > * {
          min-height: 46px !important;
          padding-top: 4px !important;
          padding-bottom: 4px !important;
          gap: 1px !important;
        }
        #inkdayCountdownBox .cd-head {
          flex-wrap: nowrap !important;
          gap: 6px !important;
        }
        #inkdayCountdownBox .cd-title {
          font-size: 12.5px !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          min-width: 0 !important;
          flex: 1 1 auto !important;
        }
        #inkdayCountdownBox .cd-head-actions {
          flex-shrink: 0 !important;
          gap: 4px !important;
        }
        #inkdayCountdownBox .cd-mini-btn {
          white-space: nowrap !important;
          padding: 3px 7px !important;
          font-size: 11px !important;
        }
        html.px-mode:not(.sekai-active) .px-cal-weekdays-fixed > *,
        html.px-mode:not(.sekai-active) .px-cal-days-fixed > * {
          font-size: 14px !important;
        }
        html.px-mode:not(.sekai-active) .pz-tabs { gap: 4px !important; }
        html.px-mode:not(.sekai-active) .pz-tab {
          font-size: 12.5px !important;
          padding: 5px 2px !important;
          line-height: 1.08 !important;
          letter-spacing: 0 !important;
        }
        html.px-mode:not(.sekai-active) .pz-btn {
          font-size: 12.5px !important;
          padding: 6px 7px !important;
        }
        html.px-mode:not(.sekai-active) .bottom-dock .sketch-btn {
          font-size: 12.5px !important;
          padding: 7px 6px !important;
          white-space: nowrap !important;
        }
        html.px-mode:not(.sekai-active) #inkdayUtilityTray.collapsed {
          bottom: calc(84px + env(safe-area-inset-bottom)) !important;
        }
        html.px-mode:not(.sekai-active) #inkdayCountdownBox .cd-title {
          font-size: 15px !important;
        }
      }

      /* Tôn trọng cài đặt "giảm chuyển động" của hệ điều hành / tiết kiệm pin */
      @media (prefers-reduced-motion: reduce) {
        #pxAutoCanvas,
        .px-tama-mood-pop,
        .px-preview .px-tama-svg,
        #pxSceneFx {
          animation: none !important;
        }
      }
    `);
    document.head.appendChild(style);
  }

  /* ==========================================================================
     PHẦN 3: ÂM THANH CHIPTUNE 8-BIT ẤM (BỌC window.playSound AN TOÀN)
     ========================================================================== */
  let chipAudio = null;

  function play8BitSfx(type) {
    if (typeof state !== 'undefined' && state && state.sound === false) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!chipAudio) chipAudio = new AC();
      if (chipAudio.state === 'suspended') chipAudio.resume();
      const now = chipAudio.currentTime;

      const beep = function (freq, start, dur, wave, vol) {
        const osc = chipAudio.createOscillator();
        const gain = chipAudio.createGain();
        osc.type = wave || 'triangle';
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(vol || 0.055, now + start);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(chipAudio.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.01);
      };

      if (type === 'boss') {
        beep(523.25, 0.00, 0.08, 'triangle', 0.075);
        beep(659.25, 0.08, 0.08, 'triangle', 0.075);
        beep(783.99, 0.16, 0.08, 'triangle', 0.075);
        beep(1046.5, 0.24, 0.14, 'square', 0.055);
        beep(783.99, 0.39, 0.08, 'triangle', 0.07);
        beep(1046.5, 0.48, 0.26, 'square', 0.055);
      } else if (type === 'check') {
        beep(987.77, 0.00, 0.07, 'triangle', 0.07);
        beep(1318.51, 0.07, 0.18, 'triangle', 0.07);
      } else if (type === 'switch') {
        beep(523.25, 0.00, 0.05, 'triangle', 0.075);
        beep(659.25, 0.05, 0.05, 'triangle', 0.07);
        beep(987.77, 0.10, 0.12, 'triangle', 0.065);
      } else if (type === 'poke') {
        beep(660, 0.00, 0.05, 'triangle', 0.065);
        beep(990, 0.05, 0.08, 'triangle', 0.065);
      } else {
        beep(760, 0.00, 0.045, 'triangle', 0.05);
      }
    } catch (_) {}
  }

  function install8BitSoundHook() {
    if (typeof window.playSound !== 'function' || window.playSound._pxWrapped) return;
    const origPlaySound = window.playSound;
    window.playSound = function (type) {
      if (isPixelActive() && cfg.sfx8bit && !isSekaiActive()) {
        play8BitSfx(type || 'tap');
        return;
      }
      return origPlaySound.apply(this, arguments);
    };
    window.playSound._pxWrapped = true;
  }

  /* ==========================================================================
     PHẦN 4: HƯỚNG 1 — BỘ ÉP PIXEL TỰ ĐỘNG 100% TỦ ĐỒ
     (Siêu lấy mẫu 4x + màu chủ đạo mỗi ô + tách bảng màu Theme/Cozy + viền sticker trắng)
     ========================================================================== */
  let globalRasterSeq = 0;

  const SUPERSAMPLE = 4;
  const INK_RGB = [61, 38, 33];
  const EXTRA_SNAP_COLORS = [
    '#F3D86B', '#E7C552', '#86C64E', '#559430', '#B2E26C', '#FFE47A', '#FF9E44',
    '#F25C54', '#67D5B5', '#86D3EC', '#F4E7C1', '#EEDBB3', '#D94B57', '#C88B52',
    '#FFB566', '#8A3340', '#FFF7E0', '#EC6D78'
  ];
  let snapColorsCache = null;
  const quantCache = new Map();

  function hexToRgbArr(hex) {
    const h = String(hex).replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  function getSnapColors() {
    if (snapColorsCache) return snapColorsCache;
    const list = [];
    Object.keys(PALETTE).forEach(function (k) {
      if (PALETTE[k]) list.push(hexToRgbArr(PALETTE[k]));
    });
    EXTRA_SNAP_COLORS.forEach(function (h) { list.push(hexToRgbArr(h)); });
    snapColorsCache = list;
    return list;
  }

  function isInkish(r, g, b) {
    return r < 56 && g < 50 && b < 60;
  }

  /* Ép màu về bảng màu Cozy: gần màu nào trong bảng thì dính vào màu đó, còn lại giảm xuống 8 mức/kênh */
  function quantizeToCozy(r, g, b) {
    const key = (r << 16) | (g << 8) | b;
    const hit = quantCache.get(key);
    if (hit) return hit;

    const snap = getSnapColors();
    let best = -1;
    let bestD = 1e9;
    for (let i = 0; i < snap.length; i++) {
      const c = snap[i];
      const dr = r - c[0], dg = g - c[1], db = b - c[2];
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; best = i; }
    }
    let out;
    if (bestD <= 2600) {
      out = snap[best];
    } else {
      const q = function (v) { return Math.max(0, Math.min(255, Math.round(v / 34) * 34)); };
      out = [q(r), q(g), q(b)];
    }
    if (quantCache.size > 4096) quantCache.clear();
    quantCache.set(key, out);
    return out;
  }

  function resolveCssVarsInString(svgStr) {
    const cs = getComputedStyle(document.documentElement);
    return svgStr.replace(/var\(\s*(--[a-zA-Z0-9-_]+)(?:\s*,\s*([^)]+))?\s*\)/g, function (_, varName, fallback) {
      const val = (cs.getPropertyValue(varName) || '').trim();
      return val || (fallback ? fallback.trim() : '#3D2621');
    });
  }

  /* Không bật Cozy: giữ nguyên màu theo theme, chỉ làm tròn nhẹ (8 mức) cho cảm giác pixel */
  function softQuantize(r, g, b) {
    const q = function (v) { return Math.max(0, Math.min(255, Math.round(v / 8) * 8)); };
    return [q(r), q(g), q(b)];
  }

  /* Mỗi ô pixel đích = khối SS×SS điểm ảnh nguồn → chọn màu xuất hiện nhiều nhất (giữ nét viền mảnh) */
  function downsampleDominant(src, bigW, gridW, gridH, SS, cozy) {
    const out = new Uint8ClampedArray(gridW * gridH * 4);
    const total = SS * SS;
    const minCover = Math.max(3, Math.ceil(total * 0.3));
    const inkNeed = Math.max(3, Math.ceil(total * 0.25));

    const keys = new Array(total);
    const cnt = new Array(total);
    const sr = new Array(total);
    const sg = new Array(total);
    const sb = new Array(total);

    for (let cy = 0; cy < gridH; cy++) {
      for (let cx = 0; cx < gridW; cx++) {
        let n = 0;
        let opaque = 0;
        let dark = 0;
        let dR = 0, dG = 0, dB = 0;

        for (let sy = 0; sy < SS; sy++) {
          for (let sx = 0; sx < SS; sx++) {
            const i = (((cy * SS + sy) * bigW) + (cx * SS + sx)) * 4;
            if (src[i + 3] < 110) continue;
            opaque++;
            const r = src[i], g = src[i + 1], b = src[i + 2];
            if (isInkish(r, g, b)) { dark++; dR += r; dG += g; dB += b; }
            const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
            let f = -1;
            for (let k = 0; k < n; k++) { if (keys[k] === key) { f = k; break; } }
            if (f < 0) {
              f = n++;
              keys[f] = key; cnt[f] = 0; sr[f] = 0; sg[f] = 0; sb[f] = 0;
            }
            cnt[f]++; sr[f] += r; sg[f] += g; sb[f] += b;
          }
        }

        if (opaque < minCover) continue;

        let rgb;
        if (dark >= inkNeed) {
          // Viền: bật Cozy -> nâu cà phê cố định; không bật -> giữ màu viền thật của theme/tủ đồ
          rgb = cozy ? INK_RGB : softQuantize(Math.round(dR / dark), Math.round(dG / dark), Math.round(dB / dark));
        } else {
          let bi = 0;
          for (let k = 1; k < n; k++) { if (cnt[k] > cnt[bi]) bi = k; }
          const ar = Math.round(sr[bi] / cnt[bi]);
          const ag = Math.round(sg[bi] / cnt[bi]);
          const ab = Math.round(sb[bi] / cnt[bi]);
          rgb = cozy ? quantizeToCozy(ar, ag, ab) : softQuantize(ar, ag, ab);
        }

        const o = (cy * gridW + cx) * 4;
        out[o] = rgb[0]; out[o + 1] = rgb[1]; out[o + 2] = rgb[2]; out[o + 3] = 255;
      }
    }
    return out;
  }

  function rasterizeSvgToPixelCanvas(sourceSvg, targetCanvas, gridW, gridH, withDieCut, onFallback) {
    if (!sourceSvg || !targetCanvas) return;

    try {
      const bigW = gridW * SUPERSAMPLE;
      const bigH = gridH * SUPERSAMPLE;

      const clone = sourceSvg.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      if (!clone.getAttribute('viewBox')) clone.setAttribute('viewBox', '0 0 100 100');
      clone.setAttribute('width', String(bigW));
      clone.setAttribute('height', String(bigH));

      let serialized = new XMLSerializer().serializeToString(clone);
      serialized = resolveCssVarsInString(serialized);

      const cacheKey = 'v4:' + (cfg.cozy ? 'c' : 't') + ':' + gridW + 'x' + gridH + ':' + (withDieCut ? '1' : '0') + ':' + serialized.length + ':' + serialized.slice(0, 180) + ':' + serialized.slice(-120);
      if (targetCanvas._pxCacheKey === cacheKey) return;
      targetCanvas._pxCacheKey = cacheKey;

      const myToken = ++globalRasterSeq;
      targetCanvas._pxToken = myToken;

      const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(serialized);
      const img = new Image();

      img.onload = function () {
        if (myToken !== targetCanvas._pxToken) return;
        try {
          const big = document.createElement('canvas');
          big.width = bigW;
          big.height = bigH;
          const bctx = big.getContext('2d', { willReadFrequently: true });
          bctx.clearRect(0, 0, bigW, bigH);
          bctx.drawImage(img, 0, 0, bigW, bigH);
          const cells = downsampleDominant(bctx.getImageData(0, 0, bigW, bigH).data, bigW, gridW, gridH, SUPERSAMPLE, !!cfg.cozy);

          const pad = withDieCut ? 1 : 0;
          const outW = gridW + pad * 2;
          const outH = gridH + pad * 2;
          const d = new Uint8ClampedArray(outW * outH * 4);

          for (let y = 0; y < gridH; y++) {
            for (let x = 0; x < gridW; x++) {
              const s = (y * gridW + x) * 4;
              const t = ((y + pad) * outW + (x + pad)) * 4;
              d[t] = cells[s]; d[t + 1] = cells[s + 1]; d[t + 2] = cells[s + 2]; d[t + 3] = cells[s + 3];
            }
          }

          if (withDieCut) {
            const alphaSnap = new Uint8Array(outW * outH);
            for (let p = 0; p < outW * outH; p++) alphaSnap[p] = d[p * 4 + 3];
            for (let y = 0; y < outH; y++) {
              for (let x = 0; x < outW; x++) {
                const idx = y * outW + x;
                if (alphaSnap[idx] > 0) continue;
                const touch =
                  (x > 0 && alphaSnap[idx - 1] > 0) ||
                  (x + 1 < outW && alphaSnap[idx + 1] > 0) ||
                  (y > 0 && alphaSnap[idx - outW] > 0) ||
                  (y + 1 < outH && alphaSnap[idx + outW] > 0);
                if (touch) {
                  const o = idx * 4;
                  d[o] = 255; d[o + 1] = 255; d[o + 2] = 255; d[o + 3] = 255;
                }
              }
            }
          }

          const tiny = document.createElement('canvas');
          tiny.width = outW;
          tiny.height = outH;
          const tctx = tiny.getContext('2d');
          const imgData = tctx.createImageData(outW, outH);
          imgData.data.set(d);

          targetCanvas.width = outW;
          targetCanvas.height = outH;
          const ctx = targetCanvas.getContext('2d');
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, outW, outH);
          ctx.putImageData(imgData, 0, 0);
        } catch (_) {
          targetCanvas._pxCacheKey = '';
          if (onFallback) onFallback();
        }
      };

      img.onerror = function () {
        targetCanvas._pxCacheKey = '';
        if (onFallback) onFallback();
      };
      img.src = dataUrl;
    } catch (_) {
      targetCanvas._pxCacheKey = '';
      if (onFallback) onFallback();
    }
  }

  function renderAutoPixelMascot() {
    if (isSekaiActive()) return;
    const host = document.getElementById('bunnySvgHost');
    const layer = ensureMascotLayer();
    if (!host || !layer) return;

    const svg = host.querySelector('svg');
    if (!svg) return;

    host.classList.remove('px-fallback-visible');
    let canvas = layer.querySelector('#pxAutoCanvas');
    if (!canvas) {
      layer.innerHTML = '<canvas id="pxAutoCanvas"></canvas>';
      canvas = layer.querySelector('#pxAutoCanvas');
    }
    const res = Number(cfg.autoRes) || 48;

    rasterizeSvgToPixelCanvas(svg, canvas, res, res, true, function () {
      host.classList.add('px-fallback-visible');
    });
  }

  /* ==========================================================================
     PHẦN 5: HƯỚNG 2 — KHO SPRITE 16-BIT COZY 24×24 (FOOD TRUCK PUP STYLE)
     ========================================================================== */
  const PALETTE = {
    ".": null,
    "K": "#3D2621",
    "k": "#6B4436",
    "Z": "#B8845A",
    "W": "#FFFFFF",
    "C": "#FFF6E5",
    "S": "#E6D7C3",
    "s": "#C9B6A1",
    "P": "#FFC2D1",
    "p": "#FF8FA8",
    "R": "#E84A5F",
    "r": "#B8293D",
    "Y": "#FFF3A1",
    "G": "#FFD447",
    "g": "#E6A127",
    "O": "#FF9E44",
    "o": "#E07428",
    "H": "#A85626",
    "A": "#E6F7FF",
    "B": "#B6E2FA",
    "b": "#7BBCE6",
    "d": "#4A8BBD",
    "M": "#8CE6CB",
    "m": "#52C7A4",
    "T": "#2E8F75",
    "L": "#B2E26C",
    "l": "#86C64E",
    "F": "#559430",
    "U": "#E6D4FF",
    "V": "#B084F5",
    "v": "#6F47B8",
    "N": "#243154"
  };

  const MASCOT_SPRITES = {
    "bunny": [
      [
        "........................",
        "......KK........KK......",
        ".....KWWK......KWWK.....",
        ".....KWPWK....KWPWK.....",
        ".....KWPWK....KWPWK.....",
        ".....KWPWK....KWPWK.....",
        ".....KWPWK....KWPWK.....",
        ".....KWWCKKKKKKCWWK.....",
        "....KWWWWWWWWWWWWWWK....",
        "...KWWWWWWWWWWWWWWWCK...",
        "...KWWWWWWWWWWWWWWWCK...",
        "...KWWWKWWWWWWWWKWWCK...",
        "...KWWpWWWWWWWWWWpWCK...",
        "...KWWWWWWWkkWWWWWSCK...",
        "....KWWWWWWpWWWWWSSK....",
        "....KKWWWWWWWWWWWWKK....",
        "...KWWKWWCCCCCCWWKWWK...",
        "...KWWKWWWWWWWWWWKWWK...",
        "...KSSKWWWWWWWWWWKSSK...",
        "....KKKCCWWWWWWCCKKK....",
        ".....KKCCSKKKKSCCKK.....",
        "......KKKK....KKKK......",
        ".....ZZZZZZZZZZZZZZ.....",
        "........................"
      ],
      [
        ".....KK..........KK.....",
        "....KWWK........KWWK....",
        "....KWPWK......KWPWK....",
        ".....KWPWK....KWPWK.....",
        ".....KWPWK....KWPWK.....",
        ".....KWPWK....KWPWK.....",
        ".....KWWCKKKKKKCWWK.....",
        "....KWWWWWWWWWWWWWWK....",
        "...KWWWWWWWWWWWWWWWCK...",
        "...KWWWWWWWWWWWWWWWCK...",
        "...KWWWKWWWWWWWWKWWCK...",
        "...KWWpWWWWWWWWWWpWCK...",
        "...KWWWWWWWkkWWWWWSCK...",
        "....KWWWWWWpWWWWWSSK....",
        "...KKKWWWWWWWWWWWWKKK...",
        "..KWWWKWWCCCCCCWWKWWWK..",
        "..KSSWKWWWWWWWWWWKWSSK..",
        "...KK.KWWWWWWWWWWK.KK...",
        "......KCCWWWWWWCCK......",
        ".....KKCCSKKKKSCCKK.....",
        "......KKKK....KKKK......",
        "........................",
        "......ZZZZZZZZZZZZ......",
        "........................"
      ]
    ],
    "shiba": [
      [
        "........................",
        "........................",
        "........................",
        "......KK........KK......",
        ".....KooK......KooK.....",
        "....KOOoK......KoOOK....",
        "....KOoOKKKKKKKKoOOK....",
        "....KOOOOOOOOOOOOOoK....",
        "...KOOOOOOOOOOOOOOOoK...",
        "...KOOOOOOOOOOOOOOOoK...",
        "...KOOOKOOOOOOOOKOOoK...",
        "...KOCCWOOOKKOOOWCCoK...",
        "...KCCWWWWWKKWWWWCCSK...",
        "....KWWWWWWWRWWWWWCSK...",
        "....KKWWWWWWWWWWWWKK....",
        "...KooKWWCCCCCCWWKooK...",
        "...KOOKWWWWWWWWWWKOOK...",
        "...KOOKWWWWWWWWWWKOOK...",
        "...KCCKWWWWWWWWWWKCCK...",
        "....KKKCCWWWWWWCCKKK....",
        ".....KKCCSKKKKSCCKK.....",
        "......KKKK....KKKK......",
        ".....ZZZZZZZZZZZZZZ.....",
        "........................"
      ],
      [
        "........................",
        "........................",
        ".....KK..........KK.....",
        "....KooK........KooK....",
        "...KOOoK........KoOOK...",
        "....KOoOKKKKKKKKoOOK....",
        "....KOOOOOOOOOOOOOoK....",
        "...KOOOOOOOOOOOOOOOoK...",
        "...KOOOOOOOOOOOOOOOoK...",
        "...KOOOKOOOOOOOOKOOoK...",
        "...KOCCWOOOKKOOOWCCoK...",
        "...KCCWWWWWKKWWWWCCSK...",
        "....KWWWWWWWRWWWWWCSK...",
        "....KKWWWWWWWWWWWWKK....",
        "..KoooKWWCCCCCCWWKoooK..",
        "..KOOOKWWWWWWWWWWKOOOK..",
        "..KCCOKWWWWWWWWWWKOCCK..",
        "...KK.KWWWWWWWWWWK.KK...",
        "......KCCWWWWWWCCK......",
        ".....KKCCSKKKKSCCKK.....",
        "......KKKK....KKKK......",
        "........................",
        "......ZZZZZZZZZZZZ......",
        "........................"
      ]
    ],
    "seal": [
      [
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        ".......KKKKKKKKKK.......",
        ".....KKAAABBBBBBBKK.....",
        "....KAABBBBBBBBBBBbK....",
        "...KAAABBBBBBBBBBBbbK...",
        "...KABBBBBBBBBBBBBbbK...",
        "...KBBBKBBBBBBBBKbbbK...",
        "...KBBpBBWWKKWWBBpbbK...",
        "...KBBBBWWKWWKWWBBBBK...",
        "..KKBBBBWWWWWWWWBBBBKK..",
        ".KbbKBBWWWWWWWWWWBBKbbK.",
        ".KbdKBBWWWWWWWWWWBBKdbK.",
        "..KKKBBBWWWWWWWWBBBKKK..",
        "...KBBBBCCWWWWCCBBBBK...",
        "...KbbBBBCCCCCCBBBbbK...",
        "....KbbbBBBBBBBBbbbK....",
        ".....KKddbbbbbbddKK.....",
        ".......KKKKKKKKKK.......",
        ".....ZZZZZZZZZZZZZZ.....",
        "........................"
      ],
      [
        "........................",
        "........................",
        "........................",
        "........................",
        ".......KKKKKKKKKK.......",
        ".....KKAAABBBBBBBKK.....",
        "....KAABBBBBBBBBBBbK....",
        "...KAAABBBBBBBBBBBbbK...",
        "...KABBBBBBBBBBBBBbbK...",
        "...KBBBKBBBBBBBBKbbbK...",
        "...KBBpBBWWKKWWBBpbbK...",
        "..KKBBBBWWKWWKWWBBBBKK..",
        ".KbbKBBBWWWWWWWWBBBKbbK.",
        ".KbdKBBWWWWWWWWWWBBKdbK.",
        "..KKKBBWWWWWWWWWWBBKKK..",
        "...KBBBBWWWWWWWWBBBBK...",
        "...KBBBBCCWWWWCCBBBBK...",
        "....KbbBBCCCCCCBBbbK....",
        ".....KKddbbbbbbddKK.....",
        ".......KKKKKKKKKK.......",
        "...................A....",
        "..................ABA...",
        "......ZZZZZZZZZZZZ......",
        "........................"
      ]
    ],
    "swan": [
      [
        "........................",
        "........................",
        "........KKKKKK..........",
        ".......KWWWWWWK.........",
        "......KWWWKWWWWK........",
        ".....KOOWpWWWWCK........",
        ".....KooK.KWWWCK........",
        "......KK..KWWWCK.....K..",
        "..........KWWWCK....KWK.",
        ".........KWWWWCK...KWWWK",
        ".........KWWWWCKKKKWWWWK",
        "........KWWWWWWWWWWWWCCK",
        ".......KWWWWWCWWWWWWWCCK",
        "......KWWWWWWSSWWWWWSSCK",
        "......KWWWWWWWWWWSSWWSSK",
        ".......KWWWWWWSSSSWWSSK.",
        "........KCCCCCCCCCCCCK..",
        ".........KKKKKKKKKKKK...",
        "....MMM..MMMMMM..MMM....",
        "..MM..MMMM....MMMM..MM..",
        ".....bb..bbbbbb..bb.....",
        "........................",
        "........................",
        "........................"
      ],
      [
        "........................",
        "........KKKKKK..........",
        ".......KWWWWWWK.........",
        "......KWWWKWWWWK........",
        ".....KOOWpWWWWCK....Y...",
        ".....KooK.KWWWCK...K....",
        "......KK..KWWWCK..KWK...",
        "..........KWWWCK.KWWWK..",
        ".........KWWWWCKKWWWWWK.",
        ".........KWWWWWWWWWWWWCK",
        "........KWWWWWCWWWWWWWCK",
        ".......KWWWWWWSSWWWWWSCK",
        "......KWWWWWWWWWWSSWWSSK",
        ".......KWWWWWWSSSSWWSSK.",
        "........KCCCCCCCCCCCCK..",
        ".........KKKKKKKKKKKK...",
        "........................",
        "...MMMM..MMMMMM..MMMM...",
        ".MM....MMMM..MMMM....MM.",
        "....bbbb....bbbb........",
        "........................",
        "........................",
        "........................",
        "........................"
      ]
    ]
  };

  const ACCESSORY_SPRITES = {
    "chef": [
      ".........KKKKKK.........",
      ".......KKWWWWWWKK.......",
      "......KWWWWWWWWWWK......",
      "......KWWCWWWWCWWK......",
      ".......KCCCCCCCCK.......",
      ".......KSSSSSSSSK.......",
      "........KKKKKKKK........",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      ".......KRRKKKKRRK.......",
      "......KRRpRRRRpRRK......",
      ".......KKKKKKKKKK.......",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ],
    "crown": [
      ".........K....K.........",
      "........KGYGGYGK........",
      ".......KGYRGGYRGK.......",
      ".......KGGgGGgGGK.......",
      "........KKKKKKKK........",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "......KRRKKKKKKRRK......",
      ".....KRRrRRRRRRrRRK.....",
      "......KKKKKKKKKKKK......",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ],
    "tarot": [
      "..........GGGG..........",
      ".........GYY..Y.........",
      ".........GG.............",
      "..........GGGG..........",
      "........................",
      "........................",
      ".GGGG..............GGGG.",
      ".GNNG..............GNNG.",
      ".GNYG..............GNGG.",
      ".GNNG..............GNNG.",
      ".GGGG..............GGGG.",
      "........................",
      "........................",
      "........................",
      ".....GNNNNNNNNNNNNG.....",
      "....GNNNNNNGGNNNNNNG....",
      ".....GGGGGGGGGGGGGG.....",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ],
    "witch": [
      "...........KK...........",
      "..........KllK..........",
      ".........KlllFK.........",
      "........KllllFFK........",
      ".......KlRRGRRFFK.......",
      ".....KKllllllllFFKK.....",
      "......KKKKKKKKKKKK......",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "......KllllllllllK......",
      ".......KLLWWWWLLK.......",
      "........KKKKKKKK........",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ],
    "celestial": [
      "....Y......VV......Y....",
      "........KVVMMVVK........",
      ".......KVVVVVVvVK.......",
      "........KKKKKKKK........",
      "..G..................G..",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "......UVVVVVVVVVVU......",
      ".....UVVYVVVVMMVvVU.....",
      "......UUUUUUUUUUUU......",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ],
    "ribbon": [
      "........................",
      "........................",
      "........................",
      "......KKKK....KKKK......",
      ".....KRRRRK..KRRRRK.....",
      ".....KpRRRRKKRRRRpK.....",
      "......KKRRRRRRRRKK......",
      "........KKRrRRKK........",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      ".......KPPKKKKPPK.......",
      "......KpRRRRRRRRpK......",
      ".......KKKKKKKKKK.......",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ],
    "sakura": [
      "........................",
      "...............PP.......",
      "..............PPYP......",
      "...............PP.......",
      "................p.......",
      "........................",
      ".P......................",
      "........................",
      ".....................P..",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      ".....KPPWWWWWWWWPPK.....",
      "....KPPPPpRRRRpPPPPK....",
      ".....KKKKKKKKKKKKKK.....",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ],
    "angel": [
      ".......GGGGGGGGGG.......",
      "......GYggggggggYG......",
      ".......GGGGGGGGGG.......",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      ".KK..................KK.",
      "KWWK................KWWK",
      "KWWCK..............KCWWK",
      ".KSCK..............KCSK.",
      "..KK..................KK",
      ".......GGGGGGGGGG.......",
      ".........GGYYGG.........",
      "..........GGGG..........",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ],
    "glasses": [
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "....KKKKKK....KKKKKK....",
      "...KRRRRRRK..KMMMMMMK...",
      "...KRWRRRRKKKKMWMMMMK...",
      "....KKKKKK....KKKKKK....",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ],
    "dragon": [
      ".....KK..........KK.....",
      "....KGGK........KGGK....",
      ".....KGYK......KYGK.....",
      "......KK........KK......",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      ".MM..................YY.",
      ".Mm..................YG.",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "...MM..MM..MM..MM.......",
      "..MMMM.MMM.MMM.MMMM.....",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ],
    "rose": [
      "........................",
      ".......KK..KK..KK.......",
      "......KRRKGGGGKRRK......",
      ".......KK..KK..KK.......",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      ".....GRRRRRRRRRRRRG.....",
      "....GRRRRGGGGGGGRRRG....",
      ".....GGGGGGGGGGGGGG.....",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................",
      "........................"
    ]
  };

  const FLOWER_SPRITES = {
    "clover": [
      "................",
      "......KKKK......",
      ".....KLLLLK.....",
      "...KKLllllLKK...",
      "..KLLllYYllLLK..",
      "...KKLFFFFLKK...",
      ".....KllllK.....",
      "......KFFK......",
      ".......FF.......",
      ".......FF.......",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAAFFAAK....",
      "...KAAAFFAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "strawberry": [
      "................",
      ".......KK.......",
      "......KWWK......",
      ".....KWYYWK.....",
      "....KKKWWKKK....",
      "...KLLK..KLLK...",
      "..KRRRK..KRRRK..",
      "..KRYrK..KRYrK..",
      "...KrrK..KrrK...",
      "....KK.FF.KK....",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAAFFAAK....",
      "...KAAAFFAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "hydrangea": [
      "................",
      ".....KKKKKK.....",
      "...KKMMUUMMKK...",
      "..KMMUUYYPPMMK..",
      "..KUUMMPPMMPPK..",
      "..KMMUUMMUUMMK..",
      "...KKmmmmmmKK...",
      "....KLLFFLLK....",
      ".....KKFFKK.....",
      ".......FF.......",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAAFFAAK....",
      "...KAAAFFAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "sakura": [
      "................",
      "....KK....KK....",
      "...KPPK..KPPK...",
      "..KPpPPKKPpPPK..",
      "...KPPKHHKPPK...",
      "....KK.HH.KK....",
      "......KHHK......",
      ".......HH.......",
      ".......HH.......",
      ".......HH.......",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAAHHAAK....",
      "...KAAAHHAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "mushroom": [
      "................",
      ".....KKKKKK.....",
      "...KKRRRRRRKK...",
      "..KRRWRRRRWRrK..",
      "..KRRRRWWRRRrK..",
      "..KRRRRRRRRrrK..",
      "...KKKKKKKKKK...",
      ".....KCCCCK.....",
      ".....KCCSSK.....",
      ".....KCCSSK.....",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAACCAAK....",
      "...KAAACCAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "moonflower": [
      "................",
      "......GGGG......",
      "....GGWWWWGG....",
      "...GWWGGGGWWG...",
      "..GWWGYYYYGWWG..",
      "...GWWGGGGWWG...",
      "....GGWWWWGG....",
      ".....GTTTTG.....",
      ".......TT.......",
      ".......TT.......",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAATTAAK....",
      "...KAAATTAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "sunflower": [
      "................",
      ".....GGGGGG.....",
      "...GGOYYYYOGG...",
      "..GOYKKKKKKYOG..",
      "..GYKKHKKHKKYG..",
      "..GOYKKKKKKYOG..",
      "...GGOYYYYOGG...",
      ".....GGFFGG.....",
      "....KLLFFLLK....",
      ".......FF.......",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAAFFAAK....",
      "...KAAAFFAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "tulip": [
      "................",
      "....KK.KK.KK....",
      "...KPPKPPKPPK...",
      "...KPpRRRRpPK...",
      "...KPPPppPPPK...",
      "....KPPPPPPK....",
      ".....KKFFKK.....",
      "....KLLFFLLK....",
      ".....KKFFKK.....",
      ".......FF.......",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAAFFAAK....",
      "...KAAAFFAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "lavender": [
      "................",
      ".......VV.......",
      "......UVVU......",
      ".....UVVVVU.....",
      "....KVVUUVVK....",
      ".....UVVVVU.....",
      "....KVVUUVVK....",
      ".....KTTTTK.....",
      "......KTTK......",
      ".......TT.......",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAATTAAK....",
      "...KAAATTAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "lotus": [
      "................",
      ".......KK.......",
      "......KPPK......",
      "...KKKPpRPKKK...",
      "..KPPPRYYRPPPK..",
      "..KWWPPPPPWWWK..",
      "...KKPPPPPPKK...",
      "..KKLLFFFFLLKK..",
      "....KKKKKKKK....",
      ".......FF.......",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAAFFAAK....",
      "...KAAAFFAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "velvetrose": [
      "................",
      ".....KKKKKK.....",
      "...KKRRRRRRKK...",
      "..KRRrRRRRrRRK..",
      "..KRRRRrrRRRRK..",
      "...KKrrRRrrKK...",
      "....GKKFFKKG....",
      ".....KFFFFK.....",
      "....Y..FF..Y....",
      ".......FF.......",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAAFFAAK....",
      "...KAAAFFAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ],
    "crystalspider": [
      "....M......M....",
      "..M..M.WW.M..M..",
      "...MWMMWWMMWM...",
      "..MMWWAAAAWWMM..",
      "...MWWMMMMWWM...",
      "....MMAAAAAM....",
      ".....MMTTTM.....",
      "....Y..TT..Y....",
      ".......TT.......",
      ".......TT.......",
      "....KKKKKKKK....",
      "....KCCCCCCK....",
      "....KAATTAAK....",
      "...KAAATTAAAK...",
      "...KACAAAAAbK...",
      "...KACbbbbAbK...",
      "....KbbbbbbK....",
      ".....KKKKKK....."
    ]
  };

  const ACCESSORY_NAMES = {
    chef: '👩‍🍳 Mũ Đầu Bếp Tiệm Bánh Crepe',
    crown: '👑 Vương Miện Hoàng Gia',
    tarot: '🔮 Tiên Tri Tarot Nhũ Vàng',
    witch: '🧙 Mũ Phù Thủy Matcha',
    celestial: '🌌 Vương Miện Tinh Vân',
    ribbon: '🎀 Nơ Lolita Công Chúa',
    sakura: '🌸 Trâm Hoa Anh Đào',
    angel: '😇 Vòng Thiên Thần & Cánh',
    glasses: '🕶️ Kính Siêu Sao 16-Bit',
    dragon: '🐉 Sừng Tiểu Long Vương',
    rose: '🌹 Hồng Nhung Dát Vàng',
    none: '✨ Nguyên bản đáng yêu'
  };

  /* Bảng neo phụ kiện 3 vùng (Đầu / Mắt / Cổ) chính xác từng pixel cho 4 bé! */
  const ACC_ANCHORS = {
    bunny: { headX: 0,  headY: 1,  midX: 0,  midY: 0,  neckX: 0,  neckY: 1  },
    shiba: { headX: 0,  headY: 0,  midX: 0,  midY: -1, neckX: 0,  neckY: 0  },
    seal:  { headX: 0,  headY: 1,  midX: 0,  midY: -1, neckX: 0,  neckY: 0  },
    swan:  { headX: -1, headY: -1, midX: -1, midY: -6, neckX: 0,  neckY: -6 }
  };

  /* Tọa độ mắt (khung 0) của từng bé — khung 1 mọi bé đều nhích lên 1 hàng */
  const EYE_POS = {
    bunny: [[7, 11], [16, 11]],
    shiba: [[7, 10], [16, 10]],
    seal:  [[7, 10], [16, 10]],
    swan:  [[10, 4]]
  };

  /* Đổ bóng viền dưới tự động: màu nào → màu tối hơn một nấc */
  const SHADE_MAP = {
    W: 'C', C: 'S', S: 's', P: 'p', B: 'b', b: 'd', O: 'o', o: 'H',
    Y: 'G', G: 'g', L: 'l', l: 'F', M: 'm', m: 'T', R: 'r', V: 'v', U: 'V', A: 'B'
  };

  const HEART_PATTERN = ['R.R', 'RRR', '.R.'];

  function gridSliceToRects(rows, yStart, yEnd) {
    let out = '';
    const start = Math.max(0, yStart || 0);
    const end = Math.min(rows.length, typeof yEnd === 'number' ? yEnd : rows.length);
    for (let y = start; y < end; y++) {
      const row = rows[y];
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        const col = PALETTE[ch];
        if (!col) { x++; continue; }
        let w = 1;
        while (x + w < row.length && row[x + w] === ch) w++;
        out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="1" fill="' + col + '"/>';
        x += w;
      }
    }
    return out;
  }

  /* --- Bộ dựng lưới ghép (composite grid) có viền đệm 1 ô cho viền sticker --- */
  const SPR = 24;
  const PAD = 1;
  const CW = SPR + PAD * 2;

  function emptyGrid() {
    const g = [];
    for (let y = 0; y < CW; y++) {
      const row = [];
      for (let x = 0; x < CW; x++) row.push('.');
      g.push(row);
    }
    return g;
  }

  function gridPut(g, x, y, ch) {
    const gx = x + PAD;
    const gy = y + PAD;
    if (gx < 0 || gy < 0 || gx >= CW || gy >= CW) return;
    g[gy][gx] = ch;
  }

  function gridGet(g, x, y) {
    const gx = x + PAD;
    const gy = y + PAD;
    if (gx < 0 || gy < 0 || gx >= CW || gy >= CW) return '.';
    return g[gy][gx];
  }

  function stampRows(g, rows, ox, oy, yStart, yEnd) {
    const end = Math.min(rows.length, yEnd);
    for (let y = Math.max(0, yStart); y < end; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (!PALETTE[ch]) continue;
        gridPut(g, x + ox, y + oy, ch);
      }
    }
  }

  function stampIfEmpty(g, pattern, ox, oy) {
    for (let y = 0; y < pattern.length; y++) {
      for (let x = 0; x < pattern[y].length; x++) {
        const ch = pattern[y][x];
        if (ch === '.') continue;
        if (gridGet(g, x + ox, y + oy) === '.') gridPut(g, x + ox, y + oy, ch);
      }
    }
  }

  /* Đổ bóng: ô nào nằm ngay trên rìa viền dưới / khoảng trống sẽ tối đi một nấc */
  function rimShade(g) {
    const h = g.length;
    const w = g[0].length;
    const at = function (x, y) {
      return (x < 0 || y < 0 || x >= w || y >= h) ? '.' : g[y][x];
    };
    const isEdgeInk = function (x, y) {
      return at(x, y) === 'K' && (at(x - 1, y) === '.' || at(x + 1, y) === '.' || at(x, y - 1) === '.' || at(x, y + 1) === '.');
    };
    const out = g.map(function (r) { return r.slice(); });
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const shade = SHADE_MAP[g[y][x]];
        if (!shade) continue;
        const below = at(x, y + 1);
        if (below === '.' || isEdgeInk(x, y + 1)) out[y][x] = shade;
      }
    }
    return out;
  }

  function shadeRows(rows) {
    const g = rows.map(function (r) { return r.split(''); });
    return rimShade(g).map(function (r) { return r.join(''); });
  }

  /* Viền sticker trắng cắt khối quanh toàn bộ nhân vật */
  function addStickerOutline(g) {
    const h = g.length;
    const w = g[0].length;
    const snap = g.map(function (r) { return r.slice(); });
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (snap[y][x] !== '.') continue;
        const touch =
          (x > 0 && snap[y][x - 1] !== '.') ||
          (x + 1 < w && snap[y][x + 1] !== '.') ||
          (y > 0 && snap[y - 1][x] !== '.') ||
          (y + 1 < h && snap[y + 1][x] !== '.');
        if (touch) g[y][x] = 'W';
      }
    }
  }

  function isFillCell(ch) {
    return ch !== '.' && ch !== 'K' && !!PALETTE[ch];
  }

  function facePut(g, x, y, ch) {
    if (!isFillCell(gridGet(g, x, y))) return;
    gridPut(g, x, y, ch);
  }

  /* Biểu cảm: vui (mắt ^ ^ + má hồng), buồn ngủ (mắt híp), dỗi (lông mày chau), chớp mắt */
  function drawFace(g, key, fi, mood, blinking) {
    const eyes = EYE_POS[key] || EYE_POS.bunny;
    const dy = fi === 1 ? -1 : 0;
    eyes.forEach(function (e, i) {
      const ex = e[0];
      const ey = e[1] + dy;
      const left = (i === 0);
      if (mood === 'happy') {
        facePut(g, ex - 1, ey + 1, 'K');
        facePut(g, ex + 1, ey + 1, 'K');
        facePut(g, ex + (left ? -2 : 2), ey + 1, 'p');
      } else if (mood === 'tired') {
        facePut(g, ex - 1, ey, 'K');
        facePut(g, ex + 1, ey, 'K');
      } else if (mood === 'sulk') {
        facePut(g, left ? ex - 1 : ex + 1, ey - 2, 'K');
        facePut(g, ex, ey - 1, 'K');
        facePut(g, left ? ex + 1 : ex - 1, ey - 1, 'K');
      } else if (blinking) {
        facePut(g, left ? ex - 1 : ex + 1, ey, 'K');
      }
    });
  }

  function normalizeMood(m) {
    const s = String(m || '').toLowerCase();
    if (/(happy|joy|cheer|love|excite|yay|good|proud|celebr|vui)/.test(s)) return 'happy';
    if (/(sulk|angry|mad|grump|sad|cry|upset|pout|dỗi)/.test(s)) return 'sulk';
    if (/(tired|sleep|lazy|yawn|zz|ngủ)/.test(s)) return 'tired';
    return 'normal';
  }

  function resolvePixelAccessoryKey() {
    if (cfg.accPin === 'chef') return 'chef';
    if (cfg.accPin === 'angel') return 'angel';
    if (typeof state === 'undefined' || !state) return cfg.shibaMode ? 'chef' : 'none';
    const m = state.activeMascot || 'bunny';
    const rawId = String(
      m === 'swan' ? (state.swanEquipped || '')
      : m === 'seal' ? (state.sealEquipped || '')
      : (state.equippedAccessory || '')
    ).toLowerCase();

    if (!rawId || rawId === 'none' || rawId.endsWith('-none')) {
      return cfg.shibaMode ? 'chef' : 'none';
    }
    if (/(chef|cook|bake|crepe|cafe)/.test(rawId)) return 'chef';
    if (/(tarot|oracle|moon|mystic|wizard)/.test(rawId)) return 'tarot';
    if (/(witch|matcha|hat|mage|beret)/.test(rawId)) return 'witch';
    if (/(empress|emperor|royal|queen|king|crown|tiara|vip)/.test(rawId)) return 'crown';
    if (/(celestial|galaxy|star|constellation|nebula|cosmic)/.test(rawId)) return 'celestial';
    if (/(sakura|cherry|blossom|kimono|shrine|flower)/.test(rawId)) return 'sakura';
    if (/(angel|seraph|eclipse|wing|halo)/.test(rawId)) return 'angel';
    if (/(idol|glass|shade|cool|sunglass|cyber|neon)/.test(rawId)) return 'glasses';
    if (/(dragon|ocean|sea|wave)/.test(rawId)) return 'dragon';
    if (/(rose|gilded|red|velvet)/.test(rawId)) return 'rose';
    return 'ribbon';
  }

  let tamaFrame = 0;
  let tamaBlink = false;
  let tamaMood = 'normal';
  let tamaTimerId = null;
  let tamaBlinkCounter = 0;

  function buildTamagotchiSvg(mascotKey, frameIdx, accKey, isBlinking, mood) {
    let useKey = cfg.shibaMode ? 'shiba' : mascotKey;
    if (!MASCOT_SPRITES[useKey]) useKey = 'bunny';
    const frames = MASCOT_SPRITES[useKey];
    const fi = frameIdx % frames.length;
    const baseRows = frames[fi];
    const moodKey = mood || 'normal';

    // 1) Dựng thân + đổ bóng viền dưới
    const base = emptyGrid();
    stampRows(base, baseRows, 0, 0, 0, baseRows.length);
    const g = rimShade(base);

    // 2) Biểu cảm / chớp mắt
    drawFace(g, useKey, fi, moodKey, isBlinking);

    // 3) Ghép phụ kiện theo 3 vùng neo (Đầu / Mắt-Cánh / Cổ) để luôn vừa vặn từng nhân vật!
    if (accKey && accKey !== 'none' && ACCESSORY_SPRITES[accKey]) {
      const grid = ACCESSORY_SPRITES[accKey];
      const anc = ACC_ANCHORS[useKey] || ACC_ANCHORS.bunny;
      const bounceY = fi === 1 ? -1 : 0;

      stampRows(g, grid, anc.headX, anc.headY + bounceY, 0, 9);
      if (!(useKey === 'swan' && accKey === 'glasses')) {
        stampRows(g, grid, anc.midX, anc.midY + bounceY, 9, 14);
      }
      if (useKey !== 'swan') {
        stampRows(g, grid, anc.neckX, anc.neckY + bounceY, 14, 24);
      }
    }

    // 4) Tim bay khi vui
    if (moodKey === 'happy') stampIfEmpty(g, HEART_PATTERN, 20, 2 - fi);

    // 5) Viền sticker trắng bao quanh
    addStickerOutline(g);

    const rows = g.map(function (r) { return r.join(''); });
    return '<svg class="px-tama-svg" viewBox="0 0 ' + CW + ' ' + CW + '" shape-rendering="crispEdges">' +
      gridSliceToRects(rows, 0, CW) + '</svg>';
  }

  function renderTamagotchiMascot() {
    if (isSekaiActive()) return;
    const host = document.getElementById('bunnySvgHost');
    const layer = ensureMascotLayer();
    if (!layer) return;
    if (host) host.classList.remove('px-fallback-visible');

    const mascotKey = (typeof state !== 'undefined' && state && state.activeMascot) || 'bunny';
    const accKey = resolvePixelAccessoryKey();
    const moodTag = tamaMood === 'happy' ? 'GOOD!' : (tamaMood === 'sulk' ? '💢' : (tamaMood === 'tired' ? 'zZ' : ''));

    layer.innerHTML =
      (moodTag ? '<span class="px-tama-mood-pop">' + moodTag + '</span>' : '') +
      buildTamagotchiSvg(mascotKey, tamaFrame, accKey, tamaBlink, tamaMood);
  }

  function startTamagotchiLoop() {
    stopTamagotchiLoop();
    if (cfg.mode !== 'tamagotchi') return;
    tamaTimerId = setInterval(function () {
      if (cfg.mode !== 'tamagotchi') { stopTamagotchiLoop(); return; }
      if (document.hidden || isSekaiActive()) return;
      const stModal = document.getElementById('pxStudioModal');
      if (stModal && stModal.classList.contains('open')) return;

      tamaFrame = (tamaFrame + 1) % 2;
      tamaBlinkCounter++;
      tamaBlink = (tamaBlinkCounter % 6 === 0);
      renderTamagotchiMascot();
    }, 620);
  }

  function stopTamagotchiLoop() {
    if (tamaTimerId) { clearInterval(tamaTimerId); tamaTimerId = null; }
  }

  let isSyncingVase = false;
  function syncPixelFlowerVase() {
    if (isSyncingVase) return;
    const vase = document.getElementById('ghMascotVase');
    if (!vase) return;

    const fid = (function () {
      try { return localStorage.getItem(DISPLAY_FLOWER_KEY) || ''; } catch (_) { return ''; }
    })();

    const origSvg = vase.querySelector('svg:not(.px-flower-svg)');
    const existingPx = vase.querySelector('.px-vase-overlay');

    if (!isPixelActive() || isSekaiActive()) {
      if (existingPx) existingPx.remove();
      if (origSvg) origSvg.style.display = '';
      return;
    }

    isSyncingVase = true;
    try {
      if (cfg.mode === 'tamagotchi' && fid && FLOWER_SPRITES[fid]) {
        if (origSvg) origSvg.style.display = 'none';
        let ov = existingPx;
        if (!ov) {
          ov = document.createElement('div');
          ov.className = 'px-vase-overlay';
          ov.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;';
          vase.appendChild(ov);
        }
        if (ov.getAttribute('data-px-fid') !== fid) {
          ov.setAttribute('data-px-fid', fid);
          ov.innerHTML = '<svg class="px-flower-svg" viewBox="0 0 16 18" shape-rendering="crispEdges">' + gridSliceToRects(shadeRows(FLOWER_SPRITES[fid]), 0, 18) + '</svg>';
        }
      } else if (origSvg) {
        origSvg.style.display = 'none';
        let ov = existingPx;
        if (!ov) {
          ov = document.createElement('div');
          ov.className = 'px-vase-overlay';
          ov.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;';
          vase.appendChild(ov);
        }
        let c = ov.querySelector('canvas.px-vase-canvas');
        if (!c) {
          ov.removeAttribute('data-px-fid');
          ov.innerHTML = '<canvas class="px-vase-canvas" style="width:100%;height:100%;image-rendering:pixelated;"></canvas>';
          c = ov.querySelector('canvas.px-vase-canvas');
        }
        rasterizeSvgToPixelCanvas(origSvg, c, 28, 30, false, function () {
          origSvg.style.display = '';
          ov.remove();
        });
      }
    } finally {
      isSyncingVase = false;
    }
  }

  function ensureMascotLayer() {
    const stage = document.getElementById('bunnyStage');
    if (!stage) return null;

    if (!document.getElementById('pxSceneFx')) {
      const fx = document.createElement('div');
      fx.id = 'pxSceneFx';
      stage.insertBefore(fx, stage.firstChild);
    }

    let layer = document.getElementById('pxMascotLayer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'pxMascotLayer';
      stage.appendChild(layer);
    }
    return layer;
  }

  function refreshMascotVisual() {
    ensureMascotLayer();
    if (cfg.mode === 'auto') {
      stopTamagotchiLoop();
      renderAutoPixelMascot();
    } else if (cfg.mode === 'tamagotchi') {
      renderTamagotchiMascot();
      startTamagotchiLoop();
    } else {
      stopTamagotchiLoop();
      const host = document.getElementById('bunnySvgHost');
      if (host) host.classList.remove('px-fallback-visible');
      const layer = document.getElementById('pxMascotLayer');
      if (layer) layer.innerHTML = '';
    }
    syncPixelFlowerVase();
  }

  /* ==========================================================================
     PHẦN 6: HIỆU ỨNG MÀN HÌNH CRT, BỤI PIXEL VUÔNG & NHÃN PHẢN ỨNG GOOD!
     ========================================================================== */
  function ensureCrtOverlay() {
    if (document.getElementById('px-overlay-crt')) return;
    const el = document.createElement('div');
    el.id = 'px-overlay-crt';
    document.body.appendChild(el);
  }

  function spawnPixelSparks(x, y, count) {
    if (!isPixelActive() || !cfg.sparks || isSekaiActive()) return;
    const n = count || 6;
    const themeColors = (!cfg.cozy && window.InkDayPixelTheme && typeof window.InkDayPixelTheme.sparkColors === 'function')
      ? window.InkDayPixelTheme.sparkColors()
      : null;
    const colors = (themeColors && themeColors.length)
      ? themeColors
      : ['#FFD447', '#86C64E', '#67D5B5', '#FF9E44', '#E84A5F', '#FFFFFF'];
    for (let i = 0; i < n; i++) {
      const bit = document.createElement('span');
      bit.className = 'px-spark-bit';
      const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.5;
      const dist = 18 + Math.random() * 24;
      bit.style.left = (x - 3) + 'px';
      bit.style.top = (y - 3) + 'px';
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty('--dx', Math.round(Math.cos(angle) * dist) + 'px');
      bit.style.setProperty('--dy', Math.round(Math.sin(angle) * dist - 8) + 'px');
      document.body.appendChild(bit);
      setTimeout(function () { if (bit.parentNode) bit.parentNode.removeChild(bit); }, 520);
    }
  }

  const POP_WORDS = ['GOOD!', 'AWES!', 'YAY! ★', 'NICE! ♥'];
  let popIdx = 0;
  function spawnPixelPopTag(x, y, text) {
    if (!isPixelActive() || !cfg.sparks || isSekaiActive()) return;
    const tag = document.createElement('span');
    tag.className = 'px-pop-tag';
    tag.textContent = text || POP_WORDS[popIdx++ % POP_WORDS.length];
    tag.style.left = Math.max(40, Math.min((window.innerWidth || 360) - 40, x)) + 'px';
    tag.style.top = Math.max(40, y - 16) + 'px';
    document.body.appendChild(tag);
    setTimeout(function () { if (tag.parentNode) tag.parentNode.removeChild(tag); }, 880);
  }

  function installClickSparks() {
    if (document.body.dataset.pxSparksBound) return;
    document.body.dataset.pxSparksBound = '1';
    document.addEventListener('pointerdown', function (e) {
      if (!isPixelActive() || !cfg.sparks || isSekaiActive()) return;
      if (e.target && e.target.closest && e.target.closest('button, .cal-day, .day-cell, .cal-cell, .task-item, #bunnyStage, .gh-jar, .px-mode-card')) {
        spawnPixelSparks(e.clientX, e.clientY, 6);
      }
      if (e.target && e.target.closest && e.target.closest('.task-check')) {
        spawnPixelPopTag(e.clientX, e.clientY);
      }
    }, { passive: true });
  }

  /* ==========================================================================
     PHẦN 7: NÚT CHUYỂN CHẾ ĐỘ (TỰ PHỤC HỒI) & BẢNG ĐIỀU KHIỂN PIXEL STUDIO
     ========================================================================== */
  let btnFloatReason = '';      // '' | 'no-bar' | 'hidden'
  let btnHiddenStrikes = 0;
  let btnMeasureArmed = false;
  let ensureRaf = null;

  function setBtnContent(btn, ico, txt, title) {
    const sig = ico + '|' + txt;
    if (btn.getAttribute('data-px-sig') === sig) return;
    btn.setAttribute('data-px-sig', sig);
    btn.innerHTML = '<span class="px-mb-ico">' + ico + '</span><span class="px-mb-txt">' + txt + '</span>';
    btn.title = title;
    btn.setAttribute('aria-label', 'Pixel Studio: ' + txt);
  }

  function updateModeButtonLabel() {
    const btn = document.getElementById('pxModeBtn');
    if (!btn) return;
    if (cfg.mode === 'auto') {
      setBtnContent(btn, '👾', 'Pixel 100%', 'Đang bật Pixel 100% Tủ Đồ (Bấm để đổi chế độ)');
    } else if (cfg.mode === 'tamagotchi') {
      setBtnContent(btn, '🐾', 'Cozy 16-Bit', 'Đang bật Cozy Pixel 16-Bit kiểu Food Truck Pup (Bấm để đổi chế độ)');
    } else {
      setBtnContent(btn, '🕹️', 'Pixel', 'Mở Pixel Studio — Chuyển qua lại Nét vẽ & Đồ họa 16-Bit Cozy');
    }
  }

  function createModeButton() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'pxModeBtn';
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (typeof window.playSound === 'function') window.playSound('tap');
      openPixelStudio();
    });
    return btn;
  }

  function getTopBar() {
    return document.querySelector('.top-bar') ||
           document.querySelector('header.top-bar, .topbar, .app-header, #topBar, #topbar');
  }

  function placeButtonInBar(btn, bar) {
    btn.classList.remove('px-floating');
    btnFloatReason = '';
    const firstBtn = Array.prototype.filter.call(bar.querySelectorAll('button'), function (b) { return b !== btn; })[0];
    if (firstBtn && firstBtn.parentElement && firstBtn.parentElement !== bar) {
      firstBtn.parentElement.prepend(btn);
    } else {
      bar.appendChild(btn);
    }
  }

  function placeButtonFloating(btn, reason) {
    btn.classList.add('px-floating');
    btnFloatReason = reason;
    document.body.appendChild(btn);
  }

  /* Chỉ xét theo chiều ngang (trang cuộn dọc không làm nút bị coi là "ẩn") */
  function isButtonVisibleInBar(btn, bar) {
    const br = bar.getBoundingClientRect();
    if (br.width < 4 || br.height < 4) return true; // Top bar bị ẩn có chủ đích -> không can thiệp
    const r = btn.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    const vw = window.innerWidth || document.documentElement.clientWidth || 360;
    return r.right > 2 && r.left < vw - 2;
  }

  function ensureModeButton(measure) {
    if (!document.body) return;
    let btn = document.getElementById('pxModeBtn');
    const bar = getTopBar();

    if (!btn) {
      btn = createModeButton();
      if (bar) placeButtonInBar(btn, bar);
      else placeButtonFloating(btn, 'no-bar');
      btnHiddenStrikes = 0;
    } else if (btn.classList.contains('px-floating')) {
      if (btnFloatReason === 'no-bar' && bar) {
        placeButtonInBar(btn, bar);
        btnHiddenStrikes = 0;
      }
    } else if (!bar) {
      placeButtonFloating(btn, 'no-bar');
    } else if (!bar.contains(btn)) {
      placeButtonInBar(btn, bar);
      btnHiddenStrikes = 0;
    } else if (measure && btnMeasureArmed) {
      if (!isButtonVisibleInBar(btn, bar)) {
        btnHiddenStrikes++;
        if (btnHiddenStrikes >= 2) placeButtonFloating(btn, 'hidden');
      } else {
        btnHiddenStrikes = 0;
      }
    }

    updateModeButtonLabel();
  }

  function scheduleEnsureButton() {
    if (ensureRaf) return;
    ensureRaf = window.requestAnimationFrame(function () {
      ensureRaf = null;
      ensureModeButton(false);
    });
  }

  function mountModeButton() {
    ensureModeButton(false);
  }

  function installButtonWatchdog() {
    if (window.__INKDAY_PIXEL_BTN_WATCHDOG__) return;
    window.__INKDAY_PIXEL_BTN_WATCHDOG__ = true;

    // Khi app render lại top bar (innerHTML) làm mất nút -> gắn lại ngay
    const obs = new MutationObserver(function () {
      const btn = document.getElementById('pxModeBtn');
      const bar = getTopBar();
      if (!btn) { scheduleEnsureButton(); return; }
      if (btn.classList.contains('px-floating')) {
        if (btnFloatReason === 'no-bar' && bar) scheduleEnsureButton();
        return;
      }
      if (!bar || !bar.contains(btn)) scheduleEnsureButton();
    });
    obs.observe(document.body, { childList: true, subtree: true });

    // Lưới an toàn: kiểm tra định kỳ (chỉ khi tab đang hiển thị)
    setInterval(function () {
      if (!document.hidden) ensureModeButton(true);
    }, 1600);

    const arm = function () { setTimeout(function () { btnMeasureArmed = true; }, 1500); };
    if (document.readyState === 'complete') arm();
    else window.addEventListener('load', function () { arm(); ensureModeButton(false); });
  }

  function buildStudioModalHtml() {
    const mascotKey = (typeof state !== 'undefined' && state && state.activeMascot) || 'bunny';
    const accKey = resolvePixelAccessoryKey();
    const accLabel = ACCESSORY_NAMES[accKey] || ACCESSORY_NAMES.none;
    const tamaPreview = buildTamagotchiSvg(mascotKey, 0, accKey, false, 'normal');

    return (
      '<div class="px-studio-box" role="dialog" aria-label="InkDay Cozy Pixel Studio">' +
        '<div class="px-studio-head">' +
          '<h3 class="px-studio-title">🐾 INKDAY COZY 16-BIT PIXEL</h3>' +
          '<button type="button" class="px-studio-close" id="pxStudioCloseBtn">✕</button>' +
        '</div>' +

        '<div class="px-preview" data-s="' + (cfg.cozy ? cfg.scene : 'none') + '">' +
          tamaPreview +
          '<span class="px-preview-tag">XEM TRƯỚC</span>' +
        '</div>' +

        '<div class="px-mode-grid">' +
          '<button type="button" class="px-mode-card ' + (cfg.mode === 'sketch' ? 'active' : '') + '" data-px-mode="sketch">' +
            '<div class="px-mode-thumb" style="background:#FFF0F6;">✏️</div>' +
            '<div style="flex:1;min-width:0;">' +
              '<div class="px-mode-card-title">1. Nét Vẽ Gốc ' + (cfg.mode === 'sketch' ? '<span class="px-pill-tag">Đang bật</span>' : '') + '</div>' +
              '<div class="px-mode-card-desc">Giao diện sổ tay vẽ tay bo tròn nguyên bản của InkDay.</div>' +
            '</div>' +
          '</button>' +

          '<button type="button" class="px-mode-card ' + (cfg.mode === 'auto' ? 'active' : '') + '" data-px-mode="auto">' +
            '<div class="px-mode-thumb" style="background:#FFE47A;">👾</div>' +
            '<div style="flex:1;min-width:0;">' +
              '<div class="px-mode-card-title">2. Pixel 100% Tủ Đồ ' + (cfg.mode === 'auto' ? '<span class="px-pill-tag">Đang bật</span>' : '') + '</div>' +
              '<div class="px-mode-card-desc"><b>Hướng 1:</b> Biến linh vật &amp; 100% đồ tủ gốc thành pixel sắc nét viền sticker trắng (mặc định giữ nguyên màu theme đang chọn).</div>' +
            '</div>' +
          '</button>' +

          '<button type="button" class="px-mode-card ' + (cfg.mode === 'tamagotchi' ? 'active' : '') + '" data-px-mode="tamagotchi">' +
            '<div class="px-mode-thumb" style="background:#F3D86B;padding:3px;">' + tamaPreview + '</div>' +
            '<div style="flex:1;min-width:0;">' +
              '<div class="px-mode-card-title">3. Cozy Pixel 16-Bit ' + (cfg.mode === 'tamagotchi' ? '<span class="px-pill-tag">Đang bật</span>' : '') + '</div>' +
              '<div class="px-mode-card-desc"><b>Hướng 2:</b> Chuẩn game <i>Food Truck Pup</i> — Sprite 24×24 viền nâu ấm, đổ bóng, biểu cảm &amp; phụ kiện (' + accLabel + ').</div>' +
            '</div>' +
          '</button>' +
        '</div>' +

        '<div class="px-opt-panel">' +
          '<div style="font-family:\'VT323\',monospace;font-size:19px;font-weight:700;margin-bottom:4px;">⚙️ TÙY CHỈNH COZY 16-BIT</div>' +

          '<div class="px-opt-row">' +
            '<span>🎨 Bảng màu &amp; bối cảnh Cozy (đè lên theme)</span>' +
            '<button type="button" class="px-switch ' + (cfg.cozy ? 'on' : '') + '" data-px-opt="cozy">' + (cfg.cozy ? 'BẬT' : 'TẮT') + '</button>' +
          '</div>' +

          (cfg.cozy ? (
            '<div style="padding:6px 0 9px;border-bottom:2px dashed rgba(61,38,33,0.2);">' +
              '<div style="font-size:12.5px;font-weight:700;">🖼️ Bối cảnh sân khấu Linh Vật:</div>' +
              '<div class="px-res-row">' +
                '<button type="button" class="px-res-btn ' + (cfg.scene === 'crepe' ? 'active' : '') + '" data-px-scene="crepe">🍳 Tiệm Crepe</button>' +
                '<button type="button" class="px-res-btn ' + (cfg.scene === 'meadow' ? 'active' : '') + '" data-px-scene="meadow">🌼 Đồng Cỏ</button>' +
                '<button type="button" class="px-res-btn ' + (cfg.scene === 'island' ? 'active' : '') + '" data-px-scene="island">🏝️ Đảo Biển</button>' +
              '</div>' +
            '</div>'
          ) : '') +

          (cfg.mode === 'tamagotchi' ? (
            '<div style="padding:6px 0 9px;border-bottom:2px dashed rgba(61,38,33,0.2);">' +
              '<div style="font-size:12.5px;font-weight:700;">🎩 Phụ kiện Cozy nhanh (Chế độ 3):</div>' +
              '<div class="px-res-row">' +
                '<button type="button" class="px-res-btn ' + (cfg.accPin === 'auto' ? 'active' : '') + '" data-px-acc="auto">✨ Theo Tủ Đồ</button>' +
                '<button type="button" class="px-res-btn ' + (cfg.accPin === 'chef' ? 'active' : '') + '" data-px-acc="chef">👩‍🍳 Mũ Bếp</button>' +
                '<button type="button" class="px-res-btn ' + (cfg.accPin === 'angel' ? 'active' : '') + '" data-px-acc="angel">😇 Vòng Vàng</button>' +
              '</div>' +
            '</div>'
          ) : '') +

          (cfg.mode === 'auto' ? (
            '<div style="padding:6px 0 9px;border-bottom:2px dashed rgba(61,38,33,0.2);">' +
              '<div style="font-size:12.5px;font-weight:700;">🔲 Độ mịn ô Pixel (Hướng 1 — 100% Tủ Đồ):</div>' +
              '<div class="px-res-row">' +
                '<button type="button" class="px-res-btn ' + (cfg.autoRes === 36 ? 'active' : '') + '" data-px-res="36">36px Siêu Retro</button>' +
                '<button type="button" class="px-res-btn ' + (cfg.autoRes === 48 ? 'active' : '') + '" data-px-res="48">48px Cân Bằng</button>' +
                '<button type="button" class="px-res-btn ' + (cfg.autoRes === 60 ? 'active' : '') + '" data-px-res="60">60px Sắc Nét</button>' +
              '</div>' +
            '</div>'
          ) : '') +

          '<div class="px-opt-row">' +
            '<span>🐕 Hóa thân Cún Shiba Đầu Bếp (Chế độ 3)</span>' +
            '<button type="button" class="px-switch ' + (cfg.shibaMode ? 'on' : '') + '" data-px-opt="shibaMode">' + (cfg.shibaMode ? 'BẬT' : 'TẮT') + '</button>' +
          '</div>' +
          '<div class="px-opt-row">' +
            '<span>🔊 Âm thanh Chiptune 8-bit ấm</span>' +
            '<button type="button" class="px-switch ' + (cfg.sfx8bit ? 'on' : '') + '" data-px-opt="sfx8bit">' + (cfg.sfx8bit ? 'BẬT' : 'TẮT') + '</button>' +
          '</div>' +
          '<div class="px-opt-row">' +
            '<span>📺 Sọc màn hình CRT cổ điển</span>' +
            '<button type="button" class="px-switch ' + (cfg.crt ? 'on' : '') + '" data-px-opt="crt">' + (cfg.crt ? 'BẬT' : 'TẮT') + '</button>' +
          '</div>' +
          '<div class="px-opt-row">' +
            '<span>✨ Bụi ô vuông 16-bit &amp; nhãn GOOD!</span>' +
            '<button type="button" class="px-switch ' + (cfg.sparks ? 'on' : '') + '" data-px-opt="sparks">' + (cfg.sparks ? 'BẬT' : 'TẮT') + '</button>' +
          '</div>' +
          '<div class="px-opt-row">' +
            '<span>🔤 Font Full Retro (VT323 toàn tập)</span>' +
            '<button type="button" class="px-switch ' + (cfg.fullRetroFont ? 'on' : '') + '" data-px-opt="fullRetroFont">' + (cfg.fullRetroFont ? 'BẬT' : 'TẮT') + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="px-status-foot">' +
          '💡 Chuyển qua lại bất cứ lúc nào — dữ liệu Lịch, Xu, Tarot &amp; Tủ Đồ luôn giữ nguyên 100%!' +
        '</div>' +
      '</div>'
    );
  }

  function openPixelStudio() {
    let modal = document.getElementById('pxStudioModal');
    let prevScroll = 0;
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pxStudioModal';
      modal.className = 'px-studio-backdrop';
      modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.classList.remove('open');
      });
      document.body.appendChild(modal);
    } else {
      const oldBox = modal.querySelector('.px-studio-box');
      if (oldBox) prevScroll = oldBox.scrollTop;
    }

    if (window.InkDayPixelTheme && typeof window.InkDayPixelTheme.sync === 'function') {
      window.InkDayPixelTheme.sync();
    }

    modal.innerHTML = buildStudioModalHtml();
    modal.classList.add('open');

    const newBox = modal.querySelector('.px-studio-box');
    if (newBox && prevScroll > 0) newBox.scrollTop = prevScroll;

    modal.querySelector('#pxStudioCloseBtn').addEventListener('click', function () {
      modal.classList.remove('open');
    });

    modal.querySelectorAll('[data-px-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextMode = btn.dataset.pxMode;
        setPixelMode(nextMode);
        if (nextMode !== 'sketch' && cfg.sfx8bit) play8BitSfx('switch');
        else if (typeof window.playSound === 'function') window.playSound('check');
        openPixelStudio();
      });
    });

    modal.querySelectorAll('[data-px-scene]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        cfg.scene = btn.dataset.pxScene || 'crepe';
        saveCfg();
        applyPixelClasses();
        if (isPixelActive() && cfg.sfx8bit) play8BitSfx('tap');
        openPixelStudio();
      });
    });

    modal.querySelectorAll('[data-px-acc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        cfg.accPin = btn.dataset.pxAcc || 'auto';
        saveCfg();
        refreshMascotVisual();
        if (isPixelActive() && cfg.sfx8bit) play8BitSfx('tap');
        openPixelStudio();
      });
    });

    modal.querySelectorAll('[data-px-res]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        cfg.autoRes = Number(btn.dataset.pxRes) || 48;
        saveCfg();
        const cv = document.getElementById('pxAutoCanvas');
        if (cv) cv._pxCacheKey = '';
        refreshMascotVisual();
        if (cfg.sfx8bit) play8BitSfx('tap');
        openPixelStudio();
      });
    });

    modal.querySelectorAll('[data-px-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.dataset.pxOpt;
        cfg[key] = !cfg[key];
        saveCfg();
        applyPixelClasses();
        refreshMascotVisual();
        if (isPixelActive() && cfg.sfx8bit) play8BitSfx('tap');
        openPixelStudio();
      });
    });
  }

  /* ==========================================================================
     PHẦN 8: ÁP DỤNG TRẠNG THÁI, HOOK ZERO-LAG & KHỞI CHẠY
     ========================================================================== */
  function applyPixelClasses() {
    const html = document.documentElement;
    html.classList.toggle('px-mode', isPixelActive());
    html.classList.toggle('px-auto', cfg.mode === 'auto');
    html.classList.toggle('px-tama', cfg.mode === 'tamagotchi');
    html.classList.toggle('px-cozy', isPixelActive() && cfg.cozy);
    html.setAttribute('data-px-cozy', cfg.cozy ? '1' : '0');
    html.classList.toggle('px-crt-on', isPixelActive() && cfg.crt);
    html.classList.toggle('px-full-retro', isPixelActive() && cfg.fullRetroFont);
    html.setAttribute('data-px-scene', cfg.scene || 'crepe');
    updateModeButtonLabel();
    if (!cfg.cozy && window.InkDayPixelTheme && typeof window.InkDayPixelTheme.sync === 'function') {
      window.InkDayPixelTheme.sync();
    }
  }

  function setPixelMode(mode) {
    if (['sketch', 'auto', 'tamagotchi'].indexOf(mode) === -1) return;
    cfg.mode = mode;
    saveCfg();
    applyPixelClasses();
    refreshMascotVisual();

    if (typeof showToast === 'function') {
      if (mode === 'auto') showToast('👾 Đã bật Pixel 100% Tủ Đồ!');
      else if (mode === 'tamagotchi') showToast('🐾 Đã bật Cozy Pixel 16-Bit!');
      else showToast('✏️ Đã trở về giao diện Nét Vẽ gốc!');
    }
  }

  let debouncedRefresh = null;
  function scheduleMascotRefresh() {
    if (!isPixelActive() || isSekaiActive()) return;
    clearTimeout(debouncedRefresh);
    debouncedRefresh = setTimeout(refreshMascotVisual, 70);
  }

  let vaseTimer = null;
  function scheduleVaseSync() {
    if (!isPixelActive() || isSekaiActive()) return;
    clearTimeout(vaseTimer);
    vaseTimer = setTimeout(syncPixelFlowerVase, 70);
  }

  function installVaseObserver() {
    const vase = document.getElementById('ghMascotVase');
    if (!vase || vase.dataset.pxObserved) return;
    vase.dataset.pxObserved = '1';
    const isOverlayNode = function (n) {
      return n && n.nodeType === 1 && n.classList && n.classList.contains('px-vase-overlay');
    };
    const vo = new MutationObserver(function (muts) {
      if (!isPixelActive() || isSekaiActive()) return;
      const external = muts.some(function (m) {
        const t = m.target;
        if (t === vase) {
          const nodes = Array.from(m.addedNodes).concat(Array.from(m.removedNodes));
          return nodes.some(function (n) { return n.nodeType === 1 && !isOverlayNode(n); });
        }
        const el = t && t.nodeType === 1 ? t : (t && t.parentElement);
        return !!el && !el.closest('.px-vase-overlay');
      });
      if (external) scheduleVaseSync();
    });
    vo.observe(vase, { childList: true, subtree: true });
  }

  function installMascotHooks() {
    if (typeof window.renderBunnyMascot === 'function' && !window.renderBunnyMascot._pxWrapped) {
      const origRenderMascot = window.renderBunnyMascot;
      window.renderBunnyMascot = function (forcedMood) {
        origRenderMascot.apply(this, arguments);
        tamaMood = normalizeMood(forcedMood);
        scheduleMascotRefresh();
        scheduleEnsureButton();
      };
      window.renderBunnyMascot._pxWrapped = true;
    }

    if (typeof window.renderStatsAndTheme === 'function' && !window.renderStatsAndTheme._pxWrapped) {
      const origStats = window.renderStatsAndTheme;
      window.renderStatsAndTheme = function () {
        origStats.apply(this, arguments);
        if (cfg.mode === 'auto') {
          const cv = document.getElementById('pxAutoCanvas');
          if (cv) cv._pxCacheKey = '';
          scheduleMascotRefresh();
        }
        scheduleEnsureButton();
      };
      window.renderStatsAndTheme._pxWrapped = true;
    }

    const stage = document.getElementById('bunnyStage');
    if (stage && !stage.dataset.pxPokeBound) {
      stage.dataset.pxPokeBound = '1';
      stage.addEventListener('click', function (e) {
        if (!isPixelActive() || isSekaiActive()) return;
        if (cfg.sfx8bit) play8BitSfx('poke');
        spawnPixelSparks(e.clientX, e.clientY, 10);
        spawnPixelPopTag(e.clientX, e.clientY);
        if (cfg.mode === 'tamagotchi') {
          tamaMood = 'happy';
          renderTamagotchiMascot();
          setTimeout(function () {
            tamaMood = 'normal';
            if (cfg.mode === 'tamagotchi') renderTamagotchiMascot();
          }, 2600);
        }
      });
    }

    if (stage && !stage.dataset.pxObserved) {
      stage.dataset.pxObserved = '1';
      const obs = new MutationObserver(function (muts) {
        if (!isPixelActive() || isSyncingVase || isSekaiActive()) return;
        const touchedSource = muts.some(function (m) {
          const el = m.target && m.target.nodeType === 1 ? m.target : (m.target && m.target.parentElement);
          if (!el) return false;
          if (el.closest('#pxMascotLayer, #pxSceneFx, .px-vase-overlay')) return false;
          if (el.id === 'bunnyStage') {
            return Array.from(m.addedNodes).concat(Array.from(m.removedNodes)).some(function (n) {
              return n.nodeType === 1 && n.id !== 'pxMascotLayer' && n.id !== 'pxSceneFx' && !n.classList.contains('px-vase-overlay');
            });
          }
          return true;
        });
        if (touchedSource) scheduleMascotRefresh();
      });
      obs.observe(stage, { childList: true, subtree: true });
    }

    installVaseObserver();
  }

  let isFixingCal = false;
  let calFixRaf = null;
  function fixMobileCalendarGrid() {
    if (isFixingCal) return;
    const card = document.querySelector('.calendar-card');
    if (!card) return;
    isFixingCal = true;
    try {
      const containers = Array.from(card.querySelectorAll('div, ul, section, ol'));

      containers.forEach(function (el) {
        if (el.classList.contains('px-cal-weekdays-fixed') || el.classList.contains('px-cal-days-fixed')) return;
        const kids = Array.from(el.children);

        if (kids.length === 7) {
          const texts = kids.map(function (k) { return (k.textContent || '').trim().toUpperCase(); });
          const weekdayHits = texts.filter(function (t) { return /^(T[2-7]|CN|MON|TUE|WED|THU|FRI|SAT|SUN)$/.test(t); }).length;
          if (weekdayHits >= 6) {
            el.classList.add('px-cal-weekdays-fixed');
            return;
          }
        }

        if (kids.length >= 28 && kids.length <= 42) {
          let dayHits = 0;
          for (let i = 0; i < kids.length; i++) {
            const raw = (kids[i].textContent || '').trim();
            const num = parseInt(raw, 10);
            if (!isNaN(num) && num >= 1 && num <= 31) dayHits++;
          }
          if (dayHits >= 25) {
            el.classList.add('px-cal-days-fixed');
          }
        }
      });
    } finally {
      isFixingCal = false;
    }
  }

  function scheduleCalendarFix() {
    if (calFixRaf) return;
    calFixRaf = window.requestAnimationFrame(function () {
      calFixRaf = null;
      fixMobileCalendarGrid();
    });
  }

  function installCalendarFixHook() {
    fixMobileCalendarGrid();

    if (typeof window.renderAll === 'function' && !window.renderAll._pxCalWrapped) {
      const origRenderAll = window.renderAll;
      window.renderAll = function () {
        origRenderAll.apply(this, arguments);
        scheduleCalendarFix();
        scheduleEnsureButton();
      };
      window.renderAll._pxCalWrapped = true;
    }

    if (typeof window.renderCalendar === 'function' && !window.renderCalendar._pxCalWrapped) {
      const origRenderCal = window.renderCalendar;
      window.renderCalendar = function () {
        origRenderCal.apply(this, arguments);
        scheduleCalendarFix();
      };
      window.renderCalendar._pxCalWrapped = true;
    }

    const card = document.querySelector('.calendar-card');
    if (card && !card.dataset.pxCalObserved) {
      card.dataset.pxCalObserved = '1';
      const calObs = new MutationObserver(function () {
        if (!isFixingCal) scheduleCalendarFix();
      });
      calObs.observe(card, { childList: true, subtree: true });
    }
  }

  function installGlobalSyncListeners() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const m = document.getElementById('pxStudioModal');
        if (m && m.classList.contains('open')) m.classList.remove('open');
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        scheduleEnsureButton();
        if (isPixelActive() && !isSekaiActive()) refreshMascotVisual();
      }
    });

    let prevSekai = isSekaiActive();
    const htmlObs = new MutationObserver(function () {
      const curSekai = isSekaiActive();
      if (curSekai !== prevSekai) {
        prevSekai = curSekai;
        scheduleEnsureButton();
        if (!curSekai && isPixelActive()) {
          refreshMascotVisual();
        } else if (curSekai) {
          syncPixelFlowerVase();
        }
      }
    });
    htmlObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }

  function bootPixelEngine() {
    injectPixelFonts();
    injectPixelStyles();
    ensureCrtOverlay();
    install8BitSoundHook();
    installClickSparks();
    ensureModeButton(false);
    installButtonWatchdog();
    installMascotHooks();
    installCalendarFixHook();
    installGlobalSyncListeners();
    applyPixelClasses();
    refreshMascotVisual();

    // Các lần thử lại: app có thể nạp các hàm render & top bar muộn hơn file này
    [500, 1500, 3500].forEach(function (delay) {
      setTimeout(function () {
        install8BitSoundHook();
        installMascotHooks();
        installCalendarFixHook();
        ensureModeButton(false);
        if (isPixelActive() && !isSekaiActive()) refreshMascotVisual();
      }, delay);
    });
  }

  window.InkDayPixel = {
    version: '2.0-cozy-16bit',
    getMode: function () { return cfg.mode; },
    setMode: setPixelMode,
    openStudio: openPixelStudio,
    mountButton: function () { ensureModeButton(false); },
    refresh: refreshMascotVisual
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPixelEngine);
  } else {
    bootPixelEngine();
  }
})();

/* ============================================================================
   INKDAY PIXEL THEME BRIDGE v1.0 (Tích hợp trực tiếp vào pixel.js)
   Tự lấy mẫu màu thật của theme đang chạy -> xuất biến --pxt-* cho Studio,
   hiệu ứng chạm, viền khối 3D, sân khấu dither & ép pixel theo bội số nguyên.
   Công tắc phụ: thêm class "pxt-flat" vào <html> để tắt viền khối 3D.
   ============================================================================ */
(function () {
  'use strict';

  if (window.__INKDAY_PIXEL_THEME_LOADED__) return;
  window.__INKDAY_PIXEL_THEME_LOADED__ = true;

  var CARD_SELECTORS = ['.sketch-card', '.mascot-card', '.calendar-card', '.task-card', '.control-strip'];
  var ACCENT_SELECTORS = ['.sketch-btn.primary', '.pz-btn.primary', '.sketch-btn', '.pz-btn', '.stat-pill', '.bottom-dock'];
  var WHITE = { r: 255, g: 255, b: 255 };
  var BLACK = { r: 0, g: 0, b: 0 };
  var FALLBACK_INK = { r: 61, g: 38, b: 33 };

  var stats = { sync: 0, fit: 0 };
  var palette = null;
  var lastSig = '';

  /* --- 1. Tiện ích màu --- */
  function clamp255(v) { return Math.max(0, Math.min(255, Math.round(v))); }

  function parseCssColor(input) {
    var s = String(input == null ? '' : input).trim().toLowerCase();
    if (!s || s === 'transparent') return null;
    var m = s.match(/^rgba?\(\s*([\d.]+)(%?)[\s,]+([\d.]+)(%?)[\s,]+([\d.]+)(%?)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/);
    if (m) {
      var ch = function (v, p) { return p ? parseFloat(v) * 2.55 : parseFloat(v); };
      return {
        r: clamp255(ch(m[1], m[2])), g: clamp255(ch(m[3], m[4])), b: clamp255(ch(m[5], m[6])),
        a: m[7] === undefined ? 1 : parseFloat(m[7]) / (m[8] ? 100 : 1)
      };
    }
    m = s.match(/^color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+)(%?))?\s*\)$/);
    if (m) {
      return {
        r: clamp255(parseFloat(m[1]) * 255), g: clamp255(parseFloat(m[2]) * 255), b: clamp255(parseFloat(m[3]) * 255),
        a: m[4] === undefined ? 1 : parseFloat(m[4]) / (m[5] ? 100 : 1)
      };
    }
    m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/);
    if (m) {
      var h = m[1];
      if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
      return {
        r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16),
        a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1
      };
    }
    return null;
  }

  function relLum(c) {
    var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }

  function contrast(a, b) {
    var la = relLum(a), lb = relLum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  function mix(a, b, t) {
    return { r: clamp255(a.r + (b.r - a.r) * t), g: clamp255(a.g + (b.g - a.g) * t), b: clamp255(a.b + (b.b - a.b) * t) };
  }

  function hex(c) {
    var h = function (v) { var s = clamp255(v).toString(16); return s.length < 2 ? '0' + s : s; };
    return '#' + h(c.r) + h(c.g) + h(c.b);
  }

  function rgba(c, a) { return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')'; }

  /* --- 2. Lấy mẫu màu theme & xuất biến --pxt-* --- */
  function readBg(el) {
    if (!el) return null;
    var c = parseCssColor(getComputedStyle(el).backgroundColor);
    return c && c.a > 0.05 ? c : null;
  }

  function firstEl(selectors) {
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      if (el) return el;
    }
    return null;
  }

  function firstBg(selectors) {
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      var c = readBg(el);
      if (c) return c;
    }
    return null;
  }

  function samplePalette() {
    var html = document.documentElement;
    var body = document.body;
    var bg = readBg(body) || readBg(html) || { r: 255, g: 255, b: 255 };

    var cardEl = firstEl(CARD_SELECTORS);
    var card = firstBg(CARD_SELECTORS) || bg;

    var ink = parseCssColor(getComputedStyle(cardEl || body).color) || FALLBACK_INK;
    if (contrast(ink, card) < 3) ink = contrast(BLACK, card) >= contrast(WHITE, card) ? BLACK : WHITE;

    var line = ink;
    if (cardEl) {
      var cs = getComputedStyle(cardEl);
      var bw = parseFloat(cs.borderTopWidth) || 0;
      var bc = parseCssColor(cs.borderTopColor);
      if (bw > 0 && bc && bc.a > 0.05) line = bc;
    }

    var accent = firstBg(ACCENT_SELECTORS);
    if (!accent || contrast(accent, card) < 1.25) accent = mix(card, ink, 0.28);

    var onAccent = contrast(ink, accent) >= contrast(WHITE, accent) ? ink : WHITE;
    if (contrast(onAccent, accent) < 3) onAccent = contrast(BLACK, accent) >= contrast(WHITE, accent) ? BLACK : WHITE;

    var dark = relLum(bg) < 0.2;
    return {
      bg: bg, card: card, ink: ink, line: line, accent: accent, onAccent: onAccent, dark: dark,
      panel2: mix(card, ink, 0.06),
      soft: mix(card, accent, 0.2),
      foot: mix(card, accent, 0.35)
    };
  }

  function publish(p) {
    var sig = [hex(p.bg), hex(p.card), hex(p.ink), hex(p.line), hex(p.accent), hex(p.onAccent), p.dark ? 'd' : 'l'].join('|');
    if (sig === lastSig) return false;
    lastSig = sig;

    var st = document.documentElement.style;
    st.setProperty('--pxt-bg', hex(p.bg));
    st.setProperty('--pxt-card', hex(p.card));
    st.setProperty('--pxt-ink', hex(p.ink));
    st.setProperty('--pxt-line', hex(p.line));
    st.setProperty('--pxt-accent', hex(p.accent));
    st.setProperty('--pxt-on-accent', hex(p.onAccent));
    st.setProperty('--pxt-panel2', hex(p.panel2));
    st.setProperty('--pxt-soft', hex(p.soft));
    st.setProperty('--pxt-foot', hex(p.foot));
    st.setProperty('--pxt-sticker', hex(p.card));
    st.setProperty('--pxt-hair', rgba(p.ink, 0.22));
    st.setProperty('--pxt-hi', p.dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.36)');
    st.setProperty('--pxt-lo', p.dark ? 'rgba(0,0,0,0.38)' : 'rgba(0,0,0,0.12)');

    var scheme = p.dark ? 'dark' : 'light';
    if (document.documentElement.getAttribute('data-pxt-scheme') !== scheme) {
      document.documentElement.setAttribute('data-pxt-scheme', scheme);
    }
    return true;
  }

  var themeObs = null;
  var t1 = null;
  var t2 = null;

  var BTN_CONTRAST_SELECTOR = '.sketch-btn, .pz-btn, .tidy-adopted-btn, .tidy-toggle-btn, .cd-mini-btn, .bottom-dock button, #inkdayUtilityTray button';
  var btnFixRaf = 0;

  function fixButtonTextContrast() {
    if (!document.body) return;
    var html = document.documentElement;
    var isCozy = html.classList.contains('px-mode') &&
                 html.classList.contains('px-cozy') &&
                 !html.classList.contains('sekai-active');
    var btns = document.querySelectorAll(BTN_CONTRAST_SELECTOR);
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      if (!isCozy) {
        if (btn.classList.contains('px-dark-ink')) btn.classList.remove('px-dark-ink');
        if (btn.getAttribute('data-px-shadow-fixed') === '1') {
          btn.style.removeProperty('text-shadow');
          if (btn.getAttribute('data-px-color-fixed') === '1') {
            btn.style.removeProperty('color');
            btn.removeAttribute('data-px-color-fixed');
          }
          btn.removeAttribute('data-px-shadow-fixed');
        }
        continue;
      }
      var cs = getComputedStyle(btn);
      var col = parseCssColor(cs.color);
      var bg = parseCssColor(cs.backgroundColor);
      var isDarkText = col ? (relLum(col) < 0.45) : false;
      var isLightBg = (bg && bg.a > 0.2) ? (relLum(bg) > 0.65) : false;
      if (isDarkText || isLightBg) {
        if (!btn.classList.contains('px-dark-ink')) btn.classList.add('px-dark-ink');
        if (btn.getAttribute('data-px-shadow-fixed') !== '1') {
          btn.style.setProperty('text-shadow', 'none', 'important');
          btn.setAttribute('data-px-shadow-fixed', '1');
        }
        if (isLightBg && !isDarkText && btn.getAttribute('data-px-color-fixed') !== '1') {
          btn.style.setProperty('color', '#3D2621', 'important');
          btn.setAttribute('data-px-color-fixed', '1');
        }
      } else {
        if (btn.classList.contains('px-dark-ink')) btn.classList.remove('px-dark-ink');
        if (btn.getAttribute('data-px-shadow-fixed') === '1') {
          btn.style.removeProperty('text-shadow');
          if (btn.getAttribute('data-px-color-fixed') === '1') {
            btn.style.removeProperty('color');
            btn.removeAttribute('data-px-color-fixed');
          }
          btn.removeAttribute('data-px-shadow-fixed');
        }
      }
    }
  }

  function scheduleBtnFix() {
    if (btnFixRaf) return;
    btnFixRaf = window.requestAnimationFrame(function () {
      btnFixRaf = 0;
      fixButtonTextContrast();
    });
  }

  function syncPalette() {
    if (!document.body) return;
    scheduleBtnFix();
    if (document.documentElement.classList.contains('px-cozy')) return;
    stats.sync++;
    try {
      palette = samplePalette();
      publish(palette);
    } catch (_) {}
    if (themeObs) themeObs.takeRecords();
  }

  function scheduleSync() {
    clearTimeout(t1);
    clearTimeout(t2);
    t1 = setTimeout(syncPalette, 120);
    t2 = setTimeout(syncPalette, 520);
  }

  function getPalette() {
    if (!palette) syncPalette();
    return palette;
  }

  function sparkColors() {
    var p = getPalette();
    if (!p) return null;
    return [
      hex(p.accent), hex(mix(p.accent, WHITE, 0.45)), hex(mix(p.accent, p.ink, 0.3)),
      hex(p.card), hex(mix(p.card, p.accent, 0.5)), hex(p.ink)
    ];
  }

  /* --- 3. Ép pixel nguyên (bội số điểm ảnh thiết bị) --- */
  function pickSize(avail, grid, dpr) {
    if (!(avail > 0) || !(grid > 0)) return 0;
    var raw = (avail * dpr) / grid;
    if (raw < 1) return 0;
    var down = Math.floor(raw);
    var up = down + 1;
    if (up / raw <= 1.05) return (up * grid) / dpr;
    if (down / raw >= 0.8) return (down * grid) / dpr;
    return 0;
  }

  function gridOf(el) {
    if (el.tagName && el.tagName.toLowerCase() === 'canvas') {
      return el.width > 0 && el.width <= 128 ? el.width : 0;
    }
    var vb = (el.getAttribute && el.getAttribute('viewBox')) || '';
    var parts = vb.split(/[\s,]+/);
    var w = parseFloat(parts[2]);
    return w > 0 ? w : 0;
  }

  function availOf(el) {
    var parent = el.parentElement;
    if (!parent) return 0;
    var cs = getComputedStyle(parent);
    var padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    var padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    var avail = Math.min(parent.clientWidth - padX, parent.clientHeight - padY);
    if (parent.id === 'pxMascotLayer') avail *= 0.96;
    if (el.closest && el.closest('.px-preview')) avail = Math.min(avail, 116);
    return avail;
  }

  function fitOne(el) {
    var grid = gridOf(el);
    var size = grid ? pickSize(availOf(el), grid, window.devicePixelRatio || 1) : 0;
    stats.fit++;
    if (size > 0) {
      el.style.width = size + 'px';
      el.style.height = size + 'px';
    } else if (el.style.width || el.style.height) {
      el.style.width = '';
      el.style.height = '';
    }
  }

  function fitAll() {
    var list = document.querySelectorAll(
      '#pxMascotLayer #pxAutoCanvas, #pxMascotLayer .px-tama-svg, ' +
      '#pxStudioModal .px-preview .px-tama-svg, #pxStudioModal .px-mode-thumb .px-tama-svg'
    );
    for (var i = 0; i < list.length; i++) fitOne(list[i]);
  }

  var fitRaf = 0;
  function scheduleFit() {
    if (fitRaf) return;
    fitRaf = window.requestAnimationFrame(function () {
      fitRaf = 0;
      fitAll();
    });
  }

  /* --- 4. CSS theo theme (chỉ áp dụng khi KHÔNG bật Cozy) --- */
  var DITHER_GROUND =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8' shape-rendering='crispEdges'>" +
    "<rect width='4' height='4' fill='black' opacity='0.07'/><rect x='4' y='4' width='4' height='4' fill='black' opacity='0.07'/></svg>\")";

  var PIXEL_SHADOW =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='4' viewBox='0 0 16 4' preserveAspectRatio='none' shape-rendering='crispEdges'>" +
    "<rect x='4' width='8' height='1' fill='black'/><rect x='1' y='1' width='14' height='2' fill='black'/><rect x='4' y='3' width='8' height='1' fill='black'/></svg>\")";

  function buildCss() {
    var PX = 'html.px-mode:not(.px-cozy):not(.sekai-active)';
    var NF = PX + ':not(.pxt-flat)';
    var ST = 'html[data-px-cozy="0"]';
    return [
      /* 1. Hiệu ứng chạm / tâm trạng / bình hoa theo màu theme */
      'html:not(.px-cozy) .px-spark-bit { border-color: var(--pxt-ink, #3D2621) !important; box-shadow: 0 0 0 1px var(--pxt-sticker, #FFFFFF) !important; }',
      'html:not(.px-cozy) .px-pop-tag, html:not(.px-cozy) .px-tama-mood-pop {',
      '  background: var(--pxt-accent, #67D5B5) !important; color: var(--pxt-on-accent, #3D2621) !important; text-shadow: none !important;',
      '  border-color: var(--pxt-ink, #3D2621) !important; box-shadow: 0 0 0 1.5px var(--pxt-sticker, #FFFFFF) !important; }',
      PX + ' #ghMascotVase { filter: drop-shadow(0 0 1.5px var(--pxt-sticker, #FFFFFF)) drop-shadow(0 2px 0 var(--pxt-ink, #3D2621)) !important; }',

      /* 2. Viền khối 3D trong suốt (sáng/tối tự thích nghi, không đổi màu theme) */
      NF + ' .sketch-card, ' + NF + ' .mascot-card, ' + NF + ' .calendar-card, ' + NF + ' .task-card, ' + NF + ' .control-strip,',
      NF + ' #inkdayCountdownBox, ' + NF + ' #inkdayUtilityTray, ' + NF + ' .pz-modal, ' + NF + ' .modal-sheet {',
      '  box-shadow: inset 0 2px 0 var(--pxt-hi, rgba(255,255,255,0.3)), inset 0 -2px 0 var(--pxt-lo, rgba(0,0,0,0.1)), 0 5px 0 var(--shadow-color, #3D2621) !important; }',
      NF + ' .bottom-dock { box-shadow: inset 0 2px 0 var(--pxt-hi, rgba(255,255,255,0.3)), inset 0 -2px 0 var(--pxt-lo, rgba(0,0,0,0.1)), 0 5px 0 var(--shadow-color, #3D2621) !important; }',
      NF + ' .sketch-btn, ' + NF + ' .pz-btn, ' + NF + ' .tidy-adopted-btn, ' + NF + ' .tidy-toggle-btn, ' + NF + ' .cd-mini-btn {',
      '  box-shadow: inset 0 2px 0 var(--pxt-hi, rgba(255,255,255,0.3)), inset 0 -2px 0 var(--pxt-lo, rgba(0,0,0,0.14)), 0 3px 0 var(--shadow-color, #3D2621) !important; }',
      NF + ' .sketch-btn:active, ' + NF + ' .pz-btn:active, ' + NF + ' .tidy-adopted-btn:active {',
      '  box-shadow: inset 0 2px 0 var(--pxt-lo, rgba(0,0,0,0.14)), 0 0 0 var(--shadow-color, #3D2621) !important; }',

      /* 3. Vòng focus kiểu pixel */
      'html.px-mode:not(.px-cozy) :where(button, [role="button"], input, textarea, select, a):focus-visible {',
      '  outline: 3px solid var(--pxt-accent, currentColor); outline-offset: 2px; }',

      /* 4. Sân khấu theo theme: dải đất dither + bóng pixel dưới linh vật (Hướng 1) */
      PX + ' #pxSceneFx { display: block; top: auto; bottom: 0; height: 24%; background-image: ' + DITHER_GROUND + ';',
      '  background-size: 8px 8px; background-repeat: repeat; animation: none; image-rendering: pixelated;',
      '  border-top: 2px solid var(--pxt-hair, rgba(0,0,0,0.2)); }',
      'html.px-mode.px-auto:not(.px-cozy):not(.sekai-active) #pxMascotLayer::before {',
      "  content: ''; position: absolute; left: 22%; right: 22%; bottom: 7%; height: 4%; min-height: 4px; pointer-events: none; z-index: 0;",
      '  background-image: ' + PIXEL_SHADOW + '; background-size: 100% 100%; image-rendering: pixelated; opacity: 0.16; }',

      /* 5. Pixel Studio theo theme (khi Cozy tắt) */
      ST + ' #pxStudioModal { background: rgba(0, 0, 0, 0.5); }',
      ST + ' .px-studio-box { background-color: var(--pxt-card, #FFF9E6); background-image: none; color: var(--pxt-ink, #3D2621);',
      '  border-color: var(--pxt-line, #3D2621); box-shadow: 0 0 0 3px var(--pxt-sticker, #FFFFFF), 0 6px 0 3px var(--pxt-line, #3D2621); }',
      ST + ' .px-studio-head { background-color: var(--pxt-accent, #FF9E44); background-image: none; border-color: var(--pxt-line, #3D2621); box-shadow: 0 0 0 2px var(--pxt-sticker, #FFFFFF); }',
      ST + ' .px-studio-title { color: var(--pxt-on-accent, #FFFFFF) !important; text-shadow: none !important; }',
      ST + ' .px-studio-close { background: var(--pxt-card, #FFFFFF); color: var(--pxt-ink, #3D2621); border-color: var(--pxt-line, #3D2621); box-shadow: 0 0 0 1.5px var(--pxt-sticker, #FFFFFF); }',
      ST + ' .px-preview { border-color: var(--pxt-line, #3D2621); box-shadow: 0 0 0 2.5px var(--pxt-sticker, #FFFFFF), 0 4px 0 2.5px var(--pxt-line, #3D2621); }',
      ST + ' .px-preview[data-s="none"] { background-color: var(--pxt-bg, #FFF9E6); background-image: none; }',
      ST + ' .px-preview[data-s="none"]::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 26%; pointer-events: none; z-index: 0;',
      '  background-image: ' + DITHER_GROUND + '; background-size: 8px 8px; image-rendering: pixelated; border-top: 2px solid var(--pxt-hair, rgba(0,0,0,0.2)); }',
      ST + ' .px-preview > .px-tama-svg { position: relative; z-index: 1; }',
      ST + ' .px-preview-tag { z-index: 2; background: var(--pxt-card, #FFE47A); color: var(--pxt-ink, #3D2621); border-color: var(--pxt-line, #3D2621); box-shadow: 0 0 0 1.5px var(--pxt-sticker, #FFFFFF); }',
      ST + ' .px-mode-card { background: var(--pxt-card, #FFF9E6); color: var(--pxt-ink, #3D2621); border-color: var(--pxt-line, #3D2621);',
      '  box-shadow: inset 0 -3px 0 var(--pxt-panel2, #EEDDB8), 0 0 0 2px var(--pxt-sticker, #FFFFFF), 0 3px 0 2px var(--pxt-line, #3D2621); }',
      ST + ' .px-mode-card.active { background: var(--pxt-accent, #86C64E); color: var(--pxt-on-accent, #FFFFFF);',
      '  box-shadow: inset 0 3px 0 var(--pxt-hi, rgba(255,255,255,0.3)), inset 0 -3px 0 var(--pxt-lo, rgba(0,0,0,0.16)), 0 0 0 2.5px var(--pxt-sticker, #FFFFFF), 0 4px 0 2.5px var(--pxt-line, #3D2621); }',
      ST + ' .px-mode-card.active .px-mode-card-title { color: var(--pxt-on-accent, #FFFFFF) !important; text-shadow: none !important; }',
      ST + ' .px-mode-card .px-mode-card-desc { color: var(--pxt-ink, #6B4C3E); opacity: 0.78; }',
      ST + ' .px-mode-card.active .px-mode-card-desc { color: var(--pxt-on-accent, #FFFDE7); opacity: 0.92; }',
      ST + ' .px-mode-thumb { background: var(--pxt-panel2, #FFFDF6) !important; border-color: var(--pxt-line, #3D2621); box-shadow: 0 0 0 1.5px var(--pxt-sticker, #FFFFFF); }',
      ST + ' .px-pill-tag { background: var(--pxt-soft, #FFE47A); color: var(--pxt-ink, #3D2621); border-color: var(--pxt-line, #3D2621); }',
      ST + ' .px-opt-panel { background: var(--pxt-panel2, #FFF9E6); border-color: var(--pxt-line, #3D2621); box-shadow: 0 0 0 2px var(--pxt-sticker, #FFFFFF); }',
      ST + ' .px-opt-row { border-bottom-color: var(--pxt-hair, rgba(61,38,33,0.2)); }',
      ST + ' .px-opt-panel > div[style*="dashed"] { border-bottom-color: var(--pxt-hair, rgba(61,38,33,0.2)) !important; }',
      ST + ' .px-switch { background: var(--pxt-panel2, #E6D7C3); color: var(--pxt-ink, #3D2621); border-color: var(--pxt-line, #3D2621);',
      '  box-shadow: inset 0 -2px 0 var(--pxt-hair, #C9B6A1), 0 0 0 1.5px var(--pxt-sticker, #FFFFFF); }',
      ST + ' .px-switch.on { background: var(--pxt-accent, #86C64E); color: var(--pxt-on-accent, #FFFFFF); text-shadow: none;',
      '  box-shadow: inset 0 2px 0 var(--pxt-hi, rgba(255,255,255,0.3)), inset 0 -2px 0 var(--pxt-lo, rgba(0,0,0,0.16)), 0 0 0 1.5px var(--pxt-sticker, #FFFFFF); }',
      ST + ' .px-res-btn { background: var(--pxt-card, #FFFFFF); color: var(--pxt-ink, #3D2621); border-color: var(--pxt-line, #3D2621); box-shadow: 0 2px 0 var(--pxt-line, #3D2621); }',
      ST + ' .px-res-btn.active { background: var(--pxt-accent, #FF9E44); color: var(--pxt-on-accent, #FFFFFF); text-shadow: none; }',
      ST + ' .px-status-foot { background: var(--pxt-foot, #67D5B5); color: var(--pxt-ink, #1B4236); border-color: var(--pxt-line, #3D2621);',
      '  box-shadow: inset 0 2px 0 var(--pxt-hi, rgba(255,255,255,0.3)), 0 0 0 2px var(--pxt-sticker, #FFFFFF); }'
    ].join('\n');
  }

  function injectStyles() {
    if (document.getElementById('pxt-styles')) return;
    var style = document.createElement('style');
    style.id = 'pxt-styles';
    style.textContent = buildCss();
    document.head.appendChild(style);
  }

  /* --- 5. Quan sát DOM, hook & khởi chạy --- */
  function observeStage() {
    var stage = document.getElementById('bunnyStage');
    if (!stage || stage.getAttribute('data-pxt-observed')) return;
    stage.setAttribute('data-pxt-observed', '1');
    try {
      new MutationObserver(scheduleFit).observe(stage, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['width', 'height']
      });
    } catch (_) {}
    if (typeof window.ResizeObserver === 'function') {
      try { new window.ResizeObserver(scheduleFit).observe(stage); } catch (_) {}
    }
    scheduleFit();
  }

  function observeStudio() {
    var modal = document.getElementById('pxStudioModal');
    if (!modal || modal.getAttribute('data-pxt-observed')) return;
    modal.setAttribute('data-pxt-observed', '1');
    if (!palette) syncPalette();
    try {
      new MutationObserver(scheduleFit).observe(modal, { childList: true });
    } catch (_) {}
    scheduleFit();
  }

  function attachAll() {
    observeStage();
    observeStudio();
  }

  function installThemeObservers() {
    if (themeObs) return;
    try {
      themeObs = new MutationObserver(scheduleSync);
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style', 'data-px-cozy'] });
      if (document.body) themeObs.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
    } catch (_) {}

    try {
      new MutationObserver(function () {
        observeStudio();
        scheduleBtnFix();
      }).observe(document.body, { childList: true });
    } catch (_) {}

    document.addEventListener('click', function () {
      setTimeout(scheduleBtnFix, 60);
    }, true);

    try {
      var mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
      if (mq) {
        if (mq.addEventListener) mq.addEventListener('change', scheduleSync);
        else if (mq.addListener) mq.addListener(scheduleSync);
      }
    } catch (_) {}
  }

  function wrapOnce(name) {
    var fn = window[name];
    if (typeof fn !== 'function' || fn._pxtWrapped) return;
    var wrapped = function () {
      var out = fn.apply(this, arguments);
      scheduleSync();
      scheduleFit();
      return out;
    };
    wrapped._pxtWrapped = true;
    Object.keys(fn).forEach(function (k) { wrapped[k] = fn[k]; });
    window[name] = wrapped;
  }

  function installHooks() {
    wrapOnce('renderStatsAndTheme');
  }

  function boot() {
    injectStyles();
    installThemeObservers();
    syncPalette();
    attachAll();
    installHooks();
    window.addEventListener('resize', scheduleFit, { passive: true });
    window.addEventListener('orientationchange', scheduleFit, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { scheduleSync(); scheduleFit(); }
    });

    [400, 1200, 2600, 4500].forEach(function (delay) {
      setTimeout(function () {
        installHooks();
        attachAll();
        syncPalette();
        scheduleFit();
      }, delay);
    });
  }

  window.InkDayPixelTheme = {
    version: '1.0',
    sync: syncPalette,
    getPalette: getPalette,
    sparkColors: sparkColors,
    fit: fitAll,
    fixButtons: fixButtonTextContrast,
    _pickSize: pickSize,
    _parseColor: parseCssColor,
    _stats: stats
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
