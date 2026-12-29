const jwt = require('jsonwebtoken');
const User = require('../models/User');
const handleError = require('../utils/handleError');
const { EMAIL_REGEX, PASSWORD_REGEX, PK_MOBILE_REGEX } = require('../config/constants');

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

const signToken = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role });

// POST /api/auth/register — customers only. Staff accounts are created by the owner.
async function register(req, res) {
  try {
    const { name, email, phone, password } = req.body || {};
    if (!name || !String(name).trim()) return res.status(400).json({ message: 'Name is required' });
    if (!email || !EMAIL_REGEX.test(String(email).trim())) return res.status(400).json({ message: 'Enter a valid email' });
    if (!phone || !PK_MOBILE_REGEX.test(String(phone).trim())) return res.status(400).json({ message: 'Phone must look like 03XX-XXXXXXX' });
    if (!password || !PASSWORD_REGEX.test(password)) {
      return res.status(400).json({ message: 'Password needs at least 8 characters with a letter and a number' });
    }
    const exists = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (exists) return res.status(409).json({ message: 'An account with this email already exists' });

    // SECURITY: role is fixed to "customer" here, whatever the request body says.
    const user = await User.create({ name: String(name).trim(), email, phone: String(phone).trim(), password, role: 'customer' });
    return res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    return handleError(res, error);
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password +failedLogins +lockUntil');

    if (user?.lockUntil && user.lockUntil > new Date()) {
      const mins = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(423).json({ message: `Too many wrong passwords. Try again in ${mins} minute(s).` });
    }
    if (!user || !user.isActive || !(await user.matchPassword(password))) {
      if (user) {
        user.failedLogins = (user.failedLogins || 0) + 1;
        if (user.failedLogins >= MAX_FAILED) {
          user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60000);
          user.failedLogins = 0;
        }
        await user.save();
      }
      // Same message for unknown email and wrong password, so emails can't be guessed.
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.failedLogins || user.lockUntil) {
      user.failedLogins = 0;
      user.lockUntil = null;
      await user.save();
    }
    return res.status(200).json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    return handleError(res, error);
  }
}

// GET /api/auth/me
function me(req, res) {
  return res.status(200).json({ user: publicUser(req.user) });
}

module.exports = { register, login, me, publicUser };
