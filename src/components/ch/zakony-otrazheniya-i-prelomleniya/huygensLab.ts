/**
 * The two models of Huygens' construction share this drawing: a beam between the rays to A and C falls from the upper left on
 * a boundary, a mirror (HuygensReflectLab) or a second medium (HuygensRefractLab). The front, the secondary waves and
 * the new front come from refr.ts; the light goes SPEED px a second in the first medium.
 *
 * The slider «Время» has 200 marks: 0 the front touches the boundary at A, 100 it has come to C, 200 it has gone TAIL px on.
 */
import { angle, add, hatch, line, mul, n1, norm, path, pt, ray, span, square, sub, sym, text, toEdge, type P } from './draw';
import { front, refraction, secondary } from './refr';
import { clamp, fmt, k, loop, playButton, segment, slider, stage, tex, toggle } from './ui';

const SPEED = 55; // px/s
const TAIL = 95; // px
const HOLD = 1; // s at C and at the end
const MEDIA: Record<string, { n: number; name: string; cls: string }> = {
	water: { n: 1.33, name: 'вода', cls: 'otr-water' },
	glass: { n: 1.5, name: 'стекло', cls: 'otr-glass otr-bare' },
	diamond: { n: 2.42, name: 'алмаз', cls: 'otr-diamond' },
};

