const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const fs = require('fs');
const mongoose = require('mongoose');
const cloudinary = require('../config/cloudinary');
const Product = require('../models/Product');

const WATCHES_DIR = 'C:\\Users\\Aaditya Kumar\\OneDrive\\Pictures\\watch';
const SERVER_UPLOADS_DIR = path.resolve(__dirname, '../uploads/products');
const CLIENT_UPLOADS_DIR = path.resolve(__dirname, '../../client/public/uploads/products');
const IMAGE_CACHE_FILE = path.resolve(__dirname, 'uploaded-images-cache.json');

fs.mkdirSync(SERVER_UPLOADS_DIR, { recursive: true });
fs.mkdirSync(CLIENT_UPLOADS_DIR, { recursive: true });

let imageCache = {};
if (fs.existsSync(IMAGE_CACHE_FILE)) {
  try {
    imageCache = JSON.parse(fs.readFileSync(IMAGE_CACHE_FILE, 'utf8'));
  } catch (_) {}
}

async function uploadAndStoreImage(sourceFileName, targetBaseName) {
  const sourcePath = path.join(WATCHES_DIR, sourceFileName);
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Source image not found: ${sourcePath}`);
  }

  const ext = path.extname(sourceFileName) || '.jpeg';
  const targetFileName = `${targetBaseName}${ext}`;

  fs.copyFileSync(sourcePath, path.join(SERVER_UPLOADS_DIR, targetFileName));
  fs.copyFileSync(sourcePath, path.join(CLIENT_UPLOADS_DIR, targetFileName));
  const localUrl = `/uploads/products/${targetFileName}`;

  if (imageCache[sourceFileName]) {
    console.log(`  [Cached Cloudinary] ${sourceFileName} -> ${imageCache[sourceFileName]}`);
    return imageCache[sourceFileName];
  }

  console.log(`  [Uploading to Cloudinary] ${sourceFileName}...`);
  const result = await cloudinary.uploader.upload(sourcePath, {
    folder: 'crown-cuff/products',
    resource_type: 'image'
  });

  imageCache[sourceFileName] = result.secure_url;
  fs.writeFileSync(IMAGE_CACHE_FILE, JSON.stringify(imageCache, null, 2));
  console.log(`  [Cloudinary OK] ${result.secure_url}`);
  return result.secure_url;
}

const newWatches = [
  {
    sku: 'CC-WAT-008',
    sourceFile: 'aaa.jpeg',
    tag: 'cc-wat-008-main',
    name: 'Fixen Slim Obsidian Guilloché Dress Watch',
    brand: 'FIXEN',
    price: 1999,
    description:
      'Crafted with minimalist restraint, the Fixen Slim Obsidian pairs an ultra-thin polished stainless steel case with a deeply textured black guilloché center dial and concentric minute track. Finished with applied silver baton indices and a supple alligator-embossed black leather strap for effortless evening refinement.',
    specifications: {
      'Dial Color': 'Obsidian Black Guilloché',
      'Case Material': 'Polished Stainless Steel',
      'Strap': 'Black Alligator-Embossed Leather',
      'Movement': 'Slim Quartz',
      'Style': 'Ultra-Thin Dress Watch'
    }
  },
  {
    sku: 'CC-WAT-009',
    sourceFile: 'WhatsApp Image 2026-12-20 at 1.39.54 PM.jpeg',
    tag: 'cc-wat-009-main',
    name: 'Fixen Slim Silver Guilloché Tan Leather Watch',
    brand: 'FIXEN',
    price: 1999,
    description:
      'An understated dress silhouette featuring a luminous silvered wave-guilloché dial framed by a slim polished steel bezel and crisp baton hour markers. Paired with a warm saddle-tan stitched leather strap for timeless tailored appeal.',
    specifications: {
      'Dial Color': 'Silver Wave Guilloché',
      'Case Material': 'Polished Stainless Steel',
      'Strap': 'Saddle-Tan Stitched Leather',
      'Movement': 'Slim Quartz',
      'Style': 'Ultra-Thin Dress Watch'
    }
  },
  {
    sku: 'CC-WAT-010',
    sourceFile: 'yo.jpeg',
    tag: 'cc-wat-010-main',
    name: 'Fixen Stealth Silver Tachymeter Chronograph',
    brand: 'FIXEN',
    price: 2499,
    description:
      'Engineered with architectural depth, this Fixen chronograph showcases a brushed metallic silver multi-layer dial with recessed sub-dials and a precision tachymeter scale housed inside a matte-black case. Anchored by a contrast-stitched black leather strap.',
    specifications: {
      'Dial Color': 'Brushed Silver Multi-Layer',
      'Case Material': 'Matte-Black Alloy / Steel',
      'Strap': 'Black Contrast-Stitched Leather',
      'Display': 'Multi-Dial Tachymeter Chronograph',
      'Bezel': 'Fixed Matte Black'
    }
  },
  {
    sku: 'CC-WAT-011',
    sourceFile: 'yt.jpeg',
    tag: 'cc-wat-011-main',
    name: 'Fixen Heritage Ivory Tachymeter Chronograph',
    brand: 'FIXEN',
    price: 2499,
    description:
      'A classic heritage sport-chronograph combining a warm sunray ivory dial, sculpted dual-tone indices, and triple chronograph registers inside a bold matte-black case. Paired with a rich cognac leather strap with tonal perimeter stitching.',
    specifications: {
      'Dial Color': 'Warm Sunray Ivory',
      'Case Material': 'Matte-Black Alloy / Steel',
      'Strap': 'Cognac Stitched Leather',
      'Display': 'Multi-Dial Tachymeter Chronograph',
      'Bezel': 'Fixed Matte Black'
    }
  },
  {
    sku: 'CC-WAT-012',
    sourceFile: 'WhatsApp Image .jpeg',
    tag: 'cc-wat-012-main',
    name: 'Fixen Midnight Cobalt Tachymeter Chronograph',
    brand: 'FIXEN',
    price: 2499,
    description:
      'Commanding presence meets refined color harmony in the Fixen Midnight Cobalt Chronograph. Its deep navy dial features contrasting cream sub-dials, rose-gold-accented hands, and an integrated tachymeter ring set in a stealth black case with a matching navy leather strap.',
    specifications: {
      'Dial Color': 'Midnight Cobalt Blue with Cream Sub-Dials',
      'Case Material': 'Stealth Black Alloy / Steel',
      'Strap': 'Navy Blue Stitched Leather',
      'Display': 'Multi-Dial Tachymeter Chronograph',
      'Hands': 'Rose-Gold Tone'
    }
  },
  {
    sku: 'CC-WAT-013',
    sourceFile: 'WhatsApp Image 2026-12-20 at 1.39.55 PM.jpeg',
    tag: 'cc-wat-013-main',
    name: 'Fixen Espresso Brown Tachymeter Chronograph',
    brand: 'FIXEN',
    price: 2499,
    description:
      'Richly layered in warm espresso tones, this Fixen chronograph balances sunray brown textures against cream sub-registers and rose-gold hands inside a matte-black case. Completed with a supple dark chocolate leather strap.',
    specifications: {
      'Dial Color': 'Espresso Brown with Cream Sub-Dials',
      'Case Material': 'Matte-Black Alloy / Steel',
      'Strap': 'Dark Chocolate Stitched Leather',
      'Display': 'Multi-Dial Tachymeter Chronograph',
      'Hands': 'Rose-Gold Tone'
    }
  },
  {
    sku: 'CC-WAT-014',
    sourceFile: 'io.jpeg',
    tag: 'cc-wat-014-main',
    name: 'Fobras Riveted Steel Ivory Skeleton Watch',
    brand: 'FOBRAS',
    price: 2999,
    description:
      'Built with bold industrial character, the Fobras Riveted Steel timepiece pairs an articulated brushed-steel case and four-screw lug architecture with an open-worked ivory dial revealing architectural gear motifs. Fitted on a textured black sport silicone strap.',
    specifications: {
      'Dial Color': 'Ivory Skeletonized Gear Motif',
      'Case Material': 'Brushed Stainless Steel with Riveted Lugs',
      'Strap': 'Textured Black Silicone',
      'Display': 'Analog Skeleton-Inspired',
      'Style': 'Industrial Sport Luxury'
    }
  },
  {
    sku: 'CC-WAT-015',
    sourceFile: 'wewq.jpeg',
    tag: 'cc-wat-015-main',
    name: 'Fobras Riveted Steel Espresso Skeleton Watch',
    brand: 'FOBRAS',
    price: 2999,
    description:
      'An expressive industrial silhouette uniting a brushed-steel riveted case with a deep chestnut-brown dial, cut-out gear bridges, and bold metallic 3-9-12 numerals. Paired with a ribbed cocoa silicone strap for rugged everyday luxury.',
    specifications: {
      'Dial Color': 'Espresso Brown Skeletonized Gear Motif',
      'Case Material': 'Brushed Stainless Steel with Riveted Lugs',
      'Strap': 'Textured Cocoa Silicone',
      'Display': 'Analog Skeleton-Inspired',
      'Style': 'Industrial Sport Luxury'
    }
  },
  {
    sku: 'CC-WAT-016',
    sourceFile: 'xyz.jpeg',
    tag: 'cc-wat-016-main',
    name: 'Horis Noir Rose-Bridge Skeleton Watch',
    brand: 'HORIS',
    price: 2799,
    description:
      'A dramatic fusion of contemporary mechanics and black-tie polish, the Horis Noir displays sculpted rose-gold open-work bridges across a deep matte-black chapter dial within a mirror-polished steel case. Finished on a white-stitched black crocodile-grain leather strap.',
    specifications: {
      'Dial Color': 'Jet Black with Rose-Gold Open-Work Bridges',
      'Case Material': 'Mirror-Polished Stainless Steel',
      'Strap': 'Black Crocodile-Grain Leather (Contrast Stitch)',
      'Display': 'Skeleton-Bridge Analog',
      'Style': 'Contemporary Luxury'
    }
  },
  {
    sku: 'CC-WAT-017',
    sourceFile: 'WhatsApp Image 2026-12-20 at 1.39.53 PM.jpeg',
    tag: 'cc-wat-017-main',
    name: 'Horis Sterling Cognac Skeleton Watch',
    brand: 'HORIS',
    price: 2799,
    description:
      'Illuminated by a silvered open-work dial with gunmetal gear bridges and crisp black baton markers, the Horis Sterling pairs mirror-bright stainless steel craftsmanship with a richly grained cognac alligator-embossed leather strap.',
    specifications: {
      'Dial Color': 'Sterling Silver with Gunmetal Open-Work Bridges',
      'Case Material': 'Mirror-Polished Stainless Steel',
      'Strap': 'Cognac Alligator-Embossed Leather',
      'Display': 'Skeleton-Bridge Analog',
      'Style': 'Contemporary Luxury'
    }
  },
  {
    sku: 'CC-WAT-018',
    sourceFile: 'WhatsApp Image 2026-12-20 at 1.39.51 PM.jpeg',
    tag: 'cc-wat-018-main',
    name: 'Fenton Dual-Time Hobnail Black Leather Watch',
    brand: 'FENTON',
    price: 2599,
    description:
      'Distinctive asymmetrical styling defines the Fenton Dual-Time watch, featuring a textured white hobnail dial accented by bold crimson 12 and 6 numerals, an independent 9 o’clock sub-time register, and a sleek matte-black case on stitched black leather.',
    specifications: {
      'Dial Color': 'Textured White Hobnail with Crimson Accents',
      'Case Material': 'Matte-Black Steel / Alloy',
      'Strap': 'Black Stitched Leather',
      'Display': 'Dual-Time Multi-Register Analog',
      'Style': 'Avant-Garde Dress Sport'
    }
  },
  {
    sku: 'CC-WAT-019',
    sourceFile: 'WhatsApp Image 2026-12-20 at 1.39.52 PM.jpeg',
    tag: 'cc-wat-019-main',
    name: 'Fenton Dual-Time Hobnail Cognac Leather Watch',
    brand: 'FENTON',
    price: 2599,
    description:
      'Combining bold statement design with warm tailored tones, this Fenton Dual-Time edition pairs an ivory-white hobnail dial, crimson 12 and 6 markers, and bronze-rimmed sub-dial against a matte-black case and cognac crocodile-embossed leather strap.',
    specifications: {
      'Dial Color': 'Ivory Hobnail with Crimson & Bronze Accents',
      'Case Material': 'Matte-Black Steel / Alloy',
      'Strap': 'Cognac Crocodile-Embossed Leather',
      'Display': 'Dual-Time Multi-Register Analog',
      'Style': 'Avant-Garde Dress Sport'
    }
  }
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB.');

  let inserted = 0;
  let skipped = 0;

  for (const w of newWatches) {
    const exists = await Product.findOne({ $or: [{ sku: w.sku }, { name: w.name }] }).lean();
    if (exists) {
      console.log(`[SKIP] ${w.sku} (${w.name}) already exists.`);
      skipped++;
      continue;
    }

    console.log(`[ADDING] ${w.sku}: ${w.name} (${w.brand})`);
    const imageUrl = await uploadAndStoreImage(w.sourceFile, w.tag);

    await Product.create({
      sku: w.sku,
      name: w.name,
      brand: w.brand,
      category: 'watches',
      description: w.description,
      price: w.price,
      discountPrice: null,
      stock: 1,
      images: [imageUrl],
      specifications: w.specifications,
      featured: false,
      isNewProduct: true,
      rating: 0,
      reviewsCount: 0
    });

    console.log(`  ✓ Inserted ${w.sku}: ${w.name} (Price: ₹${w.price})`);
    inserted++;
  }

  const totalWatches = await Product.countDocuments({ category: 'watches' });
  const totalProducts = await Product.countDocuments({});
  console.log(`\nDone! Inserted: ${inserted}, Skipped: ${skipped}. Total watches: ${totalWatches}, Total products: ${totalProducts}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Failed to add new watches:', err);
  process.exit(1);
});
