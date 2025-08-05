import { Team } from "@features-organization/types";
import { useTable } from "@refinedev/antd";
import { BaseKey, useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import { TEAMS_MANAGEMENT_RESOURCE } from "@shared-constants";
import { Table } from "antd";
import { memo } from "react";

type TeamsManagementTableProps = {
  showEditDrawer: (id: BaseKey) => void;
};

export const TeamsManagementTable = memo(
  ({ showEditDrawer }: TeamsManagementTableProps) => {
    const translate = useTranslate();

    const { tableProps } = useTable({
      resource: TEAMS_MANAGEMENT_RESOURCE.name,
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
            title={translate("teams_management.table.name")}
          />
          <Table.Column
            title={translate("common.actions")}
            fixed="right"
            render={(_value, record: Team) => (
              <ActionsColumnTable
                handleEdit={() => showEditDrawer(record.id)}
                recordItemId={record.id}
                resourceName={TEAMS_MANAGEMENT_RESOURCE.name}
                hasEdit={true}
                hasDelete={true}
              />
            )}
          />
        </Table>
      </>
    );
  }
);
