/**
 * A network of Hopfield with 100 nodes (prize of 2024). No DOM. A node is a cell of a picture 10 × 10, black (+1) or white (−1). Three pictures are
 * remembered: the weights are made so that each of them is a hollow of the energy E = −½ Σ w_ij s_i s_j (the rule of projections,
 * a later form of the rule of 1982). A spoiled picture (24 cells turned over) is then corrected: nodes are visited one by one in a mixed order, a node turns over only when the energy
 * falls. The list of the turned cells and the energy after each of them go to the picture; the result is the remembered picture.
 */
const ART = {
	house: ['....##....', '...####...', '..######..', '.########.', '##########', '.##....##.', '.##.##.##.', '.##.##.##.', '.##.##.##.', '.########.'],
	fish: ['..........', '...####...', '..######.#', '.##.######', '##########', '##########', '.#########', '..######.#', '...####...', '..........'],
	tree: ['....##....', '...####...', '..######..', '....##....', '..######..', '.########.', '....##....', '..######..', '.########.', '....##....'],
};
const N = 100;
export const PICTURES = Object.values(ART).map((rows) => [...rows.join('')].map((c) => (c === '#' ? 1 : -1)));
const P = PICTURES.length;
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

// weights W = X (XᵀX)⁻¹ Xᵀ without the diagonal
const inverse = (m: number[][]) => {
	const a = m.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
	for (let i = 0; i < P; i++) {
		const d = a[i][i];
		a[i] = a[i].map((v) => v / d);
		for (let k = 0; k < P; k++) {
			const f = a[k][i];
			if (k !== i) a[k] = a[k].map((v, j) => v - f * a[i][j]);
		}
	}
	return a.map((r) => r.slice(P));
};
const G = inverse(PICTURES.map((p) => PICTURES.map((q) => dot(p, q))));
const W = Array.from({ length: N }, (_, i) =>
	Array.from({ length: N }, (_, j) => (i === j ? 0 : PICTURES.reduce((s, p, m) => s + PICTURES.reduce((u, q, n) => u + p[i] * G[m][n] * q[j], 0), 0))),
);
const energy = (s: number[]) => -0.5 * W.reduce((sum, row, i) => sum + s[i] * dot(row, s), 0);

const random = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const mixed = (rnd: () => number) => {
	const a = Array.from({ length: N }, (_, i) => i);
	for (let i = N - 1; i > 0; i--) {
		const j = Math.floor(rnd() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
};
/** For every remembered picture: the spoiled cells, the cells in the order in which the network turns them, the energy before and after each. */
export const RUNS = PICTURES.map((p, k) => {
	const rnd = random(41 + k);
	const s = [...p];
	for (const i of mixed(rnd).slice(0, 24)) s[i] = -s[i];
	const start = [...s];
	const flips: number[] = [];
	const e = [energy(s)];
	for (let round = 0, busy = true; busy && round < 9; round++) {
		busy = false;
		for (const i of mixed(rnd)) {
			const h = dot(W[i], s);
			if (h * s[i] < 0) {
				s[i] = -s[i];
				flips.push(i);
				e.push(energy(s));
				busy = true;
			}
		}
	}
	if (s.some((v, i) => v !== p[i])) throw new Error(`Сеть Хопфилда: картинка ${k} не восстановилась`);
	return { start, flips, energy: e };
});
