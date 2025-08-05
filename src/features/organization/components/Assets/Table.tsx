import { useTable } from "@refinedev/antd";
import { ActionsColumnTable } from "@shared-components";
import { ASSETS_RESOURCE } from "@shared-constants/resources";
import { Table } from "antd";
import { memo, useCallback, useState } from "react";
import { AssetEditDrawer } from "./EditDrawer";

type Asset = {
  id: number;
  name: string;
  description?: string;
  // Add other fields as needed
};

type AssetTableProps = {
  canEditAssets: boolean;
  canDeleteAssets: boolean;
};

export const AssetsTable = memo(
  ({ canEditAssets, canDeleteAssets }: AssetTableProps) => {
    const [editDrawerId, setEditDrawerId] = useState<number | null>(null);

    const { tableProps } = useTable<Asset>({
      resource: ASSETS_RESOURCE.name,
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

    const handleEdit = useCallback((id: number) => {
      setEditDrawerId(id);
    }, []);

    const handleEditDrawerClose = useCallback(() => {
      setEditDrawerId(null);
    }, []);

    return (
      <>
        <Table
          {...tableProps}
          rowKey="id"
          columns={[
            {
              title: "Name",
              dataIndex: "name",
            },
            {
              title: "Description",
              dataIndex: "description",
            },
            {
              title: "Actions",
              dataIndex: "actions",
              render: (_: unknown, record: Asset) => (
                <ActionsColumnTable
                  recordItemId={record.id}
                  resourceName={ASSETS_RESOURCE.name}
                  handleEdit={() => handleEdit(record.id)}
                  hasEdit={canEditAssets}
                  hasDelete={canDeleteAssets}
                  hasView={true}
                />
              ),
            },
          ]}
        />
        {canEditAssets && (
          <AssetEditDrawer
            id={editDrawerId}
            open={!!editDrawerId}
            onClose={handleEditDrawerClose}
          />
        )}
      </>
    );
  }
);
