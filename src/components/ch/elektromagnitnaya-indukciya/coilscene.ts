/**
 * The shared side view of the coil experiments of «Электромагнитная индукция» (grade 11): InductionLab and
 * MagnetCoilLab draw the same coil, magnet, field lines, leads and zero-center galvanometer from here.
 * To scale, 13 px per см (1300 px per m) in a 720 × 410 view: the coil (physics.ts: 8 см long, turn radius 2,5 см) has
 * its center at (360, 118); the magnet (10 × 2,4 см) slides along the axis between −21 and +21 см. One drawn turn
 * stands for ten real ones. The galvanometer under the coil is enlarged; its needle turns 55° at full scale and is a
 * damped pointer (ω₀ = 15 рад/с, ζ = 0,55), so it lags the current a little.
 * Sign conventions (checked with the right-hand grip rule): a positive current I runs down the front halves of the
 * turns, enters the coil through the left lead and leaves through the right one, and makes a field to the right (+x);
 * the needle turns right for I < 0, i.e. when the N pole enters from the left.
 * Server side: markup strings for the frontmatter; client side: chevrons and the needle.
 */
import { fieldLines, toPath, MAG_LEN, MAG_R, COIL_LEN, COIL_R } from './physics';

export const PXM = 1300; // px per m
export const W = 720;
export const H = 410;
export const X0 = 360;
export const Y0 = 118;
export const CL = COIL_LEN * PXM;
export const CA = COIL_R * PXM;
export const ML = MAG_LEN * PXM;
export const MR = MAG_R * PXM;
export const XL = X0 - CL / 2;
export const XR = X0 + CL / 2;
/** Field lines are drawn above this line only (the galvanometer stands below). */
export const VIEW_BOTTOM = Y0 + 104;
/** Galvanometer: pivot, radius of the scale, top of the case, terminals. */
export const GX = X0;
export const GY = 386;
export const GR = 100;
export const CASE_TOP = 240;
export const TERM_Y = 246;
export const NEEDLE_MAX = 55; // degrees at full scale
export const sx = (x: number) => X0 + x * PXM;
/** v limited to [a, b]. */
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const f1 = (v: number) => v.toFixed(1);

/** A filled arrowhead with its tip at (x, y), pointing along (ux, uy), as path data. */
export const tri = (x: number, y: number, ux: number, uy: number, l = 9, w = 4.5) => {
	const L = Math.hypot(ux, uy) || 1;
	const a = ux / L;
	const b = uy / L;
	const bx = x - a * l;
	const by = y - b * l;
	return `M${f1(x)} ${f1(y)}L${f1(bx - b * w)} ${f1(by + a * w)}L${f1(bx + b * w)} ${f1(by - a * w)}Z`;
};

/**
 * Field lines of the bar magnet (center at the origin, N to +x) in px, both halves, with arrowheads where the lines
 * cross the middle of the magnet and where they leave the N pole at 7,5 см. The line paths have fill="none" and the
 * heads stroke="none", so a <use> of them takes its color from the group around it.
 */
export const fieldLineMarkup = () => {
	const S = PXM / 100; // px per cm
	const box = { x: 52, y: 9 };
	const raw = fieldLines(10, box);
	let s = '';
	for (const sg of [1, -1]) {
		const map = (p: [number, number]): [number, number] => [p[0] * S, -sg * p[1] * S];
		for (const l of raw) {
			const d = toPath(l.pts, box, map, 2.5);
			if (d) s += `<path d="${d}" fill="none"/>`;
		}
	}
	const heads: string[] = [];
	// a head centered on (x, y): its tip 4 px ahead along the line
	const head = (x: number, y: number, ux: number, uy: number) => {
		const L = Math.hypot(ux, uy) || 1;
		return tri(x + (4 * ux) / L, y + (4 * uy) / L, ux, uy, 8, 3.8);
	};
	for (const l of raw) {
		for (const a of l.arrows) {
			if (a.y > 8.3 || a.y < MAG_R * 100 + 0.4) continue;
			for (const sg of [1, -1]) heads.push(head(a.x * S, -sg * a.y * S, Math.cos(a.a), -sg * Math.sin(a.a)));
		}
		for (let i = 1; i < l.pts.length; i++) {
			const [x0, y0] = l.pts[i - 1];
			const [x1, y1] = l.pts[i];
			if (x0 < 7.5 && x1 >= 7.5) {
				if (y1 < 8.3) for (const sg of [1, -1]) heads.push(head(x1 * S, -sg * y1 * S, x1 - x0, -sg * (y1 - y0)));
				break;
			}
		}
	}
	return s + heads.map((d) => `<path d="${d}" stroke="none"/>`).join('');
};

