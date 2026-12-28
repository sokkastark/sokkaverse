import React from 'react';

export const PixelReactorOrb = () => (
  <svg
    className="st-px-orb"
    viewBox="0 0 24 24"
    fill="none"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Outer glowing pixel circle */}
    <rect x="8" y="2" width="8" height="2" fill="#00e5ff" />
    <rect x="5" y="4" width="3" height="2" fill="#22d3ee" />
    <rect x="16" y="4" width="3" height="2" fill="#22d3ee" />
    <rect x="3" y="6" width="2" height="3" fill="#22d3ee" />
    <rect x="19" y="6" width="2" height="3" fill="#22d3ee" />
    <rect x="2" y="9" width="2" height="6" fill="#00e5ff" />
    <rect x="20" y="9" width="2" height="6" fill="#00e5ff" />
    <rect x="3" y="15" width="2" height="3" fill="#22d3ee" />
    <rect x="19" y="15" width="2" height="3" fill="#22d3ee" />
    <rect x="5" y="18" width="3" height="2" fill="#22d3ee" />
    <rect x="16" y="18" width="3" height="2" fill="#22d3ee" />
    <rect x="8" y="20" width="8" height="2" fill="#00e5ff" />
    {/* Inner dark core */}
    <rect x="5" y="6" width="14" height="12" fill="#061232" />
    {/* Stepped cyan triangle */}
    <rect x="11" y="6" width="2" height="2" fill="#a5f3fc" />
    <rect x="10" y="8" width="1" height="2" fill="#00e5ff" />
    <rect x="13" y="8" width="1" height="2" fill="#00e5ff" />
    <rect x="8" y="10" width="2" height="2" fill="#00e5ff" />
    <rect x="14" y="10" width="2" height="2" fill="#00e5ff" />
    <rect x="7" y="12" width="1" height="2" fill="#22d3ee" />
    <rect x="16" y="12" width="1" height="2" fill="#22d3ee" />
    <rect x="6" y="14" width="2" height="2" fill="#00e5ff" />
    <rect x="16" y="14" width="2" height="2" fill="#00e5ff" />
    <rect x="7" y="16" width="10" height="2" fill="#00e5ff" />
    {/* Center energy pixel */}
    <rect x="11" y="12" width="2" height="2" fill="#67e8f9" />
  </svg>
);

export const PixelWindowIcon = ({ kind }) => {
  if (kind === 'minimize') {
    return (
      <svg viewBox="0 0 12 12" fill="none" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="2" y="5" width="8" height="2" fill="currentColor" />
      </svg>
    );
  }
  if (kind === 'maximize') {
    return (
      <svg viewBox="0 0 12 12" fill="none" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="2" y="2" width="8" height="2" fill="currentColor" />
        <rect x="2" y="8" width="8" height="2" fill="currentColor" />
        <rect x="2" y="4" width="2" height="4" fill="currentColor" />
        <rect x="8" y="4" width="2" height="4" fill="currentColor" />
      </svg>
    );
  }
  if (kind === 'restore') {
    return (
      <svg viewBox="0 0 12 12" fill="none" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="4" y="1" width="7" height="2" fill="currentColor" />
        <rect x="9" y="3" width="2" height="5" fill="currentColor" />
        <rect x="1" y="4" width="7" height="2" fill="currentColor" />
        <rect x="1" y="9" width="7" height="2" fill="currentColor" />
        <rect x="1" y="6" width="2" height="3" fill="currentColor" />
        <rect x="6" y="6" width="2" height="3" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 12 12" fill="none" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="2" width="2" height="2" fill="currentColor" />
      <rect x="8" y="2" width="2" height="2" fill="currentColor" />
      <rect x="4" y="4" width="4" height="4" fill="currentColor" />
      <rect x="2" y="8" width="2" height="2" fill="currentColor" />
      <rect x="8" y="8" width="2" height="2" fill="currentColor" />
    </svg>
  );
};

export const PixelSendIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="10" y="2" width="4" height="2" fill="currentColor" />
    <rect x="7" y="4" width="7" height="2" fill="currentColor" />
    <rect x="4" y="6" width="9" height="2" fill="currentColor" />
    <rect x="2" y="8" width="9" height="2" fill="currentColor" />
    <rect x="6" y="10" width="4" height="2" fill="#22d3ee" />
    <rect x="8" y="12" width="3" height="2" fill="currentColor" />
    <rect x="6" y="11" width="2" height="2" fill="#a5f3fc" />
  </svg>
);

