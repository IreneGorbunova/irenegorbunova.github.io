/**
 * The velodrome of the opening scene (UtIntro.astro): the shape of its track in space and the view of a camera that
 * rides behind the cyclists. Meters, x and y on the floor, z up; the riders go counterclockwise (they turn left).
 * The path is the inner edge of the track, 250 м long; its curvature κ is 0 on the straights, 1/24,26 м on the turns and
 * grows evenly over 15 м between them, so each half of a lap turns by exactly π. The track is a strip 7 м wide that
 * rises to the outer edge at the angle β = 12° + 30° · κ/κ_max.
 */
import { clipNear, type V3 } from './view';

const DEG = Math.PI / 180;
const G = 9.8;
const HALF = 125; // м, a half of the inner edge
const B0 = 12 * DEG;
const B1 = 42 * DEG;
const LINE = 1; // м, the riders' line from the inner edge, along the slope
const WIDTH = 7;
const RAMP = 15;
const KMAX = 1 / (25 - LINE * Math.cos(B1)); // 25 м is the radius of the riders' line
const FLAT = Math.PI / KMAX - RAMP;
const A0 = (HALF - FLAT - 2 * RAMP) / 2; // the first turn begins here
const FOCUS = 262; // px
const [CX, CY] = [186, 112];
const NEAR = 0.6;

const wrap = (s: number, L: number) => ((s % L) + L) % L;
const kRel = (s: number) => {
	const q = wrap(s, HALF) - A0;
	return Math.min(1, Math.max(0, Math.min(q, FLAT + 2 * RAMP - q) / RAMP));
};

