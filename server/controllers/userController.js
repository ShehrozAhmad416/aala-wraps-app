const User = require('../models/User');
const handleError = require('../utils/handleError');
const { publicUser } = require('./authController');
const { EMAIL_REGEX, PASSWORD_REGEX, PK_MOBILE_REGEX } = require('../config/constants');

// GET /api/users/staff (owner)
async function listStaff(req, res) {
  try {
    const staff = await User.find({ role: 'staff' }).sort({ createdAt: -1 });
    return res.status(200).json(staff.map((u) => ({ ...publicUser(u), isActive: u.isActive })));
  } catch (error) {
    return handleError(res, error);
  }
}

// POST /api/users/staff (owner) — gives a shop worker their own login
async function createStaff(req, res) {
  try {
    const { name, email, phone, password } = req.body || {};
    if (!name || !String(name).trim()) return res.status(400).json({ message: 'Name is required' });
    if (!email || !EMAIL_REGEX.test(String(email).trim())) return res.status(400).json({ message: 'Enter a valid email' });
    if (phone && !PK_MOBILE_REGEX.test(String(phone).trim())) return res.status(400).json({ message: 'Phone must look like 03XX-XXXXXXX' });
    if (!password || !PASSWORD_REGEX.test(password)) {
      return res.status(400).json({ message: 'Password needs at least 8 characters with a letter and a number' });
    }
    if (await User.findOne({ email: String(email).trim().toLowerCase() })) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    const user = await User.create({ name: String(name).trim(), email, phone: phone ? String(phone).trim() : undefined, password, role: 'staff' });
    return res.status(201).json({ ...publicUser(user), isActive: user.isActive });
  } catch (error) {
    return handleError(res, error);
  }
}

// PATCH /api/users/staff/:id (owner)  Body: { isActive: false } switches a login off
async function setStaffActive(req, res) {
  try {
    if (typeof req.body?.isActive !== 'boolean') return res.status(400).json({ message: 'isActive must be true or false' });
    const user = await User.findOneAndUpdate({ _id: req.params.id, role: 'staff' }, { isActive: req.body.isActive }, { new: true });
    if (!user) return res.status(404).json({ message: 'Staff member not found' });
    return res.status(200).json({ ...publicUser(user), isActive: user.isActive });
  } catch (error) {
    return handleError(res, error);
  }
}

module.exports = { listStaff, createStaff, setStaffActive };
