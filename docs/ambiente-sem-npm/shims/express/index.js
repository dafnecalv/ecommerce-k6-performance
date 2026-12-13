// SHIM MÍNIMO de express@4 (subconjunto usado pela API). Uso exclusivo neste ambiente sem acesso ao npm.
'use strict';
const http = require('http');
function compile(path) {
  const keys = [];
  const re = new RegExp('^' + path.replace(/\/:([A-Za-z_]\w*)/g, (_, k) => { keys.push(k); return '/([^/]+)'; }) + '/?$');
  return { re, keys };
}
function express() {
  const stack = [];
  const app = (req, res) => handle(req, res);
  const add = (method, path, fns) => {
    fns.flat(Infinity).forEach(fn => stack.push({ method, path, prefix: method === null, fn, ...(path && method ? compile(path) : {}) }));
  };
  app.use = (...a) => { const path = typeof a[0] === 'string' ? a.shift() : null; add(null, path, a); return app; };
  ['get', 'post', 'patch', 'delete', 'put'].forEach(m => { app[m] = (path, ...fns) => { add(m.toUpperCase(), path, fns); return app; }; });
  app.listen = (port, cb) => http.createServer(app).listen(port, cb);
  function handle(req, res) {
    const u = new URL(req.url, 'http://x');
    req.path = u.pathname; req.query = Object.fromEntries(u.searchParams); req.params = {};
    res.status = c => { res.statusCode = c; return res; };
    res.json = o => { if (!res.headersSent) res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); return res; };
    res.send = b => { if (typeof b === 'object' && !Buffer.isBuffer(b)) return res.json(b); res.end(b); return res; };
    let i = 0;
    const next = err => {
      while (i < stack.length) {
        const l = stack[i++];
        if (l.method && l.method !== req.method) continue;
        if (l.prefix) { if (l.path && !(req.path === l.path || req.path.startsWith(l.path + '/'))) continue; }
        else { const m = l.re.exec(req.path); if (!m) continue; req.params = {}; l.keys.forEach((k, j) => req.params[k] = decodeURIComponent(m[j + 1])); }
        const isErr = l.fn.length === 4;
        try {
          if (err) { if (isErr) return l.fn(err, req, res, next); continue; }
          if (isErr) continue;
          const r = l.fn(req, res, next); if (r && typeof r.catch === 'function') r.catch(next);
          return;
        } catch (e) { err = e; }
      }
      if (err) { res.statusCode = 500; res.end('Internal Server Error'); }
    };
    next();
  }
  return app;
}
express.json = () => (req, res, next) => {
  if (!/application\/json/i.test(req.headers['content-type'] || '')) { req.body = req.body || {}; return next(); }
  let data = ''; req.on('data', c => data += c);
  req.on('end', () => { if (!data) { req.body = {}; return next(); } try { req.body = JSON.parse(data); next(); } catch (e) { e.status = 400; e.message = 'JSON inválido'; next(e); } });
};
module.exports = express;
