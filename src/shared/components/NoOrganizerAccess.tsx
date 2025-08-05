import { Button, Card, Flex, Result, Typography } from "antd";
import { memo } from "react";
import { useTranslate, useNavigation } from "@refinedev/core";
import { ExclamationCircleOutlined, LeftOutlined, UserOutlined } from "@ant-design/icons";

const { Text } = Typography;

type NoOrganizerAccessProps = {
  showBackButton?: boolean;
  showProfileButton?: boolean;
};

export const NoOrganizerAccess = memo(({ 
  showBackButton = true, 
  showProfileButton = true 
}: NoOrganizerAccessProps) => {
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
        {t("no_organizer_access.go_back")}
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
        {t("no_organizer_access.profile_redirect")}
      </Button>
    );
  }

  return (
    <Flex justify="center" align="center" style={{ minHeight: "60vh", padding: "20px" }}>
      <Card style={{ maxWidth: 600, width: "100%" }}>
        <Result
          icon={<ExclamationCircleOutlined style={{ color: "#faad14" }} />}
          title={t("no_organizer_access.title")}
          subTitle={
            <div style={{ textAlign: "left" }}>
              <Text>{t("no_organizer_access.message")}</Text>
              <br />
              <br />
              <Text type="secondary">
                {t("no_organizer_access.description")}
              </Text>
            </div>
          }
          extra={actions}
        />
      </Card>
    </Flex>
  );
});