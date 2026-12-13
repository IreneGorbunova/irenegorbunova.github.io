/**
 * Draws the scientists of NaukaPicture.astro (the <g data-nk-sci> of NaukaScientist.astro) with the shared people kit;
 * what each one does and how he looks: the header of NaukaScientist.astro.
 */
import { figure, mk, ANKLE_CM, SKELETON, ROLL, DEG, P1, type Pt, type HandTarget, type FigurePose } from '@components/people';

const FLOOR = 149; // the top of the floor line (y = 150, 2 px wide)
const S = 0.38;
const H = 175;
const u = S * H;
const sk = SKELETON.adult;
const legL = (sk.thigh + sk.shin) * u;
const reach = (sk.upper + sk.fore) * u;

/** Builds and poses every scientist under `root`. */
export const drawScientists = (root: Element) => {
	const posed: (() => void)[] = [];
	for (const g of root.querySelectorAll<SVGGElement>('[data-nk-sci]')) {
		const x = Number(g.dataset.x);
		const f = Number(g.dataset.dir) as 1 | -1;
		const act = g.dataset.nkSci!;
		const p = figure(g, { s: S, H, clothes: 'indoor', shirt: 'nk-coat', dir: f, name: `scientist-${act}` });
		const ankleY = FLOOR - ANKLE_CM.trainer * S;
		const hip: Pt = { x, y: ankleY - 0.995 * legL };
		const lean = act === 'pump' ? 0.08 : 0.02;
		const head = act === 'book' ? -0.2 : act === 'think' ? 0.12 : act === 'point' ? -0.15 : 0.15;
		const [shN] = p.shoulders(hip, lean);
		// the head center and the chin (as the kit draws the head: center HC along the spine and 0,1 W to the front)
		const W = 0.15 * u;
		const ax = Math.sin(lean);
		const ay = -Math.cos(lean);
		const hc = { x: hip.x + f * (ax * sk.headC * u - ay * 0.1 * W), y: hip.y + ay * sk.headC * u + ax * 0.1 * W };
		const tilt = lean * 0.4 + head;
		const r = sk.headR * u;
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
	}
	// posed again whenever the picture comes into view: the debug data (?people-debug) then holds the hands where they are
	new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && posed.forEach((f) => f())).observe(root);
};
