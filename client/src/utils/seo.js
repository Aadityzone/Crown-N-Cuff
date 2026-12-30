const SITE_URL = 'https://crown-n-cuff.onrender.com';
const SITE_NAME = 'Crown & Cuff';
const DEFAULT_IMAGE = `${SITE_URL}/crown-cuff-logo.png`;

const setMetaTag = (attr, key, content) => {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const setCanonicalUrl = (url) => {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
};

export const applyPageSeo = ({
  title,
  description,
  canonicalPath = '/',
  ogType = 'website',
  ogImage = DEFAULT_IMAGE,
  robots = 'index, follow',
  jsonLd = null
}) => {
  const safePath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const canonicalUrl = `${SITE_URL}${safePath === '/' ? '/' : safePath.replace(/\/+$/, '')}`;

  if (title) {
    document.title = title;
    setMetaTag('property', 'og:title', title);
    setMetaTag('name', 'twitter:title', title);
  }
  if (description) {
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:description', description);
    setMetaTag('name', 'twitter:description', description);
  }

  setMetaTag('property', 'og:site_name', SITE_NAME);
  setMetaTag('property', 'og:type', ogType);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:image', ogImage || DEFAULT_IMAGE);
  setMetaTag('name', 'twitter:image', ogImage || DEFAULT_IMAGE);
  setMetaTag('name', 'robots', robots);
  setCanonicalUrl(canonicalUrl);

  const existingScript = document.head.querySelector('script[data-seo-route="true"]');
  if (jsonLd) {
    const script = existingScript || document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-seo-route', 'true');
    script.textContent = JSON.stringify(jsonLd);
    if (!existingScript) {
      document.head.appendChild(script);
    }
  } else if (existingScript) {
    existingScript.remove();
  }
};

export const buildProductJsonLd = (product) => {
  if (!product?.slug || !product?.name) return null;

  const productUrl = `${SITE_URL}/products/${encodeURIComponent(product.slug)}`;
  const effectivePrice = Number(product.discountPrice || product.price || 0);
  const images = Array.isArray(product.images)
    ? product.images.map((img) => (img.startsWith('http') ? img : `${SITE_URL}${img.startsWith('/') ? '' : '/'}${img}`))
    : [DEFAULT_IMAGE];

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku || undefined,
    image: images,
    description: product.description || `${product.name} at Crown & Cuff.`,
    brand: {
      '@type': 'Brand',
      name: product.brand || SITE_NAME
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'INR',
      price: effectivePrice > 0 ? effectivePrice : undefined,
      availability:
        Number(product.stock) > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      seller: {
        '@id': `${SITE_URL}/#organization`
      }
    }
  };

  // Only include AggregateRating when real verified reviews exist
  if (Number(product.reviewsCount) > 0 && Number(product.rating) > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(product.rating),
      reviewCount: Number(product.reviewsCount)
    };
  }

  return schema;
};

export const STATIC_ROUTE_SEO = {
  '/': {
    title: 'Crown & Cuff | Official Store — Watches & Sunglasses in India',
    description: 'Crown & Cuff is the official online store for affordable luxury watches and sunglasses in India, with pan-India Delhivery shipping and Cash on Delivery.'
  },
  '/shop': {
    title: 'Shop Watches & Sunglasses | Crown & Cuff',
    description: 'Browse the full Crown & Cuff collection of watches and sunglasses with pan-India shipping and Cash on Delivery.'
  },
  '/watches': {
    title: 'Luxury Watches | Crown & Cuff',
    description: 'Explore watches from Crown & Cuff — selected for everyday style and gifting across India.'
  },
  '/sunglasses': {
    title: 'Designer Sunglasses | Crown & Cuff',
    description: 'Shop bold, modern sunglasses at Crown & Cuff with pan-India Delhivery shipping.'
  },
  '/perfumes': {
    title: 'Perfumes | Crown & Cuff',
    description: 'Discover the Crown & Cuff fragrance collection.'
  },
  '/about-us': {
    title: 'About Crown & Cuff | Official Brand Story',
    description: 'Learn about Crown & Cuff, an Indian e-commerce brand offering watches and sunglasses.'
  },
  '/contact-us': {
    title: 'Contact Crown & Cuff | Support & Concierge',
    description: 'Get in touch with Crown & Cuff in Sirhind, Punjab for order help and product inquiries.'
  },
  '/faq': {
    title: 'Frequently Asked Questions | Crown & Cuff',
    description: 'Answers about Crown & Cuff orders, Cash on Delivery, Delhivery shipping, and returns.'
  },
  '/shipping-policy': {
    title: 'Shipping Policy | Crown & Cuff',
    description: 'Pan-India shipping timelines and Delhivery delivery details for Crown & Cuff orders.'
  },
  '/refund-policy': {
    title: 'Refund & Cancellation Policy | Crown & Cuff',
    description: 'Read Crown & Cuff refund and cancellation policies.'
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Crown & Cuff',
    description: 'How Crown & Cuff handles customer information and privacy.'
  },
  '/terms-conditions': {
    title: 'Terms & Conditions | Crown & Cuff',
    description: 'Terms and conditions for shopping at Crown & Cuff.'
  },
  '/track-order': {
    title: 'Track Your Order | Crown & Cuff',
    description: 'Track your Crown & Cuff shipment using your Order ID and email or phone.'
  }
};
