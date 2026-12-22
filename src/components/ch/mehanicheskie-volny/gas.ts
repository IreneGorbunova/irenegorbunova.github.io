/**
 * Speed of sound in an ideal gas, υ = √(γRT/M), for SoundSpeedLab.astro. Pure, SI units, t in °C.
 * γ and M (kg/mol): air 1,400 and 0,02896; helium 5/3 and 0,004003; carbon dioxide 1,29 and 0,04401 (γ near 20 °C; it
 * changes by about 2 % between −20 and 40 °C, which the model leaves out).
 * Check (python): air −20 °C 319,0; 0 °C 331,3; 20 °C 343,3; 40 °C 354,8 м/с; helium, 20 °C 1007; CO₂, 20 °C 267 м/с.
 */
export type GasName = 'air' | 'he' | 'co2';
const GASES: Record<GasName, { gamma: number; M: number }> = {
	air: { gamma: 1.4, M: 0.02896 },
	he: { gamma: 5 / 3, M: 0.004003 },
	co2: { gamma: 1.29, M: 0.04401 },
};
const R = 8.314;
export const soundSpeed = (gas: GasName, tC: number) => Math.sqrt((GASES[gas].gamma * R * (tC + 273.15)) / GASES[gas].M);
