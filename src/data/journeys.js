// Ordered stages are conceptual, not clinical timings.
export const journeys=[
 {
 id:'heart',name:'القلب · رحلة قطرة دم|Heart · A drop of blood',short:'القلب|Heart',desc:'كيف تصل قطرة الدم من الجسم إلى الرئتين وتعود؟|How does blood move from the body to the lungs and back?',
 ref:'https://www.nhlbi.nih.gov/health/heart/blood-flow',tools:['beats','pulse-pressure'],next:'lungs',
 stages:[
 ['العودة من الجسم|From the body','تحمل الأوردة الدم الأقل غنى بالأكسجين إلى الأذين الأيمن.|Veins return oxygen-poor blood to the right atrium.'],
 ['البطين الأيمن|Right ventricle','يعبر الدم الصمام إلى البطين الأيمن الذي يضخّه نحو الرئتين.|Blood crosses a valve into the right ventricle and is pumped towards the lungs.'],
 ['تبادل الغازات|Gas exchange','في الرئتين يكتسب الدم الأكسجين ويطرح ثاني أكسيد الكربون.|Blood picks up oxygen and releases carbon dioxide in the lungs.'],
 ['الأذين الأيسر|Left atrium','تعيد الأوردة الرئوية الدم الغني بالأكسجين إلى الأذين الأيسر.|Pulmonary veins carry oxygenated blood into the left atrium.'],
 ['البطين الأيسر|Left ventricle','يضخّ البطين الأيسر الدم عبر الشريان الأبهر إلى أعضاء الجسم.|The left ventricle pumps blood through the aorta to the body.']
 ]},
 {
 id:'lungs',name:'الرئتان · دورة التنفس|Lungs · Breathing',short:'الرئتان|Lungs',desc:'كيف يدخل الهواء وأين ينتقل الأكسجين إلى الدم؟|How does air enter, and where does oxygen reach the blood?',
 ref:'https://www.nhlbi.nih.gov/health/lungs/breathing-benefits',tools:['breaths'],next:'heart',
 stages:[
 ['الشهيق|Inhalation','ينقبض الحجاب الحاجز ويتحرك إلى أسفل، فيتسع الصدر ويدخل الهواء.|The diaphragm contracts and moves down. The chest expands and air enters.'],
 ['الشعب الهوائية|Airways','يمر الهواء عبر القصبة الهوائية إلى شعب تتفرع داخل الرئتين.|Air travels through the trachea into branching airways.'],
 ['الحويصلات|Alveoli','يعبر الأكسجين إلى الشعيرات الدموية وينتقل ثاني أكسيد الكربون في الاتجاه الآخر.|Oxygen crosses into capillaries. Carbon dioxide travels the other way.'],
 ['الزفير|Exhalation','في التنفس الهادئ يرتخي الحجاب الحاجز ويخرج الهواء.|In quiet breathing, the diaphragm relaxes and air flows out.']
 ]},
 {
 id:'stomach',name:'المعدة · رحلة الطعام|Stomach · Digestion',short:'المعدة|Stomach',desc:'تابع انتقال الطعام من المريء إلى الأمعاء.|Follow food from the oesophagus to the intestines.',
 ref:'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works',tools:['meal','sugar'],next:'tablet',
 stages:[
 ['المريء|Oesophagus','تنقل انقباضات عضلية متتابعة الطعام بعد بلعه نحو المعدة.|Waves of muscular contraction move swallowed food towards the stomach.'],
 ['المعدة|Stomach','تخلط عضلات المعدة الطعام بالعصارات الهاضمة.|Muscles in the stomach mix food with digestive juices.'],
 ['الأمعاء الدقيقة|Small intestine','ينتقل المحتوى تدريجيًا إلى الأمعاء الدقيقة حيث تُمتص معظم المغذيات.|Contents move into the small intestine where most nutrients are absorbed.'],
 ['الأمعاء الغليظة|Large intestine','تمتص الأمعاء الغليظة مزيدًا من الماء من البقايا.|The large intestine absorbs more water from the remaining material.']
 ]},
 {
 id:'tablet',name:'رحلة قرص افتراضي|Journey of a fictional tablet',short:'رحلة الدواء|Medicine journey',desc:'مسار تعليمي لقرص فموي. تتداخل المراحل وتختلف بين المستحضرات.|A teaching model for an oral tablet. Stages overlap and vary by formulation.',
 ref:'https://www.ncbi.nlm.nih.gov/books/NBK557744/',tools:['half-life','remaining'],next:'stomach',
 stages:[
 ['التفكك|Disintegration','قد يتفكك القرص إلى أجزاء أصغر في الجهاز الهضمي.|A tablet can break into smaller particles in the digestive tract.'],
 ['الذوبان|Dissolution','تذوب المادة في السوائل المحيطة بسرعات تختلف باختلاف المستحضر.|The substance dissolves in surrounding fluid at a formulation-dependent rate.'],
 ['الامتصاص|Absorption','تعبر المادة المذابة جدار الأمعاء في هذا المثال.|In this example, dissolved material crosses the intestinal wall.'],
 ['الدورة الدموية|Circulation','قد يتغير جزء منها في الكبد قبل وصولها إلى الدورة العامة.|The liver may transform part of it before it reaches systemic circulation.'],
 ['التوزيع|Distribution','ينقل الدم المادة إلى أنسجة مختلفة بنسب متفاوتة.|Blood carries different amounts into different tissues.'],
 ['الاستقلاب|Metabolism','يمكن لإنزيمات الكبد تحويل المادة إلى نواتج أخرى.|Liver enzymes can transform a substance into other compounds.'],
 ['الإطراح|Elimination','قد تطرح الكلى المادة أو نواتجها في البول. توجد طرق أخرى أيضًا.|The kidneys may excrete the substance or its metabolites in urine. Other routes exist.']
 ]}
].map(x=>({...x,path:'body-map/'+x.id}));
