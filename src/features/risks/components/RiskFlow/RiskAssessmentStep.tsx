import { useTranslate } from "@refinedev/core";
import { Card, Typography } from "antd";
import { Risk } from "@features-risks/types";
import { RiskFlowContextType } from "./types";
import { RiskFlowNavigation } from "./RiskFlowNavigation";

type Props = {
  context: RiskFlowContextType;
  selectedRisk: Risk;
};

export const RiskAssessmentStep = ({ context, selectedRisk }: Props) => {
  const translate = useTranslate();

  return (
    <>
      <Card
        title={translate("risk_flow.assessment.title")}
        style={{ marginBottom: 24 }}
      >
        <Typography.Paragraph>
          <strong>{translate("risks.fields.title")}:</strong> {selectedRisk.title}
        </Typography.Paragraph>
        <Typography.Paragraph>
          <strong>{translate("risks.fields.description")}:</strong> {selectedRisk.description || translate("risk_flow.no_description")}
        </Typography.Paragraph>
        <Typography.Paragraph>
          <strong>{translate("risks.fields.risk_score")}:</strong> {selectedRisk.risk_score || translate("risk_flow.not_calculated")}
        </Typography.Paragraph>
        <Typography.Paragraph>
          <strong>{translate("risks.fields.residual_risk")}:</strong> {selectedRisk.residual_risk}
        </Typography.Paragraph>
      </Card>
      <RiskFlowNavigation context={context} />
    </>
  );
};