/**
 * The moving pictures of «Появится ли ток?» (InductionTask.astro), played by g7/taskScenes.ts. Magnets N blue, S red; copper coils, the
 * galvanometer and the falling magnet's current from emi.ts; the needle moves only once the question is answered.
 */
import { add, n1, part, show, type Scene } from '../g7/taskScenes';
import { set } from '../g7/kit';
import { arrowHead, coilPaths, galvanometer, needle } from './emi';

const ease = (u: number) => u * u * (3 - 2 * u);
/** There and back: 0 → 1 during the first 45 % of the period, 1 → 0 from 50 to 95 %; `v` its speed, + there, − back. */
const shuttle = (t: number, period: number) => {
	const u = (t / period) % 1;
	const [a, b] = [part(u, 0.05, 0.45), part(u, 0.55, 0.95)];
	const bell = (x: number) => (x > 0 && x < 1 ? 6 * x * (1 - x) : 0);
	return { at: ease(a) - ease(b), v: bell(a) - bell(b) };
};

/** A bar magnet with its middle at the origin; `left` the pole of its left half. `upright`: it is turned by 90° later, its letters stay upright. */
const magnet = (to: Element, left: 'N' | 'S', L = 76, W = 24, upright = false) => {
	const turn = (x: number) => (upright ? { transform: `rotate(-90 ${x} 0)` } : {});
	const g = add(to, 'g');
	const right = left === 'N' ? 'S' : 'N';
	add(g, 'rect', { class: `emi-${left.toLowerCase()}`, x: -L / 2, y: -W / 2, width: L / 2, height: W });
	add(g, 'rect', { class: `emi-${right.toLowerCase()}`, x: 0, y: -W / 2, width: L / 2, height: W });
	add(g, 'text', { class: 'int__pole', x: -L / 4, y: 5.5, 'text-anchor': 'middle', ...turn(-L / 4) }, left);
	add(g, 'text', { class: 'int__pole', x: L / 4, y: 5.5, 'text-anchor': 'middle', ...turn(L / 4) }, right);
	return { g, at: (x: number, y: number) => set(g, { transform: `translate(${n1(x)} ${n1(y)})` }) };
};
/** A gold arrow that says which way a thing is moved. */
const push = (to: Element, L = 34) => {
	const g = add(to, 'g', { class: 'int__push' });
	add(g, 'path', { class: 'int__pushline', d: `M${-L / 2} 0H${L / 2 - 8}` });
	add(g, 'path', { class: 'int__pushhead', d: `M${L / 2} 0l-12 -6v12z` });
	return { g, at: (x: number, y: number, back = false) => set(g, { transform: `translate(${n1(x)} ${n1(y)})${back ? ' rotate(180)' : ''}` }) };
};
/** A coil with its axis along x in two layers, so that a magnet can go between them. */
const coil = (back: Element, front: Element, cx: number, cy: number, L: number, r: number, n: number) => {
	const c = coilPaths(cx, cy, L, r, n);
	for (const d of c.back) add(back, 'path', { class: 'emi-cu is-back', d, 'stroke-width': 3 });
	for (const d of c.front) add(front, 'path', { class: 'emi-cu', d, 'stroke-width': 3 });
	return c;
};

