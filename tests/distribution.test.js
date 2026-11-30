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
        const expected = publicProducts.filter(product => ['/', '/tienda', `/${product.category}`].includes(path));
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
      assert.match(home, /grit-hero-ten-men-workshop\.png[\s\S]+?<\/section><section id="marcas-afiliadas"/);
      assert.ok(home.includes('id="travel-title"'));
      assert.ok(home.includes('src="/images/travik-logo.png" alt="Travik"'));
      assert.ok(home.includes('src="/images/hamburgueso/hamburgueso-motocicleta.png"'));
      assert.ok(home.includes(lang === 'es' ? 'Hamburgueso en su motocicleta' : 'Hamburgueso on his motorcycle'));
      assert.ok(home.includes('https://simbye.com/'));
      assert.ok(home.includes('https://www.xcaret.com/'));
      assert.ok(home.includes('https://www.temptationresorts.com/'));
      assert.equal((home.match(/class="product-grid"/g) || []).length, 1);
      assert.ok(home.includes('href="#catalogo" class="button primary"'));
      const hero = home.match(/<section class="hero"[\s\S]*?<\/section>/)[0];
      assert.ok(hero.includes(lang === 'es' ? 'Cuidado real.' : 'Real care.'));
      assert.ok(hero.includes(lang === 'es' ? 'GRIT SKIN · PARA LA VIDA REAL' : 'GRIT SKIN · FOR REAL LIFE'));
      assert.ok(hero.includes(lang === 'es' ? 'Explorar productos' : 'Explore products'));
      assert.equal((hero.match(/<a\s/g) || []).length, 2);
      assert.ok(hero.includes('href="/tienda" class="button hero-secondary"'));
      const ribbon = home.match(/<section id="marcas-afiliadas"[\s\S]*?<\/section>/)[0];
      for (const brand of ['Terez &amp; Honor', 'Adidas', 'Lacoste', 'SmartBuyGlasses', 'Temptation', 'Xcaret', 'Kiwi', 'Simbye', 'WAU', 'Lapert', 'Temu']) {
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
