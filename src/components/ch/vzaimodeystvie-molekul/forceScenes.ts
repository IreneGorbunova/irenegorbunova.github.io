/**
 * The pictures of AttractRepelTask.astro (340 × 256):
 *   wire   a weight of 10 кг hangs on a steel wire and stretches it; then the weight is taken off;
 *   tap    a drop grows on a tap, hangs, necks and falls;
 *   sole   a foot presses on a thick rubber sole;
 *   plank  a boy (people kit, 1,4 м, 0,6 units per см) stands on a plank 3,3 м long: the axis of the bent plank is the curve of a beam
 *          loaded in the middle, y = sag · (3x − 4x³), x from a support in parts of the length; its lower side is longer than the
 *          axis, the upper one shorter;
 *   plate  one half of a plate is greasy: water gathers into beads there and spreads on the clean half.
 * Under the magnifiers the molecules are 25 units wide; their centers are 28 units apart where the forces are balanced (1,12 of the
 * diameter, as in PairLab), 37 when pulled apart, 24,5 when squeezed. Blue arrows: attraction, red: repulsion, as in PairLab.
 */
import { figure } from '@components/people/body';
import { ease, rng, set } from '../g7/kit';
import { add, arrow, lens, n1, part, show, type Scene } from '../g7/taskScenes';

const RM = 12.5;
const NORMAL = 28;
const PULLED = 37;
const SQUEEZED = 24.5;
/**
 * Rows of molecules under a magnifier. `axis` is the direction in which the body is pulled or squeezed; draw(gap, marks, sign): the
 * distance between the centers along it, how clearly the places of rest and the forces between two of them are seen.
 */
const rows = (svg: SVGSVGElement, x: number, y: number, r: number, axis: 'x' | 'y', of?: { x: number; y: number }) => {
	const glass = lens(svg, x, y, r, of);
	const n = Math.ceil(r / SQUEEZED) + 1;
	const mol: { i: number; j: number; e: SVGCircleElement }[] = [];
	for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) mol.push({ i, j, e: add(glass.in, 'circle', { class: 'vmt-mol', r: RM }) });
	const rest = [-1, 1].map(() => add(glass.in, 'circle', { class: 'vmt-rest', r: RM }));
	const force = [arrow(glass.in, { cls: 'vmt-force' }), arrow(glass.in, { cls: 'vmt-force' })];
	const at = (i: number, j: number, gap: number) => (axis === 'y' ? [x + i * NORMAL, y + j * gap] : [x + j * gap, y + i * NORMAL]);
	return {
		root: glass.root,
		link: glass.link,
		draw: (gap: number, help: number, forces: number, jitter = 0) => {
			for (const m of mol) {
				const [px, py] = at(m.i, m.j, gap);
				set(m.e, { cx: n1(px + 0.5 * Math.sin(jitter * 9 + m.i * 2 + m.j * 5)), cy: n1(py + 0.5 * Math.cos(jitter * 8 + m.i * 4 + m.j)) });
			}
			rest.forEach((e, k) => {
				const [px, py] = at(0, k ? 1 : -1, NORMAL);
				set(e, { cx: n1(px), cy: n1(py) });
				show(e, Math.abs(gap - NORMAL) > 0.3 ? help : 0);
			});
			// the forces of the middle molecule and its neighbor on each other
			force.forEach((a, k) => {
				const pull = gap > NORMAL;
				const to = (k ? -1 : 1) * (pull ? 17 : -22);
				const [px, py] = at(0, k, gap);
				a.root.classList.toggle('is-blue', pull);
				if (axis === 'y') a.at(px, py, 0, to);
				else a.at(px, py, to, 0);
				show(a.root, Math.abs(gap - NORMAL) > 0.3 ? forces : 0);
			});
		},
	};
};

