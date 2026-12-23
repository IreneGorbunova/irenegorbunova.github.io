/**
 * The pictures of GasPressureTask.astro: a snapshot of the molecules, which start to move once the question is answered, with a gold flash at every
 * blow on a wall. «Было» on the left half, «стало» on the right one, both to one scale (35 px = 1 л of the marks), or one cylinder with a piston
 * between two gases. The molecules do not collide with each other; their speeds keep the true ratio: √(T/m₀).
 */
import { ease, rng, set } from '../g7/kit';
import { add, n1, part, play, show, type Scene } from '../g7/taskScenes';

const HALF = 170;
const SPEED = 60; // px a second
interface Room {
	x: number;
	y: number;
	w: number;
	h: number;
}
interface Gas {
	count: number;
	room: Room;
	seed: number;
	r?: number;
	speed?: number; // in the speeds of the first gas
	cls?: string;
}
/** The molecules of a gas in a rectangular room; step(dt, room) moves them, squeezed into the room when it changes. */
const gas = (g: Element, o: Gas) => {
	const next = rng(o.seed);
	const r = o.r ?? 3.6;
	const hits = add(g, 'g');
	const list: { x: number; y: number; vx: number; vy: number; e: SVGCircleElement }[] = [];
	while (list.length < o.count) {
		const [x, y] = [o.room.x + r + 3 + next() * (o.room.w - 2 * r - 6), o.room.y + r + 3 + next() * (o.room.h - 2 * r - 6)];
		if (list.some((m) => Math.hypot(m.x - x, m.y - y) < 14)) continue;
		const a = 0.35 + next() * 0.87 + Math.floor(next() * 4) * (Math.PI / 2);
		const v = SPEED * (o.speed ?? 1) * (0.75 + 0.5 * next());
		list.push({ x, y, vx: v * Math.cos(a), vy: v * Math.sin(a), e: add(g, 'circle', { class: `gpt-mol ${o.cls ?? ''}`, r }) });
	}
	const flashes: { e: SVGPathElement; t: number }[] = [];
	const hit = (d: string) => flashes.push({ e: add(hits, 'path', { class: 'gpt-hit', d }), t: 0 });
	return (dt: number, room = o.room) => {
		for (const m of list) {
			m.x += m.vx * dt;
			m.y += m.vy * dt;
			const [x0, x1, y0, y1] = [room.x + r, room.x + room.w - r, room.y + r, room.y + room.h - r];
			if (m.x < x0 || m.x > x1) {
				if (dt && m.vx < 0 === m.x < x0) hit(`M${n1(m.x < x0 ? room.x : room.x + room.w)} ${n1(m.y - 6)}v12`);
				m.vx = Math.abs(m.vx) * (m.x < x0 ? 1 : -1);
				m.x = Math.min(x1, Math.max(x0, m.x));
			}
			if (m.y < y0 || m.y > y1) {
				if (dt && m.vy < 0 === m.y < y0) hit(`M${n1(m.x - 6)} ${n1(m.y < y0 ? room.y : room.y + room.h)}h12`);
				m.vy = Math.abs(m.vy) * (m.y < y0 ? 1 : -1);
				m.y = Math.min(y1, Math.max(y0, m.y));
			}
			set(m.e, { cx: n1(m.x), cy: n1(m.y) });
		}
		for (let i = flashes.length - 1; i >= 0; i--) {
			const h = flashes[i];
			h.t += dt;
			show(h.e, 1 - h.t / 0.3);
			if (h.t > 0.3) flashes.splice(i, 1)[0].e.remove();
		}
	};
};

