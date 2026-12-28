import * as THREE from 'three';

const STATE_PROFILES = {
  idle: { plumeLen: 0.34, plumeOpacity: 0.16, emissive: 1.28, accentEmissive: 0.20, lightIntensity: 0.36 },
  selected: { plumeLen: 0.56, plumeOpacity: 0.26, emissive: 1.55, accentEmissive: 0.28, lightIntensity: 0.58 },
  ignition: { plumeLen: 1.25, plumeOpacity: 0.54, emissive: 2.10, accentEmissive: 0.38, lightIntensity: 1.15 },
  cruise: { plumeLen: 1.70, plumeOpacity: 0.65, emissive: 2.40, accentEmissive: 0.45, lightIntensity: 1.50 },
  landing: { plumeLen: 0.40, plumeOpacity: 0.20, emissive: 1.32, accentEmissive: 0.22, lightIntensity: 0.42 },
};

export function createShipController(asset, homePosition = new THREE.Vector3(0, -1.95, 7.2)) {
  const { wrapper, rig, clips } = asset;
  wrapper.position.copy(homePosition);

  const engineLight = new THREE.PointLight('#38bdf8', 0.36, 3.2, 2.2);
  const engineAnchor = rig.anchors.Anchor_EngineLight || rig.anchors.Anchor_Rear;
  if (engineAnchor) {
    engineAnchor.add(engineLight);
  } else {
    engineLight.position.set(0, 0.05, 2.2);
    wrapper.add(engineLight);
  }

  // Ensure landing gear starts retracted until landing mode
  rig.landingGear.forEach((gear) => {
    gear.visible = false;
  });

  const mixer = clips.length > 0 ? new THREE.AnimationMixer(rig.root) : null;
  const actions = {};
  if (mixer) {
    clips.forEach((clip) => {
      actions[clip.name] = mixer.clipAction(clip);
    });
    actions.Idle_Hover?.play();
  }

  let mode = 'idle';
  let aimTarget = null;
  let targetBankAngle = 0;
  let currentPlumeScale = 0.34;
  let currentEmissive = 1.28;
  let currentAccentEmissive = 0.20;
  let currentLight = 0.36;
  let revealAmount = 0;
  let materialsRestored = false;

  const revealTargets = [];
  wrapper.traverse((node) => {
    if (!node.material) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    mats.forEach((mat) => {
      if (!revealTargets.some((t) => t.mat === mat)) {
        revealTargets.push({
          mat,
          origTransparent: Boolean(mat.transparent),
          origOpacity: mat.opacity ?? 1,
          origEnv: mat.envMapIntensity ?? 1,
          isPlume: mat.name === 'EnginePlume_Mat',
          isGlass: mat.name === 'Canopy_Glass_Mat',
        });
      }
    });
  });

  const setReveal = (amount) => {
    const clamped = THREE.MathUtils.clamp(amount, 0, 1);
    revealAmount = clamped;
    wrapper.visible = clamped > 0.005;

    if (clamped >= 0.995) {
      if (!materialsRestored) {
        materialsRestored = true;
        revealTargets.forEach((t) => {
          t.mat.transparent = t.origTransparent;
          if (!t.isPlume) {
            t.mat.opacity = t.origOpacity;
          }
          t.mat.envMapIntensity = t.origEnv;
        });
      }
      return;
    }

    materialsRestored = false;
    revealTargets.forEach((t) => {
      if (!t.isPlume && !t.isGlass && !t.mat.transparent) {
        t.mat.transparent = true;
      }
      t.mat.opacity = t.origOpacity * clamped;
      t.mat.envMapIntensity = t.origEnv * clamped;
    });
  };
  setReveal(0);

  const targetQuat = new THREE.Quaternion();
  const lookMatrix = new THREE.Matrix4();
  const upVec = new THREE.Vector3(0, 1, 0);
  const tmpPos = new THREE.Vector3();

  const setMode = (nextMode) => {
    if (mode === nextMode) return;
    mode = nextMode;

    if (mixer) {
      if (nextMode === 'ignition' && actions.Engine_Ignition) {
        actions.Engine_Ignition.reset().play();
      } else if (nextMode === 'cruise' && actions.Cruise_Mode) {
        actions.Cruise_Mode.reset().play();
      } else if (nextMode === 'landing' && actions.Gear_Deploy) {
        actions.Gear_Deploy.reset().play();
      }
    }

    rig.landingGear.forEach((gear) => {
      gear.visible = nextMode === 'landing';
    });
  };

  const setAimTarget = (worldVec3) => {
    aimTarget = worldVec3 ? worldVec3.clone() : null;
  };

  const setBankAngle = (radians) => {
    targetBankAngle = THREE.MathUtils.clamp(radians, -0.55, 0.55);
  };

  const resetHome = () => {
    wrapper.position.copy(homePosition);
    wrapper.quaternion.identity();
    wrapper.scale.setScalar(1);
    rig.root.position.set(0, 0, 0);
    rig.root.rotation.set(0, 0, 0);
    aimTarget = null;
    targetBankAngle = 0;
    setMode('idle');
  };

  const getAnchorWorldPosition = (anchorName, out = new THREE.Vector3()) => {
    const anchor = rig.anchors[anchorName];
    if (anchor) {
      return anchor.getWorldPosition(out);
    }
    return wrapper.getWorldPosition(out);
  };

  const getAnchorLocalPosition = (anchorName) => {
    const anchor = rig.anchors[anchorName];
    if (!anchor) return null;
    wrapper.updateMatrixWorld(true);
    const worldPos = anchor.getWorldPosition(new THREE.Vector3());
    return wrapper.worldToLocal(worldPos);
  };

  const update = (elapsed, delta) => {
    if (mixer) {
      mixer.update(delta);
    }

    const profile = STATE_PROFILES[mode] || STATE_PROFILES.idle;
    const lerpRate = Math.min(1, delta * 5.5);

    currentPlumeScale = THREE.MathUtils.lerp(currentPlumeScale, profile.plumeLen, lerpRate);
    currentEmissive = THREE.MathUtils.lerp(currentEmissive, profile.emissive, lerpRate);
    currentAccentEmissive = THREE.MathUtils.lerp(currentAccentEmissive, profile.accentEmissive, lerpRate);
    currentLight = THREE.MathUtils.lerp(currentLight, profile.lightIntensity, lerpRate);

    const pulse = 1 + Math.sin(elapsed * (mode === 'cruise' ? 28 : 11)) * 0.06;
    rig.plumes.forEach((plume) => {
      plume.scale.z = currentPlumeScale * pulse;
      if (plume.material) {
        plume.material.opacity =
          THREE.MathUtils.lerp(plume.material.opacity, profile.plumeOpacity, lerpRate) * revealAmount;
      }
    });

    rig.engineMaterials.forEach((mat) => {
      mat.emissiveIntensity = currentEmissive * pulse * revealAmount;
    });
    (rig.accentMaterials || []).forEach((mat) => {
      mat.emissiveIntensity = currentAccentEmissive * revealAmount;
    });
    engineLight.intensity = currentLight * pulse * revealAmount;

    // Idle hover + subtle arrival glide + banking on inner ShipRoot
    const entryOffsetY = (1 - THREE.MathUtils.smoothstep(revealAmount, 0, 1)) * -0.45;
    if (mode === 'idle' || mode === 'selected') {
      rig.root.position.y = entryOffsetY + Math.sin(elapsed * 1.8) * 0.09 * revealAmount;
      rig.root.rotation.z = THREE.MathUtils.lerp(
        rig.root.rotation.z,
        Math.sin(elapsed * 1.1) * 0.035 + targetBankAngle,
        lerpRate
      );
      rig.root.rotation.x = Math.cos(elapsed * 1.3) * 0.02;
    } else if (mode === 'landing') {
      rig.root.position.y = THREE.MathUtils.lerp(rig.root.position.y, 0, lerpRate);
      rig.root.rotation.x = THREE.MathUtils.lerp(rig.root.rotation.x, 0.1, lerpRate);
      rig.root.rotation.z = THREE.MathUtils.lerp(rig.root.rotation.z, 0, lerpRate);
    } else {
      rig.root.position.y = THREE.MathUtils.lerp(rig.root.position.y, 0, lerpRate);
      rig.root.rotation.x = THREE.MathUtils.lerp(rig.root.rotation.x, -0.04, lerpRate);
      rig.root.rotation.z = THREE.MathUtils.lerp(rig.root.rotation.z, targetBankAngle, lerpRate);
    }

    // Smooth orientation toward aimTarget when stationary/selected
    if ((mode === 'idle' || mode === 'selected') && aimTarget) {
      wrapper.getWorldPosition(tmpPos);
      lookMatrix.lookAt(tmpPos, aimTarget, upVec);
      targetQuat.setFromRotationMatrix(lookMatrix);
      wrapper.quaternion.slerp(targetQuat, Math.min(1, delta * 3.4));
    } else if (mode === 'idle' && !aimTarget) {
      targetQuat.identity();
      wrapper.quaternion.slerp(targetQuat, Math.min(1, delta * 3.0));
    }
  };

  const dispose = () => {
    engineLight.dispose();
    asset.dispose();
  };

  return {
    wrapper,
    get mode() {
      return mode;
    },
    setMode,
    setAimTarget,
    setBankAngle,
    resetHome,
    getAnchorWorldPosition,
    getAnchorLocalPosition,
    setReveal,
    update,
    dispose,
  };
}
