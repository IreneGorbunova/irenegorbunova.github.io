/**
 * Irina in a spacesuit, for a picture of her on the Moon. The body is the kit's winter figure with gloves and boots, the
 * jacket, the sleeves and the trousers in white; the hat and the scarf are hidden. Added here: a clear round helmet, so
 * that her face and curls are seen (the hair fills the helmet and does not hang down), the collar ring, a backpack with
 * the air, a control box on the chest and a badge with a white daisy on the near sleeve. Height, build, hair colors and
 * curls come from irina.ts.
 *
 * Use: `const p = irinaSuit(g, { s, dir })`, then `p(pose)` like the kit's figure(). The kit's colors
 * (PeopleStyles.astro) must be on the page.
 */
import { figure, type FigurePose, type FigureState } from './body';
import { P1, SKELETON, mk, type Pt } from './core';
import { IRINA, addStyles, curl, curly, type Lock } from './irina';

const CSS = `
.is-suit { --is-suit: hsl(40, 20%, 95%); --is-shade: hsl(220, 12%, 80%); }
.is-suit .pkw-coat { fill: var(--is-suit); stroke: var(--hm-line); }
.is-suit .pkw-sleeve, .is-suit .pkw-pants { stroke: var(--is-suit); fill: none; }
.is-suit .pkw-boot, .is-suit .pkw-glove, .is-suit .pkw-mitten { fill: var(--is-shade); }
.is-suit .pkw-cuff { fill: var(--is-suit); }
.is-suit .pkw-zip { opacity: 0.3; }
.is-suit :is(.pkw-hat, .pkw-hat-band, .pkw-pompom, .pkw-scarf, .pkw-hair) { display: none; }
.is-pack, .is-box, .is-ring { fill: var(--is-shade); stroke: var(--hm-line); stroke-width: 0.6; stroke-linejoin: round; }
.is-bubble { fill: hsla(205, 80%, 86%, 0.16); stroke: hsl(210, 40%, 92%); stroke-width: 0.9; }
.is-glint { fill: none; stroke: #fff; stroke-width: 1; stroke-linecap: round; opacity: 0.85; }
.is-brow { fill: none; stroke: var(--hm-line); stroke-width: 0.45; stroke-linecap: round; }
.is-badge { fill: hsl(213, 50%, 48%); stroke: var(--hm-line); stroke-width: 0.5; }
`;

// the hair in the helmet, in head radii around the head center: the cloud behind the head and the cap over the skull
const CLOUD: [number, number][] = [[0.62, -0.98], [0.2, -1.34], [-0.3, -1.45], [-0.82, -1.3], [-1.24, -0.95], [-1.5, -0.45], [-1.52, 0.12], [-1.42, 0.66], [-1.12, 1.12], [-0.62, 1.3], [-0.3, 0.95], [-0.42, 0.3]];
const CAP: [number, number][] = [[0.72, -0.86], [0.35, -1.24], [-0.12, -1.38], [-0.62, -1.3], [-1.05, -1.05], [-1.36, -0.66], [-1.46, -0.15], [-1.4, 0.4], [-0.95, 0.6], [-0.46, 0.3], [-0.38, -0.12], [-0.25, -0.42], [0.15, -0.55], [0.5, -0.56], [0.8, -0.6]];
// curl marks: [x, y, size, turn]
const CURLS = [[-0.35, -0.9, 0.8, 0.3], [-1.0, -0.35, 0.8, 2], [0.25, -0.92, 0.6, 4], [-1.0, 0.85, 0.6, 1.2], [-0.95, 0.15, 0.6, 3.4]];

