/**
 * Dose over depth in water for protons and X-rays (UsesPicture, the proton therapy). Pure functions, no DOM. Depth in см, energy in МэВ.
 * Protons: range R = 0,0022·E^1,77 (T. Bortfeld, Med. Phys. 24, 2024, 1997): 15,6 см at 150 МэВ. The energy left after x см is
 * ((R − x)/0,0022)^(1/1,77), so the dose is proportional to (R − x)^(1/1,77 − 1); the spread of the ranges smooths it with a Gaussian, σ = 0,2 см.
 * X-rays of an accelerator of 6 МэВ: a rise to 1,5 см, then a fall by 5 % per см. Each curve is given in parts of its maximum.
 */
const P = 1.77;
const SIGMA = 0.2;
export const range = (E: number) => 0.0022 * E ** P;

/** The curve of a beam of protons: a function of the depth. */
export const bragg = (E: number) => {
	const R = range(E);
	const K = 1 / P;
	// the energy deposited between two depths is exact, so the singular end of the range needs no cut
	const left = (x: number) => (x < R ? (R - x) ** K : 0);
	const h = 0.02;
	const smooth = (x: number) => {
		let s = 0;
		let w = 0;
		for (let u = -4 * SIGMA; u <= 4 * SIGMA; u += h) {
			const g = Math.exp(-(u * u) / (2 * SIGMA * SIGMA));
			s += (g * (left(x + u - h / 2) - left(x + u + h / 2))) / h;
			w += g;
		}
		return s / w;
	};
	let top = 0;
	for (let x = R - 2; x < R + 1; x += 0.01) top = Math.max(top, smooth(x));
	return (x: number) => smooth(x) / top;
};
const D_MAX = 1.5;
/** X-rays: 0,3 at the skin (the dose grows while the knocked-out electrons gather), 1 at 1,5 см. */
export const xray = (x: number) => (x < D_MAX ? 0.3 + 0.7 * Math.sin((Math.PI / 2) * (x / D_MAX)) : Math.exp(-0.05 * (x - D_MAX)));
