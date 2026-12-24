/** The start of a car in numbers, and the pinhole camera through which the driver's view is drawn. */

/** с of the scene: the lamps change, the car starts and speeds up with 2 м/с² for 8 с, to 16 м/с = 57,6 км/ч; 64 м */
export const RIDE = { yellow: 0.6, green: 1.2, start: 1.6, end: 9.6, a: 2 };
const going = (t: number) => Math.min(RIDE.end, Math.max(RIDE.start, t)) - RIDE.start;
export const speed = (t: number) => RIDE.a * going(t);
export const way = (t: number) => (RIDE.a * going(t) ** 2) / 2;

/** the eyes stand 1,2 м above the road; the horizon and the middle of the view in the drawing (px); f px for 1 м at a distance of 1 м */
export const CAMERA = { x: 180, horizon: 78, f: 200, eye: 1.2 };
/** Where a point stands in the drawing: `x` to the right of the eyes, `h` above the road, `z` ahead, all in metres. */
export const project = (x: number, h: number, z: number): [number, number] => [CAMERA.x + (CAMERA.f * x) / z, CAMERA.horizon + (CAMERA.f * (CAMERA.eye - h)) / z];

/** the speedometer: center and radius (px), 0…100 км/ч over 240° */
export const DIAL = { x: 104, y: 185, r: 50, max: 100 };
/** degrees clockwise from «up» */
export const needle = (kmh: number) => -120 + (240 * kmh) / DIAL.max;

/** the thermometer of the tea: px of the drawing for a temperature */
export const teaY = (celsius: number) => 222 - 2.1 * celsius;
