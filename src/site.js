export const $ = (s, el = document) => el.querySelector(s),
  all = (s, el = document) => [...el.querySelectorAll(s)];
export const en = document.documentElement.lang === 'en';
export const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\u064b-\u065fـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[-.،]/g, ' ')
    .trim();
export const match = (q, x) =>
  norm(q)
    .split(/\s+/)
    .every((w) => norm(x).includes(w));
const search = $('#search'),
  box = $('input', search);
function find() {
  let n = 0;
  all('section', search).forEach((g) => {
    all('a', g).forEach((a) => {
      a.hidden = !match(box.value, a.dataset.query);
      if (!a.hidden) n++;
    });
    g.hidden = !$('a:not([hidden])', g);
  });
  $('p', search).textContent = n
    ? (en ? 'Results ' : 'عدد النتائج ') + n
    : en
      ? 'No match. Try another spelling.'
      : 'ما وجدنا نتيجة بهذا الاسم';
}
box.oninput = find;
box.onkeydown = (e) => {
  if (e.key === 'Enter') $('section a:not([hidden])', search)?.click();
};
all('[data-search]').forEach(
  (b) =>
    (b.onclick = () => {
      box.value = b.closest('.instant') ? document.getElementById('live').value : '';
      find();
      search.showModal();
      box.focus();
    }),
);
all('[data-menu]').forEach((b) => (b.onclick = () => $('#menu').showModal()));
all('dialog').forEach((d) =>
  d.addEventListener('click', (e) => {
    if (e.target.closest('[data-close],a') || (e.target === d && e.clientY < d.getBoundingClientRect().top))
      d.close();
  }),
);
window.addEventListener('scroll', () => $('.top').classList.toggle('small', scrollY > 90), { passive: true });
$('.lang')?.addEventListener('click', (e) => {
  const a = e.currentTarget;
  if (!a.hash) a.hash = location.hash;
  a.search = location.search;
});
all('[data-copy]').forEach(
  (b) =>
    (b.onclick = async () => {
      const value = b.dataset.copy.startsWith('/')
        ? new URL(b.dataset.copy, location.origin).href
        : b.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        b.textContent = en ? '✓ Copied' : '✓ تم النسخ';
      } catch {
        prompt(en ? 'Copy this text' : 'انسخ النص التالي', value);
      }
    }),
);
all('[data-print]').forEach((b) => (b.onclick = () => print()));
all('[data-today]').forEach((b) => {
  const i = (new Date(Date.now() + 10800000).getUTCDay() + 1) % 7;
  if (b.dataset.today == i) b.classList.add('today');
});
all('[data-gallery]').forEach((g) => {
  const slides = all('figure', g);
  all('button', g).forEach(
    (b, i) =>
      (b.onclick = () => {
        slides.forEach((s, j) => (s.hidden = i !== j));
        all('button', g).forEach((a) => a.setAttribute('aria-pressed', String(a === b)));
      }),
  );
});
all('[data-filter]').forEach((root) => {
  const q = $('[type=search]', root),
    filters = all('select', root),
    items = all('[data-item]', root),
    empty = $('.empty', root);
  const init = history.state?.filters || {};
  if (q) q.value = init.q || '';
  filters.forEach((f) => {
    const v = init[f.name] ?? new URLSearchParams(location.search).get(f.name);
    if ([...f.options].some((o) => o.value === v)) f.value = v;
  });
  function update() {
    const state = { q: q?.value || '' };
    filters.forEach((f) => (state[f.name] = f.value));
    let count = 0;
    for (const item of items) {
      item.hidden =
        !match(state.q, item.dataset.item) ||
        filters.some(
          (f) => f.value && !['day', 'period'].includes(f.name) && item.dataset[f.name] !== f.value,
        );
      if (item.dataset.slots)
        item.hidden ||= !item.dataset.slots
          .split(' ')
          .some(
            (slot) => (!state.day || slot[0] === state.day) && (!state.period || slot[1] === state.period),
          );
      all('[data-slot]', item).forEach(
        (el) =>
          (el.hidden = !!(
            (state.day && el.dataset.slot[0] !== state.day) ||
            (state.period && el.dataset.slot[1] !== state.period)
          )),
      );
      if (!item.hidden) count++;
    }
    if (empty) empty.hidden = count !== 0;
    const teaser = $('.map-tease', root);
    if (teaser && !state.q) teaser.hash = '';
    all('[data-count]', root).forEach((b) => (b.textContent = count));
  }
  root.oninput = update;
  root.addEventListener('click', (e) => {
    if (e.target.closest('a'))
      history.replaceState(
        { filters: Object.fromEntries([['q', q?.value || ''], ...filters.map((f) => [f.name, f.value])]) },
        '',
      );
  });
  all('[data-reset]', root).forEach(
    (b) =>
      (b.onclick = () => {
        if (q) q.value = '';
        filters.forEach((f) => (f.value = ''));
        update();
        q?.focus();
      }),
  );
  const toggle = $('[data-list]', root);
  if (toggle)
    toggle.onclick = () => toggle.setAttribute('aria-pressed', String(root.classList.toggle('list')));
  const sheet = $('.sheet', root);
  if (sheet) {
    const close = () => {
      sheet.classList.remove('open');
      document.body.classList.remove('locked');
      $('[data-show]', root).focus();
    };
    $('[data-show]', root).onclick = () => {
      sheet.classList.add('open');
      document.body.classList.add('locked');
      filters[0].focus();
    };
    $('[data-apply]', root).onclick = close;
    sheet.onkeydown = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const list = all('button,select', sheet),
          a = list[0],
          b = list.at(-1);
        if (e.target === a && e.shiftKey) {
          e.preventDefault();
          b.focus();
        } else if (e.target === b && !e.shiftKey) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    sheet.querySelector('[data-cancel]').onclick = close;
    matchMedia('(max-width:720px)').addEventListener('change', () => {
      if (sheet.classList.contains('open')) close();
    });
  }
  update();
  window.addEventListener('pageshow', update);
});

