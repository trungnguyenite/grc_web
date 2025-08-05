import { Risk } from "@features-risks/types";
import { useTable } from "@refinedev/antd";
import { useList } from "@refinedev/core";
import { useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import { RISKS_RESOURCE, RISK_RATINGS_RESOURCE } from "@shared-constants";
import { formatStandardDate } from "@shared-utils/dates";
import { Table, Flex } from "antd";
import { memo } from "react";
import { evaluateRiskRatingFormula } from "../utils/risk-rating-formula";
import type { RiskRating } from "@features-configuration/types/risk-rating";
import type { RiskRatingProperty } from "@features-configuration/types/risk-rating-property";
import { getContrastTextColor } from "@shared-utils";

type Props = {
  setEditDrawerId: (id: number | null) => void;
  onRowSelectionChange?: (selectedRowKeys: React.Key[], selectedRows: Risk[]) => void;
  defaultSelectedRowKeys?: React.Key[];
  handleCreateButtonClick?: () => void;
  showActions?: {
    view?: boolean;
    edit?: boolean;
    delete?: boolean;
  };
  canEditRisks: boolean;
  canDeleteRisks: boolean;
};

export const RisksTable = memo(({ 
  setEditDrawerId, 
  onRowSelectionChange, 
  defaultSelectedRowKeys,
  handleCreateButtonClick,
  showActions = { view: true, edit: true, delete: true },
  canEditRisks,
  canDeleteRisks,
}: Props) => {
  const t = useTranslate();
  const { tableProps } = useTable<Risk>({
    resource: RISKS_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { data: riskRatingsData } = useList({
    resource: RISK_RATINGS_RESOURCE.name,
    queryOptions: { keepPreviousData: true },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const riskRatings: RiskRating[] = (riskRatingsData?.data as RiskRating[]) || [];

  // Row selection configuration
  const rowSelection = onRowSelectionChange ? {
    type: 'radio' as const,
    onChange: onRowSelectionChange,
    defaultSelectedRowKeys,
  } : undefined;

  return (
    <Table 
      {...tableProps} 
      rowKey="id" 
      tableLayout="auto"
      rowSelection={rowSelection}
    >
      <Table.Column<Risk>
        dataIndex="title"
        title={t("risks.fields.title", "Title")}
        minWidth={150}
      />
      <Table.Column<Risk>
        dataIndex="risk_type"
        title={t("risks.fields.risk_type", "Risk Type")}
        minWidth={150}
        render={(_, record) => {
          if (record.risk_type === "third_party") {
            return t("risks.options.risk_type.third_party", "Third Party Risk");
          }
          if (record.risk_type === "asset") {
            return t("risks.options.risk_type.asset", "Asset Risk");
          }
          if (record.risk_type === "business") {
            return t("risks.options.risk_type.business", "Business Risk");
          }
          return record.risk_type ?? "";
        }}
      />
      <Table.Column<Risk>
        dataIndex="review"
        title={t("risks.fields.review", "Review Date")}
        minWidth={150}
        render={(_, record) =>
          record.review ? formatStandardDate(record.review) : ""
        }
      />
      <Table.Column<Risk>
        dataIndex="workflow_owner"
        title={t("risks.fields.workflow_owner", "Workflow Owner")}
        render={(_, record) => record.workflow_owner ?? ""}
        minWidth={150}
      />
      <Table.Column<Risk>
        dataIndex="threats"
        title={t("risks.fields.threat_ids", "Threats")}
        render={(_, record) =>
          Array.isArray(record.threats)
            ? record.threats.map((threat) => threat.name).join(", ")
            : record.threats ?? ""
        }
        minWidth={150}
      />
      <Table.Column<Risk>
        dataIndex="vulnerabilities"
        title={t("risks.fields.vulnerability_ids", "Vulnerabilities")}
        render={(_, record) =>
          Array.isArray(record.vulnerabilities)
            ? record.vulnerabilities.map((vul) => vul.name).join(", ")
            : record.vulnerabilities ?? ""
        }
        minWidth={150}
      />
      <Table.Column<Risk>
        dataIndex="tags"
        title={t("risks.fields.tag_ids", "Tags")}
        render={(_, record) =>
          Array.isArray(record.tags)
            ? record.tags.map((tag) => tag.name).join(", ")
            : record.tags ?? ""
        }
        minWidth={150}
      />
      <Table.Column<Risk>
        dataIndex="business_units"
        title={t("risks.fields.business_unit_ids", "Business Units")}
        render={(_, record) =>
          Array.isArray(record.business_units)
            ? record.business_units.map((bu) => bu.name).join(", ")
            : record.business_units ?? ""
        }
        minWidth={150}
      />
      <Table.Column<Risk>
        dataIndex="related_assets"
        title={t("risks.fields.asset_ids", "Assets")}
        render={(_, record) =>
          Array.isArray(record.related_assets)
            ? record.related_assets.map((asset) => asset.name).join(", ")
            : record.related_assets ?? ""
        }
        minWidth={150}
      />
      <Table.Column<Risk>
        dataIndex="risk_mitigation_strategy"
        title={t("risks.fields.risk_mitigation_strategy_id", "Risk Mitigation Strategy")}
        render={(_, record) => {
          if (
            record.risk_mitigation_strategy &&
            typeof record.risk_mitigation_strategy === 'object' &&
            'name' in record.risk_mitigation_strategy &&
            record.risk_mitigation_strategy.name
          ) {
            return String(record.risk_mitigation_strategy.name);
          }
          return "-";
        }}
        minWidth={150}
      />
      {riskRatings.map((rating: RiskRating) => (
        <Table.Column
          key={rating.id}
          title={rating.name}
          render={(_: unknown, record: Risk) => {
            const result = evaluateRiskRatingFormula(rating.formula, record);
            if (result == null) return null;
            let matchedProp: RiskRatingProperty | undefined = rating.properties.find(
              (prop: RiskRatingProperty) => {
                if (typeof prop.value === 'string') {
                  const val = parseFloat(prop.value);
                  return !isNaN(val) && val === result;
                }
                return false;
              }
            );
            if (!matchedProp) {
              matchedProp = rating.properties.find((prop: RiskRatingProperty) => {
                if (typeof prop.value === 'string' && prop.value.includes("-")) {
                  const [min, max] = prop.value.split("-").map(Number);
                  return !isNaN(min) && !isNaN(max) && result >= min && result <= max;
                }
                return false;
              });
            }
            if (!matchedProp) return result;
            const textColor = matchedProp.color
              ? getContrastTextColor(matchedProp.color)
              : undefined;
            return (
              <Flex
                align="center"
                justify="center"
                style={{
                  backgroundColor: matchedProp.color || undefined,
                  color: textColor || undefined,
                  borderRadius: 4,
                  minHeight: 28,
                  minWidth: 60,
                  fontWeight: 500,
                }}
              >
                {matchedProp.name}
              </Flex>
            );
          }}
        />
      ))}
      <Table.Column<Risk>
        fixed="right"
        title={t("common.actions")}
        dataIndex="actions"
        minWidth={150}
        render={(_, record) => (
          <ActionsColumnTable
            recordItemId={record.id}
            resourceName={RISKS_RESOURCE.name}
            hasView={showActions.view}
            hasEdit={showActions.edit && canEditRisks}
            hasDelete={showActions.delete && canDeleteRisks}
            handleEdit={() => {
              setEditDrawerId(record.id);
            }}
          />
        )}
      />
    </Table>
  );
});
