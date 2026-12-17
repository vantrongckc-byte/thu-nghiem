// Đăng bài lên fanpage Happy Phone bằng kết nối chính thức của Facebook (Pages API).
// Bài và ảnh gắn logo được soạn sẵn trên trang quản lý (public/fanpage.js), ở đây chỉ gửi sang Facebook.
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
const FOLLOWERS = 'fanpage-followers';
const REFRESH_MS = 6 * 60 * 60 * 1000;
export const LAST_SEEN = 901; // số người theo dõi xem trên fanpage ngày 17/12/2026, dùng khi chưa hỏi được Facebook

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

// Số người theo dõi fanpage. Trả lời ngay bằng số đã lưu, cứ vài giờ thì hỏi lại Facebook sau khi trang đã gửi cho khách.
export async function followers(env, later) {
  const db = shop(env);
  const saved = JSON.parse(await db.readSetting(FOLLOWERS) ?? 'null') ?? { count: LAST_SEEN, at: 0 };
  if (Date.now() - saved.at > REFRESH_MS) {
    later((async () => {
      const save = (count) => db.saveSetting(FOLLOWERS, JSON.stringify({ count, at: Date.now() }));
      await save(saved.count); // ghi giờ trước để các khách vào cùng lúc không hỏi Facebook nhiều lần
      const token = await db.readSetting(TOKEN);
      if (!token) return;
      const { followers_count: count } = await call(env, token, `${PAGE}?fields=followers_count`);
      if (Number.isInteger(count) && count > 0) await save(count);
    })().catch((error) => console.error('Chưa lấy được số người theo dõi:', error.message)));
  }
  return saved.count;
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

// Facebook không nhận địa điểm hoặc cảm xúc thì vẫn đăng, chỉ thiếu phần đó
async function sendWithExtras(env, token, message, photos) {
  const tries = [[true, true], [true, false], [false, true], [false, false]];
  for (const [checkin, feeling] of tries) {
    try {
      const post = await send(env, token, message, photos, { ...(checkin && { place: HAM_TAN }), ...(feeling && HAPPY) });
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
  const token = await pageToken(env);
  const db = shop(env);
  // Không để bấm hai lần hoặc mở hai máy mà lên hai bài giống nhau
  if (!await db.startPosting(product.id, input.again === true, BUSY_MS)) {
    throw new InvalidProduct('Máy này đã đăng hoặc đang được đăng. Bạn mở fanpage xem trước nhé.');
  }

  let sent;
  try {
    sent = await sendWithExtras(env, token, message, photos);
  } catch (error) {
    if (error instanceof FacebookError) {
      await db.stopPosting(product.id);
      throw await explain(env, error);
    }
    console.error(error);
    throw new InvalidProduct('Mạng bị ngắt giữa chừng nên chưa rõ bài đã lên chưa. Bạn mở fanpage xem trước, chưa thấy bài thì chờ 2 phút rồi đăng lại.');
  }
  const posted = { at: today(), url: `https://www.facebook.com/${sent.post.id}` };
  await db.markPosted(product.id, posted);
  return { ...posted, checkin: sent.checkin, feeling: sent.feeling };
}

// Máy đã được đăng bằng cách khác: chỉ ghi nhớ, không đăng gì
export async function markPosted(env, product) {
  const posted = { at: today(), url: '' };
  await shop(env).markPosted(product.id, posted);
  return posted;
}
