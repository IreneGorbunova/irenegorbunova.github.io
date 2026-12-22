/**
 * The pictures of ChargeSignTask.astro (340 × 256). Colors of the chapter: positive red, negative blue, neutral gray; the rods show their signs.
 * The balls take their colors and signs after the answer. Only electrons move: from a rod to a ball that touches it, along the metal,
 * between two metal balls. The motions are schematic, the angles of the threads are equal in a pair (equal balls, equal forces).
 */
import { ease, set } from '../g7/kit';
import { add, lens, n1, part, show, type Frame, type Scene } from '../g7/taskScenes';

type Sign = 1 | -1;
const cls = (s: Sign) => (s > 0 ? 'is-p' : 'is-n');
/** «+» or «−» drawn with lines, readable at any size. */
const sign = (g: Element, s: Sign, x: number, y: number, a: number) => add(g, 'path', { class: 'cst-sign', d: `M${x - a} ${y}h${2 * a}${s > 0 ? `M${x} ${y - a}v${2 * a}` : ''}` });
/** A small charge: a colored disc with its sign. */
const charge = (g: Element, s: Sign, x = 0, y = 0, r = 5) => {
	const e = add(g, 'g', { transform: `translate(${x} ${y})` });
	add(e, 'circle', { class: cls(s), r });
	add(e, 'path', { class: 'cst-sign', 'stroke-width': 1.6, style: 'stroke-width:1.6', d: `M${-r * 0.55} 0h${r * 1.1}${s > 0 ? `M0 ${-r * 0.55}v${r * 1.1}` : ''}` });
	return e;
};
/** A ball at (0, 0): gray, its color and sign shown by `tint(0…1)`. */
const ball = (g: Element, r: number, s: Sign | 0, no?: string) => {
	const root = add(g, 'g');
	add(root, 'circle', { class: 'cst-ball', r });
	const cover = add(root, 'g');
	if (s) {
		add(cover, 'circle', { class: `cst-tint ${cls(s)}`, r });
		if (!no) sign(cover, s, 0, 0, r * 0.5);
	}
	if (no) add(root, 'text', { class: 'cst-no', y: 5, 'text-anchor': 'middle' }, no);
	show(cover, 0);
	return { root, tint: (v: number) => show(cover, v) };
};
/** A ball on a thread from (x, y): `swing` puts it at an angle (degrees, positive to the right). */
const pendulum = (g: Element, x: number, y: number, l: number, r: number, s: Sign | 0, no?: string) => {
	const thread = add(g, 'path', { class: 'cst-thread' });
	const b = ball(g, r, s, no);
	return {
		tint: b.tint,
		root: b.root,
		swing: (deg: number) => {
			const a = (deg * Math.PI) / 180;
			const p = { x: x + l * Math.sin(a), y: y + l * Math.cos(a) };
			set(thread, { d: `M${x} ${y}L${n1(p.x)} ${n1(p.y)}` });
			set(b.root, { transform: `translate(${n1(p.x)} ${n1(p.y)})` });
			return p;
		},
	};
};
/** A charged rod with its rounded tip at (0, 0), lying to the right (`dir` 1) or to the left of it. */
const rod = (g: Element, s: Sign, dir: 1 | -1, length: number, w = 18) => {
	const root = add(g, 'g');
	add(root, 'rect', { class: s > 0 ? 'cst-glass' : 'cst-ebonite', x: dir > 0 ? 0 : -length, y: -w / 2, width: length, height: w, rx: w / 2 });
	for (let i = 0; i < Math.floor((length - 6) / 19); i++) charge(root, s, dir * (11 + i * 19), 0, 5.2);
	return root;
};
const beam = (g: Element, x: number, y: number, w: number) => add(g, 'rect', { class: 'cst-bar', x, y: y - 8, width: w, height: 8, rx: 2 });
/** The time of an experiment: it repeats every `period` s; once answered, it runs again from the start and stays at `hold`. */
const clock = (period: number, hold: number) => {
	let c = 0;
	let was = 0;
	return (f: Frame) => {
		if (!f.done) c = f.t % period;
		else c = was ? Math.min(hold, c + f.dt) : 0;
		was = f.done;
		return c;
	};
};
const back = (svg: SVGSVGElement) => svg.querySelector('[data-back]')!;

