/**
 * The pictures of InnerEnergyTask.astro (340 × 256): the motion on the left, the balance of energy on the right.
 * Colors of the energies as in BounceLab: potential gold, kinetic blue, internal red. The free fall is computed with g = 9,8 м/с².
 *   ball     100 units per meter, the ball 24 см across, 1,5 times slower than real; 1,8 м down, 1,1 м up.
 *   hammer   an arm of the people kit swings from the shoulder; the nail goes deeper at the stroke.
 *   curling  the stone slows down evenly from 3 to 1 м/с; the arrows are 22 units per м/с.
 *   chute    the parachutist stays in the middle, the clouds go up past him; the mark on the scale goes from 300 to 200 м.
 *   thrown   75 units per meter, three times slower than real; a boy of 150 см (people kit) throws the ball down at 5 м/с.
 */
import { figure } from '@components/people/body';
import { DEG, type Pt } from '@components/people/core';
import { ROLL, contactLocal, handShape, wristFor } from '@components/people/hand';
import { nzArm } from '../zakony-nyutona/nzArm';
import { ease, set } from '../g7/kit';
import { add, arrow, n1, part, show, type Scene } from '../g7/taskScenes';

const G = 9.8;
type Kind = 'pot' | 'kin' | 'int';
/** Two columns, «было» and «стало»: seen(hint, done) shows them, the unknown internal part with «?» until the answer. */
const balance = (svg: SVGSVGElement, columns: [Kind, number, string][][], unit: string) => {
	const root = add(svg, 'g');
	add(root, 'rect', { class: 'iet-panel', x: 243, y: 0, width: 97, height: 256 });
	const [Y, H, W] = [222, 158, 36];
	const total = columns[0].reduce((s, [, v]) => s + v, 0);
	const numbers: SVGElement[] = [];
	const ask = add(root, 'g');
	columns.forEach((parts, i) => {
		const x = 250 + i * 45;
		let y = Y;
		for (const [kind, v, text] of parts) {
			const h = (v / total) * H;
			y -= h;
			add(root, 'rect', { class: `iet-e is-${kind}`, x, y: n1(y), width: W, height: n1(h) });
			const at = { class: 'iet-n', x: x + W / 2, y: n1(y + h / 2 + 5), 'text-anchor': 'middle' };
			numbers.push(add(root, 'text', at, text));
			if (kind === 'int') ask.append(add(root, 'text', at, '?'));
		}
		add(root, 'text', { x: x + W / 2, y: Y + 17, 'text-anchor': 'middle' }, i ? 'стало' : 'было');
	});
	root.append(ask);
	numbers.push(add(root, 'text', { x: 290, y: Y - H - 8, 'text-anchor': 'middle' }, unit));
	return (hint: number, done: number) => {
		show(root, hint);
		for (const e of numbers) show(e, done);
		show(ask, 1 - done);
	};
};
/** A ruler standing on the floor `y0`, `k` units per meter: a division of 0,1 м, numbers every 0,5 м. */
const ruler = (svg: SVGSVGElement, y0: number, k: number, max: number) => {
	add(svg, 'rect', { class: 'iet-ruler', x: 30, y: y0 - k * max - 6, width: 18, height: k * max + 6 });
	let d = '';
	for (let i = 0; i <= Math.round(max * 10); i++) d += `M48 ${n1(y0 - (k * i) / 10)}h${i % 5 ? -7 : -13}`;
	add(svg, 'path', { class: 'iet-tick', d });
	for (let i = 0; i <= max * 2; i++) add(svg, 'text', { x: 26, y: n1(y0 - (k * i) / 2 + (i ? 4.5 : -1)), 'text-anchor': 'end' }, String(i / 2).replace('.', ','));
	add(svg, 'text', { x: 54, y: n1(y0 - k * max + 4) }, 'м');
};
const floor = (svg: SVGSVGElement, y: number) => {
	add(svg, 'rect', { class: 'tsk-ground', x: 0, y, width: 340, height: 256 - y });
	add(svg, 'path', { class: 'tsk-edge', d: `M0 ${y}H340` });
};

