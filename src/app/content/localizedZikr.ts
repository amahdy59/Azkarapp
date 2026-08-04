import type { AppLanguage, Zikr } from "../types";

/**
 * Editorial Arabic summaries for the benefit field. Keeping these separate from
 * the source data makes it harder to accidentally present a translation as part
 * of the original zikr or hadith text.
 */
const ARABIC_BENEFITS: Readonly<Record<string, string>> = {
  "Reciting Surah Al-Kafirun before sleeping is a disavowal and immunity from shirk (polytheism).":
    "فضيلة سورة الكافرون\n• البراءة من الشرك: قراءة سورة الكافرون قبل النوم براءة من الشرك ومنافاة للكفر.",
  "Make it the last supplication before sleep. If you die that night, you die upon natural faith (al-Fitrah).":
    "الموت على الفطرة\n• الختام التام: اجعله آخر ما تقول قبل النوم؛ فإن متّ من ليلتك متّ على الفطرة.",
  "Recited 34 times before sleeping.":
    "تسبيح النوم (التكبير)\n• العدد المأثور: تُقال ٣٤ مرة قبل النوم إتمامًا للذكر الإلهي.",
  "Recited when lying down to sleep.": "أدعية مضجع النوم\n• السنة المأثورة: تُقال عند الاضطجاع للنوم في الليل.",
  "Completed to 100 with Tawhid following the 99 Tasbeehs.":
    "تمام المائة بالتوحيد\n• غفران الذنوب: تمام المائة بالتوحيد عقب التسبيحات التسع والتسعين.",
  "Protects against self-harm, Satan, and wronging others.":
    "الوقاية الشاملة\n• الحصن المنيع: حماية وتأمين من شر النفس والشيطان والظلم.",
  "Expresses gratitude for life, food, and shelter before sleep.":
    "شكر النعم عند النوم\n• الحمد والاعتراف: حمد وإقرار بنعم الحياة والطعام والإيواء قبل النوم.",
  "Recited 3 times with right hand under cheek.":
    "الهدي النبوي عند النوم\n• الصفة المأثورة: تُقال ٣ مرات مع وضع اليد اليمنى تحت الخد.",
  "Recited 33 times before sleeping.": "التسبيح والتحميد قبل النوم\n• العدد المأثور: تُقال ٣٣ مرة قبل النوم.",
  "Recited 33 times after obligatory prayer.":
    "الذكر عقب الصلاة المكتوبة\n• الأجر المأثور: تُقال ٣٣ مرة عقب كل صلاة مكتوبة.",
  "Standard supplication when sleeping.":
    "دعاء النوم الشامل\n• التفويض والتوكل: دعاء نبوي عند النوم يُستحب مواظبة المسلم عليه.",
  "Whoever recites the last two verses of Surah Al-Baqarah at night, they will suffice him.":
    "خاتمة سورة البقرة\n• الكفاية التامة: من قرأ الآيتين من آخر سورة البقرة في ليلة كفتاه.",
  "Surah Al-Mulk intercedes for its reciter until he is forgiven and protects against the torment of the grave.":
    "فضيلة سورة الملك\n• الشفاعة والنجاة: سورة الملك تشفع لصاحبها حتى يُغفر له، وتنجي من عذاب القبر.",
  "The Prophet ﷺ would not sleep until he recited Surah As-Sajdah and Surah Al-Mulk.":
    "سنة النبي ﷺ قبل النوم\n• الملازمة المباركة: كان النبي ﷺ لا ينام حتى يقرا سورتي السجدة والملك.",
  "Deep supplication for debt clearance and spiritual protection.":
    "قضاء الدين والحفظ\n• الدعاء الجامع: دعاء جامع لقضاء الدين وحفظ الروح والنفس.",
  "Whoever recites Ayat Al-Kursi after each obligatory prayer, nothing prevents him from entering Paradise except death.":
    "فضل آية الكرسي دبر الصلاة\n• دخول الجنة: من قرأ آية الكرسي دبر كل صلاة مكتوبة لم يمنعه من دخول الجنة إلا أن يموت.",
  "Whoever recites it when lying down to sleep, a guardian from Allah will remain with him and no devil will approach him until morning.":
    "فضل آية الكرسي عند النوم\n• حفظ الرحمن: من قرأها إذا أوى إلى فراشه لم يزل عليه من الله حافظ ولا يقربه شيطان حتى يصبح.",
  "Recited 33 times before sleeping (Hadith of Ali & Fatima).":
    "وصية النبي ﷺ لعلي وفاطمة\n• الذكر قبل النوم: تُقال ٣٣ مرة قبل النوم (وصية النبي ﷺ لعلي وفاطمة رضي الله عنهما).",
  "Gathers palms, blows lightly into them, recites the 3 Surahs, then wipes over as much of the body as possible. Repeated 3 times.":
    "صفة النفث والمسح قبل النوم\n• الهدي النبوي: يجمع كفيه وينفث فيهما فيقرأ المعوذات الثلاث ثم يمسح بهما ما استطاع من جسده، يفعل ذلك ثلاث مرات.",
  "Recited along with Al-Ikhlas and An-Nas before sleeping for complete protection. Repeated 3 times.":
    "تحصين الفلق قبل النوم\n• الحصن الشامل: تُقرأ مع سورتي الإخلاص والناس قبل النوم للتحصين الشامل، تُكرر ثلاث مرات.",
  "Recited along with Al-Ikhlas and Al-Falaq before sleeping for complete protection. Repeated 3 times.":
    "تحصين الناس قبل النوم\n• الحصن الشامل: تُقرأ مع سورتي الإخلاص والفلق قبل النوم للتحصين الشامل، تُكرر ثلاث مرات.",
  "Also appears in before-sleep adhkar.": "أذكار ما قبل النوم\n• التوثيق: يرد هذا الذكر أيضًا ضمن أذكار ما قبل النوم.",
  "Authentic/Hasan as cited by Hisn al-Muslim/Sunnah.com.":
    "صحة الحديث\n• التوثيق: صححه أو حسنه أهل العلم كما هو موثق في حصن المسلم.",
  "Authenticated by al-Albani in Sahih al-Targhib wa al-Tarhib as cited in Hisn al-Muslim/Sunnah.com.":
    "درجة الحديث\n• التوثيق: صححه الألباني في صحيح الترغيب والترهيب، كما هو موثق في حصن المسلم.",
  "Authenticated by al-Albani in Sahih al-Tirmidhi as cited in Hisn al-Muslim/Sunnah.com.":
    "درجة الحديث\n• التوثيق: صححه الألباني في صحيح الترمذي، كما هو موثق في حصن المسلم.",
  "Duplicate wording with HM-85; retained here because Hisn lists it in before-sleep chapter too.":
    "تكرار الذكر\n• الملاحظة: هذا النص مماثل للذكر رقم ٨٥، وأُبقي هنا لأن حصن المسلم أورده أيضًا في باب أذكار النوم.",
  "Full Arabic text appears in HM-75.": "ملاحظة النص\n• التوثيق: النص العربي الكامل وارد في الذكر رقم ٧٥.",
  "Full surah text not expanded to keep the workbook usable; recite from Qur’an.":
    "تلاوة السور\n• التوجيه: لم يُدرج نص السورتين كاملًا هنا؛ تُقرآن من المصحف الشريف.",
  "Full surah texts are already listed in morning/evening rows HM-76a/b/c.":
    "تلاوة المعوذات\n• التوجيه: نصوص السور كاملة موجودة في أذكار الصباح والمساء، في الأذكار ٧٦ أ، ب، ج.",
  "Full verses are al-Baqarah 2:285-286.":
    "خاتمة البقرة\n• التوثيق: الآيتان الكاملتان هما خاتمة سورة البقرة (٢:٢٨٥–٢٨٦).",
  "Hasan according to al-Albani as cited in Hisn al-Muslim/Sunnah.com.":
    "درجة الحديث\n• التوثيق: حسنه الألباني كما هو موثق في حصن المسلم.",
  "Hasan according to Ibn Baz as cited in Hisn al-Muslim/Sunnah.com.":
    "درجة الحديث\n• التوثيق: حسنه الشيخ ابن باز كما هو موثق في حصن المسلم.",
  "Hasan chain according to Ibn al-Qayyim as cited in Hisn al-Muslim/Sunnah.com.":
    "إسناد الحديث\n• التوثيق: إسناده حسن عند ابن القيم كما هو موثق في حصن المسلم.",
  "Hasan/Sahih as cited by Hisn al-Muslim/Sunnah.com.":
    "درجة الحديث\n• التوثيق: ورد بإسناد حسن أو صحيح كما هو موثق في حصن المسلم.",
  "Hisn notes: recite 100 times during the day.":
    "العدد اليومي\n• السنة المأثورة: يُقال مائة مرة خلال اليوم كما ورد في حصن المسلم.",
  "Included as the opening item of the morning/evening chapter.":
    "افتتاحية الباب\n• الملاحظة: ورد هذا الذكر في افتتاح باب أذكار الصباح والمساء.",
  "Included in Hisn al-Muslim; grading not displayed on the Sunnah.com page.":
    "التوثيق الحديثي\n• الملاحظة: أورده حصن المسلم، ولا تظهر درجة الحديث في صفحة المصدر.",
  "Make it the last supplication before sleep when possible.":
    "ختام أدعية النوم\n• الاستحباب: يُستحب أن يكون هذا الدعاء آخر ما يُقال قبل النوم عند الاستطاعة.",
  "One chain reliable (Jayyid) as cited by Hisn al-Muslim/Sunnah.com.":
    "إسناد الحديث\n• التوثيق: أحد أسانيده جيد كما هو موثق في حصن المسلم.",
  "Recited together with al-Falaq and an-Nas three times each.":
    "قراءة المعوذات\n• السنة المأثورة: تُقرأ سورة الإخلاص مع سورتي الفلق والناس ثلاث مرات لكل سورة.",
  "Recited together with al-Ikhlas and al-Falaq three times each.":
    "قراءة المعوذات\n• السنة المأثورة: تُقرأ سورة الناس مع سورتي الإخلاص والفلق ثلاث مرات لكل سورة.",
  "Recited together with al-Ikhlas and an-Nas three times each.":
    "قراءة المعوذات\n• السنة المأثورة: تُقرأ سورة الفلق مع سورتي الإخلاص والناس ثلاث مرات لكل سورة.",
  "Reported as accepted/authentic in cited sources; grading noted by Hisn al-Muslim/Sunnah.com.":
    "درجة الحديث\n• التوثيق: ورد مقبولًا أو صحيحًا في المصادر المذكورة، وبيّن حصن المسلم درجته.",
  "Sahih al-Bukhari and Sahih Muslim.": "التخريج\n• التوثيق: رواه البخاري ومسلم في صحيحيهما.",
  "Sahih al-Bukhari.": "التخريج\n• التوثيق: رواه البخاري في صحيحه.",
  "Sahih Muslim.": "التخريج\n• التوثيق: رواه مسلم في صحيحه.",
  "Sahih/Hasan as cited by Hisn al-Muslim/Sunnah.com.":
    "درجة الحديث\n• التوثيق: ورد بإسناد صحيح أو حسن كما هو موثق في حصن المسلم.",
  "Same wording as HM-92 but with 100 count.":
    "ملاحظة العدد\n• التوثيق: نصه مماثل للذكر رقم ٩٢، لكن العدد هنا مائة مرة.",
  "Same wording as HM-93 but different count and virtue.":
    "ملاحظة العدد والفضل\n• التوثيق: نصه مماثل للذكر رقم ٩٣، مع اختلاف العدد والفضل الوارد.",
  "Use evening wording in the evening row.": "صيغة الذكر\n• التوجيه: تُستخدم صيغة المساء عند قراءته في المساء.",
  "Use the evening wording in the evening row.": "صيغة الذكر\n• التوجيه: تُستخدم صيغة المساء عند قراءته في المساء.",
  "Whoever says this will be forgiven, and if he supplicates Allah, his prayer will be answered; if he performs ablution and prays, his prayer will be accepted.":
    "فضل الذكر عند الاستيقاظ\n• مغفرة وإجابة: من قاله غُفر له، وإن دعا استُجيب له، وإن توضأ وصلى قُبلت صلاته.",
  "When you say this, it will be said to you: 'You are guided, defended and protected.' The devil will go far away from you.":
    "فضل الخروج من المنزل\n• الهداية والكفاية: من قاله يقال له: هديت وكفيت ووقيت، ويتنحى عنه الشيطان.",
  "To be said upon entering the home. The person should then greet his family.":
    "أدعية دخول المنزل\n• السنة المأثورة: يُقال عند الدخول إلى المنزل، ثم يُسلّم على أهله.",
  "Upon entering the mosque. He will be protected from Satan for the rest of the day.":
    "فضل دخول المسجد\n• العصمة يوم كامل: يُقال عند دخول المسجد، ويُعصم من الشيطان سائر اليوم.",
  "To be said upon leaving the mosque.":
    "أدعية الخروج من المسجد\n• السنة المأثورة: يُقال عند الخروج من المسجد طلبًا لفضل الله.",
  "To be said immediately after concluding the prayer.":
    "الذكر عقب الصلاة\n• السنة المأثورة: يُقال فور الانتهاء من الصلاة المكتوبة.",
  "Reported by Al-Bukhari to be said after every obligatory prayer.":
    "الذكر عقب الصلاة\n• التوثيق: رواه البخاري، ويُقال دبر كل صلاة مكتوبة.",
  "Said before entering the restroom.":
    "أدعية الخلاء\n• السنة المأثورة: يُقال قبل دخول الخلاء للاستعاذة من الخبث والخبائث.",
  "Recited before entering the toilet.": "أدعية الخلاء\n• السنة المأثورة: يُقال قبل دخول الخلاء.",
  "Said upon exiting the restroom.": "أدعية الخلاء\n• السنة المأثورة: يُقال عند الخروج من الخلاء طلبًا للمغفرة.",
  "Recited upon leaving the toilet.": "أدعية الخلاء\n• السنة المأثورة: يُقال عند الخروج من الخلاء.",
  "Recited after completing wudu — opens all eight gates of Paradise.":
    "فضل الذكر عقب الوضوء\n• أبواب الجنة: يُقال بعد تمام الوضوء، وتُفتح له أبواب الجنة الثمانية.",
  "Recited after wudu.": "أدعية الطهارة\n• السنة المأثورة: يُقال بعد الانتهاء من الوضوء.",
  "Recited before eating.": "آداب الطعام\n• التسمية: يُقال قبل تناول الطعام بركةً وتسميةً لله.",
  "Recited if forgotten at the start of eating.":
    "التسمية أثناء الطعام\n• التدارك: يُقال عند نسيان التسمية في أول الطعام.",
  "Recited after eating.": "شكر النعمة عقب الطعام\n• الحمد: يُقال بعد الانتهاء من الطعام حمدًا لله على نعمه.",
  "Recited after completing a meal.": "شكر النعمة عقب الطعام\n• الحمد والمغفرة: يُقال عقب الفراغ من الطعام.",
  "Recited when served food.": "آداب الطعام\n• الدعاء بالبركة: دعاء يُقال عند تقديم الطعام.",
  "Dua for the host who served food/drink.": "الدعاء للمضيف\n• الإحسان للمحسن: دعاء للمضيف الذي قدم الطعام أو الشراب.",
  "Recited when hosted for Iftar or a meal.":
    "دعاء الصائم والمستضاف\n• البركة والرحمة: دعاء يُقال عند الإفطار أو الاستضافة للطعام.",
  "Said when wearing a garment.": "أدعية اللباس\n• شكر النعمة: يُقال عند لبس الثوب.",
  "Said when putting on a new garment.": "أدعية اللباس الجديد\n• البركة والحمد: يُقال عند لبس الثوب الجديد.",
  "Said to someone wearing a new garment.": "التبريك باللباس الجديد\n• الدعاء للمسلم: يُقال لمن لبس ثوبًا جديدًا.",
  "Said before undressing to shield from jinn.":
    "الستر عند خلع الثوب\n• الوقاية: يُقال عند خلع الثوب للحجاب عن أعين الجن.",
  "Recited when mounting a vehicle and setting out on a journey — all three phrases from the same narration of Ibn ʿUmar.":
    "دعاء ركوب الدابة والسفر\n• السنة الجامعة: يُقال عند ركوب الدابة والشروع في السفر — والعبارات الثلاث مروية في حديث ابن عمر.",
  "Recited when returning from travel — both phrases narrated from Ibn ʿUmar and Anas ibn Mālik.":
    "دعاء العودة من السفر\n• السنة المأثورة: يُقال عند الرجوع من السفر — والجملتان مرويتان عن ابن عمر وأنس بن مالك رضي الله عنهم.",
  "Recited when mounting a vehicle.": "أدعية الركوب\n• التسبيح والحمد: يُقال عند ركوب الدابة أو الوسيلة.",
  "Recited when setting out on travel.": "أدعية السفر\n• السنة المأثورة: يُقال عند الشروع في السفر.",
  "Recited when setting out.": "أدعية السفر\n• السنة المأثورة: يُقال عند الانطلاق في الرحلة.",
  "Recited when returning from travel.": "أدعية القفول\n• التوبة والحمد: يُقال عند الرجوع من السفر.",
  "Recited upon returning from travel.": "أدعية القفول\n• التوبة والحمد: يُقال عند القفول والرجوع من السفر.",
  "Recited upon entering a town or city.":
    "دعاء دخول البلدة\n• طلب خيرها والتعوذ من شرها: يُقال عند دخول القرية أو البلدة.",
  "Recited when entering a town, city, or new destination.":
    "دعاء دخول القرية أو المدينة\n• السلامة والخير: يُقال عند دخول القرية أو المدينة أو البلدة.",
  "Recited when mounting a transport and setting out on travel — full supplication from Sahih Muslim.":
    "دعاء السفر الجامع\n• السنة الصحيحة: يُقال عند ركوب المركب والشروع في السفر — الذكر الكامل من صحيح مسلم.",
  "Recited when returning from travel to home or city.":
    "دعاء الرجوع إلى الوطن\n• الحمد والثناء: يُقال عند القفول والرجوع من السفر إلى البلد أو المنزل.",
  "Recited upon entering a village or town.": "دعاء دخول القرية\n• الخير والسلامة: يُقال عند دخول القرية أو المدينة.",
  "Comprehensive refuge against grief, debt, and hardship.":
    "الاستعاذة من الهم والدين\n• التعوذ الجامع: تعوذ جامع من الهم والحزن والدين والغلَبَة.",
  "No Muslim supplicates with this in any distress except that Allah relieves him.":
    "فضل دعاء ذي النون\n• استجابة الدعاء: ما دعا بها رجل مسلم في شيء قط إلا استجاب الله له.",
  "Remedy during severe emotional or spiritual distress.":
    "دواء الشدة والكرب\n• الشكوى واللجوء: دواء وشكوى عند الشدة والكرب.",
  "Dua of the distressed person.": "دعوة المكروب\n• طلب الإغاثة: دعوة المكروب المستجابة لإصلاح الشأن.",
  "Recited 7 times; Allah will suffice him in whatever grieves him.":
    "الكفاية من الهموم\n• الفضل العظيم: يُقال ٧ مرات؛ كفاه الله ما أهمه من أمر الدنيا والآخرة.",
  "Removes anxiety and replaces sorrow with joy.":
    "تبديل الحزن فرجًا\n• ثمرة الدعاء: يُذهب الله همه وحزنه وأبدله مكانه فرجًا وفرحًا.",
  "Place hand on painful area and repeat 7 times.":
    "رقية الجسد والموجوع\n• الصفة المأثورة: يضع يده على الذي يلمس من جسده ويقولها ٧ مرات.",
  "Ruqyah dua for visiting a sick person.": "دعاء عيادة المريض\n• السنة المأثورة: دعاء الرقية عند عيادة المريض.",
  "Prophetic ruqyah for healing and protection.":
    "الرقية النبوية الشافية\n• الحفظ والشفاء: رقية نبوية مباركة للشفاء والحفظ.",
  "Recited 7 times when visiting the sick.": "دعاء عيادة المريض\n• رجاء الشفاء: يُقال ٧ مرات عند عيادة المريض.",
  "Prophetic practice before sleep or when feeling ill.":
    "الهدي النبوي للشفاء\n• التداوي بالرقية: من هدي النبي ﷺ قبل النوم وعند الشكوى.",
  "Ruqyah Jibril recited for the Prophet ﷺ.":
    "رقية جبريل عليه السلام\n• الشفاء التام: رقية جبريل عليه السلام للنبي ﷺ من كل شر ومرض.",
  "Complete Islamic greeting earning 30 rewards.":
    "فضل السلام التام\n• الثواب المكتمل: السلام الإسلامي التام برصيد ثلاثين حسنة.",
  "Complete response to Islamic greeting.": "إفشاء السلام\n• السنة المأثورة: الرد التام على السلام الإسلامي.",
  "Obligatory response when a brother praises Allah after sneezing.":
    "تشميت العاطس\n• حق المسلم: دعاء تشميت العاطس إذا حمد الله.",
  "Sneezer's response to 'Yarhamukallah'.":
    "رد العاطس\n• السنة المأثورة: رد العاطس على من شمّته بالهداية وإصلاح البال.",
  "Best expression of gratitude to someone doing a favor.":
    "أبلغ الثناء\n• أداء المعروف: أبلغ الثناء والنعماء لمن أدى معروفًا.",
  "Prophetic supplication of blessing for a Muslim.": "الدعاء بالبركة\n• السنة المأثورة: دعاء نبوي بالبركة للمسلم.",
  "Dua for a newly married couple.": "دعاء التبريك للمتزوج\n• السنة المأثورة: دعاء للمتزوج بالبركة والخير.",
  "Recited upon experiencing a calamity or loss.":
    "دعاء الاسترجاع\n• الصبر والإخلاف: يُقال عند المصيبة أو الفقد لتخليف الخير.",
  "Dua upon visiting or hearing of a deceased Muslim.":
    "دعاء التعزية والإسترجاع\n• السنة المأثورة: دعاء الاسترجاع للميت والتعزية.",
  "Recited when strong winds blow.": "دعاء هبوب الريح\n• السنة المأثورة: يُقال عند هبوب الريح الشديدة.",
  "Recited when rain starts falling.": "دعاء نزول المطر\n• Nفع المطر: يُقال عند نزول المطر طلبًا للبركة.",
  "Recited after rain stops.": "دعاء الفراغ من المطر\n• نسبة الفضل: يُقال بعد انقطاع المطر وانقضائه.",
  "Recited upon hearing thunder.": "دعاء سماع الرعد\n• التسبيح والتعظيم: يُقال عند سماع الرعد.",
  "Recited upon sighting the new crescent moon.": "دعاء رؤية الهلال\n• السنة المأثورة: يُقال عند رؤية الهلال.",
  "Recited during eclipse prayer.": "دعاء صلاة الكسوف\n• السنة المأثورة: يُقال أثناء صلاة الكسوف والخسوف.",
  "Prophetic supplication for divine guidance and firmness.":
    "دعاء الثبات على الدين\n• الهداية واليقين: دعاء نبوي للثبات والهداية على الدين.",
  "100 times daily — equals freeing 10 slaves, grants 100 good deeds, erases 100 sins, shields from Shaytan.":
    "فضل التهليل مائة مرة\n• الفضل العظيم: يُقال مائة مرة يوميًا؛ تعدل عتق عشر رقاب، وتُكتب له مائة حسنة، وتُمحى عنه مائة سيئة، وحرز من الشيطان.",
  "Forgives sins even if they are as abundant as the foam of the sea.":
    "مغفرة الخطايا\n• الفضل العظيم: تُحط بها الخطايا وإن كانت مثل زبد البحر.",
  "Two phrases light on the tongue, heavy on the balance, beloved to the Most Merciful.":
    "فضل كلمتا التسبيح\n• الثقل في الميزان: كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن.",
  "Most comprehensive plea for protection in life and the afterlife.":
    "سؤال العافية الشامل\n• الدعاء الجامع: أعظم دعاء جامع للعافية في الدنيا والآخرة.",
  "A treasure from the treasures of Paradise.": "فضل الحوقلة\n• الكنز الأخروي: كنز من كنز الجنة.",
  "Gathers all goodness of this life and the next.": "الدعاء الجامع\n• الخير المكتمل: دعاء يجمع خيرَي الدنيا والآخرة.",
  "The Master Supplication for Forgiveness. Whoever recites it with conviction during day or night and dies will enter Paradise.":
    "فضل سيد الاستغفار\n• دخول الجنة: سيد الاستغفار؛ من قاله موقنًا به فمات من يومه أو ليلته دخل الجنة.",
  "Whoever recites it 3 times, nothing will harm him.":
    "التحصين باسم الله\n• السلامة التامة: من قاله ثلاث مرات لم يضره شيء.",
  "To be said before eating.": "آداب الطعام\n• التسمية: يُقال قبل الطعام.",
  "Whoever says this after eating, his previous sins will be forgiven.":
    "فضل الحمد عقب الطعام\n• غفران الذنوب: من قاله بعد طعامه غُفر له ما تقدم من ذنبه.",
  "Supplication during purification.": "أدعية الطهارة\n• السنة المأثورة: دعاء يُقال أثناء الطهارة.",
  "Supplication upon completing wudu.": "الذكر عقب الوضوء\n• السنة المأثورة: دعاء يُقال عقب الفراغ من الوضوء.",
  "Supplication after wudu.": "أدعية الوضوء\n• السنة المأثورة: دعاء يُقال بعد الوضوء.",
  "Supplication when putting on clothes.": "أدعية اللباس\n• شكر النعمة: دعاء يُقال عند لبس الثوب.",
  "Supplication when undressing.": "الستر عند خلع الثوب\n• السنة المأثورة: دعاء يُقال عند خلع الثوب.",
  "Supplication for wearing new clothes.": "أدعية الثوب الجديد\n• البركة والحمد: دعاء لبس الثوب الجديد.",
  "Supplication congratulated to one wearing new clothes.":
    "التبريك بالثوب الجديد\n• السنة المأثورة: دعاء يُقال لمن لبس ثوبًا جديدًا.",
  "Supplication when boarding a vehicle or starting a journey.":
    "أدعية ركوب المركب والسفر\n• السنة المأثورة: دعاء ركوب الدابة أو الشروع في السفر.",
  "Supplication during travel.": "أدعية المسافر\n• السنة المأثورة: دعاء يُقال أثناء السفر.",
  "Supplication upon returning from a journey.":
    "أدعية الرجوع من السفر\n• السنة المأثورة: دعاء يُقال عند الرجوع من السفر.",
  "Supplication during times of distress or hardship.": "أدعية الكرب والشدة\n• اللجوء لله: دعاء الكرب والشدة.",
  "Supplication in times of severe anxiety or distress.": "أدعية الهم والحزن\n• تفريج الكرب: دعاء الهم والحزن والغم.",
  "Supplication when faced with an obstacle or difficult matter.":
    "تيسير الصعاب\n• التوكل والرجاء: دعاء تيسير الأمور الصعبة.",
  "Supplication for relief from debt and anxiety.": "قضاء الدين وتفريج الهم\n• الدعاء النبوي: دعاء قضاء الدين والهم.",
  "Supplication when visiting the sick.": "دعاء عيادة المريض\n• رجاء العافية: دعاء عيادة المريض.",
  "Supplication of Ruqyah for healing.": "الرقية الشرعية\n• الشفاء والتأمين: دعاء الرقية الشرعية للشفاء.",
  "Ruqyah supplication for healing.": "الرقية الشرعية\n• طلب الشفاء: دعاء الرقية الشرعية للشفاء.",
  "Supplication when experiencing bodily pain.":
    "دعاء وجع الجسد\n• الرقية الذاتية: دعاء يُقال عند الشعور بوجع في الجسد.",
  "Supplication when visiting graves.": "دعاء زيارة القبور\n• السلام والدعاء للأموات: دعاء زيارة القبور.",
  "Supplication upon greeting another Muslim.": "إفشاء السلام\n• الرد التام: دعاء رد السلام والتفشية.",
  "Supplication when thanking someone for a favor.": "أداء المعروف\n• إجزال الثناء: دعاء يُقال لمن صنع إليك معروفًا.",
  "Supplication when sneezed and thanked.": "تشميت العاطس\n• الدعاء بالهداية: دعاء تشميت العاطس.",
  "Supplication upon seeing rain.": "دعاء نزول المطر\n• Nفع الغيث: دعاء يُقال عند نزول المطر.",
  "Supplication when hearing thunder.": "دعاء سماع الرعد\n• التسبيح والتعظيم: دعاء سماع الرعد.",
  "Supplication during strong winds.": "دعاء هبوب الريح\n• طلب الخير: دعاء هبوب الريح.",
  "Supplication upon seeing the new crescent moon.": "دعاء رؤية الهلال\n• طلب الأمن والإيمان: دعاء رؤية الهلال.",
  "Supplication when entering a market.": "دعاء دخول السوق\n• الذكر العظيم في غفلة الناس: دعاء دخول السوق.",
  "Supplication before starting a gathering.": "افتتاح المجلس\n• ذكر الله: دعاء البدء في المجلس.",
  "Kaffarat al-Majlis (expiation for a gathering).": "كفارة المجلس\n• محو اللغو: دعاء كفارة المجلس.",
  "Recited 10 times after Fajr and Maghrib before speaking; grants 10 good deeds, erases 10 sins, raises 10 degrees, and protects from Satan and harm.":
    "فضل الذكر عقب الفجر والمغرب\n• الأجر المأثور: تُقال ١٠ مرات عقب صلاتي الفجر والمغرب قبل أن يتكلم؛ تُكتب له بها عشر حسنات، وتُمحى عنه عشر سيئات، وتُرفع له عشر درجات، وتكون له حرزاً من كل مكروه وحرساً من الشيطان.",
  "Recited 7 times after Fajr and Maghrib before speaking; grants protection and immunity from the Hellfire.":
    "الاستجارة من النار\n• الحماية الربانية: تُقال ٧ مرات قبل أن يتكلم عقب صلاتي الفجر والمغرب؛ موجبة للحماية والجوار من النار.",
};

