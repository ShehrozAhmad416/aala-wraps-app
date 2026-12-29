const jwt = require('jsonwebtoken');
const User = require('../models/User');

// protect: checks "Authorization: Bearer <token>" and puts the user in req.user.
async function protect(req, res, next) {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) return res.status(401).json({ message: 'Please log in first.' });

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch (err) {
      return res.status(401).json({ message: err.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid session. Please log in again.' });
    }

    const user = await User.findById(payload.id);
    if (!user || !user.isActive) return res.status(401).json({ message: 'This account is not active.' });
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

// allowRoles('staff', 'owner') — authorization: who may use a route (must run after protect).
const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) return res.status(403).json({ message: 'You do not have permission for this.' });
  return next();
};

module.exports = { protect, allowRoles };
