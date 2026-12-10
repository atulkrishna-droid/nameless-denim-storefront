import { Router } from 'express';
import type { PrismaClient } from '../../generated/prisma/client.js';
import { requireAuthentication } from '../../middleware/authenticate.js';
import { HttpError } from '../../utils/httpError.js';

export function ordersRouter(db: PrismaClient) {
  const router = Router();
  router.use(requireAuthentication(db));
  router.get('/', async (request, response) => {
    const orders = await db.order.findMany({ where: { customerId: request.auth!.customerId }, orderBy: { createdAt: 'desc' }, select: { orderNumber: true, status: true, subtotalInr: true, shippingInr: true, discountInr: true, totalInr: true, currency: true, createdAt: true } });
    response.json({ data: { orders: orders.map((order) => ({ ...order, subtotalInr: order.subtotalInr.toFixed(2), shippingInr: order.shippingInr.toFixed(2), discountInr: order.discountInr.toFixed(2), totalInr: order.totalInr.toFixed(2) })) } });
  });
  router.get('/:orderNumber', async (request, response) => {
    const order = await db.order.findFirst({ where: { orderNumber: request.params.orderNumber, customerId: request.auth!.customerId }, include: { items: true, payments: { select: { provider: true, amountInr: true, currency: true, status: true, createdAt: true } } } });
    if (!order) throw new HttpError(404, 'ORDER_NOT_FOUND', 'Order was not found');
    response.json({ data: { order: { orderNumber: order.orderNumber, status: order.status, subtotalInr: order.subtotalInr.toFixed(2), shippingInr: order.shippingInr.toFixed(2), discountInr: order.discountInr.toFixed(2), totalInr: order.totalInr.toFixed(2), currency: order.currency, createdAt: order.createdAt, items: order.items.map((item) => ({ productName: item.productNameSnapshot, sku: item.skuSnapshot, size: item.sizeSnapshot, unitPriceInr: item.unitPriceInr.toFixed(2), quantity: item.quantity })), payments: order.payments.map((payment) => ({ provider: payment.provider, amountInr: payment.amountInr.toFixed(2), currency: payment.currency, status: payment.status, createdAt: payment.createdAt })) } } });
  });
  router.post('/', (_request, response) => response.status(503).json({ error: { code: 'ORDER_CREATION_UNAVAILABLE', message: 'Order creation is disabled until checkout, shipping and payment integrations are approved and configured' } }));
  return router;
}
