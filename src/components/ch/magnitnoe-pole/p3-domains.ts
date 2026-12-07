/**
 * Geometry of the domains of DomainsLab (a ferromagnet under a microscope), client side and testable with node.
 *
 * The domains are the cells of a power diagram of `n` seeds in a box: a point p belongs to the domain i with the
 * smallest |p − sᵢ|² − wᵢ. The walls are therefore straight, and changing the weights wᵢ moves them: a domain with a
 * larger weight grows at the expense of its neighbors (wall motion). Each cell is built by clipping the box with the
 * half-planes |p − sᵢ|² − wᵢ ≤ |p − sⱼ|² − wⱼ (linear in p); every edge keeps the index of the neighbor that made it, so
 * the walls can be drawn once per pair and faded when the two neighbors point the same way.
 *
 * Each domain is magnetized along one of the four easy directions 0°, 90°, 180°, 270° (in the plane of the drawing;
 * iron's cubic lattice has its easy axes along the cube edges; the same four are used for nickel and gadolinium, a
 * simplification). The external field B⃗₀ points along 0° (to the right).
 *
 * The state of the picture is one number u (0…1):
 *   u ≤ U_WALL: the walls move: wᵢ = (u / U_WALL)·W·cos θᵢ — the domains along B⃗₀ grow, the opposite ones shrink;
 *   u > U_WALL: the walls stay at their last place and every domain turns toward B⃗₀ by the fraction
 *     (u − U_WALL)/(1 − U_WALL) of its angle; at u = 1 all point along B⃗₀: one domain, saturation.
 * The magnetization along B⃗₀ is M(u) = Σ Aᵢ cos θᵢ(u) / Σ Aᵢ (Aᵢ the areas in the square around the round field of view). The starting directions are
 * chosen so that M(0) is close to zero: a demagnetized piece.
 */
export type P = { x: number; y: number };
export type Edge = { a: P; b: P; j: number }; // the edge from a to b, made by the neighbor j (−1: the box)
export interface Seed {
	s: P;
	th0: number; // starting direction, rad (0 = along B⃗₀)
}

export const U_WALL = 0.7;
export const W_MAX = 4000; // px², the weight of a domain along B⃗₀ when the walls have moved fully

/** A repeatable pseudo-random generator (0…1). */
export const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

/** `n` seeds spread over the box (a jittered grid, so no two are too close), directions not yet balanced. */
export const makeSeeds = (n: number, box: { x0: number; y0: number; x1: number; y1: number }, seed: number): Seed[] => {
	const r = rng(seed);
	const cols = Math.ceil(Math.sqrt((n * (box.x1 - box.x0)) / (box.y1 - box.y0)));
	const rows = Math.ceil(n / cols);
	const cw = (box.x1 - box.x0) / cols;
	const ch = (box.y1 - box.y0) / rows;
	const out: Seed[] = [];
	for (let i = 0; i < rows; i++)
		for (let k = 0; k < cols; k++) {
			if (out.length >= n) break;
			const x = box.x0 + (k + 0.15 + 0.7 * r()) * cw;
			const y = box.y0 + (i + 0.15 + 0.7 * r()) * ch;
			out.push({ s: { x, y }, th0: (Math.floor(r() * 4) * Math.PI) / 2 });
		}
	return out;
};

/** Clips a polygon (with edge labels) by the half-plane a·x + b·y ≤ c; the new edge gets the label j. */
const clip = (poly: Edge[], a: number, b: number, c: number, j: number): Edge[] => {
	if (!poly.length) return poly;
	const inside = (p: P) => a * p.x + b * p.y <= c + 1e-9;
	const cut = (p: P, q: P): P => {
		const fp = a * p.x + b * p.y - c;
		const fq = a * q.x + b * q.y - c;
		const t = fp / (fp - fq);
		return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
	};
	// vertices with the label of the edge that leaves each one
	const out: { p: P; j: number }[] = [];
	for (const e of poly) {
		const pin = inside(e.a);
		const qin = inside(e.b);
		if (pin && qin) out.push({ p: e.a, j: e.j });
		else if (pin && !qin) {
			out.push({ p: e.a, j: e.j });
			out.push({ p: cut(e.a, e.b), j });
		} else if (!pin && qin) out.push({ p: cut(e.a, e.b), j: e.j });
	}
	return out.map((v, k) => ({ a: v.p, b: out[(k + 1) % out.length].p, j: v.j }));
};

