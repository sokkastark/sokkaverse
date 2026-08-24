import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';

import FilmStripGallery from '../../../universes/FilmStripGallery';
import { cinematicOverlayContent, cinematicScenes } from './CinematicData';
import '../../../universes/CinematicMind.css';

const CinematicPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const { scrollXProgress } = useScroll({ container: scrollRef });
  const bgX = useTransform(scrollXProgress, [0, 1], ['0%', '-40%']);
  const midX = useTransform(scrollXProgress, [0, 1], ['0%', '-80%']);
  const frontX = useTransform(scrollXProgress, [0, 1], ['0%', '-120%']);

  return (
    <div className="cinematic-container">
      <motion.div className="parallax-layer bg" style={{ x: bgX }} />
      <motion.div className="parallax-layer mid" style={{ x: midX }} />
      <motion.div className="parallax-layer front" style={{ x: frontX }} />

      <div className="cinematic-reel" ref={scrollRef}>
        {cinematicScenes.map((scene) => (
          <section key={scene.id} className={scene.className}>
            <h1>{scene.title}</h1>
            <p>{scene.description}</p>
            {scene.hasGallery && <FilmStripGallery />}
          </section>
        ))}
      </div>

      <motion.div
        className="director-overlay"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <p className="overlay-label">{cinematicOverlayContent.label}</p>
        <p className="overlay-text">{cinematicOverlayContent.text}</p>
      </motion.div>

      <motion.button
        className="cinematic-back-btn"
        onClick={() => navigate('/')}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        {cinematicOverlayContent.backLabel}
      </motion.button>
    </div>
  );
};

export default CinematicPage;