/**
 * The <defs> of a scene: the field lines (`#<uid>-fl`), a mask that fades them out toward the top edge and toward the
 * galvanometer (`#<uid>-fade`), and the inside of the coil (`#<uid>-in`), where the lines are drawn brighter.
 */
export const sceneDefs = (uid: string) =>
	`<linearGradient id="${uid}-g" x1="0" y1="0" x2="0" y2="${VIEW_BOTTOM}" gradientUnits="userSpaceOnUse">` +
	`<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.1" stop-color="#fff"/>` +
	`<stop offset="0.76" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
	`<mask id="${uid}-fade" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${VIEW_BOTTOM}">` +
	`<rect x="0" y="0" width="${W}" height="${VIEW_BOTTOM}" fill="url(#${uid}-g)"/></mask>` +
	`<clipPath id="${uid}-in"><rect x="${f1(XL)}" y="${f1(Y0 - CA)}" width="${f1(CL)}" height="${f1(2 * CA)}"/></clipPath>` +
	`<g id="${uid}-fl">${fieldLineMarkup()}</g>`;

/** The turns of the coil: back halves, front halves (top to bottom), the red flow dashes on the front halves. */
export const coilTurns = (N: number) => {
	const n = Math.round(N / 10);
	const step = CL / n;
	let back = '';
	let front = '';
	for (let k = 0; k < n; k++) {
		const x = f1(XL + (k + 0.5) * step);
		front += `<path d="M${x} ${f1(Y0 - CA)}A6 ${f1(CA)} 0 0 1 ${x} ${f1(Y0 + CA)}"/>`;
		back += `<path d="M${x} ${f1(Y0 + CA)}A6 ${f1(CA)} 0 0 1 ${x} ${f1(Y0 - CA)}"/>`;
	}
	return { back, front, wide: Math.min(3, 0.5 * step).toFixed(2), wideBack: Math.min(2.2, 0.4 * step).toFixed(2) };
};

/** The bar magnet, drawn N to +x around the origin; `data-body` is mirrored by the flip, the letters move. */
export const magnetMarkup = () =>
	`<rect class="cs-hit" x="${f1(-ML / 2 - 14)}" y="${f1(-MR - 26)}" width="${f1(ML + 28)}" height="${f1(2 * MR + 52)}"/>` +
	`<g data-body><rect class="cs-pole cs-pole--s" x="${f1(-ML / 2)}" y="${f1(-MR)}" width="${f1(ML / 2)}" height="${f1(2 * MR)}" rx="3"/>` +
	`<rect class="cs-pole cs-pole--n" x="0" y="${f1(-MR)}" width="${f1(ML / 2)}" height="${f1(2 * MR)}" rx="3"/>` +
	`<rect class="cs-shine" x="${f1(-ML / 2 + 3)}" y="${f1(-MR + 3)}" width="${f1(ML - 6)}" height="3.5" rx="1.75"/></g>` +
	`<text class="cs-plab" x="${f1(-ML / 4)}" y="0" dy="0.36em" text-anchor="middle" data-lab-s>S</text>` +
	`<text class="cs-plab" x="${f1(ML / 4)}" y="0" dy="0.36em" text-anchor="middle" data-lab-n>N</text>`;

/** Leads from the ends of the coil to the galvanometer, drawn in the direction of a positive current. */
export const LEAD_L = `M${f1(XL + 2)} ${TERM_Y}V${f1(Y0 + CA - 2)}`;
export const LEAD_R = `M${f1(XR - 2)} ${f1(Y0 + CA - 2)}V${TERM_Y}`;

