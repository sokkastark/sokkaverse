import React from 'react';

const SceneNavigation = ({ scenes, currentIndex, onPrev, onNext }) => {
  const currentScene = scenes[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === scenes.length - 1;

  return (
    <footer className="fc-nav-footer" aria-label="First Contact Scene Controls">
      <button
        type="button"
        className="fc-nav-btn fc-nav-btn--prev"
        onClick={onPrev}
        disabled={isFirst}
        aria-label="Previous Scene"
      >
        <span aria-hidden="true">&lsaquo;</span>
        <span>BACK</span>
      </button>

      <div className="fc-nav-center">
        <div className="fc-dot-track" aria-hidden="true">
          {scenes.map((scene, idx) => (
            <span
              key={scene.id}
              className={`fc-dot ${idx === currentIndex ? 'is-active' : ''} ${
                scene.isAlert && idx === currentIndex ? 'is-alert' : ''
              }`.trim()}
            />
          ))}
        </div>
        <span className="fc-step-counter" aria-live="polite">
          {currentScene.number} / 0{scenes.length}
        </span>
      </div>

      <button
        type="button"
        className={`fc-nav-btn fc-nav-btn--next ${currentScene.isAlert ? 'is-alert' : ''}`}
        onClick={onNext}
        disabled={isLast}
        aria-label="Next Scene"
      >
        <span>NEXT</span>
        <span aria-hidden="true">&rsaquo;</span>
      </button>
    </footer>
  );
};

export default SceneNavigation;
