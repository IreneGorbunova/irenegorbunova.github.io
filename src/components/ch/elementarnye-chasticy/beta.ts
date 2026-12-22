/**
 * The energies of the electrons in the β-decay of a free neutron (BetaPuzzlePicture). Pure functions, no DOM. Energies in МэВ.
 * Fermi's theory: N(E_k) = F·pc·E·(E_max − E_k)², E = E_k + mc², E_max = 0,782 МэВ; the attraction of the proton gives
 * F = x/(1 − e^(−x)), x = 2πE/(137·pc). The largest value is 1, at 0,24 МэВ; the mean energy is 0,30 МэВ.
 */
import { MC2, pcOf } from './particles';

/** (m_n − m_p − m_e)c². */
export const E_MAX = MC2.n - MC2.p - MC2.e;
const raw = (Ek: number) => {
	if (Ek >= E_MAX) return 0;
	const e = Math.max(Ek, 1e-6);
	const pc = pcOf(e, MC2.e);
	const E = e + MC2.e;
	const x = (2 * Math.PI * E) / (137.036 * pc);
	return ((x / (1 - Math.exp(-x))) * pc * E) * (E_MAX - e) ** 2;
};
const GRID = Array.from({ length: 783 }, (_, i) => i / 1000);
const TOP = Math.max(...GRID.map(raw));
/** The number of electrons per unit of energy, in parts of its maximum. */
export const spectrum = (Ek: number) => raw(Ek) / TOP;
