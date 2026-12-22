/** Geometry of the drawings of ReflectTask.astro and RefractTask.astro. Angles as in itask/Turn.astro: degrees clockwise from «up». */
import { add, arcD, arcMid, dir, lineD, mul, type P } from './orp';

export { lineD, pt, RAD, type P } from './orp';
/** The point `r` away from `o` in the direction `a`. */
export const along = (o: P, a: number, r: number): P => add(o, mul(dir(a - 90), r));
export const arc = (o: P, r: number, a: number, b: number) => arcD(o, r, a - 90, b - 90);
/** The middle of that arc: the place of its letter. */
export const arcLetter = (o: P, r: number, a: number, b: number) => arcMid(o, r, a - 90, b - 90);
export const seg = (a: P, b: P) => lineD([a, b]);
