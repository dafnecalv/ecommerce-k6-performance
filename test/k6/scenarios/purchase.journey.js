// Jornada de compra: sessão própria → busca → detalhe → estoque → carrinho → pedido → consulta.
import { group } from 'k6';
import { ENV } from '../config/env.js';
import { getSession, invalidateSession } from './session.js';
import { searchProducts, getProduct, getStock } from '../services/catalog.service.js';
import { getCart, clearCart, addItem } from '../services/cart.service.js';
import { createOrder, getOrder, listOrders } from '../services/order.service.js';
import { searchTerms, pickRandom } from '../data/dataset.js';
import { thinkTime } from '../utils/think-time.js';
import { journeyDuration, stockGuardSkips } from '../metrics/custom-metrics.js';

// Escolhe um produto com estoque folgado para não esgotar o catálogo durante o teste.
function chooseProduct(candidateIds, pool) {
  for (const id of candidateIds) {
    const stock = getStock(id);
    if (stock.ok && stock.stock >= ENV.MIN_STOCK) return id;
    if (stock.ok) stockGuardSkips.add(1);
  }
  const fallback = pickRandom(pool);
  const stock = getStock(fallback);
  return stock.ok && stock.stock >= ENV.MIN_STOCK ? fallback : null;
}

export function purchaseJourney(data) {
  const started = Date.now();
  let completed = false;

  group('compra', () => {
    const session = getSession();
    if (!session) return;
    thinkTime();

    const found = searchProducts(pickRandom(searchTerms));
    if (!found.ok) return;
    const candidate = found.items.length ? pickRandom(found.items) : null;
    thinkTime();

    if (candidate && !getProduct(candidate.id).ok) return;
    const productId = chooseProduct(candidate ? [candidate.id] : [], data.productPool);
    if (!productId) return;
    thinkTime();

    // Carrinho limpo: remove sobras de um pedido anterior que falhou
    const cart = getCart(session.token);
    if (cart.res.status === 401) { invalidateSession(); return; }
    if (cart.items.length > 0) clearCart(session.token);

    if (!addItem(session.token, productId, 1).ok) return;
    getCart(session.token);
    thinkTime();

    const created = createOrder(session.token, productId);
    if (!created.ok) clearCart(session.token); // não deixa item "preso" para a próxima iteração
    thinkTime();

    // "Meus pedidos": o usuário consulta o histórico mesmo quando a finalização falhou
    const history = listOrders(session.token, 'PENDING', created.ok ? created.order.id : undefined);
    if (created.ok) {
      // ID do pedido reaproveitado da resposta anterior
      completed = getOrder(session.token, created.order.id).ok && history.ok;
    }
    thinkTime();
  });

  journeyDuration.add(Date.now() - started, { journey: 'compra', completed: String(completed) });
}
