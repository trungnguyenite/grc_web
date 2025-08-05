import { PlusSquareOutlined } from "@ant-design/icons";
import {
  RiskCreateDrawer,
  RiskEditDrawer,
  RisksTable,
} from "@features-risks/components";
import { useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { useUserPermissions } from "@shared-hooks";
import { Button, Flex, Typography } from "antd";
import React, { useState } from "react";

export const RisksPage: React.FC = () => {
  const t = useTranslate();
  const [openCreateDrawer, setOpenCreateDrawer] = useState(false);
  const [editDrawerId, setEditDrawerId] = useState<number | null>(null);
  const { canCreateRisks, canEditRisks, canDeleteRisks } = useUserPermissions();

  return (
    <UserPermissionAccessChecker requiredPermissions={["canViewRisks"]}>
      <Flex justify="space-between" align="center">
        <Typography.Title level={2}>{t("sider.risks")}</Typography.Title>

        {canCreateRisks() && (
          <Button
            type="primary"
            icon={<PlusSquareOutlined />}
            onClick={() => {
              setOpenCreateDrawer(true);
            }}
          >
            {t("common.create")}
          </Button>
        )}
      </Flex>

      <RisksTable
        setEditDrawerId={setEditDrawerId}
        canEditRisks={canEditRisks()}
        canDeleteRisks={canDeleteRisks()}
      />

      {canCreateRisks() && (
        <RiskCreateDrawer
          open={openCreateDrawer}
          onClose={() => setOpenCreateDrawer(false)}
        />
      )}

      {canEditRisks() && (
        <RiskEditDrawer
          id={editDrawerId}
          open={!!editDrawerId}
          onClose={() => setEditDrawerId(null)}
        />
      )}
    </UserPermissionAccessChecker>
  );
};