const ball: Scene = (svg) => {
	const [K, FLOOR, X, R] = [100, 226, 140, 12];
	const [HIGH, BACK] = [1.8, 1.1];
	floor(svg, FLOOR);
	ruler(svg, FLOOR, K, 2);
	const y = (h: number) => FLOOR - h * K;
	add(svg, 'path', { class: 'tsk-dash', d: `M50 ${y(HIGH)}H${X + 22}` });
	const start = add(svg, 'circle', { class: 'iet-ghost', cx: X, cy: y(HIGH) - R, r: R });
	const back = add(svg, 'path', { class: 'tsk-dash', d: `M50 ${y(BACK)}H${X + 22}` });
	const g = add(svg, 'g');
	add(g, 'circle', { class: 'iet-ball', r: R });
	add(g, 'path', { class: 'iet-seam', d: `M${-R} 0H${R}M0 ${-R}V${R}M-8.5 -8.5Q-3 0 -8.5 8.5M8.5 -8.5Q3 0 8.5 8.5` });
	const energy = [
		balance(svg, [[['pot', 10.8, '10,8']]], 'Дж'),
		balance(svg, [[['pot', 10.8, '10,8']], [['pot', 6.6, '6,6'], ['int', 4.2, '4,2']]], 'Дж'),
	];
	const SLOW = 1.5;
	const [DOWN, UP] = [HIGH, BACK].map((h) => Math.sqrt((2 * h) / G) * SLOW);
	return ({ t, q, hint, done }) => {
		const c = (t % (0.8 + DOWN + UP + 2.2)) - 0.8;
		const s = Math.max(0, c) / SLOW;
		let h = Math.max(0, HIGH - (G * s * s) / 2);
		if (c > DOWN) {
			const left = Math.max(0, UP - (c - DOWN)) / SLOW;
			h = BACK - (G * left * left) / 2;
		}
		if (q === 0) h = HIGH;
		set(g, { transform: `translate(${X} ${n1(y(h) - R)})` });
		show(start, q);
		show(back, q);
		energy[0](q === 0 ? done : 0, done);
		energy[1](q === 1 ? hint : 0, done);
	};
};

