import * as THREE from 'three';

import { clamp01, equirectangularToNormal, fbm3D, noise3D, ridgedFbm3D, smoothstep } from './sphericalNoise.js';

// Soul & Logic palette uniting media_1798024442349_18d9fb77.jpg and public/06.png
const COL_OCEAN_ABYSS = [5, 30, 84];         // Deep sapphire-cobalt ocean (#051E54)
const COL_OCEAN_MID = [12, 74, 154];         // Rich cobalt ocean (#0C4A9A)
const COL_SHELF_TURQUOISE = [24, 194, 224];  // Luminous turquoise coastal reef (#18C2E0)
const COL_SHORE_FOAM = [152, 236, 248];      // Crisp sunlit surf glint (#98ECF8)

const COL_COAST_GOLD = [234, 168, 52];       // Warm golden ochre coast (#EAA834)
const COL_OCHRE_LAND = [208, 130, 34];       // Golden-amber highland (#D08222)
const COL_AMBER_RIDGE = [156, 84, 28];       // Warm burnt amber mountain slope (#9C541C)
const COL_SLATE_ROCK = [78, 70, 74];         // Craggy dark slate rock ridge (#4E464A)
const COL_SNOW_PEAK = [244, 248, 254];       // Crisp Alpine summit snow (#F4F8FE)

const COL_GLACIAL_ICE = [108, 196, 236];     // Translucent cyan glacial shelf (#6CC4EC)
const COL_POLAR_PACK = [212, 238, 250];      // Bright arctic ice sheet (#D4EEFA)
const COL_CLOUD_WHITE = [248, 251, 255];     // Crisp storm & trade-wind clouds (#F8FBFF)

