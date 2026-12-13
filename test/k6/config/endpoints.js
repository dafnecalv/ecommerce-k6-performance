// Tags estáveis por endpoint. `tag` vira a tag `endpoint` (usada nos thresholds)
// e `name` agrupa URLs dinâmicas (/products/123 → GET /products/:id).
export const EP = {
  STATUS:        { tag: 'status',          name: 'GET /status' },
  REGISTER:      { tag: 'auth_register',   name: 'POST /auth/register' },
  LOGIN:         { tag: 'auth_login',      name: 'POST /auth/login' },
  ME:            { tag: 'auth_me',         name: 'GET /auth/me' },
  USERS_ME:      { tag: 'users_me',        name: 'GET /users/me' },
  CATEGORIES:    { tag: 'categories_list', name: 'GET /categories' },
  PRODUCTS:      { tag: 'products_list',   name: 'GET /products' },
  PRODUCT:       { tag: 'product_detail',  name: 'GET /products/:id' },
  STOCK:         { tag: 'product_stock',   name: 'GET /products/:id/stock' },
  SEARCH:        { tag: 'products_search', name: 'GET /search/products' },
  CART_GET:      { tag: 'cart_get',        name: 'GET /cart' },
  CART_CLEAR:    { tag: 'cart_clear',      name: 'DELETE /cart' },
  CART_ADD:      { tag: 'cart_add_item',   name: 'POST /cart/items' },
  ORDER_CREATE:  { tag: 'order_create',    name: 'POST /orders' },
  ORDERS_LIST:   { tag: 'orders_list',     name: 'GET /orders' },
  ORDER_DETAIL:  { tag: 'order_detail',    name: 'GET /orders/:id' },
};

export const ALL_ENDPOINTS = Object.values(EP);
