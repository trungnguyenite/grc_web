import { PlusSquareOutlined } from "@ant-design/icons";
import { useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { Button, Flex, Typography } from "antd";
import { useState } from "react";
import { ThirdPartiesCreateDrawer, ThirdPartiesTable } from "../components";
import { useUserPermissions } from "@shared-hooks";

export const ThirdPartiesPage = () => {
  const translate = useTranslate();
  const [open, setOpen] = useState(false);

  const { canCreateThirdParties, canEditThirdParties, canDeleteThirdParties } =
    useUserPermissions();

  return (
    <UserPermissionAccessChecker requiredPermissions={["canViewThirdParties"]}>
      <Flex
        justify="space-between"
        align="center"
        style={{ marginBottom: 16 }}
        gap={16}
      >
        <Typography.Title level={3} style={{ marginBottom: 0 }}>
          {translate("third_parties.title", "Third Parties")}
        </Typography.Title>

        {canCreateThirdParties() && (
          <Button
            type="primary"
            icon={<PlusSquareOutlined />}
            onClick={() => setOpen(true)}
          >
            {translate("common.create")}
          </Button>
        )}
      </Flex>

      <ThirdPartiesTable
        canEditThirdParties={canEditThirdParties()}
        canDeleteThirdParties={canDeleteThirdParties()}
      />
      {canCreateThirdParties() && (
        <ThirdPartiesCreateDrawer open={open} onClose={() => setOpen(false)} />
      )}
    </UserPermissionAccessChecker>
  );
};
