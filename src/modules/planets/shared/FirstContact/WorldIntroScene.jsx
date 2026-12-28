import React from 'react';
import { motion } from 'framer-motion';

const WorldIntroScene = ({ content, sectorCode }) => (
  <div className="fc-scene fc-split-scene fc-world-intro">
    <div className="fc-copy-zone">
      <div className="fc-scene-kicker-row">
        <span className="fc-kicker-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
            <path d="M4.5 12h15M12 4a11 11 0 0 1 0 16M12 4a11 11 0 0 0 0 16" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        </span>
        <span className="fc-eyebrow">{content.eyebrow}</span>
      </div>

      <motion.h1
        className="fc-headline fc-headline--tx"
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.24 }}
      >
        {content.title}
      </motion.h1>

      <motion.blockquote
        className="fc-tx-quote is-compact"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.24 }}
      >
        {content.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </motion.blockquote>

      {content.footerNote && (
        <div className="fc-tx-footer">
          <span className="fc-confirm-dot" aria-hidden="true" />
          <span>{content.footerNote}</span>
        </div>
      )}
    </div>

    <div className="fc-reticle-zone" aria-hidden="true">
      <div className="fc-target-reticle">
        <span className="fc-ret-ring fc-ret-ring--outer" />
        <span className="fc-ret-ring fc-ret-ring--inner" />
        <span className="fc-ret-cross fc-ret-cross--h" />
        <span className="fc-ret-cross fc-ret-cross--v" />
        <span className="fc-ret-sweep" />
        <span className="fc-ret-label">{content.reticleLabel || `${sectorCode} // WORLD BRIEF`}</span>
      </div>
    </div>
  </div>
);

export default WorldIntroScene;
