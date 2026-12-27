import { $ } from '../site';
import { calendar } from './calendar';
const choices = new Map(JSON.parse($('.studio').dataset.choices));
const host = $('#flow');
let state = {},
  stream,
  version = 0;
const button = (key, label, primary = false) =>
  '<button type="button" class="' +
  (primary ? 'btn' : 'chip') +
  '" data-action="' +
  key +
  '">' +
  label +
  '</button>';
const options = (pairs, current) =>
  pairs
    .map(([k, v]) => '<option value="' + k + '" ' + (current === k ? 'selected' : '') + '>' + v + '</option>')
    .join('');
function disconnect() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
}
function render(step) {
  if (state.time !== 'none') state.date.setUTCHours(state.time === 'am' ? 7 : 14, 0, 0, 0);
  disconnect();
  const token = ++version;
  state.step = step;
  const remote = state.mode === 'consult';
  const selected = remote ? 'طبيب افتراضي · باطنة · العربية' : choices.get(state.choice) || 'استفسار عام';
  const time = state.time === 'none' ? 'غير متاح' : state.time === 'am' ? '10:00 صباحًا' : '5:00 مساءً';
  const total = 'وحدة اختبار واحدة · ليست سعرًا أو عملة فعلية';
  const pending = state.paid ? 'اكتملت محاكاة الدفع' : 'لم تحدث أي معاملة مالية';
  const overview =
    '<aside class="note stick"><h3>ملخص المحاكاة</h3><p>' +
    selected +
    '</p><p>' +
    state.date.toLocaleDateString('ar-YE') +
    ' · ' +
    time +
    ' بتوقيت عدن</p><p>وقت افتراضي للتجربة فقط</p>' +
    (remote ? '<p>فيديو أو صوت · 15 دقيقة تجريبية</p><p>' + total + '</p><p>' + pending + '</p>' : '') +
    '<a class="link" href="/visit">دليل الوصول العام</a></aside>';
  const btn = (k, l) => button(k, l, true);
  function panel(title, content, actions = '', full = false) {
    const body =
      '<section class="panel"><h2 tabindex="-1">' +
      title +
      '</h2>' +
      content +
      '<div class="row">' +
      actions +
      '</div><p role="status" id="flow-status"></p></section>';
    host.innerHTML = full ? body : '<div class="split">' + body + overview + '</div>';
  }
  function later(to, ms = 650) {
    setTimeout(() => {
      if (version === token) render(to);
    }, ms);
  }
  switch (step) {
    case 'feedback':
      panel(
        'ملاحظات الزائر',
        '<label>التصنيف<select><option>اقتراح</option><option>شكوى</option></select></label><label>مثال للملاحظة<select><option>أقترح توضيح اللوحات عند المدخل.</option><option>أرجو تبسيط تعليمات الزيارة.</option></select></label><p>لن تنتقل الملاحظة إلى الإدارة. استخدم الاتصال لتقديم ملاحظة فعلية.</p>',
        btn('feedbackDone', 'محاكاة إرسال الملاحظة'),
        true,
      );
      break;
    case 'feedbackDone':
      panel(
        'انتهت التجربة',
        '<p>لم تُرسل بيانات. في المسار المقترح تحال الملاحظة إلى الإدارة للمتابعة بعد ربط القناة.</p>',
        '<a class="btn" href="/contact">قنوات التواصل</a>',
        true,
      );
      break;
    case 'select':
      panel(
        remote ? 'استشارة تجريبية عن بُعد' : 'طلب زيارة تجريبي',
        (remote
          ? '<p class="warn">للأمور غير الطارئة فقط. في الطوارئ اطلب المساعدة الفورية. قد تحتاج إلى فحص حضوري.</p><label>اختر الطبيب<select><option>طبيب افتراضي · باطنة</option></select></label>'
          : '<label>الطبيب أو الخدمة<select id="choice">' +
            options([['', 'استفسار عام'], ...choices], state.choice) +
            '</select></label>') +
          '<label>فترة افتراضية<select id="slot">' +
          options(
            [
              ['am', '10:00 صباحًا'],
              ['pm', '5:00 مساءً'],
              ['none', 'تجربة عدم توفر موعد'],
            ],
            state.time,
          ) +
          '</select></label><p>البيانات للتجربة فقط ولا تعبّر عن التوفر الفعلي.</p>',
        btn('identity', 'متابعة') + '<a class="link" href="/booking">زيارة حضورية بالهاتف</a>',
      );
      if ($('#choice'))
        $('#choice').onchange = (e) => {
          state.choice = e.target.value;
          render('select');
        };
      $('#slot').onchange = (e) => {
        state.time = e.target.value;
        render(state.time === 'none' ? 'empty' : 'select');
      };
      break;
    case 'empty':
      panel(
        'لا يوجد موعد متاح',
        '<p>احتفظنا باختيارك. اختر فترة أخرى أو تواصل مع المركز.</p>',
        btn('select', 'اختيار فترة أخرى') + '<a href="/contact" class="link">اتصل بالمركز</a>',
      );
      break;
    case 'identity':
      panel(
        'مراجعة بيانات التواصل',
        '<label>هوية اختبار<select><option>زائر تجريبي · رقم غير قابل للاتصال</option></select></label><p>لن نطلب رقم هاتفك أو رمزًا حقيقيًا. في الخدمة الفعلية يلزم تحقق خاص قبل عرض أي مرفق.</p>',
        btn('verify', 'محاكاة التحقق') + button('select', 'تعديل الموعد'),
      );
      break;
    case 'files':
      panel(
        'المرفقات الاختيارية',
        '<p>التجربة تستخدم تقريرًا وهميًا فقط. الصيغ المقترحة بعد الربط PDF و JPG حتى 5 ميغابايت، متاحة للطبيب المخوّل فقط.</p>' +
          (state.file ? '<p>✓ تقرير افتراضي.pdf</p>' : '<p>لم يُضف تقرير</p>'),
        (state.file
          ? button('remove', 'حذف')
          : button('upload', 'إضافة نموذج') + button('uploadFail', 'اختبار فشل الرفع')) +
          btn('review', 'مراجعة الطلب'),
      );
      break;
    case 'upload':
      panel('محاكاة رفع التقرير', '<progress aria-label="تقدم الرفع"></progress>');
      state.file = true;
      later('files');
      break;
    case 'uploadFail':
      panel(
        'تعذّر إرفاق النموذج',
        '<p>اختيارك للموعد محفوظ في هذه الخطوة.</p>',
        btn('upload', 'إعادة المحاولة') + button('files', 'رجوع'),
      );
      break;
    case 'review':
      panel(
        'مراجعة الاختيارات',
        '<p>' +
          selected +
          ' · ' +
          time +
          '</p><p>يمكن إلغاء الطلب التجريبي داخل هذه الصفحة دون رسوم. لا تخزّن المحاكاة بياناتك.</p><label><input id="agree" type="checkbox"/> أوافق على محاكاة ' +
          (remote ? 'الاستشارة عن بُعد وحدودها' : 'الطلب غير المؤكد') +
          ' وعلى شروط التجربة.</label>',
        btn('send', remote ? 'متابعة إلى محاكاة الدفع' : 'محاكاة إرسال الطلب') +
          button('select', 'تعديل الاختيارات') +
          (remote ? button('files', 'المرفقات') : ''),
      );
      break;
    case 'sending':
      panel('جارٍ إرسال الطلب التجريبي', '<progress aria-label="الانتظار"></progress>');
      later('pending');
      break;
    case 'pending':
      panel(
        'استُلم الطلب التجريبي ولم يتأكد الموعد',
        '<p>الخطوة التالية هي مراجعة المركز للطلب والتواصل معك في الخدمة الفعلية. لن تصلك مكالمة من هذه المحاكاة.</p>',
        btn('confirmed', 'محاكاة تأكيد المركز') + button('select', 'تعديل') + button('cancel', 'إلغاء'),
      );
      break;
    case 'confirmed':
      panel(
        'موعد مؤكد داخل المحاكاة فقط',
        '<p>لا يوجد موعد فعلي في نظام المركز. رابط الزيارة لا يتضمن تفاصيل الطلب.</p>',
        btn('calendar', 'تقويم تجريبي') +
          button('select', 'تعديل') +
          button('cancel', 'إلغاء') +
          '<a href="/visit" class="link">الاتجاهات ومشاركة الدليل</a>',
      );
      break;
    case 'cancel':
      panel('أُلغي الطلب الافتراضي', '<p>لم تُخصم أي مبالغ.</p>', btn('select', 'العودة للاختيار'));
      break;
    case 'payment':
      panel(
        'محاكاة الدفع',
        '<p>الإجمالي ' + total + '. لا تدخل أي بيانات مصرفية.</p>',
        btn('pay', 'محاكاة النجاح') + button('fail', 'اختبار فشل الدفع') + button('cancel', 'إلغاء'),
      );
      break;
    case 'fail':
      panel(
        'تعذّر الدفع التجريبي',
        '<p>لم يتم أي خصم. بقي الموعد محددًا.</p>',
        btn('payment', 'إعادة المحاولة'),
      );
      break;
    case 'pay':
      panel('بانتظار رد مزوّد الاختبار', '<progress aria-label="الانتظار"></progress>');
      later('receipt', 900);
      break;
    case 'receipt':
      state.paid = true;
      panel(
        'اكتملت محاكاة الدفع',
        '<p>إيصال اختبار فقط · لا يصلح لإثبات الدفع أو الحجز.</p>',
        btn('wait', 'غرفة الانتظار'),
      );
      break;
    case 'wait':
      panel(
        'غرفة الانتظار',
        '<p>بانتظار الطبيب الافتراضي. إذا تأخر الطبيب، ابق في الغرفة أو اختر المساعدة.</p><video hidden muted playsinline autoplay></video><p>الاختبار محلي فقط. لا يتم إرسال الصوت أو الصورة أو تسجيلهما.</p>',
        button('device', 'تجربة الكاميرا والميكروفون') +
          btn('join', 'الانضمام بالفيديو') +
          button('voice', 'صوت فقط') +
          button('support', 'المساعدة'),
      );
      break;
    case 'room':
      panel(
        'غرفة الاستشارة التجريبية',
        '<div class="stage-view">طبيب افتراضي · ' +
          (state.audio ? 'صوت فقط' : 'معاينة فيديو محلية') +
          '<video hidden muted playsinline autoplay></video></div><div class="row">' +
          button('mute', 'كتم الصوت') +
          button('camera', state.audio ? 'إتاحة الكاميرا' : 'إيقاف الكاميرا') +
          button('lost', 'اختبار انقطاع الاتصال') +
          '</div><details><summary>المحادثة التجريبية والمرفقات</summary><p>' +
          (state.file ? 'تقرير افتراضي.pdf' : 'لا توجد مرفقات') +
          '</p><p id="reply"></p>' +
          button('message', 'إرسال «هل تسمعني؟» تجريبيًا') +
          '</details>',
        btn('end', 'إنهاء الجلسة'),
      );
      break;
    case 'lost':
      panel(
        'انقطع الاتصال',
        '<p>لا تحتاج إلى الدفع مرة أخرى. اختر إعادة الانضمام أو جرّب الصوت فقط عند ضعف الشبكة.</p>',
        btn('rejoin', 'إعادة الانضمام') + button('voice', 'العودة بالصوت فقط') + button('end', 'إنهاء'),
      );
      break;
    case 'end':
      panel(
        'متابعة الجلسة',
        '<p>لا يوجد ملخص طبي معتمد أو وصفة. يعرض هذا الجزء لاحقًا ما يتيحه الطبيب فقط.</p><details><summary>المرفقات المتاحة</summary>' +
          (state.file ? 'تقرير تجريبي غير طبي' : 'لا توجد ملفات') +
          '</details>',
        btn('next', 'حجز متابعة تجريبية') + '<a class="link" href="/contact">معلومات التواصل</a>',
      );
      break;
  }
  async function devices(audioOnly) {
    disconnect();
    try {
      const local = await navigator.mediaDevices.getUserMedia({ audio: true, video: !audioOnly });
      if (version !== token) {
        local.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = local;
      const v = $('video', host);
      v.hidden = audioOnly;
      v.srcObject = local;
      $('#flow-status').textContent = 'الأجهزة متاحة محليًا. لا يوجد طرف آخر.';
    } catch {
      if (version === token)
        $('#flow-status').textContent =
          'تعذر تشغيل الجهاز. يمكنك متابعة المحاكاة دون أجهزة أو مراجعة الأذونات.';
    }
  }
  host.onclick = (e) => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const k = b.dataset.action;
    switch (k) {
      case 'send':
        if (!$('#agree').checked) {
          $('#flow-status').textContent = 'راجع الشروط وحدد الموافقة للمتابعة.';
          $('#agree').focus();
          return;
        }
        render(remote ? 'payment' : 'sending');
        return;
      case 'verify':
        render(remote ? 'files' : 'review');
        return;
      case 'remove':
        state.file = false;
        render('files');
        return;
      case 'next':
        state.paid = false;
        state.file = false;
        render('select');
        return;
      case 'calendar':
        calendar(state.date, false, true);
        return;
      case 'device':
        devices(false);
        return;
      case 'support':
        $('#flow-status').textContent = 'تحقق من الاتصال وأذونات جهازك. عند ضعف الشبكة جرّب الصوت فقط.';
        return;
      case 'voice':
      case 'join':
      case 'rejoin':
        if (!navigator.onLine) {
          render('lost');
          return;
        }
        state.audio = k === 'voice';
        render('room');
        return;
      case 'mute':
        stream?.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
        b.textContent = b.textContent === 'كتم الصوت' ? 'إلغاء الكتم' : 'كتم الصوت';
        return;
      case 'camera':
        if (stream?.getVideoTracks().length) {
          disconnect();
          $('video', host).hidden = true;
          b.textContent = 'إتاحة الكاميرا';
        } else if (b.textContent === 'إيقاف الكاميرا') b.textContent = 'إتاحة الكاميرا';
        else {
          devices(false);
          b.textContent = 'إيقاف الكاميرا';
        }
        return;
      case 'message':
        $('#reply').textContent = 'أنت · هل تسمعني؟ (لم تغادر الرسالة الجهاز)';
        return;
      case 'empty':
        state.time = 'am';
        break;
      case 'select':
        if (state.time === 'none') state.time = 'am';
        break;
    }
    if (k === 'pay' && state.paid) return;
    render(k);
  };
  if (state.time !== 'none') state.date.setUTCHours(state.time === 'am' ? 7 : 14, 0, 0, 0);
}
export function flow(mode, id, time) {
  disconnect();
  version++;
  if (!mode) {
    state = {};
    return;
  }
  state = {
    mode,
    choice: choices.has(id) ? id : '',
    time: time?.endsWith('1') ? 'pm' : 'am',
    date: new Date(Date.now() + 86400000),
    paid: false,
  };
  render(mode === 'feedback' ? 'feedback' : 'select');
}
window.addEventListener('offline', () => {
  if (['room', 'wait'].includes(state.step)) render('lost');
});
window.addEventListener('pagehide', () => {
  version++;
  disconnect();
});
