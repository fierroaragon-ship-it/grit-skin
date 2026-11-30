const labels = {
  shoes: { es: 'Calzado', en: 'Footwear' },
  clothing: { es: 'Moda masculina', en: 'Menswear' },
  accessory: { es: 'Accesorios', en: 'Accessories' },
  skin: { es: 'Cuidado facial', en: 'Facial care' },
  grooming: { es: 'Cuidado personal', en: 'Personal care' },
  eyewear: { es: 'Lentes de sol', en: 'Sunglasses' },
};

const merchants = {
  Adidas: { origin: 'https://www.adidas.mx', awin: 79918 },
  Lacoste: { origin: 'https://www.lacoste.com', awin: 32585 },
  'Terez & Honor': { origin: 'https://terezandhonor.com', awin: 110224 },
  SmartBuyGlasses: { origin: 'https://www.lentesworld.com.mx', store: 'LentesWorld México' },
};

function listing(brand, slug, type, es, en, path) {
  const merchant = merchants[brand];
  const destination = new URL(path, merchant.origin).href;
  const typeLabel = labels[type];
  const name = { es, en };
  const store = merchant.store || brand;
  const category = { skin: 'skin-care', grooming: 'grooming' }[type] || 'mens-essentials';
  const url = merchant.awin
    ? `https://www.awin1.com/cread.php?${new URLSearchParams({ awinmid: merchant.awin, awinaffid: '3132227', ued: destination })}`
    : destination;

  return {
    brand,
    slug,
    category,
    name,
    destination,
    store,
    url,
    sponsored: Boolean(merchant.awin),
    kicker: typeLabel,
    hook: typeLabel,
    description: {
      es: `${es}. Consulta la ficha oficial en ${store}.`,
      en: `${en}. See the official listing at ${store}.`,
    },
    features: { es: [], en: [] },
    photos: [],
    ctaLabel: { es: `Ver en ${store}`, en: `View at ${store}` },
  };
}

