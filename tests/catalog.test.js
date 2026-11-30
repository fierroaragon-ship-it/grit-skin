import test from 'node:test';
import assert from 'node:assert/strict';
import { categories, products, publicProducts, availableNeeds, filterProducts, resolvePage, externalUrl, host } from '../src/data/catalog.js';
const sample = [{ slug: 'test', category: 'skin-care', name: { es: 'Cuidado básico', en: 'Basic care' }, description: { es: 'Descripción de prueba', en: 'Test description' }, store: 'Test store', features: { es: ['Práctico'], en: ['Practical'] } }];
test('all independent routes resolve, including trailing slash and unavailable products', () => {
  assert.equal(resolvePage('/').type, 'home');
  assert.equal(resolvePage('/hamburgueso/').type, 'host');
  assert.equal(resolvePage('/sobre-gritskin/').type, 'about');
  assert.equal(resolvePage('/rutinas-y-guias/').type, 'guides');
  for (const c of categories) assert.equal(resolvePage(`/${c.id}`).category.id, c.id);
  assert.deepEqual(resolvePage('/producto/test'), { type: 'product', slug: 'test' });
  assert.equal(resolvePage('/otra-pagina').type, 'missing');
  assert.equal(resolvePage('/producto/test/extra').type, 'missing');
});
test('search supports accents, store, features and both languages', () => {
  for (const query of ['BASICO', 'practico', 'test store', '  cuidado  ']) assert.equal(filterProducts(sample, { query }).length, 1);
  assert.equal(filterProducts(sample, { query: 'practical' }, 'en').length, 1);
  assert.equal(filterProducts(sample, { query: 'missing' }).length, 0);
});
test('category and search combine without mutating data', () => {
  assert.equal(filterProducts(sample, { query: 'cuidado', category: 'grooming' }).length, 0);
  assert.equal(filterProducts(sample, { query: 'cuidado', category: 'skin-care' }).length, 1);
  assert.equal(sample.length, 1);
});
test('first confirmed catalog entry and approved host image', () => {
  assert.equal(products[0].slug, 'dermforce-face-cream');
  assert.equal(products[0].category, 'skin-care');
  assert.equal(filterProducts(products, { query: 'niacinamida', category: 'skin-care', need: 'hidratacion-facial' }).length, 1);
  assert.ok(filterProducts(products, { category: 'grooming' }).some(product => product.model === 'NU5089NE'));
  assert.deepEqual(filterProducts(products, { query: 'anything' }), []);
  assert.equal(host.image, '/images/hamburgueso/hamburgueso-presentando.png');
});
test('purchase links reject executable and invalid protocols', () => {
  for (const value of ['javascript:alert(1)', 'data:text/html,test', '/relative', '', undefined]) assert.equal(externalUrl(value), null);
  assert.equal(externalUrl('https://example.com/item'), 'https://example.com/item');
});

test('need shortcuts require supporting products and are scoped by category', () => {
  const need = { id: 'test-need', label: { es: 'Necesidad de prueba', en: 'Test need' } };
  const items = [{ ...sample[0], needs: [need] }, { ...sample[0], needs: [need] }];
  assert.deepEqual(availableNeeds([]), []);
  assert.deepEqual(availableNeeds(items), [need]);
  assert.deepEqual(availableNeeds(items, 'grooming'), []);
  assert.equal(filterProducts(items, { need: need.id }).length, 2);
  assert.equal(filterProducts(items, { need: 'unsupported' }).length, 0);
  assert.equal(filterProducts(sample, { need: need.id }).length, 0);
});

test('expanded catalog has distinct products and preserves official destinations', () => {
  const imported = products.filter(product => product.feedPrice);
  assert.equal(imported.length, 50);
  assert.equal(imported.filter(product => product.type === 'eyewear').length, 8);
  assert.equal(new Set(imported.map(product => product.url)).size, imported.length);
  assert.equal(new Set(imported.map(product => product.photos[0].src)).size, imported.length);
  for (const product of imported) {
    assert.match(product.photos[0].src, /^\/images\/awin\/.+\.jpg$/);
    assert.equal(product.feedPrice.currency, product.type === 'eyewear' ? 'MXN' : 'USD');
    assert.match(product.feedPrice.amount, /^\d+(?:\.\d+)?$/);
    assert.doesNotMatch(product.name.es, /\b(?:guess|mujer|niñ[oa]s?)\b/i);
  }
  const cosmetics = products.filter(product => product.category === 'skin-care' &&
    product.photos[0]?.src.startsWith('/images/') && externalUrl(product.url));
  assert.deepEqual(publicProducts.slice(0, cosmetics.length), cosmetics);
  const rotation = publicProducts.slice(cosmetics.length);
  assert.equal(rotation.length, 10);
  assert.equal(rotation.filter(product => product.brand === 'Adidas').length, 5);
  assert.equal(rotation.filter(product => product.type === 'eyewear').length, 5);
  assert.equal(new Set(rotation.map(product => product.reference)).size, rotation.length);
  assert.equal(new Set(products.map(product => product.slug)).size, products.length);
  const listings = products.filter(product => product.destination);
  assert.equal(new Set(listings.map(product => product.destination)).size, listings.length);
  for (const product of listings) {
    const destination = new URL(product.destination);
    const url = new URL(product.url);
    assert.equal(destination.protocol, 'https:');
    assert.equal(url.protocol, 'https:');
    if (product.sponsored) {
      assert.equal(url.hostname, 'www.awin1.com');
      if (product.feedPrice) {
        assert.equal(url.pathname, '/pclick.php');
        assert.equal(url.searchParams.get('a'), '3132227');
        assert.ok(url.searchParams.get('p'));
      } else {
        assert.equal(url.searchParams.get('ued'), product.destination);
      }
    } else {
      assert.equal(url.href, product.destination);
    }
    assert.equal(product.price, undefined);
    assert.equal(product.availability, undefined);
  }
  for (const [query, lang] of [['calzado', 'es'], ['footwear', 'en']]) {
    assert.ok(filterProducts(publicProducts, { query }, lang).some(product => product.type === 'shoes'));
  }
});
