/**
 * The moving pictures of CollisionTask.astro (340 × 250). Before the answer the carts roll up to each other and stop the film at the moment of the
 * impact; after the answer the film goes on. Slowed down; under the rails the momenta are laid head to tail, 20 px per кг·м/с.
 */
import { set } from '../g7/kit';
import { add, n1, show, type Scene } from '../g7/taskScenes';
import { sinceDone, vector } from '../g9/taskVector';

const RAIL = 124;
const V = 18; // px a second for 1 м/с
const LONG = 13; // px of an arrow for 1 м/с
const P = 20; // px of an arrow for 1 кг·м/с
const wide = (m: number) => (m > 1 ? 62 : 44);

/** A cart whose left lower corner is at (x, y): one weight of 1 кг lies on it for every kilogram over the first. */
const cart = (g: Element, m: number, kind: 'a' | 'b') => {
	const w = wide(m);
	const c = add(g, 'g');
	for (let i = 0; i < m - 1; i++) add(c, 'rect', { class: 'ird-load', x: n1(w / 2 + (i - (m - 2) / 2) * 24 - 10), y: -41, width: 20, height: 11, rx: 2 });
	add(c, 'rect', { class: `ird-cart ird-cart--${kind}`, x: 0, y: -30, width: w, height: 20, rx: 3 });
	for (const x of [10, w - 10]) {
		add(c, 'circle', { class: 'ird-wheel', cx: x, cy: -6, r: 6 });
		add(c, 'circle', { class: 'ird-hub', cx: x, cy: -6, r: 1.6 });
	}
	add(c, 'text', { class: 'cst-mass t-num', x: w / 2, y: -15.5, 'text-anchor': 'middle' }, `${m} кг`);
	return { w, at: (x: number, y: number) => set(c, { transform: `translate(${n1(x)} ${n1(y)})` }), root: c };
};
const rails = (g: Element, y: number) => {
	add(g, 'rect', { class: 'ird-track', x: 0, y, width: 340, height: 5 });
	add(g, 'path', { class: 'cst-axis', d: `M300 ${y + 16}h28m-5 -3.5l5 3.5l-5 3.5` });
	add(g, 'text', { class: 'tsk-letter', x: 287, y: y + 20 }, 'x');
};
const zigzag = (x: number, l: number, y: number) => {
	let d = `M${n1(x)} ${y}`;
	for (let i = 1; i <= 7; i++) d += `L${n1(x + (l * i) / 8)} ${y + (i % 2 ? -5 : 5)}`;
	return `${d}L${n1(x + l)} ${y}`;
};
/** «кг·м/с»: a row of momenta laid head to tail from x0, the second one a little lower, with their sum. */
const sum = (g: Element, x0: number, y: number, title: string, list: [number, string][], total: string) => {
	const row = add(g, 'g', { opacity: 0 });
	add(row, 'text', { x: 8, y: y + 5 }, title);
	let x = x0;
	list.forEach(([p, sub], i) => {
		const v = vector(row, { cls: 'is-violet', letter: 'p', sub, dx: i ? -0.75 * p * P - 5 : -20 * Math.sign(p) - 4, dy: i ? 21 : -8 });
		v.at(x, y + i * 5, p * P, 0);
		x += p * P;
	});
	add(row, 'path', { class: 'cst-mark', d: `M${x0} ${y - 10}v25M${n1(x)} ${y - 10}v25` });
	const value = add(row, 'text', { class: 'tsk-num t-num', x: 332, y: y + 5, 'text-anchor': 'end' }, total);
	return { row, value };
};

