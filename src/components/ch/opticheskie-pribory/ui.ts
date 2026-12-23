/**
 * Client drawing helpers of «Линзы. Оптические приборы»: a world → pixel plot, light rays with direction marks, the school
 * symbol of a lens, dimension lines, angle marks, an eye. Everything returns SVG markup as a string; the physics is in op.ts.
 * A drawing is laid out anew for its width by `stage` (one unit is one pixel, so labels keep their size on a phone).
 */
import { lensSymbol, makeView, type P } from '../linzy/optics';
import { head } from '../mehanicheskie-kolebaniya/mk';
export { stage, mk, slider } from '../radiosvyaz/ui';
export { num, numT, lab, press, head } from '../mehanicheskie-kolebaniya/mk';
export { loop, clamp, ease, el, set, segment, k, tex } from '../g7/kit';
export { movable, limit, oneOf, placeLabel } from '../interferenciya-voln/ui';
export type { P };

export const f1 = (v: number) => (Math.abs(v) < 0.05 ? '0' : v.toFixed(1));

export interface Plot {
	X: (x: number) => number;
	Y: (y: number) => number;
	/** px per unit along the axis and across it */
	sx: number;
	sy: number;
	x0: number;
	x1: number;
}
/** World x0…x1 over the pixels a…b, the axis at the pixel height y; `ky` stretches the heights. */
export const plot = (x0: number, x1: number, a: number, b: number, y: number, ky = 1): Plot => {
	const sx = (b - a) / (x1 - x0);
	const sy = sx * ky;
	return { X: (x) => a + (x - x0) * sx, Y: (v) => y - v * sy, sx, sy, x0, x1 };
};

export const path = (p: Plot, pts: P[], cls: string, extra = '') => `<path class="${cls}" d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(p.X(x))} ${f1(p.Y(y))}`).join('')}"${extra}/>`;
/** An open arrowhead (the direction of light) in the middle of a px segment. */
const chevron = (x1: number, y1: number, x2: number, y2: number, at: number, c: string, s = 5) => {
	const L = Math.hypot(x2 - x1, y2 - y1) || 1;
	const [ux, uy] = [(x2 - x1) / L, (y2 - y1) / L];
	const [mx, my] = [x1 + (x2 - x1) * at + ux * s * 0.6, y1 + (y2 - y1) * at + uy * s * 0.6];
	const q = (k: number) => `${f1(mx - ux * s - uy * s * 0.62 * k)} ${f1(my - uy * s + ux * s * 0.62 * k)}`;
	return `<path class="op-chev ${c}" d="M${q(1)}L${f1(mx)} ${f1(my)}L${q(-1)}"/>`;
};
/** A light ray through the points; a direction mark at the share `marks[i]` of the segment i (0 or missing: none). */
export const ray = (p: Plot, pts: P[], marks: number[] = [0.5], cls = '') => {
	let s = path(p, pts, `op-ray ${cls}`);
	marks.forEach((m, i) => {
		if (!m || !pts[i + 1]) return;
		const [a, b] = [pts[i], pts[i + 1]];
		if (Math.hypot((b[0] - a[0]) * p.sx, (b[1] - a[1]) * p.sy) > 16) s += chevron(p.X(a[0]), p.Y(a[1]), p.X(b[0]), p.Y(b[1]), m, cls);
	});
	return s;
};
/** The dashed extension of a ray. */
export const ext = (p: Plot, a: P, b: P, cls = '') => path(p, [a, b], `op-ext ${cls}`);
/** The point of a straight line at x. */
export const along = (a: P, slope: number, x: number): P => [x, a[1] + slope * (x - a[0])];

