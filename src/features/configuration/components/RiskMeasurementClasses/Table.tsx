import { RiskMeasurementClass } from "@features-configuration/types";
import { useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components/ActionsColumnTable";
import { RISK_MEASUREMENT_CLASSES_RESOURCE } from "@shared-constants";
import { Table, TableProps } from "antd";
import { memo, useRef } from "react";
import { RiskMeasurementClassEditDrawer } from "./EditDrawer";

type Props = {
  tableProps: TableProps<RiskMeasurementClass>;
  canChangeRiskMeasurementClasses: boolean;
};

export const RiskMeasurementClassesTable = memo(({ tableProps, canChangeRiskMeasurementClasses }: Props) => {
  const translate = useTranslate();
  const editDrawerRef = useRef<any>(null);

  return (
    <>
      <Table {...tableProps} rowKey="id" tableLayout="auto">
        <Table.Column<RiskMeasurementClass>
          dataIndex="name"
          title={translate("risk_measurement_classes.table.name")}
        />
        <Table.Column<RiskMeasurementClass>
          dataIndex="slug"
          title={translate("risk_measurement_classes.table.slug")}
        />
        <Table.Column<RiskMeasurementClass>
          dataIndex="order"
          title={translate("risk_measurement_classes.table.order")}
        />
        <Table.Column<RiskMeasurementClass>
          title={translate("risk_measurement_classes.table.properties_count")}
          render={(_, record) => record.properties?.length ?? 0}
        />
        <Table.Column<RiskMeasurementClass>
          title={translate("common.actions")}
          dataIndex="actions"
          key="actions"
          align="center"
          fixed="right"
          render={(_, record) => (
            <ActionsColumnTable
              recordItemId={record.id}
              resourceName={RISK_MEASUREMENT_CLASSES_RESOURCE.name}
              handleEdit={() => {
                editDrawerRef.current?.show?.(record.id);
              }}
              hasView
              hasEdit={canChangeRiskMeasurementClasses}
              hasDelete={canChangeRiskMeasurementClasses}
            />
          )}
        />
      </Table>
      {canChangeRiskMeasurementClasses && (
        <RiskMeasurementClassEditDrawer ref={editDrawerRef} />
      )}
    </>
  );
});
