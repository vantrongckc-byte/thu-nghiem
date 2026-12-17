// Pin Molithor cho từng đời iPhone, lấy từ trang sản phẩm trên molithor.vn ngày 16/12/2026.
// capacity: dung lượng danh định, upTo: dung lượng thực tế cao nhất hãng ghi, original: pin gốc của máy (mAh).
// energy, originalEnergy: năng lượng (Wh). voltage, limit: điện áp và giới hạn sạc (V).
// price: có installed là giá cửa hàng, đã gồm công thay (chủ shop báo ngày 17/12/2026); không có là giá pin hãng đang bán, chưa gồm công.
// Mục nào trang của hãng không ghi thì bỏ trống.
// Pin gốc của dòng iPhone 16 lấy từ Wikipedia vì trang của hãng chưa ghi.
const BATTERIES = [
  { name: 'iPhone 16 Pro Max', code: 'MLT 16PROMAX-S', capacity: 5100, original: 4685, diagnostic: true, price: 1_200_000 },
  { name: 'iPhone 16 Pro', code: 'MLT 16PRO-S', capacity: 3820, original: 3582, diagnostic: true, price: 1_100_000 },
  { name: 'iPhone 16 Plus', code: 'MLT 16PLUS-S', capacity: 5200, original: 4674, diagnostic: true, price: 1_100_000 },
  { name: 'iPhone 16', code: 'MLT 16-S', capacity: 3900, original: 3561, diagnostic: true, price: 1_000_000 },
  { name: 'iPhone 15 Pro Max', code: 'MLT-IP 15PRO MAX-S', capacity: 4920, upTo: 5099, original: 4422, energy: 19.04, originalEnergy: 17.11, voltage: 3.869, limit: 4.48, cell: 'GS15', certified: true, diagnostic: true, price: 1_000_000 },
  { name: 'iPhone 15 Pro', code: 'MLT-IP 15PRO-S', capacity: 3540, upTo: 3687, original: 3274, energy: 13.74, originalEnergy: 12.7, voltage: 3.879, limit: 4.48, cell: 'GS15', certified: true, diagnostic: true, price: 900_000 },
  { name: 'iPhone 15 Plus', code: 'MLT-IP 15PLUS-S', capacity: 4920, original: 4383, energy: 19.03, originalEnergy: 16.95, voltage: 3.867, limit: 4.48, cell: 'GS15', certified: true, diagnostic: true, price: 900_000 },
  { name: 'iPhone 15', code: 'MLT-IP 15-S', capacity: 3850, upTo: 3930, original: 3349, energy: 14.93, originalEnergy: 12.98, voltage: 3.876, limit: 4.48, cell: 'GS15', diagnostic: true, price: 800_000 },
  { name: 'iPhone 14 Pro Max', code: 'MLT-IP 14PRO MAX-S', capacity: 4890, upTo: 5102, original: 4323, energy: 18.88, originalEnergy: 16.68, voltage: 3.86, limit: 4.47, cell: 'GS07', certified: true, diagnostic: true, price: 950_000, installed: true },
  { name: 'iPhone 14 Pro', code: 'MLT-IP 14PRO-S', capacity: 3490, upTo: 3570, original: 3200, energy: 13.51, originalEnergy: 12.38, voltage: 3.87, limit: 4.47, cell: 'GS07', certified: true, diagnostic: true, price: 850_000, installed: true },
  { name: 'iPhone 14 Plus', code: 'MLT-IP 14PLUS-S', capacity: 4770, upTo: 4910, original: 4325, energy: 18.42, originalEnergy: 16.68, voltage: 3.86, limit: 4.47, cell: 'GS07', certified: true, diagnostic: true, price: 850_000, installed: true },
  { name: 'iPhone 14', code: 'MLT-IP 14-S', capacity: 3850, upTo: 3876, original: 3279, energy: 14.9, originalEnergy: 12.68, voltage: 3.87, limit: 4.47, cell: 'GS07', certified: true, diagnostic: true, price: 750_000, installed: true },
  { name: 'iPhone 13 Pro Max', code: 'MLT-IP 13PRO MAX-S', capacity: 4930, upTo: 5123, original: 4352, energy: 18.99, originalEnergy: 16.75, voltage: 3.85, limit: 4.47, cell: 'GS07', certified: true, diagnostic: true, price: 850_000 },
  { name: 'iPhone 13 Pro', code: 'MLT-IP 13PRO-S', capacity: 3410, original: 3095, energy: 13.2, originalEnergy: 11.97, voltage: 3.87, limit: 4.47, cell: 'GS07', certified: true, diagnostic: true, price: 750_000 },
  { name: 'iPhone 13', code: 'MLT-IP 13-S', capacity: 3740, original: 3227, energy: 14.37, originalEnergy: 12.41, voltage: 3.84, limit: 4.47, cell: 'GS07', certified: true, diagnostic: true, price: 700_000, installed: true },
  { name: 'iPhone 13 mini', code: 'MLT 13MINI-S', capacity: 2520, original: 2438, energy: 9.78, originalEnergy: 9.34, voltage: 3.88, limit: 4.47, cell: 'GS07', certified: true, diagnostic: true, price: 550_000, installed: true },
  { name: 'iPhone 12 Pro Max', code: 'MLT-IP 12PRO MAX-S', capacity: 4640, upTo: 4756, original: 3687, energy: 17.78, originalEnergy: 14.13, voltage: 3.83, limit: 4.45, cell: 'GS07', certified: true, diagnostic: true, price: 750_000, installed: true },
  { name: 'iPhone 12 Pro', code: 'MLT-IP 12/12PRO-S', capacity: 3320, upTo: 3415, original: 2815, energy: 12.62, originalEnergy: 10.78, voltage: 3.8, limit: 4.45, diagnostic: true, price: 650_000 },
  { name: 'iPhone 12', code: 'MLT-IP 12/12PRO-S', capacity: 3320, upTo: 3415, original: 2815, energy: 12.62, originalEnergy: 10.78, voltage: 3.8, limit: 4.45, diagnostic: true, price: 650_000 },
  { name: 'iPhone 11 Pro Max', code: 'MLT-IP 11PRO MAX-S', capacity: 4860, upTo: 5033, original: 3969, energy: 18.47, originalEnergy: 15.04, voltage: 3.8, limit: 4.35, cell: 'GS07', certified: true, price: 700_000 },
  { name: 'iPhone 11 Pro', code: 'MLT-IP 11PRO-S', capacity: 3690, upTo: 3809, original: 3046, energy: 14.03, originalEnergy: 11.67, voltage: 3.8, limit: 4.4, cell: 'GS07', certified: true, price: 650_000 },
  { name: 'iPhone 11', code: 'MLT-IP 11-S', capacity: 3600, upTo: 3720, original: 3110, energy: 14.04, originalEnergy: 11.91, voltage: 3.9, limit: 4.45, price: 600_000 },
  { name: 'iPhone XS Max', code: 'MLT-IP XS MAX-S', capacity: 3750, upTo: 3880, original: 3174, energy: 14.26, originalEnergy: 12.08, voltage: 3.8, limit: 4.35, price: 600_000 },
  { name: 'iPhone XS', code: 'MLT-IP XS-S', capacity: 3120, upTo: 3220, original: 2658, energy: 11.86, originalEnergy: 10.13, voltage: 3.8, limit: 4.35, cell: 'GS02', certified: true, price: 550_000 },
  { name: 'iPhone XR', code: 'MLT-IP XR-S', capacity: 3610, upTo: 3720, original: 2942, energy: 13.72, originalEnergy: 11.16, voltage: 3.8, limit: 4.35, cell: 'GS02', certified: true, price: 550_000 },
  { name: 'iPhone SE 2022', code: 'MLT SE3-S', capacity: 2160, upTo: 2261, original: 2018, energy: 8.39, originalEnergy: 7.82, voltage: 3.88, limit: 4.47, cell: 'GS07', certified: true, diagnostic: true, price: 500_000 },
  { name: 'iPhone SE 2020', code: 'MLT SE2-S', capacity: 2340, upTo: 2420, original: 1821, originalEnergy: 6.96, voltage: 3.82, limit: 4.35, cell: 'GS07', certified: true, price: 400_000 },
];

