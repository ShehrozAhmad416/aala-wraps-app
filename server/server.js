const os = require('os');
require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const connectDB = require('./config/db');
const sanitize = require('./middleware/sanitize');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.disable('x-powered-by'); // don't tell attackers we run Express

// SECURITY headers (helmet): no sniffing, no framing, strict referrer, etc.
app.use(helmet());

// SECURITY: CORS. The phone app doesn't need CORS at all; browsers are limited to the
// origins listed in CORS_ORIGINS (comma separated). Empty = no browser origins allowed.
const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)) }));

// Orders may carry a small photo; every other route is limited to 20 KB.
const smallJson = express.json({ limit: '20kb' });
const orderJson = express.json({ limit: '600kb' });
app.use((req, res, next) => (req.method === 'POST' && req.path === '/api/orders' ? orderJson : smallJson)(req, res, next));
app.use(sanitize); // SECURITY: strips "$" and "." keys (NoSQL injection)

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`));
  next();
});

app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok', app: 'AALA Wraps API', time: new Date().toISOString() }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET is missing or shorter than 32 characters. Copy .env.example to .env and set it.');
    process.exit(1);
  }
  await connectDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AALA Wraps API on http://localhost:${PORT}`);
    Object.values(os.networkInterfaces())
      .flat()
      .filter((i) => i && i.family === 'IPv4' && !i.internal)
      .forEach((i) => console.log(`  Phone / Expo Go: http://${i.address}:${PORT}`));
  });
}

if (require.main === module) start();
module.exports = app;
