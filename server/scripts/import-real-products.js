require('dotenv').config({ path: '../.env' });
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const cloudinary = require('../config/cloudinary');
const Product = require('../models/Product');

const WATCHES_DIR = 'C:\\Users\\Aaditya Kumar\\OneDrive\\Pictures\\watch';
const SUNGLASSES_DIR = 'C:\\Users\\Aaditya Kumar\\OneDrive\\Pictures\\ai sunglass';

const SERVER_UPLOADS_DIR = path.resolve(__dirname, '../uploads/products');
const CLIENT_UPLOADS_DIR = path.resolve(__dirname, '../../client/public/uploads/products');

fs.mkdirSync(SERVER_UPLOADS_DIR, { recursive: true });
fs.mkdirSync(CLIENT_UPLOADS_DIR, { recursive: true });

// Upload / cache mapping
const imageCacheFile = path.resolve(__dirname, 'uploaded-images-cache.json');
let imageCache = {};
if (fs.existsSync(imageCacheFile)) {
  try {
    imageCache = JSON.parse(fs.readFileSync(imageCacheFile, 'utf8'));
  } catch (e) {}
}

async function uploadOrCopyImage(sourcePath, friendlyBaseName) {
  const fileName = path.basename(sourcePath);
  const ext = path.extname(sourcePath);
  const targetFileName = `${friendlyBaseName}${ext}`;

  // Copy locally to both server/uploads/products and client/public/uploads/products
  const serverDest = path.join(SERVER_UPLOADS_DIR, targetFileName);
  const clientDest = path.join(CLIENT_UPLOADS_DIR, targetFileName);
  fs.copyFileSync(sourcePath, serverDest);
  fs.copyFileSync(sourcePath, clientDest);
  const localUrl = `/uploads/products/${targetFileName}`;

  // Check cache for Cloudinary upload
  if (imageCache[fileName]) {
    console.log(`  [Cached Cloudinary] ${fileName} -> ${imageCache[fileName]}`);
    return imageCache[fileName];
  }

  // Upload to Cloudinary
  try {
    console.log(`  [Uploading to Cloudinary] ${fileName}...`);
    const result = await cloudinary.uploader.upload(sourcePath, {
      folder: 'crown-cuff/products',
      resource_type: 'image'
    });
    imageCache[fileName] = result.secure_url;
    fs.writeFileSync(imageCacheFile, JSON.stringify(imageCache, null, 2));
    console.log(`  [Cloudinary OK] ${result.secure_url}`);
    return result.secure_url;
  } catch (err) {
    console.warn(`  [Cloudinary upload failed, falling back to local URL]: ${err.message}`);
    return localUrl;
  }
}

