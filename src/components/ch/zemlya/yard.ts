/**
 * «Тень в полдень» (EarthIntro.astro): three noons, 10/3 с each, the change of the season in 0,3 с. The girl (160 см, 0,33 px per см) walks the last meter to the chalk
 * line in 0,7 с, closes her step, looks along her shadow; in December she lifts an arm at 1,5 с of her part and her shadow does so too.
 * The shadow is drawn in centimeters (z along the height, e to the reader) and laid on the ground by z → z·ctg h to the north, e → 0,4 e down the picture.
 */
import { ANKLE_CM, ease, figure, mk, reach, walk, type FigureOpts, type FigurePose, type HandTarget } from '@components/people';
import { cycle } from '../teoriya-otnositelnosti/ui';
import { dayOf, DEG, noonHeight, sunAt } from './sun';

const T = 10;
const PART = T / 3;
const FADE = 0.3;
const S = 0.33; // px per см
const H = 160;
const X0 = 62; // the chalk line
const Y0 = 206; // the ground under her feet
const TREE = { x: 262, y: 188 };
const MOSCOW = 55.75;
const STEP = 17; // px, 52 см
const LOOKS: [string, [number, number], Partial<FigureOpts>, number, number][] = [
	['june', [6, 21], { clothes: 'indoor', shirt: 'hm-red', bare: true, shorts: true }, 88, ANKLE_CM.trainer],
	['september', [9, 23], { clothes: 'indoor', shirt: 'hm-green' }, 56, ANKLE_CM.trainer],
	['december', [12, 21], { clothes: 'winter', shirt: 'hm-red', gear: 'boot' }, 50, ANKLE_CM.boot],
];
const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/** The shadow in centimeters; the returned function puts it at x and moves the near arm from hanging (0) to lifted (1). */
const shade = (p: SVGGElement, cot: number, winter: boolean) => {
	const g = mk(p, 'g', { class: 'eai-shade', opacity: winter ? 0.42 : 0.5 });
	const wide = winter ? 1.25 : 1;
	mk(g, 'path', { d: 'M0 -8L81 -6M0 8L81 6', 'stroke-width': 13 * wide });
	mk(g, 'path', { d: 'M84 0H122', 'stroke-width': 27 * wide });
	mk(g, 'path', { d: 'M126 -15L74 -21', 'stroke-width': 9 * wide });
	mk(g, 'path', { d: 'M126 0H140', 'stroke-width': 10 });
	mk(g, 'ellipse', { cx: winter ? 151 : 149, cy: 0, rx: winter ? 14 : 11.5, ry: winter ? 13 : 10.5 });
	const arm = mk(g, 'path', { 'stroke-width': 9 * wide });
	return (up: number, x: number) => {
		g.setAttribute('transform', `matrix(${(cot * S).toFixed(4)} 0 0 ${(0.4 * S).toFixed(4)} ${x.toFixed(2)} ${Y0})`);
		const m = (a: number, b: number) => (a + (b - a) * up).toFixed(1);
		arm.setAttribute('d', `M126 15L${m(100, 130)} ${m(19, 42)}L${m(74, 160)} ${m(21, 48)}`);
	};
};

export const yard = (card: HTMLElement) => {
	const seasons = LOOKS.map(([id, [month, day], look, far, ankle]) => {
		const root = card.querySelector<SVGGElement>(`[data-season="${id}"]`)!;
		const h = noonHeight(MOSCOW, sunAt(dayOf(month, day)).dec) * DEG;
		const winter = id === 'december';
		const head = { x: X0, y: Y0 - 0.93 * H * S };
		root.querySelector('[data-sun]')!.setAttribute('transform', `translate(${(head.x - far * Math.cos(h)).toFixed(1)} ${(head.y - far * Math.sin(h)).toFixed(1)})`);
		const cot = 1 / Math.tan(h);
		// the birch throws its shadow the same way
		const ground = root.querySelector<SVGGElement>('[data-shade]')!;
		const tree = mk(mk(ground, 'g', { 'clip-path': 'url(#eai-ground)' }), 'g', { class: 'eai-shade', opacity: 0.3, transform: `matrix(${(cot * S).toFixed(4)} 0 0 ${(0.4 * S).toFixed(4)} ${TREE.x} ${TREE.y})` });
		mk(tree, 'path', { d: 'M0 0H560', 'stroke-width': 16 });
		if (!winter) for (const [z, e, r] of [[320, 10, 60], [400, -10, 62], [470, 12, 48], [540, 0, 32]]) mk(tree, 'ellipse', { cx: z, cy: e, rx: r, ry: r });
		const pose = figure(root.querySelector<SVGGElement>('[data-girl]')!, { s: S, H, age: 'teen', hair: 'pony', name: `girl-${id}`, ...look });
		return { root, pose, shadow: shade(ground, cot, winter), winter, ankle: ankle * S };
	});

	const hipY = Y0 - 0.505 * H * S;
	const paint = (t: number) => {
		seasons.forEach((q, i) => {
			const u = t - i * PART;
			const seen = i === 0 && t > T - FADE ? 1 : u < 0 || u > PART + (i === 2 ? 0 : FADE) ? 0 : i === 0 ? 1 : part(u, 0, FADE);
			q.root.setAttribute('opacity', seen.toFixed(2));
			q.root.style.display = seen ? '' : 'none';
			// out of sight the girl waits where she starts
			const v = !seen || (i === 0 && t > T - FADE) ? 0 : u;
			// two steps, then the far foot closes up
			const w = walk(2 * STEP * part(v, 0, 0.7), STEP, X0 - 2 * STEP, 0.045 * H * S);
			const close = part(v, 0.7, 1);
			const feet = w.feet.map((f) => ({ ...f }));
			if (close) feet[1] = { x: X0 - STEP + (STEP - 1.5) * ease(close), up: 2 * Math.sin(Math.PI * close), toe: 0, planted: close === 1, swing: close };
			const body = X0 - 2 * STEP - STEP / 2 + 2 * STEP * part(v, 0, 0.7) + (STEP / 2) * ease(close);
			const swing = v < 0.7 ? w.arm * 0.42 : w.arm * 0.42 * (1 - close);
			const arm = (a: number): HandTarget => ({ arm: [Math.PI / 2 - a, 0.18 + 0.25 * Math.max(0, a)], pose: 'relaxed' });
			const look = ease(part(v, 1.05, 1.5));
			const rest: FigurePose = {
				hip: { x: body, y: hipY + w.bob + 0.6 },
				lean: 0.04 * (1 - close) + 0.02,
				head: 0.34 * look,
				ankles: [{ x: feet[0].x, y: Y0 - q.ankle - feet[0].up }, { x: feet[1].x, y: Y0 - q.ankle - feet[1].up }],
				feet: [feet[0].toe, feet[1].toe],
				planted: [!!seen && feet[0].planted, !!seen && feet[1].planted],
				hands: [arm(swing), arm(-swing)],
			};
			const up = q.winter ? ease(part(v, 1.5, 2.1)) : 0;
			const wave = up === 1 ? 0.12 * Math.sin((v - 2.1) * 7) : 0;
			const lifted: FigurePose = { ...rest, hands: [{ arm: [-0.25 + wave * 0.4, 1.15 + wave], pose: 'open' }, rest.hands[1]] };
			q.pose(up ? reach(rest, lifted, part(v, 1.5, 2.1)) : rest);
			q.shadow(up, body);
		});
	};
	card.querySelector('[data-again]')!.addEventListener('click', cycle(card, T, paint));
	paint(9);
};
