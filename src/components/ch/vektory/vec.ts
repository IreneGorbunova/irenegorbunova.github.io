/**
 * The arrows of the vectors in this chapter, as SVG markup: Vec.astro draws them at build time, the models draw them in the browser, both from here.
 * Points are places in an <svg> (y goes down). Colors: the first vector and the projection on x blue, the second one and the projection on y red,
 * the sum or the vector itself gold, a change green, an unknown violet.
 */
import type { Color, Pt } from '../../math/plane';
import { arrow } from '../sinus-i-kosinus/geom';

export interface VecSpec {
	from: Pt;
	to: Pt;
	color: Color;
	/** the letter carries a small arrow above it, also after a sign or a number («Δυ», «−a», «2a»); `bare`: a projection or a modulus, without that arrow */
	letter?: string;
	sub?: string;
	bare?: boolean;
	/** words after the letter: « = 5 Н» */
	text?: string;
	/** the side of the arrow where the letter stands, seen along the arrow: 1 left, −1 right */
	side?: 1 | -1;
	/** the place of the letter along the arrow, 0 the start, 1 the tip (default the middle), and its distance from the line */
	along?: number;
	off?: number;
	dash?: boolean;
	thin?: boolean;
}
const f = (v: number) => v.toFixed(1);

/** A letter (and its index) whose left edge stands at x on the line y, with the vector arrow above it. */
export const vecLetter = (x: number, y: number, { letter = '', sub = '', bare, text = '' }: Pick<VecSpec, 'letter' | 'sub' | 'bare' | 'text'>): string =>
	`<text class="vek-t t-halo" x="${f(x)}" y="${f(y)}"><tspan class="t-i">${letter}</tspan>${sub && `<tspan class="vek-sub${/^[a-z]$/.test(sub) ? ' t-i' : ''}" dy="4">${sub}</tspan>`}${text && `<tspan${sub ? ' dy="-4"' : ''}>${text}</tspan>`}</text>` +
	(bare || !letter ? '' : `<path class="vek-bar" d="M${f(x + 0.5 + (/^[Δ−2]/.test(letter) ? 11 : 0))} ${f(y - (/[acsυ]/.test(letter) ? 13 : 17))}h11m-3.4 -2.8l3.4 2.8l-3.4 2.8"/>`);

export const vec = (v: VecSpec): string => {
	const { from: a, to: b, letter, sub, side = 1, along = 0.5, off = 15, dash, thin } = v;
	const { line, head } = arrow(a, b);
	const r = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
	const [ux, uy] = [(b[0] - a[0]) / r, (b[1] - a[1]) / r];
	const wide = (letter?.length ?? 0) * 13 + (sub?.length ?? 0) * 8.5 + (v.text?.length ?? 0) * 7.4;
	// the middle of the words stands `off` from the line, farther when the line is steep and the words are wide
	const d = off + Math.abs(uy) * Math.max(0, wide / 2 - 7);
	const [cx, cy] = [a[0] + ux * r * along + uy * d * side, a[1] + uy * r * along - ux * d * side];
	return (
		`<g class="vek vek--${v.color}${dash ? ' is-dash' : ''}${thin ? ' is-thin' : ''}"><path class="vek-line" d="${line}"/><path class="vek-head" d="${head}"/>` +
		(letter && r > 4 ? vecLetter(cx - wide / 2, cy + 6, v) : '') +
		'</g>'
	);
};
