import * as THREE from 'three';

import { clamp01, equirectangularToNormal, fbm3D, noise3D, ridgedFbm3D, smoothstep } from './sphericalNoise.js';

// Palette sampled from media_1798027160255_37e10aa2.jpg and public/04.png
const COL_VOLCANIC_VIOLET = [22, 10, 44];     // Dark volcanic shadow rock (#160A2C)
const COL_DEEP_AMETHYST = [66, 26, 114];      // Deep amethyst cliff base (#421A72)
const COL_RICH_VIOLET = [116, 52, 178];       // Rich crystalline violet (#7434B2)
const COL_LAVENDER_CREST = [194, 128, 244];   // Illuminated lavender peak edge (#C280F4)
const COL_CRYSTAL_SPARK = [238, 206, 255];    // Bright amethyst crystal facet (#EECEFF)

const COL_EMERALD_DEEP = [14, 72, 46];        // Deep emerald canyon basin (#0E482E)
const COL_EMERALD_LUSH = [28, 134, 76];       // Luminous emerald mineral basin (#1C864C)
const COL_MINT_MOSS = [62, 186, 128];         // Cyan-tinted emerald shoreline (#3EBA80)

const COL_COBALT_DEEP = [10, 42, 104];        // Deep cobalt basin lake (#0A2A68)
const COL_COBALT_MID = [20, 96, 178];         // Rich sapphire lake water (#1460B2)
const COL_CYAN_GLOW = [32, 204, 224];         // Mineral-rich turquoise channel (#20CCE0)
const COL_CYAN_CORE = [124, 240, 248];        // Delicate luminous channel center (#7CF0F8)

const COL_CLOUD_LAVENDER = [236, 232, 252];   // Soft lavender-white atmospheric cloud (#ECE8FC)