const pairs: Scene = (svg) => {
	const g = back(svg);
	const SIGNS: Sign[] = [-1, -1, 1, 1];
	const L = 92;
	// [the left ball, the center of the picture, half the way between the hooks, the angle outward]
	const PAIRS: [number, number, number, number][] = [[0, 57, 12, 14], [1, 170, 28, -7], [2, 283, 12, 14]];
	const list = PAIRS.map(([i, x, half, deg]) => {
		beam(g, x - 44, 18, 88);
		return { deg, l: pendulum(g, x - half, 18, L, 13, SIGNS[i], String(i + 1)), r: pendulum(g, x + half, 18, L, 13, SIGNS[i + 1], String(i + 2)) };
	});
	add(g, 'path', { class: 'cst-split', d: 'M113 10V136M227 10V136M10 152H330' });
	const row = SIGNS.map((s, i) => {
		const b = ball(g, 17, s, String(i + 1));
		set(b.root, { transform: `translate(${50 + 80 * i} 196)` });
		const mark = charge(g, s, 50 + 80 * i + 17, 180, 8);
		return { b, mark };
	});
	return ({ t, done }) => {
		list.forEach((p, i) => {
			const a = p.deg + 0.8 * Math.sin(t * 1.7 + i * 2);
			p.l.swing(-a);
			p.r.swing(a);
			p.l.tint(i === 0 ? 1 : done);
			p.r.tint(done);
		});
		row.forEach((r, i) => {
			r.b.tint(i === 0 ? 1 : done);
			show(r.mark, i === 0 ? 1 : done);
		});
	};
};

const attracted: Scene = (svg) => {
	beam(svg, 120, 20, 90);
	const b = pendulum(svg, 165, 20, 118, 14, 0);
	const stick = rod(svg, 1, 1, 170);
	const glasses = ([[-1, 74, 'заряжен «−»'], [0, 184, 'не заряжен']] as const).map(([s, y, name]) => {
		const l = lens(svg, 52, y, 34);
		add(l.in, 'circle', { class: 'cst-ball', cx: 52, cy: y, r: 24 });
		if (s) for (const [dx, dy] of [[-10, -9], [10, -9], [0, 0], [-10, 10], [10, 10]]) charge(l.in, -1, 52 + dx, y + dy, 5);
		else for (const dy of [-10, 2, 14]) {
			charge(l.in, 1, 52 - 13, y + dy - 2, 5);
			charge(l.in, -1, 52 + 13, y + dy - 2, 5);
		}
		add(l.root, 'text', { x: 52, y: y + 51, 'text-anchor': 'middle' }, name);
		return l.root;
	});
	const time = clock(5.6, 3);
	return (f) => {
		const { t, done } = f;
		const c = time(f);
		const near = ease(part(c, 0.3, 1.5)) * (1 - ease(part(c, 4.7, 5.5)));
		const a = 15 * near ** 3 + 0.7 * Math.sin(t * 2.4) * near;
		b.swing(a);
		set(stick, { transform: `translate(${n1(228 + 90 * (1 - near))} 136)` });
		for (const g of glasses) show(g, done);
	};
};

const touched: Scene = (svg) => {
	const [X, Y, L, R] = [150, 20, 126, 14];
	beam(svg, X - 45, Y, 90);
	const b = pendulum(svg, X, Y, L, R, -1);
	const stick = rod(svg, -1, 1, 160);
	const electrons = [0, 1, 2].map(() => charge(svg, -1, 0, 0, 5));
	const TOUCH = 13; // degrees: the ball at the tip of the rod
	const tip = X + L * Math.sin((TOUCH * Math.PI) / 180) + R;
	const y = Y + L * Math.cos((TOUCH * Math.PI) / 180);
	const time = clock(6.6, 6);
	return (f) => {
		const { done } = f;
		const c = time(f);
		const near = ease(part(c, 0.3, 1.3));
		const pull = part(c, 1.3, 1.75) ** 2;
		const off = part(c, 2.35, 2.75);
		const push = off < 1 ? Math.sin((off * Math.PI) / 2) : 1 + 0.12 * Math.exp(-(c - 2.75) * 1.6) * Math.sin((c - 2.75) * 7);
		const leave = part(c, 6.2, 6.6);
		const p = b.swing(3 * near + (TOUCH - 3) * pull - (TOUCH + 17) * push * (c > 2.35 ? 1 : 0));
		set(stick, { transform: `translate(${n1(tip + 80 * (1 - near))} ${n1(y)})` });
		b.tint(c > 2.35 ? done * (1 - leave) : 0);
		electrons.forEach((e, i) => {
			const s = ease(part(c, 1.8 + i * 0.1, 2.3 + i * 0.02));
			set(e, { transform: `translate(${n1(tip + 10 + i * 6 + (p.x - tip - 10 - i * 6) * s)} ${n1(y + (i - 1) * 6)})` });
			show(e, s > 0 && c < 2.36 ? done : 0);
		});
	};
};

