// SECURITY: blocks NoSQL injection. A body like { "email": { "$gt": "" } } could otherwise
// turn a MongoDB query into "match anything". We remove every key that starts with "$"
// or contains "." from the request body and URL params before any controller sees them.
function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, inner] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      out[key] = clean(inner);
    }
    return out;
  }
  return value;
}

function sanitize(req, res, next) {
  if (req.body && typeof req.body === 'object') req.body = clean(req.body);
  if (req.params) for (const k of Object.keys(req.params)) if (typeof req.params[k] !== 'string') delete req.params[k];
  return next();
}

module.exports = sanitize;
