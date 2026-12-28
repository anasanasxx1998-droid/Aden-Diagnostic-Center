import * as math from './data/formulas';
import { $, en } from './site';
const root = $('[data-calc]');
if (root) {
  const form = $('form', root),
    id = root.dataset.calc,
    field = (k) => form.elements.namedItem(k),
    val = (k) => field(k)?.value,
    t = (a, b) => (en ? b : a),
    alert = $('[role=alert]', form),
    result = $('#estimate'),
    initial = result.innerHTML;
  const num=math.number;
  const imperial = () => val('unit') === 'us';
  function units() {
    if (!field('unit')) return;
    const h = imperial() ? t('بوصة', 'in') : t('سم', 'cm');
    $('[data-height]').textContent = h;
    $('[data-second]').textContent = id === 'fat' ? h : imperial() ? t('رطل', 'lb') : t('كغ', 'kg');
  }
  if (id === 'energy')
    try {
      const tmp = JSON.parse(sessionStorage.getItem('transfer'));
      sessionStorage.removeItem('transfer');
      if (tmp && Date.now() - tmp.time < 30000)
        for (const [k, v] of Object.entries(tmp.inputs)) if (field(k)) field(k).value = v;
    } catch {}
  units();
  const profileKey='adc-measures';
  const measures=['age','height','second','unit'].filter(k=>field(k)&&!(id==='fat'&&k==='second'));
  const status=$('#measure-notice');
  if(status){
   $('#save-measures').onclick=()=>{
    if(!measures.filter(k=>k!=='unit').every(k=>num(val(k))>0)){status.textContent=t('أكمل القياسات أولًا','Complete measurements first');return}
    try{sessionStorage.setItem(profileKey,JSON.stringify(Object.fromEntries(measures.map(k=>[k,val(k)]))));status.textContent=t('حُفظت القياسات لهذا التبويب','Saved in this tab')}catch{status.textContent=t('الحفظ غير متاح','Storage unavailable')}
   };
   $('#use-measures').onclick=()=>{
    try{
      const data=JSON.parse(sessionStorage.getItem(profileKey));
      if(!data)throw Error();
      if(data.unit!==val('unit')){field('unit').value=data.unit;field('unit').dispatchEvent(new Event('change'))}
      for(const k of measures)if(data[k])field(k).value=data[k];
      units();invalidate();status.textContent=t('راجع القيم قبل الحساب','Review imported values')
    }catch{status.textContent=t('لا توجد قياسات متاحة','No stored measurements')}
   };
   $('#forget-measures').onclick=()=>{form.reset();try{sessionStorage.removeItem(profileKey);sessionStorage.removeItem('transfer')}catch{}status.textContent=t('مُسحت القياسات','Measurements cleared')};
  }
  $('#example').onclick=()=>{
    const sample={eligible:'yes',sex:'m',age:30,unit:'metric',height:175,second:id==='fat'?85:70,start:new Date(Date.now()-7*86400000).toISOString().slice(0,10),lengthDays:28,factor:'1.375'};
    for(const [k,v] of Object.entries(sample))if(field(k))field(k).value=v;
    if(field('regular'))field('regular').checked=true;
    units();form.requestSubmit();
  };
  function invalidate() {
    alert.hidden = true;
    result.innerHTML = initial;
    $('#calculated').hidden = true;
  }
  form.oninput = invalidate;
  form.onreset = () => {
    invalidate();
    setTimeout(units);
  };
  if (field('unit'))
    field('unit').onchange = () => {
      for (const k of ['height', 'second']) {
        if (!val(k).trim()) continue;
        const factor = k === 'second' && id !== 'fat' ? 0.45359237 : 2.54;
        const n = num(val(k)) * (imperial() ? 1 / factor : factor);
        if (Number.isFinite(n)) field(k).value = String(+n.toFixed(3));
      }
      units();
    };
  $('#revise').onclick = () => {
    form.scrollIntoView({ block: 'center' });
    form.elements[0].focus({ preventScroll: true });
  };
  const transfer = $('[data-energy]');
  if (transfer)
    transfer.onclick = () => {
      try {
        sessionStorage.setItem(
          'transfer',
          JSON.stringify({ inputs: Object.fromEntries(new FormData(form)), time: Date.now() }),
        );
        location.assign(transfer.dataset.energy);
      } catch {
        alert.hidden = false;
        alert.textContent = t(
          'تعذّر نقل القيم. افتح حاسبة السعرات من الدليل.',
          'Transfer unavailable. Open the calculator manually.',
        );
      }
    };
  function fail(k, msg) {
    field(k).closest('label').after(alert);
    alert.textContent = msg;
    alert.hidden = false;
    field(k).focus();
  }
  form.onsubmit = (ev) => {
    ev.preventDefault();
    invalidate();
    let value, meaning, meter, calendar;
    const sex = val('sex'),
      male = sex === 'm',
      day = 86400000,
      kg = imperial() ? 0.45359237 : 1,
      cm = imperial() ? 2.54 : 1;
    if (field('eligible') && val('eligible') !== 'yes')
      return fail(
        'eligible',
        t(
          'تحقق من الفئة. خارج الفئة المحددة استشر مختصًا للحصول على تقدير ملائم.',
          'Check eligibility. Ask a clinician if outside the indicated group.',
        ),
      );
    if (field('sex') && !sex)
      return fail('sex', t('اختر الفئة المستخدمة في المرجع.', 'Select the reference sex.'));
    if (field('start')) {
      const start = field('start').valueAsNumber,
        len = num(val('lengthDays')),
        today = Math.floor((Date.now() + 10800000) / day) * day;
      const age = (today - start) / day;
      if (!Number.isFinite(age) || age < 0 || age > (id === 'due' ? 300 : 35))
        return fail('start', t('تحقق من تاريخ بداية آخر دورة.', 'Check the date of the last period.'));
      if (!Number.isInteger(len) || len < 21 || len > 35)
        return fail(
          'lengthDays',
          t('هذه الأداة لدورة منتظمة بين 21 و35 يومًا.', 'Use for regular cycles of 21–35 days.'),
        );
      if (!field('regular').checked)
        return fail(
          'regular',
          t(
            'يصعب التقدير مع عدم الانتظام. تأكدي من المختص.',
            'Irregular cycles require professional dating.',
          ),
        );
      const fmt = (d) =>
        new Date(d).toLocaleDateString(en ? 'en-GB' : 'ar-YE', {
          calendar: 'gregory',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        });
      const due = id === 'due',
        first = math.cycle(start,len,due);
      value = fmt(first) + (due ? '' : ' – ' + fmt(first + 6 * day));
      meaning = due
        ? t(
            'العمر منذ آخر دورة ' + Math.floor(age / 7) + ' أسبوع و' + (age % 7) + ' يوم. الموعد تقريبي.',
            'From last period: ' +
              Math.floor(age / 7) +
              ' weeks, ' +
              (age % 7) +
              ' days. Estimated date only.',
          )
        : t(
            'نطاق تقريبي للإباضة وليس وسيلة لمنع الحمل.',
            'Estimated ovulation range. Do not use for contraception.',
          );
      calendar = Array.from({ length: 7 }, (_, i) => new Date(first + day * (due ? i - 3 : i)));
    } else if (id === 'water') {
      value = math.hydration(male) + t(' لتر يوميًا', ' L/day');
      meaning = t(
        'إجمالي الماء من الطعام وجميع المشروبات، بما فيها ماء الشرب. لا يلزم شرب كامل المقدار كماء صافٍ.',
        'Includes moisture in food and all drinks. This is not a target for plain water alone.',
      );
      meter = 0.8;
    } else {
      const h = num(val('height')) * cm,
        w = num(val('second')) * (id === 'fat' ? cm : kg),
        age = num(val('age') || '');
      if (field('age') && (!Number.isInteger(age) || age < 20 || age > 78))
        return fail('age', t('أدخل عمرًا من 20 إلى 78 سنة.', 'Enter age 20–78.'));
      if (!(h >= 100 && h <= 250))
        return fail('height', t('تحقق من الطول والوحدة (100–250 سم).', 'Check height (100–250 cm).'));
      if (!(w >= (id === 'fat' ? 40 : 25) && w <= (id === 'fat' ? 220 : 400)))
        return fail('second', t('تحقق من القياس ووحدته.', 'Check this measurement and its units.'));
      if (id === 'bmi') {
        const bmi = math.bmi(w,h);
        value = math.fmt(bmi) + t(' كغ/م²', ' kg/m²');
        meaning =
          [
            t('أقل من النطاق المعتاد', 'Underweight'),
            t('ضمن النطاق المعتاد', 'Healthy range'),
            t('زيادة وزن', 'Overweight'),
            t('نطاق السمنة', 'Obesity range'),
          ][bmi < 18.5 ? 0 : bmi < 25 ? 1 : bmi < 30 ? 2 : 3] +
          t(' حسب تصنيف البالغين. لا يكفي المؤشر لتقييم صحتك.', ' by adult BMI criteria. Screening only.');
        meter = bmi / 50;
      } else if (id === 'fat') {
        const fat = math.fat(h,w,male);
        if (!(fat > 0 && fat < 75))
          return fail('second', t('القيم خارج نطاق التقدير. راجع القياس.', 'Outside the estimation range.'));
        value = fat.toFixed(1) + '%';
        meter = fat / 100;
        meaning = t(
          'تقدير نسبة الدهون من الكتلة الكلية، وليس قياسًا مباشرًا.',
          'Estimated body fat as a fraction of total mass, not a direct measurement.',
        );
      } else {
        const rest = math.rest(w,h,age,male),
          factor = Number(val('factor') || 1);
        if (rest < 500) return fail('second', t('تحقق من توافق القياسات.', 'Check measurements.'));
        value = Math.round(rest * factor) + t(' سعرة حرارية/يوم', ' kcal/day');
        meaning =
          id === 'bmr'
            ? t(
                'تقدير طاقة الراحة فقط قبل إضافة نشاطك اليومي.',
                'Estimated energy at rest, excluding daily activity.',
              )
            : t(
                'تقدير للمحافظة على الوزن، يشمل طاقة الراحة البالغة ',
                'Estimated maintenance energy, including resting kcal of ',
              ) + Math.round(rest);
        meter = 1 / factor;
      }
    }
    result.replaceChildren();
    const heading = document.createElement('h2');
    heading.textContent = value;
    result.append(heading);
    if (calendar) {
      const week = document.createElement('div');
      week.style =
        'display:grid;grid-template-columns:repeat(7,1fr);text-align:center;margin-block:20px;direction:ltr';
      calendar.forEach((d, i) => {
        const el = document.createElement('b');
        el.textContent = d.getUTCDate();
        el.style =
          'padding-block:6px;background:' + (i === 3 || id === 'ovulation' ? '#086398;color:white' : 'white');
        week.append(el);
      });
      result.append(week);
    } else {
      const bar = document.createElement('progress');
      bar.value = Math.min(1, meter);
      bar.style = 'width:100%;accent-color:#0674ac';
      const label =
        id === 'water'
          ? t('نحو 80٪ من المشروبات في المتوسط', 'Around 80% from drinks on average')
          : id === 'bmi'
            ? t('مقياس من صفر إلى 50', 'Scale 0–50')
            : id === 'fat'
              ? t('من إجمالي الكتلة', 'Share of body mass')
              : t('حصة الراحة من التقدير', 'Resting share of estimate');
      bar.setAttribute('aria-label', label);
      result.append(bar, label);
    }
    $('#meaning').textContent = meaning;
    $('#calculated').hidden = false;
    $('.result', root).focus();
  };
}
