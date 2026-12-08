/** Automatic magnet travel: symmetric acceleration and deceleration with a constant-speed middle segment. */
import { flux, dflux, R_CIRCUIT } from './physics';
export const OUT_POSITION = -0.21;
export const ACCELERATION = 20;
export interface Travel { x0: number; x1: number; v: number; T: number }
export function travel(x0: number, x1: number, speed: number): Travel {
  const d = Math.abs(x1-x0), ta=speed/ACCELERATION;
  return {x0,x1,v:speed,T:d<speed*ta?2*Math.sqrt(d/ACCELERATION):d/speed+ta};
}
export function autoPos(a: Travel, t: number) {
  const d=Math.abs(a.x1-a.x0), dir=Math.sign(a.x1-a.x0), acc=ACCELERATION;
  let s: number, sp: number;
  const ta=a.v/acc;
  if(d<a.v*ta){
    const th=a.T/2;
    if(t<th){s=acc*t*t/2;sp=acc*t;}
    else{const u=a.T-t;s=d-acc*u*u/2;sp=acc*u;}
  }else if(t<ta){s=acc*t*t/2;sp=acc*t;}
  else if(t>a.T-ta){const u=a.T-t;s=d-acc*u*u/2;sp=acc*u;}
  else{s=a.v*ta/2+a.v*(t-ta);sp=a.v;}
  return {x:a.x0+dir*Math.min(s,d),v:dir*Math.max(sp,0)};
}
export function travelSummary(a: Travel, N: number, orientation: number) {
  const delta=orientation*(flux(a.x1)-flux(a.x0));
  const charge=-N*delta/R_CIRCUIT;
  let peak=0;
  // Dense deterministic sampling for the peak, independent of browser frame cadence.
  for(let k=0;k<=4096;k++){
    const p=autoPos(a,a.T*k/4096);
    peak=Math.max(peak,Math.abs(N*dflux(p.x)*p.v*orientation/R_CIRCUIT));
  }
  return {delta,charge,mean:-N*delta/a.T,peak};
}
