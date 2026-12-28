import { $, all } from '../site';
import { flow } from './workflow';
import { calendar } from './calendar';
const form = $('#remind'),
  field = (k) => form.elements.namedItem(k),
  items = [],
  notice = $('#notice');
let editing = null;
function route() {
  const [part = 'drugs', id, time] = (location.hash.slice(1) || 'drugs').split('/');
  const pane =
    ['reminders','growth','compare'].includes(part)
      ? part
      : ['health', 'drugs'].includes(part)
        ? [part, id].filter(Boolean).join('/')
        : 'flow';
  all('[data-pane]').forEach((el) => (el.hidden = el.dataset.pane !== pane));
  all('.studio nav a').forEach((a) => a.classList.toggle('current', a.hash === '#' + part));
  if (['reminders','growth','compare'].includes(part) && id) {
    editing = null;
    field('drug').value = id;
  }
  flow(pane === 'flow' ? part : '', id, time);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
all('[data-jump]').forEach(
  (a) => (a.onclick = () => document.getElementById(a.dataset.jump)?.scrollIntoView()),
);
all('[data-back-map]').forEach(
  (a) =>
    (a.onclick = (ev) => {
      if (location.hash.endsWith('/map')) {
        ev.preventDefault();
        history.back();
      }
    }),
);
function next() {
  const t = new Date();
  t.setHours(...field('time').value.split(':').map(Number), 0, 0);
  if (t <= new Date()) t.setDate(t.getDate() + 1);
  return t;
}
form.oninput = () => ($('#at').textContent = field('time').value);
$('#calendar').onclick = () => {
  if (form.reportValidity()) calendar(next(), field('repeat').checked);
};
form.onsubmit = async (e) => {
  e.preventDefault();
  const button = form.querySelector('.btn');
  button.disabled = true;
  let allowed = false;
  try {
    allowed = 'Notification' in window && (await Notification.requestPermission()) === 'granted';
  } catch {}
  button.disabled = false;
  const v = {
    drug: field('drug').value,
    name: field('drug').selectedOptions[0].textContent,
    at: next(),
    repeat: field('repeat').checked,
    allowed,
    active: true,
    done: false,
  };
  if (editing) Object.assign(editing, v);
  else items.push(v);
  editing = null;
  button.textContent = 'تفعيل التذكير';
  notice.textContent = allowed
    ? 'فُعّل أثناء فتح الصفحة.'
    : 'الإشعارات مرفوضة أو غير متاحة. احتفظنا بالوقت في القائمة. يمكنك استخدام التقويم.';
  draw();
};
function draw() {
  const list = $('#upcoming');
  list.replaceChildren();
  if (!items.length) list.textContent = 'لا مواعيد مضافة في هذه الجلسة.';
  items.sort((a, b) => Number(b.active) - Number(a.active) || a.at - b.at);
  for (const item of items) {
    const row = document.createElement('section');
    row.className = 'panel spaced';
    const title = document.createElement('strong');
    title.textContent = item.name;
    const text = document.createElement('p');
    text.textContent =
      item.at.toLocaleString('ar-YE') +
      ' · ' +
      (item.repeat ? 'يومي' : 'مرة واحدة') +
      ' · ' +
      (item.done ? 'حلّ الموعد' : !item.active ? 'متوقف' : item.allowed ? 'تنبيه المتصفح' : 'بدون إشعار');
    row.append(title, text);
    function add(label, action) {
      const b = document.createElement('button');
      b.className = 'chip';
      b.textContent = label;
      b.onclick = () => {
        action();
        draw();
      };
      row.append(b);
    }
    add('تعديل', () => {
      editing = item;
      field('drug').value = item.drug;
      field('repeat').checked = item.repeat;
      field('time').value = item.at.toTimeString().slice(0, 5);
      form.oninput();
      $('.btn', form).textContent = 'حفظ التعديل';
      field('time').focus();
    });
    if (!item.done) {
      add('تأجيل التنبيه 10 دقائق', () => {
        item.snooze = new Date(Date.now() + 600000);
        notice.textContent = 'تنبيه إضافي بعد عشر دقائق دون تغيير الجدول.';
      });
      add(item.active ? 'إيقاف' : 'استئناف', () => {
        if (item.active && item.repeat && !confirm('ستتوقف كل التنبيهات التالية في هذه السلسلة. متابعة؟'))
          return;
        item.active = !item.active;
        item.snooze = null;
        if (item.active && item.at <= new Date()) {
          if (item.repeat) while (item.at <= new Date()) item.at.setDate(item.at.getDate() + 1);
          else item.done = true;
        }
      });
    }
    add(item.taken ? 'إلغاء تسجيل التناول' : 'سجّل التناول', () => (item.taken = !item.taken));
    add('حذف', () => {
      if (confirm('حذف هذا التذكير وكل مرات تكراره؟')) {
        if (editing === item) editing = null;
        items.splice(items.indexOf(item), 1);
      }
    });
    list.append(row);
  }
}
draw();
setInterval(() => {
  const now = new Date();
  for (const i of items) {
    if (!i.active) continue;
    const due = i.at <= now,
      extra = i.snooze && i.snooze <= now;
    if (!due && !extra) continue;
    if (extra) i.snooze = null;
    if (now - (extra ? now : i.at) < 60000) {
      notice.textContent = 'حان وقت تذكيرك الشخصي';
      if (i.allowed)
        try {
          new Notification('حان وقت تذكيرك الشخصي');
        } catch {
          notice.textContent = 'لم يتمكّن المتصفح من إظهار التنبيه. استخدم التقويم.';
        }
    } else notice.textContent = 'فات وقت التنبيه. لم نغيّر جدولك.';
    if (due) {
      if (i.repeat) {
        while (i.at <= now) i.at.setDate(i.at.getDate() + 1);
        i.taken = false;
      } else {
        i.done = true;
        i.active = false;
      }
    }
    draw();
  }
}, 4000);