const ARABIC_CITATION_NAMES: ReadonlyArray<readonly [string, string]> = [
  ["An-Nasa’i Amal al-Yawm wa al-Laylah", "النسائي، عمل اليوم والليلة"],
  ["Haythami Majmaʿ az-Zawa’id", "الهيثمي، مجمع الزوائد"],
  ["Sahih al-Jamiʿ", "صحيح الجامع"],
  ["Al-Adab al-Mufrad", "الأدب المفرد"],
  ["Hisn al-Muslim", "حصن المسلم"],
  ["Ibn as-Sunni", "ابن السني"],
  ["Ibn al-Sunni", "ابن السني"],
  ["At-Tabarani", "الطبراني"],
  ["Jami' at-Tirmidhi", "جامع الترمذي"],
  ["At-Tirmidhi", "الترمذي"],
  ["Sunan an-Nasa'i", "سنن النسائي"],
  ["Sunan an-Nasa’i", "سنن النسائي"],
  ["An-Nasa'i", "النسائي"],
  ["An-Nasa’i", "النسائي"],
  ["al-Kubra", "الكبرى"],
  ["Sahih al-Bukhari", "صحيح البخاري"],
  ["Al-Bukhari", "البخاري"],
  ["Sahih Muslim", "صحيح مسلم"],
  ["Sunan Abu Dawud", "سنن أبي داود"],
  ["Abu Dawud", "أبو داود"],
  ["Sunan Ibn Majah", "سنن ابن ماجه"],
  ["Ibn Majah", "ابن ماجه"],
  ["Ibn Hibban", "ابن حبان"],
  ["Al-Albani", "الألباني"],
  ["Mustadrak al-Hakim", "مستدرك الحاكم"],
  ["al-Hakim", "الحاكم"],
  ["Al-Hakim", "الحاكم"],
  ["Muwatta Imam Malik", "موطأ الإمام مالك"],
  ["Musnad Ahmad", "مسند أحمد"],
  ["Qur’an", "القرآن الكريم"],
  ["Quran", "القرآن الكريم"],
  ["Muslim", "مسلم"],
  ["Ahmad", "أحمد"],
  ["Various Sahih narrations.", "أحاديث صحيحة متفرقة."],
  ["Various Sahih narrations", "أحاديث صحيحة متفرقة"],
  ["Sahih", "صحيح"],
  ["Hasan", "حسن"],
];

