// Phần dành cho Google: sơ đồ trang (sitemap.xml), thẻ địa chỉ chuẩn của từng trang và thông tin cửa hàng,
// thông tin máy viết theo chuẩn schema.org để Google hiểu đây là cửa hàng nào, ở đâu, mở cửa giờ nào, máy giá bao nhiêu.
import { GUIDES } from './guides.js';
import { ARTICLES, articlePath } from './articles.js';
import { productPath } from './product-list.js';
import { MAPS_GEO, MAPS_URL } from './layout.js';

const json = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n`;

// Thông tin cửa hàng, khớp với chân trang và fanpage. Đổi địa chỉ, giờ mở cửa thì sửa ở đây.
const store = (origin) => ({
  '@context': 'https://schema.org',
  '@type': 'MobilePhoneStore',
  name: 'Happyphone',
  alternateName: 'Happy Phone Hàm Tân',
  description: 'Thay pin, thay màn hình, sửa lỗi iPhone và bán điện thoại tại xã Hàm Tân, Lâm Đồng.',
  url: `${origin}/`,
  hasMap: MAPS_URL,
  geo: { '@type': 'GeoCoordinates', ...MAPS_GEO },
  logo: `${origin}/images/logo.png`,
  image: [`${origin}/images/trong-2.jpg`, `${origin}/images/logo.png`],
  telephone: '+84933309192',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Thôn Nghĩa Tân',
    addressLocality: 'Xã Hàm Tân',
    addressRegion: 'Lâm Đồng',
    addressCountry: 'VN',
  },
  areaServed: ['Hàm Tân', 'Lâm Đồng'],
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '09:30',
    closes: '20:00',
  }],
  sameAs: ['https://www.facebook.com/happyphone.com.vn', 'https://www.tiktok.com/@pinmolithorhcm', 'https://www.youtube.com/@molithorhcm'],
});

// Thẻ thêm vào đầu các trang chính: địa chỉ chuẩn, ảnh khi chia sẻ lên Facebook/Zalo, thông tin cửa hàng
const PAGES = {
  '/': { title: 'Happyphone – Sửa iPhone, bán điện thoại tại Hàm Tân', image: '/images/trong-2.jpg', store: true },
  '/sua-chua': { title: 'Thay pin, thay màn hình iPhone tại Hàm Tân – Happyphone', image: '/images/molithor.jpg', store: true },
  '/san-pham': { title: 'iPhone, điện thoại đang bán tại Hàm Tân – Happyphone', image: '/images/trong-2.jpg' },
  '/kien-thuc': { title: 'Chia sẻ kiến thức iPhone: mua máy cũ, pin, sửa lỗi – Happyphone', image: '/images/trong-2.jpg' },
  '/bao-hanh': { title: 'Chính sách bảo hành – Happyphone', image: '/images/logo.png', store: true },
  '/quyen-rieng-tu': { title: 'Quyền riêng tư – Happyphone', image: '/images/logo.png' },
};

export function addHeadTags(page, path, origin) {
  const info = PAGES[path];
  if (!info) return page;
  const description = page.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const tags = `  <link rel="canonical" href="${origin}${path}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Happyphone">
  <meta property="og:title" content="${info.title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${origin}${path}">
  <meta property="og:image" content="${origin}${info.image}">
  ${info.store ? json(store(origin)) : ''}`;
  return page.replace(/<title>[^<]*<\/title>/, `<title>${info.title}</title>`).replace('</head>', `${tags}</head>`);
}

// Thông tin máy cho Google: tên, ảnh, giá, còn hàng hay đã bán. Máy chưa có giá thì không ghi giá.
export function productTags(page, p, origin) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: [p.name, p.storage, p.color].filter(Boolean).join(' '),
    image: p.images.slice(0, 3).map((url) => origin + url),
    description: [p.condition, p.battery !== null && p.battery !== undefined && `Pin ${p.battery}%`, p.origin].filter(Boolean).join(', ') || undefined,
    ...(p.price === null ? {} : {
      offers: {
        '@type': 'Offer',
        url: origin + productPath(p),
        priceCurrency: 'VND',
        price: p.price,
        availability: p.sold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
        seller: { '@type': 'Organization', name: 'Happyphone' },
      },
    }),
  };
  return page.replace('</head>', `  ${json(data)}</head>`);
}

// Sơ đồ trang: các trang chính, trang tìm hiểu từng dòng máy và trang từng máy còn bán
export function sitemap(products, origin) {
  const paths = ['/', '/sua-chua', '/san-pham', ...GUIDES.map((g) => g.path), '/kien-thuc', ...ARTICLES.map(articlePath), '/bao-hanh', ...products.filter((p) => !p.sold).map(productPath)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}
</urlset>
`;
}
