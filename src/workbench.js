import {$,en,all} from './site';
import {extra} from './data/extra';
import {solve,parse,fmt} from './data/formulas';
const root=$('[data-workbench]');
if(root){
 const tool=extra.find(c=>c.id===root.dataset.workbench),form=$('form',root),inputs=all('input',form);
 const t=s=>s.split('|')[+en]||s.split('|')[0], el=(tag,text='')=>{const node=document.createElement(tag);node.textContent=text;return node};
 const output=$('#output'),baseline=$('#baseline'),alert=$('[role=alert]',form),actions=$('[data-actions]',root),initial=output.innerHTML;
 let pin,current;
 function clear(){actions.hidden=alert.hidden=true;output.innerHTML=initial;current=null;baseline.textContent=pin?.display||''}
 function render(submit=false){
  clear();
  const values=inputs.map(x=>x.value);
  const result=solve(tool,values,en);
  if('invalid' in result){
   if(!submit)return;
   const i=result.invalid,f=tool.fields[i];
   alert.hidden=false;
   alert.textContent=i===-1?t('تحقق من توافق القيم والمدد.|Check that the values and durations are consistent.'):t(f.label)+' · '+(f.type==='text'?t('أدخل رقمًا بين |Enter a number between ')+f.min+' – '+f.max+(f.integer?t(' دون كسور|, whole numbers only'):''):t('تحقق من القيمة|Check the value'));
   inputs[Math.max(i,0)].focus();return
  }
  current=result;actions.hidden=false;
  output.replaceChildren(el('h2',result.display),el('p',result.caption));
  const [a,b]=result.points,fig=el('figure');
  if(tool.id==='sleep'){
    const clock=el('div');clock.className='moon';clock.style.cssText='--start:'+parse(tool.fields[0],values[0])/4+'deg;--a:'+a/4+'deg;--b:'+(a+b)/4+'deg';
    clock.append(el('span',t('٢٤ ساعة|24 hours')));fig.append(clock,el('figcaption',t('بالأزرق النوم، بالأحمر مجموع اليقظة|Blue for sleep, red for total time awake')));
  }else if(tool.id==='sugar'){
   for(let i=0;i<Math.min(24,Math.floor(a));i++){const cube=el('span');cube.className='cube';fig.append(cube)}
   fig.append(el('figcaption',t('الرسم يعرض حتى ٢٤ مكعبًا كاملًا|Shows up to 24 whole cubes')));
  }else if(tool.id==='beats'){
    const heart=el('span'),pause=el('button');
    heart.className='heart';heart.textContent='♥';heart.style.setProperty('--beat',60/a+'s');pause.className='chip';
    let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function animate(){heart.style.animationPlayState=stopped?'paused':'running';pause.textContent=stopped?t('تشغيل|Play'):t('إيقاف|Pause')}
    pause.onclick=()=>{stopped=!stopped;animate()};animate();fig.append(heart,pause);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)pause.hidden=true;
  }else if(result.points.length>2){
    const bars=el('div');bars.className='bars';bars.setAttribute('aria-hidden','true');
    const table=el('details');table.append(el('summary',t('القيم بالترتيب|Values in order')));
    const max=Math.max(...result.points,1);
    result.points.forEach((n,i)=>{const bar=el('i');bar.style.height=n/max*100+'%';bars.append(bar);table.append(el('div',i+' · '+fmt(n)))});
    output.append(bars,table)
  }
  if(fig.children.length)output.append(fig);
  if(pin)baseline.textContent=t('السابقة |Previous ')+pin.display+' · '+t('الفرق |Change ')+fmt(current.amount-pin.amount)+' '+t(tool.unit);
  if(submit)$('.result',root).focus()
 }
 $('#pin').onclick=()=>{pin=current;baseline.textContent=t('عدّل القيم للمقارنة مع |Edit inputs to compare with ')+current.display;inputs[0].focus()};
 form.oninput=()=>render();form.onsubmit=e=>{e.preventDefault();render(true)};
 $('[data-example]',root).onclick=()=>{inputs.forEach((x,i)=>x.value=tool.fields[i].sample);render(true)};
 form.onreset=()=>{pin=null;clear()};
}
