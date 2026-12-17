// Kho dữ liệu của cửa hàng: danh sách sản phẩm, bảng giá sửa chữa, số lần đăng nhập sai, số lượt truy cập
// và số câu đã hỏi trợ lý AI trong ngày (không lưu nội dung).
// Chạy bằng Durable Object (SQLite) của Cloudflare, dữ liệu luôn mới nhất ở mọi nơi.
import { DurableObject } from 'cloudflare:workers';

const MAX_HITS = 300; // một người mỗi ngày chỉ được đếm tối đa chừng này lượt, để không ai làm sai số liệu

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
    this.sql.exec("CREATE TABLE IF NOT EXISTS posts (id TEXT PRIMARY KEY, busy INTEGER NOT NULL DEFAULT 0, at TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '')");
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
  }

  readSetting(key) {
    return this.sql.exec('SELECT value FROM settings WHERE key = ?', key).toArray()[0]?.value ?? null;
  }

  saveSetting(key, value) {
    this.sql.exec('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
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

  hit({ day, visitor, page, channel, product, device, source }) {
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
    if (channel) {
      add('click', channel);
      if (product && this.find(product)) add('product', product);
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
