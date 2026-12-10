import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';

const root = process.env.PORTFOLIO_DATA_DIR || fileURLToPath(new URL('../../portfolio-data/', import.meta.url));
const catalog = join(root, 'catalog.json');
const uploads = join(root, 'uploads');
const readWorks = () => JSON.parse(readFileSync(catalog, 'utf8'));
const uploadPath = /^\/media\/([a-f0-9-]{36}\.webp)$/;
const published = () => readWorks().filter(work => work.published);
function fail(message, status = 400) { throw Object.assign(new Error(message), { status }); }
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
function save(input) {
  const works = readWorks();
  const old = works.find(w => w.slug === input.slug);
  if ((old?.revision ?? 0) !== input.revision) fail('此作品已有更新，请重新载入后台后再编辑', 409);
  if (!old && !/^work-[a-f0-9-]{36}$/.test(input.slug)) fail('作品地址无效');
  if (!input.title?.trim() || input.title.length > 120) fail('请输入 1～120 字的作品名称');
  if (!['ui-design','3d-modeling'].includes(input.category)) fail('请选择作品分类');
  if (!Array.isArray(input.screenshots) || input.screenshots.length > 500) fail('每件作品最多保存 500 张图');
  const ids = new Set();
  const screenshots = input.screenshots.map(shot => {
    if (ids.has(shot.id)) fail('图集中有重复图片');
    ids.add(shot.id);
    const known = old?.screenshots.find(s => s.id === shot.id);
    const match = uploadPath.exec(shot.imageUrl);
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
  if (old) works[works.indexOf(old)] = work; else works.push(work);
  const temp = catalog + '.' + randomUUID() + '.tmp';
  writeFileSync(temp, JSON.stringify(works, null, 2) + '\n');
  renameSync(temp, catalog);
  return work;
}
export default function localPortfolio() {
  return {
    name: 'local-portfolio',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url || '').split('?')[0];
        try {
          if (path === '/content/catalog.json') return json(res, published());
          const media = uploadPath.exec(path);
          if (media) {
            const file = join(uploads, media[1]);
            if (!existsSync(file)) return json(res, { error: '图片不存在' }, 404);
            res.setHeader('Content-Type', 'image/webp');
            return res.end(readFileSync(file));
          }
          if (!path.startsWith('/api/local-admin/')) return next();
          if (!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
              || !/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(req.headers.host)) fail('后台仅限本机使用',403);
          if (req.method === 'GET' && path === '/api/local-admin/works') return json(res, readWorks());
          if (req.method !== 'POST' || req.headers.origin !== 'http://' + req.headers.host || req.headers['x-portfolio-editor'] !== '1') fail('请从本地管理页面操作',403);
          if (path === '/api/local-admin/upload') return json(res, await upload(req));
          if (path === '/api/local-admin/works') {
            const buffer = await body(req, 1024 * 1024);
            return json(res, save(JSON.parse(buffer.toString('utf8'))));
          }
          fail('接口不存在',404);
        } catch (err) {
          json(res, { error: err.status ? err.message : '操作失败，请检查文件或重试' }, err.status || 500);
        }
      });
    },
    generateBundle() {
      const works = published();
      this.emitFile({ type: 'asset', fileName: 'content/catalog.json', source: JSON.stringify(works) });
      const urls = new Set(works.flatMap(w => w.screenshots.map(s => s.imageUrl)));
      for (const url of urls) {
        const match = uploadPath.exec(url);
        if (match) this.emitFile({ type:'asset', fileName: 'media/' + match[1], source: readFileSync(join(uploads, match[1])) });
      }
    },
  };
}
