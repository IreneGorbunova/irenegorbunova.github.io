/**
 * «1 января» (EarthIntro.astro): the same game in two halves, 0,6 px per см, in coordinates of one half (0 … 177,5). 1–3 с the child (Moscow: a girl of 8, 128 см;
 * Sydney: a boy of 8, 128 см) puts a bucket or a straw hat on the figure of snow or sand (112 см); 3–5 с the parent (a father, 178 см; a mother, 166 см) adds
 * the nose, a carrot, or a shell; 5–6 с both draw back their hands; 6–9 с the child throws up both arms. 9,6–10 с the picture fades and starts again.
 */
import { ANKLE_CM, ease, figure, mk, reach, type FigureOpts, type FigurePose, type HandTarget, type Pt } from '@components/people';
import { cycle } from '../teoriya-otnositelnosti/ui';

const T = 10;
const S = 0.6;
const G = 206; // the ground
const MX = 92; // the middle of the figure
const BALLS = [15.5, 12, 9]; // radii, px
const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const lerp = (a: Pt, b: Pt, u: number): Pt => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });

const half = (root: SVGGElement, winter: boolean) => {
	const q = (s: string) => root.querySelector<SVGGElement>(s)!;
	const man = q('[data-man]');
	let y = G + 1;
	const centers = BALLS.map((r, i) => {
		y -= i ? r * 0.88 : r;
		const c = y;
		y -= r * 0.88;
		return c;
	});
	const top = centers[2] - BALLS[2];
	BALLS.forEach((r, i) => mk(man, 'circle', { class: 'eai-ball', cx: MX, cy: centers[i], r }));
	for (const x of [-1, 5]) mk(man, 'circle', { class: 'eai-coal', cx: MX + x, cy: centers[2] - 2.5, r: 1.3 });
	const mark = (x: number, cy: number) => (winter ? mk(man, 'circle', { class: 'eai-coal', cx: x, cy, r: 1.5 }) : mk(man, 'path', { class: 'eai-shell', d: `M${x} ${cy + 2.4}l-3 -3.6a3.2 3.2 0 0 1 6 0z` }));
	mark(MX + 5, centers[1] + 4.5);
	if (winter) mark(MX + 5, centers[1] - 3);

	// shadows: long ones from the low Sun on the right, short ones under a high Sun
	const shades = mk(q('[data-shades]'), 'g', { class: 'eai-shade', opacity: winter ? 0.16 : 0.28 });
	for (const [x, w] of [[24, 13], [58, 8], [MX, 15], [134, 9]])
		if (winter) mk(shades, 'path', { d: `M${x} ${G + 1}H${x - 170}`, 'stroke-width': w * 0.5 });
		else mk(shades, 'ellipse', { cx: x, cy: G + 1.5, rx: w * 1.15, ry: 3 });

	const [childX, parentX] = [64, winter ? 134 : 129];
	const [HC, HP] = [128, winter ? 178 : 166];
	const gear = (c: 'child' | 'parent'): Partial<FigureOpts> =>
		winter
			? { clothes: 'winter', gear: 'boot', shirt: c === 'child' ? 'hm-red' : 'hm-blue', hair: c === 'child' ? 'pony' : 'short' }
			: c === 'child'
				? { clothes: 'swim', shirt: 'hm-blue', hair: 'short' }
				: { clothes: 'indoor', shirt: 'hm-green', bare: true, shorts: true, hair: 'pony' };
	const child = figure(q('[data-child]'), { s: S, H: HC, age: 'child', name: winter ? 'girl-winter' : 'boy-beach', ...gear('child') });
	const parent = figure(q('[data-parent]'), { s: S, H: HP, dir: -1, name: winter ? 'father' : 'mother', ...gear('parent') });
	const ankle = (c: 'child' | 'parent') => S * (winter ? ANKLE_CM.boot : c === 'child' ? ANKLE_CM.barefoot : ANKLE_CM.trainer);

	const stand = (c: 'child' | 'parent', lean: number, head: number, hands: [HandTarget, HandTarget]): FigurePose => {
		const [x, H, dir] = c === 'child' ? [childX, HC, 1] : [parentX, HP, -1];
		const hip = c === 'child' ? 0.475 : 0.512;
		// the hips go back when the body leans forward
		return {
			hip: { x: x - dir * lean * 0.12 * H * S, y: G - hip * H * S },
			lean,
			head,
			ankles: [{ x: x + dir * 3, y: G - ankle(c) }, { x: x - dir * 3.5, y: G - ankle(c) }],
			feet: [0, 0],
			planted: [true, true],
			hands,
		};
	};

	// ---- the bucket or the hat: its middle, held on both sides
	const cap = mk(q('[data-thing]'), 'g');
	if (winter) mk(cap, 'path', { class: 'eai-bucket', d: 'M-7 -8H7L10 7H-10Z' });
	else {
		mk(cap, 'ellipse', { class: 'eai-straw', cx: 0, cy: 5, rx: 15, ry: 3.4 });
		mk(cap, 'path', { class: 'eai-straw', d: 'M-8 5Q-8 -8 0 -8T8 5Z' });
		mk(cap, 'path', { class: 'eai-ribbon', d: 'M-8 5.4Q-8 3 -7.6 1.4H7.6Q8 3 8 5.4Z' });
	}
	const home: Pt = { x: MX, y: top - (winter ? 4 : 2.5) };
	const chest: Pt = { x: childX + 19, y: G - 0.63 * HC * S };
	const above: Pt = { x: MX - 6, y: top - 10 };
	const capAt = (t: number) => (t < 1 ? chest : t < 2.2 ? lerp(chest, above, ease(part(t, 1, 2.2))) : lerp(above, home, ease(part(t, 2.2, 2.9))));
	const hold = (p: Pt): [HandTarget, HandTarget] => [
		{ at: { x: p.x - 6, y: p.y + 2 }, pose: 'flat', dir: -0.25 },
		{ at: { x: p.x - 5, y: p.y + 1 }, pose: 'flat', dir: -0.25 },
	];
	/** Hands as points, so a reach can pass from any pose to any other: hanging, thrown up (k shakes them). */
	const hang = (c: 'child' | 'parent'): [HandTarget, HandTarget] => {
		const [x, H, dir] = c === 'child' ? [childX, HC, 1] : [parentX, HP, -1];
		return [0.05, 0.09].map((d) => ({ at: { x: x + dir * d * H * S, y: G - 0.44 * H * S }, pose: 'relaxed' as const })) as [HandTarget, HandTarget];
	};
	const up = (a: number): Pt => ({ x: childX + 2 + 0.3 * HC * S * Math.cos(a), y: G - (0.75 + 0.3 * Math.sin(a)) * HC * S });
	const cheer = (k: number): [HandTarget, HandTarget] => [{ at: up(1.14 + k), pose: 'open' }, { at: up(0.84 + k), pose: 'open' }];
	const childAt = (t: number) => {
		const p = capAt(t);
		const u = part(t, 1, 2.9);
		const with_ = stand('child', 0.02 + 0.1 * ease(u), -0.12 * u, hold(p));
		if (t < 3) return with_;
		const calm = stand('child', 0, 0.02, hang('child'));
		if (t < 6) return reach(with_, calm, part(t, 3, 3.8));
		const joy = stand('child', -0.04, -0.2, cheer(0.09 * Math.sin((t - 6.6) * 8) * part(t, 6.6, 7)));
		return t < 8.6 ? reach(calm, joy, part(t, 6, 6.6)) : reach(joy, calm, part(t, 8.6, 9.3));
	};

	// ---- the carrot or the shell in the near hand of the parent
	const bit = mk(q('[data-thing]'), 'g');
	if (winter) mk(bit, 'path', { class: 'eai-carrot', d: 'M-6 -2.4L7 0L-6 2.4Z' }); // the thick end goes into the snow, the hand holds the thin one
	else mk(bit, 'path', { class: 'eai-shell', d: 'M0 2.6l-3.2 -3.9a3.4 3.4 0 0 1 6.4 0z' });
	const goal: Pt = winter ? { x: MX + 13, y: centers[2] + 1.5 } : { x: MX + 10, y: centers[1] - 3 };
	const ready: Pt = { x: parentX - 25, y: G - 0.6 * HP * S };
	const bitAt = (t: number) => lerp(ready, goal, ease(part(t, 3, 4.3)));
	const [near, other] = hang('parent');
	const parentAt = (t: number) => {
		const p = bitAt(t);
		const u = ease(part(t, 3, 4.3));
		const with_ = stand('parent', 0.04 + (winter ? 0.2 : 0.64) * u, 0.1 + 0.12 * u, [{ at: { x: p.x + (winter ? 5 : 3), y: p.y }, pose: 'pinch', dir: Math.PI - 0.35 - 0.2 * u }, other]);
		if (t < 4.8) return with_;
		return reach(with_, stand('parent', 0, 0.12, [near, other]), part(t, 4.8, 5.8));
	};
	return (t: number) => {
		child(childAt(t));
		parent(parentAt(t));
		const c = capAt(t);
		cap.setAttribute('transform', `translate(${c.x.toFixed(2)} ${c.y.toFixed(2)})`);
		const b = bitAt(t);
		bit.setAttribute('transform', `translate(${b.x.toFixed(2)} ${b.y.toFixed(2)})`);
	};
};

export const january = (card: HTMLElement) => {
	const halves = (['left', 'right'] as const).map((h) => half(card.querySelector<SVGGElement>(`[data-half="${h}"]`)!, h === 'left'));
	const all = card.querySelector<SVGGElement>('[data-all]')!;
	const lights = [...card.querySelectorAll<SVGCircleElement>('[data-light]')];
	const paint = (t: number) => {
		for (const f of halves) f(t);
		all.setAttribute('opacity', Math.min(part(t, 0, 0.35), 1 - part(t, 9.65, 10)).toFixed(2));
		for (const l of lights) l.setAttribute('opacity', (0.65 + 0.35 * Math.sin(t * Math.PI + (+l.dataset.light! * Math.PI) / 2)).toFixed(2));
	};
	card.querySelector('[data-again]')!.addEventListener('click', cycle(card, T, paint));
	paint(7.5);
};
