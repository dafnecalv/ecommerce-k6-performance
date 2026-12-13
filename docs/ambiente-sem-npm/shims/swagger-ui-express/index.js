// SHIM de swagger-ui-express: página simples que aponta para /api-docs/openapi.json.
'use strict';
exports.serve = [(req, res, next) => next()];
exports.setup = spec => (req, res) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(`<html><body><h1>${spec.info.title}</h1><p>Swagger UI indisponível neste ambiente (shim). Especificação: <a href="/api-docs/openapi.json">/api-docs/openapi.json</a></p></body></html>`); };
