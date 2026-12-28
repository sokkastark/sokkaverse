import * as THREE from 'three';

import { clamp01, equirectangularToNormal, fbm3D, noise3D, ridgedFbm3D, smoothstep } from './sphericalNoise.js';

// Geological palette blending public/03.png terracotta/cream/cerulean with reference canyon strata
const COL_CLIFF_BASE = [154, 62, 40];       // Natural sunlit warm terracotta cliff (#9A3E28)
const COL_RUST_DEEP = [136, 52, 34];        // Lower-hemisphere deep rust (#883422)
const COL_TERRACOTTA = [184, 86, 54];       // Rich terracotta continents (#B85636)
const COL_OCHRE_WARM = [212, 134, 88];      // Warm ochre-sandstone slope (#D48658)
const COL_SAND_TAN = [220, 182, 140];       // Weathered sandstone bench (#DCB68C)
const COL_PLATEAU_CREAM = [234, 212, 182];  // Elevated warm cream plateau (#EAD4B6)
const COL_IVORY_TOP = [242, 229, 208];      // Sunlit warm ivory tabletop cap (#F2E5D0)

const COL_WATER_DEEP = [10, 62, 118];       // Deep cerulean trench (#0A3E76)
const COL_WATER_MID = [20, 120, 184];       // Rich cerulean channel (#1478B8)
const COL_WATER_SHALLOW = [36, 174, 200];   // Soft turquoise shallows (#24AEC8)
const COL_FOAM = [184, 232, 244];           // Delicate water-edge highlight

