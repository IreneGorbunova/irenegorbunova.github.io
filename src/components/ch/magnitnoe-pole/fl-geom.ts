/**
 * Build-time geometry of FieldLinesLab («Линии магнитной индукции и линии напряжённости»): every line, arrowhead and
 * vector of the six panels, in the panel's own pixels (W × H, y down). Each panel has a static part (lines, bodies)
 * and a part for each of its two states (dir = +1 and −1: the current reversed, the magnet turned, the charges
 * swapped), because a reversal only turns every arrow round.
 *
 *   wire  — a long straight current seen end-on; dir = +1 toward the viewer (⊙). Lines: circles with radii in a
 *           geometric progression (×1,5), so their spacing grows as r and their density falls as 1/r, as B does.
 *           ⊙ → counterclockwise (right-hand grip rule). B⃗ at three points: length ∝ 1/r (B = μ₀I/(2πr)).
 *   point — one point charge; dir = +1 positive. Twelve radial lines; E⃗ at three points, length ∝ 1/r².
 *   bar   — a bar magnet (equivalent to the coil of field.ts: 20 turns, 10 см × 4,4 см) at 11 px per см; dir = +1
 *           N on the right. The exact coil field (field.ts coilField) traced outside (solid) and inside (dashed): every
 *           line is closed. B⃗ at three points: length ∝ |B|, from the same field.
 *   dipole— +q and −q 124 px apart, the 3D Coulomb field cut by the plane (as postoyannye-magnity/kinds.ts):
 *           the lines start on + and end on −. E⃗ at three points: length ∝ |E|.
 *   coil  — a long coil, 24 turns, length 16 см, radius 3 см (length/diameter ≈ 2,7), 13 px per см, the exact field of
 *           its turns (field.ts loopField); dir = +1: ⊙ on top, ⊗ below, the field inside to the right, the right end N.
 *           Inside, the lines are parallel and equally spaced: the field is uniform; B⃗ at three points inside differs
 *           by less than 6 % (166, 177 and 175 мкТл per ампер of current).
 *   plates— a parallel-plate capacitor seen edge-on: two plates 192 px long, 80 px apart, each a row of 97 equal
 *           line charges (the 2D field of long plates, ∝ 1/r); dir = +1 left plate positive. Seven lines from the
 *           inner face of + to −; between the plates they are parallel and equally spaced: uniform. E⃗ at three points
 *           inside, equal within 6 %.
 * Vector lengths: each panel has its own scale (the longest of its three arrows is 44 px); the arrows show where the
 * field is stronger and its direction, not values. No numbers are given.
 */
import { COIL, coilField, coilTurnsX, crossings, loopField, thin, traceLine } from '../magnitnoe-pole-toka/field';

export const W = 320;
export const H = 230;
const CX = W / 2;
const CY = H / 2;
const f1 = (v: number) => (Math.round(v * 10) / 10).toString();
export const AR = 'M5 0L-4 -4L-4 4Z';

export type Head = { x: number; y: number; deg: number };
export type Vec = { x1: number; y1: number; x2: number; y2: number; lx: number; ly: number };
export type Panel = {
	paths: string[]; // solid lines
	dashed?: string[]; // lines inside a magnet
	heads: Head[]; // arrowheads for dir = +1 (for −1 they turn by 180°)
	vecs: Vec[]; // vectors for dir = +1 (for −1 the tip and the tail swap about the middle: see flip())
};

/** A vector of length L along the unit direction (ux, uy) from (x, y); its label 13 px to one side of the shaft. */
const mkVec = (x: number, y: number, ux: number, uy: number, L: number, side = 1): Vec => {
	const x2 = x + ux * L;
	const y2 = y + uy * L;
	// label: beside the middle of the shaft (beside the tip for a short arrow), on the chosen side; side = 0 puts it
	// beyond the tip, on the line of the arrow (used between parallel lines of a uniform field)
	const m = L < 24 ? 0.8 : 0.5;
	const lx = side ? x + ux * L * m - uy * 13 * side : x2 + ux * 11;
	const ly = side ? y + uy * L * m + ux * 13 * side : y2 + uy * 11;
	return { x1: x, y1: y, x2, y2, lx, ly };
};
/** The same vector for the reversed field: it starts at the same point and points the other way. */
export const flip = (v: Vec): Vec => {
	const dx = v.x2 - v.x1;
	const dy = v.y2 - v.y1;
	return { x1: v.x1, y1: v.y1, x2: v.x1 - dx, y2: v.y1 - dy, lx: 2 * v.x1 - v.lx, ly: 2 * v.y1 - v.ly };
};

const pathOf = (pts: [number, number][], closed = false) => 'M' + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L') + (closed ? 'Z' : '');

