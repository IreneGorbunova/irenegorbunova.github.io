/**
 * The task «Определите вид звезды»: five real stars. The pupil reads λ_м off the curve, T = b/λ_м, d = 1/p, L = 4πd²I. Intensities I computed from L and the
 * parallax (stars.ts, intensity) and rounded to three figures. T, L, R: Procyon Bond et al. 2015; 40 Eri B Bond et al. 2017; the others: the sources of the
 * infoboxes of en.wikipedia.org, read on 22 Dec 2026.
 *   Процион 440 нм, 6580 К, 3,51 пк, 7,0 L☉, 2,0 R☉;  Альдебаран 743, 3900, 20,4, 440, 46;  40 Эридана B 168, 17 200, 5,0, 0,0135, 0,013;
 *   Антарес 792, 3660, 170, 76 000, 690 (3,2 а.е., the orbit of Mars 1,52);  звезда Барнарда 906, 3200, 1,83, 0,0034, 0,19.
 */
import { L_SUN, SPECTRA, WHITE_DWARF, WIEN_M } from './stars';

export type Kind = 'ms' | 'giant' | 'super' | 'dwarf';
export const KINDS: [Kind, string][] = [['ms', 'Главная последовательность'], ['giant', 'Красный гигант'], ['super', 'Сверхгигант'], ['dwarf', 'Белый карлик']];
export interface Case {
	/** ″ */
	p: number;
	digits: number;
	/** Вт/м²: the number and the power of ten */
	I: [number, number];
	T: number;
	/** L☉ */
	L: number;
	kind: Kind;
	lines: typeof WHITE_DWARF;
	say: string;
}
export const CASES: Case[] = [
	{ p: 0.285, digits: 3, I: [1.83, -8], T: 6580, L: 7, kind: 'ms', lines: SPECTRA.F, say: 'Верно, это Процион: звезда главной последовательности, вдвое больше Солнца.' },
	{ p: 0.0489, digits: 4, I: [3.36, -8], T: 3900, L: 440, kind: 'giant', lines: SPECTRA.K, say: 'Верно, это Альдебаран: холоднее Солнца, но в 46 раз больше.' },
	{ p: 0.2, digits: 3, I: [1.72, -11], T: 17200, L: 0.0135, kind: 'dwarf', lines: WHITE_DWARF, say: 'Верно, это 40 Эридана B: горячее Солнца, а размером с Землю.' },
	{ p: 0.00589, digits: 5, I: [8.43, -8], T: 3660, L: 76000, kind: 'super', lines: SPECTRA.M, say: 'Верно, это Антарес: внутри него поместилась бы орбита Марса.' },
	{ p: 0.547, digits: 3, I: [3.26, -11], T: 3200, L: 0.0034, kind: 'ms', lines: SPECTRA.M, say: 'Верно, это звезда Барнарда, красный карлик: в пять раз меньше Солнца.' },
];
/** The top of the curve, нм. */
export const top = (c: Case) => (WIEN_M / c.T) * 1e9;

/** «76000», «76 000», «0,0034», «7,6·10⁴», «7,6*10^4», «7.6e4» → a number; NaN for anything else. */
export const parse = (s: string) => {
	const m = s
		.trim()
		.replace(/[\s\u00a0\u202f]/g, '')
		.replace(',', '.')
		.replace(/[−–⁻]/g, '-')
		.replace(/^10(?=\^|[⁰¹²³⁴⁵⁶⁷⁸⁹-])/, '1e')
		.replace(/[·*×xх]10\^?/i, 'e')
		.replace('e^', 'e')
		.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (d) => String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)));
	return /^\d*\.?\d+(e-?\d+)?$/i.test(m) ? parseFloat(m) : NaN;
};
const near = (q: number, v: number, by: number) => Math.abs(q / v - 1) < by;

/** Right within 7 %; `units`: the wavelength was left in нм or taken with a wrong power of ten. */
export const judgeT = (c: Case, T: number): 'right' | 'units' | 'far' => {
	const q = T / c.T;
	if (near(q, 1, 0.07)) return 'right';
	const l = Math.log10(q);
	return Math.abs(l) > 0.9 && Math.abs(l - Math.round(l)) < 0.035 ? 'units' : 'far';
};
/** Right within 20 %; the usual slips: d left in parsecs, 4π forgotten, the answer in watts. */
export const judgeL = (c: Case, L: number): 'right' | 'parsec' | 'sphere' | 'watt' | 'far' => {
	const q = L / c.L;
	if (near(q, 1, 0.2)) return 'right';
	if (near(q, L_SUN, 0.25)) return 'watt';
	const PC2 = 9.55e32;
	if (near(q * PC2, 1, 0.3) || near(q * PC2, L_SUN, 0.3)) return 'parsec';
	if (near(q * 4 * Math.PI, 1, 0.25) || near((q * 4 * Math.PI) / L_SUN, 1, 0.25)) return 'sphere';
	return 'far';
};
