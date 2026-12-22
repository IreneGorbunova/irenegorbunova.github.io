/**
 * The pictures of CircleVectorsTask.astro that move: before the answer every body stands still, after it the motion goes on and carries its arrows
 * with it: the velocity (blue) along the tangent, the acceleration (red) to the center.
 */
import { set } from '../g7/kit';
import { add, n1, show, type Scene } from '../g7/taskScenes';
import { bearing, sinceDone, vector } from '../g9/taskVector';
import { CAROUSEL, LAUNCH, PLANET, ROAD, WHEEL } from './circleData';

const WAIT = 0.7; // s of rest after an answer
type Point = { x: number; y: number };
const on = (c: { x: number; y: number; r: number }, deg: number): Point => ({ x: c.x + c.r * bearing(deg).x, y: c.y + c.r * bearing(deg).y });
const place = (e: Element, p: Point, turn = 0) => set(e, { transform: `translate(${n1(p.x)} ${n1(p.y)}) rotate(${n1(turn)})` });
/** The two arrows of a body on a circle: `way` 1 clockwise, −1 counterclockwise. */
const pair = (g: Element, long: number, short: number) => {
	const v = vector(g, { cls: 'is-blue', letter: 'υ', ahead: true });
	const a = vector(g, { cls: '', letter: 'a', ahead: true });
	return (p: Point, deg: number, way: number, both: boolean) => {
		const [t, c] = [bearing(deg + 90 * way), bearing(deg + 180)];
		v.at(p.x, p.y, t.x * long, t.y * long);
		a.at(p.x, p.y, both ? c.x * short : 0, both ? c.y * short : 0);
	};
};

/** From above: a platform with eight small cars; it goes round counterclockwise. */
const carousel: Scene = (svg) => {
	const g = svg.querySelector('[data-stage]')!;
	const c = CAROUSEL;
	add(g, 'circle', { class: 'cvt-deck', cx: c.x, cy: c.y, r: c.r + 18 });
	const turning = add(g, 'g');
	for (let i = 0; i < 8; i++) {
		const t = bearing(i * 45 + 22);
		add(turning, 'path', { class: 'cvt-plank', d: `M${n1(c.x + 20 * t.x)} ${n1(c.y + 20 * t.y)}L${n1(c.x + (c.r + 18) * t.x)} ${n1(c.y + (c.r + 18) * t.y)}` });
	}
	for (let i = 0; i < 8; i++) {
		const deg = c.at + i * 45;
		const toy = add(turning, 'g', { class: i ? 'cvt-toy' : 'cvt-toy is-ours' }); // a small car from above, its bonnet forward
		place(toy, on(c, deg), deg - 90);
		add(toy, 'path', { class: 'cvt-tire', d: 'M-10 -11h4v7h-4zM6 -11h4v7h-4zM-10 6h4v7h-4zM6 6h4v7h-4z' });
		add(toy, 'path', { d: 'M-8 14V-10Q-8 -17 0 -17Q8 -17 8 -10V14Q8 17 5 17H-5Q-8 17 -8 14Z' });
		add(toy, 'path', { class: 'cvt-pane', d: 'M-6 -4Q0 -8 6 -4L5 0H-5ZM-5 9H5V12H-5Z' });
	}
	add(g, 'circle', { class: 'cvt-hub', cx: c.x, cy: c.y, r: 18 });
	add(g, 'circle', { class: 'cvt-center', cx: c.x, cy: c.y, r: 3 });
	const arrows = pair(add(g, 'g', { 'data-pair': '' }), 58, 46);
	const since = sinceDone();
	return (f) => {
		const a = -32 * Math.max(0, since(f) - WAIT);
		set(turning, { transform: `rotate(${n1(a)} ${c.x} ${c.y})` });
		arrows(on(c, c.at + a), c.at + a, -1, f.q === 1 && f.done > 0);
		show(svg.querySelector('[data-pair]')!, f.q === 1 || f.done > 0 ? 1 : 0);
	};
};

