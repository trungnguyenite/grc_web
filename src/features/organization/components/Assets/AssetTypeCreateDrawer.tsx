import type { AssetType } from "@/features/organization/types";
import { useDrawerForm } from "@refinedev/antd";
import { useTranslate } from "@refinedev/core";
import { ASSET_TYPES_RESOURCE } from "@shared-constants/resources";
import { Button, Drawer, Form, Input } from "antd";
import { memo } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: (assetType: AssetType) => void;
};

export const AssetTypeCreateDrawer = memo(
  ({ open, onClose, onCreated }: Props) => {
    const t = useTranslate();
    const { formProps, saveButtonProps } = useDrawerForm<AssetType>({
      action: "create",
      resource: ASSET_TYPES_RESOURCE.name,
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
        title={t("asset_types.create.title", "Create Asset Type")}
        width={400}
        destroyOnClose
      >
        <Form layout="vertical" {...formProps}>
          <Form.Item
            name="name"
            label={t("asset_types.create.name", "Asset Type Name")}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Button type="primary" {...saveButtonProps} block>
            {t("common.create")}
          </Button>
        </Form>
      </Drawer>
    );
  }
);
