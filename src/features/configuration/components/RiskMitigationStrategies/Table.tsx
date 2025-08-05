import { RiskMitigationStrategy } from "@features-configuration/types";
import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components/ActionsColumnTable";
import { RISK_MITIGATION_STRATEGIES_RESOURCE } from "@shared-constants";
import { Table } from "antd";
import { memo, useRef } from "react";
import { RiskMitigationStrategyEditDrawer } from "./EditDrawer";

type RiskMitigationStrategiesTableProps = {
  canChangeRiskRatings: boolean;
};

export const RiskMitigationStrategiesTable = memo(({ canChangeRiskRatings }: RiskMitigationStrategiesTableProps) => {
  const translate = useTranslate();
  const { tableProps } = useTable<RiskMitigationStrategy>({
    resource: RISK_MITIGATION_STRATEGIES_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const editDrawerRef = useRef<any>(null);

  return (
    <>
      <Table {...tableProps} rowKey="id" tableLayout="auto">
        <Table.Column<RiskMitigationStrategy> dataIndex="name" title={translate("risk_mitigation_strategies.table.name")} />
        <Table.Column<RiskMitigationStrategy>
          title={translate("common.actions")}
          dataIndex="actions"
          key="actions"
          align="center"
          fixed="right"
          render={(_, record) => (
            <ActionsColumnTable
              recordItemId={record.id}
              resourceName={RISK_MITIGATION_STRATEGIES_RESOURCE.name}
              handleEdit={() => {
                editDrawerRef.current?.show?.(record.id);
              }}
              hasView
              hasEdit={canChangeRiskRatings}
              hasDelete={canChangeRiskRatings}
            />
          )}
        />
      </Table>
      {canChangeRiskRatings && (
        <RiskMitigationStrategyEditDrawer ref={editDrawerRef} />
      )}
    </>
  );
});
