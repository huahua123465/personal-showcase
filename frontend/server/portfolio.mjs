import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { rename, rm } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { administrator, fail } from './auth.mjs';
import { imageFile, openStore, runtimeRoot, uploadedImage } from './storage.mjs';

async function previewFile(file, sourceStat) {
  const preview = file + '.preview-v1.webp';
  if (existsSync(preview) && statSync(preview).mtimeMs >= sourceStat.mtimeMs) return preview;
  const temporary = preview + '.' + randomUUID();
  try {
    await sharp(file).rotate().resize({ width: 760, height: 1100, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78 }).toFile(temporary);
    await rename(temporary, preview);
    return preview;
  } finally {
    await rm(temporary, { force: true });
  }
}

const uploads = join(runtimeRoot, 'uploads');
async function body(req, limit) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > limit) fail('文件超过大小限制', 413);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
function json(res, value, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}
async function upload(req) {
  const bytes = await body(req, 20 * 1024 * 1024);
  const photo = sharp(bytes, { limitInputPixels: 80000000 });
  const meta = await photo.metadata().catch(() => fail('无法读取这张图片'));
  if (!['png','jpeg','webp'].includes(meta.format)) fail('请选择 JPG、PNG 或 WebP 图片');
  const { data, info } = await photo.rotate().webp({ quality: 92 }).toBuffer({ resolveWithObject: true })
    .catch(() => fail('图片解码失败'));
  const id = randomUUID();
  mkdirSync(uploads, { recursive: true });
  writeFileSync(join(uploads, id + '.webp'), data);
  return { id, imageUrl: '/media/' + id + '.webp', sceneKey: 'photo', aspectRatio: info.width + ' / ' + info.height,
    title: '上传图片', caption: '', group: '上传图片' };
}
function save(store, input) {
  const works = store.works();
  const old = works.find(w => w.slug === input.slug);
  if ((old?.revision ?? 0) !== input.revision) fail('此作品已有更新，请重新载入后台后再编辑', 409);
  if (!old && !/^work-[a-f0-9-]{36}$/.test(input.slug)) fail('作品地址无效');
  if (typeof input.title !== 'string' || !input.title.trim() || input.title.length > 120) fail('请输入 1～120 字的作品名称');
  if (!['ui-design','3d-modeling'].includes(input.category)) fail('请选择作品分类');
  if (!Array.isArray(input.screenshots) || input.screenshots.length > 500) fail('每件作品最多保存 500 张图');
  const ids = new Set();
  const screenshots = input.screenshots.map(shot => {
    if (ids.has(shot.id)) fail('图集中有重复图片');
    ids.add(shot.id);
    const known = old?.screenshots.find(s => s.id === shot.id);
    const match = uploadedImage.exec(shot.imageUrl);
    if (!known && !(match && match[1] === shot.id + '.webp' && existsSync(join(uploads, match[1])))) fail('找不到已上传的图片');
    if (!known && !/^\d{1,6} \/ \d{1,6}$/.test(shot.aspectRatio)) fail('图片尺寸无效');
    return { ...(known ?? { id: shot.id, imageUrl: shot.imageUrl, sceneKey: 'photo', aspectRatio: shot.aspectRatio }),
      title: String(shot.title || '作品图片').slice(0,160), group: String(shot.group || '作品图片').slice(0,40),
      caption: String(shot.caption || '').slice(0,1500) };
  });
  const cover = screenshots.find(s => s.id === input.coverId);
  if (screenshots.length && !cover) fail('请选择一张封面');
  if (input.published && !cover) fail('至少添加一张图片才能展示作品');
  const work = { ...(old ?? { id: Math.max(0,...works.map(w => w.id)) + 1, slug: input.slug,
    featuredOrder: null, archetype: 'model-gallery', coverMatGradient: '#eff2f6', entries: [] }),
    title: input.title.trim(), summary: String(input.summary ?? '').slice(0,1500),
    whatItDoes: String(input.whatItDoes ?? '').slice(0,6000), categories: [input.category],
    published: input.published === true, revision: input.revision + 1, screenshots,
    coverSceneKey: cover?.sceneKey ?? 'photo', coverImageUrl: cover?.imageUrl,
    coverCropPosition: cover?.imageUrl === old?.coverImageUrl ? old?.coverCropPosition ?? 'center' : 'center' };
  store.put(work);
  return work;
}
async function readJson(req, maxBytes) {
  try { return JSON.parse((await body(req, maxBytes)).toString('utf8')); }
  catch (err) { if (err.status) throw err; fail('请求内容无效'); }
}
export function portfolioService(origin) {
  const url = new URL(origin);
  if (url.origin !== origin || (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['127.0.0.1','localhost','[::1]'].includes(url.hostname)))) {
    throw new Error('站点地址必须为 HTTPS 域名或本机 HTTP 地址');
  }
  const store = openStore();
  const auth = administrator(store, origin);
  const published = () => store.works().filter(work => work.published);
  async function handle(req, res, next) {
    const path = (req.url || '').split('?')[0];
    try {
      if (path === '/content/catalog.json') return json(res, published());
      if (path.startsWith('/media/') || path.startsWith('/images/works/')) {
        const file = imageFile(path);
        if (!file || !existsSync(file) || (!auth.signedIn(req) && !published().some(w => w.screenshots.some(s => s.imageUrl === path)))) {
          return json(res, { error: '图片不存在' }, 404);
        }
        const preview = req.url.endsWith('?preview=1');
        const source = statSync(file);
        const etag = 'W/"' + source.size + '-' + source.mtimeMs + (preview ? '-preview-v1' : '') + '"';
        res.setHeader('ETag', etag);
        res.setHeader('Cache-Control', 'private, no-cache');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (req.headers['if-none-match'] === etag) {
          res.writeHead(304);
          return res.end();
        }
        let served = file;
        if (preview) {
          try { served = await previewFile(file, source); }
          catch (err) { console.error('生成预览图失败', err.message); }
        }
        res.setHeader('Content-Type', 'image/' + (extname(served) === '.jpg' ? 'jpeg' : extname(served).slice(1)));
        if (req.method === 'HEAD') return res.end();
        return createReadStream(served).on('error', () => res.destroy()).pipe(res);
      }
      if (!path.startsWith('/api/')) return next();
      if (url.protocol === 'http:' && !['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)) fail('本地后台仅限本机访问', 403);
      if (req.headers.host !== url.host) fail('请使用配置的站点地址', 403);
      if (path === '/api/admin/session' && req.method === 'GET') return json(res, auth.session(req));
      if (req.method === 'POST') {
        if (req.headers.origin !== origin || req.headers['x-portfolio-editor'] !== '1') fail('请从本站后台操作', 403);
        if (path === '/api/admin/login' || path === '/api/admin/setup') {
          return json(res, await auth.authenticate(req, res, await readJson(req, 4096), path.endsWith('/setup')));
        }
      }
      if (!auth.signedIn(req)) fail('请登录管理员账号', 401);
      if (req.method === 'GET' && path === '/api/admin/works') return json(res, store.works());
      if (req.method !== 'POST') fail('请求方法无效', 405);
      if (path === '/api/admin/logout') { auth.logout(req, res); return json(res, { authenticated: false }); }
      if (path === '/api/admin/upload') return json(res, await upload(req));
      if (path === '/api/admin/works') {
        const input = await readJson(req, 1024 * 1024);
        return json(res, store.transaction(() => save(store, input)));
      }
      fail('接口不存在', 404);
    } catch (err) {
      if (!err.status) console.error(err.message);
      json(res, { error: err.status ? err.message : '操作失败，请重试' }, err.status || 500);
    }
  }
  return { handle, published, close: () => store.db.close() };
}
