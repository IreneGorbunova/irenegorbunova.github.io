/**
 * The pictures of WorkSignTask.astro (340 × 256). Red: the force whose work is asked for, blue: the velocity, gray: another force.
 *   chute     a parachutist sinks evenly, 5 м/с, so gravity and the drag of the air are equal; he stays in the picture while the clouds
 *             go up. The man (people kit) is drawn 1,5 times larger than the parachute.
 *   bag       a girl (150 см, people kit) carries a bag along a level corridor at 1,2 м/с; 0,72 units per см.
 *   puck      a puck has left the stick at 3 м/с and slides 4,5 м to rest, friction gives it 1 м/с² (coefficient 0,1), so 3 с.
 *             40 units per meter, the puck drawn 2,5 times as large; the player (people kit, 160 см) glides no farther.
 *   lift      the cabin goes down evenly, its floor from 15 м to 3 м: s = 12 м, the cable pulls with 8 кН, A = −8 · 12 = −96 кДж.
 *   satellite a circular orbit, seen from above the plane; the Earth and the orbit in one scale: radius of the orbit 2 radii of the
 *             Earth, so 6400 км above the ground (one turn takes about 4 ч); the satellite is drawn much larger.
 */
import { figure } from '@components/people/body';
import { walk } from '@components/people/motion';
import { set } from '../g7/kit';
import { add, arrow, n1, part, quantity, show, type Scene } from '../g7/taskScenes';

const DOWN = Math.PI / 2;

const chute: Scene = (svg) => {
	const X = 170;
	const clouds = [
		[40, 60, 1], [286, 130, 0.8], [66, 200, 0.7], [270, 250, 1.1],
	].map(([x, y, k]) => ({ x, y, e: add(svg, 'path', { class: 'rst-cloud', d: `M${-34 * k} 0a${12 * k} ${12 * k} 0 0 1 ${8 * k} ${-18 * k}a${18 * k} ${18 * k} 0 0 1 ${34 * k} ${-4 * k}a${13 * k} ${13 * k} 0 0 1 ${20 * k} ${22 * k}z` }) }));
	const sway = add(svg, 'g');
	const [cy, w] = [100, 66]; // the lower edge of the canopy and its half width
	const cells = 6;
	const canopy = add(sway, 'g');
	for (let i = 0; i < cells; i++) {
		const x0 = X - w + (2 * w * i) / cells;
		const x1 = X - w + (2 * w * (i + 1)) / cells;
		add(canopy, 'path', { class: `rst-canopy${i % 2 ? ' is-2' : ''}`, d: `M${n1(x0)} ${cy}Q${n1((x0 + X * 0.35) / 1.35)} ${cy - 58} ${X} ${cy - 62}Q${n1((x1 + X * 0.35) / 1.35)} ${cy - 58} ${n1(x1)} ${cy}Q${n1((x0 + x1) / 2)} ${cy - 9} ${n1(x0)} ${cy}Z` });
	}
	const HANDS = [X + 7, X - 7];
	const HY = 176;
	add(sway, 'path', { class: 'rst-line', d: [...Array(cells + 1).keys()].map((i) => `M${n1(X - w + (2 * w * i) / cells)} ${cy}L${i < cells / 2 ? HANDS[1] : HANDS[0]} ${HY}`).join('') });
	const man = figure(add(sway, 'g'), { s: 0.27, H: 176, clothes: 'winter', shirt: 'hm-gold', hair: 'short', covering: 'glove', name: 'parachutist' });
	const u = 0.27 * 176;
	const hip = { x: X, y: HY + 0.4 * u };
	man.pose({
		hip,
		lean: 0,
		ankles: [{ x: X + 3, y: hip.y + 0.45 * u }, { x: X - 2, y: hip.y + 0.46 * u }],
		feet: [0.5, 0.5],
		hands: [{ at: { x: HANDS[0], y: HY }, pose: 'grip', dir: -DOWN }, { at: { x: HANDS[1], y: HY }, pose: 'grip', dir: -DOWN }],
	});
	const B = { x: X, y: 128 };
	const gravity = arrow(svg, { cls: '', letter: 'F', sub: 'тяж', dx: 10, dy: 0 });
	const drag = arrow(svg, { cls: '', letter: 'F', sub: 'сопр', dx: 10, dy: 8 });
	const v = arrow(svg, { cls: 'is-blue', letter: 'υ', dx: 9, dy: 0 });
	return ({ t, q }) => {
		for (const c of clouds) set(c.e, { transform: `translate(${c.x} ${n1(((((c.y - t * 26) % 300) + 300) % 300) - 10)})` });
		const a = 1.6 * Math.sin(t * 1.1);
		set(sway, { transform: `rotate(${n1(a)} ${X} 60)` });
		const x = X - ((B.y + 40 - 60) * a * Math.PI) / 180;
		gravity.at(x, hip.y - 8, 0, 48);
		drag.at(X, cy - 40, 0, -48);
		gravity.root.classList.toggle('is-gray', q !== 0);
		drag.root.classList.toggle('is-gray', q !== 1);
		v.at(262, 96, 0, 46);
	};
};

