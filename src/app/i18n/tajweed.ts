import type { AppLanguage } from "../types";
import { translateDictionary } from "./index";

const copy = {
  en: {
    title: "Tajweed study",
    intro: "Choose a word to study the available rules. The Mushaf page stays unchanged.",
    choose: "Choose a word",
    loading: "Loading word study…",
    unavailable: "Word study is unavailable. You can keep reading the Quran.",
    retry: "Try again",
    coverage: "This study covers selected rules and words. Missing coverage does not mean that no rule applies.",
    missing: "No verified study entry is available for this word yet.",
    condition: "Condition from the source (Arabic)",
    source: "Sources and coverage",
    credit:
      "Tajweed Rule Corpus, Quranpedia · CC BY 4.0. Exact-word study projection and localized presentation by Azkarapp.",
    review:
      "Source comparison accepted by the app owner on 4 December 2026. Source review flags and conditional rulings are retained.",
    origin: "Original rule corpus",
    terms: "Reuse licence",
    stop: "When stopping here",
    join: "When joining to the next word",
    sourceContext: "Use the source condition below",
    ayn: "For ʿayn in these opening letters, the cited teaching path permits four or six counts; the longer form is preferred. Keep the chosen recitation path consistent.",
    context: "Read with its word context",
    saved: "This surah’s study is saved offline",
    visit: "Available for this visit",
    save: "Save surah study offline",
    remove: "Remove saved study",
    removeTitle: "Remove saved Tajweed study?",
    removeBody: "Only Tajweed study downloads are removed. Quran pages, Tafsir, bookmarks and progress are kept.",
    confirm: "Remove",
    keep: "Keep",
    saving: "Saving study…",
    errorSave: "Could not save study. You can keep reading here.",
    errorRemove: "Could not remove saved study. Try again.",
    nasal:
      "The named rule explains whether this sound is pronounced clearly, concealed or joined to the following letter, and whether nasalization is retained. The source condition identifies the applicable letters.",
    doubled: "A doubled nūn or mīm carries nasalization. The highlight identifies the source-matched sound.",
    qalqalah:
      "Qalqalah concerns a sākin letter from its five-letter group. Stopping and joining affect its application; follow the context shown here.",
    madd: "Lengthening depends on the madd letter and its following hamza or sukūn. Preserve the named type and recitation path rather than treating every highlighted letter alike.",
    arid: "This lengthening depends on a stop that makes the following final letter sākin. It does not apply merely because an ayah ends.",
    raa: "Rāʾ can be heavy or light according to its vowel and surrounding letters. The source condition below identifies this case and preserves permitted alternatives.",
    lam: "The lām in Allah’s name is heavy after fatḥah or ḍammah and light after kasrah. Joining context matters.",
    light: "The named rule concerns light pronunciation. Preserve the source’s conditions and exceptions.",
    leen: "A soft wāw or yāʾ is sākin and preceded by fatḥah. Its treatment in a stop depends on the recitation context.",
    relation:
      "This rule distinguishes clear pronunciation from assimilation when letters meet. Apply it with the exact letter relationship and context given by the source.",
  },
  ar: {
    title: "تعلّم التجويد",
    intro: "اختر كلمة لدراسة الأحكام المتاحة. تبقى صفحة المصحف كما هي.",
    choose: "اختر كلمة",
    loading: "جارٍ تحميل دراسة الكلمة…",
    unavailable: "دراسة الكلمة غير متاحة. يمكنك متابعة قراءة القرآن.",
    retry: "إعادة المحاولة",
    coverage: "تشمل الدراسة كلمات وأحكامًا محددة. عدم توفر شرح لا يعني عدم وجود حكم تجويدي.",
    missing: "لا يتوفر شرح مطابق لهذه الكلمة حاليًا.",
    condition: "شرط الحكم من المصدر",
    source: "المصادر ونطاق التغطية",
    credit: "قواعد التجويد، موسوعة القرآن — Quranpedia · CC BY 4.0. أضاف التطبيق مطابقة الكلمات والعرض التعليمي.",
    review: "اعتمد مالك التطبيق المقارنة بالمصادر في ٤ ديسمبر ٢٠٢٦. حُفظت ملاحظات المصدر والأحكام المشروطة.",
    origin: "مصدر القواعد الأصلي",
    terms: "ترخيص الاستخدام",
    stop: "عند الوقف هنا",
    join: "عند الوصل بالكلمة التالية",
    sourceContext: "يُراعى شرط المصدر أدناه",
    ayn: "لعين في هذه الفواتح التوسط أربع حركات أو الإشباع ست حركات في الطريق المذكور، والطول مقدّم. يُراعى التزام طريق القراءة.",
    context: "تُقرأ مع سياقها",
    saved: "دراسة هذه السورة محفوظة دون اتصال",
    visit: "متاحة لهذه الزيارة",
    save: "حفظ دراسة السورة دون اتصال",
    remove: "إزالة الدراسة المحفوظة",
    removeTitle: "إزالة دراسة التجويد المحفوظة؟",
    removeBody: "تُزال تنزيلات دراسة التجويد فقط. تبقى صفحات القرآن والتفسير والعلامات والتقدم محفوظة.",
    confirm: "إزالة",
    keep: "إبقاء",
    saving: "جارٍ حفظ الدراسة…",
    errorSave: "تعذّر حفظ الدراسة. يمكنك متابعة القراءة هنا.",
    errorRemove: "تعذّرت إزالة الدراسة المحفوظة. حاول مرة أخرى.",
    nasal:
      "يوضح الحكم إظهار الصوت أو إخفاءه أو إدغامه فيما بعده، مع بيان الغنة. يحدد شرط المصدر الحروف التي يتعلق بها الحكم.",
    doubled: "تُظهر الغنة في النون والميم المشددتين. يحدد التمييز الصوت المطابق للمصدر.",
    qalqalah: "تتعلق القلقلة بالحرف الساكن من حروفها الخمسة. يُراعى سياق الوقف والوصل المبين هنا.",
    madd: "يتعلق المد بحرف المد وما يليه من همز أو سكون. يُراعى نوعه وطريق القراءة، ولا تُسوّى جميع الحروف المميزة في الحكم.",
    arid: "يتعلق هذا المد بالوقف الذي يسكّن الحرف الأخير بعد حرف المد. لا يكفي انتهاء الآية وحده لإثبات الوقف.",
    raa: "تفخّم الراء أو ترقّق بحسب حركتها وما حولها من الحروف. يبين شرط المصدر الحالة مع حفظ الأوجه الجائزة.",
    lam: "تفخّم لام لفظ الجلالة بعد الفتح أو الضم، وترقّق بعد الكسر. يُراعى سياق الوصل.",
    light: "يتعلق الحكم بالترقيق، مع مراعاة شروط المصدر واستثناءاته.",
    leen: "الواو والياء اللينتان ساكنتان مفتوح ما قبلهما. يُراعى سياق الوقف عند بيان حكمهما.",
    relation: "يميز الحكم بين الإظهار والإدغام عند التقاء الحروف. تُراعى علاقة الحروف وشروط المصدر وسياق القراءة.",
  },
};
export function tajweedText(language: AppLanguage, key: keyof typeof copy.en) {
  return translateDictionary(copy[language], key);
}
export function tajweedPrinciple(id: string): keyof typeof copy.en {
  if (id.startsWith("madd-arid")) return "arid";
  if (id.startsWith("madd-")) return "madd";
  if (id.startsWith("qalqalah")) return "qalqalah";
  if (id.startsWith("raa-")) return "raa";
  if (id.startsWith("lam-jalalah")) return "lam";
  if (id.startsWith("leen-")) return "leen";
  if (id.startsWith("always-")) return "light";
  if (id.startsWith("noon-mushaddadah") || id.startsWith("meem-mushaddadah")) return "doubled";
  if (id.startsWith("mutamathilain")) return "relation";
  return "nasal";
}
