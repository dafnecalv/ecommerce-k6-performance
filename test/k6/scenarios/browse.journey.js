// Jornada de navegação (anônima): categorias → listagem filtrada → detalhe → estoque → busca.
import { group } from 'k6';
import { listCategories, listProducts, getProduct, getStock, searchProducts } from '../services/catalog.service.js';
import { catalogFilters, searchTerms, pickRandom } from '../data/dataset.js';
import { thinkTime } from '../utils/think-time.js';
import { journeyDuration } from '../metrics/custom-metrics.js';

export function browseJourney() {
  const started = Date.now();
  let completed = false;
  group('navegacao', () => {
    listCategories();
    thinkTime();

    const filter = pickRandom(catalogFilters);
    const page = listProducts({ ...filter, page: 1 + Math.floor(Math.random() * 3), limit: 10 });
    if (!page.ok || page.items.length === 0) return;
    thinkTime();

    // ID reaproveitado da resposta anterior
    const product = pickRandom(page.items);
    if (!getProduct(product.id).ok) return;
    getStock(product.id);
    thinkTime();

    searchProducts(pickRandom(searchTerms));
    completed = true;
  });
  journeyDuration.add(Date.now() - started, { journey: 'navegacao', completed: String(completed) });
}
