// Thông tin mặc định của mọi máy Happyphone bán ra (chủ cửa hàng dặn ngày 19/12/2026, không cần hỏi lại).
// Chủ cửa hàng chỉ cần nhập phần riêng của từng máy (ngoại hình, pin...). Ô nào để trống thì dùng mặc định ở đây.
// Ô đã ghi thì giữ nguyên chữ của chủ cửa hàng, chỉ thêm "bao test 7 ngày" nếu chưa nhắc.

export const DEFAULT_WARRANTY = '6 tháng';
export const TEST_DAYS = 'bao test 7 ngày';
export const DEFAULT_INCLUDED = 'Cường lực\nỐp lưng\nSạc cáp';

export function withDefaults(p) {
  if (!p) return p;
  const warranty = p.warranty?.trim() || DEFAULT_WARRANTY;
  return {
    ...p,
    warranty: /test/i.test(warranty) ? warranty : `${warranty}, ${TEST_DAYS}`,
    included: p.included?.trim() || DEFAULT_INCLUDED,
  };
}
