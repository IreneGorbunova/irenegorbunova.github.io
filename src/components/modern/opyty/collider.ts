/**
 * The ring collider of «Как это устроено», after the Large Hadron Collider. No DOM.
 * The ring from above, north up: eight straight sections, number 1 at the south, counted clockwise. Detectors stand at 1, 2, 5 and 8, there the two pipes cross;
 * the accelerating cavities stand at 4 (home.cern, «Large Hadron Collider»: four locations; 11 245 turns a second; about 2500 bunches in a beam).
 * Here every beam has 4 bunches and a turn takes TURN s: bunches of the two beams pass each other every eighth of the ring, but meet only where the pipes cross.
 */
export const TURN = 12; // s of the screen
export const CROSS = [0, 45, 180, 315]; // degrees clockwise from the south
export const CAVITY = 135;
const SPREAD = 5; // units between a pipe and the middle of the ring

export const RING = { x: 160, y: 146, r: 104 };
/** A point of the ring: `a` degrees clockwise from the south, `out` units outward. */
export const at = (a: number, out = 0): [number, number] => {
	const t = (a * Math.PI) / 180;
	return [RING.x - (RING.r + out) * Math.sin(t), RING.y + (RING.r + out) * Math.cos(t)];
};
const turn = (a: number) => ((a % 360) + 360) % 360;
/** How far outside the middle of the ring the pipe of the clockwise beam runs at `a`; the other pipe runs as far inside. */
export const aside = (a: number) => {
	const t = turn(a);
	const outer = t < 45 || (t >= 180 && t < 315);
	const near = Math.min(...CROSS.map((c) => Math.abs(((t - c + 540) % 360) - 180)));
	return (outer ? 1 : -1) * SPREAD * Math.min(1, near / 7);
};
export const pipe = (beam: 1 | -1) =>
	`M${Array.from({ length: 361 }, (_, i) => at(i, beam * aside(i)).map((v) => v.toFixed(1)).join(' ')).join(' L')}Z`;

/** The detector across the beam, radii in units; the layers are not to scale. Inside the coil one magnetic field, in the iron outside the opposite one. */
export const LAYERS = { tracker: 50, light: 63, heavy: 84, coil: 92, muon: [102, 112, 122, 132] };
export type Kind = 'hadron' | 'electron' | 'photon' | 'muon';
/** Direction (degrees), momentum across the beam (ГэВ/c), charge. */
export interface Particle {
	kind: Kind;
	dir: number;
	p: number;
	q: -1 | 0 | 1;
}
const soft: Particle[] = [
	{ kind: 'hadron', dir: 100, p: 7, q: 1 },
	{ kind: 'hadron', dir: 220, p: 7, q: -1 },
	{ kind: 'hadron', dir: 340, p: 7, q: -1 },
];
/** Three collisions; the momenta of each add up to zero within 0,1 ГэВ/c. */
export const EVENTS: Particle[][] = [
	[{ kind: 'muon', dir: 32, p: 45, q: 1 }, { kind: 'muon', dir: 212, p: 45, q: -1 }, ...soft],
	[{ kind: 'photon', dir: 146, p: 60, q: 0 }, { kind: 'photon', dir: 326, p: 60, q: 0 }, ...soft.map((s) => ({ ...s, dir: s.dir + 35 }))],
	[
		{ kind: 'hadron', dir: 78, p: 20, q: 1 },
		{ kind: 'hadron', dir: 90, p: 24, q: -1 },
		{ kind: 'hadron', dir: 102, p: 20, q: 1 },
		{ kind: 'electron', dir: 250, p: 33.6, q: -1 },
		{ kind: 'muon', dir: 290, p: 33.6, q: 1 },
	],
];
const STOP: Record<Kind, number> = { photon: 57, electron: 57, hadron: 75, muon: 140 };
const BEND = 7; // units of the radius of a track per ГэВ/c
const STEP = 2;
/** The track of a particle from the center, a point every 2 units of its way, up to the layer that stops it. */
export const track = ({ kind, dir, p, q }: Particle) => {
	let [x, y, a] = [0, 0, (dir * Math.PI) / 180];
	const points: [number, number][] = [[0, 0]];
	for (let i = 0; i < 160 && Math.hypot(x, y) < STOP[kind]; i++) {
		const field = Math.hypot(x, y) < LAYERS.coil ? 1 : -0.5;
		a += (field * q * STEP) / (p * BEND);
		x += STEP * Math.cos(a);
		y -= STEP * Math.sin(a);
		points.push([x, y]);
	}
	return points;
};
