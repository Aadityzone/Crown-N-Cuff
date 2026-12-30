const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const envPath = path.resolve(__dirname, '../.env');

dotenv.config({ path: envPath });

const express = require('express');
const compression = require('compression');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { aiAndBotBlocker, bruteForceTracker } = require('./middleware/securityMiddleware');
const notificationRoutes = require('./routes/notificationRoutes');

// Route imports
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const shippingRoutes = require('./routes/shippingRoutes');
const couponRoutes = require('./routes/couponRoutes');

// Connect to Database
connectDB();

const app = express();
app.set('trust proxy', 1);
app.use(compression());

// Security HTTP headers
app.use(helmet({
  crossOriginResourcePolicy: false, // Allow loading images from backend locally
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' }, // Allow Razorpay 3DS & Google Sign-In popups
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://checkout.razorpay.com', 'https://cdn.razorpay.com', 'https://accounts.google.com', 'https://apis.google.com', 'https://www.gstatic.com'],
      workerSrc: ["'self'", 'blob:'],
      frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com', 'https://*.razorpay.com', 'https://accounts.google.com'],
      connectSrc: ["'self'", 'https://api.razorpay.com', 'https://lumberjack.razorpay.com', 'https://*.razorpay.com', 'https://accounts.google.com', 'https://www.gstatic.com', 'https://fcm.googleapis.com', 'https://fcmregistrations.googleapis.com', 'https://firebaseinstallations.googleapis.com'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com', 'https://images.unsplash.com', 'https://lh3.googleusercontent.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com']
    }
  } : false
}));

// CORS Configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5000',
  'http://127.0.0.1:5000'
];

if (process.env.CLIENT_URL) {
  process.env.CLIENT_URL.split(',').forEach(origin => {
    const trimmed = origin.trim().replace(/\/$/, '');
    if (trimmed && !allowedOrigins.includes(trimmed)) {
      allowedOrigins.push(trimmed);
    }
  });
}

if (process.env.RENDER_EXTERNAL_URL) {
  const renderOrigin = process.env.RENDER_EXTERNAL_URL.trim().replace(/\/$/, '');
  if (renderOrigin && !allowedOrigins.includes(renderOrigin)) {
    allowedOrigins.push(renderOrigin);
  }
}

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const normalizedOrigin = origin.replace(/\/$/, '');
    if (allowedOrigins.indexOf(normalizedOrigin) !== -1 || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy does not allow access from origin: ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
};
app.use(cors(corsOptions));

// Body Parser & Cookies (bounded payload sizes + preserve rawBody for Razorpay webhooks)
app.use(express.json({
  limit: '100kb',
  verify: (req, res, buf) => {
    if (req.originalUrl && req.originalUrl.startsWith('/api/orders/webhook/')) {
      req.rawBody = buf;
    }
  }
}));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cookieParser());

// Anti-AI-agent, scanner trap, exploit payload blocker & brute-force IP ban tracker
app.use(aiAndBotBlocker);
app.use('/api', bruteForceTracker);
app.use('/api', (req, res, next) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  next();
});

// Recursive NoSQL operator & prototype pollution sanitizer
const sanitizeInput = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizeInput);
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (
        key.startsWith('$') ||
        key.includes('.') ||
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype'
      ) {
        continue;
      }
      clean[key] = sanitizeInput(val);
    }
    return clean;
  }
  return value;
};

app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeInput(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    const sanitizedQuery = sanitizeInput(req.query);
    for (const key of Object.keys(req.query)) {
      if (!(key in sanitizedQuery)) {
        delete req.query[key];
      } else {
        const val = sanitizedQuery[key];
        // Prevent HTTP parameter pollution on scalar query parameters
        req.query[key] = Array.isArray(val) ? val[val.length - 1] : val;
      }
    }
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeInput(req.params);
  }
  next();
});

// Origin / CSRF guard for cookie-authenticated mutating requests
app.use('/api', (req, res, next) => {
  const mutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  if (!mutating || req.path.startsWith('/shipping/webhook/') || req.path.startsWith('/orders/webhook/')) {
    return next();
  }

  const origin = req.headers.origin;
  if (origin) {
    const normalized = origin.replace(/\/$/, '');
    if (allowedOrigins.includes(normalized)) {
      return next();
    }
    return res.status(403).json({ message: 'Forbidden origin' });
  }

  // In production, require a matching Origin/Referer when relying on cookies without Bearer header
  if (process.env.NODE_ENV === 'production' && req.cookies?.token && !req.headers.authorization) {
    const referer = req.headers.referer;
    if (referer) {
      try {
        const refOrigin = new URL(referer).origin;
        if (allowedOrigins.includes(refOrigin)) {
          return next();
        }

      } catch (_) { }
    }
    return res.status(403).json({ message: 'Missing or invalid request origin' });
  }

  next();
});

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path.startsWith('/orders/webhook/') || req.path.startsWith('/shipping/webhook/'),
  message: { message: 'Too many requests from this IP, please try again after 15 minutes.' }
});
app.use('/api', limiter);

