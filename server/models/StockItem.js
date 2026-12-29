const mongoose = require('mongoose');
const { STOCK_TYPES } = require('../config/constants');

const stockItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80, unique: true },
    type: { type: String, enum: { values: STOCK_TYPES, message: 'Unknown stock type' }, required: true },
    unit: { type: String, trim: true, maxlength: 20, default: 'pcs' }, // pcs, sheets, metres, rolls
    quantity: { type: Number, required: true, min: [0, 'Stock cannot go below 0'] },
    reorderLevel: { type: Number, min: 0, default: 5 }, // show "Low stock" at or below this
    lastChange: {
      by: { type: String, default: null },
      amount: { type: Number, default: 0 },
      reason: { type: String, default: '' },
      at: { type: Date, default: null },
    },
  },
  { timestamps: true },
);

stockItemSchema.virtual('isLow').get(function isLow() {
  return this.quantity <= this.reorderLevel;
});
stockItemSchema.set('toJSON', { virtuals: true, transform: (_d, r) => { delete r.__v; delete r.id; return r; } });

module.exports = mongoose.model('StockItem', stockItemSchema);
