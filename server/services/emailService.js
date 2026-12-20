const nodemailer = require('nodemailer');

const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

let cachedTransporter = null;
let cachedConfigKey = null;

const getTransporter = () => {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const port = Number(process.env.SMTP_PORT || 587);

  if (!host || !user || !pass) {
    return null;
  }

  const key = `${host}:${port}:${user}`;
  if (!cachedTransporter || cachedConfigKey !== key) {
    cachedTransporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
    cachedConfigKey = key;
  }

  return cachedTransporter;
};

const getFromAddress = () =>
  (process.env.SMTP_FROM || process.env.SMTP_USER || 'Crown & Cuff <no-reply@crowncuff.com>').trim();

const sendEmail = async ({ to, subject, html, text }) => {
  const recipient = String(to || '').trim().toLowerCase();
  if (!recipient) {
    return { sent: false, reason: 'Missing recipient email' };
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.info(`[Email Service] Skipped "${subject}" to ${recipient} (SMTP_HOST/SMTP_USER/SMTP_PASS not set in .env)`);
    return { sent: false, reason: 'SMTP is not configured' };
  }

  try {
    const info = await transporter.sendMail({
      from: getFromAddress(),
      to: recipient,
      subject,
      html,
      text
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.warn(`[Email Service] Failed to send "${subject}":`, err.message);
    return { sent: false, reason: err.message };
  }
};

const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
  const safeName = escapeHtml(name || 'Customer');
  const safeUrl = escapeHtml(resetUrl);

  const html = `
    <div style="background:#0a0a0a;color:#ffffff;font-family:Arial,sans-serif;padding:32px 24px;max-width:600px;margin:0 auto;border:1px solid #222;">
      <p style="color:#DC143C;font-size:11px;letter-spacing:4px;text-transform:uppercase;margin:0 0 12px;">CROWN &amp; CUFF</p>
      <h1 style="font-family:Georgia,serif;font-size:26px;font-weight:normal;margin:0 0 16px;">Reset Your Password</h1>
      <p style="color:#bbb;font-size:14px;line-height:1.6;">Hello ${safeName},</p>
      <p style="color:#bbb;font-size:14px;line-height:1.6;">We received a request to reset the password for your Crown &amp; Cuff account. Click the button below within <strong>15 minutes</strong> to choose a new password:</p>
      <div style="margin:28px 0;">
        <a href="${safeUrl}" style="background:#DC143C;color:#ffffff;text-decoration:none;padding:14px 28px;font-size:12px;letter-spacing:2px;text-transform:uppercase;display:inline-block;">Reset Password</a>
      </div>
      <p style="color:#888;font-size:12px;line-height:1.6;">If you didn&rsquo;t request this, you can safely ignore this email &mdash; your account password has not been changed.</p>
      <hr style="border:none;border-top:1px solid #222;margin:24px 0;" />
      <p style="color:#666;font-size:11px;">Or copy this link: ${safeUrl}</p>
    </div>
  `;

  const text = `Crown & Cuff Password Reset\n\nHello ${name || 'Customer'},\nUse this link within 15 minutes to reset your password:\n${resetUrl}\n\nIf you did not request this, ignore this message.`;

  return sendEmail({
    to,
    subject: 'Reset your Crown & Cuff password',
    html,
    text
  });
};

const sendOrderConfirmationEmail = async ({ order, to }) => {
  if (!order || !to) {
    return { sent: false, reason: 'Missing order or recipient' };
  }

  const orderCode = order._id.toString().slice(-8).toUpperCase();
  const addr = order.shippingAddress || {};
  const awb = order.shipment?.awb || order.shippingDetails?.awb || '';
  const paymentLabel = order.paymentMethod === 'cod'
    ? 'Cash on Delivery (COD)'
    : `Paid Online (${escapeHtml(order.paymentMethod || 'Razorpay')})`;

  const itemRows = (order.items || [])
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #222;color:#eee;font-size:13px;">${escapeHtml(item.name)} &times; ${Number(item.quantity || 1)}</td>
        <td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:13px;text-align:right;">&#8377;${(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString('en-IN')}</td>
      </tr>`
    )
    .join('');

  const html = `
    <div style="background:#0a0a0a;color:#ffffff;font-family:Arial,sans-serif;padding:32px 24px;max-width:620px;margin:0 auto;border:1px solid #222;">
      <p style="color:#DC143C;font-size:11px;letter-spacing:4px;text-transform:uppercase;margin:0 0 10px;">CROWN &amp; CUFF</p>
      <h1 style="font-family:Georgia,serif;font-size:26px;font-weight:normal;margin:0 0 8px;">Order Confirmed &mdash; #${escapeHtml(orderCode)}</h1>
      <p style="color:#aaa;font-size:13px;margin:0 0 24px;">Thank you, ${escapeHtml(addr.fullName || 'Customer')}. Payment mode: <strong>${paymentLabel}</strong></p>

      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <thead>
          <tr>
            <th style="text-align:left;padding-bottom:8px;border-bottom:1px solid #333;color:#888;font-size:11px;text-transform:uppercase;">Item</th>
            <th style="text-align:right;padding-bottom:8px;border-bottom:1px solid #333;color:#888;font-size:11px;text-transform:uppercase;">Amount</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>

      <div style="font-size:13px;color:#bbb;line-height:1.8;">
        <div>Subtotal: <strong style="color:#fff;">&#8377;${Number(order.subtotal || 0).toLocaleString('en-IN')}</strong></div>
        ${Number(order.couponDiscount || 0) > 0 ? `<div style="color:#4ade80;">Coupon (${escapeHtml(order.couponCode)}): -&#8377;${Number(order.couponDiscount).toLocaleString('en-IN')}</div>` : ''}
        <div>Shipping: <strong style="color:#fff;">${Number(order.shipping || 0) === 0 ? 'Free' : `&#8377;${Number(order.shipping).toLocaleString('en-IN')}`}</strong></div>
        <div>Tax (GST): <strong style="color:#fff;">&#8377;${Number(order.tax || 0).toLocaleString('en-IN')}</strong></div>
        <div style="font-size:17px;color:#DC143C;margin-top:8px;">Total: <strong>&#8377;${Number(order.total || 0).toLocaleString('en-IN')}</strong></div>
      </div>

      <div style="margin-top:24px;padding:16px;background:#111;border:1px solid #222;font-size:12px;color:#bbb;line-height:1.6;">
        <div style="color:#fff;font-weight:bold;margin-bottom:4px;">Shipping Address</div>
        ${escapeHtml(addr.fullName)} (+91 ${escapeHtml(addr.phone)})<br/>
        ${escapeHtml(addr.street)}, ${escapeHtml(addr.city)}, ${escapeHtml(addr.state)} - ${escapeHtml(addr.postalCode)}
        ${awb ? `<div style="margin-top:10px;color:#fff;">Delhivery AWB: <strong>${escapeHtml(awb)}</strong></div>` : ''}
      </div>
    </div>
  `;

  const text = `Crown & Cuff Order Confirmed #${orderCode}\nTotal: INR ${Number(order.total || 0)} (${order.paymentMethod === 'cod' ? 'COD' : 'Paid'})\nDeliver To: ${addr.fullName}, ${addr.street}, ${addr.city}, ${addr.state} - ${addr.postalCode}${awb ? `\nDelhivery AWB: ${awb}` : ''}`;

  return sendEmail({
    to,
    subject: `Crown & Cuff Order Confirmed (#${orderCode})`,
    html,
    text
  });
};

module.exports = {
  sendEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail
};
