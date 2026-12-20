const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { recordAuditLog } = require('../utils/auditLogger');

const getAllowedAdminEmails = () => {
  const raw = process.env.ADMIN_EMAILS;
  if (!raw || !raw.trim()) return null;
  return raw
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
};

const protect = async (req, res, next) => {
  let token;

  // Prefer httpOnly cookie; keep Bearer fallback for API clients/tests
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    const expectedVersion = user.tokenVersion ?? 0;
    const tokenVersion = decoded.tv ?? 0;
    if (tokenVersion !== expectedVersion) {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('JWT Verification Error:', error.message);
    res.status(401).json({ message: 'Not authorized, token invalid or expired' });
  }
};

const admin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized as an admin' });
  }

  const allowedEmails = getAllowedAdminEmails();
  if (allowedEmails && !allowedEmails.includes(String(req.user.email || '').toLowerCase())) {
    console.warn(`[SECURITY_WARN] Non-allowlisted admin access attempt by ${req.user.email} (${req.user._id})`);
    recordAuditLog({
      req,
      action: 'blocked_non_allowlisted_admin',
      targetType: 'User',
      targetId: req.user._id,
      details: { email: req.user.email }
    });
    return res.status(403).json({ message: 'Admin access denied by server allowlist' });
  }

  next();
};

const optionalProtect = async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (user && (decoded.tv ?? 0) === (user.tokenVersion ?? 0)) {
      req.user = user;
    } else {
      req.user = null;
    }
  } catch (_) {
    req.user = null;
  }

  next();
};

module.exports = { protect, optionalProtect, admin };