function mixRgb(a, b, t) {
  const k = clamp01(t);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

/**
 * Evaluates seamless 3D geological relief, amethyst crystalline cordilleras,
 * emerald mineral rift valleys, cobalt caldera lakes, and branching glowing cyan channels.
 */
export function evaluateLabGeology(nx, ny, nz, includeMicro = false) {
  // Smooth non-folding 3D fluid domain warp shapes meandering rift canyons & rugged massifs
  const w1x = (fbm3D(nx * 1.44 + 0.7, ny * 1.44 - 1.0, nz * 1.44 + 1.6, 2, 71) - 0.5) * 0.62;
  const w1y = (fbm3D(nx * 1.44 - 1.5, ny * 1.44 + 1.2, nz * 1.44 - 0.6, 2, 103) - 0.5) * 0.58;
  const w1z = (fbm3D(nx * 1.44 + 0.4, ny * 1.44 + 2.0, nz * 1.44 - 1.4, 2, 139) - 0.5) * 0.62;

  const px = nx + w1x;
  const py = ny + w1y;
  const pz = nz + w1z;

  const w2x = (noise3D(nx * 4.2, ny * 4.2 + 0.7, nz * 4.2 - 1.1, 179) - 0.5) * 0.14;
  const w2y = (noise3D(nx * 4.2 - 1.2, ny * 4.2, nz * 4.2 + 1.5, 223) - 0.5) * 0.14;

  // Tilt rift axis so primary emerald canyon meanders from lower-left to upper-right on +Z hero view
  const riftAxis = px * 0.86 - py * 0.42 + w2x * 0.55;
  const riftCrossWarp = (fbm3D(px * 1.85 + 0.6, py * 1.85 - 0.4, pz * 1.85 + 1.1, 3, 257) - 0.5) * 0.88;
  const riftDist = Math.abs(riftAxis + riftCrossWarp * 0.42);

  // Main diagonal emerald rift + secondary opposite-hemisphere basin valleys
  const secondaryBasins = (fbm3D(px * 1.65 - 1.3, py * 1.65 + 0.8, pz * 1.65 - 0.7, 3, 293) - 0.5) * 2.8;
  const primaryRiftFactor = (1.0 - smoothstep(0.14, 0.48, riftDist)) * smoothstep(-0.35, 0.85, nz + 0.55);
  const secondaryValleyFactor = smoothstep(0.28, 0.72, secondaryBasins) * (1.0 - smoothstep(0.2, 0.9, nz));
  const basinMask = clamp01(Math.max(primaryRiftFactor, secondaryValleyFactor * 0.92));

  // Crystalline amethyst mountain ranges + eroded volcanic ravines
  const macroPlate = (fbm3D(px * 1.58 + 0.3, py * 1.58 - 0.5, pz * 1.58 + 1.3, 4, 331) - 0.5) * 2.9;
  const crystalRidges = ridgedFbm3D((px + w2x * 0.6) * 3.1 + 0.4, (py + w2y * 0.6) * 3.1 - 0.7, pz * 3.1 + 0.8, 4, 367);
  const spurRidges = ridgedFbm3D((px - w2y * 0.5) * 6.4 - 0.5, (py + w2x * 0.5) * 6.4 + 0.5, pz * 6.4, 3, 409);
  const microCrags = includeMicro ? ridgedFbm3D(nx * 14.5 + 0.3, ny * 14.5 - 0.6, nz * 14.5, 2, 449) : 0.45;
  const microGrain = includeMicro ? fbm3D(nx * 26.0, ny * 26.0, nz * 26.0, 2, 491) : 0.5;

  // Isolated cobalt caldera lakes settled ONLY in deepest depressed pockets inside the emerald valley
  const lakeNoise = (fbm3D((px + w2x) * 3.1 - 0.8, (py + w2y) * 3.1 + 1.1, pz * 3.1, 3, 523) - 0.5) * 2.9;
  const lakeBasin = smoothstep(0.46, 0.78, lakeNoise) * smoothstep(0.42, 0.82, basinMask);

  // One sinuous primary cyan river down the rift valley + delicate short canyon tributaries (no lake-interior loops)
  const chanWarp = (fbm3D(nx * 2.9 + 1.1, ny * 2.9 - 0.9, nz * 2.9, 2, 563) - 0.5) * 0.36;
  const mainChannelAxis = Math.abs(riftAxis + riftCrossWarp * 0.42 + chanWarp * 0.25);
  const tribNoise = Math.abs(fbm3D((px + w2x) * 3.4 + chanWarp, (py + w2y) * 3.4 - 0.6, pz * 3.4, 3, 601) - 0.5);

  const mainChannel = (1.0 - smoothstep(0.008, 0.028, mainChannelAxis)) * smoothstep(0.32, 0.74, primaryRiftFactor);
  const branchChannel =
    (1.0 - smoothstep(0.005, 0.018, tribNoise)) * smoothstep(0.36, 0.78, basinMask) * (1.0 - smoothstep(0.15, 0.45, lakeBasin));
  const cyanChannel = clamp01(Math.max(mainChannel, branchChannel * 0.78));

  // Water coverage: compact cobalt crater lakes (~6-8%) + slender incised cyan river (~3%) leaving rich dry emerald hills!
  const waterSignal = Math.max(lakeBasin * 0.94, cyanChannel * 0.98);
  const isWater = waterSignal > 0.54;
  const waterDepth = isWater ? clamp01((waterSignal - 0.54) / 0.46) : 0.0;

  // 3D Elevation: -0.012*R sunken lakes/river -> sculpted emerald canyon hills (+0.005..+0.016*R) -> +0.044*R amethyst peaks
  const crystalMass = Math.pow(smoothstep(0.30, 0.90, crystalRidges * 0.82 + spurRidges * 0.22), 1.34);
  const highlandLift = (1.0 - basinMask * 0.76) * (0.012 + clamp01(macroPlate * 0.4 + 0.45) * 0.008);
  const emeraldHills = basinMask * (0.004 + crystalRidges * 0.008) * (1.0 - smoothstep(0.35, 0.65, waterSignal));

  let heightNorm;
  if (isWater) {
    heightNorm = -0.011 * smoothstep(0.0, 0.85, waterDepth);
  } else {
    heightNorm =
      0.002 +
      emeraldHills +
      highlandLift +
      crystalMass * (0.028 * (1.0 - basinMask * 0.65)) +
      (crystalRidges - 0.45) * 0.003;
  }

  const crestFactor = smoothstep(0.42, 0.84, crystalMass * 0.86 + (microCrags - 0.42) * 0.24) * (1.0 - basinMask * 0.65);

  return {
    heightNorm,
    heightUnit: clamp01((heightNorm + 0.012) / 0.056),
    basinMask,
    crystalMass,
    crestFactor,
    lakeBasin,
    cyanChannel,
    isWater,
    waterDepth,
    microCrags,
    microGrain,
  };
}

/**
 * Generates seamless BaseColor, Roughness, Normal, Water, Water/Terrain Emissive, and Cloud buffers (1280x640).
 */
export function buildLabTextureBuffers(width = 1280, height = 640) {
  const total = width * height;
  const heightBuf = new Float32Array(total);
  const rockMaskBuf = new Uint8Array(total);

  const diffRgba = new Uint8ClampedArray(total * 4);
  const roughRgba = new Uint8ClampedArray(total * 4);
  const normRgba = new Uint8ClampedArray(total * 4);
  const waterRgba = new Uint8ClampedArray(total * 4);
  const emissiveRgba = new Uint8ClampedArray(total * 4);

  // Pass 1: Amethyst mountains, emerald canyon basins, cobalt lakes & glowing cyan channels
  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const pIdx = y * width + x;
      const idx = pIdx * 4;

      const { nx, ny, nz } = equirectangularToNormal(u, v);
      const g = evaluateLabGeology(nx, ny, nz, true);

      // Amethyst crystalline terrain: deep volcanic violet troughs -> amethyst rock -> luminous lavender crests
      let rockRgb = mixRgb(COL_VOLCANIC_VIOLET, COL_DEEP_AMETHYST, smoothstep(0.05, 0.45, g.heightUnit));
      rockRgb = mixRgb(rockRgb, COL_RICH_VIOLET, smoothstep(0.28, 0.68, g.crystalMass + g.heightUnit * 0.35));
      rockRgb = mixRgb(rockRgb, COL_LAVENDER_CREST, smoothstep(0.32, 0.78, g.crestFactor));
      rockRgb = mixRgb(rockRgb, COL_CRYSTAL_SPARK, smoothstep(0.74, 0.96, g.crestFactor) * 0.72);

      // Emerald mineral valley floor transitioning smoothly out of violet slopes
      let basinRgb = mixRgb(COL_EMERALD_DEEP, COL_EMERALD_LUSH, smoothstep(0.18, 0.75, g.basinMask * 0.8 + (g.microGrain - 0.5) * 0.3));
      basinRgb = mixRgb(basinRgb, COL_MINT_MOSS, smoothstep(0.35, 0.90, g.cyanChannel * 0.85 + g.lakeBasin * 0.35));

      let rgb = mixRgb(rockRgb, basinRgb, smoothstep(0.26, 0.68, g.basinMask));

      // Mineral cyan glow along immediate canyon stream banks
      const bankGlow = smoothstep(0.25, 0.75, g.cyanChannel);
      rgb = mixRgb(rgb, COL_CYAN_GLOW, bankGlow * 0.55);

      const grain = 0.92 + (g.microGrain - 0.5) * 0.14 + (g.microCrags - 0.48) * 0.12;
      diffRgba[idx] = Math.round(clamp01((rgb[0] * grain) / 255) * 255);
      diffRgba[idx + 1] = Math.round(clamp01((rgb[1] * grain) / 255) * 255);
      diffRgba[idx + 2] = Math.round(clamp01((rgb[2] * grain) / 255) * 255);
      diffRgba[idx + 3] = 255;

      // Controlled crystalline roughness (0.50 on bright lavender crystals, 0.86 volcanic troughs, 0.76 emerald basins)
      const rockRough = 0.86 - g.crestFactor * 0.34;
      const finalRough = clamp01(rockRough * (1.0 - g.basinMask * 0.5) + 0.76 * (g.basinMask * 0.5) + (g.microGrain - 0.5) * 0.08);
      const rByte = Math.round(finalRough * 255);
      roughRgba[idx] = rByte;
      roughRgba[idx + 1] = rByte;
      roughRgba[idx + 2] = rByte;
      roughRgba[idx + 3] = 255;

      heightBuf[pIdx] = Math.max(0.0, g.heightNorm) * 44.0 + g.microCrags * 0.20 + (g.microGrain - 0.5) * 0.06;
      rockMaskBuf[pIdx] = g.basinMask < 0.45 && !g.isWater ? 1 : 0;

      // Reflective cobalt crater lakes + glowing cyan mineral veins
      const lakeMix = clamp01(smoothstep(0.04, 0.72, g.waterDepth));
      let wRgb = mixRgb(COL_COBALT_MID, COL_COBALT_DEEP, lakeMix);
      wRgb = mixRgb(wRgb, COL_CYAN_GLOW, smoothstep(0.28, 0.75, g.cyanChannel));
      wRgb = mixRgb(wRgb, COL_CYAN_CORE, smoothstep(0.66, 0.96, g.cyanChannel));

      waterRgba[idx] = Math.round(wRgb[0]);
      waterRgba[idx + 1] = Math.round(wRgb[1]);
      waterRgba[idx + 2] = Math.round(wRgb[2]);
      waterRgba[idx + 3] = 255;

      // Controlled subsurface mineral glow concentrated cleanly along cyan river cores
      const glowEnergy = smoothstep(0.42, 0.96, g.cyanChannel) * (1.0 - smoothstep(0.35, 0.85, g.lakeBasin) * 0.75);
      emissiveRgba[idx] = Math.round(glowEnergy * COL_CYAN_GLOW[0] * 0.45);
      emissiveRgba[idx + 1] = Math.round(glowEnergy * COL_CYAN_GLOW[1] * 0.65);
      emissiveRgba[idx + 2] = Math.round(glowEnergy * COL_CYAN_GLOW[2] * 0.72);
      emissiveRgba[idx + 3] = 255;
    }
  }

  // Pass 2: Central-difference crystalline NormalMap + Ravine Cavity AO & Crystal Crest Pop
  const strength = 3.5;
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
      const crystalPop = clamp01((hC - avgNear) * 1.05) * 0.14;
      const ao = clamp01(1.0 - valleyNear * 0.22 - valleyWide * 0.26 + crystalPop);

      // Steep crystalline cliff faces expose deeper dark amethyst rock
      const slope = clamp01(Math.hypot(dX, dY) * 0.34);
      const cliffWall = smoothstep(0.30, 0.75, slope) * 0.34 * rockMaskBuf[pIdx];

      const r = diffRgba[idx] * (1 - cliffWall) + COL_DEEP_AMETHYST[0] * cliffWall;
      const g = diffRgba[idx + 1] * (1 - cliffWall) + COL_DEEP_AMETHYST[1] * cliffWall;
      const b = diffRgba[idx + 2] * (1 - cliffWall) + COL_DEEP_AMETHYST[2] * cliffWall;

      diffRgba[idx] = Math.min(255, Math.max(0, Math.round(r * ao)));
      diffRgba[idx + 1] = Math.min(255, Math.max(0, Math.round(g * ao)));
      diffRgba[idx + 2] = Math.min(255, Math.max(0, Math.round(b * ao)));
    }
  }

  return { width, height, diffRgba, roughRgba, normRgba, waterRgba, emissiveRgba, heightBuf };
}

