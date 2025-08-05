import { AuditCriticalityPropertyFormValues } from "@features-configuration/types";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import {
  AUDIT_CRITICALITIES_RESOURCE,
  AUDIT_CRITICALITIES_SUB_RESOURCE_NAME,
} from "@shared-constants";
import { slugify } from "@shared-utils";
import {
  Button,
  ColorPicker,
  Drawer,
  Flex,
  Form,
  Input,
  InputNumber,
} from "antd";
import { ChangeEvent, forwardRef, useImperativeHandle, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

type EditPropertyDrawerHandle = {
  show: (id: number) => void;
  close: () => void;
};

type Props = {
  criticalityId: number | undefined;
  propertyId: number | undefined;
};

export const AuditCriticalityPropertyEditDrawer = forwardRef<
  EditPropertyDrawerHandle,
  Props
>(({ criticalityId, propertyId }, ref) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const translate = useTranslate();
  const { show, close, form, drawerProps, formProps, saveButtonProps } =
    useDrawerForm<AuditCriticalityPropertyFormValues>({
      resource: AUDIT_CRITICALITIES_RESOURCE.name,
      action: "edit",
      id: propertyId,
      meta: {
        id: criticalityId,
        subResource: AUDIT_CRITICALITIES_SUB_RESOURCE_NAME.properties,
        extra: "edit help",
      },
      redirect: false,
      queryOptions: {
        enabled: !!propertyId && !!criticalityId,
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

  useImperativeHandle(
    ref,
    () => ({
      show: (id: number) => {
        show(id);
      },
      close: () => {
        close();
        form?.resetFields();
      },
    }),
    [show, close, form]
  );

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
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
          form?.resetFields();
        }
      }}
      title={translate("audit_criticalities.detail.edit_property")}
      width={400}
    >
      <Form layout="vertical" {...formProps}>
        <Form.Item
          label={translate("audit_criticalities.detail.property_name")}
          name="name"
          rules={[{ required: true }]}
        >
          <Input onChange={handleNameChange} />
        </Form.Item>
        <Form.Item
          label={translate("audit_criticalities.detail.property_slug")}
          name="slug"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label={translate("audit_criticalities.detail.property_value")}
          name="value"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label={translate("audit_criticalities.detail.property_color")}
          name="color"
          rules={[{ required: true }]}
        >
          <ColorPicker
            format="hex"
            value={formProps.form?.getFieldValue("color")}
            disabledAlpha
            onChange={(colorObjOrString) => {
              let hex = "";
              if (typeof colorObjOrString === "string") {
                hex = colorObjOrString;
              } else if (
                colorObjOrString &&
                typeof colorObjOrString.toHexString === "function"
              ) {
                hex = colorObjOrString.toHexString();
              }
              formProps.form?.setFieldsValue({ color: hex });
            }}
          />
        </Form.Item>
        <Form.Item
          label={translate(
            "audit_criticalities.detail.property_criticality_rating"
          )}
          name="criticality_rating"
          rules={[{ required: true }]}
        >
          <InputNumber min={0} style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
          <Flex justify="end" gap={8}>
            <Button onClick={close}>{translate("common.cancel")}</Button>
            <Button type="primary" htmlType="submit" {...saveButtonProps}>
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
            form?.resetFields();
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
});
