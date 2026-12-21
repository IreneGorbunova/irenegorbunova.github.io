/**
 * The aurora model (AuroraLab.astro): where the auroral oval lies for a given level of the storm, and whether a city
 * lies under it. All latitudes are geomagnetic (measured from the magnetic equator).
 *
 * Sources:
 *   The equatorward edge of the oval (NOAA SWPC, «Tips on viewing the aurora»): «At Kp = 0, the equator ward edge of
 *     the auroral oval is approximately 66 degrees. And it moves equatorward about 2 degrees for each level of Kp …
 *     until reaching Kp of 9 at 48 degrees magnetic latitude»; «approximate and represent averages». So edge = 66 − 2·Kp.
 *   Levels: calm Kp 2 (edge 62°), a moderate storm Kp 5 (G1, edge 56°), a strong storm Kp 8 (G4, edge 50°).
 *     NOAA SWPC «Space weather scales»: G4 (Kp 8) aurora «typically 45° geomagnetic lat.», G5 (Kp 9) «typically 40°»,
 *     G5 «4 per cycle (4 days per cycle)» of the 11-year solar cycle.
 *   The poleward edge of the oval (70°, 68°, 66°) is drawn only schematically: the oval widens in a storm (NOAA SWPC,
 *     «Aurora»: «During major storms these ovals expand away from the poles»). No number of the text depends on it.
 *   Heights (NASA, «Auroras»): green (oxygen) 100–200 km, red (oxygen) above 200 km, blue (nitrogen) 100–200 km, pink
 *     (nitrogen) below 100 km; NOAA SWPC: «The aurora typically forms 80 to 500 km above Earth's surface». The sky view
 *     draws the curtain with these layers from the bottom up: a violet fringe, green, red (not to scale).
 *   Cities: geomagnetic latitudes from the dipole pole of WMM2025 for 2025.0, 80,79° N (geocentric), 72,76° W (NOAA
 *     NCEI, «Wandering of the geomagnetic poles»): Мурманск 68,97° N 33,09° E → 64,8°; Москва 55,76° N 37,62° E →
 *     51,5°; Сочи 43,60° N 39,73° E → 39,3° (python, geodetic → geocentric latitude, spherical cosine law).
 *
 * The verdict for a city: the aurora is seen when the city lies under the oval, that is at or above its equatorward
 *   edge (on the night side, where the edge of the formula above is measured). Results: Мурманск (64,8°) is under the
 *   oval at every level (edges 62°, 56°, 50°); Москва (51,5°) only in the strong storm; Сочи (39,3°) never. This agrees
 *   with NOAA's storm scale: at G4 the aurora is typically seen down to 45° (Москва yes, Сочи no); only at G5, a few
 *   days in 11 years, down to about 40°, the latitude of Сочи.
 */
export type Level = { key: string; label: string; kp: number; edge: number; pole: number; rate: number; glow: number };
export const LEVELS: Level[] = [
	{ key: 'calm', label: 'нет', kp: 2, edge: 66 - 2 * 2, pole: 70, rate: 4, glow: 0.6 },
	{ key: 'moderate', label: 'умеренная', kp: 5, edge: 66 - 2 * 5, pole: 68, rate: 7, glow: 0.8 },
	{ key: 'strong', label: 'сильная', kp: 8, edge: 66 - 2 * 8, pole: 66, rate: 10, glow: 1 },
];

export type City = { key: string; name: string; over: string; from: string; lat: number };
export const CITIES: City[] = [
	{ key: 'murmansk', name: 'Мурманск', over: 'над Мурманском', from: 'из Мурманска', lat: 64.8 },
	{ key: 'moscow', name: 'Москва', over: 'над Москвой', from: 'из Москвы', lat: 51.5 },
	{ key: 'sochi', name: 'Сочи', over: 'над Сочи', from: 'из Сочи', lat: 39.3 },
];

const rad = Math.PI / 180;

/** Is the aurora seen from the city at this level of the storm (the city under the oval)? */
export const seen = (city: City, level: Level): boolean => city.lat >= level.edge;

/** The L-shell (in Earth radii) of the dipole field line that reaches the ground at the latitude lat. */
export const shell = (lat: number): number => 1 / Math.cos(lat * rad) ** 2;
