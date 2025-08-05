import {
  BusinessUnit,
  BusinessUnitUpdate,
} from "@features-organization/types";
import { useDrawerForm, useSelect } from "@refinedev/antd";
import { HttpError, useTranslate } from "@refinedev/core";
import { BUSINESS_UNITS_RESOURCE, USERS_RESOURCE } from "@shared-constants";
import { Profile } from "@shared-types";
import { Button, Drawer, Form, Input, Select, Space } from "antd";
import { forwardRef, memo, useEffect, useImperativeHandle, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

/**
 * Exposes imperative handlers for showing and closing the edit drawer.
 */
export type BusinessUnitEditDrawerHandle = {
  show: (id: number) => void;
  close: () => void;
};

/**
 * Drawer component for editing a business unit.
 * Allows editing name, description, and contact user.
 * Exposes show/close handlers via ref.
 */
export const BusinessUnitEditDrawer = memo(
  forwardRef<BusinessUnitEditDrawerHandle>((_, ref) => {
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingClose, setPendingClose] = useState(false);
    const translate = useTranslate();
    const {
      show,
      close,
      drawerProps,
      formProps,
      saveButtonProps,
      setId,
      query,
      form,
    } = useDrawerForm<BusinessUnit, HttpError, BusinessUnitUpdate>({
      resource: BUSINESS_UNITS_RESOURCE.name,
      action: "edit",
      redirect: false,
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
          show(id);
        },
        close,
      }),
      [show, close, setId]
    );

    const { selectProps: userSelectProps } = useSelect<Profile>({
      resource: USERS_RESOURCE.name,
      optionLabel: (record) => `${record.fullname || ""} (${record.email})`,
      optionValue: "id",
    });

    useEffect(() => {
      if (query?.data?.data?.contact_user?.id) {
        form.setFieldsValue({
          contact_user_id: query.data.data.contact_user.id,
        });
      }
    }, [form, query?.data]);

    return (
      <Drawer
        {...drawerProps}
        onClose={() => {
          if (hasUnsavedChanges) {
            setShowUnsavedModal(true);
            setPendingClose(true);
          } else {
            close();
            form.resetFields();
          }
        }}
        title={translate("business_units.edit.title")}
        width={520}
        destroyOnClose
      >
        <Form layout="vertical" {...formProps}>
          <Form.Item
            name="name"
            label={translate("business_units.create.name")}
            rules={[
              {
                required: true,
                message: translate("business_units.create.name_required"),
              },
            ]}
          >
            <Input
              placeholder={translate("business_units.create.name_placeholder")}
            />
          </Form.Item>
          <Form.Item
            name="description"
            label={translate("business_units.create.description")}
          >
            <Input.TextArea
              rows={4}
              placeholder={translate(
                "business_units.create.description_placeholder"
              )}
            />
          </Form.Item>
          <Form.Item
            name="contact_user_id"
            label={translate("business_units.edit.contact_user")}
            rules={[
              {
                required: true,
                message: translate("business_units.edit.contact_user_required"),
              },
            ]}
          >
            <Select
              {...userSelectProps}
              placeholder={translate(
                "business_units.edit.contact_user_placeholder"
              )}
              showSearch
              optionFilterProp="children"
            />
          </Form.Item>
          <Space>
            <Button onClick={close}>{translate("common.cancel")}</Button>
            <Button {...saveButtonProps} type="primary">
              {translate("common.submit")}
            </Button>
          </Space>
        </Form>

        <UnsavedChangesModal
          open={showUnsavedModal}
          onConfirm={() => {
            resetPersistence();
            setShowUnsavedModal(false);
            if (pendingClose) {
              close();
              form.resetFields();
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
