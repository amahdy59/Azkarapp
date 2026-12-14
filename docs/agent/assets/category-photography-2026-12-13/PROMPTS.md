# Category photography — complete external generation handoff

Owner direction: editorial photorealism for light mode; a warm cinematic version of the same scene for Dark and Midnight. Owner generates externally. No further agent image-generation calls. These are decorative category photographs, not instructional religious illustrations.

## Scope and count

The current catalogue has 20 category identities. Full coverage is **20 matched pairs = 40 separate images**. Surah Al-Kahf is currently reached through Friday rather than the Library, so that pair may be generated last; the other 19 pairs cover the current Library catalogue. This scope does not request replacement Home backgrounds, learning/worship pose illustrations, book covers, sharing frames or Mushaf imagery.

## Workflow

1. Generate `home-light.png` first, using its complete prompt below, and settle the look before generating the rest. The previously shown comparison board’s column C is the light reference; column B is the warm cinematic reference.
2. Generate each category’s light image as a separate image. Reuse the approved home light as a STYLE reference where the generator allows it, while following the new subject description. Do not use a multi-panel collage as the delivery file.
3. Attach that category’s approved light image and use its dark edit prompt. Use image-to-image/edit mode with high composition preservation or low transformation strength. Reusing a seed alone does not guarantee a matching pair.
4. If the generator cannot edit a reference image, keep the exact same seed, composition reference and subject details, then compare the geometry manually. Regenerate mismatched pairs.
5. Inspect the pair at full size and at roughly 120 px wide. Verify no people/reflections, accidental writing, malformed objects or invented religious instruction.
6. Export originals as PNG or high-quality JPEG in 3:2 landscape, preferably 1536 × 1024 or 1800 × 1200; 1200 × 800 minimum. Supply full-resolution originals without manual UI crops. Keep prompts/model names with them.
7. Use the exact filenames below. Place each complete pair together. I will make responsive WebP/AVIF derivatives, verify byte budgets and crops, integrate the theme mapping and test image-off network behavior. You do not need to compress the source files yourself.

Light and dark modes use different files; Midnight shares the dark file. Theme changes must never change the category’s subject or reset progress. Functional labels/counts stay on opaque app surfaces outside the image.

## Complete checklist

| ID / filename stem   | Category                | Arabic                 | Pair                                                           |
| -------------------- | ----------------------- | ---------------------- | -------------------------------------------------------------- |
| `morning`            | Morning Azkar           | أذكار الصباح           | `morning-light.png` + `morning-dark.png`                       |
| `evening`            | Evening Azkar           | أذكار المساء           | `evening-light.png` + `evening-dark.png`                       |
| `before_sleep`       | Before Sleep Azkar      | أذكار النوم            | `before_sleep-light.png` + `before_sleep-dark.png`             |
| `waking_up`          | Waking Up               | أذكار الاستيقاظ        | `waking_up-light.png` + `waking_up-dark.png`                   |
| `after_prayer`       | After Prayer            | أذكار بعد الصلاة       | `after_prayer-light.png` + `after_prayer-dark.png`             |
| `in_prayer`          | In-Prayer Supplications | أذكار الصلاة           | `in_prayer-light.png` + `in_prayer-dark.png`                   |
| `fasting_ramadan`    | Fasting & Ramadan       | الصيام ورمضان          | `fasting_ramadan-light.png` + `fasting_ramadan-dark.png`       |
| `comprehensive_duas` | Comprehensive Duas      | الأدعية الجامعة        | `comprehensive_duas-light.png` + `comprehensive_duas-dark.png` |
| `friday_kahf`        | Surah Al-Kahf           | سورة الكهف             | `friday_kahf-light.png` + `friday_kahf-dark.png`               |
| `home`               | Home                    | أذكار المنزل           | `home-light.png` + `home-dark.png`                             |
| `mosque`             | Mosque                  | أذكار المسجد           | `mosque-light.png` + `mosque-dark.png`                         |
| `food_drink`         | Eating & Drinking       | الطعام والشراب         | `food_drink-light.png` + `food_drink-dark.png`                 |
| `restroom`           | Purification            | أذكار الطهارة والخلاء  | `restroom-light.png` + `restroom-dark.png`                     |
| `clothing`           | Clothing                | أذكار اللباس           | `clothing-light.png` + `clothing-dark.png`                     |
| `travel`             | Travel                  | أذكار السفر            | `travel-light.png` + `travel-dark.png`                         |
| `distress_anxiety`   | Distress & Anxiety      | أذكار الكرب والهم      | `distress_anxiety-light.png` + `distress_anxiety-dark.png`     |
| `illness_ruqyah`     | Illness & Ruqyah        | أذكار المرض والرقية    | `illness_ruqyah-light.png` + `illness_ruqyah-dark.png`         |
| `social_community`   | Social & Community      | أذكار الإخاء والمجتمع  | `social_community-light.png` + `social_community-dark.png`     |
| `natural_events`     | Natural Events          | أذكار الظواهر الطبيعية | `natural_events-light.png` + `natural_events-dark.png`         |
| `miscellaneous`      | Miscellaneous           | أذكار متنوعة           | `miscellaneous-light.png` + `miscellaneous-dark.png`           |

