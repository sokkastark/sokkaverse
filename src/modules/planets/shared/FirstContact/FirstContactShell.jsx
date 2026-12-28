import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import {
  getCockpitAssetUrl,
  isCockpitAssetReady,
} from '../../../../core/navigation/preloadFirstContact';
import { useAppState } from '../../../../core/state/appState';
import AccessDecisionScene from './AccessDecisionScene';
import ArrivalScene from './ArrivalScene';
import CockpitFrameOverlay from './CockpitFrameOverlay';
import CockpitHudOverlay from './CockpitHudOverlay';
import DimensionsScene from './DimensionsScene';
import { HoloDeckFrame } from './HoloDeckFrame';
import OrbitalPixelSpaceStage from './OrbitalPixelSpaceStage';
import OrbitalSpaceStage from './OrbitalSpaceStage';
import SceneNavigation from './SceneNavigation';
import SecurityScene from './SecurityScene';
import TransmissionScene from './TransmissionScene';
import WorldIntroScene from './WorldIntroScene';
import './FirstContact.css';
import './FirstContactScenes.css';
import './FirstContactAlertScenes.css';
import './FirstContactThemes.css';
import './FirstContactPixel2D.css';

const FirstContactShell = ({
  theme = 'cyan',
  enable2DPixel = true,
  meta,
  scenes,
  contentMap,
  planetMeta,
  createPlanet,
  planetPose,
  nebulaPalette,
  onReturnToSokkaverse,
  onApplyForVisa,
}) => {
  const { state } = useAppState();
  const isPixel2D = Boolean(enable2DPixel && state.viewMode === '2d');
  const cockpitUrl = getCockpitAssetUrl(isPixel2D);
  const [cockpitReady, setCockpitReady] = useState(() => isCockpitAssetReady(cockpitUrl));
  const [sceneIndex, setSceneIndex] = useState(0);

  useEffect(() => {
    if (isCockpitAssetReady(cockpitUrl)) {
      setCockpitReady(true);
      return undefined;
    }
    setCockpitReady(false);
    const guardTimer = window.setTimeout(() => setCockpitReady(true), 1600);
    return () => window.clearTimeout(guardTimer);
  }, [cockpitUrl]);
  const [direction, setDirection] = useState(1);
  const [visaRequested, setVisaRequested] = useState(false);
  const [hoveredMonitor, setHoveredMonitor] = useState(null);

  const activeScene = scenes[sceneIndex];

  const goToScene = useCallback(
    (nextIndex) => {
      if (nextIndex < 0 || nextIndex >= scenes.length || nextIndex === sceneIndex) return;
      setDirection(nextIndex > sceneIndex ? 1 : -1);
      setVisaRequested(false);
      setSceneIndex(nextIndex);
    },
    [sceneIndex, scenes.length]
  );

  const handlePrev = useCallback(() => goToScene(sceneIndex - 1), [goToScene, sceneIndex]);
  const handleNext = useCallback(() => goToScene(sceneIndex + 1), [goToScene, sceneIndex]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev]);

  const handleVisaClick = useCallback(() => {
    if (onApplyForVisa) {
      onApplyForVisa();
      return;
    }
    setVisaRequested(true);
  }, [onApplyForVisa]);

  const renderActiveScene = () => {
    const sceneContent = contentMap[activeScene.id];
    switch (activeScene.id) {
      case 'security':
        return <SecurityScene content={sceneContent} onAdvance={handleNext} />;
      case 'arrival':
        return <ArrivalScene content={sceneContent} sectorCode={meta.sectorCode} onAdvance={handleNext} />;
      case 'transmission':
        return <TransmissionScene content={sceneContent} sectorCode={meta.sectorCode} theme={theme} />;
      case 'intro':
        return <WorldIntroScene content={sceneContent} sectorCode={meta.sectorCode} />;
      case 'dimensions':
        return <DimensionsScene content={sceneContent} listLabel={`${meta.destination} Dimensions`} />;
      case 'decision':
        return (
          <AccessDecisionScene
            content={sceneContent}
            sectorCode={meta.sectorCode}
            visaRequested={visaRequested}
            onReturnToSokkaverse={onReturnToSokkaverse}
            onApplyForVisa={handleVisaClick}
            onResetVisaNotice={() => setVisaRequested(false)}
          />
        );
      default:
        return null;
    }
  };

  const themeClass =
    theme === 'emerald'
      ? 'fc-theme-emerald'
      : theme === 'indigo'
      ? 'fc-theme-indigo'
      : theme === 'research'
      ? 'fc-theme-research'
      : theme === 'lab'
      ? 'fc-theme-lab'
      : 'fc-theme-cyan';

  return (
    <div
      className={`fc-cockpit-layout ${themeClass} ${isPixel2D ? 'is-pixel-2d' : ''} ${
        !cockpitReady ? 'is-awaiting-frame' : ''
      } ${activeScene.isAlert ? 'is-alert-mode' : ''} ${hoveredMonitor ? 'is-monitor-hover' : ''}`.trim()}
    >
      {isPixel2D ? (
        <OrbitalPixelSpaceStage
          activeSceneId={activeScene.id}
          planetMeta={planetMeta}
          nebulaPalette={nebulaPalette}
        />
      ) : (
        <OrbitalSpaceStage
          activeSceneId={activeScene.id}
          planetMeta={planetMeta}
          createPlanet={createPlanet}
          planetPose={planetPose}
          nebulaPalette={nebulaPalette}
        />
      )}

      <CockpitFrameOverlay
        activeSceneId={activeScene.id}
        visaRequested={visaRequested}
        isPixel2D={isPixel2D}
        onFrameReady={() => setCockpitReady(true)}
        onReturnToSokkaverse={onReturnToSokkaverse}
        onApplyForVisa={handleVisaClick}
        onHoverChange={setHoveredMonitor}
      />

      <div className="fc-windshield-stage">
        <CockpitHudOverlay
          meta={meta}
          scenes={scenes}
          currentIndex={sceneIndex}
          onSelectScene={goToScene}
          activeScene={activeScene}
          theme={theme}
          isPixel2D={isPixel2D}
        />

        <div className="fc-holo-deck-shell">
          <span className={`fc-caliper fc-caliper--tl ${activeScene.isAlert ? 'is-alert' : ''}`} aria-hidden="true" />
          <span className={`fc-caliper fc-caliper--tr ${activeScene.isAlert ? 'is-alert' : ''}`} aria-hidden="true" />
          <span className={`fc-caliper fc-caliper--bl ${activeScene.isAlert ? 'is-alert' : ''}`} aria-hidden="true" />
          <span className={`fc-caliper fc-caliper--br ${activeScene.isAlert ? 'is-alert' : ''}`} aria-hidden="true" />

          <main
            className={`fc-holo-deck fc-holo-deck--${activeScene.id} ${activeScene.isAlert ? 'is-alert' : ''}`}
            aria-label={`Scene ${activeScene.number}: ${activeScene.fullTitle}`}
          >
            <HoloDeckFrame isAlert={Boolean(activeScene.isAlert)} isPixel2D={isPixel2D} theme={theme} />
            <div className={`fc-holo-scanbeam ${activeScene.isAlert ? 'is-alert-sweep' : ''}`} aria-hidden="true" />
            <div className="fc-scene-viewport">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeScene.id}
                  className="fc-scene-motion"
                  initial={{ opacity: 0, x: direction > 0 ? 16 : -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction > 0 ? -16 : 16 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {renderActiveScene()}
                </motion.div>
              </AnimatePresence>
            </div>

            <SceneNavigation
              scenes={scenes}
              currentIndex={sceneIndex}
              onPrev={handlePrev}
              onNext={handleNext}
            />
          </main>
        </div>
      </div>
    </div>
  );
};

export default FirstContactShell;