/** Cells of `step` world units over the plot of the height H px, so that a construction can be counted; the center of the lens is a node. */
export const cells = (p: Plot, step: number, H: number) => {
	let d = '';
	for (let x = Math.ceil(p.x0 / step) * step; x <= p.x1; x += step) d += `M${f1(p.X(x))} 0V${f1(H)}`;
	for (let y = Math.ceil((p.Y(0) - H) / p.sy / step) * step; p.Y(y) >= 0; y += step) d += `M${f1(p.X(p.x0))} ${f1(p.Y(y))}H${f1(p.X(p.x1))}`;
	return `<path class="op-cells" d="${d}"/>`;
};
/** The principal axis over the whole plot. */
export const axis = (p: Plot, a = p.x0, b = p.x1) => path(p, [[a, 0], [b, 0]], 'op-axis');
/** The school symbol of a lens at x: arrowheads out for a converging lens, in for a diverging one. `half` in world units. */
export const lens = (p: Plot, x: number, half: number, converging: boolean, cls = '', y = 0) => {
	const h = half * p.sy;
	const v = makeView(-p.X(x), 1e4, -1e4, p.Y(y), 1);
	return `<path class="op-lens ${cls}" d="${lensSymbol(v, h, converging ? 1 : 0, Math.min(9, h * 0.28), 6)}"/>`;
};
export const dot = (p: Plot, [x, y]: P, cls = '', r = 3.4) => `<circle class="op-dot ${cls}" cx="${f1(p.X(x))}" cy="${f1(p.Y(y))}" r="${r}"/>`;
/** An object or an image: an arrow from the axis. */
export const thing = (p: Plot, x: number, y: number, cls: string, y0 = 0) => {
	const [a, b, c] = [p.X(x), p.Y(y0), p.Y(y)];
	const l = Math.min(10, Math.abs(c - b) * 0.45);
	return `<path class="op-thing ${cls}" d="M${f1(a)} ${f1(b)}V${f1(c + Math.sign(b - c) * l * 0.8)}"/><path class="op-thing-h ${cls}" d="${head(a, c, 0, Math.sign(c - b), l, l * 0.5)}"/>`;
};
/** Text at a pixel. */
export const txt = (x: number, y: number, s: string, cls = '', anchor = 'middle') => `<text class="t-halo ${cls}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}">${s}</text>`;
/** A letter with an optional index, for `txt`. */
export const it = (s: string, i = '') => `<tspan class="t-i">${s}</tspan>${i ? `<tspan dy="3" font-size="0.75em">${i}</tspan>` : ''}`;
/** A horizontal dimension line with ticks, px; the label in the middle over or under it. */
export const dim = (a: number, b: number, y: number, label: string, cls = '', dy = -5) => {
	const [l, r] = a < b ? [a, b] : [b, a];
	const h = r - l > 14 ? 5 : 3;
	return `<path class="op-dim ${cls}" d="M${f1(l)} ${f1(y - 5)}V${f1(y + 5)}M${f1(r)} ${f1(y - 5)}V${f1(y + 5)}M${f1(l)} ${f1(y)}H${f1(r)}M${f1(l + h)} ${f1(y - 3)}L${f1(l)} ${f1(y)}L${f1(l + h)} ${f1(y + 3)}M${f1(r - h)} ${f1(y - 3)}L${f1(r)} ${f1(y)}L${f1(r - h)} ${f1(y + 3)}"/>${label ? txt((l + r) / 2, y + dy, label, cls) : ''}`;
};
/** A filled angle at the px point (x, y) between the px directions a1 and a2 (rad, y down). */
export const angle = (x: number, y: number, r: number, a1: number, a2: number, cls: string) => {
	const q = (a: number) => `${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}`;
	return `<path class="op-ang ${cls}" d="M${f1(x)} ${f1(y)}L${q(a1)}A${f1(r)} ${f1(r)} 0 0 ${a2 > a1 ? 1 : 0} ${q(a2)}Z"/>`;
};
/**
 * An eye in section, its optical center at the px point (x, y), the ball of radius r: cornea, iris, lens and retina. The light
 * enters it to the right; `turn` (rad, y down) turns the eye about the optical center.
 */
export const eye = (x: number, y: number, r: number, turn = 0) =>
	`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1((turn * 180) / Math.PI)}) scale(${(r / 20).toFixed(3)})"><path class="op-eye" d="M-3.6 -12.4A20 20 0 1 1 -3.6 12.4Q-12.5 7 -12.5 0T-3.6 -12.4Z"/><path class="op-retina" d="M9 -19.76A20 20 0 1 1 9 19.76"/><path class="op-iris" d="M-3.6 -12.4L-4.6 -5M-3.6 12.4L-4.6 5"/><ellipse class="op-elens" cx="-1" rx="3.4" ry="7"/></g>`;
/** The center of the eye ball, px from the optical center for r = 20 (the retina is an arc around it). */
export const EYE_BALL = { cx: 12.1, r: 20 };

/** The group of buttons data-pick="name", one of them pressed: `on` gets the data-v of the new one. */
export const choice = (root: Element, name: string, on: (v: string) => void) => {
	const g = root.querySelector<HTMLElement>(`[data-pick="${name}"]`)!;
	g.addEventListener('click', (e) => {
		const b = (e.target as Element).closest<HTMLButtonElement>('button');
		if (!b || b.disabled) return;
		for (const o of g.querySelectorAll('button')) o.setAttribute('aria-pressed', String(o === b));
		on(b.dataset.v!);
	});
	return g;
};