/** A big wheel seen from the side; the cabins hang upright. It turns clockwise. */
const wheel: Scene = (svg) => {
	const g = svg.querySelector('[data-stage]')!;
	const c = WHEEL;
	add(g, 'rect', { class: 'cvt-sky', width: 340, height: 290 });
	add(g, 'rect', { class: 'cvt-ground', y: 262, width: 340, height: 28 });
	add(g, 'path', { class: 'cvt-leg', d: `M${c.x} ${c.y}L${c.x - 58} 262M${c.x} ${c.y}L${c.x + 58} 262` });
	const turning = add(g, 'g');
	add(turning, 'circle', { class: 'cvt-rim', cx: c.x, cy: c.y, r: c.r });
	add(turning, 'path', { class: 'cvt-spoke', d: Array.from({ length: 8 }, (_, i) => `M${c.x} ${c.y}L${n1(on(c, i * 45).x)} ${n1(on(c, i * 45).y)}`).join('') });
	add(g, 'circle', { class: 'cvt-hub', cx: c.x, cy: c.y, r: 7 });
	const cabins = Array.from({ length: 8 }, () => {
		const k = add(g, 'g', { class: 'cvt-cabin' });
		add(k, 'path', { d: 'M-10 3H10L8 17H-8Z' });
		add(k, 'path', { class: 'cvt-roof', d: 'M-12 -4Q0 -13 12 -4ZM-9 -4V3M9 -4V3' });
		return k;
	});
	const arrows = pair(add(g, 'g', { 'data-pair': '' }), 48, 44);
	const since = sinceDone();
	return (f) => {
		const a = 24 * Math.max(0, since(f) - WAIT);
		set(turning, { transform: `rotate(${n1(a)} ${c.x} ${c.y})` });
		const from = f.q === 0 ? 180 : 90;
		cabins.forEach((k, i) => {
			k.classList.toggle('is-ours', i * 45 === from);
			place(k, on(c, i * 45 + a));
		});
		arrows(on(c, from + a), from + a, 1, true);
		show(svg.querySelector('[data-pair]')!, f.done);
	};
};

