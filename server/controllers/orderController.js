const mongoose = require('mongoose');
const Order = require('../models/Order');
const Service = require('../models/Service');
const Design = require('../models/Design');
const handleError = require('../utils/handleError');
const {
  FINISHES,
  FULFILMENT,
  ORDER_STATUSES,
  STAFF_TRANSITIONS,
  PK_MOBILE_REGEX,
  MAX_REFERENCE_IMAGE_BYTES,
} = require('../config/constants');

const isShop = (user) => user.role === 'staff' || user.role === 'owner';
const who = (user) => `${user.role}:${user.name}`;

// Customers may only see their own orders; staff/owner see all.
async function findVisibleOrder(req, res, { withImage = false } = {}) {
  let query = Order.findById(req.params.id).populate('user', 'name email phone');
  if (withImage) query = query.select('+referenceImage');
  const order = await query;
  if (!order) {
    res.status(404).json({ message: 'Order not found' });
    return null;
  }
  if (!isShop(req.user) && String(order.user._id) !== String(req.user._id)) {
    res.status(404).json({ message: 'Order not found' }); // 404, not 403: don't reveal other people's order ids
    return null;
  }
  return order;
}

// POST /api/orders (customer) — a quote request
async function createOrder(req, res) {
  try {
    const b = req.body || {};
    if (!mongoose.isValidObjectId(b.serviceId)) return res.status(400).json({ message: 'Choose a service' });
    const service = await Service.findOne({ _id: b.serviceId, isActive: true });
    if (!service) return res.status(404).json({ message: 'This service is not available' });

    let design = null;
    if (b.designId) {
      if (!mongoose.isValidObjectId(b.designId)) return res.status(400).json({ message: 'Invalid design' });
      design = await Design.findOne({ _id: b.designId, isActive: true });
      if (!design) return res.status(404).json({ message: 'This design is not available' });
    }
    if (service.needsDevice && (!b.deviceModel || !String(b.deviceModel).trim())) {
      return res.status(400).json({ message: 'Enter your device model, e.g. HP EliteBook 840 G5' });
    }
    if (b.finish && !FINISHES.includes(b.finish)) return res.status(400).json({ message: 'Unknown finish' });
    const quantity = Number(b.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 500) {
      return res.status(400).json({ message: 'Quantity must be a whole number from 1 to 500' });
    }
    if (!FULFILMENT.includes(b.fulfilment)) return res.status(400).json({ message: 'Choose Pickup or Delivery' });
    if (b.fulfilment === 'Delivery' && (!b.city || !b.address)) {
      return res.status(400).json({ message: 'City and address are needed for delivery' });
    }
    const contactPhone = String(b.contactPhone || req.user.phone || '').trim();
    if (!PK_MOBILE_REGEX.test(contactPhone)) return res.status(400).json({ message: 'Phone must look like 03XX-XXXXXXX' });

    let referenceImage = null;
    if (b.referenceImage) {
      // SECURITY: only small JPEG/PNG data URLs are accepted
      const cleaned = String(b.referenceImage).replace(/\s/g, ''); // remove line breaks some phones add
      const m = /^data:image\/(jpeg|png|jpg);base64,([A-Za-z0-9+/=]+)$/.exec(cleaned);
      if (!m) return res.status(400).json({ message: 'The photo must be a JPEG or PNG image' });
      if (Buffer.byteLength(m[2], 'base64') > MAX_REFERENCE_IMAGE_BYTES) {
        return res.status(413).json({ message: 'The photo is too large (max 400 KB). Choose a smaller one.' });
      }
      referenceImage = `data:image/${m[1] === 'png' ? 'png' : 'jpeg'};base64,${m[2]}`;
    }

    const order = await Order.create({
      user: req.user._id,
      service: service._id,
      serviceName: service.name,
      category: service.category,
      design: design?._id || null,
      designName: design?.name || null,
      deviceModel: String(b.deviceModel || '').trim(),
      finish: b.finish || null,
      quantity,
      notes: String(b.notes || '').trim(),
      referenceImage,
      hasReferenceImage: Boolean(referenceImage),
      fulfilment: b.fulfilment,
      city: b.fulfilment === 'Delivery' ? String(b.city).trim() : '',
      address: b.fulfilment === 'Delivery' ? String(b.address).trim() : '',
      contactPhone,
      statusHistory: [{ status: 'Requested', by: who(req.user) }],
    });
    const json = order.toJSON();
    delete json.referenceImage; // don't echo the photo back
    return res.status(201).json(json);
  } catch (error) {
    return handleError(res, error);
  }
}

// GET /api/orders/my (customer)
async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (error) {
    return handleError(res, error);
  }
}

// GET /api/orders?status=Requested (staff/owner)
async function getAllOrders(req, res) {
  try {
    const filter = {};
    if (req.query.status) {
      if (!ORDER_STATUSES.includes(req.query.status)) return res.status(400).json({ message: 'Unknown status' });
      filter.status = req.query.status;
    }
    const orders = await Order.find(filter).populate('user', 'name phone').sort({ createdAt: -1 }).limit(200);
    return res.status(200).json(orders);
  } catch (error) {
    return handleError(res, error);
  }
}

