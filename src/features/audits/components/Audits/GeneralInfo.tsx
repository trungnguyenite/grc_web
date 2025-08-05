import { STATUS_COLORS } from "@features-audits/constants";
import { Audit, AuditDetail } from "@features-audits/types";
import { BusinessUnit } from "@features-organization/types";
import { useOne, useTranslate } from "@refinedev/core";
import { BUSINESS_UNITS_RESOURCE } from "@shared-constants";
import { formatStandardDate } from "@shared-utils";
import { Card, Descriptions, Skeleton, Tag } from "antd";
import { useMemo } from "react";

type AuditGeneralInfoProps = {
  audit: Audit | AuditDetail;
  canViewBusinessUnits: boolean;
};

const getBusinessId = (audit: Audit | AuditDetail) => {
  if (typeof audit.business_unit === "number") {
    return audit.business_unit;
  }
  return audit.business_unit.id;
};

export const AuditGeneralInfo = ({
  audit,
  canViewBusinessUnits,
}: AuditGeneralInfoProps) => {
  const translate = useTranslate();

  const { data: businessUnitData, isFetching: isBusinessUnitLoading } =
    useOne<BusinessUnit>({
      resource: BUSINESS_UNITS_RESOURCE.name,
      id: getBusinessId(audit),
      queryOptions: {
        enabled:
          typeof audit.business_unit === "number" && canViewBusinessUnits,
      },
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

  const formattedTimeline = useMemo(() => {
    if (!audit) return "";

    const fromDate = formatStandardDate(audit.audit_timeline_from);
    const toDate = formatStandardDate(audit.audit_timeline_to);
    return `${fromDate} - ${toDate}`;
  }, [audit]);

  const formattedCoverage = useMemo(() => {
    if (!audit) return "";

    const fromDate = formatStandardDate(audit.audit_coverage_from);
    const toDate = formatStandardDate(audit.audit_coverage_to);
    return `${fromDate} - ${toDate}`;
  }, [audit]);

  const formattedProcesses = useMemo(() => {
    if (!audit?.processes || audit.processes.length === 0) return "-";

    return audit.processes.map((process) => process.name).join(", ");
  }, [audit]);

  return (
    <Card
      title={translate("audits.audit_plans.details.general_info")}
      style={{ marginBottom: 16 }}
    >
      <Descriptions
        column={{ xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 }}
        layout="horizontal"
        bordered
      >
        <Descriptions.Item
          label={translate("audits.audit_plans.columns.title")}
        >
          {audit.title}
        </Descriptions.Item>
        <Descriptions.Item
          label={translate("audits.audit_plans.columns.status")}
        >
          <Tag color={STATUS_COLORS[audit.status] || "default"}>
            {translate(`audits.options.status.${audit.status.toLowerCase()}`)}
          </Tag>
        </Descriptions.Item>
        {canViewBusinessUnits && (
          <Descriptions.Item
            label={translate("audits.audit_plans.columns.business_unit")}
          >
            {isBusinessUnitLoading ? (
              <Skeleton.Input active size="small" />
            ) : typeof audit.business_unit === "number" ? (
              businessUnitData?.data?.name
            ) : (
              audit.business_unit?.name
            )}
          </Descriptions.Item>
        )}
        <Descriptions.Item
          label={translate("audits.audit_plans.columns.processes")}
        >
          {formattedProcesses}
        </Descriptions.Item>
        <Descriptions.Item
          label={translate("audits.audit_plans.columns.sourcing")}
        >
          {translate(`audits.options.sourcing.${audit.sourcing.toLowerCase()}`)}
        </Descriptions.Item>
        <Descriptions.Item
          label={translate("audits.audit_plans.columns.timeline")}
        >
          {formattedTimeline}
        </Descriptions.Item>
        <Descriptions.Item
          label={translate("audits.audit_plans.details.coverage")}
        >
          {formattedCoverage}
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
};
