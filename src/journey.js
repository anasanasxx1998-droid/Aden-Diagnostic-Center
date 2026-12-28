import {$,all,en} from './site';
const root=$('[data-journey]');
if(root){
 const buttons=all('[data-step]'),frames=all('[data-frame]'),play=$('[data-play]'),speed=$('[data-slow]'),prev=$('[data-prev]'),next=$('[data-next]');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let {step=0,playing=false,slow=false}=history.state?.journey||{},timer;
 function update(){
  clearTimeout(timer);
  const running=playing&&!document.hidden;
  root.classList.toggle('playing',running);
  root.classList.toggle('slow',slow);
  play.textContent=playing?(en?'Pause':'إيقاف'):(en?'Play':'تشغيل');
  speed.setAttribute('aria-pressed',String(slow));
  buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===step));frames[i].hidden=i!==step});
  all('.station').forEach((node,i)=>node.classList.toggle('active',i===step));
  prev.disabled=step===0;next.disabled=step===buttons.length-1;
  history.replaceState({journey:{step,playing,slow}},'');
  if(running)timer=setTimeout(()=>{if(step===buttons.length-1)playing=false;else step++;update()},slow?11500:6500);
 }
 function select(i){step=i;playing=false;update()}
 buttons.forEach((b,i)=>b.onclick=()=>select(i));
 prev.onclick=()=>select(step-1);next.onclick=()=>select(step+1);
 play.onclick=()=>{if(!playing&&step===buttons.length-1)step=0;playing=!playing;update()};
 speed.onclick=()=>{slow=!slow;update()};
 $('[data-again]').onclick=()=>{select(0);all('.scene svg *').forEach(n=>n.getAnimations().forEach(a=>a.currentTime=0))};
 document.addEventListener('visibilitychange',update);
 window.addEventListener('pagehide',()=>clearTimeout(timer));
 window.addEventListener('pageshow',update);
 reduced.onchange=()=>{if(reduced.matches){playing=false;update()}};
 update();
 const half=$('#half');
 if(half){
  const lines=[$('#fast-line'),$('#slow-line')],checks=[$('#fast'),$('#slow')];
  const draw=()=>{
   const k=Math.LN2/Number(half.value);
   $('#half-label').textContent=half.value;
   const series=[2,.25].map(rate=>Array.from({length:97},(_,i)=>rate/(rate-k)*(Math.exp(-k*i/4)-Math.exp(-rate*i/4))));
   lines.forEach((path,j)=>{
    path.style.display=checks[j].checked?'':'none';
    path.setAttribute('d',series[j].map((n,i)=>(i?'L':'M')+(40+i*5)+' '+(182-n*160)).join(' '));
   });
   const table=$('#values');table.replaceChildren();
   for(let i=0;i<=24;i++){
    const row=table.insertRow();row.insertCell().textContent=i;
    series.forEach((s,j)=>row.insertCell().textContent=checks[j].checked?s[i*4].toFixed(3):'—')
   }
  };
  checks.forEach((c,i)=>c.onchange=()=>{if(!c.checked)checks[1-i].checked=true;draw()});
  half.oninput=draw;draw();
 }
}
