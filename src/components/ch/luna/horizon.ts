/**
 * The view to the south from the latitude 55°: the horizon from the east through the south to the west, the arc on which the Sun and the Moon go
 * (declination 0) and the sky at a given hour. x is the azimuth, y the height; on a narrow drawing the heights are stretched.
 */
import { mk, f1, label, poly, stars, sun as sunDisc, uid, clamp } from './draw';
import { inSky } from './moon';

const SPAN = 107; // degrees of azimuth on both sides of the south
type RGB = [number, number, number];
/** The sky by the height of the Sun, degrees: [height, zenith, horizon, glow around the Sun]. */
const SKY: [number, RGB, RGB, number][] = [
	[-18, [6, 9, 24], [14, 20, 48], 0],
	[-7, [14, 24, 60], [40, 52, 100], 0.35],
	[0, [38, 62, 122], [214, 140, 104], 1],
	[9, [58, 114, 188], [158, 192, 220], 0.6],
	[35, [52, 116, 200], [140, 190, 228], 0.45],
];
const between = (h: number) => {
	const i = clamp(SKY.findIndex((s) => s[0] > h) - 1, 0, SKY.length - 2);
	const k = h >= 35 ? 1 : clamp((h - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]), 0, 1);
	const j = h >= 35 ? SKY.length - 2 : i;
	const mix = (a: RGB, b: RGB) => `rgb(${a.map((v, n) => Math.round(v + (b[n] - v) * k)).join(' ')})`;
	return { top: mix(SKY[j][1], SKY[j + 1][1]), low: mix(SKY[j][2], SKY[j + 1][2]), glow: SKY[j][3] + (SKY[j + 1][3] - SKY[j][3]) * k };
};

