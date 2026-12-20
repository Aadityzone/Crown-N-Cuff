const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Cart = require('../models/Cart');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`Connected to MongoDB for seeding: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to database: ${error.message}`);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // 1. Clear Database Collections
    console.log('Clearing existing collections...');
    await User.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    await Review.deleteMany({});
    await Cart.deleteMany({});

    // 2. Create Default Users
    console.log('Seeding default users...');
    const adminUser = await User.create({
      name: 'Crown Admin',
      email: 'admin@crowncuff.com',
      password: 'AdminPassword123',
      role: 'admin',
      phone: '+1 (555) 123-4567',
      addresses: [{
        street: '123 Luxury Lane',
        city: 'Beverly Hills',
        state: 'CA',
        postalCode: '90210',
        country: 'United States',
        isDefault: true
      }]
    });

    const customerUser = await User.create({
      name: 'James Harrison',
      email: 'customer@crowncuff.com',
      password: 'CustomerPassword123',
      role: 'customer',
      phone: '+1 (555) 987-6543',
      addresses: [{
        street: '456 Fashion Blvd',
        city: 'New York',
        state: 'NY',
        postalCode: '10001',
        country: 'United States',
        isDefault: true
      }]
    });

    console.log(`Default users created: Admin (${adminUser.email}), Customer (${customerUser.email})`);

    // 3. Define 23 Authentic Real Products (7 Watches, 16 Sunglasses)
    console.log('Preparing authentic luxury product catalogue (Stock: 1, Real Images)...');

    const products = [
      // === WATCHES (7) ===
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835178/crown-cuff/products/ig5ujk5luag1v15xotnz.png'
        ],
        specifications: {
          'Dial Color': 'Textured White with Orange Accents',
          'Case Material': 'Obsidian Black Stainless Steel',
          'Bracelet': 'Multi-Link Stainless Steel',
          'Display': 'Multi-Function Chronograph',
          'Case Size': '44mm'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835186/crown-cuff/products/lz5guex1bqrpnnfjfwye.png'
        ],
        specifications: {
          'Dial Color': 'Emerald Green Sunray',
          'Case Material': 'Gloss Black Stainless Steel',
          'Bracelet': 'Stainless Steel Link Bracelet',
          'Display': 'Multi-Function Chronograph',
          'Case Size': '44mm'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835192/crown-cuff/products/aczld4vjojsgytvbcml9.png'
        ],
        specifications: {
          'Dial Color': 'Textured Ivory White',
          'Case Material': 'Matte Midnight Black Steel',
          'Strap': 'Cognac Brown Stitched Leather',
          'Display': 'Multi-Dial Chronograph with Dual Pushers',
          'Case Size': '42mm'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835196/crown-cuff/products/gwsfclx7dqbncom223ag.png'
        ],
        specifications: {
          'Dial Color': 'Brushed Opaline Silver',
          'Case Material': 'Matte Black Stainless Steel',
          'Bracelet': 'Integrated Black Steel Links',
          'Display': 'Analog Three-Hand Quartz',
          'Case Shape': 'Square Cushion'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835200/crown-cuff/products/wxzwk7xtbx1exog6tejk.png'
        ],
        specifications: {
          'Dial Color': 'Chocolate Mocha Sunburst',
          'Case Material': 'Gloss Black Stainless Steel',
          'Bracelet': 'Multi-Link Steel Bracelet',
          'Display': 'Multi-Function Chronograph',
          'Case Size': '44mm'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835203/crown-cuff/products/z4flvbdwvhrzdgqd9euz.png'
        ],
        specifications: {
          'Dial Color': 'Satin Bronze with Layered Sub-Dials',
          'Case Material': 'Polished Rose Gold-Tone Steel',
          'Bracelet': 'Solid Rose Gold-Tone Link Bracelet',
          'Display': 'Analog Chronograph with Date',
          'Crown Guard': 'Signature 10 BAR Clip Design'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835207/crown-cuff/products/ndj5eafveibmw75i5l1l.png'
        ],
        specifications: {
          'Dial Color': 'Stealth Matte Black',
          'Case Material': 'Black Ion-Plated Stainless Steel',
          'Bracelet': 'Black Ion-Plated Steel Links',
          'Display': 'Analog Chronograph with Date',
          'Crown Guard': 'Signature 10 BAR Clip Design'
        }
      },

      // === SUNGLASSES (16) ===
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835209/crown-cuff/products/rukk6eusqfhapzh64dxs.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835211/crown-cuff/products/yce62wzftk0c3v2pnfwe.png'
        ],
        specifications: {
          'Frame Color': 'Matte Cobalt Blue',
          'Lens Color': 'Dark Polarized',
          'Frame Shape': 'Navigator / Rectangular',
          'Hinge Type': 'Multi-Point Collapsible Folding'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835212/crown-cuff/products/wpq8fgglvos4jexqrcot.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835213/crown-cuff/products/sedhnv0kqvn5phk6af55.png'
        ],
        specifications: {
          'Frame Color': 'Polished Gold & Havana Tortoiseshell',
          'Lens Type': 'Clear Optical Lens',
          'Frame Shape': 'Rectangular Rimless',
          'Temple Material': 'Italian Acetate with Maybach Crest'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835214/crown-cuff/products/yvwlwjhejqmhuablhu1b.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835216/crown-cuff/products/ljajo2cri7vxffvksp6t.png'
        ],
        specifications: {
          'Frame Color': 'Dark Havana Tortoiseshell',
          'Lens Color': 'Brown Gradient',
          'Frame Shape': 'Square',
          'Hardware': 'Green-Red Web Stripe with Gold Interlocking GG'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835217/crown-cuff/products/r6uzr3ehl1kgma9xj2zj.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835219/crown-cuff/products/vlt0tofqwlmdsjsb6kgp.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835221/crown-cuff/products/eomposcdbqjsibwjud2m.png'
        ],
        specifications: {
          'Frame Color': 'Gloss Black',
          'Lens Color': 'Solid Dark Black',
          'Frame Shape': 'Square',
          'Temple Detail': 'Perforated Burberry Typography'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835223/crown-cuff/products/prkxyuhjou6w4cpv8leb.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835224/crown-cuff/products/vxdk5vrlyhtsfzgxql7y.png'
        ],
        specifications: {
          'Frame Color': 'Translucent Frosted Grey',
          'Lens Color': 'Smoke Gradient',
          'Frame Shape': 'Square',
          'Hardware': 'Web Stripe with Interlocking GG Hardware'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835573/crown-cuff/products/nljd8pqon5yxgwt85lrs.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835574/crown-cuff/products/xlhp4cnfina5rprslrpo.png'
        ],
        specifications: {
          'Frame Color': 'High-Gloss Black',
          'Lens Color': 'Solid Dark Black',
          'Frame Shape': 'Rectangular Shield',
          'Hardware': 'Polished Silver-Tone DG Plaque'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835575/crown-cuff/products/oa9jabwweh0xxddmnkg9.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835577/crown-cuff/products/gk4ip2womp2ylgetoagq.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835578/crown-cuff/products/f59ut46ypxshqqhrrgtv.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835580/crown-cuff/products/wiabijto2fqpes9i4ksx.png'
        ],
        specifications: {
          'Frame Color': 'Deep-Beveled Black Acetate',
          'Lens Color': 'Solid Black UV400',
          'Frame Shape': 'Flat-Top Square',
          'Hardware': 'Gold-Tone LV Initials & Engraved Brow Bar'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835582/crown-cuff/products/jq2theykbsclls3qvztf.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835584/crown-cuff/products/ddfefnuwd7ylprc17nl4.png'
        ],
        specifications: {
          'Frame Color': 'Gloss Black',
          'Lens Color': 'Dark Grey Polarized',
          'Frame Shape': 'Navigator',
          'Hinge Type': 'Multi-Point Collapsible Folding'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835586/crown-cuff/products/zwfcgxm4c4vlqovq9zww.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835588/crown-cuff/products/ce8kgyzkbbevr6fljoys.png'
        ],
        specifications: {
          'Frame Color': 'Frosted Ash Grey Acetate',
          'Lens Color': 'Dark Smoke Tint',
          'Frame Shape': 'Square',
          'Temple Detail': 'Tonal Raised Burberry Lettering'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835589/crown-cuff/products/hqcdsfxunckrhnuwc2bc.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835591/crown-cuff/products/vidzlktdxtqjibktsags.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835592/crown-cuff/products/j1tfhtc9ooga3dioeoyo.png'
        ],
        specifications: {
          'Frame Color': 'Matte Black',
          'Lens Color': 'Solid Dark Black',
          'Frame Shape': 'Square',
          'Hardware': 'Dual Silver Pin Rivets & Enamel Web Stripe'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835594/crown-cuff/products/qziw1f3dwsxdgczv2ufj.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835595/crown-cuff/products/netsg5ygcdpttpanxhsu.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835597/crown-cuff/products/o9fgbyn7cphdosj9jqxs.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835598/crown-cuff/products/p2odv1puqrnqddedothe.png'
        ],
        specifications: {
          'Frame Color': 'Matte Graphite Grey',
          'Lens Color': 'Dark Polarized',
          'Frame Shape': 'Navigator',
          'Hinge Type': 'Multi-Point Collapsible Folding'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835600/crown-cuff/products/o159l0smmeweeojhltou.png'
        ],
        specifications: {
          'Frame Color': 'Matte Walnut Brown',
          'Lens Color': 'Dark Gradient Tint',
          'Frame Shape': 'Sport Rectangular',
          'Temple Detail': 'Colorblock Band with Green Crocodile Crest'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835601/crown-cuff/products/bha78hlsjz6rybktzz87.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835603/crown-cuff/products/euvxem5lgcv2tfshbbnl.png'
        ],
        specifications: {
          'Frame Color': 'Matte Olive Green',
          'Lens Color': 'Solid Dark Tint',
          'Frame Shape': 'Square',
          'Temple Detail': 'Tonal Burberry Block Typography'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835605/crown-cuff/products/p5x0ypv1y1zd0alhhvkn.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835607/crown-cuff/products/aejotg3yvnevmmbk1pms.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835609/crown-cuff/products/czqbr6lr2ctdlzmed3le.png'
        ],
        specifications: {
          'Frame Color': 'Matte Black',
          'Lens Color': 'Dark Polarized',
          'Frame Shape': 'Sport Rectangular',
          'Temple Detail': 'Textured Grip with Crocodile Crest & Red Stripe'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835611/crown-cuff/products/pxnwmifnclufps26exnm.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835613/crown-cuff/products/fapvuak2wwd5hidf3mp9.png',
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835615/crown-cuff/products/sbbqfp5glcv4s7ian6zs.png'
        ],
        specifications: {
          'Frame Color': 'High-Gloss Black',
          'Lens Color': 'Solid Dark Black',
          'Frame Shape': 'Geometric Hexagonal',
          'Hardware': 'Cast Silver-Tone Medusa Medallion'
        }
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
        images: [
          'https://res.cloudinary.com/x59kod6y/image/upload/v1794835617/crown-cuff/products/tkzmdyypxbcmszzofkve.png'
        ],
        specifications: {
          'Frame Color': 'High-Gloss Black',
          'Lens Color': 'Smoke Gradient',
          'Frame Shape': 'Square',
          'Hardware': 'Polished Gold-Tone Greca Key Hinges'
        }
      }
    ];

    console.log(`Seeding ${products.length} authentic products...`);
    const createdProducts = [];
    for (const p of products) {
      const created = await Product.create({
        ...p,
        rating: 0,
        reviewsCount: 0
      });
      createdProducts.push(created);
    }
    console.log(`Successfully seeded ${createdProducts.length} authentic products!`);

    // 4. Create sample completed order for customer
    console.log('Seeding sample completed order for customer...');
    const sampleOrder = await Order.create({
      user: customerUser._id,
      items: [
        {
          product: createdProducts[0]._id,
          name: createdProducts[0].name,
          image: createdProducts[0].images[0],
          quantity: 1,
          price: createdProducts[0].price
        },
        {
          product: createdProducts[7]._id,
          name: createdProducts[7].name,
          image: createdProducts[7].images[0],
          quantity: 1,
          price: createdProducts[7].price
        }
      ],
      shippingAddress: {
        fullName: customerUser.name,
        phone: customerUser.phone,
        street: '456 Fashion Blvd',
        city: 'New York',
        state: 'NY',
        postalCode: '10001',
        country: 'United States'
      },
      subtotal: createdProducts[0].price + createdProducts[7].price,
      discount: 0,
      shipping: 0,
      tax: 0,
      total: createdProducts[0].price + createdProducts[7].price,
      paymentMethod: 'card',
      paymentStatus: 'paid',
      orderStatus: 'delivered'
    });

    // 5. Create sample reviews for selected authentic products
    console.log('Seeding sample reviews on real products...');
    const watchReview = await Review.create({
      user: customerUser._id,
      userName: customerUser.name,
      product: createdProducts[0]._id, // NaviPlus Obsidian
      order: sampleOrder._id,
      rating: 5,
      comment: 'The obsidian finish and textured dial look spectacular in person. Heavy, substantial feel on the wrist.'
    });

    const sunReview = await Review.create({
      user: customerUser._id,
      userName: customerUser.name,
      product: createdProducts[7]._id, // Gucci Polarized Navigator
      order: sampleOrder._id,
      rating: 5,
      comment: 'Super convenient folding mechanism! The lenses are crystal clear and the cobalt blue frame looks stunning.'
    });

    // Update product ratings
    createdProducts[0].rating = 5.0;
    createdProducts[0].reviewsCount = 1;
    await createdProducts[0].save();

    createdProducts[7].rating = 5.0;
    createdProducts[7].reviewsCount = 1;
    await createdProducts[7].save();

    console.log('Successfully seeded sample reviews!');
    console.log('Database Seeding Completed Successfully with 100% Real Products!');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    process.exit(1);
  }
};

connectDB().then(seedData);