function mixRgb(a, b, t) {
  const k = clamp01(t);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

/**
 * Evaluates seamless 3D geological elevation, deep cobalt oceans (~58%),
 * serrated golden-ochre cordillera continents with snow peaks (~32%), and arctic glacier (~10%).
 */
export function evaluateSoulGeology(nx, ny, nz, includeMicro = false) {
  // Smooth non-folding domain warp carves crooked fjords, bays, and archipelagos
  const w1x = (fbm3D(nx * 1.48 + 0.8, ny * 1.48 - 1.2, nz * 1.48 + 1.9, 2, 51) - 0.5) * 0.64;
  const w1y = (fbm3D(nx * 1.48 - 1.7, ny * 1.48 + 1.4, nz * 1.48 - 0.5, 2, 83) - 0.5) * 0.60;
  const w1z = (fbm3D(nx * 1.48 + 0.4, ny * 1.48 + 2.3, nz * 1.48 - 1.6, 2, 113) - 0.5) * 0.64;

  const px = nx + w1x;
  const py = ny + w1y;
  const pz = nz + w1z;

  const w2x = (noise3D(nx * 4.6, ny * 4.6 + 0.9, nz * 4.6 - 1.1, 149) - 0.5) * 0.16;
  const w2y = (noise3D(nx * 4.6 - 1.3, ny * 4.6, nz * 4.6 + 1.5, 173) - 0.5) * 0.16;

  // Macro continents broken up by jagged archipelago noise and fine coastal ridges
  const macro = (fbm3D(px * 1.75 + 0.5, py * 1.75 - 0.3, pz * 1.75 + 1.1, 4, 211) - 0.5) * 3.1;
  const islandDetail = (fbm3D((nx + w2x) * 3.8, (ny + w2y) * 3.8, nz * 3.8 + 0.6, 3, 251) - 0.5) * 2.8;
  const mountainSpines = ridgedFbm3D((px + w2x * 0.6) * 3.3 - 0.4, (py + w2y * 0.6) * 3.3 + 0.8, pz * 3.3, 4, 293);
  const coastalCrag = ridgedFbm3D(nx * 7.8 + 0.3, ny * 7.8 - 0.8, nz * 7.8 + 0.4, 3, 337);
  const fineRock = includeMicro ? ridgedFbm3D(nx * 16.5 - 0.5, ny * 16.5 + 0.9, nz * 16.5, 2, 353) : 0.45;
  const micro = includeMicro ? fbm3D(nx * 26.0, ny * 26.0, nz * 26.0, 2, 379) : 0.5;

  // Irregular fractured arctic glacier (direct ocean-to-ice transition, no golden border ring)
  const polarNoise = (fbm3D(nx * 3.2 + 0.7, ny * 3.2, nz * 3.2 - 0.9, 3, 409) - 0.5) * 0.28;
  const northLat = ny + polarNoise + (coastalCrag - 0.45) * 0.16;
  const polarFreeze = smoothstep(0.62, 0.76, northLat);
  const polarLandMask = smoothstep(0.67, 0.83, northLat + macro * 0.08);
  const seaIceSheet = smoothstep(0.60, 0.76, northLat + islandDetail * 0.10);
  const southIce = smoothstep(-0.78, -0.94, ny + polarNoise * 0.7);
  const iceMask = clamp01(Math.max(seaIceSheet, southIce * 0.82));

  // Suppress mid-latitude golden landmass inside arctic transition so glaciers drop directly into fjords
  const tempMask = 1.0 - smoothstep(0.54, 0.68, northLat);
  const baseContinents = macro * 0.56 - 0.06 + islandDetail * 0.30 + (coastalCrag - 0.45) * 0.24;
  const landField = baseContinents * tempMask + (polarLandMask - 0.22) * smoothstep(0.54, 0.72, northLat);

  const isLand = landField > 0.0;
  const isWater = !isLand;

  const waterDepth = isWater ? clamp01(-landField / 0.52) : 0.0;
  const landElev = isLand ? clamp01(landField / 0.78) : 0.0;

  // Prominent sharp Alpine cordilleras rising cleanly through mid-latitude continents
  const spineBoost = Math.pow(smoothstep(0.24, 0.86, mountainSpines), 1.32);
  const ridgeLift = spineBoost * smoothstep(0.02, 0.26, landElev);
  const peakFactor = clamp01(landElev * 0.44 + ridgeLift * 0.88 + (coastalCrag - 0.42) * 0.28);
  const snowMask = isLand ? smoothstep(0.54, 0.72, peakFactor + polarFreeze * 0.65 + southIce * 0.35) : 0.0;

  let heightNorm;
  if (isWater) {
    const iceShelfLift = clamp01(iceMask - 0.32) * 0.008;
    heightNorm = iceShelfLift > 0.001 ? iceShelfLift : -0.015 * smoothstep(0.0, 0.85, waterDepth);
  } else {
    const shoreCliff = smoothstep(0.0, 0.07, landField) * 0.006;
    const mountains = landElev * 0.010 + ridgeLift * 0.028 + polarLandMask * 0.012;
    heightNorm = shoreCliff + mountains + (coastalCrag - 0.45) * 0.005 + (fineRock - 0.45) * 0.002 + (micro - 0.5) * 0.0012;
  }

  return {
    heightNorm,
    landField,
    isLand,
    isWater,
    waterDepth,
    landElev,
    ridgeLift,
    peakFactor,
    snowMask,
    iceMask,
    polarFreeze,
    polarLandMask,
    coastalCrag,
    fineRock,
    micro,
  };
}

/**
 * Generates high-resolution BaseColor, Roughness, Normal, Water, and Cloud buffers (1280x640).
 */
export function buildSoulTextureBuffers(width = 1280, height = 640) {
  const total = width * height;
  const heightBuf = new Float32Array(total);
  const landMask = new Uint8Array(total);

  const diffRgba = new Uint8ClampedArray(total * 4);
  const roughRgba = new Uint8ClampedArray(total * 4);
  const waterRgba = new Uint8ClampedArray(total * 4);
  const normRgba = new Uint8ClampedArray(total * 4);

  // Pass 1: Golden ochre mountains, slate rock peaks, alpine snow, polar glaciers & cobalt seas
  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const pIdx = y * width + x;
      const idx = pIdx * 4;

      const { nx, ny, nz } = equirectangularToNormal(u, v);
      const g = evaluateSoulGeology(nx, ny, nz, true);

      // Golden-ochre lowlands climbing into warm amber & exposed charcoal slate crags
      let rgb = mixRgb(COL_COAST_GOLD, COL_OCHRE_LAND, smoothstep(0.04, 0.34, g.landElev));
      rgb = mixRgb(rgb, COL_AMBER_RIDGE, smoothstep(0.24, 0.52, g.peakFactor));
      rgb = mixRgb(rgb, COL_SLATE_ROCK, smoothstep(0.38, 0.64, g.peakFactor + (g.coastalCrag - 0.45) * 0.28));

      // Alpine snow peaks along high mountain ridges + direct glacial freeze near poles
      rgb = mixRgb(rgb, COL_SNOW_PEAK, g.snowMask * 0.94);
      if (g.polarFreeze > 0.05) {
        const arcticMix = mixRgb(COL_GLACIAL_ICE, COL_SNOW_PEAK, smoothstep(0.14, 0.72, g.peakFactor * 0.5 + g.polarLandMask * 0.6));
        rgb = mixRgb(rgb, arcticMix, smoothstep(0.05, 0.48, g.polarFreeze));
      }

      const cragShade = 0.90 + (g.micro - 0.5) * 0.16 + (g.fineRock - 0.48) * 0.14;
      diffRgba[idx] = Math.round(clamp01((rgb[0] * cragShade) / 255) * 255);
      diffRgba[idx + 1] = Math.round(clamp01((rgb[1] * cragShade) / 255) * 255);
      diffRgba[idx + 2] = Math.round(clamp01((rgb[2] * cragShade) / 255) * 255);
      diffRgba[idx + 3] = 255;

      const roughLand = clamp01(0.88 - g.snowMask * 0.34 - g.polarFreeze * 0.26 + (g.micro - 0.5) * 0.08);
      const rByte = Math.round(roughLand * 255);
      roughRgba[idx] = rByte;
      roughRgba[idx + 1] = rByte;
      roughRgba[idx + 2] = rByte;
      roughRgba[idx + 3] = 255;

      heightBuf[pIdx] = Math.max(0.0, g.heightNorm) * 48.0 + g.coastalCrag * 0.28 + g.fineRock * 0.22 + (g.micro - 0.5) * 0.08;
      landMask[pIdx] = g.isLand ? 1 : 0;

      // Tight coastal turquoise reefs dropping rapidly into deep sapphire-cobalt open ocean
      const shoalNoise = (g.micro - 0.5) * 0.06;
      const dNorm = clamp01(smoothstep(0.0, 0.30, g.waterDepth + shoalNoise));
      let wRgb = mixRgb(COL_SHELF_TURQUOISE, COL_OCEAN_MID, smoothstep(0.04, 0.38, dNorm));
      wRgb = mixRgb(wRgb, COL_OCEAN_ABYSS, smoothstep(0.32, 0.86, dNorm));

      const shoreGlint = (1.0 - smoothstep(0.0, 0.08, g.waterDepth)) * smoothstep(0.45, 0.80, g.micro);
      wRgb = mixRgb(wRgb, COL_SHORE_FOAM, shoreGlint * 0.36);

      if (g.iceMask > 0.22) {
        const iceTex = mixRgb(COL_GLACIAL_ICE, COL_POLAR_PACK, smoothstep(0.32, 0.86, g.iceMask * 0.72 + g.coastalCrag * 0.35));
        wRgb = mixRgb(wRgb, iceTex, smoothstep(0.22, 0.68, g.iceMask));
      }

      waterRgba[idx] = Math.round(wRgb[0]);
      waterRgba[idx + 1] = Math.round(wRgb[1]);
      waterRgba[idx + 2] = Math.round(wRgb[2]);
      waterRgba[idx + 3] = 255;
    }
  }

  // Pass 2: Central-difference mountain NormalMap + Valley Cavity AO & Alpine Crag Pop
  const strength = 4.6;
  for (let y = 0; y < height; y += 1) {
    const sinLat = Math.max(0.28, Math.sin(((y + 0.5) / height) * Math.PI));
    const yUp = Math.max(0, y - 1);
    const yDn = Math.min(height - 1, y + 1);
    const yUp3 = Math.max(0, y - 3);
    const yDn3 = Math.min(height - 1, y + 3);
    const yUp8 = Math.max(0, y - 8);
    const yDn8 = Math.min(height - 1, y + 8);

    for (let x = 0; x < width; x += 1) {
      const xL = (x - 1 + width) % width;
      const xR = (x + 1) % width;
      const xL3 = (x - 3 + width) % width;
      const xR3 = (x + 3) % width;
      const xL8 = (x - 8 + width) % width;
      const xR8 = (x + 8) % width;

      const pIdx = y * width + x;
      const hC = heightBuf[pIdx];

      const dX = ((heightBuf[y * width + xR] - heightBuf[y * width + xL]) / sinLat) * strength;
      const dY = (heightBuf[yDn * width + x] - heightBuf[yUp * width + x]) * strength;

      let nx = -dX;
      let ny = dY;
      let nz = 1.0;
      const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = pIdx * 4;
      normRgba[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      normRgba[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normRgba[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normRgba[idx + 3] = 255;

      const avgNear =
        (heightBuf[y * width + xL3] + heightBuf[y * width + xR3] + heightBuf[yUp3 * width + x] + heightBuf[yDn3 * width + x]) * 0.25;
      const avgWide =
        (heightBuf[y * width + xL8] + heightBuf[y * width + xR8] + heightBuf[yUp8 * width + x] + heightBuf[yDn8 * width + x]) * 0.25;

      const valleyNear = clamp01((avgNear - hC) * 1.25);
      const valleyWide = clamp01((avgWide - hC) * 0.85);
      const ridgePop = clamp01((hC - avgNear) * 1.05) * 0.12;
      const ao = clamp01(1.0 - valleyNear * 0.20 - valleyWide * 0.24 + ridgePop);

      const slope = clamp01(Math.hypot(dX, dY) * 0.34);
      const rockExpose = smoothstep(0.28, 0.72, slope) * 0.36 * landMask[pIdx];

      const r = diffRgba[idx] * (1 - rockExpose) + COL_SLATE_ROCK[0] * rockExpose;
      const g = diffRgba[idx + 1] * (1 - rockExpose) + COL_SLATE_ROCK[1] * rockExpose;
      const b = diffRgba[idx + 2] * (1 - rockExpose) + COL_SLATE_ROCK[2] * rockExpose;

      diffRgba[idx] = Math.min(255, Math.max(0, Math.round(r * ao)));
      diffRgba[idx + 1] = Math.min(255, Math.max(0, Math.round(g * ao)));
      diffRgba[idx + 2] = Math.min(255, Math.max(0, Math.round(b * ao)));
    }
  }

  return { width, height, diffRgba, roughRgba, normRgba, waterRgba, heightBuf, landMask };
}

/**
 * Generates crisp swirling storm clouds & trade-wind wisps (~22% partial oceanic coverage).
 */
export function buildSoulCloudBuffer(width = 768, height = 384) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const idx = (y * width + x) * 4;
      const { nx, ny, nz } = equirectangularToNormal(u, v);

      const swirlX = (fbm3D(nx * 2.1 + 0.9, ny * 2.7, nz * 2.1 - 0.6, 2, 701) - 0.5) * 0.85;
      const swirlZ = (fbm3D(nx * 2.1 - 0.7, ny * 2.7 + 1.1, nz * 2.1, 2, 739) - 0.5) * 0.85;
      const stormSystems = (fbm3D((nx + swirlX) * 2.1, ny * 2.8, (nz + swirlZ) * 2.1, 3, 787) - 0.5) * 3.1;
      const wisps = fbm3D((nx + swirlX) * 7.6, ny * 9.8, (nz + swirlZ) * 7.6, 3, 829);
      const tendrils = ridgedFbm3D((nx + swirlX) * 4.5, ny * 5.8, (nz + swirlZ) * 4.5, 2, 859);

      const polarBoost = smoothstep(0.42, 0.82, Math.abs(ny)) * 0.18;
      const cloudMask = smoothstep(0.06, 0.74, stormSystems * 0.62 + polarBoost + (wisps - 0.5) * 1.15 + (tendrils - 0.45) * 0.35);

      rgba[idx] = COL_CLOUD_WHITE[0];
      rgba[idx + 1] = COL_CLOUD_WHITE[1];
      rgba[idx + 2] = COL_CLOUD_WHITE[2];
      rgba[idx + 3] = Math.round(cloudMask * 228);
    }
  }
  return { width, height, rgba };
}

function rgbaToTexture(rgba, width, height, isColor) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.putImageData(new ImageData(new Uint8ClampedArray(rgba), width, height), 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

export function generateSoulMaps() {
  const { width, height, diffRgba, roughRgba, normRgba, waterRgba } = buildSoulTextureBuffers(1024, 512);
  const cloud = buildSoulCloudBuffer(640, 320);
  return {
    map: rgbaToTexture(diffRgba, width, height, true),
    roughnessMap: rgbaToTexture(roughRgba, width, height, false),
    normalMap: rgbaToTexture(normRgba, width, height, false),
    waterMap: rgbaToTexture(waterRgba, width, height, true),
    cloudMap: rgbaToTexture(cloud.rgba, cloud.width, cloud.height, true),
  };
}
