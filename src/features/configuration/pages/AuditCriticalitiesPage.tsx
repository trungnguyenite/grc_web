import { PlusSquareOutlined } from "@ant-design/icons";
import {
  AuditCriticalitiesTable,
  AuditCriticalityCreateDrawer,
  AuditCriticalityCreateDrawerHandle,
} from "@features-configuration/components";
import { useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { useUserPermissions } from "@shared-hooks";
import { Button, Flex, Typography } from "antd";
import { memo, useRef } from "react";

export const AuditCriticalitiesPage = memo(() => {
  const translate = useTranslate();
  const drawerRef = useRef<AuditCriticalityCreateDrawerHandle>(null);
  const { canChangeAuditCriticalityRatings } = useUserPermissions();

  return (
    <UserPermissionAccessChecker
      requiredPermissions={["canChangeAuditCriticalityRatings"]}
    >
      <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
        <Typography.Title level={3}>
          {translate("audit_criticalities.title")}
        </Typography.Title>
        {canChangeAuditCriticalityRatings() && (
          <Button
            type="primary"
            icon={<PlusSquareOutlined />}
            onClick={() => drawerRef.current?.show()}
          >
            {translate("common.create")}
          </Button>
        )}
      </Flex>

      <AuditCriticalitiesTable
        canChangeAuditCriticalityRatings={canChangeAuditCriticalityRatings()}
      />
      {canChangeAuditCriticalityRatings() && (
        <AuditCriticalityCreateDrawer ref={drawerRef} />
      )}
    </UserPermissionAccessChecker>
  );
});
