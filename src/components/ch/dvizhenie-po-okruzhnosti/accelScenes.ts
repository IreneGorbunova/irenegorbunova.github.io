/**
 * The moving pictures of «Как изменится ускорение?» (AccelChangeTask.astro), 340 × 250, «было» on the left and «стало» on the right where there are two.
 * Radii, speeds and periods stand in the ratios of the questions; the green arrows of the acceleration (after the answer) too.
 */
import { set } from '../g7/kit';
import { add, n1, show, type Scene } from '../g7/taskScenes';
import { vector } from '../g9/taskVector';

const TAU = 2 * Math.PI;
const rad = (deg: number) => (deg * Math.PI) / 180;
const place = (c: { x: number; y: number }, r: number, a: number) => ({ x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) });
const head = (svg: Element, xs: [number, number], texts: [string, string]) => {
	add(svg, 'path', { class: 'ack-mid', d: 'M170 8V242' });
	['было', 'стало'].forEach((s, i) => add(svg, 'text', { class: 't-strong', x: xs[i], y: 22, 'text-anchor': 'middle' }, s));
	texts.forEach((s, i) => add(svg, 'text', { x: xs[i], y: 240, 'text-anchor': 'middle', class: 't-num' }, s));
};
/** The acceleration of a body at (x, y) on a circle around c, `len` px long. */
const toCenter = (g: Element) => {
	const v = vector(g, { cls: 'is-green', letter: 'a', ahead: true });
	return (at: { x: number; y: number }, c: { x: number; y: number }, len: number, opacity: number) => {
		const d = Math.hypot(c.x - at.x, c.y - at.y);
		v.at(at.x, at.y, ((c.x - at.x) / d) * len, ((c.y - at.y) / d) * len);
		show(v.root, opacity);
	};
};

/** 1. Two circles of a toy railway, R = 34 and 68 px, the same 46 px/s; υ 34 px, a 24 and 12 px. */
const train: Scene = (svg) => {
	head(svg, [72, 252], ['', '']);
	const tracks = [{ c: { x: 72, y: 132 }, r: 34 }, { c: { x: 252, y: 132 }, r: 68 }].map(({ c, r }, i) => {
		for (const cls of ['ack-ties', 'ack-rail', 'ack-bed']) add(svg, 'circle', { class: cls, cx: c.x, cy: c.y, r });
		add(svg, 'path', { class: 'ack-r', d: `M${c.x} ${c.y}L${n1(c.x - r * 0.8)} ${n1(c.y + r * 0.6)}` });
		add(svg, 'circle', { class: 'ack-hub', cx: c.x, cy: c.y, r: 2.6 });
		const t = add(svg, 'text', { class: 't-halo', x: n1(c.x - r * 0.4 + 6), y: n1(c.y + r * 0.3 + 16) }, i ? '2' : '');
		add(t, 'tspan', { class: 'tsk-letter' }, 'R');
		const cars = [0, 1, 2].map((k) => add(svg, 'rect', { class: k ? 'ack-car' : 'ack-loco', x: k ? -6 : -8, y: -5, width: k ? 12 : 15, height: 10, rx: k ? 2 : 4 })).reverse();
		return { c, r, cars, v: vector(svg, { cls: 'is-gold', letter: 'υ', ahead: true }), a: toCenter(svg) };
	});
	return ({ t, done, q }) => {
		for (const { c, r, cars, v, a } of tracks) {
			const at = -Math.PI / 2 + (t * 46) / r;
			cars.forEach((car, i) => {
				const b = at - ((2 - i) * 15) / r;
				const p = place(c, r, b);
				set(car, { transform: `translate(${n1(p.x)} ${n1(p.y)}) rotate(${n1((b * 180) / Math.PI + 90)})` });
			});
			const p = place(c, r, at);
			v.at(p.x, p.y, -Math.sin(at) * 34, Math.cos(at) * 34);
			a(p, c, r === 34 ? 24 : 12, q ? 1 : done);
		}
	};
};

