const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  app.use(
    '/auth',
    createProxyMiddleware({
      target: 'https://angry-dacia-hildebrando-d92c67ab.koyeb.app',
      changeOrigin: true,
    })
  );

  app.use(
    '/companies',
    createProxyMiddleware({
      target: 'https://angry-dacia-hildebrando-d92c67ab.koyeb.app',
      changeOrigin: true,
    })
  );

  app.use(
    '/products',
    createProxyMiddleware({
      target: 'https://angry-dacia-hildebrando-d92c67ab.koyeb.app',
      changeOrigin: true,
    })
  );

  app.use(
    '/sales',
    createProxyMiddleware({
      target: 'https://angry-dacia-hildebrando-d92c67ab.koyeb.app',
      changeOrigin: true,
    })
  );
};