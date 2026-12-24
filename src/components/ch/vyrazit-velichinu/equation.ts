/**
 * Equalities of the school formulas that can be rearranged step by step (no DOM). One side is
 *     k · (sum of monomials)^e  + tail
 * a monomial is a sign and the exponents of its symbols; numbers are symbols too («2», «π»), so 4π² is 2²·π² and √(l/g) is l^½·g^−½.
 * `tail` is what was added outside a bracket, a root or a fraction: such a side is shown as it is, but no longer rearranged.
 * All quantities are positive, so the root of a square is the quantity itself.
 */
export interface Mono {
	sign: 1 | -1;
	p: Record<string, number>;
}
export interface Side {
	zero?: boolean;
	k: Mono;
	/** two or more terms; without it the side is k alone */
	sum?: Mono[];
	/** the exponent of the sum: 1, ½ (a root), 2 or −1 (the sum stands in the denominator) */
	e?: number;
	tail?: Mono[];
}
export type Equation = [Side, Side];

/** «2 m^-1 E» or «- I r»: symbols with exponents (1 when left out), separated by spaces */
export const mono = (text: string): Mono => {
	const parts = text.trim().split(/\s+/);
	const sign = parts[0] === '-' ? -1 : 1;
	const p: Mono['p'] = {};
	for (const s of parts.filter((x) => x !== '-' && x !== '1')) {
		const [name, power = '1'] = s.split('^');
		p[name] = Number(power);
	}
	return { sign, p };
};
const ONE = mono('1');
const times = (a: Mono, b: Mono): Mono => {
	const p = { ...a.p };
	for (const [s, n] of Object.entries(b.p)) {
		p[s] = (p[s] ?? 0) + n;
		if (!p[s]) delete p[s];
	}
	return { sign: (a.sign * b.sign) as 1 | -1, p };
};
const power = (a: Mono, n: number): Mono => ({ sign: n === 2 ? 1 : a.sign, p: Object.fromEntries(Object.entries(a.p).map(([s, e]) => [s, e * n])) });
const minus = (a: Mono): Mono => ({ ...a, sign: -a.sign as 1 | -1 });
const same = (a: Mono, b: Mono) => a.sign === b.sign && !Object.keys(times(a, power(b, -1)).p).length;
const isOne = (a: Mono) => same(a, ONE);

export const side = (...terms: string[]): Side => (terms.length === 1 ? { k: mono(terms[0]) } : { k: ONE, sum: terms.map(mono), e: 1 });
/** positive terms first, one term is no sum any more */
const tidy = (terms: Mono[]): Side => {
	if (!terms.length) return { zero: true, k: ONE };
	if (terms.length === 1) return { k: terms[0] };
	return { k: ONE, sum: [...terms].sort((a, b) => b.sign - a.sign), e: 1 };
};

/** What the pupil may do with both sides at once. */
export type Move =
	| { do: 'times'; by: string }
	| { do: 'over'; by: string }
	| { do: 'plus'; by: string }
	| { do: 'minus'; by: string }
	| { do: 'square' }
	| { do: 'root' }
	| { do: 'flip' }
	/** multiply by the sum that stands in the denominator */
	| { do: 'times-sum'; terms: string[] }
	/** a sum of fractions becomes one fraction */
	| { do: 'common' };

