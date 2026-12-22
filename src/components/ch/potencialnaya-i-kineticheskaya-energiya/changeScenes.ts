/**
 * The pictures of EnergyChangeTask.astro (340 × 256). The motions are computed; the bars, shown after the answer, are parts of the
 * whole energy and follow the motion. Colors as in BounceLab: blue potential, red kinetic, green elastic deformation, violet internal.
 *   skier      a boy of 150 см (people kit) goes down a hill 2 м high without friction, υ² = 2g(h₀ − h), up to 6,3 м/с; on loose snow he
 *              stops within 3,6 м (5,5 м/с²). 36 units per meter, twice slower than real.
 *   trampoline a girl of 150 см falls from 1,4 м above the net and presses it down by 0,6 м; the net is a spring: ω² = 2g · 2,0 / 0,6² =
 *              109 1/с². 48 units per meter, three times slower than real.
 *   toy        a clockwork car with a cut-out: a spiral spring of constant length unwinds from 6 turns to 3,4 and drives the car with a steady
 *              force. The elastic energy goes down as the way grows, the kinetic one up.
 *   coaster    a car without a motor from 30 м down a track without friction: 10 м at Б, 20 м at В, 0 м at Г; real time, 4,5 units per
 *              meter. With 150 кДж at А the car weighs 510 кг, at В it has 100 кДж of potential energy and 50 кДж of kinetic.
 *   meteor     a stone of 1 г at 20 км/с: mυ²/2 = 200 кДж; at 100 км above the ground gmh = 1 кДж.
 */
import { figure } from '@components/people/body';
import { ease, set } from '../g7/kit';
import { add, arrow, n1, part, quantity, show, type Scene } from '../g7/taskScenes';

const G = 9.8;

/** Energy bars with their names, one under another: draw(parts of the whole, opacity). */
const bars = (svg: SVGSVGElement, x: number, y: number, w: number, list: [string, 'pot' | 'kin' | 'def' | 'int'][]) => {
	const root = add(svg, 'g');
	const fill = list.map(([name, kind], i) => {
		add(root, 'text', { class: 't-halo', x, y: y + i * 33 }, name);
		add(root, 'rect', { class: 'ept-bar', x, y: y + 5 + i * 33, width: w, height: 9, rx: 4.5 });
		return add(root, 'rect', { class: `ept-bar is-${kind}`, x, y: y + 5 + i * 33, height: 9, rx: 4.5 });
	});
	return (v: number[], seen: number) => {
		show(root, seen);
		fill.forEach((e, i) => set(e, { width: n1(Math.max(0, Math.min(1, v[i])) * w) }));
	};
};

