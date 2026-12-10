import { Router } from 'express';
import type { PrismaClient } from '../../generated/prisma/client.js';
import { requireAuthentication } from '../../middleware/authenticate.js';
import { parseBody } from '../../middleware/validation.js';
import { addressPatchSchema, addressSchema, profileSchema } from '../auth/schemas.js';
import { HttpError } from '../../utils/httpError.js';

function publicAddress(address: { id: string; fullName: string; phone: string; addressLine1: string; addressLine2: string | null; city: string; state: string; postalCode: string; countryCode: string; isDefault: boolean; createdAt: Date; updatedAt: Date }) {
  const { id, fullName, phone, addressLine1, addressLine2, city, state, postalCode, countryCode, isDefault, createdAt, updatedAt } = address;
  return { id, fullName, phone, addressLine1, addressLine2, city, state, postalCode, countryCode, isDefault, createdAt, updatedAt };
}

export function customersRouter(db: PrismaClient) {
  const router = Router();
  const requireAuth = requireAuthentication(db);
  router.use(requireAuth);

  router.get('/me', async (request, response) => {
    const customer = await db.customer.findUnique({ where: { id: request.auth!.customerId }, select: { name: true, email: true, phone: true, emailVerifiedAt: true, createdAt: true } });
    if (!customer) throw new HttpError(404, 'CUSTOMER_NOT_FOUND', 'Customer record was not found');
    response.json({ data: { customer: { ...customer, emailVerified: Boolean(customer.emailVerifiedAt), emailVerifiedAt: undefined } } });
  });
  router.patch('/me', async (request, response) => {
    const input = parseBody(profileSchema, request.body);
    const customer = await db.customer.update({ where: { id: request.auth!.customerId }, data: { name: input.name, phone: input.phone ?? null }, select: { name: true, email: true, phone: true, emailVerifiedAt: true, createdAt: true } });
    response.json({ data: { customer: { ...customer, emailVerified: Boolean(customer.emailVerifiedAt), emailVerifiedAt: undefined } } });
  });

  router.get('/me/addresses', async (request, response) => {
    const addresses = await db.customerAddress.findMany({ where: { customerId: request.auth!.customerId }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }] });
    response.json({ data: { addresses: addresses.map(publicAddress) } });
  });
  router.post('/me/addresses', async (request, response) => {
    const input = parseBody(addressSchema, request.body);
    const address = await db.$transaction(async (transaction) => {
      if (input.isDefault) await transaction.customerAddress.updateMany({ where: { customerId: request.auth!.customerId }, data: { isDefault: false } });
      return transaction.customerAddress.create({ data: { ...input, countryCode: input.countryCode ?? 'IN', customerId: request.auth!.customerId } });
    });
    response.status(201).json({ data: { address: publicAddress(address) } });
  });
  router.patch('/me/addresses/:addressId', async (request, response) => {
    const input = parseBody(addressPatchSchema, request.body);
    const customerId = request.auth!.customerId;
    const existing = await db.customerAddress.findFirst({ where: { id: request.params.addressId, customerId } });
    if (!existing) throw new HttpError(404, 'ADDRESS_NOT_FOUND', 'Address was not found');
    const address = await db.$transaction(async (transaction) => {
      if (input.isDefault) await transaction.customerAddress.updateMany({ where: { customerId }, data: { isDefault: false } });
      return transaction.customerAddress.update({ where: { id: existing.id }, data: input });
    });
    response.json({ data: { address: publicAddress(address) } });
  });
  router.put('/me/addresses/:addressId/default', async (request, response) => {
    const customerId = request.auth!.customerId;
    const target = await db.customerAddress.findFirst({ where: { id: request.params.addressId, customerId }, select: { id: true } });
    if (!target) throw new HttpError(404, 'ADDRESS_NOT_FOUND', 'Address was not found');
    await db.$transaction(async (transaction) => {
      await transaction.customerAddress.updateMany({ where: { customerId }, data: { isDefault: false } });
      await transaction.customerAddress.update({ where: { id: target.id }, data: { isDefault: true } });
    });
    response.json({ data: { defaultAddressId: target.id } });
  });
  router.delete('/me/addresses/:addressId', async (request, response) => {
    const result = await db.customerAddress.deleteMany({ where: { id: request.params.addressId, customerId: request.auth!.customerId } });
    if (result.count !== 1) throw new HttpError(404, 'ADDRESS_NOT_FOUND', 'Address was not found');
    response.status(204).end();
  });
  return router;
}
