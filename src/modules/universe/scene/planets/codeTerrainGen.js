import * as THREE from 'three';

import { clamp01, equirectangularToNormal, fbm3D, noise3D, ridgedFbm3D, smoothstep } from './sphericalNoise.js';

// Palette uniting media_1798025742159_c4c3ad65.jpg & public/02.png
const COL_ABYSS_INDIGO = [7, 14, 38];         // Deep midnight-indigo canyon floor (#070E26)
const COL_MIDNIGHT_BLUE = [16, 32, 78];       // Dark basalt indigo slope (#10204E)
const COL_COBALT_ROCK = [32, 62, 128];        // Exposed midnight-cobalt crag (#203E80)
const COL_FROSTED_BLUE = [114, 174, 224];     // Frost-dusted indigo ridge highlight (#72AEE0)

const COL_TRENCH_TEAL = [22, 102, 108];       // Deep glacial crevasse teal (#16666C)
const COL_TURQUOISE_ICE = [44, 158, 152];     // Pale turquoise glacier ice (#2C9E98)
const COL_SEAFOAM_MINT = [96, 212, 186];      // Signature seafoam-mint ice shelf (#60D4BA)
const COL_PALE_MINT_PLATEAU = [166, 238, 224]; // Pale icy-mint plateau snow (#A6EEE0)
const COL_GLACIAL_CREST = [232, 250, 247];    // Crisp alpine frost peak (#E8FAF7)

const COL_MIST_WHITE = [238, 248, 254];       // Soft icy polar mist & clouds (#EEF8FE)

