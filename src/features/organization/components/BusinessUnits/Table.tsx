import { BusinessUnit } from "@features-organization/types";
import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import { BUSINESS_UNITS_RESOURCE } from "@shared-constants";
import { Table } from "antd";
import { memo, useRef } from "react";
import {
  BusinessUnitEditDrawer,
  BusinessUnitEditDrawerHandle,
} from "./EditDrawer";

type BusinessUnitsTableProps = {
  canChangeBusinessUnits: boolean;
};

export const BusinessUnitsTable = memo(({ canChangeBusinessUnits }: BusinessUnitsTableProps) => {
  const { tableProps } = useTable<BusinessUnit>({
    resource: BUSINESS_UNITS_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const translate = useTranslate();

  const editDrawerRef = useRef<BusinessUnitEditDrawerHandle>(null);

  return (
    <>
      <Table {...tableProps} rowKey="id" scroll={{ x: true }}>
        <Table.Column
          dataIndex="name"
          title={translate("business_units.table.name")}
        />
        <Table.Column
          dataIndex="description"
          title={translate("business_units.table.description")}
        />
        <Table.Column
          title={translate("business_units.table.contact")}
          render={(_, record: BusinessUnit) => {
            if (!record.contact_user) return "";
            return `${record.contact_user.fullname || ""} (${record.contact_user.email || ""})`;
          }}
        />
        <Table.Column
          title={translate("common.actions")}
          fixed="right"
          render={(_, record: BusinessUnit) => (
            <ActionsColumnTable
              recordItemId={record.id}
              handleEdit={() => editDrawerRef.current?.show(record.id)}
              resourceName={BUSINESS_UNITS_RESOURCE.name}
              hasDelete={canChangeBusinessUnits}
              hasEdit={canChangeBusinessUnits}
            />
          )}
        />
      </Table>
      <BusinessUnitEditDrawer ref={editDrawerRef} />
    </>
  );
});
