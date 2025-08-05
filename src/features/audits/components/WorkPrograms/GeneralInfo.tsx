import {
  AuditWorkProgramDetail,
  AuditWorkProgramFromGetList,
} from "@features-audits/types";
import { getWorkProgramStatusTagColor } from "@features-audits/utils";
import { useTranslate } from "@refinedev/core";
import { Card, Descriptions, Tag } from "antd";

type WorkProgramGeneralInfoProps = {
  workProgram: AuditWorkProgramFromGetList | AuditWorkProgramDetail;
};

export const WorkProgramGeneralInfo = ({
  workProgram,
}: WorkProgramGeneralInfoProps) => {
  const translate = useTranslate();

  return (
    <Card title={translate("audits.work_programs.detail.general_info")}>
      <Descriptions
        column={{ xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 }}
        layout="horizontal"
        bordered
      >
        <Descriptions.Item
          label={translate("audits.work_programs.columns.control_objective")}
        >
          {workProgram.control_objective}
        </Descriptions.Item>
        <Descriptions.Item
          label={translate("audits.work_programs.columns.control_description")}
        >
          {workProgram.control_description}
        </Descriptions.Item>
        <Descriptions.Item
          label={translate("audits.work_programs.columns.risk_description")}
        >
          {workProgram.risk_description}
        </Descriptions.Item>
        <Descriptions.Item
          label={translate("audits.work_programs.columns.status")}
        >
          <Tag color={getWorkProgramStatusTagColor(workProgram.process_status)}>
            {translate(
              `audits.work_programs.status.${workProgram.process_status.toLowerCase()}`
            )}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item
          label={translate("audits.work_programs.columns.progress")}
        >
          {workProgram.process_percent}%
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
};
