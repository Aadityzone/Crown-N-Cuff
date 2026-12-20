/**
 * Delhivery One B2C Shipping Automation Service for Crown & Cuff
 *
 * Supports both Live Delhivery B2C APIs and Sandbox Simulation when DELHIVERY_API_TOKEN is unset.
 * Documentation reference: https://one.delhivery.com/developer-portal/documents/b2c/
 */

const crypto = require('crypto');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

class DelhiveryService {
  constructor() {
    this.token = process.env.DELHIVERY_API_TOKEN || '';
    this.environment = (process.env.DELHIVERY_ENVIRONMENT || 'sandbox').toLowerCase();
    this.pickupLocation = process.env.DELHIVERY_PICKUP_LOCATION || 'CROWN N CUFF B2C';
    this.webhookSecret = process.env.DELHIVERY_WEBHOOK_SECRET || '';

    const defaultBaseUrl = this.environment === 'production'
      ? 'https://track.delhivery.com'
      : 'https://stage-express.delhivery.com';

    this.baseUrl = (process.env.DELHIVERY_BASE_URL || defaultBaseUrl).replace(/\/$/, '');
    this.timeoutMs = 15000; // 15 seconds timeout
  }

  /**
   * Determine if live Delhivery API credentials are configured
   */
  isLiveApiAvailable() {
    return Boolean(
      this.token &&
      this.token.trim() !== '' &&
      !this.token.includes('your_delhivery') &&
      this.token.length > 10
    );
  }

  /**
   * Calculate parcel weight (in grams) and dimensions (cm) for an order.
   * Uses Product weight/dimensions when set, with accessory category fallbacks.
   */
  calculatePackageMetrics(order, productMap = {}) {
    let totalWeightGrams = 0;
    let maxL = 0;
    let maxW = 0;
    let totalH = 0;

    const items = order.items || [];

    for (const item of items) {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const prod = productMap[String(item.product)] || (item.product && typeof item.product === 'object' ? item.product : null);

      let itemWeight = prod?.weight ? Number(prod.weight) : 0;
      let itemL = prod?.dimensions?.length ? Number(prod.dimensions.length) : 0;
      let itemW = prod?.dimensions?.width ? Number(prod.dimensions.width) : 0;
      let itemH = prod?.dimensions?.height ? Number(prod.dimensions.height) : 0;

      const name = (item.name || prod?.name || '').toLowerCase();
      const cat = (prod?.category || '').toLowerCase();

      if (!itemWeight || !itemL || !itemW || !itemH) {
        if (cat === 'sunglasses' || name.includes('sunglass') || name.includes('eyewear') || name.includes('glasses')) {
          itemWeight = itemWeight || 250;
          itemL = itemL || 18;
          itemW = itemW || 10;
          itemH = itemH || 8;
        } else if (cat === 'perfumes' || name.includes('perfume') || name.includes('parfum') || name.includes('fragrance')) {
          itemWeight = itemWeight || 400;
          itemL = itemL || 12;
          itemW = itemW || 10;
          itemH = itemH || 15;
        } else {
          // Watches / default luxury accessory box
          itemWeight = itemWeight || 350;
          itemL = itemL || 15;
          itemW = itemW || 12;
          itemH = itemH || 10;
        }
      }

      totalWeightGrams += itemWeight * qty;
      maxL = Math.max(maxL, itemL);
      maxW = Math.max(maxW, itemW);
      totalH += itemH * Math.min(qty, 3);
    }

    return {
      weight: Math.max(totalWeightGrams, 250),
      dimensions: {
        length: Math.max(maxL, 15),
        width: Math.max(maxW, 10),
        height: Math.max(totalH, 8),
        unit: 'cm'
      }
    };
  }

