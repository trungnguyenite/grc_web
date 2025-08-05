import { BusinessUnitProcess } from "@features-organization/types";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import {
  BUSINESS_UNITS_RESOURCE,
  BUSINESS_UNITS_SUB_RESOURCE_NAME,
} from "@shared-constants";
import { Drawer } from "antd";
import { forwardRef, useImperativeHandle, useState } from "react";
import { ProcessForm } from "./ProcessForm";

export type ProcessEditDrawerRef = {
  show: (id: number) => void;
};

type ProcessEditDrawerProps = {
  businessUnitId: number | null;
};

export const ProcessEditDrawer = forwardRef<
  ProcessEditDrawerRef,
  ProcessEditDrawerProps
>(({ businessUnitId }, ref) => {
  const [editProcessId, setEditProcessId] = useState<number | undefined>();
  const translate = useTranslate();

  const editDrawerForm = useDrawerForm<BusinessUnitProcess>({
    action: "edit",
    resource: BUSINESS_UNITS_RESOURCE.name,
    id: editProcessId,
    meta: {
      id: businessUnitId,
      subResource: BUSINESS_UNITS_SUB_RESOURCE_NAME.processes,
    },
    redirect: false,
    queryOptions: {
      enabled: !!editProcessId && !!businessUnitId,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  useImperativeHandle(ref, () => ({
    show: (id: number) => {
      editDrawerForm.form.resetFields();
      setEditProcessId(id);
      editDrawerForm.show();
    },
  }), [editDrawerForm]);

  return (
    <Drawer
      {...editDrawerForm.drawerProps}
      title={translate("business_units.processes.edit")}
      onClose={() => {
        editDrawerForm.close();
        setEditProcessId(undefined);
      }}
    >
      <ProcessForm
        {...editDrawerForm.formProps}
        onCancel={() => {
          editDrawerForm.close();
          setEditProcessId(undefined);
        }}
      />
    </Drawer>
  );
});
