/** The motion of the opening scenes (px of the drawings, seconds of the clip). */
import { ease } from '../g7/kit';

const SLOW = 1.5;
const PX = 3; // per meter
const AIR = 30; // м/с, the aircraft relative to the air
const WIND = 10; // м/с, across the runway
const NOSE = (Math.asin(WIND / AIR) * 180) / Math.PI; // the wind part of the speed is balanced, the aircraft keeps to the line of the runway
const GROUND = (Math.sqrt(AIR * AIR - WIND * WIND) * PX) / SLOW;
const [FROM, DOWN] = [-30, 292]; // where it comes in and where the wheels touch
export const LANDING = { time: (DOWN - FROM) / GROUND };

/** The aircraft: its place, the turn of its nose (degrees clockwise, as in an <svg>) and its height, 1 at the edge of the picture, 0 on the ground. */
export const aircraft = (t: number) => {
	const x = Math.min(DOWN, FROM + GROUND * t);
	const left = LANDING.time - t;
	return { x, y: 120, deg: -NOSE * (1 - ease(1 - left / 0.7)), height: Math.max(0, left / LANDING.time) };
};
/** A gust: it goes down the picture with the wind, fades at both ends of its way and starts again. */
export const gust = (i: number, t: number) => {
	const span = 78;
	const way = (((WIND * PX) / SLOW) * t + i * 37) % span;
	return { x: 18 + ((i * 97) % 330), y: ((i * 53) % 190) + way - 10, fade: 0.75 * Math.sin((Math.PI * way) / span) };
};

export const ROPE = { length: 72, deg: 28, cos: Math.cos((28 * Math.PI) / 180), sin: Math.sin((28 * Math.PI) / 180) };
export const TUGS = { time: 6.5, from: 146, to: 254 };
