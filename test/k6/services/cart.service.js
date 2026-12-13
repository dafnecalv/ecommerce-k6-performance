// Serviço de carrinho (sempre com o token do próprio usuário da VU → sem carrinho compartilhado).
import { check } from 'k6';
import { EP } from '../config/endpoints.js';
import { request, json } from '../utils/http-client.js';
import { cartItemsAdded } from '../metrics/custom-metrics.js';

export function getCart(token) {
  const res = request('GET', EP.CART_GET, '/cart', { token });
  check(res, {
    'cart: status 200': (r) => r.status === 200,
    'cart: items é lista': (r) => r.ok && Array.isArray(json(r, 'items')),
  }, { endpoint: EP.CART_GET.tag });
  return { ok: res.ok, res, items: json(res, 'items') || [] };
}

export function clearCart(token) {
  const res = request('DELETE', EP.CART_CLEAR, '/cart', { token, expected: [204] });
  check(res, { 'cart clear: status 204': (r) => r.status === 204 }, { endpoint: EP.CART_CLEAR.tag });
  return { ok: res.ok, res };
}

export function addItem(token, productId, quantity = 1) {
  const res = request('POST', EP.CART_ADD, '/cart/items', { token, body: { productId, quantity }, expected: [201] });
  check(res, {
    'cart add: status 201': (r) => r.status === 201,
    'cart add: item presente com quantidade': (r) => r.ok
      && (json(r, 'items') || []).some((i) => i.productId === productId && i.quantity >= quantity),
  }, { endpoint: EP.CART_ADD.tag });
  if (res.ok) cartItemsAdded.add(quantity);
  return { ok: res.ok, res };
}
