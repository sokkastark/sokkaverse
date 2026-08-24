import React, { useState } from 'react';

const optionStyle = {
  width: '100%',
  padding: '0.85rem 1rem',
  border: '1px solid #00ff66',
  background: 'rgba(0, 0, 0, 0.35)',
  color: '#00ff66',
  textAlign: 'left',
  fontFamily: "'Courier New', monospace",
  cursor: 'pointer',
};

const options = [
  { id: 'title', label: 'Title' },
  { id: 'text', label: 'Text' },
  { id: 'icon', label: 'Icon' },
];

function DesignVisaGame({ onSuccess }) {
  const [message, setMessage] = useState('');

  const handlePick = (optionId) => {
    if (optionId === 'title') {
      setMessage('You revealed what matters');
      window.setTimeout(() => {
        onSuccess();
      }, 800);
      return;
    }

    setMessage('Look deeper. The signal is stronger than the decoration.');
  };

  return (
    <div style={{ display: 'grid', gap: '0.9rem', width: '100%' }}>
      <p style={{ margin: 0, color: '#8affb0' }}>Choose the strongest signal to unlock Design Studio.</p>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {options.map((option) => (
          <button key={option.id} type="button" style={optionStyle} onClick={() => handlePick(option.id)}>
            {option.label}
          </button>
        ))}
      </div>
      {message && <p style={{ margin: 0, color: '#00ff66' }}>{message}</p>}
    </div>
  );
}

export default DesignVisaGame;
