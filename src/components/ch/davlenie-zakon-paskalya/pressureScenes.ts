/**
 * The pictures of PressureChangeTask.astro: «было» on the left half, «стало» on the right one. A scene is built into its svg
 * (340 × 256) and returns draw(u, dt, shown): u 0…1 is the change, dt the time step for the molecules, shown 0…1 the turn of the
 * right needle once the question is answered.
 * Scales: the bricks and their footprints 3,6 px per centimeter, the force arrows 40 px for 4,9 Н; the girl, the skis and
 * their footprints 0,8 px per centimeter; a gauge shows 0…3 units over 270°. The gas is ideal: at one temperature p·V is constant,
 * so half the volume gives 2 units; the heated gas is drawn at twice the absolute temperature: speeds √2 times larger, 2 units.
 */
import { ANKLE_CM, figure } from '@components/people/body';
import { el, set } from '../g7/kit';

type Draw = (u: number, dt: number, shown: number) => void;
type Scene = (svg: SVGSVGElement) => Draw;
const HALF = 170;
const f = (v: number) => v.toFixed(1);
const ease = (t: number) => t * t * (3 - 2 * t);

const add = <K extends keyof SVGElementTagNameMap>(to: Element, tag: K, attrs: Record<string, string | number> = {}, text?: string) => {
	const e = el(tag, attrs, text);
	to.append(e);
	return e;
};
/** The two halves with their titles; `p`: the pressures written under them once the question is answered. */
const halves = (svg: SVGSVGElement, p?: [string, string]) => {
	const g = [0, 1].map((i) => add(svg, 'g', { transform: `translate(${i * HALF} 0)` })) as [SVGGElement, SVGGElement];
	const top = add(svg, 'g');
	add(top, 'path', { class: 'pct-mid', d: `M${HALF} 8V248` });
	['было', 'стало'].forEach((t, i) => {
		add(top, 'text', { class: 't-title t-halo', x: i * HALF + 10, y: 21 }, t);
		if (p) add(top, 'text', { class: 'pct-p t-num t-halo', x: (i + 1) * HALF - 10, y: 21, 'text-anchor': 'end', 'data-p': '' }, p[i]);
	});
	return g;
};

// --- the bricks ---------------------------------------------------------------------------------------
const K = 3.6; // px per centimeter
const TABLE = 140;
const SLANT = 10 * K * 0.5 * Math.SQRT1_2; // the depth of 10 см, drawn at half scale along 45°
const ARROW = 40;
const table = (g: SVGGElement) => {
	add(g, 'rect', { class: 'pct-table', x: 0, y: TABLE, width: HALF, height: 50 });
	add(g, 'path', { class: 'pct-edge', d: `M0 ${TABLE}H${HALF}` });
	add(g, 'text', { x: HALF / 2, y: 250, 'text-anchor': 'middle' }, 'площадь опоры');
};
/** A brick 20 × 5 см (front) and 10 см deep, turned clockwise by `a` round its lower right front edge at (x, y). */
const brick = (g: SVGGElement) => {
	const top = add(g, 'path', { class: 'pct-side' });
	const side = add(g, 'path', { class: 'pct-side' });
	const front = add(g, 'path', { class: 'pct-front' });
	return (x: number, y: number, a: number) => {
		const at = (px: number, py: number) => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)];
		const c = [at(-20 * K, 0), at(-20 * K, -5 * K), at(0, -5 * K), at(0, 0)];
		const quad = (p: number[], q: number[]) => `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}l${f(SLANT)} ${f(-SLANT)}L${f(p[0] + SLANT)} ${f(p[1] - SLANT)}Z`;
		set(front, { d: `M${c.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z` });
		// the two faces turned to the viewer: those whose outward normal looks up or right
		const seen = c.map((p, i) => [p, c[(i + 1) % 4]]).filter(([p, q]) => q[1] - p[1] + (q[0] - p[0]) > 0.01);
		set(top, { d: seen[0] ? quad(seen[0][0], seen[0][1]) : '' });
		set(side, { d: seen[1] ? quad(seen[1][0], seen[1][1]) : '' });
	};
};
const force = (g: SVGGElement, x: number) => {
	const a = add(g, 'g', { 'data-help': '' });
	add(a, 'path', { class: 'pct-f', d: `M${x} ${TABLE}v${ARROW - 9}` });
	add(a, 'path', { class: 'pct-fh', d: `M${x} ${TABLE + ARROW}l-5.5 -11h11z` });
	add(a, 'text', { class: 't-i t-red t-halo', x: x + 9, y: TABLE + ARROW - 4 }, 'F');
	return a;
};
const FOOT = 198; // the footprints seen from above
const foot = (g: SVGGElement, x: number, w: number) => add(g, 'rect', { class: 'pct-s', x: f(x), y: FOOT, width: f(w), height: 10 * K });

