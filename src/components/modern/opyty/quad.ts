/**
 * The mirror of LIGO on its four pendulums, one under the other (ligo.caltech.edu, «Vibration Isolation»). No DOM.
 * Four equal masses on threads of equal length, small swings: a thread of the mass i carries all masses from i down, so in units of g/l
 *   −w·x_i = k_i·(x_{i−1} − x_i) − k_{i+1}·(x_i − x_{i+1}),  k_i = 4, 3, 2, 1,  w = ω²l/g, x_0 — the support.
 * The four own frequencies are w = 0,32 … 9,4. LIGO works far above them; here w = 13, so that the swing of the upper masses can still be seen.
 */
const W = 13;
const K = [4, 3, 2, 1, 0];
/** The swing of each mass for a swing 1 of the support; a minus sign: it goes the other way. */
export const SWING = (() => {
	// from the mirror up: x_i = up[i]·x_{i−1}
	const up = [0, 0, 0, 0, 0];
	for (let i = 3; i >= 0; i--) up[i] = K[i] / (K[i] + K[i + 1] * (1 - up[i + 1]) - W);
	const x: number[] = [];
	up.slice(0, 4).forEach((u, i) => x.push(u * (i ? x[i - 1] : 1)));
	return x;
})();
