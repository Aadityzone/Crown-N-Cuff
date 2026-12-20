# Crown & Cuff × Delhivery One B2C Shipping Automation

This guide details the complete configuration, verification, and production activation of the Delhivery One B2C shipping integration for the Crown & Cuff luxury e-commerce platform.

---

## 1. Required Delhivery Account Setup

1. **Sign Up / Login:**
   * Go to [Delhivery One](https://one.delhivery.com/) and create or log in to your business account.
2. **Complete KYC:**
   * Submit Company PAN, GSTIN, Bank Account details, and business registration.
3. **Register Pickup Warehouse:**
   * Go to **Settings** → **Pickup Locations** → **Add Warehouse**.
   * Note the exact **Pickup Location Name** (e.g. `Crown & Cuff Mumbai Fulfillment Hub`). This must match `DELHIVERY_PICKUP_LOCATION` in `.env`.
4. **Obtain API Credentials:**
   * Go to **Settings** → **API & Webhooks** (or [Delhivery Developer Portal](https://one.delhivery.com/developer-portal/)).
   * Generate an API Token for B2C Express shipping.

---

## 2. Environment Variables Configuration

Add the following environment variables to your `.env` file:

```env
# ==========================================
# DELHIVERY ONE B2C SHIPPING CONFIGURATION
# ==========================================

# 1. API Token obtained from Delhivery One Developer Portal
DELHIVERY_API_TOKEN=your_production_or_sandbox_token_here

# 2. Environment: "sandbox" for testing, "production" for live operations
DELHIVERY_ENVIRONMENT=sandbox

# 3. Exact Pickup Location Name registered in Delhivery One
DELHIVERY_PICKUP_LOCATION=Crown & Cuff Mumbai Fulfillment Hub

# 4. Base API URL
# Sandbox/Staging: https://stage-express.delhivery.com
# Production:      https://track.delhivery.com
DELHIVERY_BASE_URL=https://stage-express.delhivery.com

# 5. Shared Webhook Secret for callback validation
DELHIVERY_WEBHOOK_SECRET=your_secure_webhook_secret_here
```

> **Security Note:** Never commit `.env` or expose `DELHIVERY_API_TOKEN` to frontend clients, browser responses, or public repositories.

---

## 3. Webhook Configuration (Live Courier Scan Callbacks)

Delhivery sends real-time scan events as parcels move through logistics hubs.

1. Navigate to **Delhivery One** → **Settings** → **Webhooks**.
2. Add a new Webhook:
   * **Webhook URL:** `https://yourdomain.com/api/shipping/webhook/delhivery`
   * **Event Types:** `Pickup Completed`, `In Transit`, `Out for Delivery`, `Delivered`, `RTO Initiated`, `Undelivered`.
   * **Header Authentication:** Set `x-delhivery-token` to match `DELHIVERY_WEBHOOK_SECRET`.
3. The webhook endpoint is idempotent and will not duplicate events if Delhivery retries delivery of the webhook payload.

---

## 4. How the Shipping Automation Works

### Automatic Flow (Customer Purchase)
1. Customer purchases a watch or sunglasses using Razorpay (or COD).
2. Once payment is confirmed, `server/controllers/orderController.js` triggers `delhiveryService.createShipment()`.
3. Package metrics (weight & dimensions) are calculated based on item category:
   * **Watches:** ~350g, 15 × 12 × 10 cm.
   * **Sunglasses:** ~250g, 18 × 10 × 8 cm.
   * **Perfumes:** ~400g, 12 × 10 × 15 cm.
4. Delhivery returns an **AWB Number**, packing slip reference, and estimated delivery date.
5. The `Shipment` record is saved in MongoDB with an explicit unique constraint on `order` to prevent duplicate AWB generation.
6. The customer receives an in-app notification with their AWB number.

### Admin Actions (`/admin/shipping` & `/admin/orders`)
* **Create Shipment:** Manually trigger manifest for orders.
* **Print Label:** Opens standard Delhivery packing slip in a new tab for printing.
* **Schedule Pickup:** Requests Delhivery courier executive collection with slot selection (Morning, Afternoon, Evening).
* **Live Track:** Polls Delhivery's live packages API and displays full audit timeline.
* **Cancel Shipment:** Sends cancellation signal to Delhivery if order is cancelled prior to delivery.

### Customer Tracking Experience (`/my-account?tab=orders`)
* Customers viewing their order details see a **Courier Partner: Delhivery Express** card with:
  * AWB Number (with 1-click copy).
  * Direct link to track on Delhivery's portal.
  * Current status badge and estimated delivery date.
  * Step-by-step chronological tracking timeline.
  * Live **"Refresh"** button.

---

## 5. Automated Testing

Run the 14-scenario automated test suite:

```bash
node server/scripts/test-shipping-automation.js
```

### Covered Test Scenarios:
1. Successful Prepaid Shipment Creation
2. Successful Cash-on-Delivery (COD) Shipment Creation
3. Invalid Customer Address Rejection
4. Invalid 6-digit Indian PIN Code Rejection
5. Failed Shipment Creation Error Handling
6. Duplicate Shipment Prevention (Database Unique Constraint)
7. API Timeout (15s limit with AbortController)
8. Pickup Scheduling & Confirmation
9. Live Tracking Updates Ingestion
10. Delivered Status & Payment Synchronization
11. Cancelled Order Prevention
12. Unpaid / Failed Payment Rejection
13. Duplicate Webhook Event Ingestion (Idempotency)
14. Return-To-Origin (RTO) Workflow Handling

---

## 6. Going Live (Production Activation Checklist)

- [ ] Sign agreement with Delhivery and complete KYC.
- [ ] Add account funds / recharge shipping wallet in Delhivery One.
- [ ] In `.env`, change `DELHIVERY_ENVIRONMENT=production`.
- [ ] In `.env`, set `DELHIVERY_BASE_URL=https://track.delhivery.com`.
- [ ] In `.env`, paste the live production `DELHIVERY_API_TOKEN`.
- [ ] Verify registered warehouse address matches `DELHIVERY_PICKUP_LOCATION`.
- [ ] Place a real test order of ₹1 to verify live AWB generation and courier assignment.

---

## 7. Common Errors and Troubleshooting

| Error | Root Cause | Solution |
| :--- | :--- | :--- |
| `Invalid PIN code` | Customer entered invalid or non-Indian PIN | Delhivery requires an active 6-digit Indian postal code. Customer must correct address. |
| `Pickup location not found` | `DELHIVERY_PICKUP_LOCATION` does not match Delhivery One registered warehouse | Check warehouse name in Delhivery One dashboard and copy exact string into `.env`. |
| `Client not authorized` | Invalid or expired `DELHIVERY_API_TOKEN` | Regenerate API token in Delhivery One Developer Portal. |
| `Duplicate waybill / AWB` | Order already manifested | System idempotency protects against duplicate creation. Use Admin "Live Track" instead. |
| `Insufficient wallet balance` | Prepaid Delhivery balance is zero | Top up shipping balance in Delhivery One billing dashboard. |