const tip: Scene = (svg) => {
	const [l, r] = halves(svg, ['245 Па', '980 Па']);
	const x = 100; // the lower right edge, round which the brick turns
	for (const g of [l, r]) table(g);
	brick(l)(x + 14, TABLE, 0);
	force(l, x + 14 - 10 * K);
	foot(l, x + 14 - 20 * K, 20 * K);
	const move = brick(r);
	const arrow = force(r, x + 2.5 * K);
	const s = foot(r, x, 5 * K);
	return (u) => {
		move(x, TABLE, (ease(u) * Math.PI) / 2);
		const w = u < 0.5 ? 20 * K : 5 * K;
		set(s, { x: f(u < 0.5 ? x - w : x), width: f(w), opacity: u === 0 || u === 1 ? 1 : 0.15 });
		set(arrow, { transform: `translate(${f(u < 0.5 ? -12.5 * K : 0)} 0)` });
	};
};
const second: Scene = (svg) => {
	const [l, r] = halves(svg, ['245 Па', '245 Па']);
	for (const g of [l, r]) table(g);
	brick(l)(HALF / 2 + 10 * K - 4, TABLE, 0);
	force(l, HALF / 2 - 4);
	foot(l, HALF / 2 - 10 * K - 4, 20 * K);
	const x = 78; // the joint of the two bricks
	brick(r)(x, TABLE, 0);
	force(r, x - 10 * K);
	foot(r, x - 20 * K, 20 * K);
	const g2 = add(r, 'g');
	const move = brick(g2);
	const late = add(r, 'g');
	force(late, x + 10 * K);
	foot(late, x, 20 * K);
	return (u) => {
		move(x + 20 * K, TABLE - 75 * (1 - ease(u)), 0);
		set(g2, { opacity: f(Math.min(1, u * 5)) });
		set(late, { opacity: u === 1 ? 1 : 0 });
	};
};

