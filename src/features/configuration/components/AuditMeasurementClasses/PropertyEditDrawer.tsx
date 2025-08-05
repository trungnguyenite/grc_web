import {
  AUDIT_MEASUREMENT_CLASSES_RESOURCE,
  AUDIT_MEASUREMENT_CLASSES_SUB_RESOURCE_NAME,
} from "@shared-constants";
import { AuditMeasurementClassPropertyFormValues } from "@features-configuration/types";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { slugify } from "@shared-utils";
import { Button, Drawer, Flex, Form, Input, InputNumber } from "antd";
import { ChangeEvent, forwardRef, memo, useImperativeHandle, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

export type AuditMeasurementClassPropertyEditDrawerHandle = {
  show: (id: number) => void;
  close: () => void;
};

type Props = {
  measurementClassId: string | undefined;
  propertyId: number | undefined;
};

export const AuditMeasurementClassPropertyEditDrawer = memo(
  forwardRef<
    AuditMeasurementClassPropertyEditDrawerHandle,
    Props
  >(({ measurementClassId, propertyId }, ref) => {
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingClose, setPendingClose] = useState(false);
    const translate = useTranslate();
    const { show, setId, close, drawerProps, formProps, saveButtonProps } =
      useDrawerForm<AuditMeasurementClassPropertyFormValues>({
        resource: AUDIT_MEASUREMENT_CLASSES_RESOURCE.name,
        action: "edit",
        meta: {
          id: measurementClassId,
          subResource: AUDIT_MEASUREMENT_CLASSES_SUB_RESOURCE_NAME.properties,
        },
        redirect: false,
        queryOptions: {
          enabled: !!propertyId && !!measurementClassId,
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
          setId(id);
          show();
        },
        close,
      }),
      [show, close, setId]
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
            formProps.form?.resetFields();
          }
        }}
        title={translate("audit_measurement_classes.detail.edit_property")}
        width={400}
      >
        <Form layout="vertical" {...formProps}>
          <Form.Item
            label={translate("audit_measurement_classes.detail.property_name")}
            name="name"
            rules={[{ required: true }]}
          >
            <Input onChange={handleNameChange} />
          </Form.Item>
          <Form.Item
            label={translate("audit_measurement_classes.detail.property_slug")}
            name="slug"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label={translate("audit_measurement_classes.detail.property_value")}
            name="value"
            rules={[{ required: true }]}
          >
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item
            label={translate(
              "audit_measurement_classes.detail.property_description"
            )}
            name="description"
          >
            <Input.TextArea rows={3} />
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
