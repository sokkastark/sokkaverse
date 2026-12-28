import { planets } from '../../data/planets';

const ROUTE_PRELOADERS = {
  design: () => import('../../modules/planets/design-studio/PlanetPage'),
  film: () => import('../../modules/planets/cinematic-mind/PlanetPage'),
  soul: () => import('../../modules/planets/soul-and-logic/PlanetPage'),
  code: () => import('../../modules/planets/learner-terminal/PlanetPage'),
  lab: () => import('../../modules/planets/sokka-lab/PlanetPage'),
};

const decodedAssets = new Set();
const inflightAssets = new Map();

export function getCockpitAssetUrl(isPixel2D) {
  return `${import.meta.env.BASE_URL}images/${
    isPixel2D ? 'sv01-cockpit-pixel-frame.webp' : 'sv01-cockpit-frame.webp'
  }`;
}

export function isCockpitAssetReady(url) {
  return Boolean(url && decodedAssets.has(url));
}

export function markCockpitAssetReady(url) {
  if (url) decodedAssets.add(url);
}

export function preloadImageAsset(url) {
  if (!url || typeof Image === 'undefined') return Promise.resolve();
  if (decodedAssets.has(url)) return Promise.resolve();
  if (inflightAssets.has(url)) return inflightAssets.get(url);

  const task = new Promise((resolve) => {
    const img = new Image();
    const finish = () => {
      decodedAssets.add(url);
      inflightAssets.delete(url);
      resolve();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(finish);
      } else {
        finish();
      }
    };
    img.onerror = () => {
      inflightAssets.delete(url);
      resolve();
    };
    img.src = url;
  });

  inflightAssets.set(url, task);
  return task;
}

export function preloadFirstContactForTarget(planetId, isPixel2D) {
  if (!planetId) return;
  ROUTE_PRELOADERS[planetId]?.().catch(() => {});
  preloadImageAsset(getCockpitAssetUrl(isPixel2D));

  const planet = planets.find((p) => p.id === planetId);
  if (planet?.image) {
    preloadImageAsset(`${import.meta.env.BASE_URL}${planet.image.replace(/^\//, '')}`);
  }
}
