import {fmt} from './formulas.js';
export const categories={
 body:'الجسم والتغذية|Body & nutrition',family:'العمر والأسرة|Age & family',daily:'النوم والعادات|Sleep & habits',
 cardio:'القلب والتنفس|Heart & lungs',walk:'الحركة|Movement',convert:'التحويلات|Conversions',science:'علوم الدواء|Medicine & science'
};
const math=['الحساب المباشر · وحدات القياس|Arithmetic · SI units','https://www.nist.gov/pml/owm/metric-si/si-units'];
const heart=['American Heart Association','https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/target-heart-rates'];
const ada=['American Diabetes Association','https://professional.diabetes.org/glucose_calc'];
const food=['FDA','https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label'];
const f=(label,sample,min=0,max=1000000,integer=false)=>({label,sample,min,max,integer,type:'text'});
const clock=(label,sample)=>({label,type:'time',sample});
const minutes=f('المدة بالدقائق|Duration in minutes',60,1,1440);
const rate=f('نبضة في الدقيقة|Beats per minute',72,1,300,true);
const sugar=f('السكر بالغرام في الحصة|Sugar per serving in g',12,0,1000);
const servings=f('عدد الحصص|Servings',2,0.01,100);
const sys=f('الانقباضي · ملم زئبق|Systolic · mmHg',120,1,350);
const dia=f('الانبساطي · ملم زئبق|Diastolic · mmHg',80,1,250);
const total=(n,unit)=>['إجمالي ','Total '].map((x,i)=>x+n+' '+unit.split('|')[i]).join('|');
const units=(n,u)=>fmt(n)+' '+u;
const convert=(n,unit)=>[n,'',[],units(n,unit)];
const add=(id,cat,name,fields,unit,desc,compute,ref=math)=>({id,cat,name,fields,unit,desc,compute,source:ref[0],url:ref[1],path:'calculators/'+id});
export const extra=[
 add('sleep','daily','مدة النوم الفعلية|Sleep duration',[clock('وقت النوم|Sleep onset','23:30'),clock('وقت الاستيقاظ|Wake up','06:30'),f('دقائق اليقظة خلال الليل|Minutes awake',20,0,1439,true)],'دقيقة|minutes','نطرح اليقظة من الفترة بين الوقتين خلال يوم واحد. لا يقيس جودة النوم.|Time between the two readings minus awake minutes, within 24 hours. This does not measure sleep quality.',([a,b,c],t)=>{
 const span=(b-a+1440)%1440,n=span-c;
 return n>0&&[n,fmt(n)+t(' دقيقة نوم| minutes asleep'),[n,c,1440-span],Math.floor(n/60)+t(' س و',' h ')+n%60+t(' د',' min')];
 }),
 add('sugar','daily','السكر في الحصة|Sugar in a serving',[sugar,servings,f('وزن مكعب واحد بالغرام|One cube in grams',4,1,20)],'غ|g','اضرب السكر في عدد الحصص، ثم اقسم على وزن المكعب. اختر السكر الكلي أو المضاف من الملصق ولا تجمعهما.|Multiply grams by servings, then divide by cube weight. Use total or added sugar on the label, never both.',([a,b,c],t)=>[a*b,fmt(a*b/c)+t(' مكعب تقريبًا| equivalent cubes'),[a*b/c]],food),
 add('beats','cardio','عدد ضربات القلب|Heartbeat count',[rate,minutes],'نبضة|beats','المعدل × الدقائق بافتراض ثبات النبض. لا يقيّم صحة القلب أو أمان التمرين.|Rate × minutes assuming constant pulse. Does not assess heart health or exercise safety.',([a,b],t)=>[a*b,total(a*b,'نبضة|beats').split('|')[t('0|1')],[a]],heart),
 add('breaths','cardio','مرات التنفس في اليوم|Breaths per day',[f('نَفَس في الدقيقة|Breaths per minute',16,1,120)],'نَفَس|breaths','المعدل × ١٤٤٠ دقيقة، بافتراض ثباته طوال اليوم. يتغير المعدل مع النشاط والنوم.|Multiply by 1,440 minutes. In practice, activity and sleep change breathing.',([a],t)=>[a*1440,fmt(a*60)+t(' في الساعة| per hour'),[a*60,a*1440]]),
 add('pulse-pressure','cardio','ضغط النبض|Pulse pressure',[sys,dia],'mmHg','الانقباضي ناقص الانبساطي من نفس القراءة. لا يُستخدم منفردًا لتقييم الضغط.|Systolic minus diastolic from one reading. Not a standalone assessment.',([a,b])=>a>b&&[a-b,'',[b,a-b]],['NCBI','https://www.ncbi.nlm.nih.gov/books/NBK482408/']),
 add('map','cardio','متوسط الضغط الشرياني|Mean arterial pressure',[sys,dia],'mmHg','الانبساطي + ثلث ضغط النبض. تقريب للبالغين في الراحة، لا يعتمد عليه في عدم انتظام النبض أو الطوارئ.|Diastolic plus one third of pulse pressure. Approximate for resting adults, unreliable in arrhythmia or emergencies.',([a,b])=>a>b&&[b+(a-b)/3,'',[b,(a-b)/3]],['NCBI','https://www.ncbi.nlm.nih.gov/medgen/1830648']),
 add('steps','walk','من الخطوات إلى المسافة|Steps to distance',[f('الخطوات|Steps',5000,1,200000,true),f('طول الخطوة الواحدة بالسم|Single step in cm',70,1,250)],'كم|km','عدد الخطوات × طول الخطوة ÷ ١٠٠٠٠٠. يختلف طول الخطوة بحسب التضاريس.|Steps × length in cm ÷ 100,000. Terrain may change stride length.',([a,b],t)=>[a*b/1e5,units(a*b/100,t('متر|m'))]),
 add('pace','walk','سرعة المشي والجري|Walking and running pace',[f('المسافة بالكيلومتر|Distance in km',5,0.01,500),minutes],'كم/ساعة|km/h','السرعة تساوي المسافة ÷ الساعات. الوتيرة هي دقائق كل كيلومتر بما فيها التوقفات.|Distance divided by hours. Pace is minutes per kilometre, including any stops.',([a,b],t)=>a*60/b<=65&&[a*60/b,fmt(b/a)+t(' دقيقة لكل كيلومتر| minutes per km')]),
 add('glucose','convert','تحويل سكر الدم|Blood glucose conversion',[f('سكر الدم بوحدة mg/dL|Glucose in mg/dL',90,0.1,3000)],'mmol/L','للجلوكوز فقط، نقسم mg/dL على 18 تقريبًا. لا تستنتج تشخيصًا من التحويل.|For glucose only, divide mg/dL by approximately 18. Conversion alone cannot diagnose.',([a])=>convert(a/18,'mmol/L'),ada),
 add('average-glucose','convert','متوسط السكر من HbA1c|Estimated average glucose',[f('السكر التراكمي % |HbA1c %',7,4,14)],'mg/dL','التقدير 28.7 × HbA1c − 46.7. قد يختلف مع فقر الدم والحمل واضطرابات الهيموغلوبين. لا تغيّر العلاج بناءً عليه.|28.7 × HbA1c − 46.7. Anaemia, pregnancy and haemoglobin variants affect accuracy. Do not adjust treatment.',([a])=>[28.7*a-46.7,units((28.7*a-46.7)/18,'mmol/L')],ada),
 add('units','convert','وحدات الطول والوزن|Height and weight units',[f('الطول بالسم|Height in cm',175,1,300),f('الوزن بالكيلوغرام|Weight in kg',70,.1,600)],'in','البوصة تساوي 2.54 سم والرطل 0.45359237 كغ. النتيجة مقربة.|One inch is 2.54 cm and one pound is 0.45359237 kg. Rounded result.',([a,b])=>[a/2.54,units(b/.45359237,'lb')]),
 add('lab-units','convert','وحدات تركيز التحاليل|Lab mass concentration',[f('التركيز بوحدة mg/dL|Concentration in mg/dL',20,.001,100000)],'mg/L','اضرب في 10 لتحويل ديسيلتر إلى لتر في مقام التركيز. لا يصلح لتحويل الوحدات المولية.|Multiply mg/dL by 10 to obtain mg/L. Not for molar concentrations.',([a])=>[10*a,units(a/100,'g/L')]),
];
