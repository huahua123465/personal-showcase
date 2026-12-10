import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { portfolioService } from './portfolio.mjs';

const port = Number(process.env.PORTFOLIO_PORT || 5180);
const origin = process.env.PORTFOLIO_ORIGIN || 'http://127.0.0.1:' + port;
if (process.env.NODE_ENV === 'production' && (!origin.startsWith('https://') || !process.env.PORTFOLIO_DATA_DIR)) {
  throw new Error('生产模式需要设置 HTTPS PORTFOLIO_ORIGIN 和持久化 PORTFOLIO_DATA_DIR');
}
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (!existsSync(join(dist, 'index.html'))) throw new Error('请先运行 npm run build');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const service = portfolioService(origin);
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  return service.handle(req, res, () => {
    const path = (req.url || '').split('?')[0];
    const asset = /^\/assets\/[\w.-]+\.(js|css)$/.test(path);
    const page = !path.includes('.') && !path.startsWith('/api/');
    const file = join(dist, page ? 'index.html' : path);
    if (!['GET','HEAD'].includes(req.method) || (!page && !asset && path !== '/favicon.svg') || !existsSync(file)) {
      res.writeHead(404); return res.end();
    }
    res.setHeader('Content-Type', mime[extname(file)]);
    res.setHeader('Cache-Control', asset ? 'public, max-age=31536000, immutable' : 'no-cache');
    if (req.method === 'HEAD') return res.end();
    if (page) {
      const catalog = JSON.stringify(service.published()).replaceAll('<', '\\u003c');
      return res.end(template.replace('id="published-works">null<', () => 'id="published-works">' + catalog + '<'));
    }
    createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });
});
server.listen(port, '127.0.0.1', () => console.log('作品站已启动 ' + origin));
for (const signal of ['SIGINT','SIGTERM']) {
  process.once(signal, () => server.close(() => { service.close(); process.exit(0); }));
}
