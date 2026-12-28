import * as THREE from 'three';

const DRAG_THRESHOLD_PX = 5;

export function createScenePointerControls({
  rendererDom,
  camera,
  container,
  getPlanetSystem,
  getFlightController,
  isInteractionEnabled,
  onHoverPlanet,
  onSelectPlanet,
  onTargetUpdate,
  onOrbitDragStart,
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hoveredPlanetId = null;

  const activePointers = new Map();
  let primaryPointerId = null;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;
  let hasDragged = false;
  let suppressNextClick = false;
  let lastPinchDist = null;

  const pickPlanet = (clientX, clientY) => {
    const planetSystem = getPlanetSystem();
    if (!planetSystem) return null;
    const rect = rendererDom.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(planetSystem.getInteractiveMeshes(), false);
    return hits.length > 0 ? hits[0].object.userData.planetId : null;
  };

  const clearHover = () => {
    if (hoveredPlanetId !== null) {
      hoveredPlanetId = null;
      getPlanetSystem()?.setHoveredPlanet(null);
      onHoverPlanet?.(null);
    }
    if (!hasDragged) {
      rendererDom.style.cursor = 'default';
    }
  };

  const getPinchDistance = () => {
    if (activePointers.size < 2) return null;
    const pts = Array.from(activePointers.values());
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const flightController = getFlightController();
    if (!flightController || !isInteractionEnabled() || flightController.isFlying()) return;

    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointers.size === 1) {
      primaryPointerId = event.pointerId;
      downX = event.clientX;
      downY = event.clientY;
      lastX = event.clientX;
      lastY = event.clientY;
      hasDragged = false;
      suppressNextClick = false;
      lastPinchDist = null;
    } else if (activePointers.size === 2) {
      if (!hasDragged) onOrbitDragStart?.();
      hasDragged = true;
      suppressNextClick = true;
      lastPinchDist = getPinchDistance();
      clearHover();
    }
  };

  const handlePointerMove = (event) => {
    const flightController = getFlightController();
    const planetSystem = getPlanetSystem();
    if (!flightController || !planetSystem) return;

    const rect = rendererDom.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 + 1;
      flightController.setPointerNormalized(nx, ny);
    }

    if (activePointers.has(event.pointerId)) {
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (!isInteractionEnabled() || flightController.isFlying()) {
        activePointers.clear();
        primaryPointerId = null;
        hasDragged = false;
        rendererDom.style.cursor = 'default';
        return;
      }

      if (activePointers.size >= 2) {
        const nextDist = getPinchDistance();
        if (lastPinchDist !== null && nextDist !== null) {
          flightController.zoomOrbit((lastPinchDist - nextDist) * 2.2);
        }
        lastPinchDist = nextDist;
        clearHover();
        return;
      }

      if (event.pointerId === primaryPointerId) {
        const travel = Math.hypot(event.clientX - downX, event.clientY - downY);
        if (!hasDragged && travel >= DRAG_THRESHOLD_PX) {
          hasDragged = true;
          suppressNextClick = true;
          clearHover();
          rendererDom.style.cursor = 'grabbing';
          onOrbitDragStart?.();
        }
        if (hasDragged) {
          const dx = event.clientX - lastX;
          const dy = event.clientY - lastY;
          flightController.rotateOrbit(dx, dy, rect.height || window.innerHeight);
          lastX = event.clientX;
          lastY = event.clientY;
          return;
        }
        lastX = event.clientX;
        lastY = event.clientY;
      }
    }

    if (!isInteractionEnabled() || flightController.isFlying() || hasDragged) {
      clearHover();
      return;
    }

    const hitId = pickPlanet(event.clientX, event.clientY);
    if (hitId !== hoveredPlanetId) {
      hoveredPlanetId = hitId;
      planetSystem.setHoveredPlanet(hitId);
      rendererDom.style.cursor = hitId ? 'pointer' : 'grab';
      onHoverPlanet?.(hitId);
    } else if (!hitId && activePointers.size === 0) {
      rendererDom.style.cursor = 'grab';
    }
  };

  const handlePointerUpOrCancel = (event) => {
    if (!activePointers.has(event.pointerId)) return;
    activePointers.delete(event.pointerId);

    if (activePointers.size < 2) {
      lastPinchDist = null;
    }

    if (event.pointerId === primaryPointerId) {
      primaryPointerId = null;
      if (hasDragged) {
        window.setTimeout(() => {
          suppressNextClick = false;
        }, 50);
      }
      hasDragged = false;
      rendererDom.style.cursor = isInteractionEnabled() ? 'grab' : 'default';
    }
  };

  const handleWheel = (event) => {
    const flightController = getFlightController();
    if (!flightController || !isInteractionEnabled() || flightController.isFlying()) return;
    event.preventDefault();
    flightController.zoomOrbit(event.deltaY);
  };

  const handleClick = (event) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    const flightController = getFlightController();
    const planetSystem = getPlanetSystem();
    if (!flightController || !planetSystem) return;
    if (!isInteractionEnabled() || flightController.isFlying()) return;

    const hitId = pickPlanet(event.clientX, event.clientY);
    planetSystem.setSelectedPlanet(hitId || null);
    if (onTargetUpdate) {
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      onTargetUpdate(hitId ? planetSystem.getSelectedTargetProjection(camera, cw, ch) : null);
    }
    onSelectPlanet?.(hitId || null);
  };

  rendererDom.addEventListener('pointerdown', handlePointerDown);
  rendererDom.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUpOrCancel);
  window.addEventListener('pointercancel', handlePointerUpOrCancel);
  rendererDom.addEventListener('click', handleClick);

  const dispose = () => {
    activePointers.clear();
    rendererDom.removeEventListener('pointerdown', handlePointerDown);
    rendererDom.removeEventListener('wheel', handleWheel);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUpOrCancel);
    window.removeEventListener('pointercancel', handlePointerUpOrCancel);
    rendererDom.removeEventListener('click', handleClick);
  };

  return {
    clearHover,
    dispose,
  };
}
