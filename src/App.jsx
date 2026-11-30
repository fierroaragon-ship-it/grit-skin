import React, { useEffect, useRef, useState } from 'react';
import useCardEntrance from './useCardEntrance.js';
import StyleAccessories from './StyleAccessories.jsx';
import HomePartners from './HomePartners.jsx';
import BrandPartners from './BrandPartners.jsx';
import { AffiliateRibbon, TravelOffers } from './CommercialExtras.jsx';
import { withDevelopmentDate } from './data/developmentNavigation.js';
import { categories, publicProducts, host, availableNeeds, filterProducts, externalUrl, resolvePage } from './data/catalog.js';

const texts = {
  es: { shop: 'Tienda', guides: 'Rutinas y guías', aboutPage: 'Sobre Gritskin', home: 'Inicio', host: 'Hamburgueso y sus consejos', menu: 'Abrir menú', close: 'Cerrar menú', meet: 'Conoce a Hamburgueso', selection: 'EL CATÁLOGO GRIT', catalog: 'Explora la selección', search: 'Buscar productos', placeholder: 'Nombre, característica o tienda…', all: 'Todas las categorías', filter: 'Categoría', preparing: 'Selección en preparación', preparingText: 'Estamos preparando el catálogo. Aquí encontrarás productos y enlaces confirmados, con información clara para elegir a tu ritmo.', noResults: 'No encontramos coincidencias', noResultsText: 'Prueba con otra búsqueda o cambia la categoría.', reset: 'Limpiar filtros', results: 'productos', affiliate: 'Transparencia ante todo', notice: 'Este sitio utiliza enlaces de afiliados. Si compras a través de ellos, Gritskin puede recibir una comisión sin costo adicional para ti. La compra, el precio y la disponibilidad se consultan en la tienda de destino.', footer: 'Cuidado real. Elecciones con criterio.', external: 'Compras directamente en la tienda de destino.', hostLabel: 'TU ANFITRIÓN', welcome: 'Soy Hamburgueso. Ponte cómodo.', hostIntro: 'Aquí venimos a cuidarnos sin complicarnos. Te acompaño a explorar el catálogo y comparto ideas breves para el día a día. El buen humor viene incluido.', hostQuote: '“Tu rutina puede ser corta. La lista de excusas, también.”', tipsTitle: 'Un poco de cuidado. Cero drama.', tips: [['Empieza sencillo', 'Una rutina que puedes mantener le gana a diez pasos que abandonas el lunes.'], ['Compra con una razón', 'Antes de abrir otro enlace, piensa qué necesitas. Tu cajón de cosas olvidadas te lo agradecerá.'], ['Lee antes de elegir', 'Revisa características, instrucciones y condiciones en la tienda. El botón no se va a escapar.']], back: 'Volver al inicio', missing: 'Esta página no está disponible', missingText: 'Puedes seguir explorando las categorías de Gritskin.', productMissing: 'Producto no disponible', productMissingText: 'Este producto no forma parte de la selección confirmada. Explora las categorías para conocer el estado del catálogo.', view: 'Ver producto', offer: 'Ver oferta', at: 'en', details: 'Características', destination: 'Tienda de destino', noLink: 'Enlace de compra en preparación', noPhoto: 'Fotografía pendiente', hostPhoto: 'El retrato de Hamburgueso llegará pronto.', about: 'Hecho para días de verdad.', aboutText: 'Gritskin nace de la vida entre obra, logística y oficina. El cuidado personal también tiene lugar en los días largos: con información sencilla y decisiones propias.' },
  en: { shop: 'Shop', guides: 'Routines & guides', aboutPage: 'About Gritskin', home: 'Home', host: 'Hamburgueso & his tips', menu: 'Open menu', close: 'Close menu', meet: 'Meet Hamburgueso', selection: 'THE GRIT CATALOG', catalog: 'Explore the selection', search: 'Search products', placeholder: 'Name, feature or store…', all: 'All categories', filter: 'Category', preparing: 'Selection in progress', preparingText: 'We’re preparing the catalog. You’ll find confirmed products and links here, with clear information to help you choose at your own pace.', noResults: 'No matches found', noResultsText: 'Try another search or change the category.', reset: 'Clear filters', results: 'products', affiliate: 'Transparency comes first', notice: 'This site uses affiliate links. If you buy through them, Gritskin may earn a commission at no additional cost to you. Check the destination store for purchases, pricing and availability.', footer: 'Real care. Thoughtful choices.', external: 'You buy directly from the destination store.', hostLabel: 'YOUR HOST', welcome: 'I’m Hamburgueso. Make yourself at home.', hostIntro: 'We’re here to take care of ourselves without overcomplicating things. I’ll help you explore the catalog and share quick ideas for everyday life. Good humor included.', hostQuote: '“Your routine can be short. Your list of excuses can be, too.”', tipsTitle: 'A little care. Zero drama.', tips: [['Keep it simple', 'A routine you can keep beats ten steps you give up on Monday.'], ['Shop with a reason', 'Before opening another link, think about what you need. Your drawer of forgotten things will thank you.'], ['Read before choosing', 'Check features, instructions and store terms. The button isn’t going anywhere.']], back: 'Back to home', missing: 'This page is unavailable', missingText: 'Keep exploring the Gritskin categories.', productMissing: 'Product unavailable', productMissingText: 'This product is not part of the confirmed selection. Explore the categories to see the catalog’s status.', view: 'View product', offer: 'View offer', at: 'at', details: 'Features', destination: 'Destination store', noLink: 'Purchase link in preparation', noPhoto: 'Photo pending', hostPhoto: 'Hamburgueso’s portrait is coming soon.', about: 'Made for real days.', aboutText: 'Gritskin comes from life across construction, logistics and the office. Personal care belongs in long days, too: with simple information and choices of your own.' }
};

