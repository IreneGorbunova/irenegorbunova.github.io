/**
 * Small animated scenes for «Поступательное движение» (Irina, 5 Dec 2026: «нужно ещё пример поступательного движения, и
 * сделать задания прям в этой части главы с разными движениями»), used by MotionCards.astro. Every scene is a side or
 * top view in a 220 × 140 px box; a red line is drawn on the body («прямая, проведённая в теле»), and its «ghosts» —
 * the same line at five (four) moments of the motion — show at a glance whether it stays parallel to itself.
 *
 * Each scene: `view` is its static SVG markup (parts that move carry data-p), `frame(t)` the attributes of the moving
 * parts at the time t (s), `seg(t)` the red line in the box's coordinates, `ghosts` the moments of the ghost lines.
 * Motions are schematic and slowed where said:
 *   lift    — the cabin rides up and down 72 px, cos-shaped, period 6 s;
 *   drawer  — the drawer slides out 44 px and back, period 4 s (side view, the side panel of the desk drawn as an outline);
 *   car     — the car drives right at 60 px/s (loop 5 s); its wheels (r = 10 px) roll without slipping, angle = x / r;
 *   door    — top view; the door turns on its hinge 0…80° and back, period 5 s;
 *   top     — a spinning top, its disk seen at an angle; one turn in 1,5 s (a real top turns 10–30 times a second);
 *   sled    — a straight slope of 26,6°, the sled slides 160 px with constant acceleration in 2,5 s, waits 0,8 s;
 *   pendulum— a clock pendulum, amplitude 22°, period 2 s (a pendulum about 1 м long: T = 2π√(l/g) = 2,0 с);
 *   coupling— the coupling rod of a locomotive: two wheels (r = 32 px) turn once in 2,4 s, the crank pins 18 px from
 *             the axles in the same phase; the sleepers run back at the rolling speed 32 px · 2π / 2,4 s = 83,8 px/s;
 *   ball    — a ball (r = 20 px) rolls without slipping back and forth over 140 px, period 4 s, angle = x / r;
 *   swing   — a «boat» swing on two parallel hangers of equal length (76 px), amplitude 28°, period 3 s;
 *   barrier — a barrier arm turns up by 80° in 1,5 s (eased), stays 1 s, turns down in 1,5 s, stays 1 s.
 */
type Attrs = Record<string, Record<string, string | number>>;
export type Seg = [number, number, number, number];
export interface Scene {
	view: string;
	P: number;
	frame: (t: number) => Attrs;
	seg: (t: number) => Seg;
	ghosts: number[];
}

const f = (v: number) => v.toFixed(1);
const D = Math.PI / 180;
const ease = (u: number) => {
	const t = Math.min(1, Math.max(0, u));
	return t * t * (3 - 2 * t);
};
/** A point (x, y) of a part turned by `deg` about (0, 0) and moved by (dx, dy). */
const tp = (x: number, y: number, deg: number, dx: number, dy: number): [number, number] => {
	const c = Math.cos(deg * D);
	const s = Math.sin(deg * D);
	return [dx + x * c - y * s, dy + x * s + y * c];
};
const segOf = (a: [number, number], b: [number, number]): Seg => [a[0], a[1], b[0], b[1]];
const wheel = (r: number, n: number, cls = 'tr-spoke') =>
	`<circle class="tr-tyre" r="${r}"/>` +
	Array.from({ length: n }, (_, i) => `<line class="${cls}" x1="0" y1="0" x2="${f(r * Math.cos((i * 2 * Math.PI) / n))}" y2="${f(r * Math.sin((i * 2 * Math.PI) / n))}"/>`).join('') +
	`<circle class="tr-hub" r="${Math.max(2.5, r / 6)}"/>`;

// ——— lift
const liftY = (t: number) => 50 - 36 * Math.cos((2 * Math.PI * t) / 6);
const lift: Scene = {
	view:
		`<rect class="tr-wall" x="70" y="6" width="80" height="130"/>` +
		`<path class="tr-ink" d="M70 6 V136 M150 6 V136"/>` +
		`<path class="tr-faint" d="M70 52 H58 M70 94 H58 M150 52 H162 M150 94 H162"/>` +
		`<line class="tr-cable" data-p="cable" x1="110" y1="6" x2="110" y2="14"/>` +
		`<g data-p="cab"><rect class="tr-body" x="0" y="0" width="50" height="40" rx="2"/><line class="tr-ink" x1="25" y1="4" x2="25" y2="38"/></g>`,
	P: 6,
	frame: (t) => ({ cable: { y2: f(liftY(t)) }, cab: { transform: `translate(85 ${f(liftY(t))})` } }),
	seg: (t) => [91, liftY(t) + 34, 129, liftY(t) + 6],
	ghosts: [0, 0.75, 1.5, 2.25, 3],
};

