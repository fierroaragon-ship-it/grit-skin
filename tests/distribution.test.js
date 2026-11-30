import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { categories, products, publicProducts, resolvePage } from '../src/data/catalog.js';

test('compact listings, distinct category guides and internal destinations in both languages', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false } });
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.jsx');
    for (const lang of ['es', 'en']) {
      globalThis.localStorage = { getItem: () => lang };
      const render = pathname => {
        globalThis.location = { pathname, search: '' };
        return renderToStaticMarkup(React.createElement(App));
      };
      const pages = new Map(['/', '/tienda', ...categories.map(c => `/${c.id}`), ...products.map(p => `/producto/${p.slug}`), '/rutinas-y-guias', '/hamburgueso', '/sobre-gritskin'].map(path => [path, render(path)]));
      for (const path of ['/', '/tienda', ...categories.map(category => `/${category.id}`)]) {
        const html = pages.get(path);
        const expected = publicProducts.filter(product => ['/tienda', `/${product.category}`].includes(path) || (path === '/' && ['skin-care', 'mens-essentials'].includes(product.category)));
        assert.equal((html.match(/class="product-card(?: text-product-card)?"/g) || []).length, expected.length, path);
        assert.ok(!html.includes('class="dermforce-feature"'), 'full descriptions stay on detail pages');
        assert.ok(!html.includes('class="product-editorial"'));
        for (const product of expected) {
          assert.equal(html.split(`id="${product.slug}"`).length - 1, 1);
          assert.ok(html.includes(`href="/producto/${product.slug}"`));
        }
      }
      assert.ok(!pages.get('/').includes('role="search"'));
      const home = pages.get('/');
      const hero = home.match(/<section class="face-hero"[\s\S]*?<\/section>/)[0];
      assert.ok(hero.includes(lang === 'es' ? 'TU CARA' : 'YOUR FACE'));
      assert.ok(hero.includes(lang === 'es' ? 'Ver cuidado facial' : 'Shop facial care'));
      assert.ok(hero.includes('href="#catalogo"'));
      for (const product of publicProducts.filter(product => product.category === 'skin-care' && product.brand === 'Terez & Honor')) {
        assert.ok(hero.includes(product.photos[0].src));
      }
      assert.ok(!hero.includes('/images/awin/wau-'));
      const ride = home.match(/<section class="moto-belt"[\s\S]*?<\/section>/)[0];
      assert.ok(ride.includes('href="/hamburgueso"'));
      assert.ok(ride.includes('aria-controls="moto-track"'));
      assert.ok(ride.includes('hamburgueso-motocicleta.png'));
      assert.ok(ride.includes('moto-rear') && ride.includes('moto-front'));
      assert.ok(home.indexOf('class="moto-belt"') < home.indexOf('id="catalogo"'));
      assert.ok(home.indexOf('id="catalogo"') < home.indexOf('id="home-style-title"'));
      for (const url of ['https://travik.app', 'https://simbye.com/', 'https://www.xcaret.com/', 'https://www.temptationresorts.com/', 'https://www.kiwi.com/']) {
        assert.ok(home.includes(url), url);
      }
      const ribbon = home.match(/<section id="marcas-afiliadas"[\s\S]*?<\/section>/)[0];
      for (const brand of ['Terez &amp; Honor', 'Adidas', 'Lacoste', 'SmartBuyGlasses', 'Temptation', 'Xcaret', 'Kiwi', 'Simbye', 'WAU', 'Lapert', 'Travik', 'Temu']) {
        assert.ok(ribbon.includes(brand), brand);
      }
      assert.ok(home.indexOf('id="cuidado-360"') > home.lastIndexOf('class="product-card"'));
      assert.ok(home.indexOf('id="marcas-inicio"') > home.indexOf('id="cuidado-360"'));
      const shop = pages.get('/tienda');
      assert.match(shop, /<section class="section shop-intro">[\s\S]*?<img/);
      assert.ok(!shop.includes('class="hero-photo"'));
      assert.equal((shop.match(/class="product-grid"/g) || []).length, 1);
      assert.ok(!shop.includes('class="category-navigation"'));
      assert.ok(shop.indexOf('id="cuidado-360"') > shop.lastIndexOf('class="product-card'));
      assert.ok(shop.includes('https://go.hotmart.com/J108158867M'));
      const guides = new Set();
      for (const category of categories) {
        const html = pages.get(`/${category.id}`);
        assert.ok(html.includes(`src="${category.image}"`));
        if (category.id === 'skin-care') continue;
        assert.ok(!html.includes('class="empty-state"'));
        const guide = html.match(/<h2 id="category-guide-title">(.*?)<\/h2>/)?.[1];
        assert.ok(guide);
        guides.add(guide);
      }
      assert.equal(guides.size, 3);
      for (const product of products) {
        const detail = pages.get(`/producto/${product.slug}`);
        if (!publicProducts.includes(product)) {
          assert.ok(detail.includes('class="section not-found"'));
          assert.ok(!detail.includes(`id="${product.slug}"`));
          for (const path of ['/', '/tienda', `/${product.category}`]) {
            assert.ok(!pages.get(path).includes(`href="/producto/${product.slug}"`));
          }
          continue;
        }
        assert.ok(detail.includes('class="dermforce-feature"'));
        assert.ok(detail.includes(product.photos[0].src));
        assert.equal(detail.includes('class="product-editorial"'), Boolean(product.editorial));
        assert.ok(detail.includes(product.presenter || '/images/hamburgueso/hamburgueso-presentando.png'));
      }
      for (const [path, html] of pages) {
        const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
        assert.equal(new Set(ids).size, ids.length, `duplicate section IDs: ${path}`);
        for (const [, href] of html.matchAll(/href="([/#][^"]*)"/g)) {
          if (href.startsWith('/images/')) continue;
          const url = new URL(href.replaceAll('&amp;', '&'), `http://localhost${path}`);
          assert.notEqual(resolvePage(url.pathname).type, 'missing', href);
          if (url.hash) assert.ok(pages.get(url.pathname)?.includes(`id="${url.hash.slice(1)}"`), `missing anchor ${href} from ${path}`);
        }
      }
    }
  } finally { await server.close(); delete globalThis.location; delete globalThis.localStorage; }
});