/** Case 1: four experiments in tiles of 164 × 124; a gauge in each says after the answer whether there is a current. */
const four: Scene = (svg) => {
	const tiles = [...svg.querySelectorAll<SVGGElement>('[data-tile]')];
	const place = (i: number) => ({ x: i % 2 ? 174 : 2, y: i < 2 ? 2 : 134 });
	const made = tiles.map((tile, i) => {
		const { x, y } = place(i);
		const g = add(tile, 'g', { transform: `translate(${x} ${y})` });
		add(g, 'rect', { class: 'int__tile', width: 164, height: 124, rx: 8 });
		return g;
	});
	const gauge = (g: Element, x: number, y: number) => {
		const unknown = add(g, 'g');
		add(unknown, 'rect', { class: 'emi-galv__case', x: x - 24, y: y - 21, width: 48, height: 28, rx: 3 });
		add(unknown, 'text', { class: 'int__pole int__q', x, y: y - 1, 'text-anchor': 'middle' }, '?');
		const known = add(g, 'g');
		const m = galvanometer(known, x, y, 18);
		const hand = needle();
		return (u: number, dt: number, done: number) => {
			show(unknown, 1 - done);
			show(known, done);
			m.set(hand.step(done ? u : 0, dt));
		};
	};
	// 1: the coil is drawn off a magnet that stands still, and put on again
	const one = made[0];
	const back1 = add(one, 'g');
	const m1 = magnet(one, 'S', 70, 20);
	m1.at(104, 40);
	const front1 = add(one, 'g');
	const c1 = coil(back1, front1, 0, 40, 44, 21, 5);
	const wire1 = add(one, 'path', { class: 'emi-wire' });
	const go1 = push(one, 28);
	const g1 = gauge(one, 82, 108);
	// 2: a round magnet spins about its own axis in the coil
	const two = made[1];
	const back2 = add(two, 'g');
	const m2 = magnet(two, 'S', 84, 22);
	m2.at(84, 40);
	const stripes = [0, 1, 2, 3].map(() => add(m2.g, 'path', { class: 'int__stripe' }));
	const front2 = add(two, 'g');
	const c2 = coil(back2, front2, 74, 40, 44, 21, 5);
	add(two, 'path', { class: 'emi-wire', d: `M${n1(c2.x0)} ${c2.bottom}V88H67M${n1(c2.x1)} ${c2.bottom}V88` });
	add(two, 'path', { class: 'int__spin', d: 'M136 22a9 18 0 0 1 0 36' });
	add(two, 'path', { class: 'int__pushhead', d: arrowHead(131, 60, -5, 1, 11) });
	const g2 = gauge(two, 82, 108);
	// 3: a frame turns in a uniform field
	const three = made[2];
	add(three, 'rect', { class: 'emi-n', x: 6, y: 10, width: 20, height: 72, rx: 2 });
	add(three, 'rect', { class: 'emi-s', x: 138, y: 10, width: 20, height: 72, rx: 2 });
	add(three, 'text', { class: 'int__pole', x: 16, y: 52, 'text-anchor': 'middle' }, 'N');
	add(three, 'text', { class: 'int__pole', x: 148, y: 52, 'text-anchor': 'middle' }, 'S');
	add(three, 'path', { class: 'emi-line', d: [16, 31, 46, 61, 76].map((v) => `M26 ${v}H138`).join('') });
	add(three, 'path', { class: 'int__linehead', d: [16, 31, 46, 61, 76].map((v) => arrowHead(48, v, 1, 0, 8)).join('') });
	const frame = add(three, 'path', { class: 'int__frame' });
	add(three, 'path', { class: 'emi-wire', d: 'M82 76V88' });
	const g3 = gauge(three, 82, 108);
	// 4: a magnet is brought to a coil whose circuit is open
	const four4 = made[3];
	const back4 = add(four4, 'g');
	const m4 = magnet(four4, 'N', 62, 20);
	const front4 = add(four4, 'g');
	const c4 = coil(back4, front4, 38, 40, 44, 21, 5);
	add(four4, 'path', { class: 'emi-wire', d: `M${n1(c4.x1)} ${c4.bottom}V88H60M${n1(c4.x0)} ${c4.bottom}V72M${n1(c4.x0)} 88H20M${n1(c4.x0 - 11)} 73L${n1(c4.x0)} 88V96H60` });
	const go4 = push(four4, 28);
	const g4 = gauge(four4, 84, 108);
	return (f) => {
		const s = shuttle(f.t, 4);
		const cx = 104 - 68 * s.at;
		for (const l of [back1, front1]) set(l, { transform: `translate(${n1(cx)} 0)` });
		set(wire1, { d: `M${n1(cx + c1.x0)} ${c1.bottom}Q${n1(cx + c1.x0)} 78 66 88M${n1(cx + c1.x1)} ${c1.bottom}Q${n1(cx + c1.x1)} 78 98 88` });
		go1.at(cx, 11, s.v > 0);
		show(go1.g, Math.min(1, Math.abs(s.v) * 2));
		g1(-2.4 * s.v, f.dt, f.done);
		stripes.forEach((e, k) => {
			const a = f.t * 2.4 + (k * Math.PI) / 2;
			const h = -11 * Math.cos(a);
			set(e, { d: `M-41 ${n1(h)}H41` });
			show(e, Math.sin(a) > 0 ? 0.55 : 0);
		});
		g2(0, f.dt, f.done);
		const a = f.t * 1.8;
		const w = 30 * Math.sin(a);
		set(frame, { d: `M${n1(82 - w)} ${n1(20 + 5 * Math.cos(a))}L${n1(82 + w)} ${n1(20 - 5 * Math.cos(a))}V${n1(72 - 5 * Math.cos(a))}L${n1(82 - w)} ${n1(72 + 5 * Math.cos(a))}Z` });
		g3(-3 * Math.sin(a), f.dt, f.done);
		const b = shuttle(f.t + 1, 4);
		m4.at(120 - 44 * b.at, 40);
		go4.at(120 - 44 * b.at, 18, b.v > 0);
		show(go4.g, Math.min(1, Math.abs(b.v) * 2));
		g4(0, f.dt, f.done);
	};
};