// ——— drawer
const drawerX = (t: number) => 64 + 44 * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 4));
const drawer: Scene = {
	view:
		`<rect class="tr-wood" x="10" y="38" width="170" height="9" rx="1.5"/>` +
		`<rect class="tr-outline" x="18" y="47" width="152" height="85"/>` +
		`<rect class="tr-wood-dark" x="22" y="47" width="8" height="85"/>` +
		`<g data-p="dr"><rect class="tr-body" x="0" y="0" width="100" height="28" rx="1.5"/><rect class="tr-wood" x="100" y="-4" width="7" height="36" rx="1.5"/><path class="tr-ink tr-thick" d="M107 10 h4 v8 h-4"/></g>`,
	P: 4,
	frame: (t) => ({ dr: { transform: `translate(${f(drawerX(t))} 60)` } }),
	seg: (t) => [drawerX(t) + 8, 84, drawerX(t) + 92, 64],
	ghosts: [0, 0.5, 1, 1.5, 2],
};

// ——— car
const carX = (t: number) => -80 + 60 * (t % 5);
const car: Scene = {
	view:
		`<rect class="tr-ground" x="0" y="112" width="220" height="28"/>` +
		`<path class="tr-lane" d="M6 126 H40 M70 126 H104 M134 126 H168 M198 126 H220"/>` +
		`<g data-p="body"><path class="tr-body" d="M0 40 V24 Q0 22 3 22 H14 L22 6 Q23 4 26 4 H52 Q55 4 57 6 L66 22 H73 Q76 22 76 25 V40 Z"/><path class="tr-glass" d="M18 21 L25 8 H37 V21 Z M41 21 V8 H52 L60 21 Z"/></g>` +
		`<g data-p="w1">${wheel(10, 5, 'tr-spoke')}<line class="tr-mark-thin" x1="0" y1="0" x2="10" y2="0"/></g>` +
		`<g data-p="w2">${wheel(10, 5, 'tr-spoke')}<line class="tr-mark-thin" x1="0" y1="0" x2="10" y2="0"/></g>`,
	P: 5,
	frame: (t) => {
		const x = carX(t);
		const a = (((x + 80) / 10) * 180) / Math.PI;
		return {
			body: { transform: `translate(${f(x)} 62)` },
			w1: { transform: `translate(${f(x + 16)} 102) rotate(${f(a)})` },
			w2: { transform: `translate(${f(x + 60)} 102) rotate(${f(a)})` },
		};
	},
	seg: (t) => [carX(t) + 29, 99, carX(t) + 50, 69],
	ghosts: [90 / 60, 125 / 60, 160 / 60, 195 / 60, 230 / 60],
};

// ——— door, top view
const doorA = (t: number) => 40 * (1 - Math.cos((2 * Math.PI * t) / 5));
const door: Scene = {
	view:
		`<rect class="tr-floor" x="0" y="40" width="220" height="100"/>` +
		`<path class="tr-wallTop" d="M0 34 H50 M150 34 H220"/>` +
		`<path class="tr-plan" d="M146 36 A92 92 0 0 1 70 126"/>` +
		`<g data-p="door"><rect class="tr-wood" x="0" y="-3.5" width="92" height="7" rx="1.5"/></g>` +
		`<circle class="tr-hub" cx="54" cy="36" r="3.5"/>`,
	P: 5,
	frame: (t) => ({ door: { transform: `translate(54 36) rotate(${f(doorA(t))})` } }),
	seg: (t) => segOf(tp(8, 0, doorA(t), 54, 36), tp(88, 0, doorA(t), 54, 36)),
	ghosts: [0, 0.625, 1.25, 1.875, 2.5],
};

// ——— spinning top
const topPhi = (t: number) => (2 * Math.PI * t) / 1.5;
const topSeg = (t: number): Seg => {
	const c = Math.cos(topPhi(t));
	const s = Math.sin(topPhi(t));
	return [110 + 40 * c, 54 + 11 * s, 110 - 40 * c, 54 - 11 * s];
};
const top: Scene = {
	view:
		`<ellipse class="tr-shadow" cx="112" cy="122" rx="30" ry="5"/>` +
		`<path class="tr-body" d="M66 54 Q70 80 110 120 Q150 80 154 54 Z"/>` +
		`<ellipse class="tr-disk" cx="110" cy="54" rx="44" ry="13"/>` +
		`<path class="tr-ink" d="M66 54 Q70 80 110 120 Q150 80 154 54"/>` +
		`<g data-p="stem"><rect class="tr-wood-dark" x="106" y="22" width="8" height="32" rx="3"/></g>`,
	P: 1.5,
	frame: () => ({}),
	seg: topSeg,
	ghosts: [0, 0.1875, 0.375, 0.5625],
};

