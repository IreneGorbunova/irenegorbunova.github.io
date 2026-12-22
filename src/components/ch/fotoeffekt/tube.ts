/**
 * The photocell with its photons and electrons, drawn to scale at any size; the physics is in physics.ts. `mount` draws the lamp, the glass, the
 * electrodes and the beam into a group, `step` moves the particles, `paint` shows them. The particles are kept in millimeters (x from
 * the axis, y up from the cathode), so a new layout does not disturb them.
 *
 * Photons arrive as a random stream, up to 40 per second of the screen, and keep the wavelength they left with. Everyone with hν > A_вых frees one
 * electron with the energy ε·E_max, ε of the density 6ε(1 − ε), in a direction of the density cos θ/2; it moves in the uniform field between the
 * plates, slowed down 4·10⁷ times (TS). Light is really some 500 times faster than these electrons.
 */
import { packet } from './draw';
import { ACC_PER_VOLT, GAP, HALF_W, SPOT, TS, lightColor, photonEV, speedMmNs } from './physics';
import { crests, f1, lampBody, mk, poly } from './ui';

export interface TubeState {
	nm: number;
	A: number; // work function, эВ
	U: number; // the anode against the cathode, В
	rate: number; // photons per second of the screen
	share: number; // 0 … 1, the brightness of the beam
}
export interface TubeBox {
	cx: number; // the axis of the tube, px
	yc: number; // the surface of the cathode, px
	k: number; // px per мм
	lamp: [number, number]; // the mouth of the lamp, px
}

const RATE_PX = 700; // px per second of the screen, the speed of a photon
const EDGE = 18; // мм, half of the cathode and of the mesh
const TAIL = 0.1 / TS; // нс, the length of a tail