const CELLS = {
  GS02: 'LiCoO₂ GS02 / Graphite SM11 / PE 9 µm / LiPF₆ HR9272A',
  GS07: 'LiCoO₂ GS07 / Graphite SM14 / PE 9 µm / LiPF₆ X-231101',
  GS15: 'LiCoO₂ GS15 / Graphite SM14 / PE 9 µm / LiPF₆ X-231101',
};

const number = (value) => value.toLocaleString('vi-VN', { maximumFractionDigits: 3 });

// Ảnh viên pin nằm trong public/images/pin: ảnh lớn .webp, ảnh nhỏ -nho.jpg. iPhone 12 và 12 Pro dùng chung một loại pin.
export function photo({ name }) {
  const file = name === 'iPhone 12 Pro' ? '12' : name.replace('iPhone ', '').toLowerCase().replaceAll(' ', '-');
  return { large: `/images/pin/${file}.webp`, small: `/images/pin/${file}-nho.jpg` };
}

export const batteries = new Map(BATTERIES.map((battery) => [battery.name, battery]));

// Các dòng trong mục Chi tiết pin
export function details(b) {
  const sameBattery = BATTERIES.filter((other) => other.code === b.code).map((other) => other.name).reverse();
  return [
    ['Mã pin', b.code],
    ['Dùng cho', sameBattery.join(', ')],
    ['Dung lượng danh định', `${number(b.capacity)} mAh`],
    b.upTo && ['Dung lượng thực tế', `${number(b.capacity)} – ${number(b.upTo)} mAh`],
    b.energy && ['Năng lượng', `${number(b.energy)} Wh (pin gốc ${number(b.originalEnergy)} Wh)`],
    b.voltage && ['Điện áp danh định', `${number(b.voltage)} V`],
    b.limit && ['Giới hạn sạc', `${number(b.limit)} V`],
    b.diagnostic && ['Hỗ trợ chẩn đoán', 'Có'],
    b.certified && ['Tiêu chuẩn an toàn', 'GB 31241-2022, CCC, MSDS, UN38.3'],
    b.cell && ['Loại cell', CELLS[b.cell]],
    !b.voltage && ['Thông số khác', 'Molithor chưa công bố'],
    ['Bảo hành', '12 tháng hoặc 500 chu kỳ sạc, lỗi 1 đổi 1'],
  ].filter(Boolean);
}

// Dùng khi trong kho chưa có bảng giá nào được nhập
export const startingPrices = {
  note: '',
  models: BATTERIES.map(({ name, price, installed }) => ({
    name,
    pin: [{ label: '', price, note: installed ? 'Đã gồm công thay' : 'Chưa gồm công thay' }],
  })),
};