const skier: Scene = (svg) => {
	const K = 36;
	const [TOP, X1, X2, DROP] = [120, 30, 172, 72];
	const END = 300;
	const ground = (x: number) => TOP + DROP * ease((x - X1) / (X2 - X1));
	const angle = (x: number) => Math.atan(ground(x + 0.5) - ground(x - 0.5));
	let d = `M0 ${TOP}`;
	for (let x = 0; x <= X2 + 4; x += 4) d += `L${x} ${n1(ground(x))}`;
	add(svg, 'path', { class: 'ept-snow', d: `${d}H340V256H0Z` });
	add(svg, 'path', { class: 'ept-loose', d: `M${X2 + 6} ${TOP + DROP + 1}q8 -9 18 -5q9 -8 20 -2q12 -7 22 0q10 -7 22 -1q12 -6 20 1q12 -6 22 0q12 -7 24 0q9 -5 16 0V${TOP + DROP + 14}H${X2 + 6}Z` });
	add(svg, 'text', { x: 258, y: TOP + DROP + 32, 'text-anchor': 'middle' }, 'рыхлый снег');
	// the run: x and the speed against time
	const H = 1 / 240;
	const run: { x: number; v: number }[] = [];
	let x = X1 + 10;
	let bottom = 0;
	while (x < END) {
		const h0 = ground(X1 + 4);
		const v2 = x < X2 ? (2 * G * (ground(x) - h0)) / K : 2 * G * ((TOP + DROP - h0) / K) * (1 - (x - X2) / (END - X2));
		const v = Math.sqrt(Math.max(v2, 0));
		run.push({ x, v });
		if (x < X2) bottom = run.length;
		x += Math.max(v, 0.03) * K * Math.cos(angle(x)) * H;
		if (run.length > 4000) break;
	}
	const vMax = run[bottom].v;
	const rider = add(svg, 'g');
	const S = K / 100;
	const TALL = 150;
	const u = S * TALL;
	const boy = figure(rider, { s: S, H: TALL, age: 'teen', clothes: 'winter', shirt: 'hm-red', hair: 'short', gear: 'ski', name: 'skier' });
	const ank = -10.5 * S;
	boy.pose({
		hip: { x: -5, y: -0.4 * u },
		lean: 0.55,
		head: -0.25,
		ankles: [{ x: 2, y: ank }, { x: -3, y: ank }],
		feet: [0, 0],
		hands: [{ arm: [1.1, 0.7], pose: 'fist' }, { arm: [1.25, 0.6], pose: 'fist' }],
	});
	const v = arrow(svg, { cls: 'is-gray', letter: 'υ', dx: 5, dy: 0 });
	const level = add(svg, 'path', { class: 'tsk-dash', d: `M0 ${TOP + DROP}H${X2 + 4}M20 ${TOP}V${TOP + DROP}` });
	const energy = bars(svg, 206, 26, 122, [['потенциальная', 'pot'], ['кинетическая', 'kin'], ['внутренняя', 'int']]);
	return ({ t, q, hint, done }) => {
		const [from, to] = q === 0 ? [0, bottom] : [bottom, run.length - 1];
		const time = (to - from) * H * 2;
		const c = t % (0.7 + time + 1.3);
		const i = Math.round(from + (to - from) * part(c, 0.7, 0.7 + time));
		const now = run[i];
		const a = angle(now.x);
		const y = ground(now.x) + (now.x > X2 ? 3 : 0);
		set(rider, { transform: `translate(${n1(now.x)} ${n1(y)}) rotate(${n1((a * 180) / Math.PI)})` });
		const l = now.v * 7;
		// the arrow of the velocity goes from in front of the boy
		v.at(now.x + 18 * Math.cos(a) + 22 * Math.sin(a), y - 22 * Math.cos(a) + 18 * Math.sin(a), l * Math.cos(a), l * Math.sin(a));
		show(level, q === 0 ? hint : 0);
		const kin = (now.v / vMax) ** 2;
		energy(q === 0 ? [1 - kin, kin, 0] : [0, kin, 1 - kin], done);
	};
};

const trampoline: Scene = (svg) => {
	const K = 48;
	const X = 104;
	const NET = 186;
	const FLOOR = 236;
	const [HIGH, DEEP] = [1.4, 0.6]; // м above the net and below it
	const W2 = (2 * G * (HIGH + DEEP)) / DEEP ** 2;
	add(svg, 'rect', { class: 'tsk-ground', x: 0, y: FLOOR, width: 340, height: 20 });
	const low = add(svg, 'path', { class: 'tsk-dash', d: `M8 ${NET + DEEP * K}H200` });
	const S = K / 100;
	const TALL = 150;
	const u = S * TALL;
	const girlG = add(svg, 'g');
	const girl = figure(girlG, { s: S, H: TALL, age: 'teen', clothes: 'indoor', shirt: 'hm-red', hair: 'pony', shorts: true, name: 'jumper' });
	const net = add(svg, 'path', { class: 'ept-net' });
	add(svg, 'path', { class: 'ept-frame', d: `M${X - 88} ${NET}H${X - 78}M${X + 78} ${NET}H${X + 88}M${X - 86} ${NET}L${X - 92} ${FLOOR}M${X + 86} ${NET}L${X + 92} ${FLOOR}` });
	// from the highest point down to the lowest one: height above the net (м) against real time
	const H = 1 / 600;
	const fall: { h: number; v: number }[] = [];
	for (let h = HIGH, v = 0; v >= 0; ) {
		fall.push({ h, v });
		v += (G - (h < 0 ? -h * W2 : 0)) * H;
		h -= v * H;
	}
	const energy = bars(svg, 212, 30, 118, [['потенциальная', 'pot'], ['кинетическая', 'kin'], ['энергия сетки', 'def']]);
	const SLOW = 3;
	const time = fall.length * H * SLOW;
	return ({ t, q, hint, done }) => {
		// question 1: down to the lowest point; question 2: a rest there, then up
		const c = t % (time + (q === 0 ? 1.5 : 2.4));
		const s = q === 0 ? part(c, 0.4, 0.4 + time) : 1 - part(c, 1.6, 1.6 + time);
		const now = fall[Math.min(fall.length - 1, Math.round(s * (fall.length - 1)))];
		const sag = Math.max(0, -now.h) * K;
		const feet = NET - now.h * K - 1;
		const e = `${n1(NET + sag)}`;
		set(net, { d: `M${X - 78} ${NET}Q${n1(X - 34)} ${n1(NET + sag * 0.55)} ${X - 13} ${e}H${X + 13}Q${n1(X + 34)} ${n1(NET + sag * 0.55)} ${X + 78} ${NET}` });
		const soft = Math.max(0, -now.h) / DEEP; // the knees give a little on the net
		const ankle = feet - 7 * S * (TALL / 172);
		girl.pose({
			hip: { x: X - 1, y: feet - (0.505 - 0.035 * soft) * u },
			lean: 0.05 * soft,
			ankles: [{ x: X + 1, y: ankle }, { x: X - 4, y: ankle }],
			feet: [0, 0],
			hands: [{ arm: [-1.2 + 0.9 * soft, 0.25], pose: 'open' }, { arm: [-1.75 - 0.9 * soft, 0.1], pose: 'open' }],
		});
		const whole = G * (HIGH + DEEP);
		energy([(G * (now.h + DEEP)) / whole, now.v ** 2 / 2 / whole, now.h < 0 ? (W2 * now.h ** 2) / 2 / whole : 0], done);
		show(low, hint);
	};
};

