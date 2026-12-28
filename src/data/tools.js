import {extra} from './extra.js';
export const calcs = [
  [
    'bmi',
    'مؤشر كتلة الجسم|Body mass index',
    'كيف أحسب مؤشر كتلة الجسم؟|What is my BMI?',
    'BMI',
    'https://www.cdc.gov/bmi/adult-calculator/index.html',
  ],
  [
    'bmr',
    'معدل الأيض الأساسي|Resting energy',
    'كم أستهلك في الراحة؟|Energy at rest?',
    'Mifflin–St Jeor',
    'https://pubmed.ncbi.nlm.nih.gov/2305711/',
  ],
  [
    'energy',
    'السعرات الحرارية اليومية|Daily calories',
    'كم أحتاج من الطاقة يوميًا؟|How much energy do I need?',
    'Mifflin–St Jeor',
    'https://pubmed.ncbi.nlm.nih.gov/2305711/',
  ],
  [
    'fat',
    'نسبة الدهون التقديرية|Relative fat mass',
    'ما نسبة الدهون التقريبية؟|Estimate body fat',
    'RFM',
    'https://www.nature.com/articles/s41598-018-29362-1',
  ],
  [
    'water',
    'الماء والترطيب|Hydration',
    'ما إجمالي احتياجي من الماء؟|Total water needs?',
    'National Academies',
    'https://nap.nationalacademies.org/catalog/10925/',
  ],
  [
    'due',
    'موعد الولادة المتوقع|Estimated due date',
    'متى موعد الولادة التقريبي؟|When is my due date?',
    'NHS',
    'https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/',
  ],
  [
    'ovulation',
    'أيام التبويض|Ovulation window',
    'متى تكون فترة الخصوبة؟|When is my fertile window?',
    'NHS',
    'https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/',
  ],
].map(([id,name,desc,source,url],i)=>({id,name,desc,source,url,path:'calculators/'+id,cat:i<5?'body':'family',fields:null}));
calcs.push(...extra);
export const areas = [
  ['head', 'الرأس|Head', 50, 8, 'neurology'],
  ['neck', 'الرقبة|Neck', 50, 15, ''],
  ['shoulder', 'الكتف|Shoulder', 29, 21, ''],
  ['chest', 'الصدر|Chest', 50, 24, 'internal-medicine'],
  ['arm', 'الذراع|Arm', 24, 32, ''],
  ['belly', 'البطن|Abdomen', 50, 35, 'internal-medicine'],
  ['back', 'الظهر|Back', 50, 32, ''],
  ['pelvis', 'الحوض|Pelvis', 50, 45, ''],
  ['hand', 'اليد|Hand', 13, 52, ''],
  ['knee', 'الركبة|Knee', 38, 65, ''],
  ['leg', 'الساق|Leg', 34, 76, ''],
  ['foot', 'القدم|Foot', 32, 93, ''],
].flatMap(([id, n, x, y, clinic]) =>
  (x === 50 ? [''] : ['r', 'l']).map((side) => ({
    key: id + side,
    id,
    clinic,
    x: side === 'l' ? 100 - x : x,
    y,
    name: !side
      ? n
      : n.split('|')[0] + ' · ' + (side === 'r' ? 'يمين|Right ' : 'يسار|Left ') + n.split('|')[1],
  })),
);
