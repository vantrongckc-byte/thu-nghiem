// Soạn bài fanpage từ một máy đang bán trên website: lời bài đăng, ảnh đã cắt và gắn logo, trang xem thử.
//   node lam-bai.mjs danh-sach
//   node lam-bai.mjs tao <mã máy> <thư mục ra> [--mo "câu mở đầu"] [--them "RAM 12GB;Chip ..."] [--anh 1,2,5,3] [--lech -,62,-,65] [--goc br,br,bl,tr]
//   node lam-bai.mjs da-dang <mã máy> <tên máy>
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writePost } from '../../../public/bai-dang.js';

const WEB = 'https://happyphone.hamtan.workers.dev';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const HERE = dirname(fileURLToPath(import.meta.url));
const LOGO = resolve(HERE, '../../../public/images/logo.png');
const POSTED = join(HERE, 'da-dang.json');

const posted = () => JSON.parse(readFileSync(POSTED, 'utf8'));
const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&').trim();
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
async function page(path) {
  const res = await fetch(WEB + path, { redirect: 'manual' });
  if (res.status !== 200) throw new Error(`${path} trả về ${res.status}`);
  return res.text();
}
async function paths() {
  return [...new Set((await page('/san-pham')).match(/\/san-pham\/[a-z0-9-]+-[0-9a-f]{12}/g) ?? [])];
}