  /**
   * Validate Indian shipping address and postal code
   */
  validateShippingAddress(shippingAddress) {
    if (!shippingAddress) {
      throw new Error('Shipping address is required.');
    }

    const { fullName, phone, street, city, state, postalCode } = shippingAddress;

    if (!fullName || fullName.trim().length < 2) {
      throw new Error('Customer full name is required for Delhivery shipment.');
    }

    const cleanPhone = (phone || '').replace(/[^\d]/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      throw new Error('A valid 10-digit Indian mobile number (starting with 6–9) is required for shipping.');
    }

    const cleanStreet = (street || '').replace(/\s+/g, ' ').trim();
    const streetWords = cleanStreet.split(' ').filter((w) => w.length >= 2);
    const vagueSet = new Set([
      'home', 'house', 'office', 'work', 'test', 'asdf', 'qwerty',
      'india', 'na', 'n/a', 'none', 'nil', 'same', 'address', 'street', 'unknown'
    ]);
    const isRepeating = /(.)\1{4,}/.test(cleanStreet);

    if (
      cleanStreet.length < 12 ||
      streetWords.length < 3 ||
      !/[a-zA-Z]{2,}/.test(cleanStreet) ||
      vagueSet.has(cleanStreet.toLowerCase()) ||
      isRepeating
    ) {
      throw new Error(
        'Address is too vague. Please include your exact House/Flat No., Building/Street name, Area/Locality, and a nearby Landmark so the courier can easily locate you.'
      );
    }

    const cleanCity = (city || '').trim();
    if (cleanCity.length < 2 || !/[a-zA-Z]{2,}/.test(cleanCity)) {
      throw new Error('A valid city name is required for shipping.');
    }

    const cleanState = (state || '').trim();
    if (cleanState.length < 2 || !/[a-zA-Z]{2,}/.test(cleanState)) {
      throw new Error('A valid state name is required for shipping.');
    }

    const cleanPin = (postalCode || '').replace(/\s+/g, '');
    if (!/^[1-9]\d{5}$/.test(cleanPin)) {
      throw new Error(`Invalid postal PIN code "${postalCode}". Delhivery requires a valid 6-digit Indian PIN code.`);
    }

    return {
      cleanPhone,
      cleanPin
    };
  }

