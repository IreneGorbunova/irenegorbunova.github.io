/**
 * The 3D scene of a flat square frame of N turns in a uniform magnetic field, shared by FrameFluxLab and RotFrameLab.
 * World coordinates in cm: B⃗ along +y (up), the frame turns about the x axis through its center, its normal
 * n⃗ = (0, cos α, sin α), α the angle between B⃗ and n⃗. Orthographic view, equal scales on all axes: yaw 32°, pitch 17°,
 * K px per cm, the center of the frame at (CX, CY) of a 420 × 410 viewBox.
 * Field lines: one line = PER_LINE webers. The lines through the frame are exactly round(B·S·|cos α| / PER_LINE),
 * spread evenly over the frame's projection along B⃗ (its «shadow» S·|cos α| on the floor); the other lines stand on a
 * square grid of spacing 1/√(B/PER_LINE) m, so their density is proportional to B as well.
 * Turns: N = 1 is one rim; for N > 1 up to ten rims 0,3 cm apart along n⃗ (a coil seen as a thick frame), labelled.
 */
import { f1, head, lab } from './emi';

export const PER_LINE = 0.002; // Wb per drawn line
export const K = 8.6; // px per cm
const CX = 210;
const CY = 196;
const HW = 16.5; // cm, half-width of the field region (x and z)
const YB = 17; // cm, half-height of the field lines
const BETA = (32 * Math.PI) / 180;
const GAMMA = (17 * Math.PI) / 180;
type V3 = [number, number, number];
const cb = Math.cos(BETA);
const sb = Math.sin(BETA);
const cg = Math.cos(GAMMA);
const sg = Math.sin(GAMMA);
const CAM: V3 = [-sb * cg, sg, cb * cg]; // toward the viewer
const proj = (p: V3): [number, number] => {
	const x1 = p[0] * cb + p[2] * sb;
	const z1 = -p[0] * sb + p[2] * cb;
	const y2 = p[1] * cg - z1 * sg;
	return [CX + K * x1, CY - K * y2];
};
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const P = (p: V3) => {
	const [x, y] = proj(p);
	return `${f1(x)} ${f1(y)}`;
};
const seg = (cls: string, a: V3, b: V3) => `<path class="${cls}" d="M${P(a)}L${P(b)}"/>`;
const headAt = (cls: string, from: V3, to: V3, l = 8, w = 3.6) => {
	const [x0, y0] = proj(from);
	const [x1, y1] = proj(to);
	return `<path class="${cls}" d="${head(x1, y1, x1 - x0, y1 - y0, l, w)}"/>`;
};

export interface FrameState {
	B: number; // T
	a: number; // cm, side of the frame
	alpha: number; // deg, angle between B⃗ and n⃗
	N: number; // turns
}

/** The positions (x, z) of the lines through the frame: k lines spread over w × h (cm). */
const spread = (k: number, w: number, h: number) => {
	const out: [number, number][] = [];
	if (k <= 0 || w <= 0 || h <= 0) return out;
	const rows = Math.max(1, Math.min(k, Math.round(Math.sqrt((k * h) / w))));
	let left = k;
	for (let r = 0; r < rows; r++) {
		const inRow = Math.round(left / (rows - r));
		left -= inRow;
		const z = -h / 2 + ((r + 0.5) * h) / rows;
		for (let c = 0; c < inRow; c++) out.push([-w / 2 + ((c + 0.5) * w) / inRow, z]);
	}
	return out;
};

