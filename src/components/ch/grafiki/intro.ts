/** The two opening scenes in numbers: the temperature of a day, the way of a lift, and where they stand in the drawings. */

/** the sheet of paper of both scenes: its left edge and width */
export const SHEET = { x: 168, w: 180 };

/** °C at an hour of the day: 8 °C at 5, 20 °C at 15, half a cosine between the lowest and the highest. */
export const temperature = (hour: number): number => {
	const [low, high] = [5, 15];
	const h = (hour - low + 24) % 24; // hours after the lowest temperature
	const rise = high - low;
	return 14 - 6 * Math.cos(Math.PI * (h < rise ? h / rise : 1 + (h - rise) / (24 - rise)));
};
export const tempY = (t: number) => 204 - 6 * t;

/** the shaft (px), the cabin's height (px), the length of the scene (с) */
export const LIFT = { x: 74, w: 36, h: 27, time: 20 };
/** The way after t seconds of a trip of `d` metres from rest to rest: 1 м/с², at most 1,5 м/с. */
const trip = (t: number, d: number): number => {
	const [a, v] = [1, 1.5];
	const ramp = v / a;
	const total = d / v + ramp;
	if (t <= 0) return 0;
	if (t >= total) return d;
	if (t < ramp) return (a * t * t) / 2;
	if (t > total - ramp) return d - (a * (total - t) ** 2) / 2;
	return v * (t - ramp / 2);
};
/** The floor of the cabin above the ground, м: up from the first floor to the fourth from 1,5 с, down to the second from 13 с. */
export const liftHeight = (t: number): number => trip(t - 1.5, 9) - trip(t - 13, 6);
export const liftY = (metres: number) => 214 - 12 * metres;
