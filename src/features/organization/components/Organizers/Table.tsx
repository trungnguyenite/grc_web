import { useTable } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { ActionsColumnTable } from "@shared-components";
import { ORGANIZERS_RESOURCE } from "@shared-constants";
import { Table } from "antd";
import { ColumnType } from "antd/es/table";
import { useMemo, useState } from "react";
import { Organizer } from "../../types";
import { OrganizersEditDrawer } from "./EditDrawer";

export const OrganizersTable = () => {
  const translate = useTranslate();
  const [editSlug, setEditSlug] = useState<string | null>(null);
  const { tableProps } = useTable<Organizer>({
    resource: ORGANIZERS_RESOURCE.name,
    meta: { noOrg: true },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const columns: ColumnType<Organizer>[] = useMemo(
    () => [
      {
        title: translate("organizers.table.name"),
        dataIndex: "name",
        key: "name",
      },
      {
        title: translate("organizers.table.slug"),
        dataIndex: "slug",
        key: "slug",
      },
      {
        title: translate("common.actions"),
        dataIndex: "actions",
        key: "actions",
        render: (_, record) => (
          <ActionsColumnTable
            recordItemId={record.slug}
            handleEdit={() => {
              setEditSlug(record.slug);
            }}
            resourceName={ORGANIZERS_RESOURCE.name}
            meta={{ noOrg: true }}
            hasView={false}
          />
        ),
      },
    ],
    [translate]
  );

  return (
    <>
      <Table {...tableProps} columns={columns} />
      <OrganizersEditDrawer
        open={!!editSlug}
        onClose={() => setEditSlug(null)}
        slug={editSlug}
      />
    </>
  );
};