export const renderPixelRailIcon = (id) => {
  switch (id) {
    case 'comms':
      return (
        <svg viewBox="0 0 16 16" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="3" width="12" height="2" fill="currentColor" />
          <rect x="2" y="5" width="2" height="5" fill="currentColor" />
          <rect x="12" y="5" width="2" height="5" fill="currentColor" />
          <rect x="2" y="10" width="5" height="2" fill="currentColor" />
          <rect x="9" y="10" width="5" height="2" fill="currentColor" />
          <rect x="4" y="12" width="2" height="2" fill="currentColor" />
          <rect x="5" y="7" width="2" height="2" fill="#a5f3fc" />
          <rect x="8" y="7" width="2" height="2" fill="#a5f3fc" />
          <rect x="11" y="7" width="1" height="2" fill="#a5f3fc" />
        </svg>
      );
    case 'planets':
      return (
        <svg viewBox="0 0 16 16" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="6" y="3" width="4" height="2" fill="currentColor" />
          <rect x="4" y="5" width="8" height="6" fill="currentColor" opacity="0.28" />
          <rect x="4" y="5" width="2" height="6" fill="currentColor" />
          <rect x="10" y="5" width="2" height="6" fill="currentColor" />
          <rect x="6" y="11" width="4" height="2" fill="currentColor" />
          <rect x="1" y="9" width="3" height="2" fill="#67e8f9" />
          <rect x="4" y="7" width="8" height="2" fill="#67e8f9" />
          <rect x="12" y="5" width="3" height="2" fill="#67e8f9" />
        </svg>
      );
    case 'projects':
      return (
        <svg viewBox="0 0 16 16" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="6" y="2" width="4" height="2" fill="currentColor" />
          <rect x="4" y="4" width="2" height="2" fill="currentColor" />
          <rect x="10" y="4" width="2" height="2" fill="currentColor" />
          <rect x="2" y="5" width="2" height="6" fill="currentColor" />
          <rect x="12" y="5" width="2" height="6" fill="currentColor" />
          <rect x="4" y="6" width="8" height="2" fill="currentColor" />
          <rect x="7" y="8" width="2" height="6" fill="currentColor" />
          <rect x="4" y="11" width="2" height="2" fill="currentColor" />
          <rect x="10" y="11" width="2" height="2" fill="currentColor" />
          <rect x="6" y="12" width="4" height="2" fill="currentColor" />
        </svg>
      );
    case 'gallery':
      return (
        <svg viewBox="0 0 16 16" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="3" width="12" height="2" fill="currentColor" />
          <rect x="2" y="11" width="12" height="2" fill="currentColor" />
          <rect x="2" y="5" width="2" height="6" fill="currentColor" />
          <rect x="12" y="5" width="2" height="6" fill="currentColor" />
          <rect x="5" y="6" width="2" height="2" fill="#a5f3fc" />
          <rect x="7" y="8" width="4" height="2" fill="currentColor" />
          <rect x="5" y="9" width="6" height="2" fill="currentColor" />
        </svg>
      );
    case 'docs':
      return (
        <svg viewBox="0 0 16 16" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="3" width="5" height="2" fill="currentColor" />
          <rect x="9" y="3" width="5" height="2" fill="currentColor" />
          <rect x="2" y="5" width="2" height="7" fill="currentColor" />
          <rect x="7" y="5" width="2" height="7" fill="currentColor" />
          <rect x="12" y="5" width="2" height="7" fill="currentColor" />
          <rect x="2" y="12" width="12" height="2" fill="currentColor" />
          <rect x="5" y="7" width="1" height="2" fill="#67e8f9" />
          <rect x="10" y="7" width="1" height="2" fill="#67e8f9" />
        </svg>
      );
    case 'settings':
      return (
        <svg viewBox="0 0 16 16" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="7" y="1" width="2" height="2" fill="currentColor" />
          <rect x="7" y="13" width="2" height="2" fill="currentColor" />
          <rect x="1" y="7" width="2" height="2" fill="currentColor" />
          <rect x="13" y="7" width="2" height="2" fill="currentColor" />
          <rect x="3" y="3" width="2" height="2" fill="currentColor" />
          <rect x="11" y="3" width="2" height="2" fill="currentColor" />
          <rect x="3" y="11" width="2" height="2" fill="currentColor" />
          <rect x="11" y="11" width="2" height="2" fill="currentColor" />
          <rect x="5" y="5" width="6" height="2" fill="currentColor" />
          <rect x="5" y="9" width="6" height="2" fill="currentColor" />
          <rect x="5" y="7" width="2" height="2" fill="currentColor" />
          <rect x="9" y="7" width="2" height="2" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
};

export const PixelChassisLights = () => (
  <div className="st-px-chassis" aria-hidden="true">
    <span className="st-px-lamp st-px-lamp--top-l" />
    <span className="st-px-lamp st-px-lamp--top-c" />
    <span className="st-px-lamp st-px-lamp--top-r" />
    <span className="st-px-lamp st-px-lamp--bot-l" />
    <span className="st-px-lamp st-px-lamp--bot-c" />
    <span className="st-px-lamp st-px-lamp--bot-r" />
    <span className="st-px-lamp st-px-lamp--side-tl" />
    <span className="st-px-lamp st-px-lamp--side-bl" />
    <span className="st-px-lamp st-px-lamp--side-tr" />
    <span className="st-px-lamp st-px-lamp--side-br" />
    <span className="st-px-bumper st-px-bumper--left" />
    <span className="st-px-bumper st-px-bumper--right" />
  </div>
);
