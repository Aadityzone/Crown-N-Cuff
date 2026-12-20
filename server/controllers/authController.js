const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
require('../models/Product'); // Ensure Product model is registered for .populate('wishlist')
const generateToken = require('../utils/generateToken');
const { sendPasswordResetEmail } = require('../services/emailService');

// Cookie options for both dev and production
const getCookieOptions = (role = 'customer') => {
  const isProduction = process.env.NODE_ENV === 'production';
  const maxAge = role === 'admin'
    ? 12 * 60 * 60 * 1000 // 12 hours for admins
    : 7 * 24 * 60 * 60 * 1000; // 7 days for customers

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction && process.env.CROSS_ORIGIN_COOKIES === 'true' ? 'none' : 'lax',
    maxAge
  };
};

const isStrongPassword = (password) =>
  typeof password === 'string' &&
  password.length >= 8 &&
  password.length <= 128 &&
  /[A-Za-z]/.test(password) &&
  /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);

const sanitizeUserPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  addresses: user.addresses,
  wishlist: user.wishlist
});

// Google OAuth client helper
let googleClientInstance = null;
let cachedClientId = null;

const getGoogleClient = () => {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId) {
    throw new Error('GOOGLE_CLIENT_ID is not configured in server environment');
  }
  if (!googleClientInstance || cachedClientId !== clientId) {
    googleClientInstance = new OAuth2Client(clientId);
    cachedClientId = clientId;
  }
  return { client: googleClientInstance, clientId };
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password, phone } = req.body;

  try {
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: 'Password must be 8–128 characters and include at least one letter and one number or symbol.'
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const userExists = await User.findOne({ email: normalizedEmail });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      phone: phone ? String(phone).trim() : ''
    });

    if (user) {
      const token = generateToken(user._id, {
        tokenVersion: user.tokenVersion,
        role: user.role
      });

      // Set httpOnly cookie only (never expose JWT in response body)
      res.cookie('token', token, getCookieOptions(user.role));

      res.status(201).json(sanitizeUserPayload(user));
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('[AUTH_ERROR] Register error:', error.message);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail })
      .select('+password')
      .populate('wishlist');

    if (user && user.lockUntil && user.lockUntil > Date.now()) {
      const minutesLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(429).json({
        message: `Account temporarily locked due to failed attempts. Try again in ${minutesLeft} minute(s).`
      });
    }

    if (user && (await user.matchPassword(String(password)))) {
      if (user.failedLoginAttempts > 0 || user.lockUntil) {
        user.failedLoginAttempts = 0;
        user.lockUntil = null;
        await user.save();
      }

      const token = generateToken(user._id, {
        tokenVersion: user.tokenVersion,
        role: user.role
      });

      // Set httpOnly cookie only
      res.cookie('token', token, getCookieOptions(user.role));

      res.json(sanitizeUserPayload(user));
    } else {
      if (user) {
        user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
        if (user.failedLoginAttempts >= 5) {
          user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        }
        await user.save();
      }
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('[AUTH_ERROR] Login error:', error.message);
    res.status(500).json({ message: 'Authentication failed. Please try again.' });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = async (req, res) => {
  const options = getCookieOptions();
  res.cookie('token', '', {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    expires: new Date(0),
    maxAge: 0
  });
  res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        addresses: user.addresses,
        wishlist: user.wishlist
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('[AUTH_ERROR] GetProfile error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile & address
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      user.name = req.body.name.trim();
    }

    if (req.body.phone !== undefined) {
      user.phone = String(req.body.phone).trim();
    }

    let passwordUpdated = false;
    if (req.body.password) {
      if (!req.body.currentPassword) {
        return res.status(400).json({ message: 'Current password is required to set a new password.' });
      }
      const isCurrentValid = await user.matchPassword(String(req.body.currentPassword));
      if (!isCurrentValid) {
        return res.status(401).json({ message: 'Current password is incorrect.' });
      }
      if (!isStrongPassword(req.body.password)) {
        return res.status(400).json({
          message: 'New password must be 8–128 characters and include at least one letter and one number or symbol.'
        });
      }
      user.password = req.body.password;
      user.tokenVersion = (user.tokenVersion || 0) + 1;
      passwordUpdated = true;
    }

    if (req.body.addresses !== undefined) {
      if (!Array.isArray(req.body.addresses) || req.body.addresses.length > 10) {
        return res.status(400).json({ message: 'Invalid addresses list (maximum 10 addresses).' });
      }
      user.addresses = req.body.addresses.map((addr) => ({
        street: String(addr?.street || '').trim(),
        city: String(addr?.city || '').trim(),
        state: String(addr?.state || '').trim(),
        postalCode: String(addr?.postalCode || '').trim(),
        country: String(addr?.country || 'India').trim(),
        isDefault: Boolean(addr?.isDefault)
      }));
    }

    const updatedUser = await user.save();

    if (passwordUpdated) {
      const freshToken = generateToken(updatedUser._id, {
        tokenVersion: updatedUser.tokenVersion,
        role: updatedUser.role
      });
      res.cookie('token', freshToken, getCookieOptions(updatedUser.role));
    }

    const populatedUser = await User.findById(updatedUser._id).populate('wishlist');
    res.json(sanitizeUserPayload(populatedUser));
  } catch (error) {
    console.error('[AUTH_ERROR] UpdateProfile error:', error.message);
    res.status(500).json({ message: 'Profile update failed. Please try again.' });
  }
};