export interface Horizon {
	/** The point of the drawing for the hour angle H. */
	at: (H: number) => { x: number; y: number; turn: number };
	y0: number; // the horizon
	/** Layer for the Moon: above the sky, below the ground. */
	bodies: SVGGElement;
	/** Takes away the stars behind a disc: its unlit part is as dark as the sky, but no star shines through it. */
	cover: (x: number, y: number, r: number) => void;
	/** Shows the true sky of the hour `t` with the opacity k. */
	hour: (t: number, k?: number) => void;
}
export const horizon = (svg: SVGSVGElement, W: number, H: number, { ground = 40, seed = 3 } = {}): Horizon => {
	const y0 = H - ground;
	const kx = W / (2 * SPAN);
	const ky = clamp((y0 - 62) / 35, kx, 3.4);
	const at = (hour: number) => {
		const p = inSky(hour);
		return { x: W / 2 + p.A * kx, y: y0 - p.h * ky, turn: p.turn };
	};
	const [grad, warm, clip] = [uid('sky'), uid('glow'), uid('air')];
	const defs = mk(svg, 'defs');
	const lg = mk(defs, 'linearGradient', { id: grad, x1: 0, y1: 0, x2: 0, y2: 1 });
	const stops = [mk(lg, 'stop', { offset: 0 }), mk(lg, 'stop', { offset: 1 })];
	const rg = mk(defs, 'radialGradient', { id: warm });
	mk(rg, 'stop', { offset: 0, 'stop-color': 'rgb(255 214 140)', 'stop-opacity': 0.95 });
	mk(rg, 'stop', { offset: 0.35, 'stop-color': 'rgb(255 176 104)', 'stop-opacity': 0.4 });
	mk(rg, 'stop', { offset: 1, 'stop-color': 'rgb(255 160 90)', 'stop-opacity': 0 });
	mk(mk(defs, 'clipPath', { id: clip }), 'rect', { width: f1(W), height: f1(y0) });
	mk(svg, 'rect', { class: 'mnh-air', width: f1(W), height: f1(H) });
	const sky = mk(svg, 'g', { 'clip-path': `url(#${clip})` });
	mk(sky, 'rect', { fill: `url(#${grad})`, width: f1(W), height: f1(y0) });
	const glow = mk(sky, 'ellipse', { fill: `url(#${warm})`, rx: f1(Math.max(150, W * 0.32)), ry: f1(H * 0.6) });
	const night = stars(sky, W, y0, seed);
	const disc = sunDisc(sky, 0, 0, 13, 1.7);
	// the arc from the east to the west with arrows along the motion
	let d = '';
	for (const h of [-52, -14, 26, 60]) {
		const [a, b] = [at(h), at(h + 0.5)];
		const g = Math.atan2(b.y - a.y, b.x - a.x);
		d += `M${f1(a.x - 8 * Math.cos(g - 0.45))} ${f1(a.y - 8 * Math.sin(g - 0.45))}L${f1(a.x)} ${f1(a.y)}L${f1(a.x - 8 * Math.cos(g + 0.45))} ${f1(a.y - 8 * Math.sin(g + 0.45))}`;
	}
	mk(svg, 'path', { class: 'mnh-arc', d: poly(Array.from({ length: 61 }, (_, i) => { const p = at(-90 + 3 * i); return [p.x, p.y] as [number, number]; })) + d });
	const bodies = mk(svg, 'g');
	// the far shore with a wood and a village, then the ground
	const line = (x: number) => 5 + 4 * Math.sin(x / 47) + 3 * Math.sin(x / 19 + 1);
	let hill = `M0 ${H}V${f1(y0 - 2)}`;
	for (let x = 0; x <= W; x += 6) hill += `L${x} ${f1(Math.min(y0 - 1, y0 + 5 - line(x)) - (Math.sin(x / 61 + 2) > 0.25 ? 3 + 4 * Math.abs(Math.sin(x * 1.7)) : 0))}`;
	mk(svg, 'path', { class: 'mnh-ground', d: `${hill}L${f1(W)} ${f1(y0)}V${H}Z` });
	const town = mk(svg, 'g', { transform: `translate(${f1(W * 0.29)} ${f1(y0 + 2)})` });
	mk(town, 'path', { class: 'mnh-ground', d: 'M0 4V-7L7 -13L14 -7V4ZM20 4V-6L26 -11L32 -6V4ZM36 4V-22L40 -30L44 -22V4ZM44 4V-10L54 -15L58 -9V4Z' });
	mk(town, 'path', { class: 'mnh-window', d: 'M5 -5h3.5v3.5h-3.5ZM24.5 -4h3v3h-3ZM49 -7h3v3.4h-3Z' });
	for (const [a, s, anchor] of [[-90, 'восток', 'start'], [0, 'юг', 'middle'], [90, 'запад', 'end']] as const) label(svg, s, a < 0 ? 10 : a > 0 ? W - 10 : W / 2, H - 12, 't-strong', anchor);

	const hour = (t: number, k = 1) => {
		const s = inSky((t - 12) * 15);
		const p = at((t - 12) * 15);
		const c = between(s.h);
		stops[0].setAttribute('stop-color', c.top);
		stops[1].setAttribute('stop-color', c.low);
		glow.setAttribute('cx', f1(p.x));
		glow.setAttribute('cy', f1(Math.min(p.y, y0 + 10)));
		glow.setAttribute('opacity', s.h < -12 ? '0' : c.glow.toFixed(2));
		night.setAttribute('opacity', clamp((-s.h - 4) / 10, 0, 1).toFixed(2));
		disc.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y)})`);
		disc.setAttribute('opacity', s.h > -6 ? '1' : '0');
		sky.setAttribute('opacity', k.toFixed(2));
		svg.classList.toggle('is-dark', s.h < -4 && k > 0.5);
	};
	const cover = (x: number, y: number, r: number) => {
		for (const s of [...night.children]) if (Math.hypot(+s.getAttribute('cx')! - x, +s.getAttribute('cy')! - y) < r + 2) s.remove();
	};
	return { at, y0, bodies, cover, hour };
};
