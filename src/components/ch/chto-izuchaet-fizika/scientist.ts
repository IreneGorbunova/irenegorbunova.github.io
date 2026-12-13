/**
 * Draws the scientists of NaukaPicture.astro (the <g data-nk-sci> of NaukaScientist.astro) with the shared people kit;
 * what each one does and how she looks: the header of NaukaScientist.astro. The kit has only short hair and a pony
 * tail, so the long curly hair, the earring and the bust are drawn here, on top of the kit's figure.
 */
import { figure, mk, ANKLE_CM, SKELETON, ROLL, DEG, P1, type Pt, type HandTarget, type FigurePose } from '@components/people';

const FLOOR = 149; // the top of the floor line (y = 150, 2 px wide)
const S = 0.38;
const H = 175;
const GIRTH = 0.94; // a slimmer build than the kit's average
const u = S * H;
const sk = SKELETON.adult;
const legL = (sk.thigh + sk.shin) * u;
const reach = (sk.upper + sk.fore) * u;
const r = sk.headR * u;

type Lock = [Pt, number]; // a point of a hair outline (in head radii or px) and the bulge of the curl to the next point

/** A closed outline through the points, each segment bulging away from the middle of the points like a curl. */
const curly = (pts: Lock[]) => {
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
const curl = (q: Pt, s: number, a: number) => {
	const R = (x: number, y: number) => `${(q.x + s * (x * Math.cos(a) - y * Math.sin(a))).toFixed(2)} ${(q.y + s * (x * Math.sin(a) + y * Math.cos(a))).toFixed(2)}`;
	return `M${R(-0.5, 0.1)} Q${R(-0.45, -0.5)} ${R(0.05, -0.45)} Q${R(0.5, -0.35)} ${R(0.3, 0.1)} Q${R(0.1, 0.4)} ${R(-0.1, 0.15)}`;
};

/**
 * Long curly hair below the shoulders and a small gold earring, as Irina's. `kit` is the kit's root group (mirrored for
 * a person facing left), `headG` its head group (posed: translate to the head center, then the head's tilt; the face
 * to +x, the skull a circle of radius r). The hair over the skull and the earring go into the head group and turn with
 * the head. The hair that hangs down the back goes behind the head and over the coat's back: it starts at the back of
 * the head where the head puts it and then falls straight down, so a nod moves it without swinging it into the neck.
 * It spreads to the bottom, ends about 4,4 r below the head center (the shoulders are 1,6 r below it) and keeps
 * behind the neck (0,42 r behind the head center).
 */
const drawHair = (kit: Element, headG: SVGGElement) => {
	headG.querySelector(':scope > .hm-hair')?.remove(); // the kit's short hair
	const m = headG.transform.baseVal.consolidate()!.matrix;
	const toKit = (x: number, y: number): Pt => ({ x: m.a * x * r + m.c * y * r + m.e, y: m.b * x * r + m.d * y * r + m.f });
	const inHead = (x: number, y: number): Pt => ({ x: x * r, y: y * r });
	// the crown and the back of the head, in head radii, front to back (shared by the two layers)
	const crown: [number, number][] = [[0.72, -0.92], [0.35, -1.3], [-0.12, -1.44], [-0.62, -1.38], [-1.05, -1.13], [-1.4, -0.76], [-1.6, -0.3], [-1.66, 0.2]];
	// the hanging hair: from B at the back of the head down the back, spreading as curly hair does, an uneven curly
	// bottom near yb, and up the front edge to F under the skull (in head radii from B, F and the head center)
	const B = toKit(-1.66, 0.62);
	const F = toKit(-0.42, 0.62);
	const yb = m.f + 4.4 * r;
	const rel = (o: Pt, dx: number, dy: number): Pt => ({ x: o.x + dx * r, y: o.y + dy * r });
	const back: Lock[] = [[-0.2, 0.6], [-0.42, 1.4], [-0.58, 2.2], [-0.55, 3.0]].map(([dx, dy]) => [rel(B, dx, dy), 0.36] as Lock);
	const [x0, x1] = [B.x - 0.45 * r, F.x + 0.15 * r];
	const bottom: Lock[] = [[0, -0.3], [0.22, 0.05], [0.45, -0.2], [0.68, 0.1], [0.9, -0.35]].map(([t, dy]) => [{ x: x0 + (x1 - x0) * t, y: yb + dy * r }, 0.45] as Lock);
	const front: Lock[] = [[0.15, 2.6], [0.05, 1.8], [0, 1.0]].map(([dx, dy]) => [rel(F, dx, dy), 0.2] as Lock);
	const hang: Lock[] = [
		...crown.map(([x, y]) => [toKit(x, y), 0.3] as Lock),
		[B, 0.36],
		...back,
		...bottom,
		...front,
		[F, 0],
		[toKit(-0.2, -0.4), 0],
		[toKit(0.4, -0.7), 0],
	];
	const behind = mk(kit, 'g', { class: 'nk-hair' });
	kit.insertBefore(behind, headG);
	mk(behind, 'path', { class: 'nk-hair-mass', d: curly(hang) });
	// a few curls scattered over the hanging hair: [across from the front edge to the back one, down from B in r,
	// the turn, the size in r]
	const marks = [
		[0.5, 0.5, 0.4, 0.7],
		[0.2, 1.1, 2.4, 0.6],
		[0.75, 1.3, 3.8, 0.65],
		[0.45, 1.9, 1.2, 0.7],
		[0.15, 2.5, 4.6, 0.55],
		[0.7, 2.6, 2.0, 0.6],
		[0.4, 3.2, 0.6, 0.6],
	].map(([t, k, a, z]) => curl({ x: F.x + (B.x - 0.18 * r * k - F.x) * t, y: B.y + k * r }, z * r, a));
	mk(behind, 'path', { class: 'nk-hair-curl', d: marks.join(' ') });
	// over the skull: the hair line on the forehead and above the ear, the ear stays free
	const cap: Lock[] = [
		...crown.map(([x, y]) => [inHead(x, y), 0.3] as Lock),
		[inHead(-1.45, 0.62), 0.3],
		[inHead(-0.82, 0.55), 0.15],
		[inHead(-0.42, 0.3), 0.1],
		[inHead(-0.36, -0.12), 0.1],
		[inHead(-0.25, -0.42), 0.12],
		[inHead(0.15, -0.55), 0.12],
		[inHead(0.5, -0.56), 0.1],
		[inHead(0.8, -0.62), 0.25],
	];
	const ear = headG.querySelector(':scope > .hm-ear');
	const top = mk(headG, 'g', { class: 'nk-hair' });
	headG.insertBefore(top, ear);
	mk(top, 'path', { class: 'nk-hair-mass', d: curly(cap) });
	mk(top, 'path', {
		class: 'nk-hair-curl',
		d: [curl(inHead(-0.35, -0.95), 0.8 * r, 0.3), curl(inHead(-1.0, -0.35), 0.8 * r, 2), curl(inHead(0.25, -0.95), 0.6 * r, 4)].join(' '),
	});
	mk(headG, 'circle', { class: 'nk-earring', cx: (-0.1 * r).toFixed(2), cy: (0.47 * r).toFixed(2), r: (0.15 * r).toFixed(2) });
};

/** Builds and poses every scientist under `root`. */
export const drawScientists = (root: Element) => {
	const posed: (() => void)[] = [];
	for (const g of root.querySelectorAll<SVGGElement>('[data-nk-sci]')) {
		const x = Number(g.dataset.x);
		const f = Number(g.dataset.dir) as 1 | -1;
		const act = g.dataset.nkSci!;
		const p = figure(g, { s: S, H, girth: GIRTH, clothes: 'indoor', shirt: 'nk-coat', dir: f, name: `scientist-${act}` });
		const ankleY = FLOOR - ANKLE_CM.trainer * S;
		const hip: Pt = { x, y: ankleY - 0.995 * legL };
		const lean = act === 'pump' ? 0.08 : 0.02;
		const head = act === 'book' ? -0.2 : act === 'think' ? 0.12 : act === 'point' ? -0.15 : 0.15;
		const [shN] = p.shoulders(hip, lean);
		// the head center and the chin (as the kit draws the head: center HC along the spine and 0,1 W to the front)
		const W = 0.15 * u * GIRTH;
		const ax = Math.sin(lean);
		const ay = -Math.cos(lean);
		const hc = { x: hip.x + f * (ax * sk.headC * u - ay * 0.1 * W), y: hip.y + ay * sk.headC * u + ax * 0.1 * W };
		const tilt = lean * 0.4 + head;
		const chin = { x: hc.x + f * r * (0.55 * Math.cos(tilt) - 1.05 * Math.sin(tilt)), y: hc.y + r * (0.55 * Math.sin(tilt) + 1.05 * Math.cos(tilt)) };
		const near: HandTarget = (() => {
			switch (act) {
				case 'book': // the near edge of the notebook (8 × 10 px at (48, 102), turned by −20° about its center)
					return { at: { x: 48.2, y: 108.4 }, pose: 'grip', d: 1.5, dir: -20 * DEG, roll: ROLL.backViewer, contact: 'notebook' };
				case 'think':
					return { at: { x: chin.x + f * 2.5, y: chin.y + 1.8 }, pose: 'fist', contact: 'chin' };
				case 'pump': // the right end of the T-handle
					return { at: { x: 159, y: 96 }, pose: 'grip', d: 3, dir: Math.PI - 0.5, roll: -0.4, contact: 'pump-handle' };
				default: {
					// an open hand toward the middle of the board, the palm at 90 % of what the arm and the hand reach
					const a = Math.atan2(58 - shN.y, 130 - shN.x);
					const k = 0.9 * (reach + 0.42 * sk.hand * u);
					return { at: { x: shN.x + k * Math.cos(a), y: shN.y + k * Math.sin(a) }, pose: 'flat', dir: a, roll: -0.6, contact: 'gesture' };
				}
			}
		})();
		const spec: FigurePose = {
			hip,
			lean,
			head,
			ankles: [
				{ x: x + f * 0.05 * u, y: ankleY },
				{ x: x - f * 0.03 * u, y: ankleY },
			],
			feet: [0, 0],
			planted: [true, true],
			hands: [near, { arm: [Math.PI / 2 - f * 0.06, 0.2], pose: 'relaxed' }],
		};
		const st = p.pose(spec);
		posed.push(() => p.pose(spec));
		// the skirt of the coat, from the waist to just above the knees, over the legs and the bottom of the coat's body
		// (filled like the coat, outlined on its sides and hem only, so the coat reads as one piece)
		const kit = g.firstElementChild!; // the kit's root group
		const head0 = kit.querySelector(':scope > .hm-shirt ~ g'); // the head, drawn after the body
		const X = (q: Pt): Pt => ({ x: f * q.x, y: q.y }); // that group is mirrored for a person facing left
		const knees = st.knees;
		const front = Math.max(...knees.map((k) => f * k.x)) * f;
		const backX = Math.min(...knees.map((k) => f * k.x)) * f;
		const hemY = Math.max(knees[0].y, knees[1].y) - 0.035 * u;
		const [wb, wf, hf, hb] = [
			{ x: hip.x - f * 0.5 * W, y: hip.y - 0.03 * u },
			{ x: hip.x + f * 0.5 * W, y: hip.y - 0.03 * u },
			{ x: front + f * 0.07 * u, y: hemY },
			{ x: backX - f * 0.08 * u, y: hemY + 0.01 * u },
		].map(X);
		const fill = mk(kit, 'path', { class: 'nk-coat nk-coat-fill', d: `M${P1(wb)} L${P1(wf)} L${P1(hf)} L${P1(hb)} Z` });
		const edge = mk(kit, 'path', { class: 'nk-coat-edge', d: `M${P1(wf)} L${P1(hf)} L${P1(hb)} L${P1(wb)}` });
		kit.insertBefore(fill, head0);
		kit.insertBefore(edge, head0);
		// the bust: a soft curve on the front of the coat at the chest, filled and outlined like the skirt
		const ax2 = Math.sin(lean);
		const ay2 = -Math.cos(lean);
		const hipK = X(hip);
		const at = (a: number, b: number): Pt => ({ x: hipK.x + ax2 * a * u - ay2 * b * W, y: hipK.y + ay2 * a * u + ax2 * b * W });
		const [c0, c1, c2, c3] = [at(0.265, 0.42), at(0.215, 0.7), at(0.16, 0.5), at(0.16, 0.2)];
		const bust = mk(kit, 'path', { class: 'nk-coat nk-coat-fill', d: `M${P1(c0)} Q${P1(c1)} ${P1(c2)} L${P1(c3)} L${P1(at(0.265, 0.2))} Z` });
		const bustEdge = mk(kit, 'path', { class: 'nk-coat-edge', d: `M${P1(c0)} Q${P1(c1)} ${P1(c2)}` });
		kit.insertBefore(bust, head0);
		kit.insertBefore(bustEdge, head0);
		drawHair(kit, head0 as SVGGElement);
	}
	// posed again whenever the picture comes into view: the debug data (?people-debug) then holds the hands where they are
	new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && posed.forEach((f) => f())).observe(root);
};
