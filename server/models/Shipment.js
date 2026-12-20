const mongoose = require('mongoose');

const TrackingEventSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    statusCode: { type: String },
    description: { type: String },
    location: { type: String },
    timestamp: { type: Date, default: Date.now },
    raw: { type: mongoose.Schema.Types.Mixed }
  },
  { _id: false }
);

const ShipmentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true, // Prevents duplicate shipments for the same order
      index: true
    },
    awb: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      index: true
    },
    delhiveryShipmentId: {
      type: String,
      sparse: true,
      trim: true
    },
    provider: {
      type: String,
      default: 'Delhivery',
      trim: true
    },
    status: {
      type: String,
      enum: [
        'created',
        'pickup_pending',
        'picked_up',
        'in_transit',
        'out_for_delivery',
        'delivered',
        'failed',
        'rto_initiated',
        'returned',
        'cancelled'
      ],
      default: 'created',
      index: true
    },
    delhiveryStatus: {
      type: String,
      default: 'Manifested'
    },
    statusDescription: {
      type: String,
      default: 'Shipment manifest generated with Delhivery One'
    },
    paymentType: {
      type: String,
      enum: ['prepaid', 'cod'],
      required: true,
      default: 'prepaid'
    },
    codAmount: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true
    },
    pickupLocation: {
      type: String,
      required: true
    },
    pickupDate: {
      type: Date
    },
    pickupToken: {
      type: String
    },
    pickupStatus: {
      type: String,
      enum: ['pending', 'requested', 'confirmed', 'failed', 'cancelled'],
      default: 'pending'
    },
    pickupDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    labelUrl: {
      type: String
    },
    labelGeneratedAt: {
      type: Date
    },
    estimatedDeliveryDate: {
      type: Date
    },
    dimensions: {
      length: { type: Number, default: 15 },
      width: { type: Number, default: 12 },
      height: { type: Number, default: 10 },
      unit: { type: String, default: 'cm' }
    },
    weight: {
      type: Number,
      default: 350 // in grams
    },
    shippingMode: {
      type: String,
      enum: ['Surface', 'Express'],
      default: 'Express'
    },
    trackingEvents: [TrackingEventSchema],
    lastTrackedAt: {
      type: Date
    },
    retryCount: {
      type: Number,
      default: 0
    },
    lastError: {
      type: String
    },
    cancellationReason: {
      type: String
    },
    cancelledAt: {
      type: Date
    },
    rawResponse: {
      type: mongoose.Schema.Types.Mixed
    }
  },
  {
    timestamps: true
  }
);

// Indexes for fast lookup in admin tables
ShipmentSchema.index({ status: 1, createdAt: -1 });
ShipmentSchema.index({ pickupStatus: 1 });

module.exports = mongoose.model('Shipment', ShipmentSchema);
