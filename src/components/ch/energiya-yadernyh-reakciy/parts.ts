/**
 * Things that stand in several figures of «Энергия ядерных реакций» (grade 11): a nucleus given by its key or by A and Z, the notation of a
 * reaction for KaTeX, numbers. The drawing of nuclei and particles is that of «Физика атомного ядра» (draw.ts). Client side.
 */
import { mk, fmt, fmtTrim } from '../fizika-atomnogo-yadra/ui';
import { nucleus, outerRadius, pack, type Nucleon } from '../fizika-atomnogo-yadra/draw';
import { partsOf, type Key } from './reactions';

export { arrow, ball, equation, fade, gamma, nucleon, nucleonFills, place, vector } from '../fizika-atomnogo-yadra/draw';
export { cycle, ease, f1, fmt, fmtInt, fmtTrim, mk, part, poly, press, rng, runner, scheme, segment, slider, svgPoint, uid, wrap } from '../fizika-atomnogo-yadra/ui';

/** A text with markup (`<tspan class="t-i">`) at (x, y). */
export const rich = (p: Element, x: number, y: number, html: string, a: Record<string, string | number> = {}) => {
	const t = mk(p, 'text', { x: x.toFixed(1), y: y.toFixed(1), ...a });
	t.innerHTML = html;
	return t;
};

const made = new Map<string, Nucleon[]>();
/** The nucleons of a nucleus; packed once for the page. */
export const nucleons = (A: number, Z: number) => {
	const id = `${A},${Z}`;
	if (!made.has(id)) made.set(id, pack(A, Z));
	return made.get(id)!;
};
/** A nucleus (or a single nucleon) around (0, 0) of its own group, k px per фм. R is its radius in px, `g` the group to move. */
export const body = (p: Element, A: number, Z: number, k: number, fills: [string, string], angle = 0.5) => {
	const n = nucleons(A, Z);
	const g = mk(p, 'g');
	nucleus(g, n, k, fills).turn(angle);
	return { g, R: outerRadius(n) * k };
};
export const bodyOf = (p: Element, key: Key, k: number, fills: [string, string]) => {
	const { A, Z } = partsOf(key);
	return body(p, A, Z, k, fills);
};

/** A flash at (0, 0) of its group: `set(u)` for u from 0 to 1, invisible at both ends. */
export const flash = (p: Element, r: number) => {
	const g = mk(p, 'g', { class: 'eyr-flash' });
	const c = mk(g, 'circle', { r });
	const rays = mk(g, 'path', { d: Array.from({ length: 10 }, (_, i) => `M${(r * 1.15 * Math.cos((i * Math.PI) / 5)).toFixed(1)} ${(r * 1.15 * Math.sin((i * Math.PI) / 5)).toFixed(1)}L${(r * 1.6 * Math.cos((i * Math.PI) / 5)).toFixed(1)} ${(r * 1.6 * Math.sin((i * Math.PI) / 5)).toFixed(1)}`).join('') });
	return {
		g,
		set: (u: number) => {
			g.setAttribute('visibility', u > 0 && u < 1 ? 'visible' : 'hidden');
			c.setAttribute('transform', `scale(${(0.5 + 0.7 * u).toFixed(2)})`);
			rays.setAttribute('transform', `scale(${(0.6 + 0.6 * u).toFixed(2)})`);
			g.setAttribute('opacity', (1 - u).toFixed(2));
		},
	};
};

/** `{}^{27}_{13}\mathrm{Al}`; shorter numbers are padded, so both end at the letter. */
const term = (k: Key) => {
	const { A, Z, X } = partsOf(k);
	const [a, z] = [String(A), String(Z)];
	return `{}^{${'\\;'.repeat(Math.max(0, z.length - a.length))}${a}}_{${'\\;'.repeat(Math.max(0, a.length - z.length))}${z}}${X === 'n' ? 'n' : `\\mathrm{${X}}`}`;
};
/** Equal neighbors are counted: 2 ⁴He, 3 n. */
export const grouped = (keys: readonly Key[]) => {
	const out: { key: Key; n: number }[] = [];
	for (const key of keys) {
		const last = out[out.length - 1];
		if (last?.key === key) last.n++;
		else out.push({ key, n: 1 });
	}
	return out;
};
export const side = (keys: readonly Key[]) =>
	grouped(keys)
		.map(({ key, n }) => (n > 1 ? `${n}\\,${term(key)}` : term(key)))
		.join(' + ');

/** «17,35 МэВ» */
export const mev = (v: number, d: number) => `${fmt(v, d)}\u00a0МэВ`;
/** A mass with five decimals, «7,01600». */
export const mass = (m: number) => fmt(m, 5);
const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** «²⁷Al»; the neutron «n» */
export const sign = (k: Key) => k.replace(/\d/g, (c) => UP[+c]);
/** 5.12e17 → «5,1·10¹⁷» */
export const power10 = (v: number, d = 1) => {
	let e = Math.floor(Math.log10(v));
	let m = v / 10 ** e;
	if (+m.toFixed(d) >= 10) [m, e] = [m / 10, e + 1];
	return `${fmt(m, d)}·10${String(e).replace('-', '⁻').replace(/\d/g, (c) => UP[+c])}`;
};
/** Two significant digits, three when the first one is 1: 0.2163 → «0,22», 1.44 → «1,44», 55.8 → «56». */
export const short = (v: number) => {
	const e = Math.floor(Math.log10(v));
	const digits = v / 10 ** e < 2 ? 3 : 2;
	return fmtTrim(v, Math.max(0, digits - 1 - e));
};
