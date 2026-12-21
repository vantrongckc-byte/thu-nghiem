// Đăng bài lên fanpage Happy Phone bằng kết nối chính thức của Facebook (Pages API).
// Bài và ảnh gắn logo được soạn sẵn trên trang quản lý (public/fanpage.js), ở đây chỉ gửi sang Facebook.
import { answer } from './chat.js';
import { shop } from './shop.js';
import { InvalidProduct } from './store.js';

const API = 'https://graph.facebook.com/v27.0';
const PAGE = '425295884724417'; // fanpage Happy Phone
const HAM_TAN = '105854549454082'; // địa điểm Hàm Tân trên Facebook, để check in
const HAPPY = { og_action_type_id: '383634835006146', og_object_id: '528297480516636' }; // "đang cảm thấy hạnh phúc"
const TOKEN = 'fanpage-token';
const MAX_PHOTOS = 4;
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const BUSY_MS = 2 * 60 * 1000;

const today = () => new Date().toISOString();

class FacebookError extends Error {
  constructor({ code, message }) {
    super(message);
    this.code = code;
  }
}

// Gọi Facebook. Mã kết nối chỉ gửi trong phần đầu của yêu cầu, không nằm trên đường dẫn.
async function call(env, token, path, body) {
  const res = await fetch(`${env.FACEBOOK_API ?? API}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}` },
    body,
    signal: AbortSignal.timeout(40_000),
  });
  const data = await res.json();
  if (data.error) throw new FacebookError(data.error);
  return data;
}

async function explain(env, error) {
  if (!(error instanceof FacebookError)) {
    console.error(error);
    return new InvalidProduct('Không liên lạc được với Facebook. Bạn thử lại sau ít phút.');
  }
  console.error(`Facebook báo lỗi ${error.code}: ${error.message}`);
  if (error.code === 190) {
    await shop(env).removeSetting(TOKEN);
    return new InvalidProduct('Facebook đã ngắt kết nối (thường do bạn đổi mật khẩu). Bạn bấm “Nối Facebook” để nối lại nhé.');
  }
  if (error.code === 10 || (error.code >= 200 && error.code < 300)) return new InvalidProduct('Kết nối này chưa có quyền đăng bài. Bạn nối lại và nhớ chọn đủ 3 quyền.');
  if (error.code === 368) return new InvalidProduct('Facebook đang tạm chặn đăng bài. Bạn chờ một thời gian rồi thử lại.');
  if ([4, 17, 32, 613].includes(error.code)) return new InvalidProduct('Đăng nhiều quá nên Facebook yêu cầu chờ. Bạn thử lại sau khoảng 1 giờ.');
  return new InvalidProduct(`Facebook báo lỗi: ${error.message}`);
}

export async function status(env) {
  return { connected: Boolean(await shop(env).readSetting(TOKEN)) };
}

// Nhận mã người dùng đã gia hạn, đổi thành mã của riêng fanpage. Mã này không có ngày hết hạn.
export async function connect(env, input) {
  const userToken = typeof input.token === 'string' ? input.token.trim() : '';
  if (!/^[A-Za-z0-9_-]{40,600}$/.test(userToken)) throw new InvalidProduct('Mã chưa đúng. Bạn chép lại toàn bộ mã nhé.');
  let page;
  let info;
  try {
    page = await call(env, userToken, `${PAGE}?fields=name,access_token`);
    if (page.access_token) info = (await call(env, userToken, `debug_token?input_token=${encodeURIComponent(page.access_token)}`)).data;
  } catch (error) {
    if (error.code === 190) throw new InvalidProduct('Facebook không nhận mã này, có thể mã đã hết hạn. Bạn tạo mã mới nhé.');
    throw await explain(env, error);
  }
  if (!info) throw new InvalidProduct('Mã này chưa được chọn fanpage Happy Phone. Bạn tạo lại mã và nhớ chọn fanpage.');
  if (!info.scopes?.includes('pages_manage_posts')) throw new InvalidProduct('Mã này thiếu quyền đăng bài (pages_manage_posts). Bạn tạo lại mã và thêm quyền này.');
  if (info.expires_at) throw new InvalidProduct('Mã này chỉ dùng được vài giờ. Bạn làm bước gia hạn (Extend Access Token) rồi dán mã mới.');
  await shop(env).saveSetting(TOKEN, page.access_token);
  return { connected: true };
}

