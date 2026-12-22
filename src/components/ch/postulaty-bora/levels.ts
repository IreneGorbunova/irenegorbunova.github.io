/**
 * The scheme of energy levels: one drawing for the picture, the two models and the task. The axis E points up, the levels stand to
 * scale by atom.ts, E = 0 at the top is dashed («0»), above it the electron is free. The names n stand at the left ends, the
 * energies at the right ends. The names of the levels 1, 2 and 3 stand on their lines; those of the crowded higher levels and of 0
 * move up only, and thin lines tie them to their levels.
 */
import { level } from './atom';
import { f1, fmt, mk, setArrow, uid } from './ui';

/** The places of names for sorted positions (the highest first): each stands on its own or, where the next lower name is in the way, `gap` above it. */
export const lift = (ys: number[], gap: number) => ys.reduceRight<number[]>((out, y) => [Math.min(y, out.length ? out[0] - gap : y), ...out], []);

/** An energy as the schemes write it: −13,6; −3,4; −1,51; −0,85. */
export const evText = (ev: number) => (ev === 0 ? '0' : fmt(ev, Math.abs(ev) >= 10 || Math.abs(Math.round(ev * 10) / 10 - ev) < 0.001 ? 1 : 2));

export interface LadderBox {
	/** The axis, the right end of the scheme, E = 0 and the lowest level, px. */
	x: number;
	right: number;
	top: number;
	bottom: number;
	/** The levels with names, from n = 1 up. */
	ns: number[];
	Z?: number;
	/** The least distance of two names, px. */
	gap?: number;
	/** Levels above the named ones as a dense thin band. */
	dense?: boolean;
	/** The height of the hatched band «электрон оторван» above 0, px; 0 leaves it out. */
	free?: number;
	freeText?: string;
}

