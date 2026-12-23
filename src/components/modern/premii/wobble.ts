/**
 * A star that is pulled to and fro by its planet, without DOM. Units: the mass of the star in M☉, of the planet in masses of Jupiter, distances in а.е., days,
 * м/с. Circular orbits; Kepler's third law gives the period, the equality of momenta m·υ_planet = M·υ_star the speed of the star.
 * The star: 51 Пегаса, M = 1,05 M☉ (the values in the archive of exoplanets of NASA run from 1,03 to 1,07).
 * The points: ELODIE, Haute-Provence, September 1995, the measurements of the discovery (Mayor & Queloz 1995, Nature 378, 355), as published by Naef et al. 2004, A&A 414, 351
 * (exoplanetarchive.ipac.caltech.edu, UID_0113357_RVC_003.tbl, JD 2449969–2449977); the error of a point is 7 м/с. From the speed the mean one is taken away.
 */
const JUPITER = 1.898e27; // кг
const SUN = 1.989e30;
const AU = 1.496e11; // м
const DAY = 86400;
const G = 6.674e-11;
export const STAR = 1.05;

export interface Planet {
	mass: number;
	distance: number;
	/** degrees: 90 — the line of sight lies in the plane of the orbit, 0 — at right angles to it */
	tilt: number;
}
/** Days of a turn. */
export const period = ({ distance }: Planet) => (2 * Math.PI * Math.sqrt((distance * AU) ** 3 / (G * STAR * SUN))) / DAY;
/** The speed of the star on its small circle, м/с. */
export const starSpeed = (p: Planet) => (2 * Math.PI * p.distance * AU * (p.mass * JUPITER)) / (STAR * SUN) / (period(p) * DAY);
/** The largest speed along the line of sight: all that the spectrum shows. */
export const seenSpeed = (p: Planet) => starSpeed(p) * Math.sin((p.tilt * Math.PI) / 180);

/** Days from the noon of 8 September 1995 (JD 2449969,0), м/с less the mean −33 251. */
const MEAN = -33251;
export const ERROR = 7;
export const POINTS = (
	[[0.3782, -33294], [0.5823, -33290], [1.4281, -33215], [1.6222, -33209], [2.4353, -33189], [2.6131, -33212], [3.3454, -33262], [3.3521, -33269], [5.393, -33245], [6.4237, -33200], [7.4366, -33250], [7.5922, -33276]] as const
).map(([t, v]): [number, number] => [t, v - MEAN]);
/** The day on which the star of the measurements goes away from us fastest (fitted with the published period and speed). */
export const FASTEST = 2.107;
/** The turn of the star at the time t (rad): 0 — it goes straight away from us. */
export const turnAt = (p: Planet, t: number) => (2 * Math.PI * (t - FASTEST)) / period(p);
/** The speed along the line of sight, м/с: more than zero — away from us. */
export const speedAt = (p: Planet, t: number) => seenSpeed(p) * Math.cos(turnAt(p, t));
export const misfit = (p: Planet) => Math.sqrt(POINTS.reduce((s, [t, v]) => s + (speedAt(p, t) - v) ** 2, 0) / POINTS.length);

/** Mayor & Queloz 1995. */
const FOUND = { period: 4.23, speed: 59 };
export type Advice = 'nearer' | 'farther' | 'stronger' | 'weaker' | 'right';
export const advise = (p: Planet): Advice => {
	const T = period(p) / FOUND.period;
	const K = seenSpeed(p) / FOUND.speed;
	return T > 1.03 ? 'nearer' : T < 0.97 ? 'farther' : K < 0.9 ? 'stronger' : K > 1.1 ? 'weaker' : 'right';
};
