/** Zero-dependency WebGL and low-bandwidth capability checks for instant 2D fallback. */
let cachedWebGLSupport = null;

export function checkWebGLAvailable() {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl'));
    cachedWebGLSupport = Boolean(gl);
    gl?.getExtension?.('WEBGL_lose_context')?.loseContext?.();
    return cachedWebGLSupport;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

export function isSlowConnection() {
  const conn = typeof navigator !== 'undefined' ? navigator.connection || navigator.mozConnection || navigator.webkitConnection : null;
  return Boolean(conn && (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g'));
}

export function shouldStartIn2DMode(viewMode, prefersReducedMotion) {
  return !checkWebGLAvailable() || prefersReducedMotion || viewMode === '2d' || isSlowConnection();
}
