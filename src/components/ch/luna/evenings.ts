/**
 * «Семь вечеров» (LunaIntro.astro): 20:00 on the days 3, 5, 7 … 15 after new moon, looking south from the latitude 55°, the Moon on the celestial equator. Elongation
 * day · 12,19°, hour angle 120° − elongation (at 20:00 the Sun is 120° past the south), place and turn of the disc from moon.ts, inSky. 1,85 px per
 * degree of azimuth, 3,1 px per degree of height; the disc is 17,5 px in radius, about 35 times too large. An evening lasts 1,2 с. Father (180 см) and daughter (122 см)
 * stand on the jetty hand in hand, 0,48 px per см; she points at the Moon of the 5th and the 11th day.
 */
import { ANKLE_CM, SKELETON, figure, reach, type FigurePose, type HandTarget } from '@components/people';
import { cycle } from '../teoriya-otnositelnosti/ui';
import { mk, f1, stars, clamp, ease } from './draw';
import { moonImage } from './moondisc';
import { phaseView } from './globe';
import { inSky, SYNODIC } from './moon';

const T = 10;
const STEP = 1.2;
const R = 17.5;
const SHORE = 160;
const S = 0.48;
const FLOOR = 226;
const RAD = Math.PI / 180;

export const evenings = (card: HTMLElement) => {
	const q = <E extends Element = SVGGElement>(s: string) => card.querySelector<E>(s)!;
	const MOONS = [3, 5, 7, 9, 11, 13, 15].map((day) => {
		const e = (360 * day) / SYNODIC;
		const p = inSky(120 - e);
		return { e, x: 167 + 1.85 * p.A, y: SHORE - 3.1 * p.h, turn: p.turn };
	});
	stars(q('[data-stars]'), 360, 120, 171, (x, y) => MOONS.every((m) => Math.hypot(m.x - x, m.y - y) > R + 4)).setAttribute('opacity', '0.7');
	const discs = MOONS.map((m) => {
		const v = phaseView(m.e);
		const d = moonImage(q('[data-moons]'), R, { ...v, ash: 0.2 * (v.ash ?? 0), sky: true }, { turn: m.turn, scale: 4 });
		d.at(m.x, m.y);
		return d.g;
	});
	// the path of light on the water under each Moon
	const paths = MOONS.map((m) => {
		const g = mk(q('[data-path]'), 'g', { stroke: 'hsl(48, 60%, 86%)', 'stroke-width': 1.6, 'stroke-linecap': 'round' });
		const lit = (1 - Math.cos(m.e * RAD)) / 2;
		return { g, lit, lines: Array.from({ length: 11 }, (_, i) => ({ y: 166 + i * 6.4, w: 3 + i * 1.5, e: mk(g, 'path') })), x: m.x };
	});

	const dad = figure(q('[data-dad]'), { s: S, H: 180, clothes: 'home', shirt: 'hm-blue', name: 'father' });
	const girl = figure(q('[data-girl]'), { s: S, H: 122, age: 'child', shirt: 'hm-red', hair: 'pony', name: 'daughter' });
	const HOLD = { x: 58.5, y: 187.4 };
	const stand = (x: number, H: number, foot: number, age: 'adult' | 'child', head: number, near: HandTarget, far: HandTarget): FigurePose => {
		const sk = SKELETON[age];
		const y = FLOOR - foot;
		return { hip: { x, y: y - (sk.thigh + sk.shin) * 0.995 * H * S }, lean: 0, head, ankles: [{ x: x + 2, y }, { x: x - 2, y }], feet: [0, 0], planted: [true, true], hands: [near, far] };
	};
	const DX = 52;
	const GX = 73;
	const dadPose = (head: number) => stand(DX, 180, ANKLE_CM.lowshoe * S, 'adult', head, { at: HOLD, pose: 'grip', d: 4, contact: 'daughter' }, { arm: [1.72, 0.25], pose: 'relaxed' });
	const footG = ANKLE_CM.trainer * S * (122 / 172);
	const shoulder = { x: GX, y: FLOOR - footG - (0.435 * 0.995 + 0.28) * 122 * S };
	const point = (m: { x: number; y: number }): HandTarget => {
		return { arm: [Math.atan2(m.y - shoulder.y, m.x - shoulder.x) + 0.06, 0.12], pose: 'point' };
	};
	const girlPose = (head: number, near: HandTarget) => stand(GX, 122, footG, 'child', head, near, { at: HOLD, pose: 'grip', d: 3, contact: 'father' });
	const down: HandTarget = { arm: [1.62, 0.25], pose: 'relaxed' };
	/** How far a head is thrown back to look at a Moon: the kit turns it by 40° at most. */
	const look = (x: number, y: number, m: { x: number; y: number }) => Math.max(-0.62, 0.75 * Math.atan2(m.y - y, Math.max(20, m.x - x)));

	const paint = (t: number) => {
		const gone = clamp((t - 9.6) / 0.4);
		const i = Math.min(6, Math.floor((t - 0.3) / STEP));
		MOONS.forEach((m, n) => {
			const at = 0.3 + n * STEP;
			const come = ease((t - at) / 0.5);
			const old = ease((t - at - STEP) / 0.6) * (n < 6 ? 1 : 0);
			const k = come * (1 - 0.55 * old) * (1 - gone);
			discs[n].setAttribute('opacity', k.toFixed(2));
			const p = paths[n];
			p.g.setAttribute('opacity', (come * (1 - old) * (1 - gone) * (0.18 + 0.5 * p.lit)).toFixed(2));
			if (k > 0 && old < 1)
				for (const [j, l] of p.lines.entries()) {
					const w = l.w * (0.75 + 0.25 * Math.sin(t * 2.4 + j * 1.9));
					const x = p.x + 1.6 * Math.sin(t * 1.7 + j * 2.3);
					l.e.setAttribute('d', `M${f1(x - w)} ${f1(l.y)}H${f1(x + w)}`);
				}
		});
		// the heads follow the newest Moon; on the days 5 and 11 she points
		const now = Math.max(0, i);
		const u = i < 0 ? 0 : (t - 0.3 - i * STEP) / 0.6;
		const prev = Math.max(0, now - 1);
		const mix = (x: number, y: number) => {
			const [a, b] = [look(x, y, MOONS[prev]), look(x, y, MOONS[now])];
			const h = a + (b - a) * ease(u);
			return h + (look(x, y, MOONS[0]) - h) * gone;
		};
		dad.pose(dadPose(mix(DX, FLOOR - 170 * S)));
		const head = mix(GX, FLOOR - 112 * S);
		const rest = girlPose(head, down);
		const arm = (n: number) => ease((t - 0.45 - n * STEP) / 0.5) * (1 - ease((t - 0.45 - (n + 1) * STEP - 0.25) / 0.5));
		const [a5, a11] = [arm(1), arm(4)];
		const [k, m] = a5 > 0 ? [a5, MOONS[1]] : [a11, MOONS[4]];
		girl.pose(k > 0 ? reach(rest, girlPose(head, point(m)), inverseEase(k)) : rest);
	};
	const again = cycle(card, T, paint);
	card.querySelector('[data-again]')!.addEventListener('click', again);
	paint(0);
};
/** reach() eases its time itself: the time at which it reaches the share k. */
const inverseEase = (k: number) => 0.5 - Math.sin(Math.asin(1 - 2 * k) / 3);
