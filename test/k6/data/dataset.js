// Requisito 8 — Data Driven Testing com SharedArray + JSON externo.
// O arquivo é lido UMA vez no init e compartilhado (somente leitura) entre todas as VUs.
import { SharedArray } from 'k6/data';

export const searchTerms = new SharedArray('search-terms', function () {
  const data = JSON.parse(open('./search-terms.json'));
  if (!Array.isArray(data) || data.length === 0) throw new Error('search-terms.json vazio ou inválido');
  return data;
});

// Apenas as linhas que têm categoria servem para filtrar GET /products
export const catalogFilters = new SharedArray('catalog-filters', function () {
  return JSON.parse(open('./search-terms.json')).filter((row) => row.category);
});

export const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
