// Dãy bốn con số dưới phần mở đầu trang chủ. Chỉ dùng số thật, số liên quan Facebook có link để khách tự xem.
import { followers, LAST_SEEN } from './fanpage.js';
import { shop } from './shop.js';

const FANPAGE = 'https://www.facebook.com/happyphone.com.vn';
const SHOW_VIEWS_FROM = 1000; // lượt xem còn ít thì chưa hiện, khách lạ không biết website mới mở

const item = (number, unit, label, link) => {
  const content = `<strong>${number}${unit && `<small> ${unit}</small>`}</strong> ${label}`;
  return `<li>${link ? `<a href="${link}" target="_blank" rel="noopener">${content}</a>` : content}</li>`;
};

export async function renderTrust(env, later) {
  const [views, fans] = await Promise.all([shop(env).views(), followers(env, later)]).catch((error) => {
    console.error(error);
    return [0, LAST_SEEN];
  });
  return [
    item('7', 'năm', 'kinh doanh iPhone'),
    item('12', 'tháng', 'bảo hành pin'),
    item(fans.toLocaleString('vi-VN'), '', 'người theo dõi fanpage', FANPAGE),
    views >= SHOW_VIEWS_FROM
      ? item(views.toLocaleString('vi-VN'), '', 'lượt xem website')
      // Xem trên fanpage ngày 17/12/2026: 7 lượt đánh giá, tất cả đều đề xuất
      : item('100%', '', 'đề xuất, 7 đánh giá', `${FANPAGE}/reviews`),
  ].join('\n        ');
}
