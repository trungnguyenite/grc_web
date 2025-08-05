import { PlusSquareOutlined } from "@ant-design/icons";
import {
  AuditMeasurementClassCreateDrawer,
  AuditMeasurementClassCreateDrawerHandle,
  AuditMeasurementClassesTable,
} from "@features-configuration/components";
import { useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { useUserPermissions } from "@shared-hooks";
import { Button, Flex, Typography } from "antd";
import { memo, useRef } from "react";

export const AuditMeasurementClassesPage = memo(() => {
  const translate = useTranslate();
  const drawerRef = useRef<AuditMeasurementClassCreateDrawerHandle>(null);
  const { canChangeAuditMeasurementClasses } = useUserPermissions();

  return (
    <UserPermissionAccessChecker
      requiredPermissions={["canChangeAuditMeasurementClasses"]}
    >
      <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
        <Typography.Title level={3}>
          {translate("audit_measurement_classes.title")}
        </Typography.Title>
        {canChangeAuditMeasurementClasses() && (
          <Button
            type="primary"
            icon={<PlusSquareOutlined />}
            onClick={() => drawerRef.current?.show()}
          >
            {translate("common.create")}
          </Button>
        )}
      </Flex>

      <AuditMeasurementClassesTable />
      {canChangeAuditMeasurementClasses() && (
        <AuditMeasurementClassCreateDrawer ref={drawerRef} />
      )}
    </UserPermissionAccessChecker>
  );
});
