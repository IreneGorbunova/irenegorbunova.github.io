/**
 * The six pictures of «Кем ещё работает физик» (Job.astro) and the pupil's own project (ProjectPicture.astro). Schemes, the people from the kit
 * at 0,62 px per см (a grown-up of 176 см is 109 px tall), the floor at y = 158.
 *   atom      rods that take up neutrons go down between the fuel, the power follows them with a delay of 0,8 с (a real reactor is slower);
 *   space     a solar panel of three leaves unfolds beside the satellite;
 *   medicine  a sensor goes down in a tank of water under the beam of an accelerator of 6 МВ; the curve is the dose against the depth,
 *             D = (1 − e^(−2,5x))·e^(−0,045x), x in см: the greatest at 1,6 см, 70 % of it at 10 см; the person is behind a wall;
 *   data      40 measured points, the curve is a peak over an even background;
 *   laser     a parallel beam behind a lens of focus 70 px; the spot on the screen is as large as the cone of light there;
 *   school    a pendulum of 60 см with its true period of 1,55 с.
 * Every drawing returns its period in seconds and draw(t).
 */
import { ANKLE_CM, DEG, ROLL, SKELETON, clamp, ease, f1, figure, mk, type FigureOpts, type FigurePose, type HandTarget, type Pt } from '@components/people';

export type JobPic = 'atom' | 'space' | 'medicine' | 'data' | 'laser' | 'school';
type Drawing = { period: number; draw: (t: number) => void };

