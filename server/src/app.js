import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimits.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import publicRoutes from './routes/publicRoutes.js';
import portalAuthRoutes from './routes/portalAuthRoutes.js';
import portalRoutes from './routes/portalRoutes.js';
import adminAuthRoutes from './routes/adminAuthRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

export function createApp() {
  const app = express();

  // Security headers
  app.use(helmet());

  // Strict CORS allowlist
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (env.clientOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Origin not allowed by CORS policy.'));
      },
      credentials: true,
    })
  );

  // Body parsing with strict size limits + rawBody capture for Razorpay webhook HMAC verification
  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        req.rawBody = buf;
      },
    })
  );
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));

  // Global API rate limit
  app.use('/api/v1', apiLimiter);

  // Route mounting
  app.use('/api/v1', publicRoutes);
  app.use('/api/v1/portal/auth', portalAuthRoutes);
  app.use('/api/v1/portal', portalRoutes);
  app.use('/api/v1/admin/auth', adminAuthRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/payments', paymentRoutes);

  // Optional single-host static serving of built Vite frontend (set SERVE_CLIENT=true)
  if (process.env.SERVE_CLIENT === 'true') {
    const clientDist = path.resolve(process.cwd(), '../client/dist');
    if (fs.existsSync(clientDist)) {
      app.use(express.static(clientDist));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/')) return next();
        return res.sendFile(path.join(clientDist, 'index.html'));
      });
    }
  }

  // Safe 404 & Error handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
