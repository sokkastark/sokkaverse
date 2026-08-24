import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

import { processCommand } from '../../core/ai/aiEngine';
import { navigate as navigateWithEngine } from '../../core/navigation/navigationEngine';
import { useAppState } from '../../core/state/appState';

const terminalPrompt = 'System Ready. Ask anything about Sokkanathan (Sokka Stark):';

const TypingLine = ({ text, speed = 45, onComplete, withCursor = false }) => {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, index));
      index += 1;

      if (index > text.length) {
        clearInterval(interval);
        setDone(true);

        if (onComplete) {
          onComplete();
        }
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, onComplete]);

  return (
    <div className="terminal-line">
      {displayed}
      {withCursor && done && <span className="blink-cursor">|</span>}
    </div>
  );
};

const TerminalLoader = ({ duration = 6, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [bar, setBar] = useState('[----------]');

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      const next = Math.min(Math.floor((elapsed / duration) * 100), 100);
      const completedBars = Math.floor(next / 10);
      const loaderBar = `[${'#'.repeat(completedBars)}${'-'.repeat(10 - completedBars)}]`;

      setProgress(next);
      setBar(loaderBar);

      if (next >= 100) {
        clearInterval(interval);

        if (onComplete) {
          onComplete();
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [duration, onComplete]);

  return <div className="terminal-line">{`Loading multiverse gateways ${bar} ${progress}%`}</div>;
};

function Terminal() {
  const routerNavigate = useNavigate();
  const { updateState } = useAppState();
  const [step, setStep] = useState(0);
  const [command, setCommand] = useState('');
  const [terminalOutput, setTerminalOutput] = useState([]);

  useEffect(() => {
    let timer;

    if (step === 0) {
      timer = setTimeout(() => setStep(1), 'Initializing Sokkaverse OS...'.length * 45 + 500);
    } else if (step === 1) {
      timer = setTimeout(() => setStep(2), 6000);
    } else if (step === 2) {
      timer = setTimeout(() => setStep(3), terminalPrompt.length * 45 + 500);
    } else if (step === 3) {
      setStep(4);
    }

    return () => clearTimeout(timer);
  }, [step]);

  const handleCommand = (event) => {
    if (event.key === 'Enter') {
      const inputCommand = command.trim();
      const result = processCommand(inputCommand);

      setTerminalOutput((previousOutput) => [...previousOutput, `>> ${command}`, result.message]);
      setCommand('');

      if (result.action === 'navigate' && result.target) {
        navigateWithEngine(result.target, routerNavigate, updateState);
      }
    }
  };

  return (
    <motion.div
      className="terminal"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      {step >= 0 && <TypingLine text="Initializing Sokkaverse OS..." speed={45} />}
      {step >= 1 && <TerminalLoader duration={6} />}
      {step >= 2 && <TypingLine text={terminalPrompt} speed={45} withCursor={true} />}
      {step >= 3 &&
        terminalOutput.map((line, index) => <TypingLine key={index} text={line} speed={10} />)}
      {step >= 3 && (
        <motion.div
          className="command-input-container"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <span className="prompt">{'>>'}</span>
          <input
            type="text"
            className="command-input"
            value={command}
            onChange={(event) => setCommand(event.target.value)}
            onKeyDown={handleCommand}
            autoFocus
          />
        </motion.div>
      )}
    </motion.div>
  );
}

export default Terminal;