function mixRgb(a, b, t) {
  const k = clamp01(t);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

/**
 * Evaluates seamless 3D glacial plateaus, jagged mountain cordilleras, deep trenches,
 * and organic tectonic balance between seafoam-mint glaciers and midnight-indigo rock.
 */
export function evaluateCodeGeology(nx, ny, nz, includeMicro = false) {
  // Smooth non-folding 3D fluid domain warp shapes jagged mountain belts and crooked glacial valleys
  const w1x = (fbm3D(nx * 1.42 + 0.9, ny * 1.42 - 1.1, nz * 1.42 + 1.8, 2, 61) - 0.5) * 0.62;
  const w1y = (fbm3D(nx * 1.42 - 1.6, ny * 1.42 + 1.3, nz * 1.42 - 0.7, 2, 97) - 0.5) * 0.58;
  const w1z = (fbm3D(nx * 1.42 + 0.5, ny * 1.42 + 2.1, nz * 1.42 - 1.5, 2, 127) - 0.5) * 0.62;

  const px = nx + w1x;
  const py = ny + w1y;
  const pz = nz + w1z;

  const w2x = (noise3D(nx * 4.4, ny * 4.4 + 0.8, nz * 4.4 - 1.2, 163) - 0.5) * 0.16;
  const w2y = (noise3D(nx * 4.4 - 1.4, ny * 4.4, nz * 4.4 + 1.6, 199) - 0.5) * 0.16;

  // Primary jagged mountain cordilleras + secondary interlocking glacier ridges
  const macroPlate = (fbm3D(px * 1.55 + 0.4, py * 1.55 - 0.5, pz * 1.55 + 1.2, 4, 233) - 0.5) * 3.0;
  const ridgePrimary = ridgedFbm3D((px + w2x * 0.6) * 2.85 + 0.3, (py + w2y * 0.6) * 2.85 - 0.6, pz * 2.85 + 0.9, 4, 271);
  const ridgeSpurs = ridgedFbm3D((px - w2y * 0.5) * 6.2 - 0.7, (py + w2x * 0.5) * 6.2 + 0.4, pz * 6.2 - 0.3, 3, 313);
  const crevasseField = ridgedFbm3D(nx * 9.5 + 0.5, ny * 9.5 - 0.8, nz * 9.5 + 0.2, 3, 359);

  const fineErosion = includeMicro ? ridgedFbm3D(nx * 17.0 - 0.4, ny * 17.0 + 0.7, nz * 17.0, 2, 401) : 0.45;
  const microFrost = includeMicro ? fbm3D(nx * 26.0, ny * 26.0, nz * 26.0, 2, 443) : 0.5;

  // Sweeping diagonal glacial divide anchored across NE->SW on hero +Z hemisphere, plus organic pockets everywhere
  // Around +Z (nx~0, nz>0): upper-right is +nx, +ny -> positive axisBias
  const axisGrad = (nx * 0.62 + ny * 0.68 + nz * 0.16) * 0.55;
  const domainFrost = (fbm3D(px * 1.38 - 0.6, py * 1.38 + 0.7, pz * 1.38 + 0.3, 3, 487) - 0.5) * 2.2;
  const ridgeDam = (ridgePrimary - 0.42) * 0.32;
  const glacierPotential = axisGrad + domainFrost * 0.46 + macroPlate * 0.24 + ridgeDam;

  // Smooth yet crisp geological transition between seafoam-mint ice sheets (1.0) & midnight-indigo basalt (0.0)
  const iceFactor = smoothstep(-0.14, 0.24, glacierPotential);

  // Elevated frozen plateaus in glacial zone + deep crevasse trenches + knife-edged cordilleras
  const glacialPlateau = smoothstep(0.08, 0.58, macroPlate * 0.5 + 0.35) * iceFactor;
  const deepTrench = smoothstep(0.58, 0.90, 1.0 - macroPlate * 0.45 - ridgePrimary * 0.65);
  const mountainMass = Math.pow(smoothstep(0.32, 0.90, ridgePrimary * 0.80 + ridgeSpurs * 0.22), 1.38);

  const frostCaps = smoothstep(0.46, 0.80, mountainMass * 0.86 + (crevasseField - 0.42) * 0.24);
  const valleyIceMask = smoothstep(0.45, 0.78, deepTrench);

  // Smooth glacial valley basins with crisp protruding mountain spines (-0.012*R .. +0.041*R)
  const smoothGlacierFlatten = 1.0 - iceFactor * 0.22 * (1.0 - mountainMass);
  const heightNorm =
    -0.012 * deepTrench +
    glacialPlateau * 0.013 +
    mountainMass * 0.032 * smoothGlacierFlatten +
    (crevasseField - 0.45) * 0.0022;

  return {
    heightNorm,
    heightUnit: clamp01((heightNorm + 0.016) / 0.072),
    iceFactor,
    glacialPlateau,
    mountainMass,
    deepTrench,
    valleyIceMask,
    frostCaps,
    crevasseField,
    fineErosion,
    microFrost,
  };
}

/**
 * Generates high-resolution BaseColor, Roughness, Normal, and Polar Mist/Cloud buffers (1280x640).
 */
export function buildCodeTextureBuffers(width = 1280, height = 640) {
  const total = width * height;
  const heightBuf = new Float32Array(total);
  const iceMaskBuf = new Float32Array(total);

  const diffRgba = new Uint8ClampedArray(total * 4);
  const roughRgba = new Uint8ClampedArray(total * 4);
  const normRgba = new Uint8ClampedArray(total * 4);

  // Pass 1: Glacial seafoam-mint ice sheets, midnight-indigo mountain rock & frost ridges
  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const pIdx = y * width + x;
      const idx = pIdx * 4;

      const { nx, ny, nz } = equirectangularToNormal(u, v);
      const g = evaluateCodeGeology(nx, ny, nz, true);

      // Midnight-indigo rocky terrain: abyssal navy valleys -> cobalt basalt -> ice-blue frosted crests
      let darkRgb = mixRgb(COL_ABYSS_INDIGO, COL_MIDNIGHT_BLUE, smoothstep(0.08, 0.48, g.mountainMass + (1 - g.deepTrench) * 0.25));
      darkRgb = mixRgb(darkRgb, COL_COBALT_ROCK, smoothstep(0.32, 0.72, g.mountainMass));
      darkRgb = mixRgb(darkRgb, COL_FROSTED_BLUE, smoothstep(0.45, 0.82, g.frostCaps) * 0.75);
      darkRgb = mixRgb(darkRgb, COL_GLACIAL_CREST, smoothstep(0.70, 0.96, g.frostCaps) * 0.82);

      // Seafoam-mint glacial terrain: deep turquoise crevasses -> mint glacier sheets -> bright white frost peaks
      let iceRgb = mixRgb(COL_TRENCH_TEAL, COL_TURQUOISE_ICE, smoothstep(0.06, 0.42, g.heightUnit));
      iceRgb = mixRgb(iceRgb, COL_SEAFOAM_MINT, smoothstep(0.20, 0.62, g.glacialPlateau * 0.65 + g.heightUnit * 0.45));
      iceRgb = mixRgb(iceRgb, COL_PALE_MINT_PLATEAU, smoothstep(0.42, 0.78, g.glacialPlateau * 0.75 + g.mountainMass * 0.35));
      iceRgb = mixRgb(iceRgb, COL_GLACIAL_CREST, smoothstep(0.48, 0.86, g.frostCaps + g.glacialPlateau * 0.28));

      // Blend organically along the rugged tectonic glacier divide
      let rgb = mixRgb(darkRgb, iceRgb, g.iceFactor);

      // Subtle icy glint inside dark-region valley trenches
      if (g.iceFactor < 0.35 && g.valleyIceMask > 0.2) {
        rgb = mixRgb(rgb, COL_COBALT_ROCK, g.valleyIceMask * 0.35);
      }

      const rockDetail = 0.93 + (g.microFrost - 0.5) * 0.11 + (g.fineErosion - 0.48) * 0.10;
      diffRgba[idx] = Math.round(clamp01((rgb[0] * rockDetail) / 255) * 255);
      diffRgba[idx + 1] = Math.round(clamp01((rgb[1] * rockDetail) / 255) * 255);
      diffRgba[idx + 2] = Math.round(clamp01((rgb[2] * rockDetail) / 255) * 255);
      diffRgba[idx + 3] = 255;

      // Distinct material roughness: translucent packed glacier ice (0.34) vs frozen basalt rock (0.86) vs snow (0.58)
      const rockRough = 0.86 - g.frostCaps * 0.28;
      const iceRough = 0.34 + g.frostCaps * 0.22 + (1.0 - g.glacialPlateau) * 0.12;
      const finalRough = clamp01(rockRough * (1.0 - g.iceFactor) + iceRough * g.iceFactor + (g.microFrost - 0.5) * 0.07);
      const rByte = Math.round(finalRough * 255);
      roughRgba[idx] = rByte;
      roughRgba[idx + 1] = rByte;
      roughRgba[idx + 2] = rByte;
      roughRgba[idx + 3] = 255;

      heightBuf[pIdx] = g.heightNorm * 44.0 + g.crevasseField * 0.16 + g.fineErosion * 0.12 + (g.microFrost - 0.5) * 0.05;
      iceMaskBuf[pIdx] = g.iceFactor;
    }
  }

  // Pass 2: Crisp tectonic NormalMap + Dual-Scale Crevasse/Valley Cavity AO & Frost Rim Pop
  const strength = 3.4;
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
      const ridgePop = clamp01((hC - avgNear) * 1.05) * 0.14;
      const ao = clamp01(1.0 - valleyNear * 0.22 - valleyWide * 0.26 + ridgePop);

      // Steep rocky cliff faces in the glacial sector expose cool deep turquoise-teal ice walls
      const slope = clamp01(Math.hypot(dX, dY) * 0.34);
      const iceWallExpose = smoothstep(0.28, 0.72, slope) * 0.32 * iceMaskBuf[pIdx];

      const r = diffRgba[idx] * (1 - iceWallExpose) + COL_TRENCH_TEAL[0] * iceWallExpose;
      const g = diffRgba[idx + 1] * (1 - iceWallExpose) + COL_TRENCH_TEAL[1] * iceWallExpose;
      const b = diffRgba[idx + 2] * (1 - iceWallExpose) + COL_TRENCH_TEAL[2] * iceWallExpose;

      diffRgba[idx] = Math.min(255, Math.max(0, Math.round(r * ao)));
      diffRgba[idx + 1] = Math.min(255, Math.max(0, Math.round(g * ao)));
      diffRgba[idx + 2] = Math.min(255, Math.max(0, Math.round(b * ao)));
    }
  }

  return { width, height, diffRgba, roughRgba, normRgba, heightBuf };
}

