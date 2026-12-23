/**
 * The places in the pictures of CircleVectorsTask.astro (340 × 290). Angles are bearings: degrees clockwise from «up», as in itask/Turn.astro.
 */
import { bearing } from '../g9/taskVector';

const on = (c: { x: number; y: number; r: number }, deg: number) => ({ x: c.x + c.r * bearing(deg).x, y: c.y + c.r * bearing(deg).y });
/** the car stands 5 cells to the right of the center and 3 up, so its velocity goes 3 cells to the left and 5 up (Cells.astro) */
export const CAROUSEL = { x: 162, y: 150, r: 92, at: (Math.atan2(5, 3) * 180) / Math.PI };
export const WHEEL = { x: 170, y: 118, r: 82 };
/** the wide turn goes to the left round (118, 152), the tight one to the right round (246, 152) */
export const ROAD = { wide: { x: 118, y: 152, r: 90 }, tight: { x: 246, y: 152, r: 38 }, a: { x: 52, y: 242 }, b: 135, c: 315 };
const launch = { x: 122, y: 166, r: 74, good: 120 };
const out = on(launch, launch.good);
/** the cup lies on the tangent at the bearing 120, 190 units from it (counterclockwise motion) */
export const LAUNCH = { ...launch, cup: { x: out.x + 190 * bearing(30).x, y: out.y + 190 * bearing(30).y } };
export const PLANET = { x: 146, y: 158, r: 106, at: [20, 110] };

/** The points of the pick questions, by their ids. */
export const points = {
	road: { a: ROAD.a, b: on(ROAD.wide, ROAD.b), c: on(ROAD.tight, ROAD.c) },
	launch: (() => {
		const { x, y } = LAUNCH.cup;
		const aim = (Math.atan2(x - LAUNCH.x, LAUNCH.y - y) * 180) / Math.PI; // where the arm points at the cup
		const other = 2 * aim - LAUNCH.good; // the second tangent to the circle through the cup
		return { a: on(LAUNCH, aim), b: out, c: on(LAUNCH, 205), d: on(LAUNCH, other) };
	})(),
	planet: (() => {
		const [p, q] = PLANET.at.map((d) => on(PLANET, d));
		return {
			o: { x: PLANET.x, y: PLANET.y },
			m: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, // the middle between the two places
			w: on({ ...PLANET, r: 52 }, PLANET.at[0]), // on the perpendicular to the first velocity only
			t: { x: p.x + q.x - PLANET.x, y: p.y + q.y - PLANET.y }, // where the lines of the two velocities meet (the places are 90° apart)
		};
	})(),
};
