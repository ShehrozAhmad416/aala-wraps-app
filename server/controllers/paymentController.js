const crypto = require('crypto');
const Order = require('../models/Order');
const braintree = require('../services/braintree');

// Online payment (Braintree SANDBOX — test cards only, no real money).
// A customer can pay online after accepting the quote, until the order is completed.
const PAYABLE = ['Confirmed', 'In Progress', 'Ready'];
const CHECKOUT_MINUTES = 15;

const serverBase = (req) => process.env.SERVER_PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
const shortId = (id) => String(id).slice(-6).toUpperCase();
const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// SECURITY: our own Content-Security-Policy for the checkout page only — allows Braintree's
// card form plus our one inline script (by nonce). Every other route keeps helmet's strict policy.
function setCheckoutCsp(res, nonce) {
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      `script-src 'nonce-${nonce}' https://*.braintreegateway.com https://*.braintree-api.com https://*.paypal.com`,
      "style-src 'self' 'unsafe-inline' https://*.braintreegateway.com",
      "img-src 'self' data: https:",
      "connect-src 'self' https://*.braintreegateway.com https://*.braintree-api.com https://*.paypal.com",
      'frame-src https://*.braintreegateway.com https://*.paypal.com https://*.cardinalcommerce.com',
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  );
}

function resultPage(res, status, ok, title, text) {
  const color = ok ? '#15803D' : '#B91C1C';
  return res.status(status).type('html').send(`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title></head><body style="font-family:system-ui,sans-serif;text-align:center;padding:48px 20px;background:#f4f6fb">
<div style="font-size:64px;color:${color}">${ok ? '&#10004;' : '&#10008;'}</div>
<h1 style="color:${color};font-size:24px">${escapeHtml(title)}</h1><p style="color:#475569;font-size:16px">${escapeHtml(text)}</p>
<p style="color:#94a3b8;font-size:14px">You can close this page and go back to the AALA Wraps app.</p></body></html>`);
}

// GET /api/payments/status — is online (test) payment switched on?
function status(req, res) {
  return res.status(200).json({ gateway: 'braintree', ready: braintree.getConfig().ready, mode: 'sandbox' });
}