/** 2. The drum of a washing machine from the front, R = 58 px, one turn in 2,4 and 1,2 s; a 13 and 52 px. */
const drum: Scene = (svg) => {
	head(svg, [86, 254], ['500 об/мин', '1000 об/мин']);
	const drums = [{ x: 86, period: 2.4, len: 13 }, { x: 254, period: 1.2, len: 52 }].map(({ x, period, len }) => {
		const c = { x, y: 126 };
		const g = add(svg, 'g');
		add(g, 'circle', { class: 'ack-drum', r: 64 });
		for (const [r, n] of [[20, 6], [38, 12], [54, 18]]) for (let i = 0; i < n; i++) add(g, 'circle', { class: 'ack-hole', cx: n1(r * Math.cos((TAU * i) / n)), cy: n1(r * Math.sin((TAU * i) / n)), r: 1.8 });
		for (const deg of [60, 180, 300]) add(g, 'path', { class: 'ack-rib', d: 'M-9 -62L0 -44L9 -62Z', transform: `rotate(${deg})` });
		add(g, 'path', { class: 'ack-sock', d: 'M-15 -61Q0 -64 13 -61Q19 -58 16 -51Q8 -48 2 -51L-5 -53L-15 -53Q-18 -57 -15 -61Z' });
		return { c, g, period, len, a: toCenter(svg) };
	});
	return ({ t, done, q }) => {
		for (const { c, g, period, len, a } of drums) {
			const at = (TAU * t) / period;
			set(g, { transform: `translate(${c.x} ${c.y}) rotate(${n1((at * 180) / Math.PI)})` });
			a(place(c, 56, at - Math.PI / 2), c, len, q ? done : 0);
		}
	};
};

/** 3. A ball on a thread of 96 px that catches a nail 64 px from its end: 90 px/s all the way; a 10 and 30 px. */
const nail: Scene = (svg) => {
	add(svg, 'rect', { class: 'ack-table', x: 0, y: 0, width: 340, height: 250 });
	const o = { x: 176, y: 196 };
	const n = { x: 176, y: 132 };
	const [L, r, speed] = [96, 32, 90];
	add(svg, 'path', { class: 'ack-r', d: `M${o.x - L} ${o.y}A${L} ${L} 0 0 1 ${o.x} ${o.y - L}` });
	const small = add(svg, 'path', { class: 'ack-r', d: `M${n.x} ${n.y - r}A${r} ${r} 0 0 1 ${n1(n.x + r * Math.cos(rad(65)))} ${n1(n.y + r * Math.sin(rad(65)))}` });
	const thread = add(svg, 'path', { class: 'ack-thread' });
	add(svg, 'circle', { class: 'ack-nail', cx: o.x, cy: o.y, r: 4 });
	add(svg, 'circle', { class: 'ack-nail', cx: n.x, cy: n.y, r: 4 });
	add(svg, 'text', { class: 't-halo', x: n.x - 10, y: n.y + 5, 'text-anchor': 'end' }, 'гвоздь');
	const ball = add(svg, 'circle', { class: 'ack-ball', r: 8 });
	const v = vector(svg, { cls: 'is-gold', letter: 'υ', ahead: true });
	const a = toCenter(svg);
	const T1 = (L * Math.PI) / 2 / speed; // the quarter of the large circle
	const T2 = (r * rad(155)) / speed;
	return ({ t, done, q }) => {
		const u = Math.min(t % (T1 + T2 + 0.9), T1 + T2);
		const before = u < T1;
		const c = before ? o : n;
		const R = before ? L : r;
		const at = before ? Math.PI + (u * speed) / L : 1.5 * Math.PI + ((u - T1) * speed) / r;
		const p = place(c, R, at);
		set(thread, { d: `M${o.x} ${o.y}${before ? '' : `L${n.x} ${n.y}`}L${n1(p.x)} ${n1(p.y)}` });
		set(ball, { cx: n1(p.x), cy: n1(p.y) });
		show(small, before ? 0 : 1);
		v.at(p.x, p.y, -Math.sin(at) * 40, Math.cos(at) * 40);
		a(p, c, before ? 10 : 30, q ? done : 0);
	};
};