function Link({ href, children, ...props }) {
  if (import.meta.env.DEV) href = withDevelopmentDate(href, location.search, true);
  return <a href={href} {...props} onClick={event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (href !== location.pathname + location.search) { history.pushState({}, '', href); window.dispatchEvent(new PopStateEvent('popstate')); }
  }}>{children}</a>;
}
function Header({ lang, setLang, page, path, t }) {
  const [menu, setMenu] = useState(false);
  const headerRef = useRef(null);
  const menuButton = useRef(null);
  useEffect(() => { setMenu(false); }, [path]);
  useEffect(() => {
    const outside = event => {
      if (!headerRef.current?.contains(event.target)) setMenu(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);
  function escape(event) {
    if (event.key !== 'Escape' || !menu) return;
    event.preventDefault();
    event.stopPropagation();
    setMenu(false);
    menuButton.current?.focus();
  }
  return <header ref={headerRef} className="header" onKeyDown={escape} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false);
  }}>
    <Link href="/" className="brand" aria-label={lang === 'es' ? 'Gritskin · Inicio' : 'Gritskin · Home'}><img src="/images/grit-logo-white.png" alt="Grit Skin" width="1431" height="1099" /></Link>
    <button ref={menuButton} className="menu-button" aria-expanded={menu} aria-controls="main-nav" aria-label={menu ? t.close : t.menu} onClick={() => setMenu(open => !open)}>{menu ? '✕' : '☰'}</button>
    <nav id="main-nav" className={menu ? 'nav open' : 'nav'} aria-label={lang === 'es' ? 'Navegación principal' : 'Main navigation'} onClick={event => {
      if (event.target.closest('a')) setMenu(false);
    }}>
      <Link href="/tienda" aria-current={page.type === 'shop' ? 'page' : undefined}>{t.shop}</Link>
      <Link href="/rutinas-y-guias" aria-current={page.type === 'guides' ? 'page' : undefined}>{t.guides}</Link>
      <Link href="/hamburgueso" aria-current={page.type === 'host' ? 'page' : undefined}>Hamburgueso</Link>
    </nav>
    <div className="languages" aria-label={lang === 'es' ? 'Idioma' : 'Language'}>{['es', 'en'].map(language => <button key={language} lang={language} aria-label={language === 'es' ? 'Español' : 'English'} aria-pressed={lang === language} onClick={() => setLang(language)}>{language.toUpperCase()}</button>)}</div>
  </header>;
}
function MotionRibbons({ lang }) {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener?.('change', update);
    return () => preference.removeEventListener?.('change', update);
  }, []);
  const messages = lang === 'es'
    ? ['Cuidado real.', 'A tu manera.', 'Menos drama. Más cuidado.', 'Hamburgueso te acompaña.']
    : ['Real care.', 'Your way.', 'Less drama. More care.', 'Hamburgueso is here to help.'];
  const rows = [categories.map(category => category.name), messages];
  return <section className={`motion-ribbons${paused || reduced ? ' is-paused' : ''}`} aria-label={lang === 'es' ? 'El universo Gritskin' : 'The Gritskin universe'}>
    <div className="ribbon-controls"><span>{lang === 'es' ? 'GRIT SKIN · CUIDADO EN MOVIMIENTO' : 'GRIT SKIN · CARE IN MOTION'}</span><button type="button" className="ribbon-pause" aria-controls="grit-ribbons" aria-pressed={paused || reduced} disabled={reduced} onClick={() => setPaused(value => !value)}>{reduced ? (lang === 'es' ? 'Movimiento reducido activo' : 'Reduced motion enabled') : paused ? (lang === 'es' ? 'Reanudar cintas' : 'Resume ribbons') : (lang === 'es' ? 'Pausar cintas' : 'Pause ribbons')}</button></div>
    <p className="sr-only">{rows.flat().join(' · ')}</p>
    <div id="grit-ribbons" className="ribbon-stage" aria-hidden="true">{rows.map((items, row) => <div key={row} className={`ribbon-band ribbon-band-${row}`}><div className="ribbon-track">{[0, 1].map(copy => <div className="ribbon-group" key={copy}>{items.map(item => <React.Fragment key={item}><span className="ribbon-word">{item}</span><span className="ribbon-mark">✳</span></React.Fragment>)}<img className="ribbon-logo" src="/images/grit-logo-white.png" alt="" width="100" height="77" /><span className="ribbon-mark">✳</span></div>)}</div></div>)}</div>
  </section>;
}
function Photo({ src, alt, compactError = false, ...props }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return src && !failed ? <img src={src} alt={alt} onError={() => setFailed(true)} {...props} /> : <div className={compactError ? "product-photo-error" : "photo-placeholder"} role="img" aria-label={alt}>{alt}</div>;
}
function productLinkRel(product) {
  return product.sponsored === false ? 'noopener noreferrer' : 'sponsored noopener noreferrer';
}
function StoreLink({ product, t }) {
  const href = externalUrl(product.url);
  return href ? <a className="button primary" href={href} target="_blank" rel={productLinkRel(product)}>{product.ctaLabel?.[t.home === 'Inicio' ? 'es' : 'en'] || `${product.cta === 'offer' ? t.offer : t.view} ${t.at} ${product.store}`}  <span aria-hidden="true">↗</span></a> : <p className="muted">{t.noLink}</p>;
}
function ProductFeature({ product, lang, t, detail = false }) {
  const spanish = lang === 'es';
  const photo = product.photos[0];
  const Title = detail ? 'h1' : 'h3';
  return <article className={photo ? "dermforce-feature" : "dermforce-feature text-product-feature"} id={product.slug}>
    {photo && <div className="dermforce-visual">
      <a className="dermforce-photo-frame" href={product.url} target="_blank" rel={productLinkRel(product)} aria-label={product.ctaLabel[lang]}><Photo src={photo.src} alt={photo.alt[lang]} width={photo.width} height={photo.height} loading="lazy" compactError={product.accessory} /></a>
    </div>}
    <div className="dermforce-copy"><p className="kicker">{product.kicker?.[lang] || (spanish ? 'SKIN CARE · HIDRATACIÓN FACIAL' : 'SKIN CARE · FACIAL HYDRATION')}</p><p className="dermforce-brand">{product.brand}</p><Title>{product.name[lang]}</Title>{product.model && <p className="product-model">{product.model} · {product.color[lang]}</p>}{(product.officialName || product.originalName) && <p className="product-official-name">{product.officialName || product.originalName}{product.formerName && <><br /><small>{spanish ? 'Antes: ' : 'Previously: '}{product.formerName}</small></>}</p>}{product.hook && <p className="product-hook">{product.hook[lang]}</p>}<p>{product.description[lang]}</p>
      {product.features[lang].length > 0 && <><p className="dermforce-feature-label">{product.featureTitle?.[lang] || (spanish ? 'Características según el fabricante' : 'Features according to the manufacturer')}</p><ul>{product.features[lang].map(feature => <li key={feature}>{feature}</li>)}</ul></>}
      {product.note && <p className="product-specification-note">{product.note[lang]}</p>}
      {product.editorial && <aside className="product-editorial"><p className="dermforce-feature-label">{spanish ? 'Opinión editorial de Hamburgueso' : 'Hamburgueso’s editorial opinion'}</p><p>{product.editorial[lang]}</p>{product.slug === 'grooming-essentials-pack' && <Link className="text-link" href="/producto/caffeine-hyaluronic-acid-eye-gel-patch">{spanish ? 'Ver los parches por separado' : 'View the eye patches separately'} →</Link>}</aside>}
      <a className="button primary" href={product.url} target="_blank" rel={productLinkRel(product)}>{product.ctaLabel[lang]} <span aria-hidden="true">↗</span></a>
      {product.presenter && <p className="product-commission">{spanish ? 'Podemos recibir una comisión si compras desde estos enlaces.' : 'We may earn a commission if you buy through these links.'}</p>}
      {(product.accessory || product.feedPrice || !photo) ? <p className="dermforce-shipping">{spanish ? 'Consulta precio, tallas, disponibilidad y condiciones en la tienda oficial.' : 'Check pricing, sizes, availability and terms at the official store.'}</p> : <p className="dermforce-shipping">{spanish ? 'Envío internacional a México. Consulta costos de envío y posibles cargos de importación.' : 'International shipping to Mexico. Check shipping costs and possible import charges.'}</p>}
      {!detail && <Link className="text-link" href={`/producto/${product.slug}`}>{spanish ? 'Ver ficha del producto' : 'View product details'} →</Link>}
    </div>
    <figure className="dermforce-host"><img className={product.presenterLayout === 'landscape' ? 'presenter-landscape' : undefined} src={product.presenter || host.image} alt={product.presenterAlt?.[lang] || (spanish ? 'Hamburgueso presenta la selección de Gritskin' : 'Hamburgueso presents the Gritskin selection')} width={product.presenterWidth || 1122} height={product.presenterHeight || 1402} loading={product.accessory ? "eager" : "lazy"} decoding="async" /><figcaption>{product.presenterCaption?.[lang] || (spanish ? 'Hamburgueso · Tu anfitrión Gritskin' : 'Hamburgueso · Your Gritskin host')}</figcaption></figure>
  </article>;
}
function ProductCard({ product, lang, t, compact }) {
  const photo = product.photos[0];
  const href = `/producto/${product.slug}`;
  return <article className={photo ? "product-card" : "product-card text-product-card"} id={product.slug}>
    {photo && <Link className="product-card-photo" href={href} aria-label={product.name[lang]}>
      <Photo src={photo.src} alt={photo.alt[lang]} width={photo.width} height={photo.height} loading="lazy" decoding="async" compactError />
    </Link>}
    <div className="product-card-copy">
      <p className="kicker">{product.brand}</p>
      <h3><Link href={href}>{product.name[lang]}</Link></h3>
      {product.model && <p className="product-card-model">{product.model} · {product.color[lang]}</p>}
      {(!compact || !photo) && <p className={compact ? "muted" : "product-card-description"}>{product.hook[lang]}</p>}
      <div className="product-card-actions">
        <StoreLink product={product} t={t} />
        <Link className="text-link" href={href}>{lang === 'es' ? 'Ver detalles' : 'View details'} →</Link>
      </div>
    </div>
  </article>;
}

