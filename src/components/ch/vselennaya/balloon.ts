/**
 * The opening scene «Шарик»: a boy (143 см) sits at the kitchen table and blows up a balloon with twelve dots of ink, a girl (133 см) points at two of them with
 * her pen. 3,64 px per см for the people and the balloon; the balloon grows from a radius of 5 см to 11 см in four breaths. The dots rest on the rubber: their
 * angles on the ball do not change, so all of them move apart in proportion; a dot of ink itself grows at most 1,3 times.
 * The loop, s: 0,8–7,2 four breaths (1,1 s each and a rest), 5–7,4 the girl points at the red dot, then at a far one, 7,4–9,4 he pinches the neck and both look,
 * 9,4–10,5 he lets the air out.
 */
import { figure, type FigurePose, type HandTarget } from '@components/people/body';
import { DEG, SKELETON, lerp, lerpPt, type Pt } from '@components/people/core';
import { ROLL, blendShape, handShape } from '@components/people/hand';
import { attach } from '@components/people/motion';
import { f1, glow, loop, mk, part, uid } from './draw';

const S = 3.64;
const T = 11;
const HIP = 284; // below the picture: the table hides the legs
const TABLE = 204;
const [BOY, GIRL] = [{ H: 143, x: 46, lean: 0.12 }, { H: 133, x: 330, lean: 0.1 }];
/** The dots: directions on the ball, x to the right, y down, toward the viewer the rest; the first one is red, the second the far one. */
const DOTS: Pt[] = [[0.42, 0.42], [-0.12, -0.72], [0.74, 0.1], [0.05, 0.16], [0.52, -0.4], [-0.46, -0.32], [-0.7, 0.08], [-0.34, 0.5], [0.02, 0.8], [0.2, -0.26], [0.36, 0.84], [-0.12, -0.12]].map(([x, y]) => ({ x, y }));

/** The radius of the balloon, см. */
const radius = (t: number) => {
	let r = 5;
	for (let i = 0; i < 4; i++) r += 1.5 * part(t, 0.8 + 1.6 * i, 1.9 + 1.6 * i);
	return r - 6 * part(t, 9.4, 10.5);
};
/** How hard he blows, 0 … 1. */
const puff = (t: number) => Math.max(...[0, 1, 2, 3].map((i) => part(t, 0.55 + 1.6 * i, 0.85 + 1.6 * i) * (1 - part(t, 1.7 + 1.6 * i, 2 + 1.6 * i))));

