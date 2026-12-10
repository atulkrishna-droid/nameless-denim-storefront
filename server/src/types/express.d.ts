import type { AccountStatus } from '../generated/prisma/client.js';

declare global {
  namespace Express {
    interface Request {
      requestId: string;
      auth?: { customerId: string; status: AccountStatus; emailVerified: boolean };
    }
  }
}

export {};
