import React from 'react';

/**
 * Sculpted 16-bit sci-fi spacecraft armor hull rendered behind/around
 * the 2D View Terminal so the entire console + input blade sit inside
 * one unified metallic chassis (matching reference armor geometry).
 */
export const PixelArmorHull = () => (
  <svg
    className="st-px-hull-svg"
    viewBox="0 0 460 280"
    preserveAspectRatio="none"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="pxArmorPlate" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4c499c" />
        <stop offset="14%" stopColor="#2e2f6b" />
        <stop offset="50%" stopColor="#1e2152" />
        <stop offset="86%" stopColor="#2a2b64" />
        <stop offset="100%" stopColor="#3e3c88" />
      </linearGradient>
      <linearGradient id="pxAmberCore" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#ea580c" />
        <stop offset="22%" stopColor="#fb923c" />
        <stop offset="50%" stopColor="#fef9c3" />
        <stop offset="78%" stopColor="#fb923c" />
        <stop offset="100%" stopColor="#ea580c" />
      </linearGradient>
      <linearGradient id="pxAmberVert" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ea580c" />
        <stop offset="50%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#ea580c" />
      </linearGradient>
      <linearGradient id="pxCyanPod" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0891b2" />
        <stop offset="50%" stopColor="#e0faff" />
        <stop offset="100%" stopColor="#0891b2" />
      </linearGradient>
    </defs>

    {/* Detached outer cyan caliper corner brackets */}
    <g fill="#00e5ff">
      <rect x="2" y="2" width="14" height="3" />
      <rect x="2" y="5" width="3" height="11" />
      <rect x="444" y="2" width="14" height="3" />
      <rect x="455" y="5" width="3" height="11" />
      <rect x="2" y="275" width="14" height="3" />
      <rect x="2" y="264" width="3" height="11" />
      <rect x="444" y="275" width="14" height="3" />
      <rect x="455" y="264" width="3" height="11" />
    </g>

    {/* Main outer silhouette armor base with stepped notches */}
    <polygon
      fill="#03071a"
      points="18,6 102,6 112,10 184,10 194,4 266,4 276,10 348,10 358,6 442,6 452,16 452,66 448,74 448,104 453,110 453,170 448,176 448,206 452,214 452,264 442,274 358,274 348,270 276,270 266,276 194,276 184,270 112,270 102,274 18,274 8,264 8,214 12,206 12,176 7,170 7,110 12,104 12,74 8,66 8,16"
    />

    {/* Metallic mid-layer armor body */}
    <polygon
      fill="url(#pxArmorPlate)"
      stroke="#5f5cc4"
      strokeWidth="1.5"
      points="20,8 100,8 110,12 186,12 196,6 264,6 274,12 350,12 360,8 440,8 450,18 450,65 446,73 446,105 451,111 451,169 446,175 446,207 450,215 450,262 440,272 360,272 350,268 274,268 264,274 196,274 186,268 110,268 100,272 20,272 10,262 10,215 14,207 14,175 9,169 9,111 14,105 14,73 10,65 10,18"
    />

    {/* Top & bottom stepped armor crown plates + bevel seams */}
    <polygon fill="#23255c" stroke="#10133a" strokeWidth="1" points="198,8 262,8 268,14 192,14" />
    <polygon fill="#23255c" stroke="#10133a" strokeWidth="1" points="198,272 262,272 268,266 192,266" />
    <rect x="34" y="10" width="54" height="5" fill="#171947" />
    <rect x="372" y="10" width="54" height="5" fill="#171947" />
    <rect x="34" y="265" width="54" height="5" fill="#171947" />
    <rect x="372" y="265" width="54" height="5" fill="#171947" />

    {/* Side mechanical recessed plates */}
    <rect x="11" y="28" width="7" height="32" fill="#161844" />
    <rect x="11" y="220" width="7" height="32" fill="#161844" />
    <rect x="442" y="28" width="7" height="32" fill="#161844" />
    <rect x="442" y="220" width="7" height="32" fill="#161844" />

    {/* Outer cyan trim inlays around diagonal armor shoulders */}
    <g fill="#00e5ff">
      <polygon points="15,24 26,13 38,13 38,15 27,15 17,25 17,40 15,40" />
      <polygon points="445,24 434,13 422,13 422,15 433,15 443,25 443,40 445,40" />
      <polygon points="15,256 26,267 38,267 38,265 27,265 17,255 17,240 15,240" />
      <polygon points="445,256 434,267 422,267 422,265 433,265 443,255 443,240 445,240" />
      {/* Mid-horizontal chassis cyan trim strips */}
      <rect x="118" y="15" width="60" height="2" />
      <rect x="282" y="15" width="60" height="2" />
      <rect x="118" y="263" width="60" height="2" />
      <rect x="282" y="263" width="60" height="2" />
    </g>

    {/* Rivets & corner panel bolts */}
    <g fill="#818cf8">
      <rect x="22" y="10" width="2" height="2" />
      <rect x="436" y="10" width="2" height="2" />
      <rect x="22" y="268" width="2" height="2" />
      <rect x="436" y="268" width="2" height="2" />
      <rect x="14" y="88" width="2" height="2" />
      <rect x="14" y="190" width="2" height="2" />
      <rect x="444" y="88" width="2" height="2" />
      <rect x="444" y="190" width="2" height="2" />
    </g>

    {/* Inner dark cockpit chamber backdrop */}
    <polygon
      fill="#060e2a"
      stroke="#1e3a8a"
      strokeWidth="1.5"
      points="24,20 436,20 442,26 442,254 436,260 24,260 18,254 18,26"
    />

    {/* Sculpted cyan inner console bezel surrounding Rail + Terminal */}
    <polygon
      fill="#040b22"
      stroke="#00e5ff"
      strokeWidth="2"
      points="28,53 432,53 438,59 438,215 432,221 264,221 258,216 28,216 24,212 24,57"
    />
    {/* Cyan vertical divider between left rail (01..06) and terminal viewport */}
    <rect x="72" y="53" width="2" height="163" fill="#00e5ff" />
    {/* Right-edge telemetry track guide */}
    <rect x="424" y="84" width="10" height="122" fill="#061233" stroke="#164e63" strokeWidth="1" />
    <rect x="428" y="96" width="2" height="98" fill="#00e5ff" />
    <polygon fill="#00e5ff" points="429,87 426,92 432,92" />
    <polygon fill="#00e5ff" points="429,203 426,198 432,198" />
    {/* Stepped cyan input bay outline */}
    <polygon
      fill="#050d26"
      stroke="#1d4ed8"
      strokeWidth="1.5"
      points="28,225 432,225 436,229 436,251 432,255 28,255 24,251 24,229"
    />
    <rect x="84" y="251" width="292" height="2" fill="#00e5ff" />

    {/* Glowing amber energy bars (Top & Bottom crown + flanking) */}
    <g>
      <rect x="208" y="8" width="44" height="5" fill="#7c2d12" />
      <rect x="210" y="9" width="40" height="3" fill="url(#pxAmberCore)" />
      <rect x="64" y="10" width="28" height="4" fill="#7c2d12" />
      <rect x="65" y="11" width="26" height="2" fill="url(#pxAmberCore)" />
      <rect x="368" y="10" width="28" height="4" fill="#7c2d12" />
      <rect x="369" y="11" width="26" height="2" fill="url(#pxAmberCore)" />

      <rect x="208" y="267" width="44" height="5" fill="#7c2d12" />
      <rect x="210" y="268" width="40" height="3" fill="url(#pxAmberCore)" />
      <rect x="64" y="266" width="28" height="4" fill="#7c2d12" />
      <rect x="65" y="267" width="26" height="2" fill="url(#pxAmberCore)" />
      <rect x="368" y="266" width="28" height="4" fill="#7c2d12" />
      <rect x="369" y="267" width="26" height="2" fill="url(#pxAmberCore)" />

      {/* Side vertical amber pips */}
      <rect x="11" y="34" width="4" height="16" fill="#7c2d12" />
      <rect x="12" y="35" width="2" height="14" fill="url(#pxAmberVert)" />
      <rect x="11" y="230" width="4" height="16" fill="#7c2d12" />
      <rect x="12" y="231" width="2" height="14" fill="url(#pxAmberVert)" />
      <rect x="445" y="34" width="4" height="16" fill="#7c2d12" />
      <rect x="446" y="35" width="2" height="14" fill="url(#pxAmberVert)" />
      <rect x="445" y="230" width="4" height="16" fill="#7c2d12" />
      <rect x="446" y="231" width="2" height="14" fill="url(#pxAmberVert)" />
    </g>

    {/* Mid-left & mid-right vertical cyan bumper pods */}
    <g>
      <rect x="8" y="114" width="5" height="52" fill="#083344" />
      <rect x="9" y="116" width="3" height="48" fill="url(#pxCyanPod)" />
      <rect x="447" y="114" width="5" height="52" fill="#083344" />
      <rect x="448" y="116" width="3" height="48" fill="url(#pxCyanPod)" />
    </g>
  </svg>
);