/** Point and direction (degrees, screen) at the fraction t of a screen polyline's length. */
const along = (pts: [number, number][], t: number): Head => {
	let total = 0;
	for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
	let acc = 0;
	const s = t * total;
	for (let i = 1; i < pts.length; i++) {
		const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
		if (acc + l >= s) {
			const k = (s - acc) / (l || 1);
			return {
				x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k,
				y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k,
				deg: (Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) * 180) / Math.PI,
			};
		}
		acc += l;
	}
	const n = pts.length - 1;
	return { x: pts[n][0], y: pts[n][1], deg: 0 };
};

// ---------- the straight current
export const WIRE_R = [18, 27, 40.5, 61, 91];
export function wire(): Panel {
	const heads: Head[] = [];
	WIRE_R.forEach((r, k) => {
		for (const a0 of [0.35 + 0.62 * k, 0.35 + 0.62 * k + Math.PI]) {
			const x = CX + r * Math.cos(a0);
			const y = CY - r * Math.sin(a0);
			if (x < 8 || x > W - 8 || y < 8 || y > H - 8) continue;
			// counterclockwise on the screen: the tangent (−sin a, −cos a) in screen axes
			heads.push({ x, y, deg: (Math.atan2(-Math.cos(a0), -Math.sin(a0)) * 180) / Math.PI });
		}
	});
	// B⃗ at three points between the circles, length ∝ 1/r: 44 px at r = 22
	const pts = [
		{ r: 22, a: (215 * Math.PI) / 180 },
		{ r: 50, a: (-20 * Math.PI) / 180 },
		{ r: 76, a: (118 * Math.PI) / 180 },
	];
	const vecs = pts.map(({ r, a }) => mkVec(CX + r * Math.cos(a), CY - r * Math.sin(a), -Math.sin(a), -Math.cos(a), (40 * 22) / r, -1));
	return { paths: WIRE_R.map((r) => `M${f1(CX + r)} ${CY}A${r} ${r} 0 1 0 ${f1(CX - r)} ${CY}A${r} ${r} 0 1 0 ${f1(CX + r)} ${CY}Z`), heads, vecs };
}

// ---------- one point charge
export function point(): Panel {
	const paths: string[] = [];
	const heads: Head[] = [];
	for (let k = 0; k < 12; k++) {
		const a = (k * Math.PI) / 6;
		const c = Math.cos(a);
		const s = -Math.sin(a);
		const rEnd = Math.min(c ? (c > 0 ? (W - 2 - CX) / c : (2 - CX) / c) : 1e9, s ? (s > 0 ? (H - 2 - CY) / s : (2 - CY) / s) : 1e9);
		paths.push(`M${f1(CX + 12 * c)} ${f1(CY + 12 * s)}L${f1(CX + rEnd * c)} ${f1(CY + rEnd * s)}`);
		const rh = k % 2 ? 46 : 84;
		heads.push({ x: CX + rh * c, y: CY + rh * s, deg: (Math.atan2(s, c) * 180) / Math.PI });
	}
	// E⃗ between the lines, length ∝ 1/r²: 44 px at r = 30
	const pts = [
		{ r: 30, a: (195 * Math.PI) / 180 },
		{ r: 45, a: (-15 * Math.PI) / 180 },
		{ r: 60, a: (105 * Math.PI) / 180 },
	];
	const vecs = pts.map(({ r, a }) => mkVec(CX + r * Math.cos(a), CY - r * Math.sin(a), Math.cos(a), -Math.sin(a), 44 * (30 / r) ** 2, 1));
	return { paths, heads, vecs };
}

// ---------- the bar magnet (= the coil of field.ts)
export const SB = 11; // px per см
const XB = (x: number) => CX + x * SB;
const YB = (y: number) => CY - y * SB;
export const BAR = { x: XB(-COIL.len / 2), y: YB(COIL.a), w: COIL.len * SB, h: 2 * COIL.a * SB };
export function bar(): Panel {
	const box = { x: W / 2 / SB + 1, y: H / 2 / SB + 1 };
	const ls: { pts: [number, number][]; closed: boolean }[] = [];
	for (const y0 of [0.4, 0.95, 1.5, 1.95]) for (const s of [1, -1]) {
		const l = traceLine(coilField, 0, s * y0, box);
		ls.push({ pts: thin(l.pts), closed: l.closed });
	}
	ls.push({ pts: [[-box.x, 0], [box.x, 0]], closed: false });
	const scr = (l: { pts: [number, number][] }) => l.pts.map(([x, y]) => [XB(x), YB(y)] as [number, number]);
	const paths = ls.map((l) => pathOf(scr(l), l.closed));
	const heads: Head[] = [];
	for (const l of ls)
		for (const c of crossings(l.pts, [0, -9.2, 9.2])) {
			const x = XB(c.x);
			const y = YB(c.y);
			if (y < 8 || y > H - 8) continue;
			if (heads.some((h) => Math.hypot(h.x - x, h.y - y) < 14)) continue;
			heads.push({ x, y, deg: (-c.ang * 180) / Math.PI });
		}
	const P: [number, number, number][] = [
		[6.4, 0, 1],
		[0, 3.6, 1],
		[-6.9, 2.1, 1],
	];
	const B = P.map(([x, y]) => coilField(x, y));
	const m = Math.max(...B.map(([bx, by]) => Math.hypot(bx, by)));
	const vecs = P.map(([x, y, side], i) => {
		const [bx, by] = B[i];
		const b = Math.hypot(bx, by);
		return mkVec(XB(x), YB(y), bx / b, -by / b, (44 * b) / m, side);
	});
	return { paths, dashed: paths, heads, vecs };
}