const toy: Scene = (svg) => {
	const ROAD = 206;
	add(svg, 'rect', { class: 'tsk-ground', x: 0, y: ROAD, width: 340, height: 50 });
	add(svg, 'path', { class: 'tsk-edge', d: `M0 ${ROAD}H340` });
	const car = add(svg, 'g');
	const key = add(car, 'g');
	add(key, 'path', { class: 'ept-key', d: 'M0 0h-13M-13 0c-4 -13 -17 -11 -17 -1s13 14 17 1z' });
	add(car, 'path', { class: 'ept-car', d: 'M0 -20V-46Q0 -58 14 -60Q24 -94 50 -94H72Q86 -94 96 -66L116 -58Q126 -54 126 -42V-20Z' });
	add(car, 'path', { class: 'ept-window', d: 'M78 -84H72V-64H88Q82 -84 78 -84Z' });
	const [CX, CY, RO] = [38, -50, 28];
	add(car, 'circle', { class: 'ept-hole', cx: CX, cy: CY, r: RO + 3 });
	const spring = add(car, 'path', { class: 'ept-spring' });
	add(car, 'circle', { class: 'ept-axle', cx: CX, cy: CY, r: 5 });
	const wheels = [24, 102].map((x) => {
		add(car, 'circle', { class: 'ept-tire', cx: x, cy: -17, r: 17 });
		const e = add(car, 'path', { class: 'ept-spokes' });
		return { x, e };
	});
	const name = add(svg, 'g');
	const pointer = add(name, 'path', { class: 'tsk-lens__line' });
	const word = add(name, 'text', { class: 't-halo', 'text-anchor': 'middle' }, 'закрученная пружина');
	const energy = bars(svg, 196, 26, 134, [['энергия пружины', 'def'], ['кинетическая', 'kin']]);
	const v = arrow(svg, { cls: 'is-gray', letter: 'υ', dx: 5, dy: 5 });
	const R0 = 7;
	const LENGTH = Math.PI * 6 * (R0 + 19); // the spring wound: 6 turns out to 19 units
	return ({ t, done }) => {
		const [WAIT, GO] = [1.1, 2.6];
		const c = t % (WAIT + GO + 1.6);
		const s = part(c, WAIT, WAIT + GO);
		const way = 176 * s * s; // a steady force: the way grows as the time squared
		const fade = part(c, WAIT + GO + 1.2, WAIT + GO + 1.6);
		const x = 34 + way;
		set(car, { transform: `translate(${n1(x)} ${ROAD})`, opacity: n1(1 - fade) });
		const used = s * s; // the part of the spring's energy already given to the car
		const rOut = 19 + 8 * used;
		const turns = LENGTH / (Math.PI * (R0 + rOut));
		const out = 0.6;
		let d = '';
		for (let i = 0; i <= 130; i++) {
			const k = i / 130;
			const a = out + 2 * Math.PI * turns * k;
			const r = rOut + (R0 - rOut) * k;
			d += `${i ? 'L' : 'M'}${n1(CX + r * Math.cos(a))} ${n1(CY + r * Math.sin(a))}`;
		}
		set(spring, { d });
		// the key turns back: seen from the side it only narrows
		set(key, { transform: `translate(1 -40) scale(1 ${n1(Math.max(0.15, Math.abs(Math.cos(2 * Math.PI * (6 - turns)))))})` });
		const turn = way / 17;
		for (const w of wheels) {
			let p = '';
			for (let i = 0; i < 3; i++) p += `M${n1(w.x + 12 * Math.cos(turn + (i * Math.PI) / 3))} ${n1(-17 + 12 * Math.sin(turn + (i * Math.PI) / 3))}L${n1(w.x - 12 * Math.cos(turn + (i * Math.PI) / 3))} ${n1(-17 - 12 * Math.sin(turn + (i * Math.PI) / 3))}`;
			set(w.e, { d: p });
		}
		set(pointer, { d: `M${n1(x + CX)} ${ROAD + CY - 12}V${ROAD - 112}` });
		set(word, { x: n1(Math.max(82, x + CX)), y: ROAD - 118 });
		word.textContent = used < 0.05 ? 'закрученная пружина' : 'пружина';
		show(name, (1 - fade) * (1 - done * part(x, 60, 100)));
		v.at(x + 128, ROAD - 40, s > 0.05 && fade === 0 ? 46 * s : 0, 0);
		if (x + 128 + 46 * s > 334) show(v.root, 0);
		energy([1 - used, used], done);
	};
};