const ARABIC_BENEFITS_BY_ID: Readonly<Record<string, string>> = {
  "m-hm-75": "حفظ من الجن بإذن الله حتى المساء.",
  "e-hm-75": "حفظ من الجن بإذن الله حتى الصباح.",
  "m-hm-79": "من قاله موقنًا به ثم مات في يومه كان من أهل الجنة.",
  "e-hm-79": "من قاله موقنًا به ثم مات في ليلته كان من أهل الجنة.",
  "m-hm-82": "دعاء نبوي لعافية البدن والسمع والبصر، يقال ثلاث مرات.",
  "e-hm-82": "دعاء نبوي لعافية البدن والسمع والبصر، يقال ثلاث مرات.",
  "m-hm-83": "إعلان قرآني موجز للتوكل على الله وحده.",
  "e-hm-83": "إعلان قرآني موجز للتوكل على الله وحده.",
  "m-hm-84": "سؤال جامع للعفو والعافية والحفظ.",
  "e-hm-84": "سؤال جامع للعفو والعافية والحفظ.",
  "m-hm-86": "يقال ثلاث مرات؛ فلا يضره شيء بإذن الله.",
  "e-hm-86": "يقال ثلاث مرات؛ فلا يضره شيء بإذن الله.",
  "m-hm-87": "يقال ثلاث مرات إقرارًا بالرضا بالله والإسلام ومحمد ﷺ.",
  "e-hm-87": "يقال ثلاث مرات إقرارًا بالرضا بالله والإسلام ومحمد ﷺ.",
  "m-hm-88": "استغاثة بالله لإصلاح الشأن كله وألا يكل العبد إلى نفسه.",
  "e-hm-88": "استغاثة بالله لإصلاح الشأن كله وألا يكل العبد إلى نفسه.",
  "m-hm-91": "يقال مائة مرة؛ فتحط الخطايا وإن كانت مثل زبد البحر.",
  "e-hm-91": "يقال مائة مرة؛ فتحط الخطايا وإن كانت مثل زبد البحر.",
  "m-hm-94": "ثلاث مرات تعدل ذكرًا طويلًا من أول النهار.",
  "m-hm-95": "سؤال بعد الفجر للعلم النافع والرزق الطيب والعمل المتقبل.",
  "m-hm-97": "يقال ثلاث مرات مساءً للحفظ من السم في تلك الليلة.",
  "e-hm-97": "يقال ثلاث مرات مساءً للحفظ من السم في تلك الليلة.",
  "e-hm-77e": "كان النبي ﷺ يقول هذا الذكر إذا أمسى.",
  "e-hm-78e": "ذكر نبوي يقر بأن الحياة والموت والمصير إلى الله.",
  "e-hm-80e": "يقال أربع مرات مساءً؛ وقد ورد أنه سبب للعتق من النار.",
  "e-hm-81e": "يقال مساءً شكرًا لنعم الليل.",
  "e-hm-89e": "سؤال جامع لخير الليلة والاستعاذة من شرها.",
  "e-hm-90e": "شهادة مسائية بالإيمان بالله ودين الإسلام.",
  "m-hm-98": "عشر صلوات على النبي ﷺ صباحًا؛ ورد أنها سبب لنيل شفاعته.",
  "e-hm-98": "عشر صلوات على النبي ﷺ مساءً؛ ورد أنها سبب لنيل شفاعته.",
  "da-ref-5": "إعلان قرآني بأن الله وحده الكافي والمستحق للتوكل.",
  "ne-ref-6": "الهدي الصحيح عند الكسوف: الدعاء والتكبير والصلاة والصدقة.",
  "s-hm-110a": "وردت قراءة السجدة والملك قبل النوم، وقد اختلف العلماء في درجة الحديث.",
  "s-hm-110b": "تشفع هذه السورة ذات الثلاثين آية لصاحبها حتى يغفر له.",
};

