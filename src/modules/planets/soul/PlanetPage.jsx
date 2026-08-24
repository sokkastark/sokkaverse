import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useAnimation } from 'framer-motion';

import { soulThemeConfig } from './data/content';

const SkyOrb = ({ type, timeProgress }) => {
  const yArcProgress = Math.sin(timeProgress * Math.PI);
  const yFinal = type === 'sun' ? yArcProgress * -80 : yArcProgress * -40;
  const xFinal = timeProgress * 100;
  const isVisible =
    (type === 'sun' && timeProgress < 0.8 && timeProgress > 0.3) ||
    (type === 'moon' && (timeProgress >= 0.8 || timeProgress <= 0.3));

  return (
    <motion.div
      className={`sky-orb ${type}`}
      style={{
        position: 'absolute',
        left: type === 'sun' ? '-10vw' : '40vw',
        top: '100vh',
        transform: 'translate(-50%, -50%)',
        opacity: isVisible ? 1 : 0,
      }}
      animate={{
        x: type === 'sun' ? `${xFinal}vw` : `calc(${xFinal}vw - 60vw)`,
        y: `${yFinal}vh`,
        opacity: isVisible ? 1 : 0,
      }}
      transition={{ duration: 120, ease: 'linear' }}
    />
  );
};

const GroundLayer = () => {
  return (
    <div className="ground-layer">
      <motion.div className="pixel-grass"></motion.div>
      <motion.div className="pixel-tree"></motion.div>
      <motion.div className="pixel-flower"></motion.div>
    </div>
  );
};

const PlanetPage = () => {
  const navigate = useNavigate();
  const [timeProgress, setTimeProgress] = useState(soulThemeConfig.initialTimeProgress);
  const [theme, setTheme] = useState(soulThemeConfig.initialTheme);
  const controls = useAnimation();

  useEffect(() => {
    let startTime;
    let animationId;

    const animateTime = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = (elapsed % soulThemeConfig.duration) / soulThemeConfig.duration;
      setTimeProgress(progress);

      if (progress > 0.3 && progress < 0.7) {
        setTheme('day');
        controls.start({ background: soulThemeConfig.dayBackground });
      } else {
        setTheme('night');
        controls.start({ background: soulThemeConfig.nightBackground });
      }

      animationId = requestAnimationFrame(animateTime);
    };

    animationId = requestAnimationFrame(animateTime);
    return () => cancelAnimationFrame(animationId);
  }, [controls]);

  return (
    <motion.div
      className={`garden-container ${theme}`}
      animate={controls}
      transition={{ duration: 2, ease: 'easeInOut' }}
      initial={{ opacity: 0 }}
      exit={{ opacity: 0 }}
    >
      <SkyOrb type="sun" timeProgress={timeProgress} />
      <SkyOrb type="moon" timeProgress={timeProgress} />

      <div className="garden-content">
        <h1>{soulThemeConfig.title}</h1>
        <p>{soulThemeConfig.subtitle}</p>
      </div>

      <GroundLayer />

      <button className="garden-back-btn" onClick={() => navigate('/')}>
        {soulThemeConfig.backLabel}
      </button>
    </motion.div>
  );
};

export default PlanetPage;
