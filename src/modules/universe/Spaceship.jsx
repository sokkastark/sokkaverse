import React, { useEffect, useRef, useState } from 'react';

import shipImage from '../../assets/images/spaceship.png';

const getBottomRightPos = () => {
  if (typeof window === 'undefined') return { x: 1208, y: 576 };
  const compactLandscape = window.innerHeight <= 540 && window.innerWidth > window.innerHeight;
  return {
    x: Math.max(24, window.innerWidth - (compactLandscape ? 54 : 72)),
    y: Math.max(compactLandscape ? 74 : 120, window.innerHeight - (compactLandscape ? 92 : 144)),
  };
};

const shortestAngleDelta = (from, to) => ((((to - from) % 360) + 540) % 360) - 180;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const PixelThrusterFlame = () => (
  <svg className="spaceship-thruster" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="0" width="2" height="3" fill="#ffffff" />
    <rect x="8" y="0" width="2" height="3" fill="#ffffff" />
    <rect x="2" y="3" width="2" height="4" fill="#22d3ee" />
    <rect x="8" y="3" width="2" height="4" fill="#22d3ee" />
    <rect x="5" y="1" width="2" height="3" fill="#e0faff" />
    <rect x="5" y="4" width="2" height="4" fill="#38bdf8" />
    <rect x="2" y="7" width="1" height="3" fill="#0284c7" />
    <rect x="9" y="7" width="1" height="3" fill="#0284c7" />
    <rect x="5" y="8" width="2" height="3" fill="#fbbf24" />
  </svg>
);