## Style and exclusions

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

## 01 · Morning Azkar — أذكار الصباح

**Scene:** A quiet stone terrace overlooking an olive grove shortly after sunrise. The sun is low behind thin leaves, with faint morning haze, pale warm sky and a small strip of dew on the foreground stone. No buildings dominate. The low horizon and central olive tree make the scene legible in a small thumbnail.

**Pair constraint:** Preserve sunrise and morning haze in both versions; the dark version has deeper olive shadows, not a night sky.

### Light — morning-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A quiet stone terrace overlooking an olive grove shortly after sunrise. The sun is low behind thin leaves, with faint morning haze, pale warm sky and a small strip of dew on the foreground stone. No buildings dominate. The low horizon and central olive tree make the scene legible in a small thumbnail.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Preserve sunrise and morning haze in both versions; the dark version has deeper olive shadows, not a night sky.
```

### Dark — morning-dark.png

Attach the approved `morning-light.png` as the edit/reference input.

```text
Edit the attached approved morning-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A quiet stone terrace overlooking an olive grove shortly after sunrise. The sun is low behind thin leaves, with faint morning haze, pale warm sky and a small strip of dew on the foreground stone. No buildings dominate. The low horizon and central olive tree make the scene legible in a small thumbnail.

PAIR CONSTRAINT: Preserve sunrise and morning haze in both versions; the dark version has deeper olive shadows, not a night sky.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 02 · Evening Azkar — أذكار المساء

**Scene:** An empty limestone courtyard at the last soft light of sunset, one olive tree beside a shallow still pool, a muted apricot-to-blue sky and a simple unlit brass wall lantern. Frame the courtyard and sky together without making the architecture grand or busy.

**Pair constraint:** Keep the sunset time and the same sky/cloud shapes in both versions. The dark image may have a softly illuminated lantern but must retain the same scene.

### Light — evening-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: An empty limestone courtyard at the last soft light of sunset, one olive tree beside a shallow still pool, a muted apricot-to-blue sky and a simple unlit brass wall lantern. Frame the courtyard and sky together without making the architecture grand or busy.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep the sunset time and the same sky/cloud shapes in both versions. The dark image may have a softly illuminated lantern but must retain the same scene.
```

### Dark — evening-dark.png

Attach the approved `evening-light.png` as the edit/reference input.

```text
Edit the attached approved evening-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: An empty limestone courtyard at the last soft light of sunset, one olive tree beside a shallow still pool, a muted apricot-to-blue sky and a simple unlit brass wall lantern. Frame the courtyard and sky together without making the architecture grand or busy.

PAIR CONSTRAINT: Keep the sunset time and the same sky/cloud shapes in both versions. The dark image may have a softly illuminated lantern but must retain the same scene.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 03 · Before Sleep Azkar — أذكار النوم

**Scene:** A serene unoccupied bedroom at night: neatly made ivory linen bed, soft sage throw, a small oak bedside table and one warm shaded lamp, with a narrow dark window behind sheer linen curtains. No personal belongings, wall art or books with writing. The mood is quiet and restful.

**Pair constraint:** Both versions remain nighttime scenes. Light mode is a softly exposed, airy interior with readable linen; dark mode uses the same lamp and composition with richer shadows.

### Light — before_sleep-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A serene unoccupied bedroom at night: neatly made ivory linen bed, soft sage throw, a small oak bedside table and one warm shaded lamp, with a narrow dark window behind sheer linen curtains. No personal belongings, wall art or books with writing. The mood is quiet and restful.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Both versions remain nighttime scenes. Light mode is a softly exposed, airy interior with readable linen; dark mode uses the same lamp and composition with richer shadows.
```

### Dark — before_sleep-dark.png

Attach the approved `before_sleep-light.png` as the edit/reference input.

```text
Edit the attached approved before_sleep-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A serene unoccupied bedroom at night: neatly made ivory linen bed, soft sage throw, a small oak bedside table and one warm shaded lamp, with a narrow dark window behind sheer linen curtains. No personal belongings, wall art or books with writing. The mood is quiet and restful.

