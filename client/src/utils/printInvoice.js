const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const openOrderInvoice = (order) => {
  if (!order) return;

  const orderCode = String(order._id || '').slice(-8).toUpperCase();
  const createdDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : new Date().toLocaleDateString('en-IN');

  const addr = order.shippingAddress || {};
  const awb = order.shipment?.awb || order.shippingDetails?.awb || '';
  const paymentMode =
    order.paymentMethod === 'cod'
      ? 'Cash on Delivery (COD)'
      : `Online (${String(order.paymentMethod || 'Razorpay').toUpperCase()})`;

  const rowsHtml = (order.items || [])
    .map((item, idx) => {
      const qty = Number(item.quantity || 1);
      const unitPrice = Number(item.price || 0);
      const lineTotal = unitPrice * qty;
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escapeHtml(item.name)}</td>
          <td class="num">${qty}</td>
          <td class="num">&#8377;${unitPrice.toLocaleString('en-IN')}</td>
          <td class="num">&#8377;${lineTotal.toLocaleString('en-IN')}</td>
        </tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Crown &amp; Cuff Invoice #${escapeHtml(orderCode)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #111; margin: 0; padding: 32px; background: #fff; }
    .sheet { max-width: 820px; margin: 0 auto; border: 1px solid #e5e5e5; padding: 32px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 20px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; }
    .sub { color: #555; font-size: 12px; margin-top: 6px; line-height: 1.5; }
    .inv-meta { text-align: right; font-size: 13px; line-height: 1.6; }
    .inv-title { font-size: 18px; font-weight: 700; color: #b91c1c; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 4px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; font-size: 13px; }
    .box { border: 1px solid #e5e5e5; padding: 14px; background: #fafafa; line-height: 1.6; }
    .box h4 { margin: 0 0 8px; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: #666; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
    th { text-align: left; padding: 10px 8px; border-bottom: 2px solid #111; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #555; }
    td { padding: 10px 8px; border-bottom: 1px solid #eee; }
    .num { text-align: right; }
    .summary { width: 320px; margin-left: auto; font-size: 13px; line-height: 1.8; }
    .summary-row { display: flex; justify-content: space-between; }
    .summary-total { display: flex; justify-content: space-between; border-top: 2px solid #111; padding-top: 8px; margin-top: 8px; font-size: 16px; font-weight: 700; color: #b91c1c; }
    .actions { text-align: center; margin-top: 28px; }
    .btn { background: #111; color: #fff; border: none; padding: 10px 24px; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; cursor: pointer; }
    @media print {
      body { padding: 0; }
      .sheet { border: none; padding: 0; }
      .actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">CROWN &amp; CUFF</div>
        <div class="sub">
          Luxury Watches, Eyewear &amp; Fragrances<br/>
          Dispatch Hub: Brahman Majra, Sirhind, Fatehgarh Sahib, Punjab 140406
        </div>
      </div>
      <div class="inv-meta">
        <div class="inv-title">Tax Invoice</div>
        <div><strong>Order / Invoice #:</strong> CC-${escapeHtml(orderCode)}</div>
        <div><strong>Date:</strong> ${escapeHtml(createdDate)}</div>
        <div><strong>Status:</strong> ${escapeHtml(String(order.orderStatus || 'confirmed').toUpperCase())}</div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <h4>Billed &amp; Shipped To</h4>
        <strong>${escapeHtml(addr.fullName || 'Customer')}</strong><br/>
        ${escapeHtml(addr.street || '')}<br/>
        ${escapeHtml(addr.city || '')}, ${escapeHtml(addr.state || '')} - ${escapeHtml(addr.postalCode || '')}<br/>
        ${escapeHtml(addr.country || 'India')}<br/>
        Phone: +91 ${escapeHtml(addr.phone || '')}
        ${order.guestEmail || order.user?.email ? `<br/>Email: ${escapeHtml(order.guestEmail || order.user?.email)}` : ''}
      </div>
      <div class="box">
        <h4>Payment &amp; Fulfillment</h4>
        <strong>Method:</strong> ${escapeHtml(paymentMode)}<br/>
        <strong>Payment Status:</strong> ${escapeHtml(String(order.paymentStatus || 'pending').toUpperCase())}<br/>
        ${order.razorpayPaymentId ? `<strong>Txn ID:</strong> ${escapeHtml(order.razorpayPaymentId)}<br/>` : ''}
        <strong>Courier:</strong> Delhivery Express<br/>
        <strong>AWB:</strong> ${escapeHtml(awb || 'Pending Manifest')}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Product Description</th>
          <th class="num">Qty</th>
          <th class="num">Rate</th>
          <th class="num">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="summary">
      <div class="summary-row"><span>Subtotal</span><span>&#8377;${Number(order.subtotal || 0).toLocaleString('en-IN')}</span></div>
      ${Number(order.couponDiscount || 0) > 0 ? `<div class="summary-row" style="color:#15803d;"><span>Coupon (${escapeHtml(order.couponCode || '')})</span><span>-&#8377;${Number(order.couponDiscount).toLocaleString('en-IN')}</span></div>` : ''}
      <div class="summary-row"><span>Shipping</span><span>${Number(order.shipping || 0) === 0 ? 'Free' : `&#8377;${Number(order.shipping).toLocaleString('en-IN')}`}</span></div>
      <div class="summary-row"><span>Tax (GST)</span><span>&#8377;${Number(order.tax || 0).toLocaleString('en-IN')}</span></div>
      <div class="summary-total"><span>Grand Total</span><span>&#8377;${Number(order.total || 0).toLocaleString('en-IN')}</span></div>
    </div>

    <p style="font-size:11px;color:#666;margin-top:28px;border-top:1px solid #eee;padding-top:12px;">
      This is a computer-generated invoice from Crown &amp; Cuff and does not require a physical signature.
    </p>
    <div class="actions">
      <button class="btn" onclick="window.print()">Print / Save PDF</button>
    </div>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=800');
  if (!win) {
    alert('Please allow pop-ups in your browser to view or print the invoice.');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
};
