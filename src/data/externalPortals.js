export const externalPortals = [
  {
    id: 'portal-website',
    kind: 'external-portal',
    portalTheme: 'emerald',
    label: 'Starks Website',
    tagline: 'Personal Website & Digital Presence',
    description:
      'Personal Website & Digital Presence — portfolio, creative systems, and digital flagship.',
    externalUrl: 'https://sokka.aura360studio.com/',
    destinationHost: 'sokka.aura360studio.com',
    classification: 'EXTERNAL GATEWAY',
    sectorCode: 'EXT-01',
    color: '#10b981',
    atmosphereColor: '#22c55e',
    initialX: 1320,
    initialY: 96,
    image: 'portal-website-2d.png',
    coords3D: [-10.5, 2.8, 38.0],
    radius: 2.35,
    orbitSpeed: 0.14,
  },
  {
    id: 'portal-linkedin',
    kind: 'external-portal',
    portalTheme: 'cyan',
    label: 'LINKEDIN NETWORK',
    tagline: 'Professional Identity & Network',
    description:
      'Professional Identity & Network — career profile, leadership journey, and network connections.',
    externalUrl: 'https://www.linkedin.com/in/sokkastark/',
    destinationHost: 'linkedin.com/in/sokkastark/',
    classification: 'EXTERNAL GATEWAY',
    sectorCode: 'EXT-02',
    color: '#0ea5e9',
    atmosphereColor: '#00d9ff',
    initialX: 390,
    initialY: 755,
    image: 'portal-linkedin-2d.png',
    coords3D: [13.5, 2.0, 20.5],
    radius: 2.35,
    orbitSpeed: 0.14,
  },
];

export function openExternalPortalUrl(url) {
  if (typeof window === 'undefined' || !url) return false;
  try {
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    opened?.focus?.();
    return Boolean(opened);
  } catch {
    return false;
  }
}