const bag: Scene = (svg) => {
	const S = 0.72;
	const H = 150;
	const u = S * H;
	const F = 214;
	add(svg, 'rect', { class: 'rst-wall', x: 0, y: 0, width: 340, height: F });
	for (const x of [28, 134, 240]) {
		add(svg, 'rect', { class: 'rst-door', x, y: F - 144, width: 62, height: 144 });
		add(svg, 'circle', { class: 'rst-knob', cx: x + 54, cy: F - 70, r: 2.6 });
	}
	add(svg, 'rect', { class: 'tsk-ground', x: 0, y: F, width: 340, height: 42 });
	add(svg, 'path', { class: 'tsk-edge', d: `M0 ${F}H340` });
	const all = add(svg, 'g');
	const girl = figure(add(all, 'g'), { s: S, H, age: 'teen', clothes: 'indoor', shirt: 'hm-gold', hair: 'pony', name: 'girl-bag' });
	const load = add(all, 'g');
	add(load, 'path', { class: 'rst-strap', d: 'M-9 14Q-8 0 0 0Q8 0 9 14' });
	add(load, 'path', { class: 'rst-bag', d: 'M-16 13H16L19 31H-19Z' });
	add(load, 'path', { class: 'rst-stitch', d: 'M-16.8 18H16.8' });
	const force = arrow(svg, { cls: '', letter: 'F', dx: 9, dy: 8 });
	const v = arrow(svg, { cls: 'is-blue', letter: 'υ', dx: 6, dy: 5 });
	const right = add(svg, 'path', { class: 'rst-corner' });
	const V = 1.2 * 100 * S;
	const STEP = 0.34 * u;
	const ANK = 7 * S * (H / 172);
	return ({ t, hint }) => {
		const run = 340 + 60;
		const d = (t * V) % run;
		const x = -30 + d;
		const seen = x > -20 && x < 360; // beyond the picture she goes back to the start
		const w = walk(d, STEP, -30 + STEP * 0.5, 0.05 * u);
		const hip = { x, y: F - 0.474 * u + w.bob };
		const grip = { x: x + 5, y: F - 0.43 * u + w.bob };
		girl.pose({
			hip,
			lean: 0.03,
			ankles: [{ x: w.feet[0].x, y: F - ANK - w.feet[0].up }, { x: w.feet[1].x, y: F - ANK - w.feet[1].up }],
			feet: [w.feet[0].toe, w.feet[1].toe],
			planted: [seen && w.feet[0].planted, seen && w.feet[1].planted],
			hands: [{ at: grip, pose: 'grip', d: 2.5, dir: DOWN, contact: 'bag' }, { arm: [DOWN + 0.4 * w.arm, 0.2], pose: 'relaxed' }],
		});
		set(load, { transform: `translate(${n1(grip.x)} ${n1(grip.y)})` });
		// both arrows go from the handle, where the hand acts on the bag
		force.at(grip.x, grip.y, 0, -52);
		v.at(grip.x, grip.y, 52, 0);
		set(right, { d: `M${n1(grip.x)} ${n1(grip.y - 13)}h13v13` });
		show(right, hint);
	};
};

