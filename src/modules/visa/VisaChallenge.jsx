import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAppState } from '../../core/state/appState';

const bootLines = [
  'Initializing planetary gateway...',
  'Scanning entity...',
  'Unauthorized access detected.',
];

const validationLines = [
  'Analyzing response...',
  'Pattern recognized.',
  'Design perception validated.',
];

const planetDestinationMap = {
  design: '/design',
};

const baseButtonStyle = {
  padding: '0.85rem 1rem',
  border: '1px solid rgba(0, 255, 102, 0.65)',
  borderRadius: '10px',
  background: 'rgba(3, 20, 10, 0.72)',
  color: '#00ff66',
  fontFamily: "'Courier New', monospace",
  fontSize: '0.95rem',
  cursor: 'pointer',
  transition: 'transform 140ms ease, box-shadow 180ms ease, border-color 180ms ease, background-color 180ms ease',
};

const stageLabelStyle = {
  margin: 0,
  color: '#8affb0',
  fontSize: '0.8rem',
  letterSpacing: '0.18em',
  textTransform: 'uppercase',
};

const lineStyle = (visible) => ({
  margin: 0,
  opacity: visible ? 1 : 0,
  transform: visible ? 'translateY(0)' : 'translateY(8px)',
  transition: 'opacity 320ms ease, transform 320ms ease',
});

