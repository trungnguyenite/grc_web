import { useTranslate } from "@refinedev/core";
import { Button, Card, Flex } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { RiskFlowStep, RiskFlowContextType } from "./types";

type Props = {
  context: RiskFlowContextType;
  isLastStep?: boolean;
};

export const RiskFlowNavigation = ({ context, isLastStep = false }: Props) => {
  const translate = useTranslate();
  const { current, handlePreviousStep, handleNextStep, canGoNext } = context;

  return (
    <Card style={{ marginTop: 24 }}>
      <Flex justify="space-between" align="center">
        <Button
          icon={<LeftOutlined />}
          disabled={current === 0}
          style={{ opacity: current === 0 ? 0.5 : 1 }}
          onClick={handlePreviousStep}
        >
          {translate("risk_flow.navigation.previous_step")}
        </Button>
        {isLastStep ? (
          <Button type="primary" disabled style={{ opacity: 0.6 }}>
            {translate("risk_flow.navigation.finish")}
          </Button>
        ) : (
          <Button
            type="primary"
            icon={<RightOutlined />}
            iconPosition="end"
            onClick={handleNextStep}
            disabled={!canGoNext()}
          >
            {translate("risk_flow.navigation.next_step")}
          </Button>
        )}
      </Flex>
    </Card>
  );
};