function mixRgb(a, b, t) {
  const k = clamp01(t);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

function signedFbm(x, y, z, octaves, seed) {
  const raw = (fbm3D(x, y, z, octaves, seed) - 0.5) * 3.4;
  return raw < -1 ? -1 : raw > 1 ? 1 : raw;
}

function softTerrace(val, steps) {
  const scaled = clamp01(val) * steps;
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  return (idx + smoothstep(0.15, 0.85, frac)) / steps;
}

/**
 * Evaluates seamless 3D geological elevation, ~65-70% sculpted terracotta/cream
 * tabletop mesas, and organic meandering canyon rivers & basins (~30-35% water).
 */
export function evaluateDesignGeology(nx, ny, nz, includeMicro = false) {
  // Multi-scale domain warping shapes jagged peninsulas & sweeping river bends
  const w1x = signedFbm(nx * 1.55 + 1.3, ny * 1.55 - 0.7, nz * 1.55 + 2.1, 2, 41) * 0.58;
  const w1y = signedFbm(nx * 1.55 - 2.4, ny * 1.55 + 1.8, nz * 1.55 - 0.6, 2, 73) * 0.58;
  const w1z = signedFbm(nx * 1.55 + 0.5, ny * 1.55 + 2.9, nz * 1.55 - 1.9, 2, 97) * 0.58;

  const px = nx + w1x;
  const py = ny + w1y;
  const pz = nz + w1z;

  // Fine shoreline & canyon-wall serration
  const w2x = (noise3D(nx * 5.2, ny * 5.2 + 1.2, nz * 5.2 - 0.9, 131) - 0.5) * 0.22;
  const w2y = (noise3D(nx * 5.2 - 1.6, ny * 5.2, nz * 5.2 + 1.7, 157) - 0.5) * 0.22;

  // Broad interconnected continents + bays balanced around 67% land / 33% water
  const macro = signedFbm(px * 1.65 + 0.7, py * 1.65 - 0.4, pz * 1.65 + 1.5, 3, 193);
  const medium = signedFbm((nx + w2x) * 3.4, (ny + w2y) * 3.4, nz * 3.4 + 0.8, 3, 229);
  const crag = ridgedFbm3D((nx + w2x * 0.5) * 5.6 + 0.4, (ny + w2y * 0.5) * 5.6 - 1.1, nz * 5.6 + 0.7, 3, 263);

  // Single sweeping width-modulated canyon strait connecting basins without closed-wire loops
  const riftSignal = signedFbm(px * 1.18 + w2x * 0.6, py * 1.18 + w2y * 0.6, pz * 1.18 + 2.3, 3, 311);
  const riftMod = signedFbm(nx * 1.75 - 1.1, ny * 1.75 + 0.4, nz * 1.75 + 2.7, 2, 349);
  const halfW = Math.max(0.0, 0.145 + riftMod * 0.15);
  const mainRift = halfW > 0.01 ? 1.0 - smoothstep(halfW * 0.32, halfW, Math.abs(riftSignal)) : 0.0;

  // Natural ridged canyon erosion along coastal lowlands (dendritic gorges, no closed rings)
  const ridgeValleys = 1.0 - ridgedFbm3D((px + w2x) * 2.8, (py + w2y) * 2.8, pz * 2.8 - 0.6, 2, 389);
  const canyonErosion = smoothstep(0.56, 0.86, ridgeValleys) * smoothstep(0.55, -0.35, macro);

  const baseElevation = macro * 0.58 + 0.27 + medium * 0.19 + (crag - 0.45) * 0.10;
  const netElevation = baseElevation - mainRift * 0.52 - canyonErosion * 0.24;

  const isWater = netElevation < 0.0;
  const waterDepth = isWater ? clamp01(-netElevation / 0.44) : 0.0;

  // Stepped mesa benches & weathered tabletop caps (~0.044*R peak for clean silhouette & rim glow)
  const landNorm = isWater ? 0.0 : clamp01(netElevation / 0.86);
  const latBias = smoothstep(-0.36, 0.72, ny + macro * 0.16);
  const stepped = softTerrace(landNorm * 0.84 + latBias * 0.16, 4);
  const blendedRelief = landNorm * 0.48 + stepped * 0.52;

  const mesaTier = smoothstep(0.22, 0.38, blendedRelief);
  const highPlateau = smoothstep(0.56, 0.72, blendedRelief + latBias * 0.16);

  const micro = includeMicro ? fbm3D(nx * 26.0, ny * 26.0, nz * 26.0, 2, 421) : 0.5;
  const fineGrit = includeMicro ? noise3D(nx * 62.0, ny * 62.0, nz * 62.0, 443) : 0.5;
  const fissures = includeMicro ? ridgedFbm3D(nx * 13.0, ny * 13.0 - 0.7, nz * 13.0 + 0.9, 2, 467) : 0.4;

  let heightNorm;
  if (isWater) {
    heightNorm = -0.015 * smoothstep(0.0, 0.85, waterDepth);
  } else {
    const cliffRise = smoothstep(0.0, 0.09, netElevation) * 0.010;
    const mesaCapFlat = mesaTier * 0.012 + highPlateau * 0.011;
    const ridgeBump = Math.max(0, crag - 0.36) * 0.008 * (1.0 - highPlateau * 0.6);
    heightNorm = cliffRise + blendedRelief * 0.010 + mesaCapFlat + ridgeBump + (micro - 0.5) * 0.0012;
  }

  return {
    heightNorm,
    netElevation,
    isWater,
    waterDepth,
    landNorm,
    mesaTier,
    highPlateau,
    crag,
    micro,
    fineGrit,
    fissures,
    northBias: latBias,
    southBias: smoothstep(0.18, -0.72, ny - macro * 0.14),
  };
}

/**
 * Generates raw RGBA & Float buffers for Design Studio textures (1024x512 balanced quality/speed).
 */
export function buildDesignTextureBuffers(width = 1024, height = 512) {
  const total = width * height;
  const heightBuf = new Float32Array(total);
  const waterMask = new Uint8Array(total);

  const diffRgba = new Uint8ClampedArray(total * 4);
  const roughRgba = new Uint8ClampedArray(total * 4);
  const waterRgba = new Uint8ClampedArray(total * 4);
  const normRgba = new Uint8ClampedArray(total * 4);

  // Pass 1: Planetary geology, sedimentary sandstone grit, strata & bathymetry
  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const pIdx = y * width + x;
      const idx = pIdx * 4;

      const { nx, ny, nz } = equirectangularToNormal(u, v);
      const g = evaluateDesignGeology(nx, ny, nz, true);

      const strata = Math.sin(g.heightNorm * 320.0 + g.crag * 3.5 + g.micro * 1.6) * 0.5 + 0.5;
      const dustMottle = noise3D(nx * 7.2 + 0.6, ny * 7.2 - 1.1, nz * 7.2 + 0.4, 521);

      // Terracotta & lower-hemisphere deep rust continents with natural mineral dust variation
      let rgb = mixRgb(COL_TERRACOTTA, COL_RUST_DEEP, g.southBias * 0.74);
      rgb = mixRgb(rgb, COL_OCHRE_WARM, smoothstep(0.28, 0.78, g.crag) * (1.0 - g.southBias * 0.38) * 0.54);
      rgb = mixRgb(rgb, COL_SAND_TAN, smoothstep(0.45, 0.88, dustMottle) * 0.22);

      // Upper sandstone benches & cream/ivory plateau caps
      const upperPlateau = clamp01(g.highPlateau * 0.86 + g.mesaTier * 0.30) * (0.14 + g.northBias * 0.86);
      rgb = mixRgb(rgb, COL_SAND_TAN, smoothstep(0.24, 0.56, upperPlateau + g.mesaTier * 0.14 * g.northBias));
      rgb = mixRgb(rgb, COL_PLATEAU_CREAM, smoothstep(0.42, 0.74, upperPlateau));
      rgb = mixRgb(rgb, COL_IVORY_TOP, smoothstep(0.68, 0.94, g.highPlateau * g.northBias));

      // Gentle weathered shoreline & subtle rock grain without harsh contrast
      const wetEdge = g.isWater ? 0.35 : 1.0 - smoothstep(0.0, 0.030, g.netElevation);
      rgb = mixRgb(rgb, COL_CLIFF_BASE, wetEdge * 0.15);

      const creviceTint = smoothstep(0.76, 0.96, g.fissures) * 0.09;
      const rockGrain = 0.94 + (g.micro - 0.5) * 0.13 + (g.fineGrit - 0.5) * 0.07 - creviceTint;
      diffRgba[idx] = Math.round(clamp01((rgb[0] * rockGrain) / 255) * 255);
      diffRgba[idx + 1] = Math.round(clamp01((rgb[1] * rockGrain) / 255) * 255);
      diffRgba[idx + 2] = Math.round(clamp01((rgb[2] * rockGrain) / 255) * 255);
      diffRgba[idx + 3] = 255;

      const roughByte = Math.round(clamp01(0.90 - g.crag * 0.10 + (g.fineGrit - 0.5) * 0.08) * 255);
      roughRgba[idx] = roughByte;
      roughRgba[idx + 1] = roughByte;
      roughRgba[idx + 2] = roughByte;
      roughRgba[idx + 3] = 255;

      heightBuf[pIdx] =
        Math.max(0.0, g.heightNorm) * 22.0 +
        strata * 0.025 +
        (1.0 - g.fissures) * 0.065 +
        (g.crag - 0.5) * 0.10 +
        (g.micro - 0.5) * 0.055 +
        (g.fineGrit - 0.5) * 0.032;
      waterMask[pIdx] = g.isWater ? 1 : 0;

      // Turquoise shallows -> rich cerulean canyon rivers & lakes
      const shoalNoise = (g.micro - 0.5) * 0.11;
      const dNorm = clamp01(smoothstep(0.0, 0.72, g.waterDepth + shoalNoise));
      let wRgb = mixRgb(COL_WATER_SHALLOW, COL_WATER_MID, smoothstep(0.06, 0.44, dNorm));
      wRgb = mixRgb(wRgb, COL_WATER_DEEP, smoothstep(0.44, 0.96, dNorm));
      const coastalGlint = (1.0 - smoothstep(0.0, 0.14, g.waterDepth)) * smoothstep(0.48, 0.82, g.micro);
      wRgb = mixRgb(wRgb, COL_FOAM, coastalGlint * 0.26);

      waterRgba[idx] = Math.round(wRgb[0]);
      waterRgba[idx + 1] = Math.round(wRgb[1]);
      waterRgba[idx + 2] = Math.round(wRgb[2]);
      waterRgba[idx + 3] = 255;
    }
  }

  // Pass 2: Balanced NormalMap + Soft Canyon Cliff Depth + Natural Valley AO
  const strength = 3.1;
  for (let y = 0; y < height; y += 1) {
    const sinLat = Math.max(0.28, Math.sin(((y + 0.5) / height) * Math.PI));
    const yUp = Math.max(0, y - 1);
    const yDn = Math.min(height - 1, y + 1);
    const yUp2 = Math.max(0, y - 3);
    const yDn2 = Math.min(height - 1, y + 3);
    const yUp5 = Math.max(0, y - 8);
    const yDn5 = Math.min(height - 1, y + 8);

    for (let x = 0; x < width; x += 1) {
      const xL = (x - 1 + width) % width;
      const xR = (x + 1) % width;
      const xL2 = (x - 3 + width) % width;
      const xR2 = (x + 3) % width;
      const xL5 = (x - 8 + width) % width;
      const xR5 = (x + 8) % width;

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

      // Soft sandstone strata on sloped canyon walls (smooth gradient, never harsh edge lines)
      const slope = clamp01(Math.hypot(dX, dY) * 0.42);
      const cliffMask = smoothstep(0.28, 0.78, slope);

      const avgNear =
        (heightBuf[y * width + xL2] + heightBuf[y * width + xR2] + heightBuf[yUp2 * width + x] + heightBuf[yDn2 * width + x]) * 0.25;
      const avgWide =
        (heightBuf[y * width + xL5] + heightBuf[y * width + xR5] + heightBuf[yUp5 * width + x] + heightBuf[yDn5 * width + x]) * 0.25;

      const cavityNear = clamp01((avgNear - hC) * 1.15);
      const cavityWide = clamp01((avgWide - hC) * 0.80);
      const ridgeCrest = clamp01((hC - avgNear) * 0.9) * 0.08;
      const ao = clamp01(1.0 - cavityNear * 0.11 - cavityWide * 0.16 + ridgeCrest);

      const strataBand = Math.sin(hC * 11.5) * 0.5 + 0.5;
      const cliffTint = mixRgb(COL_CLIFF_BASE, COL_OCHRE_WARM, strataBand * 0.65 + 0.22);

      const r = diffRgba[idx] * (1.0 - cliffMask * 0.28) + cliffTint[0] * (cliffMask * 0.28);
      const g = diffRgba[idx + 1] * (1.0 - cliffMask * 0.28) + cliffTint[1] * (cliffMask * 0.28);
      const b = diffRgba[idx + 2] * (1.0 - cliffMask * 0.28) + cliffTint[2] * (cliffMask * 0.28);

      diffRgba[idx] = Math.min(255, Math.max(0, Math.round(r * ao)));
      diffRgba[idx + 1] = Math.min(255, Math.max(0, Math.round(g * ao)));
      diffRgba[idx + 2] = Math.min(255, Math.max(0, Math.round(b * ao)));
    }
  }

  return { width, height, diffRgba, roughRgba, normRgba, waterRgba, heightBuf, waterMask };
}

