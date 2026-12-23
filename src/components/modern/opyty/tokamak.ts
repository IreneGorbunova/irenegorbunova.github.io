/**
 * The geometry of a tokamak for «Как это устроено», lengths in м. No DOM.
 * The ring of plasma: the middle of the ring is R = 6,2 м from the axis (ITER), its thickness A = 2 м. A field line runs round the ring and winds round it:
 * Q turns the long way for one turn the short way.
 */
export const R = 6.2;
export const A = 2;
export const COIL = 3.1; // radius of the hoops of the scheme
export const Q = 3;

type V3 = [number, number, number];
const TILT = (33 * Math.PI) / 180; // the ring is seen from this angle above its plane
export const LOOK: V3 = [0, -Math.cos(TILT), Math.sin(TILT)]; // from the ring to the eye
export const SCALE = 14.4;
export const CENTER = [160, 150];
/** The place of a point in the panel. */
export const see = ([x, y, z]: V3): [number, number] => [CENTER[0] + SCALE * x, CENTER[1] - SCALE * (y * Math.sin(TILT) + z * Math.cos(TILT))];
/** A point `rho` away from the middle line of the ring: `phi` the long way, `theta` the short way; `front` — on the side of the ring that looks at us. */
export const onRing = (phi: number, theta: number, rho: number) => {
	const out: V3 = [Math.cos(theta) * Math.cos(phi), Math.cos(theta) * Math.sin(phi), Math.sin(theta)];
	const p: V3 = [R * Math.cos(phi) + rho * out[0], R * Math.sin(phi) + rho * out[1], rho * out[2]];
	return { p, front: out[0] * LOOK[0] + out[1] * LOOK[1] + out[2] * LOOK[2] > 0 };
};
/** The pieces of a curve before and behind the ring as two paths. */
export const split = (points: { p: V3; front: boolean }[]) => {
	const d = { front: '', back: '' };
	points.slice(1).forEach((b, i) => {
		const a = points[i];
		const side = b.front ? 'front' : 'back';
		const [x, y] = see(b.p).map((v) => v.toFixed(1));
		if (i && points[i - 1] && a.front === b.front && d[side]) d[side] += ` L${x} ${y}`;
		else d[side] += `M${see(a.p).map((v) => v.toFixed(1)).join(' ')} L${x} ${y}`;
	});
	return d;
};
/** The field line that passes the outer edge of the ring at the angle `start`. */
export const fieldLine = (start: number, rho = A) => Array.from({ length: 361 }, (_, i) => onRing(start + (i / 360) * 2 * Math.PI * Q, (i / 360) * 2 * Math.PI, rho));

/** The section of the ring of ITER: elongated 1,7 times, with a D shape. `s` = 1 at the edge. x is the distance from the axis, y is counted up. */
export const surface = (theta: number, s = 1): [number, number] => [R + A * s * Math.cos(theta + 0.35 * s * Math.sin(theta)), 1.7 * A * s * Math.sin(theta)];
