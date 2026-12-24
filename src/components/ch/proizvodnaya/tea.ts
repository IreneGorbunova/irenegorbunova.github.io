/** Cooling tea, used by the opening scene and by SecantPicture: 90 °C at the start, 20 °C in the room, the difference falls e times in 30 minutes. */
export const ROOM = 20;
const START = 90;
const TAU = 30;
/** °C after t minutes */
export const tea = (t: number) => ROOM + (START - ROOM) * Math.exp(-t / TAU);
/** °C per minute at the moment t */
export const teaRate = (t: number) => (ROOM - tea(t)) / TAU;