function rgbaToTexture(rgba, width, height, isColor) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const img = new ImageData(new Uint8ClampedArray(rgba), width, height);
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

export function generateDesignMaps() {
  const { width, height, diffRgba, roughRgba, normRgba, waterRgba } = buildDesignTextureBuffers(1024, 512);
  return {
    map: rgbaToTexture(diffRgba, width, height, true),
    roughnessMap: rgbaToTexture(roughRgba, width, height, false),
    normalMap: rgbaToTexture(normRgba, width, height, false),
    waterMap: rgbaToTexture(waterRgba, width, height, true),
  };
}

export function buildCloudBuffer(width = 640, height = 320) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const idx = (y * width + x) * 4;
      const { nx, ny, nz } = equirectangularToNormal(u, v);

      const swirl = signedFbm(nx * 2.1, ny * 2.6, nz * 2.1, 2, 887) * 0.42;
      const cluster = signedFbm(nx * 2.0 + swirl, ny * 3.2 - 0.5, nz * 2.0 - swirl, 3, 911);
      const wisp = fbm3D(nx * 7.5 + swirl * 1.4, ny * 9.0, nz * 7.5 + 1.2, 3, 977);
      const puffs = smoothstep(0.16, 0.78, cluster + (wisp - 0.5) * 0.92);

      rgba[idx] = 248;
      rgba[idx + 1] = 250;
      rgba[idx + 2] = 254;
      rgba[idx + 3] = Math.round(puffs * 155);
    }
  }
  return { width, height, rgba };
}

export function generateLightCloudTexture() {
  const { width, height, rgba } = buildCloudBuffer(640, 320);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.putImageData(new ImageData(rgba, width, height), 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}
