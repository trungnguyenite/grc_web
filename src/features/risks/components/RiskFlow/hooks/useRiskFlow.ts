import { useCallback, useState, useTransition } from "react";
import { useTranslate } from "@refinedev/core";
import { message } from "antd";
import { Risk } from "@features-risks/types";
import { RiskFlowStep, RiskFlowContextType } from "../types";

export const useRiskFlow = (): RiskFlowContextType => {
  const translate = useTranslate();
  const [current, setCurrent] = useState<RiskFlowStep>(
    RiskFlowStep.RISK_IDENTIFICATION
  );
  const [isSetCurrentPending, startSetCurrentTransition] = useTransition();
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false);
  const [editDrawerId, setEditDrawerId] = useState<number | null>(null);
  const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null);

  const handleChangeStep = useCallback(
    (value: RiskFlowStep) => {
      // Allow going backward to any completed step
      if (value < current) {
        startSetCurrentTransition(() => {
          setCurrent(value);
        });
        return;
      }

      // Check requirements for moving forward
      if (value !== RiskFlowStep.RISK_IDENTIFICATION && !selectedRisk) {
        message.warning(translate("risk_flow.warnings.select_risk"));
        return;
      }

      // Allow moving to the next step or same step
      if (value <= current + 1) {
        startSetCurrentTransition(() => {
          setCurrent(value);
        });
      } else {
        // Show guidance for skipping ahead
        let warningMessage = "";
        if (value === RiskFlowStep.RISK_ASSESSMENT && !selectedRisk) {
          warningMessage = translate("risk_flow.warnings.select_risk");
        } else if (value === RiskFlowStep.RISK_TREATMENT && !selectedRisk) {
          warningMessage = translate("risk_flow.warnings.select_risk");
        } else if (value === RiskFlowStep.RISK_MONITORING && !selectedRisk) {
          warningMessage = translate("risk_flow.warnings.select_risk");
        } else {
          warningMessage = translate("risk_flow.warnings.complete_previous_steps");
        }
        message.warning(warningMessage);
      }
    },
    [current, selectedRisk, translate]
  );

  // Calculate progress percentage
  const progressPercentage = ((current + 1) / 5) * 100;

  // Helper function to get step description
  const getStepDescription = useCallback((step: RiskFlowStep) => {
    switch (step) {
      case RiskFlowStep.RISK_IDENTIFICATION:
        return translate("risk_flow.steps.identification_description");
      case RiskFlowStep.RISK_ASSESSMENT:
        return translate("risk_flow.steps.assessment_description");
      case RiskFlowStep.RISK_TREATMENT:
        return translate("risk_flow.steps.treatment_description");
      case RiskFlowStep.RISK_MONITORING:
        return translate("risk_flow.steps.monitoring_description");
      case RiskFlowStep.RISK_REPORTING:
        return translate("risk_flow.steps.reporting_description");
      default:
        return "";
    }
  }, [translate]);

  // Navigation functions
  const handlePreviousStep = useCallback(() => {
    if (current > 0) {
      handleChangeStep(current - 1);
    }
  }, [current, handleChangeStep]);

  const handleNextStep = useCallback(() => {
    if (current < 4) {
      handleChangeStep(current + 1);
    }
  }, [current, handleChangeStep]);

  // Check if next step is available
  const canGoNext = useCallback(() => {
    if (current === RiskFlowStep.RISK_IDENTIFICATION) {
      return selectedRisk !== null;
    }
    return current < 4;
  }, [current, selectedRisk]);

  return {
    current,
    selectedRisk,
    isSetCurrentPending,
    createDrawerOpen,
    editDrawerId,
    progressPercentage,
    handleChangeStep,
    handlePreviousStep,
    handleNextStep,
    canGoNext,
    setSelectedRisk,
    setCreateDrawerOpen,
    setEditDrawerId,
    getStepDescription,
  };
};