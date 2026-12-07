/**
 * Label placing for the models of «Сила Ампера», «Сила Лоренца» and «Движение заряженной частицы» (client side): a
 * label is a box (w × h, centered on its point) put at the first of its candidate points whose box keeps at least
 * `margin` px from every obstacle (points sampled along arrows, lines and around bodies) and from every label placed
 * before it; when no candidate is that free, the freest one is taken. Candidates come in order of preference. The
 * boxes are kept inside `bounds`.
 */
export type Pt = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };

export const placer = (bounds: { x0: number; y0: number; x1: number; y1: number }) => {
	const pts: Pt[] = [];
	const boxes: Box[] = [];
	/** Obstacle points along the segment a → b, about every 3 px. */
	const seg = (a: Pt, b: Pt) => {
		const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3));
		for (let k = 0; k <= n; k++) pts.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
	};
	/** A thick stroke (width w) from a to b: its axis and both edges. */
	const thick = (a: Pt, b: Pt, w: number) => {
		const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
		const nx = (-(b.y - a.y) / L) * (w / 2);
		const ny = ((b.x - a.x) / L) * (w / 2);
		seg(a, b);
		seg({ x: a.x + nx, y: a.y + ny }, { x: b.x + nx, y: b.y + ny });
		seg({ x: a.x - nx, y: a.y - ny }, { x: b.x - nx, y: b.y - ny });
	};
	/** Obstacle points along a polyline. */
	const poly = (ps: Pt[]) => {
		for (let i = 1; i < ps.length; i++) seg(ps[i - 1], ps[i]);
	};
	/** Obstacle points on a circle (a body of radius r) and its center. */
	const disc = (c: Pt, r: number) => {
		pts.push(c);
		const n = Math.max(8, Math.ceil((2 * Math.PI * r) / 3));
		for (let k = 0; k < n; k++) pts.push({ x: c.x + r * Math.cos((2 * Math.PI * k) / n), y: c.y + r * Math.sin((2 * Math.PI * k) / n) });
	};
	/** A fixed box that labels must avoid (a text that does not move). */
	const block = (b: Box) => boxes.push(b);
	const clampBox = (c: Pt, w: number, h: number): Pt => ({
		x: Math.min(bounds.x1 - w / 2, Math.max(bounds.x0 + w / 2, c.x)),
		y: Math.min(bounds.y1 - h / 2, Math.max(bounds.y0 + h / 2, c.y)),
	});
	/** Distance from the box at c to the nearest obstacle point or placed box. */
	const freeness = (c: Pt, w: number, h: number) => {
		let d = 1e9;
		for (const q of pts) d = Math.min(d, Math.hypot(Math.max(0, Math.abs(q.x - c.x) - w / 2), Math.max(0, Math.abs(q.y - c.y) - h / 2)));
		for (const o of boxes) d = Math.min(d, Math.hypot(Math.max(0, Math.abs(o.x - c.x) - (w + o.w) / 2), Math.max(0, Math.abs(o.y - c.y) - (h + o.h) / 2)));
		return d;
	};
	const best = (cands: Pt[], w: number, h: number, margin = 3): Pt => {
		let b = clampBox(cands[0], w, h);
		let bd = -1;
		for (const c0 of cands) {
			const c = clampBox(c0, w, h);
			const d = freeness(c, w, h);
			if (d > bd + 0.5) {
				bd = d;
				b = c;
			}
			if (d >= margin) break;
		}
		boxes.push({ x: b.x, y: b.y, w, h });
		return b;
	};
	/** Candidates around a point: rings of 8 (or `n`) directions at the given distances, starting from angle a0. */
	const ring = (c: Pt, ds: number[], a0 = 0, n = 8): Pt[] => {
		const out: Pt[] = [];
		for (const d of ds) for (let k = 0; k < n; k++) out.push({ x: c.x + d * Math.cos(a0 + (2 * Math.PI * k) / n), y: c.y + d * Math.sin(a0 + (2 * Math.PI * k) / n) });
		return out;
	};
	/** Candidates beside an arrow from s to t: past its tip, then on both sides near the tip and the middle. */
	const byArrow = (s: Pt, t: Pt, ds = [12, 18, 26]): Pt[] => {
		const dx = t.x - s.x;
		const dy = t.y - s.y;
		const L = Math.hypot(dx, dy) || 1;
		const ux = dx / L;
		const uy = dy / L;
		const out: Pt[] = [];
		for (const d of ds) out.push({ x: t.x + ux * d, y: t.y + uy * d });
		for (const f of [0.8, 0.55, 0.3]) for (const sgn of [1, -1]) for (const d of ds) out.push({ x: s.x + dx * f - sgn * uy * d, y: s.y + dy * f + sgn * ux * d });
		return out.concat(ring(t, [16, 26, 36]));
	};
	return { pts, boxes, seg, thick, poly, disc, block, best, ring, byArrow, freeness };
};