/** A road from above: a straight piece, a wide turn to the left, a tight one to the right; the speed does not change. */
const road: Scene = (svg) => {
	const g = svg.querySelector('[data-stage]')!;
	const { wide, tight } = ROAD;
	const d = `M-20 ${wide.y + wide.r}H${wide.x}A${wide.r} ${wide.r} 0 0 0 ${wide.x + wide.r} ${wide.y}A${tight.r} ${tight.r} 0 0 1 ${tight.x + tight.r} ${tight.y}V310`;
	add(g, 'rect', { class: 'rdo-grass', width: 340, height: 290 });
	for (const [x, y, r] of [[40, 60, 17], [74, 40, 13], [58, 92, 12], [306, 60, 15], [318, 104, 12], [212, 262, 14], [150, 268, 11], [120, 60, 11]]) add(g, 'circle', { class: 'cvt-tree', cx: x, cy: y, r });
	add(g, 'path', { class: 'rdo-road', 'stroke-width': 26, d });
	const line = add(g, 'path', { class: 'rdo-roadline', d });
	const help = add(g, 'g');
	for (const [c, deg] of [[wide, ROAD.b], [tight, ROAD.c]] as const) {
		const p = on(c, deg);
		add(help, 'circle', { class: 'cvt-ring', cx: c.x, cy: c.y, r: c.r });
		add(help, 'path', { class: 'cvt-radius', d: `M${c.x} ${c.y}L${n1(p.x)} ${n1(p.y)}` });
		add(help, 'circle', { class: 'cvt-center', cx: c.x, cy: c.y, r: 3.5 });
	}
	const car = add(g, 'g');
	add(car, 'rect', { class: 'rdo-car', x: -12, y: -6, width: 24, height: 12, rx: 3.5 });
	add(car, 'path', { class: 'rdo-glass', d: 'M3 -4.5H7V4.5H3ZM-8 -4.5H-5.5V4.5H-8Z' });
	const a = vector(g, { cls: '', letter: 'a', ahead: true });
	// lengths along the line where the two arcs begin and end
	const s1 = wide.x + 20;
	const s2 = s1 + (Math.PI / 2) * wide.r;
	const s3 = s2 + Math.PI * tight.r;
	const all = line.getTotalLength();
	const here = s2 + ((ROAD.c - 270) / 180) * Math.PI * tight.r; // the car at the point of question 2
	const since = sinceDone();
	return (f) => {
		const time = Math.max(0, since(f) - (f.q ? 2.2 : WAIT)); // the answer to question 2 stays for a while
		const s = f.q === 0 ? (f.done ? (time * 62) % (all + 40) : -40) : f.done ? (here + time * 62) % (all + 40) : here;
		const [p, q] = [line.getPointAtLength(Math.max(0, s)), line.getPointAtLength(Math.max(0, s) + 1)];
		place(car, p, (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI);
		show(car, s < 0 || s >= all - 2 ? 0 : 1);
		show(help, f.hint);
		const c = s > s1 && s < s2 ? wide : s >= s2 && s < s3 ? tight : null;
		const k = c && f.done && (f.q || time > 0) ? 2160 / (c.r * c.r) : 0; // a = υ²/R: the arrows are to scale
		a.at(p.x, p.y, c ? (c.x - p.x) * k : 0, c ? (c.y - p.y) * k : 0);
	};
};

/** A turning arm on a smooth table, from above: it lets a ball go, the ball rolls straight on. Counterclockwise. */
const launch: Scene = (svg) => {
	const g = svg.querySelector('[data-stage]')!;
	const c = LAUNCH;
	add(g, 'rect', { class: 'cvt-table', width: 340, height: 290 });
	add(g, 'circle', { class: 'cvt-path', cx: c.x, cy: c.y, r: c.r });
	add(g, 'circle', { class: 'cvt-hole', cx: c.cup.x, cy: c.cup.y, r: 11 });
	const track = add(g, 'path', { class: 'tsk-dash' });
	const arm = add(g, 'g');
	add(arm, 'path', { class: 'cvt-arm', d: `M0 0V${-(c.r - 9)}M-7 ${-(c.r + 5)}V${-(c.r - 9)}H7V${-(c.r + 5)}` });
	add(g, 'circle', { class: 'cvt-hub', cx: c.x, cy: c.y, r: 8 });
	const ball = add(g, 'circle', { class: 'cvt-ball', r: 6.5 });
	const v = vector(g, { cls: 'is-blue', letter: 'υ', ahead: true });
	const START = 265;
	const W = 150; // degrees a second
	const out = on(c, c.good);
	const t = bearing(c.good - 90);
	const far = Math.hypot(c.cup.x - out.x, c.cup.y - out.y);
	const turn = (START + 360 - c.good) / W; // a whole turn and on to the point
	const U = (W * Math.PI * c.r) / 180; // the ball keeps its speed
	const since = sinceDone();
	return (f) => {
		const time = f.done ? Math.max(0, since(f) - WAIT) % (turn + far / U + 1.6) : (since(f), 0);
		const deg = START - W * time;
		place(arm, c, deg);
		const s = Math.min(far, Math.max(0, time - turn) * U);
		const p = time < turn ? on(c, deg) : { x: out.x + t.x * s, y: out.y + t.y * s };
		set(ball, { cx: n1(p.x), cy: n1(p.y), r: s >= far ? 5 : 6.5 });
		const u = time < turn ? bearing(deg - 90) : t;
		v.at(p.x, p.y, f.done && s < far ? u.x * 46 : 0, f.done && s < far ? u.y * 46 : 0);
		set(track, { d: time > turn ? `M${n1(out.x)} ${n1(out.y)}L${n1(p.x)} ${n1(p.y)}` : '' });
	};
};

/** Two places of a satellite of a planet that cannot be seen, with the velocities; the answer shows the planet and the orbit. */
const planet: Scene = (svg) => {
	const g = svg.querySelector('[data-stage]')!;
	const c = PLANET;
	add(g, 'rect', { class: 'rdo-space', width: 340, height: 290 });
	for (let i = 0; i < 34; i++) add(g, 'circle', { class: 'rdo-star', cx: (i * 83 + 9) % 340, cy: (i * 57 + 14) % 290, r: i % 4 ? 0.8 : 1.3 });
	const found = add(g, 'g');
	add(found, 'circle', { class: 'cvt-orbit', cx: c.x, cy: c.y, r: c.r });
	add(found, 'circle', { class: 'cvt-dark', cx: c.x, cy: c.y, r: 30 });
	add(found, 'path', { class: 'cvt-band', d: `M${c.x - 28} ${c.y - 9}Q${c.x} ${c.y - 2} ${c.x + 28} ${c.y - 9}M${c.x - 29} ${c.y + 7}Q${c.x} ${c.y + 15} ${c.x + 29} ${c.y + 7}` });
	add(found, 'path', { class: 'cvt-radius', d: c.at.map((d) => `M${c.x} ${c.y}L${n1(on(c, d).x)} ${n1(on(c, d).y)}`).join('') });
	const craft = () => {
		const k = add(g, 'g');
		add(k, 'path', { class: 'rdo-panel', d: 'M-15 -3.5H-5V3.5H-15ZM5 -3.5H15V3.5H5Z' });
		add(k, 'rect', { class: 'rdo-sat', x: -5, y: -5, width: 10, height: 10 });
		return k;
	};
	const still = c.at.map((d, i) => {
		const k = craft();
		place(k, on(c, d), d);
		const v = vector(g, { cls: 'is-blue', letter: 'υ', sub: String(i + 1), ahead: true });
		const [p, t] = [on(c, d), bearing(d + 90)];
		v.at(p.x, p.y, t.x * 58, t.y * 58);
		return [k, v.root];
	});
	const moving = add(g, 'g');
	const k = craft();
	moving.append(k);
	const arrows = pair(moving, 58, 40);
	const since = sinceDone();
	return (f) => {
		const time = since(f);
		const run = Math.min(1, Math.max(0, time - 2.2));
		const deg = c.at[0] + 40 * Math.max(0, time - 2.2);
		place(k, on(c, deg), deg);
		arrows(on(c, deg), deg, 1, true);
		show(found, f.done);
		show(moving, run);
		for (const e of still.flat()) show(e, 1 - 0.75 * run);
	};
};

export const scenes: Scene[] = [carousel, wheel, road, launch, planet];