// ——— sled on a straight slope
const SL = (26.565 * Math.PI) / 180;
const sledD = (t: number) => {
	const u = t % 3.3;
	return 10 + 160 * Math.min(1, (u / 2.5) ** 2);
};
const sledXY = (d: number): [number, number] => [14 + d * Math.cos(SL), 26 + d * Math.sin(SL)];
const sled: Scene = {
	view:
		`<path class="tr-snow" d="M14 26 L206 122 V140 H0 V26 Z"/>` +
		`<path class="tr-ink" d="M14 26 L206 122"/>` +
		`<g data-p="sled"><path class="tr-runner" d="M-2 -1 H38 Q46 -1 46 -8"/><path class="tr-ink" d="M6 -1 V-5 M32 -1 V-5"/><rect class="tr-wood" x="0" y="-12" width="40" height="7" rx="2"/></g>`,
	P: 3.3,
	frame: (t) => {
		const [x, y] = sledXY(sledD(t));
		return { sled: { transform: `translate(${f(x)} ${f(y)}) rotate(26.57)` } };
	},
	seg: (t) => {
		const [x, y] = sledXY(sledD(t));
		return segOf(tp(3, -6, 26.57, x, y), tp(37, -11, 26.57, x, y));
	},
	ghosts: [0, 2.5 * Math.sqrt(0.25), 2.5 * Math.sqrt(0.5), 2.5 * Math.sqrt(0.75), 2.5],
};

// ——— clock pendulum
const pendA = (t: number) => 22 * Math.sin((2 * Math.PI * t) / 2);
const pendulum: Scene = {
	view:
		`<rect class="tr-wood-dark" x="70" y="6" width="80" height="8" rx="2"/>` +
		`<g data-p="pend"><rect class="tr-body" x="-4" y="0" width="8" height="96" rx="3"/><circle class="tr-bob" cx="0" cy="102" r="13"/></g>` +
		`<circle class="tr-hub" cx="110" cy="14" r="3.5"/>`,
	P: 2,
	frame: (t) => ({ pend: { transform: `translate(110 14) rotate(${f(-pendA(t))})` } }),
	seg: (t) => segOf(tp(0, 14, -pendA(t), 110, 14), tp(0, 88, -pendA(t), 110, 14)),
	ghosts: [],
};
// the pendulum's ghosts at −22°, −11°, 0°, 11°, 22°
pendulum.ghosts = [-22, -11, 0, 11, 22].map((a) => (2 / (2 * Math.PI)) * Math.asin(a / 22));

// ——— coupling rod of a locomotive
const cplA = (t: number) => (360 * t) / 2.4;
const pin = (cx: number, t: number): [number, number] => [cx + 18 * Math.cos(cplA(t) * D), 86 + 18 * Math.sin(cplA(t) * D)];
const coupling: Scene = {
	view:
		`<rect class="tr-ground" x="0" y="122" width="220" height="18"/>` +
		`<g data-p="ties">${Array.from({ length: 10 }, (_, i) => `<rect class="tr-wood-dark" x="${i * 30}" y="121" width="14" height="6"/>`).join('')}</g>` +
		`<path class="tr-rail" d="M0 119.5 H220"/>` +
		`<rect class="tr-body" x="20" y="10" width="180" height="30" rx="4"/>` +
		`<g data-p="wa">${wheel(32, 8)}</g><g data-p="wb">${wheel(32, 8)}</g>` +
		`<g data-p="rod"><rect class="tr-rod" x="-7" y="-4.5" width="110" height="9" rx="4.5"/><circle class="tr-hub" cx="0" cy="0" r="3"/><circle class="tr-hub" cx="96" cy="0" r="3"/></g>`,
	P: 2.4,
	frame: (t) => {
		const [x, y] = pin(62, t);
		const sh = -((83.776 * t) % 30);
		return {
			wa: { transform: `translate(62 86) rotate(${f(cplA(t))})` },
			wb: { transform: `translate(158 86) rotate(${f(cplA(t))})` },
			rod: { transform: `translate(${f(x)} ${f(y)})` },
			ties: { transform: `translate(${f(sh)} 0)` },
		};
	},
	seg: (t) => {
		const [x, y] = pin(62, t);
		return [x + 8, y, x + 88, y];
	},
	ghosts: [0, 0.6, 1.2, 1.8],
};

