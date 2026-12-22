/* ============================================================================
   INKDAY PLAZA ADD-ON v2.1 ("PHỐ XU" — TAROT READER PRO 78 LÁ ẢNH THẬT + 12 LOÀI HOA)
   v2.1 TAROT READER PRO (chỉ đại tu Tab 3, 4 gian hàng còn lại giữ nguyên):
   - Lá Ngược tỷ lệ 50/50; chọn lá không làm quạt bài nhảy về đầu; lật 3D không bị cắt ngang
   - Ảnh lá bài nào cũng tải lười + có giao diện dự phòng; hỗ trợ html.px-mode; cú pháp tối đa ES2017
   v1.7 SỬA LỖI & NÂNG CẤP (giữ nguyên toàn bộ giao diện + tính năng cũ):
   - Vòng Quay: nhận thưởng NGAY khi bấm quay (trước đây trừ xu trước, 4,3s sau mới có quà
     -> reload/tắt trang giữa chừng là mất 30 xu không nhận gì). Hiệu ứng quay chỉ còn là phần "lộ kết quả"
   - Nút Phố Xu: huy hiệu "!" / x2 tự cập nhật cả khi đang đóng cửa sổ; tự gắn lại nếu khay công cụ dựng lại;
     báo toast khi hoa nở; Khiên Giữ Chuỗi kiểm tra lại khi app mở xuyên đêm
   - Dữ liệu lưu được kiểm tra & làm sạch (không còn "NaN", chậu hỏng, khiên âm...), báo lỗi khi bộ nhớ đầy
   - Lên cấp Thân mật qua Vòng Quay / Thu hoạch giờ cũng có thông báo
   - Mới: Nhật ký Tarot (30 lần rút gần nhất), nút "Thu hoạch tất cả", phím Esc, hỗ trợ bàn phím & giảm chuyển động
   - Mới: window.InkDayPlaza (open / close / getState) cho các addon khác
   - Quán Ăn Vặt (20-45 xu) + Cấp Thân Mật + Khiên Giữ Chuỗi (tự cứu chuỗi)
   - Vòng Quay Hôm Nay (30 xu/lượt) + Buff x2 Xu tự nhân khi tick task
   - Quầy Tarot Full 78 Lá (22 Ẩn Chính + 56 Ẩn Phụ: Gậy/Cúp/Kiếm/Tiền) + Trải 1/3/5 lá + Album lọc bộ
   - Vườn Thảo Mộc 12 loài (30 phút -> 48 tiếng) + Thanh tiến độ + Mở Chậu 4 VIP
   - Tưới Nước (giảm 25% thời gian) & Phân Ánh Trăng (giảm 4 tiếng / nở ngay)
   - Nhà Kính 12 hũ thủy tinh SVG + Trưng bày bình hoa cạnh Linh Vật
   - 3 Gói Tính Cách mới (Quý Tộc, Kiếm Hiệp, Tiên Tri Vũ Trụ)
   - Hợp tác mượt mà 100% với ui-tidy-addon.js (V5) & pixel.js
   ============================================================================ */
