/**
 * The server for the site, in development and in production.
 * Based on the one in designsystemet.no:
 * https://github.com/digdir/designsystemet/blob/main/apps/www/server.js
 */
import { createRequestHandler } from '@react-router/express';
import compression from 'compression';
import express from 'express';
import morgan from 'morgan';
import { markdownNegotiation } from './server/markdown-negotiation.js';

const BUILD_PATH = './build/server/index.js';
const DEVELOPMENT = process.env.NODE_ENV === 'development';
const PORT = Number.parseInt(
  process.env.PORT || (DEVELOPMENT ? '5173' : '3000'),
  10,
);
const HOST = process.env.HOST;
/**
 * Prerendered pages and their loader data change with each deploy, and must
 * match the scripts of that deploy. The browser asks for them every time
 * (a 304 when unchanged), so it never uses data from an older deploy.
 */
const REVALIDATE = 'no-cache';

const app = express();

app.use(compression());
app.disable('x-powered-by');
/* Before everything that sends a response, so the prerendered pages can be answered as Markdown too */
app.use(markdownNegotiation);

if (DEVELOPMENT) {
  console.log('Starting development server');
  const viteDevServer = await import('vite').then((vite) =>
    vite.createServer({
      server: { middlewareMode: true },
    }),
  );
  app.use(viteDevServer.middlewares);
  app.use(
    createRequestHandler({
      build: () =>
        viteDevServer.ssrLoadModule('virtual:react-router/server-build'),
    }),
  );
} else {
  console.log('Starting production server');
  app.use(
    '/assets',
    express.static('build/client/assets', { immutable: true, maxAge: '1y' }),
  );
  app.use(morgan('tiny'));

  /* Serve prerendered HTML files for clean URLs (e.g. /digdir/logo -> /digdir/logo/index.html) */
  app.use((req, res, next) => {
    if (req.path.includes('.')) {
      return next();
    }

    res.sendFile(
      `build/client${req.path}/index.html`,
      { root: '.', headers: { 'Cache-Control': REVALIDATE } },
      (err) => {
        if (err && !res.headersSent) {
          next();
        }
      },
    );
  });

  app.use(
    express.static('build/client', {
      redirect: false,
      maxAge: '1h',
      setHeaders: (res, path) => {
        /* The loader data of the prerendered pages (e.g. /digdir.data) */
        if (path.endsWith('.data') || path.endsWith('.html')) {
          res.setHeader('Cache-Control', REVALIDATE);
        }
      },
    }),
  );

  app.use(
    createRequestHandler({
      build: () => import(BUILD_PATH),
    }),
  );
}

const onListen = () => {
  console.log(`Server is running on http://${HOST || 'localhost'}:${PORT}`);
};

if (HOST) {
  app.listen(PORT, HOST, onListen);
} else {
  app.listen(PORT, onListen);
}
