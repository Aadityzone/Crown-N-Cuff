const jwt = require('jsonwebtoken');

const generateToken = (id, options = {}) => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be configured and at least 32 characters long');
  }

  const { tokenVersion = 0, role = 'customer' } = options;
  const expiresIn = role === 'admin' ? '12h' : '7d';

  return jwt.sign({ id, tv: tokenVersion }, secret, {
    expiresIn
  });
};

module.exports = generateToken;