// ---------- two opposite charges (3D Coulomb field in the plane)
export const DIP = { d: 62 };
export function dipole(): Panel {
	const qs = [
		{ x: CX - DIP.d, y: CY, q: 1 },
		{ x: CX + DIP.d, y: CY, q: -1 },
	];
	const fld = (x: number, y: number): [number, number] => {
		let ex = 0;
		let ey = 0;
		for (const c of qs) {
			const dx = x - c.x;
			const dy = y - c.y;
			const r2 = dx * dx + dy * dy;
			const k = c.q / (r2 * Math.sqrt(r2));
			ex += k * dx;
			ey += k * dy;
		}
		return [ex, ey];
	};
	const paths: string[] = [];
	const heads: Head[] = [];
	const N = 14;
	for (let k = 0; k < N; k++) {
		const a = (2 * Math.PI * k) / N + Math.PI / N;
		let x = qs[0].x + 9 * Math.cos(a);
		let y = qs[0].y + 9 * Math.sin(a);
		const pts: [number, number][] = [[x, y]];
		let ended = false;
		for (let i = 0; i < 3000; i++) {
			const [ex, ey] = fld(x, y);
			const e = Math.hypot(ex, ey);
			const [mx, my] = fld(x + (ex / e) * 0.4, y + (ey / e) * 0.4);
			const m = Math.hypot(mx, my);
			x += (mx / m) * 0.8;
			y += (my / m) * 0.8;
			if (i % 3 === 2) pts.push([x, y]);
			if (Math.hypot(x - qs[1].x, y - qs[1].y) < 9) {
				ended = true;
				break;
			}
			if (x < -80 || x > W + 80 || y < -80 || y > H + 80) break;
		}
		pts.push([x, y]);
		paths.push(pathOf(pts));
		if (ended) heads.push(along(pts, 0.5));
		else {
			const h = along(pts, 0.12);
			heads.push(h);
			// the mirror twin of a line that runs away comes back into −q
			const tw = pts.map(([px, py]) => [2 * CX - px, py] as [number, number]).reverse();
			paths.push(pathOf(tw));
			heads.push(along(tw, 0.88));
		}
	}
	paths.push(`M${qs[0].x + 9} ${CY}L${qs[1].x - 9} ${CY}`, `M2 ${CY}L${qs[0].x - 9} ${CY}`, `M${qs[1].x + 9} ${CY}L${W - 2} ${CY}`);
	heads.push({ x: CX, y: CY, deg: 0 }, { x: 26, y: CY, deg: 180 }, { x: W - 26, y: CY, deg: 180 });
	const P: [number, number, number][] = [
		[CX + 30, CY - 44, -1],
		[CX - DIP.d - 2, CY - 52, -1],
		[CX + 34, CY + 74, 1],
	];
	const E = P.map(([x, y]) => fld(x, y));
	const m = Math.max(...E.map(([ex, ey]) => Math.hypot(ex, ey)));
	const vecs = P.map(([x, y, side], i) => {
		const [ex, ey] = E[i];
		const e = Math.hypot(ex, ey);
		return mkVec(x, y, ex / e, ey / e, (44 * e) / m, side);
	});
	return { paths: paths.filter((d) => d.length > 12), heads: heads.filter((h) => h.x > 8 && h.x < W - 8 && h.y > 8 && h.y < H - 8), vecs };
}