async function pageToken(env) {
  const token = await shop(env).readSetting(TOKEN);
  if (!token) throw new InvalidProduct('Website chưa được nối với Facebook.');
  return token;
}

// Gửi trước từng ảnh, ảnh chưa hiện ra cho tới khi đăng bài. Không đăng thì Facebook tự xoá sau 24 giờ.
export async function uploadPhoto(env, request) {
  const token = await pageToken(env);
  const buffer = await request.arrayBuffer();
  const [a, b] = new Uint8Array(buffer, 0, Math.min(2, buffer.byteLength));
  if (a !== 0xff || b !== 0xd8 || buffer.byteLength > MAX_PHOTO_BYTES) throw new InvalidProduct('Ảnh gửi lên không hợp lệ.');
  const form = new FormData();
  form.set('source', new Blob([buffer], { type: 'image/jpeg' }), 'anh.jpg');
  form.set('published', 'false');
  try {
    return { id: (await call(env, token, `${PAGE}/photos`, form)).id };
  } catch (error) {
    throw await explain(env, error);
  }
}

async function send(env, token, message, photos, extras) {
  const form = new FormData();
  form.set('message', message);
  photos.forEach((id, i) => form.set(`attached_media[${i}]`, JSON.stringify({ media_fbid: id })));
  for (const [key, value] of Object.entries(extras)) form.set(key, value);
  return call(env, token, `${PAGE}/feed`, form);
}

// Kiểm tra giờ hẹn đăng: Facebook Pages API yêu cầu từ 15 phút tới 30 ngày tính từ hiện tại
function parseSchedule(value) {
  if (!value) return null;
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) throw new InvalidProduct('Giờ hẹn đăng không hợp lệ.');
  const now = Date.now();
  if (ms < now + 15 * 60 * 1000) throw new InvalidProduct('Facebook yêu cầu hẹn đăng cách hiện tại ít nhất 15 phút.');
  if (ms > now + 30 * 24 * 60 * 60 * 1000) throw new InvalidProduct('Chỉ hẹn đăng trước tối đa 30 ngày.');
  return { unix: Math.floor(ms / 1000), iso: new Date(ms).toISOString() };
}

// Facebook không nhận địa điểm hoặc cảm xúc thì vẫn đăng, chỉ thiếu phần đó
async function sendWithExtras(env, token, message, photos, scheduleUnix = null) {
  const base = scheduleUnix ? { published: 'false', scheduled_publish_time: String(scheduleUnix) } : {};
  const tries = [[true, true], [true, false], [false, true], [false, false]];
  for (const [checkin, feeling] of tries) {
    try {
      const post = await send(env, token, message, photos, { ...base, ...(checkin && { place: HAM_TAN }), ...(feeling && HAPPY) });
      return { post, checkin, feeling };
    } catch (error) {
      if (error.code !== 100 || (!checkin && !feeling)) throw error;
    }
  }
}

export async function publish(env, product, input) {
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  const photos = Array.isArray(input.photos) ? input.photos : [];
  if (!message || message.length > 5000) throw new InvalidProduct('Nội dung bài đang trống hoặc quá dài.');
  if (photos.length > MAX_PHOTOS || !photos.every((id) => /^\d{5,30}$/.test(id))) throw new InvalidProduct('Ảnh của bài không hợp lệ.');
  if (product.sold) throw new InvalidProduct('Máy này đã bán nên không đăng bài nữa.');
  const schedule = parseSchedule(input.scheduleAt);
  const token = await pageToken(env);
  const db = shop(env);
  // Không để bấm hai lần hoặc mở hai máy mà lên hai bài giống nhau
  if (!await db.startPosting(product.id, input.again === true, BUSY_MS)) {
    throw new InvalidProduct('Máy này đã đăng hoặc đang được đăng. Bạn mở fanpage xem trước nhé.');
  }

  let sent;
  try {
    sent = await sendWithExtras(env, token, message, photos, schedule?.unix ?? null);
  } catch (error) {
    if (error instanceof FacebookError) {
      await db.stopPosting(product.id);
      throw await explain(env, error);
    }
    console.error(error);
    throw new InvalidProduct('Mạng bị ngắt giữa chừng nên chưa rõ bài đã lên chưa. Bạn mở fanpage xem trước, chưa thấy bài thì chờ 2 phút rồi đăng lại.');
  }
  const posted = { at: today(), scheduled: schedule?.iso ?? '', url: `https://www.facebook.com/${sent.post.id}` };
  await db.markPosted(product.id, posted);
  return { ...posted, checkin: sent.checkin, feeling: sent.feeling };
}

