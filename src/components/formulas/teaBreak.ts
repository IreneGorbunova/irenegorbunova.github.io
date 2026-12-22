/**
 * Irina (people/irina.ts) on a chair with a cup of tea: the picture beside «Готово!» when every card of a set was
 * remembered (CardDeck.astro). 1 unit = 1 см, the floor is y = 0, she faces left, toward the word. The steam rises all
 * the time; once in 9 s she raises the cup to her lips (0,9 s), sips (0,9 s) and lowers it (0,9 s). Runs only while visible.
 */
import { ANKLE_CM, ease, lerp, mk, type Pt } from '@components/people';
import { irina } from '@components/people/irina';
import { loop } from '@components/intro/scene';

const CSS = `
.tea-wood { fill: none; stroke: hsl(28, 42%, 46%); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.tea-wood--far { stroke: hsl(28, 40%, 34%); }
.tea-cup { fill: var(--ig-v); stroke: var(--hm-line); stroke-width: 0.8; stroke-linejoin: round; }
.tea-ear { fill: none; stroke: var(--ig-v); stroke-width: 1.8; }
.tea-steam { fill: none; stroke: var(--sl-color-gray-2); stroke-width: 1.3; stroke-linecap: round; }
`;

export const teaBreak = (svg: SVGSVGElement) => {
	const st = document.createElement('style');
	st.textContent = CSS;
	document.head.append(st);
	// the chair, behind her
	mk(svg, 'path', { class: 'tea-wood tea-wood--far', d: 'M-20 -41 V-2 M13 -41 V-2' });
	mk(svg, 'path', { class: 'tea-wood', d: 'M-24 -41 H18 M-23 -41 V-2 M17 -41 L20 -2 M18 -41 L25 -86' });
	const g = mk(svg, 'g', {});
	const she = irina(g, { s: 1, dir: -1, outfit: 'own', name: 'teacher with a cup of tea' });
	// the cup lies between the hands: over the far one, under the near one (her drawing is mirrored, so it is mirrored back)
	const between = mk(svg, 'g', { transform: 'scale(-1 1)' });
	g.querySelector('[data-hand="R"]')!.before(between);
	const cup = mk(between, 'g', {});
	mk(cup, 'path', { class: 'tea-ear', d: 'M-4.5 -2.6 Q-9.4 -3 -8.8 0.4 Q-8 3.4 -4 3.2' });
	mk(cup, 'path', { class: 'tea-cup', d: 'M-5.2 -5 H5.2 L4.4 4 Q4 5.6 2.4 5.6 H-2.4 Q-4 5.6 -4.4 4 Z' });
	const steam = [0, 1, 2].map(() => mk(svg, 'path', { class: 'tea-steam' }));
	const hip: Pt = { x: 0, y: -50 };
	const ankle = -ANKLE_CM.trainer;
	let t = 0;
	const draw = () => {
		const c = t % 9;
		const up = ease((c - 3) / 0.9) * (1 - ease((c - 4.8) / 0.9));
		const at: Pt = { x: lerp(-33, -19, up), y: lerp(-84, -108, up) };
		const tip = 0.35 * ease((c - 3.7) / 0.4) * (1 - ease((c - 4.6) / 0.4));
		const hold = { at, pose: 'grip', d: 8.5, dir: Math.PI + 0.1, roll: -Math.PI / 2, contact: 'cup' } as const;
		she.pose({
			hip,
			lean: -0.02 + 0.01 * Math.sin((2 * Math.PI * t) / 4.5),
			head: 0.1 - 0.06 * up,
			ankles: [{ x: -38, y: ankle }, { x: -46, y: ankle }],
			feet: [0, 0],
			planted: [true, true],
			hands: [hold, hold],
		});
		cup.setAttribute('transform', `translate(${at.x.toFixed(2)} ${at.y.toFixed(2)}) rotate(${((tip * 180) / Math.PI).toFixed(1)})`);
		steam.forEach((e, i) => {
			const k = (t / 3 + i / 3) % 1;
			const x = at.x + (i - 1) * 2.6;
			const y = at.y - 7 - 15 * k;
			e.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)} q${(2.4 * Math.cos(6 * k + i)).toFixed(1)} -3 0 -6 t0 -6`);
			e.setAttribute('opacity', (0.7 * Math.sin(Math.PI * k) * (1 - up)).toFixed(2));
		});
	};
	loop(svg, (dt) => {
		t += dt;
		draw();
		return true;
	});
	draw();
};