// GET /api/orders/:id — full detail including the reference photo
async function getOrder(req, res) {
  try {
    const order = await findVisibleOrder(req, res, { withImage: true });
    if (!order) return undefined;
    return res.status(200).json(order);
  } catch (error) {
    return handleError(res, error);
  }
}

// PATCH /api/orders/:id/quote (staff/owner)  Body: { price, deliveryFee?, readyInDays?, note? }
async function sendQuote(req, res) {
  try {
    const order = await findVisibleOrder(req, res);
    if (!order) return undefined;
    if (!['Requested', 'Quoted'].includes(order.status)) {
      return res.status(400).json({ message: `A quote can't be sent when the order is ${order.status}` });
    }
    const price = Number(req.body?.price);
    const deliveryFee = order.fulfilment === 'Delivery' ? Number(req.body?.deliveryFee || 0) : 0;
    const readyInDays = req.body?.readyInDays === undefined || req.body?.readyInDays === '' ? null : Number(req.body.readyInDays);
    if (!Number.isFinite(price) || price <= 0) return res.status(400).json({ message: 'Price must be more than 0' });
    if (!Number.isFinite(deliveryFee) || deliveryFee < 0) return res.status(400).json({ message: 'Delivery fee cannot be negative' });
    if (readyInDays !== null && (!Number.isInteger(readyInDays) || readyInDays < 0 || readyInDays > 60)) {
      return res.status(400).json({ message: 'Ready in days must be 0 to 60' });
    }

    order.quote = {
      price: Math.round(price),
      deliveryFee: Math.round(deliveryFee),
      readyInDays,
      note: String(req.body?.note || '').trim().slice(0, 300),
      by: req.user._id,
      at: new Date(),
    };
    order.total = order.quote.price + order.quote.deliveryFee; // the server always calculates the total
    order.status = 'Quoted';
    order.statusHistory.push({ status: 'Quoted', by: who(req.user) });
    await order.save();
    return res.status(200).json(order);
  } catch (error) {
    return handleError(res, error);
  }
}

// PATCH /api/orders/:id/respond (customer)  Body: { accept: true|false, reason? }
async function respondToQuote(req, res) {
  try {
    const order = await findVisibleOrder(req, res);
    if (!order) return undefined;
    if (String(order.user._id) !== String(req.user._id)) return res.status(403).json({ message: 'Only the customer can respond' });
    if (order.status !== 'Quoted') return res.status(400).json({ message: 'There is no quote to respond to' });

    const accept = req.body?.accept === true;
    order.status = accept ? 'Confirmed' : 'Cancelled';
    if (!accept) order.cancelReason = String(req.body?.reason || 'Customer declined the quote').slice(0, 200);
    order.statusHistory.push({ status: order.status, by: who(req.user) });
    await order.save();
    return res.status(200).json(order);
  } catch (error) {
    return handleError(res, error);
  }
}

// PATCH /api/orders/:id/cancel (customer, only before a quote is accepted)
async function cancelOrder(req, res) {
  try {
    const order = await findVisibleOrder(req, res);
    if (!order) return undefined;
    if (String(order.user._id) !== String(req.user._id)) return res.status(403).json({ message: 'Only the customer can cancel' });
    if (!['Requested', 'Quoted'].includes(order.status)) {
      return res.status(400).json({ message: 'Work has started. Please call the shop to change this order.' });
    }
    order.status = 'Cancelled';
    order.cancelReason = String(req.body?.reason || 'Cancelled by customer').slice(0, 200);
    order.statusHistory.push({ status: 'Cancelled', by: who(req.user) });
    await order.save();
    return res.status(200).json(order);
  } catch (error) {
    return handleError(res, error);
  }
}

// PATCH /api/orders/:id/status (staff/owner)  Body: { status, paid? }
async function updateStatus(req, res) {
  try {
    const order = await findVisibleOrder(req, res);
    if (!order) return undefined;
    const { status } = req.body || {};
    if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ message: 'Unknown status' });
    if (!STAFF_TRANSITIONS[order.status].includes(status)) {
      return res.status(400).json({ message: `Can't move an order from ${order.status} to ${status}` });
    }
    order.status = status;
    if (status === 'Completed') order.paymentStatus = 'Paid'; // cash collected at pickup / on delivery
    if (status === 'Cancelled') order.cancelReason = String(req.body?.reason || 'Cancelled by shop').slice(0, 200);
    order.statusHistory.push({ status, by: who(req.user) });
    await order.save();
    return res.status(200).json(order);
  } catch (error) {
    return handleError(res, error);
  }
}

module.exports = { createOrder, getMyOrders, getAllOrders, getOrder, sendQuote, respondToQuote, cancelOrder, updateStatus };
