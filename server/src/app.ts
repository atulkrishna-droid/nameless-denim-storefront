import { randomUUID } from 'node:crypto';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import type { PrismaClient } from './generated/prisma/client.js';
import type { AppConfig } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requireAllowedOrigin } from './middleware/originGuard.js';
import { requestLogger } from './middleware/requestLogger.js';
import { authRouter } from './modules/auth/router.js';
import { customersRouter } from './modules/customers/router.js';
import { productsRouter } from './modules/products/router.js';
import { cartRouter } from './modules/cart/router.js';
import { wishlistRouter } from './modules/wishlist/router.js';
import { ordersRouter } from './modules/orders/router.js';

export interface AppDependencies { db: PrismaClient; config: AppConfig }

export function createApp({ db, config }: AppDependencies) {
  const app = express();
  app.disable('x-powered-by');
  app.use(requestLogger);
  app.use(helmet({ contentSecurityPolicy: false, strictTransportSecurity: config.nodeEnv === 'production' ? undefined : false }));
  app.use(express.json({ limit: '32kb', strict: true }));
  app.use('/api/v1', cors({
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Request-ID'],
    origin(origin, callback) {
      if (origin && config.allowedOrigins.has(origin)) callback(null, true);
      else callback(null, false);
    },
    maxAge: 600,
  }));
  app.use('/api/v1', requireAllowedOrigin(config));
  app.use('/api/v1', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: { code: 'RATE_LIMITED', message: 'Too many requests. Try again later.' } } }));

  const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: config.nodeEnv === 'test' ? 1000 : 10, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: { code: 'AUTH_RATE_LIMITED', message: 'Too many authentication attempts. Try again later.' } } });
  app.get('/health/live', (_request, response) => response.json({ data: { status: 'ok' } }));
  app.get('/health/ready', async (_request, response) => {
    try { await db.$queryRaw`SELECT 1`; response.json({ data: { status: 'ready', database: 'connected' } }); }
    catch { response.status(503).json({ error: { code: 'NOT_READY', message: 'Database is not available' } }); }
  });

  const api = express.Router();
  api.use('/auth', authLimiter, authRouter({ db, config }));
  api.use('/customers', customersRouter(db));
  api.use('/products', productsRouter(db, config.nodeEnv));
  api.use('/cart', cartRouter(db));
  api.use('/wishlist', wishlistRouter(db));
  api.use('/orders', ordersRouter(db));
  api.use((request, response) => response.status(404).json({ error: { code: 'API_ROUTE_NOT_FOUND', message: 'API route was not found', requestId: request.requestId } }));
  app.use('/api/v1', api);

  const assignRequestId: RequestHandler = (request, response, next) => {
    const requestId = randomUUID();
    request.requestId = requestId;
    response.setHeader('X-Request-ID', requestId);
    next();
  };
  // Health routes are registered before the API logger middleware; ensure an ID is available for any error response.
  app.use(assignRequestId);
  app.use((_request, response) => response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route was not found' } }));
  app.use(errorHandler as ErrorRequestHandler);
  return app;
}
