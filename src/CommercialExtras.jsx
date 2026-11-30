import React, { useState } from 'react';
import TravelGlobe from './TravelGlobe.jsx';

const affiliateBrands = [
  { name: 'Terez & Honor' },
  { name: 'Adidas', src: '/images/adidas-awin-3716681-original.png', width: 622, height: 391 },
  { name: 'Lacoste' },
  { name: 'SmartBuyGlasses' },
  { name: 'Temptation' },
  { name: 'Xcaret' },
  { name: 'Kiwi' },
  { name: 'Simbye' },
  { name: 'WAU' },
  { name: 'Lapert' },
  { name: 'Travik' },
  { name: 'Temu', src: '/images/temu-official-logo.png', width: 125, height: 125 },
];

function TravikWordmark() {
  return <strong className="travik-wordmark" aria-label="Travik">Trav<i>i</i>k</strong>;
}

export function AffiliateRibbon({ lang }) {
  const [paused, setPaused] = useState(false);
  const spanish = lang === 'es';
  return <section id="marcas-afiliadas" className="affiliate-ribbon" aria-label={spanish ? 'Marcas afiliadas y Travik' : 'Affiliate brands and Travik'}>
    <div className="affiliate-ribbon-window" id="affiliate-ribbon-logos">
      <div className={paused ? 'affiliate-ribbon-track is-paused' : 'affiliate-ribbon-track'}>
        {[false, true].map(copy => <ul key={String(copy)} aria-hidden={copy || undefined}>
          {affiliateBrands.map(({ name, src, width, height }) => <li key={name}>
            {name === 'Travik' ? <TravikWordmark /> : src ? <img src={src} alt={copy ? '' : name} width={width} height={height} /> : <span>{name}</span>}
          </li>)}
        </ul>)}
      </div>
    </div>
    <button type="button" aria-controls="affiliate-ribbon-logos" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
      <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span><span className="sr-only">{spanish ? 'Pausar cinturón de marcas' : 'Pause brand belt'}</span>
    </button>
  </section>;
}

const travel = [
  { name: { es: 'Simbye eSIM Europa', en: 'Simbye Europe eSIM' }, url: { es: 'https://simbye.com/es/products/esim-europe', en: 'https://simbye.com/products/esim-europe' } },
  { name: { es: 'Simbye eSIM Sudeste Asiático', en: 'Simbye Southeast Asia eSIM' }, url: { es: 'https://simbye.com/es/products/esim-southeast-asia', en: 'https://simbye.com/products/esim-southeast-asia' } },
  { name: { es: 'Simbye eSIM mundial', en: 'Simbye Worldwide eSIM' }, url: { es: 'https://simbye.com/es/products/world-esim', en: 'https://simbye.com/products/world-esim' } },
  { name: { es: 'Promociones de Xcaret', en: 'Xcaret promotions' }, url: { es: 'https://www.xcaret.com/es/promociones/', en: 'https://www.xcaret.com/en/promotions/' } },
  { name: { es: 'Ofertas de Temptation Cancún', en: 'Temptation Cancun offers' }, url: { es: 'https://www.temptationresorts.com/es/hotel-temptationcancun-in-cancun/ofertas/', en: 'https://www.temptationresorts.com/promotions/' } },
];

const travelCards = [
  { title: 'Travik', es: 'Compara opciones y organiza tu próximo viaje en nuestra plataforma.', en: 'Compare options and plan your next trip on our platform.', featured: true, links: [{ name: { es: 'Explorar Travik', en: 'Explore Travik' }, url: { es: 'https://travik.app', en: 'https://travik.app' } }] },
  { title: 'Simbye', es: 'Consulta planes eSIM para Europa, el Sudeste Asiático o varios destinos.', en: 'Browse eSIM plans for Europe, Southeast Asia or multiple destinations.', links: travel.slice(0, 3) },
  { title: 'Xcaret', es: 'Consulta las promociones para visitar sus parques y experiencias en México.', en: 'Browse offers for its parks and experiences in Mexico.', links: [travel[3]] },
  { title: 'Temptation', es: 'Explora las ofertas del resort Temptation en Cancún.', en: 'Explore offers at the Temptation resort in Cancún.', links: [travel[4]] },
  { title: 'Kiwi', es: 'Busca vuelos y compara conexiones para tu próximo destino.', en: 'Search flights and compare connections for your next destination.', links: [{ name: { es: 'Buscar vuelos', en: 'Search flights' }, url: { es: 'https://www.kiwi.com/es/', en: 'https://www.kiwi.com/en/' } }] }
];

export function TravelOffers({ lang }) {
  return <section className="section travel-offers" aria-labelledby="travel-title">
    <h2 id="travel-title">{lang === 'es' ? 'Conectividad y viajes' : 'Connectivity and travel'}</h2>
    <div className="travel-grid">{travelCards.map(card => <article key={card.title} id={`viajes-${card.title.toLowerCase()}`} className={card.featured ? 'travel-card travel-feature' : 'travel-card'}>
      <div>
        <h3>{card.featured ? <TravikWordmark /> : card.title}</h3>
        <p>{card[lang]}</p>
        <div className="travel-actions">{card.links.map(item =>
          <a key={item.url.en} className="button primary" href={item.url[lang]} target="_blank" rel="noopener noreferrer">{item.name[lang]} <span aria-hidden="true">↗</span></a>
        )}</div>
      </div>
      {card.featured && <div className="travel-network">
        <TravelGlobe />
        <nav aria-label={lang === 'es' ? 'Opciones de viaje y conectividad' : 'Travel and connectivity options'}>
          {travelCards.filter(item => !item.featured).map(item =>
            <a key={item.title} href={`#viajes-${item.title.toLowerCase()}`}>{item.title}</a>
          )}
        </nav>
      </div>}
    </article>)}</div>
  </section>;
}
