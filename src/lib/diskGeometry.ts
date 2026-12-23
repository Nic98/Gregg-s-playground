import type { StorageFrame } from './storageLab';

export const spindle = { x: 292, y: 183 };
export const pivot = { x: 511, y: 210 };
export const armLength = 222;
export const trackWidth = 20;
export const outerEdge = 149;
export const sectorWidth = 30;
export const dataArc = 24;
export const radians = Math.PI / 180;
export const sectors = Array.from(
  { length: 12 },
  (_, index) => index * sectorWidth,
);
export const trackRadius = (track: number) =>
  outerEdge - (track - 0.5) * trackWidth;
export const sectorCentre = (sector: number) => (sector - 1) * sectorWidth;

// Intersect the track circle with the fixed-length arm's arc. The upper
// intersection keeps the head on the same side of the spindle throughout.
export function headPosition(track: number) {
  const dx = pivot.x - spindle.x;
  const dy = pivot.y - spindle.y;
  const d = Math.hypot(dx, dy);
  const r = trackRadius(track);
  const theta =
    Math.atan2(dy, dx) -
    Math.acos((d * d + r * r - armLength * armLength) / (2 * d * r));
  const x = spindle.x + r * Math.cos(theta);
  const y = spindle.y + r * Math.sin(theta);
  return {
    x,
    y,
    angle: theta / radians,
    tilt: Math.atan2(pivot.y - y, pivot.x - x) / radians,
  };
}

export function diskAngle(
  frame: Pick<
    StorageFrame,
    | 'fromAngle'
    | 'fromTrack'
    | 'track'
    | 'sector'
    | 'phase'
    | 'progress'
    | 'transfer'
  >,
) {
  const { fromAngle, fromTrack, track, sector, phase, progress, transfer } =
    frame;
  if (phase === 'ready') return fromAngle;
  const seekTurn = fromTrack === track ? 0 : 288;
  if (phase === 'seek') return fromAngle + seekTurn * progress;
  const afterSeek = fromAngle + seekTurn;
  // Stop at the leading edge, then pass four dots under the fixed head.
  const start = headPosition(track).angle - sectorCentre(sector) - dataArc / 2;
  const delta = (((start - afterSeek) % 360) + 360) % 360;
  const rotation = delta < 100 ? delta + 360 : delta;
  if (phase === 'align') return afterSeek + rotation * progress;
  return afterSeek + rotation + dataArc * transfer;
}