const wire: Scene = (svg) => {
	const X = 82;
	const [TOP, FREE, LOADED] = [22, 138, 152]; // the end of the wire without the weight and with it
	add(svg, 'rect', { class: 'vmt-ceil', x: 0, y: 0, width: 164, height: 22 });
	const mark = add(svg, 'path', { class: 'tsk-dash', d: `M24 ${FREE}H140` });
	const steel = add(svg, 'path', { class: 'vmt-wire' });
	const load = add(svg, 'g');
	add(load, 'path', { class: 'vmt-hook', d: 'M0 0V8a7 7 0 1 1 -7 7' });
	add(load, 'path', { class: 'vmt-weight', d: 'M-22 30H22L30 76H-30Z' });
	add(load, 'text', { class: 'vmt-kg', x: 0, y: 59, 'text-anchor': 'middle' }, '10 кг');
	const eye = add(svg, 'circle', { class: 'vmt-eye', r: 4, cx: X });
	const zoom = rows(svg, 248, 124, 74, 'y', { x: X, y: 84 });
	return ({ t, q, hint, done }) => {
		// the weight is hung (question 1) or taken off (question 2) again and again until the first answer
		const u = hint > 0 ? 1 : ease(part(t % 6, 0.7, 1.5));
		const s = q === 0 ? u : 1 - u;
		const end = FREE + (LOADED - FREE) * s;
		set(steel, { d: `M${X} ${TOP}V${n1(end)}` });
		set(eye, { cy: n1(end + 2) });
		set(load, { transform: `translate(${X} ${n1(end + 4 + (1 - Math.min(1, s * 3)) * 34)})` });
		show(load, Math.min(1, s * 4));
		show(mark, 1);
		zoom.draw(NORMAL + (PULLED - NORMAL) * s, hint, done, t);
	};
};

const tap: Scene = (svg) => {
	const X = 122;
	const Y = 84; // the mouth of the tap
	const W = 32;
	add(svg, 'path', { class: 'vmt-tap', d: `M0 8H${X - 20}Q${X + W + 8} 8 ${X + W + 8} 56V${Y}H${X - W - 8}V68Q${X - W - 8} 58 ${X - 50} 58H0Z` });
	const hang = add(svg, 'path', { class: 'vmt-water' });
	const fall = add(svg, 'path', { class: 'vmt-water' });
	const lit = add(svg, 'path', { class: 'vmt-lit' });
	const glass = lens(svg, 268, 158, 66, { x: X + 18, y: Y + 4 });
	// the metal above, the water below, and how the nearest molecules pull each other
	for (let i = -4; i <= 4; i++) for (let j = 0; j < 3; j++) add(glass.in, 'circle', { class: 'vmt-metal', cx: 268 + i * 26, cy: 136 - j * 26, r: 13 });
	const rnd = rng(12);
	const drops: { x: number; y: number; a: number; e: SVGCircleElement }[] = [];
	for (let i = -4; i <= 4; i++) for (let j = 0; j < 4; j++) drops.push({ x: 268 + i * 28 + (j % 2 ? 14 : 0), y: 165 + j * 25, a: rnd() * 6, e: add(glass.in, 'circle', { class: 'vmt-mol is-water', r: 12.5 }) });
	const pulls = [0, 1, 2, 3].map(() => arrow(glass.in, { cls: 'is-blue' }));
	const GROW = 4.2;
	const DROP = 0.75;
	return ({ t, done }) => {
		const c = t % (GROW + DROP + 0.5);
		const g = Math.min(1, c / GROW);
		const size = 0.35 + 0.65 * Math.sqrt(g); // the drop grows as its water comes in evenly
		const neck = ease(part(c, GROW - 0.9, GROW)); // the neck narrows before it breaks
		const r = 33 * size;
		const h = 58 * size + 34 * neck; // the lowest point under the mouth
		const w = W * (1 - 0.86 * neck);
		if (c < GROW) {
			const cy = h - r;
			set(hang, { d: `M${X - W} ${Y}C${n1(X - w)} ${n1(Y + cy * 0.35)} ${n1(X - r)} ${n1(Y + cy - r * 0.75)} ${n1(X - r)} ${n1(Y + cy)}A${n1(r)} ${n1(r)} 0 0 0 ${n1(X + r)} ${n1(Y + cy)}C${n1(X + r)} ${n1(Y + cy - r * 0.75)} ${n1(X + w)} ${n1(Y + cy * 0.35)} ${X + W} ${Y}Z` });
			set(lit, { d: `M${n1(X - r * 0.55)} ${n1(Y + cy + r * 0.1)}a${n1(r * 0.6)} ${n1(r * 0.6)} 0 0 0 ${n1(r * 0.35)} ${n1(r * 0.45)}` });
			set(fall, { d: '' });
		} else {
			const s = part(c, GROW, GROW + DROP);
			const y = Y + 92 - 33 + 170 * s * s;
			set(hang, { d: `M${X - W} ${Y}Q${X} ${n1(Y + 20 + 14 * (1 - part(c, GROW, GROW + 0.15)))} ${X + W} ${Y}Z` });
			set(fall, { d: y < 300 ? `M${X} ${n1(y - 48 + 12 * s)}C${X + 6} ${n1(y - 32)} ${X + 31} ${n1(y - 20)} ${X + 31} ${n1(y)}A31 31 0 0 1 ${X - 31} ${n1(y)}C${X - 31} ${n1(y - 20)} ${X - 6} ${n1(y - 32)} ${X} ${n1(y - 48 + 12 * s)}Z` : '' });
			set(lit, { d: '' });
		}
		show(glass.root, done);
		if (!done) return;
		for (const m of drops) set(m.e, { cx: n1(m.x + Math.sin(t * 6 + m.a)), cy: n1(m.y + 0.8 * Math.cos(t * 7 + m.a)) });
		pulls[0].at(240, 165, 0, -25);
		pulls[1].at(296, 165, 0, -25);
		pulls[2].at(254, 190, 8, -17);
		pulls[3].at(282, 190, -8, -17);
	};
};

