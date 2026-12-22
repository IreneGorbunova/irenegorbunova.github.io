/** The two views of OrbitLab mode="periods": the bodies, the width of the map, the range of the speed of time, the axes of the graph. */
export interface View {
	name: string;
	ids: string[];
	/** half of the map, а.е., and what stands in its middle */
	half: number;
	shift: [number, number];
	/** years per second at the ends of the slider */
	slow: number;
	fast: number;
	/** the graph: ranges and the numbers written on its axes */
	a: [number, number];
	T: [number, number];
	marksA: number[];
	marksT: number[];
	/** names that stand to the right of their points */
	right: string[];
}
export const VIEWS: View[] = [
	{ name: 'До Марса', ids: ['mercury', 'venus', 'earth', 'mars'], half: 1.7, shift: [0, 0], slow: 0.04, fast: 0.6, a: [0.3, 2], T: [0.2, 3], marksA: [0.3, 0.5, 1, 2], marksT: [0.2, 0.5, 1, 2, 3], right: ['mercury', 'venus'] },
	{ name: 'От Юпитера до Плутона', ids: ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'halley'], half: 43, shift: [5, 5], slow: 2, fast: 30, a: [4, 50], T: [7, 400], marksA: [5, 10, 20, 50], marksT: [10, 30, 100, 300], right: ['jupiter', 'halley', 'neptune'] },
];
