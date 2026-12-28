import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export const waitNextFrame = () =>
  new Promise((resolve) => {
    window.requestAnimationFrame(resolve);
  });

export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function createSceneStage(container) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 220);
  camera.position.set(0, -0.05, 13.3);
  camera.lookAt(0, -1.0, -14);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Avoid WebGL2 MSAA HalfFloat FBO driver resets on ANGLE D3D11; composer uses non-MSAA target cleanly
  const renderTarget = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType,
    samples: 0,
  });
  const composer = new EffectComposer(renderer, renderTarget);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.11, 0.22, 1.12);
  const outputPass = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  // Lightweight Space IBL so metallic cobalt/obsidian ship materials & canopy glass reflect cleanly
  const pmrem = new THREE.PMREMGenerator(renderer);
  const iblScene = new THREE.Scene();
  iblScene.background = new THREE.Color('#040814');
  const iblSolar = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: '#dbeafe', side: THREE.DoubleSide })
  );
  iblSolar.position.set(-10, 12, 12);
  iblSolar.lookAt(0, 0, 0);
  const iblCyan = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 12),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide })
  );
  iblCyan.position.set(12, 3, -10);
  iblCyan.lookAt(0, 0, 0);
  iblScene.add(iblSolar, iblCyan);
  const envTarget = pmrem.fromScene(iblScene, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0;
  iblSolar.geometry.dispose();
  iblSolar.material.dispose();
  iblCyan.geometry.dispose();
  iblCyan.material.dispose();
  pmrem.dispose();

  // Lighting: starts dark during black-void boot and ramps with planet & ship reveal
  const hemiLight = new THREE.HemisphereLight('#82b4f0', '#050a18', 0);
  const keyLight = new THREE.DirectionalLight('#fff7ed', 0);
  keyLight.position.set(-18, 14, 16);
  const rimLight = new THREE.DirectionalLight('#60bdf8', 0);
  rimLight.position.set(16, -6, -24);
  const shipFillLight = new THREE.DirectionalLight('#cbd5e1', 0);
  shipFillLight.position.set(4, 9, 14);
  scene.add(hemiLight, keyLight, rimLight, shipFillLight);

  const resize = (nextW, nextH) => {
    if (nextW <= 0 || nextH <= 0) return;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 1.75);
    camera.aspect = nextW / nextH;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(nextDpr);
    renderer.setSize(nextW, nextH);
    composer.setPixelRatio(nextDpr);
    composer.setSize(nextW, nextH);
  };

  const applyLightReveal = (planetsReveal, shipReveal) => {
    scene.environmentIntensity = 0.78 * planetsReveal;
    hemiLight.intensity = 0.52 * planetsReveal;
    keyLight.intensity = 2.55 * planetsReveal;
    rimLight.intensity = 1.15 * planetsReveal;
    shipFillLight.intensity = 1.05 * shipReveal;
  };

  const dispose = () => {
    envTarget.dispose();
    bloomPass.dispose();
    renderPass.dispose();
    outputPass.dispose();
    renderTarget.dispose();
    composer.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  return {
    scene,
    camera,
    renderer,
    composer,
    resize,
    applyLightReveal,
    dispose,
  };
}
