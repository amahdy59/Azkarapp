# Prayer reminder voice candidates

Generated locally on 8 December 2026 with ElevenLabs multilingual v2 and the provider's Rachel voice. These are review candidates; they are not integrated into the app. Review pronunciation, suitability, audio levels and the account's production usage rights before activation.

| File               | Script                      |
| ------------------ | --------------------------- |
| prayer_now_ar.mp3  | حان وقت الصلاة الآن.        |
| prayer_soon_ar.mp3 | اقترب وقت الصلاة.           |
| prayer_now_en.mp3  | It is time for prayer.      |
| prayer_soon_en.mp3 | Prayer time is approaching. |

Advance reminders use different wording so they do not announce that prayer time has arrived early. These candidates are generic rather than prayer-specific; no human listening review is recorded.

## Male voice candidates

Generated with ElevenLabs multilingual v2: Omar – Premium Arabic Voice (provider describes its accent as Modern Standard Arabic) and Don Bailey – Young Professional for English. The following files use the same scripts as above. Pronunciation, quality and account usage rights remain unverified; these candidates are not integrated into the application.

| File             | Script                      |
| ---------------- | --------------------------- |
| male_now_ar.mp3  | حان وقت الصلاة الآن.        |
| male_soon_ar.mp3 | اقترب وقت الصلاة.           |
| male_now_en.mp3  | It is time for prayer.      |
| male_soon_en.mp3 | Prayer time is approaching. |

## Grammar and voice correction

The revised Fusha scripts use full vowel marks to express the intended grammar: **حَانَ وَقْتُ الصَّلَاةِ.** and **اقْتَرَبَ وَقْتُ الصَّلَاةِ.** In both sentences, _وَقْتُ_ is the nominative subject of the preceding verb, and _الصَّلَاةِ_ is the genitive second term of the iḍāfa. The earlier _حان وقت الصلاة الآن_ adds an unnecessary adverb and is superseded for review. The earlier English Don Bailey clips are also superseded for review.

| Candidate pair                               | Voice              | Script                                                  |
| -------------------------------------------- | ------------------ | ------------------------------------------------------- |
| fusha_omar_now.mp3 / fusha_omar_soon.mp3     | Omar, MSA male     | Fully vowelled Arabic scripts above                     |
| fusha_sultan_now.mp3 / fusha_sultan_soon.mp3 | Sultan, Saudi male | Fully vowelled Arabic scripts above                     |
| husky_callum_now.mp3 / husky_callum_soon.mp3 | Callum, husky male | “It's time for prayer.” / “Prayer time is approaching.” |
| deep_brian_now.mp3 / deep_brian_soon.mp3     | Brian, deep male   | Same English scripts                                    |

These are listening candidates, not application assets. A qualified Arabic listener should confirm that the generated delivery actually retains the grammatical endings and a calm formal register. Review the English tone, sound level and production rights too. Do not activate a pair based on script correctness alone.

## Natural sentence ending and brighter English options

Owner feedback prefers Omar's Fusha voice and asks for a normal sentence ending. The revised script is **حانَ وقتُ الصلاة.** / **اقتربَ وقتُ الصلاة.** It marks _وقتُ_ as the subject but leaves the final _الصلاة_ without a written case vowel, inviting the ordinary Arabic pause rather than an audible final kasra. Listen to confirm the model actually follows that pause.

| Candidate pair                                 | Voice          | Intended tone           |
| ---------------------------------------------- | -------------- | ----------------------- |
| omar_natural_now.mp3 / omar_natural_soon.mp3   | Omar, MSA male | Natural Arabic pause    |
| cheerful_will_now.mp3 / cheerful_will_soon.mp3 | Will, male     | Relaxed and optimistic  |
| warm_chris_now.mp3 / warm_chris_soon.mp3       | Chris, male    | Warm and conversational |
| warm_george_now.mp3 / warm_george_soon.mp3     | George, male   | Warm, resonant British  |

The English scripts remain “It's time for prayer.” and “Prayer time is approaching.” All files remain local review candidates pending listening acceptance.

## Owner voice choice and Omar refinement

The owner selects **George** for English: `warm_george_now.mp3` and `warm_george_soon.mp3`. Do not substitute the earlier English candidates when integrating the feature.

For Omar, two additional Fusha treatments compare a natural pause and a simpler noun:

| Pair                                     | Script                                    | Reason                                                        |
| ---------------------------------------- | ----------------------------------------- | ------------------------------------------------------------- |
| omar_mawid_now.mp3 / omar_mawid_soon.mp3 | حانَ موعدُ الصلاة. / اقتربَ موعدُ الصلاة. | A short, grammatical MSA phrase with a natural final pause    |
| omar_plain_now.mp3 / omar_plain_soon.mp3 | حان وقت الصلاة. / اقترب وقت الصلاة.       | No vowel marks, allowing the voice model its ordinary prosody |

Neither generated treatment has a verified listening review. The existing `omar_natural` pair remains available for direct comparison.

## Final owner selections for local integration

The owner accepts `omar_natural_now.mp3` for Arabic at prayer time, `omar_mawid_soon.mp3` for Arabic advance reminders, and the George pair for English. These exact bytes are copied to `public/audio/reminders/` and `android/app/src/main/res/raw/` under stable `prayer_{now,soon}_{ar,en}.mp3` names. SHA-256 comparison across each source and both destinations passed. This is owner listening acceptance of those clips; physical Android notification playback and browser autoplay behavior require separate device checks.
