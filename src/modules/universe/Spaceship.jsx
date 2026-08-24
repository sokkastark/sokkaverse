import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import shipImage from '../../assets/images/spaceship.png';

const Spaceship = ({ destination, onArrival }) => {
  const [isFlying, setIsFlying] = useState(false);
  const [position, setPosition] = useState({
    x: window.innerWidth - 40,
    y: window.innerHeight - 100,
  });
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (destination) {
      const dx = destination.x - position.x;
      const dy = destination.y - position.y;
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      setRotation(angle);
      setIsFlying(true);
    }
  }, [destination]);

  const flyingTransition = {
    type: 'tween',
    duration: 5.5,
    ease: 'easeInOut',
    onComplete: () => {
      setIsFlying(false);
      setPosition(destination);

      if (onArrival) {
        onArrival();
      }
    },
  };

  const hoverAnimation = {
    y: [0, -5, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
  };

  const fireEffectVariants = {
    hidden: { opacity: 0, scale: 0.5 },
    visible: { opacity: [0, 1, 0.5, 0], scale: [0.5, 1, 1, 1.5] },
  };

  return (
    <AnimatePresence>
      <motion.div
        className="spaceship-container"
        initial={position}
        animate={isFlying ? { x: destination.x, y: destination.y, rotate: rotation } : { ...hoverAnimation, rotate: rotation }}
        transition={isFlying ? flyingTransition : hoverAnimation.transition}
        style={{ originX: 0.5, originY: 0.5 }}
      >
        <img src={shipImage} alt="Spaceship" className="spaceship-image" />

        {isFlying && (
          <motion.div
            className="fire-effect2"
            variants={fireEffectVariants}
            initial="hidden"
            animate="visible"
            transition={{
              duration: 0.8,
              repeat: Infinity,
              repeatType: 'loop',
            }}
          >
            {'\u{1F525}'}
          </motion.div>
        )}
        {isFlying && (
          <motion.div
            className="fire-effect1"
            variants={fireEffectVariants}
            initial="hidden"
            animate="visible"
            transition={{
              duration: 0.8,
              repeat: Infinity,
              repeatType: 'loop',
            }}
          >
            {'\u{1F525}'}
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default Spaceship;
