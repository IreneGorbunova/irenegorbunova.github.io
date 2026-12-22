/**
 * Drawing of rays, angles and fronts of «Отражение и преломление света» as SVG markup: strings, so that a static picture is
 * drawn at the build and a model draws the same marks in the page. The styles are in OtrStyles.astro. y points down.
 */
import { add, ang, arcD, dir, dist, dot, mul, norm, pt, sub, type P } from '../otrazhenie-i-prelomlenie/orp';

export { add, ang, arcD, dir, dist, dot, mul, norm, pt, sub, type P };
export const n1 = (v: number) => (Math.abs(v) < 0.05 ? '0' : v.toFixed(1));
export const xy = (p: P) => `${n1(p.x)} ${n1(p.y)}`;
export const line = (...ps: P[]) => ps.map((p, i) => `${i ? 'L' : 'M'}${xy(p)}`).join('');
export const path = (cls: string, d: string, rest = '') => `<path class="${cls}" d="${d}"${rest && ` ${rest}`}/>`;
/** A filled arrow head with its tip at p, pointing along the unit vector u. */
export const head = (p: P, u: P, h = 9, w = 4.2) => {
	const b = sub(p, mul(u, h));
	return `M${xy(p)}L${n1(b.x - u.y * w)} ${n1(b.y + u.x * w)}L${n1(b.x + u.y * w)} ${n1(b.y - u.x * w)}Z`;
};

/**
 * A light ray from p to q with an arrow head at the part `at` of its length (null: none). Its look follows its share of
 * the light, but a ray that is there never gets thinner than 1 px or fainter than 0,15.
 */
export const ray = (p: P, q: P, o: { share?: number; at?: number | null; cls?: string } = {}) => {
	const { share = 1, at = 0.5, cls = '' } = o;
	if (share <= 0 || dist(p, q) < 0.5) return '';
	const u = norm(sub(q, p));
	const st = `stroke-width:${n1(Math.max(1, 2.6 * Math.min(1, 0.45 + share * 0.55)))}`;
	const tip = at === null || dist(p, q) < 16 ? '' : path('otr-tip', head(add(add(p, mul(sub(q, p), at)), mul(u, 5)), u, 10, 4.6));
	return `<g class="otr-ray ${cls}" style="opacity:${Math.max(0.15, Math.min(1, share)).toFixed(2)}">${path('otr-ray__l', line(p, q), `style="${st}"`)}${tip}</g>`;
};
/** The dashed perpendicular to a surface at p: `out` px along N and `inn` px against it. */
export const normal = (p: P, N: P, out: number, inn = out) => path('otr-normal', line(sub(p, mul(N, inn)), add(p, mul(N, out))));
/** Text with an italic letter and an upright index: sym('α', '1'). */
export const sym = (letter: string, sub = '', size = 15) =>
	`<tspan class="t-i" style="font-size:${size}px">${letter}</tspan>${sub ? `<tspan dy="${n1(size * 0.22)}" style="font-size:${n1(size * 0.68)}px">${sub}</tspan><tspan dy="${n1(-size * 0.22)}">\u200b</tspan>` : ''}`;
export const text = (x: number, y: number, html: string, cls = '', anchor = 'middle') => `<text class="${cls}" x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}">${html}</text>`;

/** Difference of two screen directions, −180…180. */
const turn = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;
/**
 * The arc of an angle at c between the directions u and v with its letter. In a narrow angle the letter goes outward to
 * where it fits between the sides (`room` px), but not farther than `far`: then it stands beside the arc, beyond the side u.
 * An angle under 2° has no arc.
 */
export const angle = (c: P, u: P, v: P, r: number, cls: 'a' | 'b' | 'g' | 'd', label = '', room = 22, far = 120) => {
	const a0 = ang(u);
	const da = turn(a0, ang(v));
	const half = Math.abs(da) / 2;
	if (half < 1) return '';
	const m = dir(a0 + da / 2);
	const rl = Math.max(r + 13, room / 2 / Math.sin((Math.min(90, half) * Math.PI) / 180));
	const at = add(c, rl > far ? mul(dir(a0 - Math.sign(da) * (900 / (r + 8))), r + 8) : mul(m, rl));
	return path(`otr-arc otr-arc--${cls}`, arcD(c, r, a0, a0 + da)) + (label ? text(at.x, at.y + 5, label, `t-${cls} t-w t-halo`) : '');
};
/** The mark of a right angle at p between the unit vectors u and v. */
export const square = (p: P, u: P, v: P, s = 8) => path('otr-sq', line(add(p, mul(u, s)), add(p, add(mul(u, s), mul(v, s))), add(p, mul(v, s))));
/** A double arrow from p to q in the color class c (otr-dim by default). */
export const span = (p: P, q: P, c = '') => {
	const L = dist(p, q);
	if (L < 3) return '';
	const u = norm(sub(q, p));
	const h = Math.min(7, L / 2.4);
	return `<g class="otr-span ${c}">${path('otr-span__l', line(add(p, mul(u, h * 0.7)), sub(q, mul(u, h * 0.7))))}${path('otr-span__h', head(q, u, h, h * 0.45) + head(p, mul(u, -1), h, h * 0.45))}</g>`;
};
/** Where the ray from p along d leaves the rectangle W × H (a margin m inside it). */
export const toEdge = (p: P, d: P, W: number, H: number, m = 0) => {
	const tx = d.x > 1e-9 ? (W - m - p.x) / d.x : d.x < -1e-9 ? (m - p.x) / d.x : Infinity;
	const ty = d.y > 1e-9 ? (H - m - p.y) / d.y : d.y < -1e-9 ? (m - p.y) / d.y : Infinity;
	return add(p, mul(d, Math.max(0, Math.min(tx, ty))));
};
/** Hatching under a mirror from a to b (horizontal). */
export const hatch = (x1: number, x2: number, y: number, h = 9, step = 11) => {
	let d = '';
	for (let x = x1 + step; x <= x2; x += step) d += `M${n1(x)} ${n1(y + 1)}l${-h} ${h}`;
	return path('otr-hatch', d);
};
