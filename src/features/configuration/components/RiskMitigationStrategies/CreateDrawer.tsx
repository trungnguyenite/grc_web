import {
  RiskMitigationStrategy,
  RiskMitigationStrategyRequest,
} from "@features-configuration/types";
import { useDrawerForm } from "@refinedev/antd";
import { HttpError } from "@refinedev/core";
import { RISK_MITIGATION_STRATEGIES_RESOURCE } from "@shared-constants";
import { Button, Drawer, Form, Input, Space } from "antd";
import { memo, useState } from "react";
import { useTranslate } from "@refinedev/core";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

export const RiskMitigationStrategyCreateDrawer = memo(
  ({ open, onClose }: { open: boolean; onClose: () => void }) => {
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingClose, setPendingClose] = useState(false);
    const t = useTranslate();
    const { formProps, saveButtonProps } = useDrawerForm<
      RiskMitigationStrategy,
      HttpError,
      RiskMitigationStrategyRequest
    >({
      action: "create",
      resource: RISK_MITIGATION_STRATEGIES_RESOURCE.name,
      redirect: false,
      onMutationSuccess: onClose,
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
            onClose();
            formProps.form?.resetFields();
          }
        }}
        title={t("risk_mitigation_strategies.create.title")}
        width={400}
        destroyOnClose
      >
        <Form layout="vertical" {...formProps}>
          <Form.Item name="name" label={t("risk_mitigation_strategies.table.name")} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button onClick={onClose}>{t("common.cancel")}</Button>
              <Button type="primary" {...saveButtonProps}>
                {t("common.create")}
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
              onClose();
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
