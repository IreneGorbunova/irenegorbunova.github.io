/**
 * Placing labels in the pictures of sections 1–2 of «Магнитное поле. Сила Ампера и сила Лоренца» (client side): a label
 * box w × h goes to the first candidate center (in order of preference) that keeps at least `margin` px from every
 * obstacle point and every box placed before it; when none does, to the freest candidate. Boxes are kept inside the
 * drawing [x0, x1] × [y0, y1].
 */
export type Pt = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };

export const placer = (pts: Pt[], area: { x0: number; y0: number; x1: number; y1: number }, margin = 3) => {
	const boxes: Box[] = [];
	const clear = (c: Pt, w: number, h: number) => {
		let d = 1e9;
		for (const q of pts) d = Math.min(d, Math.hypot(Math.max(0, Math.abs(q.x - c.x) - w / 2), Math.max(0, Math.abs(q.y - c.y) - h / 2)));
		for (const o of boxes) d = Math.min(d, Math.hypot(Math.max(0, Math.abs(o.x - c.x) - (w + o.w) / 2), Math.max(0, Math.abs(o.y - c.y) - (h + o.h) / 2)));
		return d;
	};
	return {
		boxes,
		/** The chosen center for a box w × h among `cands`; the box is remembered. */
		best(cands: Pt[], w: number, h: number): Pt {
			let b = cands[0];
			let bd = -1;
			for (const c0 of cands) {
				const c = { x: Math.min(area.x1 - w / 2, Math.max(area.x0 + w / 2, c0.x)), y: Math.min(area.y1 - h / 2, Math.max(area.y0 + h / 2, c0.y)) };
				const d = clear(c, w, h);
				if (d > bd + 0.5) {
					bd = d;
					b = c;
				}
				if (d >= margin) break;
			}
			boxes.push({ x: b.x, y: b.y, w, h });
			return b;
		},
		/** Clearance of a box at c from everything placed so far (for tests). */
		clear,
	};
};

/** Points along a segment, every `step` px (obstacles for the placer). */
export const segPts = (a: Pt, b: Pt, step = 4): Pt[] => {
	const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
	return Array.from({ length: n + 1 }, (_, k) => ({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }));
};

/** Candidates round the tip of an arrow from s to t: beyond the tip, then beside its shaft, then round the tip. */
export const arrowCands = (s: Pt, t: Pt): Pt[] => {
	const dx = t.x - s.x;
	const dy = t.y - s.y;
	const L = Math.hypot(dx, dy) || 1;
	const ux = dx / L;
	const uy = dy / L;
	const out: Pt[] = [];
	for (const d of [12, 18, 26]) out.push({ x: t.x + ux * d, y: t.y + uy * d });
	for (const f of [0.8, 0.55, 0.35]) for (const sg of [1, -1]) for (const d of [12, 19, 26]) out.push({ x: s.x + dx * f - sg * uy * d, y: s.y + dy * f + sg * ux * d });
	for (let a = 0; a < 8; a++) for (const d of [15, 24, 34]) out.push({ x: t.x + d * Math.cos((a * Math.PI) / 4), y: t.y + d * Math.sin((a * Math.PI) / 4) });
	return out;
};
