import React, { useEffect, useRef } from 'react';

import { drawPixelLaunchHull } from './LaunchBarPixelCanvas';

export const PixelLaunchArmorHull = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    drawPixelLaunchHull(canvasRef.current);
  }, []);
  return (
    <canvas
      ref={canvasRef}
      width={228}
      height={58}
      className="lb-px-hull-canvas lb-px-hull-svg"
      aria-hidden="true"
    />
  );
};

/* Coarse 22x22 pixel dials matching the 3x grid inside the pod drums */
export const PixelLeftShipDialSvg = () => (
  <svg className="lb-px-dial-svg" viewBox="0 0 22 22" fill="none" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="10" y="3" width="2" height="3" fill="#e0faff" />
    <rect x="9" y="6" width="4" height="3" fill="#22d3ee" />
    <rect x="8" y="9" width="6" height="4" fill="#06b6d4" />
    <rect x="10" y="7" width="2" height="5" fill="#ffffff" />
    <rect x="5" y="12" width="3" height="3" fill="#00e5ff" />
    <rect x="14" y="12" width="3" height="3" fill="#00e5ff" />
    <rect x="4" y="14" width="2" height="3" fill="#0891b2" />
    <rect x="16" y="14" width="2" height="3" fill="#0891b2" />
    <rect x="9" y="13" width="4" height="3" fill="#22d3ee" />
    <rect x="10" y="16" width="2" height="3" fill="#a5f3fc" />
  </svg>
);

export const PixelRightPlanetDialSvg = ({ accentColor = '#00e5ff', locked = false }) => (
  <svg className="lb-px-dial-svg" viewBox="0 0 22 22" fill="none" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="8" y="6" width="6" height="2" fill={locked ? accentColor : '#22d3ee'} />
    <rect x="7" y="8" width="8" height="2" fill="#06b6d4" />
    <rect x="6" y="10" width="10" height="4" fill="#0284c7" />
    <rect x="7" y="14" width="8" height="2" fill="#0369a1" />
    <rect x="9" y="16" width="4" height="1" fill="#0c4a6e" />
    <rect x="3" y="13" width="3" height="1" fill="#67e8f9" />
    <rect x="5" y="12" width="4" height="1" fill="#a5f3fc" />
    <rect x="8" y="11" width="5" height="1" fill="#e0faff" />
    <rect x="12" y="10" width="4" height="1" fill="#a5f3fc" />
    <rect x="15" y="9" width="4" height="1" fill="#67e8f9" />
  </svg>
);

export const PixelCrosshairIcon = () => (
  <svg className="lb-center-reticle" viewBox="0 0 12 12" fill="none" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="5" y="1" width="2" height="3" fill="#00e5ff" />
    <rect x="5" y="8" width="2" height="3" fill="#00e5ff" />
    <rect x="1" y="5" width="3" height="2" fill="#00e5ff" />
    <rect x="8" y="5" width="3" height="2" fill="#00e5ff" />
    <rect x="3" y="2" width="6" height="1" fill="#22d3ee" />
    <rect x="3" y="9" width="6" height="1" fill="#22d3ee" />
    <rect x="2" y="3" width="1" height="6" fill="#22d3ee" />
    <rect x="9" y="3" width="1" height="6" fill="#22d3ee" />
    <rect x="5" y="5" width="2" height="2" fill="#a5f3fc" />
  </svg>
);