function formatArabicCitationNumerals(value: string) {
  return value.replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)] ?? digit);
}

export function getLocalizedZikrBenefit(zikr: Zikr, language: AppLanguage) {
  if (language === "en") {
    return zikr.benefit;
  }

  return (
    zikr.benefitArabic ??
    ARABIC_BENEFITS_BY_ID[zikr.id] ??
    ARABIC_BENEFITS[zikr.benefit] ??
    "وردت فائدة هذا الذكر في المصدر المذكور أدناه."
  );
}

export function getLocalizedSourceReference(zikr: Zikr, language: AppLanguage) {
  if (language === "en") {
    return zikr.sourceReference;
  }

  if (zikr.sourceReferenceArabic) {
    return zikr.sourceReferenceArabic;
  }

  let localized = zikr.sourceReference
    .replace(/(\d+)a\b/g, "$1أ")
    .replace(/\bno\.\s*/g, "رقم ")
    .replace(/\bin\b/g, "في")
    .replace(/\band\b/g, "و");
  for (const [englishName, arabicName] of ARABIC_CITATION_NAMES) {
    localized = localized.replaceAll(englishName, arabicName);
  }

  localized = localized.replaceAll(";", "؛").replaceAll(",", "،");

  return formatArabicCitationNumerals(localized);
}

