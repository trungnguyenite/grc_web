import {
  RiskMeasurementClass,
  RiskMeasurementClassRequest,
} from "@features-configuration/types";
import { useDrawerForm } from "@refinedev/antd";
import { RISK_MEASUREMENT_CLASSES_RESOURCE } from "@shared-constants";
import { slugify } from "@shared-utils/slugify";
import { Button, Drawer, Form, Input, InputNumber, Space } from "antd";
import { forwardRef, useImperativeHandle, useState } from "react";
import { useTranslate } from "@refinedev/core";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

type EditDrawerHandle = {
  show: (id: number) => void;
  hide: () => void;
};

export const RiskMeasurementClassEditDrawer = forwardRef<EditDrawerHandle>(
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
      RiskMeasurementClass,
      any,
      RiskMeasurementClassRequest
    >({
      action: "edit",
      resource: RISK_MEASUREMENT_CLASSES_RESOURCE.name,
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
            setOpen(false);
            formProps.form?.resetFields();
          }
        }}
        title={t("risk_measurement_classes.edit.title")}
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
              <Button onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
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

export type RiskMeasurementClassEditDrawerHandle = EditDrawerHandle;