export const irinaSuit = (g: SVGGElement, o: { s: number; dir?: 1 | -1; name?: string }) => {
	addStyles();
	if (!document.querySelector('style[data-irina-suit]')) {
		const st = document.createElement('style');
		st.dataset.irinaSuit = '';
		st.textContent = CSS;
		document.head.append(st);
	}
	const { H, girth } = IRINA;
	const dir = o.dir ?? 1;
	const fig = figure(g, { s: o.s, H, girth, clothes: 'winter', covering: 'glove', dir, name: o.name ?? 'irina-suit' });
	g.classList.add('is-suit');
	const root = g.firstElementChild as SVGGElement; // the kit's root group (mirrored for a person facing left)
	const sk = SKELETON.adult;
	const u = o.s * H;
	const W = 0.17 * u * girth; // the depth of the body, as the kit's winter clothes
	const L = (sk.shoulder + 0.03) * u; // hip joint to the top of the shoulders
	const r = sk.headR * u;

	// ---- the head: the hair, an earring, a brow (the kit leaves it to the hat) and the helmet
	const head = root.querySelector('.pkw-hat')!.parentNode as SVGGElement;
	const ear = head.querySelector('.pkw-ear')!;
	const R = (k: number) => (k * r).toFixed(2);
	const inHead = ([x, y]: number[]): Pt => ({ x: x * r, y: y * r });
	const locks = (pts: [number, number][], k: number) => curly(pts.map((q) => [inHead(q), k] as Lock));
	head.prepend(mk(head, 'path', { class: 'ir-hair-mass', d: locks(CLOUD, 0.3) }));
	ear.before(mk(head, 'path', { class: 'ir-hair-mass', d: locks(CAP, 0.24) }));
	ear.before(mk(head, 'path', { class: 'ir-hair-curl', d: CURLS.map(([x, y, z, a]) => curl(inHead([x, y]), z * r, a)).join(' ') }));
	mk(head, 'circle', { class: 'ir-earring', cx: R(-0.1), cy: R(0.47), r: R(0.15) });
	mk(head, 'path', { class: 'is-brow', d: `M${R(0.34)} ${R(-0.3)} Q${R(0.56)} ${R(-0.42)} ${R(0.8)} ${R(-0.32)}` });
	mk(head, 'circle', { class: 'is-bubble', cx: R(-0.08), cy: R(-0.08), r: R(1.95) });
	mk(head, 'path', { class: 'is-glint', d: `M${R(0.55)} ${R(-1.6)} Q${R(1.3)} ${R(-1.2)} ${R(1.55)} ${R(-0.45)}` });

	// ---- on the body: the backpack behind it (after the far arm and leg), the collar ring over the bottom of the helmet, the chest box
	const pack = mk(root, 'path', { class: 'is-pack' });
	root.querySelector('.pkw-far')!.after(pack);
	const ring = mk(root, 'path', { class: 'is-ring' });
	head.after(ring);
	const box = mk(root, 'path', { class: 'is-box' });
	root.querySelector('.pkw-scarf')!.before(box);
	// the badge on the near sleeve, drawn last
	const badge = mk(root, 'g', {});
	const D = 0.017 * u; // the daisy
	mk(badge, 'circle', { class: 'is-badge', r: (2.1 * D).toFixed(2) });
	for (let i = 0; i < 6; i++) mk(badge, 'circle', { class: 'ir-daisy', cx: (D * Math.cos((i * Math.PI) / 3)).toFixed(2), cy: (D * Math.sin((i * Math.PI) / 3)).toFixed(2), r: (0.58 * D).toFixed(2) });
	mk(badge, 'circle', { class: 'ir-daisy-c', r: (0.6 * D).toFixed(2) });

	const pose = (q: FigurePose): FigureState => {
		const st = fig.pose(q);
		const hip: Pt = { x: dir * q.hip.x, y: q.hip.y };
		const ax = Math.sin(q.lean);
		const ay = -Math.cos(q.lean);
		// a point of the body in root coordinates: `a` along the spine from the hip joint, `b` across it (to the front), px
		const at = (a: number, b: number): Pt => ({ x: hip.x + ax * a - ay * b, y: hip.y + ay * a + ax * b });
		const quad = (pts: Pt[]) => `M${pts.map(P1).join(' L')} Z`;
		pack.setAttribute('d', quad([at(0.05 * u, -0.45 * W), at(L, -0.45 * W), at(L, -0.5 * W - 0.1 * u), at(0.05 * u, -0.5 * W - 0.1 * u)]));
		box.setAttribute('d', quad([at(L - 0.12 * u, 0.42 * W), at(L - 0.05 * u, 0.44 * W), at(L - 0.05 * u, 0.44 * W + 0.035 * u), at(L - 0.12 * u, 0.42 * W + 0.035 * u)]));
		ring.setAttribute('d', quad([at(L - 0.012 * u, -0.46 * W), at(L + 0.024 * u, -0.42 * W), at(L + 0.024 * u, 0.5 * W), at(L - 0.012 * u, 0.52 * W)]));
		const [s0, e] = [st.shoulders[0], st.elbows[0]];
		badge.setAttribute('transform', `translate(${(dir * (s0.x + (e.x - s0.x) * 0.45)).toFixed(2)} ${(s0.y + (e.y - s0.y) * 0.45).toFixed(2)})`);
		return st;
	};
	return Object.assign(pose, { pose, id: fig.id, bones: fig.bones, u });
};
