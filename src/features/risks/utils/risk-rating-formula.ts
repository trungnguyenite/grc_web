import { Risk } from "@features-risks/types";

export function evaluateRiskRatingFormula(
  formula: string | undefined | null,
  risk: Risk
): number | null {
  const measurementProps = risk.risk_measurement_properties;
  if (!formula || !risk || !Array.isArray(measurementProps)) {
    return null;
  }
  const slugValueMap: Record<string, number> = {};
  for (const prop of measurementProps) {
    if (
      prop.measurement_class &&
      typeof prop.measurement_class.slug === "string" &&
      typeof prop.value === "string"
    ) {
      slugValueMap[prop.measurement_class.slug] = parseFloat(prop.value);
    }
  }
  try {
    let expr = formula;
    for (const slug in slugValueMap) {
      expr = expr.replace(
        new RegExp(
          `\\b${slug.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`,
          "g"
        ),
        String(slugValueMap[slug])
      );
    }
    // eslint-disable-next-line no-eval
    return eval(expr);
  } catch (error) {
    console.error("Error evaluating risk rating formula", error);
    return null;
  }
} 