/** The zero-center galvanometer with full scale ±full мА, minor ticks every `minor`, numbers every `major`. */
export const galvanoMarkup = (full: number, minor: number, major: number) => {
	const pt = (v: number, r: number) => {
		const a = ((v / full) * NEEDLE_MAX * Math.PI) / 180;
		return [GX + r * Math.sin(a), GY - r * Math.cos(a)];
	};
	let s = `<rect class="cs-case" x="${GX - 120}" y="${CASE_TOP}" width="240" height="${H - CASE_TOP - 4}" rx="14"/>`;
	s += `<rect class="cs-face" x="${GX - 110}" y="${CASE_TOP + 10}" width="220" height="${H - CASE_TOP - 24}" rx="9"/>`;
	for (let v = -full; v <= full + 1e-9; v += minor) {
		const big = Math.abs(v / major - Math.round(v / major)) < 1e-6;
		const [x1, y1] = pt(v, GR);
		const [x2, y2] = pt(v, GR - (big ? 11 : 6));
		s += `<path class="cs-tick${Math.abs(v) < 1e-9 ? ' cs-tick--zero' : ''}" d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}"/>`;
		if (big) {
			const [x, y] = pt(v, GR + 15);
			s += `<text class="cs-glab" x="${f1(x)}" y="${f1(y)}" text-anchor="middle">${Math.round(Math.abs(v))}</text>`;
		}
	}
	s += `<text class="cs-glab" x="${GX - 100}" y="${H - 20}">мА</text>`;
	s += `<path class="cs-needle" d="M${GX} ${GY + 10}L${GX} ${GY - GR + 4}" data-needle/>`;
	s += `<circle class="cs-pivot" cx="${GX}" cy="${GY}" r="5.5"/>`;
	s += `<circle class="cs-term" cx="${f1(XL + 2)}" cy="${TERM_Y}" r="4.5"/><circle class="cs-term" cx="${f1(XR - 2)}" cy="${TERM_Y}" r="4.5"/>`;
	return s;
};

/** A damped pointer: call every step with the target angle (degrees). */
export type Needle = { a: number; w: number };
export const needleStep = (n: Needle, target: number, dt: number) => {
	const w0 = 15;
	const z = 0.55;
	n.w += (w0 * w0 * (target - n.a) - 2 * z * w0 * n.w) * dt;
	n.a += n.w * dt;
	if (Math.abs(n.a) > 62) {
		n.a = Math.sign(n.a) * 62;
		n.w = 0;
	}
};

/**
 * Red chevrons running along wire paths drawn in the direction of a positive current. Returns an update function:
 * `phase` (px, grows while I > 0), the sign of the current and the opacity.
 */
export const chevrons = (group: SVGGElement, paths: SVGPathElement[], gap = 26) => {
	const NS = 'http://www.w3.org/2000/svg';
	const lens = paths.map((p) => p.getTotalLength());
	const slots: { w: number; s: number; el: SVGPathElement }[] = [];
	group.innerHTML = '';
	paths.forEach((_, w) => {
		for (let s = gap / 2; s < lens[w]; s += gap) {
			const el = document.createElementNS(NS, 'path');
			el.setAttribute('class', 'cs-chev');
			el.setAttribute('d', 'M-4 -4.5L1.5 0L-4 4.5');
			group.append(el);
			slots.push({ w, s, el });
		}
	});
	return (phase: number, sign: number, op: number) => {
		group.style.opacity = op.toFixed(2);
		if (op < 0.01) return;
		for (const sl of slots) {
			const L = lens[sl.w];
			let s = (sl.s + phase) % L;
			if (s < 0) s += L;
			const p = paths[sl.w];
			const a = p.getPointAtLength(s);
			const b = p.getPointAtLength(Math.min(L, s + 1));
			const c = p.getPointAtLength(Math.max(0, s - 1));
			let ang = (Math.atan2(b.y - c.y, b.x - c.x) * 180) / Math.PI;
			if (sign < 0) ang += 180;
			sl.el.setAttribute('transform', `translate(${f1(a.x)} ${f1(a.y)}) rotate(${ang.toFixed(0)})`);
		}
	};
};

/** An arrow along the axis centered at cx (length len, sign gives the direction) as [shaft, head] path data. */
export const axisArrow = (cx: number, y: number, len: number, sign: number): [string, string] => {
	const x1 = cx - (sign * len) / 2;
	const x2 = cx + (sign * len) / 2;
	return [`M${f1(x1)} ${f1(y)}L${f1(x2 - sign * 6)} ${f1(y)}`, tri(x2, y, sign, 0, 10, 5)];
};