const ARABIC_PREFERRED_TIMING: Readonly<Record<string, string>> = {
  "Friday.": "يوم الجمعة.",
  "Morning: after Fajr until sunrise. Evening: after ‘Asr until sunset as a strong recommended dhikr sitting.":
    "تُقال في الصباح عقب صلاة الفجر حتى طلوع الشمس، وفي المساء عقب صلاة العصر حتى غروب الشمس.",
  "Morning after Fajr; evening after ‘Asr/sunset window.":
    "تُقال في الصباح بعد الفجر، وفي المساء بعد العصر وقبل الغروب.",
  "Recited 10 times after Fajr and Maghrib prayers; once after Dhuhr, 'Asr, and 'Isha.":
    "تُقال ١٠ مرات عقب صلاتي الفجر والمغرب، ومرة واحدة عقب الظهر والعصر والعشاء.",
  "Recited 3 times each after Fajr and Maghrib; once after Dhuhr, 'Asr, and 'Isha.":
    "تُقرأ ٣ مرات لكل سورة عقب صلاتي الفجر والمغرب، ومرة واحدة عقب الظهر والعصر والعشاء.",
  "Recited immediately after concluding any obligatory prayer.": "تُقال فور الانتهاء من الصلاة المكتوبة.",
  "Recited immediately after the 3 Istighfars following obligatory prayer.":
    "تُقال عقب الاستغفار الثلاثي دبر الصلاة المكتوبة.",
  "Advised by the Prophet ﷺ to recite after every obligatory prayer.": "وصية نبوية مباركة بالقراءة عقب كل صلاة مكتوبة.",
  "Recited 33 times each, followed by Tawhid, after every obligatory prayer.":
    "تُسبح وتُحمد وتُكبر ٣٣ مرة لكل منها، وتُختم بالتوهيد عقب كل صلاة مكتوبة.",
  "Recited after every obligatory prayer. Guaranteed entry to Paradise.":
    "تُقرأ عقب كل صلاة مكتوبة؛ حرز وأمان وموجبة للجنة.",
  "Recited before sleeping.": "تُقال عند الاضطجاع وقبل النوم.",
  "Recited upon waking up.": "تُقال فور الاستيقاظ من النوم.",
  "Recited when leaving the home.": "تُقال عند الخروج من المنزل.",
  "Recited when entering the home.": "تُقال عند دخول المنزل.",
  "Recited when walking to or entering the mosque.": "تُقال عند المشي إلى المسجد أو دخوله.",
  "Recited when exiting the mosque.": "تُقال عند الخروج من المسجد.",
  "Recited after completing wudu.": "تُقال عقب الفراغ من الوضوء.",
  "Recited before eating.": "تُقال قبل البدء في تناول الطعام.",
  "Recited after eating.": "تُقال عقب الانتهاء من الطعام.",
  "Recited when putting on clothes.": "تُقال عند لبس الثوب.",
  "Recited when setting out on a journey.": "تُقال عند الشروع في السفر.",
  "Recited in times of distress or anxiety.": "تُقال عند الكرب والهم والشدة.",
  "Recited when visiting a sick person.": "تُقال عند عيادة المريض.",
  "Recited upon seeing rain or hearing thunder.": "تُقال عند نزول المطر أو سماع الرعد.",
  "Upon rising in the morning; can be recited any time during the day.":
    "تُقال عند الاستيقاظ في الصباح، ويمكن قراءتها في أي وقت خلال اليوم.",
  "Upon rising in the morning.": "تُقال عند الاستيقاظ في الصباح.",
  "After Fajr / upon rising in the morning.": "تُقال بعد صلاة الفجر أو عند الاستيقاظ صباحاً.",
  "During the day; suitable to include in morning/evening routine.": "تُقال خلال اليوم؛ وتناسب أذكار الصباح والمساء.",
  "Morning and evening.": "تُقال في الصباح والمساء.",
  "Recited 10 times after Fajr and 10 times after Maghrib.": "تُقال ١٠ مرات بعد صلاة الفجر و١٠ مرات بعد صلاة المغرب.",
  "Recited 7 times after Fajr and 7 times after Maghrib.": "تُقال ٧ مرات بعد صلاة الفجر و٧ مرات بعد صلاة المغرب.",
  "Morning after Fajr.": "تُقال في الصباح بعد صلاة الفجر.",
  "After ‘Asr/sunset window.": "تُقال في المساء بعد صلاة العصر وقبل الغروب.",
  "In the evening.": "تُقال في المساء.",
  "Before sleeping, after lying down.": "تُقال عند الاضطجاع وقبل النوم.",
  "When lying down to sleep.": "تُقال عند المأوى إلى الفراش والنوم.",
  "At night before sleeping.": "تُقال ليلاً قبل النوم.",
  "Before sleeping.": "تُقال قبل النوم.",
  "Before sleeping every night.": "تُقال كل ليلة قبل النوم.",
  "When lying down after dusting off the bed.": "تُقال عند الاضطجاع بعد نفض الفراش.",
  "When lying down, placing the right hand under the cheek.": "تُقال عند الاضطجاع مع وضع اليد اليمنى تحت الخد.",
  "Before sleeping; perform wudu, lie on the right side, and make this the final words.":
    "تُقال قبل النوم؛ بعد الوضوء والاضطجاع على الشق الأيمن، وتُجعل آخر ما يُقال.",
  "Recited after Fajr prayer.": "تُقال عقب صلاة الفجر.",
};

