import { createElement, useId, type ReactNode } from "react";
import { umrahDiagramDrawing, type UmrahDiagramKind } from "../learning/umrahDiagramGeometry";
import { learningT } from "../i18n/learning";
import { UmrahPassageTable } from "./UmrahPassageTable";

/** Numbered diagram keys are repeated in selectable, reflowable source text. */
export function UmrahSourceDiagram({
  kind,
  title,
  description,
  language,
  children,
}: {
  kind: UmrahDiagramKind;
  title: string;
  description: string;
  language: "ar" | "en";
  children: ReactNode;
}) {
  const id = useId().replaceAll(":", ""),
    marker = `${id}-arrow`;
  const drawing = umrahDiagramDrawing(kind);
  return (
    <figure className="learn-source-diagram umrah-teaching-diagram" data-diagram={kind}>
      <h3 id={`${id}-title`}>{title}</h3>
      <p id={`${id}-description`} className="learn-diagram-description">
        {description}
      </p>
      <div className="umrah-diagram-canvas">
        {kind === "sai-route" && (
          <div className="learn-source-endpoints" dir="ltr">
            <span>{learningT(language, "diagramSafa")}</span>
            <span>{learningT(language, "diagramMarwah")}</span>
          </div>
        )}
        <svg
          viewBox={drawing.viewBox}
          role="img"
          aria-labelledby={`${id}-title ${id}-description`}
          focusable="false"
          lang={language}
        >
          <defs>
            <marker
              id={marker}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M0 0 10 5 0 10Z" fill="currentColor" />
            </marker>
          </defs>
          {drawing.shapes.map((shape, index) => {
            const {
              class: className,
              "data-arrow": arrow,
              "text-anchor": textAnchor,
              ...attributes
            } = shape.attributes;
            return createElement(
              shape.tag,
              {
                key: index,
                ...attributes,
                className,
                ...(textAnchor ? { textAnchor } : {}),
                ...(arrow ? { markerEnd: `url(#${marker})` } : {}),
              },
              shape.text && language === "ar"
                ? shape.text.replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]!)
                : shape.text,
            );
          })}
        </svg>
        {kind === "sai-route" && (
          <div className="source-marker-labels" dir="ltr">
            <span>{learningT(language, "diagramFirstMarker")}</span>
            <span>{learningT(language, "diagramSecondMarker")}</span>
          </div>
        )}
      </div>
      {kind === "sai-route" && <UmrahPassageTable language={language} />}
      <figcaption>{children}</figcaption>
    </figure>
  );
}
