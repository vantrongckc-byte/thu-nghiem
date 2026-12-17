// Dãy bốn con số dưới phần mở đầu trang chủ. Chỉ dùng số thật, số liên quan Facebook có link để khách tự xem.
import { shop } from './shop.js';

const SHOW_VIEWS_FROM = 1000; // lượt xem còn ít thì chưa hiện, khách lạ không biết website mới mở

// Facebook không cho website tự đọc số của trang cá nhân và số đánh giá, nên hai số này ghi tay.
// Xem trên Facebook ngày 17/12/2026.
const FOLLOWERS = { count: '7,3K', link: 'https://www.facebook.com/molithorhcm' };
const REVIEWS = { count: 7, link: 'https://www.facebook.com/happyphone.com.vn/reviews' }; // tất cả đều đề xuất

const item = (number, unit, label, link) => {
  const content = `<strong>${number}${unit && `<small> ${unit}</small>`}</strong> ${label}`;
  return `<li>${link ? `<a href="${link}" target="_blank" rel="noopener">${content}</a>` : content}</li>`;
};

export async function renderTrust(env) {
  const views = await shop(env).views().catch((error) => {
    console.error(error);
    return 0;
  });
  return [
    item('7', 'năm', 'kinh doanh iPhone'),
    item('12', 'tháng', 'bảo hành pin'),
    item(FOLLOWERS.count, '', 'người theo dõi Facebook', FOLLOWERS.link),
    views >= SHOW_VIEWS_FROM
      ? item(views.toLocaleString('vi-VN'), '', 'lượt xem website')
      : item('100%', '', `đề xuất, ${REVIEWS.count} đánh giá`, REVIEWS.link),
  ].join('\n        ');
}
