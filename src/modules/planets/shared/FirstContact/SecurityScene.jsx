import React from 'react';
import { motion } from 'framer-motion';

const SecurityScene = ({ content, onAdvance }) => (
  <div className="fc-scene fc-split-scene fc-security" role="alert">
    <motion.div
      className="fc-copy-zone fc-sec-pane"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.24 }}
    >
      <div className="fc-sec-alert-banner">
        <div className="fc-sec-shield" aria-hidden="true">
          <svg className="fc-sec-svg" viewBox="0 0 120 120" fill="none">
            <polygon
              points="60,10 108,36 108,84 60,110 12,84 12,36"
              stroke="currentColor"
              strokeWidth="2.8"
              fill="rgba(244, 63, 94, 0.16)"
            />
            <line x1="60" y1="36" x2="60" y2="68" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" />
            <circle cx="60" cy="83" r="3.8" fill="currentColor" />
          </svg>
        </div>

        <div className="fc-sec-headings">
          <span className="fc-eyebrow fc-eyebrow--alert">{content.eyebrow}</span>
          <h1 className="fc-alert-title">{content.alertTitle}</h1>
          <p className="fc-alert-sub">{content.restrictedTitle}</p>
        </div>
      </div>

      <motion.div
        className="fc-sec-box"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.22 }}
      >
        {content.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </motion.div>

      <div className="fc-signal-prompt">
        <span className="fc-sec-code">{content.code}</span>
        {onAdvance && content.ctaLabel && (
          <button type="button" className="fc-inline-cta fc-inline-cta--alert" onClick={onAdvance}>
            {content.ctaLabel} &rarr;
          </button>
        )}
      </div>
    </motion.div>

    <div className="fc-reticle-zone" aria-hidden="true">
      <div className="fc-target-reticle is-alert">
        <span className="fc-ret-ring fc-ret-ring--outer" />
        <span className="fc-ret-ring fc-ret-ring--inner" />
        <span className="fc-ret-cross fc-ret-cross--h" />
        <span className="fc-ret-cross fc-ret-cross--v" />
        <span className="fc-ret-label">{content.reticleLabel || 'INTERCEPT // ACCESS DENIED'}</span>
      </div>
    </div>
  </div>
);

export default SecurityScene;
