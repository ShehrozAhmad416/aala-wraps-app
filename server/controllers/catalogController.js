const Service = require('../models/Service');
const Design = require('../models/Design');
const User = require('../models/User');
const handleError = require('../utils/handleError');
const { CATEGORIES } = require('../config/constants');

// GET /api/catalog — everything the shop screen needs in one call
async function getCatalog(req, res) {
  try {
    const [services, designs] = await Promise.all([
      Service.find({ isActive: true }).sort({ category: 1, name: 1 }),
      Design.find({ isActive: true }).sort({ featured: -1, category: 1, name: 1 }),
    ]);
    return res.status(200).json({ categories: CATEGORIES, services, designs });
  } catch (error) {
    return handleError(res, error);
  }
}

// POST /api/catalog/services (owner)
async function createService(req, res) {
  try {
    const { name, category, description, icon, needsDevice, needsDesign } = req.body || {};
    const service = await Service.create({ name, category, description, icon, needsDevice, needsDesign });
    return res.status(201).json(service);
  } catch (error) {
    return handleError(res, error);
  }
}

// PATCH /api/catalog/services/:id (owner) — e.g. { isActive: false } to hide a service
async function updateService(req, res) {
  try {
    const allowed = ['name', 'category', 'description', 'icon', 'needsDevice', 'needsDesign', 'isActive'];
    const update = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => allowed.includes(k)));
    const service = await Service.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ message: 'Service not found' });
    return res.status(200).json(service);
  } catch (error) {
    return handleError(res, error);
  }
}

// GET /api/catalog/favorites (customer)
async function getFavorites(req, res) {
  try {
    const user = await User.findById(req.user._id).populate({ path: 'favorites', match: { isActive: true } });
    return res.status(200).json(user.favorites);
  } catch (error) {
    return handleError(res, error);
  }
}

// POST /api/catalog/favorites/:id  — toggles a design in the customer's favourites
async function toggleFavorite(req, res) {
  try {
    const design = await Design.findById(req.params.id);
    if (!design) return res.status(404).json({ message: 'Design not found' });
    const has = req.user.favorites.some((f) => String(f) === String(design._id));
    await User.updateOne({ _id: req.user._id }, has ? { $pull: { favorites: design._id } } : { $addToSet: { favorites: design._id } });
    return res.status(200).json({ designId: design._id, favorite: !has });
  } catch (error) {
    return handleError(res, error);
  }
}

module.exports = { getCatalog, createService, updateService, getFavorites, toggleFavorite };
