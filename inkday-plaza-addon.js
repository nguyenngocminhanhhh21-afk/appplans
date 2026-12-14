/* ============================================================================
   INKDAY PLAZA ADD-ON v1.5 ("PHỐ XU" — FIX CHUẨN MOBILE ĐỨNG YÊN + 12 LOÀI HOA)
   - Quán Ăn Vặt (20-45 xu) + Cấp Thân Mật + Khiên Giữ Chuỗi (tự cứu chuỗi)
   - Vòng Quay Hôm Nay (30 xu/lượt) + Buff x2 Xu tự nhân khi tick task
   - Quầy Tarot (1 lá Free/ngày, 3 lá 40 xu) + Album đủ 22 Lá Ẩn Chính (3D flip)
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

  const MAJOR_ARCANA = [
    { id: 0, num: '0', en: 'The Fool', vi: 'Chàng Khờ', sym: '🌅', up: 'Khởi đầu mới mẻ, cứ mạnh dạn bước tới đừng sợ sai.', rev: 'Chậm lại một nhịp để xem kỹ đường đi, tránh vội vàng.', tip: 'Thử bắt đầu việc bạn ngại nhất chỉ trong 5 phút.' },
    { id: 1, num: 'I', en: 'The Magician', vi: 'Ảo Thuật Gia', sym: '🪄', up: 'Bạn đang có đủ công cụ và sự sắc bén để biến ý tưởng thành thật.', rev: 'Năng lượng đang hơi phân tán, đừng ôm quá nhiều việc cùng lúc.', tip: 'Chọn đúng 1 mục tiêu quan trọng nhất hôm nay để dồn lực.' },
    { id: 2, num: 'II', en: 'The High Priestess', vi: 'Nữ Tư Tế', sym: '🌙', up: 'Trực giác của bạn đang rất nhạy. Hãy tin vào cảm nhận sâu bên trong.', rev: 'Đừng phớt lờ tín hiệu mệt mỏi của cơ thể và tâm trí.', tip: 'Dành 10 phút yên tĩnh không màn hình để nghe lòng mình.' },
    { id: 3, num: 'III', en: 'The Empress', vi: 'Nữ Hoàng', sym: '🌿', up: 'Năng lượng dồi dào, sáng tạo nở rộ và mọi thứ đang đơm hoa.', rev: 'Bạn đang chăm lo cho nhiều thứ mà quên tự nuông chiều bản thân.', tip: 'Tự thưởng món đồ uống ngon hoặc chăm sóc da/người thật dịu dàng.' },
    { id: 4, num: 'IV', en: 'The Emperor', vi: 'Hoàng Đế', sym: '👑', up: 'Kỷ luật, trật tự và bản lĩnh sẽ giúp bạn làm chủ hoàn toàn hôm nay.', rev: 'Đừng quá khắt khe hay cứng nhắc với chính mình khi kế hoạch lệch nhẹ.', tip: 'Sắp xếp lại danh sách việc theo thứ tự ưu tiên từ trên xuống.' },
    { id: 5, num: 'V', en: 'The Hierophant', vi: 'Giáo Hoàng', sym: '📜', up: 'Học hỏi bài bản, dựa vào nền tảng vững chắc sẽ mang lại kết quả bền.', rev: 'Đã đến lúc phá khuôn một chút và tìm cách học hợp với riêng bạn.', tip: 'Ôn lại một phần kiến thức nền tảng hoặc ghi chú cũ.' },
    { id: 6, num: 'VI', en: 'The Lovers', vi: 'Đôi Tình Nhân', sym: '💞', up: 'Sự hài hòa, kết nối đẹp và những lựa chọn thuận theo trái tim.', rev: 'Đang hơi phân vân giữa hai hướng — hãy chọn điều bạn thật sự coi trọng.', tip: 'Nhắn một lời hỏi thăm dễ thương cho người bạn quý.' },
    { id: 7, num: 'VII', en: 'The Chariot', vi: 'Cỗ Xe Chiến', sym: '⚡', up: 'Tốc độ, quyết tâm cao và chiến thắng rõ ràng nếu giữ vững tay lái!', rev: 'Đừng cố chạy khi hết xăng; chỉnh lại hướng rồi mới tăng tốc.', tip: 'Bật Vào Trận 25 phút xử gọn 1 việc đang treo.' },
    { id: 8, num: 'VIII', en: 'Strength', vi: 'Sức Mạnh', sym: '🦁', up: 'Sự dịu dàng nhưng bền bỉ giúp bạn vượt qua áp lực êm ru.', rev: 'Đừng tự nghi ngờ bản thân — bạn giỏi hơn bạn nghĩ rất nhiều.', tip: 'Khen bản thân một câu thật lòng trước khi bắt đầu.' },
    { id: 9, num: 'IX', en: 'The Hermit', vi: 'Ẩn Sĩ', sym: '🏮', up: 'Khoảng lặng một mình hôm nay sẽ cho bạn câu trả lời sáng rõ.', rev: 'Đừng thu mình quá lâu kẻo thấy trống trải, mở cửa đón chút nắng nha.', tip: 'Tắt thông báo 30 phút để tập trung sâu hoàn toàn.' },
    { id: 10, num: 'X', en: 'Wheel of Fortune', vi: 'Bánh Xe Vận Mệnh', sym: '☸️', up: 'Vòng xoay may mắn đang nghiêng về phía bạn, có bất ngờ nhỏ dễ thương!', rev: 'Vài chuyện ngoài dự tính chỉ là sóng nhỏ, bình tĩnh nương theo là qua.', tip: 'Thử một góc học mới hoặc đổi theme để lấy vận may.' },
    { id: 11, num: 'XI', en: 'Justice', vi: 'Công Lý', sym: '⚖️', up: 'Mọi nỗ lực bạn gieo đều sẽ nhận lại kết quả xứng đáng và công bằng.', rev: 'Cân bằng lại thời gian giữa học tập và nghỉ ngơi cho đỡ lệch cán cân.', tip: 'Chốt dứt điểm 1 việc nhỏ còn dang dở để nhẹ đầu.' },
    { id: 12, num: 'XII', en: 'The Hanged Man', vi: 'Người Treo Ngược', sym: '🔮', up: 'Đổi góc nhìn một chút bạn sẽ thấy lối ra siêu bất ngờ.', rev: 'Đừng chần chừ mãi trong một suy nghĩ cũ, tháo nút thắt ra thôi.', tip: 'Tạm dừng 5 phút vươn vai khi thấy bí ý tưởng.' },
    { id: 13, num: 'XIII', en: 'Death', vi: 'Sự Chuyển Hóa', sym: '🦋', up: 'Khép lại một thói quen cũ để lột xác sang phiên bản gọn gàng hơn.', rev: 'Đừng níu giữ cảm xúc mệt mỏi hôm qua sang tận hôm nay nữa.', tip: 'Dọn gọn bàn học hoặc xóa bớt task cũ không còn cần thiết.' },
    { id: 14, num: 'XIV', en: 'Temperance', vi: 'Sự Điều Độ', sym: '🫖', up: 'Nhịp độ vừa vặn, bình tĩnh pha trộn mọi thứ sẽ ra thành quả rất đẹp.', rev: 'Đang hơi gấp gáp quá rồi, thả lỏng vai và thở sâu 3 nhịp nào.', tip: 'Uống một cốc nước ấm và làm việc theo nhịp chậm mà chắc.' },
    { id: 15, num: 'XV', en: 'The Devil', vi: 'Ma Vương', sym: '⛓️', up: 'Coi chừng cám dỗ lướt điện thoại hay thức khuya kéo bạn đi xa mục tiêu!', rev: 'Bạn đang dần gỡ bỏ được thói quen trì hoãn — cố giữ đà nha!', tip: 'Úp màn hình điện thoại xuống trong 20 phút tới.' },
    { id: 16, num: 'XVI', en: 'The Tower', vi: 'Tòa Tháp', sym: '🌩️', up: 'Một cú tỉnh thức bất ngờ giúp bạn dọn sạch thứ rườm rà và làm lại xịn hơn.', rev: 'Tránh né sự thay đổi chỉ làm mệt thêm; đối diện nhẹ nhàng là xong.', tip: 'Đừng hoảng nếu lịch đổi đột xuất, chia lại 2 việc cốt lõi thôi.' },
    { id: 17, num: 'XVII', en: 'The Star', vi: 'Ngôi Sao', sym: '✨', up: 'Hy vọng, cảm hứng trong veo và năng lượng chữa lành đang bao quanh bạn.', rev: 'Ánh sao vẫn ở đó dù trời hơi nhiều mây — ngủ đủ giấc là sáng lại ngay.', tip: 'Viết ra 1 điều nhỏ bạn cảm thấy biết ơn hôm nay.' },
    { id: 18, num: 'XVIII', en: 'The Moon', vi: 'Mặt Trăng', sym: '🌕', up: 'Trí tưởng tượng bay bổng, nhưng đừng để lo âu mơ hồ dọa mình nha.', rev: 'Sương mù sắp tan rồi, những chuyện lấn cấn sẽ sớm rõ ràng.', tip: 'Viết điều khiến bạn lo ra giấy để nhìn rõ nó nhỏ xíu à.' },
    { id: 19, num: 'XIX', en: 'The Sun', vi: 'Mặt Trời', sym: '☀️', up: 'Rực rỡ, ấm áp và thành công rạng rỡ! Hôm nay cực hợp để tỏa sáng.', rev: 'Niềm vui vẫn ở ngay gần, chỉ cần bớt tự soi lỗi nhỏ của mình thôi.', tip: 'Tự hào khoe nhẹ thành quả hôm nay hoặc chụp 1 tấm ảnh đẹp.' },
    { id: 20, num: 'XX', en: 'Judgement', vi: 'Phán Xét', sym: '🎺', up: 'Khoảnh khắc bừng tỉnh và nâng cấp bản thân lên một tầm mới.', rev: 'Bỏ qua chuyện tự trách móc quá khứ đi, phiên bản hiện tại mới quan trọng.', tip: 'Nhìn lại tuần qua và công nhận 1 điểm bạn đã tiến bộ.' },
    { id: 21, num: 'XXI', en: 'The World', vi: 'Thế Giới', sym: '🌍', up: 'Trọn vẹn, viên mãn! Một chặng đường tuyệt đẹp sắp về đích rực rỡ.', rev: 'Chỉ còn thiếu một mảnh ghép cuối cùng nữa thôi, hoàn tất nốt nha!', tip: 'Chốt hạ 1 mục tiêu đang gần xong để ăn mừng lớn!' }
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
      tarotUnlocked: [],
      tarotCounts: {},
      lastReading: null,
      pots: [null, null, null],
      pot4Unlocked: false,
      harvested: {},
      goldenHarvests: 0,
      unlockedPersonas: ['soft', 'spicy']
    };
  }

  function loadPlaza() {
    try {
      const raw = localStorage.getItem(PLAZA_KEY);
      if (!raw) return createDefaultPlaza();
      const parsed = JSON.parse(raw);
      const def = createDefaultPlaza();
      const merged = { ...def, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
      const targetLen = merged.pot4Unlocked ? 4 : 3;
      if (!Array.isArray(merged.pots)) merged.pots = [null, null, null];
      while (merged.pots.length < targetLen) merged.pots.push(null);
      if (merged.pots.length > targetLen) merged.pots = merged.pots.slice(0, targetLen);
      if (!Array.isArray(merged.tarotUnlocked)) merged.tarotUnlocked = [];
      if (!merged.tarotCounts || typeof merged.tarotCounts !== 'object') merged.tarotCounts = {};
      if (!merged.harvested || typeof merged.harvested !== 'object') merged.harvested = {};
      if (!Array.isArray(merged.unlockedPersonas)) merged.unlockedPersonas = ['soft', 'spicy'];
      if (!merged.unlockedPersonas.includes('soft')) merged.unlockedPersonas.push('soft');
      if (!merged.unlockedPersonas.includes('spicy')) merged.unlockedPersonas.push('spicy');
      return merged;
    } catch {
      return createDefaultPlaza();
    }
  }

  let plaza = loadPlaza();

  function savePlaza() {
    try {
      localStorage.setItem(PLAZA_KEY, JSON.stringify(plaza));
    } catch (e) {}
    updatePlazaBadges();
  }

  /* -------------------------------------------------
     3. TIỆN ÍCH CHUNG: VÍ XU, ÂM THANH, ESCAPE
     ------------------------------------------------- */
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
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

  let pzAudio = null;
  function playPlazaSfx(kind) {
    if (typeof state !== 'undefined' && state && state.sound === false) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!pzAudio) pzAudio = new AC();
      if (pzAudio.state === 'suspended') pzAudio.resume();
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
        prevRenderStats();
        const pBtn = document.getElementById('btnPersona');
        if (pBtn && typeof state !== 'undefined' && state) {
          const pack = PERSONA_PACKS.find(p => p.id === state.persona) || PERSONA_PACKS[0];
          pBtn.textContent = pack.btnLabel;
        }
        const topCoins = document.getElementById('pzCoinTop');
        if (topCoins) topCoins.textContent = String(getCoins());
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

      origToggle(id, cx, cy);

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
      .pz-backdrop, .pz-backdrop *, .gh-modal-bg, .gh-modal-bg * {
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

      .pz-tarot-table {
        background: radial-gradient(circle at 50% 18%, #1C2D50 0%, #0D1629 75%, #090F1D 100%);
        color: #F6EFE0;
        border: 2.5px solid #D8B460;
        border-radius: 18px;
        padding: 13px;
        box-shadow: 4px 4px 0 rgba(216, 180, 96, 0.45);
      }
      .pz-tarot-subtabs { display: flex; gap: 6px; margin-bottom: 12px; }
      .pz-tarot-subtabs button {
        flex: 1;
        font-family: 'Mali', sans-serif;
        font-size: 12.5px;
        font-weight: 700;
        padding: 6px 8px;
        border-radius: 11px;
        border: 1.8px solid #D8B460;
        background: rgba(255, 255, 255, 0.06);
        color: #F6EFE0;
        cursor: pointer;
      }
      .pz-tarot-subtabs button.active { background: #E5C169; color: #101829; }
      .pz-tarot-spread { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin: 10px 0 12px; }
      .pz-tcard-wrap { width: 114px; height: 176px; perspective: 800px; cursor: pointer; }
      .pz-tcard-inner {
        position: relative;
        width: 100%;
        height: 100%;
        transition: transform 0.72s cubic-bezier(0.22, 1, 0.36, 1);
        transform-style: preserve-3d;
      }
      .pz-tcard-wrap.flipped .pz-tcard-inner { transform: rotateY(180deg); }
      .pz-tcard-face, .pz-tcard-back {
        position: absolute;
        inset: 0;
        backface-visibility: hidden;
        border-radius: 12px;
        border: 2px solid #E5C169;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 8px 6px;
        text-align: center;
        overflow: hidden;
      }
      .pz-tcard-back { background: linear-gradient(145deg, #13213D, #0B1221); color: #E5C169; }
      .pz-tcard-back::before {
        content: "";
        position: absolute;
        inset: 5px;
        border: 1px dashed rgba(229, 193, 105, 0.6);
        border-radius: 8px;
      }
      .pz-tcard-face {
        transform: rotateY(180deg);
        background: linear-gradient(155deg, #1E3257 0%, #14223B 65%, #242E4C 100%);
        color: #F6EFE0;
      }
      .pz-tcard-face::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(120deg, transparent 25%, rgba(255, 245, 196, 0.22) 50%, transparent 75%);
        pointer-events: none;
      }
      .pz-tcard-sym { font-size: 36px; line-height: 1.1; margin: 6px 0; transition: transform 0.3s; }
      .pz-tcard-face.reversed .pz-tcard-sym { transform: rotate(180deg); }
      .pz-album-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
      @media (max-width: 420px) { .pz-album-grid { grid-template-columns: repeat(3, 1fr); } }
      .pz-album-slot {
        border-radius: 10px;
        border: 1.6px solid rgba(229, 193, 105, 0.65);
        padding: 8px 4px;
        text-align: center;
        background: rgba(255, 255, 255, 0.05);
        cursor: pointer;
        transition: transform 0.14s, background 0.14s;
      }
      .pz-album-slot.unlocked {
        background: linear-gradient(150deg, rgba(229, 193, 105, 0.22), rgba(143, 189, 179, 0.16));
        border-color: #E5C169;
      }
      .pz-album-slot.unlocked:hover { transform: translateY(-2px); }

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
          gap: 7px;
        }
        .pz-tcard-wrap {
          width: 96px;
          height: 150px;
        }
        .pz-tcard-sym {
          font-size: 28px;
          margin: 3px 0;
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
    try { return localStorage.getItem(DISPLAY_FLOWER_KEY) || ''; } catch { return ''; }
  }

  function setDisplayedFlower(id) {
    try {
      if (id) localStorage.setItem(DISPLAY_FLOWER_KEY, id);
      else localStorage.removeItem(DISPLAY_FLOWER_KEY);
    } catch {}
    renderMascotFlowerVase();
    if (window.InkDayPixel && typeof window.InkDayPixel.refresh === 'function') {
      window.InkDayPixel.refresh();
    }
    if (activeTab === 'garden' && document.getElementById('pzBackdrop')?.classList.contains('open')) {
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
    vase.innerHTML = getVaseSvg(fid, (plaza.goldenHarvests || 0) > 0);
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
  let inspectedArcanaId = null;
  let wheelRotation = 0;
  let isWheelSpinning = false;
  let gardenTickId = null;

  function ensureModalDom() {
    if (document.getElementById('pzBackdrop')) return;

    const wrap = document.createElement('div');
    wrap.id = 'pzBackdrop';
    wrap.className = 'pz-backdrop';
    wrap.innerHTML = `
      <div class="pz-modal" role="dialog" aria-label="Phố Xu InkDay">
        <div class="pz-head">
          <h3 class="pz-title">🎪 Phố Xu InkDay <span class="pz-coin-pill">✦ <span id="pzCoinTop">0</span> xu</span></h3>
          <button type="button" class="pz-close" id="pzCloseBtn">✕</button>
        </div>

        <div class="pz-tabs" id="pzTabs">
          <button type="button" class="pz-tab active" data-tab="snacks"><span class="pz-tab-ic">🍡</span><span class="pz-tab-lb">Ăn &amp; Khiên</span></button>
          <button type="button" class="pz-tab" data-tab="wheel"><span class="pz-tab-ic">🍀</span><span class="pz-tab-lb">Vòng Quay</span></button>
          <button type="button" class="pz-tab" data-tab="tarot"><span class="pz-tab-ic">🔮</span><span class="pz-tab-lb">Tarot</span></button>
          <button type="button" class="pz-tab" data-tab="garden"><span class="pz-tab-ic">🌱</span><span class="pz-tab-lb">Vườn Mini</span></button>
          <button type="button" class="pz-tab" data-tab="persona"><span class="pz-tab-ic">🗣️</span><span class="pz-tab-lb">Tính Cách</span></button>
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
        activeTab = btn.dataset.tab;
        playPlazaSfx('tap');
        renderPlazaBody();
      });
    });
  }

  let prevBodyOverflow = '';
  let prevHtmlOverflow = '';

  function openPlaza(tab = null) {
    ensureModalDom();
    if (tab) activeTab = tab;
    const backdrop = document.getElementById('pzBackdrop');
    if (!backdrop.classList.contains('open')) {
      prevBodyOverflow = document.body.style.overflow;
      prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    }
    backdrop.classList.add('open');
    const modal = backdrop.querySelector('.pz-modal');
    if (modal) {
      modal.scrollLeft = 0;
      modal.scrollTop = 0;
    }
    renderPlazaBody();
    startGardenTimer();
  }

  function closePlaza() {
    const el = document.getElementById('pzBackdrop');
    if (el) el.classList.remove('open');
    document.body.style.overflow = prevBodyOverflow;
    document.documentElement.style.overflow = prevHtmlOverflow;
    stopGardenTimer();
  }

  function updatePlazaBadges() {
    const dockBtn = document.getElementById('pzDockBtn');
    if (!dockBtn) return;
    const hasReadyPlant = plaza.pots.some(p => p && Date.now() >= p.readyAt);
    const hasFreeTarot = plaza.lastFreeTarotDate !== getTodayStr();
    const x2 = plaza.doubleCoinCharges > 0 ? `<span class="pz-dock-badge">x2</span>` : '';
    const dot = (hasReadyPlant || hasFreeTarot) && !x2 ? `<span class="pz-dock-badge">!</span>` : '';
    dockBtn.innerHTML = `🎪 Phố Xu${x2}${dot}`;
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
      b.classList.toggle('active', b.dataset.tab === activeTab);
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

      <div class="pz-card" style="background:linear-gradient(135deg,#EBF5FF,#F0FDF4);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;flex-wrap:wrap;">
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
          react.textContent = isFav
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

        <button type="button" class="pz-btn hot" id="pzSpinBtn" style="font-size:15px;padding:9px 22px;">
          🎰 Quay Thử Vận May (30 xu)
        </button>

        <div id="pzWheelResult" class="pz-card" style="margin-top:11px;min-height:46px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;background:#FFF9EB;">
          Bấm quay để săn Buff x2 Xu, Nổ hũ +80 xu hoặc Mảnh Khiên giữ chuỗi nha!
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
      addCoins(-30);
      resBox.textContent = 'Đang quay vù vù... Chờ tín hiệu vũ trụ nha ✨';

      const idx = Math.floor(Math.random() * WHEEL_PRIZES.length);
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
        const prize = WHEEL_PRIZES[idx];
        let extraMsg = '';

        if (prize.id === 'x2') {
          plaza.doubleCoinCharges += 1;
        } else if (prize.id === 'jackpot') {
          addCoins(80);
        } else if (prize.id === 'snack') {
          plaza.bondPoints += 18;
          plaza.snacksFed += 1;
        } else if (prize.id === 'shard') {
          plaza.shieldShards += 1;
          if (plaza.shieldShards >= 2) {
            plaza.shieldShards -= 2;
            if (plaza.shields < 3) {
              plaza.shields += 1;
              extraMsg = ' 🎉 Đủ 2 mảnh -> Tự ghép thành +1 Khiên Giữ Chuỗi!';
            } else {
              addCoins(60);
              extraMsg = ' (Khiên đã đầy 3/3 nên quy đổi thành +60 xu!)';
            }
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
          extraMsg = `<div style="margin-top:5px;color:#C2255C;font-style:italic;">“${esc(line)}”</div>`;
        }

        savePlaza();
        playPlazaSfx('win');
        if (typeof spawnDoodleBurst === 'function') spawnDoodleBurst(window.innerWidth / 2, window.innerHeight / 3, prize.id === 'jackpot');

        renderWheelTab(body);
        const newRes = body.querySelector('#pzWheelResult');
        if (newRes) newRes.innerHTML = `<div>🎉 ${prize.full}${extraMsg}</div>`;
      }, 4300);
    });
  }

  /* === TAB 3: QUẦY BÓI TAROT & ALBUM 22 LÁ ẨN CHÍNH === */
  function drawTarotCards(count) {
    const copy = [...MAJOR_ARCANA];
    const picked = [];
    const positions = count === 3 ? ['Quá khứ', 'Hiện tại', 'Lời khuyên'] : ['Thông điệp hôm nay'];

    for (let i = 0; i < count; i++) {
      const rIdx = Math.floor(Math.random() * copy.length);
      const card = copy.splice(rIdx, 1)[0];
      const reversed = Math.random() < 0.28;
      const isNew = !plaza.tarotUnlocked.includes(card.id);
      if (isNew) plaza.tarotUnlocked.push(card.id);
      plaza.tarotCounts[card.id] = (plaza.tarotCounts[card.id] || 0) + 1;
      picked.push({ id: card.id, reversed, isNew, pos: positions[i] });
    }

    plaza.lastReading = { date: getTodayStr(), count, cards: picked };
    savePlaza();
    return picked;
  }

  function renderTarotTab(body) {
    const freeLeft = plaza.lastFreeTarotDate !== getTodayStr();
    const unlockedCount = plaza.tarotUnlocked.length;

    body.innerHTML = `
      <div class="pz-tarot-table">
        <div class="pz-tarot-subtabs">
          <button type="button" class="${tarotSubTab === 'draw' ? 'active' : ''}" data-tsub="draw">🌙 Rút Quẻ Hôm Nay</button>
          <button type="button" class="${tarotSubTab === 'album' ? 'active' : ''}" data-tsub="album">📖 Album 22 Lá (${unlockedCount}/22)</button>
        </div>
        <div id="pzTarotInner"></div>
      </div>
    `;

    body.querySelectorAll('[data-tsub]').forEach(btn => {
      btn.addEventListener('click', () => {
        tarotSubTab = btn.dataset.tsub;
        inspectedArcanaId = null;
        playPlazaSfx('tap');
        renderTarotTab(body);
      });
    });

    const inner = body.querySelector('#pzTarotInner');

    if (tarotSubTab === 'draw') {
      const reading = plaza.lastReading;
      inner.innerHTML = `
        <div style="text-align:center;">
          <div style="font-size:12px;color:#C7D6E8;margin-bottom:10px;line-height:1.4;">
            Hít sâu một hơi, nghĩ về điều bạn muốn hỏi hôm nay rồi chọn kiểu trải bài (tự lưu vào Album 22 Lá Ẩn Chính):
          </div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;">
            <button type="button" class="pz-btn gold" id="pzTarotDraw1">
              ${freeLeft ? '✨ Rút 1 Lá (Miễn phí hôm nay)' : '🔮 Rút thêm 1 Lá (25 xu)'}
            </button>
            <button type="button" class="pz-btn" id="pzTarotDraw3" style="background:#1F3459;color:#F6EFE0;border-color:#E5C169;">
              🌙 Trải 3 Lá Sâu (40 xu)
            </button>
          </div>
          <div id="pzTarotSpreadArea"></div>
        </div>
      `;

      const area = inner.querySelector('#pzTarotSpreadArea');

      const renderSpread = (cards) => {
        if (!cards || cards.length === 0) {
          area.innerHTML = `
            <div style="padding:20px 10px;border:1.5px dashed rgba(229,193,105,0.45);border-radius:14px;color:#B4C7DC;font-size:12.5px;">
              ✦ Bàn trải bài đang chờ lá đầu tiên của bạn ✦
            </div>`;
          return;
        }

        area.innerHTML = `
          <div class="pz-tarot-spread">
            ${cards.map((entry, idx) => {
              const card = MAJOR_ARCANA[entry.id];
              return `
                <div class="pz-tcard-wrap flipped" data-cidx="${idx}">
                  <div class="pz-tcard-inner">
                    <div class="pz-tcard-back">
                      <div style="font-size:24px;">🌙</div>
                      <div style="font-size:10px;letter-spacing:1.2px;margin-top:4px;">INKDAY TAROT</div>
                    </div>
                    <div class="pz-tcard-face ${entry.reversed ? 'reversed' : ''}">
                      <div style="font-size:10px;color:#E5C169;font-weight:800;">${entry.pos}</div>
                      <div style="font-size:11px;opacity:0.85;margin-top:1px;">${card.num}</div>
                      <div class="pz-tcard-sym">${card.sym}</div>
                      <div style="font-family:'Mali',sans-serif;font-size:11.5px;font-weight:800;line-height:1.2;">${card.vi}</div>
                      <div style="font-size:9.5px;color:#A9BDD3;">${card.en}</div>
                      <div style="font-size:9.5px;margin-top:3px;color:${entry.reversed ? '#FDA4AF' : '#86EFAC'};font-weight:700;">
                        ${entry.reversed ? '↓ Ngược' : '↑ Xuôi'} ${entry.isNew ? '• MỚI!' : ''}
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div style="text-align:left;display:flex;flex-direction:column;gap:8px;">
            ${cards.map(entry => {
              const card = MAJOR_ARCANA[entry.id];
              return `
                <div style="background:rgba(255,255,255,0.06);border:1.5px solid rgba(229,193,105,0.5);border-radius:12px;padding:9px 11px;font-size:12.5px;line-height:1.45;">
                  <div style="color:#F5E1A4;font-weight:800;margin-bottom:2px;">
                    ${card.sym} ${entry.pos}: ${card.num}. ${card.vi} (${entry.reversed ? 'Lá Ngược' : 'Lá Xuôi'}) ${entry.isNew ? '✨ MỞ ALBUM' : ''}
                  </div>
                  <div>${entry.reversed ? card.rev : card.up}</div>
                  <div style="color:#8FBDB3;font-size:11.5px;margin-top:3px;">💡 Gợi ý hôm nay: ${card.tip}</div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      };

      renderSpread(reading ? reading.cards : null);

      inner.querySelector('#pzTarotDraw1').addEventListener('click', () => {
        const isFree = plaza.lastFreeTarotDate !== getTodayStr();
        if (!isFree) {
          if (getCoins() < 25) {
            toast(`Cần 25 xu để rút thêm 1 lá (hiện có ${getCoins()} xu)!`);
            return;
          }
          addCoins(-25);
        } else {
          plaza.lastFreeTarotDate = getTodayStr();
        }
        const drawn = drawTarotCards(1);
        playPlazaSfx('tarot');
        renderTarotTab(body);
        const newArea = body.querySelector('#pzTarotSpreadArea');
        if (newArea) {
          newArea.querySelectorAll('.pz-tcard-wrap').forEach(el => el.classList.remove('flipped'));
          setTimeout(() => newArea.querySelectorAll('.pz-tcard-wrap').forEach(el => el.classList.add('flipped')), 80);
        }
        if (drawn[0].isNew) toast(`🔮 Đã mở khóa lá mới: ${MAJOR_ARCANA[drawn[0].id].vi} vào Album!`);
      });

      inner.querySelector('#pzTarotDraw3').addEventListener('click', () => {
        if (getCoins() < 40) {
          toast(`Cần 40 xu để trải bài 3 lá sâu (còn thiếu ${40 - getCoins()} xu)!`);
          return;
        }
        addCoins(-40);
        const drawn = drawTarotCards(3);
        playPlazaSfx('tarot');
        renderTarotTab(body);
        const newArea = body.querySelector('#pzTarotSpreadArea');
        if (newArea) {
          newArea.querySelectorAll('.pz-tcard-wrap').forEach(el => el.classList.remove('flipped'));
          setTimeout(() => {
            newArea.querySelectorAll('.pz-tcard-wrap').forEach((el, idx) => {
              setTimeout(() => el.classList.add('flipped'), idx * 260);
            });
          }, 80);
        }
        const newCnt = drawn.filter(d => d.isNew).length;
        if (newCnt > 0) toast(`✨ Trải 3 lá mở khóa thêm ${newCnt} lá mới vào Album!`);
      });
      return;
    }

    let detailHtml = '';
    if (inspectedArcanaId !== null) {
      const c = MAJOR_ARCANA[inspectedArcanaId];
      const times = plaza.tarotCounts[c.id] || 1;
      detailHtml = `
        <div style="background:rgba(229,193,105,0.14);border:1.8px solid #E5C169;border-radius:14px;padding:10px 12px;margin-bottom:11px;font-size:12.5px;line-height:1.45;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="color:#F5E1A4;font-size:14px;">${c.sym} ${c.num}. ${c.vi} (${c.en})</strong>
            <span style="font-size:11px;color:#8FBDB3;">Đã rút: ${times} lần</span>
          </div>
          <div style="margin-top:5px;"><b>↑ Xuôi:</b> ${c.up}</div>
          <div style="margin-top:3px;"><b>↓ Ngược:</b> ${c.rev}</div>
          <div style="margin-top:4px;color:#F5E1A4;">💡 ${c.tip}</div>
        </div>
      `;
    }

    inner.innerHTML = `
      <div style="font-size:12px;color:#C7D6E8;margin-bottom:9px;text-align:center;">
        Sưu tầm trọn bộ 22 Lá Ẩn Chính bằng cách rút bài mỗi ngày. Bấm vào lá đã mở để đọc lại ý nghĩa!
      </div>
      ${detailHtml}
      <div class="pz-album-grid">
        ${MAJOR_ARCANA.map(c => {
          const unlocked = plaza.tarotUnlocked.includes(c.id);
          return `
            <div class="pz-album-slot ${unlocked ? 'unlocked' : ''}" data-aid="${c.id}">
              <div style="font-size:10px;color:#E5C169;font-weight:800;">${c.num}</div>
              <div style="font-size:22px;margin:2px 0;">${unlocked ? c.sym : '🔒'}</div>
              <div style="font-size:10.5px;font-weight:700;line-height:1.2;color:${unlocked ? '#F6EFE0' : '#7B8FA8'};">
                ${unlocked ? c.vi : 'Chưa mở'}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    inner.querySelectorAll('.pz-album-slot.unlocked').forEach(slot => {
      slot.addEventListener('click', () => {
        inspectedArcanaId = Number(slot.dataset.aid);
        playPlazaSfx('tap');
        renderTarotTab(body);
      });
    });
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

    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
        <span style="font-family:'Mali',sans-serif;font-weight:800;font-size:14px;">🌱 ${plaza.pots.length} Chậu Thảo Mộc Của Bạn</span>
        <span class="pz-fav-tag" style="background:#E2D4FF;">✨ Phân Ánh Trăng (-4g): ${plaza.freeFertilizers}</span>
      </div>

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
        const pot = plaza.pots[idx];
        if (!pot) return;
        const seed = SEEDS.find(s => s.id === pot.seedId) || SEEDS[0];
        const goldenChance = seed.mins >= 720 ? 0.26 : 0.20;
        const isGolden = Math.random() < goldenChance;
        const isFirstSpecies = !(plaza.harvested[seed.id] > 0);

        plaza.pots[idx] = null;
        plaza.harvested[seed.id] = (plaza.harvested[seed.id] || 0) + 1;
        plaza.bondPoints += seed.bond;
        addXp(seed.xp);

        if (isGolden) {
          const goldenCoins = Math.max(40, Math.round(seed.price * 0.65));
          plaza.goldenHarvests += 1;
          addCoins(goldenCoins);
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

  function startGardenTimer() {
    stopGardenTimer();
    gardenTickId = setInterval(() => {
      if (activeTab === 'garden' && document.getElementById('pzBackdrop')?.classList.contains('open')) {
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
          const sample = (typeof DIALOGUES !== 'undefined' && DIALOGUES[p.id]?.greet?.[0]) || '';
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
  function bootPlaza() {
    injectStyles();
    installPersonaSystem();
    installDoubleCoinHook();
    autoCheckStreakShield();
    renderMascotFlowerVase();

    if (typeof window.renderBunnyMascot === 'function' && !window.renderBunnyMascot._pzVaseWrapped) {
      const prevMascot = window.renderBunnyMascot;
      window.renderBunnyMascot = function (forcedMood = null) {
        prevMascot(forcedMood);
        renderMascotFlowerVase();
      };
      window.renderBunnyMascot._pzVaseWrapped = true;
    }

    if (!injectPlazaDockButton()) {
      let tries = 0;
      const waitDock = setInterval(() => {
        tries++;
        if (injectPlazaDockButton() || tries >= 15) clearInterval(waitDock);
      }, 250);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPlaza);
  } else {
    bootPlaza();
  }
})();