(function () {
  'use strict';

  const PLAZA_KEY = 'inkday_plaza_v1';
  const DISPLAY_FLOWER_KEY = 'inkday_display_flower_v1';
  const PLAZA_VERSION = '2.1';
  const TAROT_IMG_DIR = 'tarot/';
  const TAROT_HISTORY_MAX = 30;

  /* -------------------------------------------------
     1. DỮ LIỆU 5 GIAN HÀNG & 12 LOÀI HOA NHÀ KÍNH
     ------------------------------------------------- */
  const SNACKS = [
    { id: 'carrot', name: 'Cà Rốt Mật Ong', icon: '🥕', price: 20, bond: 12, fav: 'bunny', desc: 'Giòn rụm ngọt thanh, ăn lấy sức chạy kèo.' },
    { id: 'matcha', name: 'Mochi Uji Matcha', icon: '🍡', price: 25, bond: 16, fav: 'all', desc: 'Đậm vị trà xanh, nhân kem lạnh béo ngậy.' },
    { id: 'salmon', name: 'Sashimi Cá Hồi', icon: '🍣', price: 30, bond: 20, fav: 'seal', desc: 'Món tủ của Hải Cẩu! Tươi rói béo múp.' },
    { id: 'cake', name: 'Bánh Kem Dâu Tây', icon: '🍰', price: 35, bond: 24, fav: 'bunny', desc: 'Món tủ của Bé Thỏ! Thơm nức mũi.' },
    { id: 'macaron', name: 'Set Trà Chiều Macaron', icon: '🫖', price: 45, bond: 34, fav: 'swan', desc: 'Món tủ của Thiên Nga VIP! Chuẩn quý tộc.' }
  ];

  const BOND_TITLES = [
    { lv: 1, title: 'Mới quen còn ngại' },
    { lv: 2, title: 'Bạn đồng hành mới nhú' },
    { lv: 3, title: 'Cạ cứng chạy deadline' },
    { lv: 5, title: 'Tri kỷ trà sữa & matcha' },
    { lv: 7, title: 'Tâm giao không thể tách rời' },
    { lv: 10, title: 'Huyền thoại gắn kết vĩnh cửu' }
  ];

  const WHEEL_PRIZES = [
    { id: 'x2', label: '⚡ x2 Xu', full: 'Buff ⚡ x2 Xu cho kèo tiếp theo!', color: '#FFF099' },
    { id: 'jackpot', label: '🪙 +80 xu', full: 'NỔ HŨ! Cộng thẳng +80 xu vào túi!', color: '#FFB5C2' },
    { id: 'snack', label: '🍡 Mochi', full: 'Tặng ngay 1 Mochi Matcha (+18 Thân mật)!', color: '#D8F3DC' },
    { id: 'shard', label: '🛡️ Mảnh', full: 'Nhặt được 1 Mảnh Khiên (2 mảnh = 1 Khiên)!', color: '#CBE4FF' },
    { id: 'fert', label: '✨ Phân bón', full: 'Tặng 1 gói Phân Ánh Trăng (-4 tiếng) cho Vườn Mini!', color: '#E2D4FF' },
    { id: 'refund', label: '🪙 +35 xu', full: 'Lời nhẹ nhàng +35 xu xài chơi!', color: '#FFE5B4' },
    { id: 'xp', label: '🌟 +40 XP', full: 'Bùng nổ tinh thần! Nhận ngay +40 XP!', color: '#C3ECEA' },
    { id: 'prophecy', label: '🔮 Quẻ xàm', full: 'Nhận 1 lời tiên tri vũ trụ + 15 xu an ủi!', color: '#FFD6E8' }
  ];

  const SILLY_PROPHECIES = [
    'Hôm nay uống một ngụm nước lạnh sẽ đột ngột thông minh hơn 17%!',
    'Coi chừng lướt điện thoại "5 phút thôi" rồi thấy trời sáng nha.',
    'Vũ trụ nhắn: cái việc bạn định dời sang mai làm 10 phút là xong đó!',
    'Tối nay ăn ngon một bữa đi, năng lượng đang kêu gào cần nạp đồ ăn vặt.',
    'Một món đồ dễ thương sắp xuất hiện trong tầm mắt bạn trong 24 giờ tới ✨',
    'Bé Thỏ vừa bói bằng cà rốt: hôm nay bạn làm gì cũng suôn sẻ bất ngờ!'
  ];

  /* 12 loài hoa sắp xếp theo tiến độ từ 30 phút -> 48 tiếng (2 ngày) */
  const SEEDS = [
    { id: 'clover',        name: 'Cỏ Bốn Lá',        icon: '🍀', price: 25,  mins: 30,   tier: 'Thường',     color: '#4ADE80', petal: '#22C55E', bond: 15,  xp: 20 },
    { id: 'strawberry',    name: 'Dâu Tây Ngọt',     icon: '🍓', price: 40,  mins: 90,   tier: 'Thường',     color: '#FB7185', petal: '#FF3B6B', bond: 22,  xp: 30 },
    { id: 'sunflower',     name: 'Hướng Dương',      icon: '🌻', price: 45,  mins: 120,  tier: 'Thường',     color: '#FACC15', petal: '#F59E0B', bond: 26,  xp: 35 },
    { id: 'hydrangea',     name: 'Cẩm Tú Cầu',       icon: '💐', price: 55,  mins: 180,  tier: 'Hiếm',       color: '#93C5FD', petal: '#A78BFA', bond: 32,  xp: 45 },
    { id: 'tulip',         name: 'Tulip Hồng Phấn',  icon: '🌷', price: 65,  mins: 240,  tier: 'Hiếm',       color: '#F472B6', petal: '#EC4899', bond: 38,  xp: 52 },
    { id: 'sakura',        name: 'Hoa Anh Đào',      icon: '🌸', price: 75,  mins: 360,  tier: 'Hiếm',       color: '#F9A8D4', petal: '#F472B6', bond: 45,  xp: 60 },
    { id: 'lavender',      name: 'Oải Hương Tím',    icon: '🪻', price: 85,  mins: 480,  tier: 'Quý',        color: '#C084FC', petal: '#9333EA', bond: 54,  xp: 72 },
    { id: 'mushroom',      name: 'Nấm Đom Đóm',      icon: '🍄', price: 95,  mins: 720,  tier: 'Quý',        color: '#F87171', petal: '#FEF08A', bond: 65,  xp: 85 },
    { id: 'lotus',         name: 'Hoa Sen Sương',    icon: '🪷', price: 115, mins: 960,  tier: 'Quý',        color: '#F9A8D4', petal: '#FB7185', bond: 80,  xp: 100 },
    { id: 'moonflower',    name: 'Hoa Ánh Trăng',    icon: '🌙', price: 130, mins: 1440, tier: 'Cực Phẩm',   color: '#E5C169', petal: '#FDE68A', bond: 100, xp: 120 },
    { id: 'velvetrose',    name: 'Hồng Nhung Đêm',   icon: '🌹', price: 160, mins: 2160, tier: 'Cực Phẩm',   color: '#E11D48', petal: '#9F1239', bond: 135, xp: 160 },
    { id: 'crystalspider', name: 'Bỉ Ngạn Tuyết',    icon: '💠', price: 220, mins: 2880, tier: 'Huyền Thoại', color: '#38BDF8', petal: '#BAE6FD', bond: 190, xp: 220 }
  ];

  const TIER_COLORS = {
    'Thường':      { bg: '#DCFCE7', text: '#166534' },
    'Hiếm':        { bg: '#E0F2FE', text: '#075985' },
    'Quý':         { bg: '#F3E8FF', text: '#6B21A8' },
    'Cực Phẩm':    { bg: '#FEF3C7', text: '#92400E' },
    'Huyền Thoại': { bg: '#FCE7F3', text: '#9D174D' }
  };

  const BOTANICAL_DB = {
    clover: {
      id: 'clover',
      name: 'Cỏ Bốn Lá Pha Lê',
      latin: 'Trifolium Felix',
      meaning: 'May mắn nhỏ bé luôn len lỏi vào những ngày bạn kiên trì nhất.',
      bg: 'linear-gradient(160deg, #DCFCE7, #ECFDF5)',
      svg: `
        <path d="M50 78 Q49 58 50 44" stroke="#15803D" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <path d="M50 44 C36 28 24 38 34 48 C24 58 36 68 50 52" fill="#4ADE80" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M50 44 C64 28 76 38 66 48 C76 58 64 68 50 52" fill="#22C55E" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M50 44 C40 24 60 24 50 44 Z" fill="#86EFAC" stroke="#221A26" stroke-width="2.1"/>
        <circle cx="50" cy="46" r="4" fill="#FEF08A" stroke="#221A26" stroke-width="1.8"/>`
    },
    strawberry: {
      id: 'strawberry',
      name: 'Dâu Tây Ngọt Mọng',
      latin: 'Fragaria Dulcis',
      meaning: 'Ngọt ngào, rực rỡ và nhắc bạn tự thưởng cho công sức của mình.',
      bg: 'linear-gradient(160deg, #FFE4E6, #FFF1F2)',
      svg: `
        <path d="M50 78 Q46 56 38 42 M50 78 Q56 58 65 44" stroke="#15803D" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M29 45 C29 33 47 33 47 45 C47 57 38 64 38 64 C38 64 29 57 29 45 Z" fill="#FF3B6B" stroke="#221A26" stroke-width="2.2"/>
        <circle cx="35" cy="44" r="1.2" fill="#FEF08A"/><circle cx="41" cy="46" r="1.2" fill="#FEF08A"/><circle cx="38" cy="53" r="1.2" fill="#FEF08A"/>
        <path d="M32 36 L38 40 L44 36 L40 31 L38 35 L36 31 Z" fill="#4ADE80" stroke="#221A26" stroke-width="1.6"/>
        <path d="M57 49 C57 40 71 40 71 49 C71 58 64 64 64 64 C64 64 57 58 57 49 Z" fill="#FB7185" stroke="#221A26" stroke-width="2.1"/>
        <circle cx="62" cy="49" r="1.1" fill="#FEF08A"/><circle cx="66" cy="53" r="1.1" fill="#FEF08A"/>
        <g transform="translate(54, 29)">
          <circle cx="0" cy="-5" r="4" fill="#FFFFFF" stroke="#221A26" stroke-width="1.5"/>
          <circle cx="5" cy="0" r="4" fill="#FFFFFF" stroke="#221A26" stroke-width="1.5"/>
          <circle cx="0" cy="5" r="4" fill="#FFFFFF" stroke="#221A26" stroke-width="1.5"/>
          <circle cx="-5" cy="0" r="4" fill="#FFFFFF" stroke="#221A26" stroke-width="1.5"/>
          <circle cx="0" cy="0" r="3" fill="#FACC15" stroke="#221A26" stroke-width="1.4"/>
        </g>`
    },
    sunflower: {
      id: 'sunflower',
      name: 'Hướng Dương Nắng Sớm',
      latin: 'Helianthus Solis',
      meaning: 'Luôn hướng về phía ánh sáng, năng lượng rực rỡ xua tan mọi cơn lười.',
      bg: 'linear-gradient(160deg, #FEF9C3, #FFEDD5)',
      svg: `
        <path d="M50 78 Q52 60 50 44" stroke="#15803D" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <ellipse cx="37" cy="61" rx="10" ry="5" transform="rotate(-24 37 61)" fill="#4ADE80" stroke="#221A26" stroke-width="2"/>
        <ellipse cx="63" cy="63" rx="9" ry="4.5" transform="rotate(24 63 63)" fill="#22C55E" stroke="#221A26" stroke-width="2"/>
        <g transform="translate(50, 36)">
          <ellipse cx="0" cy="-16" rx="4.8" ry="8.5" fill="#FACC15" stroke="#221A26" stroke-width="1.6"/>
          <ellipse cx="11" cy="-11" rx="4.8" ry="8.5" transform="rotate(45 11 -11)" fill="#FDE047" stroke="#221A26" stroke-width="1.6"/>
          <ellipse cx="16" cy="0" rx="4.8" ry="8.5" transform="rotate(90 16 0)" fill="#FACC15" stroke="#221A26" stroke-width="1.6"/>
          <ellipse cx="11" cy="11" rx="4.8" ry="8.5" transform="rotate(135 11 11)" fill="#FDE047" stroke="#221A26" stroke-width="1.6"/>
          <ellipse cx="0" cy="16" rx="4.8" ry="8.5" fill="#FACC15" stroke="#221A26" stroke-width="1.6"/>
          <ellipse cx="-11" cy="11" rx="4.8" ry="8.5" transform="rotate(-135 -11 11)" fill="#FDE047" stroke="#221A26" stroke-width="1.6"/>
          <ellipse cx="-16" cy="0" rx="4.8" ry="8.5" transform="rotate(-90 -16 0)" fill="#FACC15" stroke="#221A26" stroke-width="1.6"/>
          <ellipse cx="-11" cy="-11" rx="4.8" ry="8.5" transform="rotate(-45 -11 -11)" fill="#FDE047" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="0" cy="0" r="10.5" fill="#78350F" stroke="#221A26" stroke-width="2.1"/>
          <circle cx="-3.5" cy="-2.5" r="1.3" fill="#FDE047"/><circle cx="3.5" cy="-2" r="1.3" fill="#FDE047"/><circle cx="0" cy="3.5" r="1.3" fill="#FDE047"/>
        </g>`
    },
    hydrangea: {
      id: 'hydrangea',
      name: 'Cẩm Tú Cầu Mây Trời',
      latin: 'Hydrangea Coelestis',
      meaning: 'Sự dịu dàng, lòng biết ơn và những cảm xúc thật lòng.',
      bg: 'linear-gradient(160deg, #E0F2FE, #EDE9FE)',
      svg: `
        <path d="M50 78 Q50 60 50 48" stroke="#15803D" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <ellipse cx="34" cy="61" rx="12" ry="6" transform="rotate(-24 34 61)" fill="#4ADE80" stroke="#221A26" stroke-width="2"/>
        <ellipse cx="66" cy="61" rx="12" ry="6" transform="rotate(24 66 61)" fill="#4ADE80" stroke="#221A26" stroke-width="2"/>
        <circle cx="38" cy="42" r="9" fill="#93C5FD" stroke="#221A26" stroke-width="1.9"/>
        <circle cx="62" cy="42" r="9" fill="#C4B5FD" stroke="#221A26" stroke-width="1.9"/>
        <circle cx="43" cy="29" r="9.5" fill="#A5B4FC" stroke="#221A26" stroke-width="1.9"/>
        <circle cx="58" cy="29" r="9.5" fill="#F9A8D4" stroke="#221A26" stroke-width="1.9"/>
        <circle cx="50" cy="44" r="10" fill="#BAE6FD" stroke="#221A26" stroke-width="1.9"/>
        <circle cx="50" cy="34" r="9" fill="#DDD6FE" stroke="#221A26" stroke-width="1.9"/>
        <circle cx="50" cy="34" r="2.4" fill="#FEF08A"/>`
    },
    tulip: {
      id: 'tulip',
      name: 'Tulip Hồng Phấn',
      latin: 'Tulipa Rosae',
      meaning: 'Dịu dàng, kiêu sa và mang lại cảm giác ngọt ngào như một chiều mùa xuân.',
      bg: 'linear-gradient(160deg, #FCE7F3, #FDF2F8)',
      svg: `
        <path d="M50 78 Q49 58 50 46" stroke="#15803D" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <path d="M49 71 C33 65 29 50 37 44 C41 53 45 60 50 67 Z" fill="#4ADE80" stroke="#221A26" stroke-width="2"/>
        <path d="M51 71 C67 65 71 50 63 44 C59 53 55 60 50 67 Z" fill="#22C55E" stroke="#221A26" stroke-width="2"/>
        <path d="M35 34 C35 20 44 21 50 30 C56 21 65 20 65 34 C65 46 58 51 50 51 C42 51 35 46 35 34 Z" fill="#F472B6" stroke="#221A26" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M43 27 C46 17 54 17 57 27 C59 38 56 49 50 49 C44 49 41 38 43 27 Z" fill="#FBCFE8" stroke="#221A26" stroke-width="2"/>
        <path d="M46 28 Q50 22 54 28" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.8"/>`
    },
    sakura: {
      id: 'sakura',
      name: 'Cành Hoa Anh Đào',
      latin: 'Prunus Serrulata',
      meaning: 'Trân trọng khoảnh khắc hiện tại — mỗi ngày trôi qua đều đáng quý.',
      bg: 'linear-gradient(160deg, #FCE7F3, #FFF1F2)',
      svg: `
        <path d="M46 78 Q48 56 32 34 M47 60 Q62 48 72 34" stroke="#78350F" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <g transform="translate(34, 34)">
          <circle cx="0" cy="-7" r="6" fill="#FBCFE8" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="7" cy="-2" r="6" fill="#FBCFE8" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="4" cy="6" r="6" fill="#FBCFE8" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="-4" cy="6" r="6" fill="#FBCFE8" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="-7" cy="-2" r="6" fill="#FBCFE8" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="0" cy="0" r="3.6" fill="#F43F5E"/>
        </g>
        <g transform="translate(65, 39) scale(0.88)">
          <circle cx="0" cy="-7" r="6" fill="#F9A8D4" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="7" cy="-2" r="6" fill="#F9A8D4" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="4" cy="6" r="6" fill="#F9A8D4" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="-4" cy="6" r="6" fill="#F9A8D4" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="-7" cy="-2" r="6" fill="#F9A8D4" stroke="#221A26" stroke-width="1.6"/>
          <circle cx="0" cy="0" r="3.6" fill="#FEF08A"/>
        </g>`
    },
    lavender: {
      id: 'lavender',
      name: 'Oải Hương Hoàng Hôn',
      latin: 'Lavandula Vespera',
      meaning: 'Hương thơm êm dịu giúp tâm trí thư giãn sâu và ngủ thật ngon giấc.',
      bg: 'linear-gradient(160deg, #F3E8FF, #EDE9FE)',
      svg: `
        <path d="M50 78 Q46 54 38 30 M50 78 Q50 50 50 22 M50 78 Q55 54 63 32" stroke="#4D7C0F" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <g fill="#A855F7" stroke="#221A26" stroke-width="1.5">
          <ellipse cx="50" cy="21" rx="4" ry="5.5" fill="#DDD6FE"/>
          <ellipse cx="45" cy="28" rx="4" ry="4.5"/><ellipse cx="55" cy="28" rx="4" ry="4.5"/>
          <ellipse cx="45" cy="36" rx="4.2" ry="4.5" fill="#C084FC"/><ellipse cx="55" cy="36" rx="4.2" ry="4.5" fill="#C084FC"/>
          <ellipse cx="46" cy="44" rx="4" ry="4.2"/><ellipse cx="54" cy="44" rx="4" ry="4.2"/>
          <ellipse cx="38" cy="30" rx="3.5" ry="4.8" fill="#DDD6FE"/>
          <ellipse cx="35" cy="37" rx="3.6" ry="4" fill="#C084FC"/><ellipse cx="42" cy="38" rx="3.6" ry="4"/>
          <ellipse cx="63" cy="32" rx="3.5" ry="4.8" fill="#DDD6FE"/>
          <ellipse cx="59" cy="39" rx="3.6" ry="4"/><ellipse cx="66" cy="39" rx="3.6" ry="4" fill="#C084FC"/>
        </g>`
    },
    mushroom: {
      id: 'mushroom',
      name: 'Nấm Đom Đóm Rừng Đêm',
      latin: 'Mycena Lumina',
      meaning: 'Ánh sáng nhỏ dẫn lối êm ru qua những đêm tập trung học bài.',
      bg: 'linear-gradient(160deg, #1E1B4B, #312E81)',
      svg: `
        <path d="M41 78 L44 50 H56 L59 78 Z" fill="#FEF3C7" stroke="#221A26" stroke-width="2.2"/>
        <path d="M23 52 C23 26 77 26 77 52 Q50 58 23 52 Z" fill="#FB7185" stroke="#221A26" stroke-width="2.3"/>
        <circle cx="38" cy="40" r="4.2" fill="#FEF08A"/>
        <circle cx="54" cy="34" r="5" fill="#FEF08A"/>
        <circle cx="65" cy="44" r="3.4" fill="#FEF08A"/>
        <path d="M62 78 L64 64 H72 L74 78 Z" fill="#FEF3C7" stroke="#221A26" stroke-width="1.8"/>
        <path d="M56 66 C56 54 80 54 80 66 Z" fill="#F472B6" stroke="#221A26" stroke-width="1.9"/>`
    },
    lotus: {
      id: 'lotus',
      name: 'Hoa Sen Sương Mai',
      latin: 'Nelumbo Matutina',
      meaning: 'Tĩnh tại và thanh cao giữa bộn bề — càng kiên nhẫn, bông hoa nở càng đẹp.',
      bg: 'linear-gradient(160deg, #ECFDF5, #FCE7F3)',
      svg: `
        <path d="M50 78 Q50 62 50 50" stroke="#15803D" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <ellipse cx="50" cy="54" rx="26" ry="7" fill="#4ADE80" stroke="#221A26" stroke-width="2.1"/>
        <path d="M50 54 L66 50" stroke="#15803D" stroke-width="2"/>
        <ellipse cx="32" cy="43" rx="11" ry="6" transform="rotate(-22 32 43)" fill="#F9A8D4" stroke="#221A26" stroke-width="1.9"/>
        <ellipse cx="68" cy="43" rx="11" ry="6" transform="rotate(22 68 43)" fill="#F9A8D4" stroke="#221A26" stroke-width="1.9"/>
        <ellipse cx="39" cy="37" rx="8" ry="13" transform="rotate(-24 39 37)" fill="#FBCFE8" stroke="#221A26" stroke-width="1.9"/>
        <ellipse cx="61" cy="37" rx="8" ry="13" transform="rotate(24 61 37)" fill="#FBCFE8" stroke="#221A26" stroke-width="1.9"/>
        <ellipse cx="50" cy="34" rx="8.5" ry="15" fill="#FFF1F2" stroke="#221A26" stroke-width="2"/>
        <circle cx="50" cy="41" r="4.5" fill="#FACC15" stroke="#221A26" stroke-width="1.6"/>`
    },
    moonflower: {
      id: 'moonflower',
      name: 'Hoa Ánh Trăng Nhũ Vàng',
      latin: 'Ipomoea Selene',
      meaning: 'Trực giác sáng rõ và vẻ đẹp nở rộ trong những khoảng lặng sâu.',
      bg: 'linear-gradient(160deg, #0D172E, #1D2D50)',
      svg: `
        <path d="M50 78 Q48 60 50 47" stroke="#8FBDB3" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <ellipse cx="36" cy="64" rx="10" ry="4.8" transform="rotate(-24 36 64)" fill="#8FBDB3" stroke="#E5C169" stroke-width="1.6"/>
        <ellipse cx="64" cy="64" rx="10" ry="4.8" transform="rotate(24 64 64)" fill="#8FBDB3" stroke="#E5C169" stroke-width="1.6"/>
        <g transform="translate(50, 38)">
          <ellipse cx="0" cy="-12" rx="7" ry="13" fill="#FFFBEB" stroke="#E5C169" stroke-width="2"/>
          <ellipse cx="12" cy="-3" rx="7" ry="13" transform="rotate(72 12 -3)" fill="#FEF3C7" stroke="#E5C169" stroke-width="2"/>
          <ellipse cx="8" cy="11" rx="7" ry="13" transform="rotate(144 8 11)" fill="#FFFBEB" stroke="#E5C169" stroke-width="2"/>
          <ellipse cx="-8" cy="11" rx="7" ry="13" transform="rotate(-144 -8 11)" fill="#FEF3C7" stroke="#E5C169" stroke-width="2"/>
          <ellipse cx="-12" cy="-3" rx="7" ry="13" transform="rotate(-72 -12 -3)" fill="#FFFBEB" stroke="#E5C169" stroke-width="2"/>
          <path d="M-4 -4 A6 6 0 1 0 5 4 A4.5 4.5 0 1 1 -4 -4 Z" fill="#FACC15" stroke="#221A26" stroke-width="1.2"/>
        </g>`
    },
    velvetrose: {
      id: 'velvetrose',
      name: 'Hồng Nhung Đêm Sao',
      latin: 'Rosa Nocturna',
      meaning: 'Quyến rũ, bí ẩn và sâu sắc — dành riêng cho những mục tiêu bạn theo đuổi tới cùng.',
      bg: 'linear-gradient(160deg, #2D0A1B, #4C0519)',
      svg: `
        <path d="M50 78 Q51 60 50 48" stroke="#15803D" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <path d="M50 64 L44 61 M50 57 L56 54" stroke="#E5C169" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="36" cy="61" rx="10" ry="4.5" transform="rotate(-24 36 61)" fill="#166534" stroke="#E5C169" stroke-width="1.5"/>
        <ellipse cx="64" cy="63" rx="9" ry="4.2" transform="rotate(24 64 63)" fill="#166534" stroke="#E5C169" stroke-width="1.5"/>
        <g transform="translate(50, 36)">
          <circle cx="-8" cy="2" r="10.5" fill="#9F1239" stroke="#E5C169" stroke-width="1.8"/>
          <circle cx="8" cy="2" r="10.5" fill="#9F1239" stroke="#E5C169" stroke-width="1.8"/>
          <circle cx="0" cy="-6" r="11.5" fill="#BE123C" stroke="#E5C169" stroke-width="1.8"/>
          <circle cx="0" cy="2" r="10" fill="#E11D48" stroke="#221A26" stroke-width="1.7"/>
          <path d="M-5 1 C-5 -5 5 -5 5 1 C5 5 -2 6 -2 2 C-2 0 2 0 1 2" stroke="#FFE4E6" stroke-width="1.9" fill="none" stroke-linecap="round"/>
        </g>
        <circle cx="24" cy="24" r="2" fill="#FDE047"/><circle cx="77" cy="28" r="2.2" fill="#FDE047"/>`
    },
    crystalspider: {
      id: 'crystalspider',
      name: 'Bỉ Ngạn Pha Lê Tuyết',
      latin: 'Lycoris Crystalla',
      meaning: 'Đóa hoa truyền thuyết nở sau 2 ngày chăm chút — biểu tượng của sự bền bỉ đáng nể.',
      bg: 'linear-gradient(160deg, #0F172A, #1E3A8A)',
      svg: `
        <path d="M50 78 Q50 58 50 42" stroke="#7DD3FC" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <g transform="translate(50, 38)">
          <path d="M0 0 C-14 -14 -24 -6 -28 2" stroke="#BAE6FD" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path d="M0 0 C14 -14 24 -6 28 2" stroke="#BAE6FD" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path d="M0 0 C-10 -22 -22 -20 -24 -12" stroke="#38BDF8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="M0 0 C10 -22 22 -20 24 -12" stroke="#38BDF8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="M0 0 C-16 2 -24 10 -22 18" stroke="#E0F2FE" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="M0 0 C16 2 24 10 22 18" stroke="#E0F2FE" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <polygon points="0,-20 5,-6 0,2 -5,-6" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.5"/>
          <polygon points="-14,-8 -3,-2 -4,6 -16,2" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.4"/>
          <polygon points="14,-8 3,-2 4,6 16,2" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.4"/>
          <circle cx="0" cy="-1" r="4.5" fill="#FFFFFF" stroke="#38BDF8" stroke-width="1.8"/>
          <circle cx="-24" cy="-12" r="2" fill="#FEF08A"/><circle cx="24" cy="-12" r="2" fill="#FEF08A"/>
          <circle cx="-28" cy="2" r="2" fill="#FFFFFF"/><circle cx="28" cy="2" r="2" fill="#FFFFFF"/>
        </g>`
    }
  };

  const TAROT_SUITS = {
    "major": {
        "id": "major",
        "name": "Ẩn Chính",
        "short": "Ẩn Chính",
        "el": "Tâm Linh",
        "icon": "✨",
        "border": "#E5C169",
        "accent": "#F5E1A4",
        "bg": "linear-gradient(155deg, #1E3257 0%, #14223B 65%, #242E4C 100%)"
    },
    "wands": {
        "id": "wands",
        "name": "Bộ Gậy",
        "short": "Gậy",
        "el": "Lửa",
        "icon": "🔥",
        "border": "#F59E0B",
        "accent": "#FDE68A",
        "bg": "linear-gradient(155deg, #3D1F14 0%, #24120D 65%, #4A2511 100%)"
    },
    "cups": {
        "id": "cups",
        "name": "Bộ Cúp",
        "short": "Cúp",
        "el": "Nước",
        "icon": "🏆",
        "border": "#38BDF8",
        "accent": "#BAE6FD",
        "bg": "linear-gradient(155deg, #112D44 0%, #0B1B2B 65%, #163A56 100%)"
    },
    "swords": {
        "id": "swords",
        "name": "Bộ Kiếm",
        "short": "Kiếm",
        "el": "Khí",
        "icon": "⚔️",
        "border": "#A5B4FC",
        "accent": "#E0E7FF",
        "bg": "linear-gradient(155deg, #1E2440 0%, #111528 65%, #262E52 100%)"
    },
    "pentacles": {
        "id": "pentacles",
        "name": "Bộ Tiền",
        "short": "Tiền",
        "el": "Đất",
        "icon": "🪙",
        "border": "#34D399",
        "accent": "#A7F3D0",
        "bg": "linear-gradient(155deg, #113026 0%, #0A1E18 65%, #174032 100%)"
    }
};

  /* Trọn bộ 78 lá Rider-Waite-Smith chuẩn (ID 0-21 giữ nguyên 22 Lá Ẩn Chính cũ, 22-77 là 56 Lá Ẩn Phụ) */
  const TAROT_DECK = [
    {
        "id": 0,
        "suit": "major",
        "num": "0",
        "en": "The Fool",
        "vi": "Chàng Khờ",
        "sym": "🌅",
        "up": "Khởi đầu mới mẻ, tinh thần tự do và sẵn sàng bước vào hành trình chưa biết trước.",
        "rev": "Vội vàng, thiếu chuẩn bị hoặc đang chần chừ không dám bước ra khỏi vùng an toàn.",
        "tip": "Thử bắt đầu việc bạn ngại nhất trong 5 phút, đừng đợi hoàn hảo mới làm."
    },
    {
        "id": 1,
        "suit": "major",
        "num": "I",
        "en": "The Magician",
        "vi": "Ảo Thuật Gia",
        "sym": "🪄",
        "up": "Bạn đã có đủ công cụ, kỹ năng và sự sắc bén để biến ý tưởng thành kết quả thật.",
        "rev": "Năng lượng bị phân tán, thiếu tập trung hoặc đang tự nghi ngờ năng lực của mình.",
        "tip": "Chọn đúng 1 mục tiêu quan trọng nhất hôm nay để dồn toàn lực."
    },
    {
        "id": 2,
        "suit": "major",
        "num": "II",
        "en": "The High Priestess",
        "vi": "Nữ Tư Tế",
        "sym": "🌙",
        "up": "Trực giác nhạy bén, sự tĩnh lặng và những thông tin ẩn giấu sắp hé lộ.",
        "rev": "Đang phớt lờ cảm nhận bên trong hoặc để tiếng ồn xung quanh làm nhiễu quyết định.",
        "tip": "Dành 10 phút yên tĩnh không màn hình để lắng nghe điều bạn thật sự muốn."
    },
    {
        "id": 3,
        "suit": "major",
        "num": "III",
        "en": "The Empress",
        "vi": "Nữ Hoàng",
        "sym": "🌿",
        "up": "Sáng tạo nở rộ, năng lượng dồi dào, sự chăm sóc và thành quả đang đơm hoa kết trái.",
        "rev": "Đang cạn năng lượng vì lo cho xung quanh quá nhiều mà quên tự nuôi dưỡng bản thân.",
        "tip": "Tự thưởng món đồ uống ngon hoặc chăm sóc bản thân thật dịu dàng hôm nay."
    },
    {
        "id": 4,
        "suit": "major",
        "num": "IV",
        "en": "The Emperor",
        "vi": "Hoàng Đế",
        "sym": "👑",
        "up": "Kỷ luật, trật tự, ranh giới rõ ràng và bản lĩnh làm chủ hoàn toàn tình huống.",
        "rev": "Quá cứng nhắc, kiểm soát quá mức hoặc ngược lại đang thiếu cấu trúc rõ ràng.",
        "tip": "Sắp xếp lại danh sách việc theo thứ tự ưu tiên từ trên xuống và bám sát nó."
    },
    {
        "id": 5,
        "suit": "major",
        "num": "V",
        "en": "The Hierophant",
        "vi": "Giáo Hoàng",
        "sym": "📜",
        "up": "Học hỏi bài bản, nền tảng vững chắc, lời khuyên từ người đi trước hoặc nguyên tắc chuẩn.",
        "rev": "Đã đến lúc phá vỡ lối mòn cũ và tìm một phương pháp hợp với riêng bản thân bạn.",
        "tip": "Ôn lại kiến thức nền tảng hoặc tham khảo cách làm từ người có kinh nghiệm."
    },
    {
        "id": 6,
        "suit": "major",
        "num": "VI",
        "en": "The Lovers",
        "vi": "Đôi Tình Nhân",
        "sym": "💞",
        "up": "Sự hòa hợp, kết nối chân thành và một lựa chọn quan trọng thuận theo giá trị cốt lõi.",
        "rev": "Đang giằng co giữa hai hướng đi hoặc mất cân bằng trong một mối quan hệ/cam kết.",
        "tip": "Chọn điều bạn thật sự coi trọng thay vì làm theo áp lực số đông."
    },
    {
        "id": 7,
        "suit": "major",
        "num": "VII",
        "en": "The Chariot",
        "vi": "Cỗ Xe Chiến",
        "sym": "⚡",
        "up": "Tốc độ, ý chí mạnh mẽ và chiến thắng rõ ràng nếu bạn giữ chắc tay lái.",
        "rev": "Đang cố chạy khi đã cạn xăng, hoặc mất phương hướng vì ôm quá nhiều mục tiêu.",
        "tip": "Bật Vào Trận 25 phút xử gọn dứt điểm 1 việc đang treo."
    },
    {
        "id": 8,
        "suit": "major",
        "num": "VIII",
        "en": "Strength",
        "vi": "Sức Mạnh",
        "sym": "🦁",
        "up": "Nội lực bền bỉ, sự điềm tĩnh và lòng dịu dàng giúp bạn thuần hóa áp lực êm ru.",
        "rev": "Tự ti, cạn kiệt kiên nhẫn hoặc đang phản ứng quá gắt vì mệt mỏi kéo dài.",
        "tip": "Nói với bản thân một lời công nhận thật lòng trước khi bước vào việc khó."
    },
    {
        "id": 9,
        "suit": "major",
        "num": "IX",
        "en": "The Hermit",
        "vi": "Ẩn Sĩ",
        "sym": "🏮",
        "up": "Khoảng lặng một mình, soi chiếu nội tâm để tìm ra câu trả lời sáng rõ và sâu sắc.",
        "rev": "Thu mình quá mức dẫn đến cô lập, hoặc cố tránh né việc đối diện với suy nghĩ thật.",
        "tip": "Tắt thông báo 30 phút để tập trung sâu và suy ngẫm rõ ràng hơn."
    },
    {
        "id": 10,
        "suit": "major",
        "num": "X",
        "en": "Wheel of Fortune",
        "vi": "Bánh Xe Vận Mệnh",
        "sym": "☸️",
        "up": "Bước ngoặt bất ngờ, vận may xoay chuyển và một chu kỳ mới đang mở ra.",
        "rev": "Chống lại sự thay đổi hoặc vướng vào vòng lặp cũ chưa chịu rút kinh nghiệm.",
        "tip": "Linh hoạt đón nhận thay đổi ngoài dự tính thay vì căng thẳng với nó."
    },
    {
        "id": 11,
        "suit": "major",
        "num": "XI",
        "en": "Justice",
        "vi": "Công Lý",
        "sym": "⚖️",
        "up": "Nhân quả rõ ràng, sự công bằng, minh bạch — bạn gieo bao nhiêu sẽ gặt xứng đáng.",
        "rev": "Thiếu cân bằng, né tránh trách nhiệm hoặc đang đánh giá vấn đề quá cảm tính.",
        "tip": "Nhìn thẳng vào sự thật khách quan và chốt dứt điểm 1 việc còn dang dở."
    },
    {
        "id": 12,
        "suit": "major",
        "num": "XII",
        "en": "The Hanged Man",
        "vi": "Người Treo Ngược",
        "sym": "🔮",
        "up": "Tạm dừng có chủ đích để xoay góc nhìn; buông cố chấp sẽ thấy lối ra bất ngờ.",
        "rev": "Trì hoãn vô ích, kẹt trong trạng thái lửng lơ hoặc hy sinh sai chỗ.",
        "tip": "Khi thấy bí ý tưởng, tạm đứng dậy vươn vai 5 phút rồi nhìn lại từ góc khác."
    },
    {
        "id": 13,
        "suit": "major",
        "num": "XIII",
        "en": "Death",
        "vi": "Sự Chuyển Hóa",
        "sym": "🦋",
        "up": "Khép lại hoàn toàn một giai đoạn hoặc thói quen cũ để lột xác sang phiên bản mới.",
        "rev": "Níu kéo thứ đã hết duyên, sợ thay đổi khiến bạn tự kìm hãm bước tiến của mình.",
        "tip": "Mạnh dạn gạch bỏ một thói quen hoặc đầu việc không còn phục vụ mục tiêu nữa."
    },
    {
        "id": 14,
        "suit": "major",
        "num": "XIV",
        "en": "Temperance",
        "vi": "Sự Điều Độ",
        "sym": "🫖",
        "up": "Nhịp độ hài hòa, kiên nhẫn pha trộn giữa lý trí và cảm xúc để ra thành quả bền đẹp.",
        "rev": "Cực đoan, nóng vội, lệch nhịp sinh hoạt giữa học/làm và nghỉ ngơi.",
        "tip": "Uống một cốc nước ấm, thở sâu 3 nhịp và làm theo nhịp chậm mà chắc."
    },
    {
        "id": 15,
        "suit": "major",
        "num": "XV",
        "en": "The Devil",
        "vi": "Ma Vương",
        "sym": "⛓️",
        "up": "Cám dỗ, thói quen gây nghiện, nỗi sợ vô hình hoặc sự ràng buộc tự bạn tạo ra.",
        "rev": "Bắt đầu nhận ra dây xích và lấy lại quyền kiểm soát, thoát khỏi trì hoãn.",
        "tip": "Úp màn hình điện thoại 20 phút để cắt đứt cơn lướt vô thức."
    },
    {
        "id": 16,
        "suit": "major",
        "num": "XVI",
        "en": "The Tower",
        "vi": "Tòa Tháp",
        "sym": "🌩️",
        "up": "Biến cố tỉnh thức bất ngờ phá bỏ nền móng lỏng lẻo để bạn xây lại vững chắc hơn.",
        "rev": "Cố giữ cấu trúc đã rạn nứt hoặc trì hoãn một sự thay đổi sớm muộn cũng phải tới.",
        "tip": "Nếu kế hoạch đổi đột xuất, bình tĩnh lọc lại đúng 2 việc cốt lõi nhất."
    },
    {
        "id": 17,
        "suit": "major",
        "num": "XVII",
        "en": "The Star",
        "vi": "Ngôi Sao",
        "sym": "✨",
        "up": "Hy vọng trong veo, cảm hứng sáng rõ, sự chữa lành và niềm tin vào tương lai.",
        "rev": "Tạm mất niềm tin, cạn cảm hứng hoặc tự thấy mình mờ nhạt vì quá mệt.",
        "tip": "Viết ra 1 điều nhỏ bạn thấy biết ơn hoặc tự hào về bản thân hôm nay."
    },
    {
        "id": 18,
        "suit": "major",
        "num": "XVIII",
        "en": "The Moon",
        "vi": "Mặt Trăng",
        "sym": "🌕",
        "up": "Mơ hồ, ảo ảnh, lo âu tiềm thức — mọi thứ chưa rõ ràng như vẻ bề ngoài đâu.",
        "rev": "Sương mù dần tan, sự thật lộ diện và nỗi lo lửng lơ bắt đầu được gỡ bỏ.",
        "tip": "Viết cụ thể điều khiến bạn lo ra giấy để phân biệt sự thật với suy diễn."
    },
    {
        "id": 19,
        "suit": "major",
        "num": "XIX",
        "en": "The Sun",
        "vi": "Mặt Trời",
        "sym": "☀️",
        "up": "Rực rỡ, rõ ràng, thành công trọn vẹn và nguồn năng lượng ấm áp lan tỏa.",
        "rev": "Niềm vui vẫn ở ngay gần nhưng bị che mờ tạm thời bởi sự tự khắt khe quá mức.",
        "tip": "Tự tin tỏa sáng và ăn mừng thẳng thắn cho thành quả dù nhỏ hôm nay."
    },
    {
        "id": 20,
        "suit": "major",
        "num": "XX",
        "en": "Judgement",
        "vi": "Phán Xét",
        "sym": "🎺",
        "up": "Khoảnh khắc bừng tỉnh, tiếng gọi đổi mới và bước lên một phiên bản trưởng thành hơn.",
        "rev": "Tự phán xét bản thân quá nặng nề hoặc chần chừ trước cơ hội sửa sai, làm lại.",
        "tip": "Bỏ qua lỗi cũ hôm qua, rút ra đúng 1 bài học thực tế rồi đi tiếp."
    },
    {
        "id": 21,
        "suit": "major",
        "num": "XXI",
        "en": "The World",
        "vi": "Thế Giới",
        "sym": "🌍",
        "up": "Hoàn tất viên mãn, khép lại trọn vẹn một chặng đường và sẵn sàng vươn tầm mới.",
        "rev": "Còn thiếu mảnh ghép cuối cùng hoặc chưa chịu đóng gói gọn gàng việc đang làm dở.",
        "tip": "Chốt hạ 1 mục tiêu đang ở 90% để tận hưởng cảm giác hoàn thành trọn vẹn."
    },
    {
        "id": 22,
        "suit": "wands",
        "num": "A",
        "en": "Ace of Wands",
        "vi": "Át Gậy",
        "sym": "🔥",
        "up": "Tia lửa cảm hứng bùng nổ, ý tưởng mới đầy nhiệt huyết và thời điểm vàng để khởi động.",
        "rev": "Ý tưởng còn mơ hồ, tụt mood khởi đầu hoặc bị trì hoãn trước vạch xuất phát.",
        "tip": "Ghi ngay ý tưởng vừa lóe lên và làm bước nháp đầu tiên trong hôm nay."
    },
    {
        "id": 23,
        "suit": "wands",
        "num": "2",
        "en": "Two of Wands",
        "vi": "2 Gậy",
        "sym": "🧭",
        "up": "Tầm nhìn xa, lập kế hoạch chiến lược và đứng trước lựa chọn mở rộng chân trời mới.",
        "rev": "Ngại bước ra khỏi vùng an toàn, kế hoạch còn thiếu thực tế hoặc sợ rủi ro.",
        "tip": "Vẽ nhanh lộ trình 2–3 bước cho kế hoạch sắp tới thay vì chỉ nghĩ trong đầu."
    },
    {
        "id": 24,
        "suit": "wands",
        "num": "3",
        "en": "Three of Wands",
        "vi": "3 Gậy",
        "sym": "⛵",
        "up": "Bước đầu đã đi đúng hướng, cơ hội mở rộng và tín hiệu tích cực đang tiến về phía bạn.",
        "rev": "Kết quả đến chậm hơn dự kiến hoặc cần rà lại khâu chuẩn bị để tránh trục trặc.",
        "tip": "Kiên nhẫn chờ quả ngọt đồng thời chuẩn bị sẵn phương án mở rộng tiếp theo."
    },
    {
        "id": 25,
        "suit": "wands",
        "num": "4",
        "en": "Four of Wands",
        "vi": "4 Gậy",
        "sym": "🎊",
        "up": "Ăn mừng cột mốc đẹp, không khí ấm áp, ổn định và cảm giác thuộc về đầy vui vẻ.",
        "rev": "Niềm vui bị trì hoãn nhẹ hoặc bầu không khí xung quanh đang hơi thiếu gắn kết.",
        "tip": "Dành thời gian ăn mừng một cột mốc nhỏ cùng bạn bè hoặc tự thưởng nhẹ."
    },
    {
        "id": 26,
        "suit": "wands",
        "num": "5",
        "en": "Five of Wands",
        "vi": "5 Gậy",
        "sym": "🥊",
        "up": "Cạnh tranh lành mạnh, nhiều ý kiến trái chiều hoặc va chạm nhỏ giúp rèn bản lĩnh.",
        "rev": "Né tránh xung đột cần giải quyết, hoặc kiệt sức vì tranh cãi vụn vặt không đáng.",
        "tip": "Đừng sa đà tranh hơn thua lời nói; tập trung chứng minh bằng kết quả."
    },
    {
        "id": 27,
        "suit": "wands",
        "num": "6",
        "en": "Six of Wands",
        "vi": "6 Gậy",
        "sym": "🏆",
        "up": "Chiến thắng vẻ vang, được công nhận công sức và tự tin tỏa sáng trước mọi người.",
        "rev": "Tự ti vì chưa thấy lời khen, hoặc quá để tâm vào đánh giá bên ngoài.",
        "tip": "Tự công nhận nỗ lực của mình trước, sự tự tin sẽ tự kéo thành quả tới."
    },
    {
        "id": 28,
        "suit": "wands",
        "num": "7",
        "en": "Seven of Wands",
        "vi": "7 Gậy",
        "sym": "🛡️",
        "up": "Giữ vững lập trường trước áp lực; bạn đang ở thế chủ động nếu không bỏ cuộc.",
        "rev": "Thấy bị quá tải, muốn nhượng bộ quá sớm hoặc phòng thủ quá mức không cần thiết.",
        "tip": "Bảo vệ khung giờ tập trung của bạn, đừng để việc lặt vặt chen ngang."
    },
    {
        "id": 29,
        "suit": "wands",
        "num": "8",
        "en": "Eight of Wands",
        "vi": "8 Gậy",
        "sym": "☄️",
        "up": "Mọi thứ diễn ra cực nhanh, tin tức tới dồn dập và tiến độ bật vọt không kịp trở tay.",
        "rev": "Vội vàng gây nhầm lẫn, tin tức bị chậm trễ hoặc mất nhịp vì chạy quá nhanh.",
        "tip": "Tranh thủ luồng năng lượng nhanh này để xử lý gọn hết các việc nhỏ đang tồn."
    },
    {
        "id": 30,
        "suit": "wands",
        "num": "9",
        "en": "Nine of Wands",
        "vi": "9 Gậy",
        "sym": "🧱",
        "up": "Mệt rồi nhưng đích đã ngay trước mặt — sức bền và kinh nghiệm sẽ đưa bạn về đích.",
        "rev": "Kiệt sức, cảnh giác quá mức hoặc muốn buông tay ngay sát phút chót.",
        "tip": "Nghỉ lấy hơi 15 phút chứ đừng bỏ cuộc, chỉ còn một đoạn ngắn nữa thôi."
    },
    {
        "id": 31,
        "suit": "wands",
        "num": "10",
        "en": "Ten of Wands",
        "vi": "10 Gậy",
        "sym": "🎒",
        "up": "Đang gánh quá nhiều việc lên vai một mình, nặng nề nhưng vẫn cố ôm cho xong.",
        "rev": "Đã đến lúc san sẻ, cắt bớt gánh nặng không thuộc trách nhiệm của mình.",
        "tip": "Bỏ bớt ít nhất 1 đầu việc không gấp trong danh sách hôm nay cho nhẹ vai."
    },
    {
        "id": 32,
        "suit": "wands",
        "num": "Tiểu Đồng",
        "en": "Page of Wands",
        "vi": "Tiểu Đồng Gậy",
        "sym": "🕯️",
        "up": "Tò mò, háo hức khám phá, tin vui sáng tạo và năng lượng thử nghiệm mới mẻ.",
        "rev": "Cả thèm chóng chán, thiếu kiên nhẫn theo đuổi tới cùng hoặc hơi bốc đồng.",
        "tip": "Thử học hoặc làm một thứ mới mẻ với tâm thế vui vẻ, không áp lực."
    },
    {
        "id": 33,
        "suit": "wands",
        "num": "Hiệp Sĩ",
        "en": "Knight of Wands",
        "vi": "Hiệp Sĩ Gậy",
        "sym": "🐎",
        "up": "Xông pha quyết liệt, táo bạo, đầy sức hút và sẵn sàng hành động ngay lập tức.",
        "rev": "Nóng nảy, đốt cháy giai đoạn hoặc bắt đầu rầm rộ rồi bỏ lửng giữa chừng.",
        "tip": "Dùng sự máu lửa để bắt đầu, nhưng nhớ kiểm tra lại chi tiết nhỏ trước khi nộp."
    },
    {
        "id": 34,
        "suit": "wands",
        "num": "Nữ Hoàng",
        "en": "Queen of Wands",
        "vi": "Nữ Hoàng Gậy",
        "sym": "🌻",
        "up": "Tự tin, rạng rỡ, độc lập và thu hút mọi người bằng thần thái ấm áp, chủ động.",
        "rev": "Đang ghen tị ngầm, thiếu tự tin hoặc bị căng thẳng khiến khí chất chùng xuống.",
        "tip": "Chủ động lên tiếng và tin vào sức hút tự nhiên của chính mình."
    },
    {
        "id": 35,
        "suit": "wands",
        "num": "Vua",
        "en": "King of Wands",
        "vi": "Vua Gậy",
        "sym": "🦁",
        "up": "Tầm nhìn lãnh đạo, quyết đoán, truyền cảm hứng và làm chủ cuộc chơi lớn.",
        "rev": "Độc đoán, nóng tính hoặc đặt kỳ vọng quá cao gây áp lực lên chính mình.",
        "tip": "Đứng ở góc nhìn tổng thể để điều phối công việc thay vì sa vào tiểu tiết."
    },
    {
        "id": 36,
        "suit": "cups",
        "num": "A",
        "en": "Ace of Cups",
        "vi": "Át Cúp",
        "sym": "🏆",
        "up": "Cảm xúc dạt dào, khởi đầu tình cảm đẹp, lòng rộng mở và sự chữa lành dịu êm.",
        "rev": "Kìm nén cảm xúc, cạn kiệt tình cảm hoặc chưa sẵn sàng mở lòng đón điều mới.",
        "tip": "Cho phép bản thân cảm nhận trọn vẹn niềm vui nhỏ thay vì cố tỏ ra cứng cỏi."
    },
    {
        "id": 37,
        "suit": "cups",
        "num": "2",
        "en": "Two of Cups",
        "vi": "2 Cúp",
        "sym": "🥂",
        "up": "Sự đồng điệu, thấu hiểu hai chiều, tình bạn/tình yêu gắn kết hoặc hợp tác ăn ý.",
        "rev": "Hiểu lầm nhỏ, lệch nhịp giao tiếp hoặc mất cân bằng giữa cho và nhận.",
        "tip": "Chủ động nhắn một lời chân thành để giữ ấm mối quan hệ bạn trân quý."
    },
    {
        "id": 38,
        "suit": "cups",
        "num": "3",
        "en": "Three of Cups",
        "vi": "3 Cúp",
        "sym": "🎉",
        "up": "Hội ngộ bạn bè, chia sẻ niềm vui, hỗ trợ từ tập thể và bầu không khí dễ chịu.",
        "rev": "Mệt vì giao tiếp quá nhiều, thị phi nhỏ trong nhóm hoặc thấy lạc lõng giữa đám đông.",
        "tip": "Rủ bạn thân đi cà phê, tám chuyện nhẹ nhàng hoặc cùng nhau học nhóm."
    },
    {
        "id": 39,
        "suit": "cups",
        "num": "4",
        "en": "Four of Cups",
        "vi": "4 Cúp",
        "sym": "🌧️",
        "up": "Hơi chán nản, thờ ơ với xung quanh nên dễ bỏ lỡ cơ hội hay điều tốt đẹp ngay trước mắt.",
        "rev": "Bắt đầu thoát khỏi trạng thái ù lì, lấy lại hứng thú và sẵn sàng đón cơ hội mới.",
        "tip": "Đổi không gian học/làm việc để đánh thức lại cảm hứng đang ngủ quên."
    },
    {
        "id": 40,
        "suit": "cups",
        "num": "5",
        "en": "Five of Cups",
        "vi": "5 Cúp",
        "sym": "💧",
        "up": "Tiếc nuối chuyện đã lỡ mà quên quay lại nhìn những điều tốt đẹp vẫn còn nguyên vẹn.",
        "rev": "Chấp nhận quá khứ, nguôi ngoai dần và bắt đầu nhìn về phía trước nhẹ nhõm hơn.",
        "tip": "Liệt kê 2 thứ vẫn đang ổn lúc này thay vì cứ nhìn mãi vào 1 điểm chưa trọn vẹn."
    },
    {
        "id": 41,
        "suit": "cups",
        "num": "6",
        "en": "Six of Cups",
        "vi": "6 Cúp",
        "sym": "🧸",
        "up": "Hoài niệm ngọt ngào, ký ức đẹp, sự hồn nhiên hoặc kết nối lại với người cũ/điều quen thuộc.",
        "rev": "Mắc kẹt trong quá khứ quá lâu, khó buông kỷ niệm cũ để sống cho hiện tại.",
        "tip": "Ôm ấp đứa trẻ bên trong bằng một món đồ ăn vặt hay bản nhạc quen bạn thích."
    },
    {
        "id": 42,
        "suit": "cups",
        "num": "7",
        "en": "Seven of Cups",
        "vi": "7 Cúp",
        "sym": "🫧",
        "up": "Quá nhiều lựa chọn và mộng mơ bay bổng — coi chừng rối mắt không chọn nổi cái nào.",
        "rev": "Tỉnh táo hơn, cắt bỏ bớt ảo mộng và nhìn rõ lựa chọn nào thực tế nhất.",
        "tip": "Gạch bỏ bớt lựa chọn phụ, chỉ giữ lại đúng 1–2 hướng khả thi nhất để làm."
    },
    {
        "id": 43,
        "suit": "cups",
        "num": "8",
        "en": "Eight of Cups",
        "vi": "8 Cúp",
        "sym": "🚶",
        "up": "Can đảm rời bỏ điều không còn mang lại ý nghĩa để đi tìm chân trời sâu sắc hơn.",
        "rev": "Lấn cấn đi hay ở, sợ thay đổi nên vẫn cố bám víu vào thứ đã nhạt nhòa.",
        "tip": "Nếu một việc cứ làm bạn tụt năng lượng mãi, hãy xem lại xem đã đến lúc buông chưa."
    },
    {
        "id": 44,
        "suit": "cups",
        "num": "9",
        "en": "Nine of Cups",
        "vi": "9 Cúp",
        "sym": "🌟",
        "up": "Lá bài điều ước! Hài lòng, trọn vẹn cảm xúc, tận hưởng thành quả và niềm vui cá nhân.",
        "rev": "Chạy theo thỏa mãn ngắn hạn nhưng sâu bên trong vẫn thấy hơi trống rỗng.",
        "tip": "Gửi ra một điều ước cụ thể cho tuần này và tự hào về những gì bạn đã làm được."
    },
    {
        "id": 45,
        "suit": "cups",
        "num": "10",
        "en": "Ten of Cups",
        "vi": "10 Cúp",
        "sym": "🌈",
        "up": "Hạnh phúc trọn vẹn, bình yên trong gia đình/tình cảm và sự viên mãn lâu dài.",
        "rev": "Kỳ vọng vào hình mẫu hoàn hảo quá mức khiến bạn quên trân trọng hạnh phúc giản dị.",
        "tip": "Hỏi thăm người thân hoặc lưu giữ một khoảnh khắc bình yên đáng nhớ hôm nay."
    },
    {
        "id": 46,
        "suit": "cups",
        "num": "Tiểu Đồng",
        "en": "Page of Cups",
        "vi": "Tiểu Đồng Cúp",
        "sym": "🐟",
        "up": "Tin nhắn dễ thương, cảm hứng nghệ thuật bất ngờ, tâm hồn mộng mơ và trực giác trong trẻo.",
        "rev": "Nhạy cảm quá mức, dễ tự ái hoặc trốn tránh thực tế bằng mơ mộng.",
        "tip": "Đừng phớt lờ những ý tưởng sáng tạo hơi lạ vừa thoáng qua đầu bạn."
    },
    {
        "id": 47,
        "suit": "cups",
        "num": "Hiệp Sĩ",
        "en": "Knight of Cups",
        "vi": "Hiệp Sĩ Cúp",
        "sym": "🦢",
        "up": "Lãng mạn, duyên dáng, đi theo tiếng gọi trái tim và mang đến lời mời đầy thiện chí.",
        "rev": "Tâm trạng thất thường, lý tưởng hóa quá đà hoặc hứa hẹn nhiều mà làm chưa tới.",
        "tip": "Làm việc với sự dịu dàng nhưng vẫn nhớ neo mình vào thực tế rõ ràng."
    },
    {
        "id": 48,
        "suit": "cups",
        "num": "Nữ Hoàng",
        "en": "Queen of Cups",
        "vi": "Nữ Hoàng Cúp",
        "sym": "🐚",
        "up": "Thấu cảm sâu sắc, trực giác chuẩn xác, dịu dàng lắng nghe và nuôi dưỡng cảm xúc lành mạnh.",
        "rev": "Ôm hết cảm xúc của người khác vào lòng dẫn đến quá tải, mất ranh giới cá nhân.",
        "tip": "Giữ lòng tốt nhưng vẫn đặt ranh giới mềm để bảo vệ bình yên của chính mình."
    },
    {
        "id": 49,
        "suit": "cups",
        "num": "Vua",
        "en": "King of Cups",
        "vi": "Vua Cúp",
        "sym": "🌊",
        "up": "Chín chắn cảm xúc, điềm đạm giữa sóng gió, vừa thấu hiểu vừa giữ được sự vững vàng.",
        "rev": "Dồn nén cảm xúc bên trong, lạnh lùng phòng thủ hoặc để tâm trạng ngầm chi phối.",
        "tip": "Khi gặp chuyện căng, hít thở sâu để phản hồi điềm tĩnh thay vì phản ứng vội."
    },
    {
        "id": 50,
        "suit": "swords",
        "num": "A",
        "en": "Ace of Swords",
        "vi": "Át Kiếm",
        "sym": "🗡️",
        "up": "Tư duy bừng sáng, sự thật rõ nét, quyết định sắc bén cắt phăng mọi sự mơ hồ.",
        "rev": "Đầu óc rối bời, giao tiếp dễ hiểu lầm hoặc chưa đủ dữ kiện để chốt quyết định.",
        "tip": "Tóm tắt vấn đề đang rối vào đúng 1 câu ngắn gọn để nhìn ra cốt lõi."
    },
    {
        "id": 51,
        "suit": "swords",
        "num": "2",
        "en": "Two of Swords",
        "vi": "2 Kiếm",
        "sym": "🙈",
        "up": "Đứng ngã ba đường khó chọn, tạm bịt mắt né tránh vì hai lựa chọn đều ngang sức.",
        "rev": "Bế tắc sắp vỡ, thông tin thêm xuất hiện giúp bạn bắt buộc phải đưa ra quyết định.",
        "tip": "Đặt bảng ưu – nhược điểm ra giấy rồi chốt luôn thay vì giữ thế lửng lơ."
    },
    {
        "id": 52,
        "suit": "swords",
        "num": "3",
        "en": "Three of Swords",
        "vi": "3 Kiếm",
        "sym": "💔",
        "up": "Sự thật hơi nhói lòng, thất vọng hoặc tổn thương cần được gọi tên thẳng thắn để lành.",
        "rev": "Vết thương đang khép miệng, dần buông được nỗi buồn và học cách tự tha thứ.",
        "tip": "Đừng kìm nén nếu thấy buồn; cho phép mình thở ra nhẹ nhàng rồi bước tiếp."
    },
    {
        "id": 53,
        "suit": "swords",
        "num": "4",
        "en": "Four of Swords",
        "vi": "4 Kiếm",
        "sym": "🛌",
        "up": "Nghỉ ngơi phục hồi, tạm ngắt kết nối và nạp lại pin cho trí não trước chặng mới.",
        "rev": "Cố gồng làm tiếp khi não đã quá tải, hoặc nghỉ quá lâu thành trì trệ.",
        "tip": "Chợp mắt 20 phút hoặc rời khỏi màn hình một lúc để đầu óc hồi sức."
    },
    {
        "id": 54,
        "suit": "swords",
        "num": "5",
        "en": "Five of Swords",
        "vi": "5 Kiếm",
        "sym": "⚔️",
        "up": "Thắng một cuộc tranh cãi nhưng lại mất hòa khí; coi chừng cái tôi đẩy mọi thứ đi quá xa.",
        "rev": "Muốn giảng hòa, rút khỏi cuộc chiến vô nghĩa và chọn bình yên thay vì thắng thua.",
        "tip": "Hỏi bản thân: việc này cần đúng – sai hay cần bình yên và kết quả tốt?"
    },
    {
        "id": 55,
        "suit": "swords",
        "num": "6",
        "en": "Six of Swords",
        "vi": "6 Kiếm",
        "sym": "🛶",
        "up": "Rời vùng nước động sang bến bờ yên ả hơn; quá trình chuyển giao chậm nhưng an toàn.",
        "rev": "Chưa dứt hẳn được chuyện cũ nên vẫn mang hành lý nặng nề theo sang giai đoạn mới.",
        "tip": "Bước từng bước nhỏ rời khỏi thứ gây mệt mỏi — bạn đang đi đúng hướng rồi."
    },
    {
        "id": 56,
        "suit": "swords",
        "num": "7",
        "en": "Seven of Swords",
        "vi": "7 Kiếm",
        "sym": "🦊",
        "up": "Mẹo thông minh, làm việc độc lập kín đáo — hoặc cảnh báo ai đó chưa nói hết sự thật.",
        "rev": "Bí mật lộ diện, nhận ra cách đi đường tắt không ổn và chọn quay lại đường thẳng.",
        "tip": "Làm việc khôn ngoan, có chiến thuật nhưng vẫn giữ sự minh bạch với bản thân."
    },
    {
        "id": 57,
        "suit": "swords",
        "num": "8",
        "en": "Eight of Swords",
        "vi": "8 Kiếm",
        "sym": "🕸️",
        "up": "Cảm giác bị kẹt lối nhưng thực ra phần lớn rào cản đến từ suy nghĩ tự giới hạn.",
        "rev": "Tự tháo băng bịt mắt, nhận ra mình vẫn luôn có lựa chọn và quyền chủ động.",
        "tip": "Kiểm tra lại nỗi sợ đang cản bạn — thử bước 1 bước nhỏ sẽ thấy nó không đáng sợ đâu."
    },
    {
        "id": 58,
        "suit": "swords",
        "num": "9",
        "en": "Nine of Swords",
        "vi": "9 Kiếm",
        "sym": "🌃",
        "up": "Lo âu về đêm, suy nghĩ vòng lặp quá đà khiến chuyện nhỏ bị phóng đại trong đầu.",
        "rev": "Cơn lo bắt đầu hạ nhiệt, dám chia sẻ với người khác và thấy mọi chuyện dễ thở hơn.",
        "tip": "Đừng giải quyết vấn đề lúc quá khuya; ngủ một giấc rồi sáng mai đầu tỉnh tính tiếp."
    },
    {
        "id": 59,
        "suit": "swords",
        "num": "10",
        "en": "Ten of Swords",
        "vi": "10 Kiếm",
        "sym": "🌄",
        "up": "Chạm đáy của một giai đoạn căng thẳng — tin tốt là tệ nhất đã qua, bình minh đang lên.",
        "rev": "Đang hồi phục dần sau cú sốc hoặc cố kéo dài một chuyện đáng lẽ đã kết thúc.",
        "tip": "Khép hẳn chương cũ lại, hít sâu và coi ngày mai là một trang giấy trắng."
    },
    {
        "id": 60,
        "suit": "swords",
        "num": "Tiểu Đồng",
        "en": "Page of Swords",
        "vi": "Tiểu Đồng Kiếm",
        "sym": "🪶",
        "up": "Đầu óc sắc sảo, ham học hỏi, nhạy tin tức và thích đặt câu hỏi đào sâu vấn đề.",
        "rev": "Nói nhanh hơn nghĩ, nghe tin đồn chưa kiểm chứng hoặc hay bắt bẻ vụn vặt.",
        "tip": "Kiểm chứng kỹ thông tin và ghi chú lại những câu hỏi hay bạn vừa nảy ra."
    },
    {
        "id": 61,
        "suit": "swords",
        "num": "Hiệp Sĩ",
        "en": "Knight of Swords",
        "vi": "Hiệp Sĩ Kiếm",
        "sym": "🌪️",
        "up": "Tốc độ suy nghĩ và hành động cực nhanh, nói thẳng làm gọn, bứt phá mạnh mẽ.",
        "rev": "Hấp tấp, lời nói quá sắc làm tổn thương người khác hoặc chạy nhanh quên nhìn đường.",
        "tip": "Giữ sự sắc bén để giải quyết việc khó, nhưng nói chậm lại 1 nhịp cho mềm mỏng."
    },
    {
        "id": 62,
        "suit": "swords",
        "num": "Nữ Hoàng",
        "en": "Queen of Swords",
        "vi": "Nữ Hoàng Kiếm",
        "sym": "❄️",
        "up": "Tỉnh táo, độc lập, ranh giới sắc nét và đánh giá vấn đề khách quan không bị dắt mũi.",
        "rev": "Hơi khắt khe, lạnh lùng quá mức hoặc để trải nghiệm cũ làm mình đa nghi.",
        "tip": "Nói rõ mong muốn của bạn một cách ngắn gọn, lịch sự và dứt khoát."
    },
    {
        "id": 63,
        "suit": "swords",
        "num": "Vua",
        "en": "King of Swords",
        "vi": "Vua Kiếm",
        "sym": "🦅",
        "up": "Trí tuệ đỉnh cao, tư duy logic chuẩn mực, công tâm và ra quyết định đầy uy quyền.",
        "rev": "Lý trí hóa mọi thứ đến mức thiếu ấm áp, hoặc dùng lập luận để bảo vệ cái sai.",
        "tip": "Dựa vào dữ liệu, logic và nguyên tắc rõ ràng cho quyết định quan trọng hôm nay."
    },
    {
        "id": 64,
        "suit": "pentacles",
        "num": "A",
        "en": "Ace of Pentacles",
        "vi": "Át Tiền",
        "sym": "🪙",
        "up": "Hạt giống thịnh vượng, cơ hội thực tế về tiền bạc, học tập hoặc một khởi đầu rất bền.",
        "rev": "Cơ hội bị chậm, kế hoạch tài chính thiếu chắc chắn hoặc chần chừ nên lỡ nhịp.",
        "tip": "Nắm ngay cơ hội thực tế đang ở trước mắt và đầu tư công sức đều đặn cho nó."
    },
    {
        "id": 65,
        "suit": "pentacles",
        "num": "2",
        "en": "Two of Pentacles",
        "vi": "2 Tiền",
        "sym": "♾️",
        "up": "Xoay xở khéo léo giữa nhiều đầu việc, giữ cân bằng linh hoạt giữa học, chơi và ví tiền.",
        "rev": "Quá tải vì tung hứng quá nhiều thứ cùng lúc, lịch trình dễ bị rối nhịp.",
        "tip": "Sắp xếp lại khung giờ trong ngày cho gọn, đừng làm 2 việc nặng cùng 1 lúc."
    },
    {
        "id": 66,
        "suit": "pentacles",
        "num": "3",
        "en": "Three of Pentacles",
        "vi": "3 Tiền",
        "sym": "🏛️",
        "up": "Làm việc nhóm ăn ý, rèn tay nghề lên trình và công sức tỉ mỉ được mọi người đánh giá cao.",
        "rev": "Phối hợp thiếu nhịp nhàng, mạnh ai nấy làm hoặc chưa chăm chút đủ chất lượng.",
        "tip": "Chủ động trao đổi tiến độ với đồng đội hoặc nâng chuẩn kỹ lưỡng cho sản phẩm của bạn."
    },
    {
        "id": 67,
        "suit": "pentacles",
        "num": "4",
        "en": "Four of Pentacles",
        "vi": "4 Tiền",
        "sym": "🔐",
        "up": "Giữ chặt an toàn, tiết kiệm tốt — nhưng coi chừng quá khư khư mà bỏ lỡ cơ hội mở rộng.",
        "rev": "Bắt đầu cởi mở hơn trong chi tiêu/chia sẻ, hoặc cảnh báo chi tiêu hơi quá tay.",
        "tip": "Giữ kỷ luật tài chính nhưng vẫn hào phóng vừa đủ cho trải nghiệm đáng giá."
    },
    {
        "id": 68,
        "suit": "pentacles",
        "num": "5",
        "en": "Five of Pentacles",
        "vi": "5 Tiền",
        "sym": "🌨️",
        "up": "Giai đoạn hơi eo hẹp về tài chính, sức khỏe hoặc tinh thần — đừng ngại tìm sự hỗ trợ ngay bên cạnh.",
        "rev": "Khó khăn bắt đầu lùi lại, tìm thấy nguồn trợ giúp và dần phục hồi ổn định.",
        "tip": "Đừng cố gồng một mình; cứ mở lời nhờ giúp đỡ hoặc ưu tiên chăm sóc sức khỏe trước."
    },
    {
        "id": 69,
        "suit": "pentacles",
        "num": "6",
        "en": "Six of Pentacles",
        "vi": "6 Tiền",
        "sym": "🎁",
        "up": "Cho và nhận hài hòa, sự hào phóng, được giúp đỡ đúng lúc hoặc nhận thưởng xứng đáng.",
        "rev": "Cho đi quá mức dẫn đến thiệt thòi, hoặc mối quan hệ đang hơi lệch cán cân lợi ích.",
        "tip": "Sẵn lòng giúp người khác trong khả năng và vui vẻ đón nhận sự hỗ trợ khi cần."
    },
    {
        "id": 70,
        "suit": "pentacles",
        "num": "7",
        "en": "Seven of Pentacles",
        "vi": "7 Tiền",
        "sym": "🌱",
        "up": "Đứng lại đánh giá thành quả sau thời gian gieo trồng; kiên nhẫn chăm thêm chút nữa là hái quả.",
        "rev": "Sốt ruột vì chưa thấy kết quả ngay, hoặc cần đổi chiến lược cho chỗ đầu tư kém hiệu quả.",
        "tip": "Nhìn lại tiến độ tuần qua để xem phần nào hiệu quả nhất mà tiếp tục bồi đắp."
    },
    {
        "id": 71,
        "suit": "pentacles",
        "num": "8",
        "en": "Eight of Pentacles",
        "vi": "8 Tiền",
        "sym": "🛠️",
        "up": "Chăm chỉ mài giũa từng chi tiết, học sâu làm kỹ — kỷ luật mỗi ngày sẽ tạo ra đẳng cấp.",
        "rev": "Làm qua loa cho xong, chán lặp đi lặp lại hoặc cầu toàn quá mức thành chậm tiến độ.",
        "tip": "Đào sâu luyện kỹ đúng 1 kỹ năng trọng tâm hôm nay thay vì học lan man."
    },
    {
        "id": 72,
        "suit": "pentacles",
        "num": "9",
        "en": "Nine of Pentacles",
        "vi": "9 Tiền",
        "sym": "🦚",
        "up": "Độc lập, tự chủ, sang xịn và tận hưởng trọn vẹn thành quả do chính tay mình gây dựng.",
        "rev": "Làm việc quá sức quên tận hưởng, hoặc đang phụ thuộc nhẹ vào bên ngoài.",
        "tip": "Tự thưởng cho sự nỗ lực của bản thân một khoảnh khắc thật chất lượng và thư thái."
    },
    {
        "id": 73,
        "suit": "pentacles",
        "num": "10",
        "en": "Ten of Pentacles",
        "vi": "10 Tiền",
        "sym": "🏰",
        "up": "Nền tảng vững bền lâu dài, sự đủ đầy, gia đình hậu thuẫn và thành tựu có giá trị bền vững.",
        "rev": "Lo toan ngắn hạn, bất đồng nhỏ trong gia đình hoặc nền tảng cần được củng cố lại.",
        "tip": "Ưu tiên những thói quen tạo giá trị dài hạn cho 6 tháng – 1 năm tới."
    },
    {
        "id": 74,
        "suit": "pentacles",
        "num": "Tiểu Đồng",
        "en": "Page of Pentacles",
        "vi": "Tiểu Đồng Tiền",
        "sym": "📘",
        "up": "Tinh thần cầu tiến, tập trung học tập nghiêm túc, tin vui về học hành/công việc thực tế.",
        "rev": "Mất tập trung, hay trì hoãn việc học hoặc thiếu kế hoạch thực thi cụ thể.",
        "tip": "Mở tài liệu ra học chắc từng phần nhỏ, hôm nay cực hợp để nạp kiến thức mới."
    },
    {
        "id": 75,
        "suit": "pentacles",
        "num": "Hiệp Sĩ",
        "en": "Knight of Pentacles",
        "vi": "Hiệp Sĩ Tiền",
        "sym": "🐢",
        "up": "Chậm mà chắc, bền bỉ, đáng tin cậy và làm việc gì cũng đi đến nơi đến chốn.",
        "rev": "Bị cứng nhắc, chán nản với lịch trình lặp lại hoặc hơi bảo thủ ngại đổi mới.",
        "tip": "Kiên trì theo đúng kế hoạch từng bước — tốc độ đều đặn luôn thắng nước rút vội vã."
    },
    {
        "id": 76,
        "suit": "pentacles",
        "num": "Nữ Hoàng",
        "en": "Queen of Pentacles",
        "vi": "Nữ Hoàng Tiền",
        "sym": "🪴",
        "up": "Chu đáo, thực tế, giỏi thu vén cả công việc lẫn đời sống ấm cúng, đủ đầy.",
        "rev": "Ôm đồm chăm lo mọi thứ mà quên tự chăm sóc sức khỏe và không gian riêng của mình.",
        "tip": "Dọn gọn góc học tập và ăn một bữa đủ chất để giữ phong độ ổn định."
    },
    {
        "id": 77,
        "suit": "pentacles",
        "num": "Vua",
        "en": "King of Pentacles",
        "vi": "Vua Tiền",
        "sym": "💎",
        "up": "Vững vàng, quản lý xuất sắc, tài chính hanh thông và biến mọi kế hoạch thành kết quả chắc chắn.",
        "rev": "Quá đặt nặng vật chất, bướng bỉnh giữ cách cũ hoặc thiếu linh hoạt khi cần xoay chuyển.",
        "tip": "Kiểm soát tốt thời gian lẫn ngân sách hôm nay — bạn đang nắm thế rất vững."
    }
];

  const PERSONA_PACKS = [
    { id: 'soft', name: 'Chữa lành', btnLabel: '🌸 Chữa lành', icon: '🌸', price: 0, desc: 'Nhẹ nhàng, cổ vũ từng bước nhỏ.' },
    { id: 'spicy', name: 'Mỏ hỗn', btnLabel: '🌶️ Mỏ hỗn', icon: '🌶️', price: 0, desc: 'Cà khịa cực gắt cho tỉnh ngủ chạy deadline.' },
    { id: 'royal', name: 'Quý Tộc Sang Chảnh', btnLabel: '👑 Quý tộc', icon: '👑', price: 150, desc: 'Phong thái tiểu thư/công tước kiêu kỳ, trà chiều.' },
    { id: 'wuxia', name: 'Kiếm Hiệp Cổ Trang', btnLabel: '⚔️ Kiếm hiệp', icon: '⚔️', price: 180, desc: 'Thiếu hiệp bế quan tu luyện, chém bay ma đầu deadline.' },
    { id: 'mystic', name: 'Tiên Tri Vũ Trụ', btnLabel: '🔮 Tiên tri', icon: '🔮', price: 200, desc: 'Tần số năng lượng, Tarot & tín hiệu từ các vì sao.' }
  ];

  const EXTRA_DIALOGUES = {
    royal: {
      greet: [
        'Chào tiểu thư, hôm nay chúng ta sẽ xử lý lịch trình thật tao nhã chứ? 👑',
        'Trà chiều đã sẵn sàng, mời người đặt bút khai mở danh sách việc hôm nay 🫖✨',
        'Đẳng cấp quý tộc là vừa làm xong việc sớm vừa giữ khí chất sang chảnh đó!'
      ],
      done: [
        'Tuyệt mỹ! Đúng là phong thái của bậc danh gia vọng tộc 👑✨',
        'Một nét gạch quá thanh lịch, xứng đáng thưởng thêm bánh macaron!',
        'Quá xuất sắc, cả vương quốc phải cúi chào tốc độ này của người!'
      ],
      bossDone: [
        'CHẤN ĐỘNG HOÀNG GIA! Boss cuối đã quỳ gối trước khí chất của người!! 👑🎉'
      ],
      lowEnergyWarn: 'Khí sắc người hôm nay hơi mệt rồi, đừng ôm đồm thêm kẻo mất phong thái quý tộc nha 🫖',
      forgive: 'Một bậc quý tộc luôn biết cách nghỉ ngơi đúng lúc. Ta đã dời mọi việc sang ngày mai rồi ☁️👑',
      sulk: 'Hừm, có kèo đã dời 3 lần rồi đó... Xin người nể mặt vương miện mà xử lý giúp ta nha 😤👑',
      poke: [
        'Ồ kìa, chọt nhẹ thôi kẻo nhăn bộ váy lụa của ta đó nha 👑✨',
        'Người có chuyện cần bẩm báo hay đang lấy ta ra giải khuây vậy? 💅',
        'Xong sớm việc hôm nay đi, ta mời người dự tiệc trà hoàng gia 🫖'
      ]
    },
    wuxia: {
      greet: [
        'Thiếu hiệp đã xuất quan! Hôm nay ta cùng chém bay đám ma đầu deadline nào ⚔️',
        'Giang hồ hiểm ác, mau mở bí kíp lịch trình ra luyện công thôi!',
        'Nội công của thiếu hiệp hôm nay rất vượng, hợp để bế quan tu luyện 🔥'
      ],
      done: [
        'Một chiêu chí mạng! Công lực của thiếu hiệp lại tăng thêm một tầng ⚔️✨',
        'Hảo công phu! Chém gọn một kèo sạch sẽ không tì vết!',
        'Đa tạ thiếu hiệp đã ra tay tương trợ, giang hồ nể phục!'
      ],
      bossDone: [
        'THIÊN HẠ ĐỆ NHẤT! Đại Ma Đầu Boss Cuối đã bị thiếu hiệp thu phục hoàn toàn!! ⚔️🏆'
      ],
      lowEnergyWarn: 'Nội lực thiếu hiệp chỉ còn 1 thành, cưỡng ép luyện thêm e rằng tẩu hỏa nhập ma đó! 🍵',
      forgive: 'Quân tử báo thù mười năm chưa muộn! Tại hạ đã dời kèo sang ngày mai, mời thiếu hiệp điều tức dưỡng sức 🌙',
      sulk: 'Thiếu hiệp ơi, tên tiểu yêu này hẹn đánh 3 lần rồi chưa hạ là sao vậy?! 😤⚔️',
      poke: [
        'Khoan đã thiếu hiệp! Đừng điểm huyệt tại hạ nữa, nhột muốn nội thương luôn! 😆',
        'Cầm kiếm lên tick một việc đi rồi ta cùng đàm đạo tiếp ⚔️',
        'Khí chất thiếu hiệp hôm nay sáng rực như ánh trăng trên đỉnh Hoa Sơn ✨'
      ]
    },
    mystic: {
      greet: [
        'Tần số năng lượng hôm nay rất sáng — vũ trụ báo tin bạn sắp làm nên chuyện 🔮✨',
        'Các vì sao đã xếp thẳng hàng rồi, mở sổ lên đón tín hiệu tốt lành nha 🌙',
        'Sao Thủy hết nghịch hành rồi, hôm nay làm việc gì cũng hanh thông bất ngờ!'
      ],
      done: [
        'Tín hiệu vũ trụ xác nhận: bạn vừa mở khóa thêm một tầng may mắn mới! 🔮✨',
        'Hào quang năng suất tỏa sáng rực rỡ luôn rồi đó 🌟',
        'Quả ngọt đến rất nhanh, vũ trụ đang vỗ tay rào rào cho bạn nè!'
      ],
      bossDone: [
        'LÁ BÀI THE SUN RỰC RỠ!! Bạn vừa chinh phục Boss Cuối ngoạn mục ngoài tiên tri!! ☀️🔮'
      ],
      lowEnergyWarn: 'Từ trường hôm nay hơi trầm, vũ trụ khuyên bạn chỉ nên làm việc nhẹ nhàng thôi nha 🌙',
      forgive: 'Mọi thứ đều có thời điểm hoàn hảo của nó. Các vì sao đã dời giúp bạn sang ngày mai rồi ✨',
      sulk: 'Quả cầu pha lê báo có việc bị trì hoãn 3 vòng trăng rồi đó... Phá lời nguyền ngay mai hen 🔮🥺',
      poke: [
        'Chạm nhẹ vào linh thú để nạp thêm +100% tần số may mắn nè ✨🔮',
        'Ta thấy trong tương lai 10 phút nữa bạn sẽ tick xong một việc cực gọn!',
        'Đừng lo lắng gì hết, trực giác của bạn hôm nay chuẩn lắm đó 🌙'
      ]
    }
  };

  /* -------------------------------------------------
     2. TRẠNG THÁI & LƯU TRỮ
     ------------------------------------------------- */
  function getTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function createDefaultPlaza() {
    return {
      bondPoints: 0,
      snacksFed: 0,
      shields: 0,
      shieldShards: 0,
      doubleCoinCharges: 0,
      freeFertilizers: 1,
      lastFreeTarotDate: '',
      tarotAllowReversed: true,
      tarotUnlocked: [],
      tarotCounts: {},
      lastReading: null,
      tarotHistory: [],
      lastWheel: null,
      pots: [null, null, null],
      pot4Unlocked: false,
      harvested: {},
      goldenHarvests: 0,
      unlockedPersonas: ['soft', 'spicy']
    };
  }

  /* Làm sạch dữ liệu đọc từ localStorage / đồng bộ Cloud: ép kiểu số, cắt về khoảng hợp lệ,
     bỏ chậu / lá bài / lượt đọc hỏng để UI không bao giờ hiện "NaN" hay vỡ. */
  function toInt(v, min, max, dflt) {
    const n = Number(v);
    if (!Number.isFinite(n)) return dflt;
    return Math.min(max, Math.max(min, Math.round(n)));
  }

  function cleanReading(r) {
    if (!r || typeof r !== 'object' || !Array.isArray(r.cards)) return null;
    const cards = r.cards
      .filter(c => c && Number.isInteger(Number(c.id)) && Number(c.id) >= 0 && Number(c.id) < TAROT_DECK.length)
      .map(c => ({
        id: Number(c.id),
        reversed: Boolean(c.reversed),
        isNew: Boolean(c.isNew),
        isClarifier: Boolean(c.isClarifier),
        pos: String(c.pos || 'Thông điệp')
      }));
    if (!cards.length) return null;
    let shadow = null;
    if (r.shadow && typeof r.shadow === 'object') {
      const sid = Number(r.shadow.id);
      if (Number.isInteger(sid) && sid >= 0 && sid < TAROT_DECK.length) {
        shadow = {
          id: sid,
          reversed: Boolean(r.shadow.reversed),
          revealed: Boolean(r.shadow.revealed)
        };
      }
    }
    return {
      date: String(r.date || ''),
      ts: toInt(r.ts, 0, 8.64e15, 0),
      count: cards.length,
      question: String(r.question || '').slice(0, 90),
      note: typeof r.note === 'string' ? r.note.slice(0, 400) : '',
      shadow: shadow,
      cards: cards
    };
  }

  function sanitizePlaza(m) {
    m.bondPoints = toInt(m.bondPoints, 0, 1e9, 0);
    m.snacksFed = toInt(m.snacksFed, 0, 1e9, 0);
    m.shields = toInt(m.shields, 0, 3, 0);
    m.shieldShards = toInt(m.shieldShards, 0, 1, 0);
    m.doubleCoinCharges = toInt(m.doubleCoinCharges, 0, 9999, 0);
    m.freeFertilizers = toInt(m.freeFertilizers, 0, 9999, 1);
    m.goldenHarvests = toInt(m.goldenHarvests, 0, 1e9, 0);
    m.lastFreeTarotDate = typeof m.lastFreeTarotDate === 'string' ? m.lastFreeTarotDate : '';
    m.tarotAllowReversed = m.tarotAllowReversed === false ? false : true;
    m.pot4Unlocked = Boolean(m.pot4Unlocked);

    const seen = new Set();
    m.tarotUnlocked = (Array.isArray(m.tarotUnlocked) ? m.tarotUnlocked : [])
      .map(Number)
      .filter(id => Number.isInteger(id) && id >= 0 && id < TAROT_DECK.length && !seen.has(id) && seen.add(id));

    const counts = {};
    if (m.tarotCounts && typeof m.tarotCounts === 'object') {
      Object.keys(m.tarotCounts).forEach(k => {
        const id = Number(k);
        if (Number.isInteger(id) && id >= 0 && id < TAROT_DECK.length) counts[id] = toInt(m.tarotCounts[k], 0, 1e9, 0);
      });
    }
    m.tarotCounts = counts;

    const harvested = {};
    if (m.harvested && typeof m.harvested === 'object') {
      Object.keys(m.harvested).forEach(k => {
        if (SEEDS.some(s => s.id === k) || BOTANICAL_DB[k]) harvested[k] = toInt(m.harvested[k], 0, 1e9, 0);
      });
    }
    m.harvested = harvested;

    const personaIds = PERSONA_PACKS.map(p => p.id);
    m.unlockedPersonas = (Array.isArray(m.unlockedPersonas) ? m.unlockedPersonas : [])
      .filter((id, i, arr) => personaIds.includes(id) && arr.indexOf(id) === i);
    if (!m.unlockedPersonas.includes('soft')) m.unlockedPersonas.push('soft');
    if (!m.unlockedPersonas.includes('spicy')) m.unlockedPersonas.push('spicy');

    m.lastReading = cleanReading(m.lastReading);
    m.tarotHistory = (Array.isArray(m.tarotHistory) ? m.tarotHistory : [])
      .map(cleanReading).filter(Boolean).slice(0, TAROT_HISTORY_MAX);

    m.lastWheel = (m.lastWheel && typeof m.lastWheel === 'object' && typeof m.lastWheel.full === 'string')
      ? { id: String(m.lastWheel.id || ''), full: m.lastWheel.full.slice(0, 160), ts: toInt(m.lastWheel.ts, 0, 8.64e15, 0) }
      : null;

    const targetLen = m.pot4Unlocked ? 4 : 3;
    const rawPots = Array.isArray(m.pots) ? m.pots : [];
    m.pots = [];
    for (let i = 0; i < targetLen; i++) {
      const p = rawPots[i];
      const seed = p && typeof p === 'object' ? SEEDS.find(s => s.id === p.seedId) : null;
      const readyAt = p ? Number(p.readyAt) : NaN;
      if (!seed || !Number.isFinite(readyAt)) { m.pots.push(null); continue; }
      let plantedAt = Number(p.plantedAt);
      if (!Number.isFinite(plantedAt) || plantedAt > readyAt) plantedAt = readyAt - seed.mins * 60 * 1000;
      m.pots.push({ seedId: seed.id, plantedAt, readyAt });
    }
    return m;
  }

  function loadPlaza() {
    try {
      const raw = localStorage.getItem(PLAZA_KEY);
      if (!raw) return createDefaultPlaza();
      const parsed = JSON.parse(raw);
      const def = createDefaultPlaza();
      const merged = Object.assign({}, def, parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {});
      return sanitizePlaza(merged);
    } catch (e) {
      return createDefaultPlaza();
    }
  }

  let plaza = loadPlaza();

  let saveWarned = false;
  function savePlaza() {
    try {
      localStorage.setItem(PLAZA_KEY, JSON.stringify(plaza));
      saveWarned = false;
    } catch (e) {
      if (!saveWarned) {
        saveWarned = true;
        toast('⚠️ Không lưu được Phố Xu: bộ nhớ trình duyệt đầy hoặc bị chặn. Hãy tải file sao lưu ngay!');
      }
    }
    updatePlazaBadges();
  }

  /* -------------------------------------------------
     3. TIỆN ÍCH CHUNG: VÍ XU, ÂM THANH, ESCAPE
     ------------------------------------------------- */
  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCoins() {
    if (typeof state !== 'undefined' && state && typeof state.coins === 'number') {
      return Math.max(0, Math.round(state.coins));
    }
    return 0;
  }

  function addCoins(delta) {
    if (typeof state === 'undefined' || !state) return;
    state.coins = Math.max(0, Math.round((Number(state.coins) || 0) + Number(delta || 0)));
    if (typeof saveState === 'function') saveState();
    if (typeof window.renderStatsAndTheme === 'function') window.renderStatsAndTheme();
    ['coinCount', 'shopCoins', 'kdCoinDisplay', 'id-gacha-coins', 'pzCoinTop'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = id === 'id-gacha-coins' ? `${state.coins} xu` : String(state.coins);
    });
  }

  function addXp(amount) {
    if (typeof state === 'undefined' || !state) return;
    state.xp = Math.max(0, Math.round((Number(state.xp) || 0) + Number(amount || 0)));
    if (typeof saveState === 'function') saveState();
    if (typeof window.renderStatsAndTheme === 'function') window.renderStatsAndTheme();
  }

  function getActiveMascotInfo() {
    const m = (typeof state !== 'undefined' && state && state.activeMascot) || 'bunny';
    if (m === 'swan') return { key: 'swan', name: 'Bé Thiên Nga', icon: '🦢' };
    if (m === 'seal') return { key: 'seal', name: 'Bé Hải Cẩu', icon: '🦭' };
    return { key: 'bunny', name: 'Bé Thỏ Múp', icon: '🐰' };
  }

  function getBondInfo() {
    const pts = Number(plaza.bondPoints || 0);
    const lv = Math.min(10, Math.floor(pts / 100) + 1);
    const cur = lv >= 10 ? 100 : (pts % 100);
    let title = BOND_TITLES[0].title;
    for (const b of BOND_TITLES) {
      if (lv >= b.lv) title = b.title;
    }
    return { lv, cur, pts, title };
  }

  function toast(msg) {
    if (typeof showToast === 'function') showToast(msg);
  }

  /* Cộng điểm Thân mật và báo khi lên cấp (trước đây chỉ nút cho ăn mới có thông báo) */
  function awardBond(points) {
    const before = getBondInfo();
    plaza.bondPoints = Math.max(0, Math.round(Number(plaza.bondPoints || 0) + Number(points || 0)));
    const after = getBondInfo();
    if (after.lv > before.lv) {
      setTimeout(() => {
        playPlazaSfx('win');
        toast(`💖 Thân mật lên Lv.${after.lv} — "${after.title}"!`);
      }, 1400);
    }
    return after;
  }

  let pzAudio = null;
  function playPlazaSfx(kind) {
    if (typeof state !== 'undefined' && state && state.sound === false) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!pzAudio) pzAudio = new AC();
      if (pzAudio.state === 'suspended' || pzAudio.state === 'interrupted') pzAudio.resume();
      const now = pzAudio.currentTime;

      if (kind === 'tick') {
        const o = pzAudio.createOscillator();
        const g = pzAudio.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(760, now);
        o.frequency.exponentialRampToValueAtTime(320, now + 0.03);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        o.connect(g); g.connect(pzAudio.destination);
        o.start(now); o.stop(now + 0.04);
      } else if (kind === 'munch') {
        [0, 0.14, 0.28].forEach((delay, idx) => {
          const o = pzAudio.createOscillator();
          const g = pzAudio.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(340 + idx * 70, now + delay);
          o.frequency.exponentialRampToValueAtTime(520 + idx * 80, now + delay + 0.08);
          g.gain.setValueAtTime(0.1, now + delay);
          g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.1);
          o.connect(g); g.connect(pzAudio.destination);
          o.start(now + delay); o.stop(now + delay + 0.11);
        });
      } else if (kind === 'tarot') {
        [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((freq, idx) => {
          const o = pzAudio.createOscillator();
          const g = pzAudio.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(freq, now + idx * 0.065);
          g.gain.setValueAtTime(0.09, now + idx * 0.065);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.35);
          o.connect(g); g.connect(pzAudio.destination);
          o.start(now + idx * 0.065); o.stop(now + idx * 0.065 + 0.36);
        });
      } else if (kind === 'shuffle') {
        const bursts = 6;
        for (let i = 0; i < bursts; i++) {
          const delay = i * 0.055;
          const dur = 0.045;
          const len = Math.max(1, Math.floor(pzAudio.sampleRate * dur));
          const buf = pzAudio.createBuffer(1, len, pzAudio.sampleRate);
          const data = buf.getChannelData(0);
          for (let j = 0; j < len; j++) data[j] = (Math.random() * 2 - 1) * (1 - j / len);
          const srcNode = pzAudio.createBufferSource();
          srcNode.buffer = buf;
          const flt = pzAudio.createBiquadFilter();
          flt.type = 'bandpass';
          flt.frequency.setValueAtTime(1600 + (i % 3) * 320, now + delay);
          flt.Q.setValueAtTime(1.4, now + delay);
          const g = pzAudio.createGain();
          g.gain.setValueAtTime(0.001, now + delay);
          g.gain.linearRampToValueAtTime(0.075, now + delay + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
          srcNode.connect(flt); flt.connect(g); g.connect(pzAudio.destination);
          srcNode.start(now + delay);
        }
      } else if (kind === 'deal') {
        const dur = 0.09;
        const len = Math.max(1, Math.floor(pzAudio.sampleRate * dur));
        const buf = pzAudio.createBuffer(1, len, pzAudio.sampleRate);
        const data = buf.getChannelData(0);
        for (let j = 0; j < len; j++) data[j] = (Math.random() * 2 - 1) * Math.sin((j / len) * Math.PI);
        const srcNode = pzAudio.createBufferSource();
        srcNode.buffer = buf;
        const flt = pzAudio.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.setValueAtTime(2200, now);
        flt.frequency.exponentialRampToValueAtTime(900, now + dur);
        flt.Q.setValueAtTime(1.2, now);
        const g = pzAudio.createGain();
        g.gain.setValueAtTime(0.065, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        srcNode.connect(flt); flt.connect(g); g.connect(pzAudio.destination);
        srcNode.start(now);
      } else if (kind === 'flip') {
        const dur = 0.065;
        const len = Math.max(1, Math.floor(pzAudio.sampleRate * dur));
        const buf = pzAudio.createBuffer(1, len, pzAudio.sampleRate);
        const data = buf.getChannelData(0);
        for (let j = 0; j < len; j++) data[j] = (Math.random() * 2 - 1) * (1 - j / len);
        const srcNode = pzAudio.createBufferSource();
        srcNode.buffer = buf;
        const flt = pzAudio.createBiquadFilter();
        flt.type = 'highpass';
        flt.frequency.setValueAtTime(1900, now);
        const ng = pzAudio.createGain();
        ng.gain.setValueAtTime(0.055, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
        srcNode.connect(flt); flt.connect(ng); ng.connect(pzAudio.destination);
        srcNode.start(now);

        const o = pzAudio.createOscillator();
        const g = pzAudio.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(659.25, now + 0.02);
        o.frequency.exponentialRampToValueAtTime(987.77, now + 0.19);
        g.gain.setValueAtTime(0.001, now + 0.02);
        g.gain.linearRampToValueAtTime(0.06, now + 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        o.connect(g); g.connect(pzAudio.destination);
        o.start(now + 0.02); o.stop(now + 0.25);
      } else if (kind === 'water') {
        const o = pzAudio.createOscillator();
        const g = pzAudio.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(420, now);
        o.frequency.exponentialRampToValueAtTime(920, now + 0.16);
        g.gain.setValueAtTime(0.1, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        o.connect(g); g.connect(pzAudio.destination);
        o.start(now); o.stop(now + 0.19);
      } else if (typeof playSound === 'function') {
        playSound(kind === 'win' ? 'boss' : 'check');
      }
    } catch (e) {}
  }

  /* -------------------------------------------------
     4. GẮN HOOK: TÍNH CÁCH MỚI, KHIÊN CỨU CHUỖI & BUFF x2 XU
     ------------------------------------------------- */
  function installPersonaSystem() {
    if (typeof DIALOGUES !== 'undefined') {
      Object.assign(DIALOGUES, EXTRA_DIALOGUES);
    }

    if (typeof state !== 'undefined' && state && EXTRA_DIALOGUES[state.persona] && typeof setMascotSpeech === 'function') {
      const list = EXTRA_DIALOGUES[state.persona].greet;
      setMascotSpeech(list[Math.floor(Math.random() * list.length)], false);
    }

    if (typeof window.renderStatsAndTheme === 'function' && !window.renderStatsAndTheme._pzWrapped) {
      const prevRenderStats = window.renderStatsAndTheme;
      window.renderStatsAndTheme = function () {
        const statsResult = prevRenderStats.apply(this, arguments);
        const pBtn = document.getElementById('btnPersona');
        if (pBtn && typeof state !== 'undefined' && state) {
          const pack = PERSONA_PACKS.find(p => p.id === state.persona) || PERSONA_PACKS[0];
          pBtn.textContent = pack.btnLabel;
        }
        const topCoins = document.getElementById('pzCoinTop');
        if (topCoins) topCoins.textContent = String(getCoins());
        return statsResult;
      };
      window.renderStatsAndTheme._pzWrapped = true;
    }

    const oldBtn = document.getElementById('btnPersona');
    if (oldBtn && !oldBtn.dataset.plazaPersonaBound) {
      const freshBtn = oldBtn.cloneNode(true);
      freshBtn.dataset.plazaPersonaBound = '1';
      oldBtn.parentNode.replaceChild(freshBtn, oldBtn);

      freshBtn.addEventListener('click', () => {
        if (typeof state === 'undefined' || !state) return;
        const unlocked = PERSONA_PACKS.filter(p => plaza.unlockedPersonas.includes(p.id));
        const curIdx = unlocked.findIndex(p => p.id === state.persona);
        const nextPack = unlocked[(curIdx + 1) % unlocked.length] || PERSONA_PACKS[0];

        state.persona = nextPack.id;
        if (typeof playSound === 'function') playSound('tap');
        if (typeof saveState === 'function') saveState();
        if (typeof window.renderStatsAndTheme === 'function') window.renderStatsAndTheme();
        if (typeof DIALOGUES !== 'undefined' && DIALOGUES[state.persona] && typeof setMascotSpeech === 'function') {
          const list = DIALOGUES[state.persona].greet;
          setMascotSpeech(list[Math.floor(Math.random() * list.length)]);
        }
      });
    }

    const stageEl = document.getElementById('bunnyStage');
    if (stageEl && !stageEl.dataset.plazaPersonaPoke) {
      stageEl.dataset.plazaPersonaPoke = '1';
      stageEl.addEventListener('click', () => {
        if (typeof state === 'undefined' || !state) return;
        if (EXTRA_DIALOGUES[state.persona] && typeof setMascotSpeech === 'function') {
          const list = EXTRA_DIALOGUES[state.persona].poke;
          setMascotSpeech(list[Math.floor(Math.random() * list.length)]);
        }
      });
    }

    if (typeof window.renderStatsAndTheme === 'function') window.renderStatsAndTheme();
  }

  function installDoubleCoinHook() {
    if (typeof window.toggleTaskDone !== 'function' || window.toggleTaskDone._plazaWrapped) return;
    const origToggle = window.toggleTaskDone;
    window.toggleTaskDone = function (id, cx, cy) {
      const target = (typeof state !== 'undefined' && state && Array.isArray(state.tasks))
        ? state.tasks.find(t => t.id === id)
        : null;
      const wasUndone = target && !target.done;
      const coinsBefore = getCoins();

      const toggleResult = origToggle.apply(this, arguments);

      if (wasUndone && target && target.done && plaza.doubleCoinCharges > 0) {
        const gained = Math.max(0, getCoins() - coinsBefore);
        if (gained > 0) {
          plaza.doubleCoinCharges -= 1;
          addCoins(gained);
          savePlaza();
          playPlazaSfx('win');
          if (typeof spawnDoodleBurst === 'function') {
            spawnDoodleBurst(cx || window.innerWidth / 2, cy || window.innerHeight / 2, true);
          }
          toast(`⚡ BUFF x2 XU KÍCH HOẠT! Nhận thêm +${gained} xu (Tổng +${gained * 2} xu)!`);
        }
      }
      return toggleResult;
    };
    window.toggleTaskDone._plazaWrapped = true;
  }

  function autoCheckStreakShield() {
    if (typeof state === 'undefined' || !state || !Array.isArray(state.planLogDates)) return;
    if (plaza.shields <= 0) return;

    const now = new Date();
    const yest = new Date(now); yest.setDate(now.getDate() - 1);
    const twoAgo = new Date(now); twoAgo.setDate(now.getDate() - 2);
    const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const yestKey = fmt(yest);
    const twoAgoKey = fmt(twoAgo);

    if (!state.planLogDates.includes(yestKey) && state.planLogDates.includes(twoAgoKey)) {
      plaza.shields -= 1;
      state.planLogDates.push(yestKey);
      state.planLogDates.sort();
      if (typeof saveState === 'function') saveState();
      savePlaza();
      if (typeof window.renderAll === 'function') window.renderAll();
      setTimeout(() => {
        playPlazaSfx('win');
        toast(`🛡️ Khiên Giữ Chuỗi vừa tự kích hoạt cứu ngày hôm qua! (Còn ${plaza.shields} khiên)`);
      }, 900);
    }
  }

  /* -------------------------------------------------
     5. CSS CHO PHỐ XU, BÀN TAROT & NHÀ KÍNH 12 LOÀI
     ------------------------------------------------- */
  function injectStyles() {
    if (document.getElementById('pz-styles')) return;
    const style = document.createElement('style');
    style.id = 'pz-styles';
    style.textContent = `
      .pz-backdrop, .pz-backdrop *, .gh-modal-bg, .gh-modal-bg *, .pz-lightbox-bg, .pz-lightbox-bg * {
        box-sizing: border-box;
      }
      .pz-backdrop {
        position: fixed;
        inset: 0;
        width: 100%;
        max-width: 100vw;
        background: rgba(24, 20, 34, 0.58);
        backdrop-filter: blur(3px);
        z-index: 10010;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
        overflow: hidden;
        overscroll-behavior: contain;
        touch-action: none;
        color-scheme: light;
      }
      .pz-backdrop.open { display: flex; }

      .pz-modal {
        width: 100%;
        max-width: min(560px, calc(100vw - 20px));
        max-height: 88vh;
        max-height: 88dvh;
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        touch-action: pan-y;
        background: #FFFDF7;
        background-image: radial-gradient(#DED7C8 1px, transparent 1px);
        background-size: 16px 16px;
        color: #2D2A32;
        border: 3px solid #2D2A32;
        border-radius: 24px;
        box-shadow: 5px 5px 0px #2D2A32;
        padding: 15px;
        font-family: 'Quicksand', 'Be Vietnam Pro', sans-serif;
        animation: pzPop 0.2s ease;
      }
      @keyframes pzPop {
        from { opacity: 0; transform: scale(0.93) translateY(10px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }

      .pz-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-bottom: 10px;
        margin-bottom: 10px;
        border-bottom: 2px dashed #2D2A32;
      }
      .pz-title {
        margin: 0;
        font-family: 'Mali', 'Quicksand', sans-serif;
        font-size: 18px;
        font-weight: 800;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .pz-coin-pill {
        background: #FFF099;
        border: 2px solid #2D2A32;
        border-radius: 999px;
        padding: 3px 10px;
        font-family: 'Mali', sans-serif;
        font-size: 13px;
        font-weight: 800;
        box-shadow: 2px 2px 0 #2D2A32;
      }
      .pz-close {
        width: 32px; height: 32px;
        border-radius: 10px;
        border: 2px solid #2D2A32;
        background: #FFB5C2;
        color: #2D2A32;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 2px 2px 0 #2D2A32;
      }

      .pz-tabs {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 5px;
        margin-bottom: 12px;
        width: 100%;
      }
      .pz-tab {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 3px;
        min-width: 0;
        width: 100%;
        font-family: 'Mali', 'Quicksand', sans-serif;
        font-size: 11.5px;
        font-weight: 700;
        padding: 7px 3px;
        border-radius: 12px;
        border: 2px solid #2D2A32;
        background: #FFF;
        color: #2D2A32;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        transition: transform 0.12s;
      }
      .pz-tab-ic { line-height: 1; flex-shrink: 0; }
      .pz-tab-lb { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
      .pz-tab.active {
        background: #FF8EC0;
        color: #FFF;
        box-shadow: 2px 2px 0 #2D2A32;
        transform: translateY(-1px);
      }

      .pz-btn {
        font-family: 'Mali', 'Quicksand', sans-serif;
        font-size: 12.5px;
        font-weight: 700;
        padding: 7px 12px;
        border-radius: 12px;
        border: 2px solid #2D2A32;
        background: #FFF;
        color: #2D2A32;
        cursor: pointer;
        box-shadow: 2px 2px 0 #2D2A32;
        transition: transform 0.1s;
      }
      .pz-btn:active { transform: translate(1.5px, 1.5px); box-shadow: none; }
      .pz-btn.pink { background: #FFD6E8; }
      .pz-btn.hot { background: #EC2B7A; color: #FFF; }
      .pz-btn.mint { background: #D8F3DC; }
      .pz-btn.gold { background: #F5DF98; color: #1A1610; }
      .pz-btn.blue { background: #D8EBFF; }
      .pz-btn:disabled { opacity: 0.5; cursor: not-allowed; }

      .pz-card {
        background: #FFF;
        border: 2px solid #2D2A32;
        border-radius: 16px;
        padding: 10px;
        min-width: 0;
        max-width: 100%;
        box-shadow: 2.5px 2.5px 0 #2D2A32;
      }
      .pz-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; width: 100%; }
      .pz-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; width: 100%; }
      #pzBody { width: 100%; max-width: 100%; overflow-x: hidden; }

      .pz-bond-box {
        background: linear-gradient(135deg, #FFF0F6, #FFFBE0);
        border: 2.2px solid #2D2A32;
        border-radius: 18px;
        padding: 11px 12px;
        margin-bottom: 11px;
        display: flex;
        align-items: center;
        gap: 12px;
        position: relative;
        overflow: hidden;
      }
      .pz-pet-avatar {
        width: 66px; height: 66px;
        border-radius: 18px;
        background: #FFF;
        border: 2px dashed #EC2B7A;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 36px;
        flex-shrink: 0;
        position: relative;
      }
      .pz-pet-avatar.munching { animation: pzMunch 0.35s ease-in-out 4; }
      @keyframes pzMunch {
        0%, 100% { transform: scale(1) rotate(0deg); }
        50% { transform: scale(1.16, 0.88) rotate(-6deg); }
      }
      .pz-heart-pop {
        position: absolute;
        font-size: 16px;
        pointer-events: none;
        animation: pzHeartUp 0.9s ease-out forwards;
      }
      @keyframes pzHeartUp {
        0% { opacity: 1; transform: translateY(0) scale(0.7); }
        100% { opacity: 0; transform: translateY(-34px) scale(1.3); }
      }
      .pz-bar-track {
        width: 100%;
        height: 10px;
        background: #FFF;
        border: 1.8px solid #2D2A32;
        border-radius: 99px;
        overflow: hidden;
        margin: 5px 0 3px;
      }
      .pz-bar-fill {
        height: 100%;
        background: linear-gradient(90deg, #FF77AD, #FFF099);
        transition: width 0.35s ease;
      }
      .pz-fav-tag {
        display: inline-block;
        font-size: 10px;
        font-weight: 800;
        background: #FFF099;
        border: 1.4px solid #2D2A32;
        border-radius: 99px;
        padding: 1px 6px;
      }

      .pz-wheel-stage { position: relative; width: 248px; height: 248px; margin: 6px auto 12px; }
      .pz-wheel-pin {
        position: absolute;
        top: -10px;
        left: 50%;
        transform: translateX(-50%);
        width: 0; height: 0;
        border-left: 12px solid transparent;
        border-right: 12px solid transparent;
        border-top: 24px solid #EC2B7A;
        filter: drop-shadow(0 2px 0 #2D2A32);
        z-index: 4;
      }
      .pz-wheel-rotator {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        border: 3.5px solid #2D2A32;
        box-shadow: 5px 5px 0 #2D2A32;
        overflow: hidden;
        transition: transform 4.2s cubic-bezier(0.15, 0.88, 0.22, 1);
      }
      .pz-wheel-center {
        position: absolute;
        top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        width: 46px; height: 46px;
        border-radius: 50%;
        background: #FFFDF7;
        border: 3px solid #2D2A32;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        z-index: 3;
        box-shadow: 0 2px 0 #2D2A32;
      }
      .pz-buff-strip { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; margin-bottom: 10px; }
      .pz-buff-pill {
        font-size: 11.5px;
        font-weight: 800;
        padding: 3px 9px;
        border-radius: 99px;
        border: 1.8px solid #2D2A32;
        background: #FFF099;
      }

      /* === TAROT READER PRO v2.0 === */
      .pz-tarot-table {
        background:
          radial-gradient(circle at 20% 12%, rgba(229, 193, 105, 0.12) 0%, transparent 40%),
          radial-gradient(circle at 80% 18%, rgba(167, 139, 250, 0.12) 0%, transparent 42%),
          radial-gradient(circle at 50% 18%, #1C2D50 0%, #0D1629 72%, #080E1B 100%);
        color: #F6EFE0;
        border: 2.5px solid #D8B460;
        border-radius: 18px;
        padding: 13px;
        box-shadow: 4px 4px 0 rgba(216, 180, 96, 0.45);
        position: relative;
        overflow: hidden;
      }
      .pz-tarot-subtabs { display: flex; gap: 6px; margin-bottom: 11px; }
      .pz-tarot-subtabs button {
        flex: 1;
        font-family: 'Mali', sans-serif;
        font-size: 12px;
        font-weight: 700;
        padding: 6px 6px;
        border-radius: 11px;
        border: 1.8px solid #D8B460;
        background: rgba(255, 255, 255, 0.06);
        color: #F6EFE0;
        cursor: pointer;
      }
      .pz-tarot-subtabs button.active { background: #E5C169; color: #101829; }

      .pz-tarot-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 9px;
      }
      .pz-rev-toggle {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-family: 'Mali', 'Quicksand', sans-serif;
        font-size: 11.5px;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 99px;
        border: 1.5px solid rgba(229, 193, 105, 0.65);
        background: rgba(255, 255, 255, 0.07);
        color: #F5E1A4;
        cursor: pointer;
      }
      .pz-rev-toggle.on {
        background: rgba(229, 193, 105, 0.2);
        border-color: #E5C169;
      }
      .pz-rev-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #64748B;
      }
      .pz-rev-toggle.on .pz-rev-dot {
        background: #4ADE80;
        box-shadow: 0 0 6px rgba(74, 222, 128, 0.8);
      }

      /* --- Sân khấu Xào Bài (Riffle Shuffle) --- */
      .pz-shuffle-stage {
        padding: 16px 10px 14px;
        border: 1.5px dashed rgba(229, 193, 105, 0.45);
        border-radius: 16px;
        background: rgba(8, 14, 27, 0.45);
        text-align: center;
      }
      .pz-shuffle-deck {
        position: relative;
        width: 112px;
        height: 194px;
        margin: 12px auto 14px;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
      }
      .pz-s-card {
        position: absolute;
        top: 0; right: 0; bottom: 0; left: 0;
        border-radius: 11px;
        border: 2px solid #E5C169;
        background: #0D172E;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.55);
        overflow: hidden;
        will-change: transform;
      }
      .pz-s-card svg { width: 100%; height: 100%; display: block; }
      .pz-s-card.c1 { transform: translate(-4px, 4px) rotate(-2deg); z-index: 1; }
      .pz-s-card.c2 { transform: translate(-2px, 2px) rotate(-1deg); z-index: 2; }
      .pz-s-card.c3 { transform: translate(0, 0); z-index: 3; }
      .pz-s-card.c4 { transform: translate(2px, -2px) rotate(1deg); z-index: 4; }
      .pz-s-card.c5 { transform: translate(4px, -4px) rotate(2deg); z-index: 5; }

      .pz-shuffle-deck.is-shuffling .c1 { animation: pzRiffleL 0.68s cubic-bezier(0.36, 0.07, 0.19, 0.97) 2; }
      .pz-shuffle-deck.is-shuffling .c2 { animation: pzRiffleR 0.68s cubic-bezier(0.36, 0.07, 0.19, 0.97) 0.06s 2; }
      .pz-shuffle-deck.is-shuffling .c3 { animation: pzRiffleL 0.68s cubic-bezier(0.36, 0.07, 0.19, 0.97) 0.12s 2; }
      .pz-shuffle-deck.is-shuffling .c4 { animation: pzRiffleR 0.68s cubic-bezier(0.36, 0.07, 0.19, 0.97) 0.18s 2; }
      .pz-shuffle-deck.is-shuffling .c5 { animation: pzRiffleTop 0.68s ease-in-out 0.09s 2; }

      @keyframes pzRiffleL {
        38% { transform: translate(-58px, -8px) rotate(-11deg); }
        68% { transform: translate(-18px, -16px) rotate(-4deg); }
      }
      @keyframes pzRiffleR {
        38% { transform: translate(58px, -6px) rotate(11deg); }
        68% { transform: translate(18px, -14px) rotate(4deg); }
      }
      @keyframes pzRiffleTop {
        50% { transform: translate(0, -14px) scale(1.03); }
      }

      /* --- Sân khấu Xòe Quạt Chọn Bài --- */
      .pz-fan-banner {
        font-family: 'Mali', 'Quicksand', sans-serif;
        font-size: 13px;
        font-weight: 800;
        color: #F5E1A4;
        margin-bottom: 4px;
      }
      .pz-fan-sub {
        font-size: 11.5px;
        color: #B4C7DC;
        margin-bottom: 10px;
      }
      .pz-fan-stage {
        position: relative;
        width: 100%;
        height: 176px;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        overflow: hidden;
        padding: 18px 8px 36px;
        margin-bottom: 10px;
        touch-action: pan-x pan-y;
      }
      .pz-fan-card {
        position: relative;
        flex: 0 0 60px;
        width: 60px;
        height: 104px;
        margin-left: -43px;
        border-radius: 8px;
        border: 1.8px solid #E5C169;
        background: #0D172E;
        box-shadow: -3px 3px 10px rgba(0, 0, 0, 0.52);
        cursor: pointer;
        padding: 0;
        overflow: hidden;
        transform-origin: bottom center;
        transform: translateY(var(--fy, 0px)) rotate(var(--fa, 0deg));
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s;
      }
      .pz-fan-card:first-child { margin-left: 0; }
      .pz-fan-card svg { width: 100%; height: 100%; display: block; pointer-events: none; }
      @media (hover: hover) {
        .pz-fan-card:hover:not(.picked):not(:disabled) {
          transform: translateY(calc(var(--fy, 0px) - 22px)) rotate(var(--fa, 0deg)) scale(1.08);
          box-shadow: 0 0 16px rgba(229, 193, 105, 0.8), 0 8px 18px rgba(0, 0, 0, 0.6);
          z-index: 30;
        }
      }
      .pz-fan-card:focus-visible {
        transform: translateY(calc(var(--fy, 0px) - 22px)) rotate(var(--fa, 0deg)) scale(1.08);
        box-shadow: 0 0 16px rgba(229, 193, 105, 0.8), 0 8px 18px rgba(0, 0, 0, 0.6);
        z-index: 30;
        outline: 2px solid #FDE68A;
      }
      .pz-fan-card:disabled { cursor: default; }
      .pz-fan-card.picked {
        opacity: 0;
        transform: translateY(24px) scale(0.82);
        pointer-events: none;
      }
      @media (min-width: 541px) and (max-width: 600px) {
        .pz-fan-card { margin-left: -45px; }
      }
      .pz-fan-slots {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 10px;
      }
      .pz-pick-slot {
        width: 72px;
        height: 124px;
        border-radius: 10px;
        border: 1.8px dashed rgba(229, 193, 105, 0.45);
        background: rgba(255, 255, 255, 0.04);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 4px;
        text-align: center;
        position: relative;
        overflow: hidden;
        transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .pz-pick-slot.active-slot {
        border-color: #FDE68A;
        background: rgba(229, 193, 105, 0.12);
        box-shadow: 0 0 12px rgba(229, 193, 105, 0.28);
      }
      .pz-pick-slot.filled {
        border-style: solid;
        border-color: #E5C169;
        padding: 0;
        z-index: 40;
      }
      .pz-pick-slot.filled svg { width: 100%; height: 100%; display: block; }
      .pz-tcard-col.pz-deal-in { animation: pzDealIn 0.34s cubic-bezier(0.22, 1, 0.36, 1); }
      @keyframes pzDealIn {
        from { opacity: 0; transform: translateY(-28px) scale(0.86); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }

      /* --- Trải Bài 3D & Ảnh Rider-Waite Thật --- */
      .pz-tarot-spread { display: flex; justify-content: center; gap: 11px; flex-wrap: wrap; margin: 10px 0 12px; }
      .pz-tcard-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        width: 118px;
      }
      .pz-tcard-pos-lbl {
        font-family: 'Mali', 'Quicksand', sans-serif;
        font-size: 11px;
        font-weight: 800;
        color: #F5E1A4;
        text-align: center;
        line-height: 1.2;
      }
      .pz-tcard-wrap {
        width: 118px;
        height: 204px;
        perspective: 950px;
        -webkit-perspective: 950px;
        cursor: pointer;
        position: relative;
      }
      .pz-tcard-wrap:not(.flipped):hover .pz-tcard-inner {
        transform: translateY(-5px) scale(1.02);
      }
      .pz-tcard-inner {
        position: relative;
        width: 100%;
        height: 100%;
        transition: transform 0.78s cubic-bezier(0.22, 1, 0.36, 1);
        transform-style: preserve-3d;
        -webkit-transform-style: preserve-3d;
      }
      .pz-tcard-wrap.flipped .pz-tcard-inner { -webkit-transform: rotateY(180deg); transform: rotateY(180deg); }
      .pz-tcard-face, .pz-tcard-back {
        position: absolute;
        top: 0; right: 0; bottom: 0; left: 0;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        border-radius: 11px;
        border: 2px solid #E5C169;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.48);
        overflow: hidden;
      }
      .pz-tcard-back {
        -webkit-transform: translateZ(1px);
        transform: translateZ(1px);
        background: #0D172E;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .pz-tcard-back svg { width: 100%; height: 100%; display: block; }
      .pz-tcard-tap-hint {
        position: absolute;
        bottom: 8px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(11, 18, 33, 0.86);
        border: 1px solid rgba(229, 193, 105, 0.75);
        color: #FDE68A;
        font-size: 9.5px;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 99px;
        white-space: nowrap;
        animation: pzHintPulse 1.8s ease-in-out infinite;
      }
      @keyframes pzHintPulse {
        0%, 100% { opacity: 0.75; }
        50% { opacity: 1; }
      }
      .pz-tcard-face {
        -webkit-transform: rotateY(180deg) translateZ(1px);
        transform: rotateY(180deg) translateZ(1px);
        background: #14223B;
        color: #F6EFE0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }
      .pz-tcard-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.3s ease;
      }
      .pz-tcard-face.reversed .pz-tcard-img {
        transform: rotate(180deg);
      }
      .pz-tcard-fallback {
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        padding: 8px 6px;
        text-align: center;
      }
      .pz-tcard-face.img-fallback .pz-tcard-img { display: none; }
      .pz-tcard-face.img-fallback .pz-tcard-fallback { display: flex; }
      .pz-tcard-face::after {
        content: "";
        position: absolute;
        top: 0; right: 0; bottom: 0; left: 0;
        background: linear-gradient(125deg, transparent 20%, rgba(255, 245, 196, 0.24) 48%, transparent 74%);
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.4s;
      }
      .pz-tcard-wrap.flipped .pz-tcard-face::after { opacity: 0.75; }
      .pz-tcard-wrap.just-flipped .pz-tcard-face::after { animation: pzSheen 0.7s ease 0.12s both; }
      @keyframes pzSheen {
        from { opacity: 1; transform: translateX(-100%); }
        to { opacity: 1; transform: translateX(100%); }
      }
      .pz-tcard-badge {
        position: absolute;
        top: 5px;
        right: 5px;
        font-size: 9px;
        font-weight: 800;
        padding: 2px 5px;
        border-radius: 99px;
        background: rgba(11, 18, 33, 0.85);
        border: 1px solid #E5C169;
        color: #FDE68A;
        z-index: 2;
      }
      .pz-tcard-caption {
        text-align: center;
        line-height: 1.2;
      }
      .pz-tcard-name {
        font-family: 'Mali', 'Quicksand', sans-serif;
        font-size: 11px;
        font-weight: 800;
        color: #F6EFE0;
      }
      .pz-tcard-orient {
        font-size: 9.8px;
        font-weight: 700;
        margin-top: 1px;
      }
      .pz-tcard-sym { font-size: 34px; line-height: 1.1; margin: 5px 0; }
      .pz-tcard-face.reversed .pz-tcard-sym { transform: rotate(180deg); }

      /* --- Thanh Công Cụ Reader (Lật hết / Lá Đáy Bộ / Làm Rõ) --- */
      .pz-reader-actions {
        display: flex;
        justify-content: center;
        gap: 7px;
        flex-wrap: wrap;
        margin: 4px 0 11px;
      }
      .pz-shadow-box {
        background: rgba(167, 139, 250, 0.11);
        border: 1.5px dashed rgba(196, 181, 253, 0.65);
        border-radius: 13px;
        padding: 9px 11px;
        margin-bottom: 10px;
        text-align: left;
      }
      .pz-shadow-inner {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 7px;
      }
      .pz-shadow-thumb {
        width: 58px;
        height: 100px;
        border-radius: 7px;
        border: 1.8px solid #C4B5FD;
        overflow: hidden;
        flex-shrink: 0;
        cursor: pointer;
        background: #14223B;
      }
      .pz-shadow-thumb.reversed .pz-timg { transform: rotate(180deg); }
      .pz-shadow-box.pz-shadow-flip .pz-shadow-thumb { animation: pzShadowFlip 0.55s ease both; }
      @keyframes pzShadowFlip {
        from { opacity: 0; transform: perspective(600px) rotateY(90deg); }
        to { opacity: 1; transform: perspective(600px) rotateY(0deg); }
      }

      /* --- Ảnh lá bài & giao diện dự phòng khi thiếu file --- */
      .pz-timg { width: 100%; height: 100%; object-fit: cover; display: block; }
      .pz-tfb {
        display: none;
        width: 100%;
        height: 100%;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 3px;
        text-align: center;
        overflow: hidden;
      }
      .pz-tfb-sym { font-size: 22px; line-height: 1.1; }
      .pz-tfb-name { font-size: 8.5px; font-weight: 800; line-height: 1.15; }
      .pz-tbox.img-fallback > .pz-timg { display: none; }
      .pz-tbox.img-fallback > .pz-tfb { display: flex; }

      /* --- Ghi Chú Tự Luận --- */
      .pz-note-box {
        background: rgba(255, 255, 255, 0.05);
        border: 1.5px solid rgba(229, 193, 105, 0.45);
        border-radius: 13px;
        padding: 9px 10px;
        margin-top: 10px;
        text-align: left;
      }
      .pz-tarot-note-input {
        width: 100%;
        min-height: 62px;
        padding: 7px 9px;
        border-radius: 9px;
        border: 1.4px solid rgba(229, 193, 105, 0.55);
        background: rgba(8, 14, 27, 0.55);
        color: #F6EFE0;
        font-family: inherit;
        font-size: 12.5px;
        line-height: 1.45;
        resize: vertical;
        outline: none;
        margin-top: 5px;
      }
      .pz-tarot-note-input:focus { border-color: #FDE68A; }

      /* --- Album 78 Lá Ảnh Thật --- */
      .pz-album-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; }
      @media (max-width: 420px) { .pz-album-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      .pz-album-slot {
        border-radius: 10px;
        border: 1.6px solid rgba(229, 193, 105, 0.55);
        padding: 5px 4px 6px;
        text-align: center;
        background: rgba(255, 255, 255, 0.05);
        cursor: pointer;
        transition: transform 0.14s;
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .pz-album-slot.unlocked {
        background: linear-gradient(150deg, rgba(229, 193, 105, 0.18), rgba(143, 189, 179, 0.12));
        border-color: #E5C169;
      }
      .pz-album-slot.unlocked:hover { transform: translateY(-2px); }
      .pz-album-thumb {
        position: relative;
        width: 100%;
        height: 0;
        padding-top: 173.333%;
        border-radius: 6px;
        overflow: hidden;
        background: #0D172E;
        margin-bottom: 4px;
        border: 1px solid rgba(229, 193, 105, 0.55);
      }
      .pz-album-thumb > .pz-timg,
      .pz-album-thumb > .pz-tfb,
      .pz-album-thumb > .pz-album-lock { position: absolute; top: 0; left: 0; }
      .pz-album-lock {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        opacity: 0.45;
      }
      .pz-album-zoom {
        width: 74px;
        height: 128px;
        border-radius: 8px;
        border: 1.8px solid #E5C169;
        overflow: hidden;
        flex-shrink: 0;
        cursor: pointer;
        background: #0D172E;
      }

      /* --- Lightbox Phóng To Lá Bài --- */
      .pz-lightbox-bg {
        position: fixed;
        top: 0; right: 0; bottom: 0; left: 0;
        background: rgba(8, 12, 24, 0.82);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        z-index: 10040;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
        padding-top: max(14px, env(safe-area-inset-top));
        padding-bottom: max(14px, env(safe-area-inset-bottom));
        overscroll-behavior: contain;
        color-scheme: dark;
      }
      .pz-lightbox-bg.open { display: flex; }
      .pz-lightbox-card {
        width: 100%;
        max-width: 390px;
        max-height: 90vh;
        max-height: 90dvh;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        background: radial-gradient(circle at 50% 10%, #1C2D50 0%, #0D1629 85%);
        color: #F6EFE0;
        border: 2.5px solid #E5C169;
        border-radius: 20px;
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.65);
        padding: 14px;
        font-family: 'Quicksand', 'Be Vietnam Pro', sans-serif;
        text-align: center;
        animation: pzPop 0.18s ease;
      }
      .pz-lb-art-wrap {
        width: 220px;
        width: min(220px, 58vw);
        height: 381px;
        height: calc(min(220px, 58vw) * 1.7333);
        margin: 8px auto 10px;
        border-radius: 12px;
        border: 2.5px solid #E5C169;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);
        overflow: hidden;
        background: #14223B;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .pz-lb-art-wrap .pz-timg { transition: transform 0.35s ease; }
      .pz-lb-art-wrap.reversed .pz-timg { transform: rotate(180deg); }
      .pz-lb-art-wrap .pz-tfb-sym { font-size: 56px; }
      .pz-lb-art-wrap .pz-tfb-name { font-size: 15px; }

      .pz-tarot-q-input {
        width: 100%;
        padding: 8px 11px;
        border-radius: 11px;
        border: 1.6px solid rgba(229, 193, 105, 0.7);
        background: rgba(255, 255, 255, 0.08);
        color: #F6EFE0;
        font-family: inherit;
        font-size: 13px;
        margin-bottom: 9px;
        outline: none;
      }
      .pz-tarot-q-input::placeholder { color: #9FB4CE; }
      .pz-tarot-q-input:focus { border-color: #F5E1A4; background: rgba(255, 255, 255, 0.12); }
      .pz-suit-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        justify-content: center;
        margin-bottom: 10px;
      }
      .pz-suit-chip {
        font-family: 'Mali', 'Quicksand', sans-serif;
        font-size: 11px;
        font-weight: 700;
        padding: 4px 8px;
        border-radius: 99px;
        border: 1.5px solid rgba(229, 193, 105, 0.6);
        background: rgba(255, 255, 255, 0.06);
        color: #E2E8F0;
        cursor: pointer;
      }
      .pz-suit-chip.active {
        background: #E5C169;
        color: #101829;
        border-color: #FDE68A;
      }
      .pz-energy-box {
        background: rgba(229, 193, 105, 0.12);
        border: 1.5px dashed rgba(229, 193, 105, 0.65);
        border-radius: 12px;
        padding: 8px 10px;
        margin-bottom: 10px;
        font-size: 11.8px;
        line-height: 1.45;
        color: #F6EFE0;
        text-align: left;
      }

      /* Vườn Thảo Mộc & Thanh Tiến Độ Trồng */
      .pz-pot-card {
        background: linear-gradient(180deg, #F0FDF4 0%, #FFFBEB 100%);
        border: 2px solid #2D2A32;
        border-radius: 16px;
        padding: 8px 7px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        box-shadow: 2.5px 2.5px 0 #2D2A32;
      }
      .pz-pot-card.ready {
        background: linear-gradient(180deg, #FEF9C3 0%, #DCFCE7 100%);
        border-color: #15803D;
      }
      .pz-pot-prog-track {
        width: 100%;
        height: 7px;
        background: #FFFFFF;
        border: 1.4px solid #2D2A32;
        border-radius: 99px;
        overflow: hidden;
      }
      .pz-pot-prog-fill {
        height: 100%;
        background: linear-gradient(90deg, #4ADE80, #FACC15);
        transition: width 0.4s ease;
      }
      .pz-seed-tier {
        display: inline-block;
        font-size: 9px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 99px;
        border: 1.2px solid #2D2A32;
        margin-bottom: 2px;
      }
      .pz-plant-sway, .gh-sway {
        transform-box: fill-box;
        transform-origin: bottom center;
        animation: pzPlantSway 2.5s ease-in-out infinite;
      }
      @keyframes pzPlantSway {
        0%, 100% { transform: rotate(-2.8deg); }
        50% { transform: rotate(3deg); }
      }

      .pz-dock-badge {
        background: #EC2B7A;
        color: #FFF;
        font-size: 10px;
        font-weight: 800;
        padding: 1px 5px;
        border-radius: 99px;
        margin-left: 2px;
      }

      /* Nhà Kính & Bình Hoa */
      .gh-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; }
      .gh-jar { border: 2px solid #2D2A32; border-radius: 15px; padding: 8px 6px; text-align: center; background: #F5F3EE; cursor: pointer; position: relative; transition: transform 0.14s ease; }
      .gh-jar.unlocked { background: #FFFFFF; box-shadow: 2.5px 2.5px 0 #2D2A32; }
      .gh-jar.unlocked:hover { transform: translateY(-2px); }
      .gh-jar.displayed { border-color: #EC2B7A; box-shadow: 2.5px 2.5px 0 #EC2B7A; }
      .gh-jar-art { width: 66px; height: 70px; margin: 0 auto 3px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
      .gh-count { position: absolute; top: 5px; right: 5px; background: #FFF099; color: #2D2A32; border: 1.5px solid #2D2A32; border-radius: 99px; font-size: 10px; font-weight: 800; padding: 0 5px; }
      .gh-modal-bg { position: fixed; inset: 0; background: rgba(20, 16, 30, 0.62); backdrop-filter: blur(3px); z-index: 10030; display: none; align-items: center; justify-content: center; padding: 16px; color-scheme: light; }
      .gh-modal-bg.open { display: flex; }
      .gh-sheet { width: 100%; max-width: 340px; background: #FFFDF7; color: #2D2A32; border: 3px solid #2D2A32; border-radius: 24px; box-shadow: 6px 6px 0 #2D2A32; padding: 18px 16px; text-align: center; font-family: 'Quicksand', 'Be Vietnam Pro', sans-serif; }
      .gh-stage { width: 158px; height: 168px; margin: 8px auto 10px; border-radius: 22px; border: 2.4px solid #2D2A32; box-shadow: 3px 3px 0 #2D2A32; padding: 10px; }
      #ghMascotVase { position: absolute; right: -13px; bottom: -7px; width: 44px; height: 48px; z-index: 6; cursor: pointer; filter: drop-shadow(1.5px 2px 0 rgba(34, 26, 38, 0.35)); transition: transform 0.16s ease; }
      #ghMascotVase:hover { transform: scale(1.14) rotate(4deg); }

      /* === FIX CHUẨN GIAO DIỆN ĐIỆN THOẠI (ĐỨNG YÊN 100%, KHÔNG TRƯỢT NGANG) === */
      @media (max-width: 540px) {
        .pz-backdrop {
          padding: 8px;
          padding-top: max(10px, env(safe-area-inset-top));
          padding-bottom: max(10px, env(safe-area-inset-bottom));
        }
        .pz-modal {
          width: 100%;
          max-width: calc(100vw - 16px);
          max-height: 86dvh;
          padding: 12px 10px 14px;
          border-width: 2.5px;
          box-shadow: 4px 4px 0px #2D2A32;
        }
        .pz-head {
          padding-bottom: 8px;
          margin-bottom: 9px;
          gap: 6px;
        }
        .pz-title {
          font-size: 15.5px;
          flex-wrap: wrap;
          min-width: 0;
          gap: 5px;
        }
        .pz-coin-pill {
          font-size: 12px;
          padding: 2px 8px;
        }
        .pz-close {
          flex-shrink: 0;
          width: 30px;
          height: 30px;
        }
        .pz-tabs {
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 4px;
          margin-bottom: 10px;
        }
        .pz-tab {
          flex-direction: column;
          gap: 2px;
          padding: 5px 2px;
          font-size: 10px;
          line-height: 1.1;
          white-space: normal;
          text-align: center;
        }
        .pz-tab-ic {
          font-size: 15px;
        }
        .pz-tab-lb {
          display: block;
          width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .pz-bond-box {
          padding: 9px;
          gap: 9px;
        }
        .pz-pet-avatar {
          width: 52px;
          height: 52px;
          font-size: 28px;
          border-radius: 14px;
        }
        .pz-grid-2 {
          gap: 7px;
        }
        .pz-grid-3 {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 7px;
        }
        .pz-card {
          padding: 8px 7px;
        }
        .pz-btn {
          font-size: 11.5px;
          padding: 6px 8px;
          max-width: 100%;
          white-space: normal;
          line-height: 1.2;
        }
        .pz-wheel-stage {
          width: 216px;
          height: 216px;
        }
        .pz-wheel-rotator svg {
          width: 100%;
          height: 100%;
          display: block;
        }
        .pz-tarot-table {
          padding: 10px 8px;
        }
        .pz-tarot-spread {
          gap: 8px;
        }
        .pz-tcard-col {
          width: 96px;
        }
        .pz-tcard-wrap {
          width: 96px;
          height: 166px;
        }
        .pz-tcard-sym {
          font-size: 26px;
          margin: 3px 0;
        }
        .pz-fan-stage {
          height: 150px;
          justify-content: flex-start;
          overflow-x: auto;
          overflow-y: hidden;
          overscroll-behavior-x: contain;
          -webkit-overflow-scrolling: touch;
          padding: 16px 18px 24px;
          scrollbar-width: none;
        }
        .pz-fan-stage::-webkit-scrollbar { display: none; }
        .pz-fan-card {
          flex: 0 0 54px;
          width: 54px;
          height: 94px;
          margin-left: -8px;
          transform: translateY(calc(var(--fy, 0px) * 0.4)) rotate(calc(var(--fa, 0deg) * 0.35));
        }
        .pz-pick-slot {
          width: 60px;
          height: 104px;
        }
        .gh-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 6px;
        }
        .gh-jar {
          padding: 6px 4px;
          min-width: 0;
        }
        .gh-jar-art {
          width: 56px;
          height: 60px;
        }
      }

      /* v1.7: Nhật ký Tarot */
      .pz-hist-list { display: flex; flex-direction: column; gap: 6px; }
      .pz-hist-item {
        background: rgba(255, 255, 255, 0.06);
        border: 1.5px solid rgba(229, 193, 105, 0.4);
        border-radius: 12px;
        padding: 7px 10px;
        font-size: 12px;
        color: #F6EFE0;
      }
      .pz-hist-item summary {
        cursor: pointer;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 3px 8px;
      }
      .pz-hist-time { color: #F5E1A4; font-weight: 800; font-size: 11px; }
      .pz-hist-cards { font-size: 15px; letter-spacing: 1px; }
      .pz-hist-thumb {
        width: 44px;
        height: 76px;
        border-radius: 6px;
        border: 1.5px solid #E5C169;
        overflow: hidden;
        cursor: pointer;
        background: #14223B;
        flex-shrink: 0;
      }
      .pz-hist-thumb.reversed .pz-timg { transform: rotate(180deg); }
      .pz-hist-thumb.is-shadow { border: 1.5px dashed #C4B5FD; }
      .pz-hist-q { color: #C7D6E8; font-style: italic; flex-basis: 100%; min-width: 0; overflow-wrap: anywhere; }
      .pz-hist-body { margin-top: 7px; display: flex; flex-direction: column; gap: 6px; }
      .pz-hist-row { line-height: 1.4; }
      .pz-hist-meaning { color: #CBD5E1; font-size: 11.5px; margin-top: 1px; }

      /* v1.7: hỗ trợ bàn phím & giảm chuyển động */
      .pz-btn:focus-visible,
      .pz-tab:focus-visible,
      .pz-close:focus-visible,
      .pz-suit-chip:focus-visible,
      .pz-tarot-subtabs button:focus-visible,
      #pzDockBtn:focus-visible,
      .pz-tbox:focus-visible,
      .pz-tcard-wrap:focus-visible,
      .pz-album-slot:focus-visible,
      .pz-hist-item summary:focus-visible {
        outline: 3px solid #7C3AED;
        outline-offset: 2px;
      }
      @media (prefers-reduced-motion: reduce) {
        .pz-backdrop *, .gh-modal-bg *, #ghMascotVase * {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
        }
        .pz-tarot-table * {
          transition-duration: 0.01ms !important;
          transition-delay: 0s !important;
        }
      }

      /* iOS tự zoom khi ô nhập < 16px (cả khi xoay ngang) */
      @media (max-width: 540px), (hover: none) and (pointer: coarse) {
        .pz-tarot-q-input, .pz-tarot-note-input { font-size: 16px; }
      }

      /* === Đồng bộ chế độ Pixel (pixel.js): góc vuông, không blur, giữ nền đêm + chỉ vàng === */
      html.px-mode .pz-backdrop,
      html.px-mode .pz-lightbox-bg {
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
      }
      html.px-mode .pz-tarot-table,
      html.px-mode .pz-tarot-table *,
      html.px-mode .pz-lightbox-card,
      html.px-mode .pz-lightbox-card * {
        border-radius: 0 !important;
      }
      html.px-mode .pz-tarot-table,
      html.px-mode .pz-lightbox-card {
        border: 3px solid #E5C169 !important;
        box-shadow: 4px 4px 0 rgba(216, 180, 96, 0.6) !important;
      }
      html.px-mode .pz-tarot-table .pz-s-card,
      html.px-mode .pz-tarot-table .pz-fan-card,
      html.px-mode .pz-tarot-table .pz-tcard-face,
      html.px-mode .pz-tarot-table .pz-tcard-back {
        box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.55);
      }
    `;
    document.head.appendChild(style);
  }

  /* -------------------------------------------------
     6. NHÀ KÍNH SVG & BÌNH HOA ĐẶT CẠNH LINH VẬT
     ------------------------------------------------- */
  function getVaseSvg(flowerId, isGolden = false) {
    const f = BOTANICAL_DB[flowerId] || BOTANICAL_DB.clover;
    return `
      <svg viewBox="0 0 100 108" fill="none" style="width:100%;height:100%;overflow:visible;">
        ${isGolden ? `<circle cx="50" cy="48" r="36" fill="#FEF08A" opacity="0.28"/>` : ''}
        <g class="gh-sway">${f.svg}</g>
        <path d="M35 72 H65 L69 96 Q50 103 31 96 Z" fill="${isGolden ? 'rgba(254, 240, 138, 0.78)' : 'rgba(224, 242, 254, 0.82)'}" stroke="#221A26" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M37 80 H63 L66 94 Q50 99 34 94 Z" fill="rgba(147, 197, 253, 0.45)"/>
        <rect x="33" y="68" width="34" height="6" rx="3" fill="#FFFFFF" stroke="#221A26" stroke-width="2.2"/>
        <line x1="39" y1="77" x2="37" y2="91" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>
      </svg>`;
  }

  function getDisplayedFlower() {
    try { return localStorage.getItem(DISPLAY_FLOWER_KEY) || ''; } catch (e) { return ''; }
  }

  function setDisplayedFlower(id) {
    try {
      if (id) localStorage.setItem(DISPLAY_FLOWER_KEY, id);
      else localStorage.removeItem(DISPLAY_FLOWER_KEY);
    } catch (e) {}
    renderMascotFlowerVase();
    if (window.InkDayPixel && typeof window.InkDayPixel.refresh === 'function') {
      window.InkDayPixel.refresh();
    }
    if (activeTab === 'garden' && isPlazaOpen()) {
      const body = document.getElementById('pzBody');
      if (body) renderGardenTab(body);
    }
  }

  function renderMascotFlowerVase() {
    const stage = document.getElementById('bunnyStage');
    if (!stage) return;
    let vase = document.getElementById('ghMascotVase');
    const fid = getDisplayedFlower();
    if (!fid || !BOTANICAL_DB[fid]) {
      if (vase) vase.remove();
      return;
    }
    if (!vase) {
      vase = document.createElement('div');
      vase.id = 'ghMascotVase';
      vase.addEventListener('click', (e) => {
        e.stopPropagation();
        openFlowerViewer(getDisplayedFlower());
      });
      stage.appendChild(vase);
    }
    vase.title = `Bình ${BOTANICAL_DB[fid].name} (Bấm để ngắm)`;
    /* Chỉ vẽ lại SVG khi bình hoa thật sự đổi (tránh giật animation đung đưa mỗi lần render mascot) */
    const vaseKey = `${fid}|${(plaza.goldenHarvests || 0) > 0 ? 'g' : 'n'}`;
    if (vase.dataset.pzKey !== vaseKey || !vase.firstChild) {
      vase.innerHTML = getVaseSvg(fid, (plaza.goldenHarvests || 0) > 0);
      vase.dataset.pzKey = vaseKey;
    }
  }

  function openFlowerViewer(flowerId) {
    const f = BOTANICAL_DB[flowerId];
    if (!f) return;
    const seedInfo = SEEDS.find(s => s.id === flowerId);
    const count = (plaza.harvested && plaza.harvested[flowerId]) || 0;
    const isDisplayed = getDisplayedFlower() === flowerId;

    let modal = document.getElementById('ghFlowerModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ghFlowerModal';
      modal.className = 'gh-modal-bg';
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
      document.body.appendChild(modal);
    }

    const tier = seedInfo ? seedInfo.tier : 'Thường';
    const tc = TIER_COLORS[tier] || TIER_COLORS['Thường'];

    modal.innerHTML = `
      <div class="gh-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11.5px;font-weight:800;color:#7C3AED;">🏡 NHÀ KÍNH INKDAY</span>
          <button type="button" id="ghCloseBtn" style="width:28px;height:28px;border-radius:9px;border:2px solid #2D2A32;background:#FFB5C2;font-weight:900;cursor:pointer;">✕</button>
        </div>
        <div class="gh-stage" style="background:${f.bg};">${getVaseSvg(flowerId, (plaza.goldenHarvests || 0) > 0)}</div>
        <span class="pz-seed-tier" style="background:${tc.bg};color:${tc.text};font-size:10.5px;">✦ ${tier}${seedInfo ? ` • ⏱️ ${formatSeedTime(seedInfo.mins)}` : ''}</span>
        <h3 style="margin:3px 0 0;font-family:'Mali',sans-serif;font-size:18px;font-weight:800;">${f.name}</h3>
        <div style="font-size:11.5px;font-style:italic;color:#6B7280;margin:2px 0 8px;">${f.latin} • Đã thu hoạch ×${count} đóa</div>
        <p style="font-size:13px;line-height:1.45;background:#FFF7ED;border:1.8px dashed #2D2A32;border-radius:12px;padding:8px 10px;margin:0 0 12px;">
          “${f.meaning}”
        </p>
        <button type="button" id="ghDisplayBtn" class="pz-btn ${isDisplayed ? 'mint' : 'hot'}" style="width:100%;font-size:13.5px;padding:9px;">
          ${isDisplayed ? '✓ Đang trưng bày cạnh Linh Vật (Bấm để cất)' : '🪴 Đặt bình hoa này cạnh Linh Vật'}
        </button>
      </div>
    `;

    modal.querySelector('#ghCloseBtn').addEventListener('click', () => modal.classList.remove('open'));
    modal.querySelector('#ghDisplayBtn').addEventListener('click', () => {
      if (isDisplayed) {
        setDisplayedFlower('');
        toast('Đã cất bình hoa về lại Nhà Kính!');
      } else {
        setDisplayedFlower(flowerId);
        playPlazaSfx('tap');
        toast(`🪴 Đã đặt bình ${f.name} cạnh linh vật trên màn hình chính!`);
      }
      openFlowerViewer(flowerId);
    });

    modal.classList.add('open');
  }

  /* -------------------------------------------------
     7. KHUNG MODAL & GẮN NÚT PHỐ XU SẠCH SẼ (HỢP TÁC UI-TIDY V5)
     ------------------------------------------------- */
  let activeTab = 'snacks';
  let tarotSubTab = 'draw';
  let tarotSuitFilter = 'all';
  let tarotQuestionDraft = '';
  let inspectedArcanaId = null;
  let tarotSession = null;
  let tarotShuffleTimer = null;
  let tarotTimers = [];            /* mọi setTimeout của nghi thức lật/chia bài, dọn khi reset phiên */
  let tarotNoteDraft = null;       /* ghi chú đang gõ dở { ts, text } để không mất khi vẽ lại */
  let tarotClarifyLockUntil = 0;   /* chặn chạm đúp nút Rút lá làm rõ (tránh trừ xu oan) */
  let tarotBackSeq = 0;
  let tarotLbReturnFocus = null;
  let wheelRotation = 0;
  let isWheelSpinning = false;
  let gardenTickId = null;

  function ensureModalDom() {
    if (document.getElementById('pzBackdrop')) return;

    const wrap = document.createElement('div');
    wrap.id = 'pzBackdrop';
    wrap.className = 'pz-backdrop';
    wrap.innerHTML = `
      <div class="pz-modal" role="dialog" aria-modal="true" aria-label="Phố Xu InkDay">
        <div class="pz-head">
          <h3 class="pz-title">🎪 Phố Xu InkDay <span class="pz-coin-pill">✦ <span id="pzCoinTop">0</span> xu</span></h3>
          <button type="button" class="pz-close" id="pzCloseBtn" aria-label="Đóng Phố Xu">✕</button>
        </div>

        <div class="pz-tabs" id="pzTabs" role="tablist">
          <button type="button" class="pz-tab active" role="tab" aria-selected="true" data-tab="snacks"><span class="pz-tab-ic">🍡</span><span class="pz-tab-lb">Ăn &amp; Khiên</span></button>
          <button type="button" class="pz-tab" role="tab" aria-selected="false" data-tab="wheel"><span class="pz-tab-ic">🍀</span><span class="pz-tab-lb">Vòng Quay</span></button>
          <button type="button" class="pz-tab" role="tab" aria-selected="false" data-tab="tarot"><span class="pz-tab-ic">🔮</span><span class="pz-tab-lb">Tarot</span></button>
          <button type="button" class="pz-tab" role="tab" aria-selected="false" data-tab="garden"><span class="pz-tab-ic">🌱</span><span class="pz-tab-lb">Vườn Mini</span></button>
          <button type="button" class="pz-tab" role="tab" aria-selected="false" data-tab="persona"><span class="pz-tab-ic">🗣️</span><span class="pz-tab-lb">Tính Cách</span></button>
        </div>

        <div id="pzBody"></div>
      </div>
    `;
    document.body.appendChild(wrap);

    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) closePlaza();
    });
    wrap.querySelector('#pzCloseBtn').addEventListener('click', closePlaza);

    wrap.querySelectorAll('#pzTabs .pz-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        if (isWheelSpinning) return;
        if (btn.dataset.tab !== 'tarot') resetTarotSession();
        activeTab = btn.dataset.tab;
        playPlazaSfx('tap');
        renderPlazaBody();
      });
    });
  }

  let prevBodyOverflow = '';
  let prevHtmlOverflow = '';
  let lastFocusedBeforePlaza = null;

  function isPlazaOpen() {
    const el = document.getElementById('pzBackdrop');
    return !!(el && el.classList.contains('open'));
  }

  function openPlaza(tab = null) {
    ensureModalDom();
    if (tab) {
      if (tab !== 'tarot') resetTarotSession();
      activeTab = tab;
    }
    const backdrop = document.getElementById('pzBackdrop');
    if (!backdrop.classList.contains('open')) {
      prevBodyOverflow = document.body.style.overflow;
      prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      lastFocusedBeforePlaza = document.activeElement && document.activeElement !== document.body
        ? document.activeElement : null;
    }
    backdrop.classList.add('open');
    const modal = backdrop.querySelector('.pz-modal');
    if (modal) {
      modal.scrollLeft = 0;
      modal.scrollTop = 0;
    }
    renderPlazaBody();
    startGardenTimer();
    const closeBtn = backdrop.querySelector('#pzCloseBtn');
    if (closeBtn) { try { closeBtn.focus({ preventScroll: true }); } catch (e) {} }
  }

  function closePlaza() {
    const el = document.getElementById('pzBackdrop');
    const wasOpen = !!(el && el.classList.contains('open'));
    if (el) el.classList.remove('open');
    document.body.style.overflow = prevBodyOverflow;
    document.documentElement.style.overflow = prevHtmlOverflow;
    stopGardenTimer();
    resetTarotSession();
    closeTarotLightbox();
    if (wasOpen && lastFocusedBeforePlaza && lastFocusedBeforePlaza.isConnected) {
      try { lastFocusedBeforePlaza.focus({ preventScroll: true }); } catch (e) {}
    }
    lastFocusedBeforePlaza = null;
  }

  let lastBadgeHtml = null;
  let lastBadgeEl = null;
  function updatePlazaBadges() {
    const dockBtn = document.getElementById('pzDockBtn');
    if (!dockBtn) return;
    const hasReadyPlant = plaza.pots.some(p => p && Date.now() >= p.readyAt);
    const hasFreeTarot = plaza.lastFreeTarotDate !== getTodayStr();
    const x2 = plaza.doubleCoinCharges > 0 ? `<span class="pz-dock-badge">x2</span>` : '';
    const dot = (hasReadyPlant || hasFreeTarot) && !x2 ? `<span class="pz-dock-badge">!</span>` : '';
    const html = `🎪 Phố Xu${x2}${dot}`;
    /* chỉ ghi DOM khi nội dung đổi (hoặc nút vừa được gắn lại) */
    if (html === lastBadgeHtml && dockBtn === lastBadgeEl) return;
    dockBtn.innerHTML = html;
    lastBadgeHtml = html;
    lastBadgeEl = dockBtn;
  }

  function injectPlazaDockButton() {
    let pzBtn = document.getElementById('pzDockBtn');
    if (pzBtn && pzBtn.isConnected) {
      updatePlazaBadges();
      return true;
    }

    const tidyItems = document.getElementById('tidyItems');
    const dock = document.getElementById('id-upgrade-dock');
    if (!tidyItems && !dock) return false;

    if (!pzBtn) {
      pzBtn = document.createElement('button');
      pzBtn.type = 'button';
      pzBtn.id = 'pzDockBtn';
      pzBtn.className = 'id-dock-btn';
      pzBtn.style.background = '#FFF099';
      pzBtn.style.color = '#2D2A32';
      pzBtn.innerHTML = '🎪 Phố Xu';
      pzBtn.addEventListener('click', () => {
        playPlazaSfx('tap');
        openPlaza();
      });
    }

    if (tidyItems) {
      pzBtn.classList.add('tidy-adopted-btn', 'tidy-order-0');
      tidyItems.prepend(pzBtn);
      const tray = document.getElementById('inkdayUtilityTray');
      if (tray) tray.classList.remove('tidy-empty');
    } else if (dock) {
      dock.prepend(pzBtn);
    }

    updatePlazaBadges();
    return true;
  }

  /* -------------------------------------------------
     8. RENDER NỘI DUNG 5 GIAN HÀNG
     ------------------------------------------------- */
  function renderPlazaBody() {
    const coinTop = document.getElementById('pzCoinTop');
    if (coinTop) coinTop.textContent = String(getCoins());

    document.querySelectorAll('#pzTabs .pz-tab').forEach(b => {
      const on = b.dataset.tab === activeTab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    const body = document.getElementById('pzBody');
    if (!body) return;

    if (activeTab === 'snacks') renderSnacksTab(body);
    else if (activeTab === 'wheel') renderWheelTab(body);
    else if (activeTab === 'tarot') renderTarotTab(body);
    else if (activeTab === 'garden') renderGardenTab(body);
    else if (activeTab === 'persona') renderPersonaTab(body);
  }

  /* === TAB 1: QUÁN ĂN VẶT + CẤP THÂN MẬT + KHIÊN GIỮ CHUỖI === */
  function renderSnacksTab(body) {
    const pet = getActiveMascotInfo();
    const bond = getBondInfo();

    body.innerHTML = `
      <div class="pz-bond-box">
        <div class="pz-pet-avatar" id="pzPetAvatar">${pet.icon}</div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong style="font-family:'Mali',sans-serif;font-size:14.5px;">${pet.name} • Thân mật Lv.${bond.lv}</strong>
            <span class="pz-fav-tag">💕 ${bond.title}</span>
          </div>
          <div class="pz-bar-track"><div class="pz-bar-fill" style="width:${bond.cur}%"></div></div>
          <div style="font-size:11.5px;color:#5E5568;display:flex;justify-content:space-between;">
            <span>Đã đút ăn: <b>${plaza.snacksFed}</b> lần</span>
            <span>${bond.lv >= 10 ? 'MAX 💖' : `${bond.cur}/100 tim`}</span>
          </div>
          <div id="pzPetReaction" style="font-size:12px;font-weight:700;color:#C2255C;margin-top:4px;">
            Đút món khoái khẩu của ${pet.name} để nhận x1.5 tim thân mật nha!
          </div>
        </div>
      </div>

      <div style="font-family:'Mali',sans-serif;font-weight:800;font-size:14px;margin-bottom:7px;">
        🍡 Quán Ăn Vặt Linh Vật (20 – 45 xu)
      </div>
      <div class="pz-grid-2" style="margin-bottom:13px;">
        ${SNACKS.map(s => {
          const isFav = s.fav === pet.key;
          return `
            <div class="pz-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:5px;${isFav ? 'background:#FFF7FA;border-color:#EC2B7A;' : ''}">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:26px;">${s.icon}</span>
                  ${isFav ? '<span class="pz-fav-tag">💖 Gu bé này x1.5</span>' : `<span style="font-size:11px;font-weight:700;color:#666;">+${s.bond} tim</span>`}
                </div>
                <div style="font-family:'Mali',sans-serif;font-weight:800;font-size:13px;margin-top:2px;">${s.name}</div>
                <div style="font-size:11px;color:#666;line-height:1.3;">${s.desc}</div>
              </div>
              <button type="button" class="pz-btn ${isFav ? 'hot' : 'pink'}" data-feed="${s.id}" style="width:100%;margin-top:3px;">
                Mua đút (${s.price} xu)
              </button>
            </div>
          `;
        }).join('')}
      </div>

      <div class="pz-card" style="background:linear-gradient(135deg,#EBF5FF,#F0FDF4);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <div style="flex:1;min-width:190px;">
          <div style="font-family:'Mali',sans-serif;font-weight:800;font-size:14px;">
            🛡️ Khiên Giữ Chuỗi (Đang trữ: ${plaza.shields}/3)
          </div>
          <div style="font-size:11.5px;color:#475569;margin-top:2px;line-height:1.35;">
            Tự động vỡ đỡ đạn nếu lỡ quên lên lịch 1 ngày, bảo vệ chuỗi 30 ngày khỏi reset!
            ${plaza.shieldShards > 0 ? `<br><b>✨ Đang có ${plaza.shieldShards}/2 Mảnh Khiên</b> (quay thêm 1 mảnh là ghép miễn phí).` : ''}
          </div>
        </div>
        <button type="button" class="pz-btn blue" id="pzBuyShieldBtn" ${plaza.shields >= 3 ? 'disabled' : ''}>
          ${plaza.shields >= 3 ? '✓ Đã đầy 3/3' : 'Mua Khiên (120 xu)'}
        </button>
      </div>
    `;

    body.querySelectorAll('[data-feed]').forEach(btn => {
      btn.addEventListener('click', () => {
        const snack = SNACKS.find(x => x.id === btn.dataset.feed);
        if (!snack) return;
        if (getCoins() < snack.price) {
          toast(`Còn thiếu ${snack.price - getCoins()} xu để mua ${snack.name} rồi!`);
          return;
        }
        const prevLv = getBondInfo().lv;
        const isFav = snack.fav === pet.key;
        const gain = isFav ? Math.round(snack.bond * 1.5) : snack.bond;

        addCoins(-snack.price);
        plaza.bondPoints += gain;
        plaza.snacksFed += 1;
        addXp(8);
        savePlaza();

        playPlazaSfx('munch');
        const newBond = getBondInfo();
        renderSnacksTab(body);

        const avatar = document.getElementById('pzPetAvatar');
        const react = document.getElementById('pzPetReaction');
        if (avatar) {
          avatar.classList.add('munching');
          ['💖', '✨', snack.icon].forEach((em, idx) => {
            const h = document.createElement('span');
            h.className = 'pz-heart-pop';
            h.textContent = em;
            h.style.left = `${14 + idx * 18}px`;
            h.style.top = '14px';
            avatar.appendChild(h);
            setTimeout(() => h.remove(), 900);
          });
        }
        if (react) {
          react.textContent = prevLv >= 10
            ? `“${snack.name} ngon quá! Thân mật đã MAX 💖 nên chỉ nhận thêm +8 XP thôi nha.”`
            : isFav
              ? `“Áaaa ${snack.name} đúng món tủ!! Ngon xỉu luôn (+${gain} tim 💖)”`
              : `“Nham nham~ ${snack.name} ngon quá đi mất (+${gain} tim ✨)”`;
        }
        if (typeof setMascotSpeech === 'function') {
          setMascotSpeech(`${pet.name} vừa măm ${snack.icon} ${snack.name} ngon lành (+${gain} tim thân mật)!`);
        }
        if (newBond.lv > prevLv) {
          playPlazaSfx('win');
          if (typeof spawnDoodleBurst === 'function') spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 3, true);
          toast(`💖 THĂNG CẤP THÂN MẬT Lv.${newBond.lv}: ${newBond.title}!`);
        }
      });
    });

    const shieldBtn = body.querySelector('#pzBuyShieldBtn');
    if (shieldBtn) {
      shieldBtn.addEventListener('click', () => {
        if (plaza.shields >= 3) return;
        if (getCoins() < 120) {
          toast(`Thiếu ${120 - getCoins()} xu để mua Khiên Giữ Chuỗi nha!`);
          return;
        }
        addCoins(-120);
        plaza.shields += 1;
        savePlaza();
        playPlazaSfx('win');
        toast(`🛡️ Đã trang bị thêm 1 Khiên Giữ Chuỗi! (${plaza.shields}/3)`);
        renderSnacksTab(body);
      });
    }
  }

  /* === TAB 2: VÒNG QUAY HÔM NAY (30 XU/LƯỢT) === */
  function buildWheelSvg() {
    const n = WHEEL_PRIZES.length;
    const step = 360 / n;
    let slices = '';
    for (let i = 0; i < n; i++) {
      const startDeg = i * step - 90;
      const endDeg = startDeg + step;
      const r = 120;
      const x1 = 124 + r * Math.cos((startDeg * Math.PI) / 180);
      const y1 = 124 + r * Math.sin((startDeg * Math.PI) / 180);
      const x2 = 124 + r * Math.cos((endDeg * Math.PI) / 180);
      const y2 = 124 + r * Math.sin((endDeg * Math.PI) / 180);
      const midDeg = startDeg + step / 2;
      const tx = 124 + 78 * Math.cos((midDeg * Math.PI) / 180);
      const ty = 124 + 78 * Math.sin((midDeg * Math.PI) / 180);

      slices += `
        <path d="M124,124 L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z"
              fill="${WHEEL_PRIZES[i].color}" stroke="#2D2A32" stroke-width="2"/>
        <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="middle"
              transform="rotate(${(midDeg + 90).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})"
              font-family="Mali, sans-serif" font-weight="800" font-size="11.5" fill="#2D2A32">
          ${WHEEL_PRIZES[i].label}
        </text>
      `;
    }
    return `<svg viewBox="0 0 248 248" width="248" height="248">${slices}</svg>`;
  }

  function renderWheelTab(body) {
    body.innerHTML = `
      <div style="text-align:center;">
        <div class="pz-buff-strip">
          <span class="pz-buff-pill">⚡ Buff x2 Xu: ${plaza.doubleCoinCharges} kèo</span>
          <span class="pz-buff-pill" style="background:#CBE4FF;">🛡️ Mảnh Khiên: ${plaza.shieldShards}/2</span>
          <span class="pz-buff-pill" style="background:#E2D4FF;">✨ Phân Ánh Trăng: ${plaza.freeFertilizers}</span>
        </div>

        <div class="pz-wheel-stage">
          <div class="pz-wheel-pin"></div>
          <div class="pz-wheel-rotator" id="pzWheelRotor" style="transform:rotate(${wheelRotation}deg);">
            ${buildWheelSvg()}
          </div>
          <div class="pz-wheel-center">🍀</div>
        </div>

        <button type="button" class="pz-btn hot" id="pzSpinBtn" ${isWheelSpinning ? 'disabled' : ''} style="font-size:15px;padding:9px 22px;">
          🎰 Quay Thử Vận May (30 xu)
        </button>

        <div id="pzWheelResult" class="pz-card" style="margin-top:11px;min-height:46px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;background:#FFF9EB;">
          ${plaza.lastWheel
            ? `<div>🎡 Lần quay gần nhất: ${esc(plaza.lastWheel.full)}</div>`
            : 'Bấm quay để săn Buff x2 Xu, Nổ hũ +80 xu hoặc Mảnh Khiên giữ chuỗi nha!'}
        </div>
      </div>
    `;

    const spinBtn = body.querySelector('#pzSpinBtn');
    const rotor = body.querySelector('#pzWheelRotor');
    const resBox = body.querySelector('#pzWheelResult');

    spinBtn.addEventListener('click', () => {
      if (isWheelSpinning) return;
      if (getCoins() < 30) {
        toast('Còn thiếu xu rồi, chạy thêm plan rồi quay tiếp nha!');
        return;
      }

      isWheelSpinning = true;
      spinBtn.disabled = true;
      resBox.textContent = 'Đang quay vù vù... Chờ tín hiệu vũ trụ nha ✨';

      const idx = Math.floor(Math.random() * WHEEL_PRIZES.length);
      const prize = WHEEL_PRIZES[idx];

      /* v1.7: trừ xu + trao thưởng + lưu NGAY LẬP TỨC (một giao dịch duy nhất),
         hiệu ứng quay phía dưới chỉ là phần "lộ kết quả" nên reload giữa chừng không mất gì */
      addCoins(-30);
      const wheelOutcome = applyWheelPrize(prize);
      plaza.lastWheel = { id: prize.id, full: prize.full + wheelOutcome.plain, ts: Date.now() };
      savePlaza();

      const step = 360 / WHEEL_PRIZES.length;
      const targetCenter = idx * step + step / 2;
      const desiredMod = (360 - targetCenter + (Math.random() - 0.5) * 18 + 360) % 360;
      const currentMod = ((wheelRotation % 360) + 360) % 360;
      const delta = (desiredMod - currentMod + 360) % 360;
      wheelRotation += 360 * 5 + delta;

      rotor.style.transform = `rotate(${wheelRotation}deg)`;

      let tickCount = 0;
      const tickTimer = setInterval(() => {
        tickCount++;
        playPlazaSfx('tick');
        if (tickCount >= 18) clearInterval(tickTimer);
      }, 185);

      setTimeout(() => {
        clearInterval(tickTimer);
        isWheelSpinning = false;

        playPlazaSfx('win');
        if (typeof spawnDoodleBurst === 'function') spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 3, prize.id === 'jackpot');

        /* Chỉ vẽ lại tab nếu người dùng vẫn đang ở đúng Vòng Quay; nếu đã đóng/đổi tab thì báo bằng toast */
        const liveBody = document.getElementById('pzBody');
        if (isPlazaOpen() && activeTab === 'wheel' && liveBody && liveBody === body && body.isConnected) {
          renderWheelTab(body);
          const newRes = body.querySelector('#pzWheelResult');
          if (newRes) newRes.innerHTML = `<div>🎉 ${prize.full}${wheelOutcome.html}</div>`;
        } else {
          toast(`🎡 Vòng Quay: ${prize.full}${wheelOutcome.plain}`);
        }
      }, 4300);
    });
  }

  /* Trao thưởng Vòng Quay (tách riêng để áp dụng ngay khi bấm quay). Trả về chuỗi phụ dạng text + html */
  function applyWheelPrize(prize) {
    let plain = '';
    let html = '';

    if (prize.id === 'x2') {
      plaza.doubleCoinCharges += 1;
    } else if (prize.id === 'jackpot') {
      addCoins(80);
    } else if (prize.id === 'snack') {
      awardBond(18);
      plaza.snacksFed += 1;
    } else if (prize.id === 'shard') {
      plaza.shieldShards += 1;
      if (plaza.shieldShards >= 2) {
        plaza.shieldShards -= 2;
        if (plaza.shields < 3) {
          plaza.shields += 1;
          plain = ' 🎉 Đủ 2 mảnh -> Tự ghép thành +1 Khiên Giữ Chuỗi!';
        } else {
          addCoins(60);
          plain = ' (Khiên đã đầy 3/3 nên quy đổi thành +60 xu!)';
        }
        html = esc(plain);
      }
    } else if (prize.id === 'fert') {
      plaza.freeFertilizers += 1;
    } else if (prize.id === 'refund') {
      addCoins(35);
    } else if (prize.id === 'xp') {
      addXp(40);
    } else if (prize.id === 'prophecy') {
      addCoins(15);
      const line = SILLY_PROPHECIES[Math.floor(Math.random() * SILLY_PROPHECIES.length)];
      plain = ` “${line}”`;
      html = `<div style="margin-top:5px;color:#C2255C;font-style:italic;">“${esc(line)}”</div>`;
    }
    return { plain, html };
  }

  /* === TAB 3: QUẦY TAROT READER PRO v2.1 (78 LÁ ẢNH THẬT + XÀO/XÒE/LẬT 3D/PHÓNG TO) === */
  const TAROT_BACK_SVG =
    '<svg viewBox="0 0 120 208" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="pzBackBg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#142344"/>' +
          '<stop offset="55%" stop-color="#0B1326"/>' +
          '<stop offset="100%" stop-color="#1A1538"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<rect width="120" height="208" fill="url(#pzBackBg)"/>' +
      '<rect x="7" y="7" width="106" height="194" rx="7" fill="none" stroke="#E5C169" stroke-width="1.6"/>' +
      '<rect x="12" y="12" width="96" height="184" rx="5" fill="none" stroke="#E5C169" stroke-width="0.9" stroke-dasharray="3 2.5" opacity="0.75"/>' +
      '<circle cx="19" cy="19" r="2.2" fill="#FDE68A"/>' +
      '<circle cx="101" cy="19" r="2.2" fill="#FDE68A"/>' +
      '<circle cx="19" cy="189" r="2.2" fill="#FDE68A"/>' +
      '<circle cx="101" cy="189" r="2.2" fill="#FDE68A"/>' +
      '<ellipse cx="60" cy="104" rx="34" ry="56" fill="none" stroke="#E5C169" stroke-width="1.1" opacity="0.6"/>' +
      '<path d="M60 32 L63 42 L73 45 L63 48 L60 58 L57 48 L47 45 L57 42 Z" fill="#FDE68A" opacity="0.9"/>' +
      '<path d="M60 150 L63 160 L73 163 L63 166 L60 176 L57 166 L47 163 L57 160 Z" fill="#FDE68A" opacity="0.9"/>' +
      '<circle cx="60" cy="104" r="22" fill="none" stroke="#E5C169" stroke-width="1.4"/>' +
      '<path d="M60.0 76.0 L64.6 92.9 L79.8 84.2 L71.1 99.4 L88.0 104.0 L71.1 108.6 L79.8 123.8 L64.6 115.1 L60.0 132.0 L55.4 115.1 L40.2 123.8 L48.9 108.6 L32.0 104.0 L48.9 99.4 L40.2 84.2 L55.4 92.9 Z" fill="#E5C169" opacity="0.88"/>' +
      '<circle cx="60" cy="104" r="7" fill="#0B1326" stroke="#FDE68A" stroke-width="1.4"/>' +
      '<path d="M62.5 99.5 A5 5 0 1 0 62.5 108.5 A3.8 3.8 0 1 1 62.5 99.5 Z" fill="#FDE68A"/>' +
      '<circle cx="32" cy="70" r="1.4" fill="#FDE68A" opacity="0.7"/>' +
      '<circle cx="88" cy="70" r="1.4" fill="#FDE68A" opacity="0.7"/>' +
      '<circle cx="32" cy="138" r="1.4" fill="#FDE68A" opacity="0.7"/>' +
      '<circle cx="88" cy="138" r="1.4" fill="#FDE68A" opacity="0.7"/>' +
    '</svg>';

  /* Mỗi bản SVG mặt lưng cần id gradient riêng (tránh trùng id trong DOM) */
  function buildTarotBackSvg() {
    tarotBackSeq += 1;
    return TAROT_BACK_SVG.replace(/pzBackBg/g, 'pzBackBg' + tarotBackSeq);
  }

  /* Tỷ lệ Lá Ngược đúng 50/50 khi công tắc đang bật */
  function rollTarotReversed() {
    return plaza.tarotAllowReversed !== false && Math.random() < 0.5;
  }

  /* Ảnh lá bài (tải lười) + khối dự phòng; phần tử cha phải có class pz-tbox */
  function buildTarotImgHtml(card) {
    const suit = getTarotSuitInfo(card.suit);
    return `<img class="pz-timg" src="${esc(getTarotImgUrl(card.id))}" alt="${esc(card.en)}" loading="lazy" decoding="async" />` +
      `<span class="pz-tfb" style="background:${suit.bg};color:${suit.accent};"><span class="pz-tfb-sym">${card.sym}</span><span class="pz-tfb-name">${esc(card.vi)}</span></span>`;
  }

  function bindTarotActivate(el, fn) {
    el.addEventListener('click', fn);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); }
    });
  }

  /* Cuộn riêng khung Phố Xu để phần tử lọt vào tầm nhìn (không đụng cuộn trang) */
  function revealInPlaza(el) {
    const modal = el && el.closest ? el.closest('.pz-modal') : null;
    if (!modal) return;
    const box = el.getBoundingClientRect();
    const view = modal.getBoundingClientRect();
    if (box.top < view.top || box.bottom > view.bottom) {
      modal.scrollTop += box.top - view.top - 60;
    }
  }

  function tarotLater(fn, ms) {
    const id = setTimeout(() => {
      tarotTimers = tarotTimers.filter(t => t !== id);
      fn();
    }, ms);
    tarotTimers.push(id);
  }

  function getTarotCard(id) {
    return TAROT_DECK[Number(id)] || TAROT_DECK[0];
  }

  function getTarotSuitInfo(suitKey) {
    return TAROT_SUITS[suitKey] || TAROT_SUITS.major;
  }

  function getTarotImgUrl(id) {
    const num = Math.max(0, Math.min(TAROT_DECK.length - 1, Number(id) || 0));
    return TAROT_IMG_DIR + String(num).padStart(2, '0') + '.webp';
  }

  function safeTarotVibrate(ms) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(ms);
    } catch (e) {}
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function getSpreadPositions(count) {
    if (count === 1) return ['Thông điệp hôm nay'];
    if (count === 5) return ['Tình huống', 'Thử thách', 'Ẩn khuất', 'Lời khuyên', 'Kết quả'];
    return ['Quá khứ', 'Hiện tại', 'Lời khuyên'];
  }

  function resetTarotSession() {
    if (tarotShuffleTimer) {
      clearTimeout(tarotShuffleTimer);
      tarotShuffleTimer = null;
    }
    tarotTimers.forEach(id => clearTimeout(id));
    tarotTimers = [];
    tarotSession = null;
  }

  function closeTarotLightbox() {
    const lb = document.getElementById('pzTarotLightbox');
    if (!lb || !lb.classList.contains('open')) return;
    lb.classList.remove('open');
    if (tarotLbReturnFocus && tarotLbReturnFocus.isConnected) {
      try { tarotLbReturnFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    tarotLbReturnFocus = null;
  }

  function openTarotLightbox(cardId, reversed, posLabel) {
    const c = getTarotCard(cardId);
    const suit = getTarotSuitInfo(c.suit);
    let modal = document.getElementById('pzTarotLightbox');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pzTarotLightbox';
      modal.className = 'pz-lightbox-bg';
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeTarotLightbox();
      });
      document.body.appendChild(modal);
    }

    const isRev = Boolean(reversed);
    const straightLabel = '↻ Xoay xuôi để ngắm chi tiết tranh';
    const reversedLabel = '↺ Xem đúng chiều Lá Ngược';

    modal.innerHTML = `
      <div class="pz-lightbox-card" role="dialog" aria-modal="true" aria-label="${esc(c.vi)}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="font-size:11px;font-weight:800;color:${suit.accent};">${suit.icon} ${esc(suit.name)} • ${esc(c.num)}${posLabel ? ' • ' + esc(posLabel) : ''}</span>
          <button type="button" id="pzLbClose" class="pz-close" style="width:28px;height:28px;font-size:12px;" aria-label="Đóng">✕</button>
        </div>
        <div class="pz-lb-art-wrap pz-tbox ${isRev ? 'reversed' : ''}" id="pzLbArt">${buildTarotImgHtml(c)}</div>
        ${isRev ? `<button type="button" class="pz-rev-toggle" id="pzLbFlipView" style="margin-bottom:8px;">${straightLabel}</button>` : ''}
        <h4 style="margin:2px 0 0;font-family:'Mali',sans-serif;font-size:17px;color:#FDE68A;">${c.sym} ${esc(c.vi)}</h4>
        <div style="font-size:12px;color:#CBD5E1;margin-bottom:8px;">${esc(c.en)} — ${isRev ? '<span style="color:#FDA4AF;font-weight:800;">↓ Lá Ngược</span>' : '<span style="color:#86EFAC;font-weight:800;">↑ Lá Xuôi</span>'}</div>
        <div style="text-align:left;background:rgba(255,255,255,0.06);border:1.5px solid ${suit.border};border-radius:12px;padding:9px 11px;font-size:12.5px;line-height:1.48;">
          <div style="margin-bottom:5px;"><b style="color:#86EFAC;">↑ Xuôi:</b> ${esc(c.up)}</div>
          <div style="margin-bottom:5px;"><b style="color:#FDA4AF;">↓ Ngược:</b> ${esc(c.rev)}</div>
          <div style="color:#F5E1A4;">💡 <b>Gợi ý:</b> ${esc(c.tip)}</div>
        </div>
      </div>
    `;

    wireTarotImgFallbacks(modal);

    const closeBtn = modal.querySelector('#pzLbClose');
    closeBtn.addEventListener('click', closeTarotLightbox);

    const flipView = modal.querySelector('#pzLbFlipView');
    if (flipView) {
      flipView.addEventListener('click', () => {
        const rotated = modal.querySelector('#pzLbArt').classList.toggle('reversed');
        flipView.textContent = rotated ? straightLabel : reversedLabel;
        playPlazaSfx('tap');
      });
    }

    if (!modal.classList.contains('open')) tarotLbReturnFocus = document.activeElement;
    modal.classList.add('open');
    try { closeBtn.focus({ preventScroll: true }); } catch (e) {}
  }

  function syncReadingToHistory(reading) {
    if (!reading || !reading.ts) return;
    if (!Array.isArray(plaza.tarotHistory)) plaza.tarotHistory = [];
    const copy = JSON.parse(JSON.stringify(reading));
    const idx = plaza.tarotHistory.findIndex(h => h && h.ts === reading.ts);
    if (idx !== -1) {
      plaza.tarotHistory[idx] = copy;
    } else {
      plaza.tarotHistory.unshift(copy);
      if (plaza.tarotHistory.length > TAROT_HISTORY_MAX) plaza.tarotHistory.length = TAROT_HISTORY_MAX;
    }
  }

  function buildTarotCardHtml(entry, idx, isFlipped) {
    const card = getTarotCard(entry.id);
    const suit = getTarotSuitInfo(card.suit);
    const imgUrl = getTarotImgUrl(card.id);
    return `
      <div class="pz-tcard-col">
        <div class="pz-tcard-pos-lbl">${esc(entry.pos)}</div>
        <div class="pz-tcard-wrap ${isFlipped ? 'flipped' : ''}" data-cidx="${idx}" data-cid="${card.id}" data-crev="${entry.reversed ? '1' : '0'}" data-cpos="${esc(entry.pos)}" role="button" tabindex="0" aria-label="${isFlipped ? esc(card.vi) + (entry.reversed ? ', lá ngược' : ', lá xuôi') + '. Chạm để phóng to' : 'Chạm để lật lá ' + esc(entry.pos)}">
          <div class="pz-tcard-inner">
            <div class="pz-tcard-back">
              ${buildTarotBackSvg()}
              <span class="pz-tcard-tap-hint">Chạm để lật</span>
            </div>
            <div class="pz-tcard-face ${entry.reversed ? 'reversed' : ''}" style="background:${suit.bg};border-color:${suit.border};">
              ${entry.isNew ? '<span class="pz-tcard-badge">MỚI!</span>' : ''}
              <img class="pz-tcard-img" src="${esc(imgUrl)}" alt="${esc(card.en)}" loading="lazy" decoding="async" />
              <div class="pz-tcard-fallback">
                <div style="font-size:9.5px;color:${suit.accent};font-weight:800;">${suit.icon} ${esc(card.num)}</div>
                <div class="pz-tcard-sym">${card.sym}</div>
                <div style="font-family:'Mali',sans-serif;font-size:11px;font-weight:800;line-height:1.15;">${esc(card.vi)}</div>
                <div style="font-size:8.8px;color:#CBD5E1;line-height:1.15;">${esc(card.en)}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="pz-tcard-caption" data-cap-idx="${idx}" style="${isFlipped ? '' : 'visibility:hidden;'}">
          <div class="pz-tcard-name">${esc(card.vi)}</div>
          <div class="pz-tcard-orient" style="color:${entry.reversed ? '#FDA4AF' : '#86EFAC'};">
            ${entry.reversed ? '↓ Ngược' : '↑ Xuôi'} • 🔍
          </div>
        </div>
      </div>
    `;
  }

  function wireTarotImgFallbacks(container) {
    if (!container) return;
    container.querySelectorAll('img.pz-tcard-img, img.pz-timg').forEach(img => {
      if (img.dataset.pzFbBound) return;
      img.dataset.pzFbBound = '1';
      img.addEventListener('error', () => {
        if (img.parentElement) img.parentElement.classList.add('img-fallback');
      });
    });
  }

  function formatReadingTime(r) {
    if (r && r.ts) {
      try {
        return new Date(r.ts).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      } catch (e) {}
    }
    return (r && r.date) || '';
  }

  function renderTarotHistory(inner, body) {
    const list = Array.isArray(plaza.tarotHistory) ? plaza.tarotHistory : [];
    if (!list.length) {
      inner.innerHTML = `
        <div style="padding:20px 10px;border:1.5px dashed rgba(229,193,105,0.45);border-radius:14px;color:#B4C7DC;font-size:12.5px;text-align:center;">
          📜 Chưa có lần rút nào được ghi lại. Xào bộ bài 78 lá để mở trang nhật ký đầu tiên nha!
        </div>`;
      return;
    }
    inner.innerHTML = `
      <div style="font-size:11.5px;color:#C7D6E8;margin-bottom:8px;text-align:center;">
        📜 ${list.length} lần rút gần nhất (tối đa ${TAROT_HISTORY_MAX}). Bấm từng dòng để xem lại, bấm ảnh lá để phóng to.
      </div>
      <div class="pz-hist-list">
        ${list.map((r, rIdx) => `
          <details class="pz-hist-item">
            <summary>
              <span class="pz-hist-time">${esc(formatReadingTime(r))}</span>
              <span class="pz-hist-cards">${r.cards.map(e => getTarotCard(e.id).sym).join(' ')}</span>
              <span class="pz-hist-q">${r.question ? `“${esc(r.question)}”` : `Trải ${r.cards.length} lá`}${r.note ? ' 📝' : ''}</span>
            </summary>
            <div class="pz-hist-body">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                ${r.cards.map(e => {
                  const c = getTarotCard(e.id);
                  return `<div class="pz-hist-thumb pz-tbox ${e.reversed ? 'reversed' : ''}" role="button" tabindex="0" data-hzoom-id="${c.id}" data-hzoom-rev="${e.reversed ? '1' : '0'}" data-hzoom-pos="${esc(e.pos)}" title="${esc(c.vi)}">${buildTarotImgHtml(c)}</div>`;
                }).join('')}
                ${r.shadow && r.shadow.revealed ? `<div class="pz-hist-thumb pz-tbox is-shadow ${r.shadow.reversed ? 'reversed' : ''}" role="button" tabindex="0" data-hzoom-id="${r.shadow.id}" data-hzoom-rev="${r.shadow.reversed ? '1' : '0'}" data-hzoom-pos="Lá Đáy Bộ" title="Lá đáy bộ">${buildTarotImgHtml(getTarotCard(r.shadow.id))}</div>` : ''}
              </div>
              ${r.cards.map(e => {
                const c = getTarotCard(e.id);
                return `<div class="pz-hist-row"><b>${esc(e.pos)}:</b> ${c.sym} ${esc(c.vi)} (${esc(c.en)}) — ${e.reversed ? '↓ Ngược' : '↑ Xuôi'}<div class="pz-hist-meaning">${esc(e.reversed ? c.rev : c.up)}</div></div>`;
              }).join('')}
              ${r.shadow && r.shadow.revealed ? (() => {
                const sc = getTarotCard(r.shadow.id);
                return `<div class="pz-hist-row" style="color:#DDD6FE;"><b>👁️ Lá đáy bộ:</b> ${sc.sym} ${esc(sc.vi)} (${r.shadow.reversed ? '↓ Ngược' : '↑ Xuôi'})</div>`;
              })() : ''}
              <div style="margin-top:4px;padding-top:6px;border-top:1px dashed rgba(229,193,105,0.3);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <label style="font-size:11px;color:#F5E1A4;font-weight:700;">📝 Ghi chú tự luận / đối chiếu:</label>
                  <button type="button" class="pz-btn gold" data-hsave="${rIdx}" style="font-size:11px;padding:3px 9px;">Lưu ghi chú</button>
                </div>
                <textarea class="pz-tarot-note-input" data-hnote-idx="${rIdx}" maxlength="400" placeholder="Ghi cảm nhận riêng hoặc diễn biến thực tế...">${esc(r.note || '')}</textarea>
              </div>
            </div>
          </details>
        `).join('')}
      </div>
      <div style="text-align:center;margin-top:10px;">
        <button type="button" class="pz-btn" id="pzTarotHistClear" style="font-size:11.5px;padding:5px 12px;">🗑️ Xóa nhật ký</button>
      </div>
    `;

    wireTarotImgFallbacks(inner);

    inner.querySelectorAll('[data-hzoom-id]').forEach(el => {
      bindTarotActivate(el, () => {
        playPlazaSfx('tap');
        openTarotLightbox(Number(el.dataset.hzoomId), el.dataset.hzoomRev === '1', el.dataset.hzoomPos);
      });
    });

    const saveHistoryNote = (ta) => {
      const item = plaza.tarotHistory[Number(ta.dataset.hnoteIdx)];
      if (!item) return;
      const text = ta.value.trim().slice(0, 400);
      if (text === (item.note || '')) return;
      item.note = text;
      if (item.ts && plaza.lastReading && plaza.lastReading.ts === item.ts) {
        plaza.lastReading.note = text;
        tarotNoteDraft = null;
      }
      savePlaza();
      toast('📝 Đã lưu ghi chú vào Nhật ký Tarot!');
    };
    inner.querySelectorAll('[data-hnote-idx]').forEach(ta => {
      ta.addEventListener('change', () => saveHistoryNote(ta));
    });
    inner.querySelectorAll('[data-hsave]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ta = inner.querySelector(`[data-hnote-idx="${btn.dataset.hsave}"]`);
        if (ta) saveHistoryNote(ta);
      });
    });

    const clearBtn = inner.querySelector('#pzTarotHistClear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (!window.confirm('Xóa toàn bộ nhật ký Tarot? (Album 78 lá vẫn được giữ nguyên)')) return;
        plaza.tarotHistory = [];
        savePlaza();
        playPlazaSfx('tap');
        renderTarotTab(body);
      });
    }
  }

  function summarizeSpreadEnergy(cards) {
    if (!cards || cards.length < 3) return '';
    const counts = { major: 0, wands: 0, cups: 0, swords: 0, pentacles: 0 };
    let revCount = 0;
    cards.forEach(entry => {
      const c = getTarotCard(entry.id);
      counts[c.suit] = (counts[c.suit] || 0) + 1;
      if (entry.reversed) revCount++;
    });

    const parts = Object.entries(counts)
      .filter(([, n]) => n > 0)
      .map(([k, n]) => `${TAROT_SUITS[k].icon} ${n} ${TAROT_SUITS[k].short}`);

    let insight = '';
    if (counts.major >= Math.ceil(cards.length / 2)) {
      insight = 'Nhiều <b>Ẩn Chính</b> xuất hiện — đây là giai đoạn có bước ngoặt hoặc bài học quan trọng, đừng xem nhẹ trực giác lúc này.';
    } else if (counts.swords >= 2) {
      insight = 'Năng lượng <b>Bộ Kiếm (Khí)</b> nổi trội — cần tỉnh táo phân tích, nói thẳng rõ ràng và giảm suy nghĩ vòng lặp.';
    } else if (counts.cups >= 2) {
      insight = 'Năng lượng <b>Bộ Cúp (Nước)</b> dẫn dắt — cảm xúc, mối quan hệ và trực giác đang là chìa khóa của vấn đề.';
    } else if (counts.wands >= 2) {
      insight = 'Năng lượng <b>Bộ Gậy (Lửa)</b> bùng nổ — cực hợp để hành động nhanh, khởi xướng ý tưởng và bứt tốc.';
    } else if (counts.pentacles >= 2) {
      insight = 'Năng lượng <b>Bộ Tiền (Đất)</b> chiếm ưu thế — tập trung vào kết quả thực tế, kỷ luật học tập và quản lý tài chính.';
    } else {
      insight = 'Các nguyên tố cân bằng hài hòa — kết hợp cả lý trí, cảm xúc lẫn hành động thực tế sẽ cho kết quả đẹp nhất.';
    }

    if (revCount >= Math.ceil(cards.length * 0.6)) {
      insight += ' <i>(Nhiều lá Ngược nhắc bạn nhìn vào bên trong hoặc tháo nút thắt còn tắc trước khi vội tiến tới.)</i>';
    }

    return `
      <div class="pz-energy-box">
        <div style="color:#F5E1A4;font-weight:800;margin-bottom:3px;">✨ Tổng quan năng lượng: ${parts.join(' • ')}</div>
        <div>${insight}</div>
      </div>`;
  }

  function renderTarotTab(body) {
    const freeLeft = plaza.lastFreeTarotDate !== getTodayStr();
    const unlockedCount = plaza.tarotUnlocked.length;
    const totalCards = TAROT_DECK.length;

    body.innerHTML = `
      <div class="pz-tarot-table">
        <div class="pz-tarot-subtabs">
          <button type="button" class="${tarotSubTab === 'draw' ? 'active' : ''}" data-tsub="draw">🌙 Bàn Trải Bài</button>
          <button type="button" class="${tarotSubTab === 'album' ? 'active' : ''}" data-tsub="album">📖 Album (${unlockedCount}/${totalCards})</button>
          <button type="button" class="${tarotSubTab === 'history' ? 'active' : ''}" data-tsub="history">📜 Nhật ký (${(plaza.tarotHistory || []).length})</button>
        </div>
        <div id="pzTarotInner"></div>
      </div>
    `;

    body.querySelectorAll('[data-tsub]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.tsub !== 'draw') resetTarotSession();
        tarotSubTab = btn.dataset.tsub;
        inspectedArcanaId = null;
        playPlazaSfx('tap');
        renderTarotTab(body);
      });
    });

    const inner = body.querySelector('#pzTarotInner');

    if (tarotSubTab === 'draw') {
      renderTarotDrawStage(inner, body, freeLeft);
      return;
    }

    if (tarotSubTab === 'history') {
      renderTarotHistory(inner, body);
      return;
    }

    // SUB-TAB: ALBUM TRỌN BỘ 78 LÁ ẢNH THẬT CÓ LỌC THEO BỘ
    const suitCounts = (key) => {
      const list = key === 'all' ? TAROT_DECK : TAROT_DECK.filter(c => c.suit === key);
      const got = list.filter(c => plaza.tarotUnlocked.includes(c.id)).length;
      return { got, total: list.length };
    };

    const filterBtns = [
      { key: 'all', label: 'Tất cả' },
      { key: 'major', label: '✨ Ẩn Chính' },
      { key: 'wands', label: '🔥 Gậy' },
      { key: 'cups', label: '🏆 Cúp' },
      { key: 'swords', label: '⚔️ Kiếm' },
      { key: 'pentacles', label: '🪙 Tiền' }
    ];

    const visibleCards = tarotSuitFilter === 'all'
      ? TAROT_DECK
      : TAROT_DECK.filter(c => c.suit === tarotSuitFilter);

    let detailHtml = '';
    if (inspectedArcanaId !== null && TAROT_DECK[inspectedArcanaId]) {
      const c = getTarotCard(inspectedArcanaId);
      const suit = getTarotSuitInfo(c.suit);
      const times = plaza.tarotCounts[c.id] || 1;
      detailHtml = `
        <div id="pzAlbumDetail" style="background:rgba(229,193,105,0.14);border:1.8px solid ${suit.border};border-radius:14px;padding:10px;margin-bottom:11px;font-size:12.2px;line-height:1.45;display:flex;gap:10px;align-items:flex-start;text-align:left;">
          <div id="pzAlbumZoomBtn" class="pz-album-zoom pz-tbox" role="button" tabindex="0" aria-label="Phóng to ${esc(c.vi)}" title="Bấm để phóng to">${buildTarotImgHtml(c)}</div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="color:${suit.accent};font-size:13.5px;">${c.sym} ${esc(c.vi)} (${esc(c.en)})</strong>
              <span style="font-size:10.5px;color:#8FBDB3;">Đã rút: ${times} lần</span>
            </div>
            <div style="margin-top:4px;"><b>↑ Xuôi:</b> ${esc(c.up)}</div>
            <div style="margin-top:3px;"><b>↓ Ngược:</b> ${esc(c.rev)}</div>
            <div style="margin-top:4px;color:#F5E1A4;">💡 ${esc(c.tip)}</div>
          </div>
        </div>
      `;
    }

    inner.innerHTML = `
      <div style="font-size:11.5px;color:#C7D6E8;margin-bottom:8px;text-align:center;">
        Bộ bài <b>78 lá Rider-Waite-Smith 1909</b>. Bấm lá đã mở để xem ý nghĩa &amp; phóng to ngắm tranh!
      </div>
      <div class="pz-suit-filters">
        ${filterBtns.map(fb => {
          const sc = suitCounts(fb.key);
          return `<button type="button" class="pz-suit-chip ${tarotSuitFilter === fb.key ? 'active' : ''}" data-tfilter="${fb.key}">${fb.label} (${sc.got}/${sc.total})</button>`;
        }).join('')}
      </div>
      ${detailHtml}
      <div class="pz-album-grid">
        ${visibleCards.map(c => {
          const unlocked = plaza.tarotUnlocked.includes(c.id);
          const suit = getTarotSuitInfo(c.suit);
          return `
            <div class="pz-album-slot ${unlocked ? 'unlocked' : ''}" data-aid="${c.id}" ${unlocked ? 'role="button" tabindex="0"' : ''} style="${unlocked ? `border-color:${suit.border};` : ''}">
              ${unlocked
                ? `<div class="pz-album-thumb pz-tbox">${buildTarotImgHtml(c)}</div>`
                : `<div class="pz-album-thumb" style="background:rgba(13,23,46,0.75);"><span class="pz-album-lock">🔒</span></div>`
              }
              <div style="font-size:9.8px;font-weight:700;line-height:1.18;color:${unlocked ? '#F6EFE0' : '#7B8FA8'};">
                ${unlocked ? esc(c.vi) : `${suit.icon} ${esc(c.num)}`}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    wireTarotImgFallbacks(inner);

    const albZoom = inner.querySelector('#pzAlbumZoomBtn');
    if (albZoom && inspectedArcanaId !== null) {
      bindTarotActivate(albZoom, () => {
        playPlazaSfx('tap');
        openTarotLightbox(inspectedArcanaId, false, '');
      });
    }

    inner.querySelectorAll('[data-tfilter]').forEach(btn => {
      btn.addEventListener('click', () => {
        tarotSuitFilter = btn.dataset.tfilter;
        inspectedArcanaId = null;
        playPlazaSfx('tap');
        renderTarotTab(body);
      });
    });

    inner.querySelectorAll('.pz-album-slot.unlocked').forEach(slot => {
      bindTarotActivate(slot, () => {
        inspectedArcanaId = Number(slot.dataset.aid);
        playPlazaSfx('tap');
        renderTarotTab(body);
        revealInPlaza(body.querySelector('#pzAlbumDetail'));
      });
    });
  }

  function renderTarotDrawStage(inner, body, freeLeft) {
    /* --- GIAI ĐOẠN 1: XÀO BÀI THEO TRỰC GIÁC --- */
    if (tarotSession && tarotSession.stage === 'shuffling') {
      renderTarotShuffleStage(inner, body, tarotSession);
      return;
    }

    /* --- GIAI ĐOẠN 2: XÒE QUẠT & TỰ TAY CHỌN LÁ --- */
    if (tarotSession && tarotSession.stage === 'fanning') {
      renderTarotFanStage(inner, body, tarotSession);
      return;
    }

    /* --- GIAI ĐOẠN 0 (CHỜ / XEM LẠI) & GIAI ĐOẠN 3 (TỰ TAY LẬT BÀI) --- */
    const reading = plaza.lastReading;

    inner.innerHTML = `
      <div style="text-align:center;">
        <div class="pz-tarot-toolbar">
          <span style="font-size:11.5px;color:#C7D6E8;">Bộ bài <b>78 lá Rider-Waite</b> ảnh thật</span>
          <button type="button" class="pz-rev-toggle ${plaza.tarotAllowReversed ? 'on' : ''}" id="pzTarotRevToggle" title="Bật/tắt khả năng ra Lá Ngược">
            <span class="pz-rev-dot"></span>
            <span>${plaza.tarotAllowReversed ? '↕ Có lá ngược' : '↑ Chỉ lá xuôi'}</span>
          </button>
        </div>
        <input type="text" id="pzTarotQuestionInput" class="pz-tarot-q-input" maxlength="90"
               placeholder="Nhập câu hỏi trước khi xào bài (không bắt buộc)..."
               value="${esc(tarotQuestionDraft)}" />
        <div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;">
          <button type="button" class="pz-btn gold" id="pzTarotDraw1">
            ${freeLeft ? '✨ Rút 1 Lá (Free hôm nay)' : '🔮 Rút 1 Lá (25 xu)'}
          </button>
          <button type="button" class="pz-btn" id="pzTarotDraw3" style="background:#1F3459;color:#F6EFE0;border-color:#E5C169;">
            🌙 Trải 3 Lá (40 xu)
          </button>
          <button type="button" class="pz-btn" id="pzTarotDraw5" style="background:#2E1B4B;color:#F6EFE0;border-color:#C084FC;">
            ✨ Trải 5 Lá Toàn Cảnh (65 xu)
          </button>
        </div>
        <div id="pzTarotSpreadArea"></div>
      </div>
    `;

    const qInput = inner.querySelector('#pzTarotQuestionInput');
    qInput.addEventListener('input', () => { tarotQuestionDraft = qInput.value; });

    inner.querySelector('#pzTarotRevToggle').addEventListener('click', () => {
      plaza.tarotAllowReversed = !plaza.tarotAllowReversed;
      savePlaza();
      playPlazaSfx('tap');
      renderTarotTab(body);
    });

    /* Chỉ kiểm tra đủ xu; việc trừ xu / tiêu lượt Free nằm ở lúc chốt đủ lá */
    const startRitual = (count, cost, isFreeDaily) => {
      if (!isFreeDaily && getCoins() < cost) {
        toast(`Cần ${cost} xu cho trải ${count} lá (còn thiếu ${cost - getCoins()} xu)!`);
        return;
      }
      resetTarotSession();
      tarotSession = {
        stage: 'shuffling',
        count: count,
        cost: cost,
        isFreeDaily: isFreeDaily,
        question: qInput.value.trim(),
        deck: shuffleArray(TAROT_DECK),
        shuffleCount: 0,
        fanCards: [],
        shadowCard: null,
        picked: [],
        pickedFanIdx: {}
      };
      renderTarotTab(body);
    };

    inner.querySelector('#pzTarotDraw1').addEventListener('click', () => {
      const isFree = plaza.lastFreeTarotDate !== getTodayStr();
      startRitual(1, 25, isFree);
    });
    inner.querySelector('#pzTarotDraw3').addEventListener('click', () => startRitual(3, 40, false));
    inner.querySelector('#pzTarotDraw5').addEventListener('click', () => startRitual(5, 65, false));

    const area = inner.querySelector('#pzTarotSpreadArea');
    if (!reading || !reading.cards || !reading.cards.length) {
      area.innerHTML = `
        <div style="padding:20px 10px;border:1.5px dashed rgba(229,193,105,0.45);border-radius:14px;color:#B4C7DC;font-size:12.5px;line-height:1.5;">
          ✦ Chọn kiểu trải <b>1 / 3 / 5 lá</b> ở trên để bắt đầu nghi thức xào bài &amp; xòe quạt chọn lá theo trực giác ✦
        </div>`;
      return;
    }

    const qBanner = reading.question
      ? `<div style="font-size:12px;color:#F5E1A4;margin-bottom:6px;font-style:italic;">🔮 Câu hỏi: “${esc(reading.question)}”</div>`
      : '';

    area.innerHTML = `
      ${qBanner}
      <div class="pz-tarot-spread" id="pzSpreadCards">
        ${reading.cards.map((entry, idx) => buildTarotCardHtml(entry, idx, isTarotCardFlipped(reading, idx))).join('')}
      </div>
      <div id="pzReadingPanel"></div>
    `;

    wireTarotImgFallbacks(area);

    area.querySelectorAll('.pz-tcard-wrap').forEach(cardEl => {
      bindTarotActivate(cardEl, () => {
        if (cardEl.dataset.pzBusy) return; /* đang lật: bỏ qua chạm liên tục */
        if (!isTarotCardFlipped(reading, Number(cardEl.dataset.cidx))) {
          flipTarotCard(cardEl, body, reading);
          return;
        }
        playPlazaSfx('tap');
        openTarotLightbox(Number(cardEl.dataset.cid), cardEl.dataset.crev === '1', cardEl.dataset.cpos);
      });
    });

    renderTarotReadingPanel(body, reading);
  }

  function renderTarotShuffleStage(inner, body, s) {
    const countText = () => `Đã xào ${s.shuffleCount} nhịp • ${plaza.tarotAllowReversed ? '↕ Có lá ngược' : '↑ Chỉ lá xuôi'}`;

    inner.innerHTML = `
      <div class="pz-shuffle-stage">
        <div class="pz-fan-banner">✨ Đang xào trọn bộ 78 lá — Trải ${s.count} lá</div>
        <div class="pz-fan-sub">
          ${s.question ? `Câu hỏi: “${esc(s.question)}”<br>` : ''}
          Hít thở sâu, nghĩ về câu hỏi và chạm vào bộ bài để xào thêm cho đến khi thấy đủ năng lượng.
        </div>
        <div class="pz-shuffle-deck" id="pzShuffleDeck" role="button" tabindex="0" aria-label="Chạm để xào bài">
          ${[1, 2, 3, 4, 5].map(n => `<div class="pz-s-card c${n}">${buildTarotBackSvg()}</div>`).join('')}
        </div>
        <div id="pzShuffleCount" style="font-size:11.5px;color:#F5E1A4;font-weight:700;margin-bottom:10px;">${countText()}</div>
        <div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="pz-btn" id="pzShuffleMoreBtn" style="background:#1F3459;color:#F6EFE0;border-color:#E5C169;">🔀 Xào thêm nhịp</button>
          <button type="button" class="pz-btn gold" id="pzStopShuffleBtn">✨ Dừng xào &amp; Xòe bài</button>
          <button type="button" class="pz-btn" id="pzCancelTarotBtn" style="background:rgba(255,255,255,0.1);color:#CBD5E1;border-color:#64748B;">✕ Hủy</button>
        </div>
      </div>
    `;

    const deckEl = inner.querySelector('#pzShuffleDeck');
    const countLbl = inner.querySelector('#pzShuffleCount');

    const triggerRiffle = () => {
      s.deck = shuffleArray(s.deck);
      s.shuffleCount += 1;
      playPlazaSfx('shuffle');
      safeTarotVibrate(12);
      countLbl.textContent = countText();
      deckEl.classList.remove('is-shuffling');
      void deckEl.offsetWidth;
      deckEl.classList.add('is-shuffling');
      if (tarotShuffleTimer) clearTimeout(tarotShuffleTimer);
      tarotShuffleTimer = setTimeout(() => deckEl.classList.remove('is-shuffling'), 1600);
    };

    if (s.shuffleCount === 0) triggerRiffle();

    bindTarotActivate(deckEl, triggerRiffle);
    inner.querySelector('#pzShuffleMoreBtn').addEventListener('click', triggerRiffle);
    inner.querySelector('#pzStopShuffleBtn').addEventListener('click', () => {
      /* lấy đúng bộ vừa xào: 22 lá đầu lên quạt, lá cuối (thứ 78) làm lá đáy */
      s.fanCards = s.deck.slice(0, 22);
      s.shadowCard = s.deck[s.deck.length - 1];
      s.picked = [];
      s.pickedFanIdx = {};
      s.stage = 'fanning';
      playPlazaSfx('deal');
      renderTarotTab(body);
    });
    inner.querySelector('#pzCancelTarotBtn').addEventListener('click', () => {
      resetTarotSession();
      playPlazaSfx('tap');
      renderTarotTab(body);
    });
  }

  function renderTarotFanStage(inner, body, s) {
    const positions = getSpreadPositions(s.count);
    const totalFan = s.fanCards.length;
    const bannerText = () => `✋ Chọn lá ${s.picked.length + 1}/${s.count}: ${positions[s.picked.length] || ''}`;

    const fanHtml = s.fanCards.map((_, fi) => {
      const t = totalFan > 1 ? (fi / (totalFan - 1)) * 2 - 1 : 0;
      const angle = (t * 18).toFixed(1);
      const yOff = Math.round(t * t * 22);
      const isPicked = Boolean(s.pickedFanIdx[fi]);
      return `<button type="button" class="pz-fan-card ${isPicked ? 'picked' : ''}" data-fidx="${fi}" ${isPicked ? 'disabled' : ''} style="--fa:${angle}deg;--fy:${yOff}px;" aria-label="Chọn lá bài số ${fi + 1}">${buildTarotBackSvg()}</button>`;
    }).join('');

    const slotsHtml = positions.map((posName, si) => {
      const isFilled = si < s.picked.length;
      const isActive = si === s.picked.length;
      return `
        <div class="pz-pick-slot ${isFilled ? 'filled' : ''} ${isActive ? 'active-slot' : ''}">
          ${isFilled
            ? buildTarotBackSvg()
            : `<div style="font-size:10px;color:#F5E1A4;font-weight:800;">Lá ${si + 1}</div><div style="font-size:9.5px;color:#9FB4CE;margin-top:3px;line-height:1.2;">${esc(posName)}</div>`
          }
        </div>`;
    }).join('');

    inner.innerHTML = `
      <div style="text-align:center;">
        <div class="pz-fan-banner" id="pzFanBanner" aria-live="polite">${esc(bannerText())}</div>
        <div class="pz-fan-sub">Chạm vào lá bài thu hút ánh nhìn của bạn nhất (vuốt ngang nếu đang dùng điện thoại)</div>
        <div class="pz-fan-stage" id="pzFanStage">${fanHtml}</div>
        <div class="pz-fan-slots">${slotsHtml}</div>
        <div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="pz-btn" id="pzQuickPickBtn" style="background:#1F3459;color:#F6EFE0;border-color:#E5C169;">⚡ Rút nhanh phần còn lại</button>
          <button type="button" class="pz-btn" id="pzCancelFanBtn" style="background:rgba(255,255,255,0.1);color:#CBD5E1;border-color:#64748B;">✕ Hủy</button>
        </div>
      </div>
    `;

    const banner = inner.querySelector('#pzFanBanner');
    const fanStage = inner.querySelector('#pzFanStage');
    const fanBtns = Array.from(inner.querySelectorAll('.pz-fan-card'));
    const slots = Array.from(inner.querySelectorAll('.pz-pick-slot'));

    /* điện thoại: mở dải bài ở khoảng giữa cho thấy đường cong */
    if (window.matchMedia && window.matchMedia('(max-width: 540px)').matches) {
      fanStage.scrollLeft = (fanStage.scrollWidth - fanStage.clientWidth) / 2;
    }

    /* Chốt quẻ: đây là nơi DUY NHẤT trừ xu / tiêu lượt Free. Dữ liệu lưu ngay, hiệu ứng chạy sau */
    const commitPickedReading = (delayMs) => {
      if (tarotSession !== s) return;
      if (!s.isFreeDaily) {
        if (getCoins() < s.cost) {
          toast(`Còn thiếu ${s.cost - getCoins()} xu để hoàn tất trải bài!`);
          resetTarotSession();
          renderTarotTab(body);
          return;
        }
        addCoins(-s.cost);
      } else {
        plaza.lastFreeTarotDate = getTodayStr();
      }

      const finalCards = s.picked.map((cardObj, idx) => {
        const isNew = !plaza.tarotUnlocked.includes(cardObj.id);
        if (isNew) plaza.tarotUnlocked.push(cardObj.id);
        plaza.tarotCounts[cardObj.id] = (plaza.tarotCounts[cardObj.id] || 0) + 1;
        return {
          id: cardObj.id,
          reversed: rollTarotReversed(),
          isNew: isNew,
          isClarifier: false,
          pos: positions[idx] || ('Lá ' + (idx + 1))
        };
      });

      const reading = {
        date: getTodayStr(),
        ts: Date.now(),
        count: finalCards.length,
        question: s.question,
        note: '',
        shadow: s.shadowCard ? { id: s.shadowCard.id, reversed: rollTarotReversed(), revealed: false } : null,
        cards: finalCards
      };

      plaza.lastReading = reading;
      syncReadingToHistory(reading);
      savePlaza();

      /* không nêu tên lá trong thông báo để không lộ bài trước khi lật */
      const newCnt = finalCards.filter(d => d.isNew).length;
      if (newCnt > 0) toast(`✨ Mở khóa ${newCnt} lá mới vào Album 78 lá — lật bài để xem nhé!`);

      tarotSession = { stage: 'revealing', ts: reading.ts, revealedMap: {} };
      inner.querySelectorAll('button').forEach(b => { b.disabled = true; });
      banner.textContent = '✨ Đã đủ lá — đang trải lên bàn...';

      tarotLater(() => {
        if (!inner.isConnected) return;
        renderTarotTab(body);
        revealInPlaza(body.querySelector('#pzSpreadCards'));
      }, delayMs);
    };

    /* Cập nhật tại chỗ (không vẽ lại cả quạt) để vị trí vuốt ngang được giữ nguyên */
    const pickFanIndex = (fi, order) => {
      if (tarotSession !== s || s.pickedFanIdx[fi] || s.picked.length >= s.count) return false;
      const btn = fanBtns[fi];
      const slot = slots[s.picked.length];
      s.pickedFanIdx[fi] = true;
      s.picked.push(s.fanCards[fi]);

      const from = btn.getBoundingClientRect();
      btn.style.transitionDelay = `${order * 90}ms`;
      btn.classList.add('picked');
      btn.disabled = true;

      slot.innerHTML = buildTarotBackSvg();
      slot.classList.remove('active-slot');
      slot.classList.add('filled');
      const to = slot.getBoundingClientRect();
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top + from.height / 2 - (to.top + to.height / 2);
      slot.style.transition = 'none';
      slot.style.transform = `translate(${dx}px, ${dy}px) scale(0.84)`;
      void slot.offsetWidth;
      slot.style.transition = '';
      slot.style.transitionDelay = `${order * 90}ms`;
      slot.style.transform = '';

      if (s.picked.length < s.count) {
        slots[s.picked.length].classList.add('active-slot');
        banner.textContent = bannerText();
      }
      return true;
    };

    fanBtns.forEach((btn, fi) => {
      btn.addEventListener('click', (e) => {
        if (!pickFanIndex(fi, 0)) return;
        playPlazaSfx('deal');
        safeTarotVibrate(10);
        if (s.picked.length >= s.count) {
          commitPickedReading(460);
        } else if (e.detail === 0) {
          /* chọn bằng bàn phím: chuyển focus sang lá còn lại gần nhất (không nhảy về đầu quạt) */
          const free = b => !b.disabled;
          const next = fanBtns.slice(fi + 1).filter(free)[0] || fanBtns.slice(0, fi).reverse().filter(free)[0];
          if (next) next.focus();
        }
      });
    });

    inner.querySelector('#pzQuickPickBtn').addEventListener('click', () => {
      const avail = [];
      for (let i = 0; i < totalFan; i++) {
        if (!s.pickedFanIdx[i]) avail.push(i);
      }
      const shuffledAvail = shuffleArray(avail);
      let order = 0;
      while (s.picked.length < s.count && shuffledAvail.length > 0) {
        if (!pickFanIndex(shuffledAvail.pop(), order)) break;
        order += 1;
      }
      playPlazaSfx('deal');
      safeTarotVibrate(10);
      commitPickedReading(460 + order * 90);
    });

    inner.querySelector('#pzCancelFanBtn').addEventListener('click', () => {
      resetTarotSession();
      playPlazaSfx('tap');
      renderTarotTab(body);
    });
  }

  /* Ngoài phiên đang lật (xem lại quẻ cũ) thì mọi lá coi như đã ngửa */
  function isTarotCardFlipped(reading, idx) {
    if (!tarotSession || tarotSession.stage !== 'revealing' || tarotSession.ts !== reading.ts) return true;
    return Boolean(tarotSession.revealedMap[idx]);
  }

  /* Lật 1 lá tại chỗ; phần giải nghĩa bên dưới được vẽ lại riêng nên không cắt ngang hiệu ứng */
  function flipTarotCard(cardEl, body, reading) {
    const idx = Number(cardEl.dataset.cidx);
    if (isTarotCardFlipped(reading, idx)) return;
    const entry = reading.cards[idx];
    tarotSession.revealedMap[idx] = true;
    cardEl.dataset.pzBusy = '1';
    cardEl.classList.add('flipped', 'just-flipped');
    cardEl.setAttribute('aria-label', `${getTarotCard(entry.id).vi}, ${entry.reversed ? 'lá ngược' : 'lá xuôi'}. Chạm để phóng to`);
    const cap = body.querySelector(`[data-cap-idx="${idx}"]`);
    if (cap) cap.style.visibility = 'visible';
    playPlazaSfx('flip');
    safeTarotVibrate(10);
    tarotLater(() => {
      if (cardEl.isConnected) renderTarotReadingPanel(body, reading);
    }, 420);
    tarotLater(() => {
      delete cardEl.dataset.pzBusy;
      cardEl.classList.remove('just-flipped');
    }, 850);
  }

  function flipAllTarotCards(body, reading) {
    const pending = [];
    reading.cards.forEach((_, i) => { if (!isTarotCardFlipped(reading, i)) pending.push(i); });
    if (!pending.length || tarotSession.flippingAll) return;
    tarotSession.flippingAll = true;
    pending.forEach((idx, order) => {
      tarotLater(() => {
        const el = body.querySelector(`.pz-tcard-wrap[data-cidx="${idx}"]`);
        if (el) flipTarotCard(el, body, reading);
        if (order === pending.length - 1 && tarotSession) tarotSession.flippingAll = false;
      }, order * 200);
    });
  }

  function renderTarotReadingPanel(body, reading) {
    const panel = body.querySelector('#pzReadingPanel');
    if (!panel) return;

    const flipped = reading.cards.map((_, i) => isTarotCardFlipped(reading, i));
    const unflippedCount = flipped.filter(f => !f).length;
    const mainCards = reading.cards.filter(c => !c.isClarifier);
    const mainFlipped = reading.cards.every((c, i) => c.isClarifier || flipped[i]);
    const clarifierCount = reading.cards.length - mainCards.length;
    const clarifierCost = clarifierCount === 0 ? 0 : 10;
    const canClarify = mainFlipped && clarifierCount < 2;
    const shadow = reading.shadow;
    const shadowRevealed = Boolean(shadow && shadow.revealed);
    const flippingAll = Boolean(tarotSession && tarotSession.flippingAll);

    const readerActionsHtml = `
      <div class="pz-reader-actions">
        ${unflippedCount > 0
          ? `<button type="button" class="pz-btn gold" id="pzFlipAllBtn" ${flippingAll ? 'disabled' : ''} style="font-size:11.5px;padding:5px 11px;">👁️ Lật tất cả (${unflippedCount} lá úp)</button>`
          : ''
        }
        ${canClarify
          ? `<button type="button" class="pz-btn" id="pzClarifyBtn" style="font-size:11.5px;padding:5px 11px;background:#1F3459;color:#FDE68A;border-color:#E5C169;">➕ Rút lá làm rõ (${clarifierCost === 0 ? 'Free' : clarifierCost + ' xu'})</button>`
          : ''
        }
        ${mainFlipped && shadow && !shadowRevealed
          ? `<button type="button" class="pz-btn" id="pzShadowBtn" style="font-size:11.5px;padding:5px 11px;background:#2E1B4B;color:#DDD6FE;border-color:#C4B5FD;">👁️ Soi lá đáy bộ</button>`
          : ''
        }
      </div>
    `;

    let shadowHtml = '';
    if (mainFlipped && shadowRevealed) {
      const sc = getTarotCard(shadow.id);
      const sSuit = getTarotSuitInfo(sc.suit);
      shadowHtml = `
        <div class="pz-shadow-box">
          <div style="font-size:11.5px;font-weight:800;color:#DDD6FE;">👁️ Lá Đáy Bộ (Shadow Card — Năng lượng ngầm phía sau quẻ bài)</div>
          <div class="pz-shadow-inner">
            <div class="pz-shadow-thumb pz-tbox ${shadow.reversed ? 'reversed' : ''}" id="pzShadowZoom" role="button" tabindex="0" aria-label="Phóng to lá đáy bộ" title="Bấm để phóng to">${buildTarotImgHtml(sc)}</div>
            <div style="flex:1;min-width:0;font-size:12px;line-height:1.45;">
              <div style="color:${sSuit.accent};font-weight:800;">${sc.sym} ${esc(sc.vi)} (${esc(sc.en)}) — ${shadow.reversed ? '↓ Ngược' : '↑ Xuôi'}</div>
              <div style="margin-top:2px;">${esc(shadow.reversed ? sc.rev : sc.up)}</div>
            </div>
          </div>
        </div>`;
    }

    const noteText = tarotNoteDraft && tarotNoteDraft.ts === reading.ts ? tarotNoteDraft.text : (reading.note || '');

    const meaningsHtml = unflippedCount < reading.cards.length ? `
      ${mainFlipped ? summarizeSpreadEnergy(mainCards) : ''}
      ${shadowHtml}
      <div style="text-align:left;display:flex;flex-direction:column;gap:8px;">
        ${reading.cards.map((entry, idx) => {
          if (!flipped[idx]) return '';
          const card = getTarotCard(entry.id);
          const suit = getTarotSuitInfo(card.suit);
          return `
            <div style="background:rgba(255,255,255,0.06);border:1.5px solid ${suit.border};border-radius:12px;padding:9px 11px;font-size:12.5px;line-height:1.45;">
              <div style="color:${suit.accent};font-weight:800;margin-bottom:2px;">
                ${card.sym} ${esc(entry.pos)}: ${esc(card.vi)} (${esc(card.en)} • ${esc(suit.name)}) — ${entry.reversed ? '↓ Lá Ngược' : '↑ Lá Xuôi'} ${entry.isNew ? '✨ MỚI' : ''}
              </div>
              <div>${esc(entry.reversed ? card.rev : card.up)}</div>
              <div style="color:#8FBDB3;font-size:11.5px;margin-top:3px;">💡 Gợi ý: ${esc(card.tip)}</div>
            </div>
          `;
        }).join('')}
      </div>
      ${mainFlipped ? `
        <div class="pz-note-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <label for="pzReadingNoteInput" style="font-size:11.5px;font-weight:800;color:#F5E1A4;">📝 Ghi chú tự luận của Reader</label>
            <button type="button" class="pz-btn gold" id="pzSaveNoteBtn" style="font-size:11px;padding:3px 9px;">Lưu ghi chú</button>
          </div>
          <textarea id="pzReadingNoteInput" class="pz-tarot-note-input" maxlength="400" placeholder="Ghi lại cảm nhận trực giác hoặc chi tiết bạn nhìn thấy trên tranh lá bài...">${esc(noteText)}</textarea>
        </div>
      ` : ''}
    ` : `
      <div style="font-size:12px;color:#F5E1A4;margin:4px 0 8px;">
        ✨ Chạm từng lá úp trên bàn để lật mở thông điệp, chạm lần nữa để phóng to ngắm tranh!
      </div>
    `;

    panel.innerHTML = readerActionsHtml + meaningsHtml;
    wireTarotImgFallbacks(panel);

    const flipAllBtn = panel.querySelector('#pzFlipAllBtn');
    if (flipAllBtn) {
      flipAllBtn.addEventListener('click', () => {
        flipAllBtn.disabled = true;
        flipAllTarotCards(body, reading);
      });
    }

    const shadowBtn = panel.querySelector('#pzShadowBtn');
    if (shadowBtn) {
      shadowBtn.addEventListener('click', () => {
        reading.shadow.revealed = true;
        syncReadingToHistory(reading);
        savePlaza();
        playPlazaSfx('flip');
        safeTarotVibrate(10);
        renderTarotReadingPanel(body, reading);
        const box = panel.querySelector('.pz-shadow-box');
        if (box) {
          box.classList.add('pz-shadow-flip');
          revealInPlaza(box);
        }
      });
    }

    const shadowZoom = panel.querySelector('#pzShadowZoom');
    if (shadowZoom) {
      bindTarotActivate(shadowZoom, () => {
        playPlazaSfx('tap');
        openTarotLightbox(reading.shadow.id, reading.shadow.reversed, 'Lá Đáy Bộ');
      });
    }

    const clarifyBtn = panel.querySelector('#pzClarifyBtn');
    if (clarifyBtn) {
      clarifyBtn.addEventListener('click', () => drawTarotClarifier(body, reading));
    }

    const noteInput = panel.querySelector('#pzReadingNoteInput');
    if (noteInput) {
      noteInput.addEventListener('input', () => {
        tarotNoteDraft = { ts: reading.ts, text: noteInput.value };
      });
      panel.querySelector('#pzSaveNoteBtn').addEventListener('click', () => {
        reading.note = noteInput.value.trim().slice(0, 400);
        tarotNoteDraft = null;
        syncReadingToHistory(reading);
        savePlaza();
        playPlazaSfx('tap');
        toast('📝 Đã lưu ghi chú tự luận vào Nhật ký Tarot!');
      });
    }
  }

  /* Lá làm rõ: tối đa 2 lá (lá 1 free, lá 2 = 10 xu), không trùng lá trên bàn / lá đáy bộ */
  function drawTarotClarifier(body, reading) {
    if (Date.now() < tarotClarifyLockUntil || plaza.lastReading !== reading) return;
    const count = reading.cards.filter(c => c.isClarifier).length;
    if (count >= 2) return;

    const usedIds = {};
    reading.cards.forEach(c => { usedIds[c.id] = true; });
    if (reading.shadow) usedIds[reading.shadow.id] = true;
    const pool = TAROT_DECK.filter(c => !usedIds[c.id]);
    if (!pool.length) return;

    const cost = count === 0 ? 0 : 10;
    if (cost > 0) {
      if (getCoins() < cost) {
        toast(`Cần ${cost} xu để rút thêm lá làm rõ thứ 2 nha!`);
        return;
      }
      addCoins(-cost);
    }
    tarotClarifyLockUntil = Date.now() + 700;

    const picked = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !plaza.tarotUnlocked.includes(picked.id);
    if (isNew) plaza.tarotUnlocked.push(picked.id);
    plaza.tarotCounts[picked.id] = (plaza.tarotCounts[picked.id] || 0) + 1;

    /* quẻ đang xem lại: giữ các lá cũ ngửa, chỉ lá mới úp */
    if (!tarotSession || tarotSession.stage !== 'revealing' || tarotSession.ts !== reading.ts) {
      const prevMap = {};
      reading.cards.forEach((_, i) => { prevMap[i] = true; });
      tarotSession = { stage: 'revealing', ts: reading.ts, revealedMap: prevMap };
    }

    const newIdx = reading.cards.length;
    reading.cards.push({
      id: picked.id,
      reversed: rollTarotReversed(),
      isNew: isNew,
      isClarifier: true,
      pos: 'Làm rõ #' + (count + 1)
    });
    reading.count = reading.cards.length;
    syncReadingToHistory(reading);
    savePlaza();

    playPlazaSfx('deal');
    safeTarotVibrate(10);
    toast(`🃏 Đã rút thêm lá Làm rõ #${count + 1} — chạm vào lá úp để lật!`);
    renderTarotTab(body);

    const newCard = body.querySelector(`.pz-tcard-wrap[data-cidx="${newIdx}"]`);
    if (newCard) {
      newCard.parentElement.classList.add('pz-deal-in');
      revealInPlaza(newCard.parentElement);
    }
  }

  /* === TAB 4: VƯỜN THẢO MỘC 12 LOÀI (30 PHÚT -> 48 TIẾNG) + NHÀ KÍNH SVG === */
  function getPotProgress(pot) {
    if (!pot) return 0;
    const remain = pot.readyAt - Date.now();
    if (remain <= 0) return 1;
    const totalMs = Math.max(1000, pot.readyAt - pot.plantedAt);
    return Math.min(0.99, Math.max(0, (Date.now() - pot.plantedAt) / totalMs));
  }

  function getPotStage(pot) {
    if (!pot) return -1;
    const pct = getPotProgress(pot);
    if (pct >= 1) return 2;
    return pct < 0.35 ? 0 : 1;
  }

  function buildPotSvg(pot) {
    const basePot = `
      <path d="M22 64 L68 64 L61 88 L29 88 Z" fill="#E09F7D" stroke="#2D2A32" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="18" y="57" width="54" height="9" rx="3" fill="#EAAC8B" stroke="#2D2A32" stroke-width="2.4"/>
      <ellipse cx="45" cy="57" rx="22" ry="4" fill="#6F4E37"/>`;

    if (!pot) {
      return `<svg viewBox="0 0 90 94" width="74" height="78">${basePot}<text x="45" y="42" text-anchor="middle" font-size="16" opacity="0.45">＋</text></svg>`;
    }

    const seed = SEEDS.find(s => s.id === pot.seedId) || SEEDS[0];
    const stage = getPotStage(pot);
    let plant = '';

    if (stage === 0) {
      plant = `
        <g class="pz-plant-sway">
          <path d="M45 57 Q45 47 45 43" stroke="#15803D" stroke-width="2.6" stroke-linecap="round"/>
          <ellipse cx="40" cy="44" rx="5" ry="3" transform="rotate(-25 40 44)" fill="#86EFAC" stroke="#2D2A32" stroke-width="1.6"/>
          <ellipse cx="50" cy="44" rx="5" ry="3" transform="rotate(25 50 44)" fill="#4ADE80" stroke="#2D2A32" stroke-width="1.6"/>
        </g>`;
    } else if (stage === 1) {
      plant = `
        <g class="pz-plant-sway">
          <path d="M45 57 Q43 42 45 27" stroke="#15803D" stroke-width="3" fill="none" stroke-linecap="round"/>
          <ellipse cx="36" cy="44" rx="7" ry="4" transform="rotate(-25 36 44)" fill="#4ADE80" stroke="#2D2A32" stroke-width="1.7"/>
          <ellipse cx="54" cy="41" rx="7" ry="4" transform="rotate(25 54 41)" fill="#4ADE80" stroke="#2D2A32" stroke-width="1.7"/>
          <circle cx="45" cy="24" r="7" fill="${seed.color}" stroke="#2D2A32" stroke-width="2"/>
        </g>`;
    } else {
      plant = `
        <g class="pz-plant-sway">
          <path d="M45 57 Q42 40 45 23" stroke="#15803D" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <ellipse cx="34" cy="45" rx="8" ry="4.5" transform="rotate(-28 34 45)" fill="#4ADE80" stroke="#2D2A32" stroke-width="1.8"/>
          <ellipse cx="56" cy="42" rx="8" ry="4.5" transform="rotate(28 56 42)" fill="#4ADE80" stroke="#2D2A32" stroke-width="1.8"/>
          <circle cx="45" cy="14" r="6.5" fill="${seed.petal}" stroke="#2D2A32" stroke-width="1.8"/>
          <circle cx="53" cy="20" r="6.5" fill="${seed.petal}" stroke="#2D2A32" stroke-width="1.8"/>
          <circle cx="50" cy="29" r="6.5" fill="${seed.petal}" stroke="#2D2A32" stroke-width="1.8"/>
          <circle cx="40" cy="29" r="6.5" fill="${seed.petal}" stroke="#2D2A32" stroke-width="1.8"/>
          <circle cx="37" cy="20" r="6.5" fill="${seed.petal}" stroke="#2D2A32" stroke-width="1.8"/>
          <circle cx="45" cy="22" r="5.5" fill="#FEF08A" stroke="#2D2A32" stroke-width="1.8"/>
          <text x="68" y="18" font-size="13">✨</text>
          <text x="14" y="24" font-size="11">✨</text>
        </g>`;
    }

    return `<svg viewBox="0 0 90 94" width="74" height="78">${plant}${basePot}</svg>`;
  }

  function formatRemain(ms) {
    if (ms <= 0) return 'Nở rộ ✨';
    const sec = Math.ceil(ms / 1000);
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (d > 0) return `${d} ngày ${h}g ${String(m).padStart(2, '0')}p`;
    if (h > 0) return `${h}g ${String(m).padStart(2, '0')}p`;
    return m > 0 ? `${m}p ${String(s).padStart(2, '0')}s` : `${s}s`;
  }

  function formatSeedTime(mins) {
    if (mins >= 1440 && mins % 1440 === 0) return `${mins / 1440} ngày`;
    if (mins >= 60) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m > 0 ? `${h}g${m}p` : `${h} tiếng`;
    }
    return `${mins} phút`;
  }

  function renderGardenTab(body) {
    const emptyIdx = plaza.pots.findIndex(p => p === null);
    const harvested = plaza.harvested || {};
    const totalHarvested = Object.values(harvested).reduce((a, b) => a + b, 0);
    const speciesUnlocked = Object.keys(BOTANICAL_DB).filter(id => (harvested[id] || 0) > 0).length;
    const totalSpecies = Object.keys(BOTANICAL_DB).length;
    const curDisp = getDisplayedFlower();
    const potGridClass = plaza.pots.length === 4 ? 'pz-grid-2' : 'pz-grid-3';
    const readyPotCount = plaza.pots.filter(p => p && Date.now() >= p.readyAt).length;

    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
        <span style="font-family:'Mali',sans-serif;font-weight:800;font-size:14px;">🌱 ${plaza.pots.length} Chậu Thảo Mộc Của Bạn</span>
        <span class="pz-fav-tag" style="background:#E2D4FF;">✨ Phân Ánh Trăng (-4g): ${plaza.freeFertilizers}</span>
      </div>
      ${readyPotCount >= 2 ? `
        <button type="button" class="pz-btn hot" id="pzHarvestAllBtn" style="width:100%;margin-bottom:8px;font-size:12.5px;padding:7px;">🧺 Thu hoạch tất cả (${readyPotCount} chậu đã nở)</button>
      ` : ''}

      <div class="${potGridClass}" style="margin-bottom:9px;">
        ${plaza.pots.map((pot, idx) => {
          if (!pot) {
            return `
              <div class="pz-pot-card">
                ${buildPotSvg(null)}
                <div style="font-size:11.5px;font-weight:700;color:#666;">Chậu ${idx + 1} trống</div>
                <div style="font-size:10.5px;color:#888;">Chọn hạt bên dưới</div>
              </div>`;
          }
          const seed = SEEDS.find(s => s.id === pot.seedId) || SEEDS[0];
          const remain = pot.readyAt - Date.now();
          const pct = Math.round(getPotProgress(pot) * 100);
          const stage = getPotStage(pot);
          const ready = stage === 2;
          return `
            <div class="pz-pot-card ${ready ? 'ready' : ''}">
              ${buildPotSvg(pot)}
              <div style="font-family:'Mali',sans-serif;font-size:12px;font-weight:800;">${seed.icon} ${seed.name}</div>
              <div class="pz-pot-prog-track"><div class="pz-pot-prog-fill" data-pot-bar="${idx}" style="width:${pct}%"></div></div>
              <div data-pot-timer="${idx}" data-stage="${stage}" style="font-size:11px;font-weight:700;color:${ready ? '#15803D' : '#555'};">${formatRemain(remain)}</div>
              ${ready
                ? `<button type="button" class="pz-btn hot" data-harvest="${idx}" style="width:100%;padding:5px 4px;font-size:11px;">✨ Thu hoạch</button>`
                : `<div style="display:flex;gap:4px;width:100%;">
                     <button type="button" class="pz-btn blue" data-water="${idx}" title="Tưới nước giảm 25% thời gian còn lại (15 xu)" style="flex:1;padding:4px 2px;font-size:10.5px;">💧15</button>
                     <button type="button" class="pz-btn gold" data-fert="${idx}" title="Bón Phân Ánh Trăng giảm ngay 4 tiếng (nếu dưới 4 tiếng sẽ nở tức thì!)" style="flex:1;padding:4px 2px;font-size:10.5px;">${plaza.freeFertilizers > 0 ? '✨Free' : '✨45'}</button>
                   </div>`
              }
            </div>`;
        }).join('')}
      </div>

      ${!plaza.pot4Unlocked ? `
        <div class="pz-card" style="margin-bottom:11px;background:#FFF7ED;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;">
          <div style="font-size:11.5px;line-height:1.35;">
            <b>🪴 Mở thêm Chậu 4 VIP</b> — Tha hồ trồng song song cả hoa 30p lẫn Bỉ Ngạn 2 ngày!
          </div>
          <button type="button" class="pz-btn gold" id="pzUnlockPot4Btn" style="font-size:11.5px;padding:5px 10px;">Mở Chậu 4 (180 xu)</button>
        </div>
      ` : ''}

      <div style="font-size:11px;color:#5E5568;background:#F8FAFC;border:1.5px dashed #CBD5E1;border-radius:10px;padding:6px 9px;margin-bottom:10px;">
        💡 <b>💧 Tưới nước (15 xu):</b> rút ngắn 25% thời gian chờ &nbsp;•&nbsp; <b>✨ Phân Ánh Trăng (Free / 45 xu):</b> rút thẳng <b>4 tiếng</b> (còn dưới 4 tiếng nở tức thì!).
      </div>

      <div style="font-family:'Mali',sans-serif;font-weight:800;font-size:13.5px;margin-bottom:7px;">
        🛍️ Cửa Hàng 12 Hạt Giống (${emptyIdx === -1 ? `${plaza.pots.length} chậu đang đầy` : `Sẽ gieo vào Chậu ${emptyIdx + 1}`})
      </div>
      <div class="pz-grid-3" style="margin-bottom:12px;">
        ${SEEDS.map(s => {
          const tc = TIER_COLORS[s.tier] || TIER_COLORS['Thường'];
          return `
            <div class="pz-card" style="padding:8px 6px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <span class="pz-seed-tier" style="background:${tc.bg};color:${tc.text};">${s.tier}</span>
                <div style="font-size:23px;line-height:1.15;">${s.icon}</div>
                <div style="font-family:'Mali',sans-serif;font-weight:800;font-size:11.5px;line-height:1.2;">${s.name}</div>
                <div style="font-size:10px;color:#555;margin:3px 0 5px;line-height:1.3;">
                  ⏱️ <b>${formatSeedTime(s.mins)}</b><br>+${s.bond} tim • +${s.xp} XP
                </div>
              </div>
              <button type="button" class="pz-btn mint" data-plant="${s.id}" ${emptyIdx === -1 ? 'disabled' : ''} style="width:100%;padding:4px 4px;font-size:11px;">
                Gieo (${s.price} xu)
              </button>
            </div>
          `;
        }).join('')}
      </div>

      <div class="pz-card" style="background:linear-gradient(180deg, #FFFDF7, #F0FDF4);font-size:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <strong style="font-family:'Mali',sans-serif;font-size:13.5px;">
            🏡 Nhà Kính (${speciesUnlocked}/${totalSpecies} loài • ${totalHarvested} đóa${plaza.goldenHarvests > 0 ? ` • 🌟 ${plaza.goldenHarvests} Đột biến` : ''})
          </strong>
          <span style="font-size:11px;color:#15803D;font-weight:700;">Bấm vào hoa để ngắm & đặt cạnh linh vật!</span>
        </div>
        <div class="gh-grid">
          ${Object.values(BOTANICAL_DB).map(f => {
            const cnt = harvested[f.id] || 0;
            const unlocked = cnt > 0;
            const isDisp = curDisp === f.id;
            return `
              <div class="gh-jar ${unlocked ? 'unlocked' : ''} ${isDisp ? 'displayed' : ''}" data-gh-id="${f.id}">
                ${unlocked ? `<span class="gh-count">×${cnt}</span>` : ''}
                <div class="gh-jar-art" style="background:${unlocked ? f.bg : '#E5E7EB'};">
                  ${unlocked ? getVaseSvg(f.id, false) : '<span style="font-size:24px;opacity:0.45;">🔒</span>'}
                </div>
                <div style="font-family:'Mali',sans-serif;font-size:10.5px;font-weight:800;line-height:1.2;color:${unlocked ? '#2D2A32' : '#777'};">
                  ${unlocked ? f.name : 'Chưa trồng'}
                </div>
                ${isDisp ? '<div style="font-size:9.5px;color:#EC2B7A;font-weight:800;margin-top:2px;">🪴 Đang trưng</div>' : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    const unlockPot4Btn = body.querySelector('#pzUnlockPot4Btn');
    if (unlockPot4Btn) {
      unlockPot4Btn.addEventListener('click', () => {
        if (plaza.pot4Unlocked) return;
        if (getCoins() < 180) {
          toast(`Còn thiếu ${180 - getCoins()} xu để mở Chậu 4 VIP!`);
          return;
        }
        addCoins(-180);
        plaza.pot4Unlocked = true;
        if (plaza.pots.length < 4) plaza.pots.push(null);
        savePlaza();
        playPlazaSfx('win');
        if (typeof spawnDoodleBurst === 'function') spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 3, true);
        toast('🪴 Đã mở khóa Chậu 4 VIP thành công!');
        renderGardenTab(body);
      });
    }

    body.querySelectorAll('[data-plant]').forEach(btn => {
      btn.addEventListener('click', () => {
        const slot = plaza.pots.findIndex(p => p === null);
        if (slot === -1) return;
        const seed = SEEDS.find(s => s.id === btn.dataset.plant);
        if (!seed) return;
        if (getCoins() < seed.price) {
          toast(`Còn thiếu ${seed.price - getCoins()} xu để mua hạt ${seed.name}!`);
          return;
        }
        addCoins(-seed.price);
        const now = Date.now();
        plaza.pots[slot] = { seedId: seed.id, plantedAt: now, readyAt: now + seed.mins * 60 * 1000 };
        savePlaza();
        playPlazaSfx('water');
        toast(`🌱 Đã gieo ${seed.icon} ${seed.name} (${formatSeedTime(seed.mins)}) vào Chậu ${slot + 1}!`);
        renderGardenTab(body);
      });
    });

    body.querySelectorAll('[data-water]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.water);
        const pot = plaza.pots[idx];
        if (!pot) return;
        if (getCoins() < 15) {
          toast('Cần 15 xu để tưới nước mát nha!');
          return;
        }
        addCoins(-15);
        const remain = Math.max(0, pot.readyAt - Date.now());
        const cut = Math.max(15 * 60 * 1000, Math.min(4 * 3600 * 1000, Math.floor(remain * 0.25)));
        const newRemain = Math.max(0, remain - cut);
        pot.readyAt = Date.now() + newRemain;
        savePlaza();
        playPlazaSfx('water');
        toast(newRemain === 0 ? '💧 Tưới nước mát — Hoa đã nở rộ ngay lập tức!' : `💧 Đã tưới nước mát — rút ngắn ${formatRemain(cut)}!`);
        renderGardenTab(body);
      });
    });

    body.querySelectorAll('[data-fert]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.fert);
        const pot = plaza.pots[idx];
        if (!pot) return;
        if (plaza.freeFertilizers > 0) {
          plaza.freeFertilizers -= 1;
        } else {
          if (getCoins() < 45) {
            toast('Cần 45 xu cho gói Phân Ánh Trăng (-4 tiếng)!');
            return;
          }
          addCoins(-45);
        }
        const fourHoursMs = 4 * 3600 * 1000;
        const remain = Math.max(0, pot.readyAt - Date.now());
        const newRemain = Math.max(0, remain - fourHoursMs);
        pot.readyAt = Date.now() + newRemain;
        savePlaza();
        playPlazaSfx('tarot');
        toast(newRemain === 0
          ? '✨ Phân Ánh Trăng phát sáng — Hoa nở rộ tức thì!'
          : '✨ Phân Ánh Trăng phát sáng — rút ngắn ngay 4 tiếng chờ!');
        renderGardenTab(body);
      });
    });

    body.querySelectorAll('[data-harvest]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.harvest);
        const res = doHarvest(idx);
        if (!res) { renderGardenTab(body); return; }
        const { seed, isGolden, isFirstSpecies, goldenCoins } = res;

        if (isGolden) {
          toast(`🌟 ĐỘT BIẾN HOA VÀNG ${seed.icon}! +${goldenCoins} xu, +${seed.bond} tim & +${seed.xp} XP!`);
        } else {
          toast(`🧺 Thu hoạch ${seed.icon} ${seed.name}${isFirstSpecies ? ' (MỞ KHÓA LOÀI MỚI!)' : ''} (+${seed.bond} tim, +${seed.xp} XP)!`);
        }

        savePlaza();
        playPlazaSfx('win');
        if (typeof spawnDoodleBurst === 'function') spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 3, isGolden || isFirstSpecies);
        renderGardenTab(body);
      });
    });

    const harvestAllBtn = body.querySelector('#pzHarvestAllBtn');
    if (harvestAllBtn) {
      harvestAllBtn.addEventListener('click', () => {
        let count = 0, bond = 0, xp = 0, coins = 0, golden = 0, fresh = 0;
        plaza.pots.forEach((p, i) => {
          const res = doHarvest(i);
          if (!res) return;
          count++;
          bond += res.seed.bond;
          xp += res.seed.xp;
          coins += res.goldenCoins;
          if (res.isGolden) golden++;
          if (res.isFirstSpecies) fresh++;
        });
        if (count === 0) { renderGardenTab(body); return; }
        savePlaza();
        playPlazaSfx('win');
        if (typeof spawnDoodleBurst === 'function') spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 3, golden > 0 || fresh > 0);
        toast(`🧺 Thu hoạch ${count} chậu: +${bond} tim, +${xp} XP${coins ? `, +${coins} xu` : ''}${golden ? ` • 🌟 ${golden} hoa vàng` : ''}${fresh ? ` • ✨ ${fresh} loài mới` : ''}!`);
        renderGardenTab(body);
      });
    }

    body.querySelectorAll('[data-gh-id]').forEach(el => {
      el.addEventListener('click', () => {
        const fid = el.dataset.ghId;
        if (!harvested[fid]) {
          toast('Gieo hạt và thu hoạch loài này để mở khóa trong Nhà Kính nha!');
          return;
        }
        playPlazaSfx('tap');
        openFlowerViewer(fid);
      });
    });
  }

  /* Thu hoạch 1 chậu (không toast, không savePlaza) — dùng chung cho "Thu hoạch" và "Thu hoạch tất cả".
     Trả về null nếu chậu trống / chưa chín. */
  function doHarvest(idx) {
    const pot = plaza.pots[idx];
    if (!pot || Date.now() < pot.readyAt) return null;
    const seed = SEEDS.find(s => s.id === pot.seedId) || SEEDS[0];
    const goldenChance = seed.mins >= 720 ? 0.26 : 0.20;
    const isGolden = Math.random() < goldenChance;
    const isFirstSpecies = !(plaza.harvested[seed.id] > 0);
    let goldenCoins = 0;

    plaza.pots[idx] = null;
    plaza.harvested[seed.id] = (plaza.harvested[seed.id] || 0) + 1;
    awardBond(seed.bond);
    addXp(seed.xp);

    if (isGolden) {
      goldenCoins = Math.max(40, Math.round(seed.price * 0.65));
      plaza.goldenHarvests += 1;
      addCoins(goldenCoins);
    }
    return { seed, isGolden, isFirstSpecies, goldenCoins };
  }

  function startGardenTimer() {
    stopGardenTimer();
    gardenTickId = setInterval(() => {
      if (activeTab === 'garden' && isPlazaOpen()) {
        const body = document.getElementById('pzBody');
        if (body) {
          let needFullRender = false;
          plaza.pots.forEach((pot, idx) => {
            if (!pot) return;
            const remain = pot.readyAt - Date.now();
            const stage = getPotStage(pot);
            const timerEl = body.querySelector(`[data-pot-timer="${idx}"]`);
            const barEl = body.querySelector(`[data-pot-bar="${idx}"]`);
            if (!timerEl || Number(timerEl.dataset.stage) !== stage) {
              needFullRender = true;
            } else if (remain > 0) {
              timerEl.textContent = formatRemain(remain);
              if (barEl) barEl.style.width = `${Math.round(getPotProgress(pot) * 100)}%`;
            }
          });
          if (needFullRender) renderGardenTab(body);
        }
      }
      updatePlazaBadges();
    }, 1000);
  }

  function stopGardenTimer() {
    if (gardenTickId) {
      clearInterval(gardenTickId);
      gardenTickId = null;
    }
  }

  /* === TAB 5: MỞ KHÓA GÓI TÍNH CÁCH LINH VẬT === */
  function renderPersonaTab(body) {
    const curPersona = (typeof state !== 'undefined' && state && state.persona) || 'soft';

    body.innerHTML = `
      <div style="font-size:12.5px;color:#555;margin-bottom:10px;line-height:1.45;">
        Mở khóa thêm tính cách mới để đổi gió mỗi ngày! Sau khi mua, bạn có thể bấm nút <b>Tính cách</b> ngay cạnh Bé Thỏ ở màn hình chính để xoay vòng nhanh.
      </div>
      <div style="display:flex;flex-direction:column;gap:9px;">
        ${PERSONA_PACKS.map(p => {
          const owned = plaza.unlockedPersonas.includes(p.id);
          const active = curPersona === p.id;
          const sample = (typeof DIALOGUES !== 'undefined' && DIALOGUES[p.id] && DIALOGUES[p.id].greet && DIALOGUES[p.id].greet[0]) || '';
          return `
            <div class="pz-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;${active ? 'background:#FFF4D6;border-color:#EC2B7A;' : ''}">
              <div style="flex:1;min-width:0;">
                <div style="font-family:'Mali',sans-serif;font-weight:800;font-size:14px;">
                  ${p.icon} ${p.name} ${active ? '<span class="pz-fav-tag" style="background:#D8F3DC;">✓ Đang bật</span>' : ''}
                </div>
                <div style="font-size:11.5px;color:#555;margin-top:2px;">${p.desc}</div>
                ${sample ? `<div style="font-size:11px;color:#8E44AD;font-style:italic;margin-top:3px;">“${esc(sample)}”</div>` : ''}
              </div>
              <button type="button" class="pz-btn ${active ? 'mint' : (owned ? 'pink' : 'hot')}" data-persona="${p.id}" style="white-space:nowrap;">
                ${active ? 'Đang dùng' : (owned ? 'Bật ngay' : `Mở (${p.price} xu)`)}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    body.querySelectorAll('[data-persona]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pack = PERSONA_PACKS.find(p => p.id === btn.dataset.persona);
        if (!pack || typeof state === 'undefined') return;
        const owned = plaza.unlockedPersonas.includes(pack.id);

        if (!owned) {
          if (getCoins() < pack.price) {
            toast(`Còn thiếu ${pack.price - getCoins()} xu để mở gói ${pack.name}!`);
            return;
          }
          addCoins(-pack.price);
          plaza.unlockedPersonas.push(pack.id);
          savePlaza();
          playPlazaSfx('win');
          if (typeof spawnDoodleBurst === 'function') spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 3, true);
          toast(`🎉 Đã mở khóa tính cách ${pack.icon} ${pack.name}!`);
        } else {
          playPlazaSfx('tap');
        }

        state.persona = pack.id;
        if (typeof saveState === 'function') saveState();
        if (typeof window.renderStatsAndTheme === 'function') window.renderStatsAndTheme();
        if (typeof DIALOGUES !== 'undefined' && DIALOGUES[pack.id] && typeof setMascotSpeech === 'function') {
          const list = DIALOGUES[pack.id].greet;
          setMascotSpeech(list[Math.floor(Math.random() * list.length)]);
        }
        renderPersonaTab(body);
      });
    });
  }

  /* -------------------------------------------------
     9. KHỞI CHẠY TOÀN BỘ PHỐ XU
     ------------------------------------------------- */
  /* Bộ đếm nền (chạy kể cả khi cửa sổ Phố Xu đang đóng):
     - gắn lại nút Phố Xu nếu khay công cụ bị dựng lại / gắn trễ
     - cập nhật huy hiệu "!" / x2 khi hoa nở, sang ngày mới (Tarot free), hết buff
     - báo toast khi hoa nở mà người dùng không đang xem Vườn Mini
     - kiểm tra Khiên Giữ Chuỗi khi app mở xuyên đêm */
  let plazaBgTickId = null;
  let plazaBgTicks = 0;
  let plazaBootAt = 0;
  let plazaFirstReadyNoticeDone = false;
  const plazaNotifiedPots = {};

  function notifyReadyPots() {
    if (!plazaFirstReadyNoticeDone && Date.now() - plazaBootAt < 3000) return;
    const first = !plazaFirstReadyNoticeDone;
    plazaFirstReadyNoticeDone = true;

    const watchingGarden = isPlazaOpen() && activeTab === 'garden';
    const fresh = [];
    plaza.pots.forEach((p, i) => {
      if (!p || Date.now() < p.readyAt) return;
      const key = `${i}:${p.seedId}:${p.readyAt}`;
      if (plazaNotifiedPots[key]) return;
      plazaNotifiedPots[key] = true;
      if (!watchingGarden) fresh.push(p);
    });
    if (!fresh.length) return;

    if (fresh.length === 1) {
      const seed = SEEDS.find(s => s.id === fresh[0].seedId) || SEEDS[0];
      toast(`${seed.icon} ${seed.name} đã nở rồi! Vào 🎪 Phố Xu → Vườn Mini để thu hoạch nha.`);
    } else {
      toast(`🌸 ${fresh.length} chậu hoa đã nở${first ? '' : ' xong'}! Vào 🎪 Phố Xu → Vườn Mini để thu hoạch nha.`);
    }
  }

  function plazaBackgroundTick() {
    plazaBgTicks++;
    injectPlazaDockButton();
    updatePlazaBadges();
    notifyReadyPots();
    if (plazaBgTicks % 15 === 0) autoCheckStreakShield();
  }

  function startPlazaBackgroundTick() {
    if (plazaBgTickId) return;
    plazaBootAt = Date.now();
    plazaBgTickId = setInterval(plazaBackgroundTick, 2000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        autoCheckStreakShield();
        plazaBackgroundTick();
      }
    });
  }

  /* Phím Esc: đóng cửa sổ ngắm hoa trước, rồi mới đóng Phố Xu */
  function bindPlazaEscape() {
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const tarotLb = document.getElementById('pzTarotLightbox');
      if (tarotLb && tarotLb.classList.contains('open')) {
        closeTarotLightbox();
        e.preventDefault();
        return;
      }
      const flowerModal = document.getElementById('ghFlowerModal');
      if (flowerModal && flowerModal.classList.contains('open')) {
        flowerModal.classList.remove('open');
        e.preventDefault();
        return;
      }
      if (isPlazaOpen()) {
        closePlaza();
        e.preventDefault();
      }
    });
  }

  function bootPlaza() {
    injectStyles();
    installPersonaSystem();
    installDoubleCoinHook();
    autoCheckStreakShield();
    renderMascotFlowerVase();

    if (typeof window.renderBunnyMascot === 'function' && !window.renderBunnyMascot._pzVaseWrapped) {
      const prevMascot = window.renderBunnyMascot;
      window.renderBunnyMascot = function (forcedMood = null) {
        const mascotResult = prevMascot.apply(this, arguments);
        renderMascotFlowerVase();
        return mascotResult;
      };
      window.renderBunnyMascot._pzVaseWrapped = true;
    }

    injectPlazaDockButton();
    startPlazaBackgroundTick();
    bindPlazaEscape();
  }

  /* API công khai nhỏ cho các addon khác */
  window.InkDayPlaza = {
    version: PLAZA_VERSION,
    open: (tab) => openPlaza(tab || null),
    close: closePlaza,
    getState: () => JSON.parse(JSON.stringify(plaza))
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPlaza);
  } else {
    bootPlaza();
  }
})();