interface Hit {
	m: [number, number];
	/** projections of the velocities before and after, м/с */
	v: [number, number];
	u: [number, number];
	stick: boolean;
	/** where they meet, and where the first momentum starts */
	at: number;
	from: number;
}
const hit =
	({ m, v, u, stick, at, from }: Hit): Scene =>
	(svg) => {
		const g = svg.querySelector('[data-stage]')!;
		rails(g, RAIL);
		const A = cart(g, m[0], 'a');
		const B = cart(g, m[1], 'b');
		const GAP = stick ? 9 : 14; // the plasticine or the spring between them
		const T1 = 1.5;
		const TC = stick ? 0 : 0.3; // s of the contact
		const T2 = 2.3;
		const buffer = add(A.root, 'path', { class: stick ? 'cst-clay' : 'ird-spring cst-spring' });
		const top = add(g, 'g');
		const names = v.map((x, i) => {
			// the letter stands behind the arrow: before it the other cart comes near
			const a = vector(top, { cls: 'is-blue', letter: 'υ', sub: String(i + 1), dx: x < 0 ? 7 - x * LONG : -22 - x * LONG, dy: 6 });
			const value = add(top, 'text', { class: 't-num t-halo t-strong cst-value', 'text-anchor': 'middle' }, x ? `${Math.abs(x)} м/с` : 'стоит');
			return { a, value };
		});
		const after = (stick ? [u[0]] : u).map((_, i) => ({ a: vector(top, { cls: 'is-blue', letter: 'υ′', sub: stick ? undefined : String(i + 1), dx: u[i] < 0 ? -25 : 6, dy: 6 }), value: add(top, 'text', { class: 't-num t-halo t-strong cst-value', 'text-anchor': 'middle' }) }));
		const what = add(g, 'text', { class: 'cst-ask t-halo', x: at + GAP / 2, y: 34, 'text-anchor': 'middle' }, '?');
		const p = (w: [number, number]) => m.map((k, i) => [k * w[i], String(i + 1)] as [number, string]).filter(([x]) => x !== 0);
		const tell = (w: [number, number]) => `${String(m[0] * w[0] + m[1] * w[1]).replace('-', '−')} кг·м/с`;
		const before = sum(g, from, 162, 'до', p(v), tell(v));
		const then = sum(g, from, 215, 'после', stick ? [[(m[0] + m[1]) * u[0], '']] : p(u), tell(u));
		const since = sinceDone();
		const last = svg.dataset.last ?? '1';
		return (f) => {
			const time = since(f);
			const go = f.done > 0 && String(f.q) === last;
			// answered: the film starts at the impact at once, then plays from the beginning
			const whole = T1 + TC + T2 + 1.2;
			const t = go ? (T1 + time) % whole : Math.min(T1, f.t % (T1 + 1.8));
			const c = Math.min(TC, Math.max(0, t - T1));
			const d = Math.min(T2, Math.max(0, t - T1 - TC));
			const x = [0, 1].map((i) => v[i] * Math.min(0, t - T1) + (TC ? v[i] * c + ((u[i] - v[i]) * c * c) / (2 * TC) : 0) + u[i] * d);
			const [xa, xb] = [at - A.w + x[0] * V, at + GAP + x[1] * V];
			A.at(xa, RAIL);
			B.at(xb, RAIL);
			const gap = Math.min(GAP, xb - xa - A.w);
			set(buffer, { d: stick ? `M${A.w - 1} -28h${GAP - 2}q4 8 0 16h${2 - GAP}z` : zigzag(A.w, gap, -20) });
			const moved = d > 0;
			[xa + A.w / 2, xb + B.w / 2].forEach((cx, i) => {
				const { a, value } = names[i];
				show(a.root, moved ? 0 : 1);
				show(value, moved ? 0 : 1);
				if (!moved) {
					a.at(cx - (v[i] * LONG) / 2, 66, v[i] * LONG, 0);
					set(value, { x: n1(cx), y: v[i] ? 54 : 74 });
				}
				const w = after[i];
				if (!w) return;
				const mid = stick ? (xa + xb + B.w) / 2 : cx;
				w.a.at(mid - (u[i] * LONG) / 2, 66, moved ? u[i] * LONG : 0, 0);
				show(w.value, moved ? 1 : 0);
				w.value.textContent = `${String(Math.abs(u[i])).replace('.', ',')} м/с`;
				set(w.value, { x: n1(mid), y: 54 });
			});
			show(what, !go && t >= T1 ? 1 : 0);
			show(before.row, f.q > 0 ? 1 : f.hint);
			show(before.value, f.q > 0 ? 1 : f.done);
			show(then.row, go ? f.done : 0);
		};
	};

