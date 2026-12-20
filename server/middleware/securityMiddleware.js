const { recordAuditLog } = require('../utils/auditLogger');

// Known automated vulnerability scanners, exploit tools, and AI agent/scraper user agents
const BLOCKED_UA_PATTERN =
  /\b(sqlmap|nikto|nmap|masscan|nuclei|hydra|gobuster|dirbuster|ffuf|wfuzz|acunetix|nessus|zaproxy|burp|havij|wpscan|feroxbuster|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-web|anthropic-ai|ccbot|bytespider|perplexitybot|meta-externalagent|scrapy|phantomjs|headlesschrome|playwright|puppeteer|selenium)\b/i;

// Common automated scanner/probing endpoints that never exist in this app
const SCANNER_TRAP_PATTERN =
  /^\/(\.env|\.git|\.aws|\.ssh|\.htaccess|wp-admin|wp-login|wp-content|phpmyadmin|pma|phpinfo|server-status|actuator|cgi-bin|xmlrpc\.php|admin\.php|config\.php)/i;

// Obvious injection/traversal payloads
const EXPLOIT_VALUE_PATTERN =
  /(<\s*script\b|javascript:|onerror\s*=|onload\s*=|\.\.[/\\]|%2e%2e|\$where\b|\$function\b|\$accumulator\b)/i;

const BAN_DURATION_MS = 30 * 60 * 1000; // 30 minutes
const STRIKE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_STRIKES = 15;

const bannedIps = new Map();
const strikeTracker = new Map();

const getClientIp = (req) =>
  (req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .toString()
    .split(',')[0]
    .trim();

const isLoopback = (ip) =>
  ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';

const hasExploitPayload = (value, depth = 0) => {
  if (depth > 6 || value === null || value === undefined) return false;
  if (typeof value === 'string') {
    return EXPLOIT_VALUE_PATTERN.test(value);
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasExploitPayload(item, depth + 1));
  }
  if (typeof value === 'object') {
    return Object.entries(value).some(
      ([k, v]) => EXPLOIT_VALUE_PATTERN.test(k) || hasExploitPayload(v, depth + 1)
    );
  }
  return false;
};

const addStrike = (req, reason, weight = 1) => {
  const ip = getClientIp(req);
  if (process.env.NODE_ENV !== 'production' && isLoopback(ip)) {
    return;
  }

  const now = Date.now();
  const entry = strikeTracker.get(ip);
  if (!entry || now > entry.resetAt) {
    strikeTracker.set(ip, { count: weight, resetAt: now + STRIKE_WINDOW_MS });
    return;
  }

  entry.count += weight;
  if (entry.count >= MAX_STRIKES) {
    bannedIps.set(ip, {
      bannedUntil: now + BAN_DURATION_MS,
      reason
    });
    strikeTracker.delete(ip);
    console.warn(`[SECURITY_BAN] Temporarily banned IP ${ip} for 30m (${reason})`);
    recordAuditLog({
      req,
      action: 'ip_temp_banned',
      targetType: 'Security',
      targetId: ip,
      details: { reason }
    });
  }
};

/**
 * Reject temporarily banned IPs, AI/scanner bots, scanner trap paths, and exploit probes.
 */
const aiAndBotBlocker = (req, res, next) => {
  const ip = getClientIp(req);
  const now = Date.now();

  const banInfo = bannedIps.get(ip);
  if (banInfo) {
    if (now < banInfo.bannedUntil) {
      return res.status(403).json({
        message: 'Access temporarily blocked due to suspicious automated activity.'
      });
    }
    bannedIps.delete(ip);
  }

  // Exempt verified machine-to-machine payment/shipping webhooks
  if (
    req.path.startsWith('/api/orders/webhook/') ||
    req.path.startsWith('/api/shipping/webhook/')
  ) {
    return next();
  }

  const pathToCheck = req.path || req.originalUrl || '';
  if (SCANNER_TRAP_PATTERN.test(pathToCheck)) {
    addStrike(req, `Scanner trap hit: ${pathToCheck}`, MAX_STRIKES);
    return res.status(403).json({ message: 'Forbidden.' });
  }

  const userAgent = String(req.headers['user-agent'] || '');
  if (BLOCKED_UA_PATTERN.test(userAgent)) {
    addStrike(req, `Blocked automated/AI user-agent: ${userAgent.slice(0, 80)}`, 5);
    return res.status(403).json({
      message: 'Automated agents, scrapers, and scanners are not permitted.'
    });
  }

  // Block missing User-Agent on mutating API calls from outside localhost
  if (
    !userAgent.trim() &&
    req.path.startsWith('/api/') &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) &&
    !isLoopback(ip)
  ) {
    addStrike(req, 'Missing User-Agent on mutating API request', 3);
    return res.status(403).json({ message: 'Client User-Agent is required.' });
  }

  if (
    EXPLOIT_VALUE_PATTERN.test(req.originalUrl || '') ||
    hasExploitPayload(req.query) ||
    hasExploitPayload(req.body)
  ) {
    addStrike(req, 'Exploit payload signature detected', 5);
    return res.status(403).json({ message: 'Suspicious request payload blocked.' });
  }

  next();
};

/**
 * Track repeated 401/403/429 responses to automatically block brute-force IPs.
 */
const bruteForceTracker = (req, res, next) => {
  res.on('finish', () => {
    if (res.statusCode === 401 || res.statusCode === 403 || res.statusCode === 429) {
      addStrike(req, `Repeated ${res.statusCode} on ${req.method} ${req.originalUrl}`, 1);
    }
  });
  next();
};

/**
 * Validate MongoDB ObjectId route parameter before hitting Mongoose queries.
 */
const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const value = req.params?.[paramName];
  if (!value || !/^[0-9a-fA-F]{24}$/.test(String(value))) {
    return res.status(400).json({ message: `Invalid ${paramName} parameter.` });
  }
  next();
};

module.exports = {
  aiAndBotBlocker,
  bruteForceTracker,
  validateObjectId
};
