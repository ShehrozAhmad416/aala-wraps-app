const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { protect, allowRoles } = require('../middleware/auth');
const validateObjectId = require('../middleware/validateObjectId');
const auth = require('../controllers/authController');
const catalog = require('../controllers/catalogController');
const orders = require('../controllers/orderController');
const stock = require('../controllers/stockController');
const users = require('../controllers/userController');
const reports = require('../controllers/reportController');
const payments = require('../controllers/paymentController');

const router = express.Router();
const shop = allowRoles('staff', 'owner');
const owner = allowRoles('owner');
const customer = allowRoles('customer');

// SECURITY: at most 20 login/register attempts per IP every 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please wait 15 minutes and try again.' },
});

// ---- Auth ----
router.post('/auth/register', authLimiter, auth.register);
router.post('/auth/login', authLimiter, auth.login);
router.get('/auth/me', protect, auth.me);

// ---- Catalog (public read) ----
router.get('/catalog', catalog.getCatalog);
router.post('/catalog/services', protect, owner, catalog.createService);
router.patch('/catalog/services/:id', protect, owner, validateObjectId, catalog.updateService);
router.get('/catalog/favorites', protect, customer, catalog.getFavorites);
router.post('/catalog/favorites/:id', protect, customer, validateObjectId, catalog.toggleFavorite);

// ---- Orders ----
router.post('/orders', protect, customer, orders.createOrder);
router.get('/orders/my', protect, customer, orders.getMyOrders);
router.get('/orders', protect, shop, orders.getAllOrders);
router.get('/orders/:id', protect, validateObjectId, orders.getOrder);
router.patch('/orders/:id/quote', protect, shop, validateObjectId, orders.sendQuote);
router.patch('/orders/:id/respond', protect, customer, validateObjectId, orders.respondToQuote);
router.patch('/orders/:id/cancel', protect, customer, validateObjectId, orders.cancelOrder);
router.patch('/orders/:id/status', protect, shop, validateObjectId, orders.updateStatus);

// ---- Stock (staff and owner only) ----
router.get('/stock', protect, shop, stock.getStock);
router.post('/stock', protect, owner, stock.createItem);
router.patch('/stock/:id/adjust', protect, shop, validateObjectId, stock.adjustItem);
router.patch('/stock/:id', protect, owner, validateObjectId, stock.updateItem);
router.delete('/stock/:id', protect, owner, validateObjectId, stock.deleteItem);

// ---- Staff logins (owner only) ----
router.get('/users/staff', protect, owner, users.listStaff);
router.post('/users/staff', protect, owner, users.createStaff);
router.patch('/users/staff/:id', protect, owner, validateObjectId, users.setStaffActive);

// ---- Reports (owner only) ----
router.get('/reports/summary', protect, owner, reports.summary);

// ---- Online payment (Braintree sandbox, test cards only) ----
// The checkout page and the charge are opened by the phone's browser, so they are protected
// by the one-time checkout token instead of the app login.
router.get('/payments/status', protect, payments.status);
router.get('/payments/braintree/checkout', payments.checkoutPage);
router.post('/payments/braintree/pay', payments.pay);
router.post('/payments/braintree/:id', protect, customer, validateObjectId, payments.startBraintree);

module.exports = router;
