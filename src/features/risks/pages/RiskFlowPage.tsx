import {
  RiskAssessmentStep,
  RiskFlowHeader,
  RiskFlowStep,
  RiskIdentificationStep,
  RiskMonitoringStep,
  RiskReportingStep,
  RiskTreatmentStep,
  useRiskFlow,
} from "@features-risks/components/RiskFlow";
import { UserPermissionAccessChecker } from "@shared-components";
import { useUserPermissions } from "@shared-hooks";
import { Flex, Spin } from "antd";
import { useCallback } from "react";

export const RiskFlowPage = () => {
  const context = useRiskFlow();
  const { current, selectedRisk, isSetCurrentPending } = context;
  const { canEditRisks, canDeleteRisks } = useUserPermissions();

  const renderCurrentStep = useCallback(() => {
    if (!selectedRisk && current !== RiskFlowStep.RISK_IDENTIFICATION) {
      return null;
    }

    switch (current) {
      case RiskFlowStep.RISK_IDENTIFICATION:
        return (
          <RiskIdentificationStep
            context={context}
            canEditRisks={canEditRisks()}
            canDeleteRisks={canDeleteRisks()}
          />
        );
      case RiskFlowStep.RISK_ASSESSMENT:
        return (
          <RiskAssessmentStep context={context} selectedRisk={selectedRisk!} />
        );
      case RiskFlowStep.RISK_TREATMENT:
        return (
          <RiskTreatmentStep context={context} selectedRisk={selectedRisk!} />
        );
      case RiskFlowStep.RISK_MONITORING:
        return (
          <RiskMonitoringStep context={context} selectedRisk={selectedRisk!} />
        );
      case RiskFlowStep.RISK_REPORTING:
        return (
          <RiskReportingStep context={context} selectedRisk={selectedRisk!} />
        );
      default:
        return null;
    }
  }, [canEditRisks, canDeleteRisks, context, selectedRisk, current]);

  return (
    <UserPermissionAccessChecker requiredPermissions={["canViewRisks"]}>
      <RiskFlowHeader context={context} />

      {isSetCurrentPending ? (
        <Flex justify="center" align="center" style={{ minHeight: 400 }}>
          <Spin />
        </Flex>
      ) : (
        renderCurrentStep()
      )}
    </UserPermissionAccessChecker>
  );
};
