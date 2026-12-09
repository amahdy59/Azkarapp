import { curriculumT } from "../i18n/worshipCurriculum";
import { prayerDiagramRows, WORSHIP_PRAYER_KEYS, type WorshipLesson } from "../learning/worshipCurriculum";
import type { AppLanguage } from "../types";
import "./worship-map.css";

/** Native selectable diagrams preserve sequence and bodily direction independently of RTL. */
export function WorshipLessonMap({ lesson, language }: { lesson: WorshipLesson; language: AppLanguage }) {
  const graphic = lesson.diagram;
  const t = (key: Parameters<typeof curriculumT>[1]) => curriculumT(language, key);
  const prayers = WORSHIP_PRAYER_KEYS;
  const counts = graphic.type === "travel" || graphic.type === "rawatib" ? prayerDiagramRows(graphic.type) : [];
  const List = graphic.ordered ? "ol" : "ul";
  const structured = ["W-00", "P-00", "P-G"].includes(lesson.id);
  return (
    <figure className="curriculum-map" data-graphic={graphic.id}>
      <figcaption className="font-semibold">{graphic.title[language]}</figcaption>
      {graphic.type === "rakahs" ? (
        <div className="curriculum-rakahs">
          {([2, 3, 4] as const).map((count) => {
            const labelKey = count === 2 ? "rakahs2Label" : count === 3 ? "rakahs3Label" : "rakahs4Label";
            const labelId = `${graphic.id}-${count}`;
            return (
              <div key={count} className="curriculum-rakah-group">
                <p id={labelId} className="curriculum-rakah-group-title">
                  {t(labelKey)}
                </p>
                <ol aria-labelledby={labelId}>
                  {Array.from({ length: count }, (_, i) => (
                    <li key={i}>
                      <b>{i + 1}</b>
                      <span>{i === count - 1 ? t("finalSitting") : i === 1 ? t("firstSitting") : t("rakah")}</span>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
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
        <List
          className={`curriculum-map-nodes${structured ? " curriculum-visual-route" : ""}`}
          data-ordered={structured ? String(graphic.ordered) : undefined}
          role="list"
        >
          {graphic.nodes.map((node, i) => (
            <li key={i}>
              {structured && graphic.ordered && (
                <span className="curriculum-route-number" aria-hidden="true">
                  {new Intl.NumberFormat(language).format(i + 1)}
                </span>
              )}
              <span>{node[language]}</span>
            </li>
          ))}
        </List>
      )}
      <p className="text-sm text-muted-foreground">{graphic.caption[language]}</p>
    </figure>
  );
}
