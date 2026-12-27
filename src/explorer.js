import { $, all, en, match } from './site';
if ($('[data-explorer]')) {
  const points = all('.point'),
    select = $('#area'),
    input = $('#area-search');
  let { key = '', rear = false, zoom = 1 } = history.state?.body || {};
  const fromLink = location.hash.slice(1);
  if (points.some((p) => p.dataset.key === fromLink)) key = fromLink;
  function draw() {
    let b = points.find((p) => p.dataset.key === key);
    if (b?.dataset.id === 'back') rear = true;
    if (['chest', 'belly'].includes(b?.dataset.id)) rear = false;
    const area = b?.dataset.id;
    $('#pin-name').textContent = b?.title || (en ? 'Regions' : 'مناطق الجسم');
    $('.human').classList.toggle('rear', rear);
    $('#front').setAttribute('aria-pressed', !rear);
    $('#back').setAttribute('aria-pressed', rear);
    for (const p of points) {
      p.hidden = rear ? ['chest', 'belly'].includes(p.dataset.id) : p.dataset.id === 'back';
      p.style.left = (rear ? 100 - p.dataset.x : p.dataset.x) + '%';
      p.style.top = p.dataset.y + '%';
      p.setAttribute('aria-pressed', p === b);
    }
    $('.human').style.transformOrigin = b ? b.style.left + ' ' + b.style.top : 'center';
    $('.human').style.transform = 'scale(' + zoom + ')';
    $('#level').textContent = Math.round(zoom * 100) + '%';
    $('#view').textContent = rear ? (en ? 'Back view' : 'من الخلف') : en ? 'Front view' : 'من الأمام';
    select.value = key;
    $('#region').textContent = b?.title || select.options[0].text;
    $('#guide').textContent = !b
      ? en
        ? 'Choose an area to prepare for your visit.'
        : 'اختر المنطقة لتسهيل وصفها للطبيب.'
      : ['knee', 'shoulder', 'arm', 'hand', 'foot', 'leg'].includes(area)
        ? en
          ? 'Describe movement, swelling and any preceding injury.'
          : 'صف للطبيب أثر الحركة، وأي تورم أو إصابة سبقت الألم.'
        : en
          ? 'Describe onset, duration and associated symptoms.'
          : 'اذكر للطبيب متى بدأ الألم ومدة استمراره والأعراض المصاحبة.';
    const team = $('#team'),
      clinic = b?.dataset.clinic;
    team.href = team.dataset.base + (clinic ? '?clinic=' + clinic : '');
    team.textContent =
      clinic === 'neurology'
        ? en
          ? 'Browse neurology'
          : 'تصفّح أطباء المخ والأعصاب'
        : clinic
          ? en
            ? 'Browse internal medicine'
            : 'تصفّح أطباء الباطنة والقلب'
          : en
            ? 'Browse available specialties'
            : 'تصفّح التخصصات المتاحة';
    if (import.meta.env.DEV && $('#related')) {
      $('#related').hidden = !['knee', 'shoulder', 'head'].includes(area);
      $('#related').href = '/studio#health/' + area + '/map';
    }
    history.replaceState({ body: { rear, key, zoom } }, '', location.pathname);
  }
  points.forEach(
    (b) =>
      (b.onclick = () => {
        key = b.dataset.key;
        input.value = '';
        filter();
        draw();
      }),
  );
  function filter() {
    const a = all('#area option').slice(1);
    a.forEach((o) => (o.hidden = !match(input.value, o.dataset.name)));
    $('#no-area').hidden = a.some((o) => !o.hidden);
    if (input.value && $('#no-area').hidden) {
      key = a.find((o) => !o.hidden).value;
      draw();
    }
  }
  input.oninput = filter;
  select.onchange = () => {
    key = select.value;
    input.value = '';
    filter();
    draw();
  };
  for (const id of ['front', 'back'])
    $('#' + id).onclick = () => {
      rear = id === 'back';
      if (['chest', 'belly', 'back'].includes(key)) key = rear ? 'back' : 'chest';
      draw();
    };
  $('#zoomOut').onclick = () => {
    zoom = Math.max(1, zoom - 0.25);
    draw();
  };
  $('#zoomIn').onclick = () => {
    zoom = Math.min(2, zoom + 0.25);
    draw();
  };
  $('#resetView').onclick = () => {
    key = '';
    zoom = 1;
    rear = false;
    input.value = '';
    filter();
    draw();
  };
  const grip = $('.handle');
  let start = 0,
    dragged = false;
  function lift(active) {
    $('.info').classList.toggle('raised', active);
    grip.setAttribute('aria-expanded', String(active));
    $('#drag-label').textContent = active
      ? en
        ? 'Lower ↓'
        : 'خفض اللوحة ↓'
      : en
        ? 'Raise ↑'
        : 'رفع اللوحة ↑';
  }
  grip.onpointerdown = (e) => {
    dragged = false;
    start = e.clientY;
    grip.setPointerCapture(e.pointerId);
  };
  grip.onpointerup = (e) => {
    if (Math.abs(e.clientY - start) > 22) {
      dragged = true;
      lift(e.clientY < start);
    }
  };
  grip.onclick = () => {
    if (!dragged) lift(!$('.info').classList.contains('raised'));
    dragged = false;
  };
  lift(false);
  draw();
}
const teaser = $('.map-tease');
if (teaser) {
  const q = $('main [type=search]'),
    path = teaser.pathname;
  import('./data/tools').then(({ areas }) => {
    function searchMap() {
      const first = areas.find((a) => match(q.value, 'ألم وجع pain ' + a.name));
      teaser.href = path + (q.value.trim() && first ? '#' + first.key : '');
    }
    q.addEventListener('input', searchMap);
    searchMap();
  });
}
