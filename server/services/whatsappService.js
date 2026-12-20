/**
 * Admin Order Notification Service (Telegram + WhatsApp)
 *
 * Supports:
 *  - telegram  (100% free forever: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID)
 *  - callmebot (WhatsApp free: ADMIN_WHATSAPP_NUMBER + CALLMEBOT_API_KEY)
 *  - meta      (Meta WhatsApp Cloud API: WHATSAPP_CLOUD_TOKEN + WHATSAPP_PHONE_NUMBER_ID + ADMIN_WHATSAPP_NUMBER)
 *  - twilio    (Twilio WhatsApp API: TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_WHATSAPP_FROM + ADMIN_WHATSAPP_NUMBER)
 */

const REQUEST_TIMEOUT_MS = 8000;
const MAX_TELEGRAM_RECIPIENTS = 5;
const TELEGRAM_BOT_TOKEN_REGEX = /^\d{5,15}:[A-Za-z0-9_-]{20,}$/;
const TELEGRAM_PRIVATE_CHAT_ID_REGEX = /^\d{5,20}$/;
const ALERT_DEDUPE_TTL_MS = 5 * 60 * 1000;
const recentAlertOrderIds = new Map();

const redactSecrets = (text) =>
  String(text || '')
    .replace(/bot\d{5,15}:[A-Za-z0-9_-]{10,}/gi, 'bot[REDACTED]')
    .replace(/apikey=[^&\s]+/gi, 'apikey=[REDACTED]');

const sanitizeAlertField = (value, maxLen = 100) =>
  String(value ?? '')
    .replace(/[\x00-\x1F\x7F\u200B-\u200D\uFEFF]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);

const parseAllowedTelegramChatIds = (raw) => {
  const seen = new Set();
  const validIds = [];

  for (const part of String(raw || '').split(',')) {
    const id = part.trim();
    if (!id) continue;
    // Only allow positive personal Telegram chat IDs (blocks group/channel IDs starting with '-')
    if (!TELEGRAM_PRIVATE_CHAT_ID_REGEX.test(id)) {
      console.warn(`[Order Alert] Ignored invalid/non-private TELEGRAM_CHAT_ID entry: "${id.slice(0, 24)}"`);
      continue;
    }
    if (!seen.has(id)) {
      seen.add(id);
      validIds.push(id);
      if (validIds.length >= MAX_TELEGRAM_RECIPIENTS) break;
    }
  }

  return validIds;
};

const isDuplicateOrderAlert = (orderId) => {
  const now = Date.now();
  for (const [id, ts] of recentAlertOrderIds.entries()) {
    if (now - ts > ALERT_DEDUPE_TTL_MS) {
      recentAlertOrderIds.delete(id);
    }
  }
  if (recentAlertOrderIds.has(orderId)) {
    return true;
  }
  if (recentAlertOrderIds.size >= 500) {
    const oldestKey = recentAlertOrderIds.keys().next().value;
    recentAlertOrderIds.delete(oldestKey);
  }
  recentAlertOrderIds.set(orderId, now);
  return false;
};

const normalizePhoneDigits = (raw) => {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  // Default 10-digit Indian mobile numbers to 91 country code
  if (digits.length === 10) return `91${digits}`;
  return digits;
};

const formatOrderAlertMessage = (order) => {
  const orderCode = sanitizeAlertField(order._id.toString().slice(-8).toUpperCase(), 16);
  const addr = order.shippingAddress || {};
  const itemLines = (order.items || [])
    .slice(0, 20)
    .map((item) => {
      const qty = Math.max(1, Math.min(999, Number(item.quantity) || 1));
      const name = sanitizeAlertField(item.name || 'Item', 90);
      const price = Number(item.price || 0).toLocaleString('en-IN');
      return `- ${qty}x ${name} (₹${price})`;
    })
    .join('\n');

  const rawAwb = sanitizeAlertField(order.shipment?.awb || order.shippingDetails?.awb, 40);
  const shippingLine = rawAwb
    ? `Delhivery AWB: ${rawAwb} (Ready to pack & label)`
    : 'Delhivery AWB: Pending (Check /admin/shipping)';

  const customerName = sanitizeAlertField(addr.fullName || 'N/A', 80);
  const customerPhone = sanitizeAlertField(addr.phone || 'N/A', 20);
  const street = sanitizeAlertField(addr.street || '', 140);
  const city = sanitizeAlertField(addr.city || '', 60);
  const state = sanitizeAlertField(addr.state || '', 60);
  const postalCode = sanitizeAlertField(addr.postalCode || '', 12);
  const paymentMethod = sanitizeAlertField(order.paymentMethod || 'razorpay', 24);

  return [
    `CROWN & CUFF - NEW ORDER #${orderCode}`,
    `Total: ₹${Number(order.total || 0).toLocaleString('en-IN')} (${paymentMethod})`,
    '',
    'Items:',
    itemLines || '- Order items',
    '',
    `Customer: ${customerName} (+91 ${customerPhone})`,
    `Deliver To: ${street}, ${city}, ${state} - ${postalCode}`,
    shippingLine
  ]
    .join('\n')
    .slice(0, 3900);
};

