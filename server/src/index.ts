import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { initDatabase, usePostgres } from './db/database.js';
import { authRouter } from './routes/auth.js';
import { pyqRouter } from './routes/pyq.js';
import { testsRouter } from './routes/tests.js';
import { mainsRouter } from './routes/mains.js';
import { tricksRouter } from './routes/tricks.js';
import { questionsRouter } from './routes/questions.js';
import { getConfiguredAiProvidersHealth } from './services/aiProviderService.js';

const app = express();

const MOBILE_AND_WEB_ORIGINS = new Set([
  'capacitor://localhost',
  'http://localhost',
  'https://localhost',
  'http://localhost:5173',
  'http://localhost:5174',
  'https://kartik-sangle.github.io',
  ...env.clientOrigins,
]);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || MOBILE_AND_WEB_ORIGINS.has(origin)) {
        cb(null, true);
        return;
      }
      if (env.isDev && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        cb(null, true);
        return;
      }
      cb(null, false);
    },
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma'],
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: usePostgres ? 'postgres' : 'sqlite',
    aiProviders: getConfiguredAiProvidersHealth(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRouter);
app.use('/api/pyq', pyqRouter);
app.use('/api/mains', mainsRouter);
app.use('/api/tricks', tricksRouter);
app.use('/api', questionsRouter);
app.use('/api', testsRouter);

// Serve built client in production if present
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '../../client/dist');
if (!env.isDev && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

async function startServer() {
  await initDatabase();
  app.listen(env.port, () => {
    console.log(`MPSC Prep API Server listening on http://localhost:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