const hammer: Scene = (svg) => {
	const g = svg.querySelector('[data-back]')!;
	const [NX, TOP, FACE] = [200, 176, 150]; // the nail, the board, the nail's head after the stroke
	add(g, 'rect', { class: 'iet-board', x: -2, y: TOP, width: 344, height: 60 });
	add(g, 'path', { class: 'iet-grain', d: 'M0 189Q60 184 120 190T240 187T342 190M0 203Q50 209 110 202T240 206T342 203M0 220Q70 215 130 221T240 218T342 221' });
	const warm = [
		add(g, 'ellipse', { class: 'iet-warm', cx: NX, cy: 198, rx: 20, ry: 24 }),
		add(g, 'ellipse', { class: 'iet-warm', cx: NX, cy: 140, rx: 22, ry: 24 }),
	];
	const nail = add(g, 'path', { class: 'iet-nail', d: 'M-8 0H8V4H2.6V50L0 58L-2.6 50V4H-8Z' });
	const tool = add(g, 'g');
	add(tool, 'rect', { class: 'iet-handle', x: -24, y: -4.5, width: 92, height: 9, rx: 4 });
	add(tool, 'path', { class: 'iet-head', d: 'M56 -13Q66 -19 76 -13V9H79V19H53V9H56Z' });
	const Lh = 44;
	const arm = nzArm(g as SVGGElement, { Lh, side: 'R', sleeve: 'hm-blue', reach: 190 });
	const HAND: Pt = { x: NX - 66, y: FACE - 19 };
	const roll = ROLL.backViewer;
	const w0 = wristFor('R', HAND, 90 * DEG, roll, Lh, contactLocal('grip', handShape('grip')));
	const grip: Pt = { x: HAND.x - w0.x, y: HAND.y - w0.y };
	const SHOULDER: Pt = { x: w0.x - 76, y: w0.y - 132 };
	const turn = (p: Pt, a: number): Pt => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) });
	const v = arrow(g, { cls: 'is-blue', letter: 'υ', dx: 8, dy: -16 });
	const before = add(g, 'g');
	add(before, 'text', { x: 12, y: 142 }, 'перед ударом');
	const speed = add(before, 'text', { class: 't-strong', x: 12, y: 161 });
	add(speed, 'tspan', { class: 't-i' }, 'υ');
	speed.append(' = 6 м/с');
	const energy = balance(svg, [[['kin', 9, '9']], [['int', 9, '9']]], 'Дж');
	return ({ t, q, hint, done }) => {
		const c = t % 4.4;
		const up = q === 1 ? 0 : ease(part(c, 0.2, 1.3)) * (1 - part(c, 1.5, 1.72) ** 2) * (c < 1.72 ? 1 : 0);
		const swing = -18 * DEG * up;
		const wrist = -42 * DEG * up;
		const arc = turn({ x: w0.x - SHOULDER.x, y: w0.y - SHOULDER.y }, swing);
		const held = turn(grip, swing + wrist);
		const at = { x: SHOULDER.x + arc.x + held.x, y: SHOULDER.y + arc.y + held.y };
		arm({ at, pose: 'grip', dir: 90 * DEG + swing + wrist, roll, bend: -30 * DEG - wrist });
		set(tool, { transform: `translate(${n1(at.x)} ${n1(at.y)}) rotate(${n1((swing + wrist) / DEG)})` });
		const struck = q === 1 || c >= 1.72;
		set(nail, { transform: `translate(${NX} ${struck ? FACE : FACE - 12})` });
		const falling = q === 0 && c > 1.32 && c < 1.72;
		const head = turn({ x: 66, y: 24 }, swing + wrist);
		v.at(at.x + head.x + 6, at.y + head.y, falling ? 8 : 0, falling ? 26 : 0);
		show(before, q === 0 ? 1 : 0);
		for (const e of warm) show(e, q === 1 ? 0.75 * done : 0);
		energy(q === 0 ? hint : 1, q === 0 ? done : 1);
	};
};

const curling: Scene = (svg) => {
	const ICE = 162;
	const [A, B] = [44, 194];
	add(svg, 'rect', { class: 'iet-ice', x: 0, y: ICE - 22, width: 340, height: 60 });
	add(svg, 'rect', { class: 'iet-ice iet-ice--cut', x: 0, y: ICE + 38, width: 340, height: 14 });
	for (const [rx, c] of [[70, 'hsl(208, 80%, 52%)'], [36, 'hsl(350, 75%, 55%)']] as const) add(svg, 'ellipse', { class: 'iet-ring', cx: 172, cy: ICE + 8, rx, ry: rx * 0.36, style: `stroke:${c};opacity:.55` });
	const stone = () => {
		const g = add(svg, 'g');
		add(g, 'path', { class: 'iet-grip', d: 'M-8 -30V-40H16' });
		add(g, 'path', { class: 'iet-stone', d: 'M-22 0Q-33 -3 -33 -14Q-33 -27 -20 -28H20Q33 -27 33 -14Q33 -3 22 0Z' });
		add(g, 'path', { class: 'iet-band', d: 'M-33 -17H33V-10H-33Z' });
		return g;
	};
	const ghosts = [A, B].map((x) => {
		const g = stone();
		set(g, { transform: `translate(${x} ${ICE + 10})` });
		return g;
	});
	const moving = stone();
	const v = [arrow(svg, { cls: 'is-blue' }), arrow(svg, { cls: 'is-blue' })];
	v[0].at(A, 90, 66, 0);
	v[1].at(B, 90, 22, 0);
	add(svg, 'text', { class: 't-strong t-halo', x: A - 14, y: 76 }, '3 м/с');
	add(svg, 'text', { class: 't-strong t-halo', x: B - 14, y: 76 }, '1 м/с');
	const energy = balance(svg, [[['kin', 90, '90']], [['kin', 10, '10'], ['int', 80, '80']]], 'Дж');
	return ({ t, hint, done }) => {
		const u = part(t % 5.2, 0.8, 3.4);
		const way = (3 * u - u * u) / 2; // the speed falls evenly from 3 to 1
		set(moving, { transform: `translate(${n1(A + (B - A) * way)} ${ICE + 10})` });
		ghosts.forEach((g) => show(g, 0.4));
		energy(hint, done);
	};
};

