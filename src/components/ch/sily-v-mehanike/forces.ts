/**
 * Letters and arrows of forces in the figures added to «Силы в механике» (now «Тяготение и вес» and «Упругость и трение») in December 2026, usable at build time and in
 * the browser. `vlab` gives the markup of a letter of a vector with its small arrow, centered at (0, 0) of its group:
 * `pre` is a factor without an arrow («m» in mg⃗), `sub` a subscript. Colors: the CSS variable --c of the group.
 */
export { arrowPath, f1 } from '../dinamika-zakony-nyutona/dz';

const W: Record<string, number> = { m: 11.5, g: 8, F: 9.5, N: 11.5, T: 9.5, υ: 8, a: 8, R: 10 };

export const vlab = (t: string, pre = '', sub = '') => {
	const wp = pre ? (W[pre] ?? 9) : 0;
	const wt = W[t] ?? 9;
	const ws = sub.length * 6.2;
	const x0 = -(wp + wt + ws) / 2;
	const a = x0 + wp + 1;
	const b = a + wt;
	const n = (v: number) => v.toFixed(1);
	return (
		`<text class="frc-t t-halo" x="${n(x0)}" y="5">${pre}${t}${sub ? `<tspan class="frc-sub" dy="3.5">${sub}</tspan>` : ''}</text>` +
		`<path class="frc-over" d="M${n(a)} -9 H${n(b)} M${n(b - 3)} -11.4 L${n(b)} -9 L${n(b - 3)} -6.6"></path>`
	);
};
