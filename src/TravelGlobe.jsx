import React, { useEffect, useRef } from 'react';

const size = 256;
const mapWidth = 1440;
const mapHeight = 720;
const turnMs = 17_000;
const tilt = 25 * Math.PI / 180;
const clamp = (value) => Math.max(0, Math.min(1, value));

export default function TravelGlobe() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const texture = new Image();
    let stop = () => {};

    texture.onload = () => {
      const surface = document.createElement('canvas');
      surface.width = mapWidth;
      surface.height = mapHeight;
      const map = surface.getContext('2d');
      if (!map) return;
      map.drawImage(texture, 0, 0);
      const land = map.getImageData(0, 0, mapWidth, mapHeight).data;
      const frame = context.createImageData(size, size);
      const pixels = frame.data;
      const longitude = new Float32Array(size * size);
      const latitudeRow = new Uint32Array(size * size);
      const oceanLight = new Float32Array(size * size);
      const metalLight = new Float32Array(size * size);
      const reflectedLight = new Float32Array(size * size);
      const visible = [];
      const radius = size / 2 - 2;

      // Project each pixel onto a sphere and keep lighting fixed as the map turns beneath it.
      for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
          const x = (col - size / 2 + .5) / radius;
          const y = (size / 2 - row - .5) / radius;
          const distance = x * x + y * y;
          if (distance >= 1) continue;
          const z = Math.sqrt(1 - distance);
          const index = row * size + col;
          const latitude = Math.asin(y * Math.cos(tilt) + z * Math.sin(tilt));
          longitude[index] = Math.atan2(x, z * Math.cos(tilt) - y * Math.sin(tilt)) / (2 * Math.PI) + .5;
          latitudeRow[index] = Math.min(mapHeight - 1, Math.floor((.5 - latitude / Math.PI) * mapHeight)) * mapWidth;
          const diffuse = clamp(-.40 * x + .58 * y + .71 * z);
          oceanLight[index] = diffuse;
          metalLight[index] = .28 + .72 * diffuse;
          reflectedLight[index] = 52 * (1 - z) ** 6 * (.45 + .55 * diffuse) + 19 * clamp(-.28 * x + .34 * y + .897 * z) ** 24;
          pixels[index * 4 + 3] = 255 * clamp((1 - Math.sqrt(distance)) * radius);
          visible.push(index);
        }
      }

      function draw(phase) {
        for (const index of visible) {
          const column = Math.floor((longitude[index] + phase) * mapWidth) % mapWidth;
          const ground = land[(latitudeRow[index] + column) * 4] / 255;
          const water = 1 - ground;
          const diffuse = oceanLight[index];
          const metal = metalLight[index];
          const light = reflectedLight[index];
          const pixel = index * 4;
          pixels[pixel] = (9 + 26 * diffuse) * water + (132 + 115 * metal) * ground + light;
          pixels[pixel + 1] = (7 + 17 * diffuse) * water + (45 + 113 * metal) * ground + light;
          pixels[pixel + 2] = (10 + 22 * diffuse) * water + (78 + 108 * metal) * ground + light;
        }
        context.putImageData(frame, 0, 0);
      }

      const startPhase = 327 / 360;
      let phase = startPhase;
      let last = 0;
      let request = 0;
      let inView = typeof IntersectionObserver !== 'function';
      function tick(now) {
        if (!last || now - last >= 30) {
          if (last) phase = (phase + (now - last) / turnMs) % 1;
          last = now;
          draw(phase);
        }
        request = requestAnimationFrame(tick);
      }
      function sync() {
        cancelAnimationFrame(request);
        last = 0;
        if (inView && !motion.matches && !document.hidden) request = requestAnimationFrame(tick);
      }

      draw(phase);
      const observer = !inView && new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        sync();
      });
      if (observer) observer.observe(canvas);
      sync();
      motion.addEventListener('change', sync);
      document.addEventListener('visibilitychange', sync);
      stop = () => {
        cancelAnimationFrame(request);
        if (observer) observer.disconnect();
        motion.removeEventListener('change', sync);
        document.removeEventListener('visibilitychange', sync);
      };
    };
    texture.src = '/images/travel-globe-land.webp';
    return () => {
      texture.onload = null;
      stop();
    };
  }, []);

  return <div className="travel-globe" aria-hidden="true">
      <canvas ref={ref} width={size} height={size} />
      <svg className="travel-globe-lines" viewBox="0 0 900 900" focusable="false">
        <g className="travel-globe-grid">
          <circle cx="450" cy="450" r="252" />
          <ellipse cx="450" cy="450" rx="252" ry="72" />
          <ellipse cx="450" cy="450" rx="252" ry="138" />
          <ellipse cx="450" cy="450" rx="252" ry="204" />
          <ellipse cx="450" cy="450" rx="82" ry="252" />
          <ellipse cx="450" cy="450" rx="158" ry="252" />
          <path d="M198 450h504M450 198v504" />
        </g>
        <g className="travel-globe-orbit">
          <ellipse cx="450" cy="450" rx="340" ry="118" />
        </g>
        <g className="travel-globe-orbit alternate">
          <ellipse cx="450" cy="450" rx="368" ry="152" />
        </g>
      </svg>
    </div>;
}
