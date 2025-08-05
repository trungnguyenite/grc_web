import {
  ArrowLeftOutlined,
  EditOutlined,
  KeyOutlined,
} from "@ant-design/icons";
import { useNavigation, useTranslate } from "@refinedev/core";
import { COLUMNS_RESPONSIVE, ROUTES } from "@shared-constants";
import { Profile } from "@shared-types";
import { formatStandardDate } from "@shared-utils";
import { Button, Card, Descriptions, Flex, Typography } from "antd";
import { useState } from "react";
import { PasswordResetModal } from "./PasswordResetModal";

const { Title } = Typography;

type Props = {
  profile?: Profile;
  isLoading: boolean;
};

export const ProfileDetail = ({ profile, isLoading }: Props) => {
  const { goBack, push } = useNavigation();
  const translate = useTranslate();
  const [passwordResetModalOpen, setPasswordResetModalOpen] = useState(false);

  return (
    <Card
      title={
        <Flex align="center" justify="space-between">
          <Flex align="center" gap={16}>
            <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
              {translate("common.back")}
            </Button>

            <Title level={4} style={{ margin: 0 }}>
              {translate("profile.detail.title")}
            </Title>
          </Flex>

          <Flex gap={8}>
            <Button
              onClick={() => {
                setPasswordResetModalOpen(true);
              }}
              icon={<KeyOutlined />}
            >
              {translate("profile.actions.reset_password")}
            </Button>
            <Button
              onClick={() => push(ROUTES.profileEdit)}
              type="primary"
              icon={<EditOutlined />}
            >
              {translate("profile.actions.edit")}
            </Button>
          </Flex>
        </Flex>
      }
      loading={isLoading}
    >
      <Descriptions column={COLUMNS_RESPONSIVE} bordered>
        <Descriptions.Item label={translate("profile.fields.email")}>
          {profile?.email}
        </Descriptions.Item>
        <Descriptions.Item label={translate("profile.fields.fullname")}>
          {profile?.fullname || "-"}
        </Descriptions.Item>
        <Descriptions.Item label={translate("profile.fields.is_active")}>
          {profile?.is_active
            ? translate("profile.fields.active_yes")
            : translate("profile.fields.active_no")}
        </Descriptions.Item>
        <Descriptions.Item label={translate("profile.fields.is_superuser")}>
          {profile?.is_superuser
            ? translate("profile.fields.superuser_yes")
            : translate("profile.fields.superuser_no")}
        </Descriptions.Item>
        <Descriptions.Item label={translate("profile.fields.date_joined")}>
          {formatStandardDate(profile?.date_joined)}
        </Descriptions.Item>
        <Descriptions.Item label={translate("profile.fields.last_login")}>
          {profile?.last_login ? formatStandardDate(profile?.last_login) : "-"}
        </Descriptions.Item>
      </Descriptions>

      <PasswordResetModal
        open={passwordResetModalOpen}
        onClose={() => setPasswordResetModalOpen(false)}
        email={profile?.email || ""}
      />
    </Card>
  );
};
