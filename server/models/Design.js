const mongoose = require('mongoose');
const { CATEGORIES } = require('../config/constants');

// Design gallery. A design either has a real photo of the shop's work (image)
// or is drawn in the app from its colours and pattern.
const designSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: String, required: true, enum: CATEGORIES },
    colors: {
      type: [String],
      validate: { validator: (v) => v.length >= 1 && v.length <= 3 && v.every((c) => /^#[0-9A-Fa-f]{6}$/.test(c)), message: '1 to 3 hex colours' },
    },
    pattern: { type: String, enum: ['solid', 'split', 'stripes', 'dots'], default: 'solid' },
    image: { type: String, default: null, match: [/^\/designs\/[a-z0-9-]+\.jpg$/, 'Invalid image path'] }, // served by the API
    tags: [{ type: String, trim: true, lowercase: true }],
    featured: { type: Boolean, default: false }, // shown in "Trending" on the shop screen
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Design', designSchema);