const S = 0.62;
const FLOOR = 158;
const part = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a), 0, 1));
const text = (p: Element, x: number, y: number, s: string, attrs: Record<string, string | number> = {}) => (mk(p, 'text', { x, y, ...attrs }).textContent = s);
const poly = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p.x)} ${f1(p.y)}`).join('');
const room = (svg: Element) => {
	mk(svg, 'rect', { class: 'j-wall', width: 280, height: FLOOR });
	mk(svg, 'rect', { class: 'j-floor', y: FLOOR, width: 280, height: 170 - FLOOR });
};
const hanging: HandTarget = { arm: [88 * DEG, 0.2], pose: 'relaxed' };

/** A standing person: x of the hips; both feet on the floor. */
const person = (svg: SVGSVGElement, o: Omit<FigureOpts, 's'>) => figure(mk(svg, 'g'), { s: S, ...o });
const standing = (x: number, dir: 1 | -1, H: number, hands: FigurePose['hands'], more: Partial<FigurePose> = {}, age: 'adult' | 'teen' = 'adult'): FigurePose => {
	const y = FLOOR - ANKLE_CM.trainer * S * Math.min(1, H / 172);
	return {
		hip: { x, y: FLOOR - (SKELETON[age].hip - 0.004) * H * S },
		lean: 0.03 * dir,
		ankles: [{ x: x + 3 * dir, y }, { x: x - 7 * dir, y }],
		feet: [0, 0],
		planted: [true, true],
		hands,
		...more,
	};
};
/** A person on a chair whose seat is 46 см high, the shins upright. */
const sitting = (x: number, dir: 1 | -1, H: number, hands: FigurePose['hands'], more: Partial<FigurePose> = {}, age: 'adult' | 'teen' = 'adult'): FigurePose => {
	const u = H * S;
	const y = FLOOR - ANKLE_CM.trainer * S * Math.min(1, H / 172);
	return {
		hip: { x, y: y - SKELETON[age].shin * u - 1 },
		lean: 0.06 * dir,
		ankles: [{ x: x + dir * SKELETON[age].thigh * u, y }, { x: x + dir * (SKELETON[age].thigh * u - 5), y }],
		feet: [0, 0],
		planted: [true, true],
		hands,
		...more,
	};
};
const chair = (svg: Element, x: number, dir: 1 | -1, seat: number) =>
	mk(svg, 'path', { class: 'j-wood', d: `M${x - 11 * dir} ${seat - 34}h${3 * dir}V${seat}h${22 * dir}v4h${-2 * dir}V${FLOOR}h${-3 * dir}V${seat + 4}h${-15 * dir}V${FLOOR}h${-3 * dir}V${seat}h${-2 * dir}Z` });
const desk = (svg: Element, x: number, w: number, y = 110) => mk(svg, 'path', { class: 'j-wood', d: `M${x} ${y}h${w}v5h-4V${FLOOR}h-4V${y + 5}H${x + 8}V${FLOOR}h-4V${y + 5}h-4Z` });

const atom = (svg: SVGSVGElement): Drawing => {
	room(svg);
	mk(svg, 'rect', { class: 'j-dark', x: 12, y: 14, width: 122, height: 96, rx: 5 });
	const [bottom, top] = [100, 46];
	const glow = mk(svg, 'rect', { class: 'j-glow', x: 20, y: top - 2, width: 74, height: bottom - top + 4, rx: 4 });
	for (let i = 0; i < 5; i++) mk(svg, 'rect', { class: 'j-fuel', x: 24 + i * 15, y: top, width: 6, height: bottom - top });
	const rods = Array.from({ length: 4 }, (_, i) => mk(svg, 'rect', { class: 'j-rod', x: 32.5 + i * 15, y: 0, width: 4, height: 54 }));
	const id = `j-core-${Math.random().toString(36).slice(2, 7)}`;
	mk(mk(svg, 'clipPath', { id }), 'rect', { x: 14, y: 16, width: 90, height: 92 });
	rods.forEach((r) => r.setAttribute('clip-path', `url(#${id})`));
	mk(svg, 'rect', { class: 'j-metal', x: 110, y: top, width: 13, height: bottom - top });
	const bar = mk(svg, 'rect', { class: 'j-glow', x: 112 });
	text(svg, 72, 130, 'стержни, мощность', { 'text-anchor': 'middle' });
	mk(svg, 'path', { class: 'j-metal', d: `M146 ${FLOOR}V110L152 104H186L190 110V${FLOOR}Z` });
	const lever = mk(svg, 'path', { class: 'j-line', style: 'stroke-width: 3' });
	const knob = mk(svg, 'circle', { class: 'j-bob', r: 3.6 });
	const man = person(svg, { H: 176, shirt: 'hm-blue', dir: -1, name: 'operator' });
	const T = 10;
	/** How deep the rods stand, 0 … 1. */
	const depth = (t: number) => part(t, 1, 3) - part(t, 6, 8);
	return {
		period: T,
		draw: (t) => {
			const d = depth(t);
			rods.forEach((r) => r.setAttribute('y', f1(top - 44 + 40 * d)));
			const power = 1 - 0.75 * depth((t - 0.8 + T) % T);
			glow.setAttribute('opacity', (0.1 + 0.5 * power).toFixed(2));
			const h = (bottom - top - 4) * power;
			bar.setAttribute('y', f1(bottom - 2 - h));
			bar.setAttribute('width', '9');
			bar.setAttribute('height', f1(h));
			const a = (14 - 40 * d) * DEG;
			const tip = { x: 179 + 18 * Math.sin(a), y: 104 - 18 * Math.cos(a) };
			lever.setAttribute('d', `M179 104L${f1(tip.x)} ${f1(tip.y)}`);
			knob.setAttribute('cx', f1(tip.x));
			knob.setAttribute('cy', f1(tip.y));
			man.pose(standing(203, -1, 176, [{ at: tip, pose: 'grip', d: 6, contact: 'lever' }, hanging], { lean: -0.1, head: 0.1 }));
		},
	};
};

