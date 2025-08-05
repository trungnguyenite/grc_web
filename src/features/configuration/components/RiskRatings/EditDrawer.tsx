import { RiskRatingRequest } from "@features-configuration/types";
import { useForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { Button, Drawer, Form, Input, InputNumber } from "antd";
import { slugify } from "@shared-utils/slugify";
import { useState } from "react";
import { UnsavedChangesModal } from "@shared-components";
import { useFormPersistence } from "@shared-hooks";

type Props = {
  id: number | null;
  open: boolean;
  onClose: () => void;
};

export const RiskRatingEditDrawer = ({ id, open, onClose }: Props) => {
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const t = useTranslate();
  const { formProps, saveButtonProps } = useForm<RiskRatingRequest>({
    resource: "risk-ratings",
    action: "edit",
    id: id ?? undefined,
    redirect: false,
    onMutationSuccess: onClose,
    queryOptions: {
      enabled: open && !!id,
    },
  });

  const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
    form: formProps.form!,
    enabled: open,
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
      title={t("risk_ratings.edit.title")}
      width={480}
      destroyOnClose
    >
      <Form layout="vertical" {...formProps}>
        <Form.Item
          name="name"
          label={t("risk_ratings.table.name")}
          rules={[{ required: true }]}
        >
          <Input onChange={e => formProps.form?.setFieldsValue({ slug: slugify(e.target.value) })} />
        </Form.Item>
        <Form.Item
          name="slug"
          label={t("risk_ratings.table.slug")}
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item name="formula" label={t("risk_ratings.table.formula")}>
          <Input />
        </Form.Item>
        <Form.Item name="order" label={t("risk_ratings.table.order")}>
          <InputNumber type="number" />
        </Form.Item>
        <Button type="primary" {...saveButtonProps}>
          {t("common.save")}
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
};
