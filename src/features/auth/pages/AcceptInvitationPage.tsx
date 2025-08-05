import { useCustomMutation, useTranslate } from "@refinedev/core";
import { ROUTES } from "@shared-constants";
import { Locale } from "@shared-types";
import {
  Button,
  Card,
  Flex,
  Form,
  Grid,
  Image,
  Input,
  message,
  Result,
  Select,
  theme,
  Typography,
} from "antd";
import { memo, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

type InvitationStatus =
  | "validating"
  | "valid"
  | "invalid"
  | "accepting"
  | "accepted"
  | "error";

type AcceptInvitationFormValues = {
  password: string;
};

export const AcceptInvitationPage = memo(() => {
  const t = useTranslate();
  const { token: invitationToken } = useParams();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();
  const [form] = Form.useForm<AcceptInvitationFormValues>();
  const [status, setStatus] = useState<InvitationStatus>("validating");

  const { mutate: acceptInvitation } = useCustomMutation();

  // Validate invitation token on component mount
  useEffect(() => {
    if (!invitationToken) {
      setStatus("invalid");
      return;
    }

    // For registered users, we assume the token is valid
    // In a real implementation, you might want to validate the token with an API call
    setStatus("valid");
  }, [invitationToken]);

  const handleAcceptInvitation = async (values: AcceptInvitationFormValues) => {
    if (!invitationToken) {
      message.error("Invalid invitation token");
      return;
    }

    setStatus("accepting");

    acceptInvitation(
      {
        values: {
          password: values.password,
        },
        url: `invitations/accept/${invitationToken}/`,
        method: "post",
        meta: {
          noOrg: true,
        },
        successNotification: {
          message: "Invitation accepted successfully!",
          type: "success",
        },
        errorNotification: {
          message: "Failed to accept invitation",
          type: "error",
        },
      },
      {
        onSuccess: () => {
          setStatus("accepted");
          message.success("You have successfully joined the team!");
        },
        onError: (error) => {
          console.error("Invitation acceptance failed:", error);
          setStatus("error");
        },
      }
    );
  };

  const handleDeclineInvitation = () => {
    navigate(ROUTES.login);
  };

  if (status === "validating") {
    return (
      <Flex
        align="center"
        justify="center"
        style={{
          minHeight: "100vh",
          background: token.colorBgLayout,
        }}
      >
        <Typography.Text>{t("invitation.accept.validating")}</Typography.Text>
      </Flex>
    );
  }

  if (status === "invalid") {
    return (
      <Flex style={{ minHeight: "100vh" }} wrap="wrap">
        <Flex
          vertical
          style={{
            flex: "1 1 100%",
            padding: screens.md ? "2rem" : "1rem",
            position: "relative",
          }}
        >
          <Select
            defaultValue={Locale.EN}
            size="small"
            style={{
              position: "absolute",
              top: screens.md ? "1rem" : "0.5rem",
              right: screens.md ? "1rem" : "0.5rem",
            }}
            options={[
              { value: Locale.EN, label: "🇬🇧 English" },
              { value: Locale.VI, label: "🇻🇳 Tiếng Việt" },
            ]}
          />

          <Flex
            vertical
            align="center"
            justify="center"
            style={{
              flex: 1,
              maxWidth: screens.md ? 500 : "100%",
              margin: "0 auto",
              width: "100%",
            }}
          >
            <Result
              status="error"
              title={t("invitation.accept.invalid_title")}
              subTitle={t("invitation.accept.invalid_description")}
              extra={
                <Button type="primary" onClick={() => navigate(ROUTES.login)}>
                  {t("invitation.accept.go_to_login")}
                </Button>
              }
            />
          </Flex>
        </Flex>
      </Flex>
    );
  }

  if (status === "accepted") {
    return (
      <Flex style={{ minHeight: "100vh" }} wrap="wrap">
        <Flex
          vertical
          style={{
            flex: "1 1 100%",
            padding: screens.md ? "2rem" : "1rem",
            position: "relative",
          }}
        >
          <Select
            defaultValue={Locale.EN}
            size="small"
            style={{
              position: "absolute",
              top: screens.md ? "1rem" : "0.5rem",
              right: screens.md ? "1rem" : "0.5rem",
            }}
            options={[
              { value: Locale.EN, label: "🇬🇧 English" },
              { value: Locale.VI, label: "🇻🇳 Tiếng Việt" },
            ]}
          />

          <Flex
            vertical
            align="center"
            justify="center"
            style={{
              flex: 1,
              maxWidth: screens.md ? 500 : "100%",
              margin: "0 auto",
              width: "100%",
            }}
          >
            <Result
              status="success"
              title={t("invitation.accept.success_title")}
              subTitle={t("invitation.accept.success_description")}
              extra={
                <Button type="primary" onClick={() => navigate(ROUTES.login)}>
                  {t("invitation.accept.go_to_login")}
                </Button>
              }
            />
          </Flex>
        </Flex>
      </Flex>
    );
  }

  if (status === "error") {
    return (
      <Flex style={{ minHeight: "100vh" }} wrap="wrap">
        <Flex
          vertical
          style={{
            flex: "1 1 100%",
            padding: screens.md ? "2rem" : "1rem",
            position: "relative",
          }}
        >
          <Select
            defaultValue={Locale.EN}
            size="small"
            style={{
              position: "absolute",
              top: screens.md ? "1rem" : "0.5rem",
              right: screens.md ? "1rem" : "0.5rem",
            }}
            options={[
              { value: Locale.EN, label: "🇬🇧 English" },
              { value: Locale.VI, label: "🇻🇳 Tiếng Việt" },
            ]}
          />

          <Flex
            vertical
            align="center"
            justify="center"
            style={{
              flex: 1,
              maxWidth: screens.md ? 500 : "100%",
              margin: "0 auto",
              width: "100%",
            }}
          >
            <Result
              status="error"
              title={t("invitation.accept.error_title")}
              subTitle={t("invitation.accept.error_description")}
              extra={[
                <Button
                  type="primary"
                  key="retry"
                  onClick={() => setStatus("valid")}
                >
                  {t("invitation.accept.try_again")}
                </Button>,
                <Button key="login" onClick={() => navigate(ROUTES.login)}>
                  {t("invitation.accept.go_to_login")}
                </Button>,
              ]}
            />
          </Flex>
        </Flex>
      </Flex>
    );
  }

  return (
    <Flex style={{ minHeight: "100vh" }} wrap="wrap">
      {screens.md && (
        <Flex
          style={{
            flex: "1 1 45%",
            background: token.colorPrimaryBg,
            position: "relative",
          }}
        >
          <Image
            src="/imgs/login-bg.webp"
            alt="Background"
            width="100%"
            height="100%"
            preview={false}
            style={{
              objectFit: "cover",
            }}
          />
        </Flex>
      )}

      <Flex
        vertical
        style={{
          flex: screens.md ? "1 1 55%" : "1 1 100%",
          padding: screens.md ? "2rem" : "1rem",
          position: "relative",
        }}
      >
        <Select
          defaultValue={Locale.EN}
          size="small"
          style={{
            position: "absolute",
            top: screens.md ? "1rem" : "0.5rem",
            right: screens.md ? "1rem" : "0.5rem",
          }}
          options={[
            { value: Locale.EN, label: "🇬🇧 English" },
            { value: Locale.VI, label: "🇻🇳 Tiếng Việt" },
          ]}
        />

        <Flex
          vertical
          align="center"
          justify="center"
          style={{
            flex: 1,
            maxWidth: screens.md ? 500 : "100%",
            margin: "0 auto",
            width: "100%",
            paddingTop: screens.md ? 0 : "3rem",
          }}
        >
          <Image
            src="/imgs/risktech-logo.png"
            alt="logo"
            width={160}
            height={80}
            preview={false}
          />

          <Card
            style={{
              width: "100%",
              maxWidth: 400,
              marginTop: "2rem",
            }}
          >
            <Typography.Title
              level={3}
              style={{ textAlign: "center", marginBottom: "1.5rem" }}
            >
              {t("invitation.accept.title")}
            </Typography.Title>

            <Typography.Text
              style={{
                display: "block",
                textAlign: "center",
                marginBottom: "1.5rem",
                fontSize: "16px",
              }}
            >
              {t("invitation.accept.description")}
            </Typography.Text>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleAcceptInvitation}
              requiredMark={false}
            >
              <Form.Item
                name="password"
                label={t("invitation.accept.password")}
                rules={[
                  {
                    required: true,
                    message: t("invitation.accept.password_required"),
                  },
                ]}
              >
                <Input.Password
                  placeholder={t("invitation.accept.password_placeholder")}
                  size="large"
                />
              </Form.Item>

              <Form.Item style={{ marginBottom: "1rem" }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={status === "accepting"}
                  size="large"
                  block
                >
                  {t("invitation.accept.accept_button")}
                </Button>
              </Form.Item>
            </Form>

            <Flex justify="center">
              <Button
                type="link"
                onClick={handleDeclineInvitation}
                disabled={status === "accepting"}
              >
                {t("invitation.accept.decline_button")}
              </Button>
            </Flex>
          </Card>
        </Flex>
      </Flex>
    </Flex>
  );
});