const conduct: Scene = (svg) => {
	const g = back(svg);
	add(g, 'path', { class: 'cst-split', d: 'M10 126H330' });
	const [LEFT, RIGHT, R] = [104, 224, 11];
	const make = (y: number, metal: boolean, no: string) => {
		for (const x of [LEFT + 13, RIGHT - 13]) add(g, 'path', { class: 'cst-stand', d: `M${x - 3} ${y}h6V${y + 32}h7v6h-20v-6h7z` });
		add(g, 'rect', { class: 'cst-rod', x: LEFT, y: y - 6, width: RIGHT - LEFT, height: 12, rx: 6 });
		add(g, 'text', { class: 'cst-no', x: LEFT + 22, y: y - 14, 'text-anchor': 'middle' }, no);
		beam(g, RIGHT - 8, y - 60, 60);
		const b = pendulum(g, RIGHT + R, y - 60, 60, R, metal ? -1 : 0);
		const stick = rod(g, -1, -1, 110, 16);
		const flow = metal ? Array.from({ length: 6 }, (_, i) => ({ i, e: charge(g, -1, 0, 0, 4.4) })) : [];
		const name = add(g, 'text', { class: 't-halo', x: 164, y: y + 24, 'text-anchor': 'middle' }, metal ? 'металл' : 'диэлектрик');
		return { y, b, stick, flow, name, metal };
	};
	const list = [make(78, false, '1'), make(196, true, '2')];
	const time = clock(6, 5.5);
	return (f) => {
		const { q, done } = f;
		const c = time(f);
		const near = ease(part(c, 0.3, 1.2));
		const go = part(c, 1.9, 2.3) * (1 - part(c, 5.6, 6));
		for (const m of list) {
			set(m.stick, { transform: `translate(${n1(LEFT + 1 - 60 * (1 - near))} ${m.y})` });
			const wave = go < 1 ? Math.sin((go * Math.PI) / 2) : 1 + 0.12 * Math.exp(-(c - 2.3) * 1.6) * Math.sin((c - 2.3) * 7);
			m.b.swing(m.metal ? 26 * wave : 0);
			m.b.tint(q === 1 ? done * (go > 0 ? 1 : 0) : 0);
			for (const f of m.flow) {
				const s = ease(part(c, 1.2 + f.i * 0.04, 1.5 + f.i * 0.08));
				set(f.e, { transform: `translate(${n1(LEFT + 4 + (12 + f.i * 19) * s)} ${m.y})` });
				show(f.e, s > 0 ? done * (1 - part(c, 5.6, 6)) : 0);
			}
			show(m.name, q === 1 ? 1 : done);
		}
	};
};

const parted: Scene = (svg) => {
	const [Y, R, A, B] = [120, 27, 158, 212];
	add(svg, 'rect', { class: 'tsk-ground', x: 0, y: 232, width: 340, height: 24 });
	add(svg, 'path', { class: 'tsk-edge', d: 'M0 232H340' });
	const make = (s: Sign, away: 1 | -1) => {
		const g = add(svg, 'g');
		add(g, 'path', { class: 'cst-stand', d: `M-4 ${Y + R - 2}h8V224h16v8h-40v-8h16z` });
		const b = ball(add(g, 'g', { transform: `translate(0 ${Y})` }), R, 0);
		const mark = add(g, 'g');
		add(mark, 'circle', { class: `cst-tint ${cls(s)}`, cy: Y, r: R });
		sign(mark, s, 0, Y, 13);
		return { g, b, mark, away };
	};
	const left = make(-1, -1);
	const right = make(1, 1);
	const stick = rod(svg, 1, -1, 130);
	// the free electrons: three on each ball, then all six on the near one
	const HOME = [[-12, -10], [10, -4], [-6, 12]];
	const CROWD = [[-17, -11], [-20, 1], [-15, 13], [-7, -17], [-8, 4], [-3, 18]];
	const electrons = CROWD.map((_, i) => charge(svg, -1, 0, 0, 5));
	const words = add(svg, 'text', { class: 't-halo', x: 185, y: 78, 'text-anchor': 'middle' }, 'свободные электроны');
	const time = clock(8, 7.5);
	return (f) => {
		const { q, hint, done } = f;
		const c = time(f);
		const near = ease(part(c, 0.4, 1.4)) * (1 - ease(part(c, 4.4, 5.2)));
		const pull = ease(part(c, 1.4, 2.1));
		const gap = ease(part(c, 2.7, 3.7));
		const again = part(c, 7.6, 8);
		const [xa, xb] = [A, B + 62 * gap];
		set(left.g, { transform: `translate(${n1(xa)} 0)` });
		set(right.g, { transform: `translate(${n1(xb)} 0)` });
		set(stick, { transform: `translate(${n1(A - R - 12 - 110 * (1 - near))} ${Y})` });
		const known = q === 1 ? 1 : done;
		const settled = c > 5.2 ? 1 - again : 0;
		show(left.mark, known * settled);
		show(right.mark, q === 1 ? done * settled : 0);
		// after the first wrong answer the electrons show where they were; where they go is seen after the right one
		electrons.forEach((e, i) => {
			const home = { x: (i < 3 ? A : B) + HOME[i % 3][0], y: Y + HOME[i % 3][1] };
			const to = { x: A + CROWD[i][0], y: Y + CROWD[i][1] };
			const s = pull * known;
			set(e, { transform: `translate(${n1(home.x + (to.x - home.x) * s)} ${n1(home.y + (to.y - home.y) * s)})` });
			const early = 1 - part(c, 1.3, 1.4);
			show(e, (known ? 1 - settled : hint * early) * (1 - again) * (known || hint));
		});
		show(words, (known || hint) * (1 - part(c, 1.3, 1.6)));
	};
};

/** The scenes in the order of the cases. */
export const scenes: Scene[] = [pairs, attracted, touched, conduct, parted];