export const makeTube = () => {
	type Ph = { nm: number; A: number; f: number; u: number };
	type El = { x: number; y: number; vx: number; vy: number; fade: number };
	type Fl = { x: number; y: number; t: number; color: string };
	let photons: Ph[] = []; // u: the place in the beam 0 … 1, f: the share of the way
	let electrons: El[] = [];
	let flashes: Fl[] = [];
	let next = 0;
	let box: TubeBox = { cx: 0, yc: 0, k: 1, lamp: [0, 0] };
	let layer: { ph: SVGGElement; el: SVGGElement; fl: SVGGElement; beam: SVGPathElement; spot: SVGPathElement; mouth: SVGPathElement; signA: SVGTextElement; signC: SVGTextElement } | null = null;

	const X = (mm: number) => box.cx + mm * box.k;
	const Y = (mm: number) => box.yc - mm * box.k;
	/** The mouth of the lamp: its middle, its half-width at right angles to the axis of the beam. */
	const lamp = () => {
		const [x, y] = box.lamp;
		const L = Math.hypot(X(0) - x, Y(0) - y);
		const [u, v] = [(X(0) - x) / L, (Y(0) - y) / L];
		const w = 7;
		return { x, y, u, v, a: [x + v * w, y - u * w], b: [x - v * w, y + u * w], L };
	};
	const path = (p: Ph) => {
		const l = lamp();
		const from = [l.b[0] + (l.a[0] - l.b[0]) * p.u, l.b[1] + (l.a[1] - l.b[1]) * p.u];
		const to = [X(-SPOT + 2 * SPOT * p.u), Y(0)];
		return { from, to, L: Math.hypot(to[0] - from[0], to[1] - from[1]) };
	};

	const mount = (p: Element, b: TubeBox) => {
		box = b;
		const { k } = b;
		const [w, top] = [HALF_W * k, Y(GAP) - 4.2 * k];
		// the glass: a cylinder with a dome above the mesh and a flat bottom
		const g = mk(p, 'g');
		mk(g, 'path', { class: 'spk-glass', 'fill-opacity': 0.35, d: `M${f1(X(-HALF_W))} ${f1(top + 9)}C${f1(X(-HALF_W))} ${f1(top - 16)} ${f1(X(HALF_W))} ${f1(top - 16)} ${f1(X(HALF_W))} ${f1(top + 9)}V${f1(Y(-3.4) - 7)}q0 7 -7 7H${f1(b.cx - w + 7)}q-7 0 -7 -7Z` });
		const beam = mk(g, 'path');
		const l = lamp();
		const mouth = lampBody(g, l.x, l.y, l.u, l.v);
		// the cathode, its lit spot and the mesh of the anode
		mk(g, 'path', { class: 'fe-metal', d: `M${f1(X(-EDGE))} ${f1(b.yc)}H${f1(X(EDGE))}v6H${f1(X(-EDGE))}Z` });
		const spot = mk(g, 'path', { d: `M${f1(X(-SPOT))} ${f1(b.yc)}H${f1(X(SPOT))}v2.4H${f1(X(-SPOT))}Z` });
		mk(g, 'path', { class: 'fe-mesh', d: `M${f1(X(-HALF_W))} ${f1(Y(GAP))}H${f1(X(HALF_W))}` });
		const fl = mk(g, 'g');
		const ph = mk(g, 'g');
		const el = mk(g, 'g');
		const sign = (y: number) => mk(g, 'text', { class: 't-b t-halo', x: f1(X(-HALF_W) + 9), y: f1(y), 'text-anchor': 'middle' });
		layer = { ph, el, fl, beam, spot, mouth, signA: sign(Y(GAP) + 15), signC: sign(b.yc - 6) };
	};

	const step = (dt: number, s: TubeState) => {
		if (s.rate > 0) {
			next -= dt;
			while (next <= 0) {
				photons.push({ nm: s.nm, A: s.A, f: 0, u: Math.random() });
				next -= Math.log(1 - Math.random()) / s.rate;
			}
		} else next = 0.05;
		photons = photons.filter((p) => {
			p.f += (RATE_PX * dt) / path(p).L;
			if (p.f < 1) return true;
			const x = -SPOT + 2 * SPOT * p.u;
			const Ek = photonEV(p.nm) - p.A;
			flashes.push({ x, y: 0, t: 0, color: lightColor(p.nm) });
			if (Ek > 0) {
				// the middle one of three uniform numbers has the density 6ε(1 − ε)
				const eps = [Math.random(), Math.random(), Math.random()].sort((a, b) => a - b)[1];
				const sin = 2 * Math.random() - 1;
				const v = speedMmNs(eps * Ek);
				electrons.push({ x, y: 0, vx: v * sin, vy: v * Math.sqrt(1 - sin * sin), fade: 1 });
			}
			return false;
		});
		const ns = dt / TS;
		const a = ACC_PER_VOLT * s.U;
		electrons = electrons.filter((e) => {
			if (e.fade < 1) return (e.fade -= dt / 0.3) > 0;
			e.x += e.vx * ns;
			e.y += e.vy * ns + 0.5 * a * ns * ns;
			e.vy += a * ns;
			if (e.y >= GAP) {
				flashes.push({ x: e.x, y: GAP, t: 0, color: 'var(--fp-e)' });
				return false;
			}
			if (Math.abs(e.x) >= HALF_W) {
				e.x = Math.sign(e.x) * HALF_W; // it lands on the glass
				e.fade = 0.99;
			} else if (e.y <= 0 && e.vy < 0) {
				e.y = 0; // back in the cathode
				e.fade = 0.5;
			}
			return true;
		});
		flashes = flashes.filter((f) => (f.t += dt / 0.35) < 1);
	};

	/** As many elements as there are particles: the spare ones are hidden, not removed. */
	const pool = <T>(g: SVGGElement, list: T[], make: () => Element, set: (e: Element, v: T) => void) => {
		while (g.childElementCount < list.length) g.append(make());
		[...g.children].forEach((e, i) => {
			(e as SVGElement).style.display = i < list.length ? '' : 'none';
			if (i < list.length) set(e, list[i]);
		});
	};
	const paint = (s: TubeState) => {
		if (!layer) return;
		const l = lamp();
		const color = lightColor(s.nm);
		layer.beam.setAttribute('d', `${poly([[l.b[0], l.b[1]], [l.a[0], l.a[1]], [X(SPOT), Y(0)], [X(-SPOT), Y(0)]] as [number, number][])}Z`);
		layer.beam.setAttribute('style', `fill: ${color}; opacity: ${(s.share ? 0.05 + 0.25 * s.share : 0).toFixed(3)}`);
		layer.mouth.setAttribute('style', `fill: ${s.share ? color : 'var(--sl-color-gray-4)'}`);
		layer.spot.setAttribute('style', `fill: ${color}; opacity: ${s.share ? 0.9 : 0}`);
		layer.signA.textContent = s.U > 0 ? '+' : s.U < 0 ? '−' : '';
		layer.signC.textContent = s.U > 0 ? '−' : s.U < 0 ? '+' : '';
		pool(layer.ph, photons, () => mk(layer!.ph, 'path', { class: 'fe-photon' }), (e, p) => {
			const w = path(p);
			const key = String(p.nm);
			if (e.getAttribute('data-nm') !== key) {
				e.setAttribute('data-nm', key);
				e.setAttribute('d', packet(0, 0, 0, 30, crests(p.nm) * 0.85, 4));
				(e as SVGElement).style.stroke = lightColor(p.nm);
			}
			// the head of the packet runs from the lamp to the metal, so nothing is drawn beyond the surface
			const ang = Math.atan2(w.to[1] - w.from[1], w.to[0] - w.from[0]);
			const s0 = p.f * w.L - 13;
			e.setAttribute('transform', `translate(${f1(w.from[0] + s0 * Math.cos(ang))} ${f1(w.from[1] + s0 * Math.sin(ang))}) rotate(${f1((ang * 180) / Math.PI)})`);
			e.setAttribute('opacity', Math.min(1, Math.max(0, s0 / 14 + 1)).toFixed(2));
		});
		pool(layer.el, electrons, () => {
			const g = mk(layer!.el, 'g');
			mk(g, 'path', { class: 'fe-tail' });
			mk(g, 'circle', { class: 'fe-e', r: 3.6 });
			return g;
		}, (g, e) => {
			const [t, c] = g.children;
			c.setAttribute('cx', f1(X(e.x)));
			c.setAttribute('cy', f1(Y(e.y)));
			t.setAttribute('d', e.fade < 1 ? '' : `M${f1(X(e.x - e.vx * TAIL))} ${f1(Math.min(Y(0), Y(e.y - e.vy * TAIL)))}L${f1(X(e.x))} ${f1(Y(e.y))}`);
			g.setAttribute('opacity', e.fade.toFixed(2));
		});
		pool(layer.fl, flashes, () => mk(layer!.fl, 'circle', { class: 'fe-flash' }), (e, f) => {
			e.setAttribute('cx', f1(X(f.x)));
			e.setAttribute('cy', f1(Y(f.y)));
			e.setAttribute('r', f1(2 + 6 * f.t));
			e.setAttribute('opacity', (1 - f.t).toFixed(2));
			(e as SVGElement).style.stroke = f.color;
		});
	};
	return {
		mount,
		step,
		paint,
		/** No light is on its way and no electron is in flight. */
		quiet: () => !photons.length && !electrons.length && !flashes.length,
		clear: () => {
			photons = [];
			electrons = [];
			flashes = [];
		},
	};
};
export type Tube = ReturnType<typeof makeTube>;
