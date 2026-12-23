/** A polygon in the coordinates of a camera (right, up, forward) cut at the distance `near` in front of it. */
export type V3 = [number, number, number];
export const clipNear = (ps: V3[], near: number): V3[] => {
	const out: V3[] = [];
	ps.forEach((p, i) => {
		const q = ps[(i + 1) % ps.length];
		if (p[2] >= near) out.push(p);
		if (p[2] >= near !== q[2] >= near) {
			const k = (near - p[2]) / (q[2] - p[2]);
			out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, near]);
		}
	});
	return out;
};
