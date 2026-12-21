export interface LabelCandidate {
  id: string;
  anchorX: number;
  anchorY: number;
  text: string;
  priority: number; // 0 = selected, 1 = primary overview, 2 = medium zoom, 3 = high zoom detail
  minZoom: number;
  cssFontPx: number;
  fontWeight?: 500 | 700;
  preferredDir?: 'center' | 'top' | 'right' | 'left' | 'bottom';
  allowLeaderLine?: boolean;
  /** Optional rotation degrees (-52..+52) for tangent-aligned river/range labels */
  angleDeg?: number;
  /** Perpendicular offset away from stroke */
  offsetX?: number;
  offsetY?: number;
  compact?: boolean;
  meta?: unknown;
}

export interface PlacedLabel {
  id: string;
  anchorX: number;
  anchorY: number;
  labelX: number;
  labelY: number;
  text: string;
  displayText: string;
  svgFontSize: number;
  fontWeight: 500 | 700;
  angleDeg: number;
  needsLeaderLine: boolean;
  box: { x1: number; y1: number; x2: number; y2: number };
  meta?: unknown;
}

export interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function overlaps(a: Box, b: Box, pad = 2): boolean {
  return !(
    a.x2 + pad < b.x1 ||
    a.x1 - pad > b.x2 ||
    a.y2 + pad < b.y1 ||
    a.y1 - pad > b.y2
  );
}

/**
 * Truncates very long map labels cleanly on tight viewports while keeping full text on tap in the inspector.
 */
