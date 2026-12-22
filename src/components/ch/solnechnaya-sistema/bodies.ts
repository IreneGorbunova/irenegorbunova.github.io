/**
 * The bodies of the Solar System for all chapters of «Строение Вселенной»: masses, radii, orbits, periods and one color per body.
 *
 * Constants are the school values the texts calculate with. Orbital elements a, e, i, L0, ϖ, Ω of the planets: JPL, «Approximate positions of
 * the planets», table 1, J2000 ecliptic (https://ssd.jpl.nasa.gov/planets/approx_pos.html); the row of the Earth is the Earth–Moon barycenter.
 * Mean radii, masses, sidereal periods: https://ssd.jpl.nasa.gov/planets/phys_par.html. Moons: https://ssd.jpl.nasa.gov/sats/elem/ and
 * …/sats/phys_par/ (the period of Io there refers to the moving perijove, so its sidereal period 1,769 сут stands here).
 * Comets: JPL Small-Body Database (https://ssd-api.jpl.nasa.gov/sbdb.api), Halley at its return of 1986 with the mean anomaly counted from the
 * perihelion of 9 Feb 1986, 67P at its return of 2015 (perihelion 13 Aug 2015).
 */

export const G = 6.67e-11; // Н·м²/кг²
export const C = 3e8; // м/с
export const DAY = 86400; // с
export const YEAR = 365.25 * DAY; // с
export const AU = 1.496e11; // м
export const LY = 9.46e15; // м
export const M_SUN = 1.99e30; // кг
export const R_SUN = 6.96e8; // м
export const L_SUN = 3.83e26; // Вт
export const M_EARTH = 5.972e24; // кг
export const R_EARTH = 6.371e6; // м

export interface Body {
	id: string;
	name: string;
	/** semi-major axis, а.е. */
	a: number;
	/** eccentricity */
	e: number;
	/** inclination to the ecliptic and longitude of the ascending node, degrees */
	i: number;
	node: number;
	/** longitude of the perihelion ϖ, degrees; for Halley the longitude of the perihelion seen from above the ecliptic */
	w: number;
	/** mean longitude at J2000, degrees */
	L0: number;
	/** sidereal period, years of 365,25 сут */
	T: number;
	/** mean radius, км */
	R: number;
	/** mass, 10²⁴ кг */
	M: number;
	/** any CSS color; from the variables of the theme, so it suits both themes */
	color: string;
	/** moves against the planets */
	retro?: boolean;
}

/** One color per body in every figure of the section. */
export const COLOR = {
	sun: 'var(--ig-v)',
	mercury: 'color-mix(in oklab, var(--ig-v) 24%, var(--sl-color-gray-3))',
	venus: 'color-mix(in oklab, var(--ig-v) 42%, var(--sl-color-gray-2))',
	earth: 'var(--ig-vx)',
	moon: 'var(--sl-color-gray-3)',
	mars: 'var(--ig-vy)',
	jupiter: 'color-mix(in oklab, color-mix(in oklab, var(--ig-vy) 42%, var(--ig-v)) 72%, var(--sl-color-gray-2))',
	saturn: 'color-mix(in oklab, var(--ig-v) 62%, var(--sl-color-gray-2))',
	uranus: 'color-mix(in oklab, var(--ig-vx) 46%, var(--sl-color-gray-2))',
	neptune: 'color-mix(in oklab, var(--ig-vx) 52%, hsl(272, 75%, 62%))',
	pluto: 'color-mix(in oklab, var(--ig-vy) 20%, var(--sl-color-gray-3))',
	comet: 'color-mix(in oklab, var(--ig-vx) 28%, var(--sl-color-gray-1))',
	/** protons and electrons that leave the Sun: the wind, fast particles, clouds of plasma */
	plasma: 'color-mix(in oklab, var(--ig-vy) 62%, var(--sl-color-gray-1))',
} as const;

