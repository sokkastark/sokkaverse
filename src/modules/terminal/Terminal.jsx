import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { processCommand } from '../../core/ai/aiEngine';
import { navigate as navigateWithEngine } from '../../core/navigation/navigationEngine';
import { useAppState } from '../../core/state/appState';
import {
  BOOT_LINES,
  CloseIcon,
  HoloVisorOutline,
  MaximizeIcon,
  MinimizeIcon,
  NeuralReactorOrb,
  RailDirectoryOverlay,
  renderRailIcon,
  RestoreIcon,
  SendPlaneIcon,
  SpectrumWaveform,
  TERMINAL_NAV_ITEMS,
  TerminalLoader,
  TypingLine,
  WELCOME_LINES,
} from './TerminalChrome';
import {
  PixelReactorOrb,
  PixelSendIcon,
  PixelWindowIcon,
  renderPixelRailIcon,
} from './TerminalPixelChrome';
import { PixelArmorHull } from './PixelArmorHull';
import './Terminal.css';
import './TerminalBoot.css';
import './TerminalPixel2D.css';

function Terminal({
  isPixel2D = false,
  onClose,
  onMinimize,
  onToggleMaximize,
  isMaximized = false,
  isMinimized = false,
  loadProgress = 100,
  loadStageLabel = 'Sokkaverse universe connected',
  envRevealed = true,
  skipBoot = false,
  onRevealStart,
  onWelcomeComplete,
  onNavigateTarget,
}) {
  const routerNavigate = useNavigate();
  const { updateState } = useAppState();
  const [activeNav, setActiveNav] = useState('comms');
  const [bootStage, setBootStage] = useState(skipBoot ? 'ready' : 'init');
  const [shellReady, setShellReady] = useState(skipBoot);
  const [bootLine, setBootLine] = useState(skipBoot ? 3 : 0);
  const [connectedLineReady, setConnectedLineReady] = useState(skipBoot);
  const [connectedTyped, setConnectedTyped] = useState(skipBoot);
  const [welcomeStep, setWelcomeStep] = useState(skipBoot ? 4 : -1);
  const [command, setCommand] = useState('');
  const [terminalOutput, setTerminalOutput] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const streamRef = useRef(null);
  const inputRef = useRef(null);
  const stickToBottomRef = useRef(true);
  const processTimerRef = useRef(0);
  const lastSubmitRef = useRef({ text: '', at: 0 });
  const revealFiredRef = useRef(skipBoot);
  const welcomeFiredRef = useRef(skipBoot);
  const prevSkipBootRef = useRef(skipBoot);

  useEffect(() => () => {
    if (processTimerRef.current) window.clearTimeout(processTimerRef.current);
  }, []);

  const isInputActive = skipBoot || welcomeStep >= 4;

  // Sync only when skipBoot transitions after initial mount
  useEffect(() => {
    const prev = prevSkipBootRef.current;
    prevSkipBootRef.current = skipBoot;
    if (prev === skipBoot) return;

    if (skipBoot) {
      setBootStage('ready');
      setShellReady(true);
      setBootLine(3);
      setConnectedLineReady(true);
      setConnectedTyped(true);
      setWelcomeStep(4);
      revealFiredRef.current = true;
      welcomeFiredRef.current = true;
    } else {
      setBootStage('ready');
      setShellReady(true);
      setBootLine(0);
      setConnectedLineReady(false);
      setConnectedTyped(false);
      setWelcomeStep(-1);
      revealFiredRef.current = false;
      welcomeFiredRef.current = false;
    }
  }, [skipBoot]);

  // Stage 1: Multi-step HUD shell materialization from pure black on initial mount
  useEffect(() => {
    if (skipBoot) return undefined;
    const tOutline = window.setTimeout(() => setBootStage('outline'), 60);
    const tShell = window.setTimeout(() => setBootStage('shell'), 520);
    const tInterior = window.setTimeout(() => setBootStage('interior'), 1040);
    const tReady = window.setTimeout(() => {
      setBootStage('ready');
      setShellReady(true);
    }, 1520);
    return () => {
      window.clearTimeout(tOutline);
      window.clearTimeout(tShell);
      window.clearTimeout(tInterior);
      window.clearTimeout(tReady);
    };
  }, [skipBoot]);

  // Stage 2 -> 3: Trigger 3D universe progressive reveal alongside loader line
  useEffect(() => {
    if (skipBoot || !shellReady || bootLine < 3 || revealFiredRef.current) return;
    revealFiredRef.current = true;
    onRevealStart?.();
  }, [skipBoot, shellReady, bootLine, onRevealStart]);

  // Stage 3 -> 4: Show "Sokkaverse universe connected" AFTER 100%, then welcome lines
  useEffect(() => {
    if (skipBoot || !shellReady || bootLine < 3) return undefined;
    if (loadProgress >= 100 && envRevealed && !connectedLineReady) {
      const tConn = window.setTimeout(() => setConnectedLineReady(true), 140);
      return () => window.clearTimeout(tConn);
    }
    if (connectedTyped && welcomeStep < 0) {
      const tWelcome = window.setTimeout(() => setWelcomeStep(0), 220);
      return () => window.clearTimeout(tWelcome);
    }
    return undefined;
  }, [skipBoot, shellReady, bootLine, loadProgress, envRevealed, connectedLineReady, connectedTyped, welcomeStep]);

  useEffect(() => {
    if (skipBoot || welcomeStep < 4 || welcomeFiredRef.current) return undefined;
    welcomeFiredRef.current = true;
    window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 40);
    const timer = window.setTimeout(() => onWelcomeComplete?.(), 320);
    return () => window.clearTimeout(timer);
  }, [skipBoot, welcomeStep, onWelcomeComplete]);

  useEffect(() => {
    const el = streamRef.current;
    if (!el) return undefined;
    if (stickToBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
    if (typeof MutationObserver === 'undefined') return undefined;
    const observer = new MutationObserver(() => {
      if (stickToBottomRef.current && streamRef.current) {
        streamRef.current.scrollTop = streamRef.current.scrollHeight;
      }
    });
    observer.observe(el, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [shellReady, bootLine, connectedLineReady, connectedTyped, welcomeStep, loadProgress, terminalOutput, isProcessing, activeNav]);

  const handleStreamScroll = () => {
    const el = streamRef.current;
    if (!el) return;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight <= 36;
  };

  const executeCommandText = (rawText) => {
    const inputCommand = rawText.trim();
    const now = Date.now();
    if (!inputCommand || isProcessing) return;
    if (lastSubmitRef.current.text === inputCommand && now - lastSubmitRef.current.at < 700) return;

    lastSubmitRef.current = { text: inputCommand, at: now };
    stickToBottomRef.current = true;
    setActiveNav('comms');
    setCommand('');
    setIsProcessing(true);

    let result;
    try {
      result = processCommand(inputCommand);
    } catch {
      result = {
        message: 'Sokka-AI telemetry error. Please retry your query.',
        action: 'none',
      };
    }

    if (processTimerRef.current) window.clearTimeout(processTimerRef.current);
    processTimerRef.current = window.setTimeout(() => {
      processTimerRef.current = 0;
      const uid = Date.now();
      if (result.action === 'clear') {
        setTerminalOutput([{ id: `${uid}-a`, prefix: '>', text: result.message, isUser: false }]);
        setIsProcessing(false);
        return;
      }

      if (result.action === 'ui_close' || result.action === 'ui_minimize' || result.action === 'ui_maximize' || result.action === 'ui_restore') {
        setTerminalOutput((prev) => [
          ...prev,
          { id: `${uid}-q`, prefix: '>>', text: inputCommand, isUser: true },
          { id: `${uid}-a`, prefix: '>', text: result.message, isUser: false },
        ]);
        setIsProcessing(false);
        if (result.action === 'ui_close') onClose?.();
        else if (result.action === 'ui_minimize') onMinimize?.();
        else if (result.action === 'ui_maximize' && !isMaximized) onToggleMaximize?.();
        else if (result.action === 'ui_restore' && isMaximized) onToggleMaximize?.();
        return;
      }

      const appended = [
        { id: `${uid}-q`, prefix: '>>', text: inputCommand, isUser: true },
        { id: `${uid}-a`, prefix: '>', text: result.message, isUser: false },
      ];

      if (result.action === 'navigate' && result.navTarget) {
        if (typeof onNavigateTarget === 'function') {
          const navOutcome = onNavigateTarget(result.navTarget.id);
          if (navOutcome && navOutcome.ok === false && navOutcome.reason) {
            appended.push({ id: `${uid}-n`, prefix: '!', text: navOutcome.reason, isUser: false });
          }
        } else if (result.navTarget.route) {
          navigateWithEngine(result.navTarget.route, routerNavigate, updateState);
        }
      }

      setTerminalOutput((prev) => [...prev, ...appended]);
      setIsProcessing(false);
    }, 180);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') executeCommandText(command);
  };

  return (
    <div
      className={`st-console ${isPixel2D ? 'is-pixel-2d' : ''} ${skipBoot ? 'is-reopen' : ''} ${isMaximized ? 'is-maximized' : ''} ${isMinimized ? 'is-minimized' : ''}`.trim()}
      data-boot-stage={bootStage}
      aria-hidden={isMinimized}
    >
      <svg className="st-boot-wire" viewBox="0 0 940 500" preserveAspectRatio="none" aria-hidden="true">
        <polygon
          className="st-boot-wire-path"
          pathLength="100"
          points="48,4 270,4 294,20 650,20 672,4 904,4 934,34 934,424 902,456 44,456 14,426 14,40"
        />
      </svg>
      <div className="st-boot-brackets" aria-hidden="true">
        <span /><span /><span /><span />
      </div>

      <span className="st-caliper st-caliper--tl" aria-hidden="true" />
      <span className="st-caliper st-caliper--tr" aria-hidden="true" />
      <span className="st-caliper st-caliper--bl" aria-hidden="true" />
      <span className="st-caliper st-caliper--br" aria-hidden="true" />

      <span className="st-side-flare st-side-flare--left" aria-hidden="true" />
      <span className="st-side-flare st-side-flare--right" aria-hidden="true" />
      <span className="st-edge-flare st-edge-flare--top" aria-hidden="true" />

      {/* Main Sculpted Pixel Hull (2D) or Holographic Visor (3D) */}
      {isPixel2D && <PixelArmorHull />}
      <div className="st-glass-shell">
        {!isPixel2D && <HoloVisorOutline />}
        <span className="st-border-shimmer" aria-hidden="true" />

        {/* Header Bar */}
        <div className="st-header">
          <div className="st-header-left">
            {isPixel2D ? <PixelReactorOrb /> : <NeuralReactorOrb active={isProcessing || bootStage !== 'ready'} />}
            <div className="st-brand-copy">
              <h2 className="st-header-title">SOKKA-AI CONSOLE</h2>
              <span className="st-header-sub">COMMS // MULTIVERSE AI</span>
            </div>
          </div>

          <div className="st-bridge-telemetry" aria-hidden="true">
            <span>SV-01 CORE</span>
            <b>//</b>
            <span>{isMaximized ? 'CMD BRIDGE' : 'HUD LINK'}</span>
          </div>

          <div className="st-header-right">
            <div className="st-status-capsule">
              <span className="st-link-label">LINK:</span>
              <span className={`st-link-pill ${isProcessing || !envRevealed || loadProgress < 100 ? 'is-syncing' : ''}`}>
                <span className="st-link-dot" aria-hidden="true" />
                <span>{isProcessing ? 'SYNC' : loadProgress < 100 || !envRevealed ? 'BOOT' : 'ACTIVE'}</span>
              </span>
            </div>

            <div className="st-window-controls" role="group" aria-label="Terminal Window Controls">
              {onMinimize && (
                <button
                  type="button"
                  className="st-win-btn"
                  onClick={onMinimize}
                  aria-label="Minimize Sokka-AI Terminal"
                  title="Minimize"
                >
                  {isPixel2D ? <PixelWindowIcon kind="minimize" /> : <MinimizeIcon />}
                </button>
              )}
              {onToggleMaximize && (
                <button
                  type="button"
                  className="st-win-btn"
                  onClick={onToggleMaximize}
                  aria-label={isMaximized ? 'Restore Sokka-AI Terminal Size' : 'Maximize Sokka-AI Terminal'}
                  title={isMaximized ? 'Restore' : 'Maximize'}
                >
                  {isPixel2D ? (
                    <PixelWindowIcon kind={isMaximized ? 'restore' : 'maximize'} />
                  ) : isMaximized ? (
                    <RestoreIcon />
                  ) : (
                    <MaximizeIcon />
                  )}
                </button>
              )}
              {onClose && (
                <button
                  type="button"
                  className="st-win-btn st-win-btn--close"
                  onClick={onClose}
                  aria-label="Close Sokka-AI Terminal"
                  title="Close"
                >
                  {isPixel2D ? <PixelWindowIcon kind="close" /> : <CloseIcon />}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Two-Column Holographic Workspace */}
        <div className="st-workspace">
          <nav className="st-nav-rail" aria-label="Terminal Navigation">
            {TERMINAL_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`st-rail-btn ${activeNav === item.id ? 'is-active' : ''}`}
                onClick={() => setActiveNav(item.id)}
                title={item.title}
                aria-label={item.label}
                aria-pressed={activeNav === item.id}
              >
                {isPixel2D ? renderPixelRailIcon(item.id) : renderRailIcon(item.id)}
                <span className="st-rail-code">{item.code}</span>
              </button>
            ))}
          </nav>

          <div className="st-main-col">
            <div className="st-stream-bar">
              <button
                type="button"
                className="st-stream-title"
                onClick={() => setActiveNav('comms')}
                aria-label="Terminal tab"
              >
                <span className="st-stream-pip" aria-hidden="true" />
                <span>NEURAL TERMINAL // V2</span>
              </button>
              <span aria-hidden="true">
                {isProcessing ? 'TX // COMPUTING' : 'STREAM // ONLINE'}
              </span>
            </div>

            <div className="st-output-panel">
              <span className="st-output-spine" aria-hidden="true" />
              <span className="st-output-ruler" aria-hidden="true" />

              <div ref={streamRef} className="st-output-stream" onScroll={handleStreamScroll}>
                {activeNav !== 'comms' ? (
                  <RailDirectoryOverlay
                    activeNav={activeNav}
                    onRunQuickCommand={executeCommandText}
                    onBackToComms={() => setActiveNav('comms')}
                  />
                ) : (
                  <>
                    {shellReady &&
                      BOOT_LINES.map(
                        (line, idx) =>
                          bootLine >= idx && (
                            <TypingLine
                              key={line}
                              text={line}
                              speed={6}
                              instant={skipBoot}
                              onDone={() => setBootLine((prev) => (prev === idx ? idx + 1 : prev))}
                            />
                          )
                      )}
                    {shellReady && bootLine >= 3 && (
                      <TerminalLoader
                        progress={skipBoot ? 100 : loadProgress}
                        stageLabel={skipBoot ? 'Sokkaverse universe connected' : loadStageLabel}
                      />
                    )}
                    {shellReady && bootLine >= 3 && connectedLineReady && (
                      <TypingLine
                        text="Sokkaverse universe connected"
                        speed={12}
                        instant={skipBoot}
                        className="st-line--welcome"
                        onDone={() => setConnectedTyped(true)}
                      />
                    )}
                    {WELCOME_LINES.map(
                      (line, idx) =>
                        welcomeStep >= idx && (
                          <TypingLine
                            key={line}
                            text={line}
                            speed={13}
                            instant={skipBoot}
                            className={idx === 0 ? 'st-line--initialized' : 'st-line--welcome'}
                            withCursor={terminalOutput.length === 0 && !isProcessing && idx === WELCOME_LINES.length - 1}
                            onDone={() => setWelcomeStep((prev) => (prev === idx ? idx + 1 : prev))}
                          />
                        )
                    )}
                    {terminalOutput.map((entry, idx) => (
                      <TypingLine
                        key={entry.id}
                        prefix={entry.prefix}
                        text={entry.text}
                        speed={entry.isUser ? 4 : 10}
                        withCursor={!isProcessing && idx === terminalOutput.length - 1 && !entry.isUser}
                      />
                    ))}
                    {isProcessing && (
                      <div className="st-line st-line--processing">
                        <span className="st-line-prefix is-cyan">&gt;</span>
                        <span className="st-line-text">Processing telemetry query...</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detached Floating Command Blade */}
      <div className={`st-input-box ${isInputActive ? 'is-active' : 'is-standby'}`}>
        <SpectrumWaveform active={isProcessing || Boolean(command.trim())} />
        <div className="st-input-wrap">
          <input
            ref={inputRef}
            type="text"
            className="st-input-field"
            value={command}
            onChange={(event) => setCommand(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!isInputActive}
            placeholder={
              isInputActive
                ? 'Ask about Sokka Stark, projects, or open any planet...'
                : 'Awaiting OS initialization...'
            }
            aria-label="Sokka-AI command input"
            autoFocus={isInputActive}
          />
        </div>
        <button
          type="button"
          className={`st-send-btn ${command.trim() ? 'is-ready' : ''}`}
          onClick={() => executeCommandText(command)}
          disabled={!isInputActive || !command.trim() || isProcessing}
          aria-label="Send command"
          title="Send command"
        >
          {isPixel2D ? <PixelSendIcon /> : <SendPlaneIcon />}
        </button>
      </div>
    </div>
  );
}

export default Terminal;
