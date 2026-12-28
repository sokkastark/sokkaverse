/**
 * Draws the 16-bit pixel-art spacecraft Launch Console hull onto a crisp
 * low-resolution pixel grid (228 x 58) scaled via `image-rendering: pixelated`.
 */
export function drawPixelLaunchHull(canvas) {
  if (!canvas) return;
  const W = 228;
  const H = 58;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, W, H);

  const px = (x, y, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  // Stepped pixel octagon helper
  const drawSteppedPod = (cx, cy, r, outline, hi, mid, lo, core) => {
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d2 = dx * dx + dy * dy;
        const m = Math.abs(dx) + Math.abs(dy);
        if (d2 <= r * r && m <= Math.floor(r * 1.44)) {
          let c = mid;
          if (d2 >= (r - 1.3) * (r - 1.3) || m >= Math.floor(r * 1.44) - 1) c = outline;
          else if (d2 <= (r - 4.2) * (r - 4.2)) c = core;
          else if (dy < -r * 0.35 || dx < -r * 0.45) c = hi;
          else if (dy > r * 0.45) c = lo;
          px(cx + dx, cy + dy, c);
        }
      }
    }
  };

  const drawPixelRing = (cx, cy, r, color) => {
    let x = r;
    let y = 0;
    let err = 1 - x;
    while (x >= y) {
      px(cx + x, cy + y, color);
      px(cx + y, cy + x, color);
      px(cx - y, cy + x, color);
      px(cx - x, cy + y, color);
      px(cx - x, cy - y, color);
      px(cx - y, cy - x, color);
      px(cx + y, cy - x, color);
      px(cx + x, cy - y, color);
      y += 1;
      if (err < 0) {
        err += 2 * y + 1;
      } else {
        x -= 1;
        err += 2 * (y - x + 1);
      }
    }
  };

  const drawAmberBar = (x, y, w, h) => {
    rect(x - 1, y - 1, w + 2, h + 2, '#431407');
    rect(x, y, w, h, '#f97316');
    if (w > 2) rect(x + 1, y, w - 2, h, '#fbbf24');
    if (w > 4) rect(x + 2, y, w - 4, 1, '#fef9c3');
  };

  // 1. Central stepped armor bridge silhouette
  rect(44, 5, 140, 48, '#030616');
  rect(45, 6, 138, 46, '#2e3173');
  rect(45, 6, 138, 2, '#625fd1');
  rect(45, 50, 138, 2, '#1a1d4c');

  // Top & bottom recessed shoulder steps + center turret crown
  rect(60, 4, 34, 4, '#030616');
  rect(61, 5, 32, 3, '#3b3e8c');
  rect(134, 4, 34, 4, '#030616');
  rect(135, 5, 32, 3, '#3b3e8c');
  rect(96, 2, 36, 7, '#030616');
  rect(97, 3, 34, 5, '#4c49a6');
  rect(99, 6, 30, 2, '#1b1d52');

  rect(60, 50, 34, 4, '#030616');
  rect(61, 50, 32, 3, '#252763');
  rect(134, 50, 34, 4, '#030616');
  rect(135, 50, 32, 3, '#252763');
  rect(96, 49, 36, 7, '#030616');
  rect(97, 50, 34, 5, '#3b3e8c');
  rect(99, 50, 30, 2, '#181a4a');

  // Inner dark pixel cockpit screen chamber (strict crisp stepped border)
  rect(52, 9, 124, 40, '#020616');
  rect(53, 10, 122, 38, '#040c26');
  // Stepped pixel cyan border & header band separator
  rect(53, 10, 122, 1, '#00e5ff');
  rect(53, 47, 122, 1, '#00e5ff');
  rect(53, 17, 122, 1, '#0891b2');
  rect(55, 11, 118, 6, '#07173d');
  // Corner cyan bevel pixels
  px(54, 11, '#22d3ee');
  px(173, 11, '#22d3ee');
  px(54, 46, '#22d3ee');
  px(173, 46, '#22d3ee');

  // 2. Left & right pixelated circular pods
  drawSteppedPod(28, 29, 25, '#030616', '#6764d8', '#2f3275', '#171947', '#040b24');
  drawSteppedPod(200, 29, 25, '#030616', '#6764d8', '#2f3275', '#171947', '#040b24');

  // Outer pixel cyan pod trim arcs (strict stepped pixels, no vector smooth circles)
  for (const cx of [28, 200]) {
    drawPixelRing(cx, 29, 21, '#1d4ed8');
    drawPixelRing(cx, 29, 15, '#0891b2');
    drawPixelRing(cx, 29, 13, '#00e5ff');
    // Cardinal & ordinal pixel gauge ticks
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      px(cx + Math.round(Math.sin(rad) * 18), 29 - Math.round(Math.cos(rad) * 18), '#67e8f9');
      px(cx + Math.round(Math.sin(rad) * 17), 29 - Math.round(Math.cos(rad) * 17), '#0ea5e9');
    }
    // Pixel square targeting corner brackets around core
    rect(cx - 8, 21, 3, 1, '#22d3ee');
    rect(cx - 8, 21, 1, 3, '#22d3ee');
    rect(cx + 6, 21, 3, 1, '#22d3ee');
    rect(cx + 8, 21, 1, 3, '#22d3ee');
    rect(cx - 8, 37, 3, 1, '#22d3ee');
    rect(cx - 8, 35, 1, 3, '#22d3ee');
    rect(cx + 6, 37, 3, 1, '#22d3ee');
    rect(cx + 8, 35, 1, 3, '#22d3ee');
  }

  // Pixel cyan wing inlays on outer pod bevels
  for (let i = 0; i < 6; i += 1) {
    px(5 + i, 18 - i, '#00e5ff');
    px(5 + i, 40 + i, '#00e5ff');
    px(222 - i, 18 - i, '#00e5ff');
    px(222 - i, 40 + i, '#00e5ff');
  }
  rect(5, 19, 1, 5, '#00e5ff');
  rect(5, 34, 1, 5, '#00e5ff');
  rect(222, 19, 1, 5, '#00e5ff');
  rect(222, 34, 1, 5, '#00e5ff');

  // 3. Pixel amber energy lamps (crown, shoulders, and pod edges)
  drawAmberBar(108, 4, 12, 2);
  drawAmberBar(99, 4, 5, 1);
  drawAmberBar(124, 4, 5, 1);
  drawAmberBar(69, 6, 16, 1);
  drawAmberBar(143, 6, 16, 1);

  drawAmberBar(106, 52, 16, 2);
  drawAmberBar(98, 52, 5, 1);
  drawAmberBar(125, 52, 5, 1);
  drawAmberBar(69, 51, 16, 1);
  drawAmberBar(143, 51, 16, 1);

  drawAmberBar(22, 4, 12, 1);
  drawAmberBar(22, 53, 12, 1);
  drawAmberBar(194, 4, 12, 1);
  drawAmberBar(194, 53, 12, 1);

  // Diagonal corner amber pixels on outer pods
  for (let i = 0; i < 4; i += 1) {
    px(8 + i, 12 - i, '#fb923c');
    px(9 + i, 12 - i, '#fef08a');
    px(8 + i, 46 + i, '#fb923c');
    px(9 + i, 46 + i, '#fef08a');
    px(219 - i, 12 - i, '#fb923c');
    px(218 - i, 12 - i, '#fef08a');
    px(219 - i, 46 + i, '#fb923c');
    px(218 - i, 46 + i, '#fef08a');
  }

  // Pixel rivets
  for (const [rx, ry] of [
    [52, 7],
    [175, 7],
    [52, 50],
    [175, 50],
    [94, 4],
    [133, 4],
  ]) {
    px(rx, ry, '#a5b4fc');
  }
}
