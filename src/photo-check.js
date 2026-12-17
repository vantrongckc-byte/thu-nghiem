// Nhờ AI xem ảnh trước khi đăng: ảnh chụp màn hình Giới thiệu hay vỏ hộp thường lộ số IMEI, số sê-ri, số điện thoại.
// Người lạ có thể dùng các số này để báo mất máy giả hoặc làm phiền, nên trang quản lý nhắc bỏ ảnh.
import { answer } from './chat.js';

const KINDS = { imei: 'số IMEI', serial: 'số sê-ri', phone: 'số điện thoại' };

const PROMPT = `Look at this photo of a phone for sale. Report only numbers that are readable in the photo, on the screen or on a box label.
Reply with ONE JSON object and nothing else:
{"imei": true or false, "serial": true or false, "phone": true or false}
"imei": a 15-digit IMEI / MEID / EID number is visible.
"serial": a device serial number (Số sê-ri, Số sêri, Serial Number, S/N) is visible.
"phone": a telephone number is visible.
Model names, storage sizes, prices, percentages, clock times and charge cycles do not count.`;

const base64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
};

export async function privateNumbers(env, buffer) {
  const reply = await answer(env, [{
    role: 'user',
    content: [
      { type: 'text', text: PROMPT },
      { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64(buffer)}` } },
    ],
  }], 60);
  const seen = JSON.parse(reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1));
  return Object.keys(KINDS).filter((key) => seen[key] === true).map((key) => KINDS[key]);
}