const fetchWithTimeout = async (url, options = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

const sendViaCallMeBot = async (phoneDigits, message) => {
  const apiKey = (process.env.CALLMEBOT_API_KEY || '').trim();
  if (!apiKey) {
    return { sent: false, reason: 'CALLMEBOT_API_KEY is not configured' };
  }

  const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phoneDigits)}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(apiKey)}`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) {
    throw new Error(`CallMeBot HTTP ${res.status}`);
  }
  return { sent: true, provider: 'callmebot' };
};

const sendViaMetaCloud = async (phoneDigits, message) => {
  const token = (process.env.WHATSAPP_CLOUD_TOKEN || '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  if (!token || !phoneNumberId) {
    return { sent: false, reason: 'Meta WhatsApp Cloud API credentials missing' };
  }

  const res = await fetchWithTimeout(
    `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneNumberId)}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phoneDigits,
        type: 'text',
        text: { body: message }
      })
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Meta Cloud API HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  return { sent: true, provider: 'meta' };
};

const sendViaTwilio = async (phoneDigits, message) => {
  const sid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const authToken = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const fromNumber = (process.env.TWILIO_WHATSAPP_FROM || '').trim();
  if (!sid || !authToken || !fromNumber) {
    return { sent: false, reason: 'Twilio WhatsApp credentials missing' };
  }

  const from = fromNumber.startsWith('whatsapp:') ? fromNumber : `whatsapp:+${normalizePhoneDigits(fromNumber)}`;
  const to = `whatsapp:+${phoneDigits}`;
  const auth = Buffer.from(`${sid}:${authToken}`).toString('base64');

  const body = new URLSearchParams({ From: from, To: to, Body: message });
  const res = await fetchWithTimeout(
    `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: body.toString()
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Twilio HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  return { sent: true, provider: 'twilio' };
};

const sendViaTelegram = async (message) => {
  const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatIds = parseAllowedTelegramChatIds(process.env.TELEGRAM_CHAT_ID);

  if (!botToken || chatIds.length === 0) {
    return { sent: false, reason: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured' };
  }

  if (!TELEGRAM_BOT_TOKEN_REGEX.test(botToken)) {
    return { sent: false, reason: 'TELEGRAM_BOT_TOKEN format is invalid' };
  }

  const deliveries = await Promise.allSettled(
    chatIds.map(async (chatId) => {
      const res = await fetchWithTimeout(
        `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            disable_web_page_preview: true,
            link_preview_options: { is_disabled: true }
          })
        }
      );

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`Telegram (${chatId}) HTTP ${res.status}: ${redactSecrets(errText).slice(0, 200)}`);
      }
      return chatId;
    })
  );

  const succeeded = deliveries.filter((d) => d.status === 'fulfilled').length;
  const failed = deliveries.filter((d) => d.status === 'rejected');
  if (failed.length > 0) {
    failed.forEach((f) => console.warn('[Order Alert] Telegram partial failure:', redactSecrets(f.reason?.message)));
  }

  if (succeeded === 0) {
    throw new Error(redactSecrets(failed[0]?.reason?.message || 'Telegram delivery failed'));
  }

  return { sent: true, provider: 'telegram', count: succeeded };
};

const sendAdminOrderWhatsApp = async (order) => {
  try {
    if (!order || !order._id) {
      return { sent: false, reason: 'Missing order ID' };
    }

    const orderKey = order._id.toString();
    if (isDuplicateOrderAlert(orderKey)) {
      return { sent: false, reason: 'Duplicate alert suppressed' };
    }

    const message = formatOrderAlertMessage(order);
    const results = [];

    // 1. Send via Telegram if configured (100% free & instant)
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      const tgResult = await sendViaTelegram(message);
      if (tgResult.sent) {
        console.log(`[Order Alert] Sent Telegram alert for #${orderKey.slice(-8).toUpperCase()}`);
      }
      results.push(tgResult);
    }

    // 2. Send via WhatsApp provider if configured
    const phoneDigits = normalizePhoneDigits(process.env.ADMIN_WHATSAPP_NUMBER);
    if (phoneDigits) {
      const provider = (process.env.WHATSAPP_PROVIDER || 'callmebot').trim().toLowerCase();
      let waResult;
      if (provider === 'meta') {
        waResult = await sendViaMetaCloud(phoneDigits, message);
      } else if (provider === 'twilio') {
        waResult = await sendViaTwilio(phoneDigits, message);
      } else if (provider !== 'telegram') {
        waResult = await sendViaCallMeBot(phoneDigits, message);
      }

      if (waResult?.sent) {
        console.log(`[WhatsApp Alert] Sent new order alert via ${waResult.provider} for #${orderKey.slice(-8).toUpperCase()}`);
      }
      if (waResult) results.push(waResult);
    }

    if (results.length === 0) {
      console.info('[Order Alert] Skipped: Configure TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID or ADMIN_WHATSAPP_NUMBER in .env');
      return { sent: false, reason: 'No admin alert channel configured' };
    }

    return results.find((r) => r.sent) || results[0];
  } catch (err) {
    const safeMsg = redactSecrets(err.message);
    console.warn('[Order Alert] Delivery warning:', safeMsg);
    return { sent: false, reason: safeMsg };
  }
};

module.exports = {
  sendAdminOrderWhatsApp,
  sendAdminOrderAlert: sendAdminOrderWhatsApp,
  formatOrderAlertMessage,
  normalizePhoneDigits,
  parseAllowedTelegramChatIds,
  sanitizeAlertField,
  redactSecrets
};
