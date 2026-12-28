import {journeys} from './journeys.js';
export const phone = '784444090',
  tel = 'tel:+967' + phone,
  phones = [
    [phone, tel],
    ['781200012', 'tel:+967781200012'],
    ['02 393331', 'tel:+9672393331'],
    ['02 394441', 'tel:+9672394441'],
  ];
export const address =
  'عدن، المنصورة، شارع التسعين، كابوتا، أمام فندق الهملايا|90 Street, Kabota, opposite Himalaya Hotel, Al Mansoura, Aden';
export const map =
  'https://www.google.com/maps/search/?api=1&query=Aden+Diagnostic+Center+Aden&query_place_id=ChIJF47KbnQDHhYRdX2OX7vIGz4';
export const days = [
  'السبت|Saturday',
  'الأحد|Sunday',
  'الاثنين|Monday',
  'الثلاثاء|Tuesday',
  'الأربعاء|Wednesday',
  'الخميس|Thursday',
  'الجمعة|Friday',
];
export const shifts = ['صباحًا|Morning', 'مساءً|Evening', 'اتصل لمعرفة الفترة|Call for the shift'];
export const clinics = [
  [
    'internal-medicine',
    'الباطنة والقلب|Internal medicine & cardiology',
    'استشارات أمراض الباطنة العامة والقلب.|Internal medicine and cardiology consultations.',
  ],
  [
    'gynecology',
    'النساء والولادة|Obstetrics & gynecology',
    'أمراض وجراحة النساء والولادة.|Obstetrics, gynecology and gynecological surgery.',
  ],
  [
    'pediatrics',
    'الأطفال|Pediatrics',
    'طب الأطفال وحديثي الولادة والتغذية.|Pediatrics, newborn care and nutrition.',
  ],
  [
    'neurology',
    'المخ والأعصاب|Neurology',
    'استشارات أمراض المخ والجهاز العصبي.|Consultations for neurological conditions.',
  ],
  [
    'urology',
    'المسالك البولية|Urology',
    'تشخيص وعلاج مشاكل المسالك والجهاز التناسلي ومتابعة الكلى والحصوات وتقييم تأخر الإنجاب والعقم.|Urinary and reproductive health, kidney stones and infertility evaluation.',
  ],
].map(([id, name, desc]) => ({ id, name, desc, group: 'clinics', path: 'clinics/' + id }));
// Day indices start on Saturday. An absent time is intentional.
export const doctors = [
  [
    'yasser-alwali',
    'ياسر حسين الوالي|Yasser Hussein Alwali',
    0,
    'استشاري أمراض الباطنة والقلب، الزمالة العربية لطب الباطنة العامة|Consultant in internal medicine and cardiology, Arab Board in internal medicine',
    '00 10 20 30 40 50',
  ],
  ['hanan-mujmal', 'حنان مجمل|Hanan Mujmal', 0, 'أخصائية أمراض الباطنة|Internal medicine specialist', '40'],
  [
    'samah-alrudaini',
    'سماح الرديني|Samah Alrudaini',
    1,
    'أخصائية أمراض النساء والولادة|Obstetrics and gynecology specialist',
    '02 10 11',
  ],
  [
    'ishraq-alomrani',
    'إشراق العمراني|Ishraq Alomrani',
    1,
    'أخصائية أمراض وجراحة النساء والولادة|Obstetrics and gynecological surgery specialist',
    '31 41',
  ],
  [
    'nabil-abdu-omar',
    'نبيل عبده عمر|Nabil Abdu Omar',
    2,
    'اختصاصي طب الأطفال وحديثي الولادة والتغذية|Pediatrics, neonatology and nutrition specialist',
    '02 11 31 41',
  ],
  [
    'jameel-alsayed',
    'جميل جمال السيد|Jameel Jamal Alsayed',
    0,
    'أخصائي باطني عام|General internal medicine specialist',
    '02 11 31 41',
  ],
  [
    'mohammed-abdu-yahya',
    'محمد عبده يحيى|Mohammed Abdu Yahya',
    3,
    'أخصائي أمراض المخ والأعصاب|Neurology specialist',
    '11 31 41',
  ],
  [
    'dhu-yazan-alhussam',
    'ذو يزن الحسام|Dhu Yazan Alhussam',
    4,
    'استشاري جراحة المسالك البولية والتناسلية والعقم|Consultant in urology and infertility surgery',
    '31 41',
  ],
].map(([id, n, c, desc, slots]) => ({
  id,
  name: 'د. ' + n.replace('|', '|Dr. '),
  clinic: clinics[c],
  desc,
  path: 'doctors/' + id,
  slots: slots
    .split(' ')
    .map(([d, p]) => ({
      d: +d,
      p: +p,
      time: c === 0 && id === 'yasser-alwali' ? '10:00' : '',
      source:
        id === 'yasser-alwali' ? '828126167' : ['939604630', '925068601', '', '907642022', '903329371'][+d],
      review: 'phone',
    })),
}));
export const groups = {
  clinics: 'العيادات التخصصية|Specialty clinics',
  examinations: 'المختبرات الطبية|Laboratory',
  radiology: 'قسم الأشعة|Radiology',
};
export const tests = [
  [
    'general',
    'الفحوصات العامة|General tests',
    'تحاليل لتقييم الصحة العامة ومتابعتها مع الطبيب.|Laboratory testing for general health follow-up.',
  ],
  [
    'specialized',
    'الفحوصات التخصصية|Specialized tests',
    'فحوصات يحددها الطبيب لمتابعة حالة معينة.|Tests requested by your physician for a specific condition.',
  ],
  [
    'biochemistry',
    'الكيمياء الحيوية|Biochemistry',
    'قياس مستويات مواد كيميائية في العينات للمساعدة في تقييم وظائف الأعضاء.|Measurement of substances in samples to help assess organ function.',
  ],
  [
    'histology',
    'فحوصات الأنسجة|Histology',
    'دراسة عينات الأنسجة تحت المجهر.|Microscopic examination of tissue samples.',
  ],
  [
    'x-ray',
    'الأشعة السينية|X-ray',
    'تصوير الجزء المطلوب من الجسم بالأشعة السينية.|X-ray imaging of the area requested by your physician.',
  ],
  [
    'ultrasound',
    'سونار النساء|Gynecological ultrasound',
    'التصوير بالموجات فوق الصوتية للنساء بحسب طلب الطبيب.|Ultrasound imaging as requested by your physician.',
  ],
].map(([id, name, desc], i) => ({
  id,
  name,
  desc,
  group: i < 4 ? 'examinations' : 'radiology',
  path: (i < 4 ? 'examinations/' : 'services/') + id,
}));
export const services = [...clinics, ...tests];
export const packages = [
  ['routine', 'الفحص الدوري|Routine checkup'],
  ['pregnancy', 'الاطمئنان على المرأة الحامل|Pregnancy health'],
  ['vitamins', 'الفيتامينات والمعادن|Vitamins and minerals'],
  ['hair', 'الجمال وتساقط الشعر|Hair loss'],
  ['diabetes', 'فحوصات متابعة مرضى السكري|Diabetes monitoring'],
  ['bones', 'الاطمئنان على صحة العظام والمفاصل|Bones and joints'],
  ['fatigue', 'الاطمئنان على أسباب التعب والخمول المزمن|Fatigue'],
  ['children', 'الفحص الدوري للأطفال|Children’s checkup'],
  ['heart', 'الاطمئنان على صحة القلب|Heart health'],
  ['headache', 'فحوصات أسباب الصداع المفرط|Headaches'],
  ['blood-pressure', 'فحوصات متابعة ارتفاع ضغط الدم|Blood pressure monitoring'],
  ['ovaries', 'الاطمئنان على تكيسات المبايض|Polycystic ovaries'],
  ['weight', 'الاطمئنان على زيادة الوزن|Weight gain'],
  ['men', 'الفحوصات المتابعة الدورية للرجال|Men’s checkup'],
  ['women', 'الفحوصات المتابعة الدورية للنساء|Women’s checkup'],
  ['business', 'فحوصات المدراء ورجال الأعمال VIP|Executive checkup'],
].map(([id, name]) => ({
  id: 'pack-' + id,
  path: 'packages/' + id,
  name,
  desc: 'استفسر عن التوفر والفحوصات المشمولة والسعر الحالي.|Call to check availability, included tests and current pricing.',
}));
export const posts = [
  [
    'hashed-health-complex',
    'جهاز مخبري لمجمع حاشد الصحي|Lab equipment for Hashed Health Complex',
    '17 مايو 2026|17 May 2026',
    'قدّم مركز عدن التشخيصي جهازًا مخبريًا لدعم خدمات الفحص بمجمع حاشد الصحي في عدن. للاستفسار عن خدمات المجمع، تواصل مع إدارته مباشرة.|The center supported diagnostic services at Hashed Health Complex in Aden with a laboratory device. Contact the complex for its services.',
    856235,
  ],
  [
    'ramadan-medical-camp',
    'مخيم القلب والسكري وضغط الدم|Heart, diabetes and blood pressure camp',
    'رمضان 2026|Ramadan 2026',
    'أقامت مؤسسة شريان عدن الطبية الخيرية بالتعاون مع المركز مخيمًا من 10 إلى 17 رمضان لأمراض القلب والسكري وارتفاع ضغط الدم. انتهت فترة المخيم. لمعرفة مواعيد العيادة الحالية، راجع الجدول واتصل قبل الزيارة.|Sharyan Aden Medical Charity and the center held a clinic for heart disease, diabetes and high blood pressure from 10 to 17 Ramadan. The event has ended. Check the schedule and call before visiting.',
    841314,
  ],
  [
    'new-center-opening',
    'افتتاح مقر شارع التسعين وتوسعة المختبر|90 Street opening and lab expansion',
    '14 فبراير 2026|14 February 2026',
    'افتُتح مقر المركز في المنصورة يوم السبت 14 فبراير 2026. وخلال جولة في العيادات، شرح مدير عام المركز آنذاك، الدكتور عبده فاضل علي، توسعة المختبر الجديد وخدماته، ومنها فحوصات الأنسجة والجينات. اتصل بالمختبر للتأكد من توفر الفحص المطلوب حاليًا.|The Al Mansoura facility opened on 14 February 2026. During a tour, Dr. Abdo Fadel Ali, then director general, described the laboratory expansion and services including tissue and genetic testing. Call the laboratory to check current availability.',
    838963,
  ],
].map(([id, name, date, desc, ref]) => ({ id, name, date, desc, path: 'blog/' + id, ref }));
export const faqs = [
  [
    'كيف أحجز موعدًا؟|How do I book?',
    'اختر الخدمة أو الطبيب ثم اتصل لتحديد الوقت وتأكيد الموعد. للتعديل أو الإلغاء اتصل بالرقم نفسه.|Choose a service or doctor and call to confirm. Call the same number to change or cancel.',
    'booking',
  ],
  ['أين يقع المركز؟|Where is the center?', address, 'contact'],
  [
    'متى أزور الطبيب؟|When can I visit?',
    'راجع الجدول المنشور واتصل للتأكد من حضور الطبيب قبل خروجك.|Check the schedule and call to confirm before leaving.',
    'schedule',
  ],
  [
    'هل يحتاج الفحص إلى تحضير؟|Is preparation required?',
    'اذكر اسم الفحص كما ورد في طلب الطبيب واسأل عن التحضير ونوع العينة ووقت الحضور.|Call with the exact test name and ask about preparation, sample type and arrival time.',
    'examinations',
  ],
  [
    'كيف أستلم النتيجة؟|How do I get results?',
    'اسأل القسم عند إجراء الفحص عن المدة وطريقة استلام النتيجة. لا يعرض الموقع نتائج المرضى.|Ask your department about timing and collection. Patient results are not displayed on this website.',
    'contact',
  ],
  [
    'هل يقبل المركز تأميني؟|Is my insurance accepted?',
    'يرجى الاتصال مع ذكر اسم جهة التأمين والخدمة المطلوبة للتحقق من التغطية قبل الزيارة.|Call with your insurer’s name and desired service to verify coverage.',
    'visit',
  ],
];
import { calcs } from './tools.js';
export const main = {
  'energy-guide': 'طاقة الراحة والطاقة اليومية|Resting and daily energy',
  'body-map': 'خريطة الجسم|Body explorer',
  calculators: 'الحاسبات الصحية|Calculators',
  '': 'مركز ومختبرات عدن التشخيصي|Aden Diagnostic Center & Laboratories',
  services: 'خدماتنا|Services',
  clinics: groups.clinics,
  examinations: groups.examinations,
  'services/radiology': groups.radiology,
  doctors: 'الفريق الطبي|Doctors',
  schedule: 'جدول مواعيد الأطباء|Doctor schedule',
  booking: 'طلب موعد|Appointment request',
  visit: 'دليل الزيارة|Plan your visit',
  contact: 'تواصل معنا|Contact',
  packages: 'باقات الفحوصات|Test packages',
  about: 'عن المركز|About',
  blog: 'المدونة|News',
  faq: 'الأسئلة الشائعة|FAQs',
  privacy: 'الخصوصية وشروط الاستخدام|Privacy and terms',
  tools: 'أدوات صحية|Health tools',
};
export const entries = [
  ...Object.entries(main).map(([path, name]) => ({ path, name })),
  ...services,
  ...doctors,
  ...packages,
  ...posts,
  ...calcs,
  ...journeys,
];
export const tr =
  (en = false) =>
  (s) =>
    String(s || '').split('|')[+en] || String(s || '').split('|')[0];