const puck: Scene = (svg) => {
	const ICE = 190;
	const K = 40; // units per meter
	const X0 = 118;
	add(svg, 'rect', { class: 'rst-ice', x: 0, y: ICE, width: 340, height: 256 - ICE });
	add(svg, 'path', { class: 'rst-boards', d: `M0 84H340V${ICE}H0Z` });
	add(svg, 'path', { class: 'rst-rail', d: 'M0 84H340' });
	add(svg, 'path', { class: 'tsk-edge', d: `M0 ${ICE}H340` });
	const S = 0.72;
	const H = 160;
	const u = S * H;
	const stick = add(svg, 'g');
	const manG = add(svg, 'g');
	const man = figure(manG, { s: S, H, age: 'teen', clothes: 'winter', shirt: 'hm-red', hair: 'short', gear: 'skate', covering: 'glove', name: 'hockey' });
	const hip = { x: 42, y: ICE - 0.47 * u };
	const [upper, lower] = [{ x: 62, y: 118 }, { x: 74, y: 137 }];
	const heel = { x: X0 - 13, y: ICE - 4 };
	const dir = Math.atan2(heel.y - upper.y, heel.x - upper.x);
	add(stick, 'path', { class: 'rst-stick', d: `M${n1(upper.x - 7 * Math.cos(dir))} ${n1(upper.y - 7 * Math.sin(dir))}L${heel.x} ${heel.y}` });
	add(stick, 'path', { class: 'rst-blade', d: `M${heel.x - 2} ${heel.y - 2}L${X0 - 3} ${ICE - 5}` });
	const ankle = ICE - 15.5 * S;
	man.pose({
		hip,
		lean: 0.42,
		head: -0.2,
		ankles: [{ x: 58, y: ankle }, { x: 24, y: ankle }],
		feet: [0, 0],
		planted: [true, true],
		hands: [
			{ at: lower, pose: 'grip', d: 3, contact: 'stick' },
			{ at: upper, pose: 'grip', d: 3, contact: 'stick' },
		],
	});
	const disk = add(svg, 'g');
	add(disk, 'path', { class: 'rst-puck', d: 'M-7 -5.5V-1a7 2 0 0 0 14 0V-5.5z' });
	add(disk, 'ellipse', { class: 'rst-puck is-top', cx: 0, cy: -5.5, rx: 7, ry: 2 });
	const v = arrow(svg, { cls: 'is-blue', letter: 'υ', dx: 3, dy: -8 });
	const fr = arrow(svg, { cls: '', letter: 'F', sub: 'тр', dx: -20, dy: 22 });
	const gap = add(svg, 'g');
	const line = add(gap, 'path', { class: 'tsk-dash' });
	return ({ t, q, hint }) => {
		const T = 3;
		const c = t % (T + 1.6);
		const s = Math.min(c, T);
		const x = X0 + 5 + K * (3 * s - 0.5 * s * s);
		const fade = part(c, T + 1.2, T + 1.6);
		set(disk, { transform: `translate(${n1(x)} ${ICE})`, opacity: n1(1 - fade) });
		const speed = 3 - s;
		v.at(x + 9, ICE - 9, speed > 0.15 ? speed * 15 : 0, 0);
		fr.at(x - 8, ICE - 1, c < T && q === 0 ? -30 : 0, 0);
		// for the second question: how far the puck is from the stick already
		set(line, { d: `M${X0} ${ICE + 22}H${n1(x)}M${X0} ${ICE + 14}v14M${n1(x)} ${ICE + 14}v14` });
		show(gap, q === 1 ? hint * (1 - fade) : 0);
	};
};

const lift: Scene = (svg) => {
	const K = 10; // units per meter
	const G = 236;
	const y = (h: number) => G - h * K;
	const [L, R] = [146, 224];
	add(svg, 'rect', { class: 'tsk-ground', x: 0, y: G, width: 340, height: 20 });
	add(svg, 'rect', { class: 'rst-shaft', x: L - 8, y: 10, width: R - L + 16, height: G - 10 });
	add(svg, 'path', { class: 'tsk-edge', d: `M${L - 8} ${G}V10H${R + 8}V${G}` });
	// the drum of the winch
	add(svg, 'circle', { class: 'rst-drum', cx: 185, cy: 14, r: 7 });
	const cable = add(svg, 'path', { class: 'rst-cable' });
	const cabin = add(svg, 'g');
	add(cabin, 'rect', { class: 'rst-cabin', x: L, y: -28, width: R - L, height: 28, rx: 2 });
	add(cabin, 'path', { class: 'rst-doors', d: `M${(L + R) / 2} -26V-2M${L + 14} -26V-2M${R - 14} -26V-2` });
	// the ruler: the height of the cabin's floor
	for (let h = 0; h <= 15; h++) add(svg, 'path', { class: 'tsk-edge', d: `M92 ${y(h)}h${h % 3 ? 5 : 11}` });
	add(svg, 'path', { class: 'tsk-edge', d: `M92 ${y(15)}V${y(0)}` });
	for (let h = 0; h <= 15; h += 3) add(svg, 'text', { class: 't-num', x: 84, y: y(h) + 5, 'text-anchor': 'end' }, String(h));
	quantity(svg, 44, y(15) + 5, 'h', 'м', 'middle');
	const marks = [15, 3].map((h) => add(svg, 'path', { class: 'tsk-dash', d: `M106 ${y(h)}H${R + 8}` }));
	const way = arrow(svg, { cls: 'is-gray', letter: 's' , mid: true, dx: 7 });
	const force = arrow(svg, { cls: '', letter: 'F', dx: 54, dy: 14 });
	add(svg, 'text', { class: 't-num t-red', x: 236, y: 0, 'data-f': '' }, '= 8 кН');
	const label = svg.querySelector('[data-f]')!;
	const v = arrow(svg, { cls: 'is-blue', letter: 'υ', dx: 9, dy: 0 });
	return ({ t, hint, done }) => {
		const c = t % 8;
		const h = 15 - 12 * (done ? 1 : part(c, 0.8, 6.4));
		const top = y(h) - 28;
		set(cabin, { transform: `translate(0 ${n1(y(h))})` });
		set(cable, { d: `M185 14V${n1(top)}` });
		force.at(185, top, 0, -40);
		set(label, { x: 255, y: n1(top - 26) });
		v.at(R + 22, y(h) - 26, 0, h > 3.01 && c > 0.8 ? 30 : 0);
		for (const m of marks) show(m, hint);
		way.at(114, y(15), 0, y(3) - y(15));
		show(way.root, done);
	};
};

