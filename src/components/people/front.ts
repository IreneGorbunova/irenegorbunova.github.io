/**
 * The people kit, a small figure seen from the front (a person far away, about 25–60 px tall): the proportions of SKELETON, the
 * indoor clothes of the kit. The arms are posed in the plane of the picture: the screen angle of the upper arm (rad, y down)
 * and the bend of the elbow (0–150°), which turns the forearm up and inward. For a larger figure use figure() of body.ts.
 */
import { DEG, SKELETON, clamp, f1, f2, fk, mk, P1, type Age, type Pt } from './core';

export interface FrontOpts {
	s: number; // px per centimeter
	H: number; // height, см
	age?: Age;
	shirt: string; // class of the shirt color
}
export interface FrontPose {
	foot: Pt; // the ground point between the feet
	/** [the picture's left arm, the right arm]: angle of the upper arm and bend of the elbow */
	arms: [[number, number], [number, number]];
}
export const frontFigure = (g: SVGGElement, o: FrontOpts) => {
	g.replaceChildren();
	const u = o.s * o.H;
	const k = SKELETON[o.age ?? 'adult'];
	const line = (cls: string, w: number) => {
		const a = mk(g, 'path', { class: 'hm-outline', 'stroke-width': f2(w * u + 0.9) });
		const b = mk(g, 'path', { class: cls, 'stroke-width': f2(w * u) });
		return (d: string) => (a.setAttribute('d', d), b.setAttribute('d', d));
	};
	const legs = [line('hm-limb hm-pants', 0.082), line('hm-limb hm-pants', 0.082)];
	const shoes = [0, 1].map(() => mk(g, 'ellipse', { class: 'hm-shoe', rx: f2(0.036 * u), ry: f2(0.022 * u) }));
	const torso = mk(g, 'path', { class: `hm-shirt ${o.shirt}` });
	const arms = [line(`hm-limb ${o.shirt}`, 0.06), line(`hm-limb ${o.shirt}`, 0.06)];
	const hands = [0, 1].map(() => mk(g, 'ellipse', { class: 'hm-skin', rx: f2(0.026 * u), ry: f2(0.04 * u) }));
	const r = k.headR * u;
	const head = mk(g, 'g', {});
	mk(head, 'path', { class: 'hm-skin', d: `M${f1(-0.35 * r)} ${f1(0.8 * r)}h${f1(0.7 * r)}v${f1(0.6 * r)}h${f1(-0.7 * r)}Z` });
	mk(head, 'ellipse', { class: 'hm-skin', rx: f2(0.86 * r), ry: f2(r) });
	mk(head, 'path', { class: 'hm-hair', d: `M${f2(-0.92 * r)} ${f2(-0.1 * r)}A${f2(0.92 * r)} ${f2(1.06 * r)} 0 0 1 ${f2(0.92 * r)} ${f2(-0.1 * r)}Q${f2(0.6 * r)} ${f2(-0.62 * r)} 0 ${f2(-0.6 * r)}T${f2(-0.92 * r)} ${f2(-0.1 * r)}Z` });
	for (const s of [-1, 1]) mk(head, 'circle', { class: 'hm-eye', cx: f2(0.34 * r * s), cy: f2(0.05 * r), r: f2(Math.max(0.3, 0.11 * r)) });
	mk(head, 'path', { class: 'hm-mouth', d: `M${f2(-0.34 * r)} ${f2(0.46 * r)}Q0 ${f2(0.72 * r)} ${f2(0.34 * r)} ${f2(0.46 * r)}` });
	return (p: FrontPose): { hands: [Pt, Pt] } => {
		const hip = p.foot.y - k.hip * u;
		const sh = hip - k.shoulder * u;
		const at = (x: number, y: number): Pt => ({ x: p.foot.x + x * u, y });
		legs.forEach((leg, i) => {
			const s = i ? 1 : -1;
			const [a, b] = [at(0.045 * s, hip), at(0.055 * s, p.foot.y - 0.03 * u)];
			leg(`M${P1(a)}L${P1(b)}`);
			shoes[i].setAttribute('cx', f2(b.x));
			shoes[i].setAttribute('cy', f2(p.foot.y - 0.018 * u));
		});
		const w = 0.105 * u;
		torso.setAttribute('d', `M${P1(at(-0.085, hip + 0.05 * u))}L${P1({ x: p.foot.x - w, y: sh + 0.02 * u })}Q${P1({ x: p.foot.x - w, y: sh - 0.04 * u })} ${P1(at(-0.04, sh - 0.045 * u))}H${f1(p.foot.x + 0.04 * u)}Q${P1({ x: p.foot.x + w, y: sh - 0.04 * u })} ${P1({ x: p.foot.x + w, y: sh + 0.02 * u })}L${P1(at(0.085, hip + 0.05 * u))}Z`);
		const out = p.arms.map(([ang, bend], i) => {
			const s0 = at((i ? 1 : -1) * 0.1, sh);
			const q = fk(s0, ang, clamp(bend, 0, 150 * DEG), k.upper * u, k.fore * u, i ? -1 : 1);
			arms[i](`M${P1(s0)}L${P1(q.j)}L${P1(q.end)}`);
			const dir = Math.atan2(q.end.y - q.j.y, q.end.x - q.j.x);
			const h = { x: q.end.x + 0.035 * u * Math.cos(dir), y: q.end.y + 0.035 * u * Math.sin(dir) };
			hands[i].setAttribute('transform', `translate(${f2(h.x)} ${f2(h.y)}) rotate(${f1(dir / DEG - 90)})`);
			return h;
		});
		head.setAttribute('transform', `translate(${f2(p.foot.x)} ${f2(hip - k.headC * u)})`);
		return { hands: [out[0], out[1]] };
	};
};
