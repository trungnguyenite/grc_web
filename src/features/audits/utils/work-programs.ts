import {
  AuditTestingConclusionEnum,
  AuditTestingDetail,
  AuditTestingStatusEnum,
  AuditTestingTypeEnum,
  AuditWorkProgramDetail,
  AuditWorkProgramFromGetList,
  WorkProgramStatus,
} from "@features-audits/types";
import {
  AuditMeasurementClass,
  AuditMeasurementClassProperty,
} from "@features-configuration/types";
import { TagProps } from "antd";

export const evaluateCriticalityFormula = (
  formula: string,
  record: AuditWorkProgramFromGetList | AuditWorkProgramDetail,
  measurementClasses: AuditMeasurementClass[]
): number | null => {
  const slugValueMap: Record<string, number> = {};
  for (const mc of measurementClasses) {
    const prop = mc.properties.find((p) => {
      const auditMeasurementProperties = record.audit_measurement_properties;
      if (
        auditMeasurementProperties.length > 0 &&
        typeof auditMeasurementProperties[0] === "object"
      ) {
        return (
          auditMeasurementProperties as AuditMeasurementClassProperty[]
        ).some((prop) => prop.id === p.id);
      }

      return (auditMeasurementProperties as number[]).includes(p.id);
    });
    if (prop) {
      slugValueMap[mc.slug] = parseFloat(prop.value);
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
  } catch {
    return null;
  }
};

export const getWorkProgramStatusTagColor = (
  status: WorkProgramStatus
): TagProps["color"] => {
  switch (status) {
    case WorkProgramStatus.NOT_INITIATED:
      return "default";
    case WorkProgramStatus.ON_GOING:
      return "processing";
    case WorkProgramStatus.COMPLETED:
      return "success";
    default:
      return "default";
  }
};

export const getWorkProgramTestStatusTagColor = (
  status: AuditTestingStatusEnum
): TagProps["color"] => {
  switch (status) {
    case AuditTestingStatusEnum.COMPLETED:
      return "success";
    case AuditTestingStatusEnum.IN_PROGRESS:
      return "processing";
    case AuditTestingStatusEnum.REVIEWED_ACCEPTED:
      return "green";
    case AuditTestingStatusEnum.REVIEWED_REJECTED:
      return "error";
    default:
      return "default";
  }
};

export const getWorkProgramTestConclusionTagColor = (
  conclusion: AuditTestingConclusionEnum | null | undefined
): TagProps["color"] => {
  if (!conclusion) return "default";

  switch (conclusion) {
    case AuditTestingConclusionEnum.APPROPRIATE:
    case AuditTestingConclusionEnum.EFFECTIVE:
      return "success";
    case AuditTestingConclusionEnum.INAPPROPRIATE:
    case AuditTestingConclusionEnum.INEFFECTIVE:
      return "error";
    default:
      return "default";
  }
};

export const getTestDesignText = (
  tests: AuditTestingDetail[] | undefined
): AuditTestingConclusionEnum | null | undefined => {
  if (!tests || tests.length === 0) {
    return;
  }

  return tests.find((t) => t.type === AuditTestingTypeEnum.TEST_OF_DESIGN)
    ?.conclusion;
};

export const getTestEffectivenessText = (
  tests: AuditTestingDetail[] | undefined
): AuditTestingConclusionEnum | null | undefined => {
  if (!tests || tests.length === 0) {
    return;
  }

  return tests.find(
    (t) => t.type === AuditTestingTypeEnum.TEST_OF_EFFECTIVENESS
  )?.conclusion;
};