// POST /api/payments/braintree/:id  (customer) → { checkoutUrl }
async function startBraintree(req, res, next) {
  try {
    if (!braintree.getConfig().ready) {
      return res.status(503).json({ message: 'Online payment is not set up on the server yet. You can pay cash instead.' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    // SECURITY: a customer can only pay for their own order
    if (String(order.user) !== String(req.user._id)) return res.status(403).json({ message: 'This is not your order' });
    if (order.paymentStatus === 'Paid') return res.status(409).json({ message: 'This order is already paid' });
    if (!PAYABLE.includes(order.status) || !order.total) {
      return res.status(400).json({ message: 'You can pay online after you accept the quote.' });
    }

    // SECURITY: random one-time link, valid 15 minutes — the login token never goes in a URL.
    const checkoutToken = crypto.randomBytes(24).toString('hex');
    order.paymentMethod = 'Braintree';
    order.payment = {
      txnRefNo: null,
      responseCode: 'STARTED',
      responseMessage: 'Checkout opened',
      paidAt: null,
      checkoutToken,
      checkoutExpires: new Date(Date.now() + CHECKOUT_MINUTES * 60 * 1000),
    };
    await order.save();
    return res.status(200).json({ checkoutUrl: `${serverBase(req)}/api/payments/braintree/checkout?order=${order._id}&t=${checkoutToken}` });
  } catch (error) {
    return next(error);
  }
}

// Checks the one-time link; returns the order or null after replying.
async function loadCheckoutOrder(orderId, token, res, asJson) {
  const sendFail = (code, title, text) => (asJson ? res.status(code).json({ message: text }) : resultPage(res, code, false, title, text));
  const order = await Order.findById(orderId).select('+payment.checkoutToken').catch(() => null);
  const saved = order?.payment?.checkoutToken;
  const tokenOk = saved && typeof token === 'string' && token.length === saved.length && crypto.timingSafeEqual(Buffer.from(saved), Buffer.from(token));
  if (!order || !tokenOk) return sendFail(401, 'Link not valid', 'This payment link is not valid. Start the payment again from the app.') && null;
  if (order.paymentStatus === 'Paid') return sendFail(409, 'Already paid', 'This order is already paid.') && null;
  if (!PAYABLE.includes(order.status)) return sendFail(400, 'Cannot pay', 'This order can no longer be paid online.') && null;
  if (!order.payment.checkoutExpires || order.payment.checkoutExpires < new Date()) {
    return sendFail(410, 'Link expired', 'This payment link has expired. Start the payment again from the app.') && null;
  }
  return order;
}

// GET /api/payments/braintree/checkout?order=<id>&t=<token>  (phone's browser)
async function checkoutPage(req, res) {
  try {
    const order = await loadCheckoutOrder(req.query.order, req.query.t, res, false);
    if (!order) return undefined;
    const clientToken = await braintree.clientToken();
    const nonce = crypto.randomBytes(16).toString('base64');
    setCheckoutCsp(res, nonce);
    const amount = escapeHtml(Number(order.total).toLocaleString('en-PK'));
    const title = escapeHtml(`${order.quantity} × ${order.serviceName}`);
    return res.status(200).type('html').send(`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pay AALA Wraps order #${shortId(order._id)}</title>
<script nonce="${nonce}" src="https://js.braintreegateway.com/web/dropin/1.48.0/js/dropin.min.js"></script>
<style>body{font-family:system-ui,sans-serif;background:#f4f6fb;margin:0;padding:24px 16px;color:#0f172a}
.top{background:linear-gradient(135deg,#050B1F,#1463F3);color:#fff;border-radius:16px;padding:18px;max-width:460px;margin:0 auto 14px}
.top h1{margin:0;font-size:20px}.top p{margin:4px 0 0;opacity:.8;font-size:14px}
.card{background:#fff;border-radius:16px;padding:20px;max-width:460px;margin:0 auto;box-shadow:0 2px 12px rgba(0,0,0,.08)}
.amount{font-size:30px;font-weight:800;color:#1463F3;margin:6px 0}.muted{color:#64748b;font-size:14px;margin:0}
.badge{display:inline-block;background:#FEF3C7;color:#B45309;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;margin-top:6px}
button{width:100%;padding:14px;border:0;border-radius:12px;background:#1463F3;color:#fff;font-size:16px;font-weight:700;margin-top:8px}
button:disabled{opacity:.6}#msg{margin-top:12px;font-size:15px;text-align:center;color:#B91C1C}</style></head>
<body><div class="top"><h1>AALA Wraps</h1><p>Order #${shortId(order._id)} · ${title}</p></div>
<div class="card" id="card"><p class="muted">Total</p><div class="amount">Rs ${amount}</div>
<span class="badge">TEST PAYMENT · Braintree sandbox · use a test card</span>
<div id="dropin"></div><button id="pay" disabled>Loading…</button><div id="msg"></div></div>
<script nonce="${nonce}">
var btn=document.getElementById('pay'),msg=document.getElementById('msg'),label='Pay Rs ${amount}';
braintree.dropin.create({authorization:${JSON.stringify(clientToken)},container:'#dropin'},function(err,inst){
 if(err){msg.textContent='Could not load the card form: '+err.message;return;}
 btn.disabled=false;btn.textContent=label;
 btn.onclick=function(){btn.disabled=true;btn.textContent='Paying…';msg.textContent='';
  inst.requestPaymentMethod(function(e,payload){
   if(e){btn.disabled=false;btn.textContent=label;msg.textContent=e.message;return;}
   fetch('/api/payments/braintree/pay',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({order:${JSON.stringify(String(order._id))},t:${JSON.stringify(String(req.query.t))},nonce:payload.nonce})})
   .then(function(r){return r.json().then(function(d){return {ok:r.ok,d:d};});})
   .then(function(x){
    if(x.ok){var c=document.getElementById('card');c.innerHTML='';var h=document.createElement('div');h.style.textAlign='center';
     h.innerHTML='<div style="font-size:64px;color:#15803D">&#10004;</div><h2 style="color:#15803D;margin:4px 0">Payment successful</h2>';
     var p=document.createElement('p');p.className='muted';p.textContent='Transaction ID: '+x.d.transactionId;h.appendChild(p);
     var p2=document.createElement('p');p2.className='muted';p2.textContent='You can close this page and go back to the AALA Wraps app.';h.appendChild(p2);c.appendChild(h);}
    else{btn.disabled=false;btn.textContent='Try again';msg.textContent=x.d.message||'Payment failed';inst.clearSelectedPaymentMethod();}
   }).catch(function(){btn.disabled=false;btn.textContent='Try again';msg.textContent='Network error. Please try again.';});
  });};
});
</script></body></html>`);
  } catch (error) {
    console.error(error);
    return resultPage(res, error.status || 500, false, 'Something went wrong', error.status ? error.message : 'Please try again from the app.');
  }
}

// POST /api/payments/braintree/pay   Body: { order, t, nonce }
async function pay(req, res, next) {
  try {
    const { order: orderId, t, nonce } = req.body || {};
    if (typeof nonce !== 'string' || !nonce || nonce.length > 200) return res.status(400).json({ message: 'Card details are missing' });
    const order = await loadCheckoutOrder(orderId, t, res, true);
    if (!order) return undefined;

    // SECURITY: the amount is the quote total saved on the server.
    const result = await braintree.sale({ amountRupees: order.total, nonce, orderId: order._id });
    order.paymentMethod = 'Braintree';
    if (result.ok) order.paymentStatus = 'Paid';
    order.set('payment.txnRefNo', result.transactionId);
    order.set('payment.responseCode', result.status);
    order.set('payment.responseMessage', result.message);
    order.set('payment.paidAt', result.ok ? new Date() : null);
    if (result.ok) {
      order.set('payment.checkoutToken', null); // the link cannot be used again
      order.set('payment.checkoutExpires', null);
      order.statusHistory.push({ status: 'Paid online (test)', by: 'Customer' });
    }
    await order.save();
    return res.status(result.ok ? 200 : 402).json({
      message: result.ok ? 'Payment successful' : `Payment failed: ${result.message}`,
      transactionId: result.transactionId,
      status: result.status,
    });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    return next(error);
  }
}

module.exports = { status, startBraintree, checkoutPage, pay };
