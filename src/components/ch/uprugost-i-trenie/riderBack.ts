/**
 * A track cyclist seen from behind who turns the pedals. Centimeters, y down, the point where the tyre touches the track
 * at (0, 0); the caller places, turns and scales the group. The body has the proportions of the people kit (SKELETON of
 * core.ts, H = 178 см) and its colors (PeopleStyles). The back leans far forward, so from behind it is short and the
 * helmet stands just above it.
 * The legs are computed in the plane of the bicycle, h up and f forward: the hip joint over the saddle (f = 0, h = 99), the crank
 * axle at f = 24, h = 29, cranks 17 см, the ankle 9 см above the pedal and 5 см behind it; the knee by ik() of the kit, so
 * thigh and shin keep their lengths. From behind only the heights are seen.
 */
import { KNEE, SKELETON, f1, ik, mk } from '@components/people/core';

const H = 178;
const TH = SKELETON.adult.thigh * H;
const SH = SKELETON.adult.shin * H;
const HIP = 99;

export const riderBack = (g: SVGGElement, shirt: string) => {
	g.replaceChildren();
	const o = 1.1; // the outline, см
	const path = (cls: string, d: string, w?: number, parent: Element = g) => mk(parent, 'path', { class: cls, d, ...(w ? { 'stroke-width': f1(w) } : {}) });
	const limb = (cls: string, w: number, d = '') => {
		const parts = [path('hm-outline', d, w + 2 * o), path(cls, d, w)];
		return (nd: string) => parts.forEach((p) => p.setAttribute('d', nd));
	};
	// the bar with the hands on it, the arms, the helmet
	path('ut-bar', 'M-19 -86 V-97 H19 V-86', 3);
	limb(`hm-limb ${shirt}`, 10, 'M-17 -126 L-27 -111 L-20 -92');
	limb(`hm-limb ${shirt}`, 10, 'M17 -126 L27 -111 L20 -92');
	for (const x of [-19.5, 19.5]) mk(g, 'ellipse', { class: 'hm-skin', 'stroke-width': o, cx: x, cy: -88, rx: 4.6, ry: 5 });
	path('hm-skin', 'M-6 -132 H6 V-122 H-6 Z');
	path('ut-helmet', 'M-11.5 -136 A11.5 15 0 1 1 11.5 -136 Q0 -128 -11.5 -136 Z');
	path('ut-vent', 'M0 -148 V-135 M-5.500 -146 L-4.500 -135 M5.500 -146 L4.500 -135', 1.8);
	const legs = [-1, 1].map((side) => {
		const pedal = path('ut-bar', '', 4);
		const shoe = mk(g, 'ellipse', { class: 'ut-shoe', 'stroke-width': o, rx: 4.8, ry: 6 });
		const shin = limb('ut-skin-limb', 10.5);
		const thigh = limb('hm-limb hm-pants', 15);
		return { side, pedal, shoe, shin, thigh };
	});
	// the back over the thighs, the saddle, the rear wheel with the stays
	path(`hm-shirt ${shirt}`, `M-15 ${-HIP + 7} L-20.5 -122 Q-20.500 -134 -8 -135 H8 Q20.500 -134 20.500 -122 L15 ${-HIP + 7} Q0 ${-HIP + 14} -15 ${-HIP + 7} Z`).setAttribute('stroke-width', String(o));
	path('ut-seam', 'M0 -133 V-108 M-13 -106 Q0 -101 13 -106', 1.2);
	path('ut-bar', 'M0 -88 V-68 M-5.500 -34 L-4 -72 H4 L5.500 -34', 2.6);
	path('ut-saddle', 'M-7.500 -95 Q0 -99 7.500 -95 L3 -87 H-3 Z');
	mk(g, 'rect', { class: 'ut-tyre', x: -1.7, y: -67.5, width: 3.4, height: 67.5, rx: 1.7 });
	return (turn: number) => {
		for (const l of legs) {
			const a = turn + (l.side > 0 ? Math.PI : 0);
			const ph = 29 + 17 * Math.cos(a);
			const pf = 24 + 17 * Math.sin(a);
			const r = ik({ x: 0, y: -HIP }, { x: pf - 5, y: -(ph + 9) }, TH, SH, KNEE);
			const s = l.side;
			l.pedal.setAttribute('d', `M0 -29 H${7 * s} V${f1(-ph)} H${15 * s}`);
			l.shoe.setAttribute('cx', f1(11 * s));
			l.shoe.setAttribute('cy', f1(-ph - 4));
			l.shin(`M${f1(13 * s)} ${f1(r.j.y)} L${f1(11 * s)} ${f1(r.end.y)}`);
			l.thigh(`M${9 * s} ${-HIP + 2} L${f1(13 * s)} ${f1(r.j.y)}`);
		}
	};
};
