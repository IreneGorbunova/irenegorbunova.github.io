/**
 * Irina, as she appears in the textbook and on her home page: one look for every picture of her, drawn on top of the
 * people kit (body.ts) without changing it.
 *
 * Her look (from her photograph): an adult woman 175 см tall of a slim build (girth 0,94), long curly light-chestnut
 * hair below the shoulders, small gold earrings, no glasses. Two outfits:
 *   coat – a white lab coat: the kit's indoor clothes in white with a skirt to just above the knees drawn over the legs
 *          and the bottom of the body, and a soft bust line on the chest (the scientist of «Что изучает физика»);
 *   own  – her own clothes: a blue denim jacket worn open over a white top, small white daisies on the jacket, rolled
 *          cuffs, light trousers and the kit's light trainers.
 * The kit has only short hair and a pony tail, so the hair is drawn here: the part over the skull and the earring go
 * into the kit's head group and turn with the head; the part that hangs down the back is drawn behind the head and over
 * the back of the body, behind the near arm, and follows the head at every pose.
 *
 * Use: `const p = irina(g, { s, dir, outfit })` builds her into the <g> `g`; `p(pose)` (or `p.pose(pose)`) poses her
 * like the kit's figure() and returns the kit's FigureState. The kit's colors (PeopleStyles.astro) must be on the page;
 * her own colors are added to the page by this module once, as a <style data-irina> element.
 * Weightless: `hair: 'float'` spreads the curls to all sides of the head; the pose's `sway` (rad, growing with time) moves
 * them slowly. Only her arm in a picture: denimSleeve() puts the rolled cuff and the daisies on a bare sleeve.
 * In a spacesuit: irina-suit.ts, with the same hair colors and curls.
 */
import { P1, SKELETON, mk, type Pt } from './core';
import { figure, type FigurePose, type FigureState } from './body';

/** Her height (см) and build, as in every picture of her. */
export const IRINA = { H: 175, girth: 0.94 } as const;

export type IrinaOutfit = 'coat' | 'own';
export interface IrinaOpts {
	s: number; // px per см
	dir?: 1 | -1; // 1 faces right
	outfit: IrinaOutfit;
	hair?: 'hang' | 'float'; // float: on board a space station
	name?: string; // a name for the debug data
}

export type IrinaPose = FigurePose & { sway?: number }; // the phase of the floating hair, rad

// her colors; the coat follows the theme as the textbook's white things do, the own clothes are the same in both themes
const CSS = `
.ir-coat { fill: color-mix(in oklab, var(--sl-color-white) 88%, var(--ig-vx)); stroke: color-mix(in oklab, var(--sl-color-white) 88%, var(--ig-vx)); }
:root[data-theme='light'] .ir-coat { fill: hsl(220, 30%, 97%); stroke: hsl(220, 30%, 97%); }
.hm-shirt.ir-coat { stroke: var(--hm-line); }
.hm-limb.ir-coat { fill: none; }
.ir-denim { fill: hsl(213, 42%, 50%); stroke: hsl(213, 42%, 50%); }
.hm-shirt.ir-denim { stroke: var(--hm-line); }
.hm-limb.ir-denim { fill: none; }
.ir-cuff { fill: none; stroke: hsl(213, 40%, 40%); stroke-linecap: butt; }
.ir-top { fill: hsl(40, 30%, 96%); }
.ir-seam { fill: none; stroke: hsl(213, 45%, 34%); stroke-width: 0.6; stroke-linecap: round; stroke-linejoin: round; }
.ir-own .hm-limb.hm-pants { stroke: hsl(38, 24%, 84%); }
.ir-cuff-edge { fill: none; stroke: hsl(213, 45%, 26%); stroke-width: 0.8; }
.ir-daisy { fill: hsl(0, 0%, 99%); }
.ir-daisy-c { fill: hsl(45, 95%, 55%); }
.ir-fill { stroke: none; }
.ir-edge { fill: none; stroke: var(--hm-line); stroke-width: 0.7; stroke-linejoin: round; }
.ir-hair-mass { fill: hsl(32, 42%, 52%); stroke: var(--hm-line); stroke-width: 0.45; stroke-linejoin: round; }
.ir-hair-curl { fill: none; stroke: hsl(26, 42%, 32%); stroke-width: 0.35; stroke-linecap: round; }
.ir-earring { fill: hsl(45, 95%, 58%); stroke: hsl(38, 80%, 32%); stroke-width: 0.25; }
`;
export const addStyles = () => {
	if (document.querySelector('style[data-irina]')) return;
	const st = document.createElement('style');
	st.dataset.irina = '';
	st.textContent = CSS;
	document.head.append(st);
};

