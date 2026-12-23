/** The arrow of ArrowPick.astro in the browser: choosing its point and direction by tap, by pulling or from the keyboard. */
import { svgPoint } from '../ch/g7/kit';
import { DIRS, snap, vector, type Dir } from './spec';
import type { Tool } from './tool';

const LENGTH = 58;
const HEAD = 13;
const PULL = 14; // units of the drawing: a shorter pull is a tap
const REACH = 80; // a tap this near the chosen point sets the direction
const KEYS: Record<string, Dir> = { ArrowUp: 'up', ArrowRight: 'right', ArrowDown: 'down', ArrowLeft: 'left' };

export const arrowTool = (svg: SVGSVGElement, root: SVGGElement): Tool => {
	const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
	const points = [...root.querySelectorAll<SVGGElement>('[data-pt]')];
	const marks = [...root.querySelectorAll<SVGGElement>('[data-dir]')];
	const rose = q<SVGGElement>('[data-rose]');
	const set = q<SVGGElement>('[data-set]');
	const letter = q<SVGTextElement>('[data-letter]');
	const tight = root.dataset.tight !== undefined;
	let pt: SVGGElement | null = null;
	let dir: Dir | null = null;
	let locked = true;
	let changed = () => {};

	const place = () => ({ x: Number(pt!.dataset.x), y: Number(pt!.dataset.y) });
	const paint = () => {
		for (const p of points) p.setAttribute('aria-pressed', String(p === pt));
		for (const m of marks) m.setAttribute('aria-pressed', String(m.dataset.dir === dir));
		root.classList.toggle('is-chosen', !!pt);
		rose.classList.toggle('is-on', !!pt && !locked);
		set.classList.toggle('is-on', !!pt && !!dir);
		if (!pt) return;
		const { x, y } = place();
		rose.setAttribute('transform', `translate(${x} ${y})`);
		if (!dir) return;
		const v = vector(dir);
		const end = (r: number, side = 0) => `${(x + v.x * r - v.y * side).toFixed(1)} ${(y + v.y * r + v.x * side).toFixed(1)}`;
		const [x2, y2] = end(LENGTH - HEAD + 2).split(' ');
		for (const [k, value] of Object.entries({ x1: x, y1: y, x2, y2 })) q('[data-line]').setAttribute(k, String(value));
		q('[data-head]').setAttribute('d', `M${end(LENGTH)}L${end(LENGTH - HEAD, 7)}L${end(LENGTH - HEAD, -7)}Z`);
	};
	const choose = (p: SVGGElement | null, d: Dir | null) => {
		if (locked || (p === pt && d === dir)) return;
		pt = p;
		dir = d;
		paint();
		changed();
	};

	let again = false; // a second tap on the chosen one of close points: the choice is open again
	for (const p of points) {
		p.addEventListener('pointerdown', (e) => {
			if (locked || e.button !== 0) return;
			// the places to tap overlap where points are close: the nearest one is meant
			const at = svgPoint(svg, e);
			const far = (o: SVGGElement) => Math.hypot(at.x - Number(o.dataset.x), at.y - Number(o.dataset.y));
			const goal = tight && pt ? pt : points.reduce((a, o) => (far(o) < far(a) ? o : a));
			again = tight && goal === pt;
			choose(goal, goal === pt ? dir : null);
			goal.setPointerCapture(e.pointerId);
		});
		p.addEventListener('pointermove', (e) => {
			if (locked || !p.hasPointerCapture(e.pointerId)) return;
			const at = svgPoint(svg, e);
			const { x, y } = place();
			if (Math.hypot(at.x - x, at.y - y) < PULL) return;
			again = false;
			choose(p, snap(at.x - x, at.y - y));
		});
		p.addEventListener('pointerup', () => {
			if (again) choose(null, null);
			again = false;
		});
		p.addEventListener('keydown', (e) => {
			const d = KEYS[e.key];
			if (!d && e.key !== 'Enter' && e.key !== ' ') return;
			e.preventDefault();
			if (tight && p === pt && !d) choose(null, null);
			else choose(p, d ?? (p === pt ? dir : null));
		});
	}
	for (const m of marks)
		m.addEventListener('keydown', (e) => {
			if (e.key !== 'Enter' && e.key !== ' ') return;
			e.preventDefault();
			choose(pt, m.dataset.dir as Dir);
		});
	// a tap beside the chosen point gives the direction: any place around it will do, not only the marks
	svg.addEventListener('click', (e) => {
		if (locked || !pt || (e.target as Element).closest('[data-pt]')) return;
		const at = svgPoint(svg, e);
		const { x, y } = place();
		if (Math.hypot(at.x - x, at.y - y) <= REACH) choose(pt, snap(at.x - x, at.y - y));
	});

	return {
		given: () => ({ kind: 'arrow', at: pt?.dataset.pt ?? null, dir }),
		says: () => ({ at: pt?.dataset.name ?? 'не выбрана', dir: DIRS.find((d) => d.dir === dir)?.name ?? 'не выбрано' }),
		reset: (rule) => {
			const active = rule !== null;
			pt = null;
			dir = null;
			locked = !active;
			root.classList.remove('is-done');
			root.style.removeProperty('--it-arrow');
			letter.replaceChildren();
			q('[data-vec]').removeAttribute('d');
			for (const p of [...points, ...marks]) p.tabIndex = active ? 0 : -1;
			paint();
		},
		finish: (r) => {
			if (r.kind !== 'arrow') return;
			pt = points.find((p) => p.dataset.pt === r.at)!;
			dir = r.dir;
			locked = true;
			root.classList.add('is-done');
			root.style.setProperty('--it-arrow', `var(--g7-${r.color})`);
			for (const p of [...points, ...marks]) p.tabIndex = -1;
			const { x, y } = place();
			const v = vector(dir);
			// the letter stands to the right of the arrow's tip, above it when the arrow is horizontal
			const flat = Math.abs(v.y) < 0.1;
			letter.setAttribute('x', (x + v.x * LENGTH + (flat ? -4 * v.x : 11)).toFixed(1));
			letter.setAttribute('y', (y + v.y * LENGTH + (flat ? -13 : v.y > 0 ? 6 : 4)).toFixed(1));
			letter.setAttribute('text-anchor', flat && v.x < 0 ? 'end' : 'start');
			letter.textContent = r.letter;
			if (r.sub) {
				const s = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
				s.setAttribute('dy', '5');
				s.textContent = r.sub;
				letter.append(s);
			}
			if (r.vec) {
				const [lx, ly] = [letter.getBBox().x + 2, Number(letter.getAttribute('y')) - 15];
				q<SVGPathElement>('[data-vec]').setAttribute('d', `M${lx.toFixed(1)} ${ly.toFixed(1)}h11m-3.5 -3l3.5 3l-3.5 3`);
			}
			paint();
		},
		onChange: (f) => (changed = f),
		clear: tight ? () => choose(null, null) : undefined,
	};
};