function CategoryNavigation({ lang }) {
  return <nav className="category-navigation" aria-label={lang === 'es' ? 'Categorías de la tienda' : 'Shop categories'}>{categories.map(category => <Link key={category.id} className="button outline" href={`/${category.id}`}>{category.name} →</Link>)}</nav>;
}
const categoryGuides = {
  grooming: {
    es: ['Barba y cabello, con un plan sencillo', ['Define qué quieres mantener: largo, contorno y frecuencia de arreglo.', 'Antes de elegir una herramienta, revisa sus medidas de corte, limpieza y repuestos.', 'Sigue las instrucciones de tus herramientas y límpialas después de usarlas.']],
    en: ['A simple plan for beard and hair', ['Decide what you want to maintain: length, edges and grooming frequency.', 'Before choosing a tool, check cutting lengths, cleaning and replacement parts.', 'Follow your tools’ instructions and clean them after use.']]
  },
  'mens-essentials': {
    es: ['Elige lo que sí acompaña tu día', ['Haz una lista de lo que llevas y usas a diario antes de añadir otro accesorio.', 'Comprueba medidas, capacidad y materiales según tu trayecto y tu forma de vestir.', 'Revisa cuidados, garantía y política de devoluciones en la tienda.']],
    en: ['Choose what fits your everyday life', ['List what you carry and use every day before adding another accessory.', 'Check dimensions, capacity and materials against your commute and clothing.', 'Read care instructions, warranty and the store’s return policy.']]
  },
  'smart-finds': {
    es: ['Un hallazgo empieza por una necesidad', ['Describe la tarea que quieres simplificar y compara con lo que ya tienes.', 'Comprueba compatibilidad, conexiones, dimensiones y alimentación antes de comprar.', 'Considera consumibles, repuestos y mantenimiento al comparar opciones.']],
    en: ['A useful find starts with a need', ['Describe the task you want to simplify and compare with what you already own.', 'Check compatibility, connections, dimensions and power requirements before buying.', 'Consider consumables, replacement parts and maintenance when comparing options.']]
  }
};
function CategoryGuide({ category, lang }) {
  const [title, steps] = categoryGuides[category.id][lang];
  return <section className="section category-guide" aria-labelledby="category-guide-title"><p className="kicker">{lang === 'es' ? 'GUÍA BREVE' : 'QUICK GUIDE'} · {category.name}</p><h2 id="category-guide-title">{title}</h2><p>{publicProducts.some(product => product.category === category.id) ? (lang === 'es' ? 'Estas ideas te ayudan a comparar y elegir con criterio.' : 'These ideas can help you compare and choose thoughtfully.') : (lang === 'es' ? 'Todavía no hay productos confirmados en esta categoría. Mientras tanto, estas ideas te ayudan a elegir con criterio.' : 'There are no confirmed products in this category yet. In the meantime, these ideas can help you choose thoughtfully.')}</p><ol>{steps.map(step => <li key={step}>{step}</li>)}</ol><Link className="text-link" href={category.id === 'grooming' ? '/rutinas-y-guias#barberia-en-casa' : '/rutinas-y-guias'}>{lang === 'es' ? 'Explorar rutinas y guías' : 'Explore routines and guides'} →</Link><CategoryNavigation lang={lang} /></section>;
}
function Catalog({ lang, t, category, search, home = false }) {
  const params = new URLSearchParams(search);
  const query = params.get('q') || '';
  const selected = category?.id || params.get('category') || '';
  const needs = home ? [] : availableNeeds(publicProducts, selected);
  const need = params.get('need') || '';
  const shown = home ? publicProducts.filter(product => product.category === 'skin-care') : filterProducts(publicProducts, { query, category: selected, need }, lang);
  const grid = useCardEntrance(shown.map(product => product.slug).join(','));
  function update(key, value) {
    const next = new URLSearchParams(location.search);
    value ? next.set(key, value) : next.delete(key);
    if (key === 'category') next.delete('need');
    history.replaceState({}, '', location.pathname + (next.size ? `?${next}` : ''));
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  function reset() { history.replaceState({}, '', import.meta.env.DEV ? withDevelopmentDate(location.pathname, location.search, true) : location.pathname); window.dispatchEvent(new PopStateEvent('popstate')); }
  return <section className={`catalog section${category ? "" : " shop-catalog"}${home ? " home-catalog" : ""}`} id="catalogo" aria-labelledby="catalog-title">
    <div className="section-top"><div><h2 id="catalog-title">{category?.name || (home ? (lang === 'es' ? 'Cuida esa cara' : 'Take care of that face') : (lang === 'es' ? 'Productos' : 'Products'))}</h2></div><span className="count" aria-live="polite">{shown.length} {t.results}</span></div>
    {category && <p className="category-description">{category.description[lang]}</p>}
    {needs.length > 0 && <div className="needs"><p className="filter-heading">{lang === 'es' ? 'Explora por necesidad' : 'Explore by need'}</p><div className="need-options"><button type="button" aria-pressed={!need} onClick={() => update('need', '')}>{lang === 'es' ? 'Todas' : 'All'}</button>{needs.map(item => <button type="button" key={item.id} aria-pressed={need === item.id} onClick={() => update('need', item.id)}>{item.label[lang]}</button>)}</div></div>}
    {!home && <form className="filters" role="search" onSubmit={e => e.preventDefault()}><label>{t.search}<div className="search-field"><span aria-hidden="true">⌕</span><input type="search" value={query} placeholder={t.placeholder} onChange={e => update('q', e.target.value)} /></div></label><label>{t.filter}<select value={selected} onChange={e => update('category', e.target.value)} disabled={Boolean(category)}><option value="">{t.all}</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label></form>}
    {shown.length ? <div ref={grid} className={`product-grid${shown.length === 1 ? ' product-grid-single' : ''}`}>{shown.map(product => <ProductCard key={product.slug} product={product} lang={lang} t={t} compact={home} />)}</div> : <div className="empty-state"><span className="empty-icon" aria-hidden="true">◇</span><p className="kicker">GRIT SKIN</p><h3>{publicProducts.length ? t.noResults : t.preparing}</h3><p>{publicProducts.length ? t.noResultsText : t.preparingText}</p>{(query || need || (!category && selected)) && <button className="button outline" onClick={reset}>{t.reset}</button>}</div>}
  </section>;
}
function TemuBenefits({ lang }) {
  const [copyState, setCopyState] = useState('idle');
  const codeRef = useRef(null);
  const copying = useRef(false);
  const spanish = lang === 'es';
  async function copyCode() {
    if (copying.current) return;
    copying.current = true;
    setCopyState('idle');
    try {
      await navigator.clipboard.writeText('alw851649');
      setCopyState('copied');
    } catch {
      setCopyState('manual');
      codeRef.current?.focus();
      codeRef.current?.select();
    } finally {
      copying.current = false;
    }
  }
  return <section className="section temu-benefits" id="beneficios-temu" aria-labelledby="temu-title">
    <div className="temu-card"><div className="temu-heading"><img className="temu-logo" src="/images/temu-official-logo.png" alt="Temu" width="125" height="125" /><p className="kicker">{spanish ? 'Beneficios en Temu' : 'Temu benefits'}</p><h2 id="temu-title">{spanish ? '30% de descuento en Temu' : '30% off on Temu'}</h2><p className="temu-conditions">{spanish ? 'Para nuevos usuarios o reinstalaciones de la app que cumplan las condiciones de Temu. Consulta elegibilidad, vigencia y condiciones en Temu' : 'For new users or app reinstalls that meet Temu’s terms. Check eligibility, validity and terms on Temu'}</p></div>
    <div className="temu-code-panel"><label className="kicker" htmlFor="temu-code">{spanish ? 'Tu código' : 'Your code'}</label><input ref={codeRef} id="temu-code" className="temu-code" value="alw851649" readOnly spellCheck={false} autoComplete="off" aria-describedby="temu-copy-status" onFocus={event => event.target.select()} /><button type="button" className="button primary" onClick={copyCode}>{spanish ? 'Copiar código' : 'Copy code'} <span aria-hidden="true">↗</span></button><p id="temu-copy-status" className="temu-copy-status" role="status" aria-live="polite">{copyState === 'copied' ? (spanish ? 'Código copiado.' : 'Code copied.') : copyState === 'manual' ? (spanish ? 'No se pudo copiar automáticamente. Selecciona el código y usa Copiar en tu dispositivo, o pulsa Ctrl+C / ⌘C.' : 'Automatic copy failed. Select the code and use Copy on your device, or press Ctrl+C / ⌘C.') : (spanish ? 'También puedes seleccionar y copiar el código manualmente.' : 'You can also select and copy the code manually.')}</p></div>
    <p className="temu-disclosure">{spanish ? 'Podemos recibir una comisión si compras desde estos enlaces.' : 'We may earn a commission if you buy through these links.'}</p></div>
  </section>;
}
function EbookFeature({ lang, shop = false }) {
  const spanish = lang === 'es';
  const Title = shop ? 'h3' : 'h2';
  return <section className="section ebook-section" id="cuidado-360" aria-labelledby={shop ? "shop-books-title" : "ebook-title"}>
    {shop ? <h2 id="shop-books-title">{spanish ? 'Libros' : 'Books'}</h2> : <p className="kicker">{spanish ? 'APRENDER A TU RITMO · EBOOK' : 'LEARN AT YOUR OWN PACE · EBOOK'}</p>}
    <article className="ebook-card">
      <div className="ebook-cover"><img src="/images/cuidado-360-hombres-portada.png" alt={spanish ? 'Portada original de Cuidado 360° para hombres, de Ángel Valdez' : 'Original cover of Cuidado 360° para hombres, by Ángel Valdez'} width="512" height="800" loading="lazy" decoding="async" /></div>
      <div className="ebook-copy"><p className="kicker">{spanish ? 'LECTURA PARA TU RUTINA' : 'READING FOR YOUR ROUTINE'}</p><Title id="ebook-title">Cuidado 360° para hombres.</Title><p className="ebook-author">{spanish ? 'Por Ángel Valdez' : 'By Ángel Valdez'}</p><p className="ebook-description">{spanish ? 'Recetas, tips y rutinas para el cuidado de la piel y el cabello' : 'Recipes, tips and routines for skin and hair care'}</p><a className="button primary" href="https://go.hotmart.com/J108158867M" target="_blank" rel="sponsored noopener noreferrer" aria-describedby="ebook-purchase-note">{spanish ? 'Ver libro en Hotmart' : 'View book on Hotmart'} <span aria-hidden="true">↗</span></a><p id="ebook-purchase-note" className="ebook-purchase-note">{spanish ? 'La compra se realiza en Hotmart. Consulta allí el precio vigente.' : 'Purchases take place on Hotmart. Check the current price there.'}</p><p className="ebook-affiliate">{spanish ? 'Podemos recibir una comisión si compras desde estos enlaces.' : 'We may earn a commission if you buy through these links.'}</p></div>
    </article>
  </section>;
}
function BeardCourseFeature({ lang }) {
  const spanish = lang === 'es';
  return <section className="section ebook-section course-section" id="barberia-en-casa" aria-labelledby="beard-course-title">
    <p className="kicker">{spanish ? 'APRENDER A TU RITMO · CURSO' : 'LEARN AT YOUR OWN PACE · COURSE'}</p>
    <article className="ebook-card">
      <div className="ebook-cover"><img src="/images/barberia-higiene-barba-portada.png" alt={spanish ? 'Portada original de Barbería: higiene de tu barba en casa, de Beard Grooming' : 'Original cover of Barbería: higiene de tu barba en casa, by Beard Grooming'} width="1081" height="1081" loading="lazy" decoding="async" /></div>
      <div className="ebook-copy"><p className="kicker">{spanish ? 'CUIDADO DE LA BARBA · CURSO' : 'BEARD CARE · COURSE'}</p><h2 id="beard-course-title">Barbería: higiene de tu barba en casa.</h2><p className="ebook-author">{spanish ? 'Por Beard Grooming' : 'By Beard Grooming'}</p><p className="ebook-description">{spanish ? 'Aprende sobre el cuidado de la barba en casa, tipos de rostro y elección del corte' : 'Learn about beard care at home, face shapes and choosing a cut'}</p><a className="button primary" href="https://go.hotmart.com/A108158861S" target="_blank" rel="sponsored noopener noreferrer" aria-describedby="beard-purchase-note">{spanish ? 'Ver curso en Hotmart' : 'View course on Hotmart'} <span aria-hidden="true">↗</span></a><p id="beard-purchase-note" className="ebook-purchase-note">{spanish ? 'La compra se realiza en Hotmart. Consulta allí el precio vigente.' : 'Purchases take place on Hotmart. Check the current price there.'}</p><p className="ebook-affiliate">{spanish ? 'Podemos recibir una comisión si compras desde estos enlaces.' : 'We may earn a commission if you buy through these links.'}</p></div>
    </article>
  </section>;
}
function RoutineGuide({ lang }) {
  const steps = lang === 'es'
    ? [['Una cosa a la vez', 'Empieza por lo que quieres cuidar. Una rutina no necesita resolverlo todo de golpe.'], ['Hazle espacio en tu día', 'Elige un momento que te funcione. La mejor rutina es la que sí recuerdas.'], ['Elige con información', 'Cuando llegue la selección, revisa las características y las instrucciones en cada tienda.']]
    : [['One thing at a time', 'Start with what you want to care for. A routine doesn’t have to solve everything at once.'], ['Make room in your day', 'Choose a time that works for you. The best routine is one you actually remember.'], ['Choose with information', 'When the selection arrives, check the features and instructions at each store.']];
  return <section className="section routine-guide"><div className="routine-heading"><HostPose pose="guide" /><div className="routine-copy"><p className="kicker">{lang === 'es' ? 'UNA PAUSA CON HAMBURGUESO' : 'A MOMENT WITH HAMBURGUESO'}</p><h2>{lang === 'es' ? 'Menos pasos. Más constancia.' : 'Fewer steps. More consistency.'}</h2><p className="routine-intro">{lang === 'es' ? 'Que el ‘ahorita empiezo’ no cumpla otro año' : 'Don’t let “I’ll start in a minute” turn another year older'}</p></div></div><div className="routine-steps">{steps.map(([title, body], index) => <article key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{body}</p></article>)}</div></section>;
}
function HostPose({ pose }) {
  const image = host.poses?.[pose];
  return image ? <Photo src={image} className={`host-inline-image host-pose-${pose}`} alt="Hamburgueso" width="1122" height="1402" loading="lazy" decoding="async" /> : null;
}
function Welcome({ lang }) {
  return <aside className="host-welcome"><div className="host-wave">
    <HostPose pose="welcome" />
    <svg className="host-wave-hand" viewBox="0 0 320 400" aria-hidden="true" focusable="false">
      <image href={host.poses.welcome} width="320" height="400" />
    </svg>
  </div><div className="welcome-copy"><h2>{lang === 'es' ? 'Hamburgueso dice' : 'Hamburgueso says'}</h2><p>{lang === 'es' ? 'La cara de lunes no tiene que durar toda la semana.' : 'Your Monday face doesn’t have to last all week.'}</p><Link href="/hamburgueso" className="button primary">{lang === 'es' ? 'Un consejo y seguimos.' : 'A quick tip before you go.'} <span aria-hidden="true">→</span></Link></div></aside>;
}
const motorcycle = '/images/hamburgueso/hamburgueso-motocicleta.png';

function HamburguesoRide({ lang }) {
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const belt = useRef(null);
  const spanish = lang === 'es';
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(belt.current);
    return () => observer.disconnect();
  }, []);

  return <section ref={belt} className="moto-belt" aria-label="Skincare, Grooming, Lifestyle">
    <p aria-hidden="true">SKINCARE <span>/</span> GROOMING <span>/</span> LIFESTYLE</p>
    <div className={paused || !inView ? 'moto-track is-paused' : 'moto-track'} id="moto-track">
      <Link className="moto-rider" href="/hamburgueso" aria-label={spanish ? 'Conoce a Hamburgueso' : 'Meet Hamburgueso'}>
        <svg viewBox="0 0 1312 1199" aria-hidden="true">
          <defs>
            <clipPath id="moto-rear"><circle cx="342" cy="1080" r="76" /></clipPath>
            <clipPath id="moto-front"><circle cx="996" cy="1070" r="80" /></clipPath>
          </defs>
          <image href={motorcycle} width="1312" height="1199" />
          <g clipPath="url(#moto-rear)"><image className="moto-wheel rear" href={motorcycle} width="1312" height="1199" /></g>
          <g clipPath="url(#moto-front)"><image className="moto-wheel front" href={motorcycle} width="1312" height="1199" /></g>
        </svg>
        <span className="moto-smoke" aria-hidden="true" />
      </Link>
    </div>
    <button type="button" aria-controls="moto-track" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
      <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span><span className="sr-only">{spanish ? 'Pausar motocicleta' : 'Pause motorcycle'}</span>
    </button>
  </section>;
}
const categoryHostNotes = {
  'skin-care': { es: 'Tu piel ya trabaja contigo todo el día. Dale un poco de atención; no hace falta convertir el baño en laboratorio.', en: 'Your skin works with you all day. Give it a little attention; your bathroom doesn’t need to become a laboratory.' },
  grooming: { es: 'Barba, cabello y detalles: a tu manera. El espejo puede esperar cinco minutos; las prisas no peinan.', en: 'Beard, hair and the details: your way. The mirror can wait five minutes; rushing never fixed a hairstyle.' },
  'mens-essentials': { es: 'Lo esencial es lo que sí usas. Si lleva meses esperando su gran momento en un cajón, quizá no era tan esencial.', en: 'Essentials are things you actually use. If it’s been waiting in a drawer for months, it might not be so essential.' },
  'smart-finds': { es: 'Un buen hallazgo resuelve algo. Si necesita tres tutoriales para explicar para qué sirve, vamos con calma.', en: 'A good find solves something. If it needs three tutorials to explain what it does, let’s take our time.' },
};
function CategoryHost({ lang, category }) {
  return <aside className="host-note" aria-label={lang === 'es' ? 'Hamburgueso te acompaña' : 'Hamburgueso is here to help'}><HostPose pose={category.id === 'skin-care' ? 'skin-care' : 'category'} /><p className="kicker">{lang === 'es' ? 'HAMBURGUESO TE DA LA BIENVENIDA' : 'A WELCOME FROM HAMBURGUESO'}</p><p>{categoryHostNotes[category.id][lang]}</p></aside>;
}
function ProductHostTip({ lang }) {
  return <aside className="product-host-tip"><HostPose pose="product-tip" /><p className="kicker">{lang === 'es' ? 'UN CONSEJO DE HAMBURGUESO' : 'A TIP FROM HAMBURGUESO'}</p><p>{lang === 'es' ? 'Antes de dar el salto, revisa instrucciones, disponibilidad y condiciones en la tienda. Comparar también cuenta como cuidarte; comprar con prisa no da puntos extra.' : 'Before you jump, check instructions, availability and terms at the store. Comparing is part of taking care of yourself; rushing earns no extra points.'}</p></aside>;
}
function About({ lang, t }) {
  return <section className="section about-page" aria-labelledby="about-title">
    <div className="about-heading"><p className="kicker">{t.aboutPage}</p><h1 id="about-title">{lang === 'es' ? 'Creado desde la experiencia.' : 'Created from experience.'}</h1></div>
    <div className="about-grid"><figure className="founder-portrait"><Photo src="/images/miguel-fierro-founder.jpeg" alt={lang === 'es' ? 'Miguel Fierro, fundador de Gritskin' : 'Miguel Fierro, founder of Gritskin'} /><figcaption>Miguel Fierro · {lang === 'es' ? 'Fundador de Gritskin' : 'Founder of Gritskin'}</figcaption></figure><div className="founder-story"><p className="kicker">{lang === 'es' ? 'UNA HISTORIA PERSONAL' : 'A PERSONAL STORY'}</p><h2>{t.about}</h2><p>{lang === 'es' ? 'Soy Miguel Fierro, fundador de Gritskin. He estado en ambientes de construcción, logística y oficina en Canadá, México, Sudamérica y algunas partes de Europa. Conozco de primera mano cómo el sol, el polvo, el frío, el sudor y el estrés forman parte del día a día de quienes trabajan.' : 'I’m Miguel Fierro, founder of Gritskin. I’ve experienced construction, logistics and office environments in Canada, Mexico, South America and parts of Europe. I know firsthand how sun, dust, cold, sweat and stress are part of everyday working life.'}</p><p>{t.aboutText}</p><p>{lang === 'es' ? 'Gritskin busca simplificar el cuidado personal: información clara, elecciones propias y productos confirmados que puedas consultar directamente en la tienda de destino.' : 'Gritskin aims to simplify personal care: clear information, choices of your own and confirmed products you can explore directly at the destination store.'}</p></div></div>
  </section>;
}
function Host({ t }) {
  const spanish = t.home === 'Inicio';
  return <section className="host-section section host-full"><div className="host-portrait"><Photo src={host.image} alt={spanish ? 'Hamburgueso presentando' : 'Hamburgueso presenting'} width="1122" height="1402" decoding="async" /></div><div className="host-copy"><p className="kicker">{t.hostLabel}</p><h1>{spanish ? 'Hamburgueso pa’ los compas.' : 'Hamburgueso, for the amigos.'}</h1><p>{spanish ? 'Las piernas venían en tamaño de muestra. El buen cotorreo viene de familia.' : 'The legs came in sample size. The good banter runs in the family.'}</p><p>{spanish ? 'Pásale, que aquí vamos a hablar de cuidarnos, encontrar cosas que sí sirvan y comprar con tantito criterio. Que todos tenemos por ahí una compra que mejor ni presumimos.' : 'Come on in. Let’s talk about taking care of ourselves, finding things that actually help and shopping with a little good sense. We all have a purchase we’d rather not brag about.'}</p><Link href="/rutinas-y-guias" className="button primary">{spanish ? 'Órale, ¿por dónde empezamos? →' : 'Alright, where do we start? →'}</Link></div></section>;
}
// The masks follow the photographed silhouettes on a 300 × 400 coordinate grid.
const heroProducts = [
  { slug: 'caffeine-hyaluronic-acid-eye-gel-patch', position: 'patches', viewBox: '71 75 167 250',
    outline: 'M155 77.5a80 80 0 1 1 0 160a80 80 0 1 1 0-160M74 242Q74 237 91 237.5H223Q236 238 236 242V317Q236 323 227 323H83Q74 323 74 317Z' },
  { slug: 'dermforce-face-cream', position: 'cream', viewBox: '110 64 75 280',
    outline: 'M112 71C112 64 182.5 64 182.5 71L183.5 336C179 345 116 345 111.5 337Z' },
  { slug: 'grooming-essentials-pack', position: 'kit', viewBox: '18 63 264 253',
    outline: 'M74 66H225V99Q245 98 247.5 102V311Q247 314 241 314H222Q220 314 220 312H135Q134 314 129 314H24Q20 314 20 311V257Q20 252 29 252H74Z M252 236H263V173Q258 169 260 145L261.5 129Q267 130 270 145Q275 150 271 176L270 236H280V311Q280 314 277 314H255Q252 314 252 311Z' }
];

