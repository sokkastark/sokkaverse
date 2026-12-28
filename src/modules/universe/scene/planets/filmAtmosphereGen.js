import * as THREE from 'three';

import { clamp01, equirectangularToNormal, fbm3D, noise3D, ridgedFbm3D, smoothstep } from './sphericalNoise.js';

// Palette sampled directly from Cinematic Mind emerald storm reference & V1 sprite
const COL_EYE_ABYSS = [3, 20, 18];          // Deep dark teal vortex eye core (#031412)
const COL_DEEP_JADE = [8, 46, 35];          // Deep atmospheric trough (#082E23)
const COL_EMERALD_RICH = [16, 104, 66];     // Rich emerald mid-deck (#106842)
const COL_JADE_LUMINOUS = [28, 152, 94];    // Luminous jade storm body (#1C985E)
const COL_TURQUOISE_SHADE = [26, 126, 114]; // Turquoise-teal atmospheric undertone (#1A7E72)
const COL_LIME_CREST = [136, 228, 70];      // Sunlit chartreuse-lime collar (#88E446)
const COL_MINT_WISPS = [180, 234, 176];     // Soft pale-green cumulus top (#B4EAB0)
const COL_CLOUD_PEAK = [224, 244, 228];     // Velvety cloud-top vapor (#E0F4E4)

