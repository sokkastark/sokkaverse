import { createWebsitePortal } from './createWebsitePortal';

const LINKEDIN_BLUE_THEME = {
  gunmetal: '#2b394d',
  stripColor: '#00d9ff',
  stripEmissive: '#00b4ff',
  ledColor: '#fde047',
  ledEmissive: '#f59e0b',
  particleColor: '#7dd3fc',
  lightColor: '#0ea5e9',
  shaderPalette: {
    abyss: [0.002, 0.008, 0.03],
    deep: [0.008, 0.1, 0.38],
    mid: [0.02, 0.42, 0.88],
    bright: [0.16, 0.78, 1.0],
    haloMid: [0.03, 0.45, 0.92],
    haloBright: [0.24, 0.82, 1.0],
  },
};

export function createLinkedInPortal(group, config, disposables) {
  return createWebsitePortal(group, config, disposables, LINKEDIN_BLUE_THEME);
}