async function readPhone(path) {
  const html = (await page(path)).split('<article class="detail')[1]?.split('</article>')[0];
  if (!html) throw new Error('Không đọc được trang máy, có thể bố cục trang đã đổi.');
  const specs = Object.fromEntries([...html.matchAll(/<dt>(.*?)<\/dt><dd>(.*?)<\/dd>/gs)].map((m) => [decode(m[1]), decode(m[2])]));
  // Trang máy kiểu mới: <small>Nhãn</small>giá trị. "Dung lượng, màu" ghi chung một ô, cách nhau bằng dấu ·
  for (const [, label, value] of html.matchAll(/<small>(.*?)<\/small>(.*?)<\/span>/gs)) specs[decode(label)] ??= decode(value);
  if (specs['Dung lượng, màu']) {
    const [storage, color] = specs['Dung lượng, màu'].split(/\s*·\s*/);
    specs['Dung lượng'] ??= storage;
    specs['Màu'] ??= color;
  }
  const blocks = {};
  for (const [, title, body] of html.matchAll(/<h2>(.*?)<\/h2>(.*?)<\/div>/gs)) {
    const items = [...body.matchAll(/<li>(.*?)<\/li>/gs)].map((m) => decode(m[1]));
    blocks[decode(title)] = items.length || title === 'Nhận máy' ? items : [decode(body)];
  }
  return {
    id: path.slice(-12),
    url: WEB + path,
    name: decode(html.match(/<h1>(.*?)<\/h1>/s)[1]),
    price: decode(html.match(/detail-price">(.*?)(<span|<\/p>)/s)?.[1] ?? ''),
    available: html.includes('Còn hàng'),
    posted: /^[^>]* data-fanpage/.test(html),
    images: [...html.split('class="photos"')[1]?.split('</div>')[0].matchAll(/<img src="([^"]+)"/g) ?? []].map((m) => WEB + m[1]),
    specs, blocks,
  };
}

// Đổi thông tin đọc được trên trang thành dạng mà bai-dang.js cần
function toProduct(p) {
  const s = p.specs;
  const lines = (title) => (p.blocks[title] ?? []).join('\n');
  const number = (text, pattern) => { const found = text?.match(pattern); return found ? Number(found[1]) : null; };
  const price = p.price.replace(/\D/g, '');
  return {
    id: p.id, name: p.name, storage: s['Dung lượng'], color: s['Màu'], origin: s['Xuất xứ'], condition: s['Ngoại hình'], warranty: s['Bảo hành'],
    battery: number(s['Pin'], /(\d+)%/), cycles: number(s['Pin'], /sạc (\d+)/), price: price ? Number(price) : null,
    features: lines('Tình trạng máy'), included: lines('Kèm theo máy'), delivery: lines('Nhận máy'), description: lines('Thông tin thêm'),
  };
}

const shot = (html, png, w, h, dir) => {
  const file = join(dir, '_.html');
  writeFileSync(file, html);
  execFileSync(CHROME, ['--headless', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(dir, '_chrome')}`, `--window-size=${w},${h}`, `--screenshot=${png}`, pathToFileURL(file).href], { stdio: 'ignore', timeout: 60000 });
  rmSync(file);
};

// Tỉ lệ rộng / cao của ảnh
function ratioOf(bytes, dir) {
  const file = join(dir, '_anh');
  writeFileSync(file, bytes);
  const [w, h] = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' }).match(/: \d+/g).map((n) => Number(n.slice(2)));
  rmSync(file);
  return w / h;
}

async function makePhotos(p, dir, { order, shift, corner }) {
  // Ảnh đầu chụp ngang: một ảnh ngang lớn ở trên, các ô vuông ở dưới. Ảnh đầu vuông hoặc đứng: mọi ảnh đều vuông để không mất đầu và đuôi máy.
  const chosen = (order ?? p.images.map((_, i) => i + 1)).slice(0, 4).map((n) => p.images[n - 1]).filter(Boolean);
  const logo = `data:image/png;base64,${readFileSync(LOGO).toString('base64')}`;
  const files = [];
  for (const [i, url] of chosen.entries()) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Không tải được ảnh ${url}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    const src = `data:${res.headers.get('content-type')};base64,${bytes.toString('base64')}`;
    const wide = i === 0 && chosen.length !== 2 && ratioOf(bytes, dir) >= 1.25;
    const [w, h] = wide ? [1620, 1080] : [1080, 1080];
    const [v, side] = corner?.[i] ?? 'br';
    const crop = shift?.[i] && shift[i] !== '-' ? Number(shift[i]) : null; // không ghi thì giữ trọn ảnh trên nền mờ
    const size = wide ? 300 : 290;
    const png = join(dir, `${i + 1}.png`);
    shot(`<!DOCTYPE html><style>*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden;background:#888}
      i{position:absolute;inset:0;background:url(${src}) 50% 50%/cover;${crop === null ? 'inset:-80px;filter:blur(40px)' : `background-position:${crop}% ${crop}%`}}
      ${crop === null ? `u{position:absolute;inset:0;background:url(${src}) 50% 50%/contain no-repeat}` : 'u{display:none}'}
      div{position:absolute;${v === 'b' ? 'bottom' : 'top'}:40px;${side === 'r' ? 'right' : 'left'}:40px;background:#fffffff0;border-radius:18px;padding:18px 24px;box-shadow:0 6px 22px #0004}
      img{display:block;width:${size}px}</style><i></i><u></u><div><img src="${logo}"></div>`, png, w, h, dir);
    const jpg = join(dir, `${i + 1}.jpg`);
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '90', png, '--out', jpg], { stdio: 'ignore' });
    rmSync(png);
    files.push(jpg);
  }
  return files;
}

function preview(post, files, dir) {
  const text = escape(post).replace(/(https:\/\/\S+|#\w+)/g, '<a>$1</a>');
  const cells = files.map((f) => `<img src="data:image/jpeg;base64,${readFileSync(f).toString('base64')}">`).join('');
  const pairs = files.length === 2 || (files.length === 4 && ratioOf(readFileSync(files[0]), dir) === 1);
  const small = pairs ? 2 : Math.max(1, files.length - 1);
  const html = `<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><title>Xem thử bài fanpage</title><style>
body{margin:0;background:#f0f2f5;font:15px/1.4 -apple-system,Arial,sans-serif;color:#050505;padding:16px 12px}
.note{text-align:center;color:#65676b;margin:0 0 12px}article{max-width:560px;margin:auto;background:#fff;border-radius:10px;box-shadow:0 1px 3px #0003;overflow:hidden}
b{display:block;padding:14px 16px 4px}.t{white-space:pre-line;padding:4px 16px 14px;overflow-wrap:anywhere}a{color:#0064d1}
.g{display:grid;grid-template-columns:repeat(${small},1fr);gap:3px}.g img{display:block;width:100%}${pairs ? '' : '.g img:first-child{grid-column:1/-1}'}</style>
<p class="note">Bản xem thử, chưa đăng lên fanpage</p><article><b>Happy Phone</b><div class="t">${text}</div><div class="g">${cells}</div></article></html>`;
  writeFileSync(join(dir, 'xem-thu.html'), html);
  shot(html, join(dir, 'xem-thu.png'), 620, 1180, dir);
}

const [command, id, third, ...rest] = process.argv.slice(2);
const option = (name) => { const i = rest.indexOf(`--${name}`); return i < 0 ? undefined : rest[i + 1]; };

if (command === 'danh-sach') {
  const done = posted();
  for (const path of await paths()) {
    const p = await readPhone(path);
    console.log(`${p.id}  ${p.name}  |  ${p.images.length} ảnh  |  ${p.available ? 'còn hàng' : 'đã bán'}  |  ${done[p.id] ? `đã đăng ${done[p.id].ngay}` : p.posted ? 'đã đăng bằng trang quản lý' : 'CHƯA ĐĂNG'}`);
  }
} else if (command === 'bai') {
  // Chỉ in lời bài để xem nhanh, không làm ảnh
  const path = (await paths()).find((x) => x.endsWith(id));
  if (!path) throw new Error('Không thấy máy này trên web.');
  const p = await readPhone(path);
  console.log(writePost(toProduct(p), p.url, { opening: option('mo') ?? (third === '--mo' ? rest[0] : undefined) }));
} else if (command === 'tao') {
  const path = (await paths()).find((x) => x.endsWith(id));
  if (!path || !third) throw new Error('Không thấy máy này trên web, hoặc thiếu thư mục ra.');
  const p = await readPhone(path);
  if (!p.available) throw new Error('Máy đã bán, không soạn bài.');
  const dir = resolve(third);
  mkdirSync(dir, { recursive: true });
  const post = writePost(toProduct(p), p.url, { opening: option('mo'), extra: (option('them') ?? '').split(';').map((x) => x.trim()).filter(Boolean) });
  writeFileSync(join(dir, 'bai-dang.txt'), post);
  const files = await makePhotos(p, dir, { order: option('anh')?.split(',').map(Number), shift: option('lech')?.split(','), corner: option('goc')?.split(',') });
  preview(post, files, dir);
  rmSync(join(dir, '_chrome'), { recursive: true, force: true });
  const lack = ['Dung lượng', 'Màu', 'Xuất xứ', 'Ngoại hình', 'Pin', 'Bảo hành'].filter((k) => !p.specs[k]);
  console.log(`${post}\n\n---\nẢnh: ${files.length} (máy có ${p.images.length})\nChưa có trên web: ${lack.join(', ') || 'đủ'}\nThư mục: ${dir}`);
} else if (command === 'da-dang') {
  const done = posted();
  done[id] = { ten: [third, ...rest].join(' '), ngay: new Date().toLocaleDateString('sv') };
  writeFileSync(POSTED, `${JSON.stringify(done, null, 2)}\n`);
  console.log('Đã ghi:', id, done[id]);
} else {
  console.log('Lệnh: danh-sach | tao | da-dang');
}
