/**
 * Vectors of the interactive tasks of grade 9 (scenes of g7/taskScenes.ts): an arrow whose letter carries the small vector arrow, as in the
 * texts of the grade. Its look: VectorStyles.astro.
 *   const v = vector(svg, { cls: 'is-blue', letter: 'υ' });   v.at(x, y, dx, dy)
 * `dx`, `dy` in the options shift the letter from the head of the arrow; with `ahead` it stands before the head, for an arrow that turns.
 */
import { set } from '../g7/kit';
import { add, arrow, n1 } from '../g7/taskScenes';

const WIDTH: Record<string, number> = { F: 12, υ: 9, 'υ′': 9, a: 9, p: 9 };

export const vector = (g: Element, o: { cls: string; letter?: string; sub?: string; dx?: number; dy?: number; ahead?: boolean }) => {
	const a = arrow(g, o);
	const text = a.root.querySelector('text');
	const over = text && add(a.root, 'path', { class: 'tsk-vec' });
	return {
		root: a.root,
		at: (x: number, y: number, dx: number, dy: number) => {
			a.at(x, y, dx, dy);
			if (!text || !over || Math.hypot(dx, dy) < 1) return;
			const w = WIDTH[o.letter!] ?? 10;
			if (o.ahead) {
				const l = Math.hypot(dx, dy);
				const wide = w + (o.sub ? 7 : 0);
				set(text, { x: n1(x + dx + (dx / l) * 15 - wide / 2), y: n1(y + dy + (dy / l) * 16 + 7) });
			}
			const [tx, ty] = [Number(text.getAttribute('x')) + 1, Number(text.getAttribute('y')) - 14];
			set(over, { d: `M${n1(tx)} ${n1(ty)}h${w}m-3.5 -3l3.5 3l-3.5 3` });
		},
	};
};

/** The unit vector of a bearing: degrees clockwise from «up», as in itask/Turn.astro. */
export const bearing = (deg: number) => ({ x: Math.sin((deg * Math.PI) / 180), y: -Math.cos((deg * Math.PI) / 180) });

/** Seconds since the question was answered; 0 before it. Call it once in every frame. */
export const sinceDone = () => {
	let t = 0;
	return (f: { done: number; dt: number }) => (t = f.done > 0 ? t + f.dt : 0);
};