/**
 * Generates wispy polar clouds and delicate localized valley mist (~18% subtle coverage).
 */
export function buildCodeCloudBuffer(width = 768, height = 384) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const idx = (y * width + x) * 4;
      const { nx, ny, nz } = equirectangularToNormal(u, v);

      const swirlX = (fbm3D(nx * 2.1 + 0.7, ny * 2.8, nz * 2.1 - 0.5, 2, 751) - 0.5) * 0.78;
      const swirlZ = (fbm3D(nx * 2.1 - 0.6, ny * 2.8 + 1.0, nz * 2.1, 2, 797) - 0.5) * 0.78;
      const mistBank = (fbm3D((nx + swirlX) * 2.0, ny * 2.7, (nz + swirlZ) * 2.0, 3, 839) - 0.5) * 3.0;
      const wisps = fbm3D((nx + swirlX) * 7.8, ny * 9.5, (nz + swirlZ) * 7.8, 3, 881);

      const polarMistBias = smoothstep(0.38, 0.86, Math.abs(ny)) * 0.22;
      const mask = smoothstep(0.16, 0.78, mistBank * 0.62 + polarMistBias + (wisps - 0.5) * 1.15);

      rgba[idx] = COL_MIST_WHITE[0];
      rgba[idx + 1] = COL_MIST_WHITE[1];
      rgba[idx + 2] = COL_MIST_WHITE[2];
      rgba[idx + 3] = Math.round(mask * 190);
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

export function generateCodeMaps() {
  const { width, height, diffRgba, roughRgba, normRgba } = buildCodeTextureBuffers(1024, 512);
  const cloud = buildCodeCloudBuffer(640, 320);
  return {
    map: rgbaToTexture(diffRgba, width, height, true),
    roughnessMap: rgbaToTexture(roughRgba, width, height, false),
    normalMap: rgbaToTexture(normRgba, width, height, false),
    cloudMap: rgbaToTexture(cloud.rgba, cloud.width, cloud.height, true),
  };
}
