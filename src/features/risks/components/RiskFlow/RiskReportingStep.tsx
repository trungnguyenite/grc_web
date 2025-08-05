import { Risk } from "@features-risks/types";
import { RiskFlowContextType } from "./types";
import { RiskFlowNavigation } from "./RiskFlowNavigation";
import { RiskStatisticsCard } from "./RiskStatisticsCard";

type Props = {
  context: RiskFlowContextType;
  selectedRisk: Risk;
};

export const RiskReportingStep = ({ context, selectedRisk }: Props) => {
  return (
    <>
      <RiskStatisticsCard selectedRisk={selectedRisk} />
      <RiskFlowNavigation context={context} isLastStep />
    </>
  );
};