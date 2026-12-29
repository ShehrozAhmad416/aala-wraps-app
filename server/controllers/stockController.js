const StockItem = require('../models/StockItem');
const handleError = require('../utils/handleError');

// GET /api/stock (staff/owner) — low stock first
async function getStock(req, res) {
  try {
    const items = await StockItem.find().sort({ name: 1 });
    items.sort((a, b) => Number(b.isLow) - Number(a.isLow));
    return res.status(200).json(items);
  } catch (error) {
    return handleError(res, error);
  }
}

// POST /api/stock (owner)
async function createItem(req, res) {
  try {
    const { name, type, unit, quantity, reorderLevel } = req.body || {};
    const item = await StockItem.create({ name, type, unit, quantity, reorderLevel });
    return res.status(201).json(item);
  } catch (error) {
    return handleError(res, error);
  }
}

// PATCH /api/stock/:id/adjust (staff/owner)  Body: { amount: -2, reason: "Used for order #A1B2" }
async function adjustItem(req, res) {
  try {
    const amount = Number(req.body?.amount);
    if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 10000) {
      return res.status(400).json({ message: 'Amount must be a whole number, not 0' });
    }
    const item = await StockItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Stock item not found' });
    if (item.quantity + amount < 0) return res.status(400).json({ message: `Only ${item.quantity} ${item.unit} left` });
    item.quantity += amount;
    item.lastChange = { by: req.user.name, amount, reason: String(req.body?.reason || '').slice(0, 120), at: new Date() };
    await item.save();
    return res.status(200).json(item);
  } catch (error) {
    return handleError(res, error);
  }
}

// PATCH /api/stock/:id (owner) — rename, change reorder level, etc.
async function updateItem(req, res) {
  try {
    const allowed = ['name', 'type', 'unit', 'reorderLevel'];
    const update = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => allowed.includes(k)));
    const item = await StockItem.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Stock item not found' });
    return res.status(200).json(item);
  } catch (error) {
    return handleError(res, error);
  }
}

// DELETE /api/stock/:id (owner)
async function deleteItem(req, res) {
  try {
    const item = await StockItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Stock item not found' });
    return res.status(200).json({ message: 'Deleted', id: item._id });
  } catch (error) {
    return handleError(res, error);
  }
}

module.exports = { getStock, createItem, adjustItem, updateItem, deleteItem };
