import type { Threat, ThreatRequest } from "@features-configuration/types";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { THREATS_RESOURCE, ASSET_TYPES_RESOURCE } from "@shared-constants";
import { Button, Drawer, Form, Input, Select } from "antd";
import { memo, useState } from "react";
import { useSelect } from "@refinedev/core";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: (threat: Threat) => void;
};

export const ThreatCreateDrawer = memo(({ open, onClose, onCreated }: Props) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const t = useTranslate();
  const { formProps, saveButtonProps } = useDrawerForm<Threat, any, ThreatRequest>({
    action: "create",
    resource: THREATS_RESOURCE.name,
    onMutationSuccess: (data) => {
      if (onCreated) onCreated(data.data);
      onClose();
    },
    redirect: false,
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
    form: formProps.form!,
    enabled: open,
  });

  const assetTypeSelect = useSelect({
    resource: ASSET_TYPES_RESOURCE.name,
    optionLabel: "name",
    optionValue: "id",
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
      title={t("threats.create.title", "Create Threat")}
      width={400}
      destroyOnClose
    >
      <Form layout="vertical" {...formProps}>
        <Form.Item
          name="name"
          label={t("threats.create.name", "Threat Name")}
          rules={[{ required: true }]}
        >
          <Input maxLength={255} />
        </Form.Item>
        <Form.Item
          name="asset_type_ids"
          label={t("threats.create.asset_types", "Asset Types")}
          rules={[{ required: true, type: "array", min: 1 }]}
        >
          <Select
            {...assetTypeSelect}
            mode="multiple"
            allowClear={false}
            style={{ width: "100%" }}
          />
        </Form.Item>
        <Button type="primary" {...saveButtonProps} block>
          {t("common.create")}
        </Button>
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
}); 