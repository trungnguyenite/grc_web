import { SaveButtonProps, useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { AUDIT_CRITICALITIES_RESOURCE } from "@shared-constants";
import { slugify } from "@shared-utils/slugify";
import { Button, Drawer, Flex, Form, Input, InputNumber } from "antd";
import { forwardRef, memo, useImperativeHandle, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";
import { AuditCriticality } from "../../types";

type AuditCriticalityCreateDrawerHandle = {
  show: () => void;
  close: () => void;
};

export const AuditCriticalityCreateDrawer = memo(
  forwardRef<AuditCriticalityCreateDrawerHandle>((_, ref) => {
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingClose, setPendingClose] = useState(false);
    const translate = useTranslate();
    const { show, close, drawerProps, formProps, saveButtonProps } =
      useDrawerForm<AuditCriticality>({
        resource: AUDIT_CRITICALITIES_RESOURCE.name,
        action: "create",
        redirect: false,
        meta: {
          requestBody: (values: any) => ({
            name: values.name,
            slug: values.slug,
            formula: values.formula,
            order: values.order,
          }),
        },
        errorNotification: (error) => ({
          message: error?.message ?? error?.response?.data,
          type: "error",
        }),
      });

    const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
      form: formProps.form!,
      enabled: drawerProps.open,
    });

    useImperativeHandle(ref, () => ({ show, close }), [show, close]);

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      formProps.form?.setFieldsValue({ slug: slugify(value) });
    };

    return (
      <Drawer
        {...drawerProps}
        onClose={() => {
          if (hasUnsavedChanges) {
            setShowUnsavedModal(true);
            setPendingClose(true);
          } else {
            close();
            formProps.form?.resetFields();
          }
        }}
        title={translate("audit_criticalities.create.title")}
        width={400}
      >
        <Form layout="vertical" {...formProps}>
          <Form.Item
            label={translate("audit_criticalities.table.name")}
            name="name"
            rules={[{ required: true }]}
          >
            <Input onChange={handleNameChange} />
          </Form.Item>

          <Form.Item
            label={translate("audit_criticalities.table.slug")}
            name="slug"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label={translate("audit_criticalities.table.formula")}
            name="formula"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label={translate("audit_criticalities.table.order")}
            name="order"
            rules={[{ required: true }]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <Flex justify="end" gap={8}>
              <Button onClick={close}>{translate("common.cancel")}</Button>
              <Button
                type="primary"
                htmlType="submit"
                {...(saveButtonProps as SaveButtonProps)}
              >
                {translate("common.submit")}
              </Button>
            </Flex>
          </Form.Item>
        </Form>

        <UnsavedChangesModal
          open={showUnsavedModal}
          onConfirm={() => {
            resetPersistence();
            setShowUnsavedModal(false);
            if (pendingClose) {
              close();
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
  })
);

export type { AuditCriticalityCreateDrawerHandle }; 