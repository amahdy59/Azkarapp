import { curriculumT } from "../i18n/worshipCurriculum";
import type { WorshipLesson } from "../learning/worshipCurriculum";
import type { AppLanguage } from "../types";

/** Native selectable diagrams preserve sequence and bodily direction independently of RTL. */
export function WorshipLessonMap({ lesson, language }: { lesson: WorshipLesson; language: AppLanguage }) {
  const graphic = lesson.diagram;
  const t = (key: Parameters<typeof curriculumT>[1]) => curriculumT(language, key);
  const prayers = ["fajr", "zuhr", "asr", "maghrib", "isha"] as const;
  const counts =
    graphic.type === "travel"
      ? [
          [2, 2],
          [4, 2],
          [4, 2],
          [3, 3],
          [4, 2],
        ]
      : [
          [2, 0],
          [4, 2],
          [0, 0],
          [0, 2],
          [0, 2],
        ];
  const List = graphic.ordered ? "ol" : "ul";
  return (
    <figure className="curriculum-map" data-graphic={graphic.id}>
      <figcaption className="font-semibold">{graphic.title[language]}</figcaption>
      {graphic.type === "rakahs" ? (
        <div className="curriculum-rakahs">
          {[2, 3, 4].map((count) => (
            <ol key={count} aria-label={`${count} ${t("rakah")}`}>
              {Array.from({ length: count }, (_, i) => (
                <li key={i}>
                  <b>{i + 1}</b>
                  {i === count - 1 ? t("finalSitting") : i === 1 ? t("firstSitting") : t("rakah")}
                </li>
              ))}
            </ol>
          ))}
        </div>
      ) : graphic.type === "travel" || graphic.type === "rawatib" ? (
        <table>
          <thead>
            <tr>
              <th scope="col">{t("prayer")}</th>
              <th scope="col">{t(graphic.type === "travel" ? "resident" : "before")}</th>
              <th scope="col">{t(graphic.type === "travel" ? "shortened" : "after")}</th>
            </tr>
          </thead>
          <tbody>
            {prayers.map((prayer, i) => (
              <tr key={prayer}>
                <th scope="row">{t(prayer)}</th>
                {counts[i]!.map((n, j) => (
                  <td key={j}>{n || "—"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <List className="curriculum-map-nodes">
          {graphic.nodes.map((node, i) => (
            <li key={i}>{node[language]}</li>
          ))}
        </List>
      )}
      <p className="text-sm text-muted-foreground">{graphic.caption[language]}</p>
    </figure>
  );
}
