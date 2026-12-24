/** What the drawings of this chapter add to the geometry of «Синус, косинус, тангенс». Angles are degrees counterclockwise from «to the right». */
import type { Pt } from '../../math/plane';
import { arc } from '../sinus-i-kosinus/geom';

/** The filled wedge of the angle with the vertex c between the directions `from` and `to`, to > from. */
export const wedge = (c: Pt, r: number, from: number, to: number): string => `M${c[0].toFixed(1)} ${c[1].toFixed(1)}L${arc(c, r, from, to).slice(1)}Z`;
/** A broken line through the points. */
export const line = (...pts: Pt[]): string => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
