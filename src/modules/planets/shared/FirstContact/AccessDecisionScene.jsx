import React from 'react';
import { motion } from 'framer-motion';

const AccessDecisionScene = ({
  content,
  sectorCode,
  visaRequested = false,
  onReturnToSokkaverse,
  onApplyForVisa,
  onResetVisaNotice,
}) => {
  if (visaRequested) {
    return (
      <div className="fc-scene fc-split-scene fc-decision fc-decision--staged">
        <div className="fc-copy-zone">
          <span className="fc-eyebrow">{content.eyebrow}</span>
          <motion.div
            className="fc-staged-panel"
            role="status"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22 }}
          >
            <span className="fc-confirm-dot" aria-hidden="true" />
            <h1 className="fc-headline fc-headline--tx">{content.pendingNotice.title}</h1>
            <p className="fc-staged-body">{content.pendingNotice.body}</p>
            <div className="fc-staged-actions">
              <button type="button" className="fc-inline-cta" onClick={onResetVisaNotice}>
                &larr; {content.pendingNotice.backLabel}
              </button>
              <button type="button" className="fc-nav-btn fc-nav-btn--prev" onClick={onReturnToSokkaverse}>
                {content.returnOption.title}
              </button>
            </div>
          </motion.div>
        </div>
        <div className="fc-reticle-zone" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="fc-scene fc-split-scene fc-decision">
      <div className="fc-copy-zone">
        <span className="fc-eyebrow">{content.eyebrow}</span>
        <h1 className="fc-headline fc-headline--tx">{content.title}</h1>
        {content.subtitleLines ? (
          <div className="fc-classification">
            {content.subtitleLines.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        ) : (
          <p className="fc-classification">{content.subtitle}</p>
        )}

        <div className="fc-decision-cards">
          <motion.button
            type="button"
            className="fc-decision-card fc-decision-card--return"
            onClick={onReturnToSokkaverse}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.03, duration: 0.16 }}
          >
            <span className="fc-decision-tag">OPTION 01 // DEPART ORBIT</span>
            <strong className="fc-decision-title">{content.returnOption.title}</strong>
            <span className="fc-decision-desc">{content.returnOption.description}</span>
          </motion.button>

          <motion.button
            type="button"
            className="fc-decision-card fc-decision-card--apply"
            onClick={onApplyForVisa}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06, duration: 0.16 }}
          >
            <span className="fc-decision-tag fc-decision-tag--amber">OPTION 02 // PLANETARY ADMINISTRATION</span>
            <strong className="fc-decision-title">{content.applyOption.title}</strong>
            <span className="fc-decision-desc">{content.applyOption.description}</span>
          </motion.button>
        </div>
      </div>

      <div className="fc-reticle-zone" aria-hidden="true">
        <div className="fc-target-reticle">
          <span className="fc-ret-ring fc-ret-ring--outer" />
          <span className="fc-ret-ring fc-ret-ring--inner" />
          <span className="fc-ret-cross fc-ret-cross--h" />
          <span className="fc-ret-cross fc-ret-cross--v" />
          <span className="fc-ret-label">{sectorCode ? `${sectorCode} // MONITORS ARMED` : 'CONSOLE MONITORS ARMED'}</span>
        </div>
      </div>
    </div>
  );
};

export default AccessDecisionScene;