// Serve static images folder with long browser cache headers
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '30d' }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/shipping', shippingRoutes);
app.use('/api/coupons', couponRoutes);

// Health check for Render / uptime monitors
app.get('/api/health', (req, res) => {
  res.status(200).json({
    ok: true,
    env: process.env.NODE_ENV || 'development',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Dynamic XML sitemap for Google Search Console (auto-includes all products)
app.get('/sitemap.xml', async (req, res) => {
  try {
    const Product = require('./models/Product');
    const baseUrl = (
      process.env.CLIENT_URL ||
      process.env.RENDER_EXTERNAL_URL ||
      'https://crown-n-cuff.onrender.com'
    )
      .split(',')[0]
      .trim()
      .replace(/\/$/, '');

    const staticPaths = [
      { path: '/', priority: '1.0', changefreq: 'daily' },
      { path: '/shop', priority: '0.9', changefreq: 'daily' },
      { path: '/watches', priority: '0.9', changefreq: 'daily' },
      { path: '/sunglasses', priority: '0.9', changefreq: 'daily' },
      { path: '/perfumes', priority: '0.8', changefreq: 'weekly' },
      { path: '/about-us', priority: '0.6', changefreq: 'monthly' },
      { path: '/contact-us', priority: '0.6', changefreq: 'monthly' },
      { path: '/faq', priority: '0.5', changefreq: 'monthly' },
      { path: '/shipping-policy', priority: '0.4', changefreq: 'monthly' },
      { path: '/refund-policy', priority: '0.4', changefreq: 'monthly' },
      { path: '/privacy-policy', priority: '0.4', changefreq: 'monthly' },
      { path: '/terms-conditions', priority: '0.4', changefreq: 'monthly' },
      { path: '/track-order', priority: '0.4', changefreq: 'monthly' }
    ];

    const products = await Product.find({}, { slug: 1, updatedAt: 1 }).lean();

    const escapeXml = (str) =>
      String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');

    const staticUrls = staticPaths
      .map(
        (u) =>
          `  <url><loc>${escapeXml(baseUrl + u.path)}</loc><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
      )
      .join('\n');

    const productUrls = products
      .filter((p) => p.slug)
      .map((p) => {
        const lastmod = p.updatedAt ? new Date(p.updatedAt).toISOString().split('T')[0] : '';
        return `  <url><loc>${escapeXml(`${baseUrl}/products/${p.slug}`)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}<changefreq>weekly</changefreq><priority>0.8</priority></url>`;
      })
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${staticUrls}\n${productUrls}\n</urlset>`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.status(200).send(xml);
  } catch (err) {
    console.error('Sitemap error:', err.message);
    res.status(500).send('Unable to generate sitemap');
  }
});

// Serve robots.txt explicitly with HTTP 200 and text/plain content type
app.get('/robots.txt', (req, res) => {
  const robotsPath = path.resolve(__dirname, '../client/public/robots.txt');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  if (fs.existsSync(robotsPath)) {
    return res.status(200).sendFile(robotsPath);
  }
  const baseUrl = (
    process.env.CLIENT_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    'https://crown-n-cuff.onrender.com'
  )
    .split(',')[0]
    .trim()
    .replace(/\/$/, '');
  return res.status(200).send(
    `User-agent: *\nAllow: /\nAllow: /api/products\nDisallow: /admin\nDisallow: /api/\nDisallow: /checkout\nDisallow: /my-account\nDisallow: /cart\nDisallow: /wishlist\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

// Serve built React frontend in production (single-service deployment on Render)
const clientDistPath = path.resolve(__dirname, '../client/dist');
const shouldServeClient = process.env.NODE_ENV === 'production' || process.env.SERVE_CLIENT === 'true';
const indexHtmlPath = path.join(clientDistPath, 'index.html');

const escapeHtmlAttr = (str) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const injectSeoIntoHtml = (html, { title, description, canonicalUrl, ogImage, robots = 'index, follow', ogType = 'website' }) => {
  let out = html;
  if (title) {
    out = out.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtmlAttr(title)}</title>`);
    out = out.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`);
    out = out.replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`);
  }
  if (description) {
    out = out.replace(/<meta name="description" content="[^"]*"\s*\/?>/i, `<meta name="description" content="${escapeHtmlAttr(description)}" />`);
    out = out.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`);
    out = out.replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`);
  }
  if (canonicalUrl) {
    out = out.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`);
    out = out.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`);
  }
  if (ogImage) {
    out = out.replace(/<meta property="og:image" content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`);
    out = out.replace(/<meta name="twitter:image" content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`);
  }
  out = out.replace(/<meta property="og:type" content="[^"]*"\s*\/?>/i, `<meta property="og:type" content="${escapeHtmlAttr(ogType)}" />`);
  out = out.replace(/<meta name="robots" content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${escapeHtmlAttr(robots)}" />`);
  return out;
};

if (shouldServeClient && fs.existsSync(indexHtmlPath)) {
  const cachedIndexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  app.use(express.static(clientDistPath, { maxAge: '1d', index: false }));
  app.get('*', async (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    try {
      const baseUrl = (
        process.env.CLIENT_URL ||
        process.env.RENDER_EXTERNAL_URL ||
        'https://crown-n-cuff.onrender.com'
      )
        .split(',')[0]
        .trim()
        .replace(/\/$/, '');

      const cleanPath = req.path === '/' ? '/' : req.path.replace(/\/+$/, '');
      const privatePrefixes = ['/admin', '/checkout', '/my-account', '/cart', '/wishlist', '/login', '/register', '/reset-password'];
      const isPrivate = privatePrefixes.some((p) => cleanPath.startsWith(p));

      if (cleanPath.startsWith('/products/')) {
        const slug = decodeURIComponent(cleanPath.slice('/products/'.length).split('/')[0] || '');
        if (slug) {
          const Product = require('./models/Product');
          const product = await Product.findOne(
            { slug },
            { name: 1, description: 1, price: 1, discountPrice: 1, images: 1 }
          ).lean();
          if (product) {
            const effectivePrice = Number(product.discountPrice || product.price || 0);
            const priceLabel = effectivePrice > 0 ? ` — ₹${effectivePrice.toLocaleString('en-IN')}` : '';
            const rawImg = product.images?.[0] || '/crown-cuff-logo.png';
            const ogImage = rawImg.startsWith('http')
              ? rawImg
              : `${baseUrl}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;
            const html = injectSeoIntoHtml(cachedIndexHtml, {
              title: `${product.name}${priceLabel} | Crown & Cuff`,
              description: String(product.description || `${product.name} at Crown & Cuff.`).slice(0, 155),
              canonicalUrl: `${baseUrl}/products/${encodeURIComponent(slug)}`,
              ogImage,
              ogType: 'product',
              robots: 'index, follow'
            });
            return res.status(200).type('html').send(html);
          }
        }
      }

      const staticMeta = {
        '/shop': { title: 'Shop Watches & Sunglasses | Crown & Cuff', description: 'Browse the full Crown & Cuff collection of watches and sunglasses with pan-India shipping and Cash on Delivery.' },
        '/watches': { title: 'Luxury Watches | Crown & Cuff', description: 'Explore watches from Crown & Cuff — selected for everyday style and gifting across India.' },
        '/sunglasses': { title: 'Designer Sunglasses | Crown & Cuff', description: 'Shop bold, modern sunglasses at Crown & Cuff with pan-India Delhivery shipping.' },
        '/about-us': { title: 'About Crown & Cuff | Official Brand Story', description: 'Learn about Crown & Cuff, an Indian e-commerce brand offering watches and sunglasses.' },
        '/contact-us': { title: 'Contact Crown & Cuff | Support & Concierge', description: 'Get in touch with Crown & Cuff in Sirhind, Punjab for order help and product inquiries.' },
        '/faq': { title: 'Frequently Asked Questions | Crown & Cuff', description: 'Answers about Crown & Cuff orders, Cash on Delivery, Delhivery shipping, and returns.' }
      }[cleanPath];

      if (staticMeta || isPrivate) {
        const html = injectSeoIntoHtml(cachedIndexHtml, {
          title: staticMeta?.title || 'Crown & Cuff',
          description: staticMeta?.description || 'Official Crown & Cuff online store.',
          canonicalUrl: `${baseUrl}${cleanPath}`,
          robots: isPrivate ? 'noindex, nofollow' : 'index, follow'
        });
        return res.status(200).type('html').send(html);
      }

      return res.sendFile(indexHtmlPath);
    } catch {
      return res.sendFile(indexHtmlPath);
    }
  });
} else {
  app.get('/', (req, res) => {
    res.send('Crown & Cuff Backend REST API is running...');
  });
}

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

process.on('unhandledRejection', (err, promise) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
  server.close(() => process.exit(1));
});