export const track = () => {
	// the inner edge, every 0,25 м
	const DS = 0.25;
	const SUB = 25;
	const N = (2 * HALF) / DS;
	const pts: { x: number; y: number; a: number }[] = [];
	let [x, y, a] = [0, 0, 0];
	for (let i = 0; i <= N; i++) {
		pts.push({ x, y, a });
		for (let j = 0; j < SUB; j++) {
			const h = DS / SUB;
			const am = a + (kRel(i * DS + (j + 0.5) * h) * KMAX * h) / 2;
			x += Math.cos(am) * h;
			y += Math.sin(am) * h;
			a += kRel(i * DS + (j + 0.5) * h) * KMAX * h;
		}
	}
	const edge = (s: number) => {
		const q = wrap(s, 2 * HALF) / DS;
		const i = Math.min(N - 1, Math.floor(q));
		const f = q - i;
		const [p, n] = [pts[i], pts[i + 1]];
		return { x: p.x + (n.x - p.x) * f, y: p.y + (n.y - p.y) * f, a: p.a + (n.a - p.a) * f };
	};
	/** The point w м up the slope from the inner edge, then `out` м farther outward on the level and `up` м higher. */
	const at = (s: number, w: number, out = 0, up = 0): V3 => {
		const e = edge(s);
		const b = B0 + (B1 - B0) * kRel(s);
		const l = w * Math.cos(b) + out; // to the right of the path
		return [e.x + Math.sin(e.a) * l, e.y - Math.cos(e.a) * l, w * Math.sin(b) + up];
	};

	type View = { eye: V3; F: V3; R: V3; U: V3; horizon: number; s: number };
	const view = (s: number): View => {
		const eye = at(s, 1.3, 0, 1.75);
		const to = at(s + 9, 1.3, 0, 1.15);
		const n = Math.hypot(to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]);
		const F = [0, 1, 2].map((i) => (to[i] - eye[i]) / n) as V3;
		const h = Math.hypot(F[0], F[1]);
		const R: V3 = [F[1] / h, -F[0] / h, 0];
		const U: V3 = [-F[2] * (F[0] / h), -F[2] * (F[1] / h), h];
		return { eye, F, R, U, horizon: CY + (FOCUS * F[2]) / h, s };
	};
	const cam = (v: View, p: V3): V3 => {
		const d = [p[0] - v.eye[0], p[1] - v.eye[1], p[2] - v.eye[2]];
		const dot = (a: V3) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2];
		return [dot(v.R), dot(v.U), dot(v.F)];
	};
	const px = (c: V3) => [CX + (FOCUS * c[0]) / c[2], CY - (FOCUS * c[1]) / c[2]];
	const poly = (v: View, ps: V3[]) => {
		const q = clipNear(ps.map((p) => cam(v, p)), NEAR).map(px);
		return q.length < 3 ? '' : `M${q.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`;
	};

	const STEP = 2.5;
	const layers = (v: View) => {
		const d: Record<string, string> = { lamps: '', stand: '', rows: '', fans0: '', fans1: '', fans2: '', fence0: '', fence1: '', azur: '', wood0: '', wood1: '', black: '', red: '', blue: '' };
		for (let i = 0; i < (2 * HALF) / STEP; i++) {
			const s = i * STEP;
			const s2 = s + STEP;
			const strip = (w1: number, w2: number, o1 = 0, o2 = 0, u1 = 0, u2 = 0) => poly(v, [at(s, w1, o1, u1), at(s2, w1, o1, u1), at(s2, w2, o2, u2), at(s, w2, o2, u2)]);
			const odd = i % 2;
			// the stands rise from the fence to a level edge 10 м above the floor; the seats and people every 2,5 м
			const top = 10;
			const zo = at(s, WIDTH)[2];
			const zo2 = at(s2, WIDTH)[2];
			d.stand += poly(v, [at(s, WIDTH, 0.3, 0.6), at(s2, WIDTH, 0.3, 0.6), at(s2, WIDTH, 11, top - zo2), at(s, WIDTH, 11, top - zo)]);
			for (let r = 1; r < 6; r++) {
				const k = r / 6;
				const out = 0.3 + 10.7 * k;
				const up = 0.6 + (top - zo - 0.6) * k;
				const up2 = 0.6 + (top - zo2 - 0.6) * k;
				const [a, b] = [cam(v, at(s, WIDTH, out, up)), cam(v, at(s2, WIDTH, out, up2))];
				if (a[2] > NEAR && b[2] > NEAR) {
					const [p, q] = [px(a), px(b)];
					d.rows += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
				}
				for (const half of [0.25, 0.75]) {
					const j = ((i % (HALF / STEP)) * 2 + (half > 0.5 ? 1 : 0)) * 7 + r * 13;
					if (j % 5 === 0) continue; // an empty seat
					const c = cam(v, at(s + half * STEP, WIDTH, out, 0.45 + 0.6 + (top - zo - 0.6) * k));
					if (c[2] < 3) continue;
					const p = px(c);
					const rad = (FOCUS * 0.28) / c[2];
					if (p[0] < -9 || p[0] > 369) continue;
					d[`fans${j % 3}`] += `M${(p[0] - rad).toFixed(1)} ${p[1].toFixed(1)}a${rad.toFixed(1)} ${rad.toFixed(1)} 0 1 1 ${(2 * rad).toFixed(1)} 0v${(1.6 * rad).toFixed(1)}h${(-2 * rad).toFixed(1)}Z`;
				}
			}
			d[i % 10 < 5 ? 'fence0' : 'fence1'] += strip(WIDTH, WIDTH, 0, 0.1, 0, 1);
			d[odd ? 'wood1' : 'wood0'] += strip(0, WIDTH);
			// the lines and the blue band in shorter pieces near the camera, so that they bend smoothly
			const near = wrap(s - v.s + STEP, 2 * HALF) < 18;
			const n = near ? 6 : 1;
			for (let k = 0; k < n; k++) {
				const [q, r] = [s + (STEP * k) / n, s + (STEP * (k + 1)) / n];
				const band = (w1: number, w2: number, o = 0) => poly(v, [at(q, w1, o), at(r, w1, o), at(r, w2), at(q, w2)]);
				d.azur += band(0, 0, -0.9);
				d.black += band(0.175, 0.225);
				d.red += band(0.875, 0.925);
				d.blue += band(2.425, 2.475);
			}
			if (i % 5 === 0) d.lamps += poly(v, [at(s, 1, 0, 11), at(s + 1.6, 1, 0, 11), at(s + 1.6, 1, 1.2, 11), at(s, 1, 1.2, 11)]);
		}
		return d;
	};

	/** Where the wheels of a rider at s stand on the picture, how far he is turned (rad, clockwise) and the scale, px per см. */
	const stand = (v: View, s: number, speed: number) => {
		const e = edge(s);
		const lean = Math.atan((speed * speed * kRel(s)) / (25 * G));
		const p = at(s, LINE);
		const top: V3 = [p[0] - Math.sin(e.a) * Math.sin(lean), p[1] + Math.cos(e.a) * Math.sin(lean), p[2] + Math.cos(lean)];
		const [a, b] = [px(cam(v, p)), px(cam(v, top))];
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		return { x: a[0], y: a[1], turn: Math.atan2(b[0] - a[0], a[1] - b[1]), scale: l / 100 };
	};
	return { HALF, view, layers, stand };
};