const sole: Scene = (svg) => {
	const G = 226;
	const X = 24;
	add(svg, 'rect', { class: 'tsk-ground', x: 0, y: G, width: 340, height: 30 });
	const mark = add(svg, 'path', { class: 'tsk-dash', d: `M${X - 14} ${G - 34}H${X + 158}` });
	const shoe = add(svg, 'g');
	const rubber = add(shoe, 'path', { class: 'vmt-rubber' });
	const upper = add(shoe, 'g');
	add(upper, 'path', { class: 'vmt-jeans', d: `M${X + 8} -260V-66H${X + 62}V-260Z` });
	add(upper, 'path', { class: 'vmt-shoe', d: `M${X + 2} 0Q${X - 6} -40 ${X + 6} -72Q${X + 34} -64 ${X + 64} -74Q${X + 74} -46 ${X + 100} -36Q${X + 138} -26 ${X + 142} 0Z` });
	add(upper, 'path', { class: 'vmt-lace', d: `M${X + 60} -58l18 -8M${X + 70} -46l17 -10M${X + 82} -37l15 -11M${X + 16} -14H${X + 60}` });
	const zoom = rows(svg, 262, 120, 70, 'y', { x: X + 130, y: G - 14 });
	return ({ t, hint, done }) => {
		const c = t % 5;
		// the foot comes down, presses, goes up; the sole straightens at once
		const down = ease(part(c, 0.3, 0.9)) * (1 - ease(part(c, 4.1, 4.8)));
		const press = ease(part(c, 0.9, 1.25)) * (1 - ease(part(c, 3.9, 4.15)));
		const H = 34 - 11 * press;
		const y = G - 26 * (1 - down);
		const b = 5 * press; // the sides bulge
		set(rubber, { d: `M${X} ${n1(y - H)}H${X + 144}Q${n1(X + 146 + b)} ${n1(y - H / 2)} ${X + 142} ${n1(y)}H${X + 2}Q${n1(X - 2 - b)} ${n1(y - H / 2)} ${X} ${n1(y - H)}Z` });
		set(upper, { transform: `translate(0 ${n1(y - H + 0.5)})` });
		show(mark, press > 0.02 ? 1 : 0);
		show(zoom.link, part(down, 0.97, 1));
		zoom.draw(NORMAL + (SQUEEZED - NORMAL) * press, hint, done * press, t);
	};
};