export const commercialProducts = [
  listing('Adidas', 'adidas-samba-og-b75806', 'shoes', 'Tenis Samba OG', 'Samba OG Shoes', '/tenis-samba-og/B75806.html'),
  listing('Lacoste', 'lacoste-polo-l1212', 'clothing', 'Polo Original L.12.12 Classic Fit para hombre', 'Men’s Original L.12.12 Classic Fit Polo', '/mx/lacoste/hombre/ropa/polos/L1212-20.html'),
  listing('Terez & Honor', 'terez-revitalizing-scalp-serum', 'grooming', 'Sérum revitalizante para cuero cabelludo', 'Revitalizing Scalp Serum', '/products/revitalizing-scalp-serum'),
  listing('SmartBuyGlasses', 'smartbuyglasses-tommy-hilfiger-th1794s', 'eyewear', 'Lentes de sol Tommy Hilfiger TH 1794/S', 'Tommy Hilfiger TH 1794/S Sunglasses', '/lentes-de-sol-de-diseno/Tommy-Hilfiger/Tommy-Hilfiger-TH-1794-S-807-IR-548582.html'),
  listing('Adidas', 'adidas-superstar-ji0079', 'shoes', 'Tenis Superstar', 'Superstar Shoes', '/tenis-superstar/JI0079.html'),
  listing('Lacoste', 'lacoste-sudadera-tennis-sh9691', 'clothing', 'Sudadera en polar con estampado Tennis para hombre', 'Men’s Tennis Print Fleece Sweatshirt', '/mx/SH9691-20.html'),
  listing('Terez & Honor', 'terez-caffeine-gua-sha-eye-cream', 'skin', 'Crema para ojos con cafeína al 8% y gua sha', 'Caffeine 8% Gua Sha Eye Cream', '/products/caffeine-8-gua-sha-eye-cream'),
  listing('SmartBuyGlasses', 'smartbuyglasses-carrera-5003', 'eyewear', 'Lentes de sol Carrera 5003', 'Carrera 5003 Sunglasses', '/lentes-de-sol-de-diseno/Carrera/Carrera-5003-DDL-JJ-183926.html'),
  listing('Adidas', 'adidas-gazelle-indoor-kh9705', 'shoes', 'Tenis Gazelle Indoor', 'Gazelle Indoor Shoes', '/tenis-gazelle-indoor/KH9705.html'),
  listing('Lacoste', 'lacoste-mochila-neocroc-nh4223nz', 'accessory', 'Mochila Neocroc con logo estampado para hombre', 'Men’s Neocroc Printed Logo Backpack', '/mx/lacoste/hombre/marroquineria/bolsos%2C-mochilas-y-crossbodys/NH4223NZ-L57.html'),
  listing('Terez & Honor', 'terez-bio-collagen-face-mask', 'skin', 'Mascarilla de hidratación profunda con biocolágeno', 'Bio-Collagen Deep Hydration Mask', '/products/glass-skin-collagen-face-mask'),
  listing('SmartBuyGlasses', 'smartbuyglasses-nike-rave-fd1849', 'eyewear', 'Lentes de sol polarizados Nike RAVE P FD1849', 'Nike RAVE P FD1849 Polarized Sunglasses', '/lentes-de-sol-de-diseno/Nike/Nike-RAVE-P-FD1849-Polarized-013-628582.html'),
  listing('Adidas', 'adidas-campus-00s-kh9772', 'shoes', 'Tenis Campus 00s', 'Campus 00s Shoes', '/tenis-campus-00s/KH9772.html'),
  listing('Terez & Honor', 'terez-vitamin-c-niacinamide-eye-patch', 'skin', 'Parches de gel para ojos con vitamina C y niacinamida', 'Vitamin C + Niacinamide Eye Gel Patch', '/products/vitamin-c-niacinamide-eye-gel-patch'),
  listing('Adidas', 'adidas-sl-72-rs-ig2132', 'shoes', 'Tenis SL 72 RS', 'SL 72 RS Shoes', '/tenis-sl-72-rs/IG2132.html'),
  listing('SmartBuyGlasses', 'smartbuyglasses-ray-ban-meta-rw4012', 'eyewear', 'Lentes de sol Ray-Ban Meta Wayfarer Gen 2 RW4012', 'Ray-Ban Meta Wayfarer Gen 2 RW4012 Sunglasses', '/lentes-de-sol-de-diseno/Ray-Ban-Meta/Ray-Ban-Meta-RW4012-Wayfarer-Gen-2-601-71-734655.html'),
  listing('Terez & Honor', 'terez-collagen-multi-peptide-eye-patch', 'skin', 'Parches de gel para ojos con colágeno y multipéptidos', 'Collagen Multi-Peptide Eye Gel Patch', '/products/peptide-collagen-eye-gel-patch'),
  listing('Adidas', 'adidas-japan-kk4976', 'shoes', 'Tenis Japan', 'Japan Shoes', '/tenis-japan/KK4976.html'),
  listing('Terez & Honor', 'terez-collagen-overnight-wrapping-mask', 'skin', 'Mascarilla nocturna de colágeno', 'Collagen Overnight Wrapping Mask', '/products/collagen-overnight-wrapping-mask'),
  listing('Terez & Honor', 'terez-rapid-anti-aging-eye-cream', 'skin', 'Crema para ojos Rapid Anti-Aging', 'Rapid Anti-Aging Eye Cream', '/products/rapid-anti-aging-eye-cream'),
  listing('Terez & Honor', 'terez-enhancing-eyebrow-serum', 'grooming', 'Sérum para cejas', 'Enhancing Eyebrow Serum', '/products/eyebrow-growth-serum-thicker-brows'),
  listing('Terez & Honor', 'terez-enhancing-eyelash-brow-serum', 'grooming', 'Sérum para pestañas y cejas', 'Enhancing Eyelash & Brow Serum', '/products/natural-eyelash-serum-brow-enhancer-longer-thicker-lashes'),
];
