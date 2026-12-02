import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { registerRoutes } from './routes.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

/**
 * Create the Express app. Static files come from dist/ when a build exists,
 * otherwise straight from public/ so development needs no build step.
 */
export function createApp({ staticDir } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    next();
  });

  registerRoutes(app);

  const distDir = path.join(root, 'dist');
  const publicDir = path.join(root, 'public');
  const serveDir =
    staticDir ?? (fs.existsSync(path.join(distDir, 'index.html')) ? distDir : publicDir);

  app.use(express.static(serveDir, { extensions: ['html'], maxAge: '1h' }));

  app.get('/app', (req, res) => {
    res.sendFile(path.join(serveDir, 'app.html'));
  });

  app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(404).send('Not found');
  });

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    const status = Number(error?.status) || (error?.type === 'entity.parse.failed' ? 400 : 500);
    if (status >= 500) console.error(error);
    res.status(status).json({ error: error?.message || 'Internal server error' });
  });

  return app;
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, '0.0.0.0', () => {
    console.log(`Mechanic-Flow listening on http://0.0.0.0:${port}`);
  });
}