export const PixelSmallIcon = ({ kind }) => {
  switch (kind) {
    case 'speed':
      return (
        <svg viewBox="0 0 10 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="1" width="4" height="1" fill="currentColor" />
          <rect x="1" y="2" width="2" height="2" fill="currentColor" />
          <rect x="7" y="2" width="2" height="2" fill="currentColor" />
          <rect x="1" y="4" width="1" height="4" fill="currentColor" />
          <rect x="8" y="4" width="1" height="4" fill="currentColor" />
          <rect x="4" y="5" width="2" height="2" fill="#a5f3fc" />
          <rect x="5" y="3" width="2" height="2" fill="#a5f3fc" />
        </svg>
      );
    case 'distance':
      return (
        <svg viewBox="0 0 10 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="1" width="4" height="1" fill="currentColor" />
          <rect x="2" y="2" width="2" height="3" fill="currentColor" />
          <rect x="6" y="2" width="2" height="3" fill="currentColor" />
          <rect x="3" y="5" width="4" height="2" fill="currentColor" />
          <rect x="4" y="7" width="2" height="2" fill="currentColor" />
        </svg>
      );
    case 'fuel':
      return (
        <svg viewBox="0 0 10 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="1" width="4" height="8" fill="currentColor" />
          <rect x="3" y="2" width="2" height="2" fill="#030920" />
          <rect x="6" y="3" width="2" height="4" fill="#67e8f9" />
          <rect x="7" y="2" width="1" height="2" fill="currentColor" />
          <rect x="1" y="8" width="6" height="1" fill="currentColor" />
        </svg>
      );
    case 'radar':
      return (
        <svg viewBox="0 0 10 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="1" width="4" height="1" fill="currentColor" />
          <rect x="3" y="8" width="4" height="1" fill="currentColor" />
          <rect x="1" y="3" width="1" height="4" fill="currentColor" />
          <rect x="8" y="3" width="1" height="4" fill="currentColor" />
          <rect x="4" y="2" width="2" height="3" fill="#a5f3fc" />
          <rect x="4" y="4" width="3" height="2" fill="#a5f3fc" />
        </svg>
      );
    case 'signal':
      return (
        <svg viewBox="0 0 10 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="1" y="6" width="2" height="3" fill="currentColor" />
          <rect x="4" y="4" width="2" height="5" fill="currentColor" />
          <rect x="7" y="1" width="2" height="8" fill="#a5f3fc" />
        </svg>
      );
    case 'cube':
      return (
        <svg viewBox="0 0 10 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="1" width="4" height="1" fill="currentColor" />
          <rect x="1" y="2" width="8" height="2" fill="currentColor" />
          <rect x="1" y="4" width="2" height="4" fill="currentColor" />
          <rect x="7" y="4" width="2" height="4" fill="currentColor" />
          <rect x="4" y="4" width="2" height="5" fill="#a5f3fc" />
          <rect x="2" y="7" width="6" height="2" fill="currentColor" />
        </svg>
      );
    case 'pin':
      return (
        <svg viewBox="0 0 10 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="1" width="4" height="2" fill="currentColor" />
          <rect x="2" y="3" width="6" height="2" fill="currentColor" />
          <rect x="3" y="5" width="4" height="2" fill="currentColor" />
          <rect x="4" y="7" width="2" height="2" fill="#a5f3fc" />
        </svg>
      );
    case 'scan':
      return (
        <svg viewBox="0 0 10 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="1" y="1" width="3" height="1" fill="currentColor" />
          <rect x="1" y="1" width="1" height="3" fill="currentColor" />
          <rect x="6" y="1" width="3" height="1" fill="currentColor" />
          <rect x="8" y="1" width="1" height="3" fill="currentColor" />
          <rect x="1" y="8" width="3" height="1" fill="currentColor" />
          <rect x="1" y="6" width="1" height="3" fill="currentColor" />
          <rect x="6" y="8" width="3" height="1" fill="currentColor" />
          <rect x="8" y="6" width="1" height="3" fill="currentColor" />
          <rect x="4" y="4" width="2" height="2" fill="#a5f3fc" />
        </svg>
      );
    case 'settings':
      return (
        <svg viewBox="0 0 10 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="4" y="1" width="2" height="8" fill="currentColor" />
          <rect x="1" y="4" width="8" height="2" fill="currentColor" />
          <rect x="2" y="2" width="6" height="6" fill="currentColor" />
          <rect x="4" y="4" width="2" height="2" fill="#061232" />
        </svg>
      );
    case 'rocket':
      return (
        <svg viewBox="0 0 10 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="6" y="1" width="3" height="2" fill="#ffffff" />
          <rect x="4" y="2" width="4" height="3" fill="currentColor" />
          <rect x="2" y="4" width="4" height="3" fill="currentColor" />
          <rect x="4" y="6" width="2" height="2" fill="#a5f3fc" />
          <rect x="1" y="7" width="2" height="2" fill="#fbbf24" />
        </svg>
      );
    default:
      return null;
  }
};

export const PixelChevron = ({ dir = 'left' }) => (
  <svg className="lb-px-chevron" viewBox="0 0 6 10" fill="none" shapeRendering="crispEdges" aria-hidden="true">
    {dir === 'left' ? (
      <>
        <rect x="4" y="1" width="2" height="2" fill="#22d3ee" />
        <rect x="2" y="3" width="2" height="4" fill="#22d3ee" />
        <rect x="4" y="7" width="2" height="2" fill="#22d3ee" />
      </>
    ) : (
      <>
        <rect x="0" y="1" width="2" height="2" fill="#22d3ee" />
        <rect x="2" y="3" width="2" height="4" fill="#22d3ee" />
        <rect x="0" y="7" width="2" height="2" fill="#22d3ee" />
      </>
    )}
  </svg>
);
