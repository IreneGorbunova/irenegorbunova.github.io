/**
 * The moving pictures of «Как изменится вес?» (WeightChangeTask.astro), 340 × 270. The reading of the dynamometer in the moving lift and the forces on the
 * car appear with the answer, never before it; the forces are to scale.
 */
import { set } from '../g7/kit';
import { add, n1, show, type Scene } from '../g7/taskScenes';
import { vector } from '../g9/taskVector';

/** A ride: the velocity of the lift (px/s, up positive) in the time of one run, and its reading in newtons. */
interface Ride {
	v: (t: number) => number;
	run: number;
	reading: number;
	/** the acceleration: 1 up, −1 down */
	a: number;
	/** its weight is found already: the reading shows from the start */
	known?: boolean;
}
const STEP = 0.02;
const lift = (rides: Ride[]): Scene => (svg) => {
	add(svg, 'path', { class: 'wct-mid', d: 'M170 8V262' });
	const panel = (x: number, title: string) => {
		add(svg, 'text', { class: 't-strong', x, y: 20, 'text-anchor': 'middle' }, title);
		const id = `wct-${title}-${Math.random().toString(36).slice(2, 7)}`;
		add(add(svg, 'clipPath', { id }), 'rect', { x: x - 52, y: 30, width: 104, height: 232 });
		const g = add(svg, 'g', { 'clip-path': `url(#${id})` });
		add(g, 'rect', { class: 'wct-shaft', x: x - 52, y: 30, width: 104, height: 232 });
		const levels = add(g, 'g');
		for (let i = -1; i < 5; i++) add(levels, 'path', { class: 'wct-level', d: `M${x - 52} ${40 + 80 * i}h104` });
		add(g, 'path', { class: 'wct-cable', d: `M${x} 30V70` });
		add(g, 'rect', { class: 'wct-cabin', x: x - 46, y: 70, width: 92, height: 156, rx: 3 });
		const d = x + 11; // it hangs a little to the right, its reading stands to the left
		// the dynamometer: 0 at the tick y = 96, 3 px per newton
		add(g, 'path', { class: 'wct-hook', d: `M${d} 70V82` });
		add(g, 'rect', { class: 'wct-tube', x: d - 13, y: 82, width: 26, height: 62, rx: 5 });
		for (let k = 0; k <= 7; k++) add(g, 'path', { class: 'wct-tick', d: `M${d + 2} ${96 + 6 * k}h${k % 5 ? 5 : 9}` });
		const spring = add(g, 'path', { class: 'wct-spring' });
		const rod = add(g, 'path', { class: 'wct-hook' });
		const pointer = add(g, 'path', { class: 'wct-pointer' });
		const load = add(g, 'path', { class: 'wct-iron', d: 'M-13 0H13L17 30H-17Z' });
		const text = add(svg, 'text', { class: 't-strong t-num t-halo', x: d - 17, y: 124, 'text-anchor': 'end' });
		return {
			levels,
			reads: (n: number, shown: number, label: string) => {
				const y = 96 + 3 * n;
				set(pointer, { d: `M${d - 8} ${y}h16` });
				set(spring, { d: `M${d} 86${Array.from({ length: 8 }, (_, i) => `L${d + (i % 2 ? 5 : -5)} ${n1(86 + ((y - 86) * (i + 0.5)) / 8)}`).join('')}L${d} ${y}` });
				set(rod, { d: `M${d} ${y}V${y + 38}` });
				set(load, { transform: `translate(${d} ${y + 38})` });
				// until the answer nothing says how far the load hangs
				for (const e of [spring, pointer, rod, load]) show(e, shown);
				text.textContent = label;
			},
		};
	};
	const was = panel(72, 'было');
	const now = panel(248, 'стало');
	was.reads(10, 1, '10 Н');
	const ask = add(svg, 'text', { class: 'wct-q t-halo', x: 259, y: 122, 'text-anchor': 'middle' }, '?');
	const v = vector(svg, { cls: 'is-gold', letter: 'υ' });
	const a = vector(svg, { cls: 'is-green', letter: 'a' });
	const paths = rides.map((r) => {
		const list = [0];
		for (let t = 0; t < r.run; t += STEP) list.push(list.at(-1)! + r.v(t) * STEP);
		return list;
	});
	return ({ t, q, hint, done: answered }) => {
		const r = rides[q];
		const done = r.known ? 1 : answered;
		const u = t % r.run;
		const y = paths[q][Math.floor(u / STEP)];
		set(now.levels, { transform: `translate(0 ${n1(((y % 80) + 80) % 80)})` });
		const reading = 10 + (r.reading - 10) * done;
		now.reads(reading, done, done ? `${Math.round(reading)} Н` : '');
		show(ask, 1 - done);
		const speed = r.v(u);
		v.at(314, speed > 0 ? 130 : 90, 0, -speed * 0.55);
		if (r.a) a.at(314, r.a > 0 ? 214 : 168, 0, -r.a * 40);
		show(a.root, r.a ? hint : 0);
	};
};
const between = (t: number, t0: number, t1: number) => Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));