const space = (svg: SVGSVGElement): Drawing => {
	room(svg);
	mk(svg, 'path', { class: 'j-metal', d: `M122 118h34l8 40h-6l-7-34h-24l-7 34h-6Z` });
	const leaves = [0, 1, 2].map(() => mk(svg, 'path', { class: 'j-solar' }));
	mk(svg, 'rect', { class: 'j-gold', x: 114, y: 66, width: 50, height: 52, rx: 2 });
	mk(svg, 'path', { class: 'j-line', d: 'M114 84h50M114 101h50M139 66v52', opacity: 0.45 });
	mk(svg, 'path', { class: 'j-metal', d: 'M139 66v-10M124 44Q139 66 154 44Z' });
	mk(svg, 'path', { class: 'j-line', d: 'M139 51V38' });
	text(svg, 52, 126, 'солнечная', { 'text-anchor': 'middle' });
	text(svg, 52, 142, 'батарея', { 'text-anchor': 'middle' });
	const woman = person(svg, { H: 168, shirt: 'hm-green', hair: 'pony', dir: -1, name: 'engineer of a satellite' });
	const box = mk(svg, 'rect', { class: 'j-dark', width: 15, height: 9, rx: 2 });
	return {
		period: 10,
		draw: (t) => {
			const open = part(t, 1, 4) - part(t, 7, 9.4);
			// three leaves of 34 px on hinges: folded they stand upright in a pack, unfolded they lie in one line
			const a = (88 - 80 * open) * DEG;
			let p = { x: 114, y: 92 };
			leaves.forEach((leaf, i) => {
				const s = i % 2 ? -1 : 1;
				const q = { x: p.x - 34 * Math.cos(a), y: p.y - s * 34 * Math.sin(a) };
				const n = { x: 1.6 * Math.sin(a), y: 1.6 * Math.cos(a) * s };
				leaf.setAttribute('d', `M${f1(p.x - n.x)} ${f1(p.y - n.y)}L${f1(q.x - n.x)} ${f1(q.y - n.y)}L${f1(q.x + n.x)} ${f1(q.y + n.y)}L${f1(p.x + n.x)} ${f1(p.y + n.y)}Z`);
				p = q;
			});
			const at = { x: 202, y: 92 };
			box.setAttribute('x', f1(at.x - 13));
			box.setAttribute('y', f1(at.y - 5));
			woman.pose(standing(228, -1, 168, [{ at, pose: 'grip', d: 5, contact: 'remote' }, hanging], { head: 0.05 }));
		},
	};
};

/** The dose in water against the depth in см, 1 at the most. */
const dose = (x: number) => ((1 - Math.exp(-2.5 * x)) * Math.exp(-0.045 * x)) / 0.9135;
const medicine = (svg: SVGSVGElement): Drawing => {
	room(svg);
	mk(svg, 'path', { class: 'j-metal', d: `M8 14H76V40H64V46H48V40H26V${FLOOR}H8Z` });
	const beam = mk(svg, 'path', { class: 'j-beam', d: 'M54 46H58L74 132H38Z' });
	mk(svg, 'path', { class: 'j-metal', d: `M30 134H104V139H71V${FLOOR}H63V139H30Z` });
	mk(svg, 'rect', { class: 'j-water', x: 32, y: 74, width: 66, height: 60 });
	mk(svg, 'path', { class: 'j-line', d: 'M94 66V132' });
	const arm = mk(svg, 'path', { class: 'j-line' });
	const probe = mk(svg, 'circle', { class: 'j-spot', r: 3 });
	mk(svg, 'rect', { class: 'j-metal', x: 112, y: 0, width: 14, height: FLOOR });
	desk(svg, 134, 74);
	mk(svg, 'rect', { class: 'j-dark', x: 138, y: 54, width: 52, height: 46, rx: 3 });
	mk(svg, 'path', { class: 'j-metal', d: 'M160 100h8v6h8v4h-24v-4h8Z' });
	const curve = mk(svg, 'path', { class: 'j-curve' });
	chair(svg, 239, -1, 133);
	const man = person(svg, { H: 178, shirt: 'hm-gold', dir: -1, name: 'medical physicist' });
	const DEPTH = 28; // см
	const Y = (x: number) => 75 + 2 * x; // the depth in the tank, 2 px per см
	return {
		period: 9,
		draw: (t) => {
			const x = DEPTH * clamp((t - 0.8) / 5.7, 0, 1) * (1 - part(t, 8, 9));
			const y = Y(x);
			arm.setAttribute('d', `M94 ${f1(y)}H58`);
			probe.setAttribute('cx', '56');
			probe.setAttribute('cy', f1(y));
			const on = t > 0.5 && t < 7;
			beam.setAttribute('visibility', on ? 'visible' : 'hidden');
			const seen = t < 8 ? x : 0;
			const n = Math.max(1, Math.round((60 * seen) / DEPTH));
			curve.setAttribute('d', poly(Array.from({ length: n + 1 }, (_, i) => ({ x: 143 + (42 * i) / 60, y: 95 - 35 * dose((DEPTH * i) / 60) }))));
			man.pose(sitting(237, -1, 178, [{ at: { x: 204, y: 107 }, pose: 'flat', dir: Math.PI - 0.05, contact: 'desk' }, { at: { x: 202, y: 107 }, pose: 'flat', dir: Math.PI - 0.05, contact: 'desk' }]));
		},
	};
};