async function run() {
  console.log('==================================================');
  console.log('   CROWNCUFF REAL PRODUCT IMPORT & MIGRATION');
  console.log('==================================================\n');

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.\n');

    // 1. WATCH DEFINITIONS
    const watchConfigs = [
      {
        sku: 'CC-WAT-001',
        name: 'NaviPlus Obsidian Steel Chronograph',
        brand: 'NAVIPLUS',
        category: 'watches',
        price: 4499,
        discountPrice: 3999,
        stock: 1,
        featured: true,
        isNewProduct: true,
        description: 'A striking luxury chronograph showcasing a high-polish obsidian black stainless steel case and multi-link bracelet. The dual-textured white dial features contrasting amber-orange indices, three sub-dials, and luminous hands for refined sport-luxe elegance.',
        specifications: {
          'Dial Color': 'Textured White with Orange Accents',
          'Case Material': 'Obsidian Black Stainless Steel',
          'Bracelet': 'Multi-Link Stainless Steel',
          'Display': 'Multi-Function Chronograph',
          'Case Size': '44mm'
        },
        imageFiles: [
          { file: path.join(WATCHES_DIR, '48626ddc-8cea-48d1-b60d-ec35d43da61c.png'), tag: 'cc-wat-001-main' }
        ]
      },
      {
        sku: 'CC-WAT-002',
        name: 'NaviPlus Emerald Sunray Chronograph',
        brand: 'NAVIPLUS',
        category: 'watches',
        price: 4799,
        discountPrice: 4199,
        stock: 1,
        featured: true,
        isNewProduct: true,
        description: 'An eye-catching timepiece defined by its rich emerald green sunray dial and deep black stainless steel bracelet. Outfitted with bold geometric indices, triple sub-dials, and rose-gold outlined arrow hands.',
        specifications: {
          'Dial Color': 'Emerald Green Sunray',
          'Case Material': 'Gloss Black Stainless Steel',
          'Bracelet': 'Stainless Steel Link Bracelet',
          'Display': 'Multi-Function Chronograph',
          'Case Size': '44mm'
        },
        imageFiles: [
          { file: path.join(WATCHES_DIR, '9aab1a1d-9996-4f78-8c15-7cebafad4eb9.png'), tag: 'cc-wat-002-main' }
        ]
      },
      {
        sku: 'CC-WAT-003',
        name: 'Fixen Heritage Cognac Leather Chronograph',
        brand: 'FIXEN',
        category: 'watches',
        price: 3899,
        discountPrice: 3299,
        stock: 1,
        featured: false,
        isNewProduct: true,
        description: 'A classic dress chronograph highlighted by a guilloche-textured ivory dial, rose-gold-toned faceted hour markers, and three precision sub-dials. Fitted with a rich cognac brown leather strap with contrast edge stitching.',
        specifications: {
          'Dial Color': 'Textured Ivory White',
          'Case Material': 'Matte Midnight Black Steel',
          'Strap': 'Cognac Brown Stitched Leather',
          'Display': 'Multi-Dial Chronograph with Dual Pushers',
          'Case Size': '42mm'
        },
        imageFiles: [
          { file: path.join(WATCHES_DIR, 'd76c6380-22f2-4530-ab7e-2490cad29863.png'), tag: 'cc-wat-003-main' }
        ]
      },
      {
        sku: 'CC-WAT-004',
        name: 'Titan Minimalist Cushion Silver Quartz',
        brand: 'TITAN',
        category: 'watches',
        price: 6295,
        discountPrice: 5495,
        stock: 1,
        featured: false,
        isNewProduct: true,
        description: 'Distinguished by a sleek square cushion-shaped case, this Titan timepiece embodies pure minimalist poise. Features a brushed silver-white dial with slender baton indices, paired with a seamless matte black link bracelet.',
        specifications: {
          'Dial Color': 'Brushed Opaline Silver',
          'Case Material': 'Matte Black Stainless Steel',
          'Bracelet': 'Integrated Black Steel Links',
          'Display': 'Analog Three-Hand Quartz',
          'Case Shape': 'Square Cushion'
        },
        imageFiles: [
          { file: path.join(WATCHES_DIR, 'e3e0c37f-a553-49af-afcf-9acbcb6e515a.png'), tag: 'cc-wat-004-main' }
        ]
      },
      {
        sku: 'CC-WAT-005',
        name: 'NaviPlus Mocha Sunburst Chronograph',
        brand: 'NAVIPLUS',
        category: 'watches',
        price: 4650,
        discountPrice: 3950,
        stock: 1,
        featured: false,
        isNewProduct: false,
        description: 'A sophisticated warm-toned chronograph featuring a deep chocolate mocha dial, faceted rectangular hour markers, and contrasting white sub-dial chapter rings on a gleaming black stainless steel case.',
        specifications: {
          'Dial Color': 'Chocolate Mocha Sunburst',
          'Case Material': 'Gloss Black Stainless Steel',
          'Bracelet': 'Multi-Link Steel Bracelet',
          'Display': 'Multi-Function Chronograph',
          'Case Size': '44mm'
        },
        imageFiles: [
          { file: path.join(WATCHES_DIR, 'e4620016-5cf5-4038-addc-6467221caa49.png'), tag: 'cc-wat-005-main' }
        ]
      },
      {
        sku: 'CC-WAT-006',
        name: 'Diesel Mega Chief Rose Gold Chronograph',
        brand: 'DIESEL',
        category: 'watches',
        price: 14995,
        discountPrice: 12995,
        stock: 1,
        featured: true,
        isNewProduct: false,
        description: 'A commanding industrial silhouette crafted in warm rose-gold-toned stainless steel. Features an oversized case, iconic crown protector plaque with 10 BAR engraving, prominent 12 numeral, and three layered chronograph sub-dials on a satin bronze dial.',
        specifications: {
          'Dial Color': 'Satin Bronze with Layered Sub-Dials',
          'Case Material': 'Polished Rose Gold-Tone Steel',
          'Bracelet': 'Solid Rose Gold-Tone Link Bracelet',
          'Display': 'Analog Chronograph with Date',
          'Crown Guard': 'Signature 10 BAR Clip Design'
        },
        imageFiles: [
          { file: path.join(WATCHES_DIR, 'f378fac7-b7a8-4aa4-83c1-8f31eae1d349.png'), tag: 'cc-wat-006-main' }
        ]
      },
      {
        sku: 'CC-WAT-007',
        name: 'Diesel Mega Chief Stealth Black Chronograph',
        brand: 'DIESEL',
        category: 'watches',
        price: 15495,
        discountPrice: 13495,
        stock: 1,
        featured: true,
        isNewProduct: true,
        description: 'An assertive statement timepiece finished in full stealth black ion plating. Showcases an oversized dial with a signature crown bridge guard, contrasting silver hour indices, oversized 12 index, and precision chronograph registers.',
        specifications: {
          'Dial Color': 'Stealth Matte Black',
          'Case Material': 'Black Ion-Plated Stainless Steel',
          'Bracelet': 'Black Ion-Plated Steel Links',
          'Display': 'Analog Chronograph with Date',
          'Crown Guard': 'Signature 10 BAR Clip Design'
        },
        imageFiles: [
          { file: path.join(WATCHES_DIR, 'fe1c2d47-e4c8-4830-92dc-e92fa5e6b0da.png'), tag: 'cc-wat-007-main' }
        ]
      }
    ];

    // 2. SUNGLASSES DEFINITIONS WITH GROUPED GALLERIES
    const sunglassesConfigs = [
      {
        sku: 'CC-SUN-001',
        name: 'Gucci Polarized Foldable Navigator — Cobalt Blue',
        brand: 'Gucci',
        category: 'sunglasses',
        price: 8990,
        discountPrice: 7490,
        stock: 1,
        featured: true,
        isNewProduct: true,
        description: 'Matte cobalt blue rectangular navigator sunglasses engineered with articulated folding temple hinges for compact portability. Features dark polarized lenses and signature red-and-green web stripe accents at the folding joints.',
        specifications: {
          'Frame Color': 'Matte Cobalt Blue',
          'Lens Color': 'Dark Polarized',
          'Frame Shape': 'Navigator / Rectangular',
          'Hinge Type': 'Multi-Point Collapsible Folding'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '57b6efaf-8eb5-4f84-981c-862a58c01a3b.png'), tag: 'cc-sun-001-main' },
          { file: path.join(SUNGLASSES_DIR, '0267ea2e-72fe-4156-9d5c-5df56decb642.png'), tag: 'cc-sun-001-angle' }
        ]
      },
      {
        sku: 'CC-SUN-002',
        name: 'Maybach Luxury Rimless Gold & Tortoiseshell Eyewear',
        brand: 'Maybach',
        category: 'sunglasses',
        price: 18500,
        discountPrice: 15900,
        stock: 1,
        featured: true,
        isNewProduct: false,
        description: 'Exquisite rimless optical frames with a polished gold-toned bridge, delicate nose mounts, and hand-finished Havana tortoiseshell acetate temples bearing the gilded Maybach crest emblem.',
        specifications: {
          'Frame Color': 'Polished Gold & Havana Tortoiseshell',
          'Lens Type': 'Clear Optical Lens',
          'Frame Shape': 'Rectangular Rimless',
          'Temple Material': 'Italian Acetate with Maybach Crest'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '09bfbd74-4700-4242-b887-8b4626823158.png'), tag: 'cc-sun-002-main' },
          { file: path.join(SUNGLASSES_DIR, '9b5448e8-b25c-4adf-b745-1adae2643a9e.png'), tag: 'cc-sun-002-angle' }
        ]
      },
      {
        sku: 'CC-SUN-003',
        name: 'Gucci Havana Tortoiseshell Square Sunglasses',
        brand: 'Gucci',
        category: 'sunglasses',
        price: 9490,
        discountPrice: 7990,
        stock: 1,
        featured: true,
        isNewProduct: false,
        description: 'Timeless square sunglasses crafted from high-luster dark Havana tortoiseshell acetate. Complemented by warm brown gradient lenses and wide temples adorned with the signature green-red-green web stripe and gold interlocking GG emblem.',
        specifications: {
          'Frame Color': 'Dark Havana Tortoiseshell',
          'Lens Color': 'Brown Gradient',
          'Frame Shape': 'Square',
          'Hardware': 'Green-Red Web Stripe with Gold Interlocking GG'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '1487d3dd-11ce-48ff-857b-6c10f133d59d.png'), tag: 'cc-sun-003-main' },
          { file: path.join(SUNGLASSES_DIR, '8fdca6a9-3117-48db-8e59-bb1efc9b1b05.png'), tag: 'cc-sun-003-angle' }
        ]
      },
      {
        sku: 'CC-SUN-004',
        name: 'Burberry Bold Black Logo Temple Sunglasses',
        brand: 'Burberry',
        category: 'sunglasses',
        price: 8200,
        discountPrice: 6900,
        stock: 1,
        featured: false,
        isNewProduct: true,
        description: 'Modern square silhouette in gloss black acetate paired with solid dark UV lenses. Defined by substantial statement temples featuring perforated white Burberry block lettering for an iconic high-fashion profile.',
        specifications: {
          'Frame Color': 'Gloss Black',
          'Lens Color': 'Solid Dark Black',
          'Frame Shape': 'Square',
          'Temple Detail': 'Perforated Burberry Typography'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '209f0bf0-8f39-4164-aea4-71311de732c1.png'), tag: 'cc-sun-004-main' },
          { file: path.join(SUNGLASSES_DIR, '2edbe7fb-420d-47c1-bfef-b6972ff361b3.png'), tag: 'cc-sun-004-side' },
          { file: path.join(SUNGLASSES_DIR, '6d7e2f52-6fc1-4c51-b08d-445fdec45b81.png'), tag: 'cc-sun-004-back' }
        ]
      },
      {
        sku: 'CC-SUN-005',
        name: 'Gucci Translucent Frosted Grey Square Sunglasses',
        brand: 'Gucci',
        category: 'sunglasses',
        price: 9200,
        discountPrice: 7800,
        stock: 1,
        featured: false,
        isNewProduct: true,
        description: 'Contemporary square frames sculpted from translucent crystal frosted grey acetate. Features smooth smoke gradient lenses and temples enriched with the red-and-green House web stripe and polished interlocking GG insignia.',
        specifications: {
          'Frame Color': 'Translucent Frosted Grey',
          'Lens Color': 'Smoke Gradient',
          'Frame Shape': 'Square',
          'Hardware': 'Web Stripe with Interlocking GG Hardware'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '7cc8bef0-b458-49ed-83be-978d76a4ac46.png'), tag: 'cc-sun-005-main' },
          { file: path.join(SUNGLASSES_DIR, '30a15e02-9d1c-4b75-b616-9e46e2658301.png'), tag: 'cc-sun-005-angle' }
        ]
      },
      {
        sku: 'CC-SUN-006',
        name: 'Dolce & Gabbana Metallic Plaque Shield Sunglasses',
        brand: 'Dolce & Gabbana',
        category: 'sunglasses',
        price: 10500,
        discountPrice: 8900,
        stock: 1,
        featured: true,
        isNewProduct: false,
        description: 'Substantial black acetate rectangular sunglasses crowned with a silver DG bridge emblem and engraved metal D&G temple plaques. Finished with solid dark lenses and subtle rivet detailing.',
        specifications: {
          'Frame Color': 'High-Gloss Black',
          'Lens Color': 'Solid Dark Black',
          'Frame Shape': 'Rectangular Shield',
          'Hardware': 'Polished Silver-Tone DG Plaque'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '71049b9c-d5e8-457d-bdc0-78f4d9939101.png'), tag: 'cc-sun-006-main' },
          { file: path.join(SUNGLASSES_DIR, '30bf53a5-830e-460b-b6b7-f0b28b4e898e.png'), tag: 'cc-sun-006-angle' }
        ]
      },
      {
        sku: 'CC-SUN-007',
        name: 'Louis Vuitton Deep-Bevel Flat-Top Sunglasses',
        brand: 'Louis Vuitton',
        category: 'sunglasses',
        price: 19900,
        discountPrice: 16900,
        stock: 1,
        featured: true,
        isNewProduct: true,
        description: 'Architectural flat-top silhouette in deep-beveled black acetate. Highlights include an engraved silver-toned metal brow bar, laser-etched LV circle on the lens, and polished gold-toned LV initials along the wide temples.',
        specifications: {
          'Frame Color': 'Deep-Beveled Black Acetate',
          'Lens Color': 'Solid Black UV400',
          'Frame Shape': 'Flat-Top Square',
          'Hardware': 'Gold-Tone LV Initials & Engraved Brow Bar'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '497c4e6d-25c9-4587-affc-b044598ae3e2.png'), tag: 'cc-sun-007-main' },
          { file: path.join(SUNGLASSES_DIR, '724480f4-1c31-4688-99a5-c20484965f56.png'), tag: 'cc-sun-007-angle' },
          { file: path.join(SUNGLASSES_DIR, '3480c812-a321-4e2e-afa8-915db88b14e1.png'), tag: 'cc-sun-007-profile' },
          { file: path.join(SUNGLASSES_DIR, '5a816312-44b1-48d9-bfca-4008a388b46c.png'), tag: 'cc-sun-007-alternate' }
        ]
      },
      {
        sku: 'CC-SUN-008',
        name: 'Gucci Polarized Foldable Sunglasses — Gloss Black',
        brand: 'Gucci',
        category: 'sunglasses',
        price: 8990,
        discountPrice: 7590,
        stock: 1,
        featured: false,
        isNewProduct: false,
        description: 'A luxurious collapsible frame in gloss black acetate with dark polarized lenses. Built with precision multi-point folding hinges accented by Gucci\'s iconic red-and-green web stripes.',
        specifications: {
          'Frame Color': 'Gloss Black',
          'Lens Color': 'Dark Grey Polarized',
          'Frame Shape': 'Navigator',
          'Hinge Type': 'Multi-Point Collapsible Folding'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '547b6b22-90c6-46a3-b238-ff340d427aa7.png'), tag: 'cc-sun-008-main' },
          { file: path.join(SUNGLASSES_DIR, '914aa4ce-56cd-4f82-9746-9f884ebd74a4.png'), tag: 'cc-sun-008-angle' }
        ]
      },
      {
        sku: 'CC-SUN-009',
        name: 'Burberry Frosted Ash Grey Square Sunglasses',
        brand: 'Burberry',
        category: 'sunglasses',
        price: 8450,
        discountPrice: 7150,
        stock: 1,
        featured: false,
        isNewProduct: true,
        description: 'Modern square silhouette fashioned from translucent frosted ash grey acetate. Fitted with dark UV lenses and wide temples featuring tonal raised Burberry lettering.',
        specifications: {
          'Frame Color': 'Frosted Ash Grey Acetate',
          'Lens Color': 'Dark Smoke Tint',
          'Frame Shape': 'Square',
          'Temple Detail': 'Tonal Raised Burberry Lettering'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '568b5d4c-b5ba-4e20-ae40-77e359287f9a.png'), tag: 'cc-sun-009-main' },
          { file: path.join(SUNGLASSES_DIR, 'aa61250f-7396-49e6-adb3-a3b1f00952f2.png'), tag: 'cc-sun-009-angle' }
        ]
      },
      {
        sku: 'CC-SUN-010',
        name: 'Gucci Matte Black Square Web Sunglasses',
        brand: 'Gucci',
        category: 'sunglasses',
        price: 9100,
        discountPrice: 7700,
        stock: 1,
        featured: false,
        isNewProduct: false,
        description: 'Solid matte black square sunglasses accented by dual silver front pin rivets. Wide temples feature the heritage green-and-red web stripe crowned with the interlocking GG emblem.',
        specifications: {
          'Frame Color': 'Matte Black',
          'Lens Color': 'Solid Dark Black',
          'Frame Shape': 'Square',
          'Hardware': 'Dual Silver Pin Rivets & Enamel Web Stripe'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '57eba5b1-8ca9-4306-b4c1-827a0cf1aa41.png'), tag: 'cc-sun-010-main' },
          { file: path.join(SUNGLASSES_DIR, 'e4d6781f-c88e-4435-96d3-ecd5d2a43d81.png'), tag: 'cc-sun-010-angle' },
          { file: path.join(SUNGLASSES_DIR, 'bbac235f-be29-4eac-a09b-befdbef3d950.png'), tag: 'cc-sun-010-back' }
        ]
      },
      {
        sku: 'CC-SUN-011',
        name: 'Gucci Polarized Foldable Sunglasses — Matte Graphite',
        brand: 'Gucci',
        category: 'sunglasses',
        price: 9300,
        discountPrice: 7850,
        stock: 1,
        featured: false,
        isNewProduct: false,
        description: 'Compact folding sunglasses finished in subtle matte graphite grey. Outfitted with high-contrast polarized lenses and articulated folding joints detailed with signature web colors.',
        specifications: {
          'Frame Color': 'Matte Graphite Grey',
          'Lens Color': 'Dark Polarized',
          'Frame Shape': 'Navigator',
          'Hinge Type': 'Multi-Point Collapsible Folding'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '5bfe2943-cf12-48d3-95d3-fb33f88a8369.png'), tag: 'cc-sun-011-main' },
          { file: path.join(SUNGLASSES_DIR, '6b457232-da71-4b48-8b17-9b2b4698fddc.png'), tag: 'cc-sun-011-lower' },
          { file: path.join(SUNGLASSES_DIR, 'd8330976-4f81-4f3c-b04a-67b2f8caa15d.png'), tag: 'cc-sun-011-angle' },
          { file: path.join(SUNGLASSES_DIR, 'ea96ce09-d52c-486b-a7a5-363d4397aec2.png'), tag: 'cc-sun-011-side' }
        ]
      },
      {
        sku: 'CC-SUN-012',
        name: 'Lacoste Sport Matte Walnut Sunglasses',
        brand: 'Lacoste',
        category: 'sunglasses',
        price: 4990,
        discountPrice: 4190,
        stock: 1,
        featured: false,
        isNewProduct: true,
        description: 'Athletic rectangular sunglasses finished in matte walnut brown. Features textured grip temples highlighted with an energetic orange and white colorblock band and the iconic green Lacoste crocodile.',
        specifications: {
          'Frame Color': 'Matte Walnut Brown',
          'Lens Color': 'Dark Gradient Tint',
          'Frame Shape': 'Sport Rectangular',
          'Temple Detail': 'Colorblock Band with Green Crocodile Crest'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '5e0c5373-3da1-4762-829c-4f8058cf57f0.png'), tag: 'cc-sun-012-main' }
        ]
      },
      {
        sku: 'CC-SUN-013',
        name: 'Burberry Matte Olive Green Square Sunglasses',
        brand: 'Burberry',
        category: 'sunglasses',
        price: 8300,
        discountPrice: 6950,
        stock: 1,
        featured: false,
        isNewProduct: false,
        description: 'An earthy military-inspired square frame in smooth matte olive green acetate. Matched with dark UV-protective lenses and substantial temples displaying bold tonal Burberry block typography.',
        specifications: {
          'Frame Color': 'Matte Olive Green',
          'Lens Color': 'Solid Dark Tint',
          'Frame Shape': 'Square',
          'Temple Detail': 'Tonal Burberry Block Typography'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, 'a5c2ea2b-c59d-43dc-b7ea-af3ce794325f.png'), tag: 'cc-sun-013-main' },
          { file: path.join(SUNGLASSES_DIR, '628ed08b-0103-4b81-810e-88894eb3627d.png'), tag: 'cc-sun-013-angle' }
        ]
      },
      {
        sku: 'CC-SUN-014',
        name: 'Lacoste Sport Polarized Matte Black Sunglasses',
        brand: 'Lacoste',
        category: 'sunglasses',
        price: 5250,
        discountPrice: 4450,
        stock: 1,
        featured: true,
        isNewProduct: false,
        description: 'Ergonomic matte black rectangular sunglasses engineered for outdoor performance. Features premium polarized lenses, textured temple grips, racing red stripe accents, and the iconic Lacoste crocodile crest.',
        specifications: {
          'Frame Color': 'Matte Black',
          'Lens Color': 'Dark Polarized',
          'Frame Shape': 'Sport Rectangular',
          'Temple Detail': 'Textured Grip with Crocodile Crest & Red Stripe'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, '92e2f01c-4ac8-4adb-acb2-a541715987a0.png'), tag: 'cc-sun-014-main' },
          { file: path.join(SUNGLASSES_DIR, '9fa5784d-8fa8-467a-8acd-48cc3504697c.png'), tag: 'cc-sun-014-angle' },
          { file: path.join(SUNGLASSES_DIR, 'eaaba413-6237-48eb-9c7c-d11a881ed1ba.png'), tag: 'cc-sun-014-side' }
        ]
      },
      {
        sku: 'CC-SUN-015',
        name: 'Versace Medusa Cast Geometric Black Sunglasses',
        brand: 'Versace',
        category: 'sunglasses',
        price: 12800,
        discountPrice: 10900,
        stock: 1,
        featured: true,
        isNewProduct: true,
        description: 'Dramatic geometric hexagonal silhouette in deep gloss black acetate with dark tinted lenses. Highlighted by wide statement temples adorned with an ornate silver-toned Medusa medallion.',
        specifications: {
          'Frame Color': 'High-Gloss Black',
          'Lens Color': 'Solid Dark Black',
          'Frame Shape': 'Geometric Hexagonal',
          'Hardware': 'Cast Silver-Tone Medusa Medallion'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, 'c1c7d7e4-f1fb-479b-98c5-2ffc26c02a62.png'), tag: 'cc-sun-015-main' },
          { file: path.join(SUNGLASSES_DIR, '35cf8185-b105-4d9f-850a-3e131a801b5d.png'), tag: 'cc-sun-015-front' },
          { file: path.join(SUNGLASSES_DIR, 'e67237fe-49bd-4fe3-b610-b4a2563cea98.png'), tag: 'cc-sun-015-side' }
        ]
      },
      {
        sku: 'CC-SUN-016',
        name: 'Versace Greca Square Black Sunglasses',
        brand: 'Versace',
        category: 'sunglasses',
        price: 11900,
        discountPrice: 9900,
        stock: 1,
        featured: false,
        isNewProduct: true,
        description: 'Luxurious black square sunglasses featuring smoke gradient lenses and polished gold-toned Greca key hardware at the temple hinges. A sophisticated blend of Italian glamour and everyday wearability.',
        specifications: {
          'Frame Color': 'High-Gloss Black',
          'Lens Color': 'Smoke Gradient',
          'Frame Shape': 'Square',
          'Hardware': 'Polished Gold-Tone Greca Key Hinges'
        },
        imageFiles: [
          { file: path.join(SUNGLASSES_DIR, 'ed8ba4ea-ce12-4081-af64-a12d0ca409b7.png'), tag: 'cc-sun-016-main' }
        ]
      }
    ];

    const allConfigs = [...watchConfigs, ...sunglassesConfigs];
    console.log(`Configured ${allConfigs.length} authentic products (${watchConfigs.length} watches, ${sunglassesConfigs.length} sunglasses).\n`);

    // 3. PROCESS IMAGES AND BUILD PRODUCT DOCUMENTS
    const importedProducts = [];

    for (let i = 0; i < allConfigs.length; i++) {
      const cfg = allConfigs[i];
      console.log(`[${i + 1}/${allConfigs.length}] Processing ${cfg.sku}: ${cfg.name}...`);

      const uploadedUrls = [];
      for (let j = 0; j < cfg.imageFiles.length; j++) {
        const item = cfg.imageFiles[j];
        if (!fs.existsSync(item.file)) {
          throw new Error(`File not found: ${item.file}`);
        }
        const uploadedUrl = await uploadOrCopyImage(item.file, item.tag);
        uploadedUrls.push(uploadedUrl);
      }

      importedProducts.push({
        name: cfg.name,
        brand: cfg.brand,
        category: cfg.category,
        description: cfg.description,
        price: cfg.price,
        discountPrice: cfg.discountPrice,
        stock: cfg.stock,
        sku: cfg.sku,
        images: uploadedUrls,
        specifications: cfg.specifications,
        featured: cfg.featured,
        isNewProduct: cfg.isNewProduct,
        rating: 0,
        reviewsCount: 0
      });
    }

    // 4. CLEAN OUT FAKE PRODUCTS AND INSERT REAL PRODUCTS
    console.log('\nCleaning out fake products from database...');
    const deleteResult = await Product.deleteMany({});
    console.log(`Deleted ${deleteResult.deletedCount} old/fake products.`);

    console.log(`Inserting ${importedProducts.length} authentic products into database...`);
    for (const p of importedProducts) {
      await Product.create(p);
      console.log(`  ✓ Inserted ${p.sku}: ${p.name} (Stock: ${p.stock}, Price: ₹${p.price}, Images: ${p.images.length})`);
    }

    console.log('\nAll real products imported successfully!');
    process.exit(0);

  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

run();
