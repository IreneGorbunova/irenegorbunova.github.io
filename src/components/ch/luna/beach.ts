/**
 * «Лодка на песке» (LunaIntro.astro): a sandy bay open to the east, the day of a full moon at the equinox. The sea stands as cos(2π(h − 12:25)/12:25): high at 12:25, 0:50 and
 * 13:15, low at 18:37 and 7:02. The clock runs unevenly: noon stands 1,4 с, six hours pass in 1,2–1,4 с, the low water of the evening, 18:15–19:00, takes 3,2 с. Sun and
 * Moon (declination 0, latitude 55°, moon.ts) rise in the east, on the left over the sea, and stand in the south, on the right; the Moon is in the south at 0:50. The woman (165 см)
 * and the boy (128 см), 0,42 px per см, move in their own time while the clock almost stands.
 */
import { ANKLE_CM, SKELETON, attachAxis, figure, reach, walk, type FigurePose, type HandTarget } from '@components/people';
import { cycle } from '../teoriya-otnositelnosti/ui';
import { mk, f1, stars, clamp, ease, poly } from './draw';
import { moonImage } from './moondisc';
import { phaseView } from './globe';
import { inSky } from './moon';

const T = 10;
const TIDE = 12 + 25 / 60;
const LOW = { x: 0, y: 121 }; // the edge of the water at low and at high tide, y on the screen
const HIGH = 197;
/** [second of the scene, hour of the clock] */
const CLOCK: [number, number][] = [[0, TIDE], [1.4, TIDE], [2.8, 18.25], [6, 19], [7.2, 2 * TIDE], [8.4, 2.5 * TIDE], [9.6, 3 * TIDE], [T, 3 * TIDE]];
const hour = (t: number) => {
	const i = Math.max(1, CLOCK.findIndex((c) => c[0] >= t));
	const [[t0, h0], [t1, h1]] = [CLOCK[i - 1], CLOCK[i]];
	const u = (t - t0) / (t1 - t0);
	return h0 + (h1 - h0) * (i === 3 ? u : ease(u)); // the evening runs evenly
};
type HSL = [number, number, number];
/** The light by the height of the Sun: [height, zenith, horizon, far sea, near sea, darkness over the shore]. */
const LIGHT: [number, HSL, HSL, HSL, HSL, number][] = [
	[-20, [230, 52, 9], [230, 44, 19], [228, 46, 15], [226, 46, 19], 0.56],
	[-9, [232, 44, 20], [262, 26, 42], [236, 34, 30], [226, 40, 32], 0.34],
	[0, [220, 46, 48], [338, 52, 74], [214, 42, 50], [204, 46, 50], 0.08],
	[14, [210, 68, 56], [198, 68, 82], [204, 66, 46], [190, 52, 58], 0],
	[35, [210, 74, 54], [200, 72, 80], [206, 72, 44], [188, 56, 58], 0],
];
const light = (h: number) => {
	const i = clamp(LIGHT.findIndex((l) => l[0] > h) - 1, 0, LIGHT.length - 2);
	const [a, b] = [LIGHT[i], LIGHT[i + 1]];
	const u = clamp((h - a[0]) / (b[0] - a[0]));
	const mix = (p: HSL, r: HSL) => {
		const d = ((r[0] - p[0] + 540) % 360) - 180;
		return `hsl(${(p[0] + d * u).toFixed(0)} ${(p[1] + (r[1] - p[1]) * u).toFixed(0)}% ${(p[2] + (r[2] - p[2]) * u).toFixed(0)}%)`;
	};
	return { colors: [mix(a[1], b[1]), mix(a[2], b[2]), mix(a[3], b[3]), mix(a[4], b[4])], dark: a[5] + (b[5] - a[5]) * u };
};
const S = 0.42;
const FLOOR = 219; // the sand under the feet
const COME = [2.7, 4.0]; // the walk, с
const SPEED = 118 * S; // px per second

