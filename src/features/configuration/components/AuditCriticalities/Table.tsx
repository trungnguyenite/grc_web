import { AuditCriticality } from "@features-configuration/types";
import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { AUDIT_CRITICALITIES_RESOURCE } from "@shared-constants";
import { Table } from "antd";
import { ActionsColumnTable } from "@shared-components/ActionsColumnTable";
import {
  AuditCriticalityEditDrawer,
  AuditCriticalityEditDrawerHandle,
} from "./EditDrawer";
import { useRef } from "react";

type AuditCriticalitiesTableProps = {
  canChangeAuditCriticalityRatings: boolean;
};

export const AuditCriticalitiesTable = ({
  canChangeAuditCriticalityRatings,
}: AuditCriticalitiesTableProps) => {
  const translate = useTranslate();
  const { tableProps } = useTable<AuditCriticality>({
    resource: AUDIT_CRITICALITIES_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const editDrawerRef = useRef<AuditCriticalityEditDrawerHandle>(null);

  return (
    <>
      <Table
        {...tableProps}
        rowKey="id"
        pagination={false}
        scroll={{ x: true }}
      >
        <Table.Column<AuditCriticality>
          title={translate("audit_criticalities.table.name")}
          dataIndex="name"
        />
        <Table.Column<AuditCriticality>
          title={translate("audit_criticalities.table.slug")}
          dataIndex="slug"
        />
        <Table.Column<AuditCriticality>
          title={translate("audit_criticalities.table.formula")}
          dataIndex="formula"
        />
        <Table.Column<AuditCriticality>
          title={translate("audit_criticalities.table.order")}
          dataIndex="order"
        />
        <Table.Column<AuditCriticality>
          title={translate("audit_criticalities.table.properties_count")}
          render={(_, record) => record.properties?.length ?? 0}
        />
        <Table.Column<AuditCriticality>
          title={translate("common.actions")}
          dataIndex="actions"
          key="actions"
          align="center"
          fixed="right"
          render={(_, record) => (
            <ActionsColumnTable
              recordItemId={record.id}
              resourceName={AUDIT_CRITICALITIES_RESOURCE.name}
              handleEdit={() => {
                editDrawerRef.current?.show(record.id);
              }}
              hasView
              hasEdit={canChangeAuditCriticalityRatings}
              hasDelete={canChangeAuditCriticalityRatings}
            />
          )}
        />
      </Table>
      {canChangeAuditCriticalityRatings && (
        <AuditCriticalityEditDrawer ref={editDrawerRef} />
      )}
    </>
  );
};