const trigger=$('.depart'), panel=$('#departments');
function reveal(open) {
  panel.hidden=!open;
  trigger.setAttribute('aria-expanded',String(open));
}
trigger.onclick=()=>reveal(panel.hidden);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && !panel.hidden){reveal(false);trigger.focus()}
});
for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
 if(!e.target.closest('.depart,#departments')) reveal(false);
});
trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();reveal(true);$('a',panel).focus()}});
$('#erase-search').onclick=()=>{box.value='';find();box.focus()};
const live=$('#live'),hits=$('#hits');
if(live){
 const render=()=>{
  const q=live.value.trim();
  hits.hidden=!q;
  if(!q)return;
  const list=all('[data-query]',search).filter(a=>match(q,a.dataset.query))
   .sort((a,b)=>Number(match(q,b.textContent))-Number(match(q,a.textContent)));
  hits.replaceChildren();
  for(const item of list.slice(0,5)){
    const link=document.createElement('a'),group=document.createElement('small');
    link.href=item.href;link.textContent=item.textContent.trim();
    group.textContent=$('h3',item.closest('section')).textContent;
    link.append(group);hits.append(link);
  }
  if(!list.length)hits.textContent=en?'No match. Try another name or call us.':'لم نجد نتيجة. جرّب تهجئة أخرى أو اتصل بنا.';
 };
 live.onfocus=live.oninput=render;
 $('.instant').onkeydown=e=>{
   if(e.key==='Escape'){live.focus();hits.hidden=true}
   const a=all('a',hits);
   if(hits.hidden||!a.length)return;
   if(e.key==='Enter'&&e.target===live)a[0].click();
   if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault(); const next=a.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
    (a[next]||live).focus()
   }
 };
 for(const type of ['focusin','pointerdown'])document.addEventListener(type,e=>{if(!e.target.closest('.instant'))hits.hidden=true});
}
function openAnswer(){if(/^#q\d+$/.test(location.hash))document.getElementById(location.hash.slice(1))?.setAttribute('open','')}
openAnswer();window.addEventListener('hashchange',openAnswer);
