import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { runtimeRoot } from './storage.mjs';

const derive = promisify(scrypt);
const lifetime = 8 * 60 * 60;
export function fail(message, status = 400) { throw Object.assign(new Error(message), { status }); }

export function administrator(store, origin) {
  const secure = new URL(origin).protocol === 'https:';
  const cookieName = secure ? '__Host-portfolio_session' : 'portfolio_session_' + (new URL(origin).port || '80');
  const attrs = '; Path=/; HttpOnly; SameSite=Strict' + (secure ? '; Secure' : '');
  const sessions = new Map();
  const attempts = new Map();
  const keyFile = join(runtimeRoot, 'setup-key');
  if (secure && !store.getSetting('administrator') && !existsSync(keyFile)) {
    writeFileSync(keyFile, randomBytes(24).toString('base64url'), { flag: 'wx', mode: 0o600 });
  }
  function token(req) {
    return (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  }
  function signedIn(req) { return (sessions.get(token(req)) || 0) > Date.now(); }
  function session(req) {
    return { authenticated: signedIn(req), setup: !store.getSetting('administrator'), needsKey: secure };
  }
  async function authenticate(req, res, input, setup) {
    const now = Date.now();
    for (const [id, entry] of attempts) if (entry.until <= now) attempts.delete(id);
    // The TLS proxy overwrites X-Real-IP. The service listens only on loopback.
    const client = secure ? String(req.headers['x-real-ip'] || req.socket.remoteAddress) : req.socket.remoteAddress;
    const entry = attempts.get(client) || { count: 0, until: now + 10 * 60_000 };
    if (entry.count >= 10) fail('尝试次数过多，请在十分钟后再试', 429);
    entry.count++;
    attempts.set(client, entry);
    const account = store.getSetting('administrator');
    const password = input.password;
    if (typeof password !== 'string' || password.length > 200) fail('密码格式无效');
    if (setup) {
      if (account) fail('管理员已创建，请登录', 409);
      if (secure && input.key !== readFileSync(keyFile, 'utf8').trim()) fail('初始化密钥不正确', 403);
      if (password.length < 12) fail('密码至少需要 12 个字符');
      const salt = randomBytes(16).toString('hex');
      const hash = (await derive(password, salt, 64)).toString('hex');
      const result = store.db.prepare("INSERT OR IGNORE INTO settings VALUES ('administrator',?)").run(JSON.stringify({ salt, hash }));
      if (!result.changes) fail('管理员已创建，请登录',409);
      if (existsSync(keyFile)) unlinkSync(keyFile);
    } else {
      if (!account) fail('请先设置管理员密码', 409);
      const { salt, hash } = JSON.parse(account);
      if (!timingSafeEqual(await derive(password, salt, 64), Buffer.from(hash, 'hex'))) fail('密码不正确', 401);
    }
    attempts.delete(client);
    for (const [id, until] of sessions) if (until <= now) sessions.delete(id);
    const id = randomBytes(32).toString('hex');
    sessions.set(id, now + lifetime * 1000);
    res.setHeader('Set-Cookie', cookieName + '=' + id + '; Max-Age=' + lifetime + attrs);
    return { authenticated: true };
  }
  function logout(req, res) {
    sessions.delete(token(req));
    res.setHeader('Set-Cookie', cookieName + '=; Max-Age=0' + attrs);
  }
  return { session, signedIn, authenticate, logout };
}
