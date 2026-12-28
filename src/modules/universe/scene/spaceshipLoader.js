import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { createPrototypeSpaceship } from './spaceshipPrototype';

const DEFAULT_SHIP_URL = `${import.meta.env.BASE_URL}models/sokkaverse-ship.glb`;

async function canFetchGlb(url) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), 3500) : 0;
  try {
    const response = await fetch(url, { method: 'HEAD', signal: controller?.signal });
    if (!response.ok) return false;
    const contentType = response.headers.get('content-type') || '';
    return !contentType.includes('text/html');
  } catch {
    return false;
  } finally {
    if (timer) window.clearTimeout(timer);
  }
}

function disposeObjectTree(root) {
  root.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        Object.values(mat).forEach((val) => {
          if (val && typeof val.dispose === 'function' && val.isTexture) {
            val.dispose();
          }
        });
        mat.dispose?.();
      });
    }
  });
}

export function extractShipRig(root) {
  const plumes = [];
  const engineMaterials = [];
  const accentMaterials = [];
  const landingGear = [];
  const anchors = {};

  root.traverse((node) => {
    if (node.name.startsWith('Plume_')) {
      plumes.push(node);
    }
    if (node.name.startsWith('Gear_')) {
      landingGear.push(node);
    }
    if (node.name.startsWith('Anchor_')) {
      anchors[node.name] = node;
    }
    if (node.material) {
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      mats.forEach((mat) => {
        if (mat.name === 'EngineCore_Mat') {
          if (!engineMaterials.includes(mat)) {
            engineMaterials.push(mat);
          }
        } else if (mat.name === 'AccentCyan_Mat') {
          if (!accentMaterials.includes(mat)) {
            accentMaterials.push(mat);
          }
        } else if (mat.name === 'VentAmber_Mat') {
          mat.emissiveIntensity = 0.28;
          mat.needsUpdate = true;
        } else if (mat.name === 'EnginePlume_Mat') {
          mat.transparent = true;
          mat.depthWrite = false;
          mat.blending = THREE.AdditiveBlending;
          mat.side = THREE.DoubleSide;
          mat.emissiveIntensity = 0.72;
          mat.needsUpdate = true;
        } else if (mat.name === 'Canopy_Glass_Mat') {
          mat.transparent = true;
          mat.depthWrite = false;
          mat.side = THREE.DoubleSide;
          mat.emissiveIntensity = 0.18;
          mat.needsUpdate = true;
        }
      });
    }
  });

  return {
    root: root.getObjectByName('ShipRoot') || root,
    plumes,
    engineMaterials,
    accentMaterials,
    landingGear,
    anchors,
    wingLeft: root.getObjectByName('Wing_Left') || null,
    wingRight: root.getObjectByName('Wing_Right') || null,
  };
}

export async function loadSpaceshipAsset(url = DEFAULT_SHIP_URL, { onProgress } = {}) {
  const glbAvailable = await canFetchGlb(url);

  if (glbAvailable) {
    let glbTimeout = 0;
    try {
      const loader = new GLTFLoader();
      const gltf = await Promise.race([
        loader.loadAsync(url, (evt) => {
          if (evt.lengthComputable && evt.total > 0) {
            onProgress?.(Math.min(1, evt.loaded / evt.total));
          }
        }),
        new Promise((_, reject) => {
          glbTimeout = window.setTimeout(() => reject(new Error('GLB load timed out on slow connection')), 5500);
        }),
      ]);
      onProgress?.(1);
      const sceneRoot = gltf.scene;

      const wrapper = new THREE.Group();
      wrapper.name = 'SpaceshipAssetWrapper';
      wrapper.add(sceneRoot);

      return {
        wrapper,
        rig: extractShipRig(sceneRoot),
        clips: gltf.animations || [],
        isPrototype: false,
        dispose: () => disposeObjectTree(sceneRoot),
      };
    } catch (error) {
      console.warn('Failed to load Blender GLB, falling back to prototype ship:', error);
    } finally {
      if (glbTimeout) window.clearTimeout(glbTimeout);
    }
  }

  const prototype = createPrototypeSpaceship();
  const wrapper = new THREE.Group();
  wrapper.name = 'SpaceshipAssetWrapper';
  wrapper.add(prototype.root);

  return {
    wrapper,
    rig: extractShipRig(prototype.root),
    clips: prototype.clips,
    isPrototype: true,
    dispose: prototype.dispose,
  };
}