// --- the girl on the snow -----------------------------------------------------------------------------
const G = 0.8; // px per centimeter
const SNOW = 178;
const HEIGHT = 150; // см
const DEEP = { boot: 19.1, ski: 2 }; // the footprint in the model of the chapter: 1,3 см per кПа
const skis: Scene = (svg) => {
	const [l, r] = halves(svg, ['14,7 кПа', '1,5 кПа']);
	const X = 80;
	const person = (g: SVGGElement, gear: 'boot' | 'ski') => {
		const parts = add(g, 'g');
		const pose = figure(parts, { s: G, H: HEIGHT, age: 'teen', clothes: 'winter', shirt: 'hm-red', hair: 'pony', gear, name: `girl-${gear}` });
		const u = G * HEIGHT;
		return (deep: number, seen: number) => {
			const y = SNOW + deep * G - ANKLE_CM[gear] * G;
			pose.pose({
				hip: { x: X + 1, y: y - 0.472 * u },
				lean: 0.02,
				ankles: [{ x: X + 5, y }, { x: X - 5, y }],
				feet: [0, 0],
				hands: [{ arm: [1.5, 0.2], pose: 'relaxed' }, { arm: [1.62, 0.2], pose: 'relaxed' }],
			});
			set(parts, { opacity: f(seen) });
		};
	};
	// the snow in front is cut along the footprints: the hole under each sole shows
	const ground = (g: SVGGElement) => {
		add(g, 'rect', { class: 'pct-snow', x: 0, y: SNOW - 24, width: HALF, height: 24 });
		add(g, 'rect', { class: 'pct-cut', x: 0, y: SNOW, width: HALF, height: 256 - SNOW });
		return add(g, 'path', { class: 'pct-hole' });
	};
	const hole = (h: SVGPathElement, from: number, to: number, deep: number) =>
		set(h, { d: deep > 0 ? `M${f(X + from * G - 3)} ${SNOW}L${f(X + from * G)} ${f(SNOW + deep * G)}H${f(X + to * G)}L${f(X + to * G + 3)} ${SNOW}Z` : '' });
	const print = (g: SVGGElement, len: number, wide: number, x: number) => {
		const p = add(g, 'g');
		for (const y of [213, 225]) add(p, 'rect', { class: 'pct-s pct-s--snow', x: f(x), y, width: f(len * G), height: f(wide * G) });
		return p;
	};
	const boots = { from: -14, to: 28 };
	hole(ground(l), boots.from, boots.to, DEEP.boot);
	person(l, 'boot')(DEEP.boot, 1);
	print(l, 28, 5.4, X - 10);
	const h = ground(r);
	const a = person(r, 'boot');
	const b = person(r, 'ski');
	const small = print(r, 28, 5.4, X - 10);
	const large = print(r, 180, 8, X - 84 * G);
	return (u) => {
		const e = ease(u);
		const deep = DEEP.boot + (DEEP.ski - DEEP.boot) * e;
		const on = Math.min(1, Math.max(0, (u - 0.45) * 5));
		a(deep, 1 - on);
		b(deep, on);
		if (on < 1) hole(h, boots.from, boots.to, DEEP.boot);
		else hole(h, -92, 104, DEEP.ski);
		set(small, { opacity: f(1 - on) });
		set(large, { opacity: f(on) });
	};
};

