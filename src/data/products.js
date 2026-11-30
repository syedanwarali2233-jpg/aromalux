// Product catalog for AromaLux
// Structured for easy future synchronization with a Node.js / Express / MongoDB backend.

export const DELIVERY_THRESHOLD = 1200;
export const STANDARD_DELIVERY_CHARGE = 99;

export const products = [
  {
    id: 'aromalux-001',
    slug: 'oud-royale',
    name: 'Oud Royale',
    price: 1499,
    formattedPrice: '₹1,499',
    category: 'Luxury Oud',
    volume: '100 ml · Eau de Parfum',
    shortDescription:
      'A rich and sophisticated fragrance with deep woody and oriental notes.',
    detailedDescription:
      'Oud Royale commands attention from the very first mist. Crafted with aged agarwood resin, smoky saffron threads, and warm Madagascar amber, this evening signature settles onto the skin with velvety depth and enduring presence.',
    image: '/src/assets/images/product_oud_royale_1795552551630.jpg',
    notes: {
      top: 'Kashmiri Saffron, Pink Pepper, Bergamot',
      heart: 'Aged Cambodian Oud, Turkish Rose, Frankincense',
      base: 'Warm Amber, Sandalwood, Patchouli Leaf',
    },
    features: [
      '22% Extrait-grade perfume oil concentration',
      'Up to 12 hours of skin longevity',
      'Hand-finished dark smoked glass flacon with brushed brass cap',
      'IFRA-compliant botanical & resin formulation',
    ],
  },
  {
    id: 'aromalux-002',
    slug: 'velvet-rose',
    name: 'Velvet Rose',
    price: 999,
    formattedPrice: '₹999',
    category: 'Floral Fragrance',
    volume: '100 ml · Eau de Parfum',
    shortDescription:
      'An elegant floral fragrance with beautiful rose and soft musk notes.',
    detailedDescription:
      'Velvet Rose captures the timeless poise of hand-picked Damask rose petals bathed in golden afternoon light. Balanced with creamy white musk, soft cashmere wood, and a whisper of honeyed peony, it transitions effortlessly from daytime elegance to evening grace.',
    image: '/src/assets/images/product_velvet_rose_1795552552277.jpg',
    notes: {
      top: 'Mandarin Blossom, White Peach, Crushed Lychee',
      heart: 'Damask Rose Absolute, Soft Peony, Orris Butter',
      base: 'Velvet White Musk, Cashmere Wood, Warm Vanilla Bean',
    },
    features: [
      '20% Eau de Parfum concentration for luminous sillage',
      '8–10 hours of balanced floral wear',
      'Faceted crystal glass flacon with sculpted gold cap',
      'Cruelty-free & paraben-free fine fragrance blend',
    ],
  },
  {
    id: 'aromalux-003',
    slug: 'aqua-fresh',
    name: 'Aqua Fresh',
    price: 799,
    formattedPrice: '₹799',
    category: 'Fresh Fragrance',
    volume: '100 ml · Eau de Parfum',
    shortDescription:
      'A refreshing fragrance with citrus and aquatic notes.',
    detailedDescription:
      'Aqua Fresh evokes crisp coastal air at sunrise. Zesty Calabrian bergamot and crushed mint open into a clean marine heart, anchored by cool cedarwood and mineral driftwood for an invigorating everyday signature.',
    image: '/src/assets/images/product_aqua_fresh_1795552552959.jpg',
    notes: {
      top: 'Calabrian Bergamot, Amalfi Lemon, Crushed Spearmint',
      heart: 'Sea Salt Accord, Blue Lotus, Neroli',
      base: 'White Cedarwood, Mineral Driftwood, Clean Musk',
    },
    features: [
      '18% crisp Eau de Parfum formulation designed for humid climates',
      '6–8 hours of clean, refreshing projection',
      'Minimalist heavy crystal bottle with champagne-gold atomizer',
      'Ideal for daily office, travel, and warm-weather wear',
    ],
  },
];

export function formatINR(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function getProductBySlug(slug) {
  return products.find((product) => product.slug === slug);
}

export function getRelatedProducts(currentSlug) {
  return products.filter((product) => product.slug !== currentSlug);
}