// ——— ball rolling back and forth
const ballX = (t: number) => 110 - 70 * Math.cos((2 * Math.PI * t) / 4);
const ballA = (t: number) => (((ballX(t) - 40) / 20) * 180) / Math.PI;
const ball: Scene = {
	view: `<rect class="tr-ground" x="0" y="116" width="220" height="24"/>` + `<g data-p="ball"><circle class="tr-bob" r="20"/></g>`,
	P: 4,
	frame: (t) => ({ ball: { transform: `translate(${f(ballX(t))} 96) rotate(${f(ballA(t))})` } }),
	seg: (t) => segOf(tp(-17, 0, ballA(t), ballX(t), 96), tp(17, 0, ballA(t), ballX(t), 96)),
	ghosts: [0, 0.5, 1, 1.5, 2],
};

// ——— «boat» swing on two parallel hangers
const swA = (t: number) => 28 * Math.sin((2 * Math.PI * t) / 3);
const hang = (px: number, t: number): [number, number] => [px + 76 * Math.sin(swA(t) * D), 16 + 76 * Math.cos(swA(t) * D)];
const swing: Scene = {
	view:
		`<rect class="tr-wood-dark" x="36" y="8" width="148" height="9" rx="2"/>` +
		`<path class="tr-ink" d="M44 17 L30 136 M176 17 L190 136"/>` +
		`<line class="tr-cable" data-p="h1" x1="80" y1="16" x2="80" y2="92"/><line class="tr-cable" data-p="h2" x1="140" y1="16" x2="140" y2="92"/>` +
		`<g data-p="boat"><path class="tr-wood" d="M-14 0 H74 Q70 20 52 22 H8 Q-10 20 -14 0 Z"/></g>` +
		`<circle class="tr-hub" cx="80" cy="16" r="3"/><circle class="tr-hub" cx="140" cy="16" r="3"/>`,
	P: 3,
	frame: (t) => {
		const [x1, y1] = hang(80, t);
		const [x2, y2] = hang(140, t);
		return { h1: { x2: f(x1), y2: f(y1) }, h2: { x2: f(x2), y2: f(y2) }, boat: { transform: `translate(${f(x1)} ${f(y1)})` } };
	},
	seg: (t) => {
		const [x, y] = hang(80, t);
		return [x - 2, y + 17, x + 62, y + 4];
	},
	ghosts: [-28, -14, 0, 14, 28].map((a) => (3 / (2 * Math.PI)) * Math.asin(a / 28)),
};

// ——— barrier arm
const BAR = 80;
const barA = (t: number) => {
	const u = t % 5;
	if (u < 1.5) return -BAR * ease(u / 1.5);
	if (u < 2.5) return -BAR;
	if (u < 4) return -BAR * (1 - ease((u - 2.5) / 1.5));
	return 0;
};
const barrier: Scene = {
	view:
		`<rect class="tr-ground" x="0" y="124" width="220" height="16"/>` +
		`<rect class="tr-body" x="30" y="100" width="20" height="24" rx="2"/>` +
		`<g data-p="arm"><rect class="tr-wood-dark" x="-24" y="-6" width="20" height="12" rx="2"/><rect class="tr-arm" x="0" y="-4.5" width="96" height="9" rx="3"/></g>` +
		`<circle class="tr-hub" cx="40" cy="104" r="3.5"/>`,
	P: 5,
	frame: (t) => ({ arm: { transform: `translate(40 104) rotate(${f(barA(t))})` } }),
	seg: (t) => segOf(tp(10, 0, barA(t), 40, 104), tp(92, 0, barA(t), 40, 104)),
	// at 0°, −20°, −40°, −60°, −80° (the inverse of the eased rise)
	ghosts: [0, 0.25, 0.5, 0.75, 1].map((p) => {
		let lo = 0;
		let hi = 1;
		for (let i = 0; i < 40; i++) {
			const m = (lo + hi) / 2;
			if (ease(m) < p) lo = m;
			else hi = m;
		}
		return 1.5 * lo;
	}),
};

export const SCENES: Record<string, Scene> = { lift, drawer, car, door, top, sled, pendulum, coupling, ball, swing, barrier };