export const huygensLab = (root: HTMLElement, mirror: boolean) => {
	const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
	const svg = q<SVGSVGElement>('.otr-draw');
	let med = MEDIA.water;
	let extra = false; // the switch: triangles (mirror) or secondary waves (second medium)
	let mark = mirror ? 62 : 0; // of the slider «Время»
	let phase = 0; // px, the running crests of the steady wave
	let hold = 0;
	let draw = () => {};
	const iA = slider(root, 'alpha', () => (read(), draw()));
	const iT = slider(root, 'time', () => {
		const v = +iT.value;
		mark = Math.abs(v - 100) <= 3 ? 100 : v;
		play.set(false);
		draw();
	});
	const followed = () => mirror || extra;
	/** The way u of the followed front for a mark of the slider, and back. */
	const way = (m: number, full: number) => (m <= 100 ? (m / 100) * full : full + ((m - 100) / 100) * TAIL);

	let width = 200; // AC, px
	let lam = 32; // the wavelength in air, px
	stage(svg, (W, H) => {
		const small = W < 480;
		const w = (width = Math.min(W * (small ? 0.42 : 0.36), 250));
		const O = pt((W - w) / 2 + (small ? 8 : 0), mirror ? H - 36 : H * 0.5);
		const at = (p: P) => add(O, p);
		lam = small ? 24 : 32;
		draw = () => {
			const a = +iA.value;
			const rho = mirror ? 1 : 1 / med.n;
			const side = mirror ? 'back' : 'on';
			const F = (u: number) => front(u, a, w, rho, side);
			const f0 = F(0);
			const { di, dn, full } = f0;
			const [A, C] = [O, at(pt(w, 0))];
			let s = mirror ? hatch(0, W + 9, O.y) + path('otr-mirror', `M0 ${n1(O.y)}H${W}`) : `<rect class="${med.cls}" y="${n1(O.y)}" width="${n1(W)}" height="${n1(H - O.y)}"/>` + path('otr-edge', `M0 ${n1(O.y)}H${n1(W)}`);
			s += path('otr-normal', `M${n1(A.x)} ${n1(O.y - 118)}V${n1(mirror ? O.y : O.y + 118)}`);
			const u = followed() ? way(mark, full) : phase;
			const crest = (x: number, cls: string) => {
				const f = F(x);
				return [f.inc, f.out].map((g) => (g ? path(cls, line(...g.map(at))) : '')).join('');
			};
			// the crests behind the followed front, or the whole running wave
			if (followed()) for (let m = 1; m <= 5; m++) s += `<g style="opacity:${(1 - m / 6.5).toFixed(2)}">${crest(u - m * lam, 'otr-crest')}</g>`;
			else for (let x = phase - Math.ceil((W + H) / lam) * lam; x < full + (H / rho) * 1.6; x += lam) s += crest(x, 'otr-crest is-strong');
			// secondary waves of nine points of the boundary
			if (followed()) {
				const fade = clamp(1 - Math.max(0, u - full) / (TAIL * 0.8));
				for (let i = 0; i <= 8; i++) {
					const x = (w * i) / 8;
					const r = secondary(x, u, a, rho);
					if (r > 1) s += path('otr-sec', `M${n1(O.x + x - r)} ${n1(O.y)}A${n1(r)} ${n1(r)} 0 0 ${mirror ? 1 : 0} ${n1(O.x + x + r)} ${n1(O.y)}`, `style="opacity:${fade.toFixed(2)}"`);
					s += `<circle class="otr-dot" cx="${n1(O.x + x)}" cy="${n1(O.y)}" r="${r > 0 || (u >= 0 && i === 0) ? 3 : 1.8}"/>`;
				}
			}
			const [B, D] = [at(f0.inc?.[1] ?? pt(w, 0)), at(F(full).out?.[0] ?? pt(0, 0))];
			const tri = mirror && extra;
			if (tri) s += path('otr-tri otr-tri--a', `${line(A, B, C)}Z`) + path('otr-tri otr-tri--b', `${line(A, D, C)}Z`);
			for (const p of [A, C]) {
				s += ray(toEdge(p, mul(di, -1), W, H), p, { at: 0.45, share: 0.95 });
				s += ray(p, toEdge(p, dn, W, H), { at: 0.6, share: 0.95 });
			}
			if (followed()) s += crest(u, 'otr-front');
			if (tri) {
				const uv = (p: P, r: P) => norm(sub(r, p));
				s += square(B, uv(B, A), uv(B, C)) + square(D, uv(D, A), uv(D, C));
				// the equal legs: one stroke across each and their length
				for (const [p, r] of [[B, C], [A, D]]) {
					const m = mul(add(p, r), 0.5);
					const v = uv(p, r);
					const o = pt(-v.y, v.x);
					s += path('otr-tick', line(add(m, mul(o, -7)), add(m, mul(o, 7))));
					if (a >= 30 && a <= 62 && Math.abs(B.x + C.x - A.x - D.x) / 2 > 64) s += text(m.x + (p === A ? 14 : -14), m.y + 22, `${sym('υ')}Δ${sym('t')}`, 't-halo');
				}
			}
			const [up, down] = [pt(0, -1), pt(0, 1)];
			s += angle(A, up, mul(di, -1), small ? 38 : 46, 'a', sym('α'));
			s += mirror ? angle(A, up, dn, small ? 38 : 46, 'b', sym('β')) : angle(A, down, dn, small ? 38 : 46, 'g', sym('γ'));
			if (followed()) {
				const below = mirror ? 24 : -9;
				s += text(A.x - (mirror ? 0 : 14), A.y + below, 'A', 't-pt t-halo') + text(C.x + (mirror ? 0 : 14), C.y + below, 'C', 't-pt t-halo');
				// a letter between two lines that leave its point along v and v2
				const corner = (p: P, v: P, v2: P, name: string) => {
					const m = add(p, mul(norm(add(norm(v), norm(v2))), 16));
					return text(m.x, m.y + 5, name, 't-pt t-halo');
				};
				const f = F(u);
				// while the front stands at C, its place at the start, AB, stays as a dashed line: BC is compared with AD
				const start = !mirror && u === full && full > 32;
				if (start) s += path('otr-virt', line(A, B));
				const b = tri || start ? B : f.inc && at(f.inc[1]);
				// at a steep fall B and D change sides, and their letters too; at a very steep one D stands to the right of its ray, away from β
				const steep = mirror && a < 45;
				if (b && Math.hypot(b.x - C.x, b.y - C.y) > 16 && Math.hypot(b.x - A.x, b.y - A.y) > 32) s += steep ? text(b.x + 13, b.y - 6, 'B', 't-pt t-halo') : corner(b, mul(di, -1), sub(A, b), 'B');
				const d = tri ? D : u >= full && f.out && Math.hypot(f.out[0].x, f.out[0].y) > 16 ? at(f.out[0]) : null;
				const e = f.out && u >= full && !tri ? at(f.out[1]) : C;
				if (d && d.x < W - 24) s += steep && a > 32 ? text(d.x - 13, d.y - 6, 'D', 't-pt t-halo') : corner(d, dn, sub(e, d), 'D');
			} else {
				// the wavelengths beside the beam, along the rays
				const mark2 = (dir: P, L: number, name: string, k1: number) => {
					const o = pt(Math.abs(dir.y), dir.y > 0 ? -dir.x : dir.x); // to the right of the beam
					const from = add(add(C, mul(o, 15)), mul(dir, k1));
					const to = add(from, mul(dir, L));
					const m = mul(add(from, to), 0.5);
					return span(from, to) + text(Math.min(W - 13, m.x + o.x * 16 + 4), m.y + o.y * 14 + 5, name, 't-w t-halo');
				};
				const far = Math.min(86, (O.y - 34) / Math.max(0.2, di.y));
				s += mark2(di, lam, sym('λ', '1'), -far) + mark2(dn, lam * rho, sym('λ', '2'), 62);
			}
			if (!mirror) s += text(9, 19, 'воздух', 't-small t-halo', 'start') + text(9, H - 9, med.name, 't-small t-halo', 'start');
			svg.innerHTML = s;
			if (!iT.matches(':active')) iT.value = String(Math.round(mark));
			q('[data-o="time"]').textContent = !followed() ? '—' : mark === 0 ? 'фронт в точке A' : mark < 100 ? 'между A и C' : mark === 100 ? 'фронт в точке C' : 'фронт ушёл';
		};
		draw();
	}, 620);

	const read = () => {
		const a = +iA.value;
		q('[data-o="alpha"]').textContent = `${a}°`;
		if (mirror) {
			q('[data-r="alpha"]').textContent = `${a}°`;
			q('[data-r="beta"]').textContent = `${fmt(front(1, a, 1, 1, 'back').angle, 0)}°`;
			return;
		}
		const g = refraction(1, med.n, a)!;
		const [sa, sg] = [a, g].map((x) => Math.sin((x * Math.PI) / 180));
		q('[data-r="gamma"]').textContent = `${fmt(g, a ? 1 : 0)}°`;
		q('[data-r="sines"]').textContent = a ? fmt(sa / sg, 2) : '—';
		q('[data-r="speeds"]').textContent = fmt(med.n, 2);
		q('[data-r="waves"]').textContent = fmt(1 / med.n, 2);
		q('[data-calc]').innerHTML = a ? k(`\\frac{\\sin ${a}^\\circ}{\\sin ${tex(fmt(g, 1))}^\\circ}=\\frac{${tex(fmt(sa, 3))}}{${tex(fmt(sg, 3))}}=${tex(fmt(sa / sg, 2))}`) : 'При <i>α</i> = 0 луч идёт прямо: синусы равны нулю, делить на нуль нельзя.';
	};
	const wake = loop(root, (dt) => {
		if (!play.on) return false;
		if (!followed()) phase = (phase + SPEED * dt) % lam;
		else if (hold > 0) {
			hold -= dt;
			if (hold <= 0 && mark >= 200) mark = 0;
		} else {
			const full = width * Math.sin((+iA.value * Math.PI) / 180);
			const before = mark;
			mark += mark < 100 ? (full > 1 ? (SPEED * dt * 100) / full : 100) : (SPEED * dt * 100) / TAIL;
			if (before < 100 && mark >= 100) [mark, hold] = [100, HOLD];
			if (mark >= 200) [mark, hold] = [200, HOLD * 0.6];
		}
		draw();
		return true;
	});
	const play = playButton(root, true, () => wake());
	toggle(q<HTMLButtonElement>('[data-extra]'), (v) => {
		extra = v;
		if (!mirror) {
			mark = 62;
			hold = 0;
			iT.disabled = !v;
			iT.closest('label')!.classList.toggle('is-off', !v);
		}
		draw();
	});
	const seg = root.querySelector('[data-med]');
	if (seg)
		segment(seg, (b) => {
			med = MEDIA[b.value];
			read();
			draw();
		});
	read();
	draw();
};