const GENERIC_PREFERRED_TIMINGS = new Set<string>([
  "Morning: after Fajr until sunrise. Evening: after ‘Asr until sunset as a strong recommended dhikr sitting.",
  "Morning after Fajr; evening after ‘Asr/sunset window.",
  "Morning after Fajr.",
  "After ‘Asr/sunset window.",
  "In the evening.",
  "Morning and evening.",
  "Upon rising in the morning; can be recited any time during the day.",
  "Upon rising in the morning.",
  "After Fajr / upon rising in the morning.",
  "During the day; suitable to include in morning/evening routine.",
  "Recited before sleeping.",
  "Before sleeping, after lying down.",
  "When lying down to sleep.",
  "At night before sleeping.",
  "Before sleeping.",
  "Before sleeping every night.",
]);

export function hasSpecificRecommendedTiming(zikr: Zikr): boolean {
  if (!zikr.preferredTiming) {
    return false;
  }
  return !GENERIC_PREFERRED_TIMINGS.has(zikr.preferredTiming);
}

export function getLocalizedPreferredTiming(zikr: Zikr, language: AppLanguage): string {
  if (!zikr.preferredTiming) {
    return "";
  }
  if (language === "en") {
    return zikr.preferredTiming;
  }
  return ARABIC_PREFERRED_TIMING[zikr.preferredTiming] ?? zikr.preferredTiming;
}
