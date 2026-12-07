/**
 * Physical constants of «Магнитное поле. Сила Ампера и сила Лоренца» (grade 11), one place for every model of the
 * chapter (OUTLINE.md, «Constants in every model»): the rounded school values.
 *   E      — elementary charge, 1,6·10⁻¹⁹ Кл;
 *   M_P    — proton mass, 1,67·10⁻²⁷ кг;
 *   M_ALPHA— alpha-particle mass, 6,64·10⁻²⁷ кг (its charge is 2e);
 *   M_E    — electron mass, 9,1·10⁻³¹ кг;
 *   AMU    — atomic mass unit, 1,66·10⁻²⁷ кг;
 *   K_WIRE — μ₀/(2π) = 2·10⁻⁷ Н/А² (Т·м/А): the field of a long straight wire B = K_WIRE·I/r and the force between two
 *            parallel wires F = K_WIRE·I₁I₂l/r.
 */
export const E = 1.6e-19;
export const M_P = 1.67e-27;
export const M_ALPHA = 6.64e-27;
export const M_E = 9.1e-31;
export const AMU = 1.66e-27;
export const K_WIRE = 2e-7;

/** A number to `n` significant digits, the Russian way (decimal comma, real minus): 0.0005 → «0,00050». */
export const sig = (v: number, n = 2): string => {
	if (v === 0 || !isFinite(v)) return '0';
	const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v)) + 1e-9));
	return v.toFixed(d).replace('.', ',').replace('-', '−');
};
