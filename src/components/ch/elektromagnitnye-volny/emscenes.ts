/**
 * The large pictures of the things on the scale of electromagnetic waves, 360 × 200, on a dark ground in both themes (light and
 * glow must read). A scene is static art, waves that run along straight lines (all with the same speed on the screen: in vacuum
 * all these waves are equally fast; their lengths are not to scale) and a step for the parts that change. Pure strings, no DOM
 * outside `step`. Colors of the waves are those of the ranges (CSS variables --emr-…, set by the figure).
 */
import { css, ofWave } from '../interferenciya-sveta/light';
import { rng } from '../g7/kit';

export interface Wave {
	from: [number, number];
	to: [number, number];
	L: number; // px between two crests
	a: number; // amplitude, px
	w?: number;
	o?: number;
	/** A train of waves instead of an endless one: its length and the distance between two trains, px. */
	train?: [number, number];
	/** Drawn behind the art marked `data-front`. */
	straight?: boolean;
}
export interface Scene {
	art: string;
	waves: (nm: number) => Wave[];
	/** `t` in seconds since the scene was opened; q finds the parts of the scene. */
	step?: (q: (s: string) => SVGElement, t: number, nm: number) => void;
}
const f = (v: number) => v.toFixed(1);
/** Path of a wave at the moment t; it fades to a line at both ends of its way. */
export const wavePath = (v: Wave, t: number) => {
	const SPEED = 46; // px per second
	const [dx, dy] = [v.to[0] - v.from[0], v.to[1] - v.from[1]];
	const len = Math.hypot(dx, dy);
	const [ux, uy] = [dx / len, dy / len];
	const n = Math.ceil(len / Math.min(3, v.L / 6));
	let d = '';
	let on = false;
	for (let i = 0; i <= n; i++) {
		const s = (len * i) / n;
		const back = s - SPEED * t;
		let env = Math.min(1, s / 10, (len - s) / 10);
		if (v.train) {
			const [q, gap] = v.train;
			const u = (((back % (q + gap)) + q + gap) % (q + gap)) / q;
			if (u > 1) {
				on = false;
				continue;
			}
			env *= Math.sin(Math.PI * u);
		}
		const y = v.a * env * Math.sin((2 * Math.PI * back) / v.L);
		d += `${on ? 'L' : 'M'}${f(v.from[0] + ux * s - uy * y)} ${f(v.from[1] + uy * s + ux * y)}`;
		on = true;
	}
	return d;
};

