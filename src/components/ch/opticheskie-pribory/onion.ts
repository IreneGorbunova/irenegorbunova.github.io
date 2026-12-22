/**
 * Onion skin under a microscope: one layer of long cells laid like bricks, about 0,25 × 0,07 мм, thin walls and a nucleus of 0,015 мм
 * in each. The same skin for every magnification (a fixed random seed); coordinates in мм, the middle of the view at (0, 0).
 */
import { rng } from '../g7/kit';

const [CELL, ROW, HALF] = [0.25, 0.07, 2.4];
interface Row {
	y: number;
	/** x of the walls between the cells */
	walls: number[];
	/** a nucleus per cell: place and size */
	nuclei: { x: number; y: number; r: number }[];
	bend: [number, number];
}
const rows: Row[] = (() => {
	const rnd = rng(11);
	const out: Row[] = [];
	const n = Math.ceil(HALF / ROW);
	for (let i = -n; i <= n; i++) {
		const walls: number[] = [];
		const nuclei: Row['nuclei'] = [];
		let x = i === 0 ? -HALF - 0.115 : -HALF - rnd() * CELL;
		while (x < HALF + CELL) {
			const w = CELL * (0.75 + 0.5 * rnd());
			nuclei.push({ x: x + w * (0.25 + 0.5 * rnd()), y: ROW * (0.25 + 0.5 * rnd()), r: 0.0075 * (0.85 + 0.3 * rnd()) });
			walls.push(x);
			x += w;
		}
		out.push({ y: (i - 0.5) * ROW, walls, nuclei, bend: [rnd() * 6.28, rnd() * 6.28] });
	}
	return out;
})();
/** The lower edge of the row: long walls wave a little. */
const edge = (r: Row, x: number) => r.y + 0.006 * Math.sin(9 * x + r.bend[0]) + 0.003 * Math.sin(23 * x + r.bend[1]);

/** Walls and nuclei as path data for a round view of the diameter `field` мм drawn with the radius R px around (0, 0). */
export const onion = (field: number, R: number) => {
	const u = (2 * R) / field;
	const a = field / 2 + 0.02;
	let walls = '';
	let nuclei = '';
	const px = (v: number) => (v * u).toFixed(1);
	const step = Math.max(0.02, field / 90);
	rows.forEach((r, i) => {
		if (r.y > a + ROW || r.y < -a - ROW) return;
		const next = rows[i + 1];
		for (let x = -a; x <= a + step; x += step) walls += `${x === -a ? 'M' : 'L'}${px(x)} ${px(edge(r, x))}`;
		if (!next) return;
		r.walls.forEach((x) => {
			if (Math.abs(x) < a) walls += `M${px(x)} ${px(edge(r, x))}Q${px(x + 0.006)} ${px(r.y + ROW / 2)} ${px(x + 0.002)} ${px(edge(next, x))}`;
		});
		for (const n of r.nuclei) {
			if (Math.abs(n.x) > a) continue;
			const q = Math.max(0.8, n.r * u);
			const [cx, cy] = [n.x * u, (edge(r, n.x) + n.y) * u];
			nuclei += `M${(cx - q).toFixed(1)} ${cy.toFixed(1)}a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(2 * q).toFixed(1)} 0a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(-2 * q).toFixed(1)} 0Z`;
		}
	});
	return { walls, nuclei, wall: Math.max(0.55, 0.005 * u) };
};
