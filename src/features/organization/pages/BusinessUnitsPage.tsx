import { PlusSquareOutlined } from "@ant-design/icons";
import { useDrawerForm } from "@refinedev/antd";
import { HttpError, useTranslate } from "@refinedev/core";
import { UserPermissionAccessChecker } from "@shared-components";
import { BUSINESS_UNITS_RESOURCE } from "@shared-constants";
import { useUserPermissions } from "@shared-hooks";
import { Button, ButtonProps, Flex, Typography } from "antd";
import { memo } from "react";
import {
  BusinessUnitDrawerCreateForm,
  BusinessUnitsTable,
} from "../components";
import { BusinessUnit, BusinessUnitCreate } from "../types";

export const BusinessUnitsPage = memo(() => {
  const translate = useTranslate();
  const { canChangeBusinessUnits, canViewBusinessUnits } = useUserPermissions();

  const { drawerProps, formProps, show, saveButtonProps } = useDrawerForm<
    BusinessUnit,
    HttpError,
    BusinessUnitCreate
  >({
    resource: BUSINESS_UNITS_RESOURCE.name,
    action: "create",
    redirect: false,
    queryOptions: {
      enabled: canViewBusinessUnits(),
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  return (
    <UserPermissionAccessChecker requiredPermissions={["canViewBusinessUnits"]}>
      <Flex justify="space-between">
        <Typography.Title level={3}>
          {translate("business_units.title")}
        </Typography.Title>
        {canChangeBusinessUnits() && (
          <Button
            type="primary"
            icon={<PlusSquareOutlined />}
            onClick={() => show()}
          >
            {translate("common.create")}
          </Button>
        )}
      </Flex>

      <BusinessUnitsTable canChangeBusinessUnits={canChangeBusinessUnits()} />

      <BusinessUnitDrawerCreateForm
        drawerProps={drawerProps}
        formProps={formProps}
        saveButtonProps={saveButtonProps as ButtonProps}
        onClose={drawerProps.onClose!}
        open={drawerProps.open!}
      />
    </UserPermissionAccessChecker>
  );
});
