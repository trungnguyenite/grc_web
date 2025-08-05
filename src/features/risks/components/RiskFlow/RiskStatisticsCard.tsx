import { useCustom, useTranslate } from "@refinedev/core";
import { Card, Typography } from "antd";
import { FileTextOutlined } from "@ant-design/icons";
import { RISK_STATISTICS_RESOURCE } from "@shared-constants";
import { RiskStatistics, RiskStatisticsCardProps } from "./types";

export const RiskStatisticsCard = ({ selectedRisk }: RiskStatisticsCardProps) => {
  const translate = useTranslate();
  
  const { data: statisticsData, isLoading } = useCustom<RiskStatistics>({
    url: `${RISK_STATISTICS_RESOURCE.name}`,
    method: "get",
    queryOptions: {
      enabled: true,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  return (
    <Card
      title={translate("risk_flow.reporting.title")}
      style={{ marginBottom: 24 }}
      loading={isLoading}
    >
      <Typography.Paragraph>
        <strong>{translate("risk_flow.selected_risk")}</strong> {selectedRisk.title}
      </Typography.Paragraph>
      
      {statisticsData?.data ? (
        <div style={{ marginTop: 16 }}>
          {(() => {
            const stats = statisticsData.data;
            
            return (
              <>
                {/* Overall Risk Metrics */}
                <Typography.Title level={5}>{translate("risk_flow.reporting.overall_metrics")}</Typography.Title>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', 
                  gap: '16px',
                  marginBottom: 24 
                }}>
                  <Card size="small" style={{ textAlign: 'center', backgroundColor: '#f6ffed', border: '1px solid #b7eb8f' }}>
                    <Typography.Text strong style={{ display: 'block', marginBottom: 8, color: '#389e0d' }}>
                      {translate("risk_flow.reporting.total_risks")}
                    </Typography.Text>
                    <Typography.Title level={2} style={{ margin: 0, color: '#52c41a' }}>
                      {stats.total_risks}
                    </Typography.Title>
                  </Card>
                  
                  <Card size="small" style={{ textAlign: 'center', backgroundColor: '#f6ffed', border: '1px solid #b7eb8f' }}>
                    <Typography.Text strong style={{ display: 'block', marginBottom: 8, color: '#389e0d' }}>
                      {translate("risk_flow.reporting.active_risks")}
                    </Typography.Text>
                    <Typography.Title level={2} style={{ margin: 0, color: '#52c41a' }}>
                      {stats.active_risks}
                    </Typography.Title>
                  </Card>
                  
                  <Card size="small" style={{ textAlign: 'center', backgroundColor: stats.expired_risks > 0 ? '#fff7e6' : '#f6ffed', border: stats.expired_risks > 0 ? '1px solid #ffd666' : '1px solid #b7eb8f' }}>
                    <Typography.Text strong style={{ display: 'block', marginBottom: 8, color: stats.expired_risks > 0 ? '#d48806' : '#389e0d' }}>
                      {translate("risk_flow.reporting.expired_risks")}
                    </Typography.Text>
                    <Typography.Title level={2} style={{ margin: 0, color: stats.expired_risks > 0 ? '#fa8c16' : '#52c41a' }}>
                      {stats.expired_risks}
                    </Typography.Title>
                  </Card>
                  
                  <Card size="small" style={{ textAlign: 'center', backgroundColor: stats.risks_above_appetite > 0 ? '#fff2f0' : '#f6ffed', border: stats.risks_above_appetite > 0 ? '1px solid #ffccc7' : '1px solid #b7eb8f' }}>
                    <Typography.Text strong style={{ display: 'block', marginBottom: 8, color: stats.risks_above_appetite > 0 ? '#cf1322' : '#389e0d' }}>
                      {translate("risk_flow.reporting.above_appetite")}
                    </Typography.Text>
                    <Typography.Title level={2} style={{ margin: 0, color: stats.risks_above_appetite > 0 ? '#ff4d4f' : '#52c41a' }}>
                      {stats.risks_above_appetite}
                    </Typography.Title>
                  </Card>
                </div>

                {/* Risk Scores */}
                <Typography.Title level={5}>{translate("risk_flow.reporting.risk_scores")}</Typography.Title>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                  gap: '16px',
                  marginBottom: 24 
                }}>
                  <Card size="small" style={{ textAlign: 'center', backgroundColor: '#f0f5ff', border: '1px solid #adc6ff' }}>
                    <Typography.Text strong style={{ display: 'block', marginBottom: 8, color: '#096dd9' }}>
                      {translate("risk_flow.reporting.average_risk_score")}
                    </Typography.Text>
                    <Typography.Title level={2} style={{ margin: 0, color: '#1890ff' }}>
                      {stats.average_risk_score.toFixed(1)}
                    </Typography.Title>
                  </Card>
                  
                  <Card size="small" style={{ textAlign: 'center', backgroundColor: '#f0f5ff', border: '1px solid #adc6ff' }}>
                    <Typography.Text strong style={{ display: 'block', marginBottom: 8, color: '#096dd9' }}>
                      {translate("risk_flow.reporting.average_residual_score")}
                    </Typography.Text>
                    <Typography.Title level={2} style={{ margin: 0, color: '#1890ff' }}>
                      {stats.average_residual_score.toFixed(1)}
                    </Typography.Title>
                  </Card>
                </div>

                {/* Risk Types Distribution */}
                <Typography.Title level={5}>{translate("risk_flow.reporting.risk_types_distribution")}</Typography.Title>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                  gap: '16px',
                }}>
                  {Object.entries(stats.by_risk_type).map(([key, riskType]) => (
                    <Card 
                      key={key} 
                      size="small" 
                      style={{ 
                        textAlign: 'center',
                        backgroundColor: '#fafafa',
                        border: '1px solid #d9d9d9'
                      }}
                    >
                      <Typography.Text strong style={{ display: 'block', marginBottom: 8, color: '#595959' }}>
                        {riskType.label}
                      </Typography.Text>
                      <Typography.Title level={2} style={{ margin: 0, color: riskType.count > 0 ? '#722ed1' : '#8c8c8c' }}>
                        {riskType.count}
                      </Typography.Title>
                      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                        {riskType.count === 1 ? translate("risk_flow.reporting.risk") : translate("risk_flow.reporting.risks")}
                      </Typography.Text>
                    </Card>
                  ))}
                </div>
              </>
            );
          })()}
        </div>
      ) : (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px 0',
          backgroundColor: '#fafafa',
          borderRadius: 8,
          marginTop: 16 
        }}>
          <FileTextOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
          <Typography.Text type="secondary">
            {translate("risk_flow.reporting.no_data")}
          </Typography.Text>
        </div>
      )}
    </Card>
  );
};