/** The styles of the shared scene (put once into each component as an inline global style). */
export const COIL_CSS = `
.emi11 .cs-svg { touch-action: pan-y; }
.emi11 .cs-svg .cs-turn path { fill: none; stroke: color-mix(in oklab, var(--ig-v) 70%, var(--sl-color-gray-2)); stroke-width: var(--cs-turn, 3); stroke-linecap: round; }
.emi11 .cs-svg .cs-turn--back path { stroke-width: var(--cs-turn-back, 2); opacity: 0.45; }
.emi11 .cs-svg .cs-flow path { fill: none; stroke: var(--emi-i); stroke-width: 2; stroke-linecap: round; stroke-dasharray: 3 9; }
.emi11 .cs-svg .cs-end { fill: none; stroke: color-mix(in oklab, var(--ig-v) 45%, var(--sl-color-gray-4)); stroke-width: 1.4; }
.emi11 .cs-svg .cs-fl { fill: var(--emi-line); stroke: var(--emi-line); stroke-width: 1.2; }
.emi11 .cs-svg .cs-fl--in { fill: var(--emi-line-lit); stroke: var(--emi-line-lit); stroke-width: 2; }
.emi11 .cs-svg .cs-pole { stroke: color-mix(in oklab, var(--sl-color-black) 30%, transparent); stroke-width: 1; }
.emi11 .cs-svg .cs-pole--n { fill: var(--emi-n-pole); }
.emi11 .cs-svg .cs-pole--s { fill: var(--emi-s-pole); }
.emi11 .cs-svg .cs-shine { fill: rgb(255 255 255 / 0.25); }
.emi11 .cs-svg .cs-plab { fill: var(--sl-color-black); font-size: 18px; font-weight: 700; }
.emi11 .cs-svg .cs-hit { fill: transparent; }
.emi11 .cs-svg .cs-drag { cursor: grab; touch-action: none; outline: none; }
.emi11 .cs-svg .cs-drag:active { cursor: grabbing; }
.emi11 .cs-svg .cs-drag:focus-visible .cs-hit { stroke: var(--sl-color-accent); stroke-width: 2; stroke-dasharray: 5 4; }
.emi11 .cs-svg .cs-wire { fill: none; stroke: var(--g7-line); stroke-width: 2.4; stroke-linejoin: round; }
.emi11 .cs-svg .cs-chev { fill: none; stroke: var(--emi-i); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.emi11 .cs-svg .cs-case { fill: var(--sl-color-gray-6); stroke: var(--sl-color-gray-4); stroke-width: 1.5; }
.emi11 .cs-svg .cs-face { fill: var(--g7-paper); stroke: var(--sl-color-gray-5); }
.emi11 .cs-svg .cs-tick { stroke: var(--sl-color-gray-3); stroke-width: 1.3; }
.emi11 .cs-svg .cs-tick--zero { stroke: var(--sl-color-gray-1); stroke-width: 2.2; }
.emi11 .cs-svg .cs-glab { font-size: 15px; fill: var(--sl-color-gray-2); font-variant-numeric: tabular-nums; }
.emi11 .cs-svg .cs-needle { stroke: var(--g7-ink); stroke-width: 2.8; stroke-linecap: round; }
.emi11 .cs-svg .cs-pivot, .emi11 .cs-svg .cs-term { fill: var(--g7-ink); }
.emi11 .cs-svg .cs-b { stroke: var(--emi-b); stroke-width: 3.2; stroke-linecap: round; fill: none; }
.emi11 .cs-svg .cs-bh { fill: var(--emi-b); }
.emi11 .cs-svg .cs-bi { stroke: var(--emi-bi); stroke-width: 3.2; stroke-linecap: round; fill: none; }
.emi11 .cs-svg .cs-bih { fill: var(--emi-bi); }
.emi11 .cs-svg .cs-f { stroke: var(--emi-f); stroke-width: 3.2; stroke-linecap: round; fill: none; }
.emi11 .cs-svg .cs-fh { fill: var(--emi-f); }
.emi11 .cs-svg .cs-note { font-size: 14px; fill: var(--sl-color-gray-3); }
.emi11 .cs-svg .t-lab { font-size: 19px; }
.emi11 .cs-svg .t-lab .t-i { font-size: 22px; }
@container (max-width: 34rem) {
	.emi11 .cs-svg .cs-glab { font-size: 25px; }
	.emi11 .cs-svg .cs-plab { font-size: 24px; }
	.emi11 .cs-svg .t-lab { font-size: 28px; stroke-width: 6px; }
	.emi11 .cs-svg .t-lab .t-i { font-size: 30px; }
	.emi11 .cs-svg .cs-note { font-size: 24px; }
}
`;
