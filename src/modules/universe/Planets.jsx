import React from 'react';
import { motion } from 'framer-motion';

import { planets } from '../../data/planets';

const Planets = ({ onPlanetClick }) => {
  return (
    <div className="planets-container">
      {planets.map((planet, index) => (
        <motion.div
          key={planet.id}
          className="planet"
          initial={{ x: planet.initialX, y: planet.initialY, opacity: 0, scale: 0.8 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: [planet.initialY, planet.initialY + (Math.random() * 30 - 15), planet.initialY],
            transition: {
              duration: Math.random() * 5 + 8,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
              delay: index * 0.5 + 3,
            },
          }}
          whileHover={{ scale: 1.1, boxShadow: `0 0 25px ${planet.color}` }}
          onClick={() => onPlanetClick(planet.id, { x: planet.initialX, y: planet.initialY })}
        >
          <img src={planet.image} alt={planet.label} className="planet-image" />
          <span className="planet-label">{planet.label}</span>
        </motion.div>
      ))}
    </div>
  );
};

export default Planets;
