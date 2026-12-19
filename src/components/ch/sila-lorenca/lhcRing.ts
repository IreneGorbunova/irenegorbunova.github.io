/**
 * Geometry of the top view of the Large Hadron Collider in LhcPicture.astro (shared by the server markup and the
 * client animation). Angles are mathematical (degrees, counterclockwise, 0 to the right, 90 up); the picture's
 * y axis points down.
 *   The four experiments sit at the standard LHC points (JINST 3 S08001, 2008): ATLAS at Point 1 (bottom), ALICE at
 *   Point 2 (lower left), CMS at Point 5 (top), LHCb at Point 8 (lower right). Beam 1 runs clockwise, beam 2
 *   counterclockwise, each in its own pipe; the pipes cross only at the four experiments, so between two neighboring
 *   experiments one beam runs in the inner pipe and the other in the outer one, and they swap at each experiment.
 *   Beam 2 is inner between ALICE and ATLAS and between LHCb and CMS (so at 0°, the cut drawn in the picture).
 */
export const RING = { x: 142, y: 156, r: 96, sep: 4.5 };

export const IPS = [
	{ name: 'ATLAS', a: -90 },
	{ name: 'ALICE', a: -135 },
	{ name: 'CMS', a: 90 },
	{ name: 'LHCb', a: -45 },
];

// between neighboring experiments: [from, to, side of beam 2] (−1 inner, +1 outer), covering −135° … 225°
const SEGS: [number, number, number][] = [
	[-135, -90, -1],
	[-90, -45, 1],
	[-45, 90, -1],
	[90, 225, 1],
];
const RAMP = 14; // degrees over which the pipes part after an experiment

const smooth = (u: number) => {
	const t = Math.min(1, Math.max(0, u));
	return t * t * (3 - 2 * t);
};

/** Radial offset (px) of the pipe of beam `beam` (1 or 2) at angle `a`. */
export const offset = (beam: 1 | 2, a: number): number => {
	let t = (((a + 135) % 360) + 360) % 360 - 135;
	for (const [from, to, side] of SEGS) {
		if (t >= from && t <= to) {
			const g = smooth(Math.min(t - from, to - t) / RAMP);
			return (beam === 2 ? side : -side) * RING.sep * g;
		}
	}
	return 0;
};

/** The point of the pipe of beam `beam` at angle `a` (degrees). */
export const at = (beam: 1 | 2, a: number) => {
	const rad = (a * Math.PI) / 180;
	const r = RING.r + offset(beam, a);
	return { x: RING.x + r * Math.cos(rad), y: RING.y - r * Math.sin(rad) };
};

/** SVG path of the pipe of beam `beam` from angle a0 to a1 (degrees, either direction). */
export const pipePath = (beam: 1 | 2, a0 = -135, a1 = 225, step = 1): string => {
	const n = Math.max(1, Math.round(Math.abs(a1 - a0) / step));
	const pts: string[] = [];
	for (let i = 0; i <= n; i++) {
		const p = at(beam, a0 + ((a1 - a0) * i) / n);
		pts.push(`${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
	}
	return pts.join('') + (Math.abs(a1 - a0) >= 360 ? 'Z' : '');
};
