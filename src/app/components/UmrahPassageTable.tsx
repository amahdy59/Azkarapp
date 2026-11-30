import { learningT } from "../i18n/learning";

/** The row number matches the route number; direction is explicit in two cells. */
export function UmrahPassageTable({ language }: { language: "ar" | "en" }) {
  return (
    <table className="umrah-key-table source-passage-key">
      <caption>{learningT(language, "diagramPassageTable")}</caption>
      <thead>
        <tr>
          <th scope="col">{learningT(language, "diagramPassage")}</th>
          <th scope="col">{learningT(language, "diagramFrom")}</th>
          <th scope="col">{learningT(language, "diagramTo")}</th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: 7 }, (_, index) => (
          <tr key={index}>
            <th scope="row">
              <span className="umrah-table-number">
                {language === "ar"
                  ? String(index + 1).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]!)
                  : index + 1}
              </span>
            </th>
            <td>{learningT(language, index % 2 === 0 ? "diagramSafa" : "diagramMarwah")}</td>
            <td>{learningT(language, index % 2 === 0 ? "diagramMarwah" : "diagramSafa")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
