import { entries, tr } from '../src/data/site.js';
import { writeFileSync } from 'node:fs';

const origin = 'http://127.0.0.1:3000/';
const rows = entries.map(({ name, path }) =>
  ['ar', 'en']
    .map((locale) => {
      const english = locale === 'en';
      return '[' + tr(english)(name) + '](' + origin + (english ? 'en/' : '') + path + ')';
    })
    .join(' | '),
);
writeFileSync(
  'docs/links.md',
  [
    '# دليل صفحات مركز عدن التشخيصي',
    '',
    'تعمل هذه الروابط على الجهاز الذي يشغّل المشروع بعد تنفيذ `npm ci` ثم `npm run dev`. راجع [طريقة التشغيل واللقطات](../README.md).',
    '',
    'العربية | English',
    '--- | ---',
    ...rows,
    '',
  ].join('\n'),
);
