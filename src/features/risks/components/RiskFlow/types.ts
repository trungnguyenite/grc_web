import { Risk } from "@features-risks/types";

export enum RiskFlowStep {
  RISK_IDENTIFICATION = 0,
  RISK_ASSESSMENT = 1,
  RISK_TREATMENT = 2,
  RISK_MONITORING = 3,
  RISK_REPORTING = 4,
}

export type RiskStatistics = {
  total_risks: number;
  active_risks: number;
  deleted_risks: number;
  expired_risks: number;
  risks_above_appetite: number;
  by_risk_type: {
    [key: string]: {
      label: string;
      count: number;
    };
  };
  average_risk_score: number;
  average_residual_score: number;
};

export type RiskFlowContextType = {
  current: RiskFlowStep;
  selectedRisk: Risk | null;
  isSetCurrentPending: boolean;
  createDrawerOpen: boolean;
  editDrawerId: number | null;
  progressPercentage: number;
  handleChangeStep: (value: RiskFlowStep) => void;
  handlePreviousStep: () => void;
  handleNextStep: () => void;
  canGoNext: () => boolean;
  setSelectedRisk: (risk: Risk | null) => void;
  setCreateDrawerOpen: (open: boolean) => void;
  setEditDrawerId: (id: number | null) => void;
  getStepDescription: (step: RiskFlowStep) => string;
};

export type RiskStatisticsCardProps = {
  selectedRisk: Risk;
};