/** Two carts pushed apart by a spring: the light one goes 6 cells, the heavy one 2. Above the start, below the race. */
export const APART = { light: 146, heavy: 210, cell: 19, rails: [84, 196] };
const apart: Scene = (svg) => {
	const g = svg.querySelector('[data-stage]')!;
	const { light, heavy, cell } = APART;
	const [y0, y1] = APART.rails;
	add(g, 'text', { class: 't-title', x: 10, y: 22 }, 'в начале');
	add(g, 'text', { class: 't-title', x: 10, y: 130 }, 'потом');
	for (const y of APART.rails) add(g, 'rect', { class: 'ird-track', x: 0, y, width: 340, height: 5 });
	add(g, 'path', { class: 'tsk-dash cst-plumb', d: `M${light} ${y0 - 34}V${y1 + 22}M${heavy} ${y0 - 34}V${y1 + 22}` });
	const pairs = [y0, y1].map((y) => {
		const a = cart(g, 1, 'a');
		const b = cart(g, 3, 'b');
		return (xa: number, xb: number) => {
			a.at(xa - a.w / 2, y);
			b.at(xb - b.w / 2, y);
			return b.root;
		};
	});
	pairs[0](light, heavy);
	add(g, 'path', { class: 'ird-spring cst-spring', d: zigzag(light + 22, heavy - light - 53, y0 - 20) });
	add(g, 'path', { class: 'cst-thread', d: `M${light + 18} ${y0 - 31}H${heavy - 27}` });
	let ticks = '';
	for (let i = 0; i <= 6; i++) ticks += `M${light - i * cell} ${y1 + 5}v7M${heavy + i * cell} ${y1 + 5}v7`;
	add(g, 'path', { class: 'cst-mark', d: ticks });
	add(g, 'path', { class: 'cst-mark', d: `M${light} ${y1 + 22}H${light - 6 * cell}m0 -5v10M${light} ${y1 + 17}v10` });
	add(g, 'text', { class: 't-num tsk-num t-halo', x: light - 3 * cell, y: y1 + 41, 'text-anchor': 'middle' }, '6 клеток');
	const two = add(g, 'g');
	add(two, 'path', { class: 'cst-mark', d: `M${heavy} ${y1 + 22}h${2 * cell}m0 -5v10M${heavy} ${y1 + 17}v10` });
	add(two, 'text', { class: 't-num tsk-num t-halo', x: heavy + 1.5 * cell, y: y1 + 41, 'text-anchor': 'middle' }, '2 клетки');
	const since = sinceDone();
	return (f) => {
		const time = since(f);
		const go = f.done ? Math.min(1, ((time * 0.8) % 2.4) / 1.4) : 1;
		const b = pairs[1](light - 6 * cell * go, heavy + 2 * cell * go);
		show(b, f.done);
		show(two, f.done);
	};
};

/** The carts of the graph x(t): 6 m apart; after 2 s they go together. */
const byGraph: Scene = (svg) => {
	const g = svg.querySelector('[data-stage]')!;
	const X = (m: number) => 38 + m * 26;
	add(g, 'rect', { class: 'ird-track', x: 0, y: 36, width: 340, height: 4 });
	const make = (kind: string, w: number, back: boolean) => {
		const c = add(g, 'g');
		add(c, 'rect', { class: `ird-cart ird-cart--${kind}`, x: back ? -w : 0, y: -17, width: w, height: 12, rx: 2 });
		for (const x of [6, w - 6]) add(c, 'circle', { class: 'ird-wheel', cx: back ? x - w : x, cy: -4, r: 4 });
		add(c, 'text', { class: 'cst-mass', x: back ? -w / 2 : w / 2, y: -7.5, 'text-anchor': 'middle' }, kind === 'a' ? '1' : '2');
		return (m: number) => set(c, { transform: `translate(${n1(X(m))} 36)` });
	};
	const [a, b] = [make('a', 26, true), make('b', 26, false)];
	const now = add(g, 'path', { class: 'cst-now' });
	const since = sinceDone();
	return (f) => {
		const time = Math.max(0, since(f) - 0.5) % 7.2;
		const t = f.done ? Math.min(6, time) : 0;
		const x1 = t < 2 ? 3 * t : 6 + (t - 2);
		a(x1);
		b(Math.max(6, x1));
		const gx = 38 + (284 * t) / 6;
		set(now, { d: `M${n1(gx)} 82V214`, opacity: f.done });
	};
};
export const scenes: Scene[] = [
	hit({ m: [3, 1], v: [2, 0], u: [1.5, 1.5], stick: true, at: 128, from: 110 }),
	hit({ m: [1, 3], v: [4, -2], u: [-0.5, -0.5], stick: true, at: 172, from: 160 }),
	hit({ m: [1, 3], v: [4, 0], u: [-2, 2], stick: false, at: 152, from: 130 }),
	apart,
	byGraph,
];