// ---------------------------------------------------------------- parts that several scenes share
const rect = (x: number, y: number, w: number, h: number, fill: string, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const circ = (x: number, y: number, r: number, fill: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const path = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d: string, color: string, w = 1.6, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const text = (x: number, y: number, s: string, more = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${more}>${s}</text>`;
const METAL = '#8d99b8';
const DARK = '#2b3450';
const EDGE = '#aeb9d6';
const PALE = '#dfe6f5';

const stars = (seed: number, n: number, yMax: number) => {
	const r = rng(seed);
	return Array.from({ length: n }, () => circ(+f(r() * 360), +f(r() * yMax), +f(0.4 + r() * 0.8), '#cdd6ef', 'opacity="0.7"')).join('');
};
/** A lattice mast with its foot at (x, y) and the height h. */
const mast = (x: number, y: number, h: number, b = 13) => {
	const at = (k: number) => [x - b * (1 - k), x + b * (1 - k), y - h * k];
	let d = `M${x - b} ${y}L${x} ${y - h}L${x + b} ${y}`;
	const ks = [0, 0.22, 0.42, 0.6, 0.76, 0.9];
	ks.slice(1).forEach((k, i) => {
		const [l, r, yy] = at(k);
		const [l0, r0, y0] = at(ks[i]);
		d += `M${f(l)} ${f(yy)}H${f(r)}M${f(l0)} ${f(y0)}L${f(r)} ${f(yy)}M${f(r0)} ${f(y0)}L${f(l)} ${f(yy)}`;
	});
	return line(d, METAL, 1.5) + line(`M${x} ${y - h}V${y - h - 14}`, EDGE, 2);
};
/** A car seen from the side that drives to the right, 100 × 34, its lower left corner at (x, y); k scales it. */
const car = (x: number, y: number, color: string, k = 1) =>
	`<g transform="translate(${x} ${f(y - 34 * k)}) scale(${k})">${path('M2 27Q0 17 10 15L25 12L36 3Q39 1 43 1H62Q67 1 70 4L80 13L93 16Q100 18 99 27Z', color)}${path('M30 12.500L40 4.500H51V12.500ZM54 4.500H62Q65 4.500 67 6.500L73 12.500H54Z', '#1c2742')}${path('M94 18L99 20V22H93Z', '#ffe9a8')}${path('M2 18H6V22H1.500Z', '#e0564a')}${[21, 79].map((c) => circ(c, 27, 8, '#0c1122', `stroke="${EDGE}" stroke-width="1.500"`) + circ(c, 27, 3, METAL)).join('')}</g>`;
/** A phone with its upper left corner at (x, y). */
const phone = (x: number, y: number, w: number, h: number, screen: string) => rect(x, y, w, h, '#10172b', `rx="8" stroke="${EDGE}" stroke-width="2"`) + rect(x + 4, y + 7, w - 8, h - 14, screen, 'rx="3"');
/** A satellite with two panels. */
const satellite = (x: number, y: number, turn: number) =>
	`<g transform="translate(${x} ${y}) rotate(${turn})">${rect(-29, -6, 20, 12, '#2d5fa8', 'stroke="#8fb4ea" stroke-width="1"')}${rect(9, -6, 20, 12, '#2d5fa8', 'stroke="#8fb4ea" stroke-width="1"')}${line('M-22.500 -6V6M-15.500 -6V6M15.500 -6V6M22.500 -6V6M-9 0H9', '#8fb4ea', 1)}${rect(-6, -8, 12, 16, METAL, 'rx="2"')}${path('M-5 8H5L3 13H-3Z', PALE)}</g>`;
const saw = (t: number, T: number) => (t % T) / T;
const ramp = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const show = (e: SVGElement, o: number) => e.setAttribute('opacity', o.toFixed(2));

// ---------------------------------------------------------------- the scenes
const hand = (cx: number, cy: number, r: number, turn: number) => `M${cx} ${cy}L${f(cx + r * Math.sin(2 * Math.PI * turn))} ${f(cy - r * Math.cos(2 * Math.PI * turn))}`;
const clock: Scene = (() => {
	const [cx, cy] = [278, 104];
	const ticks = Array.from({ length: 12 }, (_, k) => {
		const a = (k * Math.PI) / 6;
		const r = k % 3 ? 40 : 37;
		return `M${f(cx + r * Math.sin(a))} ${f(cy - r * Math.cos(a))}L${f(cx + 44 * Math.sin(a))} ${f(cy - 44 * Math.cos(a))}`;
	}).join('');
	return {
		art:
			stars(5, 34, 110) +
			path('M0 164Q46 140 96 158T190 160T300 168T360 162V200H0Z', '#1a2a3d') +
			mast(48, 154, 104) +
			line('M48 40L12 158M48 40L88 156', METAL, 0.8) +
			path('M150 158Q170 118 196 158Z', '#223650') +
			line(`M${cx - 34} ${cy + 40}L${cx - 44} ${cy + 60}M${cx + 34} ${cy + 40}L${cx + 44} ${cy + 60}`, '#d9a441', 6) +
			path(`M${cx - 48} ${cy - 40}A16 16 0 0 1 ${cx - 22} ${cy - 58}ZM${cx + 48} ${cy - 40}A16 16 0 0 0 ${cx + 22} ${cy - 58}Z`, '#d9a441') +
			circ(cx, cy, 54, '#d9a441') +
			circ(cx, cy, 48, '#f2f4fa') +
			line(ticks, '#26304c', 2.6) +
			`<path data-h fill="none" stroke="#26304c" stroke-width="5" stroke-linecap="round"/><path data-m fill="none" stroke="#26304c" stroke-width="3.400" stroke-linecap="round"/>` +
			circ(cx, cy, 4, '#e0564a'),
		waves: () => [{ from: [54, 32], to: [224, 92], L: 74, a: 15, w: 2.4 }],
		step: (q, t) => {
			// the hands stand wrong, then the clock hears the code and sets itself; hours of the dial
			const u = ramp(saw(t, 9), 0.3, 0.5);
			const hours = 4.6 + (7 - 4.6) * u * u * (3 - 2 * u);
			q('[data-h]').setAttribute('d', hand(cx, cy, 24, hours / 12));
			q('[data-m]').setAttribute('d', hand(cx, cy, 36, hours));
		},
	};
})();

const fm: Scene = {
	art:
		stars(11, 26, 80) +
		path('M0 150Q50 116 110 142T240 152T360 146V200H0Z', '#1d3040') +
		mast(54, 134, 92) +
		rect(0, 172, 360, 28, '#2b3142') +
		line('M6 186H34M62 186H90M118 186H146M174 186H202M230 186H258M286 186H314M342 186H360', '#c9d0e0', 2) +
		car(196, 184, '#c8503f', 1.3) +
		line('M232 150L222 112', EDGE, 1.8) +
		[0, 1, 2].map((k) => `<g data-n="${k}">${circ(0, 0, 4.4, '#ffd76a')}${line('M4 -1V-17Q12 -15 11 -7', '#ffd76a', 2)}</g>`).join(''),
	waves: () => [{ from: [62, 38], to: [222, 110], L: 42, a: 11, w: 2.4 }],
	step: (q, t) => {
		for (const k of [0, 1, 2]) {
			const u = saw(t / 1 + k * 1.1, 3.3);
			const g = q(`[data-n="${k}"]`);
			g.setAttribute('transform', `translate(${f(272 + 26 * u + 5 * Math.sin(7 * u + k))} ${f(134 - 78 * u)})`);
			show(g, Math.min(1, 6 * u, 3 * (1 - u)));
		}
	},
};

const nav: Scene = {
	art:
		stars(3, 60, 170) +
		circ(180, 640, 470, '#1c4d6e') +
		path('M52 188Q92 168 118 184T92 200H40ZM246 178Q290 170 320 194L330 200H262Z', '#2f7a55') +
		satellite(50, 40, -24) +
		satellite(180, 24, 0) +
		satellite(312, 44, 24) +
		phone(152, 96, 56, 96, '#dfe9e2') +
		line('M158 130H202M158 158L202 146M172 104V184M190 104V184', '#fff', 5) +
		line('M158 158L180 152', '#3f82e0', 4) +
		`<circle data-ring cx="181" cy="151" r="6" fill="none" stroke="#3f82e0" stroke-width="2"/>` +
		path('M181 151C181 151 170 139 170 131A11 11 0 0 1 192 131C192 139 181 151 181 151Z', '#e0564a') +
		circ(181, 131, 4, '#fff'),
	waves: () => [
		{ from: [60, 56], to: [150, 116], L: 17, a: 5 },
		{ from: [180, 40], to: [180, 94], L: 17, a: 5 },
		{ from: [302, 60], to: [210, 116], L: 17, a: 5 },
	],
	step: (q, t) => {
		const u = saw(t, 1.8);
		q('[data-ring]').setAttribute('r', f(4 + 14 * u));
		show(q('[data-ring]'), 1 - u);
	},
};

const wifi: Scene = {
	art:
		rect(0, 160, 360, 40, '#3a2f2c') +
		rect(0, 160, 360, 4, '#59463d') +
		line('M46 128V82M92 128V82', EDGE, 5) +
		rect(30, 126, 78, 34, '#d7deee', 'rx="6"') +
		[44, 58, 72].map((x, k) => circ(x, 145, 2.8, '#36c27a', `data-led="${k}"`)).join('') +
		rect(212, 58, 118, 80, '#10172b', `rx="5" stroke="${EDGE}" stroke-width="2.500"`) +
		rect(218, 64, 106, 68, '#28497c') +
		circ(300, 82, 9, '#ffd76a') +
		path('M218 132L246 98L264 118L284 92L324 132Z', '#3f9268') +
		path('M262 86L286 98L262 110Z', '#fff', 'opacity="0.900"') +
		path('M196 160L210 140H332L346 160Z', '#8d99b8') +
		line('M212 146H330M208 152H334', '#56617f', 2),
	waves: () => [
		{ from: [100, 90], to: [206, 90], L: 21, a: 8, w: 2.2 },
		{ from: [206, 118], to: [112, 118], L: 21, a: 5, w: 1.8, o: 0.7 },
	],
	step: (q, t) => {
		for (const k of [0, 1, 2]) show(q(`[data-led="${k}"]`), Math.sin(t * (5 + 3 * k)) > -0.2 ? 1 : 0.25);
	},
};

const oven: Scene = {
	art:
		rect(0, 176, 360, 24, '#3a2f2c') +
		rect(38, 24, 284, 152, '#c3ccdf', 'rx="8"') +
		rect(52, 38, 192, 124, '#141b30', `rx="6" stroke="${METAL}" stroke-width="4"`) +
		path('M66 150H230V156H66Z', '#5a6785') +
		`<ellipse cx="148" cy="148" rx="58" ry="7" fill="#9fb4d8" opacity="0.700"/>` +
		path('M122 106H168L164 146H126Z', '#e8863f') +
		`<ellipse cx="145" cy="106" rx="23" ry="5" fill="#f7d9b8"/><path data-handle fill="none" stroke="#e8863f" stroke-width="6"/>` +
		[0, 1].map((k) => `<path data-steam="${k}" fill="none" stroke="#dfe6f5" stroke-width="2.400" stroke-linecap="round"/>`).join('') +
		rect(258, 42, 52, 24, '#0c1122', 'rx="3"') +
		text(284, 59.5, '0:30', 'data-time style="fill:#62e08e;font-weight:700;font-size:15px"') +
		[0, 1, 2].flatMap((r) => [0, 1, 2].map((k) => circ(268 + 16 * k, 84 + 15 * r, 4.4, '#8d99b8'))).join('') +
		rect(262, 134, 44, 18, '#8d99b8', 'rx="4"'),
	waves: () => [
		{ from: [236, 62], to: [60, 62], L: 21, a: 8, w: 2.2 },
		{ from: [60, 88], to: [236, 88], L: 21, a: 8, w: 2.2, o: 0.65 },
	],
	step: (q, t) => {
		// the plate turns once in 10 s; the handle of the cup goes round with it
		const a = (2 * Math.PI * t) / 10;
		const x = 145 + 23 * Math.cos(a);
		const s = Math.cos(a);
		q('[data-handle]').setAttribute('d', Math.sin(a) > -0.25 || Math.abs(s) > 0.7 ? `M${f(x)} 114q${f(13 * s)} 1 ${f(12 * s)} 10t${f(-14 * s)} 9` : '');
		for (const k of [0, 1]) q(`[data-steam="${k}"]`).setAttribute('d', `M${138 + 14 * k} 98q${f(5 * Math.sin(3 * t + k))} -5 0 -10t0 -10`);
		q('[data-time]').textContent = `0:${String(30 - Math.floor(t % 30)).padStart(2, '0')}`;
	},
};

const radar: Scene = {
	art:
		stars(8, 20, 60) +
		path('M0 118L60 92L120 116L200 84L290 116L360 98V146H0Z', '#1a2a3d') +
		rect(0, 140, 360, 60, '#2b3142') +
		`<path data-road fill="none" stroke="#c9d0e0" stroke-width="2.500" stroke-dasharray="30 26" d="M0 178H360"/>` +
		car(6, 166, '#3f82c8', 1.08) +
		car(246, 166, '#c8503f', 1.08) +
		circ(113, 152, 3.6, '#ffd76a') +
		line('M114 188V196M247 188V196M114 192H247', '#62e08e', 1.6) +
		text(180, 187, '40 м', 'style="fill:#62e08e;font-weight:700"'),
	waves: () => [
		{ from: [117, 146], to: [246, 146], L: 13, a: 5, w: 2.2 },
		{ from: [246, 161], to: [117, 161], L: 13, a: 3, w: 1.6, o: 0.75 },
	],
	step: (q, t) => q('[data-road]').setAttribute('stroke-dashoffset', f((60 * t) % 56)),
};

/** Map of the sky: a smooth random field (a sum of 40 plane waves of random directions, fixed seed) in six colors. */
const cmb: Scene = (() => {
	const r = rng(77);
	const modes = Array.from({ length: 40 }, () => {
		const a = r() * 6.283;
		const k = 0.09 + r() * 0.28;
		return [k * Math.cos(a), k * Math.sin(a), r() * 6.283, 0.09 / k];
	});
	const at = (x: number, y: number) => modes.reduce((s, [p, q, h, w]) => s + w * Math.cos(p * x + q * y + h), 0);
	const COLORS = ['#1d3f9c', '#3f7fd0', '#8fc3e0', '#f0dc9a', '#ea9440', '#c43c28'];
	const [cx, cy, a, b, s] = [180, 78, 150, 70, 3];
	const cells = COLORS.map(() => '');
	for (let y = cy - b; y < cy + b; y += s) {
		let last = -1;
		let from = 0;
		const half = a * Math.sqrt(Math.max(0, 1 - ((y + s / 2 - cy) / b) ** 2));
		const put = (x: number) => last >= 0 && (cells[last] += `M${f(from)} ${y}H${f(x)}V${y + s + 0.3}H${f(from)}Z`);
		for (let x = cx - half; x < cx + half; x += s) {
			const v = Math.min(5, Math.max(0, Math.floor(3 + at(x, y) * 0.95)));
			if (v !== last) {
				put(x);
				last = v;
				from = x;
			}
		}
		put(cx + half);
	}
	return {
		art:
			stars(21, 60, 200) +
			cells.map((d, k) => path(d, COLORS[k])).join('') +
			`<ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="none" stroke="${EDGE}" stroke-width="1.500"/>` +
			`<g transform="translate(180 178)">${path('M-22 6H22L17 14H-17Z', METAL)}${path('M-15 -8Q0 8 15 -8L11 6H-11Z', PALE)}${line('M0 -1V-9', EDGE, 1.6)}</g>`,
		waves: () => [
			{ from: [52, 122], to: [164, 168], L: 11, a: 3.6 },
			{ from: [308, 122], to: [196, 168], L: 11, a: 3.6 },
			{ from: [180, 150], to: [180, 170], L: 11, a: 3.6 },
		],
	};
})();

/** A sitting cat, a cup and a cold window; `c` gives the fill of every part: a dark room or the picture of the camera. */
const CAT = {
	body: 'M108 172C98 150 104 122 124 110C140 102 156 108 162 126C168 144 168 160 170 172Z',
	tail: 'M112 170C86 174 74 162 80 148C82 142 90 144 89 150C87 160 98 162 114 158Z',
	head: 'M116 92C112 78 112 62 116 52L130 62C137 60 145 60 152 62L166 52C170 62 170 78 166 92C160 106 122 106 116 92Z',
	ears: 'M118 60L121 74L130 65ZM164 60L161 74L152 65Z',
};
const thermal: Scene = (() => {
	const room = (c: Record<string, string>, stroke: string) =>
		rect(0, 0, 360, 200, c.wall) +
		rect(0, 172, 360, 28, c.floor) +
		rect(24, 18, 62, 84, c.window, `stroke="${c.frame}" stroke-width="5"`) +
		line('M55 18V102M24 58H86', c.frame, 4) +
		path(CAT.tail, c.tail) +
		path(CAT.body, c.body, `stroke="${stroke}" stroke-width="1"`) +
		path('M128 172C126 152 130 134 134 128M150 172C152 154 150 138 146 128', 'none', `stroke="${stroke}" stroke-width="1.200"`) +
		path(CAT.head, c.head, `stroke="${stroke}" stroke-width="1"`) +
		path(CAT.ears, c.ears) +
		circ(130, 80, 4.2, c.eyes) +
		circ(152, 80, 4.2, c.eyes) +
		path('M137.500 88H144.500L141 92Z', c.nose) +
		rect(214, 130, 128, 7, c.table) +
		rect(224, 137, 7, 50, c.table) +
		rect(326, 137, 7, 50, c.table) +
		path('M262 98H302L298 130H266Z', c.cup) +
		line('M300 104q15 0 13 10t-15 9', c.cup, 5) +
		`<ellipse cx="282" cy="98" rx="20" ry="4.500" fill="${c.tea}"/>`;
	const night = { wall: '#0b1022', floor: '#0e1428', window: '#141d38', frame: '#1c2645', tail: '#10162b', body: '#10162b', head: '#10162b', ears: '#0c1124', eyes: '#2b3a5c', nose: '#0c1124', table: '#141b33', cup: '#1a2342', tea: '#0f162c' };
	const heat = { wall: '#3a1a6e', floor: '#33155f', window: '#120a35', frame: '#24114f', tail: '#c23c6a', body: '#e0592f', head: '#f0862c', ears: '#ffc84a', eyes: '#fff3b8', nose: '#a83268', table: '#47207a', cup: '#ffd76a', tea: '#fffbe6' };
	return {
		art:
			`<g data-dark>${room(night, '#202b4c')}</g>` +
			`<clipPath id="emsc-cam"><rect data-win x="0" y="12" width="150" height="170" rx="6"/></clipPath>` +
			`<g clip-path="url(#emsc-cam)">${room(heat, '#9c2f5c')}</g>` +
			`<rect data-frame x="0" y="12" width="150" height="170" rx="6" fill="none" stroke="${EDGE}" stroke-width="4"/>`,
		waves: () => [],
		step: (q, t) => {
			const x = f(105 + 95 * Math.sin(0.55 * t - 0.55));
			q('[data-win]').setAttribute('x', x);
			q('[data-frame]').setAttribute('x', x);
		},
	};
})();

const remote: Scene = {
	art:
		rect(0, 168, 360, 32, '#3a2f2c') +
		rect(196, 26, 150, 98, '#0c1122', `rx="5" stroke="${EDGE}" stroke-width="3"`) +
		[
			path('M202 32H340V118H202Z', '#3f82c8') + path('M202 118L240 72L268 102L296 64L340 118Z', '#3f9268') + circ(316, 50, 9, '#ffd76a'),
			path('M202 32H340V118H202Z', '#2f8f4e') + line('M271 32V118M202 75H214M328 75H340', '#dff2e4', 2) + `<circle cx="271" cy="75" r="17" fill="none" stroke="#dff2e4" stroke-width="2"/>` + circ(300, 90, 5, '#fff'),
		]
			.map((s, k) => `<g data-tv="${k}">${s}</g>`)
			.join('') +
		rect(262, 124, 18, 8, METAL) +
		rect(228, 132, 86, 5, METAL, 'rx="2"') +
		rect(212, 137, 118, 31, '#54433c') +
		circ(203, 121, 2.6, '#e0564a') +
		`<g transform="translate(58 122) rotate(8)">${rect(-44, -13, 92, 26, '#d7deee', 'rx="8"')}${circ(-30, 0, 5, '#e0564a')}${[-14, 0, 14, 28].map((x) => circ(x, -5, 3, '#56617f') + circ(x, 5, 3, '#56617f')).join('')}${path('M48 -7H54Q59 0 54 7H48Z', '#4a2233')}</g>`,
	waves: () => [{ from: [110, 131], to: [200, 121], L: 9, a: 6.5, w: 2, train: [46, 34] }],
	step: (q, t) => {
		const k = Math.floor(t / 4) % 2;
		show(q('[data-tv="0"]'), 1 - k);
		show(q('[data-tv="1"]'), k);
	},
};

const led: Scene = {
	art:
		rect(0, 0, 360, 200, '#0d1224') +
		`<path data-cone d="M140 70L76 168H332L214 70Z" opacity="0.260"/>` +
		rect(0, 166, 360, 34, '#241d22') +
		`<ellipse data-spot cx="206" cy="170" rx="122" ry="9" opacity="0.450"/>` +
		path('M52 166Q52 158 74 158T96 166Z', METAL) +
		line('M74 158L60 92L150 36L170 40', METAL, 6) +
		circ(60, 92, 6, EDGE) +
		`<g transform="translate(176 60) rotate(0)">${path('M-22 -30H22L42 8H-42Z', '#c3ccdf')}</g>` +
		`<ellipse data-bulb cx="176" cy="69" rx="30" ry="7"/>` +
		path('M156 160Q180 146 206 158Q232 146 256 160V169Q232 156 206 168Q180 156 156 169Z', '#e9edf7', 'data-book') +
		line('M206 158V168M166 158.500Q182 152 198 159M214 159Q230 152 246 158.500', '#56617f', 1.4),
	waves: (nm) => [100, 176, 252].map((x) => ({ from: [176 + (x - 176) * 0.3, 78] as [number, number], to: [x + 30 * ((x - 176) / 76), 150] as [number, number], L: nm / 34, a: 4.5, w: 2.2 })),
	step: (q, _t, nm) => {
		const c = css(ofWave(nm));
		for (const s of ['cone', 'spot', 'bulb']) q(`[data-${s}]`).setAttribute('fill', c);
		q('[data-book]').setAttribute('fill', c);
		show(q('[data-book]'), 0.85);
	},
};

const note: Scene = (() => {
	const r = rng(9);
	const fibers = Array.from({ length: 13 }, (_, k) => {
		const [x, y, a] = [30 + r() * 116, 92 + r() * 66, r() * 3.14];
		return line(`M${f(x)} ${f(y)}q${f(5 * Math.cos(a) + 2)} ${f(5 * Math.sin(a) - 2)} ${f(9 * Math.cos(a))} ${f(9 * Math.sin(a))}`, ['#ff6a5c', '#7dff8a', '#ffe45c'][k % 3], 1.8);
	}).join('');
	const sheet = (x: number, fill: string, ink: string, o: number) =>
		rect(x, 84, 140, 82, fill, `rx="3" stroke="${ink}" stroke-width="1"`) +
		rect(x + 6, 90, 128, 70, 'none', `stroke="${ink}" stroke-width="1" opacity="${o}"`) +
		line(`M${x + 34} 146V126Q${x + 70} 98 ${x + 106} 126V146M${x + 26} 146H${x + 114}M${x + 52} 146V117M${x + 70} 146V112M${x + 88} 146V117`, ink, 1.6, `opacity="${o}"`) +
		`<text x="${x + 12}" y="104" style="fill:${ink};font-weight:700" opacity="${o}">100</text>`;
	return {
		art:
			rect(0, 0, 360, 200, '#0a0c1c') +
			rect(30, 10, 300, 12, '#3a4468', 'rx="4"') +
			`<rect data-tube x="44" y="22" width="272" height="8" rx="4" fill="#9a6bff"/>` +
			path('M44 30H316L346 172H14Z', '#7a4bff', 'opacity="0.130"') +
			sheet(22, '#1d1a3c', '#8d84c8', 0.55) +
			line('M56 146V126Q92 98 128 126V146M48 146H136', '#7dffb0', 2.2, 'opacity="0.900"') +
			fibers +
			sheet(198, '#8fb0ff', '#4a63b8', 0.8) +
			text(92, 188, 'настоящая') +
			text(268, 188, 'подделка'),
		waves: () => [70, 116, 246, 292].map((x) => ({ from: [x, 32], to: [x, 82], L: 9, a: 4.5, w: 1.8 })),
	};
})();

const germ: Scene = (() => {
	const r = rng(31);
	const rods = Array.from({ length: 11 }, () => ({ x: (r() - 0.5) * 74, y: (r() - 0.5) * 74, a: r() * 180, die: 0.2 + r() * 0.45, v: 2 + r() * 3 })).filter((b) => Math.hypot(b.x, b.y) < 42);
	return {
		art:
			rect(0, 0, 360, 200, '#141a33') +
			rect(0, 170, 360, 30, '#1f2743') +
			rect(24, 60, 60, 110, '#28325a', 'stroke="#3b4878" stroke-width="2"') +
			circ(76, 118, 3, EDGE) +
			path('M112 40H352L360 200H60Z', '#8f7bff', 'opacity="0.120"') +
			rect(120, 18, 190, 14, '#c3ccdf', 'rx="3"') +
			`<rect x="130" y="32" width="170" height="8" rx="4" fill="#c9c2ff"/>` +
			rect(110, 136, 104, 7, METAL) +
			line('M122 143V172M202 143V172', METAL, 5) +
			path('M140 114H164L161 136H143Z', '#c3ccdf') +
			line('M190 130L236 126', PALE, 1.2, 'stroke-dasharray="3 3"') +
			circ(286, 122, 52, '#e9edf7', `stroke="${METAL}" stroke-width="5"`) +
			rods.map((_, k) => `<g data-rod="${k}">${rect(-9, -4, 18, 8, '#4c9a5c', 'rx="4"')}${line('M9 0q5 -4 8 0t8 0', '#4c9a5c', 1.4)}</g>`).join(''),
		waves: () => [
			{ from: [150, 42], to: [150, 110], L: 7.5, a: 4, w: 1.8 },
			{ from: [182, 42], to: [182, 134], L: 7.5, a: 4, w: 1.8 },
			{ from: [122, 42], to: [122, 134], L: 7.5, a: 4, w: 1.8 },
		],
		step: (q, t) => {
			// the bacteria swim until their moment comes, then they lie still and turn gray
			const u = saw(t, 9);
			rods.forEach((b, k) => {
				const s = Math.min(u, b.die) * 9;
				const dead = ramp(u, b.die, b.die + 0.05);
				const g = q(`[data-rod="${k}"]`);
				g.setAttribute('transform', `translate(${f(286 + b.x + 4 * Math.sin(b.v * s))} ${f(122 + b.y + 4 * Math.cos(b.v * s * 0.8))}) rotate(${f(b.a + 16 * Math.sin(b.v * s))})`);
				g.setAttribute('style', `filter:grayscale(${dead.toFixed(2)})`);
				show(g, (1 - 0.65 * dead) * Math.min(1, 12 * (1 - u)));
			});
		},
	};
})();

/** Mirrors of the printing machine: plasma → mirror → mask → mirror → wafer; the inclinations follow the law of reflection. */
const chip: Scene = (() => {
	const P = [
		[36, 62],
		[98, 156],
		[166, 34],
		[226, 124],
		[250, 40],
		[284, 146],
	] as [number, number][];
	const mirror = (k: number, w: number, c: string) => {
		// the normal halves the angle between the two rays
		const u = (a: [number, number], b: [number, number]) => {
			const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
			return [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
		};
		const [a, b] = [u(P[k], P[k - 1]), u(P[k], P[k + 1])];
		const n = Math.hypot(a[0] + b[0], a[1] + b[1]);
		const [nx, ny] = [(a[0] + b[0]) / n, (a[1] + b[1]) / n];
		return `<g transform="translate(${P[k][0]} ${P[k][1]}) rotate(${f((Math.atan2(nx, -ny) * 180) / Math.PI)})">${rect(-w, 0, 2 * w, 9, c, 'rx="2"')}${line(`M${-w} 0H${w}`, '#fff', 1.6)}</g>`;
	};
	const dies: string[] = [];
	for (let i = -4; i < 4; i++) for (let j = -2; j < 2; j++) if (Math.hypot((i + 0.5) / 4.3, (j + 0.5) / 2.4) < 0.98) dies.push(`<path data-die="${dies.length}" d="M${284 + 14 * i} ${163 + 10 * j}h12.500v8.500h-12.500z" fill="#c78bff"/>`);
	return {
		art:
			rect(0, 0, 360, 200, '#101529') +
			circ(P[0][0], P[0][1], 17, '#c78bff', 'opacity="0.250"') +
			circ(P[0][0], P[0][1], 7, '#f0dcff') +
			text(36, 38, 'олово') +
			mirror(1, 24, METAL) +
			mirror(2, 24, '#5a6785') +
			line('M150 16H182', '#ffd76a', 5, 'stroke-dasharray="5 4 9 4 3 4"') +
			mirror(3, 20, METAL) +
			mirror(4, 20, METAL) +
			text(98, 190, 'зеркало') +
			text(136, 26, 'рисунок', 'style="text-anchor:end"') +
			`<ellipse cx="284" cy="163" rx="66" ry="29" fill="#56617f" stroke="${EDGE}" stroke-width="1.500"/>` +
			dies.join(''),
		waves: () => P.slice(1).map((p, k) => ({ from: P[k], to: p, L: 7, a: 3.6, w: 1.8 })),
		step: (q, t) => {
			const n = Math.floor((saw(t, 9) * (dies.length + 6)) | 0);
			for (let k = 0; k < dies.length; k++) show(q(`[data-die="${k}"]`), k === n ? 1 : k < n ? 0.55 : 0.08);
		},
	};
})();

/** Spots of the B form of DNA: layer lines 1, 2, 3, 5 on a cross (the fourth is missing), the arcs of the tenth line on the axis. */
const dna: Scene = (() => {
	const [cx, cy, s] = [290, 100, 7.4];
	let spots = '';
	for (const n of [1, 2, 3, 5])
		for (const sx of [-1, 1])
			for (const sy of [-1, 1]) spots += `<ellipse cx="${f(cx + sx * n * 6.2)}" cy="${f(cy + sy * n * s)}" rx="${3.6 + n * 0.5}" ry="2.200" fill="#141a2c" opacity="${n === 5 ? 0.55 : 0.85}" transform="rotate(${sx * sy * 24} ${f(cx + sx * n * 6.2)} ${f(cy + sy * n * s)})"/>`;
	for (const sy of [-1, 1]) spots += line(`M${cx - 17} ${f(cy + sy * 57)}Q${cx} ${f(cy + sy * 66)} ${cx + 17} ${f(cy + sy * 57)}`, '#141a2c', 5, 'opacity="0.700"');
	const helix = (ph: number) => Array.from({ length: 37 }, (_, i) => `${i ? 'L' : 'M'}${f(150 + 13 * Math.sin((i / 36) * 4 * Math.PI + ph))} ${f(34 + (i / 36) * 132)}`).join('');
	const steps = Array.from({ length: 17 }, (_, i) => {
		const u = (i + 0.5) / 17;
		const a = 13 * Math.sin(u * 4 * Math.PI);
		const b = 13 * Math.sin(u * 4 * Math.PI + 2.4);
		return Math.abs(a - b) > 5 ? `M${f(150 + a)} ${f(34 + 132 * u)}L${f(150 + b)} ${f(34 + 132 * u)}` : '';
	}).join('');
	return {
		art:
			rect(0, 0, 360, 200, '#10172b') +
			rect(8, 78, 46, 44, METAL, 'rx="5"') +
			rect(54, 92, 12, 16, '#5a6785') +
			line(steps, '#8fb4ea', 2) +
			line(helix(0), '#ff9c5c', 4) +
			line(helix(2.4), '#62c8e0', 4) +
			rect(222, 28, 136, 144, '#d9dfec', 'rx="4"') +
			circ(cx, cy, 62, '#b9c2d6') +
			spots +
			circ(cx, cy, 6, '#f5f7fc') +
			text(31, 142, 'трубка') +
			text(290, 190, 'снимок'),
		waves: () => [
			{ from: [68, 100], to: [138, 100], L: 7, a: 4.5, w: 2 },
			{ from: [164, 96], to: [226, 62], L: 7, a: 3, o: 0.8 },
			{ from: [164, 104], to: [226, 138], L: 7, a: 3, o: 0.8 },
		],
	};
})();

const TOOTH = 'M0 -30C-10 -37 -27 -36 -28 -18C-28.500 -6 -21 0 -19.500 12C-18.500 26 -16 40 -11 39C-6 38 -8 14 0 14S6 38 11 39C16 40 18.500 26 19.500 12C21 0 28.500 -6 28 -18C27 -36 10 -37 0 -30Z';
const tooth: Scene = {
	art:
		rect(0, 0, 360, 200, '#141a2c') +
		path('M0 84H40Q54 84 54 96V104Q54 116 40 116H0Z', '#c3ccdf') +
		rect(54, 90, 16, 20, METAL, 'rx="2"') +
		`<g transform="translate(142 0)">${path('M-46 92Q0 74 46 92V176Q0 188 -46 176Z', '#c96a72')}<g transform="translate(0 100)">${path(TOOTH, '#f2ecdc')}${path('M-15 -29Q-6 -23 2 -29Q4 -20 -6 -18Q-14 -19 -15 -29Z', '#8d99b8')}</g></g>` +
		rect(204, 26, 150, 148, '#05070e', `rx="8" stroke="${EDGE}" stroke-width="2.500"`) +
		`<clipPath id="emsc-film"><rect x="206" y="28" width="146" height="144" rx="6"/></clipPath><g clip-path="url(#emsc-film)">${path('M206 100Q280 82 352 100V172H206Z', '#3a4152')}${[232, 326]
			.map((x) => `<g transform="translate(${x} 96) scale(0.900)">${path(TOOTH, '#aeb6c8')}</g>`)
			.join('')}<g transform="translate(279 96) scale(0.900)">${path(TOOTH, '#c3cada')}${path('M-15 -30Q-6 -24 2 -30Q4 -20 -6 -18Q-14 -19 -15 -30Z', '#ffffff')}${path('M15 -31Q26 -30 26 -18Q24 -14 18 -18Q13 -24 15 -31Z', '#2a3040')}${path('M-3 -8Q0 -11 3 -8L10 24H7L0 4L-7 24H-10Z', '#6d768c')}</g></g>` +
		text(142, 48, 'зуб') +
		text(279, 192, 'снимок'),
	waves: () => [
		{ from: [72, 94], to: [204, 82], L: 6, a: 3.4, w: 1.8 },
		{ from: [72, 100], to: [204, 100], L: 6, a: 3.4, w: 1.8 },
		{ from: [72, 106], to: [204, 118], L: 6, a: 3.4, w: 1.8 },
	],
};

/** Section of a head from above (nose to the right) and part of the 192 sources around it; all beams meet in the tumor. */
const gamma: Scene = (() => {
	const T: [number, number] = [190, 92];
	const N = 17;
	const src = Array.from({ length: N }, (_, k) => {
		const a = ((70 + (220 * k) / (N - 1)) * Math.PI) / 180;
		return [180 + 146 * Math.cos(a), 100 + 88 * Math.sin(a)] as [number, number];
	});
	return {
		art:
			rect(0, 0, 360, 200, '#0e1424') +
			line(src.map(([x, y], k) => `${k ? 'L' : 'M'}${f(x)} ${f(y)}`).join(''), '#56617f', 15) +
			src.map(([x, y]) => circ(+f(x), +f(y), 4, '#62e08e')).join('') +
			path('M250 92Q264 96 263 102Q262 108 250 110Z', '#c99a7c') +
			path('M168 34Q178 24 188 36ZM168 166Q178 176 188 164Z', '#c99a7c') +
			`<ellipse cx="180" cy="100" rx="76" ry="66" fill="#c99a7c"/><ellipse cx="180" cy="100" rx="70" ry="60" fill="#efe8d6"/><ellipse cx="180" cy="100" rx="64" ry="54" fill="#d99aa4"/>` +
			line('M116 100H244M132 74q10 -10 18 0t18 0M140 58q10 -7 18 1t16 -3M194 60q8 8 16 0t14 4M208 78q8 -8 14 0t14 2M128 122q10 10 18 0t18 0M142 140q8 7 16 -1t18 3M196 138q8 -8 16 0t14 -4M202 120q10 8 18 0t16 -1', '#a8606e', 2) +
			`<circle data-glow cx="${T[0]}" cy="${T[1]}" r="12" fill="#62ff9c"/>` +
			circ(T[0], T[1], 5, '#5a2436'),
		waves: () => src.filter((_, k) => k % 2 === 0).map((p) => ({ from: p, to: T, L: 5, a: 2.6, w: 1.4, o: 0.85 })),
		step: (q, t) => {
			show(q('[data-glow]'), 0.45 + 0.25 * Math.sin(4 * t));
		},
	};
})();

export const SCENES: Record<string, Scene> = { clock, fm, nav, wifi, oven, radar, cmb, thermal, remote, led, note, germ, chip, dna, tooth, gamma };
