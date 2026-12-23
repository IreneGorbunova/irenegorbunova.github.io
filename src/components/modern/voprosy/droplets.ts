// Proteins of a cell that gather into drops without a wall: Brownian motion of discs that attract their neighbors
// at a short distance, in a round cell with a nucleus they do not enter. While the attraction is on (2,3 kT) the
// discs are a liquid beside a thin gas: drops form and flow together. When it is weak (0,3 kT) they dissolve.
export const SIZE = 6.6; // diameter of a protein, units of the picture
export const CELL = { x: 140, y: 100, r: 93 };
export const NUCLEUS = { x: 92, y: 74, r: 27 };
const D = 55; // diffusion, units² a second
const DT = 1 / 240; // s
const PUSH = 1.4; // kT/units², the springs that keep the discs apart
const WIDTH = 0.8 * SIZE; // of the attraction: its energy is −pull·cos²(π(d − SIZE)/2·WIDTH)
const CUT = (SIZE + WIDTH) ** 2;

export const makeDroplets = (n: number, random: () => number) => {
	const x = new Float64Array(n);
	const y = new Float64Array(n);
	const fx = new Float64Array(n);
	const fy = new Float64Array(n);
	for (let i = 0; i < n; ) {
		const [px, py] = [CELL.x + (2 * random() - 1) * CELL.r, CELL.y + (2 * random() - 1) * CELL.r];
		if (Math.hypot(px - CELL.x, py - CELL.y) > CELL.r - 6 || Math.hypot(px - NUCLEUS.x, py - NUCLEUS.y) < NUCLEUS.r + 6) continue;
		let free = true;
		for (let j = 0; j < i; j++) if (Math.hypot(px - x[j], py - y[j]) < SIZE) free = false;
		if (!free) continue;
		x[i] = px;
		y[i++] = py;
	}
	const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
	/** One step of DT; `pull` is the depth of the attraction in kT. */
	const step = (pull: number) => {
		fx.fill(0);
		fy.fill(0);
		for (let i = 0; i < n; i++)
			for (let j = 0; j < i; j++) {
				const [dx, dy] = [x[i] - x[j], y[i] - y[j]];
				const d2 = dx * dx + dy * dy;
				if (d2 > CUT) continue;
				const d = Math.sqrt(d2) || 1;
				const f = d < SIZE ? (PUSH * (SIZE - d)) / d : (-pull * Math.PI * Math.sin((Math.PI * (d - SIZE)) / WIDTH)) / (2 * WIDTH * d);
				fx[i] += f * dx;
				fy[i] += f * dy;
				fx[j] -= f * dx;
				fy[j] -= f * dy;
			}
		const jump = Math.sqrt(2 * D * DT);
		for (let i = 0; i < n; i++) {
			x[i] += Math.max(-2, Math.min(2, D * DT * fx[i])) + jump * gauss();
			y[i] += Math.max(-2, Math.min(2, D * DT * fy[i])) + jump * gauss();
			// the walls of the cell and of the nucleus
			for (const [w, sign] of [[CELL, 1], [NUCLEUS, -1]] as const) {
				const [dx, dy] = [x[i] - w.x, y[i] - w.y];
				const d = Math.hypot(dx, dy) || 1;
				const edge = w.r - sign * (SIZE / 2 + 1);
				if (sign * (d - edge) > 0) {
					x[i] = w.x + (dx * edge) / d;
					y[i] = w.y + (dy * edge) / d;
				}
			}
		}
	};
	return { x, y, step, DT };
};
/** Numbers in a fixed order, so that the picture is the same for every reader (mulberry32). */
export const seeded = (seed: number) => () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let v = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
	return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
};
