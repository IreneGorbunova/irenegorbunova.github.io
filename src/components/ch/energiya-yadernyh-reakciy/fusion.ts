/**
 * Fusion of light nuclei in a hot plasma for «Энергия ядерных реакций» (grade 11). Pure functions, no DOM; every rule stands here once.
 *
 *   ⟨σv⟩(T)        the parametrization of H.-S. Bosch, G. M. Hale, Nucl. Fusion 32 (1992) 611, Table VII: valid for 0,2–100 кэВ (D + ³He
 *                  0,5–190 кэВ), here 0,86–86 кэВ (10–1000 млн К). D + D has two branches, T + p and ³He + n.
 *   reactions      R = n²/4·⟨σv⟩ for two kinds of nuclei half and half, R = n²/2·⟨σv⟩ for one kind; in 1 м³ per second, n = 10²⁰ м⁻³ nuclei
 *   power          P = R·Q (all products, the neutrons too)
 *   mean energy    1,5·kT; 1 млн К ≙ 0,0861733 кэВ
 *   barrier        U = 1,44·Z₁Z₂/r МэВ, r in фм, taken at r = R₁ + R₂, R = 1,2·∛A фм
 *   Lawson         n·τ = 12·kT/(⟨σv⟩·E_α): the α-particles of D + T (3,5 МэВ of the 17,6) make up for the energy 3nkT that the nuclei and the
 *                  electrons of the plasma lose in the time τ; the least value is 1,5·10²⁰ с/м³ near 300 млн К
 */
import { radius } from '../fizika-atomnogo-yadra/nuclides';
import { energyOf, MASS } from './reactions';

export const KEV = 0.0861733; // кэВ in 1 млн К
export const DENSITY = 1e20; // nuclei in 1 м³
const MEV_J = 1.6e-13;
const COULOMB = 1.44; // e²/4πε₀, МэВ·фм

type Fit = { bg: number; mc2: number; c: number[] };
const FIT: Record<'dt' | 'ddp' | 'ddn' | 'dhe', Fit> = {
	dt: { bg: 34.3827, mc2: 1124656, c: [1.17302e-9, 1.51361e-2, 7.51886e-2, 4.60643e-3, 1.35e-2, -1.0675e-4, 1.366e-5] },
	ddp: { bg: 31.397, mc2: 937814, c: [5.65718e-12, 3.41267e-3, 1.99167e-3, 0, 1.0506e-5, 0, 0] },
	ddn: { bg: 31.397, mc2: 937814, c: [5.4336e-12, 5.85778e-3, 7.68222e-3, 0, -2.964e-6, 0, 0] },
	dhe: { bg: 68.7508, mc2: 1124572, c: [5.51036e-10, 6.41918e-3, -2.02896e-3, -1.9108e-5, 1.35776e-4, 0, 0] },
};
/** ⟨σv⟩ in м³/с at the temperature t in кэВ. */
const reactivity = ({ bg, mc2, c }: Fit, t: number) => {
	const theta = t / (1 - (t * (c[1] + t * (c[3] + t * c[5]))) / (1 + t * (c[2] + t * (c[4] + t * c[6]))));
	const xi = Math.cbrt((bg * bg) / (4 * theta));
	return 1e-6 * c[0] * theta * Math.sqrt(xi / (mc2 * t ** 3)) * Math.exp(-3 * xi);
};

export type Pair = 'dt' | 'dd' | 'dhe';
interface Mix {
	A: [number, number];
	Z: [number, number];
	share: number; // pairs of partners in units of n²
	branches: { fit: Fit; q: number }[]; // q: energy of one reaction, МэВ
}
export const MIX: Record<Pair, Mix> = {
	dt: { A: [2, 3], Z: [1, 1], share: 1 / 4, branches: [{ fit: FIT.dt, q: energyOf(['2H', '3H'], ['4He', 'n']) }] },
	dd: {
		A: [2, 2],
		Z: [1, 1],
		share: 1 / 2,
		branches: [
			{ fit: FIT.ddp, q: energyOf(['2H', '2H'], ['3H', '1H']) },
			{ fit: FIT.ddn, q: energyOf(['2H', '2H'], ['3He', 'n']) },
		],
	},
	dhe: { A: [2, 3], Z: [1, 2], share: 1 / 4, branches: [{ fit: FIT.dhe, q: energyOf(['2H', '3He'], ['4He', '1H']) }] },
};

/** T in млн К → ⟨σv⟩ of all branches, м³/с. */
export const sigmaV = (p: Pair, T: number) => MIX[p].branches.reduce((s, b) => s + reactivity(b.fit, T * KEV), 0);
/** Reactions in 1 м³ per second. */
export const rate = (p: Pair, T: number) => MIX[p].share * DENSITY ** 2 * sigmaV(p, T);
/** Power in 1 м³, Вт. */
export const power = (p: Pair, T: number) => MIX[p].share * DENSITY ** 2 * MEV_J * MIX[p].branches.reduce((s, b) => s + reactivity(b.fit, T * KEV) * b.q, 0);
/** Mean kinetic energy of a nucleus of the plasma, кэВ. */
export const meanEnergy = (T: number) => 1.5 * KEV * T;

/** The distance (фм) at which two nuclei touch, and their energy of repulsion (МэВ) at the distance r. */
export const touching = (p: Pair) => radius(MIX[p].A[0]) + radius(MIX[p].A[1]);
export const repulsion = (p: Pair, r: number) => (COULOMB * MIX[p].Z[0] * MIX[p].Z[1]) / r;
export const barrier = (p: Pair) => repulsion(p, touching(p));

/** The part of the energy of D + T that the α-particle gets (equal momenta of the two products), МэВ. */
export const ALPHA = (MIX.dt.branches[0].q * MASS.n) / (MASS.n + MASS['4He']);
/** The least n·τ (с/м³) at which D + T keeps the temperature T (млн К) by itself. */
export const lawson = (T: number) => (12 * T * KEV) / (sigmaV('dt', T) * ALPHA * 1000);
