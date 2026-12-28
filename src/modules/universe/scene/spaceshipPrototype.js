import * as THREE from 'three';

/**
 * Phase 1 Spaceship Prototype — 3D reimagination of `src/assets/images/spaceship.png`.
 * Temporary procedural geometry ONLY until the original Blender GLB
 * (`public/models/sokkaverse-ship.glb`) is exported. Preserves the exact
 * `ShipRoot`, `Plume_*`, `LandingGear`, `Anchor_*`, and material contract.
 */
export function createPrototypeSpaceship() {
  const shipRoot = new THREE.Group();
  shipRoot.name = 'ShipRoot';

  const disposables = [];
  const track = (...items) => {
    disposables.push(...items);
    return items[0];
  };

  // V1 Spaceship Palette: #3B5DC9 cobalt, #29366F navy, #1A1C2C obsidian,
  // #F4F4F4 white collar, #41A6F6 / #73EFF7 dual-tone cyan cockpit & emitters
  const cobaltMat = track(
    new THREE.MeshStandardMaterial({
      color: '#3B5DC9',
      metalness: 0.62,
      roughness: 0.34,
    })
  );
  const navyMat = track(
    new THREE.MeshStandardMaterial({
      color: '#29366F',
      metalness: 0.72,
      roughness: 0.42,
    })
  );
  const obsidianMat = track(
    new THREE.MeshStandardMaterial({
      color: '#1A1C2C',
      metalness: 0.78,
      roughness: 0.38,
    })
  );
  const collarMat = track(
    new THREE.MeshStandardMaterial({
      color: '#F4F4F4',
      metalness: 0.25,
      roughness: 0.35,
    })
  );
  const canopyLeftMat = track(
    new THREE.MeshStandardMaterial({
      color: '#41A6F6',
      emissive: '#1d7ed8',
      emissiveIntensity: 0.48,
      metalness: 0.85,
      roughness: 0.1,
    })
  );
  const canopyRightMat = track(
    new THREE.MeshStandardMaterial({
      color: '#73EFF7',
      emissive: '#38bdf8',
      emissiveIntensity: 0.56,
      metalness: 0.85,
      roughness: 0.08,
    })
  );
  const accentCyanMat = track(
    new THREE.MeshStandardMaterial({
      name: 'AccentCyan_Mat',
      color: '#73EFF7',
      emissive: '#41A6F6',
      emissiveIntensity: 1.15,
      metalness: 0.4,
      roughness: 0.18,
    })
  );
  const engineCoreMat = track(
    new THREE.MeshStandardMaterial({
      name: 'EngineCore_Mat',
      color: '#e0f7ff',
      emissive: '#41A6F6',
      emissiveIntensity: 1.35,
      roughness: 0.15,
    })
  );
  const plumeMat = track(
    new THREE.MeshBasicMaterial({
      name: 'EnginePlume_Mat',
      color: '#73EFF7',
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  // Helper to extrude symmetric XZ silhouettes extruded up in +Y
  const extrudeXZ = (points, depth, bevel = 0.03) => {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], -points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      shape.lineTo(points[i][0], -points[i][1]);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    return track(geo);
  };

  // =========================================================================
  // 1. Hull_Main — Broad wedge hull, navy keel, obsidian spine, white collar
  // =========================================================================
  const hullMain = new THREE.Group();
  hullMain.name = 'Hull_Main';

  // Primary cobalt fuselage deck (forward = -Z)
  const mainHullGeo = extrudeXZ(
    [
      [0, -1.62],
      [0.44, -1.05],
      [0.64, -0.35],
      [0.52, 0.72],
      [0.24, 1.05],
      [0, 1.12],
      [-0.24, 1.05],
      [-0.52, 0.72],
      [-0.64, -0.35],
      [-0.44, -1.05],
    ],
    0.26,
    0.045
  );
  const mainHull = new THREE.Mesh(mainHullGeo, cobaltMat);
  mainHull.position.set(0, -0.1, 0);

  // Deep navy ventral armor belly pan
  const bellyGeo = extrudeXZ(
    [
      [0, -1.48],
      [0.36, -0.85],
      [0.52, -0.2],
      [0.42, 0.7],
      [0, 0.96],
      [-0.42, 0.7],
      [-0.52, -0.2],
      [-0.36, -0.85],
    ],
    0.16,
    0.03
  );
  const bellyMesh = new THREE.Mesh(bellyGeo, navyMat);
  bellyMesh.position.set(0, -0.22, 0);

  // Upper forward prow ridge (framing the chevron cockpit)
  const prowGeo = extrudeXZ(
    [
      [0, -1.58],
      [0.32, -0.98],
      [0.46, -0.32],
      [0, -0.62],
      [-0.46, -0.32],
      [-0.32, -0.98],
    ],
    0.1,
    0.025
  );
  const prowMesh = new THREE.Mesh(prowGeo, navyMat);
  prowMesh.position.set(0, 0.14, 0);

  // Obsidian nose tip fairing
  const noseTipGeo = track(new THREE.ConeGeometry(0.14, 0.34, 6));
  noseTipGeo.rotateX(-Math.PI / 2);
  noseTipGeo.scale(1.2, 0.65, 1);
  const noseTip = new THREE.Mesh(noseTipGeo, obsidianMat);
  noseTip.position.set(0, 0.04, -1.62);

  // Obsidian central dorsal engine spine behind cockpit
  const spineGeo = extrudeXZ(
    [
      [0, -0.52],
      [0.24, -0.24],
      [0.24, 0.92],
      [-0.24, 0.92],
      [-0.24, -0.24],
    ],
    0.2,
    0.03
  );
  const spineMesh = new THREE.Mesh(spineGeo, obsidianMat);
  spineMesh.position.set(0, 0.13, 0);

  // Spine mechanical ribs
  const ribGeo = track(new THREE.BoxGeometry(0.38, 0.04, 0.12));
  [0.05, 0.32, 0.58].forEach((zPos) => {
    const rib = new THREE.Mesh(ribGeo, navyMat);
    rib.position.set(0, 0.35, zPos);
    hullMain.add(rib);
  });

  // Crisp white rear collar band (#F4F4F4)
  const collarGeo = track(new THREE.BoxGeometry(0.46, 0.24, 0.18));
  const collarMesh = new THREE.Mesh(collarGeo, collarMat);
  collarMesh.position.set(0, 0.11, 1.03);

  // Pointed obsidian rear tail stinger (#1A1C2C)
  const tailGeo = track(new THREE.ConeGeometry(0.24, 0.56, 6));
  tailGeo.rotateX(Math.PI / 2);
  tailGeo.scale(1.15, 0.68, 1);
  const tailMesh = new THREE.Mesh(tailGeo, obsidianMat);
  tailMesh.position.set(0, 0.07, 1.38);

  hullMain.add(mainHull, bellyMesh, prowMesh, noseTip, spineMesh, collarMesh, tailMesh);
  shipRoot.add(hullMain);

  // =========================================================================
  // 2. Cockpit_Canopy — Signature Split-Chevron Cyan Canopy
  // =========================================================================
  const canopyGroup = new THREE.Group();
  canopyGroup.name = 'Cockpit_Canopy';

  const frameGeo = extrudeXZ(
    [
      [0, -1.24],
      [0.44, -0.62],
      [0.36, -0.06],
      [0, -0.44],
      [-0.36, -0.06],
      [-0.44, -0.62],
    ],
    0.09,
    0.02
  );
  const canopyFrame = new THREE.Mesh(frameGeo, obsidianMat);
  canopyFrame.position.set(0, 0.18, 0);

  const leftChevronGeo = extrudeXZ(
    [
      [-0.015, -1.14],
      [-0.015, -0.48],
      [-0.32, -0.14],
      [-0.38, -0.6],
    ],
    0.1,
    0.02
  );
  const leftChevron = new THREE.Mesh(leftChevronGeo, canopyLeftMat);
  leftChevron.position.set(0, 0.22, 0);

  const rightChevronGeo = extrudeXZ(
    [
      [0.015, -1.14],
      [0.38, -0.6],
      [0.32, -0.14],
      [0.015, -0.48],
    ],
    0.1,
    0.02
  );
  const rightChevron = new THREE.Mesh(rightChevronGeo, canopyRightMat);
  rightChevron.position.set(0, 0.22, 0);

  canopyGroup.add(canopyFrame, leftChevron, rightChevron);
  shipRoot.add(canopyGroup);

  // =========================================================================
  // 3. Wing_Left & Wing_Right — Swept Delta Bat-Wings + Forward Cyan Pylons
  // =========================================================================
  const wingGeo = extrudeXZ(
    [
      [0.46, -0.38],
      [1.76, 0.56],
      [1.76, 1.18],
      [1.36, 0.94],
      [0.52, 0.72],
    ],
    0.12,
    0.025
  );
  const wingTrimGeo = extrudeXZ(
    [
      [0.56, 0.36],
      [1.68, 0.92],
      [1.68, 1.14],
      [1.32, 0.9],
      [0.54, 0.68],
    ],
    0.08,
    0.015
  );
  const finGeo = extrudeXZ(
    [
      [1.64, 0.34],
      [1.86, 0.54],
      [1.88, 1.32],
      [1.66, 1.14],
    ],
    0.26,
    0.02
  );
  const wingArmorGeo = track(new THREE.BoxGeometry(0.18, 0.17, 0.48));
  const ventRimGeo = track(new THREE.CylinderGeometry(0.072, 0.082, 0.05, 12));
  const ventCoreGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 12));
  const pylonBodyGeo = track(new THREE.BoxGeometry(0.14, 0.14, 1.48));
  const pylonUpperGeo = track(new THREE.BoxGeometry(0.11, 0.08, 1.24));
  const pylonCollarGeo = track(new THREE.BoxGeometry(0.15, 0.15, 0.14));
  const pylonTipGeo = track(new THREE.ConeGeometry(0.075, 0.28, 6));
  pylonTipGeo.rotateX(-Math.PI / 2);

  const buildWingAssembly = (side) => {
    const sign = side === 'left' ? -1 : 1;
    const wingGroup = new THREE.Group();
    wingGroup.name = side === 'left' ? 'Wing_Left' : 'Wing_Right';

    const mainWing = new THREE.Mesh(wingGeo, cobaltMat);
    mainWing.scale.x = sign;
    mainWing.position.set(0, -0.06, 0);

    const trailingTrim = new THREE.Mesh(wingTrimGeo, navyMat);
    trailingTrim.scale.x = sign;
    trailingTrim.position.set(0, -0.08, 0);

    const tipFin = new THREE.Mesh(finGeo, cobaltMat);
    tipFin.scale.x = sign;
    tipFin.position.set(0, -0.04, 0);

    const tipArmor = new THREE.Mesh(wingArmorGeo, obsidianMat);
    tipArmor.position.set(sign * 1.54, 0.06, 0.78);

    // 3 diagonal wing-root vent ports matching the V1 sprite
    [
      [0.7, 0.24],
      [0.98, 0.36],
      [1.26, 0.48],
    ].forEach(([vx, vz]) => {
      const rim = new THREE.Mesh(ventRimGeo, navyMat);
      rim.position.set(sign * vx, 0.07, vz);
      const core = new THREE.Mesh(ventCoreGeo, obsidianMat);
      core.position.set(sign * vx, 0.075, vz);
      wingGroup.add(rim, core);
    });

    // Twin forward cyan pylon/cannon boom
    const pylonBody = new THREE.Mesh(pylonBodyGeo, navyMat);
    pylonBody.position.set(sign * 0.96, 0.02, -0.34);

    const pylonUpper = new THREE.Mesh(pylonUpperGeo, cobaltMat);
    pylonUpper.position.set(sign * 0.96, 0.09, -0.24);

    const pylonCollar = new THREE.Mesh(pylonCollarGeo, obsidianMat);
    pylonCollar.position.set(sign * 0.96, 0.02, -1.08);

    const pylonTip = new THREE.Mesh(pylonTipGeo, accentCyanMat);
    pylonTip.position.set(sign * 0.96, 0.02, -1.28);

    wingGroup.add(mainWing, trailingTrim, tipFin, tipArmor, pylonBody, pylonUpper, pylonCollar, pylonTip);
    return wingGroup;
  };

  shipRoot.add(buildWingAssembly('left'), buildWingAssembly('right'));

  // =========================================================================
  // 4. Thrusters — Twin Outboard Pods + Central Core Micro-Thruster
  // =========================================================================
  const thrusters = new THREE.Group();
  thrusters.name = 'Thrusters';

  const podCowlingGeo = track(new THREE.CylinderGeometry(0.16, 0.19, 0.46, 16));
  podCowlingGeo.rotateX(Math.PI / 2);
  const podNozzleGeo = track(new THREE.CylinderGeometry(0.13, 0.16, 0.2, 16));
  podNozzleGeo.rotateX(Math.PI / 2);
  const coreGeo = track(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16));
  coreGeo.rotateX(Math.PI / 2);
  const plumeGeo = track(new THREE.ConeGeometry(0.13, 1.1, 16, 1, true));
  plumeGeo.rotateX(Math.PI / 2);
  plumeGeo.translate(0, 0, 0.55);

  const podSpecs = [
    { nozzle: 'Nozzle_Left', plume: 'Plume_Left', pos: [-0.78, -0.06, 1.12], scale: 1.0, hasCowling: true },
    { nozzle: 'Nozzle_Right', plume: 'Plume_Right', pos: [0.78, -0.06, 1.12], scale: 1.0, hasCowling: true },
    { nozzle: 'Nozzle_Center', plume: 'Plume_Center', pos: [0, 0.01, 1.48], scale: 0.65, hasCowling: false },
  ];

  podSpecs.forEach((spec) => {
    if (spec.hasCowling) {
      const cowling = new THREE.Mesh(podCowlingGeo, navyMat);
      cowling.position.set(spec.pos[0], spec.pos[1], spec.pos[2] - 0.14);
      thrusters.add(cowling);

      const podCap = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.24, 0.14, 0.28)),
        cobaltMat
      );
      podCap.position.set(spec.pos[0], spec.pos[1] + 0.09, spec.pos[2] - 0.14);
      thrusters.add(podCap);
    }

    const nozzle = new THREE.Mesh(podNozzleGeo, obsidianMat);
    nozzle.name = spec.nozzle;
    nozzle.position.set(...spec.pos);
    nozzle.scale.setScalar(spec.scale);

    const core = new THREE.Mesh(coreGeo, engineCoreMat);
    core.position.set(spec.pos[0], spec.pos[1], spec.pos[2] + 0.08 * spec.scale);
    core.scale.setScalar(spec.scale);

    const plume = new THREE.Mesh(plumeGeo, plumeMat);
    plume.name = spec.plume;
    plume.position.set(spec.pos[0], spec.pos[1], spec.pos[2] + 0.1 * spec.scale);
    plume.scale.setScalar(spec.scale);

    thrusters.add(nozzle, core, plume);
  });
  shipRoot.add(thrusters);

  // =========================================================================
  // 5. LandingGear & Anchors (Required GLB Contract)
  // =========================================================================
  const landingGear = new THREE.Group();
  landingGear.name = 'LandingGear';
  const gearGeo = track(new THREE.CylinderGeometry(0.03, 0.04, 0.28, 8));
  [
    { name: 'Gear_Front', pos: [0, -0.28, -0.9] },
    { name: 'Gear_Left', pos: [-0.62, -0.28, 0.68] },
    { name: 'Gear_Right', pos: [0.62, -0.28, 0.68] },
  ].forEach((spec) => {
    const gear = new THREE.Mesh(gearGeo, obsidianMat);
    gear.name = spec.name;
    gear.position.set(...spec.pos);
    gear.visible = false;
    landingGear.add(gear);
  });
  shipRoot.add(landingGear);

  const anchors = new THREE.Group();
  anchors.name = 'Anchors';
  [
    { name: 'Anchor_EngineLight', pos: [0, 0.02, 1.95] },
    { name: 'Anchor_Cam_Chase', pos: [0, 1.55, 5.2] },
    { name: 'Anchor_Cam_Rear3Q', pos: [3.2, 1.65, 4.4] },
    { name: 'Anchor_Cam_Side', pos: [5.4, 0.65, 0.4] },
    { name: 'Anchor_Cam_Front3Q', pos: [3.3, 1.35, -4.4] },
  ].forEach(({ name, pos }) => {
    const anchor = new THREE.Object3D();
    anchor.name = name;
    anchor.position.set(...pos);
    anchors.add(anchor);
  });
  shipRoot.add(anchors);

  const dispose = () => {
    disposables.forEach((item) => item.dispose?.());
  };

  return {
    root: shipRoot,
    clips: [],
    isPrototype: true,
    dispose,
  };
}
