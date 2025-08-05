import { useTranslate } from "@refinedev/core";
import { Badge, Card, Flex, Progress, Steps, Typography } from "antd";
import {
  AlertOutlined,
  BarChartOutlined,
  EyeOutlined,
  FileTextOutlined,
  SafetyOutlined,
} from "@ant-design/icons";
import { RiskFlowStep, RiskFlowContextType } from "./types";

type Props = {
  context: RiskFlowContextType;
};

export const RiskFlowHeader = ({ context }: Props) => {
  const translate = useTranslate();
  const {
    current,
    selectedRisk,
    isSetCurrentPending,
    progressPercentage,
    handleChangeStep,
    getStepDescription,
  } = context;

  return (
    <Card
      style={{
        marginBottom: 24,
        borderRadius: 12,
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
        border: "1px solid #f0f0f0",
      }}
      styles={{ body: { padding: "24px" } }}
    >
      {/* Progress Header */}
      <Flex
        justify="space-between"
        align="center"
        style={{ marginBottom: 16 }}
      >
        <div>
          <Typography.Title level={4} style={{ margin: 0, color: "#1f2937" }}>
            {translate("risk_flow.title")}
          </Typography.Title>
          <Typography.Text type="secondary" style={{ fontSize: 14 }}>
            {getStepDescription(current)}
          </Typography.Text>
        </div>
        <div style={{ textAlign: "right" }}>
          <Progress
            percent={progressPercentage}
            size="small"
            style={{ minWidth: 200, marginBottom: 4 }}
            strokeColor={{
              "0%": "#ff4d4f",
              "100%": "#52c41a",
            }}
          />
          <Typography.Text style={{ fontSize: 12, color: "#6b7280" }}>
            {translate("risk_flow.progress_text", {
              current: current + 1,
              total: 5,
              percentage: Math.round(progressPercentage)
            })}
          </Typography.Text>
        </div>
      </Flex>

      {/* Enhanced Steps Component */}
      <Steps
        type="navigation"
        current={current}
        onChange={handleChangeStep}
        style={{
          marginTop: 8,
        }}
        items={[
          {
            status:
              current == 0 ? "process" : current > 0 ? "finish" : "wait",
            title: (
              <Flex align="center" gap={8}>
                <span>{translate("risk_flow.steps.identification")}</span>
                {selectedRisk && (
                  <Badge
                    count={1}
                    size="small"
                    style={{
                      backgroundColor: "#52c41a",
                      fontSize: "10px",
                      height: "18px",
                      minWidth: "18px",
                      lineHeight: "18px",
                      borderRadius: "50%",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 0,
                    }}
                  />
                )}
              </Flex>
            ),
            icon: <AlertOutlined />,
            disabled: isSetCurrentPending,
          },
          {
            status:
              current == 1 ? "process" : current > 1 ? "finish" : "wait",
            title: translate("risk_flow.steps.assessment"),
            icon: <BarChartOutlined />,
            disabled: isSetCurrentPending,
          },
          {
            status:
              current == 2 ? "process" : current > 2 ? "finish" : "wait",
            title: translate("risk_flow.steps.treatment"),
            icon: <SafetyOutlined />,
            disabled: isSetCurrentPending,
          },
          {
            status:
              current == 3 ? "process" : current > 3 ? "finish" : "wait",
            title: translate("risk_flow.steps.monitoring"),
            icon: <EyeOutlined />,
            disabled: isSetCurrentPending,
          },
          {
            status:
              current == 4 ? "process" : current > 4 ? "finish" : "wait",
            title: translate("risk_flow.steps.reporting"),
            icon: <FileTextOutlined />,
            disabled: isSetCurrentPending,
          },
        ]}
      />

      {/* Selected Risk Summary */}
      {selectedRisk && (
        <Flex
          gap={16}
          style={{
            marginTop: 20,
            padding: "12px 16px",
            backgroundColor: "#fff2f0",
            borderRadius: 8,
            border: "1px solid #ffccc7",
          }}
        >
          <div>
            <Typography.Text
              strong
              style={{ fontSize: 12, color: "#374151" }}
            >
              {translate("risk_flow.selected_risk")}
            </Typography.Text>
            <br />
            <Typography.Text style={{ fontSize: 13, color: "#6b7280" }}>
              {selectedRisk.title}
            </Typography.Text>
          </div>
          {selectedRisk.risk_type && (
            <div>
              <Typography.Text
                strong
                style={{ fontSize: 12, color: "#374151" }}
              >
                {translate("risk_flow.risk_type")}
              </Typography.Text>
              <br />
              <Typography.Text style={{ fontSize: 13, color: "#6b7280" }}>
                {translate(`risks.options.risk_type.${selectedRisk.risk_type}`)}
              </Typography.Text>
            </div>
          )}
        </Flex>
      )}
    </Card>
  );
};