PAIR CONSTRAINT: Both versions remain nighttime scenes. Light mode is a softly exposed, airy interior with readable linen; dark mode uses the same lamp and composition with richer shadows.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 04 · Waking Up — أذكار الاستيقاظ

**Scene:** An unoccupied simple bedroom at dawn, seen from beside a neatly made bed. Sheer ivory curtains part slightly around a pale stone window, soft first light crosses the folded duvet and a small olive branch sits in a ceramic vase on the sill. Use a distinct composition from Before Sleep.

**Pair constraint:** Keep dawn in both versions. Do not turn the dark version into bedtime, change the bed or rearrange the curtains.

### Light — waking_up-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: An unoccupied simple bedroom at dawn, seen from beside a neatly made bed. Sheer ivory curtains part slightly around a pale stone window, soft first light crosses the folded duvet and a small olive branch sits in a ceramic vase on the sill. Use a distinct composition from Before Sleep.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep dawn in both versions. Do not turn the dark version into bedtime, change the bed or rearrange the curtains.
```

### Dark — waking_up-dark.png

Attach the approved `waking_up-light.png` as the edit/reference input.

```text
Edit the attached approved waking_up-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: An unoccupied simple bedroom at dawn, seen from beside a neatly made bed. Sheer ivory curtains part slightly around a pale stone window, soft first light crosses the folded duvet and a small olive branch sits in a ceramic vase on the sill. Use a distinct composition from Before Sleep.

PAIR CONSTRAINT: Keep dawn in both versions. Do not turn the dark version into bedtime, change the bed or rearrange the curtains.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 05 · After Prayer — أذكار بعد الصلاة

**Scene:** A quiet empty prayer corner in a pale stone interior. One understated unpatterned sage prayer mat lies flat beside a low wooden shelf, with soft light from an arched window falling across the edge of the mat. No beads, books, body parts or devotional writing. The scene suggests a calm pause.

**Pair constraint:** Preserve the flat mat and window composition; add no counting objects or ritual details in either version.

### Light — after_prayer-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A quiet empty prayer corner in a pale stone interior. One understated unpatterned sage prayer mat lies flat beside a low wooden shelf, with soft light from an arched window falling across the edge of the mat. No beads, books, body parts or devotional writing. The scene suggests a calm pause.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Preserve the flat mat and window composition; add no counting objects or ritual details in either version.
```

### Dark — after_prayer-dark.png

Attach the approved `after_prayer-light.png` as the edit/reference input.

```text
Edit the attached approved after_prayer-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A quiet empty prayer corner in a pale stone interior. One understated unpatterned sage prayer mat lies flat beside a low wooden shelf, with soft light from an arched window falling across the edge of the mat. No beads, books, body parts or devotional writing. The scene suggests a calm pause.

PAIR CONSTRAINT: Preserve the flat mat and window composition; add no counting objects or ritual details in either version.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 06 · In-Prayer Supplications — أذكار الصلاة

**Scene:** An empty modest mosque prayer hall viewed from the rear at a gentle angle, orderly plain sage carpet, a simple shallow mihrab shape and high narrow windows washing pale limestone walls with soft light. No ornate script, people, prayer poses, chandeliers dominating the view or identifiable real mosque.

**Pair constraint:** Use the identical hall and camera angle in both exposures. This is atmospheric category artwork, not a diagram of prayer or a claim about prayer direction.

### Light — in_prayer-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: An empty modest mosque prayer hall viewed from the rear at a gentle angle, orderly plain sage carpet, a simple shallow mihrab shape and high narrow windows washing pale limestone walls with soft light. No ornate script, people, prayer poses, chandeliers dominating the view or identifiable real mosque.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Use the identical hall and camera angle in both exposures. This is atmospheric category artwork, not a diagram of prayer or a claim about prayer direction.
```

### Dark — in_prayer-dark.png

Attach the approved `in_prayer-light.png` as the edit/reference input.

```text
Edit the attached approved in_prayer-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: An empty modest mosque prayer hall viewed from the rear at a gentle angle, orderly plain sage carpet, a simple shallow mihrab shape and high narrow windows washing pale limestone walls with soft light. No ornate script, people, prayer poses, chandeliers dominating the view or identifiable real mosque.

PAIR CONSTRAINT: Use the identical hall and camera angle in both exposures. This is atmospheric category artwork, not a diagram of prayer or a claim about prayer direction.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 07 · Fasting & Ramadan — الصيام ورمضان

