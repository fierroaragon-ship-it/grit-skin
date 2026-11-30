import React, { useState } from 'react';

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
  { name: 'Temu', src: '/images/temu-official-logo.png', width: 125, height: 125 },
];

export function AffiliateRibbon({ lang }) {
  const [paused, setPaused] = useState(false);
  const spanish = lang === 'es';
  return <section id="marcas-afiliadas" className="affiliate-ribbon" aria-label={spanish ? 'Marcas afiliadas' : 'Affiliate brands'}>
    <div className="affiliate-ribbon-window" id="affiliate-ribbon-logos">
      <div className={paused ? 'affiliate-ribbon-track is-paused' : 'affiliate-ribbon-track'}>
        {[false, true].map(copy => <ul key={String(copy)} aria-hidden={copy || undefined}>
          {affiliateBrands.map(({ name, src, width, height }) => <li key={name}>
            {src ? <img src={src} alt={copy ? '' : name} width={width} height={height} /> : <span>{name}</span>}
          </li>)}
        </ul>)}
      </div>
    </div>
    <button type="button" aria-controls="affiliate-ribbon-logos" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
      {spanish ? 'Pausar cinta' : 'Pause ribbon'}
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

export function TravelOffers({ lang }) {
  return <section className="section travel-offers" aria-labelledby="travel-title">
    <div className="travel-heading">
      <h2 id="travel-title">{lang === 'es' ? 'Conectividad y viajes' : 'Connectivity and travel'}</h2>
      <img src="/images/travik-logo.png" alt="Travik" width="723" height="584" loading="lazy" />
    </div>
    <ul>{travel.map(item => <li key={item.name.en}>
      <a className="text-link" href={item.url[lang]} target="_blank" rel="noopener noreferrer">{item.name[lang]} <span aria-hidden="true">↗</span></a>
    </li>)}</ul>
  </section>;
}
