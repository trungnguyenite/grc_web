import {
  RiskMeasurementClass,
  RiskMeasurementClassRequest,
} from "@features-configuration/types";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { RISK_MEASUREMENT_CLASSES_RESOURCE } from "@shared-constants";
import { slugify } from "@shared-utils/slugify";
import { Button, Drawer, Form, Input, InputNumber, Space } from "antd";
import { memo, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

export const RiskMeasurementClassCreateDrawer = memo(
  ({ open, onClose }: { open: boolean; onClose: () => void }) => {
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingClose, setPendingClose] = useState(false);
    const t = useTranslate();
    const { formProps, saveButtonProps } = useDrawerForm<
      RiskMeasurementClass,
      any,
      RiskMeasurementClassRequest
    >({
      action: "create",
      resource: RISK_MEASUREMENT_CLASSES_RESOURCE.name,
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

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      formProps.form?.setFieldsValue({ slug: slugify(value) });
    };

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
        title={t("risk_measurement_classes.create.title")}
        width={400}
        destroyOnClose
      >
        <Form layout="vertical" {...formProps}>
          <Form.Item
            name="name"
            label={t("risk_measurement_classes.table.name")}
            rules={[{ required: true }]}
          >
            <Input onChange={handleNameChange} />
          </Form.Item>
          <Form.Item
            name="slug"
            label={t("risk_measurement_classes.table.slug")}
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="order"
            label={t("risk_measurement_classes.table.order")}
          >
            <InputNumber style={{ width: "100%" }} />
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
