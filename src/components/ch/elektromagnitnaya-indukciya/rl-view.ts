/** Axis helpers for the time graphs of the linear circuit models. */
/** Tick values 0, step, 2·step… up to `max`, with a round step giving at most `most` intervals. */
export function ticks(max: number, most = 6): number[] {
  const steps = [0.01, 0.02, 0.025, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10];
  const step = steps.find((s) => max / s <= most) ?? steps[steps.length - 1];
  const out: number[] = [];
  for (let v = 0; v <= max + 1e-9; v += step) out.push(Math.round(v / step) * step);
  return out;
}