const raise = (s: Side, n: number): Side => {
	const k = power(s.k, n);
	if (!s.sum) return { ...s, k };
	return s.e! * n === 1 && isOne(k) ? tidy(s.sum) : { k, sum: s.sum, e: s.e! * n };
};
const add = (s: Side, x: Mono): Side => {
	if (s.zero) return { k: x };
	const flat = !s.sum ? [s.k] : s.e === 1 && isOne(s.k) ? s.sum : null;
	if (!flat) return { ...s, tail: [x] };
	const i = flat.findIndex((t) => same(t, minus(x)));
	return tidy(i < 0 ? [...flat, x] : flat.filter((_, j) => j !== i));
};
const common = (s: Side): Side => {
	if (!s.sum || Math.abs(s.e!) !== 1) return s;
	const under: Mono['p'] = {};
	for (const t of s.sum) for (const [x, n] of Object.entries(t.p)) if (n < 0) under[x] = Math.max(under[x] ?? 0, -n);
	const d: Mono = { sign: 1, p: under };
	return { k: times(s.k, power(d, -s.e!)), sum: s.sum.map((t) => times(t, d)), e: s.e };
};
const timesSum = (s: Side, terms: Mono[]): Side => {
	if (!s.sum) return { k: s.k, sum: terms, e: 1 };
	return s.e === -1 ? { k: s.k } : { ...s, e: s.e! + 1 };
};
/** a root of zero, of a negative side or of another root is not taken */
const hasRoot = (s: Side) => !s.zero && s.k.sign > 0 && (!s.sum || s.sum.some((t) => t.sign > 0)) && [...Object.values(s.k.p), s.e ?? 1].every(Number.isInteger);
/** null: the move has no sense here or the equality is already a dead end */
export const apply = (eq: Equation, m: Move): Equation | null => {
	if (eq.some((s) => s.tail)) return null;
	const both = (f: (s: Side) => Side) => eq.map(f) as Equation;
	switch (m.do) {
		case 'times':
			return both((s) => ({ ...s, k: times(s.k, mono(m.by)) }));
		case 'over':
			return both((s) => ({ ...s, k: times(s.k, power(mono(m.by), -1)) }));
		case 'plus':
			return both((s) => add(s, mono(m.by)));
		case 'minus':
			return both((s) => add(s, minus(mono(m.by))));
		case 'square':
			return both((s) => raise(s, 2));
		case 'root':
			return eq.every(hasRoot) ? both((s) => raise(s, 0.5)) : null;
		case 'flip':
			return eq.some((s) => s.zero) ? null : both((s) => raise(s, -1));
		case 'times-sum':
			return both((s) => (s.zero ? s : timesSum(s, m.terms.map(mono))));
		case 'common':
			return both(common);
	}
};

/** how the wanted quantity stands in the equality: what still has to be taken off */
export type Obstacle = 'done' | 'stacked' | 'tail' | 'twice' | 'root-sum' | 'under-sum' | 'bracket' | 'term' | 'root' | 'under' | 'factor' | 'square';
export const obstacle = (eq: Equation, x: string): Obstacle => {
	if (eq.some((s) => s.tail)) return 'tail';
	const inK = (s: Side) => x in s.k.p && !s.zero;
	const inSum = (s: Side) => !!s.sum?.some((t) => x in t.p);
	const holders = eq.filter((s) => inK(s) || inSum(s));
	if (holders.length > 1 || eq.some((s) => inK(s) && inSum(s))) return 'twice';
	const [s] = holders;
	if (inSum(s)) {
		if (s.e === 0.5) return 'root-sum';
		if (s.e === -1) return 'under-sum';
		return isOne(s.k) && s.e === 1 ? 'term' : 'bracket';
	}
	if (!Number.isInteger(s.k.p[x])) return 'root';
	if (s.k.p[x] < 0) return 'under';
	if (Object.keys(s.k.p).length > 1 || s.k.sign < 0 || s.sum) return 'factor';
	if (s.k.p[x] !== 1) return 'square';
	const other = eq.find((o) => o !== s)!;
	return other.e === -1 && other.sum!.some((t) => Object.values(t.p).some((n) => n < 0)) ? 'stacked' : 'done';
};
/** no move helps any more, the last one has to be taken back */
export const isStuck = (o: Obstacle) => o === 'tail' || o === 'twice' || o === 'root-sum';
/** is x still found within `left` moves? */
export const reach = (eq: Equation, x: string, moves: Move[], left: number): boolean => {
	const now = obstacle(eq, x);
	if (now === 'done') return true;
	if (!left || isStuck(now)) return false;
	return moves.some((m) => {
		const next = apply(eq, m);
		return next !== null && reach(next, x, moves, left - 1);
	});
};
/** does x stand alone, but with a minus? */
export const isNegative = (eq: Equation, x: string) => eq.some((s) => !s.sum && s.k.sign < 0 && x in s.k.p);
/** has `by` the unit of the two sides, so that it can be added to them? */
export const hasUnitOf = (eq: Equation, by: string, units: Record<string, string>): boolean => {
	const s = eq.find((s) => !s.zero)!;
	const ratio = times(s.sum ? times(s.k, power(s.sum[0], s.e!)) : s.k, power(mono(by), -1));
	const unit = Object.entries(ratio.p).reduce((u, [q, n]) => times(u, power(mono(units[q] ?? '1'), n)), ONE);
	return !Object.keys(unit.p).length;
};
/** the smallest number of moves that finds x */
export const shortest = (eq: Equation, x: string, moves: Move[]): number => {
	let level = [eq];
	for (let n = 1; n <= 4; n++) {
		level = level.flatMap((q) => moves.map((m) => apply(q, m)).filter((q) => q !== null));
		if (level.some((q) => obstacle(q, x) === 'done')) return n;
	}
	throw new Error(`«${x}» is not found in four moves`);
};