  /**
   * Safe fetch with timeout, 429 rate-limit handling, and exponential backoff
   */
  async executeWithRetry(url, options = {}, maxRetries = 2) {
    let attempt = 0;
    let delay = 1000;

    while (attempt <= maxRetries) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal
        });

        clearTimeout(timer);

        // Handle 429 Rate Limiting and 5xx transient server errors
        if ((response.status === 429 || response.status >= 500) && attempt < maxRetries) {
          attempt++;
          const retryAfterHeader = response.headers.get('retry-after');
          const waitMs = retryAfterHeader && !Number.isNaN(Number(retryAfterHeader))
            ? Number(retryAfterHeader) * 1000
            : delay + Math.random() * 300;
          console.warn(`[Delhivery API] HTTP ${response.status}. Retrying in ${Math.round(waitMs)}ms (Attempt ${attempt}/${maxRetries})...`);
          await new Promise((res) => setTimeout(res, waitMs));
          delay *= 2;
          continue;
        }

        return response;
      } catch (err) {
        clearTimeout(timer);
        if (attempt < maxRetries) {
          attempt++;
          console.warn(`[Delhivery API] Network error: ${err.message}. Retrying in ${delay}ms (Attempt ${attempt}/${maxRetries})...`);
          await new Promise((res) => setTimeout(res, delay + Math.random() * 300));
          delay *= 2;
          continue;
        }
        throw new Error(`Delhivery API request failed after ${maxRetries + 1} attempts: ${err.message}`);
      }
    }
  }

  /**
   * PHASE 9: Reconcile existing shipment by Order Reference ID before retrying creation
   * Prevents duplicate AWB generation if an earlier creation call succeeded on Delhivery's side.
   */
  async reconcileShipmentByOrder(order) {
    if (!this.isLiveApiAvailable() || !order?._id) {
      return null;
    }

    const orderIdStr = order._id.toString();
    const orderDisplayId = `CC-${orderIdStr.slice(-8).toUpperCase()}`;

    try {
      const url = `${this.baseUrl}/api/v1/packages/json/?ref_ids=${encodeURIComponent(orderDisplayId)}`;
      const response = await this.executeWithRetry(url, {
        headers: {
          'Authorization': `Token ${this.token}`,
          'Accept': 'application/json'
        }
      }, 1);

      if (!response.ok) return null;

      const data = await response.json();
      const shipmentData = data.ShipmentData?.[0]?.Shipment;
      if (shipmentData && shipmentData.AWB) {
        const rawStatus = shipmentData.Status?.Status || 'Manifested';
        return {
          found: true,
          awb: String(shipmentData.AWB).trim(),
          delhiveryShipmentId: shipmentData.ReferenceNo || orderDisplayId,
          status: this.mapDelhiveryStatusToInternal(rawStatus),
          delhiveryStatus: rawStatus,
          statusDescription: shipmentData.Status?.Instructions || 'Reconciled existing shipment from Delhivery',
          estimatedDeliveryDate: shipmentData.ExpectedDeliveryDate ? new Date(shipmentData.ExpectedDeliveryDate) : null,
          rawResponse: data
        };
      }
    } catch (err) {
      console.warn(`[Delhivery Reconcile] Lookup notice for ${orderDisplayId}: ${err.message}`);
    }

    return null;
  }

  /**
   * PHASE 3: CREATE B2C SHIPMENT
   * Endpoint: POST /api/cmu/create.json
   */
  async createShipment(order, options = {}) {
    const { cleanPhone, cleanPin } = this.validateShippingAddress(order.shippingAddress);
    const { weight, dimensions } = this.calculatePackageMetrics(order, options.productMap || {});

    const isCod = order.paymentMethod === 'cod' || options.paymentType === 'cod';
    const paymentMode = isCod ? 'COD' : 'Pre-paid';
    const codAmount = isCod ? Number(order.total) : 0;
    const totalAmount = Number(order.total);

    const orderIdStr = order._id.toString();
    const orderDisplayId = `CC-${orderIdStr.slice(-8).toUpperCase()}`;

    const productDesc = (order.items || [])
      .map(i => `${i.quantity}x ${i.name}`)
      .join(', ')
      .slice(0, 100) || 'Crown & Cuff Luxury Accessory';

    const shipmentPayload = {
      shipments: [
        {
          name: order.shippingAddress.fullName.trim(),
          add: order.shippingAddress.street.trim(),
          pin: cleanPin,
          city: order.shippingAddress.city.trim(),
          state: order.shippingAddress.state.trim(),
          country: order.shippingAddress.country || 'India',
          phone: cleanPhone,
          order: orderDisplayId,
          payment_mode: paymentMode,
          return_pin: '140406',
          return_city: 'Sirhind',
          return_phone: '',
          return_add: 'Brahman Majra, Sirhind, Fatehgarh Sahib',
          return_state: 'Punjab',
          return_country: 'India',
          products_desc: productDesc,
          hsn_code: '9102',
          cod_amount: codAmount.toString(),
          order_date: new Date(order.createdAt || Date.now()).toISOString(),
          total_amount: totalAmount.toString(),
          seller_add: 'Brahman Majra, Sirhind, Fatehgarh Sahib, Punjab 140406',
          seller_name: 'Crown & Cuff',
          seller_inv: `INV-${orderDisplayId}`,
          quantity: (order.items || []).reduce((acc, i) => acc + (i.quantity || 1), 0).toString(),
          waybill: options.waybill || '',
          shipment_width: dimensions.width,
          shipment_height: dimensions.height,
          shipment_length: dimensions.length,
          weight: weight,
          shipping_mode: options.shippingMode || 'Express'
        }
      ],
      pickup_location: {
        name: this.pickupLocation
      }
    };

    if (this.isLiveApiAvailable()) {
      console.log(`[Delhivery Service] Calling Live Delhivery API: ${this.baseUrl}/api/cmu/create.json (Order: ${orderDisplayId})`);
      const bodyParams = new URLSearchParams();
      bodyParams.append('format', 'json');
      bodyParams.append('data', JSON.stringify(shipmentPayload));

      const response = await this.executeWithRetry(`${this.baseUrl}/api/cmu/create.json`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${this.token}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: bodyParams.toString()
      });

      const responseData = await response.json();

      if (!response.ok || responseData.success === false) {
        const errorMsg = responseData.rmk || responseData.error || responseData.message || 'Delhivery API rejected manifest';
        throw new Error(`Delhivery shipment creation rejected: ${errorMsg}`);
      }

      const packageInfo = responseData.packages?.[0] || responseData.shipments?.[0] || {};
      const awb = packageInfo.waybill || packageInfo.awb || responseData.upload_wbn;

      if (!awb) {
        throw new Error('Delhivery responded without a valid AWB number.');
      }

      return {
        success: true,
        isSimulated: false,
        awb: String(awb).trim(),
        delhiveryShipmentId: packageInfo.refnum || packageInfo.sort_code || `DLH-${orderIdStr.slice(-8)}`,
        status: 'created',
        delhiveryStatus: 'Manifested',
        statusDescription: 'Shipment manifest generated with Delhivery One',
        paymentType: isCod ? 'cod' : 'prepaid',
        codAmount,
        totalAmount,
        pickupLocation: this.pickupLocation,
        weight,
        dimensions,
        labelUrl: `/api/shipping/label/${order._id}`,
        estimatedDeliveryDate: packageInfo.estimated_delivery_date ? new Date(packageInfo.estimated_delivery_date) : null,
        rawResponse: responseData
      };
    }

    // Sandbox Simulation Engine (only active when DELHIVERY_API_TOKEN is not configured)
    console.log(`[Delhivery Service] Running in Sandbox Simulation mode for Order ${orderDisplayId}`);
    const awbNumericSuffix = Math.abs(parseInt(crypto.createHash('md5').update(orderIdStr).digest('hex').slice(0, 9), 16) % 900000000 + 100000000);
    const simulatedAwb = `988${awbNumericSuffix}`;

    return {
      success: true,
      isSimulated: true,
      awb: simulatedAwb,
      delhiveryShipmentId: `DLHV-${orderIdStr.slice(-8).toUpperCase()}`,
      status: 'created',
      delhiveryStatus: 'Manifested',
      statusDescription: 'Shipment manifest generated with Delhivery One (Sandbox Express)',
      paymentType: isCod ? 'cod' : 'prepaid',
      codAmount,
      totalAmount,
      pickupLocation: this.pickupLocation,
      weight,
      dimensions,
      labelUrl: `/api/shipping/label/${order._id}`,
      estimatedDeliveryDate: null,
      rawResponse: {
        success: true,
        packages: [
          {
            status: 'Success',
            client: 'Crown & Cuff',
            sort_code: 'BOM/BND',
            waybill: simulatedAwb,
            refnum: orderDisplayId
          }
        ]
      }
    };
  }

  /**
   * PHASE 4: GENERATE & FETCH SHIPPING LABEL / PACKING SLIP
   * Endpoint: GET /api/p/packing_slip?wbns=${awb}
   */
  async getShippingLabel(awb, shipment = null, order = null) {
    if (!awb) {
      throw new Error('AWB number is required to fetch shipping label.');
    }

    if (this.isLiveApiAvailable()) {
      const url = `${this.baseUrl}/api/p/packing_slip?wbns=${encodeURIComponent(awb)}`;
      const response = await this.executeWithRetry(url, {
        headers: {
          'Authorization': `Token ${this.token}`,
          'Accept': 'application/json, text/html, application/pdf'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch Delhivery packing slip: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        return {
          type: 'json',
          data
        };
      } else if (contentType.includes('application/pdf')) {
        const buffer = Buffer.from(await response.arrayBuffer());
        return {
          type: 'pdf',
          data: buffer
        };
      } else {
        const textData = await response.text();
        return {
          type: 'html',
          data: textData
        };
      }
    }

    return {
      type: 'html',
      isSimulated: true,
      data: this.renderPrintableLabelHtml(awb, shipment, order)
    };
  }

  /**
   * PHASE 4: SCHEDULE PICKUP
   * Endpoint: POST /fm/request/new/
   */
  async schedulePickup({ pickupDate, pickupTime = '14:00:00', packageCount = 1 }) {
    const formattedDate = pickupDate
      ? new Date(pickupDate).toISOString().split('T')[0]
      : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const pickupPayload = {
      pickup_time: pickupTime,
      pickup_date: formattedDate,
      pickup_location: this.pickupLocation,
      expected_package_count: Number(packageCount) || 1
    };

    if (this.isLiveApiAvailable()) {
      const response = await this.executeWithRetry(`${this.baseUrl}/fm/request/new/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${this.token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(pickupPayload)
      });

      const data = await response.json();
      if (!response.ok || data.success === false) {
        const err = data.error || data.message || 'Delhivery pickup request rejected';
        throw new Error(`Delhivery pickup request rejected: ${err}`);
      }

      const pickupToken = data.pr_id || data.token;
      if (!pickupToken) {
        throw new Error('Delhivery did not return a pickup confirmation ID.');
      }

      return {
        success: true,
        pickupToken: String(pickupToken),
        pickupDate: formattedDate,
        pickupTime,
        status: 'confirmed',
        message: 'Pickup request scheduled successfully with Delhivery One',
        rawResponse: data
      };
    }

    const simulatedToken = `PR-DLH-${Math.floor(100000 + Math.random() * 900000)}`;
    return {
      success: true,
      isSimulated: true,
      pickupToken: simulatedToken,
      pickupDate: formattedDate,
      pickupTime,
      status: 'confirmed',
      message: `Pickup confirmed for ${formattedDate} at ${this.pickupLocation} (Token: ${simulatedToken})`,
      rawResponse: {
        pr_id: simulatedToken,
        status: 'Scheduled',
        pickup_location: this.pickupLocation,
        packages: packageCount
      }
    };
  }

  /**
   * PHASE 5: LIVE ORDER TRACKING
   * Endpoint: GET /api/v1/packages/json/?waybill=${awb}
   */
  async trackShipment(awb) {
    if (!awb) {
      throw new Error('AWB number is required to track shipment.');
    }

    if (this.isLiveApiAvailable()) {
      const url = `${this.baseUrl}/api/v1/packages/json/?waybill=${encodeURIComponent(awb)}`;
      const response = await this.executeWithRetry(url, {
        headers: {
          'Authorization': `Token ${this.token}`,
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Delhivery tracking API returned status ${response.status}`);
      }

      const data = await response.json();
      const shipmentData = data.ShipmentData?.[0]?.Shipment || {};
      const scans = shipmentData.Scans || [];

      const rawStatus = (shipmentData.Status?.Status || shipmentData.Status?.StatusType || 'In Transit').trim();
      const mappedStatus = this.mapDelhiveryStatusToInternal(rawStatus);

      const trackingEvents = scans.map(scan => ({
        status: scan.ScanDetail?.Scan || 'Status Update',
        statusCode: scan.ScanDetail?.ScanType || '',
        description: scan.ScanDetail?.Instructions || scan.ScanDetail?.Scan || '',
        location: scan.ScanDetail?.ScannedLocation || '',
        timestamp: new Date(scan.ScanDetail?.ScanDateTime || Date.now()),
        raw: scan
      }));

      return {
        awb,
        status: mappedStatus,
        delhiveryStatus: rawStatus,
        statusDescription: shipmentData.Status?.Instructions || rawStatus,
        location: shipmentData.Status?.StatusLocation || '',
        estimatedDeliveryDate: shipmentData.ExpectedDeliveryDate ? new Date(shipmentData.ExpectedDeliveryDate) : null,
        trackingEvents,
        rawResponse: data
      };
    }

    return this.generateSimulatedTrackingTimeline(awb);
  }

  /**
   * PHASE 4: CANCEL SHIPMENT
   * Endpoint: POST /api/p/edit
   */
  async cancelShipment(awb, reason = 'Customer requested cancellation') {
    if (!awb) {
      throw new Error('AWB number is required to cancel shipment.');
    }

    if (this.isLiveApiAvailable()) {
      const response = await this.executeWithRetry(`${this.baseUrl}/api/p/edit`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${this.token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          waybill: awb,
          cancellation: 'true',
          reason
        })
      });

      const data = await response.json();
      if (!response.ok || data.status === 'fail') {
        throw new Error(data.message || 'Delhivery refused shipment cancellation');
      }

      return {
        success: true,
        message: data.message || 'Shipment cancelled with Delhivery',
        rawResponse: data
      };
    }

    return {
      success: true,
      isSimulated: true,
      message: `Shipment ${awb} cancelled in Delhivery Sandbox`,
      rawResponse: { status: 'cancelled', waybill: awb, reason }
    };
  }

  /**
   * Map Delhivery status string to Crown & Cuff internal status enum
   */
  mapDelhiveryStatusToInternal(delhiveryStatus = '') {
    const s = String(delhiveryStatus).toLowerCase();
    if (s.includes('rto') || s.includes('return to origin')) return 'rto_initiated';
    if (s.includes('returned') || s.includes('return completed')) return 'returned';
    if (s.includes('undelivered') || s.includes('delivery failed') || s.includes('exception') || s === 'failed') return 'failed';
    if (s.includes('delivered')) return 'delivered';
    if (s.includes('out for delivery') || s.includes('dispatched')) return 'out_for_delivery';
    if (s.includes('in transit') || s.includes('reached') || s.includes('transit')) return 'in_transit';
    if (s.includes('picked up') || s.includes('inbound') || s.includes('pickup completed')) return 'picked_up';
    if (s.includes('pickup pending') || s.includes('scheduled')) return 'pickup_pending';
    if (s.includes('cancelled') || s.includes('canceled')) return 'cancelled';
    return 'created';
  }

  calculateEstimatedDeliveryDate(daysFromNow = 3) {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    if (d.getDay() === 0) {
      d.setDate(d.getDate() + 1);
    }
    return d;
  }

  generateSimulatedTrackingTimeline(awb) {
    const now = new Date();
    const createdDate = new Date(now.getTime() - 48 * 60 * 60 * 1000);
    const pickupDate = new Date(now.getTime() - 36 * 60 * 60 * 1000);
    const transitDate1 = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const transitDate2 = new Date(now.getTime() - 12 * 60 * 60 * 1000);
    const outDate = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    const trackingEvents = [
      {
        status: 'Shipment Manifest Generated',
        statusCode: 'MANIFESTED',
        description: 'Electronic shipping data received from Crown & Cuff',
        location: this.pickupLocation,
        timestamp: createdDate
      },
      {
        status: 'Package Picked Up',
        statusCode: 'PICKED_UP',
        description: 'Package received by Delhivery Executive at Sirhind Hub',
        location: 'SirhindFatehgarh_DC (Punjab)',
        timestamp: pickupDate
      },
      {
        status: 'In Transit',
        statusCode: 'IN_TRANSIT',
        description: 'Departed Punjab Regional Hub via Delhivery Express',
        location: 'Chandigarh Sorting Hub',
        timestamp: transitDate1
      },
      {
        status: 'In Transit',
        statusCode: 'IN_TRANSIT',
        description: 'Arrived at destination gateway hub and sorted',
        location: 'Regional Distribution Center',
        timestamp: transitDate2
      },
      {
        status: 'Out for Delivery',
        statusCode: 'OUT_FOR_DELIVERY',
        description: 'Courier executive assigned for doorstep delivery',
        location: 'Destination Delivery Station',
        timestamp: outDate
      }
    ];

    return {
      awb,
      status: 'out_for_delivery',
      delhiveryStatus: 'Out for Delivery',
      statusDescription: 'Package is out for delivery with executive',
      location: 'Local Delivery Station',
      estimatedDeliveryDate: this.calculateEstimatedDeliveryDate(1),
      trackingEvents,
      rawResponse: {
        isSimulated: true,
        waybill: awb
      }
    };
  }

  /**
   * Render Printable Packing Slip / Shipping Label HTML using real order/shipment fields
   */
  renderPrintableLabelHtml(awb, shipment = null, order = null) {
    const addr = order?.shippingAddress || {};
    const recipientName = escapeHtml(addr.fullName || 'Valued Customer');
    const recipientStreet = escapeHtml(addr.street || 'Delivery Address On File');
    const recipientCityState = escapeHtml([addr.city, addr.state, addr.postalCode].filter(Boolean).join(', '));
    const recipientCountry = escapeHtml(addr.country || 'India');
    const recipientPhone = escapeHtml(addr.phone || 'Verified');

    const weight = shipment?.weight || 350;
    const dims = shipment?.dimensions || { length: 15, width: 12, height: 10 };
    const isCod = shipment?.paymentType === 'cod';
    const paymentLabel = isCod ? `COD (Collect ₹${Number(shipment?.codAmount || order?.total || 0).toLocaleString('en-IN')})` : 'PRE-PAID';
    const itemsSummary = escapeHtml((order?.items || []).map(i => `${i.quantity}x ${i.name}`).join(', ') || 'Luxury Accessory');
    const orderNumber = order?._id ? `CC-${order._id.toString().slice(-8).toUpperCase()}` : 'N/A';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Crown & Cuff — Delhivery Shipping Label (${escapeHtml(awb)})</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; }
    body { background: #f0f0f0; padding: 20px; display: flex; justify-content: center; }
    .label-card { width: 440px; background: white; border: 2px solid #000; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 12px; }
    .logo-brand { font-size: 20px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: #111; }
    .courier-badge { font-size: 12px; font-weight: 700; background: #e11d48; color: white; padding: 4px 10px; border-radius: 4px; }
    .barcode-box { text-align: center; margin: 14px 0; border: 1px dashed #666; padding: 12px; background: #fafafa; }
    .barcode-lines { font-family: monospace; font-size: 26px; letter-spacing: 4px; font-weight: 900; }
    .awb-text { font-size: 15px; font-weight: bold; margin-top: 5px; letter-spacing: 1px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; border-bottom: 1px solid #000; padding-bottom: 10px; margin-bottom: 10px; }
    .section-title { font-size: 10px; text-transform: uppercase; color: #555; font-weight: 700; margin-bottom: 4px; }
    .section-content { font-size: 12px; line-height: 1.4; color: #111; word-break: break-word; }
    .footer { font-size: 10px; color: #555; text-align: center; margin-top: 10px; }
    @media print {
      body { background: white; padding: 0; }
      .label-card { box-shadow: none; border: 2px solid #000; page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="label-card">
    <div class="header">
      <div>
        <div class="logo-brand">CROWN &amp; CUFF</div>
        <div style="font-size: 10px; color: #666; letter-spacing: 1px;">ORDER #${escapeHtml(orderNumber)}</div>
      </div>
      <div class="courier-badge">DELHIVERY EXPRESS</div>
    </div>

    <div class="barcode-box">
      <div class="barcode-lines">||||| | |||| ||| |||| | |||</div>
      <div class="awb-text">AWB: ${escapeHtml(awb)}</div>
      <div style="font-size: 11px; color: #555; margin-top: 2px;">${escapeHtml(shipment?.shippingMode || 'Express')} Dispatch</div>
    </div>

    <div class="grid">
      <div>
        <div class="section-title">Shipping To</div>
        <div class="section-content">
          <strong>${recipientName}</strong><br>
          ${recipientStreet}<br>
          ${recipientCityState || 'India'}<br>
          ${recipientCountry}<br>
          Ph: ${recipientPhone}
        </div>
      </div>
      <div>
        <div class="section-title">Shipped From</div>
        <div class="section-content">
          <strong>${escapeHtml(shipment?.pickupLocation || this.pickupLocation)}</strong><br>
          Crown &amp; Cuff<br>
          Brahman Majra, Sirhind, Fatehgarh Sahib<br>
          Punjab 140406, India
        </div>
      </div>
    </div>

    <div class="grid">
      <div>
        <div class="section-title">Package Details</div>
        <div class="section-content">
          Weight: ${escapeHtml(weight)}g<br>
          Dim: ${escapeHtml(dims.length)} x ${escapeHtml(dims.width)} x ${escapeHtml(dims.height)} cm<br>
          Items: ${itemsSummary}
        </div>
      </div>
      <div>
        <div class="section-title">Payment &amp; Routing</div>
        <div class="section-content">
          Mode: <strong>${escapeHtml(paymentLabel)}</strong><br>
          Courier: Delhivery One<br>
          Date: ${new Date(shipment?.createdAt || Date.now()).toLocaleDateString('en-IN')}
        </div>
      </div>
    </div>

    <div class="footer">
      Official Delhivery One Dispatch Label • Crown &amp; Cuff Logistics System
    </div>
  </div>
</body>
</html>`;
  }
}

module.exports = new DelhiveryService();
