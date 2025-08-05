import { AuditMeasurementClass } from "@features-configuration/types";
import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { AUDIT_MEASUREMENT_CLASSES_RESOURCE } from "@shared-constants";
import { Table } from "antd";
import { ActionsColumnTable } from "@shared-components/ActionsColumnTable";
import { AuditMeasurementClassEditDrawer, AuditMeasurementClassEditDrawerHandle } from "./EditDrawer";
import { useRef } from "react";

export const AuditMeasurementClassesTable = () => {
  const translate = useTranslate();
  const { tableProps } = useTable<AuditMeasurementClass>({
    resource: AUDIT_MEASUREMENT_CLASSES_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const editDrawerRef = useRef<AuditMeasurementClassEditDrawerHandle>(null);

  return (
    <>
      <Table
        {...tableProps}
        rowKey="id"
        pagination={false}
        scroll={{ x: true }}
      >
        <Table.Column<AuditMeasurementClass>
          title={translate("audit_measurement_classes.table.name")}
          dataIndex="name"
        />
        <Table.Column<AuditMeasurementClass>
          title={translate("audit_measurement_classes.table.slug")}
          dataIndex="slug"
        />
        <Table.Column<AuditMeasurementClass>
          title={translate("audit_measurement_classes.table.order")}
          dataIndex="order"
        />
        <Table.Column<AuditMeasurementClass>
          title={translate("audit_measurement_classes.table.properties_count")}
          render={(_, record) => record.properties?.length ?? 0}
        />
        <Table.Column<AuditMeasurementClass>
          title={translate("common.actions")}
          dataIndex="actions"
          key="actions"
          align="center"
          fixed="right"
          render={(_, record) => (
            <ActionsColumnTable
              recordItemId={record.id}
              resourceName={AUDIT_MEASUREMENT_CLASSES_RESOURCE.name}
              handleEdit={() => {
                editDrawerRef.current?.show(record.id);
              }}
              hasView
              hasEdit
              hasDelete
            />
          )}
        />
      </Table>
      <AuditMeasurementClassEditDrawer ref={editDrawerRef} />
    </>
  );
};