const chute: Scene = (svg) => {
	add(svg, 'rect', { class: 'iet-sky', width: 340, height: 256 });
	const clouds = [[92, 40, 1], [218, 130, 0.8], [96, 210, 0.7], [296, 60, 0.9], [286, 200, 1.1]].map(([x, y, s]) => ({ x, y, s, e: add(svg, 'path', { class: 'iet-cloud', d: 'M-30 8q-10 -1 -8 -9q2 -8 12 -6q4 -11 16 -9q9 1 11 8q12 -4 17 4q8 0 8 6t-9 6z' }) }));
	// the scale of the height: 1 unit per meter
	const y = (h: number) => 268 - 0.8 * h;
	add(svg, 'path', { class: 'tsk-edge', d: `M46 ${y(320)}V${y(130)}` });
	for (let h = 150; h <= 300; h += 10) add(svg, 'path', { class: 'iet-tick', d: `M46 ${n1(y(h))}h${h % 50 ? -5 : -9}` });
	for (const h of [150, 200, 250, 300]) add(svg, 'text', { x: 33, y: y(h) + 4.5, 'text-anchor': 'end' }, String(h));
	add(svg, 'text', { x: 8, y: 256 - 8 }, 'высота, м');
	const mark = add(svg, 'path', { class: 'iet-mark', d: 'M0 0L14 -8V8Z' });
	const man = add(svg, 'g');
	const COLORS = ['hsl(350, 75%, 58%)', 'hsl(44, 92%, 62%)', 'hsl(205, 80%, 58%)', 'hsl(44, 92%, 62%)', 'hsl(350, 75%, 58%)'];
	const xs = [-66, -44, -16, 16, 44, 66];
	xs.slice(1).forEach((x1, i) => {
		const x0 = xs[i];
		add(man, 'path', { class: 'iet-canopy', fill: COLORS[i], d: `M${x0} -34Q${x0 * 0.86} -78 0 -84Q${x1 * 0.86} -78 ${x1} -34Q${(x0 + x1) / 2} -44 ${x0} -34Z` });
	});
	add(man, 'path', { class: 'iet-line', d: xs.map((x) => `M${x} -34L${x < 0 ? -5 : 5} 26`).join('') });
	const body = add(man, 'g');
	const S = 0.42;
	const H = 175;
	const u = S * H;
	const person = figure(body, { s: S, H, age: 'adult', clothes: 'winter', shirt: 'hm-red', gear: 'boot', covering: 'glove', name: 'parachutist' });
	person.pose({
		hip: { x: 0, y: 66 },
		lean: 0.02,
		ankles: [{ x: 3, y: 66 + 0.45 * u }, { x: -3, y: 66 + 0.44 * u }],
		feet: [0.35, 0.35],
		hands: [{ at: { x: 6, y: 27 }, pose: 'fist' }, { at: { x: -2, y: 27 }, pose: 'fist' }],
	});
	const v = arrow(svg, { cls: 'is-blue', letter: 'υ', dx: 8, dy: 2 });
	const energy = balance(svg, [[['pot', 270, '270']], [['pot', 180, '180'], ['int', 90, '90']]], 'кДж');
	return ({ t, dt, q, hint, done }) => {
		const u = part(t % 6.4, 0.8, 5.2);
		const h = 300 - 100 * u;
		set(mark, { transform: `translate(48 ${n1(y(h))})` });
		set(man, { transform: `translate(146 108) rotate(${n1(2.4 * Math.sin(t * 1.3))} 0 -60)` });
		for (const c of clouds) {
			if (u > 0 && u < 1) c.y -= 26 * c.s * dt;
			if (c.y < -24) c.y = 274;
			set(c.e, { transform: `translate(${c.x} ${n1(c.y)}) scale(${c.s})` });
		}
		v.at(184, 150, 0, 40);
		energy(q === 1 ? hint : 0, done);
	};
};

