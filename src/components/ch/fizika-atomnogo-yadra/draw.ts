/**
 * The things that stand in several figures of the chapter: nuclei of nucleons (the packing and the drawing are those of grade 9,
 * ch/sostav-atomnogo-yadra/nucleus.ts), light particles as small balls, a γ-quantum, arrows, the notation ᴬ_Z X inside a drawing.
 * Client side.
 */
import { drawNucleus, type Nucleon } from '../sostav-atomnogo-yadra/nucleus';
import { setArrow } from '../mehanicheskie-kolebaniya/mk';
import { packet } from '../fotoeffekt/draw';
import { vecArrows } from '../elektromagnitnaya-indukciya/emi';
import { f1, mk, uid } from './ui';
export { pack, project, outerRadius, type Nucleon } from '../sostav-atomnogo-yadra/nucleus';

/** The gradients of the balls for this drawing: the fill of a neutron and of a proton, and of the light of a glossy ball. */
export const nucleonFills = (svg: Element): [string, string] =>
	(['n', 'p'] as const).map((c) => {
		const id = uid(`fay-${c}`);
		const g = mk(svg, 'radialGradient', { id, cx: 0.35, cy: 0.32, r: 0.75 });
		mk(g, 'stop', { offset: 0, class: `nuc-${c}0` });
		mk(g, 'stop', { offset: 1, class: `nuc-${c}1` });
		return `url(#${id})`;
	}) as [string, string];

/** A nucleus of `n` around (0, 0) of its group, k px per фм: turn(angle) draws it. */
export const nucleus = (p: Element, n: Nucleon[], k: number, fills: [string, string]) => {
	const g = mk(p, 'g');
	const balls = mk(g, 'g');
	return { g, turn: (angle: number, now: Nucleon[] = n) => drawNucleus(balls, now, { k, cx: 0, cy: 0, angle, fills }) };
};

/** One nucleon as a flat ball with the «+» of a proton. */
export const nucleon = (p: Element, x: number, y: number, r: number, proton: boolean, fills: [string, string]) => {
	const g = mk(p, 'g', { class: proton ? 'nuc-p' : 'nuc-n', transform: `translate(${f1(x)} ${f1(y)})` });
	mk(g, 'circle', { r: f1(r), fill: fills[proton ? 1 : 0] });
	if (proton) mk(g, 'path', { class: 'nuc-plus', 'stroke-width': f1(Math.max(1, r * 0.17)), d: `M${f1(-r * 0.45)} 0H${f1(r * 0.45)}M0 ${f1(-r * 0.45)}V${f1(r * 0.45)}` });
	return g;
};

export type Light = 'e' | 'pos' | 'nu';
/** An electron «−», a positron «+», a neutrino or antineutrino (no mark): a small ball around (0, 0) of its group. */
export const ball = (p: Element, kind: Light, r: number) => {
	const g = mk(p, 'g', { class: `fay-ball c-${kind}` });
	mk(g, 'circle', { r });
	const a = r * 0.52;
	if (kind !== 'nu') mk(g, 'path', { class: 'fay-sign', 'stroke-width': f1(Math.max(1.2, r * 0.26)), d: `M${f1(-a)} 0H${f1(a)}${kind === 'pos' ? `M0 ${f1(-a)}V${f1(a)}` : ''}` });
	return g;
};
export const place = (g: Element, x: number, y: number, turn = 0) => g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})${turn ? ` rotate(${f1((turn * 180) / Math.PI)})` : ''}`);
export const fade = (g: Element, o: number) => g.setAttribute('opacity', o.toFixed(2));

/** A γ-quantum: the wave packet of «Фотоэффект» with close crests, around (0, 0) along x. */
export const gamma = (p: Element, len = 34) => {
	const g = mk(p, 'g');
	mk(g, 'path', { class: 'fay-gamma', d: packet(0, 0, 0, len, 5, 5) });
	return g;
};

/** An arrow of the color `a` (any CSS color): the returned function moves it; an arrow shorter than 3 px disappears. */
export const arrow = (p: Element, color?: string, h = 9, w = 4.5) => {
	const g = mk(p, 'g', color ? { style: `--a:${color}` } : {});
	const s = mk(g, 'path', { class: 'fay-ar' });
	const t = mk(g, 'path', { class: 'fay-ah' });
	return Object.assign((x1: number, y1: number, x2: number, y2: number) => void setArrow(s, t, x1, y1, x2, y2, h, w), { g });
};
/** A letter with the arrow of a vector over it. */
export const vector = (p: Element, letter: string, x: number, y: number, style = '') => {
	const g = mk(p, 'g');
	const t = mk(g, 'text', { x: f1(x), y: f1(y), 'text-anchor': 'middle', style });
	mk(t, 'tspan', { class: 't-i t-vec' }, letter);
	vecArrows(g);
	document.fonts?.ready.then(() => vecArrows(g));
	return g;
};

/** A term of an equation: a nucleus or a particle with its A and Z, a neutrino (`nu`, `anu` with a tilde), or a plain sign. */
export type Term = { A: number; Z: number; X: string } | 'nu' | 'anu' | '→' | '+';
/**
 * Writes an equation of a decay from (x, y), the baseline, in letters of `size` px; `middle` centers it at x. Mass numbers have the accent
 * color, charge numbers that of protons, as in grade 9.
 */
export const equation = (p: Element, terms: Term[], x: number, y: number, size = 15, middle = true) => {
	const g = mk(p, 'g');
	const small = Math.max(11, size * 0.7);
	let at = 0;
	const put = (s: string, dx: number, dy: number, fs: number, cls = '', anchor = 'start') => mk(g, 'text', { class: cls, x: f1(at + dx), y: f1(dy), 'text-anchor': anchor, style: `font-size:${f1(fs)}px` }, s);
	for (const t of terms) {
		if (t === '→' || t === '+') {
			at += size * 0.38;
			at += put(t, 0, 0, size).getComputedTextLength() + size * 0.38;
		} else if (t === 'nu' || t === 'anu') {
			const w = put('ν', 0, 0, size * 1.1, 't-i t-nu').getComputedTextLength();
			if (t === 'anu') mk(g, 'path', { d: `M${f1(at + w * 0.1)} ${f1(-size * 0.72)}q${f1(w * 0.22)} ${f1(-size * 0.2)} ${f1(w * 0.44)} 0t${f1(w * 0.44)} 0`, fill: 'none', stroke: 'var(--fay-nu)', 'stroke-width': 1.4, 'stroke-linecap': 'round' });
			at += w;
			at += put('e', 0.5, size * 0.28, small, 't-i t-nu').getComputedTextLength() + 1;
		} else {
			const a = put(String(t.A), 0, -size * 0.38, small, 'nota-a');
			const z = put(t.X === 'e' && t.Z > 0 ? `+${t.Z}` : String(t.Z).replace('-', '−'), 0, size * 0.3, small, 'nota-z');
			const w = Math.max(a.getComputedTextLength(), z.getComputedTextLength());
			for (const e of [a, z]) e.setAttribute('x', f1(at + w - e.getComputedTextLength()));
			at += w + 1;
			at += put(t.X, 0, 0, size, 'nota-x').getComputedTextLength();
		}
	}
	g.setAttribute('transform', `translate(${f1(x - (middle ? at / 2 : 0))} ${f1(y)})`);
	return { g, width: at };
};
