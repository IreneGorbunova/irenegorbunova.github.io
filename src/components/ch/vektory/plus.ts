/** Sums, lengths and angles of vectors given by their projections; the planes of SumLab and ProjLab. No DOM. */
import type { PlaneSpec, Pt } from '../../math/plane';

export const plus = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
export const minus = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
export const size = ([x, y]: Pt) => Math.hypot(x, y);
/** The angle between two vectors, 0…180°. */
export const between = (a: Pt, b: Pt) => (Math.acos(Math.min(1, Math.max(-1, (a[0] * b[0] + a[1] * b[1]) / (size(a) * size(b))))) * 180) / Math.PI;
export const node = ([x, y]: Pt): Pt => [Math.round(x), Math.round(y)];
/** A vector moved by the arrow keys does not stop at zero: the `step` of the key takes it to the other side. */
export const past = (v: Pt, step: Pt): Pt => (size(v) ? v : step);
export const inside = ({ x, y }: PlaneSpec, ...pts: Pt[]) => pts.every(([px, py]) => px >= x.min! && px <= x.max && py >= y.min! && py <= y.max);

/** One cell is 1 Н, 20 px. */
export const FORCES: PlaneSpec = { box: [10, 10, 320, 240], x: { min: -8, max: 8, step: 1, letter: 'x' }, y: { min: -6, max: 6, step: 1, letter: 'y' } };
/** One cell is 1 м, 22 px. */
export const FIELD: PlaneSpec = { box: [18, 28, 286, 242], x: { min: -6, max: 7, step: 1, every: 2, letter: 'x', unit: 'м' }, y: { min: -5, max: 6, step: 1, every: 2, letter: 'y', unit: 'м' } };