/** Draws the scene into four groups; returns the number of lines through the frame. */
export function drawFrame(g: { back: Element; frame: Element; front: Element; labels: Element }, s: FrameState): number {
	const h = s.a / 2;
	const ar = (s.alpha * Math.PI) / 180;
	const ca = Math.abs(Math.cos(ar)) < 1e-9 ? 0 : Math.cos(ar);
	const sa = Math.sin(ar);
	const n: V3 = [0, ca, sa];
	const camSide = Math.sign(dot(n, CAM)) || 1;
	const corner = (u: number, v: number, o = 0): V3 => [u, -v * sa + o * ca, v * ca + o * sa];

	// lines through the frame (exact count) and the background grid
	const S = (s.a / 100) ** 2;
	const k = Math.round((s.B * S * Math.abs(ca)) / PER_LINE + 1e-9);
	const sw = 2 * h;
	const sh = 2 * h * Math.abs(ca);
	const lines: { x: number; z: number; lit: boolean }[] = spread(k, sw, sh).map(([x, z]) => ({ x, z, lit: true }));
	const d = 100 * Math.sqrt(PER_LINE / s.B); // cm
	const m = Math.floor(HW / d + 1e-9);
	for (let i = -m; i <= m; i++)
		for (let j = -m; j <= m; j++) {
			const x = i * d;
			const z = j * d;
			if (Math.abs(x) < h + 0.6 && Math.abs(z) < sh / 2 + 0.6) continue;
			lines.push({ x, z, lit: false });
		}
	lines.sort((p, q) => dot([p.x, 0, p.z], CAM) - dot([q.x, 0, q.z], CAM));

	let back = '';
	let front = '';
	// the shadow of the frame along B⃗ on the floor
	const fl = -YB;
	if (sh > 0.05)
		back += `<path class="f3-shadow" d="M${P([-h, fl, -sh / 2])}L${P([h, fl, -sh / 2])}L${P([h, fl, sh / 2])}L${P([-h, fl, sh / 2])}Z"/>`;
	for (const [u, v] of [[-h, -h], [h, -h], [h, h], [-h, h]] as const) back += seg('f3-drop', [u, fl, v * ca], corner(u, v));
	for (const { x, z, lit } of lines) {
		const cls = lit ? 'f3-line is-lit' : 'f3-line';
		const hcls = lit ? 'f3-lhead is-lit' : 'f3-lhead';
		const p0: V3 = [x, -YB, z];
		const p1: V3 = [x, YB, z];
		const tip = headAt(hcls, [x, YB - 3, z], p1);
		const s0 = dot(n, p0);
		const s1 = dot(n, p1);
		if (Math.sign(s0) === Math.sign(s1) || Math.abs(ca) < 1e-6) {
			const side = Math.sign(s0 + s1) || 1;
			const str = seg(cls, p0, [x, YB - 2, z]) + tip;
			if (side === camSide) front += str;
			else back += str;
		} else {
			const pc: V3 = [x, -(z * sa) / ca, z];
			const low = seg(cls, p0, pc);
			const high = seg(cls, pc, [x, YB - 2, z]) + tip;
			if (Math.sign(s0) === camSide) {
				front += low;
				back += high;
			} else {
				back += low;
				front += high;
			}
		}
	}
	g.back.innerHTML = back;
	g.front.innerHTML = front;

	// the frame: rims, the axis, the normal, the angle
	const nd = s.N === 1 ? 1 : Math.min(s.N, 10);
	const step = 0.3;
	let rims = '';
	for (let t = 0; t < nd; t++) {
		const o = (t - (nd - 1) / 2) * step;
		rims += `<path class="f3-rim"${nd > 1 ? ' style="stroke-width:1.5"' : ''} d="M${P(corner(-h, -h, o))}L${P(corner(h, -h, o))}L${P(corner(h, h, o))}L${P(corner(-h, h, o))}Z"/>`;
	}
	const plate = `<path class="f3-plate" d="M${P(corner(-h, -h))}L${P(corner(h, -h))}L${P(corner(h, h))}L${P(corner(-h, h))}Z"/>`;
	const axis = seg('f3-axis', [-h - 4, 0, 0], [h + 4, 0, 0]);
	const NL = 9;
	const nTip: V3 = [0, NL * ca, NL * sa];
	const normal = seg('f3-n', [0, 0, 0], [0, (NL - 1.2) * ca, (NL - 1.2) * sa]) + headAt('f3-nhead', [0, 0, 0], nTip, 10, 4.6);
	const ref = seg('f3-ref', [0, 0, 0], [0, NL, 0]);
	let arc = '';
	const R = 4.4;
	// the angle between B⃗ and n⃗ the short way (a turned frame past 180° shows 360° − α on the other side)
	const arS = ar <= Math.PI ? ar : ar - 2 * Math.PI;
	if (Math.abs(arS) > 0.01) {
		const steps = Math.max(2, Math.round(Math.abs(arS) / 0.08));
		for (let i = 0; i <= steps; i++) {
			const t = (arS * i) / steps;
			arc += `${i ? 'L' : 'M'}${P([0, R * Math.cos(t), R * Math.sin(t)])}`;
		}
		arc = `<path class="f3-arc" d="${arc}"/>`;
	}
	const behind = camSide < 0;
	g.frame.innerHTML = (behind ? normal : '') + plate + rims + axis + ref + arc + (behind ? '' : normal);

	// labels
	const [nx, ny] = proj([0, (NL + 2.2) * ca, (NL + 2.2) * sa]);
	let L = '';
	L += `<text class="t-lab t-n" x="${f1(nx + 2)}" y="${f1(ny + 6)}" text-anchor="middle">${lab([['n', '', true]])}</text>`;
	if (Math.abs(arS) > 0.2) {
		const [axl, ayl] = proj([0, 6.6 * Math.cos(arS / 2), 6.6 * Math.sin(arS / 2)]);
		L += `<text class="t-lab" x="${f1(axl)}" y="${f1(ayl + 6)}" text-anchor="middle">${lab([['α']])}</text>`;
	}
	// B⃗: a violet arrow in the upper left corner (the direction of the field)
	L += `<path class="f3-b" d="M28 92V44"/><path class="f3-bhead" d="${head(28, 34, 0, -1, 11, 5)}"/>`;
	L += `<text class="t-lab t-b" x="40" y="58">${lab([['B', '', true]])}</text>`;
	if (s.N > 1) {
		// under the lowest corner of the frame
		const cs = [corner(-h, -h), corner(h, -h), corner(h, h), corner(-h, h)].map(proj);
		const lo = cs.reduce((p, c) => (c[1] > p[1] ? c : p));
		L += `<text class="t-small f3-nlab" x="${f1(Math.min(380, Math.max(40, lo[0])))}" y="${f1(Math.min(404, lo[1] + 22))}" text-anchor="middle">${s.N} витков</text>`;
	}
	if (sh > 2) {
		const [lx, ly] = proj([0, fl, sh / 2 + 1]);
		L += `<text class="t-small" x="${f1(lx)}" y="${f1(Math.min(404, ly + 16))}" text-anchor="middle">${lab([['S']])} |cos ${lab([['α']])}|</text>`;
	}
	g.labels.innerHTML = L;
	return k;
}