const data = (svg: SVGSVGElement): Drawing => {
	room(svg);
	desk(svg, 122, 150);
	mk(svg, 'rect', { class: 'j-dark', x: 158, y: 26, width: 112, height: 74, rx: 4 });
	mk(svg, 'path', { class: 'j-metal', d: 'M208 100h12v6h12v4h-36v-4h12Z' });
	const [x0, y0, w] = [166, 92, 96];
	const peak = (k: number) => 16 + 38 * Math.exp(-(((k - 0.55) / 0.09) ** 2) / 2);
	let seed = 7;
	const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
	const dots = Array.from({ length: 40 }, (_, i) => ({ k: (i + 0.5) / 40, late: rnd(), c: mk(svg, 'circle', { class: 'j-dot', cx: f1(x0 + (w * (i + 0.5)) / 40), cy: f1(y0 - peak((i + 0.5) / 40) - 12 * rnd()), r: 1.9 }) }));
	const curve = mk(svg, 'path', { class: 'j-curve', d: poly(Array.from({ length: 97 }, (_, i) => ({ x: x0 + i, y: y0 - peak(i / 96) }))), pathLength: 1, 'stroke-dasharray': '1 1' });
	mk(svg, 'rect', { class: 'j-metal', x: 128, y: 107, width: 26, height: 3, rx: 1 });
	chair(svg, 98, 1, 133);
	const woman = person(svg, { H: 166, shirt: 'hm-red', hair: 'pony', name: 'programmer' });
	return {
		period: 9,
		draw: (t) => {
			const gone = part(t, 8.3, 9);
			for (const d of dots) d.c.setAttribute('opacity', (part(t, 1.4 + d.late * 2, 1.7 + d.late * 2) * (1 - gone)).toFixed(2));
			curve.setAttribute('stroke-dashoffset', (1 - part(t, 3.4, 5.4)).toFixed(3));
			curve.setAttribute('opacity', (t > 3.4 ? 1 - gone : 0).toFixed(2));
			const tap = (p: number) => (t < 3 ? 1.2 * Math.max(0, Math.sin(2 * Math.PI * (2 * t + p))) : 0);
			const key = (x: number, p: number): HandTarget => ({ at: { x, y: 106 - tap(p) }, pose: 'flat', dir: 0.1, contact: 'keys' });
			woman.pose(sitting(100, 1, 166, [key(136, 0), key(138, 0.5)]));
		},
	};
};