export function truncateMapLabel(text: string, maxChars: number): string {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(4, maxChars - 1)).trimEnd()}…`;
}

let cachedMeasureCtx: CanvasRenderingContext2D | null | undefined;

function measureRealMapTextCssWidth(
  text: string,
  cssFontPx: number,
  fontWeight: 500 | 700
): number | null {
  if (typeof document === 'undefined') return null;
  if (cachedMeasureCtx === undefined) {
    try {
      const canvas = document.createElement('canvas');
      cachedMeasureCtx = canvas.getContext('2d');
    } catch {
      cachedMeasureCtx = null;
    }
  }
  if (!cachedMeasureCtx) return null;
  cachedMeasureCtx.font = `${fontWeight} ${cssFontPx}px "Anek Devanagari", "Noto Sans Devanagari", system-ui, sans-serif`;
  const w = cachedMeasureCtx.measureText(text).width;
  return w > 0 ? w : null;
}

/**
 * Converts desired screen-pixel label size into exact SVG viewBox bounding box (accounting for real measured
 * Anek Devanagari font width & optional rotation), guaranteeing accurate collision boxes on 390px/768px/1440px.
 */
function makeScreenCalibratedBox(
  cx: number,
  cy: number,
  text: string,
  cssFontPx: number,
  svgUnitsPerCssPx: number,
  angleDeg = 0,
  compact = false,
  fontWeight: 500 | 700 = 500
): Box {
  const measuredW = measureRealMapTextCssWidth(text, cssFontPx, fontWeight);
  const charCssW = cssFontPx * (compact ? 0.66 : 0.74);
  const textCssW = measuredW !== null ? measuredW : text.length * charCssW;
  const rawCssW = Math.max(26, textCssW + 12);
  const rawCssH = cssFontPx + 8;

  const wSvg = rawCssW * svgUnitsPerCssPx;
  const hSvg = rawCssH * svgUnitsPerCssPx;

  const rad = (Math.abs(angleDeg) * Math.PI) / 180;
  const boundW = Math.abs(wSvg * Math.cos(rad)) + Math.abs(hSvg * Math.sin(rad));
  const boundH = Math.abs(wSvg * Math.sin(rad)) + Math.abs(hSvg * Math.cos(rad));

  return {
    x1: cx - boundW / 2,
    y1: cy - boundH / 2,
    x2: cx + boundW / 2,
    y2: cy + boundH / 2,
  };
}

export interface PlacementBounds {
  vx: number;
  vy: number;
  vw: number;
  vh: number;
}

/**
 * Solves non-overlapping, edge-safe, marker-safe placements sorted by priority & zoom visibility.
 */
export function resolveLabelCollisions(
  candidates: LabelCandidate[],
  zoom: number,
  svgUnitsPerCssPx: number,
  bounds: PlacementBounds,
  fixedObstacleBoxes: Box[] = [],
  markerBoxes: Box[] = [],
  maxCharsPerLabel = 24
): { placed: PlacedLabel[]; hiddenCount: number; occupiedBoxes: Box[] } {
  // Filter strictly by zoom visibility threshold (except priority 0 = selected item)
  const visible = candidates
    .filter((c) => c.priority === 0 || zoom >= c.minZoom)
    .sort((a, b) => a.priority - b.priority || a.minZoom - b.minZoom);

  // Separate labelboxes from raw small marker dots so rotated or haloed labels stay clear of dots AND each other
  const labelOccupied: Box[] = [...fixedObstacleBoxes];
  const allObstacles: Box[] = [...fixedObstacleBoxes, ...markerBoxes];
  const placed: PlacedLabel[] = [];
  let hiddenCount = candidates.length - visible.length;

  const edgePad = 8 * svgUnitsPerCssPx;
  const colPad = 4.5 * svgUnitsPerCssPx;

  for (const cand of visible) {
    const displayText =
      cand.priority === 0
        ? cand.text
        : truncateMapLabel(cand.text, maxCharsPerLabel);
    const angleDeg = cand.angleDeg ?? 0;
    const svgFontSize = cand.cssFontPx * svgUnitsPerCssPx;
    const fontWeight: 500 | 700 = cand.fontWeight ?? (cand.priority <= 1.2 ? 700 : 500);

    // Candidate radial displacement distances in screen CSS px -> SVG units
    const u = svgUnitsPerCssPx;
    const baseOffsets: Array<[number, number]> =
      cand.offsetX !== undefined || cand.offsetY !== undefined
        ? [
            [cand.offsetX ?? 0, cand.offsetY ?? 0],
            [0, -16 * u],
            [0, 18 * u],
            [26 * u, -16 * u],
            [-26 * u, -16 * u],
          ]
        : cand.preferredDir === 'center'
        ? [
            [0, 0],
            [0, -18 * u],
            [0, 18 * u],
            [28 * u, -16 * u],
            [-28 * u, -16 * u],
            [32 * u, 16 * u],
            [-32 * u, 16 * u],
          ]
        : [
            [0, -18 * u],
            [28 * u, -18 * u],
            [-28 * u, -18 * u],
            [34 * u, 0],
            [-34 * u, 0],
            [0, 20 * u],
            [32 * u, 20 * u],
            [-32 * u, 20 * u],
            [52 * u, -24 * u],
            [-52 * u, -24 * u],
            [52 * u, 24 * u],
            [-52 * u, 24 * u],
          ];

    let chosen: PlacedLabel | null = null;
    for (let i = 0; i < baseOffsets.length; i++) {
      const [ox, oy] = baseOffsets[i];
      if (!cand.allowLeaderLine && cand.preferredDir !== 'center' && i >= 7) break;
      let lx = cand.anchorX + ox;
      let ly = cand.anchorY + oy;

      let box = makeScreenCalibratedBox(
        lx,
        ly,
        displayText,
        cand.cssFontPx,
        svgUnitsPerCssPx,
        angleDeg,
        cand.compact,
        fontWeight
      );

      // Gently pull candidate inside full viewBox (0..840 x 0..704) when near map edges
      if (cand.priority <= 1 || i === 0) {
        const halfW = (box.x2 - box.x1) / 2;
        const halfH = (box.y2 - box.y1) / 2;
        const minCx = edgePad + halfW;
        const maxCx = 840 - edgePad - halfW;
        const minCy = edgePad + halfH;
        const maxCy = 704 - edgePad - halfH;
        if (minCx <= maxCx && minCy <= maxCy) {
          lx = Math.max(minCx, Math.min(maxCx, lx));
          ly = Math.max(minCy, Math.min(maxCy, ly));
          box = makeScreenCalibratedBox(
            lx,
            ly,
            displayText,
            cand.cssFontPx,
            svgUnitsPerCssPx,
            angleDeg,
            cand.compact,
            fontWeight
          );
        }
      }

      // Check viewBox edge clipping strictly against the visible viewport
      const clipsViewport =
        box.x1 < bounds.vx + edgePad * 0.5 ||
        box.x2 > bounds.vx + bounds.vw - edgePad * 0.5 ||
        box.y1 < bounds.vy + edgePad * 0.5 ||
        box.y2 > bounds.vy + bounds.vh - edgePad * 0.5;
      if (clipsViewport && cand.priority > 0) continue;

      // Never collide with placed labels OR cover marker pins (unless selected priority 0)
      const collides =
        cand.priority > 0 &&
        (labelOccupied.some((occ) => overlaps(box, occ, colPad)) ||
          allObstacles.some((obs) => overlaps(box, obs, 2 * u)));

      if (!collides || cand.priority === 0) {
        const distCss = Math.hypot(lx - cand.anchorX, ly - cand.anchorY) / Math.max(0.1, u);
        chosen = {
          id: cand.id,
          anchorX: cand.anchorX,
          anchorY: cand.anchorY,
          labelX: lx,
          labelY: ly,
          text: cand.text,
          displayText,
          svgFontSize,
          fontWeight,
          angleDeg,
          needsLeaderLine: Boolean(
            cand.allowLeaderLine && cand.offsetX === undefined && distCss > 16
          ),
          box,
          meta: cand.meta,
        };
        break;
      }
    }

    if (chosen) {
      labelOccupied.push(chosen.box);
      allObstacles.push(chosen.box);
      placed.push(chosen);
    } else {
      hiddenCount += 1;
    }
  }

  return { placed, hiddenCount, occupiedBoxes: allObstacles };
}

/**
 * Computes tangent-aligned label placement along a river or mountain range polyline
 * so Devanagari strings stay intact in a single rotated run (never split by `<textPath>`).
 */
export function computePathLabelPlacement(
  points: Array<[number, number]>,
  svgUnitsPerCssPx: number
): {
  midX: number;
  midY: number;
  angleDeg: number;
  normalOffsetX: number;
  normalOffsetY: number;
  arcLengthSvg: number;
} {
  if (points.length < 2) {
    return {
      midX: points[0]?.[0] ?? 0,
      midY: points[0]?.[1] ?? 0,
      angleDeg: 0,
      normalOffsetX: 0,
      normalOffsetY: -12 * svgUnitsPerCssPx,
      arcLengthSvg: 0,
    };
  }

  let arcLengthSvg = 0;
  for (let i = 1; i < points.length; i++) {
    arcLengthSvg += Math.hypot(
      points[i][0] - points[i - 1][0],
      points[i][1] - points[i - 1][1]
    );
  }

  const midIdx = Math.floor(points.length / 2);
  const pPrev = points[Math.max(0, midIdx - 1)];
  const pMid = points[midIdx];
  const pNext = points[Math.min(points.length - 1, midIdx + 1)];

  // Orient tangent vector strictly left-to-right so text never appears upside-down
  let dx = pNext[0] - pPrev[0];
  let dy = pNext[1] - pPrev[1];
  if (dx < 0) {
    dx = -dx;
    dy = -dy;
  }

  let angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  // Clamp steep N-S rivers/Sahyadri subtly or keep readable within -48..+48 degrees
  if (angleDeg > 48) angleDeg = 48;
  if (angleDeg < -48) angleDeg = -48;

  // Offset slightly perpendicular above the line stroke so the label never hides the river/range
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  // Ensure upward bias
  const sign = ny <= 0 ? 1 : -1;
  const perpDist = 11 * svgUnitsPerCssPx;

  return {
    midX: pMid[0],
    midY: pMid[1],
    angleDeg: Number(angleDeg.toFixed(1)),
    normalOffsetX: nx * sign * perpDist,
    normalOffsetY: ny * sign * perpDist,
    arcLengthSvg,
  };
}