export const BODIES: Body[] = [
	{ id: 'mercury', name: 'Меркурий', a: 0.38709927, e: 0.20563593, i: 7.00497902, node: 48.33076593, w: 77.45779628, L0: 252.2503235, T: 0.2408467, R: 2439.4, M: 0.3301, color: COLOR.mercury },
	{ id: 'venus', name: 'Венера', a: 0.72333566, e: 0.00677672, i: 3.39467605, node: 76.67984255, w: 131.60246718, L0: 181.9790995, T: 0.61519726, R: 6051.8, M: 4.8673, color: COLOR.venus },
	{ id: 'earth', name: 'Земля', a: 1.00000261, e: 0.01671123, i: 0, node: 0, w: 102.93768193, L0: 100.46457166, T: 1.0000174, R: 6371, M: 5.972, color: COLOR.earth },
	{ id: 'mars', name: 'Марс', a: 1.52371034, e: 0.0933941, i: 1.84969142, node: 49.55953891, w: -23.94362959, L0: -4.55343205, T: 1.8808476, R: 3389.5, M: 0.64169, color: COLOR.mars },
	{ id: 'jupiter', name: 'Юпитер', a: 5.202887, e: 0.04838624, i: 1.30439695, node: 100.47390909, w: 14.72847983, L0: 34.39644051, T: 11.862615, R: 69911, M: 1898.13, color: COLOR.jupiter },
	{ id: 'saturn', name: 'Сатурн', a: 9.53667594, e: 0.05386179, i: 2.48599187, node: 113.66242448, w: 92.59887831, L0: 49.95424423, T: 29.447498, R: 58232, M: 568.32, color: COLOR.saturn },
	{ id: 'uranus', name: 'Уран', a: 19.18916464, e: 0.04725744, i: 0.77263783, node: 74.01692503, w: 170.9542763, L0: 313.23810451, T: 84.016846, R: 25362, M: 86.81, color: COLOR.uranus },
	{ id: 'neptune', name: 'Нептун', a: 30.06992276, e: 0.00859048, i: 1.77004347, node: 131.78422574, w: 44.96476227, L0: -55.12002969, T: 164.79132, R: 24622, M: 102.41, color: COLOR.neptune },
	{ id: 'pluto', name: 'Плутон', a: 39.48211675, e: 0.2488273, i: 17.14001206, node: 110.30393684, w: 224.06891629, L0: 238.92903833, T: 247.92065, R: 1188.3, M: 0.01303, color: COLOR.pluto },
	// ω = 111,3°, Ω = 58,4°, i = 162,3°: seen from above the perihelion lies at Ω + atan2(cos i · sin ω, cos ω) = 305,3°
	{ id: 'halley', name: 'Комета Галлея', a: 17.834, e: 0.96714, i: 162.3, node: 58.4, w: 305.3, L0: 371.7, T: 75.32, R: 5.5, M: 2.2e-10, color: COLOR.comet, retro: true },
	{ id: '67p', name: 'Комета Чурюмова — Герасименко', a: 3.46, e: 0.65, i: 7.04, node: 50.1, w: 62.9, L0: 270.1, T: 6.44, R: 1.7, M: 1e-11, color: COLOR.comet },
];
export const bodyOf = (id: string) => BODIES.find((b) => b.id === id)!;

export interface Moon {
	name: string;
	planet: string;
	/** radius of the orbit, тыс. км */
	a: number;
	/** sidereal period, сут */
	T: number;
	/** mean radius, км */
	R: number;
}
export const MOONS: Moon[] = [
	{ name: 'Луна', planet: 'earth', a: 384.4, T: 27.322, R: 1737.4 },
	{ name: 'Фобос', planet: 'mars', a: 9.375, T: 0.3189, R: 11.08 },
	{ name: 'Ио', planet: 'jupiter', a: 421.8, T: 1.769, R: 1821.5 },
	{ name: 'Титан', planet: 'saturn', a: 1221.9, T: 15.945, R: 2574.8 },
	{ name: 'Титания', planet: 'uranus', a: 436.3, T: 8.706, R: 788.9 },
	{ name: 'Тритон', planet: 'neptune', a: 354.8, T: 5.877, R: 1352.6 },
];
