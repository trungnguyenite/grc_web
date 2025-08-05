import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import { THIRD_PARTIES_RESOURCE } from "@shared-constants";
import { Table } from "antd";
import { ColumnType } from "antd/es/table";
import { useMemo, useState } from "react";
import { ThirdParty } from "../../types";
import { ThirdPartiesEditDrawer } from "./EditDrawer";

type ThirdPartiesTableProps = {
  canEditThirdParties: boolean;
  canDeleteThirdParties: boolean;
};

export const ThirdPartiesTable = ({
  canEditThirdParties,
  canDeleteThirdParties,
}: ThirdPartiesTableProps) => {
  const translate = useTranslate();
  const { tableProps } = useTable<ThirdParty>({
    resource: THIRD_PARTIES_RESOURCE.name,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });
  const [editId, setEditId] = useState<number | null>(null);

  const columns: ColumnType<ThirdParty>[] = useMemo(
    () => [
      {
        title: translate("third_parties.table.name"),
        dataIndex: "name",
        key: "name",
      },
      {
        title: translate("third_parties.table.description"),
        dataIndex: "description",
        key: "description",
      },
      {
        title: translate("third_parties.table.third_party_type"),
        dataIndex: "third_party_type",
        key: "third_party_type",
      },
      {
        title: translate("common.actions"),
        dataIndex: "actions",
        key: "actions",
        render: (_, record) => (
          <ActionsColumnTable
            recordItemId={record.id}
            handleEdit={() => setEditId(record.id)}
            hasEdit={canEditThirdParties}
            hasDelete={canDeleteThirdParties}
            hasView={true}
            resourceName={THIRD_PARTIES_RESOURCE.name}
          />
        ),
      },
    ],
    [translate, canEditThirdParties, canDeleteThirdParties]
  );

  return (
    <>
      <Table {...tableProps} columns={columns} />
      {canEditThirdParties && (
        <ThirdPartiesEditDrawer
          open={!!editId}
          onClose={() => setEditId(null)}
          id={editId}
        />
      )}
    </>
  );
};
