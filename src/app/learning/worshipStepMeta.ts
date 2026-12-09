import type { WorshipLesson } from "./worshipCurriculum";

export interface LocalizedStepMeta {
  short: { ar: string; en: string };
  title: { ar: string; en: string };
}

/**
 * Concise, source-faithful step titles and compact stepper labels for all 139 steps.
 * Kept alongside curriculum data so shared UI components stay lesson-agnostic.
 */
export const WORSHIP_STEP_META: Record<string, readonly LocalizedStepMeta[]> = {
  "W-00": [
    {
      short: { ar: "البداية", en: "Start" },
      title: { ar: "التهيؤ والنية وغسل الكفين", en: "Prepare, intend and wash hands" },
    },
    {
      short: { ar: "الغسل", en: "Wash" },
      title: { ar: "غسل الوجه واليدين", en: "Rinse and wash face and arms" },
    },
    {
      short: { ar: "المسح", en: "Wipe" },
      title: { ar: "مسح الرأس والأذنين", en: "Wipe the head and ears" },
    },
    {
      short: { ar: "القدمان", en: "Feet" },
      title: { ar: "غسل القدمين مع الكعبين", en: "Wash both feet with ankles" },
    },
    {
      short: { ar: "الختام", en: "Finish" },
      title: { ar: "ختام الوضوء", en: "Wudu conclusion" },
    },
  ],
  "W-A": [
    {
      short: { ar: "الماء", en: "Water" },
      title: { ar: "الماء الطهور", en: "Purifying water" },
    },
    {
      short: { ar: "النجاسة", en: "Impurity" },
      title: { ar: "التمييز بين إزالة النجاسة والوضوء", en: "Removing impurity vs wudu" },
    },
    {
      short: { ar: "الحائل", en: "Barriers" },
      title: { ar: "إزالة ما يمنع وصول الماء", en: "Removing water barriers" },
    },
  ],
  "W-B": [
    {
      short: { ar: "الأحداث", en: "Nullifiers" },
      title: { ar: "نواقض الوضوء الظاهرة", en: "Clear nullifiers of wudu" },
    },
    {
      short: { ar: "الاختيار", en: "Selection" },
      title: { ar: "ما ينقض في المسار المختار", en: "Selected teaching cases" },
    },
    {
      short: { ar: "التمييز", en: "Distinction" },
      title: { ar: "حالات لا تعمم كنواقض", en: "Cases not generalized as nullifiers" },
    },
    {
      short: { ar: "اليقين", en: "Certainty" },
      title: { ar: "اليقين لا يزول بالشك", en: "Retaining certainty over doubt" },
    },
  ],
  "W-C": [
    {
      short: { ar: "الآداب", en: "Privacy" },
      title: { ar: "الستر والتنزه عن النجاسة", en: "Privacy and avoiding impurity" },
    },
    {
      short: { ar: "الاستجمار", en: "Dry wipe" },
      title: { ar: "شروط الاستجمار واستعمال الماء", en: "Dry cleansing conditions and water" },
    },
    {
      short: { ar: "الفراغ", en: "Finish" },
      title: { ar: "غسل اليدين وتجنب الوسوسة", en: "Washing hands and avoiding doubt" },
    },
  ],
  "W-D": [
    {
      short: { ar: "الموجبات", en: "Causes" },
      title: { ar: "موجبات الغسل", en: "What requires ghusl" },
    },
    {
      short: { ar: "المرتب", en: "Ordered" },
      title: { ar: "صفة الغسل المرتب", en: "Ordered ghusl" },
    },
    {
      short: { ar: "المجزئ", en: "Sufficient" },
      title: { ar: "الغسل المجزئ والنية", en: "Sufficient ghusl and intention" },
    },
    {
      short: { ar: "الشعر", en: "Hair" },
      title: { ar: "الضفائر ووصول الماء", en: "Braids and water reaching roots" },
    },
  ],
  "W-E": [
    {
      short: { ar: "الطلب", en: "Check" },
      title: { ar: "التحقق من تعذر الماء", en: "Checking water accessibility" },
    },
    {
      short: { ar: "الصعيد", en: "Earth" },
      title: { ar: "صفة التيمم", en: "How tayammum is performed" },
    },
    {
      short: { ar: "الحكم", en: "Ruling" },
      title: { ar: "الصلاة بالتيمم وعند وجود الماء", en: "Praying and when water returns" },
    },
    {
      short: { ar: "الموضع", en: "Surface" },
      title: { ar: "اختيار الصعيد المناسب", en: "Choosing a clean earth surface" },
    },
  ],
  "W-F": [
    {
      short: { ar: "اللبس", en: "Put on" },
      title: { ar: "اللبس على طهارة كاملة", en: "Putting on after full purification" },
    },
    {
      short: { ar: "المسح", en: "Wipe" },
      title: { ar: "موضع المسح وصفته", en: "Wiping the upper surface" },
    },
    {
      short: { ar: "المدة", en: "Duration" },
      title: { ar: "مدة المسح وبداية حسابها", en: "Wiping duration and start time" },
    },
    {
      short: { ar: "الانتهاء", en: "Expiry" },
      title: { ar: "ما يبطل المسح ونهاية المدة", en: "Ghusl, removal and expiry" },
    },
  ],
  "W-G": [
    {
      short: { ar: "التحديد", en: "Assess" },
      title: { ar: "تمييز الموضع السليم والمصاب", en: "Sound skin, wound and dressing" },
    },
    {
      short: { ar: "الرخصة", en: "Concession" },
      title: { ar: "الغسل أو المسح على الجرح والضمادة", en: "Washing or wiping wounds safely" },
    },
    {
      short: { ar: "البديل", en: "Substitute" },
      title: { ar: "الانتقال إلى التيمم عند التعذر", en: "Substitute purification when unable" },
    },
  ],
  "W-H": [
    {
      short: { ar: "التفريق", en: "Distinguish" },
      title: { ar: "التمييز بين العارض والمستمر", en: "Occasional vs continuous discharge" },
    },
    {
      short: { ar: "العمل", en: "Routine" },
      title: { ar: "الطهارة بعد دخول الوقت", en: "Purifying after prayer time enters" },
    },
    {
      short: { ar: "المتابعة", en: "Changes" },
      title: { ar: "فترات الانقطاع وتغير العذر", en: "Dry intervals and pattern changes" },
    },
  ],
  "W-I": [
    {
      short: { ar: "التمييز", en: "Distinguish" },
      title: { ar: "الفرق بين الحيض والاستحاضة", en: "Menstruation, postnatal vs istihadah" },
    },
    {
      short: { ar: "الطهر", en: "Purity" },
      title: { ar: "الغسل عند ثبوت الطهر", en: "Ghusl once purity is clear" },
    },
    {
      short: { ar: "القضاء", en: "Make-up" },
      title: { ar: "أحكام قضاء الصلاة والصوم", en: "Prayer exemption vs fasting make-up" },
    },
    {
      short: { ar: "الخطة", en: "Plan" },
      title: { ar: "خطة الاستحاضة والخصوصية", en: "Istihadah routine and privacy" },
    },
  ],
  "P-00": [
    {
      short: { ar: "الإحرام", en: "Opening" },
      title: { ar: "الاستعداد وتكبيرة الإحرام", en: "Preparation and opening takbir" },
    },
    {
      short: { ar: "القراءة", en: "Recite" },
      title: { ar: "القيام وقراءة الفاتحة", en: "Standing and reciting al-Fatihah" },
    },
    {
      short: { ar: "الركوع", en: "Bow" },
      title: { ar: "الركوع والاعتدال منه", en: "Bowing and rising upright" },
    },
    {
      short: { ar: "السجدة ١", en: "Prostrate 1" },
      title: { ar: "السجدة الأولى والطمأنينة", en: "First prostration with stillness" },
    },
    {
      short: { ar: "السجدة ٢", en: "Sit & 2nd" },
      title: { ar: "الجلوس بين السجدتين والثانية", en: "Sitting and second prostration" },
    },
    {
      short: { ar: "الثانية", en: "Rakah 2" },
      title: { ar: "أداء الركعة الثانية", en: "Performing the second rakah" },
    },
    {
      short: { ar: "التشهد", en: "Tashahhud" },
      title: { ar: "التشهد الأخير والدعاء", en: "Final tashahhud and supplication" },
    },
    {
      short: { ar: "التسليم", en: "Salam" },
      title: { ar: "التسليم وختام الركعتين", en: "Concluding with salam" },
    },
  ],
  "P-A": [
    {
      short: { ar: "الطهارة", en: "Readiness" },
      title: { ar: "الطهارة وستر العورة", en: "Purification and modest covering" },
    },
    {
      short: { ar: "المواقيت", en: "Times" },
      title: { ar: "أوقات الصلوات الخمس", en: "Times of the five prayers" },
    },
    {
      short: { ar: "القبلة", en: "Qibla" },
      title: { ar: "القبلة والنية قبل الشروع", en: "Qibla and inward intention" },
    },
    {
      short: { ar: "الحساب", en: "Calculations" },
      title: { ar: "نصف الليل الشرعي والمواقيت", en: "Midnight calculation and settings" },
    },
  ],
  "P-B": [
    {
      short: { ar: "الأركان ١", en: "Pillars 1" },
      title: { ar: "الفرق بين الشرط والركن", en: "Conditions and core pillars" },
    },
    {
      short: { ar: "الأركان ٢", en: "Pillars 2" },
      title: { ar: "الترتيب والتشهد الأخير والتسليم", en: "Order, final sitting and salam" },
    },
    {
      short: { ar: "الواجبات", en: "Duties" },
      title: { ar: "الواجبات وحكم نسيانها", en: "Required duties vs forgetting" },
    },
    {
      short: { ar: "السنن", en: "Sunnah" },
      title: { ar: "أمثلة السنن في الصلاة", en: "Recommended acts in prayer" },
    },
  ],
  "P-C": [
    {
      short: { ar: "الأعداد", en: "Counts" },
      title: { ar: "عدد ركعات الصلوات الخمس", en: "Resident rakah counts" },
    },
    {
      short: { ar: "الأوليان", en: "First two" },
      title: { ar: "التشهد الأول في الثلاثية والرباعية", en: "First sitting vs two-rakah final" },
    },
    {
      short: { ar: "الباقي", en: "3rd & 4th" },
      title: { ar: "الركعة الثالثة والرابعة", en: "Completing three and four rakahs" },
    },
    {
      short: { ar: "الختام", en: "Finish" },
      title: { ar: "التشهد الأخير وعدم الخلط", en: "Final tashahhud and travel note" },
    },
  ],
  "P-D": [
    {
      short: { ar: "الصف", en: "Row" },
      title: { ar: "تسوية الصف والوقوف", en: "Joining and aligning the row" },
    },
    {
      short: { ar: "المتابعة", en: "Follow" },
      title: { ar: "متابعة الإمام بلا مسابقة", en: "Moving smoothly after the imam" },
    },
    {
      short: { ar: "القراءة", en: "Recite" },
      title: { ar: "القراءة والإنصات خلف الإمام", en: "Reciting quietly and listening" },
    },
    {
      short: { ar: "العذر", en: "Seated imam" },
      title: { ar: "صلاة الإمام جالسًا", en: "When the imam prays seated" },
    },
  ],
  "P-E": [
    {
      short: { ar: "الدخول", en: "Join" },
      title: { ar: "تكبيرة الإحرام والدخول مع الإمام", en: "Opening takbir and joining posture" },
    },
    {
      short: { ar: "إدراك ركعة", en: "Bowing" },
      title: { ar: "حكم إدراك الركوع", en: "Catching a rakah in bowing" },
    },
    {
      short: { ar: "الإتمام", en: "Complete" },
      title: { ar: "إتمام ما فات بعد السلام", en: "Completing missed rakahs" },
    },
    {
      short: { ar: "الأمثلة", en: "Examples" },
      title: { ar: "مثال المغرب وحالات السفر", en: "Maghrib and travel examples" },
    },
  ],
  "P-F": [
    {
      short: { ar: "الاستعداد", en: "Prepare" },
      title: { ar: "الترتيب للصلاة حسب الاستطاعة", en: "Praying in time as able" },
    },
    {
      short: { ar: "الوضع", en: "Posture" },
      title: { ar: "القيام ثم القعود ثم الجنب", en: "Standing, sitting or side posture" },
    },
    {
      short: { ar: "الإيماء", en: "Gestures" },
      title: { ar: "الركوع والسجود والإيماء", en: "Bending or gesturing safely" },
    },
    {
      short: { ar: "السلامة", en: "Safety" },
      title: { ar: "ثبات الموضع وتجنب الألم", en: "Stable positioning and safety" },
    },
  ],
  "P-G": [
    {
      short: { ar: "الأركان", en: "Pillars" },
      title: { ar: "الحدث المبطل وترك الركن", en: "Nullifier vs restoring an omitted pillar" },
    },
    {
      short: { ar: "التشهد الأول", en: "1st sitting" },
      title: { ar: "نسيان التشهد الأول", en: "Omitting the first tashahhud" },
    },
    {
      short: { ar: "الشك", en: "Doubt" },
      title: { ar: "الشك في عدد الركعات", en: "Doubt between rakah counts" },
    },
    {
      short: { ar: "السلام المبكر", en: "Early salam" },
      title: { ar: "السلام قبل التمام والشك اللاحق", en: "Early salam and post-prayer doubt" },
    },
  ],
  "P-H": [
    {
      short: { ar: "الركعات", en: "Counts" },
      title: { ar: "الصلوات التي تقصر في السفر", en: "Which prayers shorten on travel" },
    },
    {
      short: { ar: "الضوابط", en: "Criteria" },
      title: { ar: "ضوابط المسافة ومدة الإقامة", en: "Distance and stay guidelines" },
    },
    {
      short: { ar: "الجماعة", en: "Congregation" },
      title: { ar: "المسافر مع المقيمين والعكس", en: "Praying with residents" },
    },
    {
      short: { ar: "العودة", en: "Return" },
      title: { ar: "أحكام الأمن والرجوع للبلد", en: "Safety and returning home" },
    },
  ],
  "P-I": [
    {
      short: { ar: "الصلوات", en: "Pairs" },
      title: { ar: "الصلوات التي يجوز جمعها", en: "Pairs permitted for combining" },
    },
    {
      short: { ar: "الطريقة", en: "Order" },
      title: { ar: "جمع التقديم وجمع التأخير", en: "Advance and delayed combining" },
    },
    {
      short: { ar: "الحاجة", en: "Need" },
      title: { ar: "العمل بالرخصة عند تحقق سببها", en: "Respecting prayer windows" },
    },
    {
      short: { ar: "الأعذار", en: "Excuses" },
      title: { ar: "ضوابط المرض والمطر والأعذار", en: "Conditions for illness and rain" },
    },
  ],
  "P-J": [
    {
      short: { ar: "التذكر", en: "Remember" },
      title: { ar: "المبادرة عند الاستيقاظ أو التذكر", en: "Praying immediately when remembered" },
    },
    {
      short: { ar: "العمد", en: "Deliberate" },
      title: { ar: "الفرق بين النسيان والترك عمدًا", en: "Forgetfulness vs deliberate omission" },
    },
    {
      short: { ar: "الترتيب", en: "Order" },
      title: { ar: "ترتيب الفوائت وسجل المتابعة", en: "Order when multiple are missed" },
    },
  ],
  "P-K": [
    {
      short: { ar: "الحضور", en: "Attendance" },
      title: { ar: "وجوب الجمعة وآداب التهيؤ", en: "Obligation and early preparation" },
    },
    {
      short: { ar: "الخطبة", en: "Sermon" },
      title: { ar: "الإنصات للخطبة", en: "Listening calmly to the sermon" },
    },
    {
      short: { ar: "الصلاة", en: "Prayer" },
      title: { ar: "صلاة ركعتي الجمعة والإدراك", en: "Friday rakahs and late joining" },
    },
    {
      short: { ar: "البديل والسنن", en: "Sunnah" },
      title: { ar: "بديل المعذور والنافلة بعدها", en: "Zuhr when excused and Sunnah afterwards" },
    },
  ],
  "P-L": [
    {
      short: { ar: "الفاتحة", en: "Fatihah" },
      title: { ar: "تعلّم الفاتحة من نص موثق", en: "Learning al-Fatihah accurately" },
    },
    {
      short: { ar: "الحركات", en: "Postures" },
      title: { ar: "أذكار الركوع والرفع والسجود", en: "Bowing, rising and prostration dhikr" },
    },
    {
      short: { ar: "الختام", en: "Closing" },
      title: { ar: "التشهد والصلاة والدعاء", en: "Tashahhud, salawat and supplication" },
    },
    {
      short: { ar: "رخصة العاجز", en: "Interim" },
      title: { ar: "الذكر المؤقت لمن يعجز عن القراءة", en: "Interim remembrance while learning" },
    },
  ],
  "S-A": [
    {
      short: { ar: "الرواتب", en: "Rawatib" },
      title: { ar: "أعداد السنن الرواتب", en: "Regular Sunnah rakah counts" },
    },
    {
      short: { ar: "الليل والوتر", en: "Witr" },
      title: { ar: "قيام الليل وصفة الوتر", en: "Night prayer and witr" },
    },
    {
      short: { ar: "القنوت", en: "Qunut" },
      title: { ar: "صيغ الوتر وحكم القنوت", en: "Witr forms and qunut detail" },
    },
    {
      short: { ar: "الأوقات", en: "Times" },
      title: { ar: "أوقات النهي والتدرج في النوافل", en: "Restricted times and balance" },
    },
  ],
  "S-B": [
    {
      short: { ar: "النظام", en: "Structure" },
      title: { ar: "صلاة العيد وموضع الخطبة", en: "Eid format and sermon order" },
    },
    {
      short: { ar: "الأولى", en: "Rakah 1" },
      title: { ar: "تكبيرات الركعة الأولى", en: "First rakah extra takbirs" },
    },
    {
      short: { ar: "الثانية", en: "Rakah 2" },
      title: { ar: "تكبيرات الركعة الثانية والختام", en: "Second rakah takbirs and finish" },
    },
    {
      short: { ar: "المتابعة", en: "Follow" },
      title: { ar: "متابعة الإمام والقضاء", en: "Following the imam and missed prayer" },
    },
  ],
  "S-C": [
    {
      short: { ar: "الصفة", en: "Overview" },
      title: { ar: "الوقوف والتهيؤ لصلاة الجنازة", en: "Standing prayer without bowing" },
    },
    {
      short: { ar: "١ و٢", en: "1st & 2nd" },
      title: { ar: "التكبيرة الأولى والثانية", en: "First and second takbirs" },
    },
    {
      short: { ar: "الثالثة", en: "3rd" },
      title: { ar: "الدعاء للميت بعد الثالثة", en: "Supplicating for the deceased" },
    },
    {
      short: { ar: "الرابعة", en: "4th" },
      title: { ar: "التكبيرة الرابعة والتسليم", en: "Fourth takbir and salam" },
    },
    {
      short: { ar: "التنبيه", en: "Boundaries" },
      title: { ar: "حدود التدريب والأحكام الخاصة", en: "Learning boundaries and scope" },
    },
  ],
  "S-D": [
    {
      short: { ar: "المقصد", en: "Sign" },
      title: { ar: "آية الكسوف والخسوف", en: "Response to solar and lunar eclipses" },
    },
    {
      short: { ar: "الأولى", en: "Rakah 1" },
      title: { ar: "قراءتان وركوعان في الأولى", en: "First rakah: two recitations and bowings" },
    },
    {
      short: { ar: "الثانية", en: "Rakah 2" },
      title: { ar: "الركعة الثانية والتسليم", en: "Second rakah and conclusion" },
    },
    {
      short: { ar: "السلامة", en: "Guidance" },
      title: { ar: "متابعة الإمام والسلامة", en: "Safety and following the imam" },
    },
  ],
  "S-E": [
    {
      short: { ar: "السبب", en: "Identify" },
      title: { ar: "تحديد موضع العجز أو العذر", en: "Identifying the specific need" },
    },
    {
      short: { ar: "الملاحق", en: "Topics" },
      title: { ar: "اختيار الدرس الخاص المناسب", en: "Choosing the right special lesson" },
    },
    {
      short: { ar: "الاستشارة", en: "Advice" },
      title: { ar: "تجمع الأعذار وحفظ الخصوصية", en: "Multiple conditions and privacy" },
    },
  ],
  "A-01": [
    {
      short: { ar: "التخطيط", en: "Plan" },
      title: { ar: "التحقق من الوقت والقبلة قبل الرحلة", en: "Timing and qibla before boarding" },
    },
    {
      short: { ar: "الأداء", en: "Pray" },
      title: { ar: "الصلاة قائمًا أو جالسًا بأمان", en: "Standing or seated safely" },
    },
    {
      short: { ar: "التمييز", en: "Rules" },
      title: { ar: "الفرق بين الفريضة والنافلة", en: "Obligatory vs voluntary travel rules" },
    },
  ],
  "A-02": [
    {
      short: { ar: "المعتاد", en: "Usual" },
      title: { ar: "معرفة القبلة بوسيلة موثوقة", en: "Finding qibla with reliable aids" },
    },
    {
      short: { ar: "الخطأ", en: "Correction" },
      title: { ar: "التحري وحكم تبين الخطأ", en: "Investigating and handling errors" },
    },
    {
      short: { ar: "العجز", en: "Inability" },
      title: { ar: "الصلاة عند تعذر الاستقبال", en: "When unable to face qibla" },
    },
  ],
  "A-03": [
    {
      short: { ar: "الأمان", en: "Safety" },
      title: { ar: "تقديم حفظ النفس عند الخطر", en: "Prioritizing safety in real danger" },
    },
    {
      short: { ar: "الصلاة", en: "Praying" },
      title: { ar: "الصلاة في الخوف بقدر الاستطاعة", en: "Prayer under fear as able" },
    },
    {
      short: { ar: "العمل", en: "Emergency" },
      title: { ar: "أحوال الطوارئ والإنقاذ", en: "Emergency care planning" },
    },
  ],
  "A-04": [
    {
      short: { ar: "المعنى", en: "Meaning" },
      title: { ar: "طلب السقيا بالدعاء أو الصلاة", en: "Seeking rain through dua or prayer" },
    },
    {
      short: { ar: "الصفة", en: "Prayer" },
      title: { ar: "صفة ركعتي الاستسقاء", en: "Two-rakah prayer format" },
    },
    {
      short: { ar: "الموعظة", en: "Sermon" },
      title: { ar: "الاستغفار والدعاء بعد الصلاة", en: "Reminder, repentance and dua" },
    },
  ],
  "A-05": [
    {
      short: { ar: "المواضع", en: "Places" },
      title: { ar: "مواضع السجود في المصحف", en: "Recognizing Quran prostration places" },
    },
    {
      short: { ar: "في الصلاة", en: "In prayer" },
      title: { ar: "سجود التلاوة مع الإمام", en: "Following the imam inside prayer" },
    },
    {
      short: { ar: "خارجها", en: "Outside" },
      title: { ar: "صفة السجود خارج الصلاة", en: "Recitation prostration outside prayer" },
    },
  ],
  "A-06": [
    {
      short: { ar: "الأسلوب", en: "Method" },
      title: { ar: "التعليم المتدرج والرفق بالطفل", en: "Calm, gentle step-by-step teaching" },
    },
    {
      short: { ar: "التدرج", en: "Pace" },
      title: { ar: "الوضوء والركعة على مراحل", en: "Teaching wudu and a rakah gradually" },
    },
    {
      short: { ar: "الحدود", en: "Care" },
      title: { ar: "الأحكام الخاصة والخصوصية", en: "Age sensitivity and safe limits" },
    },
  ],
  "A-07": [
    {
      short: { ar: "البداية", en: "First" },
      title: { ar: "تعلّم الفاتحة جملة جملة", en: "Learning sequence then al-Fatihah" },
    },
    {
      short: { ar: "الرخصة", en: "Interim" },
      title: { ar: "الذكر المؤقت أثناء التعلّم", en: "Interim remembrance while learning" },
    },
    {
      short: { ar: "الممارسة", en: "Practice" },
      title: { ar: "التكرار وطلب التصحيح", en: "Practising and seeking correction" },
    },
  ],
  "A-08": [
    {
      short: { ar: "الستر", en: "Covering" },
      title: { ar: "شروط الثوب الساتر للمرأة", en: "Opaque covering requirements" },
    },
    {
      short: { ar: "الجماعة", en: "Actions" },
      title: { ar: "أفعال الصلاة وصفوف النساء", en: "Shared movements and rows" },
    },
    {
      short: { ar: "الخصوصية", en: "Privacy" },
      title: { ar: "مراعاة الخصوصية في الدروس الخاصة", en: "Privacy and specialized lessons" },
    },
  ],
  "A-09": [
    {
      short: { ar: "الأفعال", en: "Actions" },
      title: { ar: "ما ينافي الخشوع ويبطل الصلاة", en: "Distractions vs speech and eating" },
    },
    {
      short: { ar: "الحركة", en: "Movement" },
      title: { ar: "الحركة اليسيرة لحاجة", en: "Necessary small movements vs fidgeting" },
    },
    {
      short: { ar: "الإصلاح", en: "Recovery" },
      title: { ar: "تفصيل العمد والنسيان والرجوع", en: "Distinguishing intention and recovery" },
    },
  ],
};

export function stepMetaFor(lesson: WorshipLesson, stepIndex: number): LocalizedStepMeta {
  const custom = WORSHIP_STEP_META[lesson.id]?.[stepIndex];
  if (custom) return custom;
  const num = stepIndex + 1;
  return {
    short: { ar: `${num}`, en: `${num}` },
    title: { ar: `الخطوة ${num}`, en: `Step ${num}` },
  };
}
