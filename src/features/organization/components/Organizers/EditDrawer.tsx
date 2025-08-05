import { Organizer, OrganizerCreate } from "@features-organization/types";
import { useDrawerForm } from "@refinedev/antd";
import { HttpError, useTranslate } from "@refinedev/core";
import { ORGANIZERS_RESOURCE } from "@shared-constants";
import { slugify } from "@shared-utils";
import { Button, Drawer, Form, Input, Space } from "antd";
import { memo } from "react";

type Props = {
  slug: string | null;
  open: boolean;
  onClose: () => void;
};

export const OrganizersEditDrawer = memo(({ open, onClose, slug }: Props) => {
  const t = useTranslate();
  const { formProps, saveButtonProps } = useDrawerForm<
    Organizer,
    HttpError,
    OrganizerCreate
  >({
    action: "edit",
    resource: ORGANIZERS_RESOURCE.name,
    id: slug ?? undefined,
    meta: { noOrg: true },
    redirect: false,
    onMutationSuccess: onClose,
    queryOptions: {
      enabled: !!open && !!slug,
    },
    errorNotification: (error) => ({
      message: error?.message ?? error?.response?.data,
      type: "error",
    }),
  });

  // Auto-generate slug when name changes (but don't override existing slug unless it's empty)
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const currentSlug = formProps.form?.getFieldValue("slug");

    // Only auto-generate if slug is empty or matches the old name pattern
    if (!currentSlug || currentSlug.trim() === "") {
      const generatedSlug = slugify(name);
      formProps.form?.setFieldsValue({ slug: generatedSlug });
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={t("organizers.edit.title")}
      width={400}
      destroyOnClose
    >
      <Form layout="vertical" {...formProps}>
        <Form.Item
          name="name"
          label={t("organizers.edit.name")}
          rules={[
            { required: true, message: t("organizers.edit.name_required") },
          ]}
        >
          <Input
            placeholder={t("organizers.edit.name_placeholder")}
            onChange={handleNameChange}
          />
        </Form.Item>

        <Form.Item
          name="slug"
          label={t("organizers.edit.slug")}
          rules={[
            { required: true, message: t("organizers.edit.slug_required") },
          ]}
        >
          <Input placeholder={t("organizers.edit.slug_placeholder")} />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button onClick={onClose}>{t("common.cancel")}</Button>
            <Button type="primary" {...saveButtonProps}>
              {t("common.save")}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Drawer>
  );
});
