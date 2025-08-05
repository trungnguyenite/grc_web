import { Organizer, OrganizerCreate } from "@features-organization/types";
import { useDrawerForm } from "@refinedev/antd";
import { HttpError, useTranslate } from "@refinedev/core";
import { ORGANIZERS_RESOURCE } from "@shared-constants";
import { UnsavedChangesModal } from "@shared-components/UnsavedChangesModal";
import { useFormPersistence } from "@shared-hooks/useFormPersistence";
import { slugify } from "@shared-utils";
import { Button, Drawer, Form, Input, Space } from "antd";
import { memo, useState } from "react";

export const OrganizersCreateDrawer = memo(
  ({ open, onClose }: { open: boolean; onClose: () => void }) => {
    const t = useTranslate();
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingClose, setPendingClose] = useState(false);

    const { formProps, saveButtonProps, form } = useDrawerForm<
      Organizer,
      HttpError,
      OrganizerCreate
    >({
      action: "create",
      resource: ORGANIZERS_RESOURCE.name,
      meta: { noOrg: true },
      redirect: false,
      onMutationSuccess: () => {
        resetPersistence();
        onClose();
      },
      errorNotification: (error) => ({
        message: error?.message ?? error?.response?.data,
        type: "error",
      }),
    });

    const { hasUnsavedChanges, resetPersistence } = useFormPersistence({
      form,
      enabled: open,
    });

    // Auto-generate slug when name changes
    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const name = e.target.value;
      const generatedSlug = slugify(name);
      formProps.form?.setFieldsValue({ slug: generatedSlug });
    };

    // Handle close with unsaved changes check
    const handleClose = () => {
      if (hasUnsavedChanges) {
        setShowUnsavedModal(true);
        setPendingClose(true);
      } else {
        onClose();
      }
    };

    // Handle unsaved changes modal confirmation
    const handleUnsavedConfirm = () => {
      setShowUnsavedModal(false);
      resetPersistence();
      form.resetFields();
      if (pendingClose) {
        setPendingClose(false);
        onClose();
      }
    };

    // Handle unsaved changes modal cancel
    const handleUnsavedCancel = () => {
      setShowUnsavedModal(false);
      setPendingClose(false);
    };

    return (
      <>
        <Drawer
          open={open}
          onClose={handleClose}
          title={t("organizers.create.title")}
          width={400}
          destroyOnClose
        >
          <Form layout="vertical" {...formProps}>
            <Form.Item
              name="name"
              label={t("organizers.create.name")}
              rules={[
                {
                  required: true,
                  message: t("organizers.create.name_required"),
                },
              ]}
            >
              <Input
                placeholder={t("organizers.create.name_placeholder")}
                onChange={handleNameChange}
              />
            </Form.Item>

            <Form.Item
              name="slug"
              label={t("organizers.create.slug")}
              rules={[
                {
                  required: true,
                  message: t("organizers.create.slug_required"),
                },
              ]}
            >
              <Input placeholder={t("organizers.create.slug_placeholder")} />
            </Form.Item>

            <Form.Item>
              <Space>
                <Button onClick={handleClose}>{t("common.cancel")}</Button>
                <Button type="primary" {...saveButtonProps}>
                  {t("common.create")}
                </Button>
              </Space>
            </Form.Item>
          </Form>
          <UnsavedChangesModal
            open={showUnsavedModal}
            onConfirm={handleUnsavedConfirm}
            onCancel={handleUnsavedCancel}
          />
        </Drawer>
      </>
    );
  }
);
