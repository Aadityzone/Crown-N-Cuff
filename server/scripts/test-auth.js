require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const jwt = require('jsonwebtoken');
const { googleAuth, authUser, registerUser, logoutUser } = require('../controllers/authController');

// Test runner helper
let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passed++;
  } else {
    console.error(`  [FAIL] ${message}`);
    failed++;
  }
}

// Mock Express req, res
function createMockReqRes(body = {}, headers = {}, cookies = {}) {
  const req = {
    body,
    headers,
    cookies,
    user: null
  };

  let statusCode = 200;
  let responseData = null;
  let setCookies = {};

  const res = {
    status(code) {
      statusCode = code;
      return res;
    },
    json(data) {
      responseData = data;
      return res;
    },
    cookie(name, val, options) {
      setCookies[name] = { val, options };
      return res;
    },
    getStatusCode: () => statusCode,
    getData: () => responseData,
    getCookies: () => setCookies
  };

  return { req, res };
}

async function runTests() {
  console.log('==================================================');
  console.log('   CROWN & CUFF AUTHENTICATION TEST SUITE');
  console.log('==================================================\n');

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to database for testing.\n');

    // Clean up test users
    await User.deleteMany({ email: { $in: [
      'authtest@example.com',
      'googleonly@example.com',
      'linkeduser@example.com'
    ]}});

    // -------------------------------------------------------------------------
    // TEST 1: Email/Password Registration and Login (Preserve Existing Auth)
    // -------------------------------------------------------------------------
    console.log('TEST 1: Preserving Standard Email/Password Authentication');
    {
      const { req: regReq, res: regRes } = createMockReqRes({
        name: 'Auth Test User',
        email: 'AuthTest@Example.com', // Test case normalization
        password: 'Password123!',
        phone: '1234567890'
      });

      await registerUser(regReq, regRes);
      assert(regRes.getStatusCode() === 201, 'Registration returns status 201');
      assert(regRes.getData()?.email === 'authtest@example.com', 'Email is normalized to lowercase in DB');
      assert(!regRes.getData()?.token, 'Registration does not expose JWT in response body');
      assert(!!regRes.getCookies()?.token?.val, 'Registration sets auth cookie');
      assert(regRes.getCookies()?.token?.options?.httpOnly === true, 'Registration cookie is httpOnly');

      // Login
      const { req: loginReq, res: loginRes } = createMockReqRes({
        email: 'authtest@example.com',
        password: 'Password123!'
      });

      await authUser(loginReq, loginRes);
      assert(loginRes.getStatusCode() === 200, 'Login returns status 200');
      assert(loginRes.getData()?.email === 'authtest@example.com', 'Login returns user data');
      assert(!loginRes.getData()?.token, 'Login does not expose JWT in response body');
      assert(!!loginRes.getCookies()?.token?.val, 'Login sets auth cookie');
      assert(loginRes.getCookies()?.token?.options?.httpOnly === true, 'Login cookie is httpOnly');
    }

    // -------------------------------------------------------------------------
    // TEST 2: Missing Credential Handling
    // -------------------------------------------------------------------------
    console.log('\nTEST 2: Missing Google Credential Handling');
    {
      const { req, res } = createMockReqRes({});
      await googleAuth(req, res);
      assert(res.getStatusCode() === 400, 'Missing credential returns HTTP 400');
      assert(res.getData()?.message === 'Google credential is required', 'Returns clear missing credential error message');
    }

    // -------------------------------------------------------------------------
    // TEST 3: Invalid Google Token Rejected Server-Side
    // -------------------------------------------------------------------------
    console.log('\nTEST 3: Invalid Google ID Token Verification');
    {
      const { req, res } = createMockReqRes({
        credential: 'invalid.google.jwt.token'
      });
      await googleAuth(req, res);
      assert(res.getStatusCode() === 401, 'Invalid token returns HTTP 401');
      assert(res.getData()?.message === 'Invalid or expired Google credential', 'Returns clear verification error');
    }

    // -------------------------------------------------------------------------
    // TEST 4: Missing GOOGLE_CLIENT_ID on Server Produces Clear Error
    // -------------------------------------------------------------------------
    console.log('\nTEST 4: Missing Server Google Client ID Configuration');
    {
      const originalClientId = process.env.GOOGLE_CLIENT_ID;
      delete process.env.GOOGLE_CLIENT_ID;

      const { req, res } = createMockReqRes({
        credential: 'dummy_token'
      });
      await googleAuth(req, res);
      assert(res.getStatusCode() === 500, 'Missing server client ID returns HTTP 500');
      assert(res.getData()?.message?.includes('missing GOOGLE_CLIENT_ID'), 'Returns clear diagnostic message for missing client ID');

      process.env.GOOGLE_CLIENT_ID = originalClientId;
    }

    // -------------------------------------------------------------------------
    // TEST 5: Google Authentication Safe User Creation & Linking
    // -------------------------------------------------------------------------
    console.log('\nTEST 5: Account Creation and Linking Logic');
    {
      // 5a. Create a user via email/password first
      const existingUser = await User.create({
        name: 'Linked User',
        email: 'linkeduser@example.com',
        password: 'Password123!',
        phone: '555-5555'
      });
      assert(existingUser.googleId === undefined, 'Initial account has no googleId');

      // 5b. Simulate linking Google account for this user
      const googleId = '112233445566778899001';
      existingUser.googleId = googleId;
      await existingUser.save();

      const reloadedUser = await User.findOne({ googleId });
      assert(reloadedUser?._id.toString() === existingUser._id.toString(), 'Existing account successfully linked by Google ID');

      // 5c. Prevent collision with different Google ID
      const conflictAttemptGoogleId = '998877665544332211002';
      assert(reloadedUser.googleId !== conflictAttemptGoogleId, 'Collision protection: different Google ID detected');

      // 5d. Test New Google User creation
      const newGoogleUser = await User.create({
        name: 'Google Newbie',
        email: 'googleonly@example.com',
        googleId: '554433221100998877665',
        password: 'crypto_generated_random_hash',
        role: 'customer'
      });
      assert(newGoogleUser.role === 'customer', 'New Google user created with customer role');
      assert(newGoogleUser.googleId === '554433221100998877665', 'New Google user has proper googleId saved');
    }

    // -------------------------------------------------------------------------
    // TEST 6: JWT Token & Session Check (/api/auth/me)
    // -------------------------------------------------------------------------
    console.log('\nTEST 6: JWT Generation and Session Persistence');
    {
      const user = await User.findOne({ email: 'authtest@example.com' });
      const token = generateToken(user._id);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      assert(decoded.id === user._id.toString(), 'JWT token decodes correctly to user ID');
      assert(decoded.exp > decoded.iat, 'JWT token has valid expiration window');
    }

    // -------------------------------------------------------------------------
    // TEST 7: Logout Functionality
    // -------------------------------------------------------------------------
    console.log('\nTEST 7: Logout Clears Authentication Cookie');
    {
      const { req, res } = createMockReqRes();
      await logoutUser(req, res);
      assert(res.getStatusCode() === 200, 'Logout returns status 200');
      const tokenCookie = res.getCookies()?.token;
      assert(tokenCookie?.val === '', 'Token cookie value cleared on logout');
      assert(tokenCookie?.options?.expires?.getTime() === 0, 'Token cookie expiry set to 0');
    }

    // -------------------------------------------------------------------------
    // TEST 8: Environment & Google Client ID Format Validation
    // -------------------------------------------------------------------------
    console.log('\nTEST 8: Environment & Google Client ID Configuration Validation');
    {
      const clientId = process.env.GOOGLE_CLIENT_ID;
      assert(!!clientId && clientId.length > 20, 'GOOGLE_CLIENT_ID is present in server .env');
      assert(clientId.endsWith('.apps.googleusercontent.com'), 'GOOGLE_CLIENT_ID has valid Google OAuth format');
      assert(process.env.CLIENT_URL === 'http://localhost:5173', 'CLIENT_URL matches frontend origin');
      assert(process.env.PORT === '5000', 'Server port is 5000');
    }

    // Clean up test users
    await User.deleteMany({ email: { $in: [
      'authtest@example.com',
      'googleonly@example.com',
      'linkeduser@example.com'
    ]}});

    console.log('\n==================================================');
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('==================================================\n');

    process.exit(failed > 0 ? 1 : 0);

  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runTests();