// Máy đã được đăng bằng cách khác: chỉ ghi nhớ, không đăng gì
export async function markPosted(env, product) {
  const posted = { at: today(), url: '' };
  await shop(env).markPosted(product.id, posted);
  return posted;
}

// Đăng ngay hoặc hẹn lịch bài Chia sẻ kiến thức lên fanpage
export async function publishArticle(env, slug, input) {
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  const photos = Array.isArray(input.photos) ? input.photos : [];
  if (!message || message.length > 5000) throw new InvalidProduct('Nội dung bài đang trống hoặc quá dài.');
  if (photos.length > MAX_PHOTOS || !photos.every((id) => /^\d{5,30}$/.test(id))) throw new InvalidProduct('Ảnh của bài không hợp lệ.');
  const schedule = parseSchedule(input.scheduleAt);
  const token = await pageToken(env);
  const db = shop(env);
  if (!await db.startPostingArticle(slug, input.again === true, BUSY_MS)) {
    throw new InvalidProduct('Bài này đã đăng/hẹn lịch hoặc đang xử lý. Bạn bấm lại nếu muốn đăng thêm nhé.');
  }

  let sent;
  try {
    sent = await sendWithExtras(env, token, message, photos, schedule?.unix ?? null);
  } catch (error) {
    if (error instanceof FacebookError) {
      await db.stopPostingArticle(slug);
      throw await explain(env, error);
    }
    console.error(error);
    throw new InvalidProduct('Mạng bị ngắt giữa chừng nên chưa rõ bài đã lên lịch chưa. Bạn kiểm tra trong Meta Business Suite trước khi gửi lại nhé.');
  }
  const posted = { at: today(), scheduled: schedule?.iso ?? '', url: schedule ? '' : `https://www.facebook.com/${sent.post.id}` };
  await db.markArticlePosted(slug, posted);
  return { ...posted, checkin: sent.checkin, feeling: sent.feeling };
}

export async function markArticlePosted(env, slug) {
  const posted = { at: today(), scheduled: '', url: '' };
  await shop(env).markArticlePosted(slug, posted);
  return posted;
}

const HAS_OLD_HOST = /happyphone\.hamtan\.workers\.dev/i;
const OLD_HOST_ALL = /happyphone\.hamtan\.workers\.dev/gi;
const NEW_HOST = 'happyphonehamtan.com';

async function listOldLinkPosts(env, token) {
  // Dùng /{PAGE}/posts (chỉ bài của fanpage, đủ quyền pages_read_engagement);
  // tránh /{PAGE}/feed vì Meta đòi thêm quyền pages_read_user_content cho bài của khách.
  const [published, scheduled] = await Promise.all([
    call(env, token, `${PAGE}/posts?fields=id,message,created_time,permalink_url&limit=50`),
    call(env, token, `${PAGE}/scheduled_posts?fields=id,message,scheduled_publish_time,permalink_url&limit=25`).catch(() => ({ data: [] })),
  ]);
  const all = [
    ...(published.data ?? []).map((p) => ({ ...p, isScheduled: false })),
    ...(scheduled.data ?? []).map((p) => ({ ...p, isScheduled: true })),
  ];
  return all.filter((p) => typeof p.message === 'string' && HAS_OLD_HOST.test(p.message));
}

export async function findOldLinkPosts(env) {
  const token = await pageToken(env);
  try {
    const items = await listOldLinkPosts(env, token);
    return {
      count: items.length,
      posts: items.map((p) => ({
        id: p.id,
        title: p.message.split('\n').find((l) => l.trim())?.slice(0, 90) ?? p.id,
        createdAt: p.created_time ?? (p.scheduled_publish_time ? new Date(p.scheduled_publish_time * 1000).toISOString() : ''),
        isScheduled: p.isScheduled,
        url: p.permalink_url ?? `https://www.facebook.com/${p.id}`,
      })),
    };
  } catch (error) {
    throw await explain(env, error);
  }
}