function HomeHero({ lang }) {
  const spanish = lang === 'es';
  return <section className="face-hero" aria-labelledby="hero-title">
    <div className="face-hero-copy">
      <h1 id="hero-title">{(spanish ? ['TU CARA', 'TAMBIÉN', 'CUENTA.'] : ['YOUR FACE', 'MATTERS', 'TOO.']).map(line => <span key={line}>{line}</span>)}</h1>
      <p>{spanish ? 'Esenciales bien elegidos para hombres que prefieren calidad, no ruido.' : 'Well-chosen essentials for men who prefer quality over noise.'}</p>
      <a href="#catalogo" className="button primary">{spanish ? 'Ver cuidado facial' : 'Shop facial care'} <span aria-hidden="true">↓</span></a>
    </div>
    <div className="face-hero-products">{heroProducts.map(({ slug, position, viewBox, outline }) => {
      const product = publicProducts.find(item => item.slug === slug);
      if (!product) return null;
      const mask = `hero-cutout-${position}`;
      return <Link key={slug} className={`face-product face-product-${position}`} href={`/producto/${slug}`} aria-label={product.name[lang]}>
        <svg viewBox={viewBox} aria-hidden="true" focusable="false">
          <defs><clipPath id={mask}><path d={outline} /></clipPath></defs>
          <image href={product.photos[0].src} width="300" height="400" preserveAspectRatio="none" clipPath={`url(#${mask})`} />
        </svg>
      </Link>;
    })}</div>
  </section>;
}