**Scene:** A restrained iftar still life beside an arched window at sunset: a small ceramic bowl with three dates, one clear water glass and a neatly folded ivory napkin on a pale oak table. A plain brass lantern may sit well behind the food. No feast, excessive decoration, moon symbols or writing.

**Pair constraint:** Keep sunset and the same number/positions of dates, glass and napkin. Light mode remains sunset rather than midday; dark mode has gentle lantern warmth.

### Light — fasting_ramadan-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A restrained iftar still life beside an arched window at sunset: a small ceramic bowl with three dates, one clear water glass and a neatly folded ivory napkin on a pale oak table. A plain brass lantern may sit well behind the food. No feast, excessive decoration, moon symbols or writing.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep sunset and the same number/positions of dates, glass and napkin. Light mode remains sunset rather than midday; dark mode has gentle lantern warmth.
```

### Dark — fasting_ramadan-dark.png

Attach the approved `fasting_ramadan-light.png` as the edit/reference input.

```text
Edit the attached approved fasting_ramadan-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A restrained iftar still life beside an arched window at sunset: a small ceramic bowl with three dates, one clear water glass and a neatly folded ivory napkin on a pale oak table. A plain brass lantern may sit well behind the food. No feast, excessive decoration, moon symbols or writing.

PAIR CONSTRAINT: Keep sunset and the same number/positions of dates, glass and napkin. Light mode remains sunset rather than midday; dark mode has gentle lantern warmth.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 08 · Comprehensive Duas — الأدعية الجامعة

**Scene:** A peaceful open courtyard framed by a single limestone arch, with an olive tree and an unobstructed soft sky beyond. A still reflecting pool occupies a small lower portion of the frame. Emphasize openness, quiet and room to breathe; no person, hands, prayer mat or holy object.

**Pair constraint:** The architecture, tree and reflection must match. Avoid visible hands, supernatural light beams, miracle imagery or a specific ritual.

### Light — comprehensive_duas-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A peaceful open courtyard framed by a single limestone arch, with an olive tree and an unobstructed soft sky beyond. A still reflecting pool occupies a small lower portion of the frame. Emphasize openness, quiet and room to breathe; no person, hands, prayer mat or holy object.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: The architecture, tree and reflection must match. Avoid visible hands, supernatural light beams, miracle imagery or a specific ritual.
```

### Dark — comprehensive_duas-dark.png

Attach the approved `comprehensive_duas-light.png` as the edit/reference input.

```text
Edit the attached approved comprehensive_duas-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A peaceful open courtyard framed by a single limestone arch, with an olive tree and an unobstructed soft sky beyond. A still reflecting pool occupies a small lower portion of the frame. Emphasize openness, quiet and room to breathe; no person, hands, prayer mat or holy object.

PAIR CONSTRAINT: The architecture, tree and reflection must match. Avoid visible hands, supernatural light beams, miracle imagery or a specific ritual.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 09 · Surah Al-Kahf — سورة الكهف

**Scene:** A single closed, plain, unlettered olive-green book resting respectfully on a simple wooden book stand in a clean arched reading alcove. Soft window light and a small olive tree outside create a quiet Friday reading atmosphere. The book has no lettering, calligraphy, emblems or visible pages.

**Pair constraint:** Keep the book closed, raised and identical in both images. Do not generate scripture, an invented verse, a cave narrative or any depiction of religious figures.

### Light — friday_kahf-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A single closed, plain, unlettered olive-green book resting respectfully on a simple wooden book stand in a clean arched reading alcove. Soft window light and a small olive tree outside create a quiet Friday reading atmosphere. The book has no lettering, calligraphy, emblems or visible pages.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep the book closed, raised and identical in both images. Do not generate scripture, an invented verse, a cave narrative or any depiction of religious figures.
```

### Dark — friday_kahf-dark.png

Attach the approved `friday_kahf-light.png` as the edit/reference input.

```text
Edit the attached approved friday_kahf-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A single closed, plain, unlettered olive-green book resting respectfully on a simple wooden book stand in a clean arched reading alcove. Soft window light and a small olive tree outside create a quiet Friday reading atmosphere. The book has no lettering, calligraphy, emblems or visible pages.

PAIR CONSTRAINT: Keep the book closed, raised and identical in both images. Do not generate scripture, an invented verse, a cave narrative or any depiction of religious figures.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 10 · Home — أذكار المنزل

**Scene:** An empty welcoming Middle Eastern home entrance: a partly open rich wooden door set into pale limestone, a small olive tree in a handmade ivory ceramic planter and a natural woven doormat. The doorway reveals a quiet uncluttered interior. Keep the tree to the left and the door slightly right of center.