// Đổi toàn bộ link happyphone.hamtan.workers.dev sang happyphonehamtan.com trên các bài fanpage qua Pages API.
// Bài do app đăng sẽ tự sửa ngay; bài do chủ shop đăng tay trực tiếp trên Facebook nếu bị Meta chặn sửa qua API sẽ trả kèm nội dung mới để sửa tay trong 5 giây.
export async function migrateOldLinkPosts(env) {
  const token = await pageToken(env);
  let items;
  try {
    items = await listOldLinkPosts(env, token);
  } catch (error) {
    if (error instanceof FacebookError) {
      throw new InvalidProduct(`Facebook từ chối đọc danh sách bài (mã ${error.code}): ${error.message}`);
    }
    throw await explain(env, error);
  }
  const updated = [];
  const manual = [];
  for (const p of items) {
    const newMessage = p.message.replace(OLD_HOST_ALL, NEW_HOST);
    const title = p.message.split('\n').find((l) => l.trim())?.slice(0, 90) ?? p.id;
    const url = p.permalink_url ?? `https://www.facebook.com/${p.id}`;
    const form = new FormData();
    form.set('message', newMessage);
    try {
      await call(env, token, p.id, form);
      updated.push({ id: p.id, title, isScheduled: p.isScheduled, url });
    } catch (error) {
      manual.push({
        id: p.id,
        title,
        isScheduled: p.isScheduled,
        url,
        newMessage,
        reason: error instanceof FacebookError ? error.message : 'Không sửa tự động được bài này.',
      });
    }
  }
  return { total: items.length, updated, manual };
}

/* ---------- AI soạn bài bán máy ngẫu nhiên, tự nhiên cho fanpage ---------- */

const DRAFT_ANGLES = [
  {
    id: 'tho-test',
    label: 'Chủ tiệm vừa test máy',
    guide: 'Mở bài như chính bạn vừa tự tay kiểm tra xong chiếc máy trên bàn làm việc, chia sẻ ngắn gọn điều bạn đánh giá cao nhất ở cây máy này rồi báo tình trạng thật và giá.',
  },
  {
    id: 'nhu-cau',
    label: 'Đánh trúng nhu cầu thực tế',
    guide: 'Mở đầu bằng một câu hỏi trúng nhu cầu đời thường của khách (chụp ảnh gia đình, pin trâu đi làm, màn to xem video, hoặc máy gọn nhẹ), rồi chia sẻ vì sao bạn chọn nhập cây máy này cho khách.',
  },
  {
    id: 'gon-sac',
    label: 'Ngắn gọn — đọc 3 giây chốt ý',
    guide: 'Viết súc tích, rõ ràng, thẳng thắn đúng chất chủ tiệm: dòng đầu nêu bật tên máy + điểm đắt giá + giá bán, dưới gạch 3–4 ý chính và mời khách ghé tiệm hoặc nhắn Zalo trực tiếp cho bạn.',
  },
  {
    id: 'tiet-kiem',
    label: 'Góc nhìn mua thông minh',
    guide: 'Chia sẻ chân thành giá trị khách nhận được so với số tiền bỏ ra (có đủ phụ kiện tặng kèm, bạn tự bao test 7 ngày hoàn tiền và bảo hành rõ ràng tại tiệm) để khách yên tâm xuống tiền.',
  },
  {
    id: 'ham-tan',
    label: 'Gần gũi địa phương Hàm Tân',
    guide: 'Giọng thân tình với bà con Hàm Tân và khu vực lân cận: mời ghé tiệm của bạn cầm máy test thoải mái, không mua cũng không sao, khách ở xa thì bạn quay video cận máy gửi Zalo.',
  },
];

