/** Sliding rod, negligible circuit inductance and friction, SI units. */
export const RAIL_MASS=0.01;
export const RAIL_RESISTANCE=1;
export const PUSH_SPEED=1.5;
export const damping=(B:number,length:number)=>B**2*length**2/RAIL_RESISTANCE;
export function railValues(B:number,length:number,v:number,into:boolean){
  const emf=(into?1:-1)*B*length*v, current=emf/RAIL_RESISTANCE;
  return {emf,current,force:-damping(B,length)*v,energy:RAIL_MASS*v*v/2};
}
export function freeTravel(B:number,length:number,v:number,t:number){
  const k=damping(B,length),next=v*Math.exp(-k*t/RAIL_MASS);
  return {v:next,dx:RAIL_MASS*(v-next)/k,heat:RAIL_MASS*(v*v-next*next)/2};
}
export function asymptoticDistance(B:number,length:number,v:number){
  return RAIL_MASS*v/damping(B,length);
}
export function atBoundary(B:number,length:number,v:number,dx:number){
  const next=v-damping(B,length)*dx/RAIL_MASS;
  return {v:next,dx,heat:RAIL_MASS*(v*v-next*next)/2};
}
