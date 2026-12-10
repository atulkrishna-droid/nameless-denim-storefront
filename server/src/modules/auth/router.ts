import { Router } from 'express';
import type { PrismaClient } from '../../generated/prisma/client.js';
import type { AppConfig } from '../../config/env.js';
import { requireAuthentication, readCookie, SESSION_COOKIE, sessionCookieOptions } from '../../middleware/authenticate.js';
import { parseBody } from '../../middleware/validation.js';
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from './schemas.js';
import { createOpaqueToken, hashOpaqueToken, hashPassword, verifyPassword } from '../../utils/security.js';
import { HttpError } from '../../utils/httpError.js';

type Dependencies = { db: PrismaClient; config: AppConfig };
const dummyHash = hashPassword(`nameless-non-account-${createOpaqueToken()}`);

function publicCustomer(customer: { id: string; name: string; email: string; phone: string | null; emailVerifiedAt: Date | null; createdAt: Date }) {
  return { name: customer.name, email: customer.email, phone: customer.phone, emailVerified: Boolean(customer.emailVerifiedAt), createdAt: customer.createdAt };
}

export function authRouter({ db, config }: Dependencies) {
  const router = Router();
  const requireAuth = requireAuthentication(db);

  router.post('/register', async (request, response) => {
    const input = parseBody(registerSchema, request.body);
    const passwordHash = await hashPassword(input.password);
    const customer = await db.customer.create({ data: { name: input.name, email: input.email, emailNormalized: input.email, phone: input.phone ?? null, passwordHash } });
    response.status(201).json({ data: { customer: publicCustomer(customer) }, meta: { emailVerification: { verified: false, deliveryConfigured: false, message: 'No verification message was sent because email delivery is not configured.' } } });
  });

  router.post('/login', async (request, response) => {
    const input = parseBody(loginSchema, request.body);
    const customer = await db.customer.findUnique({ where: { emailNormalized: input.email } });
    const valid = await verifyPassword(customer?.passwordHash ?? await dummyHash, input.password);
    if (!customer || !valid || customer.status !== 'ACTIVE') throw new HttpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
    if (!customer.emailVerifiedAt) throw new HttpError(403, 'EMAIL_VERIFICATION_REQUIRED', 'Email verification is pending; verification email delivery is not configured');
    const rawToken = createOpaqueToken();
    const expiresAt = new Date(Date.now() + config.sessionTtlHours * 60 * 60 * 1000);
    await db.customerSession.create({ data: { customerId: customer.id, tokenHash: hashOpaqueToken(rawToken), expiresAt } });
    response.cookie(SESSION_COOKIE, rawToken, sessionCookieOptions(config));
    response.json({ data: { customer: publicCustomer(customer) } });
  });

  router.post('/logout', async (request, response) => {
    const rawToken = readCookie(request, SESSION_COOKIE);
    if (rawToken && rawToken.length <= 200) await db.customerSession.updateMany({ where: { tokenHash: hashOpaqueToken(rawToken), revokedAt: null }, data: { revokedAt: new Date() } });
    response.clearCookie(SESSION_COOKIE, { httpOnly: true, secure: config.nodeEnv === 'production', sameSite: 'lax', path: '/api/v1' });
    response.status(204).end();
  });

  router.get('/me', requireAuth, async (request, response) => {
    const customer = await db.customer.findUnique({ where: { id: request.auth!.customerId } });
    if (!customer) throw new HttpError(401, 'UNAUTHENTICATED', 'Authentication is required');
    response.json({ data: { customer: publicCustomer(customer) } });
  });

  router.post('/forgot-password', async (request, response) => {
    parseBody(forgotPasswordSchema, request.body);
    response.status(202).json({ data: { accepted: true, deliveryConfigured: false, message: 'No password-reset email was sent because email delivery is not configured.' } });
  });

  router.post('/reset-password', async (request, response) => {
    const input = parseBody(resetPasswordSchema, request.body);
    const tokenHash = hashOpaqueToken(input.token);
    const resetToken = await db.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!resetToken || resetToken.consumedAt || resetToken.expiresAt <= new Date()) throw new HttpError(400, 'RESET_TOKEN_INVALID', 'Password reset token is invalid or expired');
    const passwordHash = await hashPassword(input.password);
    await db.$transaction(async (transaction) => {
      const consumed = await transaction.passwordResetToken.updateMany({ where: { id: resetToken.id, consumedAt: null, expiresAt: { gt: new Date() } }, data: { consumedAt: new Date() } });
      if (consumed.count !== 1) throw new HttpError(400, 'RESET_TOKEN_INVALID', 'Password reset token is invalid or expired');
      await transaction.customer.update({ where: { id: resetToken.customerId }, data: { passwordHash } });
      await transaction.customerSession.updateMany({ where: { customerId: resetToken.customerId, revokedAt: null }, data: { revokedAt: new Date() } });
    });
    response.json({ data: { passwordReset: true } });
  });

  router.post('/verify-email', async (request, response) => {
    const token = request.body && typeof request.body === 'object' && 'token' in request.body ? String(request.body.token) : '';
    if (token.length < 32 || token.length > 200) throw new HttpError(400, 'VALIDATION_ERROR', 'A valid email verification token is required');
    const row = await db.emailVerificationToken.findUnique({ where: { tokenHash: hashOpaqueToken(token) } });
    if (!row || row.consumedAt || row.expiresAt <= new Date()) throw new HttpError(400, 'VERIFICATION_TOKEN_INVALID', 'Email verification token is invalid or expired');
    await db.$transaction(async (transaction) => {
      const consumed = await transaction.emailVerificationToken.updateMany({ where: { id: row.id, consumedAt: null, expiresAt: { gt: new Date() } }, data: { consumedAt: new Date() } });
      if (consumed.count !== 1) throw new HttpError(400, 'VERIFICATION_TOKEN_INVALID', 'Email verification token is invalid or expired');
      await transaction.customer.update({ where: { id: row.customerId }, data: { emailVerifiedAt: new Date() } });
    });
    response.json({ data: { emailVerified: true } });
  });
  return router;
}