/** The cells of the power diagram for weights w inside the box: one edge list per seed (empty if it vanished). */
export const cells = (seeds: Seed[], w: number[], box: { x0: number; y0: number; x1: number; y1: number }): Edge[][] =>
	seeds.map((si, i) => {
		const c = [
			{ x: box.x0, y: box.y0 },
			{ x: box.x1, y: box.y0 },
			{ x: box.x1, y: box.y1 },
			{ x: box.x0, y: box.y1 },
		];
		let poly: Edge[] = c.map((p, k) => ({ a: p, b: c[(k + 1) % 4], j: -1 }));
		seeds.forEach((sj, j) => {
			if (j === i) return;
			// |p−sᵢ|² − wᵢ ≤ |p−sⱼ|² − wⱼ  ⇔  2(sⱼ − sᵢ)·p ≤ |sⱼ|² − |sᵢ|² − wⱼ + wᵢ
			const a = 2 * (sj.s.x - si.s.x);
			const b = 2 * (sj.s.y - si.s.y);
			const cc = sj.s.x ** 2 + sj.s.y ** 2 - si.s.x ** 2 - si.s.y ** 2 - w[j] + w[i];
			poly = clip(poly, a, b, cc, j);
		});
		return poly;
	});

/** Area and centroid of a cell. */
export const areaOf = (poly: Edge[]): { A: number; c: P } => {
	let A = 0;
	let cx = 0;
	let cy = 0;
	for (const e of poly) {
		const k = e.a.x * e.b.y - e.b.x * e.a.y;
		A += k;
		cx += (e.a.x + e.b.x) * k;
		cy += (e.a.y + e.b.y) * k;
	}
	A /= 2;
	if (Math.abs(A) < 1e-9) return { A: 0, c: { x: 0, y: 0 } };
	return { A: Math.abs(A), c: { x: cx / (6 * A), y: cy / (6 * A) } };
};

/** The weights and the directions of the domains for the state u. */
export const stateAt = (seeds: Seed[], u: number) => {
	const wall = Math.min(u, U_WALL) / U_WALL;
	const rot = u > U_WALL ? (u - U_WALL) / (1 - U_WALL) : 0;
	const w = seeds.map((s) => wall * W_MAX * Math.cos(s.th0));
	// angles brought to (−π, π]; a domain at 180° turns through +90°
	const th = seeds.map((s) => {
		let a = Math.atan2(Math.sin(s.th0), Math.cos(s.th0));
		if (a <= -Math.PI + 1e-9) a = Math.PI;
		return a * (1 - rot);
	});
	return { w, th };
};

/** The magnetization along B⃗₀ for the state u (−1…1). */
export const magnetization = (seeds: Seed[], u: number, box: { x0: number; y0: number; x1: number; y1: number }) => {
	const { w, th } = stateAt(seeds, u);
	const cs = cells(seeds, w, box);
	let sum = 0;
	let tot = 0;
	cs.forEach((p, i) => {
		const { A } = areaOf(p);
		sum += A * Math.cos(th[i]);
		tot += A;
	});
	return sum / (tot || 1);
};

/**
 * Chooses the directions so that the demagnetized piece has M(0) ≈ 0: the domains of the two directions along the
 * field (0° and 180°) are given out largest first to whichever side is behind; the 90° and 270° ones stay.
 */
export const balance = (seeds: Seed[], box: { x0: number; y0: number; x1: number; y1: number }) => {
	const cs = cells(
		seeds,
		seeds.map(() => 0),
		box,
	);
	const along = seeds
		.map((s, i) => ({ i, A: areaOf(cs[i]).A, ax: Math.abs(Math.cos(s.th0)) > 0.5 }))
		.filter((d) => d.ax)
		.sort((a, b) => b.A - a.A);
	let sum = 0;
	for (const d of along) {
		seeds[d.i].th0 = sum > 0 ? Math.PI : 0;
		sum += sum > 0 ? -d.A : d.A;
	}
	return seeds;
};

/** A table of M(u) on 0…1 (n + 1 points) and its inverse by linear interpolation (M is made monotone first). */
export const table = (seeds: Seed[], box: { x0: number; y0: number; x1: number; y1: number }, n = 50) => {
	const us = Array.from({ length: n + 1 }, (_, k) => k / n);
	const ms = us.map((u) => magnetization(seeds, u, box));
	for (let k = 1; k <= n; k++) ms[k] = Math.max(ms[k], ms[k - 1] + 1e-6);
	const m0 = ms[0];
	const m1 = ms[n];
	// normalized: 0 at u = 0, 1 at u = 1
	const mn = ms.map((m) => (m - m0) / (m1 - m0));
	const uOf = (s: number) => {
		if (s <= 0) return 0;
		if (s >= 1) return 1;
		let k = 1;
		while (mn[k] < s) k++;
		const t = (s - mn[k - 1]) / (mn[k] - mn[k - 1]);
		return us[k - 1] + t * (us[k] - us[k - 1]);
	};
	return { us, ms, m0, uOf };
};