const thrown: Scene = (svg) => {
	const [K, FLOOR, X, R] = [75, 226, 124, 8.5];
	const [FROM, BACK, V0] = [1.2, 2, 5];
	floor(svg, FLOOR);
	ruler(svg, FLOOR, K, 2.5);
	const y = (h: number) => FLOOR - h * K;
	const levels = [FROM, BACK].map((h) => add(svg, 'path', { class: 'tsk-dash', d: `M50 ${y(h)}H${X + 20}` }));
	const ghost = add(svg, 'circle', { class: 'iet-ghost', cx: X, cy: y(BACK) - R, r: R });
	const S = K / 100;
	const TALL = 150;
	const u = S * TALL;
	const boyG = add(svg, 'g');
	const boy = figure(boyG, { s: S, H: TALL, age: 'teen', clothes: 'indoor', shirt: 'hm-blue', hair: 'short', name: 'thrower' });
	const g = add(svg, 'g');
	add(g, 'circle', { class: 'iet-toy', r: R });
	add(g, 'path', { class: 'iet-seam', d: `M${-R} 0Q0 -5 ${R} 0` });
	const v = arrow(svg, { cls: 'is-blue' });
	const speed = add(svg, 'text', { class: 't-strong t-halo', x: X + 16, y: y(FROM) + 26 }, '5 м/с');
	const energy = balance(svg, [[['pot', 4.8, '4,8'], ['kin', 5, '5']], [['pot', 8, '8'], ['int', 1.8, '1,8']]], 'Дж');
	const SLOW = 3;
	const V1 = Math.sqrt(V0 * V0 + 2 * G * FROM);
	const DOWN = ((V1 - V0) / G) * SLOW;
	const UP = Math.sqrt((2 * BACK) / G) * SLOW;
	const PUSH = [0.7, 1.05]; // the hand pushes the ball down from 1,28 м and lets it go at 1,2 м
	const BX = 90;
	return ({ t, q, hint, done }) => {
		const c = t % (PUSH[1] + DOWN + UP + 2);
		const p = part(c, PUSH[0], PUSH[1]) ** 2;
		const f = c - PUSH[1];
		let h = FROM + 0.08 * (1 - p);
		if (f > 0) {
			const s = f / SLOW;
			h = FROM - V0 * s - (G * s * s) / 2;
		}
		if (f > DOWN) {
			const left = Math.max(0, UP - (f - DOWN)) / SLOW;
			h = BACK - (G * left * left) / 2;
		}
		h = Math.max(0, h);
		set(g, { transform: `translate(${X} ${n1(y(h) - R)})` });
		// the hands lie on the ball from above, follow it to the release and stay there a moment, then go down out of its way
		const away = ease(part(f, 0.05, 0.45));
		const top = y(f > 0 ? FROM : h) - 2 * R - 1;
		const ankle = FLOOR - 7 * S * (TALL / 172);
		const target = (dx: number) => ({ x: X - 5 + dx - 15 * away, y: top + 46 * away });
		boy.pose({
			hip: { x: BX, y: FLOOR - 0.5 * u },
			lean: 0.1,
			ankles: [{ x: BX + 5, y: ankle }, { x: BX - 7, y: ankle }],
			feet: [0, 0],
			planted: [true, true],
			head: 0.2,
			hands: [{ at: target(0), pose: 'flat', dir: 0.15 + 1.1 * away, roll: 0 }, { at: target(-2), pose: 'flat', dir: 0.15 + 1.1 * away, roll: 0 }],
		});
		const seen = f > -0.05 && f < DOWN ? 1 : 0;
		v.at(X, y(FROM), 0, seen ? 34 : 0);
		show(speed, seen || q === 1 ? 1 : 0);
		show(levels[1], 1);
		show(ghost, 1);
		energy(q === 1 ? hint : 0, done);
	};
};

/** The scenes in the order of the cases. */
export const scenes: Scene[] = [ball, hammer, curling, chute, thrown];
