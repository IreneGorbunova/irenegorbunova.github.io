/**
 * The pictures of ExperimentTask.astro (340 × 256), one experiment each:
 *   flask    water of 100 г is heated in a flask closed by a stopper with a thin tube, 20 → 60 °C. Its volume grows from 100,2 to
 *            101,7 мл (density 998,2 → 983,2 кг/м³), so in a tube 5 мм wide the level rises by 77 мм. 1 unit = 1 мм, minutes in 4 s.
 *   jelly    two drops of ink on set jelly after a day, at 5 and 20 °C, seen from above. Only diffusion spreads the ink there: there are
 *            no streams in a jelly. The spot is a Gaussian with σ² = r₀² + 2Dt, r₀ = 2 мм, D = 4·10⁻¹⁰ м²/с at 20 °C and T/η times
 *            less at 5 °C (2,5·10⁻¹⁰); σ = 6,9 and 8,5 мм after a day. The ink hides 1 − exp(−420 мм²/σ² ·
 *            exp(−r²/2σ²)) of the light, so the edge, where 30 % are hidden, is 17 and 20 мм from the middle. 2,6 units per мм, a day in 5 s.
 *   smoke    grains of smoke in air under a microscope, each on its own random walk.
 *   scent    one molecule of perfume (molar mass 150 г/моль) among 80 molecules of air (29): elastic disks in the plane, computed
 *            collision by collision. A real one flies at √(8kT/πm) ≈ 200 м/с, as the question says.
 *   balloon  a rubber balloon with helium in a day: 30 → 19 см across. At 19 см (3,6 л) the helium still lifts the 3 г of rubber and the
 *            thread: 1,02 г per liter. 3 units per см.
 */
import { ease, rng, set } from '../g7/kit';
import { add, lens, n1, part, show, type Scene } from '../g7/taskScenes';

const flask: Scene = (svg) => {
	const X = 112;
	const [cy, r] = [150, 29];
	const [START, END] = [102, 25]; // the levels in the tube, units
	const NECK = 116;
	add(svg, 'rect', { class: 'tsk-ground', x: 0, y: 244, width: 340, height: 12 });
	// the stand with its ring under the flask
	add(svg, 'path', { class: 'mxt-iron', d: `M34 244V40M20 243H76M34 ${cy + r + 3}H${X + 24}` });
	// the spirit lamp
	const fire = add(svg, 'g');
	add(fire, 'path', { class: 'mxt-fire', d: `M${X - 8} 208q-5 -10 8 -22q13 12 8 22z` });
	add(fire, 'path', { class: 'mxt-fire is-in', d: `M${X - 4} 208q-2 -6 4 -12q6 6 4 12z` });
	add(svg, 'path', { class: 'mxt-lamp', d: `M${X - 22} 244q-4 -24 14 -28v-8h16v8q18 4 14 28z` });
	// the water, then the glass over it
	add(svg, 'circle', { class: 'mxt-tea', cx: X, cy, r });
	add(svg, 'rect', { class: 'mxt-tea', x: X - 8, y: NECK - 6, width: 16, height: 16 });
	const column = add(svg, 'rect', { class: 'mxt-tea', x: X - 2.5, width: 5 });
	add(svg, 'path', { class: 'mxt-glass', d: `M${X - 9} ${NECK - 12}V${cy - r + 1.5}A${r + 1} ${r + 1} 0 1 0 ${X + 9} ${cy - r + 1.5}V${NECK - 12}` });
	add(svg, 'path', { class: 'mxt-glass', d: `M${X - 3.6} ${NECK + 6}V10M${X + 3.6} ${NECK + 6}V10` });
	add(svg, 'path', { class: 'mxt-cork', d: `M${X - 10} ${NECK - 14}H${X - 4.4}V${NECK - 4}H${X - 8.5}ZM${X + 10} ${NECK - 14}H${X + 4.4}V${NECK - 4}H${X + 8.5}Z` });
	// the first level, and the mass that has not changed
	add(svg, 'path', { class: 'tsk-dash', d: `M${X - 38} ${START}H${X + 38}` });
	add(svg, 'text', { x: 264, y: 30, 'text-anchor': 'middle' }, 'температура воды');
	const temp = add(svg, 'text', { class: 't-strong t-num', x: 264, y: 50, 'text-anchor': 'middle' });
	const mass = add(svg, 'g');
	add(mass, 'text', { x: 264, y: 74, 'text-anchor': 'middle' }, 'масса воды');
	add(mass, 'text', { class: 't-strong t-num', x: 264, y: 94, 'text-anchor': 'middle' }, '100 г');
	const glass = lens(svg, 260, 168, 60, { x: X + 14, y: cy });
	// one patch of water: the same molecules, a little farther apart
	const rnd = rng(41);
	const mol: { x: number; y: number; a: number; e: SVGCircleElement }[] = [];
	for (let i = -4; i <= 4; i++)
		for (let j = -4; j <= 4; j++) mol.push({ x: i * 17 + (j % 2 ? 8.5 : 0) + (rnd() - 0.5) * 6, y: j * 15.5 + (rnd() - 0.5) * 5, a: rnd() * 6.3, e: add(glass.in, 'circle', { class: 'mxt-mol', r: 6.6 }) });
	return ({ t, hint, done }) => {
		const loops = t % 7.5;
		const u = done > 0 ? Math.max(done, 0) : ease(part(loops, 0.8, 4.8)); // once answered, the hot water stays
		const hot = done > 0 ? 1 : u;
		set(column, { y: n1(START + (END - START) * hot), height: n1(NECK + 10 - START + (START - END) * hot) });
		temp.textContent = `${Math.round(20 + 40 * hot)} °C`;
		show(fire, done > 0 || loops > 0.4 ? 1 : 0);
		show(mass, hint);
		show(glass.root, done);
		if (done > 0) {
			show(mass, 1 - done);
			const s = 1 + 0.16 * ease(part(t % 6, 1, 2.6)) * (1 - part(t % 6, 5.6, 6));
			for (const m of mol) set(m.e, { cx: n1(260 + m.x * s + Math.sin(t * 7 + m.a)), cy: n1(168 + m.y * s + Math.cos(t * 6 + m.a * 2)) });
		}
	};
};