/** 4. A turntable of 66 px, the coin at 52 and 26 px, one turn in 3,2 and 1,6 s; υ 30 px, a 12 and 24 px. */
const coin: Scene = (svg) => {
	head(svg, [86, 254], ['', '']);
	const tables = [{ x: 86, r: 52, period: 3.2, len: 12, k: '' }, { x: 254, r: 26, period: 1.6, len: 24, k: '/2' }].map(({ x, r, period, len, k }) => {
		const c = { x, y: 122 };
		const g = add(svg, 'g');
		add(g, 'circle', { class: 'ack-disc', r: 66 });
		add(g, 'path', { class: 'ack-grain', d: 'M-54 -34H54M-65 -8H65M-60 26H60M-38 54H38' });
		add(svg, 'circle', { class: 'ack-r', cx: c.x, cy: c.y, r });
		add(svg, 'circle', { class: 'ack-hub', cx: c.x, cy: c.y, r: 3 });
		const label = add(svg, 'text', { x, y: 222, 'text-anchor': 'middle' }, 'радиус ');
		add(label, 'tspan', { class: 'tsk-letter' }, 'R');
		label.append(k);
		const label2 = add(svg, 'text', { x, y: 242, 'text-anchor': 'middle' }, 'период ');
		add(label2, 'tspan', { class: 'tsk-letter' }, 'T');
		label2.append(k);
		return { c, g, r, period, len, coin: add(svg, 'circle', { class: 'ack-coin', r: 8 }), v: vector(svg, { cls: 'is-gold', letter: 'υ', ahead: true }), a: toCenter(svg) };
	});
	return ({ t, done, q }) => {
		for (const { c, g, r, period, len, coin: body, v, a } of tables) {
			const at = -Math.PI / 2 + (TAU * t) / period;
			set(g, { transform: `translate(${c.x} ${c.y}) rotate(${n1((at * 180) / Math.PI)})` });
			const p = place(c, r, at);
			set(body, { cx: n1(p.x), cy: n1(p.y) });
			v.at(p.x, p.y, -Math.sin(at) * 30, Math.cos(at) * 30);
			show(v.root, q ? 1 : done);
			a(p, c, len, q ? done : 0);
		}
	};
};

/** 5. A road from above, bends of 128 and 32 px (120 and 30 м): 80 px/s on the first, braking on the straight, 40 px/s on the second; a 30 px on both. */
const road: Scene = (svg) => {
	add(svg, 'rect', { class: 'ack-field', x: 0, y: 0, width: 340, height: 250 });
	const c1 = { x: 170, y: 206 };
	const c2 = { x: 258, y: 110 };
	const way = `M42 262V206A128 128 0 0 1 170 78H258A32 32 0 0 1 290 110V262`;
	add(svg, 'path', { class: 'ack-road', d: way });
	const line = add(svg, 'path', { class: 'ack-dash', d: way });
	const text = (x: number, y: number, s: string, anchor = 'start') => add(svg, 'text', { class: 't-halo t-num', x, y, 'text-anchor': anchor }, s);
	text(26, 40, '60 км/ч');
	text(246, 40, '30 км/ч');
	const help = add(svg, 'g');
	const m1 = place(c1, 128, rad(225));
	const m2 = place(c2, 32, rad(315));
	for (const [c, m] of [[c1, m1], [c2, m2]]) {
		add(help, 'path', { class: 'ack-r', d: `M${c.x} ${c.y}L${n1(m.x)} ${n1(m.y)}` });
		add(help, 'circle', { class: 'ack-hub', cx: c.x, cy: c.y, r: 2.6 });
	}
	text(178, 210, '120 м');
	text(252, 150, '30 м', 'end');
	const [a1, a2] = [toCenter(svg), toCenter(svg)];
	const car = add(svg, 'g');
	add(car, 'rect', { class: 'ack-body', x: -13, y: -7, width: 26, height: 14, rx: 4 });
	add(car, 'path', { class: 'ack-glass', d: 'M3 -5H7Q9 0 7 5H3ZM-8 -5H-5V5H-8Z' });
	// the way: 56 px straight, the first bend 201 px, 88 px of braking, the second bend 50 px, 152 px straight
	const s1 = 56 + (128 * Math.PI) / 2;
	const s2 = s1 + 88;
	const [T1, T2] = [s1 / 80, s1 / 80 + 88 / 60];
	const end = s2 + (32 * Math.PI) / 2 + 152;
	const T3 = T2 + (end - s2) / 40;
	const along = (t: number) => (t < T1 ? 80 * t : t < T2 ? s1 + 80 * (t - T1) - (40 / (T2 - T1) / 2) * (t - T1) ** 2 : s2 + 40 * (t - T2));
	return ({ t, done }) => {
		const s = along(t % T3);
		const p = line.getPointAtLength(s);
		const b = line.getPointAtLength(Math.min(end, s + 1));
		const a = line.getPointAtLength(Math.max(0, s - 1));
		set(car, { transform: `translate(${n1(p.x)} ${n1(p.y)}) rotate(${n1((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI)})` });
		a1(m1, c1, 30, done);
		a2(m2, c2, 30, done);
	};
};

export const scenes: Scene[] = [train, drum, nail, coin, road];
