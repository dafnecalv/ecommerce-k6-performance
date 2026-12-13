// Serviço de pedidos: criação a partir do carrinho, consulta e listagem.
import { check } from 'k6';
import { EP } from '../config/endpoints.js';
import { request, json } from '../utils/http-client.js';
import { ordersCreated, ordersFailed } from '../metrics/custom-metrics.js';

export function createOrder(token, expectedProductId) {
  const res = request('POST', EP.ORDER_CREATE, '/orders', { token, expected: [201] });
  const body = json(res) || {};
  check(res, {
    'order create: status 201': (r) => r.status === 201,
    'order create: PENDING com total > 0': () => res.ok && body.status === 'PENDING' && body.total > 0,
    'order create: contém o produto do carrinho': () => res.ok
      && (body.items || []).some((i) => i.productId === expectedProductId),
  }, { endpoint: EP.ORDER_CREATE.tag });
  if (res.ok) ordersCreated.add(1); else ordersFailed.add(1);
  return { ok: res.ok, res, order: res.ok ? body : null };
}

export function getOrder(token, orderId) {
  const res = request('GET', EP.ORDER_DETAIL, `/orders/${orderId}`, { token });
  check(res, {
    'order detail: status 200': (r) => r.status === 200,
    'order detail: mesmo id': (r) => r.ok && json(r, 'id') === orderId,
  }, { endpoint: EP.ORDER_DETAIL.tag });
  return { ok: res.ok, res };
}

export function listOrders(token, status, expectedOrderId) {
  const res = request('GET', EP.ORDERS_LIST, '/orders', { token, query: { status } });
  const items = json(res, 'items') || [];
  check(res, {
    'orders list: status 200': (r) => r.status === 200,
    'orders list: filtro por status respeitado': () => res.ok && items.every((o) => !status || o.status === status),
    'orders list: contém pedido recém-criado': () => res.ok && (!expectedOrderId || items.some((o) => o.id === expectedOrderId)),
  }, { endpoint: EP.ORDERS_LIST.tag });
  return { ok: res.ok, res, items };
}
