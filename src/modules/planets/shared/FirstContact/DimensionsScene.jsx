import React from 'react';
import { motion } from 'framer-motion';

const DimensionsScene = ({ content, listLabel = 'World Dimensions' }) => {
  const isFive = content.dimensions.length > 3;

  return (
    <div className={`fc-scene fc-dimensions ${isFive ? 'is-five' : ''}`}>
      <motion.div
        className="fc-dim-header"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
        <span className="fc-eyebrow">{content.eyebrow}</span>
        <div className="fc-dim-narrative">
          {content.leadParagraphs.map((line) => (
            <p key={line}>{line}</p>
          ))}
          {content.closingLine && <p className="fc-dim-closing">{content.closingLine}</p>}
        </div>
      </motion.div>

      <div
        className={`fc-dim-cards ${isFive ? 'fc-dim-cards--five' : ''}`}
        role="list"
        aria-label={listLabel}
      >
        {content.dimensions.map((dim, idx) => (
          <motion.article
            key={dim.id}
            role="listitem"
            className={`fc-dim-card fc-dim-card--${dim.accent}`}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: 0.06 + idx * 0.06,
              duration: 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <span className="fc-dim-code">{dim.code}</span>
            <h2 className="fc-dim-title">{dim.title}</h2>
            <p className="fc-dim-sub">{dim.subtitle}</p>
            <p className="fc-dim-desc">{dim.description}</p>
          </motion.article>
        ))}
      </div>
    </div>
  );
};

export default DimensionsScene;
