/**
 * What a solar flare sends to the Earth and when it arrives, for StormPicture. X-rays go with the light, 499 с; the first fast particles come after tens of
 * minutes, here 60 мин; a cloud of plasma of 1200 км/с needs 1,5·10⁸ км / 1200 км/с = 35 ч, the usual range is one to three days (600–1700 км/с).
 * The clock of the picture runs faster and faster: between two marks of the time line it grows by the same factor (after a linear start).
 */
export const LIGHT = 499 / 3600; // ч
export const FAST = 1;
export const CLOUD = 1.5e8 / 1200 / 3600;
/** The marks of the time line: the place 0 … 1 and the hour. */
export const MARKS = [{ u: 0, h: 0 }, { u: 0.22, h: LIGHT }, { u: 0.5, h: FAST }, { u: 0.78, h: 24 }, { u: 1, h: 72 }];
/** The hour at the place u of the time line. */
export const hour = (u: number) => {
	const i = Math.min(MARKS.length - 1, Math.max(1, MARKS.findIndex((m) => m.u >= u)));
	const [p, q] = [MARKS[i - 1], MARKS[i]];
	const f = Math.min(1, (u - p.u) / (q.u - p.u));
	return p.h ? p.h * (q.h / p.h) ** f : q.h * f;
};
/** How far something that arrives at the hour T has come at the hour h: 0 the Sun, 1 the Earth. */
export const way = (h: number, T: number) => Math.min(1, h / T);
