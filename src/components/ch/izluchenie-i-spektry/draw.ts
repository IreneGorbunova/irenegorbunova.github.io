/**
 * The things of the chapter that stand in several figures: a filament lamp, a discharge tube, a flask, a gas burner, the box of a
 * spectrograph, an arrow of incoming energy. Each is drawn around its own origin and put at (x, y) with the scale k.
 */
import { css, times, type Rgb } from '../interferenciya-sveta/light';
import { mk, uid } from './ui';

const put = (p: Element, x: number, y: number, k: number) => mk(p, 'g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})` });

/** A soft glow of the radius r around (x, y). */
export const halo = (p: Element, x: number, y: number, r: number, color: string, power = 0.75, ry = r) => {
	const id = uid('halo');
	const g = mk(p, 'radialGradient', { id });
	for (const [at, o] of [[0, 1], [0.35, 0.5], [0.7, 0.13], [1, 0]]) mk(g, 'stop', { offset: at, 'stop-color': color, 'stop-opacity': (o * power).toFixed(3) });
	return mk(p, 'ellipse', { cx: x, cy: y, rx: r, ry, fill: `url(#${id})` });
};

/** A filament lamp standing on its cap: the middle of the bulb at (x, y), radius 24, the cap down to 50. Returns the group. */
export const bulb = (p: Element, x: number, y: number, k: number, color: string) => {
	const g = put(p, x, y, k);
	halo(g, 0, -2, 46, color, 0.7);
	mk(g, 'path', { class: 'spk-glass', d: 'M-9 32 C-9 22 -24 16 -24 -2 A24 24 0 0 1 24 -2 C24 16 9 22 9 32 Z', 'fill-opacity': 0.55 });
	mk(g, 'path', { class: 'spk-wire', d: 'M-4 32 L-11 -2 M4 32 L11 -2', 'stroke-width': 1.3 });
	halo(g, 0, -2, 20, color, 1, 13);
	const coil = 'M-11 -2 q1.4 -7 2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0';
	mk(g, 'path', { d: coil, fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linecap': 'round' });
	mk(g, 'path', { d: coil, fill: 'none', stroke: '#fff', 'stroke-width': 1, 'stroke-linecap': 'round' });
	mk(g, 'path', { class: 'spk-metal', d: 'M-10 32 H10 V46 L4 50 H-4 L-10 46 Z' });
	mk(g, 'path', { class: 'spk-thin', d: 'M-10 36.5 H10 M-10 41 H10' });
	return g;
};

/** A discharge tube, upright, 100 high and 30 wide, its middle at (x, y): wide ends with electrodes, a narrow bright middle. */
export const tube = (p: Element, x: number, y: number, k: number, light: Rgb) => {
	const g = put(p, x, y, k);
	const c = css(light);
	const body = 'M-13 -44 Q-13 -48 -9 -48 H9 Q13 -48 13 -44 V-28 Q13 -20 4 -18 V18 Q13 20 13 28 V44 Q13 48 9 48 H-9 Q-13 48 -13 44 V28 Q-13 20 -4 18 V-18 Q-13 -20 -13 -28 Z';
	halo(g, 0, 0, 34, c, 0.8, 46);
	mk(g, 'path', { d: body, fill: 'var(--g7-paper)' });
	mk(g, 'path', { d: body, fill: css(times(light, 0.4)), opacity: 0.85 });
	mk(g, 'path', { d: 'M-3 -24 H3 V24 H-3 Z', fill: c });
	mk(g, 'path', { d: 'M-1 -22 H1 V22 H-1 Z', fill: '#fff', opacity: 0.75 });
	mk(g, 'path', { class: 'spk-glassline', d: body });
	mk(g, 'path', { class: 'spk-wire', d: 'M0 -56 V-40 M-5 -38 H5 M0 56 V40 M-5 38 H5' });
	return g;
};

/** A round flask, its middle at (x, y), radius 22, a closed neck up to −42; `fill` is the color of what is inside. */
export const flask = (p: Element, x: number, y: number, k: number, fill = 'transparent') => {
	const g = put(p, x, y, k);
	const d = 'M-6 -38 V-21 A22 22 0 1 0 6 -21 V-38 Z';
	mk(g, 'path', { class: 'spk-glass', d, 'fill-opacity': 0.5 });
	mk(g, 'path', { d, fill });
	mk(g, 'path', { d: 'M-7 -45 H7 L6 -34 H-6 Z', class: 'spk-metal' });
	mk(g, 'path', { d: 'M-14 6 A16 16 0 0 0 -4 14', class: 'spk-glassline', opacity: 0.6 });
	return g;
};

/** A laboratory gas burner: the foot at 48, the mouth of the tube at (x, y), the blue flame above it up to −50. */
export const burner = (p: Element, x: number, y: number, k: number) => {
	const g = put(p, x, y, k);
	halo(g, 0, -22, 34, 'hsl(212, 95%, 62%)', 0.55, 40);
	const outer = mk(g, 'path', { d: 'M-8 0 C-14 -16 -5 -30 0 -50 C5 -30 14 -16 8 0 Z', fill: 'hsl(216, 95%, 60%)', opacity: 0.62 });
	const inner = mk(g, 'path', { d: 'M-6 0 C-7 -9 -3 -16 0 -25 C3 -16 7 -9 6 0 Z', fill: 'hsl(186, 95%, 66%)' });
	mk(g, 'path', { class: 'spk-metal', d: 'M-7 0 H7 V36 H20 Q24 36 24 40 V46 H-24 V40 Q-24 36 -20 36 H-7 Z' });
	mk(g, 'circle', { class: 'spk-thin', cx: 0, cy: 14, r: 3 });
	mk(g, 'path', { class: 'spk-wire', d: 'M22 41 H34' });
	return { g, outer, inner };
};

/** The box of a spectrograph, `w` × `h`, its left side with the slit at (x, y): light comes in at the height y. */
export const box = (p: Element, x: number, y: number, w: number, h: number, name = 'спектрограф') => {
	const g = mk(p, 'g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
	mk(g, 'rect', { class: 'spk-box', y: -h / 2, width: w, height: h, rx: 5 });
	mk(g, 'path', { d: 'M0 -7 V7', stroke: 'var(--sl-color-gray-3)', 'stroke-width': 4 });
	mk(g, 'path', { d: 'M0 -2.5 V2.5', stroke: '#000', 'stroke-width': 4.4 });
	mk(g, 'text', { class: 't-small', x: w / 2, y: 4, 'text-anchor': 'middle' }, name);
	return g;
};

/** An arrow of incoming energy from (x1, y1) to (x2, y2). */
export const inArrow = (p: Element, x1: number, y1: number, x2: number, y2: number, h = 9) => {
	const L = Math.hypot(x2 - x1, y2 - y1) || 1;
	const [u, v] = [(x2 - x1) / L, (y2 - y1) / L];
	const [bx, by] = [x2 - u * h, y2 - v * h];
	mk(p, 'path', { class: 'spk-inarrow', d: `M${x1.toFixed(1)} ${y1.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}` });
	mk(p, 'path', { class: 'spk-inhead', d: head(x2, y2, u, v, h) });
};
/** The head of an arrow with its tip at (x, y), direction (u, v). */
export const head = (x: number, y: number, u: number, v: number, h = 9, w = h * 0.5) =>
	`M${x.toFixed(1)} ${y.toFixed(1)}L${(x - u * h - v * w).toFixed(1)} ${(y - v * h + u * w).toFixed(1)}L${(x - u * h + v * w).toFixed(1)} ${(y - v * h - u * w).toFixed(1)}Z`;