**Pair constraint:** Keep the door angle, planter, branches, doormat and camera position identical. This represents the home generally, not a combined required entering/leaving ritual.

### Light — home-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: An empty welcoming Middle Eastern home entrance: a partly open rich wooden door set into pale limestone, a small olive tree in a handmade ivory ceramic planter and a natural woven doormat. The doorway reveals a quiet uncluttered interior. Keep the tree to the left and the door slightly right of center.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep the door angle, planter, branches, doormat and camera position identical. This represents the home generally, not a combined required entering/leaving ritual.
```

### Dark — home-dark.png

Attach the approved `home-light.png` as the edit/reference input.

```text
Edit the attached approved home-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: An empty welcoming Middle Eastern home entrance: a partly open rich wooden door set into pale limestone, a small olive tree in a handmade ivory ceramic planter and a natural woven doormat. The doorway reveals a quiet uncluttered interior. Keep the tree to the left and the door slightly right of center.

PAIR CONSTRAINT: Keep the door angle, planter, branches, doormat and camera position identical. This represents the home generally, not a combined required entering/leaving ritual.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 11 · Mosque — أذكار المسجد

**Scene:** An empty elegant mosque courtyard with pale limestone arches, one shallow still reflecting pool and a few mature olive trees. A restrained dome may be visible beyond the arcade. Architecture is believable and understated. No inscriptions, signs, flags, crowds or identifiable named mosque.

**Pair constraint:** Preserve the exact arch geometry, tree positions and reflections. Warm dark-mode lighting must not obscure the architectural subject.

### Light — mosque-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: An empty elegant mosque courtyard with pale limestone arches, one shallow still reflecting pool and a few mature olive trees. A restrained dome may be visible beyond the arcade. Architecture is believable and understated. No inscriptions, signs, flags, crowds or identifiable named mosque.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Preserve the exact arch geometry, tree positions and reflections. Warm dark-mode lighting must not obscure the architectural subject.
```

### Dark — mosque-dark.png

Attach the approved `mosque-light.png` as the edit/reference input.

```text
Edit the attached approved mosque-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: An empty elegant mosque courtyard with pale limestone arches, one shallow still reflecting pool and a few mature olive trees. A restrained dome may be visible beyond the arcade. Architecture is believable and understated. No inscriptions, signs, flags, crowds or identifiable named mosque.

PAIR CONSTRAINT: Preserve the exact arch geometry, tree positions and reflections. Warm dark-mode lighting must not obscure the architectural subject.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 12 · Eating & Drinking — الطعام والشراب

**Scene:** A simple everyday meal on ivory linen: one small handmade ceramic bowl, a modest round flatbread on a pale plate and a clear glass of water. An olive branch enters softly from one corner. The table is clean, ordinary and welcoming, photographed from a gentle three-quarter angle.

**Pair constraint:** Keep all food, plate and glass positions identical. Distinguish this everyday meal from the sunset dates-and-water composition for Ramadan.

### Light — food_drink-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A simple everyday meal on ivory linen: one small handmade ceramic bowl, a modest round flatbread on a pale plate and a clear glass of water. An olive branch enters softly from one corner. The table is clean, ordinary and welcoming, photographed from a gentle three-quarter angle.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep all food, plate and glass positions identical. Distinguish this everyday meal from the sunset dates-and-water composition for Ramadan.
```

### Dark — food_drink-dark.png

Attach the approved `food_drink-light.png` as the edit/reference input.

```text
Edit the attached approved food_drink-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A simple everyday meal on ivory linen: one small handmade ceramic bowl, a modest round flatbread on a pale plate and a clear glass of water. An olive branch enters softly from one corner. The table is clean, ordinary and welcoming, photographed from a gentle three-quarter angle.

PAIR CONSTRAINT: Keep all food, plate and glass positions identical. Distinguish this everyday meal from the sunset dates-and-water composition for Ramadan.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 13 · Purification — أذكار الطهارة والخلاء

**Scene:** An elegant empty traditional wash area: one shallow pale limestone hand basin with a simple brass tap, a folded ivory towel and a restrained strip of sage tile. Photograph the basin and flowing clear water from an oblique angle. No mirror, toilet, body parts, religious object or writing.

**Pair constraint:** Keep the basin and tap physically plausible and unchanged. Do not depict a particular ablution step or imply that the image teaches the purification procedure.

