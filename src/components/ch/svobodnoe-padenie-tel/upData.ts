/** The graphs of UpGraphTask.astro (its header names the cases; graph 5 is the first question of case 3) and what stands beside them. */
import type { Setup } from './upScenes';
import type { GraphData } from './velocityGraph';

const time = (max: number, step: number, every = 1) => ({ max, step, every });
const speed = (max: number, step: number, min = -max, every = 1) => ({ min, max, step, every });

export const graphs: GraphData[] = [
	{ x: time(2.4, 0.4), y: speed(16, 4), lines: [[[0, 12], [2.4, -12]]] },
	{ x: time(3.2, 0.4, 2), y: speed(20, 4), lines: [[[0, 16], [3.2, -16]]] },
	{ x: time(10, 1), y: speed(10, 2), lines: [[[0, 8], [10, -8]]] },
	{ x: time(2.2, 0.1, 5), y: speed(6, 1), lines: [[[0, 0], [0.5, -5]], [[0.5, 4], [1.3, -4]], [[1.3, 3], [1.9, -3]], [[1.9, 2], [2.1, 0]]] },
	{ x: time(2, 0.5), y: speed(10, 5, -20), lines: [[[0, 5], [2, -15]]] },
	{ x: time(2, 0.4), y: speed(10, 2), lines: [[[0, 8], [1.6, -8]], [[0, 4], [1.2, -8]], [[0, 6], [2, 2.8]]] },
];
export const setups: Setup[] = [
	{ place: 'ball', low: 0, high: 7.2 },
	{ place: 'fountain', low: 0, high: 12.8 },
	{ place: 'moon', low: 0, high: 20, from: 1 },
	{ place: 'floor', low: -1.25, high: 0 },
	{ place: 'bridge', low: -10, high: 1.25 },
];
