import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import {
  BUSINESS_UNITS_RESOURCE,
  BUSINESS_UNITS_SUB_RESOURCE_NAME,
} from "@shared-constants";
import { Table } from "antd";
import { useRef } from "react";
import { BusinessUnitProcess } from "../../types";
import { ProcessEditDrawer, ProcessEditDrawerRef } from "../BusinessUnits";

type Props = {
  businessUnitId: number | null;
};

export const ProcessTable = ({ businessUnitId }: Props) => {
  const translate = useTranslate();
  const processEditDrawerRef = useRef<ProcessEditDrawerRef>(null);
  const { tableProps } = useTable<BusinessUnitProcess>({
    resource: BUSINESS_UNITS_RESOURCE.name,
    meta: {
      subResource: BUSINESS_UNITS_SUB_RESOURCE_NAME.processes,
      id: businessUnitId,
    },
    queryOptions: {
      enabled: !!businessUnitId,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  return (
    <>
      <Table {...tableProps} rowKey="id" scroll={{ x: true }}>
        <Table.Column
          dataIndex="name"
          title={translate("business_units.processes.name")}
        />
        <Table.Column
          dataIndex="description"
          title={translate("business_units.processes.description")}
        />
        <Table.Column
          title={translate("common.actions")}
          fixed="right"
          render={(_, record: BusinessUnitProcess) => (
            <ActionsColumnTable
              hasView={false}
              handleEdit={() => {
                processEditDrawerRef.current?.show(record.id);
              }}
              recordItemId={record.id}
              resourceName={BUSINESS_UNITS_RESOURCE.name}
              meta={{
                subResource: BUSINESS_UNITS_SUB_RESOURCE_NAME.processes,
                id: businessUnitId,
              }}
            />
          )}
        />
      </Table>

      <ProcessEditDrawer
        ref={processEditDrawerRef}
        businessUnitId={businessUnitId}
      />
    </>
  );
};
