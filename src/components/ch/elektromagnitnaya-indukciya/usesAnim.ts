/**
 * The animations of the «Где это встречается» pictures (UsesPicture.astro). One loop per rendered SVG; it runs only while
 * that SVG is on screen (the hidden layout never runs). The physics and the clocks are in UsesPicture's header comment.
 */
import { loop, fmt } from '../g7/kit';
import { arrow, WHEEL } from './uses';

type Draw = (t: number) => void;
const TAU = 2 * Math.PI;
const ease = (u: number) => {
	const x = Math.min(1, Math.max(0, u));
	return x * x * (3 - 2 * x);
};

const make = (svg: SVGSVGElement) => {
	const q = <T extends Element = SVGElement>(s: string) => svg.querySelector<T>(s)!;
	const qa = <T extends Element = SVGElement>(s: string) => [...svg.querySelectorAll<T>(s)];
	const op = (e: Element, v: number) => ((e as SVGElement).style.opacity = Math.max(0, Math.min(1, v)).toFixed(3));
	/** Elements [data-ph=name][data-s=±1]: the one whose sign matches v is shown with opacity |v|. */
	const phase = (name: string, v: number) => {
		for (const e of qa(`[data-ph="${name}"]`)) op(e, Number(e.getAttribute('data-s')) * v);
	};
	/** A scrolling trace on a screen: samples of the last `span` seconds from x0 to x1 about the line y0. */
	const trace = (path: SVGPathElement, x0: number, x1: number, y0: number, amp: number, span: number) => {
		const buf: [number, number][] = [];
		return (t: number, v: number) => {
			if (buf.length && t < buf[buf.length - 1][0]) buf.length = 0;
			buf.push([t, v]);
			while (buf.length > 2 && buf[0][0] < t - span) buf.shift();
			path.setAttribute(
				'd',
				buf.map(([s, w], i) => `${i ? 'L' : 'M'}${(x1 - ((t - s) / span) * (x1 - x0)).toFixed(1)} ${(y0 - amp * w).toFixed(1)}`).join(' '),
			);
		};
	};

	const items: Record<string, () => Draw> = {
		generator: () => {
			const frame = q('[data-frame]');
			const ia = q('[data-ia]');
			const ib = q('[data-ib]');
			const glow = q('[data-glow]');
			return (t) => {
				const phi = (TAU * t) / 4 + 0.5;
				const c = Math.cos(phi);
				const s = Math.sin(phi);
				// side A at x = 200 + 60 cos φ, depth z = 60 sin φ; farther parts drawn a little higher
				const xa = 200 + 60 * c;
				const xb = 200 - 60 * c;
				const za = 60 * s;
				const yt = (z: number) => 55 - 0.2 * z;
				const yb = (z: number) => 165 - 0.2 * z;
				frame.setAttribute('d', `M${xa.toFixed(1)} ${yt(za).toFixed(1)} L${xb.toFixed(1)} ${yt(-za).toFixed(1)} L${xb.toFixed(1)} ${yb(-za).toFixed(1)} L${xa.toFixed(1)} ${yb(za).toFixed(1)} Z`);
				// the side moving toward us (dz/dt ∝ cos φ > 0 for side A) carries the current up
				const h = 20 * c;
				const show = Math.abs(c) > 0.25;
				ia.setAttribute('d', show ? arrow(xa + 9, 110 + h, xa + 9, 110 - h, 7) : '');
				ib.setAttribute('d', show ? arrow(xb - 9, 110 - h, xb - 9, 110 + h, 7) : '');
				op(glow, 0.85 * c * c);
			};
		},
		transformer: () => {
			const glow = q('[data-glow]');
			const batt = q('[data-batt]');
			return (t) => {
				const w = (TAU * t) / 2;
				phase('flux', Math.sin(w));
				// the secondary current ∝ −dΦ/dt; sign +1 = its flux opposes a growing flux of sign +1
				phase('i2', Math.cos(w));
				op(glow, 0.85 * Math.cos(w) ** 2);
				batt.setAttribute('width', (4 + 30 * ((t % 8) / 8)).toFixed(1));
			};
		},
		card: () => {
			const card = q('[data-card]');
			const field = q('[data-field]');
			const glow = q('[data-chipglow]');
			const light = q('[data-light]');
			const near = 38;
			const far = 125;
			const reach = 74.4; // 4 см at 1,86 units per мм
			return (t) => {
				const u = t % 7;
				const h = u < 0.8 ? far : u < 2.6 ? far + (near - far) * ease((u - 0.8) / 1.8) : u < 4.6 ? near : u < 6.2 ? near + (far - near) * ease((u - 4.6) / 1.6) : far;
				card.setAttribute('transform', `translate(0 ${(80 - h).toFixed(1)})`);
				const on = h < reach;
				const ac = Math.sin((TAU * t) / 0.8);
				op(field, 0.6 + 0.35 * ac);
				phase('ant', on ? Math.sign(ac) : 0);
				op(glow, on ? 0.8 : 0);
				light.classList.toggle('is-on', on);
			};
		},
		guitar: () => {
			const str = q<SVGPathElement>('[data-string]');
			const tr = trace(q<SVGPathElement>('[data-trace]'), 326, 396, 197, 26, 2.5);
			const A = 14;
			const w = TAU * 1.2;
			const tau = 2.2;
			const period = 5;
			const u = (s: number) => A * Math.exp(-s / tau) * (Math.cos(w * s) + Math.sin(w * s) / (w * tau));
			const pull = 0.4;
			return (t) => {
				const k = Math.floor(t / period);
				const s = t - k * period;
				const residual = k ? u(period - pull) : 0;
				const disp = s < pull ? residual + (A - residual) * ease(s / pull) : u(s - pull);
				const e = s < pull ? 0 : Math.exp(-(s - pull) / tau) * Math.sin(w * (s - pull));
				const pts: string[] = [];
				for (let i = 0; i <= 24; i++) {
					const x = 16 + (284 * i) / 24;
					pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${(112 + disp * Math.sin((Math.PI * (x - 16)) / 284)).toFixed(1)}`);
				}
				str.setAttribute('d', pts.join(' '));
				tr(t, e);
			};
		},
		sensor: () => {
			const wheel = q('[data-wheel]');
			const gap = q('[data-gap]');
			const tr = trace(q<SVGPathElement>('[data-trace]'), 261, 395, 226, 24, 3);
			const nMax = 0.25;
			const speed = (u: number) =>
				u < 0.5 ? 0 : u < 1.5 ? 0.12 * (u - 0.5) : u < 3.5 ? 0.12 : u < 4.5 ? 0.12 + 0.13 * (u - 3.5) : u < 6.5 ? 0.25 : u < 8 ? 0.25 * (8 - u) / 1.5 : 0;
			let theta = 0;
			let last = 0;
			return (t) => {
				const dt = Math.max(0, t - last);
				last = t;
				const n = speed(t % 9);
				theta += TAU * n * dt;
				wheel.setAttribute('transform', `rotate(${((theta * 180) / Math.PI).toFixed(2)} ${WHEEL.cx} ${WHEEL.cy})`);
				const a = WHEEL.z * theta;
				op(gap, 0.25 + 0.75 * (0.5 + 0.5 * Math.cos(a)));
				tr(t, (n / nMax) * Math.sin(a));
			};
		},
		cooktop: () => {
			const bubs = qa('[data-bub]');
			const steam = qa('[data-steam] path');
			const heat = q('[data-heat]');
			const turns = qa('[data-turn]');
			return (t) => {
				const p = Math.sin((TAU * t) / 1.6);
				phase('flux', p);
				for (const g of turns) {
					const v = Number(g.getAttribute('data-turn')) * p;
					op(g.querySelector('[data-dot]')!, v);
					op(g.querySelector('[data-cross]')!, -v);
				}
				op(heat, 0.6 + 0.15 * Math.sin((TAU * t) / 3));
				bubs.forEach((b, i) => {
					const u = (t / 1.8 + i * 0.37) % 1;
					b.setAttribute('transform', `translate(${(3 * Math.sin(TAU * (u + i * 0.2))).toFixed(1)} ${(-66 * u).toFixed(1)})`);
					op(b, u < 0.9 ? 1 : (1 - u) * 10);
				});
				steam.forEach((s, i) => {
					const u = (t / 3 + i * 0.33) % 1;
					s.setAttribute('transform', `translate(0 ${(-10 * u).toFixed(1)})`);
					op(s, 0.7 * Math.sin(Math.PI * u));
				});
			};
		},
		detector: () => {
			const det = q('[data-det]');
			const resp = qa('[data-resp]');
			const field = q('[data-dfield]');
			const led = q('[data-led]');
			const snd = q('[data-snd]');
			return (t) => {
				const cx = 190 + 100 * Math.sin((TAU * t) / 8);
				det.setAttribute('transform', `translate(${cx.toFixed(1)} 0)`);
				const r = Math.exp(-(((cx - 288) / 36) ** 2));
				const ac = Math.sin((TAU * t) / 0.8);
				op(field, 0.55 + 0.35 * ac);
				for (const e of resp) op(e, r);
				phase('ed', r * Math.sign(ac));
				led.classList.toggle('is-on', r > 0.3);
				op(snd, r > 0.3 ? r : 0);
			};
		},
		tube: () => {
			const g = 9.8;
			const tau = 0.02;
			const L = 0.8;
			const k = 250; // units per м
			const sIn = (s: number) => g * tau * (s - tau * (1 - Math.exp(-s / tau)));
			const tFast = Math.sqrt((2 * L) / g);
			let lo = 0;
			let hi = 10;
			for (let i = 0; i < 60; i++) {
				const m = (lo + hi) / 2;
				if (sIn(m) < L) lo = m;
				else hi = m;
			}
			const tSlow = (lo + hi) / 2;
			const slow = qa('[data-slow]');
			const rings = qa('[data-rings]');
			const fast = q('[data-fast]');
			const clock = q('[data-clock]');
			const ts = q('[data-tslow]');
			const tf = q('[data-tfast]');
			const start = 0.6;
			return (t) => {
				const s = Math.max(0, (t % (start + tSlow + 1.8)) - start);
				const yf = k * Math.min(L, (g * s * s) / 2);
				const ys = k * Math.min(L, sIn(s));
				fast.setAttribute('transform', `translate(0 ${yf.toFixed(1)})`);
				for (const e of slow) e.setAttribute('transform', `translate(0 ${ys.toFixed(1)})`);
				const moving = s > 0 && s < tSlow;
				for (const e of rings) op(e, moving ? 1 - Math.exp(-s / tau) : 0);
				clock.textContent = `t = ${fmt(Math.min(s, tSlow), 1)} с`;
				tf.textContent = s >= tFast ? `${fmt(tFast, 2)} с` : '';
				ts.textContent = s >= tSlow ? `${fmt(tSlow, 2)} с` : '';
			};
		},
	};

	return items[svg.dataset.item ?? '']?.();
};

export const start = (svg: SVGSVGElement) => {
	const draw = make(svg);
	if (!draw) return;
	let t = 0;
	draw(0);
	loop(svg, (dt) => {
		t += dt;
		draw(t);
		return true;
	});
};
