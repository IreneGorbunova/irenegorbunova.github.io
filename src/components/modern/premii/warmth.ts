/** The two columns of air of WarmthPicture: where the molecules of CO₂ stand, [x, y] in units of the picture; the second column has twice as many. */
export const [LEFT, RIGHT] = [12, 106];
export const [TOP, GROUND] = [32, 194];
const once = [
	[34, 62],
	[88, 82],
	[52, 104],
	[92, 134],
	[28, 146],
	[66, 164],
];
const more = [
	[70, 54],
	[24, 88],
	[90, 108],
	[58, 134],
	[24, 118],
	[94, 168],
];
export const MOLECULES = [once, [...once, ...more]];