export const beach = (card: HTMLElement) => {
	const q = <E extends Element = SVGGElement>(s: string) => card.querySelector<E>(s)!;
	const stops = [...card.querySelectorAll('#lni-sky stop, #lni-sea stop')];
	const night = stars(q('[data-stars]'), 360, 98, 181);
	const [sun, moonAt] = [q('[data-sun]'), q('[data-moon]')];
	const moon = moonImage(moonAt, 13, { ...phaseView(178), sky: true }, { turn: -35, scale: 5 });
	const place = (H: number) => {
		const p = inSky(H);
		return { x: 118 + (p.A + 90) * 2.3, y: 101 - 1.95 * p.h, h: p.h };
	};
	const glade = Array.from({ length: 9 }, () => mk(q('[data-glade]'), 'path', { stroke: 'hsl(48, 70%, 86%)', 'stroke-width': 1.4, 'stroke-linecap': 'round' }));
	for (const [x, y] of [[240, 212], [214, 226], [334, 229], [196, 212], [288, 233]]) mk(q('[data-shells]'), 'path', { transform: `translate(${x} ${y})`, d: 'M-2.2 1.2Q-2.4 -2 0 -2.2Q2.4 -2 2.2 1.2Z' });

	const woman = figure(q('[data-woman]'), { s: S, H: 165, dir: -1, shirt: 'hm-gold', hair: 'pony', name: 'woman' });
	const boy = figure(q('[data-boy]'), { s: S, H: 128, age: 'child', dir: -1, shirt: 'hm-green', name: 'boy' });
	const people = [q('[data-woman]'), q('[data-boy]'), q('[data-bucket]')];
	const shell = q('[data-shell]');
	const foot = (H: number) => ANKLE_CM.trainer * S * Math.min(1, H / 172);
	const way = SPEED * (COME[1] - COME[0]);

	/** Walking to the left; `d` is the way done, `x1` where the hip ends. */
	const going = (H: number, age: 'adult' | 'child', x1: number, d: number, step: number, near: (arm: number) => HandTarget, far: (arm: number) => HandTarget): FigurePose => {
		const sk = SKELETON[age];
		const w = walk(d - way, step, 0.5 * step, 0.045 * H * S);
		const y = FLOOR - foot(H);
		// at the end the feet stand together
		const settle = ease((d - way + 0.7 * step) / (0.7 * step));
		const ankle = (i: 0 | 1) => ({ x: x1 - w.feet[i].x * (1 - settle) + (i ? 2 : -2.4) * settle, y: y - w.feet[i].up * (1 - settle) });
		return {
			hip: { x: x1 + way - d, y: y - (sk.thigh + sk.shin) * 0.955 * H * S - w.bob * 0.5 },
			lean: 0.04,
			head: 0.12,
			ankles: [ankle(0), ankle(1)],
			feet: [w.feet[0].toe * (1 - settle), w.feet[1].toe * (1 - settle)],
			planted: [settle === 0 && w.feet[0].planted, settle === 0 && w.feet[1].planted],
			hands: [near(w.arm * (1 - settle)), far(-w.arm * (1 - settle))],
		};
	};
	// arms of a person that faces left: the angle of the upper arm is mirrored
	const swing = (arm: number): HandTarget => ({ arm: [Math.PI - (1.6 - 0.32 * arm), 0.3], pose: 'relaxed' });
	const carry = (): HandTarget => ({ arm: [Math.PI - 1.42, 0.16], pose: 'grip', d: 2.6 });
	const WX = 304;
	const BX = 264;
	const U = 128 * S; // the height of the boy
	const find = { x: BX - 0.2 * U, y: FLOOR - 1.4 };
	const yB = FLOOR - foot(128);
	const bend = (hand: HandTarget, drop: number, lean: number): FigurePose => ({
		hip: { x: BX + 0.15 * U * drop, y: yB - (0.415 - 0.216 * drop) * U },
		lean: 0.04 + lean,
		head: 0.12 + 0.2 * drop,
		ankles: [{ x: BX - 2.4, y: yB }, { x: BX + 2, y: yB }],
		feet: [0, 0],
		planted: [true, true],
		hands: [hand, { arm: [Math.PI - 1.42 + 0.1 * drop, 0.16], pose: 'grip', d: 2.6 }],
	});
	// the hanging hand at the end of the walk, as a point: reach() blends two points, not a point and an angle
	const grip = boy.pose(going(128, 'child', BX, way, 44 * S, swing, carry)).grips[0];
	const hang: HandTarget = { at: { x: grip.x, y: grip.y - 1 }, pose: 'relaxed', dir: grip.angle };
	const pick = bend({ at: find, pose: 'pinch', dir: Math.PI * 0.62, contact: 'shell' }, 1, 1.1);
	const lift = bend({ at: { x: BX - 0.17 * U, y: yB - 0.4 * U }, pose: 'pinch', dir: Math.PI * 0.62, contact: 'bucket' }, 0, 0.1);

	const paint = (t: number) => {
		const h = hour(t);
		const level = Math.cos((2 * Math.PI * (h - TIDE)) / TIDE); // 1 high, −1 low
		const share = (1 + level) / 2;
		const s = place((h - 12) * 15);
		const l = light(s.h);
		stops.forEach((e, i) => e.setAttribute('stop-color', l.colors[i]));
		night.setAttribute('opacity', clamp((-s.h - 6) / 10).toFixed(2));
		sun.setAttribute('transform', `translate(${f1(s.x)} ${f1(s.y)})`);
		sun.setAttribute('opacity', s.h > -5 && ((h % 24) < 13.5) ? '1' : '0');
		const m = place(((h - 2 * TIDE) * 360) / (2 * TIDE));
		moon.at(m.x, m.y);
		moonAt.setAttribute('opacity', m.h > -7 && h < 2.4 * TIDE ? (0.85 + 0.15 * clamp(-s.h / 8)).toFixed(2) : '0');
		q('[data-night]').setAttribute('opacity', (0.8 * l.dark).toFixed(2));

		// the edge of the water, with small waves that run up the sand
		const edge = LOW.y + (HIGH - LOW.y) * share;
		const line = Array.from({ length: 25 }, (_, i) => {
			const x = i * 15;
			return [x, edge + 7 * Math.sin(x / 70 + 0.6) - 0.025 * x + 1.5 * Math.sin(x / 23 + t * 2.6) + 1.6 * Math.sin(t * 2.2)] as [number, number];
		});
		q('[data-sea]').setAttribute('d', `${poly(line)}V101H0Z`);
		q('[data-foam]').setAttribute('d', poly(line));
		q('[data-foam]').setAttribute('opacity', (0.85 - 0.45 * l.dark).toFixed(2));
		// after the first high water the sand stays wet up to its line
		q('[data-wet]').setAttribute('d', `${poly(line.map(([x]) => [x, HIGH + 2 + 7 * Math.sin(x / 70 + 0.6) - 0.025 * x]))}V101H0Z`);
		// the path of moonlight on the sea
		const lit = m.h > 0 && h < 2.4 * TIDE ? clamp(m.h / 4) * clamp((4 - s.h) / 10) : 0;
		glade.forEach((e, i) => {
			const y = 104 + i * i * 0.75 + i * 2.6;
			const w = (3 + i * 1.5) * (0.75 + 0.25 * Math.sin(t * 2.7 + i * 1.8));
			e.setAttribute('d', y < edge - 6 ? `M${f1(m.x - w + 1.5 * Math.sin(t * 1.9 + i))} ${f1(y)}h${f1(2 * w)}` : '');
			e.setAttribute('opacity', (0.75 * lit).toFixed(2));
		});

		// the boat floats while the water at its place is deep enough, else it lies on its side
		const [bx, by] = [166, 178];
		const float = clamp((edge - by + 1) / 12);
		const lie = 1 - ease(float);
		const rock = 2.2 * Math.sin(t * 2.3) * float;
		const boat = { x: bx, y: by + 2 - 5 * ease(float) + 0.9 * Math.sin(t * 2.9) * float, a: rock + 13 * lie };
		q('[data-boat]').setAttribute('transform', `translate(${f1(boat.x)} ${f1(boat.y)}) rotate(${f1(boat.a)})`);
		const a = (boat.a * Math.PI) / 180;
		const bow = { x: boat.x - 45 * Math.cos(a) + 19 * Math.sin(a), y: boat.y - 45 * Math.sin(a) - 19 * Math.cos(a) };
		q('[data-rope]').setAttribute('d', `M88 160Q${f1((88 + bow.x) / 2)} ${f1(Math.max(160, bow.y) + 10)} ${f1(bow.x)} ${f1(bow.y)}`);
		// the water in front of the floating hull
		const front = q('[data-front]');
		front.setAttribute('d', float > 0 ? `M${bx - 42} ${f1(by + 1)}Q${bx - 20} ${f1(by - 2.5)} ${bx} ${f1(by - 0.5)}T${bx + 45} ${by}L${bx + 34} ${by + 9}H${bx - 34}Z` : '');
		front.setAttribute('fill', l.colors[3]);
		front.setAttribute('opacity', (0.8 * ease(float)).toFixed(2));

		// the clock on the wall of the picture
		q('[data-hour]').setAttribute('transform', `rotate(${f1((h % 12) * 30)})`);
		q('[data-minute]').setAttribute('transform', `rotate(${f1((h % 1) * 360)})`);

		// the walk along the wet sand
		const here = clamp((t - COME[0]) / 0.35) * (1 - clamp((t - 5.75) / 0.35));
		for (const p of [...people, shell]) p.setAttribute('opacity', here.toFixed(2));
		if (here <= 0) {
			for (const p of [...people, shell]) p.style.visibility = 'hidden';
			// they wait at the edge of the picture, no foot on the ground
			for (const [who, H, age, x, step] of [[woman, 165, 'adult', WX, 56], [boy, 128, 'child', BX, 44]] as const) who.pose({ ...going(H, age, x, 0, step * S, swing, swing), planted: [false, false] });
			return;
		}
		for (const p of [...people, shell]) p.style.visibility = 'visible';
		const d = clamp((t - COME[0]) / (COME[1] - COME[0])) * way;
		const w = going(165, 'adult', WX, d, 56 * S, swing, swing);
		w.head = 0.12 + 0.18 * ease((t - 4) / 0.5);
		woman.pose(w);
		const b0 = going(128, 'child', BX, d, 44 * S, swing, carry);
		const stand = bend(hang, 0, 0);
		const pose = t < COME[1] + 0.05 ? b0 : t < 4.75 ? reach(stand, pick, (t - 4.05) / 0.6) : reach(pick, lift, (t - 4.8) / 0.6);
		const st = boy.pose(pose);
		attachAxis(q('[data-bucket]'), { ...st.grips[1], axis: { x: 0, y: -1 } });
		// the shell lies on the sand, then goes with the hand into the bucket
		const g = st.grips[0];
		const held = t > 4.7;
		const fall = clamp((t - 5.42) / 0.15); // let go, it drops into the bucket
		shell.setAttribute('transform', held ? `translate(${f1(g.x)} ${f1(g.y + 5 * fall)})` : `translate(${f1(find.x)} ${f1(find.y)})`);
		if (fall === 1) shell.style.visibility = 'hidden';
	};
	const again = cycle(card, T, paint);
	card.querySelector('[data-again]')!.addEventListener('click', again);
	paint(0);
};