/** A car on an arc of 170 px: over the top of a bridge (up = 1) and through a hollow (up = −1); mg 40 px, N to the same scale. */
const bridge: Scene = (svg) => {
	add(svg, 'rect', { class: 'wct-sky', width: 340, height: 270 });
	const R = 170;
	const rows = [{ y: 88, speed: 60, share: 0.2, title: 'было' }, { y: 220, speed: 90, share: 0.45, title: 'стало' }].map((row) => {
		const g = add(svg, 'g');
		const ground = add(g, 'path', { class: 'wct-earth' });
		const road = add(g, 'path', { class: 'wct-road' });
		add(svg, 'text', { class: 't-strong t-halo', x: 10, y: row.y - 64 }, row.title);
		const car = add(svg, 'g');
		add(car, 'path', { class: 'wct-body', d: 'M-26 -7V-15Q-25 -19 -17 -20L-9 -29H9L17 -20Q26 -19 27 -14V-7Z' });
		add(car, 'path', { class: 'wct-glass', d: 'M-8 -27H-1V-20H-14ZM2 -27H8L14 -20H2Z' });
		for (const x of [-15, 15]) add(car, 'circle', { class: 'wct-wheel', cx: x, cy: -6, r: 6 });
		const mg = vector(svg, { cls: 'is-violet', letter: 'F', sub: 'тяж' });
		const n = vector(svg, { cls: 'is-green', letter: 'N' });
		const dot = add(svg, 'circle', { class: 'wct-dot', r: 2.6 });
		const v = vector(svg, { cls: 'is-gold', letter: 'υ', dy: -8, dx: 2 });
		return { ...row, ground, road, car, mg, n, dot, v };
	});
	add(svg, 'path', { class: 'wct-mid', d: 'M0 128H340' });
	return ({ t, q, done }) => {
		const up = q ? -1 : 1;
		for (const { y, speed, share, ground, road, car, mg, n, dot, v } of rows) {
			// the middle of the arc: the top of the bridge or the bottom of the hollow
			const y0 = up > 0 ? y - 22 : y + 6;
			const c = { x: 170, y: y0 + up * R };
			const half = 130;
			const edge = c.y - up * Math.sqrt(R * R - half * half);
			const arc = `M${170 - half} ${n1(edge)}A${R} ${R} 0 0 ${up > 0 ? 1 : 0} ${170 + half} ${n1(edge)}`;
			set(road, { d: `M-5 ${n1(edge)}H${170 - half}${arc.slice(arc.indexOf('A'))}H345` });
			set(ground, { d: `M-5 ${n1(edge)}H${170 - half}${arc.slice(arc.indexOf('A'))}H345V${y + 46}H-5Z` });
			// before the answer the car drives by again and again; after it, it stands in the middle point, where the forces are asked for
			const s = done ? 0 : ((t * speed) % 210) - 105;
			const at = s / R;
			const p = { x: c.x + R * Math.sin(at), y: c.y - up * R * Math.cos(at) };
			set(car, { transform: `translate(${n1(p.x)} ${n1(p.y)}) rotate(${n1((up * at * 180) / Math.PI)})` });
			const m = { x: p.x, y: p.y - 15 };
			v.at(p.x + 29 * Math.cos(at), p.y - 14 + up * 29 * Math.sin(at), (speed * 0.5) * Math.cos(at), up * speed * 0.5 * Math.sin(at));
			mg.at(m.x, m.y, 0, 40);
			n.at(m.x, m.y, 0, -40 * (1 - up * share));
			set(dot, { cx: n1(m.x), cy: n1(m.y) });
			for (const e of [mg.root, n.root, dot]) show(e, done);
		}
	};
};

/** A box thrown up at 180 px/s with 100 px/s² down; the weight inside keeps its place in the box. */
const box: Scene = (svg) => {
	add(svg, 'rect', { class: 'wct-sky', width: 340, height: 270 });
	const g = add(svg, 'g');
	add(g, 'path', { class: 'wct-iron', d: 'M-12 28V8Q-12 4 -7 3L-5 -2A7 7 0 1 1 5 -2L7 3Q12 4 12 8V28ZM-3 -4A4 4 0 1 0 3 -4Z' });
	add(g, 'rect', { class: 'wct-box', x: -34, y: -34, width: 68, height: 64, rx: 2 });
	const v = vector(svg, { cls: 'is-gold', letter: 'υ' });
	const a = vector(svg, { cls: 'is-green', letter: 'g' });
	const [v0, acc] = [180, 100];
	const T = (2 * v0) / acc;
	return ({ t, hint }) => {
		const u = t % T;
		const y = 216 - v0 * u + (acc * u * u) / 2;
		const speed = v0 - acc * u;
		set(g, { transform: `translate(150 ${n1(y)})` });
		v.at(204, y, 0, -speed * 0.3);
		a.at(82, y - 20, 0, 44);
		show(a.root, hint);
	};
};

const still: Scene = () => () => {};
export const scenes: Scene[] = [
	lift([
		{ v: (t) => -90 * between(t, 0, 2.4), run: 2.4, reading: 8, a: -1 },
		{ v: (t) => -90 * between(t, 0, 2.4), run: 2.4, reading: 8, a: -1, known: true },
	]),
	lift([
		{ v: (t) => -90 * (1 - between(t, 0, 2.4)), run: 2.4, reading: 12, a: 1 },
		{ v: () => 60, run: 4, reading: 10, a: 0 },
	]),
	still,
	bridge,
	box,
];