function mixRgb(a, b, t) {
  const k = clamp01(t);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

function uvToDir(u, v) {
  const { nx, ny, nz } = equirectangularToNormal(u, v);
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

// Three well-spaced cyclonic storm systems across the hero hemisphere (+Z around u=0.25)
export const HERO_STORMS = [
  { name: 'southWest', dir: uvToDir(0.152, 0.630), radius: 0.29, aspect: 1.44, tiltBias: 0.16, swirl: 1.65, eyeScale: 0.23, strength: 0.96 },
  { name: 'centerMain', dir: uvToDir(0.258, 0.455), radius: 0.36, aspect: 1.54, tiltBias: 0.22, swirl: 1.90, eyeScale: 0.22, strength: 1.06 },
  { name: 'northEast', dir: uvToDir(0.338, 0.288), radius: 0.24, aspect: 1.38, tiltBias: 0.12, swirl: 1.55, eyeScale: 0.24, strength: 0.92 },
];

/**
 * Evaluates turbulent atmospheric storm currents, volumetric cumulus relief,
 * and deeply recessed cyclonic storm funnels across the gas giant.
 */
export function evaluateAtmosphericField(nx, ny, nz, includeMicro = false) {
  const tilt = 0.24;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const rx = nx * cosT - ny * sinT;
  const ry = nx * sinT + ny * cosT;
  const rz = nz;

  let sx = rx;
  let sy = ry;
  let sz = rz;
  let eyeMask = 0.0;
  let eyewallLift = 0.0;
  let stormTerrace = 0.0;

  // Divergence-free local cyclone rotation + stepped inward storm eyewalls
  for (let i = 0; i < HERO_STORMS.length; i += 1) {
    const st = HERO_STORMS[i];
    const cx = st.dir[0] * cosT - st.dir[1] * sinT;
    const cy = st.dir[0] * sinT + st.dir[1] * cosT;
    const cz = st.dir[2];

    const dot = rx * cx + ry * cy + rz * cz;
    if (dot <= 0.55) continue;

    let ux = -cz;
    let uz = cx;
    const uLen = Math.hypot(ux, uz) || 1;
    ux /= uLen;
    uz /= uLen;
    const vx = cy * uz;
    const vy = cz * ux - cx * uz;
    const vz = -cy * ux;

    const dx = rx - cx;
    const dy = ry - cy;
    const dz = rz - cz;
    const rawU = dx * ux + dz * uz;
    const rawV = dx * vx + dy * vy + dz * vz;

    const cL = Math.cos(st.tiltBias);
    const sL = Math.sin(st.tiltBias);
    const localU = rawU * cL + rawV * sL;
    const localV = -rawU * sL + rawV * cL;

    const ellipDist = Math.hypot(localU / st.aspect, localV);
    if (ellipDist < st.radius) {
      const normDist = ellipDist / st.radius;
      const smoothFall = Math.pow(smoothstep(1.0, 0.04, normDist), 1.45);
      const twist = st.swirl * smoothFall;
      const cA = Math.cos(twist);
      const sA = Math.sin(twist);

      const rotU = localU * cA - localV * sA;
      const rotV = localU * sA + localV * cA;
      const dLocU = rotU - localU;
      const dLocV = rotV - localV;
      const dRawU = dLocU * cL - dLocV * sL;
      const dRawV = dLocU * sL + dLocV * cL;

      sx += (ux * dRawU + vx * dRawV) * smoothFall;
      sy += vy * dRawV * smoothFall;
      sz += (uz * dRawU + vz * dRawV) * smoothFall;

      const shapeJitter = (noise3D(rx * 6.5 + i * 3.1, ry * 6.5, rz * 6.5, 41 + i * 11) - 0.5) * 0.14;
      const jDist = clamp01(normDist + shapeJitter);

      const eyeCore = (1.0 - smoothstep(st.eyeScale * 0.38, st.eyeScale * 1.55, jDist)) * st.strength;
      eyeMask = Math.max(eyeMask, eyeCore);

      // Stepped volumetric eyewall clouds sloping down toward the vortex center
      const outerWall = smoothstep(0.96, 0.52, jDist) * smoothstep(st.eyeScale * 0.85, 0.42, jDist);
      const innerShelf = smoothstep(0.58, 0.32, jDist) * smoothstep(st.eyeScale * 0.55, st.eyeScale * 1.35, jDist);
      eyewallLift = Math.max(eyewallLift, outerWall * st.strength);
      stormTerrace = Math.max(stormTerrace, (outerWall * 0.72 + innerShelf * 0.45) * st.strength);
    }
  }

  const eqFactor = 1.0 - smoothstep(0.52, 0.96, Math.abs(ry)) * 0.65;

  // Smooth non-folding fluid domain warp
  const w1x = (fbm3D(sx * 1.35 + 1.1, sy * 1.85 - 0.4, sz * 1.35 + 2.0, 2, 101) - 0.5) * 0.72;
  const w1y = (fbm3D(sx * 1.35 - 2.2, sy * 1.85 + 1.5, sz * 1.35 - 0.7, 2, 131) - 0.5) * 0.44;
  const w1z = (fbm3D(sx * 1.35 + 0.6, sy * 1.85 + 2.4, sz * 1.35 - 1.8, 2, 157) - 0.5) * 0.72;

  const px = sx + w1x;
  const py = sy + w1y;
  const pz = sz + w1z;

  const w2x = (noise3D(sx * 3.2, sy * 3.8 + 1.3, sz * 3.2, 191) - 0.5) * 0.16;
  const w2y = (noise3D(sx * 3.2 - 1.4, sy * 3.8, sz * 3.2 + 0.9, 211) - 0.5) * 0.10;

  const yStretch = 1.0 + 1.45 * eqFactor;
  const macroBank = (fbm3D(px * 1.75 + 0.5, py * (1.75 * yStretch) - 0.6, pz * 1.75 + 1.3, 3, 241) - 0.5) * 3.2;
  const stormFronts = ridgedFbm3D((px + w2x) * 3.0 + 0.9, (py + w2y) * (3.0 * yStretch), pz * 3.0 - 0.5, 3, 283);
  const cumulusEddies = fbm3D((px + w2x) * 5.8 - 0.4, (py + w2y) * (5.8 * (1.0 + 0.8 * eqFactor)) + 0.7, pz * 5.8 + 0.6, 3, 331);

  const fineWisps = includeMicro ? fbm3D((px + w2x) * 13.5, (py + w2y) * 16.5, pz * 13.5, 2, 389) : 0.5;
  const microVapor = includeMicro ? noise3D(px * 32.0, py * 36.0, pz * 32.0, 433) : 0.5;

  const shelfShape = macroBank * 0.46 + (stormFronts - 0.42) * 0.74 * eqFactor + (cumulusEddies - 0.5) * 0.42;
  const altitude = shelfShape + eyewallLift * 0.54 + (fineWisps - 0.5) * 0.16 - eyeMask * 1.32;

  // Sculpted 3D volumetric cloud relief (-0.019*R deep storm funnels .. +0.025*R billowing domes)
  const billowSwell = smoothstep(-0.64, 0.60, shelfShape) * 0.022;
  const ridgeCrestLift = Math.max(0.0, stormFronts - 0.40) * 0.012 * eqFactor;
  const collarDome = stormTerrace * 0.014;
  const eyeFunnelDip = smoothstep(0.08, 0.92, eyeMask) * 0.022;
  const heightNorm = -0.010 + billowSwell + ridgeCrestLift + collarDome - eyeFunnelDip;

  return {
    heightNorm,
    heightUnit: clamp01((heightNorm + 0.022) / 0.050),
    altitude,
    macroBank,
    stormFronts,
    cumulusEddies,
    fineWisps,
    microVapor,
    eyeMask,
    eyewallLift,
    eqFactor,
    polarTeal: smoothstep(0.28, 0.90, Math.abs(ry) + macroBank * 0.14),
  };
}

/**
 * Generates high-contrast BaseColor, moisture-varied Roughness, Volumetric Normal,
 * and Cloud-Density buffers (1280x640) tuned for true 3D atmospheric relief.
 */
export function buildCinematicAtmosphereBuffers(width = 1280, height = 640) {
  const total = width * height;
  const heightBuf = new Float32Array(total);
  const diffRgba = new Uint8ClampedArray(total * 4);
  const roughRgba = new Uint8ClampedArray(total * 4);
  const normRgba = new Uint8ClampedArray(total * 4);
  const cloudRgba = new Uint8ClampedArray(total * 4);

  // Pass 1: Volumetric emerald cloud decks, sunken vortex depth & moisture roughness
  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const pIdx = y * width + x;
      const idx = pIdx * 4;

      const { nx, ny, nz } = equirectangularToNormal(u, v);
      const a = evaluateAtmosphericField(nx, ny, nz, true);

      let rgb = mixRgb(COL_DEEP_JADE, COL_EMERALD_RICH, smoothstep(-0.48, 0.18, a.altitude));
      rgb = mixRgb(rgb, COL_JADE_LUMINOUS, smoothstep(0.05, 0.54, a.altitude * 0.68 + a.cumulusEddies * 0.34));
      rgb = mixRgb(rgb, COL_TURQUOISE_SHADE, a.polarTeal * 0.56 * (1.0 - clamp01(a.altitude)));

      const frontCrest = smoothstep(0.45, 0.90, a.stormFronts) * smoothstep(-0.08, 0.52, a.altitude) * a.eqFactor;
      const limeGlow = clamp01(a.eyewallLift * 0.86 * a.stormFronts + frontCrest * 0.64);
      rgb = mixRgb(rgb, COL_LIME_CREST, smoothstep(0.18, 0.84, limeGlow) * 0.74);

      const peakCloud = smoothstep(0.44, 0.88, a.altitude * 0.62 + a.fineWisps * 0.44) * (1.0 - a.eyeMask);
      rgb = mixRgb(rgb, COL_MINT_WISPS, peakCloud * 0.66);
      rgb = mixRgb(rgb, COL_CLOUD_PEAK, smoothstep(0.48, 0.94, peakCloud) * 0.52);

      const eyeDepth = smoothstep(0.08, 0.88, a.eyeMask);
      rgb = mixRgb(rgb, COL_EYE_ABYSS, eyeDepth * 0.95);

      const vaporGrain = 0.96 + (a.fineWisps - 0.5) * 0.09 + (a.microVapor - 0.5) * 0.05;
      diffRgba[idx] = Math.round(clamp01((rgb[0] * vaporGrain) / 255) * 255);
      diffRgba[idx + 1] = Math.round(clamp01((rgb[1] * vaporGrain) / 255) * 255);
      diffRgba[idx + 2] = Math.round(clamp01((rgb[2] * vaporGrain) / 255) * 255);
      diffRgba[idx + 3] = 255;

      // Distinct material roughness variation: denser moist cloud tops (~0.64) vs diffuse troughs (~0.94)
      const crestSheen = clamp01(peakCloud * 0.65 + limeGlow * 0.35);
      const roughVal = clamp01(0.94 - crestSheen * 0.30 + eyeDepth * 0.06 + (a.microVapor - 0.5) * 0.06);
      const rByte = Math.round(roughVal * 255);
      roughRgba[idx] = rByte;
      roughRgba[idx + 1] = rByte;
      roughRgba[idx + 2] = rByte;
      roughRgba[idx + 3] = 255;

      // Physical cloud relief heightfield feeding crisp normal gradients and dual-scale shadowing
      heightBuf[pIdx] =
        a.heightNorm * 72.0 +
        (a.stormFronts * 0.55 * a.eqFactor + (a.fineWisps - 0.5) * 0.22 + (a.microVapor - 0.5) * 0.06) *
          (0.45 + 0.55 * a.eqFactor);

      const densityMask = smoothstep(0.14, 0.84, a.macroBank * 0.44 + (a.fineWisps - 0.5) * 1.12 + a.eyewallLift * 0.36);
      const cloudTint = mixRgb(COL_MINT_WISPS, COL_CLOUD_PEAK, smoothstep(0.35, 0.88, a.fineWisps));
      cloudRgba[idx] = Math.round(cloudTint[0]);
      cloudRgba[idx + 1] = Math.round(cloudTint[1]);
      cloudRgba[idx + 2] = Math.round(cloudTint[2]);
      cloudRgba[idx + 3] = Math.round(densityMask * (1.0 - eyeDepth * 0.86) * 165);
    }
  }

  // Pass 2: Volumetric NormalMap + Stronger Dual-Scale Cloud-Shelf Cavity AO & Crest Lighting
  const strength = 2.05;
  for (let y = 0; y < height; y += 1) {
    const sinLat = Math.max(0.34, Math.sin(((y + 0.5) / height) * Math.PI));
    const yUp = Math.max(0, y - 1);
    const yDn = Math.min(height - 1, y + 1);
    const yUp4 = Math.max(0, y - 4);
    const yDn4 = Math.min(height - 1, y + 4);
    const yUp11 = Math.max(0, y - 11);
    const yDn11 = Math.min(height - 1, y + 11);

    for (let x = 0; x < width; x += 1) {
      const xL = (x - 1 + width) % width;
      const xR = (x + 1) % width;
      const xL4 = (x - 4 + width) % width;
      const xR4 = (x + 4) % width;
      const xL11 = (x - 11 + width) % width;
      const xR11 = (x + 11) % width;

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
        (heightBuf[y * width + xL4] + heightBuf[y * width + xR4] + heightBuf[yUp4 * width + x] + heightBuf[yDn4 * width + x]) * 0.25;
      const avgWide =
        (heightBuf[y * width + xL11] + heightBuf[y * width + xR11] + heightBuf[yUp11 * width + x] + heightBuf[yDn11 * width + x]) *
        0.25;

      const fineShadow = clamp01((avgNear - hC) * 1.10);
      const deepShadow = clamp01((avgWide - hC) * 0.72);
      const crestPop = clamp01((hC - avgNear) * 0.85) * 0.11;
      const cloudAO = clamp01(1.0 - fineShadow * 0.24 - deepShadow * 0.34 + crestPop);

      diffRgba[idx] = Math.min(255, Math.max(0, Math.round(diffRgba[idx] * cloudAO)));
      diffRgba[idx + 1] = Math.min(255, Math.max(0, Math.round(diffRgba[idx + 1] * cloudAO)));
      diffRgba[idx + 2] = Math.min(255, Math.max(0, Math.round(diffRgba[idx + 2] * cloudAO)));
    }
  }

  return { width, height, diffRgba, roughRgba, normRgba, cloudRgba, heightBuf };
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

export function generateCinematicAtmosphereMaps() {
  const { width, height, diffRgba, roughRgba, normRgba, cloudRgba } = buildCinematicAtmosphereBuffers(1024, 512);
  return {
    map: rgbaToTexture(diffRgba, width, height, true),
    roughnessMap: rgbaToTexture(roughRgba, width, height, false),
    normalMap: rgbaToTexture(normRgba, width, height, false),
    cloudDensityMap: rgbaToTexture(cloudRgba, width, height, true),
  };
}