const Spaceship = ({ destination, onArrival, onPhaseChange, transitionStage = 'visible' }) => {
  const shipRef = useRef(null);
  const canvasRef = useRef(null);
  const onArrivalRef = useRef(onArrival);
  const onPhaseRef = useRef(onPhaseChange);
  onArrivalRef.current = onArrival;
  onPhaseRef.current = onPhaseChange;

  const [isFlying, setIsFlying] = useState(false);

  // Sync canvas dimensions cleanly
  useEffect(() => {
    const syncSize = () => {
      const c = canvasRef.current;
      if (!c) return;
      c.width = window.innerWidth || 1280;
      c.height = window.innerHeight || 720;
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, []);

  // Main GPU transform + pixel particle wake animation loop
  useEffect(() => {
    let raf = 0;
    let alive = true;
    const isLeaving = transitionStage === 'leaving';

    const applyTransform = (x, y, rot = 0, scale = 1, opacity = 1) => {
      if (!shipRef.current) return;
      shipRef.current.style.transform = `translate3d(${(x - 17).toFixed(1)}px, ${(y - 17).toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      shipRef.current.style.opacity = String(opacity);
    };

    if (!destination) {
      setIsFlying(false);
      const start = performance.now();
      const ctx = canvasRef.current?.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      const isSuspended = () =>
        document.hidden || document.documentElement?.dataset?.sokkaHomeSuspended === '1';

      const tickIdle = (now) => {
        if (!alive || isSuspended()) {
          raf = 0;
          return;
        }
        const base = getBottomRightPos();
        const bobY = Math.sin((now - start) * 0.0018) * 5;
        applyTransform(base.x, base.y + bobY, 0, isLeaving ? 0.88 : 1, isLeaving ? 0 : 1);
        if (!isLeaving) {
          raf = window.requestAnimationFrame(tickIdle);
        }
      };
      const syncIdle = () => {
        if (!alive) return;
        if (isSuspended()) {
          if (raf) {
            window.cancelAnimationFrame(raf);
            raf = 0;
          }
        } else if (!raf && !isLeaving) {
          raf = window.requestAnimationFrame(tickIdle);
        }
      };
      syncIdle();
      document.addEventListener('visibilitychange', syncIdle);
      window.addEventListener('sokka:visibility-change', syncIdle);
      return () => {
        alive = false;
        if (raf) window.cancelAnimationFrame(raf);
        document.removeEventListener('visibilitychange', syncIdle);
        window.removeEventListener('sokka:visibility-change', syncIdle);
      };
    }

    // Resolve true visual center of target planet in viewport
    const startPos = getBottomRightPos();
    let endPos = { x: destination.x + 28, y: destination.y + 28 };
    if (destination.id) {
      const domPlanet = document.querySelector(`.planet[data-planet-id="${destination.id}"] .planet-image`);
      const rect = domPlanet?.getBoundingClientRect?.();
      if (rect && rect.width > 0) {
        endPos = { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
      }
    }

    // Build graceful sweeping Bezier arc bending outward above/away from straight chord
    const dx = endPos.x - startPos.x;
    const dy = endPos.y - startPos.y;
    const dist = Math.hypot(dx, dy) || 1;
    const midX = (startPos.x + endPos.x) * 0.5;
    const midY = (startPos.y + endPos.y) * 0.5;
    // Perpendicular offset arcing gracefully above center space
    const nx = -dy / dist;
    const ny = dx / dist;
    const bendSign = ny <= 0 ? 1 : -1;
    const arch = Math.min(210, Math.max(95, dist * 0.34)) * bendSign;
    const ctrl = { x: midX + nx * arch, y: Math.max(85, midY + ny * arch) };

    const initTangentX = ctrl.x - startPos.x;
    const initTangentY = ctrl.y - startPos.y;
    const startAngle = Math.atan2(initTangentY, initTangentX) * (180 / Math.PI) + 90;

    setIsFlying(true);
    onPhaseRef.current?.('launching');
    let phaseStage = 'launching';
    let arrivedSent = false;

    const particles = [];
    const rings = [];
    const PALETTE = ['#ffffff', '#a5f3fc', '#22d3ee', '#38bdf8', '#fbbf24'];

    const IGNITION_MS = 480;
    const BOOST_MS = 2350;
    const CAPTURE_MS = 560;
    const TOTAL_MS = IGNITION_MS + BOOST_MS + CAPTURE_MS;
    const t0 = performance.now();

    const tickFlight = (now) => {
      if (!alive) return;
      const elapsed = now - t0;
      const ctx = canvasRef.current?.getContext('2d');

      if (elapsed < IGNITION_MS) {
        const p = elapsed / IGNITION_MS;
        const rot = shortestAngleDelta(0, startAngle) * easeInOutCubic(p);
        const recoil = Math.sin(p * Math.PI) * 7;
        const jitterX = (Math.random() - 0.5) * 2.2;
        const jitterY = (Math.random() - 0.5) * 2.2;
        const rad = (rot * Math.PI) / 180;
        const sx = startPos.x - Math.sin(rad) * recoil + jitterX;
        const sy = startPos.y + Math.cos(rad) * recoil + jitterY;
        applyTransform(sx, sy, rot, 1 + p * 0.08, 1);

        if (particles.length < 36) {
          particles.push({
            x: sx - Math.sin(rad) * 14 + (Math.random() - 0.5) * 8,
            y: sy + Math.cos(rad) * 14 + (Math.random() - 0.5) * 8,
            vx: -Math.sin(rad) * (1.2 + Math.random() * 1.6),
            vy: Math.cos(rad) * (1.2 + Math.random() * 1.6),
            size: 3,
            life: 1,
            color: PALETTE[Math.floor(Math.random() * 4)],
          });
        }
      } else if (elapsed < IGNITION_MS + BOOST_MS) {
        const rawT = (elapsed - IGNITION_MS) / BOOST_MS;
        if (rawT > 0.25 && phaseStage !== 'hyperspace') {
          phaseStage = 'hyperspace';
          onPhaseRef.current?.('hyperspace');
        }
        const u = easeInOutCubic(rawT);
        const inv = 1 - u;
        const px = inv * inv * startPos.x + 2 * inv * u * ctrl.x + u * u * endPos.x;
        const py = inv * inv * startPos.y + 2 * inv * u * ctrl.y + u * u * endPos.y;
        const tx = 2 * inv * (ctrl.x - startPos.x) + 2 * u * (endPos.x - ctrl.x);
        const ty = 2 * inv * (ctrl.y - startPos.y) + 2 * u * (endPos.y - ctrl.y);
        const angle = Math.atan2(ty, tx) * (180 / Math.PI) + 90;
        const swell = 1.06 + Math.sin(u * Math.PI) * 0.22 - u * 0.26;

        applyTransform(px, py, angle, swell, 1);

        // Emit crisp twin-engine & wingtip pixel sparks
        const rad = (angle * Math.PI) / 180;
        const backX = -Math.sin(rad);
        const backY = Math.cos(rad);
        const wingX = Math.cos(rad) * 8;
        const wingY = Math.sin(rad) * 8;
        for (let k = 0; k < 2; k += 1) {
          const side = k === 0 ? 1 : -1;
          particles.push({
            x: px + backX * 14 + wingX * side * 0.6 + (Math.random() - 0.5) * 3,
            y: py + backY * 14 + wingY * side * 0.6 + (Math.random() - 0.5) * 3,
            vx: backX * (1.6 + Math.random() * 1.4),
            vy: backY * (1.6 + Math.random() * 1.4),
            size: Math.random() > 0.35 ? 4 : 3,
            life: 1,
            color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          });
        }
      } else {
        const capT = Math.min(1, (elapsed - IGNITION_MS - BOOST_MS) / CAPTURE_MS);
        if (phaseStage !== 'landing') {
          phaseStage = 'landing';
          onPhaseRef.current?.('landing');
          rings.push({ x: endPos.x, y: endPos.y, r: 8, alpha: 1 });
        }
        const tx = endPos.x - ctrl.x;
        const ty = endPos.y - ctrl.y;
        const finalAngle = Math.atan2(ty, tx) * (180 / Math.PI) + 90;
        const orbitScale = 0.8 - capT * 0.44;
        const orbitOpacity = capT > 0.62 ? Math.max(0, 1 - (capT - 0.62) / 0.38) : 1;
        applyTransform(endPos.x, endPos.y, finalAngle + capT * 18, orbitScale, orbitOpacity);
      }

      // Render crisp pixelated trajectory particles & arrival ring
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        for (let i = particles.length - 1; i >= 0; i -= 1) {
          const pt = particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.life -= 0.025;
          if (pt.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = Math.max(0, pt.life);
          ctx.fillStyle = pt.color;
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
        }
        for (let i = rings.length - 1; i >= 0; i -= 1) {
          const rg = rings[i];
          rg.r += 1.9;
          rg.alpha -= 0.028;
          if (rg.alpha <= 0) {
            rings.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = Math.max(0, rg.alpha);
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 2;
          ctx.strokeRect(Math.round(rg.x - rg.r), Math.round(rg.y - rg.r), Math.round(rg.r * 2), Math.round(rg.r * 2));
        }
        ctx.globalAlpha = 1;
      }

      if (elapsed >= TOTAL_MS) {
        if (!arrivedSent) {
          arrivedSent = true;
          onArrivalRef.current?.();
        }
        return;
      }

      raf = window.requestAnimationFrame(tickFlight);
    };

    raf = window.requestAnimationFrame(tickFlight);
    return () => {
      alive = false;
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [destination, transitionStage]);

  return (
    <>
      <canvas ref={canvasRef} className="spaceship-trail-canvas" aria-hidden="true" />
      <div ref={shipRef} className="spaceship-container">
        <img src={shipImage} alt="Spaceship" className="spaceship-image" />
        {isFlying && <PixelThrusterFlame />}
      </div>
    </>
  );
};

export default Spaceship;
