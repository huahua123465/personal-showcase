import { DatabaseSync } from 'node:sqlite';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = fileURLToPath(new URL('../../', import.meta.url));
const seed = join(repository, 'portfolio-data');
export const runtimeRoot = process.env.PORTFOLIO_DATA_DIR || join(
  process.platform === 'darwin' ? join(homedir(), 'Library/Application Support') : (process.env.XDG_DATA_HOME || join(homedir(), '.local/share')),
  'personal-showcase');
export const uploadedImage = /^\/media\/([a-f0-9-]{36}\.webp)$/;
const seedImage = /^\/images\/works\/[a-z0-9-]+\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/;
export function imageFile(url) {
  const upload = uploadedImage.exec(url);
  if (upload) return join(runtimeRoot, 'uploads', upload[1]);
  if (seedImage.test(url)) return join(runtimeRoot, url);
}

export function openStore() {
  if (!isAbsolute(runtimeRoot)) throw new Error('PORTFOLIO_DATA_DIR 必须为绝对路径');
  mkdirSync(runtimeRoot, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(runtimeRoot, 'portfolio.sqlite3'));
  db.exec('PRAGMA busy_timeout=10000; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS works (slug TEXT PRIMARY KEY, record TEXT NOT NULL); CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
  function transaction(fn) {
    db.exec('BEGIN IMMEDIATE');
    try { const value = fn(); db.exec('COMMIT'); return value; }
    catch (err) { db.exec('ROLLBACK'); throw err; }
  }
  function put(work) {
    db.prepare('INSERT INTO works(slug,record) VALUES(?,?) ON CONFLICT(slug) DO UPDATE SET record=excluded.record').run(work.slug, JSON.stringify(work));
  }
  const getSetting = key => db.prepare('SELECT value FROM settings WHERE key=?').get(key)?.value;
  transaction(() => {
    if (getSetting('initialized')) return;
    const legacy = existsSync(join(runtimeRoot, 'catalog.json')) ? runtimeRoot : seed;
    const works = JSON.parse(readFileSync(join(legacy, 'catalog.json'), 'utf8'));
    for (const work of works) {
      for (const shot of work.screenshots) {
        const destination = imageFile(shot.imageUrl);
        if (!destination) throw new Error('无法迁移图片 ' + shot.imageUrl);
        if (existsSync(destination)) continue;
        const upload = uploadedImage.exec(shot.imageUrl);
        const source = upload ? join(legacy, 'uploads', upload[1]) : join(repository, 'frontend/public', shot.imageUrl);
        mkdirSync(dirname(destination), { recursive: true });
        copyFileSync(source, destination);
      }
      put(work);
    }
    db.prepare("INSERT INTO settings VALUES('initialized','1')").run();
  });
  const works = () => db.prepare('SELECT record FROM works ORDER BY rowid').all().map(row => JSON.parse(row.record));
  return { db, transaction, works, put, getSetting };
}
