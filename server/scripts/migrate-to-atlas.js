/**
 * Safe one-command migration from local MongoDB -> MongoDB Atlas.
 *
 * Usage:
 *   set TARGET_MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/crown-cuff
 *   npm run migrate:atlas
 */

const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const Product = require('../models/Product');
const User = require('../models/User');
const Coupon = require('../models/Coupon');

const sourceUri = (process.env.SOURCE_MONGODB_URI || process.env.MONGODB_URI || '').trim();
const targetUri = (process.env.TARGET_MONGODB_URI || process.argv[2] || '').trim();

if (!sourceUri) {
  console.error('Error: SOURCE_MONGODB_URI or MONGODB_URI in .env is missing.');
  process.exit(1);
}

if (!targetUri || !targetUri.startsWith('mongodb+srv://')) {
  console.error('Error: Provide a valid MongoDB Atlas URI via TARGET_MONGODB_URI or CLI argument.');
  console.error('Example: node server/scripts/migrate-to-atlas.js "mongodb+srv://user:pass@cluster0.xxxx.mongodb.net/crown-cuff"');
  process.exit(1);
}

(async () => {
  let sourceConn;
  let targetConn;

  try {
    console.log('1. Connecting to local source MongoDB...');
    sourceConn = await mongoose.createConnection(sourceUri).asPromise();

    console.log('2. Connecting to MongoDB Atlas target...');
    targetConn = await mongoose.createConnection(targetUri).asPromise();

    const SourceProduct = sourceConn.model('Product', Product.schema);
    const TargetProduct = targetConn.model('Product', Product.schema);

    const SourceUser = sourceConn.model('User', User.schema);
    const TargetUser = targetConn.model('User', User.schema);

    const SourceCoupon = sourceConn.model('Coupon', Coupon.schema);
    const TargetCoupon = targetConn.model('Coupon', Coupon.schema);

    const [products, users, coupons] = await Promise.all([
      SourceProduct.find({}).lean(),
      SourceUser.find({}).select('+password').lean(),
      SourceCoupon.find({}).lean()
    ]);

    console.log(`Found ${products.length} products, ${users.length} users, ${coupons.length} coupons locally.`);

    let prodUpserted = 0;
    for (const p of products) {
      const { _id, updatedAt, createdAt, ...prodFields } = p;
      await TargetProduct.collection.updateOne(
        { slug: p.slug },
        {
          $set: prodFields,
          $setOnInsert: { _id, createdAt: createdAt || new Date() },
          $currentDate: { updatedAt: true }
        },
        { upsert: true }
      );
      prodUpserted++;
    }

    let userUpserted = 0;
    for (const u of users) {
      await TargetUser.collection.updateOne(
        { email: u.email },
        { $setOnInsert: u },
        { upsert: true }
      );
      userUpserted++;
    }

    let couponUpserted = 0;
    for (const c of coupons) {
      const { _id, updatedAt, createdAt, ...couponFields } = c;
      await TargetCoupon.collection.updateOne(
        { code: c.code },
        {
          $set: couponFields,
          $setOnInsert: { _id, createdAt: createdAt || new Date() },
          $currentDate: { updatedAt: true }
        },
        { upsert: true }
      );
      couponUpserted++;
    }

    console.log(`Migration complete! Products synced: ${prodUpserted}, Users ensured: ${userUpserted}, Coupons synced: ${couponUpserted}.`);
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exitCode = 1;
  } finally {
    if (sourceConn) await sourceConn.close().catch(() => {});
    if (targetConn) await targetConn.close().catch(() => {});
  }
})();