const BOX = { x: 40, w: 90, bottom: 196, liter: 35 };
interface Side {
	count: number;
	liters: number;
	top: 'lid' | 'piston' | 'valve';
	r?: number;
	speed?: number;
	cls?: string;
	name?: string;
	t?: number; // °C on the thermometer
}
/** One vessel of «было – стало» in its half of the picture. */
const vessel = (svg: Element, side: Side, i: number, seed: number) => {
	const g = add(svg, 'g', { transform: `translate(${i * HALF} 0)` });
	const { x, w, bottom, liter } = BOX;
	const y = bottom - side.liters * liter;
	const full = bottom - 4 * liter;
	add(g, 'text', { class: 't-strong', x: 10, y: 22 }, i ? 'стало' : 'было');
	add(g, 'rect', { class: 'gpt-room', x, y, width: w, height: bottom - y });
	const rim = side.top === 'piston' ? full - 6 : y;
	add(g, 'path', { class: 'gpt-wall', d: `M${x - 2} ${rim}V${bottom + 2}H${x + w + 2}V${rim}` });
	if (side.top === 'piston') {
		add(g, 'path', { class: 'gpt-rod', d: `M${x + w / 2} ${y - 6}V${full - 14}` });
		add(g, 'rect', { class: 'gpt-piston', x, y: y - 9, width: w, height: 9 });
		for (let v = 1; v <= 4; v++) {
			const at = bottom - v * liter;
			add(g, 'path', { class: 'gpt-mark', d: `M${x - 4} ${at}h-7` });
			add(g, 'text', { class: 't-num', x: x - 14, y: at + 5, 'text-anchor': 'end' }, v === 4 ? '4 л' : String(v));
		}
	} else add(g, 'path', { class: 'gpt-wall', d: `M${x - 2} ${y}H${x + w + 2}` });
	if (side.top === 'valve') {
		add(g, 'path', { class: 'gpt-pipe', d: `M${x + w + 3} ${full + 20}h20` });
		add(g, 'path', { class: 'gpt-valve', d: `M${x + w + 13} ${full + 20}m-6 -7l12 14v-14l-12 14zM${x + w + 13} ${full + 18}v-12m-6 0h12` });
	}
	if (side.name) add(g, 'text', { x: x + w / 2, y: 216, 'text-anchor': 'middle' }, side.name);
	if (side.t !== undefined) {
		const [tx, top] = [x + w + 18, 74];
		add(g, 'path', { class: 'gpt-glass', d: `M${tx} ${top}V182` });
		add(g, 'path', { class: 'gpt-warm', d: `M${tx} ${182 - (side.t / 400) * 100}V186` });
		add(g, 'circle', { class: 'gpt-bulb', cx: tx, cy: 188, r: 7 });
		add(g, 'text', { class: 't-num t-strong', x: x + w + 10, y: 216, 'text-anchor': 'middle' }, `${side.t} °C`);
	}
	return gas(g, { count: side.count, room: { x, y, w, h: bottom - y }, seed, r: side.r, speed: side.speed, cls: side.cls });
};
/** `from`: the question after which the molecules move. */
const pair =
	(sides: [Side, Side], seeds: [number, number], from = 0): Scene =>
	(svg) => {
		add(svg, 'path', { class: 'gpt-mid', d: `M${HALF} 10V212` });
		const gases = sides.map((s, i) => vessel(svg, s, i, seeds[i]));
		return (f) => gases.forEach((g) => g(f.q > from || (f.q === from && f.done > 0) ? f.dt : 0));
	};

/** The cylinder with a piston: 6 л of 46 px; held at 3 л, it stops where the concentrations are equal. */
const split: Scene = (svg) => {
	const [X, Y, L, H] = [32, 78, 46, 92];
	add(svg, 'rect', { class: 'gpt-room', x: X, y: Y, width: 6 * L, height: H });
	const g = add(svg, 'g');
	const left = gas(g, { count: 12, room: { x: X, y: Y, w: 3 * L - 5, h: H }, seed: 5 });
	const right = gas(g, { count: 6, room: { x: X + 3 * L + 5, y: Y, w: 3 * L - 5, h: H }, seed: 23 });
	add(svg, 'path', { class: 'gpt-wall', d: `M${X - 2} ${Y - 2}H${X + 6 * L + 2}V${Y + H + 2}H${X - 2}Z` });
	for (let i = 0; i <= 6; i++) add(svg, 'path', { class: 'gpt-mark', d: `M${X + i * L} ${Y + H + 5}v8` });
	const piston = add(svg, 'g');
	add(piston, 'rect', { class: 'gpt-piston', x: -5, y: Y, width: 10, height: H });
	const pin = add(svg, 'path', { class: 'gpt-pin', d: `M${X + 3 * L - 14} ${Y - 14}h28M${X + 3 * L} ${Y - 14}V${Y + 6}` });
	let t = 0;
	return (f) => {
		const free = f.q > 0 || f.done > 0;
		t = free ? t + f.dt : 0;
		// the second question shows one moment of the way, a third of it: where the piston stops is asked
		const goal = f.q === 0 ? 0.35 : f.done > 0 ? 1 : 0.35;
		const from = f.q === 0 ? 0 : 0.35;
		const u = from + (goal - from) * ease(part(f.q === 0 ? t : f.done > 0 ? f.t : 0, 0, 1.4));
		const at = X + (3 + (free ? u : 0)) * L;
		set(piston, { transform: `translate(${n1(at)} 0)` });
		show(pin, free ? 0 : 1);
		const dt = free && !(f.q > 0 && !f.done) ? f.dt : 0;
		left(dt, { x: X, y: Y, w: at - 5 - X, h: H });
		right(dt, { x: at + 5, y: Y, w: X + 6 * L - at - 5, h: H });
	};
};

const cold = { liters: 4, top: 'lid' } as const;
play('[data-gpt]', [
	pair([{ count: 12, liters: 4, top: 'valve' }, { count: 4, liters: 4, top: 'valve' }], [3, 8]),
	pair([{ count: 8, liters: 2, top: 'piston' }, { count: 12, liters: 3, top: 'piston' }], [4, 9]),
	pair([{ ...cold, count: 9, r: 3, name: 'гелий' }, { ...cold, count: 9, r: 4.6, speed: Math.sqrt(4 / 40), cls: 'is-heavy', name: 'аргон' }], [6, 12], 1),
	pair([{ ...cold, count: 9, t: 27 }, { ...cold, count: 9, t: 327, speed: Math.SQRT2 }], [7, 15]),
	split,
]);
