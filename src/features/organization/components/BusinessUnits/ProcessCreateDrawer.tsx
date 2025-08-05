import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import {
  BUSINESS_UNITS_RESOURCE,
  BUSINESS_UNITS_SUB_RESOURCE_NAME,
} from "@shared-constants";
import { Drawer } from "antd";
import { forwardRef, useImperativeHandle } from "react";
import { BusinessUnitProcess } from "../../types";
import { ProcessForm } from "./ProcessForm";

export type ProcessCreateDrawerRef = {
  show: () => void;
};

type ProcessCreateDrawerProps = {
  businessUnitId: number | null;
};

export const ProcessCreateDrawer = forwardRef<
  ProcessCreateDrawerRef,
  ProcessCreateDrawerProps
>(({ businessUnitId }, ref) => {
  const translate = useTranslate();
  const createDrawerForm = useDrawerForm<BusinessUnitProcess>({
    action: "create",
    resource: BUSINESS_UNITS_RESOURCE.name,
    meta: {
      subResource: BUSINESS_UNITS_SUB_RESOURCE_NAME.processes,
      id: businessUnitId,
    },
    redirect: false,
    queryOptions: {
      enabled: false,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  useImperativeHandle(ref, () => ({
    show: () => {
      createDrawerForm.form.resetFields();
      createDrawerForm.show();
    },
  }));

  return (
    <Drawer
      {...createDrawerForm.drawerProps}
      title={translate("business_units.processes.create")}
    >
      <ProcessForm
        {...createDrawerForm.formProps}
        onCancel={() => createDrawerForm.close()}
      />
    </Drawer>
  );
});
