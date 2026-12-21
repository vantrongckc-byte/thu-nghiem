// Trợ lý AI trả lời khách, chạy bằng Workers AI trong phần miễn phí mỗi ngày của Cloudflare.
// Không lưu nội dung trò chuyện. Phần AI được biết về cửa hàng nằm trong knowledge.js.
import { instructions } from './knowledge.js';
import { upgrade } from './organize.js';
import { pricesFor, read as readPrices } from './prices.js';
import { shop } from './shop.js';
import { lookUp } from './specs.js';
import { dayVN, visitorOf } from './stats.js';

const MAIN_MODEL = '@cf/google/gemma-4-26b-a4b-it';
const BACKUP_MODEL = '@cf/aisingapore/gemma-sea-lion-v4-27b-it';
const BACKUP_AFTER = 6000; // AI chính chưa trả lời sau chừng này mili giây thì hỏi thêm AI dự phòng
const GIVE_UP_AFTER = 25000;

const MAX_PER_VISITOR = 40; // số câu mỗi khách được hỏi trong một ngày
const MAX_PER_DAY = 350; // số câu của cả website trong một ngày, để không vượt phần miễn phí
const MAX_BODY = 20000;
const MAX_QUESTION = 500;
const KEEP_MESSAGES = 9; // AI chỉ cần nhớ vài câu gần nhất

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const fail = (status, error) => Response.json({ error }, { status });

function clean(messages) {
  if (!Array.isArray(messages)) return null;
  const list = messages.slice(-KEEP_MESSAGES).map((m) => ({
    role: m?.role === 'assistant' ? 'assistant' : 'user',
    content: typeof m?.content === 'string' ? m.content.trim().slice(0, m.role === 'assistant' ? 1200 : MAX_QUESTION) : '',
  })).filter((m) => m.content);
  while (list[0]?.role === 'assistant') list.shift();
  return list.at(-1)?.role === 'user' ? list : null;
}

async function ask(env, model, messages, maxTokens, temperature = 0.3) {
  const result = await env.AI.run(model, {
    messages,
    max_tokens: maxTokens,
    temperature,
    chat_template_kwargs: { enable_thinking: false },
  });
  const text = result.choices?.[0]?.message?.content ?? result.response;
  // Khung chat chỉ hiện chữ thường nên bỏ các ký hiệu định dạng
  const reply = typeof text === 'string' ? text.replace(/\*\*|^#+\s*/gm, '').trim() : '';
  if (!reply) throw new Error(`${model} trả về câu trống`);
  return reply;
}

// Hỏi AI chính, chậm quá thì hỏi thêm AI dự phòng và lấy câu tới trước
export async function answer(env, messages, maxTokens = 500, temperature = 0.3) {
  const main = ask(env, MAIN_MODEL, messages, maxTokens, temperature);
  const backup = Promise.race([wait(BACKUP_AFTER), main.catch(() => {})]).then((done) => {
    if (done) return done;
    return ask(env, BACKUP_MODEL, messages, maxTokens, temperature);
  });
  return Promise.race([
    Promise.any([main, backup]),
    wait(GIVE_UP_AFTER).then(() => { throw new Error('AI trả lời quá lâu'); }),
  ]);
}

export async function reply(request, env) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return fail(403, 'Yêu cầu không hợp lệ.');
  const body = await request.text();
  if (body.length > MAX_BODY) return fail(413, 'Tin nhắn quá dài, bạn viết ngắn lại giúp mình nhé.');
  let messages = null;
  try {
    messages = clean(JSON.parse(body).messages);
  } catch {}
  if (!messages) return fail(400, 'Bạn chưa nhập câu hỏi.');

  const db = shop(env);
  const day = dayVN();
  if (!await db.useChat(day, visitorOf(request, env, day, 'tro-ly'), MAX_PER_VISITOR, MAX_PER_DAY)) {
    return fail(429, 'Hôm nay trợ lý AI đã hết lượt trả lời. Bạn nhắn Zalo hoặc gọi 09 3330 9192 để được tư vấn nhé.');
  }
  try {
    const [products, specs, prices] = await Promise.all([db.list(), lookUp(env, messages), readPrices(env)]);
    const system = { role: 'system', content: [instructions(products.map(upgrade)), pricesFor(messages, prices), specs].filter(Boolean).join('\n\n') };
    return Response.json({ reply: await answer(env, [system, ...messages]) });
  } catch (error) {
    console.error(error);
    return fail(503, 'Trợ lý AI đang bận. Bạn thử lại sau ít phút, hoặc nhắn Zalo 09 3330 9192 nhé.');
  }
}
