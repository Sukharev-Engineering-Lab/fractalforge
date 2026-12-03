/**
 * Pure viewport math shared by all 2D views. Mirrors backend/core/viewport.py:
 * span = visible width in plane units, imaginary axis points up, pixel centres sampled.
 */
export interface ViewLike {
  center_x: number;
  center_y: number;
  span: number;
  rotation?: number;
}

export const REFERENCE_SPAN = 3.4;
export const MIN_SPAN = 1e-13;
export const MAX_SPAN = 1e4;

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Screen pixel (px, py) in an element of size (w, h) -> plane coordinates. */
export function screenToPlane(v: ViewLike, px: number, py: number, w: number, h: number): { x: number; y: number } {
  const s = v.span / w;
  let u = (px - w / 2) * s;
  let q = (h / 2 - py) * s;
  const r = v.rotation || 0;
  if (r) {
    const a = rad(r);
    [u, q] = [u * Math.cos(a) - q * Math.sin(a), u * Math.sin(a) + q * Math.cos(a)];
  }
  return { x: v.center_x + u, y: v.center_y + q };
}

export function planeToScreen(v: ViewLike, x: number, y: number, w: number, h: number): { px: number; py: number } {
  let u = x - v.center_x;
  let q = y - v.center_y;
  const r = v.rotation || 0;
  if (r) {
    const a = -rad(r);
    [u, q] = [u * Math.cos(a) - q * Math.sin(a), u * Math.sin(a) + q * Math.cos(a)];
  }
  const s = v.span / w;
  return { px: u / s + w / 2, py: h / 2 - q / s };
}

/** Zoom by `factor` (>1 = closer) keeping the plane point under the cursor fixed. */
export function zoomAt<T extends ViewLike>(v: T, factor: number, px: number, py: number, w: number, h: number): T {
  const span = Math.min(MAX_SPAN, Math.max(MIN_SPAN, v.span / factor));
  if (span === v.span) return v;
  const before = screenToPlane(v, px, py, w, h);
  const next = { ...v, span };
  const after = screenToPlane(next, px, py, w, h);
  return { ...next, center_x: v.center_x + (before.x - after.x), center_y: v.center_y + (before.y - after.y) };
}

/** Pan by a screen displacement (dx, dy) in pixels. */
export function panBy<T extends ViewLike>(v: T, dx: number, dy: number, w: number): T {
  const s = v.span / w;
  let u = -dx * s;
  let q = dy * s;
  const r = v.rotation || 0;
  if (r) {
    const a = rad(r);
    [u, q] = [u * Math.cos(a) - q * Math.sin(a), u * Math.sin(a) + q * Math.cos(a)];
  }
  return { ...v, center_x: v.center_x + u, center_y: v.center_y + q };
}

export function zoomLevel(span: number, reference = REFERENCE_SPAN): number {
  return reference / span;
}

export function formatZoom(span: number, reference = REFERENCE_SPAN): string {
  const z = zoomLevel(span, reference);
  if (z >= 1e5 || z < 0.01) return `${z.toExponential(2)}×`;
  return `${z.toFixed(z < 10 ? 2 : 0)}×`;
}

export function formatCoord(v: number, digits = 10): string {
  if (!Number.isFinite(v)) return '—';
  const s = v.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
}

export function formatComplex(x: number, y: number, digits = 8): string {
  return `${formatCoord(x, digits)} ${y < 0 ? '−' : '+'} ${formatCoord(Math.abs(y), digits)}i`;
}

/** Digits needed to show coordinates meaningfully at the current zoom. */
export function coordDigits(span: number, width = 1000): number {
  return Math.min(16, Math.max(4, Math.ceil(-Math.log10(span / width)) + 2));
}

/** float64 can resolve pixels only while pixel size >> eps * |centre|. */
export function precisionOk(v: ViewLike, width: number): boolean {
  const scale = Math.max(1, Math.abs(v.center_x), Math.abs(v.center_y));
  return v.span / width > scale * 2.2e-16 * 64;
}
