import React from 'react';
import { motion } from 'framer-motion';

const TransmissionScene = ({ content, sectorCode, theme = 'cyan' }) => {
  const strokeStart =
    theme === 'emerald'
      ? '#10d898'
      : theme === 'indigo'
      ? '#818cf8'
      : theme === 'research'
      ? '#38bdf8'
      : theme === 'lab'
      ? '#22d3ee'
      : '#00e5ff';
  const strokeEnd =
    theme === 'emerald'
      ? '#38bdf8'
      : theme === 'indigo'
      ? '#38bdf8'
      : theme === 'research'
      ? '#8b5cf6'
      : theme === 'lab'
      ? '#f59e0b'
      : '#a855f7';
  const innerStroke =
    theme === 'emerald'
      ? '#a7f3d0'
      : theme === 'indigo'
      ? '#c7d2fe'
      : theme === 'research'
      ? '#bae6fd'
      : theme === 'lab'
      ? '#fde68a'
      : '#c4b5fd';
  const fillTint =
    theme === 'emerald'
      ? 'rgba(16, 216, 152, 0.14)'
      : theme === 'indigo'
      ? 'rgba(129, 140, 248, 0.16)'
      : theme === 'research'
      ? 'rgba(56, 189, 248, 0.18)'
      : theme === 'lab'
      ? 'rgba(34, 211, 238, 0.16)'
      : 'rgba(56, 226, 255, 0.14)';

  return (
    <div className="fc-scene fc-transmission">
      <div className="fc-tx-header">
        <div className="fc-scene-kicker-row">
          <span className="fc-kicker-badge fc-kicker-badge--pulse" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M5 12a7 7 0 0 1 14 0M8.5 12a3.5 3.5 0 0 1 7 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <circle cx="12" cy="12" r="1.6" fill="currentColor" />
            </svg>
          </span>
          <span className="fc-eyebrow">{content.eyebrow}</span>
        </div>

        <div className="fc-waveform" aria-hidden="true">
          <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
        </div>
      </div>

      <div className="fc-split-scene fc-tx-body">
        <div className="fc-copy-zone">
          <motion.div
            className="fc-tx-title-row"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24 }}
          >
            <div className="fc-tx-hex" aria-hidden="true">
              <svg viewBox="0 0 40 40" fill="none">
                <polygon
                  points="20,2 36,11 36,29 20,38 4,29 4,11"
                  stroke={`url(#fcHexGrad_${theme})`}
                  strokeWidth="2.1"
                  fill={fillTint}
                />
                <polygon points="20,11 28,15.5 28,24.5 20,29 12,24.5 12,15.5" stroke={innerStroke} strokeWidth="1.4" />
                <defs>
                  <linearGradient id={`fcHexGrad_${theme}`} x1="4" y1="2" x2="36" y2="38">
                    <stop offset="0%" stopColor={strokeStart} />
                    <stop offset="100%" stopColor={strokeEnd} />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div>
              {content.subLabel && <span className="fc-dim-code">{content.subLabel}</span>}
              <h1 className="fc-headline fc-headline--tx">{content.title}</h1>
            </div>
          </motion.div>

          <motion.blockquote
            className={`fc-tx-quote ${content.paragraphs.length > 2 ? 'is-compact' : ''}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.24 }}
          >
            {content.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </motion.blockquote>

          <div className="fc-tx-footer">
            <span className="fc-confirm-dot" aria-hidden="true" />
            <span>{content.signalLabel}</span>
          </div>
        </div>

        <div className="fc-reticle-zone" aria-hidden="true">
          <div className="fc-target-reticle">
            <span className="fc-ret-ring fc-ret-ring--outer" />
            <span className="fc-ret-ring fc-ret-ring--inner" />
            <span className="fc-ret-cross fc-ret-cross--h" />
            <span className="fc-ret-cross fc-ret-cross--v" />
            <span className="fc-ret-label">{sectorCode} // OPEN CHANNEL</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransmissionScene;