function Community({ lang }) {
  const spanish = lang === 'es';
  return <section className="section grit-community" aria-labelledby="community-title">
    <h2 id="community-title">{spanish ? 'Más que productos, es comunidad.' : 'More than products. It’s community.'}</h2>
    <img src="/images/grit-hero-ten-men-workshop.webp" width="2100" height="749" loading="lazy" alt={spanish ? 'Los diez amigos de GritSkin reunidos en el taller' : 'Ten GritSkin friends together in the workshop'} />
  </section>;
}

export default function App() {
  const [url, setUrl] = useState(() => location.pathname + location.search);
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('grit-language') === 'en' ? 'en' : 'es'; } catch { return 'es'; } });
  const t = texts[lang];
  const [path, search = ''] = url.split('?');
  const page = resolvePage(path);
  useEffect(() => { const handle = () => setUrl(location.pathname + location.search); window.addEventListener('popstate', handle); return () => window.removeEventListener('popstate', handle); }, []);
  useEffect(() => {
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo(0, 0);
  }, [path]);
  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem('grit-language', lang); } catch {} }, [lang]);
  const product = page.type === 'product' ? publicProducts.find(p => p.slug === page.slug) : null;
  useEffect(() => { document.title = `${page.category?.name || (page.type === 'shop' ? t.shop : page.type === 'about' ? t.aboutPage : page.type === 'guides' ? t.guides : page.type === 'host' ? 'Hamburgueso' : product?.name[lang] || t.home)} | Gritskin`; }, [path, lang, product]);
  return <><a className="skip-link" href="#contenido">{lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}</a><div className="announcement">{lang === 'es' ? 'Cuidado personal. Esenciales. Buenas decisiones.' : 'Personal care. Essentials. Thoughtful choices.'}</div><Header lang={lang} setLang={setLang} page={page} path={path} t={t} />
    <main id="contenido">
      {page.type === 'home' && <>
        <HomeHero lang={lang} />
        <HamburguesoRide lang={lang} />
        <Catalog t={t} lang={lang} home />
        <Welcome lang={lang} />
        <section className="section home-style" aria-labelledby="home-style-title">
          <h2 id="home-style-title">{lang === 'es' ? 'Y el estilo también cuenta.' : 'And style matters too.'}</h2>
          <div className="product-grid">{publicProducts.filter(product => product.category === 'mens-essentials').map(product => <ProductCard key={product.slug} product={product} lang={lang} t={t} compact />)}</div>
        </section>
        <AffiliateRibbon lang={lang} />
        <TravelOffers lang={lang} />
        <Community lang={lang} />
        <EbookFeature lang={lang} shop />
        <MotionRibbons lang={lang} />
        <HomePartners lang={lang} search={search} />
      </>}
      {page.type === 'shop' && <><section className="section shop-intro"><HostPose pose="shop" /><div><p className="kicker">{t.selection}</p><h1>{t.shop}</h1><p>{lang === 'es' ? 'Encuentra lo que va contigo. Explora a tu ritmo y elige con información.' : 'Find what fits your life. Explore at your pace and make informed choices.'}</p><a className="text-link" href="#catalogo">{t.catalog} ↓</a></div></section><Catalog t={t} lang={lang} search={search} /><EbookFeature lang={lang} shop /><TravelOffers lang={lang} /><TemuBenefits lang={lang} /><StyleAccessories lang={lang} search={search} /></>}
      {page.type === 'category' && <><div className={`page-intro section ${page.category.id === 'skin-care' ? 'category-intro-preview' : ''}`}><Link className="text-link" href="/">{t.home} /</Link><p className="kicker">GRIT SKIN · {page.category.number}</p><h1>{page.category.name}</h1><p>{page.category.description[lang]}</p><Photo className="category-page-cover" src={page.category.image} alt={page.category.imageAlt[lang]} width={page.category.imageWidth} height={page.category.imageHeight} loading="lazy" /><CategoryHost lang={lang} category={page.category} /></div>{publicProducts.some(product => product.category === page.category.id) && <Catalog t={t} lang={lang} category={page.category} search={search} />}{categoryGuides[page.category.id] && <CategoryGuide category={page.category} lang={lang} />}</>}
      {page.type === 'about' && <About lang={lang} t={t} />}
      {page.type === 'host' && <><Host t={t} /><section className="section host-guide-link"><p className="kicker">HAMBURGUESO</p><h2>{lang === 'es' ? 'Un consejo y seguimos.' : 'A quick tip before you go.'}</h2><Link className="button primary" href="/rutinas-y-guias">{t.guides} →</Link></section></>}
      {page.type === 'guides' && <><section className="section page-intro"><p className="kicker">{lang === 'es' ? 'APRENDE CON HAMBURGUESO' : 'LEARN WITH HAMBURGUESO'}</p><h1>{t.guides}</h1><p>{lang === 'es' ? 'Ideas sencillas para cuidarte, comparar y elegir a tu ritmo.' : 'Simple ideas to care for yourself, compare and choose at your own pace.'}</p></section><RoutineGuide lang={lang} /><section className="section tips"><p className="kicker">HAMBURGUESO</p><h2>{t.tipsTitle}</h2><div className="tips-grid">{t.tips.map(([title, text], i) => <article key={title}><span className="category-number">0{i + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section><EbookFeature lang={lang} /><BeardCourseFeature lang={lang} /></>}
      {page.type === 'product' && product && <section className="section product-detail"><Link className="text-link" href={`/${product.category}`}>← {categories.find(c => c.id === product.category)?.name}</Link><ProductFeature product={product} lang={lang} t={t} detail /></section>}
      {(page.type === 'missing' || (page.type === 'product' && !product)) && <section className="section not-found"><p className="kicker">GRIT SKIN</p><h1>{page.type === 'product' ? t.productMissing : t.missing}</h1><p>{page.type === 'product' ? t.productMissingText : t.missingText}</p><Link href="/" className="button primary">{t.back} →</Link></section>}
    </main><aside className="affiliate section"><span aria-hidden="true">↗</span><div><p className="kicker">{lang === 'es' ? 'HAMBURGUESO TE RECUERDA' : 'A REMINDER FROM HAMBURGUESO'}</p><h2>{t.affiliate}</h2><p>{t.notice}</p></div></aside>{!['home', 'shop'].includes(page.type) && <BrandPartners lang={lang} search={search} placement="footer" />}<footer className="footer section"><div><Link href="/" className="footer-brand" aria-label={lang === 'es' ? 'Gritskin · Inicio' : 'Gritskin · Home'}><img src="/images/grit-logo-white.png" alt="Grit Skin" width="1431" height="1099" loading="lazy" /></Link><p>{t.footer}</p></div><div className="footer-links"><Link href="/rutinas-y-guias">{t.guides}</Link><Link href="/sobre-gritskin" aria-current={page.type === 'about' ? 'page' : undefined}>{t.aboutPage}</Link><Link href="/hamburgueso">{t.host}</Link>{categories.map(c => <Link key={c.id} href={`/${c.id}`}>{c.name}</Link>)}</div><p className="copyright">© {new Date().getFullYear()} Gritskin</p></footer></>;
}
