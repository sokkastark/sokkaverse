import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

import { externalPortals } from '../../data/externalPortals';
import { planets } from '../../data/planets';

function computeViewportCoords(rawX, rawY, vw, vh) {
  if (vw >= 1360 && vh >= 720) {
    return { x: rawX, y: rawY };
  }
  const xRatio = Math.max(0, Math.min(1, rawX / 1380));
  const yRatio = Math.max(0, Math.min(1, rawY / 720));
  const minX = 36;
  const maxX = Math.max(minX + 40, vw - 106);
  const minY = 58;
  const maxY = Math.max(minY + 40, vh - 138);
  return {
    x: Math.round(minX + xRatio * (maxX - minX)),
    y: Math.round(minY + yRatio * (maxY - minY)),
  };
}

const SPACE_STATION_GATEWAY = {
  id: 'space-station',
  kind: 'space-station',
  label: 'Space Station',
  color: '#38bdf8',
  initialX: 900,
  initialY: 660,
  image: 'space-station-2d.png',
};

const Planets = ({ onPlanetClick, onPlanetHover, disabled = false, transitionStage = 'visible' }) => {
  const [viewport, setViewport] = useState(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1280,
    vh: typeof window !== 'undefined' ? window.innerHeight : 740,
  }));

  useEffect(() => {
    const syncViewport = () => {
      setViewport({ vw: window.innerWidth || 1280, vh: window.innerHeight || 740 });
    };
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

  const renderTargets = useMemo(
    () => [...planets, ...externalPortals.filter((p) => Boolean(p.image)), SPACE_STATION_GATEWAY],
    []
  );

  const floatSpecs = useMemo(
    () =>
      renderTargets.map((_, idx) => ({
        drift: ((idx % 2 === 0 ? 1 : -1) * (8 + (idx * 3) % 7)),
        duration: 8.5 + (idx % 3) * 1.6,
        staggerDelay: idx * 0.08,
      })),
    [renderTargets]
  );

  const isLeaving = transitionStage === 'leaving';

  return (
    <div className="planets-container">
      {renderTargets.map((planet, index) => {
        const spec = floatSpecs[index];
        const pos = computeViewportCoords(planet.initialX, planet.initialY, viewport.vw, viewport.vh);
        const isPortal = planet.kind === 'external-portal';
        const isStation = planet.kind === 'space-station';
        return (
          <motion.div
            key={planet.id}
            data-planet-id={planet.id}
            className={`planet ${isPortal ? 'planet--external-portal' : ''} ${isStation ? 'planet--space-station' : ''}`.trim()}
            initial={{ x: pos.x, y: pos.y, opacity: 0, scale: 0.84 }}
            animate={
              isLeaving
                ? {
                    x: pos.x,
                    y: pos.y,
                    opacity: 0,
                    scale: 0.86,
                    transition: { duration: 0.34, delay: (renderTargets.length - 1 - index) * 0.04, ease: 'easeIn' },
                  }
                : {
                    x: pos.x,
                    opacity: 1,
                    scale: 1,
                    y: [pos.y, pos.y + spec.drift, pos.y],
                    transition: {
                      opacity: { duration: 0.44, delay: spec.staggerDelay, ease: 'easeOut' },
                      scale: { duration: 0.44, delay: spec.staggerDelay, ease: 'easeOut' },
                      y: {
                        duration: spec.duration,
                        repeat: Infinity,
                        repeatType: 'reverse',
                        ease: 'easeInOut',
                        delay: spec.staggerDelay,
                      },
                    },
                  }
            }
            whileHover={disabled ? undefined : { scale: 1.1, boxShadow: `0 0 25px ${planet.color}` }}
            onMouseEnter={() => { if (!disabled) onPlanetHover?.(planet.id); }}
            onMouseLeave={() => onPlanetHover?.(null)}
            onClick={() => {
              if (!disabled) {
                onPlanetClick?.(planet.id, { x: pos.x, y: pos.y });
              }
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}${planet.image.replace(/^\//, '')}`}
              alt={planet.label}
              className="planet-image"
              style={
                isPortal
                  ? { transform: 'scale(0.9)', transformOrigin: 'center' }
                  : isStation
                    ? { transform: 'scale(1.77)', transformOrigin: 'center' }
                    : undefined
              }
            />
            <span className="planet-label">{planet.label}</span>
          </motion.div>
        );
      })}
    </div>
  );
};

export default Planets;
