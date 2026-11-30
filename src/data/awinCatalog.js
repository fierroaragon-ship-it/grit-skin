import feedProducts from './awinProducts.json' with { type: 'json' };

const types = {
  clothing: { es: 'Ropa', en: 'Clothing' },
  shoes: { es: 'Calzado', en: 'Footwear' },
  bags: { es: 'Mochilas y bolsas', en: 'Backpacks and bags' },
  accessories: { es: 'Accesorios', en: 'Accessories' },
  eyewear: { es: 'Lentes de sol', en: 'Sunglasses' },
};

export function mergeAwinCatalog(existingProducts) {
  const products = new Map(existingProducts.map(product => [product.slug, product]));
  for (const entry of feedProducts) {
    const existing = products.get(entry.slug);
    const type = types[entry.type];
    const listing = {
      ...entry,
      category: 'mens-essentials',
      kicker: type,
      hook: type,
      description: {
        es: `Consulta la ficha oficial en ${entry.store}.`,
        en: `See the official listing at ${entry.store}.`,
      },
      features: { es: [], en: [] },
      ctaLabel: { es: `Ver en ${entry.store}`, en: `View at ${entry.store}` },
      needs: [{ id: entry.type, label: type }],
      ...existing,
      // Preserve the editorial copy and route when the curated reference matches.
      url: entry.url,
      destination: entry.destination,
      sponsored: true,
      feedPrice: entry.feedPrice,
      photos: [{ ...entry.photo, alt: entry.name }],
    };
    products.set(entry.slug, listing);
  }
  return [...products.values()];
}
