import type evidence from "../content/notificationEvidence.json";
import type { AppLanguage } from "../types";
import { translateDictionary } from "./index";

/** Owner-accepted Phase 3 editorial copy; full source text stays in notificationEvidence. */
const en = {
  prayerNow: "Time for {prayer} prayer",
  prayerNowAt: "Time for {prayer} prayer · {time}",
  prayerSoon: "{prayer} in {lead}",
  prayerSoonAt: "{prayer} in {lead} · {time}",
  minutes: "{count} minutes",
  minutesFew: "{count} minutes",
  benefits: {
    P1: "Fajr prayer is a means of Allah’s protection.",
    P2: "Learn about prayer after zawal, before obligatory Dhuhr.",
    P2b: "Learn about regularly observing the Dhuhr Sunnah.",
    P3: "Praying Fajr and Asr is a means of entering Paradise.",
    P4: "There is good in not delaying Maghrib until the stars intertwine.",
    P5: "Isha in congregation is like half a night’s vigil.",
    P5b: "Walking to mosques in darkness brings complete light on Resurrection Day.",
    R01: "Angels gather at the Fajr and Asr prayers.",
    Z1: "Read Sayyid al-Istighfar and learn about its virtue.",
    Z2: "Al-Ikhlas, Al-Falaq and An-Nas: three times, morning and evening.",
    Z3: "The last two verses of Al-Baqarah at night bring sufficiency.",
    R03: "Read the complete four-phrase remembrance, three times.",
    R04: "Subhan Allah wa bihamdihi: one hundred times, morning and evening.",
    R05: "At bedtime: tasbih 33, praise 33 and takbir 34.",
    T01: "Make dua in the last hour after Asr on Friday.",
    T02: "Use the last third of the night for dua and seeking forgiveness.",
    T04: "Send abundant blessings upon the Prophet ﷺ on Friday.",
    T05: "Reading Al-Kahf on Friday brings light between the two Fridays.",
    T06: "Tomorrow is an opportunity to fast if you wish and are able.",
  } satisfies Record<keyof typeof evidence, string>,
};

const ar: typeof en = {
  prayerNow: "حان وقت صلاة {prayer}",
  prayerNowAt: "حان وقت صلاة {prayer} · {time}",
  prayerSoon: "{prayer} بعد {lead}",
  prayerSoonAt: "{prayer} بعد {lead} · {time}",
  minutes: "{count} دقيقة",
  minutesFew: "{count} دقائق",
  benefits: {
    P1: "صلاة الفجر سبب لنيل حفظ الله.",
    P2: "تعرّف على فضل الصلاة بعد الزوال وقبل الظهر.",
    P2b: "تعرّف على فضل المحافظة على سنة الظهر.",
    P3: "صلاة الفجر والعصر من أسباب دخول الجنة.",
    P4: "من الخير ألّا يؤخَّر المغرب حتى تشتبك النجوم.",
    P5: "العشاء جماعةً كقيام نصف الليل.",
    P5b: "المشي للمساجد في الظلام سبب للنور التام يوم القيامة.",
    R01: "تجتمع الملائكة في صلاتَي الفجر والعصر.",
    Z1: "اقرأ سيد الاستغفار وتعرّف على فضله.",
    Z2: "الإخلاص والفلق والناس: ثلاث مرات صباحًا ومساءً.",
    Z3: "آخر آيتين من البقرة في الليل فيهما كفاية.",
    R03: "اقرأ الذكر الكامل ذا العبارات الأربع ثلاث مرات.",
    R04: "سبحان الله وبحمده: مائة مرة صباحًا ومساءً.",
    R05: "عند النوم: تسبيح ٣٣، وتحميد ٣٣، وتكبير ٣٤.",
    T01: "اغتنم الدعاء في آخر ساعة بعد عصر الجمعة.",
    T02: "اغتنم الثلث الأخير من الليل بالدعاء والاستغفار.",
    T04: "أكثر من الصلاة على النبي ﷺ يوم الجمعة.",
    T05: "قراءة الكهف يوم الجمعة سبب للنور بين الجمعتين.",
    T06: "غدًا فرصة للصيام لمن أراد واستطاع.",
  },
};

type PrayerNotificationKey = Exclude<keyof typeof en, "benefits"> | `benefits.${keyof typeof en.benefits}`;

export function prayerNotificationsT(
  language: AppLanguage,
  key: PrayerNotificationKey,
  replacements?: Record<string, string | number>,
) {
  return translateDictionary(language === "ar" ? ar : en, key, replacements);
}
