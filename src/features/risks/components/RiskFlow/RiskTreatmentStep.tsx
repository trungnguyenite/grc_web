import { useTranslate } from "@refinedev/core";
import { Card, Typography } from "antd";
import { Risk } from "@features-risks/types";
import { RiskFlowContextType } from "./types";
import { RiskFlowNavigation } from "./RiskFlowNavigation";

type Props = {
  context: RiskFlowContextType;
  selectedRisk: Risk;
};

export const RiskTreatmentStep = ({ context, selectedRisk }: Props) => {
  const translate = useTranslate();

  return (
    <>
      <Card
        title={translate("risk_flow.treatment.title")}
        style={{ marginBottom: 24 }}
      >
        <Typography.Paragraph>
          <strong>{translate("risks.fields.title")}:</strong> {selectedRisk.title}
        </Typography.Paragraph>
        <Typography.Paragraph>
          <strong>{translate("risks.fields.description_threats")}:</strong> {selectedRisk.description_threats}
        </Typography.Paragraph>
        <Typography.Paragraph>
          <strong>{translate("risks.fields.description_vulnerabilities")}:</strong> {selectedRisk.description_vulnerabilities}
        </Typography.Paragraph>
        <Typography.Paragraph>
          <strong>{translate("risks.fields.risk_mitigation_strategy_id")}:</strong> {selectedRisk.risk_mitigation_strategy ? translate("risk_flow.assigned") : translate("risk_flow.not_assigned")}
        </Typography.Paragraph>
      </Card>
      <RiskFlowNavigation context={context} />
    </>
  );
};