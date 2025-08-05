import { Button, Drawer, Form, Input } from "antd";
import { useTranslation } from "react-i18next";
import { useCreate } from "@refinedev/core";
import { REGISTER_RESOURCE } from "@shared-constants";
import { memo } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

type InviteUserFormValues = {
  email: string;
  fullname: string;
  password: string;
};

export const InviteUserDrawer = memo(({ open, onClose }: Props) => {
  const { t } = useTranslation();
  const [form] = Form.useForm<InviteUserFormValues>();

  const { mutate: createUser, isLoading } = useCreate({
    resource: REGISTER_RESOURCE.name,
    meta: {
      noOrg: true,
    },
    successNotification: {
      message: t("user_management.invite.success"),
      type: "success",
    },
    errorNotification: (error: any) => ({
      message: error?.message ?? error?.response?.data?.email,
      type: "error",
    }),
  });

  const handleSubmit = (values: InviteUserFormValues) => {
    createUser(
      {
        values,
      },
      {
        onSuccess: () => {
          form.resetFields();
          onClose();
        },
      }
    );
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Drawer
      title={t("user_management.invite.title")}
      open={open}
      onClose={handleCancel}
      width={500}
      extra={
        <Button
          type="primary"
          loading={isLoading}
          onClick={() => form.submit()}
        >
          {t("user_management.invite.button")}
        </Button>
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
      >
        <Form.Item
          name="email"
          label={t("user_management.invite.email")}
          rules={[
            {
              required: true,
              message: t("user_management.invite.email_required"),
            },
            {
              type: "email",
              message: "Please enter a valid email address",
            },
          ]}
        >
          <Input
            placeholder={t("user_management.invite.email_placeholder")}
            size="large"
          />
        </Form.Item>

        <Form.Item
          name="fullname"
          label={t("user_management.invite.fullname")}
          rules={[
            {
              required: true,
              message: t("user_management.invite.fullname_required"),
            },
          ]}
        >
          <Input
            placeholder={t("user_management.invite.fullname_placeholder")}
            size="large"
          />
        </Form.Item>

        <Form.Item
          name="password"
          label={t("user_management.invite.password")}
          rules={[
            {
              required: true,
              message: t("user_management.invite.password_required"),
            },
            {
              pattern: /^(?=.*[^\d]).{8,}$/,
              message:
                "Password must be at least 8 characters and not entirely numeric",
            },
          ]}
        >
          <Input.Password
            placeholder={t("user_management.invite.password_placeholder")}
            size="large"
          />
        </Form.Item>
      </Form>
    </Drawer>
  );
});