// --- the gas ------------------------------------------------------------------------------------------
const BOX = { l: 24, r: 108, b: 206, top: 74 };
const FULL = BOX.b - BOX.top;
const N = 20;
const R = 3.2;
const SPEED = 62; // px a second, the cold gas
/** One vessel: `volume` in parts of the full one, `heat` 1 or 2 (absolute temperature), `p` the pressure on the gauge. */
const vessel = (g: SVGGElement, kind: 'piston' | 'burner', seed: number) => {
	const gas = add(g, 'rect', { class: 'pct-gas', x: BOX.l, width: BOX.r - BOX.l });
	const hits = add(g, 'g');
	const wall = add(g, 'path', { class: 'pct-wall' });
	const piston = add(g, 'g');
	if (kind === 'piston') {
		set(wall, { d: `M${BOX.l - 2} ${BOX.top - 22}V${BOX.b + 2}H${BOX.r + 2}V${BOX.top - 22}` });
		add(piston, 'rect', { class: 'pct-piston', x: 62, y: -120, width: 8, height: 112 });
		add(piston, 'rect', { class: 'pct-piston', x: BOX.l, y: -10, width: BOX.r - BOX.l, height: 10 });
		add(g, 'rect', { class: 'pct-table', x: 0, y: BOX.b + 4, width: HALF, height: 46 });
		add(g, 'path', { class: 'pct-edge', d: `M0 ${BOX.b + 4}H${HALF}` });
	} else {
		set(wall, { d: `M${BOX.l - 2} ${BOX.top - 2}V${BOX.b + 2}H${BOX.r + 2}V${BOX.top - 2}Z` });
		add(g, 'path', { class: 'pct-leg', d: `M${BOX.l + 4} ${BOX.b + 6}V248M${BOX.r - 4} ${BOX.b + 6}V248` });
		add(g, 'path', { class: 'pct-iron', d: 'M52 248h28v-6h-8v-11h-12v11h-8z' });
	}
	const fire = add(g, 'g');
	if (kind === 'burner') {
		add(fire, 'path', { class: 'pct-fire', d: 'M57 231q-6 -10 9 -22q15 12 9 22z' });
		add(fire, 'path', { class: 'pct-fire pct-fire--in', d: 'M62 231q-3 -5 4 -12q7 7 4 12z' });
	}
	// the gauge on its tube
	add(g, 'path', { class: 'pct-leg', d: `M${BOX.r + 4} 184H140V160` });
	const c = { x: 140, y: 138 };
	add(g, 'circle', { class: 'pct-dial', cx: c.x, cy: c.y, r: 22 });
	const ray = (p: number, r0: number, r1: number) => {
		const a = ((-135 + 90 * p) * Math.PI) / 180;
		return `M${f(c.x + r0 * Math.sin(a))} ${f(c.y - r0 * Math.cos(a))}L${f(c.x + r1 * Math.sin(a))} ${f(c.y - r1 * Math.cos(a))}`;
	};
	add(g, 'path', { class: 'pct-tick', d: [0, 0.5, 1, 1.5, 2, 2.5, 3].map((p) => ray(p, 16, 20)).join('') });
	const needle = add(g, 'path', { class: 'pct-needle' });
	const ask = add(g, 'text', { class: 'pct-q', x: c.x, y: c.y + 8, 'text-anchor': 'middle' }, '?');

	// the molecules: free flight between the walls, from a fixed start
	let s = seed;
	const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
	const mol = Array.from({ length: N }, () => {
		const a = rnd() * 2 * Math.PI;
		return { x: rnd(), y: rnd(), vx: Math.cos(a), vy: Math.sin(a), e: add(g, 'circle', { class: 'pct-mol', r: R }) };
	});
	const flash: { e: SVGPathElement; life: number }[] = [];
	const hit = (d: string) => flash.push({ e: add(hits, 'path', { class: 'pct-hit', d }), life: 1 });
	return (volume: number, heat: number, dt: number, p: number | null) => {
		const h = FULL * volume;
		const top = BOX.b - h;
		set(gas, { y: f(top), height: f(h) });
		gas.classList.toggle('is-hot', heat > 1.5);
		set(piston, { transform: `translate(0 ${f(top)})` });
		set(fire, { opacity: heat > 1.02 ? 1 : 0 });
		const [w, H] = [BOX.r - BOX.l - 2 * R, h - 2 * R];
		const v = SPEED * Math.sqrt(heat) * dt;
		for (const m of mol) {
			m.x += (m.vx * v) / w;
			m.y += (m.vy * v) / H;
			const y = () => top + R + Math.min(1, Math.max(0, m.y)) * H;
			const x = () => BOX.l + R + Math.min(1, Math.max(0, m.x)) * w;
			if (m.x < 0 || m.x > 1) {
				hit(`M${m.x < 0 ? BOX.l : BOX.r} ${f(y() - 4)}v8`);
				m.vx = -m.vx;
				m.x = m.x < 0 ? -m.x : 2 - m.x;
			}
			if (m.y < 0 || m.y > 1) {
				hit(`M${f(x() - 4)} ${f(m.y < 0 ? top : BOX.b)}h8`);
				m.vy = -m.vy;
				m.y = m.y < 0 ? -m.y : 2 - m.y;
			}
			set(m.e, { cx: f(x()), cy: f(y()) });
		}
		for (const k of flash) {
			k.life -= dt / 0.25;
			set(k.e, { opacity: f(Math.max(0, k.life)) });
			if (k.life <= 0) k.e.remove();
		}
		flash.splice(0, flash.length, ...flash.filter((k) => k.life > 0));
		set(needle, { d: p === null ? '' : ray(p, -6, 15) });
		set(ask, { opacity: p === null ? 1 : 0 });
	};
};
/** From (volume, heat) to (volume, heat); the pressure follows from the ideal gas: heat/volume, in units of the full cold vessel. */
const gas = (kind: 'piston' | 'burner', from: [number, number], to: [number, number]): Scene => (svg) => {
	const [l, r] = halves(svg);
	const p = ([v, h]: [number, number]) => h / v;
	const a = vessel(l, kind, 4021);
	const b = vessel(r, kind, 977);
	return (u, dt, shown) => {
		const e = ease(u);
		a(...from, dt, p(from));
		b(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, dt, shown > 0 ? p(from) + (p(to) - p(from)) * ease(shown) : null);
	};
};

/** The scenes in the order of the cases. */
export const scenes: Scene[] = [tip, skis, second, gas('piston', [1, 1], [0.5, 1]), gas('burner', [1, 1], [1, 2]), gas('piston', [0.5, 1], [1, 1])];