### Light — restroom-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: An elegant empty traditional wash area: one shallow pale limestone hand basin with a simple brass tap, a folded ivory towel and a restrained strip of sage tile. Photograph the basin and flowing clear water from an oblique angle. No mirror, toilet, body parts, religious object or writing.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep the basin and tap physically plausible and unchanged. Do not depict a particular ablution step or imply that the image teaches the purification procedure.
```

### Dark — restroom-dark.png

Attach the approved `restroom-light.png` as the edit/reference input.

```text
Edit the attached approved restroom-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: An elegant empty traditional wash area: one shallow pale limestone hand basin with a simple brass tap, a folded ivory towel and a restrained strip of sage tile. Photograph the basin and flowing clear water from an oblique angle. No mirror, toilet, body parts, religious object or writing.

PAIR CONSTRAINT: Keep the basin and tap physically plausible and unchanged. Do not depict a particular ablution step or imply that the image teaches the purification procedure.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 14 · Clothing — أذكار اللباس

**Scene:** Neatly folded clean ivory linen garments on a low oak bench against a pale limestone wall, with one folded soft sage textile underneath and a small plain ceramic vase well behind. Close enough to show natural woven texture, wide enough to retain calm breathing room.

**Pair constraint:** Preserve the fold shapes, bench and vase. No mannequin, person, embroidered text, brand marks or accessories that imply a prescribed ritual.

### Light — clothing-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: Neatly folded clean ivory linen garments on a low oak bench against a pale limestone wall, with one folded soft sage textile underneath and a small plain ceramic vase well behind. Close enough to show natural woven texture, wide enough to retain calm breathing room.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Preserve the fold shapes, bench and vase. No mannequin, person, embroidered text, brand marks or accessories that imply a prescribed ritual.
```

### Dark — clothing-dark.png

Attach the approved `clothing-light.png` as the edit/reference input.

```text
Edit the attached approved clothing-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: Neatly folded clean ivory linen garments on a low oak bench against a pale limestone wall, with one folded soft sage textile underneath and a small plain ceramic vase well behind. Close enough to show natural woven texture, wide enough to retain calm breathing room.

PAIR CONSTRAINT: Preserve the fold shapes, bench and vase. No mannequin, person, embroidered text, brand marks or accessories that imply a prescribed ritual.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 15 · Travel — أذكار السفر

**Scene:** An empty gently curving desert road through softly rounded sandstone hills, with a few date palms in the distance and a spacious pale sky. Camera at a natural standing height beside the road, a quiet journey ahead, realistic road perspective and restrained atmospheric depth.

**Pair constraint:** Match the road curve, hill silhouettes, palms and camera exactly. No vehicle, people, road signs, writing or recognizable pilgrimage route.

### Light — travel-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: An empty gently curving desert road through softly rounded sandstone hills, with a few date palms in the distance and a spacious pale sky. Camera at a natural standing height beside the road, a quiet journey ahead, realistic road perspective and restrained atmospheric depth.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Match the road curve, hill silhouettes, palms and camera exactly. No vehicle, people, road signs, writing or recognizable pilgrimage route.
```

### Dark — travel-dark.png

Attach the approved `travel-light.png` as the edit/reference input.

```text
Edit the attached approved travel-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: An empty gently curving desert road through softly rounded sandstone hills, with a few date palms in the distance and a spacious pale sky. Camera at a natural standing height beside the road, a quiet journey ahead, realistic road perspective and restrained atmospheric depth.

PAIR CONSTRAINT: Match the road curve, hill silhouettes, palms and camera exactly. No vehicle, people, road signs, writing or recognizable pilgrimage route.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 16 · Distress & Anxiety — أذكار الكرب والهم

**Scene:** A sheltered stone garden path emerging between soft olive foliage into a small open clearing. Filtered natural light, a few low grasses and tactile pale stone create a calm, steady scene without becoming dreamy or symbolic. The path and clearing remain easy to recognize at thumbnail size.

**Pair constraint:** Keep the same path and foliage. Avoid sad people, chains, storm drama, mental-health stereotypes, supernatural rays or a visual promise of cure.

### Light — distress_anxiety-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A sheltered stone garden path emerging between soft olive foliage into a small open clearing. Filtered natural light, a few low grasses and tactile pale stone create a calm, steady scene without becoming dreamy or symbolic. The path and clearing remain easy to recognize at thumbnail size.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep the same path and foliage. Avoid sad people, chains, storm drama, mental-health stereotypes, supernatural rays or a visual promise of cure.
```

### Dark — distress_anxiety-dark.png

Attach the approved `distress_anxiety-light.png` as the edit/reference input.

```text
Edit the attached approved distress_anxiety-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A sheltered stone garden path emerging between soft olive foliage into a small open clearing. Filtered natural light, a few low grasses and tactile pale stone create a calm, steady scene without becoming dreamy or symbolic. The path and clearing remain easy to recognize at thumbnail size.