/** Case 2: above the known experiment (N in, the needle to the right), below the one to foresee: S out, then the coil put on S. */
const which: Scene = (svg) => {
	const make = (dy: number, left: 'N' | 'S') => {
		const g = add(svg, 'g', { transform: `translate(0 ${dy})` });
		const [back, mid, front] = [add(g, 'g'), add(g, 'g'), add(g, 'g')];
		const c = coil(back, front, 0, 48, 64, 25, 7);
		const wire = add(g, 'path', { class: 'emi-wire' });
		const m = magnet(mid, left);
		const dial = galvanometer(g, 290, 86, 32);
		// a gold trace on the scale keeps where the needle went
		const trace = add(g, 'path', { class: 'int__trace', d: 'M290 75V57' });
		const hand = needle();
		const go = push(g);
		return {
			trace: (div: number, opacity: number) => {
				set(trace, { transform: `rotate(${div * 10} 290 86)` });
				show(trace, opacity);
			},
			draw: (coilX: number, magnetX: number, arrowX: number, v: number, u: number, dt: number) => {
				for (const l of [back, front]) set(l, { transform: `translate(${n1(coilX)} 0)` });
				const end = c.bottom + 26;
				set(wire, { d: `M${n1(coilX + c.x0)} ${c.bottom}V${end + 8}H236V40H${dial.terminals[0].x}V${n1(dial.terminals[0].y)}M${n1(coilX + c.x1)} ${c.bottom}V${end}H244V30H${dial.terminals[1].x}V${n1(dial.terminals[1].y)}` });
				m.at(magnetX, 48);
				go.at(arrowX, 14, v < 0);
				show(go.g, Math.min(1, Math.abs(v) * 2));
				dial.set(hand.step(u, dt));
			},
		};
	};
	const known = make(8, 'N');
	const asked = make(134, 'S');
	return (f) => {
		// the known experiment: in, a rest with the needle at zero, then it starts again (the way back is not shown)
		const u = (f.t % 3.2) / 3.2;
		const a = part(u, 0.1, 0.5);
		const v = a > 0 && a < 1 ? 6 * a * (1 - a) : 0;
		known.draw(56, 176 - 74 * ease(a), 176 - 74 * ease(a), -v, -2.6 * v, f.dt);
		known.trace(-3.6, 1);
		asked.trace(f.q === 0 ? -3.6 : 3.6, f.done);
		if (f.q === 0) asked.draw(56, 102 + 74 * ease(a), 102 + 74 * ease(a), v, f.done ? -2.6 * v : 0, f.dt);
		else asked.draw(50 + 74 * ease(a), 176, 50 + 74 * ease(a), v, f.done ? 2.6 * v : 0, f.dt);
	};
};

