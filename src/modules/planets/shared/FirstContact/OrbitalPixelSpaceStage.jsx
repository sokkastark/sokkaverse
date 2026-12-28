import React, { useEffect, useRef } from 'react';

const SCENE_SCALE = {
  security: 1.08,
  arrival: 1.02,
  transmission: 0.96,
  intro: 0.91,
  dimensions: 0.86,
  decision: 0.95,
};

/**
 * Pixel-art space backdrop rendered behind the transparent SV-01 pixel cockpit
 * windshield in 2D View, using a coarse 240x135 pixelated starfield/nebula
 * canvas and the existing 2D planet sprite (`planetMeta.image`).
 */
const OrbitalPixelSpaceStage = ({ activeSceneId = 'security', planetMeta, nebulaPalette }) => {
  const canvasRef = useRef(null);
  const sceneIdRef = useRef(activeSceneId);
  const paletteRef = useRef(nebulaPalette);
  sceneIdRef.current = activeSceneId;
  paletteRef.current = nebulaPalette;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const W = 240;
    const H = 135;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const stars = Array.from({ length: 78 }, (_, idx) => ({
      x: (idx * 73 + 19) % W,
      y: (idx * 41 + 11) % H,
      size: idx % 9 === 0 ? 2 : 1,
      phase: idx * 0.65,
      color: idx % 5 === 0 ? '#67e8f9' : idx % 3 === 0 ? '#c4b5fd' : '#f8fafc',
    }));

    let raf = 0;
    let alive = true;
    const t0 = performance.now();

    const draw = (now) => {
      if (!alive) return;
      const t = (now - t0) * 0.001;
      const isAlert = sceneIdRef.current === 'security';
      ctx.imageSmoothingEnabled = false;

      // Deep space gradient bands (stepped horizontal pixel bands)
      for (let y = 0; y < H; y += 3) {
        const band = Math.floor((y / H) * 5);
        ctx.fillStyle = isAlert
          ? ['#08030c', '#120516', '#19061a', '#100412', '#06030a'][band]
          : ['#020514', '#050b24', '#091133', '#060b24', '#020512'][band];
        ctx.fillRect(0, y, W, 3);
      }

      // Stepped cosmic nebula pixel clusters behind right horizon
      const driftX = Math.round(Math.sin(t * 0.18) * 3);
      const driftY = Math.round(Math.cos(t * 0.14) * 2);
      const pal = paletteRef.current;
      const nebColor1 = isAlert ? 'rgba(244, 63, 94, 0.12)' : pal?.primary || 'rgba(139, 92, 246, 0.14)';
      const nebColor2 = isAlert ? 'rgba(251, 113, 133, 0.08)' : pal?.secondary || 'rgba(34, 211, 238, 0.1)';

      for (let i = 0; i < 6; i += 1) {
        ctx.fillStyle = i % 2 === 0 ? nebColor1 : nebColor2;
        const bx = 42 + i * 28 + driftX;
        const by = 22 + ((i * 19) % 58) + driftY;
        ctx.fillRect(bx, by, 34 - i * 2, 16);
        ctx.fillRect(bx + 6, by - 6, 20, 28);
      }

      // Twinkling crisp pixel stars
      for (const s of stars) {
        const alpha = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        const sx = (s.x + Math.round(t * 0.7)) % W;
        ctx.fillRect(sx, s.y, s.size, s.size);
      }
      ctx.globalAlpha = 1;

      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => {
      alive = false;
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const planetImg = planetMeta?.image
    ? `${import.meta.env.BASE_URL}${planetMeta.image.replace(/^\//, '')}`
    : `${import.meta.env.BASE_URL}03.png`;
  const scale = SCENE_SCALE[activeSceneId] || 1;
  const isAlert = activeSceneId === 'security';

  const haloColor = nebulaPalette?.primary || planetMeta?.atmosphereColor || '#38bdf8';

  return (
    <div
      className={`fc-space-stage is-pixel-2d ${isAlert ? 'is-alert' : ''}`}
      style={{ '--fc-px-accent': haloColor }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="fc-pixel-space-canvas" />
      <div
        className={`fc-pixel-planet-wrap ${isAlert ? 'is-alert' : ''}`}
        style={{ transform: `scale(${scale})` }}
      >
        <span className="fc-pixel-planet-halo" />
        <img src={planetImg} alt="" className="fc-pixel-planet-sprite" draggable={false} />
      </div>
    </div>
  );
};

export default OrbitalPixelSpaceStage;