const plank: Scene = (svg) => {
	const [A, B] = [54, 286];
	const L = B - A;
	const Y = 118; // the axis of the straight plank
	const H = 15;
	const SAG = 17;
	const GROUND = 162;
	add(svg, 'rect', { class: 'tsk-ground', x: 0, y: GROUND, width: 340, height: 256 - GROUND });
	for (const x of [A, B]) add(svg, 'path', { class: 'vmt-stone', d: `M${x - 24} ${GROUND}Q${x - 26} ${Y + 12} ${x - 8} ${Y + H / 2}H${x + 8}Q${x + 26} ${Y + 12} ${x + 24} ${GROUND}Z` });
	const boyG = add(svg, 'g');
	const board = add(svg, 'path', { class: 'vmt-board' });
	const lines = add(svg, 'path', { class: 'vmt-cut' });
	const S = 0.6;
	const TALL = 140;
	const u = S * TALL;
	const boy = figure(boyG, { s: S, H: TALL, age: 'teen', clothes: 'indoor', shirt: 'hm-green', hair: 'short', name: 'plank-boy' });
	const zoom = [rows(svg, 66, 206, 46, 'x', { x: 142, y: 128 }), rows(svg, 274, 206, 46, 'x', { x: 198, y: 139 })];
	['верхняя', 'нижняя'].forEach((s, i) => add(zoom[i].root, 'text', { class: 't-halo', x: i ? 220 : 120, y: i ? 232 : 208, 'text-anchor': i ? 'end' : 'start' }, s));
	const mid = (A + B) / 2;
	const feet = [mid + 5, mid - 7];
	return ({ t, q, hint, done }) => {
		const c = t % 5.5;
		const k = q === 0 && !hint ? ease(part(c, 0.4, 1.3)) : 1; // he puts his weight on the plank
		const sag = SAG * (0.15 + 0.85 * k);
		// a beam on two supports loaded in the middle; the ends stick out straight
		const y = (x: number) => {
			const s = Math.min(x - A, B - x) / L;
			return s < 0 ? Y + sag * 3 * s : Y + sag * (3 * s - 4 * s ** 3);
		};
		const slope = (x: number) => (y(x + 0.5) - y(x - 0.5)) as number;
		const edge = (side: 1 | -1) => {
			const pts: string[] = [];
			for (let i = 0; i <= 32; i++) {
				const x = A - 14 + ((L + 28) * i) / 32;
				const m = slope(x);
				const n = Math.hypot(1, m);
				pts.push(`${n1(x - (side * (H / 2) * m) / n)} ${n1(y(x) + (side * (H / 2)) / n)}`);
			}
			return pts;
		};
		set(board, { d: `M${edge(-1).join('L')}L${edge(1).reverse().join('L')}Z` });
		// cross lines that were upright and evenly spaced in the straight plank, their turn drawn three times larger
		let d = '';
		for (let i = 0; i <= 10; i++) {
			const x = A + (L * (i + 0.5)) / 11;
			const m = slope(x) * 3;
			const n = Math.hypot(1, m);
			d += `M${n1(x + ((H / 2) * m) / n)} ${n1(y(x) - H / 2)}L${n1(x - ((H / 2) * m) / n)} ${n1(y(x) + H / 2)}`;
		}
		set(lines, { d });
		const top = y(mid) - H / 2;
		boy.pose({
			hip: { x: mid - 1, y: top - 0.49 * u },
			lean: 0,
			ankles: [
				{ x: feet[0], y: top - 7 * S * (TALL / 172) },
				{ x: feet[1], y: top - 7 * S * (TALL / 172) },
			],
			feet: [0, 0],
			hands: [
				{ arm: [0.75 + 0.1 * Math.sin(t * 2), 0.25], pose: 'open' },
				{ arm: [2.45 - 0.1 * Math.sin(t * 2), 0.1], pose: 'open' },
			],
		});
		zoom.forEach((z, i) => {
			const seen = q === 1 ? (i === 1 ? 1 : hint) : i === 1 ? hint : 0;
			show(z.root, seen);
			if (seen) z.draw(i ? PULLED : SQUEEZED, 1, i === q ? 0 : q === 1 ? 1 : done, t);
			if (seen && q === 1 && i === 0) z.draw(SQUEEZED, 1, done, t);
		});
	};
};