/**
 * Generates sparse translucent lavender-white wispy cloud plumes (~16% partial coverage).
 */
export function buildLabCloudBuffer(width = 768, height = 384) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const idx = (y * width + x) * 4;
      const { nx, ny, nz } = equirectangularToNormal(u, v);

      const swirlX = (fbm3D(nx * 2.2 + 0.8, ny * 2.7, nz * 2.2 - 0.5, 2, 733) - 0.5) * 0.76;
      const swirlZ = (fbm3D(nx * 2.2 - 0.6, ny * 2.7 + 1.0, nz * 2.2, 2, 769) - 0.5) * 0.76;
      const cloudBank = (fbm3D((nx + swirlX) * 2.1, ny * 2.9, (nz + swirlZ) * 2.1, 3, 811) - 0.5) * 3.0;
      const wisps = fbm3D((nx + swirlX) * 8.0, ny * 9.8, (nz + swirlZ) * 8.0, 3, 863);

      const flankBoost = smoothstep(0.32, 0.82, Math.abs(ny)) * 0.14;
      const mask = smoothstep(0.18, 0.82, cloudBank * 0.60 + flankBoost + (wisps - 0.5) * 1.15);

      rgba[idx] = COL_CLOUD_LAVENDER[0];
      rgba[idx + 1] = COL_CLOUD_LAVENDER[1];
      rgba[idx + 2] = COL_CLOUD_LAVENDER[2];
      rgba[idx + 3] = Math.round(mask * 185);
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

export function generateLabMaps() {
  const { width, height, diffRgba, roughRgba, normRgba, waterRgba, emissiveRgba } = buildLabTextureBuffers(1024, 512);
  const cloud = buildLabCloudBuffer(640, 320);
  return {
    map: rgbaToTexture(diffRgba, width, height, true),
    roughnessMap: rgbaToTexture(roughRgba, width, height, false),
    normalMap: rgbaToTexture(normRgba, width, height, false),
    waterMap: rgbaToTexture(waterRgba, width, height, true),
    emissiveMap: rgbaToTexture(emissiveRgba, width, height, true),
    cloudMap: rgbaToTexture(cloud.rgba, cloud.width, cloud.height, true),
  };
}
