import {$,en} from './site';
const root=$('[data-plan]');
if(root){
 const t=(ar,english)=>en?english:ar, label=new Map(JSON.parse($('script',root).textContent)), key='visit-list';
 const msg=$('[data-status]',root),pick=$('[data-pick]',root),single=$('[data-toggle]',root);
 let choices=[];
 const isPack=id=>id.startsWith('pack-');
 const el=(tag,text)=>{const item=document.createElement(tag);item.textContent=text;return item};
 function load(){
  try{choices=JSON.parse(sessionStorage.getItem(key)||'[]').filter(v=>label.has(v))}catch{}
  render();
 }
 function update(id,remove=false){
  if(id&&!remove&&choices.includes(id)){msg.textContent=t('العنصر موجود بالفعل','Already selected');return}
  if(!remove&&id&&isPack(id)&&choices.filter(isPack).length>=3){
    msg.textContent=t('اختر ثلاث باقات كحد أقصى. احذف إحداها لإضافة بديل.','Remove one of the three packages to add another.');return
  }
  choices=!id?[]:remove?choices.filter(x=>x!==id):[...choices,id];
  msg.textContent=!id?t('مُسحت القائمة','List cleared'):remove?t('أُزيل من القائمة','Removed'):t('أُضيف إلى القائمة','Added');
  try{sessionStorage.setItem(key,JSON.stringify(choices))}catch{msg.textContent=t('تعذّر الحفظ في التبويب. اطبع القائمة قبل المغادرة.','Storage unavailable. Print before leaving.')}
  render();
 }
 function render(){
  if(single){
   const active=choices.includes(single.dataset.toggle);
   single.setAttribute('aria-pressed',String(active));
   single.textContent=active?t('✓ أزل من القائمة','✓ Remove'):isPack(single.dataset.toggle)?t('أضف للمقارنة','Compare package'):t('أضف إلى الحقيبة','Add to test list');
   single.onclick=()=>update(single.dataset.toggle,active);return
  }
  const chosen=$('[data-chosen]',root), area=$('[data-compare]',root), packs=choices.filter(isPack);
  $('[data-total]',root).textContent='('+(root.dataset.mode==='packages'?packs:choices).length+')';
  if(root.dataset.mode==='booking')root.hidden=!choices.length;
  chosen.replaceChildren();area.replaceChildren();
  for(const id of choices){
   const btn=el('button',label.get(id)+' ×');btn.className='chip';btn.setAttribute('aria-label',t('إزالة ','Remove ')+label.get(id));
   btn.onclick=()=>{update(id,true);(chosen.firstElementChild||pick||$('summary',root)).focus()};chosen.append(btn)
  }
  $('[data-prep]',root).hidden=!choices.length;
  if(packs.length<2)return;
  const table=el('table',''),head=table.createTHead().insertRow(),body=table.createTBody();
  for(const name of [t('الباقة','Package'),...packs.map(k=>label.get(k))])head.append(el('th',name));
  const check=el('input',''),toggle=el('label',t('عرض الاختلافات فقط ','Show only differences '));
  check.type='checkbox';toggle.prepend(check);
  const note=el('p',t('لم ينشر المركز تفاصيل تسمح بتحديد الفحوصات المشتركة أو احتساب الإجمالي. اتصل للمقارنة.','Contents are unconfirmed. Overlapping tests and total price cannot be determined. Call to compare.'));
  area.append(toggle,table,note);
  const fields=[t('الفحوصات','Tests'),t('السعر','Price'),t('التحضير','Preparation'),t('مدة النتائج','Turnaround'),t('إضافات','Extras')];
  for(const name of fields){
   const row=body.insertRow();row.append(el('th',name));
   for(let j=0;j<packs.length;j++)row.insertCell().textContent=t('غير موضّح','Unspecified');
  }
  check.onchange=()=>{for(const row of body.rows)row.hidden=check.checked&&new Set([...row.cells].slice(1).map(c=>c.textContent)).size<2};
 }
 if(pick)$('[data-add]',root).onclick=()=>update(pick.value);
 if(!single)$('[data-clear]',root).onclick=()=>update();
 load();window.addEventListener('pageshow',load);
}
