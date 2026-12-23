/**
 * The moving part of PotentialGraphTask.astro: the body on the x axis with its two energies above it, the potential one up to the graph (blue)
 * and the kinetic one from the graph up to the level of the total energy (gold), as in the bar of the roller coaster of the chapter.
 * `stops`: for every question of the case where the body stands: a number (the place given in the question: from the first wrong answer on, the
 * gold part after the right one), { at } (the place asked for: after the right answer only) 'run' (it moves after the right answer) or null (it is not shown). `force`: the arrow of the force after the right answer, px (12 px for 1 Н).
 */
import { set } from '../g7/kit';
import { add, arrow, n1, play, show, type Scene } from '../g7/taskScenes';
import { bodies, frame, motion, potential } from './potentialCurves';

type Stop = number | { at: number } | 'run' | null;
const scene =
	(i: number, stops: Stop[], force: number[] = []): Scene =>
	(svg) => {
		const b = bodies[i];
		const { X, Y, L, B } = frame(b);
		const spring = svg.querySelector('[data-spring]');
		const [U, go] = [potential(b), motion(b)];
		const x = (t: number) => (spring ? -go(t) : go(t)); // the load is let go on the right
		const g = add(svg.querySelector('[data-live]')!, 'g');
		const low = add(g, 'path', { class: 'epg-col epg-col--p' });
		const high = add(g, 'path', { class: 'epg-col epg-col--k' });
		const F = arrow(g, { cls: 'is-red' });
		const load = svg.querySelector('[data-load]');
		const ball = spring ? null : add(g, 'circle', { class: 'epg-body', cy: B, r: 7 });
		let t = 0;
		return (f) => {
			const stop = stops[f.q];
			t = f.done > 0 ? t + f.dt : 0;
			const at = stop === 'run' ? x(t) : typeof stop === 'number' ? stop : (stop?.at ?? 0);
			show(g, stop === null ? 0 : typeof stop === 'number' ? f.hint : f.done);
			if (spring) {
				const px = X((stop === 'run' ? f.done : f.hint) ? at : 4);
				const [from, to] = [L - 8, px - 15];
				const turns = Array.from({ length: 13 }, (_, k) => `L${n1(from + 8 + ((to - from - 16) * (k + 0.5)) / 13)} ${k % 2 ? 236 : 220}`).join('');
				set(spring, { d: `M${n1(from)} 228H${n1(from + 6)}${turns}L${n1(to - 6)} 228H${n1(to)}` });
				set(load!, { transform: `translate(${n1(px)} 0)` });
			}
			const here = X(at);
			set(low, { d: `M${n1(here)} ${n1(B)}V${n1(Y(U(at)))}` });
			set(high, { d: `M${n1(here)} ${n1(Y(U(at)))}V${n1(Y(b.E))}` });
			show(high, force.length || U(at) > b.E ? 0 : f.done);
			show(low, force.length ? 0 : 1);
			if (ball) set(ball, { cx: n1(here) });
			const push = f.done ? (force[f.q] ?? 0) : 0;
			F.at(here, B, push, 0);
		};
	};

play('[data-epg]', [scene(0, [4, { at: 3 }, 'run']), scene(1, [4, 2, 'run']), scene(2, ['run', null]), scene(3, [1, 8], [36, -24]), scene(4, [0, 4])]);
