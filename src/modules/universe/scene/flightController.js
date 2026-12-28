import * as THREE from 'three';

const DEFAULT_CAMERA_OFFSETS = {
  chase: { pos: new THREE.Vector3(0, 1.9, 6.1), lookOffset: new THREE.Vector3(0, -1.0, -14) },
  rear3q: { pos: new THREE.Vector3(3.2, 1.65, 4.4), lookOffset: new THREE.Vector3(0, 0.1, -1.2) },
  side: { pos: new THREE.Vector3(4.55, 0.58, 1.85), lookOffset: new THREE.Vector3(-0.35, 0.34, -3.55) },
  front3q: { pos: new THREE.Vector3(3.3, 1.35, -4.4), lookOffset: new THREE.Vector3(0, 0.1, 0.6) },
};

const ORBIT_MIN_PITCH = -0.52;
const ORBIT_MAX_PITCH = 1.12;
const ORBIT_MIN_RADIUS = 4.0;
const ORBIT_MAX_RADIUS = 16.5;
const ORBIT_PIVOT_OFFSET = new THREE.Vector3(0, 0.2, 0);
const PRESET_MATCH_DOT = 0.992;
const PRESET_MATCH_RADIUS = 0.85;

function resolveCameraPresets(shipController) {
  const resolveAnchor = (anchorName, fallbackPos, adjust) => {
    const localPos = shipController.getAnchorLocalPosition?.(anchorName);
    if (!localPos) return fallbackPos.clone();
    return adjust ? localPos.add(adjust) : localPos;
  };

  return {
    chase: {
      pos: resolveAnchor('Anchor_Cam_Chase', DEFAULT_CAMERA_OFFSETS.chase.pos, new THREE.Vector3(0, 0.35, 0.9)),
      lookOffset: DEFAULT_CAMERA_OFFSETS.chase.lookOffset.clone(),
    },
    rear3q: {
      pos: resolveAnchor('Anchor_Cam_Rear3Q', DEFAULT_CAMERA_OFFSETS.rear3q.pos),
      lookOffset: DEFAULT_CAMERA_OFFSETS.rear3q.lookOffset.clone(),
    },
    side: {
      pos: resolveAnchor('Anchor_Cam_Side', DEFAULT_CAMERA_OFFSETS.side.pos, new THREE.Vector3(-0.85, -0.07, 1.45)),
      lookOffset: DEFAULT_CAMERA_OFFSETS.side.lookOffset.clone(),
    },
    front3q: {
      pos: resolveAnchor('Anchor_Cam_Front3Q', DEFAULT_CAMERA_OFFSETS.front3q.pos),
      lookOffset: DEFAULT_CAMERA_OFFSETS.front3q.lookOffset.clone(),
    },
  };
}

function offsetToSpherical(offsetVec) {
  const radius = THREE.MathUtils.clamp(offsetVec.length() || 6.4, ORBIT_MIN_RADIUS, ORBIT_MAX_RADIUS);
  const sinPitch = THREE.MathUtils.clamp(offsetVec.y / radius, -0.95, 0.95);
  const pitch = THREE.MathUtils.clamp(Math.asin(sinPitch), ORBIT_MIN_PITCH, ORBIT_MAX_PITCH);
  const yaw = Math.atan2(offsetVec.x, offsetVec.z);
  return { yaw, pitch, radius };
}