export async function draftProductPost(env, product, link, prevStyle = '') {
  const pool = DRAFT_ANGLES.filter((a) => a.id !== prevStyle);
  const picked = pool[Math.floor(Math.random() * pool.length)] ?? DRAFT_ANGLES[0];
  const priceText = product.price === null ? 'Liên hệ (nhắn Zalo em Trọng báo giá)' : `${product.price.toLocaleString('vi-VN')}đ`;
  const facts = [
    `Tên máy: ${product.name}`,
    product.storage && `Dung lượng: ${product.storage}`,
    product.color && `Màu sắc: ${product.color}`,
    product.origin && `Xuất xứ: ${product.origin}`,
    product.condition && `Ngoại hình: ${product.condition}`,
    product.battery !== null && `Pin: ${product.battery}%${product.cycles !== null ? ` (đã sạc ${product.cycles} lần)` : ''}`,
    `Giá bán: ${priceText}`,
    product.warranty && `Bảo hành: ${product.warranty}`,
    product.features && `Tình trạng / điểm nổi bật:\n${product.features}`,
    product.included && `Tặng kèm:\n${product.included}`,
    product.delivery && `Giao nhận thêm:\n${product.delivery}`,
    product.description && `Ghi chú thêm:\n${product.description}`,
    `Đường dẫn xem ảnh thật & thông số: ${link}`,
  ].filter(Boolean).join('\n');

  const system = `Bạn nhập vai chính chủ tiệm điện thoại Happyphone — tên Trọng, chủ tiệm tại thôn Nghĩa Tân, xã Hàm Tân, tỉnh Lâm Đồng (7 năm làm nghề iPhone, mở cửa 8h00 – 20h00, SĐT/Zalo: 09 3330 9192). Bạn đang tự tay viết bài đăng lên fanpage của chính mình.
Phong cách lần này: ${picked.label}. ${picked.guide}

Quy tắc bắt buộc về giọng văn và xưng hô:
- Đứng ở vị trí CHÍNH CHỦ TIỆM tự nói chuyện trực tiếp với khách: luôn xưng "em" hoặc "em Trọng", gọi khách là "anh chị", "cả nhà" hoặc "mọi người".
- TUYỆT ĐỐI KHÔNG viết kiểu người khác kể lại ở ngôi thứ ba: CẤM dùng "anh Trọng", "tiệm của anh Trọng", "chủ shop", "nhắn cho shop", "liên hệ anh Trọng". Thay bằng "em", "em Trọng", "tiệm em", "em tự tay kiểm tra", "nhắn Zalo em Trọng 09 3330 9192".
- Giọng văn điềm đạm, chân thật, gần gũi của chính chủ tiệm làm nghề lâu năm (không sáo rỗng, không phô trương, không quá lố).
- Chỉ viết bài đăng Facebook hoàn chỉnh (120 đến 190 chữ), KHÔNG giải thích, KHÔNG tiêu đề "Bài viết:", KHÔNG dùng dấu ** hay ##.
- Tuyệt đối trung thực: CHỈ dùng đúng số liệu, tình trạng và giá có trong dữ liệu sản phẩm. KHÔNG tự bịa máy "nguyên bản/zin", không bịa phần trăm pin, chip hay khuyến mãi không có trong dữ liệu.
- Nếu sản phẩm có ghi lỗi, trầy xước hay đã thay linh kiện thì PHẢI nhắc rõ ràng, thẳng thắn.
- Dùng vừa phải 3–6 emoji cho thoáng mắt, chia đoạn ngắn dễ đọc trên điện thoại.
- Nhất định phải chèn nguyên vẹn đường dẫn sản phẩm (${link}), giá bán, Zalo 09 3330 9192, giờ mở cửa 8h00 – 20h00 và một câu chốt tự nhiên gợi khách bình luận hoặc nhắn Zalo.
- Cuối bài thêm 4–5 hashtag ngắn gọn không dấu (luôn có #Happyphone #HamTan #LamDong và tên dòng máy).`;

  let text;
  try {
    text = await answer(env, [
      { role: 'system', content: system },
      { role: 'user', content: `Hãy nhập vai em Trọng (chủ tiệm Happyphone) tự tay viết 1 bài đăng bán chiếc máy này thật cuốn hút, khác lạ và tự nhiên:\n\n${facts}` },
    ], 700, 0.85);
  } catch (error) {
    console.error('AI soạn bài fanpage lỗi:', error);
    throw new InvalidProduct('AI đang bận chút, bạn bấm "Đổi kiểu khác" hoặc thử lại sau vài giây nhé.');
  }

  // Chắc chắn không bao giờ bị trượt sang ngôi thứ ba ("anh Trọng")
  text = text.replace(/\banh\s+Trọng\b/gi, 'em Trọng');
  // Bảo đảm luôn có đủ link web và SĐT Zalo trong bài
  if (!text.includes(link)) text += `\n\n👉 Xem ảnh thật & chi tiết máy: ${link}`;
  if (!/09\s*3330\s*9192/.test(text)) text += '\n💬 Nhắn Zalo em Trọng 09 3330 9192 để em quay thêm video máy gửi anh chị xem nhé!';
  return { text: text.trim(), style: picked.id, styleLabel: picked.label };
}
