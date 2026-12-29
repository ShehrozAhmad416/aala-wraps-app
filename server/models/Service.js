const mongoose = require('mongoose');
const { CATEGORIES } = require('../config/constants');

// What the shop offers. Prices are given per request as a quote (prices depend on size and device).
const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80, unique: true },
    category: { type: String, required: true, enum: { values: CATEGORIES, message: 'Unknown category' } },
    description: { type: String, trim: true, maxlength: 400, default: '' },
    icon: { type: String, default: 'pricetag' }, // Ionicons name shown in the app
    needsDevice: { type: Boolean, default: true }, // ask for the laptop/phone model
    needsDesign: { type: Boolean, default: true }, // show the design gallery
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Service', serviceSchema);