const satellite: Scene = (svg) => {
	const [X, Y] = [170, 128];
	const RE = 48;
	const RO = 96;
	add(svg, 'rect', { class: 'rst-space', x: 0, y: 0, width: 340, height: 256 });
	let s = 17;
	const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
	for (let i = 0; i < 46; i++) add(svg, 'circle', { class: 'rst-star', cx: n1(rnd() * 340), cy: n1(rnd() * 256), r: n1(0.5 + rnd() * 0.9) });
	add(svg, 'circle', { class: 'rst-orbit', cx: X, cy: Y, r: RO });
	add(svg, 'circle', { class: 'rst-sea', cx: X, cy: Y, r: RE });
	add(svg, 'path', { class: 'rst-land', d: `M${X - 34} ${Y - 26}q10 -14 26 -12q6 10 -4 18q2 12 -10 16q-14 -2 -12 -22zM${X + 6} ${Y - 6}q14 -10 28 0q6 14 -6 24q-4 14 -14 10q0 -16 -8 -20zM${X - 22} ${Y + 20}q12 -4 16 6q-2 12 -10 12q-10 -6 -6 -18z` });
	add(svg, 'text', { class: 'rst-name', x: X, y: Y + 5, 'text-anchor': 'middle' }, 'Земля');
	const corner = add(svg, 'path', { class: 'rst-corner' });
	const F = arrow(svg, { cls: '', letter: 'F', sub: 'тяж', anchor: 'middle' });
	const v = arrow(svg, { cls: 'is-blue', letter: 'υ', anchor: 'middle' });
	const sat = add(svg, 'g');
	add(sat, 'path', { class: 'rst-panel', d: 'M-22 -4.5h14v9h-14zM8 -4.5h14v9H8zM-15 -4.5v9M15 -4.5v9' });
	add(sat, 'rect', { class: 'rst-body', x: -7, y: -6, width: 14, height: 12, rx: 2 });
	return ({ t, hint }) => {
		const a = -0.9 - t * 0.42; // against the clock
		const [ux, uy] = [Math.cos(a), Math.sin(a)]; // from the Earth to the satellite
		const [x, y] = [X + RO * ux, Y + RO * uy];
		const [vx, vy] = [uy, -ux];
		F.at(x, y, -ux * 40, -uy * 40);
		v.at(x, y, vx * 50, vy * 50);
		// the letters: beside the arrows, away from the orbit and the satellite
		const put = (r: SVGGElement, px: number, py: number) => set(r.querySelector('text')!, { x: n1(px), y: n1(py + 5) });
		put(F.root, x - ux * 27 - vx * 24, y - uy * 27 - vy * 20);
		put(v.root, x + vx * 50 + ux * 15, y + vy * 50 + uy * 15);
		set(sat, { transform: `translate(${n1(x)} ${n1(y)}) rotate(${n1((a * 180) / Math.PI + 90)})` });
		const k = 13;
		set(corner, { d: `M${n1(x - ux * k)} ${n1(y - uy * k)}L${n1(x - ux * k + vx * k)} ${n1(y - uy * k + vy * k)}L${n1(x + vx * k)} ${n1(y + vy * k)}` });
		show(corner, hint);
	};
};

/** The scenes in the order of the cases. */
export const scenes: Scene[] = [chute, bag, puck, lift, satellite];