/** Case 3: the rocker with two rings from above; a whole ring turns away from a magnet that comes and follows one that goes. */
const rocker: Scene = (svg) => {
	const O = { x: 170, y: 108 };
	const ARM = 92;
	const beam = add(svg, 'g');
	add(beam, 'path', { class: 'int__beam', d: `M${-ARM + 26} 0H${ARM - 26}` });
	add(beam, 'path', { class: 'int__ring', d: `M${-ARM - 26} 0H${-ARM + 26}` });
	add(beam, 'path', { class: 'int__ring', d: `M${ARM - 26} 0H${ARM + 26}` });
	add(svg, 'circle', { class: 'int__pin', cx: O.x, cy: O.y, r: 5 });
	const ghost = add(svg, 'path', { class: 'int__ghost', d: `M${O.x - ARM - 26} ${O.y}H${O.x + ARM + 26}` });
	const bar = add(svg, 'g');
	const m = magnet(bar, 'S', 72, 24, true);
	const go = push(svg);
	return (f) => {
		const out = f.q === 1;
		const x = f.q === 2 ? O.x + ARM : O.x - ARM;
		const u = (f.t % 4.5) / 4.5;
		const a = ease(part(u, 0.08, 0.34));
		const near = out ? 1 - a : a;
		const y = O.y + 38 + 66 * (1 - near); // the middle of the magnet, 36 from its pole
		set(bar, { transform: `translate(${x} ${n1(y)}) rotate(90)` });
		m.at(0, 0);
		set(go.g, { transform: `translate(${x + 30} ${n1(y)}) rotate(${out ? 90 : -90})` });
		show(go.g, u > 0.03 && u < 0.36 ? 1 : 0);
		// the turn is slow at first, then the friction stops it
		const turn = f.done && f.q < 2 ? 16 * ease(part(u, 0.16, 0.6)) * (1 - ease(part(u, 0.9, 1))) : 0;
		set(beam, { transform: `translate(${O.x} ${O.y}) rotate(${n1(out ? -turn : turn)})` });
		show(ghost, turn > 1 ? 1 : 0);
	};
};

/** Case 5: a magnet falls through a coil that stands upright (slowed). The three graphs beside it are drawn in the page. */
const fall: Scene = (svg) => {
	const g = svg.querySelector('[data-fall]')!;
	const [back, mid, front] = [add(g, 'g'), add(g, 'g'), add(g, 'g')];
	// the coil of emi.ts lies along x; turned by 90° it stands
	for (const l of [back, front]) set(l, { transform: 'translate(52 138) rotate(90)' });
	coil(back, front, 0, 0, 58, 26, 7);
	const m = magnet(mid, 'S', 66, 24, true);
	const dot = svg.querySelector('[data-dot-on]')!;
	const path = svg.querySelector<SVGPathElement>('[data-true]')!;
	const box = JSON.parse(path.dataset.box!) as [number, number];
	return (f) => {
		const u = Math.min(1, (f.t % 3.4) / 2.6);
		set(mid, { transform: `translate(52 ${n1(30 + 216 * u * u)}) rotate(90)` });
		m.at(0, 0);
		show(mid, 1 - part(u, 0.97, 1));
		// after the answer a point runs along the right graph with the magnet
		show(dot, f.done);
		const x = box[0] + box[1] * u;
		let [lo, hi] = [0, path.getTotalLength()];
		for (let k = 0; k < 16 && f.done; k++) {
			const c = (lo + hi) / 2;
			if (path.getPointAtLength(c).x < x) lo = c;
			else hi = c;
		}
		const p = path.getPointAtLength(lo);
		set(dot, { cx: n1(p.x), cy: n1(p.y) });
	};
};

const still: Scene = () => () => {};
export const scenes: Scene[] = [four, which, rocker, still, fall];
