import { portfolioService } from './portfolio.mjs';

export default function localPortfolio() {
  function install(server) {
    let service;
    server.middlewares.use((req, res, next) => {
      if (!service) {
        const port = server.httpServer.address().port;
        service = portfolioService('http://127.0.0.1:' + port);
      }
      service.handle(req, res, next);
    });
    server.httpServer.once('close', () => service?.close());
  }
  return { name: 'local-portfolio', configureServer: install, configurePreviewServer: install };
}