export const balloon = (card: HTMLElement) => {
	const svg = card.querySelector<SVGSVGElement>('svg')!;
	// the kitchen
	mk(svg, 'rect', { class: 'bl-wall', width: 360, height: 240 });
	mk(svg, 'path', { class: 'bl-tile', d: `${Array.from({ length: 9 }, (_, i) => `M${20 + i * 40} 132V204`).join('')}M0 132H360M0 168H360` });
	const id = uid('window');
	mk(mk(svg, 'clipPath', { id }), 'rect', { x: 118, y: 14, width: 124, height: 100 });
	const view = mk(svg, 'g', { 'clip-path': `url(#${id})` });
	mk(view, 'rect', { class: 'bl-sky', x: 118, y: 14, width: 124, height: 100 });
	mk(view, 'path', { class: 'bl-cloud', d: 'M136 46q2-11 14-9 6-10 17-4 10-1 10 9 7 1 6 7h-46q-6 0-1-3z' });
	mk(view, 'path', { class: 'bl-green', d: 'M112 98q18-18 38-8 14-16 36-6 24-14 40 2 10-4 22 4v34H112z' });
	mk(svg, 'path', { class: 'bl-frame', d: 'M118 14h124v100H118zM180 14v100' });
	mk(svg, 'rect', { class: 'bl-sill', x: 110, y: 114, width: 140, height: 7, rx: 2 });
	mk(svg, 'path', { class: 'bl-chair', d: 'M12 240V120M348 240V128' });

	const back = mk(svg, 'g'); // the fingers behind the neck of the balloon
	const ball = mk(svg, 'g');
	const boyG = mk(svg, 'g');
	const cheekG = mk(svg, 'g');
	const penG = mk(svg, 'g');
	const girlG = mk(svg, 'g');
	const boy = figure(boyG, { s: S, H: BOY.H, age: 'child', shirt: 'hm-green', name: 'boy with the balloon' });
	const girl = figure(girlG, { s: S, H: GIRL.H, age: 'child', shirt: 'hm-red', hair: 'pony', dir: -1, name: 'girl with the pen' });
	for (const i of [0, 1] as const) boy.backLayer(i, back);

	// the balloon: the rubber around (0, 0), its neck to the left
	const shade = uid('rubber');
	const g = mk(svg, 'radialGradient', { id: shade, cx: 0.36, cy: 0.28, r: 0.8 });
	for (const [o, c] of [[0, 'bl-b0'], [0.45, 'bl-b1'], [1, 'bl-b2']]) mk(g, 'stop', { offset: o, class: c });
	const neck = mk(ball, 'path', { class: 'bl-neck bl-rubber' });
	const rubber = mk(ball, 'ellipse', { class: 'bl-rubber', fill: `url(#${shade})` });
	const inks = DOTS.map((_, i) => mk(ball, 'circle', { class: `bl-ink${i ? '' : ' is-red'}` }));
	const shine = glow(ball, 10, 'white', 0.5);
	const cheek = mk(cheekG, 'ellipse', { class: 'bl-cheek' });
	// the pen, x along the fingers, its tip ahead
	mk(penG, 'path', { class: 'bl-pen', d: 'M-12 -2.2H26l7 1.4v1.6l-7 1.4H-12z' });
	mk(penG, 'path', { class: 'bl-cap', d: 'M-21 -2.8h12v5.6h-12q-2.4-2.8 0-5.6z' });
	// the table stands before them
	mk(svg, 'rect', { class: 'bl-table', y: TABLE, width: 360, height: 12 });
	mk(svg, 'rect', { class: 'bl-edge', y: TABLE + 12, width: 360, height: 24 });
	mk(svg, 'path', { class: 'bl-mug', d: 'M128 180h20v22q0 2-2 2h-16q-2 0-2-2z' });
	mk(svg, 'path', { d: 'M148 185q9 0 9 7t-9 7', fill: 'none', stroke: 'hsl(8, 62%, 58%)', 'stroke-width': 3 });

	const k = SKELETON.child;
	/** A place on his head: x, y in radii of the head from its center, the face to +x. */
	const onHead = (hip: Pt, lean: number, head: number, x: number, y: number): Pt => {
		const u = S * BOY.H;
		const [a, b] = [k.headC * u, 0.1 * k.depth * u];
		const c = { x: hip.x + Math.sin(lean) * a + Math.cos(lean) * b, y: hip.y - Math.cos(lean) * a + Math.sin(lean) * b };
		const tilt = lean * 0.4 + head;
		const r = k.headR * u;
		return { x: c.x + r * (x * Math.cos(tilt) - y * Math.sin(tilt)), y: c.y + r * (x * Math.sin(tilt) + y * Math.cos(tilt)) };
	};
	const legs = (dir: 1 | -1): FigurePose['legs'] => [[dir > 0 ? 0.05 : Math.PI - 0.05, 85 * DEG], [dir > 0 ? 0.12 : Math.PI - 0.12, 85 * DEG]];
	const base = (hip: Pt) => ({ ankles: [hip, hip] as [Pt, Pt], feet: [0, 0] as [number, number] });
	const resting = blendShape(handShape('relaxed'), handShape('flat'), 0.8);

	const draw = (t: number) => {
		const blow = puff(t);
		const off = part(t, 7.3, 7.8) * (1 - part(t, 10.5, 10.9)); // the lips leave the balloon
		const lean = BOY.lean - 0.035 * off + 0.02 * blow;
		const head = 0.02 - 0.04 * blow + 0.06 * off;
		const hip = { x: BOY.x, y: HIP };
		// the neck of the balloon stays in the air where his lips are while he blows
		const lips = onHead(hip, BOY.lean, 0.02, 0.98, 0.56);
		const R = radius(t) * S;
		const hold = { x: lips.x + 7, y: lips.y + 0.5 };
		boy.pose({
			hip,
			lean,
			head,
			...base(hip),
			legs: legs(1),
			hands: [
				{ at: { x: hold.x + 1, y: hold.y + 1.5 }, pose: 'pinch', dir: -0.75, roll: -0.5, contact: 'neck' },
				{ at: { x: hold.x + 4, y: hold.y - 0.5 }, pose: 'pinch', dir: -0.5, roll: -0.7, contact: 'neck' },
			],
		});
		const c = onHead(hip, lean, head, 0.55, 0.43);
		const size = k.headR * S * BOY.H * (0.25 + 0.09 * blow);
		cheek.setAttribute('cx', f1(c.x));
		cheek.setAttribute('cy', f1(c.y));
		cheek.setAttribute('rx', f1(size));
		cheek.setAttribute('ry', f1(size * 0.92));
		cheek.setAttribute('opacity', part(blow, 0.05, 0.4).toFixed(2));
		// the balloon
		const x = lips.x + 15 + R * 1.02;
		const y = lips.y - 1;
		ball.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
		rubber.setAttribute('rx', f1(R * 1.03));
		rubber.setAttribute('ry', f1(R));
		const l = lips.x - x;
		neck.setAttribute('d', `M${f1(l)} -2.6V4.4L${f1(l + 9)} 3.2L${f1(-R * 0.86)} ${f1(R * 0.5)}V${f1(-R * 0.5)}L${f1(l + 9)} -1.6Z`);
		const ink = 2.5 * (1 + (0.3 * (R / S - 5)) / 6);
		const at = (d: Pt): Pt => ({ x: d.x * R * 1.03, y: d.y * R });
		DOTS.forEach((d, i) => {
			const p = at(d);
			inks[i].setAttribute('cx', f1(p.x));
			inks[i].setAttribute('cy', f1(p.y));
			inks[i].setAttribute('r', f1(i ? ink : ink * 1.35));
		});
		shine.setAttribute('transform', `translate(${f1(-0.36 * R)} ${f1(-0.42 * R)}) scale(${f1((R / 10) * 0.32)})`);
		// the girl: the pen rests over the table, then its tip stands before the red dot and before the far one
		const ghip = { x: GIRL.x, y: HIP };
		const [red, far] = [DOTS[0], DOTS[1]].map((d) => ({ x: x + at(d).x + 7, y: y + at(d).y + (d === DOTS[0] ? 4 : -1) }));
		const up = part(t, 4.6, 5.3) * (1 - part(t, 7.4, 8.1));
		const over = part(t, 6.1, 6.7);
		const tip = lerpPt(red, far, over);
		const dir = lerp(Math.PI + 0.5, Math.PI + 0.36, over);
		const grip = { x: tip.x - 33 * Math.cos(dir), y: tip.y - 33 * Math.sin(dir) };
		const rest = { x: 280, y: 187 };
		const way = lerpPt(rest, grip, up);
		const near: HandTarget = { at: { x: way.x - 16 * Math.sin(Math.PI * up), y: way.y }, pose: 'pinch', dir: lerp(Math.PI - 0.55, dir, up), roll: ROLL.palmCcw + 0.5, contact: 'pen' };
		const look = lerp(0.12, lerp(0.1, -0.06, over), up) - 0.03 * part(t, 7.6, 8.2);
		const st = girl.pose({
			hip: ghip,
			lean: lerp(GIRL.lean, GIRL.lean + 0.08, up),
			head: look,
			...base(ghip),
			legs: legs(-1),
			hands: [near, { at: { x: 236, y: TABLE - 1 }, pose: 'flat', shape: resting, dir: Math.PI, contact: 'table' }],
		});
		attach(penG, st.grips[0]);
	};

	let t = 0;
	const wake = loop(svg, (dt) => {
		t = (t + dt) % T;
		draw(t);
		return true;
	});
	card.querySelector('[data-again]')!.addEventListener('click', () => {
		t = 0;
		draw(0);
		wake();
	});
	draw(0);
};
