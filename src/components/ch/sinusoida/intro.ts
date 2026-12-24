/** The motion and the numbers of the opening scenes of «Радианы и синусоида» (px of the drawings). */
import type { Pt } from '../../math/plane';
import { RAD, TAU } from './wave';

/** The wheel: its hub, radius and cabins; the lit cabin starts at the right, the wheel turns counterclockwise. */
export const WHEEL = { hub: [96, 112] as Pt, r: 78, cabins: 12, turns: 2 };
/** Where the trace of the lit cabin begins and how far it moves away in one turn. */
export const TRACE = { x: 192, turn: 80 };
export const cabin = (turned: number, i = 0): Pt => {
	const a = (turned + i / WHEEL.cabins) * TAU;
	return [WHEEL.hub[0] + WHEEL.r * Math.cos(a), WHEEL.hub[1] - WHEEL.r * Math.sin(a)];
};
/** The heights the cabin had, the older the farther from the wheel. */
export const trace = (turned: number): Pt[] => {
	const n = Math.max(1, Math.ceil(turned * 60));
	return Array.from({ length: n + 1 }, (_, i) => (turned * i) / n).map((ago) => [TRACE.x + ago * TRACE.turn, cabin(turned - ago)[1]]);
};

const LATITUDE = 55.75 * RAD; // Moscow
/** Hours between the sunrise and the sunset, `day` = 0 on January 1; the upper edge of the Sun and the refraction of the air are taken into account (−0,833°). */
export const daylight = (day: number): number => {
	const tilt = -23.44 * RAD * Math.cos((TAU * (day + 10)) / 365.24);
	const c = (Math.sin(-0.833 * RAD) - Math.sin(LATITUDE) * Math.sin(tilt)) / (Math.cos(LATITUDE) * Math.cos(tilt));
	return (24 / Math.PI) * Math.acos(c);
};
/** How high the Sun stands at noon, degrees. */
export const noon = (day: number): number => 90 - LATITUDE / RAD - 23.44 * Math.cos((TAU * (day + 10)) / 365.24);

/** Between the days of a list [day, value]… the value changes evenly. */
const between = (list: Pt[], day: number): number => {
	const i = Math.max(1, list.findIndex(([d]) => d >= day));
	const [[a, u], [b, v]] = [list[i - 1], list[i]];
	return u + ((v - u) * (day - a)) / (b - a);
};
/** The tree and the ground through the year in Moscow: leaves from the end of April, yellow in September, bare by November, snow from December to the end of March. */
export const season = (day: number) => ({
	leaves: between([[0, 0], [112, 0], [140, 1], [270, 1], [300, 0], [365, 0]], day),
	yellow: between([[0, 0], [235, 0], [268, 1], [365, 1]], day),
	snow: between([[0, 1], [78, 1], [98, 0], [318, 0], [340, 1], [365, 1]], day),
});
