// Inputs are decimal values in the units shown on each field. No browser storage or networking here.
export function number(value) {
 const text=String(value??'').trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16)).replace(/[٫,،]/g,'.');
 return /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(text) ? Number(text) : NaN;
}
export const bmi=(kg,cm)=>kg/(cm/100)**2;
export const fat=(cm,waist,male)=>(male?64:76)-20*cm/waist;
export const rest=(kg,cm,age,male)=>10*kg+6.25*cm-5*age+(male?5:-161);
export const hydration=male=>male?3.7:2.7;
export const cycle=(start,length,due)=>start+86400000*(due?length+252:length-16);
export const fmt=n=>String(+n.toFixed(2));
export const day=86400000;
export function parse(field,raw){
 if(field.type==='time'){
   if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(raw))return NaN;
   return Number(raw.slice(0,2))*60+Number(raw.slice(3));
 }
 if(field.type==='date'){
   const v=Date.parse(raw+'T00:00:00Z');
   return v>=Date.UTC(1900,0,1)&&v<=Date.now()+10800000&&new Date(v).toISOString().slice(0,10)===raw?v:NaN;
 }
 const v=number(raw);
 return v>=field.min && v<=field.max && (!field.integer||Number.isInteger(v))?v:NaN;
}
export function solve(tool,values,en=false){
 const inputs=tool.fields.map((f,i)=>parse(f,values[i]));
 if(!inputs.every(Number.isFinite))return {invalid:inputs.findIndex(v=>!Number.isFinite(v))};
 const t=s=>s.split('|')[+en]||s.split('|')[0];
 const v=tool.compute(inputs,t);
 if(!v||!Number.isFinite(v[0]))return {invalid:-1};
 const [amount,caption,points=[],display]=v;
 return {amount,caption,points,display:display||fmt(amount)+' '+t(tool.unit)};
}
