const mongoose = require('mongoose');
const { ORDER_STATUSES, FINISHES, FULFILMENT } = require('../config/constants');

// A customer's quote request that becomes an order once the quote is accepted.
const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    serviceName: { type: String, required: true }, // snapshot, so renaming a service never rewrites old orders
    category: { type: String, required: true },
    design: { type: mongoose.Schema.Types.ObjectId, ref: 'Design', default: null },
    designName: { type: String, default: null },
    deviceModel: { type: String, trim: true, maxlength: 80, default: '' },
    finish: { type: String, enum: [...FINISHES, null], default: null },
    quantity: { type: Number, required: true, min: [1, 'Quantity must be at least 1'], max: [500, 'Quantity is too large'] },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    referenceImage: { type: String, default: null, select: false }, // data:image/jpeg;base64,... (loaded only on the detail route)
    hasReferenceImage: { type: Boolean, default: false },
    fulfilment: { type: String, enum: FULFILMENT, required: true },
    city: { type: String, trim: true, maxlength: 60, default: '' },
    address: { type: String, trim: true, maxlength: 250, default: '' },
    contactPhone: { type: String, trim: true, required: [true, 'Contact phone is required'] },
    status: { type: String, enum: ORDER_STATUSES, default: 'Requested' },
    quote: {
      price: { type: Number, min: 0, default: null }, // work price in rupees
      deliveryFee: { type: Number, min: 0, default: 0 },
      readyInDays: { type: Number, min: 0, default: null },
      note: { type: String, trim: true, maxlength: 300, default: '' },
      by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      at: { type: Date, default: null },
    },
    total: { type: Number, min: 0, default: null }, // price + deliveryFee, set by the server only
    paymentStatus: { type: String, enum: ['Unpaid', 'Paid'], default: 'Unpaid' }, // cash at pickup / COD
    paymentMethod: { type: String, enum: ['Cash', 'Braintree'], default: 'Cash' }, // Braintree = online test payment
    payment: {
      txnRefNo: { type: String, default: null },
      responseCode: { type: String, default: null },
      responseMessage: { type: String, default: null },
      paidAt: { type: Date, default: null },
      checkoutToken: { type: String, default: null, select: false }, // one-time checkout link
      checkoutExpires: { type: Date, default: null },
    },
    cancelReason: { type: String, trim: true, maxlength: 200, default: '' },
    statusHistory: [{ status: String, by: String, at: { type: Date, default: Date.now }, _id: false }],
  },
  { timestamps: true },
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
