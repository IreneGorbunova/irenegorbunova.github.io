/**
 * The pictures of HeatWayTask.astro (340 × 256).
 *   pot       water over a hot plate: two cells of convection (a divergence-free flow), up in the middle and down at the walls. Steady: the
 *             arrows with their numbers are in the .astro file, over the group [data-back].
 *   frame     a glass frame full of water, heated at the lower left corner: the warm water rises on the left, so the flow goes clockwise.
 *             It starts to move after the answer: first the left and the upper tube, after the second question all four.
 *   snowmen   the air is at +5 °C, the snow at 0 °C; after the answer the bare one melts to under a half, the one in the coat hardly.
 *   satellite not to scale; the radiator radiates after the answer.
 *   brake     a wheel with its disc behind the spokes, and the disc edge-on between two pads. Question 1: the brake heats the disc; 2: it cools.
 */
import { ease, rng, set } from '../g7/kit';
import { add, arrow, n1, part, show, type Scene } from '../g7/taskScenes';

type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`;
const back = (svg: SVGSVGElement) => svg.querySelector('[data-back]')!;

const pot: Scene = (svg) => {
	const g = back(svg);
	const [L, R, TOP, BOTTOM] = [100, 222, 98, 180]; // the water
	add(g, 'path', { class: 'hwt-stove', d: 'M-4 208H344V262H-4Z' });
	const glow = add(g, 'rect', { class: 'hwt-glow', x: 88, y: 194, width: 146, height: 16 });
	add(g, 'rect', { class: 'hwt-plate', x: 90, y: 195, width: 142, height: 13, rx: 2 });
	add(g, 'rect', { class: 'hwt-water', x: L, y: TOP, width: R - L, height: BOTTOM - TOP });
	const rnd = rng(7);
	const dots = Array.from({ length: 34 }, () => ({ u: 0.04 + 0.92 * rnd(), v: 0.06 + 0.88 * rnd(), e: add(g, 'circle', { class: 'hwt-dot', r: 1.8 }) }));
	add(g, 'path', { class: 'hwt-pot', d: `M${L - 7} 76H${L}V${BOTTOM}H${R}V76H${R + 7}V194H${L - 7}Z` });
	add(g, 'path', { class: 'hwt-pot', d: `M${L - 7} 92h-16v-9h16zM${R + 7} 92h16v-9h-16z` });
	// the butter on its saucer: the near edge has melted
	add(g, 'path', { class: 'hwt-dish', d: 'M280 200H334L326 208H288Z' });
	add(g, 'path', { class: 'hwt-butter', d: 'M326 200V178H300Q292 179 293 187Q290 194 284 196Q282 200 286 200Z' });
	return ({ t, dt }) => {
		set(glow, { opacity: n1(0.75 + 0.2 * Math.sin(t * 3)) });
		for (const d of dots) {
			const [a, b] = [2 * Math.PI * d.u, Math.PI * d.v];
			d.v = Math.min(0.96, Math.max(0.04, d.v - 0.42 * Math.cos(a) * Math.sin(b) * dt));
			d.u = Math.min(0.97, Math.max(0.03, d.u + 0.21 * Math.sin(a) * Math.cos(b) * dt));
			set(d.e, { cx: n1(L + d.u * (R - L)), cy: n1(BOTTOM - d.v * (BOTTOM - TOP)) });
		}
	};
};

const frame: Scene = (svg) => {
	const g = back(svg);
	const [L, R, T, B] = [65, 275, 45, 189]; // the middle lines of the tubes
	const W = 13;
	const outline = `M${L - W} ${T - W}H${R + W}V${B + W}H${L - W}ZM${L + W} ${T + W}V${B - W}H${R - W}V${T + W}Z`;
	add(g, 'path', { class: 'hwt-water', d: outline, 'fill-rule': 'evenodd' });
	const [H, V] = [R - L, B - T];
	const whole = 2 * (H + V);
	/** The place at the way `s` from the lower left corner, clockwise, and the tube it lies in. */
	const at = (s: number, side: number) => {
		if (s < V) return { x: L + side, y: B - s, tube: 0 };
		if (s < V + H) return { x: L + s - V, y: T + side, tube: 1 };
		if (s < 2 * V + H) return { x: R + side, y: T + s - V - H, tube: 2 };
		return { x: R - (s - 2 * V - H), y: B + side, tube: 3 };
	};
	const rnd = rng(11);
	const N = 74;
	const dots = Array.from({ length: N }, (_, i) => ({ s: ((i + rnd() * 0.6) / N) * whole, side: (rnd() - 0.5) * 17, e: add(g, 'circle', { r: 2.6 }) }));
	add(g, 'path', { class: 'hwt-glass', d: outline });
	const flame = add(g, 'g');
	add(flame, 'path', { class: 'hwt-fire', d: 'M58 232Q52 219 65 205Q78 219 72 232Z' });
	add(flame, 'path', { class: 'hwt-fire hwt-fire--in', d: 'M61 232Q59 224 65 217Q71 224 69 232Z' });
	add(g, 'path', { class: 'hwt-lamp', d: 'M56 236H74V240Q92 244 92 262H38Q38 244 56 240Z' });
	add(g, 'rect', { class: 'hwt-cap', x: 56, y: 231, width: 18, height: 7, rx: 1.5 });
	const guide = [
		arrow(g, { cls: 'is-gold' }),
		arrow(g, { cls: 'is-gold' }),
		arrow(g, { cls: 'is-gold' }),
	];
	const [RED, BLUE]: RGB[] = [[240, 82, 82], [92, 160, 250]];
	return ({ t, dt, q, hint, done }) => {
		set(flame, { transform: `translate(65 232) scale(1 ${n1(1 + 0.06 * Math.sin(t * 11))}) translate(-65 -232)` });
		for (const d of dots) {
			d.s = (d.s + 26 * dt * done) % whole;
			const p = at(d.s, d.side);
			const warm = 1 - d.s / whole;
			const still = Math.max(0, 1 - Math.min(d.s, whole - d.s) / 34); // before the flow: warm over the flame only
			const flows = q === 1 ? 1 : done;
			set(d.e, { cx: n1(p.x), cy: n1(p.y), fill: mix(BLUE, RED, still + (warm - still) * flows) });
			show(d.e, q === 0 && p.tube > 1 ? 1 - 0.85 * done : 1);
		}
		const known = q === 1 ? 1 : hint;
		guide[0].at(34, 150, 0, -52 * known);
		guide[1].at(144, 18, q === 1 ? 52 : 0, 0);
		guide[2].at(306, 91, 0, q === 1 ? 52 * hint : 0);
	};
};

const snowmen: Scene = (svg) => {
	const GROUND = 214;
	add(svg, 'rect', { class: 'hwt-field', x: 0, y: GROUND - 6, width: 340, height: 60 });
	const man = (x: number, coat: boolean) => {
		const puddle = add(svg, 'ellipse', { class: 'hwt-puddle', cx: x, cy: GROUND + 6, rx: 0, ry: 0 });
		const g = add(svg, 'g');
		for (const s of [-1, 1]) if (!coat) add(g, 'path', { class: 'hwt-twig', d: `M${s * 22} -88L${s * 52} -108M${s * 44} -103L${s * 48} -116M${s * 46} -104L${s * 58} -100` });
		add(g, 'circle', { class: 'hwt-snow', cy: -32, r: 34 });
		add(g, 'circle', { class: 'hwt-snow', cy: -84, r: 25 });
		if (coat) {
			for (const s of [-1, 1]) {
				add(g, 'path', { class: 'hwt-fur', d: `M${s * 14} -106Q${s * 34} -104 ${s * 44} -82L${s * 54} -60L${s * 39} -53L${s * 26} -76Z` });
				add(g, 'path', { class: 'hwt-trim', d: `M${s * 57} -59q${s * 1} 8 ${s * -6} 9l${s * -10} 5q${s * -6} -1 ${s * -5} -8q${s * 2} -5 ${s * 8} -6l${s * 6} -3q${s * 6} -1 ${s * 7} 3z` });
			}
			add(g, 'path', { class: 'hwt-fur', d: 'M-20 -108Q-32 -96 -31 -74Q-33 -60 -40 -44Q-46 -26 -44 -4H44Q46 -26 40 -44Q33 -60 31 -74Q32 -96 20 -108Z' });
			let hair = '';
			for (let r = 0; r < 6; r++) for (let c = 0; c < 4 + Math.min(2, Math.floor(r / 2)); c++) for (const s of [-1, 1]) hair += `M${s * (11 + c * 6.4 + (r % 2) * 2)} ${-94 + r * 15}l${s * 1.5} 5`;
			add(g, 'path', { class: 'hwt-hair', d: hair });
			add(g, 'path', { class: 'hwt-trim', d: 'M-5 -104H5V-6H-5Z' });
			add(g, 'path', { class: 'hwt-trim', d: 'M-46 -10q4 -5 9 0q5 -5 9 0q5 -5 9 0q5 -5 10 0q4 -5 9 0q5 -5 9 0q5 -5 10 0q4 -5 9 0q5 -5 9 0q5 -5 9 0V4H-46Z' });
			add(g, 'path', { class: 'hwt-trim', d: 'M-23 -110q-3 -8 5 -9q3 -5 9 -3q4 -4 9 -1q5 -3 9 1q6 -2 9 3q8 1 5 9q1 7 -7 8q-4 5 -9 2q-4 4 -7 0q-4 4 -8 0q-5 3 -9 -2q-7 -1 -6 -8z' });
		} else for (const y of [-94, -82, -40, -26]) add(g, 'circle', { class: 'hwt-coal', cy: y, r: 2.6 });
		add(g, 'circle', { class: 'hwt-snow', cy: -125, r: 17 });
		add(g, 'path', { class: 'hwt-carrot', d: 'M-2 -127L20 -121L-2 -119Z' });
		for (const x0 of [-6, 5]) add(g, 'circle', { class: 'hwt-coal', cx: x0, cy: -131, r: 2.2 });
		for (const [mx, my] of [[-7, -115], [-3, -113], [2, -113], [6, -115]]) add(g, 'circle', { class: 'hwt-coal', cx: mx, cy: my, r: 1.3 });
		return (left: number) => {
			set(g, { transform: `translate(${x} ${GROUND}) scale(${left.toFixed(3)})` });
			set(puddle, { rx: n1(110 * (1 - left)), ry: n1(16 * (1 - left)) });
		};
	};
	const bare = man(84, false);
	const dressed = man(256, true);
	// the thermometer: 3 units per degree, 0 °C at y = 134
	const X = 170;
	add(svg, 'rect', { class: 'hwt-tube', x: X - 6, y: 66, width: 12, height: 100, rx: 6 });
	add(svg, 'circle', { class: 'hwt-bulb', cx: X, cy: 170, r: 9 });
	add(svg, 'path', { class: 'hwt-mercury', d: `M${X} 170V${134 - 15}` });
	for (const c of [-5, 0, 5, 10, 15, 20]) add(svg, 'path', { class: 'tsk-edge', d: `M${X + 6} ${134 - 3 * c}h5` });
	for (const c of [0, 20]) add(svg, 'text', { x: X + 14, y: 134 - 3 * c + 4.5 }, String(c));
	add(svg, 'text', { class: 't-strong', x: X, y: 52, 'text-anchor': 'middle' }, '+5 °C');
	add(svg, 'path', { class: 'tsk-edge', d: `M${X} 179V${GROUND - 4}` });
	let melted = 0;
	return ({ dt, done }) => {
		melted = done ? Math.min(1, melted + dt / 2.2) : 0;
		bare(1 - 0.56 * ease(melted));
		dressed(1 - 0.06 * ease(melted));
	};
};

const satellite: Scene = (svg) => {
	add(svg, 'rect', { class: 'hwt-space', width: 340, height: 256 });
	const rnd = rng(23);
	for (let i = 0; i < 46; i++) add(svg, 'circle', { class: 'hwt-star', cx: n1(rnd() * 340), cy: n1(rnd() * 205), r: n1(0.5 + rnd() * 0.8) });
	add(svg, 'circle', { class: 'hwt-air', cx: 170, cy: 560, r: 351 });
	add(svg, 'circle', { class: 'hwt-earth', cx: 170, cy: 560, r: 345 });
	add(svg, 'path', { class: 'hwt-land', d: 'M52 256Q58 243 84 238Q104 230 122 233Q134 229 142 236Q132 243 138 248Q128 250 124 256ZM216 256Q214 246 230 242Q240 235 258 239Q276 243 282 256Z' });
	add(svg, 'path', { class: 'hwt-cloud', d: 'M150 228q14 -4 30 -1M176 240q16 -4 28 0M22 249q14 -5 30 -7M286 247q12 2 22 6' });
	const craft = add(svg, 'g');
	for (const s of [-1, 1]) {
		const g = add(craft, 'g', { transform: `scale(${s} 1)` });
		add(g, 'path', { class: 'hwt-beam', d: 'M28 0H48' });
		add(g, 'rect', { class: 'hwt-solar', x: 48, y: -22, width: 92, height: 44 });
		add(g, 'path', { class: 'hwt-cell', d: `M48 0H140${[1, 2, 3, 4, 5].map((i) => `M${48 + (92 / 6) * i} -22V22`).join('')}` });
	}
	add(craft, 'path', { class: 'hwt-beam', d: 'M0 -34V-46M0 34V46' });
	add(craft, 'rect', { class: 'hwt-foil', x: -28, y: -34, width: 56, height: 68, rx: 3 });
	add(craft, 'path', { class: 'hwt-crease', d: 'M-28 -12L-6 -34M-10 34L28 2M-28 18L-14 6L-4 14M10 -34L16 -16L28 -22M-2 -8L8 2' });
	add(craft, 'path', { class: 'hwt-panel', d: 'M-20 46H20Q15 62 0 62T-20 46Z' });
	add(craft, 'path', { class: 'hwt-beam', d: 'M0 62V70', style: 'stroke-width:2' });
	add(craft, 'rect', { class: 'hwt-panel', x: -36, y: -78, width: 72, height: 32, rx: 2 });
	add(craft, 'path', { class: 'hwt-cell', d: 'M-24 -78V-46M-12 -78V-46M0 -78V-46M12 -78V-46M24 -78V-46' });
	const rays = add(craft, 'g');
	const wave = (x: number, y: number, a: number) => add(rays, 'path', { class: 'hwt-ray', transform: `translate(${x} ${y}) rotate(${a})` });
	const list = [wave(-22, -82, -14), wave(0, -82, 0), wave(22, -82, 14), wave(40, -68, 70), wave(40, -54, 96), wave(-40, -68, -70), wave(-40, -54, -96)];
	const name = add(craft, 'text', { class: 't-strong hwt-lit', x: 78, y: -76 }, 'радиатор');
	return ({ t, done }) => {
		set(craft, { transform: `translate(170 ${n1(126 + 2 * Math.sin(t * 0.7))})` });
		show(rays, done);
		show(name, done);
		if (!done) return;
		let d = '';
		for (let i = 0; i <= 26; i++) d += `${i ? 'L' : 'M'}${n1(3 * Math.sin(i * 0.8 - t * 7))} ${-i}`;
		for (const r of list) set(r, { d });
	};
};

const brake: Scene = (svg) => {
	const [CX, CY] = [112, 118];
	add(svg, 'path', { class: 'hwt-road', d: 'M0 219H224' });
	const road = add(svg, 'path', { class: 'hwt-dash' });
	const at = (r: number, a: number) => `${n1(CX + r * Math.cos(a))} ${n1(CY + r * Math.sin(a))}`;
	add(svg, 'circle', { class: 'hwt-tire', cx: CX, cy: CY, r: 100 });
	const marks = add(svg, 'path', { class: 'hwt-mark' });
	add(svg, 'circle', { class: 'hwt-rim', cx: CX, cy: CY, r: 74 });
	const glow = add(svg, 'circle', { class: 'hwt-glow', cx: CX, cy: CY, r: 56 });
	const disc = add(svg, 'circle', { cx: CX, cy: CY, r: 54 });
	const holes = add(svg, 'g');
	const HOLES = Array.from({ length: 36 }, (_, i) => ({ r: [30, 38, 46][i % 3], a: (i * Math.PI) / 18, e: add(holes, 'circle', { class: 'hwt-hole', r: 1.7 }) }));
	const [A0, A1] = [-0.75, 0.35];
	add(svg, 'path', { class: 'hwt-pad', d: `M${at(60, A0)}A60 60 0 0 1 ${at(60, A1)}L${at(28, A1)}A28 28 0 0 0 ${at(28, A0)}Z` });
	const spokes = add(svg, 'path', { class: 'hwt-spoke' });
	add(svg, 'circle', { class: 'hwt-hub', cx: CX, cy: CY, r: 13 });
	// the disc edge-on between the pads
	const X = 282;
	const edgeGlow = add(svg, 'rect', { class: 'hwt-glow', x: X - 7, y: 62, width: 14, height: 108 });
	const edge = add(svg, 'rect', { x: X - 6, y: 62, width: 12, height: 108, rx: 2 });
	const pads = [-1, 1].map((s) => ({ s, e: add(svg, 'rect', { class: 'hwt-pad', y: 82, width: 15, height: 46, rx: 2 }) }));
	const push = [arrow(svg, { cls: '' }), arrow(svg, { cls: '' })];
	add(svg, 'text', { x: X, y: 50, 'text-anchor': 'middle' }, 'диск с ребра');
	add(svg, 'text', { x: X, y: 192, 'text-anchor': 'middle' }, 'колодки');
	add(svg, 'path', { class: 'tsk-lens__line', d: `M${X - 9} 178L${X - 19} 132M${X + 9} 178L${X + 19} 132` });
	const COLORS: [number, RGB][] = [[0, [138, 146, 160]], [0.3, [128, 74, 74]], [0.62, [226, 62, 36]], [1, [255, 158, 58]]];
	const color = (h: number) => {
		const i = Math.max(1, COLORS.findIndex(([x]) => h <= x));
		const [[a, ca], [b, cb]] = [COLORS[i - 1], COLORS[i]];
		return mix(ca, cb, (h - a) / (b - a));
	};
	let turn = 0;
	return ({ t, dt, q }) => {
		const c = t % (q === 0 ? 6.4 : 7.2);
		const press = q === 0 ? part(c, 0.9, 1.2) * (1 - part(c, 5.9, 6.2)) : 0;
		const heat = q === 0 ? ease(part(c, 1.1, 4)) * (1 - part(c, 6.1, 6.4)) : 1 - 0.9 * Math.min(1, 1.12 * (1 - Math.exp(-c / 2.4)));
		const speed = q === 0 ? 1 - 0.8 * part(c, 1.1, 4.2) : 0.3;
		turn += speed * 7 * dt;
		set(marks, { d: [0, 2, 4].map((k) => `M${at(90, turn + (k * Math.PI) / 3)}A90 90 0 0 1 ${at(90, turn + (k * Math.PI) / 3 + 0.75)}`).join('') });
		set(spokes, { d: [0, 1, 2, 3, 4].map((k) => `M${at(12, turn + k * 1.2566)}L${at(71, turn + k * 1.2566)}`).join('') });
		for (const h of HOLES) set(h.e, { cx: n1(CX + h.r * Math.cos(h.a + turn)), cy: n1(CY + h.r * Math.sin(h.a + turn)) });
		const fill = color(heat);
		for (const e of [disc, edge]) set(e, { fill });
		for (const e of [glow, edgeGlow]) show(e, Math.max(0, heat - 0.4) * 1.3);
		for (const p of pads) set(p.e, { x: n1(X + p.s * (6 + 7 * (1 - press)) - (p.s < 0 ? 15 : 0)) });
		push.forEach((p, i) => p.at(X + (i ? 50 : -50), 105, (i ? -1 : 1) * 24 * press, 0));
		const shift = (turn * 100) % 60;
		set(road, { d: [0, 1, 2, 3, 4].map((k) => `M${n1(Math.max(0, k * 60 - shift))} 234H${n1(Math.min(224, Math.max(0, k * 60 - shift + 26)))}`).join('') });
	};
};

/** The scenes in the order of the cases. */
export const scenes: Scene[] = [pot, frame, snowmen, satellite, brake];
