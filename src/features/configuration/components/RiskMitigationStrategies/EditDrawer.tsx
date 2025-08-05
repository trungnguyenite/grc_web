import { RISK_MITIGATION_STRATEGIES_RESOURCE } from "@shared-constants";
import {
  RiskMitigationStrategy,
  RiskMitigationStrategyRequest,
} from "@features-configuration/types";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { Button, Drawer, Form, Input, Space } from "antd";
import { forwardRef, useImperativeHandle, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

type EditDrawerHandle = {
  show: (id: number) => void;
  hide: () => void;
};

export const RiskMitigationStrategyEditDrawer = forwardRef<EditDrawerHandle>(
  (_, ref) => {
    const [open, setOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingClose, setPendingClose] = useState(false);
    const t = useTranslate();

    useImperativeHandle(ref, () => ({
      show: (id: number) => {
        setEditId(id);
        setOpen(true);
      },
      hide: () => setOpen(false),
    }));

    const { formProps, saveButtonProps } = useDrawerForm<
      RiskMitigationStrategy,
      any,
      RiskMitigationStrategyRequest
    >({
      action: "edit",
      resource: RISK_MITIGATION_STRATEGIES_RESOURCE.name,
      id: open ? editId ?? undefined : undefined,
      redirect: false,
      onMutationSuccess: () => setOpen(false),
      queryOptions: {
        enabled: !!open && !!editId,
      },
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

    const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
      form: formProps.form!,
      enabled: open,
    });

    return (
      <Drawer
        open={open}
        onClose={() => {
          if (hasUnsavedChanges) {
            setShowUnsavedModal(true);
            setPendingClose(true);
          } else {
            setOpen(false);
            formProps.form?.resetFields();
          }
        }}
        title={t("risk_mitigation_strategies.edit.title")}
        width={400}
        destroyOnClose
      >
        <Form layout="vertical" {...formProps}>
          <Form.Item
            name="name"
            label={t("risk_mitigation_strategies.table.name")}
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button onClick={() => setOpen(false)}>
                {t("common.cancel")}
              </Button>
              <Button type="primary" {...saveButtonProps}>
                {t("common.save")}
              </Button>
            </Space>
          </Form.Item>
        </Form>

        <UnsavedChangesModal
          open={showUnsavedModal}
          onConfirm={() => {
            resetPersistence();
            setShowUnsavedModal(false);
            if (pendingClose) {
              setOpen(false);
              formProps.form?.resetFields();
              setPendingClose(false);
            }
          }}
          onCancel={() => {
            setShowUnsavedModal(false);
            setPendingClose(false);
          }}
        />
      </Drawer>
    );
  }
);

export type RiskMitigationStrategyEditDrawerHandle = EditDrawerHandle;
