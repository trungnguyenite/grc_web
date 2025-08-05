import {
  RiskMeasurementProperty,
  RiskMeasurementPropertyRequest,
} from "@features-configuration/types/risk-measurement-class";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { RISK_MEASUREMENT_PROPERTIES_RESOURCE } from "@shared-constants";
import { slugify } from "@shared-utils/slugify";
import { Button, Drawer, Form, Input, Space } from "antd";
import { memo, useEffect, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

type Props = {
  open: boolean;
  onClose: () => void;
  classId: number | string;
  onSuccess?: () => void;
};

export const RiskMeasurementPropertyCreateDrawer = memo(
  ({ open, onClose, classId, onSuccess }: Props) => {
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingClose, setPendingClose] = useState(false);
    const t = useTranslate();
    const { formProps, saveButtonProps } = useDrawerForm<
      RiskMeasurementProperty,
      any,
      RiskMeasurementPropertyRequest
    >({
      action: "create",
      resource: RISK_MEASUREMENT_PROPERTIES_RESOURCE.name,
      redirect: false,
      onMutationSuccess: () => {
        onSuccess?.();
        onClose();
      },
      meta: { measurement_class_id: Number(classId) },
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

    const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
      form: formProps.form!,
      enabled: open,
    });

    useEffect(() => {
      if (open) {
        formProps.form?.setFieldsValue({
          measurement_class_id: Number(classId),
        });
      }
    }, [open, classId, formProps.form]);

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
        title={
          t("risk_measurement_classes.detail.create_property") ||
          "Create Property"
        }
        width={400}
        destroyOnClose
      >
        <Form layout="vertical" {...formProps}>
          <Form.Item
            name="measurement_class_id"
            initialValue={Number(classId)}
            hidden
          >
            <Input type="hidden" />
          </Form.Item>
          <Form.Item
            name="name"
            label={t("risk_measurement_classes.detail.property_name") || "Name"}
            rules={[{ required: true }]}
          >
            <Input onChange={handleNameChange} />
          </Form.Item>
          <Form.Item
            name="slug"
            label={t("risk_measurement_classes.detail.property_slug") || "Slug"}
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="value"
            label={
              t("risk_measurement_classes.detail.property_value") || "Value"
            }
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="description"
            label={
              t("risk_measurement_classes.detail.property_description") ||
              "Description"
            }
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="display_value"
            label={
              t("risk_measurement_classes.detail.property_display_value") ||
              "Display Value"
            }
          >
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