const jelly: Scene = (svg) => {
	const K = 2.6; // units per мм
	const R = 28 * K;
	const Y = 112;
	const D = [2.5e-4, 4e-4]; // мм²/с: in the refrigerator, in the room
	const spot = D.map((d, i) => {
		const x = 86 + i * 168;
		add(svg, 'circle', { class: 'mxt-dish', cx: x, cy: Y, r: n1(R + 5) });
		add(svg, 'circle', { class: 'mxt-jelly', cx: x, cy: Y, r: n1(R) });
		const id = `mxt-ink-${i}`;
		const grad = add(add(svg, 'defs'), 'radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx: x, cy: Y, r: n1(R) });
		const stops = Array.from({ length: 15 }, (_, k) => add(grad, 'stop', { class: 'mxt-ink', offset: (k / 14).toFixed(3) }));
		add(svg, 'circle', { fill: `url(#${id})`, cx: x, cy: Y, r: n1(R) });
		add(svg, 'text', { class: 't-title', x, y: 215, 'text-anchor': 'middle' }, ['первая', 'вторая'][i]);
		const temp = add(svg, 'text', { class: 't-strong', x, y: 235, 'text-anchor': 'middle' }, ['холодильник, 5 °C', 'комната, 20 °C'][i]);
		return { d, x, stops, temp };
	});
	// the edge of the first spot, drawn on both dishes
	const edge = spot.map((s) => add(svg, 'circle', { class: 'tsk-dash', cx: s.x, cy: Y }));
	const clock = add(svg, 'text', { class: 't-strong t-num', x: 170, y: 22, 'text-anchor': 'middle' });
	return ({ t, q, hint, done }) => {
		const all = q > 0 || done > 0;
		const u = all ? 1 : part(t % 8.5, 0.6, 5.6);
		const hours = 24 * u;
		clock.textContent = `прошло ${Math.floor(hours)} ч`;
		const sigma2 = (d: number) => 4 + 2 * d * hours * 3600;
		for (const s of spot) {
			const v = sigma2(s.d);
			s.stops.forEach((e, k) => set(e, { 'stop-opacity': (1 - Math.exp((-420 / v) * Math.exp(-(((k / 14) * 28) ** 2) / (2 * v)))).toFixed(3) }));
			show(s.temp, q > 0 ? 1 : done);
		}
		// where the ink still hides 30 % of the light
		const v = sigma2(D[0]);
		const a = 420 / v;
		for (const e of edge) {
			set(e, { r: n1(K * Math.sqrt(Math.max(0, 2 * v * Math.log(a / 0.357)))) });
			show(e, q > 0 ? 1 : hint);
		}
	};
};

const smoke: Scene = (svg) => {
	const [X, Y, R] = [170, 128, 116];
	const id = 'mxt-smoke';
	add(add(svg, 'clipPath', { id }), 'circle', { cx: X, cy: Y, r: R });
	add(svg, 'circle', { class: 'mxt-field', cx: X, cy: Y, r: R });
	const g = add(svg, 'g', { 'clip-path': `url(#${id})` });
	const rnd = rng(7);
	const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
	const home = [
		[-58, -52], [8, -76], [62, -40], [-82, 10], [-18, -8], [46, 22], [88, 34], [-46, 60], [14, 76],
	];
	const trails = [0, 2, 5, 7].map((i) => ({ i, e: add(g, 'path', { class: 'mxt-trail' }), pts: [] as string[] }));
	const air = Array.from({ length: 70 }, () => {
		const a = rnd() * 6.283;
		return { x: X - R + rnd() * 2 * R, y: Y - R + rnd() * 2 * R, vx: 95 * Math.cos(a), vy: 95 * Math.sin(a), e: add(g, 'circle', { class: 'mxt-air', r: 2 }) };
	});
	const grain = home.map(([x, y], i) => ({ x: X + x, y: Y + y, to: { x: X + x, y: Y + y }, r: 4.5 + (i % 3) * 0.7, e: add(g, 'circle', { class: 'mxt-smoke' }) }));
	add(svg, 'circle', { class: 'mxt-ring', cx: X, cy: Y, r: R });
	let next = 0;
	return ({ t, dt, hint, done }) => {
		next -= dt;
		if (next <= 0) {
			next = 0.09;
			grain.forEach((s, i) => {
				s.to = { x: s.to.x + gauss() * 3.8 - (s.to.x - X - home[i][0]) * 0.04, y: s.to.y + gauss() * 3.8 - (s.to.y - Y - home[i][1]) * 0.04 };
			});
			for (const tr of trails) {
				tr.pts.push(`${n1(grain[tr.i].to.x)} ${n1(grain[tr.i].to.y)}`);
				if (tr.pts.length > 90) tr.pts.shift();
			}
		}
		if (t < dt * 1.5) trails.forEach((tr) => (tr.pts = []));
		const k = Math.min(1, dt * 14);
		for (const s of grain) {
			s.x += (s.to.x - s.x) * k;
			s.y += (s.to.y - s.y) * k;
			set(s.e, { cx: n1(s.x), cy: n1(s.y), r: n1(s.r) });
		}
		for (const tr of trails) {
			set(tr.e, { d: tr.pts.length > 1 ? `M${tr.pts.join('L')}` : '' });
			show(tr.e, hint * 0.9);
		}
		for (const m of air) {
			show(m.e, done);
			if (!done) continue;
			m.x += m.vx * dt;
			m.y += m.vy * dt;
			if (m.x < X - R) m.x += 2 * R;
			if (m.x > X + R) m.x -= 2 * R;
			if (m.y < Y - R) m.y += 2 * R;
			if (m.y > Y + R) m.y -= 2 * R;
			// it bounces off a grain
			for (const s of grain) {
				const [dx, dy] = [m.x - s.x, m.y - s.y];
				const d = Math.hypot(dx, dy);
				const vn = (m.vx * dx + m.vy * dy) / (d || 1);
				if (d < s.r + 2 && vn < 0) {
					m.vx -= (2 * vn * dx) / d;
					m.vy -= (2 * vn * dy) / d;
				}
			}
			set(m.e, { cx: n1(m.x), cy: n1(m.y) });
		}
	};
};

const scent: Scene = (svg) => {
	const [W, H] = [340, 256];
	const SPEED = 88; // units a second, the mean speed of a molecule of air
	const trail = add(svg, 'path', { class: 'mxt-path' });
	interface Ball { x: number; y: number; vx: number; vy: number; r: number; m: number; e: SVGCircleElement }
	let balls: Ball[] = [];
	let pts: string[] = [];
	const layer = add(svg, 'g');
	const name = add(svg, 'text', { class: 't-halo mxt-name' }, 'молекула духов');
	const start = () => {
		layer.replaceChildren();
		const rnd = rng(23);
		balls = [{ x: 24, y: 128, vx: SPEED * 0.75, vy: 6, r: 8, m: 150 / 29, e: add(layer, 'circle', { class: 'mxt-scent' }) }];
		while (balls.length < 81) {
			const b = { x: 6 + rnd() * (W - 12), y: 6 + rnd() * (H - 12), r: 4.6, m: 1 };
			if (balls.some((o) => Math.hypot(o.x - b.x, o.y - b.y) < o.r + b.r + 3)) continue;
			const a = rnd() * 6.283;
			const v = SPEED * (0.6 + 0.8 * rnd());
			balls.push({ ...b, vx: v * Math.cos(a), vy: v * Math.sin(a), e: add(layer, 'circle', { class: 'mxt-airball' }) });
		}
		pts = [`${n1(24)} ${n1(128)}`];
	};
	const step = (h: number) => {
		for (const b of balls) {
			b.x += b.vx * h;
			b.y += b.vy * h;
			if ((b.x < b.r && b.vx < 0) || (b.x > W - b.r && b.vx > 0)) b.vx = -b.vx;
			if ((b.y < b.r && b.vy < 0) || (b.y > H - b.r && b.vy > 0)) b.vy = -b.vy;
		}
		for (let i = 0; i < balls.length; i++)
			for (let j = i + 1; j < balls.length; j++) {
				const [a, b] = [balls[i], balls[j]];
				const [dx, dy] = [b.x - a.x, b.y - a.y];
				const d = Math.hypot(dx, dy);
				if (d >= a.r + b.r) continue;
				const vn = ((a.vx - b.vx) * dx + (a.vy - b.vy) * dy) / d;
				if (vn <= 0) continue;
				const p = (2 * vn) / (1 / a.m + 1 / b.m) / d;
				a.vx -= (p * dx) / a.m;
				a.vy -= (p * dy) / a.m;
				b.vx += (p * dx) / b.m;
				b.vy += (p * dy) / b.m;
				if (i === 0) pts.push(`${n1(a.x)} ${n1(a.y)}`); // a turn of the path
			}
	};
	start();
	return ({ t, dt, hint }) => {
		if (t < dt * 1.5) start();
		for (let k = 0; k < 4; k++) step(dt / 4);
		if (pts.length > 60) pts.shift();
		for (const b of balls) set(b.e, { cx: n1(b.x), cy: n1(b.y), r: b.r });
		const p = balls[0];
		set(trail, { d: `M${[...pts, `${n1(p.x)} ${n1(p.y)}`].join('L')}` });
		show(trail, hint);
		set(name, { x: n1(Math.min(230, Math.max(6, p.x - 48))), y: n1(p.y < 34 ? p.y + 26 : p.y - 14) });
	};
};

const balloon: Scene = (svg) => {
	const X = 92;
	const TABLE = 232;
	const TOP = 128; // the knot of the balloon
	add(svg, 'rect', { class: 'tsk-ground', x: 0, y: TABLE, width: 340, height: 24 });
	add(svg, 'path', { class: 'mxt-weight', d: `M${X - 11} ${TABLE}l4 -14h14l4 14z` });
	add(svg, 'path', { class: 'mxt-thread', d: `M${X} ${TABLE - 14}V${TOP + 6}` });
	const first = add(svg, 'path', { class: 'tsk-dash' });
	const skin = add(svg, 'path', { class: 'mxt-rubber' });
	const shine = add(svg, 'path', { class: 'mxt-shine' });
	add(svg, 'path', { class: 'mxt-knot', d: `M${X} ${TOP - 1}l-5 8h10z` });
	/** the outline of a balloon `d` units across, its lowest point at the knot */
	const shape = (d: number) => {
		const r = d / 2;
		const cy = TOP - r * 1.18;
		return `M${X} ${TOP}C${n1(X - r * 0.62)} ${n1(cy + r * 0.86)} ${n1(X - r)} ${n1(cy + r * 0.45)} ${n1(X - r)} ${n1(cy - r * 0.05)}A${n1(r)} ${n1(r * 0.98)} 0 1 1 ${n1(X + r)} ${n1(cy - r * 0.05)}C${n1(X + r)} ${n1(cy + r * 0.45)} ${n1(X + r * 0.62)} ${n1(cy + r * 0.86)} ${X} ${TOP}Z`;
	};
	set(first, { d: shape(90) });
	const clock = add(svg, 'text', { class: 't-strong t-num', x: 252, y: 26, 'text-anchor': 'middle' });
	// the skin under a magnifier: molecules of rubber in three layers, helium on the left
	const [LX, LY, LR] = [250, 134, 72];
	const glass = lens(svg, LX, LY, LR, { x: X + 28, y: 82 });
	const rnd = rng(5);
	const wall: { x: number; y: number }[] = [];
	for (let i = 0; i < 3; i++) for (let j = -4; j <= 4; j++) wall.push({ x: LX - 17 + i * 17, y: LY + j * 23 + (i % 2 ? 11.5 : 0) });
	for (const w of wall) add(glass.in, 'circle', { class: 'mxt-wall', cx: w.x, cy: w.y, r: 6 });
	const R = 2.6;
	const gas = Array.from({ length: 16 }, () => {
		const a = rnd() * 6.283;
		return { x: LX - 66 + rnd() * 34, y: LY - 60 + rnd() * 120, vx: 92 * Math.cos(a), vy: 92 * Math.sin(a), out: false, e: add(glass.in, 'circle', { class: 'mxt-helium', r: R }) };
	});
	add(glass.root, 'text', { class: 't-halo', x: LX - 46, y: LY + LR + 17, 'text-anchor': 'middle' }, 'гелий');
	add(glass.root, 'text', { class: 't-halo', x: LX + 14, y: LY + LR + 17, 'text-anchor': 'middle' }, 'резина');
	return ({ t, dt, hint, done }) => {
		const u = done > 0 ? 1 : part(t % 8.5, 0.8, 5.8);
		const d = 90 - 33 * u;
		set(skin, { d: shape(d) });
		set(shine, { d: `M${n1(X - d * 0.3)} ${n1(TOP - d * 0.66)}q${n1(d * 0.03)} ${n1(-d * 0.22)} ${n1(d * 0.2)} ${n1(-d * 0.28)}` });
		show(first, u > 0 ? 1 : 0);
		const h = Math.round(24 * u);
		clock.textContent = `прошло ${h} ч`;
		show(glass.root, hint);
		for (const m of gas) {
			if (!hint) continue;
			m.x += m.vx * dt;
			m.y += m.vy * dt;
			if ((m.y < LY - LR && m.vy < 0) || (m.y > LY + LR && m.vy > 0)) m.vy = -m.vy;
			// a new atom comes from inside the balloon in place of one that has left the picture
			if (m.x > LX + LR + 4 || m.x < LX - LR - 4) Object.assign(m, { x: LX - LR - 3, vx: Math.abs(m.vx) });
			// until the answer the atoms are only seen to hit the skin
			if (!done && m.x > LX - 28 && m.vx > 0) m.vx = -m.vx;
			for (const w of wall) {
				const [dx, dy] = [m.x - w.x, m.y - w.y];
				const l = Math.hypot(dx, dy);
				const vn = (m.vx * dx + m.vy * dy) / (l || 1);
				if (l < 6 + R && vn < 0) {
					m.vx -= (2 * vn * dx) / l;
					m.vy -= (2 * vn * dy) / l;
				}
			}
			set(m.e, { cx: n1(m.x), cy: n1(m.y) });
		}
	};
};

/** The scenes in the order of the cases. */
export const scenes: Scene[] = [flask, jelly, smoke, scent, balloon];