PAIR CONSTRAINT: Keep the same path and foliage. Avoid sad people, chains, storm drama, mental-health stereotypes, supernatural rays or a visual promise of cure.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 17 · Illness & Ruqyah — أذكار المرض والرقية

**Scene:** A quiet recovery atmosphere in an unoccupied room: pale linen curtains beside an open window, a small olive plant on the sill, a comfortable empty chair and a folded ivory throw. Natural fresh light and a gentle sense of rest. No hospital equipment, medicine, herbs, water remedy or body parts.

**Pair constraint:** Keep the room, chair and plant the same. Do not add a healer, smoke, amulets, supernatural effects or objects suggesting a medically or religiously prescribed remedy.

### Light — illness_ruqyah-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A quiet recovery atmosphere in an unoccupied room: pale linen curtains beside an open window, a small olive plant on the sill, a comfortable empty chair and a folded ivory throw. Natural fresh light and a gentle sense of rest. No hospital equipment, medicine, herbs, water remedy or body parts.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep the room, chair and plant the same. Do not add a healer, smoke, amulets, supernatural effects or objects suggesting a medically or religiously prescribed remedy.
```

### Dark — illness_ruqyah-dark.png

Attach the approved `illness_ruqyah-light.png` as the edit/reference input.

```text
Edit the attached approved illness_ruqyah-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A quiet recovery atmosphere in an unoccupied room: pale linen curtains beside an open window, a small olive plant on the sill, a comfortable empty chair and a folded ivory throw. Natural fresh light and a gentle sense of rest. No hospital equipment, medicine, herbs, water remedy or body parts.

PAIR CONSTRAINT: Keep the room, chair and plant the same. Do not add a healer, smoke, amulets, supernatural effects or objects suggesting a medically or religiously prescribed remedy.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 18 · Social & Community — أذكار الإخاء والمجتمع

**Scene:** Two simple empty woven chairs facing one another at a slight angle in a small olive-shaded courtyard, with a low round oak table between them and two plain small ceramic cups. A welcoming place for conversation, quiet tactile materials, no people or signs of wealth.

**Pair constraint:** Keep both chairs, cups and table in precisely the same positions. No faces in windows or reflections; no added gifts, logos or text.

### Light — social_community-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: Two simple empty woven chairs facing one another at a slight angle in a small olive-shaded courtyard, with a low round oak table between them and two plain small ceramic cups. A welcoming place for conversation, quiet tactile materials, no people or signs of wealth.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep both chairs, cups and table in precisely the same positions. No faces in windows or reflections; no added gifts, logos or text.
```

### Dark — social_community-dark.png

Attach the approved `social_community-light.png` as the edit/reference input.

```text
Edit the attached approved social_community-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: Two simple empty woven chairs facing one another at a slight angle in a small olive-shaded courtyard, with a low round oak table between them and two plain small ceramic cups. A welcoming place for conversation, quiet tactile materials, no people or signs of wealth.

PAIR CONSTRAINT: Keep both chairs, cups and table in precisely the same positions. No faces in windows or reflections; no added gifts, logos or text.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 19 · Natural Events — أذكار الظواهر الطبيعية

**Scene:** A peaceful landscape after light rain: olive leaves holding a few droplets in the foreground, pale sandstone hills beneath gentle layered clouds, and a small damp stone surface catching soft reflected light. Realistic weather and restrained natural color.

**Pair constraint:** Keep the landscape and cloud shapes consistent. No disasters, dramatic lightning, eclipses, supernatural signs or frightening imagery.

### Light — natural_events-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A peaceful landscape after light rain: olive leaves holding a few droplets in the foreground, pale sandstone hills beneath gentle layered clouds, and a small damp stone surface catching soft reflected light. Realistic weather and restrained natural color.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep the landscape and cloud shapes consistent. No disasters, dramatic lightning, eclipses, supernatural signs or frightening imagery.
```

### Dark — natural_events-dark.png

Attach the approved `natural_events-light.png` as the edit/reference input.

```text
Edit the attached approved natural_events-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A peaceful landscape after light rain: olive leaves holding a few droplets in the foreground, pale sandstone hills beneath gentle layered clouds, and a small damp stone surface catching soft reflected light. Realistic weather and restrained natural color.

