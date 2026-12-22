/**
 * Client helpers of the figures of «Элементарные частицы» (grade 11): particles as balls, symbols with a tilde for antiparticles, springs of the
 * strong force, waves of light, arrows. The shared ones are re-exported, not copied.
 */
import { mk, f1 } from '../radiosvyaz/ui';
import { setArrow } from '../mehanicheskie-kolebaniya/mk';
import { vecArrows } from '../elektromagnitnaya-indukciya/emi';
export { mk, f1, slider } from '../radiosvyaz/ui';
export { loop, fmt, fmtTrim, fmtInt, svgPoint, ease, clamp, rng, segment } from '../g7/kit';
export { press, poly } from '../mehanicheskie-kolebaniya/mk';
export { scheme, uid, wrap } from '../izluchenie-i-spektry/ui';
export { cycle } from '../teoriya-otnositelnosti/ui';
export { vecArrows, setArrow };
export { lab } from '../elektromagnitnaya-indukciya/emi';

type G = SVGGElement;
/** 0 … 1 while t runs from a to b. */
export const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
/** Moves a group to (x, y), scaled by k. */
export const place = (g: Element, x: number, y: number, k = 1) => g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})${k === 1 ? '' : ` scale(${k.toFixed(3)})`}`);

/** A symbol: a letter, a tilde over it (an antiparticle), an index above or below. */
export interface Sym {
	sym: string;
	bar?: boolean;
	sup?: string;
	sub?: string;
}
const HALF: Record<string, number> = { 'Δ': 0.34, W: 0.47, Z: 0.31, H: 0.36, 'μ': 0.29, 'π': 0.31, 'ν': 0.25, 'γ': 0.25 }; // half the width of a letter, em
const TALL = /[dbA-ZΔ]/;
/** Draws a symbol of the size `s` px, the letter centered at x, its baseline at y; the color is `fill` and `color` of the parent. */
export const symbol = (p: Element, x: number, y: number, s: number, { sym, bar, sup, sub }: Sym) => {
	const g = mk(p, 'g', { style: `font-size:${f1(s)}px` });
	mk(g, 'text', { class: 'ep-l', x: f1(x), y: f1(y), 'text-anchor': 'middle' }, sym);
	const w = HALF[sym] ?? 0.29;
	if (bar) {
		const ty = y - (TALL.test(sym) ? 0.86 : 0.68) * s;
		const a = 0.25 * s;
		mk(g, 'path', { class: 'ep-tilde', 'stroke-width': f1(Math.max(1.2, 0.1 * s)), d: `M${f1(x - a)} ${f1(ty + 0.06 * s)}q${f1(a / 2)} ${f1(-0.17 * s)} ${f1(a)} ${f1(-0.03 * s)}t${f1(a)} ${f1(-0.03 * s)}` });
	}
	for (const [t, dy] of [[sup, -0.38], [sub, 0.2]] as const) if (t) mk(g, 'text', { class: 'ep-l', x: f1(x + (w + 0.04) * s), y: f1(y + dy * s), style: `font-size:${f1(Math.max(9, 0.66 * s))}px` }, t);
	return g;
};
/** The same symbol for HTML (styles .ep-bar in EpStyles). */
export const symHtml = ({ sym, bar, sup, sub }: Sym) => `${bar ? `<span class="ep-bar${TALL.test(sym) ? ' is-tall' : ''}">${sym}</span>` : sym}${sup ? `<sup>${sup}</sup>` : ''}${sub ? `<sub>${sub}</sub>` : ''}`;

export type Kind = 'p' | 'n' | 'e' | 'pos' | 'nu' | 'anu' | 'pi0' | 'mu' | 'gamma' | 'higgs' | 'pi' | 'u' | 'd' | 'U' | 'D';
/** Color class and mark of each particle: a sign of the charge or a symbol. */
const LOOK: Record<Kind, { c: string; sign?: 1 | -1; sym?: Sym; anti?: boolean }> = {
	p: { c: 'p', sign: 1 },
	n: { c: 'n' },
	e: { c: 'e', sign: -1 },
	pos: { c: 'pos', sign: 1 },
	nu: { c: 'nu', sym: { sym: 'ν' } },
	anu: { c: 'nu', sym: { sym: 'ν', bar: true } },
	pi0: { c: 'pi', sym: { sym: 'π', sup: '0' } },
	pi: { c: 'pi', sym: { sym: 'π' } },
	mu: { c: 'mu', sym: { sym: 'μ' } },
	gamma: { c: 'g', sym: { sym: 'γ' } },
	higgs: { c: 'h', sym: { sym: 'H' } },
	u: { c: 'u', sym: { sym: 'u' } },
	d: { c: 'd', sym: { sym: 'd' } },
	U: { c: 'u', sym: { sym: 'u', bar: true }, anti: true },
	D: { c: 'd', sym: { sym: 'd', bar: true }, anti: true },
};
/** A particle as a ball of radius r around (0, 0); `letter` puts a symbol on it instead of its usual mark, null leaves it blank. */
export const ball = (p: Element, kind: Kind, r: number, letter?: Sym | null) => {
	const { c, sign, sym, anti } = LOOK[kind];
	const g = mk(p, 'g', { class: `ep-ball c-${c}${anti ? ' is-anti' : ''}` });
	const ring = anti ? Math.max(1.6, r * 0.17) : 0;
	if (anti) g.style.setProperty('--ring', f1(ring));
	mk(g, 'circle', { r: f1(r - ring / 2) });
	if (letter === null) return g;
	const s = letter ?? (sign ? undefined : sym);
	if (s) {
		const size = r * (s.sup ? 1.05 : 1.25);
		symbol(g, s.sup ? -0.2 * size : 0, size * (s.bar ? 0.38 : TALL.test(s.sym) ? 0.35 : 0.28), size, s);
	} else if (sign) {
		const a = r * 0.5;
		mk(g, 'path', { class: 'ep-sign', 'stroke-width': f1(Math.max(1.2, r * 0.22)), d: `M${f1(-a)} 0H${f1(a)}${sign > 0 ? `M0 ${f1(-a)}V${f1(a)}` : ''}` });
	}
	return g;
};
/** A nucleon seen from inside: a bag of radius R with three quarks and the springs between them, around (0, 0). */
export const openNucleon = (p: Element, quarks: ('u' | 'd')[], R: number, rq = R * 0.3, turn = -Math.PI / 2) => {
	const g = mk(p, 'g', { class: quarks.filter((q) => q === 'u').length === 2 ? 'c-p' : 'c-n' });
	mk(g, 'circle', { class: 'ep-bag', r: f1(R) });
	const at = quarks.map((_, i) => ({ x: 0.52 * R * Math.cos(turn + (i * 2 * Math.PI) / 3), y: 0.52 * R * Math.sin(turn + (i * 2 * Math.PI) / 3) }));
	at.forEach((a, i) => mk(g, 'path', { class: 'ep-glue', 'stroke-width': 1.4, d: spring(a, at[(i + 1) % 3], 3, R * 0.07) }));
	const balls = quarks.map((q, i) => {
		const b = ball(g, q, rq);
		place(b, at[i].x, at[i].y);
		return b;
	});
	return { g, balls, at };
};

type P = { x: number; y: number };
/** A line from a to b that runs sideways as a sine: n whole waves of the amplitude w; `phase` in turns; it is straight at its ends. */
export const wavy = (a: P, b: P, n: number, w: number, phase = 0) => {
	const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
	const [ux, uy] = [(b.x - a.x) / L, (b.y - a.y) / L];
	const N = Math.max(8, Math.ceil(L / 1.6));
	let d = '';
	for (let i = 0; i <= N; i++) {
		const s = (L * i) / N;
		const o = w * Math.min(1, s / 5, (L - s) / 5) * Math.sin(2 * Math.PI * ((n * i) / N - phase));
		d += `${i ? 'L' : 'M'}${(a.x + ux * s - uy * o).toFixed(1)} ${(a.y + uy * s + ux * o).toFixed(1)}`;
	}
	return d;
};
/** The spring of the strong force from a to b: n loops of the half-width w. */
export const spring = (a: P, b: P, n: number, w: number) => {
	const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
	const [ux, uy] = [(b.x - a.x) / L, (b.y - a.y) / L];
	const N = n * 14;
	const k = Math.min(1.25 * w, (0.9 * L) / n); // how far a loop reaches back
	let d = '';
	for (let i = 0; i <= N; i++) {
		const f = i / N;
		const t = 2 * Math.PI * n * f;
		const e = Math.min(1, i / 7, (N - i) / 7);
		const s = L * f + e * k * Math.sin(t) * 0.9;
		const o = e * w * Math.cos(t);
		d += `${i ? 'L' : 'M'}${(a.x + ux * s - uy * o).toFixed(1)} ${(a.y + uy * s + ux * o).toFixed(1)}`;
	}
	return d;
};

/** An arrow of the color `a` (any CSS color): the returned function moves it; an arrow shorter than 3 px disappears. */
export const arrow = (p: Element, color?: string, h = 9, w = 4.5) => {
	const g = mk(p, 'g', color ? { style: `--a:${color}` } : {});
	const s = mk(g, 'path', { class: 'ep-ar' });
	const t = mk(g, 'path', { class: 'ep-ah' });
	return Object.assign((x1: number, y1: number, x2: number, y2: number) => void setArrow(s, t, x1, y1, x2, y2, h, w), { g });
};
/** A letter with the arrow of a vector over it. */
export const vector = (p: Element, letter: string, x: number, y: number, cls = '', anchor = 'middle') => {
	const g = mk(p, 'g');
	const t = mk(g, 'text', { class: cls, x: f1(x), y: f1(y), 'text-anchor': anchor });
	mk(t, 'tspan', { class: 't-i t-vec' }, letter);
	vecArrows(g);
	document.fonts?.ready.then(() => vecArrows(g));
	return g;
};
/** The magnetic field at right angles to the picture: a circle with a cross (from the viewer) or a dot (to the viewer). */
export const fieldMark = (p: Element, x: number, y: number, dir: 'in' | 'out', r = 8, cls = 'ep-ln') => {
	const g = mk(p, 'g');
	const k = r * 0.68;
	mk(g, 'circle', { class: cls, cx: f1(x), cy: f1(y), r });
	mk(g, 'path', { class: cls, d: dir === 'in' ? `M${f1(x - k)} ${f1(y - k)}l${f1(2 * k)} ${f1(2 * k)}m0 ${f1(-2 * k)}l${f1(-2 * k)} ${f1(2 * k)}` : `M${f1(x)} ${f1(y)}h.01`, ...(dir === 'out' ? { style: 'stroke-width:4.5' } : {}) });
	return g;
};
