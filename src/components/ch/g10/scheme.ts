/**
 * Circuit diagrams of the grade 10 tasks, drawn from data at build time: parts (the symbols of the circuit constructor, a little smaller;
 * their ends lie REACH px from the middle) and straight wires. The exact solver of the constructor gives the currents and voltages, so the
 * readings of the instruments and the right answers follow from the drawing itself.
 * A wire end on another wire or at a common point is a junction and gets a dot; wires that only cross are not joined.
 */
import { inside, key, solve, type El, type Kind, type P } from '../../circuit/solver';
import { symbol } from '../elektricheskiy-tok/symbols';

const S = 0.8;
export const REACH = 30;

export interface Part {
	id: string;
	kind: 'battery' | 'resistor' | 'ammeter' | 'voltmeter' | 'key' | 'lamp' | 'diode';
	x: number;
	y: number;
	/** 0: lies along x; 90: turned clockwise. The «+» of a battery is on the right at 0, at the bottom at 90, on the left at 180, at the top at
	 * 270; a diode lets the current through to the right at 0, down at 90, … */
	rot?: 0 | 90 | 180 | 270;
	/** the voltage of the battery, В, or the resistance, Ом */
	v?: number;
	closed?: boolean;
	/** the name and where it stands, from the middle of the part (HTML: «<tspan …>») */
	name?: string;
	at?: [number, number];
	anchor?: 'start' | 'middle' | 'end';
}
export type Wire = [number, number, number, number];
export interface Scheme {
	parts: Part[];
	wires: Wire[];
	/** the ends of a section without a source: name, point, where the name stands */
	ends?: { name: string; at: P; label: [number, number] }[];
}

/** R with its number, for the name of a resistor. */
export const R = (n: number | string, text = '') => `<tspan class="t-i">R</tspan><tspan class="sc-sub" dy="4">${n}</tspan><tspan dy="-4">${text}</tspan>`;

const round = (v: number) => Math.round(v * 10) / 10;
const turn = (p: Part, x: number, y: number): P => {
	const a = ((p.rot ?? 0) * Math.PI) / 180;
	return [round(p.x + x * Math.cos(a) - y * Math.sin(a)), round(p.y + x * Math.sin(a) + y * Math.cos(a))];
};
const KIND: Record<Part['kind'], Kind> = { battery: 'source', resistor: 'resistor', ammeter: 'ammeter', voltmeter: 'voltmeter', key: 'key', lamp: 'lamp', diode: 'key' };
const elements = (s: Scheme, shut: ReadonlySet<string> = new Set()): El[] => [
	...s.parts.map((p, i): El => {
		const [left, right] = [turn(p, -REACH, 0), turn(p, REACH, 0)];
		const [a, b] = p.kind === 'battery' ? [right, left] : [left, right];
		return { id: i, a, b, kind: KIND[p.kind], v: p.v ?? 0, closed: p.kind === 'diode' ? !shut.has(p.id) : p.closed };
	}),
	...s.wires.map((w, i): El => ({ id: 100 + i, kind: 'wire', a: [w[0], w[1]], b: [w[2], w[3]], v: 0 })),
];
/** The solution; a diode is a closed key for its own direction and an open one against it. */
const settle = (s: Scheme) => {
	const shut = new Set<string>();
	for (;;) {
		const solution = solve(elements(s, shut));
		const against = s.parts.find((p, i) => p.kind === 'diode' && !shut.has(p.id) && (solution.I.get(i) ?? 0) < -1e-6);
		if (!against) return solution;
		shut.add(against.id);
	}
};
/** The currents through the parts, А, and the voltages on them, В (moduli, rounded to 0,001), and the potential of a point. */
export const readings = (s: Scheme) => {
	const { I, phi, shorted } = settle(s);
	if (shorted.length) throw new Error('scheme: the source is shorted');
	const els = elements(s);
	const fix = (v: number) => Math.round(Math.abs(v) * 1000) / 1000;
	const of = (id: string) => {
		const i = s.parts.findIndex((p) => p.id === id);
		if (i < 0) throw new Error(`scheme: no part «${id}»`);
		return i;
	};
	return {
		I: (id: string) => fix(I.get(of(id)) ?? 0),
		U: (id: string) => fix(phi(els[of(id)].a) - phi(els[of(id)].b)),
		lit: s.parts.filter((p, i) => p.kind === 'lamp' && Math.abs(I.get(i) ?? 0) > 1e-3).map((p) => p.id),
	};
};
/** The resistance between the ends of a section, Ом. */
export const resistance = (s: Scheme): number => {
	const [a, b] = s.ends!.map((e) => e.at);
	const { I } = solve([...elements(s), { id: 99, kind: 'source', a, b, v: 1 }]);
	return Math.round((1 / Math.abs(I.get(99)!)) * 100) / 100;
};

