import { useTranslate } from "@refinedev/core";
import { Card, Typography } from "antd";
import { Risk } from "@features-risks/types";
import { RiskFlowContextType } from "./types";
import { RiskFlowNavigation } from "./RiskFlowNavigation";

type Props = {
  context: RiskFlowContextType;
  selectedRisk: Risk;
};

export const RiskMonitoringStep = ({ context, selectedRisk }: Props) => {
  const translate = useTranslate();

  return (
    <>
      <Card
        title={translate("risk_flow.monitoring.title")}
        style={{ marginBottom: 24 }}
      >
        <Typography.Paragraph>
          <strong>{translate("risks.fields.title")}:</strong> {selectedRisk.title}
        </Typography.Paragraph>
        <Typography.Paragraph>
          <strong>{translate("risks.fields.review")}:</strong> {selectedRisk.review}
        </Typography.Paragraph>
        <Typography.Paragraph>
          <strong>{translate("risks.fields.workflow_status")}:</strong> {selectedRisk.workflow_status || translate("risk_flow.not_set")}
        </Typography.Paragraph>
        <Typography.Paragraph>
          <strong>{translate("risks.fields.controls_issues")}:</strong> {selectedRisk.controls_issues}
        </Typography.Paragraph>
        <Typography.Paragraph>
          <strong>{translate("risks.fields.exceptions_issues")}:</strong> {selectedRisk.exceptions_issues}
        </Typography.Paragraph>
      </Card>
      <RiskFlowNavigation context={context} />
    </>
  );
};