const laser = (svg: SVGSVGElement): Drawing => {
	room(svg);
	mk(svg, 'path', { class: 'j-metal', d: `M96 112H274V119H262V${FLOOR}H254V119H116V${FLOOR}H108V119H96Z` });
	mk(svg, 'path', { class: 'j-dark', d: 'M226 80H270V100H264V112H258V100H238V112H232V100H226Z' });
	const [axis, lens, focus, half] = [90, 196, 70, 7];
	const light = mk(svg, 'path', { class: 'j-light' });
	mk(svg, 'path', { class: 'j-glass', d: `M${lens} ${axis - 14}Q${lens + 7} ${axis} ${lens} ${axis + 14}Q${lens - 7} ${axis} ${lens} ${axis - 14}Z` });
	mk(svg, 'path', { class: 'j-line', d: `M${lens} ${axis + 14}V112` });
	const screen = mk(svg, 'g');
	mk(screen, 'path', { class: 'j-metal', d: `M-2 ${axis - 18}H2V108H9V112H-9V108H-2Z` });
	mk(svg, 'circle', { class: 'j-dark', cx: 160, cy: 36, r: 24 });
	text(svg, 192, 41, 'пятно');
	const spot = mk(svg, 'circle', { class: 'j-spot', cx: 160, cy: 36 });
	const man = person(svg, { H: 176, shirt: 'hm-green', name: 'engineer' });
	return {
		period: 8,
		draw: (t) => {
			const x = 119 + 9 * Math.sin((2 * Math.PI * t) / 8);
			screen.setAttribute('transform', `translate(${f1(x)} 0)`);
			const r = (half * (x - (lens - focus))) / focus; // signed: behind the focus the cone is turned over
			light.setAttribute('d', `M226 ${axis - half}H${lens}L${f1(x)} ${f1(axis - r)}V${f1(axis + r)}L${lens} ${axis + half}H226Z`);
			spot.setAttribute('r', f1(Math.max(1.2, Math.abs(r) * 14)));
			man.pose(standing(93, 1, 176, [{ at: { x: x - 2, y: 101 }, pose: 'grip', d: 4, dir: 0.1, contact: 'screen' }, hanging], { lean: 0.14, head: 0.1 }));
		},
	};
};

const school = (svg: SVGSVGElement): Drawing => {
	room(svg);
	mk(svg, 'rect', { class: 'j-board', x: 96, y: 12, width: 124, height: 58 });
	mk(svg, 'path', { class: 'j-chalk--line', d: 'M112 24h20M122 24l12 34' });
	mk(svg, 'circle', { cx: 135, cy: 60, r: 3.5, fill: 'hsl(50, 30%, 92%)' });
	text(svg, 152, 46, 'T, l, g', { class: 'j-chalk' });
	desk(svg, 118, 74, 118);
	mk(svg, 'path', { class: 'j-line', d: 'M134 118V74H164', style: 'stroke-width: 2.4' });
	const thread = mk(svg, 'path', { class: 'j-line', style: 'stroke-width: 1' });
	const bob = mk(svg, 'circle', { class: 'j-bob', r: 4.6 });
	desk(svg, 62, 36, 118);
	chair(svg, 38, 1, 135);
	const girl = person(svg, { H: 158, age: 'teen', shirt: 'hm-gold', hair: 'pony', name: 'pupil' });
	const man = person(svg, { H: 178, shirt: 'hm-blue', dir: -1, name: 'teacher' });
	const L = 60 * S;
	const T = 2 * Math.PI * Math.sqrt(0.6 / 9.8);
	return {
		period: 6 * T,
		draw: (t) => {
			const a = 14 * DEG * Math.cos((2 * Math.PI * t) / T);
			const p = { x: 162 + L * Math.sin(a), y: 75 + L * Math.cos(a) };
			thread.setAttribute('d', `M162 75L${f1(p.x)} ${f1(p.y)}`);
			bob.setAttribute('cx', f1(p.x));
			bob.setAttribute('cy', f1(p.y));
			girl.pose(sitting(40, 1, 158, [{ at: { x: 72, y: 115 }, pose: 'flat', dir: 0.05, contact: 'desk' }, { at: { x: 74, y: 115 }, pose: 'flat', dir: 0.05, contact: 'desk' }], { head: 0.05 }, 'teen'));
			man.pose(standing(238, -1, 178, [{ arm: [Math.PI - 0.35, 0.35], pose: 'point' }, hanging], { head: 0.08 }));
		},
	};
};

export const JOBS: Record<JobPic, (svg: SVGSVGElement) => Drawing> = { atom, space, medicine, data, laser, school };

/**
 * A project of one's own: the pupil measures the period of a pendulum of 25, 50, 75 and 100 см, each point of the graph is a true value
 * T = 2π√(l/g) (1,00, 1,42, 1,74 and 2,01 с), and the pendulum swings with that very period. Two swings for every length.
 */
