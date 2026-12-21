// Kho dữ liệu của cửa hàng: danh sách sản phẩm, bảng giá sửa chữa, số lần đăng nhập sai, số lượt truy cập,
// số câu đã hỏi trợ lý AI trong ngày (không lưu nội dung), số điện thoại khách để lại, nhật ký bấm nút liên hệ
// và cảm xúc khách thả cho từng máy.
// Chạy bằng Durable Object (SQLite) của Cloudflare, dữ liệu luôn mới nhất ở mọi nơi.
import { DurableObject } from 'cloudflare:workers';

const MAX_HITS = 300; // một người mỗi ngày chỉ được đếm tối đa chừng này lượt, để không ai làm sai số liệu

const KEEP_DAYS = 90; // số khách để lại và nhật ký bấm nút chỉ giữ chừng này ngày
const MAX_CLICKS = 300; // nhật ký bấm nút chỉ giữ chừng này dòng mới nhất

const toProduct = (row) => ({ id: row.id, createdAt: row.created_at, ...JSON.parse(row.data) });

export class Shop extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, sold INTEGER NOT NULL, data TEXT NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS login_fails (ip TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS stats (day TEXT, kind TEXT, key TEXT, count INTEGER NOT NULL, PRIMARY KEY (day, kind, key)) WITHOUT ROWID');
    this.sql.exec('CREATE TABLE IF NOT EXISTS visitors (day TEXT, visitor TEXT, hits INTEGER NOT NULL, PRIMARY KEY (day, visitor)) WITHOUT ROWID');
    this.sql.exec('CREATE TABLE IF NOT EXISTS chats (day TEXT, visitor TEXT, count INTEGER NOT NULL, PRIMARY KEY (day, visitor)) WITHOUT ROWID');
    this.sql.exec('CREATE TABLE IF NOT EXISTS specs (name TEXT PRIMARY KEY, text TEXT NOT NULL, at INTEGER NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
    // Bài đăng fanpage của từng máy: `busy` là đang đăng tới lúc nào, `at` rỗng là chưa đăng
    // Khách để lại số để shop gọi lại. `visitor` là mã ẩn danh trong ngày, chỉ dùng để chặn gửi quá nhiều.
    this.sql.exec("CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, day TEXT NOT NULL, visitor TEXT NOT NULL, phone TEXT NOT NULL, need TEXT NOT NULL, link TEXT NOT NULL DEFAULT '', done INTEGER NOT NULL DEFAULT 0)");
    // Từng lượt bấm Zalo, Facebook, gọi điện: giờ bấm, kênh và khách đang xem gì. Không có thông tin người bấm.
    this.sql.exec('CREATE TABLE IF NOT EXISTS clicks (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, channel TEXT NOT NULL, page TEXT NOT NULL, what TEXT NOT NULL, product TEXT NOT NULL)');
    // Máy của chủ cửa hàng đã bật thông báo (src/push.js)
    this.sql.exec('CREATE TABLE IF NOT EXISTS push_devices (endpoint TEXT PRIMARY KEY, data TEXT NOT NULL, at TEXT NOT NULL)');
    // Cảm xúc khách thả cho từng máy. `reactor` là mã ngẫu nhiên trình duyệt của khách tự tạo, không phải thông tin cá nhân.
    this.sql.exec('CREATE TABLE IF NOT EXISTS reactions (product TEXT, reactor TEXT, kind TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (product, reactor)) WITHOUT ROWID');
    // Số lần bấm cảm xúc trong ngày của từng khách (mã ẩn danh trong ngày), chống bấm phá
    this.sql.exec('CREATE TABLE IF NOT EXISTS reaction_days (day TEXT, visitor TEXT, count INTEGER NOT NULL, PRIMARY KEY (day, visitor)) WITHOUT ROWID');
    // Vị trí điện thoại trong từng ảnh máy (src/focus.js): kích thước ảnh và tâm máy theo phần 0…1.
    // Bảng photo_focus cũ tính sai tâm máy ở ảnh dọc nên bỏ, dò lại vào bảng mới.
    this.sql.exec('DROP TABLE IF EXISTS photo_focus');
    this.sql.exec('CREATE TABLE IF NOT EXISTS photo_center (url TEXT PRIMARY KEY, w INTEGER NOT NULL, h INTEGER NOT NULL, x REAL NOT NULL, y REAL NOT NULL)');
    this.sql.exec("CREATE TABLE IF NOT EXISTS posts (id TEXT PRIMARY KEY, busy INTEGER NOT NULL DEFAULT 0, at TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '')");
    this.sql.exec("CREATE TABLE IF NOT EXISTS article_posts (slug TEXT PRIMARY KEY, busy INTEGER NOT NULL DEFAULT 0, at TEXT NOT NULL DEFAULT '', scheduled TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '')");
  }

  // Máy còn hàng lên trước, trong mỗi nhóm thì máy mới thêm lên trước
  list() {
    return this.sql.exec('SELECT * FROM products ORDER BY sold, created_at DESC').toArray().map(toProduct);
  }

  find(id) {
    const [row] = this.sql.exec('SELECT * FROM products WHERE id = ?', id).toArray();
    return row ? toProduct(row) : null;
  }

  save({ id, createdAt, ...data }) {
    this.sql.exec(
      'INSERT OR REPLACE INTO products (id, created_at, sold, data) VALUES (?, ?, ?, ?)',
      id, createdAt, data.sold ? 1 : 0, JSON.stringify(data),
    );
  }

  remove(id) {
    this.sql.exec('DELETE FROM products WHERE id = ?', id);
    this.sql.exec('DELETE FROM posts WHERE id = ?', id);
    this.sql.exec('DELETE FROM reactions WHERE product = ?', id);
  }

  focus() {
    return this.sql.exec('SELECT url, w, h, x, y FROM photo_center').toArray();
  }

  saveFocus(url, { w, h, x, y }) {
    this.sql.exec('INSERT OR REPLACE INTO photo_center (url, w, h, x, y) VALUES (?, ?, ?, ?, ?)', url, w, h, x, y);
  }

  removeFocus(urls) {
    for (const url of urls) this.sql.exec('DELETE FROM photo_center WHERE url = ?', url);
  }

  readSetting(key) {
    return this.sql.exec('SELECT value FROM settings WHERE key = ?', key).toArray()[0]?.value ?? null;
  }

  saveSetting(key, value) {
    this.sql.exec('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
  }

  // Lưu nếu chưa có, trả về giá trị đang lưu
  saveSettingOnce(key, value) {
    this.sql.exec('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)', key, value);
    return this.readSetting(key);
  }

  pushDevices() {
    return this.sql.exec('SELECT data FROM push_devices').toArray().map((row) => JSON.parse(row.data));
  }

  savePushDevice(subscription) {
    this.sql.exec('INSERT OR REPLACE INTO push_devices (endpoint, data, at) VALUES (?, ?, ?)', subscription.endpoint, JSON.stringify(subscription), new Date().toISOString());
    this.sql.exec('DELETE FROM push_devices WHERE endpoint NOT IN (SELECT endpoint FROM push_devices ORDER BY at DESC LIMIT 10)');
  }

  removePushDevice(endpoint) {
    this.sql.exec('DELETE FROM push_devices WHERE endpoint = ?', endpoint);
  }

  removeSetting(key) {
    this.sql.exec('DELETE FROM settings WHERE key = ?', key);
  }

  posts() {
    return this.sql.exec("SELECT id, at, url FROM posts WHERE at <> ''").toArray();
  }

  // Giữ chỗ trước khi đăng. Trả về false nếu máy đã đăng (trừ khi muốn đăng lại) hoặc đang đăng dở.
  startPosting(id, again, busyMs) {
    const [row] = this.sql.exec('SELECT busy, at FROM posts WHERE id = ?', id).toArray();
    if (row && (row.busy > Date.now() || (row.at && !again))) return false;
    this.sql.exec('INSERT INTO posts (id, busy) VALUES (?1, ?2) ON CONFLICT (id) DO UPDATE SET busy = ?2', id, Date.now() + busyMs);
    return true;
  }

  stopPosting(id) {
    this.sql.exec('UPDATE posts SET busy = 0 WHERE id = ?', id);
  }

  markPosted(id, { at, url }) {
    this.sql.exec('INSERT OR REPLACE INTO posts (id, busy, at, url) VALUES (?, 0, ?, ?)', id, at, url);
  }

  articlePosts() {
    return this.sql.exec("SELECT slug, at, scheduled, url FROM article_posts WHERE at <> ''").toArray();
  }

  startPostingArticle(slug, again, busyMs) {
    const [row] = this.sql.exec('SELECT busy, at FROM article_posts WHERE slug = ?', slug).toArray();
    if (row && (row.busy > Date.now() || (row.at && !again))) return false;
    this.sql.exec('INSERT INTO article_posts (slug, busy) VALUES (?1, ?2) ON CONFLICT (slug) DO UPDATE SET busy = ?2', slug, Date.now() + busyMs);
    return true;
  }

  stopPostingArticle(slug) {
    this.sql.exec('UPDATE article_posts SET busy = 0 WHERE slug = ?', slug);
  }

  markArticlePosted(slug, { at, scheduled = '', url = '' }) {
    this.sql.exec('INSERT OR REPLACE INTO article_posts (slug, busy, at, scheduled, url) VALUES (?, 0, ?, ?, ?)', slug, at, scheduled, url);
  }

  countFails(ip) {
    this.sql.exec('DELETE FROM login_fails WHERE until < ?', Date.now());
    return this.sql.exec('SELECT count FROM login_fails WHERE ip = ?', ip).toArray()[0]?.count ?? 0;
  }

  addFail(ip, lockMs) {
    this.sql.exec(
      'INSERT INTO login_fails (ip, count, until) VALUES (?1, 1, ?2) ON CONFLICT (ip) DO UPDATE SET count = count + 1, until = ?2',
      ip, Date.now() + lockMs,
    );
  }

  clearFails(ip) {
    this.sql.exec('DELETE FROM login_fails WHERE ip = ?', ip);
  }

  hit({ day, visitor, page, pview = '', aview = '', channel, product, device, source, where = '', what = '' }) {
    const add = (kind, key) => this.sql.exec(
      'INSERT INTO stats (day, kind, key, count) VALUES (?, ?, ?, 1) ON CONFLICT (day, kind, key) DO UPDATE SET count = count + 1',
      day, kind, key,
    );
    const [seen] = this.sql.exec('SELECT hits FROM visitors WHERE day = ? AND visitor = ?', day, visitor).toArray();
    if (seen?.hits >= MAX_HITS) return;
    if (seen) {
      this.sql.exec('UPDATE visitors SET hits = hits + 1 WHERE day = ? AND visitor = ?', day, visitor);
    } else {
      this.sql.exec('DELETE FROM visitors WHERE day < ?', day);
      this.sql.exec('INSERT INTO visitors (day, visitor, hits) VALUES (?, ?, 1)', day, visitor);
      add('visitor', 'all');
      add('device', device);
      add('source', source);
    }
    if (page) add('page', page);
    if (pview && this.find(pview)) add('pview', pview);
    if (aview) add('aview', aview);
    if (channel) {
      add('click', channel);
      const known = product && this.find(product) ? product : '';
      if (known) add('product', known);
      this.sql.exec('INSERT INTO clicks (at, channel, page, what, product) VALUES (?, ?, ?, ?, ?)', new Date().toISOString(), channel, where, what, known);
      this.sql.exec('DELETE FROM clicks WHERE id <= (SELECT id FROM clicks ORDER BY id DESC LIMIT 1 OFFSET ?) OR at < ?', MAX_CLICKS, this.#oldest());
    }
  }

  // Ghi nhận một câu hỏi cho trợ lý AI. Trả về false nếu khách này hoặc cả website đã hết lượt trong ngày.
  useChat(day, visitor, maxVisitor, maxTotal) {
    this.sql.exec('DELETE FROM chats WHERE day < ?', day);
    const { total } = this.sql.exec('SELECT COALESCE(SUM(count), 0) AS total FROM chats').one();
    const mine = this.sql.exec('SELECT count FROM chats WHERE day = ? AND visitor = ?', day, visitor).toArray()[0]?.count ?? 0;
    if (mine >= maxVisitor || total >= maxTotal) return false;
    this.sql.exec(
      'INSERT INTO chats (day, visitor, count) VALUES (?, ?, 1) ON CONFLICT (day, visitor) DO UPDATE SET count = count + 1',
      day, visitor,
    );
    return true;
  }

  #oldest() {
    return new Date(Date.now() - KEEP_DAYS * 86400e3).toISOString();
  }

  // Lưu số khách để lại: 'new' là số mới, 'same' là khách gửi lại y hệt, false là đã gửi quá nhiều trong ngày.
  addLead({ day, visitor, phone, need, link }, maxVisitor, maxTotal) {
    this.sql.exec('DELETE FROM leads WHERE at < ?', this.#oldest());
    const count = (where, ...values) => this.sql.exec(`SELECT COUNT(*) AS n FROM leads WHERE ${where}`, ...values).one().n;
    if (count('day = ? AND visitor = ?', day, visitor) >= maxVisitor || count('day = ?', day) >= maxTotal) return false;
    // Khách bấm gửi lại cùng số, cùng nhu cầu mà shop chưa gọi: không thêm dòng trùng
    if (count('day = ? AND phone = ? AND need = ? AND done = 0', day, phone, need)) return 'same';
    this.sql.exec('INSERT INTO leads (at, day, visitor, phone, need, link) VALUES (?, ?, ?, ?, ?, ?)', new Date().toISOString(), day, visitor, phone, need, link);
    return 'new';
  }

  leads() {
    return this.sql.exec('SELECT id, at, phone, need, link, done FROM leads ORDER BY id DESC LIMIT 200').toArray()
      .map((row) => ({ ...row, done: Boolean(row.done) }));
  }

  markLead(id, done) {
    return this.sql.exec('UPDATE leads SET done = ? WHERE id = ?', done ? 1 : 0, id).rowsWritten > 0;
  }

  clicks() {
    return this.sql.exec('SELECT at, channel, page, what, product FROM clicks ORDER BY id DESC LIMIT 100').toArray();
  }

  // Thả, đổi hoặc bỏ (kind rỗng) cảm xúc cho một máy. Trả về số cảm xúc mới của máy đó,
  // null nếu không có máy này, false nếu khách này hoặc cả website đã bấm quá nhiều trong ngày.
  react({ day, visitor, product, reactor, kind }, maxVisitor, maxTotal) {
    if (!this.find(product)) return null;
    this.sql.exec('DELETE FROM reaction_days WHERE day < ?', day);
    const { total } = this.sql.exec('SELECT COALESCE(SUM(count), 0) AS total FROM reaction_days').one();
    const mine = this.sql.exec('SELECT count FROM reaction_days WHERE day = ? AND visitor = ?', day, visitor).toArray()[0]?.count ?? 0;
    if (mine >= maxVisitor || total >= maxTotal) return false;
    this.sql.exec(
      'INSERT INTO reaction_days (day, visitor, count) VALUES (?, ?, 1) ON CONFLICT (day, visitor) DO UPDATE SET count = count + 1',
      day, visitor,
    );
    if (kind) {
      this.sql.exec('INSERT OR REPLACE INTO reactions (product, reactor, kind, at) VALUES (?, ?, ?, ?)', product, reactor, kind, new Date().toISOString());
    } else {
      this.sql.exec('DELETE FROM reactions WHERE product = ? AND reactor = ?', product, reactor);
    }
    return Object.fromEntries(this.sql.exec('SELECT kind, COUNT(*) AS n FROM reactions WHERE product = ? GROUP BY kind', product).toArray().map((r) => [r.kind, r.n]));
  }

  // Số cảm xúc của mọi máy: [{ product, kind, n }]
  reactions() {
    return this.sql.exec('SELECT product, kind, COUNT(*) AS n FROM reactions GROUP BY product, kind').toArray();
  }

  readSpecs(name) {
    return this.sql.exec('SELECT text, at FROM specs WHERE name = ?', name).toArray()[0] ?? null;
  }

  saveSpecs(name, text) {
    this.sql.exec('INSERT OR REPLACE INTO specs (name, text, at) VALUES (?, ?, ?)', name, text, Date.now());
    this.sql.exec('DELETE FROM specs WHERE name NOT IN (SELECT name FROM specs ORDER BY at DESC LIMIT 500)');
  }

  // Tổng lượt xem website từ ngày bắt đầu đếm
  views() {
    return this.sql.exec("SELECT COALESCE(SUM(count), 0) AS total FROM stats WHERE kind = 'page'").one().total;
  }

  totals(since) {
    return this.sql.exec('SELECT kind, key, SUM(count) AS total FROM stats WHERE day >= ? GROUP BY kind, key', since).toArray();
  }
}

// Cả website dùng chung một kho, đặt ở khu vực châu Á - Thái Bình Dương
export const shop = (env) => env.SHOP.get(env.SHOP.idFromName('happyphone'), { locationHint: 'apac' });