const coaster: Scene = (svg) => {
	const K = 4.5;
	const ZERO = 226;
	const y = (h: number) => ZERO - h * K;
	const pts: [number, number][] = [[26, 30], [48, 30], [112, 10], [178, 20], [256, 0], [340, 18]];
	const height = (x: number) => {
		const i = Math.max(1, pts.findIndex((p) => x <= p[0]));
		const [[xa, ha], [xb, hb]] = [pts[i - 1], pts[i]];
		return ha + ((hb - ha) * (1 - Math.cos((Math.PI * (x - xa)) / (xb - xa)))) / 2;
	};
	for (const h of [0, 10, 20, 30]) {
		add(svg, 'path', { class: h ? 'ept-grid' : 'tsk-edge', d: `M34 ${y(h)}H340` });
		add(svg, 'text', { class: 't-num', x: 24, y: y(h) + 5, 'text-anchor': 'end' }, String(h));
	}
	quantity(svg, 4, y(30) - 14, 'h', 'м');
	for (let x = 48; x <= 330; x += 22) if (height(x) > 1.5) add(svg, 'path', { class: 'ept-post', d: `M${x} ${n1(y(height(x)))}V${ZERO}` });
	let d = '';
	for (let x = 34; x <= 340; x += 3) d += `${d ? 'L' : 'M'}${x} ${n1(y(height(x)))}`;
	add(svg, 'path', { class: 'ept-rail', d });
	const marks = ([['А', 48], ['Б', 112], ['В', 178], ['Г', 256]] as [string, number][]).map(([name, x]) => {
		const h = height(x);
		const e = add(svg, 'g');
		add(e, 'circle', { class: 'ept-point', cx: x, cy: n1(y(h)), r: 4.5 });
		add(e, 'text', { class: 't-strong t-halo', x: x + { А: 26, Б: -16, В: -22, Г: 0 }[name]!, y: n1(y(h) + { А: -6, Б: 15, В: -7, Г: 21 }[name]!), 'text-anchor': 'middle' }, name);
		return { x, h };
	});
	const heights = add(svg, 'path', { class: 'tsk-dash', d: marks.filter((m) => m.h > 0).map((m) => `M${m.x} ${n1(y(m.h))}V${ZERO}`).join('') });
	const read = add(svg, 'path', { class: 'tsk-dash', d: `M34 ${y(30)}H48M34 ${y(20)}H178` });
	const car = add(svg, 'g');
	add(car, 'path', { class: 'ept-wagon', d: 'M-13 -5V-13Q-13 -15 -11 -15H9L14 -6V-5Z' });
	add(car, 'path', { class: 'ept-head', d: 'M-8 -15a3.4 3.4 0 1 1 6.8 0zM2 -15a3.4 3.4 0 1 1 6.8 0z' });
	add(car, 'circle', { class: 'ept-tire', cx: -8, cy: -4, r: 3.6 });
	add(car, 'circle', { class: 'ept-tire', cx: 9, cy: -4, r: 3.6 });
	// the run: a table of x against time, υ² = 2g(30 − h)
	const H = 1 / 240;
	const run: number[] = [];
	for (let x = 50; x < 356; ) {
		run.push(x);
		const [a, b] = [Math.min(x, 339.5), Math.min(x, 339.5) + 0.5];
		const slope = (height(b) - height(a)) * K * 2;
		x += (Math.max(Math.sqrt(2 * G * (30 - height(Math.min(x, 340)))), 0.5) * K * H) / Math.hypot(1, slope);
	}
	const energy = bars(svg, 214, 24, 118, [['потенциальная', 'pot'], ['кинетическая', 'kin']]);
	return ({ t, q, hint, done }) => {
		const time = run.length * H;
		const c = t % (time + 2);
		// it is let go from А; the answer about В shows it there
		const x = q === 1 && done ? 178 : c < 1.2 ? 48 : run[Math.min(run.length - 1, Math.floor((c - 1.2) / H))];
		const xx = Math.min(x, 339.5);
		const slope = -(height(Math.min(340, xx + 0.5)) - height(xx - 0.5)) * K;
		set(car, { transform: `translate(${n1(x)} ${n1(y(height(xx)))}) rotate(${n1((Math.atan(slope) * 180) / Math.PI)})` });
		const h = height(xx);
		energy([h / 30, 1 - h / 30], done);
		show(heights, q === 0 ? hint : 0);
		show(read, q === 1 ? hint : 0);
	};
};

