// Màn hình thay thế Tiger, công nghệ Soft OLED (OLED phôi dẻo), cho từng đời iPhone.
// price: giá thay cho khách lẻ, đã gồm công thay (chủ shop chốt ngày 18/12/2026).
// hz120: màn 120Hz như bảng của nhà cung cấp ghi, máy khác là 60Hz.
// island: máy có Dynamic Island, máy khác có tai thỏ (dùng để vẽ hình minh họa).
// iPhone 12 và 12 Pro dùng chung một loại màn.
const SCREENS = [
  { name: 'iPhone 17 Pro Max', price: 1_850_000, hz120: true, island: true },
  { name: 'iPhone 17 Pro', price: 1_950_000, hz120: true, island: true },
  { name: 'iPhone 17', price: 1_950_000, hz120: true, island: true },
  { name: 'iPhone Air', price: 2_150_000, hz120: true, island: true, group: '17' }, // ra mắt cùng dòng 17 nên xếp chung
  { name: 'iPhone 16 Pro Max', price: 1_750_000, hz120: true, island: true },
  { name: 'iPhone 16 Pro', price: 2_050_000, hz120: true, island: true },
  { name: 'iPhone 16 Plus', price: 1_700_000, island: true },
  { name: 'iPhone 16', price: 1_550_000, island: true },
  { name: 'iPhone 15 Pro Max', price: 1_500_000, hz120: true, island: true },
  { name: 'iPhone 15 Pro', price: 1_550_000, hz120: true, island: true },
  { name: 'iPhone 15 Plus', price: 1_650_000, island: true },
  { name: 'iPhone 15', price: 1_550_000, island: true },
  { name: 'iPhone 14 Pro Max', price: 1_450_000, hz120: true, island: true },
  { name: 'iPhone 14 Pro', price: 1_550_000, hz120: true, island: true },
  { name: 'iPhone 14 Plus', price: 1_500_000 },
  { name: 'iPhone 14', price: 1_350_000 },
  { name: 'iPhone 13 Pro Max', price: 1_400_000, hz120: true },
  { name: 'iPhone 13 Pro', price: 1_650_000, hz120: true },
  { name: 'iPhone 13', price: 1_350_000 },
  { name: 'iPhone 12 Pro Max', price: 1_400_000 },
  { name: 'iPhone 12 Pro', price: 1_470_000, same: 'iPhone 12, iPhone 12 Pro' },
  { name: 'iPhone 12', price: 1_470_000, same: 'iPhone 12, iPhone 12 Pro' },
  { name: 'iPhone 11 Pro Max', price: 1_220_000 },
  { name: 'iPhone 11 Pro', price: 1_100_000 },
  { name: 'iPhone XS Max', price: 1_170_000 },
];

export const screens = new Map(SCREENS.map((screen) => [screen.name, screen]));
export const screenList = SCREENS;

export const WARRANTY = 'Bảo hành cảm ứng 12 tháng, lỗi cảm ứng 1 đổi 1, không bảo hành hiển thị';

// Dòng ngắn dưới tên máy, ví dụ "Soft OLED · 120Hz"
export const summary = (s) => `Soft OLED · ${s.hz120 ? '120Hz' : '60Hz'}`;

// Các dòng trong mục Thông số chi tiết
export function details(s) {
  return [
    ['Linh kiện', 'Màn hình Tiger'],
    ['Công nghệ', 'Soft OLED (OLED phôi dẻo)'],
    ['Tần số quét', s.hz120 ? '120Hz' : '60Hz'],
    s.same && ['Dùng chung cho', s.same],
    ['Bảo hành', 'Cảm ứng 12 tháng, lỗi cảm ứng 1 đổi 1, không bảo hành phần hiển thị (sọc, chảy mực, điểm chết)'],
    ['Thời gian thay', 'Khoảng 30 phút, bạn ngồi xem thợ làm'],
  ].filter(Boolean);
}