const junctions = (s: Scheme): P[] => {
	const els = elements(s);
	const ends = els.flatMap((e) => [e.a, e.b]);
	const points = new Map(ends.map((p) => [key(p), p]));
	return [...points.values()].filter((p) => ends.filter((q) => key(q) === key(p)).length + 2 * els.filter((e) => e.kind === 'wire' && inside(p, e.a, e.b)).length > 2);
};

/** the leads of a symbol reach 45; here they end where the wires begin */
const cut = (body: string) => body.replace(/(x[12]="-?)45"/g, `$1${REACH / S}"`);
const lead = (a: number, b: number) => `<line class="cb__w" x1="${a}" y1="0" x2="${b}" y2="0"/>`;
const DIODE = `${lead(-45, 45)}<path class="sc-diode" d="M-12 -12L10 0L-12 12Z"/><line class="cb__ring" x1="10" y1="-13" x2="10" y2="13"/>`;
export const draw = (s: Scheme, { light = false, signs = true }: { light?: boolean; signs?: boolean } = {}) => {
	const lit = light ? readings(s).lit : [];
	const wires = s.wires.map(([a, b, c, d]) => `<path class="sc-wire" d="M${a} ${b}L${c} ${d}"/>`).join('');
	const dots = junctions(s).map(([x, y]) => `<circle class="sc-dot" cx="${x}" cy="${y}" r="3.4"/>`).join('');
	const parts = s.parts
		.map((p) => {
			const { body, texts } = p.kind === 'diode' ? { body: DIODE, texts: [] } : symbol(p.kind, p.closed ?? false);
			const glow = lit.includes(p.id) ? `<circle class="sc-halo" cx="${p.x}" cy="${p.y}" r="24"/><circle class="sc-hot" cx="${p.x}" cy="${p.y}" r="${15 * S}"/>` : '';
			const words = texts
				.filter((t) => signs || t.cls !== 'cb__pm')
				.map((t) => {
					const [x, y] = t.cls === 'cb__pm' ? turn(p, t.x * S, (t.y - 6) * S) : [p.x, p.y];
					return `<text class="${t.cls}" x="${x}" y="${y + 5}" text-anchor="middle">${t.t}</text>`;
				})
				.join('');
			const name = p.name ? `<text class="sc-name t-halo" x="${p.x + p.at![0]}" y="${p.y + p.at![1]}" text-anchor="${p.anchor ?? 'start'}">${p.name}</text>` : '';
			return `${glow}<g transform="translate(${p.x} ${p.y}) rotate(${p.rot ?? 0}) scale(${S})">${cut(body)}</g>${words}${name}`;
		})
		.join('');
	const ends = (s.ends ?? [])
		.map((e) => `<circle class="sc-end" cx="${e.at[0]}" cy="${e.at[1]}" r="4"/><text class="t-title" x="${e.at[0] + e.label[0]}" y="${e.at[1] + e.label[1]}" text-anchor="middle">${e.name}</text>`)
		.join('');
	return wires + dots + parts + ends;
};
/** The same scheme with some parts changed. */
export const change = (s: Scheme, parts: Record<string, Partial<Part>>): Scheme => ({ ...s, parts: s.parts.map((p) => ({ ...p, ...parts[p.id] })) });
/** A right answer written in the task must be the one the scheme gives. */
export const check = (name: string, ...pairs: [number, number][]) => {
	for (const [written, solved] of pairs) if (Math.abs(written - solved) > 0.002) throw new Error(`${name}: the answer ${written}, but the scheme gives ${solved}`);
};
