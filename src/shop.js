// Kho dữ liệu của cửa hàng: danh sách sản phẩm và số lần đăng nhập sai.
// Chạy bằng Durable Object (SQLite) của Cloudflare, dữ liệu luôn mới nhất ở mọi nơi.
import { DurableObject } from 'cloudflare:workers';

const toProduct = (row) => ({ id: row.id, createdAt: row.created_at, ...JSON.parse(row.data) });

export class Shop extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, sold INTEGER NOT NULL, data TEXT NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS login_fails (ip TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL)');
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
}

// Cả website dùng chung một kho, đặt ở khu vực châu Á - Thái Bình Dương
export const shop = (env) => env.SHOP.get(env.SHOP.idFromName('happyphone'), { locationHint: 'apac' });
