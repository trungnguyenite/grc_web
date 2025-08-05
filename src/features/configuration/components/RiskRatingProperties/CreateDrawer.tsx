import {
  RiskRatingProperty,
  RiskRatingPropertyRequest,
} from "@features-configuration/types";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { RISK_RATING_PROPERTIES_RESOURCE } from "@shared-constants/resources";
import { slugify } from "@shared-utils/slugify";
import { Button, ColorPicker, Drawer, Flex, Form, Input } from "antd";
import { memo, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

export const RiskRatingPropertyCreateDrawer = memo(
  ({
    open,
    onClose,
    ratingId,
    onSuccess,
  }: {
    open: boolean;
    onClose: () => void;
    ratingId: string | undefined;
    onSuccess?: () => void;
  }) => {
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingClose, setPendingClose] = useState(false);
    const t = useTranslate();
    const { formProps, saveButtonProps } = useDrawerForm<
      RiskRatingProperty,
      any,
      RiskRatingPropertyRequest
    >({
      action: "create",
      resource: RISK_RATING_PROPERTIES_RESOURCE.name,
      redirect: false,
      onMutationSuccess: () => {
        onSuccess?.();
        onClose();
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
            onClose();
            formProps.form?.resetFields();
          }
        }}
        title={
          t("risk_rating_properties.create.title") ||
          "Create Risk Rating Property"
        }
        width={400}
        destroyOnClose
      >
        <Form layout="vertical" {...formProps}>
          <Form.Item name="rating_id" initialValue={ratingId} hidden>
            <Input type="hidden" />
          </Form.Item>
          <Form.Item
            name="name"
            label={t("risk_rating_properties.table.name") || "Name"}
            rules={[{ required: true }]}
          >
            <Input onChange={handleNameChange} />
          </Form.Item>
          <Form.Item
            name="slug"
            label={t("risk_rating_properties.table.slug") || "Slug"}
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="value"
            label={t("risk_rating_properties.table.value") || "Value"}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="color"
            label={t("risk_rating_properties.table.color") || "Color"}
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
            name="display_value"
            label={
              t("risk_rating_properties.detail.property_display_value") ||
              "Display Value"
            }
          >
            <Input />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <Flex justify="end" gap={8}>
              <Button onClick={onClose}>{t("common.cancel")}</Button>
              <Button type="primary" {...saveButtonProps}>
                {t("common.create")}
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