/** the TeX of a symbol; the wanted one is colored (\x of render.ts) */
type Name = (symbol: string) => string;
const word = (p: [string, number][], name: Name): string => {
	const number = p.filter(([s]) => /^\d+$/.test(s)).reduce((v, [s, n]) => v * Number(s) ** n, 1);
	const letters = p.filter(([s]) => !/^\d+$/.test(s)).map(([s, n]) => (n === 1 ? name(s) : `${name(s)}^{${n}}`));
	return [number > 1 ? String(number) : '', ...letters].filter(Boolean).join(' ');
};
const fraction = (p: [string, number][], name: Name, extra = '', extraUnder = ''): string => {
	const over = [word(p.filter(([, n]) => n > 0), name), extra].filter(Boolean).join('');
	const under = [word(p.filter(([, n]) => n < 0).map(([s, n]) => [s, -n]), name), extraUnder].filter(Boolean).join('');
	return under ? `\\dfrac{${over || 1}}{${under}}` : over || '1';
};
export const texOf = (eq: Equation, order: string[], name: Name): string => {
	const sorted = (m: Mono) => Object.entries(m.p).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
	const bare = (m: Mono): string => {
		const p = sorted(m);
		const roots = p.filter(([, n]) => !Number.isInteger(n)).map(([s, n]): [string, number] => [s, n * 2]);
		const whole = p.filter(([, n]) => Number.isInteger(n));
		if (!roots.length) return fraction(whole, name);
		return `${whole.length ? fraction(whole, name) : ''}\\sqrt{${fraction(roots, name)}}`;
	};
	const sumTex = (terms: Mono[]) => terms.map((t, i) => `${t.sign < 0 ? '-' : i ? '+' : ''}${bare(t)}`).join(' ');
	const one = (s: Side): string => {
		if (s.zero) return '0';
		const sign = s.k.sign < 0 ? '-' : '';
		if (!s.sum) return sign + bare(s.k);
		const [body, k] = [sumTex(s.sum), sorted(s.k)];
		const [over, under] = [k.some(([, n]) => n > 0), k.some(([, n]) => n < 0)];
		if (s.e === 1) return sign + (over || under ? fraction(k, name, over ? `\\left(${body}\\right)` : body) : body);
		if (s.e === -1) {
			const small = body.replaceAll('\\dfrac', '\\tfrac'); // fractions inside a fraction
			return sign + fraction(k, name, '', under ? `\\left(${small}\\right)` : small);
		}
		return `${sign}${k.length ? bare(s.k) : ''}${s.e === 0.5 ? `\\sqrt{${body}}` : `\\left(${body}\\right)^{${s.e}}`}`;
	};
	return eq.map((s) => one(s) + (s.tail ? sumTex([ONE, ...s.tail]).slice(1) : '')).join(' = ');
};
