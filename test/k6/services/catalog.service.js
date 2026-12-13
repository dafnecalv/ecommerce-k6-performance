// Serviço de catálogo: status, categorias, listagem, detalhe, estoque e busca.
import { check } from 'k6';
import { EP } from '../config/endpoints.js';
import { request, json } from '../utils/http-client.js';

export function status() {
  const res = request('GET', EP.STATUS, '/status');
  check(res, {
    'status: 200': (r) => r.status === 200,
    'status: ok': (r) => r.ok && json(r, 'status') === 'ok',
  }, { endpoint: EP.STATUS.tag });
  return { ok: res.ok, res };
}

export function listCategories() {
  const res = request('GET', EP.CATEGORIES, '/categories');
  const items = json(res, 'items') || [];
  check(res, {
    'categories: status 200': (r) => r.status === 200,
    'categories: lista não vazia com id e nome': () => items.length > 0 && items[0].id > 0 && !!items[0].name,
  }, { endpoint: EP.CATEGORIES.tag });
  return { ok: res.ok, res, items };
}

const isPage = (body, limit) => body && Array.isArray(body.items) && body.items.length <= limit
  && typeof body.total === 'number' && body.page >= 1;

export function listProducts(filters) {
  const query = {
    category: filters.category, minPrice: filters.minPrice, maxPrice: filters.maxPrice,
    page: filters.page || 1, limit: filters.limit || 10,
  };
  const res = request('GET', EP.PRODUCTS, '/products', { query });
  const body = json(res) || {};
  check(res, {
    'products: status 200': (r) => r.status === 200,
    'products: página válida': () => res.ok && isPage(body, query.limit),
    'products: respeita faixa de preço': () => res.ok && (body.items || []).every(
      (p) => (query.minPrice === undefined || p.price >= query.minPrice) && (query.maxPrice === undefined || p.price <= query.maxPrice)),
  }, { endpoint: EP.PRODUCTS.tag });
  return { ok: res.ok, res, items: body.items || [], total: body.total };
}

export function getProduct(id) {
  const res = request('GET', EP.PRODUCT, `/products/${id}`);
  check(res, {
    'product: status 200': (r) => r.status === 200,
    'product: id e preço corretos': (r) => r.ok && json(r, 'id') === id && json(r, 'price') > 0,
  }, { endpoint: EP.PRODUCT.tag });
  return { ok: res.ok, res, product: json(res) };
}

export function getStock(id) {
  const res = request('GET', EP.STOCK, `/products/${id}/stock`);
  check(res, {
    'stock: status 200': (r) => r.status === 200,
    'stock: número não negativo': (r) => r.ok && json(r, 'productId') === id && json(r, 'stock') >= 0,
  }, { endpoint: EP.STOCK.tag });
  return { ok: res.ok, res, stock: json(res, 'stock') };
}

export function searchProducts(row) {
  const query = {
    q: row.q, category: row.category, minPrice: row.minPrice, maxPrice: row.maxPrice, page: 1, limit: row.limit || 10,
  };
  const res = request('GET', EP.SEARCH, '/search/products', { query });
  const body = json(res) || {};
  const term = String(row.q).toLowerCase();
  check(res, {
    'search: status 200': (r) => r.status === 200,
    'search: total mínimo do dataset': () => res.ok && body.total >= (row.expectedMinTotal || 0),
    'search: itens contêm o termo': () => res.ok && (body.items || []).every(
      (p) => `${p.name} ${p.description}`.toLowerCase().includes(term)),
  }, { endpoint: EP.SEARCH.tag, dataset_row: row.id });
  return { ok: res.ok, res, items: body.items || [] };
}