export const project = (svg: SVGSVGElement): Drawing => {
	const [K, top] = [0.82, 24]; // px per см of the thread; the hook
	const lengths = [25, 50, 75, 100];
	const period = (l: number) => 2 * Math.PI * Math.sqrt(l / 980);
	const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((s, l) => s + 2 * period(l) + 1, 0));
	const all = starts[3] + 2 * period(100) + 3;
	mk(svg, 'rect', { class: 'j-wall', width: 280, height: FLOOR });
	mk(svg, 'rect', { class: 'j-floor', y: FLOOR, width: 280, height: 170 - FLOOR });
	mk(svg, 'path', { class: 'j-line', d: `M66 ${FLOOR}V18H104M54 ${FLOOR}h24`, style: 'stroke-width: 3' });
	const thread = mk(svg, 'path', { class: 'j-line', style: 'stroke-width: 1' });
	const bob = mk(svg, 'circle', { class: 'j-bob', r: 5 });
	const [gx, gy] = [184, 136];
	mk(svg, 'rect', { class: 'j-dark', x: 160, y: 12, width: 114, height: 140, rx: 4 });
	mk(svg, 'path', { class: 'j-chalk--line', d: `M${gx} 34V${gy}H266` });
	text(svg, 168, 30, 'период', { class: 'j-chalk' });
	text(svg, 266, 149, 'длина', { class: 'j-chalk', 'text-anchor': 'end' });
	const at = (l: number) => ({ x: gx + 0.76 * l, y: gy - 44 * period(l) });
	const curve = mk(svg, 'path', { class: 'j-curve', d: poly(Array.from({ length: 51 }, (_, i) => at(2 * i))), pathLength: 1, 'stroke-dasharray': '1 1' });
	const dots = lengths.map((l) => mk(svg, 'circle', { class: 'j-dot', cx: f1(at(l).x), cy: f1(at(l).y), r: 4 }));
	const boy = person(svg, { H: 160, age: 'teen', shirt: 'hm-red', name: 'pupil with a stopwatch' });
	const watch = mk(svg, 'g');
	mk(watch, 'circle', { class: 'j-metal', r: 4.5 });
	return {
		period: all,
		draw: (t) => {
			let i = lengths.length - 1;
			while (starts[i] > t) i--;
			const l = lengths[i];
			const swing = Math.min(t - starts[i], 2 * period(l));
			// in the last second before the next length the thread is made longer, the pendulum hangs still
			const next = i < 3 ? part(t, starts[i + 1] - 0.7, starts[i + 1] - 0.1) : part(t, all - 1.2, all - 0.2);
			const px = K * (l + ((i < 3 ? lengths[i + 1] : lengths[0]) - l) * next);
			const still = 1 - part(t, starts[i] + 2 * period(l), starts[i] + 2 * period(l) + 0.25);
			const a = 10 * DEG * Math.cos((2 * Math.PI * swing) / period(l)) * still;
			const p = { x: 102 + px * Math.sin(a), y: top - 6 + px * Math.cos(a) };
			thread.setAttribute('d', `M102 ${top - 6}L${f1(p.x)} ${f1(p.y)}`);
			bob.setAttribute('cx', f1(p.x));
			bob.setAttribute('cy', f1(p.y));
			dots.forEach((d, k) => d.setAttribute('opacity', (part(t, starts[k] + 2 * period(lengths[k]), starts[k] + 2 * period(lengths[k]) + 0.3) * (1 - part(t, all - 0.6, all))).toFixed(2)));
			curve.setAttribute('stroke-dashoffset', (1 - part(t, starts[3] + 2 * period(100) + 0.4, starts[3] + 2 * period(100) + 1.4)).toFixed(3));
			curve.setAttribute('opacity', (t > starts[3] + 2 * period(100) + 0.4 ? 1 - part(t, all - 0.6, all) : 0).toFixed(2));
			const hold = { x: 50, y: 92 };
			watch.setAttribute('transform', `translate(${hold.x} ${hold.y - 4})`);
			boy.pose(standing(24, 1, 160, [{ at: hold, pose: 'grip', d: 5, roll: ROLL.backViewer, contact: 'stopwatch' }, hanging], { head: 0.05 }, 'teen'));
		},
	};
};
