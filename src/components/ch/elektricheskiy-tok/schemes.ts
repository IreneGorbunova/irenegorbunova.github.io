/**
 * Circuit diagrams of LampsTask.astro, drawn from data at build time: parts (symbols.ts, a little smaller; their ends lie 36 px from
 * the middle) and straight wires. The exact solver of the circuit constructor says which lamps burn and where the current goes, so
 * the light, the moving dots and the right answers follow from the drawing itself.
 * A wire end on another wire or at a common point is a junction and gets a dot; wires that only cross are not joined.
 */
import { inside, key, solve, type El, type P } from '../../circuit/solver';
import { symbol } from './symbols';

const S = 0.93;
const REACH = 36;
const [U, R] = [4.5, 15]; // the battery, В, and a lamp, Ом (as in the ammeter scheme)

export interface Part {
	id: string;
	kind: 'battery' | 'lamp' | 'key';
	x: number;
	y: number;
	/** 0: lies along x; 90: turned clockwise. The «+» of a battery is on the right at 0, at the bottom at 90, on the left at 180, at the top at 270 */
	rot?: 0 | 90 | 180 | 270;
	closed?: boolean;
	/** the name and where it stands, from the middle of the part */
	name?: string;
	at?: [number, number];
	anchor?: 'start' | 'middle' | 'end';
}
export type Wire = [number, number, number, number];
export interface Scheme {
	parts: Part[];
	wires: Wire[];
}

const turn = (p: Part, x: number, y: number): P => {
	const a = ((p.rot ?? 0) * Math.PI) / 180;
	return [Math.round((p.x + x * Math.cos(a) - y * Math.sin(a)) * 10) / 10, Math.round((p.y + x * Math.sin(a) + y * Math.cos(a)) * 10) / 10];
};
const elements = (s: Scheme): El[] => [
	...s.parts.map((p, i): El => {
		const ends = { a: turn(p, p.kind === 'battery' ? REACH : -REACH, 0), b: turn(p, p.kind === 'battery' ? -REACH : REACH, 0) };
		return { id: i, ...ends, kind: p.kind === 'battery' ? 'source' : p.kind, v: p.kind === 'battery' ? U : R, closed: p.closed };
	}),
	...s.wires.map((w, i): El => ({ id: 100 + i, kind: 'wire', a: [w[0], w[1]], b: [w[2], w[3]], v: 0 })),
];

/** The lamps with current, the way of the current from «+» back to «+» (one closed way at most), and is the source shorted. */
export const run = (s: Scheme) => {
	const els = elements(s);
	const { I, pieces, shorted } = solve(els);
	const lit = s.parts.filter((p, i) => p.kind === 'lamp' && Math.abs(I.get(i) ?? 0) > 1e-3).map((p) => p.id);
	const steps = [
		...pieces.map((p) => ({ a: p.a, b: p.b, I: p.I })),
		...els.filter((e) => e.kind !== 'wire').map((e) => ({ a: e.a, b: e.b, I: I.get(e.id) ?? 0 })),
	]
		.filter((p) => Math.abs(p.I) > 1e-3)
		.map((p) => (p.I > 0 ? p : { a: p.b, b: p.a, I: -p.I }));
	const plus = els[s.parts.findIndex((p) => p.kind === 'battery')].a;
	const way: P[] = steps.length ? [plus] : [];
	for (let i = 0; i < steps.length; i++) {
		const next = steps.filter((p) => key(p.a) === key(way[way.length - 1]));
		if (next.length !== 1) throw new Error(`schemes: ${next.length} ways of the current at ${way[way.length - 1]}`);
		way.push(next[0].b);
	}
	return { lit, way, shorted: shorted.length > 0 };
};

/** Points where three or more conductors meet. */
const junctions = (s: Scheme): P[] => {
	const els = elements(s);
	const ends = els.flatMap((e) => [e.a, e.b]);
	const points = new Map(ends.map((p) => [key(p), p]));
	return [...points.values()].filter((p) => ends.filter((q) => key(q) === key(p)).length + 2 * els.filter((e) => e.kind === 'wire' && inside(p, e.a, e.b)).length > 2);
};

const f = (v: number) => String(Math.round(v * 10) / 10);
export interface Look {
	/** the lamps that burn are shown burning */
	light?: boolean;
	/** «+» and «−» at the battery */
	signs?: boolean;
}
export const draw = (s: Scheme, { light = false, signs = true }: Look = {}) => {
	const { lit } = run(s);
	const wires = s.wires.map(([a, b, c, d]) => `<path class="st-wire" d="M${a} ${b}L${c} ${d}"/>`).join('');
	const dots = junctions(s).map(([x, y]) => `<circle class="st-dot" cx="${x}" cy="${y}" r="3.6"/>`).join('');
	const parts = s.parts
		.map((p) => {
			const { body, texts } = symbol(p.kind, p.closed ?? false);
			const glow = p.kind === 'lamp' && light && lit.includes(p.id) ? `<circle class="st-halo" cx="${p.x}" cy="${p.y}" r="26"/><circle class="st-hot" cx="${p.x}" cy="${p.y}" r="${15 * S}"/>` : '';
			const pm = signs
				? texts
						.map((t) => {
							const [x, y] = turn(p, t.x * S, (t.y - 5) * S);
							return `<text class="cb__pm" x="${f(x)}" y="${f(y + 5)}" text-anchor="middle">${t.t}</text>`;
						})
						.join('')
				: '';
			const name = p.name ? `<text class="st-name" x="${f(p.x + p.at![0])}" y="${f(p.y + p.at![1])}" text-anchor="${p.anchor ?? 'start'}">${p.name}</text>` : '';
			return `${glow}<g transform="translate(${p.x} ${p.y}) rotate(${p.rot ?? 0}) scale(${S})">${body}</g>${pm}${name}`;
		})
		.join('');
	return wires + dots + parts;
};
/** The way of the current as a path for the moving dots. */
export const flow = (s: Scheme) => `M${run(s).way.map((p) => p.join(' ')).join('L')}`;
/** The same scheme with some keys closed. */
export const close = (s: Scheme, ...ids: string[]): Scheme => ({ ...s, parts: s.parts.map((p) => (ids.includes(p.id) ? { ...p, closed: true } : p)) });