// ---------- the long coil
export const LC = { n: 24, a: 3, len: 16, s: 13 }; // turns, radius см, length см, px per см
const XL = (x: number) => CX + x * LC.s;
const YL = (y: number) => CY - y * LC.s;
export const lcTurns = () => Array.from({ length: LC.n }, (_, j) => -LC.len / 2 + (LC.len / LC.n) * (j + 0.5));
const lcField = (x: number, y: number): [number, number] => {
	let bx = 0;
	let by = 0;
	for (const x0 of lcTurns()) {
		const [fx, fy] = loopField(LC.a, x0, x, y);
		bx += fx;
		by += fy;
	}
	return [bx, by];
};
export const LCBOX = { x: XL(-LC.len / 2), y: YL(LC.a), w: LC.len * LC.s, h: 2 * LC.a * LC.s, r: 0.13 * LC.s };
export function coil(): Panel & { vals: number[] } {
	const box = { x: W / 2 / LC.s + 1, y: H / 2 / LC.s + 1 };
	const ls: { pts: [number, number][]; closed: boolean }[] = [];
	for (const y0 of [1, 2]) for (const s of [1, -1]) {
		const l = traceLine(lcField, 0, s * y0, box, 0.06, 9000);
		ls.push({ pts: thin(l.pts), closed: l.closed });
	}
	ls.push({ pts: [[-box.x, 0], [box.x, 0]], closed: false });
	const paths = ls.map((l) => pathOf(l.pts.map(([x, y]) => [XL(x), YL(y)] as [number, number]), l.closed));
	const heads: Head[] = [];
	for (const l of ls)
		for (const c of crossings(l.pts, [-3.6, 3.6, 0, -10.6, 10.6])) {
			const x = XL(c.x);
			const y = YL(c.y);
			if (y < 8 || y > H - 8 || x < 8 || x > W - 8) continue;
			if (Math.abs(c.x) < 1 && Math.abs(c.y) > LC.a) continue; // the top and the bottom outside: no room
			if (heads.some((h) => Math.hypot(h.x - x, h.y - y) < 14)) continue;
			heads.push({ x, y, deg: (-c.ang * 180) / Math.PI });
		}
	// B⃗ at three points inside (between the lines), equal within a few per cent
	const P: [number, number, number][] = [
		[-5.2, 1.5, 0],
		[-1.8, -1.5, 0],
		[1.6, 1.5, 0],
	];
	const B = P.map(([x, y]) => lcField(x, y));
	const vals = B.map(([bx, by]) => Math.hypot(bx, by));
	const m = Math.max(...vals);
	const vecs = P.map(([x, y, side], i) => {
		const [bx, by] = B[i];
		const b = Math.hypot(bx, by);
		return mkVec(XL(x), YL(y), bx / b, -by / b, (44 * b) / m, side);
	});
	return { paths, heads, vecs, vals };
}

// ---------- the parallel-plate capacitor
export const PL = { x1: CX - 40, x2: CX + 40, y0: CY - 96, y1: CY + 96, n: 97 };
export function plates(): Panel & { vals: number[] } {
	const src: { x: number; y: number; q: number }[] = [];
	for (let i = 0; i < PL.n; i++) {
		const y = PL.y0 + ((PL.y1 - PL.y0) * i) / (PL.n - 1);
		src.push({ x: PL.x1, y, q: 1 }, { x: PL.x2, y, q: -1 });
	}
	const fld = (x: number, y: number): [number, number] => {
		let ex = 0;
		let ey = 0;
		for (const c of src) {
			const dx = x - c.x;
			const dy = y - c.y;
			const r2 = dx * dx + dy * dy + 0.5;
			ex += (c.q * dx) / r2;
			ey += (c.q * dy) / r2;
		}
		return [ex, ey];
	};
	const paths: string[] = [];
	const heads: Head[] = [];
	for (let k = -3; k <= 3; k++) {
		let x = PL.x1 + 4;
		let y = CY + k * 25;
		const pts: [number, number][] = [[PL.x1 + 3, y]];
		for (let i = 0; i < 400 && x < PL.x2 - 3; i++) {
			const [ex, ey] = fld(x, y);
			const e = Math.hypot(ex, ey);
			x += (ex / e) * 0.5;
			y += (ey / e) * 0.5;
			if (i % 4 === 3) pts.push([x, y]);
		}
		pts.push([PL.x2 - 3, y]);
		paths.push(pathOf(pts));
		heads.push(along(pts, 0.5));
	}
	const P: [number, number, number][] = [
		[CX - 34, CY - 62.5, 0],
		[CX - 22, CY - 12.5, 0],
		[CX - 34, CY + 37.5, 0],
	];
	const E = P.map(([x, y]) => fld(x, y));
	const vals = E.map(([ex, ey]) => Math.hypot(ex, ey));
	const m = Math.max(...vals);
	const vecs = P.map(([x, y, side], i) => {
		const [ex, ey] = E[i];
		const e = Math.hypot(ex, ey);
		return mkVec(x, y, ex / e, ey / e, (40 * e) / m, side);
	});
	return { paths, heads, vecs, vals };
}

export { coilTurnsX };