function VisaChallenge() {
  const { planet } = useParams();
  const navigate = useNavigate();
  const { updateState } = useAppState();
  const [stage, setStage] = useState('boot');
  const [bootIndex, setBootIndex] = useState(0);
  const [validationIndex, setValidationIndex] = useState(0);
  const [gameFeedback, setGameFeedback] = useState('');
  const [hoveredButton, setHoveredButton] = useState('');
  const hasNavigatedRef = useRef(false);

  const destinationPath = useMemo(() => {
    return planetDestinationMap[planet] || '/';
  }, [planet]);

  useEffect(() => {
    updateState({
      systemMode: 'visa',
      currentPlanet: planet || null,
    });
    // Intentionally keyed to planet only so the visa screen does not
    // keep re-applying state and canceling timed transitions.
  }, [planet]);

  useEffect(() => {
    if (stage !== 'boot') {
      return undefined;
    }

    if (bootIndex < bootLines.length) {
      const timer = window.setTimeout(() => {
        setBootIndex((current) => current + 1);
      }, 600);

      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      setStage('instruction');
    }, 500);

    return () => window.clearTimeout(timer);
  }, [bootIndex, stage]);

  useEffect(() => {
    if (stage !== 'validation') {
      return undefined;
    }

    if (validationIndex < validationLines.length) {
      const timer = window.setTimeout(() => {
        setValidationIndex((current) => current + 1);
      }, 600);

      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      setStage('success');
    }, 500);

    return () => window.clearTimeout(timer);
  }, [stage, validationIndex]);

  useEffect(() => {
    if (stage !== 'success') return;
    if (hasNavigatedRef.current) return;

    const timer = window.setTimeout(() => {
      if (hasNavigatedRef.current) return;

      hasNavigatedRef.current = true;
      updateState({
        systemMode: 'idle',
        currentPlanet: planet || null,
        lastVisitedPlanet: planet || null,
      });

      window.setTimeout(() => {
        navigate(destinationPath, { replace: true });
      }, 0);
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [destinationPath, navigate, planet, stage, updateState]);

  const handleReturn = () => {
    updateState({ systemMode: 'idle' });
    window.setTimeout(() => {
      navigate('/', { replace: true });
    }, 0);
  };

  const handleGameChoice = (choice) => {
    if (choice === 'title') {
      setGameFeedback('Signal confirmed. Hierarchy detected.');
      window.setTimeout(() => {
        setStage('validation');
      }, 700);
      return;
    }

    if (choice === 'text') {
      setGameFeedback('Text carries meaning, but the entry point comes first.');
      return;
    }

    setGameFeedback('Icon detected. Symbol is secondary to structure.');
  };

  const getInteractiveButtonStyle = (buttonId) => ({
    ...baseButtonStyle,
    boxShadow:
      hoveredButton === buttonId ? '0 0 18px rgba(0, 255, 102, 0.24)' : '0 0 0 rgba(0, 255, 102, 0)',
    borderColor: hoveredButton === buttonId ? '#00ff66' : 'rgba(0, 255, 102, 0.65)',
    backgroundColor: hoveredButton === buttonId ? 'rgba(6, 32, 18, 0.95)' : 'rgba(3, 20, 10, 0.72)',
    transform: hoveredButton === buttonId ? 'translateY(-1px)' : 'translateY(0)',
  });

  const renderBootStage = () => {
    return (
      <>
        <p style={stageLabelStyle}>boot</p>
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {bootLines.map((line, index) => (
            <p key={line} style={lineStyle(index < bootIndex)}>
              {line}
            </p>
          ))}
        </div>
      </>
    );
  };

  const renderInstructionStage = () => {
    return (
      <>
        <p style={stageLabelStyle}>instruction</p>
        <p style={{ ...lineStyle(true), color: '#d7ffe6' }}>
          To access Design Studio, you must pass a perception test.
        </p>
        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            style={getInteractiveButtonStyle('begin')}
            onMouseEnter={() => setHoveredButton('begin')}
            onMouseLeave={() => setHoveredButton('')}
            onMouseDown={() => setHoveredButton('begin')}
            onMouseUp={() => setHoveredButton('begin')}
            onClick={() => setStage('game')}
          >
            Begin Authorization
          </button>
        </div>
      </>
    );
  };

  const renderGameStage = () => {
    return (
      <>
        <p style={stageLabelStyle}>game</p>
        <p style={{ ...lineStyle(true), color: '#d7ffe6' }}>Select the element that defines visual hierarchy.</p>
        <div style={{ display: 'grid', gap: '0.8rem' }}>
          {['Title', 'Text', 'Icon'].map((label) => {
            const buttonId = label.toLowerCase();

            return (
              <button
                key={label}
                type="button"
                style={{ ...getInteractiveButtonStyle(buttonId), textAlign: 'left' }}
                onMouseEnter={() => setHoveredButton(buttonId)}
                onMouseLeave={() => setHoveredButton('')}
                onMouseDown={() => setHoveredButton(buttonId)}
                onMouseUp={() => setHoveredButton(buttonId)}
                onClick={() => handleGameChoice(buttonId)}
              >
                {label}
              </button>
            );
          })}
        </div>
        {gameFeedback && <p style={{ ...lineStyle(true), color: '#00ff66' }}>{gameFeedback}</p>}
      </>
    );
  };

  const renderValidationStage = () => {
    return (
      <>
        <p style={stageLabelStyle}>validation</p>
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {validationLines.map((line, index) => (
            <p key={line} style={lineStyle(index < validationIndex)}>
              {line}
            </p>
          ))}
        </div>
      </>
    );
  };

  const renderSuccessStage = () => {
    return (
      <>
        <p style={stageLabelStyle}>success</p>
        <p style={{ ...lineStyle(true), color: '#d7ffe6' }}>Access granted.</p>
        <p style={{ ...lineStyle(true), color: '#00ff66' }}>Preparing Design Studio...</p>
      </>
    );
  };

  const renderStage = () => {
    if (stage === 'boot') {
      return renderBootStage();
    }

    if (stage === 'instruction') {
      return renderInstructionStage();
    }

    if (stage === 'game') {
      return renderGameStage();
    }

    if (stage === 'validation') {
      return renderValidationStage();
    }

    return renderSuccessStage();
  };

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        boxSizing: 'border-box',
        background:
          'radial-gradient(circle at top, rgba(17, 45, 28, 0.35), rgba(7, 8, 10, 0.96) 42%), #050607',
        color: '#00ff66',
        fontFamily: "'Courier New', monospace",
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '760px',
          minHeight: '420px',
          display: 'grid',
          gridTemplateRows: '1fr auto',
          gap: '1.25rem',
          padding: '1.75rem',
          borderRadius: '18px',
          border: '1px solid rgba(0, 255, 102, 0.4)',
          background: 'linear-gradient(180deg, rgba(7, 11, 9, 0.94), rgba(0, 0, 0, 0.86))',
          boxShadow: '0 0 32px rgba(0, 255, 102, 0.14), inset 0 0 24px rgba(0, 255, 102, 0.06)',
        }}
      >
        <div style={{ display: 'grid', alignContent: 'center', gap: '1rem' }}>{renderStage()}</div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <p style={{ margin: 0, color: '#6ee596', fontSize: '0.88rem' }}>planet: {planet || 'unknown'} | gateway: active</p>
          <button
            type="button"
            style={getInteractiveButtonStyle('return')}
            onMouseEnter={() => setHoveredButton('return')}
            onMouseLeave={() => setHoveredButton('')}
            onMouseDown={() => setHoveredButton('return')}
            onMouseUp={() => setHoveredButton('return')}
            onClick={handleReturn}
          >
            Return to Universe
          </button>
        </div>
      </div>
    </div>
  );
}

export default VisaChallenge;