const meteor: Scene = (svg) => {
	add(svg, 'rect', { class: 'ept-sky', x: 0, y: 0, width: 340, height: 256 });
	let s = 5;
	const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
	for (let i = 0; i < 70; i++) add(svg, 'circle', { class: 'ept-star', cx: n1(rnd() * 340), cy: n1(rnd() * 215), r: n1(0.5 + rnd()) });
	const id = 'ept-tail';
	const grad = add(add(svg, 'defs'), 'linearGradient', { id, gradientUnits: 'userSpaceOnUse' });
	add(grad, 'stop', { offset: 0, 'stop-color': 'hsl(45, 100%, 88%)', 'stop-opacity': 0 });
	add(grad, 'stop', { offset: 1, 'stop-color': 'hsl(45, 100%, 88%)' });
	const tail = add(svg, 'path', { class: 'ept-tail', stroke: `url(#${id})` });
	const glow = add(svg, 'circle', { class: 'ept-glow', r: 9 });
	const stone = add(svg, 'circle', { class: 'ept-stone', r: 3.4 });
	// a dark forest and the ground
	let d = 'M0 256V226';
	for (let x = 0; x <= 340; x += 17) {
		const h = 16 + rnd() * 20;
		d += `L${x} 230l5 ${n1(-h * 0.4)}h-2l5 ${n1(-h * 0.35)}h-2l4 ${n1(-h * 0.35)}l4 ${n1(h * 0.35)}h-2l5 ${n1(h * 0.35)}h-2l5 ${n1(h * 0.4)}`;
	}
	add(svg, 'path', { class: 'ept-forest', d: `${d}V256Z` });
	const data = add(svg, 'g');
	const rows: [string, number, string, string][] = [['кинетическая', 150, '200 кДж', 'kin'], ['потенциальная', 0.75, '1 кДж', 'pot']];
	add(data, 'rect', { class: 'ept-panel', x: 8, y: 10, width: 222, height: 100, rx: 8 });
	add(data, 'text', { class: 'ept-lit', x: 18, y: 28 }, 'камешек массой 1 г:');
	rows.forEach(([name, w, value, kind], i) => {
		add(data, 'text', { class: 'ept-lit', x: 18, y: 50 + i * 34 }, name);
		add(data, 'text', { class: 'ept-lit t-num', x: 220, y: 50 + i * 34, 'text-anchor': 'end' }, value);
		add(data, 'rect', { class: `ept-bar is-${kind}`, x: 18, y: 56 + i * 34, width: w * 1.34, height: 8 });
	});
	const [A, B] = [{ x: 318, y: 24 }, { x: 130, y: 186 }];
	return ({ t, hint }) => {
		const c = t % 2.7;
		const u = part(c, 0.3, 1.5);
		const p = { x: A.x + (B.x - A.x) * u, y: A.y + (B.y - A.y) * u };
		const from = Math.max(0, u - 0.55);
		const q = { x: A.x + (B.x - A.x) * from, y: A.y + (B.y - A.y) * from };
		const bright = Math.sin(Math.PI * Math.min(1, u)) ** 0.6; // it flares up, then burns out
		const fade = 1 - part(c, 1.3, 2.3);
		set(grad, { x1: n1(q.x), y1: n1(q.y), x2: n1(p.x), y2: n1(p.y) });
		set(tail, { d: u > 0 ? `M${n1(q.x)} ${n1(q.y)}L${n1(p.x)} ${n1(p.y)}` : '' });
		show(tail, u > 0 ? Math.min(1, fade) : 0);
		set(stone, { cx: n1(p.x), cy: n1(p.y) });
		set(glow, { cx: n1(p.x), cy: n1(p.y) });
		show(stone, u > 0 && u < 1 ? 1 : 0);
		show(glow, u > 0 && u < 1 ? 0.6 * bright : 0);
		show(data, hint);
	};
};

/** The scenes in the order of the cases. */
export const scenes: Scene[] = [toy, skier, trampoline, coaster, meteor];
