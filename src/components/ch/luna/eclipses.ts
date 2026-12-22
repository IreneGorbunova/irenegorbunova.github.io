/**
 * New and full moons of 2026 and 2027 and the eclipses among them. syzygies.json: time (UTC) and height z of the Moon over the plane of the Earth's
 * orbit, тыс. км, from the series of Meeus (chapter 47, 24 + 13 terms); the kinds of the eclipses from NASA's Five Millennium catalogs (their
 * times agree within 13 minutes). Between the points: place() of moon.ts.
 */
import table from './syzygies.json';
import { place, wrap } from './moon';

export interface Syzygy {
	ms: number;
	full: boolean;
	z: number;
	eclipse: string; // «полное лунное» …, empty when there is none
}
export const SYZYGIES: Syzygy[] = table.map((s) => ({ ms: Date.parse(`${s.date.replace(' ', 'T')}Z`), full: s.phase === 'full', z: s.z, eclipse: s.eclipse }));
export const DAY = 86400000;
export const START = Date.UTC(2026, 0, 1);
export const DAYS = 729; // 1 January 2026 … 31 December 2027

/** An eclipse happens when the height at the new or full moon is smaller than this, тыс. км (the largest height with one is 10,1, the smallest without 10,3). */
export const LIMIT = 10.2;
/** The season of eclipses: the line of the nodes points at the Sun within this angle; it separates the same cases. */
export const SEASON = 19;
/** The angle between the line of the nodes and the direction to the Sun, −90…90°. */
export const nodeAngle = (ms: number) => {
	const p = place(ms);
	return wrap(2 * (p.node - p.sun)) / 2;
};
/** The new or full moon of the given calendar day (UTC), if there is one. */
export const syzygyOf = (ms: number) => SYZYGIES.find((s) => Math.floor(s.ms / DAY) === Math.floor(ms / DAY));
/** The neighbor of the day `ms` in the direction dir. */
export const neighbor = (ms: number, dir: 1 | -1) => {
	const day = (v: number) => Math.floor(v / DAY);
	return dir > 0 ? SYZYGIES.find((s) => day(s.ms) > day(ms)) : SYZYGIES.findLast((s) => day(s.ms) < day(ms));
};