// @desc    Login/Register with Google
// @route   POST /api/auth/google
// @access  Public
const googleAuth = async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    return res.status(400).json({
      message: 'Google credential is required'
    });
  }

  // 1. Verify server-side Google configuration
  let client, clientId;
  try {
    const setup = getGoogleClient();
    client = setup.client;
    clientId = setup.clientId;
  } catch (configErr) {
    console.error('[AUTH_ERROR] Google configuration missing:', configErr.message);
    return res.status(500).json({
      message: 'Google authentication is not configured on the server (missing GOOGLE_CLIENT_ID).'
    });
  }

  // 2. Verify Google ID token via google-auth-library
  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: clientId
    });
    payload = ticket.getPayload();
  } catch (verifyErr) {
    console.error('[AUTH_ERROR] Google token verification rejected:', verifyErr.message);
    return res.status(401).json({
      message: 'Invalid or expired Google credential'
    });
  }

  if (!payload) {
    return res.status(401).json({
      message: 'Invalid Google credential: empty payload'
    });
  }

  const {
    sub: googleId,
    email,
    name,
    email_verified,
    aud
  } = payload;

  // Strict audience check
  if (aud !== clientId) {
    console.error('[AUTH_ERROR] Google token audience mismatch');
    return res.status(401).json({
      message: 'Google token audience mismatch'
    });
  }

  // Verify email and email_verified status
  if (!email || !email_verified) {
    return res.status(401).json({
      message: 'Google account email is not verified'
    });
  }

  if (!googleId) {
    return res.status(401).json({
      message: 'Google account user ID (sub) is missing from credential'
    });
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    // 3. Find user by googleId
    let user = await User.findOne({ googleId });

    // 4. If not found by googleId, find by email to link accounts
    if (!user) {
      user = await User.findOne({ email: normalizedEmail });

      if (user) {
        // Prevent collision if already linked to a different Google account
        if (user.googleId && user.googleId !== googleId) {
          console.warn(`[AUTH_WARN] Email ${normalizedEmail} is already linked to another Google ID`);
          return res.status(409).json({
            message: 'This email is already linked to a different Google account.'
          });
        }

        // Safely link Google ID to existing email account
        user.googleId = googleId;
        if (!user.name && name) {
          user.name = name.trim();
        }
        await user.save();
        console.log(`[AUTH_INFO] Linked Google account for existing user: ${user._id}`);
      }
    }

    // 5. If user still does not exist, create a new customer
    if (!user) {
      const randomPassword = crypto.randomBytes(32).toString('hex');

      user = await User.create({
        name: (name && name.trim()) || 'Google User',
        email: normalizedEmail,
        googleId,
        password: randomPassword,
        role: 'customer',
        phone: ''
      });
      console.log(`[AUTH_INFO] Created new user via Google Sign-In: ${user._id}`);
    }

    // 6. Generate Crown & Cuff JWT
    const token = generateToken(user._id, {
      tokenVersion: user.tokenVersion,
      role: user.role
    });

    // 7. Set authentication cookie (httpOnly only)
    res.cookie('token', token, getCookieOptions(user.role));

    // 8. Return populated user data
    const populatedUser = await User.findById(user._id).populate('wishlist');

    return res.status(200).json(sanitizeUserPayload(populatedUser));

  } catch (dbError) {
    console.error('[AUTH_ERROR] Database error during Google auth:', dbError.message);
    return res.status(500).json({
      message: 'Database error during Google authentication. Please try again.'
    });
  }
};

// @desc    Request password reset link
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    if (!email) {
      return res.status(400).json({ message: 'Please enter your email address.' });
    }

    const user = await User.findOne({ email });
    const genericMsg = 'If an account with that email exists, a password reset link has been sent.';

    if (!user) {
      return res.status(200).json({ message: genericMsg });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save({ validateBeforeSave: false });

    const clientBase = (process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173')
      .split(',')[0]
      .trim()
      .replace(/\/$/, '');
    const resetUrl = `${clientBase}/reset-password/${rawToken}`;

    const mailResult = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl
    });

    if (!mailResult.sent && process.env.NODE_ENV !== 'production') {
      console.info(`[DEV PASSWORD RESET] Reset URL for ${user.email}: ${resetUrl}`);
    }

    return res.status(200).json({ message: genericMsg });
  } catch (error) {
    console.error('[AUTH_ERROR] Forgot password error:', error.message);
    return res.status(500).json({ message: 'Unable to process password reset request right now.' });
  }
};

// @desc    Reset password using token
// @route   POST /api/auth/reset-password/:token
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const rawToken = String(req.params?.token || '').trim();
    const { password } = req.body || {};

    if (!rawToken || !/^[a-f0-9]{64}$/i.test(rawToken)) {
      return res.status(400).json({ message: 'Invalid or expired password reset link.' });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: 'Password must be 8–128 characters and include at least one letter and one number or symbol.'
      });
    }

    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: new Date() }
    }).select('+resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired password reset link.' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.tokenVersion = (user.tokenVersion || 0) + 1; // Revoke all old JWT sessions
    await user.save();

    return res.status(200).json({ message: 'Password updated successfully. You can now sign in.' });
  } catch (error) {
    console.error('[AUTH_ERROR] Reset password error:', error.message);
    return res.status(500).json({ message: 'Unable to reset password. Please try again.' });
  }
};

module.exports = {
  registerUser,
  authUser,
  googleAuth,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  resetPassword
};
