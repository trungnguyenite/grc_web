import { Button, Card, Flex, Result, Typography } from "antd";
import { memo } from "react";
import { useTranslate, useNavigation } from "@refinedev/core";
import { ExclamationCircleOutlined, LeftOutlined, UserOutlined } from "@ant-design/icons";

const { Text } = Typography;

type NoRoleAccessProps = {
  showBackButton?: boolean;
  showProfileButton?: boolean;
  requiredRole?: string;
};

export const NoRoleAccess = memo(({ 
  showBackButton = true, 
  showProfileButton = true,
  requiredRole = "Administrator"
}: NoRoleAccessProps) => {
  const t = useTranslate();
  const { goBack, push } = useNavigation();

  const handleGoBack = () => {
    goBack();
  };

  const handleGoToProfile = () => {
    push("/profile");
  };

  const actions = [];

  if (showBackButton) {
    actions.push(
      <Button 
        key="back" 
        onClick={handleGoBack}
        icon={<LeftOutlined />}
      >
        {t("common.back")}
      </Button>
    );
  }

  if (showProfileButton) {
    actions.push(
      <Button 
        key="profile" 
        type="primary" 
        onClick={handleGoToProfile}
        icon={<UserOutlined />}
      >
        {t("header.profile")}
      </Button>
    );
  }

  return (
    <Flex justify="center" align="center" style={{ minHeight: "60vh", padding: "20px" }}>
      <Card style={{ maxWidth: 600, width: "100%" }}>
        <Result
          icon={<ExclamationCircleOutlined style={{ color: "#faad14" }} />}
          title={t("common.access_denied")}
          subTitle={
            <div style={{ textAlign: "left" }}>
              <Text>{t("no_role_access.message", { role: requiredRole })}</Text>
              <br />
              <br />
              <Text type="secondary">
                {t("no_role_access.description")}
              </Text>
            </div>
          }
          extra={actions}
        />
      </Card>
    </Flex>
  );
});