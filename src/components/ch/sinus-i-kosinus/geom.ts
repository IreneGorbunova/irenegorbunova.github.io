/** Geometry of the drawings of this chapter. Points are places in an <svg> (y goes down), angles are degrees counterclockwise from «to the right». */
import type { Pt } from '../../math/plane';

export const RAD = Math.PI / 180;
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const f = (v: number) => v.toFixed(1);

/** The point at the distance r from c in the direction `deg`. */
export const polar = ([x, y]: Pt, r: number, deg: number): Pt => [x + r * Math.cos(deg * RAD), y - r * Math.sin(deg * RAD)];
/** The arc of an angle with the vertex c, from the direction `from` to the direction `to`, to > from. */
export const arc = (c: Pt, r: number, from: number, to: number): string => {
	const [a, b] = [polar(c, r, from), polar(c, r, to)];
	return `M${f(a[0])} ${f(a[1])}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 0 ${f(b[0])} ${f(b[1])}`;
};
/** The mark of a right angle with the vertex c whose sides go in the directions `deg` and `deg` + 90. */
export const corner = (c: Pt, deg: number, s = 10): string => {
	const [a, b, d] = [polar(c, s, deg), polar(c, s * Math.SQRT2, deg + 45), polar(c, s, deg + 90)];
	return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(d[0])} ${f(d[1])}`;
};
/** An arrow from a to b: its line and its head; shorter than its head it is not drawn. */
export const arrow = (a: Pt, b: Pt): { line: string; head: string } => {
	const r = Math.hypot(b[0] - a[0], b[1] - a[1]);
	if (r < 4) return { line: '', head: '' };
	const [ux, uy] = [(b[0] - a[0]) / r, (b[1] - a[1]) / r];
	const h = Math.min(12, r * 0.6);
	const p = (back: number, side: number) => `${f(b[0] - ux * back - uy * side)} ${f(b[1] - uy * back + ux * side)}`;
	return { line: `M${f(a[0])} ${f(a[1])}L${p(h - 2, 0)}`, head: `M${p(0, 0)}L${p(h, h / 2)}L${p(h, -h / 2)}Z` };
};
