/**
 * «Дуги на экране» (NeboIntro.astro): the veranda of a wooden house at a lake, latitude 60°, longitude 30° E, 15 August 2026 from 23:00 to 1:00, looking north. Two hours pass between 0,4 and
 * 8,4 с: the stars down to 4m turn counterclockwise by 30° around the pole, on the screen of the phone (16 см long, on a low tripod; the frame shows the screen 12 times larger) every star leaves its arc; Polaris stays a point. A boy (165 см)
 * on the step points at Polaris at 3–4 с and holds the arm until 7 с; his grandfather (174 см) in a chair sips from a mug once. 0,62 px per см; the people move in their own time.
 */
import { ANKLE_CM, attachAxis, figure, reach, type FigurePose, type HandTarget } from '@components/people';
import { julian, lstDeg, starColor, starR } from '../zvezdy-i-galaktiki/sky';
import { cycle, f1, mk, part } from './draw';
import { LAKE } from './scenestars';

const T = 10;
const RAD = Math.PI / 180;
const TURN = 30; // degrees in two hours
const S = 0.62;
const LST = lstDeg(julian(2026, 8, 15, 20), 30);
const POLE = { x: 206, y: 34 };
const K = 2; // px per degree: the horizon 60° under the pole
const SCREEN = { x: 288, y: 90, k: 1.15 };

export const lake = (card: HTMLElement) => {
	const q = <E extends Element = SVGGElement>(s: string) => card.querySelector<E>(s)!;
	// hour angle at 23:00: 0 over the pole, growing to the left
	const stars = LAKE.map(([ra, dec, V, bv]) => ({ r: 90 - dec, a: LST - ra, V, c: starColor(bv) }));
	const sky = mk(q('[data-sky]'), 'g');
	for (const s of stars) {
		const [x, y] = [-K * s.r * Math.sin(s.a * RAD), -K * s.r * Math.cos(s.a * RAD)];
		if (Math.hypot(x, y) < 260) mk(sky, 'circle', { cx: f1(x), cy: f1(y), r: (starR(s.V) * 1.1).toFixed(2), fill: s.c });
	}
	const arcs = stars.filter((s) => s.r * SCREEN.k < 76).map((s) => ({ ...s, p: mk(q('[data-arcs]'), 'path', { class: 'znl-arc', 'stroke-width': (0.55 + 0.35 * Math.max(0, 3.4 - s.V)).toFixed(2), style: `stroke:${s.c}` }) }));
	const at = (r: number, a: number) => `${f1(SCREEN.x - r * Math.sin(a * RAD))} ${f1(SCREEN.y - r * Math.cos(a * RAD))}`;

	const old = figure(q('[data-old]'), { s: S, H: 174, clothes: 'home', shirt: 'hm-blue', girth: 1.1, name: 'grandfather' });
	const boy = figure(q('[data-boy]'), { s: S, H: 165, age: 'teen', girth: 0.92, shirt: 'hm-gold', name: 'boy' });
	const [OX, FL] = [57, 191];
	const cup = (x: number, y: number, dir: number): HandTarget => ({ at: { x, y }, pose: 'grip', d: 7.5, dir });
	const sit = (near: HandTarget, head: number, lean: number): FigurePose => ({
		hip: { x: OX, y: 157 },
		lean,
		head,
		ankles: [{ x: OX + 27, y: FL - ANKLE_CM.lowshoe * S }, { x: OX + 22, y: FL - ANKLE_CM.lowshoe * S }],
		feet: [0, 0],
		planted: [true, true],
		hands: [near, { at: { x: OX + 22, y: 152 }, pose: 'relaxed', dir: 0.35 }],
	});
	const lap = sit(cup(OX + 27, 144, -0.1), -0.22, -0.02);
	const sip = sit(cup(OX + 12.5, 118.5, -0.5), -0.3, -0.03);
	const mug = q('[data-mug1]');

	const BX = 118;
	const step = (near: HandTarget, head: number, lean: number): FigurePose => ({
		hip: { x: BX, y: 186 },
		lean,
		head,
		ankles: [{ x: BX + 27, y: 215 - ANKLE_CM.trainer * S }, { x: BX + 22, y: 203 - ANKLE_CM.trainer * S }],
		feet: [0, 0],
		planted: [true, true],
		hands: [near, { at: { x: BX + 20, y: 179 }, pose: 'relaxed', dir: 0.4 }],
	});
	const [still, show] = [step({ at: { x: BX + 23, y: 177 }, pose: 'relaxed', dir: 0.4 }, -0.15, 0.12), step({ at: { x: BX + 26.5, y: 125.5 }, pose: 'point', dir: -0.87 }, -0.45, 0.02)];
	const rec = q<SVGElement>('[data-rec]');

	const paint = (t: number) => {
		const u = part(t, 0.4, 8.4);
		sky.setAttribute('transform', `translate(${POLE.x} ${POLE.y}) rotate(${(-TURN * u).toFixed(2)})`);
		for (const s of arcs) {
			const r = s.r * SCREEN.k;
			s.p.setAttribute('d', `M${at(r, s.a)}A${f1(r)} ${f1(r)} 0 0 0 ${at(r, s.a + TURN * u + 0.3)}`);
		}
		rec.setAttribute('opacity', t % 1 < 0.6 && u < 1 ? '1' : '0.25');
		const st = old(t < 6 ? reach(lap, sip, part(t, 4.6, 5.5)) : reach(sip, lap, part(t, 6.4, 7.3)));
		attachAxis(mug, st.grips[0]);
		boy(t < 6 ? reach(still, show, part(t, 3, 4)) : reach(show, still, part(t, 7, 7.9)));
		const fade = Math.min(1, part(t, 0, 0.4), 1 - part(t, 9.6, 10));
		sky.setAttribute('opacity', fade.toFixed(2));
		q('[data-arcs]').setAttribute('opacity', fade.toFixed(2));
	};
	card.querySelector('[data-again]')!.addEventListener('click', cycle(card, T, paint));
	paint(8);
};
