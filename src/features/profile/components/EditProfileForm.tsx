import { ArrowLeftOutlined } from "@ant-design/icons";
import {
  useCustomMutation,
  useNavigation,
  useTranslate,
} from "@refinedev/core";
import { PROFILE_RESOURCE } from "@shared-constants";
import { Profile, ProfileEdit } from "@shared-types";
import { Button, Card, Flex, Form, Input, Typography } from "antd";
import { useCallback } from "react";

type Props = {
  initialValues?: Profile;
  isFetching?: boolean;
};

export const EditProfileForm = ({ initialValues, isFetching }: Props) => {
  const [form] = Form.useForm<ProfileEdit>();
  const { goBack } = useNavigation();
  const translate = useTranslate();

  const { mutate, isLoading } = useCustomMutation();

  const handleFinish = useCallback(
    (values: ProfileEdit) => {
      const body: ProfileEdit = {
        ...values,
        is_active: !!initialValues?.is_active,
        is_superuser: !!initialValues?.is_superuser,
      };

      mutate({
        url: `${PROFILE_RESOURCE.name}/`,
        method: "put",
        meta: {
          noOrg: true,
        },
        values: body,
      });
    },
    [initialValues, mutate]
  );

  return (
    <Card
      title={
        <Flex gap={16} align="center">
          <Button onClick={goBack} icon={<ArrowLeftOutlined />}>
            {translate("common.back")}
          </Button>

          <Typography.Title level={4} style={{ margin: 0 }}>
            {translate("profile.edit.title")}
          </Typography.Title>
        </Flex>
      }
      loading={isFetching}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={initialValues}
      >
        <Form.Item
          label={translate("profile.fields.fullname")}
          name="fullname"
          rules={[{ required: false, max: 255 }]}
        >
          <Input placeholder={translate("profile.fields.fullname_placeholder")} />
        </Form.Item>

        <Form.Item label={translate("profile.fields.email")} name="email" rules={[{ required: true }]}>
          <Input placeholder={translate("profile.fields.email_placeholder")} disabled />
        </Form.Item>

        <Form.Item>
          <Flex justify="end">
            <Button type="primary" htmlType="submit" loading={isLoading}>
              {translate("common.save")}
            </Button>
          </Flex>
        </Form.Item>
      </Form>
    </Card>
  );
};