/** Draws the scheme into `p`. Returns the scale, the ends of the level lines, the lines and names of each level, and `rows` for taps. */
export const ladder = (p: Element, b: LadderBox) => {
	const { x, right, top, bottom, ns, Z = 1, gap = 14, free = 26, freeText = 'электрон оторван' } = b;
	const low = level(1, Z);
	const Y = (ev: number) => top + ((bottom - top) * ev) / low;
	const [x0, x1] = [x + 52, right - 52];
	const g = mk(p, 'g', { class: 'atm-ladder' });
	if (free) {
		const id = uid('free');
		const pat = mk(g, 'pattern', { id, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
		mk(pat, 'path', { class: 'atm-hatch', d: 'M0 0V7' });
		mk(g, 'rect', { x: f1(x0), y: f1(top - free), width: f1(x1 - x0), height: f1(free), fill: `url(#${id})` });
		mk(g, 'text', { class: 't-small t-halo', x: f1((x0 + x1) / 2), y: f1(top - free / 2 + 4), 'text-anchor': 'middle' }, freeText);
	}
	// from the top down: the edge 0, then the levels from the highest to the lowest
	const all = [0, ...[...ns].reverse()];
	const real = all.map((n) => (n ? Y(level(n, Z)) : top));
	const named = lift(real, gap);
	const axisTop = Math.min(top - Math.max(free, 26) - 14, named[1] - 25); // «E, эВ» stands above the highest name
	mk(g, 'path', { class: 'atm-axis', d: `M${f1(x)} ${f1(bottom + 10)}V${f1(axisTop + 8)}` });
	mk(g, 'path', { class: 'atm-axishead', d: `M${f1(x)} ${f1(axisTop)}l-4.5 10h9Z` });
	const e = mk(g, 'text', { class: 't-en', x: f1(x + 9), y: f1(axisTop + 9) });
	mk(e, 'tspan', { class: 't-i' }, 'E');
	mk(e, 'tspan', {}, ', эВ');
	mk(g, 'path', { class: 'atm-edge', d: `M${f1(x0)} ${f1(top)}H${f1(x1)}` });
	if (b.dense) {
		let d = '';
		for (let n = ns[ns.length - 1] + 1; n <= 14; n++) d += `M${f1(x0)} ${Y(level(n, Z)).toFixed(2)}H${f1(x1)}`;
		mk(g, 'path', { class: 'atm-dense', d });
	}
	const lines = new Map<number, SVGGElement>();
	const rows = all.map((n, i) => {
		const [y, t] = [real[i], named[i]];
		const row = mk(g, 'g', { class: n ? 'atm-level' : 'atm-zero' });
		if (n) {
			mk(row, 'path', { class: 'atm-line', d: `M${f1(x0)} ${y.toFixed(2)}H${f1(x1)}` });
			mk(row, 'path', { class: 'atm-tie', d: `M${f1(x0 - 2)} ${f1(y)}L${f1(x0 - 11)} ${f1(t)}` });
			const nt = mk(row, 'text', { class: 't-num', x: f1(x0 - 14), y: f1(t + 4), 'text-anchor': 'end' });
			mk(nt, 'tspan', { class: 't-i' }, 'n');
			mk(nt, 'tspan', {}, ` = ${n}`);
			lines.set(n, row);
		}
		mk(row, 'path', { class: 'atm-tie', d: `M${f1(x1 + 2)} ${f1(y)}L${f1(x1 + 11)} ${f1(t)}` });
		mk(row, 'text', { class: 't-num', x: f1(right), y: f1(t + 4), 'text-anchor': 'end' }, evText(n ? level(n, Z) : 0));
		return { n, y, t };
	});
	return { g, Y, x0, x1, lines, rows, gap };
};
export type Ladder = ReturnType<typeof ladder>;

/** Makes the levels of a scheme answer to a tap on the name, on the energy or on the line, and to Enter and the space bar. */
export const pickLevels = (l: Ladder, left: number, right: number, pick: (n: number) => void) => {
	const levels = l.rows.filter((r) => r.n);
	levels.forEach((r, i) => {
		const g = l.lines.get(r.n)!;
		g.classList.add('is-pick');
		g.setAttribute('tabindex', '0');
		g.setAttribute('role', 'button');
		g.setAttribute('aria-label', `Уровень ${r.n}`);
		const mid = (k: number, key: 'y' | 't') => (levels[k][key] + levels[k + 1][key]) / 2;
		for (const [key, a, b] of [['t', left, l.x0 - 4], ['y', l.x0 - 4, l.x1 + 4], ['t', l.x1 + 4, right]] as const) {
			const y0 = i ? mid(i - 1, key) : r[key] - (key === 'y' ? 4 : l.gap / 2); // the room above the lines takes no taps
			const y1 = i < levels.length - 1 ? mid(i, key) : r[key] + 14;
			const [lo, hi] = [Math.max(y0, r[key] - 15), Math.min(y1, r[key] + 15)];
			mk(g, 'rect', { class: 'atm-hit', x: f1(a), y: f1(lo), width: f1(b - a), height: f1(hi - lo) });
		}
		g.addEventListener('click', () => pick(r.n));
		g.addEventListener('keydown', (e) => {
			if (e.key !== 'Enter' && e.key !== ' ') return;
			e.preventDefault();
			pick(r.n);
		});
	});
};

/** The arrow of a transition on a scheme: set(x, from y, to y) draws it, up for absorption, down for emission; hide() takes it away. */
export const jump = (p: Element, cls = '') => {
	const g = mk(p, 'g', { class: `atm-jump ${cls}` });
	const shaft = mk(g, 'path', { class: 'atm-shaft' });
	const hd = mk(g, 'path', { class: 'atm-head' });
	return {
		g,
		set: (x: number, y0: number, y1: number) => {
			g.style.display = '';
			setArrow(shaft, hd, x, y0, x, y1, 10, 5.5, 0.5);
		},
		hide: () => (g.style.display = 'none'),
	};
};
