// Kiểm tra nhanh: máy nào trên web (còn hàng hoặc đã bán) thuộc dòng chưa có trang tìm hiểu (src/guides.js).
// In "DU" nếu dòng máy nào cũng có trang, ngược lại in tên từng máy còn thiếu, mỗi dòng một máy.
import { execFileSync } from 'node:child_process';
import { guideFor } from '../../../src/guides.js';

const out = execFileSync(process.execPath, [new URL('./lam-bai.mjs', import.meta.url).pathname, 'danh-sach'], { encoding: 'utf8' });
const names = out.split('\n').map((line) => line.split('|')[0].replace(/^\S+\s+/, '').trim()).filter(Boolean);
const missing = [...new Set(names.filter((name) => !guideFor(name)))];
console.log(missing.length ? missing.join('\n') : 'DU');
