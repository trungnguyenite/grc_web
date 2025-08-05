import type { Tag, TagRequest } from "@features-configuration/types/tags";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate, useSelect } from "@refinedev/core";
import { TAGS_RESOURCE } from "@shared-constants";
import { Button, Drawer, Form, Input, Select } from "antd";
import { memo, useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

// You may need to add TAGS_RESOURCE to your shared-constants if not present

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: (tag: Tag) => void;
};

export const TagCreateDrawer = memo(({ open, onClose, onCreated }: Props) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const t = useTranslate();
  const { formProps, saveButtonProps } = useDrawerForm<Tag, any, TagRequest>({
    action: "create",
    resource: TAGS_RESOURCE.name,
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

  // ForModelEnum is a string enum, so we can hardcode the options or map from enum
  const forModelOptions = [
    { value: "internalaudit", label: t("tags.for_model.internalaudit", "Audit") },
    { value: "audittesting", label: t("tags.for_model.audittesting", "Audit Testing") },
    { value: "asset", label: t("tags.for_model.asset", "Asset") },
    { value: "team", label: t("tags.for_model.team", "Team") },
    { value: "risk", label: t("tags.for_model.risk", "Risk") },
    { value: "issue", label: t("tags.for_model.issue", "Issue") },
    { value: "recommendation", label: t("tags.for_model.recommendation", "Recommendation") },
    { value: "process", label: t("tags.for_model.process", "Process") },
    { value: "businessunit", label: t("tags.for_model.businessunit", "Business Unit") },
    { value: "threat", label: t("tags.for_model.threat", "Threat") },
    { value: "exception", label: t("tags.for_model.exception", "Exception") },
  ];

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
      title={t("tags.create.title", "Create Tag")}
      width={400}
      destroyOnClose
    >
      <Form layout="vertical" {...formProps}>
        <Form.Item
          name="name"
          label={t("tags.create.name", "Tag Name")}
          rules={[{ required: true }]}
        >
          <Input maxLength={255} />
        </Form.Item>
        <Form.Item
          name="for_model"
          label={t("tags.create.for_model", "For Model")}
          rules={[{ required: true }]}
        >
          <Select options={forModelOptions} style={{ width: "100%" }} />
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