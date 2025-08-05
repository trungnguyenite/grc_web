import { useOne, useTranslate } from "@refinedev/core";
import { Descriptions, Card, Button, Flex } from "antd";
import { useParams } from "react-router";
import { RiskMitigationStrategy } from "@features-configuration/types";
import { LogEntriesModal, LogEntriesModalRef } from "@features-log-entries/components";
import { LogEntryModel } from "@features-log-entries/types";
import { COLUMNS_RESPONSIVE, RISK_MITIGATION_STRATEGIES_RESOURCE } from "@shared-constants";
import { HistoryOutlined } from "@ant-design/icons";
import { useRef } from "react";

export const RiskMitigationStrategyDetailPage = () => {
  const { id } = useParams();
  const translate = useTranslate();
  const logModalRef = useRef<LogEntriesModalRef>(null);
  
  const { data, isLoading } = useOne<RiskMitigationStrategy>({
    resource: RISK_MITIGATION_STRATEGIES_RESOURCE.name,
    id: id as string,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const record = data?.data;

  const handleViewLogs = () => {
    if (id) {
      logModalRef.current?.show(
        LogEntryModel.RECOMMENDATION,
        parseInt(id),
        translate('risk_mitigation_strategies.logs.title', 'Risk Mitigation Strategy Activity Log')
      );
    }
  };

  return (
    <>
      <Card 
        loading={isLoading} 
        title="Risk Mitigation Strategy Details"
        extra={
          <Button 
            icon={<HistoryOutlined />} 
            onClick={handleViewLogs}
            type="default"
          >
            {translate("common.view_logs", "View Logs")}
          </Button>
        }
      >
        {record && (
          <Descriptions bordered column={COLUMNS_RESPONSIVE} size="small">
            <Descriptions.Item label="ID">{record.id}</Descriptions.Item>
            <Descriptions.Item label="Name">{record.name}</Descriptions.Item>
            <Descriptions.Item label="Organizer">{record.organizer}</Descriptions.Item>
            <Descriptions.Item label="Created At">{record.created_at}</Descriptions.Item>
            <Descriptions.Item label="Updated At">{record.updated_at}</Descriptions.Item>
            <Descriptions.Item label="Created By">{record.created_by}</Descriptions.Item>
            <Descriptions.Item label="Updated By">{record.updated_by}</Descriptions.Item>
          </Descriptions>
        )}
      </Card>

      <LogEntriesModal ref={logModalRef} />
    </>
  );
}; 