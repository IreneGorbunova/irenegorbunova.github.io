/** A time graph for the linear circuit models. Curves use the same numerical functions as the readouts. */
import { fmtTrim } from '../g7/kit';
export type Curve = { values: number[]; color: string; dashed?: boolean };
export function plot(svg: SVGSVGElement, curves: Curve[], duration: number, cursor: number, min: number, max: number, title: string) {
  const left=49,right=282,top=30,bottom=145;
  const x=(t:number)=>left+(right-left)*t/duration;
  const y=(v:number)=>bottom-(bottom-top)*(v-min)/(max-min);
  const fmt=(v:number)=>fmtTrim(v,2);
  const ticks=Array.from(new Set([min,0,max])).filter(v=>v>=min&&v<=max);
  svg.innerHTML = '<text x="65" y="18">'+title+'</text>'
    + '<path d="M'+left+' '+top+' V'+bottom+' H'+right+'" class="emi-axis"/>'
    + ticks.map(v=>'<text x="'+(left-6)+'" y="'+(y(v)+4)+'" text-anchor="end">'+fmt(v)+'</text><path d="M'+left+' '+y(v)+' H'+right+'" class="emi-grid"/>').join('')
    + [0,duration/2,duration].map(v=>'<text x="'+x(v)+'" y="162" text-anchor="'+(v===duration?'end':v===0?'start':'middle')+'">'+fmt(v)+'</text>').join('')
    + '<text x="282" y="181" text-anchor="end">t, с</text>'
    + curves.map(c=>'<path fill="none" stroke="'+c.color+'" stroke-width="2.4" '+(c.dashed?'stroke-dasharray="6 4"':'')+' d="'+c.values.map((v,k)=>(k?'L':'M')+x(duration*k/(c.values.length-1)).toFixed(2)+' '+y(v).toFixed(2)).join(' ')+'"/>').join('')
    + '<path class="emi-cursor" d="M'+x(cursor)+' '+top+' V'+bottom+'"/>';
}
