/**
 * Moving pictures of the interactive tasks (itask/Itask.astro) of grade 7: a scene is built once into the empty <svg> of its case and
 * returns draw(frame), called on every animation frame while its case is on show.
 *   play('[data-mxt]', [sceneOfCase1, sceneOfCase2, …])
 * The parts used by several tasks stand here too: `add` (a new element), `arrow` (a vector with its letter), `lens` (a magnifier).
 */
import { el, loop, set } from './kit';

export interface Frame {
	t: number; // s since the question on show was opened
	dt: number;
	q: number; // the question of the case, from 0
	hint: number; // 0 → 1 after the first wrong answer (stays 1 once answered)
	done: number; // 0 → 1 after the right answer or the solution
}
export type Draw = (f: Frame) => void;
export type Scene = (svg: SVGSVGElement) => Draw;

export const n1 = (v: number) => v.toFixed(1);
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Where `t` stands between `from` and `to`: 0 before, 1 after. */
export const part = (t: number, from: number, to: number) => clamp01((t - from) / (to - from));

export const add = <K extends keyof SVGElementTagNameMap>(to: Element, tag: K, attrs: Record<string, string | number> = {}, text?: string): SVGElementTagNameMap[K] => {
	const e = el(tag, attrs, text);
	to.append(e);
	return e;
};
export const show = (e: Element, opacity: number) => set(e, { opacity: opacity.toFixed(2) });

const SHOW = 0.4; // s of the turn from one state to the next
export const play = (selector: string, scenes: Scene[]) => {
	document.querySelectorAll<SVGSVGElement>(selector).forEach((svg, i) => {
		const draw = scenes[i](svg);
		const f: Frame = { t: 0, dt: 0, q: 0, hint: 0, done: 0 };
		draw(f);
		loop(svg, (dt) => {
			if (!svg.classList.contains('is-on')) {
				Object.assign(f, { t: 0, hint: 0, done: 0, q: 0 });
				return true;
			}
			const q = Number(svg.dataset.q ?? 0);
			const state = svg.dataset.state;
			if (q !== f.q || (state === 'ask' && f.hint > 0)) Object.assign(f, { t: 0, hint: 0, done: 0, q });
			f.dt = dt;
			f.t += dt;
			f.hint = state === 'ask' ? 0 : Math.min(1, f.hint + dt / SHOW);
			f.done = state === 'done' ? Math.min(1, f.done + dt / SHOW) : 0;
			draw(f);
			return true;
		});
	});
};

/** A vector: `at(x, y, dx, dy)` puts its tail and its length; the letter (with an index) stands beside the head or the middle. */
export const arrow = (g: Element, o: { cls: string; letter?: string; sub?: string; dx?: number; dy?: number; mid?: boolean; anchor?: string }) => {
	const root = add(g, 'g', { class: `tsk-arrow ${o.cls}` });
	const line = add(root, 'path', { class: 'tsk-arrow__line' });
	const head = add(root, 'path', { class: 'tsk-arrow__head' });
	const text = o.letter ? add(root, 'text', { class: 't-i t-halo', 'text-anchor': o.anchor ?? 'start' }, o.letter) : null;
	if (text && o.sub) text.append(el('tspan', { dy: 4 }, o.sub));
	return {
		root,
		at: (x: number, y: number, dx: number, dy: number) => {
			const l = Math.hypot(dx, dy);
			root.toggleAttribute('hidden', l < 1);
			show(root, l < 1 ? 0 : 1);
			if (l < 1) return;
			const [ux, uy] = [dx / l, dy / l];
			const h = Math.min(11, l * 0.7);
			const [bx, by] = [x + dx - ux * h, y + dy - uy * h];
			set(line, { d: `M${n1(x)} ${n1(y)}L${n1(bx)} ${n1(by)}` });
			set(head, { d: `M${n1(x + dx)} ${n1(y + dy)}L${n1(bx - uy * h * 0.5)} ${n1(by + ux * h * 0.5)}L${n1(bx + uy * h * 0.5)} ${n1(by - ux * h * 0.5)}Z` });
			const k = o.mid ? 0.5 : 1;
			if (text) set(text, { x: n1(x + dx * k + (o.dx ?? 8)), y: n1(y + dy * k + (o.dy ?? 4)) });
		},
	};
};

/** «h, м» at an axis: the letter in italics, the unit upright. */
export const quantity = (g: Element, x: number, y: number, letter: string, unit: string, anchor = 'start') => {
	const text = add(g, 'text', { x, y, 'text-anchor': anchor });
	add(text, 'tspan', { class: 'tsk-letter' }, letter);
	text.append(`, ${unit}`);
};

let serial = 0;
/** A magnifier: a round window (its content goes into `in`, clipped) with a rim and a `link` to the place it magnifies. */
export const lens = (g: Element, x: number, y: number, r: number, of?: { x: number; y: number }) => {
	const root = add(g, 'g');
	const link = add(root, 'g');
	const id = `tsk-lens-${++serial}`;
	add(add(root, 'clipPath', { id }), 'circle', { cx: x, cy: y, r });
	if (of) {
		const d = Math.hypot(of.x - x, of.y - y);
		add(link, 'path', { class: 'tsk-lens__line', d: `M${of.x} ${of.y}L${n1(x + ((of.x - x) / d) * r)} ${n1(y + ((of.y - y) / d) * r)}` });
		add(link, 'circle', { class: 'tsk-lens__spot', cx: of.x, cy: of.y, r: 4 });
	}
	add(root, 'circle', { class: 'tsk-lens__glass', cx: x, cy: y, r });
	const inside = add(root, 'g', { 'clip-path': `url(#${id})` });
	add(root, 'circle', { class: 'tsk-lens__rim', cx: x, cy: y, r });
	return { root, link, in: inside };
};
