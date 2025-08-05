import type { ThirdPartyType } from "../../types";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { THIRD_PARTY_TYPES_RESOURCE } from "@shared-constants/resources";
import { Button, Drawer, Form, Input } from "antd";
import { memo } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: (type: ThirdPartyType) => void;
};

export const ThirdPartyTypeCreateDrawer = memo(({ open, onClose, onCreated }: Props) => {
  const t = useTranslate();
  const { formProps, saveButtonProps } = useDrawerForm<ThirdPartyType>({
    action: "create",
    resource: THIRD_PARTY_TYPES_RESOURCE.name,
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

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={t("third_party_types.create.title", "Create Third Party Type")}
      width={400}
      destroyOnClose
    >
      <Form layout="vertical" {...formProps}>
        <Form.Item
          name="name"
          label={t("third_party_types.create.name", "Third Party Type Name")}
          rules={[{ required: true }]}
        >
          <Input maxLength={255} />
        </Form.Item>
        <Button type="primary" {...saveButtonProps} block>
          {t("common.create")}
        </Button>
      </Form>
    </Drawer>
  );
}); 