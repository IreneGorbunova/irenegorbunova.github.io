/**
 * «Погас свет» (NeboIntro.astro): a yard on an August night. A woman (166 см) and a girl of 10 (138 см) sit at a small table under a street lamp, 0,42 px per см. At 2,4 с the lamp and
 * all windows go out within 0,15 с; from 2,4 to 6 с the glow of the sky fades and the stars come out down to 5,5m; at 3,2 с both look up; at 4,4–5,2 с the girl raises an arm, points at
 * the sky and holds it until 8 с; at 9,6 с the light comes back.
 */
import { ANKLE_CM, ease, figure, reach, type FigurePose, type HandTarget } from '@components/people';
import { cycle, part } from './draw';

const T = 10;
const OUT = 2.4;
const S = 0.42;
const FL = 230; // the ground under the table
const SEAT = 205.5;

export const yard = (card: HTMLElement) => {
	const q = <E extends Element = SVGGElement>(s: string) => card.querySelector<E>(s)!;
	const lights = [...card.querySelectorAll<SVGElement>('[data-light]')];
	const stars = [...card.querySelectorAll<SVGElement>('[data-stars]')].map((g) => ({ g, V: +g.dataset.stars! }));
	const [glow, milky, people, town] = ['[data-glow]', '[data-milky]', '[data-people]', '[data-town]'].map((s) => q<SVGElement>(s));

	const seat = (x: number, H: number, dir: 1 | -1, hands: [HandTarget, HandTarget], head: number, lean: number): FigurePose => ({
		hip: { x, y: SEAT - 0.045 * H * S },
		lean,
		head,
		ankles: [{ x: x + dir * 0.255 * H * S, y: FL - ANKLE_CM.trainer * S }, { x: x + dir * 0.215 * H * S, y: FL - ANKLE_CM.trainer * S }],
		feet: [0, 0],
		planted: [true, true],
		hands,
	});
	const woman = figure(q('[data-woman]'), { s: S, H: 166, girth: 0.95, shirt: 'hm-green', hair: 'pony', name: 'woman' });
	const girl = figure(q('[data-girl]'), { s: S, H: 138, age: 'child', shirt: 'hm-red', hair: 'pony', dir: -1, name: 'girl' });
	const table = (x: number, dir: 1 | -1): HandTarget => ({ at: { x, y: 191.4 }, pose: 'flat', dir: dir > 0 ? 0.05 : Math.PI - 0.05 });
	const [WX, GX] = [155, 218];
	const w = (head: number, lean: number) => seat(WX, 166, 1, [table(177.5, 1), table(176, 1)], head, lean);
	const g = (near: HandTarget, head: number, lean: number) => seat(GX, 138, -1, [near, table(200, -1)], head, lean);
	const [wTalk, wUp] = [w(0.05, 0.06), w(-0.55, -0.02)];
	const rest = table(199.5, -1);
	const [gTalk, gUp] = [g(rest, 0.02, 0.05), g(rest, -0.55, -0.02)];
	const gPoint = g({ at: { x: 204.5, y: 174.5 }, pose: 'point', dir: Math.PI + 0.75 }, -0.58, -0.02);

	const paint = (t: number) => {
		// 1 while the light is on
		const on = t < 9 ? 1 - part(t, OUT, OUT + 0.15) : part(t, 9.6, 10);
		for (const l of lights) l.setAttribute('opacity', on.toFixed(2));
		const dark = t < 9 ? ease(part(t, OUT, 6)) : 1 - part(t, 9.6, 10);
		glow.setAttribute('opacity', (1 - dark).toFixed(3));
		milky.setAttribute('opacity', dark.toFixed(2));
		const limit = 2.5 + 3.1 * dark;
		for (const s of stars) s.g.setAttribute('opacity', part(limit, s.V - 0.25, s.V + 0.3).toFixed(2));
		people.style.filter = `brightness(${(0.58 + 0.36 * on).toFixed(2)})`;
		town.style.filter = `brightness(${(0.42 + 0.58 * on).toFixed(2)})`;
		woman(t < 7 ? reach(wTalk, wUp, part(t, 3.2, 4)) : reach(wUp, wTalk, part(t, 9.1, 9.9)));
		girl(t < 4.3 ? reach(gTalk, gUp, part(t, 3.2, 3.9)) : t < 7 ? reach(gUp, gPoint, part(t, 4.4, 5.2)) : t < 9 ? reach(gPoint, gUp, part(t, 8, 8.8)) : reach(gUp, gTalk, part(t, 9.1, 9.9)));
	};
	card.querySelector('[data-again]')!.addEventListener('click', cycle(card, T, paint));
	paint(7);
};
