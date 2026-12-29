import bindings from "./readingBoundaryBindings.json";
import type { LearningNode, LearningPack } from "./types";

const text = (node: LearningNode): string => (typeof node === "string" ? node : node.children.map(text).join(""));
const bindingByKey = new Map(bindings.map((binding) => [`${binding.language}:${binding.unitId}`, binding] as const));

const bindingFor = (language: "ar" | "en", unitId: string) => bindingByKey.get(`${language}:${unitId}`);

/** Exact source-compared introduction boundaries. Changed anchors keep the original layout. */
export function reviewedPanelGroups(pack: LearningPack, unitId: string, panel: Exclude<LearningNode, string>) {
  if (pack.resourceId !== "al-wird-an-nabawi" || pack.language !== "ar") return undefined;
  const binding = bindingFor("ar", unitId);
  if (!binding) return undefined;
  const body = panel.children.find(
    (node): node is Exclude<LearningNode, string> => typeof node !== "string" && node.className === "text",
  );
  if (!body) return undefined;
  const children = body.children.filter((node) => typeof node !== "string" || node.trim());
  if (children.length !== binding.childCount || children.some((node, index) => text(node) !== binding.children[index]))
    return undefined;
  const edges = [0, ...binding.cuts, children.length];
  return edges.slice(0, -1).map((start, index) => ({
    node: {
      ...panel,
      children: panel.children.flatMap((node) =>
        node === body ? [{ ...body, children: children.slice(start, edges[index + 1]) }] : index === 0 ? [node] : [],
      ),
    },
    continuesFrom: index === 0 ? binding.continuesFrom : undefined,
    startsGroup: index > 0,
  }));
}

/** English source sections keep their original Arabic/translation pairs and references intact. */
export function reviewedUnitBoundary(pack: LearningPack, unitId: string) {
  if (pack.resourceId !== "al-wird-an-nabawi" || pack.language !== "en") return undefined;
  const binding = bindingFor("en", unitId);
  const nodes = pack.units.find((unit) => unit.id === unitId)?.nodes;
  if (
    !binding ||
    !nodes ||
    nodes.length !== binding.childCount ||
    nodes.some((node, index) => text(node) !== binding.children[index])
  )
    return undefined;
  return binding;
}
