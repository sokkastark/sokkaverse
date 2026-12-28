import React from 'react';
import { motion } from 'framer-motion';

const ArrivalScene = ({ content, sectorCode, onAdvance }) => (
  <div className="fc-scene fc-split-scene fc-arrival">
    <div className="fc-copy-zone">
      <div className="fc-scene-kicker-row">
        <span className="fc-kicker-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.7" />
            <circle cx="12" cy="12" r="3" fill="currentColor" />
          </svg>
        </span>
        <span className="fc-eyebrow">{content.eyebrow}</span>
      </div>

      <motion.h1
        className="fc-headline"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        {content.headline}
      </motion.h1>
      <p className="fc-classification">{content.classification}</p>

      <div className="fc-confirm-pill">
        <span className="fc-confirm-dot" aria-hidden="true" />
        <span>{content.confirmation}</span>
      </div>

      <div className="fc-telemetry-grid">
        {content.telemetry.map((item) => (
          <div key={item.label} className="fc-telemetry-cell">
            <span className="fc-telemetry-key">{item.label}</span>
            <strong className="fc-telemetry-val">{item.value}</strong>
          </div>
        ))}
      </div>

      <div className="fc-signal-prompt">
        <span>{content.prompt}</span>
        {onAdvance && (
          <button type="button" className="fc-inline-cta" onClick={onAdvance}>
            {content.ctaLabel} &rarr;
          </button>
        )}
      </div>
    </div>

    <div className="fc-reticle-zone" aria-hidden="true">
      <div className="fc-target-reticle">
        <span className="fc-ret-ring fc-ret-ring--outer" />
        <span className="fc-ret-ring fc-ret-ring--inner" />
        <span className="fc-ret-cross fc-ret-cross--h" />
        <span className="fc-ret-cross fc-ret-cross--v" />
        <span className="fc-ret-sweep" />
        <span className="fc-ret-label">{sectorCode} // ORBIT LOCKED</span>
      </div>
    </div>
  </div>
);

export default ArrivalScene;