const plate: Scene = (svg) => {
	const [X, Y, R] = [170, 126, 112];
	const id = 'vmt-plate';
	add(add(svg, 'clipPath', { id }), 'circle', { cx: X, cy: Y, r: R - 3 });
	add(svg, 'circle', { class: 'vmt-plate', cx: X, cy: Y, r: R });
	add(svg, 'circle', { class: 'vmt-plate is-in', cx: X, cy: Y, r: R - 30 });
	const g = add(svg, 'g', { 'clip-path': `url(#${id})` });
	// the clean half: water in one thin film
	const film = add(g, 'path', { class: 'vmt-film' });
	const glare = add(g, 'path', { class: 'vmt-glare', d: `M${X - 78} ${Y - 26}q16 -34 46 -46M${X - 58} ${Y + 62}q16 14 34 18` });
	// the greasy half: beads of different size that never touch
	const rnd = rng(77);
	const beads: { x: number; y: number; r: number; e: SVGGElement; at: number }[] = [];
	for (let k = 0; k < 900 && beads.length < 26; k++) {
		const b = { x: X + 12 + rnd() * 96, y: Y - 104 + rnd() * 208, r: 4 + rnd() * rnd() * 11 };
		if (Math.hypot(b.x - X, b.y - Y) > R - 6 - b.r || beads.some((o) => Math.hypot(o.x - b.x, o.y - b.y) < o.r + b.r + 3) || b.x - b.r < X + 8) continue;
		const e = add(g, 'g');
		add(e, 'circle', { class: 'vmt-bead-shade', cx: n1(b.r * 0.12), cy: n1(b.r * 0.16), r: n1(b.r) });
		add(e, 'circle', { class: 'vmt-bead', r: n1(b.r) });
		add(e, 'circle', { class: 'vmt-spark', cx: n1(-b.r * 0.35), cy: n1(-b.r * 0.38), r: n1(b.r * 0.2) });
		beads.push({ ...b, e, at: rnd() });
	}
	const names = ['чистая', 'жирная'].map((s, i) => add(svg, 'text', { class: 't-strong', x: i ? 334 : 6, y: 22, 'text-anchor': i ? 'end' : 'start' }, s));
	const half = add(svg, 'path', { class: 'tsk-dash', d: `M${X} ${Y - R}V${Y + R}` });
	return ({ t, q, hint, done }) => {
		const u = q > 0 || done ? 1 : ease(part(t % 9, 0.2, 2.6)); // the water settles
		const w = 40 + 74 * u;
		// the film: its edge follows the border of the grease with a slight wave
		let d = `M${n1(X - 4)} ${n1(Y - w)}`;
		for (let i = 1; i <= 12; i++) d += `L${n1(X - 4 + 2.5 * Math.sin(i * 1.7))} ${n1(Y - w + (2 * w * i) / 12)}`;
		d += `A${n1(w)} ${n1(w)} 0 0 1 ${n1(X - 4)} ${n1(Y - w)}Z`;
		set(film, { d });
		show(glare, u);
		for (const b of beads) {
			const k = ease(part(u, b.at * 0.6, b.at * 0.6 + 0.4));
			set(b.e, { transform: `translate(${n1(b.x)} ${n1(b.y)}) scale(${(0.3 + 0.7 * k).toFixed(2)})`, opacity: n1(Math.min(1, k * 3)) });
		}
		show(half, q > 0 ? 1 : hint);
		for (const n of names) show(n, q > 0 ? 1 : done);
	};
};

/** The scenes in the order of the cases. */
export const scenes: Scene[] = [wire, tap, sole, plank, plate];