export function createFlightController(camera, shipController, { onPresetMatchChange } = {}) {
  const cameraPresets = resolveCameraPresets(shipController);
  let cameraPreset = 'chase';
  let activePresetHighlight = 'chase';
  let pointerX = 0;
  let pointerY = 0;

  let activeFlight = null;
  let orbitActive = false;
  let targetYaw = 0;
  let targetPitch = 0.28;
  let targetRadius = 6.4;
  let currentYaw = 0;
  let currentPitch = 0.28;
  let currentRadius = 6.4;

  const smoothCamPos = new THREE.Vector3(0, -0.05, 13.3);
  const smoothLookAt = new THREE.Vector3(0, -1.0, -14);
  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  const tmpShipPos = new THREE.Vector3();
  const tmpTangent = new THREE.Vector3();
  const travelDirection = new THREE.Vector3(0, 0, -1);
  const tmpPivot = new THREE.Vector3();
  const tmpCurOffset = new THREE.Vector3();
  const tmpTargetOffset = new THREE.Vector3();
  const tmpCurDir = new THREE.Vector3();
  const tmpTargetDir = new THREE.Vector3();
  const tmpNextDir = new THREE.Vector3();
  const arcQuat = new THREE.Quaternion();
  const stepQuat = new THREE.Quaternion();
  const lookMatrix = new THREE.Matrix4();
  const targetQuat = new THREE.Quaternion();
  const upVec = new THREE.Vector3(0, 1, 0);

  const emitPresetHighlight = (nextId) => {
    if (nextId !== activePresetHighlight) {
      activePresetHighlight = nextId;
      onPresetMatchChange?.(nextId);
    }
  };

  const matchPresetFromOffset = (offsetVec, isMobileViewport) => {
    const dir = tmpCurDir.copy(offsetVec).normalize();
    const dist = offsetVec.length();
    let bestId = null;
    let bestDot = PRESET_MATCH_DOT;

    for (const [id, spec] of Object.entries(cameraPresets)) {
      tmpTargetOffset.copy(spec.pos);
      if (isMobileViewport && id === 'chase') {
        tmpTargetOffset.z += 1.8;
      }
      const presetDist = tmpTargetOffset.length();
      if (Math.abs(dist - presetDist) > PRESET_MATCH_RADIUS) continue;
      const presetDir = tmpTargetDir.copy(tmpTargetOffset).normalize();
      const dot = dir.dot(presetDir);
      if (dot >= bestDot) {
        bestDot = dot;
        bestId = id;
      }
    }
    return bestId;
  };

  const ensureOrbitInitialized = () => {
    if (orbitActive) return;
    tmpPivot.copy(shipController.wrapper.position).add(ORBIT_PIVOT_OFFSET);
    tmpCurOffset.subVectors(smoothCamPos, tmpPivot);
    const sph = offsetToSpherical(tmpCurOffset);
    targetYaw = sph.yaw;
    targetPitch = sph.pitch;
    targetRadius = sph.radius;
    currentYaw = sph.yaw;
    currentPitch = sph.pitch;
    currentRadius = sph.radius;
    orbitActive = true;
  };

  const rotateOrbit = (deltaPxX, deltaPxY, viewportHeight = 800) => {
    if (activeFlight) return;
    ensureOrbitInitialized();
    const scale = (Math.PI * 1.45) / Math.max(360, viewportHeight);
    targetYaw -= deltaPxX * scale;
    targetPitch = THREE.MathUtils.clamp(targetPitch + deltaPxY * scale * 0.85, ORBIT_MIN_PITCH, ORBIT_MAX_PITCH);
  };

  const zoomOrbit = (deltaWheelY) => {
    if (activeFlight) return;
    ensureOrbitInitialized();
    targetRadius = THREE.MathUtils.clamp(
      targetRadius * (1 + THREE.MathUtils.clamp(deltaWheelY, -180, 180) * 0.0012),
      ORBIT_MIN_RADIUS,
      ORBIT_MAX_RADIUS
    );
  };

  const setPointerNormalized = (nx, ny) => {
    pointerX = THREE.MathUtils.clamp(nx, -1, 1);
    pointerY = THREE.MathUtils.clamp(ny, -1, 1);
  };

  const setCameraPreset = (preset, { force = false } = {}) => {
    if (!preset) return;
    if (!cameraPresets[preset]) return;
    if (!force && !orbitActive && cameraPreset === preset && activePresetHighlight === preset) return;
    orbitActive = false;
    cameraPreset = preset;
    emitPresetHighlight(preset);
  };

  const startFlight = ({
    planetId,
    destinationPos,
    planetRadius = 1.8,
    destinationType = 'planet',
    onPhaseChange,
    onArrival,
  }) => {
    orbitActive = false;
    const isPortal = destinationType === 'portal';
    const startPos = shipController.wrapper.position.clone();
    const approachDir = new THREE.Vector3().subVectors(startPos, destinationPos).normalize();
    const endPos = isPortal
      ? destinationPos.clone()
      : destinationPos.clone().addScaledVector(approachDir, planetRadius + 3.0);

    const mid1 = startPos.clone().lerp(endPos, 0.32);
    mid1.y += 1.4;
    const mid2 = isPortal
      ? destinationPos.clone().addScaledVector(approachDir, 7.2)
      : startPos.clone().lerp(endPos, 0.7);
    if (!isPortal) {
      mid2.y += 0.6;
    }

    const curve = new THREE.CatmullRomCurve3([startPos, mid1, mid2, endPos]);

    activeFlight = {
      planetId,
      destinationType,
      curve,
      elapsed: 0,
      duration: isPortal ? 3.1 : 4.0,
      lastPhase: 'ignition',
      arrived: false,
      onPhaseChange,
      onArrival,
    };

    shipController.wrapper.scale.setScalar(1);
    shipController.setMode('ignition');
    onPhaseChange?.('launching');
  };

  const cancelFlight = () => {
    activeFlight = null;
    orbitActive = false;
    camera.up.set(0, 1, 0);
    shipController.resetHome();
    if (!cameraPresets[cameraPreset]) {
      cameraPreset = 'chase';
    }
    emitPresetHighlight(cameraPreset);
  };

  const update = (elapsed, delta, isMobileViewport = false) => {
    let warpIntensity = 0;
    let portalTargetId = null;
    let portalEntryProgress = 0;

    if (activeFlight) {
      if (!activeFlight.arrived) {
        activeFlight.elapsed += delta;
      }
      const isPortal = activeFlight.destinationType === 'portal';
      const t = activeFlight.arrived
        ? 1
        : Math.min(1, activeFlight.elapsed / activeFlight.duration);

      let easedT = t;
      let landBlend = 0;
      if (t < 0.16) {
        shipController.setMode('ignition');
        easedT = Math.pow(t / 0.16, 2) * 0.08;
      } else if (t < 0.68) {
        if (activeFlight.lastPhase !== 'hyperspace') {
          activeFlight.lastPhase = 'hyperspace';
          activeFlight.onPhaseChange?.('hyperspace');
        }
        shipController.setMode('cruise');
        const cruiseNorm = (t - 0.16) / 0.52;
        easedT = 0.08 + cruiseNorm * 0.72;
        warpIntensity = Math.sin(cruiseNorm * Math.PI);
      } else if (isPortal) {
        if (activeFlight.lastPhase !== 'landing') {
          activeFlight.lastPhase = 'landing';
          activeFlight.onPhaseChange?.('landing');
        }
        shipController.setMode('cruise');
        const entryNorm = (t - 0.68) / 0.32;
        easedT = 0.80 + THREE.MathUtils.smoothstep(entryNorm, 0, 1) * 0.20;
        landBlend = THREE.MathUtils.smoothstep(entryNorm, 0, 1);
        portalTargetId = activeFlight.planetId;
        portalEntryProgress = landBlend;
        warpIntensity = Math.sin(entryNorm * Math.PI * 0.5) * 0.45;
      } else {
        if (activeFlight.lastPhase !== 'landing') {
          activeFlight.lastPhase = 'landing';
          activeFlight.onPhaseChange?.('landing');
        }
        shipController.setMode('landing');
        const landNorm = (t - 0.68) / 0.32;
        easedT = 0.80 + (1 - Math.pow(1 - landNorm, 2.2)) * 0.20;
        landBlend = THREE.MathUtils.smoothstep(landNorm, 0, 1);
        warpIntensity = 0;
      }

      activeFlight.curve.getPointAt(easedT, tmpShipPos);
      activeFlight.curve.getTangentAt(easedT, tmpTangent);
      travelDirection.copy(tmpTangent).normalize();

      shipController.wrapper.position.copy(tmpShipPos);
      if (isPortal) {
        const diveScale = 1 - THREE.MathUtils.smoothstep(t, 0.86, 1.0) * 0.85;
        shipController.wrapper.scale.setScalar(diveScale);
      }
      lookMatrix.lookAt(tmpShipPos, tmpShipPos.clone().add(tmpTangent), upVec);
      targetQuat.setFromRotationMatrix(lookMatrix);
      shipController.wrapper.quaternion.slerp(targetQuat, Math.min(1, delta * 7.5));
      shipController.setBankAngle(-tmpTangent.x * 0.38 * (1 - landBlend * 0.7));

      // Keep constant follow offset during deceleration and post-arrival fade (no dolly jump)
      desiredPos.copy(tmpShipPos).addScaledVector(tmpTangent, -5.4);
      desiredPos.y += 1.45;
      desiredLook.copy(tmpShipPos).addScaledVector(tmpTangent, 9);

      const targetFov = (isMobileViewport ? 60 : 48) + warpIntensity * 14;
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, delta * 4.5));
      camera.updateProjectionMatrix();

      const camLerp = Math.min(1, delta * 8.0);
      smoothCamPos.lerp(desiredPos, camLerp);
      smoothLookAt.lerp(desiredLook, camLerp);

      if (t >= 1 && !activeFlight.arrived) {
        activeFlight.arrived = true;
        activeFlight.onArrival?.(activeFlight.planetId);
      }
    } else if (orbitActive) {
      const shipPos = shipController.wrapper.position;
      tmpPivot.copy(shipPos).add(ORBIT_PIVOT_OFFSET);

      const orbitLerp = Math.min(1, delta * 9.5);
      currentYaw = THREE.MathUtils.lerp(currentYaw, targetYaw, orbitLerp);
      currentPitch = THREE.MathUtils.lerp(currentPitch, targetPitch, orbitLerp);
      currentRadius = THREE.MathUtils.lerp(currentRadius, targetRadius, orbitLerp);

      const cosPitch = Math.cos(currentPitch);
      tmpTargetOffset.set(
        Math.sin(currentYaw) * cosPitch * currentRadius,
        Math.sin(currentPitch) * currentRadius,
        Math.cos(currentYaw) * cosPitch * currentRadius
      );

      smoothCamPos.copy(tmpPivot).add(tmpTargetOffset);
      smoothLookAt.lerp(tmpPivot, Math.min(1, delta * 6.2));

      const baseFov = isMobileViewport ? 60 : 48;
      if (Math.abs(camera.fov - baseFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, baseFov, Math.min(1, delta * 4));
        camera.updateProjectionMatrix();
      }

      tmpCurOffset.subVectors(smoothCamPos, shipPos);
      emitPresetHighlight(matchPresetFromOffset(tmpCurOffset, isMobileViewport));
    } else {
      const preset = cameraPresets[cameraPreset] || cameraPresets.chase;
      const shipPos = shipController.wrapper.position;
      const mobileDist = isMobileViewport && cameraPreset === 'chase' ? 1.8 : 0;

      desiredPos.copy(shipPos).add(preset.pos);
      desiredPos.z += mobileDist;
      desiredPos.x += pointerX * (cameraPreset === 'chase' ? 0.95 : 0.4);
      desiredPos.y += -pointerY * 0.45;

      if (cameraPreset === 'chase') {
        desiredLook.set(pointerX * 1.4, -1.0 - pointerY * 0.7, -14);
      } else {
        desiredLook.copy(shipPos).add(preset.lookOffset);
      }

      const baseFov = isMobileViewport && cameraPreset === 'chase' ? 62 : 48;
      if (Math.abs(camera.fov - baseFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, baseFov, Math.min(1, delta * 4));
        camera.updateProjectionMatrix();
      }

      // Smooth spherical arc around SV-01 so switching from 180-deg front/orbit never clips through hull
      const camLerp = Math.min(1, delta * 4.5);
      tmpCurOffset.subVectors(smoothCamPos, shipPos);
      tmpTargetOffset.subVectors(desiredPos, shipPos);
      const curDist = tmpCurOffset.length();
      const tgtDist = tmpTargetOffset.length();

      if (curDist > 0.1 && tgtDist > 0.1) {
        tmpCurDir.copy(tmpCurOffset).divideScalar(curDist);
        tmpTargetDir.copy(tmpTargetOffset).divideScalar(tgtDist);
        const dot = THREE.MathUtils.clamp(tmpCurDir.dot(tmpTargetDir), -1, 1);

        if (dot > 0.9995) {
          smoothCamPos.lerp(desiredPos, camLerp);
        } else {
          if (dot < -0.98) {
            arcQuat.setFromAxisAngle(upVec, Math.PI * camLerp);
            tmpNextDir.copy(tmpCurDir).applyQuaternion(arcQuat);
          } else {
            arcQuat.setFromUnitVectors(tmpCurDir, tmpTargetDir);
            stepQuat.identity().slerp(arcQuat, camLerp);
            tmpNextDir.copy(tmpCurDir).applyQuaternion(stepQuat);
          }
          const nextDist = THREE.MathUtils.lerp(curDist, tgtDist, camLerp);
          smoothCamPos.copy(shipPos).addScaledVector(tmpNextDir, nextDist);
        }
      } else {
        smoothCamPos.lerp(desiredPos, camLerp);
      }

      smoothLookAt.lerp(desiredLook, Math.min(1, delta * 5.2));
    }

    if (!activeFlight) {
      travelDirection.set(0, 0, -1);
      camera.up.lerp(upVec, Math.min(1, delta * 5)).normalize();
    }

    camera.position.copy(smoothCamPos);
    camera.lookAt(smoothLookAt);

    return {
      warpIntensity,
      shipPosition: shipController.wrapper.position,
      travelDirection,
      portalTargetId,
      portalEntryProgress,
    };
  };

  return {
    setPointerNormalized,
    rotateOrbit,
    zoomOrbit,
    setCameraPreset,
    startFlight,
    cancelFlight,
    update,
    isFlying: () => Boolean(activeFlight && !activeFlight.arrived),
    isOrbiting: () => orbitActive,
    getCameraDiagnostics: () => ({
      orbitActive,
      cameraPreset,
      activePresetHighlight,
      yaw: currentYaw,
      pitch: currentPitch,
      radius: currentRadius,
    }),
  };
}
