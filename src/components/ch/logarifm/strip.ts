/** Where a power of ten stands on a horizontal logarithmic scale (LogStrip.astro), by its lg. */
export interface Strip {
	x: number;
	width: number;
	from: number;
	to: number;
}
export const stripX =
	({ x, width, from, to }: Strip) =>
	(lg: number) =>
		x + (width * (lg - from)) / (to - from);
/** An arrow in an arc over the line y, from one place to another. */
export const hop = (a: number, b: number, y: number, h = 22): string => `M${(a + 2).toFixed(1)} ${y}Q${((a + b) / 2).toFixed(1)} ${y - 2 * h} ${(b - 2).toFixed(1)} ${y}m-1.5 -8l1.5 8 -7 -4`;
