/**
 * Client drawing helpers of «Дифракция и поляризация света»: the oblique view of a ray with the vectors E⃗ on it, polaroids,
 * a lattice of buttons with the lasers. The drawing laid out for its width (stage), SVG elements and sliders come from
 * «Радиосвязь» (radiosvyaz/ui.ts), numbers and vector labels from «Механические колебания» (mk.ts).
 */
export { stage, mk, slider } from '../radiosvyaz/ui';
export { f1, num, numT, lab, setArrow, poly, press, vecArrows, vecAuto } from '../mehanicheskie-kolebaniya/mk';
export { movable } from '../interferenciya-voln/ui';
export { loop, svgPoint, ease, segment } from '../g7/kit';
import { f1 } from '../mehanicheskie-kolebaniya/mk';
import { mk } from '../radiosvyaz/ui';

/** A field vector in the plane across the ray: [up, toward the viewer]. */
export type Cross = [number, number];
/** The oblique view: the ray runs along x to the right, `up` is up, the third axis comes toward the viewer (left and down). */
export const oblique = (x: number, y0: number, [up, out]: Cross): [number, number] => [x - 0.5 * out, y0 - up + 0.3 * out];
/** Unit vector of an axis turned by α from the vertical; its top turns away from the viewer. */
export const turned = (deg: number): Cross => [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180)];
export const scaled = ([a, b]: Cross, k: number): Cross => [a * k, b * k];

/** Path data of the vectors E⃗ from the ray at y0: a shaft and an open head at every x; a vector shorter than 3 px has no head. */
export const vectors = (xs: number[], y0: number, field: (x: number) => Cross) => {
	let d = '';
	for (const x of xs) {
		const [tx, ty] = oblique(x, y0, field(x));
		const L = Math.hypot(tx - x, ty - y0);
		if (L < 1) continue;
		d += `M${f1(x)} ${f1(y0)}L${f1(tx)} ${f1(ty)}`;
		if (L < 5) continue;
		const [ux, uy] = [(tx - x) / L, (ty - y0) / L];
		const h = Math.min(5, L * 0.45);
		d += `M${f1(tx - h * (ux - 0.55 * uy))} ${f1(ty - h * (uy + 0.55 * ux))}L${f1(tx)} ${f1(ty)}L${f1(tx - h * (ux + 0.55 * uy))} ${f1(ty - h * (uy - 0.55 * ux))}`;
	}
	return d;
};
/** The line through the ends of the vectors. */
export const crestLine = (x0: number, x1: number, y0: number, field: (x: number) => Cross) => {
	let d = '';
	const n = Math.max(2, Math.round((x1 - x0) / 2));
	for (let i = 0; i <= n; i++) {
		const [x, y] = oblique(x0 + ((x1 - x0) * i) / n, y0, field(x0 + ((x1 - x0) * i) / n));
		d += `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`;
	}
	return d;
};
export const span = (x0: number, x1: number, step: number) => Array.from({ length: Math.max(0, Math.floor((x1 - x0) / step + 1e-6)) + 1 }, (_, i) => x0 + i * step);

/**
 * Light as a wave that runs to the right: λ px, one direction of E⃗ lasts one wavelength, after it the next one, which has
 * nothing to do with the last (the golden section spreads the directions evenly). `turn(n)` gives the direction of the n-th
 * wave, degrees from the vertical.
 */
export const LAM = 48;
export const SPEED = 96; // px/s: a direction lasts half a second at one place
export const wild = (n: number) => (((n * 0.618034) % 1) + 1) % 1 * 180;
export const waveNo = (x: number, t: number) => Math.floor((SPEED * t - x) / LAM);
export const swing = (x: number, t: number) => Math.sin((2 * Math.PI * (SPEED * t - x)) / LAM);
export const natural = (A: number, t: number) => (x: number): Cross => scaled(turned(wild(waveNo(x, t))), A * swing(x, t));
export const plane = (A: number, deg: number, t: number) => (x: number): Cross => scaled(turned(deg), A * swing(x, t));

/** A round plate across the ray, seen obliquely, the origin on the ray: path data of its edge. */
export const disc = (R: number) => {
	let d = '';
	for (let i = 0; i <= 48; i++) {
		const [x, y] = oblique(0, 0, [R * Math.cos((i * Math.PI) / 24), R * Math.sin((i * Math.PI) / 24)]);
		d += `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`;
	}
	return `${d}Z`;
};
/** The double line of a polaroid's axis turned by α, the origin in the middle. */
export const axisLines = (R: number, deg: number, gap = 2.6) => {
	const u = turned(deg);
	const w: Cross = [-u[1], u[0]];
	return [-gap, gap]
		.map((g) => [1, -1].map((s) => oblique(0, 0, [u[0] * R * s + w[0] * g, u[1] * R * s + w[1] * g])).map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join(''))
		.join('');
};
/** Double arrow through the middle in the view against the ray (up is up, the side turned to the viewer of the oblique view is on the left). */
export const across = (R: number, deg: number) => {
	const [up, out] = turned(deg);
	const [ux, uy] = [-out, -up];
	const tip = (s: number) => {
		const [x, y] = [ux * R * s, uy * R * s];
		const h = 6 * s;
		return `M${f1(x - h * (ux - 0.5 * uy))} ${f1(y - h * (uy + 0.5 * ux))}L${f1(x)} ${f1(y)}L${f1(x - h * (ux + 0.5 * uy))} ${f1(y - h * (uy - 0.5 * ux))}`;
	};
	return `M${f1(-ux * R)} ${f1(-uy * R)}L${f1(ux * R)} ${f1(uy * R)}${tip(1)}${tip(-1)}`;
};

/** The ray itself: a line with an arrow head at its end. */
export const ray = (p: Element, x0: number, x1: number, y: number) => {
	mk(p, 'path', { class: 'df-ln df-ink df-thin', d: `M${f1(x0)} ${f1(y)}H${f1(x1)}` });
	mk(p, 'path', { class: 'df-fink', d: `M${f1(x1 + 2)} ${f1(y)}l-9 -4v8Z` });
};
/** A lamp that shines to the right, the origin at its glass. */
export const lamp = (p: Element, x: number, y: number) => {
	const g = mk(p, 'g', { transform: `translate(${f1(x)} ${f1(y)})` });
	mk(g, 'path', { class: 'df-body', d: 'M-22 -7H-11Q-6 -15 0 -16V16Q-6 15 -11 7H-22Z' });
	mk(g, 'ellipse', { cx: 0, cy: 0, rx: 3.6, ry: 16, fill: 'hsl(48, 100%, 80%)', stroke: 'hsl(40, 80%, 50%)', 'stroke-width': 1 });
	return g;
};
