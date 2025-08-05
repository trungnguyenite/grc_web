import { PlusOutlined } from "@ant-design/icons";
import { useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { useUserPermissions } from "@shared-hooks";
import { Button, Typography } from "antd";
import { useCallback, useState } from "react";
import { AssetCreateDrawer, AssetsTable } from "../components";

const { Title } = Typography;

type Props = {
  onCreate?: () => void;
};

export const AssetsPage = ({ onCreate }: Props) => {
  const t = useTranslate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { canCreateAssets, canEditAssets, canDeleteAssets } =
    useUserPermissions();

  const handleCreate = useCallback(() => {
    setDrawerOpen(true);
    if (onCreate) onCreate();
  }, [onCreate]);

  const handleDrawerClose = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  return (
    <UserPermissionAccessChecker requiredPermissions={["canViewAssets"]}>
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <Title level={3} style={{ margin: 0 }}>
            {t("sider.assets")}
          </Title>
          {canCreateAssets() && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              {t("common.create") + " " + t("sider.assets")}
            </Button>
          )}
        </div>

        <AssetsTable
          canEditAssets={canEditAssets()}
          canDeleteAssets={canDeleteAssets()}
        />

        {canCreateAssets() && (
          <AssetCreateDrawer open={drawerOpen} onClose={handleDrawerClose} />
        )}
      </div>
    </UserPermissionAccessChecker>
  );
};
