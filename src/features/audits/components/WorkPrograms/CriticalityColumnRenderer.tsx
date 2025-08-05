import { AuditWorkProgramDetail, AuditWorkProgramFromGetList } from "@features-audits/types";
import { evaluateCriticalityFormula } from "@features-audits/utils";
import {
  AuditCriticality,
  AuditCriticalityProperty,
} from "@features-configuration/types/audit-criticalities";
import { AuditMeasurementClass } from "@features-configuration/types/audit-measurement-classes";
import { getContrastTextColor } from "@shared-utils";
import { Flex } from "antd";
import { memo } from "react";

type AuditWorkProgramCriticalityColumnRendererProps = {
  criticality: AuditCriticality;
  auditWorkProgram: AuditWorkProgramFromGetList | AuditWorkProgramDetail;
  measurementClasses: AuditMeasurementClass[];
};

export const AuditWorkProgramCriticalityColumnRenderer = memo(
  ({
    criticality,
    auditWorkProgram: record,
    measurementClasses,
  }: AuditWorkProgramCriticalityColumnRendererProps) => {
    const result = evaluateCriticalityFormula(
      criticality.formula,
      record,
      measurementClasses
    );
    if (result == null) return null;

    let matchedProp = criticality.properties.find(
      (prop: AuditCriticalityProperty) => parseFloat(prop.value) === result
    );

    if (!matchedProp) {
      matchedProp = criticality.properties.find(
        (prop: AuditCriticalityProperty) => {
          if (prop.value.includes("-")) {
            const [min, max] = prop.value.split("-").map(Number);
            return result >= min && result <= max;
          }
          return false;
        }
      );
    }

    if (!matchedProp) return result;

    const textColor = matchedProp.color
      ? getContrastTextColor(matchedProp.color)
      : undefined;

    return (
      <Flex
        align="center"
        justify="center"
        style={{
          backgroundColor: matchedProp.color || undefined,
          color: textColor || undefined,
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      >
        {matchedProp.name}
      </Flex>
    );
  }
);
