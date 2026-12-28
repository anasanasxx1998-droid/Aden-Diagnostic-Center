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

// Calendar calculations use UTC midnights. Never subtract local dates across a DST change.
const kg=f('الكتلة بالكيلوغرام|Body mass in kg',70,25,400);
const height=f('الطول بالسم|Height in cm',175,100,250);
const waist=f('محيط الخصر بالسم|Waist in cm',80,40,220);
const adult=f('العمر بالسنوات|Age in years',40,20,70,true);
const date=(label,sample)=>({type:'date',label,sample});
const recent=n=>new Date(Date.now()+10800000-n*86400000).toISOString().slice(0,10);
const last=date('بداية آخر دورة|Last period start',recent(14));
const birth=date('تاريخ الميلاد|Birth date','2021-01-01');
const on=date('حتى تاريخ|Through date','2022-01-01');
const delta=(a,b)=>(b-a)/86400000;
const ago=v=>delta(v,Date.parse(recent(0)));
const percent=f('نسبة الدهون المقاسة %|Measured body fat %',25,1,75);
const energy=f('كيلو سعرة لكل 100 غ|kcal per 100 g',120,0,950);
const amount=f('وزن الحصة بالغرام|Serving mass in grams',150,.1,5000);
const caffeine=f('كافيين الحصة بالملغ من الملصق|Label caffeine in mg per serving',80,0,2000);
const hours=f('الساعات المنقضية|Elapsed hours',6,0,168);
const half=f('نصف العمر الافتراضي بالساعات|Hypothetical half-life in hours',3,.1,72);
const cost=f('تكلفة العبوة بعملتك|Package cost in your currency',30,0,1e9);
const mealUnits=['USDA','https://www.nal.usda.gov/programs/fnic'];
const pregnancy=['NHS','https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/'];
const kinetics=['NCBI · Pharmacokinetics','https://www.ncbi.nlm.nih.gov/books/NBK557744/'];
const caffeineSource=['NCBI','https://www.ncbi.nlm.nih.gov/books/NBK223808/'];
const line=(fn,n=13)=>Array.from({length:n},(_,i)=>fn(i));
const currency='وحدة نقدية|currency units';
function calendarAge(a,b,t){
 if(b<a)return;
 const start=new Date(a),end=new Date(b);
 const move=m=>Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+m,Math.min(start.getUTCDate(),new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+m+1,0)).getUTCDate()));
 let months=(end.getUTCFullYear()-start.getUTCFullYear())*12+end.getUTCMonth()-start.getUTCMonth();
 if(move(months)>b)months--;
 return [delta(a,b),Math.floor(months/12)+t(' سنة · | years · ')+months%12+t(' شهر · | months · ')+delta(move(months),b)+t(' يوم| days')];
}
extra.push(
 add('waist-height','body','الخصر إلى الطول|Waist to height',[waist,height],'','محيط الخصر ÷ الطول بنفس الوحدة. نسبة وصفية للبالغين خارج الحمل.|Waist divided by height in the same units. Descriptive only for non-pregnant adults.',([a,b])=>[a/b]),
 add('waist-hip','body','الخصر إلى الورك|Waist to hip',[waist,f('محيط الورك بالسم|Hip in cm',100,40,250)],'','اقسم محيط الخصر على محيط الورك عند أوسع نقطة. دقة القياس مهمة.|Divide waist by hip circumference at its widest point. Technique matters.',([a,b])=>[a/b]),
 add('lean','body','الكتلة الخالية من الدهون|Fat-free mass',[kg,percent],'كغ|kg','الوزن × (١ − نسبة الدهون ÷ ١٠٠). يشمل الماء والعظم والأعضاء والعضلات.|Mass × (1 − fat percentage / 100). Includes water, bone, organs and muscle.',([a,b],t)=>[a*(1-b/100),fmt(a*b/100)+t(' كغ دهون| kg fat'),[a*b/100,a*(1-b/100)]]),
 add('protein','body','البروتين المرجعي للبالغين|Adult protein reference',[kg],'غ/يوم|g/day','قيمة مرجعية عامة 0.8 غ لكل كغ للبالغ السليم فقط. لا تراعي الحمل أو الرضاعة أو الرياضة أو أمراض الكلى.|General reference of 0.8 g/kg for healthy adults. Excludes pregnancy, nursing, athletic or kidney-related needs.',([a])=>[a*.8],['Harvard Health','https://www.health.harvard.edu/healthy-aging-and-longevity/extra-protein-does-not-build-more-muscle']),
 add('macros','body','توزيع طاقة المغذيات|Energy from macronutrients',[f('الكربوهيدرات بالغرام|Carbs in g',50,0,1000),f('البروتين بالغرام|Protein in g',20,0,1000),f('الدهون بالغرام|Fat in g',10,0,1000)],'kcal','تقدير عام ٤ سعرات لكل غرام كربوهيدرات أو بروتين و٩ للدهون. قد تختلف الألياف.|Approximate 4 kcal/g carbohydrate or protein and 9 kcal/g fat. Fibre may differ.',([a,b,c],t)=>{
 const sum=a*4+b*4+c*9;return sum>0&&[sum,t('نسب الطاقة بالترتيب |Energy shares in order ')+[a*4,b*4,c*9].map(x=>fmt(x*100/sum)+'%').join(' · '),[a*4,b*4,c*9]]
 },mealUnits),
 add('met','walk','طاقة النشاط التقريبية|Activity energy estimate',[kg,f('شدة النشاط MET من المرجع|MET value from reference',3,1,25),minutes],'kcal','MET × كغ × الساعات، يشمل الاستهلاك في الراحة. للبالغين، وقد يتغير باللياقة.|MET × kg × hours, including resting energy. For adults, varies with fitness.',([a,b,c])=>[a*b*c/60],['Compendium','https://pacompendium.com/']),
 add('intensity','walk','شدة التمرين التقديرية|Estimated exercise intensity',[adult,rate],'%','النبض ÷ (٢٢٠ − العمر) × ١٠٠. تقدير للبالغين الأصحاء دون أدوية تؤثر في النبض، ولا يحدد مستوى آمنًا.|Pulse ÷ (220 − age) × 100. Healthy adults only, no rate-altering medicines. Not a safety threshold.',([a,b],t)=>[b*100/(220-a),t('من الحد الأقصى التقديري|of estimated maximum')],heart),
 add('max-heart','cardio','أقصى نبض تقديري|Estimated maximum heart rate',[adult],'نبضة/دقيقة|bpm','٢٢٠ ناقص العمر. متوسط سكاني قد يختلف كثيرًا عن نبضك الفعلي. لا تستخدمه هدفًا للجهد.|220 minus age. Population estimate with large individual differences, not an exercise target.',([a])=>[220-a],heart),
 add('pregnancy-week','family','عمر الحمل التقريبي|Estimated gestational age',[last],'يوم|days','نعد الأيام من آخر دورة منتظمة ونقسم على ٧. يجب تأكيد التأريخ مع الطبيب.|Days since the last regular period divided by seven. Confirm dating clinically.',([a],t)=>ago(a)<=294&&[ago(a),Math.floor(ago(a)/7)+t(' أسبوع و| weeks and ')+ago(a)%7+t(' أيام| days'),[ago(a),Math.max(0,280-ago(a))]],pregnancy),
 add('trimester','family','مراحل الحمل|Pregnancy stages',[f('رقم الأسبوع الحالي|Current week number',16,1,42,true)],'أسبوع|weeks','حدود تقريبية حسب دليل NHS، يبدأ الثلث الثاني بالأسبوع ١٣ والثالث بالأسبوع ٢٨.|Approximate NHS guide, second trimester from week 13, third from week 28.',([a],t)=>[a,t(a<13?'الثلث الأول|First trimester':a<28?'الثلث الثاني|Second trimester':'الثلث الثالث|Third trimester'),[a,42-a]],pregnancy),
 add('next-period','family','الدورة التالية|Next period estimate',[last,f('مدة الدورة المنتظمة بالأيام|Regular cycle length in days',28,21,35,true)],'يوم|days','نضيف طول الدورة إلى تاريخ بدايتها. غير مناسب للدورات غير المنتظمة أو لمنع الحمل.|Add cycle length to last start date. Not for irregular cycles or contraception.',([a,b],t)=>ago(a)<=b&&[b-ago(a),t('الموعد التقريبي |Estimated date ')+new Date(a+b*86400000).toISOString().slice(0,10)],['NHS','https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/']),
 add('pregnancy-gain','family','زيادة الوزن في الحمل المفرد|Singleton pregnancy gain',[f('الوزن قبل الحمل بالكيلوغرام|Pre-pregnancy weight in kg',70,35,200),height],'كغ/م²|kg/m²','يحدد مؤشر الكتلة قبل الحمل نطاقًا مرجعيًا للزيادة الكلية لحمل بطفل واحد لدى البالغات. اتفقي مع الطبيبة على المتابعة.|Pre-pregnancy BMI maps to a total gain range for adults carrying one baby. Review with your clinician.',([a,b],t)=>{
 const n=a/(b/100)**2;return n>=14&&n<40&&[n,t('نطاق الزيادة الكلية بالرطل |Total gain range in lb ')+(n<18.5?'28–40':n<25?'25–35':n<30?'15–25':'11–20')]
 },['CDC','https://www.cdc.gov/maternal-infant-health/pregnancy-weight/index.html']),
 add('age','family','العمر الدقيق|Calendar age',[birth,on],'يوم|days','الفرق بين تاريخين بالتقويم الميلادي. يُقرب يوم ٢٩ فبراير إلى آخر يوم في فبراير عند الحاجة.|Gregorian date difference. Leap day anniversaries use the last day of February when needed.',([a,b],t)=>delta(a,b)<48000&&calendarAge(a,b,t)),
 add('child-age','family','عمر الطفل بالأشهر والأيام|Child age in months and days',[birth,on],'يوم|days','أشهر مكتملة حسب التقويم مع الأيام الباقية حتى سن ١٨ سنة. لا يصحح للولادة المبكرة.|Completed calendar months plus remaining days under age 18. No prematurity adjustment.',([a,b],t)=>{
 if(b<a||delta(a,b)>6574)return;
 const start=new Date(a),end=new Date(b);let m=(end.getUTCFullYear()-start.getUTCFullYear())*12+end.getUTCMonth()-start.getUTCMonth();
 const at=k=>Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+k,Math.min(start.getUTCDate(),new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+k+1,0)).getUTCDate()));
 if(at(m)>b)m--;
 return [delta(a,b),m+t(' شهر و| months + ')+delta(at(m),b)+t(' يوم| days')]
 }),
 add('growth-log','family','تغيّر الطول والوزن|Height and weight change',[f('الطول الأول بالسم|Initial height cm',85,25,230),f('الطول التالي بالسم|Later height cm',89,25,230),f('الوزن الأول بالكيلوغرام|Initial kg',12,.4,300),f('الوزن التالي بالكيلوغرام|Later kg',13,.4,300)],'سم|cm','القياس التالي ناقص الأول بنفس الطريقة. لا يقيّم النمو أو يفسّر الفروق.|Later reading minus initial reading using the same technique. No growth assessment.',([a,b,c,d],t)=>[b-a,t('تغيّر الوزن |Weight change ')+fmt(d-c)+t(' كغ| kg')]),
 add('corrected-age','family','العمر المصحح للخدّج|Corrected age',[f('العمر منذ الولادة بالأيام|Chronological days',100,0,730,true),f('أسابيع الحمل المكتملة عند الولادة|Completed gestational weeks at birth',32,22,36,true),f('أيام إضافية|Additional days',0,0,6,true)],'يوم|days','نطرح عدد الأيام المتبقية حتى ٤٠ أسبوعًا من العمر الفعلي خلال أول عامين، بعد بلوغ الموعد المتوقع. للمناقشة مع طبيب الأطفال.|Within two years, subtract days born before 40 weeks after reaching term. Review with a paediatrician.',([a,b,c])=>a+7*b+c>=280&&[a+7*b+c-280],['AAP','https://www.healthychildren.org/English/ages-stages/baby/preemie/Pages/Corrected-Age-For-Preemies.aspx']),
 add('meal','body','سعرات وجبة من الملصق|Meal from labels',[energy,amount,f('المكوّن الثاني · سعرات لكل 100 غ|Second item · kcal per 100 g',80,0,950),f('كمية المكوّن الثاني بالغرام|Second item grams',100,0,5000)],'kcal','اجمع لكل مكوّن سعرات الملصق × الغرامات ÷ ١٠٠. استخدم أوزانًا بنفس حالة التحضير.|Sum label kcal × grams / 100 per ingredient. Match cooked or uncooked weights.',([a,b,c,d],t)=>[(a*b+c*d)/100,t('نصف الوجبة |Half portion ')+fmt((a*b+c*d)/200)+' kcal',[a*b/100,c*d/100]],food),
 add('meal-compare','body','مقارنة طاقة وجبتين|Compare meal energy',[f('سعرات الوجبة الأولى|First meal kcal',360,0,10000),amount,f('سعرات الوجبة الثانية|Second meal kcal',450,0,10000),f('وزن الثانية بالغرام|Second weight in g',300,1,5000)],'kcal/100g','وحّد القيم إلى ١٠٠ غ بقسمة السعرات على الوزن وضربها في ١٠٠. الطاقة وحدها لا تحدد الجودة الغذائية.|Divide calories by weight and multiply by 100. Energy alone does not measure nutritional quality.',([a,b,c,d],t)=>[100*a/b,t('الثانية |Second ')+units(100*c/d,'kcal/100g'),[100*a/b,100*c/d]],food),
 add('regularity','daily','انتظام مواعيد النوم|Bedtime regularity',[clock('الليلة الأولى|Night one','23:50'),clock('الليلة الثانية|Night two','00:10'),clock('الليلة الثالثة|Night three','23:40')],'دقيقة|minutes','متوسط أقصر فرق على الساعة بين موعدي النوم في ليلتين متتاليتين. وصف لثلاث ليالٍ فقط.|Average shortest clock difference between consecutive bedtimes over three nights.',([a,b,c])=>{const diff=x=>Math.min(Math.abs(x),1440-Math.abs(x));return [(diff(a-b)+diff(b-c))/2]}),
 add('caffeine','daily','كافيين اليوم|Daily caffeine',[caffeine,f('حجم الحصة بالملليلتر|Serving size in mL',250,1,3000),f('إجمالي المشروب بالملليلتر|Total consumed mL',500,1,10000)],'mg','كافيين الحصة × الحجم المستهلك ÷ حجم الحصة من نفس المشروب. لا يحدد حدًا آمنًا.|Label caffeine × volume consumed / serving volume of the same drink. No safety threshold.',([a,b,c],t)=>[a*c/b,fmt(c/b)+t(' حصة| servings')],food),
 add('caffeine-time','daily','الكافيين مع مرور الوقت|Caffeine over time',[caffeine,hours],'mg','حصة واحدة بنصف عمر افتراضي ٥ ساعات. النطاق يفترض ١٫٥ إلى ٩٫٥ ساعات. لا يتنبأ بالنوم أو الأمان.|Single serving with a 5-hour half-life and illustrative 1.5–9.5 hour range. Cannot predict sleep or safety.',([a,b],t)=>[a*2**(-b/5),t('النطاق بالملغ |Range in mg ')+fmt(a*2**(-b/1.5))+' – '+fmt(a*2**(-b/9.5))+t(' · الرسم بالساعات| · chart in hours'),line(i=>a*2**(-i/5))],caffeineSource),
 add('seated','daily','وقت الجلوس اليومي|Daily sitting time',[f('العمل أو الدراسة بالدقائق|Work or study minutes',240,0,1440),f('التنقل بالدقائق|Travel minutes',45,0,1440),f('أوقات أخرى بالدقائق|Other minutes',75,0,1440)],'ساعة|hours','اجمع فترات الجلوس غير المتداخلة واقسم الدقائق على ٦٠.|Sum non-overlapping sitting minutes and divide by 60.',([a,b,c])=>a+b+c<=1440&&[(a+b+c)/60,'',[a+b+c,1440-a-b-c]]),
 add('half-life','science','نصف العمر لمادة افتراضية|Hypothetical half-life',[half,hours],'','عدد أنصاف الأعمار = الوقت ÷ نصف العمر. الرسم بالساعات لنموذج تناقص أسي بعد امتصاص فوري، ولا يحدد جرعات.|Elapsed time divided by half-life. Hourly exponential decay after instant absorption, never a dosing guide.',([a,b],t)=>[b/a,t('المتبقي |Remaining ')+fmt(100*2**(-b/a))+'%',line(i=>100*2**(-i/a))],kinetics),
 add('remaining','science','النسبة المتبقية|Remaining fraction',[f('عدد أنصاف الأعمار|Number of half-lives',3,0,30)],'%','١٠٠ × ٠٫٥ أس عدد أنصاف الأعمار. نموذج افتراضي لا يُستخدم لتوقيت العلاج أو القيادة.|100 × 0.5 raised to the number of half-lives. Not for treatment timing or driving decisions.',([a])=>[100*2**(-a)],kinetics),
 add('supply','science','مدة المخزون|Supply duration',[f('الوحدات الموجودة|Units in stock',60,0,100000,true),f('عدد الوحدات المستهلكة فعليًا في الأسبوع الماضي|Units actually used last week',14,1,10000,true)],'يوم|days','المخزون ÷ متوسط الاستهلاك السابق، بالتقريب لأيام كاملة. لا يقترح جرعة أو تكرارًا.|Stock divided by prior daily average, rounded down to full days. No dosing guidance.',([a,b])=>[Math.floor(7*a/b)]),
 add('cost','science','مصروف الأدوية|Medicine expenses',[cost,f('العبوات المشتراة في الشهر|Packages bought monthly',2,1,1000,true)],currency,'سعر العبوة × العدد الشهري، ثم × ١٢ بافتراض ثبات السعر والمشتريات.|Pack price × monthly purchases, then × 12 assuming no changes.',([a,b],t)=>[a*b,t('سنوياً |Per year ')+fmt(12*a*b),line(i=>a*b*i)]),
 add('saving','daily','التوفير بعد الإقلاع|Savings after quitting',[cost,f('العبوات المستهلكة في الأسبوع|Packs per week',7,.01,200)],currency,'التكلفة الأسبوعية ÷ ٧ × ٣٦٥. الرسم حسب الشهر بافتراض سعر ثابت وإقلاع كامل.|Weekly cost / 7 × 365. Monthly chart assumes constant prices and complete cessation.',([a,b],t)=>[a*b*365/7,t('في السنة · أسبوع |per year · week ')+fmt(a*b)+t(' · ٣٠ يومًا | · 30 days ')+fmt(30*a*b/7),line(i=>i*a*b*365/84)]),
 add('year-sugar','daily','السكر خلال سنة|Sugar over one year',[f('المتوسط اليومي بالغرام|Daily average in grams',25,0,2000)],'كغ|kg','المتوسط اليومي × ٣٦٥ ÷ ١٠٠٠. اجمع نفس نوع السكر فقط. الرسم بالشهور.|Daily average × 365 / 1,000. Use the same sugar type throughout. Chart in months.',([a])=>[a*.365,'',line(i=>i*a*.365/12)],food)
);