PAIR CONSTRAINT: Keep the landscape and cloud shapes consistent. No disasters, dramatic lightning, eclipses, supernatural signs or frightening imagery.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## 20 · Miscellaneous — أذكار متنوعة

**Scene:** A quiet simple writing-and-reflection corner: one CLOSED plain unlettered linen journal on a pale oak desk, a small ceramic vessel holding an olive branch and soft light from a nearby stone window. Keep the arrangement minimal and balanced, with the journal low in the composition.

**Pair constraint:** Keep the closed journal and branch identical. No visible pages, writing, beads, scriptures, quotations or decorative calligraphy.

### Light — miscellaneous-light.png

```text
Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.

SUBJECT: A quiet simple writing-and-reflection corner: one CLOSED plain unlettered linen journal on a pale oak desk, a small ceramic vessel holding an olive branch and soft light from a nearby stone window. Keep the arrangement minimal and balanced, with the journal low in the composition.

LIGHT-MODE TREATMENT: bright, airy editorial photography with soft natural light appropriate to the scene’s stated time of day, pale ivory midtones, true material color, subtle warm highlights and soft sage/olive shadows. Keep texture and highlight detail; do not overexpose. If the subject is sunset or nighttime, retain that time of day and make the scene softly readable rather than changing it to midday.

PAIR CONSTRAINT: Keep the closed journal and branch identical. No visible pages, writing, beads, scriptures, quotations or decorative calligraphy.
```

### Dark — miscellaneous-dark.png

Attach the approved `miscellaneous-light.png` as the edit/reference input.

```text
Edit the attached approved miscellaneous-light.png image. DARK-MODE TREATMENT: use the approved LIGHT image as the image-to-image/edit reference and preserve exactly its subject, architecture, furniture, props, object count, camera angle, lens perspective, framing, crop and focal placement. Create a warm cinematic photographic version of THAT SAME SCENE: deeper olive and charcoal shadows, restrained amber warmth in believable existing light sources, richer tactile contrast and a slightly quieter background. Retain enough midtone detail to read at thumbnail size; do not simply apply a black overlay or crush the shadows. Do not add objects or alter geometry. Preserve the category’s semantic time of day: morning remains morning, sunset remains sunset, bedtime remains night. The treatment adapts to dark UI and does not automatically turn every scene into nighttime.

SUBJECT TO PRESERVE: A quiet simple writing-and-reflection corner: one CLOSED plain unlettered linen journal on a pale oak desk, a small ceramic vessel holding an olive branch and soft light from a nearby stone window. Keep the arrangement minimal and balanced, with the journal low in the composition.

PAIR CONSTRAINT: Keep the closed journal and branch identical. No visible pages, writing, beads, scriptures, quotations or decorative calligraphy.

Create ONE single, full-bleed, photorealistic editorial photograph for an optional category discovery card in an Arabic-first devotional app. Use believable real materials and professional architectural/still-life/nature photography, restrained ivory limestone, natural oak or walnut, sage and olive greens, ceramic and linen where appropriate. Calm, refined and realistic, never glossy luxury advertising. Landscape 3:2 aspect ratio, ideally 1536 × 1024 pixels or larger at the same ratio. One scene only, no collage, no border. Keep the main subject within the central 70% of the frame, with about 10% safe margin at each edge so a small crop still works. Use natural perspective, moderate depth of field and a clearly recognizable focal subject. No people, faces, hands, body parts, silhouettes, statues or animals, including in windows and reflections. No text, readable pages, calligraphy, scripture, logos, labels, watermarks, UI or embedded titles. No magical effects or imagery that teaches a ritual. No illustration, vector, painting, clay, cartoon or obvious 3D render.
```

## Delivery checks

- [ ] 40 correctly named images, one light/dark pair for each of the 20 identities (or 38 first, with Al-Kahf explicitly pending).
- [ ] Each pair has the same scene, camera, framing and objects; lighting/color treatment is the difference.
- [ ] Morning/evening/night meanings remain intact in both UI modes.
- [ ] No people or faces, including reflections and tiny background figures.
- [ ] No invented scripture, symbols, readable pages, labels, logos or watermark.
- [ ] Food, fabric, architecture, taps, books and furniture look physically plausible.
- [ ] Sacred books, where suggested, remain closed, unlettered, raised and respectfully placed.
- [ ] No medical cure, ruqyah method, ritual sequence or prayer pose is implied.
- [ ] Main subject survives a central 3:2 thumbnail crop and remains distinct from other categories.
- [ ] Originals and generation metadata are retained.

No religious-content approval is implied by an accepted photograph. The app’s reviewed text remains the source of instruction.
