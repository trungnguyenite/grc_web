import { useTranslate } from "@refinedev/core";
import { useSelect } from "@refinedev/antd";
import { USERS_RESOURCE } from "@shared-constants";
import {
  Button,
  ButtonProps,
  Col,
  Drawer,
  DrawerProps,
  Form,
  FormProps,
  Input,
  Row,
  Space,
  Select,
} from "antd";
import { memo, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

type BusinessUnitDrawerFormProps = {
  drawerProps: DrawerProps;
  formProps: FormProps;
  saveButtonProps: ButtonProps;
  onClose: (e: React.MouseEvent | React.KeyboardEvent) => void;
  open: boolean;
};

export const BusinessUnitDrawerCreateForm = memo(
  ({
    drawerProps,
    formProps,
    saveButtonProps,
    onClose,
    open,
  }: BusinessUnitDrawerFormProps) => {
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingClose, setPendingClose] = useState(false);
    const translate = useTranslate();
    
    const { selectProps: userSelectProps } = useSelect({
      resource: USERS_RESOURCE.name,
      optionLabel: "email",
      optionValue: "id",
    });

    const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
      form: formProps.form!,
      enabled: open,
    });

    return (
      <Drawer
        {...drawerProps}
        onClose={(e) => {
          if (hasUnsavedChanges) {
            setShowUnsavedModal(true);
            setPendingClose(true);
          } else {
            onClose(e);
            formProps.form?.resetFields();
          }
        }}
        title={translate("business_units.create.title")}
        width={520}
      >
        <Form {...formProps} layout="vertical">
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="name"
                label={translate("business_units.create.name")}
                help={translate("business_units.create.name_help")}
                rules={[
                  {
                    required: true,
                    message: translate("business_units.create.name_required"),
                  },
                ]}
              >
                <Input
                  placeholder={translate(
                    "business_units.create.name_placeholder"
                  )}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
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
            </Col>
            <Col span={24}>
              <Form.Item
                name="contact_user_id"
                label={translate("business_units.edit.contact_user")}
                rules={[
                  { 
                    required: true, 
                    message: translate("business_units.edit.contact_user_required") 
                  },
                ]}
              >
                <Select
                  {...userSelectProps}
                  placeholder={translate("business_units.edit.contact_user_placeholder")}
                  showSearch
                  optionFilterProp="children"
                />
              </Form.Item>
            </Col>
          </Row>
          <Space>
            <Button onClick={(e) => drawerProps.onClose?.(e)}>
              {translate("common.cancel")}
            </Button>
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
              onClose({} as React.MouseEvent);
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