export type Lock = [Pt, number]; // a point of a hair outline (px) and the bulge of the curl to the next point

/** A closed outline through the points, each segment bulging away from the middle of the points like a curl. */
export const curly = (pts: Lock[]) => {
	const c = pts.reduce((a, [q]) => ({ x: a.x + q.x / pts.length, y: a.y + q.y / pts.length }), { x: 0, y: 0 });
	let d = `M${pts[0][0].x.toFixed(2)} ${pts[0][0].y.toFixed(2)}`;
	pts.forEach(([a, k], i) => {
		const b = pts[(i + 1) % pts.length][0];
		const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
		let n = { x: -(b.y - a.y), y: b.x - a.x };
		if (n.x * (m.x - c.x) + n.y * (m.y - c.y) < 0) n = { x: -n.x, y: -n.y };
		d += ` Q${(m.x + k * n.x).toFixed(2)} ${(m.y + k * n.y).toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
	});
	return `${d} Z`;
};
/** A small curl mark (an open loop) at q, `s` px across, turned by `a` rad. */
export const curl = (q: Pt, s: number, a: number) => {
	const R = (x: number, y: number) => `${(q.x + s * (x * Math.cos(a) - y * Math.sin(a))).toFixed(2)} ${(q.y + s * (x * Math.sin(a) + y * Math.cos(a))).toFixed(2)}`;
	return `M${R(-0.5, 0.1)} Q${R(-0.45, -0.5)} ${R(0.05, -0.45)} Q${R(0.5, -0.35)} ${R(0.3, 0.1)} Q${R(0.1, 0.4)} ${R(-0.1, 0.15)}`;
};
// the crown and the back of the head, in head radii, front to back (shared by the hanging hair and the hair over the skull)
const CROWN: [number, number][] = [[0.72, -0.92], [0.35, -1.3], [-0.12, -1.44], [-0.62, -1.38], [-1.05, -1.13], [-1.4, -0.76], [-1.6, -0.3], [-1.66, 0.2]];
// curls over the hanging hair: [across from the front edge to the back one, down from the back of the head in r, turn, size in r]
const MARKS = [
	[0.5, 0.5, 0.4, 0.7],
	[0.2, 1.1, 2.4, 0.6],
	[0.75, 1.3, 3.8, 0.65],
	[0.45, 1.9, 1.2, 0.7],
	[0.15, 2.5, 4.6, 0.55],
	[0.7, 2.6, 2.0, 0.6],
	[0.4, 3.2, 0.6, 0.6],
];
// daisies on the jacket: on the body [along the spine from the hip joint in u, across in W], on the sleeves [part of the
// way from the shoulder to the elbow, or from the elbow to the wrist when over 1]
const DAISY_BODY = [
	[0.21, -0.12],
	[0.06, 0.12],
];
const DAISY_ARM = [0.45, 1.5];

// floating hair: the locks around the head, front to back over the crown and down to the nape: [direction from the head center
// (degrees, 0 = where the face looks, −90 = the crown), length in head radii]
const FLOAT: [number, number][] = [[-60, 2.2], [-79, 2.5], [-97, 2.6], [-116, 2.9], [-134, 2.85], [-152, 3.15], [-170, 3.0], [172, 3.2], [154, 2.95], [137, 3.05], [120, 2.6]];

/** The color of her jacket, for a sleeve drawn by another module. */
export const DENIM = 'hsl(213, 42%, 50%)';
/** Her sleeve in a picture that shows only an arm (a sleeve in DENIM, wrist → elbow, `Lh` = the length of the hand, px): the cuff and
 * two daisies, drawn into `g`. `start` = where the sleeve starts, hand lengths from the wrist. */
export const denimSleeve = (g: SVGGElement, wrist: Pt, elbow: Pt, Lh: number, start = 0.38) => {
	addStyles();
	const l = Math.hypot(elbow.x - wrist.x, elbow.y - wrist.y);
	const v = { x: (elbow.x - wrist.x) / l, y: (elbow.y - wrist.y) / l };
	// a point of the sleeve: `a` from its start toward the elbow, `b` across, in hand lengths
	const at = (a: number, b: number): Pt => ({ x: wrist.x + (v.x * (start + a) - v.y * b) * Lh, y: wrist.y + (v.y * (start + a) + v.x * b) * Lh });
	mk(g, 'path', { class: 'ir-cuff', 'stroke-width': (0.64 * Lh).toFixed(1), d: `M${P1(at(0, 0))} L${P1(at(0.22, 0))}` });
	mk(g, 'path', { class: 'ir-cuff-edge', d: `M${P1(at(0.22, -0.31))} L${P1(at(0.22, 0.31))}` });
	for (const q of [at(0.42, -0.08), at(1.02, 0.12)]) {
		const R = 0.12 * Lh;
		for (let i = 0; i < 8; i++) mk(g, 'ellipse', { class: 'ir-daisy', rx: (0.62 * R).toFixed(2), ry: (0.34 * R).toFixed(2), transform: `translate(${P1(q)}) rotate(${i * 45}) translate(${(0.85 * R).toFixed(2)} 0)` });
		mk(g, 'circle', { class: 'ir-daisy-c', cx: q.x.toFixed(2), cy: q.y.toFixed(2), r: (0.42 * R).toFixed(2) });
	}
};

/** Builds Irina into `g` (see the header); returns the pose function. */
export const irina = (g: SVGGElement, o: IrinaOpts) => {
	addStyles();
	const { H, girth } = IRINA;
	const coat = o.outfit === 'coat';
	const dir = o.dir ?? 1;
	const sk = SKELETON.adult;
	const u = o.s * H;
	const r = sk.headR * u;
	const W = 0.15 * u * girth; // the depth of the body, as the kit's indoor clothes
	const p = figure(g, { s: o.s, H, girth, clothes: 'indoor', shirt: coat ? 'ir-coat' : 'ir-denim', dir, name: o.name ?? 'irina' });
	const kit = g.firstElementChild!; // the kit's root group (mirrored for a person facing left)
	if (!coat) kit.classList.add('ir-own');
	const headG = kit.querySelector<SVGGElement>(':scope > .hm-shirt ~ g')!; // the head, drawn after the body
	const before = (e: Element) => (kit.insertBefore(e, headG), e);
	const X = (q: Pt): Pt => ({ x: dir * q.x, y: q.y }); // caller ↔ root coordinates

	// ---- the clothes over the kit's body, behind the head and the near arm
	// coat: the skirt of the coat, from the waist to just above the knees, over the legs and the bottom of the coat's
	// body (filled like the coat, outlined on its sides and hem only, so the coat reads as one piece)
	const skirt = coat ? before(mk(kit, 'path', { class: 'ir-coat ir-fill' })) : null;
	const skirtEdge = coat ? before(mk(kit, 'path', { class: 'ir-edge' })) : null;
	// own: the white top in the open front of the jacket, the jacket's front edge and its collar
	const top = coat ? null : before(mk(kit, 'path', { class: 'ir-top ir-fill' }));
	const front = coat ? null : before(mk(kit, 'path', { class: 'ir-seam' }));
	// the bust: a soft curve on the front of the chest, filled and outlined like the coat or the top
	const bust = before(mk(kit, 'path', { class: coat ? 'ir-coat ir-fill' : 'ir-top ir-fill' }));
	const bustEdge = before(mk(kit, 'path', { class: 'ir-edge' }));
	const collar = coat ? null : before(mk(kit, 'path', { class: 'ir-denim ir-edge' }));
	const daisies = !coat ? before(mk(kit, 'g', {})) : null;
	const daisiesArm = daisies ? mk(kit, 'g', {}) : null; // over the near sleeve, drawn last

	// ---- the hair: the kit's short hair goes; the hanging part behind the head, the cap and the earring in the head
	headG.querySelector(':scope > .hm-hair')?.remove();
	const behind = before(mk(kit, 'g', { class: 'ir-hair' }));
	const hang = mk(behind, 'path', { class: 'ir-hair-mass' });
	const hangCurls = mk(behind, 'path', { class: 'ir-hair-curl' });
	{
		const inHead = (x: number, y: number): Pt => ({ x: x * r, y: y * r });
		// over the skull: the hair line on the forehead and above the ear, the ear stays free
		const cap: Lock[] = [
			...CROWN.map(([x, y]) => [inHead(x, y), 0.3] as Lock),
			[inHead(-1.45, 0.62), 0.3],
			[inHead(-0.82, 0.55), 0.15],
			[inHead(-0.42, 0.3), 0.1],
			[inHead(-0.36, -0.12), 0.1],
			[inHead(-0.25, -0.42), 0.12],
			[inHead(0.15, -0.55), 0.12],
			[inHead(0.5, -0.56), 0.1],
			[inHead(0.8, -0.62), 0.25],
		];
		const capG = mk(headG, 'g', { class: 'ir-hair' });
		headG.insertBefore(capG, headG.querySelector(':scope > .hm-ear'));
		mk(capG, 'path', { class: 'ir-hair-mass', d: curly(cap) });
		mk(capG, 'path', {
			class: 'ir-hair-curl',
			d: [curl(inHead(-0.35, -0.95), 0.8 * r, 0.3), curl(inHead(-1.0, -0.35), 0.8 * r, 2), curl(inHead(0.25, -0.95), 0.6 * r, 4)].join(' '),
		});
		mk(headG, 'circle', { class: 'ir-earring', cx: (-0.1 * r).toFixed(2), cy: (0.47 * r).toFixed(2), r: (0.15 * r).toFixed(2) });
	}
	// own: rolled cuffs over the ends of the sleeves (each right after its sleeve, under the hand)
	const cuffs = coat
		? []
		: [...kit.querySelectorAll<SVGPathElement>('path.hm-limb.ir-denim')].map((sleeve) => {
				const c = mk(kit, 'path', { class: 'ir-cuff', 'stroke-width': sleeve.getAttribute('stroke-width')! });
				sleeve.after(c);
				return c;
			});

	/**
	 * The hanging hair at the current head pose: it starts at the back of the head where the head puts it and then
	 * falls straight down, so a nod moves it without swinging it into the neck. It spreads to the bottom, ends about
	 * 4,4 r below the head center (the shoulders are 1,6 r below it) and keeps behind the neck (0,42 r behind the head
	 * center).
	 */
	const hairDown = () => {
		const m = headG.transform.baseVal.consolidate()!.matrix;
		const toKit = (x: number, y: number): Pt => ({ x: m.a * x * r + m.c * y * r + m.e, y: m.b * x * r + m.d * y * r + m.f });
		const B = toKit(-1.66, 0.62);
		const F = toKit(-0.42, 0.62);
		const yb = m.f + 4.4 * r;
		const rel = (q: Pt, dx: number, dy: number): Pt => ({ x: q.x + dx * r, y: q.y + dy * r });
		const back: Lock[] = [[-0.2, 0.6], [-0.42, 1.4], [-0.58, 2.2], [-0.55, 3.0]].map(([dx, dy]) => [rel(B, dx, dy), 0.36] as Lock);
		const [x0, x1] = [B.x - 0.45 * r, F.x + 0.15 * r];
		const bottom: Lock[] = [[0, -0.3], [0.22, 0.05], [0.45, -0.2], [0.68, 0.1], [0.9, -0.35]].map(([t, dy]) => [{ x: x0 + (x1 - x0) * t, y: yb + dy * r }, 0.45] as Lock);
		const fr: Lock[] = [[0.15, 2.6], [0.05, 1.8], [0, 1.0]].map(([dx, dy]) => [rel(F, dx, dy), 0.2] as Lock);
		hang.setAttribute(
			'd',
			curly([...CROWN.map(([x, y]) => [toKit(x, y), 0.3] as Lock), [B, 0.36], ...back, ...bottom, ...fr, [F, 0], [toKit(-0.2, -0.4), 0], [toKit(0.4, -0.7), 0]]),
		);
		hangCurls.setAttribute('d', MARKS.map(([t, k, a, z]) => curl({ x: F.x + (B.x - 0.18 * r * k - F.x) * t, y: B.y + k * r }, z * r, a)).join(' '));
	};

	/** The floating hair: a cloud of curly locks around the head, each swaying a little by itself. */
	const hairFloat = (sway: number) => {
		const m = headG.transform.baseVal.consolidate()!.matrix;
		const toKit = (x: number, y: number): Pt => ({ x: m.a * x * r + m.c * y * r + m.e, y: m.b * x * r + m.d * y * r + m.f });
		const pol = (deg: number, k: number) => toKit(k * Math.cos((deg * Math.PI) / 180), k * Math.sin((deg * Math.PI) / 180));
		const now = FLOAT.map(([d, k], i) => ({ d: (d > 0 ? d - 360 : d) + 5 * Math.sin(sway + 0.8 * i), k: k * (1 + 0.035 * Math.sin(sway + 1.7 * i)) }));
		const pts: Lock[] = [];
		now.forEach(({ d, k }, i) => {
			pts.push([pol(d + 8, 0.9 * k), 0.4], [pol(d + 1, k), 0.42]);
			const next = now[i + 1];
			pts.push([pol(d - 6.5, 0.9 * k), 0.15], [pol(next ? (d + next.d) / 2 : d - 9, next ? 0.4 * (k + next.k) : 1.9), 0.15]);
		});
		hang.setAttribute('d', curly([...pts, [toKit(-0.42, 0.75), 0], [toKit(-0.2, -0.4), 0], [toKit(0.5, -0.8), 0.1]]));
		hangCurls.setAttribute('d', now.flatMap(({ d, k }, i) => i % 2 ? [curl(pol(d + 1, 0.8 * k), 0.6 * r, d / 57 + i)] : [curl(pol(d + 1, 0.84 * k), 0.5 * r, d / 57 + i), curl(pol(d - 3, 0.6 * k), 0.6 * r, d / 57 + 2 * i)]).join(' '));
	};

	/** The clothes at pose q (st: where the kit put the joints). */
	const dress = (q: FigurePose, st: FigureState) => {
		const ax = Math.sin(q.lean);
		const ay = -Math.cos(q.lean);
		const hipK = X(q.hip);
		// a point of the body in root coordinates: `a` along the spine from the hip joint (u), `b` across it (W, to the front)
		const at = (a: number, b: number): Pt => ({ x: hipK.x + ax * a * u - ay * b * W, y: hipK.y + ay * a * u + ax * b * W });
		if (skirt && skirtEdge) {
			const knees = st.knees;
			const kf = Math.max(...knees.map((k) => dir * k.x)) * dir;
			const kb = Math.min(...knees.map((k) => dir * k.x)) * dir;
			const hemY = Math.max(knees[0].y, knees[1].y) - 0.035 * u;
			const [wb, wf, hf, hb] = [
				{ x: q.hip.x - dir * 0.5 * W, y: q.hip.y - 0.03 * u },
				{ x: q.hip.x + dir * 0.5 * W, y: q.hip.y - 0.03 * u },
				{ x: kf + dir * 0.07 * u, y: hemY },
				{ x: kb - dir * 0.08 * u, y: hemY + 0.01 * u },
			].map(X);
			skirt.setAttribute('d', `M${P1(wb)} L${P1(wf)} L${P1(hf)} L${P1(hb)} Z`);
			skirtEdge.setAttribute('d', `M${P1(wf)} L${P1(hf)} L${P1(hb)} L${P1(wb)}`);
		}
		if (top && front && collar) {
			// the top from the neckline down to the waist, between the front of the body and the jacket's open edge
			top.setAttribute('d', `M${P1(at(0.3, 0.06))} L${P1(at(0.3, 0.2))} Q${P1(at(0.295, 0.46))} ${P1(at(0.24, 0.46))} L${P1(at(0.12, 0.5))} L${P1(at(0.07, 0.5))} L${P1(at(0.07, 0.23))} L${P1(at(0.2, 0.2))} Z`);
			front.setAttribute('d', `M${P1(at(0.28, 0.05))} L${P1(at(0.2, 0.2))} L${P1(at(-0.06, 0.25))}`);
			collar.setAttribute('d', `M${P1(at(0.305, -0.3))} Q${P1(at(0.32, 0.0))} ${P1(at(0.3, 0.1))} L${P1(at(0.235, 0.22))} L${P1(at(0.26, 0.0))} Q${P1(at(0.275, -0.2))} ${P1(at(0.255, -0.36))} Z`);
		}
		const [c0, c1, c2, c3] = [at(0.265, 0.42), at(0.215, 0.7), at(0.16, 0.5), at(0.16, 0.2)];
		bust.setAttribute('d', `M${P1(c0)} Q${P1(c1)} ${P1(c2)} L${P1(c3)} L${P1(at(0.265, 0.2))} Z`);
		bustEdge.setAttribute('d', `M${P1(c0)} Q${P1(c1)} ${P1(c2)}`);
		if (cuffs.length) {
			// the far sleeve comes first in the drawing, the near one last; a cuff covers the last 0,035 u of the forearm
			const arms = [1, 0].map((i) => [X(st.elbows[i]), X(st.wrists[i])]);
			cuffs.forEach((c, k) => {
				const [e, w] = arms[k];
				const l = Math.hypot(w.x - e.x, w.y - e.y) || 1;
				const a = { x: w.x - ((w.x - e.x) / l) * 0.035 * u, y: w.y - ((w.y - e.y) / l) * 0.035 * u };
				c.setAttribute('d', `M${P1(a)} L${P1(w)}`);
			});
		}
		if (daisies) {
			const R = Math.max(0.011 * u, 0.7); // a daisy about 4 см across, never under 2 px so it shows at every size
			const daisy = (host: SVGGElement, c: Pt) => {
				for (let i = 0; i < 6; i++) {
					const ang = (i * Math.PI) / 3;
					mk(host, 'circle', { class: 'ir-daisy', cx: (c.x + R * Math.cos(ang)).toFixed(2), cy: (c.y + R * Math.sin(ang)).toFixed(2), r: (0.55 * R).toFixed(2) });
				}
				mk(host, 'circle', { class: 'ir-daisy-c', cx: c.x.toFixed(2), cy: c.y.toFixed(2), r: (0.55 * R).toFixed(2) });
			};
			daisies.replaceChildren();
			daisiesArm!.replaceChildren();
			DAISY_BODY.forEach(([a, b]) => daisy(daisies, at(a, b)));
			for (const k of DAISY_ARM) {
				const [s0, e, w] = [X(st.shoulders[0]), X(st.elbows[0]), X(st.wrists[0])];
				const [a, b, t] = k <= 1 ? [s0, e, k] : [e, w, k - 1];
				daisy(daisiesArm!, { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
			}
		}
	};

	const pose = (q: IrinaPose): FigureState => {
		const st = p.pose(q);
		dress(q, st);
		if (o.hair === 'float') hairFloat(q.sway ?? 0);
		else hairDown();
		return st;
	};
	return Object.assign(pose, { pose, shoulders: p.shoulders, backLayer: p.backLayer, id: p.id, bones: p.bones, u, r, W });
};
export type Irina = ReturnType<typeof irina>;
